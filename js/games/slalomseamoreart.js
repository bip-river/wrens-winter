import { keep } from './slalompalette.js';
import { play } from '../core/sfx.js';
import { bell as chime } from './slalomsong.js';
import { LAY as LAYOUT } from './slalomsealay.js';
import { isUp, stood } from './slalomrise.js';
import { BERG, FLOE, GULFED, WATER, ice, lying } from './slalomseahigh.js';
import { STREAMS, GULF, SHELF, BARS, CRESTS, BELL, CALLS, PIT, bed, crestY, pitAt, rising, tapCue } from './slalomseamore.js';
import { resting } from './slalomrest.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const spr = (g, s, u, k = 1) => { if (s) g.drawImage(s.im, s.x * k * u, s.y * k * u, s.w * k * u, s.h * k * u); };
const at = (g, x, y, f) => { g.save(); g.translate(x, y); f(); g.restore(); };
const smooth = g => { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; };

const FALL = 0.85;
function strips(g, A, y0, y1, sx, sy, u) {
  const M = A.M; for (let i = Math.max(0, Math.floor((y0 - M.y0) / M.strip)); i < M.n; i++) { const y = M.y0 + i * M.strip, im = A.g[i]; if (y > y1) break; if (im) g.drawImage(im, sx(M.x0), sy(y), (M.x1 - M.x0) * u, im.height / M.p * u + 0.8); }
}
const rag = (n, k = 1) => (hash(n) - 0.5) * 2 * k;
const across = i => { const s = STREAMS[i]; return i === GULF ? [36, 64] : s.b > 50 ? [-14, 114] : [114, -14]; };
const broken = (S, i) => clamp((S.time - S.world.op[i]) / FALL, 0, 1);
const SHEETS = new Map();
resting(() => { SHEETS.clear(); });
function part(id, s, key, clip) {
  let c = SHEETS.get(id); if (!c) SHEETS.set(id, c = { im: Object.assign(document.createElement('canvas'), { width: s.im.width, height: s.im.height }) });
  if (c.key !== key) { c.key = key; keep(() => { const q = c.im.getContext('2d'); q.save(); q.clearRect(0, 0, c.im.width, c.im.height); q.beginPath(); clip(q); q.clip(); q.drawImage(s.im, 0, 0); q.restore(); }, null, []); } return c.im;
}
export function fallen(S, R, A) {
  const W = S.world, out = []; if (!W.op) return out;
  STREAMS.forEach((s, i) => {
    const im = A.s['th' + i]; if (W.op[i] == null || !im) return; const e = broken(S, i), y0 = bed(i, 50).y + im.y, k = im.im.width / im.w, [from, to] = across(i), f = lerp(from, to, e), at = [im.x, y0, im.w, im.h];
    out.push({ id: 'th' + i, at, key: e < 1 ? `${R.n}` : 'all', im: e < 1 ? part(i, im, R.n, q => { q.moveTo((from - im.x) * k, -9); for (let y = y0; y <= y0 + im.h + 4; y += 4) q.lineTo((f + rag(y * 1.7 + i, 1.8) - im.x) * k, (y - y0) * k); q.lineTo((from - im.x) * k, (im.h + 9) * k); q.closePath(); }) : im.im });
  });
  const im = A.s.shelf, E = im && W.op.shelf != null ? loose(S, R) : []; if (E.length) { const k = im.im.width / im.w, key = E.map(([b]) => b.c + b.r * 9).join(); out.push({ id: 'shelf', at: [im.x, SHELF + im.y, im.w, im.h], key, im: part('shelf', im, key, q => { for (const [b] of E) { b.L.forEach(([x, y], i) => q[i ? 'lineTo' : 'moveTo']((x - im.x) * k, (y - SHELF - im.y) * k)); q.closePath(); } }) }); }
  return out;
}
export const gulfOpen = S => { const W = S.world; if (!W.op) return null; const e = W.op[GULF] == null ? 0 : ss(broken(S, GULF)); return e < 1 ? { at: [50, 864, 9, 19], left: e } : null; };
export function moreGround(g, S, R, A, sx, sy, u, top, bottom) {
  const W = S.world; smooth(g);
  STREAMS.forEach((s, i) => {
    const mid = bed(i, 50).y; if (W.op[i] == null || mid + 40 < top || mid - 40 > bottom) return;
    const e = (S.time - W.op[i]) / FALL, im = A.s['th' + i]; if (!im) return;
    const [from, to] = across(i), f = lerp(from, to, clamp(e, 0, 1)), dir = Math.sign(to - from);
    if (e < 1) {
      keep(() => { g.save(); g.strokeStyle = 'rgba(52,86,150,.75)'; g.lineWidth = 0.55 * u; g.lineJoin = 'round'; g.beginPath(); const c = lerp(from, to, clamp(e * 2.4, 0, 1)); let on = false; for (let x = from; dir * (c - x) > 0; x += dir * 3) { const B = bed(i, clamp(x, 0, 100)); if (B.h < 1) { on = false; continue; } const y = B.y + rag(x * 3.1 + i, 1.6); if (on) g.lineTo(sx(x), sy(y)); else g.moveTo(sx(x), sy(y)); on = true; } g.stroke(); g.restore(); }, null, []);
      g.save(); g.beginPath(); g.moveTo(sx(from), sy(mid - 60)); for (let y = mid - 60; y <= mid + 60; y += 4) g.lineTo(sx(f + rag(y * 1.7 + i, 1.8)), sy(y)); g.lineTo(sx(from), sy(mid + 60)); g.closePath(); g.clip();
    } else g.save();
    if (!isUp()) { g.translate(sx(0), sy(mid)); spr(g, im, u); } g.restore();
    if (e < 1.5) keep(() => {
      g.save(); for (let k = 0; k < 26; k++) { const x = lerp(from, to, (k + 0.5) / 26), B = bed(i, clamp(x, 0, 100)); if (B.h < 1.5) continue; const big = i === GULF; for (let j = big ? -4 : -1; j <= (big ? 4 : 1); j++) { const id = k * 7.3 + j * 3.1 + i, q = (e - (k + 0.5) / 26 - 0.05 * hash(id)) / 0.42; if (q < 0 || q > 1) continue; const r = (big ? 0.7 + 1.5 * hash(id * 1.3) : 1.6 + 1.5 * hash(id * 1.3)) * (1 - (big ? 0.6 : 0.35) * q), px = x + rag(id, 1.6), py = B.y + j * B.h * (big ? 0.2 : 0.55) + (big ? 9 + rag(id * 3, 2) : 2.5) * q * q; g.globalAlpha = 1 - q ** 3; g.fillStyle = q > 0.55 ? '#a9d4e6' : '#8fa6dc'; g.beginPath(); for (let a = 0; a < 6; a++) { const t = a * 1.047 + id + q * rag(id * 2, 0.7), R_ = r * (0.75 + 0.4 * hash(id + a)); g.lineTo(sx(px + R_ * Math.cos(t)), sy(py + 0.5 + R_ * 0.8 * Math.sin(t))); } g.fill(); g.fillStyle = q > 0.6 ? '#cfe6f2' : '#f4f1ff'; g.beginPath(); for (let a = 0; a < 6; a++) { const t = a * 1.047 + id + q * rag(id * 2, 0.7), R_ = r * (0.75 + 0.4 * hash(id + a)); g.lineTo(sx(px + R_ * Math.cos(t)), sy(py - 0.6 * (1 - q) + R_ * 0.8 * Math.sin(t))); } g.fill(); } }
      g.restore(); }, null, []);
  });
  gulf(g, S, R, sx, sy, u, top, bottom);
  shelf(g, S, R, A, sx, sy, u, top, bottom);
}
let PUFF = null;
const puff = () => { if (!PUFF && typeof document !== 'undefined') { PUFF = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }); const c = PUFF.getContext('2d'), G = c.createRadialGradient(32, 32, 0, 32, 32, 32); G.addColorStop(0, 'rgba(244,252,255,.9)'); G.addColorStop(0.5, 'rgba(226,244,252,.4)'); G.addColorStop(1, 'rgba(214,236,250,0)'); c.fillStyle = G; c.fillRect(0, 0, 64, 64); } return PUFF; };
function gulf(g, S, R, sx, sy, u, top, bottom) {
  const at0 = [sx, sy, u], W = S.world, B = bed(GULF, 50); [sx, sy, u] = lying(GULFED, ...at0); if (W.op[GULF] == null || B.y + 30 < top || B.y - 30 > bottom) return;
  const t = R.now, open = ss((S.time - W.op[GULF] - 0.5) / 0.5), P = pitAt(S), y0 = B.y - 1.5, y1 = B.y + B.h - 1.6, C = puff(), heap = P ? ss(P.wait * 1.2) * (1 - ss(P.out * 1.4)) : 0;
  keep(() => {
    g.save(); g.lineCap = 'round';
    for (let i = 0; i < 46; i++) {
      const h = hash(i * 3.3), h2 = hash(i * 7.1), q = (h + t * (0.55 + 0.35 * h2)) % 1, y = lerp(y0, y1, h2) + 1.4 * Math.sin(q * 9 + i), x = lerp(42.6, 57.4, q), l = 0.7 + 1.5 * h, a = Math.sin(Math.PI * q) * open; if (a < 0.03) continue;
      g.globalAlpha = a * (0.3 + 0.5 * h); g.strokeStyle = h > 0.6 ? '#ffffff' : '#a9e2f0'; g.lineWidth = (0.22 + 0.4 * h2) * u; g.beginPath(); g.moveTo(sx(x - l), sy(y - 0.2)); g.quadraticCurveTo(sx(x), sy(y - 0.7 - h), sx(x + l), sy(y + 0.25)); g.stroke();
    }
    if (C) for (let i = 0; i < 12; i++) { const h = hash(i * 5.7), q = (h + t * 0.16 * (0.7 + 0.6 * hash(i * 2.1))) % 1, r = (2.2 + 4.5 * q) * u, x = 43 + 14 * hash(i * 9.3) + 1.4 * Math.sin(t * 0.7 + i), y = B.y + 6 - 17 * q; g.globalAlpha = 0.2 * Math.sin(Math.PI * q) * open; g.drawImage(C, sx(x) - r, sy(y) - r, 2 * r, 2 * r); }
    if (P && P.under && R.plunged !== S.fall.at) { R.plunged = S.fall.at; R.rings.push([P.x, P.y1, R.t, 11, 1.1], [P.x, P.y1, R.t, 6, 0.8]); for (let i = 0; i < 46; i++) { const h = hash(i * 3.7), h2 = hash(i * 7.9); R.spray.push([P.x + (h - 0.5) * 4, P.y1 + (h2 - 0.5) * 2, (h - 0.5) * 15, 11 * (0.3 + 0.7 * hash(i * 2.9)), R.t + 0.1 * h2, 0.75 * (0.6 + 0.6 * h2), 0.2 + 0.5 * hash(i * 1.7) ** 2, 0]); } }
    if (P && C) {
      const x0 = P.x, yb = P.y1;
      if (heap > 0) for (let i = 0; i < 40; i++) { const a = i * 2.4, rr = 8 * Math.sqrt(hash(i * 1.7)) * heap, m = (1.2 + 2.4 * hash(i * 3.9)) * (0.6 + heap) * u; g.globalAlpha = 0.75 * heap; g.drawImage(C, sx(x0 + rr * Math.cos(a)) - m, sy(yb + rr * 0.5 * Math.sin(a) - 2.5 * heap * hash(i + R.n * 0.4)) - m, 2 * m, 2 * m); }
      if (P.out > 0 && P.out < 1) {
        const [hx, hy] = at0, xb = sx(x0), y_ = sy(yb), xt = hx(R.x), yt = hy(R.y - carriedBy(P) + 1.5), up = P.out < 0.45 ? 1 : 1 - ss((P.out - 0.45) / 0.5), n = 70;
        for (let i = 0; i < n; i++) { const h = hash(i * 2.7), q = (h + t * 2.3) % 1, w = (2.4 + 2.6 * (1 - q) + 2 * q * q) * (0.5 + 0.7 * up), x = lerp(xb, xt, q) + (hash(i * 4.3 + R.n * 0.21) - 0.5) * 2 * w * u, y = lerp(y_, yt, q), m = (1 + 2.2 * hash(i * 6.1)) * (0.7 + 0.5 * up) * u; g.globalAlpha = (0.35 + 0.5 * h) * up; g.drawImage(C, x - m, y - m, 2 * m, 2 * m); }
        g.fillStyle = '#fbffff'; for (let i = 0; i < 46; i++) { const h = hash(i * 8.3), q = (h + t * 1.7) % 1, x = lerp(xb, xt, q) + (hash(i * 5.9) - 0.5) * 11 * q * u, y = lerp(y_, yt, q) + 9 * q * q * h * u; g.globalAlpha = 0.85 * up * (1 - 0.6 * q); g.beginPath(); g.arc(x, y, (0.2 + 0.4 * h) * u, 0, TAU); g.fill(); }
      }
    }
    g.restore();
  }, null, []);
}
export const carriedBy = P => (P && P.out > 0 ? 21 * Math.sin(Math.PI * P.out) ** 0.8 : 0);
const COLS = 6, X0 = 21, WD = 9.7, shoreAt = x => { const L = LAYOUT.sea0, q = clamp(x / 4, 0, L.length - 1.001), i = Math.floor(q); return lerp(L[i], L[i + 1], q - i); };
const corner = (c, r) => { const x = X0 + c * WD + (c > 0 && c < COLS ? rag(c * 5.3 + r * 2.9, 2.6) : 0); return [x, r === 0 ? SHELF - 14 : r === 2 ? shoreAt(x) + 1.2 : lerp(SHELF, shoreAt(x), 0.5) + rag(c * 3.7 + r * 8.1, 5)]; };
function side(L, [x0, y0], [x1, y1]) {
  const n = 7, f = x0 + y0 * 1.7 > x1 + y1 * 1.7, id = (x0 + x1) * 3.1 + (y0 + y1) * 1.3, d = Math.hypot(x1 - x0, y1 - y0); for (let i = 0; i < n; i++) { const q = i / n, j = f ? n - i : i, e = i ? rag(id + j * 7.7, 1.5) * (f ? -1 : 1) : 0; L.push([x0 + (x1 - x0) * q - (y1 - y0) / d * e, y0 + (y1 - y0) * q + (x1 - x0) / d * e]); }
}
let BITS = null;
const bits = () => BITS || (BITS = [].concat(...[0, 1].map(r => Array.from({ length: COLS }, (_, c) => { const L = [], P = [corner(c, r), corner(c + 1, r), corner(c + 1, r + 1), corner(c, r + 1)]; P.forEach((p, i) => side(L, p, P[(i + 1) % 4])); const x = (P[0][0] + P[1][0] + P[2][0] + P[3][0]) / 4, y = (P[0][1] + P[1][1] + P[2][1] + P[3][1]) / 4; return { c, r, x, y, L }; }))));
function loose(S, R) {
  const W = S.world, t = S.time - W.op.shelf, past = R.past || (R.past = {});
  const q = b => { const own = Math.abs(b.x - R.x) < 9.5; if (own && past[b.c + b.r * 9] == null) { if (R.y < b.y + 13) return 0; past[b.c + b.r * 9] = S.time; } return own || past[b.c + b.r * 9] != null ? (S.time - past[b.c + b.r * 9]) / 1.05 : (t - 0.45 * (1 - b.r) - 0.16 * (2.5 - Math.abs(b.c - 2.5)) - 0.18 * hash(b.c * 3 + b.r * 7)) / 1.05; };
  return bits().map(b => [b, q(b)]).filter(z => z[1] > 0);
}
function shelf(g, S, R, A, sx0, sy0, u0, top, bottom) {
  const W = S.world, im = A.s.shelf; if (W.op.shelf == null || !im || bottom < SHELF - 30 || top > 1070) return; const E = loose(S, R); if (!E.length) return; let [sx, sy, u] = [sx0, sy0, u0];
  if (!isUp()) { g.save(); g.beginPath(); for (const [b] of E) { b.L.forEach(([x, y], i) => (i ? g.lineTo(sx(x), sy(y)) : g.moveTo(sx(x), sy(y)))); g.closePath(); } g.clip(); at(g, sx(0), sy(SHELF), () => spr(g, im, u)); g.restore(); }
  for (const [b, e] of E) {
    if (e >= 1) continue; [sx, sy, u] = lying(WATER * ss(e * 1.6), sx0, sy0, u0); const s = 1 - 0.16 * e, down = 11 * e * e, sink = ss((e - 0.4) / 0.6), lie = (x, y) => [sx(b.x) + (x - b.x) * s * u, sy(b.y + down) + (y - b.y) * s * (1 - 0.12 * e) * u];
    g.save(); g.globalAlpha = 1 - sink; g.translate(sx(b.x), sy(b.y + down)); g.rotate(rag(b.c * 3.7 + b.r, 0.2) * e); g.translate(-sx(b.x), -sy(b.y + down));
    const path = dy => { g.beginPath(); for (const [x, y] of b.L) { const [px, py] = lie(x, y); g.lineTo(px, py + dy * u); } g.closePath(); };
    path(2.1 * (1 - sink)); g.fillStyle = '#86a4d8'; g.fill(); path(0); g.clip(); g.translate(sx(b.x), sy(b.y + down)); g.scale(s, s * (1 - 0.12 * e)); g.translate(-sx(b.x), -sy(b.y)); strips(g, A, b.y - 60, b.y + 60, sx, sy, u); g.restore();
  }
}

const TAU = 6.283;
export const shoved = (S, i) => { const Q = S.world.apart && S.world.apart[i]; return Q ? [Q[1] * 27 * ss((S.time - Q[0]) / 1.2), 0.5 * Q[1] * ss((S.time - Q[0]) / 1.6)] : [0, 0]; };
function glints(g, S, R, sx, sy, u) {
  const C = tapCue(S); if (!C || C.k <= 0.02) return; const t = R.now;
  [sx, sy, u] = lying(C.kind === 'stream' || C.kind === 'shore' ? 0 : C.kind === 'bar' ? WATER : WATER + FLOE, sx, sy, u);
  if (C.kind === 'bar') return edge(g, R.x + (S.world.vx || 0) * 0.2, x => C.y - 8.5 + 0.8 * Math.sin(x * 0.4), C.k, true, t, sx, sy, u, 17);
  const at_ = x => (C.kind === 'stream' ? (B => B.y - B.h - 1.2)(bed(C.i, x)) : C.kind === 'shore' ? LAYOUT.lip - 2 : (F => F[1] + F[3] * Math.sqrt(Math.max(0.05, 0.92 - ((x - F[0]) / F[2]) ** 2)) - 2)(LAYOUT.floes[C.i]));
  edge(g, C.i === GULF && C.kind === 'stream' ? 50 : R.x + (S.vx || 0) * 0.15, at_, C.k, C.now, t, sx, sy, u, C.i === GULF && C.kind === 'stream' ? 7 : 11, C.now);
}
function edge(g, x0, y, k, now, t, sx, sy, u, wd = 11, gold = true) {
  keep(() => { g.save(); g.globalCompositeOperation = 'source-over'; const n = Math.round(wd * 3.1);
    for (let i = 0; i < n; i++) { const h = hash(i * 3.7), x = x0 + ((i + 0.5) / n - 0.5) * 2 * wd, q = 1 - Math.abs((i + 0.5) / n - 0.5) * 2, tw = 0.5 + 0.5 * Math.sin(t * (5 + 4 * h) + i * 2.1), a = k * q ** 0.7 * (now ? 0.75 + 0.25 * tw : 0.25 + 0.4 * tw); g.globalAlpha = a; g.fillStyle = gold ? (h > 0.5 ? '#ffe7a6' : '#ffc04a') : '#e4f1ff'; g.beginPath(); g.ellipse(sx(x), sy(y(x) + (hash(i * 1.9) - 0.5) * 1.6), (0.5 + 0.7 * h) * (now ? 1.35 : 1) * u, (0.28 + 0.25 * h) * (now ? 1.3 : 1) * u, 0, 0, TAU); g.fill(); }
    g.restore(); }, null, []);
}
export function moreSea(g, S, R, A, sx, sy, u, top, bottom) {
  under(g, S, R, A, sx, sy, u);
  swells(g, S, R, sx, sy, u, top, bottom);
}
export function moreIce(g, S, R, A, sx, sy, u, top, bottom) {
  smooth(g); BARS.forEach((y, i) => { if (y > top - 14 && y < bottom + 14) bar(g, S, R, A, i, y, sx, sy, u); });
}
function swells(g, S, R, sx, sy, u, top, bottom) {
  const W = S.world, t = R.now;
  CRESTS.forEach((b, k) => {
    if (b < top - 20 || b > bottom + 20 ) return; const y = x => crestY(k, clamp(x, -20, 120), S), n = 27, x = i => -34 + i * 6.3, line = (dy, a = 0, z = n) => { g.beginPath(); for (let i = a; i <= z; i++) g.lineTo(sx(x(i)), sy(y(x(i)) + dy)); };
    keep(() => {
      g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
      for (const [dy, w, c] of [[4.2, 6.5, 'rgba(4,30,48,.20)'], [2.6, 3.6, 'rgba(4,30,48,.22)'], [-1.4, 4.4, 'rgba(126,224,214,.16)'], [-0.3, 1.5, 'rgba(190,246,238,.34)']]) { g.strokeStyle = c; g.lineWidth = w * u; line(dy); g.stroke(); }
      g.strokeStyle = '#f6ffff'; for (let i = 0; i < 44; i++) { const h = hash(i * 2.3 + k * 9), h2 = hash(i * 5.1 + k), px = -20 + 140 * ((h + t * 0.006) % 1), l = 1.2 + 3.6 * h2, a = 0.2 + 0.5 * Math.max(0, Math.sin(t * (0.8 + h2) + i)); g.globalAlpha = a; g.lineWidth = (0.28 + 0.3 * h2) * u; g.beginPath(); g.moveTo(sx(px - l), sy(y(px - l) + 0.1)); g.quadraticCurveTo(sx(px), sy(y(px) - 0.5), sx(px + l), sy(y(px + l) + 0.1)); g.stroke(); }
      g.restore();
    }, null, []);
    if (W.st === 'sea' && !(W.fl >= 0)) { const d = y(W.x) - W.y, gone = W.crest > k; if (!gone && d > -8 && d < 64) edge(g, W.x + W.vx * Math.max(0, d) / Math.max(30, W.v), y, clamp(1.25 - d / 60, 0.2, 1), d < 27, t, sx, sy, u); }
  });
}
function bar(g, S, R, A, i, y, sx, sy, u) {
  const t = R.now, B = S.world.ride && R.body, D = (R.barred || (R.barred = {}))[i] || (R.barred[i] = []);
  for (let k = 0; k < 17; k++) {
    const h = hash(k * 3.1 + i * 11), h2 = hash(k * 7.7 + i * 5), size = 0.62 + 0.42 * h2, x = -8 + k * 7.4 + rag(k + i, 1.8), yy = y + (k % 2 ? 4.6 : -3.4) + rag(k * 1.7 + i, 1.6) + 0.35 * Math.sin(t * 1.2 + k * 1.7);
    if (B && Math.abs(yy - B.y) < 46) { const dy = yy - B.y, mid = B.cx(clamp(dy, B.tail, B.nose)), d = x + (D[k] || 0) - mid, sd = D[k] ? Math.sign(D[k]) : Math.sign(d) || 1, room = (B.wide + 5.5 * size) * ss((B.nose + 16 - dy) / B.soft) * ss((dy - B.tail + 6) / 14) * (1 - ss(B.hi(dy) / 5)); if (sd * d < room) D[k] = (D[k] || 0) + sd * (room - sd * d); }
    const off = D[k] || 0; ice(g, A.s['fs' + (Math.floor(h * 4) % 4)], size, x + off, yy + 0.12 * Math.abs(off), rag(k * 2.7, 0.2) + clamp(off * 0.05, -0.8, 0.8) + 0.02 * Math.sin(t + k), BERG * size, sx, sy, u);
  }
}
const PALE = 0.3;
export function under(g, S, R, A, sx, sy, u) {
  const W = S.world, p = rising(S); if (!(W.st === 'sea' || (W.leapt && W.st === 'snow')) || W.sunk) return; const im = A.s.whU, k = clamp(W.call / CALLS, 0, 1), t = S.time, up = ss(p); if (!im) return;
  R.wx = R.wx == null ? R.x + 26 : R.wx + (R.x + (1 - k) * (1 - up) * 24 * Math.sin(t * 0.5 + 1) - R.wx) * Math.min(1, R.dt * (1.4 + 3.4 * up)); R.wk = (R.wk || 0) + (k - (R.wk || 0)) * Math.min(1, R.dt * 2.5);
  const far = 0.72 + 0.28 * R.wk, x = lerp(R.wx, R.x, up ** 3), y = R.y - lerp(16 - 6 * Math.sin(t * 0.7), 8.45, up), s = lerp(far, 1, up), al = lerp((0.16 + 0.62 * R.wk) * ss((t - (W.leapt || t)) / 0.8), 0.95, up), open = 0.16 + 0.95 * ss(p / 0.3) * (1 - ss((p - 0.35) / 0.6));
  g.save(); g.globalAlpha = al; g.translate(sx(x), sy(y)); g.rotate(0.05 * Math.sin(t * 1.1) * (1 - up)); smooth(g);
  for (const sd of [1, -1]) at(g, sd * 6.2 * s * u, 6.5 * s * u, () => { g.scale(sd, 1); g.rotate(open + 0.16 * Math.sin(t * 1.5 + 0.6)); spr(g, A.s.finU, u, s); if (up > PALE) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.28 * ss((up - PALE) / 0.5) * (1 - ss((p - 0.8) / 0.2)); spr(g, A.s.finU, u, s); } });
  at(g, 0, -34 * s * u, () => { g.scale(1, 0.72 + 0.28 * Math.sin(t * 2.6)); spr(g, A.s.flU, u, s); });
  spr(g, A.s.whU, u, s); g.restore();
}
const RING = { n: 84, r: 25 };
export function breathNet(g, S, R, sx, sy, u) {
  const W = S.world; if (W.due == null || W.sunk) { R.net = null; return; } const p = rising(S), e = S.time - W.due, gone = W.ride ? 1 - ss((S.time - W.ride.at) / 1.3) : 1; if (gone <= 0) return;
  const N = R.net || (R.net = { x: R.x, y: W.dueTo + 2, B: [] }); if (!W.ride && p < 0.6) { const to = clamp(R.x + (W.vx || 0) * Math.max(0, N.y - R.y) / Math.max(40, W.v || 40), 12, 88), q = Math.min(1, R.dt * 4); N.x += (to - N.x) * q; N.y += (W.dueTo + 2 - N.y) * q; }
  while (N.B.length < RING.n * clamp((p - 0.04) / 0.6, 0, 1)) { const i = N.B.length, a = (i / RING.n) * TAU - 1.6; N.B.push([RING.r * Math.cos(a), RING.r * 0.82 * Math.sin(a), e]); }
  keep(() => { g.save(); g.fillStyle = '#d9fbff';
    N.B.forEach(([dx, dy, t0], i) => { const age = e - t0, h = hash(i * 3.1), h2 = hash(i * 7.3), b = 1.1 + 1.6 * ss(age / 0.8), in_ = 1 - 0.16 * ss(age / 1.6); for (let j = 0; j < 3; j++) { const hh = hash(i * 5.3 + j * 2.9 + Math.floor(R.t * 9 + h * 9) * 0.37); g.globalAlpha = gone * Math.min(1, age * 4) * (0.35 + 0.5 * hh); g.beginPath(); g.arc(sx(N.x + dx * in_ + (hh - 0.5) * b * 1.6), sy(N.y + dy * in_ + (h2 - 0.5) * b * 1.6 - j * 0.3), (0.2 + 0.42 * hh * b * 0.6) * u, 0, TAU); g.fill(); } });
    g.restore(); }, null, []);
}

export function moreAir(g, S, R, sx, sy, u, top, bottom) {
  glints(g, S, R, sx, sy, u);
  if (bottom > BELL - 40 && top < BELL + 20) bell(g, S, R, sx, sy, u);
}
const sw0 = e => (e > 0 ? 0.9 * Math.exp(-e * 0.9) * Math.sin(e * 7.5) : 0);
function bell(g, S, R, sx, sy, u) {
  const W = S.world, e = W.rang ? S.time + R.stop - W.rang : 9, y = BELL, H = 21;
  if (S.y < y - H) R.under = null; else if (R.under == null) R.under = R.now;
  const p = R.under == null ? 0 : R.now - R.under, rock = q => (q > 0 ? 0.3 * Math.min(1, q / 0.2) * Math.exp(-q * 0.55) * Math.sin(q * 5.4) : 0), stir = W.rang ? 0 : rock(p), late = W.rang ? sw0(e - 0.12) : rock(p - 0.16);
  const sw = W.rang ? sw0(e) : 0.03 * Math.sin(R.now * 1.4) + stir;
  keep(() => {
    g.save(); g.lineCap = 'round'; if (isUp()) { stood(g, 50, y, 0, H, u, sx, sy); sx = x => (x - 50) * u; sy = v => (v - y) * u; }
    for (const sd of [-1, 1]) { g.strokeStyle = '#3c2c22'; g.lineWidth = 1.5 * u; g.beginPath(); g.moveTo(sx(50 + sd * 11), sy(y)); g.lineTo(sx(50 + sd * 11), sy(y - H)); g.stroke(); g.strokeStyle = '#8a6a4d'; g.lineWidth = 0.45 * u; g.beginPath(); g.moveTo(sx(50 + sd * 11 + 0.4), sy(y)); g.lineTo(sx(50 + sd * 11 + 0.4), sy(y - H)); g.stroke(); }
    g.strokeStyle = '#4a3729'; g.lineWidth = 1.7 * u; g.beginPath(); g.moveTo(sx(37.4), sy(y - H)); g.quadraticCurveTo(sx(50), sy(y - H - 2.4), sx(62.6), sy(y - H)); g.stroke(); g.strokeStyle = '#efe9f6'; g.lineWidth = 0.8 * u; g.beginPath(); g.moveTo(sx(38), sy(y - H - 0.9)); g.quadraticCurveTo(sx(50), sy(y - H - 3.4), sx(62), sy(y - H - 0.9)); g.stroke();
    g.translate(sx(50), sy(y - H - 0.6)); g.rotate(sw); const G = g.createLinearGradient(-3 * u, 0, 3 * u, 0); G.addColorStop(0, '#7a4a18'); G.addColorStop(0.35, '#d79a3a'); G.addColorStop(0.62, '#ffe19a'); G.addColorStop(1, '#8a5420'); g.fillStyle = G;
    g.beginPath(); g.moveTo(-0.9 * u, 0.5 * u); g.bezierCurveTo(-2.2 * u, 1.2 * u, -2 * u, 4 * u, -3.3 * u, 5.8 * u); g.quadraticCurveTo(0, 7 * u, 3.3 * u, 5.8 * u); g.bezierCurveTo(2 * u, 4 * u, 2.2 * u, 1.2 * u, 0.9 * u, 0.5 * u); g.closePath(); g.fill(); g.fillStyle = '#5a3512'; g.beginPath(); g.arc((sw - late) * 6 * u, 6.7 * u, 0.7 * u, 0, TAU); g.fill();
    if (e < 2.4) { g.strokeStyle = '#ffe9b0'; for (let i = 0; i < 3; i++) { const q = (e * 1.1 - i * 0.35) % 1.2; if (q < 0 || q > 1) continue; g.globalAlpha = 0.7 * (1 - q) * (1 - e / 2.4); g.lineWidth = 0.4 * u; g.beginPath(); g.arc(0, 3.5 * u, (5 + 22 * q) * u, 0, TAU); g.stroke(); } }
    g.restore();
  }, null, []);
}

const STEPS = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
export function moreSee(S, R, k, E, { spray, ring, snd }) {
  const [, , a, b, c, d, w] = E, note = (n, gain = 0.42, delay = 0) => chime(Math.max(0, n), { vel: 0.2 + 0.85 * gain, after: delay, pan: a / 50 - 1 || 0 }) || play('medal', { gain, delay, rate: 2 ** ((STEPS[Math.min(STEPS.length - 1, Math.max(0, n))]) / 12) * 0.75, lp: 5600 });
  if (k === 'hop') { if (w === 'swell' || w === 'ice') { spray(R, a, b, 16, 10, 5, 0.5); ring(R, a, b, 9, 1.4); } snd(() => { play('jump', { gain: 0.5, rate: w === 'swell' ? 1.15 : 1 }); play('swish', { gain: 0.45, rate: 1.1 }); note(d - 1, c === 2 ? 0.5 : 0.36, 0.03); if (c === 2) note(d + 1, 0.3, 0.1); }); }
  else if (k === 'down') snd(() => play('land', { gain: 0.45, rate: 1.05 }));
  else if (k === 'plash') { spray(R, a, b, c ? 30 : 16, c ? 20 : 12, c ? 9 : 5, 0.8); ring(R, a, b, 11 + Math.min(8, d || 0), 1.8); ring(R, a, b, 6, 1.2); snd(() => play('splash1', { gain: 0.5, rate: 1.1 + 0.03 * Math.min(8, d || 0) })); }
  else if (k === 'crack' && a === GULF) snd(() => { play('ice', { gain: 1, rate: 0.5 }); play('snowfall', { gain: 1, rate: 0.6, delay: 0.08 }); play('thud2', { gain: 0.7, rate: 0.6, delay: 0.3 }); play('swash', { gain: 0.6, rate: 0.6, delay: 0.5 }); });
  else if (k === 'pit') snd(() => { play('swish', { gain: 0.6, rate: 0.6 }); play('plunge2', { gain: 1, delay: PIT.drop - 0.04 }); play('bubbles', { gain: 1, delay: PIT.drop + 0.12 }); play('swash', { gain: 0.7, rate: 0.55, delay: PIT.drop + 0.3 }); });
  else if (k === 'spout') { spray(R, a, b, 90, 16, 26, 1.1); snd(() => { play('breach', { gain: 0.8, rate: 1.2 }); play('swash', { gain: 1, rate: 1.1 }); }); }
  else if (k === 'thrown') { spray(R, a, b, 34, 18, 6, 0.7); snd(() => { play('land', { gain: 0.7 }); play('slush', { gain: 0.5 }); }); }
  else if (k === 'short') snd(() => { play('jump', { gain: 0.5, rate: 0.9 }); play('swish', { gain: 0.45, rate: 0.9 }); });
  else if (k === 'rising') snd(() => { play('whale', { gain: 0.4, rate: 0.5, lp: 900 }); play('bubbles', { gain: 0.55, rate: 0.8, delay: 0.75 }); });
  else if (k === 'crack') snd(() => { play('ice', { gain: 0.6, rate: 0.8 + 0.07 * a }); play('snowfall', { gain: 0.8, delay: 0.12 }); play('splash1', { gain: 0.35, rate: 0.8, delay: 0.4 }); });
  else if (k === 'ford') { spray(R, a, b, 44, 20, 10, 0.9); ring(R, a, b, 9, 1.2); snd(() => { play('splash1', { gain: 0.85, rate: 0.9 }); play('slush', { gain: 0.5, rate: 0.8 }); }); }
  else if (k === 'splash') { spray(R, a, b + 1, 9, 13, 5, 0.5); snd(() => play('slush', { gain: 0.22, rate: 1.2 })); }
  else if (k === 'shelf') snd(() => { play('ice', { gain: 1, rate: 0.6 }); play('snowfall', { gain: 1, rate: 0.7, delay: 0.1 }); play('swash', { gain: 0.8, rate: 0.7, delay: 0.5 }); });
  else if (k === 'breachup') { const q = 0.35 + 0.65 * (c ?? 1); spray(R, a, b, Math.round(80 * q), 26 * q, 18 * q, 1.1); ring(R, a, b, 26 * q, 2); R.dive = b; snd(() => { play('swash', { gain: q, rate: 0.9 }); play('whale', { gain: 0.55 * q, rate: 1.15 }); }); }
  else if (k === 'over') snd(() => { note(d + 1, 0.5); note(d + 3, 0.36, 0.09); });
  else if (k === 'bump') { spray(R, b, c, 60, 34, 10, 0.9); snd(() => { play('ice', { gain: 1, rate: 0.7 }); play('thud2', { gain: 0.7 }); play('splash1', { gain: 0.6 }); }); }
  else if (k === 'panhop') { spray(R, a, b, 30, 18, 8, 0.8); snd(() => { play('bark', { gain: 0.7 }); play('splash1', { gain: 0.5 }); }); }
  else if (k === 'fling') snd(() => play('blow', { gain: 0.8 }));
  else if (k === 'toss') { spray(R, 50, LAYOUT.jetty[0] - 4, 70, 30, 16, 1.1); snd(() => { play('swash', { gain: 1 }); play('whale', { gain: 0.8, rate: 1.25 }); play('jump', { gain: 0.7 }); }); }
  else if (k === 'bell') snd(() => { for (const [i, q] of [1, 1, 1].entries()) { chime(0, { vel: 0.95, after: i * 0.62 }) || play('medal', { gain: 0.75, rate: 0.5 * q, delay: i * 0.62, lp: 7000 }); play('cowbell', { gain: 0.18, rate: 0.5, delay: i * 0.62 }); } play('cheer', { gain: 0.7, delay: 0.3 }); });
}
