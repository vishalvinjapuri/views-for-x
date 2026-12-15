(() => {
  'use strict';
  const cache = new Map();
  const prefs = {enabled:true, pace:false, rate:false};
  const marker = '[data-views-for-x]';
  const valid = n => Number.isSafeInteger(n) && n >= 0;
  let scheduled = false;
  function queue() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      document.querySelectorAll('article[data-testid="tweet"]').forEach(update);
    });
  }
  document.addEventListener('views-for-x:counts', event => {
    if (typeof event.detail !== 'string' || event.detail.length > 500000) return;
    try {
      for (const [id, count, actions] of JSON.parse(event.detail)) {
        if (typeof id !== 'string' || !/^\d{1,20}$/.test(id) || !valid(count)) continue;
        cache.delete(id);
        cache.set(id, [count, valid(actions) ? actions : null]);
        if (cache.size > 2500) cache.delete(cache.keys().next().value);
      }
      queue();
    } catch { /* Ignore malformed events. */ }
  });

  function update(article) {
    const time = article.querySelector('a[href*="/status/"] time');
    const id = time?.closest('a')?.pathname.match(/\/status\/(\d+)/)?.[1];
    const like = article.querySelector('[data-testid="like"],[data-testid="unlike"]');
    const row = like?.closest('[role="group"]');
    const previous = article.querySelector(marker);
    if (row) layout.observe(row);
    if (!prefs.enabled || !row || !id || !cache.has(id) ||
        row.querySelector('a[href*="/analytics"], [data-testid="analytics"]') ||
        location.pathname.match(/\/status\/(\d+)/)?.[1] === id) {
      previous?.remove();
      return;
    }
    let cell = like;
    while (cell && cell.parentElement !== row) cell = cell.parentElement;
    if (!cell || row.clientWidth < 260) { previous?.remove(); return; }
    const [views,actions] = cache.get(id);
    const m = formatViews(views, actions, time.dateTime);
    const width = row.clientWidth;

    const extras = [prefs.pace && m.pace, prefs.rate && m.percent].filter(Boolean);
    if (width < 500) extras.splice(1);
    if (width < 420) extras.length = 0;
    // Follow X's display size and theme, including rows with zero replies.
    const reply = row.querySelector('[data-testid="reply"]') || like;
    const counter = row.querySelector('[data-testid="app-text-transition-container"]');
    const label = counter?.querySelector(':scope > span > span') || counter?.querySelector('span');
    const icon = reply.querySelector('svg');
    const font = label && getComputedStyle(label).font;
    // X aligns the 13px inline number to the baseline of a 15px line.
    // Centering the smaller line directly shifts it upward at fractional zoom.
    const line = counter || reply.querySelector('[style*="color"]');
    const lineFont = line && getComputedStyle(line).font;
    const size = icon && getComputedStyle(icon).width;
    const color = reply.querySelector('[style*="color"]')?.style.color || 'rgb(113, 118, 123)';
    const key = [id,width,font,lineFont,size,color,views,actions,time.dateTime,prefs.pace,prefs.rate,...extras].join('|');
    if (previous?.dataset.viewsForX === key && cell.nextElementSibling === previous) return;
    previous?.remove();
    const el = document.createElement('span');
    el.dataset.viewsForX = key;
    el.setAttribute('role','img');
    el.setAttribute('aria-label',m.title.replaceAll('\n',', '));
    const metric = document.createElement('span');
    metric.className = 'vfx-metric';
    metric.title = m.title;
    const graphic = document.createElement('span');
    graphic.className = 'vfx-icon';
    const baseline = document.createElement('span');
    baseline.className = 'vfx-line';
    if (lineFont) baseline.style.font = lineFont;
    const number = document.createElement('span');
    number.style.font = font || '400 13px/16px TwitterChirp, system-ui, sans-serif';
    number.textContent = m.views;
    el.style.color = color;
    if (font) el.style.font = font;
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('aria-hidden','true');
    const bars = document.createElementNS(svg.namespaceURI,'path');
    if (size && parseFloat(size)) svg.style.width = svg.style.height = size;
    bars.setAttribute('d','M5 21v-9M9.75 21V3M14.5 21V6M19.25 21V8');
    bars.setAttribute('stroke','currentColor');
    bars.setAttribute('stroke-width','2');
    svg.append(bars);
    graphic.append(svg);
    baseline.append(number);
    metric.append(graphic, baseline);
    el.append(metric);
    for (const text of extras) {
      const extra = document.createElement('small');
      extra.textContent = text;
      el.append(extra);
    }
    // X extends the Share hit target past the visible row. Measure this baseline before inserting.
    const naturalWidth = row.scrollWidth;
    cell.after(el);
    // Leave X's buttons room even when their localized labels are long.
    while (row.scrollWidth > naturalWidth+1 && el.lastElementChild?.tagName === 'SMALL') el.lastElementChild.remove();
    if (row.scrollWidth > naturalWidth+1) el.style.display = 'none';
  }
  const observer = new MutationObserver(queue);
  const layout = new ResizeObserver(queue);
  layout.observe(document.documentElement);
  observer.observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['href','datetime','data-testid']});
  window.addEventListener('resize',queue);
  chrome.storage.local.get(prefs).then(values => { Object.assign(prefs, values); queue(); });
  chrome.storage.onChanged.addListener((changes,area) => {
    if (area !== 'local') return;
    for (const name of Object.keys(prefs)) if (changes[name]) prefs[name] = changes[name].newValue ?? (name === 'enabled');
    queue();
  });
})();
