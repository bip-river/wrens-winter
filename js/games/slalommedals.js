import { el } from '../core/util.js';
import { play as sfx } from '../core/sfx.js';
import { keep } from './slalompalette.js';
import { VIEWS, coinFor, Held } from './slalomview.js';
import { X_ICON } from './slalommenu.js';

const NAMES = ['', 'Bronze', 'Silver', 'Gold', 'Diamond'];
const calm = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const load = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
const small = n => (VIEWS[n] ? `courses/ends/${VIEWS[n].at}/small.webp` : '');

const lost = new Set();
function face(c, now = false) {
  const src = small(c.n), f = el('span', { class: 'md-face', style: `background-position:${((c.medal - 1) / 3 * 100).toFixed(3)}% 0` });
  const show = ok => { if (ok) f.style.backgroundImage = `url("${src}")`; else f.classList.add('plain', 'm' + c.medal); lost[ok ? 'delete' : 'add'](src); f.classList.add('in'); };
  if (now) show(!lost.has(src)); else load(src).then(show);
  return f;
}
const label = c => (c.medal ? `${c.name}: ${NAMES[c.medal]}${c.time ? ', ' + c.time : ''}` : `${c.name}: still to win`);
function spot(c, go) {
  const b = el('button', { class: 'md-spot' + (c.medal ? '' : ' none') + (c.next ? ' next' : ''), type: 'button', 'aria-label': label(c) }, el('span', { class: 'md-well' }));
  if (c.medal) b.firstChild.append(face(c));
  b.addEventListener('click', () => hold(c, b, go));
  return b;
}


const CELL = 220, RIM = 48.5;
let pic = null;
async function drawCase(c, cols, n, cell) {
  const P = await (pic || (pic = load('assets/medals/case.webp'))); if (!P) { pic = null; c.parentNode.classList.add('in'); return; }
  const px = Math.min(3, devicePixelRatio || 1), s = Math.round(cell * px), k = s / CELL, F = (P.height - 3 * CELL) / 2, f = Math.round(F * k), rows = Math.ceil(n / cols), g = c.getContext('2d');
  c.width = cols * s + 2 * f; c.height = rows * s + 2 * f; g.imageSmoothingQuality = 'high';
  const cut = (i, m) => (i === 0 ? [0, F + CELL, 0, f + s] : i === m - 1 ? [F + 2 * CELL, F + CELL, f + i * s, f + s] : [F + CELL, CELL, f + i * s, s]);
  keep(() => {
    for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) { const [x, w, X, W] = cut(q, cols), [y, h, Y, H] = cut(r, rows); g.drawImage(P, x, y, w, h, X, Y, W, H); if (r * cols + q >= n) g.drawImage(P, P.height, CELL, CELL, CELL, f + q * s, f + r * s, s, s); }
    let q = 7; const rnd = () => { q = (q * 16807) % 2147483647; return q / 2147483647; }, W = c.width, H = c.height, e = f * 1.0; g.save(); g.beginPath(); g.rect(e, e, W - 2 * e, H - 2 * e); g.clip();
    for (let i = 0; i < n * 1.6; i++) { const x = rnd() * W, y = rnd() * H, r = s * (0.35 + 0.8 * rnd()), up = rnd() > 0.5, m = g.createRadialGradient(0, 0, 0, 0, 0, r); m.addColorStop(0, up ? 'rgba(255,170,220,.075)' : 'rgba(10,0,24,.20)'); m.addColorStop(1, up ? 'rgba(255,170,220,0)' : 'rgba(10,0,24,0)'); g.save(); g.translate(x, y); g.rotate(-0.9 + rnd() * 0.5); g.scale(1, 0.42); g.fillStyle = m; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore(); }
    g.restore();
    g.globalCompositeOperation = 'soft-light'; const l = g.createLinearGradient(0, 0, c.width * 0.8, c.height); l.addColorStop(0, 'rgba(255,236,214,.34)'); l.addColorStop(0.5, 'rgba(255,236,214,0)'); l.addColorStop(1, 'rgba(10,4,30,.30)'); g.fillStyle = l; g.fillRect(f * 0.6, f * 0.6, c.width - f * 1.2, c.height - f * 1.2); g.globalCompositeOperation = 'source-over';
  }, null, [g]);
  c.parentNode.classList.add('in');
}
function caseOf(list, go) {
  const c = el('canvas', { class: 'md-back', 'aria-hidden': 'true' }), n = el('div', { class: 'md-case' }, c, ...list.map(q => spot(q, go)), el('i', { class: 'md-gleam', 'aria-hidden': 'true' }));
  let was = 0;
  const lay = () => {
    const W = n.clientWidth; if (!W || W === was) return; was = W;
    const cols = innerHeight < 560 || W > 620 ? 7 : 5, cell = W / (cols + 2 * RIM / CELL);
    n.style.setProperty('--cols', cols); n.style.setProperty('--cell', cell.toFixed(3) + 'px'); n.style.setProperty('--rim', (cell * RIM / CELL).toFixed(3) + 'px'); drawCase(c, cols, list.length, cell);
  };
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(lay).observe(n);
  if (typeof IntersectionObserver !== 'undefined' && !calm()) { const io = new IntersectionObserver(l => { if (n.classList.contains('in') && l.some(e => e.isIntersecting)) { io.disconnect(); n.classList.add('lit'); } }, { threshold: [0.4, 0.5, 0.6, 0.7] }); io.observe(n); }
  return n;
}

export const medalPlace = (list, go = {}) => [el('h3', { text: 'Medals' }), caseOf(list, go)];


let up = null;
export const medalUp = () => !!up;
export function hold(c, from, go = {}) {
  if (up) return;
  const still = calm(), quiet = !from.matches(':focus-visible'), won = c.medal > 0, small_ = won && from.querySelector('.md-face'), well = small_ || from.querySelector('.md-well'), px = Math.min(3, devicePixelRatio || 1);
  const pic = won ? face(c, true) : el('span', { class: 'md-hollow' }), coin = el('div', { class: 'md-coin' }, pic), veil = el('div', { class: 'md-veil' }), x = el('button', { class: 'pc-x' + (quiet ? ' quiet' : ''), type: 'button', 'aria-label': 'Close', html: X_ICON });
  const why = !won && go.why ? go.why(c.n) : '', ski = !won && go.ski ? el('button', { class: 'md-go', type: 'button', text: 'Ski' }) : null; if (ski) { ski.disabled = !!why; ski.addEventListener('click', () => { up = null; removeEventListener('keydown', keys, true); go.ski(c.n); }); }
  const say = el('div', { class: 'md-say' }, el('b', { text: c.name }), el('span', { text: won ? NAMES[c.medal] : why || 'Still to win' }), ...(ski ? [ski] : []));
  const over = el('div', { class: 'scrim center pc-view md-view', role: 'dialog', 'aria-modal': 'true', 'aria-label': label(c) }, veil, coin, say, x), V = up = { held: null, off: false };
  const px0 = document.querySelector('.dialog.page .page-x'); document.getElementById('overlay').append(over); x.focus({ preventScroll: true });
  if (px0) { const a = px0.getBoundingClientRect(), b = x.getBoundingClientRect(); x.style.transform = `translate(${(a.x + a.width / 2 - b.x - b.width / 2).toFixed(1)}px,${(a.y + a.height / 2 - b.y - b.height / 2).toFixed(1)}px)`; }
  const place = () => { const r = well.getBoundingClientRect(), a = coin.getBoundingClientRect(); return r.width ? `translate(${(r.x + r.width / 2 - a.x - a.width / 2).toFixed(1)}px,${(r.y + r.height / 2 - a.y - a.height / 2).toFixed(1)}px) scale(${(r.width / a.width).toFixed(4)})` : null; };
  const at = still || !won ? null : place(), fade = (n, a, b, ms, delay = 0) => n.animate([{ opacity: a }, { opacity: b }], { duration: ms, delay, easing: 'ease-out', fill: 'both' });
  fade(veil, 0, 1, 320); fade(say, 0, 1, 300, still ? 0 : 200); fade(x, 0, 1, 200);
  if (at) { coin.animate([{ transform: at }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.3,.7,.2,1)' }); requestAnimationFrame(() => requestAnimationFrame(() => { if (!V.off) small_.style.visibility = 'hidden'; })); } else fade(coin, 0, 1, 280);
  if (won) sfx('medal', { gain: 0.24, rate: 1.12, lp: 6000 }); else sfx('poletick', { gain: 0.6, lp: 4200 });
  if (won) Promise.all([new Promise(ok => setTimeout(ok, still ? 0 : 60)).then(() => coinFor({ v: VIEWS[c.n], name: c.name, m: c.medal, time: c.time, medal: NAMES[c.medal], when: 'Best time', size: Math.round(Math.min(1080, coin.clientWidth * px)) })), new Promise(ok => setTimeout(ok, still ? 0 : 540))]).then(([q]) => {
    if (V.off || !q.ok) { q.drop(); return; }
    q.o.lit = 1.4; const h = V.held = new Held({ coin: q, m: c.medal, calm: still, label: `${NAMES[c.medal]} medal. Turn it with a finger` }); V.coin = q;
    h.start(0); h.land = false; h.yaw = -0.07; coin.append(h.n); if (!still) setTimeout(() => { if (!h.held && !V.off) h.v = 2.6; }, 160);
    requestAnimationFrame(() => requestAnimationFrame(() => pic.classList.add('gone')));
  });
  function shut() {
    if (V.off) return; V.off = true; up = null; removeEventListener('keydown', keys, true); over.style.pointerEvents = 'none'; const to = at ? place() : null, h = V.held, ms = to ? 380 : 200;
    for (const [n, t] of [[say, 130], [x, 130], [veil, to ? 340 : 200]]) { n.getAnimations().forEach(a => a.cancel()); fade(n, 1, 0, t); }
    if (h && to) {
      const y0 = h.yaw, y1 = Math.round((y0 + 0.07) / (2 * Math.PI)) * 2 * Math.PI - 0.07, t0 = performance.now(); h.held = true; h.land = false; h.hang.style.transform = '';
      const turn = now => { if (!over.isConnected) return; const k = Math.min(1, (now - t0) / (ms * 0.8)); h.yaw = y0 + (y1 - y0) * k * k * (3 - 2 * k); h.wake(); requestAnimationFrame(turn); }; requestAnimationFrame(turn);
    }
    const a = coin.animate(to ? [{ transform: 'none' }, { transform: to }] : [{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards' });
    let done = false; const end = () => {
      if (done) return; done = true; if (small_) small_.style.visibility = '';
      requestAnimationFrame(() => requestAnimationFrame(() => { over.remove(); if (h) h.stop(); if (V.coin) V.coin.drop(); }));
      if (up) return; if (quiet) from.classList.add('quiet'); from.focus({ preventScroll: true }); from.addEventListener('blur', () => from.classList.remove('quiet'), { once: true });
    };
    a.finished.then(end, end); setTimeout(end, ms + 250);
  }
  function keys(e) { x.classList.remove('quiet'); if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); shut(); } else if (e.key === 'Tab') { e.preventDefault(); (ski && !ski.disabled && document.activeElement === x ? ski : x).focus({ preventScroll: true }); } }
  addEventListener('keydown', keys, true); over._back = shut;
  x.addEventListener('click', e => { e.stopPropagation(); shut(); });
  over.addEventListener('click', e => { if (!e.target.closest('.md-coin, .md-go') || (!won && e.target.closest('.md-coin'))) shut(); });
  for (const n of ['touchstart', 'touchmove']) over.addEventListener(n, e => e.stopPropagation(), { passive: true });
}
