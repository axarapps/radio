"""One-off patch: the TUNO web follows the redesigned Android app. One merged home (search bar with a country chip and a
country sheet, Favorites and Recently played from all countries with a flag badge, "Radio in <country>"); on wide screens
two flat panes with a thin divider (list left, details right) that open on the last played or the country's top station."""
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
p = os.path.join(ROOT, 'index.html')
s = open(p, encoding='utf-8').read()


def rep(a, b, count=1):
    global s
    assert s.count(a) == count, (s.count(a), a[:90])
    s = s.replace(a, b)


# ---------- CSS ----------
rep("  @media (min-width: 900px) {\n    .wrap { max-width: none; margin: 0; width: 56%; }\n    .pview { left: 56%;",
    "  @media (min-width: 900px) {\n    .wrap { max-width: none; margin: 0; width: 54%; }\n    .pview { left: 54%;")
rep("  .btn.play { display: flex;", """  /* merged home: the search bar starts with the country chip */
  .search.merged { display: flex; align-items: center; height: 50px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); padding: 0 6px; }
  .search.merged:focus-within { border-color: var(--accent); }
  .search.merged input { flex: 1; min-width: 0; height: 100%; border: 0; border-radius: 0; background: transparent; padding: 0 16px 0 12px; outline: 0; }
  .cchip { all: unset; cursor: pointer; display: flex; align-items: center; gap: 6px; height: 38px; padding: 0 8px 0 4px; border-radius: 999px; background: var(--chip); flex: none; }
  .cchip img { width: 30px; height: 30px; border-radius: 50%; object-fit: cover; }
  .cchip svg { position: static; width: 16px; height: 16px; color: var(--muted); }
  .cchip:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  .sdiv { width: 1px; height: 24px; background: var(--border); margin-left: 8px; flex: none; }
  .tlogo { position: relative; display: block; width: calc(var(--s) * 1px); height: calc(var(--s) * 1px); }
  .tlogo .logo { width: 100%; height: 100%; }
  .tlogo .fb { position: absolute; top: -4px; right: -4px; width: 24px; height: 24px; border-radius: 50%; border: 2px solid var(--bg); object-fit: cover; background: var(--tile); }
  .labrow { display: flex; align-items: baseline; justify-content: space-between; }
  .labrow .label small { text-transform: none; letter-spacing: 0; font-weight: 600; color: var(--dim); margin-left: 8px; }
  .labrow a { color: var(--accent); font: 700 14px 'Figtree', sans-serif; text-decoration: none; margin-top: 22px; }
  .csheet { position: fixed; inset: 0; z-index: 60; display: none; background: rgba(5,8,18,.62); }
  .csheet.show { display: flex; align-items: flex-end; justify-content: center; }
  .csheet .card { width: 100%; max-width: 560px; max-height: 86vh; display: flex; flex-direction: column; background: var(--bg); border: 1px solid var(--border); border-radius: 28px 28px 0 0; padding: 18px 16px 0; }
  .csheet h3 { margin: 0 0 12px; font-size: 20px; }
  .csheet .csearch { height: 46px; width: 100%; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); color: var(--text); padding: 0 16px; font: inherit; outline: 0; margin-bottom: 8px; }
  .csheet .csearch:focus { border-color: var(--accent); }
  .csheet .clist { overflow-y: auto; margin: 0 -8px; padding: 0 8px 16px; }
  .crow { all: unset; cursor: pointer; display: flex; align-items: center; gap: 12px; width: 100%; box-sizing: border-box; padding: 9px 8px; border-radius: 14px; }
  .crow:hover, .crow:focus-visible { background: var(--chip); }
  .crow img { width: 34px; height: 34px; border-radius: 50%; object-fit: cover; flex: none; }
  .crow b { flex: 1; font-weight: 700; }
  .crow small { color: var(--dim); }
  .crow.on b { color: var(--accent); }
  @media (min-width: 600px) { .csheet.show { align-items: center; } .csheet .card { border-radius: 28px; max-height: 80vh; } }
  .btn.play { display: flex;""")

# ---------- JS: tile with the flag badge, the chosen country, the sheet ----------
rep("""const tile = (s, size) => `<button type="button" class="tile${current && current.id === s.id ? ' on' : ''}" data-id="${esc(s.id)}" data-size="${size}" style="--s:${size}">${logoHtml(s)}<b>${esc(s.name)}</b></button>`;""",
    """const badge = (s) => s.country ? `<img class="fb" src="${flagUrl(s.country)}" alt="" width="24" height="24" loading="lazy">` : '';
const tile = (s, size) => `<button type="button" class="tile${current && current.id === s.id ? ' on' : ''}" data-id="${esc(s.id)}" data-size="${size}" style="--s:${size}"><span class="tlogo" style="--s:${size}">${logoHtml(s)}${badge(s)}</span><b>${esc(s.name)}</b></button>`;""")

rep("""async function renderHome() {""", """let myCountry = load('radio.country', null);
const wide = () => matchMedia('(min-width: 900px)').matches;

/** On wide screens the details pane is never empty: it opens on the last played station, else the country's top one (not started). */
function paneStation(fallback) {
  if (current || !wide()) return;
  const st = recent[0] || fallback;
  if (!st) return;
  current = st;
  computeNeighbors(st);
  renderPv();
}

const CHEV_DOWN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
function openCountrySheet(onPick) {
  let box = $('csheet');
  if (!box) { box = document.createElement('div'); box.id = 'csheet'; box.className = 'csheet'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Choose a country'); document.body.appendChild(box); }
  const list = COUNTRIES.map((c) => ({ code: c.code, name: countryName(c.code), n: (app(c.code) || {}).stations })).sort((a, b) => a.name.localeCompare(b.name));
  box.innerHTML = '<div class="card"><h3>Choose a country</h3><input class="csearch" type="search" placeholder="Search countries" autocomplete="off" aria-label="Search countries"><div class="clist"></div></div>';
  const q = box.querySelector('.csearch');
  const out = box.querySelector('.clist');
  const draw = () => {
    const t = q.value.trim().toLowerCase();
    const m = list.filter((c) => !t || c.name.toLowerCase().includes(t) || c.code.toLowerCase() === t);
    out.innerHTML = m.map((c) => `<button type="button" class="crow${c.code === myCountry ? ' on' : ''}" data-code="${c.code}"><img src="${flagUrl(c.code)}" alt="" loading="lazy" width="34" height="34"><b>${esc(c.name)}</b><small>${c.n ?? ''}</small></button>`).join('') || '<div class="empty">No country found.</div>';
  };
  const close = () => { box.classList.remove('show'); document.removeEventListener('keydown', onKey); };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  box.onclick = (e) => {
    const r = e.target.closest('.crow');
    if (r) { close(); onPick(r.dataset.code); } else if (e.target === box) close();
  };
  document.addEventListener('keydown', onKey);
  q.addEventListener('input', draw);
  draw();
  box.classList.add('show');
  q.focus();
}

async function renderHome() {""")

# ---------- JS: the merged home ----------
rep("""      <div class="search">${ICON.search}<input id="q" type="search" placeholder="Search a country or station" autocomplete="off" aria-label="Search a country or station"></div></div>""",
    """      <div class="search merged"><button type="button" class="cchip" id="cchip" aria-label="Choose a country"></button><span class="sdiv"></span><input id="q" type="search" placeholder="Search stations or countries" autocomplete="off" aria-label="Search stations or countries"></div></div>""")

a = s.index("  const mine = await detectCountry();\n  if (route.code !== null) return;\n  let starters = [];")
b = s.index("  homeDraw = draw;")
new_body = """  let mine = myCountry || await detectCountry();
  if (route.code !== null) return;
  myCountry = mine;
  let starters = [];
  let startersLoaded = false;
  const chip = $('cchip');
  const drawChip = () => { chip.innerHTML = `<img src="${flagUrl(mine)}" alt="" width="30" height="30">${CHEV_DOWN}`; chip.title = countryName(mine); };
  const loadStarters = () => {
    startersLoaded = false;
    const code = mine;
    getCountry(code).then((l) => {
      if (code !== mine) return;
      starters = l.filter((st) => st.stream.url.startsWith('https:')).slice(0, 8);
      paneStation(starters[0]);
    }).catch(() => { starters = []; }).finally(() => { if (code === mine) { startersLoaded = true; if (route.code === null && homeDraw) homeDraw(); } });
  };
  drawChip();
  loadStarters();
  chip.addEventListener('click', () => openCountrySheet((code) => {
    mine = code; myCountry = code; save('radio.country', code);
    drawChip(); loadStarters(); draw();
  }));
  const q = $('q');
  const list = COUNTRIES.map((c) => app(c.code)).sort((a, b) => a.name.localeCompare(b.name));
  const card = (a) => `<a class="app" data-code="${a.code}" href="${slugOf(a.code)}/" style="--a:${a.accent}">
        <img class="flag" src="${flagUrl(a.code)}" alt="" loading="lazy" width="44" height="44"><b>${esc(a.name.replace(/^Radio /, ''))}</b><small>${a.stations}</small></a>`;
  const draw = () => {
    const term = q.value.trim().toLowerCase();
    const match = (a) => a.name.toLowerCase().includes(term) || countryName(a.code).toLowerCase().includes(term) || a.code.toLowerCase() === term;
    const rec = recent.filter((r) => !isFav(r.id)).slice(0, 10);
    const sk = '<div class="skslots">' + '<div class="shim"></div>'.repeat(6) + '</div>';
    let html = '';
    if (!term) {
      if (favs.length) html += `<div class="label">Favorites<small>all countries</small></div><div class="tiles">${favs.map((f) => tile(f, 84)).join('')}</div>`;
      if (rec.length) html += `<div class="label">Recently played</div><div class="tiles">${rec.map((r) => tile(r, 72)).join('')}</div>`;
      html += `<div class="labrow"><div class="label">Radio in ${esc(countryName(mine))}</div><a href="${slugOf(mine)}/" data-code="${mine}">See all</a></div>`;
      html += starters.length ? `<div class="slots">${starters.map(slot).join('')}</div>` : startersLoaded ? '<div class="empty">No stations for this country yet.</div>' : sk;
      html += '<div id="home-news"></div>';
      if (TUNO.live) html += tunoCard();
    } else {
      const m = list.filter(match);
      if (m.length) html += '<div class="label">Countries</div><div class="apps">' + m.map(card).join('') + '</div>';
    }
    let hits = [];
    if (term.length >= 2) {
      hits = searchStations(term);
      const loading = prefetchState.done < prefetchState.total;
      const mineHits = hits.filter((h) => h.country === mine);
      const otherHits = hits.filter((h) => h.country !== mine);
      if (mineHits.length) html += `<div class="label">In ${esc(countryName(mine))}</div><div class="list">${mineHits.map(stationRow).join('')}</div>`;
      if (otherHits.length) html += `<div class="label">Other countries</div><div class="list">${otherHits.map(stationRow).join('')}</div>`;
      if (!hits.length) html += `<div class="label">Stations</div><div class="empty">${loading ? 'Searching…' : 'No station found.'}</div>`;
      if (loading && hits.length) html += `<p class="note" style="text-align:center">Still searching: ${prefetchState.done} of ${prefetchState.total} countries</p>`;
    }
    $('home-lists').innerHTML = html || '<div class="empty">Nothing found.</div>';
    shown = hits.concat(favs, rec, recent, starters);
    if (!term) getNews(mine).then((n) => {
      const box = $('home-news');
      if (box && route.code === null) box.innerHTML = n.length ? '<div class="label">News</div>' + n.slice(0, 2).map(newsRow).join('') : '';
    });
  };
"""
s = s[:a] + new_body + s[b:]
rep("  draw();\n  window.scrollTo(0, 0);\n}\n\nasync function renderCountry(code) {", "  draw();\n  paneStation(null);\n  window.scrollTo(0, 0);\n}\n\nasync function renderCountry(code) {")

rep("  stations = stations.filter((s) => s.stream.url.startsWith('https:'));
  const cats = ['all', 'fav'", "  stations = stations.filter((s) => s.stream.url.startsWith('https:'));
  paneStation(stations[0]);
  const cats = ['all', 'fav'")

rep("    .pbgfade { background: linear-gradient(rgba(10,16,32,.5), rgba(10,16,32,.92)); }
  }", "    .pbgimg, .pbgfade { display: none; }
  }")
rep("  .btn.play { display: flex;", "  .label small { text-transform: none; letter-spacing: 0; font-weight: 600; color: var(--dim); margin-left: 8px; }
  .btn.play { display: flex;")

open(p, 'w', encoding='utf-8').write(s)
print('patched')
