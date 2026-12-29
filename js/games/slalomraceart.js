import { keep } from './slalompalette.js';
import { snowGlints } from './slalomglints.js';
import { play } from '../core/sfx.js';
import { seated, seenAt, standUp, stood } from './slalomrise.js';
import { openPictures } from './slalompictures.js';
import { bell } from './slalomsong.js';
import { tracks } from './slalomsnow.js';
import { SKIER, drawSkier, skierStep, skierState } from './slalomskier.js';
import { LIFE } from './slalomlife.js';
import { SPRAY } from './slalomspray.js';
import { postsOf } from './slalomgates.js';
import { clearOf, headOf, shapeOfHer } from './slalomloose.js';
import { PICS, LAY as G } from './slalomracelay.js';
import { BANKS, ROLL, bankOn, tallAt, rimAt, upAt, highAt, over_, outcome, runOut, OUT } from './slalomrace.js';
import { resting, restPics } from './slalomrest.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const snd = f => { try { f(); } catch {  } };
const SUN = G.sun || [1.25, 0.72], GOLD = G.gold || [2880, 3120], goldAt = y => ss((y - GOLD[0]) / (GOLD[1] - GOLD[0]));

export const RISE = { cols: 4, lo: 0, hi: 24, eye: 190, down: 60 };
export const seats = seated(highAt, over_);
export const lookUp = S => { const z = 0.75 * (S.world.eye || 0); return (RISE.down + z) / (1 - z / RISE.eye) - RISE.down; };

const MADE = new Map(), once = (key, f) => { let v = MADE.get(key); if (!v) MADE.set(key, v = f()); return v; };
resting(() => restPics(MADE));
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const soft = name => (typeof document === 'undefined' ? null : once(name, () => keep(() => {
  const c = canvas(64, 64), q = c.getContext('2d'), [r, g, b] = { snow: [255, 253, 250], gold: [255, 236, 200], shade: [118, 146, 214] }[name], f = q.createRadialGradient(32, 32, 0, 32, 32, 32);
  f.addColorStop(0, `rgba(${r},${g},${b},.95)`); f.addColorStop(0.5, `rgba(${r},${g},${b},.5)`); f.addColorStop(1, `rgba(${r},${g},${b},0)`); q.fillStyle = f; q.fillRect(0, 0, 64, 64); return c;
}, null, [])));
const EVENING = '#ffe9c4', SHADE = { day: '#93aee8', gold: '#b39cc8' };
const inked = (im, how, color) => { let m = MADE.get(im); if (!m) MADE.set(im, m = {}); return m[how + color] || (m[how + color] = keep(() => { const c = canvas(im.width, im.height), q = c.getContext('2d'); q.drawImage(im, 0, 0); q.globalCompositeOperation = how; q.fillStyle = color; q.fillRect(0, 0, c.width, c.height); if (how === 'multiply') { q.globalCompositeOperation = 'destination-in'; q.drawImage(im, 0, 0); } return c; }, null, [])); };
const golden = im => inked(im, 'multiply', EVENING), shadeOf = (im, gold) => inked(im, 'source-in', gold ? SHADE.gold : SHADE.day);

const FRAMES = 17, RAISED = 5, LOOKS = 12, BEAT = [0.95, 0.9, 0.66, 1.15, 1.05, 0.72, 1.05, 1.2, 0.64, 0.92, 0.98, 0.7];
const KIDS = [2, 8], HOME = [G.fin - 92, G.fin + 66];
export const CROWD = (() => {
  const o = []; let n = 0;
  const stand = (x, y, side, row, h) => { n++; const six = side < 0 ? 0 : 6, r = hash(n * 3.7), i = row === 0 && r < 0.3 ? KIDS[side < 0 ? 0 : 1] : six + Math.floor(hash(n * 7.1) * 5.99); o.push({ x, y, h, i, side, near: 34 + 34 * hash(n * 5.3), late: 0.4 * hash(n * 2.9), g: goldAt(y), n }); };
  for (const b of BANKS) {
    if (!b.crowd || !b.hay) continue;
    const long = b.y1 - b.y0, y0 = b.y0 + b.hay[0] * long + 3, y1 = b.y0 + b.hay[1] * long - 3, posts = b.gates.map(([x, w, y]) => [x + b.side * w / 2, y]);
    for (let row = 0; row < (b.great ? 3 : 2); row++) for (let y = y0 + row * 1.6; y < y1; y += (b.great ? 4.7 : 5.4) * (0.8 + 0.4 * hash(y + row))) {
      const q = (y - y0) / (y1 - y0), thick = b.crowd * (0.55 + 0.6 * Math.sin(Math.PI * q)) * (0.62 + 0.75 * hash(Math.floor(y / 17) + b.y0)) * [1, 0.9, 0.7][row];
      if (hash(y * 1.3 + row * 9.1) > thick) continue;
      if (row < 2 && posts.some(p => y > p[1] - 5 && y < p[1] + 11)) continue;
      stand(rimAt(b, y) + b.side * (4.3 + row * 3.5 + 0.9 * hash(y * 2.1 + row)), y, b.side, row, tallAt(b, y));
    }
  }
  for (const side of [-1, 1]) for (let row = 0; row < 3; row++) for (let y = HOME[0] + row * 1.7; y < HOME[1]; y += 4.8 * (0.8 + 0.4 * hash(y * 0.7 + row + side))) if (hash(y * 1.9 + row * 5.3 + side) < [0.86, 0.7, 0.45][row] * (0.6 + 0.6 * hash(Math.floor(y / 19) + side * 7))) stand(50 + side * (41.2 + 3.4 * row + 0.9 * hash(y * 3.3)), y, side, row, 0);
  return o.sort((a, b) => a.y - b.y);
})();
const home = p => p.y > HOME[0] - 1;
const CELL = () => G.who || { n: LOOKS, f: FRAMES };
function roused(R, p, k) {
  const c = R.crowd[k] || (R.crowd[k] = { u: 0, at: 0, seen: R.d }), dt = clamp(R.d - c.seen, 0, 0.1); c.seen = R.d;
  const by = y => y > p.y - p.near && y < p.y + 40, want = R.on && (by(R.y) || (R.foe && by(R.foe.y)) || (R.over && home(p)));
  if (want) { if (c.u < 1) { c.u = Math.min(1, c.u + dt / 0.3); c.at = R.d; } } else if (c.u > 0 && (c.u < 1 || ((R.d - c.at) / BEAT[p.i]) % 1 < 0.1)) c.u = Math.max(0, Math.min(c.u, 0.99) - dt / 0.5);
  return c.u >= 1 ? RAISED + Math.floor((((R.d - c.at) / BEAT[p.i]) % 1) * 12) : Math.min(RAISED - 1, Math.floor(c.u * RAISED));
}
const seenIn = (top, bottom) => { const o = []; for (let k = 0; k < CROWD.length; k++) { const p = CROWD[k]; if (p.y - p.h - 16 < bottom && p.y - p.h + 4 > top) o.push(k); } return o; };
function person(g, im, W, p, f, u) { const w = im.width / W.f, h = im.height / W.n; g.drawImage(im, f * w, p.i * h, w, h, W.x * u, W.y * u, W.w * u, W.h * u); }

const RUNS = new WeakMap();
function runOf(S, o) {
  const t = (S.time || 0) + (o.stop ? o.stop.t : 0); let R = RUNS.get(S);
  if (!R || t < R.t - 0.05) RUNS.set(S, R = { t, d: t, dt: 0, n: 0, shown: -1, seen: S.world.ev.length, bits: [], crowd: [], hats: [], trail: [], body: skierState(), foe: null });
  if (t !== R.t) { R.dt = Math.min(0.05, Math.max(0, t - R.t)); R.t = t; R.n++; }
  R.d = t - (o.back || 0);
  R.now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0; R.x = o.x + (o.stop ? o.stop.dx : 0); R.y = o.y + (o.stop ? o.stop.dy : 0); R.on = !!S.started; R.over = !!S.ended;
  R.foe = foeNow(S, R, o); giveWay(S, R);
  return see(S, R, o);
}
function foeNow(S, R, o) {
  const F = S.world.foe, st = o.stop ? o.stop.t : 0, back = o.back || 0;
  let q = { x: F.x, y: F.y, v: F.v, vx: F.vx, air: 0, over: null };
  if (S.ended) {
    const left = F.fin ? 0 : (G.fin - F.y) / Math.max(20, F.v), e = F.fin ? S.time - F.fin + st : st - left;
    if (e < 0) { const k = 1 - Math.exp(-3 * st); q.x = clamp(F.x + F.vx * k / 3, 6, 94); q.y = F.y + F.v * st; q.vx = F.vx * (1 - k); }
    else { const f = F.fin ? F : { x0: clamp(F.x + F.vx * (1 - Math.exp(-3 * left)) / 3, 6, 94), v0: F.v, way: Math.sign(F.x - S.x) || 1 }, p = runOut(f, e), p0 = runOut(f, Math.max(0, e - 0.02)); q = { ...q, ...p, vx: (p.x - p0.x) / 0.02, over: e }; if (f.way * (clamp(f.x0 + f.way * OUT.aside, 20, 80) - f.x0) < 6) q.x = p.x; }
  } else if (F.fin) { const p = runOut(F, S.time - F.fin - back), p0 = runOut(F, Math.max(0, S.time - F.fin - back - 0.02)); q = { ...q, ...p, vx: (p.x - p0.x) / 0.02, over: S.time - F.fin }; }
  else { q.x -= F.vx * back; q.y -= F.v * back; q.air = F.air > 0 ? F.air + back : 0; }
  if (q.air) { const p = clamp(1 - q.air / F.a0, 0, 1); q.p = p; q.h = G.roll[2] * (1 - p * p) + ROLL.high * F.a0 * 4 * p * (1 - p); } else q.h = highAt(q.x, q.y);
  return q;
}
const GIVE = { in: 30, back: 7 };
function giveWay(S, R) {
  const F = R.foe, near = Math.abs(F.y - R.y) < 18 && !(S.down > 0); if (!near && !R.give) return; if (!R.give) R.aside = Math.sign(F.x - R.x) || 1;
  const want = near ? clearOf({ x: R.x, y: R.y, shape: shapeOfHer(headOf(S)) }, { x: F.x, y: F.y, shape: shapeOfHer(headOf({ vx: F.vx, speed: F.v, air: F.air })) }, R.aside) + 0.7 : 0, more = want > 0.71 ? want - (R.give || 0) : -(R.give || 0);
  R.give = (R.give || 0) + clamp(more, -GIVE.back * R.dt, GIVE.in * R.dt); F.x += R.aside * R.give;
}
export const passers = S => { const R = RUNS.get(S), F = R && R.foe; return F && !F.air ? [F] : null; };
const bit = (R, b, t) => R.bits.push({ ...b, at: t });
const puffs = (R, t, n, f, over = 0.05) => { for (let j = 0; j < n; j++) bit(R, f(Math.random(), Math.random(), j), t + over * Math.random()); };
function bitAt(b, t) { const e = t - b.at, dr = b.drag ?? 1.6, q = (1 - Math.exp(-dr * e)) / dr, gr = b.g ?? 16; return [b.x + b.vx * q, b.y + b.vy * q, Math.max(0, b.z + b.vz * e - 0.5 * gr * e * e), e / b.life]; }
const pan = x => clamp((x - 50) / 60, -0.7, 0.7);
function burstAt(R, t, x, y, k, on = 0) {
  puffs(R, t, Math.round(36 * k), (h, h2, j) => { const g = 6.283 * h, q = (14 + 34 * h2) * k, d = 1.6 + 3 * h2; return { low: j % 4 > 0, x: x + Math.cos(g) * d, y: y + Math.sin(g) * d * 0.7, z: 0.3, vx: Math.cos(g) * q, vy: Math.sin(g) * q * 0.7 + on * 0.35, vz: 12 * h2, r: 0.7 + 1.6 * h2, life: 0.55 + 0.5 * h, drag: 2.6 }; });
  puffs(R, t, Math.round(30 * k), (h, h2) => { const g = 6.283 * h; return { dot: 1, x: x + Math.cos(g) * 2, y: y + Math.sin(g), z: 0.3, vx: Math.cos(g) * (16 + 30 * h2), vy: Math.sin(g) * (12 + 20 * h2) + on * 0.3, vz: 14 + 24 * h2, r: 0.1 + 0.16 * h, life: 0.55 + 0.4 * h2, drag: 0.7, g: 60 }; });
}
function see(S, R, o) {
  if (R.shown === R.n) return R; R.shown = R.n;
  const W = S.world, E = W.ev, t = R.t, F = R.foe;
  if (R.on && R.dt > 0) { const T = R.trail, last = T[T.length - 1]; if (F.air) { if (last && !last.gap) T.push({ gap: true, x: F.x, y: F.y }); } else if (!last || last.gap || F.y - last.y > 1.4) T.push({ x: F.x, y: F.y }); if (T.length > 160) T.shift(); }
  if (R.seen > E.length) R.seen = 0;
  for (; R.seen < E.length; R.seen++) {
    const [at, k, a, b, c] = E[R.seen]; if (at > t + 0.02) break; if (t - at > 1.5) continue;
    if (k === 'hay') {
      const h = highAt(a - c * 2, b);
      const rnd = Math.random;
      puffs(R, t, 110, (q, q2, j) => { const out = 6 + 46 * q * q2, up = 6 + 30 * rnd() * (1 - 0.5 * q); return { straw: 1 + (j % 3), up: h, x: a + c * (1.6 * rnd() - 0.2), y: b - 4 + 7 * rnd(), z: 0.6 + 2.6 * rnd(), vx: -c * out, vy: S.speed * (0.15 + 0.75 * rnd()) + (rnd() - 0.5) * 30, vz: up, r: 0.4 + 0.75 * rnd() * rnd(), life: 0.7 + 0.9 * rnd(), drag: 1.2 + 1.2 * rnd(), g: 30 + 14 * rnd() }; }, 0.16);
      puffs(R, t, 18, (q, q2) => ({ up: h, x: a, y: b - 2 + 4 * q, z: 1.5, vx: -c * 26 * q2, vy: S.speed * (0.3 + 0.3 * q), vz: 6 + 14 * q2, r: 0.6 + 1.2 * q, life: 0.45 + 0.4 * q2, g: 30 }));
      if (o.live) snd(() => { play('needles', { gain: 0.9, rate: 0.75, pan: pan(a) }); play('land', { gain: 0.5, rate: 1.25, pan: pan(a) }); play('ohh', { gain: 0.5, lp: 4200, delay: 0.1, pan: pan(a) }); });
    } else if (k === 'roll') { puffs(R, t, 24, (q, q2) => ({ low: true, x: R.x + (q - 0.5) * 6, y: G.lip - G.roll[2] + 1 - 3 * q2, z: 0.4, vx: (q - 0.5) * 34, vy: S.speed * (0.2 + 0.4 * q2), vz: 8 + 16 * q2, r: 0.6 + 1.3 * q, life: 0.5 + 0.5 * q2, g: 30 })); if (o.live) snd(() => { play('silk', { gain: 1.1, rate: 0.72, lp: 2800 }); play('cheer', { gain: 0.3, rate: 1.06, lp: 3200, delay: 0.15 }); }); }
    else if (k === 'land') { burstAt(R, t, a, b, 1, S.speed); if (o.live) snd(() => { play('land', { gain: 0.8, rate: 0.9 }); play('snowfall', { gain: 0.6, delay: 0.08, rate: 1.1 }); }); }
    else if (k === 'theyland') { burstAt(R, t, a, b, 0.8, S.speed); if (o.live && Math.abs(b - R.y) < 90) snd(() => play('land', { gain: 0.35, rate: 1.05, pan: pan(a), lp: 3400 })); }
    else if (k === 'theymiss') {
      R.hit = { at, dur: 1.2, amp: 0.95, side: c, style: 'hand' };
      puffs(R, t, 34, (q, q2) => ({ low: q < 0.5, x: a + c * 1.5 * q, y: b + 2 * q2, z: 0.4, vx: c * (10 + 34 * q2), vy: S.speed * (0.3 + 0.5 * q), vz: 5 + 16 * q * q2, r: 0.6 + 1.5 * q2, life: 0.5 + 0.5 * q, drag: 2 }), 0.45);
      if (o.live) snd(() => { play('silk', { gain: 0.7, rate: 0.8, lp: 3000, pan: pan(a) }); play('ohh', { gain: 0.55, lp: 4200, delay: 0.12, pan: pan(a) }); });
    } else if (k === 'bump') {
      R.hit = { at, dur: 0.8, amp: 0.7, side: c, style: 'rock' };
      puffs(R, t, 26, (q, q2) => ({ low: q < 0.6, x: a + 3 * (q - 0.5), y: b + 2 * q2, z: 0.6, vx: (q - 0.5) * 44, vy: S.speed * (0.4 + 0.4 * q2), vz: 8 + 14 * q2, r: 0.5 + 1.2 * q2, life: 0.4 + 0.4 * q }), 0.12);
      if (o.live) snd(() => { play('land', { gain: 0.6, rate: 1.35, pan: pan(a), lp: 3600 }); play('ohh', { gain: 0.35, lp: 4200, delay: 0.1, pan: pan(a) }); });
    } else if (k === 'off') { if (o.live && b > 0.45) { const q = BANKS.find(z => z.id === a), much = q.great ? 1 : 0.5 * (q.crowd || 0); if (much) snd(() => play('cheer', { gain: much * (0.3 + 0.5 * b), rate: 1.04, lp: 5000, pan: c * 0.5 })); if (q.great && b >= 0.75) [0, 2, 4, 7].forEach((n, i) => snd(() => bell(4 + n, { vel: 0.55 - 0.05 * i, after: 0.07 * i }))); } }
    else if (k === 'ahead' || k === 'behind') { if (o.live && t - (R.by || -9) > 1.2) { R.by = t; snd(() => play('silk', { gain: 0.45, rate: 1.2, lp: 4200, pan: pan(a) })); if (nearCrowd(R.y) > 0.3) snd(() => play('cheer', { gain: k === 'ahead' ? 0.42 : 0.26, rate: k === 'ahead' ? 1.05 : 0.97, lp: 4400 })); } }
  }
  if (S.ended && !R.home) {
    R.home = t; const won = outcome(S) >= 0;
    CROWD.forEach((p, k) => { if (home(p) && hash(p.n * 9.7) < (won ? 0.46 : 0.16)) R.hats.push({ x: p.x, y: p.y, at: t + 0.25 + p.late * 2.2, vx: -p.side * (2 + 7 * hash(k * 1.7)), vy: (hash(k * 2.3) - 0.5) * 8, vz: 21 + 9 * hash(k * 3.1), c: p.i, w: 4 + 5 * hash(k * 4.7), a: 6.28 * hash(k) }); });
    if (o.live && won) snd(() => { play('cheer', { gain: 0.75, rate: 1.02, lp: 5600, delay: 0.1 }); play('cowbell', { gain: 0.6, delay: 0.2 }); });
  }
  if (R.bits.length > 420) R.bits.splice(0, R.bits.length - 420);
  return R;
}
const nearCrowd = y => { let n = 0; for (const p of CROWD) if (p.y > y - 30 && p.y < y + 60) n++; return clamp(n / 34, 0, 1); };
export const crowd = S => nearCrowd(S.y);

export function ground(g, S, o, top, bottom, sx, sy, u) {
  const R = runOf(S, o), A = openPictures(PICS), W = CELL(), who = A.s.who;
  snowGlints(g, A, R.now, sx, sy, u, top, bottom);
  const F = R.foe, at = seenAt(F.x, F.y, F.h), tr = R.trail.map(p => { if (p.gap) return p; const [x, y, k] = seenAt(p.x, p.y, highAt(p.x, p.y)); return { ...p, x, y, k }; }).filter(p => p.gap || (p.y > top - 6 && p.y < bottom + 6));
  if (tr.length > 1) tracks(g, u, tr, { x: at[0], y: at[1] }, F.air > 0, sx, sy);
  if (who) keep(() => {
    g.save(); g.globalCompositeOperation = 'darken'; g.imageSmoothingEnabled = true; const M = g.getTransform();
    const draw = list => { for (const k of list) { const p = CROWD[k]; const [X, Y, near] = seenAt(p.x, p.y, p.h); g.setTransform(M); g.translate(sx(X), sy(Y)); g.transform(near, 0, -SUN[0] * 0.8 * near, -SUN[1] * 0.8 * near, 0, 0); person(g, shadeOf(who.im, p.g > 0.5), W, p, roused(R, p, k), u); } };
    const list = seenIn(top - 4, bottom + 4), left = list.filter(k => CROWD[k].side < 0 && !home(CROWD[k])); draw(list.filter(k => !left.includes(k)));
    for (const b of BANKS) {
      if (b.side > 0 || !b.crowd || b.y1 < top || b.y0 > bottom + 24) continue;
      g.save(); g.setTransform(M); g.beginPath(); g.moveTo(sx(-14), sy(b.y0 - 20)); for (let y = b.y0; y <= b.y1; y += 8) { const [X, Y] = seenAt(rimAt(b, y) - 3.2, y, tallAt(b, y)); g.lineTo(sx(X), sy(Y)); } g.lineTo(sx(-14), sy(b.y1)); g.closePath(); g.clip(); draw(left.filter(k => CROWD[k].y > b.y0 && CROWD[k].y < b.y1)); g.restore();
    }
    g.setTransform(M); g.restore();
  }, null, []);
  rope(g, R, sx, sy, u, top, bottom, true);
}
const FLAGS = ['#c7352a', '#f3ead6', '#2f5f9e', '#e2a93b'], POST = 15;
function rope(g, R, sx, sy, u, top, bottom, cast) {
  if (bottom < HOME[0] - 8 || top > HOME[1] + 8) return;
  keep(() => {
    for (const side of [-1, 1]) for (let y = HOME[0]; y < HOME[1] - 1; y += POST) {
      if (y + POST < top - 8 || y > bottom + 8) continue;
      const x = 50 + side * 38, at = q => { const s = 4 * q * (1 - q), w = 0.16 * Math.sin(R.now * 2.1 + y + q * 5) * s; return [x + w, y + q * POST, 5.2 - 1.3 * s]; };
      const P = ([a, b, z]) => { const [X, Y] = cast ? [a + z * SUN[0] * 0.8, b + z * SUN[1] * 0.8] : seenAt(a, b, z); return [sx(X), sy(Y)]; };
      if (cast) { g.save(); g.globalCompositeOperation = 'darken'; g.strokeStyle = g.fillStyle = SHADE.gold; } else { g.save(); g.strokeStyle = '#7a5a3a'; }
      g.lineCap = 'round'; g.lineWidth = 0.42 * u; g.beginPath(); g.moveTo(sx(x), sy(y)); g.lineTo(...P([x, y, 5.7])); g.stroke();
      g.lineWidth = 0.13 * u; if (!cast) g.strokeStyle = '#efe6d2'; g.beginPath(); for (let i = 0; i <= 10; i++) { const p = P(at(i / 10)); if (i) g.lineTo(...p); else g.moveTo(...p); } g.stroke();
      for (let i = 0; i < 8; i++) {
        const q = (i + 0.5) / 8, [a, b, z] = at(q), f = 0.5 * Math.sin(R.now * 5.2 + i * 1.3 + y) + 0.25 * Math.sin(R.now * 8.7 + i * 2.1), m = [a + 0.5 + 0.7 * f, b + 0.1, z - 1.6];
        if (!cast) g.fillStyle = FLAGS[(i + Math.round(y / POST)) % 4]; g.beginPath(); g.moveTo(...P([a, b - 0.75, z])); g.lineTo(...P([a, b + 0.75, z])); g.lineTo(...P(m)); g.closePath(); g.fill();
      }
      g.restore();
    }
  }, null, []);
}

export function things(S, o, u, sx, sy, top, bottom, w, h) {
  const R = runOf(S, o), A = openPictures(PICS), W = CELL(), who = A.s.who, out = [], live = !o.calm;
  for (const [x, y, name, k, z] of G.trees || []) {
    if (y < top - 14 || y > bottom + 52) continue; const s = A.s[name]; if (!s) continue; const q = goldAt(y);
    out.push({ y, real: g => { if (live) { g.translate(sx(x), sy(y)); g.transform(1, 0, 0.008 * Math.sin(R.now * 1.1 + x * 0.3 + y * 0.05), 1, 0, 0); g.translate(-sx(x), -sy(y)); } keep(() => { const put = im => standUp(g, { im, x: s.x * k, y: s.y * k, w: s.w * k, h: s.h * k }, x, y + z, u, sx, sy, z, null, 3); if (q < 1) put(s.im); if (q > 0) { g.globalAlpha = q; put(golden(s.im)); g.globalAlpha = 1; } }, null, []); } });
  }
  if (who) {
    const list = seenIn(top, bottom);
    if (list.length) out.push({ y: top - 50, real: g => keep(() => { g.imageSmoothingEnabled = true; for (const k of list) { const p = CROWD[k], f = roused(R, p, k), sway = live ? 0.02 * Math.sin(R.now * 1.4 + p.n) : 0; g.save(); stood(g, p.x, p.y, p.h, 9, u, sx, sy); g.transform(1, 0, sway, 1, 0, 0); if (p.g < 1) person(g, who.im, W, p, f, u); if (p.g > 0) { g.globalAlpha = p.g; person(g, golden(who.im), W, p, f, u); } g.restore(); } }, null, []) });
  }
  out.push({ y: HOME[1] + 1, real: g => rope(g, R, sx, sy, u, top, bottom, false) });
  const F = R.foe; if (F.y > top - 12 && F.y - F.h < bottom + 12) out.push({ y: F.y + 0.01, real: g => racer(g, S, R, o, u, sx, sy) });
  out.push({ y: R.y - 0.03, real: g => keep(() => drawBits(g, R, true, sx, sy, u, top, bottom), null, []) });
  return out;
}
export const KITS = [{ jacket: '#00c447', helmet: '#f2ecdc' }, { jacket: '#1f6bff', helmet: '#f2ecdc' }, { jacket: '#ffb800', helmet: '#26262e' }];
const mix = (st, S, F) => ({ time: 0, x: F.x, y: F.y, vx: F.vx, speed: Math.max(1, F.v), down: 0, air: 0, tx: F.x, gates: S.gates, next: Math.max(0, S.gates.findIndex(q => q.y > F.y)), obs: [] });
function racer(g, S, R, o, u, sx, sy) {
  const F = R.foe, st = R.body, Q = mix(st, S, F), waits = !S.started, b = bankOn(F.y), own = { jacket: SKIER.jacket, helmet: SKIER.helmet }, much = SPRAY.amount, k = 1.4 * SKIER.size * (LIFE.look.size || 1);
  Q.time = R.d; if (F.air) Q.air = F.air;
  Object.assign(SKIER, KITS[S.world.rival]);
  { const D = F.y - R.y; SPRAY.amount = much * (1 - 0.8 * ss((D + 4) / 6) * ss((44 - D) / 16) * ss((22 - Math.abs(F.x - R.x)) / 8)); }
  try {
    skierStep(Q, st);
    const q = b && !F.air ? clamp((upAt(b, F.x, F.y) - 0.12) / 0.5, 0, 1) * clamp(tallAt(b, F.y) / b.tall, 0, 1) : 0, wall = q > 0 ? { dir: -b.side, q } : null;
    if (wall) { st.skid = 0; st.ln += (wall.dir - st.ln) * q; }
    const e = F.over, turned = e != null ? ss((e - 0.35) / 0.5) : 0, stop = e != null ? { t: e, T: 1.6, side: F.vx < 0 ? -1 : 1, v0: 0, vx0: 0, k: turned, v: Math.exp(-e / OUT.tau) } : null;
    const hit = R.hit && R.t - R.hit.at < R.hit.dur ? { ...R.hit, at: R.d - (R.t - R.hit.at) } : null; if (hit && !wall) st.skid = Math.max(st.skid || 0, 0.8 * (1 - (R.t - R.hit.at) / hit.dur));
    const [X, Y, near] = seenAt(F.x, F.y, F.h), up = F.air ? 0.3 * Math.sin(Math.PI * F.p) : 0;
    g.translate(sx(X), sy(Y)); g.scale(near * (o.size || 1), near * (o.size || 1));
    drawSkier(g, u * 1.4, { rise: 1, cast: 1, below: F.air ? Math.max(0, F.h - highAt(F.x, F.y)) / k : 0, falls: SUN, vx: e != null ? F.vx * (1 - turned) : F.vx, speed: Math.max(F.v, 1), floor: 20, down: false, lift: up, time: R.d, wob: hit, st, fall: null, p: 0, slid: 1, back: null, on: null, float: 1,
      idle: waits && o.idle != null ? o.idle + 2.3 : null, wait: null, push: S.started && R.d < 1 && R.d >= 0 ? R.d : null, stop: stop && e < 3 ? stop : null, trick: F.air ? flight(F.p) : null, wall });
  } finally { Object.assign(SKIER, own); SPRAY.amount = much; }
}
const hump = (x, c, w) => Math.max(0, 1 - ((x - c) / w) ** 2);
const flight = q => ({ ext: 0.8 * hump(q, 0.14, 0.14) + 0.6 * hump(q, 0.86, 0.14), tuck: 0.75 * hump(q, 0.5, 0.36), spread: 0.45 * ss(q / 0.2) * (1 - ss((q - 0.75) / 0.25)) });
export function stance(S) {
  if (!(S.air > 0) || !S.flight || S.down > 0) return null;
  const q = clamp(1 - S.air / S.flight.air, 0, 1); return { lift: 0.3 * Math.sin(Math.PI * q), ln: clamp(S.vx / 62, -0.95, 0.95) * (0.35 + 0.65 * Math.abs(2 * q - 1)), cast: 1, trick: flight(q) };
}

const STRAW = ['#e3b04a', '#f4d684', '#b98330'], HATS = ['#f0ead8', '#e8b13a', '#2f5d8a', '#c8402f', '#7a4a90', '#e06a3a', '#f0ead8', '#2a2430', '#f2d060', '#c8402f', '#3c5a7a', '#1f2530'];
function drawBits(g, R, low, sx, sy, u, top, bottom) {
  const I = soft(goldAt(R.y) > 0.5 ? 'gold' : 'snow'); if (!I) return; const dots = [];
  for (const b of R.bits) {
    if (!!b.low !== low) continue; const [x0, y, z, p] = bitAt(b, R.d); if (p >= 1 || p <= 0) continue; const [x, Y, near] = seenAt(x0, y, z + (b.up || 0)); if (Y < top - 5 || Y > bottom + 5) continue;
    if (b.straw) { const a = b.at * 91 + b.r * 40 + (R.d - b.at) * 9, l = b.r * 1.6; g.globalAlpha = 1 - ss((p - 0.75) / 0.25); g.strokeStyle = STRAW[b.straw - 1]; g.lineWidth = 0.27 * u; g.beginPath(); g.moveTo(sx(x - Math.cos(a) * l), sy(Y - Math.sin(a) * l * 0.7)); g.lineTo(sx(x + Math.cos(a) * l), sy(Y + Math.sin(a) * l * 0.7)); g.stroke(); continue; }
    if (b.dot) { dots.push([x, Y, near * b.r * (1 - 0.6 * p)]); continue; }
    const e = R.d - b.at, r = near * b.r * (0.35 + 0.65 * ss(e / 0.14)) * (1 + 1.5 * p); g.globalAlpha = 0.72 * (1 - p) * ss(e / 0.07); g.drawImage(I, sx(x) - r * u, sy(Y) - r * u, 2 * r * u, 2 * r * u);
  }
  g.globalAlpha = 1; if (dots.length) { g.fillStyle = '#fffdf8'; g.beginPath(); for (const [x, y, r] of dots) { g.moveTo(sx(x) + r * u, sy(y)); g.arc(sx(x), sy(y), r * u, 0, 7); } g.fill(); }
}
function hats(g, R, sx, sy, u) {
  for (const q of R.hats) {
    const e = R.d - q.at; if (e < 0) continue; const z = 9.5 + q.vz * e - 16 * e * e; if (z < 8 && e > 0.3) continue;
    const [hx, hy, near] = seenAt(q.x + q.vx * e * 0.4, q.y + q.vy * e * 0.4, z), X = sx(hx), Y = sy(hy), a = q.a + q.w * e, s = Math.cos(a * 0.7); g.save(); g.translate(X, Y); g.rotate(a); g.scale(near * u, near * u * (0.6 + 0.4 * Math.abs(s)));
    g.fillStyle = HATS[q.c]; g.beginPath(); g.moveTo(-0.85, 0.35); g.bezierCurveTo(-0.9, -0.95, 0.9, -0.95, 0.85, 0.35); g.quadraticCurveTo(0, 0.7, -0.85, 0.35); g.fill();
    g.fillStyle = 'rgba(40,30,60,.22)'; g.beginPath(); g.ellipse(0, 0.34, 0.85, 0.24, 0, 0, 7); g.fill(); if (q.c % 2 === 0) { g.fillStyle = '#fbf7ee'; g.beginPath(); g.arc(0, -0.78, 0.32, 0, 7); g.fill(); } g.restore();
  }
}
export function air(g, S, o, u, sx, sy, top, bottom, under = false) {
  if (under) return;
  const R = runOf(S, o), W = S.world;
  keep(() => {
    drawBits(g, R, false, sx, sy, u, top, bottom); hats(g, R, sx, sy, u);
    const rush = clamp((W.fling - 0.06) / 0.24, 0, 1) * (S.down > 0 || S.ended || o.calm ? 0 : 1);
    if (rush > 0.05) {
      const [X, Y] = seenAt(R.x, R.y, W.up || 0), b = bankOn(R.y), out = b ? b.side : 0; g.lineCap = 'round'; g.strokeStyle = goldAt(R.y) > 0.5 ? '#fff3d8' : '#ffffff';
      for (let j = 0; j < 20; j++) {
        const h = hash(j * 4.3), c = (R.d * (1.9 + h) + h * 7) % 1, x = X + (j % 2 ? 1 : -1) * (5 + 17 * hash(j * 2.9)) - out * 4, y = Y + 34 - 88 * c, l = (7 + 12 * h) * (0.6 + 0.6 * rush);
        g.globalAlpha = 0.55 * rush * Math.sin(Math.PI * c); g.lineWidth = (0.18 + 0.26 * h) * u; g.beginPath(); g.moveTo(sx(x), sy(y)); g.lineTo(sx(x + (X - x) * 0.05 - S.vx * 0.06), sy(y - l)); g.stroke();
      }
      g.globalAlpha = 1;
    }
  }, null, []);
}

export const ownWind = true, housed = true;
export const falls = () => SUN;
export const beside = () => ({ show: 0 });
export const light = S => { const k = Math.round(goldAt(S.y + 40) * 4) / 4; if (!k) return null; const c = v => Math.round(255 + (v - 255) * k); return `rgb(255,${c(233)},${c(196)})`; };
export const shade = S => (goldAt(S.y + 40) > 0.5 ? SHADE.gold : null);
export const posts = q => postsOf(q).map(([x, y], i) => [x, y, i % 2 ? 1 : -1]);
