import { draws } from './slalomluck.js';
import { keep } from './slalompalette.js';
import { play } from '../core/sfx.js';
import { bell, singing } from './slalomsong.js';
import { drawnAt, hidesHer, opening, seated, seenAt, standUp, stood, through } from './slalomrise.js';
import { SNOWS, highAt, reachOf } from './slalombowl.js';
import { PICS, LAY as Y } from './slalombowllay.js';
import { openPictures } from './slalompictures.js';
import { snowGlints } from './slalomglints.js';
import { store } from '../core/store.js';
import { SPRAY } from './slalomspray.js';
import { RUNS_FOR, hareGround, harePose, hareThing } from './slalomhares.js';
import { resting, restPics } from './slalomrest.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const TAU = 6.2832, GOLDS = ['#a8641a', '#cf861f', '#eda52f', '#ffc64e', '#ffe39a'];
const snd = f => { try { f(); } catch {  } };
const sized = (s, k) => ({ im: s.im, x: s.x * k, y: s.y * k, w: s.w * k, h: s.h * k });
const spr = (g, s, u, k) => g.drawImage(s.im, s.x * k * u, s.y * k * u, s.w * k * u, s.h * k * u);
const canvas = (w, h) => (typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }));
const blind = () => typeof OffscreenCanvas !== 'function' && typeof document === 'undefined';
const made = {};
resting(() => restPics(made));
const once = (k, f) => made[k] || (made[k] = f());
const soft = (k, rgb, a) => blind() ? null : once(k, () => { const c = canvas(64, 64), g = c.getContext('2d'); keep(() => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, `rgba(${rgb},${a})`); q.addColorStop(0.45, `rgba(${rgb},${a * 0.5})`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }, null, []); return c; });
const shade = () => soft('shade', '72,104,196', 0.8), glow = () => soft('glow', '255,196,84', 0.9), white = () => soft('white', '255,253,247', 1);

export const LOOK8 = { tall: 1, ribbon: 1, back: 1, last: 1, glint: 1, clear: 1 };

export const RISE = { cols: 4, lo: -22, hi: 20, eye: 230, down: 75 };
const BACK = [1330, 1812], TOP = 4.5, DEEP = 19.5;
const SUNK = [Y.lip + 2, Y.lip + 26, 30];
const LIPS = [Y.lip, ...Y.pillows];
const floorAt = y => (y < Y.lip ? TOP * ss((y - Y.lip + 46) / 43) : -DEEP * (1 - ss((y - BACK[0]) / (BACK[1] - BACK[0]))));
export const rise = (S, o) => { const y = o.y, far = (runOf(S, o).far || 60) * 1.25; return { nought: y < Y.lip ? floorAt(y) : lerp(TOP, floorAt(y) - SUNK[2], ss((y - Y.lip) / far)), drop: SUNK }; };
const flying = S => { if (!(S.air > 0) || !S.flight) return null; const T = S.flight.air || 0.6, q = clamp(1 - S.air / T, 0, 1), from = LIPS.findLast(y => y <= S.y + 1); return from == null ? null : { T, q, from, to: S.y + S.air * S.speed, way: q * (0.35 + 0.65 * q) }; };
const leaves = (S, F) => (F.from === Y.lip ? TOP - Math.max(0, TOP - highAt(S.x, F.from - 0.6)) * (1 - Math.min(1, F.way / 0.16)) ** 2 : highAt(S.x, F.from - 1));
const above = (S, o) => { const at = drawnAt(S, o), F = flying(S); return F ? Math.max(0, lerp(leaves(S, F), highAt(S.x, F.to), F.way) + 10 * F.T * F.q * (1 - F.q) - highAt(at.x, at.y)) : 0; };
const sunk = y => SUNK[2] * clamp((y - SUNK[0]) / (SUNK[1] - SUNK[0]), 0, 1), higher = S => { const F = flying(S); return F ? sunk(S.y) - lerp(sunk(F.from), sunk(F.to), F.way) : 0; };
export const seats = seated(highAt, above, true, higher), height = above, lookUp = () => 0;
const seen = (x, y, z = 0) => { const h = highAt(x, y); return seenAt(x, y + h, h + z); };
const near = (x, y, sx, sy, u) => { const [X, Yy, k] = seen(x, y); return [v => sx(X + (v - x) * k), v => sy(Yy + (v - y) * k), u * k]; };
export const FEEL = { high: SNOWS, gain: 3.3, hop: 3.5, thump: 10, fall: 140, level: S => S.y > Y.pillows[0] - 40 && S.y < Y.pillows.at(-1) + 30 };

const FAR = 0.81, LOW = [-0.02, 0.15, 230];
export const camera = (S, o) => ({ z: 1 - (1 - FAR) * LOOK8.back, at: lerp(LOW[0], LOW[1], ss(o.y / LOW[2])) * LOOK8.back });

const KEYS = [[50, 0], ...Y.run, ...Y.first, ...Y.trees8, [Y.at, Y.lip + 2], ...Y.turns, Y.exit, ...Y.soft, ...Y.out, [50, Y.fin]];
export function pathX(y) {
  let i = 0; while (i < KEYS.length - 2 && y > KEYS[i + 1][1]) i++;
  const a = KEYS[i], b = KEYS[i + 1], u = clamp((y - a[1]) / (b[1] - a[1]), 0, 1);
  return a[0] + (b[0] - a[0]) * (0.5 - 0.5 * Math.cos(Math.PI * u));
}
const LINE_KEY = 'way:bowl', STEP = 4;
let LAST_LINE, NEXT_LINE; const lastLine = () => (LAST_LINE === undefined ? (LAST_LINE = store.get(LINE_KEY)) : LAST_LINE);
const lastX = y => { const L = lastLine(); if (!L) return null; const i = Math.floor(y / STEP), a = L[i], b = L[i + 1]; return a == null || b == null ? null : a + (b - a) * (y / STEP - i); };

const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31];
const note = (n, gain, delay = 0, lp = 5600, base = 0.5) => bell(n, { vel: 0.2 + 0.85 * gain, after: delay }) || play('medal', { gain, rate: base * 2 ** (SCALE[clamp(n, 0, SCALE.length - 1)] / 12), delay, lp });
const RUNS = new WeakMap();
function runOf(S, o) {
  const t = (S.time || 0) + (o && o.stop ? o.stop.t : 0);
  let R = RUNS.get(S);
  if (!R || t < R.t - 0.05) { if (NEXT_LINE) { LAST_LINE = NEXT_LINE; NEXT_LINE = null; } RUNS.set(S, R = { t, dt: 0, had: S.world.ev.length }); }
  if (t !== R.t) { R.dt = Math.min(0.05, Math.max(0, t - R.t)); R.t = t; R.n = (R.n || 0) + 1; }
  R.x = S.x; R.y = S.y; R.now = (typeof performance !== 'undefined' ? performance.now() / 1000 : 0);
  return R;
}
function begin(R) { return R.b || (R.b = { trail: [], puffs: [], last: null, vm: 30, seen: R.had, chain: 0, chainAt: -9, flares: [], bursts: [], cross: [], line: [], side: 0, hares: SIT.map(q => ({ side: q[2] > 0 ? 0 : 1, up: null, tall: null, go: null })), dust: 0, tips: new Map(), near: new Map() }); }
function see(S, R) {
  const B = begin(R), W = S.world, E = W.ev;
  if (B.n === R.n) return B; B.n = R.n;
  if (B.seen > E.length) B.seen = 0;
  for (; B.seen < E.length; B.seen++) {
    const [t, k, a, b, c, d] = E[B.seen];
    if (k === 'turn') { B.flares.push([t, c]); if (c > 0.45 && !singing()) snd(() => note(Math.min(11, d - 1), 0.2 + 0.16 * W.p, 0, 4200)); }
    else if (k === 'jerk') snd(() => { play('plop1', { gain: 0.7, rate: 0.6 }); play('mist', { gain: 0.6, rate: 0.6 }); });
    else if (k === 'shed') {
      const at = Math.max(0, W.gold[a] - R.t); if (t - B.chainAt > 3.2) B.chain = 0; B.chainAt = t; const n = B.chain++;
      snd(() => { note(3 + n, 0.6, at + 0.06, 6500); play('plop2', { gain: 0.9, rate: 0.72 + 0.12 * hash(a), delay: at + 0.1, lp: 2800 }); play('shake', { gain: 0.5, rate: 0.75, delay: at }); });
    } else if (k === 'old') snd(() => { const at = Math.max(0, W.gold[a] - R.t); play('plunge2', { gain: 1, rate: 0.6, delay: at + 0.05 }); play('snowfall', { gain: 1.2, rate: 1.35, delay: at }); for (const [i, r] of [0.25, 0.375, 0.5, 0.63, 0.75, 1, 1.26, 1.5].entries()) if (!bell([-5, -2, 0, 2, 3, 5, 7, 8][i], { vel: 0.7 - i * 0.02, after: at + 0.1 + i * 0.11 })) play('medal', { gain: 0.7 - i * 0.03, rate: r, delay: at + 0.1 + i * 0.11, lp: 6500 }); });
    else if (k === 'clip') { B.bursts.push({ t, x: R.x, y: R.y, k: 0.9, clip: true }); }
    else if (k === 'lip') { R.far = S.flight ? S.flight.air * S.speed : 60; snd(() => { play('silk', { gain: a === 'fly' ? 1.3 : 0.8, rate: 0.5, lp: 1300 }); }); }
    else if (k === 'down') { B.bursts.push({ t, x: b, y: c, k: a === 'fly' ? 1.25 : a === 'low' ? 0.8 : 0.55 }); snd(() => { if (a === 'fly') { play('plunge1', { gain: 0.8, rate: 0.8 }); for (const [i, r] of [0.5, 0.75, 1].entries()) if (!bell([0, 3, 5][i], { vel: 0.55, after: i * 0.09 })) play('medal', { gain: 0.36, rate: r, delay: i * 0.09, lp: 5200 }); } else { play('plop2', { gain: 1, rate: 0.7 }); play('plunge2', { gain: a === 'sink' ? 1 : 0.5, rate: 0.7, delay: 0.05 }); } }); }
    else if (k === 'puff') { B.bursts.push({ t, x: a, y: b, k: 0.45 }); snd(() => { play('mist', { gain: 0.9, rate: 1.2 }); note(5, 0.24); }); }
    else if (k === 'bury') { B.bursts.push({ t, x: a, y: b, k: 0.8, low: true }); snd(() => play('plop2', { gain: 1, rate: 0.6 })); }
  }
  hareSee(S, R, B);
  const T = B.trail, inn = R.y > Y.powder[0] && R.y < Y.powder[1], tail = R.y >= Y.powder[1] && W.h > 0.05, air = S.air > 0, p = T[T.length - 1];
  if (S.started && !S.ended && (!p || R.y > p.y + 0.9)) {
    const vx = S.vx || 0, dt = p ? Math.max(1e-3, R.t - p.t) : 1 / 60, ax = p ? lerp(p.ax, clamp((vx - p.vx) / dt, -400, 400), Math.min(1, dt / 0.09)) : 0;
    const q = { t: R.t, x: R.x, y: R.y, vx, ax, v: S.speed, air: air || (!inn && !tail) || S.down > 0, hard: !inn, f: S.float || 0 };
    B.vm = Math.max(Math.abs(vx), B.vm - 14 * dt, 18);
    const m = Math.max(0.42 * W.h * W.h, ss((1 - Math.abs(vx) / B.vm) * 1.7)) * clamp(B.vm / 34, 0.25, 1), out = -Math.sign(ax) || B.side || 1; B.side = out;
    if (p && !q.air && !p.air) for (let d = 0, L = R.y - p.y, n = Math.max(1, Math.round(L / 0.85)); d < n; d++) {
      const f = (d + 1) / n, id = (B.id = (B.id || 0) + 1);
      B.puffs.push({ id, t: lerp(p.t, R.t, f), x: lerp(p.x, R.x, f), y: lerp(p.y, R.y, f), m, out, p: W.h, v: S.speed, h1: hash(id * 1.31), h2: hash(id * 2.17 + 5), h3: hash(id * 3.71 + 9) });
    }
    T.push(q); if (T.length > 260) T.splice(0, 60);
    const lx = lastX(R.y), side = lx == null ? 0 : Math.sign(R.x - lx);
    if (side && B.cs && side !== B.cs && inn && !air) { B.cross.push([R.t, R.x, R.y]); snd(() => bell(8, { vel: 0.4 }) || play('medal', { gain: 0.26, rate: 1.5, lp: 7000 })); }
    if (side) B.cs = side; else B.cs = 0;
    if (inn && !(S.down > 0)) B.line[Math.floor(R.y / STEP)] = Math.round(R.x * 10) / 10;
  }
  while (B.puffs.length && R.t - B.puffs[0].t > 3.6) B.puffs.shift();
  while (B.bursts.length && R.t - B.bursts[0].t > 2.4) B.bursts.shift();
  while (B.flares.length && R.t - B.flares[0][0] > 3) B.flares.shift();
  if (!B.kept && !S.practice && R.y > Y.powder[1] + 6 && B.line.length > 100) { B.kept = true; const L = []; for (let i = 0; i < B.line.length; i++) L.push(B.line[i] ?? null); store.set(LINE_KEY, L); NEXT_LINE = L; }
  for (const [i, [x, y]] of Y.tips.entries()) if (y > R.y - 5 && y < R.y + 1 && !B.tips.has(i) && !air && Math.abs(x - R.x) < 3.2) { B.tips.set(i, R.t); snd(() => { play('mist', { gain: 0.5, rate: 2 }); note(6 + (i % 4), 0.2); }); }
  return B;
}

const TRENCH = { shade: '#abc1f3', deep: '#c2d0f1', lit: '#fffaf0', heap: '#ffffff', cast: 'rgba(92,126,214,' };
export const wisp = () => ['28,96,168', 1.45];
export const shadow = () => 'rgba(48,80,178,.54)', falls = () => [1.15, 0.8];
export function trench(g, T, sx, sy, u, top, bottom, a, wide, see = seen) {
  let i0 = 0, i1 = T.length; while (i0 < i1 && T[i0].y < top - 6) i0++; while (i1 > i0 && T[i1 - 1].y > bottom + 12) i1--;
  const n = i1 - i0; if (n < 4) return;
  const P = [], y0 = T[i0].y, y1 = T[i1 - 1].y, round = q => { q = clamp(q, 0, 1); return Math.sqrt(1 - (1 - q) * (1 - q)); };
  const put = (x, y, f, nx, ny) => { const r = round((y - y0) / 3.6) * round((y1 - y + 0.3) / 2.6), [X, Yy, k] = see(x, y); P.push([X, Yy, nx * k, ny * k, wide * (1.5 - 0.4 * f) * r, r, y]); };
  for (let i = i0; i < i1; i++) {
    const q = T[i], b = T[Math.max(i0, i - 2)], c = T[Math.min(i1 - 1, i + 2)], dx = c.x - b.x, dy = c.y - b.y, d = Math.hypot(dx, dy) || 1, z = T[i + 1]; put(q.x, q.y, q.f || 0, dy / d, -dx / d);
    if (i === i0) for (const k of [0.08, 0.25, 0.55]) put(lerp(q.x, z.x, k), lerp(q.y, z.y, k), q.f || 0, dy / d, -dx / d);
  }
  const at = (p, k, e) => [sx(p[0] + p[2] * (p[4] * k + e * p[5])), sy(p[1] + p[3] * (p[4] * k + e * p[5]))];
  const strip = (k0, e0, k1, e1, c, al = 1) => { g.globalAlpha = a * al; g.fillStyle = c; g.beginPath(); for (const p of P) g.lineTo(...at(p, k0, e0)); for (let i = P.length - 1; i >= 0; i--) g.lineTo(...at(P[i], k1, e1)); g.closePath(); g.fill(); };
  strip(1, 0.3, 1, 2.6, TRENCH.cast + '.16)'); strip(1, 0.2, 1, 1.5, TRENCH.cast + '.22)');
  g.globalCompositeOperation = 'soft-light'; strip(-1, -1.2, -1, 0.1, TRENCH.heap); strip(1, -0.1, 1, 0.95, TRENCH.lit);
  g.globalCompositeOperation = 'multiply'; strip(-1, 0, 1, 0, TRENCH.shade); strip(-1, 0, -0.05, 0, TRENCH.deep, 0.62); strip(-1, 0, -0.55, 0, TRENCH.deep, 0.7);
  g.globalCompositeOperation = 'soft-light'; strip(0.35, 0, 1, 0, TRENCH.lit, 0.7); strip(0.7, 0, 1, 0, TRENCH.lit);
  if (a > 0.9) for (const [c, dx, dy, al, how] of [['#a4b8ee', 0.28, 0.2, 0.7, 'multiply'], ['#fffdf8', 0, 0, 1, 'soft-light']]) { g.globalCompositeOperation = how; g.fillStyle = c; g.globalAlpha = al; g.beginPath(); for (const p of P) { const id = Math.round(p[6] * 1.1), h = hash(id * 1.9), h2 = hash(id * 3.7); if (h > 0.62) continue; const k = h > 0.31 ? 1 : -1, d = k * (p[4] + 0.7 + 2.6 * h2 * h2), r = 0.16 + 0.34 * hash(id * 5.1), X = p[0] + p[2] * d + dx, Yy = p[1] + p[3] * d + dy; g.moveTo(sx(X + r), sy(Yy)); g.arc(sx(X), sy(Yy), r * u, 0, TAU); } g.fill(); }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = a;
}
function shadowsOf(g, B, R, sx, sy, u, top, bottom) {
  const im = shade();
  for (const q of B.puffs) {
    if (q.id % 2) continue; const v = puffAt(q, R, B); if (!v || v.z < 0.4) continue;
    const y0 = v.y + v.z * 0.75; if (y0 < top - 40 || y0 > bottom + 40) continue; const [x, y, k] = seen(v.x + v.z * 1.2, y0), r = v.r * 1.5 * k;
    g.globalAlpha = 0.2 * v.a / (1 + (v.z / 9) ** 2); g.drawImage(im, sx(x - r), sy(y - r * 0.8), 2 * r * u, 1.6 * r * u);
  }
  g.globalAlpha = 1;
}
export function ground(g, S, o, top, bottom, sx, sy, u) {
  const R = runOf(S, o), B = see(S, R), W = S.world, t = R.t;
  if (LOOK8.glint) snowGlints(g, openPictures(PICS), R.now, sx, sy, u, top, bottom, seen);
  SPRAY.amount = R.y > Y.powder[0] && R.y < Y.powder[1] ? 0.2 : 1;
  keep(() => {
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    const G = glow();
    for (const i in W.gold) {
      const [x, y, H] = Y.ghosts[i], e = t - W.gold[i]; if (e < 0 || y < top - 20 || y > bottom + 30) continue; const [ax, ay, au] = near(x, y, sx, sy, u);
      const k = ss(e / 0.7), r = H * 0.62; g.globalCompositeOperation = 'soft-light'; g.globalAlpha = 0.6 * k + 0.4 * k * Math.exp(-e * 2.2); g.drawImage(G, ax(x - r * 0.8), ay(y - r * 0.42), 2 * r * au, r * 1.05 * au);
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.lineWidth = Math.max(0.7, 0.2 * u);
      for (let c = 0; c < 3; c++) { g.strokeStyle = GOLDS[c + 1]; g.beginPath(); for (let j = c; j < 60; j += 3) { const h = hash(i * 7.3 + j * 3.1), h2 = hash(i * 3.7 + j * 5.9); if (e < 0.7 + 1.5 * h2) continue; const nx = x + (h - 0.42) * H * 0.95, ny = y + (h2 - 0.3) * H * 0.42, w = h * 19; g.moveTo(ax(nx), ay(ny)); g.lineTo(ax(nx + Math.cos(w) * 0.8), ay(ny + Math.sin(w) * 0.5)); } g.stroke(); }
    }
    const L = LOOK8.last ? lastLine() : null;
    if (L) { let run = []; const flush = () => { if (run.length > 3) trench(g, run, sx, sy, u, top, bottom, 0.5, 0.92); run = []; }; for (let i = Math.max(0, Math.floor(top / STEP) - 2); i * STEP < bottom + 14 && i < L.length; i++) { if (L[i] == null) flush(); else run.push({ x: L[i], y: (i + 0.5) * STEP, f: 0.6 }); } flush(); }
    let run = []; for (const q of B.trail) { if (q.air || q.hard) { if (run.length) trench(g, run, sx, sy, u, top, bottom, 1, 1.25); run = []; } else run.push(q); } if (run.length) { if (!(S.air > 0) && o.y < Y.powder[1]) run.push({ x: o.x, y: o.y + 0.6, f: S.float || 0 }); trench(g, run, sx, sy, u, top, bottom, 1, 1.25); }
    for (const [t0, x, y] of B.cross) { const e = t - t0; if (e > 1.4 || y < top - 9) continue; const k = 1 - e / 1.4, l = (5 + 5 * e) * u, [x1, y1] = seen(x, y), X = sx(x1), Yy = sy(y1); g.globalCompositeOperation = 'screen'; g.globalAlpha = k * 0.7; g.drawImage(white(), X - l, Yy - l * 0.7, 2 * l, 1.4 * l); g.globalCompositeOperation = 'source-over'; g.strokeStyle = '#fff'; g.lineWidth = Math.max(0.8, 0.2 * u); g.globalAlpha = k; g.beginPath(); for (let j = 0; j < 8; j++) { const w = j * 0.785 + 0.3, r0 = (1.4 + 7 * (1 - k)) * u, r1 = r0 + (j % 2 ? 1 : 2.1) * k * u; g.moveTo(X + Math.cos(w) * r0, Yy + Math.sin(w) * r0 * 0.7); g.lineTo(X + Math.cos(w) * r1, Yy + Math.sin(w) * r1 * 0.7); } g.stroke(); }
    g.globalAlpha = 1;
    shadowsOf(g, B, R, sx, sy, u, top, bottom);
    hares(B, t, top, bottom, (h, at, i) => hareGround(g, openPictures(PICS).s.hareshade, h, t, at, ...runsAt(h, t, at, i, sx, sy, u), i, inShade(h, i, h.go == null ? 0 : t - h.go)));
    ribbon(g, S, o, R, sx, sy, u, top, bottom);
    g.restore();
  }, null, []);
}

function ribbon(g, S, o, R, sx, sy, u, top, bottom) {
  if (!LOOK8.ribbon || S.ended) return;
  const f = y => LOOK8.ribbon * (y < Y.lip + 30 ? 0 : y < 1760 ? ss((y - Y.lip - 30) / 40) : ss((1800 - y) / 40));
  const L = 20, t = R.now, y0 = Math.max(top - 2, o.y + 10), y1 = Math.min(bottom + 2, o.y + 190);
  for (let c = -1; c < 3; c++) {
    g.strokeStyle = c < 0 ? 'rgba(64,92,176,.34)' : GOLDS[c + 1]; g.lineWidth = Math.max(0.8, 0.34 * u);
    for (let a = Math.floor(y0 / L) * L; a < y1; a += L) {
      const k = f(a + L / 2) * ss((a - o.y - 4) / 22) * (1 - 0.6 * ss((a - o.y - 110) / 80)); if (k < 0.03) continue;
      g.globalAlpha = Math.min(1, k); g.beginPath();
      for (let i = Math.max(0, c); i < 11; i += c < 0 ? 1 : 3) {
        const h = hash(a * 0.37 + i * 1.7), h2 = hash(a * 0.11 + i * 3.3), y = a + ((h * L + t * (26 + 14 * h2)) % L + L) % L; if (y < y0 || y > y1) continue;
        const x0 = pathX(y), tx = (pathX(y + 3) - pathX(y - 3)) / 6, x = 50 + (x0 - 50) * 1.05 + (h2 - 0.5) * 3.4 + 0.8 * Math.sin(t * 2.6 + i), l = 0.7 + 0.8 * h2, z = c < 0 ? 0 : 1.6 + 1.2 * Math.sin(t * 3 + i * 1.9), ox = c < 0 ? 1.7 : 0, oy = c < 0 ? 1.1 : 0;
        const [ax, ay, au] = seen(x + ox, y + oy, z), q = au; g.moveTo(sx(ax - tx * l * q), sy(ay - l * q)); g.lineTo(sx(ax + tx * l * q), sy(ay + l * q));
      }
      g.stroke();
    }
  }
  g.globalAlpha = 1;
}

function puffAt(q, R, B) {
  const e = R.t - q.t, big = q.p, m = q.m, life = 0.55 + (0.8 + 1.6 * big) * m * (0.7 + 0.5 * q.h3) + 0.25 * q.h1; if (e < 0 || e > life) return null;
  let fl = 1; for (const [t0, k] of B.flares) { const d = Math.abs(q.t - t0); if (d < 0.32) fl = Math.max(fl, 1 + 0.38 * k * (1 - d / 0.32)); }
  const go = 1 - Math.exp(-2.9 * e), H = (2.6 + (6 + 34 * big) * m ** 0.8) * LOOK8.tall * fl, far = (1.4 + (reachOf(big) - 3) * m), s = 0.22 + 0.86 * q.h1;
  const z = H * (0.10 + 0.9 * q.h2 * (0.6 + 0.4 * q.h1)) * (1 - Math.exp(-4.2 * e)) - H * 0.22 * ss((e - 0.9) / 1.6);
  const r = (0.8 + (1.5 + 5.6 * big) * (0.35 + 0.65 * m) * (0.5 + 0.6 * q.h3) * (1 - Math.exp(-2.6 * e)) + 1.6 * e * m) * (0.8 + 0.2 * LOOK8.tall);
  return { x: q.x + q.out * (0.9 + far * s * go) + 1.6 * e, y: q.y + (q.h3 - 0.5) * 2.2 + q.v * 0.10 * m * go + 1.2 * e, z: Math.max(0, z), r, a: Math.min(1, e / 0.05) * (1 - ss((e / life - 0.35) / 0.65)) * (0.5 + 0.5 * m), e, wisp: q.h2 > 0.86 };
}
const BIN = 9;
const clearing = (S, R, top, bottom) => {
  const L = []; for (const i in S.world.gold) { const e = R.t - S.world.gold[i], [x, y, H] = Y.ghosts[i]; if (e > 0.2 && y > top - 6 && y - H < bottom) L.push([x, y - 0.5 * H, H, 0.86 * LOOK8.clear * ss((e - 0.2) / 0.4)]); }
  return v => { let k = 1; for (const [x, y, H, on] of L) { const d = Math.hypot((v.x - x) / (0.42 * H + 0.5 * v.r), (v.y - v.z - y) / (0.66 * H + 0.5 * v.r)); if (d < 1) k = Math.min(k, 1 - on * ss((1 - d) / 0.45)); } return k; };
};
function plumeThings(S, o, R, B, A, out, sx, sy, u, top, bottom) {
  const bins = new Map(), left = clearing(S, R, top, bottom);
  for (const q of B.puffs) {
    const v = puffAt(q, R, B); if (!v || (v.a *= left(v)) < 0.02) continue; if (v.y - v.z < top - v.r * 2 && v.y < top - 6) continue; if (v.y - v.z > bottom + v.r) continue;
    const k = v.y > o.y - 1.5 ? 1e9 : Math.floor(v.y / BIN); if (!bins.has(k)) bins.set(k, []); bins.get(k).push([q, v]);
  }
  for (const [k, L] of bins) out.push({ y: k === 1e9 ? o.y + 0.02 : (k + 1) * BIN - 0.5, real: g => {
    for (const [q, v] of L) {
      const s = A.s[v.wisp ? 'w' + (q.id % 3) : 'p' + (q.id % 6)]; if (!s) continue; const [x1, y1, k1] = seen(v.x, v.y, v.z), r = v.r * (v.wisp ? 1.7 : 1.28) * u * k1, X = sx(x1), Yy = sy(y1);
      g.globalAlpha = v.a * (v.y > o.y - 1.5 ? 0.72 : 0.94);
      if (q.id % 4 === 1) { g.save(); g.translate(X, Yy); g.scale(-1, 1); g.drawImage(s.im, -r * 0.86, -r, 2 * r, 2 * r); g.restore(); } else g.drawImage(s.im, X - r, Yy - r, 2 * r, 2 * r);
    }
    g.globalAlpha = 1;
  } });
  if (B.puffs.length) out.push({ y: o.y - 2, real: g => keep(() => {
    g.fillStyle = '#fffdf6';
    for (const q of B.puffs) {
      if (q.m < 0.35 || q.id % 2) continue; const life = 0.7 + 0.8 * q.h2, e = R.t - q.t; if (e > life) continue;
      const go = 1 - Math.exp(-2.4 * e), H = (8 + 27 * q.p) * q.m, [x, y, k] = seen(q.x + q.out * (1 + (reachOf(q.p) + 3) * (0.3 + q.h1) * go), q.y + 2 * e, H * (0.2 + q.h3) * 2.2 * e * (1 - e / life)), r = (0.12 + 0.2 * q.h2) * u * k;
      g.globalAlpha = (1 - e / life) * (0.6 + 0.4 * Math.sin(q.id + R.t * 20)); g.fillRect(sx(x) - r, sy(y) - r, 2 * r, 2 * r);
    }
    g.globalAlpha = 1;
  }, null, []) });
}
function burstThings(S, o, R, B, A, out, sx, sy, u) {
  for (const b of B.bursts) for (const front of [0, 1]) out.push({ y: (front ? Math.max(b.y, b.clip ? o.y : b.y) + 6 : b.y - 5), real: g => {
    const e = R.t - b.t, n = Math.round(b.clip ? 34 : 14 + 22 * b.k);
    for (let i = front; i < n; i += 2) {
      const h = hash(b.t * 3 + i * 3.1), h2 = hash(b.t * 5 + i * 7.7), h3 = hash(i * 1.9 + b.y), life = 0.8 + 1.1 * h3 * b.k; if (e > life) continue;
      const w = front ? (h * 0.9 + 0.05) * Math.PI : (h + 1) * Math.PI * 1.02, go = 1 - Math.exp(-3.4 * e), d = (front && !b.clip ? 4 : 0) + 17 * b.k * (0.35 + 0.65 * h2) * go, z = b.clip ? Math.max(0, (20 * h2 + 3) - 60 * e * e) : (b.low ? 6 : 15) * b.k * h3 * (1 - Math.exp(-5 * e)) - 7 * b.k * ss((e - 0.35) / 0.9), r0 = (1.4 + 5.2 * b.k * (0.5 + 0.5 * h3) * go) * u;
      const x = lerp(b.x, o.x, b.clip ? 0.8 : 0.25) + Math.cos(w) * d * 1.15, y = lerp(b.y, o.y, b.clip ? 0.85 : 0.35) + Math.sin(w) * d * 0.55 + (front ? 5 : -2);
      g.globalAlpha = Math.min(1, e / 0.04) * (1 - ss(e / life)) * 0.95; const s = A.s['p' + (i % 6)], [x1, y1, k] = seen(x, y, Math.max(0, z)), r = r0 * k; if (s) g.drawImage(s.im, sx(x1) - r, sy(y1) - r, 2 * r, 2 * r);
    }
    g.globalAlpha = 1;
  } });
}

const LUMPS = 15;
const cutOut = (im, w, h, x, y, blobs) => {
  const c = canvas(Math.ceil(w), Math.ceil(h)), g = c.getContext('2d');
  keep(() => { for (const [bx, by, r] of blobs) { const q = g.createRadialGradient(bx, by, 0, bx, by, r); q.addColorStop(0, '#000'); q.addColorStop(0.6, 'rgba(0,0,0,.92)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(bx - r, by - r, 2 * r, 2 * r); } }, null, []);
  g.globalCompositeOperation = 'source-in'; g.drawImage(im, -x, -y); return c;
};
function loadOf(s, v) {
  return blind() ? null : once('load' + v, () => {
    const im = s.im, W = im.width, d = W / s.w, foot = -s.y * d, L = [];
    for (let j = 0; j < LUMPS; j++) {
      const q = (j + 0.5) / LUMPS, down = q ** 0.72, across = 0.5 + ((j % 3) - 1) * 0.27 * down + 0.08 * (hash(j * 3.1 + v) - 0.5), r = W * (0.2 + 0.13 * down), R0 = r * 1.5, cx = W * across, cy = r * 0.4 + (foot - r * 0.7) * down;
      const b = [[R0, R0, r]]; for (let i = 0; i < 5; i++) { const a = i * 1.257 + 6 * hash(j + v * 7), k = 0.45 + 0.3 * hash(i * 3.7 + j * 1.3); b.push([R0 + Math.cos(a) * r * 0.7, R0 + Math.sin(a) * r * 0.7, r * k]); }
      L.push({ im: cutOut(im, 2 * R0, 2 * R0, cx - R0, cy - R0, b), x: (cx - R0) / d + s.x, y: (cy - R0) / d + s.y, w: 2 * R0 / d, q, side: across - 0.5 });
    }
    const top = foot - 0.62 * W, x0 = -W * 0.16, w = W * 1.32, h = im.height - top, b = [], c = canvas(Math.ceil(w), Math.ceil(h)), g = c.getContext('2d');
    for (let i = 0; i < 9; i++) { const a = (i + 0.5) / 9; b.push([W * (0.08 + 0.84 * a), h * (0.76 - 0.1 * Math.sin(Math.PI * a)), W * (0.15 + 0.05 * hash(i * 2.3 + v))], [W * a, h * 0.97, W * 0.2]); }
    g.drawImage(cutOut(im, W, h, 0, top, b), -x0, 0);
    for (const [a, z, r, j, turn] of [[0.27, 0.2, 0.25, 6, 0.1], [0.74, 0.19, 0.25, 8, -0.15], [0.5, 0.21, 0.31, 7, 0.1], [0.1, 0.08, 0.23, 12, -0.2], [0.9, 0.07, 0.24, 11, 0.2], [0.34, 0.07, 0.3, 9, 0.2], [0.68, 0.05, 0.32, 14, 0.1], [-0.03, -0.03, 0.13, 3, 0.2], [1.02, -0.04, 0.14, 4, -0.2]]) {
      const q = r * W * (0.9 + 0.3 * hash(j + v * 3 + a)); g.save(); g.translate(W * a - x0, foot - top - z * W); g.scale(1, 0.7); g.rotate(turn + 0.3 * (hash(a * 9 + v) - 0.5)); g.drawImage(L[j].im, -q, -q, 2 * q, 2 * q); g.restore();
    }
    return { lumps: L, heap: { im: c, x: x0 / d + s.x, y: top / d + s.y, w: w / d, h: h / d } };
  });
}
const still = (s, load, gone) => { const im = s.im, c = once('still', () => canvas(16, 16)); if (c.width < im.width) c.width = im.width; if (c.height < im.height) c.height = im.height; const g = c.getContext('2d'), d = im.width / s.w; g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'destination-out'; for (const [l, a] of gone) { g.globalAlpha = a; g.drawImage(l.im, (l.x - s.x) * d, (l.y - s.y) * d); } return c; };
function ghostThing(S, o, R, B, A, i, G, sx, sy, u, live) {
  const [x, y, H, where, v, k] = G, at = S.world.gold[i], e = at == null ? -1 : R.t - at, white_ = A.s['g' + v], gold = A.s['h' + v]; if (!white_ || !gold) return null;
  return { y, real: g => {
    const z = highAt(x, y), t = R.now;
    g.save(); stood(g, x, y + z, z, H, u, sx, sy);
    if (e < 0) {
      const d = Math.abs(o.x - x) + Math.abs(o.y - y) * 0.6; if (live && d < 16 && !B.near.has(i)) B.near.set(i, R.t); const n = B.near.get(i), q = n == null ? 9 : R.t - n; if (q < 1.2) g.transform(1, 0, 0.022 * Math.sin(q * 24) * Math.exp(-q * 3), 1, 0, 0);
      spr(g, white_, u, k); g.restore(); return;
    }
    const spring = 1 + 0.10 * Math.exp(-e * 4.2) * Math.cos(e * 15) * ss(e / 0.1) - 0.12 * (1 - ss(e / 0.22)), sway = (live ? 0.012 * Math.sin(t * 1.4 + x * 0.3 + y * 0.05) : 0) + 0.09 * Math.sin(e * 17) * Math.exp(-e * 2.8);
    if (e < 1.5) { g.globalCompositeOperation = 'soft-light'; g.globalAlpha = 0.75 * ss(e / 0.12) * (1 - ss((e - 0.25) / 1.25)); const r = H * 0.95; keep(() => g.drawImage(glow(), -r * u, (-H * 0.5 - r) * u, 2 * r * u, 2 * r * u), null, []); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
    g.save(); g.transform(1, 0, sway, spring, 0, 0); g.globalAlpha = ss(e / 0.08 + 0.4); spr(g, gold, u, k); g.restore();
    const load = loadOf(white_, v);
    if (load) {
      spr(g, load.heap, u, k);
      if (e < 0.9) {
        const K = k * u, gone = [], falling = [];
        for (const l of load.lumps) { const f = e - 0.02 - 0.3 * l.q; if (f <= 0) continue; gone.push([l, ss(f / 0.05)]); if (f < 0.42) falling.push([l, f]); }
        if (e < 0.5) { g.globalAlpha = 1 - ss((e - 0.3) / 0.2); const c = still(white_, load, gone), im = white_.im; g.drawImage(c, 0, 0, im.width, im.height, white_.x * K, white_.y * K, white_.w * K, white_.h * K); }
        for (const [l, f] of falling) { const fall = 78 * f * f, z = -(l.y + l.w * 0.6) * k - fall, al = (1 - ss((f - 0.08) / 0.34)) * ss((z + 3) / 5); if (al < 0.02) continue; const w = l.w * K * (1 + 0.5 * f); g.save(); g.globalAlpha = al; g.translate((l.x + l.w / 2 + l.side * 22 * f) * K, (l.y + l.w / 2) * K + fall * u); g.rotate(l.side * 2.4 * f); g.drawImage(l.im, -w / 2, -w / 2, w, w); g.restore(); }
        g.globalAlpha = 1;
      }
    }
    if (e < 2.1) {
      const big = H / 30, n = where === 'old' ? 40 : 24;
      for (let j = 0; j < n; j++) {
        const h1 = hash(i * 5.3 + j * 3.7), h2 = hash(i * 2.9 + j * 6.1), h3 = hash(i * 7.7 + j * 4.9), z0 = H * (0.95 - 0.85 * h2), t0 = 0.02 + 0.36 * h2, f = e - t0; if (f < 0) continue;
        const land = Math.sqrt(z0 / 62), z = Math.max(0, z0 - 62 * f * f), on = Math.max(0, f - land), go = 1 - Math.exp(-3 * on), life = land + 0.6 + 0.8 * h3; if (f > life) continue; const sd = (h1 - 0.5) * 2, r = (1.6 + 2.2 * h3 + 1.6 * Math.min(1, f * 4) + 3.6 * go) * big * u;
        const px = (sd * (1.5 + 5.5 * h2) + sd * 11 * go) * big + 2 * f, py = -z + (h3 - 0.3) * 7 * go * big; g.globalAlpha = Math.min(1, f / 0.05) * (1 - ss((f - land * 0.6) / (life - land * 0.6))) * 0.94; const s = A.s['p' + (j % 6)]; if (s) g.drawImage(s.im, px * u - r, py * u - r, 2 * r, 2 * r);
      }
      g.globalAlpha = 1;
      keep(() => { g.lineCap = 'round'; g.lineWidth = Math.max(0.8, 0.22 * u); for (let c = 0; c < 4; c++) { g.strokeStyle = GOLDS[c + 1]; g.beginPath(); for (let j = c; j < (where === 'old' ? 260 : 116); j += 4) { const h1 = hash(i * 3.3 + j * 2.7), h2 = hash(i * 6.1 + j * 5.3), h3 = hash(j * 1.7 + i), life = 0.9 + 1.2 * h3, f = e - 0.1 * h3; if (f < 0 || f > life) continue; const w0 = h1 * TAU, d = (5 + 17 * h3) * big * (1 - Math.exp(-2.6 * f)), px = Math.cos(w0) * d + 5 * f * f, py = -H * (0.25 + 0.6 * h2) + Math.sin(w0) * d * 0.7 + 7.5 * f * f, a = w0 + f * 9 * (h2 - 0.5), l = 0.62 * (1 - 0.4 * f / life); g.moveTo((px - Math.cos(a) * l) * u, (py - Math.sin(a) * l) * u); g.lineTo((px + Math.cos(a) * l) * u, (py + Math.sin(a) * l) * u); } g.stroke(); } }, null, []);
    }
    g.restore();
  } };
}

export const SIT = [[44, 322, -1, 98, 1], [56, 328, 1, 92, 1], [54, 850, 1, 92], [58, 1408, 1, 104, 1], [42, 1428, -1, 96], [38, 1272, 0, 0], [20, 1700, -1, 80], [40, 1996, -1, 94]];
const WOOD = [
  ['00000000000000024999549962000', '00000010000000000000000000000'],
  ['00000001000129999999741258999', '00000000001000000000000000000'],
  ['00000000000000002799999999999', '00000005328988999999999999999'],
  ['00010010010000000000000000011', '00000000000030378887770000000'],
  ['00010001000000000000000000000', '00000000006777698800000000000'],
  ['00001100000000000000000000000', '00000000001124111100000000000'],
  ['55434467331000000000000000000', '55654566777766652001110000012'],
  ['00000000000000000000000000000', '00002999999999999999999999999'],
];
const inShade = (h, i, e) => { const w = WOOD[i][h.side], q = Math.max(0, Math.min(w.length - 1, e * 10)), k = Math.floor(q); return (+w[k] + (+w[Math.min(w.length - 1, k + 1)] - w[k]) * (q - k)) / 9; };
const BOLD = [4, 6], JUMPY = [1, 7];
const outToday = r => { if (!r) return SIT.map(() => null); const away = r.mix([0, 1, 2, 3, 4, 6, 7]).slice(0, 2 + Math.floor(2 * r())); return SIT.map((q, i) => ({ away: away.includes(i), bold: BOLD.includes(i), near: r.near(BOLD.includes(i) ? -22 : JUMPY.includes(i) ? 26 : 0, 6) })); };
const PRICK = 40;
const comesBy = (S, R, y) => { const L = S.gates, on = v => { const k = L.findIndex(q => q.y > v), a = L[k - 1] || { x: 50, y: 0 }, b = L[k < 0 ? L.length - 1 : k]; return b.y > a.y ? a.x + (b.x - a.x) * Math.min(1, (v - a.y) / (b.y - a.y)) : b.x; }; return on(y) + 0.5 * (R.x - on(R.y)); };
export function hareSee(S, R, B) {
  const out = B.out ||= outToday(draws(S, 'hares')); if (!S.started) return; const landed = S.world.landed, falls = y => S.air > 0 && S.air < 0.6 && y - R.y < 60;
  for (const [i, [x, y, dir, at, only]] of SIT.entries()) {
    const h = B.hares[i], q = out[i], near = at + (q ? q.near : 0); if (h.go != null || (q && q.away) || y < R.y - 30 || y > R.y + 200) continue;
    if (!dir) { if (landed || (falls(y) && Math.abs(R.x - x) < 16)) {
        if (S.world.leap === 'sink') { h.tall = R.t + 0.2; h.go = R.t + 2.2; } else { h.up = R.t; h.go = R.t + 0.12; h.side = R.x > x ? 1 : 0; } } }
    else if (y - R.y < near + PRICK && h.up == null) { h.up = R.t; const by = comesBy(S, R, y) - x; h.shy = Math.abs(by) < 26; if (!only && h.shy && by * dir > 0) h.side = 1 - h.side; if (q && q.bold && h.side && !h.shy) h.tall = R.t; }
    else if (y - R.y < (h.shy ? Math.max(near, at) : near) && R.y < y + 20) h.go = R.t + (h.tall != null ? 0.32 : 0);
    if (h.go != null) snd(() => play('mist', { gain: 0.35, rate: 2.2, delay: h.go - R.t }));
  }
}
const runsAt = (h, t, at, i, sx, sy, u) => { const P = harePose(h, t, i); return near(at[0] + P.x, at[1] + P.y, sx, sy, u); };
const hares = (B, t, top, bottom, f) => { for (const [i, [x, y]] of SIT.entries()) if (y > top - 40 && y < bottom + 40 && !(B.out && B.out[i] && B.out[i].away)) f(B.hares[i], [x, y], i); };

export function things(S, o, u, sx, sy, top, bottom) {
  const R = runOf(S, o), A = openPictures(PICS), out = [], B = see(S, R), live = !o.calm, t = R.now;
  if (live && !blind()) { const v = [0, 1, 2, 3, 4, 5, 6, 7].find(v => !made['load' + v] && A.s['g' + v]); if (v != null) loadOf(A.s['g' + v], v); }
  for (let i = 0; i < Y.trees.length; i++) {
    const [x, y, v, k] = Y.trees[i]; if (y < top - 3 || y > bottom + 40) continue; const s = A.s[v]; if (!s) continue;
    const z = highAt(x, y), q = sized(s, k), w = opening(R.windows || (R.windows = new Map()), i, hidesHer(q, x, y + z, z, null, S, o), R.dt); out.push({ y, real: h => through(h, sx(o.x), sy(o.y - 3), 9 * u, 0.6 * w, g => { if (live) { const X = sx(x), Yy = sy(y); g.translate(X, Yy); g.transform(1, 0, (v[0] === 'l' ? 0.014 : 0.006) * Math.sin(t * 1.3 + x * 0.3 + y * 0.05), 1, 0, 0); g.translate(-X, -Yy); } standUp(g, q, x, y + z, u, sx, sy, z, null, 4); }) });
  }
  for (let i = 0; i < Y.ghosts.length; i++) { const G = Y.ghosts[i]; if (G[1] < top - 6 || G[1] > bottom + G[2] + 8) continue; const v = ghostThing(S, o, R, B, A, i, G, sx, sy, u, live); if (v) out.push(v); }
  for (const [i, t0] of B.tips) { const e = R.t - t0; if (e > 1.3) continue; const [x, y] = Y.tips[i], [ax, ay] = near(x, y, sx, sy, u); out.push({ y: y + 1, real: g => keep(() => { g.lineCap = 'round'; g.lineWidth = Math.max(0.8, 0.24 * u); for (let c = 0; c < 3; c++) { g.strokeStyle = GOLDS[c + 1]; g.beginPath(); for (let j = c; j < 40; j += 3) { const h1 = hash(i * 3.3 + j * 2.7), h2 = hash(i + j * 5.3), d = (2 + 8 * h2) * (1 - Math.exp(-3 * e)), a = h1 * TAU, px = x + Math.cos(a) * d, py = y - 2 + Math.sin(a) * d * 0.6 - 7 * h2 * e * (1.3 - e), l = 0.6 * (1 - e / 1.3); g.moveTo(ax(px - Math.cos(a + e * 6) * l), ay(py - Math.sin(a + e * 6) * l)); g.lineTo(ax(px + Math.cos(a + e * 6) * l), ay(py + Math.sin(a + e * 6) * l)); } g.stroke(); } }, null, []) }); }
  plumeThings(S, o, R, B, A, out, sx, sy, u, top, bottom);
  burstThings(S, o, R, B, A, out, sx, sy, u);
  hares(B, R.t, top, bottom, (h, at, i) => { const P = harePose(h, R.t, i); if (P.e < RUNS_FOR + 0.7) out.push({ y: at[1] + P.y, real: g => keep(() => hareThing(g, A.s.hares, A.s.p1, h, R.t, at, ...runsAt(h, R.t, at, i, sx, sy, u), i, inShade(h, i, P.e)), null, []) }); });
  return out;
}

export function air(g, S, o, u, sx, sy, top, bottom, under = false) {
  if (under) return;
  const R = runOf(S, o), A = openPictures(PICS), t = R.now;
  SPRAY.amount = 1;
  keep(() => {
    g.save();
    if (Y.lip > top - 30 && Y.lip < bottom + 20) for (let i = 0; i < 22; i++) { const h = hash(i * 3.3), h2 = hash(i * 7.1), q = ((t * (0.22 + 0.16 * h2) + h) % 1 + 1) % 1, [x, y, k] = seenAt(-14 + 128 * hash(i * 1.9) + 20 * q, Y.lip - 7 + 17 * q * q + 2 * Math.sin(i) + TOP, TOP), r = (2 + 6 * q) * u * k, s = A.s['w' + (i % 3)]; if (!s) continue; g.globalAlpha = 0.7 * Math.sin(Math.PI * q); g.drawImage(s.im, sx(x) - r * 1.5, sy(y) - r, 3 * r, 2 * r); }
    if (top < 330) { const im = shade(); for (let i = 0; i < 4; i++) { const x = -40 + 60 * i + ((t * 3.2) % 60), y = 20 + 74 * hash(i * 5.5) + 40 * i, r = 46; g.globalAlpha = 0.26 * (1 - ss((y - 120) / 160)); g.drawImage(im, sx(x - r), sy(y - r * 0.7), 2 * r * u, 1.4 * r * u); } }
    g.fillStyle = '#fffdf2';
    for (let cy = Math.floor(top / 40); cy * 40 < bottom; cy++) for (let j = 0; j < 13; j++) {
      const id = cy * 17.7 + j * 3.3, h = hash(id), h2 = hash(id * 1.7 + 2), h3 = hash(id * 2.3 + 7), x = -10 + 120 * h + 5 * Math.sin(t * 0.5 + id), y = cy * 40 + ((h2 * 40 + t * (2.4 + 3 * h3)) % 40), tw = Math.sin(t * (2.6 + 3 * h3) + id * 5); if (tw < 0.45 || cy * 40 < 190) continue;
      const r = (0.08 + 0.26 * (tw - 0.45)) * u; g.globalAlpha = (tw - 0.45) * 1.7; g.fillRect(sx(x) - r * 2.1, sy(y) - r * 0.26, r * 4.2, r * 0.52); g.fillRect(sx(x) - r * 0.26, sy(y) - r * 2.1, r * 0.52, r * 4.2);
    }
    const B = R.b, c = B && B.bursts.find(b => b.clip && R.t - b.t < 0.7);
    if (c) { const e = R.t - c.t, r = 52 * u, [x1, y1] = seen(o.x, o.y), X = sx(x1), Yy = sy(y1); g.globalAlpha = 0.8 * ss(e / 0.06) * (1 - ss((e - 0.1) / 0.6)); g.drawImage(white(), X - r, Yy - r, 2 * r, 2 * r); }
    g.restore();
  }, null, []);
}
