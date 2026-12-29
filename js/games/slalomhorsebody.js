export const TALL = 1.56, FLAT = 0.8;
export const BONES = 'pelvis loin chest neck neck2 head jaw earl earr t0 t1 t2 t3 t4 lsc lhu lra lca lho rsc rhu rra rca rho lfe lti lmt lft rfe rti rmt rft'.split(' ');
const AT = [[-0.3593, 0.8563, 0, 0.2156, 0.024, 0], [-0.1437, 0.8802, 0, 0.2275, -0.018, 0], [0.0838, 0.8623, 0, 0.2994, -0.0539, 0], [0.3832, 0.8084, 0, 0.2036, 0.1138, 0], [0.5868, 0.9222, 0, 0.1737, 0.0958, 0], [0.7605, 1.018, 0, 0.1976, -0.2814, 0], [0.7725, 0.9222, 0, 0.1557, -0.2036, 0], [0.8048, 1.0719, -0.0503, 0.0695, 0.0719, -0.0575], [0.8048, 1.0719, 0.0503, 0.0695, 0.0719, 0.0575],
  [-0.521, 0.8802, 0, -0.0778, -0.0838, 0], [-0.5988, 0.7964, 0, -0.018, -0.1138, 0], [-0.6168, 0.6826, 0, -0.0024, -0.1198, 0], [-0.6192, 0.5629, 0, 0.0048, -0.1198, 0], [-0.6144, 0.4431, 0, 0.0096, -0.1198, 0],
  ...[-1, 1].flatMap(k => [[0.2754, 0.9461, 0.0599 * k, 0.1497, -0.2575, 0.0719 * k], [0.4251, 0.6886, 0.1317 * k, -0.1138, -0.1377, 0.0216 * k], [0.3114, 0.5509, 0.1533 * k, -0.0599, -0.2515, 0.0024 * k], [0.2515, 0.2994, 0.1557 * k, -0.0431, -0.1737, 0.0036 * k], [0.2084, 0.1257, 0.1593 * k, 0.0251, -0.1198, 0]]),
  ...[-1, 1].flatMap(k => [[-0.3832, 0.7665, 0.1198 * k, 0.1198, -0.1677, 0.024 * k], [-0.2635, 0.5988, 0.1437 * k, -0.1317, -0.2455, -0.024 * k], [-0.3952, 0.3533, 0.1198 * k, 0.0419, -0.2216, -0.0024 * k], [-0.3533, 0.1317, 0.1174 * k, 0.0778, -0.1257, 0.0048 * k]])];
const I = Object.fromEntries(BONES.map((b, i) => [b, i]));
const PI = Math.PI, TAU = PI * 2, { sin, cos, atan2, hypot, abs, min, max, sqrt } = Math;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), mix = (a, b, t) => a + (b - a) * t, mod = (a, n = 1) => ((a % n) + n) % n;
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const spin = a => mod(a + PI, TAU) - PI;

const mul = (a, b) => [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2], a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
const rot = (q, x, y, z) => { const [w, a, b, c] = q, t = 2 * (b * z - c * y), u = 2 * (c * x - a * z), v = 2 * (a * y - b * x); return [x + w * t + b * v - c * u, y + w * u + c * t - a * v, z + w * v + a * u - b * t]; };
const F_ = a => [cos(a / 2), sin(a / 2), 0, 0], U_ = a => [cos(a / 2), 0, sin(a / 2), 0], R_ = a => [cos(a / 2), 0, 0, sin(a / 2)];
function two(ax, ay, cx, cy, l1, l2, side) {
  let x = cx - ax, y = cy - ay, d = hypot(x, y) || 1e-6; const most = (l1 + l2) * 0.9995, least = abs(l1 - l2) * 1.02;
  if (d > most) { x *= most / d; y *= most / d; d = most; } else if (d < least) { x *= least / d; y *= least / d; d = least; }
  const a = atan2(y, x) + side * Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)); return [a, atan2(y - sin(a) * l1, x - cos(a) * l1), ax + x, ay + y];
}
class Follow { constructor(x, w, z) { this.x = this.t = x; this.v = 0; this.w = w; this.z = z; } step(dt, w = this.w) { for (let h = dt; h > 1e-6; h -= 1 / 90) { const k = min(h, 1 / 90); this.v += (w * w * (this.t - this.x) - 2 * this.z * w * this.v) * k; this.x += this.v * k; } return this.x; } }

const WALK = [0.25, 0.75, 0, 0.5], TROT = [0.02, 0.52, 0.5, 0];
const LOPE = (lead, quick) => { const h = mix(0.23, 0.115, quick), f1 = mix(0.255, 0.36, quick), f2 = mix(0.47, 0.49, quick); return lead > 0 ? [f2, f1, h, 0] : [f1, f2, 0, h]; };
export const gaitOf = v => { const w = 1 - ss(1.6, 2.4, v), g = ss(4.2, 5.4, v); return [w, 1 - w - g, g]; };

const FROM = { loin: 'pelvis', chest: 'loin', neck: 'chest', neck2: 'neck', head: 'neck2', jaw: 'head', ear: 'head', t0: 'pelvis', t1: 't0', t2: 't1', t3: 't2', t4: 't3', sc: 'chest', hu: 'sc', ra: 'hu', ca: 'ra', ho: 'ca', fe: 'pelvis', ti: 'fe', mt: 'ti', ft: 'mt' };
export function build({ at: rest = AT, tall = TALL, size = 1, parts = null, hip = null, stands = [0.335, 0.148, -0.33, 0.125], reach = 1, short = 0, low = 1.22, poise = [0, 0], nose = [0.955, 0.735, 0], lift = 1, stream = 1, splay = 0, rests = [0.5, 0.34, 0.5], walk = WALK, trot = TROT, roll = [[0.03, 0.8], [0.012, 0.8]], nods = 1, fold = 1 } = {}) {
  const S = tall, REST = rest.map(b => [b[0] * S, b[1] * S, b[2] * S]), RUN = rest.map(b => [b[3] * S, b[4] * S, b[5] * S]);
  const name = b => (/^[lr](?!oin)/.test(b) ? b.slice(1) : b.startsWith('ear') ? 'ear' : b), of = b => (parts ? parts[name(b)] || parts[name(b).replace(/\d$/, '')] : [1, 1, 1]), K = BONES.map(of), at = REST.map(v => v.slice()), S1 = S * size;
  if (parts) BONES.forEach((b, i) => { const up = FROM[name(b)], j = up && I[name(up) in I ? up : b[0] + up]; at[i] = j == null ? [REST[i][0] * K[i][0], hip * S, 0] : REST[i].map((v, e) => at[j][e] + (v - REST[j][e]) * K[j][e]); });
  const run = RUN.map((v, i) => v.map((q, e) => q * K[i][e])), long = n => hypot(run[I['r' + n]][0], run[I['r' + n]][1]), sole = b => { const [x, y] = run[I[b]]; return [x, y]; }, [ff, fr, hf, hr] = stands;
  return { S: S1, tall, K, REST, R: at, D: run, short, low, poise, lift, stream, splay, rests, walk, trot, roll, nods, fold, nose: nose.map(v => v * S), reach: S1 * reach, LONG: { hu: long('hu'), ra: long('ra'), ca: long('ca'), ti: long('ti') },
    LEG: [{ s: 'r', f: ff * S, r: fr * S }, { s: 'l', f: ff * S, r: -fr * S }, { s: 'r', f: hf * S, r: hr * S, hind: 1 }, { s: 'l', f: hf * S, r: -hr * S, hind: 1 }],
    SOLE: { fore: sole('rho'), hind: sole('rft') } };
}
export const GROWN = build(), REST = GROWN.REST, RUN = AT.map(b => [b[3] * TALL, b[4] * TALL, b[5] * TALL]);
const YOUNGEST = { size: 0.74, reach: 0.82, hip: 0.6785, short: 1, stands: [0.192, 0.090, -0.186, 0.078], parts: {
  pelvis: [0.60, 0.58, 0.56], loin: [0.58, 0.54, 0.53], chest: [0.59, 0.56, 0.52], neck: [0.62, 0.62, 0.50], neck2: [0.62, 0.64, 0.56], head: [0.64, 0.66, 0.70], jaw: [0.62, 0.62, 0.66], ear: [0.82, 0.88, 0.82], t: [0.56, 0.42, 0.62],
  sc: [0.60, 0.62, 0.55], hu: [0.62, 0.70, 0.60], ra: [0.66, 0.85, 0.64], ca: [0.74, 0.92, 0.72], ho: [0.74, 0.78, 0.74], fe: [0.62, 0.72, 0.56], ti: [0.72, 0.80, 0.62], mt: [0.76, 0.92, 0.72], ft: [0.74, 0.80, 0.74] } };
export const growing = k => { const q = mix(0, 0.94, k), O = YOUNGEST, at = [0.335, 0.148, -0.33, 0.125]; return build({ size: mix(O.size, 1, q), reach: mix(O.reach, 1, q), hip: mix(O.hip, AT[0][1], q), short: mix(1, 0.15, k), stands: O.stands.map((v, i) => mix(v, at[i], q)), parts: Object.fromEntries(Object.entries(O.parts).map(([n, v]) => [n, v.map(e => mix(e, 1, q))])) }); };
export const FOAL = growing(0);
export const OFF = 0.335;

export class HorseBody {
  constructor(seed = 0, who = {}, built = GROWN) {
    this.built = built;
    const h = n => { const v = sin((seed + 1) * 127.1 * n + 311.7) * 43758.5453; return v - Math.floor(v); };
    this.who = { long: mix(0.96, 1.05, h(1)), spring: mix(0.85, 1.15, h(2)), head: mix(-0.06, 0.1, h(3)), tail: mix(-0.1, 0.15, h(4)), wide: mix(0.94, 1.08, h(7)), ...who };
    this.h = h; this.t = h(8) * 50; this.ph = h(9); this.lead = h(10) < 0.5 ? 1 : -1; this.lead0 = 0; this.x = this.y = this.z = this.a = this.v = this.w = 0; this.off = LOPE(this.lead, 1); this.down = [0.3, 0.3, 0.3, 0.3];
    const f = (x, w, z) => new Follow(x, w, z);
    this.s = { bend: f(0, 6, 0.9), lean: f(0, 5.5, 0.9), yaw: f(0, 5.5, 0.85), nod: f(0, 5, 0.85), tilt: f(0, 5, 0.8), pitch: f(0, 14, 0.85), graze: f(0, 2.6, 1), alert: f(0, 5, 0.8), gather: f(0, 10, 0.9), ears: f(0, 10, 0.7), jaw: f(0, 12, 0.8), push: f(0, 6, 0.7), dip: f(0, 13, 0.5), reach: f(0, 3.4, 1), sweep: f(0, 9, 0.9), shake: f(0, 9, 1), flag: f(0, 6, 0.75) };
    this.tl = [0, 1, 2, 3, 4].map(() => [f(0, 8, 0.45), f(0, 8, 0.45)]); this.flick = [f(0, 22, 0.5), f(0, 22, 0.5)]; this.idle = 1; this.gaze = [0, 0, 0]; this.tossed = 9; this.swish = 9; this.snort = 9;
    this.foot = built.LEG.map(() => ({ x: 0, y: 0, z: 0, lx: 0, ly: 0, lz: 0, on: false, turned: 0, load: 0, grip: 1, e: [0, 0, 0], ek: 0 })); this.new = true; this.fly = null;
    this.M = new Float32Array(32 * 12); this.now = new Float32Array(96); this.lag = new Float32Array(96); this.lagv = new Float32Array(96); this.was = null; this.P = []; this.Q = []; this.X = []; this.steps = []; this.cu = Array.from({ length: 21 }, () => [0, 0]);
  }
  stride(v = this.v) { const z = this.built.S / TALL, q = v / sqrt(z), [w, t, g] = gaitOf(q); v = q; return z * this.who.long * (w * (0.95 + 0.5 * v) + t * (1.35 + 0.34 * v) + g * (1.4 + 0.37 * v)); }
  toss() { this.tossed = 0; }
  leap(k) { this.fly = k; }
  step(dt, to) {
    const { s, who } = this, { S, R, D, K: K0, REST, LEG, SOLE, LONG, reach, low, poise, lift, walk, trot, roll, nods, fold } = this.built, pace = 1 / sqrt(S / TALL), far = reach / S, dt1 = max(dt, 1e-3), first = this.new; this.t += dt; const t = this.t;
    const w = first || !dt ? 0 : clamp(spin(to.a - this.a) / dt1, -6, 6); this.w += (w - this.w) * (first ? 1 : min(1, dt * 10)); const pv = this.v;
    const lie = clamp(to.lie || 0, 0, 1), rear = clamp(to.rear || 0, 0, 1), kick = to.kick || 0; this.x = to.x; this.y = to.y; this.z = (to.z || 0) - lie * this.built.rests[0] * S; this.a = to.a; this.v = to.v; const v = max(0, to.v), push = clamp((v - pv) / dt1, -20, 20), air = this.fly; this.fly = null;
    for (const k of ['graze', 'alert', 'gather', 'ears', 'jaw', 'reach', 'sweep', 'shake', 'flag']) s[k].t = to[k] || 0;
    s.bend.t = to.feet ? 0 : clamp(this.w / max(v, 2) * 2.4, -0.85, 0.85); s.lean.t = clamp(this.w * v * 0.05, -0.34, 0.34) + (to.sway || 0); s.push.t = clamp(push * 0.014, -0.12, 0.1); s.pitch.t = air == null ? (to.tip || 0) + 0.8 * rear : to.pitch || 0;
    const [W, T, G] = gaitOf(v * pace), mv = ss(0.03, 0.4, v), still = 1 - mv, quick = clamp((v * pace - 5.6) / 5.6, 0, 1), gz = s.graze.x;
    if ((this.idle -= dt) < 0) {
      const r = n => this.h(n + (t * 7.3) % 97); this.idle = 0.8 + r(11) * 2.2; const c = mix(0.3, 1, still);
      this.gaze = [r(12) < 0.35 ? 0 : (r(13) - 0.5) * 0.9 * c, (r(14) - 0.55) * 0.2 * c, r(15) < 0.6 ? 0 : (r(16) - 0.5) * 0.2 * c]; if (r(17) < 0.75) this.flick[r(18) < 0.5 ? 0 : 1].v += 9; if (r(19) < 0.4 * still + 0.05) this.swish = 0; if (r(20) < 0.16 * mv * (1 - quick)) this.tossed = 0;
    }
    s.yaw.t = clamp((to.look ? to.look[0] : 0) + this.gaze[0] * (to.look ? 0.25 : 1) * (1 - 0.8 * gz) + this.w * 0.12, -1.2, 1.2); s.nod.t = (to.look ? to.look[1] : 0) + this.gaze[1]; s.tilt.t = this.gaze[2];
    for (const k in s) s[k].step(dt); this.flick.forEach(q => q.step(dt)); for (const k of ['tossed', 'swish']) if (this[k] < 9) this[k] += dt;
    const tossed = ss(0, 0.16, this.tossed) * ss(0.95, 0.5, this.tossed) * sin(this.tossed * 13), gth = s.gather.x;

    const sl = this.stride(v), about = clamp(abs(this.w) * 0.5 - 0.05, 0, 1) * still, fq = max(v / sl, about * 0.9);
    if (G > 0.5 && this.w * this.lead > 0.4) { this.lead0 += dt; if (this.lead0 > 0.22 && mod(this.ph) > 0.7) { this.lead *= -1; this.lead0 = 0; } } else this.lead0 = 0;
    const run = LOPE(this.lead, quick), T0 = [0, 1, 2, 3].map(i => (W > max(T, G) ? walk[i] : T > G ? trot[i] : run[i])), D0 = W * 0.63 + T * 0.4 + G * mix(0.36, 0.235, quick) + gth * 0.03;
    for (let i = 0; i < 4; i++) { const d = mod(T0[i] - this.off[i] + 0.5) - 0.5; this.off[i] = first ? T0[i] : this.off[i] + clamp(d, -1.2 * fq * dt, 1.2 * fq * dt); this.down[i] += (D0 - this.down[i]) * (first ? 1 : min(1, dt * 8)); }
    const up4 = this.foot.some(f => !f.on) && v < 0.05 && !about; if (air == null) this.ph += dt * (up4 ? 1.1 : fq) * (to.hurry || 1);
    const ph = this.ph, C = (k, p) => cos(k * TAU * (ph - p)), sa = sin(this.a), ca = cos(this.a), on = air == null ? 1 : 0;

    const wide = mix(1, 0.62, G) * who.wide, hop = air == null ? 0 : air, pit = s.pitch.x;
    for (let i = 0; i < 4; i++) {
      const L = LEG[i], F = this.foot[i], q = mod(ph - this.off[i]), d = this.down[i], was = F.on; let x, y, z = 0, turned = 0, load = 0, grip = 0;
      const place = (f, r, X = this.x, Y = this.y, S_ = sa, C_ = ca) => [X + f * S_ - r * C_, Y + f * C_ + r * S_], kind = air != null ? 1 : to.feet ? 5 : lie > 0.01 ? 2 : rear > 0.02 && !L.hind ? 3 : to.paw && to.paw[0] === i ? 4 : 0;
      if (first) { const [hx, hy] = place(L.f + (q < d && fq > 0 ? v * (d / 2 - q) / fq : 0), L.r * wide); F.x = F.lx = hx; F.y = F.ly = hy; }
      if (air != null) {
        F.on = false; const o = (i % 2 ? 1 : -1) * this.lead; let f, u;
        if (kick) { const k = ss(0.05, 0.42, hop) * (1 - ss(0.6, 0.98, hop)); if (L.hind) { f = mix(-0.40, -1.02, k) + o * 0.05 * k; u = mix(0.06, 0.62, k) + o * 0.05 * k; turned = mix(0.3, 1.5, k); } else { f = mix(0.34, 0.24, k); u = 0.03 + 0.12 * ss(0, 0.3, hop) * (1 - ss(0.55, 0.9, hop)); turned = 0.5 * k; } }
        else if (L.hind) { const k = ss(0.12, 0.62, hop), e = ss(0.68, 1.05, hop); f = mix(mix(-0.66, -0.56, k), -0.22, e) + o * 0.03; u = mix(mix(0.10, 0.36, k), 0.10, e); turned = mix(mix(0.9, 1.35, k), 0.1, e); }
        else { const k = ss(0, 0.3, hop), e = ss(0.45 + o * 0.03, 0.95 + o * 0.05, hop); f = mix(mix(0.36, 0.43, k), 0.62 + o * 0.05, e); u = mix(mix(0.24, 0.47, k), 0.03 + o * 0.03, e); turned = mix(mix(1.5, 2.15, k), -0.2, e); }
        f *= far; const c = cos(pit), n = sin(pit), u1 = u - 0.72, [px, py] = place((f * c - u1 * n) * S, L.r * (L.hind ? 0.95 : 0.8)); x = px; y = py; z = this.z + (0.72 + f * n + u1 * c) * S;
        F.lx = x; F.ly = y; F.lz = z;
      } else if (kind === 5) {
        ({ x, y, z = 0, turned = 0, load = 0 } = to.feet[i]); F.on = !!to.feet[i].on; F.lx = x; F.ly = y; F.lz = z; grip = F.on ? 1 : 0;
      } else if (kind === 2) {
        const k = ss(0.5, 1, lie), e = sin(PI * clamp(lie, 0, 1)); F.on = false; const [px, py] = L.hind ? place(L.f + S * (this.built.rests[1] * ss(0, 0.8, lie)), L.r * (1 + this.built.rests[2] * lie)) : place(L.f + S * mix(0.2 * e, 0.02, k), L.r * (1 + 0.15 * lie)); x = px; y = py; z = 0.03 * S * k; turned = L.hind ? 0.6 * k : 1.75 * k; F.lx = x; F.ly = y; F.lz = z; grip = 1 - k;
      } else if (kind === 3) {
        F.on = false; const o = (i % 2 ? 1 : -1) * this.lead, c = cos(pit), n = sin(pit), f = mix(0.62, 0.86, ss(0, 0.6, rear)) + 0.05 * sin(t * 7 + o * 1.4), u1 = mix(-0.72, -0.34, ss(0, 0.7, rear)) + 0.07 * sin(t * 7 + o * 1.4 + 1), [px, py] = place((-0.36 + f * c - u1 * n) * S, L.r * 0.9); x = px; y = py; z = max(0, this.z + (0.78 + f * n + u1 * c) * S); turned = 1.7 * ss(0, 0.5, rear); F.lx = x; F.ly = y; F.lz = z;
      } else if (kind === 4) {
        const k = clamp(to.paw[1], 0, 1), out = 0.17 * ss(0, 0.36, k) - 0.36 * ss(0.4, 0.74, k) + 0.19 * ss(0.78, 1, k), up = 0.15 * sin(PI * ss(0, 0.42, k)) + 0.05 * sin(PI * ss(0.76, 1, k)), [px, py] = place(L.f + S * out, L.r); F.on = false; x = px; y = py; z = S * up; turned = 1.2 * sin(PI * ss(0, 0.4, k)) + 0.7 * sin(PI * ss(0.55, 1, k)); F.lx = x; F.ly = y; F.lz = z; grip = 0.4;
      } else if (q < d) {
        const k = q / d; if (!was) { this.steps.push([i, F.x, F.y]); F.lz = 0; F.ek = 0; } F.on = true; x = was ? F.px : F.x; y = was ? F.py : F.y; F.px = x; F.py = y; F.lx = x; F.ly = y; turned = ss(0.7, 1.02, k) * 0.75 * mv; z = turned * 0.045 * S; load = sin(min(1, k * 1.1) * PI) * max(mv, about); grip = 1;
      } else {
        const k = clamp((q - d) / (1 - d), 0, 1), left = (1 - k) * (1 - d) / max(fq, 0.7) / (to.hurry || 1); F.on = false; if (was) { F.lx = F.x; F.ly = F.y; F.lz = F.z; }
        const a1 = this.a + clamp(this.w * left, -0.7, 0.7), am = this.a + clamp(this.w * left * 0.5, -0.35, 0.35), g = v * left; const [tx, ty] = place(L.f + v * d / (2 * max(fq, 0.7)) - (L.hind ? 0.02 : 0.03) * G * S, L.r * wide, this.x + g * sin(am), this.y + g * cos(am), sin(a1), cos(a1));
        const m = 0.5 * v * (1 - d) / max(fq, 0.7), k2 = k * k, k3 = k2 * k, h0 = 2 * k3 - 3 * k2 + 1, h1 = k3 - 2 * k2 + k, h2 = 3 * k2 - 2 * k3; x = h0 * F.lx + h1 * m * sa + h2 * tx; y = h0 * F.ly + h1 * m * ca + h2 * ty;
        const l = L.hind ? 0.055 * W + 0.12 * T + mix(0.13, 0.18, quick) * G : 0.065 * W + 0.17 * T + mix(0.21, 0.30, quick) * G, c = L.hind ? 0.75 * W + 1.1 * T + 1.25 * G : (1.1 * W + 1.6 * T + mix(1.75, 2.2, quick) * G) * fold, m1 = max(mv, about);
        z = sin(PI * k ** (L.hind ? 0.66 : 0.72)) * l * lift * S * m1 + F.lz * (1 - ss(0, 0.5, k)); turned = (0.75 * (1 - ss(0, 0.3, k)) + c * sin(PI * k ** 0.6) ** 1.2 - 0.16 * ss(0.75, 0.95, k)) * m1; grip = 1 - ss(0, 0.16, k) + ss(0.8, 1, k);
      }
      if (!first && (F.kind !== kind || (!kind && was && !F.on && q > (1 + d) / 2))) { F.e = [F.x - x, F.y - y, F.z - z]; F.ek = 1; } F.kind = kind;
      if (F.ek > 0) { F.ek = max(0, F.ek - dt / 0.13); const e = F.ek * F.ek * (3 - 2 * F.ek); x += F.e[0] * e; y += F.e[1] * e; z += F.e[2] * e; if (F.on) { F.px = x - F.e[0] * e; F.py = y - F.e[1] * e; } }
      const near = first ? 1 : min(1, dt * 34); F.x = x; F.y = y; F.z = max(0, z); F.turned += (turned - F.turned) * near; F.load += (load - F.load) * near; F.grip += (grip - F.grip) * near;
    }
    this.new = false;

    const sp = who.spring, br = sin(t * mix(1.7, 9, quick)) * 0.5, tuck0 = air == null ? 0 : sin(PI * clamp(hop * 1.1, 0, 1)), flex = on * G * sp * mix(0.7, 1, quick) * C(1, 0.93) + gth * 0.9 + tuck0 * 0.45;
    const wt = still * (0.007 * sin(t * 0.47) + 0.005 * sin(t * 0.29 + 2)), dn = on * (W * 0.006 + T * 0.02 + G * mix(0.02, 0.05, quick)) * mv + 0.01 * about, pu = s.push.x;
    const upF = on * mv * sp * (W * 0.007 * C(2, 0.06) - T * 0.021 * C(2, 0.2) + G * mix(0.044, 0.036, quick) * C(1, 0.05)) + gth * 0.05, upH = on * mv * sp * (W * 0.008 * C(2, 0.3) - T * 0.021 * C(2, 0.21) + G * mix(0.04, 0.045, quick) * C(1, 0.62)) - gth * 0.07;
    const hx = flex * 0.05 + wt, hy = upH - dn - flex * 0.02 - pu * 0.2 + s.dip.x * 0.4, wx = -flex * 0.012 + wt + pu * 0.15, wy = upF - dn * 0.9 - gz * 0.045 - s.reach.x * 0.02 + s.dip.x + pu * 0.18 + br * 0.003;
    const P = this.P, Q = this.Q, X0 = this.X, h0 = R[0], n0 = R[3], z0 = this.z, H1 = [h0[0] + hx * S, h0[1] + hy * S], N1 = [n0[0] + wx * S, n0[1] + wy * S];
    if (abs(pit) > 1e-3) { const mf = air == null ? -0.36 * S : 0, mu = (air == null ? 0.78 : 0.72) * S; for (const q of [H1, N1]) { const f = q[0] - mf, u = q[1] - mu, c = cos(pit), n = sin(pit); q[0] = mf + f * c - u * n; q[1] = mu + f * n + u * c; } }
    const da = atan2(N1[1] - H1[1], N1[0] - H1[0]) - atan2(n0[1] - h0[1], n0[0] - h0[0]), kl = hypot(N1[0] - H1[0], N1[1] - H1[1]) / hypot(n0[0] - h0[0], n0[1] - h0[1]), arch = flex * 0.03 + tuck0 * 0.03;
    const onBack = (p, b) => { const x = p[0] - h0[0], y = p[1] - h0[1], c = cos(da) * kl, n = sin(da) * kl; return [H1[0] + x * c - y * n, H1[1] + x * n + y * c + b * sin(clamp(x / (n0[0] - h0[0]), 0, 1) * PI) * S]; };
    const sway = mv * on * (W * 0.035 + T * 0.015), bend = s.bend.x, yawAt = f => clamp(bend * f * 0.75, -0.42, 0.42) + (f > 0 ? -1 : 1) * sway * C(1, f > 0 ? 0.17 : -0.06) * min(1, abs(f)), shook = s.shake.x * sin(t * 27), lean = -s.lean.x + 0.10 * shook + 0.13 * lie * this.lead + mv * on * (W * roll[0][0] * C(1, roll[0][1]) + T * roll[1][0] * C(1, roll[1][1])), LQ = F_(lean), cl = cos(lean), sl_ = sin(lean);
    const N = 10, st = S * 0.13, cu = this.cu; { let f = 0, r = 0; for (let i = 1; i <= N; i++) { const y = yawAt((i - 0.5) * st); f += cos(y) * st; r -= sin(y) * st; cu[N + i][0] = f; cu[N + i][1] = r; } f = r = 0; for (let i = 1; i <= N; i++) { const y = yawAt(-(i - 0.5) * st); f -= cos(y) * st; r += sin(y) * st; cu[N - i][0] = f; cu[N - i][1] = r; } }
    const mid = f => { const q = clamp(f / st + N, 0, 2 * N - 0.001), i = Math.floor(q), k = q - i; return [mix(cu[i][0], cu[i + 1][0], k), mix(cu[i][1], cu[i + 1][1], k)]; };
    const leant = p => [p[0], p[1] * cl - p[2] * sl_, p[1] * sl_ + p[2] * cl], put = (b, p, q, ref, l = true) => { const i = I[b]; P[i] = l ? leant(p) : p; Q[i] = l ? mul(LQ, q) : q; X0[i] = ref ?? p[0]; };
    const spine = [H1, onBack(R[1], arch), onBack(R[2], arch), N1], tuck = flex * 0.2; for (let i = 0; i < 3; i++) { const d = D[i], a = atan2(d[1], d[0]), e = atan2(spine[i + 1][1] - spine[i][1], spine[i + 1][0] - spine[i][0]); put(BONES[i], [spine[i][0], spine[i][1], 0], R_(e - a + (i === 0 ? tuck : i === 1 ? tuck * 0.2 : 0))); }

    const nod = mv * on * (W * nods * 0.055 * C(2, 0.08) + T * nods * 0.012 * C(2, 0.3) + G * mix(0.12, 0.1, quick) * sp * C(1, 0.02)), yl = s.yaw.x * (1 - 0.35 * s.reach.x), u1 = s.nod.x, over = air == null ? 0 : mix(0.16, -0.24, ss(0.05, 0.5, hop)) + 0.3 * ss(0.6, 1, hop);
    const carry = (1 - gz) * (still * (0.16 + 0.3 * s.alert.x - 0.42 * s.reach.x) + mv * (W * 0.04 + T * 0.26 + G * mix(0.3, 0.1, quick)) + who.head + poise[0]) + gth * 0.26 + over - gz * low;
    const [hook, over_] = to.hook || [0, 0];
    const na = carry + nod + hook * 0.62 + tossed * 0.22 + pit * 0.45 + u1 * 0.3 - (wy - upF * 0.3) * 0.5 * (1 - gz), ha = u1 * 0.6 + hook * 0.7 + tossed * 0.3 - gz * 0.62 + s.reach.x * 0.25 + mv * (W * 0.02 + T * -0.02 + G * mix(0.02, 0.3, quick)) - nod * 0.6 + pit * 0.35 + over * 0.3 - gth * 0.08 + 0.012 * sin(t * 0.9) + (1 - gz) * (still * s.alert.x * 0.12 + mv * poise[1]);
    const swing = s.sweep.x + hook * over_ * 0.55, HQ = mul(U_(yl), mul(F_(yl * -0.12 + s.tilt.x + s.lean.x * 0.55 + tossed * 0.12 + swing * 0.62 + s.shake.x * 0.42 * sin(t * 27 + 1.1)), R_(ha))), nr = N1[0]; let p = [N1[0], N1[1], 0]; for (const [b, q] of [['neck', mul(F_(swing * 0.30 + shook * 0.12), mul(U_(yl * 0.32), R_(na * 0.92)))], ['neck2', mul(F_(swing * 0.46 + shook * 0.2), mul(U_(yl * 0.72), R_(na * 1.06 - gz * 0.1)))]]) { put(b, p, q, nr); const d = rot(q, ...D[I[b]]); p = [p[0] + d[0], p[1] + d[1], p[2] + d[2]]; } const hp = p; put('head', hp, HQ, nr);
    const onHead = (b, q) => { const a = R[I[b]], h = R[5], d = rot(HQ, a[0] - h[0], a[1] - h[1], a[2] - h[2]); put(b, [hp[0] + d[0], hp[1] + d[1], hp[2] + d[2]], q, nr); }, ea = clamp(s.ears.x + G * mv * 0.25, -0.3, 1);
    onHead('jaw', mul(HQ, R_(-(s.jaw.x * 0.5 + gz * 0.06 * (1 + sin(t * 7.5)) + G * mv * quick * 0.05)))); for (const [b, k, i] of [['earl', -1, 0], ['earr', 1, 1]]) onHead(b, mul(HQ, mul(R_(0.95 * ea + 0.12 * this.flick[i].x), F_(k * (this.built.splay + 0.12 * ea + 0.16 * this.flick[i].x)))));

    const flag = (G * mv * (mix(0.75, 1.15, quick) + who.tail) + T * mv * 0.42 + W * mv * 0.06 + tuck0 * 0.35 + s.alert.x * still * 0.14) * this.built.stream + 2.2 * s.flag.x, pq = Q[0], pel = [pq[0], 0, 0, pq[3]], swish = ss(0, 0.15, this.swish) * ss(1.6, 0.9, this.swish) * sin(this.swish * 5.2) * 0.55, pp = 2 * Math.asin(clamp(pel[3], -1, 1));
    let q0; { const a = R[9], d = rot(pel, a[0] - h0[0], a[1] - h0[1], 0); q0 = [H1[0] + d[0], H1[1] + d[1], 0]; }
    for (let i = 0; i < 5; i++) {
      const [q, r] = this.tl[i]; q.t = -flag * (0.75 + 0.14 * i) + 0.03 * sin(t * 1.1 - i * 0.8) + mv * on * (0.03 * W * sin(TAU * 2 * ph - i * 0.8) + 0.06 * T * sin(TAU * 2 * ph - i * 0.8) + 0.16 * G * sp * sin(TAU * ph - i * 0.7)) + pp * 0.4; r.t = 0.05 * sin(t * 0.8 - i * 0.6) + mv * on * (W * 0.06 + T * 0.05 + G * 0.05) * sin(TAU * ph - i * 0.55 + 0.6) - clamp(this.w, -3, 3) * 0.1 * (1 + i * 0.35) + swish * (0.4 + 0.25 * i) * (1 - 0.7 * mv);
      q.step(dt, 11 - i * 1.4); r.step(dt, 11.5 - i * 1.6); const b = BONES[9 + i], QB = mul(U_(r.x), R_(q.x)), d = rot(QB, ...D[9 + i]); put(b, q0, QB, H1[0]); q0 = [q0[0] + d[0], q0[1] + d[1], q0[2] + d[2]]; if (q0[1] + z0 < 0.08 * S) q0[1] = 0.08 * S - z0;
    }

    const xF = N1[0] - 0.08 * S, xH = H1[0], back = (F, ref) => { const [cf, cr] = mid(ref), y = this.a + yawAt(ref), X = F.x - this.x, Y = F.y - this.y, f = X * sa + Y * ca - cf, r = -X * ca + Y * sa - cr, c = cos(yawAt(ref)), n = sin(yawAt(ref)); return [ref + f * c - r * n, F.z - z0, f * n + r * c, y]; };
    for (let i = 0; i < 4; i++) {
      const L = LEG[i], F = this.foot[i], sd = L.s, b = n => I[sd + n], ref = L.hind ? xH : xF, [pf, pu_, pr] = back(F, ref), sole = L.hind ? SOLE.hind : SOLE.fore, c = cos(-F.turned), n = sin(-F.turned);
      const K = [pf - (sole[0] * c - sole[1] * n) + F.load * 0.012 * S, pu_ - (sole[0] * n + sole[1] * c) - F.load * 0.02 * S, pr];
      const f0 = clamp((pf - L.f) / S, -0.6, 0.6); let A;
      if (L.hind) { const fe = R[b('fe')], d = rot(pel, fe[0] - h0[0], fe[1] - h0[1], 0); A = leant([H1[0] + d[0], H1[1] + d[1], fe[2]]); }
      else { const sc = R[b('sc')], hu = R[b('hu')], c0 = onBack(sc, 0), dx = hu[0] - sc[0], dy = hu[1] - sc[1], sr = da * 0.6 + f0 * 0.42 + (air == null ? 0 : 0.16); c0[1] += F.load * 0.016 * S; put(sd + 'sc', [c0[0], c0[1], sc[2]], R_(sr), xF); A = leant([c0[0] + dx * cos(sr) - dy * sin(sr), c0[1] + dx * sin(sr) + dy * cos(sr), hu[2]]); }
      const du = K[1] - A[1], dr = K[2] - A[2], hip = atan2(L.hind ? 0 : L.r > 0 ? 0.03 : -0.03, 0.6), tip = atan2(dr, to.feet ? -du : max(0.12, -du)), len = -hypot(du, dr) * (du > 0 && !to.feet ? -1 : 1), tilt = F_(-(tip - hip)), at = (x, v) => [x, A[1] + v * cos(tip), A[2] - v * sin(tip)], turnTo = (n, a) => { const d = D[b(n)]; return a - atan2(d[1], d[0]); };
      const bone = (n, o, a) => put(sd + n, o, mul(tilt, R_(a)), ref, false), end = (o, a, l) => [o[0] + cos(a) * l, o[1] + sin(a) * l];
      if (L.hind) {
        const fe = D[b('fe')], mt = D[b('mt')], cx = fe[0] + mt[0], cy = fe[1] + mt[1], [a1, a2, ex, ey] = two(A[0], 0, K[0], len, hypot(cx, cy), LONG.ti, 1), th = a1 - atan2(cy, cx), r2 = d => [d[0] * cos(th) - d[1] * sin(th), d[0] * sin(th) + d[1] * cos(th)];
        const f1 = r2(fe), k1 = [A[0] + f1[0], f1[1]], h1 = end(k1, a2, LONG.ti); bone('fe', A, th); bone('ti', at(...k1), turnTo('ti', a2)); bone('mt', at(...h1), th); put(sd + 'ft', at(ex, ey), mul(tilt, R_(-F.turned)), ref, false);
      } else {
        const hu = D[b('hu')], a0 = atan2(hu[1], hu[0]), low = LONG.ra + LONG.ca, phi = atan2(K[0] - A[0], -len), [as] = two(A[0], 0, K[0], len, LONG.hu, low, -1), aw = a0 - TAU * (a0 > 0 ? 1 : 0) + 0.45 * (phi + 0.2) + (air == null ? 0 : 0.35 * tuck0), am = aw + clamp(spin(as - aw), -1.1, 1.1) * F.grip;
        const e1 = end([A[0], 0], am, LONG.hu), [a2, a3, ex, ey] = two(e1[0], e1[1], K[0], len, LONG.ra, LONG.ca, 1), k1 = end(e1, a2, LONG.ra); bone('hu', A, turnTo('hu', am)); bone('ra', at(...e1), turnTo('ra', a2)); bone('ca', at(...k1), turnTo('ca', a3)); put(sd + 'ho', at(ex, ey), mul(tilt, R_(-F.turned)), ref, false);
      }
    }

    const M = this.M, now = this.now; for (let i = 0; i < 32; i++) {
      const [w1, x, y, z] = Q[i], f = X0[i], th = this.a + yawAt(f), st_ = sin(th), ct = cos(th), [cf, cr] = mid(f), b = REST[i], size = K0[i], pt = P[i], j = i * 12, a = pt[0] - f, o = [cf * sa - cr * ca + a * st_ - pt[2] * ct, cf * ca + cr * sa + a * ct + pt[2] * st_, pt[1] + z0];
      const r = [1 - 2 * (y * y + z * z), 2 * (x * y - w1 * z), 2 * (x * z + w1 * y), 2 * (x * y + w1 * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w1 * x), 2 * (x * z - w1 * y), 2 * (y * z + w1 * x), 1 - 2 * (x * x + y * y)]; if (i === 1 || i === 2) { const e = 1 + br * mix(0.02, 0.035, quick) * (to.breath || 1); for (let c = 0; c < 3; c++) { r[c * 3 + 1] *= e; r[c * 3 + 2] *= e; } }
      for (let c = 0; c < 3; c++) { const rf = r[c] * size[c], ru = r[3 + c] * size[c], rr = r[6 + c] * size[c]; M[j + c] = rf * st_ - rr * ct; M[j + 4 + c] = rf * ct + rr * st_; M[j + 8 + c] = ru; } for (let e = 0; e < 3; e++) { M[j + e * 4 + 3] = o[e] - (M[j + e * 4] * b[0] + M[j + e * 4 + 1] * b[1] + M[j + e * 4 + 2] * b[2]); now[i * 3 + e] = o[e]; }
    }
    if (dt > 0 && this.was) for (let i = 0; i < 96; i++) { const e = i % 3, d = clamp((now[i] - this.was[i]) / dt1, -5, 5), aim = (e === 2 ? -0.24 : 0) * d, h = min(dt1, 1 / 40); this.lagv[i] += (150 * (aim - this.lag[i]) - 8 * this.lagv[i]) * h; this.lag[i] = clamp(this.lag[i] + this.lagv[i] * h, -0.9, 0.9); } if (!this.was) this.was = new Float32Array(96); this.was.set(now);
    return this;
  }
  at(i, p) { const M = this.M, j = i * 12; return [0, 4, 8].map(e => M[j + e] * p[0] + M[j + e + 1] * p[1] + M[j + e + 2] * p[2] + M[j + e + 3]); }
  bone(n) { return this.at(I[n], this.built.REST[I[n]]); }
  nose() { return this.at(I.head, this.built.nose); }
}
