import { keep } from './slalompalette.js';
import { play } from '../core/sfx.js';
import { bell as chime } from './slalomsong.js';
import { LAY as LAYOUT } from './slalomsealong.js';
import { isUp, stood } from './slalomrise.js';
import { FLOE, GULFED, WATER, level, lying } from './slalomseahigh.js';
import { LIP, trackX } from './slalomseaboat.js';
import { STREAMS, GULF, SHELF, CRESTS, BELL, PIT, bed, crestY, pitAt, tapCue } from './slalomseamore.js';
import { resting } from './slalomrest.js';
import { band, mist, puff as foam } from './slalomseafoam.js';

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
  const im = A.s.shelf, E = im && W.op.shelf != null ? loose(S, R) : []; if (E.length) { const k = im.im.width / im.w, key = E.map(([b]) => b.c + b.r * 20).join(); out.push({ id: 'shelf', at: [im.x, SHELF + im.y, im.w, im.h], key, im: part('shelf', im, key, q => { for (const [b] of E) { b.L.forEach(([x, y], i) => q[i ? 'lineTo' : 'moveTo']((x - im.x) * k, (y - SHELF - im.y) * k)); q.closePath(); } }) }); }
  return out;
}
export const gulfOpen = S => { const W = S.world; if (!W.op) return null; const e = W.op[GULF] == null ? 0 : ss(broken(S, GULF)); return e < 1 ? { at: [50, 864, 9, 19], left: e } : null; };
const SUNNY = [[76, 104], [70, 99], [68, 99], [77, 96], [66, 92], [70, 80]];
function fell(g, s, i, e, from, to, sx, sy, u) {
  if (!s || !s.im || !s.im.width) return; const C = s.im.height / 2, U = 8, big = i === GULF, L = [];
  const N = big ? 26 : 34, J = big ? 4 : 2; for (let k = 0; k < N; k++) for (let j = -J; j <= J; j++) { const id = k * 7.3 + j * 3.1 + i, x = lerp(from, to, (k + 0.5) / N) + rag(id, 1.6), B = bed(i, clamp(x, 0, 100)); if (B.h < 1.5) continue; const q = (e - (k + 0.5) / N - 0.05 * hash(id)) / 0.5; if (q < 0 || q > 2.2) continue; L.push([B.y + j * B.h * (big ? 0.2 : 0.3), x, q, id, B.h]); }
  L.sort((p, q) => p[0] - q[0]);
  keep(() => { g.save(); smooth(g);
    for (const [y, x, q, id, h] of L) if (q > 0.62 && hash(id * 6.7) < 0.55) { const o = (q - 0.62) / 1.2; if (o < 1) foam(g, Math.floor(id * 3) % 3 + 3, sx(x), sy(y + (big ? 9 : 2)), (1.4 + 2.6 * hash(id * 2.3)) * (0.5 + 1.3 * o) * u, id, 0.65 * (1 - o) ** 2.2); }
    for (const [y, x, q, id, h] of L) if (q < 1) { const r = (big ? 0.24 + 0.34 * hash(id * 1.3) : clamp(h / 6.5, 0.6, 1.25) * (0.4 + 0.85 * hash(id * 1.3) ** 1.5)) * (1 - 0.35 * q), lit = x > SUNNY[i][0] && x < SUNNY[i][1] ? 0 : 1, c = Math.floor(hash(id * 4.1) * 6), w = U * r * u; g.save(); g.globalAlpha = 1 - ss((q - 0.6) / 0.4); g.translate(sx(x), sy(y + (big ? 10 + rag(id * 3, 2) : 3) * q * q)); g.rotate(rag(id * 2, 0.9) * q); g.drawImage(s.im, c * C, lit * C, C, C, -w / 2, -w / 2, w, w); g.restore(); }
    for (let k = 0; k < 26; k++) { const f = (k + 0.5) / 26, x = lerp(from, to, f) + rag(k * 3.3, 2), B = bed(i, clamp(x, 0, 100)), o = (e - f - 0.04) / (0.8 + 0.4 * hash(k * 2.7)); if (B.h < 1.5 || o <= 0 || o >= 1) continue; mist(g, k, sx(x + rag(k * 1.9, 3) * o), sy(B.y + rag(k * 5.7, 0.6 * B.h) - 6 * o * (1.4 - o)), (2.4 + 3 * hash(k * 7.7)) * (0.7 + 0.9 * o) * u, 0.62 * (1 - o) * ss(o * 7)); }
    g.restore(); }, null, []);
}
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
    if (e < 2.2) fell(g, A.s.chunk, i, e, from, to, sx, sy, u);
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
    for (let i = 0; i < 74; i++) {
      const h = hash(i * 3.3), h2 = hash(i * 7.1), n = h + t * (0.55 + 0.4 * h2), q = n % 1, k = hash(i * 1.9 + Math.floor(n) * 0.7), y = lerp(y0, y1, h2) + 1.1 * Math.sin(q * 8 + i) * (0.4 + k), x = lerp(42.4, 57.6, q), r = (0.8 + 1.7 * k) * (0.75 + 0.5 * q), a = Math.sin(Math.PI * q) * open; if (a < 0.03) continue;
      g.save(); g.translate(sx(x), sy(y)); g.scale(1.35, 0.62); foam(g, i, 0, 0, r * u, i + q * 1.4, a * (0.35 + 0.55 * h)); g.restore();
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
const COLS = 9, ROWS = 4, X0 = 21, WD = 58.2 / COLS, shoreAt = x => { const L = LAYOUT.sea0, q = clamp(x / 4, 0, L.length - 1.001), i = Math.floor(q); return lerp(L[i], L[i + 1], q - i); };
const corner = (c, r) => { const x = X0 + c * WD + rag(c * 5.3 + r * 2.9, c > 0 && c < COLS ? 2.1 : 1), y0 = SHELF - 10 + rag(c * 3.1, 3.6), y1 = shoreAt(x) + 1.2; return [x, r === 0 ? y0 : r === ROWS ? y1 : lerp(y0, y1, r / ROWS) + rag(c * 3.7 + r * 8.1, 3.8)]; };
function side(L, [x0, y0], [x1, y1]) {
  const n = 9, f = x0 + y0 * 1.7 > x1 + y1 * 1.7, id = (x0 + x1) * 3.1 + (y0 + y1) * 1.3, d = Math.hypot(x1 - x0, y1 - y0); for (let i = 0; i < n; i++) { const q = i / n, j = f ? n - i : i, e = i ? (1.1 * Math.sin(Math.PI * q) * Math.sin(id * 3.1 + (f ? 1 - q : q) * 5.2) + rag(id + j * 7.7, 0.32)) * (f ? -1 : 1) : 0; L.push([x0 + (x1 - x0) * q - (y1 - y0) / d * e, y0 + (y1 - y0) * q + (x1 - x0) / d * e]); }
}
let BITS = null;
const bits = () => BITS || (BITS = [].concat(...Array.from({ length: ROWS }, (_, r) => Array.from({ length: COLS }, (_, c) => { const L = [], P = [corner(c, r), corner(c + 1, r), corner(c + 1, r + 1), corner(c, r + 1)]; P.forEach((p, i) => side(L, p, P[(i + 1) % 4])); const x = (P[0][0] + P[1][0] + P[2][0] + P[3][0]) / 4, y = (P[0][1] + P[1][1] + P[2][1] + P[3][1]) / 4; return { c, r, x, y, L }; }))));
const LASTS = 1.25;
function loose(S, R) {
  const W = S.world, t = S.time - W.op.shelf, past = R.past || (R.past = {});
  const id = b => b.c + b.r * 20, mid = (COLS - 1) / 2, q = b => { const own = Math.abs(b.x - R.x) < 8; if (own && past[id(b)] == null) { if (R.y < b.y + 11) return 0; past[id(b)] = S.time; } return (own || past[id(b)] != null ? S.time - past[id(b)] - 0.12 * hash(id(b)) : t - 0.2 * (ROWS - 1 - b.r) - 0.09 * (mid - Math.abs(b.c - mid)) - 0.22 * hash(b.c * 3 + b.r * 7)) / LASTS; };
  return bits().map(b => [b, q(b)]).filter(z => z[1] > 0);
}
function shelf(g, S, R, A, sx0, sy0, u0, top, bottom) {
  const W = S.world, im = A.s.shelf; if (W.op.shelf == null || !im || bottom < SHELF - 30 || top > 1070) return; const E = loose(S, R); if (!E.length) return; let [sx, sy, u] = [sx0, sy0, u0];
  if (!isUp()) { g.save(); g.beginPath(); for (const [b] of E) { b.L.forEach(([x, y], i) => (i ? g.lineTo(sx(x), sy(y)) : g.moveTo(sx(x), sy(y)))); g.closePath(); } g.clip(); at(g, sx(0), sy(SHELF), () => spr(g, im, u)); g.restore(); }
  const C = A.s.chunk, t = R.now; smooth(g);
  if (C && C.im && C.im.width) for (const [b, e] of E) for (let i = 0; i < 2; i++) {
    const id = b.c * 7.1 + b.r * 3.3 + i * 11.7, o = ss((e - 0.7) / 0.4), m = 0.7 + 1.5 * hash(id) ** 2, N = C.im.height / 2, [X, Y, U] = lying(WATER, sx0, sy0, u0), x = b.x + rag(id * 1.3, 3.4), y = b.y + 9 + rag(id * 2.1, 4.5) + 2.2 * Math.max(0, e - 0.7), w = 2.2 * m * U; if (o <= 0 || hash(id * 4.3) < 0.35 || y < shelfTop(x) + 5) continue;
    g.save(); g.translate(X(x), Y(y + 0.25 * Math.sin(t * 1.7 + id))); foam(g, i, 0, 0.3 * U, 1.1 * m * U, id, 0.5 * o); g.rotate(rag(id * 5.1, 1.2) + 0.08 * Math.sin(t * 1.3 + id)); g.globalAlpha = o; g.drawImage(C.im, Math.floor(hash(id * 6.1) * 6) * N, 0, N, N, -w / 2, -w / 2, w, w); g.restore();
  }
  for (const [b, e] of E) {
    if (e >= 1) continue; [sx, sy, u] = lying(WATER * ss(e * 1.5), sx0, sy0, u0); const s = 1 - 0.1 * e, flat = 1 - 0.3 * ss(e / 0.5) + 0.2 * ss((e - 0.5) / 0.4), down = 9 * e * e, under = ss((e - 0.3) / 0.36), turn = rag(b.c * 3.7 + b.r * 1.9, 0.34) * ss(e / 0.8), ox = rag(b.c * 2.3 + b.r * 7.7, 1.6) * e, [cx, cy] = [sx(b.x + ox), sy(b.y + down)];
    const c = Math.cos(turn), n_ = Math.sin(turn), lie = (x, y) => { const a = (x - b.x) * s * u, d = (y - b.y) * s * flat * u; return [cx + a * c - d * n_, cy + a * n_ + d * c]; }, P = b.L.map(([x, y]) => lie(x, y)), path = dy => { g.beginPath(); for (const [x, y] of P) g.lineTo(x, y + dy * u); g.closePath(); };
    g.save(); g.globalAlpha = 1 - ss((e - 0.66) / 0.3);
    keep(() => { path(2.6 * ss(e * 4) * (1 - under)); g.fillStyle = '#6d8bd0'; g.fill(); path(1.2 * ss(e * 4) * (1 - under)); g.fillStyle = '#a3b8ea'; g.fill(); }, null, []);
    path(0); g.clip(); g.save(); g.translate(cx, cy); g.rotate(turn); g.scale(s, s * flat); g.translate(-sx(b.x), -sy(b.y)); strips(g, A, b.y - 13, b.y + 13, sx, sy, u); g.restore();
    if (under > 0.01) keep(() => { let t0 = 1e9, t1 = -1e9; for (const [, y] of P) { t0 = Math.min(t0, y); t1 = Math.max(t1, y); } const G = g.createLinearGradient(0, t1, 0, t0), k = Math.min(0.99, 1.15 * under), a = Math.min(1, 2.4 * under); G.addColorStop(0, `rgba(19,92,108,${a})`); G.addColorStop(0.55 * k, `rgba(24,116,128,${0.97 * a})`); G.addColorStop(k, `rgba(64,176,180,${0.82 * a})`); G.addColorStop(Math.min(1, k + 0.05), `rgba(214,244,242,${under >= 0.86 ? 0.82 : 0})`); g.fillStyle = G; g.fillRect(cx - 12 * u, t0 - 1, 24 * u, t1 - t0 + 2); }, null, []);
    g.restore();
    keep(() => { g.save(); const n = P.length; for (let i = 0; i < n; i++) { const id = i * 3.7 + b.c * 5 + b.r * 11, o = (e - 0.2 - 0.34 * hash(id)) / 0.6; if (o <= 0 || o >= 1 || (i % 3 && hash(id * 2.9) < 0.4)) continue; const [px, py] = P[i]; if (py < cy - 0.5 * u) continue; foam(g, i, px, py + 0.8 * u, (0.9 + 1.7 * hash(id * 1.7)) * (0.5 + o) * u, id, 0.85 * (1 - o)); if (i % 3 === 0) mist(g, i, px, py - 5 * o * (1.5 - o) * u, (1.6 + 2.6 * hash(id * 2.3)) * (0.5 + o) * u, 0.55 * (1 - o)); } g.restore(); }, null, []);
  }
}
const shelfTop = x => SHELF - 10 + rag(Math.round((x - X0) / WD) * 3.1, 3.6);

const TAU = 6.283;
function glints(g, S, R, sx, sy, u) {
  const C = tapCue(S); if (!C || C.k <= 0.02) return;
  const t = R.now;
  [sx, sy, u] = lying(C.kind === 'stream' || C.kind === 'shore' ? 0 : C.kind === 'slip' ? level(LIP) : C.kind === 'bar' || C.kind === 'wave' ? WATER : WATER + FLOE, sx, sy, u);
  if (C.kind === 'slip') return edge(g, 50, () => LIP - 2, C.k, C.now, t, sx, sy, u, 7, C.now);
  if (C.kind === 'wave') return along(g, S, C, R, t, sx, sy, u);
  if (C.kind === 'bar') return edge(g, R.x + (S.world.vx || 0) * 0.2, x => C.y - 8.5 + 0.8 * Math.sin(x * 0.4), C.k, C.now, t, sx, sy, u, 17, C.now);
  const at_ = x => (C.kind === 'stream' ? (B => B.y - B.h - 1.2)(bed(C.i, x)) : C.kind === 'shore' ? LAYOUT.lip - 2 : (F => F[1] + F[3] * Math.sqrt(Math.max(0.05, 0.92 - ((x - F[0]) / F[2]) ** 2)) - 2)(LAYOUT.floes[C.i]));
  edge(g, C.i === GULF && C.kind === 'stream' ? 50 : R.x + (S.vx || 0) * 0.15, at_, C.k, C.now, t, sx, sy, u, C.i === GULF && C.kind === 'stream' ? 7 : 11, C.now);
}
const LIGHT = new Map(); resting(() => LIGHT.clear());
export const glow = pale => {
  if (LIGHT.has(pale) || typeof document === 'undefined') return LIGHT.get(pale); const c = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }), [a, b] = pale ? ['216,236,250', '190,224,246'] : ['255,206,110', '255,192,92'];
  keep(() => { const q = c.getContext('2d'), G = q.createRadialGradient(32, 32, 0, 32, 32, 32); G.addColorStop(0, `rgba(${a},1)`); G.addColorStop(0.5, `rgba(${b},.4)`); G.addColorStop(1, `rgba(${b},0)`); q.fillStyle = G; q.fillRect(0, 0, 64, 64); }, null, []); LIGHT.set(pale, c); return c;
};
function sparks(g, n, at, k, now, t, u, gold, across = 1) {
  const G = glow(!gold), m = G ? Math.ceil(n / 5) : 0, beat = now ? 0.8 + 0.2 * Math.sin(t * 9) : 1; g.save(); g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < m; i++) { const q = (i + 0.5) / m, [x, y] = at(q, 0), w = Math.sin(Math.PI * q) ** 0.7, r = (now ? 4.4 : 3) * u; g.globalAlpha = clamp(k * w * (now ? 1 : 0.42) * beat, 0, 1); g.drawImage(G, x - r * (across ? 1.6 : 0.8), y - r * (across ? 0.72 : 1.7), 2 * r * (across ? 1.6 : 0.8), 2 * r * (across ? 0.72 : 1.7)); }
  for (let i = 0; i < n * 1.5; i++) {
    const h = hash(i * 3.7), h2 = hash(i * 1.9 + 4), q = (i + 0.5) / (n * 1.5), tw = Math.sin(t * (4 + 5 * h) + h2 * TAU); if (tw < -0.35) continue; const on = ss((tw + 0.35) / 0.7), [x, y] = at(q, (h2 - 0.5) * 2), w = Math.sin(Math.PI * q) ** 0.7, l = (1 + 1.7 * h * h) * (now ? 1.3 : 1) * (0.5 + 0.5 * on) * u, z = 0.62 * (0.7 + 0.6 * h2) * (now ? 1.3 : 1) * u;
    g.globalAlpha = clamp(k * w * on * (now ? 1 : 0.7), 0, 1); g.fillStyle = gold ? (h > 0.45 ? '#fff3cd' : '#ffd070') : (h > 0.45 ? '#ffffff' : '#d6ecfa'); g.beginPath(); g.moveTo(x - l, y); g.quadraticCurveTo(x, y - z, x + l, y); g.quadraticCurveTo(x, y + z, x - l, y); g.fill();
  }
  g.restore();
}
function edge(g, x0, y, k, now, t, sx, sy, u, wd = 11, gold = true) {
  keep(() => sparks(g, Math.round(wd * 3.1), (q, o) => { const x = x0 + (q - 0.5) * 2 * wd; return [sx(x), sy(y(x) + o * 0.9)]; }, k, now, t, u, gold), null, []);
}
export function moreSea(g, S, R, A, sx, sy, u, top, bottom) {
  swells(g, S, R, sx, sy, u, top, bottom);
}
function swells(g, S, R, sx, sy, u, top, bottom) {
  const W = S.world, t = R.now;
  CRESTS.forEach((b, k) => {
    if (b < top - 20 || b > bottom + 20 ) return; const y = x => crestY(k, clamp(x, -20, 120), S);
    keep(() => {
      g.save(); g.lineCap = 'round'; smooth(g); const drift = t * 1.1 + k * 23; g.save(); g.translate(sx(-drift) - sx(0), 0); band(g, 'swell', -36 + drift, 136 + drift, x => y(x - drift), x => ss((y(x - drift) - shoreAt(clamp(x - drift, 0, 100)) - 5) / 42), sx, sy, u, b < 1130 ? 2 : 4); g.restore();
      g.restore();
    }, null, []);
    if (W.st === 'sea' && !(W.fl >= 0)) { const d = y(W.x) - W.y, gone = W.crest > k; if (!gone && d > -8 && d < 64) edge(g, W.x + W.vx * Math.max(0, d) / Math.max(30, W.v), y, clamp(1.25 - d / 60, 0.2, 1), d < 27, t, sx, sy, u); }
  });
}
function along(g, S, C, R, t, sx, sy, u) {
  const own = S.world.boat.i, off = C.x - trackX(R.y, own); keep(() => sparks(g, 44, (q, o) => { const y = R.y - 9 + 30 * q; return [sx(trackX(y, own) + off + o * 0.9), sy(y)]; }, C.k, C.now, t, u, true, 0), null, []);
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
  else if (k === 'crack') snd(() => { play('ice', { gain: 0.6, rate: 0.8 + 0.07 * a }); play('snowfall', { gain: 0.8, delay: 0.12 }); play('splash1', { gain: 0.35, rate: 0.8, delay: 0.4 }); });
  else if (k === 'ford') { spray(R, a, b, 44, 20, 10, 0.9); ring(R, a, b, 9, 1.2); snd(() => { play('splash1', { gain: 0.85, rate: 0.9 }); play('slush', { gain: 0.5, rate: 0.8 }); }); }
  else if (k === 'splash') { spray(R, a, b + 1, 9, 13, 5, 0.5); snd(() => play('slush', { gain: 0.22, rate: 1.2 })); }
  else if (k === 'shelf') snd(() => { play('ice', { gain: 1, rate: 0.6 }); play('snowfall', { gain: 1, rate: 0.7, delay: 0.1 }); play('swash', { gain: 0.8, rate: 0.7, delay: 0.5 }); });
  else if (k === 'over') snd(() => { note(d + 1, 0.5); note(d + 3, 0.36, 0.09); });
  else if (k === 'bump') { R.knock = R.t; (R.hits = R.hits || {})[a] = [R.t, b]; spray(R, b, c, 60, 34, 14, 0.9); spray(R, b, c - 4, 34, 16, 22, 1); ring(R, b, c, 13, 1.5); snd(() => { play('thud2', { gain: 1, rate: 0.85 }); play('ice', { gain: 1, rate: 0.7 }); play('ice', { gain: 0.6, rate: 1.05, delay: 0.09 }); play('splash1', { gain: 0.7, delay: 0.06 }); }); }
  else if (k === 'panhop') { spray(R, a, b, 30, 18, 8, 0.8); snd(() => { play('bark', { gain: 0.7 }); play('splash1', { gain: 0.5 }); }); }
  else if (k === 'bell') snd(() => { for (const [i, q] of [1, 1, 1].entries()) { chime(0, { vel: 0.95, after: i * 0.62 }) || play('medal', { gain: 0.75, rate: 0.5 * q, delay: i * 0.62, lp: 7000 }); play('cowbell', { gain: 0.18, rate: 0.5, delay: i * 0.62 }); } play('cheer', { gain: 0.7, delay: 0.3 }); });
}
