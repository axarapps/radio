// The Radio and TV tabs: search behind an icon, filter chips, then favorites first and the rest by category.
const CATEGORY_ORDER = ['music', 'news', 'sports', 'talk', 'entertainment', 'general'];
const PAGE = 60;

function browseScreen(type) {
  const what = type === 'tv' ? 'TV channels' : 'radio stations';
  return {
    tab: type,
    term: '', filter: 'all', searching: false, limit: PAGE, data: null, code: null,
    header: () => `<div class="bar title"><h1>${type === 'tv' ? 'TV' : 'Radio'}</h1>${countryChip()}</div>`,
    mount(el) {
      if (this.code !== state.country) Object.assign(this, { code: state.country, data: null, term: '', filter: 'all', searching: false, limit: PAGE });
      el.innerHTML = '<div class="filters" id="filters"></div><div id="stations"></div>';
      el.onclick = (e) => this.click(e);
      this.drawFilters();
      this.update();
      const code = this.code;
      getStations(code, type).then((data) => data, () => ({ list: [], hidden: 0, failed: true })).then((data) => {
        if (code !== this.code) return;
        this.data = data;
        if (router.route() !== type) return;
        this.drawFilters();
        this.update();
        if (type === 'radio') pane.suggest(data.list.find((s) => !s.channelOf) || data.list[0]);
      });
    },
    chips() {
      const list = this.data ? this.data.list : [];
      const chips = [['all', 'All']];
      if (list.some((s) => s.channelOf) && list.some((s) => !s.channelOf)) chips.push(['live', 'Live radios'], ['channels', 'Channels']);
      const present = new Set(list.map((s) => s.category));
      CATEGORY_ORDER.filter((c) => present.has(c)).forEach((c) => chips.push([c, capital(c)]));
      return chips;
    },
    drawFilters() {
      const box = $('filters');
      if (!box) return;
      if (this.searching) {
        box.innerHTML = `<button type="button" class="icon" data-search="close" aria-label="Close search">${ICON.back}</button>
          <input id="q" type="search" placeholder="Search ${what}" autocomplete="off" aria-label="Search ${what}" value="${esc(this.term)}">`;
        $('q').addEventListener('input', (e) => { this.term = e.target.value.trim(); this.limit = PAGE; this.update(); });
        return;
      }
      box.innerHTML = `<button type="button" class="icon" data-search="open" aria-label="Search">${ICON.search}</button><div class="chips">`
        + this.chips().map(([id, label]) => `<button type="button" class="chip${this.filter === id ? ' on' : ''}" data-filter="${id}">${label}</button>`).join('') + '</div>';
    },
    visible() {
      const term = fold(this.term);
      const match = (s) => this.filter === 'all' || (this.filter === 'live' ? !s.channelOf : this.filter === 'channels' ? !!s.channelOf : s.category === this.filter);
      const list = this.data.list.filter((s) => match(s) && (!term || fold(s.name).includes(term)));
      const groups = new Map();
      list.filter((s) => !isFav(s.id)).forEach((s) => groups.set(s.category, (groups.get(s.category) || []).concat(s)));
      return list.filter((s) => isFav(s.id)).concat(...groups.values());
    },
    update() {
      const box = $('stations');
      if (!box) return;
      if (!this.data) { box.innerHTML = skeleton(8, 'skrows'); return; }
      if (!this.data.list.length) {
        box.innerHTML = `<div class="empty">${this.data.failed ? 'Could not load the stations. Check your connection.' : 'No stations yet for this country.'}</div>`;
        return;
      }
      const list = this.visible();
      if (!list.length) { box.innerHTML = `<div class="empty">${this.term ? `No results for "${esc(this.term)}".` : 'No stations in this category.'}</div>`; return; }
      const shown = list.slice(0, this.limit);
      const items = state.view === 'grid' ? `<div class="grid">${shown.map(stationCard).join('')}</div>` : shown.map(stationRow).join('');
      const more = list.length > shown.length ? `<button type="button" class="more" data-more>Show more (${list.length - shown.length})</button>` : '';
      const note = this.data.hidden && !more ? `<p class="note">${this.data.hidden} more play only in the <a href="${APP_LINK}" target="_blank" rel="noopener">Android app</a>.</p>` : '';
      paint(box, items + more + note);
    },
    click(e) {
      const filter = e.target.closest('[data-filter]');
      const search = e.target.closest('[data-search]');
      if (filter) {
        this.filter = this.filter === filter.dataset.filter ? 'all' : filter.dataset.filter;
        this.limit = PAGE;
        this.drawFilters();
        this.update();
      } else if (search) {
        this.searching = search.dataset.search === 'open';
        this.term = '';
        this.drawFilters();
        this.update();
        if (this.searching) $('q').focus();
      } else if (e.target.closest('[data-more]')) {
        this.limit += PAGE * 2;
        this.update();
      }
    },
  };
}
