
import { Rig, rgb, mixc, canDraw } from './slalomrig.js';
import { keep } from './slalompalette.js';

export const BODY = { tilt: 0.42, build: 1.14, lean: 1 };
export const bodyOn = () => canDraw();

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, q) => a + (b - a) * q;
export const ease = q => (q <= 0 ? 0 : q >= 1 ? 1 : q * q * (3 - 2 * q));
export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const mixv = (a, b, q) => [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, a[2] + (b[2] - a[2]) * q];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = a => { const n = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };
export const turn = (v, a) => { const c = Math.cos(a), s = Math.sin(a); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2] || 0]; };
export const qm = (a, b) => [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2], a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
export const qaxis = (x, y, z, a) => { const s = Math.sin(a / 2); return [Math.cos(a / 2), x * s, y * s, z * s]; };
export const qrot = (q, v) => { const [w, x, y, z] = q, t = [2 * (y * v[2] - z * v[1]), 2 * (z * v[0] - x * v[2]), 2 * (x * v[1] - y * v[0])]; return [v[0] + w * t[0] + y * t[2] - z * t[1], v[1] + w * t[1] + z * t[0] - x * t[2], v[2] + w * t[2] + x * t[1] - y * t[0]]; };
export const qmix = (a, b, k) => { const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1, q = a.map((v, i) => v * (1 - k) + s * b[i] * k), n = Math.hypot(...q) || 1; return q.map(v => v / n); };
export const face = (yaw = 0, lean = 0, pitch = 0, twist = 0) => { let q = qaxis(0, 0, 1, yaw); if (lean) q = qm(q, qaxis(0, 1, 0, lean)); if (pitch) q = qm(q, qaxis(1, 0, 0, -pitch)); if (twist) q = qm(q, qaxis(0, 0, 1, twist)); return q; };
export const facing = (f, u) => {
  u = unit(u); f = unit(add(f, u, -dot(f, u))); const s = cross(f, u);
  const m00 = s[0], m10 = s[1], m20 = s[2], m01 = f[0], m11 = f[1], m21 = f[2], m02 = u[0], m12 = u[1], m22 = u[2], tr = m00 + m11 + m22;
  let q;
  if (tr > 0) { const k = Math.sqrt(tr + 1) * 2; q = [k / 4, (m21 - m12) / k, (m02 - m20) / k, (m10 - m01) / k]; }
  else if (m00 > m11 && m00 > m22) { const k = Math.sqrt(1 + m00 - m11 - m22) * 2; q = [(m21 - m12) / k, k / 4, (m01 + m10) / k, (m02 + m20) / k]; }
  else if (m11 > m22) { const k = Math.sqrt(1 + m11 - m00 - m22) * 2; q = [(m02 - m20) / k, (m01 + m10) / k, k / 4, (m12 + m21) / k]; }
  else { const k = Math.sqrt(1 + m22 - m00 - m11) * 2; q = [(m10 - m01) / k, (m02 + m20) / k, (m12 + m21) / k, k / 4]; }
  return q;
};
const axes = q => [qrot(q, [1, 0, 0]), qrot(q, [0, 1, 0]), qrot(q, [0, 0, 1])];

export const pose = o => ({ p: [0, 0, 3.6], q: face(), chest: [0, 0, 0], head: [0, 0, 0], hand: [[-2, 1.9, 3.6], [2, 1.9, 3.6]], foot: [[-0.85, 0, 0], [0.85, 0, 0]], ski: [face(), face()], on: [1, 1], held: [1, 1],
  tip: [[-3.1, -2.6, 0.2], [3.1, -2.6, 0.2]], arc: [0, 0], elbow: [1, -0.5, -0.5], ...o });
export function mix(A, B, k) {
  if (k <= 0) return A; if (k >= 1) return B;
  const two = (a, b, f) => [f(a[0], b[0], k), f(a[1], b[1], k)];
  return { p: mixv(A.p, B.p, k), q: qmix(A.q, B.q, k), chest: mixv(A.chest, B.chest, k), head: mixv(A.head, B.head, k), hand: two(A.hand, B.hand, mixv), foot: two(A.foot, B.foot, mixv), ski: two(A.ski, B.ski, qmix),
    on: two(A.on, B.on, lerp), held: two(A.held, B.held, lerp), tip: two(A.tip, B.tip, mixv), arc: two(A.arc, B.arc, lerp), elbow: mixv(A.elbow, B.elbow, k) };
}

const HERS = { torso: 2.42, hip: 0.44, shoulder: 0.84, thigh: 2.15, shin: 1.88, upper: 1.46, fore: 1.26, ankle: 0.55, head: 0.79, neck: [0.38, 0.5], leg: [0.48, 0.38, 0.36], arm: [0.4, 0.32, 0.27],
  wide: [0.73, 0.66, 0.71, 0.82, 0.8], deep: [0.6, 0.53, 0.56, 0.6, 0.54], high: [0.5, 0.47, 0.47, 0.47, 0.42], collar: [0.44, 0.38], elbow: 0.75 };
const THEIRS = { torso: 2.35, hip: 0.5, shoulder: 0.9, thigh: 2.0, shin: 1.75, upper: 1.4, fore: 1.2, ankle: 0.55, head: 0.86, neck: [0.34, 0.56], leg: [0.55, 0.43, 0.4], arm: [0.46, 0.37, 0.3],
  wide: [0.86, 0.8, 0.84, 0.94, 0.9], deep: [0.68, 0.62, 0.64, 0.68, 0.62], high: [0.5, 0.46, 0.46, 0.46, 0.42], collar: [0.5, 0.43], elbow: 1 };
const LEG = (HERS.thigh + HERS.shin) / (THEIRS.thigh + THEIRS.shin);
export function stood(P) {
  const m = mixv(P.foot[0], P.foot[1], 0.5), up = P.p[2] - Math.min(P.foot[0][2], P.foot[1][2]), w = ease((up - 1.1) / 1.7), k = LEG - 1;
  const d = mul(sub(P.p, m), k * w), h = v => add(v, d, ease((v[2] - 0.5) / 1.6)), f = v => { const e = sub(v, P.p); return [v[0] + e[0] * k * (1 - w), v[1] + e[1] * k * (1 - w), v[2]]; };
  return { ...P, p: add(P.p, d), hand: P.hand.map(h), foot: P.foot.map(f) };
}
export function somersault(P, r) {
  P = stood(P);
  const at = v => add(P.p, qrot(r, sub(v, P.p))), two = (a, f) => [f(a[0]), f(a[1])];
  return { ...P, q: qm(r, P.q), hand: two(P.hand, at), foot: two(P.foot, at), ski: two(P.ski, q => qm(r, q)), tip: two(P.tip, at), free: true };
}
const POLE = 5;
const SKI = { tail: -3.45, tip: 4.3 };

export function joint(a, c, l1, l2, way) {
  const d = sub(c, a), n = Math.hypot(...d) || 1e-6, u = mul(d, 1 / n);
  if (n >= l1 + l2 - 1e-3) return add(a, u, n * l1 / (l1 + l2));
  const m = Math.max(n, Math.abs(l1 - l2) + 0.05), x = (l1 * l1 - l2 * l2 + m * m) / (2 * m), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  return add(add(a, u, x * n / m), unit(add(way, u, -dot(way, u))), h);
}

let INKS = null;
const OTHERS = new Map();
export const wears = (jacket, o) => OTHERS.set(jacket, o);
const dark = (c, k) => mixc(c, 0x15131f, k), pale = (c, k) => mixc(c, 0xfff4e6, k);
export function inks(jacket = '#5e3557', helmet = '#c9a55b') {
  if (INKS && INKS.key === jacket + helmet) return INKS;
  const own = OTHERS.get(jacket), j = own ? rgb(jacket) : mixc(rgb(jacket), 0x8a3f74, 0.42), h = rgb(helmet);
  return (INKS = { key: jacket + helmet, j, jd: dark(j, 0.34), jl: pale(j, 0.16), cream: 0xf1e8d6, h, hd: dark(h, 0.42), hs: 0x4a3a22, hp: pale(h, 0.34), top: helmet === '#c9a55b' ? 0xfaf1de : pale(h, 0.34), edge: helmet === '#c9a55b' ? 0xb9402f : dark(h, 0.42), brass: pale(h, 0.12),
    pants: 0x55607f, pl: 0x6d7897, pd: 0x3d4660, boot: 0x363a44, bl: 0x8e97a5, glove: 0x34313b, gl: 0x5b5663, skin: 0xe0ab88, cheek: 0xe08f7c, lip: 0xb8665a, hair: 0x6b442b, hl: 0x8a5b38, hd2: 0x4a2f1f,
    ski: 0x2c3342, skil: 0x46506a, base: 0xc9543f, pole: 0x6f7986, band: 0x6f9a86, frame: 0x262b3a, ...own });
}
const lens = x => { const q = clamp((x + 1) / 2, 0, 1); return q < 0.5 ? mixc(0xf6b34b, 0xd9585a, q * 2) : mixc(0xd9585a, 0x6a479c, q * 2 - 1); };

const rig = new Rig();
let last = null;
export const lastRig = () => last;

export function shape(P, o = {}) {
  const K = inks(o.jacket, o.helmet), B = BODY.build, r = v => v * B, R = rig, LONG = OTHERS.has(o.jacket) ? THEIRS : HERS, [l0, l1, l2] = LONG.leg, [a0, a1, a2] = LONG.arm;
  if (LONG === HERS && !P.free) P = stood(P);
  R.set(BODY.tilt); last = R;
  const [ps, pf, pu] = axes(P.q), cq = qm(P.q, face(P.chest[0], P.chest[1], P.chest[2])), [cs, cf, cu] = axes(cq), hq = qm(cq, face(P.head[0], P.head[1], P.head[2])), [hs, hf, hu] = axes(hq);
  const boots = [0, 1].map(i => {
    const [ss, sf, sn] = axes(P.ski[i]), wide = 0.36, roll = Math.abs(ss[2]);
    const c = P.free ? add(P.foot[i], sn, 0.1) : add(P.foot[i], [0, 0, 1], P.on[i] * roll * wide * 0.8 + 0.1), ankle = add(c, sn, r(LONG.ankle));
    return { c, ss, sf, sn, ankle };
  });
  boots.forEach((b, i) => {
    if (P.on[i] > 0.5) ski(R, K, b.c, P.ski[i], P.arc[i], P.free);
    const sd = i ? 1 : -1, hip = add(add(P.p, ps, sd * r(LONG.hip)), pu, r(-0.1));
    const way = add(add(mul(pf, 1), b.sf, 0.45), ps, sd * 0.16), knee = joint(hip, b.ankle, r(LONG.thigh), r(LONG.shin), way);
    const side = mul(ps, sd);
    R.limb(hip, knee, r(l0), r(l1), (t, q) => (q > 0.86 ? K.pl : t > 0.9 ? K.pd : K.pants), { ref: side });
    const top = add(b.ankle, unit(sub(knee, b.ankle)), r(0.62));
    R.limb(knee, top, r(l1 + 0.01), r(l2), (t, q) => (t < 0.16 ? K.pd : q > 0.86 ? K.pl : K.pants), { ref: side });
    R.limb(top, b.ankle, r(0.39), r(0.4), t => (t > 0.2 && t < 0.36) || (t > 0.62 && t < 0.78) ? K.bl : K.boot, { gloss: 0.3 });
    const low = P.free ? 0.14 : 0;
    R.limb(add(add(b.ankle, b.sn, r(-0.2 + low)), b.sf, r(-0.34)), add(add(b.ankle, b.sn, r(-0.26 + low)), b.sf, r(0.62)), r(0.37), r(0.33), t => (t > 0.42 && t < 0.56 ? K.bl : K.boot), { gloss: 0.3 });
  });
  const mid = add(P.p, pu, r(LONG.torso * 0.46)), neck = add(mid, cu, r(LONG.torso * 0.54));
  const at = t => { const u = 1 - t; return [0, 1, 2].map(i => u * u * (P.p[i] - pu[i] * r(0.12)) + 2 * u * t * mid[i] + t * t * neck[i]); };
  const RINGS = [0.02, 0.26, 0.48, 0.69, 0.88].map((t, i) => [t, LONG.wide[i], LONG.deep[i], LONG.high[i]]);
  if (K.wool) [[0.02, 1.0, 0.84, 0.62], [0.26, 0.9, 0.72, 0.5], [0.48, 0.88, 0.7, 0.48]].forEach((q, i) => { RINGS[i] = q; });
  const knit = (x, y, z) => { const a = Math.atan2(y, x) * 7 / Math.PI, q = Math.abs(a - Math.floor(a) - 0.5); return z > 0.1 && z < 0.66 ? (q * 1.7 + Math.abs(z - 0.38) * 2.2 < 0.62 ? K.cream : K.h) : z > 0.66 && z < 0.8 || z < 0.1 && z > -0.02 ? K.cream : K.j; };
  RINGS.forEach(([t, w, d, h], i) => {
    const [s, f, u] = axes(qmix(P.q, cq, clamp(t * 1.15, 0, 1))), c = at(t);
    const paint = K.wool ? (i > 2 ? knit : i === 0 ? (x, y, z) => (z < -0.5 ? K.cream : K.j) : () => K.j) : i === 3 ? (x, y, z) => (Math.abs(z - 0.12) < 0.17 && y < 0.35 ? K.cream : K.j)
      : i === 4 ? (x, y) => (y > 0.5 && Math.abs(x) < 0.09 ? K.jd : K.j) : i === 0 ? (x, y, z) => (z < -0.35 ? K.jd : K.j) : () => K.j;
    R.egg(c, mul(s, r(w)), mul(f, r(d)), mul(u, r(h)), paint, { cast: !!P.free || i !== 1 && i !== 2 });
  });
  if (K.wool) R.limb(add(neck, cu, r(-0.16)), add(add(neck, cu, r(0.34)), hu, r(0.06)), r(0.74), r(0.6), t => (t * 5 % 1 < 0.3 ? K.cream : K.h), { cast: false, puff: 2, deep: 0.3 });
  else R.limb(add(neck, cu, r(-0.1)), add(add(neck, cu, r(LONG.neck[0] - 0.04)), hu, r(0.06)), r(LONG.collar[0]), r(LONG.collar[1]), t => (t > 0.86 ? K.cream : K.jl), { cast: false });
  const H = add(add(neck, cu, r(LONG.neck[0])), hu, r(LONG.neck[1])), hr = r(LONG.head);
  R.egg(H, mul(hs, hr * 0.96), mul(hf, hr * 1.08), mul(hu, hr), (x, y, z) => {
    if (y > 0.12 && z < 0.06 + 0.12 * (1 - y) - 0.2 * (y < 0.4 ? (0.4 - y) * 2.5 : 0)) return -1;
    if (z < -0.42) return -1;
    if (K.wool) return z < 0.24 ? K.cream : Math.abs(((Math.atan2(y, x) * 9 / Math.PI) % 1 + 1) % 1 - 0.5) < 0.1 ? K.hd : K.h;
    if (z < -0.02 && z > -0.2 && y < 0.3) return K.frame;
    if (y > 0.1 && z < 0.2) return K.hd;
    if (z > -0.02 && z < 0.05 && y < 0.3) return K.hd;
    const ax = Math.abs(x), v = (y + 0.12) / 0.36, slot = ax - 0.44 + 0.07 * y;
    if (z > 0.2 && Math.abs(v) < 1 && Math.abs(slot) < 0.075 * Math.sqrt(1 - v * v)) return K.hs;
    if (z > 0 && ax < 0.22) return ax > 0.14 ? K.edge : K.top;
    return K.h;
  }, { gloss: 0.55 });
  if (K.wool) R.egg(add(H, hu, hr * 1.12), mul(hs, hr * 0.4), mul(hf, hr * 0.4), mul(hu, hr * 0.4), (x, y, z) => (Math.sin(x * 9) * Math.sin(y * 9) * Math.sin(z * 9) > 0.12 ? 0xd9cfbd : 0xfbf6ea), {});
  const gc = add(add(H, hf, hr * 0.34), hu, hr * -0.13);
  R.egg(gc, mul(hs, hr * 0.84), mul(hf, hr * 0.82), mul(hu, hr * 0.4), (x, y, z) => (y < -0.05 ? -1 : Math.abs(z) > 0.72 || Math.abs(x) > 0.93 ? K.frame : z > 0.18 && z < 0.5 && x < -0.12 && x > -0.62 ? 0xffe9c9 : lens(x)), { gloss: 0.9, cast: false });
  R.egg(add(add(H, hf, hr * 0.12), hu, hr * -0.34), mul(hs, hr * 0.7), mul(hf, hr * 0.82), mul(hu, hr * 0.74), (x, y, z) => {
    if (y < 0) return K.hair;
    if (z < -0.42 && z > -0.56 && Math.abs(x) < 0.3) return K.lip;
    return Math.hypot(Math.abs(x) - 0.55, (z + 0.22) * 1.2) < 0.24 ? K.cheek : K.skin;
  }, { cast: false });
  const nape = add(add(H, hf, hr * -0.72), hu, hr * -0.5);
  R.egg(add(add(H, hf, hr * -0.42), hu, hr * -0.52), mul(hs, hr * 0.6), mul(hf, hr * 0.5), mul(hu, hr * 0.42), () => K.hair, { cast: false });
  const hands = [], bar = P.bar ? unit([Math.sin(P.bar.a) * Math.cos(P.bar.e), Math.cos(P.bar.a) * Math.cos(P.bar.e), 0.75 * Math.sin(P.bar.e) - 0.1]) : null;
  for (let i = 0; i < 2; i++) {
    const sd = i ? 1 : -1, sh = add(add(neck, cs, sd * r(LONG.shoulder)), cu, r(-0.26)), most = r(LONG.upper + LONG.fore) * 0.985;
    let hd = bar ? mixv(P.hand[i], add(add(neck, bar, r(2.15)), [Math.cos(P.bar.a), -Math.sin(P.bar.a), 0], sd * r(0.62)), P.bar.k == null ? 1 : P.bar.k) : P.hand[i], shift = null; if (P.hold) { const { a, k, z } = P.hold, to = add(add([neck[0], neck[1], z], [Math.sin(a), Math.cos(a), 0], r(2.2)), [Math.cos(a), -Math.sin(a), 0], sd * r(0.8)); shift = mul(sub(to, hd), k); hd = add(hd, shift); }
    if (LONG === HERS && !bar && !P.hold) hd = add(hd, sub(hd, sh), 0.05 * (P.free ? 1 : ease((hd[2] - 0.5) / 1.6)));
    const dd = sub(hd, sh), n = Math.hypot(...dd); if (n > most) hd = add(sh, dd, most / n);
    const way = add(add(mul(cs, sd * P.elbow[0] * LONG.elbow), cf, P.elbow[1]), cu, P.elbow[2]), el = joint(sh, hd, r(LONG.upper), r(LONG.fore), way);
    R.limb(sh, el, r(a0), r(a1), t => (t > 0.94 ? K.jd : K.j), { puff: 2, deep: 0.3 });
    const wrist = mixv(el, hd, 0.86);
    R.limb(el, wrist, r(a1), r(a2), t => (t > 0.86 ? K.cream : K.j), { puff: 2, deep: 0.28 });
    const fore = unit(sub(hd, el));
    R.limb(add(hd, fore, r(-0.12)), add(hd, fore, r(0.3)), r(0.3), r(0.26), t => (t < 0.12 ? K.gl : K.glove), { gloss: 0.12 });
    hands.push({ hd, el, sh, fore, tip: P.held[i] > 0.5 ? pole(R, K, add(hd, fore, r(0.16)), shift ? add(P.tip[i], shift) : P.tip[i], P.free) : null });
  }
  const locks = typeof o.braid === 'function' ? o.braid({ nape, H, hr, neck, p: P.p, chest: { cs, cf, cu }, B, back: r(LONG.deep[3]) + 0.205 }) : o.braid;
  if (locks && locks.length > 1) braid(R, K, locks, r, P.free);
  for (const [w, a, z, gone, far = 1] of o.snow || []) {
    const fall = [0, -gone * 1.6, -gone * gone * 5], q = 1 - gone, c0 = Math.cos(a), s0 = Math.sin(a);
    let c, out;
    if (w === 0) { out = unit(add(add(mul(hs, s0 * 0.8), hf, c0 * 0.8), hu, 0.75)); c = add(H, out, hr * 1.0); }
    else { const [s, f] = axes(qmix(P.q, cq, w)); out = unit(add(mul(s, s0), f, c0)); c = add(at(w), out, r((LONG.deep[3] + 0.16 * Math.abs(s0)) * far)); }
    const v = unit(cross(out, Math.abs(out[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1])), v2 = cross(out, v);
    R.egg(add(c, fall), mul(v, r(z * 1.25 * q)), mul(v2, r(z * q)), mul(out, r(z * 0.6 * q)), () => 0xf3f7fc, { cast: false });
  }
  const mouth = add(add(H, hf, hr * 0.95), hu, hr * -0.55);
  return { nape, mouth, way: hf, H, neck, hands, boots, hu, hr, chest: { cs, cf, cu, c: at(0.7) }, B };
}

function ski(R, K, c, q, arc = 0, free = false) {
  const [s, f, n] = axes(q), rows = [], M = 13;
  for (let i = 0; i <= M; i++) {
    const t = i / M, y = lerp(SKI.tail, SKI.tip, t), e = Math.abs(t - 0.47) / 0.53;
    const w = (0.27 + 0.1 * e * e) * (t > 0.9 ? Math.sqrt(Math.max(0, 1 - ((t - 0.9) / 0.1) ** 2 * 0.94)) : t < 0.03 ? 0.8 : 1);
    const up = t > 0.86 ? ((t - 0.86) / 0.14) ** 2 * 0.5 : 0, side = arc * (y / 4) * (y / 4);
    const m = add(add(add(c, f, y), n, up + 0.02), [turnX(f), turnY(f), 0], side);
    rows.push([add(m, s, -w), add(m, s, w), t]);
  }
  R.plank(rows, (v, t) => (Math.abs(v) > 0.84 ? 0xaab3c0 : Math.abs(v) < 0.2 && t > 0.05 && t < 0.93 ? K.brass : t > 0.82 && t < 0.86 ? K.cream : t < 0.1 ? K.skil : K.ski), (v, t) => (Math.abs(v) < 0.12 ? dark(K.base, 0.3) : !free ? K.base : Math.abs(v) > 0.84 ? 0xdde3ea : mixc(pale(K.base, 0.2), dark(K.base, 0.2), t)), { gloss: 0.4 });
  if (Math.abs(R.see(n)[2]) < 0.24) for (let i = 1; i < rows.length; i++) { const at = ([a, b]) => mixv(a, b, 0.5); R.limb(at(rows[i - 1]), at(rows[i]), 0.1, 0.1, () => K.skil, { cast: false }); }
  const on = free ? 0.3 : 0.14; for (const y of [-1.0, 0.95]) R.limb(add(add(c, f, y), n, on), add(add(c, f, y + 0.22), n, on), 0.24, 0.22, () => 0x9aa3b0, { gloss: 0.4, cast: false });
}
const turnX = f => f[1] / (Math.hypot(f[0], f[1]) || 1), turnY = f => -f[0] / (Math.hypot(f[0], f[1]) || 1);
export function loose(g, u, what, c, yaw, roll, light, o = {}) {
  const K = inks(o.jacket, o.helmet), R = rig; R.set(BODY.tilt);
  if (what === 'ski') ski(R, K, [c[0], c[1], c[2] + 0.12], face(yaw, roll), 0);
  else { const d = turn([0, POLE, 0], yaw); pole(R, K, [c[0] - d[0] / 2, c[1] - d[1] / 2, c[2] + 0.2], [c[0] + d[0] / 2, c[1] + d[1] / 2, c[2] + 0.12 + 0.1]); }
  g.save(); paint(g, u, light, { shade: 0.8 }); g.restore();
}

function pole(R, K, h, to, free) {
  let d = sub(to, h); const flat = Math.hypot(d[0], d[1]), L = POLE, dry = !free && h[2] > 0.05;
  if (flat < L && dry) { const z = Math.sqrt(L * L - flat * flat); if (to[2] < h[2] && to[2] <= 0.3) d[2] = -Math.min(z, h[2] - 0.02); }
  const u = unit(d), tip = add(h, u, L), end = dry && tip[2] < 0 && u[2] < 0 ? add(h, u, h[2] / -u[2]) : tip;
  R.limb(add(h, u, -0.35), add(h, u, 0.5), 0.15, 0.12, () => 0x26272e, { cast: false });
  R.limb(add(h, u, 0.4), end, 0.095, 0.07, t => (t < 0.12 || (t > 0.2 && t < 0.25) ? K.brass : K.pole), { gloss: 0.6 });
  const bk = add(end, u, -0.42), s = unit(cross(u, Math.abs(u[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1])), v = cross(u, s);
  R.egg(bk, mul(s, 0.3), mul(v, 0.3), mul(u, 0.07), () => 0x343843, { cast: false });
  return end;
}

function braid(R, K, pts, r, whole) {
  const len = []; let all = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(...sub(pts[i], pts[i - 1])); len.push(d); all += d; }
  if (all < 0.2) return;
  const at = q => { let d = q * all; for (let i = 0; i < len.length; i++) { if (d <= len[i] || i === len.length - 1) return [mixv(pts[i], pts[i + 1], clamp(d / (len[i] || 1), 0, 1)), unit(sub(pts[i + 1], pts[i]))]; d -= len[i]; } };
  const n = Math.max(4, Math.round(all / 0.27));
  for (let i = 0; i < n; i++) {
    const t = (i + 0.3) / n, [c, d] = at(t * 0.86), sd = i % 2 ? 1 : -1, w = r(lerp(0.3, 0.19, t)), s = unit(cross(d, [0, 0, 1])), a = unit(add(d, s, sd * -0.75)), b = cross(a, [0, 0, 1]);
    R.egg(add(c, s, sd * w * 0.36), mul(a, w * 1.15), mul(unit(b), w * 0.66), [0, 0, w * 0.75], sd > 0 ? () => K.hl : () => K.hair, { cast: !!whole || i % 2 === 0 });
  }
  const [e, d] = at(0.9), [e2] = at(1);
  R.limb(add(e, d, -0.05), add(e, d, 0.09), r(0.19), r(0.19), () => K.band, { cast: false });
  R.limb(add(e, d, 0.16), e2, r(0.17), r(0.07), () => K.hl);
}

export function paint(g, u, light, o = {}) {
  const R = o.rig || rig, sh = light === undefined ? { a: 0.83, k: 1, alpha: 1 } : light;
  if (sh.alpha > 0.02) {
    const k = 0.5 * sh.k * (o.cast || 1);
    g.save(); g.globalAlpha *= Math.min(1, sh.alpha) * (o.shade ?? 1);
    g.translate((o.sx || 0) * u, (o.sy || 0) * u);
    if (o.cut) o.cut(g);
    const lay = () => { g.fillStyle = o.shadow || 'rgba(96,120,158,.4)'; g.beginPath(); R.shadow(g, u, Math.sin(sh.a) * k, Math.cos(sh.a) * k, 0); g.fill(); };
    if (o.shadow) keep(lay); else lay();
    g.restore();
  }
  if (o.glow != null && !o.water && (o.shade ?? 1) > 0 && sh.alpha > 0.02) {
    const x = (o.sx || 0) * u, y = (o.sy || 0) * u, near = 1 - Math.min(1, Math.hypot(o.sx || 0, o.sy || 0) / 4);
    if (near > 0.02) {
      g.save(); g.translate(x, y); g.scale(1, 0.62); const f = g.createRadialGradient(0, 0, 0, 0, 0, 3 * u);
      f.addColorStop(0, `rgba(52,72,128,${(0.42 * near * Math.min(1, sh.alpha)).toFixed(3)})`); f.addColorStop(1, 'rgba(52,72,128,0)');
      g.fillStyle = f; g.fillRect(-3 * u, -3 * u, 6 * u, 6 * u); g.restore();
    }
  }
  if (o.lifted) o.lifted();
  const low = clamp(0.95 / Math.max(0.35, sh.k), 0.35, 1.5), on = sh.alpha > 0.02 ? 0.55 + 0.45 * Math.min(1, sh.alpha) : 0.35;
  const v = sh.alpha > 0.02 ? [-Math.sin(sh.a), -Math.cos(sh.a), low] : [-0.35, -0.2, 1], n = Math.hypot(...v) / on;
  return R.draw(g, u, { x: v[0] / n, y: v[1] / n, z: v[2] / n }, { sun: o.sun, dim: o.dim, water: o.water, glow: o.glow });
}
