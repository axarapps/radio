// Routing (Back works like in the app), taps shared by all screens and the start.
const SCREENS = { home: homeScreen, radio: browseScreen('radio'), tv: browseScreen('tv'), news: newsScreen, settings: settingsScreen, more: moreScreen, support: supportScreen };
const TABS = [['home', 'Home'], ['radio', 'Radio'], ['tv', 'TV'], ['news', 'News']];

const router = {
  base: new URL('.', document.baseURI).pathname,
  shown: null,
  route() { const r = location.hash.slice(1); return SCREENS[r] || r === 'watch' ? r : 'home'; },
  // Back from Radio, TV or News returns to Home; moving between those tabs does not pile up history.
  go(route) {
    const from = this.route();
    if (route === from) return;
    const depth = (history.state && history.state.depth) || 0;
    const isTab = TABS.some(([t]) => t === from && t !== 'home') && TABS.some(([t]) => t === route);
    if (route === 'home' && depth && TABS.some(([t]) => t === from)) { history.back(); return; }
    const url = this.base + (route === 'home' ? '' : '#' + route);
    if (isTab) history.replaceState({ depth }, '', url); else history.pushState({ depth: depth + 1 }, '', url);
    this.draw();
  },
  back() {
    if (history.state && history.state.depth) { history.back(); return; }
    history.replaceState({ depth: 0 }, '', this.base);
    this.draw();
  },
  draw() {
    let route = this.route();
    const watching = route === 'watch' && player.current && player.current.type === 'tv';
    if (route === 'watch' && !watching) { history.replaceState({ depth: 0 }, '', this.base); route = 'home'; }
    $('tv').hidden = !watching;
    document.body.classList.toggle('watching', !!watching);
    if (watching) { drawTv(); return; }
    if (player.current && player.current.type === 'tv') player.stop();   // leaving the TV player stops the picture
    const screen = SCREENS[route];
    const el = $('screen');
    this.shown = screen;
    el.onclick = null;
    el.className = 'screen s-' + route;
    $('header').innerHTML = screen.header();
    screen.mount(el);
    document.body.classList.toggle('tabbed', !!screen.tab);
    $('tabs').querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.go === route));
    window.scrollTo(0, 0);
    drawPlayer();
  },
};

/** Redraws what depends on the player and the lists, keeping the scroll position. */
function refresh() {
  if (router.shown && router.route() !== 'watch') router.shown.update();
  drawPlayer();
}
function openStation(s) {
  if (!s) return;
  if (s.type === 'tv') {
    player.play(s);
    router.go('watch');
    return;
  }
  if (pane.wide()) pane.show(s);
  if (player.current && player.current.id === s.id && player.isOn()) return;
  player.play(s);
}
function chooseCountry(code) {
  state.country = code;
  save('radio.country', code);
  homeScreen.term = '';
  pane.station = null;
  router.draw();
}
async function openHit(id) {
  const hit = homeScreen.hits.find((h) => h.id === id);
  const station = hit && await loadHit(hit).catch(() => null);
  if (station) openStation(station); else toast('This one plays only in the Android app.');
}

document.addEventListener('click', (e) => {
  const at = (sel) => e.target.closest(sel);
  const fav = at('[data-fav]');
  if (fav) {
    const s = findStation(fav.dataset.fav);
    if (s) { toggleFav(s); refresh(); }
    return;
  }
  if (at('[data-play]')) openStation(findStation(at('[data-play]').dataset.play));
  else if (at('[data-hit]')) openHit(at('[data-hit]').dataset.hit);
  else if (at('[data-pick]')) chooseCountry(at('[data-pick]').dataset.pick);
  else if (at('[data-country]')) openCountrySheet(chooseCountry);
  else if (at('[data-go]')) router.go(at('[data-go]').dataset.go);
  else if (at('[data-back]')) router.back();
});
document.addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role="button"]')) { e.preventDefault(); e.target.click(); }
});
window.addEventListener('popstate', () => {
  if (sheetClose) { const close = sheetClose; sheetClose = null; close(); return; }
  router.draw();
});
matchMedia('(prefers-color-scheme: light)').addEventListener('change', applyTheme);
matchMedia('(min-width: 900px) and (min-height: 600px)').addEventListener('change', drawPlayer);

/** A country page (/serbia/) opens the app on that country; otherwise the chosen one, else the one the device is in. */
async function start() {
  applyTheme();
  $('tabs').innerHTML = TABS.map(([id, label]) => `<button type="button" data-go="${id}"><span>${ICON[id]}</span>${label}</button>`).join('');
  await getCountries();
  const slug = location.pathname.slice(router.base.length).replace(/index\.html$/, '').replace(/\/$/, '');
  const page = slug && COUNTRIES.find((c) => c.slug === slug);
  const old = /^#\/([A-Z]{2})$/.exec(location.hash);   // links from before the country pages had their own address
  state.country = (old && old[1]) || (page && page.code) || load('radio.country', null) || await detectCountry();
  if (old) history.replaceState(null, '', router.base);
  router.draw();
}
start().catch(() => { $('screen').innerHTML = '<div class="empty">Could not load TUNO. Check your connection and reload.</div>'; });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
