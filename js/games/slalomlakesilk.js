import { CELLS, at, frame, tint } from './slalomlakekite.js';

export const NS = CELLS * 2 + 1, NC = 7;
const N = NS * NC, id = (i, j) => i * NC + j, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const NR = 11, RIB = 2.1;
const FORM = { a: 0, e: 0.3, roll: 0, long: 54, open: 1 };
export function shapeOf(K, x, y, z, out = new Float32Array(N * 3)) { const F = frame(K); for (let i = 0, o = 0; i < NS; i++) for (let j = 0; j < NC; j++, o += 3) { const p = at(F, K, i / (NS - 1) * 2 - 1, j / (NC - 1)); out[o] = x + p[0]; out[o + 1] = y + p[1]; out[o + 2] = z + p[2]; } return out; }
const THREADS = (() => {
  const P = shapeOf(FORM, 0, 0, 0), L = [], tie = (a, b, k, only = 0) => { const d = Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2]); L.push([a, b, d, k, only]); };
  for (let i = 0; i < NS; i++) for (let j = 0; j < NC; j++) { if (i < NS - 1) tie(id(i, j), id(i + 1, j), 1); if (j < NC - 1) tie(id(i, j), id(i, j + 1), 1); if (i < NS - 1 && j < NC - 1) { tie(id(i, j), id(i + 1, j + 1), 0.35); tie(id(i + 1, j), id(i, j + 1), 0.35); } if (i < NS - 2) tie(id(i, j), id(i + 2, j), 0.06, 1); if (j < NC - 2) tie(id(i, j), id(i, j + 2), 0.10, 1); }
  return L;
})();
const LINES = (() => { const P = shapeOf(FORM, 0, 0, 0), L = []; for (let i = 0; i < NS; i++) for (const j of [1, NC - 1]) { const o = id(i, j) * 3; L.push([id(i, j), Math.hypot(P[o], P[o + 1], P[o + 2]) + (j > 1 ? 1.2 : 0.1)]); } return L; })();

let LAID = null;
export class Silk {
  constructor() { this.p = new Float32Array(N * 3); this.q = new Float32Array(N * 3); this.n = new Float32Array(N * 3); this.to = new Float32Array(N * 3); this.r = new Float32Array(2 * NR * 3); this.s = new Float32Array(2 * NR * 3); this.t = 0; }
  spread(x, y) {
    if (LAID) { for (const k of ['p', 'q', 'r', 's']) this[k].set(LAID[k]); this.h = 1 / 90; return this; }
    for (let i = 0, o = 0; i < NS; i++) for (let j = 0; j < NC; j++, o += 3) { const s = i / (NS - 1) * 2 - 1, c = j / (NC - 1), w = 10.5 * (1 - 0.62 * s * s), h = hash(i * 3.1 + j * 7.7); this.p[o] = x + s * 17.5 + 0.7 * Math.sin(i * 1.3) * (0.4 + c); this.p[o + 1] = y + (0.5 - c) * w * 0.86 + 1.6 * s * s + 0.6 * Math.sin(i * 0.9 + 1); this.p[o + 2] = 1.2 + 1.5 * h + 0.9 * Math.sin(i * 1.57); }
    for (let e = 0; e < 2; e++) for (let m = 0; m < NR; m++) { const o = (e * NR + m) * 3, d = e ? 1 : -1; this.r[o] = x + d * (17.5 + 0.9 * m * (e ? 1 : 0.8)) + 1.2 * Math.sin(m * 0.9 + e); this.r[o + 1] = y - 1 - m * (e ? 0.9 : 1.35) + 0.8 * Math.sin(m * 1.1 + 2 * e); this.r[o + 2] = 0.15; }
    this.s.set(this.r); this.q.set(this.p); for (let k = 0; k < 150; k++) this.step(1 / 90, { wind: [0, 6, 0], pin: 1, damp: 0.90 }); this.q.set(this.p); LAID = { p: this.p.slice(), q: this.q.slice(), r: this.r.slice(), s: this.s.slice() }; return this;
  }
  middle() { let x = 0; for (let i = 0; i < N; i++) x += this.p[i * 3]; return x / N; }
  shift(x, y) { for (const [q, n] of [[this.p, N], [this.q, N], [this.r, 2 * NR], [this.s, 2 * NR]]) for (let i = 0; i < n; i++) { q[i * 3] += x; q[i * 3 + 1] += y; } return this; }
  take(now, before, dt, tails = null) { this.p.set(now); if (tails) { this.r.set(tails); this.s.set(tails); } for (let o = 0; o < N * 3; o++) this.q[o] = now[o] - (now[o] - before[o]) * (this.h || 1 / 120) / dt; return this; }
  normals() {
    const { p, n } = this; for (let i = 0; i < NS; i++) for (let j = 0; j < NC; j++) { const a = id(Math.max(0, i - 1), j) * 3, b = id(Math.min(NS - 1, i + 1), j) * 3, c = id(i, Math.max(0, j - 1)) * 3, d = id(i, Math.min(NC - 1, j + 1)) * 3, ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[d] - p[c], vy = p[d + 1] - p[c + 1], vz = p[d + 2] - p[c + 2], o = id(i, j) * 3, X = uy * vz - uz * vy, Y = uz * vx - ux * vz, Z = ux * vy - uy * vx, l = Math.hypot(X, Y, Z) || 1; n[o] = X / l; n[o + 1] = Y / l; n[o + 2] = Z / l; }
    return n;
  }
  step(h, { wind = [0, 0, 0], hand = null, reel = 0, pull = null, pin = 0, damp = 0.995, weight = 34, catches = 2.2, floor = 0 } = {}) {
    const { p, q } = this, n = this.normals(); this.h = h; this.t += h;
    for (let i = 0; i < NS; i++) for (let j = 0; j < NC; j++) {
      const o = id(i, j) * 3, vx = (p[o] - q[o]) / h, vy = (p[o + 1] - q[o + 1]) / h, vz = (p[o + 2] - q[o + 2]) / h, low = 0.22 + 0.78 * clamp((p[o + 2] - floor) / 6, 0, 1), gust = 1 + 0.35 * Math.sin(this.t * 9 + i * 0.8 + j) * Math.sin(this.t * 5.3 - i * 0.37), rx = wind[0] * low * gust - vx, ry = wind[1] * low * gust - vy, rz = wind[2] * low - vz, f = (n[o] * rx + n[o + 1] * ry + n[o + 2] * rz) * catches;
      const ax = f * n[o] + 0.35 * rx, ay = f * n[o + 1] + 0.35 * ry, az = f * n[o + 2] + 0.35 * rz - weight, mx = (p[o] - q[o]) * damp + ax * h * h, my = (p[o + 1] - q[o + 1]) * damp + ay * h * h, mz = (p[o + 2] - q[o + 2]) * damp + az * h * h, l = Math.hypot(mx, my, mz), k = l > 2.2 ? 2.2 / l : 1;
      q[o] = p[o]; q[o + 1] = p[o + 1]; q[o + 2] = p[o + 2]; if (pin && j === NC - 1) { p[o + 2] = Math.max(floor + 0.12, p[o + 2] + Math.min(0, mz * k)); continue; } p[o] += mx * k; p[o + 1] += my * k; p[o + 2] += mz * k;
    }
    for (let r = 0; r < 7; r++) {
      for (const [a, b, d, k, only] of THREADS) { const A = a * 3, B = b * 3, x = p[B] - p[A], y = p[B + 1] - p[A + 1], z = p[B + 2] - p[A + 2], l = Math.sqrt(x * x + y * y + z * z) || 1e-6; if (only && l > d) continue; const e = (l - d) / l * 0.5 * k; p[A] += x * e; p[A + 1] += y * e; p[A + 2] += z * e; p[B] -= x * e; p[B + 1] -= y * e; p[B + 2] -= z * e; }
      if (hand) for (const [a, d] of LINES) { const A = a * 3, x = p[A] - hand[0], y = p[A + 1] - hand[1], z = p[A + 2] - hand[2], l = Math.sqrt(x * x + y * y + z * z), m = d - reel; if (l > m) { const e = (m - l) / l * 0.6; p[A] += x * e; p[A + 1] += y * e; p[A + 2] += z * e; } }
      for (let o = 0; o < N * 3; o += 3) if (p[o + 2] < floor + 0.12) p[o + 2] = floor + 0.12;
    }
    if (pull) for (let i = 0; i < NS; i++) for (let j = 0; j < NC; j++) { const k = pull(i, j), o = id(i, j) * 3; if (k > 0) { p[o] += (this.to[o] - p[o]) * k; p[o + 1] += (this.to[o + 1] - p[o + 1]) * k; p[o + 2] += (this.to[o + 2] - p[o + 2]) * k; } }
    for (let o = 0; o < N * 3; o += 3) if (p[o + 2] < floor + 0.2) { q[o] += (p[o] - q[o]) * 0.5; q[o + 1] += (p[o + 1] - q[o + 1]) * 0.5; }
  }
  trail(h, wind, floor = 0) {
    const { p, r, s } = this; for (let e = 0; e < 2; e++) {
      const o0 = e * NR * 3, a = id(e ? NS - 1 : 0, NC - 1) * 3; r[o0] = p[a]; r[o0 + 1] = p[a + 1]; r[o0 + 2] = p[a + 2];
      for (let m = 1; m < NR; m++) { const o = o0 + m * 3, low = 0.25 + 0.75 * clamp((r[o + 2] - floor) / 6, 0, 1), on = r[o + 2] < floor + 0.16 ? 0.55 : 0.985; for (let c = 0; c < 3; c++) { const v = (r[o + c] - s[o + c]) / h, w = wind[c] * low + (c === 0 ? 9 * Math.sin(this.t * 7 - m * 0.9 + e * 2) * low : 0), n = r[o + c]; r[o + c] = n + clamp((n - s[o + c]) * on + (3.4 * (w - v) * (on < 0.9 ? 0.15 : 1) - (c === 2 ? 26 : 0)) * h * h, -2.2, 2.2); s[o + c] = n; } if (r[o + 2] < floor + 0.12) r[o + 2] = floor + 0.12; }
      for (let k = 0; k < 4; k++) for (let m = 1; m < NR; m++) { const o = o0 + m * 3, x = r[o] - r[o - 3], y = r[o + 1] - r[o - 2], z = r[o + 2] - r[o - 1], l = Math.hypot(x, y, z) || 1e-6, d = (l - RIB) / l; if (m === 1) { r[o] -= x * d; r[o + 1] -= y * d; r[o + 2] -= z * d; } else { r[o] -= x * d * 0.6; r[o + 1] -= y * d * 0.6; r[o + 2] -= z * d * 0.6; r[o - 3] += x * d * 0.4; r[o - 2] += y * d * 0.4; r[o - 1] += z * d * 0.4; } }
    }
  }
  high(floor = 0) { let m = 0; for (let o = 2; o < N * 3; o += 3) m = Math.max(m, this.p[o]); return m - floor; }
}

const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;
export const UP = { fill: [0.40, 0.30, 0.55], over: 1.9 };
export const riseOf = t => ({ e: 0.14 + 0.24 * ss((t - 0.18) / 0.55) + 0.70 * ss((t - 0.85) / 0.85), roll: 0.26 * Math.sin((t - 0.8) * 4.6) * ss((t - 0.8) / 0.4) * Math.exp(-Math.max(0, t - 1.5) * 2.2) });
export function rise(silk, t, h, x, y, z, a0 = 0) {
  if (t < 0) { const puff = 0.5 + 0.5 * Math.sin(silk.t * 1.9) * Math.sin(silk.t * 0.83 + 1); silk.step(h, { wind: [2 * Math.sin(silk.t), 9 + 16 * puff * (1 + 0.8 * ss((t + 0.8) / 0.8)), 4 * puff], pin: 1, damp: 0.985 }); silk.trail(h, [0, 14 + 10 * puff, 0]); return; }
  const K = { a: a0, long: 54, open: 1, ...riseOf(t) }, [a, b, c] = UP.fill, full = s => ss((t - a - b * s) / c); shapeOf(K, x, y, z, silk.to);
  const up = 200 * ss(t / 0.2) * (1 - ss((t - 0.5) / 0.3)); if (up > 0) for (let i = 0; i < NS; i++) { const s = Math.abs(i / (NS - 1) * 2 - 1), k = Math.max(0, 1 - s * 0.85) * up * h * h; for (let j = 0; j < 3; j++) silk.p[id(i, j) * 3 + 2] += k * (1 - j * 0.35); }
  silk.step(h, { wind: [6 * Math.sin(t * 11), 40 * ss(t / 0.4), 10 * ss(t / 0.5)], hand: t > 0.04 ? [x, y, z] : null, reel: 2.4 * ss(t / 0.4) * (1 - ss((t - 0.6) / 0.6)), pin: t < 0.22 ? 1 : 0, damp: 0.99, pull: t > a ? i => 0.17 * full(Math.abs(i / (NS - 1) * 2 - 1)) ** 1.5 : null }); silk.trail(h, [0, 60, 6]);
}
export const DOWN = { sink: 1.75, spill: [0.5, 0.75, 0.5], still: 3.6 };
export const fallOf = (t, K) => { const q = clamp(t / DOWN.sink, 0, 1); return { a: K.a + 0.10 * Math.sin(t * 2.4), long: K.long - 4 * ss(q), open: 1 - 0.22 * ss(q), e: lerp(K.e, 0.13, q * q * (1.6 - 0.6 * q)), roll: K.roll * (1 - ss(t / 0.4)) + 0.42 * Math.sin(t * 4.1) * ss(t / 0.3) * (1 - 0.5 * q) }; };
export function fall(silk, t, h, x, y, z, K) {
  const F = fallOf(t, K), [a, b, c] = DOWN.spill, left = s => 1 - ss((t - a - b * (1 - s)) / c); shapeOf(F, x, y, z, silk.to);
  const blow = 26 * (1 - ss(t / 2.2)) + 5; silk.step(h, { wind: [3 * Math.sin(t * 3), blow, 3], hand: t < 1.5 ? [x, y, z] : null, damp: 0.99, catches: 2.6, pull: t < a + b + c ? i => 0.12 * left(Math.abs(i / (NS - 1) * 2 - 1)) ** 2 : null }); silk.trail(h, [0, blow * 1.2, 2]);
}

const SUN = [-0.62, -0.38, 0.68];
const G2 = 2;
const mid = (a, b, c, d, t) => { const t2 = t * t, t3 = t2 * t; return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3); };
const NI = (NS - 1) * G2 + 1, NJ = (NC - 1) * G2 + 1, FINE = new Float32Array(NI * NJ * 3), HALF = new Float32Array(NI * NC * 3), SX = new Float32Array(NI * NJ), SY = new Float32Array(NI * NJ);
export function drawSilk(g, silk, X, k, lit = 0, shadow = null, alpha = 1) {
  const p = silk.p, H = HALF, F = FINE;
  for (let i = 0; i < NI; i++) { const a = Math.min(NS - 2, Math.floor(i / G2)), t = i / G2 - a, i0 = Math.max(0, a - 1), i3 = Math.min(NS - 1, a + 2); for (let j = 0; j < NC; j++) for (let c = 0; c < 3; c++) H[(i * NC + j) * 3 + c] = mid(p[id(i0, j) * 3 + c], p[id(a, j) * 3 + c], p[id(a + 1, j) * 3 + c], p[id(i3, j) * 3 + c], t); }
  for (let i = 0; i < NI; i++) for (let j = 0; j < NJ; j++) { const a = Math.min(NC - 2, Math.floor(j / G2)), t = j / G2 - a, j0 = Math.max(0, a - 1), j3 = Math.min(NC - 1, a + 2), o = i * NJ + j; for (let c = 0; c < 3; c++) F[o * 3 + c] = mid(H[(i * NC + j0) * 3 + c], H[(i * NC + a) * 3 + c], H[(i * NC + a + 1) * 3 + c], H[(i * NC + j3) * 3 + c], t); const q = X(F[o * 3], F[o * 3 + 1], F[o * 3 + 2]); SX[o] = q[0]; SY[o] = q[1]; }
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  if (shadow) { g.fillStyle = shadow; g.beginPath(); for (let i = 0; i < NI - 1; i += 2) for (let j = 0; j < NJ - 1; j += 3) { const a = i * NJ + j, b = Math.min(NI - 1, i + 2) * NJ + j, j2 = Math.min(NJ - 1, j + 3) - j; const w = (SX[b] - SX[a]) * (SY[a + j2] - SY[a]) - (SY[b] - SY[a]) * (SX[a + j2] - SX[a]) > 0, Q = [a, b, b + j2, a + j2]; if (!w) Q.reverse(); Q.forEach((v, n) => g[n ? 'lineTo' : 'moveTo'](SX[v], SY[v])); g.closePath(); } g.fill('nonzero'); g.restore(); return; }
  const Q = []; for (let i = 0; i < NI - 1; i++) for (let j = 0; j < NJ - 1; j++) { const a = (i * NJ + j) * 3, b = a + (NJ + 1) * 3; Q.push([F[a + 1] + F[b + 1] + F[a + 2] + F[b + 2], i, j]); } Q.sort((a, b) => a[0] - b[0]); g.globalAlpha = alpha; g.lineWidth = 0.09 * k;
  for (const [, i, j] of Q) {
    const a = i * NJ + j, b = a + NJ, c = b + 1, d = a + 1, ux = F[c * 3] - F[a * 3], uy = F[c * 3 + 1] - F[a * 3 + 1], uz = F[c * 3 + 2] - F[a * 3 + 2], vx = F[d * 3] - F[b * 3], vy = F[d * 3 + 1] - F[b * 3 + 1], vz = F[d * 3 + 2] - F[b * 3 + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz) || 1, dot = (nx * SUN[0] + ny * SUN[1] + nz * SUN[2]) / l, lay = Math.abs(dot);
    const s = (i + 0.5) / (NI - 1) * 2 - 1, col = tint(s, (j + 0.5) / (NJ - 1), lit, 0.6 + 0.56 * lay); g.fillStyle = g.strokeStyle = col; g.beginPath(); g.moveTo(SX[a], SY[a]); g.lineTo(SX[b], SY[b]); g.lineTo(SX[c], SY[c]); g.lineTo(SX[d], SY[d]); g.closePath(); g.fill(); g.stroke();
    if (i % (2 * G2) === 0 && i) { g.strokeStyle = 'rgba(120,24,66,.38)'; g.lineWidth = 0.13 * k; g.beginPath(); g.moveTo(SX[a], SY[a]); g.lineTo(SX[d], SY[d]); g.stroke(); g.lineWidth = 0.09 * k; }
    if (!j) { g.strokeStyle = 'rgba(150,38,84,.9)'; g.lineWidth = 0.6 * k; g.beginPath(); g.moveTo(SX[a], SY[a]); g.lineTo(SX[b], SY[b]); g.stroke(); g.lineWidth = 0.09 * k; }
  }
  g.restore();
}

export function drawTails(g, silk, X, k, alpha = 1) { g.save(); g.lineCap = g.lineJoin = 'round'; g.globalAlpha = alpha; g.strokeStyle = 'rgba(232,118,88,.9)'; g.lineWidth = 0.62 * k; for (let e = 0; e < 2; e++) { g.beginPath(); for (let m = 0; m < NR; m++) { const o = (e * NR + m) * 3; g[m ? 'lineTo' : 'moveTo'](...X(silk.r[o], silk.r[o + 1], silk.r[o + 2])); } g.stroke(); } g.restore(); }
export function drawLines(g, silk, X, k, hands, slack, alpha = 1) {
  g.save(); g.lineCap = 'round'; g.strokeStyle = 'rgba(255,246,238,.72)'; g.globalAlpha = alpha; g.lineWidth = Math.max(0.6, 0.12 * k);
  [[0, 0], [NS / 4 | 0, 0], [NS * 3 / 4 | 0, 1], [NS - 1, 1]].forEach(([i, b], n) => { const o = id(i, 1) * 3, A = hands[b], B = [silk.p[o], silk.p[o + 1], silk.p[o + 2]], w = slack * (4 + 2 * n) * (n % 2 ? 1 : -1), at = (q, d) => { const z = lerp(A[2], B[2], q); return X(lerp(A[0], B[0], q) + d, lerp(A[1], B[1], q), z * (1 - slack) + slack * 0.1); }; g.beginPath(); g.moveTo(...X(...A)); if (slack < 0.02) g.lineTo(...X(...B)); else g.bezierCurveTo(...at(0.22, w), ...at(0.72, -w * 0.7), ...X(...B)); g.stroke(); });
  g.restore();
}
