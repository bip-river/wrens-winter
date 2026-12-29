import { build } from './slalomhorsebody.js';

const AT = [[-0.43, 0.75, 0, 0.22, 0.015, 0], [-0.21, 0.765, 0, 0.23, 0.005, 0], [0.02, 0.77, 0, 0.29, -0.04, 0], [0.31, 0.73, 0, 0.115, 0.08, 0], [0.425, 0.81, 0, 0.1, 0.075, 0], [0.525, 0.885, 0, 0.2997, -0.2172, 0], [0.5352, 0.8114, 0, 0.2007, -0.1494, 0], [0.545, 0.9319, -0.05, -0.0007, 0.061, -0.085], [0.545, 0.9319, 0.05, -0.0007, 0.061, 0.085],
  [-0.515, 0.76, 0, -0.025, -0.025, 0], [-0.54, 0.735, 0, -0.015, -0.025, 0], [-0.555, 0.71, 0, -0.01, -0.025, 0], [-0.565, 0.685, 0, -0.005, -0.025, 0], [-0.57, 0.66, 0, 0, -0.025, 0],
  ...[-1, 1].flatMap(k => [[0.2, 0.87, 0.065 * k, 0.12, -0.2, 0.055 * k], [0.32, 0.67, 0.12 * k, -0.12, -0.12, -0.005 * k], [0.2, 0.55, 0.115 * k, 0.035, -0.245, -0.01 * k], [0.235, 0.305, 0.105 * k, -0.015, -0.2, 0], [0.22, 0.105, 0.105 * k, 0.05, -0.095, 0]]),
  ...[-1, 1].flatMap(k => [[-0.37, 0.68, 0.09 * k, 0.16, -0.16, 0.02 * k], [-0.21, 0.52, 0.11 * k, -0.23, -0.185, -0.01 * k], [-0.44, 0.335, 0.1 * k, 0.04, -0.235, 0], [-0.4, 0.1, 0.1 * k, 0.05, -0.09, 0]])];
export const TALL = 2.25;
export const STANDS = [0.255, 0.112, -0.365, 0.105];
export const MOOSE = build({ at: AT, tall: TALL, stands: STANDS, low: 1.12, poise: [0, 0], nose: [0.9, 0.62, 0], lift: 1, stream: 0.3, splay: 0.25, fold: 0.7 });
export const WAYS = { long: 1, spring: 1, head: 0, tail: 0, wide: 1 };

export const HELD = [0.631, 0.9337, -0.08], TIED = [[0.6815, 0.9687, -0.132], [0.5403, 0.9897, -0.2568], [0.6175, 0.9919, -0.3504], [0.477, 1.0117, -0.444], [0.5389, 1.0243, -0.5132], [0.4448, 1.0379, -0.5804]];
const HEAD = 5, { sin, cos, min, max, hypot } = Math, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ss = t => t * t * (3 - 2 * t);
const turn = (d, r) => { const l = hypot(...r) || 1, u = r.map(v => v / l), [x, y, z] = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]], c = d[0] * u[0] + d[1] * u[1] + d[2] * u[2], q = 1 / max(0.05, 1 + c); return [[c + q * x * x, q * x * y - z, q * x * z + y], [q * x * y + z, c + q * y * y, q * y * z - x], [q * x * z - y, q * y * z + x, c + q * z * z]]; };
const OUT = [0.55, 0.494, -0.868, 0.051];
export const TONGUE = [0.7236, 0.6794, 0], BASKET = 40, LOAD = 41, HOOK = [0.45, 1.03, 0.42], WIRE = 0.735;
export class Bough {
  constructor() { this.M = new Float32Array(44 * 12); this.bob = 0; this.bobs = 0; this.tip = null; this.tips = 0; this.S = [...TIED, HOOK].map(() => ({ x: 0, y: 0, vx: 0, vy: 0, px: null, py: 0, ux: 0, uy: 0 })); this.gone = TIED.map(() => false); this.on = false; this.has = false; this.tongue = 0; this.her = null; this.grown = 0; this.off = null; this.far = 0; }
  step(dt, body) {
    const M = this.M, B = body.M; M.fill(0); M.set(B); const j = HEAD * 12, T = TALL, at = (m, p) => [0, 4, 8].map(e => m[e] * p[0] + m[e + 1] * p[1] + m[e + 2] * p[2] + m[e + 3]), H = B.subarray(j, j + 12);
    if (this.tongue > 0.01) { const J = B.subarray(j + 12, j + 24), p = TONGUE.map(v => v * T), o = at(J, p), [L, ...tip] = OUT, d = [0, 4, 8].map(e => J[e] * tip[0] + J[e + 1] * tip[1] + J[e + 2] * tip[2]), w = this.her ? this.her.map((v, i) => v - o[i]) : d, far = hypot(...w) || 1, r = d.map((v, i) => v + (w[i] / far - v) * ss(this.tongue)), R = turn(d, r), k = this.tongue * (this.her ? clamp(far / L, 1, 1.5) : 1);
      for (let e = 0; e < 3; e++) { const i = 39 * 12 + e * 4; for (let n = 0; n < 3; n++) M[i + n] = k * (R[e][0] * J[n] + R[e][1] * J[4 + n] + R[e][2] * J[8 + n]); M[i + 3] = o[e] - (M[i] * p[0] + M[i + 1] * p[1] + M[i + 2] * p[2]); } }
    const BM = M.subarray(32 * 12, 33 * 12); this.far = max(0, this.far - dt / 0.16); if (this.on) { this.grown = min(1, this.grown + dt / 0.14);
    const end = at(H, [HELD[0] * T - 0.4, HELD[1] * T + 0.2, HELD[2] * T - 1]);
    if (dt > 0) { const v = this.tip == null ? 0 : clamp((end[2] - this.tip) / dt, -6, 6), n = Math.ceil(dt / 0.01), h = dt / n; for (let i = 0; i < n; i++) { this.bobs += (-150 * this.bob - 7 * this.bobs - 11 * clamp((v - this.tips) / dt, -40, 40) * 0.09) * h; this.bob = clamp(this.bob + this.bobs * h, -0.3, 0.3); } this.tips = v; } this.tip = end[2];
    const c = cos(this.bob), s = sin(this.bob), hy = HELD[1] * T, hz = HELD[2] * T; for (let e = 0; e < 3; e++) { const [a, b, d, o] = H.subarray(e * 4, e * 4 + 4), hx = HELD[0] * T, k = this.grown, L = [a, b * c + d * s, d * c - b * s, o + b * (hy - hy * c + hz * s) + d * (hz - hz * c - hy * s)]; for (let n = 0; n < 3; n++) BM[e * 4 + n] = L[n] * k; BM[e * 4 + 3] = L[3] + (1 - k) * (L[0] * hx + L[1] * hy + L[2] * hz); } }
    [...TIED, HOOK].forEach((q, i) => {
      const basket = i === TIED.length; if (basket ? !this.has : !this.on) return; const w = this.S[i], p = q.map(v => v * T), o = at(basket ? H : BM, p), g = (basket ? BASKET : 33 + i) * 12, own = basket ? [0, WIRE, 0] : p; if (dt > 0) {
        if (w.px == null) { w.px = o[0]; w.py = o[1]; } const ux = (o[0] - w.px) / dt, uy = (o[1] - w.py) / dt, ax = clamp((ux - w.ux) / dt, -60, 60), ay = clamp((uy - w.uy) / dt, -60, 60), n = Math.ceil(dt / 0.01), h = dt / n; w.ux = ux; w.uy = uy; w.px = o[0]; w.py = o[1];
        for (let m = 0; m < n; m++) { w.vx += (-34 * w.x - 1.7 * w.vx - 2.4 * ax) * h; w.vy += (-34 * w.y - 1.7 * w.vy - 2.4 * ay) * h; w.x = clamp(w.x + w.vx * h, -1.1, 1.1); w.y = clamp(w.y + w.vy * h, -1.1, 1.1); } }
      const l = max(1e-4, hypot(w.x, w.y)), sw = min(1.1, l), nx = w.x / l, ny = w.y / l, C = cos(sw), S_ = sin(sw), size = basket ? 1 : this.gone[i] ? 0 : this.grown, near = basket && this.far > 0 ? this.far * this.far * (3 - 2 * this.far) : 0, sa = sin(body.a), ca = cos(body.a);
      const F = [sa, ca, 0], U = [0, 0, 1], R = [-ca, sa, 0], tip = v => { const d = v[0] * nx + v[1] * ny, z = v[2]; return [v[0] + nx * (d * (C - 1) - z * S_), v[1] + ny * (d * (C - 1) - z * S_), z * C + d * S_]; };
      const f = tip(F), u = tip(U), r = tip(R); for (let e = 0; e < 3; e++) { M[g + e * 4] = f[e] * size; M[g + e * 4 + 1] = u[e] * size; M[g + e * 4 + 2] = r[e] * size; M[g + e * 4 + 3] = o[e] + (near ? near * this.off[e] : 0) - size * (f[e] * own[0] + u[e] * own[1] + r[e] * own[2]); }
    });
    return this;
  }
  apple(i) { const p = TIED[i], M = this.M.subarray((33 + i) * 12, (34 + i) * 12), q = [p[0] * TALL, (p[1] - 0.12) * TALL, p[2] * TALL]; return [0, 4, 8].map(e => M[e] * q[0] + M[e + 1] * q[1] + M[e + 2] * q[2] + M[e + 3]); }
  hook(body) { const H = body.M.subarray(HEAD * 12, HEAD * 12 + 12), q = HOOK.map(v => v * TALL); return [0, 4, 8].map(e => H[e] * q[0] + H[e + 1] * q[1] + H[e + 2] * q[2] + H[e + 3]); }
}
