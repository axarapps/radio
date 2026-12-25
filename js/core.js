// Small helpers, icons and the saved state every screen shares.
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function load(key, def) { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : def; } catch (e) { return def; } }
function save(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {} }
function toast(text) { const t = $('toast'); t.textContent = text; t.classList.add('show'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('show'), 2200); }
const capital = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : '');
const PLAY_URL = 'https://play.google.com/store/apps/details?id=';
const APP_LINK = PLAY_URL + 'com.axar.tuno';

const line = (d, w = 2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const solid = (d) => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${d}</svg>`;
const ICON = {
  home: line('<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>'),
  radio: line('<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M6 8l11-5"/><circle cx="8.5" cy="14" r="2.5"/><path d="M14 12h4M14 16h4"/>'),
  tv: line('<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8"/>'),
  news: line('<path d="M4 4l2 1.5L8 4l2 1.5L12 4l2 1.5L16 4l2 1.5L20 4v16H4z"/><path d="M8 10h8M8 14h3M14 14h2"/>'),
  tune: line('<path d="M4 7h10M18 7h2M4 17h4M12 17h8M4 12h2M10 12h10M14 5v4M8 15v4M10 10v4"/>'),
  search: line('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', 2.2),
  back: line('<path d="M19 12H5M11 6l-6 6 6 6"/>', 2.2),
  left: line('<path d="M15 5l-7 7 7 7"/>', 2.4),
  right: line('<path d="M9 5l7 7-7 7"/>', 2.4),
  down: line('<path d="M6 9l6 6 6-6"/>', 2.4),
  play: solid('<path d="M8 5.2v13.6a1 1 0 0 0 1.5.86l11-6.8a1 1 0 0 0 0-1.72l-11-6.8A1 1 0 0 0 8 5.2z"/>'),
  pause: solid('<rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/>'),
  moon: line('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>', 2.2),
  share: line('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>'),
  globe: line('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'),
  more: solid('<circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/>'),
  theme: line('<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>'),
  list: line('<path d="M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1"/>'),
  place: line('<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  shield: line('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>'),
  apps: line('<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>'),
  android: line('<path d="M12 3v11m0 0-4-4m4 4 4-4M5 20h14"/>'),
  external: line('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>', 2.2),
};
const HEART = (on) => `<svg viewBox="0 0 24 24" fill="${on ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 2.7 4.5 6.3 4.5c2 0 3.7 1.1 4.6 2.7h2.2c.9-1.6 2.6-2.7 4.6-2.7 3.6 0 5.4 3.7 3.9 7.2C19.5 16.4 12 21 12 21z"/></svg>`;
const LOGO = '<span class="tmark" aria-hidden="true">' + [[7.7, 560], [11.6, 700], [16.4, 480], [22.2, 760], [28, 600], [22.2, 720], [16.4, 520], [11.6, 660], [7.7, 580]]
  .map(([h, d]) => `<i style="--h:${h};--d:${d}ms"></i>`).join('') + '</span>';

// ---------- saved state (the same keys as before, so nobody loses their favorites) ----------
const state = {
  country: null,
  favs: load('radio.favs', []),
  recent: load('radio.recent', []),
  theme: load('radio.theme', 'system'),
  view: load('radio.view', 'list'),
};
const MAX_RECENT = 30;
const seen = new Map();   // every station drawn so far, so a tap can find it by id
const slim = (s) => ({ id: s.id, name: s.name, type: s.type || 'radio', country: s.country, category: s.category, region: s.region, logoUrl: s.logoUrl, website: s.website, channelOf: s.channelOf, stream: s.stream });
const isFav = (id) => state.favs.some((f) => f.id === id);
const findStation = (id) => seen.get(id) || state.favs.find((x) => x.id === id) || state.recent.find((x) => x.id === id);
function toggleFav(s) {
  state.favs = isFav(s.id) ? state.favs.filter((f) => f.id !== s.id) : [slim(s), ...state.favs];
  save('radio.favs', state.favs);
  toast(isFav(s.id) ? 'Added to favorites' : 'Removed from favorites');
}
function addRecent(s) {
  state.recent = [slim(s), ...state.recent.filter((r) => r.id !== s.id)].slice(0, MAX_RECENT);
  save('radio.recent', state.recent);
}
function shareText(text, url) {
  if (navigator.share) { navigator.share({ text, url }).catch(() => {}); return; }
  try { navigator.clipboard.writeText(text + '\n' + url); toast('Link copied'); } catch (e) {}
}
function applyTheme() {
  const dark = state.theme === 'dark' || (state.theme === 'system' && !matchMedia('(prefers-color-scheme: light)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name="theme-color"]').content = dark ? '#0A1020' : '#F5F7FD';
}
