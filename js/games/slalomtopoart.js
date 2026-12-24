import { EDGES, GEN, edgeLines, hasWoods, woodsIn } from './slalomtopo.js';
import { drawTree, drawShadow } from './slalomtrees.js';
import { drawRock, drawRockShadow } from './slalomthings.js';
import { drawnSize } from './slalompaper.js';
import { job, need, pending } from './slalomwork.js';
import { DEPTH, DEPTH_GEN, LOOK as DLOOK, leanX } from './slalomdepth.js';

let IDS = 0;
const WOOD = 48, WOODS = new WeakMap(), SIDES = [[-18, 36], [64, 118]];
function* woodsPic(S, k, side, u, dpr, shade, done) {
  const y0 = k * WOOD, top = y0 - 18, H = WOOD + 22 + (S.sunup ? 22 : 0), [x0, x1] = SIDES[side];
  const list = woodsIn(S, y0, y0 + WOOD).filter(t => side ? t.x > 50 : t.x < 50);
  if (!list.length && !reaches(S, side, y0)) { done({ empty: true }); return; }
  const r = Math.min(dpr, 2), W = x1 - x0;
  const make = (w, h) => typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(w, h) : typeof document !== 'undefined' ? Object.assign(document.createElement('canvas'), { width: w, height: h }) : null;
  const cv = make(Math.ceil(W * u * r), Math.ceil(H * u * r));
  if (!cv) { done(null); return; }
  const c = cv.getContext('2d');
  c.setTransform(r, 0, 0, r, 0, 0);
  floor(c, S, side, y0, x0, top, u);
  let n = 0;
  const tip = DEPTH.lean;
  for (const pass of [0, 1]) for (const t of list) {
    c.save(); c.translate((t.x - x0) * u, (t.y - top) * u);
    if (pass && tip) c.transform(1, 0, leanX(t.x), 1, 0, 0);
    const rk = 1.25 * drawnSize('rock', t.x * 3 + t.y) / 1.075;
    if (t.kind === 'rock') { if (pass) drawRock(c, u, S, t, rk, dpr); else drawRockShadow(c, u, S, t, rk, shade(t.x, t.y), dpr); }
    else if (pass) drawTree(c, u, S, t, 1.3, 0, dpr, 0); else drawShadow(c, u, S, t, 1.3, shade(t.x, t.y), dpr);
    c.restore();
    if (++n % 6 === 0) yield;
  }
  if (DEPTH.blue) {
    const a = DLOOK.blue, inner = side ? 78 : 22, outer = side ? 118 : -18;
    const gr = c.createLinearGradient((inner - x0) * u, 0, (outer - x0) * u, 0);
    gr.addColorStop(0, 'rgba(70,96,138,0)'); gr.addColorStop(0.55, `rgba(70,96,138,${(a * 0.75).toFixed(3)})`); gr.addColorStop(1, `rgba(62,86,128,${a.toFixed(3)})`);
    c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = gr; c.fillRect(0, 0, W * u, H * u); c.restore();
  }
  done({ cv, x0, top, W, H });
}
function reaches(S, side, y0) {
  const E = edgeLines(S);
  if (!E) return false;
  const A = side ? E.R : E.L;
  for (let y = y0; y <= y0 + WOOD; y += E.step) { const i = Math.max(0, Math.min(E.n - 1, Math.round((y - E.y0) / E.step))); if (side ? A[i] < 106 : A[i] > -6) return true; }
  return false;
}
function floor(c, S, side, y0, x0, top, u) {
  const E = edgeLines(S);
  if (!E) return;
  const sd = side ? 1 : -1, A = side ? E.R : E.L;
  const i0 = Math.max(0, Math.floor((y0 - 2 - E.y0) / E.step)), i1 = Math.min(E.n - 1, Math.ceil((y0 + WOOD + 2 - E.y0) / E.step));
  if (i1 <= i0) return;
  const pws = (S.powders || []).filter(w => w.y1 > y0 && w.y0 < y0 + WOOD);
  const out = a => (!(S.powders || []).length ? a : side ? a + Math.max(0, a - 94) * 3.5 : a - Math.max(0, 6 - a) * 3.5);
  const X = (i, d = 0) => (out(A[i]) + d - x0) * u, Y = i => (E.y0 + i * E.step - top) * u;
  c.save();
  c.beginPath(); c.rect(-1e4, (y0 - top) * u, 2e4, WOOD * u);
  for (const w of pws) { const a = Math.max(y0, w.y0), b = Math.min(y0 + WOOD, w.y1); c.rect(-1e4, (a - top) * u, 2e4, (b - a) * u); }
  c.clip('evenodd');
  if ((S.canyons || []).some(w => y0 + WOOD > w.y0 && y0 < w.y1)) { c.restore(); return; }
  if (EDGES.floor > 0) {
    c.beginPath(); c.moveTo(side ? (130 - x0) * u : (-30 - x0) * u, Y(i0));
    for (let i = i0; i <= i1; i++) c.lineTo(X(i, sd * 1.5), Y(i));
    c.lineTo(side ? (130 - x0) * u : (-30 - x0) * u, Y(i1)); c.closePath();
    c.fillStyle = `rgba(72,92,124,${(0.11 * EDGES.floor).toFixed(3)})`; c.fill();
  }
  if (EDGES.soft > 0) {
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath();
    for (let i = i0; i <= i1; i++) i === i0 ? c.moveTo(X(i, -sd * 3.2), Y(i)) : c.lineTo(X(i, -sd * 3.2), Y(i));
    c.strokeStyle = `rgba(250,251,253,${(0.55 * EDGES.soft).toFixed(3)})`; c.lineWidth = 5.5 * u; c.stroke();
    c.beginPath();
    for (let i = i0; i <= i1; i++) i === i0 ? c.moveTo(X(i, -sd * 6), Y(i)) : c.lineTo(X(i, -sd * 6), Y(i));
    c.strokeStyle = `rgba(150,170,198,${(0.16 * EDGES.soft).toFixed(3)})`; c.lineWidth = 0.5 * u; c.stroke();
  }
  c.restore();
}
export function drawWoods(g, S, top, bottom, sx, sy, u, dpr, shade) {
  if (!hasWoods(S)) return;
  let c = WOODS.get(S);
  if (!c || c.gen !== GEN.n || c.dgen !== DEPTH_GEN.n || c.u !== u || c.dpr !== dpr) { c = { gen: GEN.n, dgen: DEPTH_GEN.n, u, dpr, m: new Map(), id: ++IDS }; WOODS.set(S, c); }
  const k0 = Math.floor((top - 6) / WOOD);
  for (let k = k0; k * WOOD <= bottom + 160; k++) for (const side of [0, 1]) {
    const key = (k + 4) * 2 + side, jk = `woods:${c.id}:${key}`;
    if (!c.m.has(key) && !pending(jk)) job(jk, () => woodsPic(S, k, side, u, dpr, shade, p => c.m.set(key, p)), k * WOOD);
  }
  for (const key of c.m.keys()) if (key < (k0 + 4) * 2) c.m.delete(key);
  for (let k = k0; k * WOOD <= bottom + 24; k++) for (const side of [0, 1]) {
    const key = (k + 4) * 2 + side, jk = `woods:${c.id}:${key}`;
    if (!c.m.has(key) && pending(jk)) need(jk);
    const p = c.m.get(key);
    if (p && !p.empty) g.drawImage(p.cv, sx(p.x0), sy(p.top), p.W * u, p.H * u);
  }
}
