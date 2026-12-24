import { el } from '../core/util.js';
import { play as sfx } from '../core/sfx.js';
import { keep } from './slalompalette.js';
import { CARDS, cardOf, CardArt, still, SHAPE } from './slalomcardart.js';
import { X_ICON } from './slalommenu.js';
import { past } from './slalomseason.js';

export const ALBUM = { look: 'painted', stats: 'winter', back: 'gran', shut: 'frost', arrive: 'flutter', six: true, keep: true, live: true, sound: true };
export function setAlbum(o = {}) { for (const k of Object.keys(ALBUM)) if (typeof o[k] === typeof ALBUM[k]) ALBUM[k] = o[k]; return ALBUM; }
try {
  const h = typeof location !== 'undefined' ? decodeURIComponent('') : '', m = h.match(/[#&]album=(\{[^}]*\})/);
  if (m) setAlbum(JSON.parse(m[1]));
} catch {  }
export const albumOn = () => ALBUM.look === 'painted';

const calm = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = k => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
const say = (n, o) => { if (ALBUM.sound) sfx(n, o); };


const KEY = 'slalom:cards';
const readKept = st => { try { const o = JSON.parse(st.getItem(KEY)); return o && typeof o === 'object' ? o : {}; } catch { return {}; } };
export const deck = () => CARDS.filter(c => ALBUM.six || !['chair', 'last'].includes(c.id));
const day = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export function earned(st, before = 0, after = 0) {
  const has = ALBUM.keep ? readKept(st) : {}, c = deck().find(q => before < q.at && after >= q.at && !has[q.id]);
  return c ? c.id : null;
}
export function keepCard(st, id, course = 0, now = new Date()) {
  const o = readKept(st); if (o[id] && ALBUM.keep) return o[id];
  o[id] = { d: day(now), c: course, n: 1 };
  try { st.setItem(KEY, JSON.stringify(o)); } catch {  }
  return o[id];
}
export function settleCards(st, won = 0) {
  const has = readKept(st), most = Math.max(won, 0, ...past(st).map(s => Object.values(s.courses || {}).filter(c => c && c[0] != null).length)), add = CARDS.filter(c => most >= c.at && !has[c.id]);
  if (!add.length) return false;
  for (const c of add) has[c.id] = { d: null, c: 0 };
  try { st.setItem(KEY, JSON.stringify(has)); } catch {  }
  return true;
}
export function seenCard(st, id) { const o = readKept(st); if (!o[id] || !o[id].n) return; delete o[id].n; try { st.setItem(KEY, JSON.stringify(o)); } catch {  } }
export function album(st, won = 0) {
  const has = readKept(st);
  return deck().map(c => ({ ...c, got: (ALBUM.keep && !!has[c.id]) || won >= c.at, left: Math.max(0, c.at - won), when: has[c.id] || null, fresh: !!(has[c.id] && has[c.id].n) }));
}

export const wonOn = (c, nameOf) => (c.when && c.when.c ? nameOf(c.when.c) : '');


const INK = { wren: '#2b4a7d', gran: '#3b3340' };
const hands = () => (typeof document !== 'undefined' && document.fonts ? Promise.all([document.fonts.load('30px "Wren hand"'), document.fonts.load('30px "Gran hand"')]).catch(() => {}) : Promise.resolve());
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const rnd = i => { const s = Math.sin(i * 91.7 + 11.3) * 43758.5453; return s - Math.floor(s); };

function paper(g, W, H) {
  const c = g.createLinearGradient(0, 0, W, H); c.addColorStop(0, '#fbf5e8'); c.addColorStop(1, '#f0e6d2'); g.fillStyle = c; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 520; i++) { g.fillStyle = `rgba(${i % 3 ? '120,96,60' : '255,255,255'},${(0.03 + 0.05 * rnd(i)).toFixed(3)})`; g.fillRect(rnd(i + 1000) * W, rnd(i + 2000) * H, 1 + rnd(i + 3000) * W * 0.012, 0.7); }
  const v = g.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.78); v.addColorStop(0, 'rgba(140,104,60,0)'); v.addColorStop(1, 'rgba(140,104,60,.13)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
}
function stamp(g, x, y, w, h, pic, gran) {
  g.save(); g.translate(x, y); g.rotate(0.035);
  g.shadowColor = 'rgba(60,40,20,.28)'; g.shadowBlur = w * 0.05; g.shadowOffsetY = w * 0.015;
  const n = 7, m = 9, r = w / n / 3.4; g.fillStyle = '#fffaf0'; g.beginPath(); g.rect(0, 0, w, h);
  for (let i = 0; i <= n; i++) for (const q of [0, h]) { g.moveTo(i * w / n + r, q); g.arc(i * w / n, q, r, 0, Math.PI * 2, true); }
  for (let i = 0; i <= m; i++) for (const q of [0, w]) { g.moveTo(q + r, i * h / m); g.arc(q, i * h / m, r, 0, Math.PI * 2, true); }
  g.fill('evenodd'); g.shadowColor = 'transparent';
  const p = w * 0.115; g.save(); g.beginPath(); g.rect(p, p, w - 2 * p, h - 2 * p - w * 0.12); g.clip();
  g.fillStyle = gran ? '#d7a13a' : '#33507f'; g.fillRect(0, 0, w, h);
  if (pic) { const k = (w - 2 * p) * 1.7; g.drawImage(pic, p - k * 0.30, p - k * 0.36, k, k / SHAPE); }
  g.restore();
  g.fillStyle = '#5a4630'; g.font = `500 ${(w * 0.105).toFixed(1)}px Jost, system-ui, sans-serif`; g.textAlign = 'center'; if ('letterSpacing' in g) g.letterSpacing = (w * 0.014).toFixed(1) + 'px';
  g.fillText('MOUNTAIN POST', w / 2, h - p * 0.92, w - 2 * p); if ('letterSpacing' in g) g.letterSpacing = '0px';
  g.restore();
}
function round(g, text, r, from, sweep) {
  const n = text.length; for (let i = 0; i < n; i++) { const a = from + sweep * (i + 0.5) / n; g.save(); g.rotate(a); g.fillText(text[i], 0, -r); g.restore(); }
}
function postmark(g, x, y, r, name, when) {
  g.save(); g.translate(x, y); g.rotate(-0.16); g.globalAlpha = 0.74; g.strokeStyle = g.fillStyle = '#33394a'; g.lineWidth = r * 0.035;
  g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, r * 0.64, 0, 7); g.stroke();
  for (let i = -2; i <= 2; i++) { g.beginPath(); for (let k = 0; k <= 20; k++) { const px = r * 1.08 + k * r * 0.105, py = i * r * 0.3 + Math.sin(k * 0.95) * r * 0.075; k ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `600 ${(r * 0.21).toFixed(1)}px Jost, system-ui, sans-serif`;
  const top = (name || 'Wren’s winter').toUpperCase(), sp = Math.min(3.7, 0.23 * top.length); round(g, top, r * 0.82, -sp / 2, sp);
  g.save(); g.rotate(Math.PI); g.font = `${(r * 0.2).toFixed(1)}px serif`; g.fillText('✳', 0, -r * 0.82); g.restore();
  if (when) { const [Y, M, D] = when.split('-').map(Number); g.font = `700 ${(r * 0.33).toFixed(1)}px Jost, system-ui, sans-serif`; g.fillText(`${MONTHS[M - 1]} ${D}`, 0, -r * 0.13); g.font = `500 ${(r * 0.25).toFixed(1)}px Jost, system-ui, sans-serif`; g.fillText(String(Y), 0, r * 0.24); }
  else { g.font = `600 ${(r * 0.24).toFixed(1)}px Jost, system-ui, sans-serif`; g.fillText('BY', 0, -r * 0.17); g.fillText('LIFT', 0, r * 0.15); }
  g.restore();
}
function drawBack(g, W, H, c, pic, name, k) {
  paper(g, W, H);
  const gran = c.from === 'gran', words = ALBUM.back === 'gran', m = W * 0.075, sw = W * 0.23, sh = sw * 1.24;
  stamp(g, W - m - sw, m * 0.9, sw, sh, pic, gran);
  postmark(g, W * 0.40, m + sh * 0.44, W * 0.135, name, c.when && c.when.d);
  if (!words) return;
  const hand = gran ? '"Gran hand"' : '"Wren hand"', size = W * (gran ? 0.082 : 0.079), lead = W * 0.128, y0 = H * 0.40;
  const lines = [...c.text, gran ? 'Gran' : 'W.'], len = lines.reduce((n, l) => n + l.length + 3, 0); let at = k * len;
  g.fillStyle = INK[c.from]; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  lines.forEach((l, i) => {
    const last = i === lines.length - 1, f = clamp(at / l.length, 0, 1); at -= l.length + 3; if (f <= 0) return;
    g.save(); g.translate(last ? W * 0.62 : m + (i ? W * 0.03 : 0), y0 + i * lead); g.rotate(-0.022); g.font = `${(size * (last ? 1.12 : 1)).toFixed(1)}px ${hand}, cursive`;
    const w = Math.min(g.measureText(l).width, W * 0.84); g.beginPath(); g.rect(-W * 0.03, -lead, (w + W * 0.05) * f + W * 0.03, lead * 1.7); g.clip(); g.fillText(l, 0, 0, W * 0.84); g.restore();
  });
  g.strokeStyle = 'rgba(90,70,48,.30)'; g.lineWidth = Math.max(0.6, W * 0.002);
  const to = gran ? ['Wren', 'The lodge, top bunk'] : ['Gran', 'Last house before the lift'];
  to.forEach((l, i) => { const y = H * 0.845 + i * W * 0.105; g.beginPath(); g.moveTo(W * 0.30, y + W * 0.02); g.lineTo(W - m, y + W * 0.02); g.stroke(); g.save(); g.globalAlpha = 0.9; g.fillStyle = INK[c.from]; g.font = `${(size * 0.76).toFixed(1)}px ${hand}, cursive`; g.fillText(l, W * 0.32, y, W * 0.60); g.restore(); });
}


export const LAY = { side: 0.045, foot: 0.125 };
export const cardHeight = w => (w * (1 - 2 * LAY.side)) / SHAPE + w * (LAY.side + LAY.foot);
function frame(c, w, extra = '') {
  const s = w * LAY.side, f = el('div', { class: 'pc-front pc-face' + extra, style: `padding:${s.toFixed(2)}px ${s.toFixed(2)}px 0` });
  const hole = el('div', { class: 'pc-pic', style: `height:${((w - 2 * s) / SHAPE).toFixed(2)}px` });
  f.append(hole, el('div', { class: 'pc-name', style: `height:${(w * LAY.foot).toFixed(2)}px;font-size:${(w * 0.052).toFixed(2)}px`, text: c.name }));
  return { f, hole, pw: w - 2 * s, ph: (w - 2 * s) / SHAPE };
}
const stills = new Map();
const stillOf = (id, w) => { const px = Math.min(3, (typeof devicePixelRatio !== 'undefined' && devicePixelRatio) || 1), k = id + '|' + Math.round(w); if (!stills.has(k)) stills.set(k, still(id, w, w / SHAPE, px).catch(() => { stills.delete(k); return null; })); return stills.get(k).then(c => { if (!c) return null; const d = document.createElement('canvas'); d.width = c.width; d.height = c.height; d.getContext('2d').drawImage(c, 0, 0); return d; }); };

let ice = null;
const frostPic = () => ice || (ice = new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = 'assets/cards/frost.webp'; }));
async function underFrost(id, w, near) {
  const px = Math.min(3, devicePixelRatio || 1), W = Math.round(w * px), H = Math.round(W / SHAPE), [a, f] = await Promise.all([still(id, 40, 50, 1).catch(() => null), frostPic()]);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
  keep(() => {
    g.fillStyle = '#a9bdd8'; g.fillRect(0, 0, W, H);
    if (a) { const n = Math.round(5 + 9 * near), s = document.createElement('canvas'); s.width = n; s.height = Math.round(n / SHAPE); const q = s.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(a, 0, 0, s.width, s.height); const m = document.createElement('canvas'); m.width = n * 4; m.height = s.height * 4; const z = m.getContext('2d'); z.imageSmoothingQuality = 'high'; z.drawImage(s, 0, 0, m.width, m.height); g.globalAlpha = 0.75 + 0.2 * near; g.drawImage(m, 0, 0, W, H); g.globalAlpha = 1; }
    g.fillStyle = `rgba(214,228,246,${(0.46 - 0.22 * near).toFixed(3)})`; g.fillRect(0, 0, W, H);
    if (f) { g.globalAlpha = 0.95 - 0.3 * near; g.save(); if (rnd(id.length * 7) > 0.5) { g.translate(W, 0); g.scale(-1, 1); } g.drawImage(f, 0, 0, W, H); g.restore(); g.globalAlpha = 1; }
  }, null, []);
  return c;
}


export function cardRow(st, won, nameOf = () => '') {
  const row = el('div', { class: 'pc-row' }), all = album(st, won), W = 138, first = all.find(c => !c.got);
  for (const c of all) {
    const near = c.got ? 1 : clamp(1 - c.left / 8, 0, 1), shut = !c.got;
    const b = el('button', { class: 'pc-card pc-small' + (shut ? ' shut' : ''), type: 'button', style: `width:${W}px;height:${cardHeight(W).toFixed(1)}px;--tip:${((rnd(c.at) - 0.5) * 3.4).toFixed(2)}deg`, 'aria-label': shut ? `A postcard still to come: ${c.left} more ${c.left === 1 ? 'course' : 'courses'}` : c.name });
    const F = frame(shut ? { name: ALBUM.shut === 'frost' || c === first ? `${c.left} more ${c.left === 1 ? 'course' : 'courses'}` : '' } : c, W);
    b.append(F.f);
    (shut ? (ALBUM.shut === 'frost' ? underFrost(c.id, F.pw, near) : Promise.resolve(null)) : stillOf(c.id, F.pw)).then(n => { if (n) { F.hole.append(n); F.hole.classList.add('in'); } });
    if (c.fresh) b.append(el('span', { class: 'pc-fresh', text: 'New' }));
    if (shut) b.disabled = true; else b.addEventListener('click', () => { const n = b.querySelector('.pc-fresh'); if (n) n.remove(); openCard(c.id, { from: b, st, won, nameOf }); });
    row.append(b);
  }
  const at = all.findIndex(c => c.fresh); if (at > 0) requestAnimationFrame(() => { const n = row.children[at]; if (n) row.scrollLeft = n.offsetLeft - row.offsetLeft - 60; });
  return row;
}


let view = null;
export const cardOpen = () => !!view;
export function openCard(id, { from = null, st = localStorage, won = 0, nameOf = () => '', done = null } = {}) {
  if (view) return;
  const quiet = !(from && from.matches(':focus-visible')); if (quiet && from) { from.classList.add('quiet'); from.addEventListener('blur', () => { if (!view) from.classList.remove('quiet'); }); }
  const mine = album(st, won).filter(c => c.got), still_ = calm();
  let i = Math.max(0, mine.findIndex(c => c.id === id)); if (!mine.length) return;
  const W = innerWidth, H = innerHeight, css = getComputedStyle(document.documentElement), pad = n => parseFloat(css.getPropertyValue(n)) || 0;
  const w = Math.round(Math.min(W - 48, 420, (H - pad('--sat') - pad('--sab') - 60 - 76) / (cardHeight(1000) / 1000))), h = cardHeight(w), px = Math.min(3, devicePixelRatio || 1);
  const over = el('div', { class: 'scrim center pc-view', role: 'dialog', 'aria-modal': 'true' }), body = el('div', { class: 'pc-card pc-big', style: `width:${w}px;height:${h.toFixed(1)}px` }), turn = el('div', { class: 'pc-turn' });
  const x = el('button', { class: 'pc-x' + (quiet ? ' quiet' : ''), type: 'button', 'aria-label': 'Close', html: X_ICON }), tip = el('p', { class: 'pc-tip' }), dots = el('div', { class: 'pc-dots', 'aria-hidden': 'true' });
  body.append(turn); over.append(body, x, tip, ...(mine.length > 1 ? [dots] : []));
  mine.forEach(() => dots.append(el('i')));
  const V = view = { over, body, turn, t: 0, last: 0, tx: 0, ty: 0, vx: 0, vy: 0, want: [0, 0], side: 0, flip: 0, wrote: 0, art: null, off: false };
  const canTurn = ALBUM.back !== 'none';
  function show(k, dir = 0) {
    const c = mine[k]; i = k; seenCard(st, c.id); V.c = c; V.t = 0; V.side = 0; V.flip = 0; V.wrote = 0; V.backed = false; over.setAttribute('aria-label', c.name);
    turn.replaceChildren(); const F = frame(c, w), cv = el('canvas'); cv.width = Math.round(F.pw * px); cv.height = Math.round(F.ph * px); F.hole.append(cv); const shine = el('div', { class: 'pc-shine' }); F.f.append(shine);
    const bk = el('div', { class: 'pc-back pc-face' }), bc = el('canvas'); bc.width = Math.round(w * px); bc.height = Math.round(h * px); bk.append(bc); turn.append(F.f, bk);
    cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', c.name); if (ALBUM.back === 'gran') { bc.setAttribute('role', 'img'); bc.setAttribute('aria-label', 'On the back: ' + [...c.text, c.from === 'gran' ? 'Gran' : 'W.'].join(' ')); }
    Object.assign(V, { F, bk, back: null, g: cv.getContext('2d'), b: bc.getContext('2d'), art: null, pic: null });
    stillOf(c.id, from && k === mine.findIndex(q => q.id === id) ? 138 * (1 - 2 * LAY.side) : 138 * (1 - 2 * LAY.side)).then(s => { V.pic = s; if (s && V.c === c && !V.art) { V.g.imageSmoothingQuality = 'high'; V.g.drawImage(s, 0, 0, cv.width, cv.height); F.hole.classList.add('in'); } });
    new CardArt(c.id).loading.then(a => { if (V.c === c) { V.art = a; V.t = 0; F.hole.classList.add('in'); } }, () => {});
    hands();
    [...dots.children].forEach((n, q) => n.classList.toggle('on', q === k));
    let seen = false; try { seen = !!localStorage.getItem('slalom:cards:turned'); } catch {  }
    tip.textContent = canTurn && !seen ? 'Tap to turn it over' : '';
    if (dir) { body.animate(still_ ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: `translateX(${dir * W * 0.9}px) rotate(${dir * 9}deg)` }, { transform: 'none' }], { duration: still_ ? 160 : 420, easing: 'cubic-bezier(.2,.8,.25,1)' }); say('card2', { gain: 0.8, rate: 1.06 }); }
  }
  function turnOver() {
    if (!canTurn) return;
    V.side = V.side ? 0 : 1; say('card1', { gain: 0.7, rate: V.side ? 1 : 1.08, lp: 7000 });
    try { localStorage.setItem('slalom:cards:turned', '1'); } catch {  }
    tip.classList.add('gone'); over.classList.toggle('turned', !!V.side);
  }
  const place = () => { const r = from && from.isConnected ? from.getBoundingClientRect() : null; return r && r.width ? r : null; };
  function shut() {
    if (V.off) return; V.off = true; removeEventListener('keydown', keys, true);
    const r = place(), me = body.getBoundingClientRect(); over.classList.add('going'); say('card2', { gain: 0.6, rate: 0.9, lp: 5000 });
    if (still_ || !r) body.animate([{ opacity: 1 }, { opacity: 0, transform: still_ ? 'none' : 'translateY(40px) scale(.94)' }], { duration: 200, fill: 'forwards' });
    else { V.side = 0; from.classList.add('lifted'); body.animate([{ transform: 'none' }, { transform: `translate(${(r.x + r.width / 2 - (me.x + me.width / 2)).toFixed(1)}px,${(r.y + r.height / 2 - (me.y + me.height / 2)).toFixed(1)}px) scale(${(r.width / w).toFixed(4)}) rotate(var(--tip, 0deg))` }], { duration: 340, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }); }
    setTimeout(() => { over.remove(); if (from) { from.classList.remove('lifted'); if (from.matches('button')) from.focus({ preventScroll: true }); } view = null; if (done) done(); }, still_ || !r ? 210 : 345);
  }
  const keys = e => { x.classList.remove('quiet'); if (from) from.classList.remove('quiet'); if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); shut(); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); turnOver(); } else if (e.key === 'ArrowRight' && i < mine.length - 1) { e.stopPropagation(); show(i + 1, 1); } else if (e.key === 'ArrowLeft' && i > 0) { e.stopPropagation(); show(i - 1, -1); } };
  addEventListener('keydown', keys, true);
  over._back = shut;
  x.addEventListener('click', e => { e.stopPropagation(); shut(); });
  over.addEventListener('click', e => { if (e.target === over) shut(); });
  let d = null;
  body.addEventListener('pointerdown', e => { e.stopPropagation(); d = { x: e.clientX, y: e.clientY, t: e.timeStamp, far: 0 }; try { body.setPointerCapture(e.pointerId); } catch {  } });
  body.addEventListener('pointermove', e => { const r = body.getBoundingClientRect(); if (d) { const dx = e.clientX - d.x, dy = e.clientY - d.y; d.far = Math.max(d.far, Math.hypot(dx, dy)); V.want = [clamp(dx / 130, -1, 1), clamp(dy / 150, -1, 1)]; } else if (e.pointerType === 'mouse') V.want = [clamp((e.clientX - r.x) / r.width * 2 - 1, -1, 1) * 0.7, clamp((e.clientY - r.y) / r.height * 2 - 1, -1, 1) * 0.7]; });
  const up = e => { if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y, far = d.far, at = d.t; d = null; V.want = [0, 0]; if (e.type === 'pointercancel') return; if (far < 10 || (far < 26 && e.timeStamp - at < 350)) turnOver(); else if (dy > 110 && dy > Math.abs(dx)) shut(); else if (dx < -80 && i < mine.length - 1) show(i + 1, 1); else if (dx > 80 && i > 0) show(i - 1, -1); };
  body.addEventListener('pointerup', up); body.addEventListener('pointercancel', up); body.addEventListener('pointerleave', () => { if (!d) V.want = [0, 0]; });
  for (const n of ['touchstart', 'touchmove']) over.addEventListener(n, e => e.stopPropagation(), { passive: true });
  document.getElementById('overlay').append(over);
  show(i); x.focus({ preventScroll: true });
  const r = place();
  if (r && !still_) { const me = body.getBoundingClientRect(); from.classList.add('lifted'); body.animate([{ transform: `translate(${(r.x + r.width / 2 - (me.x + me.width / 2)).toFixed(1)}px,${(r.y + r.height / 2 - (me.y + me.height / 2)).toFixed(1)}px) scale(${(r.width / w).toFixed(4)})` }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.2,.85,.25,1)' }); }
  else body.animate([{ opacity: 0, transform: still_ ? 'none' : 'translateY(30px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: still_ ? 160 : 300, easing: 'ease-out' });
  say('card2', { gain: 0.8, rate: 1 });
  requestAnimationFrame(function step(ms) {
    if (view !== V || !over.isConnected) return;
    const real = V.last ? Math.min(0.2, (ms - V.last) / 1000) : 0, dt = Math.min(0.05, real); V.last = ms;
    const spring = (a, v, to) => { v += ((to - a) * 90 - v * 13) * dt; return [a + v * dt, v]; };
    [V.tx, V.vx] = spring(V.tx, V.vx, V.want[0]); [V.ty, V.vy] = spring(V.ty, V.vy, V.want[1]);
    V.flip = clamp(V.flip + (V.side ? 1 : -1) * real / (still_ ? 0.001 : 0.62), 0, 1);
    const f = ease(V.flip), lift = Math.sin(Math.PI * f), sway = still_ || !ALBUM.live ? 0 : 1;
    turn.style.transform = `perspective(1100px) translateZ(${(lift * 60).toFixed(1)}px) rotateY(${(f * 180 + V.tx * 11 + sway * 0.8 * Math.sin(ms / 1900)).toFixed(2)}deg) rotateX(${(-V.ty * 9 + sway * 0.6 * Math.cos(ms / 2300)).toFixed(2)}deg)`;
    const back = f >= 0.5; if (V.back !== back) { V.back = back; V.F.f.style.visibility = back ? 'hidden' : 'visible'; V.bk.style.visibility = back ? 'visible' : 'hidden'; }
    turn.style.setProperty('--sx', (50 + V.tx * 60).toFixed(1) + '%'); turn.style.setProperty('--so', (0.10 + 0.5 * Math.min(1, Math.hypot(V.tx, V.ty))).toFixed(3));
    if (V.art && (f < 0.52)) { if (ALBUM.live && !still_) V.t += dt; else V.t = 5.4; if (ALBUM.live && !still_ || !V.drawn) { V.g.setTransform(px, 0, 0, px, 0, 0); V.art.draw(V.g, V.F.pw, V.F.ph, V.t, { x: V.tx, y: V.ty }, px); V.drawn = still_; } }
    if (f > 0.02) { const was = V.wrote; if (f > 0.7) { if (!V.wrote && ALBUM.back === 'gran' && !still_) say('pen', { gain: 0.8 }); V.wrote = clamp(V.wrote + dt / (still_ ? 0.001 : 1.5), 0, 1); } if (!V.backed || was !== V.wrote) { V.backed = true; V.b.setTransform(px, 0, 0, px, 0, 0); keep(() => drawBack(V.b, w, h, V.c, V.pic, wonOn(V.c, nameOf), V.wrote), null, []); } }
    requestAnimationFrame(step);
  });
  return shut;
}


export function arriveCard(box, id, { st = localStorage, course = 0, nameOf = () => '', at = 2.6 } = {}) {
  keepCard(st, id, course);
  const c = cardOf(id), w = 86, B = Math.round(Math.min(250, innerWidth * 0.62, innerHeight * 0.36)), big = B / w, F = frame({ name: '' }, B), still_ = calm() || ALBUM.arrive !== 'flutter';
  const b = el('button', { class: 'pc-card pc-new', type: 'button', 'aria-label': `A new postcard: ${c.name}. Open it`, style: `width:${B}px;height:${cardHeight(B).toFixed(1)}px` });
  F.f.querySelector('.pc-name').textContent = c.name; b.append(F.f);
  const spot = el('div', { class: 'pc-spot', style: `width:${w}px;height:${cardHeight(w).toFixed(1)}px` }, b), word = el('p', { class: 'pc-word', role: 'status', text: 'A new postcard' });
  const host = box.querySelector('.fin-her') || box.querySelector('.sl-sc-in'); host.append(spot);
  b.style.transform = `scale(${(1 / big).toFixed(4)}) rotate(5deg)`; b.classList.add('off');
  const ready = stillOf(id, F.pw).then(n => { if (n) { F.hole.append(n); F.hole.classList.add('in'); } });
  b.addEventListener('click', e => { e.stopPropagation(); if (b.classList.contains('off')) return; openCard(id, { from: spot, st, nameOf }); });
  b.addEventListener('touchstart', e => e.stopPropagation(), { passive: true });
  const timers = [setTimeout(() => ready.then(() => {
    if (!box.isConnected) return;
    b.classList.remove('off');
    if (still_) { b.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400 }); return; }
    const r = spot.getBoundingClientRect(), cx = innerWidth / 2 - (r.x + r.width / 2), cy = innerHeight * 0.40 - (r.y + r.height / 2), rest = `translate(0px,0px) scale(${(1 / big).toFixed(4)}) rotate(5deg)`;
    const P = (x, y, s, ry, rz, o = 1) => ({ transform: `translate(${(cx + x).toFixed(1)}px,${(cy + y).toFixed(1)}px) perspective(900px) rotateX(${(ry * 0.4).toFixed(1)}deg) rotateY(${ry}deg) rotate(${rz}deg) scale(${s})`, opacity: o });
    document.body.append(word); word.style.top = (innerHeight * 0.40 + cardHeight(B) / 2 + 14) + 'px';
    b.classList.add('flying'); box.classList.add('carded'); say('mist', { gain: 0.6, rate: 1.5, lp: 2400 }); say('card1', { delay: 0.9, gain: 0.4, rate: 0.8, lp: 3500 });
    const n = 26, fr = []; for (let i = 0; i <= n; i++) { const k = i / n, e = 1 - (1 - k) ** 1.7, q = (1 - k) ** 1.1; fr.push(P(Math.sin(k * 8.2) * 74 * q, -(innerHeight * 0.62) * (1 - e), 0.62 + 0.38 * e, Math.cos(k * 8.2) * 46 * q, Math.sin(k * 8.2 + 0.6) * 15 * q, Math.min(1, k * 6))); }
    const fall = b.animate(fr, { duration: 1700, easing: 'linear', fill: 'forwards' });
    fall.finished.then(() => {
      say('plop1', { gain: 0.3, rate: 1.5, lp: 2200 });
      word.classList.add('on');
      timers.push(setTimeout(() => {
        word.classList.remove('on'); box.classList.remove('carded'); setTimeout(() => word.remove(), 300);
        if (!b.isConnected) return;
        seenCard(st, id);
        b.animate([P(0, 0, 1, 0, 0), { transform: rest, opacity: 1 }], { duration: 620, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'forwards' }).finished.then(a => { b.classList.remove('flying'); fall.cancel(); a.cancel(); }, () => {});
      }, 1500));
    }, () => {});
  }), at * 1000)];
  return () => { for (const t of timers) clearTimeout(t); word.remove(); };
}
