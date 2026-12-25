// The pieces screens are built from: station art, rail tiles, home slots, list rows and headers.
const artIcon = (tv) => `<span class="gen">${tv ? ICON.tv : ICON.radio}</span>`;
/** The station picture; the radio or TV icon stays until a logo really loads. */
function art(s, extra = '') {
  const tv = s.type === 'tv';
  const url = s.logoUrl ? s.logoUrl.replace(/^http:/, 'https:') : '';
  const img = url ? `<img src="${esc(url)}" alt="" loading="lazy" referrerpolicy="no-referrer" onload="this.parentNode.classList.add('loaded')" onerror="this.remove()">` : '';
  return `<span class="art${tv ? ' tvart' : ''} ${extra}">${artIcon(tv)}${img}</span>`;
}
/** Writes new markup only when it differs, so pictures do not flicker and the rails keep their place. */
function paint(box, html) {
  if (box.painted === html && box.firstChild) return;
  const lefts = [...box.querySelectorAll('.rail')].map((r) => r.scrollLeft);
  box.innerHTML = html;
  box.painted = html;
  box.querySelectorAll('.rail').forEach((r, i) => { r.scrollLeft = lefts[i] || 0; });
}
const playingId = () => (player.current && player.isOn() ? player.current.id : null);
const subtitle = (s) => (s.channelOf ? 'Channel · ' + s.channelOf : s.region || capital(s.category));

function heartButton(s, extra = '') {
  const on = isFav(s.id);
  return `<button type="button" class="heart ${extra}${on ? ' on' : ''}" data-fav="${esc(s.id)}" aria-label="${on ? 'Remove from favorites' : 'Add to favorites'}">${HEART(on)}</button>`;
}
function railTile(s) {
  if (!seen.has(s.id)) seen.set(s.id, s);
  const flag = s.country ? `<img class="fb" src="${flagUrl(s.country)}" alt="${esc(countryName(s.country))}" loading="lazy">` : '';
  return `<button type="button" class="tile${playingId() === s.id ? ' on' : ''}" data-play="${esc(s.id)}"><span class="tart">${art(s, 'cover')}${flag}</span><b>${esc(s.name)}</b></button>`;
}
function rail(title, note, stations) {
  if (!stations.length) return '';
  return `<div class="head"><h2>${title}</h2>${note ? `<small>${note}</small>` : ''}</div><div class="rail">${stations.map(railTile).join('')}</div>`;
}
const slot = (s) => `<button type="button" class="slot${playingId() === s.id ? ' on' : ''}" data-play="${esc(s.id)}">${art(s)}<b>${esc(s.name)}</b>${ICON.play}</button>`;

function stationRow(s) {
  const on = playingId() === s.id;
  return `<div class="row${on ? ' on' : ''}" role="button" tabindex="0" data-play="${esc(s.id)}">${art(s)}
    <span class="t"><b>${esc(s.name)}</b><small>${on ? 'LIVE · ' : ''}${esc(subtitle(s))}</small></span>${heartButton(s)}</div>`;
}
function stationCard(s) {
  const on = playingId() === s.id;
  return `<div class="gcard${on ? ' on' : ''}" role="button" tabindex="0" data-play="${esc(s.id)}"><span class="tart">${art(s, 'cover')}${heartButton(s, 'corner')}
    ${on ? '<em class="live">LIVE</em>' : ''}</span><b>${esc(s.name)}</b></div>`;
}
const skeleton = (n, cls) => `<div class="${cls}">${'<div class="shim"></div>'.repeat(n)}</div>`;
const countryChip = () => `<button type="button" class="cchip named" data-country aria-label="Choose a country"><img src="${flagUrl(state.country)}" alt="">
  <span>${esc(countryName(state.country))}</span>${ICON.down}</button>`;
const pageHeader = (title) => `<div class="bar"><button type="button" class="icon" data-back aria-label="Back">${ICON.back}</button><h1 class="small">${title}</h1></div>`;
