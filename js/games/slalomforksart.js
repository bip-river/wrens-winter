import { keep } from './slalompalette.js';
import { PENGUIN, play, want } from '../core/sfx.js';
import { openPictures, inShade } from './slalompictures.js';
import { bell } from './slalomsong.js';
import { drawGate } from './slalomgates.js';
import { gateArt } from './slalomworlds.js';
import { leans, press } from './slalomforksflags.js';
import { PICS, LAY as G } from './slalomforkslay.js';
import { FORKS, middle, half, walled, comes } from './slalomforks.js';
import { LENS, blurred, lens, seen } from './slalomlens.js';
import { cameraOf } from './slalomdepth.js';
import { UNITS, penguinAt, penguinMove } from './slalompenguin.js';
import { VIEW, thePenguin } from './slalompenguinshow.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const snd = f => { try { f(); } catch {  } };
const pan = x => clamp((x - 50) / 60, -0.7, 0.7);

const SUN = [1.12, 0.34];
const SHADE = 'rgba(16,62,132,.46)';
const SLED = { p: 12, cols: 7, w: 16.5, h: 18.5, x: 8.25, y: 10.5, n: 49, from: -120 }, STONE = { p: 12, cols: 12, w: 6, h: 6.5, x: 3, y: 4.2, n: 36, kinds: 3 }, TURNS = [20, 110, 200, 290], PETREL = { p: 12, cols: 7, w: 13, h: 11, x: 6.5, y: 6.5 }, CAMPER = { p: 12, cols: 8, w: 8, h: 13.5, x: 4, y: 12.2, n: 8 }, FIRE = { p: 9, cols: 6, w: 13, h: 42, x: 6.5, y: 36, n: 6 }, SMOKE = { p: 8, cols: 3, w: 12, h: 12, x: 6, y: 6 }, BURST = { p: 7, cols: 6, w: 40, h: 40, x: 20, y: 24, n: 12, dt: 0.06 }, CRATER = { p: 12, cols: 3, w: 20, h: 20, x: 10, y: 10 }, SPRAY = { p: 7, w: 23, h: 20, x: 14.6, y: 9, n: 14, dt: 0.055 };
const DEG = Math.PI / 180, STEP = 5, BIG = 1.5, LOADED = 1.02;
const SLOTS = [[-4.4, -1.35, 0], [-0.7, 1.4, 0], [2.9, -1.3, 0], [-4.2, 1.5, 0], [-0.8, -1.4, 0], [2.8, 1.45, 0], [-2.6, 0.1, 1], [1.0, -0.2, 1], [-0.7, 0.9, 1], [-0.9, -0.1, 2],
  [-3.7, 1.3, 1], [2.6, 0.9, 1], [-3.8, -1.2, 1], [2.3, -1.3, 1], [-2.7, 0.7, 2], [1.1, 0.5, 2], [-0.8, 1.2, 2], [0.8, -1.0, 2], [-1.9, 0, 3], [0.2, 0.4, 3], [-0.9, -0.9, 3], [-0.8, 1.0, 3], [-1.3, 0.3, 4], [-0.3, -0.3, 4]].map(([u, v, row]) => ({ u, v, z: 1.3 + 1.95 * row, row }));
const FRONT = 6.9, HOP = 0.36;

export const SNOW = '#f4f6fb', cast = null, ends = () => true;
export const falls = () => SUN, ownSnow = () => true, ownPowder = true, gaps = () => true;

export const posts = q => { const at = G.stones.find(([, y]) => Math.abs(y - q.y) < 12), f = at && at[0] > q.x ? -1 : 1; return [[q.x - q.w / 2, q.y, f], [q.x + q.w / 2, q.y, f]]; };
export const onto = (g, q, { sx, sy }) => { if (!G.rock.some(([a, b]) => q.y > a - 6 && q.y < b + 6)) return; g.beginPath(); for (const e of [-1, 1]) for (let i = -2; i <= 3; i++) { const y = q.y - e * i * 6; g.lineTo(sx(middle(y) + e * (half(y) + (walled(y, e) ? 2.6 : 40))), sy(y)); } g.closePath(); g.clip(); };
export const shadow = () => 'rgba(16,62,132,.50)', light = () => null, shade = () => 'rgb(16,66,134)', ownWind = true;
const GLASS = G.glass.map(([a, b]) => [a + 9, b - 6]), onGlass = y => GLASS.some(([a, b]) => y > a && y < b);
export const underfoot = S => (onGlass(S.y) ? 'glass' : 'ice');

const RUNS = new WeakMap();
function runOf(S, o) {
  const t = (S.time || 0) + (o.stop ? o.stop.t : 0), W = S.world; let R = RUNS.get(S);
  if (!R || t < R.t - 0.05) RUNS.set(S, R = { t, dt: 0, n: 0, shown: -1, seen: 0, puffs: [], load: [], lost: [], slides: [], runs: [], due: 0, dueS: 0, th: W.th, bump: -9, row: 0, sky: [], c: 0, c0: 0 });
  R.S = S; R.stop = o.stop && o.stop.v0 > 10 ? o.stop : null; if (t !== R.t) { R.dt = clamp(t - R.t, 0, 0.05); R.t = t; R.n++; }
  const back = o.back || 0; R.d = t - back; R.live = !!o.live; R.x = o.x + (o.stop ? o.stop.dx : 0); R.y = o.y + (o.stop ? o.stop.dy : 0);
  if (S.ended || o.stop) {
    if (R.sx != null) { const a = R.sx - R.x, b = R.sy - R.y, k = Math.hypot(a, b) || 1; if (k > FORKS.pole * 0.5) R.th = Math.atan2(a / k, -b / k); }
  } else R.th = W.th - W.om * back;
  R.sx = R.x + Math.sin(R.th) * FORKS.pole; R.sy = R.y - Math.cos(R.th) * FORKS.pole;
  if (R.fn !== R.n) { R.fn = R.n; flagsGive(S, R); }
  see(S, R); return R;
}
const TALL = 13, keyOf = (q, i) => q.n * 2 + i;
function flagsGive(S, R) {
  const L = R.at || [R.sx, R.sy], dt = R.dt || 1 / 60, rig = { x: R.x, y: R.y, th: R.th, front: FORKS.pole - FRONT, back: FORKS.pole + FRONT, vx: (R.sx - L[0]) / dt, vy: (R.sy - L[1]) / dt }; R.at = [R.sx, R.sy]; R.over = -1e9; if (!R.posts) R.posts = new Map();
  for (const q of S.gates) { if (Math.abs(q.y - R.y) > 45) { if (R.posts.size) for (const i of [0, 1]) R.posts.delete(keyOf(q, i)); continue; } posts(q).forEach((at, i) => { const k = keyOf(q, i); let P = R.posts.get(k); if (!P) R.posts.set(k, P = { th: 0, w: 0 }); press(P, rig, at, TALL, R.dt); if (P.on) R.over = Math.max(R.over, q.y); }); }
}
export const bends = (S, q, i) => { const R = RUNS.get(S); return R && R.posts ? leans(R.posts.get(keyOf(q, i))) : null; };
const PATH = [[-999, 1], [1000, 1], [1125, 0.8], [1225, 0.8], [1350, 1], [9999, 1]];
const FLAT = 0.5;
const FAR = 0.95, NEARER = 0.3;
const highAt = (R, o) => { if (o.calm) return 1; const y = clamp(R.y, 0, G.fin + 30); let i = 1; while (PATH[i][0] < y) i++; const a = PATH[i - 1], b = PATH[i]; return 1 + LENS.moves * (lerp(a[1], b[1], ss((y - a[0]) / (b[0] - a[0]))) - 1); };
export const inRelief = (S, o, top, bottom) => { const R = runOf(S, o); return (R.L = lens(o, top, bottom, { x: 50, up: highAt(R, o), still: FLAT })); };
export const BEHIND = 27;
const REST = 0.27, HER = 0.2;
export function view(S, o, tall) {
  const R = runOf(S, o); if (!S.ended) {
    const c = cameraOf(S, o), z = Math.min(1, FAR * highAt(R, o) ** -NEARER); R.rest = null; R.crane = z / c.z;
    return { e: S.started ? ss(R.t / 1.2) : 0, top: o.y - HER * tall / z, z: R.crane, x: 50, size: 0 };
  } if (R.top == null) return null;
  if (!R.rest) R.rest = { top: o.y - HER * tall / (R.crane || 1), z: R.z || 1, v: S.speed || 60 };
  const q = R.rest, t = o.stop ? (q.t = o.stop.t) : q.t || 0;
  return { e: 1, size: 0, z: q.z / cameraOf(S, o).z, top: q.top + q.v * REST * (1 - Math.exp(-t / REST)) };
}
const puff = (R, x, y, side, k, a = 1, vx = 0, vy = 0, tip = 0) => { R.puffs.push({ x, y, side, k, a, vx, vy, at: R.d - 0.03 * Math.random(), v: Math.floor(Math.random() * 3), tip: tip + 0.7 * (Math.random() - 0.5) }); if (R.puffs.length > 110) R.puffs.shift(); };

function see(S, R) {
  if (R.shown === R.n) return; R.shown = R.n; const W = S.world, E = W.ev, run = R.dt > 0, on = S.started && !(S.down > 0);
  if (run && on) {
    if (W.sl && !S.ended) {
      const d = W.sl.d, e = R.t - W.sl.t0, k = (0.8 + 0.5 * ss(e / 0.18)) * clamp(Math.hypot(S.vx, S.speed) / 60, 0.35, 1); R.due += R.dt / 0.028; let n = 0;
      while (R.due >= 1) { R.due--; const q = Math.random() - 0.5; puff(R, R.x - d * 1.6 + q * 3.4, R.y + 1.2 + q * 2.2 * d - n * 0.8, d, k * (0.85 + 0.35 * Math.random()), 1, S.vx * 0.14, S.speed * 0.2); n++; }
      const m = Math.hypot(S.vx, S.speed) || 1, L = R.slides[R.slides.length - 1], p = { x: R.x, y: R.y, a: -S.speed / m, b: S.vx / m, k: ss(e / 0.09), d };
      if (!L || L.id !== W.sl.t0) R.slides.push({ id: W.sl.t0, d, p: [p] }); else { const l = L.p[L.p.length - 1]; if (Math.hypot(p.x - l.x, p.y - l.y) > 0.9) L.p.push(p); }
    }
    else if (!S.ended) {
      const turn = R.vx == null ? 0 : (S.vx - R.vx) / R.dt, k = ss((Math.abs(turn) - 45) / 170) * ss(S.speed / 40) * (onGlass(R.y) ? 0.15 : 1); if (k > 0) { R.due += R.dt / 0.03; while (R.due >= 1) { R.due--; const d = Math.sign(turn); puff(R, R.x - d * 1.5 + Math.random() - 0.5, R.y + 1.4 - 1.6 * Math.random(), d, (0.24 + 0.34 * k) * (0.7 + 0.6 * Math.random()), 0.3 + 0.6 * k, S.vx * 0.1, S.speed * 0.2); } }
    }
    const Q = R.stop; if (Q && Q.t < Q.T) {
      const v = 1 - Q.t / Q.T, side = Math.sign(Q.side) || 1; R.due += R.dt / 0.02; while (R.due >= 1) { R.due--; const q = Math.random() - 0.5; puff(R, R.x + q * 7, R.y + 1.6, q > 0 ? 1 : -1, (0.45 + 0.75 * v) * (0.8 + 0.4 * Math.random()), 0.35 + 0.65 * v, Q.vx0 * 0.2, Q.v0 * v * 0.35, 1.25 - 0.9 * Math.abs(q)); }
      const L = R.slides[R.slides.length - 1], p = { x: R.x, y: R.y + 0.8, a: -1, b: 0, k: 0.75 * ss(Q.t / 0.1), d: -side }; if (!L || L.id !== 'stop') R.slides.push({ id: 'stop', d: -side, p: [p] }); else { const l = L.p[L.p.length - 1]; if (p.y - l.y > 0.7) L.p.push(p); }
    }
    const P = R.runs, l = P[P.length - 1], gone = l ? Math.hypot(R.sx - l.x, R.sy - l.y) : 9;
    if (gone > 1.1) { const a = Math.cos(R.th), b = Math.sin(R.th); const across = l ? Math.abs((R.sx - l.x) * a + (R.sy - l.y) * b) / gone : 0; P.push({ x: R.sx, y: R.sy, a, b, w: lerp(l ? l.w : 0, ss((across - 0.4) / 0.5), 0.45), cut: !l || across > 0.62 }); if (P.length > 700) P.shift(); }
    if (R.wasX != null) {
      const vx = (R.sx - R.wasX) / R.dt, vy = (R.sy - R.wasY) / R.dt, side = vx * Math.cos(R.th) + vy * Math.sin(R.th);
      const slick = onGlass(R.sy), hard = S.ended ? 0 : ss((Math.abs(side) - 22) / 40) * (slick ? 0.12 : 1); if (R.slick != null && slick !== R.slick) edge(S, R, slick); R.slick = slick; if (slick && Math.sign(W.th) !== R.side) { R.side = Math.sign(W.th); if (R.live && Math.abs(W.om) > 1.6) snd(() => play('blow', { gain: clamp(Math.abs(W.om) / 9, 0.15, 0.6), rate: 0.75, pan: pan(R.sx) })); } if (hard > 0) { R.dueS += R.dt / 0.018 * (0.4 + 1.2 * Math.random()); while (R.dueS >= 1) { R.dueS--; const e = Math.sign(side), q = Math.random() - 0.5; puff(R, R.sx + Math.cos(R.th) * 2.8 * e - Math.sin(R.th) * 11 * q, R.sy + Math.sin(R.th) * 2.8 * e + Math.cos(R.th) * 11 * q, -e, (0.3 + 0.4 * hard) * (0.55 + 0.9 * Math.random() ** 1.6), (0.35 + 0.6 * hard) * (0.6 + 0.4 * Math.random()), vx * (0.06 + 0.2 * Math.random()), vy * (0.08 + 0.24 * Math.random())); } }
    }
  }
  if (run) for (const q of R.lost) { if (R.t - q.at < 0.5) continue; const p = rolled(q, R.t); for (const [x, y, r] of [[R.sx, R.sy, 4.8], [(R.sx + R.x) / 2, (R.sy + R.y) / 2, 3], [R.x, R.y, 3.2]]) { const a = p.x - x, b = p.y - y, k = Math.hypot(a, b) || 1; if (k < r) { q.x += (a / k) * (r - k); q.y += (b / k) * (r - k); } } }
  if (run) { R.vx = S.vx; R.wasX = R.sx; R.wasY = R.sy; }
  for (; R.seen < E.length; R.seen++) { const e = E[R.seen]; if (e[0] > R.t + 0.02) break; happen(S, R, e, R.t - e[0] <= 0.6); }
  if (R.puffs.length) R.puffs = R.puffs.filter(p => R.d - p.at < SPRAY.n * SPRAY.dt);
}
function edge(S, R, slick) {
  if (!R.live) return; const c = Math.cos(R.th), s = Math.sin(R.th);
  if (slick) snd(() => { play('tinkle2', { gain: 0.5, rate: 0.8, pan: pan(R.sx) }); bell(26, { vel: 0.22 }); bell(31, { vel: 0.16, after: 0.09 }); });
  else { for (let i = 0; i < 6; i++) { const e = i % 2 ? 1 : -1; puff(R, R.sx + c * 2.6 * e - s * (4 - 2 * i), R.sy + s * 2.6 * e + c * (4 - 2 * i), e, 0.6 + 0.07 * i, 0.95, S.vx * 0.1, S.speed * 0.3); } snd(() => { play('scrape', { gain: 0.7, rate: 0.8, pan: pan(R.sx) }); play('body2', { gain: 0.45, rate: 1.2, pan: pan(R.sx) }); }); }
}
const TUNE = [0, 2, 4, 7, 9, 12, 14, 16, 12, 16, 19, 24, 9, 14, 16, 21, 19, 21, 26, 24];
function happen(S, R, [at, k, a, b, c], fresh) {
  const live = R.live && fresh, W = S.world;
  if (k === 'stone') {
    const [x, y] = G.stones[a], i = R.load.length; const c = Math.cos(R.th), s = Math.sin(R.th), dx = x - R.sx, dy = y - R.sy; R.load.push({ i: a, at, u: c * dy - s * dx, v: c * dx + s * dy, deg: turnOf(a) }); R.row = i;
    if (live) snd(() => { play('swish', { gain: 0.5, rate: 1.1, pan: pan(x) }); play(i % 2 ? 'rock2' : 'rock1', { gain: 0.9, rate: 1.0 + 0.03 * Math.min(i, 12), delay: HOP, pan: pan(x) }); bell(TUNE[Math.min(a, TUNE.length - 1)], { vel: 0.5, after: HOP, pan: pan(x) }); });
  } else if (k === 'spill') {
    const off = R.load.pop(), f = W.fell[R.lost.length], q = SLOTS[Math.min(R.load.length, SLOTS.length - 1)], [x, y] = fresh ? onSled(R, q) : [f && f[1], f && f[2]]; if (f) R.lost.push({ i: off ? off.i : 0, at: f[0], x, y, vx: f[3] + 34 * (hash(R.lost.length * 5.7 + 0.3) - 0.5), vy: f[4] + 26 * (hash(R.lost.length * 3.1 + 0.8) - 0.35), z: q.z, k: LOADED, deg: off ? R.th / DEG + 360 * hash(off.i * 3.3) : 0 });
    if (live) snd(() => { play('rock1', { gain: 1, rate: 0.8, pan: pan(R.sx) }); play('tumble', { gain: 0.5, rate: 1.3, delay: 0.12, pan: pan(R.sx) }); play('rock2', { gain: 0.6, rate: 0.74, delay: 0.34, pan: pan(R.sx) }); });
  } else if (k === 'kick') {
    const f = W.fell[R.lost.length]; if (f) R.lost.push({ i: a, at: f[0], x: f[1], y: f[2], vx: f[3], vy: f[4], z: 0.4, deg: turnOf(a) });
    if (live) snd(() => { play('rock1', { gain: 1, rate: 1.15, pan: pan(R.x) }); play('rock2', { gain: 0.6, rate: 0.9, delay: 0.16, pan: pan(R.x) }); });
  } else if (k === 'slide' || k === 'flip') {
    if (live) snd(() => { play('scrape', { gain: 0.9, rate: 0.95, pan: pan(R.x) }); play('skid', { gain: 0.6, rate: 1.1, pan: pan(R.x) }); play('slide', { gain: 0.6, dur: 0.7, lp: 7200, pan: pan(R.x) }); });
  } else if (k === 'out') {
    if (fresh && R.live && a > 0.25) for (let i = 0; i < 3; i++) puff(R, R.x - b * 1.5, R.y + 0.5 - i, b, 1.05 + 0.2 * i, 1, S.vx * 0.05, S.speed * 0.16);
    if (live) snd(() => { play('swish', { gain: 0.6 + 0.5 * a, rate: 0.95 }); play('blow', { gain: 0.5 * a, rate: 1.2, delay: 0.03 }); });
  } else if (k === 'plow') {
    if (fresh && R.live) for (let i = 0; i < 6; i++) puff(R, R.x + a * (1 + i * 0.6), R.y - 3 + 2.2 * i, i % 3 ? -a : a, 1.2 + 0.12 * i, 1, S.vx * 0.05, S.speed * 0.2);
    if (live) snd(() => { play('body2', { gain: 0.9, rate: 0.85, pan: pan(R.x) }); play('snowfall', { gain: 0.8, pan: pan(R.x) }); });
  } else if (k === 'crash') {
    if (live) snd(() => { play('thud2', { gain: 1, rate: 0.8, pan: pan(R.x) }); play('rock1', { gain: 0.8, rate: 0.8, delay: 0.03, pan: pan(R.x) }); play('tumble', { gain: 0.5, rate: 1.2, delay: 0.14, pan: pan(R.sx) }); });
  } else if (k === 'knock') {
    if (fresh && R.live) for (let i = 0; i < 3; i++) puff(R, a, b - 2 + 2 * i, a > middle(b) ? -1 : 1, 0.85 + 0.1 * i, 1);
    if (live) snd(() => { play('thud2', { gain: 0.9, rate: 0.9, pan: pan(a) }); play('rock2', { gain: 0.45, rate: 0.9, delay: 0.04, pan: pan(a) }); });
  } else if (k === 'flag' && live) snd(() => play('thwack', { gain: 0.7, pan: pan(a) }));
}

const FALL = 0.8, SWIFT = 270, AHEAD = 155, START = [0.45, 1.35], WAYS = [-0.5, -0.36, -0.22, -0.1, 0.1, 0.22, 0.36, 0.5];
function sky(S, R, o, bottom) {
  const counting = !S.started && o.idle != null && !!o.wait && o.wait.set != null;
  if (counting) R.c = R.c0 = o.idle; else if (S.started) R.c = R.d + R.c0;
  if (S.started || counting || S.practice) {
    G.stones.forEach(([x, y], i) => {
      if (R.sky[i]) return; const d = y - R.y;
      if (S.world.got[i] || (S.practice && !R.began && d < 118)) R.sky[i] = { at: -99, sl: 0 };
      else if (!S.started) { if (!S.practice && i < START.length && R.c > START[i]) launch(R, i, d, S); }
      else if (d < Math.min(AHEAD, bottom - R.y - 12) + Math.max(S.speed, 55) * FALL) launch(R, i, d, S);
    });
    if (S.started) R.began = true;
  }
  for (const [i, q] of R.sky.entries()) if (q && !q.hit && R.c >= q.at) { q.hit = true; if (q.at > -99) strike(R, i, R.c - q.at < 0.5); }
}
function launch(R, i, d, S) {
  const [x, y] = G.stones[i], L = R.fell, birds = R.fly != null && R.d - R.fly < 5, sure = sl => {
    let v = 0; for (let z = 0; z <= d; z += 10) { const X = x + sl * z; if (X > 2 && X < 98) v += 10 / d; }
    v -= 9 * Math.max(clamp(1 - Math.abs(x + sl * d - R.x - 0.12 * (S.vx || 0)) / 26, 0, 1), clamp(1 - Math.abs(x + sl * (d + 14) - R.sx - 0.08 * (S.vx || 0)) / 26, 0, 1)); if (Math.abs(sl) < 0.2) v -= 0.3; for (const q of S.gates) { const z = y - q.y; if (z > 0 && z < d) v -= 0.6 * clamp(1 - Math.abs(x + sl * z - q.x) / 13, 0, 1); }
    return v - (birds && sl < 0 ? 3 : 0) + (L && R.c - L.c < 1.1 && L.sl === sl ? 1 : 0);
  }, sl = WAYS.reduce((a, b) => (sure(b) > sure(a) + 0.01 ? b : a));
  R.fell = { sl, c: R.c }; R.sky[i] = { at: R.c + FALL, sl };
  if (R.live) snd(() => { play('blow', { gain: 0.5, rate: 0.62, pan: pan(x) }); play('fire', { gain: 0.55, rate: 1.25, dur: FALL + 0.15, pan: pan(x) }); });
}
function strike(R, i, fresh) {
  if (!fresh) return; const [x] = G.stones[i];
  if (R.live) snd(() => { play('boulder', { gain: 0.5, rate: 1.25, dur: 0.9, pan: pan(x) }); play('stonebreak', { gain: 0.7, rate: 0.85, pan: pan(x) }); play('steamjet', { gain: 0.2, rate: 1.4, delay: 0.12, pan: pan(x) }); bell(TUNE[Math.min(i, TUNE.length - 1)] - 12, { vel: 0.34, pan: pan(x) }); });
}
const lying = (R, i) => !!R.sky[i] && R.c >= R.sky[i].at, here = (S, R, i) => lying(R, i) && !taken(S, R, i);
const heat = (R, i) => { const q = R.sky[i], e = q ? R.c - q.at : 99; return e < 0 ? 0 : Math.min(1, 0.95 * Math.exp(-Math.max(0, e - 0.25) / 1.0) + 0.09 + 0.03 * Math.sin(R.c * 7 + i * 2)); };
const GLOWS = {}, WARM = [[0, '255,238,196,1'], [0.16, '255,196,112,.78'], [0.42, '255,132,58,.32'], [0.7, '255,108,48,.10'], [1, '255,96,40,0']], LIT = [[0, '255,150,104,1'], [0.4, '255,128,84,.5'], [1, '255,112,70,0']], DIM = [[0, '16,62,132,1'], [0.35, '16,62,132,.6'], [1, '16,62,132,0']];
const blind = () => typeof document === 'undefined';
const glow = (name, S) => { if (blind()) return null; if (!GLOWS[name]) { const c = GLOWS[name] = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); S.forEach(([k, v]) => q.addColorStop(k, `rgba(${v})`)); keep(() => { g.fillStyle = q; g.fillRect(0, 0, 128, 128); }, null, []); } return GLOWS[name]; };
const shine = (g, X, Y, r, a, flat = 1, I = glow('warm', WARM)) => { if (a < 0.01 || !I) return; g.save(); g.globalAlpha *= Math.min(1, a); g.drawImage(I, X - r, Y - r * flat, 2 * r, 2 * r * flat); g.restore(); };
let SHEEN = null;
export const sheen = (S, o) => (blind() ? null : { im: cloud(), h: 150, y: runOf(S, o).y * 0.34, a: 0.5 });
function cloud() {
  if (SHEEN) return SHEEN; const c = SHEEN = document.createElement('canvas'), W = c.width = 248, H = c.height = 300, g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 90; i++) {
    const big = hash(i * 3.1) ** 2, x = W * hash(i * 1.7 + 0.3), y = H * (0.25 + 0.5 * hash(i * 2.3 + 0.9) + 0.12 * Math.sin(i)), l = 60 + 130 * hash(i * 5.9), t = 5 + 22 * big, a = 0.05 + 0.10 * hash(i * 7.7) * (1 - 0.6 * big), warm = hash(i * 9.1) > 0.55;
    for (const o of [-H, 0, H]) { g.save(); g.translate(x, y + o); g.rotate(-0.62 + 0.16 * (hash(i * 4.4) - 0.5)); g.scale(l, t); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, warm ? `rgba(255,214,176,${a})` : `rgba(176,212,255,${a})`); q.addColorStop(0.5, warm ? `rgba(255,214,176,${a * 0.45})` : `rgba(176,212,255,${a * 0.45})`); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); }
  }
  g.globalCompositeOperation = 'multiply'; const q = g.createLinearGradient(0, 0, W, 0); [[0, 0], [0.17, 0], [0.32, 1], [0.70, 1], [0.84, 0], [1, 0]].forEach(([k, v]) => q.addColorStop(k, v ? '#fff' : '#000')); g.fillStyle = q; g.fillRect(0, 0, W, H); return c;
}
function glints(g, R, sx, sy, u, top, bottom) {
  const C = 7; g.save(); g.fillStyle = '#fff6e4'; g.globalCompositeOperation = 'lighter';
  for (let j = Math.floor(top / C); j <= bottom / C; j++) for (let i = 0; i < 100 / C; i++) {
    const h = hash(i * 13.7 + j * 71.3), p = ((R.y * 0.016 + h * 7) % 1 + 1) % 1, k = 1 - Math.abs(p - 0.5) / 0.055; if (k <= 0) continue;
    const x = (i + hash(h * 91)) * C, y = (j + hash(h * 57)) * C; if (Math.abs(x - middle(y)) > half(y) - 9) continue; const s = (0.09 + 0.17 * hash(h * 33) ** 2) * u * k;
    g.globalAlpha = 0.9 * k; g.beginPath(); g.arc(sx(x), sy(y), s, 0, 6.283); g.fill(); g.globalAlpha = 0.55 * k; const X = sx(x), Y = sy(y), l = 5.5 * s, t = 0.28 * s; for (const [a, b] of [[l, t], [t, 0.7 * l]]) { g.beginPath(); g.moveTo(X - a, Y); g.lineTo(X, Y - b); g.lineTo(X + a, Y); g.lineTo(X, Y + b); g.closePath(); g.fill(); }
  }
  g.restore();
}
export const shown = (g, u, S, draw) => {
  if (onGlass(S.y) && !(S.down > 0)) { g.save(); g.beginPath(); g.rect(-9 * u, 1.2 * u, 18 * u, 16 * u); g.clip(); g.globalAlpha *= 0.42; g.translate(0, 1.6 * u); g.scale(1, -1); draw(g, true); g.restore(); }
  draw(g);
};
function mirrored(g, S, R, sx, sy, u, top, bottom) {
  for (const [a, b] of GLASS) {
    if (a > bottom || b < top) continue; g.save(); g.beginPath(); for (let y = a; y <= b; y += 12) g.lineTo(sx(middle(y) - half(y) + 5), sy(y)); g.lineTo(sx(middle(b) - half(b) + 5), sy(b)); g.lineTo(sx(middle(b) + half(b) - 5), sy(b)); for (let y = b; y >= a; y -= 12) g.lineTo(sx(middle(y) + half(y) - 5), sy(y)); g.closePath(); g.clip();
    const A = gateArt(S); if (A && A.im) for (const q of S.gates) { if (q.y < a || q.y > b || q.y > bottom || q.y < top - 16) continue; 
      for (let i = 0; i < 10; i++) { g.save(); g.beginPath(); g.rect(sx(q.x - q.w / 2 - 6), sy(q.y + 1.8 * i), (q.w + 18) * u, 1.8 * u + 0.5); g.clip(); g.globalAlpha = 0.36 * (1 - i / 10) ** 1.2; g.translate((0.25 + 0.05 * i) * Math.sin(i * 2.1 + q.y + R.d * 1.7) * u, 2 * sy(q.y)); g.scale(1, -1); drawGate(g, S, q, { ...A, cast: () => 0 }, { u, sx, sy, lean: i => { const a = bends(S, q, i); return a && { ...a, ay: -a.ay }; } }); g.restore(); } }
    g.restore();
  }
}
function craters(g, R, A, sx, sy, u, top, bottom) {
  G.stones.forEach(([x, y], i) => {
    const q = R.sky[i]; if (!q || y < top - 12 || y > bottom + 12) return; const e = R.c - q.at;
    if (e < 0) { const k = 1 + e / FALL, z = -e * SWIFT; shine(g, sx(x), sy(y), (6 + 12 * k) * u, 0.85 * k * k, 0.8, glow('lit', LIT)); shine(g, sx(x + q.sl * z + z * SUN[0]), sy(y + z * SUN[1]), (3.6 + z * 0.05) * u, clamp(1.1 - z / 120, 0, 1), 0.85, glow('dim', DIM)); return; }
    const k = 0.35 + 0.65 * ss(e / 0.09); one(g, A, 'crater', CRATER, i % 3, sx(x), sy(y), u, k); shine(g, sx(x), sy(y), 9 * u, 0.7 * (heat(R, i) - 0.09), 0.85, glow('lit', LIT));
  });
}
function struck(g, R, A, i, x, y, sx, sy, u) {
  const e = R.c - R.sky[i].at;
  const f = e / BURST.dt, m = Math.floor(f); for (const [n, a] of [[m, 1 - 0.6 * (f - m)], [m + 1, f - m]]) if (n < BURST.n && a > 0.02) one(g, A, 'burst', BURST, n, sx(x), sy(y), u, 0.9 + 0.12 * hash(i), 0, a);
  if (e < 0.26) { shine(g, sx(x), sy(y - 1), (11 + 60 * e) * u, 1.15 * (1 - e / 0.26), 0.85); }
}
const NEAR = 64, SOFT = {};
function soften(im) { const w = Math.round(im.width / 9), h = Math.round(im.height / 9), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = w; c.height = h; g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, w, h); return c; }
function falling(g, R, A, sx, sy, u, top, bottom) {
  const up = (x, y, z) => { const h = NEAR * (1 - Math.exp(-z / 120)), p = seen(R.L, x, y - z + h, h); return p; };
  const smoke = (n, x, y, z, k, a, turn) => { if (a < 0.02) return; const p = up(x, y, z); if (p.y > top - 14 && p.y < bottom + 14) one(g, A, 'smoke', SMOKE, n % 3, sx(p.x), sy(p.y), u, k * p.k, turn, a); };
  R.sky.forEach((q, i) => {
    const e = q ? R.c - q.at : 99; if (e > 3.4) return; const [x, y] = G.stones[i];
    for (let j = 36; j > 0; j--) { const z = j * 6.5, a = R.c - (q.at - z / SWIFT); if (a > 0.05 && a < 1.2) smoke(j + i, x + q.sl * z + 6 * a + 1.6 * (hash(j + i * 9) - 0.5), y, z + 4 * a, 0.46 + 0.95 * a, 0.26 * (1 - a / 1.2) ** 1.4 * ss((a - 0.05) / 0.12), j * 1.7 + a); }
    if (e < 0) { const z = -e * SWIFT, p = up(x + q.sl * z, y, z), p2 = up(x + q.sl * (z + 9), y, z + 9), X = sx(p.x), Y = sy(p.y), k = p.k; const turn = Math.atan2(p2.x - p.x, p.y - p2.y), f = Math.floor(R.c * 30 + i) % FIRE.n, b = blurred(R.L, NEAR * (1 - Math.exp(-z / 120))), big = k * (0.86 + 0.34 * hash(i * 4.7)), im = A.s.fire && A.s.fire.im;
      shine(g, X, Y, 15 * u * big, 0.8); if (b < 0.98) one(g, A, 'fire', FIRE, f, X, Y, u, big, turn, 1 - b); if (b > 0.02 && im) { SOFT.fire = SOFT.fire || soften(im); one(g, { s: { fire: { im: SOFT.fire, less: 9 } } }, 'fire', FIRE, f, X, Y, u, big * (1 + 0.12 * b), turn, b); } return; }
    if (!taken(R.S, R, i)) for (let j = 22; j >= 0; j--) { const a = e - 0.3 - j * 0.12; if (a > 0 && a < 1.1) smoke(j, x + 7 * a * a + 1.2 * (hash(j * 3 + i) - 0.5), y, 3.5 + 13 * a, 0.2 + 0.55 * a, 0.42 * (1 - a / 1.1) * ss(a / 0.2) * (1 - j / 25), j * 1.3 + 0.8 * a); }
  });
}

const turnOf = i => TURNS[Math.floor(4 * hash(i * 7.3 + 1.7))];
function one(g, A, name, H, i, X, Y, u, k = 1, turn = 0, a = 1) {
  const q = A.s[name]; if (!q || !q.im) return; const cw = Math.round(H.w * H.p) / (q.less || 1), ch = Math.round(H.h * H.p) / (q.less || 1);
  g.save(); g.translate(X, Y); if (turn) g.rotate(turn); if (a < 1) g.globalAlpha *= a;
  g.drawImage(q.im, (i % H.cols) * cw, Math.floor(i / H.cols) * ch, cw, ch, -H.x * u * k, -H.y * u * k, H.w * u * k, H.h * u * k); g.restore();
}
const stone = (g, A, i, X, Y, deg, u, k = 1) => { const n = Math.round(deg / 10); one(g, A, 'stone', STONE, (i % STONE.kinds) * STONE.n + ((n % 36) + 36) % 36, X, Y, u, k, (deg - n * 10) * DEG); };
const COOLS = [1, 0.66, 0.42, 0.25, 0.13];
function hot(g, A, i, X, Y, deg, u, k, h) {
  stone(g, A, i, X, Y, deg, u, k); if (h < 0.03) return; let t = 0, d = 999;
  TURNS.forEach((q, j) => { let e = deg - q; e -= 360 * Math.round(e / 360); if (Math.abs(e) < Math.abs(d)) { d = e; t = j; } }); const same = Math.max(0, 1 - Math.abs(d) / 40);
  const over = (m, a) => { if (a > 0.02) one(g, A, 'hot', STONE, m * 12 + (i % STONE.kinds) * 4 + t, X, Y, u, k, d * DEG, Math.min(1, a) * same); };
  let m = COOLS.findIndex(q => h >= q); if (m < 0) over(4, h / COOLS[4]); else { over(m, 1); if (m > 0) over(m - 1, (h - COOLS[m]) / (COOLS[m - 1] - COOLS[m])); }
  g.save(); g.globalCompositeOperation = 'lighter'; shine(g, X, Y - 1.6 * u * k, 4.6 * u * k, h * (0.5 * h + 0.35 * (1 - same))); g.restore();
}

function hull(P) {
  P.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half_ = Q => { const H = []; for (const p of Q) { while (H.length > 1 && turn(H[H.length - 2], H[H.length - 1], p) <= 0) H.pop(); H.push(p); } H.pop(); return H; };
  return [...half_(P), ...half_([...P].reverse())];
}
function throwOf(g, sx, sy, x, y, deg, l, w, z0, z1, top = w) {
  const c = Math.cos(deg * DEG), s = Math.sin(deg * DEG), P = []; for (const z of [z0, z1]) for (const i of [-1, 1]) for (const e of [-1, 1]) { const j = e * (z === z1 ? top : w); P.push([x + i * l * c - j * s + z * SUN[0], y + i * l * s + j * c + z * SUN[1]]); }
  hull(P).forEach(([a, b], i) => (i ? g.lineTo(sx(a), sy(b)) : g.moveTo(sx(a), sy(b)))); g.closePath();
}
function roundOf(g, sx, sy, x, y, r, z0, z1) {
  const P = []; for (const [z, k] of [[z0, 0.8], [(z0 + z1) / 2, 1], [z1, 0.55]]) for (let i = 0; i < 16; i++) { const a = i * 0.3927; P.push([x + r * k * Math.cos(a) + z * SUN[0], y + r * k * 0.9 * Math.sin(a) + z * SUN[1]]); }
  hull(P).forEach(([a, b], i) => (i ? g.lineTo(sx(a), sy(b)) : g.moveTo(sx(a), sy(b)))); g.closePath();
}

function rolled(q, t) {
  const e = Math.max(0, t - q.at), dr = 2.6, k = (1 - Math.exp(-dr * e)) / dr; let y = q.y + q.vy * k, x = q.x + q.vx * k; const w = half(y) - 3.4, c = middle(y); x = lerp(x, clamp(x, c - w, c + w), ss(e / 0.5));
  let z = q.z + 10 * e - 42 * e * e; if (z < 0) { const e2 = e - 0.5; z = e2 > 0 && e2 < 0.34 ? 11 * e2 * (0.34 - e2) * 4 : 0; }
  return { x, y, z: Math.max(0, z), deg: q.deg + 420 * (1 - Math.exp(-2.2 * e)), k: lerp(q.k || 1.2, 1.2, ss(e / 0.4)) };
}

const goodbye = S => (RUNS.get(S)?.peng ? 5600 : null);
export const WAIT = S => goodbye(S) ?? 2600, WAIT_CALM = S => goodbye(S) ?? 0;
export function ground(g, S, o, top, bottom, sx, sy, u) {
  const R = runOf(S, o), A = openPictures(PICS); if (S.world.kind !== 'forks') return;
  sky(S, R, o, bottom); if (!S.ended) { R.top = top; R.z = cameraOf(S, o).z * (R.crane || 1); } inRelief(S, o, top, bottom); stowaway(g, S, R, o, top, bottom, u); keep(() => { mirrored(g, S, R, sx, sy, u, top, bottom); glints(g, R, sx, sy, u, top, bottom); craters(g, R, A, sx, sy, u, top, bottom); }, null, []);
  if (top < A.M.y0) brow(g, A.M.y0, sx, sy, u, top);
  keep(() => { for (const L of R.slides) band(g, L, sx, sy, u, top, bottom); }, null, []);
  if (bottom > G.fin - 4 && top < G.fin + 12) banner(g, sx, sy);
  g.save(); keep(() => marks(g, S, R, top, bottom, sx, sy, u), null, []); g.restore();
}
function banner(g, sx, sy) {
  const at = (x, z) => [sx(x + z * SUN[0]), sy(G.fin + z * SUN[1])]; g.save(); g.fillStyle = 'rgba(16,62,132,.34)';
  for (const P of [[[10.5, 2.9], [89.5, 2.9], [89.5, 6.8], [10.5, 6.8]], [[9.5, 0], [10.5, 0], [10.5, 7.6], [9.5, 7.6]], [[89.5, 0], [90.5, 0], [90.5, 7.6], [89.5, 7.6]]]) { g.beginPath(); P.forEach(([x, z]) => g.lineTo(...at(x, z))); g.closePath(); g.fill(); }
  g.restore();
}
function brow(g, y0, sx, sy, u, top) {
  const k = ss((y0 - top) / 26), f = g.createLinearGradient(0, sy(y0), 0, sy(y0 + 50)), x = sx(-60), w = sx(160) - x;
  for (const [t, a] of [[0, 1], [0.2, 0.9], [0.45, 0.58], [0.7, 0.22], [0.88, 0.05], [1, 0]]) f.addColorStop(t, `rgba(232,243,252,${a})`);
  g.save(); g.fillStyle = 'rgb(232,243,252)'; g.fillRect(x, sy(top) - 2, w, sy(y0) - sy(top) + 2.5); g.globalAlpha *= k; g.fillStyle = f; g.fillRect(x, sy(y0), w, 50 * u); g.restore();
}
function marks(g, S, R, top, bottom, sx, sy, u) {
  const P = R.runs; if (P.length > 1) {
    const on = p => p.w > 0.05 && p.y > top - 14 && p.y < bottom + 14; g.save();
    for (let i = 1; i < P.length; i++) { if (!on(P[i])) continue; const Q = [P[i - 1]]; while (i < P.length && on(P[i]) && Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y) < 6) Q.push(P[i++]); if (Q.length < 3) continue; for (const [r, a] of [[5.6, 0.12], [4.5, 0.12], [2.8, 0.12]]) { g.fillStyle = `rgba(238,248,255,${a})`; g.beginPath(); for (const p of Q) g.lineTo(sx(p.x - p.b * r * p.w), sy(p.y + p.a * r * p.w)); for (const p of Q.reverse()) g.lineTo(sx(p.x + p.b * r * p.w), sy(p.y - p.a * r * p.w)); Q.reverse(); g.closePath(); g.fill(); } }
    g.restore();
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (const [st, wd, off] of [['rgba(236,247,255,.50)', 0.62, 0], ['rgba(255,255,255,.85)', 0.2, 0.1]]) { g.strokeStyle = st; g.lineWidth = wd * u; for (const e of [-2.5, 2.5]) { g.beginPath(); let up = true; for (const p of P) { if (p.y < top - 8 || p.y > bottom + 8) { up = true; continue; } if (p.cut) up = true; const X = sx(p.x + p.a * e - off), Y = sy(p.y + p.b * e - off * 0.4); up ? g.moveTo(X, Y) : g.lineTo(X, Y); up = false; } g.stroke(); } }
  }
  if (R.peng) under(g, R.peng, R, sx, sy, u);
  g.save(); g.fillStyle = g.strokeStyle = SHADE; g.lineWidth = 0.4 * u;
  const near = R.sy > top - 14 && R.sy < bottom + 14, [F, H] = poles(R), fall = ([x, y, z]) => [sx(x + z * SUN[0]), sy(y + z * SUN[1])];
  if (near) { g.beginPath(); for (const i of [0, 1]) { g.moveTo(...fall(F[i])); g.lineTo(...fall(H[i])); } g.stroke(); }
  g.beginPath(); if (near) loadShade(g, R, sx, sy);
  G.stones.forEach(([x, y], i) => { if (y > top - 8 && y < bottom + 8 && here(S, R, i)) roundOf(g, sx, sy, x, y, 2.0 * BIG, 0, 2.5 * BIG); });
  for (const q of R.lost) { const p = rolled(q, R.d); if (p.y > top - 8 && p.y < bottom + 8) roundOf(g, sx, sy, p.x, p.y, 2.2, p.z, p.z + 2.8); }
  R.load.forEach((q, i) => { if (R.d - q.at < HOP) { const p = hop(R, q, i); roundOf(g, sx, sy, p.x, p.y, 1.8 * p.k, p.z, p.z + 2.2 * p.k); } });
  g.fill('nonzero'); g.restore();
}
function loadShade(g, R, sx, sy) {
  const deg = R.th / DEG + 90, n = R.load.filter(b => R.d - b.at > HOP).length; throwOf(g, sx, sy, R.sx, R.sy, deg, 7, 3, 0, 1.5);
  for (const q of SLOTS.slice(0, n)) roundOf(g, sx, sy, ...onSled(R, q), 1.9, q.z, q.z + 2.4);
}
const onSled = (R, q) => { const c = Math.cos(R.th), s = Math.sin(R.th); return [R.sx - s * q.u + c * q.v, R.sy + c * q.u + s * q.v]; };
const taken = (S, R, i) => { const t = S.world.got[i]; return !!t && t <= R.t + 0.001; };
const COMB = Array.from({ length: 15 }, (_, i) => ({ v: -0.86 + 1.6 * (i + 0.7 * hash(i * 7.1)) / 15, w: 0.10 + 0.34 * hash(i * 3.7) ** 2, a: 0.26 + 0.5 * hash(i * 5.3), from: 7 * hash(i * 9.7) ** 1.5, to: 6 * hash(i * 2.9) ** 1.5, sway: 6 * hash(i * 4.1), cut: i % 4 === 2 }));
function band(g, L, sx, sy, u, top, bottom) {
  const P = L.p, n = P.length; if (n < 3 || P[n - 1].y < top - 12 || P[0].y > bottom + 12) return; const H = 4.6, seed = (P[0].x * 13.7 + P[0].y) % 97;
  const wide = i => H * (0.3 + 0.7 * P[i].k) * ss((n - i) / 5 + 0.15) * ss((i + 1) / 5), broad = i => H * (0.45 + 0.55 * P[i].k), at = (i, v, w = wide) => { const q = P[i], e = v * L.d * w(i); return [sx(q.x + q.a * e), sy(q.y + q.b * e)]; };
  const line = (v, a, b, sway = 0) => { g.beginPath(); for (let i = a; i < b; i++) g.lineTo(...at(i, v + 0.05 * Math.sin(i * 0.55 + sway) + 0.03 * Math.sin(i * 1.7 + sway * 3), broad)); g.stroke(); };
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  for (const [r, a] of [[0.95, 0.10], [0.74, 0.12], [0.5, 0.12]]) { g.fillStyle = `rgba(238,248,255,${a})`; g.beginPath(); for (let i = 0; i < n; i++) g.lineTo(...at(i, r * 0.9)); for (let i = n - 1; i >= 0; i--) g.lineTo(...at(i, -r)); g.closePath(); g.fill(); }
  COMB.forEach((c, k) => { const a = Math.round(c.from * (0.4 + hash(seed + k))), b = n - Math.round(c.to * (0.4 + hash(seed + k * 3))); if (b - a < 3) return; g.strokeStyle = c.cut ? `rgba(96,150,196,${0.6 * c.a})` : `rgba(250,253,255,${c.a})`; g.lineWidth = c.w * u; line(c.v, a, b, c.sway + seed); });
  for (const [v, w, a, gap] of [[0.86, 0.95, 0.55, 1.5], [0.94, 0.6, 0.9, 1.1], [1.04, 0.36, 0.8, 1.9]]) { g.strokeStyle = `rgba(252,254,255,${a})`; g.lineWidth = w * u; g.setLineDash([0.25 * u, gap * u, 0.6 * u, gap * 0.62 * u, 0.05 * u, gap * 0.8 * u]); g.lineDashOffset = seed * u; line(v, 3, n - 2, seed); }
  g.restore();
}
function poles(R) {
  const c = Math.cos(R.th), s = Math.sin(R.th), at = (x, y, l, w, z) => [x - s * l + c * w, y + c * l + s * w, z];
  const k = R.stop ? ss(R.stop.t / 0.4) : 0, q = Math.max(k, Math.abs(R.S.world.across || 0), R.S.down > 0 ? 1 : 0); return [[-1, 1].map(e => at(R.sx, R.sy, FRONT, 1.7 * e, 2.9)), [-1, 1].map(e => at(R.x, R.y, lerp(-1.1, 0.4, q), lerp(1, 0.45, q) * e, lerp(4.2, 2.6, q)))];
}
function drawPoles(g, R, sx, sy, u) {
  const [F, H] = poles(R); g.lineCap = 'round';
  for (const [st, wd, off] of [['#4a2c16', 0.62, 0], ['#b98048', 0.36, -0.06], ['rgba(255,226,180,.7)', 0.1, -0.16]]) { g.strokeStyle = st; g.lineWidth = wd * u; g.beginPath(); for (const i of [0, 1]) { g.moveTo(sx(F[i][0] + off), sy(F[i][1] - F[i][2] + off)); g.lineTo(sx(H[i][0] + off), sy(H[i][1] - H[i][2] + off)); } g.stroke(); }
}
function drawSled(g, S, R, A, sx, sy, u) {
  const deg = R.th / DEG, n = clamp(Math.round((deg - SLED.from) / STEP), 0, SLED.n - 1), at = SLED.from + n * STEP, c = Math.cos(at * DEG), s = Math.sin(at * DEG), W = S.world;
  g.save(); g.translate(sx(R.sx), sy(R.sy)); g.rotate((deg - at) * DEG);
  const on = R.load.map((b, i) => ({ ...SLOTS[i], b, i })).filter(q => q.i < SLOTS.length && R.d - q.b.at >= HOP), lean = clamp(-(W.om || 0) * 0.16, -0.5, 0.5);
  const last = Math.max(-9, ...on.map(q => q.b.at + HOP)), e = R.d - last, dip = e < 0.4 ? 0.55 * Math.exp(-9 * e) * Math.cos(22 * e) : 0;
  on.sort((a, b) => a.row - b.row || (c * a.u + s * a.v) - (c * b.u + s * b.v));
  const clear = onGlass(R.sy) ? ss((half(R.sy) - 7 - Math.abs(R.sx - middle(R.sy))) / 5) : 0;
  if (clear > 0) for (const q of on) { const v = q.v + lean * q.row; g.save(); g.globalAlpha *= 0.26 * clear; stone(g, A, q.b.i, (-s * q.u + c * v) * u, (c * q.u + s * v + q.z + 2.6) * u, at + 360 * hash(q.b.i * 3.3), u, LOADED); g.restore(); }
  one(g, A, 'sled', SLED, n, 0, 0, u);
  for (const q of on) { const v = q.v + lean * q.row; hot(g, A, q.b.i, (-s * q.u + c * v) * u, (c * q.u + s * v - q.z + dip * (0.4 + 0.3 * q.row)) * u, at + 360 * hash(q.b.i * 3.3), u, LOADED, heat(R, q.b.i) - 0.09); }
  g.restore();
}
const hop = (R, q, i) => {
  const k = clamp((R.d - q.at) / HOP, 0, 1), to = SLOTS[Math.min(i, SLOTS.length - 1)], e = k * k * (3 - 2 * k) * 0.6 + 0.4 * k, [x, y] = onSled(R, { u: lerp(q.u, to.u, e), v: lerp(q.v, to.v, e) }), end = R.th / DEG + 360 * hash(q.i * 3.3); let d = end - q.deg; d -= 360 * Math.round(d / 360);
  return { x, y, z: lerp(0, to.z, e) + 24 * k * (1 - k), deg: q.deg + d * e, k: lerp(BIG, LOADED, e) };
};
let murk = null;
function murky() {
  if (murk || blind()) return murk; murk = document.createElement('canvas'); murk.width = murk.height = 64; const g = murk.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  for (const [t, a] of [[0, 1], [0.35, 0.8], [0.7, 0.25], [1, 0]]) q.addColorStop(t, `rgba(14,52,118,${a})`); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return murk;
}
function snowOf(g, S, R, A, sx, sy, u) {
  const q = A.s.spray; if (!q || !q.im) return; const H = SPRAY, cw = H.w * H.p, ch = H.h * H.p, life = H.n * H.dt;
  for (const p of R.puffs) {
    const e = Math.max(0, R.d - p.at), k = p.k, out = (1 - Math.exp(-3 * e)) / 3, r = k * (2.4 + 9 * out), up = k * 3.2 * Math.sin(Math.PI * Math.min(1, e / life * 1.15)), a = 0.17 * p.a * ss(e / 0.08) * (1 - e / life); if (a < 0.01) continue;
    g.globalAlpha = a; if (murky()) g.drawImage(murk, sx(p.x + p.vx * out - p.side * 11 * k * out + SUN[0] * up - r), sy(p.y + p.vy * out + 14 * k * out + SUN[1] * up - 0.8 * r), 2 * r * u, 1.6 * r * u);
  }
  g.globalAlpha = 1;
  for (const p of R.puffs) {
    const e = Math.max(0, R.d - p.at), f = e / H.dt, i = Math.min(H.n - 1, Math.floor(f)), t = f - i, dr = (1 - Math.exp(-3 * e)) / 3, k = p.k * u;
    g.save(); g.translate(sx(p.x + p.vx * dr), sy(p.y + p.vy * dr)); g.scale(p.side * k, k); g.rotate(p.tip);
    for (const [j, a] of [[i, 1 - 0.5 * t], [i + 1, t]]) if (j < H.n && a > 0.03) { g.globalAlpha = p.a * a; g.drawImage(q.im, j * cw, p.v * ch, cw, ch, -H.x, -H.y, H.w, H.h); }
    g.restore();
  }
}
export function things(S, o, u, sx, sy, top, bottom) {
  const R = runOf(S, o), A = openPictures(PICS), T = [];
  G.stones.forEach(([x, y], i) => { if (y > top - 4 && y < bottom + 9 && here(S, R, i)) T.push({ y, real: g => hot(g, A, i, sx(x), sy(y), turnOf(i), u, BIG, heat(R, i)) }); });
  R.sky.forEach((q, i) => { const [x, y] = G.stones[i], e = q ? R.c - q.at : 9; if (e >= 0 && e < BURST.n * BURST.dt && y > top - 24 && y < bottom + 24) T.push({ y: y + 0.2, real: g => struck(g, R, A, i, x, y, sx, sy, u) }); });
  if (bottom > G.fin + 40) T.push({ y: G.fin + WAVER[1], real: g => camper(g, R, A, sx, sy, u) }, { y: G.fin + 120, real: g => { ropes(g, R, sx, sy, u); steam(g, R, A, sx, sy, u); } });
  for (const q of R.lost) { const p = rolled(q, R.d); if (p.y > top - 4 && p.y < bottom + 9) T.push({ y: p.y, real: g => stone(g, A, q.i, sx(p.x), sy(p.y - p.z), p.deg, u, p.k) }); }
  const lag = o.stop ? o.stop.dy : 0, ry = R.y - lag, sy_ = R.sy - lag, near = Math.min(sy_, ry), after = Math.max(sy_, near + 0.02), low = sy_ < ry ? Math.max(sy_, Math.min(R.over + 0.01, ry - 0.04)) : sy_;
  if (R.puffs.length) T.push({ y: top - 90, real: g => snowOf(g, S, R, A, sx, sy, u) });
  if (S.started || R.sy > top - 10) {
    T.push({ y: low, real: g => drawSled(g, S, R, A, sx, sy, u) }, { y: Math.min(after + 0.01, Math.max(ry - 0.02, near)), real: g => drawPoles(g, R, sx, sy, u) });
    R.load.forEach((q, i) => { if (R.d - q.at < HOP) T.push({ y: Math.max(sy_, ry - 0.01) + 0.01, real: g => { const p = hop(R, q, i); hot(g, A, q.i, sx(p.x), sy(p.y - p.z), p.deg, u, p.k, heat(R, q.i)); } }); });
  }
  const Q = R.peng, over = R.load.some(q => R.d - q.at < HOP);
  if (Q && Q.pic && Q.y > top - 12 && Q.y < bottom + 12) T.push({ y: Q.P.mode === 'ride' || Q.P.mode === 'hop' ? Math.max(low, over ? ry : low, Q.y - lag) + 0.03 : Q.y - lag + (Q.P.mode === 'air' ? Q.z * 0.5 : 0), real: g => drawPenguin(g, Q, R, sx, sy, u) });
  return T;
}
const comingDown = (S, R, y) => { let best = null; R.sky.forEach((q, i) => { const e = q ? R.c - q.at : 9, [gx, gy] = G.stones[i]; if (e < 0 && e > -1.4 && gy > y - 10 && gy < y + 110 && (!best || gy < best[1])) { const z = -e * SWIFT; best = [gx + q.sl * z, gy, z]; } }); return best; };
function stowaway(g, S, R, o, top, bottom, u) {
  if (R.comes === undefined) R.comes = comes(S); const H = R.comes && thePenguin(); if (!H) { R.peng = null; return; }
  if (R.live && !R.called) { R.called = 1; snd(() => want(PENGUIN)); }
  const Q = R.peng || (R.peng = {}), P = penguinMove(S, R, S.started ? R.d : o.idle || 0, SLOTS, at => solid(S, R, at), (what, x, y) => peng(R, what, x, y), () => comingDown(S, R, R.sy)), [x, y, z] = penguinAt(P, R);
  Object.assign(Q, { P, x, y, z, k: UNITS * P.size, pic: null });
  if (y < top - 24 || y > bottom + 24) return;
  const T = g.getTransform(), aboard = P.mode === 'ride', head = P.head * DEG;
  Q.lift = aboard ? 0 : z / Q.k; Q.head = head; Q.canvas = H.canvas; Q.mouth = null;
  Q.pic = H.draw({ pose: P.pose, ground: P.ground, head, lift: Q.lift, fall: SUN, blink: P.blink, rim: aboard ? 0.4 : 0.1 }, u * T.a * Q.k);
  if (R.d - P.call < 0.8) { const [mx, my, mz] = H.body.mouth(), c = Math.cos(head), s = Math.sin(head); Q.mouth = [c * mx - s * my, (s * mx + c * my) * VIEW[0] - mz * VIEW[1], c, s]; }
}
let MASK = null;
const cell = (g, im, [x, y, w, h], [bx, by, bw, bh], X, Y, k) => g.drawImage(im, x, y, w, h, X + bx * k, Y + by * k, bw * k, bh * k);
function castShadow(g, Q, X, Y, k) {
  const [x, y, w, h] = Q.pic.dark.src, c = MASK || (MASK = document.createElement('canvas')), q = c.getContext('2d'); if (c.width < w || c.height < h) { c.width = Math.max(c.width, w); c.height = Math.max(c.height, h); }
  q.globalCompositeOperation = 'copy'; q.drawImage(Q.canvas, x, y, w, h, 0, 0, w, h); q.globalCompositeOperation = 'source-in'; q.fillStyle = SHADE; q.fillRect(0, 0, w, h); cell(g, c, [0, 0, w, h], Q.pic.dark.box, X, Y, k);
}
function under(g, Q, R, sx, sy, u) {
  groove(g, Q.P, R, sx, sy, u); if (!Q.pic || Q.P.mode === 'ride') return; const X = sx(Q.x), Y = sy(Q.y - Q.z), k = Q.k * u, lying = Q.P.pose.pitch > 0.9, high = Q.z;
  if (Math.abs(Q.x - middle(Q.y)) < half(Q.y) - 7) { g.save(); g.globalAlpha *= lying ? 0.07 : 0.17; cell(g, Q.canvas, Q.pic.back.src, Q.pic.back.box, X, Y, k); g.restore(); }
  g.save(); g.globalAlpha *= 1 - 0.65 * ss(high / 18); castShadow(g, Q, X, Y, k); g.restore();
  if (high < 0.5 && !lying) contact(g, X, Y, k, 0.22, 0.2, '16,50,104');
}
function contact(g, X, Y, k, r, a, ink) {
  g.save(); g.translate(X, Y); g.scale(r * k, r * k * 0.5); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(${ink},${a})`); q.addColorStop(0.55, `rgba(${ink},${a * 0.6})`); q.addColorStop(1, `rgba(${ink},0)`); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 1, 0, 6.283); g.fill(); g.restore();
}
function drawPenguin(g, Q, R, sx, sy, u) {
  const X = sx(Q.x), Y = sy(Q.y - Q.z), k = Q.k * u, P = Q.P;
  if (P.mode === 'ride') {
    if (R.load.length < 5) castShadow(g, Q, X, Y, k); if (P.up < 0.5) contact(g, X, Y, k, 0.17, 0.42, '12,14,30');
  }
  chips(g, Q, R, X, Y, k, u);
  cell(g, Q.canvas, Q.pic.it.src, Q.pic.it.box, X, Y, k);
  if (Q.mouth) {
    const t = (R.d - P.call) / 0.8, [mx, my, c, s] = Q.mouth; if (t < 0 || t > 1) return; g.save();
    for (let i = 0; i < 3; i++) { const d = t * (0.10 + 0.06 * i), px = X + (mx + c * d) * k, py = Y + (my + s * d * VIEW[0] - 0.09 * t * (0.6 + 0.3 * i)) * k, r = (0.022 + 0.07 * t + 0.012 * i) * k, f = g.createRadialGradient(px, py, 0, px, py, r); f.addColorStop(0, `rgba(255,255,255,${0.5 * (1 - t)})`); f.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = f; g.beginPath(); g.arc(px, py, r, 0, 6.283); g.fill(); }
    g.restore();
  }
}
function chips(g, Q, R, X, Y, k, u) {
  const t = (R.d - Q.P.kickAt) / 0.34; if (t < 0 || t > 1) return; const c = Math.cos(Q.head), s = Math.sin(Q.head);
  g.save(); g.fillStyle = '#f4fbff'; g.globalAlpha *= 0.9 * (1 - t * t);
  for (let i = 0; i < 9; i++) {
    const n = hash(i * 7.3 + Math.floor(Q.P.kickAt * 31)), m = hash(i * 2.9 + Math.floor(Q.P.kickAt * 17)), back = 0.3 + (0.08 + 0.3 * n) * t, across = (m - 0.5) * (0.16 + 0.34 * t), up = (0.05 + 0.2 * m) * 4 * t * (1 - t);
    g.beginPath(); g.arc(X + (-c * back - s * across) * k, Y + ((-s * back + c * across) * VIEW[0] - up) * k, (0.007 + 0.011 * n) * k, 0, 6.283); g.fill();
  }
  g.restore();
}
function groove(g, P, R, sx, sy, u) {
  const Q = P.trail.filter(p => R.d - p[2] < 0.75 && p[3] < 0.1); if (Q.length < 3) return;
  g.save(); g.lineCap = 'butt';
  for (const [off, wide, a, ink] of [[0, 1.7, 0.2, '244,251,255'], [-1.9, 0.3, 0.36, '248,253,255'], [1.9, 0.3, 0.36, '248,253,255']]) {
    for (let i = 1; i < Q.length; i++) {
      const p = Q[i - 1], q = Q[i], dx = q[0] - p[0], dy = q[1] - p[1], m = Math.hypot(dx, dy) || 1, fade = 1 - (R.d - q[2]) / 0.75, grow = Math.min(1, (Q.length - i) / 6), nx = -dy / m * off, ny = dx / m * off; if (fade <= 0) continue;
      g.strokeStyle = `rgba(${ink},${(a * fade * (0.3 + 0.7 * grow)).toFixed(3)})`; g.lineWidth = wide * (0.35 + 0.65 * fade) * u; g.beginPath(); g.moveTo(sx(p[0] + nx), sy(p[1] + ny)); g.lineTo(sx(q[0] + nx), sy(q[1] + ny)); g.stroke();
    }
  }
  g.restore();
}
const solid = (S, R, at) => [...S.gates.filter(q => Math.abs(q.y - at) < 9).flatMap(q => posts(q).map(([x, y]) => [x, y, 3.6])), ...G.stones.flatMap(([x, y], i) => (Math.abs(y - at) < 9 && here(S, R, i) ? [[x, y, 5.4]] : [])), ...R.lost.map(q => rolled(q, R.d)).filter(p => Math.abs(p.y - at) < 9).map(p => [p.x, p.y, 5.4])];
function peng(R, what, x, y) {
  if (what === 'lands' || what === 'bumps') for (let i = 0; i < 3; i++) puff(R, x + (i - 1) * 1.4, y + 0.4 * i, i % 2 ? 1 : -1, what === 'lands' ? 0.6 + 0.1 * i : 0.45, 0.9);
  if (what === 'flung') for (const d of [-1, 1]) puff(R, x + d * 1.2, y, d, 0.6, 0.9);
  if (!R.live) return;
  if (what === 'flung') snd(() => play('peng1', { gain: 1, rate: 0.96 + 0.16 * Math.random(), pan: pan(x) }));
  else if (what === 'lands') snd(() => { play('body2', { gain: 0.4, rate: 1.5, pan: pan(x) }); play('scrape', { gain: 0.35, rate: 1.4, pan: pan(x) }); });
  else if (what === 'aboard') snd(() => { play('rock2', { gain: 0.25, rate: 1.8, pan: pan(x) }); if (Math.random() < 0.5) play('peng2', { gain: 0.7, delay: 0.12, rate: 0.95 + 0.12 * Math.random(), pan: pan(x) }); });
  else if (what === 'proud') snd(() => play('peng2', { gain: 0.45, rate: 0.82 + 0.06 * Math.random(), pan: pan(x) }));
  else if (what === 'hot') snd(() => play('peng1', { gain: 0.55, rate: 1.28 + 0.1 * Math.random(), pan: pan(x) }));
}
const FLY = [[0, 86, 1210, 6.5], [0.35, 83, 1216, 12], [0.9, 84, 1252, 14.5], [1.5, 87, 1306, 15.5], [2.1, 84, 1364, 16], [2.7, 74, 1422, 17], [3.3, 54, 1470, 19], [4, 20, 1512, 23], [4.7, -18, 1544, 29]], LEAVE = 1070, PAIR = [[0, 0, 0, 0], [0.2, 2.6, 9.3, 0.5]];
const flying = t => {
  let i = 1; while (i < FLY.length - 1 && FLY[i][0] < t) i++; const a = FLY[i - 1], b = FLY[i], p = FLY[i - 2] || a, n = FLY[i + 1] || b, h = b[0] - a[0], u = clamp((t - a[0]) / h, 0, 1), v = 1 - u;
  return [1, 2, 3].map(k => a[k] * (1 + 2 * u) * v * v + b[k] * u * u * (3 - 2 * u) + h * u * v * (v * (b[k] - p[k]) / (b[0] - p[0]) - u * (n[k] - a[k]) / (n[0] - a[0])));
};
function petrels(g, S, R, A, sx, sy, u, top, bottom) {
  const q = A.s.petrel; if (!q || !q.im || top > 1600 || bottom < 1185) return; if (R.y > LEAVE && R.fly == null) R.fly = R.d;
  PAIR.forEach(([late, dx, dy, dz], j) => {
    const t = R.fly == null ? -1 : R.d - R.fly - late - 0.15; if (t > FLY[FLY.length - 1][0]) return;
    const T = Math.max(0, t), k = 1 - ss(T / 0.8) * 0.4, [x, y, z] = flying(T), [x2, y2] = flying(T + 0.05), sit = t < 0, turn = sit ? 0.7 - 1.1 * j : -Math.atan2(x2 - x, y2 - y), beat = T < 1 || (T * 0.8) % 1 < 0.6, n = sit ? 13 : beat ? Math.floor(T * 66) % 12 : 12, X = x + dx * k, Y = y + dy * k, Z = z + dz;
    g.save(); g.globalAlpha *= 0.5; one(g, { s: { petrel: { im: inShade(q.im, 'rgb(16,62,132)') } } }, 'petrel', PETREL, n, sx(X + (sit ? 0.6 : Z * SUN[0])), sy(Y - (sit ? Z - 0.5 : -Z * SUN[1])), u, 0.76, turn); g.restore();
    const p = seen(R.L, X, Y, Z); one(g, A, 'petrel', PETREL, n, sx(p.x), sy(p.y), u, 0.76 * p.k, turn);
  });
}
const BLOWN = [[1, 790], [-1, 885], [1, 985], [-1, 1745], [1, 1840], [-1, 2440], [1, 2745]], CLOSE = 86;
let FOG = null;
function fog() {
  if (FOG || blind()) return FOG; const c = FOG = document.createElement('canvas'), W = c.width = 128, H = c.height = 384, n = 4, h = H / n, g = c.getContext('2d'), D = g.createImageData(W, H), p = D.data;
  const no = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), f = ss(x - i), q = ss(y - j), v = (a, b) => hash(a * 1.31 + b * 17.7 + s); return lerp(lerp(v(i, j), v(i + 1, j), f), lerp(v(i, j + 1), v(i + 1, j + 1), f), q); };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = Math.floor(y / h), a = x / W * 2 - 1, b = (y % h) / h * 2 - 1, bend_ = 0.5 * (no(a * 1.4 + 5, b, k * 9) - 0.5), r = Math.hypot(a * 1.02, (b + bend_) * 1.25), f = 0.55 * no(a * 2.2 + b, b * 3.2, k * 31 + 2) + 0.3 * no(a * 4.6 + b * 2, b * 7, k * 31 + 3) + 0.15 * no(a * 10, b * 14, k * 31 + 4);
    const i = 4 * (y * W + x); p[i] = p[i + 1] = p[i + 2] = 255; p[i + 3] = 255 * ss((1 - r) / 0.75) * ss((f - 0.30) / 0.42) * ss((1 - Math.abs(b)) / 0.25) * ss((1 - Math.abs(a)) / 0.25);
  }
  keep(() => g.putImageData(D, 0, 0), null, []); return c;
}
function close(g, S, o, R, sx, sy, u, top, bottom) {
  const L = R.L, on = 1 - (L.still || 0); if (on <= 0 || o.calm) return; const I = fog(), h = I && I.height / 4; if (!I) return;
  const one_ = (i, x, y, w, a, t) => { if (a < 0.01 || y < top - w || y > bottom + w) return; g.save(); g.globalAlpha *= a * on; g.translate(sx(x), sy(y)); g.rotate(t); g.drawImage(I, 0, (i % 4) * h, I.width, h, -w * u / 2, -w * 0.375 * u, w * u, w * 0.75 * u); g.restore(); };
  BLOWN.forEach(([e, y], i) => { if (y < top - 60 || y > bottom + 140) return; const p = seen(L, 50 + e * 13, y, CLOSE - 6); one_(i, 50 + e * 53 + 0.3 * (p.x - 50 - e * 13 * p.k), p.y, 40, 0.30, e * 0.9); });
}
export function air(g, S, o, u, sx, sy, top, bottom, under = false) {
  if (!under) keep(() => { const R = runOf(S, o), A = openPictures(PICS); dust(g, S, o, R, sx, sy, u); falling(g, R, A, sx, sy, u, top, bottom); petrels(g, S, R, A, sx, sy, u, top, bottom); close(g, S, o, R, sx, sy, u, top, bottom); }, null, []);
}
const HANG = 14;
function dust(g, S, o, R, sx, sy, u) {
  const k = clamp((S.speed - 38) / 34, 0, 1) * (S.started && !S.ended && !(S.down > 0) && !o.calm ? 1 : 0); if (k <= 0) return; const lx = (S.vx || 0) * 0.04, ly = S.speed * 0.04 * (0.6 + 0.6 * k);
  g.save(); g.lineCap = 'round'; g.lineWidth = Math.max(0.6, 0.11 * u);
  for (let j = Math.floor((R.y - 34) / HANG); j <= (R.y + 62) / HANG; j++) for (let i = Math.floor((R.x - 40) / HANG); i <= (R.x + 40) / HANG; i++) {
    const h = hash(i * 17.3 + j * 53.9), x = (i + hash(h * 77)) * HANG, y = (j + hash(h * 41)) * HANG, off = Math.hypot((x - R.x) / 40, (y - R.y - 14) / 48), a = k * (0.12 + 0.30 * h) * ss((1 - off) / 0.4) * ss((Math.hypot(x - R.x, y - R.y) - 5) / 5); if (a < 0.02) continue;
    const X = sx(x), Y = sy(y), X2 = sx(x - lx), Y2 = sy(y - ly), q = g.createLinearGradient(X, Y, X2, Y2); q.addColorStop(0, `rgba(255,250,240,${a.toFixed(3)})`); q.addColorStop(1, 'rgba(226,240,255,0)'); g.strokeStyle = q; g.beginPath(); g.moveTo(X, Y); g.lineTo(X2, Y2); g.stroke();
  }
  g.restore();
}
const WAVER = [75.2, 67.5, 0.3], TENTS = [[17, 80, 34, 11.6, 2.6], [32, 103, 41, 11.2, 3], [71, 105, 27, 11.8, 3], [87.5, 83, 38, 11.2, 2.8]], AT = [1.9, 1.35];
const camper = (g, R, A, sx, sy, u) => {
  const q = A.s.camper; if (!q || !q.im) return; const n = R.y > G.fin - 190 ? Math.floor(R.d * 10) % 8 : 0, p = seen(R.L, WAVER[0], G.fin + WAVER[1], WAVER[2]), x = sx(p.x), y = sy(p.y);
  g.save(); g.translate(x, y); g.transform(1, 0, -SUN[0], -SUN[1], 0, 0); g.globalAlpha *= 0.42; one(g, { s: { camper: { im: inShade(q.im, 'rgb(40,80,150)') } } }, 'camper', CAMPER, n, 0, 0, u); g.restore();
  one(g, A, 'camper', CAMPER, n, x, y, u, p.k);
};
function ropes(g, R, sx, sy, u) {
  g.save(); g.lineCap = 'round'; for (const [x, d, turn, tall, z0] of TENTS) for (let i = 0; i < 4; i++) {
    const a = (turn + 45 + i * 90) * DEG, c = Math.cos(a), s = Math.sin(a); if (s < -0.8) continue; const y = G.fin + d, out = s > 0.8 ? 9 : 11.5, hi = seen(R.L, x + c * AT[0], y + s * AT[0], z0 + tall * 0.72), lo = seen(R.L, x + c * out, y + s * out, z0 - 0.2);
    const X = sx(hi.x), Y = sy(hi.y), X2 = sx(lo.x), Y2 = sy(lo.y), sag = 0.5 * u;
    g.strokeStyle = 'rgba(74,52,28,.9)'; g.lineWidth = 0.15 * u; g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo((X + X2) / 2, (Y + Y2) / 2 + sag, X2, Y2); g.stroke(); g.lineWidth = 0.42 * u; g.strokeStyle = '#7b5a34'; g.beginPath(); g.moveTo(X2, Y2 + 0.35 * u); g.lineTo(X2 - c * 0.2 * u, Y2 - 0.8 * u); g.stroke();
  }
  g.restore();
}
function steam(g, R, A, sx, sy, u) {
  const q = A.s.smoke; if (!q || !q.im) return; const [x, d, , tall, z0] = TENTS[1];
  for (const lit of [0, 1]) { const S = { s: { smoke: { im: inShade(q.im, lit ? 'rgb(249,251,255)' : 'rgb(60,98,165)') } } }; for (let j = 0; j < 11; j++) {
    const a = ((R.d * 0.3 + j / 11) % 1 + 1) % 1, X = x + 15 * a * a + 1.4 * Math.sin(R.d * 1.3 + j * 2.1) * a, Y = G.fin + d + 3 * a, h = tall + 0.4 + 11 * a, p = lit ? seen(R.L, X, Y, z0 + h) : seen(R.L, X + SUN[0] * h, Y + SUN[1] * h, z0);
    one(g, S, 'smoke', SMOKE, j % 3, sx(p.x), sy(p.y), u, (0.14 + 0.72 * a) * p.k, j * 1.7 + 0.7 * a, (lit ? 0.9 : 0.24) * ss(a / 0.1) * (1 - a) ** (lit ? 0.9 : 1.2));
  } }
}
export const tally = (S, most = 0) => { const n = S.world.load; return { label: 'Meteorites', n, text: `${n} of ${G.stones.length}`, best: most > n ? 'best ' + most : most === n && most ? 'your best' : most ? 'new best' : '' }; };
const ICON = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4.2 13.6 L6.4 7.2 L12.2 4 L18 5.8 L20.8 11.6 L18.6 17.8 L12.6 20.4 L6.6 18.6 Z" fill="#1d1714" stroke="#fff" stroke-opacity=".75" stroke-width="1.2" stroke-linejoin="round"/><path d="M7.6 11.6 L9 8.4 L12.2 6.6 L13.4 8.6 L10.4 10.4 Z" fill="#c9ad86"/><circle cx="14.8" cy="13.4" r="1.7" fill="#4d4038"/><circle cx="10.4" cy="15.4" r="1.1" fill="#4d4038"/></svg>';
export const takes = S => ({ n: S.world.load, icon: ICON });
