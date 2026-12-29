import { keep } from './slalompalette.js';
import { snowGlints } from './slalomglints.js';
import { play } from '../core/sfx.js';
import { lean, LOOK as VIEW } from './slalomdepth.js';
import { allAt, seenAt, standUp } from './slalomrise.js';
import { openPictures } from './slalompictures.js';
import { bell } from './slalomsong.js';
import { draws } from './slalomluck.js';
import { PICS, LAY as G } from './slalomgladelay.js';
import { DEER, cameDown, herdSees, deerPose, hooves, deerGround, deerThings, herdFor } from './slalomdeer.js';
import { BIRCHES, OF, TRUNK, HEAP, axisAt, midAt, backAt, heapAt, bankAt } from './slalomglade.js';
import { lastRig } from './slalombody.js';
import { SKIER } from './slalomskier.js';
import { LIFE } from './slalomlife.js';
import { resting, restPics } from './slalomrest.js';
import { drawRace, isRace, raceSeen, raceTracks, raceY, whoRaces } from './slalomgranrace.js';
export const passers = whoRaces;
import { WAVE, birches, freedAt, wood } from './slalomwood.js';
import { TALL as TIMES, birchOf, bowAt, drawBirch, drawDrift, drawShade, lumpsBreak, posed, rodSpot } from './slalombirch.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const drawSpr = (g, s, u, k) => s && g.drawImage(s.im, s.x * k * u, s.y * k * u, s.w * k * u, s.h * k * u);
const snd = f => { try { f(); } catch {  } };
const LEAVES = [1292, 1334];
const GOLD = ['#c98a1c', '#eab02a', '#fbd24a', '#ffe88c'], SHADE = '#8d8fc2', SUN = G.sun || [2.1, 0.55];

const MADE = new Map(), once = (key, f) => { let v = MADE.get(key); if (!v) MADE.set(key, v = f()); return v; };
resting(() => restPics(MADE));
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const soft = name => (typeof document === 'undefined' ? null : once(name, () => keep(() => {
  const c = canvas(64, 64), q = c.getContext('2d'), [r, g, b] = { snow: [255, 250, 244], shade: [150, 156, 212], gold: [255, 214, 120] }[name], f = q.createRadialGradient(32, 32, 0, 32, 32, 32);
  f.addColorStop(0, `rgba(${r},${g},${b},.95)`); f.addColorStop(0.5, `rgba(${r},${g},${b},.5)`); f.addColorStop(1, `rgba(${r},${g},${b},0)`); q.fillStyle = f; q.fillRect(0, 0, 64, 64); return c;
}, null, [])));
const shade = s => s && once(s.im, () => keep(() => { const c = canvas(s.im.width, s.im.height), q = c.getContext('2d'); q.drawImage(s.im, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = SHADE; q.fillRect(0, 0, c.width, c.height); return c; }, null, []));

const LOOK = b => ({ dir: b.x1 > b.x0 ? 1 : -1, big: b.d > 18 }), LOOKS = BIRCHES.map(LOOK), look = b => LOOKS[b.i] || (LOOKS[b.i] = LOOK(b));
const treeOf = (R, b, e, shake, live) => { const M = R.trees ||= new Map(), k = R.n + ' ' + R.now; let v = M.get(b); if (!v || v.k !== k) M.set(b, v = { k, T: posed(birchOf(b), e, live ? R.now : 0, live ? shake : 0) }); return v.T; };
const shaken = (R, b) => { const e = R.under && R.under[b.i] != null ? R.t - R.under[b.i] : 9; return e < 1.6 ? Math.exp(-3 * e) * Math.sin(e * 22) : 0; };
const rootY = b => b.y0 - b.z0;

const fallTime = q => { let t = (q.z + q.up / 3) / q.vf; for (let i = 0; i < 3; i++) t = (q.z + q.up / 3 * (1 - Math.exp(-3 * t))) / q.vf; return t; };
const leaf = q => { q.T = fallTime(q); return q; };
const CARPET = [G.ride.y1 + 60, G.home[0][2] - 10];
const COUNT = { big: 64, old: 130, door: 54, twig: 16, rim: 16, arch: 150 };
const leavesOf = b => once('l' + b.i, () => {
  const l = look(b), o = [], n = b.wood ? WAVE.leaves : COUNT[b.k], end = b.k === 'arch' || !!b.wood;
  for (let j = 0; j < n; j++) {
    const h = q => hash(b.i * 91 + j * 7.3 + q * 31.7), s = 0.35 + 0.65 * h(1), wake = h(2) < 0.45, late = (wake ? 0.04 * h(11) : 0.05 * h(11) + 0.42 * h(12) ** 1.7), p = rodSpot(b, late, s), big = l.big ? 1 : 0.6, vf = (b.wood ? 4.5 : 7) + 6 * h(3), up = (end ? 20 + 50 * h(4) : 6 + 26 * h(4)) * big;
    const q = { x: p[0] + 3 * (h(13) - 0.5) * big, y: p[1], z: Math.max(1, p[2] - 3 * big * h(14)), vx: end ? l.dir * (4 + 44 * h(5)) : (h(5) - 0.5) * 46 * big - l.dir * 16 * big, vy: end ? (h(6) - 0.6) * 60 : wake ? 30 + 34 * h(6) : (h(6) - 0.35) * 26, up, vf, wind: 1.5 + 3 * h(7), w: h(8) * 6.28, c: Math.floor(h(9) * 3.99), r: 0.5 + 0.36 * h(10), late, drag: wake ? 0.9 : 2.2 };
    o.push(leaf(q));
  }
  return o;
});
const falling = (b, W) => (b.k === 'arch' ? leavesOf(b).slice(0, Math.round(COUNT.arch * (0.2 + 0.8 * W.n / OF))) : leavesOf(b));
function leafAt(q, e) {
  const t = Math.min(e, q.T), d = (1 - Math.exp(-q.drag * t)) / q.drag, sway = Math.sin(t * 3.4 + q.w) * 1.1 * Math.min(1, t);
  return [q.x + q.vx * d + q.wind * t + sway, q.y + q.vy * d + 0.4 * sway, e >= q.T ? 0 : Math.max(0, q.z + q.up / 3 * (1 - Math.exp(-3 * t)) - q.vf * t), e >= q.T ? q.w : t * (5 + 3 * Math.sin(q.w)) + q.w];
}
function drawLeaves(g, L, sx, sy, u) {
  for (let c = 0; c < 4; c++) {
    g.fillStyle = GOLD[c]; g.beginPath();
    for (const [x, y, a, r, k, flat] of L) { if (k !== c) continue; const X = sx(x), Y = sy(y), q = r * u, w = q * (flat ? 0.62 : 0.2 + 0.55 * Math.abs(Math.cos(a * 1.3))), ca = Math.cos(a), sa = Math.sin(a); g.moveTo(X + ca * q, Y + sa * q); g.quadraticCurveTo(X - sa * w * 1.3, Y + ca * w * 1.3, X - ca * q, Y - sa * q); g.quadraticCurveTo(X + sa * w * 1.3, Y - ca * w * 1.3, X + ca * q, Y + sa * q); }
    g.fill();
  }
}

const RUNS = new WeakMap();
function runOf(S, o) {
  const t = (S.time || 0) + (o.stop ? o.stop.t : 0); let R = RUNS.get(S);
  if (!R || t < R.t - 0.05) RUNS.set(S, R = { t, dt: 0, n: 0, path: [], seen: S.world.ev.length, bits: [], thrown: [], shown: -1, gold: 0, deer: Object.assign([], { D: herdFor(draws(S, 'deer')) }), down: null });
  if (t !== R.t) { R.dt = Math.min(0.05, Math.max(0, t - R.t)); R.t = t; R.n++; }
  R.x = o.x; R.y = o.y; R.now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0;
  return see(S, R);
}
const bit = (R, b, t) => R.bits.push({ ...b, at: t });
const puffs = (R, t, n, f, over = 0.05) => { for (let j = 0; j < n; j++) bit(R, f(Math.random(), Math.random(), j), t + over * Math.random()); };
const grains = (R, t, n, f) => puffs(R, t, n, (h, h2, j) => ({ ...f(h, h2, j), dot: true, r: 0.1 + 0.16 * Math.random(), life: 0.55 + 0.4 * h2, drag: 0.7, g: 60 }));
function bitAt(b, t) { const e = t - b.at, dr = b.drag ?? 1.6, q = (1 - Math.exp(-dr * e)) / dr, gr = b.g ?? 16; return [b.x + b.vx * q, b.y + b.vy * q, Math.max(0, b.z + b.vz * e - 0.5 * gr * e * e), e / b.life]; }
function thrownOff(R, t, q, much = 1) {
  const l = look(q), m = l.big ? 1 : 0.5;
  puffs(R, t, Math.round((l.big ? 40 : 10) * much), (h, h2) => { const p = bowAt(q, 0.14 + 0.72 * h); return { x: p[0], up: q.z0, y: p[1] - q.z0, z: p[2], vx: (-l.dir * (8 + 34 * h2) + (Math.random() - 0.5) * 24) * m, vy: (Math.random() - 0.4) * 26 * m, vz: (10 + 40 * h2 * h) * m, r: (0.6 + 1.5 * h2 * h2) * (l.big ? 1 : 0.6), life: 0.45 + 0.6 * h2, g: 52 }; }, 0.09);
  for (const o of lumpsBreak(q)) { puffs(R, t + o.at, l.big ? 4 : 2, (h, h2) => ({ x: o.x + (h - 0.5) * 1.6 * m, up: q.z0, y: o.y - q.z0, z: o.z, vx: o.vx * 0.6 + (h - 0.5) * 12 * m, vy: (h2 - 0.4) * 8 * m, vz: o.vz * 0.5, r: (0.7 + 1.1 * h2) * m, life: 0.5 + 0.45 * h, drag: 1.2, g: 26 }), 0.06); grains(R, t + o.at, l.big ? 5 : 2, (h, h2) => ({ x: o.x + (h - 0.5) * 2 * m, up: q.z0, y: o.y - q.z0, z: o.z, vx: o.vx + (h - 0.5) * 22 * m, vy: 10 * (h2 - 0.4), vz: o.vz + 8 * h2 })); }
  puffs(R, t, Math.round((l.big ? 20 : 7) * much), (h, h2, j) => { const g = 6.283 * h, d = (0.8 + 3.2 * h2) * m; return { low: j % 3 > 0, x: q.x1 + Math.cos(g) * d, up: q.z1, y: q.y1 - q.z1 + 0.6 * Math.sin(g) * d, z: 0.4 + 1.6 * Math.random() * m, vx: Math.cos(g) * (12 + 18 * h2) * m, vy: (Math.sin(g) * 12 + 14) * m, vz: (12 + 26 * h2) * m, r: (0.7 + 1.3 * h2) * (l.big ? 1 : 0.6), life: 0.45 + 0.5 * h2, g: 48 }; }, 0.10);
  grains(R, t, Math.round((l.big ? 34 : 10) * much), (h, h2) => { const g = 6.283 * h; return { x: q.x1 + Math.cos(g) * 2.4 * m, up: q.z1, y: q.y1 - q.z1 + Math.sin(g) * 1.4 * m, z: 0.5, vx: Math.cos(g) * (10 + 30 * h2) * m, vy: (Math.sin(g) * 16 + 12) * m, vz: (18 + 34 * h2) * m }; });
}
function see(S, R) {
  if (R.shown === R.n) return R; R.shown = R.n;
  const W = S.world, E = W.ev, P = R.path, t = R.t;
  if (!P.length || t > P[P.length - 1][2]) { P.push([R.x, R.y - W.up, t]); if (P.length > 200) P.shift(); }
  if (R.seen > E.length) R.seen = 0;
  if (W.on && R.dt > 0) puffs(R, t, 1, (h, h2) => ({ low: true, x: R.x + (h - 0.5) * 3, up: W.up, y: R.y - W.up - 2, z: 0, vx: (h - 0.5) * 40, vy: -8 * h2, vz: 3 + 9 * h2, r: 0.4 + 0.8 * h, life: 0.35 + 0.35 * h, g: 30 }));
  if (R.dt > 0 && !(S.air > 0) && !(S.down > 0) && !S.ended && S.y > CARPET[0] && S.y < CARPET[1]) {
    const hard = clamp((Math.abs(S.vx) - 9) / 34, 0, 1), sd = -Math.sign(S.vx) || 1; R.owe = (R.owe || 0) + hard * 170 * R.dt;
    for (; R.owe >= 1; R.owe--) { const h = Math.random(), h2 = Math.random(), h3 = Math.random(); R.thrown.push(leaf({ at: t, x: R.x - sd * (1.5 - 2 * h), y: R.y - 1 - 3 * h2, z: 0.3, vx: sd * (8 + 40 * h * hard), vy: S.speed * (0.25 + 0.5 * h2), up: 14 + 34 * h3 * hard, vf: 8 + 6 * h2, wind: 1.5, w: 6.28 * h, c: Math.floor(3.99 * h3), r: 0.5 + 0.36 * h2, drag: 2.4 })); }
    if (hard > 0.3 && t - (R.rustle || 0) > 0.22) { R.rustle = t; const k = hard; snd(() => play('needles', { gain: 0.18 + 0.25 * k, rate: 1.1 + 0.3 * Math.random() })); }
    if (R.thrown.length > 640) R.thrown.splice(0, R.thrown.length - 640);
  }
  wood(S, R, b => thrownOff(R, t, b, 0.5)); raceSeen(S, R);
  for (; R.seen < E.length; R.seen++) {
    const [at, k, a, b, d, e] = E[R.seen]; if (at > t) break; if (t - at > 1.5) continue;
    if (k === 'free') {
      const q = BIRCHES[a], l = LOOKS[a]; R.gold = Math.max(R.gold, l.big ? 1 : 0.3 + 0.08 * (b || 1)); R.freed = t;
      thrownOff(R, t, q);
      snd(() => {
        if (q.k === 'arch') { play('silk', { gain: 0.9, rate: 0.8, lp: 3000, delay: 0.05 * (a % 2) }); if (a % 2) { [0, 2, 4, 7].forEach((s, i) => bell(5 + s, { vel: 0.5, after: 0.08 * i })); } return; }
        if (!l.big) { play('silk', { gain: 0.55, rate: 1.35 + 0.05 * b, lp: 5200 }); play('twigs', { gain: 0.22, rate: 1.3 + 0.1 * Math.random() }); if (!bell(2 + b, { vel: 0.42 + 0.02 * b })) play('medal', { gain: 0.2, rate: 0.7 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21][Math.min(9, b)] / 12), lp: 4600 }); return; }
        const old = q.k === 'old'; play('silk', { gain: 1.25, rate: old ? 0.62 : 0.85, lp: old ? 2600 : 3800 }); play('twigs', { gain: 0.5, rate: old ? 0.8 : 1 }); play('snowfall', { gain: old ? 1.1 : 0.8, delay: 0.16, rate: old ? 0.75 : 1 });
        const s = old ? 1 : 3; if (bell(s, { vel: 0.62 })) { bell(s + 2, { vel: 0.5, after: 0.07 }); if (old || b === 2) bell(s + 4, { vel: 0.5, after: 0.15 }); } else { play('medal', { gain: 0.4, rate: old ? 0.5 : 0.63, lp: 4200 }); play('medal', { gain: 0.26, delay: 0.08, rate: old ? 0.75 : 0.94, lp: 4200 }); }
      });
    }
    else if (k === 'hers') { const q = BIRCHES[a], big = LOOKS[a].big; thrownOff(R, t, q, 0.8); snd(() => { play('silk', { gain: big ? 0.8 : 0.4, rate: big ? 0.85 : 1.35, lp: 3000 }); play('twigs', { gain: 0.25, rate: 1.1 }); if (big) play('snowfall', { gain: 0.5, delay: 0.16 }); }); }
    else if (k === 'scrape') { puffs(R, t, 14, (h, h2) => ({ x: a + (h - 0.5) * 4, y: b - 3 * h2, z: 2 + 5 * h, vx: (h - 0.5) * 40, vy: 16 + 30 * h2, vz: 10 * h2, r: 0.6 + 1.2 * h, life: 0.5 + 0.5 * h, g: 40 })); snd(() => { play('barkscrape', { gain: 0.8, rate: 1.15 }); play('trunk2', { gain: 0.35, rate: 1 }); play('snowfall', { gain: 0.5, delay: 0.1, rate: 1.3 }); }); }
    else if (k === 'under') { R.under = R.under || {}; R.under[a] = t; const q = BIRCHES[a]; puffs(R, t, 9, (h, h2) => { const p = bowAt(q, 0.3 + 0.5 * h); return { x: p[0], up: q.z0, y: p[1] - q.z0, z: p[2], vx: (h2 - 0.5) * 6, vy: 4, vz: 0, r: 0.5 + 0.9 * h2, life: 0.8, g: 30 }; }); snd(() => { play('snowfall', { gain: 0.4, rate: 1.4 }); play('twigs', { gain: 0.25, rate: 0.9 }); }); }
    else if (k === 'tap') snd(() => play('silk', { gain: 0.35, rate: 1.5, lp: 3000 }));
    else if (k === 'hop') { puffs(R, t, 22, (h, h2, j) => { const sd = j % 2 ? 1 : -1; return { low: true, x: R.x + sd * (0.8 + 2.4 * h), up: W.h0, y: R.y - W.h0 - 1 + 3 * h2, z: 0, vx: sd * (6 + 22 * h), vy: 4 + 22 * h2, vz: 4 + 12 * h2, r: 0.5 + 1.1 * h2, life: 0.45 + 0.45 * h, g: 34 }; }); grains(R, t, 16, (h, h2) => ({ low: true, x: R.x + (h - 0.5) * 5, up: W.h0, y: R.y - W.h0, z: 0, vx: (h - 0.5) * 50, vy: 10 + 24 * h2, vz: 10 + 18 * h2 })); snd(() => { play('silk', { gain: 1.1, rate: 0.85, lp: 3200 }); play('mist', { gain: 0.5, rate: 1.7 }); }); }
    else if (k === 'shed') { puffs(R, t, 14, (h, h2) => ({ low: true, x: R.x - a * 2 + (h - 0.5) * 4, up: W.up, y: R.y - W.up, z: 0, vx: -a * 30 * h, vy: 20 * h2, vz: 10 * h2, r: 0.6 + 1.2 * h, life: 0.4 + 0.4 * h, g: 34 })); snd(() => play('silk', { gain: 0.6, rate: 0.75, lp: 2000 })); }
    else if (k === 'on') { puffs(R, t, 24, (h, h2, j) => { const sd = j % 2 ? 1 : -1; return { low: true, x: R.x + sd * (0.6 + 1.8 * h2), up: W.up, y: R.y - W.up - 2 + 5 * Math.random(), z: 0, vx: sd * (14 + 34 * h), vy: S.speed * 0.5 + 16 * h2, vz: 4 + 10 * h2, r: 0.45 + 0.9 * h, life: 0.45 + 0.4 * h, g: 34 }; }); snd(() => { play('trunk1', { gain: 0.5, rate: 0.7, lp: 1100 }); play('twigs', { gain: 0.35, rate: 0.7, delay: 0.05 }); }); }
    else if (k === 'off') { puffs(R, t, 24, (h, h2) => ({ low: true, x: R.x + (h - 0.5) * 5, up: W.h0, y: R.y - W.h0 + 1 - 4 * h2, z: 0, vx: a * 36 * h + (h2 - 0.5) * 20, vy: 24 * h2, vz: 14 * h2, r: 0.9 + 1.7 * h, life: 0.6 + 0.6 * h, g: 40 })); R.let = [t, 0.6]; snd(() => { play('twigs', { gain: 0.6, rate: 0.9 }); play('snowfall', { gain: 0.8, delay: 0.3, rate: 1 }); }); }
    else if (k === 'throw') {
      R.let = [t, 1]; R.gold = 1.6;
      for (let j = 0; j < 190; j++) { const h = Math.random(), h2 = Math.random(), h3 = Math.random(), h4 = Math.random(), low = j % 5 > 0, sd = j % 2 ? 1 : -1; R.thrown.push(leaf({ low, at: t + 0.10 * h4, x: R.x + (low ? (h - 0.5) * 11 : sd * (3 + 3.5 * h)), y: R.y - 18 * h4, z: W.h0 + 2 - 3 * h3, vx: low ? (h - 0.5) * 44 : sd * (6 + 20 * h), vy: S.speed * (0.62 + 0.55 * h2), up: 24 + 80 * h3, vf: 9 + 7 * h2, wind: 2, w: 6.28 * Math.random(), c: Math.floor(3.99 * h2), r: 0.6 + 0.5 * h3, drag: 0.22 })); }
      puffs(R, t, 26, (h, h2) => ({ low: true, x: R.x + (h - 0.5) * 7, up: W.h0, y: R.y - W.h0 + 1 - 7 * h2, z: 0, vx: (h - 0.5) * 50, vy: S.speed * (0.25 + 0.3 * h2), vz: 10 + 22 * h2, r: 0.6 + 1.3 * h, life: 0.6 + 0.5 * h, g: 34 }));
      snd(() => { play('silk', { gain: 1.5, rate: 0.55, lp: 2200 }); play('trunk1', { gain: 0.7, rate: 1.5, lp: 1500 }); play('twigs', { gain: 0.8, rate: 0.75 }); play('mist', { gain: 0.8, delay: 0.2, rate: 1.3 }); [0, 2, 4, 5, 7].forEach((s, i) => bell(3 + s, { vel: 0.62 - 0.04 * i, after: 0.075 * i })); });
    }
    else if (k === 'heap') {
      for (let j = 0; j < 330; j++) {
        const h = Math.random(), h2 = Math.sqrt(Math.random()), h3 = Math.random(), h4 = Math.random(), h5 = Math.random(), g = 6.283 * h, X = HEAP.x + Math.cos(g) * 9.5 * h2, Y = HEAP.y + Math.sin(g) * 6.5 * h2, away = X - R.x - 0.1 * S.vx, late = clamp((Y - R.y - 1) / Math.max(30, S.speed), 0, 0.3);
        R.thrown.push(leaf({ low: j % 4 > 0, at: t + late + 0.07 * h4, x: X, y: Y, z: 3 * h4 * (1 - h2), vx: clamp(away * 4, -30, 30) + (h3 - 0.5) * 34, vy: S.speed * (0.15 + 0.75 * h3 * h3) + (h5 - 0.6) * 24, up: 18 + 96 * h4 * h4, vf: 10 + 8 * h5, wind: 2, w: 6.283 * h5, c: Math.floor(3.99 * h3), r: 0.6 + 0.55 * h5, drag: 0.8 }));
      }
      R.gold = 1.6; snd(() => { play('needles', { gain: 1.1, rate: 0.8 }); play('swish', { gain: 0.9, rate: 0.8 }); play('snowfall', { gain: 0.8, delay: 0.12, rate: 1.2 }); [0, 2, 4, 7].forEach((q, i) => bell(5 + q, { vel: 0.55 - 0.05 * i, after: 0.06 * i })); });
    }
    else if (k === 'land') {
      if (!inLeaves(a, b)) {
        R.burst = [t, a, b];
        puffs(R, t, 44, (h, h2, j) => { const g = 6.283 * h, q = 16 + 40 * h2, d = 2 + 3.5 * h2; return { low: j % 4 > 0, x: a + Math.cos(g) * d, y: b + Math.sin(g) * d * 0.7, z: 0.3, vx: Math.cos(g) * q, vy: Math.sin(g) * q * 0.7 + 26, vz: 14 * h2, r: 0.8 + 1.9 * h2, life: 0.6 + 0.5 * h, drag: 2.6 }; });
        grains(R, t, 40, (h, h2) => { const g = 6.283 * h; return { x: a + Math.cos(g) * 3, y: b + Math.sin(g) * 2, z: 0.3, vx: Math.cos(g) * (20 + 34 * h2), vy: Math.sin(g) * (14 + 24 * h2) + 24, vz: 14 + 26 * h2 }; });
      }
      snd(() => { play('land', { gain: 0.9, rate: 0.85 }); play('snowfall', { gain: 0.9, delay: 0.1, rate: 0.9 }); }); }
  }
  R.down ??= cameDown(S); herdSees(R.deer, t, { now: R.now, x: R.x, y: R.y, vx: S.vx, speed: S.speed }, R.down);
  if (R.dt > 0) R.deer.D.forEach((d, n) => {
    const h = R.deer[n], e = deerPose(d, h, t, n).e; if (e < DEER.leave[0] || e > 4) return;
    const off = [[DEER.leave[0], 0, 0, 1, -1], ...hooves(d, e).filter(q => q[0] > 0 && q[3])], was = h.trod || 0; h.trod = off.length;
    for (const [, x, y, , j] of off.slice(was)) for (let i = 0; i < (j < 0 ? 26 : 9); i++) { const a = Math.random(), b = Math.random(), c = Math.random(); R.thrown.push(leaf({ at: t, x: d.x + x + 3 * a, y: d.y + y + 2 * (b - 0.5), z: 0.3, vx: (4 + 34 * a) * d.k, vy: 26 * (b - 0.5), up: 8 + 34 * c, vf: 7 + 6 * b, drag: 1.7, wind: 1.6 + 2 * b, w: 6.28 * c, r: 0.42 + 0.34 * b, c: Math.floor(4 * a) })); }
    if (off.length > was) snd(() => play('needles', { gain: was ? 0.14 : 0.34, rate: 1.1 + 0.2 * Math.random() }));
  });
  R.gold *= Math.exp(-R.dt * (R.freed != null && t - R.freed < 0.35 ? 0.2 : 1.5));
  if (R.bits.length > 560) R.bits = R.bits.filter(b => t - b.at < b.life).slice(-560);
  return R;
}
const bentNow = (S, R) => { const W = S.world; if (W.on) return W.bend; if (!R.let) return 0; const e = R.t - R.let[0]; return e > 3 ? 0 : TRUNK.bend * R.let[1] * Math.exp(-2.1 * e) * Math.cos(13 * e); };

const heapNow = (t, W) => { const q = W.heap ? clamp((t - W.heap) / 0.34, 0, 1) : 0; return q <= 0 ? [['pile0', 1]] : q >= 1 ? [['pile1', 1]] : [['pile1', ss(2 * q)], ['pile0', 1 - ss(1.25 * q - 0.25)]]; };
const CAST = [26, 24];
function herShadow(g, S, R, sx, sy, u) {
  const W = S.world, z = W.up; if (!aloftBy(S) || !(z > 0.02) || S.down > 0 || typeof document === 'undefined') return;
  const rig = lastRig(); if (!rig) return;
  const q = clamp(u * 1.2 - 0.42 * z, 2.6, 11), c = once('hers', () => canvas(300, 280)), p = c.getContext('2d'), k = 1.4 * SKIER.size * (LIFE.look.size || 1), w = CAST[0] * q, h = CAST[1] * q;
  p.setTransform(1, 0, 0, 1, 0, 0); p.clearRect(0, 0, c.width, c.height); p.translate(w / 2, h / 2); p.fillStyle = SHADE; p.beginPath(); rig.shadow(p, q * k, 0.40, 0.30, 0); p.fill();
  g.save(); g.globalCompositeOperation = 'darken'; g.globalAlpha = 0.92 - 0.012 * z; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(c, 0, 0, w, h, sx(R.x + SUN[0] * z) - CAST[0] / 2 * u, sy(R.y + SUN[1] * z) - CAST[1] / 2 * u, CAST[0] * u, CAST[1] * u); g.restore();
}
const inLeaves = (x, y) => Math.hypot((x - HEAP.x) / HEAP.rx, (y - HEAP.y) / HEAP.ry) < 1.2;
export const leafy = S => inLeaves(S.x, S.y);
const aloftBy = S => { const W = S.world; return !!(W.on || (S.air > 0 && (W.hop || W.leap > 0 || W.off > 0))); };

const SEEN = 78;
export const RISE = { cols: 4, lo: -4, hi: 28, eye: 230, down: 75 };
const TALL = v => Math.max(0, -1.4 * v);
const levelOf = (S, o) => { const W = S.world, b = G.bank, n = !(S.air > 0) && S.y > b.y0 && S.y < b.y1 ? W.up : W.eye || 0; return o.calm ? Math.min(n, G.bank.h) : n; };
export const rise = (S, o) => { const n = levelOf(S, o); return { nought: n, down: RISE.down - n }; };
const level = (g, z, sx, sy, draw) => { g.save(); allAt(g, z, sx, sy); draw(); g.restore(); };
export function below(g, S, o, y, sx, sy, draw) { const q = S.gates.find(q => q.y === y); level(g, q ? bankAt(q.x, y) : 0, sx, sy, draw); }
const groundUnder = A => (q, x, y, fine, w, h) => {
  const M = PICS, at = v => Math.floor((v - M.y0) / M.strip), i1 = Math.min(M.g.length - 1, at(y + h / fine)); for (let i = Math.max(0, at(y)); i <= i1; i++) if (!A.g[i]) return false;
  for (let i = Math.max(0, at(y)); i <= i1; i++) q.drawImage(A.g[i], (M.x0 - x) * fine, (M.y0 + i * M.strip - y) * fine, (M.x1 - M.x0) * fine, M.strip * fine + 0.5); return true;
};
export function ground(g, S, o, top, bottom, sx, sy, u) {
  const R = runOf(S, o), W = S.world, A = openPictures(PICS), lying = [];
  snowGlints(g, A, R.now, sx, sy, u, top, bottom);
  keep(() => {
    g.save(); g.globalCompositeOperation = 'darken'; g.imageSmoothingEnabled = true;
    for (const b of birches(S)) {
      const y = rootY(b); if (y < top - 30 || y > bottom + 20) continue;
      const at = freedAt(S, R, b), T = treeOf(R, b, at == null || R.t < at ? null : R.t - at, shaken(R, b), !o.calm);
      level(g, b.z0, sx, sy, () => drawShade(g, A.s.birch && shade(A.s.birch).getContext ? shade(A.s.birch) : null, T, sx, sy, u, SHADE, groundUnder(A)));
    }
    allAt(g, 0, sx, sy);
    if (HEAP.y > top - 30 && HEAP.y < bottom + 30) for (const [name, much] of heapNow(R.t, W)) { const s = A.s['s' + name]; if (!s) continue; g.globalAlpha = much; g.drawImage(shade(s), sx(HEAP.x + s.x), sy(HEAP.y + s.y), s.w * u, s.h * u); g.globalAlpha = 1; }
    const Rd = G.ride, s = A.s.strunk; if (s && Rd.y1 + 20 > top && Rd.y0 - 10 < bottom) { const im = shade(s), bent = bentNow(S, R); slices(s, (v0, v1) => { const f = v => { const t = clamp((v - 2) / (Rd.y1 - Rd.y0 + 4), 0, 1); return bent * t * t; }, a = f(v0), b = f(v1); g.drawImage(im, 0, (v0 - s.y) / s.h * im.height, im.width, (v1 - v0) / s.h * im.height, sx(50 + s.x - SUN[0] * a), sy(Rd.y0 + v0 - SUN[1] * a), s.w * u, (v1 - v0 - SUN[1] * (b - a)) * u + 0.6); }); }
    g.restore();
    for (const b of birches(S)) { const at = freedAt(S, R, b), y = rootY(b); if (y < top - 30 || y > bottom + 20) continue; drawDrift(g, A.s.birch, treeOf(R, b, at == null || R.t < at ? null : R.t - at, shaken(R, b), !o.calm), sx, sy, u); }
  }, null, []);
  if (top < LEAVES[1] + 24 && bottom > LEAVES[0] - 6) keep(() => { g.save(); allAt(g, 0, sx, sy); deerGround(g, shade(A.s.deershade), R.deer, R.t, R.now, sx, sy, u); g.restore(); }, null, []);
  if (isRace(S)) keep(() => raceTracks(g, S, R, o, u, sx, sy), null, []);
  keep(() => level(g, 0, sx, sy, () => herShadow(g, S, R, sx, sy, u)), null, []);
  for (const b of birches(S)) { const at = freedAt(S, R, b); if (at == null || b.y0 < top - SEEN || b.y0 > bottom + SEEN) continue; const e = R.t - at; for (const q of falling(b, W)) if (e - q.late >= q.T) { const [x, y, , a] = leafAt(q, e - q.late); const [X, Y, k] = seenAt(x, y, b.z0); if (Y > top - 2 && Y < bottom + 2) lying.push([X, Y, a, q.r * k, q.c, 1]); } }
  if (HEAP.y > top - 30 && HEAP.y < bottom + 30) keep(() => { g.save(); allAt(g, 0, sx, sy); g.translate(sx(HEAP.x), sy(HEAP.y)); for (const [name, much] of heapNow(R.t, W)) { g.globalAlpha = much; drawSpr(g, A.s[name], u, 1); } g.restore(); }, null, []);
  for (const q of R.thrown) { const e = R.t - q.at; if (e >= q.T) { const [x, y, , a] = leafAt(q, e), [X, Y, k] = seenAt(x, y, 0); if (Y > top - 2 && Y < bottom + 2) lying.push([X, Y, a, q.r * k, q.c, 1]); } }
  keep(() => {
    if (lying.length) drawLeaves(g, lying, sx, sy, u);
    const I = soft('shade'); if (I) { g.save(); for (const b of R.bits) { if (b.dot) continue; const [x, y, z, p] = bitAt(b, R.t); if (p <= 0 || p >= 1 || z < 1 || y < top || y > bottom) continue; const r = b.r * (1.1 + p) * u; g.globalAlpha = 0.34 * (1 - p) * Math.min(1, z / 5); g.drawImage(I, sx(x + z * SUN[0] * 0.5) - r, sy(y + z * SUN[1] * 0.5) - 0.6 * r, 2 * r, 1.2 * r); } g.restore(); }
  }, null, []);
}
const slices = (s, f, n = 24) => { const d = s.h / n; for (let i = 0; i < n; i++) f(s.y + i * d, s.y + (i + 1) * d); };

const ALONG = once('along', () => { const o = [], R = G.ride; for (let y = R.y0 - 6; y <= R.y1 + 8; y += 1) o.push([y - R.y0 - midAt(y), clamp((y - R.y0) / (R.y1 - R.y0), 0, 1)]); return o; });
const alongAt = v => { let i = 0; while (i < ALONG.length - 1 && ALONG[i][0] < v) i++; return ALONG[i][1]; };
const sized = (s, k) => ({ im: s.im, x: s.x * k, y: s.y * k, w: s.w * k, h: s.h * k });
const TREES = G.trees.map(([x, y, name, k]) => { let z = 0; for (let i = 0; i < 12; i++) z = bankAt(x, y + z); return [x, y, name, k, z]; });
export function things(S, o, u, sx, sy, top, bottom, w, h) {
  const R = runOf(S, o), A = openPictures(PICS), out = [], live = !o.calm, t = R.now;
  const up = !!VIEW.eye, far = up ? levelOf(S, o) : 0;
  for (const [x, y, name, k, z] of TREES) {
    if (y < top - 3 - far || y > bottom + 42 + far) continue;
    out.push({ y, real: g => {
      const s = A.s[name]; if (!s) return; const [fx, fy] = seenAt(x, y + z, z), X = sx(fx), Y = sy(fy); g.translate(X, Y); if (live) { if (!up) lean(g, X, Y, w, h); g.transform(1, 0, 0.010 * Math.sin(t * 1.1 + x * 0.3 + y * 0.05), 1, 0, 0); }
      if (up) { g.translate(-X, -Y); standUp(g, sized(s, k), x, y + z, u, sx, sy, z, TALL, 1); } else drawSpr(g, s, u, k);
    } });
  }
  for (const b of birches(S)) {
    const y = rootY(b); if (y < top - 12 - far || y > bottom + TIMES * b.d + 6 + far) continue;
    const at = freedAt(S, R, b), e = at == null || R.t < at ? null : R.t - at;
    if (e != null && b.y0 > G.fin && !sweeps(R, b, e)) continue;
    const by = e == null ? lerp(y, b.y1 - b.z1, clamp((R.x - b.x0) / (b.x1 - b.x0), 0, 1)) + (Math.abs(R.x - b.x1) < 9 ? 3 : 0) : e < 0.7 && Math.abs(R.y - y) < 44 ? Math.min(y, R.y - 0.04) : y;
    out.push({ y: by, real: g => drawBirch(g, A.s.birch, treeOf(R, b, e, shaken(R, b), live), sx, sy, u) });
  }
  if (top < LEAVES[1] + 24 && bottom > LEAVES[0] - 16) out.push(...deerThings(A.s.deer && A.s.deer.im, soft('snow'), R.deer, R.t, R.now, sx, sy, u).map(q => ({ ...q, real: g => { allAt(g, 0, sx, sy); q.real(g); } })));
  { const y = raceY(S, R, o); if (y != null && y > top - 14 && y < bottom + 16) out.push({ y, real: g => keep(() => drawRace(g, S, R, o, u, sx, sy, { SUN, SHADE: shadow() }), null, []) }); }
  out.push({ y: R.y + over(S) - 0.03, real: g => behind(g, S, R, sx, sy, u, top, bottom) });
  const Rd = G.ride, s = A.s.trunk;
  if (s && Rd.y1 + 8 > top && Rd.y0 - 12 < bottom) { const bent = bentNow(S, R); out.push({ y: Math.min(R.y, Rd.y1) - 0.5, real: g => { slices(s, (v0, v1) => {
    const at = v => { const q = alongAt(v), z = midAt(lerp(Rd.y0, Rd.y1, q)), b = bent * q * q; return seenAt(50, Rd.y0 + v + z, z - b); }, [X, Y0, k0] = at(v0), [, Y1, k1] = at(v1), k = (k0 + k1) / 2;
    g.drawImage(s.im, 0, (v0 - s.y) / s.h * s.im.height, s.im.width, (v1 - v0) / s.h * s.im.height, sx(X + s.x * k), sy(Y0), s.w * k * u, (Y1 - Y0) * u + 0.6);
  }, 30); } }); }
  return out;
}

const pathAt = (P, t) => { let i = P.length - 1; while (i > 0 && P[i][2] > t) i--; const a = P[i], b = P[Math.min(P.length - 1, i + 1)], q = b[2] > a[2] ? clamp((t - a[2]) / (b[2] - a[2]), 0, 1) : 0; return [lerp(a[0], b[0], q), lerp(a[1], b[1], q)]; };
function drawBits(g, R, low, sx, sy, u, top, bottom) {
  const I = soft('snow'); if (!I) return; const dots = [];
  for (const b of R.bits) {
    if (!!b.low !== low) continue; const [x0, y, z, p] = bitAt(b, R.t); if (p >= 1 || p <= 0) continue; const [x, Y, k] = seenAt(x0, y + (b.up || 0), z + (b.up || 0)); if (Y < top - 5 || Y > bottom + 5) continue;
    if (b.dot) { if (z > 0.05 || p < 0.1) dots.push([x, Y, k * b.r * (1 - 0.6 * p)]); continue; }
    const e = R.t - b.at, r = k * b.r * (0.35 + 0.65 * ss(e / 0.14)) * (1 + 1.5 * p); g.globalAlpha = 0.72 * (1 - p) * ss(e / 0.07); g.drawImage(I, sx(x) - r * u, sy(Y) - r * u, 2 * r * u, 2 * r * u);
  }
  g.globalAlpha = 1; if (dots.length) { g.fillStyle = '#fffaf2'; g.beginPath(); for (const [x, y, r] of dots) { g.moveTo(sx(x) + r * u, sy(y)); g.arc(sx(x), sy(y), r * u, 0, 7); } g.fill(); }
}
const flying = (R, low) => R.thrown.flatMap(q => { const e = R.t - q.at; if (!!q.low !== low || e < 0 || e >= q.T) return []; const [x, y, z, a] = leafAt(q, e), [X, Y, k] = seenAt(x, y, z); return [[X, Y, a, q.r * k, q.c]]; });
function behind(g, S, R, sx, sy, u, top, bottom) {
  keep(() => {
    const W = S.world, J = soft('shade'); if (W.on && J) { g.globalAlpha = 0.6; g.drawImage(J, sx(R.x + 0.5) - 3.4 * u, sy(R.y - W.up + 0.5) - 2.2 * u, 6.8 * u, 4.4 * u); g.globalAlpha = 1; }
    drawBits(g, R, true, sx, sy, u, top, bottom); const fly = flying(R, true); if (fly.length) drawLeaves(g, fly, sx, sy, u);
  }, null, []);
}
export function air(g, S, o, u, sx, sy, top, bottom, under = false) {
  if (under) return;
  const R = runOf(S, o), W = S.world, fly = [];
  const n = Math.round(clamp(R.gold, 0, 1.6) * 60);
  if (n > 0 && R.path.length > 2 && !(S.down > 0)) for (let i = 0; i < n; i++) { const h = hash(i * 13.7), h2 = hash(i * 5.9), f = (i + 0.5) / n, lag = 0.05 + 0.95 * f ** 0.8, [x, y] = pathAt(R.path, R.t - lag), wd = lerp(1.6, 7.5, f), a = R.t * (5 + 3 * h) + h2 * 6.28; fly.push([x + (h - 0.5) * 2 * wd + 0.7 * Math.sin(a), y - 1 - 9 * h2 * (0.3 + f) + 0.5 * Math.cos(a), a, (0.55 + 0.35 * h2) * (1 - 0.25 * f), Math.floor(hash(i * 3.1) * 3.99)]); }
  for (const b of birches(S)) { const at = freedAt(S, R, b); if (at == null || b.y0 < top - SEEN || b.y0 > bottom + SEEN) continue; const e = R.t - at; if (e > 9) continue; for (const q of falling(b, W)) { const k = e - q.late; if (k < 0 || k >= q.T) continue; const [x, y, z, a] = leafAt(q, k), [X, Y, n] = seenAt(x, y, z + b.z0); fly.push([X, Y, a, q.r * n, q.c]); } }
  fly.push(...flying(R, false));
  if (R.burst && R.t - R.burst[0] < 4) { for (let i = 0; i < 150; i++) { const h = hash(i * 3.3 + 7), h2 = hash(i * 8.1 + 2), h3 = hash(i * 5.7 + 9), e = R.t - R.burst[0] - 0.12 * hash(i * 2.3 + 4); if (e < 0) continue; const a = 6.283 * h, v = 14 + 46 * h2, vz = 16 + 44 * h3 * h3, dr = 1.7, q = (1 - Math.exp(-dr * e)) / dr, z = Math.max(0, vz * q * 1.1 - 8.5 * e); if (z <= 0 && e > 0.3) continue; const d = 2.5 + 5 * hash(i * 9.1 + 5); fly.push([R.burst[1] + Math.cos(a) * (d + v * q) + Math.sin(e * 3 + i) * Math.min(1, 3 * e), R.burst[2] + Math.sin(a) * (0.7 * d + v * 0.6 * q) + 22 * q - z, e * (4 + 4 * h2) + 6.283 * h3, 0.5 + 0.36 * h, i % 4]); } }
  const Y0 = G.ride.y1 + 6, Y1 = G.fin - 40;
  for (let i = 0; i < 46; i++) { const h = hash(i * 7.7 + 3), h2 = hash(i * 3.9 + 1), v = 9 + 5 * h, span = 120, q = (R.now * v + h2 * 977) % span, y = Y0 + (Y1 - Y0) * hash(i * 11.3), x = 4 + 92 * h + (span - q) * -0.35 + 3 * Math.sin(R.now * 1.6 + i), z = 70 * (1 - q / span); const [X, Y, k] = seenAt(x, y, z); if (Y < top - 3 || Y > bottom + 3 || q > span * 0.98) continue; fly.push([X, Y, R.now * (3 + 2 * h2) + i, (0.6 + 0.35 * h2) * k, i % 4]); }
  keep(() => {
    drawBits(g, R, false, sx, sy, u, top, bottom); drawLeaves(g, fly, sx, sy, u);
    const rush = clamp((S.sling || 0) / 0.32, 0, 1) * (S.down > 0 || S.ended ? 0 : 1);
    if (rush > 0.08) { g.lineCap = 'round'; g.strokeStyle = '#fffaf0'; const Y = R.y - (W.up || 0); for (let j = 0; j < 18; j++) { const h = hash(j * 4.3), c = (R.t * (2.2 + h) + h * 7) % 1, x = R.x + (j % 2 ? 1 : -1) * (4.5 + 15 * hash(j * 2.9)), y = Y + 32 - 80 * c, l = 6 + 10 * h; g.globalAlpha = 0.6 * rush * Math.sin(Math.PI * c); g.lineWidth = (0.2 + 0.3 * h) * u; g.beginPath(); g.moveTo(sx(x), sy(y)); g.lineTo(sx(x + (R.x - x) * 0.05), sy(y - l)); g.stroke(); } g.globalAlpha = 1; }
  }, null, []);
}
const sweeps = (R, b, e) => e < 0.26 && b.y0 - R.y < 44 && R.x > Math.min(b.x0, b.x1) - 8 && R.x < Math.max(b.x0, b.x1) + 8;
export function front(g, S, o, u, sx, sy, top, bottom) {
  const R = runOf(S, o), s = openPictures(PICS).s.birch;
  for (const b of birches(S)) { const at = freedAt(S, R, b); if (b.y0 > G.fin && at != null && R.t >= at && !sweeps(R, b, R.t - at) && b.y0 > top - 12 && b.y0 < bottom + 60) keep(() => drawBirch(g, s, treeOf(R, b, R.t - at, shaken(R, b), !o.calm), sx, sy, u), null, []); }
  return false;
}

export const height = S => (S.air > 0 ? S.world.up || 0 : 0);
export const carried = S => (S.air > 0 ? 0 : S.world.up || 0);
export const stands = S => !(S.air > 0);
export const shadow = () => 'rgba(92,96,176,.55)';
export const falls = () => SUN;
export const over = S => (S.world.on || S.world.leap || S.world.hop ? 26 : 0);
export const floor = S => { const W = S.world, y = S.y; if (!W.hop || !(S.air > 0)) return 0; return y < G.ride.y0 ? heapAt(y, S.x - axisAt(y)) : backAt(y); };
export const lies = (x, y) => bankAt(x, y);
const HELD = new WeakMap(), REST = { lift: 0, ln: 0, cast: 1, trick: {} };
export function stance(S) {
  const want = holds(S), as = want ? want.as : '', t = S.time; let H = HELD.get(S); if (!H || t < H.t - 0.05) HELD.set(S, H = { as, at: -9, from: REST, now: REST });
  const ln = clamp(S.vx / 62, -0.95, 0.95); if (as !== H.as) { H.as = as; H.at = t; H.from = { ...H.now, ln: H.now === REST ? ln : H.now.ln }; } H.t = t;
  const k = ss((t - H.at) / (S.down > 0 ? 0.001 : 0.15)); if (!want && k >= 1) { H.now = REST; return null; }
  const to = want || { ...REST, ln }, trick = {}; for (const n of new Set([...Object.keys(H.from.trick), ...Object.keys(to.trick)])) trick[n] = lerp(H.from.trick[n] || 0, to.trick[n] || 0, k);
  return (H.now = { lift: lerp(H.from.lift, to.lift, k), ln: lerp(H.from.ln, to.ln, k), cast: aloftBy(S) ? 0 : 1, trick });
}
function holds(S) {
  const W = S.world; if (S.down > 0) return null;
  const ln = clamp(S.vx / 62, -0.95, 0.95), hump = (x, c, w) => Math.max(0, 1 - ((x - c) / w) ** 2);
  if (W.hop && S.air > 0 && S.flight) { const q = clamp(1 - S.air / S.flight.air, 0, 1); return { as: 'hop', lift: 0.3 * Math.sin(Math.PI * q), ln, trick: { ext: Math.max(hump(q, 0, 0.3), 0.7 * hump(q, 0.92, 0.28)), tuck: 0.7 * hump(q, 0.48, 0.34), arms: 0, spread: 0.4 * hump(q, 0.55, 0.45) } }; }
  if (W.on > 0) { const e = S.time - W.on, k = clamp(W.bend / TRUNK.bend, 0, 1); return { as: 'on', lift: 0, ln: 0.45 * (W.tilt || 0) + 0.10 * Math.sin(e * 6.5) * (0.4 + k), trick: { spread: ss(e / 0.25), absorb: Math.max(0.8 * (1 - ss(e / 0.35)), 0.75 * k * k) } }; }
  if (W.leap > 0 && S.air > 0 && S.flight) { const q = clamp(1 - S.air / S.flight.air, 0, 1); return { as: 'leap', lift: 0.35 * Math.sin(Math.PI * q), ln: ln * 0.6, trick: { ext: hump(q, 0.06, 0.2) + 0.6 * hump(q, 0.95, 0.18), spread: ss(q / 0.15) * (1 - ss((q - 0.78) / 0.2)), tuck: 0.35 * hump(q, 0.7, 0.25) } }; }
  if (W.off > 0 && S.air > 0 && S.flight) { const q = clamp(1 - S.air / S.flight.air, 0, 1); return { as: 'off', lift: 0, ln, trick: { spread: 0.6 * hump(q, 0.45, 0.5), absorb: 0.5 * hump(q, 1, 0.3) } }; }
  if (W.set > 0 && !W.sprung && !W.on && !W.off && !(S.air > 0)) return { as: 'set', lift: 0, ln, trick: { absorb: 0.85 * ss((S.time - W.set) / 0.12) } };
  return null;
}
export const lookUp = S => 0.85 * (S.world.eye || 0) + (S.world.lag || 0);
export function lifted(S, x, y) { const R = G.ride; return y > R.y0 - 34 && y < R.y0 ? heapAt(y, x - axisAt(y)) : bankAt(x, y); }
