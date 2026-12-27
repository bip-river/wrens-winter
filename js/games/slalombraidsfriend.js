import { Rig, mixc } from './slalomrig.js';
import { BODY, add, sub, mul, mixv, turn, qm, qaxis, qrot, qmix, face, joint, ease, paint } from './slalombody.js';

const { sin, cos, abs, min, max, exp, hypot, sqrt, PI } = Math;
const clamp = (v, a, b) => max(a, min(b, v)), lerp = (a, b, q) => a + (b - a) * q, hump = q => (q <= 0 || q >= 1 ? 0 : sin(q * PI));
const unit = a => { const n = hypot(...a) || 1; return [a[0] / n, a[1] / n, a[2] / n]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const axes = q => [qrot(q, [1, 0, 0]), qrot(q, [0, 1, 0]), qrot(q, [0, 0, 1])];

const LONG = { torso: 2.5, hip: 0.5, shoulder: 0.98, thigh: 2.12, shin: 1.85, upper: 1.5, fore: 1.28, ankle: 0.5 };
export const BOARD = { half: 4.15, feet: 1.62, wide: 0.80, waist: 0.66 };
const INK = { coat: 0x2f74d8, deep: 0x1f3f86, hem: 0x2458ae, pale: 0x5c98ea, cream: 0xf4ead6, navy: 0x26355f, pants: 0xcdb68e, pl: 0xe2d0ac, pd: 0xa38b66, boot: 0x3b3f4e, sole: 0x23262f, strap: 0x8f9bb0, mitt: 0x2a3b6c, skin: 0xdfa983, cheek: 0xe08a76, lip: 0xb0604f, hair: 0x2f2320,
  wood: 0xdba667, grain: 0xc58d4d, tip: 0x2458ae, steel: 0xb9c3d2, base: 0x23407f, frame: 0x20263a };

const mixPose = (A, B, k) => (k <= 0 ? A : k >= 1 ? B : { p: mixv(A.p, B.p, k), q: qmix(A.q, B.q, k), chest: qmix(A.chest, B.chest, k), head: qmix(A.head, B.head, k), hand: [mixv(A.hand[0], B.hand[0], k), mixv(A.hand[1], B.hand[1], k)], b: mixv(A.b, B.b, k), bq: qmix(A.bq, B.bq, k), bend: lerp(A.bend, B.bend, k), knee: lerp(A.knee, B.knee, k), arm: [mixv(A.arm[0], B.arm[0], k), mixv(A.arm[1], B.arm[1], k)] });

export function riding({ h = 0, lean = 0, low = 0.35, open = 0.5, look = 0, z = 0, nose = 0, press = 0, lag = 0, hands = null, edge = null, nod = 0, sway = 0, glide = 0 }) {
  const f = turn([0, 1, 0], h), r = turn([1, 0, 0], h), toe = mul(r, -1), B = BODY.build, heel = clamp(lean / 0.7, 0, 1), toes = clamp(-lean / 0.7, 0, 1), e = edge ?? lean * 1.05, tilt = qaxis(f[0], f[1], 0, lean * 0.62);
  const b = add(mul(r, -lean * 1.25), [0, 0, 1], z + abs(sin(e)) * BOARD.wide * 0.92), bq = qm(qaxis(f[0], f[1], 0, e), qm(qaxis(r[0], r[1], 0, nose), qaxis(0, 0, 1, h)));
  const tall = lerp(4.55, 2.75, low) - 0.35 * heel - 0.1 * toes, back = 0.15 + 0.75 * low + 0.55 * heel - 1.05 * toes + glide * (lean > 0 ? 1.5 : -0.2) * min(1, abs(lean) / 0.14), p = add(add(add(mul(r, lean * 1.55), r, back * 0.62), f, -0.12 + sway), [0, 0, 1], z + tall * B * 0.86 * cos(lean * 0.55));
  const yp = h + PI / 2 - open * 0.75, pit = 0.30 + 0.42 * low + 0.42 * heel - 0.30 * toes, q = qm(tilt, face(yp, 0, pit * 0.75 + nod * 0.5));
  const yc = h + PI / 2 - open * 1.35 - lean * 0.42, chest = qm(qaxis(f[0], f[1], 0, lean * 0.40), face(yc, 0, pit * 1.35 + nod)), to = clamp(look - yc, -1.35, 1.35), head = qm(qaxis(f[0], f[1], 0, lean * 0.14), face(yc + to, 0, -0.46 + 0.1 * low + nod * 0.4));
  const neck = add(add(add(p, qrot(q, [0, 0, 1]), LONG.torso * 0.46 * B), qrot(chest, [0, 0, 1]), LONG.torso * 0.54 * B), [0, 0, 0]), at = (v, k = 0.8) => { const w = qrot(qaxis(f[0], f[1], 0, lean * k), add(add(mul(f, v[0]), toe, v[1]), [0, 0, 1], v[2])); return add(neck, w); };
  const free = [[2.55 + 0.1 * heel - 0.5 * toes, 1.45 - 1.5 * heel + 0.1 * toes, -0.62 + 1.15 * heel - 0.95 * toes], [-2.45 - 0.1 * heel + 0.1 * toes, 1.15 - 0.35 * heel - 0.85 * toes, -0.30 + 1.0 * toes + 0.75 * heel]].map((v, i) => { const w = i ? [-2.6, 0.55, 0.05] : (lean > 0 ? [2.7, -0.35, 0.3] : [2.65, 0.75, -0.25]); return v.map((a, j) => lerp(a, w[j], glide)); }), shake = [mul(r, -lag * 0.9), mul(r, -lag * 1.25)];
  const hand = free.map((v, i) => { const w = hands && hands[i], g = w ? [0, 1, 2].map(j => lerp(v[j], w.v[j], w.k)) : v; return add(add(at(g), shake[i]), [0, 0, 1], 0.35 * abs(lag)); });
  return { p, q, chest, head, hand, b, bq, bend: press, knee: 0.55 + 0.3 * low + 0.3 * glide, arm: [[0.35, -0.2, -0.9], [-0.35, -0.3, -0.75]] };
}
export function sitting({ up = 0, shake = 0, tired = 0 }) {
  const B = BODY.build, h = -PI / 2, e = 0.62 - 0.35 * up, q = face(0, 0, lerp(-0.12, 0.5, up) - 0.15 * tired), chest = qm(qaxis(0, 1, 0, -0.16 * shake), face(-0.30 * shake, 0, lerp(0.42, 0.95, up) + 0.25 * tired)), head = qm(qaxis(0, 1, 0, 0.62 * shake), face(0.35 * shake, 0, -0.30 + 0.75 * tired + 0.25 * up)), p = [0, lerp(-1.9, -1.2, up), lerp(0.78, 2.0, up) * B];
  return { p, q, chest, head, hand: [[lerp(2.55, 1.7, up), lerp(-1.25, -1.95, up), 0.3], [lerp(-2.55, -1.7, up), lerp(-1.45, -1.95, up), 0.3]], b: [0, 1.35, 0.45 - 0.15 * up], bq: qm(qaxis(f0[0], f0[1], 0, e), qaxis(0, 0, 1, h)), bend: 0, knee: 0.6, arm: [[0.7, -0.6, 0.2], [-0.7, -0.6, 0.2]] };
}
const f0 = [1, 0];
export function rolling({ th = 0, e = 0, dir = 1, loose = 1, high = 0 }) {
  const P = riding({ h: 0, lean: 0, low: 0.95, open: 0.1, look: 1.2, nod: 0.3, hands: [{ v: [0.9 + 0.5 * loose * sin(e * 13), 1.5, -0.9 + 0.8 * loose * sin(e * 11 + 1)], k: 1 }, { v: [-0.9 - 0.6 * loose * sin(e * 12 + 2), 1.3, -0.7 + 0.9 * loose * sin(e * 10)], k: 1 }] });
  const T = qm(qaxis(0, 1, 0, dir * th), qm(qaxis(0, 0, 1, 0.35 * sin(th * 0.5) * dir), qaxis(1, 0, 0, 1.25))), c = [0, 0, 2.5], up = [0, -0.4, 1.35 + high], go = v => add(up, qrot(T, sub(v, c)));
  const bq = qm(T, P.bq), mid = go(P.b), f = qrot(bq, [0, BOARD.half * 0.95, 0]), sink = max(0, 0.2 - min(mid[2] - abs(f[2]), go(P.p)[2] - 0.7, ...P.hand.map(v => go(v)[2])));
  up[2] += sink;
  return { ...P, p: go(P.p), q: qm(T, P.q), chest: qm(T, P.chest), head: qm(T, P.head), hand: P.hand.map(go), b: go(P.b), bq, arm: P.arm };
}

const rig = new Rig();
const at2 = (P, i) => { const f = qrot(P.bq, [0, 1, 0]), n = qrot(P.bq, [0, 0, 1]), y = i ? -BOARD.feet : BOARD.feet; return add(add(P.b, f, y), n, P.bend * (y / BOARD.half) ** 2 * 0.55); };
const lens = x => { const q = clamp((x + 1) / 2, 0, 1); return q < 0.5 ? mixc(0x8fe0d2, 0x3f9fd0, q * 2) : mixc(0x3f9fd0, 0x5a55b8, q * 2 - 1); };
export function shape(P, { scarf = null, bob = [0, 0] } = {}) {
  const R = rig, B = BODY.build, r = v => v * B, K = INK; R.set(BODY.tilt);
  const [ps, pf, pu] = axes(P.q), [cs, cf, cu] = axes(P.chest), [hs, hf, hu] = axes(P.head), [bs, bf, bn] = axes(P.bq);
  const rows = [], M = 26, half = BOARD.half;
  for (let i = 0; i <= M; i++) {
    const t = 0.5 - 0.5 * cos(PI * i / M), y = lerp(-half, half, t), a = abs(y) / half, end = a > 0.80 ? sqrt(max(0.004, 1 - ((a - 0.80) / 0.20) ** 2)) : 1, w = lerp(BOARD.waist, BOARD.wide, min(1, a / 0.8) ** 2) * end, kick = a > 0.76 ? ((a - 0.76) / 0.24) ** 2 * 0.72 : 0, m = add(add(P.b, bf, y), bn, kick + P.bend * (y / half) ** 2 * 0.9 + 0.05);
    rows.push([add(m, bs, -w), add(m, bs, w), t]);
  }
  R.plank(rows, (v, t) => { const a = abs(t - 0.5) * 2, x = abs(v); if (x > 0.90) return K.steel; if (a > 0.72) return a < 0.755 ? K.cream : a > 0.80 && a < 0.825 ? K.cream : K.tip; if (a < 0.05 && x < 0.5) return K.cream; const s = v * 3.2 + 0.35 * sin(t * 23 + v * 4); return abs(s - Math.round(s)) < 0.13 ? K.grain : K.wood; }, (v, t) => (abs(v) > 0.93 ? K.steel : abs(v - 0.9 * sin((t - 0.5) * 7)) < 0.2 ? K.cream : K.base), { gloss: 0.45 });
  const feet = [0, 1].map(i => {
    const sd = i ? -1 : 1, c = add(at2(P, i), bn, 0.12), a = (i ? -0.12 : 0.30), td = unit(add(mul(bs, -cos(a)), bf, sin(a))), ankle = add(c, bn, r(LONG.ankle)), hip = add(add(P.p, ps, sd * r(LONG.hip)), pu, r(-0.1)), way = add(add(mul(td, 1), pf, 0.35), bf, sd * P.knee * 0.75), knee = joint(hip, ankle, r(LONG.thigh), r(LONG.shin), way), side = mul(ps, sd);
    R.limb(add(add(c, td, -0.62), bn, 0.02), add(add(c, td, 0.72), bn, 0.02), 0.34, 0.30, () => K.sole, { gloss: 0.2 });
    R.limb(hip, knee, r(0.60), r(0.47), (t, q) => (t > 0.90 ? K.pd : q > 0.86 ? K.pl : K.pants), { ref: side, puff: 1.5, deep: 0.12 });
    const top = add(ankle, unit(sub(knee, ankle)), r(0.50));
    R.limb(knee, top, r(0.48), r(0.50), (t, q) => (t < 0.12 ? K.pd : t > 0.9 ? K.pd : q > 0.88 ? K.pl : K.pants), { ref: side, puff: 1.5, deep: 0.16 });
    R.limb(top, ankle, r(0.42), r(0.43), t => (t > 0.30 && t < 0.48 ? K.strap : K.boot), { gloss: 0.2 });
    R.limb(add(add(ankle, bn, r(-0.18)), td, r(-0.28)), add(add(ankle, bn, r(-0.27)), td, r(0.62)), r(0.41), r(0.35), t => ((t > 0.28 && t < 0.44) || (t > 0.68 && t < 0.80) ? K.strap : K.boot), { gloss: 0.2 });
    R.limb(add(add(ankle, bn, -0.1), td, r(-0.52)), add(add(ankle, bn, r(0.78)), td, r(-0.56)), 0.26, 0.22, () => K.sole, { gloss: 0.3, cast: false });
    return { c, knee };
  });
  const mid = add(P.p, pu, r(LONG.torso * 0.46)), neck = add(mid, cu, r(LONG.torso * 0.54)), at = t => { const u = 1 - t; return [0, 1, 2].map(i => u * u * (P.p[i] - pu[i] * r(0.18)) + 2 * u * t * mid[i] + t * t * neck[i]); };
  const RINGS = [[-0.02, 0.94, 0.76, 0.44], [0.20, 0.88, 0.70, 0.46], [0.42, 0.89, 0.68, 0.46], [0.63, 0.97, 0.71, 0.46], [0.82, 0.99, 0.68, 0.42], [0.95, 0.78, 0.56, 0.32]];
  RINGS.forEach(([t, w, d, h], i) => { const [s, f, u] = axes(qmix(P.q, P.chest, clamp(t * 1.15, 0, 1))), c = at(max(0, t));
    const ink = i === 0 ? (x, y, z) => (z < -0.30 ? K.deep : y > 0.3 && abs(x) < 0.07 ? K.deep : K.hem) : i === 3 ? (x, y, z) => (abs(z + 0.05) < 0.20 ? K.cream : y > 0.3 && abs(x) < 0.06 ? K.deep : K.coat) : i >= 4 ? (x, y, z) => (y > 0.4 && abs(x) < 0.07 ? K.deep : i === 5 ? K.deep : K.coat) : (x, y) => (y > 0.3 && abs(x) < 0.06 ? K.deep : K.coat);
    R.egg(c, mul(s, r(w)), mul(f, r(d)), mul(u, r(h)), ink, { cast: i !== 1 && i !== 2 }); });
  const hood = add(add(neck, cf, r(-0.62)), cu, r(0.02)); R.egg(hood, mul(cs, r(0.66)), mul(cf, r(0.46)), mul(unit(add(cu, cf, 0.35)), r(0.42)), (x, y, z) => (z > 0.52 ? K.cream : K.deep), { cast: false });
  R.limb(add(neck, cu, r(-0.08)), add(add(neck, cu, r(0.20)), hu, r(0.04)), r(0.56), r(0.50), t => (t > 0.55 ? K.cream : K.pale), { cast: false, puff: 1, deep: 0.3 });
  if (scarf && scarf.length > 2) tail(R, scarf, r);
  const H = add(add(neck, cu, r(0.34)), hu, r(0.58)), hr = r(0.84);
  R.egg(add(H, hu, hr * 0.10), mul(hs, hr * 1.0), mul(hf, hr * 1.08), mul(hu, hr * 1.02), (x, y, z) => { if (z < -0.02 || (y > 0.5 && z < 0.1)) return -1; if (abs(x) < 0.17) return abs(x) < 0.12 ? K.cream : K.navy; const a = Math.atan2(x, y) * 9; return abs(a / PI - Math.round(a / PI)) < 0.2 ? mixc(K.navy, 0x0c1330, 0.38) : z > 0.36 && z < 0.60 ? K.coat : K.navy; }, { gloss: 0 });
  R.egg(add(H, hu, hr * 0.16), mul(hs, hr * 1.07), mul(hf, hr * 1.15), mul(hu, hr * 0.25), (x, y) => { const a = Math.atan2(x, y) * 11 / PI; return abs(a - Math.round(a)) < 0.17 ? 0xd8cbb2 : K.cream; }, { gloss: 0 });
  const bb = add(add(add(H, hu, hr * 0.98), hf, hr * -0.72 + bob[1]), hs, bob[0]); R.egg(bb, mul(hs, r(0.40)), mul(hf, r(0.40)), mul(hu, r(0.37)), (x, y, z) => ((Math.round(x * 7) + Math.round(y * 7) + Math.round(z * 7)) & 1 ? 0xfaf3e4 : 0xe2d6bf), { gloss: 0 });
  R.egg(add(add(H, hf, hr * 0.42), hu, hr * -0.15), mul(hs, hr * 0.86), mul(hf, hr * 0.84), mul(hu, hr * 0.38), (x, y, z) => (y < -0.05 ? -1 : abs(z) > 0.72 || abs(x) > 0.93 ? K.frame : z > 0.18 && z < 0.5 && x < -0.12 && x > -0.62 ? 0xe8fffb : lens(x)), { gloss: 0.9, cast: false });
  R.egg(add(add(H, hf, hr * 0.10), hu, hr * -0.32), mul(hs, hr * 0.74), mul(hf, hr * 0.84), mul(hu, hr * 0.76), (x, y, z) => (y < -0.12 ? K.hair : z < -0.40 && z > -0.54 && abs(x) < 0.32 ? K.lip : hypot(abs(x) - 0.55, (z + 0.22) * 1.2) < 0.24 ? K.cheek : K.skin), { cast: false });
  R.egg(add(add(H, hf, hr * -0.40), hu, hr * -0.42), mul(hs, hr * 0.70), mul(hf, hr * 0.52), mul(hu, hr * 0.46), () => K.hair, { cast: false });
  const hands = [0, 1].map(i => {
    const sd = i ? -1 : 1, sh = add(add(neck, cs, sd * r(LONG.shoulder)), cu, r(-0.28)), most = r(LONG.upper + LONG.fore) * 0.985; let hd = P.hand[i]; const dd = sub(hd, sh), n = hypot(...dd); if (n > most) hd = add(sh, dd, most / n);
    const w = P.arm[i], way = add(add(mul(cs, w[0]), cf, w[1]), cu, w[2]), el = joint(sh, hd, r(LONG.upper), r(LONG.fore), way), fore = unit(sub(hd, el)), wrist = mixv(el, hd, 0.84);
    R.limb(sh, el, r(0.50), r(0.41), t => (t > 0.60 && t < 0.72 ? K.cream : t > 0.94 ? K.hem : K.coat), { puff: 2, deep: 0.3 }); R.limb(el, wrist, r(0.41), r(0.34), t => (t > 0.88 ? K.hem : K.coat), { puff: 2, deep: 0.28 });
    R.limb(add(wrist, fore, r(-0.02)), add(wrist, fore, r(0.14)), r(0.35), r(0.35), () => K.cream, { cast: false }); R.limb(add(hd, fore, r(-0.02)), add(hd, fore, r(0.34)), r(0.33), r(0.27), () => K.mitt);
    const th = unit(add(cross(fore, [0, 0, 1]), [0, 0, 1], 0.4)); R.limb(add(hd, fore, r(0.02)), add(add(hd, fore, r(0.22)), th, sd * r(0.26)), r(0.15), r(0.12), () => K.mitt, { cast: false }); return { hd, el, sh };
  });
  return { nape: add(add(neck, cf, r(-0.45)), cu, r(0.18)), neck, H, hr, hands, feet, p: P.p, chest: { cs, cf, cu, c: at(0.7) }, boots: [0, 1].map(() => ({ c: P.b, ss: bs, sf: bf, sn: bn })) };
}
function tail(R, L, r) {
  const rows = [], n = L.length - 1; let s0 = null;
  for (let i = 0; i <= n; i++) { const a = L[max(0, i - 1)], b = L[min(n, i + 1)], d = unit(sub(b, a)); let s = unit(cross(d, unit([0.25 * sin(i * 0.9), 0.1, 1]))); if (s0 && s[0] * s0[0] + s[1] * s0[1] + s[2] * s0[2] < 0) s = mul(s, -1); s0 = s; const w = r(lerp(0.27, 0.36, i / n)); rows.push([add(L[i], s, -w), add(L[i], s, w), i / n]); }
  const ink = (v, t) => { if (t > 0.93) return abs(v * 3.5 - Math.round(v * 3.5)) < 0.2 ? -1 : INK.cream; const q = (t * 5.2) % 1; return q > 0.62 && q < 0.84 ? INK.coat : INK.cream; }; R.plank(rows, ink, ink, { gloss: 0 });
}

const CLOTH = { n: 8, seg: 0.46, air: 6.5, fall: 15 };
export function scarfStep(s, now, here, out, speed) {
  const root = add([here[0], here[1], 0], out.nape), dt = s.clothT == null ? 1 : now - s.clothT; s.clothT = now; let L = s.cloth;
  if (!L || dt < 0 || dt > 0.3 || hypot(L[0].x - root[0], L[0].y - root[1]) > 6) L = s.cloth = Array.from({ length: CLOTH.n + 1 }, (_, i) => ({ x: root[0], y: root[1] - 0.34 * i, z: max(0.3, root[2] - 0.22 * i), vx: 0, vy: 0, vz: 0 }));
  else if (dt > 0) {
    const from = [L[0].x, L[0].y, L[0].z], steps = max(1, Math.ceil(dt / 0.009)), h = dt / steps, keep = exp(-CLOTH.air * h), a = add([here[0], here[1], 0], out.p), b = add([here[0], here[1], 0], out.neck), H = add([here[0], here[1], 0], out.H);
    const off = (q, c, r) => { const dx = q.x - c[0], dy = q.y - c[1], dz = q.z - c[2], d = hypot(dx, dy, dz) || 1e-6; if (d < r) { const m = r / d; q.x = c[0] + dx * m; q.y = c[1] + dy * m; q.z = c[2] + dz * m; } };
    for (let j = 1; j <= steps; j++) {
      const w = j / steps, was = L.map(q => [q.x, q.y, q.z]); L[0].x = lerp(from[0], root[0], w); L[0].y = lerp(from[1], root[1], w); L[0].z = lerp(from[2], root[2], w);
      for (let i = 1; i < L.length; i++) {
        const q = L[i], t = now - dt + dt * w; q.vx *= keep; q.vy *= keep; q.vz = q.vz * keep - CLOTH.fall * h; q.vx += sin(t * (8 + speed * 0.28) - i * 1.05) * speed * 0.62 * h; q.vz += sin(t * (6.4 + speed * 0.25) - i * 0.95 + 2) * speed * 0.42 * h; q.x += q.vx * h; q.y += q.vy * h; q.z += q.vz * h;
        const p = L[i - 1], dx = q.x - p.x, dy = q.y - p.y, dz = q.z - p.z, d = hypot(dx, dy, dz) || 1e-6, m = CLOTH.seg / d; if (i > 1) { const c = 0.9 / h * (1 - m); p.vx += dx * c; p.vy += dy * c; p.vz += dz * c; } q.x = p.x + dx * m; q.y = p.y + dy * m; q.z = p.z + dz * m;
        off(q, H, out.hr * 1.2 + 0.1); const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], f = clamp(((q.x - a[0]) * bx + (q.y - a[1]) * by + (q.z - a[2]) * bz) / (bx * bx + by * by + bz * bz || 1), 0, 1); off(q, [a[0] + bx * f, a[1] + by * f, a[2] + bz * f], 1.08); if (q.z < 0.2) q.z = 0.2;
        q.vx = (q.x - was[i][0]) / h; q.vy = (q.y - was[i][1]) / h; q.vz = (q.z - was[i][2]) / h;
      }
    }
  }
  return L.map(q => [q.x - here[0], q.y - here[1], q.z]);
}
export function bobStep(s, dt, ax, ay) { const b = s.bob ||= [0, 0, 0, 0], n = max(1, Math.ceil(dt / 0.01)), h = dt / n; for (let i = 0; i < n; i++) for (const [k, a] of [[0, ax], [1, ay]]) { b[k + 2] += (-260 * b[k] - 11 * b[k + 2] - a * 0.9) * h; b[k] = clamp(b[k] + b[k + 2] * h, -0.34, 0.34); } return b; }

export function settle(s, P, dt, slow = 0.055) { const k = 1 - exp(-max(0, dt) / (0.6 * slow)), on = s.P && s.Q && dt < 0.3; s.Q = on ? mixPose(s.Q, P, k) : P; s.P = on ? mixPose(s.P, s.Q, k) : P; return s.P; }
export const blend = mixPose;
export const show = (g, u, light, o) => paint(g, u, light, { ...o, rig });
export { hump, ease };
