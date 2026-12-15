import {chromium} from 'playwright';
import {strict as assert} from 'node:assert';
import {resolve} from 'node:path';

const dir = resolve(process.env.EXTENSION_DIR || 'extension');
const ctx = await chromium.launchPersistentContext('', {
  channel:'chromium', headless:true,
  args:['--disable-extensions-except='+dir, '--load-extension='+dir]
});
try {
  const p = await ctx.newPage();
  await p.goto('chrome://extensions');
  const id = await p.evaluate(() => [...document.querySelector('extensions-manager').shadowRoot
    .querySelector('extensions-item-list').shadowRoot.querySelectorAll('extensions-item')]
    .find(item=>item.data.name.startsWith('Views for X')).id);
  const popup = await ctx.newPage();
  await popup.goto('chrome-extension://'+id+'/popup.html');
  const calls = [];
  const errors = [];
  p.on('pageerror', e=>errors.push(e.message));
  const entry = (rest_id, count) => ({rest_id, views:{count}, legacy:{favorite_count:90,reply_count:5,retweet_count:5}});
  const payload = {data:{entries:[entry('123','10000'),entry('321','0'),entry('333',null)]}};
  const time = new Date(Date.now()-2*3600000).toISOString();
  const markup = post=>`<article data-testid="tweet"><a href="/demo/status/${post}"><time datetime="${time}"></time></a>
    <div role="group" style="display:flex;width:520px"><div style="flex:1"><button data-testid="like"><svg style="width:18.75px"></svg>
    <span data-testid="app-text-transition-container"><span><span style="font:14px/18px Arial">90</span></span></span></button></div><button style="position:relative;right:-8px">Share</button></div></article>`;
  await p.route('**/*', route=>{
    const u = route.request().url();
    calls.push(u);
    if(u.includes('/graphql/')) return route.fulfill({json:payload});
    return route.fulfill({contentType:'text/html',body:markup('123')+markup('333')});
  });
  await p.goto('https://x.com/home');
  await p.evaluate(async()=>{const r=await fetch('/i/api/graphql/demo/HomeTimeline');await r.json()});
  const counts = p.locator('[data-views-for-x]');
  await counts.first().waitFor({timeout:4000});
  assert.equal(await counts.count(),1);
  assert.equal(await counts.textContent(),'10K');
  assert.equal(await counts.locator('svg').evaluate(e=>getComputedStyle(e).width),'18.75px');
  assert.equal(await counts.evaluate(e=>getComputedStyle(e).fontSize),'14px');
  assert.equal(await counts.evaluate(e=>e.offsetWidth === e.previousElementSibling.offsetWidth),true);
  assert.match(await counts.getAttribute('title'),/10,000 views/);
  await popup.locator('#rate').check();
  await popup.locator('#pace').check();
  await p.waitForFunction(()=>document.querySelector('[data-views-for-x]')?.textContent.includes('5K/h1%'));
  assert.match(await counts.textContent(),/5K\/h/);
  await popup.locator('#enabled').uncheck();
  await counts.first().waitFor({state:'detached'});
  assert.equal(await popup.locator('#pace').isDisabled(),true);
  await popup.locator('#enabled').check();
  await counts.first().waitFor();
  await p.locator('time').first().evaluate(e=>e.parentNode.href='/demo/status/321');
  await p.waitForFunction(()=>document.querySelector('[data-views-for-x]')?.textContent.startsWith('0'));
  await p.locator('article').first().evaluate(a=>a.remove());
  await p.evaluate(html=>document.body.insertAdjacentHTML('beforeend',html),markup('123'));
  await counts.first().waitFor();
  await p.evaluate(()=>document.querySelector('[data-views-for-x]').parentElement.insertAdjacentHTML('beforeend','<a href="/demo/status/123/analytics">10K</a>'));
  await counts.first().waitFor({state:'detached'});
  await p.reload();
  await p.evaluate(()=>{let x=new XMLHttpRequest();x.open('GET','/i/api/graphql/test/SearchTimeline');x.responseType='json';x.send()});
  await counts.first().waitFor({timeout:4000});
  assert.equal(await counts.count(),1);
  assert.deepEqual(errors,[]);
  assert.equal(calls.length,4);
  console.log('PASS — MV3 loading, XHR, fetch, existing views, missing data, recycled rows, late rows, preferences, no extra requests');
} finally {await ctx.close()}
