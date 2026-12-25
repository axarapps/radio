// What shows the player: the mini player with its menu, the tablet pane and the full screen TV player.
const bigIcon = () => (player.status === 'loading' ? '<span class="spin"></span>' : player.status === 'playing' ? ICON.pause : ICON.play);
const FAIL_TEXT = "This station can't play in the browser right now.";
const website = (s, cls, label) => (s.website ? `<a class="${cls}" href="${esc(s.website)}" target="_blank" rel="noopener noreferrer" aria-label="Website">${ICON.globe}${label}</a>` : '');
const shareStation = (s) => shareText(`Listening to ${s.name} on TUNO 📻`, location.origin + router.base + slugOf(s.country) + '/');

function drawMini() {
  const box = $('player');
  const s = player.current;
  const show = !!s && player.isRadio();
  box.hidden = !show;
  document.body.classList.toggle('has-player', show);
  if (!show) { $('menu').hidden = true; return; }
  const place = player.status === 'failed' ? FAIL_TEXT : s.region || countryName(s.country);
  const min = player.minutesLeft();
  if (box.dataset.id !== s.id) { box.dataset.id = s.id; $('p-art').innerHTML = art(s); $('p-name').textContent = s.name; }
  $('p-sub').innerHTML = LOGO + `<span${player.status === 'failed' ? ' class="err"' : ''}>${esc(place)}</span>`;
  $('p-btn').innerHTML = bigIcon();
  $('p-btn').setAttribute('aria-label', player.status === 'playing' ? 'Pause' : 'Play');
  $('p-more').classList.toggle('on', !!min);
}
function openMenu() {
  const s = player.current;
  const item = (act, icon, text) => `<button type="button" role="menuitem" data-act="${act}">${icon}<span>${text}</span></button>`;
  const min = player.minutesLeft();
  $('menu').innerHTML = item('fav', HEART(isFav(s.id)), isFav(s.id) ? 'Remove from favorites' : 'Add to favorites')
    + item('sleep', ICON.moon, 'Sleep timer' + (min ? ` · ${min} min` : '')) + item('share', ICON.share, 'Share') + website(s, 'mlink', '<span>Website</span>');
  $('menu').hidden = false;
}
/** The actions the mini player menu, the pane and the TV player share. */
function playerAction(act) {
  const s = player.current || pane.station;
  if (!s) return;
  if (act === 'sleep') openSleepSheet();
  else if (act === 'share') shareStation(s);
  else if (act === 'fav') { toggleFav(s); refresh(); }
}

// ---------- the pane beside the list on wide screens: never empty, it opens on the last or the top station ----------
const pane = {
  station: null,
  list: [],
  wide: () => matchMedia('(min-width: 900px) and (min-height: 600px)').matches,
  suggest(s) {
    if (player.current || this.station || !s) return;
    this.show(state.recent.find((r) => r.type !== 'tv') || s);
  },
  async show(s) {
    this.station = s;
    this.draw();
    try { this.list = (await getStations(s.country, 'radio')).list; } catch (e) { this.list = []; }
    this.draw();
  },
  neighbor(step) {
    const i = this.list.findIndex((x) => x.id === (this.station || {}).id);
    return i >= 0 && this.list.length > 1 ? this.list[(i + step + this.list.length) % this.list.length] : null;
  },
  draw() {
    const el = $('pane');
    const s = player.isRadio() ? player.current : this.station;
    if (!s) { paint(el, `<div class="pempty">${LOGO}<b>Pick a station</b><span>It opens here, next to the list.</span></div>`); return; }
    const mine = player.current && player.current.id === s.id;
    const skip = (x, step) => (x
      ? `<button type="button" class="pskip" data-skip="${step}" aria-label="${step < 0 ? 'Previous' : 'Next'} station: ${esc(x.name)}"><span>${step < 0 ? ICON.left : ''}${art(x)}${step > 0 ? ICON.right : ''}</span><b>${esc(x.name)}</b></button>`
      : '<span class="pskip"></span>');
    const round = (act, icon, label, on) => `<button type="button" class="pround${on ? ' on' : ''}" data-act="${act}" aria-label="${label}">${icon}</button>`;
    paint(el, `<div class="ptop">${round('share', ICON.share, 'Share', false)}${website(s, 'pround', '')}</div>
      <div class="pcover">${art(s, 'cover')}</div><h2>${esc(s.name)}</h2>
      <div class="pchips">${s.region ? `<span>${esc(s.region)}</span>` : ''}<span class="live">● LIVE</span></div>
      ${mine && player.status === 'failed' ? `<p class="err">${FAIL_TEXT}</p>` : ''}
      <div class="pactions">${round('fav', HEART(isFav(s.id)), 'Favorite', isFav(s.id))}${round('sleep', ICON.moon, 'Sleep timer', !!player.sleepEnd)}</div>
      <div class="pctl">${skip(this.neighbor(-1), -1)}<button type="button" class="pbig" data-act="play" aria-label="Play or pause">${mine ? bigIcon() : ICON.play}</button>${skip(this.neighbor(1), 1)}</div>`);
  },
  click(e) {
    const skip = e.target.closest('[data-skip]');
    const act = e.target.closest('[data-act]');
    if (skip) openStation(this.neighbor(Number(skip.dataset.skip)));
    else if (act && act.dataset.act === 'play') { if (player.current && player.current.id === this.station.id) player.toggle(); else openStation(this.station); }
    else if (act) playerAction(act.dataset.act);
  },
};

// ---------- the TV player ----------
function drawTv() {
  const s = player.current;
  if (!s || s.type !== 'tv') return;
  $('tv-name').textContent = s.name;
  $('tv-fav').innerHTML = HEART(isFav(s.id));
  $('tv-fav').classList.toggle('on', isFav(s.id));
  $('tv-sleep').classList.toggle('on', !!player.sleepEnd);
  const msg = player.status === 'failed' ? "This channel can't play in the browser. Try it in the Android app." : '';
  $('tv-msg').textContent = msg;
  $('tv-wait').hidden = player.status !== 'loading';
}
function drawPlayer() { drawMini(); drawTv(); if (pane.wide()) pane.draw(); }

$('p-btn').addEventListener('click', () => player.toggle());
$('p-more').addEventListener('click', (e) => { e.stopPropagation(); if ($('menu').hidden) openMenu(); else $('menu').hidden = true; });
$('menu').addEventListener('click', (e) => {
  const act = e.target.closest('[data-act]');
  $('menu').hidden = true;
  if (act) { e.stopPropagation(); playerAction(act.dataset.act); }
});
document.addEventListener('click', () => { $('menu').hidden = true; });
$('pane').addEventListener('click', (e) => pane.click(e));
$('tv').addEventListener('click', (e) => { const act = e.target.closest('[data-act]'); if (act) playerAction(act.dataset.act); });
