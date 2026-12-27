import { keep } from './slalompalette.js';
import { FLOES, loopAt, play, want } from '../core/sfx.js';
import { openPictures } from './slalompictures.js';
import { LAYOUT as G, PICS, PLATES, SWELL, swellAt, swellHigh, slantAt, crackY } from './slalomfloe.js';
import { ICED, MAP, LENS, ice, keepUp } from './slalomfloesea.js';
import { bits, drawBits, makeReady } from './slalommeltspray.js';
import { downOf, gateNow, postsOf } from './slalomgates.js';
import { lifeAir, lifeCasts, lifeStep, lifeThings } from './slalomfloelife.js';
import { GATES } from './slalomfloelay.js';
export { GATES };
export { paint } from './slalomfloeflat.js';

const { abs, min, max, sin, cos, exp, sqrt, hypot, floor, round, PI } = Math, TAU = 2 * PI;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, hash = n => { const s = sin(n * 127.1 + 311.7) * 43758.5453; return s - floor(s); };
const snd = f => { try { f(); } catch {  } };
export const SNOW = '#e9dfdc';
const SPRAY = { key: 'floe', sun: [255, 238, 222], shade: [104, 138, 178] }, POWDER = { key: 'floe-snow', sun: [255, 246, 238], shade: [168, 170, 204] };

const RUNS = new WeakMap();
function runOf(S, o) {
  const t = (S.time || 0) + (o.stop ? o.stop.t : 0); let R = RUNS.get(S);
  if (!R || t < R.t - 0.05) RUNS.set(S, R = { t, dt: 0, n: 0, shown: -1, seen: S.world.ev.length, bits: [], due: {}, lean: 0, vx: 0, z: null, wet: PLATES.map(() => [0, 0]), lie: 0, P: new Map(), fresh: 1 });
  if (t !== R.t) { R.dt = min(0.05, max(0, t - R.t)); R.t = t; R.n++; }
  const now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0; R.step = clamp(now - (R.now || now), 0, 0.05); R.now = now;
  R.live = !!o.live; R.at = o.y; R.x = o.x + (o.stop ? o.stop.dx || 0 : 0); R.y = o.y + (o.stop ? o.stop.dy || 0 : 0); R.d = t - (o.back || 0); return R;
}
const every = (R, key, n, f) => { let q = (R.due[key] || 0) + n * R.dt; while (q >= 1) { q--; bits(R, 1, f, R.dt); } R.due[key] = q; };

const READ = new WeakMap(); let LIST = null, BY = null;
function numbers(im) {
  let q = READ.get(im); if (q) return q; const c = Object.assign(document.createElement('canvas'), { width: im.width, height: im.height }), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
  const d = g.getImageData(0, 0, im.width, im.height).data; q = { w: im.width, h: im.height, d: new Uint8Array(im.width * im.height) }; for (let i = 0; i < q.d.length; i++) q.d[i] = d[4 * i]; READ.set(im, q); return q;
}
function pieces(A) {
  if (LIST) return LIST; const s = A.s.pieces; if (!s) return []; const a = new Int16Array(s.im); LIST = []; BY = Array.from({ length: 256 }, () => []);
  for (let i = 0; i + 6 < a.length; i += 7) { const p = { i: i / 7, slot: a[i], x: a[i + 1] / 10, y: a[i + 2] / 10, r: a[i + 3] / 10, kind: a[i + 4], a: a[i + 5], b: a[i + 6] }; LIST.push(p); BY[p.slot].push(p); } return LIST;
}
function pieceAt(A, x, y) {
  const i = floor((y - MAP.y0) / MAP.strip), im = A.o[i]; if (!im || !BY) return null; const q = numbers(im), k = q.d[clamp(floor((y - MAP.y0 - i * MAP.strip) * 4), 0, q.h - 1) * q.w + clamp(floor((x - MAP.x0) * 4), 0, q.w - 1)]; return BY[k].find(p => y > p.a - 3 && y < p.b + 3) || null;
}
const swellIs = R => (R.S.started ? 1 : 0.72 + 0.28 * sin(R.now * 0.9)), swell = (R, x, y) => (swellAt(y) > 0 ? R.heave * swellHigh(x, y, R.d) : 0);
const shoreAt = x => { const q = clamp(x - MAP.x0, 0, G.coast.length - 1.001), i = floor(q); return lerp(G.coast[i], G.coast[i + 1], q - i); };
const outAt = (R, x, y) => (R.gone > 0 && y < shoreAt(x) ? R.gone : 0);
function goneBy(S, R, o) { if (!S.ended || !o.stop) return 0; const t = max(0, o.stop.t - 0.25); return 11 * t * t / (t + 1.5); }
function surf(R, x, y) { const p = pieceAt(R.A, x, y), q = p && R.P.get(p.i); return q ? q.z + q.a * (x - q.x) + q.b * (y - p.y) : swell(R, x, y); }
function lie(S, R, it, top, bottom) {
  const W = S.world, dt = R.dt || (S.started ? 0 : R.step), n = max(1, Math.ceil(dt * 60)), h = dt / n, t = R.d, w = R.now; let hi = 2.4;
  for (const p of pieces(R.A)) {
    if (p.b < top - 50 || p.a > bottom + 60) { if (p.b < top - 300) R.P.delete(p.i); continue; } let q = R.P.get(p.i), bob = hash(p.i * 1.7) * 6.28, busy = 0.3, was = 0, also = 0;
    if (p.kind === 1) {
      const k = p.slot, tip = W.tip[k]; if (!q) R.P.set(p.i, q = { x: PLATES[k].mid, z: 0, a: 0, b: 0 }); const m = R.wet[k], dry = 1 - exp(-dt / 1.5); for (const s of [0, 1]) { const to = max(0, s ? tip : -tip); m[s] = to >= m[s] ? to : lerp(m[s], to, dry); } q.a = -tip + 0.0009 * sin(w * 0.8 + bob); q.b = 0.0012 * sin(w * 0.63 + bob); q.z = 0.10 * sin(w * 0.9 + bob); was = m[0] + tip || 1e-5; also = tip - m[1]; busy = clamp(0.25 + 9 * abs(W.tv[k] || 0), 0, 1); hi = max(hi, 2.4 + abs(tip) * 50);
    } else if (swellAt(p.y) > 0.001) {
      const e = 1, f = max(0.5, 1 - (TAU / SWELL.len * p.r) ** 2 / 6), zw = swell(R, p.x, p.y), Z = zw * f + max(0, zw * (1 - f) - 0.8), a = (swell(R, p.x + e, p.y) - swell(R, p.x - e, p.y)) / 2 * f, b = (swell(R, p.x, p.y + e) - swell(R, p.x, p.y - e)) / 2 * f; if (!q || R.fresh) R.P.set(p.i, q = { x: p.x, z: Z, a, b, Z, A: a, B: b, vz: 0, va: 0, vb: 0, new: 1 });
      const fr = clamp(14 - p.r * 0.35, 8.5, 14), dz = dt ? (Z - q.Z) / dt : 0, da = dt ? (a - q.A) / dt : 0, db = dt ? (b - q.B) / dt : 0; if (q.new && R.dt) { q.new = 0; q.vz = dz; q.va = da; q.vb = db; } for (let i = 0; i < n && dt; i++) { q.vz += (fr * fr * (Z - q.z) - 1.1 * fr * (q.vz - dz)) * h; q.va += (fr * fr * (a - q.a) - 1.1 * fr * (q.va - da)) * h; q.vb += (fr * fr * (b - q.b) - 1.1 * fr * (q.vb - db)) * h; q.z += q.vz * h; q.a += q.va * h; q.b += q.vb * h; } q.Z = Z; q.A = a; q.B = b;
      for (const s of [-1.15, 1.15]) hi = max(hi, 2.6 + q.z + q.b * s * p.r - swell(R, p.x, p.y + s * p.r));
      it.piece(p.slot, p.x, p.y, q.z + 0.05 * sin(w * 1.6 + bob), q.a + 0.010 * sin(w * 1.3 + bob * 2), q.b + 0.010 * sin(w * 1.2 + bob * 3), 0.35, 0); continue;
    } else if (p.kind === 4) { if (!q) R.P.set(p.i, q = { x: p.x, z: 0, a: 0, b: 0 }); busy = 0; hi = max(hi, 5.2); }
    else { if (!q) R.P.set(p.i, q = { x: p.x, z: 0, a: 0, b: 0 }); const s = p.kind === 3 ? 1 : p.kind === 2 ? 0.2 : min(1, 6 / p.r); if (p.kind === 2) busy = 2; q.z = 0.10 * sin(w * 0.9 + bob) * (0.4 + 0.6 * s); q.a = 0.022 * s * sin(w * 1.1 + bob * 2); q.b = 0.022 * s * sin(w * 0.95 + bob * 3); }
    it.piece(p.slot, q.x, p.y, q.z, q.a, q.b, busy, was, also);
  }
  R.fresh = 0; return hi;
}

const spot = (L, x, y, h) => { const a = LENS.a / (LENS.a - h), b = LENS.d / (LENS.d - h); return { x: L[0] + (x - L[0]) * a, y: L[1] + (y - h - L[1]) * b, k: a }; };
export const lookUp = () => 0;
export function seats(S, o, top, bottom) {
  const R = runOf(S, o), it = ice(), A = openPictures(PICS); R.S = S; R.A = A; if (!it || !A.s.pieces) return (R.see = null); pieces(A);
  const L = (R.eye = [LENS.x, R.at + LENS.low]), up = swellAt(R.at) > 0 || R.at < 0 ? 10 : 5; R.heave = R.heave == null || S.started === false ? swellIs(R) : lerp(R.heave, 1, 1 - exp(-R.dt / 0.35));
  R.gone = goneBy(S, R, o); R.past = o.stop ? o.stop.t : 0; R.surf = (x, y) => surf(R, x, y); R.hi = lie(S, R, it, top, bottom); const z = surf(R, R.x, R.y); R.z = R.z == null || R.dt > 0.2 ? z : lerp(R.z, z, 1 - exp(-(R.dt || R.step) * 24));
  if (R.shown !== R.n) { lifeStep(S, R, R.surf); see(S, R); }
  return (R.see = { reach: [top - up - 6, bottom + up + 3], at: (x, y, h = 0) => spot(L, x, y - outAt(R, x, y), surf(R, x, y) + h), her: spot(L, R.x, R.y, R.z) });
}
export const bare = S => !!S.world.floes, shadow = S => (S.world.floes ? 'rgba(0,0,0,0)' : 'rgba(78,92,150,.5)'), falls = () => [2.2, -1.2];

export function land(g, S, o, A, see, top, bottom, u) {
  const R = runOf(S, o), it = ice(), sx = x => x * u, sy = y => (y - top) * u, m = g.getTransform(), x0 = max(MAP.x0, -(m.e / m.a) / u - 1), x1 = min(MAP.x0 + MAP.w, (g.canvas.width / m.a - m.e / m.a) / u + 1), y0 = top - 1, y1 = bottom + 1, box = [x0, y0, x1 - x0, y1 - y0]; S.world.floes = 1;
  if (it.of !== S || R.wiped == null) { if (it.of !== S) { it.wipe(); it.shore(G.coast); } it.of = S; R.wiped = 1; R.last = null; }
  const i0 = floor((y0 - 16 - MAP.y0) / MAP.strip), i1 = floor((y1 + 16 - MAP.y0) / MAP.strip); it.strips(i0, min(i0 + MAP.n - 1, i1 + 1), i => (A.g[i] && A.o[i] ? [A.g[i], A.o[i]] : null));
  it.gone = R.gone || 0; if (R.live) keepUp(R.now * 1000); tracks(S, R, it); casts(S, R, it, top, bottom);
  const sw = (R.sw ||= new Float32Array(36)); for (let j = 0; j < 9; j++) { const q = y0 - 12 + (y1 - y0 + 24) * j / 8; sw[j * 4] = (q - SWELL.first - SWELL.v * R.d) / SWELL.len * TAU; sw[j * 4 + 1] = SWELL.high * swellAt(q) * R.heave; sw[j * 4 + 2] = slantAt(q); sw[j * 4 + 3] = TAU / SWELL.len; }
  if (ICED.skip) { it.pass(); return; } it.draw(box, R.eye, min(8.5, u * abs(m.a)), R.now, min(R.hi, 11), sw, [-60, y0 - 60, 220, y1 - y0 + 120]);
  g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(it.canvas, ...it.from, sx(x0), sy(y0), (x1 - x0) * u, (y1 - y0) * u); g.restore();
}
function tracks(S, R, it) {
  const b = R.last, W = S.world; if (R.n === R.marked) return; R.marked = R.n; if (!S.started || S.air > 0) { R.last = null; return; } const a = { x: S.ended ? R.x : S.x, y: S.ended ? R.y : S.y, down: S.down > 0 }; R.last = a;
  if (!b || hypot(a.x - b.x, a.y - b.y) > 12 || W.wet > 0.03) return; const l = hypot(a.x - b.x, a.y - b.y); if (l < 0.02) return;
  if (a.down) { it.track(b.x, b.y, a.x, a.y, 1.5, 0.30); return; } const nx = (a.y - b.y) / l, ny = -(a.x - b.x) / l, sk = min(1, abs(R.ax || 0) / 60), wide = b.nx ?? nx, high = b.ny ?? ny; a.nx = nx; a.ny = ny;
  for (const q of [-1.05, 1.05]) it.track(b.x + q * wide, b.y + q * high, a.x + q * nx, a.y + q * ny, 0.38 + 0.12 * sk, 0.31 + 0.16 * sk);
}
function casts(S, R, it, top, bottom) {
  const x = R.x, y = R.y, z = R.z, L = R.lean, C = (...q) => it.cast(...q);
  const e = S.fall ? S.time - S.fall.at : 0, low = S.down > 0 && !(S.fall && e > S.fall.t && S.down < 0.45 * (S.fall.up || 1)) ? 1 : 0; R.lie = lerp(R.lie, low, 1 - exp(-(R.dt || 0) * 11)); const up = 1 - 0.86 * R.lie;
  if (!S.world.pit) { if (R.lie > 0.4) { C(x - 2.2, y - 1.2, z + 1, x + 2, y + 1, z + 1.4, 1.3, z); C(x - 3.6, y + 0.6, z + 0.2, x + 3.8, y + 1, z + 0.2, 0.3, z); }
    if (R.lie < 0.75) { const vx = S.vx || 0, vy = max(20, S.speed || 0), l = hypot(vx, vy), dx = vx / l, dy = vy / l; C(x + L * 0.3, y, z + 1.0, x + L * 1.5, y + 0.3, z + 6.4 * up, 1.25, z); C(x + L * 1.4, y + 0.3, z + 5.6 * up, x + L * 1.7, y + 0.5, z + 7.6 * up, 0.72, z); C(x + L * 1.65, y + 0.5, z + 6.9 * up, x + L * 1.75, y + 0.5, z + 8.3 * up, 0.98, z); for (const q of [-1.05, 1.05]) { C(x + q * dy - dx * 4.2, y - q * dx - dy * 4.2, z + 0.15, x + q * dy + dx * 4.4, y - q * dx + dy * 4.4, z + 0.15, 0.26, z); C(x + q * dy, y - q * dx, z + 0.3, x + L * 0.6, y, z + 3.2 * up, 0.52, z); C(x + L * 1.2 + 1.5 * q, y, z + 5.6 * up, x + L + 3.2 * q, y + 1, z + 3.4 * up, 0.42, z); } } }
  lifeCasts(R, C, top, bottom);
  for (const [i, q] of S.gates.entries()) { if (q.y < top - 70 || q.y > bottom + 70) continue; const now = gateNow(S, q), P = postsOf(q); P.forEach(([px, py], j) => {
    const h = surf(R, px, py); py -= outAt(R, px, py); const a = downOf(S, q, j, P.length); if (a) { const k = 13, tx = px + k * sin(a.ax), ty = py + k * sin(a.ay) * cos(a.ax), tz = h + max(0.3, k * cos(a.ax) * cos(a.ay)); C(px, py, h, tx, ty, tz, 0.22, h); C(lerp(px, tx, 0.45), lerp(py, ty, 0.45), lerp(h, tz, 0.45), tx, ty, tz, 1.6 * (1 - 0.6 * a.flat), h); return; }
    const f = 4.3 - 0.35 * now.w * (1 + sin(R.now * 6.6 + i + j)); C(px, py, h - 0.1, px + 0.25, py, h + 13, 0.30, h); it.cloth(px + 0.3, px + 0.3 + f, py, h + 4.1, h + 12.7, h); }); }
}

const speedy = S => clamp((S.speed || 0) / 80, 0.2, 1.1);
function see(S, R) {
  R.shown = R.n; const W = S.world, E = W.ev, t = R.t, run = R.dt > 0 && S.started && !S.ended; R.ax = R.dt > 0 ? ((S.vx || 0) - R.vx) / R.dt : 0; R.vx = S.vx || 0; R.lean += (clamp(R.ax / 95, -1.2, 1.2) - R.lean) * min(1, 7 * R.dt);
  if (R.seen > E.length) R.seen = 0; for (; R.seen < E.length; R.seen++) { const e = E[R.seen]; if (e[0] > t) break; if (t - e[0] < 1.5) tell(S, R, e); }
  if (R.live && S.started) hear(S, R);
  if (run && !(S.down > 0) && W.wet > 0.02) { const v = speedy(S), k = 0.35 + 0.65 * W.wet; for (const lump of [0, 1]) every(R, 'wade' + lump, (lump ? 85 : 190) * v * k, (h, h2) => { const side = Math.random() < 0.5 ? -1 : 1; return { behind: lump || h2 > 0.6, lump: lump && 1.1, x: R.x + side * (0.9 + 1.3 * h), y: R.y + 0.2 + 1.8 * h2, z: 0.1, vx: side * (3 + 13 * h) + (S.vx || 0) * 0.4, vy: S.speed * (0.45 + 0.5 * h2), vz: (4 + 11 * h2 * h) * (0.6 + 0.6 * v), g: 40, r: lump ? 0.6 + 0.7 * h2 : 0.07 + 0.13 * h, life: 0.35 + 0.3 * h2, a: 0.95 }; }); }
  R.bits = R.bits.filter(b => R.d - b.at < b.life); if (R.bits.length > 700) R.bits.splice(0, R.bits.length - 700);
}
function hear(S, R) {
  const W = S.world, e = swellAt(S.y), end = S.ended ? 0.25 : 1; R.tipping = lerp(R.tipping || 0, W.on >= 0 ? min(1, abs(W.tv[W.on]) * 14) : 0, min(1, R.dt * 6));
  if (S.started && !R.asked) { R.asked = 1; snd(() => want(FLOES)); }
  const rub = S.ended ? 0 : 0.36 * e + (W.on >= 0 ? clamp(abs(W.tv[W.on]) * 6 - 0.15, 0, 0.6) : 0); R.rub = (R.rub || 0) + rub * R.dt; if (R.rub > 1) { const k = R.squeals = (R.squeals ?? -1) + 1; R.rub = -0.25 * hash(k + 3); snd(() => play(FLOES[k % 3], { gain: 0.10 + 0.05 * hash(k), rate: 0.88 + 0.22 * hash(k + 9), lp: 3800, pan: W.on >= 0 ? 0.5 * Math.sign(W.tip[W.on] || 1) : hash(k + 5) * 1.2 - 0.6 })); }
  if (R.gone > 0 && !R.letgo) { R.letgo = 1; snd(() => { play('letgo', { gain: 0.55, rate: 0.95 }); play('swash', { gain: 0.22, rate: 0.75, lp: 1600, delay: 0.7 }); }); }
  snd(() => { loopAt('waves', end * (0.35 * e + 0.25 * max(0, W.front || 0) * e + 0.10), 700 + 900 * max(0, W.front || 0), 0.3); loopAt('brook', end * (0.9 * (W.wet || 0) + 0.28 * R.tipping), 900 + 2200 * (W.wet || 0), 0.12); });
}
function snowOff(R, x, y, n, v, own) { bits(R, n, (h, h2) => ({ behind: h2 > 0.5, lump: h > 0.6 && 1.4, x: x + (h - 0.5) * 3, y: y + (h2 - 0.5) * 1.6, z: 0.2, vx: (h - 0.5) * 12, vy: v * (0.3 + 0.4 * h2), vz: 2 + 6 * h * h2, g: 40, r: h > 0.6 ? 0.3 + 0.4 * h2 : 0.07 + 0.1 * h2, life: 0.3 + 0.25 * h, a: 0.9, own }), 0.05); }
function tell(S, R, [, k, a, b, c]) {
  const go = f => { if (R.live) snd(f); }, pan = clamp((a - 50) / 60, -0.7, 0.7);
  if (k === 'over') { snowOff(R, a, b, 8, S.speed); go(() => { play('ice', { gain: 0.22, rate: 0.62, lp: 1500, pan }); play('trunk2', { gain: 0.16, rate: 0.5, lp: 420, pan }); }); }
  else if (k === 'wet') go(() => play('plunge2', { gain: 0.34, rate: 1.25, lp: 3000, pan }));
  else if (k === 'reach') { snowOff(R, a, b, 26, S.speed * 1.1); go(() => { play('thud1', { gain: 0.24, rate: 1.3, lp: 2000, pan }); play('ice', { gain: 0.16, rate: 1.5, lp: 5200, pan }); }); }
  else if (k === 'catch') { snowOff(R, a, b, 30, S.speed * 0.8); go(() => { play('thud2', { gain: 0.4, rate: 1.1, lp: 1500, pan }); play('ice', { gain: 0.4, rate: 1.1, pan }); }); }
  else if (k === 'drop') { bits(R, 120, (h, h2, j) => ({ behind: h2 > 0.4, lump: j % 3 === 0 && 1.3, x: a + (h - 0.5) * 4, y: b + (h2 - 0.5) * 2, z: 0.1, vx: (h - 0.5) * 24, vy: 5 + 22 * h2, vz: 8 + 20 * h * h2, g: 40, r: j % 3 === 0 ? 0.45 + 0.6 * h2 : 0.06 + 0.13 * h2 * h2, life: 0.5 + 0.5 * h, a: 0.95 }), 0.1); go(() => { play('ice', { gain: 0.8, rate: 0.85, pan }); play('plunge1', { gain: 0.7, rate: 1.1, pan }); }); }
  else if (k === 'lost') go(() => play('swash', { gain: 0.35, rate: 0.8, lp: 1800 }));
  else if (k === 'caught') go(() => play('swash', { gain: 0.30, rate: 1.1, lp: 2600 }));
}

let MIST = null;
function mist() { if (MIST || typeof document === 'undefined') return MIST; const c = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }), q = c.getContext('2d'); keep(() => { const f = q.createRadialGradient(32, 32, 0, 32, 32, 32); for (const [a, b] of [[0, 1], [0.45, 0.6], [0.75, 0.16], [1, 0]]) f.addColorStop(a, `rgba(255,240,228,${b})`); q.fillStyle = f; q.fillRect(0, 0, 64, 64); }, null, []); return (MIST = c); }
const spray = (g, R, behind, sx, sy, u, top, bottom) => drawBits(g, R, behind, sx, sy, u, top, bottom, mist(), SPRAY);
export function ground(g, S, o) { const R = runOf(S, o); makeReady(0, SPRAY); void R; void g; }
export function things(S, o, u, sx, sy, top, bottom) {
  const R = runOf(S, o); const out = R.bits.length ? [{ x: R.x, y: R.y - 0.6, real: g => keep(() => spray(g, R, true, sx, sy, u, top, bottom), null, []) }] : []; if (R.see) lifeThings(S, R, R.A, out, sx, sy, u, top, bottom); return out;
}
export function air(g, S, o, u, sx, sy, top, bottom, under = false) {
  if (under) return; const R = runOf(S, o); if (R.see) lifeAir(g, S, R, R.A, sx, sy, u); if (!R.bits.length) return;
  keep(() => { g.save(); if (R.see) { const q = R.see.her; g.translate(sx(q.x), sy(q.y)); g.scale(q.k, q.k); g.translate(-sx(R.x), -sy(R.y)); } spray(g, R, false, sx, sy, u, top, bottom); g.restore(); }, null, []);
}
export const bends = (S, gate, i) => { const R = RUNS.get(S); if (!R || !R.see || !R.A) return null; const [x, y] = postsOf(gate)[i] || []; if (x == null) return null; const p = pieceAt(R.A, x, y), q = p && R.P.get(p.i); return q && abs(q.a) > 0.004 ? { ax: -q.a, ay: 0 } : null; };
export function pool(S) { const W = S.world, d = W.wet > 0.02 && !(S.down > 0) ? max(0, W.deep) : 0; return d > 0.05 ? { z: 0.35 + 0.75 * min(1.3, d), c: 0x1f6a72, see: 1.6, in: false } : null; }
export const wet = S => (S.world.wet || 0) > 0.4 && !(S.down > 0);
export const crumbs = () => '255,246,240';
export function view(S, o, tall) { const e = o.stop && !o.calm ? ss((o.stop.t - 0.25) / 2.1) : 0, z = 0.86; return e > 0 ? { e, z: lerp(1, z, e), top: S.finish - min(70, 0.3 * tall / z) } : null; }
