
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const TAU = Math.PI * 2;

const PROFILE = [[0.052, -0.012, 0.004, 0.004, 0.004], [0.064, -0.010, 0.064, 0.058, 0.064], [0.092, -0.004, 0.112, 0.102, 0.106], [0.138, 0.004, 0.142, 0.134, 0.126], [0.212, 0.010, 0.156, 0.149, 0.129], [0.292, 0.012, 0.151, 0.148, 0.122],
  [0.366, 0.014, 0.137, 0.133, 0.112], [0.440, 0.014, 0.110, 0.104, 0.096], [0.500, 0.010, 0.094, 0.087, 0.086], [0.540, 0.010, 0.082, 0.078, 0.078], [0.575, 0.016, 0.079, 0.080, 0.078], [0.612, 0.022, 0.078, 0.083, 0.074], [0.648, 0.020, 0.071, 0.074, 0.069], [0.675, 0.016, 0.052, 0.054, 0.053], [0.690, 0.012, 0.029, 0.030, 0.030], [0.696, 0.010, 0.002, 0.002, 0.002]];
const HEAD_AT = [0.022, 0, 0.612];
const NECK = 0.50, BENDS = 0.13, ROLLS = 0.04, TURNS = 0.30;
const UP = 40, ROUND = 30;
const PART = { body: 0, flipper: 1, foot: 2, beak: 3, tail: 4, leg: 5 };

const spline = (i, k, e) => { const P = PROFILE, a = P[Math.max(0, i - 1)][k], b = P[i][k], c = P[i + 1][k], d = P[Math.min(P.length - 1, i + 2)][k]; return 0.5 * (2 * b + (c - a) * e + (2 * a - 5 * b + 4 * c - d) * e * e + (3 * b - a - 3 * c + d) * e * e * e); };
const STATIONS = Array.from({ length: UP + 1 }, (_, n) => { const t = n / UP * (PROFILE.length - 1), i = Math.min(PROFILE.length - 2, Math.floor(t)), e = t - i; return [0, 1, 2, 3, 4].map(k => (k ? Math.max(0.002, spline(i, k, e)) : spline(i, k, e))); });

export const rest = () => ({ pitch: 0, roll: 0, twist: 0, bend: 0.04, squash: 0, neck: 0, yaw: 0, nod: 0, tilt: 0, flip: [0.24, 0.24], back: [0.08, 0.08], flex: [0, 0], foot: [{ f: 0, s: 0.066, z: 0, turn: 0.28, tip: 0 }, { f: 0, s: 0.066, z: 0, turn: 0.28, tip: 0 }], loose: 0, tail: 0.58, wag: 0, beak: 0, breath: 0 });

const turnX = (v, c, s, o) => { const y = v[1], z = v[2] - o; v[1] = y * c - z * s; v[2] = y * s + z * c + o; };
const turnY = (v, c, s, o) => { const x = v[0], z = v[2] - o; v[0] = x * c + z * s; v[2] = -x * s + z * c + o; };
const turnZ = (v, c, s) => { const x = v[0], y = v[1]; v[0] = x * c - y * s; v[1] = x * s + y * c; };
function ready(q) {
  const k = [1 + 0.10 * q.squash, 1 + 0.13 * q.squash, 1 - 0.19 * q.squash];
  return { q, k, pc: Math.cos(q.pitch), ps: Math.sin(q.pitch), rc: Math.cos(q.roll), rs: Math.sin(q.roll), wc: Math.cos(q.twist || 0), ws: Math.sin(q.twist || 0) };
}
function carry(R, p, n, head, zr, breathe = 0) {
  const { q, k } = R;
  p[0] *= k[0]; p[1] *= k[1]; p[2] *= k[2]; n[0] /= k[0]; n[1] /= k[1]; n[2] /= k[2];
  if (breathe) { p[0] *= 1 + breathe; p[1] *= 1 + breathe; }
  if (head > 0) {
    const o = NECK * k[2]; p[2] += q.neck * head; const tc = Math.cos(q.tilt * head), ts = Math.sin(q.tilt * head), nc = Math.cos(-q.nod * head), ns = Math.sin(-q.nod * head), yc = Math.cos(q.yaw * head), ys = Math.sin(q.yaw * head);
    turnX(p, tc, ts, o); turnX(n, tc, ts, 0); turnY(p, nc, ns, o); turnY(n, nc, ns, 0); turnZ(p, yc, ys); turnZ(n, yc, ys);
  }
  const b = q.bend * ss(0.10, 0.36, zr); if (b) { const c = Math.cos(b), s = Math.sin(b); turnY(p, c, s, BENDS); turnY(n, c, s, 0); }
  turnZ(p, R.wc, R.ws); turnZ(n, R.wc, R.ws); turnX(p, R.rc, R.rs, ROLLS); turnX(n, R.rc, R.rs, 0); turnY(p, R.pc, R.ps, TURNS); turnY(n, R.pc, R.ps, 0);
}

function build() {
  const parts = [], col = [], loc = [], ao = [], tri = []; let n = 0;
  const grid = (rows, around, closed, put, fix) => {
    const first = n;
    for (let i = 0; i < rows; i++) for (let j = 0; j < around; j++) { const [c, l = [9, 9, 9], a = 1] = fix(i, j); col.push(...c); loc.push(...l); ao.push(a); n++; }
    for (let i = 0; i < rows - 1; i++) for (let j = 0; j < around - (closed ? 0 : 1); j++) { const a = first + i * around + j, b = first + i * around + (j + 1) % around, c = a + around, d = b + around; tri.push(a, b, c, b, d, c); }
    parts.push({ first, rows, around, put });
  };
  const ang = j => -Math.PI + TAU * j / ROUND;
  grid(UP + 1, ROUND, true, (R, i, j, p, m) => {
    const [z, x0, rx, rf, rb] = STATIONS[i], a = ang(j), c = Math.cos(a), s = Math.sin(a), d = c > 0 ? rf : rb;
    p[0] = x0 + c * d; p[1] = s * rx; p[2] = z;
    const up = STATIONS[Math.min(UP, i + 1)], dn = STATIONS[Math.max(0, i - 1)], dz = up[0] - dn[0] || 1e-4, slope = ((up[2] - dn[2]) * s * s + ((c > 0 ? up[3] - dn[3] : up[4] - dn[4])) * c * c) / dz;
    m[0] = c / d; m[1] = s / rx; const l = Math.hypot(m[0], m[1]) || 1; m[0] /= l; m[1] /= l; m[2] = -slope - ((up[1] - dn[1]) / dz) * c; if (i === 0) { m[0] = 0; m[1] = 0; m[2] = -1; } if (i === UP) { m[0] = 0; m[1] = 0; m[2] = 1; }
    const b = z > 0.2 && z < 0.44 ? Math.sin(Math.PI * (z - 0.2) / 0.24) : 0;
    carry(R, p, m, ss(0.475, 0.585, z), z, R.q.breath * b);
  }, (i, j) => { const [z, x0, rx, rf, rb] = STATIONS[i], a = ang(j), c = Math.cos(a); return [[PART.body, z, Math.cos(a), Math.sin(a)], [x0 + c * (c > 0 ? rf : rb) - HEAD_AT[0], Math.sin(a) * rx, z - HEAD_AT[2]], lerp(0.55, 1, ss(0.05, 0.2, z)) * (1 - 0.16 * Math.pow(Math.abs(Math.sin(a)), 6) * (z > 0.18 && z < 0.42 ? 1 : 0))]; });
  const LEN = 0.275, AT = [0.002, 0.109, 0.408], chord = t => 0.001 + (0.45 + 0.55 * ss(0, 0.16, t)) * (t < 0.25 ? lerp(0.088, 0.120, t / 0.25) : t < 0.62 ? lerp(0.120, 0.092, (t - 0.25) / 0.37) : t < 0.92 ? lerp(0.092, 0.050, (t - 0.62) / 0.30) : lerp(0.050, 0.008, (t - 0.92) / 0.08));
  for (const side of [-1, 1]) {
    const e = side < 0 ? 0 : 1, T = 12, C = 16;
    grid(T + 1, C, true, (R, i, j, p, m) => {
      const t = i / T, a = TAU * j / C, cc = Math.cos(a), sn = Math.sin(a), w = chord(t) / 2, th = 0.0125 * (1 - 0.66 * t) * (0.3 + 0.7 * ss(0, 0.12, t)), q = R.q;
      p[0] = cc * w - 0.026 * t * t; p[1] = side * sn * th; p[2] = -t * LEN;
      m[0] = cc / w; m[1] = side * sn / th; m[2] = 0; const l = Math.hypot(m[0], m[1]) || 1; m[0] /= l; m[1] /= l;
      const out = q.flip[e] + q.flex[e] * t * t, oc = Math.cos(out), os = Math.sin(out) * side, bc = Math.cos(q.back[e]), bs = Math.sin(q.back[e]);
      for (const v of [p, m]) { turnX(v, oc, os, 0); turnY(v, bc, bs, 0); }
      p[0] += AT[0]; p[1] += side * (AT[1] + 0.006); p[2] += AT[2];
      carry(R, p, m, 0, AT[2]);
    }, (i, j) => { const t = i / T, a = TAU * j / C; return [[PART.flipper, t, Math.cos(a), Math.sin(a)], undefined, lerp(0.7, 1, ss(0, 0.35, t))]; });
  }
  const SOLE = [[-0.030, -0.017], [-0.006, -0.030], [0.030, -0.036], [0.082, -0.044], [0.060, -0.022], [0.047, -0.016], [0.064, -0.008], [0.100, 0.000], [0.064, 0.008], [0.047, 0.016], [0.060, 0.022], [0.082, 0.044], [0.030, 0.036], [-0.006, 0.030], [-0.030, 0.017], [-0.036, 0.000]];
  const RIM = [[0, 0.000, 0.2], [0.55, 0.0005, 0.55], [1, 0.002, 1], [1.04, 0.010, 1], [0.95, 0.019, 1], [0.5, 0.029, 0.55], [0, 0.034, 0.2]];
  for (const side of [-1, 1]) {
    const e = side < 0 ? 0 : 1;
    const foot = (R, v, m, x, y, z) => {
      const F = R.q.foot[e], tc = Math.cos(F.tip), ts = Math.sin(F.tip), yc = Math.cos(F.turn * side), ys = Math.sin(F.turn * side);
      v[0] = x; v[1] = y; v[2] = z; turnY(v, tc, ts, 0); turnY(m, tc, ts, 0); turnZ(v, yc, ys); turnZ(m, yc, ys); v[0] += F.f; v[1] += side * F.s; v[2] += F.z;
      const k = R.q.loose; if (k > 0) { const a = [v[0], v[1], v[2]], b = [m[0], m[1], m[2]]; turnZ(a, R.wc, R.ws); turnZ(b, R.wc, R.ws); turnX(a, R.rc, R.rs, ROLLS); turnX(b, R.rc, R.rs, 0); turnY(a, R.pc, R.ps, TURNS); turnY(b, R.pc, R.ps, 0); for (let i = 0; i < 3; i++) { v[i] = lerp(v[i], a[i], k); m[i] = lerp(m[i], b[i], k); } }
    };
    grid(RIM.length, SOLE.length, true, (R, i, j, p, m) => {
      const [out, z, , ] = RIM[i], [x, y] = SOLE[j], cx = 0.012, px = lerp(cx, x, out), py = lerp(0, y, out);
      const up = i >= 4 ? 1 : i <= 2 ? -1 : 0, dx = x - cx, dy = y, dl = Math.hypot(dx, dy) || 1; m[0] = up ? 0 : dx / dl; m[1] = up ? 0 : dy / dl; m[2] = up;
      foot(R, p, m, px, py, z * (1 - 0.55 * ss(0.02, 0.09, px)));
    }, (i, j) => { const [out, , ] = RIM[i], x = lerp(0.012, SOLE[j][0], out); return [[PART.foot, x, SOLE[j][1], i <= 2 ? -1 : 1], undefined, i <= 1 ? 0.5 : 1]; });
    grid(5, 10, true, (R, i, j, p, m) => {
      const t = i / 4, a = TAU * j / 10, r = lerp(0.022, 0.052, t), c = Math.cos(a), s = Math.sin(a);
      const top = [0.004, side * 0.060, 0.150], tn = [0, 0, 0]; carry(R, top, tn, 0, 0.15);
      const low = [0, 0, 0], ln = [0, 0, 1]; foot(R, low, ln, -0.002, 0, 0.026);
      for (let k = 0; k < 3; k++) p[k] = lerp(low[k], top[k], t);
      p[0] += c * r; p[1] += s * r; m[0] = c; m[1] = s; m[2] = 0;
    }, i => [[PART.leg, i / 4, 0, 0], undefined, lerp(1, 0.65, i / 4)]);
  }
  for (const low of [0, 1]) {
    const len = low ? 0.046 : 0.060;
    grid(7, 10, true, (R, i, j, p, m) => {
      const t = i / 6, a = TAU * j / 10, c = Math.cos(a), s = Math.sin(a), r = (low ? 0.020 : 0.031) * Math.pow(1 - t, 0.62) + 0.0018;
      let x = t * len, y = s * r, z = c * r * (low ? 0.6 : 0.82) - (low ? 0.012 : -0.002) - (low ? 0.002 : 0.011) * t * t;
      m[0] = r / len; m[1] = s; m[2] = c;
      const g = R.q.beak * (low ? 0.55 : -0.12), gc = Math.cos(g), gs = Math.sin(g); p[0] = x; p[1] = y; p[2] = z; turnY(p, gc, gs, 0); turnY(m, gc, gs, 0);
      p[0] += 0.088; p[2] += 0.607;
      carry(R, p, m, 1, 0.6);
    }, i => [[PART.beak, i / 6, low, 0], undefined, low ? 0.75 : 1]);
  }
  grid(9, 10, true, (R, i, j, p, m) => {
    const t = i / 8, a = TAU * j / 10, c = Math.cos(a), s = Math.sin(a), w = lerp(0.072, 0.008, t), th = lerp(0.028, 0.003, t), q = R.q, d = q.tail, dc = Math.cos(d), ds = Math.sin(d);
    let x = -t * 0.215, y = s * w, z = c * th; m[0] = 0; m[1] = s / w; m[2] = c / th; const l = Math.hypot(m[1], m[2]) || 1; m[1] /= l; m[2] /= l;
    p[0] = x; p[1] = y; p[2] = z; turnY(p, dc, -ds, 0); turnY(m, dc, -ds, 0); const wc = Math.cos(q.wag), ws = Math.sin(q.wag); turnZ(p, wc, ws); turnZ(m, wc, ws);
    p[0] -= 0.092; p[2] += 0.128; carry(R, p, m, 0, 0.1);
  }, i => [[PART.tail, i / 8, 0, 0], undefined, 0.9]);
  return { parts, n, col: new Float32Array(col), loc: new Float32Array(loc), ao: new Float32Array(ao), tri: new Uint16Array(tri) };
}

export class PenguinBody {
  constructor() { Object.assign(this, build()); this.pos = new Float32Array(this.n * 3); this.nor = new Float32Array(this.n * 3); this.min = [0, 0, 0]; this.max = [0, 0, 0]; this.sits = 0; }
  pose(q, ground = 1) {
    const R = ready(q), p = [0, 0, 0], m = [0, 0, 0], P = this.pos, N = this.nor; let lo = 9;
    for (const part of this.parts) for (let i = 0; i < part.rows; i++) for (let j = 0; j < part.around; j++) {
      part.put(R, i, j, p, m); const at = (part.first + i * part.around + j) * 3, l = Math.hypot(m[0], m[1], m[2]) || 1;
      P[at] = p[0]; P[at + 1] = p[1]; P[at + 2] = p[2]; N[at] = m[0] / l; N[at + 1] = m[1] / l; N[at + 2] = m[2] / l; if (p[2] < lo) lo = p[2];
    }
    const lift = -lo * ground; this.sits = lift; const a = this.min, b = this.max; a[0] = a[1] = a[2] = 9; b[0] = b[1] = b[2] = -9;
    for (let at = 0; at < P.length; at += 3) { P[at + 2] += lift; for (let k = 0; k < 3; k++) { const v = P[at + k]; if (v < a[k]) a[k] = v; if (v > b[k]) b[k] = v; } }
    return this;
  }
  mouth() { const q = this.parts.find(part => this.col[part.first * 4] === PART.beak), at = (q.first + (q.rows - 1) * q.around) * 3; return [this.pos[at], this.pos[at + 1], this.pos[at + 2]]; }
}
