import { play } from '../core/sfx.js';
import { resting } from './slalomrest.js';
const { sin, cos, tan, abs, min, max, hypot, floor, exp, atan2, asin, PI, sqrt } = Math, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const DEG = PI / 180, near = (a, b, k, dt) => a + (b - a) * (1 - exp(-k * dt)), turnTo = (a, b) => ((b - a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI;
export const EYE = [0, -11.4, 2.05], LOOK = [0, 40, -0.85], FOV = 52, PIC = [1200, 1800], SEA = -1.14, BOX = { x: 0, y: 690, w: 1200, h: 410 };
const SUN = [-0.891, -0.435, 0.131];
export const LEAD = { near: x => 7 - 0.10 * x + 0.9 * sin(x * 0.33 + 1), far: x => 27 + 0.22 * x + 2.6 * sin(x * 0.17 + 0.6) };
const inside = (x, y, r = 1.6) => [clamp(x, -11, 12), clamp(y, LEAD.near(x) + r, LEAD.far(x) - r - 1)];

export const LONG = 4.65, NODES = 24, DS = 0.05, KEPT = 130;
export class Narwhal {
  constructor({ k = 1, tusk = 0, white = 0.3, grey = 0, flip = 0, x = 0, y = 15, yaw = 0, rnd = Math.random }) {
    Object.assign(this, { k, tusk, white, grey, flip, x, y, yaw, rnd, z: -3, v: 1, pitch: 0, roll: 0, neck: 0, nod: 0, pivot: 0, flap: 0, beat: rnd() * 7, effort: 1, acc: 0, want: { v: 1, z: -2.2, yaw, pitch: null, roll: 0, neck: 0, nod: 0, pivot: 0, turn: 0.5 }, blew: -9, t: 0, busy: null });
    this.past = Array.from({ length: KEPT }, () => [0, yaw]); this.P = new Float32Array(NODES * 3); this.T = new Float32Array(NODES * 3); this.U = new Float32Array(NODES * 3); this.blow = null; this.spine();
  }
  step(dt) {
    const w = this.want; this.t += dt; if (this.busy) { this.dt = dt; if (this.busy.next(dt).done) this.busy = null; }
    this.v = near(this.v, w.v, 0.9, dt); const up = w.z - this.z, rise = clamp(up * 0.9, -0.75, 0.75), to = w.pitch ?? asin(clamp(rise / max(0.5, this.v), -0.55, 0.45));
    this.pitch = near(this.pitch, to, w.quick || 1.8, dt); this.yaw += clamp(turnTo(this.yaw, w.yaw), -1, 1) * min(1, w.turn * (0.35 + this.v) * dt * 1.6); this.neck = near(this.neck, w.neck, 1.6, dt); this.nod = near(this.nod, w.nod, 1.6, dt); this.roll = near(this.roll, w.roll, 1.1, dt); this.pivot = near(this.pivot, w.pivot, 1.5, dt);
    const c = cos(this.pitch); this.x += sin(this.yaw) * c * this.v * dt; this.y += cos(this.yaw) * c * this.v * dt; this.z += sin(this.pitch) * this.v * dt + clamp(up, -1, 1) * (w.lift ?? 0.55) * (1 - ss(0.3, 1.2, this.v) * 0.75) * dt;
    this.effort = near(this.effort, clamp(this.v / 1.4 + max(0, w.v - this.v), 0.05, 1.1), 1.5, dt); this.beat += dt * (1.6 + 2.9 * this.effort); this.acc += max(this.v, 0.42) * dt; while (this.acc >= DS) { this.acc -= DS; const p = this.past.pop(); p[0] = this.pitch; p[1] = this.yaw; this.past.unshift(p); }
    this.flap = 0.16 * sin(this.beat * 0.5 + 1) * (0.4 + this.effort) + (w.wave ? 0.35 * sin(this.t * 2.1) : 0); this.spine();
  }
  at(s, i) { const q = clamp((s - this.acc) / DS, -1, KEPT - 2), a = floor(q), f = q - a, A = a < 0 ? (i ? this.yaw : this.pitch) : this.past[a][i], B = this.past[a + 1][i]; return lerp(A, B, f); }
  spine() {
    const { P, T, U, k } = this, L = LONG * k, h = L / (NODES - 1); let x = this.x, y = this.y, z = this.z;
    for (let i = 0; i < NODES; i++) {
      const s = i * h, u = s / L, e = exp(-((u / 0.17) ** 2)); let th = lerp(this.at(s, 0), this.pitch, this.pivot * ss(0, 0.25, u)) + this.nod * e + 0.30 * this.effort * u * u * sin(this.beat - 3.4 * u) - 0.03 * this.effort * sin(this.beat), ps = this.at(s, 1) + this.neck * e;
      const ct = cos(th), st = sin(th), hx = sin(ps), hy = cos(ps), r = this.roll, cr = cos(r), sr = sin(r), rx = hy, ry = -hx, ux = -hx * st, uy = -hy * st, uz = ct;
      if (i) { x -= hx * ct * h; y -= hy * ct * h; z -= st * h; }
      P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; T[i * 3] = hx * ct; T[i * 3 + 1] = hy * ct; T[i * 3 + 2] = st; U[i * 3] = ux * cr + rx * sr; U[i * 3 + 1] = uy * cr + ry * sr; U[i * 3 + 2] = uz * cr;
    }
  }
  tip() { return [this.x + this.T[0] * this.tusk, this.y + this.T[1] * this.tusk, this.z + this.T[2] * this.tusk]; }
  get high() { return this.z > -0.42 * this.k; }
}
export const wait = function* (w, s, f) { for (let t = 0; t < s; t += w.dt) { if (f) f(t); yield; } };
export const go = (w, o) => Object.assign(w.want, { pitch: null, nod: 0, roll: 0, neck: 0, pivot: 0, quick: 0, wave: 0, turn: 0.5, lift: 0.55 }, o);
const head = (w, x, y) => { w.want.yaw = atan2(x - w.x, y - w.y); };
const breathe = w => { if (w.t - w.blew > 1.5) { w.blew = w.t; w.puff = 1; } };
function* rolls(w, n, x, y) {
  for (let i = 0; i < n; i++) {
    go(w, { v: 1.25, z: 0.06 * w.k }); for (let t = 0; t < 9 && !(w.z > -0.06 * w.k); t += w.dt) { head(w, x, y); yield; } breathe(w);
    go(w, { v: 1.15, z: -0.02 * w.k, yaw: w.want.yaw }); yield* wait(w, 0.5 + 0.5 * w.rnd()); go(w, { v: 1.2, z: -1.15, pitch: -0.30, yaw: w.want.yaw }); yield* wait(w, 1.5); go(w, { v: 1.2, z: -1.1 }); yield* wait(w, 1.3 + 1.2 * w.rnd(), () => head(w, x, y)); if (hypot(x - w.x, y - w.y) < 2.5) return;
  }
}
function* lies(w, s) {
  const across = (sin(w.yaw) < 0 ? -1 : 1) * (PI / 2 + (w.rnd() - 0.6) * 0.8);
  go(w, { v: 0.55, z: -0.03 * w.k, yaw: across, turn: 0.9 }); for (let t = 0; t < 7 && w.z < -0.17 * w.k; t += w.dt) yield; breathe(w); let next = 4 + 2 * w.rnd(); const look = (w.rnd() - 0.5) * 0.5;
  yield* wait(w, s, t => { Object.assign(w.want, { v: 0.10, nod: 0.10 + 0.07 * sin(t * 0.55), neck: look * sin(t * 0.33), pitch: 0.035 + 0.02 * sin(t * 0.8), z: (-0.05 + 0.03 * sin(t * 0.9)) * w.k }); if (t > next) { breathe(w); next = t + 5 + 3 * w.rnd(); } });
}
function* lolls(w) { const s = w.rnd() < 0.5 ? -1 : 1; go(w, { v: 0.25, z: -0.14 * w.k, yaw: w.yaw }); yield* wait(w, 1.5); Object.assign(w.want, { roll: s * 1.75, wave: 1, pitch: 0.03 }); yield* wait(w, 4.5 + 2 * w.rnd()); Object.assign(w.want, { roll: 0, wave: 0 }); yield* wait(w, 2.2); }
function* dives(w, to = null) {
  const away = to ?? (sin(w.yaw) < 0 ? -1 : 1) * (0.25 + 0.6 * w.rnd()); go(w, { v: 1.2, z: 0.02, yaw: away, turn: 0.75 }); for (let t = 0; t < 8 && (w.z < -0.07 * w.k || abs(turnTo(w.yaw, away)) > 0.5); t += w.dt) { if (w.z > -0.07 * w.k) { breathe(w); w.want.z = -0.03 * w.k; } yield; } breathe(w);
  go(w, { v: 1.15, z: -0.02, yaw: away, pitch: 0.10 }); yield* wait(w, 0.5); go(w, { v: 1.15, z: -3, pitch: -1.15, quick: 1.5, yaw: away, lift: 0.3 }); yield* wait(w, 1.75); w.want.pivot = 1; w.want.v = 0.8; yield* wait(w, 1.0); w.want.v = 2.6; w.want.lift = 1; yield* wait(w, 2.4); go(w, { v: 1.3, z: -3.2, yaw: w.yaw }); yield* wait(w, 1);
}
function* under(w, x, y, s = 30) { go(w, { v: 1.7, z: -2.4 }); for (let t = 0; t < s && hypot(x - w.x, y - w.y) > 1.6; t += w.dt) { head(w, x, y); w.want.turn = 0.8; yield; } }
export function* crosses(w, o, mx, my, side, pact) {
  const lean = 41 * DEG, gap = cos(lean) * (w.tusk + o.tusk) / 2 * 0.60, X = mx - side * gap, Y = my + side * 0.07; go(w, { v: 1.3, z: -1.5 }); for (let t = 0; t < 14 && hypot(X - side * 1.2 - w.x, Y - w.y) > 0.8 && !pact.now; t += w.dt) { head(w, X - side * 1.2, Y); w.want.turn = 0.9; yield; }
  w.ready = 1; go(w, { v: 0.12, z: -1.1, yaw: side * PI / 2, turn: 1.6 }); for (let t = 0; t < 9 && !(o.ready || pact.now); t += w.dt) yield; pact.now = 1; if (pact.off) return;
  const pull = dt => { const dx = near(w.x, X, 0.9, dt) - w.x, dy = near(w.y, Y, 0.9, dt) - w.y, k = min(1, 1.3 * dt / (hypot(dx, dy) || 1)); w.x += dx * k; w.y += dy * k; w.yaw += turnTo(w.yaw, side * PI / 2) * min(1, 1.4 * dt); }, high = 0.52 * w.k;
  yield* wait(w, 1.5 * w.rnd() * 0.3 + (side > 0 ? 0 : 0.35), () => pull(w.dt)); go(w, { v: 0.02, z: high, yaw: side * PI / 2, pitch: lean * 0.9, lift: 0.95, quick: 1.3 }); let blew = 0;
  const yields = pact.first === undefined ? (pact.first = side * (w.rnd() < 0.5 ? 1 : -1)) === side : pact.first === side;
  yield* wait(w, yields ? 9 : 11.2, t => { pull(w.dt); const k = ss(2.5, 4.5, t); if (!blew && t > (side > 0 ? 0.7 : 2.3) && w.z > 0.1 * w.k) { blew = 1; breathe(w); } if (blew === 1 && t > (side > 0 ? 7.6 : 5.4)) { blew = 2; breathe(w); } w.want.pitch = lean + k * (0.12 * sin(t * (side > 0 ? 1.15 : 1.0) + (side > 0 ? 0 : 1.3)) + 0.04 * sin(t * 2.3)); w.want.neck = k * 0.13 * sin(t * 0.85 + (side > 0 ? 0.4 : 0)); w.want.roll = k * side * 0.24 * sin(t * 0.7); w.want.z = high + k * 0.10 * sin(t * (side > 0 ? 0.95 : 0.8) + side); });
  if (yields) { go(w, { v: 0.6, z: -0.5, yaw: side * PI / 2 + 0.9, pitch: 0.05, roll: side * 0.9, lift: 0.8, quick: 1 }); yield* wait(w, 1.5); go(w, { v: 1, z: -1.6, yaw: side * PI / 2 + 1.1, pitch: -0.3 }); yield* wait(w, 1.8); }
  else { go(w, { v: 0.3, z: -0.10 * w.k, yaw: side * PI / 2 + 0.25, pitch: 0.03, lift: 0.7, quick: 0.8 }); yield* wait(w, 2.4); go(w, { v: 1.1, z: -1.4, pitch: -0.35, yaw: side * PI / 2 + 0.4 }); yield* wait(w, 1.6); } go(w, { v: 1.1, z: -1.8, yaw: side * PI / 2 + 0.7 }); yield* wait(w, 1.6); w.ready = 0;
}
function* follows(w, m) { let next = 1.5; for (;;) { const s = sin(m.yaw), c = cos(m.yaw), x = m.x - s * 1.7 + c * 1.15, y = m.y - c * 1.7 - s * 1.15, d = hypot(x - w.x, y - w.y), up = m.z > -1.4; go(w, { v: clamp(m.v + (d > 0.8 ? 0.55 * (d - 0.8) : 0), 0.1, 2.2), z: up ? -0.10 * w.k : m.z + 0.35, turn: 1.3 }); if (d > 0.7) head(w, x + s * 1.2, y + c * 1.2); else w.want.yaw = m.yaw; if (up && w.t > next && w.high) { breathe(w); next = w.t + 2.6 + 2 * w.rnd(); go(w, { v: 1.1, z: -0.9, pitch: -0.3, yaw: w.yaw }); yield* wait(w, 1.0); } yield; } }

export const ACTS = { rolls, lies, lolls, dives, under };
export class Pod {
  constructor(rnd = Math.random, sea = null) {
    this.rnd = rnd; this.sea = sea; this.t = 0; const N = o => new Narwhal({ rnd, ...o });
    this.old = N({ k: 1.04, tusk: 2.45, white: 0.62, x: -6.3, y: 11.4, yaw: PI / 2 }); this.dark = N({ k: 1, tusk: 2.2, white: 0.30, flip: 1, x: 1.4, y: 12.2, yaw: -PI / 2 }); this.young = N({ k: 0.86, tusk: 1.15, white: 0.12, x: 8, y: 16, yaw: -PI / 2 }); this.mother = N({ k: 0.88, white: 0.36, flip: 1, x: -9.5, y: 17.5, yaw: PI / 2 }); this.calf = N({ k: 0.5, grey: 1, x: -11, y: 18.6, yaw: PI / 2 });
    this.all = [this.old, this.dark, this.young, this.mother, this.calf]; if (sea) for (const k in sea.at) Object.assign(this[k], sea.at[k]); for (const w of [this.old, this.dark]) w.z = -1.7; this.calf.busy = follows(this.calf, this.mother); if (sea) { sea.begin(this); return; } this.meet(-2.05, 11.2); this.mother.busy = this.pass(this.mother, 7, 16); this.young.busy = this.later(this.young, 6.5, 4.6, 12.5);
  }
  *pass(w, x, y) { yield* rolls(w, 5, x, y); }
  *later(w, s, x, y) { go(w, { v: 0.6, z: -2.6 }); yield* wait(w, s); if (x) { yield* rolls(w, 2, x, y); yield* lies(w, 6); yield* dives(w); } }
  meet(x, y) { const pact = {}, [a, b] = this.old.x < this.dark.x ? [this.old, this.dark] : [this.dark, this.old]; a.ready = b.ready = 0; a.busy = crosses(a, b, x, y, 1, pact); b.busy = crosses(b, a, x, y, -1, pact); this.met = this.t; }
  place(w) { if (this.sea) return this.sea.place(this, w); let best = null, far = -1; for (let i = 0; i < 7; i++) { const Y = lerp(9.5, 21, this.rnd() ** 1.7), [x, y] = inside((this.rnd() < 0.62 ? lerp(-350, -50, this.rnd()) : lerp(235, 430, this.rnd())) * (Y + 11.4) / 1834, Y, 2.9), d = min(...this.all.filter(o => o !== w && o.grey < 1).map(o => hypot(o.x - x, (o.y - y) * 1.3)), 0.7 * hypot(w.x - x, w.y - y) + 1.5); if (d > far) { far = d; best = [x, y]; } } return best; }
  *life(w) {
    const r = this.rnd, [x, y] = this.place(w); yield* under(w, lerp(w.x, x, 0.45), lerp(w.y, y, 0.45), 9); const q = r(); yield* rolls(w, q < 0.35 ? 1 : 2 + floor(2 * r()), x, y);
    const e = r(); if (e < 0.34) yield* lies(w, 7 + 7 * r()); else if (e < 0.52 && w !== this.mother && (this.sea ? this.sea.lolls(w) : w.x * 1834 / (w.y + 11.4) < -70 && w.x * 1834 / (w.y + 11.4) > -350)) yield* lolls(w); else if (e < 0.60) yield* rolls(w, 1, x, y); yield* dives(w); if (r() < 0.4) yield* this.later(w, 1 + 2 * r());
  }
  step(dt) {
    this.t += dt; const { old, dark } = this; if (this.t - this.met > 46 && !old.busy && !dark.busy) this.meet(...(this.sea ? this.sea.meet : [lerp(-2.2, -1.8, this.rnd()), lerp(10.8, 12.4, this.rnd())]));
    for (const w of this.all) {
      if (!w.busy) { const o = w === old ? dark : w === dark ? old : null; if (!(o && this.t - this.met > 40 && o.busy && (w.z < -1))) w.busy = this.life(w); else go(w, { v: 0.5, z: -2.6, yaw: w.yaw }); }
      w.step(dt); const [x, y] = (this.sea ? this.sea.inside : inside)(w.x, w.y, 1.0); w.x = near(w.x, x, 1.2, dt); w.y = near(w.y, y, 1.2, dt);
      for (const o of this.all) if (o !== w && !(w.ready && o.ready) && w.busy !== null) { const a = w.x - o.x, b = w.y - o.y, d = hypot(a, b) || 1, r = 1.5 * (w.k + o.k) / 2; if (d < r && abs(w.z - o.z) < 1) { const p = (r - d) * 0.5 * dt; w.x += a / d * p; w.y += b / d * p; } }
    }
  }
}

export const WIDE = { x: -11, y: 5, w: 22, h: 24, nx: 176, ny: 144 };
export class Water {
  constructor(wide = WIDE, open = (x, y) => min(y - LEAD.near(x) + 0.2, LEAD.far(x) + 0.8 - y)) { this.wide = wide; const { nx, ny } = wide, n = nx * ny; this.a = new Float32Array(n); this.b = new Float32Array(n); this.f = new Float32Array(n); this.g = new Float32Array(n); this.s = new Float32Array(n * 2); this.wet = new Float32Array(n); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = wide.x + (i + 0.5) * wide.w / nx, y = wide.y + (j + 0.5) * wide.h / ny; this.wet[j * nx + i] = ss(0, 0.7, open(x, y)) * ss(0, 0.8, min(x - wide.x, wide.x + wide.w - x)); } this.acc = 0; }
  press(x, y, r, v) { const WIDE = this.wide, { nx, ny } = WIDE, dx = WIDE.w / nx, dy = WIDE.h / ny, i0 = (x - WIDE.x) / dx, j0 = (y - WIDE.y) / dy, ri = r / dx * 1.6, rj = r / dy * 1.6; for (let j = max(0, floor(j0 - rj)); j <= min(ny - 1, j0 + rj); j++) for (let i = max(0, floor(i0 - ri)); i <= min(nx - 1, i0 + ri); i++) { const e = ((i + 0.5 - i0) * dx / r) ** 2 + ((j + 0.5 - j0) * dy / r) ** 2; if (e < 2.5) this.g[j * nx + i] += v * exp(-e * 1.6); } }
  feel(list, bits) {
    this.g.fill(0); for (const w of list) for (let i = 0; i < NODES; i++) { const u = i / (NODES - 1), r = w.k * 0.52 * sqrt(max(0.02, sin(PI * min(1, 0.10 + u * 0.9)))) * (u > 0.75 ? 0.6 : 1), z = w.P[i * 3 + 2], q = ss(-1.0, -0.2, z) * (1 - ss(0.25, 0.8, z)); if (q > 0.01) this.press(w.P[i * 3], w.P[i * 3 + 1], max(0.16, r * 0.8), 0.052 * q * r); }
    for (const b of bits) this.press(b.x, b.y, max(0.14, b.r), 0.004); const { f, g, a } = this; if (this.felt) for (let i = 0; i < a.length; i++) a[i] += clamp(g[i] - f[i], -0.03, 0.03) * 0.9; this.felt = 1; f.set(g);
  }
  step(dt) {
    const WIDE = this.wide, { nx, ny } = WIDE, H = 1 / 90, C = 1.55; this.acc = min(this.acc + dt, 4 * H); const kx = (C * H / (WIDE.w / nx)) ** 2, ky = (C * H / (WIDE.h / ny)) ** 2;
    for (; this.acc >= H; this.acc -= H) { const { a, b, wet } = this; for (let j = 1; j < ny - 1; j++) for (let i = 1, k = j * nx + 1; i < nx - 1; i++, k++) b[k] = ((2 * a[k] - b[k] + kx * (a[k - 1] + a[k + 1] - 2 * a[k]) + ky * (a[k - nx] + a[k + nx] - 2 * a[k])) * 0.9955) * wet[k]; this.a = b; this.b = a; }
    const { a, s } = this, X = nx / WIDE.w / 2, Y = ny / WIDE.h / 2; for (let j = 1; j < ny - 1; j++) for (let i = 1, k = j * nx + 1; i < nx - 1; i++, k++) { s[k * 2] = (a[k + 1] - a[k - 1]) * X; s[k * 2 + 1] = (a[k + nx] - a[k - nx]) * Y; }
  }
  high(x, y) { const WIDE = this.wide, { nx, ny } = WIDE, i = floor((x - WIDE.x) / WIDE.w * nx), j = floor((y - WIDE.y) / WIDE.h * ny); return i < 0 || j < 0 || i >= nx || j >= ny ? 0 : this.a[j * nx + i]; }
}

const HEAD = `#version 300 es
precision highp float; const float SEA = ${SEA}; const vec3 SUN = vec3(${SUN.map(v => v.toFixed(4)).join()}); const vec3 EYE = vec3(${EYE.map(v => v.toFixed(3)).join()});
vec3 lin(vec3 c){ return pow(max(c, 0.), vec3(2.2)); } vec3 scr(vec3 c){ return pow(clamp(c, 0., 1.), vec3(1. / 2.2)); }
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
uniform sampler2D mask; uniform vec2 dots; const vec4 BOX = vec4(${[BOX.x, BOX.y, BOX.w, BOX.h].map(v => v.toFixed(1)).join()}); vec2 pic(vec2 q){ return vec2(q.x, dots.y - q.y) / dots * BOX.zw + BOX.xy; } float open_(vec2 q){ return texture(mask, (pic(q) - vec2(0., 900.)) / vec2(1200., 220.)).r; }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
`;
const LIGHT = `vec3 sunC = vec3(2.05, 1.02, .50), above = vec3(.27, .30, .62), below = vec3(.09, .10, .19);
vec3 light(vec3 n, float open){ float d = dot(n, SUN); return sunC * max(d * .92 + .08, 0.) * open + mix(below, above, n.z * .5 + .5); }`;
export const BEND = `in vec3 p; in float k; in vec3 nn; in vec2 uv; uniform vec3 P[${NODES}], T[${NODES}], U[${NODES}]; uniform float size, tusk, flap; out vec3 W, N; out vec2 Q; out float K; out vec3 B;
void main(){ vec3 q = p / 6000.; float s = q.y; int part = int(k + .5); if (part == 4 && tusk <= 0.) { gl_Position = vec4(2., 2., 2., 1.); return; }
  if (part == 1 || part == 2) q.z += flap * max(0., abs(q.x) - .38); float f = clamp(s / ${LONG} * ${NODES - 1}., 0., ${NODES - 1}.); int a = int(min(floor(f), ${NODES - 2}.)); f -= float(a);
  vec3 c = mix(P[a], P[a + 1], f), t = normalize(mix(T[a], T[a + 1], f)), u = normalize(mix(U[a], U[a + 1], f)), r = cross(t, u); u = cross(r, t); c -= t * max(0., s - ${LONG}) * size; if (part == 4) { c += t * (-s * tusk); q.xz *= .75 + .11 * tusk; }
  W = c + (r * q.x + u * q.z) * size; N = r * nn.x - t * nn.y + u * nn.z; B = vec3(q.x, s, q.z); W.z += SEA; Q = uv; K = k;`;
export const COAT = `  if (K > 3.5) { float g = .5 + .5 * cos(6.2832 * Q.y * 3.); alb = mix(vec3(.25, .205, .15), vec3(.60, .565, .48), smoothstep(.10, .75, g) * (.8 + .2 * noise(vec2(Q.x * 60., Q.y * 5.)))); alb = mix(alb, vec3(.80, .77, .68), smoothstep(.86, .97, Q.x)); alb *= mix(.62, 1., smoothstep(.0, .10, Q.x)); gloss = .28; }
  else { vec2 q = Q; if (flip > .5) q.y = 1. - q.y; vec3 s = texture(skin, vec2(q.x, q.y)).rgb; float d = s.r * 2.4, back = K < .5 ? -cos(6.2832 * Q.y) : .72;
    float th = mix(.22, 1.62, smoothstep(-.88, 1.05, back + (s.g - .5) * .9)) * mix(1.12, .70, white); th += .55 * smoothstep(.30, .05, Q.x) * step(K, .5) * smoothstep(-.3, .8, back) * (1. - .5 * white); th += .35 * smoothstep(.8, 1., Q.x); if (back < -.55) th *= smoothstep(-.95, -.55, back);
    float w = max(fwidth(d) * .9, .07), dark = smoothstep(th + w, th - w, d) * mix(.90, .80, white) + .16 * smoothstep(th + .7, th, d); vec3 pale = mix(vec3(.56, .575, .56), vec3(.66, .645, .57), white) * (.70 + .60 * s.g), ink = mix(vec3(.040, .044, .055), vec3(.085, .088, .095), smoothstep(.35, .9, s.g)); if (K > .5) dark = max(dark, .55 - .3 * white);
    alb = mix(pale, ink, dark); alb = mix(alb, mix(vec3(.115, .125, .15), vec3(.20, .21, .235), s.g) * mix(1.25, .9, back * .5 + .5), grey); alb *= mix(1., s.b, .92); n = normalize(n + (s.g - .5) * .10 * vec3(sin(q.x * 90.), cos(q.y * 70.), 0.)); }`;
const WHALE = [HEAD + `uniform mat4 M; uniform float turned; ${BEND} vec3 w = W; if (turned > .5) w.z = 2. * SEA - w.z; gl_Position = M * vec4(w, 1.); }`,
HEAD + LIGHT + `in vec3 W, N; in vec2 Q; in float K; in vec3 B; uniform sampler2D skin; uniform float white, grey, flip, turned, open; uniform sampler2D sky; out vec4 o;
void main(){ float up = W.z - SEA; if (turned > .5 ? up < 0. : open_(gl_FragCoord.xy) < .5 && (up < .02 || pic(gl_FragCoord.xy).y > 1010.)) discard; vec3 n = normalize(N), v = normalize(EYE - W), alb; if (dot(n, v) < 0. && K > .5 && K < 3.5) n = -n; float wet = 1., gloss = .5;
${COAT}
  vec3 c = alb * light(n, open); vec3 h = normalize(SUN + v); float f = .03 + .97 * pow(1. - max(dot(n, v), 0.), 5.), sp = pow(max(dot(n, h), 0.), 90.) * 2.6 + pow(max(dot(n, h), 0.), 18.) * .22; vec3 r = reflect(-v, n), env = mix(vec3(.34, .30, .44), vec3(.17, .25, .60), smoothstep(-.05, .8, r.z)); if (r.z < 0.) env = mix(env, vec3(.02, .035, .06), smoothstep(0., -.25, r.z));
  c += (env * (.02 + .20 * f) * step(0., up) + sunC * sp * .30 * open * step(0., dot(n, SUN))) * (K > 3.5 ? .5 : 1.); if (up < 0.) { float dp = -up; c = mix(vec3(.006, .020, .030), c * vec3(.42, .72, .80), exp(-dp * 8.5)); } else c += vec3(.20, .19, .26) * exp(-up * 55.) * .28;
  c *= .985 + .03 * hash(gl_FragCoord.xy); o = vec4(scr(c), 1.); }`];
const BITS = [HEAD + `in vec3 p; in vec3 nn; in vec3 col; uniform mat4 M; uniform float turned; out vec3 W, N, C; void main(){ W = p; N = nn; C = col; vec3 w = p; if (turned > .5) w.z = 2. * SEA - w.z; gl_Position = M * vec4(w, 1.); }`,
HEAD + LIGHT + `in vec3 W, N, C; uniform float turned; out vec4 o; void main(){ float up = W.z - SEA; if (turned > .5 ? up < 0. : open_(gl_FragCoord.xy) < .5) discard; float top = step(.6, N.z), g = noise(W.xy * 9.) * .6 + noise(W.xy * 23.) * .4; vec3 c = C * light(normalize(N + top * vec3(noise(W.xy * 6.) - .5, noise(W.yx * 6. + 9.) - .5, 0.) * 1.1), 1.) * mix(1., .82 + .30 * g, top); if (up < 0.) c = mix(vec3(.01, .05, .07), c * vec3(.35, .8, .9), exp(up * 6.)); o = vec4(scr(c), 1.); }`];
const SHEET = [HEAD + `in vec2 p; uniform mat4 M; out vec3 W; void main(){ W = vec3(p, SEA); gl_Position = M * vec4(W, 1.); }`,
HEAD + `in vec3 W; uniform sampler2D far, rip, herd; uniform mat3 V; uniform float F, t, deep, down; out vec4 o;
vec2 toPic(vec3 d){ vec3 c = V * d; return vec2(600. + F * c.x / c.z, 900. - F * c.y / c.z); }
float wind(vec2 p){ return noise(p * vec2(.9, 1.7) + vec2(t * .30, t * .4)) + .42 * noise(p * vec2(2.1, 3.6) - vec2(t * .5, -t * .8)); }
void main(){ vec2 px = pic(gl_FragCoord.xy); vec3 m = texture(mask, (px - vec2(0., 900.)) / vec2(1200., 220.)).rgb; float a = smoothstep(.25, .75, m.r); if (a < .01) discard;
  vec3 v = normalize(W - EYE); float dist = length(W - EYE); vec3 deepC = vec3(.0075, .021, .032); if (deep > .5) { o = vec4(scr(deepC) * a, a); return; }
  float calm = .40 + .60 * smoothstep(.3, .7, noise(W.xy * vec2(.16, .30) + t * .03)), fade = 1. - smoothstep(24., 44., dist) * .6; vec2 e = vec2(.05, 0.); float w0 = wind(W.xy); vec2 s = vec2(wind(W.xy + e.xy) - w0, wind(W.xy + e.yx) - w0) / .05 * .0062 * calm * fade; vec2 q = texture(rip, (W.xy - vec2(${WIDE.x}., ${WIDE.y}.)) / vec2(${WIDE.w}., ${WIDE.h}.)).xy; s += q * fade;
  vec3 n = normalize(vec3(-s, 1.)), r = reflect(v, n), r0 = vec3(v.xy, -v.z); r.z = max(r.z, .004); vec2 P = toPic(r), P0 = toPic(r0), flat_ = vec2(P.x, 2. * ${'HOR'} - P.y);
  vec3 base = texture(mask, vec2(clamp(P.x, 0., 1199.) / 1200., .5)).rgb; float B = 900. + base.g * 255., Hw = base.b * 63.75, over = flat_.y - B; vec3 c = lin(textureLod(far, vec2(clamp(P.x, 2., 1198.), clamp(P.y, 40., 780.)) / vec2(1200., 1800.), 2.2).rgb); vec3 ice = lin(textureLod(far, vec2(clamp(P.x, 2., 1198.), B - clamp(over, 1., Hw)) / vec2(1200., 1800.), 1.).rgb); c = mix(ice, c, smoothstep(Hw - 2., Hw + 3., over));
  vec2 d = clamp((P - P0) * .30, -26., 26.); vec2 hp = (px + d - BOX.xy) / BOX.zw; vec4 w = texture(herd, vec2(hp.x, 1. - hp.y)); c = mix(c, lin(w.rgb / max(w.a, .01)), w.a);
  float cs = max(dot(-v, n), 0.), f = .02 + .98 * pow(1. - cs, 5.); f = clamp(f * 1.12, 0., .86); vec3 h = normalize(SUN - v); float sp = pow(max(dot(n, h), 0.), 260.); c = c * .92 + vec3(1.5, .8, .45) * smoothstep(.10, .30, length(q)) * .10 + vec3(.5, .42, .5) * smoothstep(.05, .22, length(q)) * .16; o = vec4(scr(c) * f, f) * a; }`];
const MIST = [HEAD + `in vec4 p; in vec4 c; uniform mat4 M; uniform float unit; out vec4 C; out vec2 Z; void main(){ gl_Position = M * vec4(p.xyz, 1.); gl_PointSize = max(1.5, p.w * unit / gl_Position.w); C = c; Z = p.xy * 7. + p.w * 3.; }`,
HEAD + `in vec4 C; in vec2 Z; out vec4 o; void main(){ vec2 q = gl_PointCoord * 2. - 1.; float r = dot(q, q); if (r > 1.) discard; float a = C.a * (C.a > .7 ? 1. : pow(1. - r, 1.3) * smoothstep(.12, .85, noise(q * 2.2 + Z) * .7 + noise(q * 5. - Z) * .4)); o = vec4(C.rgb * a, a); }`];
export const NOISE = HEAD.slice(HEAD.indexOf('float hash'), HEAD.indexOf('uniform sampler2D mask')) + HEAD.slice(HEAD.indexOf('float noise'));
const HAD = new Map(); export const bring = (url, kind) => { if (!HAD.has(url)) HAD.set(url, fetched(url, kind).catch(e => { HAD.delete(url); throw e; })); return HAD.get(url); }; const fetched = async (url, kind) => { if (kind === 'bin') { const r = await fetch(url); if (!r.ok) throw new Error(url); return r.arrayBuffer(); } return pictureOf(url); };
const pictureOf = async url => { try { const r = await fetch(url); if (r.ok) return await createImageBitmap(await r.blob()); } catch {  } const i = new Image(); i.src = url; await i.decode(); return i; };
export const warmHerd = dir => Promise.all([bring(dir + 'whale.bin', 'bin'), bring(dir + 'skin.webp'), bring(dir + 'water.webp'), bring(dir + 'far.webp')]).then(() => true, () => false);

const OPEN = new Set();
resting(() => { const L = [...OPEN].map(h => { h.lost = true; return h.g; }); OPEN.clear(); return L; });
const MET = 4.6;
const placed = c => Object.assign(c.style, { position: 'absolute', pointerEvents: 'none', left: 0, width: '100%', top: BOX.y / PIC[1] * 100 + '%', height: BOX.h / PIC[1] * 100 + '%', transformOrigin: `50% ${((0.46 * PIC[1] - BOX.y) / BOX.h * 100).toFixed(2)}%` });
const ground = far => { const c = sheet(BOX.w, BOX.h), g = c.getContext('2d'), s = far.width / PIC[0]; g.drawImage(far, BOX.x * s, BOX.y * s, BOX.w * s, BOX.h * s, 0, 0, BOX.w, BOX.h); g.globalCompositeOperation = 'destination-in'; const l = g.createLinearGradient(0, 0, 0, BOX.h); for (const [a, k] of [[0, 0], [0.16, 1], [0.95, 1], [1, 0]]) l.addColorStop(a, `rgba(0,0,0,${k})`); g.fillStyle = l; g.fillRect(0, 0, BOX.w, BOX.h); return c; };
const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export class Herd {
  constructor(dir, { rnd = Math.random, quiet = false } = {}) { this.c = document.createElement('canvas'); this.c.className = 'fv-herd'; placed(this.c); this.o = document.createElement('canvas'); this.quiet = quiet; this.rnd = rnd; this.t = 0; this.mist = []; this.ready = dir ? this.open(dir).catch(e => { this.why = String(e && e.message || e); return false; }) : null; }
  async open(dir) {
    const g = this.g = this.o.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, powerPreference: 'high-performance' }); this.k = this.c.getContext('2d'); if (!g || !this.k) { this.why = 'no webgl2'; return false; } OPEN.add(this); const [bin, skin, mask, far] = await Promise.all([bring(dir + 'whale.bin', 'bin'), bring(dir + 'skin.webp'), bring(dir + 'water.webp'), bring(dir + 'far.webp')]); this.under = ground(far);
    this.o.addEventListener('webglcontextlost', e => { e.preventDefault(); if (this.lost) return; this.lost = true; this.c.style.opacity = 0; this.gone?.(); });
    const prog = ([a, b]) => { const p = g.createProgram(); for (const [k, s] of [[g.VERTEX_SHADER, a], [g.FRAGMENT_SHADER, b]]) { const q = g.createShader(k); g.shaderSource(q, s.replaceAll('HOR', horizon().toFixed(2))); g.compileShader(q); if (!g.getShaderParameter(q, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(q)); g.attachShader(p, q); } g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) { const n = g.getActiveUniform(p, i).name; u[n.replace('[0]', '')] = g.getUniformLocation(p, n); } return { p, u, a: n => g.getAttribLocation(p, n) }; };
    this.W = prog(WHALE); this.S = prog(SHEET); this.B = prog(BITS); this.M = prog(MIST);
    const n = new DataView(bin).getUint32(0, true), m = new DataView(bin).getUint32(4, true), buf = (kind, data, use = g.STATIC_DRAW) => { const b = g.createBuffer(); g.bindBuffer(kind, b); g.bufferData(kind, data, use); return b; }; this.n = m;
    const vao = f => { const v = g.createVertexArray(); g.bindVertexArray(v); f(); g.bindVertexArray(null); return v; }, at = (P, name, size, type, norm, stride, off) => { const l = P.a(name); if (l < 0) return; g.enableVertexAttribArray(l); g.vertexAttribPointer(l, size, type, norm, stride, off); };
    this.body = vao(() => { buf(g.ARRAY_BUFFER, new Uint8Array(bin, 8, n * 16)); at(this.W, 'p', 3, g.SHORT, false, 16, 0); at(this.W, 'k', 1, g.SHORT, false, 16, 6); at(this.W, 'nn', 3, g.BYTE, true, 16, 8); at(this.W, 'uv', 2, g.UNSIGNED_SHORT, true, 16, 12); buf(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(bin.slice(8 + n * 16))); });
    this.sheet = vao(() => { buf(g.ARRAY_BUFFER, new Float32Array([-60, 4, 60, 4, -60, 90, 60, 90])); at(this.S, 'p', 2, g.FLOAT, false, 8, 0); });
    this.bits = floes(this.rnd); this.bitsV = vao(() => { this.bitsB = buf(g.ARRAY_BUFFER, new Float32Array(1), g.DYNAMIC_DRAW); at(this.B, 'p', 3, g.FLOAT, false, 36, 0); at(this.B, 'nn', 3, g.FLOAT, false, 36, 12); at(this.B, 'col', 3, g.FLOAT, false, 36, 24); });
    this.mistV = vao(() => { this.mistB = buf(g.ARRAY_BUFFER, new Float32Array(1), g.DYNAMIC_DRAW); at(this.M, 'p', 4, g.FLOAT, false, 32, 0); at(this.M, 'c', 4, g.FLOAT, false, 32, 16); });
    const tex = (im, mip, exact) => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL, g.NONE); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, im); if (mip) g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mip ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); return t; };
    this.far = tex(far, true); this.skin = tex(skin, true); this.mask = tex(mask); this.rip = g.createTexture(); g.bindTexture(g.TEXTURE_2D, this.rip); g.texStorage2D(g.TEXTURE_2D, 1, g.RG16F, WIDE.nx, WIDE.ny); for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, k, g.LINEAR); for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE);
    this.herd = g.createTexture(); this.fb = g.createFramebuffer(); this.fd = g.createRenderbuffer(); this.pod = new Pod(this.rnd); this.water = new Water(); this.look = eye(); for (let i = 0; i < 60 * MET; i++) this.step(1 / 60); return true;
  }
  step(dt) {
    this.t += dt; this.pod.step(dt); for (const w of this.pod.all) { if (w.puff) { w.puff = 0; this.puffs(w); } this.drips(w, dt); }
    for (const b of this.bits) b.step(dt, this.water, this.pod.all, this.t); this.water.feel(this.pod.all, this.bits); this.water.step(dt); for (const m of this.mist) { const d = exp(-m.drag * dt); m.vx = (m.vx - 0.22) * d + 0.22; m.vy *= d; m.vz = m.vz * d - m.g * dt; m.x += m.vx * dt; m.y += m.vy * dt; m.z += m.vz * dt; m.t += dt; } this.mist = this.mist.filter(m => m.t < m.life && (m.puff || m.z > 0));
  }
  puffs(w) {
    const r = this.rnd, i = 3, k = w.k, X = w.P[i * 3] + w.U[i * 3] * 0.36 * k, Y = w.P[i * 3 + 1] + w.U[i * 3 + 1] * 0.36 * k, Z = max(0.02, w.P[i * 3 + 2] + w.U[i * 3 + 2] * 0.36 * k), u = [w.U[i * 3], w.U[i * 3 + 1], w.U[i * 3 + 2]];
    for (let j = 0; j < 60 * k; j++) { const a = r() * 6.28, s = 0.85 * sqrt(r()), v = (1.5 + 2.9 * r()) * sqrt(k); this.mist.push({ puff: 1, x: X, y: Y, z: Z, vx: u[0] * v + s * cos(a) + w.T[0] * w.v, vy: u[1] * v + s * sin(a) + w.T[1] * w.v, vz: u[2] * v, t: -0.28 * r() * r(), life: 1.3 + 1.7 * r(), r: (0.04 + 0.08 * r()) * k, grow: (0.12 + 0.36 * r()) * k, a: 0.16 + 0.12 * r(), g: 0.12, drag: 2.3 }); }
    for (let j = 0; j < 26 * k; j++) { const a = r() * 6.28, s = 0.7 * r(); this.mist.push({ x: X, y: Y, z: Z, vx: s * cos(a), vy: s * sin(a), vz: 1 + 2.2 * r(), t: 0, life: 1.1, r: 0.006 + 0.008 * r(), a: 0.8, g: 7, drag: 0.4 }); }
    const x = (this.look.at([w.x, w.y, SEA])[0] - 600) / 600; if (!this.quiet) try { play('blow', { gain: 0.34 * k * clamp(17 / (w.y + 5), 0.4, 1), rate: 1.28 - 0.30 * k + 0.05 * r(), pan: clamp(x * 0.6, -0.6, 0.6) }); } catch {  }
  }
  drips(w, dt) { const r = this.rnd; for (const i of [0, 2, 5, NODES - 2, NODES - 1]) { const z = w.P[i * 3 + 2], was = (w.was || (w.was = {}))[i] ?? z, up = (z - was) / max(dt, 1e-3); w.was[i] = z; if (z < 0.05 || z > 1.4) continue; const n = (up > 0.15 ? 26 * up : 1.6) * dt * w.k; if (r() < n) this.mist.push({ x: w.P[i * 3] + (r() - 0.5) * 0.4 * w.k, y: w.P[i * 3 + 1] - 0.2, z: max(0.03, z - 0.25 * w.k), vx: 0.2 * (r() - 0.5), vy: -0.1, vz: 0.1, t: 0, life: 1, r: 0.008 + 0.009 * r(), a: 0.75, g: 7, drag: 0.2 }); } }
  size(k) { const w = min(2400, max(600, Math.round(k * BOX.w))), h = Math.round(w * BOX.h / BOX.w); if (this.c.width === w && this.c.height === h) return; const g = this.g; this.c.width = this.o.width = w; this.c.height = this.o.height = h; const a = this.hw = Math.round(w / 2), b = this.hh = Math.round(h / 2); g.bindTexture(g.TEXTURE_2D, this.herd); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, a, b, 0, g.RGBA, g.UNSIGNED_BYTE, null); for (const [n, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, n, v); g.bindRenderbuffer(g.RENDERBUFFER, this.fd); g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT16, a, b); g.bindFramebuffer(g.FRAMEBUFFER, this.fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, this.herd, 0); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, this.fd); g.bindFramebuffer(g.FRAMEBUFFER, null); }
  draw() {
    if (this.lost) return; const g = this.g, M = this.look.M, bind = (i, t) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); }; bind(3, this.rip); g.pixelStorei(g.UNPACK_ALIGNMENT, 4); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, WIDE.nx, WIDE.ny, g.RG, g.FLOAT, this.water.s);
    const B = floesNow(this.bits); g.bindBuffer(g.ARRAY_BUFFER, this.bitsB); g.bufferData(g.ARRAY_BUFFER, B, g.DYNAMIC_DRAW); g.disable(g.CULL_FACE); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
    const herd = turned => {
      g.useProgram(this.W.p); const u = this.W.u; g.bindVertexArray(this.body); g.uniformMatrix4fv(u.M, false, M); g.uniform1f(u.turned, turned); g.uniform1i(u.skin, 0); bind(0, this.skin); bind(1, this.mask); g.uniform1i(u.mask, 1); g.uniform2f(u.dots, this.c.width, this.c.height);
      for (const w of this.pod.all) { let top = -9; for (let i = 0; i < NODES; i++) top = max(top, w.P[i * 3 + 2]); if (max(top, w.tusk ? w.tip()[2] - 0.4 : -9) < -1.0) continue; g.uniform3fv(u.P, w.P); g.uniform3fv(u.T, w.T); g.uniform3fv(u.U, w.U); for (const [n, v] of [['size', w.k], ['tusk', w.tusk], ['flap', w.flap], ['white', w.white], ['grey', w.grey], ['flip', w.flip], ['open', 1]]) g.uniform1f(u[n], v); g.drawElements(g.TRIANGLES, this.n, g.UNSIGNED_SHORT, 0); }
      g.useProgram(this.B.p); g.bindVertexArray(this.bitsV); g.uniformMatrix4fv(this.B.u.M, false, M); g.uniform1f(this.B.u.turned, turned); g.uniform1i(this.B.u.mask, 1); g.uniform2f(this.B.u.dots, this.c.width, this.c.height); g.drawArrays(g.TRIANGLES, 0, B.length / 9);
    };
    g.bindFramebuffer(g.FRAMEBUFFER, this.fb); g.viewport(0, 0, this.hw, this.hh); g.clearColor(0, 0, 0, 0); g.enable(g.DEPTH_TEST); g.depthMask(true); g.disable(g.BLEND); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); herd(1); g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, this.c.width, this.c.height); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    const sheet = deep => { g.useProgram(this.S.p); const u = this.S.u; g.bindVertexArray(this.sheet); bind(0, this.far); bind(1, this.mask); bind(2, this.herd); bind(3, this.rip); g.uniform1i(u.far, 0); g.uniform1i(u.mask, 1); g.uniform1i(u.herd, 2); g.uniform1i(u.rip, 3); g.uniformMatrix4fv(u.M, false, M); g.uniformMatrix3fv(u.V, false, this.look.V); g.uniform1f(u.F, this.look.f); g.uniform1f(u.t, this.t); g.uniform1f(u.deep, deep); g.uniform2f(u.dots, this.c.width, this.c.height); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); };
    g.enable(g.BLEND); g.depthMask(false); g.disable(g.DEPTH_TEST); sheet(1); g.disable(g.BLEND); g.enable(g.DEPTH_TEST); g.depthMask(true); herd(0); g.enable(g.BLEND); g.depthMask(false); sheet(0);
    if (this.mist.length) { const A = new Float32Array(this.mist.length * 8); let n = 0; for (const m of [...this.mist].sort((a, b) => b.y - a.y)) { if (m.t < 0) continue; const p = m.t / m.life, r = m.puff ? m.r + m.grow * (1 - exp(-2.2 * m.t)) : m.r, a = m.puff ? m.a * ss(0, 0.05, p) * (1 - p) ** 1.5 : m.a, lit = m.puff ? clamp(0.75 + 0.25 * m.z, 0.7, 1) : 0.95; A.set([m.x, m.y, m.z + SEA, 2 * r, 1.0 * lit, 0.90 * lit, 0.88 * lit, m.puff ? min(0.6, a) : a], n++ * 8); } g.useProgram(this.M.p); g.bindVertexArray(this.mistV); g.bindBuffer(g.ARRAY_BUFFER, this.mistB); g.bufferData(g.ARRAY_BUFFER, A, g.DYNAMIC_DRAW); g.uniformMatrix4fv(this.M.u.M, false, M); g.uniform1f(this.M.u.unit, this.look.f * this.c.width / BOX.w); g.drawArrays(g.POINTS, 0, n); }
    g.bindVertexArray(null); g.depthMask(true);
    const k = this.k, W = this.c.width, H = this.c.height; k.clearRect(0, 0, W, H); k.drawImage(this.under, 0, 0, W, H); k.drawImage(this.o, 0, 0);
  }
  drawn() { const c = sheet(60, 20), g = c.getContext('2d', { willReadFrequently: true }); this.draw(); g.drawImage(this.o, 0, 0, 60, 20); const p = g.getImageData(0, 0, 60, 20).data; let n = 0; for (let i = 3; i < p.length; i += 4) if (p[i] > 100) n++; return n / 1200 > 0.12; }
  close() { this.lost = true; OPEN.delete(this); const g = this.g, e = g && g.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); }
}
export function eye() {
  const F = [0, 1, 2].map(i => LOOK[i] - EYE[i]), l = hypot(...F), z = F.map(v => v / l), x = [z[1], -z[0], 0].map(v => v / hypot(z[0], z[1])), y = [x[1] * z[2] - x[2] * z[1], x[2] * z[0] - x[0] * z[2], x[0] * z[1] - x[1] * z[0]], f = PIC[1] / 2 / tan(FOV * DEG / 2), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const sx = 2 * f / BOX.w, sy = 2 * f / BOX.h, ox = 2 * (PIC[0] / 2 - BOX.x) / BOX.w - 1, oy = 1 - 2 * (PIC[1] / 2 - BOX.y) / BOX.h, n = 4, m = 90, A = (m + n) / (m - n), Bz = -2 * m * n / (m - n), R = [[...x.map((v, i) => v * sx + z[i] * ox)], [...y.map((v, i) => v * sy + z[i] * oy)], z.map(v => v * A), z], T = [...R.slice(0, 2).map(r => -dot(r, EYE)), -dot(R[2], EYE) + Bz, -dot(z, EYE)];
  return { f, M: new Float32Array([0, 1, 2].flatMap(c => R.map(r => r[c])).concat(T)), V: new Float32Array([0, 1, 2].flatMap(c => [x[c], y[c], z[c]])), at: p => { const d = p.map((v, i) => v - EYE[i]), w = dot(d, z); return [PIC[0] / 2 + f * dot(d, x) / w, PIC[1] / 2 - f * dot(d, y) / w, w]; } };
}
export const horizon = () => { const f = PIC[1] / 2 / tan(FOV * DEG / 2); return PIC[1] / 2 - f * (EYE[2] - LOOK[2]) / (LOOK[1] - EYE[1]); };

class Floe {
  constructor(x, y, r, rnd) { const n = 9 + floor(5 * rnd()); Object.assign(this, { x, y, r, z: 0, vx: 0, vy: 0, a: rnd() * 6, w: (rnd() - 0.5) * 0.02, tx: 0, ty: 0, n, h: min(0.022 + 0.035 * r, 0.32 * r), t: rnd() * 9 }); this.o = Array.from({ length: n }, (_, i) => { const e = (i + 0.7 * rnd()) / n * 2 * PI, k = r * (0.66 + 0.44 * rnd()), l = 0.62 + 0.3 * sin(r * 40); return [cos(e) * k, sin(e) * k * l]; }); this.lump = (rnd() - 0.5) * r * 0.6; }
  step(dt, water, herd) { const e = 0.35; this.z = near(this.z, water.high(this.x, this.y), 6, dt); this.tx = near(this.tx, (water.high(this.x + e, this.y) - water.high(this.x - e, this.y)) / (2 * e), 5, dt); this.ty = near(this.ty, (water.high(this.x, this.y + e) - water.high(this.x, this.y - e)) / (2 * e), 5, dt); for (const w of herd) for (const i of [0, 4, 9, 15]) { const dx = this.x - w.P[i * 3], dy = this.y - w.P[i * 3 + 1], d = hypot(dx, dy) || 1, k = 0.62 * w.k + this.r; if (w.P[i * 3 + 2] > -0.8 && d < k) { this.vx += dx / d * (k - d) * 3 * dt; this.vy += dy / d * (k - d) * 3 * dt; this.w += 0.05 * dt; } } const [x, y] = inside(this.x, this.y, this.r + 0.4); this.vx += ((x - this.x) * 0.5 + 0.004) * dt; this.vy += (y - this.y) * 0.5 * dt; const q = exp(-0.35 * dt); this.vx *= q; this.vy *= q; this.x += this.vx * dt; this.y += this.vy * dt; this.a += this.w * dt; }
}
function floes(rnd) { const L = []; for (let i = 0; i < 24; i++) { const r = i < 5 ? 0.45 + 0.5 * rnd() : 0.06 + 0.22 * rnd() ** 2; let x, y; for (let k = 0; k < 9; k++) { x = lerp(-9, 9, rnd()); y = rnd() < 0.65 ? LEAD.far(x) - 1 - r - 5 * rnd() ** 2 : lerp(12, 22, rnd()); if (!L.some(f => hypot(f.x - x, f.y - y) < f.r + r + 0.3)) break; } L.push(new Floe(x, y, r, rnd)); } return L; }
function floesNow(L) {
  const O = [], add = (p, n, c) => O.push(...p, ...n, ...c), WHITE = [0.86, 0.88, 0.93], SIDE = [0.42, 0.68, 0.78];
  for (const f of L) { const c = cos(f.a), s = sin(f.a), P = f.o.map(([x, y]) => [f.x + x * c - y * s, f.y + x * s + y * c]), up = (x, y, h) => SEA + f.z + h + clamp(f.tx * (x - f.x) + f.ty * (y - f.y), -0.06, 0.06), mid = [f.x + f.lump, f.y, up(f.x, f.y, f.h * 1.25)];
    P.forEach((a, i) => { const b = P[(i + 1) % f.n], A = [...a, up(...a, f.h)], B = [...b, up(...b, f.h)], q = [...a, up(...a, -0.5 * f.h - 0.01)], r = [...b, up(...b, -0.5 * f.h - 0.01)], l = hypot(b[1] - a[1], a[0] - b[0]) || 1, n = [(b[1] - a[1]) / l, (a[0] - b[0]) / l, 0.15], t = [0, 0, 1]; add(A, n, SIDE); add(q, n, SIDE); add(r, n, SIDE); add(A, n, SIDE); add(r, n, SIDE); add(B, n, SIDE); add(mid, [0, 0, 1], WHITE); add(A, t, WHITE); add(B, t, WHITE); }); }
  return new Float32Array(O);
}
