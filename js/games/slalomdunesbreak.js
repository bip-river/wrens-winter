import { LAY as G } from './slalomduneslay.js';
import { crown, highAt, run, wayAt } from './slalomdunes.js';
import { SUN, litAt } from './slalomcamelart.js';
import { resting, restPics } from './slalomrest.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const BREAK = {
  deep: 2.5, thin: 1.25,
  run: 150, thinRun: 230,
  drift: [5.0, 3.5], ripple: [6.0, 4.2],
  plate: [3.3, 3.0],
  post: 3.6,
  lane: 5,
  rubble: [1300, 2300, 520],
};

const seedOf = (Q, i, j) => [i + 0.5 * (j & 1) + 0.92 * (hash(i * 7.13 + j * 3.91 + Q.id) - 0.5), j + 0.84 * (hash(i * 2.77 + j * 9.17 + Q.id + 5) - 0.5)];
const isIn = (Q, i, j) => { const n = i * 4096 + j; let v = Q.is.get(n); if (v === undefined) { const [a, b] = seedOf(Q, i, j); Q.is.set(n, v = Q.inside(a * Q.hx, b * Q.hy) ? 1 : 0); } return v; };
const plateOf = (Q, i, j) => { const [a, b] = seedOf(Q, i, j), x = a / BREAK.plate[0], y = b / BREAK.plate[1], I = Math.floor(x), J = Math.floor(y); let n = 0, far = 9; for (let q = J - 1; q <= J + 1; q++) for (let p = I - 1; p <= I + 1; p++) { const u = p + 0.5 + 0.7 * (hash(p * 5.3 + q * 11.9 + Q.id) - 0.5) - x, v = q + 0.5 + 0.7 * (hash(p * 3.1 + q * 7.7 + Q.id) - 0.5) - y, d = u * u + v * v - 0.85 * hash(p * 7.9 + q * 2.3 + Q.id) ** 2; if (d < far) { far = d; n = p * 4096 + q; } } return n; };
const cellAt = (Q, i, j) => { const n = i * 4096 + j; let q = Q.cells.get(n); if (q === undefined) Q.cells.set(n, q = cutOne(Q, i, j)); return q && { ...q, V: q.V.map(v => [...v]) }; };
function cutOne(Q, i, j) {
  const [sx, sy] = seedOf(Q, i, j); let P = [[-2, -2, 0], [2, -2, 0], [2, 2, 0], [-2, 2, 0]].map(([x, y]) => [x, y, null]);
  for (let q = j - 2; q <= j + 2; q++) for (let p = i - 3; p <= i + 2; p++) {
    if (p === i && q === j) continue; const [ox, oy] = seedOf(Q, p, q), nx = ox - sx, ny = oy - sy, half = (nx * nx + ny * ny) / 2, out = [], side = v => v[0] * nx + v[1] * ny - half;
    for (let a = 0; a < P.length; a++) { const A = P[a], B = P[(a + 1) % P.length], s = side(A), t = side(B); if (s <= 0) out.push(A); if (s <= 0 !== t <= 0) { const w = s / (s - t), at = [lerp(A[0], B[0], w), lerp(A[1], B[1], w)]; out.push(s <= 0 ? [...at, [p, q]] : [...at, A[2]]); } }
    P = out; if (P.length < 3) return null;
  }
  const V = []; for (let a = 0; a < P.length; a++) { const A = P[a], B = P[(a + 1) % P.length]; V.push([(sx + A[0]) * Q.hx, (sy + A[1]) * Q.hy, A[2]]); const dx = B[0] - A[0], dy = B[1] - A[1], n = A[2]; if (n && Math.hypot(dx, dy) > 0.3) { const up = i * 4096 + j < n[0] * 4096 + n[1] ? 1 : -1, w = up * 0.26 * (hash(i + n[0] + 13.7 * (j + n[1]) + Q.id) - 0.5); V.push([(sx + (A[0] + B[0]) / 2 + dy * w) * Q.hx, (sy + (A[1] + B[1]) / 2 - dx * w) * Q.hy, n]); } }
  let x = 0, y = 0; for (const v of V) { x += v[0]; y += v[1]; } x /= V.length; y /= V.length; return { i, j, x, y, V: V.map(v => [v[0] - x, v[1] - y, v[2]]) };
}
function blocks(Q, x0, x1, y0, y1, inn = (i, j) => isIn(Q, i, j)) {
  const C = [], rim = [], cut = [], [a, b, c, d] = [Math.floor(x0 / Q.hx) - 3, Math.ceil(x1 / Q.hx) + 3, Math.floor(y0 / Q.hy) - 3, Math.ceil(y1 / Q.hy) + 3];
  for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) {
    if (inn(i, j)) { const q = cellAt(Q, i, j); if (!q) continue; q.plate = plateOf(Q, i, j); q.n = C.length; C.push(q); q.V.forEach((v, k) => { const w = q.V[(k + 1) % q.V.length], n = v[2]; if (n && !inn(n[0], n[1])) cut.push([q.x + v[0], q.y + v[1], q.x + w[0], q.y + w[1]]); }); continue; }
    let near = 0; for (let q = j - 2; q <= j + 2 && !near; q++) for (let p = i - 2; p <= i + 2; p++) if (inn(p, q)) { near = 1; break; } if (near) { const q = cellAt(Q, i, j); if (q) rim.push(q); }
  }
  return { C, rim, cut };
}

const PIL = G.high && G.high.pil || [];
export function pilAt(k, x, y) { const q = PIL[k]; if (!q) return 0; const u = (x - q.x) / q.d, v = (y - q.y) / q.d, i = Math.floor(u), j = Math.floor(v), at = (i, j) => (i < 0 || j < 0 || i >= q.n || (j + 1) * q.n > q.s.length ? 0 : (q.s.charCodeAt(j * q.n + i) - 48) * q.q); if (i < -1 || j < -1 || i > q.n) return 0; const a = u - i, b = v - j; return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b; }
const STEP = 2;
function bedOf(Q, x0, x1, y0, y1, deep) {
  const X = Math.floor(x0 / STEP) * STEP - 8, Y = Math.floor(y0 / STEP) * STEP - 8, w = Math.ceil((x1 - X + 10) / STEP), h = Math.ceil((y1 - Y + 10) / STEP), on = new Uint8Array(w * h), D = new Float32Array(w * h);
  const nearest = (x, y) => { const u = x / Q.hx, v = y / Q.hy, J = Math.round(v), I = Math.round(u - 0.5 * (J & 1)); let far = 9, is = 0; for (let j = J - 1; j <= J + 1; j++) for (let i = I - 2; i <= I + 2; i++) { const [a, b] = seedOf(Q, i, j), d = (a - u) ** 2 + (b - v) ** 2; if (d < far) { far = d; is = isIn(Q, i, j); } } return is; };
  for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) on[b * w + a] = nearest(X + a * STEP, Y + b * STEP);
  for (let a = 0; a < w; a++) { let low = -1; for (let c = Math.max(0, a - 1); c <= Math.min(w - 1, a + 1); c++) for (let b = h - 1; b > low; b--) if (on[b * w + c]) { low = b; break; } if (low < 0) continue; for (let b = 0; b < h; b++) { let is = 0; for (let j = -1; j <= 2 && !is; j++) for (let i = -1; i <= 1; i++) { const p = a + i, q = b + j; if (p >= 0 && q >= 0 && p < w && q < h && on[q * w + p]) { is = 1; break; } } if (is) D[b * w + a] = deep * ss((low - b) * STEP / 11); } }
  return (x, y) => { const u = (x - X) / STEP, v = (y - Y) / STEP, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= w - 1 || j >= h - 1) return 0; const a = u - i, b = v - j, o = j * w + i; return (D[o] * (1 - a) + D[o + 1] * a) * (1 - b) + (D[o + w] * (1 - a) + D[o + w + 1] * a) * b; };
}

export const reachOf = (t, thin) => (t < 0 ? 0 : t > 1.5 ? 1e4 : 3 + (thin ? BREAK.thinRun : BREAK.run) * t);
const later = (t, late) => (t <= late ? 0 : t - late * Math.exp((late - t) / 0.7));
const lower = (a, b, w) => (b - a > 30 * w ? a : b - w * Math.log(1 + Math.exp((b - a) / w))), tailRaw = (k, t) => { const d = G.drifts[k]; return d.y - d.b + run(k, t - d.d) + (d.b + d.f) * clamp(t / d.d, 0, 1); };
export const frontSeen = (k, t) => { const d = G.drifts[k]; return lower(d.y + d.f + run(k, t), d.rest[1], 9); };
export function tailSeen(k, t) { const d = G.drifts[k], T = d.d + 1.1; let y = tailRaw(k, t); if (t < T) { const a = d.y - d.b, b = tailRaw(k, T), m = (tailRaw(k, T + 0.01) - b) * 100 * T, u = Math.max(0, t) / T; y = a + (b - a) * u * u * (3 - 2 * u) + m * u * u * (u - 1); } return lower(y, d.rest[0], 9); }
const POSTS = G.gates.flatMap(g => [[g.x - g.w / 2, g.y], [g.x + g.w / 2, g.y]]);
const near = new Map(), postsBy = y => { const n = Math.floor(y / 16); let L = near.get(n); if (!L) near.set(n, L = POSTS.filter(p => p[1] > n * 16 - 26 && p[1] < n * 16 + 32)); return L; };
export function parted(x, y) { for (const [px, py] of postsBy(y)) { const e = y - py, w = e < 0 ? ss(1 + e / 15) : 1 - ss((e - 3) / 22); if (w > 0 && Math.abs(x - px) < 12) { const dx = x - px; x += BREAK.post * w * Math.tanh(dx / 0.8) * (1 - Math.abs(dx) / 12); } } return x; }
const inLane = (x, y) => 1 - ss((Math.abs(x - wayAt(y)) - BREAK.lane) / 5);

const MADE = new Map(), once = (key, f) => { let v = MADE.get(key); if (v === undefined) MADE.set(key, v = f()); return v; };
resting(() => restPics(MADE));
const boundsOf = k => once('b' + k, () => { const q = PIL[k], d = G.drifts[k]; let a = 1e9, b = -1e9, c = 1e9, e = -1e9; for (let y = d.y - 60; y < d.y + 60; y += 2) for (let x = -30; x <= 124; x += 2) if (q && pilAt(k, x, y) > 1.5 || crown(k, x, y) < 1.04) { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); e = Math.max(e, y); } return [a, b, c, e]; });
export function driftOf(k, flowAt, partAt) {
  return once('d' + k, () => {
    const d = G.drifts[k], [x0, x1, y0, y1] = boundsOf(k), Q = { id: 17.3 * (k + 1), hx: BREAK.drift[0], hy: BREAK.drift[1], is: new Map(), cells: new Map(), inside: (x, y) => pilAt(k, x, y) > 1.5 || crown(k, x, y) < 1.04 }, B = blocks(Q, x0, x1, y0, y1), dips = bedOf(Q, x0, x1, y0, y1, BREAK.deep);
    const n = Math.ceil((d.rest[1] + 60 - y0) / 2) + 2, W = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const y = y0 - 4 + 2 * i, [m, w] = flowAt(k, y); W[i * 3] = m; W[i * 3 + 1] = w; W[i * 3 + 2] = partAt(k, y); }
    const T0 = tailSeen(k, 0), F0 = frontSeen(k, 0), way = (y, c) => { const u = clamp((y - y0 + 4) / 2, 0, n - 1.001), i = Math.floor(u), t = u - i, o = i * 3, m = lerp(W[o], W[o + 3], t), w = lerp(W[o + 1], W[o + 4], t), q = lerp(W[o + 2], W[o + 5], t); let x = m + w * c; if (q > 0.5 && Math.abs(x - 50) < q) { const s = x < 50 ? -1 : 1; x = 50 + s * (q + 1.5 + 1.6 * Math.sin(y * 0.23 + s) + 1.3 * Math.sin(y * 0.61 + 2 * s) + 0.35 * Math.abs(x - 50)); } return x; };
    const seat = (x, y) => { const s = clamp((y - y0) / (y1 - y0), 0, 1); let c = 0; const m = way(y, 0), w = Math.max(3, way(y, 1) - m); c = (x - m) / w; return { px: x, py: y, s, off: y - lerp(T0, F0, s), c }; }; let most = 1; for (const q of B.C) { Object.assign(q, seat(q.x, q.y)); most = Math.max(most, Math.abs(q.c)); }
    const plates = new Map(); for (const q of B.C) { const p = plates.get(q.plate) || { x: 0, y: 0, n: 0 }; p.x += q.x; p.y += q.y; p.n++; plates.set(q.plate, p); } for (const [id, p] of plates) { Object.assign(p, seat(p.x / p.n, p.y / p.n)); p.h = hash(id * 0.37 + k); p.when = 0.34 + 0.62 * hash(id * 0.71 + k) + 0.12 * (1 - p.s); p.turn = 0.9 * (hash(id * 1.3 + k) - 0.5); lean(p, id + k, BREAK.deep); }
    for (const q of B.C) finish(q, dips, k, plates.get(q.plate), BREAK.deep);
    const N = BREAK.rubble[d.face ? 1 : 0], r = Array.from({ length: N }, (_, i) => { const h = j => hash(k * 41 + i * 3.71 + j * 1.37), big = Math.min(1.75, 0.24 * (1 - h(1)) ** (-1 / 1.75)); return { s: h(2) < 0.75 ? h(3) ** 0.8 : 1.03 * h(3), c: (h(4) + h(5) - 1) * (0.55 + 0.75 * h(6)) * 1.35, r: big, at: 0.10 + 0.55 * h(7) ** 1.3, stop: big < 0.38 && h(8) < 0.24 ? lerp(d.y + 20, d.rest[0], h(9)) : 1e9, h1: h(10), h2: h(11), h3: h(12), px: 0, py: 0 }; });
    return { key: 'd' + k, k, plateOf: (i, j) => plateOf(Q, i, j), y0, y1, x0, x1, ...B, way, most, plates, dips, rubble: r, deep: BREAK.deep, T0, F0 };
  });
}
function lean(p, n, deep) { p.lx = 0.20 * (hash(n * 2.3) - 0.5); p.ly = 0.26 * (hash(n * 3.9) - 0.4); p.T = deep * (0.9 + 0.3 * hash(n * 4.7)); }
function finish(q, dips, k, plate, deep) {
  const h = j => hash(q.i * 3.17 + q.j * 8.31 + j * 1.71 + k), e = 1.5, top = (x, y) => highAt(x, y) + (k >= 0 ? pilAt(k, x, y) : 0); q.par = plate; q.h = [h(1), h(2), h(3), h(4), h(5), h(6)]; q.pil = k >= 0 ? pilAt(k, q.x, q.y) : 0; q.gx = (top(q.x + e, q.y) - top(q.x - e, q.y)) / (2 * e); q.gy = (top(q.x, q.y + e) - top(q.x, q.y - e)) / (2 * e); q.dip = dips(q.x, q.y); q.z0 = highAt(q.x, q.y) - q.dip; { const z = top(q.x, q.y); for (const v of q.V) v[3] = top(q.x + v[0], q.y + v[1]) - z - q.gx * v[0] - q.gy * v[1]; } q.lit = litAt(q.x, q.y); q.T = deep * (0.8 + 0.45 * h(7));
}
export const sheetOf = (i, hemAt) => once('s' + i, () => {
  const [a, b, l, r] = G.sheets[i], Q = { id: 31.7 * (i + 3), hx: BREAK.ripple[0], hy: BREAK.ripple[1], is: new Map(), cells: new Map(), inside: (x, y) => y > a && y < b && x > hemAt(i, -1, y) && x < hemAt(i, 1, y) };
  return { key: 's' + i, i, a, b, Q, hem: hemAt, dips: (x, y) => { if (y < a - 6 || y > b + 2) return 0; const p = hemAt(i, -1, y), q = hemAt(i, 1, y); return BREAK.thin * ss((x - p + 4.5) / 1.5) * ss((q + 4.5 - x) / 1.5); } };
});
export function warm(H, y) { const { Q } = H, a = Math.floor((y - 20) / Q.hy), b = Math.ceil((y + 112) / Q.hy); H.row = Math.max(H.row ?? a, a); for (let n = 0; n < 2 && H.row <= b; n++, H.row++) for (let i = -2; i <= 108 / Q.hx + 1; i++) { cellAt(Q, i, H.row); plateOf(Q, i, H.row); } }
export const dipAt = (H, x, y, from, to) => H.dips(x, y) * ss((y - from + 6) / 2) * (1 - ss((y - to + 10) / 10));
export function letGo(H, from, to, before, x, y, n) {
  const { Q, i } = H, was = (p, q) => { const b = seedOf(Q, p, q)[1] * Q.hy; return before.some(([a, c]) => b >= a && b < c); }, now = (p, q) => { const b = seedOf(Q, p, q)[1] * Q.hy; return b >= from && b < to && isIn(Q, p, q) && !was(p, q); };
  const B = blocks(Q, -6, 106, from, to, now); const top = Math.min(from, ...before.map(q => q[0])), dips = (x, y) => dipAt(H, x, y, top, to), plates = new Map();
  for (const q of B.C) { const p = plates.get(q.plate) || { x: 0, y: 0, n: 0 }; p.x += q.x; p.y += q.y; p.n++; plates.set(q.plate, p); } for (const [id, p] of plates) { p.x /= p.n; p.y /= p.n; p.h = hash(id * 0.37 + i); p.when = 0.18 + 0.5 * hash(id * 0.71 + i); p.turn = 0.7 * (hash(id * 1.3 + i) - 0.5); lean(p, id + i, BREAK.thin); }
  B.rim = B.rim.filter(q => !was(q.i, q.j)); for (const q of B.C) finish(q, dips, -1 - i, plates.get(q.plate), BREAK.thin);
  const l = H.hem(i, -1, (from + to) / 2), r = H.hem(i, 1, (from + to) / 2), rubble = Array.from({ length: BREAK.rubble[2] }, (_, j) => { const h = m => hash(n * 17 + j * 2.93 + m * 1.61); return { px: lerp(l, r, h(1)), py: lerp(from, to, h(2)), r: Math.min(1.1, 0.2 * (1 - h(3)) ** (-1 / 1.8)), at: 0.05 + 0.7 * h(4), h1: h(5), h2: h(6), h3: h(7) }; });
  return { key: `s${i}:${n}:${from}:${to}`, i, plateOf: (p, q) => plateOf(Q, p, q), from, to, x, y, y0: from, y1: to, ...B, dips, plates, rubble, deep: BREAK.thin };
}

export const cracksAt = (H, x, y, far) => once(`c${H.i}:${x}:${y}:${far}`, () => {
  const { Q } = H, L = []; for (let j = Math.floor((y - far) / Q.hy); j <= (y + far) / Q.hy; j++) for (let i = Math.floor((x - far) / Q.hx) - 1; i <= (x + far) / Q.hx; i++) { if (!isIn(Q, i, j)) continue; const q = cellAt(Q, i, j); if (q) q.V.forEach((v, k) => { const w = q.V[(k + 1) % q.V.length], n = v[2]; if (!n || i * 4096 + j > n[0] * 4096 + n[1]) return; const a = [q.x + v[0], q.y + v[1]], b = [q.x + w[0], q.y + w[1]], flat = Math.abs(b[0] - a[0]) / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1), h = hash(i + n[0] + 7.7 * (j + n[1])); if (h > (flat > 0.75 ? 0.80 : 0.22)) return; const d = Math.hypot((a[0] + b[0]) / 2 - x, ((a[1] + b[1]) / 2 - y) * 1.5); if (d < far * (0.75 + 0.5 * h)) L.push([...a, ...b, d, h]); }); } return L;
});
export const shapeOf = B => B.shape || (B.shape = (() => { const p = new Path2D(); for (const c of B.C) { c.V.forEach((v, i) => { const l = Math.hypot(v[0], v[1]) || 1, k = 1 + 0.35 / l; p[i ? 'lineTo' : 'moveTo'](c.x + v[0] * k, c.y + v[1] * k); }); p.closePath(); } return p; })());

const Z = { x: 0, y: 0, z: 0, w: 1 };
const turned = (yaw, ax, ay) => { const a = Math.hypot(ax, ay), s = a > 1e-4 ? Math.sin(a / 2) / a : 0.5, cx = ax * s, cy = ay * s, cw = Math.cos(a / 2), sz = Math.sin(yaw / 2), wz = Math.cos(yaw / 2); Z.x = cx * wz + cy * sz; Z.y = cy * wz - cx * sz; Z.z = cw * sz; Z.w = cw * wz; };
function put(D, n, q, x, y, zb, big, gx, gy, thick, a, b, keep, bend) { let o = n * 20; D[o++] = x; D[o++] = y; D[o++] = zb; D[o++] = big; D[o++] = Z.x; D[o++] = Z.y; D[o++] = Z.z; D[o++] = Z.w; D[o++] = gx; D[o++] = gy; D[o++] = litAt(x, y); D[o++] = q.lit; D[o++] = thick; D[o++] = a; D[o++] = b; D[o++] = keep; D[o] = bend; }
function lies(p, x, y, dips, w) { const e = 5; p.gx = (highAt(x + e, y) - highAt(x - e, y)) / (2 * e) + w * p.lx; p.gy = (highAt(x, y + e) - highAt(x, y - e)) / (2 * e) + w * p.ly; p.z = (2 * highAt(x, y) + highAt(x, y + e) + highAt(x, y - e)) / 4 - dips(x, y) + 0.8 * w * p.h; }
const nothing = (D, n) => { D[n * 20 + 3] = 0; };
const lagOf = (k, run) => { const far = ss(run / 130); return (c, s) => far * s * (13 * c * c + 5 * (1 + Math.sin(c * 5.1 + k * 1.7)) + 2.5 * (1 + Math.sin(c * 11.3 + k * 2.9))); };
export function poseDrift(B, t, wx, wy, top, bottom, still) {
  const { k, way, dips, C } = B, D = B.data || (B.data = new Float32Array(Math.max(1, C.length) * 20)), T = tailSeen(k, t), F = frontSeen(k, t), R = B.bits || (B.bits = []), most = B.most, d = G.drifts[k], rest = d.rest[0] - 26; R.length = 0; B.burst = [wx, wy, reachOf(t)];
  const lag = lagOf(k, F - B.F0), along = (q, p) => { const y = p.T_ + (p.F_ - p.T_) * q.s - p.lag(q.c / most, q.s), u = y - lerp(B.T0, B.F0, q.s); return y + q.off * (1 - ss(u / 150)); }, over = (q, y) => way(y, lerp(q.c, q.c / most * 0.96, ss((y - q.py) / 60))), down = 1 - still;
  for (const p of B.plates.values()) { const e = later(t, Math.hypot(p.x / p.n - wx, p.y / p.n - wy) / BREAK.run); p.T_ = tailSeen(k, e); p.F_ = frontSeen(k, e); p.lag = lagOf(k, p.F_ - B.F0); p.Y = along(p, p); p.X = over(p, p.Y); p.a = p.turn * ss((p.Y - p.py) / 40); lies(p, p.X, p.Y, dips, ss((p.Y - p.py) / 26)); }
  for (const q of C) {
    const p = q.par, h = q.h, g = ss((t - p.when) / 0.45), g2 = ss((t - p.when + 0.1) / 1.1), dx = q.x - p.px, dy = q.y - p.py, c = Math.cos(p.a), s = Math.sin(p.a); let x = p.X + c * dx - s * dy, y = p.Y + s * dx + c * dy; if (g2 > 0) { const Y = along(q, p); x = lerp(x, over(q, Y), g2); y = lerp(y, Y, g2); }
    if (y < top - 8 || y > bottom + 14) { nothing(D, q.n); continue; }
    const u = Math.max(0, y - q.py), far = Math.hypot(q.x - wx, q.y - wy), go = ss(u / 12), e = 2, w = ss(u / 26), crumb = inLane(x, y) * ss((y - rest) / 24), worn = (1 - (0.12 + 0.55 * h[4] ** 0.7) * ss((u - 24 - 140 * h[1]) / 90)) * (1 - 0.72 * crumb), rock = g * w * (0.55 + 0.45 * Math.sin(u * (0.06 + 0.05 * h[2]) + 6 * h[3])); x += w * (parted(x, y) - x);
    const a0 = ss((t - far / BREAK.run) / 0.2), a1 = ss((t - p.when) / 0.3), own = highAt(x, y) - dips(x, y) + w * (2.3 * h[5] * h[5] * (1 - crumb) - 0.35), gx = lerp(lerp(q.gx, p.gx, go), (highAt(x + e, y) - highAt(x - e, y)) / (2 * e), g), gy = lerp(lerp(q.gy, p.gy, go), (highAt(x, y + e) - highAt(x, y - e)) / (2 * e), g), held = lerp(q.z0, p.z + p.gx * (x - p.X) + p.gy * (y - p.Y), go);
    turned(p.a + (h[0] - 0.5) * 3.4 * ss((u - 14) / 200) + (h[1] - 0.5) * 0.35 * g, (h[2] - 0.5) * lerp(1.1, 0.7, still) * rock, (h[3] - 0.5) * lerp(1.1, 0.7, still) * rock);
    put(D, q.n, q, x, y, lerp(held, own, g) + q.pil * (1 - ss(u / 34)) - 0.8 * still * h[1], worn, gx, gy, lerp(Math.max(0.12, q.dip), lerp(p.T, q.T, g), ss(u / 9)), a0, a1, 1 - ss((u - 60) / 90), 1 - go);
  }
  for (const q of B.rubble) {
    if (t < q.at) continue; let y = T + (F - T) * q.s - lag(q.c, Math.min(1, q.s)); if (q.s > 0.92) y += 7 * q.h2 * ss((F - B.F0) / 60) * (0.4 + 0.6 * down); if (y > q.stop) y = q.stop + 4 * (1 - Math.exp(-(y - q.stop) / 4)); if (y < top - 4 || y > bottom + 4) continue;
    const u = y - lerp(B.T0, B.F0, q.s), x = parted(way(y, q.c * lerp(1.25, 1, ss(u / 40))) + 0.8 * Math.sin(u * 0.045 + 6 * q.h1), y), r = q.r * ss((t - q.at) / 0.22) * (1 - 0.5 * inLane(x, y) * ss((y - rest) / 24)), quick = y > q.stop - 2 ? 0 : down, hop = quick * 2.0 * q.h3 * q.h3 * Math.abs(Math.sin(u * (0.035 + 0.03 * q.h1) + 6 * q.h2)); R.push(x, y, highAt(x, y) - dips(x, y), r, u * (0.09 + 0.08 * q.h2) + 6 * q.h1, q.h1, r * 0.35 + hop, litAt(x, y));
  }
  return B;
}
const PILE = { back: 27, on: 13, high: 3.4 };
export function poseSheet(B, t, top, bottom) {
  const { dips, C, from, to } = B, D = B.data || (B.data = new Float32Array(Math.max(1, C.length) * 20)), R = B.bits || (B.bits = []); R.length = 0; B.burst = [B.x, B.y, reachOf(t, true)];
  const E = t => { const u = clamp((t - 0.04) / 2.3, 0, 1); return 1 - (1 - u * u * (3 - 2 * u)) ** 1.35; }, share = y => clamp((y - from) / Math.max(20, to - from), 0, 1), end = y => lerp(to - PILE.back, to + PILE.on, share(y) ** 1.25) + 3 * Math.sin(y * 0.4), on = y => Math.max(0, end(y) - y);
  for (const p of B.plates.values()) { p.E = E(later(t, 0.9 * Math.hypot(p.x - B.x, p.y - B.y) / BREAK.thinRun)); p.D = on(p.y) * p.E * (0.94 + 0.10 * p.h); p.a = p.turn * ss(p.D / 26); lies(p, p.x, p.y + p.D, dips, 0.7 * ss(p.D / 14)); }
  for (const q of C) {
    const p = q.par, h = q.h, g = ss((t - p.when) / 0.6), g2 = ss((t - p.when + 0.1) / 1.2), c = Math.cos(p.a), s = Math.sin(p.a), dx = q.x - p.x, dy = q.y - p.y; let x = p.x + c * dx - s * dy, y = p.y + p.D + s * dx + c * dy; const Y = q.y + on(q.y) * p.E * (0.88 + 0.20 * h[0]); x = lerp(x, q.x + (h[1] - 0.5) * 7 * ss((Y - q.y) / 40), g2); y = lerp(y, Y, g2);
    if (y < top - 8 || y > bottom + 14) { nothing(D, q.n); continue; }
    const u = Math.max(0, y - q.y), far = Math.hypot(q.x - B.x, q.y - B.y), e = 2, w = ss(u / 14), up = ss((p.E - 0.55) / 0.45) * w, crumb = up * inLane(x, y) * ss((y - to + PILE.back + 14) / 16), worn = (1 - (0.10 + 0.50 * h[4]) * ss((t - 0.5 - 0.75 * h[4]) / 1.1)) * (1 - 0.72 * crumb), rock = g * w * (0.55 + 0.45 * Math.sin(u * 0.13 + 6 * h[3])); x += w * (parted(x, y) - x);
    const heap = up * PILE.high * h[5] * Math.max(0, 1 - ((y - to + 7) / 22) ** 2) * (1 - crumb), go = ss(u / 8), own = highAt(x, y) - dips(x, y) + w * (1.2 * h[5] * h[5] * (1 - crumb) - 0.15) + heap, gx = lerp(lerp(q.gx, p.gx, go), (highAt(x + e, y) - highAt(x - e, y)) / (2 * e), g), gy = lerp(lerp(q.gy, p.gy, go), (highAt(x, y + e) - highAt(x, y - e)) / (2 * e), g), held = lerp(q.z0, p.z + p.gx * (x - p.x) + p.gy * (y - p.y - p.D), go);
    turned(p.a + (h[0] - 0.5) * 1.7 * ss(u / 45) * g, (h[2] - 0.5) * 0.75 * rock + up * 0.75 * (h[2] - 0.35), (h[3] - 0.5) * 0.75 * rock + up * 0.6 * (h[4] - 0.5));
    put(D, q.n, q, x, y, lerp(held, own, g), worn, gx, gy, lerp(Math.max(0.1, q.dip), lerp(p.T, q.T, g), ss(u / 6)), ss((t - far / BREAK.thinRun) / 0.16), ss((t - p.when) / 0.28), 1, 1 - go);
  }
  for (const q of B.rubble) { const l = 0.9 * Math.hypot(q.px - B.x, q.py - B.y) / BREAK.thinRun, e = E(later(t, l)); if (t < q.at + l) continue; const y = q.py + on(q.py) * e * (0.72 + 0.34 * q.h2) + 2 * q.h1 * e, u = y - q.py, x = parted(q.px + (q.h1 - 0.5) * 8 * ss(u / 50), y); if (y < top - 4 || y > bottom + 4) continue; const r = q.r * ss((t - q.at - l) / 0.25), hop = 1.8 * q.h3 * Math.abs(Math.sin(u * 0.09 + 6 * q.h2)) * (1 - ss((t - 1.5) / 0.7)); R.push(x, y, highAt(x, y) - dips(x, y), r, u * 0.16 + 6 * q.h1, q.h1, r * 0.35 + hop, litAt(x, y)); }
  return B;
}

const LENS = `
uniform vec4 map, eye;
vec4 seen(vec3 p) { float h = p.z - eye.z, m = (eye.w - h) / eye.w; vec2 q = vec2(eye.x + (p.x - eye.x) / m, eye.y + (p.y - eye.y - h) / m); return vec4((map.x * q.x + map.y) * m, (map.z * q.y + map.w) * m, -(h + .2 * (p.y - eye.y)) / 600. * m, m); }
uniform vec4 room;
const vec2 FALL = vec2(${SUN[0]}, ${SUN[1]}); const float TOP = 40.;
vec4 thrown(vec3 p) { vec2 q = (p.xy + FALL * p.z - room.xy) * room.zw; return vec4(q * 2. - 1., 1. - 2. * clamp((p.z + 6.) / TOP, 0., 1.), 1.); }
vec3 turn(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
uniform bool shade;`;
export const SNOW_LIGHT = `
const vec3 SHADE = vec3(.585, .625, .745), DAY = vec3(.905, .868, .848);
vec3 lightOn(vec3 n, float lit, float open) { const vec3 S = normalize(vec3(${-SUN[0]}, ${-SUN[1]}, 1.)); float d = max(0., dot(n, S)) / S.z; vec3 a = SHADE * (.93 + .07 * n.z + .10 * dot(n.xy, S.xy)) * mix(vec3(1.), vec3(.97, 1.01, 1.06), .8 * (1. - max(0., n.z))) + .15 * lit * (1. - max(0., n.z)) * vec3(.9, .8, .7); return a * mix(vec3(.80, .86, .95), vec3(1.), open) + (DAY - SHADE) * min(d, 1.25 + .3 * d) * lit; }
vec3 soften(vec3 c) { return mix(c, 1. - exp(-(c - .84) / .20) * .16, step(.84, c)); }`;
const SHADOW = `
uniform highp sampler2DShadow dark; uniform vec4 room; const vec2 FALL = vec2(${SUN[0]}, ${SUN[1]}); const float TOP = 40.;
float sunAt(vec3 p, float up) { if (room.z <= 0.) return 1.; vec2 q = (p.xy + FALL * p.z - room.xy) * room.zw; if (q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1.) return 1.; float z = 1. - clamp((p.z + up + 6.) / TOP, 0., 1.); vec2 e = .7 * room.zw / vec2(7.7); return .25 * (texture(dark, vec3(q + e * vec2(-1., -.4), z)) + texture(dark, vec3(q + e * vec2(.4, -1.), z)) + texture(dark, vec3(q + e * vec2(1., .4), z)) + texture(dark, vec3(q + e * vec2(-.4, 1.), z))); }`;
export const SHADOW_GLSL = SHADOW;
const VS_BLOCK = `#version 300 es
precision highp float; precision highp sampler2D;
layout(location = 0) in vec4 a;
layout(location = 1) in vec4 b;
layout(location = 2) in float c;
uniform sampler2D where; ${LENS}
out vec3 n, at; out vec2 cut; flat out vec4 k; out float low;
void main() {
  int i = int(b.y + .5); vec4 A = texelFetch(where, ivec2(0, i), 0), Q = texelFetch(where, ivec2(1, i), 0), B = texelFetch(where, ivec2(2, i), 0), C = texelFetch(where, ivec2(3, i), 0); float ring = mod(b.x, 4.), open = b.x > 3.5 ? C.y : C.z, T = C.x, sh = .46 * open * min(1., T);
  if (A.w < .01 || C.y <= (shade ? .55 : 0.)) { gl_Position = vec4(2., 2., 2., 1.); return; }
  vec2 p = mix(a.xy, a.zw, ring < .5 ? open : ring < 1.5 ? .28 * open : .5 * open); vec3 v = vec3(p, ring < .5 ? T : ring < 1.5 ? T - sh : -.15 * open), m = b.zw == vec2(0.) ? vec3(0., 0., 1.) : ring < .5 ? vec3(b.zw * open, 1.) : vec3(b.zw, 0.);
  cut = vec2(0.); low = ring > 1.5 ? 1. : 0.; v.z -= .5 * T; v = turn(Q, v * A.w); v.z += .5 * T * A.w + dot(v.xy, B.xy) + c * texelFetch(where, ivec2(4, i), 0).x; n = turn(Q, ring < .5 ? normalize(m + vec3(p * .16 * open * (1. - C.w * .6), 0.)) : m); at = vec3(A.xy + v.xy, v.z); cut = p; k = vec4(B.zw, C.w, float(i)); vec3 w = vec3(at.xy, A.z + v.z); at.z -= dot(v.xy, B.xy); gl_Position = shade ? thrown(at) : seen(w);
}`;
const VS_FIXED = `#version 300 es
precision highp float;
layout(location = 0) in vec4 a; layout(location = 1) in vec4 b;
${LENS}
out vec3 n, at; out vec2 cut; flat out vec4 k; out float low;
void main() { n = b.xyz; at = vec3(a.xy, a.w); cut = a.xy; low = b.w; k = vec4(-1., 1., 1., 0.); gl_Position = shade ? thrown(at) : seen(a.xyz); }`;
const FS_BLOCK = `#version 300 es
precision highp float;
in vec3 n, at; in vec2 cut; flat in vec4 k; in float low; out vec4 o; uniform bool shade, fixd; uniform sampler2D own0, own1, own2, lump, where; uniform vec4 org; uniform vec3 has;
${SHADOW} ${SNOW_LIGHT}
vec3 paint(vec2 p) { vec2 a = (p - org.xy) * org.zw; float i = floor(a.y); a.y -= i; return i < .5 ? textureLod(own0, a, 0.).rgb : i < 1.5 ? textureLod(own1, a, 0.).rgb : textureLod(own2, a, 0.).rgb; }
float there(vec2 p) { float i = floor((p.y - org.y) * org.w); return i < -.5 || i > 2.5 ? 0. : i < .5 ? has.x : i < 1.5 ? has.y : has.z; }
uniform float lit0; uniform vec3 burst;
void main() {
  if (fixd && distance(cut, burst.xy) > burst.z) discard; if (shade) { o = vec4(1.); return; } vec2 rest = cut; if (!fixd) { rest = cut + texelFetch(where, ivec2(5, int(k.w + .5)), 0).xy; }
  vec3 m = normalize(n); float side = smoothstep(.75, .35, m.z), lit = fixd ? lit0 : k.x, sun = sunAt(at, .10 + .25 * side), keep = k.z * there(rest); vec4 g = texture(lump, (rest + vec2(0., at.z * 1.7)) * .11), f = texture(lump, rest * .33 + at.z * .5);
  if (fixd && side < .5) { o = vec4(paint(rest), 1.); if (keep < .5) discard; return; }
  vec3 tint = vec3(1.); if (side < .99 && keep > .01) { vec3 c = paint(rest) / mix(SHADE, DAY, k.y); tint = mix(vec3(1.), clamp(c, .2, 1.25), keep * (1. - side)); }
  float seam = .5 + .5 * sin(at.z * 9. + 5. * g.b + k.w * 2.3); tint *= mix(1. + (1. - keep) * (.05 * (g.b - .42) + .04 * (f.a - .5)), .97 + .05 * seam + .08 * (g.b - .42) + .03 * (f.a - .5), side);
  float open = mix(1., mix(1., .40, low * low), side); m = normalize(m + (1. - .8 * keep * (1. - side)) * vec3((g.rg - vec2(.5)) * mix(.12, .45, side) + (f.rg - vec2(.5)) * .16, 0.)); vec3 c = lightOn(m, lit * sun, open) * tint; o = vec4(soften(c), 1.);
}`;
const VS_BIT = `#version 300 es
precision highp float;
layout(location = 0) in vec3 a; layout(location = 1) in vec4 b; layout(location = 2) in vec4 c;
${LENS}
out vec3 at; flat out vec2 k;
void main() { float s = c.y * 6.283, h = fract(c.y * 17.3), t = c.x; vec4 q = vec4(sin(t * .5) * normalize(vec3(cos(s), sin(s) * .5 + .3, .4 * sin(s * 3.))), cos(t * .5)); vec3 v = a * (1. + .35 * sin(a.yzx * 3.1 + s * 7.)) * b.w * vec3(1.15 + .4 * h, .95, .62 + .35 * fract(h * 7.)); v = turn(q, v); at = vec3(b.xy + v.xy, c.z + v.z); k = vec2(c.w, c.y); gl_Position = shade ? thrown(at) : seen(vec3(at.xy, b.z + at.z)); }`;
const FS_BIT = `#version 300 es
precision highp float;
in vec3 at; flat in vec2 k; out vec4 o; uniform bool shade; ${SHADOW} ${SNOW_LIGHT}
void main() { if (shade) { o = vec4(1.); return; } vec3 m = normalize(cross(dFdx(at), dFdy(at))); if (m.z < 0.) m = -m; m = normalize(m + vec3(0., 0., .25)); o = vec4(soften(lightOn(m, k.x * sunAt(at, .25), .45 + .55 * smoothstep(-.3, .7, at.z)) * (.97 + .06 * k.y)), 1.); }`;
const VS_DUST = `#version 300 es
precision highp float;
layout(location = 0) in vec2 a; layout(location = 1) in vec4 b; layout(location = 2) in vec4 c;
${LENS}
out vec2 p; flat out vec4 k;
void main() { p = a; k = c; vec4 q = seen(b.xyz), e = seen(b.xyz + vec3(b.w, 0., 0.)); float r = e.x / e.w - q.x / q.w; vec2 a = c.y > 1. ? mat2(.94, .34, -.34, .94) * (a * vec2(.55, 2.6)) : a;
  gl_Position = vec4(q.xy / q.w + r * vec2(a.x, -a.y * abs(map.z / map.x)), 0., 1.); }`;
const FS_DUST = `#version 300 es
precision highp float;
in vec2 p; flat in vec4 k; out vec4 o; uniform sampler2D lump; ${SNOW_LIGHT}
void main() {

  float r = length(p); if (r > 1.) discard; vec2 s = vec2(fract(k.y * 7.7), fract(k.y * 13.1)), q = p * .20 + s; vec4 u = textureLod(lump, q, 3.4), v = textureLod(lump, q * 2.1 + s.yx + .22 * (u.xy - .5), 2.5), w = textureLod(lump, q * 4.7 + .25 * (v.xy - .5), 1.5);
  float f = .50 * (u.b - .42) + .32 * (v.b - .42) + .20 * (w.b - .42), away = 1. - smoothstep(.45, 1., r), a = k.y > 1. ? smoothstep(.0, 1.3, (1. - r) * (1. + 4.5 * (textureLod(lump, p * vec2(.30, .10) + s, 2.6).b - .42))) * k.x : smoothstep(.10, .95, (1. - r) * 1.05 + 3.4 * f - .42 * k.w) * away * k.x;
  vec2 n = p * .55 + 1.7 * (u.xy - .5) + 1.1 * (v.xy - .5); vec3 c = lightOn(normalize(vec3(n, .75)), k.z * .9, 1.) * 1.03; c = mix(c, mix(SHADE * 1.14, DAY * 1.05, k.z), .45) * (1. + .22 * f);
  o = vec4(soften(c) * a, a);
}`;

const LUMP = (() => { const p = (1 + Math.sqrt(5)) / 2, V = [[-1, p, 0], [1, p, 0], [-1, -p, 0], [1, -p, 0], [0, -1, p], [0, 1, p], [0, -1, -p], [0, 1, -p], [p, 0, -1], [p, 0, 1], [-p, 0, -1], [-p, 0, 1]].map(v => v.map(c => c / 1.902)), F = [0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8, 3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1]; return new Float32Array(F.flatMap(i => V[i])); })();
const SIZE = [1024, 1536];

export function piecesGL(gl, lump) {
  const make = (vs, fs) => { const sh = (type, src) => { const q = gl.createShader(type); gl.shaderSource(q, src); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(q)); return q; }, p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const q = gl.getActiveUniform(p, i).name; u[q.replace('[0]', '')] = gl.getUniformLocation(p, q); } return { p, u }; };
  const block = make(VS_BLOCK, FS_BLOCK), fixed = make(VS_FIXED, FS_BLOCK), bit = make(VS_BIT, FS_BIT), dust = make(VS_DUST, FS_DUST), MESH = new Map(), buf = (data, type = gl.STATIC_DRAW) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, type); return b; };
  const dark = gl.createTexture(), fbo = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, dark); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT16, ...SIZE); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, dark, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const many = (shape, n) => { const vao = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(vao); buf(shape); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, n, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, b); for (const i of [1, 2]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, (i - 1) * 16); gl.vertexAttribDivisor(i, 1); } gl.bindVertexArray(null); return { vao, b, n: 0, size: 0, corners: shape.length / n }; }, bits = many(LUMP, 3), puffs = many(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), 2);
  const fill = (m, data, n) => { m.n = n; if (!n) return; gl.bindBuffer(gl.ARRAY_BUFFER, m.b); if (m.size < data.length) { m.size = data.length; gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW); } else gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, n * 8); };
  let store = new Float32Array(8 * 1024);
  function mesh(B) {
    let q = MESH.get(B.key); if (q) return q; let V = 0; for (const c of B.C) V += c.V.length; V = new Float32Array(V * 15 * 9); let o_ = 0; const v = (o, i, ring, n, nx, ny) => { V[o_++] = o[0]; V[o_++] = o[1]; V[o_++] = i[0]; V[o_++] = i[1]; V[o_++] = ring; V[o_++] = n; V[o_++] = nx; V[o_++] = ny; V[o_++] = o[3] || 0; };
    for (const c of B.C) {
      const P = c.V, m = P.length, I = P.map((p, a) => { const l = Math.hypot(p[0], p[1]), w = Math.max(0.5, 1 - 0.50 / Math.max(0.6, l)); return [p[0] * w, p[1] * w]; });
      const E = P.map(p => (p[2] && B.plateOf(p[2][0], p[2][1]) === c.plate ? 0 : 4)), at = P.map((_, a) => Math.max(E[a], E[(a + m - 1) % m]));
      for (let a = 0; a < m; a++) {
        const b = (a + 1) % m, A = P[a], D = P[b], ea = at[a], eb = at[b], dx = D[0] - A[0], dy = D[1] - A[1], l = Math.hypot(dx, dy) || 1, nx = dy / l, ny = -dx / l, s = nx * A[0] + ny * A[1] < 0 ? -1 : 1, X = nx * s, Y = ny * s;
        const S = 0.7, p = (o, i, ring, x, y) => v(o, i, ring, c.n, x, y); p([0, 0], [0, 0], 0, 0, 0); p(A, I[a], ea, 0, 0); p(D, I[b], eb, 0, 0);
        p(A, I[a], ea, X * S, Y * S); p(A, I[a], 1 + ea, X, Y); p(D, I[b], 1 + eb, X, Y); p(A, I[a], ea, X * S, Y * S); p(D, I[b], 1 + eb, X, Y); p(D, I[b], eb, X * S, Y * S);
        p(A, I[a], 1 + ea, X, Y); p(A, I[a], 2 + ea, X, Y); p(D, I[b], 2 + eb, X, Y); p(A, I[a], 1 + ea, X, Y); p(D, I[b], 2 + eb, X, Y); p(D, I[b], 1 + eb, X, Y);
      }
    }
    const W = [], top = (x, y) => highAt(x, y) + (B.k >= 0 ? pilAt(B.k, x, y) : 0), w = (x, y, z, up, nx, ny, nz, d) => W.push(x, y, z, up, nx, ny, nz, d); for (const c of B.rim) { let near = 0; for (const p of c.V) near = Math.max(near, B.dips(c.x + p[0], c.y + p[1])); if (near < 0.25) continue; const z0 = top(c.x, c.y) + 0.12; c.V.forEach((p, a) => { const d = c.V[(a + 1) % c.V.length]; w(c.x, c.y, z0, 0, 0, 0, 1, 0); for (const e of [p, d]) w(c.x + e[0], c.y + e[1], top(c.x + e[0], c.y + e[1]) + 0.12, 0, 0, 0, 1, 0); }); }
    for (const [x0, y0, x1, y1] of B.cut) { const a = top(x0, y0) + 0.12, b = top(x1, y1) + 0.12, da = B.dips(x0, y0) + (B.k >= 0 ? pilAt(B.k, x0, y0) : 0) + 0.3, db = B.dips(x1, y1) + (B.k >= 0 ? pilAt(B.k, x1, y1) : 0) + 0.3; if (da < 0.5 && db < 0.5) continue; const l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l, ny = (x1 - x0) / l; w(x0, y0, a, 0, nx, ny, 0, 0); w(x0, y0, a - da, -da, nx, ny, 0, 1); w(x1, y1, b - db, -db, nx, ny, 0, 1); w(x0, y0, a, 0, nx, ny, 0, 0); w(x1, y1, b - db, -db, nx, ny, 0, 1); w(x1, y1, b, 0, nx, ny, 0, 0); }
    const lay = (data, size) => { const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const b = buf(data instanceof Float32Array ? data : new Float32Array(data)); for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, size * 4, i * 16); } if (size > 8) { gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 1, gl.FLOAT, false, size * 4, 32); } gl.bindVertexArray(null); return { vao, b, n: data.length / size }; };
    const where = gl.createTexture(), n = Math.max(1, B.C.length); gl.bindTexture(gl.TEXTURE_2D, where); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, 6, n); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    const rest = new Float32Array(n * 4); B.C.forEach(c => rest.set([c.x, c.y, 0, 0], c.n * 4)); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.texSubImage2D(gl.TEXTURE_2D, 0, 5, 0, 1, n, gl.RGBA, gl.FLOAT, rest); MESH.set(B.key, q = { V: lay(V, 9), W: lay(W, 8), where, used: 0 }); return q;
  }
  const drop = key => { const q = MESH.get(key); MESH.delete(key); for (const m of [q.V, q.W]) { gl.deleteVertexArray(m.vao); gl.deleteBuffer(m.b); } gl.deleteTexture(q.where); };
  const set = (P, E, shade) => { gl.useProgram(P.p); const { u } = P; if (u.map) gl.uniform4fv(u.map, E.map); if (u.eye) gl.uniform4fv(u.eye, E.eye); if (u.room) gl.uniform4fv(u.room, E.room); if (u.shade) gl.uniform1i(u.shade, shade ? 1 : 0); if (u.dark) gl.uniform1i(u.dark, 5); if (u.lump) gl.uniform1i(u.lump, 3); if (u.where) gl.uniform1i(u.where, 6); };
  const piece = (B, q, E, shade) => { set(block, E, shade); gl.uniform1i(block.u.fixd, 0); paint(block, B, E, shade); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, q.where); gl.bindVertexArray(q.V.vao); gl.drawArrays(gl.TRIANGLES, 0, q.V.n); };
  const paint = (P, B, E, shade) => { if (shade) return; const { u } = P, i = clamp(Math.floor((B.y0 - 8 - E.y0) / E.strip), 0, 1e4), has = [0, 1, 2].map(j => E.tex(i + j)); has.forEach((t, j) => { gl.activeTexture(gl.TEXTURE0 + [0, 1, 4][j]); gl.bindTexture(gl.TEXTURE_2D, t || E.none); }); gl.uniform1i(u.own0, 0); gl.uniform1i(u.own1, 1); gl.uniform1i(u.own2, 4); gl.uniform4f(u.org, E.x0, E.y0 + i * E.strip, 1 / E.wide, 1 / E.strip); gl.uniform3f(u.has, ...has.map(t => (t ? 1 : 0))); };
  const stay = (B, q, E, shade) => { if (!q.W.n) return; set(fixed, E, shade); gl.uniform1i(fixed.u.fixd, 1); gl.uniform3f(fixed.u.burst, ...(B.burst || [0, 0, 0])); gl.uniform1f(fixed.u.lit0, B.lit ?? (B.lit = litAt((B.C[0] || { x: 50 }).x, B.y0 + 6))); paint(fixed, B, E, shade); gl.bindVertexArray(q.W.vao); gl.drawArrays(gl.TRIANGLES, 0, q.W.n); };
  return {
    dark, room: [0, 0, 0, 0], soon: L => { for (const B of L) mesh(B).used = 0; },
    shade(L, E) {
      for (const [key, q] of MESH) if (!L.some(B => B.key === key) && ++q.used > 240) drop(key); let n = 0; for (const B of L) { const q = mesh(B); q.used = 0; n += B.bits.length / 8; gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, q.where); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); if (B.C.length) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 5, B.C.length, gl.RGBA, gl.FLOAT, B.data); }
      if (store.length < n * 8) store = new Float32Array(n * 12); let o = 0; for (const B of L) { store.set(B.bits, o); o += B.bits.length; } fill(bits, store, n);
      if (!L.length) { E.room = this.room = [0, 0, 0, 0]; return; } E.room = this.room = [-16, E.top - 6, 1 / 132, 1 / (E.bottom - E.top + 30)]; gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, ...SIZE); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.disable(gl.BLEND); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, null);
      for (const B of L) { const q = mesh(B); stay(B, q, E, true); piece(B, q, E, true); } if (bits.n) { set(bit, E, true); gl.bindVertexArray(bits.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, bits.corners, bits.n); } gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    },
    draw(L, dustIn, E) {
      if (L.length) { gl.depthFunc(gl.LEQUAL); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, dark); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, lump); for (const B of L) { const q = mesh(B); stay(B, q, E, false); piece(B, q, E, false); } if (bits.n) { set(bit, E, false); gl.bindVertexArray(bits.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, bits.corners, bits.n); } }
      if (dustIn.length) { fill(puffs, new Float32Array(dustIn), dustIn.length / 8); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, lump); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); set(dust, E, false); gl.bindVertexArray(puffs.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, puffs.n); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); } gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE0);
    },
  };
}
