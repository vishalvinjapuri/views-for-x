import {chromium} from 'playwright';
import {strict as assert} from 'node:assert';
import {resolve} from 'node:path';

const dir = resolve(process.env.EXTENSION_DIR || 'extension');
const ctx = await chromium.launchPersistentContext('', {
  channel:'chromium', headless:true, deviceScaleFactor:Number(process.env.TEST_DPR || 1),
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
    <div role="group" style="display:flex;align-items:center;width:520px"><div style="flex:1"><button data-testid="like" style="border:0;padding:0;display:flex;align-items:center;gap:4px;font:15px/20px Arial"><svg style="width:18.75px;height:18.75px"></svg>
    <span data-testid="app-text-transition-container" style="transform:translate3d(0,0,0)"><span><span style="font:14px/18px Arial">90</span></span></span></button></div><button style="position:relative;right:-8px">Share</button></div></article>`;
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
  assert.match(await counts.locator('.vfx-metric').getAttribute('title'),/10,000 views/);
  const metric = counts.locator('.vfx-metric');
  await metric.hover();
  assert.equal(await metric.evaluate(e=>getComputedStyle(e).color),'rgb(29, 155, 240)');
  await p.mouse.move(0,0);
  for (const zoom of [0.67,0.8,0.875,0.9,1,1.1,1.25,1.5,1.75,2]) {
    for (const [width, size] of [[280,13],[360,14],[420,15],[520,16],[600,18]]) {
      const delta = await counts.evaluate(async (e,{zoom,width,size})=>{
        const row = e.parentElement;
        const button = row.querySelector('button');
        const label = button.querySelector('span span span');
        document.body.style.zoom = zoom;
        row.style.width = width+'px';
        button.style.font = size+'px/'+(size+5)+'px Arial';
        label.style.font = (size-2)+'px/'+(size+1)+'px Arial';
        button.querySelector('svg').style.width = button.querySelector('svg').style.height = size*1.25+'px';
        await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(done))));
        const rect = el=>el.getBoundingClientRect();
        const views = row.querySelector('[data-views-for-x]');
        return [rect(label).top-rect(views.querySelector('.vfx-line span')).top,
          rect(button.querySelector('svg')).top-rect(views.querySelector('svg')).top,
          rect(button.querySelector('svg')).width-rect(views.querySelector('svg')).width];
      },{zoom,width,size});
      assert.ok(delta.every(n=>Math.abs(n)<0.1),JSON.stringify({zoom,width,size,delta}));
    }
  }
  await p.evaluate(()=>{document.body.style.zoom=1});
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
  // Each surface should work on a cold load, with no home feed cache.
  for (const [path, operation] of [
    ['/demo', 'UserOriginalsTimeline'],
    ['/demo/with_replies', 'UserRepliesTimeline'],
    ['/demo/status/123', 'TweetDetail'],
    ['/i/lists/42', 'ListLatestTweetsTimeline'],
    ['/i/communities/42', 'CommunityTimeline'],
    ['/search', 'SearchTimeline'],
    ['/i/bookmarks', 'Bookmarks']
  ]) {
    await p.goto('https://x.com'+path);
    await p.evaluate(async op=>{await (await fetch('/i/api/graphql/demo/'+op)).json()},operation);
    await counts.first().waitFor({timeout:3000});
    assert.equal(await counts.count(),1);
    await p.locator('article').first().evaluate(a=>a.insertAdjacentHTML('afterbegin','<a href="/demo/status/123/analytics">10K Views</a>'));
    await counts.first().waitFor({state:'detached'});
    await p.locator('a[href$="/analytics"]').first().evaluate(a=>a.remove());
    await counts.first().waitFor({timeout:3000});
  }
  assert.deepEqual(errors,[]);
  console.log('PASS — MV3 loading, XHR, fetch, existing views, missing data, recycled rows, late rows, preferences, no extra requests');
} finally {await ctx.close()}
