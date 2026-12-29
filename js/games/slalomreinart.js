import { keep } from './slalompalette.js';
import { snowGlints } from './slalomglints.js';
import { play } from '../core/sfx.js';
import { turn } from '../core/turn.js';
import { openPictures } from './slalompictures.js';
import { bell } from './slalomsong.js';
import { gateNow, postsOf, snowUp, topOf } from './slalomgates.js';
import { PICS, LAY as G } from './slalomreinlay.js';
import { GONE, GRAZES, WITH, after, bankAt, goHome, groupOf, wideAt } from './slalomreinherd.js';
import { resting, restPics } from './slalomrest.js';

let Q = null, coming = null;
export const herdHere = () => coming ||= Promise.all([import('./slalomhorsebody.js'), import('./slalomreinbody.js'), import('./slalomelkshow.js'), import('./slalomhorseplain.js')]).then(all => { Q = Object.assign({}, ...all); }, () => { coming = null; });

const { sin, cos, atan2, hypot, abs, min, max, sign, PI, round } = Math, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, TAU = PI * 2;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, spin = a => ((a + PI) % TAU + TAU) % TAU - PI;
const hash = n => { const s = sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const snd = f => { try { f(); } catch {  } };
const SUN = [1.55, 0.5], SHADE = '#86a4ec', PRINT = '#8aa6ea', FAR = 16;
export const SNOW = '#eceffb';

const MADE = new Map(), once = (key, f) => { let v = MADE.get(key); if (v === undefined) MADE.set(key, v = f()); return v; };
resting(() => restPics(MADE));
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const HUES = { puff: [[255, 250, 242], [160, 182, 236]], breath: [[255, 250, 244], [206, 214, 242]] };
const cloud = (hue, i) => (typeof document === 'undefined' ? null : once(hue + (i & 3), () => keep(() => {
  const N = 56, c = canvas(N, N), q = c.getContext('2d'), I = q.createImageData(N, N), D = I.data, [lit, dim] = HUES[hue], thin = hue === 'breath', H = new Float32Array(N * N);
  const L = Array.from({ length: 7 }, (_, j) => { const n = j * 7.3 + (i & 3) * 31.7, a = TAU * hash(n), d = 0.46 * Math.sqrt(hash(n + 1)); return [cos(a) * d, sin(a) * d * 0.8, 0.36 + 0.24 * hash(n + 2)]; });
  for (let y = 0, o = 0; y < N; y++) for (let x = 0; x < N; x++, o++) { const X = (x + 0.5) / N * 2 - 1, Y = (y + 0.5) / N * 2 - 1; let k = 1; for (const [a, b, r1] of L) { const f = max(0, 1 - ((X - a) ** 2 + (Y - b) ** 2) / (r1 * r1 * 1.6)); k *= 1 - 0.75 * f * f; } H[o] = 1 - k; }
  for (let y = 0, o = 0; y < N; y++) for (let x = 0; x < N; x++, o++) { const at = (a, b) => H[clamp(b, 0, N - 1) * N + clamp(a, 0, N - 1)], k = clamp(0.62 + (thin ? 2.2 : 3.2) * ((at(x + 2, y) - at(x - 2, y)) * 0.75 + (at(x, y + 2) - at(x, y - 2)) * 0.66), 0, 1); for (let n = 0; n < 3; n++) D[o * 4 + n] = lerp(dim[n], lit[n], k); D[o * 4 + 3] = 255 * (thin ? 0.8 * H[o] ** 1.5 : ss(H[o] * 1.12)); }
  q.putImageData(I, 0, 0); return c;
}, null, [])));

const RUNS = new WeakMap();
function runOf(S, o) {
  let R = RUNS.get(S); if (!o) return R;
  const end = o.stop ? o.stop.t : 0, t = S.started ? (S.time || 0) + end : 0, now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0;
  if (!R || t < R.t - 0.05) { RUNS.set(S, R = { t, dt: 0, n: 0, seen: S.world.ev.length, bits: [], prints: [], herd: [], clock: 0, mood: [], quiet: !!o.calm }); herdHere(); }
  if (Q && !R.herd.length) R.herd = S.world.herd.map(newDeer);
  const dt = S.started ? t - R.t : o.idle != null || o.live ? now - (R.now ?? now) : 0;
  if (t !== R.t || (dt > 0 && now !== R.now)) { R.dt = clamp(dt, 0, 0.05); R.t = t; R.n++; }
  R.now = now; R.x = o.x + (o.stop ? o.stop.dx || 0 : 0); R.y = o.y + (o.stop ? o.stop.dy || 0 : 0); R.back = S.ended || !S.started ? 0 : o.back || 0;
  if (S.ended && R.end == null) { R.end = t; R.pen = after(S); } else if (!S.ended) R.end = R.pen = null;
  return see(S, R);
}
export const herdOf = S => (RUNS.get(S) || { herd: [] }).herd;
const bit = (R, b) => R.bits.push({ at: R.clock, ...b });
const puffs = (R, n, f) => { for (let j = 0; j < n; j++) bit(R, f(Math.random(), Math.random(), j)); };
function bitAt(b, t) { const e = t - b.at, dr = b.drag ?? 1.6, q = (1 - Math.exp(-dr * e)) / dr, gr = b.g ?? 16; return [b.x + b.vx * q, b.y + b.vy * q, max(0, b.z + b.vz * e - 0.5 * gr * e * e), e / b.life]; }
const panOf = (R, x) => clamp((x - R.x) / 50, -0.7, 0.7);
function see(S, R) {
  if (R.did === R.n) return R; R.did = R.n; R.clock += R.dt; if (S.started && !R.asked && !R.quiet) { R.asked = 1; snd(() => turn(2)); }
  const W = S.world, E = W.ev, t = R.t, H = R.herd; R.many = W.n;
  if (R.seen > E.length) R.seen = 0;
  for (; R.seen < E.length; R.seen++) {
    const [at, k, a, b, c] = E[R.seen]; if (at > t) break; if (t - at > 1.5) continue;
    if (k === 'hear') { R.heard = R.clock; snd(() => play('snort1', { gain: 0.5, pan: 0.15, rate: 0.94 })); }
    else if (k === 'off') { R.off = R.clock; snd(() => { play('snort2', { gain: 0.55, pan: -0.2, rate: 0.9 }); play('snowfall', { gain: 0.5, delay: 0.1 }); }); }
    else if (k === 'stray' && H[a]) { H[a].shy = R.clock; if (!(R.clock - (R.strayed ?? -9) < 1)) { R.strayed = R.clock; snd(() => play('snort2', { gain: 0.6, rate: 0.98, pan: panOf(R, H[a].x) })); } }
    else if (k === 'spill' && H[a]) { if (!(R.clock - (R.spilt ?? -9) < 1.5)) { R.spilt = R.clock; snd(() => play('snort2', { gain: 0.5, rate: 0.9, pan: panOf(R, H[a].x) })); } }
    else if (k === 'join') {
      const q = G.groups[a], L = q.who.map(i => H[i]).filter(Boolean), size = min(3, Math.floor((W.n - G.groups[0].who[0]) / 6)); L.forEach((w, i) => { w.glad = R.clock + 0.12 * i; });
      if (L[0]) { const pan = panOf(R, L[0].x); snd(() => { play('snort2', { gain: 0.45, rate: 1.06, pan }); for (let i = 0; i < min(4, c + (size > 1)); i++) bell(size + 2 * i, { vel: 0.3 + 0.02 * size, after: 0.1 * i, pan: pan * (1 - i / 4) }); }); }
    }
    else if (k === 'past' && H[a]) snd(() => play('snort1', { gain: 0.5, rate: 0.96, pan: panOf(R, H[a].x) }));
    else if (k === 'back' && H[a]) { H[a].glad = R.clock; const n = R.backs = R.clock - (R.backAt ?? -9) < 1.4 ? (R.backs || 0) + 1 : 1; R.backAt = R.clock; snd(() => bell(2 + 2 * n, { vel: 0.32, pan: panOf(R, H[a].x) })); }
    else if (k === 'wheel') { R.wheel = R.clock; snd(() => { play('snort1', { gain: 0.6, rate: 0.9 }); play('snowfall', { gain: 0.7 }); }); }
    else if (k === 'settled') { snd(() => [0, 2, 4].forEach((s, i) => bell(1 + s, { vel: 0.26, after: 0.12 * i }))); }
    else if (k === 'hit' && H[a]) { H[a].shy = R.clock; puffs(R, 10, (h, h2) => ({ x: H[a].x + (h - 0.5) * 4, y: H[a].y + (h2 - 0.5) * 3, z: 0.3, vx: (h - 0.5) * 30, vy: 20 * h2, vz: 6 + 10 * h2, r: 0.8 + h, life: 0.5, drag: 2.4 })); snd(() => { play('snort1', { gain: 0.6, rate: 1.05, pan: panOf(R, H[a].x) }); play('swish', { gain: 0.6, rate: 0.7 }); }); }
    else if (k === 'rail') snd(() => play('thud1', { gain: 0.3, rate: 1.3, lp: 1800, pan: panOf(R, a) }));
  }
  if (R.dt > 0 && W.mind && !S.ended) G.groups.forEach((q, g) => { const w = H[q.who[0]], m = W.round && W.round[g] ? 0 : W.mind[g] || 0, now = m > 0.6 ? 1 : m < -0.6 ? -1 : 0; if (!w || !now || now === R.mood[g]) return; R.mood[g] = now; const pan = panOf(R, w.x); snd(() => (now > 0 ? (play('snort2', { gain: 0.32, rate: 1.12, pan }), bell(0, { vel: 0.16, pan })) : play('snort1', { gain: 0.42, rate: 1.12, pan }))); });
  if (W.fear > 0.3 && !(W.wheel > 0) && !S.ended) { if (!R.warned) snd(() => play('snort1', { gain: 0.35, rate: 1.06 })); R.warned = 1; } else if (W.fear < 0.05) R.warned = 0;
  if (R.count == null || !S.started || W.n - R.count > 5) R.count = W.n; else if (R.count === W.n) R.countAt = R.clock; else if (R.clock - (R.countAt ?? -9) > (R.count < W.n ? 0.11 : 0.6)) { if (R.count < W.n) { R.count++; R.countAt = R.clock; } else R.count = W.n; }
  if (R.dt > 0 && W.off != null) { const n = H.filter(w => w.st === WITH && G.open.some(q => w.y >= q.y && w.yy < q.y && abs(w.x - q.x) < q.w / 2 + 2)).length; if (n) { R.by = (R.byAt ?? -9) > R.clock - 2 ? R.by + n : n; R.byAt = R.clock; if (R.by >= (R.rung || 0) + 4 || R.by < (R.rung || 0)) { R.rung = R.by; const s = min(9, round(R.by / 3)); snd(() => bell(s, { vel: 0.22, pan: panOf(R, W.cx) })); } } }
  if (!Q) return R;
  if (R.pen && R.dt > 0) goHome(R.pen, R.dt); const N = R.pen ? R.pen.world : W;
  if (R.pen && !R.homed && N.herd.filter(h => h[1] > G.pen.y).length > 0.6 * N.near) { R.homed = 1; snd(() => { [0, 2, 4, 7, 9, 11].forEach((s, i) => bell(s, { vel: 0.34 - 0.02 * i, after: 0.13 * i, pan: 0.1 * i - 0.25 })); }); }
  if (R.dt > 0 || !H[0].body.now[2]) {
    H.forEach((w, i) => poses(S, R, w, N.herd[i], R.dt));
    if (R.bits.length > 560) R.bits.splice(0, R.bits.length - 560); R.bits = R.bits.filter(b => R.clock - b.at < b.life); if (R.prints.length > 1500) R.prints.splice(0, R.prints.length - 1500);
  }
  return R;
}

const TINTS = [[1.0, 0.96, 0.92], [0.72, 0.68, 0.66], [1.0, 1.0, 1.0], [1.7, 1.78, 1.9], [0.9, 0.88, 0.86], [1.15, 1.06, 0.96], [1.05, 1.04, 1.02], [0.62, 0.58, 0.56], [1.2, 1.18, 1.14], [0.95, 0.9, 0.84], [0.95, 0.95, 0.95], [1.1, 1.0, 0.88], [0.78, 0.74, 0.72], [1.2, 1.2, 1.22], [1.55, 1.6, 1.68], [0.98, 0.95, 0.92], [0.7, 0.66, 0.62], [1.08, 1.02, 0.94], [0.9, 0.88, 0.86], [1.0, 0.94, 0.86], [1.3, 1.28, 1.24], [0.84, 0.8, 0.78], [0.86, 0.82, 0.78], [1.08, 1.04, 1.0], [1.6, 1.66, 1.76], [0.68, 0.64, 0.62], [1.12, 1.08, 1.02], [1.0, 0.94, 0.86]];
const TONE = TINTS.map(([r, g, b]) => [r * 0.60, g * 0.70, b * 0.86]);
const warm = w => { const k = clamp(-sin(w.a) * 1.6, 0, 1), T = TONE[w.i]; return [T[0] * (1 + 0.34 * k), T[1] * (1 + 0.16 * k), T[2] * (1 - 0.05 * k)]; };
const MANE = [[0.34, 0.29, 0.24], [0.80, 0.74, 0.66]], LEADS = 0, LOOKS = 5, FEEDS = 8;
const own = a => atan2(sin(a), cos(a) / Q.FLAT), swift = a => hypot(sin(a), cos(a) / Q.FLAT);
const kindOf = i => (G.calves.includes(i) ? 'calf' : i === LEADS ? 'lead' : 'cow'), newBody = i => new Q.HorseBody(i * 1.7 + 0.3, {}, kindOf(i) === 'calf' ? Q.YEARLING : Q.REIN);
const newDeer = (_, i) => ({ i, kind: kindOf(i), k: 5.75 * (0.96 + 0.08 * hash(i * 2.3)) * (i === LEADS ? 1.07 : 1), x: 0, y: -999, yy: -999, a: 0, v: 0, vx: 0, vy: 0, graze: 1, alert: 0, look: 0, body: newBody(i) });
function poses(S, R, w, h, dt) {
  const W = S.world, i = w.i, k = w.k, t = R.clock, [x, y, a, v0, st] = h; const dx = x - w.x, dy = y - w.y; w.yy = w.y;
  if (hypot(dx, dy) > 14) { w.body = newBody(i); w.vx = sin(a) * v0; w.vy = cos(a) * v0; w.a = a; w.yy = y; } else if (dt > 0) { const q = min(1, dt * 10); w.vx += (dx / dt - w.vx) * q; w.vy += (dy / dt - w.vy) * q; }
  w.x = x; w.y = y; w.st = st; w.v = v0 < 1 && hypot(w.vx, w.vy) < 5 ? 0 : hypot(w.vx, w.vy);
  const to = a + clamp(spin(atan2(w.vx, w.vy) - a), -0.6, 0.6) * ss((w.v - 6) / 18); w.a = spin(w.a + clamp(spin(to - w.a) * 12, -5, 5) * dt); if (!dt) w.a = a;
  const B = w.body, v = w.v * swift(w.a) / k, run = w.v > 3, off = W.off != null, late = (i === FEEDS ? 0.9 : 0) + 0.5 * hash(i * 3.3) + hypot(x - R.x, y - R.y) * 0.002, heard = R.heard != null ? R.clock - R.heard > late : W.heard != null, home = y > G.pen.y && st === WITH;
  const dxh = (R.x - x) / k, dyh = (R.y - y) / (k * Q.FLAT), eyes = spin(atan2(dxh, dyh) - own(w.a)), seen = abs(eyes) < 2.9 && hypot(dxh, dyh) < 30, fear = W.own ? W.fear : 0, wary = fear > 0.2 && y < W.cy + 6 || W.own && st === WITH && W.worry > 0.25 && y < W.cy + 14 * W.worry, pleased = t - (w.glad ?? -9) < 0.8, shy = t - (w.shy ?? -9) < 1.2;
  const alone = st === GRAZES, mind = alone && W.mind && W.mind[groupOf(i)] || 0, stirred = alone && (y - R.y < 138 - 30 * hash(i * 1.9) || R.herd.some(o => o.st === WITH && abs(o.x - x) < 24 && abs(o.y - y) < 26));
  const uneasy = W.own && st === WITH && W.worry > 0.15 + 0.6 * clamp((y - W.last) / max(20, W.first - W.last), 0, 1), afraid = uneasy || mind < -0.3 || (st === GONE && run) || (abs(st) === 1 && (x - R.x) * st > -4) || t - (w.shy ?? -9) < 0.9, eager = mind > 0.3;
  const feeds = !run && ((alone && !stirred && sin(t * 0.4 + i * 2.1) > -0.7) || (!heard && !off && sin(t * 0.4 + i * 2.1) > (i === FEEDS ? -1.1 : -0.8)) || (st === GONE && t - (w.stood ??= t) > 0.8 + hash(i)) || (home && sin(t * 0.5 + i * 2.4) > -0.5)); if (run) w.stood = null;
  const looks = seen && (st === GONE || alone ? !feeds : !off ? heard : !run ? !feeds && !home : wary || shy || pleased || (i === LOOKS ? sin(t * 1.3) > 0.1 : sin(t * 0.8 + i * 1.7) > 0.9) && abs(y - R.y) < 60);
  const yaw = eager ? spin(atan2((W.cx - x) / k, (W.cy - y) / (k * Q.FLAT)) - own(w.a)) : eyes; w.flag = (w.flag || 0) + ((afraid ? 1 : 0) - (w.flag || 0)) * min(1, dt * 9);
  w.graze += ((feeds ? 1 : 0) - w.graze) * min(1, dt * 2.6) + (dt ? 0 : (feeds ? 1 : 0) - w.graze); w.look += ((looks ? 1 : 0) - w.look) * min(1, dt * 4.5); w.alert += (((heard && !off) || wary || shy || (st !== WITH && !run && !feeds) ? 1 : 0) - w.alert) * min(1, dt * 6);
  B.step(dt, { x: x / k, y: y / (k * Q.FLAT), z: 0, a: own(w.a), v: v < 0.12 ? 0 : v, pitch: 0, graze: w.graze, alert: w.alert, gather: 0, look: w.look > 0.02 ? [clamp(yaw, -1.15, 1.15) * w.look, 0.12 * w.look] : null, flag: w.flag, ears: wary || shy || afraid ? 0.9 : eager ? 0.1 : 0.35, jaw: w.graze > 0.5 ? 0.35 + 0.35 * sin(t * 7 + i * 2) : 0 });
  for (const [leg, fx, fy] of B.steps) hoof(R, w, fx * k, fy * k * Q.FLAT, leg > 1, v); B.steps.length = 0; breathes(R, w, dt);
}
function hoof(R, w, x, y, hind, v) {
  if (y < R.y - 80 || y > R.y + 190) return; if (hind) R.prints.push([x, y, w.a]);
  if (v < 1) return; const near = abs(y - R.y) < 60, s = sin(w.a), c = cos(w.a), k = clamp(w.v / 60, 0.3, 1.2); if (v < 3) { bit(R, { by: w.i, x, y, z: 0.2, vx: 0, vy: 0, vz: 3, r: 0.5, life: 0.4 }); return; }
  puffs(R, hind ? 2 : Math.random() < 0.5 ? 1 : 0, (h, h2) => ({ by: w.i, x: x + (h - 0.5) * 1.6, y: y + (h2 - 0.5), z: 0.2, vx: s * w.v * 0.35 + (h - 0.5) * 16 * k, vy: c * w.v * (0.2 + 0.3 * h2), vz: (4 + 11 * h2) * k, r: 0.5 + 0.8 * h2, life: 0.35 + 0.3 * h, drag: 2, g: 34 }));
  if (hind) puffs(R, near ? 2 : 1, (h, h2) => ({ by: w.i, dot: 1, x: x + (h - 0.5) * 1.6, y: y + (h2 - 0.5) * 1.8, z: 0.3 + h * h2 * 2, vx: s * w.v * 0.4 + (h - 0.5) * 30, vy: c * w.v * (0.1 + 0.45 * h2), vz: 10 + 24 * h2 * k, r: 0.12 + 0.2 * h, life: 0.5 + 0.25 * h2, drag: 0.7, g: 62 }));
  if (hind && near && w.i % 4 === 0 && !(R.clock - (R.beat || 0) < 0.19 - 0.003 * (R.many || 6))) { R.beat = R.clock; R.foot = ((R.foot || 0) + 1) % 3; snd(() => play('hoof' + (1 + R.foot), { gain: 0.13 + 0.1 * k + 0.004 * (R.many || 6), rate: 1.0 + 0.02 * w.i * 0.3 + 0.06 * Math.random(), pan: panOf(R, x), lp: 2800 })); }
}
function breathes(R, w, dt) {
  const v = w.body.v || 0, every = v > 4 ? 0.62 : 2.4; w.air = min(every * 1.2, w.air ?? hash(w.i) * every) - dt; if (w.air > 0 || w.graze > 0.5 || abs(w.y - R.y - 50) > 110) return; w.air = every * (0.85 + 0.3 * Math.random());
  const n = w.body.nose(), s = sin(w.a), c = cos(w.a); puffs(R, 1, (h, h2) => ({ breath: 1, x: w.x + n[0] * w.k + (h - 0.5) * 0.6, y: w.y + n[1] * w.k * Q.FLAT, z: n[2] * w.k, vx: s * (w.v * 0.8 + 7) + (h - 0.5) * 4, vy: c * (w.v * 0.8 + 5 * h2), vz: 1.5 + 2 * h2, r: 0.5 + 0.5 * h2, life: v > 4 ? 0.5 : 1.3, drag: 2.4, g: -1.5 }));
}

const cell = (g, im, [x, y, w, h], [bx, by, bw, bh], X, Y, k) => { if (w > 0 && h > 0) g.drawImage(im, x, y, w, h, X + bx * k, Y + by * k, bw * k, bh * k); };
const seenX = (w, R) => w.x - R.back * w.vx, seenY = (w, R) => w.y - R.back * w.vy;
const reach = (s, up) => [[0.72, 1.22, 0.05], [0.44, 1.42, 0.14], [0.35, 1.60, 0.20], [0.42, 1.80, 0.23], [0.56, 1.98, 0.21], [0.85, 1.28, 0.06], [0.72, 2.02, 0.18]].flatMap(([f, u, r]) => { const p = [0.655 + (f - 0.655) * s, 1.235 + (u - 1.235) * s, r * s + 0.03]; return [p, [p[0], p[1], -p[2]]]; }).map(p => p.map(v => v * up));
const herdShow = A => A.s.cow && A.s.lead && A.s.calf && Q.theElk({ cow: { buf: A.s.cow.im, tall: 1.34, many: 260, long: 0.12, pale: 1, tips: reach(0.72, 1.34) }, lead: { buf: A.s.lead.im, tall: 1.34, many: 320, long: 0.15, pale: 1, tips: reach(1.05, 1.34) }, calf: { buf: A.s.calf.im, tall: 1.34, many: 120, long: 0.08, pale: 1, tips: reach(0.3, 1.34) } }, 'rein');
let DARK = null;
function drawHerd(R, S, A, g, u, top, bottom) {
  if (typeof document === 'undefined') return; const px = u * g.getTransform().a, at = R.n + ':' + px.toFixed(3) + ':' + top.toFixed(1); if (R.drew === at) return; R.drew = at; for (const w of R.herd) w.pic = null;
  if (!Q) return; const L = R.herd.filter(w => w.y > top - FAR && w.y < bottom + FAR && w.body.now[2]), clock = typeof performance === 'undefined' ? 0 : performance.now(); if (!L.length) { Q.pace(clock, false); return; }
  const H = herdShow(A); if (!H) return;
  const out = H.draw(L.map(w => ({ body: w.body, kind: w.kind, k: w.k, z: 0, cast: SUN, tint: warm(w), hair: MANE, bare: w.kind === 'calf' })), px, R.clock); L.forEach((w, i) => { w.pic = out[i]; });
  const c = DARK || (DARK = canvas(16, 16)), q = c.getContext('2d'); if (c.width !== H.canvas.width || c.height !== H.canvas.height) { c.width = H.canvas.width; c.height = H.canvas.height; }
  q.globalCompositeOperation = 'copy'; q.fillStyle = SHADE; q.drawImage(H.canvas, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillRect(0, 0, c.width, c.height); Q.pace(clock);
}
const PLAIN = { stout: 1.5, coat: [0.36, 0.28, 0.21], low: [0.16, 0.13, 0.115], hair: [[0, 0, 0], [0.62, 0.55, 0.46]] }, HORN = '#8a7252', BEAM = [[0.655, 1.235, 0.045], [0.52, 1.4, 0.14], [0.48, 1.58, 0.19], [0.56, 1.74, 0.18]];
function plain(g, w, X, Y, u, dark) {
  const B = w.body, k = w.k * u, T = TONE[w.i], K = { ...PLAIN, coat: PLAIN.coat.map((v, i) => v * T[i]) }; if (dark) { Q.drawPlain(g, B, K, X, Y, k, SUN, SHADE); return; } Q.drawPlain(g, B, K, X, Y, k); const at = p => [X + p[0] * k, Y + (p[1] * Q.FLAT - p[2]) * k];
  { const [x, y] = at(B.bone('t0')); g.fillStyle = '#f2ece0'; g.beginPath(); g.arc(x, y, 0.12 * k * B.built.S / 1.5, 0, 7); g.fill(); }
  if (w.kind !== 'calf') { g.strokeStyle = HORN; g.lineCap = g.lineJoin = 'round'; g.lineWidth = 0.04 * k; g.beginPath(); for (const s of [-1, 1]) BEAM.map(([f, up, r]) => at(B.at(5, [f * 1.34, up * 1.34, r * 1.34 * s]))).forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); }
}
const live = w => w.pic && Q.theElk(null, 'rein');
const deer = (g, w, R, sx, sy, u) => { const H = live(w), X = sx(seenX(w, R)), Y = sy(seenY(w, R)); if (H) cell(g, H.canvas, w.pic.it, w.pic.box, X, Y, w.k * u); else plain(g, w, X, Y, u); if (w.flag > 0.05) scut(g, w, R, X, Y, u); };
function scut(g, w, R, X, Y, u) {
  const k = w.k * u * (w.kind === 'calf' ? 0.78 : 1), p = w.body.bone('t0'), f = ss(w.flag), s = sin(w.a), h = 0.34 * k * f, T = warm(w), side = abs(s) < 0.3 ? 0 : sign(s), front = !side && cos(w.a) > 0;
  const dark = `rgb(${[92, 72, 55].map((v, i) => round(min(190, v * T[i] * 1.5))).join()})`; g.save(); g.lineCap = 'round'; g.translate(X + p[0] * w.k * u, Y + (p[1] * Q.FLAT - p[2]) * w.k * u + 0.07 * k); g.rotate(-0.5 * s + 0.1 * sin(R.clock * 8 + w.i * 2));
  const hairs = (hue, n, from, to, long, wide, seed) => { g.strokeStyle = hue; g.lineWidth = wide * k; g.beginPath(); for (let i = 0; i < n; i++) { const q = n > 1 ? i / (n - 1) : 0.5, a = lerp(from, to, q), l = h * long * (0.78 + 0.32 * hash(i * 3.1 + seed + w.i)) * (1 - 0.35 * a * a), x = a * 0.05 * k; g.moveTo(x * 0.6, 0); g.quadraticCurveTo(x + a * 0.05 * k, -l * 0.55, a * 0.105 * k * (1 - 0.3 * f), -l); } g.stroke(); };
  if (front) { hairs('#c9d0e6', 7, -1.25, 1.25, 0.98, 0.034, 1); hairs('#fffaf2', 6, -1.05, 1.05, 1.0, 0.032, 4); hairs(dark, 6, -0.62, 0.62, 0.92, 0.042, 7); }
  else { hairs(dark, 7, side ? (side > 0 ? -0.2 : -1.2) : -1.2, side ? (side > 0 ? 1.2 : 0.2) : 1.2, 1.04, 0.04, 1); hairs('#cdd4ea', 6, side ? (side > 0 ? -1.15 : -0.1) : -0.95, side ? (side > 0 ? 0.1 : 1.15) : 0.95, 0.9, 0.036, 4); hairs('#fffaf2', 5, side ? (side > 0 ? -1 : 0) : -0.75, side ? (side > 0 ? 0 : 1) : 0.75, 0.94, 0.034, 7); }
  g.restore();
}

const OLD = [[[14, 50], [150, 43], [306, 94.5], [430, 6], [528, 22], [562, 30]], [[1046, 52], [1098, 18], [1158, 78], [1200, 33], [1240, 55], [1262, 56], [1345, 83], [1412, 80], [1470, 58]]];
const BARE = [[122, 133], [191, 199], [309, 316], [330, 346], [444, 462], [1391, 1403]];
const smooth = L => L.map((_, i) => { const w = min(4, i, L.length - 1 - i); let s = 0; for (let j = i - w; j <= i + w; j++) s += L[j]; return s / (2 * w + 1); });
const TRAILS = OLD.map(P => { const X = [], Y = []; for (let i = 0; i + 1 < P.length; i++) { const [y0, x0] = P[i], [y1, x1] = P[i + 1], n = Math.ceil((y1 - y0) / 2); for (let j = i ? 1 : 0; j <= n; j++) { X.push(lerp(x0, x1, ss(j / n))); Y.push(lerp(y0, y1, j / n)); } } const S2 = smooth(smooth(X)); return Y.map((y, i) => [S2[i], y]); });
const worn = (y, e, a, b) => { let k = clamp(0.6 + 0.26 * sin(y * 0.083 + 1 + e * 0.3) + 0.24 * sin(y * 0.21 + e * 0.8) + 0.2 * sin(y * 0.53 + 2 + e * 1.9), 0.08, 1) * ss((y - a) / 24) * ss((b - y) / 40); for (const [p, q] of BARE) k *= 1 - ss((y - p) / 3 + 1) * ss((q - y) / 3 + 1); return k; };
const LAYERS = [['120,150,226', 0, 0, 0.30, 1.05, 'multiply'], ['104,136,220', -0.02, -0.02, 0.42, 0.5, 'multiply'], ['74,104,192', -0.13, -0.10, 0.30, 0.2, 'multiply'], ['255,255,255', 0.42, 0.24, 0.6, 0.32, 'soft-light']];
const trailOf = (g, n) => once('trail' + n, () => {
  const L = TRAILS[n], a = L[0][1], b = L.at(-1)[1], N = min(400, Math.ceil((b - a) / 2)), out = [];
  for (const e of [-1, 1]) { const P = L.map(([x, y], i) => { const [x0, y0] = L[max(0, i - 1)], [x1, y1] = L[min(L.length - 1, i + 1)], l = hypot(x1 - x0, y1 - y0) || 1, w = 0.95 + 0.07 * sin(y * 0.31 + e); return [x + e * w * (y1 - y0) / l, y - e * w * (x1 - x0) / l]; });
    for (const [c, dx, dy, k, wide, how] of LAYERS) { const line = new Path2D(), hue = g.createLinearGradient(0, a, 0, b); P.forEach(([x, y], i) => (i ? line.lineTo(x + dx, y + dy) : line.moveTo(x + dx, y + dy))); for (let i = 0; i <= N; i++) hue.addColorStop(i / N, `rgba(${c},${(k * worn(lerp(a, b, i / N), e, a, b)).toFixed(3)})`); out.push({ line, hue, wide, how }); } }
  return { a, b, out };
});
function oldTracks(g, sx, sy, u, top, bottom) {
  if (typeof Path2D !== 'function') return;
  TRAILS.forEach((L, n) => { if (L.at(-1)[1] < top - 4 || L[0][1] > bottom + 4) return; g.save(); g.translate(sx(0), sy(0)); g.scale(u, u); g.lineCap = 'butt'; g.lineJoin = 'round'; for (const { line, hue, wide, how } of trailOf(g, n).out) { g.globalCompositeOperation = how; g.strokeStyle = hue; g.lineWidth = wide; g.stroke(line); } g.restore(); });
}
export function ground(g, S, o, top, bottom, sx, sy, u) {
  const R = runOf(S, o), A = openPictures(PICS);
  keep(() => { for (const q of G.rivers) if (top < q.y + 60 && bottom > q.y - 40) { g.save(); g.strokeStyle = '#e8fbff'; g.lineCap = 'round'; for (let j = 0; j < 54; j++) { const h = hash(j * 3.3 + q.y), h2 = hash(j * 5.1), p = (R.now * (0.03 + 0.025 * h) + h2) % 1, x = -8 + 116 * p; if (abs(x - q.x) < q.half + 4) continue; const w = wideAt(q, x), y = bankAt(q, x) + 3.4 + (w - 6) * h, a = sin(PI * ((R.now * 0.6 + h2 * 9) % 1)), y2 = bankAt(q, x + 2) + 3.4 + (wideAt(q, x + 2) - 6) * h; g.globalAlpha = 0.4 * a * a; g.lineWidth = 0.2 * u; g.beginPath(); g.moveTo(sx(x), sy(y)); g.lineTo(sx(x + 2), sy(y2)); g.stroke(); } g.restore(); } }, null, []);
  snowGlints(g, A, R.now, sx, sy, u, top, bottom);
  keep(() => oldTracks(g, sx, sy, u, top, bottom), null, []);
  keep(() => {
    g.save(); for (const [c, dx, dy, a, z] of [['#ffffff', 0.17, 0.19, 0.62, 0.95], [PRINT, 0, 0, 0.30, 1], ['#5f7fcf', -0.06, -0.07, 0.34, 0.55]]) for (let deep = 0; deep < 3; deep++) {
      g.globalCompositeOperation = c === '#ffffff' ? 'soft-light' : 'multiply'; g.fillStyle = c; g.globalAlpha = a * [0.55, 1, 1.5][deep]; g.beginPath();
      for (const [x, y, an] of R.prints) { const q = hash(x * 7.1 + y); if (y < top - 2 || y > bottom + 2 || (q * 3 | 0) !== deep) continue; const tip = an + 0.5 * (hash(y * 3.3) - 0.5), ca = cos(tip), sa = sin(tip), k = z * u * (0.6 + 0.6 * hash(x * 3.7 + y * 1.3)); for (const e of [-1, 1]) { const X = sx(x + dx + 0.19 * e * ca), Y = sy(y + dy - 0.19 * e * sa), t = -tip + 0.16 * e; g.moveTo(X + 0.22 * k * cos(t), Y + 0.22 * k * sin(t)); g.ellipse(X, Y, 0.22 * k, 0.5 * k, t, 0, TAU); } if (deep > 1) { const X = sx(x + dx - 0.5 * sa), Y = sy(y + dy - 0.5 * ca - 0.3); g.moveTo(X + 0.3 * k, Y); g.ellipse(X, Y, 0.3 * k, 0.75 * k, -tip, 0, TAU); } }
      g.fill(); } g.restore();
    drawHerd(R, S, A, g, u, top, bottom);
    g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    for (const w of R.herd) { if (w.y < top - FAR || w.y > bottom + FAR || !w.body.now[2]) continue; const X = sx(seenX(w, R)), Y = sy(seenY(w, R)); for (const [how, a] of [['darken', 0.72], ['multiply', 0.2]]) { g.globalCompositeOperation = how; g.globalAlpha = a; if (live(w)) cell(g, DARK, w.pic.dark, w.pic.floor, X, Y, w.k * u); else plain(g, w, X, Y, u, true); } }
    g.restore();
  }, null, []);
}

const footAt = (P, x) => { const L = P[0][0] < P.at(-1)[0] ? P : P.toReversed(); for (let i = 1; i < L.length; i++) if (x <= L[i][0]) { const [a, b] = L[i - 1], [c, d] = L[i]; return c === a ? max(b, d) : b + (d - b) * clamp((x - a) / (c - a), 0, 1); } return L.at(-1)[1]; };
const BIT = 2.4;
export function things(S, o, u, sx, sy, top, bottom) {
  const R = runOf(S, o), A = openPictures(PICS), out = [];
  for (const [name, P] of G.rails) {
    const s = A.s[name]; if (!s || s.y > bottom || s.y + s.h < top) continue; const p = s.im.width / s.w, n = Math.ceil(s.w / BIT);
    for (let i = 0; i < n; i++) { const a = round(i * s.im.width / n), b = min(s.im.width, round((i + 1) * s.im.width / n) + 1), x = s.x + a / p; out.push({ y: footAt(P, x + BIT / 2) + (abs(x + BIT / 2 - P.at(-1)[0]) < 2.6 && name[0] === 'f' ? -0.4 : 0.2), real: g => g.drawImage(s.im, a, 0, b - a, s.im.height, sx(x), sy(s.y), (b - a) / p * u, s.h * u) }); }
  }
  for (const w of R.herd) if (w.y > top - FAR && w.y < bottom + FAR) out.push({ y: seenY(w, R), real: g => keep(() => { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.save(); drawBits(g, R, w.i, sx, sy, u, top, bottom); g.restore(); deer(g, w, R, sx, sy, u); }, null, []) });
  return out;
}
function drawBits(g, R, by, sx, sy, u, top, bottom) {
  if (!cloud('puff', 0)) return; const dots = [];
  for (const b of R.bits) {
    if (b.by !== by) continue; const [x, y0, z, p] = bitAt(b, R.clock); if (p >= 1 || p <= 0) continue; const y = y0 - z; if (y < top - 5 || y > bottom + 5) continue;
    if (b.dot) { if (z > 0.05 || p < 0.1) dots.push([x, y, b.r * 0.85 * (1 - 0.6 * p)]); continue; }
    const e = R.clock - b.at, r = b.r * (0.4 + 0.6 * ss(e / 0.12)) * (1 + (b.breath ? 2.6 : 1.5) * p) * 1.2; g.globalAlpha = min(1, (b.breath ? 0.5 : 0.78) * (1 - p) ** 1.3 * ss(e / 0.05)); g.drawImage(cloud(b.breath ? 'breath' : 'puff', Math.floor(b.r * 977)), sx(x) - r * u, sy(y) - r * u, 2 * r * u, 2 * r * u);
  }
  g.globalAlpha = 1; if (dots.length) { g.fillStyle = '#fffdf8'; g.beginPath(); for (const [x, y, r] of dots) { g.moveTo(sx(x) + r * u, sy(y)); g.arc(sx(x), sy(y), r * u, 0, 7); } g.fill(); }
}

const POLE = 10.2, LONG = 5.2, DEEP = 3.3, N = 16, RED = [206, 44, 34];
function clothOf(up, t, n, blow = 0) {
  const P = [[0, 0]], L = []; let x = 0, y = 0; for (let i = 0; i < N; i++) { const f = i / (N - 1), a = lerp(1.36 - 0.1 * f, 0.10 + 0.12 * f, up) + (0.05 + 0.33 * up * (0.35 + f)) * sin(t * (2 + 6.5 * up) - i * 0.82 + n * 2.1) - blow * 0.3 * f, d = LONG / N; x += cos(a) * d; y += sin(a) * d; P.push([x, y]); L.push(clamp(0.94 - 0.55 * (a - lerp(1.3, 0.16, up)) + 0.05 * sin(i * 2.2), 0.55, 1.3)); } return [P, L];
}
export function gate(g, S, q, { u, sx, sy, tilt, lean, part }) {
  const now = gateNow(S, q), t = S.time || (typeof performance === 'undefined' ? 0 : performance.now() / 1000), up = now.next ? ss(now.age / 0.7) : now.gone == null ? 0 : 1 - ss((now.gone - 0.6) / 1.3), won = now.made && now.gone != null ? Math.exp(-now.gone * 2.6) : 0;
  for (const [i, [x, y]] of postsOf(q).entries()) {
    const a = lean && lean(i); if (a && a.gone) continue; const X = sx(x), Y = sy(y), side = x < q.x ? -1 : 1, [P, L] = clothOf(up, t + i * 0.7, q.n + i, won), [tx, ty] = a ? topOf(a) : [0, -1], deep = DEEP * lerp(0.86, 1, up);
    if (part !== 'flag') {
      const at = (cx, cz) => { const X1 = side * cx + tx * cz, Y1 = (1 + ty) * 0.6 * cz; return [X + (X1 + SUN[0] * cz * -ty) * u, Y + (Y1 + SUN[1] * cz * -ty) * u]; };
      g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha *= 0.85; g.fillStyle = SHADE; const [hx, hy] = at(0, POLE), hl = hypot(hx - X, hy - Y) || 1, px = -(hy - Y) / hl * 0.17 * u, py = (hx - X) / hl * 0.17 * u, flip = ([ax, ay], [bx, by], [cx, cy]) => (bx - ax) * (cy - ay) - (by - ay) * (cx - ax) > 0; g.beginPath(); { const C = [...P.map(([cx, cy]) => at(cx, POLE - 0.5 - cy)), ...P.toReversed().map(([cx, cy]) => at(cx, POLE - 0.5 - cy - deep))], O = [[X - px, Y - py], [hx - px, hy - py], [hx + px, hy + py], [X + px, Y + py]]; if (flip(C[0], C[P.length - 1], C[P.length]) !== flip(O[0], O[1], O[2])) O.reverse(); for (const L of [C, O]) { L.forEach((p, j) => (j ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); } } g.fill(); g.restore();
    }
    if (part === 'shadow') continue;
    g.save(); g.translate(X, Y); if (tilt) tilt(X, Y); if (a) { g.rotate(atan2(tx, -ty)); g.scale(1, max(0.12, hypot(tx, ty))); }
    g.lineCap = 'round'; for (const [c, w, d] of [['#4b3a30', 0.52, 0], ['#a98a6c', 0.2, -0.1]]) { g.strokeStyle = c; g.lineWidth = w * u; g.beginPath(); g.moveTo(d * u, 0); g.lineTo((d + 0.12) * u, -POLE * u); g.stroke(); }
    for (const [c, dx, dy, rx, ry] of [['#c3d0f6', 0.22, 0.2, 0.8, 0.3], ['#eef1ff', -0.12, 0.08, 0.66, 0.34], ['#fbf6fb', 0.2, 0.02, 0.4, 0.26]]) { g.fillStyle = c; g.beginPath(); g.ellipse(dx * u, dy * u, rx * u, ry * u, 0.1 * (i ? 1 : -1), 0, TAU); g.fill(); }
    g.scale(side, 1); g.translate(0.12 * u, -(POLE - 0.5) * u); const dull = q.state === 2 ? 0.7 : 1; for (let j = 0; j < N; j++) { const [x0, y0] = P[j], [x1, y1] = P[j + 1], l = L[j] * (side < 0 ? 0.94 : 1.04) * (1 + 0.45 * won) * dull, e = 0.05; g.fillStyle = `rgb(${RED.map((v, k) => round(min(255, v * l + (k ? 34 : 18) * max(0, l - 1) * 3))).join()})`; g.beginPath(); g.moveTo(x0 * u, y0 * u); g.lineTo((x1 + e) * u, y1 * u); g.lineTo((x1 + e) * u, (y1 + deep) * u); g.lineTo(x0 * u, (y0 + deep) * u); g.closePath(); g.fill(); }
    g.restore(); if (a && a.lay > 0) { g.save(); g.translate(X, Y); snowUp(g, u, a, POLE, q.n * 7 + i * 3, 1); g.restore(); }
  }
}

export function air(g, S, o, u, sx, sy, top, bottom, under = false) {
  if (under) return; const R = runOf(S, o); keep(() => { g.save(); drawBits(g, R, undefined, sx, sy, u, top, bottom); g.restore(); }, null, []);
}
const ICON = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><g fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M10.4 11.6C7.4 10.6 5.4 8.4 5.6 3.4M6 7.6L3 6.4M13.6 11.6C16.6 10.6 18.6 8.4 18.4 3.4M18 7.6L21 6.4"/></g><g fill="none" stroke="#6f583f" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10.4 11.6C7.4 10.6 5.4 8.4 5.6 3.4M6 7.6L3 6.4M13.6 11.6C16.6 10.6 18.6 8.4 18.4 3.4M18 7.6L21 6.4"/></g><path d="M12 10.4C9.6 10.4 8.9 12.2 9.4 14.6L10.4 19.2C10.8 21 13.2 21 13.6 19.2L14.6 14.6C15.1 12.2 14.4 10.4 12 10.4Z" fill="#5a4334" stroke="#fff" stroke-opacity=".8" stroke-width="1"/><path d="M10.6 18C10.9 20.6 13.1 20.6 13.4 18Z" fill="#efe6d8"/></svg>';
export const takes = S => { const R = RUNS.get(S); return { n: R && R.count != null ? R.count : S.world.n, icon: ICON }; };
export const falls = () => SUN, shadow = () => 'rgba(110,144,232,.62)';
