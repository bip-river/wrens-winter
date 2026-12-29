import { seenAt } from './slalomrise.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

const N = 18, HZ = 60, LONG = 6.5, BOW = { from: 0.30, pow: 1.16 }, STAND = 0.20;
const at01 = i => i / (N - 1);
const thick = s => (1 - s) ** 0.8 + 0.07;
const BOWED = (() => {
  const lean = b => Array.from({ length: N }, (_, i) => BOW.from + (b - BOW.from) * at01(i) ** BOW.pow), high = b => { const L = lean(b); let z = 0; for (let i = 0; i < N - 1; i++) z += Math.cos((L[i] + L[i + 1]) / 2); return z / (N - 1); };
  let a = 2, b = 4; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (high(m) > 0.012) a = m; else b = m; }
  const L = lean(a); let x = 0; for (let i = 0; i < N - 1; i++) x += Math.sin((L[i] + L[i + 1]) / 2); return { lean: L, reach: x / (N - 1) };
})();
export const TALL = 1 / BOWED.reach;
const RESTS = Array.from({ length: N }, (_, i) => STAND * at01(i) ** 1.4);
const run = L => { const P = [[0, 0]]; for (let i = 0; i < N - 1; i++) { const m = (L[i] + L[i + 1]) / 2; P.push([P[i][0] + Math.sin(m) / (N - 1), P[i][1] + Math.cos(m) / (N - 1)]); } return P; };
const KIND = { big: { k: 0.21, crown: 1, air: 1 }, old: { k: 0.17, crown: 1.5, air: 1.15 }, twig: { k: 0.55, crown: 0.8, air: 0.9 } };
const WHIPS = new Map();
export function whipOf(kind, e = LONG) { let W = WHIPS.get(kind); if (!W) WHIPS.set(kind, W = whip(kind)); W.till(e); return W; }
function whip(kind) {
  const K = KIND[kind], l = 1 / (N - 1), SUB = 6, dt = 1 / HZ / SUB, n = Math.round(LONG * HZ);
  const P = run(BOWED.lean).map(p => p.slice()), O = P.map(p => p.slice()), rest = run(RESTS), w = P.map((_, i) => (i < 2 ? 0 : 1 / (0.9 * thick(at01(i)) ** 2 + K.crown * 0.16 * ss((at01(i) - 0.3) / 0.3)))), bend = P.map((_, i) => 1 / (2300 * K.k * thick(at01(i)) ** 2.4 + 60 * K.k));
  const turn = P.map((_, i) => (i < 1 || i > N - 2 ? 0 : (RESTS[i + 1] - RESTS[i - 1]) / 2)), at = new Float32Array(n * N * 2), lag = new Float32Array(n * N * 2), D = P.map(() => [0, 0, 0, 0]);
  const root = P[1].slice(), up = rest[1];
  let f = 0; const till = e => { for (const end = Math.min(n, Math.ceil(Math.max(0, e) * HZ) + 2); f < end; f++) {
    for (let i = 0; i < N; i++) { at[(f * N + i) * 2] = P[i][0]; at[(f * N + i) * 2 + 1] = P[i][1]; lag[(f * N + i) * 2] = D[i][0]; lag[(f * N + i) * 2 + 1] = D[i][1]; }
    for (let q = 0; q < SUB; q++) {
      const t = (f + q / SUB) / HZ, s = ss(t / 0.16); P[1][0] = lerp(root[0], up[0], s); P[1][1] = lerp(root[1], up[1], s); O[1][0] = P[1][0]; O[1][1] = P[1][1];
      for (let i = 2; i < N; i++) { const p = P[i], o = O[i], vx = (p[0] - o[0]) / dt, vz = (p[1] - o[1]) / dt, v = Math.hypot(vx, vz), h = Math.exp(-dt * (0.55 + K.air * (0.5 + 1.9 * ss((at01(i) - 0.3) / 0.3)) * v * w[i] * 0.16)); o[0] = p[0]; o[1] = p[1]; p[0] += vx * h * dt; p[1] += vz * h * dt; }
      for (let r = 0; r < 14; r++) {
        for (let i = 1; i < N - 1; i++) { const a = P[i - 1], b = P[i], c = P[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], d = Math.hypot(dx, dz) || 1, ca = Math.cos(turn[i]), sa = Math.sin(turn[i]), ex = c[0] - b[0] - (dx * ca + dz * sa) / d * l, ez = c[1] - b[1] - (dz * ca - dx * sa) / d * l, m = 1 / (w[i - 1] + 4 * w[i] + w[i + 1] + bend[i] / (dt * dt) / 14) ; a[0] -= ex * w[i - 1] * m; a[1] -= ez * w[i - 1] * m; b[0] += 2 * ex * w[i] * m; b[1] += 2 * ez * w[i] * m; c[0] -= ex * w[i + 1] * m; c[1] -= ez * w[i + 1] * m; }
        for (let i = 1; i < N - 1; i++) { const a = P[i], b = P[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], d = Math.hypot(dx, dz) || 1, m = (d - l) / d / (w[i] + w[i + 1]); a[0] += dx * m * w[i]; a[1] += dz * m * w[i]; b[0] -= dx * m * w[i + 1]; b[1] -= dz * m * w[i + 1]; }
      }
      for (let i = 1; i < N; i++) { const vx = (P[i][0] - O[i][0]) / dt, vz = (P[i][1] - O[i][1]) / dt, d = D[i], W2 = 210, Z = 9.5; for (const [a, v] of [[0, vx], [1, vz]]) { const want = -0.30 * v; d[a + 2] += (W2 * (want - d[a]) - Z * d[a + 2]) * dt; d[a] += d[a + 2] * dt; } }
    }
  } };
  return { n, at, lag, till };
}
export function rodAt(kind, e) { const W = whipOf(kind, e), P = []; for (let i = 0; i < N; i++) P.push(look(W.at, W.n, e, i)); return P; }
function look(T, n, e, i) { const f = clamp(e * HZ, 0, n - 1.001), a = Math.floor(f), q = f - a, j = (a * N + i) * 2, k = j + N * 2; return [T[j] + (T[k] - T[j]) * q, T[j + 1] + (T[k + 1] - T[j + 1]) * q]; }
export { N as PLACES, BOWED };

const DOTS = 14, CELL = { c00: [346,119,50,68,-1.57,-0.56], c01: [398,119,50,68,-1.57,-0.56], c02: [450,119,50,68,-1.57,-0.56], c10: [695,0,56,83,-2.29,-0.34], c11: [753,0,56,83,-2.29,-0.34], c12: [811,0,56,83,-2.29,-0.34], c20: [305,0,68,99,-2.29,-0.49], c21: [375,0,68,99,-2.29,-0.49], c22: [445,0,68,99,-2.29,-0.49], c30: [190,119,50,72,-1.86,-1.2], c31: [242,119,50,72,-1.86,-1.2], c32: [294,119,50,72,-1.86,-1.2], c40: [869,0,56,81,-1.79,-0.56], c41: [927,0,56,81,-1.79,-0.56], c42: [0,119,56,81,-1.79,-0.56], c50: [502,119,36,59,-1.14,-0.49], c51: [540,119,36,59,-1.14,-0.49], c52: [578,119,36,59,-1.14,-0.49], c60: [515,0,58,92,-1.71,-0.63], c61: [575,0,58,92,-1.71,-0.63], c62: [635,0,58,92,-1.71,-0.63], c70: [58,119,42,79,-2.14,-0.2], c71: [102,119,42,79,-2.14,-0.2], c72: [146,119,42,79,-2.14,-0.2], d0: [159,0,144,112,-5.21,-4.0], d1: [0,0,157,117,-6.14,-4.36], d2: [616,119,70,53,-2.71,-2.14], d3: [894,119,67,30,-2.71,-0.5], s0: [737,119,52,30,-1.86,-1.21], s1: [791,119,38,30,-1.36,-1.21], s2: [831,119,61,30,-2.21,-1.21], s3: [963,119,32,29,-1.21,-1.21], s4: [688,119,47,32,-1.71,-1.36], s5: [0,202,26,28,-0.93,-1.07] };
const SUN = [2.1, 0.55], TO_SUN = [-0.886, -0.232, 0.422], VIEW = [0, 0.7071, 0.7071], ON_BARK = [-0.83, 0.30, 0.47];
const PACE = { big: 1.1, old: 1.32, twig: 1 };
const PLAN = { big: { boughs: 30, sprays: 3, bough: 0.195, size: 1.0, r: 0.78, lumps: 17, lump: 1.18, drift: 0.74, foot: 1.0, marks: 60, from: 0.40 }, old: { boughs: 44, sprays: 3, bough: 0.195, size: 1.12, r: 1.02, lumps: 21, lump: 1.42, drift: 0.95, foot: 1.35, marks: 84, from: 0.36 }, twig: { boughs: 11, sprays: 2, bough: 0.235, size: 0.66, r: 0.34, lumps: 9, lump: 0.60, drift: 0.34, foot: 0.45, marks: 18, from: 0.40 } };
const TREES = new WeakMap();
export function birchOf(b) {
  let B = TREES.get(b); if (B) return B; const dx = b.x1 - b.x0, dy = b.y1 - b.y0, d = Math.hypot(dx, dy), kind = b.k === 'old' ? 'old' : d > 18 ? 'big' : 'twig', K = PLAN[kind], w = [dx / d, dy / d], sg = dx >= 0 ? 1 : -1, H = (j, q) => hash(b.i * 37.7 + j * 5.31 + q * 17.9 + 3), boughs = [], lumps = [], marks = [];
  for (let j = 0; j < K.boughs; j++) {
    const s = K.from + (0.985 - K.from) * ((j + H(j, 1)) / K.boughs) ** 0.88, a = 6.283 * (j * 0.382 + 0.25 * H(j, 2)), l = K.bough * (1.14 - s) ** 0.72 * (0.42 + 1.0 * H(j, 3)) * (0.45 + 0.55 * ss((s - K.from) / 0.16)), sprays = [];
    for (let q = 0; q < K.sprays; q++) sprays.push({ t: lerp(0.38, 1, (q + 0.6 * H(j, 10 + q)) / (K.sprays - 0.4)), v: Math.floor(H(j, 20 + q) * 7.99), k: K.size * (0.74 + 0.5 * H(j, 30 + q)) * (q === K.sprays - 1 ? 0.92 : 1), h: H(j, 40 + q), flip: H(j, 50 + q) < 0.5 ? -1 : 1, gone: H(j, 60 + q) < 0.32 ? 0.08 + 0.6 * H(j, 70 + q) : 99 });
    boughs.push({ s, a, l, side: Math.sin(a), sprays });
  }
  boughs.sort((p, q) => p.side - q.side);
  for (let j = 0; j < K.lumps; j++) { const h = H(j, 80), s = 0.13 + 0.76 * (j + 0.8 * h) / K.lumps; if (H(j, 81) < 0.12) continue; lumps.push({ s, v: [0, 1, 2, 4, 1, 2][Math.floor(H(j, 82) * 5.99)], k: K.lump * (0.72 + 0.6 * H(j, 83)) * (0.62 + 0.55 * Math.sin(Math.PI * clamp((s - 0.05) / 0.95, 0, 1))), flip: H(j, 84) < 0.5 ? -1 : 1, at: 0.035 + 0.17 * (1 - s) + 0.07 * H(j, 85), out: H(j, 86) - 0.5, spin: (H(j, 87) - 0.5) * 9 }); }
  for (let j = 0; j < K.marks; j++) { const h = H(j, 90); marks.push({ s: 0.015 + 0.72 * h ** 1.25, f: 6.283 * H(j, 91), w: 0.25 + 0.85 * H(j, 92) ** 2, h: (0.10 + 0.20 * H(j, 93) ** 2) * (h < 0.15 ? 1.5 : 1) }); }
  B = { b, kind, K, w, sg, side: [-w[1] * sg, Math.abs(w[0])], d, L: TALL * d, boughs, lumps, marks, slow: (b.slow || 1) * PACE[kind] * (0.94 + 0.14 * H(1, 99)), lean: 0.10 * (H(2, 99) - 0.5) }; TREES.set(b, B); return B;
}
const PTS = 2 * N - 1;
export function posed(B, e, t = 0, shake = 0) {
  const { L, w, b } = B, free = e != null && e >= 0, q = free ? e / B.slow : 0, W = free ? whipOf(B.kind, q) : null, P = [], D = [], z1 = (b.z1 || 0) - (b.z0 || 0), stir = 0.004 * Math.sin(t * 1.5 + b.i * 2.1) + 0.0025 * Math.sin(t * 3.7 + b.i);
  const calm = free ? ss((q - 0.3) / 2) : 0, R0 = free ? null : bowedRun();
  for (let i = 0; i < PTS; i++) {
    const s = i / (PTS - 1), at = free ? place(W.at, W.n, q, s) : placeIn(R0, s), lg = free ? place(W.lag, W.n, q, s) : [0, 0], m = Math.sin(Math.PI * s) * (free ? 0 : 1);
    P.push([(at[0] + (free ? (B.lean * calm + stir * (1 + calm)) * s ** 1.6 : 0)) * L, (at[1] + (stir * 0.7 + shake * 0.03) * m) * L]); D.push([lg[0], lg[1]]);
  }
  const up = clamp((P[PTS - 1][1] / L - 0.02) / 0.9, 0, 1), base = x => (b.z0 || 0) + z1 * clamp(x / B.d, 0, 1) * (1 - up);
  return { B, P, D, up, e: free ? e : null, q, t, shake, base };
}
let ROW = null; const bowedRun = () => (ROW ||= run(BOWED.lean));
const cat = (a, b, c, d, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
const placeIn = (R, s) => { const f = clamp(s, 0, 1) * (N - 1), i = Math.min(N - 2, Math.floor(f)), t = f - i, a = R[Math.max(0, i - 1)], b = R[i], c = R[i + 1], d = R[Math.min(N - 1, i + 2)]; return [cat(a[0], b[0], c[0], d[0], t), cat(a[1], b[1], c[1], d[1], t)]; };
const place = (T, n, e, s) => { const f = clamp(s, 0, 1) * (N - 1), i = Math.min(N - 2, Math.floor(f)), t = f - i, g = j => look(T, n, e, clamp(j, 0, N - 1)), a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); return [cat(a[0], b[0], c[0], d[0], t), cat(a[1], b[1], c[1], d[1], t)]; };
const between = (A, s) => { const f = clamp(s, 0, 1) * (PTS - 1), i = Math.min(PTS - 2, Math.floor(f)), t = f - i; return [lerp(A[i][0], A[i + 1][0], t), lerp(A[i][1], A[i + 1][1], t)]; };
const spot = (T, X, sd, Z) => { const { B } = T, { b, w, side } = B; return [b.x0 + w[0] * X + side[0] * sd, b.y0 + w[1] * X + side[1] * sd, T.base(X) + Z]; };
export const bowAt = (b, s) => { const B = birchOf(b), p = placeIn(bowedRun(), s), X = p[0] * B.L; return [b.x0 + B.w[0] * X, b.y0 + B.w[1] * X, Math.max(0, p[1] * B.L)]; };
export const isUp = T => T.up;
const swept = d => { const m = Math.hypot(d[0], d[1]), k = 1.5 / (1 + 1.6 * m); return [d[0] * k, d[1] * k]; };
function boughsOf(T) {
  if (T.boughs) return T.boughs; const { B, P, D, up, t, q } = T, out = [], droop = lerp(1.28, 0.42, up);
  for (const o of B.boughs) {
    const s = o.s, grown = T.e == null || s < tipFrom(B) ? 1 : lerp(0.12, 1, ss((q - 0.02) / 0.2)), p = between(P, s), n = between(P, Math.min(1, s + 0.03)), m = between(P, Math.max(0, s - 0.03)), tx = n[0] - m[0], tz = n[1] - m[1], tl = Math.hypot(tx, tz) || 1, Tx = tx / tl, Tz = tz / tl, c0 = Math.cos(o.a), ca = c0 > 0 ? c0 * lerp(0.15, 1, up) : c0, l = o.l * B.L * grown, back = swept(between(D, s)), ex = 0.8 * ca * Tz + 0.55 * Tx, ez = -0.8 * ca * Tx + 0.55 * Tz * (Tz > 0 ? up : 1), es = 0.8 * o.side, gx = back[0] * 0.8, gz = -droop + back[1] * 0.8;
    const at = v => { const a = v - 0.25 * v * v, c = v ** 1.8; return [p[0] + (ex * a + gx * c) * l, es * a * l, p[1] + (ez * a + gz * c) * l]; };
    out.push({ o, p, at, back, l, grown });
  }
  return (T.boughs = out.filter(o => !(under(T) && o.at(0.8)[0] > 0.90 * B.d)));
}
const under = T => T.e == null || T.e < 0.03;
const tipFrom = B => { if (B.tip == null) { const R = bowedRun(); let s = 1; while (s > 0.5 && placeIn(R, s)[0] * B.L > 0.84 * B.d) s -= 0.01; B.tip = s; } return B.tip; };
function spraysOf(T) {
  if (T.sprays) return T.sprays; const { B, up, t, q } = T, out = [];
  for (const g of boughsOf(T)) for (const y of g.o.sprays) {
    if (T.e != null && q > y.gone) continue; const [X, sd, Z] = g.at(y.t); if (under(T) && X > 0.90 * B.d) continue;
    const hx = g.back[0] * 1.15 + 0.5 * (y.h - 0.5) + 0.05 * Math.sin(t * 1.9 + 9 * y.h + B.b.i) * (1 + 6 * T.shake), hz = -1 + g.back[1] * 1.15;
    const px = X - g.p[0], pz = Z - g.p[1], m = Math.hypot(px, sd, pz) || 1, sun = (B.w[0] * px * TO_SUN[0] + sd * TO_SUN[1] + pz * TO_SUN[2]) / m + 0.55 * (y.h - 0.5) + lerp(0.66 - 0.5 * B.sg * (X / B.d - 0.62), 0.10, up);
    out.push({ X, sd, Z, hx, hz, k: y.k * (0.4 + 0.6 * g.grown), v: y.v, flip: y.flip, lit: sun > 0.24 ? 0 : sun > -0.26 ? 1 : 2 });
  }
  return (T.sprays = out);
}

const cell = (g, im, c, k, u, flip = 1) => { const f = k * u; g.drawImage(im, c[0], c[1], c[2], c[3], c[4] * f, c[5] * f, c[2] / DOTS * f, c[3] / DOTS * f); };
function hang(g, T0, im, c, X, Y, dx, dy, k, u, wide = 1, long = 1) { const m = Math.hypot(dx, dy) || 1, s = dx / m, q = dy / m; g.setTransform(T0); g.transform(q * wide, -s * wide, s * long, q * long, X, Y); cell(g, im, c, k, u); }
const LIGHT = [[-1, '#9a95c0'], [0.14, '#b8adc6'], [0.38, '#d8c8c9'], [0.62, '#f2e2d2'], [0.84, '#fffaee']];
const ROLL = 1.42, ROLLED = [[0, '#8e93c9'], [0.30, '#a3a3d2'], [0.38, '#bab4da'], [0.46, '#d3c8e0'], [0.54, '#ecdde0'], [0.62, '#faebe2'], [0.71, '#fff6e8'], [0.82, '#fffcf4']], RIM = [[0.50, '#a9a3cf', 0.40], [0.18, '#8d88b8', 0.66]];
export function drawBirch(g, sheet, T, sx, sy, u) {
  if (!sheet) return; const { B, P, up, e, q } = T, { K, L, w, side } = B, T0 = g.getTransform(), seen = (X, sd, Z) => { const [x, y, z] = spot(T, X, sd, Z), s = seenAt(x, y, z); return [sx(s[0]), sy(s[1]), s[2]]; };
  const sprays = spraysOf(T), boughs = boughsOf(T), im = sheet.im; g.imageSmoothingEnabled = true;
  const C = P.map((p, i) => { const s = i / (PTS - 1), a = P[Math.max(0, i - 1)], c = P[Math.min(PTS - 1, i + 1)], x = c[0] - a[0], z = c[1] - a[1], m = Math.hypot(x, z) || 1, t = [w[0] * x / m, w[1] * x / m, z / m], v = seen(p[0], 0, p[1]), r = (K.r * ((1 - s) ** 0.75 + 0.3 * Math.exp(-s * 40)) + 0.07 * K.size) * u * v[2];
    let A = [t[1] * VIEW[2] - t[2] * VIEW[1], t[2] * VIEW[0] - t[0] * VIEW[2], t[0] * VIEW[1] - t[1] * VIEW[0]]; const am = Math.hypot(...A) || 1; A = A.map(q => q / am); const dt = t[1] * VIEW[1] + t[2] * VIEW[2]; let F = [-t[0] * dt, VIEW[1] - t[1] * dt, VIEW[2] - t[2] * dt]; const fm = Math.hypot(...F) || 1; F = F.map(q => q / fm);
    let ax = A[0], ay = A[1] - A[2]; const l = Math.hypot(ax, ay) || 1; ax /= l; ay /= l; const la = A[0] * ON_BARK[0] + A[1] * ON_BARK[1] + A[2] * ON_BARK[2], lf = F[0] * ON_BARK[0] + F[1] * ON_BARK[1] + F[2] * ON_BARK[2]; return { x: v[0], y: v[1], ax: ax * r, ay: ay * r, r, turn: Math.atan2(la, lf), much: Math.hypot(la, lf), tx: t[0], ty: t[1] - t[2], k: v[2] }; });
  const strip = (lo, hi, i0 = 0, i1 = PTS - 1) => { g.beginPath(); for (let i = i0; i <= i1; i++) { const c = C[i], a = lo(c); g[i > i0 ? 'lineTo' : 'moveTo'](c.x + c.ax * a, c.y + c.ay * a); } for (let i = i1; i >= i0; i--) { const c = C[i], a = hi(c); g.lineTo(c.x + c.ax * a, c.y + c.ay * a); } g.closePath(); g.fill(); };
  const twigs = near => { g.setTransform(T0); g.strokeStyle = '#5b3d33'; g.lineCap = 'round'; for (const big of [1, 0]) { g.lineWidth = (big ? 0.2 : 0.11) * K.size * u; g.beginPath(); for (const o of boughs) { if ((o.o.side >= 0) !== near) continue; const a = o.at(big ? 0 : 0.5), m = o.at(big ? 0.25 : 0.75), b = o.at(big ? 0.5 : 1), A = seen(...a), M = seen(...m), Z = seen(...b); g.moveTo(A[0], A[1]); g.quadraticCurveTo(2 * M[0] - (A[0] + Z[0]) / 2, 2 * M[1] - (A[1] + Z[1]) / 2, Z[0], Z[1]); } g.stroke(); } };
  const leaves = near => { for (const y of sprays) { if ((y.sd >= 0) !== near) continue; const c = CELL['c' + y.v + (near ? y.lit : Math.min(2, y.lit + 1))], long = c[3] / DOTS * y.k, low = clamp((T.base(y.X) + y.Z - (B.b.z0 || 0) * up) / long, 0.4, 1), v = seen(y.X, y.sd, Math.max(y.Z, 0.3)); hang(g, T0, im, c, v[0], v[1], w[0] * y.hx, w[1] * y.hx - y.hz, y.k * v[2], u, y.flip, y.hz < -0.4 ? low : 1); } g.setTransform(T0); };
  leaves(false); twigs(false);
  g.fillStyle = LIGHT[0][1]; strip(() => -1, () => 1);
  for (const [lo, color] of LIGHT.slice(1)) { const f = c => (c.much > lo ? Math.acos(lo / c.much) : 0); g.fillStyle = color; strip(c => Math.sin(clamp(c.turn - f(c), -1.571, 1.571)), c => Math.sin(clamp(c.turn + f(c), -1.571, 1.571))); }
  g.fillStyle = '#7a5040'; for (const [from, a] of [[0.58, 0.30], [0.74, 0.40]]) { g.globalAlpha = a; strip(() => -1, () => 1, Math.round(from * (PTS - 1))); }
  g.globalAlpha = 0.86; g.fillStyle = '#3a2f30'; g.beginPath();
  for (const m of B.marks) { const f = Math.atan2(Math.sin(m.f), Math.cos(m.f)); if (Math.abs(f) - m.w > 1.45) continue; const i = m.s * (PTS - 1), a = Math.floor(i), c = C[a], n = C[Math.min(PTS - 1, a + 1)], t = i - a, x = lerp(c.x, n.x, t), y = lerp(c.y, n.y, t), ax = lerp(c.ax, n.ax, t), ay = lerp(c.ay, n.ay, t), u0 = Math.sin(clamp(f - m.w, -1.571, 1.571)), u1 = Math.sin(clamp(f + m.w, -1.571, 1.571)), l = Math.hypot(n.x - c.x, n.y - c.y) || 1, h = m.h * K.r * 1.5 * u * c.k, hx = (n.x - c.x) / l * h, hy = (n.y - c.y) / l * h, mu = (u0 + u1) / 2; g.moveTo(x + ax * u0, y + ay * u0); g.quadraticCurveTo(x + ax * mu + hx, y + ay * mu + hy, x + ax * u1, y + ay * u1); g.quadraticCurveTo(x + ax * mu - hx, y + ay * mu - hy, x + ax * u0, y + ay * u0); }
  g.fill(); g.globalAlpha = 1;
  const roll = () => {
    const a = 0.07, z = 0.95, n = 48, R = []; for (let i = 0; i <= n; i++) {
      const s = lerp(a, z, i / n), p = between(P, s), o = between(P, Math.min(1, s + 0.04)), m = between(P, Math.max(0, s - 0.04)), l = Math.hypot(o[0] - m[0], o[1] - m[1]) || 1, nx = -(o[1] - m[1]) / l, nz = (o[0] - m[0]) / l, left = e == null ? 1 : 1 - ss((q - (0.02 + 0.17 * (1 - s)) * (B.kind === 'twig' ? 0.6 : 1)) / 0.07);
      const h = left * K.lump * ROLL * (0.80 + 0.17 * Math.sin(s * 19 + B.b.i * 1.7) + 0.11 * Math.sin(s * 41 + B.b.i * 2.9)) * Math.sin(Math.PI * clamp((s - a) / (z - a), 0, 1)) ** 0.7 * (0.5 + 0.5 * Math.max(0, nz)), r = K.r * (1 - s) ** 0.75, top = r * 0.85 + h, low = Math.min(top, lerp(top, -0.45 * r - 0.1 * h, clamp(h / (0.35 * K.lump), 0, 1)));
      const sun = w[0] * nx * TO_SUN[0] + w[1] * nx * TO_SUN[1] + nz * TO_SUN[2]; R.push({ s, h, A: seen(p[0] + nx * low, 0, p[1] + nz * low), Z: seen(p[0] + nx * top, 0, p[1] + nz * top), lit: clamp(0.80 + 0.42 * (sun - 0.2), 0.58, 1.1) });
    }
    if (!R.some(p => p.h > 0.03)) return;
    const at = (p, v) => [lerp(p.A[0], p.Z[0], v), lerp(p.A[1], p.Z[1], v)], curve = (Q, go) => { g[go](Q[0][0], Q[0][1]); for (let i = 1; i < n; i++) g.quadraticCurveTo(Q[i][0], Q[i][1], (Q[i][0] + Q[i + 1][0]) / 2, (Q[i][1] + Q[i + 1][1]) / 2); g.lineTo(Q[n][0], Q[n][1]); };
    const top = R.map(p => p.Z), band = from => { g.beginPath(); curve(top, 'moveTo'); curve(R.map(p => at(p, from(p))).reverse(), 'lineTo'); g.closePath(); };
    g.save(); g.fillStyle = ROLLED[0][1]; band(() => 0); g.fill(); g.clip();
    for (const [b, color] of ROLLED.slice(1)) { g.fillStyle = color; band(p => clamp((b / p.lit - 0.30) / 0.85, 0, 1)); g.fill(); }
    lumps();
    g.lineJoin = 'round'; for (const [wide, color, alpha] of RIM) { g.strokeStyle = color; g.globalAlpha = alpha; g.lineWidth = wide * K.size ** 0.5 * u; g.beginPath(); curve(top, 'moveTo'); g.stroke(); }
    g.restore();
  };
  const pieces = (o, t) => {
    const f = flung(B, o), G = FALLS; for (let j = 0; j < 4; j++) {
      const h = hash(o.s * 91 + j * 3.7 + B.b.i), h2 = hash(o.s * 57 + j * 7.1), life = 0.20 + 0.26 * h, d = t / life; if (d >= 1) continue; const at = (h - 0.5) * 1.3 * o.k, Z = f.Z + (f.vz + 9 * (h2 - 0.4)) * t - 0.5 * G * t * t; if (Z < 0) continue;
      const v = seen(f.X + at * f.tx + (f.vx + 16 * (h - 0.5)) * t, 10 * (h2 - 0.5) * t, Z + at * f.tz), a = f.turn + o.spin * (h2 - 0.3) * t, k = o.k * [0.72, 0.56, 0.46, 0.36][j] * (1 - 0.75 * d * d); g.globalAlpha = 1 - ss((d - 0.6) / 0.4); hang(g, T0, im, CELL['s' + (o.v + j) % 5], v[0], v[1], -Math.sin(a), Math.cos(a), k * v[2], u, o.flip * (1.1 - 0.3 * h), 0.8 + 0.3 * h2);
    }
  };
  const lumps = () => { g.globalAlpha = 0.18; for (const o of B.lumps) {
    if (e != null && q > o.at * (B.kind === 'twig' ? 0.6 : 1)) continue; const p = between(P, o.s), n = between(P, Math.min(1, o.s + 0.04)), m = between(P, Math.max(0, o.s - 0.04)), A = seen(m[0], 0, m[1]), Z = seen(n[0], 0, n[1]); let a = Math.atan2(Z[1] - A[1], Z[0] - A[0]); if (Math.cos(a) < 0) a += Math.PI;
    const v = seen(p[0], 0.1, p[1] + K.r * (1 - o.s) ** 0.75 * 0.55); hang(g, T0, im, CELL['s' + o.v], v[0], v[1], -Math.sin(a), Math.cos(a), o.k * (1 - 0.45 * Math.abs(Math.sin(a)) ** 3) * v[2], u, o.flip * 1.25, 0.85); } g.setTransform(T0); };
  const thrown = () => { if (e == null) return; for (const o of B.lumps) { const off = q - o.at * (B.kind === 'twig' ? 0.6 : 1); if (off > 0) pieces(o, off * B.slow); } g.globalAlpha = 1; g.setTransform(T0); };
  twigs(true); roll(); thrown(); leaves(true);
  foot(g, im, T, sx, sy, u, 'd3');
  if (e == null) drift(g, im, T, sx, sy, u, 'd0', 1); else if (e < 0.5) burst(g, im, T, sx, sy, u, T0);
}
const drift = (g, im, T, sx, sy, u, name, a, grow = 1) => { const { b, K, sg } = T.B, s = seenAt(b.x1, b.y1, b.z1 || 0), c = CELL[name], k = K.drift * s[2] * u * grow, torn = name === 'd1', f = torn && hash(b.i * 3.3) < 0.5 ? -1 : 1, wide = torn ? 1.4 : 1.36, long = torn ? 0.86 : 0.80, X = sx(s[0]) + 0.35 * sg * k, Y = sy(s[1]) + 0.95 * k; g.save(); g.globalAlpha *= a; g.translate(X, Y); g.scale(wide * f, long); g.drawImage(im, c[0], c[1], c[2], c[3], c[4] * k, c[5] * k, c[2] / DOTS * k, c[3] / DOTS * k); g.restore(); };
const burst = (g, im, T, sx, sy, u, T0) => {
  const { b, K, sg } = T.B, e = T.e; if (e < 0.10) drift(g, im, T, sx, sy, u, 'd0', 1 - ss((e - 0.02) / 0.08), 1 + 1.6 * e);
  for (let j = 0; j < 9; j++) { const h = hash(j * 5.3 + b.i), h2 = hash(j * 9.1 + b.i * 2.3), life = 0.22 + 0.24 * h2, d = e / life; if (d >= 1) continue; const r = K.drift, a = 6.283 * (j + h) / 9, z = 0.5 * r + (12 + 16 * h2) * r ** 0.4 * e - 0.5 * FALLS * e * e; if (z < 0) continue; const s = seenAt(b.x1 + Math.cos(a) * (1.1 * r + 11 * h * e) - 6 * sg * e, b.y1 + 0.5 + Math.sin(a) * (0.6 * r + 6 * h * e), (b.z1 || 0) + z); g.globalAlpha = 1 - ss((d - 0.55) / 0.45); hang(g, T0, im, CELL['s' + j % 5], sx(s[0]), sy(s[1]), Math.sin(9 * h * e + a), Math.cos(9 * h * e + a), r * (0.55 + 0.5 * h) * (1 - 0.7 * d * d) * s[2], u, h < 0.5 ? -1 : 1, 0.9); }
  g.globalAlpha = 1; g.setTransform(T0);
};
const foot = (g, im, T, sx, sy, u, name) => { const { b, K } = T.B, s = seenAt(b.x0, b.y0, b.z0 || 0), c = CELL[name], k = K.foot * s[2] * u; g.drawImage(im, c[0], c[1], c[2], c[3], sx(s[0]) + c[4] * k, sy(s[1]) + (c[5] + 0.45) * k, c[2] / DOTS * k, c[3] / DOTS * k); };
export function drawDrift(g, sheet, T, sx, sy, u) { if (!sheet) return; foot(g, sheet.im, T, sx, sy, u, 'd2'); if (T.e != null) drift(g, sheet.im, T, sx, sy, u, 'd1', ss(T.e / 0.05)); }
const EDGE = 3.2, IN_SHADE = '#829cda', SKYLIT = '#7b7cb0', DEEPEST = '#717198', PAPERS = {}, SOFT = [[0, 0], [1.2, 0.3], [-1.2, -0.3], [0.3, -1.2], [-0.3, 1.2]];
const paper = (name, w, h) => { const c = PAPERS[name] ||= document.createElement('canvas'); if (c.width < w) c.width = w + 40; if (c.height < h) c.height = h + 40; const q = c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, c.width, c.height); return [c, q]; };
export function drawShade(g, dark, T, sx, sy, u, color, lay = null) {
  if (typeof document === 'undefined') return; const { B } = T, still = T.e == null && !T.shake ? 'bowed' : T.q > LONG - 0.1 ? 'stands' : null; let c = still && B.cast && B.cast.of === still && B.cast.dark === dark ? B.cast : null; const rough = B.b.rough, FINE = rough ? 2.3 : EDGE;
  if (!c && rough && B.last && B.last.dark === dark && T.q > 0.8 && T.e >= B.last.e && T.e - B.last.e < (T.q > 2.5 ? 0.06 : 0.03)) c = B.last;
  if (!c) {
    const y0 = B.b.z0 || 0, all = []; for (const p of T.P) { const [x, y, z] = spot(T, p[0], 0, p[1]), h = Math.max(0, z - T.base(p[0])); all.push([x + SUN[0] * h, y - y0 + SUN[1] * h]); }
    for (const p of spraysOf(T)) { const [x, y, z] = spot(T, p.X, p.sd, p.Z), h = Math.max(0, z - T.base(p.X)), l = 7.1 * p.k; all.push([x + SUN[0] * h, y - y0 + SUN[1] * h], [x + SUN[0] * (h + p.hz * l) + B.w[0] * p.hx * l, y - y0 + SUN[1] * (h + p.hz * l) + B.w[1] * p.hx * l]); }
    const m = 2.5 * B.K.size + 1.5, x0 = Math.min(...all.map(p => p[0])) - m, y1 = Math.min(...all.map(p => p[1])) - m, w = Math.max(...all.map(p => p[0])) + m - x0, h = Math.max(...all.map(p => p[1])) + m - y1, W = Math.ceil(w * FINE), H = Math.ceil(h * FINE);
    const [hard, q] = paper('hard', W, H), [soft, r] = paper('soft', W, H); cast(q, dark, T, x => (x - x0) * FINE, y => (y - y1) * FINE, FINE, color); q.setTransform(1, 0, 0, 1, 0, 0);
    { const L = rough ? SOFT.slice(2) : SOFT; r.globalCompositeOperation = 'lighter'; r.globalAlpha = 1 / L.length; for (const [x, y] of L) r.drawImage(hard, 0, 0, W, H, x, y, W, H); }
    let im = soft, there = true; if (lay || still || rough) {
      let p; if (still || rough) { im = (!still && B.last && B.last.im) || document.createElement('canvas'); im.width = W; im.height = H; p = im.getContext('2d'); } else [im, p] = paper('laid', W, H);
      there = !!lay && lay(p, x0, y1, FINE, W, H); if (there) { p.globalCompositeOperation = 'multiply'; p.fillStyle = IN_SHADE; p.fillRect(0, 0, W, H); p.globalCompositeOperation = 'source-over'; p.globalAlpha = 0.5; p.fillStyle = SKYLIT; p.fillRect(0, 0, W, H); p.globalAlpha = 1; p.globalCompositeOperation = 'lighten'; p.fillStyle = DEEPEST; p.fillRect(0, 0, W, H); } else { p.clearRect(0, 0, W, H); p.fillStyle = color; p.fillRect(0, 0, W, H); }
      p.globalCompositeOperation = 'destination-in'; p.drawImage(soft, 0, 0, W, H, 0, 0, W, H);
    }
    c = { of: still, dark, im, x: x0, y: y1, w: W, h: H, fine: FINE }; if (still && (there || !lay)) B.cast = c; else if (rough) B.last = { ...c, e: T.e ?? 0, fine: FINE };
  }
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(c.im, 0, 0, c.w, c.h, sx(c.x), sy(c.y), c.w / c.fine * u, c.h / c.fine * u);
}
function cast(g, dark, T, sx, sy, u, color) {
  const { B, P } = T, { K, b } = B, T0 = g.getTransform(), y0 = b.z0 || 0, on = (X, sd, Z) => { const [x, y, z] = spot(T, X, sd, Z), h = Math.max(0, z - T.base(X)); return [sx(x + SUN[0] * h), sy(y - y0 + SUN[1] * h)]; };
  const S = P.map(p => on(p[0], 0, p[1])); g.fillStyle = color; g.beginPath();
  for (const s of [1, -1]) for (let j = 0; j < PTS; j++) { const i = s > 0 ? j : PTS - 1 - j, a = S[Math.max(0, i - 1)], c = S[Math.min(PTS - 1, i + 1)], m = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, r = (K.r * (1 - i / (PTS - 1)) ** 0.75 + 0.07) * u * s * (T.e == null ? 1.35 : 1); g[s > 0 && !j ? 'moveTo' : 'lineTo'](S[i][0] - (c[1] - a[1]) / m * r, S[i][1] + (c[0] - a[0]) / m * r); }
  g.closePath(); g.fill(); if (!dark) return;
  for (const y of spraysOf(T)) { const c = CELL['c' + y.v + 0], v = on(y.X, y.sd, y.Z), low = clamp(y.Z / (c[3] / DOTS * y.k), 0.35, 1), k = y.k * u, hz = y.hz * low, hx = y.hx; g.setTransform(T0); g.transform(0.30 * y.flip, 0.95, B.w[0] * hx + SUN[0] * hz, B.w[1] * hx + SUN[1] * hz, v[0], v[1]); cell(g, dark, c, y.k, u); }
  g.setTransform(T0);
}

export function rodSpot(b, e, s) { const B = birchOf(b), W = whipOf(B.kind, e / B.slow), p = place(W.at, W.n, e / B.slow, s), X = p[0] * B.L; return [b.x0 + B.w[0] * X, b.y0 + B.w[1] * X, Math.max(0, p[1] * B.L)]; }
const flung = (B, o) => {
  const W = whipOf(B.kind, 0.5), e0 = o.at * (B.kind === 'twig' ? 0.6 : 1), a = place(W.at, W.n, e0, o.s), c = place(W.at, W.n, e0 + 0.02, o.s), m = place(W.at, W.n, e0, Math.max(0, o.s - 0.04)), n = place(W.at, W.n, e0, Math.min(1, o.s + 0.04)), l = Math.hypot(n[0] - m[0], n[1] - m[1]) || 1, tx = (n[0] - m[0]) / l, tz = (n[1] - m[1]) / l;
  return { e0: e0 * B.slow, X: a[0] * B.L, Z: a[1] * B.L + 0.6, tx, tz, turn: Math.atan2(B.w[1] * tx - tz, B.w[0] * tx), vx: clamp((c[0] - a[0]) / 0.02 * B.L, -30, 30) * 0.45 / B.slow + 14 * o.out, vz: clamp((c[1] - a[1]) / 0.02 * B.L, 0, 60) * 0.55 / B.slow };
};
export const FALLS = 62, BREAKS = 0.02;
export const lumpsBreak = b => { const B = birchOf(b); return B.lumps.map(o => { const f = flung(B, o), t = BREAKS + 0.05, X = f.X + f.vx * t; return { at: f.e0 + t, x: b.x0 + B.w[0] * X, y: b.y0 + B.w[1] * X, z: Math.max(0.5, f.Z + f.vz * t - 0.5 * FALLS * t * t), vx: B.w[0] * f.vx, vz: f.vz - FALLS * t }; }); };
