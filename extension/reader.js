// Only inspect timeline-like GraphQL responses on X. Never read request bodies,
// headers or cookies. Hand the isolated renderer numeric metrics only.
(() => {
  'use strict';
  function timeline(url) {
    try {
      const u = new URL(url, location.href);
      if (!['x.com', 'api.x.com'].includes(u.hostname)) return false;
      const op = u.pathname.match(/\/graphql\/[^/]+\/([A-Za-z0-9_]+)\/?$/)?.[1];
      if (!op || /^(DM|Chat|Inbox|Message|Conversation|DirectMessage)/i.test(op)) return false;
      // Profile, list and community operations change names across X rollouts.
      return /Timeline|Tweets?|Posts?|Bookmarks|Search|UserMedia|UserArticles|Likes|Explore|Highlights|Favorites/.test(op);
    } catch { return false; }
  }

  function read(payload) {
    try {
      const root = typeof payload === 'string' ? JSON.parse(payload) : payload;
      const stack = [root?.data], entries = new Map();
      while (stack.length) {
        const item = stack.pop();
        if (!item || typeof item !== 'object') continue;
        const id = item.rest_id;
        const count = item.views?.count;
        if (typeof id === 'string' && /^\d{1,20}$/.test(id) && count != null &&
            /^\d+$/.test(count) && !item.legacy?.retweeted_status_result?.result) {
          const totals = ['favorite_count','retweet_count','reply_count'].map(k => item.legacy?.[k]);
          const actions = totals.every(Number.isSafeInteger) ? totals.reduce((a,b) => a+b, 0) : null;
          entries.set(id, [id, Number(count), actions]);
        }
        for (const value of Object.values(item)) if (value && typeof value === 'object') stack.push(value);
      }
      if (entries.size) document.dispatchEvent(new CustomEvent('views-for-x:counts', {
        detail: JSON.stringify([...entries.values()])
      }));
    } catch { /* Ignore unrelated or incomplete data. */ }
  }
  const send = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.send = function (...args) {
    this.addEventListener('load', () => {
      if (timeline(this.responseURL) && ['', 'text', 'json'].includes(this.responseType)) read(this.response);
    }, {once:true});
    return Reflect.apply(send, this, args);
  };
  const fetch = window.fetch;
  window.fetch = function (...args) {
    const pending = Reflect.apply(fetch, this, args);
    pending.then(response => {
      if (timeline(response.url)) return response.clone().json().then(read);
    }).catch(() => {});
    return pending;
  };
})();
