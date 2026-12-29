import { AT, BONE, Monkey, clamp, mix, pose, some, ss } from './slalommonkeybody.js';
const { sin, cos, abs, min, max, hypot, exp, PI, random, atan2, sign } = Math, TAU = 2 * PI;

const NP = 80, SLOW = new Float32Array(NP).fill(9), SWING = new Float32Array(NP).fill(0.9);
const pace = (k, n, w, z = 0.9) => { for (let i = 0; i < n; i++) { SLOW[AT[k] + i] = w; SWING[AT[k] + i] = z; } };
[[0, 5.2], [1, 6], [2, 7.2], [3, 8.4]].forEach(([i, w]) => { for (let c = 0; c < 3; c++) { SLOW[i * 3 + c] = w; SWING[i * 3 + c] = 0.86; } });
pace('back', 3, 7); pace('head', 3, 9, 0.88); pace('yaw', 1, 11, 0.92); pace('pitch', 1, 10, 0.88); pace('roll', 1, 8, 0.8); pace('twist', 1, 6.5); pace('hands', 6, 12, 0.92); pace('elbow', 6, 9); pace('palm', 6, 12); pace('back_of', 6, 11); pace('curl', 2, 16); pace('feet', 6, 9); pace('knee', 6, 8); pace('toes', 6, 10); pace('mouth', 1, 13); pace('lids', 2, 20, 1); pace('gaze', 2, 46, 1); pace('brow', 1, 9); pace('shrug', 3, 9); pace('tail', 1, 6, 0.7); pace('fat', 1, 4); pace('size', 1, 4); pace('puff', 1, 9);
export { AT, BONE, pose, clamp, mix, some, ss, TAU };
export const about = (a, b) => a + (b - a) * random() ** 1.7, one = L => L[Math.floor(random() * L.length)];
export function pick(q, L) { let all = 0; L.forEach(([k], j) => { if (j !== q.did) all += k; }); let r = all * random(), j = L.findIndex(([k], i) => i !== q.did && (r -= k) <= 0); if (j < 0) j = 0; q.did = j; return L[j][1]; }
const wobble = (t, s) => sin(t * 0.83 + s * 9.1) * 0.5 + sin(t * 1.37 + s * 4.3) * 0.3 + sin(t * 2.21 + s * 7.7) * 0.2;

export class Actor extends Monkey {
  constructor(name, base, coat = {}) {
    super(coat); this.name = name; this.base = this.now = pose(base); this.p = new Float32Array(this.base); this.goal = new Float32Array(this.base); this.near = new Float32Array(this.base); this.v = new Float32Array(NP); this.s = random() * 100; this.age = 0; this.f = null;
    this.look = null; this.lids = null; this.air = 1; this.rate = some(1.35, 1.75); this.deep = 1; this.phase = random() * TAU; this.quick = 1; this.play = null; this.left = 0; this.nextBlink = some(0.4, 4); this.shut = 9; this.dart = [0, 0]; this.nextDart = 0; this.up = 0; this.loose = 1; this.face = 0;
  }
  run(play) { this.play = play; this.left = 0; this.f = null; }
  be(o) { this.now = o instanceof Float32Array ? o : pose(o, this.base); }
  *act(secs, f) { this.f = f; this.fa = this.age; this.fl = secs; yield secs; this.f = null; }
  *seq(...L) { for (const q of L) yield* q; }
  wink(n = 1) { this.shut = 0; this.more = n - 1; }
  where(b) { const i = BONE[b] * 3; return [this.J[i], this.J[i + 1], this.J[i + 2]]; }
  mine([X, Y, Z]) { const c = cos(this.h), s = sin(this.h), dx = (X - this.x) / this.k, dy = (Y - this.y) / this.k; return [dx * c + dy * s, dy * c - dx * s, (Z - this.z) / this.k]; }
  aims(g, L) {
    const to = typeof L.to === 'function' ? L.to() : L.to, sp = AT.spine + 9, hd = AT.head; let a, e;
    if (to === 'us' || !to) { const v = this.us || [0, -0.766, 0.643], c = cos(this.h), s = sin(this.h); a = atan2(v[1] * c - v[0] * s, v[0] * c + v[1] * s); e = -atan2(v[2], hypot(v[0], v[1])); } else { const q = this.mine(to), d = [q[0] - this.p[hd], q[1] - this.p[hd + 1], q[2] - this.p[hd + 2]]; a = atan2(d[1], d[0]); e = -atan2(d[2], hypot(d[0], d[1])); if (abs(a) > 2.6) a = this.side = this.side || sign(a), a *= 1.5; }
    a += L.off ? L.off[0] : 0; e += L.off ? L.off[1] : 0; const k = L.much ?? 1, most = L.most ?? 1.25, A = clamp(a * k, -most, most), E = clamp(e * k * 0.74, -0.75, 0.8), ya = A * 0.9, c = cos(0.4 * ya), s = sin(0.4 * ya), ox = g[hd] - g[sp], oy = g[hd + 1] - g[sp + 1];
    g[hd] = g[sp] + ox * c - oy * s; g[hd + 1] = g[sp + 1] + ox * s + oy * c; g[AT.twist] += 0.30 * ya; g[AT.yaw] = ya + g[AT.yaw] * 0.3; g[AT.pitch] = E + (L.dip || 0); g[AT.roll] += -0.10 * ya + (L.tilt || 0); this.to = [a, e];
  }
  step(dt) {
    if (dt <= 0) { this.bones(this.p); return this; } this.age += dt; this.left -= dt; let guard = 0;
    while (this.play && this.left <= 0 && guard++ < 30) { const r = this.play.next(); if (r.done) { this.play = null; break; } this.left += max(0.001, r.value || 0.001); if (this.left < -2) this.left = 0.01; }
    const g = this.goal, p = this.p, v = this.v, n = this.near, t = this.age, st = this.loose; g.set(this.now); this.to = null; if (this.look) this.aims(g, this.look); if (this.f) this.f(g, clamp((t - this.fa) / this.fl, 0, 1), t - this.fa, this);
    this.phase += dt * this.rate * (1 + 0.12 * wobble(t * 0.4, this.s)); const b = sin(this.phase), br = b > 0 ? b ** 0.8 : -((-b) ** 1.3); this.breath = br * this.deep; g[AT.spine + 8] += 0.0022 * br * this.deep; g[AT.spine + 11] += 0.0036 * br * this.deep; g[AT.head + 2] += 0.0040 * br * this.deep; g[AT.pitch] -= 0.012 * br * this.deep; g[AT.shrug + 2] += 0.0022 * br * this.deep;
    const w1 = wobble(t * 0.55, this.s), w2 = wobble(t * 0.47, this.s + 3), w3 = wobble(t * 0.8, this.s + 6); g[AT.spine + 7] += 0.0040 * w1 * st; g[AT.spine + 10] += 0.0055 * w1 * st; g[AT.head + 1] += 0.0066 * w1 * st; g[AT.head] += 0.0036 * w2 * st; g[AT.roll] += 0.030 * w2 * st; g[AT.yaw] += 0.035 * w3 * st; g[AT.pitch] += 0.020 * w1 * st;
    const steps = max(1, Math.ceil(dt / 0.009)), h = dt / steps; for (let q = 0; q < steps; q++) for (let i = 0; i < NP; i++) { const w = SLOW[i] * this.quick; n[i] += (g[i] - n[i]) * (1 - exp(-h * w * 2.6)); v[i] += ((n[i] - p[i]) * w * w - 2 * SWING[i] * w * v[i]) * h; p[i] += v[i] * h; } if (this.after) this.after(dt);
    if ((this.nextDart -= dt) < 0) { this.nextDart = some(0.25, 1.5); this.dart = [0.11 * (random() - 0.5) * (this.look ? 1 : 1.8), 0.07 * (random() - 0.5)]; } const ga = AT.gaze, want = this.to ? [this.to[0] - p[AT.yaw], (this.to[1] - p[AT.pitch]) * 0.8] : [this.now[ga], this.now[ga + 1]]; for (let c = 0; c < 2; c++) { const G = clamp(want[c] + this.dart[c], c ? -0.26 : -0.42, c ? 0.26 : 0.42); p[ga + c] += (G - p[ga + c]) * (1 - exp(-dt * 30)); v[ga + c] = 0; }
    if (abs(v[AT.yaw]) > 3.2 && this.shut > 1.2 && random() < dt * 5) this.shut = 0; if ((this.nextBlink -= dt) < 0) { this.nextBlink = random() < 0.16 ? 0.3 : some(1.6, 6.5); this.shut = 0; } this.shut += dt; if (this.shut > 0.26 && this.more > 0) { this.more--; this.shut = 0; }
    const s = this.shut, lid = s < 0.06 ? s / 0.06 : s < 0.09 ? 1 : max(0, 1 - (s - 0.09) / 0.13), was = [p[AT.lids], p[AT.lids + 1]]; for (let i = 0; i < 2; i++) p[AT.lids + i] = clamp(max(was[i] - (this.look ? 0.10 : 0) * 0 + clamp(p[ga + 1], -0.2, 0.3) * 0.5 * (was[i] < 0.8 ? 1 : 0), lid), 0, 1);
    const z = this.z; this.z += this.up; this.bones(p); this.z = z; for (let i = 0; i < 2; i++) p[AT.lids + i] = was[i]; this.trails(dt); return this;
  }
}
export function lean(g, dx = 0, dy = 0, dz = 0, head = 1) { [[1, 0.35], [2, 0.8], [3, 1]].forEach(([i, k]) => { g[i * 3] += dx * k; g[i * 3 + 1] += dy * k; g[i * 3 + 2] += dz * k; }); g[AT.head] += dx * head; g[AT.head + 1] += dy * head; g[AT.head + 2] += dz * head; }
export function hand(g, i, at, k = 1, palm = null, back = null, curl = null) { const e = AT.hands + i * 3; for (let c = 0; c < 3; c++) g[e + c] = mix(g[e + c], at[c], k); if (palm) for (let c = 0; c < 3; c++) g[AT.palm + i * 3 + c] = mix(g[AT.palm + i * 3 + c], palm[c], k); if (back) for (let c = 0; c < 3; c++) g[AT.back_of + i * 3 + c] = mix(g[AT.back_of + i * 3 + c], back[c], k); if (curl != null) g[AT.curl + i] = mix(g[AT.curl + i], curl, k); }
export const lidsTo = (g, a, b = a) => { g[AT.lids] = a; g[AT.lids + 1] = b; };
const bell = (a, b, c, d, t) => ss(a, b, t) * ss(d, c, t);
export function* yawn(m, big = 1) {
  yield* m.act(2.7, (g, t) => { const u = bell(0, 0.34, 0.60, 0.80, t), o = bell(0.06, 0.40, 0.58, 0.74, t); lean(g, -0.022 * u, 0, 0.018 * u, 1.2); g[AT.pitch] -= 0.46 * u * big; g[AT.mouth] = 1.05 * o * big + 0.10 * max(0, sin(t * 52)) * bell(0.80, 0.84, 0.94, 1, t); lidsTo(g, max(g[AT.lids], bell(0.14, 0.34, 0.66, 0.86, t))); g[AT.brow] = 0.7 * o; g[AT.roll] += 0.10 * u + 0.05 * o * sin(t * 90); g[AT.shrug + 2] += 0.010 * u; });
}
export function* scratch(m, i = 1, secs = 1.6, at = null) {
  const s = i ? -1 : 1, p = at || [0.035, s * 0.115, 0.215]; const f = some(7, 8.6); yield* m.act(secs, (g, t, e) => { const k = bell(0, 0.18, 0.86, 1, t), a = k * ss(0.16, 0.24, t); hand(g, i, [p[0] + 0.004 * a * sin(TAU * f * e), p[1], p[2] + 0.020 * a * sin(TAU * f * e + 0.6)], k, [-0.5, -s * 0.6, -0.4], [0.3, s, 0.2], 0.95); g[AT.elbow + i * 3] = mix(g[AT.elbow + i * 3], 0.2, k); g[AT.elbow + i * 3 + 1] = mix(g[AT.elbow + i * 3 + 1], s, k); g[AT.elbow + i * 3 + 2] = mix(g[AT.elbow + i * 3 + 2], 0.25, k); g[AT.roll] += s * 0.24 * k; g[AT.pitch] += 0.10 * k; lean(g, 0, -s * 0.012 * k, 0); lidsTo(g, mix(g[AT.lids], 0.62, a)); g[AT.shrug + 1] += 0.002 * a * sin(TAU * f * e); });
}
export function* glance(m, L, secs) { const was = m.look; m.look = typeof L === 'object' && 'to' in L ? L : { to: L }; yield secs; m.look = was; }
