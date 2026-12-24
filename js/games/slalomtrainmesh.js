export const RIG = { still: 0, wheel: 1, rod: 2, main: 3 };
export const CARS = ['coach0', 'coach1', 'coach2', 'coach3', 'coach4', 'tender', 'engine'];
const MADE = { boards: 1, iron: 2, roof: 3 };

const TAU = Math.PI * 2, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, t) => { t = clamp((t - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const dice = seed => { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = v => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const spot = (i, j, k) => { const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
const noise = (x, y, k) => { const i = Math.floor(x), j = Math.floor(y), u = ss(0, 1, x - i), v = ss(0, 1, y - j); return lerp(lerp(spot(i, j, k), spot(i + 1, j, k), u), lerp(spot(i, j + 1, k), spot(i + 1, j + 1, k), u), v); };
const cloud = (x, y, k) => 0.5 * noise(x, y, k) + 0.27 * noise(x * 2.1 + 5, y * 2.1, k + 1) + 0.15 * noise(x * 4.3, y * 4.3 + 9, k + 2) + 0.08 * noise(x * 8.7, y * 8.7, k + 3);

const PAINT = '#5a2219', DEEP = '#3a1510', FRAME = '#33190f', LINE = '#94723a', DARK = '#1d1a1c', IRON = '#26272a', SMOKE = '#3b3b3f', BLACK = '#17181b', BRASS = '#7d6233', WOOD = '#5d3a22', STEEL = '#87837c', WHITE = '#eef2fb';
export const HALF = 28, BODY = 24, INN = 6.9, OUT = 7.25, N8 = 8;

class Shape {
  constructor(book) { this.book = book; this.v = []; this.t = []; this.g = []; }
  corner(o) { this.v.push(o); return this.v.length - 1; }
  sheet(w, h, m, k, f, o = {}) {
    const c = this.book.chart(w, h, o.dots, o.glass), base = this.v.length, P = [];
    for (let i = 0; i <= m; i++) for (let j = 0; j <= k; j++) P.push(f(i / m, j / k));
    const at = (i, j) => P[clamp(i, 0, m) * (k + 1) + clamp(j, 0, k)], wrap = (i, j) => (o.round ? P[clamp(i, 0, m) * (k + 1) + ((j % k) + k) % k] : at(i, j));
    for (let i = 0; i <= m; i++) for (let j = 0; j <= k; j++) {
      const p = at(i, j); let n;
      if (o.n) n = typeof o.n === 'function' ? o.n(i / m, j / k, p) : o.n;
      else { n = unit(cross(sub(at(i + 1, j), at(i - 1, j)), sub(wrap(i, j + 1), wrap(i, j - 1)))); if (o.out && n[0] * (p[0] - o.out[0]) + n[1] * (p[1] - o.out[1]) + n[2] * (p[2] - o.out[2]) < 0) n = n.map(q => -q); if (o.up && n[2] < 0) n = n.map(q => -q); }
      const col = typeof o.col === 'function' ? o.col(i / m, j / k, p) : o.col;
      this.corner({ p, n, c, s: i / m, t: j / k, col: col || '#888888', snow: typeof o.snow === 'function' ? o.snow(i / m, j / k, p) : o.snow || 0, gloss: o.gloss || 0, glow: o.glow || 0, mat: o.mat || 0, rig: o.rig || 0, piv: typeof o.piv === 'function' ? o.piv(i / m, j / k, p) : o.piv || [0, 0, 0] });
      if (i < m && j < k) { const q = base + i * (k + 1) + j; (o.glass ? this.g : this.t).push([q, q + k + 1, q + 1], [q + 1, q + k + 1, q + k + 2]); }
    }
    return this;
  }
  box(x0, x1, y0, y1, z0, z1, col, o = {}) {
    if (y0 > y1) [y0, y1] = [y1, y0]; if (x0 > x1) [x0, x1] = [x1, x0]; const no = o.no || '', L = x1 - x0, W = y1 - y0, H = z1 - z0, q = { col, ...o };
    if (!no.includes('z+')) this.sheet(L, W, 1, 1, (u, v) => [lerp(x0, x1, u), lerp(y0, y1, v), z1], { ...q, n: [0, 0, 1] });
    if (!no.includes('z-') && o.under) this.sheet(L, W, 1, 1, (u, v) => [lerp(x0, x1, u), lerp(y0, y1, v), z0], { ...q, n: [0, 0, -1] });
    if (!no.includes('y+')) this.sheet(L, H, 1, 1, (u, v) => [lerp(x0, x1, u), y1, lerp(z0, z1, v)], { ...q, n: [0, 1, 0] });
    if (!no.includes('y-')) this.sheet(L, H, 1, 1, (u, v) => [lerp(x0, x1, u), y0, lerp(z0, z1, v)], { ...q, n: [0, -1, 0] });
    if (!no.includes('x+')) this.sheet(W, H, 1, 1, (u, v) => [x1, lerp(y0, y1, u), lerp(z0, z1, v)], { ...q, n: [1, 0, 0] });
    if (!no.includes('x-')) this.sheet(W, H, 1, 1, (u, v) => [x0, lerp(y0, y1, u), lerp(z0, z1, v)], { ...q, n: [-1, 0, 0] });
    return this;
  }
  tube(P, r, k, col, o = {}) {
    const n = P.length, R = i => (Array.isArray(r) ? r[i] : r), len = [0]; for (let i = 1; i < n; i++) len.push(len[i - 1] + Math.hypot(...sub(P[i], P[i - 1])));
    const F = P.map((p, i) => { const T = unit(sub(P[Math.min(n - 1, i + 1)], P[Math.max(0, i - 1)])), A = unit(cross(T, Math.abs(T[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1])); return [T, A, cross(T, A)]; }), most = Math.max(...P.map((_, i) => R(i)));
    const ring = (i, a, s = 1) => { const [, A, B] = F[i], c = Math.cos(a) * R(i) * s, d = Math.sin(a) * R(i) * s; return [P[i][0] + A[0] * c + B[0] * d, P[i][1] + A[1] * c + B[1] * d, P[i][2] + A[2] * c + B[2] * d]; };
    const slope = i => { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), l = len[b] - len[a] || 1; return (R(a) - R(b)) / l; };
    this.sheet(Math.max(0.2, len[n - 1]), TAU * most * (o.thin || 1), n - 1, k, (u, v) => ring(Math.round(u * (n - 1)), v * TAU), { col, ...o, round: 1, n: (u, v) => { const i = Math.round(u * (n - 1)), [T, A, B] = F[i], c = Math.cos(v * TAU), d = Math.sin(v * TAU), s = slope(i); return unit([A[0] * c + B[0] * d + T[0] * s, A[1] * c + B[1] * d + T[1] * s, A[2] * c + B[2] * d + T[2] * s]); } });
    if (o.caps !== false) for (const e of o.caps || [0, n - 1]) if (R(e) > 0.08) this.disc(P[e], F[e][1], F[e][2], F[e][0].map(q => (e ? q : -q)), R(e), k, { col, ...o });
    return this;
  }
  disc(c, A, B, n, r, k, o) { const w = r * 1.8; return this.sheet(w, w, 1, k, (u, v) => { const a = v * TAU; return [0, 1, 2].map(i => c[i] + (A[i] * Math.cos(a) + B[i] * Math.sin(a)) * r * u); }, { ...o, n, polar: 1 }); }
  ball(c, r, col, o = {}) { const [m, k] = o.parts || [5, 8]; return this.sheet((r[0] + r[2]) * 1.5, (r[0] + r[1]) * 3, m, k, (u, v) => { const a = u * Math.PI, b = v * TAU; return [c[0] + r[0] * Math.sin(a) * Math.cos(b), c[1] + r[1] * Math.sin(a) * Math.sin(b), c[2] + r[2] * Math.cos(a)]; }, { col, ...o, n: (u, v) => { const a = u * Math.PI, b = v * TAU; return unit([Math.sin(a) * Math.cos(b) / r[0], Math.sin(a) * Math.sin(b) / r[1], Math.cos(a) / r[2]]); } }); }
  stamp(S, x, y, z, a = 0, s = 1) {
    const c = Math.cos(a), d = Math.sin(a), base = this.v.length, turn = ([p, q, r]) => [p * c - q * d, p * d + q * c, r], first = !S.used; S.used = 1;
    for (const q of S.v) { const p = turn(q.p), piv = q.rig === RIG.wheel ? [x + turn([q.piv[0], 0, 0])[0], q.piv[1], z + q.piv[2]] : q.piv; this.v.push({ ...q, p: [x + p[0] * s, y + p[1] * s, z + p[2] * s], n: turn(q.n), piv, again: q.again || !first }); }
    for (const k of ['t', 'g']) for (const f of S[k]) this[k].push(f.map(i => i + base));
    return this;
  }
}

export const PAGE = 1792;
const FINE = 1.3;
class Book {
  constructor() { this.charts = []; }
  chart(w, h, dots = N8, glass = '') { dots *= FINE; this.charts.push({ glass, size: [w, h], w: Math.max(2, Math.ceil(w * dots)), h: Math.max(2, Math.ceil(h * dots)) }); return this.charts.length - 1; }
  shape() { return new Shape(this); }
  pack(W = PAGE) {
    const Q = this.charts.map((c, i) => { const flip = c.h > c.w; return { i, flip, w: (flip ? c.h : c.w) + 2, h: (flip ? c.w : c.h) + 2 }; }).sort((a, b) => b.h - a.h || b.w - a.w || a.i - b.i), rows = []; let y = 0;
    for (const q of Q) { let r = rows.find(o => W - o.x >= q.w && q.h <= o.h && q.h > o.h * 0.6) || null; if (!r) r = rows.find(o => W - o.x >= q.w && q.h <= o.h && o.h < 12) || null; if (!r) { rows.push(r = { x: 0, y, h: q.h }); y += q.h; } const c = this.charts[q.i]; c.x = r.x + 1; c.y = r.y + 1; c.flip = q.flip; r.x += q.w; }
    this.high = y; return this;
  }
  at(c, s, t) { const q = this.charts[c], [a, b] = q.flip ? [t, s] : [s, t], w = q.flip ? q.h : q.w, h = q.flip ? q.w : q.h; return [(q.x + 0.5 + a * (w - 1)) / PAGE, (q.y + 0.5 + b * (h - 1)) / PAGE]; }
}

function axle(B, r, y, col, spokes, dots = 5) {
  const S = B.shape(), q = { rig: RIG.wheel, piv: [0, r, r], dots };
  S.tube([[0, -y, r], [0, y, r]], 0.3, 6, '#2a2624', { ...q, caps: false });
  for (const s of [-1, 1]) {
    const a = s * (y - 0.75), b = s * y; S.tube([[0, a - s * 0.3, r], [0, a, r], [0, b, r]], [r + 0.02, r - 0.12, r - 0.12], 22, '#5c5753', { ...q, caps: false, gloss: 0.5 });
    if (!spokes) { S.disc([0, b, r], [1, 0, 0], [0, 0, 1], [0, s, 0], r - 0.12, 22, { ...q, col: (u) => (u > 0.5 ? '#5b5652' : '#332c29') }); S.tube([[0, b, r], [0, b + s * 0.3, r]], 0.55, 9, '#4f4a46', { ...q, gloss: 0.4 }); continue; }
    S.disc([0, a + s * 0.1, r], [1, 0, 0], [0, 0, 1], [0, s, 0], r - 0.2, 22, { ...q, col: '#0f0e0f' });
    S.tube([[0, a, r], [0, b + s * 0.05, r]], [r * 0.99, r * 0.99], 22, '#6d6863', { ...q, caps: false }); S.sheet(TAU * r, 0.5, 22, 1, (u, v) => [Math.cos(u * TAU) * (r - 0.1 - 0.46 * v), b + s * 0.05, r + Math.sin(u * TAU) * (r - 0.1 - 0.46 * v)], { ...q, col: (u, v) => (v < 0.5 ? '#75706a' : col), n: [0, s, 0], gloss: 0.4 });
    for (let k = 0; k < spokes; k++) { const g = (k / spokes) * TAU, c = Math.cos(g), d = Math.sin(g); S.tube([[c * 0.4, b - s * 0.1, r + d * 0.4], [c * (r - 0.4), b - s * 0.1, r + d * (r - 0.4)]], 0.15, 4, col, { ...q, caps: false, dots: 3 }); }
    if (r > 3) S.sheet(3, 1.1, 8, 1, (u, v) => { const a_ = -Math.PI / 2 + (u - 0.5) * 1.7, R = r - 0.5 - 1.05 * v; return [Math.cos(a_) * R, b + s * 0.02, r + Math.sin(a_) * R]; }, { ...q, col, n: [0, s, 0], gloss: 0.3 });
    S.tube([[0, b - s * 0.2, r], [0, b + s * 0.3, r]], 0.6, 10, '#5b5752', { ...q, gloss: 0.6 });
  }
  return S;
}
const icicle = (S, x, y, z, l, r) => S.tube([[x, y, z], [x, y, z - l * 0.5], [x, y, z - l]], [r, r * 0.6, 0.02], 5, '#cfe4f4', { dots: 3, caps: false, gloss: 1 });
function lantern(B) { const S = B.shape(); S.box(-0.36, 0.36, -0.36, 0.36, 0, 0.2, BLACK, { dots: 5, under: 1 }); S.box(-0.3, 0.3, -0.3, 0.3, 0.2, 0.95, '#e0a050', { dots: 6, glow: 1.9 }); S.tube([[0, 0, 0.95], [0, 0, 1.2], [0, 0, 1.45]], [0.5, 0.3, 0.1], 8, BLACK, { dots: 5, snow: 0.5 }); return S; }
function laden(S, x0, x1, w, m, k, top, snow, col, o = {}) {
  return S.sheet(x1 - x0, 2 * w, m, k, (u, v) => { const x = lerp(x0, x1, u), y = lerp(-w, w, v), d = snow(x, y); return [x, y, top(y, x) + 0.9 * d * ss(0.1, 0.5, d)]; }, { up: 1, dots: 9, gloss: 0.06, mat: MADE.roof, col: typeof col === 'function' ? (u, v, p) => col(p[0], p[1]) : col, snow: (u, v, p) => snow(p[0], p[1]), ...o });
}

const WINDOWS = { cars: Array.from({ length: 8 }, (_, i) => [-21.6 + i * 5.55, 4.3]), saloon: Array.from({ length: 4 }, (_, i) => [-20.6 + i * 10.4, 9.2]), van: [[-21, 3.6], [-15.6, 3.6], [12.2, 3.6], [17.6, 3.6]] };
const FLOOR = 5.3, Z0 = 7.5, Z1 = 12.1;
function side(B, kind) {
  const S = B.shape(), y = INN, ws = WINDOWS[kind], g = dice(21 + kind.length), wall = (a, b, z0, z1, col, o = {}) => S.sheet(b - a, z1 - z0, 1, 1, (u, v) => [lerp(a, b, u), y, lerp(z0, z1, v)], { col, n: [0, 1, 0], gloss: 0.22, mat: MADE.boards, ...o }), rib = (a, b, z0, z1, col, t = 0.14, o = {}) => S.box(a, b, y, y + t, z0, z1, col, { no: 'y-', under: 1, dots: 6, gloss: 0.3, ...o });
  wall(-BODY, BODY, 3.4, Z0, PAINT); wall(-BODY, BODY, Z1, 14.3, PAINT);
  let x = -BODY; for (const [a, w] of ws) { wall(x, a, Z0, Z1, PAINT); x = a + w; } wall(x, BODY, Z0, Z1, PAINT);
  rib(-BODY, BODY, 6.6, 7.1, DEEP, 0.16); rib(-BODY, BODY, 6.98, 7.08, LINE, 0.19, { dots: 5 }); rib(-BODY, BODY, 12.55, 12.9, DEEP, 0.14); rib(-BODY, BODY, 13.72, 13.8, LINE, 0.05, { dots: 5 }); rib(-BODY, BODY, 3.4, 3.8, DARK, 0.12);
  for (const s of [-1, 1]) rib(s > 0 ? BODY - 0.5 : -BODY, s > 0 ? BODY : -BODY + 0.5, 3.4, 14.2, DEEP, 0.18);
  for (const [a, w] of ws) {
    const b = a + w, d = 0.7, shut = g() < 0.3 ? 0.35 + 0.5 * g() : 0;
    S.sheet(w, d, 1, 1, (u, v) => [lerp(a, b, u), y - d * v, Z0], { col: WOOD, n: [0, 0, 1], gloss: 0.2 }); for (const [q, s] of [[a, 1], [b, -1]]) S.sheet(d, Z1 - Z0, 1, 1, (u, v) => [q, y - d * u, lerp(Z0, Z1, v)], { col: WOOD, n: [s, 0, 0] });
    for (const [p, q, r, s, t] of [[a - 0.32, b + 0.32, Z0 - 0.36, Z0, 0.42], [a - 0.32, b + 0.32, Z1, Z1 + 0.28, 0.24], [a - 0.3, a, Z0, Z1, 0.2], [b, b + 0.3, Z0, Z1, 0.2]]) rib(p, q, r, s, FRAME, t, { snow: t > 0.4 ? 0.7 : 0 });
    if (w > 5) for (const q of [1 / 3, 2 / 3]) rib(lerp(a, b, q) - 0.13, lerp(a, b, q) + 0.13, Z0, Z1, FRAME, 0.12); if (w > 4) rib(a, b, 10.9, 11.08, FRAME, 0.1);
    if (shut) S.sheet(w, (Z1 - Z0) * shut, 1, 1, (u, v) => [lerp(a, b, u), y - 0.45, lerp(Z1 - (Z1 - Z0) * shut, Z1, v)], { col: '#a4814e', n: [0, 1, 0], dots: 6, glow: 0.18 });
    S.sheet(w, Z1 - Z0, 1, 1, (u, v) => [lerp(a, b, u), y - 0.18, lerp(Z0, Z1, v)], { col: '#ffffff', n: [0, 1, 0], glass: 'window', gloss: 1, dots: 5 });
  }
  if (kind === 'van') { rib(-9.2, 9, 3.9, 13., DEEP, 0.26, { dots: 7 }); for (const [a, b] of [[-8.6, -0.35], [0.1, 8.4]]) { rib(a, b, 4.2, 12.7, '#4e1d15', 0.4, { dots: 8, mat: MADE.boards }); for (const [p, q, r, s] of [[a, b, 4.2, 4.7], [a, b, 12.2, 12.7], [a, b, 8.2, 8.65], [a, a + 0.5, 4.2, 12.7], [b - 0.5, b, 4.2, 12.7]]) rib(p, q, r, s, DEEP, 0.52, { dots: 5 }); } S.box(-0.9, -0.65, y + 0.42, y + 0.8, 7.6, 9., STEEL, { gloss: 0.6, dots: 5 }); S.box(-10.4, 10.2, y, y + 0.5, 13., 13.3, BLACK, { dots: 4, snow: 0.6 }); }
  S.box(-22, 22, 7., 8., 2.15, 2.4, '#3d2c20', { under: 1, snow: 0.6, dots: 6 }); for (let i = -2; i <= 2; i++) S.box(i * 10 - 0.15, i * 10 + 0.15, 6.4, 7.8, 1.9, 3., '#26221f', { dots: 3 });
  for (const s of [-1, 1]) S.tube([[s * 23.2, y + 0.1, 5.6], [s * 23.2, y + 0.4, 6.], [s * 23.2, y + 0.4, 10.6], [s * 23.2, y + 0.1, 11.]], 0.1, 5, STEEL, { gloss: 0.6, dots: 3, caps: false });
  S.box(-5.4, 4.6, 4.4, 6.4, 0.9, 2.6, '#292523', { under: 1, dots: 5 }); S.tube([[-10.8, 5.9, 2.4], [-6, 5.9, 0.9], [6, 5.9, 0.9], [10.8, 5.9, 2.4]], 0.16, 5, '#2b2724', { dots: 3, caps: false }); S.tube([[8, 5.4, 1.9], [15, 5.4, 1.9]], 0.85, 10, '#2f2b29', { dots: 4 });
  for (let i = 0; i < 44; i++) { const a = -26.5 + 53 * g(), l = 0.3 + 1.7 * g() ** 2.4; icicle(S, a, 7.15, 14.2, l, 0.08 + 0.08 * l); }
  return S;
}
function inside(B, kind) {
  const S = B.shape(), g = dice({ cars: 5, saloon: 6, van: 7 }[kind]), pick = A => A[Math.floor(g() * A.length)], top = kind === 'saloon';
  S.sheet(2 * BODY, 2 * 6.4, 1, 1, (u, v) => [lerp(-BODY, BODY, u), lerp(-6.4, 6.4, v), FLOOR], { col: top ? '#5a2a20' : '#6e4a2e', n: [0, 0, 1], dots: 4 });
  for (const s of [-1, 1]) S.sheet(12.4, 7.4, 1, 1, (u, v) => [s * (BODY - 0.1), lerp(-6.2, 6.2, u), lerp(FLOOR, 13.7, v)], { col: '#8a5a34', n: [-s, 0, 0], dots: 3 });
  if (!top) S.sheet(2 * BODY, 12.4, 1, 1, (u, v) => [lerp(-BODY, BODY, u), lerp(-6.2, 6.2, v), 13.8], { col: '#d8c08c', n: [0, 0, -1], dots: 1 });
  const table = B.shape(); table.box(-1, 1, -1.5, 1.5, 2.35, 2.6, top ? '#cdbb96' : '#6b4227', { under: 1, dots: 6 }); if (top) for (const s of [-1, 1]) table.sheet(2, 0.9, 1, 1, (u, v) => [lerp(-1, 1, u), s * 1.5, 2.6 - 0.8 * v], { col: '#bba982', n: [0, s, 0], dots: 5 }); table.tube([[0, 0, 2.6], [0, 0, 3.3]], [0.2, 0.08], 6, BRASS, { gloss: 0.8, dots: 4 }); table.tube([[0, 0, 3.15], [0, 0, 3.75]], [0.5, 0.26], 9, '#ffbf66', { glow: 2.2, dots: 5 });
  const chair = B.shape(), hide = top ? '#3c2f24' : '#4a2f22'; chair.box(-0.9, 0.9, -1.35, 1.35, 0.5, 1.15, hide, { dots: 5 }); chair.box(-1.15, -0.75, -1.35, 1.35, 0.5, 3.9, hide, { dots: 5 });
  const who = ['#2d2a2d', '#3b2f28', '#29313a', '#4a392c', '#38302c'].map((c, i) => { const Q = B.shape(); Q.ball([0.1, 0, 1.55], [0.85, 1.05, 1.5], c, { dots: 5, parts: [6, 9] }); Q.ball([0.2, 0, 3.3], [0.6, 0.55, 0.66], ['#2a1f1a', '#3a2a20', '#4a3a2c', '#2f2825', '#5a4a3a'][i], { dots: 5, parts: [5, 8] }); return Q; });
  const seat = (x, y, a) => { S.stamp(chair, x, y, FLOOR, a, 0.92); if (g() < 0.68) S.stamp(pick(who), x + 0.12 * Math.cos(a), y + 0.4 * (g() - 0.5), FLOOR + 0.8, a + (g() - 0.5) * 0.9, 0.98 + 0.1 * g()); };
  const cx = kind === 'van' ? [-19.2, -13.8, 14, 19.4] : WINDOWS.cars.map(([a, w]) => a + w / 2);
  for (const x of cx) for (const s of [-1, 1]) { S.stamp(table, x, s * (top ? 4.4 : 4.9), FLOOR, 0, 0.92); const d = top ? 2.1 : 1.62, e = s * (top ? 4.3 : 5.); seat(x - d, e, 0); seat(x + d, e, Math.PI); }
  return S;
}
function end(B, L) {
  const S = B.shape(), x = BODY, f = (y0, y1, z0, z1, col, t = 0.14, o = {}) => S.box(x, x + t, y0, y1, z0, z1, col, { no: 'x-', under: 1, dots: 6, gloss: 0.25, ...o });
  S.sheet(2 * INN, 11, 1, 1, (u, v) => [x, lerp(-INN, INN, u), lerp(3.4, 14.4, v)], { col: PAINT, n: [1, 0, 0], gloss: 0.2, mat: MADE.boards });
  const lit = (y0, y1, z0, z1) => { S.sheet(y1 - y0, z1 - z0, 4, 5, (u, v) => [x + 0.06, lerp(y0, y1, u), lerp(z0, z1, v)], { col: (u, v) => mixed('#5a2c12', '#d08c3c', clamp(v * 1.2 - 0.5 * Math.abs(u - 0.5) + 0.3 * noise(u * 5 + y0, v * 4, 2) - 0.1, 0, 1)), n: [1, 0, 0], glow: 0.42, dots: 6 }); for (const [a, b, c, d] of [[y0 - 0.26, y1 + 0.26, z0 - 0.26, z0], [y0 - 0.26, y1 + 0.26, z1, z1 + 0.26], [y0 - 0.26, y0, z0, z1], [y1, y1 + 0.26, z0, z1]]) f(a, b, c, d, FRAME, 0.24, { snow: d === z0 ? 0.6 : 0 }); f((y0 + y1) / 2 - 0.07, (y0 + y1) / 2 + 0.07, z0, z1, FRAME, 0.16, { dots: 4 }); };
  f(-2.1, 2.1, 3.4, 13., DEEP, 0.24, { mat: MADE.boards }); lit(-1.1, 1.1, 8.3, 11.7); lit(-5.6, -3.4, 8, 11.7); lit(3.4, 5.6, 8, 11.7); f(1.35, 1.6, 6.9, 7.2, STEEL, 0.5, { gloss: 0.7 }); f(-INN, INN, 12.7, 13., DEEP, 0.14); for (const s of [-1, 1]) f(s * 6.9 - (s > 0 ? 0.4 : 0), s * 6.9 + (s > 0 ? 0 : 0.4), 3.4, 14, DEEP, 0.12);
  S.box(x, HALF, -INN, INN, 2.5, 3.55, '#54402e', { snow: 0.35, dots: 7, under: 1 });
  for (let i = 0; i < 13; i++) { const y = -6.6 + i * 1.1; if (Math.abs(y) < 1.6) continue; S.tube([[27.6, y, 3.4], [27.6, y, 7.2]], 0.09, 4, '#1c1a1a', { dots: 2, caps: false }); }
  for (const s of [-1, 1]) { S.tube([[27.6, s * 6.75, 7.3], [27.6, s * 1.7, 7.3], [27.6, s * 1.7, 3.4]], 0.16, 6, '#2a2626', { gloss: 0.4, dots: 4, snow: 0.7 }); S.tube([[27.4, s * 6.6, 3.4], [27.4, s * 6.6, 14.3]], 0.18, 6, '#1c1a1a', { dots: 3, caps: false }); S.tube([[HALF, s * 4, 3.], [HALF + 1.4, s * 4, 3.], [HALF + 1.5, s * 4, 3.], [HALF + 1.9, s * 4, 3.]], [0.42, 0.42, 1.05, 1.05], 10, '#4a4542', { dots: 5, gloss: 0.4, snow: 0.3 }); for (const z of [0.9, 2.1]) S.box(26.1, 27.7, s * 6.6, s * 8., z, z + 0.25, '#3d2c20', { under: 1, snow: 0.5, dots: 5 }); for (const q of [26.05, 27.55]) S.box(q, q + 0.18, s * 6.7, s * 7.1, 0.9, 3., '#26221f', { dots: 3 }); }
  S.stamp(L, 25.4, 3.0, 12.4);
  S.tube([[HALF, 0, 2.7], [HALF + 2.75, 0, 2.7]], 0.45, 6, '#2a2624', { dots: 4 });
  return S;
}
function truck(B, W) {
  const S = B.shape(); for (const x of [-3.5, 3.5]) S.stamp(W, x, 0, 0);
  for (const s of [-1, 1]) { S.box(-6, 6, s * 5.55, s * 6.05, 1.5, 2.6, '#2d2826', { dots: 5, under: 1, gloss: 0.2, snow: 0.3 }); for (const x of [-3.5, 3.5]) { S.box(x - 0.8, x + 0.8, s * 6., s * 6.5, 0.95, 2.35, '#3a3330', { dots: 5, under: 1, gloss: 0.2 }); } for (let i = 0; i < 4; i++) S.box(-2.1 + 0.35 * i, 2.1 - 0.35 * i, s * 5.9, s * 6.35, 0.75 + 0.27 * i, 0.97 + 0.27 * i, '#4b4541', { dots: 4, gloss: 0.3 }); }
  return S;
}

const arch = y => 16 - 0.036 * y * y;
const drift = (x, y, k) => 0.62 * noise(x * 0.055 + k * 7.3, y * 0.2 + 3 + k, 20 + k * 9) + 0.28 * noise(x * 0.15 + 4, y * 0.42, 21 + k) + 0.1 * noise(x * 0.5, y * 0.9 + 9, 22 + k);
const LIES = [[0.30, 0.62, 1.15], [0.44, 0.7, 0.95], null, [0.36, 0.64, 1.05], [0.1, 0.5, 1.5]];
function roof(B, k, pipes) {
  const S = B.shape(), base = ['#494443', '#433b36', '#2a2421', '#45403e', '#494443'][k], L = LIES[k];
  if (k !== 2) {
    const snow = (x, y) => { let d = L[2] * ss(L[0], L[1], drift(x, y, k) + 0.1 * ss(3.5, 7, Math.abs(y))); for (const [, a, c, w] of pipes) d *= k === 3 ? ss(w * 0.7, w + 1.4, Math.hypot(x + 28 - 56 * a, y - c)) * 0.85 + 0.15 : ss(1.2, k === 4 ? 4.2 : 6, Math.hypot(x + 28 - 56 * a, (y - c) * 1.2)); return d * ss(28.2, 26.6, Math.abs(x)); };
    laden(S, -HALF, HALF, OUT, 112, 28, (y, x) => arch(y) + (Math.abs(((x / 5.6) % 1 + 1) % 1 - 0.5) < 0.045 ? 0.12 : 0), snow, (x, y) => { const seam = Math.abs(((x / 5.6) % 1 + 1) % 1 - 0.5) < 0.05; let c = mixed(base, '#2b2726', 0.5 * noise(y * 1.4, Math.floor(x / 5.6 + 0.5) * 3.7, 4)); if (k !== 3) for (const [, a, q] of pipes) c = mixed(c, '#141213', 0.85 * ss(5.5, 0.8, Math.hypot((x + 28 - 56 * a) * (x + 28 < 56 * a ? 0.62 : 1), y - q))); return seam ? mixed(c, '#191616', 0.5) : c; });
    for (const s of [-1, 1]) { S.sheet(56, 0.7, 1, 1, (u, v) => [lerp(-HALF, HALF, u), s * OUT, arch(OUT) + 0.05 - 0.7 * v], { col: '#2c1c14', n: [0, s, 0], dots: 7, gloss: 0.15 }); S.sheet(15.4, 0.9, 22, 1, (u, v) => { const y = lerp(-OUT, OUT, u); return [s * HALF, y, arch(y) - 0.75 * v]; }, { col: '#3a241a', n: [s, 0, 0], dots: 6, gloss: 0.15 }); 
      S.sheet(56, 1.6, 90, 4, (u, v) => { const x = lerp(-27.6, 27.6, u), d = Math.min(1.1, snow(x, s * 6.9)) * (0.75 + 0.5 * noise(x * 0.45, s * 3, 40 + k)) * ss(0.12, 0.4, snow(x, s * 6.9)), a = v * Math.PI * 0.62; return [x, s * (OUT - 0.05 + 0.42 * d * Math.sin(a)), arch(OUT) + (d ? 0.75 * d * Math.cos(a) : 0) - 0.12 * v]; }, { col: WHITE, out: [0, s * 6.2, arch(OUT) - 0.2], dots: 6 }); }
    S.sheet(56, 14.5, 1, 6, (u, v) => { const y = lerp(-OUT, OUT, v); return [lerp(-HALF, HALF, u), y, arch(y) - 0.55]; }, { col: '#8a7450', n: [0, 0, -1], dots: 2 });
    const vent = B.shape(); vent.box(-0.4, 0.4, -0.4, 0.4, -0.4, 1.0, '#2a2828', { dots: 5 }); vent.tube([[-1.35, 0, 1.25], [-0.95, 0, 1.25], [0.95, 0, 1.25], [1.35, 0, 1.25]], [0.26, 0.52, 0.52, 0.26], 9, '#3b3431', { dots: 7, snow: 0.62, gloss: 0.1 });
    if (k !== 4) for (const x of k === 0 ? [-18, 0, 18] : k === 3 ? [-19, 1] : [-22, -8, 9, 22]) for (const s of k === 3 ? [-1] : [-1, 1]) S.stamp(vent, x, s * 4.9, arch(4.9), 0, 1);
  } else {
    for (let i = 0; i <= 10; i++) { const x = clamp(-28 + 5.6 * i, -27.7, 27.7), w = i % 10 ? 0.2 : 0.4; S.sheet(0.5, 15.4, 1, 14, (u, v) => { const y = lerp(-OUT, OUT, v); return [x + lerp(-w, w, u), y, arch(y) + 0.22]; }, { col: base, n: (u, v, p) => unit([0, 0.072 * p[1], 1]), gloss: 0.4, snow: 0.02, dots: 6 }); for (const s of [-1, 1]) S.sheet(0.4, 15.4, 1, 14, (u, v) => { const y = lerp(-OUT, OUT, v); return [x + s * w, y, arch(y) + 0.22 - 0.5 * u]; }, { col: '#1d1816', n: [s, 0, 0], gloss: 0.2, dots: 4 }); }
    for (const [y, w] of [[0, 0.3], [3.7, 0.13], [-3.7, 0.13], [6.85, 0.4], [-6.85, 0.4]]) S.box(-28, 28, y - w, y + w, arch(y) - 0.3, arch(y) + 0.3, base, { gloss: 0.4, dots: 6, snow: w > 0.35 ? 0.5 : 0.04 });
    for (const s of [-1, 1]) S.sheet(56, 0.8, 1, 1, (u, v) => [lerp(-HALF, HALF, u), s * OUT, arch(OUT) + 0.2 - 0.8 * v], { col: '#2c1c14', n: [0, s, 0], gloss: 0.2, dots: 6 });
    for (const s of [-1, 1]) S.box(s * 24, s * 28, -OUT, OUT, 13.6, 13.9, '#5a4632', { dots: 5 });
    S.sheet(56, 15.4, 10, 14, (u, v) => { const y = lerp(-OUT, OUT, v); return [lerp(-HALF, HALF, u), y, arch(y)]; }, { col: '#ffffff', up: 1, glass: 'roof', gloss: 1, dots: 6 });
    for (const [x, y, a, b] of [[-26, 5.4, 2.4, 1.7], [-12, -6., 4.4, 1.2], [9, 6.1, 5., 1.1], [24.5, -5.2, 3.4, 1.9], [2, -6.3, 3, 0.9], [-20, -6.4, 2.6, 0.8]]) S.sheet(a * 2, b * 2, 12, 8, (u, v) => { const p = u * TAU, r = v * (0.8 + 0.4 * noise(Math.cos(p) * 1.6 + x, Math.sin(p) * 1.6 + y, 8)), q = Math.sqrt(Math.max(0, 1 - v * v)), Y = clamp(y + r * b * Math.sin(p), -7.2, 7.2); return [clamp(x + r * a * Math.cos(p), -27.9, 27.9), Y, arch(Y) + 0.08 + 0.7 * q]; }, { col: WHITE, up: 1, dots: 6 });
  }
  return S;
}
const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mixed = (a, b, t) => { const A = hx(a), C = hx(b); return '#' + A.map((v, i) => Math.round(lerp(v, C[i], clamp(t, 0, 1))).toString(16).padStart(2, '0')).join(''); };
function pipe(B) { const S = B.shape(); S.tube([[0, 0, -0.4], [0, 0, 5.1]], 0.72, 14, '#201f21', { dots: 6, caps: false, gloss: 0.3, mat: MADE.iron }); S.tube([[0, 0, 0], [0, 0, 0.5], [0, 0, 0.8]], [1.5, 1.3, 0.8], 14, '#2e2927', { dots: 5, caps: false }); S.tube([[0, 0, 2.4], [0, 0, 2.65]], 0.82, 14, '#3a3737', { gloss: 0.4, dots: 5, caps: false }); for (const a of [0.5, 2.6, 4.7]) S.tube([[0.62 * Math.cos(a), 0.62 * Math.sin(a), 4.9], [0.9 * Math.cos(a), 0.9 * Math.sin(a), 5.8]], 0.1, 4, '#26262b', { dots: 2, caps: false }); S.disc([0, 0, 5.05], [1, 0, 0], [0, 1, 0], [0, 0, 1], 0.7, 14, { col: '#070607', dots: 3 }); S.tube([[0, 0, 5.75], [0, 0, 5.9], [0, 0, 6.75]], [1.35, 1.35, 0.12], 14, '#2b292b', { dots: 6, caps: false, gloss: 0.3, snow: 0.12 }); S.disc([0, 0, 5.75], [1, 0, 0], [0, 1, 0], [0, 0, -1], 1.35, 14, { col: '#111012', dots: 3 }); return S; }
function hatch(B, seed) {
  const S = B.shape(), a = 2.5, b = 2.15, wood = '#4b3526'; S.box(-a, a, -b, b, -0.9, 1.5, wood, { dots: 8, gloss: 0.1, no: 'z+', mat: MADE.boards }); S.box(-a - 0.3, a + 0.3, -b - 0.3, b + 0.3, 1.5, 1.95, '#3f2c20', { dots: 8, under: 1 });
  for (const x of [-1.5, 1.5]) { S.box(x - 0.17, x + 0.17, -b - 0.34, b + 0.34, 1.93, 2.03, '#201e1f', { dots: 5, gloss: 0.4 }); for (const s of [-1, 1]) S.box(x - 0.17, x + 0.17, s * (b + 0.3), s * (b + 0.38), 0.7, 2.0, '#201e1f', { dots: 5, gloss: 0.4 }); }
  S.sheet(5.2, 4.6, 16, 14, (u, v) => { const x = lerp(-a - 0.2, a + 0.2, u), y = lerp(-b - 0.2, b + 0.2, v), e = ss(0, 0.16, u) * ss(1, 0.84, u) * ss(0, 0.16, v) * ss(1, 0.84, v), d = clamp(noise(x * 0.7 + seed * 5, y * 0.7, seed) * 1.7 - 0.2, 0, 1); return [x, y, 1.94 + (0.7 * d + 0.16) * e]; }, { up: 1, col: WHITE, dots: 8 });
  return S;
}

function digits(S, text, x, y, z, h, s, col) {
  const w = h * 0.52, t = h * 0.15, bar = (u0, u1, v0, v1) => S.box(x - s * u0, x - s * u1, y, y + s * 0.05, z + v0, z + v1, col, { dots: 6, gloss: 0.1, no: s > 0 ? 'y-' : 'y+' }); let u = -(text.length * (w + t * 1.6) - t * 1.6) / 2;
  for (const c of text) { if (c === '2') { bar(u, u + w, h - t, h); bar(u + w - t, u + w, h / 2, h - t); bar(u, u + w, h / 2 - t / 2, h / 2 + t / 2); bar(u, u + t, t, h / 2 - t / 2); bar(u, u + w, 0, t); } else { bar(u + w * 0.4, u + w * 0.4 + t, 0, h); bar(u + w * 0.4 - t, u + w * 0.4, h - 2 * t, h - t); } u += w + t * 1.6; }
}
function engine(B) {
  const S = B.shape(), R1 = 3.15, box = (a, b, y0, y1, z0, z1, col, o) => S.box(a, b, y0, y1, z0, z1, col, { dots: 6, gloss: 0.25, mat: MADE.iron, ...o }), T = (Q, r, col, k = 16, o) => S.tube(Q, r, k, col, { dots: 6, gloss: 0.35, mat: MADE.iron, ...o });
  const X = x => x - 3, ZB = 10.6, RB = 4.6;
  const drive = axle(B, R1, 5.75, '#242122', 12, 6), small = axle(B, 1.8, 5.6, '#242122', 9, 5); for (const x of [-9.4, -2.6, 4.2]) S.stamp(drive, X(x), 0, 0); for (const x of [11.6, 16.2]) S.stamp(small, X(x), 0, 0);
  box(X(-18.5), X(19.8), -4.4, 4.4, 2.5, 4.4, '#1b191a', { under: 1 }); box(X(19.4), X(20.6), -6.7, 6.7, 3.4, 5.4, '#2a2727', { snow: 0.7 });
  for (const s of [-1, 1]) {
    const c = 1.55, y = s * 6.45, ph = s > 0 ? 0 : 0.25, rod = { rig: RIG.rod, piv: [c, ph, R1], gloss: 0.8, dots: 5 }; S.box(X(-10), X(4.8), y - 0.16, y + 0.16, R1 - 0.3, R1 + 0.3, STEEL, { ...rod, under: 1 }); for (const x of [-9.4, -2.6, 4.2]) S.tube([[X(x), y - s * 0.3, R1], [X(x), y + s * 0.34, R1]], 0.58, 10, '#9a958d', rod);
    const y2 = s * 7.; S.sheet(17, 0.7, 6, 1, (u, v) => [X(lerp(-2.6, 13.6, u)), y2, lerp(R1, 4.55, u) + (v - 0.5) * 0.56], { col: STEEL, n: [0, s, 0], rig: RIG.main, piv: (u) => [c, ph, 1 - u], gloss: 0.8, dots: 5 }); S.sheet(17, 0.3, 6, 1, (u, v) => [X(lerp(-2.6, 13.6, u)), y2 - s * 0.3 * v, lerp(R1, 4.55, u) + 0.28], { col: '#9a958d', n: [0, 0, 1], rig: RIG.main, piv: (u) => [c, ph, 1 - u], gloss: 0.8, dots: 4 });
    T([[X(12.7), s * 5.7, 4.6], [X(12.8), s * 5.7, 4.6], [X(18.3), s * 5.7, 4.6], [X(18.4), s * 5.7, 4.6]], [1.3, 1.62, 1.62, 1.3], '#2b2a2c', 18, { snow: 0.05 }); T([[X(18.4), s * 5.7, 4.6], [X(18.75), s * 5.7, 4.6]], 1.05, '#57534f', 14, { gloss: 0.7 }); box(X(13), X(18.2), s * 4.6, s * 6.4, 5.6, 6.5, '#242325', { snow: 0.2 }); box(X(8.4), X(12.8), s * 6.7, s * 7.1, 5.05, 5.3, STEEL, { gloss: 0.6, dots: 5 });
    T([[X(9.5), s * 6.9, 4.6], [X(12.8), s * 6.9, 4.6]], 0.17, STEEL, 6, { rig: RIG.main, piv: [c, ph, 0], gloss: 0.9 });
    box(X(-8), X(19.6), s * 4., s * 6.9, 6.5, 6.75, '#1f1e20', { snow: 0.24, under: 1, dots: 7 }); box(X(-8), X(19.6), s * 6.85, s * 6.97, 6.25, 6.8, '#3a3838', {}); T([[X(-3.4), s * 6., 5.6], [X(-3.2), s * 6., 5.6], [X(4.6), s * 6., 5.6], [X(4.8), s * 6., 5.6]], [0.5, 0.8, 0.8, 0.5], '#2a292b', 12, { snow: 0.05 });
    S.sheet(27, 1.5, 60, 4, (u, v) => { const x = lerp(-7.6, 19.2, u), d = clamp(1.5 * noise(x * 0.35, s * 4 + v, 12) - 0.3, 0, 1); return [X(x), s * (6.9 - 1.5 * v * (0.6 + 0.4 * d)), 6.72 + 0.75 * d * Math.sin(Math.PI * Math.min(1, v + 0.12))]; }, { col: WHITE, up: 1, dots: 6 });
    T([[X(-7), s * 4.9, 12.4], [X(18.4), s * 4.95, 12.5]], 0.1, '#6b6761', 6, { gloss: 0.7, dots: 3 }); for (const x of [-4, 2, 8, 14, 18]) T([[X(x), s * 4.3, 12.2], [X(x), s * 4.9, 12.4]], 0.12, '#4a4744', 5, { dots: 2 });
    T([[X(-6), s * 4.75, 9.2], [X(3), s * 4.75, 9.1], [X(8.6), s * 4.85, 9.2], [X(9.4), s * 4.8, 10]], 0.17, '#5f4636', 6, { gloss: 0.5, dots: 3 }); T([[X(-7), s * 4.9, 8.1], [X(12), s * 4.9, 7.9], [X(14), s * 5, 7.]], 0.22, '#322f2f', 6, { dots: 3 });
    for (const q of [9.6, 11.2]) T(Array.from({ length: 7 }, (_, i) => { const a = 0.3 + 1.35 * i / 6; return [X(q + (q > 10 ? 0.15 : -0.15) * i), s * 4.72 * Math.sin(a), ZB + 4.72 * Math.cos(a)]; }), 0.1, '#3f3c3b', 5, { dots: 3, caps: false });
  }
  T([[X(-8), 0, ZB], [X(-1), 0, ZB], [X(5), 0, ZB], [X(12.6), 0, ZB]], RB, IRON, 34, { gloss: 0.5, dots: 8, caps: false }); T([[X(12.6), 0, ZB], [X(19.1), 0, ZB]], 4.82, SMOKE, 34, { gloss: 0.16, dots: 8, caps: false }); T([[X(19.1), 0, ZB], [X(19.45), 0, ZB], [X(19.6), 0, ZB]], [4.82, 4.62, 4.1], '#333336', 34, { caps: [2], gloss: 0.2 }); T([[X(19.55), 0, ZB], [X(19.9), 0, ZB], [X(20.15), 0, ZB], [X(20.25), 0, ZB]], [3.4, 3.2, 2., 0.1], '#3a3a3d', 24, { gloss: 0.25, caps: false }); T([[X(20.1), 0, ZB], [X(20.6), 0, ZB]], 0.34, '#5d5a56', 8, { gloss: 0.6 }); for (const z of [-1.5, 1.5]) box(X(19.7), X(20.12), -3.1, 0.5, ZB + z - 0.17, ZB + z + 0.17, '#2a2a2c', { dots: 5 });
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; S.ball([X(19.65), Math.cos(a) * 3.78, ZB + Math.sin(a) * 3.78], [0.16, 0.16, 0.16], '#4d4b4a', { dots: 3, parts: [3, 5], gloss: 0.4 }); }
  for (const x of [-6.8, -2.2, 2.4, 7.2]) T([[X(x - 0.16), 0, ZB], [X(x + 0.16), 0, ZB]], RB + 0.07, '#3c3b3d', 34, { gloss: 0.5, dots: 5, caps: false }); T([[X(12.4), 0, ZB], [X(12.8), 0, ZB]], 4.92, '#2a2a2c', 34, { dots: 5, caps: false });
  T([[X(16), 0, 14.7], [X(16), 0, 15.3], [X(16), 0, 16.1], [X(16), 0, 18.6], [X(16), 0, 18.8], [X(16), 0, 19.5], [X(16), 0, 19.6]], [2.5, 1.95, 1.55, 1.5, 1.78, 1.82, 1.6], '#1b1a1c', 24, { gloss: 0.2, caps: false }); S.disc([X(16), 0, 19.2], [1, 0, 0], [0, 1, 0], [0, 0, 1], 1.55, 20, { col: '#050506', dots: 5 }); T([[X(16), 0, 19.6], [X(16), 0, 19.1]], [1.6, 1.4], '#1a1919', 24, { dots: 4, caps: false });
  T([[X(4.6), 0, 14.6], [X(4.6), 0, 15.2], [X(4.6), 0, 16.4], [X(4.6), 0, 17.], [X(4.6), 0, 17.4], [X(4.6), 0, 17.5]], [2.6, 2.05, 2., 1.7, 1., 0.1], IRON, 24, { gloss: 0.5, caps: false, dots: 7 }); T([[X(10.4), 0, 14.6], [X(10.4), 0, 15.2], [X(10.4), 0, 16.2], [X(10.4), 0, 16.7], [X(10.4), 0, 17], [X(10.4), 0, 17.05]], [2.2, 1.75, 1.7, 1.4, 0.7, 0.1], IRON, 20, { gloss: 0.45, caps: false }); T([[X(10.4), 0, 17], [X(10.4), 0, 17.3]], 0.5, '#2c2b2d', 10);
  T([[X(13.2), -0.9, 15.2], [X(13.2), -0.9, 16.4], [X(13.2), 0, 16.9], [X(13.2), 0.9, 16.4], [X(13.2), 0.9, 15.2]], 0.13, '#2b2a2b', 6); T([[X(13.2), 0, 16.7], [X(13.2), 0, 16.3], [X(13.2), 0, 15.7], [X(13.2), 0, 15.45]], [0.25, 0.5, 0.6, 0.85], '#6e5832', 14, { gloss: 0.8 });
  for (const [y, h] of [[0.6, 16.8], [-0.6, 16.4]]) T([[X(-3.4), y, 14.8], [X(-3.4), y, h]], 0.24, '#6e5832', 8, { gloss: 0.8 }); T([[X(-5.4), 1.2, 14.6], [X(-5.4), 1.2, 16.4]], 0.16, '#6e5832', 6, { gloss: 0.8 });
  for (const [z, h, r] of [[8.2, 1.7, 0.85], [10.4, 1.7, 0.75]]) T([[X(8), -5.3, z], [X(8), -5.3, z + h]], r, '#2d2b2c', 12, { gloss: 0.3 }); T([[X(8), -5.3, 7.4], [X(8), -5.3, 12.6]], 0.28, '#5a5652', 8, { gloss: 0.6 });
  box(X(17.6), X(19.3), -0.95, 0.95, 15.2, 16.95, '#1c1b1d', { snow: 0.7 }); T([[X(19.2), 0, 16.05], [X(19.65), 0, 16.05]], [0.86, 0.94], '#4a4744', 16, { gloss: 0.6 }); S.disc([X(19.68), 0, 16.05], [0, 1, 0], [0, 0, 1], [1, 0, 0], 0.74, 16, { col: '#ffe6b0', glow: 3.4, dots: 6 });
  for (const s of [-1, 1]) { const y = s * 6.7, w = (a, b, z0, z1) => S.sheet(b - a, z1 - z0, 1, 1, (u, v) => [X(lerp(a, b, u)), y, lerp(z0, z1, v)], { col: IRON, n: [0, s, 0], gloss: 0.3, mat: MADE.iron }), wi = (a, b, z0, z1) => S.sheet(b - a, z1 - z0, 1, 1, (u, v) => [X(lerp(a, b, u)), y - s * 0.3, lerp(z0, z1, v)], { col: '#4a3626', n: [0, -s, 0], dots: 3 }); for (const f of [w, wi]) { f(-18.5, -7.6, 4.6, 10.2); f(-18.5, -7.6, 14.6, 16.4); f(-18.5, -17.1, 10.2, 14.6); f(-9.1, -7.6, 10.2, 14.6); } for (const [a, b, z0, z1] of [[-17.4, -8.8, 9.95, 10.25], [-17.4, -8.8, 14.55, 14.8], [-17.4, -17.1, 10.2, 14.6], [-9.1, -8.8, 10.2, 14.6]]) box(X(a), X(b), y - s * 0.3, y + s * 0.2, z0, z1, FRAME, { under: 1, snow: z1 < 11 ? 0.7 : 0 }); digits(S, '21', X(-13), y + s * 0.01, 5.9, 2.3, s, '#9c8f74'); }
  S.sheet(10.8, 13, 1, 1, (u, v) => [X(lerp(-18.4, -7.6, u)), lerp(-6.5, 6.5, v), 5.2], { col: '#3f3226', n: [0, 0, 1], dots: 4 }); S.sheet(13.2, 11.6, 1, 1, (u, v) => [X(-7.6), lerp(-6.6, 6.6, u), lerp(4.8, 16.4, v)], { col: '#3f3026', n: [-1, 0, 0], dots: 4 }); S.sheet(13.4, 9.6, 1, 1, (u, v) => [X(-7.35), lerp(-6.7, 6.7, u), lerp(6.8, 16.4, v)], { col: IRON, n: [1, 0, 0], gloss: 0.3, mat: MADE.iron }); for (const s of [-1, 1]) { S.sheet(1.2, 2.8, 1, 1, (u, v) => [X(-7.2), s * lerp(5, 6.1, u), lerp(11.8, 14.6, v)], { col: '#a8662c', n: [1, 0, 0], glow: 0.5 }); }
  T([[X(-7.7), 0, 9.2], [X(-8.4), 0, 9.2]], 2.6, '#26262b', 16); S.disc([X(-8.45), 0, 8.4], [0, 1, 0], [0, 0, 1], [-1, 0, 0], 1.1, 12, { col: '#ff8a30', glow: 3.4 });
  const top = y => 18.2 - 0.038 * y * y; laden(S, X(-20.6), X(-6.4), 7.5, 30, 24, top, (x, y) => 1.5 * ss(0.1, 0.55, drift(x * 1.6 + 40, y, 5) + 0.15 * ss(-12, -22, x)) * ss(X(-20.8), X(-19.4), x) * ss(X(-6.3), X(-8.6), x), '#2c2a2b');
  for (const s of [-1, 1]) { S.sheet(14.4, 0.5, 1, 1, (u, v) => [X(lerp(-20.6, -6.4, u)), s * 7.5, 16.1 - 0.5 * v], { col: '#1d1b1c', n: [0, s, 0] }); S.sheet(15, 0.5, 12, 1, (u, v) => { const y = lerp(-7.5, 7.5, u); return [X(s > 0 ? -6.4 : -20.6), y, top(y) - 0.5 * v]; }, { col: '#1d1b1c', n: [s, 0, 0] }); S.sheet(14, 1.5, 24, 4, (u, v) => { const x = lerp(-20.2, -6.8, u), d = clamp(1.6 * noise(x * 0.5, s * 2, 33) - 0.25, 0, 1), a = v * 2; return [X(x), s * (7.45 + 0.4 * d * Math.sin(a)), 16.1 + 0.75 * d * Math.cos(a)]; }, { col: WHITE, out: [X(-13), s * 6.4, 15.8], dots: 6 }); for (let i = 0; i < 9; i++) icicle(S, X(-20 + 1.5 * i + 0.6 * noise(i, 3, 1)), s * 7.45, 15.7, 0.4 + 1.3 * noise(i * 3.1, s, 2) ** 2, 0.14); } S.sheet(14.4, 15, 1, 6, (u, v) => { const y = lerp(-7.5, 7.5, v); return [X(lerp(-20.6, -6.4, u)), y, 17.7 - 0.038 * y * y]; }, { col: '#5a4430', n: [0, 0, -1], dots: 2 });
  for (const s of [-1, 1]) { S.sheet(8.6, 6.8, 20, 14, (u, v) => { const y = 7.4 * u, z = 0.35 + 6.2 * v, f = lerp(26., 20.9, u ** 1.15) - 2.6 * v * (1 - 0.6 * u) + 1.1 * v * v; return [X(f), s * y, z]; }, { col: (u, v) => mixed(mixed('#8f8b86', '#403d3d', ss(0.04, 0.24, v + 0.12 * noise(u * 9, v * 5, 4))), '#2a2828', 0.7 * noise(u * 5, v * 6, 9)), snow: (u, v) => 0.25 + 0.75 * ss(0.3, 0.9, v) + 0.25 * noise(u * 4, v * 4, 3), out: [X(8), s * -2, 0], gloss: 0.3, dots: 7 }); S.sheet(8.6, 6.8, 1, 1, (u, v) => [X(20.8), s * 7.4 * u, 0.35 + 6.2 * v], { col: '#1c1a1b', n: [-1, 0, 0], dots: 2 }); }
  S.sheet(6, 15, 10, 26, (u, v) => { const y = lerp(-7.5, 7.5, v), a = Math.abs(y) / 7.5, q = Math.min(1, u * 1.05); return [X(lerp(20.2, lerp(24.7, 21.5, a), u)), y, 6.35 + (0.55 + 1.3 * noise(y * 0.5, u * 2, 6)) * Math.sin(Math.PI * (0.12 + 0.88 * q)) * ss(1.02, 0.86, a)]; }, { col: WHITE, up: 1, dots: 6 });
  return S;
}
function tender(B, W) {
  const S = B.shape(), box = (a, b, y0, y1, z0, z1, col, o) => S.box(a, b, y0, y1, z0, z1, col, { dots: 6, gloss: 0.25, mat: MADE.iron, ...o }), g = dice(9);
  for (const x of [-8.8, -4.3, 4.3, 8.8]) S.stamp(W, x, 0, 0); box(-12.6, 12.6, -4.6, 4.6, 2.2, 3.6, '#1b191a', { under: 1 });
  for (const s of [-1, 1]) { box(-11, 11, s * 5.8, s * 6.3, 1.5, 2.7, '#2d2826', { under: 1, snow: 0.3 }); for (const x of [-8.8, -4.3, 4.3, 8.8]) box(x - 0.8, x + 0.8, s * 6.2, s * 6.7, 0.95, 2.4, '#3a3330', { under: 1 });
    S.sheet(26, 9.4, 1, 1, (u, v) => [lerp(-13, 13, u), s * 6.8, lerp(3.4, 12.8, v)], { col: IRON, n: [0, s, 0], gloss: 0.3, mat: MADE.iron }); for (const x of [-6.6, 0.2, 7]) box(x - 0.2, x + 0.2, s * 6.8, s * 6.88, 3.5, 12.7, '#302f31', { dots: 5 }); box(-13, 13, s * 6.8, s * 6.95, 3.4, 3.8, '#1c1b1c'); box(-13, 13, s * 6.8, s * 6.98, 12.3, 12.9, '#2e2d2f', { snow: 0.5 }); for (const x of [-12.2, 12.2]) S.tube([[x, s * 6.9, 5], [x, s * 7.2, 5.3], [x, s * 7.2, 10.6], [x, s * 6.9, 11]], 0.1, 5, '#6b6761', { gloss: 0.6, dots: 3, caps: false }); }
  for (const e of [-1, 1]) S.sheet(13.6, 9.6, 1, 1, (u, v) => [e * 13, lerp(-6.8, 6.8, u), lerp(3.4, 13, v)], { col: IRON, n: [e, 0, 0], gloss: 0.3, mat: MADE.iron });
  const heap = x => lerp(15.4, 21.4, ss(-12, 12, x)), top = (x, y) => heap(x) - lerp(1.8, 5.6, ss(-12, 12, x)) * Math.abs(y / 6.6) ** 1.7, snow = (x, y) => 1.0 * ss(0.44, 0.78, 0.55 * noise(x * 0.16 + 2, y * 0.26 + 6, 51) + 0.45 * noise(x * 0.6, y * 0.7, 52) + 0.30 * ss(1, -11, x) + 0.16 * ss(3.6, 6.5, Math.abs(y)));
  S.sheet(25.8, 13, 52, 26, (u, v) => { const x = lerp(-12.9, 12.9, u), y = lerp(-6.6, 6.6, v), d = snow(x, y); return [x, y, top(x, y) - 0.6 + 0.6 * noise(x * 1.1, y * 1.1, 2) * (1 - 0.8 * Math.min(1, d)) + 0.75 * d]; }, { col: (u, v, p) => mixed('#0e0f12', '#23242a', noise(p[0] * 1.7, p[1] * 1.7, 6)), snow: (u, v, p) => snow(p[0], p[1]), mat: MADE.roof, up: 1, gloss: 0.15, dots: 9 });
  for (const s of [-1, 1]) for (const [q, n] of [[0, s], [0.35, -s]]) S.sheet(26, 3, 12, 1, (u, v) => { const x = lerp(-13, 13, u); return [x, s * (6.95 - q), 13 + v * lerp(0.6, 3.3, ss(-12, 11, x))]; }, { col: n === s ? '#2b2624' : '#231f1c', n: [0, n, 0], gloss: 0.15, dots: 5, mat: MADE.boards });
  for (const s of [-1, 1]) S.sheet(26, 0.9, 40, 3, (u, v) => { const x = lerp(-13, 13, u), d = clamp(1.7 * noise(x * 0.5, s * 5, 61) - 0.3, 0, 1); return [x, s * (6.98 - 0.42 * v), 13 + lerp(0.6, 3.3, ss(-12, 11, x)) + 0.55 * d * Math.sin(Math.PI * v)]; }, { col: WHITE, up: 1, dots: 5 });
  S.sheet(13.6, 9, 14, 1, (u, v) => { const y = lerp(-6.8, 6.8, u); return [13.05, y, 12.9 + v * (top(12.6, y) - 12.9 + 0.4)]; }, { col: '#2b2624', n: [1, 0, 0], gloss: 0.15, mat: MADE.boards }); S.sheet(13.6, 0.7, 28, 2, (u, v) => { const y = lerp(-6.8, 6.8, u); return [13.05 - 0.5 * v, y, top(12.6, y) + 0.4 + 0.35 * noise(y, 2, 8) * Math.sin(Math.PI * v)]; }, { col: '#e4e8f2', up: 1, dots: 5 });
  const lumps = [0, 1, 2, 3, 4].map(k => { const Q = B.shape(), h = dice(60 + k), J = Array.from({ length: 7 * 5 }, () => 0.72 + 0.5 * h()); Q.sheet(3.2, 6.2, 4, 6, (u, v) => { const a = u * Math.PI, b = v * TAU, r = J[Math.round(u * 4) * 7 % 35 + (Math.round(v * 6) % 6)]; return [r * Math.sin(a) * Math.cos(b), r * Math.sin(a) * Math.sin(b), 0.8 * r * Math.cos(a)]; }, { out: [0, 0, 0], col: mixed('#131418', '#2c2e35', h()), gloss: 0.5, dots: 5, snow: k > 2 ? 0.05 : 0 }); return Q; });
  for (let i = 0; i < 1100; i++) { const x = lerp(-12.4, 12.2, g()), y = lerp(-6.1, 6.1, g()), d = snow(x, y); if (d > 0.6 || g() < d * 1.2) continue; S.stamp(lumps[Math.floor(g() * 5)], x, y, top(x, y) + 0.1 * g() - 0.24 + 0.5 * d, g() * 6.28, 0.24 + 0.36 * g() ** 3); }
  return S;
}
function trainMesh(stacks) {
  const B = new Book(), L = lantern(B), W = axle(B, 1.8, 5.5, '#3a3432', 0), T = truck(B, W), PIPE = pipe(B), HATCH = [1, 2, 3].map(k => hatch(B, k)), sides = {}, ins = {}, E = end(B, L), out = {};
  for (const k of ['cars', 'saloon', 'van']) { sides[k] = side(B, k); ins[k] = inside(B, k); }
  ['van', 'cars', 'saloon', 'van', 'cars'].forEach((k, i) => {
    const S = B.shape(); S.stamp(sides[k], 0, 0, 0); S.stamp(sides[k], 0, 0, 0, Math.PI); S.stamp(ins[k], 0, 0, 0); S.stamp(E, 0, 0, 0); S.stamp(E, 0, 0, 0, Math.PI);
    S.box(-HALF, HALF, -6.9, 6.9, 2.6, 3.4, DARK, { dots: 3, under: 1 }); for (const x of [-17.5, 17.5]) S.stamp(T, x, 0, 0); S.stamp(roof(B, i, stacks.filter(q => q[0] === i)), 0, 0, 0);
    out['coach' + i] = S;
  });
  out.parts = { PIPE, HATCH };
  out.tender = tender(B, axle(B, 1.95, 5.75, '#242122', 9, 5)); out.engine = engine(B);
  return { B, out };
}
export function buildTrain(stacks, raw = false) {
  const { B, out } = trainMesh(stacks), { PIPE, HATCH } = out.parts; delete out.parts; let n = 0;
  for (const [i, at, y] of stacks) out['coach' + i].stamp(i === 3 ? HATCH[n++ % 3] : PIPE, -HALF + 56 * at, y, arch(y));
  B.pack(); if (raw) return { B, out };
  let nv = 0, ni = 0; for (const k of CARS) { nv += out[k].v.length; ni += 3 * (out[k].t.length + out[k].g.length); }
  const v = new Float32Array(nv * 16), ix = new Uint32Array(ni), cars = {}, tall = PAGE / (Math.ceil(B.high / 4) * 4); let a = 0, b = 0, base = 0;
  for (const k of CARS) {
    const S = out[k]; for (const q of S.v) { const [x, y] = B.at(q.c, q.s, q.t); v.set([...q.p, q.rig, ...q.n, 0, x, y * tall, q.gloss, q.glow, ...q.piv, 0], a); a += 16; }
    const from = b; for (const f of S.t) { ix[b++] = f[0] + base; ix[b++] = f[1] + base; ix[b++] = f[2] + base; } const mid = b; for (const f of S.g) { ix[b++] = f[0] + base; ix[b++] = f[1] + base; ix[b++] = f[2] + base; } cars[k] = { solid: [from, mid - from], glass: [mid, b - mid] }; base += S.v.length;
  }
  return { v, i: ix, cars, high: B.high };
}
export function shadowShapes(stacks) {
  const v = [], ix = [], cars = {}, quad = (a, b, c, d) => { const n = v.length / 3; v.push(...a, ...b, ...c, ...d); ix.push(n, n + 1, n + 2, n, n + 2, n + 3); };
  const box = (x0, x1, y, z0, z1, c = 0) => { const p = (i, j, k) => [i ? x1 : x0, c + (j ? y : -y), k ? z1 : z0]; quad(p(0, 0, 1), p(1, 0, 1), p(1, 1, 1), p(0, 1, 1)); quad(p(0, 0, 0), p(1, 0, 0), p(1, 0, 1), p(0, 0, 1)); quad(p(0, 1, 0), p(1, 1, 0), p(1, 1, 1), p(0, 1, 1)); quad(p(0, 0, 0), p(0, 1, 0), p(0, 1, 1), p(0, 0, 1)); quad(p(1, 0, 0), p(1, 1, 0), p(1, 1, 1), p(1, 0, 1)); };
  const post = (x, y, z0, z1, r0, r1 = r0) => { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, b = (i + 1) / 8 * TAU, p = (q, r, z) => [x + r * Math.cos(q), y + r * Math.sin(q), z]; quad(p(a, r0, z0), p(b, r0, z0), p(b, r1, z1), p(a, r1, z1)); } }, round = (x0, x1, z, r) => { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, b = (i + 1) / 12 * TAU, p = (x, q) => [x, r * Math.cos(q), z + r * Math.sin(q)]; quad(p(x0, a), p(x1, a), p(x1, b), p(x0, b)); quad(p(x0, a), p(x0, b), [x0, 0, z], [x0, 0, z]); quad(p(x1, a), p(x1, b), [x1, 0, z], [x1, 0, z]); } };
  const add = (k, f) => { const a = ix.length; f(); cars[k] = [a, ix.length - a]; };
  for (let k = 0; k < 5; k++) add('coach' + k, () => {
    box(-HALF + 0.4, HALF - 0.4, INN, 0.5, 14.4); for (let j = 0; j < 8; j++) { const a = lerp(-OUT, OUT, j / 8), b = lerp(-OUT, OUT, (j + 1) / 8); quad([-HALF, a, arch(a)], [HALF, a, arch(a)], [HALF, b, arch(b)], [-HALF, b, arch(b)]); }
    for (const x of [-17.5, 17.5]) box(x - 6, x + 6, 6, 0.6, 3);
    for (const [i, at, y] of stacks) if (i === k) { const x = -HALF + 56 * at; if (k === 3) box(x - 2.8, x + 2.8, 2.45, 14.6, 17.6, y); else { post(x, y, 15.6, 21, 0.75); post(x, y, 21, 22.2, 1.35, 0.2); } }
  });
  add('tender', () => { box(-13, 13, 6.9, 0.5, 13.2); for (let i = 0; i < 6; i++) { const a = lerp(-12.8, 12.8, i / 6), b = lerp(-12.8, 12.8, (i + 1) / 6), z = x => lerp(15.4, 21.4, ss(-12, 12, x)), e = x => 13 + lerp(0.6, 3.3, ss(-12, 11, x)); for (const s of [-1, 1]) { quad([a, s * 6.9, 13], [b, s * 6.9, 13], [b, s * 6.9, e(b)], [a, s * 6.9, e(a)]); quad([a, s * 6.9, e(a)], [b, s * 6.9, e(b)], [b, 0, z(b)], [a, 0, z(a)]); } } });
  add('engine', () => { box(-21.5, 16.8, 6.2, 0.6, 4.4); box(-11, 16.6, 6.9, 6, 6.9); round(-11, 17, 10.6, 4.8); box(-21.4, -10.6, 6.7, 4.6, 16.4); box(-23.6, -9.4, 7.5, 16.4, 18.2); post(13, 0, 14.5, 19.5, 1.65); post(1.6, 0, 14.5, 17.4, 2.05, 1.2); post(7.4, 0, 14.5, 16.9, 1.8, 0.9); box(14.6, 16.5, 0.95, 15, 17); for (const s of [-1, 1]) quad([17.8, s * 7.4, 0.3], [23, 0, 0.3], [21, 0, 6.8], [17.6, s * 6.8, 6.8]); });
  return { v: new Float32Array(v), i: new Uint16Array(ix), cars };
}
