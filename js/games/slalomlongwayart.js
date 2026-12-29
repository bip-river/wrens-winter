import { keep } from './slalompalette.js';
import { play } from '../core/sfx.js';
import { bell } from './slalomsong.js';
import { lean } from './slalomdepth.js';
import { openPictures } from './slalompictures.js';
import { gateNow, postsOf, snowUp, topOf } from './slalomgates.js';
import { PICS, LAY as Y } from './slalomlongwaylay.js';
import { FIRES, FORKS, PACK, SNOWS, STAR as FALLS, heaped, inSnow, level, which } from './slalomlongway.js';
import { RISE as HILL, floorAt, isUp, lampFoot, leaned, litTree, lying, seat, seatsOf, sunk, tarnAt, torchFoot, tree, treeFoot } from './slalomlongwayhigh.js';
import { BONES, FLAT, NOSE, WolfBody } from './slalomwolfbody.js';
import { COATS, SHOW, pace, theWolves } from './slalomwolfshow.js';
import { SPRAY } from './slalomspray.js';
import { NIGHT, deepSnow } from './slalomlongwaysnow.js';
import { COME, FALL, GO, RISE, newWolf, packStep, placed } from './slalomlongwaypack.js';
import { resting, restPics } from './slalomrest.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const TAU = Math.PI * 2;
const { lifted, snowStep, snowThings, trenches } = deepSnow({ ...NIGHT, where: heaped });
const snd = f => { try { f(); } catch {  } };
const canvas = (w, h) => (typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }));
const blind = () => typeof OffscreenCanvas !== 'function' && typeof document === 'undefined';
const made = {};
resting(() => restPics(made));
const once = (k, f) => made[k] || (made[k] = blind() ? null : keep(f, null, []));

export const LOOK25 = { glow: 1, sky: 1, torch: 1, back: 1, night: 1 };
export const SNOW = '#16265c';

const pool = (k, c, h = 0.24) => once(k, () => { const im = canvas(128, 128), g = im.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); for (let i = 0; i <= 14; i++) { const r = i / 14; q.addColorStop(r, `rgba(${c},${((h * h / (h * h + r * r)) ** 1.05 * (1 - ss((r - 0.55) / 0.45))).toFixed(3)})`); } g.fillStyle = q; g.fillRect(0, 0, 128, 128); return im; });
const hollow = () => pool('hollow', '14,24,78', 0.5), warm = () => pool('warm', '255,138,52'), blue = () => pool('blue', '64,132,255', 0.34), halo = () => pool('halo', '255,150,70', 0.16), STAR = () => once('star', () => { const c = canvas(64, 64), g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.13, 'rgba(236,246,255,.95)'); q.addColorStop(0.24, 'rgba(150,200,255,.42)'); q.addColorStop(0.5, 'rgba(90,150,255,.13)'); q.addColorStop(1, 'rgba(70,120,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return c; });
const rose = () => pool('rose', '255,92,138', 0.3);
const puff = () => pool('puff', '150,168,214', 0.6);
const lay = (g, im, x, y, rx, ry, a) => { if (!im || a <= 0.004) return; g.globalAlpha = Math.min(1, a); g.drawImage(im, x - rx, y - ry, 2 * rx, 2 * ry); if (a > 1) { g.globalAlpha = Math.min(1, a - 1); g.drawImage(im, x - rx, y - ry, 2 * rx, 2 * ry); } };
const flick = (t, id) => 1 + 0.06 * Math.sin(t * 11.3 + id * 3.1) + 0.05 * Math.sin(t * 17.9 + id * 7.7) + 0.035 * Math.sin(t * 29.3 + id * 1.9);
const lightUp = e => (e < 0 ? 0 : ss(e / 0.2) * (1 + 0.9 * Math.exp(-2.4 * e)));
const blaze = (S, R, i) => { const at = S.world.lit[i]; return at ? lightUp(at < 0 ? 99 : R.t - at) * flick(R.now, i * 5) : 0; };
const TOP = Y.fires.length - 1, LAST = Y.fires[TOP], avenue = (S, R, y) => { const at = S.world.lit[TOP]; return at ? lightUp(at < 0 ? 99 : R.t - at - 0.25 - (y - LAST[1]) / 260) : 0; };
const toward = (R, k, side) => 0.5 + 0.5 * side * R.sides[k], quiet = (R, i) => (Y.fires[i][5] ? toward(R, which(Y.fires[i][1]), Y.fires[i][5]) : 1);

const CELL = [96, 144, 48, 128, 92];
function flame(g, A, x, y, h, u, t, id, { w = 1, blown = 0, back = 0, a = 1 } = {}) {
  const s = A.s.flame; if (!s || h <= 0.05) return;
  const i = Math.floor(t * 20 + id * 7.3) % 24, k = h / CELL[4] * u;
  g.save(); g.translate(x, y); g.transform(1, 0, -blown, 1 - back * 0.45, 0, 0); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a;
  g.drawImage(s.im, (i % 8) * CELL[0], Math.floor(i / 8) * CELL[1], CELL[0], CELL[1], -CELL[2] * k * w, -CELL[3] * k, CELL[0] * k * w, CELL[1] * k);
  g.globalAlpha = a * 0.6; g.drawImage(s.im, (i % 8) * CELL[0], Math.floor(i / 8) * CELL[1], CELL[0], CELL[1], -CELL[2] * k * w * 0.72, -CELL[3] * k * 0.7, CELL[0] * k * w * 0.72, CELL[1] * k * 0.7);
  g.restore();
}

const RUNS = new WeakMap();
function runOf(S, o) {
  const t = (S.time || 0) + (o && o.stop ? o.stop.t : 0);
  let R = RUNS.get(S); if (R && !o) return R;
  if (!R || t < R.t - 0.05) RUNS.set(S, R = { t, dt: 0, n: 0, seen: S.world.ev.length, pack: [], bits: [], prints: [], fed: [], wake: [], sides: [...S.world.sides], burn: S.world.flame, torch: S.world.torch, out: new Map(), by: new Map(), said: 0 });
  if (t !== R.t) { R.dt = Math.min(0.05, Math.max(0, t - R.t)); R.t = t; R.n++; }
  R.now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0;
  if (o) { R.x = o.x + (o.stop ? o.stop.dx || 0 : 0); R.y = o.y + (o.stop ? o.stop.dy || 0 : 0); R.back = o.back || 0; }
  if (S.ended && R.end == null) R.end = t; else if (!S.ended) R.end = null;
  return R;
}
const seenX = (w, R) => w.x - (w.here ? (R.back || 0) * w.v * Math.sin(w.a) : 0), seenY = (w, R) => w.y - (w.here ? (R.back || 0) * w.v * Math.cos(w.a) : 0);
export const packOf = S => (RUNS.get(S) || { pack: [] }).pack;
const bit = (R, x, y, z, vx, vy, vz, long, r, c, drag = 1.2, fall = 0) => { if (R.bits.length < 420) R.bits.push({ x, y, z, vx, vy, vz, t: R.t, long, r, c, drag, fall, w: hash(R.bits.length * 3.7 + R.t * 91) }); };
const join = (R, i, x, y, t) => { const w = newWolf(R.pack.length, Y.fires[i][6], t, x, y); R.pack.push(w); return w; };

const WAKE = 5, PRINT = 2.6;
const HOWLS = ['howl1', 'howl2', 'howl3'];
const howl = (i, gain, delay = 0, rate = 1) => play(HOWLS[i % 3], { gain, delay, rate: rate * [1, 1, 1][i % 3], lp: 3400 });
function see(S, o) {
  const R = runOf(S, o), W = S.world, E = W.ev; if (R.did === R.n) return R; R.did = R.n;
  if (R.seen > E.length) R.seen = 0;
  const due = E.slice(R.seen).filter(e => (e[1] === 'fire' && Y.fires[e[2]][3] !== 'den') || e[1] === 'den').length + (W.den === 1 ? 1 : 0);
  while (R.pack.length < W.n - due) placed(join(R, Y.fires.findIndex((f, i) => W.lit[i] && !R.pack.some(w => w.fire === f[6])), S.x, S.y, R.t - 9), R.pack, S, R.t);
  for (; R.seen < E.length; R.seen++) {
    const [t, k, a, b, c, d, e1] = E[R.seen];
    if (k === 'fire') {
      const [x, y] = Y.fires[a], big = a === TOP, z = big ? 19 : 12.6, under = Y.fires[a][3] === 'den'; if (!under) join(R, a, x, y, t); else R.den = { t, x, y };
      for (let i = 0; i < 64; i++) { const h = hash(i * 1.7 + a), q = hash(i * 3.3 + a * 2), an = TAU * h; bit(R, x + 1.6 * Math.cos(an), y, z + 2 * q, 7 * Math.cos(an) * q, 5 * Math.sin(an) * q, 18 + 74 * q * q, 0.7 + 0.9 * q, 0.16 + 0.24 * hash(i * 7), i % 3, 0.9); }
      snd(() => { play('torch', { gain: 1, rate: big ? 0.7 : 0.9 }); play('fire', { gain: 0.8, rate: big ? 0.75 : 1 }); });
      snd(() => { for (let i = 0; i < 4; i++) bell(d - 1 + i * 2, { vel: 0.3 + 0.08 * i, after: 0.12 + i * 0.1, pan: 0.2 * (i - 1.5) }); });
      if (!under) snd(() => { howl(d - 1, 0.5, RISE + FALL * 0.7); play('silk', { gain: 0.7, rate: 0.7, delay: RISE + 0.35 }); });
    } else if (k === 'burn') {
      const now = e1, was = d, snow = E[R.seen][7], q = S.gates.find(q => q.state && Math.abs(q.y - b) < 5), P = q ? postsOf(q).filter((_, i) => !q.alt || (i > 1) === (W.sides[which(q.y)] > 0)).slice(0, 2) : [];
      if (now > was || (c && now === 100)) { for (const p of P) for (let i = 0; i < 6; i++) R.fed.push({ x: p[0], y: p[1], t: t + i * 0.024, w: hash(i * 3.7 + p[0]), snow }); snd(() => bell(Math.min(14, c - 1), { vel: 0.2 + 0.02 * Math.min(8, c), after: 0.02, pan: (a - 50) / 90 })); }
      else { for (let i = 0; i < 9; i++) bit(R, a - 3 + 2 * hash(i), b, 7, 5 * (hash(i * 3) - 0.5), 0, 5 + 5 * hash(i * 5), 0.6 + 0.5 * hash(i * 7), 1.1 + hash(i * 9), 'smoke', 0.8); snd(() => play('mist', { gain: 0.55, rate: 0.85 })); }
      if (now === 100 && was < 100) { R.full = t; snd(() => { play('torch', { gain: 0.8, rate: 0.75 }); howl(1, 0.55, 0.12); howl(2, 0.4, 0.5); }); }
    } else if (k === 'den') {
      const [x, y] = Y.den, w = join(R, Y.fires.findIndex(f => f[3] === 'den'), x, y, t); R.den = null; Object.assign(w, { c: 7, k: w.k * 1.17, here: t, form: 1, z: 0, x, y, v: 62, a: x > S.x ? 0.1 : -0.1, leap: { t, long: 0.8, high: 11 }, joy: t, land: [x, y] });
      for (let i = 0; i < 70; i++) { const h = hash(i * 1.7), an = TAU * hash(i * 3.1); bit(R, x + 3 * Math.cos(an) * h, y, 1, 34 * Math.cos(an) * h, 20 + 22 * Math.sin(an) * h, 16 + 34 * hash(i * 5.3), 0.7 + 0.7 * h, i % 3 ? 0.9 + 1.8 * h : 0.3 + 0.3 * h, i % 3 ? 'glow' : 'star', 1.7, 60); }
      snd(() => { play('plunge2', { gain: 0.9, rate: 0.95 }); howl(0, 0.7, 0.55, 1.12); for (let i = 0; i < 5; i++) bell(3 + i * 2, { vel: 0.34, after: 0.1 + i * 0.09, pan: 0.2 * (i - 2) }); });
    } else if (k === 'side') snd(() => { play(a > 0 ? 'mist' : 'torch', { gain: 0.45, rate: 1.4 }); for (let i = 0; i < 3; i++) bell(a > 0 ? 6 + i * 2 : 2 + i * 2, { vel: 0.16, after: 0.05 + i * 0.09, pan: b * 0.4 }); });
    else if (k === 'tree') {
      for (let i = 0; i < 30; i++) { const h = hash(i * 1.7), an = TAU * hash(i * 3.1); bit(R, a + 5 * Math.cos(an) * h, b + 10, 2, 16 * Math.cos(an) * h, 10 + 12 * h, 8 + 16 * hash(i * 5.3), 0.6 + 0.5 * h, 0.8 + 1.2 * h, 'smoke', 1.7, 50); }
      for (const w of R.pack) if (w.here) w.joy = t - 9; snd(() => { play('silk', { gain: 0.8, rate: 0.75, lp: 1700 }); howl(1, 0.4, 0.2); bell(4, { vel: 0.3, after: 0.05 }); bell(8, { vel: 0.3, after: 0.17 }); });
    } else if (k === 'star') snd(() => play('silk', { gain: 0.7, rate: 1.5, lp: 5200, pan: (Y.stars[a][0] - 50) / 60 }));
    else if (k === 'hole') {
      const [x, y] = Y.stars[a]; for (let i = 0; i < 44; i++) { const h = hash(i * 1.7 + a), an = TAU * hash(i * 3.1 + a); bit(R, x + 2 * Math.cos(an), y, 1, 34 * Math.cos(an) * h, 22 * Math.sin(an) * h, 14 + 30 * hash(i * 5.3), 0.6 + 0.6 * h, i % 3 ? 0.9 + 1.5 * h : 0.26 + 0.2 * h, i % 3 ? 'smoke' : 'star', 1.8, 60); }
      snd(() => { play('plunge2', { gain: 1, rate: 0.7 }); play('fire', { gain: 0.6, rate: 0.6 }); });
    } else if (k === 'caught') { const [x, y] = Y.stars[a]; for (let i = 0; i < 14; i++) R.fed.push({ x: x + 3 * (hash(i) - 0.5), y: y + HEAD, t: t + i * 0.014, w: hash(i * 3.7), rose: 1 }); snd(() => { for (let i = 0; i < 3; i++) bell(5 + i * 3, { vel: 0.3, after: i * 0.07 }); }); }
    else if (k === 'dark') {
      R.by.set(a, t); const [x, y] = Y.fires[a], close = b < PACK.near + 6; if (close) for (let i = 0; i < 14; i++) { const h = hash(i * 1.7 + a), an = TAU * h; bit(R, x + Math.cos(an), y, a === TOP ? 19 : 12.6, 7 * Math.cos(an), 4 * Math.sin(an), 6 + 16 * hash(i * 3.3), 0.4 + 0.5 * h, 0.12 + 0.14 * h, i % 3, 1.4); }
      snd(() => { play('mist', { gain: 0.4, rate: 0.6 }); if (close) play('torch', { gain: 0.3, rate: 1.7 }); });
    }
    else if (k === 'rough') { for (let i = 0; i < 30; i++) { const an = Math.PI * hash(i * 2.3), h = hash(i * 5.7); bit(R, a + 5 * (h - 0.5), b, 0.5, 26 * Math.cos(an) * h, 16 * Math.sin(an) * h, 12 + 14 * hash(i * 3.1), 0.5 + 0.4 * h, 0.9 + 0.9 * h, 'smoke', 2, 60); } snd(() => play('plunge2', { gain: 0.8, rate: 1.25 })); }
    else if (k === 'out') { for (let i = 0; i < 12; i++) bit(R, a + 2 * hash(i), b, 2, 3 * (hash(i * 3) - 0.5), 0, 6 + 5 * hash(i * 5), 0.9 + 0.6 * hash(i * 7), 1.6 + hash(i * 9), 'smoke', 0.8); snd(() => play('mist', { gain: 0.8, rate: 0.7 })); }
    else if (k === 'knock') { const [x, y] = Y.fires[a], z = a === TOP ? 19 : 12.6; for (let i = 0; i < 16; i++) { const h = hash(i * 1.7 + a), an = TAU * h; bit(R, x + Math.cos(an), y, z, 9 * Math.cos(an), 5 * Math.sin(an), 4 + 10 * hash(i * 3.3), 0.4 + 0.5 * h, 0.12 + 0.14 * h, i % 3, 1.4, 20); } snd(() => play('torch', { gain: 0.4, rate: 1.6 })); }
    else if (k === 'again') snd(() => play('torch', { gain: 0.6, rate: 1.3 }));
    else if (k === 'gate') { R.out.set(a, t); if (b) snd(() => play('mist', { gain: 0.25, rate: 1.7 })); }
    else if (k === 'leap') { snd(() => { play('silk', { gain: 1, rate: 0.55, lp: 1600 }); if (e1 > 0.9) { howl(0, 0.75, 0.35); if (a > 2) howl(1, 0.5, 0.7); } }); snd(() => { for (let i = 0; i < Math.max(2, a); i++) bell(i, { vel: 0.35 + 0.05 * i, after: 0.05 + i * 0.13, pan: 0.25 * Math.sin(i * 2) }); }); }
    else if (k === 'land' && c >= 0) { for (let i = 0; i < 26; i++) { const an = TAU * hash(i * 2.3); bit(R, a + 3 * Math.cos(an), b + 2 * Math.sin(an), 0.4, 22 * Math.cos(an) * hash(i), 14 * Math.sin(an) * hash(i * 3), 9 * hash(i * 5), 0.7, 0.2 + 0.2 * hash(i * 7), 'star', 2.4, 16); } snd(() => play('plunge2', { gain: 0.7, rate: 0.8 })); }
  }
  W.sides.forEach((v, i) => { R.sides[i] += (v - R.sides[i]) * Math.min(1, R.dt * 4); });
  R.burn += (W.flame - R.burn) * Math.min(1, R.dt * (W.flame > R.burn ? 5 : 8));
  const drop = snowStep(R, S, heaped(R.x, R.y) && !(S.air > 0) && !(S.down > 0) && !S.ended);
  if (drop === 'in') snd(() => { play('plop2', { gain: 1, rate: 0.55, lp: 1100 }); play('swish', { gain: 1, rate: 0.5, lp: 1500 }); play('snowfall', { gain: 0.5, rate: 0.8, lp: 2400, delay: 0.12 }); });
  else if (drop === 'out') snd(() => play('swish', { gain: 0.6, rate: 0.95, lp: 5200 }));
  if (R.dt && inSnow(R.x, R.y) && !(S.air > 0) && !(S.down > 0)) R.wake.push([R.x, R.y, R.t, S.float || 0]); else if (R.wake.length && R.wake.at(-1)) R.wake.push(null);
  while (R.wake.length && (!R.wake[0] || R.t - R.wake[0][2] > WAKE)) R.wake.shift(); R.fed = R.fed.filter(b => R.t - b.t < 0.5);
  R.torch += ((W.torch && !(S.down > 0) ? 1 : 0) - R.torch) * Math.min(1, R.dt * 9);
  const T = R.hand; if (T && R.dt && R.torch > 0.5 && !S.ended) { R.shed = (R.shed || 0) + R.dt * (6 + S.speed * 0.32) * (0.3 + 1.5 * R.burn); while (R.shed > 1) { R.shed--; const h = hash(R.t * 77 + R.shed); bit(R, S.x + T.x + 0.6 * (h - 0.5), S.y, -T.y + h, (S.vx || 0) * 0.25 + 6 * (h - 0.5), S.speed * 0.2, 5 + 9 * hash(R.t * 31), 0.5 + 0.6 * h, 0.1 + 0.12 * h, Math.floor(h * 3), 2); } }
  packStep(R.pack, S, { t: R.t, dt: R.dt, end: R.end != null && !(S.down > 0) ? R.t - R.end : null, x: R.x, y: R.y, on: heard(R) });
  for (const w of R.pack) { if (!w.here || !w.body.now || !R.dt) continue; const N = w.body.now, x = w.x + N[39] * w.k, y = w.y + (N[40] * FLAT) * w.k - w.z - N[41] * w.k, L = w.after || (w.after = []); L.push([x, y, R.t]); while (L.length && R.t - L[0][2] > STREAM) L.shift(); if (w.v > 20 && !w.gone && hash(R.t * 53 + w.id * 7) < R.dt * 7) { const h = hash(R.t * 91 + w.id); bit(R, x + 2 * (h - 0.5), y, 0, w.v * Math.sin(w.a) * 0.25, w.v * Math.cos(w.a) * 0.3, 0, 0.5 + 0.6 * h, 0.09 + 0.12 * h, 'star', 1.5); } }
  R.bits = R.bits.filter(b => R.t - b.t < b.long); while (R.prints.length && R.t - R.prints[0].t > PRINT) R.prints.shift();
  return R;
}

const heard = R => R.on || (R.on = {
  step(w, x, y, hind, up) { if (w.form > 0.5) R.prints.push({ x, y, t: R.t, r: (0.7 + 0.35 * hash(R.t * 13)) * w.k / 9, up }); if (hind && !up && w.v > 30 && hash(R.t * 77 + w.id) < 0.5) for (let j = 0; j < 2; j++) { const h = hash(R.t * 31 + j + w.id); bit(R, x, y, 0.3, w.v * Math.sin(w.a) * 0.3 + 9 * (h - 0.5), w.v * Math.cos(w.a) * 0.25, 5 + 9 * h, 0.35 + 0.25 * h, 0.5 + 0.7 * h, 'smoke', 2, 40); } },
  land(w, from) { if (inSnow(w.x, w.y)) for (let j = 0; j < 12; j++) { const an = TAU * hash(j * 2.3 + w.id + R.t), h = hash(j * 4.7 + w.id); bit(R, w.x, w.y, 0.4, w.v * Math.sin(w.a) * 0.6 + 20 * Math.cos(an) * h, w.v * 0.75 + 12 * Math.sin(an) * h, 7 + 13 * h, 0.55 + 0.4 * h, 1 + 1.4 * h, 'glow', 1.8, 40); }
    const n = from ? 26 : 7; for (let j = 0; j < n; j++) { const an = TAU * hash(j * 1.9 + w.id + R.t), h = hash(j * 5.1 + w.id); bit(R, w.x + 2 * Math.cos(an), w.y + 1.5 * Math.sin(an), 1.6 * h, w.v * Math.sin(w.a) * 0.7 + (from ? 24 : 13) * Math.cos(an) * h, w.v * 0.6 + (from ? 18 : 9) * Math.sin(an) * h, (from ? 14 : 9) * hash(j * 2.7), 0.45 + 0.5 * h, from ? 0.16 + 0.22 * hash(j) : 0.5 + 0.6 * h, from ? 'star' : 'smoke', 2, from ? 12 : 40); } if (from && R.t - w.here < 0.1) snd(() => { bell(7 + (w.id % 3) * 2, { vel: 0.45 }); play('herd', { gain: 0.16, rate: 1.5 }); }); },
  off() {},
  howl(w) { snd(() => howl(w.id, 0.7 - 0.06 * w.id, 0, 1 + 0.02 * (w.id % 3))); },
  go(w) { snd(() => bell([0, 2, 4, 5, 7, 9, 11, 14][w.id], { vel: 0.5, after: 0.1, pan: DIPPER[w.fire][0] / 40 })); },
});
export const DIPPER = [[-27, -9], [-15.5, -12.5], [-8, -9], [0, -5.5], [2.5, 4.5], [15.5, 6.5], [18, -5.5], [2, -34]];
const skyAt = (R, i) => [50 + (R.x - 50) * 0.4 + DIPPER[i][0] * 1.25, R.y + 74 + DIPPER[i][1] * 1.4];
const under = (w, R) => { const J = w.leap; return isUp() ? (J && J.run ? tarnAt() * ss((R.t - J.t) / J.long) : floorAt(w.y)) : 0; };
const fade = (w, R) => w.form * (w.gone ? 1 - ss((R.t - w.gone) / 0.5) : 1);

function drawPack(R, S, A, g, u, top, bottom) {
  if (blind()) return; const px = u * g.getTransform().a, at = R.n + ':' + px.toFixed(3); if (R.drew === at) return; R.drew = at; for (const w of R.pack) w.pic = null;
  const see = R.pack.filter(w => w.form > 0.02 && fade(w, R) > 0.01 && w.body.now && w.y > top - 16 && w.y - w.z < bottom + 16), W = see.length && A.s.wolfbody && theWolves(A.s.wolfbody.im), clock = typeof performance === 'undefined' ? 0 : performance.now(); if (!see.length) pace(clock, false); if (!W) return;
  const H = R.hand || { x: -3, y: -8 }, up = S.world.up || 0, fires = Y.fires.map(([x, y], i) => [x, y, i === TOP ? 19 : 12.6, blaze(S, R, i) * (i === TOP ? 3.6 : 2.3)]).filter(f => f[3] > 0.02); fires.push([Y.start[0], Y.start[1], 12.6, 2.2]); for (const [x, y] of Y.avenue) if (y > top - 30 && y < bottom + 30) { const a = avenue(S, R, y); if (a > 0.02) fires.push([x, y, 9, 0.75 * a]); }
  SHOW.starry = Math.min(1, LOOK25.sky); const out = W.draw(see.map(w => {
    const k = w.k, lamp = (x, y, z, b) => [(x - w.x) / k, (y - w.y) / (k * FLAT), (z - w.z) / k, b], near = fires.map(f => [f, f[3] / (60 + (f[0] - w.x) ** 2 + (f[1] - w.y) ** 2)]).filter(q => q[1] > 0.0002).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([f]) => lamp(...f));
    return { body: w.body, k, z: w.z / k, coat: COATS[w.c ?? w.id % 7], form: fade(w, R), hot: LOOK25.glow * (0.9 * Math.exp(-2.6 * (w.here ? R.t - w.here : 0)) + 0.3 * (w.howl || 0) + (w.gone ? 1.6 * ss((R.t - w.gone) / 0.3) : 0)), lamps: [lamp(R.x + H.x, R.y, 8.5 + up, 1.05 * R.torch * LOOK25.torch * flick(R.now, 9)), ...near], ice: w.y > Y.lip + 14 };
  }), px, R.now); see.forEach((w, i) => { w.pic = out[i]; }); pace(clock);
}
const cell = (g, im, [x, y, w, h], [bx, by, bw, bh], X, Yy, k) => { if (w > 0 && h > 0) g.drawImage(im, x, y, w, h, X + bx * k, Yy + by * k, bw * k, bh * k); };

const LINES = [[13, 11, 9, 0, 1, 2, 4, 5, 'n'], [5, 7], [5, 8], [2, 15, 16, 17, 30], [2, 19, 20, 21, 31], [0, 22, 23, 24, 25], [0, 26, 27, 28, 29]], JOINTS = [[13, 0.8], [9, 0.7], [0, 1], [2, 1.15], [5, 1], ['n', 0.75], [7, 0.55], [8, 0.55], [16, 0.55], [20, 0.55], [30, 0.8], [31, 0.8], [23, 0.6], [27, 0.6], [25, 0.75], [29, 0.75]];
function drawn(g, now, nose, X, Yy, k, a, t, id = 0, flat = FLAT) {
  const P = i => (i === 'n' ? nose : [now[i * 3], now[i * 3 + 1], now[i * 3 + 2]]), px = p => X + p[0] * k, py = p => Yy + (p[1] * flat - p[2]) * k, star = STAR(); if (a <= 0.01) return;
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1; g.strokeStyle = `rgba(190,220,255,${(0.42 * a).toFixed(3)})`; g.lineWidth = Math.max(0.6, 0.016 * k); g.lineJoin = 'round'; g.beginPath(); for (const L of LINES) L.forEach((n, i) => { const p = P(n); if (i) g.lineTo(px(p), py(p)); else g.moveTo(px(p), py(p)); }); g.stroke();
  for (const [n, z] of JOINTS) { const p = P(n), r = (0.115 + 0.02 * Math.sin(t * 3.4 + z * 30 + id)) * z * k; lay(g, star, px(p), py(p), r, r, a); }
}
const of = w => COATS[w.c ?? w.id % 7], rgb = (c, m) => c.map(v => Math.round(255 * Math.sqrt(Math.min(1, v * m)))).join(','), own = w => pool('own' + (w.c ?? w.id % 7), rgb(of(w).night[1].map((v, i) => 0.7 * v * v + 0.3 * [0.06, 0.27, 1][i]), 1), 0.34);
const STREAM = 0.34;
function streams(g, w, R, sx, sy, k, a) {
  const L = w.after, foot = under(w, R); if (!L || L.length < 3 || !LOOK25.sky) return; const v = clamp((w.v - 8) / 40, 0, 1) * a * LOOK25.sky; if (v < 0.05) return;
  const im = pool('veil' + (w.c ?? w.id % 7), rgb(of(w).veil.map((x, i) => 0.6 * x * x + 0.4 * of(w).night[1][i] ** 2), 0.9), 0.5), N = 15, at = q => { const t = R.t - q * STREAM; let i = L.length - 1; while (i > 0 && L[i - 1][2] > t) i--; const A = L[Math.max(0, i - 1)], B = L[i], f = B[2] > A[2] ? clamp((t - A[2]) / (B[2] - A[2]), 0, 1) : 0; return t < L[0][2] ? null : [lerp(A[0], B[0], f), lerp(A[1], B[1], f)]; };
  for (let j = 0; j < N; j++) { const q = (j + 0.5) / N, p = at(q); if (!p) break; for (let s = 0; s < 2; s++) { const sway = q * 0.30 * Math.sin(R.t * 6.4 - q * 6.5 + w.id * 1.7) + (s - 0.5) * 0.30 * q * Math.sin(R.t * 3.1 + w.id), r = (0.12 + 0.13 * q) * k; const [X, Y1] = seat(p[0], p[1] + w.z, w.z, foot); lay(g, im, sx(X) + sway * k, sy(Y1), r, r * 1.7, (s ? 0.22 : 0.3) * v * ss(q / 0.3 + 0.15) * (1 - q) ** 1.2); } }
}
function wolf(g, A, w, R, sx, sy, u) {
  const a = fade(w, R); if (a <= 0.01 || !w.body.now) return;
  const [X0, Y0, big] = seat(seenX(w, R), seenY(w, R), w.z, under(w, R)), X = sx(X0), Yy = sy(Y0), k = w.k * big * u, hot = LOOK25.glow * (0.7 * Math.exp(-3 * (R.t - (w.here || R.t))) + 0.3 * (w.howl || 0));
  g.globalCompositeOperation = 'lighter'; lay(g, own(w), X, Yy - 0.4 * k, 1.25 * k, 1.05 * k, (0.14 + 0.5 * hot) * a * LOOK25.glow); streams(g, w, R, sx, sy, k, a); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  if (!w.pic) { drawn(g, w.body.now, w.body.at(5, NOSE), X, Yy, k, 0.9 * a, R.now, w.id); return; }
  const W = theWolves(); if (!W) return; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; const star = STAR(), sky = LOOK25.sky;
  if (sky) { g.globalCompositeOperation = 'lighter'; W.air.forEach(([im, f], i) => { const c = w.pic.air.map(v => v * f); g.globalAlpha = Math.min(1, [0.3, 0.75][i] * sky * a * (0.6 + 0.4 * LOOK25.glow + hot)); cell(g, im, c, w.pic.airbox, X, Yy, k); }); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  cell(g, W.canvas, w.pic.it, w.pic.box, X, Yy, k); if (sky) drawn(g, w.body.now, w.body.at(5, NOSE), X, Yy, k, 0.26 * sky * a * LOOK25.glow, R.now, w.id);
  g.globalCompositeOperation = 'lighter'; for (const [x, y, z, face, n] of W.glints(w.body)) { const tw = 0.5 + 0.5 * Math.sin(R.now * (1.7 + 2.3 * hash(n * 3.1)) + n * 2.4 + w.id), b = ss(face / 0.35) * (0.15 + 0.85 * tw ** 3) * (0.3 + 0.7 * hash(n * 7.7)) * a * LOOK25.glow * (1 - 0.2 * sky); if (b > 0.04) { const r = (0.03 + 0.05 * hash(n * 5.3) ** 3) * k; lay(g, star, X + x * k, Yy + (y * FLAT - z) * k, r, r, b); } }
  if (!(w.howl > 0.4)) for (const [x, y, z, face] of W.eyes(w.body)) { const b = ss(face / 0.5) * a; if (b > 0.05) { const r = lerp(0.1, 0.085, sky) * k; lay(g, sky ? star : halo(), X + x * k, Yy + (y * FLAT - z) * k, r, r, 0.95 * b); } }
}
const UP = 31;
function waiting(g, S, R, sx, sy, u, top, bottom) {
  const star = STAR(), W = S.world, t = R.now; for (const [i, [x, y]] of Y.fires.entries()) {
    if (W.lit[i]) continue; const z = UP + (i === TOP ? 7 : 0), by = R.by.get(i); if (y - z < top - 14 || y - z > bottom + 6) continue;
    const a = quiet(R, i) * (by != null ? 1 - ss((R.t - by) / 0.9) : W.fi > i && S.y > y ? 0 : 1); if (a < 0.02) continue;
    const b = 0.75 + 0.25 * Math.sin(t * 2.1 + i * 2), [X0, Y0] = seat(x, y, z, lampFoot(i)), X = sx(X0), Yy = sy(Y0); lay(g, blue(), X, Yy, 9 * u, 9 * u, 0.42 * b * a); lay(g, star, X, Yy, (3.1 + 0.5 * b) * u, (3.1 + 0.5 * b) * u, 0.95 * a); g.globalAlpha = 0.5 * b * a; g.fillStyle = '#cfe4ff'; for (const [w, h] of [[2.9, 0.13], [0.13, 2.9]]) g.fillRect(X - w * u, Yy - h * u, 2 * w * u, 2 * h * u);
  }
  g.globalAlpha = 1;
}

const ICE = Y.ice && { y0: Y.ice[0], h: Y.ice[1], x0: Y.ice[2], w: Y.ice[3], rows: Y.ice[4].map(r => BigInt('0x' + r)) };
const iceAt = (x, y) => { if (!ICE) return false; const r = Math.floor((y - ICE.y0) / ICE.h); if (r < 0 || r >= ICE.rows.length) return false; const c = Math.floor((x - ICE.x0) / ICE.w); return c >= 0 && !!((ICE.rows[r] >> BigInt(COLS - c)) & 1n); };
const COLS = 63;
let edge = null;
const nearIce = x => { for (let y = Y.rough[0]; y < Y.rough[1] + 40; y++) if (iceAt(x, y)) return y; return null; };
const iceEdge = () => edge || (edge = [...Array.from({ length: 60 }, (_, i) => i * 2 - 8).map(x => [x, nearIce(x)]).filter(q => q[1] != null), ...Y.sides.filter(q => q[0] > Y.rough[1] + 16).map(([y, , r]) => [r, y]), ...Y.sides.filter(q => q[0] > Y.rough[1] + 16).reverse().map(([y, l]) => [l, y])]);
function tarn(g, S, R, A, sx, sy, u, top, bottom) {
  if (bottom < Y.lip + 10) return; const deep = tarnAt(); [sx, sy, u] = lying(deep, sx, sy, u); if (deep) { top -= 8; bottom += 8; }
  const t = R.now, star = STAR();
  g.save(); g.globalCompositeOperation = 'lighter';
  const X0 = sx(-12), X1 = sx(112), tall = sy(bottom) - sy(top); g.fillStyle = '#dbe8ff';
  for (let i = 0; i < 620; i++) {
    const far = i > 260, h1 = hash(i * 1.37), h2 = hash(i * 2.91 + 4), px = X0 + (X1 - X0) * (far ? clamp(0.2 + 0.62 * h2 + 0.3 * (h1 - 0.5) * (0.5 + hash(i * 7.7)), 0, 1) : h1), py = sy(top) + tall * h2, y = top + (py - sy(top)) / u, x = -12 + (px - X0) / u; if (y < Y.lip + 12 || !iceAt(x, y)) continue;
    const m = far ? 0.12 * hash(i * 5.3) : hash(i * 5.3) ** 3.4, tw = 0.7 + 0.3 * Math.sin(t * (1 + 2 * hash(i)) + i), r = (0.14 + 0.34 * m) * u;
    if (m > 0.4) lay(g, star, px, py, r * 5, r * 5, tw * 0.9); else { g.globalAlpha = (0.28 + 0.6 * m) * tw; g.fillRect(px - r / 2, py - r / 2, r, r); }
  }
  g.globalAlpha = 1;
  g.beginPath(); iceEdge().forEach(([x, y], i) => (i ? g.lineTo(sx(x), sy(y)) : g.moveTo(sx(x), sy(y)))); g.closePath(); g.clip();
  g.beginPath(); g.rect(sx(-20), sy(Y.lip), 140 * u, 700 * u); g.ellipse(sx(17), sy(3108), 9 * u, 6 * u, 0, 0, TAU); g.clip('evenodd');
  for (const w of R.pack) { if (!w.here || w.y < Y.lip + 20) continue; const a = fade(w, R), over = w.z + under(w, R) - deep; if (a < 0.02) continue; const W = w.pic && w.pic.ice && theWolves(); if (W) { g.globalAlpha = 0.5; cell(g, W.canvas, w.pic.ice, w.pic.under, sx(seenX(w, R)), sy(seenY(w, R) + over), w.k * u); g.globalAlpha = 1; } lay(g, blue(), sx(seenX(w, R)), sy(seenY(w, R) + over + 5), 8 * u, 9 * u, 0.16 * a); }
  if (R.her && R.y > Y.lip + 20) { const H = R.her, up = (S.world.up || 0) + (R.sunk || 0) - deep; g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.34; g.save(); g.translate(sx(R.x), sy(R.y + up)); g.scale(R.big || 1, -(R.big || 1)); g.drawImage(H.im, H.x * u, H.y * u, H.w * u, H.h * u); g.restore(); g.globalCompositeOperation = 'lighter'; if (R.hand) lay(g, halo(), sx(R.x + R.hand.x), sy(R.y + up - R.hand.y), 9 * u, 14 * u, 0.5 * R.torch); }
  if (R.end != null && R.pack.length) {
    const e = R.t - R.end, all = ss((e - GO(R.pack.length - 1) - 0.8) / 0.6), has = i => R.pack.some(w => w.fire === i);
    for (const [i, w] of R.pack.entries()) { if (!w.gone) continue; const [x, y] = skyAt(R, w.fire), p = ss((R.t - w.gone) / 1.15), px = lerp(w.x, x, p) + 5 * Math.sin(p * Math.PI) * (i % 2 ? 1 : -1), py = lerp(w.y + 3, y, p), r = 3.4 + 2.2 * Math.exp(-3 * Math.max(0, R.t - w.gone - 1.1)) + 0.3 * Math.sin(t * 3 + i); lay(g, star, sx(px), sy(py), r * u, r * u, 1); lay(g, blue(), sx(px), sy(py), 9 * u, 9 * u, 0.5 * p); }
    if (all > 0) {
      const L = [0, 1, 2, 3, 4, 5, 6, 3]; g.strokeStyle = '#a9ccff';
      for (let i = 1; i < L.length; i++) { const both = has(L[i - 1]) && has(L[i]), [ax, ay] = skyAt(R, L[i - 1]), [bx, by] = skyAt(R, L[i]); g.globalAlpha = (both ? 0.45 : 0.3) * all; g.lineWidth = Math.max(0.7, (both ? 0.17 : 0.13) * u); g.setLineDash(both ? [] : [0.7 * u, 1.3 * u]); g.beginPath(); g.moveTo(sx(ax), sy(ay)); g.lineTo(sx(bx), sy(by)); g.stroke(); } g.setLineDash([]);
      for (let i = 0; i < FIRES; i++) if (!has(i)) { const [x, y] = skyAt(R, i), q = 0.5 + 0.5 * Math.sin(t * 2.6 + i); g.globalAlpha = (0.55 + 0.3 * q) * all; g.lineWidth = Math.max(0.8, 0.2 * u); g.beginPath(); g.arc(sx(x), sy(y), (1.7 + 0.25 * q) * u, 0, TAU); g.stroke(); }
      g.globalAlpha = 1;
    }
  }
  g.restore();
}

const spray = w => pool('spray' + (w < 0.62 ? 0 : 1), w < 0.62 ? '96,240,214' : '176,150,255', 0.42);
const curtain = k => once('curtain' + k, () => {
  const c = canvas(128, 256), g = c.getContext('2d'), im = g.createImageData(128, 256), D = im.data;
  for (let y = 0; y < 256; y++) for (let x = 0; x < 128; x++) {
    const a = (y / 256) * TAU, b = (x / 128) * TAU, w = Math.sin(b + 1.3 * Math.sin(a + k) + 0.7 * Math.sin(2 * a + 2 * k)), f = ((w * 0.5 + 0.5) ** 3) * (0.72 + 0.28 * Math.sin(5 * b + 3 * Math.sin(a) + 9 * Math.sin(a + k))), m = 0.5 + 0.5 * Math.sin(a * 2 + b + k * 2.2), i = (y * 128 + x) * 4;
    D[i] = lerp(40, 150, m * m); D[i + 1] = lerp(255, 120, m * m); D[i + 2] = lerp(190, 255, m); D[i + 3] = 255 * clamp(f, 0, 1);
  }
  g.putImageData(im, 0, 0); return c;
});
let VEIL = null;
function bowl(g, S, R, K, sx, sy, u, top, bottom) {
  const F = FORKS[K], y0 = F.from, y1 = F.to, W = S.world, x0 = F.snow > 0 ? 44 : -12, into = (x, y) => (x - F.wall(y)) * F.snow - 3; if (blind() || bottom < y0 - 30 || top > y1 + 30) return; const t = R.now;
  if (!VEIL) VEIL = canvas(96, 192); const q = VEIL.getContext('2d'), tall = 192, long = Math.ceil((bottom - top) / 4) * 4 + 12, k = tall / long, Y0 = Math.floor(top / 4) * 4 - 4;
  q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, 96, tall); q.globalCompositeOperation = 'lighter';
  for (const [i, w, h, vx, vy, a] of [[0, 84, 210, 2.1, 9, 0.8], [2.4, 61, 150, -3.2, 6, 0.6]]) { const im = curtain(i), W = w * 1.4, H = h * k, ox = -((((t * vx + i * 20) % w) + w) % w) * 1.4, oy = -((((Y0 - t * vy) % h) + h) % h) * k; q.globalAlpha = a; for (let x = ox; x < 96; x += W) for (let y = oy; y < tall; y += H) q.drawImage(im, x, y, W, H); }
  q.globalCompositeOperation = 'destination-in'; q.globalAlpha = 1; const m = once('bowlmask' + K, () => { const c = canvas(96, 512), z = c.getContext('2d'), im = z.createImageData(96, 512); for (let y = 0; y < 512; y++) for (let x = 0; x < 96; x++) { const Yh = y0 - 40 + (y1 - y0 + 80) * y / 511, X = x0 + 68 * x / 95; im.data[(y * 96 + x) * 4 + 3] = 255 * ss((into(X, Yh) - 3 - 4 * Math.sin(Yh * 0.051) - 3 * Math.sin(Yh * 0.127 + 2)) / 17) * ss((Yh - y0 + 26) / 46) * ss((y1 + 26 - Yh) / 46); } z.putImageData(im, 0, 0); return c; });
  q.drawImage(m, 0, (Y0 - (y0 - 40)) / (y1 - y0 + 80) * 512, 96, long / (y1 - y0 + 80) * 512, 0, 0, 96, tall);
  const near = 0.6 + 0.4 * toward(R, K, F.snow);
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.2 * LOOK25.glow * near; g.imageSmoothingEnabled = true; g.drawImage(VEIL, sx(x0), sy(Y0), 68 * u, long * u);
  const star = STAR(); for (let i = Math.floor(top / 3.1); i < bottom / 3.1; i++) for (let j = 0; j < 2; j++) { const h = hash(i * 1.7 + j * 13), y = (i + hash(i * 3.1 + j)) * 3.1, x = F.snow > 0 ? 53 + 50 * h : 2 + 46 * h; if (y < y0 + 4 || y > y1 - 4 || into(x, y) < 3) continue; const tw = Math.max(0, Math.sin(t * (1.2 + 2 * hash(i * 7.3 + j)) + i * 2.3 + j)) ** 6, z = 0.45 + 0.9 * hash(i * 5.9 + j) ** 3; lay(g, star, sx(x), sy(y), z * u, z * u, 0.85 * tw * near); }
  if (R.den && W.den === 1 && y0 < bottom && which(Y.den[1]) === K) {
    const [x, y] = Y.den, e = R.t - R.den.t, p = clamp((e - 0.15) / 1.1, 0, 1), at = q => [lerp(R.den.x, x, q) + 7 * Math.sin(q * 5.4) * (1 - q), lerp(R.den.y + 4, y, q)], there = ss((p - 0.86) / 0.14), br = 0.5 + 0.5 * Math.sin(t * 5);
    if (e > 0.15) for (let j = 0; j < 12; j++) { const q = p - j * 0.022; if (q < 0) break; const [X, Yy] = at(q), a = (1 - j / 12) * (1 - 0.8 * there * (j ? 1 : 0)); lay(g, blue(), sx(X), sy(Yy), (10 - 0.4 * j) * u, (7.5 - 0.3 * j) * u, 0.5 * a); lay(g, spray(0.9), sx(X), sy(Yy) - 0.8 * u, (4.6 - 0.25 * j) * u, (3.2 - 0.18 * j) * u, 0.6 * a); }
    if (there > 0.05) { const X = sx(x), Yy = sy(y); lay(g, blue(), X, Yy, (13 + 2 * br) * u, (9.5 + 1.5 * br) * u, 0.7 * there); for (const q of [-0.75, 0.75]) lay(g, star, X + q * u, Yy - 1.4 * u, 0.7 * u, 0.7 * u * there, there); }
  }
  const L = R.wake; if (L.length > 2) {
    g.lineJoin = 'round'; g.lineCap = 'round'; for (let i = 0; i < L.length - 1; i++) {
      if (!L[i]) continue; let j = i; while (j < L.length - 1 && L[j + 1]) j++; if (j - i < 3 || L[j][1] < top - 8) { i = j; continue; }
      const ya = sy(L[i][1]), yb = sy(L[j][1]), far = L[j][1] - L[i][1], ends = [0, 3, 6, 10, 14].filter(d => d < far * 0.45), at = [...ends.map(d => d / far), ...[0.2, 0.32, 0.44, 0.56, 0.68, 0.8].filter(q => q * far > 14 && (1 - q) * far > 14), ...ends.map(d => 1 - d / far).reverse()], end = j < L.length - 2;
      const F = at.map(q => { const p = L[Math.round(lerp(i, j, q))], d = (p[1] - L[i][1]), soft = ss(d / 13) * (end ? ss((L[j][1] - p[1]) / 13) : 1), e = (R.t - p[2]) / WAKE, v = ss(e * 1.5); return [clamp((sy(p[1]) - ya) / (yb - ya || 1), 0, 1), [lerp(120, 150, v), lerp(255, 130, v), lerp(226, 255, v)].map(Math.round).join(','), soft * clamp(1 - e, 0, 1) ** 1.6 * (0.3 + 0.7 * p[3])]; });
      g.beginPath(); g.moveTo(sx(L[i][0]), sy(L[i][1])); for (let k = i + 1; k <= j; k++) if (k === j || k % 2) g.lineTo(sx(L[k][0]), sy(L[k][1]));
      for (const [w, b] of [[10.4, 0.014], [9, 0.022], [7.7, 0.03], [6.5, 0.038], [5.3, 0.048], [4.2, 0.06], [3.2, 0.075], [2.3, 0.1], [1.5, 0.14], [0.8, 0.22]]) { const q = g.createLinearGradient(0, ya, 0, yb); for (const [at, c, a] of F) q.addColorStop(at, `rgba(${c},${(a * b).toFixed(3)})`); g.strokeStyle = q; g.lineWidth = w * u; g.globalAlpha = 1; g.stroke(); }
      i = j;
    }
  }
  g.globalAlpha = 1;
}
function holes(g, S, R, sx, sy, u, top, bottom) {
  const W = S.world; for (const [i, [x, y]] of Y.stars.entries()) {
    if (!W.sky[i] || y < top - 20 || y > bottom + 20) continue; const X = sx(x), Yy = sy(y), e = clamp((S.time - W.sky[i]) / FALLS.fall, 0, 1), r = FALLS.r;
    if (!W.hole[i]) {
      g.globalCompositeOperation = 'lighter'; const q = ss(e); lay(g, rose(), X, Yy, lerp(19, 9, q) * u, lerp(14.5, 7, q) * u, 0.35 + 0.9 * q); lay(g, rose(), X, Yy, lerp(11, 4.6, q) * u, lerp(8.4, 3.5, q) * u, 0.25 + 0.95 * q); continue;
    }
    const c = S.time - W.hole[i], hot = Math.exp(-c * 0.7);
    g.globalCompositeOperation = 'source-over'; const im = once('hole', () => {
      const c = canvas(192, 192), k = c.getContext('2d'), out = (q, n, s) => { k.beginPath(); for (let i = 0; i <= 64; i++) { const a = i / 64 * TAU, R = q * (1 + n * (0.5 * Math.sin(a * 5 + s) + 0.35 * Math.sin(a * 9 + s * 2.3) + 0.25 * Math.sin(a * 17 + s * 4.1))); k[i ? 'lineTo' : 'moveTo'](96 + R * Math.cos(a), 96 + R * Math.sin(a)); } k.closePath(); k.fill(); };
      for (let i = 0; i < 46; i++) { const a = TAU * hash(i * 1.7), d = 52 + 38 * hash(i * 3.1) ** 1.6, z = 1.2 + 3.4 * hash(i * 5.3) * (1 - (d - 52) / 50); k.fillStyle = `rgba(${hash(i) < 0.4 ? '20,30,84' : '150,176,240'},${0.5 * (1 - (d - 52) / 46)})`; k.beginPath(); k.ellipse(96 + d * Math.cos(a), 96 + d * Math.sin(a), z * 2.2, z, a, 0, TAU); k.fill(); }
      for (let i = 0; i < 12; i++) { k.fillStyle = `rgba(132,160,232,${0.09})`; out(66 - i * 1.4, 0.07, 1 + i * 0.1); } for (let i = 0; i < 9; i++) { k.fillStyle = `rgba(14,18,54,${0.22})`; out(49 - i * 1.5, 0.09, 2 + i * 0.12); } k.fillStyle = 'rgba(9,10,30,.85)'; out(35, 0.1, 3.2);
      return c;
    });
    lay(g, im, X, Yy, r * 2.1 * u, r * 1.66 * u, 1); g.globalCompositeOperation = 'lighter';
    lay(g, rose(), X, Yy, (13 + 16 * Math.exp(-c * 5)) * u, (10 + 12 * Math.exp(-c * 5)) * u, 0.55 + 0.6 * hot); lay(g, rose(), X, Yy + 0.3 * u, r * 0.85 * u, r * 0.62 * u, 0.8); lay(g, STAR(), X, Yy + 0.3 * u, r * (0.5 + 0.6 * hot) * u, r * (0.36 + 0.46 * hot) * u, 0.65 + 0.35 * hot + 0.1 * Math.sin(R.now * 9 + i));
  }
  g.globalAlpha = 1; g.globalCompositeOperation = 'lighter';
}
function falling(g, S, R, sx, sy, u) {
  const W = S.world, star = STAR(); for (const [i, [x, y]] of Y.stars.entries()) {
    if (!W.sky[i]) continue; const c = S.time - W.sky[i], e = c / FALLS.fall, side = x > 50 ? 1 : -1;
    if (e < 1) for (let j = 44; j >= 0; j--) { const q = e - j * 0.0065; if (q < 0) continue; const d = 1 - q ** 1.5, [X0, Y0, k] = seat(x + side * 44 * d, y, 118 * d), X = sx(X0), Yy = sy(Y0), a = 1 - j / 45, z = (0.8 + 2.6 * a * a) * (0.6 + 0.5 * e) * k; if (j % 3 === 0) lay(g, rose(), X, Yy, z * 2.4 * u, z * 2.4 * u, 0.5 * a); lay(g, star, X, Yy, z * u, z * u, a); }
    else if (c < FALLS.fall + 0.35) { const q = (c - FALLS.fall) / 0.35; lay(g, star, sx(x), sy(y - 1), (6 + 12 * q) * u, (5 + 9 * q) * u, (1 - q) ** 2); }
    if (e > 1 && y > S.y - 60) for (let j = 0; j < 5; j++) { const q = (c * 0.55 + j / 5 + hash(j + i)) % 1; g.globalCompositeOperation = 'source-over'; const [X, Y0] = seat(x + 1.2 * Math.sin(q * 6 + j), y - 1, 11 * q); lay(g, puff(), sx(X), sy(Y0), (1 + 2.6 * q) * u, (1.2 + 2.8 * q) * u, 0.4 * (1 - q) * ss(q * 6)); g.globalCompositeOperation = 'lighter'; }
  }
}
function lantern(g, f, u, t, id) {
  const star = STAR(), y = -(HEAD + 1.1) * u, z = 0.62 + 0.3 * f + 0.06 * Math.sin(t * 4 + id); g.globalCompositeOperation = 'lighter';
  lay(g, blue(), 0, y, (3.4 + 1.5 * f) * u, (3.4 + 1.5 * f) * u, 0.85); lay(g, star, 0, y, z * 1.25 * u, z * 1.25 * u, 1); g.globalAlpha = 0.75; g.fillStyle = '#d4f5ff'; for (const [w, h] of [[z * 1.15, 0.09], [0.09, z * 1.5]]) g.fillRect(-w * u, y - h * u, 2 * w * u, 2 * h * u); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
export const ownPowder = true;

const glows = (S, R) => [['fs', Y.start[1], 0.85 * flick(R.now, 40)], ...Y.fires.map(([, y], i) => ['f' + i, y, 0.8 * blaze(S, R, i)])];
export function rise(S, o, top, bottom) {
  const R = runOf(S, o), A = openPictures(PICS), over = []; for (const [n, y, a] of glows(S, R)) { const s = A.s[n]; if (s && a > 0.004 && y + s.y + s.h > top && y + s.y < bottom) over.push({ id: n, key: 1, im: s.im, at: [s.x, y + s.y, s.w, s.h], a, add: 1 }); }
  return { nought: sunk(S, R), over };
}
export function ground(g, S, o, top, bottom, sx, sy, u) {
  const R = see(S, o), A = openPictures(PICS), t = R.now; drawPack(R, S, A, g, u, top, bottom);
  keep(() => {
    g.save(); g.imageSmoothingEnabled = true; g.globalCompositeOperation = 'lighter';
    FORKS.forEach((_, i) => bowl(g, S, R, i, sx, sy, u, top, bottom));
    trenches(g, R, sx, sy, u, top, bottom); g.globalAlpha = 1; g.globalCompositeOperation = 'lighter';
    holes(g, S, R, sx, sy, u, top, bottom);
    const lit = (n, a) => { const s = A.s[n]; if (s) { g.globalAlpha = Math.min(1, a); return s; } return null; };
    const add = (n, y, a) => { if (a <= 0.004 || y + 80 < top || y - 90 > bottom) return; const s = lit(n, a); if (s) { g.drawImage(s.im, sx(s.x), sy(y + s.y), s.w * u, s.h * u); if (a > 1) { g.globalAlpha = Math.min(1, a - 1); g.drawImage(s.im, sx(s.x), sy(y + s.y), s.w * u, s.h * u); } } };
    if (!isUp()) for (const [n, y, a] of glows(S, R)) add(n, y, a);
    for (const [x, y] of Y.avenue) if (y > top - 20 && y < bottom + 20) lay(g, warm(), sx(x), sy(y), 19 * u, 15 * u, 0.62 * avenue(S, R, y) * flick(t, y));
    for (const q of S.gates) if (q.y > top - 16 && q.y < bottom + 16) for (const [i, p] of postsOf(q).entries()) { const f = gateFlame(S, R, q, i, p); if (f) lay(g, cold(q, i) ? blue() : warm(), sx(p[0]), sy(q.y), (5 + 2.1 * f) * u, (4 + 1.7 * f) * u, (cold(q, i) ? 1.1 : 1) * (0.3 + 0.1 * f) * Math.min(1, f) * flick(t, q.n * 3 + i)); }
    if (R.torch > 0.01) { const H = R.hand || { x: -3, y: -8 }, h = 1 + (S.world.up || 0) / 20, r = 25 * LOOK25.torch * (0.75 + 0.25 * h) * (0.58 + 0.62 * R.burn); lay(g, warm(), sx(R.x + H.x), sy(R.y + 1), r * u, r * 0.86 * u, (0.5 + 0.34 * R.burn) * R.torch * flick(t, 9) / h); }
    if (R.torch < 0.98) lay(g, blue(), sx(R.x), sy(R.y), 17 * u, 14 * u, 0.62 * (1 - R.torch));
    for (const [x0, y0, x1, y1, at, t] of S.world.slid || []) { const e = S.time - at; if (y1 < top - 6 || y0 > bottom + 6 || e < 0) continue; const k = clamp(e / t, 0, 1), p = k * (2 - k), n = Math.max(3, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 1.1)); g.globalCompositeOperation = 'source-over'; for (let i = Math.ceil(n * 0.25); i <= n * p; i++) { const q = i / n, r = 1.5 + 0.5 * hash(i * 3.7 + at); lay(g, hollow(), sx(lerp(x0, x1, q) + hash(i + at) - 0.5), sy(lerp(y0, y1, q)), r * 1.5 * u, r * u, 0.17 * ss((q - 0.2) / 0.3)); } g.globalCompositeOperation = 'lighter'; }
    for (const w of R.pack) {
      if (w.here) { const a = fade(w, R), k = 1 + w.z / 16, e = R.t - w.here, [X, Y0] = seat(seenX(w, R), seenY(w, R), 0, under(w, R)); lay(g, own(w), sx(X), sy(Y0), 12 * k * u, 9.5 * k * u, lerp(0.2, 0.46, LOOK25.sky) * LOOK25.glow * a * (1 + 1.2 * Math.exp(-3.4 * e)) / k); if (e < 0.8) lay(g, blue(), sx(w.x), sy(w.y), (12 + 34 * ss(e / 0.8)) * u, (9 + 27 * ss(e / 0.8)) * u, 0.75 * (1 - e / 0.8) ** 1.6); }
      else if (w.q > 0) lay(g, blue(), sx(w.x), sy(w.y), (16 - 7 * w.q) * u, (13 - 6 * w.q) * u, 0.6 * w.q * w.q);
    }
    g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgb(8,14,44)'; for (const p of R.prints) { if (p.up || p.y < top - 3 || p.y > bottom + 3) continue; g.globalAlpha = 0.42 * (1 - (R.t - p.t) / PRINT); const [X, Y0] = seat(p.x, p.y, 0, floorAt(p.y)); g.beginPath(); g.ellipse(sx(X), sy(Y0), 0.42 * u, 0.34 * u, 0, 0, TAU); g.fill(); }
    const W = R.pack.some(w => w.pic) && theWolves(); if (W) for (const w of R.pack) if (w.pic) { g.globalAlpha = 1; const [X, Y0, k] = seat(seenX(w, R), seenY(w, R), 0, under(w, R)); cell(g, W.canvas, w.pic.dark, w.pic.floor, sx(X), sy(Y0), w.k * k * u); }
    g.globalCompositeOperation = 'lighter'; const star = STAR(); for (const p of R.prints) { const e = R.t - p.t, a = (1 - e / PRINT) ** 1.6; if (p.y < top - 3 || p.y > bottom + 3) continue; const [X, Y0] = seat(p.x, p.y, 0, floorAt(p.y)); lay(g, star, sx(X), sy(Y0), p.r * (0.8 + 0.7 * Math.exp(-6 * e)) * u, p.r * 0.8 * u, a * 0.8); }
    g.restore();
    tarn(g, S, R, A, sx, sy, u, top, bottom);
  }, null, []);
}

const HEAD = 5.4, fireGate = (q, p) => Y.fires.some(([x, y]) => y === q.y && Math.abs(x - p[0]) < 1.5);
function lit(S, q, i) {
  if (!q.alt) return 1; const W = S.world, e = S.time - W.sideAt, on = (i > 1) === (W.sides[which(q.y)] > 0);
  return on ? ss((e - clamp((q.y - S.y - 40) / 260, 0, 0.5)) / 0.3) : 1 - ss(e / 0.2);
}
const cold = (q, i) => !!q.alt && (i > 1) === (FORKS[which(q.y)].snow > 0);
function gateFlame(S, R, q, i, p) {
  if (fireGate(q, p)) return 0;
  const seen = lit(S, q, i); if (seen < 0.02) return 0; const f = flameOf(S, R, q, i); return f * seen;
}
function flameOf(S, R, q, i) {
  const N = gateNow(S, q), id = q.n * 3 + i;
  if (N.gone != null) { const e = N.gone - 0.05 * i; return e > 0.42 ? 0 : (cold(q, i) ? 2 : q.state === 1 ? 4.6 : 3.4) * (1 - ss(e / 0.42)); }
  return lerp(1.35 + 0.12 * Math.sin(R.now * 3 + id), (cold(q, i) ? 2.7 : 4.9) + 0.35 * Math.sin(R.now * 5 + id), N.w);
}
export function gate(g, S, q, { u, sx, sy, tilt, lean: tip }) {
  const R = runOf(S), A = openPictures(PICS), s = A.s.gt, N = gateNow(S, q);
  g.imageSmoothingEnabled = true;
  for (const [i, p] of postsOf(q).entries()) {
    if (fireGate(q, p)) continue;
    const there = lit(S, q, i); if (there < 0.02) continue;
    const X = sx(p[0]), Yy = sy(p[1]), f = gateFlame(S, R, q, i, p); g.save(); g.globalAlpha = there; g.translate(X, Yy); if (tilt) tilt(X, Yy);
    const a = tip && tip(i), [tx, ty] = a ? topOf(a) : [0, -1]; g.save(); if (a) { g.rotate(Math.atan2(tx, -ty)); g.scale(1, Math.max(0.12, Math.hypot(tx, ty))); }
    if (s) { g.drawImage(s.im, s.x * u, s.y * u, s.w * u, s.h * u); const l = cold(q, i) ? null : A.s.gtl; if (l && f > 0.1) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, 0.4 + 0.2 * f); g.drawImage(l.im, l.x * u, l.y * u, l.w * u, l.h * u); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; } }
    g.restore(); g.translate(tx * HEAD * u, (ty + 1) * HEAD * u);
    const gone = N.gone != null ? N.gone : 0, take = gone ? clamp((S.vx || 0) / 60, -0.8, 0.8) * ss(gone / 0.25) : 0;
    if (cold(q, i)) { if (f > 0.05) lantern(g, f, u, R.now, q.n * 3 + i); g.restore(); continue; }
    if (f > 0.05) { flame(g, A, 0, -HEAD * u, f, u, R.now, q.n * 3 + i, { w: 0.9, blown: take + 0.07 * Math.sin(R.now * 2 + i), back: gone ? 1 : 0 }); g.globalCompositeOperation = 'lighter'; lay(g, halo(), 0, -(HEAD + f * 0.35) * u, (1.6 + 1.5 * f) * u, (1.6 + 1.5 * f) * u, 0.5); }
    if (N.gone != null && gone < 2.4) { g.globalCompositeOperation = 'source-over'; const im = puff(); for (let j = 0; j < 9; j++) { const e = gone - 0.12 - j * 0.12; if (e < 0) break; const q2 = e / 1.5; if (q2 > 1) continue; lay(g, im, (1.1 * Math.sin(e * 3.4 + j * 0.7) * q2 + take * 2 * q2) * u, -(HEAD + 9 * q2) * u, (0.5 + 1.7 * q2) * u, (0.6 + 1.9 * q2) * u, 0.5 * (1 - q2) * ss(q2 * 8)); } }
    g.restore(); if (a && a.lay > 0) { g.save(); g.translate(X, Yy); snowUp(g, u, a, HEAD, q.n * 7 + i * 3, 0.22); g.restore(); }
  }
}

let BY = null;
const shine = (dx, dy, r) => { const d = Math.hypot(dx, dy) || 1, k = 1.25 / (1 + (d / r) ** 2) * (0.3 + 0.7 * ss(0.5 + dy / 22)); return [k * (0.5 - 0.5 * dx / d), k * (0.5 + 0.5 * dx / d)]; };
const byFire = () => BY || (BY = Y.trees.map(([x, y]) => [...Y.fires.map((f, i) => [i, f[0], f[1]]), [-1, Y.start[0], Y.start[1]]].filter(([, a, b]) => Math.hypot(a - x, b - y) < 62).map(([i, a, b]) => [i, ...shine(a - x, b - y, i === TOP ? 19 : 14)])));
export function things(S, o, u, sx, sy, top, bottom, w, h) {
  const R = see(S, o), A = openPictures(PICS), out = [], live = !o.calm, t = R.now, T = Y.trees, by = byFire(), H = R.hand || { x: -3, y: -8 }, hx = R.x + H.x, hy = R.y, fl = Y.fires.map((_, i) => blaze(S, R, i)), st = flick(t, 40);
  for (let i = 0; i < T.length; i++) {
    const [x, y, v, k, gz = 0, slim = 1] = T[i], Yg = y - gz; if (Yg < top - 12 || Yg > bottom + 48) continue; const s = A.s['t' + v]; if (!s) continue;
    let l = 0, r = 0; for (const [f, a, b] of by[i]) { const k2 = f < 0 ? st : fl[f]; l += a * k2; r += b * k2; }
    if (R.torch > 0.01 && Math.abs(y - hy) < 40) { const [a, b] = shine(hx - x, hy - y, 10 * LOOK25.torch), k2 = R.torch * 0.95 * flick(t, 9); l += a * k2; r += b * k2; }
    if (y > LAST[1]) for (const [ax, ay] of Y.avenue) if (Math.abs(ay - y) < 26 && Math.abs(ax - x) < 34) { const [a, b] = shine(ax - x, ay - y, 8), k2 = avenue(S, R, ay) * 0.8; l += a * k2; r += b * k2; }
    out.push({ y, real: g => { if (isUp()) { const at = [x, Yg, treeFoot(T[i]), k, slim, u, sx, sy], L1 = A.s['t' + v + 'l'], R1 = A.s['t' + v + 'r']; keep(() => { g.imageSmoothingEnabled = true; if (l > 0.02 || r > 0.02) litTree(g, i, s, [[L1, l], [R1, r]], t, ...at); else tree(g, s, ...at); }, null, []); return; } g.translate(sx(x), sy(Yg)); if (live) lean(g, sx(x), sy(Yg), w, h); const D = (q, kk) => g.drawImage(q.im, q.x * k * slim * u, q.y * k * u, q.w * k * slim * u, q.h * k * u); keep(() => { g.imageSmoothingEnabled = true; D(s); const L1 = A.s['t' + v + 'l'], R1 = A.s['t' + v + 'r']; if (l > 0.02 || r > 0.02) { g.globalCompositeOperation = 'lighter'; if (L1 && l > 0.02) { g.globalAlpha = Math.min(1, l); D(L1); } if (R1 && r > 0.02) { g.globalAlpha = Math.min(1, r); D(R1); } } }, null, []); } });
  }
  const stand = (n, x, y, gz, a, burn, foot = 0, tall = 14) => { const Yg = y - gz; if (Yg < top - 6 || Yg > bottom + 34) return; out.push({ y: y + 0.05, real: g => { if (!leaned(g, x, Yg, foot, tall, u, sx, sy)) { g.translate(sx(x), sy(Yg)); if (live) lean(g, sx(x), sy(Yg), w, h); } keep(() => { g.imageSmoothingEnabled = true; const s = A.s[n], l = A.s[n + 'l']; if (s) g.drawImage(s.im, s.x * u, s.y * u, s.w * u, s.h * u); if (l && a > 0.01) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, a); g.drawImage(l.im, l.x * u, l.y * u, l.w * u, l.h * u); g.globalAlpha = 1; } burn(g); }, null, []); } }); };
  const coals = (g, z, y, id) => { const q = quiet(R, id / 5) * (0.72 + 0.28 * Math.sin(t * 1.9 + id * 2.1)) * (1 - 0.7 * ss((R.y - y) / 20)); g.globalCompositeOperation = 'lighter'; lay(g, warm(), 0, -(z + 0.4) * u, 11 * u, 10 * u, 0.62 * q); lay(g, halo(), 0, -(z + 0.6) * u, 3.4 * u, 2.6 * u, q); };
  const fire = (x, y, gz, a, id, z, hh, ww) => g => { if (a <= 0.02) return coals(g, z, y, id); g.globalCompositeOperation = 'source-over'; flame(g, A, 0, -z * u, hh * (0.55 + 0.45 * Math.min(1.7, a)), u, t, id, { w: ww, blown: 0.05 * Math.sin(t * 1.7 + id), a: Math.min(1, a) }); flame(g, A, 0.4 * u, -(z - 0.3) * u, hh * 0.72 * (0.55 + 0.45 * Math.min(1.7, a)), u, t * 1.13 + 3, id + 2, { w: ww * 1.2, blown: -0.09, a: Math.min(1, a) * 0.8 }); g.globalCompositeOperation = 'lighter'; lay(g, halo(), 0, -(z + hh * 0.3) * u, hh * 1.7 * u, hh * 1.7 * u, 0.34 * a); };
  stand('bk', Y.start[0], Y.start[1], Y.start[2] || 0, st, fire(0, 0, 0, st, 40, 10.6, 7.5, 1.25));
  Y.fires.forEach(([x, y, , , gz = 0], i) => { const big = i === TOP; stand(big ? 'bb' : 'bk', x, y, gz, fl[i], fire(x, y, gz, fl[i], i * 5, big ? 16.4 : 10.6, big ? 15 : 8.5, big ? 1.2 : 1.25), lampFoot(i), big ? 24 : 14); });
  for (const [i, [x, y, gz = 0]] of Y.avenue.entries()) { const a = avenue(S, R, y); stand('to', x, y, gz, a * 0.9, g => { if (a > 0.02) { flame(g, A, 0, -7.6 * u, 4.6 * (0.5 + 0.5 * Math.min(1.7, a)), u, t, i * 3.7, { w: 0.9, blown: 0.08 * Math.sin(t * 2 + i), a: Math.min(1, a) }); g.globalCompositeOperation = 'lighter'; lay(g, halo(), 0, -9 * u, 6 * u, 6 * u, 0.42 * a); } }, torchFoot(i), 9); }
  for (const q of R.pack) if ((q.here || q.form > 0) && q.y > top - 14 && q.y - q.z < bottom + 14) out.push({ y: q.y + (q.z > 3 ? 8 : 0), real: g => keep(() => wolf(g, A, q, R, sx, sy, u), null, []) });
  snowThings(S, R, out, sx, sy, u, top, bottom);
  return out;
}
export const muffled = S => { const D = (RUNS.get(S) || {}).snow; return !!D && D.was && !(S.down > 0) && !S.ended; };
export const dress = (g, u, S) => { const R = RUNS.get(S), h = R && !(S.air > 0) && !(S.down > 0) ? lifted(R) : 0; if (h) g.translate(0, -h * u); };

const EMBER = ['#ffb14a', '#ff7a24', '#ffe09a'];
function nightAs(g, S, R, sx, sy, u, top, bottom) {
  const X = sx(-14), Yy = sy(top - 4), W = 128 * u, H = sy(bottom + 4) - Yy, n = LOOK25.night;
  if (n > 1) { const v = Math.round(255 * (1 - 1 / n)); g.globalCompositeOperation = 'color-dodge'; g.globalAlpha = 1; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(X, Yy, W, H); return; }
  const c = once('night', () => canvas(64, 128)), q = c.getContext('2d'), v = Math.round(255 * n), kx = 64 / 128, ky = 128 / (bottom - top + 8), put = (x, y, r, a) => { if (a > 0.02) lay(q, glowOf(), (x + 14) * kx, (y - top + 4) * ky, r * kx, r * ky, a); };
  q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.fillStyle = `rgb(${v},${v},${v})`; q.fillRect(0, 0, 64, 128); q.globalCompositeOperation = 'lighter';
  put(R.x, R.y, 34, R.torch); put(Y.start[0], Y.start[1] - 6, 80, 1); Y.fires.forEach(([x, y], i) => put(x, y - 6, 80, Math.min(1, blaze(S, R, i)))); for (const w of R.pack) if (w.here) put(w.x, w.y - 4, 17, fade(w, R));
  for (const [x, y] of Y.avenue) if (y > top - 20 && y < bottom + 20) put(x, y - 4, 20, Math.min(1, avenue(S, R, y))); for (const p of S.gates) for (const x of [p.x - p.w / 2, p.x + p.w / 2]) if (p.y > top - 9 && p.y < bottom + 9) put(x, p.y - 4, 9, 0.8);
  g.globalAlpha = 1; g.globalCompositeOperation = 'multiply'; g.imageSmoothingEnabled = true; g.drawImage(c, X, Yy, W, H);
}
const glowOf = () => once('lit', () => { const c = canvas(64, 64), g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(0.45, 'rgba(255,255,255,.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return c; });
export function air(g, S, o, u, sx, sy, top, bottom, under = false) {
  if (under) return;
  const R = see(S, o), A = openPictures(PICS), t = R.now, star = STAR();
  keep(() => {
    g.save(); if (LOOK25.night !== 1) nightAs(g, S, R, sx, sy, u, top, bottom); g.globalCompositeOperation = 'lighter';
    if (R.torch > 0.02 && R.hand) {
      const H = R.hand, x = sx(R.x + H.x), y = sy(R.y + H.y), v = S.ended ? 0 : clamp(S.speed / 70, 0, 1), k = R.torch;
      g.globalCompositeOperation = 'source-over'; const tall = 0.42 + 1.25 * R.burn, star7 = ss((R.burn - 0.8) / 0.18), up = Math.exp(-3 * Math.max(0, R.t - (R.full ?? -9)));
      if (star7 > 0.02) { g.globalCompositeOperation = 'lighter'; lay(g, blue(), x, y - 3 * u, 11 * (1 + 0.9 * up) * u, 11 * (1 + 0.9 * up) * u, (0.16 + 0.45 * up) * star7 * k); g.globalCompositeOperation = 'source-over'; }
      flame(g, A, x, y, 5.2 * k * tall, u, t * 1.2, 3, { w: 0.8 + 0.24 * R.burn, blown: clamp((S.vx || 0) / 95, -0.6, 0.6) * v, back: -0.35 * v }); g.globalCompositeOperation = 'lighter';
      lay(g, halo(), x, y - 1.4 * u, 8.5 * (0.6 + 0.6 * R.burn) * u, 8.5 * (0.6 + 0.6 * R.burn) * u, 0.55 * k * flick(t, 9));
      if (star7 > 0.02) { const z = (2.6 + 0.5 * Math.sin(t * 9)) * star7 * (1 + up); lay(g, star, x, y - 1.6 * u, z * u, z * 1.5 * u, 0.75 * star7 * k); }
    }
    if (R.hand) for (const b of R.fed) { const q = clamp((R.t - b.t) / 0.34, 0, 1); if (q <= 0 || q >= 1) continue; const e = q * q, X = lerp(b.x, R.x + R.hand.x, e) + 5 * (b.w - 0.5) * Math.sin(q * 3.1), Yg = lerp(b.y - HEAD - 2, R.y + R.hand.y - 1, e) - 5 * Math.sin(q * 3.1) * b.w; lay(g, b.rose ? rose() : b.snow ? star : halo(), sx(X), sy(Yg), (b.snow ? 1.5 : 1.9) * (1 - 0.4 * q) * u, (b.snow ? 1.5 : 1.9) * (1 - 0.4 * q) * u, (b.snow ? 0.45 : 0.75) * (1 - q * q)); }
    for (const b of R.bits) {
      const e = R.t - b.t, q = e / b.long, d = (1 - Math.exp(-b.drag * e)) / b.drag, x = b.x + b.vx * d + 1.4 * Math.sin(e * 5 + b.w * 20) * q, y = b.y + b.vy * d, z = Math.max(0, b.z + b.vz * d - b.fall * e * e * 0.5), [X0, Y0] = seat(x, y, z, y > Y.lip ? R.sunk || 0 : 0), X = sx(X0), Yy = sy(Y0);
      if (b.c === 'smoke') { g.globalCompositeOperation = 'source-over'; lay(g, puff(), X, Yy, b.r * (1 + 2 * q) * u, b.r * (1 + 2 * q) * u, 0.4 * (1 - q)); g.globalCompositeOperation = 'lighter'; continue; }
      if (b.c === 'glow') { const q2 = ss(e / 0.08); lay(g, spray(b.w), X, Yy, b.r * (1 + 1.4 * q) * u, b.r * (1 + 1.4 * q) * u, 0.62 * (1 - q) * q2); continue; }
      if (b.c === 'star') { lay(g, star, X, Yy, b.r * 4.4 * (1 - 0.5 * q) * u, b.r * 4.4 * (1 - 0.5 * q) * u, 1 - q); continue; }
      const r = b.r * (1 - 0.5 * q) * u; g.globalAlpha = (1 - q) * (0.6 + 0.4 * Math.sin(e * 40 + b.w * 9)); g.fillStyle = EMBER[b.c]; g.beginPath(); g.arc(X, Yy, r, 0, TAU); g.fill();
    }
    if (Y.stars) falling(g, S, R, sx, sy, u);
    waiting(g, S, R, sx, sy, u, top, bottom);
    for (const w of R.pack) {
      const L = w.trail; if (!L.length) continue; if (w.here && R.t - w.here > 0.9) { w.trail = []; continue; }
      for (let j = 1; j < L.length; j++) { const e = R.t - L[j][2], a = Math.max(0, 1 - e / 0.8); if (!a) continue; const h = hash(j * 3.1 + L[j][2] * 50), s = (0.9 + 2.2 * a) * (0.6 + 0.8 * h), [X0, Y0] = seat(L[j][0], L[j][1] + L[j][3], L[j][3]), X = sx(X0 + (h - 0.5) * 5 * (1.2 - a)), Yy = sy(Y0 + (hash(j + L[j][2] * 20) - 0.5) * 4); lay(g, star, X, Yy, s * u, s * u, a * 0.9); }
      if (!w.here && w.q >= 0) { const [X0, Y0] = seat(w.x, w.y, w.z), X = sx(X0), Yy = sy(Y0), r = (4 + 4 * ss((R.t - w.at) / RISE)) * (1 - (w.form || 0)); lay(g, blue(), X, Yy, r * 2.4 * u, r * 2.4 * u, 0.7); lay(g, star, X, Yy, r * u, r * u, 1); lay(g, star, X, Yy, r * 0.5 * u, r * 0.5 * u, 1); }
    }
    if (R.end != null) for (const w of R.pack) if (w.gone) { const e = R.t - w.gone; if (e > 1.3) continue; for (let j = 0; j < 9; j++) { const e2 = e - j * 0.03; if (e2 < 0) continue; const z2 = 3 + 150 * (e2 / 1.1) ** 1.9, [X, Y0] = seat(w.x + Math.sin(e2 * 7 + w.id) * 1.5, w.y, z2, floorAt(w.y)); lay(g, star, sx(X), sy(Y0), (4.4 - j * 0.38) * u, (4.4 - j * 0.38) * u, (1 - j / 9) * 0.9); } }
    for (let i = 0; i < 26; i++) { const h = hash(i * 3.7), h2 = hash(i * 7.9), tall = bottom - top, y = top + (((h * tall + t * (5 + 6 * h2) - o.y * 0.25) % tall) + tall) % tall, x = -10 + 120 * h2 + 3 * Math.sin(t * 0.6 + i * 2), r = (0.12 + 0.2 * h) * u; g.globalAlpha = 0.3 + 0.3 * Math.sin(t * 2 + i * 3) ** 2; g.fillStyle = '#bcd2ff'; g.beginPath(); g.arc(sx(x), sy(y), r, 0, TAU); g.fill(); }
    g.restore();
  }, null, []);
}

const BOX = [-34, -46, 68, 70];
let ONE = null, TWO = null;
export const leafy = S => heaped(S.x, S.y);
export const torch = S => (S.world.torch && !(S.down > 0) ? 1 : 0);
export function shown(g, u, S, draw, st) {
  const R = RUNS.get(S); if (blind() || !R) return draw(g);
  const m = g.getTransform(), k = Math.hypot(m.a, m.b) * u, w = Math.ceil(BOX[2] * k), h = Math.ceil(BOX[3] * k); if (!(w > 4 && w < 3000)) return draw(g);
  if (!ONE || ONE.width < w || ONE.height < h) { ONE = canvas(w, h); TWO = canvas(w, h); }
  const a = ONE.getContext('2d'), b = TWO.getContext('2d'); for (const c of [a, b]) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, ONE.width, ONE.height); }
  a.save(); a.setTransform(k / u, 0, 0, k / u, -BOX[0] * k, -BOX[1] * k); { const many = SPRAY.amount; if (R.snow) SPRAY.amount = many * (R.snow.was ? 0.1 : 1 - 0.9 * R.snow.q); draw(a); SPRAY.amount = many; } a.restore();
  const F = (st && st.flame) || { x: -3, y: -9 }, up = S.air > 0 || S.down > 0 ? S.world.up || 0 : 0, q1 = 1 + 0.00275 * up, big = (st && st.big) || 1; R.hand = { x: F.x * q1 * big, y: (F.y * q1 - up) * big }; R.big = big;
  let near = 0.55 * flick(R.now, 40) / (1 + (Math.hypot(Y.start[0] - R.x, Y.start[1] - R.y) / 17) ** 2); Y.fires.forEach(([x, y], i) => { const q = blaze(S, R, i); if (q) near += 0.8 * q / (1 + (Math.hypot(x - R.x, y - R.y) / (i === 6 ? 24 : 17)) ** 2); }); if (R.y > LAST[1] + 20 && R.y < Y.lip) near += 0.22 * avenue(S, R, R.y);
  const moon = 1 - R.torch; let cool = 0; for (const q of R.pack) if (q.here) cool += 0.16 * fade(q, R) / (1 + (Math.hypot(q.x - R.x, q.y - R.y) / 11) ** 2);
  const mix = f => `rgb(${[0.27, 0.36, 0.68].map((v, i) => Math.round(255 * Math.min(1, v + (near + f) * [1, 0.6, 0.27][i] + cool * [0.3, 0.6, 1][i] + moon * [0.44, 0.34, 0.22][i]))).join(',')})`;
  const x = (F.x - BOX[0]) * k, y = (F.y - BOX[1]) * k, q = b.createRadialGradient(x, y, 0, x, y, 30 * k), lit = R.torch * flick(R.now, 9); for (let i = 0; i <= 8; i++) { const r = i / 8 * 30; q.addColorStop(i / 8, mix(lit * 0.95 / (1 + (r / 9) ** 2))); }
  keep(() => { b.drawImage(ONE, 0, 0); b.globalCompositeOperation = 'multiply'; b.fillStyle = q; b.fillRect(0, 0, w, h); b.globalCompositeOperation = 'destination-in'; b.drawImage(ONE, 0, 0); }, null, []);
  g.drawImage(TWO, 0, 0, w, h, BOX[0] * u, BOX[1] * u, w / k * u, h / k * u);
  R.her = { im: TWO, x: BOX[0], y: BOX[1], w: ONE.width / k, h: ONE.height / k };
}

export function dimmed(g, S, [x, y, w, h], draw, sx, sy, u) {
  const R = RUNS.get(S), m = g.getTransform(); if (blind() || !m || !R || R.x == null) return draw(g);
  const W = Math.ceil(w * m.a), H = Math.ceil(h * m.d); if (!(W > 4 && W < 4000)) return draw(g);
  const X = Math.floor(x * m.a + m.e), Yy = Math.floor(y * m.d + m.f); if (Yy > g.canvas.height || Yy + H < 0) return;
  const c = once('ban1', () => canvas(4, 4)), d = once('ban2', () => canvas(4, 4)); for (const q of [c, d]) if (q.width < W || q.height < H) { q.width = Math.max(q.width, W); q.height = Math.max(q.height, H); }
  const a = c.getContext('2d'), b = d.getContext('2d'); for (const q of [a, b]) { q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, c.width, c.height); }
  a.save(); a.setTransform(m.a, 0, 0, m.d, m.e - X, m.f - Yy); draw(a); a.restore();
  const cx = sx(R.x + (R.hand ? R.hand.x : -3)) * m.a + m.e - X, cy = sy(R.y - 4) * m.d + m.f - Yy, r = 34 * u * m.a, q = b.createRadialGradient(cx, cy, 0, cx, cy, r), lit = 0.8 * R.torch * flick(R.now, 9), st = 0.5 * flick(R.now, 40) * (Math.abs(R.y - Y.start[1]) < 120 ? 1 : 0);
  for (let i = 0; i <= 6; i++) { const f = (lit / (1 + (i / 6 * 34 / 10) ** 2)) * (1 - i / 6) + st; q.addColorStop(i / 6, `rgb(${[0.3, 0.36, 0.62].map((v, j) => Math.round(255 * Math.min(1, v + f * [1, 0.62, 0.3][j]))).join(',')})`); }
  keep(() => { b.drawImage(c, 0, 0); b.globalCompositeOperation = 'multiply'; b.fillStyle = q; b.fillRect(0, 0, W, H); b.globalCompositeOperation = 'destination-in'; b.drawImage(c, 0, 0); }, null, []);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(d, 0, 0, W, H, X, Yy, W, H); g.restore();
}

const VIEWS = [[0, 1, 0], [2780, 1, 0], [2915, 0.84, 0.11], [3085, 0.84, 0.11], [3195, 1, 0], [9999, 1, 0]];
export function camera(S, o) {
  if (o.calm) return { z: 1, at: 0 };
  let i = 0; while (i < VIEWS.length - 2 && o.y > VIEWS[i + 1][0]) i++;
  const a = VIEWS[i], b = VIEWS[i + 1], q = ss((o.y - a[0]) / (b[0] - a[0]));
  return { z: 1 - (1 - lerp(a[1], b[1], q)) * LOOK25.back, at: lerp(a[2], b[2], q) * LOOK25.back };
}
export function stance(S) { const L = S.world.leap; if (!L || L.n < 0 || L.down || !(S.air > 0) || !S.flight) return null; const p = clamp(1 - S.air / S.flight.air, 0, 1), q = ss(p / 0.18) * ss((1 - p) / 0.16); return { lift: 0.25 + 0.5 * q, ln: 0.25 * Math.sin(p * 5), trick: { spread: 0.75 * q, tuck: 0.25 * ss((p - 0.75) / 0.2) }, cast: true }; }
export const shadow = () => 'rgba(8,16,48,.62)';
export const haze = () => 1;
export const dusky = () => true;
export const crumbs = () => '112,136,206';
export { HILL as RISE };
export const seats = seatsOf(S => S.world.up || 0);
export const FEEL = { high: SNOWS, gain: 1.6, hop: 3, thump: 10, fall: 120, level };
