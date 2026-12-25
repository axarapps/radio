// Settings, More from us and Support, as in the app.
const APPS_URL = 'https://axarapps.github.io/axarapps.json';
const HIDDEN_APPS = new Set(['com.axar.bandha', 'com.axar.tuno']);   // adult-leaning, and this app itself

const settingChips = (key, options) => `<div class="choice">${options.map(([v, label]) => `<button type="button" class="chip${state[key] === v ? ' on' : ''}" data-set="${key}" data-value="${v}">${label}</button>`).join('')}</div>`;
function linkRow({ icon, title, sub, href, attrs = '', end = ICON.right }) {
  const inner = `${icon}<span class="t"><b>${title}</b><small>${sub}</small></span>${end}`;
  return href ? `<a class="srow" href="${href}" target="_blank" rel="noopener">${inner}</a>` : `<button type="button" class="srow" ${attrs}>${inner}</button>`;
}
function settingsHtml() {
  const theme = settingChips('theme', [['system', 'System'], ['light', 'Light'], ['dark', 'Dark']]);
  const view = settingChips('view', [['list', 'List'], ['grid', 'Grid']]);
  const country = linkRow({ icon: ICON.place, title: 'Country', sub: 'Used for Home, Radio, TV and News', attrs: 'data-country', end: `<em>${esc(countryName(state.country))}</em>${ICON.right}` });
  return `<button type="button" class="banner" data-go="support"><span class="beat">${HEART(true)}</span><span class="t"><b>Support our work</b><small>Free, no ads. A small tip keeps TUNO running.</small></span>${ICON.right}</button>
    <h3 class="slabel">Display</h3><div class="scard">
      <div class="srow">${ICON.theme}<span class="t"><b>Theme</b><small>Light or dark</small></span></div>${theme}<hr>
      <div class="srow">${ICON.list}<span class="t"><b>Station list</b><small>How stations are shown</small></span></div>${view}</div>
    <h3 class="slabel">Country</h3><div class="scard">${country}</div>
    <h3 class="slabel">About</h3><div class="scard">
      ${linkRow({ icon: ICON.share, title: 'Share TUNO', sub: 'Tell a friend about the app', attrs: 'data-share' })}<hr>
      ${linkRow({ icon: ICON.android, title: 'TUNO for Android', sub: 'Get it on Google Play', href: APP_LINK, end: ICON.external })}<hr>
      ${linkRow({ icon: ICON.shield, title: 'Privacy policy', sub: 'How TUNO handles your data', href: 'privacy.html', end: ICON.external })}<hr>
      ${linkRow({ icon: ICON.apps, title: 'More from us', sub: 'Our other free apps and games', attrs: 'data-go="more"' })}</div>
    <div class="about"><b>TUNO</b><small>Web</small></div>`;
}
const settingsScreen = {
  header: () => pageHeader('Settings'),
  mount(el) {
    el.onclick = (e) => {
      const set = e.target.closest('[data-set]');
      if (set) {
        state[set.dataset.set] = set.dataset.value;
        save('radio.' + set.dataset.set, set.dataset.value);
        applyTheme();
        this.update();
      } else if (e.target.closest('[data-share]')) {
        shareText('Try TUNO: live radio, TV and news from every country. Free, no ads.', location.origin + router.base);
      }
    };
    this.update();
  },
  update() { $('screen').innerHTML = settingsHtml(); },
};

const appRow = (a) => `<a class="approw" href="${PLAY_URL}${encodeURIComponent(a.package)}" target="_blank" rel="noopener"><img src="${esc(a.icon_url || '')}" alt="" loading="lazy">
  <span class="t"><b>${esc(a.name)}</b><small>${esc(a.description || '')}</small></span>${ICON.right}</a>`;
const moreScreen = {
  header: () => pageHeader('More from us'),
  open: null,
  sections: null,
  mount(el) {
    el.innerHTML = skeleton(5, 'skrows');
    json(APPS_URL).then((data) => {
      if (router.route() !== 'more') return;
      this.sections = data.sections.map((s) => ({ title: s.title, apps: s.apps.filter((a) => !HIDDEN_APPS.has(a.package)) })).filter((s) => s.apps.length);
      if (!this.open) this.open = new Set(this.sections.slice(0, 1).map((s) => s.title));
      el.onclick = (e) => {
        const b = e.target.closest('[data-sect]');
        if (!b) return;
        const title = this.sections[b.dataset.sect].title;
        if (this.open.has(title)) this.open.delete(title); else this.open.add(title);
        this.draw(el);
      };
      this.draw(el);
    }, () => { el.innerHTML = '<div class="empty">Could not load the list. Check your connection.</div>'; });
  },
  draw(el) {
    el.innerHTML = this.sections.map((s, i) => {
      const open = this.open.has(s.title);
      return `<button type="button" class="sect${open ? ' open' : ''}" data-sect="${i}"><b>${esc(s.title)}</b><small>${s.apps.length}</small>${ICON.down}</button>`
        + (open ? s.apps.map(appRow).join('') : '');
    }).join('');
  },
  update() {},
};

const supportScreen = {
  header: () => pageHeader('Support our work'),
  mount(el) {
    el.innerHTML = supportSheetHtml();
    const pick = (id) => {
      const t = TOKENS[id];
      el.querySelectorAll('.dtab').forEach((b) => { const on = b.dataset.token === id; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); });
      $('dep-qr').src = t.qr;
      $('dep-note').textContent = t.note;
      $('dep-token').textContent = t.name + ' (' + t.ticker + ')';
      $('dep-min').textContent = '>' + t.min;
    };
    el.onclick = (e) => {
      const tab = e.target.closest('.dtab');
      const copy = e.target.closest('.cbtn');
      if (tab) pick(tab.dataset.token);
      if (!copy) return;
      const done = () => { toast('Address copied'); copy.classList.add('ok'); setTimeout(() => copy.classList.remove('ok'), 1800); };
      if (navigator.clipboard) navigator.clipboard.writeText(WALLET).then(done, done); else done();
    };
    pick('sol');
  },
  update() {},
};
