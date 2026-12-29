import { keep } from './slalompalette.js';
import { snowGlints } from './slalomglints.js';
import { play, loopAt } from '../core/sfx.js';
import { LOOK, lean } from './slalomdepth.js';
import { openPictures } from './slalompictures.js';
import { gateNow, postsOf } from './slalomgates.js';
import { bell, singing } from './slalomsong.js';
import { PICS, GATES, LAY as G } from './slalomgiantslay.js';
import { SOLID, LOAD, BACK, HOP, axisAt, bankAt, backAt, halfAt, thick, driftAt } from './slalomgiants.js';
import { allAt, seenAt, seenOn, standUp, through } from './slalomrise.js';
import { resting } from './slalomrest.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const drawSpr = (g, s, u, k) => s && g.drawImage(s.im, s.x * k * u, s.y * k * u, s.w * k * u, s.h * k * u);
const chime = (name, o) => (singing() ? undefined : play(name, o));
const snd = f => { try { f(); } catch {  } };
const RUST = ['#7a3018', '#a94f2a', '#cf7a45', '#eba86c', '#ffd9a4'];

const SOFT = {}, SHAPES = 4, sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const blot = (q, x, y, r, rgb, a) => { const f = q.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, `rgba(${rgb},${a})`); f.addColorStop(1, `rgba(${rgb},0)`); q.fillStyle = f; q.fillRect(x - r, y - r, 2 * r, 2 * r); };
function soft(name) {
  if (SOFT[name] || typeof document === 'undefined') return SOFT[name];
  let c, q;
  keep(() => {
    if (name === 'beam') {
      [c, q] = sheet(64, 256); const I = q.createImageData(64, 256);
      for (let y = 0; y < 256; y++) for (let x = 0; x < 64; x++) { const a = (x - 31.5) / 31.5, w = Math.max(0, 1 - a * a) ** 1.4 * (0.82 + 0.18 * Math.sin(x * 0.9)), v = y / 255, k = ss(v / 0.55) * (1 - ss((v - 0.62) / 0.38)), i = (y * 64 + x) * 4; I.data[i] = 255; I.data[i + 1] = 214; I.data[i + 2] = 150; I.data[i + 3] = 255 * w * k; }
      q.putImageData(I, 0, 0);
    } else if (name === 'dark') {
      [c, q] = sheet(32, 64); const I = q.createImageData(32, 64);
      for (let y = 0; y < 64; y++) for (let x = 0; x < 32; x++) { const v = y / 63, a = Math.abs(x - 15.5) / 15.5, k = lerp(0.62, 0.86, ss(v / 0.3)) * (1 - ss((v - 0.42) / 0.5)), i = (y * 32 + x) * 4; I.data[i] = 40; I.data[i + 1] = 19; I.data[i + 2] = 20; I.data[i + 3] = 255 * Math.min(0.94, k * (0.86 + 0.24 * a * a)); }
      q.putImageData(I, 0, 0);
    } else if (/^(snow|dust)/.test(name)) {
      const [light, shade, n] = name.startsWith('snow') ? ['255,253,250', '150,170,216', +name.slice(4)] : ['206,112,64', '126,58,36', +name.slice(4)], at = j => { const a = 6.283 * hash(n * 31 + j * 3.7), d = 27 * Math.sqrt(hash(n * 17 + j * 5.3)); return [48 + Math.cos(a) * d, 48 + Math.sin(a) * d * 0.85, 7 + 11 * hash(n * 13 + j * 9.1)]; };
      [c, q] = sheet(96, 96);
      for (let j = 0; j < 26; j++) { const [x, y, r] = at(j); blot(q, x + 2.5, y + 4, r * 1.1, shade, 0.3); }
      for (let j = 0; j < 26; j++) { const [x, y, r] = at(j); blot(q, x, y, r, light, 0.62); }
      q.globalCompositeOperation = 'destination-in'; const f = q.createRadialGradient(48, 48, 14, 48, 48, 46); f.addColorStop(0, '#000'); f.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = f; q.fillRect(0, 0, 96, 96);
    } else { [c, q] = sheet(64, 64); blot(q, 32, 32, 32, { shade: '150,172,220', blue: '98,121,168', gold: '255,206,140' }[name], 0.95); }
  }, null, []);
  return (SOFT[name] = c);
}
let DIM = null;
function dimmed(s) {
  if (!s || (DIM && DIM.of === s.im)) return s && DIM;
  let q = s; keep(() => { try { const [im, h] = sheet(s.im.width, s.im.height); h.drawImage(s.im, 0, 0); h.globalCompositeOperation = 'multiply'; h.fillStyle = 'rgb(176,194,234)'; h.fillRect(0, 0, im.width, im.height); h.globalCompositeOperation = 'destination-in'; h.drawImage(s.im, 0, 0); q = { im, w: s.w, h: s.h }; } catch {  } }, null, []);
  return (DIM = { ...q, of: s.im });
}
const cloud = (g, h, age, X, Y, w, h2 = w, dim = false) => {
  const s = dim ? dimmed(openPictures(PICS).s.powder) : openPictures(PICS).s.powder; if (!s) { g.drawImage(billow('snow', h), X - w, Y - h2, 2 * w, 2 * h2); return; }
  const c = s.im.width / 8, n = clamp(Math.floor(age * 8), 0, 7), v = Math.min(3, Math.floor(h * 4)); g.drawImage(s.im, n * c, v * c, c, c, X - w * 1.12, Y - h2 * 1.12, 2.24 * w, 2.24 * h2);
};
const shade = (g, draw) => { const was = g.globalCompositeOperation; g.globalCompositeOperation = 'darken'; draw(soft('blue')); g.globalCompositeOperation = was; };
const billow = (kind, h) => soft(kind + Math.min(SHAPES - 1, Math.floor(h * SHAPES)));
const RUNS = new WeakMap();
function runOf(S, o, anew) {
  const t = (S.time || 0) + (o.stop ? o.stop.t : 0);
  let R = RUNS.get(S);
  if (!R || t < R.t - 0.05) RUNS.set(S, R = { t, dt: 0, n: 0, path: [], seen: S.world.ev.length, bits: [], falls: new Map(), wait: [], veil: [], flags: [], shown: -1, dust: 0 });
  if (t !== R.t) { R.dt = Math.min(0.05, Math.max(0, t - R.t)); R.t = t; R.n++; } else if (anew) R.dt = 0;
  R.d = t - (o.back || 0);
  R.x = o.x; R.y = o.y; R.now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0;
  return see(S, R);
}
const NOTES = [0, 3, 5, 7, 10, 12, 15, 17];
const UP = 36;
const puffs = (R, t, n, f) => { for (let j = 0; j < n; j++) { const b = f(Math.random(), Math.random(), j); bit(R, b, t + (b.at || 0)); } };
function see(S, R) {
  const P = R.path; if (!P.length || R.d > P[P.length - 1][2] + 0.004) { P.push([R.x, R.y - upOf(S), R.d]); if (P.length > 240) P.shift(); }
  if (R.shown === R.n) return R; R.shown = R.n; R.flags = (S.gates || []).slice(S.next, S.next + 2).flatMap(postsOf).map(([x, y]) => [x + 1.5, y - 7]);
  const W = S.world, E = W.ev, T = SOLID, t = R.t;
  if (R.seen > E.length) R.seen = 0;
  const near = W.near && t - W.near[1] < 0.12 ? T[W.near[0]] : null, c = near ? W.near[2] : 0;
  if (near && R.dt > 0) puffs(R, t, Math.round(1 + 7 * c), (h, h2, j) => { const d = Math.hypot(R.x - near.x, R.y - near.y) || 1, nx = (R.x - near.x) / d, ny = (R.y - near.y) / d; return { x: R.x + (h - 0.5) * 3, y: R.y - 1 + h2 * 2, z: 0.5 + 2 * h, vx: nx * (18 + 46 * h) * c + (h2 - 0.5) * 10, vy: ny * (14 + 30 * h) * c + S.speed * 0.25, vz: 10 + 26 * h2 * c, r: 0.7 + 1.5 * h, life: 0.5 + 0.7 * h, c: 1 + Math.floor(4 * h2), kind: j % 3 ? 'dust' : j % 2 ? 'fleck' : 'snow', g: 44 }; });
  if (R.buried != null && t - R.buried < 0.7 && R.dt > 0 && !(S.down > 0)) { const k = 1 - (t - R.buried) / 0.7; puffs(R, t, Math.ceil(5 * k), (h, h2, j) => ({ x: R.x + (h - 0.5) * 3.4, y: R.y - 1 - 2 * h2, z: 1 + 3 * h, vx: (h2 - 0.5) * 9, vy: S.speed * 0.35, vz: 2 + 5 * h2, r: j % 3 ? 0.08 + 0.18 * h2 * h2 : 0.5 + 0.7 * h2, a: 0.8 * k, life: j % 3 ? 0.6 : 0.3 + 0.25 * h, kind: j % 3 ? 'grain' : 'snow', g: 30, drag: 2.2 })); }
  if (W.on && R.dt > 0 && S.speed > 30) puffs(R, t, 2, (h, h2, j) => ({ x: R.x + (h - 0.5) * 2.4, y: R.y - 1.5, z: W.up, vx: (h - 0.5) * 40, vy: 4 * h2, vz: 3 + 9 * h2, r: j ? 0.7 + 0.9 * h2 : 0.08 + 0.1 * h2, life: j ? 0.3 + 0.3 * h : 0.9, kind: j ? 'snow' : 'grain', g: 40, d: UP }));
  while (R.wait.length && R.y >= R.wait[0][0]) R.wait.shift()[1](t);
  for (; R.seen < E.length; R.seen++) {
    const [at, k, a, b, d] = E[R.seen]; if (t - at > 1.5) continue;
    if (k === 'w') { R.falls.set(a, t); snd(() => { play('silk', { gain: 0.8, rate: 0.7, lp: 2200 }); play('snowfall', { gain: 0.8, delay: 0.25, rate: 0.8 }); }); }
    else if (k === 'W') { R.whip = t; R.n0 = (R.n0 || 0) + 1; const n = NOTES[Math.min(NOTES.length - 1, R.n0)]; snd(() => { play('silk', { gain: 1.3, rate: 1.05, lp: 5200 }); if (bell(4 + R.n0, { vel: 0.6 })) bell(6 + R.n0, { vel: 0.4, after: 0.09 }); else { play('medal', { gain: 0.42, rate: 0.5 * 2 ** (n / 12), lp: 4600 }); play('medal', { gain: 0.26, delay: 0.09, rate: 0.75 * 2 ** (n / 12), lp: 4200 }); } }); }
    else if (k === 'l' && R.buried === t) {  }
    else if (k === 's' || k === 'l') { puffs(R, t, 30, (h, h2, j) => ({ x: a + (h - 0.5) * 6, y: b - 6 * h2, z: 2 + 5 * h, vx: (h - 0.5) * 56, vy: 20 + 40 * h2, vz: 14 * h2, r: 0.5 + h, life: 0.7 + 0.9 * h, c: Math.floor(5 * h2), kind: j % 4 ? 'fleck' : 'dust' })); if (k === 's') snd(() => { play('barkscrape', { gain: 1.1, rate: 0.95 + 0.1 * Math.random() }); play('trunk2', { gain: 0.4, rate: 0.7 }); }); }
    else if (k === 'x') { snd(() => { play('trunk1', { gain: 1.1, rate: 0.62 }); play('snowfall', { gain: 1.1, delay: 0.15, rate: 0.7 }); }); R.falls.set(a, t - 0.1); }
    else if (k === 'hollow' || k === 'door') {
      const [x0, y0] = k === 'door' ? [G.log.door, G.log.y + 9] : [G.hol.x, G.hol.y + G.hol.r]; snd(() => { play('silk', { gain: 1.2, rate: 0.5, lp: 1200 }); play('mist', { gain: 0.8, rate: 0.7, lp: 1800 }); });
      R.wait.push([y0, now => {
        R.out = [now, x0, y0 + 12]; if (k === 'hollow') R.falls.set(4, now + 0.1);
        snd(() => { for (let j = 0; j < 4; j++) chime('medal', { delay: j * 0.07, gain: 0.12, rate: 2.2 + 0.5 * hash(j * 7), lp: 9000 }); });
        puffs(R, now, 26, (h, h2, j) => ({ x: x0 + (h - 0.5) * 9, y: y0 - 2, z: 1 + 5 * h2, vx: (h - 0.5) * 30, vy: 34 + 46 * h2, vz: 9 * h2, r: 0.7 + 0.9 * h, life: 0.5 + 0.5 * h, c: 1 + Math.floor(4 * h), kind: j % 3 ? 'fleck' : 'dust' }));
      }]);
    }
    else if (k === 'over') snd(() => play('mist', { gain: 0.8, rate: 0.8 }));
    else if (k === 'tap') snd(() => play('silk', { gain: 0.35, rate: 1.5, lp: 3000 }));
    else if (k === 'hop') { throwSnow(R, t, { x: R.x, y: R.y - 2, z: W.up, wide: 4, out: 34, along: 8, up: 16, r: 1.5, n: 12, d: UP }); snd(() => { play('silk', { gain: 1.1, rate: 0.85, lp: 3200 }); play('mist', { gain: 0.5, rate: 1.7 }); }); }
    else if (k === 'shed') { throwSnow(R, t, { x: R.x - a * 2, y: R.y, z: W.up, wide: 3, out: 22, along: 12, up: 9, r: 1.3, n: 9, side: -a, d: UP }); snd(() => play('silk', { gain: 0.6, rate: 0.75, lp: 2000 })); }
    else if (k === 'on') {
      throwSnow(R, t, { x: R.x, y: R.y, z: W.up, wide: 3, out: 30, along: S.speed * 0.4, up: 13, r: 1.6, n: 14, d: UP });
      puffs(R, t, 70, (h, h2, j) => { const sd = j % 2 ? 1 : -1, y = R.y - 7 + 26 * h, big = j % 7 === 0; return { x: axisAt(y) + sd * (thick(y) - 1 + 2.5 * h2), y, z: W.up * 0.72, vx: sd * (4 + 13 * h2), vy: 5 * h, vz: 3 * h2 - 2, r: big ? 1.8 + 1.4 * h : 0.07 + 0.17 * h * h, life: big ? 0.45 + 0.25 * h2 : 0.7 + 0.5 * h2, kind: big ? 'snow' : 'grain', g: 58, drag: 0.8, d: UP }; });
      snd(() => { play('trunk2', { gain: 0.5, rate: 0.55, lp: 900 }); play('silk', { gain: 0.7, rate: 0.6, lp: 1600 }); });
    }
    else if (k === 'stub') { puffs(R, t, 26, (h, h2, j) => ({ x: R.x + (h - 0.5) * 3, y: R.y + 2, z: W.up + 1, vx: (h - 0.5) * 70, vy: 30 * h2, vz: 12 + 22 * h2, r: 0.6 + 1.2 * h, life: 0.5 + 0.5 * h, c: 1 + Math.floor(4 * h), kind: j % 2 ? 'snow' : 'fleck', g: 46, d: UP })); snd(() => play('trunk1', { gain: 0.9, rate: 0.9 })); }
    else if (k === 'close') snd(() => play('silk', { gain: 0.7, rate: 1.2, lp: 4000 }));
    else if (k === 'off') { throwSnow(R, t, { x: R.x, y: R.y + 1, z: W.up, wide: 4, out: 34, along: 18, up: 12, r: 2, n: 16, side: a, d: UP }); snd(() => { play('barkscrape', { gain: 0.6, rate: 1.1 }); play('snowfall', { gain: 1, delay: 0.3, rate: 1 }); }); }
    else if (k === 'leap') { R.leap = t; puffs(R, t, 90, (h, h2, j) => { const big = j % 6 === 0; return { x: R.x + (h - 0.5) * 15, y: R.y + 2.5 * h2, z: W.up - 1, vx: (h - 0.5) * 16, vy: 3 + 16 * h2, vz: 7 * hash(j) - 1, r: big ? 1.3 + 1.6 * h2 : 0.07 + 0.2 * h2 * h2, life: big ? 0.45 + 0.35 * h : 1.1, kind: big ? 'snow' : 'grain', g: 54, drag: 0.7, d: UP }; });
      snd(() => { play('silk', { gain: 1.4, rate: 0.55, lp: 1800 }); play('mist', { gain: 0.8, delay: 0.15, rate: 1.3 }); }); }
    else if (k === 'thump') {
      R.thump = t; throwSnow(R, t, { x: a, y: b, z: 0.5, wide: 5, out: 46, along: 40, up: 30, r: 2.8, n: 26 });
      G.big.forEach(([, y], i) => { const q = y - b; if (q > -90 && q < 420) R.falls.set(i, t + 0.1 + Math.max(0, q) / 260 + 0.25 * hash(i * 3.3)); });
      snd(() => { play('trunk1', { gain: 1.2, rate: 0.42, lp: 500 }); play('snowfall', { gain: 1.2, delay: 0.3, rate: 0.75 }); play('snowfall', { gain: 1, delay: 0.9, rate: 0.6 }); });
    }
    else if (k === 'drop') snd(() => play('mist', { gain: 0.5, delay: 0.35, rate: 1.6 }));
    else if (k === 'plump') {
      const [x, y, r] = G.loads[a];
      puffs(R, t, 30, (h, h2, j) => { const q = 6.283 * (j * 0.618 + 0.3 * h), k = 0.5 + 0.5 * Math.sin(q * 2 + a * 2.1) * Math.sin(q * 3 + a), high = j % 7 === 0, far = (12 + 34 * h2) * (0.55 + 0.7 * k); return { x: x + Math.cos(q) * r * (0.55 + 0.4 * h), y: y + Math.sin(q) * r * (0.45 + 0.3 * h), z: 0.4 + 2 * h2, vx: Math.cos(q) * far + 5, vy: Math.sin(q) * far * 0.72, vz: high ? 16 + 20 * h : 3 + 6 * h, r: (high ? 2.2 : 0.8) + 2.3 * h * h, a: high ? 0.4 : 0.75, life: high ? 0.7 + 0.5 * h2 : 0.4 + 0.45 * h2, kind: 'snow', g: high ? 15 : 7, drag: high ? 1.9 : 2.7, at: 0.16 * h2 * h, d: Math.sin(q) > 0.2 ? 6 : -4 }; });
      throwSnow(R, t, { x, y: y + 2, z: 2, wide: r * 0.8, out: 34, along: 4, up: 26, r: 1.2, n: 10, d: 6 });
      snd(() => { play('snowfall', { gain: 1.4, rate: 0.55 }); play('trunk2', { gain: 0.7, rate: 0.4, lp: 400 }); play('snowfall', { gain: 0.7, delay: 0.32, rate: 0.8 }); });
    }
    else if (k === 'hit') {
      const full = E[R.seen][5], [x, y, r] = G.loads[a]; R.buried = t;
      if (full) {
        throwSnow(R, t, { x: b, y: d + 2, z: 3, wide: 5, out: 46, along: 44, up: 40, r: 2.5, n: 26, d: 14 });
        puffs(R, t, 24, (h, h2, j) => ({ x: x + (h - 0.5) * r * 1.3, y: y - r * (0.75 - 0.95 * hash(j * 7.9)), z: 1 + 4 * h2, at: 0.13 * hash(j * 4.3), vx: (h - 0.5) * 50, vy: 12 + 26 * h2, vz: 16 + 24 * hash(j * 3.1), r: 0.3 + 0.75 * h2 * h2, life: 7 + h, kind: 'lump', c: j % 6, turn: 8 + 16 * h, g: 74, drag: 0.35, d: 16 }));
        snd(() => { play('snowfall', { gain: 1.5, rate: 0.9 }); play('mist', { gain: 1, rate: 0.6 }); play('trunk2', { gain: 0.8, rate: 0.5, lp: 600 }); });
      } else {
        const sd = Math.sign(b - x) || 1; throwSnow(R, t, { x: b - sd * 2.5, y: d, z: 2, wide: 2.5, out: 30, along: 3, up: 26, r: 1.5, n: 10, side: sd, d: -2 });
        puffs(R, t, 9, (h, h2, j) => ({ x: b - sd * 2 * h, y: d + 2 * h2, z: 1 + 2 * h2, vx: sd * (8 + 20 * h), vy: 12 + 22 * h2, vz: 12 + 14 * h, r: 0.22 + 0.4 * h2 * h2, life: 7 + h, kind: 'lump', c: j % 5, turn: 8 + 14 * h, g: 74, drag: 0.4, d: 8 }));
        snd(() => { play('snowfall', { gain: 1.1, rate: 1.15 }); play('mist', { gain: 0.6, rate: 0.9 }); });
      }
    }
    else if (k === 'near' || k === 'gap') {
      for (const sd of k === 'gap' ? [-1, 1] : [-b]) puffs(R, t, 26, (h, h2, j) => ({ x: R.x + sd * (3 + 4 * h), y: R.y - 7 + 9 * h2, z: 1 + 4 * h, vx: -sd * (6 + 16 * h2), vy: 20 + 46 * h * h2, vz: 6 + 12 * h2, r: j % 3 ? 0.08 + 0.16 * h2 : 0.7 + 1.2 * h2, life: 0.55 + 0.6 * h, kind: j % 3 ? 'grain' : 'snow', g: 30, drag: 1.3, at: 0.12 * h, d: -3 }));
      snd(() => { play('silk', { gain: k === 'gap' ? 1.5 : 1.1, rate: k === 'gap' ? 0.95 : 1.15, lp: 5000 }); if (k === 'gap') play('snowfall', { gain: 0.7, rate: 1.3 }); });
    }
  }
  const want = R.whip != null && t - R.whip < 1.5 ? 6 * (1 - (t - R.whip) / 1.5) ** 0.6 : 0;
  R.dust += (want - R.dust) * Math.min(1, R.dt * (want > R.dust ? 12 : 8));
  if (R.bits.length) R.bits = R.bits.filter(b => t - b.at < b.life).slice(-700);
  snd(() => { if (near || W.brushing) { loopAt('barkbrush', near ? 0.35 + 0.6 * c : 0, 5200, near ? 0.05 : 0.25); W.brushing = !!near; } });
  return R;
}
const bit = (R, b, t) => R.bits.push({ ...b, at: t });
function throwSnow(R, t, { x, y, z, wide, out, along, up, r, n, side = 0, d = 0 }) {
  puffs(R, t, 4 * n, (h, h2, j) => {
    const big = j < n, a = 6.283 * h, q = Math.sqrt(h2) * out * (big ? 0.62 : 1.25), cx = Math.cos(a), w = wide * Math.sqrt(hash(j * 3.3 + h));
    return { x: x + cx * w, y: y + Math.sin(a) * w * 0.7, z, vx: (side ? side * Math.abs(cx) : cx) * q, vy: Math.sin(a) * q * 0.7 + along * (0.4 + 0.6 * h2), vz: up * (big ? 0.45 * hash(j) : 0.35 + 0.65 * hash(j * 1.7)), r: big ? r * (0.7 + 0.8 * hash(j * 2.1)) : 0.07 + 0.2 * hash(j * 2.9) ** 2, life: big ? 0.4 + 0.55 * hash(j * 4.7) : 0.5 + 0.6 * hash(j * 5.9), kind: big ? 'snow' : 'grain', g: big ? 26 : 62, drag: big ? 2.6 : 1.1, d };
  });
}
function bitAt(b, t) {
  const e = t - b.at, dr = b.drag ?? 1.6, gr = b.g ?? 16, dn = b.kind === 'lump' ? downAt(b) : 99, q = e < dn ? (1 - Math.exp(-dr * e)) / dr : (1 - Math.exp(-dr * dn)) / dr + Math.exp(-dr * dn) * (1 - Math.exp(-9 * (e - dn))) / 9;
  return [b.x + b.vx * q, b.y + b.vy * q, Math.max(0, b.z + b.vz * e - 0.5 * gr * e * e), e / b.life];
}
const downAt = b => (b.vz + Math.sqrt(b.vz * b.vz + 2 * b.g * b.z)) / b.g;

const POOLS = new Map(), POOL = 8, SUNNY = [251, 236, 222];
function poolAt(A, x0, y0, z) {
  const key = `${x0}|${y0}`; if (POOLS.has(key)) return POOLS.get(key);
  const M = A.M, im = A.s.gatesun && A.s.gatesun.im, [ax, ay, p] = GATES.sun; if (!im || typeof document === 'undefined') return null;
  const X = x0 + ax * z, Y = y0 + ay * z, wu = im.width / p * z, hu = im.height / p * z, w = Math.round(wu * POOL), h = Math.round(hu * POOL), rows = [];
  for (let i = Math.max(0, Math.floor((Y - M.y0) / M.strip)); i < M.n && M.y0 + i * M.strip < Y + hu; i++) { if (!A.g[i]) return null; rows.push(i); }
  let c = null;
  try {
    const at = (q, k) => { for (const i of rows) q.drawImage(A.g[i], (M.x0 - X) * k, (M.y0 + i * M.strip - Y) * k, (M.x1 - M.x0) * k, A.g[i].height / M.p * k); }, few = 0.5, fw = Math.ceil(wu * few) + 1, fh = Math.ceil(hu * few) + 1;
    const [, r] = sheet(fw, fh); r.imageSmoothingQuality = 'high'; at(r, few); const F = r.getImageData(0, 0, fw, fh).data, near = new Float32Array(fw * fh * 4);
    for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) {
      let R = 0, G_ = 0, B = 0, n = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const k = (clamp(y + j, 0, fh - 1) * fw + clamp(x + i, 0, fw - 1)) * 4; if (F[k + 3] < 250) continue; R += F[k]; G_ += F[k + 1]; B += F[k + 2]; n++; }
      const o = (y * fw + x) * 4, shade = n ? ss((B / Math.max(1, R) - 0.99) / 0.2) : 0; [R, G_, B].forEach((v, i) => { near[o + i] = n ? 1 + shade * (clamp(SUNNY[i] / Math.max(1, v / n), 1, 3.4) - 1) : 1; }); near[o + 3] = shade;
    }
    const [m, mq] = sheet(w, h); mq.drawImage(im, 0, 0, w, h); const lit = mq.getImageData(0, 0, w, h).data;
    const [d, q] = sheet(w, h); at(q, POOL); const I = q.getImageData(0, 0, w, h), D = I.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 4, fx = clamp(x / POOL * few - 0.5, 0, fw - 1.001), fy = clamp(y / POOL * few - 0.5, 0, fh - 1.001), x1 = Math.floor(fx), y1 = Math.floor(fy), qx = fx - x1, qy = fy - y1, k = (y1 * fw + x1) * 4;
      const mix = i => (near[k + i] * (1 - qx) + near[k + 4 + i] * qx) * (1 - qy) + (near[k + fw * 4 + i] * (1 - qx) + near[k + fw * 4 + 4 + i] * qx) * qy;
      for (let i = 0; i < 3; i++) D[o + i] = Math.min(D[o + i] * mix(i), Math.max(D[o + i], SUNNY[i] + 3));
      D[o + 3] = lit[o + 3] * Math.min(1, 1.6 * mix(3)) * Math.min(1, D[o + 3] / 255);
    }
    q.putImageData(I, 0, 0); c = { im: d, x: X, y: Y, w: wu, h: hu }; m.width = 0;
  } catch {  }
  POOLS.set(key, c); if (POOLS.size > 9) POOLS.delete(POOLS.keys().next().value);
  return c;
}
function sunPools(g, S, A, t, top, bottom, sx, sy, u) {
  const spots = q => (q.kind === 'single' ? [[q.pole + q.pass * 14, 0.7]] : [q, q.alt, q.alt2].filter(Boolean).map(a => [a.x, 1])); let made = 0;
  for (let i = Math.max(0, S.next - 1); i < Math.min(S.gates.length, S.next + 3); i++) {
    const q = S.gates[i], w = gateNow(S, q).w; if (q.y < top - 24 || q.y > bottom + 40) continue;
    for (const [x, z] of spots(q)) { const had = POOLS.has(`${x}|${q.y}`); if (!had && w <= 0.01 && made++) continue; const P = poolAt(A, x, q.y, z); if (P && w > 0.01) { g.globalAlpha = w * (0.95 + 0.05 * Math.sin(t * 1.7)); g.drawImage(P.im, sx(P.x), sy(P.y), P.w * u, P.h * u); } }
  }
  g.globalAlpha = 1;
}

const beamSpots = () => G.beams || [];
export function ground(g, S, o, top, bottom, sx, sy, u) {
  const R = runOf(S, o, true), W = S.world, A = openPictures(PICS);
  keep(() => {
    sunPools(g, S, A, R.d, top, bottom, sx, sy, u);
    if (R.out && R.t - R.out[0] < 0.9) { const e = R.t - R.out[0], k = 0.5 * ss(e / 0.1) * (1 - ss((e - 0.15) / 0.75)), r = 30 * u; if (k > 0.01) { g.save(); g.translate(sx(R.out[1]), sy(R.out[2])); g.scale(1, 0.72); g.globalAlpha = k; g.drawImage(soft('gold'), -r, -r, 2 * r, 2 * r); g.restore(); } }
  }, null, []);
  snowGlints(g, A, R.now, sx, sy, u, top, bottom);
  G.loads.forEach(([x, y, r], i) => {
    const q = W.load[i]; if (!q || y < top - 60 || y > bottom + 16) return; const e = R.d - q.hit; if (e > GROW) return;
    keep(() => {
      shade(g, J => {
      const p = clamp((R.d - q.at) / LOAD.warn, 0, 1), a = 0.3 * ss(p * 1.5) * (1 - ss(e / 0.35));
      if (a > 0.01) for (let j = 0; j < 11; j++) { const h = hash(i * 13 + j * 4.7), h2 = hash(i * 7 + j * 9.1), n = 6.283 * j * 0.618, w = r * (0.45 + 0.65 * h) * u, far = r * 0.8 * Math.sqrt(h2) * (1.5 - 0.5 * p); g.globalAlpha = a; g.drawImage(J, sx(x + Math.cos(n) * far + (1 - p) * 9) - w, sy(y + Math.sin(n) * far * 0.75 + (1 - p) * 6) - w * 0.7, 2 * w, 1.4 * w); }
      const T = startOf(i)[3]; g.globalAlpha = 1; for (let j = 0; j < 14; j++) { const h = hash(i * 7 + j * 3.1), h2 = hash(i * 15 + j * 7.7), p = (e + T - 0.04 - 0.55 * h) / T; if (p <= 0 || p >= 1) continue; const [cx, cy, z] = fallAt(i, p, 8 * (h2 - 0.5), 0, r * (h2 - 0.5), 0), w = r * (0.75 + 0.012 * z) * u; g.globalAlpha = 0.4 * Math.min(1, p * 5) * (0.35 + 0.65 * p); g.drawImage(J, sx(cx + SUNK[0] * z) - w, sy(cy + SUNK[1] * z) - w * 0.7, 2 * w, 1.4 * w); }
      for (const v of lumpsOf(i)) { if (v.s < 0.6) continue; const [lx, ly, z] = lumpAt(v, i, e); if (z == null || z > 62) continue; const w = v.s * 2.1 * (1 + z / 40) * u; g.globalAlpha = 0.5 * (1 - z / 62); g.drawImage(J, sx(lx + SUNK[0] * z) - w, sy(ly + SUNK[1] * z) - w * 0.7, 2 * w, 1.4 * w); }
      });
      g.globalAlpha = 1;
    }, null, []);
  });
  G.loads.forEach(([x, y, r], i) => { const q = W.load[i], e = q ? R.d - q.hit : -1; if (e > 0 && y > top - 24 && y < bottom + 24) heapShade(g, A, R, i, x, y, r, e, q.over ? R.d - q.on : -1, sx, sy, u); });
  keep(() => shade(g, J => { for (const b of R.bits) { if (b.kind === 'fleck' || b.kind === 'grain' || b.kind === 'lump' || b.d > 9) continue; const [x, y, z, p] = bitAt(b, R.d); if (p >= 1 || p < 0 || z < 1 || y < top || y > bottom) continue; const r = b.r * (1.2 + 1.4 * p) * u; g.globalAlpha = 0.2 * (1 - p); g.drawImage(J, sx(x + z * 0.7) - r, sy(y + z * 0.4) - r * 0.6, 2 * r, 1.2 * r); } g.globalAlpha = 1; }), null, []);
}

export function things(S, o, u, sx, sy, top, bottom, w, h) {
  const R = runOf(S, o), W = S.world, A = openPictures(PICS), out = [], live = !o.calm, t = R.now;
  for (const [x, y, name, k] of G.trees) {
    if (y < top - 8 || y > bottom + 34) continue;
    out.push({ y, real: g => { if (live && !LOOK.eye) { const X = sx(x), Y = sy(y); g.translate(X, Y); lean(g, X, Y, w, h); g.translate(-X, -Y); } if (live) rock(g, sx(x), sy(y), 0.014 * Math.sin(t * 1.2 + x * 0.3 + y * 0.05)); standUp(g, sized(A.s[name], k), x, y, u, sx, sy); } });
  }
  const shake = R.thump != null ? Math.max(0, R.d - R.thump) : 9;
  const gives = G.loads.map((q, j) => (W.load[j] ? R.d - W.load[j].at : -1));
  G.big.forEach(([x, y, name, k], i) => {
    if (y < top - 26 || y > bottom + 126) return;
    if (name === 's8') out.push({ y: y + 10.9, real: g => { allAt(g, 0, sx, sy); const D = soft('dark'); if (D) g.drawImage(D, sx(x - 9.5), sy(y - 14.5), 19 * u, 36 * u); } });
    const own = G.loads.findIndex(q => q[4] === i), veil = R.veil[i] = clamp((R.veil[i] || 0) + (live && S.started && !(S.air > 0) && [0, 0.13, 0.26, 0.4, 0.54].some(q => behind(seenOn(x, y, R.x + q * (S.vx || 0), R.y + q * S.speed, trunkAt), k, name === 's8' ? 34 : 3)) ? 5 : -4) * R.dt, 0, 1);
    out.push({ y: y + (name === 's8' ? 11 : 0), real: g => { const e = shake - Math.abs(y - R.y) / 500; if (live && e > 0 && e < 1.6) rock(g, sx(x), sy(y), 0.012 * Math.sin(e * 24 + i) * Math.exp(-e * 2.6)); if (live && own >= 0 && gives[own] > 0) rock(g, sx(x), sy(y), shed(gives[own], x), sprung(gives[own])); through(g, sx(R.x + 0.06 * (S.vx || 0)), sy(R.y + 3), 18 * u, ss(veil), q => { const gone = own >= 0 ? ss((gives[own] - 0.1) / 0.18) : 0, bare = gone > 0 && bareOf(A, name), a = q.globalAlpha; if (gone < 1 || !bare) standUp(q, sized(A.s[name], k), x, y, u, sx, sy, 0, trunkAt); if (bare) { q.globalAlpha = a * gone; standUp(q, sized(bare, k), x, y, u, sx, sy, 0, trunkAt); q.globalAlpha = a; } }); } });
    if (own >= 0 && gives[own] > 0 && gives[own] < 3) out.push({ y: y + 4, real: g => crownFall(g, x, y, k, gives[own], i, sx, sy, u, true) });
    const at = R.falls.get(i); if (at != null && R.d - at < 3 && R.d > at) out.push({ y: y + 4, real: g => crownFall(g, x, y, k, R.d - at, i, sx, sy, u) });
  });
  const L = G.log; if (L.y > top - 20 && L.y < bottom + 40) out.push({ y: L.y + 10, real: g => { const s = A.s.log; if (s && LOOK.eye) g.drawImage(s.im, 0, 0, s.im.width, s.im.height * SNOWY / s.h, sx(s.x), sy(L.y + s.y), s.w * u, SNOWY * u); standUp(g, s, 0, L.y, u, sx, sy, 0, v => Math.max(0, L.r - v / 2)); } });
  G.loads.forEach(([x, y, r], i) => {
    if (y < top - 24 || y > bottom + 130) return; const q = W.load[i], e = q ? R.d - q.hit : -99;
    if (e > 0) out.push({ y: q.over || Math.abs(R.x - x) > 0.8 * r ? y - 1.3 * r : y + 1, real: g => heapUp(g, A, R, i, x, y, r, e, q.over ? R.d - q.on : -1, sx, sy, u) });
    if (q && e < DONE) out.push({ y: y + 40, real: g => loadFall(g, A.s.lumps, i, e, R, sx, sy, u) });
  });
  thrown(out, R, top, bottom, sx, sy, u);
  const Y = R.y + over(S) - 0.03; out.push({ y: Y, real: g => { trail(g, S, R, sx, sy, u); wind(g, S, R, o.rush || 0, sx, sy, u); } });
  return out;
}
function rock(g, X, Y, a, tall = 1) { g.translate(X, Y); g.transform(1, 0, a, tall, 0, 0); g.translate(-X, -Y); }
const shed = (e, x) => (x < 50 ? 1 : -1) * 0.02 * Math.exp(-e * 1.9) * Math.sin(e * 11) + 0.003 * Math.sin(e * 46) * (1 - ss((e - 0.35) / 0.4));
const sprung = e => 1 - 0.012 * ss(e / 0.1) * Math.exp(-Math.max(0, e - 0.1) * 5) * Math.cos(Math.max(0, e - 0.1) * 16);
const trunkAt = v => { const h = Math.max(0, -v); return h < 28 ? h * h / 56 : h - 14; };
const BARE = new Map();
function bareOf(A, name) {
  const s = A.s[name], c = A.s['c' + name.slice(1)], had = BARE.get(name); if (!s || !c) return null; if (had && had.of === s.im) return had;
  let q = null; try { const [im, h] = sheet(s.im.width, s.im.height), k = s.im.width / s.w, cut = (c.y + c.h - s.y) * k; keep(() => { h.drawImage(s.im, 0, cut, s.im.width, s.im.height - cut, 0, cut, s.im.width, s.im.height - cut); h.drawImage(c.im, (c.x - s.x) * k, (c.y - s.y) * k, c.w * k, c.h * k); }, null, []); q = { ...s, im, of: s.im }; } catch {  }
  BARE.set(name, q); return q;
}
const sized = (s, k) => s && { im: s.im, x: s.x * k, y: s.y * k, w: s.w * k, h: s.h * k };
function behind(at, k, low) { const up = -at[1] / k, a = Math.abs(at[0]) / k; return up > low && up < 118 && a < (up > 108 ? 13 : up > 98 ? 17 : up > 44 ? 21 : 13); }
const HIGH = 73, FALL = 1, GROW = 0.8, DONE = 2.4, SUNK = [1.15, 0.8], DUSK = [null, [0, 1, 3, 8], 1, [0.57, -0.82, 4.5, 8], 1];
const HITS = [[0, 0.4], [0.1, 0.26], [0.22, 0.2], [0.38, 0.14]];
const FALLS = [];
function lumpsOf(i) {
  return FALLS[i] || (FALLS[i] = Array.from({ length: 27 }, (_, j) => {
    const h = n => hash(i * 31.7 + j * 7.3 + n * 3.9), a = 6.283 * h(1), far = Math.sqrt(h(2)), late = j < 9 ? 0.016 * j : j < 21 ? 0.05 + 0.24 * h(3) : 0.2 + 0.34 * h(3) ** 1.5;
    return { s: j < 9 ? 0.75 + 0.55 * h(4) : 0.3 + 0.6 * h(4) ** 1.4, kind: j % 8 === 5 ? 4 + (j >> 3) % 2 : j % 4, late, dx: Math.cos(a) * far, dy: Math.sin(a) * far, turn: (h(6) < 0.5 ? -1 : 1) * (0.6 + 1.5 * h(8)) / (j < 9 ? 1.5 : 1), at: h(7) };
  }));
}
const startOf = i => { const [, , , , n, up, out] = G.loads[i], [x, y] = G.big[n]; return [x + (x < 50 ? out : -out), y - 14, up - 14, FALL * Math.sqrt((up - 14) / HIGH)]; };
function fallAt(i, p, dx, dy, ex, ey) { const [x, y] = G.loads[i], [x0, y0, z0] = startOf(i), k = clamp(p, 0, 1) ** 1.6; return [lerp(x0 + dx, x + ex, k), lerp(y0 + dy, y + ey, k), z0 * (1 - p * p)]; }
function lumpAt(v, i, e) {
  const r = G.loads[i][2], T = startOf(i)[3], p = (e - v.late * GROW + T) / T; if (p <= 0 || p >= 1) return [0, 0, null, 0];
  const at = fallAt(i, p, v.dx * 6.5, v.dy * 6, v.dx * r * 0.74, v.dy * r * 0.66 - 1); at.push(p); return at;
}
const cell = (g, s, row, n, X, Y, w) => { const c = s.im.width / 8, q = ((n % 8) + 8) % 8; g.drawImage(s.im, q * c, row * c, c, c, X - w, Y - w, 2 * w, 2 * w); };
const HALF = 3.3;
function loadFall(g, s, i, e, R, sx, sy, u) {
  const r = G.loads[i][2], [x0, y0, tall, T] = startOf(i), side = x0 < 50 ? 1 : -1, now = e + T;
  const near = (X, Y) => (0.3 + 0.7 * ss((Math.hypot(X - R.x, Y - R.y + 2) - 7) / 9)) * R.flags.reduce((n, q) => n * (0.35 + 0.65 * ss((Math.hypot(X - q[0], Y - q[1]) - 3) / 5)), 1);
  const at = (h, age, a, x, y, z, w, tallr = 1, dim = false) => { const [X, Y, K] = seenAt(x, y, Math.max(0, z)); a *= near(X, Y); if (a < 0.01) return; g.globalAlpha = a; cloud(g, h, age, sx(X), sy(Y), w * K * u, w * K * u * tallr, dim); };
  keep(() => {
    for (let j = 0; j < 46; j++) {
      const h = hash(i * 9 + j * 3.7), h2 = hash(i * 5 + j * 8.3), h3 = hash(i * 3 + j * 6.1), q = 0.02 + 0.9 * ((j + h) / 46) ** 0.9, born = q * T + 0.3 * h2, o = now - born, life = (0.75 + 0.75 * h3) * (1 - 0.45 * q * q); if (o <= 0 || o >= life) continue;
      const wide = lerp(9, r * 1.3, q), [x, y, z] = fallAt(i, q, (h - 0.5) * wide, (h3 - 0.5) * 7, (h - 0.5) * wide, (h3 - 0.5) * 7), [x2, y2, z2] = fallAt(i, q + 0.03, 0, 0, 0, 0), [x1, y1, z1] = fallAt(i, q, 0, 0, 0, 0), on = (1 - Math.exp(-4.5 * o)) / 4.5 * 0.62 / (0.03 * T), p = o / life;
      at(h2, 0.3 + 0.7 * p, 0.72 * Math.min(1, o * 9) * (1 - p) ** 1.25, x + (x2 - x1) * on + 5 * o, y + (y2 - y1) * on + 2 * o, z + (z2 - z1) * on - 5 * o, r * (0.3 + 0.3 * h) * (0.75 + 0.95 * p), 1.12);
    }
    for (let j = 0; j < 26; j++) {
      const h = hash(i * 11 + j * 4.9), h2 = hash(i * 13 + j * 2.7), h3 = hash(i * 19 + j * 6.7), low = 44 * Math.max(0, (j - 6) / 20), o = now + 0.1 - 0.16 * h - Math.sqrt(low / HIGH) * FALL, life = 0.45 + 0.5 * h2, p = o / life; if (p <= 0 || p >= 1) continue;
      at(h, 0.1 + 0.9 * p, 0.85 * Math.min(1, o * 14) * (1 - p) ** 1.2, x0 + side * ((j % 3 ? 7 : 16) * h2 - (j % 3 ? 6 : 17) + low * 0.1 + 6 * o), y0 + 1, tall + 3 + 5 * h3 - low - 34 * o * o, r * (0.2 + 0.24 * h3) * (0.7 + 1.1 * p), 1 + 0.7 * p);
    }
    const front = (j, back) => {
      const h = hash(i * 7 + j * 3.1), h2 = hash(i * 15 + j * 7.7), h3 = hash(i * 21 + j * 5.3), late = 0.03 + (back ? 0.5 * h ** 2.3 : 0.34 * h ** 1.8), p = (now - late) / T; if (p <= 0) return;
      const n = 6.283 * h2, far = Math.sqrt(h3), cx = Math.cos(n), cy = Math.sin(n), few = 1 - 0.6 * late / 0.53, big = r * (0.24 + 0.46 * h3 * h2) * few, dim = back ? cx + 0.8 * cy > -0.3 : cx + 0.8 * cy > 0.75;
      if (p < 1) { const [x, y, z] = fallAt(i, p, cx * far * 6.5, cy * far * 6.5, cx * far * r * 0.86, cy * far * r * 0.6); at(h3, 0.04 + 0.26 * p, (back ? 0.9 : 0.62) * (0.3 + 0.7 * few * few) * Math.min(1, p * 8), x, y, z, big * (0.7 + 0.95 * p), 1 + 0.3 * p, dim); return; }
      const o = (p - 1) * T, life = 0.28 + 0.32 * h * h2 + 0.14 * h3, q = o / life; if (q >= 1) return; const out = (1 - Math.exp(-7 * o)) * r * (0.45 + 0.75 * h3) * (0.8 + 0.4 * h);
      at(h3, 0.28 + 0.7 * q, (back ? 0.85 : 0.6) * (0.3 + 0.7 * few * few) * (1 - q) ** 1.2, outX(cx, far, out) + 4 * o, outY(cy, far, out), 0.6 + 2.5 * h * q, big * (1.65 + 1.1 * (1 - Math.exp(-9 * o))), 1.3 - 0.75 * Math.min(1, o / 0.07) + 0.2 * q, dim);
    }, [px, py] = G.loads[i], outX = (c, far, out) => px + c * (far * r * 0.86 + out), outY = (c, far, out) => py + c * (far * r * 0.6 + out * (c > 0 ? 0.85 : 0.5));
    for (let j = 0; j < 40; j++) front(j, true);
    for (const v of lumpsOf(i)) {
      const [lx, ly, z, p] = lumpAt(v, i, e); if (z == null || !s) continue; const w = HALF * v.s * (r / 8) * u;
      for (const back of [0.013, 0]) { const q = Math.max(0, p - back * p / T), [x, y, h] = back ? fallAt(i, q, v.dx * 6.5, v.dy * 6, v.dx * r * 0.74, v.dy * r * 0.66 - 1) : [lx, ly, z], [X, Y, K] = seenAt(x, y, h); g.globalAlpha = Math.min(1, p * 22) * (back ? 0.25 : 0.94) * near(X, Y); cell(g, s, v.kind, Math.floor(8 * (v.at + v.turn * (p - 1) * T)), sx(X), sy(Y), w * K); }
    }
    for (let j = 40; j < 66; j++) front(j, false);
    g.fillStyle = '#fffaf0';
    for (let j = 0; j < 60; j++) { const h = hash(i * 7 + j * 5.1), h2 = hash(i * 3 + j * 2.9), h3 = hash(i + j * 9.7), q = 0.05 + 0.95 * h, o = now - q * T - 0.4 * h2, life = 0.5 + 0.9 * h3; if (o <= 0 || o >= life) continue; const [x, y, z] = fallAt(i, q, (h2 - 0.5) * 14, (h3 - 0.5) * 8, (h2 - 0.5) * r * 2.2, (h3 - 0.5) * r), [X, Y] = seenAt(x + 6 * o, y + 2 * o, Math.max(0, z - 12 * o)), tw = Math.max(0, Math.sin(now * (9 + 9 * h3) + j * 2.4)) ** 3; g.globalAlpha = 0.95 * tw * (1 - o / life); g.beginPath(); g.arc(sx(X), sy(Y), (0.11 + 0.13 * h3) * u, 0, 7); g.fill(); }
    g.globalAlpha = 1;
  }, null, []);
}
const SPREAD = [-13.5, -19.5, 35, 44], HEAPS = new Map(), SPARE = [];
resting(() => { POOLS.clear(); HEAPS.clear(); BARE.clear(); DIM = null; });
function heapOf(A, R, i, y, r, e, b) {
  const s = A.s['h' + i], z = A.s['b' + i], L = A.s.lumps, k = r / 8, t = clamp(e / GROW, 0, 1); if (!s) return null;
  const [bx, by, bw, bh] = SPREAD, d = s.im.width / s.w, key = b > 0.9 ? 'open' : b < 0 && e > 1.4 ? 'whole' : null, W = Math.round(bw * d), H = Math.round(bh * d); let q = HEAPS.get(i);
  if (!q) { try { q = { own: sheet(W, H), shade: sheet(W, H) }; } catch { return null; } HEAPS.set(i, q); }
  if (q.im === s.im && (key ? q.key === key : q.e === e && q.b === b)) return q;
  const more = HITS.reduce((n, [at, k]) => n + k * (e < at ? 0 : 1 + 0.5 * Math.exp(-(e - at) * 11) * Math.sin((e - at) * 19) - Math.exp(-(e - at) * 30)), 0), wide = 0.42 + 0.58 * clamp(more, 0, 1.03) ** 0.7, tall = 0.16 + 0.84 * more;
  const edge = b < 0 ? -99 : Math.max((R.y - y) / k - 5, 66 * b - 21), soft1 = (h, near) => { const f = h.createLinearGradient(0, (edge - 6 - by) * d, 0, (edge + 6 - by) * d); f.addColorStop(0, near); f.addColorStop(1, near === '#000' ? 'rgba(0,0,0,0)' : '#000'); return f; };
  keep(() => {
    if (!SPARE.length || SPARE[0].width !== W || SPARE[0].height !== H) SPARE.splice(0, 2, ...sheet(W, H));
    const [c2, h2d] = SPARE, clear = h => { h.setTransform(1, 0, 0, 1, 0, 0); h.globalCompositeOperation = 'source-over'; h.globalAlpha = 1; h.clearRect(0, 0, W, H); };
    [q.own, q.shade].forEach(([, h], n) => {
      clear(h); const from = n * s.im.width / 2, w = s.im.width / 2;
      if (edge < 24) { h.globalAlpha = Math.min(1, e / 0.05); h.drawImage(s.im, from, 0, w, s.im.height, -bx * d * (1 - wide), -by * d * (1 - tall), w * wide, s.im.height * tall); h.globalAlpha = 1; }
      if (edge > -30 && z) {
        clear(h2d); h2d.drawImage(z.im, from, 0, w, z.im.height, 0, 0, w, z.im.height); if (edge < bh + by) { h2d.globalCompositeOperation = 'destination-in'; h2d.fillStyle = soft1(h2d, '#000'); h2d.fillRect(0, 0, W, H); }
        h.globalCompositeOperation = 'destination-out'; h.fillStyle = soft1(h, '#000'); h.fillRect(0, 0, W, H); h.globalCompositeOperation = 'lighter'; h.drawImage(c2, 0, 0); h.globalCompositeOperation = 'source-over';
      }
    });
    const h = q.own[1];
    if (L) for (let j = 0; j < 13; j++) {
      const h1 = hash(i * 19 + j * 3.3), h2 = hash(i * 23 + j * 5.9), p = clamp((e - 0.12 - 0.5 * h1) / 0.55, 0, 1); if (p <= 0) continue; const m = 1 - (1 - p) ** 3, a = 1.35 + h1 * 2.3, far = 8 * lerp(0.75, 1.1 + 0.55 * h2 * Math.max(0.25, Math.sin(a)), m), X = (Math.cos(a) * far - bx) * d, Y = (Math.sin(a) * far * 0.85 - by) * d, w = HALF * (0.42 - 0.26 * h2) * d;
      const S = q.shade[1]; S.globalAlpha = 0.7; S.drawImage(soft('shade'), X - w * 0.35, Y - w * 0.12, w * 1.4, w * 0.7); h.globalAlpha = 1; cell(h, L, j % 4, Math.floor(8 * h2 + 7 * m), X, Y - w * 0.12, w);
    }
    const D = DUSK[i]; h.globalAlpha = 1; if (D) {
      clear(h2d); h2d.drawImage(q.own[0], 0, 0); const C = 'rgb(204,214,240)', veil = h => { if (D === 1) return C; const [vx, vy, f0, f1] = D, f = h.createLinearGradient((vx * f0 - bx) * d, (vy * f0 - by) * d, (vx * f1 - bx) * d, (vy * f1 - by) * d); f.addColorStop(0, '#fff'); f.addColorStop(1, C); return f; };
      h.globalCompositeOperation = 'multiply'; h.fillStyle = veil(h); h.fillRect(0, 0, W, H); h.globalCompositeOperation = 'destination-in'; h.drawImage(c2, 0, 0); h.globalCompositeOperation = 'source-over';
    }
    Object.assign(q, { key, e, b, im: s.im });
  }, null, []);
  return q;
}
function heapUp(g, A, R, i, x, y, r, e, b, sx, sy, u) {
  const q = heapOf(A, R, i, y, r, e, b), k = r / 8, [bx, by, bw, bh] = SPREAD; if (!q) return;
  keep(() => { allAt(g, 0, sx, sy); g.drawImage(q.own[0], sx(x + bx * k), sy(y + by * k), bw * k * u, bh * k * u); }, null, []);
}
function heapShade(g, A, R, i, x, y, r, e, b, sx, sy, u) {
  const q = heapOf(A, R, i, y, r, e, b), k = r / 8, [bx, by, bw, bh] = SPREAD; if (!q) return;
  keep(() => {
    if (DUSK[i]) { const J = soft('shade'); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.5 * ss(e / GROW); g.drawImage(J, sx(x - 10.5 * k), sy(y - 8 * k), 25 * k * u, 20 * k * u); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    g.drawImage(q.shade[0], sx(x + bx * k), sy(y + by * k), bw * k * u, bh * k * u);
  }, null, []);
}
function crownFall(g, x, y, k, e, i, sx, sy, u, fineOnly) {
  keep(() => {
    const fine = [[], [], []];
    for (let j = fineOnly ? 20 : 0; j < 96; j++) {
      const h = hash(i * 17 + j * 3.1), h2 = hash(i * 5 + j * 7.7), h3 = hash(j * 11.3 + i), late = 0.12 + 0.75 * h, q = e - late; if (q <= 0) continue;
      const z0 = (52 + 40 * h2) * k, big = j < 20, v = big ? 40 : 58, z = z0 - (12 * q + v * q * q), dx = (h3 - 0.5) * 34 * k, land = z <= 0, qe = land ? q - (-12 + Math.sqrt(144 + 4 * v * z0)) / (2 * v) : 0, a = land ? Math.max(0, 1 - qe / (big ? 0.6 : 0.3)) : Math.min(1, q * 6) * (big ? 0.55 * Math.min(1, 0.35 + z / z0) : 0.9); if (a <= 0.02) continue;
      const [X, Y, K] = seenAt(x + dx * (1 + (land ? 0.3 * qe : 0)), y + 9 + 13 * hash(j * 2.3 + i), Math.max(0, z)), px = sx(X), py = sy(Y);
      if (!big) { fine[a > 0.6 ? 0 : a > 0.3 ? 1 : 2].push(px, py, (0.07 + 0.16 * hash(j * 6.1) ** 2) * u * K, land ? 1 : 1.2 + 0.8 * q); continue; }
      const r = (3 + 2.8 * h) * (1 + (land ? qe : q * 0.4)) * u * K; g.globalAlpha = a * (land ? 0.55 : 1); cloud(g, h3, clamp(land ? 0.7 + qe : 0.2 + 0.85 * q, 0, 1), px, py, r * (1 + 0.5 * q), r * (land ? 0.7 : 1.3 + 0.9 * q));
    }
    g.fillStyle = '#fffdfa'; fine.forEach((L, n) => { if (!L.length) return; g.globalAlpha = [0.75, 0.42, 0.2][n]; g.beginPath(); for (let j = 0; j < L.length; j += 4) { g.moveTo(L[j] + L[j + 2], L[j + 1]); g.ellipse(L[j], L[j + 1], L[j + 2], L[j + 2] * L[j + 3], 0, 0, 7); } g.fill(); });
    g.globalAlpha = 1;
  }, null, []);
}
const DEEP = 8;
function thrown(out, R, top, bottom, sx, sy, u) {
  const rows = new Map();
  for (const b of R.bits) { const v = bitAt(b, R.d); if (v[3] >= 1 || v[3] < 0 || v[1] - v[2] < top - 4 || v[1] - v[2] > bottom + 4) continue; const y = v[1] + (b.d || 0), n = Math.floor(y / DEEP), r = rows.get(n) || { y, L: [] }; if (!r.L.length) rows.set(n, r); r.y = Math.max(r.y, y); r.L.push([b, v]); }
  for (const { y, L } of rows.values()) out.push({ y, real: g => keep(() => {
    const lines = [[], [], [], [], []], fine = [[], [], []];
    for (const [b, [x0, y, z, p]] of L) {
      const [x, Y, K] = seenAt(x0, y, z);
      if (b.kind === 'fleck') { const a = b.x * 7 + R.d * 9, l = 0.2 + 0.3 * b.r; lines[b.c].push(x - Math.cos(a) * l * K, Y - Math.sin(a) * l * K, x + Math.cos(a) * l * K, Y + Math.sin(a) * l * K); }
      else if (b.kind === 'lump') { const s = openPictures(PICS).s.lumps; if (s) { const w = 1.5 * b.r * K * u; g.globalAlpha = (1 - ss((p - 0.9) / 0.1)) * 0.8 / (1 + z * 0.12); shade(g, J => { allAt(g, 0, sx, sy); g.drawImage(J, sx(x0 + SUNK[0] * z + 0.5 * b.r) - w, sy(y + SUNK[1] * z + 0.4 * b.r) - w * 0.7, 2 * w, 1.4 * w); }); g.globalAlpha = Math.min(1, (R.d - b.at) / 0.05) * (1 - ss((p - 0.9) / 0.1)); cell(g, s, b.c, Math.floor(Math.min(R.d - b.at, downAt(b) + 0.12) * b.turn), sx(x), sy(Y), HALF * b.r * K * u); } }
      else if (b.kind === 'grain') fine[p < 0.5 ? 0 : p < 0.8 ? 1 : 2].push(sx(x), sy(Y), b.r * u * K);
      else { const dust = b.kind === 'dust', r = b.r * (1.5 + 1.7 * p) * (dust ? 1.35 : 1) * u * K; g.globalAlpha = (b.a ?? 1) * (dust ? 0.6 : 0.7) * (1 - p) ** 0.9 * Math.min(1, 0.5 + p * 6); const h = hash(b.at * 37 + b.r * 91); if (dust) g.drawImage(billow('dust', h), sx(x) - r, sy(Y) - r, 2 * r, 2 * r); else cloud(g, h, 0.12 + 0.9 * p, sx(x), sy(Y), r); }
    }
    g.fillStyle = '#fffdfa'; fine.forEach((F, n) => { if (!F.length) return; g.globalAlpha = [0.95, 0.6, 0.28][n]; g.beginPath(); for (let j = 0; j < F.length; j += 3) { g.moveTo(F[j] + F[j + 2], F[j + 1]); g.arc(F[j], F[j + 1], F[j + 2], 0, 7); } g.fill(); });
    g.globalAlpha = 1; stroke(g, lines, sx, sy, u, 0.3);
  }, null, []) });
}

const pathAt = (P, t) => { let i = P.length - 1; while (i > 0 && P[i][2] > t) i--; const a = P[i], b = P[Math.min(P.length - 1, i + 1)], q = b[2] > a[2] ? clamp((t - a[2]) / (b[2] - a[2]), 0, 1) : 0; return [lerp(a[0], b[0], q), lerp(a[1], b[1], q)]; };
const PER = 40, TAIL = 1.15, CAP = PER * 7, lagOf = i => 0.06 + TAIL * Math.pow(Math.min(1, (i + 0.5) / CAP), 0.85);
function trail(g, S, R, sx, sy, u) {
  const n = Math.round(R.dust * PER), P = R.path; if (n < 1 || P.length < 2 || S.down > 0) return;
  const far = lagOf(n - 1), Au = soft('gold'), puffs = Math.max(2, Math.round(R.dust * 5)), lines = [[], [], [], [], []];
  keep(() => {
    for (let j = 0; j < puffs; j++) {
      const f = (j + 0.5) / puffs, lag = 0.05 + far * f, [x, y] = pathAt(P, R.d - lag), h = hash(j * 7.3), r = lerp(2, 6.4, f) * (0.8 + 0.4 * h) * (0.75 + 0.05 * R.dust), wob = Math.sin(R.d * 4 + j * 2.1) * f;
      g.globalAlpha = 0.62 * (1 - f) ** 0.7 * Math.min(1, R.dust); g.drawImage(billow('dust', h), sx(x + wob) - 1.25 * r * u, sy(y - 1.2 - 2.2 * f) - 1.25 * r * u, 2.5 * r * u, 2.5 * r * u);
      if (j % 2 === 0) { g.globalAlpha = 0.22 * (1 - f); g.drawImage(Au, sx(x + wob - 0.8) - r * 0.7 * u, sy(y - 2.4 - 2.4 * f) - r * 0.7 * u, 1.4 * r * u, 1.4 * r * u); }
    }
    g.globalAlpha = 1;
    for (let i = 0; i < n; i++) {
      const lag = lagOf(i), h = hash(i * 13.7), h2 = hash(i * 5.9), f = lag / (TAIL + 0.06), [x, y] = pathAt(P, R.d - lag), a = R.d * (6 - 2 * h) + h2 * 6.28, w = lerp(1.3, 6.2, f) * (0.35 + 0.65 * hash(i * 3.3));
      const X = x + (h - 0.5) * 2 * w + 0.4 * Math.sin(a), Y = y - 0.8 - 6.5 * hash(i * 8.1) * (0.35 + f), l = 0.1 + 0.42 * hash(i * 2.7) ** 2.2; lines[Math.floor(h2 * 4.99)].push(X - Math.cos(a) * l, Y - Math.sin(a) * l * 0.7, X + Math.cos(a) * l, Y + Math.sin(a) * l * 0.7);
    }
    stroke(g, lines, sx, sy, u, 0.3);
  }, null, []);
}
export const ownWind = true;
function wind(g, S, R, rush, sx, sy, u) {
  const k = Math.min(1, Math.max((S.sling || 0) / 0.3, 0.7 * rush)) * (S.down > 0 || S.ended || S.air > 0 ? 0 : 1), P = R.path; if (k < 0.05 || P.length < 4) return;
  keep(() => {
    g.lineCap = 'round'; g.strokeStyle = '#ffffff';
    for (let j = 0; j < 14; j++) {
      const h = hash(j * 4.3), c = (R.d * (1.5 + 0.7 * h) + h * 7) % 1, side = j % 2 ? 1 : -1, off = side * (2.6 + 5.2 * hash(j * 2.9)), a0 = 0.02 + 0.3 * c, long = 0.1 + 0.09 * h, seen = 0.75 * k * Math.sin(Math.PI * c); let was = null;
      for (let i = 0; i <= 8; i++) {
        const [x, y] = pathAt(P, R.d - a0 - long * i / 8), [x2, y2] = pathAt(P, R.d - a0 - long * i / 8 - 0.05), l = Math.hypot(x - x2, y - y2) || 1, w = off * (1 - 0.35 * (a0 + long * i / 8) / 0.5), X = sx(x + (y - y2) / l * w), Y = sy(y - 2 - (x - x2) / l * w), hid = SOLID.some(q => Math.abs(x + (y - y2) / l * w - q.x) < q.r + 1 && y < q.y + q.r && y > q.y - 90);
        if (was && !hid) { g.globalAlpha = seen * Math.sin(Math.PI * (i - 0.5) / 8); g.lineWidth = (0.14 + 0.16 * h) * u; g.beginPath(); g.moveTo(...was); g.lineTo(X, Y); g.stroke(); } was = [X, Y];
      }
    }
    g.globalAlpha = 1;
  }, null, []);
}
function stroke(g, lines, sx, sy, u, w) { g.lineCap = 'round'; g.lineWidth = w * u; lines.forEach((b, c) => { if (!b.length) return; g.strokeStyle = RUST[c]; g.beginPath(); for (let i = 0; i < b.length; i += 4) { g.moveTo(sx(b[i]), sy(b[i + 1])); g.lineTo(sx(b[i + 2]), sy(b[i + 3])); } g.stroke(); }); }
export function air(g, S, o, u, sx, sy, top, bottom, under = false) {
  if (under) return;
  const R = runOf(S, o);
  keep(() => {
    const B = soft('beam'); g.save(); g.globalCompositeOperation = 'screen'; g.imageSmoothingEnabled = true;
    for (const [x, y, w] of beamSpots()) { if (y < top - 4 || y - 171 > bottom) continue; g.save(); g.globalAlpha = 0.30 + 0.05 * Math.sin(R.now * 0.7 + y); g.transform((w * u) / 64, 0, (109 * u) / 256, (171 * u) / 256, sx(x - 109 - w / 2), sy(y - 171)); g.drawImage(B, 0, 0); g.restore(); }
    g.fillStyle = '#ffe2ac';
    for (const [x, y, w] of beamSpots()) { if (y < top - 4 || y - 171 > bottom) continue; for (let j = 0; j < 12; j++) { const h = hash(j * 3.7 + y), h2 = hash(j * 9.1 + y), z = (h * 90 + R.now * (1.5 + 2 * h2)) % 90, px = x - 1.15 * z + (h2 - 0.5) * w * 0.8 + Math.sin(R.now * 0.6 + j) * 1.4, py = y - 1.8 * z; if (py < top || py > bottom) continue; g.globalAlpha = 0.75 * (0.5 + 0.5 * Math.sin(R.now * (1 + h) + j * 2)) * Math.sin(Math.PI * z / 90); const r = (0.16 + 0.22 * h2) * u; g.beginPath(); g.arc(sx(px), sy(py), r, 0, 7); g.fill(); } }
    g.restore();
  }, null, []);
}

const UPS = new WeakMap(), upOf = S => { const q = UPS.get(S); return q && q.t === S.time ? q.d : S.world.up || 0; };
const springOf = S => { const W = S.world; if (W.tossed) return W.up; if (!(S.air > 0) || !S.flight) return 0; const p = clamp(1 - S.air / (S.flight.air || 0.8), 0, 1); return W.hop ? HOP.arc * 4 * p * (1 - p) : (W.leap ? BACK.up : W.off ? 3 : W.over ? 7 : 0) * Math.sin(Math.PI * p); };
const SNOWY = 11;
export const RISE = { cols: 4, lo: 0, hi: 45, eye: 420, down: 60 };
export const rise = S => { const q = UPS.get(S), n = q && q.t === S.time ? q.n : 0; return { nought: n, down: RISE.down - n }; };
export function below(g, S, o, y, sx, sy, draw) { g.save(); allAt(g, 0, sx, sy); draw(); g.restore(); }
export const height = S => (S.air > 0 ? upOf(S) : 0);
export const carried = S => (S.air > 0 ? 0 : upOf(S));
export const stands = S => !(S.air > 0);
export const shadow = () => 'rgba(40,80,146,.56)';
export const over = S => (upOf(S) > 0.5 ? 34 : 0);
export const floor = S => { const W = S.world, y = S.y; if (!W.hop || !(S.air > 0)) return 0; const d = S.x - axisAt(y); return y < G.ride.y0 ? bankAt(y, d) : backAt(y, clamp(d, -8, 8)); };
export function stance(S) {
  const W = S.world; if (S.down > 0) return null;
  const ln = clamp(S.vx / 62, -0.95, 0.95), hump = (x, c, w) => Math.max(0, 1 - ((x - c) / w) ** 2);
  if (W.hop && S.air > 0 && S.flight) { const q = clamp(1 - S.air / S.flight.air, 0, 1); return { lift: 0.3 * Math.sin(Math.PI * q), ln, cast: 1, trick: { ext: Math.max(hump(q, 0, 0.3), 0.7 * hump(q, 0.92, 0.28)), tuck: 0.75 * hump(q, 0.48, 0.34), arms: 0, spread: 0.35 * hump(q, 0.5, 0.45) } }; }
  if (W.set > 0 && !W.sprung && !W.on && !W.off && !(S.air > 0)) return { lift: 0, ln, cast: 1, trick: { absorb: 0.85 * ss((S.time - W.set) / 0.12) } };
  const a = W.on > 0 ? S.time - W.on : 9;
  if (S.level && W.on > 0 && !W.leap) { const t = clamp(W.tip || 0, -1, 1), k = Math.abs(t); return { lift: 0, ln: 0.95 * t, cast: 1, trick: { absorb: 0.25 + 0.55 * (1 - ss(a / 0.4)), arms: 0, spread: 0.45 + 0.55 * k } }; }
  return a < 0.4 ? { lift: 0, ln, cast: 1, trick: { absorb: 0.8 * (1 - ss(a / 0.4)) } } : null;
}
export function lookUp(S, o) {
  const up = S.world.up || 0, low = Math.max(0, up - springOf(S)), was = UPS.get(S), t = S.time, q = was && was.t === t ? was : { t, up, low, from: was && t > was.t && t - was.t < 0.1 ? was : { t: t - 1, up, low } }, b = clamp((o && o.back ? o.back : 0) / (t - q.from.t), 0, 1);
  q.d = lerp(up, q.from.up, b); q.n = lerp(low, q.from.low, b); delete q.from.from; UPS.set(S, q);
  return 0.85 * q.d;
}
export function lifted(S, x, y) {
  const W = S.world, R = G.ride;
  if (y > R.y0 - 34 && y < R.y0) return bankAt(y, x - axisAt(y));
  if (y >= R.y0 && y < R.y1 + 1) { const d = x - axisAt(y); return (!W.off || y < W.offY) && Math.abs(d) <= halfAt(y) + 1 ? backAt(y, d) : 0; }
  return W.door === 'over' && y < G.log.y + 1 ? driftAt(x, y) : 0;
}
