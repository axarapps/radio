// Bottom sheets: country picker and sleep timer. Back closes a sheet instead of leaving the page.
let sheetClose = null;
function openSheet(box, onClose) {
  sheetClose = () => { box.classList.remove('show'); document.removeEventListener('keydown', onSheetKey); if (onClose) onClose(); };
  history.pushState({ app: 1, sheet: 1 }, '', location.href);
  document.addEventListener('keydown', onSheetKey);
  box.classList.add('show');
}
function onSheetKey(e) { if (e.key === 'Escape') dismissSheet(); }
// Closes through history, so that the entry opened with the sheet is used up; `then` runs once the sheet is gone.
function dismissSheet(then) {
  if (!sheetClose) { if (then) then(); return; }
  const close = sheetClose;
  sheetClose = () => { close(); if (then) then(); };
  history.back();
}
function sheetBox(id, label) {
  let box = $(id);
  if (!box) { box = document.createElement('div'); box.id = id; box.className = 'csheet'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', label); document.body.appendChild(box); }
  return box;
}
const SHEET_CHECK_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>';
function openCountrySheet(onPick) {
  const box = sheetBox('csheet', 'Choose a country');
  const list = COUNTRIES.map((c) => ({ code: c.code, name: countryName(c.code), n: c.stations })).sort((a, b) => a.name.localeCompare(b.name));
  box.innerHTML = `<div class="card"><i class="handle"></i><label class="csearchbox">${ICON.search}<input class="csearch" type="search" placeholder="Search a country" autocomplete="off" aria-label="Search countries"></label><div class="clist"></div></div>`;
  const q = box.querySelector('.csearch');
  const out = box.querySelector('.clist');
  const draw = () => {
    const t = q.value.trim().toLowerCase();
    const m = list.filter((c) => !t || c.name.toLowerCase().includes(t) || c.code.toLowerCase() === t);
    // the chosen country first, like the app
    m.sort((a, b) => (b.code === state.country) - (a.code === state.country));
    out.innerHTML = m.map((c) => `<button type="button" class="crow${c.code === state.country ? ' on' : ''}" data-code="${c.code}"><img src="${flagUrl(c.code)}" alt="" loading="lazy" width="48" height="48"><b>${esc(c.name)}</b>${c.code === state.country ? SHEET_CHECK_ICON : `<small>${c.n ? c.n + ' stations' : ''}</small>`}</button>`).join('') || '<div class="empty">No country found</div>';
  };
  box.onclick = (e) => {
    const r = e.target.closest('.crow');
    if (r) dismissSheet(() => onPick(r.dataset.code)); else if (e.target === box) dismissSheet();
  };
  q.addEventListener('input', draw);
  draw();
  openSheet(box);
  q.focus();
}

// The sleep timer sheet, like the app: a ring with the minutes, the five steps, Start timer.
const SLEEP_STEPS = [15, 30, 45, 60, 90];
function openSleepSheet() {
  const box = sheetBox('ssheet', 'Sleep timer');
  const R = 84, C = 2 * Math.PI * R;
  let min = 45;
  box.innerHTML = `<div class="card sleepcard"><i class="handle"></i>
    <div class="shead"><span class="moonbox">${ICON.moon}</span><h3>Sleep timer</h3></div>
    <div class="ring"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="${R}" class="trk"/><circle cx="100" cy="100" r="${R}" class="arc" stroke-dasharray="${C}" transform="rotate(-90 100 100)"/><circle r="11" class="knob"/></svg>
      <div class="mid"><b></b><span>minutes</span><em></em></div></div>
    <div class="steps">${SLEEP_STEPS.map((m) => `<button type="button" data-m="${m}">${m}m</button>`).join('')}</div>
    <button type="button" class="startbtn">Start timer</button>
    ${player.sleepEnd ? '<button type="button" class="cancelbtn off">Turn off timer</button>' : ''}<button type="button" class="cancelbtn">Cancel</button></div>`;
  const draw = () => {
    const f = min / 90, ang = f * 2 * Math.PI;
    box.querySelector('.arc').style.strokeDashoffset = String(C * (1 - f));
    const knob = box.querySelector('.knob');
    knob.setAttribute('cx', String(100 + R * Math.sin(ang)));
    knob.setAttribute('cy', String(100 - R * Math.cos(ang)));
    box.querySelector('.mid b').textContent = String(min);
    const end = new Date(Date.now() + min * 60000);
    box.querySelector('.mid em').textContent = 'Ends at ' + end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    box.querySelectorAll('.steps button').forEach((b) => b.classList.toggle('on', Number(b.dataset.m) === min));
  };
  box.onclick = (e) => {
    const step = e.target.closest('[data-m]');
    if (step) { min = Number(step.dataset.m); draw(); return; }
    if (e.target.closest('.startbtn')) dismissSheet(() => player.setSleep(min));
    else if (e.target.closest('.cancelbtn.off')) dismissSheet(() => player.setSleep(0));
    else if (e.target.closest('.cancelbtn') || e.target === box) dismissSheet();
  };
  draw();
  openSheet(box);
}
