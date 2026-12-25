export const TALL = 0.82, FLAT = 0.72;
export const BONES = 'pelvis loin chest neck neck2 head jaw earl earr t0 t1 t2 t3 t4 lsc lhu lra lpw rsc rhu rra rpw lfe lti lmt lft rfe rti rmt rft lto rto'.split(' ');
const AT = [[-0.53, 0.84, 0, 0.285, 0.085, 0], [-0.245, 0.925, 0, 0.33, -0.005, 0], [0.085, 0.92, 0, 0.27, 0.01, 0], [0.355, 0.93, 0, 0.107, 0.06, 0], [0.462, 0.99, 0, 0.098, 0.055, 0], [0.56, 1.045, 0, 0.354, -0.115, 0], [0.654, 0.955, 0, 0.227, -0.04, 0], [0.556, 1.131, -0.085, 0.005, 0.099, -0.04], [0.556, 1.131, 0.085, 0.005, 0.099, 0.04],
  [-0.636, 0.844, 0, -0.051, -0.096, 0], [-0.687, 0.748, 0, -0.026, -0.106, 0], [-0.714, 0.642, 0, -0.011, -0.108, 0], [-0.725, 0.534, 0, -0.008, -0.109, 0], [-0.732, 0.425, 0, -0.011, -0.108, 0],
  [0.265, 0.918, -0.093, 0.135, -0.246, -0.034], [0.4, 0.672, -0.127, -0.19, -0.219, 0.02], [0.21, 0.453, -0.107, 0.095, -0.291, 0.031], [0.305, 0.162, -0.076, 0.025, -0.134, -0.008], [0.265, 0.918, 0.093, 0.135, -0.246, 0.034], [0.4, 0.672, 0.127, -0.19, -0.219, -0.02], [0.21, 0.453, 0.107, 0.095, -0.291, -0.031], [0.305, 0.162, 0.076, 0.025, -0.134, 0.008],
  [-0.565, 0.805, -0.09, 0.18, -0.305, -0.02], [-0.385, 0.5, -0.11, -0.205, -0.248, 0.024], [-0.59, 0.252, -0.087, 0.07, -0.224, -0.003], [-0.52, 0.028, -0.09, 0.098, -0.009, 0], [-0.565, 0.805, 0.09, 0.18, -0.305, 0.02], [-0.385, 0.5, 0.11, -0.205, -0.248, -0.024], [-0.59, 0.252, 0.087, 0.07, -0.224, 0.003], [-0.52, 0.028, 0.09, 0.098, -0.009, 0], [0.33, 0.028, -0.084, 0.102, -0.007, -0.007], [0.33, 0.028, 0.084, 0.102, -0.007, 0.007]];
const I = Object.fromEntries(BONES.map((b, i) => [b, i])), S = TALL, R = AT.map(b => [b[0] * S, b[1] * S, b[2] * S]), D = AT.map(b => [b[3] * S, b[4] * S, b[5] * S]);
export const EYES = [[0.6738, 1.0508, -0.0635], [0.6738, 1.0508, 0.0635]].map(e => e.map(v => v * S));

export const NOSE = [0.914 * S, 0.93 * S, 0];
const STOUT = { pelvis: [1.26, 1], loin: [1.17, 1], chest: [1.36, 1], neck: [1.36, 1.04], neck2: [1.3, 1.06], head: [1.27, 1.16], jaw: [1.27, 1.16], ear: [1.3, 1.3], t: [1.5, 1.04], sc: [1.3, 1], hu: [1.3, 1], ra: [1.36, 1], pw: [1.42, 1.05], to: [1.2, 1.12], fe: [1.24, 1], ti: [1.3, 1], mt: [1.42, 1], ft: [1.2, 1.12] };
const HEADED = new Set(['head', 'jaw', 'earl', 'earr']);
export function stout(p, b) {
  const o = [0, 0, 0]; for (const [i, w] of b) {
    const n = BONES[i], [a, l] = STOUT[n] || STOUT[n.slice(1)] || STOUT[n.slice(0, 3)] || STOUT[n[0]], j = HEADED.has(n) ? I.head : i, q = R[j], d = D[j], L2 = d[0] * d[0] + d[1] * d[1] + d[2] * d[2], v = [p[0] - q[0], p[1] - q[1], p[2] - q[2]], f = (v[0] * d[0] + v[1] * d[1] + v[2] * d[2]) / L2;
    for (let e = 0; e < 3; e++) { const on = d[e] * f, spine = i < 5 && e === 1 ? 1 + (a - 1) * (v[1] - on > 0 ? 0.15 : 0.55) : a; o[e] += w * (q[e] + on * l + (v[e] - on) * spine); }
  }
  return o;
}


const PI = Math.PI, TAU = PI * 2, { sin, cos, atan2, hypot, abs, min, max, sqrt } = Math;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), mix = (a, b, t) => a + (b - a) * t, mod = (a, n = 1) => ((a % n) + n) % n;
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const turn = a => { a = mod(a + PI, TAU) - PI; return a; };

const mul = (a, b) => [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2], a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
const rot = (q, x, y, z) => { const [w, a, b, c] = q, t = 2 * (b * z - c * y), u = 2 * (c * x - a * z), v = 2 * (a * y - b * x); return [x + w * t + b * v - c * u, y + w * u + c * t - a * v, z + w * v + a * u - b * t]; };
const F_ = a => [cos(a / 2), sin(a / 2), 0, 0], U_ = a => [cos(a / 2), 0, sin(a / 2), 0], R_ = a => [cos(a / 2), 0, 0, sin(a / 2)];
function two(ax, ay, cx, cy, l1, l2, side) {
  let x = cx - ax, y = cy - ay, d = hypot(x, y) || 1e-6; const most = (l1 + l2) * 0.997, least = abs(l1 - l2) * 1.06;
  if (d > most) { x *= most / d; y *= most / d; d = most; } else if (d < least) { x *= least / d; y *= least / d; d = least; }
  const a = atan2(y, x) + side * Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)); return [ax + cos(a) * l1, ay + sin(a) * l1, ax + x, ay + y];
}
class Follow { constructor(x, w, z) { this.x = this.t = x; this.v = 0; this.w = w; this.z = z; } step(dt, w = this.w) { for (let h = dt; h > 1e-6; h -= 1 / 90) { const k = min(h, 1 / 90); this.v += (w * w * (this.t - this.x) - 2 * this.z * w * this.v) * k; this.x += this.v * k; } return this.x; } set(x) { this.x = this.t = x; this.v = 0; } }

const WALK = [0.75, 0.25, 0.5, 0], TROT = [0.02, 0.52, 0.5, 0];
const RUN = (lead, cross, quick) => { const a = mix(0.36, 0.46, quick), g = mix(0.14, 0.12, quick), h = mix(0.15, 0.11, quick), f = lead * cross > 0 ? [a, a + g] : [a + g, a]; return lead > 0 ? [...f, 0, h] : [...f, h, 0]; };
const LEG = [{ s: 'r', f: 0.375, r: 0.084 }, { s: 'l', f: 0.375, r: -0.084 }, { s: 'r', f: -0.475, r: 0.09, hind: 1 }, { s: 'l', f: -0.475, r: -0.09, hind: 1 }].map(q => ({ ...q, f: q.f * S, r: q.r * S }));
export const gaitOf = v => { const w = 1 - ss(1.1, 1.7, v), g = ss(3.2, 4.2, v); return [w, 1 - w - g, g]; };

export class WolfBody {
  constructor(seed = 0, o = {}) {
    const h = n => { const v = sin((seed + 1) * 127.1 * n + 311.7) * 43758.5453; return v - Math.floor(v); };
    this.who = { long: mix(0.93, 1.09, h(1)), spring: mix(0.8, 1.25, h(2)), head: mix(-0.1, 0.16, h(3)), tail: mix(-0.12, 0.3, h(4)), cross: h(5) < 0.7 ? 1 : -1, ear: h(6), wide: mix(0.9, 1.15, h(7)), ...o };
    this.h = h; this.t = h(8) * 50; this.ph = h(9); this.lead = h(10) < 0.5 ? 1 : -1; this.lead0 = 0; this.x = this.y = this.z = this.a = this.v = this.w = 0; this.off = RUN(this.lead, this.who.cross, 1); this.down = [0.3, 0.3, 0.3, 0.3];
    const f = (x, w, z) => new Follow(x, w, z);
    this.s = { bend: f(0, 7, 0.9), lean: f(0, 6.5, 0.85), yaw: f(0, 7, 0.8), nod: f(0, 6, 0.8), tilt: f(0, 5, 0.8), pitch: f(0, 13, 0.7), sit: f(0, 4.4, 0.95), howl: f(0, 3.2, 0.95), lie: f(0, 3.4, 0.95), bow: f(0, 7, 0.8), ears: f(0, 11, 0.7), jaw: f(0, 12, 0.8), push: f(0, 7, 0.6), dip: f(0, 15, 0.55), low: f(0, 4, 0.9) };
    this.tl = [0, 1, 2, 3, 4].map(() => [f(0, 9, 0.42), f(0, 9, 0.42)]); this.flick = [f(0, 24, 0.5), f(0, 24, 0.5)]; this.idle = 1; this.gaze = [0, 0, 0]; this.shook = 9;
    this.foot = LEG.map(() => ({ x: 0, y: 0, z: 0, lx: 0, ly: 0, on: false, q: 0, fold: 0, roll: 0, load: 0, e: [0, 0, 0] })); this.new = true; this.fly = null; this.M = new Float32Array(32 * 12); this.lag = new Float32Array(96); this.lagv = new Float32Array(96); this.was = null; this.P = []; this.Q = []; this.steps = [];
  }
  stride(v = this.v) { const [w, t, g] = gaitOf(v); return S * this.who.long * (w * mix(0.8, 1.35, clamp(v / 1.5, 0, 1)) + t * mix(1.4, 2.2, clamp((v - 1.4) / 2.2, 0, 1)) + g * mix(2.7, 5, clamp((v - 3.4) / 7, 0, 1))); }
  shake() { this.shook = 0; }
  leap(k) { this.fly = k; }
  step(dt, to) {
    const { s, who } = this, dt1 = max(dt, 1e-3), first = this.new; this.t += dt; const t = this.t;
    const w = first || !dt ? 0 : clamp(turn(to.a - this.a) / dt1, -9, 9); this.w += (w - this.w) * (first ? 1 : min(1, dt * 14)); const pv = this.v;
    this.x = to.x; this.y = to.y; this.z = to.z || 0; this.a = to.a; this.v = to.v; const v = max(0, to.v), push = clamp((v - pv) / dt1, -30, 30);
    for (const k of ['sit', 'howl', 'lie', 'bow', 'ears', 'jaw', 'low']) s[k].t = to[k] || 0;
    s.bend.t = clamp(this.w / max(v, 1.3) * 2.1, -1, 1); s.lean.t = clamp(this.w * v * 0.045, -0.4, 0.4); s.push.t = clamp(push * 0.02, -0.14, 0.12);
    const [W, T, G] = gaitOf(v), mv = ss(0.03, 0.35, v), still = 1 - mv, quick = clamp((v - 3.6) / 5, 0, 1), sitting = max(s.sit.x, s.lie.x);
    if ((this.idle -= dt) < 0) { const r = n => this.h(n + (t * 7.3) % 97); this.idle = 0.7 + r(11) * 2.4; const c = mix(0.35, 1, still) * (1 - s.howl.t); this.gaze = [r(12) < 0.4 ? 0 : (r(13) - 0.5) * 1.1 * c, (r(14) - 0.6) * 0.25 * c, r(15) < 0.6 ? 0 : (r(16) - 0.5) * 0.4 * c * still]; if (r(17) < 0.7) this.flick[r(18) < 0.5 ? 0 : 1].v += 8; }
    s.yaw.t = clamp((to.look ? to.look[0] : 0) + this.gaze[0] * (to.look ? 0.3 : 1) + this.w * 0.16, -1.5, 1.5) * (1 - 0.6 * s.howl.x); s.nod.t = (to.look ? to.look[1] : 0) + this.gaze[1]; s.tilt.t = this.gaze[2];
    for (const k in s) s[k].step(dt); this.flick.forEach(q => q.step(dt)); if (this.shook < 9) this.shook += dt;
    const sk = this.shook, skE = ss(0, 0.14, sk) * ss(1.45, 0.75, sk), shk = p => (skE ? skE * sin((sk - p) * TAU * 5.2) * ss(0, 0.1, sk - p) : 0);

    const sl = this.stride(v), about = clamp(abs(this.w) * 0.35 - 0.05, 0, 1) * still * (1 - sitting), fq = max(v / sl, about * 1.7), air = this.fly; this.fly = null;
    if (G > 0.5 && this.w * this.lead < -0.55) { this.lead0 += dt; if (this.lead0 > 0.25) { this.lead *= -1; this.lead0 = 0; } } else this.lead0 = 0;
    const run = RUN(this.lead, who.cross, quick), dG = clamp(0.74 * S / sl, 0.17, 0.36);
    const T0 = [0, 1, 2, 3].map(i => { const a = W > max(T, G) ? WALK[i] : T > G ? TROT[i] : run[i]; return a; }), D0 = W * 0.64 + T * 0.45 + G * dG;
    for (let i = 0; i < 4; i++) { const d = mod(T0[i] - this.off[i] + 0.5) - 0.5; this.off[i] = first ? T0[i] : this.off[i] + clamp(d, -1.3 * fq * dt, 1.3 * fq * dt); this.down[i] += (D0 - this.down[i]) * (first ? 1 : min(1, dt * 8)); }
    const up4 = this.foot.some(f => !f.on) && v < 0.05 && !about;
    if (air == null) this.ph += dt * (up4 ? 1.6 : fq) * (to.hurry || 1); else this.ph += dt * 0.2;
    const ph = this.ph, C = (k, p) => cos(k * TAU * (ph - p)), sa = sin(this.a), ca = cos(this.a), on = air == null ? 1 : 0;

    const wide = mix(1, 0.55, G) * who.wide, hop = air == null ? 0 : air;
    for (let i = 0; i < 4; i++) {
      const L = LEG[i], F = this.foot[i], q = mod(ph - this.off[i]), d = this.down[i], was = F.on; let x, y, z = 0, fold = 0, roll = 0, load = 0;
      const place = (f, r, X = this.x, Y = this.y, S_ = sa, C_ = ca) => [X + f * S_ - r * C_, Y + f * C_ + r * S_];
      if (first) { const [hx, hy] = place(L.f + (q < d && fq > 0 ? v * (d / 2 - q) / fq : 0), L.r * wide); F.x = F.lx = hx; F.y = F.ly = hy; }
      F.q = q;
      if (air != null) {
        F.on = false; const reach = L.hind ? mix(-0.98, 0.02, ss(0.3, 1.1, hop)) : mix(0.3, 0.86, ss(0.15, 0.85, hop)), high = L.hind ? mix(0.26, 0.36, sin(PI * min(1, hop * 1.1))) : mix(0.4, 0.13, ss(0.35, 0.95, hop)), o = (i % 2 ? 1 : -1) * this.lead * 0.05;
        [x, y] = place((reach + o) * S, L.r * 0.8); z = this.z + (high + o * 0.5) * S; fold = L.hind ? 0.75 * sin(PI * clamp(hop * 0.9, 0, 1)) : 1.15 * (1 - ss(0.3, 0.8, hop)); F.lx = x; F.ly = y; F.lz = z; F.aloft = 1;
      } else if (sitting > 0.35 && L.hind) { const fold_ = s.lie.x > s.sit.x ? -0.36 : -0.17; [x, y] = place((fold_) * S, L.r * 1.35); F.on = true; F.lx = x; F.ly = y; }
      else if (q < d) {
        const k = q / d; if (!was) { this.steps.push([i, F.x, F.y]); F.lz = 0; F.aloft = 0; } F.on = true; x = was ? F.px : F.x; y = was ? F.py : F.y; F.px = x; F.py = y; F.lx = x; F.ly = y; roll = ss(0.66, 1, k) * (mv + about); load = sin(k * PI) * max(mv, about);
      } else {
        const k = clamp((q - d) / (1 - d), 0, 1), left = (1 - k) * (1 - d) / max(fq, 0.8) / (to.hurry || 1); F.on = false; if (was) { F.lx = F.x; F.ly = F.y; F.lz = 0; }
        const a1 = this.a + clamp(this.w * left, -0.7, 0.7), am = this.a + clamp(this.w * left * 0.5, -0.35, 0.35), g = v * left; const [tx, ty] = place(L.f + (L.hind ? 0.03 * G * S : 0) + v * d / (2 * max(fq, 0.8)), L.r * wide, this.x + g * sin(am), this.y + g * cos(am), sin(a1), cos(a1));
        const m = 0.45 * v * (1 - d) / max(fq, 0.8), k2 = k * k, k3 = k2 * k, h0 = 2 * k3 - 3 * k2 + 1, h1 = k3 - 2 * k2 + k, h2 = 3 * k2 - 2 * k3; x = h0 * F.lx + h1 * m * sa + h2 * tx; y = h0 * F.ly + h1 * m * ca + h2 * ty;
        const l = L.hind ? 0.07 * W + 0.12 * T + 0.2 * G : 0.09 * W + 0.16 * T + 0.25 * G, c = L.hind ? 0.72 * W + 0.92 * T + 1 * G : 1.02 * W + 1.28 * T + 1.5 * G, m1 = max(mv, about); z = sin(PI * k ** (L.hind ? 0.62 : 0.78)) * l * S * m1 + (F.lz || 0) * (1 - ss(0, 0.6, k)); fold = sin(PI * k ** 0.66) ** 1.15 * c * m1; roll = (1 - k) ** 3 * m1;
      }
      if (!first && (F.kind !== (air != null ? 1 : sitting > 0.35 && L.hind ? 2 : 0))) { F.e = [F.x - x, F.y - y, F.z - z]; F.ek = 1; } F.kind = air != null ? 1 : sitting > 0.35 && L.hind ? 2 : 0;
      if (F.ek > 0) { F.ek = max(0, F.ek - dt / 0.16); const e = F.ek * F.ek * (3 - 2 * F.ek); x += F.e[0] * e; y += F.e[1] * e; z += F.e[2] * e; if (F.on) { F.px = x - F.e[0] * e; F.py = y - F.e[1] * e; } }
      F.x = x; F.y = y; F.z = max(0, z); F.fold += (fold - F.fold) * (first ? 1 : min(1, dt * 40)); F.roll = roll; F.load += (load - F.load) * (first ? 1 : min(1, dt * 40));
    }
    this.new = false;

    const sit = s.sit.x, ly = s.lie.x, bow = s.bow.x, how = s.howl.x, sp = who.spring * (0.75 + 0.5 * quick), low = s.low.x, wt = still * (1 - sitting) * (0.01 * sin(t * 0.53) + 0.007 * sin(t * 0.31 + 2)), br = sin(t * mix(2.1, 6.5, quick)) * 0.5, pu = s.push.x;
    const stretch = air == null ? 0 : sin(PI * clamp(hop * 1.15, 0, 1)), flex = on * G * sp * C(1, 0.95) - stretch * 0.75, dn = on * (W * 0.012 + T * 0.03 + G * 0.05) * mv + low * 0.14 + 0.015 * about;
    const upF = on * mv * sp * (W * 0.012 * C(2, 0.04) - T * 0.022 * C(2, 0.22) + G * 0.046 * C(1, 0.12)), upH = on * mv * sp * (W * 0.011 * C(2, 0.31) - T * 0.022 * C(2, 0.25) + G * 0.05 * C(1, 0.66));
    const e4 = clamp(max(ly, bow), 0, 1), hx = sit * 0.2 + ly * 0.04 + flex * 0.085 + wt, hy = upH - dn - flex * 0.02 - sit * 0.565 * (1 - ly) - ly * 0.515 - pu * 0.3 + bow * 0.015, wx = -bow * 0.07 * (1 - ly) - ly * 0.02 - sit * 0.03 - flex * 0.07 + wt * 0.6 + pu * 0.25, wy = upF - dn * 0.9 - bow * 0.43 * (1 - ly) - ly * 0.475 + sit * 0.015 - pu * 0.24 + br * 0.006;
    const P = this.P, Q = this.Q, X0 = this.X0 || (this.X0 = []), h0 = R[0], n0 = R[3], z0 = this.z, pit = s.pitch; pit.t = air == null ? 0 : to.pitch || 0;
    const H1 = [h0[0] + hx * S, h0[1] + hy * S], N1 = [n0[0] + wx * S, n0[1] + wy * S]; if (abs(pit.x) > 1e-3) for (const q of [H1, N1]) { const f = q[0], u = q[1] - 0.8 * S, c = cos(pit.x), n = sin(pit.x); q[0] = f * c - u * n; q[1] = 0.8 * S + f * n + u * c; }
    const da = atan2(N1[1] - H1[1], N1[0] - H1[0]) - atan2(n0[1] - h0[1], n0[0] - h0[0]), kl = hypot(N1[0] - H1[0], N1[1] - H1[1]) / hypot(n0[0] - h0[0], n0[1] - h0[1]), arch = flex * 0.075 + sit * 0.055 + ly * 0.03 - bow * 0.035 + low * 0.03;
    const onBack = (p, b) => { const x = p[0] - h0[0], y = p[1] - h0[1], c = cos(da) * kl, n = sin(da) * kl; return [H1[0] + x * c - y * n, H1[1] + x * n + y * c + b * sin(clamp(x / (n0[0] - h0[0]), 0, 1) * PI) * S]; };
    const sway = mv * on * (W * 0.1 + T * 0.045), bend = s.bend.x, yawAt = f => clamp(bend * f * 1.15, -0.62, 0.62) + (f > 0 ? -1 : 1) * sway * C(1, f > 0 ? 0.17 : -0.06) * min(1, abs(f) * 3), lean = -s.lean.x + mv * on * (W * 0.06 + T * 0.03) * C(1, 0.81), LQ = F_(lean), cl = cos(lean), sl_ = sin(lean);
    const N = 10, st = S * 0.13, cu = this.cu || (this.cu = Array.from({ length: 2 * N + 1 }, () => [0, 0])); { let f = 0, r = 0; for (let i = 1; i <= N; i++) { const y = yawAt((i - 0.5) * st); f += cos(y) * st; r -= sin(y) * st; cu[N + i][0] = f; cu[N + i][1] = r; } f = r = 0; for (let i = 1; i <= N; i++) { const y = yawAt(-(i - 0.5) * st); f -= cos(y) * st; r += sin(y) * st; cu[N - i][0] = f; cu[N - i][1] = r; } }
    const mid = f => { const q = clamp(f / st + N, 0, 2 * N - 0.001), i = Math.floor(q), k = q - i; return [mix(cu[i][0], cu[i + 1][0], k), mix(cu[i][1], cu[i + 1][1], k)]; };
    const leant = p => [p[0], p[1] * cl - p[2] * sl_, p[1] * sl_ + p[2] * cl], put = (b, p, q, ref, l = true) => { const i = I[b]; P[i] = l ? leant(p) : p; Q[i] = l ? mul(LQ, q) : q; X0[i] = ref ?? p[0]; };
    const tuck = flex * 0.34 + sit * 0.5 + ly * 0.1, spine = [H1, onBack(R[1], arch), onBack(R[2], arch), N1], roll = [0.17, 0.11, 0.06];
    for (let i = 0; i < 3; i++) { const d = D[i], a = atan2(d[1], d[0]), e = atan2(spine[i + 1][1] - spine[i][1], spine[i + 1][0] - spine[i][0]); put(BONES[i], [spine[i][0], spine[i][1], 0], mul(F_(shk(roll[i]) * 0.4), R_(e - a + (i === 0 ? tuck * 0.45 : i === 1 ? tuck * 0.12 : 0)))); }
    const trv = mv * (W * 0.42 + T * 0.36 + G * mix(0.42, 0.66, quick)) - who.head * (0.4 + 0.6 * mv), nod = mv * on * (W * 0.05 * C(2, 0.1) + T * 0.018 * C(2, 0.3) + G * 0.13 * sp * C(1, 0.2)), yl = s.yaw.x, u1 = s.nod.x;
    const na = -(trv + low * 0.6 + bow * 0.02) + how * 0.4 + bow * 0.32 + ly * 0.12 + sit * 0.12 + nod + pit.x * 0.55 + u1 * 0.4 - wy * 0.25 * (1 - ly) * (1 - bow), ha = u1 * 0.7 + how * 1.3 + mv * (0.1 * W + 0.16 * T + 0.2 * G) - trv * 0.1 - nod * 0.55 + pit.x * 0.3 + 0.016 * sin(t * 0.9) + how * 0.03 * sin(t * 5.3) - low * 0.06;
    const HQ = mul(U_(yl), mul(F_(yl * -0.18 + s.tilt.x * (1 - how) + shk(0) * 0.75 + s.lean.x * 0.5), R_(ha))), nr = N1[0]; let p = [N1[0], N1[1], 0]; for (const [b, q] of [['neck', mul(U_(yl * 0.36), R_(na * 0.8))], ['neck2', mul(U_(yl * 0.7), R_(na))]]) { put(b, p, q, nr); const d = rot(q, ...D[I[b]]); p = [p[0] + d[0], p[1] + d[1], p[2] + d[2]]; } const hp = p; put('head', hp, HQ, nr);
    const onHead = (b, q) => { const a = R[I[b]], h = R[5], d = rot(HQ, a[0] - h[0], a[1] - h[1], a[2] - h[2]); put(b, [hp[0] + d[0], hp[1] + d[1], hp[2] + d[2]], q, nr); }, ea = clamp(max(s.ears.x, how * 0.55, G * mv * mix(0.35, 0.8, who.ear)), 0, 1);
    onHead('jaw', mul(HQ, R_(-(s.jaw.x + G * mv * (0.14 + 0.05 * C(1, 0.3))) * 0.85))); for (const [b, k, i] of [['earl', -1, 0], ['earr', 1, 1]]) onHead(b, mul(HQ, mul(R_(0.8 * ea + 0.1 * this.flick[i].x), F_(k * (0.4 * ea + 0.12 * this.flick[i].x + nod * k * 1.4) + shk(0.03) * 0.7))));
    const tb = -(sit * 0.25 + G * mv * (0.72 + who.tail * 0.6) + T * mv * (0.24 + who.tail) + W * mv * 0.06 + ly * 0.62) + low * 0.3 - who.tail * 0.3 * still, pq = Q[0], pel = mul(R_(0), [Q[0][0], 0, 0, Q[0][3]]); let q0 = (() => { const a = R[9], d = rot(pel, a[0] - h0[0], a[1] - h0[1], 0); return [H1[0] + d[0], H1[1] + d[1], 0]; })(); const pp = 2 * Math.asin(clamp(pel[3], -1, 1));
    for (let i = 0; i < 5; i++) {
      const [q, r] = this.tl[i]; q.t = tb * (1 + 0.1 * i) + 0.05 * sin(t * 1.1 - i * 0.8) + mv * on * (0.07 * W * sin(TAU * 2 * ph - i * 0.8) + 0.08 * T * sin(TAU * 2 * ph - i * 0.8) + 0.3 * G * sp * sin(TAU * ph - i * 0.75)) + pp * 0.4 - stretch * 0.25; r.t = 0.09 * sin(t * 0.8 - i * 0.6) + mv * on * (W * 0.16 + T * 0.08 + G * 0.07) * sin(TAU * ph - i * 0.55 + 0.6) - clamp(this.w, -3, 3) * 0.1 * (1 + i * 0.35) + (to.wag || 0) * 0.5 * sin(t * 13 - i * 0.55) * (1 - 0.05 * i) + shk(0.24) * 0.5;
      q.step(dt, 12 - i * 1.5); r.step(dt, 12.5 - i * 1.7); const b = BONES[9 + i], QB = mul(U_(r.x), R_(q.x)), d = rot(QB, ...D[9 + i]); put(b, q0, QB, H1[0]); q0 = [q0[0] + d[0], q0[1] + d[1], q0[2] + d[2]]; if (q0[1] + z0 < 0.05 * S) { q0[1] = 0.05 * S - z0; q.x -= dt * 2; }
    }
    const xF = N1[0] - 0.1 * S, xH = H1[0], back = (F, ref) => { const [cf, cr] = mid(ref), y = this.a + yawAt(ref), X = F.x - this.x, Y = F.y - this.y, f = X * sa + Y * ca - cf, r = -X * ca + Y * sa - cr, c = cos(yawAt(ref)), n = sin(yawAt(ref)); return [ref + f * c - r * n, F.z - z0, f * n + r * c, y]; };
    for (let i = 0; i < 4; i++) {
      const L = LEG[i], F = this.foot[i], sd = L.s, b = n => I[sd + n], ref = L.hind ? xH : xF, [pf, pu_, pr] = back(F, ref), f0 = clamp((pf - L.f) / S, -1, 1);
      const legs = (A, hip, l1, l2, side, ta, foot, Dm, n1, n2, n3, n4, footQ) => {
        const wf = -Dm[0] * cos(ta) + Dm[1] * sin(ta), wu = -Dm[0] * sin(ta) - Dm[1] * cos(ta), B = [foot[0] + wf, max(0.036 * S, foot[1] + wu), foot[2]], du = B[1] - A[1], dr = B[2] - A[2], tip = atan2(dr, -du), len = hypot(du, dr) * (du > 0 ? -1 : 1), K = two(A[0], 0, B[0], -len, l1, l2, side), at = (x, v) => [x, A[1] + v * cos(tip), A[2] - v * sin(tip)], tilt = F_(-(tip - hip)), aim = (n, x, y) => { const d = D[b(n)]; return mul(tilt, R_(atan2(y, x) - atan2(d[1], d[0]))); };
        const E = at(K[0], K[1]), O = at(K[2], K[3]), qx = O[0] - wf, qy = O[1] - wu; put(sd + n1, A, aim(n1, K[0] - A[0], K[1]), ref, false); put(sd + n2, E, aim(n2, K[2] - K[0], K[3] - K[1]), ref, false); put(sd + n3, O, R_(ta), ref, false); put(sd + n4, [qx, qy, O[2]], footQ, ref, false);
      };
      if (!L.hind) {
        const sc = R[b('sc')], hu = R[b('hu')], qd = D[b('pw')], sgn = L.r > 0 ? 1 : -1, c0 = onBack(sc, 0), dx = hu[0] - sc[0], dy = hu[1] - sc[1], sr = da * mix(0.55, 0.45, sit) * (1 - e4 * 0.4) + f0 * 0.62 - e4 * 0.1; c0[1] += (F.load * 0.024 - F.fold * 0.01 + e4 * 0.05) * S;
        const s0 = [c0[0], c0[1], sc[2]], A = leant([c0[0] + dx * cos(sr) - dy * sin(sr), c0[1] + dx * sin(sr) + dy * cos(sr), hu[2]]), flat = PI / 2 - (atan2(qd[1], qd[0]) + PI / 2), ql = hypot(qd[0], qd[1]); put(sd + 'sc', s0, R_(sr), xF);
        const el = A[0] - sqrt(max(1e-4, LEN.hu * LEN.hu - min(max(0, A[1] - 0.045 * S), LEN.hu * 0.98) ** 2)), px = mix(pf - 0.045 * S, el + LEN.ra + ql * 0.96, e4), py = mix(pu_ + 0.028 * S, 0.03 * S, e4), ta = mix(f0 * 0.7 - F.fold - F.roll * 0.6, flat * 0.96, e4);
        legs(A, atan2(-sgn * 0.05, 0.5), LEN.hu, LEN.ra, -1, ta, [px, py, mix(pr, pr * 1.2, e4)], qd, 'hu', 'ra', 'pw', 'to', R_(-F.fold * (1 - e4) * 0.5 + F.roll * 0.05 + (F.on ? 0 : pit.x * 0.3)));
      } else {
        const fe = R[b('fe')], dm = D[b('mt')], d = rot(pel, fe[0] - h0[0], fe[1] - h0[1], 0), A = leant([H1[0] + d[0], H1[1] + d[1], fe[2] * (1 + sitting * 0.12)]), dn4 = clamp(sit + ly, 0, 1), flat = -atan2(dm[1], dm[0]), ml = hypot(dm[0], dm[1]), hk = A[0] + (-0.01 * sit * (1 - ly) - ly * 0.02) * S;
        const px = mix(pf - 0.045 * S, hk + ml * 0.97, dn4), py = mix(pu_ + 0.028 * S, 0.03 * S, dn4), ta = mix(f0 * 0.85 - F.fold - F.roll * 0.62 - low * 0.15, flat * 0.97, dn4);
        legs(A, atan2(0, 0.55), LEN.fe, LEN.ti, 1, ta, [px, py, mix(pr, L.r * 1.35, dn4)], dm, 'fe', 'ti', 'mt', 'ft', R_(-F.fold * 0.42 * (1 - dn4) + F.roll * 0.1));
      }
    }
    const M = this.M, was = this.was, now = this.now || (this.now = new Float32Array(96)); for (let i = 0; i < 32; i++) {
      const [w1, x, y, z] = Q[i], f = X0[i], th = this.a + yawAt(f), st_ = sin(th), ct = cos(th), [cf, cr] = mid(f), b = R[i], pt = P[i], j = i * 12, a = pt[0] - f, X = cf * sa - cr * ca + a * st_ - pt[2] * ct, Y = cf * ca + cr * sa + a * ct + pt[2] * st_, Z = pt[1] + z0;
      const r = [1 - 2 * (y * y + z * z), 2 * (x * y - w1 * z), 2 * (x * z + w1 * y), 2 * (x * y + w1 * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w1 * x), 2 * (x * z - w1 * y), 2 * (y * z + w1 * x), 1 - 2 * (x * x + y * y)]; if (i === 1 || i === 2) { const e = 1 + br * mix(0.03, 0.06, quick); for (let c = 0; c < 3; c++) { r[c * 3 + 1] *= e; r[c * 3 + 2] *= e; } }
      for (let c = 0; c < 3; c++) { const rf = r[c], ru = r[3 + c], rr = r[6 + c]; M[j + c] = rf * st_ - rr * ct; M[j + 4 + c] = rf * ct + rr * st_; M[j + 8 + c] = ru; } const o = [X, Y, Z]; for (let e = 0; e < 3; e++) { M[j + e * 4 + 3] = o[e] - (M[j + e * 4] * b[0] + M[j + e * 4 + 1] * b[1] + M[j + e * 4 + 2] * b[2]); now[i * 3 + e] = o[e]; }
    }
    if (dt > 0 && was) for (let i = 0; i < 96; i++) { const e = i % 3, d = clamp((now[i] - was[i]) / dt1, -4, 4), aim = (e === 2 ? -0.2 : -0.12) * d, h = min(dt1, 1 / 40); this.lagv[i] += (170 * (aim - this.lag[i]) - 9 * this.lagv[i]) * h; this.lag[i] = clamp(this.lag[i] + this.lagv[i] * h, -0.8, 0.8); } if (!was) this.was = new Float32Array(96); this.was.set(now);
    return this;
  }
  at(i, p) { const M = this.M, j = i * 12; return [0, 4, 8].map(e => M[j + e] * p[0] + M[j + e + 1] * p[1] + M[j + e + 2] * p[2] + M[j + e + 3]); }
  bone(n) { return this.at(I[n], R[I[n]]); }
}
const LEN = Object.fromEntries(['hu', 'ra', 'fe', 'ti'].map(n => { const d = D[I['r' + n]]; return [n, hypot(d[0], d[1])]; }));
