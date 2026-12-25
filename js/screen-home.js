// Home: search with the country chip, Favorites, Recently played and the radio of the chosen country.
const homeScreen = {
  tab: 'home',
  term: '',
  hits: [],
  header: () => `<div class="bar brand">${LOGO}<h1>TUNO</h1><button type="button" class="icon" data-go="settings" aria-label="Settings">${ICON.tune}</button></div>`,
  mount(el) {
    this.radio = null;
    this.code = state.country;
    el.innerHTML = `<div class="search"><button type="button" class="cchip" data-country aria-label="Choose a country"><img src="${flagUrl(this.code)}" alt="">${ICON.down}</button>
      <i></i><input id="q" type="search" placeholder="Search stations or countries" autocomplete="off" aria-label="Search stations or countries" value="${esc(this.term)}"></div><div id="home"></div>`;
    $('q').addEventListener('input', (e) => { this.term = e.target.value.trim(); this.update(); });
    $('q').addEventListener('focus', () => getSearchRows().catch(() => {}), { once: true });
    this.update();
    const code = this.code;
    getStations(code, 'radio').then(({ list }) => list, () => []).then((list) => {
      if (code !== this.code) return;
      this.radio = list;
      this.update();
      pane.suggest(list.find((s) => !s.channelOf) || list[0]);
    });
  },
  update() {
    const box = $('home');
    if (!box) return;
    if (this.term) { this.search(box); return; }
    const favs = state.favs;
    const recent = state.recent.filter((r) => !isFav(r.id));
    const radio = this.radio;
    let html = rail('Favorites', 'all countries', favs) + rail('Recently played', '', recent);
    if (!radio || radio.length) {
      html += `<div class="head"><h2>Radio in ${esc(countryName(this.code))}</h2><button type="button" class="link" data-go="radio">See all</button></div>`;
      html += radio ? `<div class="slots">${radio.slice(0, 6).map(slot).join('')}</div>` : skeleton(6, 'slots');
    } else if (!favs.length && !recent.length) {
      html += '<div class="empty"><b>No stations here yet</b><br>Try another country.<br><button type="button" class="link" data-country>Choose country</button></div>';
    }
    paint(box, html);
  },
  async search(box) {
    const term = fold(this.term);
    const countries = COUNTRIES.filter((c) => fold(countryName(c.code)).includes(term) || c.code.toLowerCase() === term);
    let found = { inCountry: [], others: [] };
    if (term.length >= 2) {
      try { found = searchStations(await getSearchRows(), term, this.code); } catch (e) {
        box.innerHTML = '<div class="empty">Search is not available. Check your connection.</div>';
        return;
      }
      if (term !== fold(this.term)) return;
    }
    this.hits = found.inCountry.concat(found.others);
    const html = resultGroup('Countries', countries, countryHit) + resultGroup('In ' + esc(countryName(this.code)), found.inCountry, stationHit)
      + resultGroup('Other countries', found.others, stationHit);
    paint(box, html || (term.length >= 2 ? '<div class="empty">Nothing found. Try another name.</div>' : ''));
  },
};

const resultGroup = (title, items, draw) => (items.length
  ? `<div class="group"><b>${title}</b><small>${items.length === 1 ? '1 result' : items.length + ' results'}</small></div>${items.map(draw).join('')}` : '');
const countryHit = (c) => `<button type="button" class="hit country" data-pick="${c.code}"><img class="cflag" src="${flagUrl(c.code)}" alt="" loading="lazy"><span class="t"><b>${esc(countryName(c.code))}</b></span></button>`;
const stationHit = (s) => `<button type="button" class="hit" data-hit="${esc(s.id)}"><span class="hart">${art(s)}${s.type === 'tv' ? '<em>TV</em>' : ''}</span>
  <span class="t"><b>${esc(s.name)}</b><small><img src="${flagUrl(s.country)}" alt="">${esc(countryName(s.country))} · ${s.type === 'tv' ? 'TV' : 'Radio'}</small></span><span class="go">${ICON.play}</span></button>`;
