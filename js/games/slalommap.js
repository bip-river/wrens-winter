
import { medalSvg, diamondSvg } from './slalomcards.js';
import { X_ICON } from './slalommenu.js';

const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

export const RUN_LOOK = [
  { color: '#2f8a4a', mark: 'circle' },
  { color: '#2459a8', mark: 'square' },
  { color: '#1d2027', mark: 'diamond' },
  { color: '#1d2027', mark: 'double' },
  { color: '#1d2027', mark: 'triple' },
  { color: '#3d9a9c', mark: 'wave' },
  { color: '#7a4f9c', mark: 'peaks' },
];

function markSvg(look, size = 24, col) {
  const c = col || look.color;
  const inner = {
    circle: `<circle cx="12" cy="12" r="5.4" fill="${c}"/>`,
    square: `<rect x="7.2" y="7.2" width="9.6" height="9.6" fill="${c}"/>`,
    diamond: `<path d="M12,5.6 L18.4,12 L12,18.4 L5.6,12 Z" fill="${c}"/>`,
    double: `<path d="M8,7 L11.6,12 L8,17 L4.4,12 Z M16,7 L19.6,12 L16,17 L12.4,12 Z" fill="${c}"/>`,
    triple: `<path d="M12,4.4 L15.4,8.4 L12,12.4 L8.6,8.4 Z M7.9,10.8 L11.3,14.8 L7.9,18.8 L4.5,14.8 Z M16.1,10.8 L19.5,14.8 L16.1,18.8 L12.7,14.8 Z" fill="${c}"/>`,
    wave: `<path d="M5.5,14 q3.25,-5 6.5,0 t6.5,0 M5.5,9.6 q3.25,-5 6.5,0 t6.5,0" stroke="${c}" stroke-width="2.1" fill="none" stroke-linecap="round"/>`,
    peaks: `<path d="M4,17.4 L9.6,7.6 L12.6,12.8 L14.6,9.8 L20,17.4 Z" fill="${c}" stroke="${c}" stroke-width="1" stroke-linejoin="round"/>`,
    flag: `<path d="M8.5,5 L8.5,19 M8.5,5.6 L17.5,8.8 L8.5,12" stroke="#c8322a" stroke-width="1.9" fill="#c8322a" stroke-linejoin="round"/>`,
    house: `<path d="M4.6,12.2 L12,5.8 L19.4,12.2 M7.2,10.6 V17.8 H16.8 V10.6" stroke="${c}" stroke-width="2.1" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M10.9,17.8 V14 H13.1 V17.8" fill="${c}"/>`,
    bowl: `<path d="M5,10 Q12,22 19,10" stroke="#2459a8" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M12,3.6 l1.4,3 3.2,.35 -2.4,2.1 .7,3.1 -2.9,-1.7 -2.9,1.7 .7,-3.1 -2.4,-2.1 3.2,-.35 Z" fill="#e6b94a"/>`,
  }[look.mark];
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true">${inner}</svg>`;
}

export const subOf = (s, marks, long) => (!s.open ? s.why : marks === 'full' ? [s.best, s.goals && s.goals[1] ? `${s.goals[0]} of ${s.goals[1]}${long ? ' goals' : ''}` : ''].filter(Boolean).join(' · ') : marks === 'medal' ? s.best || '' : '');
const lookOf = s => (s.run === 'daily' ? (s.like != null && RUN_LOOK[s.like] ? RUN_LOOK[s.like] : { mark: 'flag' }) : s.run === 'open' ? { mark: 'bowl' } : s.run === 'hill' ? { mark: 'house', color: '#1f6f78' } : RUN_LOOK[s.sign ?? s.run]);
export const runMark = (run, size = 20) => markSvg(lookOf({ run }), size);
const labelOf = s => [s.name, s.runName, s.signName, s.open ? s.far || '' : s.why, s.medal ? ['', 'bronze', 'silver', 'gold', 'Diamond'][s.medal] + ' medal' : '', s.best, s.goals && s.goals[1] ? `${s.goals[0]} of ${s.goals[1]} goals` : ''].filter(Boolean).join(', ');
function plateOf(s) {
  const p = el('span', 'sm-plate');
  p.innerHTML = markSvg(lookOf(s), 24, s.open ? null : '#9aa5b1');
  return p;
}
export const windowOf = id => `assets/windows/${id}.webp`;
export const NIGHT = new Set([9, 12, 22, 23, 27, 28, 31, 34]);
const signClass = (base, s) => base + (s.open ? s.far ? ' far' : '' : ' locked') + (s.here ? ' here' : '') + (s.medal === 4 ? ' diamond' : '');

const TURN_SVG = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 8.500h14M14.500 5 18 8.500 14.500 12M20 15.500H6M9.500 12 6 15.500 9.500 19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const LOCK_SVG = '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><rect x="3" y="7" width="10" height="7.5" rx="1.6" fill="currentColor"/><path d="M5.2 7V5.2a2.8 2.8 0 0 1 5.6 0V7" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>';
const MEDAL_NAMES = ['', 'bronze', 'silver', 'gold', 'Diamond'];
const SEEN = { 1: 74, 2: 57, 3: 75, 4: 78, 5: 68, 6: 65, 7: 62, 8: 50, 9: 78, 10: 67, 11: 69, 12: 67, 13: 58, 14: 76, 15: 62, 16: 73, 17: 63, 18: [63, 72], 19: 65, 20: 50, 21: 64, 22: 65, 23: 77, 24: [66, 69], 26: [73, 80], 27: 75, 28: 72, 29: 62, 30: [69, 72], 31: 64, 32: 77, 33: 82, 34: 43, 35: 71, 36: 60 };
const cut = (n, wide, across, door) => { const W = 366, at = ([SEEN[n] ?? 60].flat().at(door ? -1 : 0) / 100 * W - wide * across) / (W - wide); return `${Math.round(Math.max(0, Math.min(1, at)) * 100)}% center`; };
const DOOR = 92;
const LONG = 16;
export const opensBy = name => `Gold on ${name} opens its remix.`;
const IS = 'Mirrored, tighter gates, faster';
const spoken = s => (!s.rx ? opensBy(s.name) : [`${s.name} remix`, s.rx.medal ? MEDAL_NAMES[s.rx.medal] + ' medal' : '', s.rx.best || IS].filter(Boolean).join(', '));
function beside(s, pick) {
  const b = el('button', 'sm-row sm-door' + (s.rx ? '' : ' locked') + (s.here && s.onRemix ? ' here' : '') + (NIGHT.has(s.id) ? ' night' : '')), t = el('span', 'sm-doorw'), w = el('img', 'sm-win turned'), k = el('span', 'sm-mark');
  b.type = 'button'; b.setAttribute('aria-label', spoken(s)); b.addEventListener('click', () => pick({ ...s, remix: true }));
  w.alt = ''; w.loading = 'lazy'; w.decoding = 'async'; w.addEventListener('error', () => w.remove()); w.src = windowOf(s.id);
  t.append(el('b', null, 'Remix'), el('small', null, s.rx ? s.rx.best || 'Mirrored' : 'Gold first'));
  k.innerHTML = !s.rx ? LOCK_SVG : s.rx.medal ? (s.rx.medal === 4 ? diamondSvg(22) : medalSvg(s.rx.medal, 18)) : TURN_SVG;
  w.style.objectPosition = cut(s.id, DOOR, 0.5, true);
  b.append(w, k, t);
  return b;
}
function listView(signs, look, pick, runNames, pin = null, order = runNames.map((_, r) => r)) {
  const page = el('div', 'sm-list');
  const tag = s => {
    const t = el('span', 'sm-tag');
    t.append(el('b', null, s.name));
    const sub = !s.open ? '' : subOf({ ...s, goals: null }, 'full', true);
    const word = '';
    if (s.far) t.append(el('small', null, s.far));
    else if (s.fresh) t.append(el('small', 'sm-new', 'New today' + (/^Like /.test(s.best || '') ? ', like ' + s.best.slice(5) : '')));
    else if (sub || word) { const sm = el('small'); if (word) { sm.append(el('b', 'sm-word', word)); if (sub) sm.append(' · '); } if (sub) sm.append(sub); t.append(sm); }
    return t;
  };
  const row = s => {
    const b = el('button', signClass('sm-row', s) + (NIGHT.has(s.id) ? ' night' : ''));
    b.type = 'button';
    const win = el('img', 'sm-win');
    win.alt = ''; win.loading = 'lazy'; win.decoding = 'async';
    win.addEventListener('error', () => win.remove());
    win.src = windowOf(s.id);
    b.append(win, plateOf(s), tag(s));
    if (s.open && s.run !== 'open' && s.run !== 'hill') {
      const m = el('span', 'sm-medal' + (s.medal ? ' m' + s.medal : ' empty'));
      if (s.medal) m.innerHTML = s.medal === 4 ? diamondSvg(26) : medalSvg(s.medal, 22);
      else m.append(el('i'));
      b.append(m);
    }
    if (!s.open) { const k = el('span', 'sm-lock'); k.innerHTML = LOCK_SVG; b.append(k); }
    b.setAttribute('aria-label', labelOf(s));
    b.addEventListener('click', () => pick({ ...s, remix: false }));
    if (!s.open || !(s.rx || s.medal > 0)) return b;
    const p = el('div', 'sm-pair' + (s.name.length > LONG ? ' long' : '')); win.style.objectPosition = cut(s.id, 366 - DOOR - 6, 0.66); if (s.here && s.onRemix) b.classList.remove('here');
    p.append(b, beside(s, pick)); return p;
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
  order.forEach(r => {
    const name = runNames[r], list = signs.filter(s => s.run === r);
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
  close.innerHTML = X_ICON;
  close.addEventListener('click', () => opts.onClose && opts.onClose());
  if (opts.onBack) {
    const back = el('button', 'sm-back', '‹ Menu'); back.type = 'button';
    back.addEventListener('click', () => opts.onBack());
    bar.append(back);
  }
  const title = el('h2', 'sm-title', opts.title || 'Courses');
  if (opts.note) title.append(el('small', 'sm-note', opts.note));
  bar.append(title, close);
  root._back = opts.onBack || opts.onClose || null;
  const scroll = el('div', 'sm-scroll');
  const pin = opts.pin && signs.some(s => s.run === 'daily') ? el('div', 'sm-pin') : null;
  const list = listView(signs, look, s => opts.onPick && opts.onPick(s), opts.runs || [], pin, opts.order);
  scroll.append(list);
  root.append(bar, ...(pin ? [pin] : []), scroll);
  requestAnimationFrame(() => { const here = list.querySelector('.here'), at = here ? here.getBoundingClientRect().top - scroll.getBoundingClientRect().top + scroll.scrollTop : 0, far = here && (!opts.pin || at + here.offsetHeight > scroll.clientHeight * 0.86); scroll.scrollTop = far ? Math.max(0, at - Math.max(8, (scroll.clientHeight - here.offsetHeight) * 0.4)) : 0; });
  return root;
}
