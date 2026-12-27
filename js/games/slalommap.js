
import { CLEAR } from './slalomclear.js';
import { medalSvg, diamondSvg } from './slalomcards.js';
import { menusOn, X_ICON } from './slalommenu.js';

const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

export const RUN_LOOK = [
  { color: '#2f8a4a', mark: 'circle' },
  { color: '#2459a8', mark: 'square' },
  { color: '#1d2027', mark: 'diamond' },
  { color: '#1d2027', mark: 'double' },
  { color: '#a5542c', mark: 'triangle' },
  { color: '#3d9a9c', mark: 'wave' },
];
const MEDAL_COL = ['', '#c9874f', '#aeb8c1', '#e6b94a', '#7fcbe3'];

function markSvg(look, size = 24, col) {
  const c = col || look.color;
  const inner = {
    circle: `<circle cx="12" cy="12" r="5.4" fill="${c}"/>`,
    square: `<rect x="7.2" y="7.2" width="9.6" height="9.6" fill="${c}"/>`,
    diamond: `<path d="M12,5.6 L18.4,12 L12,18.4 L5.6,12 Z" fill="${c}"/>`,
    double: `<path d="M8,7 L11.6,12 L8,17 L4.4,12 Z M16,7 L19.6,12 L16,17 L12.4,12 Z" fill="${c}"/>`,
    triangle: `<path d="M12,6 L18,17 L6,17 Z" fill="${c}"/>`,
    wave: `<path d="M5.5,14 q3.25,-5 6.5,0 t6.5,0 M5.5,9.6 q3.25,-5 6.5,0 t6.5,0" stroke="${c}" stroke-width="2.1" fill="none" stroke-linecap="round"/>`,
    flag: `<path d="M8.5,5 L8.5,19 M8.5,5.6 L17.5,8.8 L8.5,12" stroke="#c8322a" stroke-width="1.9" fill="#c8322a" stroke-linejoin="round"/>`,
    house: `<path d="M4.6,12.2 L12,5.8 L19.4,12.2 M7.2,10.6 V17.8 H16.8 V10.6" stroke="${c}" stroke-width="2.1" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M10.9,17.8 V14 H13.1 V17.8" fill="${c}"/>`,
    bowl: `<path d="M5,10 Q12,22 19,10" stroke="#2459a8" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M12,3.6 l1.4,3 3.2,.35 -2.4,2.1 .7,3.1 -2.9,-1.7 -2.9,1.7 .7,-3.1 -2.4,-2.1 3.2,-.35 Z" fill="#e6b94a"/>`,
  }[look.mark];
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true">${inner}</svg>`;
}

export const subOf = (s, marks, long) => (!s.open ? s.why : marks === 'full' ? [s.best, s.goals && s.goals[1] ? `${s.goals[0]} of ${s.goals[1]}${long ? ' goals' : ''}` : ''].filter(Boolean).join(' · ') : marks === 'medal' ? s.best || '' : '');
const lookOf = s => (s.run === 'daily' ? (s.like != null && RUN_LOOK[s.like] ? RUN_LOOK[s.like] : { mark: 'flag' }) : s.run === 'open' ? { mark: 'bowl' } : s.run === 'hill' ? { mark: 'house', color: '#1f6f78' } : RUN_LOOK[s.run]);
export const runMark = (run, size = 20) => markSvg(lookOf({ run }), size);
const labelOf = s => [s.name, s.runName, s.open ? s.far || '' : s.why, s.medal ? ['', 'bronze', 'silver', 'gold', 'Diamond'][s.medal] + ' medal' : '', s.best, s.goals && s.goals[1] ? `${s.goals[0]} of ${s.goals[1]} goals` : '',
  s.open && s.rx ? 'remix open' + (s.rx.medal ? ', remix ' + ['', 'bronze', 'silver', 'gold', 'Diamond'][s.rx.medal] : '') + (s.rx.best ? ' ' + s.rx.best : '') : ''].filter(Boolean).join(', ');
const RX_SVG = '<svg viewBox="0 0 12 12" width="9" height="9" aria-hidden="true"><path d="M2 4h7.2M7.4 2.2 9.2 4 7.4 5.8M10 8H2.8M4.6 6.2 2.8 8l1.8 1.8" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function plateOf(s) {
  const ring = CLEAR.list === 'ring' && s.medal;
  const p = el('span', 'sm-plate' + (ring ? ' m' + s.medal : ''));
  p.innerHTML = markSvg(lookOf(s), 24, s.open ? null : '#9aa5b1');
  if (ring) p.style.setProperty('--sm-ring', MEDAL_COL[s.medal]);
  if (s.open && s.rx) {
    const b = el('span', 'sm-rx' + (s.rx.medal ? ' m' + s.rx.medal : ''));
    b.innerHTML = RX_SVG;
    if (s.rx.medal) b.style.setProperty('--sm-ring', MEDAL_COL[s.rx.medal]);
    p.append(b);
  }
  if (s.open && s.goals && s.goals[1] && CLEAR.goals === 'on') {
    const pips = el('span', 'sm-pips');
    for (let j = 0; j < s.goals[1]; j++) pips.append(el('i', j < s.goals[0] ? 'on' : null));
    p.append(pips);
  }
  return p;
}
const signClass = (base, s) => base + (s.open ? s.far ? ' far' : '' : ' locked') + (s.here ? ' here' : '') + (s.medal === 4 ? ' diamond' : '');

const LOCK_SVG = '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><rect x="3" y="7" width="10" height="7.5" rx="1.6" fill="currentColor"/><path d="M5.2 7V5.2a2.8 2.8 0 0 1 5.6 0V7" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>';
function listView(signs, look, pick, runNames, pin = null) {
  const page = el('div', 'sm-list');
  const tag = s => {
    const t = el('span', 'sm-tag');
    t.append(el('b', null, s.name));
    const sub = !s.open ? '' : subOf(CLEAR.goals === 'on' ? s : { ...s, goals: null }, 'full', true);
    const word = CLEAR.list === 'word' && s.open && s.medal ? ['', 'Bronze', 'Silver', 'Gold', 'Diamond'][s.medal] : '';
    if (s.far) t.append(el('small', null, s.far));
    else if (s.fresh) t.append(el('small', 'sm-new', 'New today' + (/^Like /.test(s.best || '') ? ', like ' + s.best.slice(5) : '')));
    else if (sub || word) { const sm = el('small'); if (word) { sm.append(el('b', 'sm-word', word)); if (sub) sm.append(' · '); } if (sub) sm.append(sub); t.append(sm); }
    if (s.open && s.rx) t.append(el('small', 'sm-rxline', 'Remix' + (s.rx.best ? ': ' + s.rx.best + (s.rx.medal ? ' · ' + ['', 'Bronze', 'Silver', 'Gold', 'Diamond'][s.rx.medal] : '') : ' open')));
    return t;
  };
  const row = s => {
    const b = el('button', signClass('sm-row', s));
    b.type = 'button';
    b.append(plateOf(s), tag(s));
    if (CLEAR.list === 'medal' && s.open && s.run !== 'open' && s.run !== 'hill') {
      const m = el('span', 'sm-medal' + (s.medal ? ' m' + s.medal : ' empty'));
      if (s.medal) m.innerHTML = s.medal === 4 ? diamondSvg(26) : medalSvg(s.medal, 22);
      else if (CLEAR.empty === 'on') m.append(el('i'));
      if (s.medal || CLEAR.empty === 'on') b.append(m);
    }
    b.setAttribute('aria-label', labelOf(s));
    b.addEventListener('click', () => pick(s));
    return b;
  };
  const sheet = (head, mark, line, rows, locked) => {
    const sec = el('section', 'sm-sheet' + (locked ? ' locked' : ''));
    const h = el('h3', 'sm-sheeth');
    if (mark) { const m = el('span', 'sm-plate sm-small'); m.innerHTML = markSvg(mark, 20); h.append(m); }
    h.append(el('span', null, head));
    if (line && !locked) h.append(el('small', null, line));
    sec.append(h);
    if (line && locked) { const p = el('p', 'sm-shut'); p.innerHTML = LOCK_SVG; p.append(el('span', null, line.replace(/ to open$/, '') + ' opens it')); sec.append(p); }
    sec.append(...rows);
    return sec;
  };
  const daily = signs.find(s => s.run === 'daily'), open = signs.find(s => s.run === 'open'), hill = signs.find(s => s.run === 'hill');
  const single = s => { const sec = el('section', 'sm-sheet'); sec.append(row(s)); return sec; };
  if (daily) (pin || page).append(single(daily));
  runNames.forEach((name, r) => {
    const list = signs.filter(s => s.run === r);
    if (!list.length) return;
    const done = list.filter(s => s.best).length;
    page.append(sheet(name, RUN_LOOK[r], !list[0].open ? list[0].why : done ? `${done} of ${list.length} finished` : `${list.length} courses`, (r === 0 && hill ? [hill, ...list] : list).map(row), !list[0].open));
  });
  if (open) page.append(single(open));
  return page;
}


export function trailMap(signs, opts = {}) {
  const look = { text: 13, ...(opts.look || {}) };
  const root = el('div', 'sm-map');
  root.style.setProperty('--sm-fs', look.text + 'px');
  root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', opts.title || 'Courses');
  const bar = el('div', 'sm-bar');
  const close = el('button', 'sm-close', '✕'); close.type = 'button'; close.setAttribute('aria-label', 'Close');
  if (menusOn()) close.innerHTML = X_ICON;
  close.addEventListener('click', () => opts.onClose && opts.onClose());
  if (opts.onBack) {
    const back = el('button', 'sm-back', '‹ Menu'); back.type = 'button';
    back.addEventListener('click', () => opts.onBack());
    bar.append(back);
  }
  const title = el('h2', 'sm-title', opts.title || 'Courses');
  if (opts.season) title.append(el('small', 'sm-season', opts.season));
  bar.append(title, close);
  root._back = opts.onBack || opts.onClose || null;
  const scroll = el('div', 'sm-scroll');
  const pin = opts.pin ? el('div', 'sm-pin') : null;
  const list = listView(signs, look, s => opts.onPick && opts.onPick(s), opts.runs || [], pin);
  scroll.append(list);
  root.append(bar, ...(pin ? [pin] : []), scroll);
  requestAnimationFrame(() => { const here = list.querySelector('.here'), far = here && (!opts.pin || here.offsetTop + here.offsetHeight > scroll.clientHeight * 0.86); scroll.scrollTop = far ? Math.max(0, here.offsetTop - scroll.clientHeight * 0.4) : 0; });
  return root;
}
