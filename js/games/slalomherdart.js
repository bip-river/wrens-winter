import { Rig, canDraw, mixc } from './slalomrig.js';
import { BODY, joint } from './slalombody.js';
import { job } from './slalomwork.js';
import { ELK_SIZE, herdWay, leapAt } from './slalomherd.js';
import { edgeAt } from './slalomtopo.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), mix = (a, b, q) => a + (b - a) * q, ease = q => (q <= 0 ? 0 : q >= 1 ? 1 : q * q * (3 - 2 * q));
const TAU = Math.PI * 2, hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

export const HERD_LOOK = { size: 5.3, stride: 29, dust: 1, prints: 1 };
export const setHerdLook = o => Object.assign(HERD_LOOK, o);

const COATS = [
  { body: 0xc3aa82, dark: 0x8b6a47, mane: 0x3f291b, k: ELK_SIZE[0], bull: 1 },
  { body: 0xb2916a, dark: 0x7a5b3f, mane: 0x553a28, k: ELK_SIZE[1] },
  { body: 0x9f7d58, dark: 0x6b4e36, mane: 0x482f20, k: ELK_SIZE[2] },
  { body: 0xb0916d, dark: 0x7f6248, mane: 0x6b4c36, k: ELK_SIZE[3], calf: 1 },
];
const LEG = 0x4a3323, HOOF = 0x1d1613, RUMP = 0xf1e4cb, HORN = 0xd9c39a, HORND = 0x9b7c52;
const BEAT = [0, 0.11, 0.46, 0.58];
const STEPS = 10, WAYS = 3, WAY = 0.36;
const turnOf = step => (step >= STAND ? 0.95 : WAY);
const LEAPING = STEPS, STAND = STEPS + 1, GRAZE = STEPS + 2, ALL = STEPS + 3;

const streak = (l, a) => { const y = l * 9 + hash(Math.floor(a * 26)) * 9, i = Math.floor(y), f = y - i, k = Math.floor(a * 26); return mix(hash(i * 3.7 + k * 1.3), hash((i + 1) * 3.7 + k * 1.3), f * f * (3 - 2 * f)) * 2 - 1; };
function build(R, C, step, way) {
  const cw = Math.cos(way), sw = Math.sin(way), K = C.k;
  const P = (x, y, z) => { x *= K; y *= K; z *= K; return [x * cw - y * sw, x * sw + y * cw, z]; };
  const run = step < STEPS, ph = run ? step / STEPS : 0, leap = step === LEAPING, graze = step === GRAZE, still = step === STAND;
  const th = ph * TAU;
  const rock = run ? 0.13 * Math.sin(th - 0.6) : leap ? 0.16 : 0, bob = run ? 0.05 * Math.sin(th + 2.4) : leap ? 0.06 : 0, bunch = run ? 0.11 * Math.cos(th - 0.35) : leap ? -0.1 : 0;
  const nod = run ? 0.06 * Math.sin(th + 0.9) : 0, H = 1.06 + bob, big = C.bull ? 1.1 : 1, thin = C.calf ? 0.9 : 1;
  const body = [[-1.0, 0.1, 0.05, 0.08], [-0.95, 0.06, 0.16, 0.2], [-0.8, 0.03, 0.262, 0.3], [-0.58, 0.02, 0.292, 0.34], [-0.3, -0.01, 0.25, 0.325], [0, -0.03, 0.272, 0.345], [0.28, -0.02, 0.29, 0.37], [0.5, 0.02, 0.268, 0.37], [0.68, 0.08, 0.215, 0.31]]
    .map(([y, z, w, d]) => { const q = y < 0 ? -y : 0; y += bunch * q; return [y, H + z + y * rock + (run ? 0.05 * Math.cos(th - 0.35) * (1 - Math.abs(y) * 1.6) : 0), w * thin, d * thin]; });
  const ny = 0.72 + 0, nz = H + 0.72 * rock;
  const neck = graze ? [[0.9, -0.16, 0.165, 0.2], [1.06, -0.42, 0.13, 0.155], [1.16, -0.66, 0.105, 0.125], [1.24, -0.78, 0.098, 0.105], [1.34, -0.9, 0.07, 0.075], [1.4, -0.97, 0.045, 0.04]]
    : still ? [[0.86, 0.3, 0.17, 0.21], [1.0, 0.5, 0.135, 0.165], [1.11, 0.63, 0.114, 0.135], [1.25, 0.66, 0.104, 0.108], [1.46, 0.58, 0.068, 0.076], [1.6, 0.52, 0.042, 0.042]]
      : [[0.88, 0.24, 0.175, 0.225], [1.06, 0.38, 0.14, 0.175], [1.2, 0.47, 0.116, 0.14], [1.36, 0.46, 0.106, 0.11], [1.56, 0.36, 0.07, 0.078], [1.7, 0.29, 0.045, 0.045]];
  for (const [y, z, w, d] of neck) { const q = (y - 0.7) / 0.9; body.push([y, nz + z + nod * q, w * (q < 0.55 ? big : 1), d * (q < 0.55 ? big : 1)]); }
  const rows = body.map(([y, z, w, d], i) => { const a = body[Math.max(0, i - 1)], b = body[Math.min(body.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ty = (b[0] - a[0]) / l, tz = (b[1] - a[1]) / l; return { c: P(0, y, z), x: P(w, 0, 0), z: P(0, -tz * d, ty * d) }; });
  const coat = (t, s, u) => {
    const a = Math.atan2(u, s) / TAU + 0.5, n = streak(t * 2.8, a);
    let c;
    if (t < 0.19 + 0.02 * n) c = Math.abs(s) > 0.95 || t > 0.172 + 0.012 * n ? mixc(C.dark, RUMP, 0.35) : RUMP;
    else if (t < 0.56) { c = mixc(C.body, C.dark, clamp((-u - 0.1) * 1.1, 0, 0.85)); if (u > 0.86) c = mixc(c, C.dark, (u - 0.86) * 2.1); }
    else c = C.body;
    if (t > 0.5) c = mixc(c, C.mane, clamp((t - 0.5 - 0.035 * n + 0.05 * u) * 9, 0, 1));
    if (t > 0.74) c = mixc(c, mixc(C.mane, C.body, 0.42), clamp((t - 0.74) * 10, 0, 1) * clamp(0.6 + u, 0, 1));
    if (t > 0.95) c = 0x1f1612;
    return n > 0 ? mixc(c, 0xf6e4c2, 0.16 * n) : mixc(c, 0x2a1a10, -0.2 * n);
  };
  R.skin(rows, coat, { fine: 3, n: 22 });
  const mid = y => H + y * rock;
  R.limb(P(0, body[1][0] - 0.02, mid(-1) + 0.16), P(0, body[1][0] - 0.15, mid(-1) - 0.02), 0.045 * K, 0.03 * K, () => RUMP);
  for (let i = 0; i < 4; i++) {
    const hind = i < 2, sd = i % 2 ? 1 : -1, yy = hind ? -0.64 + bunch * 0.64 : 0.46, top = [sd * 0.16 * thin, yy, mid(yy) - (hind ? 0.06 : 0.14)];
    let f;
    if (run) {
      const q = ((ph - BEAT[i]) % 1 + 1) % 1, on = 0.27, fw = hind ? 0.66 : 0.84, bk = hind ? -0.92 : -0.6;
      if (q < on) f = [sd * 0.15, yy + mix(fw, bk, q / on), 0.05];
      else { const v = (q - on) / (1 - on), l = Math.sin(Math.PI * v); f = [sd * (0.15 + 0.09 * l), yy + mix(bk, fw, ease(v)), 0.05 + (hind ? 0.32 : 0.42) * l ** 0.8]; }
    } else if (leap) f = hind ? [sd * 0.19, yy - 0.98 - 0.06 * sd, 0.56] : [sd * 0.17, yy + 0.5 + 0.08 * sd, 0.6];
    else f = [sd * 0.17, yy + (hind ? -0.1 : 0.04) + 0.06 * sd, 0.05];
    const T = P(...top), F = P(...f), kn = joint(T, F, (hind ? 0.52 : 0.47) * K, (hind ? 0.68 : 0.56) * K, P(sd * 0.25, 1, 0.1));
    R.limb(T, kn, (hind ? 0.165 : 0.125) * K * thin, 0.062 * K, t => (t < 0.3 ? mixc(C.body, C.dark, t * 1.6) : mixc(mixc(C.body, C.dark, 0.5), LEG, clamp((t - 0.3) * 2, 0, 1))));
    R.limb(kn, F, 0.055 * K, 0.038 * K, t => (t > 0.88 ? HOOF : LEG));
  }
  const hd = body[body.length - 4], top = body[body.length - 4][1];
  for (const sd of [-1, 1]) R.limb(P(sd * 0.09, hd[0] - 0.03, top + 0.07), P(sd * 0.28, hd[0] - 0.13, top + 0.15), 0.055 * K, 0.02 * K, t => (t > 0.25 && t < 0.8 ? mixc(C.body, RUMP, 0.35) : mixc(C.dark, C.mane, 0.4)), { cast: false });
  if (C.bull) for (const sd of [-1, 1]) {
    const b = [[0.06, 0, 0.1], [0.24, -0.13, 0.32], [0.45, -0.3, 0.56], [0.58, -0.56, 0.78], [0.55, -0.86, 0.94], [0.44, -1.06, 1.02]].map(([x, y, z]) => [sd * x, hd[0] + y, top + z]);
    for (let i = 1; i < b.length; i++) R.limb(P(...b[i - 1]), P(...b[i]), mix(0.052, 0.026, (i - 1) / 5), mix(0.052, 0.026, i / 5), t => mixc(HORND, HORN, clamp((i - 1 + t) / 3, 0, 1)), { gloss: 0.25 });
    for (const [i, x, y, z] of [[0, 0.1, 0.42, 0.1], [1, 0.1, 0.4, 0.14], [2, 0.14, 0.32, 0.24], [3, 0.2, 0.16, 0.26], [4, 0.2, -0.06, 0.2]]) R.limb(P(...b[i]), P(b[i][0] + sd * x, b[i][1] + y, b[i][2] + z), 0.034, 0.014, t => mixc(HORN, 0xfaf0d8, t));
  }
}

let PIX = null;
const rig = new Rig();
const canvas = (w, h) => { const c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }); return c; };
const BOX = { x: 1.75, up: 2.7, dn: 2.3 };
const SB = { x: 4.6, up: 1.9, dn: 5.2 };
let NOW = { a: 0.95, k: 2 };
function sheet(m) {
  const a = Math.round(NOW.a * 10) / 10, long = Math.round(clamp(NOW.k * 0.52, 0.4, 1.5) * 5) / 5;
  if (PIX && PIX.m === m && PIX.a === a && PIX.long === long) return PIX;
  const w = Math.ceil(BOX.x * 2 * m), h = Math.ceil((BOX.up + BOX.dn) * m);
  return (PIX = { m, a, long, w, h, at: new Map() });
}
export const herdSun = d => { if (d) NOW = d; };
const LIGHTS = { sun: 0xffe6c8, dim: 0x7c8ccb };
function bake(pix, coat, step, way) {
  const key = coat * 1000 + way * 100 + step;
  if (pix.at.has(key)) return pix.at.get(key);
  const c = canvas(pix.w, pix.h), g = c.getContext('2d');
  rig.set(BODY.tilt); build(rig, COATS[coat], step, (way - (WAYS - 1) / 2) * turnOf(step));
  g.setTransform(1, 0, 0, 1, Math.round(BOX.x * pix.m), Math.round(BOX.up * pix.m));
  const v = [-Math.sin(pix.a), -Math.cos(pix.a), 0.66], n = Math.hypot(...v);
  rig.draw(g, pix.m, { x: v[0] / n, y: v[1] / n, z: v[2] / n }, { ...LIGHTS, fine: 2, kept: true });
  const s = canvas(Math.ceil(SB.x * pix.m), Math.ceil((SB.up + SB.dn) * pix.m * 0.5)), q = s.getContext('2d');
  q.setTransform(0.5, 0, 0, 0.5, SB.x * pix.m * 0.5, SB.up * pix.m * 0.5);
  q.fillStyle = '#5872a8'; q.beginPath(); rig.shadow(q, pix.m, Math.sin(pix.a) * pix.long, Math.cos(pix.a) * pix.long, 0); q.fill();
  const out = { c, s }; pix.at.set(key, out); return out;
}
export function warmHerd(u, dpr) {
  if (!canDraw()) return;
  const pix = sheet(Math.round(HERD_LOOK.size * u * Math.min(dpr, 2.5)));
  if (pix.asked) return; pix.asked = true;
  job(`herd${pix.m},${pix.a},${pix.long}`, function* () {
    for (const way of [1, 0, 2]) for (let step = 0; step < ALL; step++) for (let c = 0; c < COATS.length; c++) { bake(pix, c, step, way); yield; }
  }, 40);
}
function pick(pix, coat, step, way) {
  const has = pix.at.get(coat * 1000 + way * 100 + step);
  if (has) return [has, way];
  for (const w of [1, 0, 2]) { const q = pix.at.get(coat * 1000 + w * 100 + step); if (q) return [q, w]; }
  return [bake(pix, coat, step, 1), 1];
}
function stamp(g, u, dpr, coat, step, head, z, part) {
  const pix = sheet(Math.round(HERD_LOOK.size * u * Math.min(dpr, 2.5))), k = HERD_LOOK.size * u / pix.m;
  const want = clamp(Math.round(head / turnOf(step)) + (WAYS - 1) / 2, 0, WAYS - 1), [s, got] = pick(pix, coat, step, want);
  const rest = head - (got - (WAYS - 1) / 2) * turnOf(step);
  g.save();
  if (part === 's') {
    const up = z * HERD_LOOK.size; g.translate(Math.sin(pix.a) * up * pix.long * u, Math.cos(pix.a) * up * pix.long * u);
    g.rotate(rest * 0.4); g.globalAlpha *= 0.5 - 0.16 * Math.min(1, z);
    g.drawImage(s.s, -SB.x * pix.m * k, -SB.up * pix.m * k, s.s.width * 2 * k, s.s.height * 2 * k);
  } else {
    g.translate(0, -z * HERD_LOOK.size * Math.sin(BODY.tilt) * u - z * 1.5 * u); g.rotate(rest); const b = 1 + 0.12 * z;
    g.drawImage(s.c, -BOX.x * pix.m * k * b, -BOX.up * pix.m * k * b, pix.w * k * b, pix.h * k * b);
  }
  g.restore();
}

const FLOCK = new WeakMap(); let DUST = 1;
function flockOf(S, h) {
  let F = FLOCK.get(S);
  if (F && F.h === h.y0 && S.time >= F.t - 0.001 && S.time - F.t < 0.5) return F;
  F = { h: h.y0, t: S.time, L: [], puffs: [], early: grazing(S, h) };
  FLOCK.set(S, F);
  return F;
}
function grazing(S, h) {
  const out = [];
  for (let k = 0; k < 5; k++) {
    const y = h.come - 262 + k * 46 + 12 * hash(k + 3), sd = k === 1 || k === 4 ? 1 : -1;
    if (h.n < 1 || y < 60) continue;
    const E = edgeAt(S, y), x = clamp(sd < 0 ? (E ? E[0] : 6) + 5 : (E ? E[1] : 94) - 5, 7, 93);
    if (S.gates.some(q => Math.abs(q.y - y) < 26 && Math.abs(q.x - x) < q.w / 2 + 12) || S.obs.some(t => !t.edge && Math.hypot(t.x - x, (t.y - y) * 0.7) < 8)) continue;
    out.push({ x, y, stay: true, coat: k === 0 ? 0 : k === 1 ? 3 : 1 + k % 2, z: 0, graze: true, far: 34 + 26 * hash(k + 8) });
  }
  return out;
}
function move(S, h, F) {
  const dt = clamp(S.time - F.t, 0, 0.1), v0 = Math.max(46, S.speed || 0); F.t = S.time;
  for (const r of h.elk || []) {
    let e = F.L[r.i];
    if (!e) {
      e = F.L[r.i] = { i: r.i, coat: r.coat, lead: r.lead, ph: r.lead ? 0.2 : hash(r.i + 7), trail: [], wrap: r.wrap };
      if (r.x != null && r.in >= 1 && !r.go) for (let y = Math.max(h.come, r.y - 110); y < r.y; y += 3.4) e.trail.push({ x: r.x + herdWay(h, y) - herdWay(h, r.y), y });
    }
    if (e.wrap !== r.wrap) { e.wrap = r.wrap; e.trail.length = 0; }
    e.x = r.x; e.y = r.y; e.vx = r.vx; e.vy = r.vy; e.sp = r.sp; e.go = r.go; e.stay = r.stay; e.gone = r.gone;
    if (e.x == null || e.gone) continue;
    const lp = leapAt(S, e.y, e.lead); e.z = lp ? lp.z : 0; e.u = lp ? lp.u : 0;
    e.ph += (e.sp || 0) * dt / HERD_LOOK.stride;
    const T = e.trail, l = T[T.length - 1];
    if (!l || Math.hypot(e.x - l.x, e.y - l.y) > 3.4) T.push({ x: e.x, y: e.y, up: e.z > 0.12 });
    while (T.length && T[0].y < S.y - 60) T.shift();
    if (dt && !e.z && !e.stay && (e.sp || 0) > 20) {
      e.puff = (e.puff || 0) + dt * 15 * DUST;
      while (e.puff > 1) { e.puff--; const r = Math.random; F.puffs.push({ x: e.x - (e.vx || 0) * 0.05 + (r() - 0.5) * 2.4, y: e.y - 4 - r() * 3, vx: (e.vx || 0) * 0.35 + (r() - 0.5) * 9, vy: v0 * (0.3 + 0.25 * r()), z: 0.3, vz: 4 + 7 * r(), r: 0.8 + 1.1 * r(), at: S.time, life: 0.5 + 0.5 * r() }); }
    }
    if (lp && !e.lp) burst(F, S, e, 7); if (!lp && e.lp) burst(F, S, e, 12); e.lp = !!lp;
    if (r.met != null && r.met !== e.met) { e.met = r.met; burst(F, S, e, 18); }
  }
  for (const e of F.early) e.graze = S.y < e.y - e.far;
  for (const p of F.puffs) { p.x += p.vx * dt; p.y += p.vy * dt; p.z = Math.max(0, p.z + p.vz * dt); p.vz -= 11 * dt; p.vx *= 1 - 1.6 * dt; p.vy *= 1 - 1.6 * dt; p.r += 2.6 * dt; }
  F.puffs = F.puffs.filter(p => S.time - p.at < p.life).slice(-420);
}
function burst(F, S, e, n) { for (let i = 0; i < n * DUST; i++) { const a = Math.random() * TAU, v = 5 + 11 * Math.random(); F.puffs.push({ x: e.x + Math.cos(a) * 1.5, y: e.y + Math.sin(a) * 1.5, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6 + 18, z: 0.4, vz: 6 + 9 * Math.random(), r: 1 + 1.3 * Math.random(), at: S.time, life: 0.6 + 0.4 * Math.random() }); } }

export const FAREWELL = { n: 9, from: 176, below: 46, fall: 34, speed: 46 };
export const setFarewell = o => Object.assign(FAREWELL, o);
function farewell(S, t) {
  let F = FLOCK.get(S);
  if (!F || F.h !== 'last') { F = { h: 'last', t, t0: t, L: [], puffs: [], early: [] }; for (let i = 0; i < FAREWELL.n; i++) F.L.push({ i, coat: i === 2 ? 0 : i === 5 || i === 6 ? 3 : 1 + i % 2, ph: hash(i + 4), trail: [], x: null, y: 0, vx: 0, vy: 0, sp: 0, z: 0, u: 0, go: true, lead: i === FAREWELL.n - 1 }); F.L[FAREWELL.n - 1].coat = 0; FLOCK.set(S, F); }
  const dt = clamp(t - F.t, 0, 0.1); F.t = t; F.now = t;
  const v = FAREWELL.speed, y0 = S.finish + FAREWELL.below;
  for (const e of F.L) {
    const k = t - F.t0 - e.i * 0.25 - 0.1 * hash(e.i + 2); if (k < 0) continue;
    const row = (hash(e.i * 3 + 1) - 0.5) * 9, x0 = 110;
    if (e.x == null) { e.x = x0; e.y = y0 + row; }
    if (!e.stay) {
      const to = e.lead ? 71 : -99, d = e.x - to, s = e.lead ? Math.min(v, 5 + d * 1.6) : v * (0.94 + 0.12 * hash(e.i + 9));
      if (e.lead && d < 1) { e.stay = true; e.vx = e.sp = 0; }
      else { const x = clamp((x0 - e.x) / 120, 0, 1); e.vx = -s * 0.88; e.vy = s * FAREWELL.fall / 100 * (0.8 + 0.9 * x); e.sp = Math.hypot(e.vx, e.vy); e.x += e.vx * dt; e.y += e.vy * dt; e.ph += e.sp * dt / HERD_LOOK.stride; }
      const T = e.trail, l = T[T.length - 1]; if (!l || Math.hypot(e.x - l.x, e.y - l.y) > 3.4) T.push({ x: e.x, y: e.y });
      if (dt && e.sp > 18) { e.puff = (e.puff || 0) + dt * 11 * DUST; while (e.puff > 1) { e.puff--; const r = Math.random; F.puffs.push({ x: e.x + 3 + r() * 2, y: e.y + (r() - 0.5) * 2, vx: e.vx * 0.35 + (r() - 0.5) * 8, vy: e.vy * 0.4 + (r() - 0.5) * 6, z: 0.3, vz: 4 + 6 * r(), r: 0.7 + r(), at: t, life: 0.6 + 0.5 * r() }); } }
    }
    if (e.x < -14) e.gone = true;
  }
  for (const p of F.puffs) { p.x += p.vx * dt; p.y += p.vy * dt; p.z = Math.max(0, p.z + p.vz * dt); p.vz -= 11 * dt; p.vx *= 1 - 1.6 * dt; p.vy *= 1 - 1.6 * dt; p.r += 2.6 * dt; }
  F.puffs = F.puffs.filter(p => t - p.at < p.life).slice(-260);
  return F;
}

const inSight = (S, y) => (S.herds || []).find(h => y > h.come - 460 && y < h.y1 + 320);
const last = S => S.finish != null && S.mode === 'course' && !S.practice && S.y > S.finish - FAREWELL.from && (S.herds || []).some(h => !h.band);
export function herdStepLook(S, calm, after = 0) {
  if (last(S) && canDraw()) { DUST = calm ? 0 : HERD_LOOK.dust; return farewell(S, S.time + after); }
  const h = inSight(S, S.y); if (!h || !canDraw()) { return null; }
  DUST = calm ? 0 : HERD_LOOK.dust;
  const F = flockOf(S, h); move(S, h, F); return F;
}

export function drawHerdTracks(g, u, S, sx, sy, top, bottom) {
  const F = FLOCK.get(S); if (!F || !HERD_LOOK.prints) return;
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  const path = e => { g.beginPath(); let on = false; for (const p of e.trail) { if (p.up || p.y < top - 8 || p.y > bottom + 8) { on = false; continue; } if (on) g.lineTo(sx(p.x), sy(p.y)); else { g.moveTo(sx(p.x), sy(p.y)); on = true; } } g.stroke(); };
  g.strokeStyle = 'rgba(112,138,178,.13)'; g.lineWidth = 3.1 * u; for (const e of F.L) if (e) path(e);
  g.strokeStyle = 'rgba(84,110,156,.34)'; g.lineWidth = 0.92 * u;
  for (const e of F.L) if (e) for (const d of [-0.66, 0.66]) { g.save(); g.translate(d * u, 0.35 * d * u); g.setLineDash([0.35 * u, (2.3 + 0.7 * hash(e.i)) * u]); g.lineDashOffset = hash(e.i + d) * 3 * u; path(e); g.restore(); }
  g.restore();
}
const here = F => F.L.filter(e => e && e.x != null && !e.gone).concat(F.early);
export function drawHerdShadows(g, u, S, sx, sy, dpr, dark = 0) {
  const F = FLOCK.get(S); if (!F) return;
  g.save(); g.globalAlpha *= 1 - 0.75 * dark;
  for (const e of here(F)) { g.save(); g.translate(sx(e.x), sy(e.y)); stamp(g, u, dpr, e.coat, stepOf(e), headOf(e), e.z, 's'); g.restore(); }
  g.restore();
}
const stepOf = e => (e.graze ? GRAZE : e.stay ? STAND : e.z > 0.05 && e.u > 0.06 && e.u < 0.94 ? LEAPING : Math.floor(((e.ph % 1) + 1) % 1 * STEPS) % STEPS);
const headOf = e => (e.gone == null && e.go && !e.stay && e.vx < -30 && e.vy < 40 && e.vy ? Math.min(1.25, -Math.atan2(e.vx, e.vy)) : e.stay ? (e.x < 50 ? -1 : 1) * 0.95 : -Math.atan2(e.vx || 0, Math.max(12, e.vy && e.go ? e.vy : (e.sp ? Math.sqrt(Math.max(0, e.sp * e.sp - (e.vx || 0) ** 2)) : 40))));
export function herdThings(S, u, dpr, sx, sy, top, bottom) {
  const F = FLOCK.get(S); if (!F) return [];
  const out = here(F).filter(e => e.y > top - 14 && e.y < bottom + 16).map(e => ({ y: e.y, draw: g => { g.translate(sx(e.x), sy(e.y)); stamp(g, u, dpr, e.coat, stepOf(e), headOf(e), e.z, 'c'); } }));
  const rows = new Map();
  for (const p of F.puffs) if (p.y > top - 6 && p.y < bottom + 6) { const k = Math.floor(p.y / 4); rows.has(k) ? rows.get(k).push(p) : rows.set(k, [p]); }
  for (const [k, P] of rows) out.push({ y: k * 4 + 4, draw: g => drawPuffs(g, u, F.now ?? S.time, P, sx, sy) });
  return out;
}
let SOFT = null;
function soft() {
  if (SOFT) return SOFT;
  const c = canvas(64, 64), g = c.getContext('2d');
  for (let i = 0; i < 9; i++) { const a = i * 2.4, d = i ? 6 + (i * 37 % 9) : 0, r = i ? 12 + (i * 53 % 7) : 24, x = 32 + Math.cos(a) * d, y = 32 + Math.sin(a) * d, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,253,248,.36)'); q.addColorStop(0.5, 'rgba(255,253,248,.15)'); q.addColorStop(1, 'rgba(255,253,248,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }
  const s = canvas(64, 64), q = s.getContext('2d'); q.drawImage(c, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#90a5cc'; q.fillRect(0, 0, 64, 64);
  return (SOFT = { c, s });
}
function drawPuffs(g, u, time, puffs, sx, sy) {
  const P = soft(), ga = g.globalAlpha;
  for (const p of puffs) {
    const q = (time - p.at) / p.life; if (q < 0 || q > 1) continue;
    const a = Math.min(1, q * 8 + 0.2) * (1 - q) ** 1.2, r = p.r * 2 * u, x = sx(p.x), y = sy(p.y);
    g.globalAlpha = ga * a * 0.3; g.drawImage(P.s, x - r + p.z * 0.5 * u, y - r * 0.6 + p.z * 0.35 * u, r * 2, r * 1.3);
    g.globalAlpha = ga * a * 0.9; g.drawImage(P.c, x - r, y - r - p.z * 0.55 * u, r * 2, r * 2);
  }
  g.globalAlpha = ga;
}
export const herdOf = S => FLOCK.get(S) || null;
export function drawElk(g, u, dpr, coat, step, head, z = 0) { stamp(g, u, dpr, coat, step, head, z, 's'); stamp(g, u, dpr, coat, step, head, z, 'c'); }
