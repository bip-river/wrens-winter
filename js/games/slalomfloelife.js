import { draws } from './slalomluck.js';
import { keep } from './slalompalette.js';
import { play } from '../core/sfx.js';
import { PARTS, openBird } from './slalomeagle3.js';
import { flap } from './slalomeagle.js';
import { lateness, noChip } from './slalomheadshow.js';
import { LAYOUT as G } from './slalomfloe.js';
import { SUN } from './slalomfloesea.js';
import { bits } from './slalommeltspray.js';
import { resting } from './slalomrest.js';

const { min, max, sin, cos, atan2, floor, hypot, PI } = Math, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const snd = f => { try { f(); } catch {  } };

export const SEALS = [
  { k: 'rest', x: 13, y: 233, up: 120 },
  { k: 'rest', x: 84, y: 507, up: 135 }, { k: 'slip', x: 97, y: 519, up: 105 },
  { k: 'slip', x: 24, y: 1886, up: 105, go: 62 },
  { k: 'head', x: 33, y: 2278.8, up: 128, go: 34 },
];
const LATE = { k: 'head', x: 61, back: 7.5, at: 1.9 };
const SHEET = { slip: { row: 12, lift: 9, last: 35, fps: 30, body: [-2.9, -6] }, rest: { row: 5, lift: 9 }, head: { row: 10, lift: 9, look: [10, 21], last: 29 } };
export const BOATS = [{ n: 'boat0', x: 25, y: 2669 }, { n: 'boat1', x: 78, y: 2692 }];

const mornings = r => (!r ? SEALS : SEALS.map((q, i) => ({ ...q, up: r.near([48, 160, 105, 112, 128][i], 8), ...(i === 3 && { go: r.odds([[3, r.near(62, 8)], [3, 92], [3, undefined]]) }), ...(i === 4 && { go: r.odds([[1, 62], [1, 22]]) }) })));
const lifeOf = R => (R.life ||= { seals: SEALS.map(() => ({})), late: {}, bird: null });
function sealStep(R, q, s, off, here) {
  const t = R.t; if (s.up == null && off < q.up) s.up = t; if (s.up == null) { s.f = -1; if (q.k !== 'head') s.f = 0; return; }
  const D = SHEET[q.k], e = t - s.up; if (s.go == null && q.go != null && off < q.go && e > 0.35) s.go = t;
  if (q.k === 'slip' && s.go != null) { const f = D.lift + 1 + (t - s.go) * D.fps; s.f = f > D.last ? -1 : f; if (f > 21 && !s.splash) { s.splash = 1; if (t - s.go < 1.2) splash(R, here.x + 1.6, here.y + 2.6, here); } return; }
  if (q.k === 'head') { if (s.go != null) { const f = D.look[1] + 1 + (t - s.go) * 11; s.f = f > D.last ? -1 : f; } else s.f = e < 0.75 ? e / 0.75 * D.lift : D.look[0] + ((e - 0.75) * 5) % (D.look[1] - D.look[0] + 1); return; }
  s.f = D.lift * ss(e / 0.8) * (0.86 + 0.14 * sin(e * 1.3));
}
function splash(R, x, y, here) {
  bits(R, 46, (h, h2, j) => ({ lump: j % 4 === 0 && 1.1, x: x + (h - 0.5) * 2.6, y: y + (h2 - 0.5) * 1.6, z: here.z - 1.4, vx: (h - 0.5) * 15, vy: (h2 - 0.35) * 9, vz: 5 + 13 * h2 * (1 - Math.abs(h - 0.5)), g: 36, r: j % 4 === 0 ? 0.35 + 0.4 * h2 : 0.07 + 0.13 * h2, life: 0.4 + 0.35 * h, a: 0.9 }), 0.05);
  if (R.live) snd(() => play('plunge2', { gain: 0.26, rate: 1.15, lp: 2600, pan: clamp((x - 50) / 60, -0.7, 0.7) }));
}
export function lifeStep(S, R, surf) {
  const L = lifeOf(R); (L.all ||= mornings(draws(S, 'seals'))).forEach((q, i) => { if (q.y < R.y - 90 || q.y > R.y + 260) return; const b = SHEET[q.k].body || [0, 0]; sealStep(R, q, L.seals[i], q.y - R.y, { x: q.x, y: q.y, z: surf(q.x + b[0], q.y + b[1]) }); });
  if (S.ended && R.gone > 0) { const e = R.past - LATE.at; L.late.f = e < 0 ? -1 : e < 0.75 ? e / 0.75 * 9 : 10 + ((e - 0.75) * 5) % 12; }
  birdStep(S, R, L);
}
const shoreY = x => { const q = clamp(x + 12, 0, G.coast.length - 1.001), i = floor(q); return lerp(G.coast[i], G.coast[i + 1], q - i); };

export const FLIGHT = { from: 1112, size: 0.19, way: [[0, 107, 1088, 17], [0.9, 90, 1192, 13], [1.8, 67, 1286, 11], [2.6, 32, 1338, 12], [3.5, -10, 1378, 15], [4.3, -50, 1412, 18]] };
const onWay = t => { const P = FLIGHT.way; let i = 0; while (i < P.length - 2 && t > P[i + 1][0]) i++; const a = P[i], b = P[i + 1], h = b[0] - a[0], q = (t - a[0]) / h, m = (j, c) => { const u = P[max(0, j - 1)], v = P[min(P.length - 1, j + 1)]; return (v[c] - u[c]) / (v[0] - u[0]); }; return [1, 2, 3].map(c => (2 * q ** 3 - 3 * q * q + 1) * a[c] + (q ** 3 - 2 * q * q + q) * h * m(i, c) + (3 * q * q - 2 * q ** 3) * b[c] + (q ** 3 - q * q) * h * m(i + 1, c)); };
function birdStep(S, R, L) {
  if (L.bird == null) { if (R.y > FLIGHT.from && R.y < FLIGHT.from + 25) L.bird = { t0: R.t, ph: 1.2, amp: 0.5, roll: 0 }; else return; } const b = L.bird, t = R.t - b.t0; if (t > FLIGHT.way.at(-1)[0] || t < 0) { b.B = null; return; }
  const p = onWay(t), q = onWay(t + 0.05), o = onWay(max(0, t - 0.05)), vx = (q[0] - o[0]) / 0.1, vy = (q[1] - o[1]) / 0.1, n = onWay(t + 0.25), m = onWay(max(0, t - 0.25)), yaw = atan2(vx, vy), turn = atan2(n[0] - p[0], n[1] - p[1]) - atan2(p[0] - m[0], p[1] - m[1]), dt = R.dt;
  const work = t < 1.15 ? 1 : t > 2.9 ? 0.8 : 0; b.amp = lerp(b.amp, work ? 0.46 : 0.10, 1 - Math.exp(-dt * 5)); b.ph += dt * (work ? 13.5 : 4.2); b.roll = lerp(b.roll, t > 3.1 ? 0 : clamp(turn * 1.6, -0.55, 0.55), 1 - Math.exp(-dt * 3.4));
  b.B = flap({ x: p[0], y: p[1], h: p[2], k: FLIGHT.size, yaw, roll: b.roll, pitch: 0, amp: b.amp, ph: b.ph, dihedral: 0.10, load: 0.12, fold: 0, fan: 1.1, tail: 0, head: clamp(turn, -0.3, 0.3) });
  if (R.live) { const w = floor((b.ph - 1.2) / (2 * PI)); if (w !== b.w && work && b.amp > 0.2) { b.w = w; snd(() => play('wings', { gain: 0.11 * clamp(1.4 - hypot(p[0] - R.x, p[1] - R.y) / 140, 0, 1), rate: 1.35, lp: 3000, pan: clamp((p[0] - 50) / 60, -0.7, 0.7) })); } }
}
export const BIRD = { it: null, off: false, any: false, lost: 0, late: null };
resting(() => { const it = BIRD.it; BIRD.it = null; return it && it.gl; });
function eagle(skin) {
  if (BIRD.off || typeof document === 'undefined') return null; if (BIRD.it && BIRD.it.lost()) { BIRD.it = null; if (BIRD.lost++ > 1) BIRD.off = true; }
  if (!BIRD.it && !BIRD.off) try { const e = SUN.el * PI / 180, a = SUN.az * PI / 180; BIRD.it = openBird(skin.im, PARTS, 420, { sun: [cos(e) * cos(a), cos(e) * sin(a), sin(e) + 0.22], light: { warm: [2.7, 1.95, 1.25], sky: [0.34, 0.42, 0.66], snow: [0.62, 0.52, 0.50] }, beak: 1.7, wedge: 5.5 }); if (!BIRD.it || (!BIRD.any && noChip(BIRD.it.gl))) { BIRD.it = null; BIRD.off = true; } else BIRD.late = lateness({ least: 40 }); } catch { BIRD.it = null; BIRD.off = true; }
  return BIRD.it;
}

const frame = (g, s, row, n, i, x, y, u, k) => { const r = Math.ceil(n / row), w = s.im.width / row, h = s.im.height / r, j = clamp(Math.round(i), 0, n - 1); g.drawImage(s.im, (j % row) * w + 0.5, floor(j / row) * h + 0.5, w - 1, h - 1, x + s.x * k * u, y + s.y * k * u, s.w * k * u, s.h * k * u); };
const COUNT = { slip: 36, rest: 10, head: 30 };
export function lifeThings(S, R, A, out, sx, sy, u, top, bottom) {
  const L = lifeOf(R), put = (n, i, x, y, h, foot, down = 0) => { const s = A.s[n], p = R.see && R.see.at(x, y, h); if (!s || !p) return; p.y += down; out.push({ y: foot, real: g => keep(() => { g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; if (COUNT[n]) frame(g, s, SHEET[n].row, COUNT[n], i, sx(p.x), sy(p.y), u, p.k); else g.drawImage(s.im, sx(p.x + s.x), sy(p.y + s.y), s.w * u, s.h * u); g.restore(); }, null, []) }); };
  SEALS.forEach((q, i) => { const s = L.seals[i], b = SHEET[q.k].body; if (q.y < top - 14 || q.y > bottom + 16 || !(s.f >= 0)) return; put(q.k, s.f, q.x, q.y, q.k === 'head' ? -1.5 : b ? R.surf(q.x + b[0], q.y + b[1]) - R.surf(q.x, q.y) : 0, q.y); });
  if (L.late.f >= 0) put('head', L.late.f, LATE.x, shoreY(LATE.x) - LATE.back, -1.5, shoreY(LATE.x) - 12, R.gone);
  for (const b of BOATS) if (b.y > top - 14 && b.y < bottom + 16) put(b.n, 0, b.x, b.y, 0, b.y + 5);
}
export function lifeCasts(R, cast, top, bottom) {
  const L = lifeOf(R); SEALS.forEach((q, i) => { const s = L.seals[i], b = SHEET[q.k].body || [0, 0]; if (q.k === 'head' || q.y < top - 30 || q.y > bottom + 40 || !(s.f >= 0)) return; const z = R.surf(q.x + b[0], q.y + b[1]);
    const t = q.k === 'slip' && s.f > 10 ? (s.f - 10) / 25 : 0, d = 1.2 * ss(t / 0.22) + 14.5 * ss((t - 0.16) / 0.84) ** 1.25, a = q.k === 'slip' ? 1.12 : 2.72, c = q.k === 'slip' ? -6.6 : 0, at = v => [q.x + (c + v) * cos(a), q.y + (c + v) * sin(a)], end = min(3.8, 6.2 - d), up = s.f > 0 && s.f <= 12 ? 1.5 * ss(s.f / 9) : 0; if (end < -3.6) return;
    const mid = (min(end, 2.4) - 3.2) / 2, half = max(0.3, (min(end, 2.4) + 3.2) / 2), [x1, y1] = at(max(-3.2, min(end, 2.2)) + d); for (let i = 0; i < 9; i++) { const h = 0.2 + 0.3 * i, w = Math.sqrt(max(0.06, 1 - ((h - 1.1) / 1.6) ** 2)), [xa, ya] = at(mid - half * w + 1.2 + d), [xb, yb] = at(mid + half * w - 0.8 + d); cast(xa, ya, z + h * 0.85, xb, yb, z + h, 1.55 * w, z); } if (end > 3) { const [x2, y2] = at(4.4 + d); cast(x1, y1, z + 1.2, x2, y2, z + 1.2 + up, 0.85, z); } });
  const B = L.bird && L.bird.B; if (B && B.y > top - 60 && B.y < bottom + 60) { const k = B.k, o = (p, r, q) => cast(B.x + p[0], B.y + p[1], B.h + p[2], B.x + q[0], B.y + q[1], B.h + q[2], r, 0); for (const s of [-1, 1]) { const P = B.wing[s].P; o(P[1], 8.5 * k, P[6]); o(P[6], 7.5 * k, P[10]); o(P[10], 5 * k, P[14]); } o(B.to(0, 20, 0), 4.5 * k, B.to(0, -8, 0)); o(B.to(0, -8, 0), 7 * k, B.to(0, -18, 0)); }
}
export function lifeAir(g, S, R, A, sx, sy, u) {
  const B = lifeOf(R).bird && lifeOf(R).bird.B; if (!B || !R.see || !A.s.eagle) return; const p = R.see.at(B.x, B.y, B.h), it = eagle(A.s.eagle); if (!it) return; const m = Math.abs(g.getTransform().a), [[x, y, w, h], W, H] = it.draw(B, [1, 1, 1], u * p.k * m * 1.15); if (BIRD.late && !BIRD.any && BIRD.late(performance.now()) && it.fine > 0.5) it.fine -= 0.2;
  keep(() => { g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(it.canvas, 0, 0, W, H, sx(p.x + x * p.k), sy(p.y + y * p.k), w * p.k * u, h * p.k * u); g.restore(); }, null, []);
}
