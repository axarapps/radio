// Countries, stations, news and the search index, all from the public tuno-data files.
const SOURCE = 'https://akarafilovski.github.io/tuno-data/';
let COUNTRIES = [];
const cache = new Map();

function json(url) {
  if (!cache.has(url)) {
    const request = fetch(url).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });
    cache.set(url, request.catch((e) => { cache.delete(url); throw e; }));
  }
  return cache.get(url);
}
async function getCountries() {
  if (!COUNTRIES.length) COUNTRIES = await json('countries.json');
  return COUNTRIES;
}
const regionNames = (() => { try { return new Intl.DisplayNames(['en'], { type: 'region' }); } catch (e) { return null; } })();
function countryName(code) {
  if (code === 'MK') return 'Macedonia';
  const known = COUNTRIES.find((x) => x.code === code);
  if (known && known.name) return known.name;
  try { return (regionNames && regionNames.of(code)) || code; } catch (e) { return code; }
}
const slugOf = (code) => (COUNTRIES.find((x) => x.code === code) || {}).slug || code.toLowerCase();
const flagUrl = (code) => SOURCE + 'flags/' + code.toLowerCase() + '.png';

async function detectCountry() {
  let code = null;
  try { code = (await json('tz.json'))[Intl.DateTimeFormat().resolvedOptions().timeZone] || null; } catch (e) {}
  if (!code) {
    const m = (navigator.languages || [navigator.language || '']).map((l) => /[-_]([A-Za-z]{2})$/.exec(l)).find(Boolean);
    code = m ? m[1].toUpperCase() : 'US';
  }
  return COUNTRIES.some((c) => c.code === code) ? code : 'US';
}

// Browsers block old http streams on a secure page, so only https ones are listed; the rest play in the Android app.
const playable = (s) => s.stream.url.startsWith('https:');
/** A country's radio or TV: the researched top stations first, the rest in the catalog's order. */
async function getStations(code, type) {
  const all = (await json(SOURCE + type + '/' + code + '.json')).stations;
  const list = all.filter(playable).map((s) => ({ ...s, type, country: s.country || code }));
  list.sort((a, b) => (a.rank ?? 1e9) - (b.rank ?? 1e9));
  list.forEach((s) => seen.set(s.id, s));
  return { list, hidden: all.length - list.length };
}
async function getNews(code) {
  try { return (await json(SOURCE + 'news/' + code + '.json')).headlines || []; } catch (e) { return []; }
}

// ---------- search across all countries: one small index, the station itself is loaded when it is opened ----------
const fold = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
let searchRows = null;
async function getSearchRows() {
  if (!searchRows) {
    const rows = await json(SOURCE + 'search/index.json');
    searchRows = rows.map(([id, name, country, kind, logoUrl]) => ({ id, name, country, type: kind === 't' ? 'tv' : 'radio', logoUrl, key: fold(name) }));
  }
  return searchRows;
}
function searchStations(rows, term, country) {
  const rank = (r) => (r.key.startsWith(term) ? 0 : 1);
  const found = rows.filter((r) => r.key.includes(term)).sort((a, b) => rank(a) - rank(b) || a.key.localeCompare(b.key));
  return { inCountry: found.filter((r) => r.country === country).slice(0, 30), others: found.filter((r) => r.country !== country).slice(0, 30) };
}
async function loadHit(hit) {
  const { list } = await getStations(hit.country, hit.type);
  return list.find((s) => s.id === hit.id) || null;
}
