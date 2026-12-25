// News of the chosen country: the first story large, the rest as rows.
function ago(ms) {
  const m = Math.max(1, Math.round((Date.now() - ms) / 60000));
  return m < 60 ? m + 'm ago' : m < 1440 ? Math.round(m / 60) + 'h ago' : Math.round(m / 1440) + 'd ago';
}
const newsMeta = (h) => esc(h.source || '') + (h.publishedAtEpochMillis ? ' · ' + ago(h.publishedAtEpochMillis) : '');
function newsItem(h, featured) {
  const img = h.thumbnailUrl ? `<img src="${esc(h.thumbnailUrl.replace(/^http:/, 'https:'))}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : '';
  return `<a class="${featured ? 'story' : 'nrow'}" href="${esc(h.url)}" target="_blank" rel="noopener noreferrer">
    <span class="pic">${ICON.news}${img}</span><span class="t"><b>${esc(h.title)}</b><small>${newsMeta(h)}</small></span></a>`;
}
const newsScreen = {
  tab: 'news',
  header: () => `<div class="bar title"><h1>News</h1>${countryChip()}</div>`,
  mount(el) {
    const code = state.country;
    el.innerHTML = skeleton(5, 'skrows');
    getNews(code).then((list) => {
      if (router.route() !== 'news' || code !== state.country) return;
      if (!list.length) {
        el.innerHTML = `<div class="empty"><span class="big">${ICON.news}</span><b>News is coming soon</b><br>We're working on bringing headlines from your country here.</div>`;
        return;
      }
      const rest = list.slice(1).map((h) => newsItem(h, false)).join('');
      el.innerHTML = newsItem(list[0], true) + (rest ? '<div class="head"><h2>More stories</h2></div>' + rest : '');
    });
  },
  update() {},
};
