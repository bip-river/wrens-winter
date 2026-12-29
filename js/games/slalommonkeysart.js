import { keep } from './slalompalette.js';
import { noChip, pictures } from './slalomheadshow.js';
import { play, want, MONKEYS } from '../core/sfx.js';
import { bell } from './slalomsong.js';
import { openPictures } from './slalompictures.js';
import { snowGlints } from './slalomglints.js';
import { drawGate } from './slalomgates.js';
import { reliefOf, raised, keepUp } from './slalomrelief.js';
import { PICS, GATES, LAYOUT as G, BEDS, FORKS, ROLL, THIEF, BALL, DASH, dashAt, ran, sizeAt, laneX, gapTo } from './slalommonkeys.js';
import { along, carAt, deal, FIGHT, flung, gagOf, landsAt, restOf, roadOf, runAlong, spotOf, SURF, SKI, toteAt, TOTE, TRAIN } from './slalommonkeysgags.js';
import { AT, BONE, some } from './slalommonkeyacts.js';
import { boned, openMonkeys, ROUND, SHOW } from './slalommonkeyshow.js';
import { EL, HABIT, METER, STRIDE, Troop, at3, faces, onto, plainly } from './slalommonkeyshill.js';
import { cape, gathered, ribbon, trail, veil } from './slalommonkeyswool.js';
import { FLOAT, HERE, folded, living, plate, poolOf, sized, whole } from './slalommonkeyspool.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, TAU = 2 * Math.PI;
const ss = (a, b, t) => { t = clamp((t - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const hash = (n, k = 0) => { const s = Math.sin(n * 127.1 + k * 74.7 + 311.7) * 43758.5453; return s - Math.floor(s); };
const snd = f => { try { f(); } catch {  } }, pan = x => clamp((x - 50) / 70, -0.7, 0.7);
export const SNOW = '#f3f1f4', SUN = [1.45, 0.8];

const MADE = new Map(), once = (key, f) => { let v = MADE.get(key); if (v === undefined) MADE.set(key, v = typeof document === 'undefined' ? null : f()); return v; };
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const soft = color => once('soft' + color, () => keep(() => { const c = canvas(64, 64), q = c.getContext('2d'), f = q.createRadialGradient(32, 32, 0, 32, 32, 32); for (const [a, b] of [[0, 0.96], [0.45, 0.55], [0.75, 0.15], [1, 0]]) f.addColorStop(a, `rgba(${color},${b})`); q.fillStyle = f; q.fillRect(0, 0, 64, 64); return c; }, null, []));
const wisp_ = k => once('wisp' + k, () => keep(() => {
  const c = canvas(160, 160), q = c.getContext('2d'), a = soft('255,252,246'), b = soft('214,224,244'); q.globalAlpha = 0.24;
  for (let j = 0; j < 46; j++) { const t = TAU * hash(j, k), r = 46 * hash(j, k + 3) ** 0.7, s = 13 + 26 * hash(j, k + 5), x = 80 + r * Math.cos(t) * 1.1, y = 80 + r * Math.sin(t) * 0.8; q.drawImage(j % 3 ? a : b, x - s + (j % 3 ? 0 : 5), y - s + (j % 3 ? 0 : 4), 2 * s, 2 * s); }
  return c;
}, null, []));

const ACROSS = { ball: 16 }, DOWN = { ball: 5 };
const RUN = { stride: STRIDE * METER, size: 1.5 };
const RISE = { t: 0.30, go: 0.17, step: 0.95 };
const LEAP = { t: 0.34, go: 0.17 }, SIT = 0.26, SHOVE = 0.34;
function cell(g, s, n, m, c, r, u, k = 1) { if (!s) return; const w = s.im.width / n, h = s.im.height / m; g.drawImage(s.im, c * w, r * h, w, h, s.x * u * k, s.y * u * k, s.w * u * k, s.h * u * k); }
const sheet = (g, A, name, c, r, u, k) => cell(g, A.s[name], ACROSS[name], DOWN[name], c, r, u, k);
const COOL = new WeakMap(), coolOf = (s, by) => { let c = COOL.get(s); if (!c) COOL.set(s, c = keep(() => { const q = canvas(s.im.width, s.im.height), x = q.getContext('2d'); x.drawImage(s.im, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = by; x.fillRect(0, 0, q.width, q.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(s.im, 0, 0); return { ...s, im: q }; }, null, []) || s); return c; };
const TALL = { t0: [60, 9.5], t1: [56, 10.5], t2: [64, 9.8], t3: [52, 10] };
export function shadeAt(x, y) {
  let k = 0; const q = SUN[0] * SUN[0] + SUN[1] * SUN[1];
  for (const [a, b, name, z] of G.trees || []) { if (b > y + 8 || b < y - 62) continue; const T = TALL[name]; if (!T) continue; const h = ((x - a) * SUN[0] + (y - b) * SUN[1]) / q, H = T[0] * z; if (h < 9 || h > H) continue; const off = Math.abs((x - a) * SUN[1] - (y - b) * SUN[0]) / Math.sqrt(q), w = 0.72 * T[1] * z * Math.min(1, 1.15 * (1 - h / H) + 0.1) * Math.min(1, (h - 9) / 8); k = Math.max(k, ss(w + 1.2, w - 1.2, off)); if (k === 1) break; }
  return k;
}
const shadeOnce = new Map(), shadeOf = (x, y) => { const k = Math.round(x * 2) * 10000 + Math.round(y * 2); let v = shadeOnce.get(k); if (v == null) { if (shadeOnce.size > 4000) shadeOnce.clear(); shadeOnce.set(k, v = shadeAt(x, y)); } return v; };
const shadeNear = (x, y) => (shadeOf(x, y) * 2 + shadeOf(x - 2.4, y) + shadeOf(x + 2.4, y) + shadeOf(x, y - 2.4) + shadeOf(x, y + 2.4)) / 6;
const dimmer = (R, key, x, y) => { const to = shadeNear(x, y), was = R.dims[key]; return R.dims[key] = was == null || R.dt > 0.045 ? to : was + (to - was) * (1 - Math.exp(-16 * R.dt)); };
const foot = (g, x, y, u, k, much) => { const s = soft('44,54,110'); if (!s || much < 0.05) return; const a = g.globalAlpha; g.globalAlpha = a * 0.42 * much; g.drawImage(s, x - 2.3 * k * u, y - 1.25 * k * u, 5.4 * k * u, 2.3 * k * u); g.globalAlpha = a; };
const plain = (g, s, u, k = 1) => s && g.drawImage(s.im, s.x * u * k, s.y * u * k, s.w * u * k, s.h * u * k);

ROUND.rate = pictures();
const placed = g => g.getTransform() || { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
function theMonkeys(A) {
  const s = A.s.monkey; if (!ROUND.bones) { ROUND.bones = true; boned(s.im); } if (ROUND.off) return null; if (ROUND.it && ROUND.it.lost()) { ROUND.it = null; if (ROUND.lost++ > 2) { ROUND.off = true; return null; } }
  if (!ROUND.it) try { ROUND.it = openMonkeys(s.im); if (!ROUND.it || (!SHOW.any && noChip(ROUND.it.gl))) { ROUND.it = null; ROUND.off = true; } else ROUND.it.worn('scarf', folded([0.232, 0, 0.382]), BONE.head); } catch (e) { ROUND.it = null; ROUND.off = true; SHOW.why = String((e && e.message) || e); }
  return ROUND.it;
}
const stage = (R, view) => (R.stage = { who: [], cells: [], own: [], pool: null, view });
function boxOf(who) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const m of who) { const J = m.J, r = 0.15 * m.k; for (let i = 0; i < J.length; i += 3) { const x = J[i], y = -J[i + 1] * EL[0] - J[i + 2] * EL[1]; if (x - r < a) a = x - r; if (x + r > c) c = x + r; if (y - r < b) b = y - r; if (y + r > d) d = y + r; } for (const q of m.hangs || []) { const [x, y] = onto(q); a = Math.min(a, x - 2); c = Math.max(c, x + 2); b = Math.min(b, y - 2); d = Math.max(d, y + 2); } } return [a, b, c - a, d - b]; }
function piece(R, who, pad = 0) { const F = R.stage, box = boxOf(who), [x, y, w, h] = F.view; if (pad) { box[0] -= pad; box[1] -= pad; box[2] += 2 * pad; box[3] += 2 * pad; } const c = { who, box, F }; if (box[0] > x + w || box[0] + box[2] < x - 14 || box[1] > y + h || box[1] + box[3] < y - 9) return c; F.who.push(...who); F.cells.push(c); return c; }
const oneOf = (R, key, q, coat) => piece(R, [R.troop.be(key, q, coat)]);
function lay(g, c, sx, sy, u) { if (c.at && c.F.done) { const [x, y, w, h] = c.at; g.drawImage(ROUND.copy, x, y, w, h, sx(c.box[0]), sy(c.box[1]), w / c.u * u, h / c.u * u); } else if (!c.F.done) for (const m of c.who) plainly(g, m, sx, sy, u); }
const TREES = (G.trees || []).filter(([, , name]) => TALL[name]).map(([x, y, name, z]) => [x, y, TALL[name][0] * z, TALL[name][1] * z]);
function drawAll(g, R, A, sx, sy, u) {
  const F = R.stage, M = ROUND.it, T = placed(g), [x0, top, w, h] = F.view; F.done = false; if (!M) { for (const m of F.who) if (!m.high) foot(g, sx(m.x), sy(-m.y * EL[0]), u, 1.3, 1); return; }
  const rate = ROUND.rate(R.now * 1000); if (rate > 0) ROUND.slow = rate < 42 ? (ROUND.slow || 0) + 1 : 0; if (ROUND.slow > 1 && ROUND.fine > 0.62 && !SHOW.any) { ROUND.fine -= 0.12; ROUND.slow = 0; } const fine = ROUND.fine < 0.8 ? 1 : 1.3, dots = Math.min(16, T.a * u) * Math.min(1, ROUND.fine) * fine, trees = TREES.filter(t => t[1] < top + h + 8 && t[1] > top - t[2] * 0.9), shells = ROUND.fine < 0.8 || F.who.length > 16 ? 5 : 7;
  for (const c of F.cells) c.fine = fine; for (const c of F.own) { c.fine = fine; c.u = dots; c.dots = dots / fine / 2; c.shells = shells; c.trees = trees; } const hill = F.who.length ? { who: F.who, u: dots, dots: dots / fine / 2, box: F.view, trees, cells: F.cells, shells } : null; if (F.pool) { F.pool.u = Math.min(24, T.a * u) * ROUND.fine; F.pool.shells = ROUND.fine < 0.8 ? 7 : 13; }
  const size = M.frame({ time: R.now, el: EL, wind: R.calm ? [0, 0, 0] : [0.10, 0.02, 0], hill, own: F.own, pool: F.pool }); if (!size || M.lost()) return; F.done = true;
  const C = ROUND.copy || (ROUND.copy = canvas(4, 4)); if (C.width < size[0] || C.height < size[1]) { C.width = Math.max(C.width, M.canvas.width); C.height = Math.max(C.height, M.canvas.height); } const q = C.getContext('2d'); q.globalCompositeOperation = 'copy'; q.save(); q.beginPath(); q.rect(0, 0, size[0], size[1]); q.clip(); q.drawImage(M.canvas, 0, 0, size[0], size[1], 0, 0, size[0], size[1]); q.restore();
  for (const c of F.own) { const n = c.nap; for (const [k, a] of [['body', c.at], ['dark', c.shade.at]]) { const i = n[k] || (n[k] = canvas(4, 4)); if (i.width !== a[2]) i.width = a[2]; if (i.height !== a[3]) i.height = a[3]; const p = i.getContext('2d'); p.globalCompositeOperation = 'copy'; p.drawImage(C, ...a, 0, 0, a[2], a[3]); } Object.assign(n, { box: c.box, box2: c.box2, u: c.u, dots: c.dots }); }
  if (hill && hill.shade) { const a = hill.shade.at; g.save(); g.globalCompositeOperation = 'multiply'; g.imageSmoothingEnabled = true; g.drawImage(C, ...a, sx(x0), sy(top), a[2] / hill.dots * u, a[3] / hill.dots * u); g.restore(); }
}

let READY = 0;
export function meets(S, s, own = s) { const W = S.world, n = (own && own.played) || READY; READY++; W.luck = n || S.remix ? 2 + Math.floor(Math.random() * 99990) : 0; }
export const mixes = (S, r) => { S.world.dealt = deal(1 + Math.floor(r() * 99990)); };

const RUNS = new WeakMap();
function runOf(S, o) {
  const t = (S.time || 0) + (o.stop ? o.stop.t : 0); let R = RUNS.get(S);
  if (!R || t < R.t - 0.05) RUNS.set(S, R = { t, dt: 0, n: 0, shown: -1, seen: 0, bits: [], woke: [], off: [], track: [], turn: 0, fell: {}, hops: [], dims: {}, holds: {}, naps: [], poles: {}, held: null, troop: new Troop() });
  if (t !== R.t) { R.dt = Math.min(0.05, Math.max(0, t - R.t)); R.t = t; R.n++; }
  if (R.dt > 0 && R.x != null) { const f = 1 - Math.exp(-18 * R.dt), v = R.v || (R.v = [0, S.speed || 0]); if (Math.hypot(o.x - R.x, o.y - R.y) < 6) { v[0] += ((o.x - R.x) / R.dt - v[0]) * f; v[1] += ((o.y - R.y) / R.dt - v[1]) * f; } } R.v = R.v || [0, 0]; R.S = S; R.x = o.x; R.y = o.y; R.calm = !!o.calm; R.d = t - (o.back || 0); R.now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0; R.live = o.live !== false;
  return see(S, R);
}
const bits = (R, n, f) => { if (R.live) for (let j = 0; j < n; j++) R.bits.push({ at: R.d, ...f(Math.random(), Math.random(), j) }); };
const burst = (R, x, y, big, wet = false) => { if (R.live) (R.bursts || (R.bursts = [])).push({ at: R.d, x, y, big, wet, n: R.n }); };
function drawBurst(g, R, q, sx, sy, u) {
  const e = (R.d - q.at) / (q.wet ? 0.95 : 0.6), W = q.wet ? [soft('238,249,248'), soft('176,214,218')] : [soft('255,253,250'), soft('206,219,250')]; if (!(e >= 0 && e < 1) || !W[0]) return; g.save(); const a0 = g.globalAlpha;
  for (const lit of [0, 1]) for (let j = 0; j < 26; j++) {
    const h = hash(j, q.n), h2 = hash(j + 31, q.n), t = TAU * (j * 0.618), out = q.big * (0.15 + 1.1 * (j / 26) + (0.5 + 1.9 * (j / 26)) * (1 - (1 - e) ** 2.2)), high = q.big * (q.wet ? 6.5 : 3.8) * h * h2 * (3.8 * e * (1 - e)) + 0.35 * q.big, r = q.big * (0.65 + 0.75 * h2) * (0.7 + 0.8 * e);
    g.globalAlpha = a0 * clamp(e * 14, 0, 1) * (1 - e) ** 1.3 * (lit ? 0.85 : 0.6); g.drawImage(W[lit ? 0 : 1], sx(q.x + out * Math.cos(t)) - r * u, sy(q.y + 0.55 * out * Math.sin(t) - high - (lit ? 0.5 * r : 0)) - r * u, 2 * r * u, 2 * r * u);
  } g.restore();
}
const placeOf = (b, t) => { const e = t - b.at, d = b.drag || 0, q = d ? (1 - Math.exp(-d * e)) / d : e; return [b.x + b.vx * q, b.y + b.vy * q, Math.max(0, (b.z || 0) + (b.vz || 0) * e - 0.5 * (b.g || 0) * e * e), e / b.life]; };

function see(S, R) {
  if (R.shown === R.n) return R; R.shown = R.n; if (R.live && S.started) want(MONKEYS); const W = S.world, E = W.ev;
  if (R.seen > E.length) R.seen = 0;
  for (; R.seen < E.length; R.seen++) { const e = E[R.seen]; if (e[0] > R.t) break; tell(S, R, e, R.live && R.t - e[0] < 0.6); }
  const B = W.ball; if (B) roll(S, R, B);
  if (R.live && R.dt > 0) DASH.forEach((q, j) => { const w = W.dash[q.lane] === q.side ? W.beds[q.lane] : 0; if (!w || R.d - w > 3) return; const p = dashAt(W, j, R.d); if (!p || p.d < 3 || Math.random() > 14 * R.dt) return; const under = bare(p.x, p.y); bits(R, 3, (h, h2) => ({ earth: under, behind: true, x: p.x - 1.4 * p.ux, y: p.y - 0.5, z: 0.2, vx: -8 * p.ux + 14 * (h - 0.5), vy: 4 * h2, vz: 5 + 8 * h2, g: 42, drag: 1.4, r: 0.25 + 0.6 * h2 * h2, life: 0.35 + 0.3 * h, a: 0.9 })); });
  R.bits = R.bits.filter(b => R.d - b.at < b.life); if (R.bits.length > 460) R.bits.splice(0, R.bits.length - 460);
  return R;
}
const NOTE = [0, 2, 4, 5, 7, 9, 10, 9, 7, 9, 10, 11];
const bare = (x, y) => BEDS.some((b, i) => y > b.y0 - 5 && y < b.y1 + 5 && gapTo(i, x, y) < 2.6);
function tell(S, R, [at, k, a, b, c, d, e], now) {
  if (k === 'woke') {
    R.woke[a] = { at, side: b, x: d, y: e }; if (gagOf(S.world, a) === 'surf' && S.world.ride && S.world.ride.i === a) R.rider = leaper(S, a, b, S.world.ride.at, d, e);
    if (!now) return; for (const [hx, hy, , l] of G.heaps) if (l === a) bits(R, 9, (h, h2) => ({ earth: true, behind: hy < e, at: R.d + 0.1 + 0.25 * h, x: hx + 9 * (h - 0.5), y: hy + 3 * (h2 - 0.5), z: 1.5, vx: 30 * (h - 0.5), vy: 6 * h2, vz: 7 + 10 * h2, g: 34, drag: 1.2, r: 0.3 + 0.7 * h2 * h2, life: 0.5 + 0.4 * h, a: 0.85 }));
    bits(R, 64, (h, h2, j) => ({ earth: bare(d, e) && j % 4 > 0, behind: j % 3 > 0, x: d + b * (1 + 2 * h), y: e + 1.5 * h2, z: 0.4, vx: b * (16 + 46 * h2), vy: 22 + 40 * h, vz: 8 + 15 * h2 * h, g: 44, drag: 1.2, r: 0.4 + 1.0 * h2 * h2, life: 0.5 + 0.4 * h, a: 0.95 }));
    snd(() => { play('skid', { gain: 0.6, rate: 1.05, pan: pan(d) }); play('snowfall', { gain: 0.5, rate: 1.1, pan: pan(d + 14 * b) }); chatter(6, d + 14 * b, 0.55); for (let j = 1; j < 4; j++) for (let n = 0; n < 2; n++) play(MONKEYS[(j + n) % 3], { gain: 0.5 - 0.1 * j, rate: 1.15 + 0.2 * n, delay: 0.32 * j + 0.13 * n, pan: pan(d + (n ? 18 : -18)) }); });
  } else if (k === 'past') { if (now) snd(() => bell(NOTE[clamp(a, 0, 6)], { vel: 0.22 })); }
  else if (k === 'heap') { if (now) { bits(R, 40, (h, h2) => ({ earth: h > 0.3, behind: h2 > 0.4, x: a + 4 * (h - 0.5), y: b, z: 0.4, vx: 40 * (h - 0.5), vy: 10 + 30 * h2, vz: 8 + 14 * h2, g: 40, drag: 1, r: 0.4 + 1.2 * h2 * h2, life: 0.5 + 0.4 * h, a: 0.95 })); snd(() => chatter(5, a, 0.6)); } }
  else if (k === 'wade') { if (now) { bits(R, 46, (h, h2, j) => ({ behind: j % 2 > 0, water: 1, x: a + 5 * (h - 0.5), y: b + 1, z: 0.3, vx: 46 * (h - 0.5), vy: 10 + 34 * h2, vz: 12 + 20 * h2 * h, g: 52, drag: 0.8, r: 0.25 + 0.6 * h2 * h2, life: 0.5 + 0.4 * h, a: 0.8 })); snd(() => play('plunge2', { gain: 0.5, rate: 1.15, pan: pan(a) })); } }
  else if (k === 'off') { R.off[a] = { at, s: b, v: Math.max(30, S.speed) }; if (now) snd(() => { play('silk', { gain: 0.35, rate: 1.35, pan: pan(FORKS[a].x) }); play('plop1', { gain: 0.35, rate: 1.1, delay: 0.24, pan: pan(FORKS[a].x + 9 * b) }); chatter(1, FORKS[a].x, 0.45); }); }
  else if (k === 'taken' || k === 'back') { R[k] = { at, x: a, y: b }; if (now) { bits(R, 14, (h, h2) => ({ x: a + 3 * (h - 0.5), y: b, z: 1 + 2 * h2, vx: 40 * (h - 0.5), vy: 30 + 24 * h2, vz: 8 + 10 * h, g: 44, drag: 1, r: 0.25 + 0.5 * h2 * h2, life: 0.4 + 0.3 * h, a: 0.9 })); snd(() => { play('silk', { gain: 0.6, rate: k === 'back' ? 1.15 : 1.5, pan: pan(a) }); chatter(k === 'back' ? 3 : 2, a, 0.6); if (k === 'back') [4, 7, 9].forEach((n, j) => bell(n, { vel: 0.4, delay: 0.09 * j })); }); } }
  else if (k === 'bump') { if (now) { bits(R, 26, (h, h2) => ({ behind: h > 0.5, x: b + 2 * (h - 0.5), y: c, z: 0.6, vx: 46 * (h - 0.5), vy: 12 + 30 * h2, vz: 8 + 12 * h2, g: 42, drag: 1, r: 0.3 + 0.9 * h2 * h2, life: 0.45 + 0.35 * h, a: 0.95 })); snd(() => { play('plop1', { gain: 0.5, rate: 0.8, pan: pan(b) }); chatter(2, b, 0.7); }); } }
  else if (k === 'rides') { if (now) snd(() => { play('silk', { gain: 0.45, rate: 1.2, pan: pan(a) }); play('plop1', { gain: 0.4, rate: 0.9, pan: pan(a) }); chatter(4, a, 0.6); }); }
  else if (k === 'thrown') { if (now) { bits(R, 14, (h, h2) => ({ behind: true, x: b + 3 * (h - 0.5), y: c, z: 0.4, vx: a * (6 + 38 * h2), vy: 22 + 26 * h, vz: 8 + 13 * h2 * h, g: 44, drag: 1.1, r: 0.3 + 0.9 * h2 * h2, life: 0.45 + 0.35 * h, a: 0.95 })); snd(() => { play('skid', { gain: 0.5, rate: 1.15, pan: pan(b) }); chatter(2, b + 6 * a, 0.65); }); } }
  else if (k === 'pulls') { if (now) for (const n of [-1, 1]) { const p = toteAt(S.world, a, n, { d: 0 }); bits(R, 12, (h, h2) => ({ behind: h > 0.5, x: p.x - n * 2.6 + 1.4 * (h - 0.5), y: p.y + 0.2, z: 0.2, vx: 14 * (h - 0.5), vy: 4 * h2, vz: 5 + 8 * h2, g: 36, drag: 1, r: 0.2 + 0.5 * h2 * h2, life: 0.4 + 0.3 * h, a: 0.9 })); snd(() => play('plop1', { gain: 0.28, rate: 1.5 + 0.2 * n, delay: 0.04 * (n + 1), pan: pan(p.x) })); } }
  else if (k === 'fling') { if (now) bits(R, 5, (h, h2) => ({ x: b + 2 * (h - 0.5), y: c, z: 6, vx: 20 * (h - 0.5), vy: 4 * h2, vz: 3 * h2, g: 40, drag: 1.4, r: 0.12 + 0.24 * h2 * h2, life: 0.35 + 0.2 * h, a: 0.9 })); }
  else if (k === 'splat') { if (now) { const her = d === 4, z = her ? 5 : c; bits(R, her ? 34 : 30, (h, h2, n) => { const t = TAU * hash(n + R.n, 2), v = (her ? 26 : 17) * h2; return { behind: !her && Math.sin(t) < 0, x: a + 0.8 * Math.cos(t), y: b + 0.3, z, vx: v * Math.cos(t), vy: 0.6 * v * Math.sin(t) + (her ? 30 : 0), vz: 5 + 11 * h, g: 42, drag: 1.4, r: 0.18 + 0.75 * h * h, life: 0.35 + 0.4 * h2, a: 0.95 }; }); if (her || c < 1) burst(R, a, b + (her ? 0.6 : 0), her ? 1.0 : 0.7); snd(() => { play('plop1', { gain: her ? 0.6 : 0.3, rate: her ? 0.95 : 1.35, pan: pan(a) }); if (d < 4) chatter(1, a, 0.45); }); } }
  else if (k === 'eyes') { if (now) snd(() => chatter(2, 60, 0.4)); }
  else if (k === 'knock') { if (now) { bits(R, 30, (h, h2) => ({ behind: h > 0.5, x: c + 2 * (h - 0.5), y: d, z: 0.6, vx: 46 * (h - 0.5), vy: 12 + 30 * h2, vz: 8 + 12 * h2, g: 42, drag: 1, r: 0.3 + 0.9 * h2 * h2, life: 0.45 + 0.35 * h, a: 0.95 })); snd(() => { play('plop1', { gain: 0.5, rate: 0.8, pan: pan(c) }); chatter(2, c, 0.7); }); } }
  else if (k === 'gains') { if (now) snd(() => { [2, 5].slice(0, a).forEach((n, j) => bell(n, { vel: 0.3, delay: 0.09 * j })); }); }
  else if (k === 'kept') { if (now) snd(() => chatter(4, a, 0.5)); }
  else if (k === 'ball') { R.goes = at; if (now) { bits(R, 18, (h, h2) => ({ x: ROLL.x + 5 * (h - 0.5), y: ROLL.at - 2, z: 1 + 3 * h2, vx: 34 * (h - 0.5), vy: 14 + 20 * h2, vz: 6 + 12 * h, g: 46, drag: 1, r: 0.3 + 0.7 * h2 * h2, life: 0.45 + 0.3 * h, a: 0.95 })); snd(() => { play('plunge2', { gain: 0.4, rate: 0.9 }); chatter(2, 50, 0.4); }); } }
  else if (k === 'touch') {
    if (!now) return;
    bits(R, 22, (h, h2, j) => ({ behind: j % 2 > 0, x: a - c / 10 * d + (h - 0.5) * 2, y: b - d * 0.6, z: d * (0.3 + 0.9 * h2), vx: -Math.sign(c) * (6 + 22 * h) + (h2 - 0.5) * 18, vy: 34 + 26 * h, vz: 6 + 12 * h2, g: 50, drag: 1, r: 0.3 + 0.7 * h2 * h2, life: 0.4 + 0.3 * h, a: 0.95 }));
    snd(() => { play('plop1', { gain: 0.42 + 0.05 * d, rate: 1.25 - 0.12 * d, lp: 2600, pan: pan(a) }); play('mist', { gain: 0.25, rate: 1.3, pan: pan(a) }); });
  } else if (k === 'through') {
    if (!now) return; const g = ROLL.gates[a];
    if (b) { bits(R, 16, (h, h2) => ({ x: c + (h - 0.5) * 6, y: g[1], z: 1 + 6 * h2, vx: (h - 0.5) * 34, vy: 50 + 14 * h2, vz: 10 + 12 * h, g: 30, drag: 1.1, r: 0.25 + 0.5 * h2, life: 0.6 + 0.4 * h, a: 0.9 })); snd(() => bell(NOTE[a], { vel: 0.42, pan: pan(c) })); }
  }
}
function chatter(n, x, gain) { for (let j = 0; j < n; j++) play(j === 0 && n > 3 ? 'monkey4' : MONKEYS[Math.floor(3 * Math.random())], { gain: gain * (0.6 + 0.5 * Math.random()), rate: 0.9 + 0.35 * Math.random(), delay: 0.07 * j + 0.1 * Math.random(), pan: pan(x + 16 * (Math.random() - 0.5)) }); }

const UNDER = 0.42, REST = [HERE[0] - 8.6, HERE[1] - 26], IN_ = [HERE[0] + FLOAT.from[0], HERE[1] + FLOAT.from[1]], ROLLS = 2.1, DROP = 0.42;
function ballAt(S, R, then = null) {
  const B = S.world.ball; if (!B) return { x: ROLL.x, y: ROLL.at, r: BALL.r0, vx: 0, vy: 0 };
  if (!S.ended) return { x: B.x - B.vx * (S.time - R.d), y: B.y - B.vy * (S.time - R.d), r: sizeAt(B.d), vx: B.vx, vy: B.vy };
  const Q = R.last || (R.last = { x: B.x, y: B.y, vx: B.vx, vy: Math.max(30, B.vy), at: R.t }), t = then ?? R.t - Q.at + (R.calm && R.t - Q.at > 0.8 ? 7 : 0), T = ROLLS, e = clamp(t / T, 0, 1), r = sizeAt(B.d), h = [(1 + 2 * e) * (1 - e) ** 2, e * (1 - e) ** 2 * T, e * e * (3 - 2 * e), e * e * (e - 1) * T], v1 = 15;
  if (t < T) return { x: h[0] * Q.x + h[1] * Q.vx + h[2] * REST[0] + h[3] * 2, y: h[0] * Q.y + h[1] * Q.vy + h[2] * REST[1] + h[3] * v1, r, vx: (REST[0] - Q.x) * (1 - e), vy: lerp(Q.vy, v1, e) };
  const f = clamp((t - T) / DROP, 0, 1), q = t - T - DROP, m = clamp((q - UNDER) / FLOAT.drift, 0, 1), up = q > UNDER ? 0.55 * Math.exp(-1.5 * (q - UNDER)) * Math.sin(5.4 * (q - UNDER)) : 0, size = q > 0 ? FLOAT.r + (r - FLOAT.r) * Math.exp(-1.1 * q) * (1 - m * m) : r;
  if (q <= 0) return { x: lerp(REST[0], IN_[0], f), y: lerp(REST[1], IN_[1], f), r, vx: 0, vy: 12 * (1 - f), z: -(f * f) * 1.2, in: q + 0.4 * DROP };
  const w = 1 - (1 - m) ** 2.4, [a, b, c] = [(1 - w) ** 2, 2 * w * (1 - w), w * w], bob = 0.10 * Math.sin(R.now * 1.7);
  return { x: a * IN_[0] + b * (HERE[0] + FLOAT.by[0]) + c * (HERE[0] + FLOAT.to[0]), y: a * IN_[1] + b * (HERE[1] + FLOAT.by[1]) + c * (HERE[1] + FLOAT.to[1]), r: size, vx: 0, vy: 0, z: up + bob, afloat: q, in: q + 0.4 * DROP };
}
function roll(S, R, B) {
  const b = ballAt(S, R), L = R.track, p = L.at(-1); if (!p) { R.track.push([b.x, b.y, b.r]); return; }
  if (b.in > 0 && !R.plop) {
    R.plop = R.d - b.in; poolOf(R).splash = R.now - b.in; if (b.in < 0.5) {
      bits(R, 120, (h, h2, j) => { const a = TAU * h, v = 5 + 17 * h2; return { behind: j % 2 > 0, water: 1, x: IN_[0] + (3 + 2.4 * hash(j, 4)) * Math.cos(a), y: IN_[1] + (1.8 + 1.4 * hash(j, 4)) * Math.sin(a), z: 0.4, vx: v * Math.cos(a), vy: 0.6 * v * Math.sin(a), vz: 10 + 17 * hash(j, 3), g: 44, drag: 0.5, r: 0.10 + 0.34 * hash(j, 5) ** 2, life: 0.7 + 0.5 * h2, a: 0.85, wide: 1 }; });
      bits(R, 34, (h, h2, j) => { const a = TAU * h, v = 3 + 9 * h2; return { behind: j % 3 > 1, water: 1, x: IN_[0] + (2 + 2.6 * hash(j, 8)) * Math.cos(a), y: IN_[1] + (1.2 + 1.6 * hash(j, 8)) * Math.sin(a), z: 0.8, vx: v * Math.cos(a), vy: 0.6 * v * Math.sin(a), vz: 17 + 13 * hash(j, 7), g: 44, drag: 0.3, r: 0.26 + 0.40 * hash(j, 9) ** 2, life: 1.5, a: 0.95, wide: 1 }; });
      snd(() => { play('plunge2', { gain: 0.75, rate: 0.8, pan: pan(IN_[0]) }); play('snowfall', { gain: 0.3, rate: 0.9, delay: 0.1, pan: pan(IN_[0]) }); chatter(3, IN_[0], 0.32); });
      burst(R, IN_[0], IN_[1] + 1.4, 1.75, true);
    }
  }
  if (b.afloat > 0.16 && !R.up2) { R.up2 = true; if (b.afloat < 0.5) burst(R, IN_[0] + 0.3, IN_[1] + 0.4, 2.3, true); }
  if (b.y > REST[1] - 1) return;
  const d = Math.hypot(b.x - R.bx, b.y - R.by); if (d > 0 && d < 40) R.turn += d / b.r; R.bx = b.x; R.by = b.y;
  if (b.y > p[1] + 1.3 || Math.hypot(b.x - p[0], b.y - p[1]) > 1.6) { L.push([b.x, b.y, b.r]); if (L.length > 260) L.shift(); }
}
const KING = { seat: [23.5, 2133], coat: { tint: [1.05, 1.01, 0.96], pale: 1.2, long: 1.15 }, goes: 0.30, on: 1.05, jump: 0.30, up: 1.08, high: 6.2, big: 1.75, round: 4.4 };
const LEAPT = [[0, 0], [0.10, 1], [0.34, 2], [0.68, 3], [1, 4]], LANDS = [[0, 4], [0.10, 5], [0.34, 6], [0.58, 5.2], [0.80, 5.9], [1.1, 7]], along_ = (L, t) => { let i = 1; while (i < L.length - 1 && L[i][0] < t) i++; const [a, p] = L[i - 1], [b, q] = L[i]; return p + (q - p) * clamp((t - a) / (b - a), 0, 1); };
function kingAt(S, R) {
  if (S.practice && !S.ended) return null; const [X, Y] = KING.seat, Q = R.last, at = { x: X, y: Y, z: 0, key: 'king', s: KING.big }, sits_ = { ...at, name: 'lone', habit: 'stares', a: 82 }; if (!S.ended || !Q) return R.y < Y - 190 ? null : sits_;
  const t = R.t - Q.at + (R.calm && R.t - Q.at > 0.8 ? 7 : 0), b = ballAt(S, R), top = q => 1.36 * q.r, over = y => Math.max(y, R.y) + 0.2, on = { name: 'king', a: 90, s: KING.big, high: 1, key: 'king' }; if (t < KING.goes) return sits_;
  if (t < KING.on) {
    const e = t - KING.goes, T = KING.on - KING.jump, to = ballAt(S, R, KING.on), k = clamp((t - KING.goes - RISE.go) / (T - KING.goes - RISE.go), 0, 1), near = [to.x - 7.5, to.y - 1], x = lerp(X, near[0], k ** 1.3), y = lerp(Y, near[1], k ** 1.3), a = Math.atan2(near[1] - Y, near[0] - X) * 180 / Math.PI, d = Math.hypot(x - X, y - Y);
    if (e < RISE.t * 0.8) return { ...at, x, y, ...rising(e / 0.8, 1, RISE.t, a), w: strides(d, KING.big) }; if (t < T) return { ...running({ ...at, x, y, a }, d, 0.95, KING.big) };
    const j = (t - T) / KING.jump, o = ballAt(S, R, t), p = { x: lerp(near[0], o.x, j), y: lerp(near[1], o.y, j), z: top(o) * j + 4 * 2.6 * j * (1 - j), deep: over(Math.max(b.y, lerp(near[1], o.y, j))) }; return j > 0.55 ? { ...on, ...p, k: 4 } : { ...running({ ...at, ...p, a: a - 20 }, 0, 0, KING.big), leaps: j * 1.2 };
  }
  if (t < ROLLS) { if (R.kinged !== R.n) { const d = Math.max(0, R.turn - (R.kingT ?? R.turn)) * b.r; R.kinged = R.n; R.kingT = R.turn; R.steps = (R.steps || 0) + Math.min(d / KING.round, 6.5 * R.dt); } const down = t > ROLLS - 0.12; return { ...on, x: b.x + 0.4 * Math.sin(TAU * R.steps), y: b.y, z: top(b), ...(down ? { k: 0 } : { t: R.steps }), deep: over(b.y) }; }
  const w = t - ROLLS, sat = q => (dips_(q) + 0.80 * q.r) * EL[1], big = y => sized(y - HERE[1]) * 0.86 / METER, pooled = { ...on, in: 1 }; if (w < KING.up) { const j = w / KING.up, o = ballAt(S, R, ROLLS), e = ballAt(S, R, ROLLS + KING.up), y = lerp(o.y, e.y, j); return { ...pooled, x: lerp(o.x, e.x, j), y, z: lerp(top(o), sat(e), j) + 4 * KING.high * j * (1 - j), k: along_(LEAPT, j), air: j, s: lerp(KING.big, big(y), ss(0, 1, j)) }; }
  const v = w - KING.up, dip = 0.6 * Math.exp(-5 * v) * Math.sin(16 * v); return { ...pooled, x: b.x + 0.1, y: b.y, z: sat(b) - dip + (R.calm ? 0 : 0.077 * Math.sin(R.now * 1.7) * ss(0.5, 2, b.afloat)), s: big(b.y), ...(v < 1.1 ? { k: along_(LANDS, v) } : { name: 'lone', habit: 'reigns', a: 86 }) };
}
export function cut(S) {
  const R = RUNS.get(S), B = S.world.ball; if (!R || !B || !S.finish || (!R.cut && (S.ended || B.y < S.finish - 30))) return null;
  const b = ballAt(S, R), y = b.y + b.r * 0.55; if (!R.cut && y > S.finish) R.cut = { at: R.d, x: b.x, y: y - 1.7, v: b.vy, vx: b.vx };
  return R.cut ? { ...R.cut, e: Math.max(0, R.d - R.cut.at) } : { x: b.x, y: y - 1.7, e: null, v: b.vy, vx: b.vx };
}
const HEAD = [-50, -25, 0, 25, 50];
const above = (g, u, low, w) => { g.beginPath(); g.rect(-20 * u, -24 * u, 40 * u, (24 + low) * u); g.ellipse(0, low * u, w * u, 0.3 * w * u, 0, 0, Math.PI); g.clip(); };
function dips_(b) { const q = b.in - 0.4 * DROP; if (q <= 0) { const f = 1 + q / DROP; return lerp(0.9 * b.r, -0.35 * b.r, f * f); } return 0.17 * b.r + 0.02 + Math.exp(-2.1 * q) * (-0.52 * b.r * Math.cos(5.2 * q) - 0.75 * b.r * Math.sin(5.2 * q)); }
function afloat(R, b) { const a = R.turn, c = Math.cos(a), s = Math.sin(a), w = b.afloat != null ? 0.22 * b.afloat : 0, p = Math.cos(w), q = Math.sin(w); return { x: b.x - HERE[0], y: -(b.y - HERE[1]) / EL[0], z: dips_(b) + (R.calm ? 0 : 0.10 * Math.sin(R.now * 1.7)) * (b.afloat != null ? ss(0.5, 2, b.afloat) : 0), r: 0.9 * b.r, spin: [p, q, 0, -q * c, p * c, s, q * s, -p * s, c] }; }
function drawBall(g, S, R, A, sx, sy, u) {
  const b = ballAt(S, R), k = b.r / 5, a = Math.atan2(b.vx, Math.max(8, b.vy)) * 180 / Math.PI; if (b.in != null && R.stage && R.stage.pool && !ROUND.off) return;
  R.head = (R.head ?? a) + (a - (R.head ?? a)) * Math.min(1, 8 * R.dt); let r = 2; for (let j = 0; j < 5; j++) if (Math.abs(HEAD[j] - R.head) < Math.abs(HEAD[r] - R.head)) r = j;
  const c = ((Math.floor(R.turn / TAU * 16) % 16) + 16) % 16; g.save(); g.translate(sx(b.x), sy(b.y - (b.afloat != null ? b.z : 0))); g.imageSmoothingQuality = 'high';
  if (b.in != null) above(g, u, b.r * 0.1, b.r * 1.02);
  sheet(g, A, 'ball', c, r, u, k); const dim = b.in != null ? 0 : 0.8 * dimmer(R, 'ball', b.x, b.y); if (dim > 0.03 && A.s.ball) { g.globalAlpha *= dim; cell(g, coolOf(A.s.ball, '#b4c3ef'), ACROSS.ball, DOWN.ball, c, r, u, k); } g.restore();
}
function drawTrack(g, S, R, A, sx, sy, u, top, bottom) {
  const s = A.s.furrow, L = R.track, b = ballAt(S, R); if (s && L.length > 1) {
    const H = s.im.height, W = s.im.width, T = placed(g), row = y => (Math.round(sy(y) * T.d + T.f) - T.f) / T.d, all = Math.hypot(b.x - L.at(-1)[0], b.y - L.at(-1)[1]) > 0.2 && b.y > L.at(-1)[1] && b.y < REST[1] ? [...L, [b.x, b.y, b.r]] : L;
    const P = all.at(-1)[1] < REST[1] - 10 ? all : all.flatMap((p, i) => { const o = all[i - 1], n = o && p[1] > REST[1] - 10 ? Math.max(1, Math.ceil((p[1] - o[1]) / 0.25)) : 1; return Array.from({ length: n }, (_, j) => (j === n - 1 ? p : [0, 1, 2].map(c => o[c] + (p[c] - o[c]) * (j + 1) / n))); }); g.save(); g.imageSmoothingQuality = 'high'; const a0 = g.globalAlpha; let l = 0;
    for (let i = 1; i < P.length; i++) {
      const [x0, y0, r] = P[i - 1], [x1, y1] = P[i], d = Math.hypot(x1 - x0, y1 - y0); l += d; if (y1 < top - 2 || y0 > bottom + 2 || y1 - y0 < 0.4 * d) continue;
      const Y0 = row(y0), Y1 = row(y1); if (Y1 <= Y0) continue; const k = (sx(x1) - sx(x0)) / (Y1 - Y0), w = r * 0.62 * Math.min(1.5, d / (y1 - y0)), v = ((l - d) * 10) % (H - 40);
      g.save(); g.globalAlpha = a0 * clamp(i / 6, 0, 1) * ss(REST[1] - 2.2, REST[1] - 9, y0);
       g.transform(1, 0, k, 1, sx(x0) - k * Y0, 0); g.drawImage(s.im, 0, v, W, Math.max(1, d * 10), -2 * w * u, Y0, 4 * w * u, Y1 - Y0); g.restore();
    }
    g.restore();
  }
  const k = b.r / 5, dark = 1 - 0.55 * shadeOf(b.x + 2, b.y); if (b.y < REST[1] + 3 && b.y > top - 8 && b.y < bottom + 12 && dark > 0.04) { g.save(); g.globalAlpha *= dark * ss(REST[1] + 3, REST[1], b.y); g.translate(sx(b.x), sy(b.y)); plain(g, A.s.ball_s, u, k); g.restore(); }
}

const PAWS = ['handl', 'handr', 'footl', 'footr'];
function treadsOn(R, top) {
  const M = R.marks || (R.marks = { dents: [], lines: new Map() }), line = (key, x, y, w, hard) => { let L = M.lines.get(key); if (!L || Math.hypot(x - L.p.at(-1)[0], y - L.p.at(-1)[1]) > 9) { if (L) M.lines.set(key + '-' + R.n, L); M.lines.set(key, L = { w, hard, p: [[x, y]] }); } else if (Math.hypot(x - L.p.at(-1)[0], y - L.p.at(-1)[1]) > 0.8) L.p.push([x, y]); };
  for (const m of R.troop.of.values()) {
    const q = m.q; if (!q || q.in || m.seen !== R.troop.n || !m.J) continue; const on = q.name === 'ski' || q.name === 'train', d = m.wasAt ? Math.hypot(q.x - m.wasAt[0], q.y - m.wasAt[1]) : 0; m.wasAt = [q.x, q.y]; if (d > 12) { m.down = null; continue; }
    if (q.name === 'ski') { ['footl', 'footr'].forEach(b => { const [x, y] = onto([...m.where(b).slice(0, 2), 0]); line(m.key + b, x, y, 0.75, 0.75); }); continue; } if (q.name === 'train') { if (/0$/.test(m.key)) line(m.key, q.x, q.y + 0.4, 4.2, 0.42); continue; }
    const was = m.down || [], low = 0.085 * m.k; m.down = PAWS.map((b, i) => { const p = m.where(b), is = p[2] < low; if (is && was[i] === false && !on) { const [x, y] = onto([p[0], p[1], 0]); M.dents.push([x, y, (i > 1 ? 0.100 : 0.080) * m.k, m.h]); } return is; });
  }
  if (M.dents.length > 260) M.dents.splice(0, M.dents.length - 260); if (R.n % 30 === 0) { M.dents = M.dents.filter(p => p[1] > top - 6); for (const [k, L] of M.lines) if (L.p.at(-1)[1] < top - 6) M.lines.delete(k); }
}
function drawTreads(g, R, sx, sy, u, top, bottom) {
  const M = R.marks; if (!M || (!M.dents.length && !M.lines.size)) return; const dent = soft('88,114,192'), rim = soft('255,255,255'), a0 = g.globalAlpha; g.save(); g.lineCap = g.lineJoin = 'round';
  for (const { w, hard, p } of M.lines.values()) {
    if (p.length < 2 || p.at(-1)[1] < top - 4 || p[0][1] > bottom + 4) continue; const path = (dx, dy) => { g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](sx(x + dx), sy(y + dy))); g.stroke(); };
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.5 * a0 * hard; g.strokeStyle = '#ffffff'; g.lineWidth = w * u; path(0.16 * w ** 0.5, 0.10); g.globalCompositeOperation = 'multiply'; g.globalAlpha = a0; g.strokeStyle = hard > 0.6 ? '#cdd8f5' : '#e4eafa'; path(0, 0); if (w > 2) { g.lineWidth = 0.72 * w * u; g.strokeStyle = '#e6ecfb'; path(-0.12, -0.05); } g.lineWidth = Math.max(0.3 * w * u, 0.6); g.strokeStyle = hard > 0.6 ? '#b9c8ef' : '#dde5f9'; path(-0.36 * w, -0.06 * w);
  }
  for (const [x, y, r, h] of M.dents) { if (y < top - 3 || y > bottom + 3) continue; g.save(); g.translate(sx(x), sy(y)); g.scale(1, 0.72); g.rotate(-h); g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.5 * a0; g.drawImage(rim, -1.5 * r * u + 0.25 * u, -1.1 * r * u + 0.25 * u, 3 * r * u, 2.2 * r * u); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.85 * a0; g.drawImage(dent, -1.45 * r * u, -1.05 * r * u, 2.9 * r * u, 2.1 * r * u); g.restore(); }
  g.restore();
}

const SEAT = FORKS.map((f, i) => { const [x, z] = [[1, 5.6], [0.4, 5.4], [0.4, 3.6], [0, 4.6], [-0.6, 4.4]][i] || [0, 4]; return [f.x + x, z + ((f.z && f.z[0]) || 0)]; });
const HANDS = 5.9;
const legs = new Map();
function legOf(i, s) {
  const key = i * 2 + (s > 0 ? 1 : 0); if (legs.has(key)) return legs.get(key);
  const f = FORKS[i], n = FORKS[i + 1], P = [[SEAT[i][0], f.y, SEAT[i][1]], [f.x + s * (f.r + 4), f.y + 4.5, 0], [f.x + s * THIEF.out, f.y + THIEF.down, 0]];
  if (n) P.push([lerp(f.x + s * THIEF.out, n.x, 0.3), lerp(f.y + THIEF.down, n.y, 0.6), 0], [n.x, n.y - n.r - 5.5, 0], [SEAT[i + 1][0], n.y, SEAT[i + 1][1]]); else P.push([lerp(f.x + s * THIEF.out, ROLL.x, 0.6), lerp(f.y + THIEF.down, ROLL.at, 0.6), 0], [ROLL.x, ROLL.at - HANDS, 0]);
  legs.set(key, runAlong(P)); return legs.get(key);
}
const strides = (d, size = RUN.size, from = RISE.step) => d / (RUN.stride * size) + from, running = (p, d, from = 0, size = RUN.size) => ({ ...p, name: 'run', w: strides(d, size, from), s: size });
const rising = (e, s, t = LEAP.t, a = s > 0 ? 7 : 173) => ({ name: 'rise', k: clamp(e / t, 0, 1), a }), resting = () => ({ name: 'rest', a: 86 }), sits = (habit = 'gloats') => ({ name: 'lone', habit, a: 86 });
const COMES = { from: THIEF.take - 32, x: 20, y: THIEF.take - 22, near: -3.3, high: 3.1, leap: 0.70, falls: 0.24, gloats: 0.95 };
const wears = (S, R) => !!R.back || (!R.taken && (S.world.scarf > 0 || S.world.ev.some(e => e[1] === 'taken')));
function atTheTop(S, R) {
  if (R.taken) {
    const q = R.taken, L = R.away || (R.away = [runAlong([[q.x + COMES.near, q.y + 0.4, 0], [q.x - 5.5, q.y + 13, 0], [q.x - 11, q.y + 25, 0], [q.x - 21, q.y + 36, 0]]), runAlong([[q.x - 21, q.y + 36, 0], [q.x - 32, q.y + 39, 0], [q.x - 74, q.y + 42, 0]])]), e = R.d - q.at, v = R.pace || 45, [d, still] = slows(96 * e - (96 - v) * 0.26 * (1 - Math.exp(-e / 0.26)), L[0].long), down = e < COMES.falls, [x, y] = L[0].Q.at(-1);
    if (!still) return { ...running({ ...along(L[0], d), z: down ? COMES.high * (1 - (e / COMES.falls) ** 2) : 0 }, Math.max(0, d - v * COMES.falls), 0), ...(down && { leaps: 0.6 + 0.4 * e / COMES.falls }) };
    if (q.sat == null) q.sat = R.d; const w = R.d - q.sat, o = w - COMES.gloats, l = o > RISE.go ? 100 * (o - RISE.go) : 0; if (w < SIT) return { x, y, z: 0, ...resting() }; if (o < 0) return { x, y, z: 0, ...sits() }; return l >= L[1].long ? null : o < RISE.t ? { ...along(L[1], l), ...rising(o, -1, RISE.t), w: strides(l) } : running(along(L[1], l), l, RISE.step);
  }
  if (!wears(S, R) || R.y > THIEF.take + 30) return null; if (R.y < COMES.from) return { x: COMES.x, y: COMES.y, z: 0, ...sits() };
  const q = R.comes || (R.comes = { at: R.d, x: COMES.x, y: COMES.y, d: 0 }), k = clamp((R.y - COMES.from) / (THIEF.take - COMES.from), 0, 1), [vx, vy] = [R.v[0], Math.max(20, R.v[1])], T = (THIEF.take - COMES.from) / vy, left = (1 - k) * T, X = R.x + clamp(vx, -20, 20) * left + COMES.near, Y = THIEF.take + 0.4, j = clamp((k - 0.14) / 0.86, 0, 1), J = 0.86 * T, h = [(1 + 2 * j) * (1 - j) ** 2, j * j * (3 - 2 * j), j * j * (j - 1)], x = h[0] * COMES.x + h[1] * X + h[2] * J * (vx + 7), y = h[0] * COMES.y + h[1] * Y + h[2] * J * (vy + 4), dx = x - q.x, dy = y - q.y, l = Math.hypot(dx, dy);
  if (l > 0.02) { q.a = Math.atan2(dy, dx) * 180 / Math.PI; q.d += l; q.x = x; q.y = y; R.pace = vy + 4; } const e = R.d - q.at, f = clamp((k - COMES.leap) / (1 - COMES.leap), 0, 1);
  if (e < RISE.t) return { x, y, z: 0, ...rising(e, 1, RISE.t, q.a ?? 40), w: strides(q.d) }; const p = running({ x, y, z: COMES.high * (1 - (1 - f) ** 2), a: q.a ?? 40 }, q.d, RISE.step); return f > 0 ? { ...p, leaps: 0.6 * f } : { ...p, look: [R.x, R.y] };
}
function atTheBall(S, R, s) {
  if (R.pushes == null) R.pushes = R.d; const b = ballAt(S, R), at = { x: ROLL.x, y: ROLL.at - HANDS, z: 0 }, near = R.goes != null || R.y > ROLL.y0 - 30, q = R.d - R.pushes;
  if (!near) return { ...at, ...(q < SIT ? resting() : sits()) }; const w = R.goes == null ? -1 : R.d - R.goes; if (w < 0) return { ...at, name: 'wait', a: 90 };
  if (w < SHOVE) { R.left = { x: b.x, y: b.y - HANDS, at: R.goes + SHOVE }; return { ...running({ x: b.x, y: b.y - HANDS, z: 0, a: 90 }, b.y - ROLL.at, 0.68), name: 'shove' }; }
  const F = R.left || (R.left = { x: ROLL.x, y: ROLL.at - 2, at: R.d }), e = R.d - F.at;
  if (R.back) {
    const T = 0.24, to = R.stood ?? ROLL.x - s * THIEF.side, p = ss(0, 1, 0.5 * e / T) * 2, x = e < T ? lerp(F.x, to, Math.min(1, p)) : to, y = F.y + 1.2 * Math.min(1, e / T); R.stood = to;
    return e < T ? running({ x, y, z: 0, a: s > 0 ? 172 : 8 }, Math.abs(x - F.x), RISE.step) : { x, y, z: 0, ...(e - T < SIT ? resting() : sits('stares')) };
  }
  const L = R.gone || (R.gone = runAlong([[F.x, F.y, 0], [F.x - 12, F.y + 5, 0], [F.x - 34, F.y + 10, 0], [F.x - 60, F.y + 13, 0], [F.x - 100, F.y + 15, 0]])), t = Math.max(0, e - 0.1), d = 104 * (t - 0.1 * (1 - Math.exp(-t / 0.1)));
  return d >= L.long ? null : running(along(L, d), d, RISE.step);
}
function thiefAt(S, R) {
  if (!R.off.length && R.y < 260 && S.world.side.every(v => !v)) { const q = atTheTop(S, R); if (q) return q; if (wears(S, R)) return null; }
  let i = -1; for (let j = 0; j < FORKS.length; j++) if (R.off[j]) i = j; const f = R.off[i], sat = k => { const [X, Z] = SEAT[k]; return { x: X, y: FORKS[k].y, z: Z, on: k, high: 1 }; };
  if (!f) { const k = S.world.side.indexOf(0); return k < 0 ? (R.pushes == null && (R.back || S.world.scarf === 2) ? null : atTheBall(S, R, 1)) : { ...sat(k), ...sits() }; }
  const L = legOf(i, f.s), e = R.d - f.at, pace = f.v / 62, last = i === FORKS.length - 1; if (e < LEAP.go) return { ...sat(i), ...rising(e, f.s) };
  const go = e - LEAP.go, all = Math.max(0.5, (ROLL.y0 - FORKS[i].y + FORKS[i].near + THIEF.sees) / Math.max(54, f.v) - LEAP.go) * 0.92, v = last ? L.long / all : (86 - 3 * (S.world.gain || 0)) * pace;
  if (R.legs !== i) { R.legs = i; R.legD = 0; } const d = R.legD = Math.max(R.legD, last && R.goes != null ? L.long : go * v);
  if (d < L.long) { const p = along(L, d); return { ...(e < LEAP.t ? { ...p, ...rising(e, f.s), w: strides(d) } : running(p, d, RISE.step)), high: p.z > 0.4 }; }
  if (last) return atTheBall(S, R, f.s);
  if (R.lands !== i) { R.lands = i; R.landed = R.d - (go - L.long / v); } const q = R.d - R.landed;
  return { ...sat(i + 1), ...(q < SIT ? resting() : sits()) };
}
const VEIL = { from: 470, hides: 0.8, look: 1.35 }, CAPE = { on: [1, 3], from: 104, shakes: 1.5 };
function hides(S, R, T) {
  if (T.name !== 'lone' || T.on == null || wears(S, R)) return T;
  if (CAPE.on.includes(T.on)) { if (R.y < FORKS[T.on].y - CAPE.from) return T; const q = R.cape && R.cape.on === T.on ? R.cape : (R.cape = { on: T.on, at: R.d, side: R.x > T.x ? 1 : -1 }); return { ...T, name: 'cape', t: (R.d - q.at) * CAPE.shakes, side: q.side, a: 90 }; }
  if (T.on !== 0 || R.y < VEIL.from) return T; if (R.veil == null) R.veil = R.d;
  const t = R.d - R.veil, on = 0.3, all = VEIL.hides + VEIL.look, e = t < on ? -1 : (t - on) % all, k = (e - VEIL.hides) / VEIL.look, up = t < on ? 1 - ss(0, on, t) : k > 0 ? ss(0, 0.16, k) * ss(1, 0.84, k) : 0; return { ...T, name: 'veil', lift: up, look: k > 0 ? 0.75 * (ss(0.14, 0.32, k) - 2 * ss(0.44, 0.60, k) + ss(0.74, 0.86, k)) : 0 };
}
const THIEF_COAT = { tint: [0.96, 0.93, 0.88], pale: 1, red: 1.1, long: 1.05 };
function thiefItem(S, R, A, sx, sy, u, M) {
  const T0 = thiefAt(S, R); if (!T0) return null; const T = hides(S, R, T0), kind = T.name === 'veil' || T.name === 'cape' ? T.name : null, has = !wears(S, R), tugs = R.taken && R.d - R.taken.at < WOOL.tug + 0.04, dim = T.dim = dimmer(R, 'thief', T.x, T.y), m = R.troop.be('thief', { s: RUN.size, ...T }, THIEF_COAT); m.cloth = null;
  if (has && M && !tugs) {
    const A = m.teeth(), go = R.goes3 = (R.goes3 || 0) + ((T.name === 'run' || T.name === 'rise' ? 1 : 0) - (R.goes3 || 0)) * (1 - Math.exp(-(T.name === 'run' ? 14 : 7) * R.dt)), Q = !R.chain && R.whose === 'his' && R.wool, z = A[2] * EL[1];
    R.chain = trail(R.chain, A, m, R.dt, { go, wind: R.calm ? [0.8, 0] : [2.2 + 0.9 * Math.sin(R.now * 1.3), 0.5], from: Q ? Q.map(([x, y], i) => { const h = Math.max(0.5, z * (1 - i / 24)); return at3(x, y + h, h); }) : null }); if (kind) R.sheet = { kind, side: T.side, t: T.t, lift: T.lift };
    const H = R.sheet, k = R.spread = clamp((R.spread || 0) + (kind ? 1 : -1) * R.dt / (kind ? 0.34 : 0.24), 0, 1); if (H && k > 0) { const q = kind ? T : H, N = H.kind === 'cape' ? cape(m, q.t || 0, q.side > 0 ? 'l' : 'r') : veil(m, q.lift || 0, m.age); M.worn(H.kind, k < 1 ? gathered(N, H.kind, R.chain, go, k) : N); m.cloth = H.kind; } else { M.worn('ribbon', ribbon(R.chain, go)); m.cloth = 'ribbon'; } m.hangs = R.chain.p;
    R.wool = R.chain.p.map(onto); R.woolN = R.n; R.whose = 'his'; R.held = null; R.slip = null;
  } else R.chain = m.hangs = null;
  const c = piece(R, [m], m.cloth && m.cloth !== 'ribbon' ? 0.25 * m.k : 0), P = has && !m.cloth ? scarf(R, onto(m.teeth()), 'his') : null, over = P && T.name !== 'run';
  const red = (g, Q) => keep(() => { g.save(); g.translate(sx(T.x), sy(T.y)); wool(g, u, Q.map(([x, y]) => [x - T.x, y - T.y]), R.now, R.calm ? 0.3 : 1, 0.7 * dim); g.restore(); }, null, []);
  return { x: T.x, y: T.on != null ? T.y + 0.1 : tugs ? Math.max(T.y, R.y + 0.2) : T.y, tail: P && !over && !tugs ? { y: Math.min(T.y - 0.05, P[7][1] + 2.2), real: g => red(g, P) } : null, shade: T.on != null || !P ? null : g => { const [a, b] = P[7]; fallen(g, u, P, sx, sy, 1.7 + T.z, 1 - Math.max(dim, shadeNear(a + 2.5, b + 1.4))); }, real: g => {
    if (P && !over && tugs) red(g, P); if (T.on != null) { const d = soft('40,46,84'); if (d) { const a = g.globalAlpha; g.globalAlpha = a * 0.55; g.drawImage(d, sx(T.x) - 1.9 * u, sy(T.y - T.z) - 0.9 * u, 6.2 * u, 2.7 * u); g.globalAlpha = a; } }
    lay(g, c, sx, sy, u); if (over) red(g, P); else if (P) bite(g, u, P, sx, sy, 0.7 * dim);
  } };
}

const DASH_OF = new Map(DASH.map((q, j) => [q.heap * 10 + q.k, j]));
const WAYS = new Map((G.runs || []).map(([i, k, P, late]) => { let l = 0; return [i * 10 + k, Object.assign(P.map((p, j) => { if (j) l += Math.hypot(p[0] - P[j - 1][0], p[1] - P[j - 1][1]); return [...p, l]; }), { late })]; }));
const OVERS = new Map(), BOUND = 9;
function bounds(key, P) {
  let L = OVERS.get(key); if (L) return L; OVERS.set(key, L = []); const things = [...(G.sasa || []).map(([x, y, s]) => [x, y, 2.9 * s + 1.2, -0.8, 6.3 * s, 6.3 * s + 0.6]), ...(G.stones || []).map(([x, y, r]) => [x, y, r + 0.8, -0.8 * r, 1.5 * r, 1.5 * r + 0.6])];
  for (const [bx, by, w, lo, hi, high] of things) { let at = null, least = w, up = 0; for (let i = 1; i < P.length; i++) { const [a, b, l0] = P[i - 1], [c, d, l1] = P[i], n = Math.ceil((l1 - l0) / 0.7); for (let k = 0; k <= n; k++) { const t = k / Math.max(1, n), x = a + (c - a) * t, y = b + (d - b) * t, off = Math.abs(bx - x); if (off < least && by - y > lo && by - y < hi) { least = off; at = l0 + (l1 - l0) * t; up = high - Math.max(0, by - y); } } } if (at != null && at > 5 && up > 0.8) L.push([at, Math.min(7, up)]); }
  return L;
}
const lift = (L, d) => L.reduce((z, [at, high]) => Math.max(z, high * (1 - ((d - at) / BOUND) ** 2)), 0);
const holding = (R, key) => (R.holds[key] || (R.holds[key] = { t: 0, k: 0, n: -1 }));
function sleeperAt(R, i, k, x, y) {
  const h = G.heaps[i], w = R.woke[h[3]], n = hash(i * 9 + k, 3 + (R.S.world.luck || 0) % 97);
  if (!w) { const up = R.woke[h[3] - 1], t = up ? R.d - up.at - 0.25 - 0.5 * n : -1; if (t > 0 && t < 2 + n) return { f: t < 0.12 || t > 1.9 + n ? 1 : 2 }; const d = y - R.y; return { f: n < 0.3 && d > -26 - 20 * n && d < 13 && Math.abs(x - R.x) < 22 ? 1 : 0 }; }
  const m = G.kinds[h[2]].it[k], size = grown(m[2]), up = (q, a, d) => ({ name: 'rise', k: clamp(q / RISE.t, 0, 1), a, w: strides(d, size) }), pace = (d, a) => ({ name: 'run', a, w: strides(d, size) }), deg = (ux, uy) => Math.atan2(uy, ux) * 180 / Math.PI;
  const j = DASH_OF.get(i * 10 + k); if (j != null && R.S.world.dash[h[3]] === h[4]) { const p = dashAt(R.S.world, j, R.d); if (p === false) return { gone: true }; if (p) { const a = deg(p.ux, p.uy), e = p.e - 0.07; return e < 0 ? { f: 2 } : { ...p, z: lift(bounds('d' + j, DASH[j].P), p.d), s: size, e, ...(e < RISE.t && p.d < 8 ? up(e, a, p.d) : pace(p.d, a)) }; } return { f: R.d > w.at + 0.07 ? 2 : 1 }; }
  const P = WAYS.get(i * 10 + k), H = P && holding(R, i * 10 + k), t0 = R.d - w.at - (h[4] === w.side ? 0 : 0.22), e = t0 - (P ? P.late + H.t : 0); if (t0 < 0) return { f: 0 }; if (t0 < 0.07) return { f: 1 }; if (P && e < 0.07) return { f: 2 };
  if (R.rider && R.rider.i === i && R.rider.k === k) return e < 0.07 ? { f: 2 } : { gone: true };
  if (!P) return { f: e < 3 + 3 * n ? 2 : 1 };
  const d = ran(e); if (d >= P.at(-1)[2]) return { gone: true };
  const spot = d => { let l = 1; while (l < P.length - 1 && P[l][2] < d) l++; const a = P[l - 1], b = P[l], t = clamp((d - a[2]) / Math.max(0.01, b[2] - a[2]), 0, 1); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), b[0] - a[0], b[1] - a[1]]; }, [X, Y, ux, uy] = spot(d), a = deg(ux, uy), at = { x: X, y: Y, z: lift(bounds(i * 10 + k, P), d), d, s: size, e: e - 0.07 };
  if (H.n !== R.n) { H.n = R.n; const near = [1.5, 4.5, 8].some(q => { const [x, y] = spot(d + q); return Math.abs(x - R.x) < 4.2 && y > R.y - 5.5 && y < R.y + 7; }); H.k += ((near ? 1 : 0) - H.k) * (1 - Math.exp(-(near ? 26 : 9) * R.dt)); if (H.k > 0.02) H.t += H.k * R.dt; }
  if (H.k > 0.6) return { ...at, name: 'rise', k: 0.4, a, w: strides(d, size) };
  return { ...at, ...(e - 0.07 < RISE.t ? up(e - 0.07, a, d) : pace(d, a)) };
}
const LAID = [
  [[[-3.5, -1.2, 62, 'LEANS_L', 1.02], [-0.4, -2.7, 86, 'NODS', 1.10], [3.0, -1.9, 116, 'LEANS_R', 0.96], [-1.6, 0.5, -52, 'HUNCH', 0.92], [2.3, 1.0, 186, 'CURLS_L', 1.04], [-0.1, 0.9, 74, 'HUNCH', 1]], [[-3.4, -0.7, 18, 'HUNCH', 1], [-0.9, -2.6, 104, 'LEANS_R', 1], [2.6, -2.2, 82, 'NODS', 1.08], [-1.5, 1.1, -8, 'CURLS_R', 1.02], [3.0, 0.2, 152, 'HUNCH', 0.94], [0.7, -0.9, 60, 'FLAT_OUT', 1, 3.3]]],
  [[[-2.5, -0.3, 52, 'LEANS_L', 1], [0.4, -1.6, 92, 'NODS', 1.08], [2.6, 0.3, 198, 'CURLS_L', 1.02], [-0.5, 0.9, 80, 'HUNCH', 1]], [[-2.2, 0.5, -6, 'CURLS_R', 1], [-0.2, -1.6, 112, 'LEANS_R', 1.06], [2.6, -0.7, 128, 'HUNCH', 0.98], [1.3, 0.8, 60, 'HUNCH', 1.04]]],
  [[[-3.6, -0.3, 28, 'HUNCH', 1], [-1.2, -2.0, 84, 'NODS', 1.08], [1.8, -1.9, 112, 'LEANS_R', 1], [3.6, 0.6, 190, 'CURLS_L', 1.04], [0.3, 0.5, 96, 'HUNCH', 1]], [[-3.2, 0.7, -10, 'CURLS_R', 1.02], [-1.7, -1.7, 66, 'LEANS_L', 1.04], [1.2, -2.2, 96, 'NODS', 1.06], [4.0, -0.3, 142, 'HUNCH', 1.02], [1.4, 0.4, 84, 'HUNCH', 1]]],
  [[[-1.4, -0.9, 72, 'LEANS_L', 1.02], [1.4, -0.7, 102, 'NODS', 1.04], [-0.2, 0.8, 60, 'HUNCH', 1]], [[-1.4, 0.2, -14, 'CURLS_R', 1.02], [1.0, -1.1, 98, 'LEANS_R', 1.04], [1.7, 0.7, 128, 'HUNCH', 1]]],
  [[[-2.5, 0.2, 14, 'HUNCH', 0.98], [-0.5, -1.7, 76, 'LEANS_L', 1.02], [2.3, -1.1, 104, 'NODS', 1.12], [0.9, 0.8, 172, 'CURLS_L', 1.16]], [[-2.2, -0.8, 80, 'NODS', 1.04], [0.7, -1.4, 100, 'LEANS_R', 1], [2.3, 0.8, 184, 'CURLS_L', 1.10], [-0.7, 0.8, -66, 'HUNCH', 1]]],
  [[[-1.1, -0.5, 62, 'LEANS_L', 1], [1.3, -0.3, 98, 'NODS', 1.06]], [[-1.2, 0.4, -8, 'CURLS_R', 1.02], [0.9, -0.8, 94, 'LEANS_R', 1.04]]],
  [[[-3.9, 0.3, 10, 'HUNCH', 1], [-1.8, -1.4, 76, 'NODS', 1.06], [1.0, -1.5, 118, 'LEANS_R', 1], [3.3, 0.6, 192, 'CURLS_L', 1.04], [-0.5, 0.8, 80, 'HUNCH', 1]], [[-3.4, 0.6, -6, 'CURLS_R', 1.04], [-1.9, -1.4, 60, 'LEANS_L', 1], [1.1, -1.7, 94, 'HUNCH', 1.06], [3.7, -0.6, 110, 'NODS', 1.06], [-0.1, -1.0, 120, 'FLAT_OUT', 1, 3.2]]],
  [[[-1.5, -1.5, 70, 'LEANS_L', 1], [1.4, -1.8, 92, 'NODS', 1.08], [-1.7, 0.6, -62, 'HUNCH', 1], [1.4, 0.9, 188, 'CURLS_L', 1.06]], [[-1.2, -1.8, 84, 'NODS', 1.04], [1.7, -1.2, 128, 'HUNCH', 1], [-1.2, 0.9, -8, 'CURLS_R', 1.08], [1.9, 0.8, 152, 'HUNCH', 1.04]]],
], SWAP = { LEANS_L: 'LEANS_R', LEANS_R: 'LEANS_L', CURLS_L: 'CURLS_R', CURLS_R: 'CURLS_L' };
const lain = (() => {
  const all = []; return i => all[i] || (all[i] = (() => {
    const it = G.kinds[G.heaps[i][2]].it, n = i * 7 + 3, way = LAID[G.heaps[i][2]][Math.floor(2 * hash(n, 1))], turned = hash(n, 2) > 0.5, spots = way.map(([x, y, a, how, s, z = 0], j) => ({ x: (turned ? -x : x) + 0.4 * (hash(n, 10 + j) - 0.5), y: y + 0.3 * (hash(n, 20 + j) - 0.5), a: (turned ? 180 - a : a) + 16 * (hash(n, 30 + j) - 0.5), how: turned && SWAP[how] || how, s, z })), out = [], left = it.map((_, k) => k), small = k => it[k][2] < 1.2;
    const tiny = it.filter(m => m[2] < 1.2).length; spots.map((p, j) => [p, j]).sort((a, b) => b[1] - a[1]).forEach(([p, j]) => { const fits = left.filter(k => small(k) === (tiny > 0 && j >= it.length - tiny)); let best = fits[0]; for (const k of fits) if (Math.hypot(it[k][0] - p.x, it[k][1] - p.y) < Math.hypot(it[best][0] - p.x, it[best][1] - p.y)) best = k; out[best] = p; left.splice(left.indexOf(best), 1); }); return out;
  })());
})();
const grown = v => (v < 1.2 ? v * 1.12 : v);
function heapsIn(g, R, top, bottom, sx, sy, u) {
  let made = 0; const T = R.troop; G.heaps.forEach((h, i) => {
    const w = R.woke[h[3]]; if (!w && (h[1] < top - 9 || h[1] > bottom + 13) || (w && (h[1] < top - 90 || h[1] > bottom + 90))) return; const it = G.kinds[h[2]].it, z = h[5], L = lain(i), low = h[1] - z + it.reduce((v, m) => Math.max(v, m[1]), 0);
    const lies = (m, k, f, dt) => T.be('h' + (i * 10 + k), { x: h[0] + L[k].x, y: h[1] + L[k].y - z, z: L[k].z, name: 'sleep', how: L[k].how, f, a: L[k].a, s: grown(m[2]) * L[k].s, dim: shadeNear(h[0] + m[0], h[1] + m[1]) }, null, dt);
    if (!w) {
      const n = R.naps[i] || (R.naps[i] = { at: -9, wait: 0 }), old = R.now - n.at, F = it.map((m, k) => sleeperAt(R, i, k, h[0] + m[0], h[1] + m[1]).f), up = F.some(v => v > 0);
      if (!n.body || (old > (up ? 0.045 : 0.11) && made < 4) || old > 0.3) { made++; const who = it.map((m, k) => lies(m, k, F[k], n.at < 0 ? 0 : Math.min(0.15, old))), box = boxOf(who); n.at = R.now; R.stage.own.push({ nap: n, who, box, box2: [box[0] - 0.5, box[1] + 2, box[2] + 9, box[3] + 4] }); }
      R.items.push({ y: low, real: q => { if (n.body) q.drawImage(n.body, sx(n.box[0]), sy(n.box[1]), n.body.width / n.u * u, n.body.height / n.u * u); else for (let k = 0; k < it.length; k++) { const m = T.of.get('h' + (i * 10 + k)); if (m) plainly(q, m, sx, sy, u); } } }); R.dark.push(n); return;
    }
    it.forEach((m, k) => {
      const x = h[0] + m[0], y = h[1] + m[1], q = sleeperAt(R, i, k, x, y); if (q.gone) return; if (q.d == null) { const c = piece(R, [lies(m, k, q.f)]); R.items.push({ y: h[1] - z + L[k].y + (L[k].z ? 2.5 : 0), real: q => lay(q, c, sx, sy, u) }); return; }
      const down = z * (1 - ss(0, 12, q.d)), off = 1 - ss(0, 7, q.d); if (q.y < top - 12 || q.y > bottom + 12) return; const c = oneOf(R, 'h' + (i * 10 + k), { ...q, x: q.x + off * (L[k].x - m[0]), y: q.y + off * (L[k].y - m[1]) - down, z: (q.z || 0) + L[k].z * (1 - ss(0, 3, q.d)), dim: dimmer(R, 'h' + (i * 10 + k), q.x, q.y) }); R.items.push({ y: q.y, real: g => lay(g, c, sx, sy, u) });
    });
  });
}
const BRAKE = 5, slows = (d, far) => { const s = (d - far + BRAKE) / (2 * BRAKE); return s <= 0 ? [d, false, 0] : s >= 1 ? [far, true, 0] : [far - BRAKE * (1 - s) ** 2, false, 1 - s]; };
const brakes = (R, q, x, y, s, k = 1) => { if (q.braked || !R.live) return; q.braked = true; bits(R, 12, (h, h2) => ({ behind: h2 > 0.5, x: x + s * 1.2, y: y + 0.4 * (h - 0.5), z: 0.2, vx: s * (8 + 20 * h2) * k, vy: 5 * (h - 0.4), vz: (4 + 8 * h2) * k, g: 40, drag: 1.6, r: 0.2 + 0.5 * h2 * h2, life: 0.35 + 0.3 * h, a: 0.9 })); };
function hopping(R, j, [x, y, k, , s, far]) {
  const B = R.S.world.ball, on = s ? y - Math.max(R.y + 8, B ? B.y : 0) : 0; let q = R.hops[j]; if (!q) { if (s ? on > 47 - 17 * hash(j, 9) || on < -10 : y > POOL[1] - 30 || Math.abs(R.y + 16 - y) > 23 || Math.abs(R.x - x) > 15) return null; q = R.hops[j] = { at: R.d - 0.02, s: s || (x < 50 ? -1 : 1) }; if (R.live) { snd(() => chatter(1, x, 0.4)); if (s) bits(R, 8, (h, h2) => ({ behind: true, x: x + 3 * (h - 0.5), y, z: 0.4, vx: -s * 14 * h, vy: 5 * h2, vz: 7 + 9 * h2, g: 40, drag: 1.3, r: 0.25 + 0.6 * h2 * h2, life: 0.4 + 0.3 * h, a: 0.9 })); } }
  const e = R.d - q.at, t = e - RISE.go, run = t > 0 ? (s ? 52 + 13 * hash(j, 4) : 46) * (t - 0.14 * (1 - Math.exp(-t / 0.14))) : 0, [d, still, hard] = s ? slows(run, far) : [run, false, 0], size = SIZES[k], tilt = s ? -0.04 + 0.30 * hash(j, 6) : 0.12, a = (q.s > 0 ? 1 : -1) * Math.atan(tilt) * 180 / Math.PI + (q.s > 0 ? 0 : 180), at = { x: x + q.s * d, y: y + tilt * d, z: 0, s: size };
  if (hard > 0) brakes(R, q, at.x, at.y, q.s, k === 2 ? 0.66 : 1.07);
  if (still) { if (q.sat == null) q.sat = R.d; const X = x + s * far, Y = y + tilt * far, w = R.d - q.sat, tall = hash(j, 7) > 0.55, face = 86 - s * (6 + 34 * hash(j, 8)); return { ...at, x: X, y: Y, ...(w < SIT ? { ...resting(), tall } : sits(tall ? 'stands' : 'stares')), a: face, aim: B ? [B.x, B.y] : null }; }
  if (d > 60) return { gone: true };
  return e < RISE.t ? { ...at, ...rising(e, q.s, RISE.t), w: strides(d, size) } : running({ ...at, a }, d, RISE.step, size);
}
const likes = (R, j) => HABIT[Math.floor(HABIT.length * hash(j * 3 + 1, 5 + (R.S.world.luck || 0) % 89))], SIZES = [1.62, 1.56, 1.16];
const POOL = G.pool;

const LEAPS = { up: 0.17, below: 13 }, ON = { z: 3.4, y: -0.7, big: 1.0, at: [0, -0.8] };
function leaper(S, lane, side, at, x, y) {
  let best = null, d = 1e9; G.heaps.forEach((h, i) => { if (h[3] !== lane || h[4] !== side) return; G.kinds[h[2]].it.forEach((m, k) => { if (DASH_OF.has(i * 10 + k) || m[2] < 1.2) return; const X = h[0] + m[0], Y = h[1] + m[1], q = Math.hypot(X - x, 0.7 * (Y - y - LEAPS.below)); if (q < d) { d = q; best = { i, k, x: X, y: Y, way: m[3], at }; } }); });
  return best;
}
function landing(S, q) {
  const way = y => { const L = S.gates.filter(g => g.y > q.y - 60), k = L.findIndex(g => g.y > y); if (k < 0) return null; const b = L[k], a = k && L[k - 1].y > q.y ? L[k - 1] : { x: q.x, y: q.y }; return a.x + (b.x - a.x) * clamp((y - a.y) / Math.max(1, b.y - a.y), 0, 1); };
  const free = (x, y) => x > 4 && x < 96 && !BEDS.some((b, i) => gapTo(i, x, y) < 2.4 || (y > b.y0 - 8 && y < b.y1 + 8 && Math.abs(Math.abs(x - laneX(b, y)) - b.half - 13) < 14.6)) && !S.obs.some(o => Math.hypot(o.x - x, o.y - y) < o.r + 2.4) && !S.gates.some(g => Math.abs(g.y - y) < 5 && Math.abs(Math.abs(g.x - x) - g.w / 2) < 2.6) && Math.abs((way(y) ?? 999) - x) > 4.4;
  let best = null, least = 1e9; for (let down = 12; down <= 44; down += 2) for (let d = -15; d <= 15; d += 0.5) { const v = Math.abs(down - 38) + 1.4 * Math.abs(d * q.to - 8), x = q.x + d, y = q.y + down; if (v < least && free(x, y)) { least = v; best = [x, y]; } } return best || [q.x + q.to * 7, q.y + 14];
}
const FLIES = 0.62, SPRING = { t: 0.25, from: 6.2, high: 2.6 };
const seatOf = R => { const [x, y] = R.neck || [0, -2.2]; return [x + ON.at[0], -y + ON.y - 0.2]; };
function riderAt(S, R) {
  const W = S.world.ride, q = R.rider; if (!W || !q || W.at !== q.at) return null; const e = R.d - q.at - 0.07; if (e < 0) return null;
  if (W.off != null && R.d >= W.off) {
    const L = q.land || (q.land = [...landing(S, W), ...seatOf(R), Math.max(20, R.v[1])]), t = R.d - W.off, k = clamp(t / FLIES, 0, 1), o = 1 - (1 - k) ** 1.5, x = lerp(W.x + L[2], L[0], o), y = lerp(W.y + ON.y, L[1], 1 - (1 - k) ** 1.35), z = L[3] * (1 - k) + 22 * k * (1 - k), a = L[0] > W.x ? 32 : 148;
    if (k < 1) return { name: 'struck', x, y, z, a, k: 0.55 * k, turn: -2.6 * k, s: RUN.size, deep: k < 0.4 ? Math.max(y, R.y + 0.2) : y, key: 'rider', high: z > 1 }; if (!q.down) { q.down = true; if (R.live) { burst(R, x, y, 1.5); bits(R, 26, (h, h2) => ({ behind: h2 > 0.5, x: x + 3 * (h - 0.5), y, z: 0.3, vx: 26 * (h - 0.5), vy: 6 + 14 * h2, vz: 7 + 9 * h2, g: 40, drag: 1.2, r: 0.25 + 0.7 * h2 * h2, life: 0.4 + 0.35 * h, a: 0.92 })); snd(() => { play('plop1', { gain: 0.5, rate: 0.8, pan: pan(x) }); play('snowfall', { gain: 0.25, rate: 1.3, pan: pan(x) }); }); } }
    return outOfHerWay(R, 'rider' + W.at, { x, y, z: 0, ...kicks(R, t - FLIES), s: RUN.size, key: 'rider' });
  }
  const on = SURF.on - 0.07; if (e >= on) return { on: true };
  const up = on - SPRING.t; let x, y, z = 0, r = null; const go = clamp((e - LEAPS.up) / (up - LEAPS.up), 0, 1), left = Math.max(0, up - e), [hx, hy] = [R.x + R.v[0] * left, R.y + R.v[1] * left], [dx, dy] = [q.x - hx, q.y - hy], l = Math.hypot(dx, dy) || 1, w = q.dir || [dx / l, dy / l];
  if (e < up) { const p = go ** 1.5, m = Math.min(1, SPRING.from / l), X = hx + dx * m, Y = hy + dy * m; x = lerp(q.x, X, p); y = lerp(q.y, Y, p); q.last = [x - R.x, y - R.y]; }
  else { const [s, h] = seatOf(R), j = clamp((e - up) / SPRING.t, 0, 1), [a, b] = q.last || (q.last = [w[0] * SPRING.from, w[1] * SPRING.from]); x = R.x + lerp(a, s, j); y = R.y + lerp(b, ON.y, j); z = h * j + 4 * SPRING.high * j * (1 - j); r = j; }
  if (R.n !== q.n) { const a = x - (q.px ?? q.x), b = y - (q.py ?? q.y); if (Math.hypot(a, b) > 0.05) q.a = Math.atan2(b, a) * 180 / Math.PI; q.run = (q.run || 0) + Math.hypot(a, b); q.px = x; q.py = y; q.n = R.n; }
  return { key: 'rider', ...(e < 0.24 ? { x, y, z, ...rising(e, 0, 0.24, q.a ?? (R.x > q.x ? 30 : 150)), w: strides(q.run), s: RUN.size } : { ...running({ x, y, z, a: q.a ?? 60 }, q.run, RISE.step), ...(r != null && { leaps: 0.7 * r, high: 1 }), deep: r != null ? Math.max(y, R.y + 0.2) : y }) };
}
const dips = (S, R) => { const W = S.world.ride; if (!W || !R.rider || W.at !== R.rider.at) return 0; const a = R.d - W.at - SURF.on, b = W.off != null ? R.d - W.off : -1, f = t => (t > 0 && t < 0.6 ? Math.exp(-7 * t) * Math.sin(17 * t) : 0); return 0.95 * f(a) - 0.5 * f(b); };
const CROWN = 1.85, ABOARD = 1.32;
function rides(S, R) {
  const W = S.world.ride, t = R.d - W.at - SURF.on, slip = clamp(W.k / SURF.shake, 0, 1), v = R.sway || (R.sway = [0, 0]), to = clamp(-(S.vx || 0) / 60, -1, 1); v[1] += (110 * (1.35 * to - v[0]) - 6.5 * v[1]) * R.dt; v[0] += v[1] * R.dt; const up = ss(SURF.stands, SURF.stands + 0.16, t), w = R.d * (6.3 + 6 * slip), q = { x: R.x, y: R.y, z: 3.6, a: 90, high: 1, dim: 0.35 * dimmer(R, 'rides', R.x, R.y - 3) };
  const m = R.troop.be('rider', up < 0.5 ? { ...q, name: 'ride', t: R.d * 1.35, looks: t % 1.7 > 0.75 ? 1 : 0, s: ABOARD } : { ...q, name: 'surf', t: clamp(1.5 * v[0] + (0.45 + 0.5 * slip) * Math.sin(w), -1.3, 1.3), c: Math.cos(w), slip, s: ABOARD * 1.12 }); R.aboard = { c: piece(R, [m]), up, slip, at: onto([m.x, m.y, m.z]) };
}
function riding(g, u, S, R, st) {
  const q = R.aboard; if (!q) return; const v = R.sway || [0, 0], b = st && st.face, [hx, hy] = b ? [HER * b.x, HER * b.y] : neckOf(st), { up, slip } = q, spring = up > 0 && up < 1 ? Math.sin(Math.PI * up) * 0.8 : 0;
  g.save(); g.translate((hx + ON.at[0] + v[0] * (0.15 + 0.7 * slip)) * u, (hy + ON.at[1] - 0.5 * slip * (1 - up) - spring - CROWN * up) * u); g.rotate(v[0] * (0.10 + 0.40 * slip) + up * slip * 0.16 * Math.sin(R.d * 26)); g.imageSmoothingQuality = 'high'; lay(g, q.c, x => (x - q.at[0]) * u, y => (y - q.at[1]) * u, u); g.restore();
}
function outOfHerWay(R, key, q) {
  if (!q || q.on) return q; const L = R.offs || (R.offs = {}); let f = L[key];
  if (!f) { const down = q.y - R.y, vy = Math.max(20, R.v[1]), x = R.x + R.v[0] * clamp(down / vy, 0, 0.5); if (down < -1 || down > 0.5 * vy || Math.abs(q.x - x) > 4.2) return q; f = L[key] = { at: R.d, s: q.x < x ? -1 : 1, x: q.x, y: q.y }; if (R.live) { bits(R, 14, (h, h2) => ({ behind: true, x: f.x + 3 * (h - 0.5), y: f.y, z: 0.4, vx: -f.s * 16 * h, vy: 5 * h2, vz: 8 + 9 * h2, g: 40, drag: 1.3, r: 0.25 + 0.6 * h2 * h2, life: 0.4 + 0.3 * h, a: 0.9 })); snd(() => chatter(2, f.x, 0.55)); } }
  const e = R.d - f.at, t = e - 0.08, d = t > 0 ? 64 * (t - 0.10 * (1 - Math.exp(-t / 0.10))) : 0, s = q.s || RUN.size, at = { x: f.x + f.s * d, y: f.y + 0.10 * d, z: 0, s, key: q.key }; return d > 90 ? null : e < 0.20 ? { ...at, ...rising(e, f.s, 0.20), w: strides(d, s) } : running({ ...at, a: f.s > 0 ? 6 : 174 }, d, RISE.step, s);
}
const kicks = (R, t) => ({ name: 'plant', t: R.d * 1.6, hard: t < 1.6 || t % 2.6 < 0.9 ? 1 : 0, a: 60 });
const reels = (R, t) => ({ name: 'dizzy', t: R.d * 0.87, k: Math.exp(-0.12 * t), a: 85 }), legsUp = (R, t, r, own = 0) => { const lies = 0.85 + 0.75 * hash(own, 5), w = t - lies; return w < 0 ? { name: 'struck', k: clamp(t / 0.32, 0, 1), t: R.d * (0.8 + 0.5 * hash(own, 6)) + own, snow: 0.6, a: r ? 155 : 25 } : w < 1.5 + hash(own, 7) ? { ...reels(R, w), t: R.d * 0.87 + 0.37 * own, a: r ? 110 : 62 } : { ...sits(hash(own, 8) > 0.5 ? 'stands' : 'stares'), a: r ? 100 : 72 }; };
const steps = s => 0.44 * METER * s;
const TOPPLES = { by: -2, waits: 0.04, t: 0.36 }, since = (R, i, y) => { const L = R.wentBy || (R.wentBy = {}); if (L[i] == null && R.y > y + TOPPLES.by) L[i] = R.d; return L[i] == null ? -1 : R.d - L[i]; };
function totes(R, S, i, add) {
  const W = S.world, q = W.gags[i], e = q ? R.d - q.at : -1; for (const n of [-1, 1]) {
    const P = toteAt(W, i, n, q && { ...q, d: Math.max(0, q.d - q.v * Math.max(0, S.time - R.d)) }), key = 't' + i + n, s = n < 0 ? 1.74 : 1.50, by = q && q.still != null ? since(R, i, P.y) : -1, at = { x: P.x, y: P.y, z: 0, key, s };
    if (e < TOTE.wait) { add({ ...at, ...sits(n < 0 ? 'stares' : 'itches') }); continue; } if (e < TOTE.wait + TOTE.up) { add({ ...at, name: 'tote', side: n, t: 0.25, low: n < 0 ? 0 : 1, a: 90 }); continue; }
    const hit = q.hit === n && R.d >= q.hitAt ? R.d - q.hitAt : -1; if (hit >= 0) { add({ ...at, x: P.x + n * 1.6 * ss(0, 0.3, hit), ...legsUp(R, hit, n < 0 ? 1 : 0, n + 2) }); continue; }
    const fell = n > 0 && q.hit == null ? by - TOPPLES.waits : -1; if (fell > 0) { const k = 'o' + i; if (fell > TOPPLES.t * 0.8 && !R.fell[k]) { R.fell[k] = 1; burst(R, P.x - 3, P.y + 0.4, 1.2); if (R.live) snd(() => { play('plop1', { gain: 0.4, rate: 1.0, pan: pan(P.x) }); chatter(1, P.x, 0.5); }); } add({ ...at, x: P.x - 1.6 * ss(0, TOPPLES.t, fell), y: P.y + 0.5, ...legsUp(R, fell, 1, 4) }); continue; }
    const still = q.still != null ? R.d - q.still : -1, waves = n < 0 && by > 0, t = P.d / steps(s) * (n < 0 ? 1 : 1.45) + 0.25 + (n < 0 ? 0 : 0.42), out = still > 0 && by < 0.2 ? 0.22 * n * ss(0.05, 0.5, still) * (1 - ss(0, 0.2, by)) : 0; add({ ...at, low: n < 0 ? 0 : 1 - ss(0.1, 0.6, still), z: waves ? 0.5 * Math.abs(Math.sin(by * 11)) : 0, name: 'tote', side: n, t: waves ? t + by * 1.75 : t + (still >= 0 ? 0.012 * Math.sin(46 * still) * Math.exp(-3 * still) : 0), wave: out + (waves ? ss(0, 0.15, by) * Math.sin(by * 11) : n > 0 && still > 0 ? 0.20 * ss(0.1, 0.7, still) * Math.sin(still * 15) : 0), a: 90 });
  }
}
function heldFlags(S, i) {
  const W = S.world, q = W.gags[i], b = BEDS[i + 1]; if (!q || q.k !== 'tote' || !q.told) return null; const R = RUNS.get(S), t = R ? R.d : S.time, e = t - q.at - TOTE.wait - TOTE.up, k = ss(0, 0.26, e);
  return [-1, 1].map(n => {
    const P = toteAt(W, i, n, q), x0 = b.x + n * (b.half + 1.5), y0 = b.y0 - 2, m = R && R.troop.of.get('t' + i + n), id = i + '/' + n; let H = R && R.poles[id] || { x: P.x - 3, y: P.y - 1.1, a: 0.5 };
    if (m && m.state === 'tote' && m.since > 0.12) { const r = m.spot('fingr'), h = m.spot('fingl'), [ax, ay] = n < 0 ? r : h, [bx, by] = n < 0 ? h : r, l = Math.hypot(bx - ax, by - ay) || 1, dx = (bx - ax) / l, dy = (by - ay) / l; H = R.poles[id] = { x: ax - dx * 0.24 * m.k, y: ay - dy * 0.24 * m.k, a: Math.atan2(dx, -dy) }; }
    const hit = q.hit === n ? ss(0, 0.12, t - q.hitAt) : 0, by = R && q.still != null ? since(R, i, P.y) : -1, fell = n > 0 && q.hit == null ? clamp((by - TOPPLES.waits) / TOPPLES.t, 0, 1) ** 2 : 0;
    return { x: lerp(x0, H.x, k) - 0.6 * fell, y: lerp(y0, H.y, k) + 1.1 * Math.max(hit, fell), a: lerp(H.a * k * (1 - hit), -1.40, fell) };
  });
}
const HEAPS = { train: [[0.6, 2.2, 'up'], [-6.2, -0.8, 'up'], [6.0, -2.0, 'dizzy'], [6.8, 4.6, 'up'], [-4.4, 5.6, 'sits']], ski: [[5.5, 3.5, 'dizzy']] }, BIG = [1.80, 1.60, 1.70, 1.44, 1.24], SKIER = 2.04, OFF = 0.46;
const RIDES = [1, 3, 4, 0, 1], QUICK = [2.1, 1.1, 1.7, 0.9, 4.5], LEANS = [0.25, -0.8, 0.9, -0.5, 0.4];
function cars(R, S, i, add) {
  const q = S.world.gags[i], K = q.k === 'ski' ? SKI : TRAIN, n = BEDS[i + 1]; if (q.go == null || R.d < q.go) return; const back = Math.max(0, S.time - R.d), [ex, ey] = restOf(i), f = q.fell || (R.fell[i] = R.fell[i] || {});
  for (let k = 0; k < K.n; k++) {
    const at = q.hit === k ? q.hitAt : q.end != null ? landsAt(q, k) : Infinity, big = K === SKI ? SKIER : BIG[k], to = Math.sign(ex - (n ? n.x : 50)) || 1, key = 'c' + i + k;
    if (R.d < at) {
      const p = carAt(q, k, q.end != null ? R.d - q.end < 0 ? back : -(R.d - q.end) : back), vy = Math.sin(p.a * Math.PI / 180) * q.v, vx = Math.cos(p.a * Math.PI / 180) * q.v + (K === SKI ? q.vx : 0), a = Math.atan2(vy, vx) * 180 / Math.PI, inLane = n && p.y > n.y0 - 3, deep = n ? (p.y - n.y0) / (n.y1 - n.y0) : 0, late = q.end == null ? restOf(i)[3] - q.d + k * K.gap : 0;
      if (R.live && R.dt > 0 && Math.random() < 26 * R.dt) bits(R, 2, (h, h2) => ({ behind: true, x: p.x + 1.6 * (h - 0.5) - vx * 0.03, y: p.y - vy * 0.03, z: 0.2, vx: 0.2 * vx + 14 * (h - 0.5), vy: 0.2 * vy, vz: 4 + 7 * h2, g: 40, drag: 1.3, r: 0.2 + 0.5 * h2 * h2, life: 0.35 + 0.3 * h, a: 0.9 }));
      if (K === SKI) { const wild = n ? p.y > n.y1 + 4 : late < 34, wave = !wild && (n ? deep > 0.18 && deep < 0.78 : p.x < 60); add({ x: p.x, y: p.y, z: 0, name: 'ski', t: R.d * (wild ? 3.2 : 1.75), wild: wild ? 1 : 0, waves: !wild && wave && Math.abs(a - 90) < 16 ? 1 : 0, to: clamp((a - 90) / 50, -1, 1) * 0.8, a: clamp(a, 40, 140), s: big, key, slats: a * Math.PI / 180 }); }
      else { const up = (n ? inLane && p.y > n.y0 + 3 : p.x < 74) || late < 26; add({ x: p.x, y: p.y, z: 0.12 * Math.abs(Math.sin(R.d * 17 + k)), name: 'train', t: R.d * QUICK[k] + 0.31 * k, way: up ? RIDES[k] : k ? 0 : 2, own: LEANS[k], wild: late < 26 ? 1 : 0, a, s: big, key, group: 'c' + i }); }
      continue;
    }
    const own = q.hit === k, [dx, dy, how] = own ? [q.hitX > (n ? n.x : 50) ? 7 : -7, 7, 'dizzy'] : HEAPS[q.k][k].map((v, j) => (K === SKI && !j ? v * to : v)), [x0, y0] = own ? [q.hitX, q.hitY] : [ex, ey], t = R.d - at, m = clamp(t / OFF, 0, 1), x = x0 + dx * m, y = y0 + dy * m, side = dx < 0 ? 1 : 0;
    if (m < 1) { add({ x, y, z: 4 * (3.4 + 0.7 * k) * m * (1 - m), name: 'struck', k: 0.10 + 0.65 * m, a: side ? 155 : 25, s: big, turn: -TAU * m * m * (3 - 2 * m), high: 1, key }); continue; } const w = t - OFF;
    if (!f[k]) { f[k] = 1; R.marks?.dents.push([x, y + 0.3, 2.6, 0]); if (R.live && w < 0.5) { burst(R, x, y + 0.3, K === SKI || k === 0 ? 1.7 : 1.2); bits(R, 34, (h, h2) => ({ behind: h2 > 0.45, x: x + 3 * (h - 0.5), y: y + 0.4, z: 0.3, vx: 34 * (h - 0.5), vy: 4 + 16 * h2, vz: 8 + 13 * h2, g: 40, drag: 1.2, r: 0.3 + 0.9 * h2 * h2, life: 0.45 + 0.4 * h, a: 0.95 })); snd(() => { play('plop1', { gain: 0.5, rate: 0.75 + 0.12 * k, pan: pan(x) }); if (k === 0) play('snowfall', { gain: 0.4, rate: 1.1, pan: pan(x) }); chatter(1, x, 0.5); }); } }
    add(outOfHerWay(R, 'c' + i + k, { x, y, z: 0, ...(how === 'plant' ? kicks(R, w) : how === 'dizzy' ? legsUp(R, 0.55 + w, side, k + 0.4) : how === 'up' ? legsUp(R, 0.33 + w, side, k + 1) : w < 0.5 ? legsUp(R, 0.33 + w, side, k) : sits('stares')), s: big, key }));
  }
}
function loose(R, S, i) {
  const q = S.world.gags[i]; if (!q || q.k !== 'ski') return null; const own = q.hit != null, at = own ? q.hitAt : q.end; if (at == null || R.d < at) return null; const t = R.d - at, d = 15 * (1 - Math.exp(-2.6 * t)), p = own ? { x: q.hitX, y: q.hitY, a: 90 } : along({ Q: roadEnd(i) }, 1e9), a = (own ? 90 : p.a) * Math.PI / 180; return [[1, 0.10], [-1, -0.34]].map(([s, turn], j) => { const l = d * (j ? 0.72 : 1), b = a + turn * l / 15; return { x: p.x + Math.cos(a + turn * 0.5) * l - s * 0.7 * Math.sin(a), y: p.y + Math.sin(a + turn * 0.5) * l + s * 0.7 * Math.cos(a), a: b + (j ? 0.6 * ss(0, 0.8, t) : 0) }; });
}
const roadEnd = i => { const Q = roadOf(i).Q; return [Q.at(-4), Q.at(-1)]; };
const BAMBOO = [['#4f5f26', 0, 1], ['#8d9c45', -0.05, 0.80], ['#b9bd63', -0.16, 0.46], ['#e6e3a4', -0.24, 0.14]];
function slat(g, u, p, sx, sy) {
  const c = Math.cos(p.a), s = Math.sin(p.a) * 0.8, L = 5.4, w = 0.46, up = t => 1.5 * Math.max(0, (t - 0.80) / 0.20) ** 2, P = Array.from({ length: 25 }, (_, i) => { const t = i / 24, l = L * (2 * t - 1); return [sx(p.x + c * l), sy(p.y + s * l), up(t) * u, t]; }), n = Math.hypot(c, s) || 1, nx = -s / n, ny = c / n, wide = t => w * (1 - 0.5 * Math.max(0, (t - 0.88) / 0.12) ** 2) * u;
  const band = (off, k, lifted, dx = 0, dy = 0) => { g.beginPath(); for (const m of [1, -1]) for (let i = 0; i < 25; i++) { const [x, y, z, t] = P[m > 0 ? i : 24 - i], q = wide(t) * (off * 2 + m * k), X = x + nx * q + dx * (0.4 + z / u), Y = y + ny * q * 0.9 - (lifted ? z : 0) + dy * (0.4 + z / u); g[m > 0 && !i ? 'moveTo' : 'lineTo'](X, Y); } g.closePath(); g.fill(); };
  g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha *= 0.42; g.fillStyle = 'rgb(112,136,214)'; band(0, 1.05, false, SUN[0] * u * 0.7, SUN[1] * u * 0.7); g.restore();
  g.save(); const a = g.globalAlpha; for (const [color, off, k] of BAMBOO) { g.fillStyle = color; band(off, k, true); }
  for (const k of [3, 8, 13, 18]) { const [x, y, z, t] = P[k], q = wide(t) * 1.06; g.lineWidth = Math.max(0.8, 0.13 * u); g.globalAlpha = a * 0.75; g.strokeStyle = '#46541f'; g.beginPath(); g.moveTo(x + nx * q, y + ny * q * 0.9 - z); g.lineTo(x - nx * q, y - ny * q * 0.9 - z); g.stroke(); g.globalAlpha = a * 0.6; g.strokeStyle = '#d9d892'; const d = 0.13 * u; g.beginPath(); g.moveTo(x + nx * q * 0.8 + c * d, y + ny * q * 0.7 - z + s * d); g.lineTo(x - nx * q * 0.8 + c * d, y - ny * q * 0.7 - z + s * d); g.stroke(); } g.restore();
}
function mischief(R, S, A, top, bottom) {
  const O = [], W = S.world, add = q => { if (q && !q.on && q.y > top - 10 && q.y < bottom + 12) O.push(q); }; R.aboard = null; R.balls = []; const up = riderAt(S, R); if (up && up.on) rides(S, R); else add(up); R.flags = {};
  BEDS.forEach((b, i) => { const q = W.gags[i]; if (!q || q.k !== 'tote' || !q.told) return; const P = toteAt(W, i, 1, q); if (P.y < top - 10 || P.y > bottom + 12) return; const own = R.flags[i + 1] = { draw: null }; R.items.push({ y: P.y + 3, real: h => { if (own.draw) own.draw(h); own.draw = null; } }); });
  BEDS.forEach((b, i) => { const n = BEDS[i + 1], k = gagOf(W, i); if (k === 'tote' && n && n.y0 > top - 60 && n.y0 < bottom + 20) totes(R, S, i, add); if (W.gags[i] && (k === 'train' || k === 'ski') && b.y1 > top - 150) cars(R, S, i, add); }); const last = BEDS.length - 1; if (gagOf(W, last) === 'fight' && BEDS[last].y1 < bottom && BEDS[last].y1 + 64 > top) brawl(R, S, last, add); add(outOfHerWay(R, 'drifts', drifter(S, R))); if (bottom > KING.seat[1] - 10) { const k = kingAt(S, R); if (k && k.in) R.inPool = k; else add(k); } return O;
}
const fist = () => once('fist', () => keep(() => { const c = canvas(72, 72), q = c.getContext('2d'), f = q.createRadialGradient(27, 24, 2, 36, 36, 34); for (const [a, b] of [[0, '#ffffff'], [0.38, '#f3f6fe'], [0.70, '#b4c5ee'], [1, '#5d78c0']]) f.addColorStop(a, b); q.fillStyle = f; q.beginPath(); for (let i = 0; i <= 40; i++) { const t = TAU * i / 40, r = 32 + 1.6 * Math.sin(3 * t + 1) + 1.1 * Math.sin(7 * t); q.lineTo(36 + r * Math.cos(t), 36 + r * Math.sin(t)); } q.fill(); return c; }, null, []));
function pellet(g, x, y, r, v) {
  const im = fist(), d = soft('255,255,255'), e = soft('150,172,226'); if (!im) return; if (v) { const l = Math.hypot(...v) || 1; g.save(); for (let i = 5; i > 0; i--) { const k = r * (1.15 - 0.13 * i), o = i * 0.95 * r; g.globalAlpha = 0.34 - 0.05 * i; g.drawImage(e, x - v[0] / l * o - k + 0.3 * r, y - v[1] / l * o - k + 0.3 * r, 2 * k, 2 * k); g.drawImage(d, x - v[0] / l * o - k, y - v[1] / l * o - k, 2 * k, 2 * k); } g.restore(); }
  g.save(); g.imageSmoothingQuality = 'high'; g.drawImage(im, x - r, y - r, 2 * r, 2 * r); g.restore();
}
function brawl(R, S, i, add) {
  const q = S.world.gags[i], big = [1.66, 1.42, 1.58, 1.34], small = 1.32;
  FIGHT.spots.forEach((_, k) => {
    const { x, y } = spotOf(i, k), p = q && q.who[k], late = p ? Math.max(0, S.time - R.d) : 0, e = p ? Math.max(0, R.d - p.at) : 0, s = p ? p.s : 'sits', key = 'f' + k, o = p && p.s === 'aims' ? { x: R.x, y: R.y + 14 } : p && p.to != null ? (p.to < 4 ? spotOf(i, p.to) : { x: R.x, y: R.y + 24 }) : spotOf(i, (k + 2) % 4), a = clamp(Math.atan2(o.y - y, Math.abs(o.x - x)) * 180 / Math.PI, -32, 40), at = { x, y, z: 0, s: big[k], key, a: k < 2 ? a : 180 - a };
    const w = s === 'sits' ? { name: 'scoop', k: 0.8, a: k < 2 ? 40 : 140 } : s === 'scoop' ? { name: 'scoop', k: clamp(e / FIGHT.scoop, 0, 1) } : s === 'throw' ? { name: 'throw', k: clamp(e / FIGHT.throw, 0, 1), own: k } : s === 'aims' ? { name: 'throw', k: 0.32 * ss(0, 0.22, e), look: 1, own: k } : s === 'duck' ? { name: 'duck' } : s === 'hurt' ? reels(R, e) : legsUp(R, e, k < 2 ? 1 : 0, k + 6);
    add({ ...at, ...w }); const m = R.troop.of.get(key); if (!m) return;
    const [x1, y1] = m.spot('handr'), [x2, y2] = m.spot('handl'); if (s === 'sits' || (s === 'scoop' && w.k > 0.5)) R.balls.push({ y: y + 0.4, x: (x1 + x2) / 2, up: (y1 + y2) / 2, r: small * (s === 'sits' ? 1 : ss(0.45, 0.8, w.k)) }); else if ((s === 'aims' || s === 'throw') && w.k < FIGHT.lets) { const [a, b] = k === 0 ? [x2, y2] : m.spot('tipr'); R.balls.push({ y: y + 0.4, x: (x1 + a) / 2, up: (y1 + b) / 2 - (k === 0 ? 0.5 : 0.2), r: small }); }
  });
  if (q) for (const b of q.balls) { if (R.d < b.at || (b.end != null && R.d > b.end)) continue; const p = flung(b, R.d); R.balls.push({ y: p.y + 0.2, x: p.x, up: p.y - Math.max(0, p.z) * EL[1], r: small, v: [b.vx, b.vy - (b.vz - FIGHT.falls * (R.d - b.at)) * EL[1]], on: [p.x + SUN[0] * Math.max(0, p.z), p.y + SUN[1] * Math.max(0, p.z)], z: p.z }); }
}
const DRIFTS = runAlong([[-16, 928, 0], [5, 941, 0], [17, 962, 0], [20.4, 988, 0], [21.4, 1008, 0], [19, 1030, 0], [12, 1042, 0], [-2, 1047, 0], [-18, 1048, 0]]), DRIFTING = { from: 896, every: 3 };
function drifter(S, R) {
  if (!S.world.luck || S.world.luck % DRIFTING.every !== 1 || R.y < DRIFTING.from) return null; const q = R.drifts || (R.drifts = { at: R.d, v: clamp(S.speed + 4, 50, 70), late: R.y > DRIFTING.from + 30 }), t = R.d - q.at, d = q.v * t; if (q.late || d > DRIFTS.long) return null;
  const p = along(DRIFTS, d), n = Math.floor(t / 1.25); if (R.live && n !== q.n) { q.n = n; snd(() => play(MONKEYS[0], { gain: 0.3, rate: 0.42, pan: pan(p.x) })); } if (R.live && R.dt > 0 && Math.random() < 16 * R.dt) bits(R, 1, (h, h2) => ({ behind: true, x: p.x + 2 * (h - 0.5), y: p.y - 1, z: 0.2, vx: 10 * (h - 0.5), vy: 8 * h2, vz: 3 + 5 * h2, g: 40, drag: 1.3, r: 0.2 + 0.4 * h2 * h2, life: 0.35 + 0.3 * h, a: 0.9 }));
  return { x: p.x, y: p.y, z: 0, name: 'asleep', t: t * 0.45, h: faces(((t * 125 + 90) % 360) - 90), s: 1.55, key: 'drifts' };
}
function groove(g, s, x0, y0, x1, y1, u, r) {
  const l = Math.hypot(x1 - x0, y1 - y0) / u; if (!s || l < 0.3) return; const W = s.im.width, H = s.im.height, w = r * 0.62, n = Math.ceil(l / 1.2), d = l / n, a0 = g.globalAlpha, from = Math.min(6, 0.45 * l);
  g.save(); g.imageSmoothingQuality = 'high'; g.translate(x0, y0); g.rotate(Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2); if (x1 > x0) g.scale(-1, 1);
  for (let i = 0; i < n; i++) { const p = ss(0, from, (i + 0.5) * d), h = d * 10; g.globalAlpha = a0 * 0.7 * p; g.drawImage(s.im, 0, (i * h) % (H - h - 1), W, h, -2 * w * u * (0.7 + 0.3 * p), i * d * u, 4 * w * u * (0.7 + 0.3 * p), d * u + 0.3); } g.restore();
}

const SHAPE = { cols: 4, lo: -4, hi: 20 }, FAR = 1e6, eyeOf = o => [50, o.y];
const relief = () => reliefOf(PICS, openPictures(PICS).s.high, SHAPE);
function inRelief(g, R, A, sx, sy, u, top, bottom) {
  const it = relief(); if (!it) return; const T = placed(g), x0 = Math.max(PICS.x0 - 36, (-T.e / T.a - sx(0)) / u), x1 = Math.min(PICS.x1 + 36, ((g.canvas.width - T.e) / T.a - sx(0)) / u), box = [x0, top, x1 - x0, bottom - top];
  keepUp(it, R.now); it.draw(A.g, box, T.a * u, eyeOf(R), { up: [0, FAR, FAR + 1, 0], low: [FAR, FAR + 1, FAR + 2, FAR + 3], rise: [0, 1], more: [24, 30] });
  g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(it.canvas, sx(x0), sy(top), (x1 - x0) * u, (bottom - top) * u); g.restore();
}
export function ground(g, S, o, top, bottom, sx, sy, u) {
  const R = runOf(S, o), A = openPictures(PICS), T = placed(g), x0 = Math.max(-40, (-T.e / T.a - sx(0)) / u), x1 = Math.min(140, ((g.canvas.width - T.e) / T.a - sx(0)) / u); R.items = []; R.dark = []; treadsOn(R, top); stage(R, [x0, top, x1 - x0, bottom - top]); R.troop.next(R.stepped === R.n ? 0 : R.dt, [R.x, R.y]); R.stepped = R.n; R.inPool = null;
  snowGlints(g, A, R.now, sx, sy, u, top, bottom);
  keep(() => {
    inRelief(g, R, A, sx, sy, u, top, bottom); if (HERE[1] - 36 < bottom) plate(g, A, sx, sy, u); drawTrack(g, S, R, A, sx, sy, u, top, bottom); drawTreads(g, R, sx, sy, u, top, bottom);
    if (!A.s.monkey) return; const M = theMonkeys(A);
    heapsIn(g, R, top, bottom, sx, sy, u);
    const Q = thiefItem(S, R, A, sx, sy, u, M); if (Q && Q.y > top - 14 && Q.y < bottom + 16) { if (Q.shade) Q.shade(g); R.items.push(Q); if (Q.tail) R.items.push(Q.tail); }
    const B = S.world.ball && ballAt(S, R), aim = B && Math.abs(B.y - R.y) < 90 ? [B.x, B.y] : null;
    (G.lone || []).forEach((L, j) => { const [x, y, k, , s] = L; if (y < top - 8 || y > bottom + 10) return; const q = hopping(R, j, L) || { x, y, z: 0, s: SIZES[k], ...sits(s ? 'stares' : likes(R, j)), aim }; if (q.gone) return; q.dim = dimmer(R, 'l' + j, q.x, q.y); const c = oneOf(R, 'l' + j, q); R.items.push({ y: q.y, real: g => lay(g, c, sx, sy, u) }); });
    for (const q of OWN) if (q && q.y > top - 6 && q.y < bottom + 6) { g.save(); g.translate(sx(q.x), sy(q.y)); plain(g, A.s.ball_s, u, q.r / 5); g.restore(); }
    BEDS.forEach((b, i) => { const L = loose(R, S, i); if (L) for (const p of L) if (p.y > top - 6 && p.y < bottom + 6) R.items.push({ y: p.y, real: h => slat(h, u, p, sx, sy) }); });
    const groups = {}; for (const q of mischief(R, S, A, top, bottom)) { q.dim = dimmer(R, 'g' + q.key, q.x, q.y); const m = R.troop.be(q.key, q, q.key === 'king' ? KING.coat : null); if (q.group) { (groups[q.group] || (groups[q.group] = { who: [], y: -1e9 })).who.push(m); groups[q.group].y = Math.max(groups[q.group].y, q.deep ?? q.y); continue; } const c = piece(R, [m]), under = q.slats != null && ['footl', 'footr'].map(b => { const [x, y] = onto([...m.where(b).slice(0, 2), 0]); return { x: x + 1.5 * Math.cos(q.slats), y: y + 1.2 * Math.sin(q.slats), a: q.slats }; }); R.items.push({ y: q.deep ?? q.y, real: h => { if (under) for (const p of under) slat(h, u, p, sx, sy); lay(h, c, sx, sy, u); } }); }
    for (const q of R.balls) {
      if (q.on) { const k = 1 / (1 + 0.10 * q.z), d = soft('58,78,150'), w = 1.5 * u * q.r * (1.2 + 0.05 * q.z); g.save(); g.globalAlpha *= 0.8 * k * (1 - 0.6 * shadeOf(...q.on)); g.drawImage(d, sx(q.on[0]) - w, sy(q.on[1]) - 0.62 * w, 2 * w, 1.24 * w); g.restore(); }
      R.items.push({ y: q.y, real: h => pellet(h, sx(q.x), sy(q.up), q.r * u, q.v) });
    }
    for (const k in groups) { const c = piece(R, groups[k].who); R.items.push({ y: groups[k].y, real: h => lay(h, c, sx, sy, u) }); }
    if (HERE[1] - 36 < bottom) bathing(S, R, o, A, M, top, bottom, B, sx, sy, u);
    for (const n of R.dark) if (n.dark && !n.fresh) { g.save(); g.globalCompositeOperation = 'multiply'; g.drawImage(n.dark, sx(n.box2[0]), sy(n.box2[1]), n.dark.width / n.dots * u, n.dark.height / n.dots * u); g.restore(); }
    drawAll(g, R, A, sx, sy, u);
  }, null, []);
}
function bathing(S, R, o, A, M, top, bottom, B, sx, sy, u) {
  const P = poolOf(R); if (o.stop && P.stopped == null) P.stopped = R.now; const dt = P.now == null ? 0.016 : clamp(R.now - P.now, 0, 0.05), b = S.ended && R.last && B && B.in != null ? afloat(R, B) : null; P.now = R.now; living(P, dt, { ball: b, she: [R.x - HERE[0], R.y - HERE[1]], scarf: !wears(S, R) && !(S.world.scarf === 2), calm: R.calm }); const more = [];
  if (R.inPool) { const q = R.inPool, m = R.troop.be('king', { ...q, x: q.x - HERE[0], y: q.y - HERE[1], dim: 0 }, KING.coat); m.dry = false; m.wet = null; if (!R.king) { R.king = m; m.was = null; m.trails(0); } more.push(m); }
  const s = A.s, F = R.stage; if (M && s.deep && s.pool) { F.pool = whole(P, { deep: s.deep.im, plate: s.pool.im }, 1, top - HERE[1], bottom - HERE[1], more); if (F.pool) F.pool.F = F; }
  const c = F.pool, x = v => sx(HERE[0] + v), y = v => sy(HERE[1] + v); R.items.push({ y: HERE[1] - 19, real: g => { if (c && F.done) lay(g, c, x, y, u); else if (!F.done) for (const m of Object.values(P.who).sort((a, b) => b.y - a.y)) plainly(g, m, x, y, u, 0); } }); for (const m of more) R.items.push({ y: HERE[1] + 40, real: g => { if (!F.done) plainly(g, m, x, y, u); } });
  if (R.live && R.dt > 0) { for (const d of P.drops || []) bits(R, Math.round(d.n), (h, h2) => ({ water: 1, x: HERE[0] + d.x, y: HERE[1] - d.y * EL[0] + 0.3, z: 0.2, vx: 9 * (h - 0.5) * d.v, vy: 3 * (h2 - 0.5), vz: 4 + 6 * h2 * d.v, g: 40, drag: 0.8, r: 0.05 + 0.09 * h * h, life: 0.35 + 0.2 * h, a: 0.8, wide: 1 }));
    if (P.spray != null) { const [X, Y] = [HERE[0] + 14.6, HERE[1] + 11.2]; bits(R, 3, (h, h2, n) => ({ behind: h > 0.5, water: 1, x: X + 5 * (h - 0.5), y: Y + 3.2, z: 3.4 + 2 * h2, vx: (h < 0.5 ? -1 : 1) * (9 + 17 * h2), vy: 5 * (hash(n + R.n) - 0.5), vz: 5 + 11 * hash(R.n, n), g: 40, drag: 1.1, r: 0.04 + 0.08 * h2 * h2, life: 0.45 + 0.3 * h, a: 0.85, wide: 1 })); } } P.drops = [];
}
const OWN = (G.lone || []).map(([x, y, k, , s], j) => (s || y > POOL[1] - 40 || k === 2 ? null : { x: x + (x < 50 ? 5 : -5) + 1.2 * (hash(j, 1) - 0.5), y: y + 1.6 + hash(j, 2), r: 0.9 + 0.7 * hash(j, 3), c: Math.floor(16 * hash(j, 4)) }));
const LEAN = { across: 0.30, tall: 0.26, at: 0.42 };
const leans = (g, R, x, y, top, h) => { if (!R.calm) g.transform(1, 0, -LEAN.across * (x - 50) / 100, 1 - LEAN.tall * ((y - top) / h - LEAN.at), 0, 0); };
const stood = (g, o, x, y, z, sx, sy, draw) => { const it = z > 1.5 && relief(); if (it) raised(g, it, eyeOf(o), z, sx, sy, draw); else draw(); };
export function things(S, o, u, sx, sy, top, bottom) {
  const R = runOf(S, o), A = openPictures(PICS), T = [...(R.items || [])], h = bottom - top;
  (G.trees || []).forEach(([x, y, name, k, , z]) => { if (y < top - 4 || y - 70 * k > bottom) return; const s = A.s[name]; if (s) T.push({ y, real: g => stood(g, o, x, y - z, z, sx, sy, () => { g.save(); g.translate(sx(x), sy(y - z)); leans(g, R, x, y, top, h); g.imageSmoothingQuality = 'high'; plain(g, s, u, k); g.restore(); }) }); });
  FORKS.forEach((f, i) => f.rocks.forEach(([dx, dy], j) => { const x = f.x + dx, y = f.y + dy, s = A.s[`r${i}${j}`]; if (!s || y < top - 14 || y > bottom + 24) return; T.push({ y, real: g => { g.save(); g.translate(sx(x), sy(y - f.z[j])); g.imageSmoothingQuality = 'high'; plain(g, s, u); g.restore(); } }); }));
  const b = ballAt(S, R); if (b.y > top - 12 && b.y < bottom + 14) T.push({ y: b.y, real: g => drawBall(g, S, R, A, sx, sy, u) });
  for (const q of OWN) if (q && q.y > top - 6 && q.y < bottom + 6) T.push({ y: q.y, real: g => { g.save(); g.translate(sx(q.x), sy(q.y)); g.imageSmoothingQuality = 'high'; sheet(g, A, 'ball', q.c, 2, u, q.r / 5); g.restore(); } });
  if (flies(R) && R.wool) { const P = R.wool.map(q => [...q]), dim = shadeNear(P[0][0], P[0][1]); T.push({ y: Math.max(R.y, P[0][1]) + 6, real: g => keep(() => { g.save(); wool(g, u, P.map(([x, y]) => [sx(x) / u, sy(y) / u]), R.now, 1, 0.7 * dim); g.restore(); }, null, []) }); }
  if (R.bursts) { R.bursts = R.bursts.filter(q => R.d - q.at < 1 && R.d >= q.at - 0.05); for (const q of R.bursts) T.push({ y: q.y + (q.wet ? 3 : 1.5), real: g => keep(() => drawBurst(g, R, q, sx, sy, u), null, []) }); }
  if (R.bits.length) T.push({ y: R.y - 0.6, real: g => keep(() => drawBits(g, R, true, sx, sy, u, top, bottom), null, []) });
  return T;
}
function drawBits(g, R, behind, sx, sy, u, top, bottom) {
  const snow = [soft('255,252,246'), soft('196,212,250')], drops = [soft('246,253,253'), soft('96,146,156')], earth = [soft('146,120,80'), soft('84,66,42')]; if (!snow[0]) return; g.save(); g.imageSmoothingEnabled = true;
  for (const q of R.bits) {
    if (!!q.behind !== behind || R.d < q.at) continue; const [x, y, z, p] = placeOf(q, R.d), [a, b] = q.water ? drops : q.earth ? earth : snow; if (p >= 1 || y < top - 12 || y > bottom + 24) continue; const r = q.r * (1 - 0.35 * p), h = hash(q.r * 97); g.globalAlpha = clamp(q.a * (1 - p * p), 0, 1);
    if (q.water) { if (z <= 0 && R.d - q.at > 0.12) continue; const [x0, y0, z0] = placeOf(q, Math.max(q.at, R.d - 0.02 - 0.02 * h)), dx = sx(x) - sx(x0), dy = sy(y - z) - sy(y0 - z0), l = Math.hypot(dx, dy), w = Math.max(0.16, 1.15 * r) * u, e = clamp(R.d - q.at, 0, 0.06) / 0.06, A0 = g.globalAlpha * e; g.save(); g.translate(sx(x) - dx / 2, sy(y - z) - dy / 2); g.rotate(Math.atan2(dy, dx)); const L = w + 0.8 * l; g.globalAlpha = 0.55 * A0; g.drawImage(b, -L, -1.25 * w, 2 * L, 2.5 * w); g.globalAlpha = A0; g.drawImage(a, -0.9 * L, -0.85 * w, 1.8 * L, 1.7 * w); g.drawImage(a, 0.5 * L - w * 0.7, -0.75 * w, 1.4 * w, 1.5 * w); g.restore(); continue; }
    for (let j = 0, n = r > 0.9 ? 6 : r > 0.5 ? 4 : 2; j < n; j++) { const e = TAU * hash(h * 71 + j * 2.7), d = (0.2 + r) * (0.2 + 1.5 * hash(h * 41 + j)) * (0.7 + 0.8 * p) * u, m = (0.24 + 0.4 * hash(h * 13 + j * 5) ** 2) * u; g.drawImage(hash(h * 19 + j) > 0.66 ? b : a, sx(x) + d * Math.cos(e) - m, sy(y - z) + d * Math.sin(e) - m, 2 * m, 2 * m); }
  }
  g.restore();
}

export function gate(g, S, q, at) {
  const A = openPictures(PICS), s = A.s.gates; if (!s || !GATES) return; const art = { ...GATES, im: s.im, mix: 'multiply' };
  const held = q.lane > 0 && heldFlags(S, q.lane - 1); if (held) {
    const f = (h, L) => drawGate(h, S, q, { ...art, posts: () => L.map(p => [p.x, p.y, 1]) }, { ...at, lean: i => ({ ax: L[i].a, ay: 0 }) }), F = RUNS.get(S)?.flags, own = F && at.part !== 'shadow' && F[q.lane]; f(g, own ? [held[0]] : held); if (own) own.draw = h => f(h, [held[1]]); return;
  }
  if (q.fork != null) {
    const f = FORKS[q.fork], side = S.world.side[q.fork], other = x => ({ ...q, x }); let N = S, d;
    if (side) d = other(f.x - side * THIEF.out); else { d = other(f.x - THIEF.out); const e = other(f.x + THIEF.out), i = S.gates.indexOf(q); N = Object.create(S, { gates: { value: S.gates.map((v, j) => (j === i ? d : v)) } }); drawGate(g, Object.create(S, { gates: { value: S.gates.map((v, j) => (j === i ? e : v)) } }), e, art, at); }
    const R = RUNS.get(S), off = side && R?.off[q.fork]; if (side) { g.save(); g.globalAlpha *= lerp(1, 0.2, off ? ss(0, 0.3, R.d - off.at) : 1); } drawGate(g, N, side ? { ...d, state: off ? 1 : 0, at: off ? off.at : null, let: true } : d, art, side ? { ...at, lean: () => null } : at); if (!side) return; g.restore();
  }
  drawGate(g, S, q, art, at);
}

const STREAM = G.brook || [], VENTS = [...BEDS.flatMap((b, i) => [-1, 1].flatMap(s => [0, 1].map(k => [laneX(b, (b.y0 + b.y1) / 2) + s * (b.half + 13 + 9 * hash(i, s + 2 + 5 * k)), lerp(b.y0, b.y1, 0.18 + 0.45 * k + 0.2 * hash(i, s + 5 + k)), 0.42, 6.5]))), ...STREAM.slice(1, -2).filter((_, i) => i % 2 === 0).map(([x, y], j) => [x + 1.5, y + 6 * hash(j, 31), 0.5, 6.5]), ...Array.from({ length: 18 }, (_, j) => [POOL[0] - 25 + 50 * ((j * 0.618) % 1), POOL[1] - 9 + 20 * hash(j, 8), 0.29, 8.5, 20])];
export function air(g, S, o, u, sx, sy, top, bottom, under = false) {
  if (under) return; const R = runOf(S, o);
  keep(() => {
    drawBits(g, R, false, sx, sy, u, top, bottom); g.save(); g.imageSmoothingEnabled = true; const a0 = g.globalAlpha;
    const seen = S.ended && R.last ? ballAt(S, R) : null, thin = (x, y) => (seen && seen.afloat != null ? lerp(0.22, 1, ss(5, 15, Math.hypot(x - seen.x, y - seen.y + 5))) : 1);
    VENTS.forEach(([x, y, a, r, high = 30], j) => { if (y < top - 14 || y - 44 > bottom) return; const im = wisp_(j % 4); if (!im) return; for (let k = 0; k < 2; k++) { const p = (R.now * (0.11 + 0.04 * hash(j)) + k / 2 + hash(j, 6)) % 1, z = high * p ** 0.8, w = r * (0.55 + 1.5 * p); g.globalAlpha = a0 * a * Math.sin(Math.PI * p) ** 1.2 * thin(x + 9 * p * p, y - z); g.save(); g.translate(sx(x + 9 * p * p + 1.6 * Math.sin(p * 5 + j)), sy(y - z)); g.rotate((hash(j, k) - 0.5) * 2 + p); g.drawImage(im, -w * u, -w * u, 2 * w * u, 2 * w * u); g.restore(); } });
    g.restore();
  }, null, []);
}

export const green = S => { const i = BEDS.findIndex(b => S.y > b.y0 - 8 && S.y < b.y1 + 8); return i >= 0 && !(S.down > 0) && gapTo(i, S.x, S.y) < 3; };
export const falls = () => SUN, shadow = () => 'rgba(84,110,200,.56)';
export const wisp = () => ['92,112,255', 1.6];
const NEAR = { z: 2.25, below: 28, above: 14, takes: 3.6, across: 0.4 };
export function view(S, o, tall) { const e = o.stop && !o.calm ? ss(0.1, NEAR.takes, o.stop.t) : 0, end = POOL[1] + NEAR.below, z = 1 + (clamp(tall / (end - Math.min(S.y + (o.stop ? o.stop.y || 0 : 0) - NEAR.above, POOL[1] - 40)), 1, NEAR.z) - 1) * e; return e > 0 ? { e, z, top: end - tall / z, x: POOL[0] + NEAR.across } : null; }
export const muffled = S => { const y = S.y, b = S.world.beds.findIndex((v, i) => !v && y > BEDS[i].y0 - 6 && y < BEDS[i].y1 + 4); return b >= 0 && !!S.started && !S.ended; };
export function stance(S) {
  const B = S.world.ball, R = RUNS.get(S); if (!R || S.down > 0 || !B) return null; const r = sizeAt(B.d), on = B.t > 0 || (Math.abs(B.x - S.x) < r + 1 && B.y - S.y < r + 2.6 && B.y > S.y), k = R.hands = clamp((R.hands || 0) + (on ? 9 : -6) * R.dt, 0, 1); if (k < 0.02) return null;
  const q = ss(0, 1, k), a = clamp(Math.atan2(B.x - S.x, Math.max(1, B.y - S.y)), -0.7, 0.7); return { lift: 0, ln: clamp((S.vx || 0) / 62, -0.95, 0.95), cast: 1, trick: null, hold: { a, k: q, z: 2.1 } };
}

const WOOL = { n: 12, seg: 0.8, from: 0.5, to: 1.2, across: 10, slip: 0.16, tug: 0.30 }, RED = [[122, 14, 22], [206, 34, 30], [255, 98, 74]], SHADED = [0.62, 0.64, 0.86];
const shadeRed = (k, d) => { const [a, b] = k < 0.5 ? [RED[0], RED[1]] : [RED[1], RED[2]], t = k < 0.5 ? 2 * k : 2 * k - 1; return `rgb(${a.map((v, i) => Math.round((v + (b[i] - v) * t) * lerp(1, SHADED[i], d))).join(',')})`; };
const REDS = Array.from({ length: 5 }, (_, d) => Array.from({ length: 48 }, (_, i) => shadeRed(i / 47, d / 4)));
const FINE = 34;
function wool(g, u, P, t, much, dim = 0) {
  const m = WOOL.across, V = [], end = P.length - 1, C = REDS[Math.round(4 * clamp(dim, 0, 1))], at = (v, k) => { const i = Math.min(end - 1, Math.floor(v)), f = v - i, a = P[Math.max(0, i - 1)][k], b = P[i][k], c = P[i + 1][k], d = P[Math.min(end, i + 2)][k]; return 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3); };
  for (let i = 0; i <= FINE; i++) {
    const s = i / FINE, v = s * end, x = at(v, 0), y = at(v, 1), X = at(Math.min(end, v + 0.1), 0) - at(Math.max(0, v - 0.1), 0), Y = at(Math.min(end, v + 0.1), 1) - at(Math.max(0, v - 0.1), 1), l = Math.hypot(X, Y) || 1, nx = -Y / l, ny = X / l, w = lerp(WOOL.from, WOOL.to, ss(0, 0.55, s)) * (1 - 0.16 * (0.5 + 0.5 * Math.sin(8 * s - 9 * t * much))), row = [];
    for (let j = 0; j <= m; j++) { const c = 2 * j / m - 1, z = Math.sin(8.5 * s - 13 * t * much + 1.7 * c) * 0.6 * s + Math.sin(3.6 * c + 3 * s - 5 * t) * 0.34 * (0.5 + 0.5 * s); row.push([x + nx * c * w * (1 - 0.12 * Math.abs(z)) + 0.25 * z * s, y + ny * c * w - 0.5 * z * s, z]); }
    V.push(row);
  }
  g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = Math.max(0.5, 0.05 * u); const red = k => C[Math.round(clamp(k, 0, 1) * 47)], [L, M] = [V[FINE], V[FINE - 2]];
  for (let j = 0; j <= m; j += 1) { const [x, y, z] = L[j], [a, b] = M[j], l = Math.hypot(x - a, y - b) || 1, q = 0.75 + 0.25 * hash(j, 3), k = 0.42 + 0.3 * z; g.strokeStyle = red(k); g.lineWidth = 0.17 * u; g.beginPath(); g.moveTo(x * u, y * u); g.quadraticCurveTo((x + 0.5 * q * (x - a) / l) * u, (y + 0.5 * q * (y - b) / l) * u, (x + q * (x - a) / l + 0.16 * Math.sin(9 * t + j)) * u, (y + q * (y - b) / l + 0.12) * u); g.stroke(); }
  g.lineWidth = Math.max(0.5, 0.05 * u);
  for (let i = 0; i < FINE; i++) for (let j = 0; j < m; j++) {
    const a = V[i][j], b = V[i][j + 1], c = V[i + 1][j + 1], d = V[i + 1][j], up = (a[2] + b[2] - c[2] - d[2]) * 2.1 + (a[2] + d[2] - b[2] - c[2]) * 1.35, f = red(0.5 + 0.62 * up + 0.1 * (a[2] + c[2]) - (i > FINE - 6 && i < FINE - 3 ? 0.3 : 0));
    g.fillStyle = f; g.strokeStyle = f; g.beginPath(); g.moveTo(a[0] * u, a[1] * u); g.lineTo(b[0] * u, b[1] * u); g.lineTo(c[0] * u, c[1] * u); g.lineTo(d[0] * u, d[1] * u); g.closePath(); g.fill(); g.stroke();
  }
}
function bite(g, u, P, sx, sy, dim) { const [x, y] = P[0], C = REDS[Math.round(4 * clamp(dim, 0, 1))]; g.save(); g.translate(sx(x), sy(y)); for (const [c, w, a, b] of [[12, 0.62, 0.62, 0.42], [30, 0.36, 0.55, 0.32]]) { g.strokeStyle = C[c]; g.lineWidth = w * u; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-a * u, b * u); g.quadraticCurveTo(-0.2 * u, -0.1 * u, 0, 0); g.quadraticCurveTo(0.2 * u, -0.1 * u, a * u, b * u); g.stroke(); } g.restore(); }
function fallen(g, u, P, sx, sy, high, k) { if (k < 0.04) return; g.save(); const a = g.globalAlpha; g.globalCompositeOperation = 'multiply'; g.strokeStyle = 'rgb(84,110,200)'; g.lineCap = 'butt'; g.lineJoin = 'round'; const Q = P.map(([x, y]) => [sx(x + SUN[0] * high), sy(y + (high > 2 ? high - 1.7 : 0) + SUN[1] * high)]), n = Q.length - 1; for (const [w, d] of [[1.35, 0.20], [0.85, 0.24]]) for (let i = 1; i <= n; i++) { g.globalAlpha = a * d * k * Math.min(1, i / 3, (n + 0.6 - i) / 1.5); g.lineWidth = w * (0.55 + 0.45 * Math.min(1, i / 5)) * u; g.beginPath(); g.moveTo(...Q[i - 1]); g.lineTo(...Q[i]); g.stroke(); } g.restore(); }
const flies = R => R.slip && R.whose === 'hers' && R.slip.far > 12 && R.d - R.slip.at < R.slip.t;
const HER = 1.4, neckOf = st => { const a = st && st.tie || { x: 0, y: -1.2 }, b = st && st.face; return b ? [lerp(a.x, HER * b.x, 0.12), lerp(a.y, HER * b.y, 0.12)] : [a.x, a.y]; };
const STILL = { his: { a: 0.34, l: 0.96, stir: 0.8, side: 0.45 }, hers: { a: 0.75, l: 0.58, stir: 0.2, side: 0 } };
function scarf(R, A, whose, waits = false) {
  let Q = R.wool; if (Q && R.woolN === R.n) return Q; R.woolN = R.n; const t = STILL[whose], dt = R.dt;
  if (Q && R.whose !== whose) { const x = Q[0][0] - A[0], y = Q[0][1] - A[1], far = Math.hypot(x, y); R.slip = { at: R.d, x, y, far, t: clamp(far / 62, WOOL.slip, 0.7) }; R.held = null; } R.whose = whose; const s = R.slip, k = s ? 1 - ss(0, s.t, R.d - s.at) : 0, X = A[0] + (k && s.x * k), Y = A[1] + (k && s.y * k - 0.7 * s.far * k * (1 - k));
  const V = R.gust || (R.gust = [0, 0]), H = R.held; if (H && dt > 0) { const f = 1 - Math.exp(-14 * dt); V[0] += ((A[0] - H[0]) / dt - V[0]) * f; V[1] += ((A[1] - H[1]) / dt - V[1]) * f; } R.held = [...A];
  if (Q && whose === 'his' && R.taken && R.d - R.taken.at < WOOL.tug) {
    const [nx, ny] = R.neck || [0, -2], N = [R.x + nx, R.y + ny], l = Math.hypot(N[0] - A[0], N[1] - A[1]); R.lay = { a: Math.atan2(N[1] - A[1], N[0] - A[0]), l: Math.max(WOOL.seg * 0.7, l / WOOL.n) }; return R.wool = Q.map((_, i) => { const t = i / WOOL.n, w = 0.35 * Math.sin(Math.PI * t) * Math.sin(R.d * 55 + 5 * t); return [lerp(A[0], N[0], t) + w, lerp(A[1], N[1], t) + 0.6 * Math.sin(Math.PI * t) * clamp(1 - l / 14, 0, 1) + w]; });
  }
  const v = Math.hypot(...V), go = ss(5, 42, v), to = go > 0.5 ? Math.atan2(-V[1], -V[0]) + t.side : t.a, L1 = WOOL.seg * lerp(t.l, 1, go);
  if (!Q || Math.hypot(Q[0][0] - X, Q[0][1] - Y) > 16) { const a = whose === 'hers' && !waits ? -Math.PI / 2 : t.a, l = WOOL.seg * (waits ? t.l : 1); R.lay = { a, l }; return R.wool = Array.from({ length: WOOL.n + 1 }, (_, i) => [X + Math.cos(a) * l * i, Y + Math.sin(a) * l * i]); }
  const q = R.lay || (R.lay = { a: Math.atan2(Q[1][1] - Q[0][1], Q[1][0] - Q[0][0]), l: WOOL.seg }), turn = Math.atan2(Math.sin(to - q.a), Math.cos(to - q.a)); q.a += turn * (1 - Math.exp(-(go > 0.5 ? 16 : 8) * dt)); q.l += (L1 - q.l) * (1 - Math.exp(-4 * dt));
  const c = Math.cos(q.a), e = Math.sin(q.a), f = 1 - Math.exp(-dt * (4 + 15 * go)), stir = (R.calm ? 0.4 : 1) * (0.16 + 0.3 * go) * lerp(t.stir, 1, go); Q[0][0] = X; Q[0][1] = Y;
  for (let i = 1; i < Q.length; i++) { const a = Q[i - 1], b = Q[i], w = stir * Math.sin(R.now * (5 + 6 * go) - i * 0.95) * i / Q.length * 1.6; b[0] += (a[0] + c * q.l - e * w - b[0]) * f; b[1] += (a[1] + e * q.l + c * w - b[1]) * f; const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; b[0] = a[0] + dx / d * q.l; b[1] = a[1] + dy / d * q.l; }
  return Q;
}
export function shown(g, u, S, draw, st) {
  const R = RUNS.get(S), W = S.world.ride, on = R && W && W.off == null && R.rider && R.rider.at === W.at && R.d >= W.at + SURF.on; if (R) { const b = st && st.face; R.neck = b ? [HER * b.x, HER * b.y] : neckOf(st); }
  const d = R ? dips(S, R) : 0, her = q => { if (!d) return draw(q); q.save(); q.translate(0, d * u); draw(q); q.restore(); }, rides = () => { g.save(); g.translate(0, d * u); riding(g, u, S, R, st); g.restore(); };
  if (!R || !wears(S, R)) { her(g); if (on) keep(rides, null, []); return; }
  const [nx, ny] = neckOf(st), P0 = scarf(R, [R.x + nx, R.y + ny], 'hers', !S.started); if (flies(R)) { her(g); if (on) keep(rides, null, []); return; }
  const P = P0.map(([x, y]) => [x - R.x, y - R.y]), dim = dimmer(R, 'hers', R.x, R.y - 3);
  keep(() => fallen(g, u, P, x => x * u, y => y * u, 1.7, 1 - 0.7 * dim), null, []); her(g);
  keep(() => { g.save(); wool(g, u, P, R.now, R.calm ? 0.3 : 0.35 + 0.65 * clamp(S.speed / 60, 0, 1), 0.6 * dim); g.restore(); if (on) rides(); }, null, []);
}
