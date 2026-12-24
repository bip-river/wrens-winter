import { keep } from './slalompalette.js';
import { snowGlints } from './slalomglints.js';
import { play } from '../core/sfx.js';
import { lean } from './slalomdepth.js';
import { openPictures } from './slalompictures.js';
import { bell } from './slalomsong.js';
import { PICS, LAY as G } from './slalomgladelay.js';
import { DEER, HERD, cameDown, herdSees, deerPose, hooves, deerGround, deerThings } from './slalomdeer.js';
import { BIRCHES, OF, TRUNK, HEAP, axisAt, thick, midAt, backAt, heapAt, bankAt } from './slalomglade.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const drawSpr = (g, s, u, k) => s && g.drawImage(s.im, s.x * k * u, s.y * k * u, s.w * k * u, s.h * k * u);
const snd = f => { try { f(); } catch {  } };
const DEEP = Math.max(...HERD.map(d => d.y));
const GOLD = ['#c98a1c', '#eab02a', '#fbd24a', '#ffe88c'], SHADE = '#8d8fc2', SUN = G.sun || [2.1, 0.55];

const MADE = new Map(), once = (key, f) => { let v = MADE.get(key); if (!v) MADE.set(key, v = f()); return v; };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const soft = name => (typeof document === 'undefined' ? null : once(name, () => keep(() => {
  const c = canvas(64, 64), q = c.getContext('2d'), [r, g, b] = { snow: [255, 250, 244], shade: [150, 156, 212], gold: [255, 214, 120] }[name], f = q.createRadialGradient(32, 32, 0, 32, 32, 32);
  f.addColorStop(0, `rgba(${r},${g},${b},.95)`); f.addColorStop(0.5, `rgba(${r},${g},${b},.5)`); f.addColorStop(1, `rgba(${r},${g},${b},0)`); q.fillStyle = f; q.fillRect(0, 0, 64, 64); return c;
}, null, [])));
const shade = s => s && once(s.im, () => keep(() => { const c = canvas(s.im.width, s.im.height), q = c.getContext('2d'); q.drawImage(s.im, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = SHADE; q.fillRect(0, 0, c.width, c.height); return c; }, null, []));

const UP = [0, 0, 0.10, 0.26, 0.46, 0.68, 0.88, 1, 1.1, 1], AT = [0, 0.04, 0.085, 0.13, 0.175, 0.22, 0.262, 0.31, 0.41, 0.47], A0 = 12 * Math.PI / 180, A1 = Math.PI - A0;
export const RATIO = (A1 - A0) / (2 * Math.cos(A0));
const spine = q => { const P = [[0, 0]]; for (let i = 0; i < 39; i++) { const s = i / 39, th = (A0 + (A1 - A0) * s) * (1 - q) + 0.0873 * q * (1 - s) + (q < 1 ? 0.663 * s ** 2.4 * Math.sin(Math.PI * clamp(q, 0, 1)) : 0), a = P[i]; P.push([a[0] + Math.sin(th) / 39, a[1] + Math.cos(th) / 39]); } return P; };
const SPINES = UP.map(spine), TIP = SPINES.map(P => Math.atan2(P[39][0], P[39][1]));
const LOOK = b => { const right = b.x1 > b.x0, big = b.d > 18, name = b.k === 'old' ? 'od' : (big ? 'b' : 't') + (right ? 'l' : 'r'); return { name, dir: right ? 1 : -1, k: b.d / { bl: 30.2, br: 30.2, od: 36.3, tl: 11.1, tr: 12.1 }[name], slow: b.k === 'old' ? 1.35 : big ? 1.1 : 0.85, big }; };
const LOOKS = BIRCHES.map(LOOK);
const PIC = i => (i === 9 ? 7 : i);
function pose(b, e) {
  const l = LOOKS[b.i]; if (e == null || e < 0) return [0, 0];
  const t = e / l.slow; let i = 1; while (i < 9 && t >= AT[i]) i++;
  if (i < 9) { const f = clamp((t - AT[i - 1]) / (AT[i] - AT[i - 1]), 0, 1); return [i, l.dir * (TIP[i + 1] - TIP[i]) * f * (i > 6 ? 1 : 0.7)]; }
  const s = t - AT[8]; return [9, -l.dir * 0.085 * Math.exp(-1.5 * s) * Math.sin(9.5 * s)];
}
const rootY = b => b.y0 - b.z0;

const fallTime = q => { let t = (q.z + q.up / 3) / q.vf; for (let i = 0; i < 3; i++) t = (q.z + q.up / 3 * (1 - Math.exp(-3 * t))) / q.vf; return t; };
const leaf = q => { q.T = fallTime(q); return q; };
const CARPET = [G.ride.y1 + 60, G.home[0][2] - 10];
const COUNT = { big: 64, old: 130, door: 54, twig: 16, rim: 16, arch: 150 };
const leavesOf = b => once('l' + b.i, () => {
  const l = LOOKS[b.i], L = RATIO * b.d, o = [], n = COUNT[b.k], end = b.k === 'arch';
  for (let j = 0; j < n; j++) {
    const h = q => hash(b.i * 91 + j * 7.3 + q * 31.7), s = 0.35 + 0.65 * h(1), p = SPINES[0][Math.round(s * 39)], wake = h(2) < 0.45, big = l.big ? 1 : 0.6, vf = 7 + 6 * h(3), up = (end ? 20 + 50 * h(4) : 6 + 26 * h(4)) * big;
    const q = { x: b.x0 + l.dir * p[0] * L, y: lerp(b.y0, b.y1, p[0] * L / b.d), z: Math.max(1, p[1] * L), vx: end ? l.dir * (4 + 44 * h(5)) : (h(5) - 0.5) * 46 * big - l.dir * 16 * big, vy: end ? (h(6) - 0.6) * 60 : wake ? 30 + 34 * h(6) : (h(6) - 0.35) * 26, up, vf, wind: 1.5 + 3 * h(7), w: h(8) * 6.28, c: Math.floor(h(9) * 3.99), r: 0.5 + 0.36 * h(10), late: 0.05 * h(11) + (wake ? 0 : 0.35 * h(12) ** 2), drag: wake ? 0.9 : 2.2 };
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
  if (!R || t < R.t - 0.05) RUNS.set(S, R = { t, dt: 0, n: 0, path: [], seen: S.world.ev.length, bits: [], thrown: [], shown: -1, gold: 0, deer: [], down: null });
  if (t !== R.t) { R.dt = Math.min(0.05, Math.max(0, t - R.t)); R.t = t; R.n++; }
  R.x = o.x; R.y = o.y; R.now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0;
  return see(S, R);
}
const bit = (R, b, t) => R.bits.push({ ...b, at: t });
const puffs = (R, t, n, f) => { for (let j = 0; j < n; j++) bit(R, f(Math.random(), Math.random(), j), t); };
function bitAt(b, t) { const e = t - b.at, dr = b.drag ?? 1.6, q = (1 - Math.exp(-dr * e)) / dr, gr = b.g ?? 16; return [b.x + b.vx * q, b.y + b.vy * q, Math.max(0, b.z + b.vz * e - 0.5 * gr * e * e), e / b.life]; }
function see(S, R) {
  if (R.shown === R.n) return R; R.shown = R.n;
  const W = S.world, E = W.ev, P = R.path, t = R.t;
  if (!P.length || t > P[P.length - 1][2]) { P.push([R.x, R.y - W.up, t]); if (P.length > 200) P.shift(); }
  if (R.seen > E.length) R.seen = 0;
  if (W.on && R.dt > 0) puffs(R, t, 1, (h, h2) => ({ x: R.x + (h - 0.5) * 3, y: R.y - W.up, z: 0, vx: (h - 0.5) * 40, vy: -8 * h2, vz: 3 + 9 * h2, r: 0.4 + 0.8 * h, life: 0.35 + 0.35 * h, g: 30 }));
  if (R.dt > 0 && !(S.air > 0) && !(S.down > 0) && !S.ended && S.y > CARPET[0] && S.y < CARPET[1]) {
    const hard = clamp((Math.abs(S.vx) - 9) / 34, 0, 1), sd = -Math.sign(S.vx) || 1; R.owe = (R.owe || 0) + hard * 170 * R.dt;
    for (; R.owe >= 1; R.owe--) { const h = Math.random(), h2 = Math.random(), h3 = Math.random(); R.thrown.push(leaf({ at: t, x: R.x - sd * (1.5 - 2 * h), y: R.y - 1 - 3 * h2, z: 0.3, vx: sd * (8 + 40 * h * hard), vy: S.speed * (0.25 + 0.5 * h2), up: 14 + 34 * h3 * hard, vf: 8 + 6 * h2, wind: 1.5, w: 6.28 * h, c: Math.floor(3.99 * h3), r: 0.5 + 0.36 * h2, drag: 2.4 })); }
    if (hard > 0.3 && t - (R.rustle || 0) > 0.22) { R.rustle = t; const k = hard; snd(() => play('needles', { gain: 0.18 + 0.25 * k, rate: 1.1 + 0.3 * Math.random() })); }
    if (R.thrown.length > 640) R.thrown.splice(0, R.thrown.length - 640);
  }
  for (; R.seen < E.length; R.seen++) {
    const [at, k, a, b, d, e] = E[R.seen]; if (at > t) break; if (t - at > 1.5) continue;
    if (k === 'free') {
      const q = BIRCHES[a], l = LOOKS[a], L = RATIO * q.d, y0 = q.y0 - q.z0, n = l.big ? 64 : 14, m = l.big ? 1 : 0.5; R.gold = Math.max(R.gold, l.big ? 1 : 0.3 + 0.08 * (b || 1)); R.freed = t;
      puffs(R, t, n, (h, h2) => { const p = SPINES[0][Math.round((0.14 + 0.72 * h) * 39)]; return { x: q.x0 + l.dir * p[0] * L, y: lerp(y0, q.y1 - q.z1, p[0] * L / q.d), z: p[1] * L, vx: (-l.dir * (8 + 34 * h2) + (Math.random() - 0.5) * 24) * m, vy: (Math.random() - 0.4) * 26 * m, vz: (10 + 40 * h2 * h) * m, r: (0.6 + 1.5 * h2 * h2) * (l.big ? 1 : 0.6), life: 0.45 + 0.6 * h2, g: 52 }; });
      puffs(R, t, l.big ? 26 : 9, (h, h2) => { const g = 6.283 * h; return { x: q.x1 + Math.cos(g) * 1.5 * m, y: q.y1 - q.z1 + Math.sin(g), z: 0.5, vx: Math.cos(g) * 26 * m, vy: (Math.sin(g) * 16 + 14) * m, vz: (14 + 30 * h2) * m, r: (0.8 + 1.9 * h2) * (l.big ? 1 : 0.55), life: 0.5 + 0.6 * h2, g: 48 }; });
      snd(() => {
        if (q.k === 'arch') { play('silk', { gain: 0.9, rate: 0.8, lp: 3000, delay: 0.05 * (a % 2) }); if (a % 2) { [0, 2, 4, 7].forEach((s, i) => bell(5 + s, { vel: 0.5, after: 0.08 * i })); } return; }
        if (!l.big) { play('silk', { gain: 0.55, rate: 1.35 + 0.05 * b, lp: 5200 }); play('twigs', { gain: 0.22, rate: 1.3 + 0.1 * Math.random() }); if (!bell(2 + b, { vel: 0.42 + 0.02 * b })) play('medal', { gain: 0.2, rate: 0.7 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21][Math.min(9, b)] / 12), lp: 4600 }); return; }
        const old = q.k === 'old'; play('silk', { gain: 1.25, rate: old ? 0.62 : 0.85, lp: old ? 2600 : 3800 }); play('twigs', { gain: 0.5, rate: old ? 0.8 : 1 }); play('snowfall', { gain: old ? 1.1 : 0.8, delay: 0.16, rate: old ? 0.75 : 1 });
        const s = old ? 1 : 3; if (bell(s, { vel: 0.62 })) { bell(s + 2, { vel: 0.5, after: 0.07 }); if (old || b === 2) bell(s + 4, { vel: 0.5, after: 0.15 }); } else { play('medal', { gain: 0.4, rate: old ? 0.5 : 0.63, lp: 4200 }); play('medal', { gain: 0.26, delay: 0.08, rate: old ? 0.75 : 0.94, lp: 4200 }); }
      });
    }
    else if (k === 'scrape') { puffs(R, t, 14, (h, h2) => ({ x: a + (h - 0.5) * 4, y: b - 3 * h2, z: 2 + 5 * h, vx: (h - 0.5) * 40, vy: 16 + 30 * h2, vz: 10 * h2, r: 0.6 + 1.2 * h, life: 0.5 + 0.5 * h, g: 40 })); snd(() => { play('barkscrape', { gain: 0.8, rate: 1.15 }); play('trunk2', { gain: 0.35, rate: 1 }); play('snowfall', { gain: 0.5, delay: 0.1, rate: 1.3 }); }); }
    else if (k === 'under') { R.under = R.under || {}; R.under[a] = t; const q = BIRCHES[a], l = LOOKS[a], L = RATIO * q.d; puffs(R, t, 9, (h, h2) => { const p = SPINES[0][Math.round((0.3 + 0.5 * h) * 39)]; return { x: q.x0 + l.dir * p[0] * L, y: rootY(q) + 1, z: p[1] * L, vx: (h2 - 0.5) * 6, vy: 4, vz: 0, r: 0.5 + 0.9 * h2, life: 0.8, g: 30 }; }); snd(() => { play('snowfall', { gain: 0.4, rate: 1.4 }); play('twigs', { gain: 0.25, rate: 0.9 }); }); }
    else if (k === 'tap') snd(() => play('silk', { gain: 0.35, rate: 1.5, lp: 3000 }));
    else if (k === 'hop') { puffs(R, t, 22, (h, h2) => ({ x: R.x + (h - 0.5) * 6, y: R.y - W.up - 3, z: 0, vx: (h - 0.5) * 48, vy: -14 + 26 * h2, vz: 6 + 16 * h2, r: 0.6 + 1.3 * h, life: 0.45 + 0.45 * h, g: 34 })); snd(() => { play('silk', { gain: 1.1, rate: 0.85, lp: 3200 }); play('mist', { gain: 0.5, rate: 1.7 }); }); }
    else if (k === 'shed') { puffs(R, t, 14, (h, h2) => ({ x: R.x - a * 2 + (h - 0.5) * 4, y: R.y - W.up, z: 0, vx: -a * 30 * h, vy: 20 * h2, vz: 10 * h2, r: 0.6 + 1.2 * h, life: 0.4 + 0.4 * h, g: 34 })); snd(() => play('silk', { gain: 0.6, rate: 0.75, lp: 2000 })); }
    else if (k === 'on') { puffs(R, t, 26, (h, h2, j) => { const sd = j % 2 ? 1 : -1; return { x: R.x + sd * 2, y: R.y - W.up + 2 * h2, z: 0, vx: sd * (18 + 36 * h), vy: S.speed * 0.5 + 16 * h2, vz: 4 + 10 * h2, r: 0.5 + 1.1 * h, life: 0.45 + 0.4 * h, g: 34 }; }); snd(() => { play('trunk1', { gain: 0.5, rate: 0.7, lp: 1100 }); play('twigs', { gain: 0.35, rate: 0.7, delay: 0.05 }); }); }
    else if (k === 'off') { puffs(R, t, 24, (h, h2) => ({ x: R.x + (h - 0.5) * 5, y: R.y - W.up + 1, z: 0, vx: a * 36 * h + (h2 - 0.5) * 20, vy: 24 * h2, vz: 14 * h2, r: 0.9 + 1.7 * h, life: 0.6 + 0.6 * h, g: 40 })); R.let = [t, 0.6]; snd(() => { play('twigs', { gain: 0.6, rate: 0.9 }); play('snowfall', { gain: 0.8, delay: 0.3, rate: 1 }); }); }
    else if (k === 'throw') {
      R.let = [t, 1]; R.gold = 1.6;
      for (let j = 0; j < 190; j++) { const h = Math.random(), h2 = Math.random(), h3 = Math.random(), h4 = Math.random(); R.thrown.push(leaf({ at: t + 0.06 * h4, x: R.x + (h - 0.5) * 11, y: R.y - 14 * h4, z: W.up + 2 - 3 * h3, vx: (h - 0.5) * 44, vy: S.speed * (0.62 + 0.55 * h2), up: 24 + 80 * h3, vf: 9 + 7 * h2, wind: 2, w: 6.28 * h4, c: Math.floor(3.99 * h2), r: 0.6 + 0.5 * h3, drag: 0.22 })); }
      snd(() => { play('silk', { gain: 1.5, rate: 0.55, lp: 2200 }); play('trunk1', { gain: 0.7, rate: 1.5, lp: 1500 }); play('twigs', { gain: 0.8, rate: 0.75 }); play('mist', { gain: 0.8, delay: 0.2, rate: 1.3 }); [0, 2, 4, 5, 7].forEach((s, i) => bell(3 + s, { vel: 0.62 - 0.04 * i, after: 0.075 * i })); });
    }
    else if (k === 'heap') {
      for (let j = 0; j < 330; j++) { const h = Math.random(), h2 = Math.random(), h3 = Math.random(), h4 = Math.random(), g = 6.283 * h; R.thrown.push(leaf({ at: t + 0.05 * h4, x: HEAP.x + Math.cos(g) * 8 * h2, y: HEAP.y + Math.sin(g) * 5.5 * h2, z: 3 * h4, vx: Math.cos(g) * (14 + 52 * h2), vy: Math.sin(g) * (10 + 30 * h2) + S.speed * (0.3 + 0.95 * h3), up: 26 + 130 * h4, vf: 10 + 8 * h2, wind: 2, w: g, c: Math.floor(3.99 * h2), r: 0.65 + 0.7 * h4, drag: 0.6 })); }
      R.gold = 1.6; snd(() => { play('needles', { gain: 1.1, rate: 0.8 }); play('swish', { gain: 0.9, rate: 0.8 }); play('snowfall', { gain: 0.8, delay: 0.12, rate: 1.2 }); [0, 2, 4, 7].forEach((q, i) => bell(5 + q, { vel: 0.55 - 0.05 * i, after: 0.06 * i })); });
    }
    else if (k === 'land') { R.burst = [t, a, b]; puffs(R, t, 54, (h, h2) => { const g = 6.283 * h, q = 20 + 46 * h2; return { x: a, y: b, z: 0.5, vx: Math.cos(g) * q, vy: Math.sin(g) * q * 0.7 + 26, vz: 14 * h2, r: 1.2 + 2.6 * h2, life: 0.7 + 0.6 * h, drag: 2.6 }; }); snd(() => { play('land', { gain: 0.9, rate: 0.85 }); play('snowfall', { gain: 0.9, delay: 0.1, rate: 0.9 }); }); }
  }
  R.down ??= cameDown(S); herdSees(R.deer, t, { x: R.x, y: R.y, vx: S.vx, speed: S.speed }, R.down);
  if (R.dt > 0) HERD.forEach((d, n) => {
    const h = R.deer[n], e = deerPose(d, h, t, n).e; if (e < DEER.leave[0] || e > 4) return;
    const off = [[DEER.leave[0], 0, 0, 1, -1], ...hooves(d, e).filter(q => q[0] > 0 && q[3])], was = h.trod || 0; h.trod = off.length;
    for (const [, x, y, , j] of off.slice(was)) for (let i = 0; i < (j < 0 ? 26 : 9); i++) { const a = Math.random(), b = Math.random(), c = Math.random(); R.thrown.push(leaf({ at: t, x: d.x + x + 3 * a, y: d.y + y + 2 * (b - 0.5), z: 0.3, vx: (4 + 34 * a) * d.k, vy: 26 * (b - 0.5), up: 8 + 34 * c, vf: 7 + 6 * b, drag: 1.7, wind: 1.6 + 2 * b, w: 6.28 * c, r: 0.42 + 0.34 * b, c: Math.floor(4 * a) })); }
    if (off.length > was) snd(() => play('needles', { gain: was ? 0.14 : 0.34, rate: 1.1 + 0.2 * Math.random() }));
  });
  R.gold *= Math.exp(-R.dt * (R.freed != null && t - R.freed < 0.35 ? 0.2 : 1.5));
  if (R.bits.length > 420) R.bits.splice(0, R.bits.length - 420);
  return R;
}
const bentNow = (S, R) => { const W = S.world; if (W.on) return W.bend; if (!R.let) return 0; const e = R.t - R.let[0]; return e > 3 ? 0 : TRUNK.bend * R.let[1] * Math.exp(-2.1 * e) * Math.cos(13 * e); };

const SEEN = 78;
export function ground(g, S, o, top, bottom, sx, sy, u) {
  const R = runOf(S, o), W = S.world, A = openPictures(PICS), lying = [];
  snowGlints(g, A, R.now, sx, sy, u, top, bottom);
  keep(() => {
    g.save(); g.globalCompositeOperation = 'darken'; g.imageSmoothingEnabled = true;
    for (const b of BIRCHES) {
      const y = rootY(b); if (y < top - 30 || y > bottom + 20) continue;
      const l = LOOKS[b.i], at = W.sp[b.i], [i, turn] = pose(b, at == null ? null : R.t - at), s = A.s['s' + l.name + PIC(i)]; if (!s) continue;
      g.save(); g.translate(sx(b.x0), sy(y)); if (turn) g.transform(1, 0, SUN[0] * 0, 1, 0, 0); g.drawImage(shade(s), s.x * l.k * u, s.y * l.k * u, s.w * l.k * u, s.h * l.k * u); g.restore();
    }
    { const s = A.s[W.heap ? 'spile1' : 'spile0']; if (s && HEAP.y > top - 30 && HEAP.y < bottom + 30) g.drawImage(shade(s), sx(HEAP.x + s.x), sy(HEAP.y + s.y), s.w * u, s.h * u); }
    const Rd = G.ride, s = A.s.strunk; if (s && Rd.y1 + 20 > top && Rd.y0 - 10 < bottom) { const im = shade(s), bent = bentNow(S, R); slices(s, (v0, v1) => { const f = v => { const t = clamp((v - 2) / (Rd.y1 - Rd.y0 + 4), 0, 1); return bent * t * t; }, a = f(v0), b = f(v1); g.drawImage(im, 0, (v0 - s.y) / s.h * im.height, im.width, (v1 - v0) / s.h * im.height, sx(50 + s.x - SUN[0] * a), sy(Rd.y0 + v0 - SUN[1] * a), s.w * u, (v1 - v0 - SUN[1] * (b - a)) * u + 0.6); }); }
    g.restore();
  }, null, []);
  if (top < DEEP + 24 && bottom > HERD[0].y - 6) keep(() => { g.save(); deerGround(g, shade(A.s.deershade), R.deer, R.t, R.now, sx, sy, u); g.restore(); }, null, []);
  if (S.air > 0 && W.up > 1.5 && !(S.down > 0)) keep(() => {
    const I = soft('shade'), z = W.up, X = sx(R.x + SUN[0] * z), Y = sy(R.y + SUN[1] * z), k = 1 + z * 0.02; if (!I) return;
    g.save(); g.globalCompositeOperation = 'darken'; g.translate(X, Y); g.rotate(Math.atan2(SUN[1], SUN[0])); for (const [x, w, h] of [[2, 10, 4.6], [3.5, 4.5, 8], [-2, 5, 6]]) for (let i = 0; i < 2; i++) g.drawImage(I, (x - w / 2 * k) * u, -h / 2 * k * u, w * k * u, h * k * u); g.restore();
  }, null, []);
  for (const b of BIRCHES) { const at = W.sp[b.i]; if (at == null || b.y0 < top - SEEN || b.y0 > bottom + SEEN) continue; const e = R.t - at; for (const q of falling(b, W)) if (e - q.late >= q.T) { const [x, y, , a] = leafAt(q, e - q.late); if (y > top - 2 && y < bottom + 2) lying.push([x, y - b.z0, a, q.r, q.c, 1]); } }
  { const s = A.s[W.heap ? 'pile1' : 'pile0']; if (s && HEAP.y > top - 30 && HEAP.y < bottom + 30) keep(() => { g.save(); g.translate(sx(HEAP.x), sy(HEAP.y)); drawSpr(g, s, u, 1); g.restore(); }, null, []); }
  for (const q of R.thrown) { const e = R.t - q.at; if (e >= q.T) { const [x, y, , a] = leafAt(q, e); if (y > top - 2 && y < bottom + 2) lying.push([x, y, a, q.r, q.c, 1]); } }
  keep(() => {
    if (lying.length) drawLeaves(g, lying, sx, sy, u);
    g.fillStyle = 'rgba(110,116,190,.20)'; g.beginPath(); for (const b of R.bits) { const [x, y, z, p] = bitAt(b, R.t); if (p >= 1 || z < 1 || y < top || y > bottom) continue; const r = b.r * 0.8 * (1 - p) * u, X = sx(x + z * SUN[0] * 0.5), Y = sy(y + z * SUN[1] * 0.5); g.moveTo(X + r, Y); g.ellipse(X, Y, r, r * 0.6, 0, 0, 7); } g.fill();
  }, null, []);
}
const slices = (s, f, n = 24) => { const d = s.h / n; for (let i = 0; i < n; i++) f(s.y + i * d, s.y + (i + 1) * d); };

const ALONG = once('along', () => { const o = [], R = G.ride; for (let y = R.y0 - 6; y <= R.y1 + 8; y += 1) o.push([y - R.y0 - midAt(y), clamp((y - R.y0) / (R.y1 - R.y0), 0, 1)]); return o; });
const alongAt = v => { let i = 0; while (i < ALONG.length - 1 && ALONG[i][0] < v) i++; return ALONG[i][1]; };
export function things(S, o, u, sx, sy, top, bottom, w, h) {
  const R = runOf(S, o), W = S.world, A = openPictures(PICS), out = [], live = !o.calm, t = R.now;
  for (const [x, y, name, k] of G.trees) {
    if (y < top - 3 || y > bottom + 42) continue;
    out.push({ y, real: g => { g.translate(sx(x), sy(y)); if (live) { lean(g, sx(x), sy(y), w, h); g.transform(1, 0, 0.010 * Math.sin(t * 1.1 + x * 0.3 + y * 0.05), 1, 0, 0); } drawSpr(g, A.s[name], u, k); } });
  }
  for (const b of BIRCHES) {
    const y = rootY(b), l = LOOKS[b.i]; if (y < top - 6 || y > bottom + RATIO * b.d + 6) continue;
    const at = W.sp[b.i], e = at == null ? null : R.t - at, [i, turn] = pose(b, e), s = A.s[l.name + PIC(i)];
    const by = e == null ? lerp(y, b.y1 - b.z1, clamp((R.x - b.x0) / (b.x1 - b.x0), 0, 1)) : y, u0 = R.under && R.under[b.i] != null ? R.t - R.under[b.i] : 9;
    out.push({ y: by, real: g => {
      g.translate(sx(b.x0), sy(y)); if (live && i === 9) lean(g, sx(b.x0), sy(y), w, h);
      const quiver = e == null && live ? 0.006 * Math.sin(t * 1.7 + b.i) + (u0 < 1.4 ? 0.035 * Math.exp(-3 * u0) * Math.sin(u0 * 24) : 0) : 0;
      if (turn || quiver) g.rotate(turn + quiver); drawSpr(g, s, u, l.k);
    } });
  }
  if (top < DEEP + 24 && bottom > HERD[0].y - 16) out.push(...deerThings(A.s.deer && A.s.deer.im, soft('snow'), R.deer, R.t, R.now, sx, sy, u));
  const Rd = G.ride, s = A.s.trunk;
  if (s && Rd.y1 + 8 > top && Rd.y0 - 12 < bottom) { const bent = bentNow(S, R); out.push({ y: Math.min(R.y, Rd.y1) - 0.5, real: g => { slices(s, (v0, v1) => { const f = v => bent * alongAt(v) ** 2, a = f(v0), b = f(v1); g.drawImage(s.im, 0, (v0 - s.y) / s.h * s.im.height, s.im.width, (v1 - v0) / s.h * s.im.height, sx(50 + s.x), sy(Rd.y0 + v0 + a), s.w * u, (v1 - v0 + b - a) * u + 0.6); }, 30); } }); }
  return out;
}

const pathAt = (P, t) => { let i = P.length - 1; while (i > 0 && P[i][2] > t) i--; const a = P[i], b = P[Math.min(P.length - 1, i + 1)], q = b[2] > a[2] ? clamp((t - a[2]) / (b[2] - a[2]), 0, 1) : 0; return [lerp(a[0], b[0], q), lerp(a[1], b[1], q)]; };
export function air(g, S, o, u, sx, sy, top, bottom, under = false) {
  if (under) return;
  const R = runOf(S, o), W = S.world, fly = [];
  const n = Math.round(clamp(R.gold, 0, 1.6) * 60);
  if (n > 0 && R.path.length > 2 && !(S.down > 0)) for (let i = 0; i < n; i++) { const h = hash(i * 13.7), h2 = hash(i * 5.9), f = (i + 0.5) / n, lag = 0.05 + 0.95 * f ** 0.8, [x, y] = pathAt(R.path, R.t - lag), wd = lerp(1.6, 7.5, f), a = R.t * (5 + 3 * h) + h2 * 6.28; fly.push([x + (h - 0.5) * 2 * wd + 0.7 * Math.sin(a), y - 1 - 9 * h2 * (0.3 + f) + 0.5 * Math.cos(a), a, (0.55 + 0.35 * h2) * (1 - 0.25 * f), Math.floor(hash(i * 3.1) * 3.99)]); }
  for (const b of BIRCHES) { const at = W.sp[b.i]; if (at == null || b.y0 < top - SEEN || b.y0 > bottom + SEEN) continue; const e = R.t - at; if (e > 9) continue; for (const q of falling(b, W)) { const k = e - q.late; if (k < 0 || k >= q.T) continue; const [x, y, z, a] = leafAt(q, k); fly.push([x, y - z - b.z0, a, q.r, q.c]); } }
  for (const q of R.thrown) { const e = R.t - q.at; if (e >= 0 && e < q.T) { const [x, y, z, a] = leafAt(q, e); fly.push([x, y - z, a, q.r, q.c]); } }
  if (R.burst && R.t - R.burst[0] < 4) { const e = R.t - R.burst[0]; for (let i = 0; i < 150; i++) { const h = hash(i * 3.3 + 7), h2 = hash(i * 8.1 + 2), h3 = hash(i * 5.7 + 9), a = 6.283 * h, v = 14 + 46 * h2, vz = 16 + 44 * h3 * h3, dr = 1.7, q = (1 - Math.exp(-dr * e)) / dr, z = Math.max(0, vz * q * 1.1 - 8.5 * e); if (z <= 0 && e > 0.3) continue; fly.push([R.burst[1] + Math.cos(a) * (2 + v * q) + Math.sin(e * 3 + i), R.burst[2] + Math.sin(a) * (1.5 + v * 0.6 * q) + 22 * q - z, e * (4 + 4 * h2) + a, 0.5 + 0.36 * h, i % 4]); } }
  const Y0 = G.ride.y1 + 6, Y1 = G.fin - 40;
  for (let i = 0; i < 46; i++) { const h = hash(i * 7.7 + 3), h2 = hash(i * 3.9 + 1), v = 9 + 5 * h, span = 120, q = (R.now * v + h2 * 977) % span, y = Y0 + (Y1 - Y0) * hash(i * 11.3), x = 4 + 92 * h + (span - q) * -0.35 + 3 * Math.sin(R.now * 1.6 + i), z = 70 * (1 - q / span); if (y - z < top - 3 || y - z > bottom + 3 || q > span * 0.98) continue; fly.push([x, y - z, R.now * (3 + 2 * h2) + i, 0.6 + 0.35 * h2, i % 4]); }
  keep(() => {
    const I = soft('snow');
    if (I) for (const b of R.bits) { const [x, y, z, p] = bitAt(b, R.t); if (p >= 1 || p < 0) continue; const Y = y - z; if (Y < top - 5 || Y > bottom + 5) continue; const r = b.r * (1 + 1.5 * p); g.globalAlpha = 0.8 * (1 - p); g.drawImage(I, sx(x) - r * u, sy(Y) - r * u, 2 * r * u, 2 * r * u); }
    g.globalAlpha = 1; drawLeaves(g, fly, sx, sy, u);
    const rush = clamp((S.sling || 0) / 0.32, 0, 1) * (S.down > 0 || S.ended ? 0 : 1);
    if (rush > 0.08) { g.lineCap = 'round'; g.strokeStyle = '#fffaf0'; const Y = R.y - (W.up || 0); for (let j = 0; j < 18; j++) { const h = hash(j * 4.3), c = (R.t * (2.2 + h) + h * 7) % 1, x = R.x + (j % 2 ? 1 : -1) * (4.5 + 15 * hash(j * 2.9)), y = Y + 32 - 80 * c, l = 6 + 10 * h; g.globalAlpha = 0.6 * rush * Math.sin(Math.PI * c); g.lineWidth = (0.2 + 0.3 * h) * u; g.beginPath(); g.moveTo(sx(x), sy(y)); g.lineTo(sx(x + (R.x - x) * 0.05), sy(y - l)); g.stroke(); } g.globalAlpha = 1; }
  }, null, []);
}

export const height = S => (S.air > 0 ? S.world.up || 0 : 0);
export const carried = S => (S.air > 0 ? 0 : S.world.up || 0);
export const stands = S => !(S.air > 0);
export const shadow = () => 'rgba(92,96,176,.55)';
export const over = S => (S.world.on || S.world.leap || S.world.hop ? 26 : 0);
export const floor = S => { const W = S.world, y = S.y; if (!W.hop || !(S.air > 0)) return 0; return y < G.ride.y0 ? heapAt(y, S.x - axisAt(y)) : backAt(y); };
export const lies = (x, y) => bankAt(x, y);
export function stance(S) {
  const W = S.world; if (S.down > 0) return null;
  const ln = clamp(S.vx / 62, -0.95, 0.95), hump = (x, c, w) => Math.max(0, 1 - ((x - c) / w) ** 2);
  if (W.hop && S.air > 0 && S.flight) { const q = clamp(1 - S.air / S.flight.air, 0, 1); return { lift: 0.3 * Math.sin(Math.PI * q), ln, cast: 1, trick: { ext: Math.max(hump(q, 0, 0.3), 0.7 * hump(q, 0.92, 0.28)), tuck: 0.7 * hump(q, 0.48, 0.34), arms: 0, spread: 0.4 * hump(q, 0.55, 0.45) } }; }
  if (W.on > 0) { const e = S.time - W.on, k = clamp(W.bend / TRUNK.bend, 0, 1); return { lift: 0, ln: 0.45 * (W.tilt || 0) + 0.10 * Math.sin(e * 6.5) * (0.4 + k), cast: 1, trick: { spread: ss(e / 0.25), absorb: Math.max(0.8 * (1 - ss(e / 0.35)), 0.75 * k * k) } }; }
  if (W.leap > 0 && S.air > 0 && S.flight) { const q = clamp(1 - S.air / S.flight.air, 0, 1); return { lift: 0.35 * Math.sin(Math.PI * q), ln: ln * 0.6, trick: { ext: hump(q, 0.06, 0.2) + 0.6 * hump(q, 0.95, 0.18), spread: ss(q / 0.15) * (1 - ss((q - 0.78) / 0.2)), tuck: 0.35 * hump(q, 0.7, 0.25) } }; }
  if (W.set > 0 && !W.sprung && !W.on && !W.off && !(S.air > 0)) return { lift: 0, ln, cast: 1, trick: { absorb: 0.85 * ss((S.time - W.set) / 0.12) } };
  return null;
}
export const lookUp = S => 0.85 * (S.world.up || 0) + (S.world.lag || 0);
export function lifted(S, x, y) { const R = G.ride; return y > R.y0 - 34 && y < R.y0 ? heapAt(y, x - axisAt(y)) : bankAt(x, y); }
