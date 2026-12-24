import { keep } from './slalompalette.js';
import { snowGlints } from './slalomglints.js';
import { play, loopAt } from '../core/sfx.js';
import { lean } from './slalomdepth.js';
import { openPictures } from './slalompictures.js';
import { bell, singing } from './slalomsong.js';
import { PICS, LAY as G } from './slalomgiantslay.js';
import { SOLID, LOAD, axisAt, bankAt, backAt, halfAt, driftAt } from './slalomgiants.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const drawSpr = (g, s, u, k) => s && g.drawImage(s.im, s.x * k * u, s.y * k * u, s.w * k * u, s.h * k * u);
const chime = (name, o) => (singing() ? undefined : play(name, o));
const snd = f => { try { f(); } catch {  } };
const RUST = ['#7a3018', '#a94f2a', '#cf7a45', '#eba86c', '#ffd9a4'];

const SOFT = {};
function soft(name) {
  if (SOFT[name] || typeof document === 'undefined') return SOFT[name];
  const c = document.createElement('canvas'), q = c.getContext('2d');
  keep(() => {
    if (name === 'beam') {
      c.width = 64; c.height = 256; const I = q.createImageData(64, 256);
      for (let y = 0; y < 256; y++) for (let x = 0; x < 64; x++) { const a = (x - 31.5) / 31.5, w = Math.max(0, 1 - a * a) ** 1.4 * (0.82 + 0.18 * Math.sin(x * 0.9)), v = y / 255, k = ss(v / 0.55) * (1 - ss((v - 0.62) / 0.38)), i = (y * 64 + x) * 4; I.data[i] = 255; I.data[i + 1] = 214; I.data[i + 2] = 150; I.data[i + 3] = 255 * w * k; }
      q.putImageData(I, 0, 0);
    } else {
      c.width = c.height = 64; const [r, g, b] = { snow: [255, 255, 255], shade: [150, 172, 220], dust: [190, 96, 52], gold: [255, 206, 140] }[name], gr = q.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, `rgba(${r},${g},${b},.95)`); gr.addColorStop(0.5, `rgba(${r},${g},${b},.5)`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`); q.fillStyle = gr; q.fillRect(0, 0, 64, 64);
    }
  }, null, []);
  return (SOFT[name] = c);
}
const RUNS = new WeakMap();
function runOf(S, o) {
  const t = (S.time || 0) + (o.stop ? o.stop.t : 0);
  let R = RUNS.get(S);
  if (!R || t < R.t - 0.05) RUNS.set(S, R = { t, dt: 0, n: 0, path: [], seen: S.world.ev.length, bits: [], falls: new Map(), shown: -1, dust: 0 });
  if (t !== R.t) { R.dt = Math.min(0.05, Math.max(0, t - R.t)); R.t = t; R.n++; }
  R.x = o.x; R.y = o.y; R.now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0;
  return see(S, R);
}
const NOTES = [0, 3, 5, 7, 10, 12, 15, 17];
const puffs = (R, t, n, f) => { for (let j = 0; j < n; j++) bit(R, f(Math.random(), Math.random(), j), t); };
function see(S, R) {
  if (R.shown === R.n) return R; R.shown = R.n;
  const W = S.world, E = W.ev, P = R.path, T = SOLID, t = R.t;
  if (!P.length || t > P[P.length - 1][2]) { P.push([R.x, R.y - W.up, t]); if (P.length > 200) P.shift(); }
  if (R.seen > E.length) R.seen = 0;
  const near = W.near && t - W.near[1] < 0.12 ? T[W.near[0]] : null, c = near ? W.near[2] : 0;
  if (near && R.dt > 0) puffs(R, t, Math.round(1 + 7 * c), (h, h2, j) => { const d = Math.hypot(R.x - near.x, R.y - near.y) || 1, nx = (R.x - near.x) / d, ny = (R.y - near.y) / d; return { x: R.x + (h - 0.5) * 3, y: R.y - 1 + h2 * 2, z: 0.5 + 2 * h, vx: nx * (18 + 46 * h) * c + (h2 - 0.5) * 10, vy: ny * (14 + 30 * h) * c + S.speed * 0.25, vz: 10 + 26 * h2 * c, r: 0.7 + 1.5 * h, life: 0.5 + 0.7 * h, c: 1 + Math.floor(4 * h2), kind: j % 3 ? 'dust' : j % 2 ? 'fleck' : 'snow', g: 44 }; });
  if (W.on && R.dt > 0 && S.speed > 30) puffs(R, t, 2, (h, h2) => ({ x: R.x + (h - 0.5) * 3, y: R.y - W.up - 1, z: 0, vx: (h - 0.5) * 46, vy: -8 * h2, vz: 3 + 12 * h2, r: 0.4 + 0.9 * h, life: 0.35 + 0.4 * h, c: 0, kind: 'snow', g: 30 }));
  for (; R.seen < E.length; R.seen++) {
    const [at, k, a, b, d] = E[R.seen]; if (t - at > 1.5) continue;
    if (k === 'w') { R.falls.set(a, t); snd(() => { play('silk', { gain: 0.8, rate: 0.7, lp: 2200 }); play('snowfall', { gain: 0.8, delay: 0.25, rate: 0.8 }); }); }
    else if (k === 'W') { R.whip = t; R.n0 = (R.n0 || 0) + 1; const n = NOTES[Math.min(NOTES.length - 1, R.n0)]; snd(() => { play('silk', { gain: 1.3, rate: 1.05, lp: 5200 }); if (bell(4 + R.n0, { vel: 0.6 })) bell(6 + R.n0, { vel: 0.4, after: 0.09 }); else { play('medal', { gain: 0.42, rate: 0.5 * 2 ** (n / 12), lp: 4600 }); play('medal', { gain: 0.26, delay: 0.09, rate: 0.75 * 2 ** (n / 12), lp: 4200 }); } }); }
    else if (k === 's' || k === 'l') { puffs(R, t, 30, (h, h2, j) => ({ x: a + (h - 0.5) * 6, y: b - 6 * h2, z: 2 + 5 * h, vx: (h - 0.5) * 56, vy: 20 + 40 * h2, vz: 14 * h2, r: 0.5 + h, life: 0.7 + 0.9 * h, c: Math.floor(5 * h2), kind: j % 4 ? 'fleck' : 'dust' })); if (k === 's') snd(() => { play('barkscrape', { gain: 1.1, rate: 0.95 + 0.1 * Math.random() }); play('trunk2', { gain: 0.4, rate: 0.7 }); }); }
    else if (k === 'x') { snd(() => { play('trunk1', { gain: 1.1, rate: 0.62 }); play('snowfall', { gain: 1.1, delay: 0.15, rate: 0.7 }); }); R.falls.set(a, t - 0.1); }
    else if (k === 'hollow' || k === 'door') {
      const h0 = k === 'door' ? [50, G.log.y + 40] : [G.hol.x - 4, G.hol.y + 50]; R.out = [t, ...h0]; if (k === 'hollow') R.falls.set(4, t + 0.35);
      snd(() => { play('silk', { gain: 1.2, rate: 0.5, lp: 1200 }); play('mist', { gain: 0.8, rate: 0.7, lp: 1800 }); for (let j = 0; j < 4; j++) chime('medal', { delay: 0.06 + j * 0.07, gain: 0.12, rate: 2.2 + 0.5 * hash(j * 7), lp: 9000 }); });
      puffs(R, t, 22, (h, h2, j) => ({ x: h0[0] + (h - 0.5) * 9, y: h0[1] - 28, z: 1 + 6 * h2, vx: (h - 0.5) * 26, vy: 60 + 40 * h2, vz: 8 * h2, r: 0.8 + h, life: 0.6 + 0.5 * h, c: 1 + Math.floor(4 * h), kind: j % 3 ? 'fleck' : 'dust' }));
    }
    else if (k === 'over') snd(() => play('mist', { gain: 0.8, rate: 0.8 }));
    else if (k === 'tap') snd(() => play('silk', { gain: 0.35, rate: 1.5, lp: 3000 }));
    else if (k === 'hop') { puffs(R, t, 26, (h, h2) => ({ x: R.x + (h - 0.5) * 6, y: R.y - W.up - 3, z: 0, vx: (h - 0.5) * 48, vy: -14 + 26 * h2, vz: 6 + 16 * h2, r: 0.6 + 1.3 * h, life: 0.45 + 0.45 * h, c: 0, kind: 'snow', g: 34 })); snd(() => { play('silk', { gain: 1.1, rate: 0.85, lp: 3200 }); play('mist', { gain: 0.5, rate: 1.7 }); }); }
    else if (k === 'shed') { puffs(R, t, 16, (h, h2) => ({ x: R.x - a * 2 + (h - 0.5) * 4, y: R.y - W.up, z: 0, vx: -a * 34 * h, vy: 20 * h2, vz: 10 * h2, r: 0.6 + 1.2 * h, life: 0.4 + 0.4 * h, c: 0, kind: 'snow', g: 34 })); snd(() => play('silk', { gain: 0.6, rate: 0.75, lp: 2000 })); }
    else if (k === 'on') { puffs(R, t, 40, (h, h2, j) => { const sd = j % 2 ? 1 : -1; return { x: R.x + sd * (3 + 3 * h), y: R.y - W.up + 3 + 2 * h2, z: 0, vx: sd * (22 + 46 * h), vy: S.speed * 0.5 + 20 * h2, vz: 5 + 11 * h2, r: 0.5 + 1.2 * h, life: 0.5 + 0.5 * h, c: 0, kind: 'snow', g: 34 }; }); snd(() => { play('trunk2', { gain: 0.5, rate: 0.55, lp: 900 }); play('silk', { gain: 0.7, rate: 0.6, lp: 1600 }); }); }
    else if (k === 'stub') { puffs(R, t, 26, (h, h2, j) => ({ x: R.x + (h - 0.5) * 3, y: R.y - W.up + 2, z: 1, vx: (h - 0.5) * 70, vy: 30 * h2, vz: 12 + 22 * h2, r: 0.6 + 1.2 * h, life: 0.5 + 0.5 * h, c: 1 + Math.floor(4 * h), kind: j % 2 ? 'snow' : 'fleck', g: 46 })); snd(() => play('trunk1', { gain: 0.9, rate: 0.9 })); }
    else if (k === 'close') snd(() => play('silk', { gain: 0.7, rate: 1.2, lp: 4000 }));
    else if (k === 'off') { puffs(R, t, 34, (h, h2) => ({ x: R.x + (h - 0.5) * 5, y: R.y - W.up + 1, z: 0, vx: a * 40 * h + (h2 - 0.5) * 20, vy: 24 * h2, vz: 16 * h2, r: 1 + 2 * h, life: 0.6 + 0.6 * h, c: 0, kind: 'snow', g: 40 })); snd(() => { play('barkscrape', { gain: 0.6, rate: 1.1 }); play('snowfall', { gain: 1, delay: 0.3, rate: 1 }); }); }
    else if (k === 'leap') { R.leap = t; puffs(R, t, 40, (h, h2) => ({ x: R.x + (h - 0.5) * 18, y: R.y - W.up + 1, z: 0, vx: (h - 0.5) * 60, vy: 40 + 50 * h2, vz: 14 * h2, r: 0.8 + 1.8 * h, life: 0.8 + 0.7 * h, c: 0, kind: 'snow', g: 26 })); snd(() => { play('silk', { gain: 1.4, rate: 0.55, lp: 1800 }); play('mist', { gain: 0.8, delay: 0.15, rate: 1.3 }); }); }
    else if (k === 'thump') {
      R.thump = t; puffs(R, t, 60, (h, h2) => { const g = 6.283 * h, q = 26 + 50 * h2; return { x: a, y: b, z: 0.5, vx: Math.cos(g) * q, vy: Math.sin(g) * q * 0.7 + 24, vz: 16 * h2, r: 1.4 + 3 * h2, life: 0.8 + 0.6 * h, c: 0, kind: 'snow', drag: 2.6 }; });
      G.big.forEach(([, y], i) => { const q = y - b; if (q > -90 && q < 420) R.falls.set(i, t + 0.1 + Math.max(0, q) / 260 + 0.25 * hash(i * 3.3)); });
      snd(() => { play('trunk1', { gain: 1.2, rate: 0.42, lp: 500 }); play('snowfall', { gain: 1.2, delay: 0.3, rate: 0.75 }); play('snowfall', { gain: 1, delay: 0.9, rate: 0.6 }); });
    }
    else if (k === 'drop') snd(() => play('mist', { gain: 0.5, delay: 0.35, rate: 1.6 }));
    else if (k === 'plump') { const [x, y, r] = G.loads[a]; puffs(R, t, 46, (h, h2) => { const g = 6.283 * h, q = 18 + 44 * h2; return { x: x + Math.cos(g) * r * 0.5, y: y + Math.sin(g) * r * 0.35, z: 1, vx: Math.cos(g) * q, vy: Math.sin(g) * q * 0.7, vz: 22 * h2, r: 1.4 + 2.8 * h2, life: 0.7 + 0.8 * h, c: 0, kind: 'snow', drag: 2.4 }; }); snd(() => { play('snowfall', { gain: 1.4, rate: 0.55 }); play('trunk2', { gain: 0.7, rate: 0.4, lp: 400 }); }); }
    else if (k === 'hit') { R.buried = t; puffs(R, t, 60, (h, h2) => ({ x: b + (h - 0.5) * 8, y: d + (h2 - 0.5) * 4, z: 1 + 4 * h2, vx: (h - 0.5) * 90, vy: 30 + 50 * h2, vz: 14 + 30 * h2, r: 1.2 + 2.6 * h, life: 0.7 + 0.6 * h, c: 0, kind: 'snow', g: 40 })); snd(() => { play('snowfall', { gain: 1.5, rate: 0.9 }); play('mist', { gain: 1, rate: 0.6 }); }); }
    else if (k === 'near') { R.gust = [t, b]; snd(() => play('silk', { gain: 1.1, rate: 1.15, lp: 5000 })); }
  }
  const want = R.whip != null && t - R.whip < 1.5 ? 6 * (1 - (t - R.whip) / 1.5) ** 0.6 : 0;
  R.dust += (want - R.dust) * Math.min(1, R.dt * (want > R.dust ? 12 : 8));
  if (R.bits.length > 520) R.bits.splice(0, R.bits.length - 520);
  snd(() => { if (near || W.brushing) { loopAt('barkbrush', near ? 0.35 + 0.6 * c : 0, 5200, near ? 0.05 : 0.25); W.brushing = !!near; } });
  return R;
}
const bit = (R, b, t) => R.bits.push({ ...b, at: t });
function bitAt(b, t) { const e = t - b.at, dr = b.drag ?? 1.6, q = (1 - Math.exp(-dr * e)) / dr, gr = b.g ?? 16; return [b.x + b.vx * q, b.y + b.vy * q, Math.max(0, b.z + b.vz * e - 0.5 * gr * e * e), e / b.life]; }

const beamSpots = () => G.beams || [];
const FALL = 0.62;
export function ground(g, S, o, top, bottom, sx, sy, u) {
  const R = runOf(S, o), W = S.world;
  snowGlints(g, openPictures(PICS), R.now, sx, sy, u, top, bottom);
  G.loads.forEach(([x, y, r], i) => {
    const q = W.load[i]; if (!q || y < top - 16 || y > bottom + 16) return;
    const e = S.time - q.at, p = clamp(e / LOAD.warn, 0, 1);
    if (!q.down) keep(() => { const k = r * (1.75 - 0.6 * p), X = sx(x), Y = sy(y), gr = g.createRadialGradient(0, 0, 0, 0, 0, k * u), a = 0.62 * ss(p * 1.6); gr.addColorStop(0, `rgba(66,88,158,${a.toFixed(3)})`); gr.addColorStop(0.35 + 0.45 * p, `rgba(74,96,166,${(0.85 * a).toFixed(3)})`); gr.addColorStop(1, 'rgba(90,112,180,0)'); g.save(); g.translate(X, Y); g.scale(1, 0.72); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, k * u, 0, 7); g.fill(); g.restore(); }, null, []);
  });
  keep(() => { g.fillStyle = 'rgba(70,92,160,.16)'; g.beginPath(); for (const b of R.bits) { if (b.kind === 'fleck') continue; const [x, y, z, p] = bitAt(b, R.t); if (p >= 1 || z < 1 || y < top || y > bottom) continue; const r = b.r * 0.8 * u; g.moveTo(sx(x + z * 0.5) + r, sy(y + z * 0.3)); g.ellipse(sx(x + z * 0.5), sy(y + z * 0.3), r, r * 0.6, 0, 0, 7); } g.fill(); }, null, []);
}

export function things(S, o, u, sx, sy, top, bottom, w, h) {
  const R = runOf(S, o), W = S.world, A = openPictures(PICS), out = [], live = !o.calm, t = R.now;
  for (const [x, y, name, k] of G.trees) {
    if (y < top - 3 || y > bottom + 34) continue;
    out.push({ y, real: g => { g.translate(sx(x), sy(y)); if (live) { lean(g, sx(x), sy(y), w, h); g.transform(1, 0, 0.014 * Math.sin(t * 1.2 + x * 0.3 + y * 0.05), 1, 0, 0); } drawSpr(g, A.s[name], u, k); } });
  }
  const shake = R.thump != null ? R.t - R.thump : 9;
  G.big.forEach(([x, y, name, k], i) => {
    if (y < top - 3 || y > bottom + 126) return;
    out.push({ y: y + (name === 's8' ? 11 : 0), real: g => { g.translate(sx(x), sy(y)); const e = shake - Math.abs(y - R.y) / 500; if (live && e > 0 && e < 1.6) g.transform(1, 0, 0.012 * Math.sin(e * 24 + i) * Math.exp(-e * 2.6), 1, 0, 0); drawSpr(g, A.s[name], u, k); } });
    const at = R.falls.get(i); if (at != null && R.t - at < 3 && R.t > at) out.push({ y: y + 4, real: g => crownFall(g, x, y, k, R.t - at, i, sx, sy, u) });
  });
  const L = G.log; if (L.y > top - 20 && L.y < bottom + 40) out.push({ y: L.y + 10, real: g => { g.translate(0, sy(L.y)); drawSpr(g, A.s.log, u, 1); } });
  G.loads.forEach(([x, y, r], i) => {
    const q = W.load[i]; if (!q || y < top - 16 || y > bottom + 100) return;
    if (q.down) out.push({ y: y + 3, real: g => { const e = S.time - q.hit, k = (r / 8) * (e < 0.25 ? 0.6 + 0.4 * ss(e / 0.25) + 0.12 * Math.sin(e * 12.6) : 1), s = A.s['h' + (i % 2)], b = R.buried != null && q.done && Math.abs(R.y - y) < 400 && W.ev.some(v => v[1] === 'hit' && v[2] === i) ? 1 : 0; g.translate(sx(x), sy(y)); g.scale(1 + 0.14 * b, 1 - 0.45 * b); drawSpr(g, s, u, k); } });
    else out.push({ y: y + 40, real: g => loadFall(g, x, y, r, S.time - q.hit + FALL, i, sx, sy, u) });
  });
  return out;
}
function loadFall(g, x, y, r, e, i, sx, sy, u) {
  if (e <= 0) return; const p = e / FALL, z = 118 * (1 - p * p), I = soft('snow'), J = soft('shade');
  keep(() => {
    for (let j = 0; j < 26; j++) { const h = hash(i * 9 + j * 3.7), h2 = hash(i * 5 + j * 8.3), up = 6 + 46 * h * p, q = r * (0.35 + 0.5 * h2) * (1 - 0.4 * h), X = x + (h2 - 0.5) * r * 1.5 * (1 + 0.5 * h), Y = y - z - up; g.globalAlpha = 0.55 * (1 - h) * Math.min(1, p * 3); g.drawImage(I, sx(X) - q * u, sy(Y) - q * 1.6 * u, 2 * q * u, 3.2 * q * u); }
    for (let j = 0; j < 15; j++) { const h = hash(i * 7 + j * 5.1), h2 = hash(i * 3 + j * 2.9), a = 6.283 * h, d = r * 0.72 * Math.sqrt(h2) * (1 + 0.35 * p), q = r * (0.42 + 0.3 * hash(j * 4.4)), X = x + Math.cos(a) * d, Y = y - z + Math.sin(a) * d * 0.8; g.globalAlpha = 0.9; g.drawImage(J, sx(X) - q * u + 0.9 * u, sy(Y) - q * u + 1.5 * u, 2 * q * u, 2 * q * u); g.globalAlpha = 1; g.drawImage(I, sx(X) - q * u, sy(Y) - q * u, 2 * q * u, 2 * q * u); }
    g.globalAlpha = 1;
  }, null, []);
}
function crownFall(g, x, y, k, e, i, sx, sy, u) {
  const I = soft('snow'), J = soft('shade');
  keep(() => {
    for (let j = 0; j < 46; j++) {
      const h = hash(i * 17 + j * 3.1), h2 = hash(i * 5 + j * 7.7), h3 = hash(j * 11.3 + i), late = 0.12 + 0.75 * h, q = e - late; if (q <= 0) continue;
      const z0 = (52 + 40 * h2) * k, big = j < 14, v = big ? 40 : 58, z = z0 - (12 * q + v * q * q), dx = (h3 - 0.5) * 34 * k, land = z <= 0, qe = land ? q - (-12 + Math.sqrt(144 + 4 * v * z0)) / (2 * v) : 0, a = land ? Math.max(0, 1 - qe / 0.8) : Math.min(1, q * 6) * (big ? 0.6 : 0.9); if (a <= 0.01) continue;
      const r = (big ? 4.2 + 3.6 * h : 0.7 + 1.2 * h) * (1 + (land ? qe * 1.6 : q * 0.5)), px = sx(x + dx * (1 + (land ? 0.4 * qe : 0))), py = sy(y + 5 + 5 * h3 - Math.max(0, z));
      if (big) { g.globalAlpha = a * 0.5; g.drawImage(J, px - r * u + 1.2 * u, py - r * u * 1.25 + 1.4 * u, 2 * r * u, 2.5 * r * u); }
      g.globalAlpha = a; g.drawImage(I, px - r * u, py - r * u * (land ? 0.8 : 1.3), 2 * r * u, r * u * (land ? 1.6 : 2.6));
    }
    g.globalAlpha = 1;
  }, null, []);
}

const pathAt = (P, t) => { let i = P.length - 1; while (i > 0 && P[i][2] > t) i--; const a = P[i], b = P[Math.min(P.length - 1, i + 1)], q = b[2] > a[2] ? clamp((t - a[2]) / (b[2] - a[2]), 0, 1) : 0; return [lerp(a[0], b[0], q), lerp(a[1], b[1], q)]; };
const PER = 40, TAIL = 1.15, CAP = PER * 7, lagOf = i => 0.06 + TAIL * Math.pow(Math.min(1, (i + 0.5) / CAP), 0.85);
function trail(g, S, R, sx, sy, u) {
  const n = Math.round(R.dust * PER), P = R.path; if (n < 1 || P.length < 2 || S.down > 0) return;
  const far = lagOf(n - 1), D = soft('dust'), Au = soft('gold'), puffs = Math.max(2, Math.round(R.dust * 5)), lines = [[], [], [], [], []];
  keep(() => {
    for (let j = 0; j < puffs; j++) {
      const f = (j + 0.5) / puffs, lag = 0.05 + far * f, [x, y] = pathAt(P, R.t - lag), h = hash(j * 7.3), r = lerp(2, 6.4, f) * (0.8 + 0.4 * h) * (0.75 + 0.05 * R.dust), wob = Math.sin(R.t * 4 + j * 2.1) * f;
      g.globalAlpha = 0.5 * (1 - f) ** 0.7 * Math.min(1, R.dust); g.drawImage(D, sx(x + wob) - r * u, sy(y - 1.2 - 2.2 * f) - r * u, 2 * r * u, 2 * r * u);
      if (j % 2 === 0) { g.globalAlpha = 0.22 * (1 - f); g.drawImage(Au, sx(x + wob - 0.8) - r * 0.7 * u, sy(y - 2.4 - 2.4 * f) - r * 0.7 * u, 1.4 * r * u, 1.4 * r * u); }
    }
    g.globalAlpha = 1;
    for (let i = 0; i < n; i++) {
      const lag = lagOf(i), h = hash(i * 13.7), h2 = hash(i * 5.9), f = lag / (TAIL + 0.06), [x, y] = pathAt(P, R.t - lag), a = R.t * (6 - 2 * h) + h2 * 6.28, w = lerp(1.3, 6.2, f) * (0.35 + 0.65 * hash(i * 3.3));
      const X = x + (h - 0.5) * 2 * w + 0.4 * Math.sin(a), Y = y - 0.8 - 6.5 * hash(i * 8.1) * (0.35 + f), l = 0.12 + 0.62 * hash(i * 2.7) ** 2.2; lines[Math.floor(h2 * 4.99)].push(X - Math.cos(a) * l, Y - Math.sin(a) * l * 0.7, X + Math.cos(a) * l, Y + Math.sin(a) * l * 0.7);
    }
    stroke(g, lines, sx, sy, u, 0.34);
  }, null, []);
}
function stroke(g, lines, sx, sy, u, w) { g.lineCap = 'round'; g.lineWidth = w * u; lines.forEach((b, c) => { if (!b.length) return; g.strokeStyle = RUST[c]; g.beginPath(); for (let i = 0; i < b.length; i += 4) { g.moveTo(sx(b[i]), sy(b[i + 1])); g.lineTo(sx(b[i + 2]), sy(b[i + 3])); } g.stroke(); }); }
export function air(g, S, o, u, sx, sy, top, bottom, under = false) {
  if (under) return;
  const R = runOf(S, o);
  trail(g, S, R, sx, sy, u);
  keep(() => {
    const lines = [[], [], [], [], []], I = soft('snow'), D = soft('dust');
    for (const b of R.bits) {
      const [x, y, z, p] = bitAt(b, R.t); if (p >= 1 || p < 0) continue; const Y = y - z; if (Y < top - 4 || Y > bottom + 4) continue;
      if (b.kind === 'fleck') { const a = b.x * 7 + R.t * 9, l = 0.35 + 0.45 * b.r; lines[b.c].push(x - Math.cos(a) * l, Y - Math.sin(a) * l, x + Math.cos(a) * l, Y + Math.sin(a) * l); }
      else { const r = b.r * (1 + 1.6 * p) * (b.kind === 'dust' ? 1.7 : 1); g.globalAlpha = (b.kind === 'dust' ? 0.5 : 0.85) * (1 - p) ** 0.8; g.drawImage(b.kind === 'dust' ? D : I, sx(x) - r * u, sy(Y) - r * u, 2 * r * u, 2 * r * u); }
    }
    g.globalAlpha = 1; stroke(g, lines, sx, sy, u, 0.4);
  }, null, []);
  keep(() => {
    const B = soft('beam'); g.save(); g.globalCompositeOperation = 'screen'; g.imageSmoothingEnabled = true;
    for (const [x, y, w] of beamSpots()) { if (y < top - 4 || y - 171 > bottom) continue; g.save(); g.globalAlpha = 0.30 + 0.05 * Math.sin(R.now * 0.7 + y); g.transform((w * u) / 64, 0, (109 * u) / 256, (171 * u) / 256, sx(x - 109 - w / 2), sy(y - 171)); g.drawImage(B, 0, 0); g.restore(); }
    g.fillStyle = '#ffe2ac';
    for (const [x, y, w] of beamSpots()) { if (y < top - 4 || y - 171 > bottom) continue; for (let j = 0; j < 12; j++) { const h = hash(j * 3.7 + y), h2 = hash(j * 9.1 + y), z = (h * 90 + R.now * (1.5 + 2 * h2)) % 90, px = x - 1.15 * z + (h2 - 0.5) * w * 0.8 + Math.sin(R.now * 0.6 + j) * 1.4, py = y - 1.8 * z; if (py < top || py > bottom) continue; g.globalAlpha = 0.75 * (0.5 + 0.5 * Math.sin(R.now * (1 + h) + j * 2)) * Math.sin(Math.PI * z / 90); const r = (0.16 + 0.22 * h2) * u; g.beginPath(); g.arc(sx(px), sy(py), r, 0, 7); g.fill(); } }
    g.restore();
  }, null, []);
  const rush = Math.max(0, Math.min(1, (S.sling || 0) / 0.3)) * (S.down > 0 || S.ended ? 0 : 1);
  if (rush > 0.05) keep(() => {
    g.lineCap = 'round'; g.strokeStyle = '#ffffff'; const Y = R.y - (S.world.up || 0);
    for (let j = 0; j < 22; j++) { const h = hash(j * 4.3), c = (R.t * (2.2 + h) + h * 7) % 1, x = R.x + (j % 2 ? 1 : -1) * (4 + 15 * hash(j * 2.9)), y = Y + 34 - 84 * c, l = 6 + 11 * h; g.globalAlpha = 0.6 * rush * Math.sin(Math.PI * c); g.lineWidth = (0.22 + 0.32 * h) * u; g.beginPath(); g.moveTo(sx(x), sy(y)); g.lineTo(sx(x + (R.x - x) * 0.05), sy(y - l)); g.stroke(); }
    g.globalAlpha = 1;
  }, null, []);
  if (R.out && R.t - R.out[0] < 1.1) keep(() => { const e = R.t - R.out[0], k = ss(e / 0.22) * (1 - ss((e - 0.3) / 0.8)) * 0.34; if (k <= 0.01) return; const X = sx(R.out[1]), Y = sy(R.out[2]), r = 120 * u, gr = g.createRadialGradient(X, Y, 0, X, Y, r); gr.addColorStop(0, `rgba(255,226,170,${k.toFixed(3)})`); gr.addColorStop(1, 'rgba(255,226,170,0)'); g.fillStyle = gr; g.fillRect(X - r, Y - r, 2 * r, 2 * r); }, null, []);
  if (R.buried != null && R.t - R.buried < 0.9 && !(S.down > 0)) keep(() => { const e = R.t - R.buried, I = soft('snow'); for (let j = 0; j < 9; j++) { const h = hash(j * 5.3), q = (1.6 + 2.2 * h) * (1 - 0.5 * e), a = j * 0.7; g.globalAlpha = (1 - e / 0.9) * 0.95; g.drawImage(I, sx(R.x + Math.cos(a) * 2.6 * h) - q * u, sy(R.y - 3 - 4 * hash(j * 3.1)) - q * u, 2 * q * u, 2 * q * u); } g.globalAlpha = 1; }, null, []);
}

export const height = S => (S.air > 0 ? S.world.up || 0 : 0);
export const carried = S => (S.air > 0 ? 0 : S.world.up || 0);
export const stands = S => !(S.air > 0);
export const shadow = () => 'rgba(40,80,146,.56)';
export const over = S => ((S.world.up || 0) > 0.5 ? 34 : 0);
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
export const lookUp = S => 0.85 * (S.world.up || 0);
export function lifted(S, x, y) {
  const W = S.world, R = G.ride;
  if (y > R.y0 - 34 && y < R.y0) return bankAt(y, x - axisAt(y));
  if (y >= R.y0 && y < R.y1 + 1) { const d = x - axisAt(y); return (!W.off || y < W.offY) && Math.abs(d) <= halfAt(y) + 1 ? backAt(y, d) : 0; }
  return W.door === 'over' && y < G.log.y + 1 ? driftAt(x, y) : 0;
}
