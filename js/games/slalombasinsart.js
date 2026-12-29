import { keep } from './slalompalette.js';
import { snowGlints } from './slalomglints.js';
import { loopAt, play } from '../core/sfx.js';
import { openPictures } from './slalompictures.js';
import { bell } from './slalomsong.js';
import { PICS, LAY as G } from './slalombasinslay.js';
import { herdGround, herdHear, herdSee, herdThings } from './slalombisonart.js';
import { VIEW, fineOf, lay as put, paintAir, paintGround, plainPuffs, pond, seen, slabs } from './slalombasinsview.js';
import { M_PER_UNIT, distText } from './slalommeasure.js';
import { depthAt, BIG, FIRST, GEYSER, MOST, power, stored, SWELL, SWELLS, POOLS_END, VENTS, bisonLand, highUp, inAt, lieAt, lifted, poolAt, riseAt, shoreAt, swR } from './slalombasins.js';
import { resting, restPics } from './slalomrest.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, mod = (a, n) => ((a % n) + n) % n;
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const drawSpr = (g, s, u, k = 1) => s && g.drawImage(s.im, s.x * k * u, s.y * k * u, s.w * k * u, s.h * k * u);
const snd = f => { try { f(); } catch {  } }, panAt = x => clamp((x - 50) / 60, -0.6, 0.6);
const SUN = G.sun, ALL = [...SWELLS, { ...GEYSER, look: 3 }], LAST = SWELLS.length, DOMES = ALL.filter(q => q.H > 0), BOWLS = SWELLS.filter(q => q.H < 0), dip = (x, y) => Math.max(0, -lieAt(x, y));
export const SNOW = '#eceffa', WAIT = 3000, snowAt = y => (y < 0 ? '#f6f0f2' : SNOW);

const MADE = new Map(), once = (key, f) => { let v = MADE.get(key); if (v === undefined) MADE.set(key, v = f()); return v; };
resting(() => restPics(MADE));
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const TINT = { snow: [255, 254, 252], shade: [84, 110, 190], steam: [250, 252, 255], drop: [222, 240, 252], deep: [14, 40, 104] };
const soft = name => (typeof document === 'undefined' ? null : once(name, () => keep(() => {
  const c = canvas(64, 64), q = c.getContext('2d'), [r, g, b] = TINT[name], f = q.createRadialGradient(32, 32, 0, 32, 32, 32);
  f.addColorStop(0, `rgba(${r},${g},${b},.95)`); f.addColorStop(0.5, `rgba(${r},${g},${b},.5)`); f.addColorStop(1, `rgba(${r},${g},${b},0)`); q.fillStyle = f; q.fillRect(0, 0, 64, 64); return c;
}, null, [])));

const RUNS = new WeakMap();
function runOf(S, o) {
  let R = RUNS.get(S); if (!o) return R;
  const end = o.stop ? o.stop.t : 0, t = S.started ? (S.time || 0) + end : 0, now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0;
  if (!R || t < R.t - 0.05 || (S.started && Math.abs(o.y - R.y) > 150)) {
    RUNS.set(S, R = { t, dt: 0, n: 0, seen: S.world.ev.length, bits: [], rings: [], spits: [], burst: {}, rise: {}, vents: {}, deeps: {}, boil: {}, geo: {}, high_: {}, clock: 0, high: 0, q: 1, });
    S.world.b.forEach((at, i) => { if (at) R.burst[i] = -9; });
  }
  const dt = S.started ? t - R.t : o.idle != null || o.live ? now - (R.now ?? now) : 0;
  if (t !== R.t || (dt > 0 && now !== R.now)) { R.dt = clamp(dt, 0, 0.05); R.t = t; R.n++; }
  R.now = now; R.x = o.x + (o.stop ? o.stop.dx || 0 : 0); R.y = o.y + (o.stop ? o.stop.dy || 0 : 0);
  if (S.ended && R.end == null) R.end = t; else if (!S.ended) R.end = null;
  return see(S, R);
}
const bit = (R, b) => { const h = lieAt(b.x, b.y); R.bits.push({ at: R.clock, ...b, h, z: (b.z || 0) + h, low: (b.low ?? 0) + h }); };
const puffs = (R, n, f) => { for (let j = 0; j < n; j++) bit(R, f(Math.random(), Math.random(), j)); };
const HOW = { bit, puffs };
function bitAt(b, t) { const e = t - b.at, dr = b.drag ?? 1.6, q = (1 - Math.exp(-dr * e)) / dr, gr = b.g ?? 16; return [b.x + b.vx * q, b.y + b.vy * q, Math.max(b.low ?? 0, b.z + b.vz * e - 0.5 * gr * e * e), e / b.life]; }
const ring = (R, n, x, y, r, v, on = 0, more) => puffs(R, n, (h, h2) => { const a = TAU * h, q = v * (0.4 + 0.6 * h2), back = Math.sin(a) < 0.1 ? 1 : 0; return { under: back, x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * 0.7, z: 0.3, vx: Math.cos(a) * q, vy: Math.sin(a) * q * 0.7 + on, vz: (4 + 12 * h2) * (back ? 1 : 0.4), r: 0.7 + 1.5 * h2, life: 0.5 + 0.5 * h, drag: 2.6, ...more }; });
const drops = (R, n, x, y, z, v, on, more) => puffs(R, n, (h, h2) => ({ dot: 1, under: h2 < 0.45 ? 1 : 0, tint: j3(h2), x: x + (h - 0.5) * 3, y: y + (h2 - 0.5) * 2, z, vx: (h - 0.5) * v, vy: (h2 - 0.3) * v * 0.7 + on, vz: 10 + 24 * h2, r: 0.14 + 0.26 * h, life: 0.55 + 0.4 * h2, drag: 0.7, g: 58, ...more }));
const j3 = h => (h < 0.5 ? '#ffffff' : h < 0.8 ? '#e4f1f8' : '#b9d6e6');
const chord = (notes, vel, step = 0.07) => notes.forEach((s, i) => bell(s, { vel: vel - 0.02 * i, after: step * i, pan: 0.25 * Math.sin(i * 2) }));
const NOTE = [0, 2, 4, 7, 9, 11, 14, 16];

function see(S, R) {
  if (R.did === R.n) return R; R.did = R.n; R.clock += R.dt;
  const W = S.world, E = W.ev, t = R.t, v = S.speed || 0; if (R.seen > E.length) R.seen = 0;
  for (; R.seen < E.length; R.seen++) {
    const [at, k, a, b, c, d] = E[R.seen]; if (at > t) break; const old = t - at > 1.5;
    if (k === 'burst' || k === 'geyser') {
      const i = k === 'geyser' ? LAST : a, q = ALL[i]; R.burst[i] = old ? -9 : R.clock; if (old) continue; const big = k === 'geyser', rode = big || b;
      if (!R.live) ring(R, big ? 40 : 26, q.x, q.y, q.R * 0.4, big ? 60 : 44, -4, { life: 0.9, r: 2.2, of: 'steam' }); drops(R, big ? 50 : 34, q.x, q.y, q.H * 0.8, 60, -4, { under: 1 });
      for (let j = 0; j < 3; j++) R.rings.push({ at: R.clock + 0.35 * j, x: q.x, y: q.y, r: q.R * 0.55, a: 0.5 });
      for (let j = 0; j < 60; j++) { const h = TAU * Math.random(), m = q.R * (0.8 + 0.9 * Math.random()), x = q.x + m * Math.cos(h), y = q.y + m * Math.sin(h); if (isWater(x, y)) R.rings.push({ at: R.clock + 0.55 + 0.9 * Math.random(), x, y, r: 1 + 2.4 * Math.random(), a: 1.2, plop: 1 }); }
      if (big) { R.up = R.clock; ring(R, 30, a, b, 3, 40, 40, { z: W.h0 }); }
      snd(() => {
        play('plunge2', { gain: big ? 1 : 0.8, rate: big ? 0.7 : 0.92, pan: panAt(q.x) }); play('stonebreak', { gain: big ? 0.55 : 0.4, rate: big ? 0.75 : 1.05, lp: 3200, pan: panAt(q.x) }); play('steamjet', { gain: big ? 0.8 : 0.4, rate: big ? 0.75 : 1.1, delay: 0.05, lp: big ? 6000 : 4200, pan: panAt(q.x) }); play('splash1', { gain: rode ? 0.4 : 0.6, rate: 0.8, delay: 0.55, pan: panAt(q.x) });
        if (big) { play('blow', { gain: 0.9, rate: 0.7 }); play('waves', { gain: 0.5, rate: 0.8, delay: 0.3 }); chord([0, 4, 7, 11, 14, 16, 19, 23].slice(0, 3 + Math.round(5 * power(W))).map(s => s + 2), 0.5, 0.09); }
      }); continue;
    }
    if (k === 'cave') {
      const q = ALL[a]; R.burst[a] = old ? -9 : R.clock; if (old) continue;
      for (let j = 0; j < 34; j++) { const h = Math.random(), h2 = Math.random(), an = TAU * h, m = q.R * (0.30 + 0.62 * Math.sqrt(h2)); puffs(R, 1, h => ({ x: q.x + m * Math.cos(an), y: q.y + m * Math.sin(an) / 1.08, z: 0.5 + 0.8 * dip(q.x + m * Math.cos(an), q.y + m * Math.sin(an) / 1.08), vx: -5 * Math.cos(an), vy: -4 * Math.sin(an), vz: 5 + 9 * h, r: 1.4 + 2.2 * h2, life: 0.55 + 0.45 * h, faint: 0.55, at: R.clock + 0.12 + 0.28 * h2, under: 2 })); }
      for (let j = 0; j < 16; j++) { const h = TAU * Math.random(), m = q.R * q.mid * 0.8 * Math.sqrt(Math.random()); R.rings.push({ at: R.clock + 0.42 + 0.7 * Math.random(), x: q.x + m * Math.cos(h), y: q.y + m * Math.sin(h), r: 1.2 + 2.6 * Math.random(), a: 1.3, plop: 1 }); }
      snd(() => { play('ice', { gain: 0.6, rate: 0.72, pan: panAt(q.x) }); play('boulder', { gain: 0.65, rate: 0.62, delay: 0.08, lp: 900, pan: panAt(q.x) }); play('snowfall', { gain: 0.75, rate: 0.8, delay: 0.1, pan: panAt(q.x) }); play('plunge2', { gain: 0.5, rate: 0.8, delay: 0.46, lp: 2600, pan: panAt(q.x) }); }); continue;
    }
    if (old) continue;
    if (k === 'bison' || k === 'butt') { herdHear(R, k, a, b, c, d); continue; }
    if (k === 'toss') { herdHear(R, k, a, b, c, d); offHorns(S, R, c); continue; }
    if (k === 'lands') { comesDown(R, a, b, c); continue; }
    if (k === 'rise') { R.rise[a] = R.clock; snd(() => { play('boulder', { gain: 0.5, rate: 0.7, lp: 420, pan: panAt(ALL[a].x) }); play('ice', { gain: 0.35, rate: 0.8, delay: 0.25, lp: 3000, pan: panAt(ALL[a].x) }); }); }
    else if (k === 'throw') { R.cast = R.clock; ring(R, 18, c, d, 1, 26, v * 0.6, { z: W.up, low: 0 }); snd(() => { bell(NOTE[clamp(W.n - 1, 0, 7)], { vel: 0.42, pan: panAt(c) }); bell(NOTE[clamp(W.n - 1, 0, 7)] + 7, { vel: 0.22, after: 0.07 }); play('jump', { gain: 0.8, rate: 0.9 }); play('silk', { gain: 0.5, rate: 0.8, lp: 2600 }); }); }
    else if (k === 'round') { drops(R, 20, c + b * 2, d, 2, 40, v * 0.5); snd(() => { play('swash', { gain: 0.6, rate: 1.1, pan: panAt(c) }); }); }
    else if (k === 'down') { const z = c || 0; if (d) wash(R, a, b, 1, v); else { ring(R, 34, a, b, 2, 34, v * 0.55, { z, low: z * 0.6, under: 1 }); drops(R, 14, a, b, z + 0.4, 44, v * 0.6, { tint: '#fffdfa', low: 0, under: 1 }); snd(() => { play('land', { gain: 0.8, pan: panAt(a) }); play('snowfall', { gain: 0.35, delay: 0.05 }); }); } }
    else if (k === 'crest') { puffs(R, 9, (h, h2) => ({ x: a + (h - 0.5) * 2.6, y: b - 1, z: 0.4, vx: (h - 0.5) * 10, vy: v * (0.25 + 0.3 * h2), vz: 3 + 7 * h2, r: 0.4 + 0.7 * h, life: 0.45 + 0.35 * h2, drag: 2.4 })); snd(() => play('swish', { gain: 0.34, rate: 0.62, lp: 2600, pan: panAt(a) })); }
    else if (k === 'thud') { const m = clamp(c / 55, 0.35, 1); ring(R, Math.round(26 * m), a, b, 1.4, 20 + 22 * m, v * 0.45, { z: 0.3, r: 0.8 + 0.7 * m, under: 1 }); drops(R, Math.round(22 * m), a, b, 0.4, 40 * m, v * 0.5, { tint: '#fffdfa', under: 1 }); snd(() => { play('thud1', { gain: 0.55 * m, rate: 0.72, pan: panAt(a) }); play('plunge2', { gain: 0.4 * m, rate: 1.05, pan: panAt(a), delay: 0.01 }); }); }
    else if (k === 'splash') { wash(R, a, b, c ? 1.7 : 1, v); if (c) R.down = R.clock; }
    else if (k === 'out') { drops(R, 16, a, b, 1, 30, v * 0.6); snd(() => { play('slush', { gain: 0.5, rate: 1.1, pan: panAt(a) }); }); }
    else if (k === 'boil') { R.boil[a] = R.clock; snd(() => { play('steamjet', { gain: 0.3, rate: 1.5, lp: 3600, pan: panAt(VENTS[a].x) }); }); }
    else if (k === 'vent') blow(R, a, b, c, d, v);
    else if (k === 'deep') wells(R, a, b, c, d, v);
    else if (k === 'cold') { const q = VENTS[a]; ring(R, 8, q.x, q.y, 2, 9, 0, { of: 'steam', life: 1.1 }); snd(() => play('silk', { gain: 0.3, rate: 0.6, lp: 900 })); }
    else if (k === 'grab') {
      for (let j = 0; j < 34; j++) { const h = Math.random(), h2 = Math.random(); bit(R, { dot: 1, tint: j3(h2), x: b + a * (0.6 + h), y: c + 1 + 2 * h2, z: 0.3, vx: a * (8 + 34 * h), vy: v * (0.5 + 0.5 * h2), vz: 12 + 26 * h2, r: 0.12 + 0.24 * h * h2, life: 0.5 + 0.4 * h2, g: 60, drag: 0.9 }); }
      puffs(R, 9, (h, h2) => ({ of: h < 0.5 ? 'drop' : 0, x: b + a * (0.8 + h), y: c + 1.5 * h2, z: 0.4, vx: a * (6 + 20 * h), vy: v * (0.45 + 0.3 * h2), vz: 8 + 14 * h2, r: 0.7 + 0.9 * h, life: 0.4 + 0.3 * h2, faint: 0.7 })); R.rings.push({ at: R.clock, x: b + a, y: c + 2, r: 2, a: 0.8 });
      snd(() => { play('splash1', { gain: 0.7, rate: 1.25, pan: panAt(b) }); play('swash', { gain: 0.7, rate: 1.3, pan: panAt(b) }); });
    }
    else if (k === 'dive') { R.dive = { at: R.clock - (t - at), v: c, big: d, did: 0, beat: 0 }; R.wrung = null; }
    else if (k === 'up') { drops(R, 14, a, b, 0.6, 34, v * 0.5); snd(() => play('swash', { gain: 0.5, rate: 1.35, pan: panAt(a) })); }
    else if (k === 'dry') { R.down = R.clock; ring(R, 74, a, b, 3, 46, 38, { life: 0.9, under: 1 }); ring(R, 26, a, b, 1, 14, 30, { vz: 26, under: 1 }); drops(R, 30, a, b, 0.5, 54, v * 0.5, { tint: '#fffdfa', under: 1 }); snd(() => { play('plunge2', { gain: 0.9, rate: 0.92, lp: 7000 }); play('snowfall', { gain: 0.8, delay: 0.08 }); play('thud1', { gain: 0.5, rate: 0.8 }); chord([2, 6, 9, 14, 18], 0.4, 0.08); }); }
  }
  R.power = power(W); if (!R.told && R.y > GEYSER.y - 126 && R.y < GEYSER.y && stored(W) > 0) { const n = Math.min(MOST, stored(W)); R.told = { at: R.clock, n }; snd(() => { for (let j = 0; j < n; j++) { bell(NOTE[Math.min(j, 7)] + (j > 7 ? 12 : 0) - 12, { vel: 0.2 + 0.02 * j, after: 0.12 * j, pan: 0.5 * Math.sin(j * 2.1) }); play('steamjet', { gain: 0.10 + 0.012 * j, rate: 1.5 + 0.05 * j, delay: 0.12 * j, lp: 5200 }); } }); }
  const high = W.mode === 'fly' ? ss(((W.eye || 0) - 14) / 60) : 0; glide(R, 'high', high, high > R.high ? 6.5 : 4.5);
  herdSee(S, R, HOW, bisonLand); SPRINGS.forEach((q, i) => goesOff(R, S, q, i));
  if (R.dt > 0) {
    steady(R, S);
    if (R.bits.length > 560) R.bits.splice(0, R.bits.length - 560); R.bits = R.bits.filter(b => R.clock - b.at < b.life); R.rings = R.rings.filter(q => R.clock - q.at < 2.4); stir(S, R);
  }
  return R;
}
const WAKE = 2.3, sheet = (p, d) => (0.2 + 1.15 * Math.max(0, -d * p.s)) * clamp(p.v / 50, 0, 1.15) * (1 - 0.45 * p.k);
const sheetAt = (p, d, e) => { const m = sheet(p, d), up = (6 + 30 * m) * (0.76 + 0.32 * p.n + 0.1 * p.h), z = Math.max(0, up * e - 30 * e * e), go = p.v * (1 - Math.exp(-1.1 * e)) / 1.1; return { m, z, x0: p.x + d * (0.6 + 11 * m * e), x1: p.x + d * (0.7 + 36 * m * e), y0: p.y + 0.42 * go, y1: p.y + 0.62 * go }; };
function wells(R, i, n, x, y, v) {
  const q = ALL[i], k = sizeOf(n); R.deeps[i] = { at: R.clock, k }; R.push = R.clock; for (let j = 0; j < 4; j++) R.rings.push({ at: R.clock + 0.18 * j, x: q.x, y: q.y, r: 2, a: 0.9 }); drops(R, 30, q.x, q.y, 2, 46, v * 0.3, { under: 1, vz: 40 * k, z: q.H });
  snd(() => { const s = NOTE[Math.min(n - 1, 7)] + (n > 8 ? 12 : 0); bell(s, { vel: 0.44, pan: panAt(x) }); bell(s + 7, { vel: 0.24, after: 0.06 }); play('plunge2', { gain: 0.8, rate: 0.85, pan: panAt(q.x) }); play('steamjet', { gain: 0.6, rate: 0.95, lp: 5200, pan: panAt(q.x) }); play('blow', { gain: 0.6, rate: 1, delay: 0.04 }); play('splash1', { gain: 0.35, rate: 0.85, delay: 0.5, pan: panAt(q.x) }); });
}
const sizeOf = n => 0.62 + 0.055 * Math.min(n, 10);
function blow(R, i, n, x, y, v) {
  const q = VENTS[i], k = sizeOf(n); R.vents[i] = { at: R.clock, k }; R.push = R.clock;
  if (!R.live) ring(R, 26, q.x, q.y, 4, 40, 0, { life: 0.9, r: 2, of: 'steam' }); drops(R, 30, q.x, q.y, 3, 70, v * 0.35, { under: 1, vz: 40 * k }); puffs(R, R.live ? 14 : 26, (h, h2) => ({ of: h < 0.5 ? 'drop' : 0, x: lerp(q.x, x, 0.35 + 0.5 * h), y: y - 7 - 5 * h2, z: 0.6, vx: (x - q.x) * (0.3 + 0.7 * h2), vy: v * (0.5 + 0.35 * h), vz: 5 + 14 * h2, r: 0.8 + 1.5 * h, life: 0.4 + 0.45 * h2, drag: 1.7 }));
  for (let j = 0; j < 4; j++) R.rings.push({ at: R.clock + 0.22 * j, x: q.x, y: q.y, r: 3, a: 0.8 });
  snd(() => {
    const s = NOTE[Math.min(n - 1, 7)] + (n > 8 ? 5 * (n - 8) : 0); bell(s, { vel: 0.44, pan: panAt(x) }); bell(s + 7, { vel: 0.24, after: 0.06 }); if (n > 3) bell(s + 12, { vel: 0.2, after: 0.12 });
    play('plunge2', { gain: 0.55 + 0.04 * n, rate: 1.12 - 0.03 * n, pan: panAt(q.x) }); play('steamjet', { gain: 0.4 + 0.03 * n, rate: 1.2 - 0.03 * n, lp: 5200, pan: panAt(q.x) }); play('blow', { gain: 0.3 + 0.05 * n, rate: 1.1, delay: 0.04 }); play('splash1', { gain: 0.35, rate: 0.85, delay: 0.5, pan: panAt(q.x) });
  });
}
function offHorns(S, R, side) {
  const K = S.world.toss; if (!K) return; const { x0: x, y0: y } = K, ux = (K.x1 - x) / K.air, uy = (K.y1 - y) / K.air;
  ring(R, 26, x, y, 2, 34, 0, { r: 1.5, life: 0.8, vz: 14, under: 1 }); puffs(R, 24, (h, h2) => ({ under: 1, x: x + (h - 0.5) * 3, y: y + (h2 - 0.5) * 2, z: 1 + 4 * h2, vx: ux * (0.6 + h) + (h - 0.5) * 16, vy: uy * (0.6 + h2) + (h2 - 0.5) * 10, vz: 16 + 32 * h, r: 0.6 + 1.1 * h2, life: 0.6 + 0.5 * h, drag: 1.7, g: 34 }));
  drops(R, 40, x, y, 2, 48, uy, { tint: '#ffffff', under: 1 }); snd(() => { play('body2', { gain: 0.8, rate: 0.85, pan: panAt(x) }); play('swish', { gain: 0.7, rate: 0.6, delay: 0.08 }); play('silk', { gain: 0.6, rate: 0.7, delay: 0.12, lp: 2600 }); play('clatter2', { gain: 0.5, pan: 0.3 * side, delay: 0.05 }); });
}
function comesDown(R, x, y, high) {
  const k = clamp(high / 26, 0.6, 1.1); ring(R, Math.round(46 * k), x, y, 3.4, 48 * k, 4, { r: 1.9, life: 0.85, under: 1 }); ring(R, 14, x, y, 3, 26, 4, { vz: 20 * k, r: 1.3, life: 0.7 }); drops(R, 40, x, y, 0.5, 58 * k, 6, { tint: '#ffffff' });
  snd(() => { play('body3', { gain: 1, rate: 0.88, pan: panAt(x) }); play('thud1', { gain: 0.9, rate: 0.8, pan: panAt(x) }); play('snowfall', { gain: 0.7, delay: 0.05 }); play('skid', { gain: 0.35, delay: 0.08 }); });
}
function wash(R, x, y, k, v) {
  drops(R, 40 * k, x, y, 0.4, 62 * k, v * 0.45); ring(R, 20 * k, x, y, 1.5, 30, v * 0.4, { of: 'drop', vz: 14 }); for (let j = 0; j < 2; j++) R.rings.push({ at: R.clock + 0.24 * j, x, y: y + 2, r: 2 + 2 * k, a: 0.8 });
  snd(() => { play('splash1', { gain: 0.9, rate: k > 1 ? 0.8 : 1, pan: panAt(x) }); play('plop2', { gain: 0.6, rate: 0.9, delay: 0.03 }); if (k > 1) play('swash', { gain: 0.8, rate: 0.9, delay: 0.1 }); });
}
const fast = W => (W.mode === 'water' || W.mode === 'swell' ? ss(((W.pace || 1) - 1.06) / 0.34) : 0);
function steady(R, S) {
  const W = S.world, live = S.started && !S.ended && !(S.down > 0), v = S.speed || 0, floor = live && !(S.air > 0);
  if (R.dt > 0) R.bend = (R.bend || 0) + (clamp((S.vx - (R.vx ?? S.vx)) / R.dt / 120, -1.3, 1.3) - (R.bend || 0)) * (1 - Math.exp(-R.dt * 14)); R.vx = S.vx;
  R.path = (R.path || []).filter(p => R.clock - p.at < WAKE);
  if (floor && W.wet && W.mode !== 'fly' && v > 8) {
    const q = { at: R.clock, x: R.x, y: R.y - 0.6, s: R.bend, v, h: Math.random(), n: 0.5 + 0.3 * Math.sin(R.y * 1.25) + 0.2 * Math.sin(R.y * 2.9 + 1), k: W.sink || 0 }, old = R.path[R.path.length - 1]; if (!old || q.y - old.y > 0.7) R.path.push(q);
    for (const d of [-1, 1]) { const m = sheet(q, d); for (let i = 0; i < 8; i++) if (Math.random() < 0.12 + 0.88 * m) { const h = Math.random(), h2 = Math.random(); bit(R, { dot: 1, tint: j3(h2), x: q.x + d * (0.8 + h), y: q.y - 1.2 * h2, z: 0.3, vx: d * (6 + 36 * m * (0.5 + 0.75 * h)), vy: v * (0.4 + 0.35 * h2), vz: (6 + 31 * m) * (0.6 + 0.6 * h2), r: 0.09 + 0.2 * h * h2 + 0.05 * m, life: 0.4 + 0.6 * m * h2, g: 60, drag: 1.1 }); } }
  }
  inIt(R, S);
  R.spits = R.spits.filter(q => R.clock - q.at < 1.2);
  if (floor && W.mode === 'water' && W.shave > 0.25 && !W.wet) {
    const i = W.hot - 1, d = i >= 0 ? VENTS[i].side : Math.sign(S.vx);
    for (let j = 0; j < 5; j++) if (Math.random() < W.shave) { const h = Math.random(), h2 = Math.random(); bit(R, { dot: 1, tint: h < 0.5 ? '#ffffff' : '#c9ecfb', x: R.x + d * (0.6 + h), y: R.y - h2, z: 0.2, vx: d * (4 + 18 * h), vy: v * (0.25 + 0.4 * h2), vz: 7 + 16 * h2, r: 0.1 + 0.2 * h, life: 0.3 + 0.35 * h2, g: 60, drag: 1.2 }); }
    if (R.y - (R.spat ?? -99) > 2.2 || R.y < R.spat) { R.spat = R.y; let x = R.x; for (let j = 0; j < 14 && shoreAt(x, R.y) < 1.4; j++) x += d * 0.6; if (shoreAt(x, R.y) > 0) { const h = Math.random(); R.spits.push({ at: R.clock, x: x + d * h, y: R.y - 0.5, k: 0.24 + 0.12 * h + 0.015 * W.run, kind: Math.floor(4 * h), flip: d < 0 }); puffs(R, 5, (h, h2) => ({ of: h < 0.4 ? 'drop' : 0, x: x + d * (h2 - 0.3) * 2.4, y: R.y - 2.4 * h, z: 0.2, vx: d * 4 * h, vy: 3 * h2, vz: 2 + 7 * h, r: 0.6 + 0.8 * h2, life: 0.45 + 0.5 * h, drag: 2 })); } }
  }
  snd(() => {
    const e = R.ear ||= {}, say = (n, k, lp, tau) => { if (k > 0.01 || e[n]) loopAt(n, k, lp, tau); e[n] = k > 0.01; }, dead = !S.started || S.ended || S.down > 0, i = ALL.findIndex((q, i) => !W.b[i] && R.y > q.y - q.lead - 4 && R.y < q.y + q.R), near = i >= 0 ? clamp(W.u[i], 0, 1) : 0, gy = R.up != null ? clamp(1.25 - (R.clock - R.up) / 6, 0, 1) : 0;
    say('bubbles', dead ? 0 : 0.2 * (R.y < POOLS_END ? 1 : 0) + 0.75 * near * near, 900 + 2600 * near, 0.12); say('brook', dead ? 0 : W.wet ? 0.7 : 0, 5200, 0.08); say('waves', 0.55 * gy, 5200, 0.2); say('rush', dead ? 0 : W.mode === 'fly' && S.air > 0 ? 0.35 + 0.4 * ss((v - 40) / 30) : 0.7 * fast(W), 3400, 0.2);
  });
}

const springAt = (x, y) => SPRINGS.some(q => !q.cone && ((x - q.x) / q.r) ** 2 + ((y - q.foot) / (q.r * 0.8)) ** 2 < 0.8), wetAt = (x, y) => (isWater(x, y) && !dip(x, y)) || springAt(x, y) || BOWLS.some(q => Math.abs(y - q.y) < 2 * q.R && swR(q, x, y + q.H - 0.3) < q.mid * 1.3);
function stir(S, R) {
  const P = R.pond, W = S.world; if (!P || P.a == null) return; const touch = (x, y, ...a) => P.touch(x, y + dip(x, y), ...a), v = S.speed || 0, live = S.started && !S.ended && !(S.down > 0);
  for (const q of R.rings) if (!q.fed && R.clock >= q.at) { q.fed = 1; if (q.plop) drops(R, 7, q.x, q.y, 0.3, 14, 0, { vz: 12 + 8 * q.r }); touch(q.x, q.y, 1.1 + 0.42 * q.r, 0.9 * q.a, 0.5 * q.a); }
  if (live && W.wet && !(S.air > 0) && W.mode !== 'fly' && v > 8) for (let j = 0; j < 3; j++) { const e = j / 3 * R.dt; for (const d of [-1, 1]) touch(R.x - S.vx * e + d * 0.8, R.y - v * e - 0.5, 1.15, 0.22 + 0.45 * Math.max(0, -d * (R.bend || 0)) + 0.4 * (W.sink || 0), 0.34); }
  if (R.dive && S.down > 0) { const n = S.time - S.world.dive?.at; if (n > 0.3 && Math.random() < 0.5) touch(R.x + (Math.random() - 0.5) * 3, R.y + (Math.random() - 0.5) * 2, 1.2, 0.35 * (Math.random() - 0.4), 0.12); }
  for (const [i, q] of VENTS.entries()) {
    if (q.y < P.a * 0.75 || q.y > P.b * 0.75) continue; const gone = R.vents[i], e = gone ? R.clock - gone.at : -1, at = R.boil[i], k = gone ? 0 : at != null ? 0.45 + 0.75 * ss((R.clock - at) / 0.25) : 0.24;
    if (k && Math.random() < 0.25 + 0.6 * k) { const a = TAU * Math.random(), r = (1 + 4.5 * k) * Math.sqrt(Math.random()); touch(q.x + r * Math.cos(a), q.y + 0.8 * r * Math.sin(a), 0.7 + 0.5 * k, -1.1 * k * (0.4 + Math.random()), 0.5 * k * k * Math.random() ** 2); }
    if (gone && !gone.fed) { gone.fed = 1; touch(q.x, q.y, 4.5, -2.2 * gone.k, 0.9); } if (e > 0.25 && e < 2.6) for (let j = 0; j < 4; j++) { const a = TAU * Math.random(), r = 11 * Math.sqrt(Math.random()) * ss(e / 0.9); touch(q.x + r * Math.cos(a), q.y + 0.8 * r * Math.sin(a), 0.9, 0.7 * (1 - e / 2.6) * Math.random(), 0.5 * (1 - e / 2.6)); }
  }
  for (const i in R.burst) { const q = ALL[i], e = R.clock - R.burst[i]; if (R.burst[i] < 0 || e > 9 || q.y < P.a * 0.75 || q.y > P.b * 0.75) continue; if (e < 0.06 && q.H > 0) touch(q.x, q.y, q.R * 0.32, 2.4, 1); const low = q.H < 0, on = +i === LAST ? 1 : low ? 0.5 * (1 - ss(e / 1.1)) : 1 - ss(e / 3); if (low && e < 0.45) continue; for (let j = 0; j < 4; j++) if (Math.random() < on) { const a = TAU * Math.random(), r = q.R * 0.62 * Math.sqrt(Math.random()); touch(q.x + r * Math.cos(a), q.y + 0.85 * r * Math.sin(a), 0.9 + 0.8 * Math.random(), 0.9 * on * (Math.random() - 0.3), 0.5 * on); } }
  for (const [i, q] of SPRINGS.entries()) if (!q.cone && q.foot > P.a * 0.75 && q.foot < P.b * 0.75) { const e = R.geo[i] > 0 ? R.clock - R.geo[i] : -1, on = e > 0 && e < q.lasts + 1 ? 1 : 0.16; for (let j = 0; j < 3; j++) if (Math.random() < on) touch(q.x + (Math.random() - 0.5) * q.r, q.foot + (Math.random() - 0.5) * q.r * 0.7, 1, 0.8 * on * (Math.random() - 0.4), 0.45 * on); }
  for (const b of R.bits) if (b.dot && !b.fell && b.r > 0.12) { const [x, y, z, p] = bitAt(b, R.clock); if (p > 0.15 && z <= 0.02) { b.fell = 1; if (wetAt(x, y)) touch(x, y, 0.62, 0.5 * b.r / 0.3, 0.1); } }
  P.go(R.dt);
}
const spray = (x, y, wide, tall, age, lasts, n, more) => ({ x, y, wide, tall, age, lasts, n, bursts: 0, out: 0.12, thin: 0.8, dies: 1, lean: 0.3, steam: 0, many: 200, puffs: 34, ...more });
const roundIt = (j, n) => { const a = 1.571 + 0.36 * ((n - 1) / 2 - j); return [GEYSER.x + GEYSER.R * 0.94 * Math.cos(a), GEYSER.y + GEYSER.R * 0.94 * 0.93 * Math.sin(a)]; };
const gushOf = R => lerp(84, 136, R.power || 0);
function jetsOf(R, S) {
  const L = [], W = S.world;
  for (const [i, q] of ALL.entries()) { const at = R.burst[i], e = at == null ? -1 : R.clock - at; if (at == null) { if (R.rise[i] != null && W.u[i] > 0.05) L.push(spray(q.x, q.y, q.R * 0.55, 9, R.clock - R.rise[i], 3, 60 + i, { many: 0, steam: 0.55 * clamp(W.u[i], 0, 1), puffs: 26, dies: 0 })); continue; } if (at < 0) continue;
    if (q.H < 0) { const y = q.y - q.H; if (e > 0.4 && e < 5) L.push(spray(q.x, y, q.R * 0.22, 13, e - 0.4, 0.5, 30 + i, { bursts: 4, out: 0.3, many: 420, steam: 0.55, puffs: 18 })); continue; }
    if (i === LAST) L.push(spray(q.x, q.y, lerp(5.6, 7.2, power(W)), gushOf(R), R.clock - R.up, 16, 50, { out: 0.05, thin: 0.9, dies: 0.5, lean: 0.55, many: 3200, steam: 1, puffs: 190, thick: 1 })); if (e < 6) L.push(spray(q.x, q.y, q.R * 0.55, 40 * q.R / 21, e, 0.75, i * 3 + 1, { bursts: 5, out: 0.25, many: 1300, steam: 0.75, puffs: 42 })); }
  if (R.told) { const { at, n } = R.told, e = R.clock - at, on = R.up != null ? 1.5 : 1; L.push(spray(GEYSER.x, GEYSER.y, GEYSER.R * 0.94, 30 * on, e, 12, 70, { out: 0.03, thin: 0.5, dies: 0, lean: 0.3, many: 520 * n, thick: 1, ring: 2, fingers: n })); for (let j = 0; j < n; j++) if (e > 0.12 * j) { const [x, y] = roundIt(j, n); L.push(spray(x, y, 2.4, 22 * on, e - 0.12 * j, 12, 71 + j, { many: 0, steam: 0.9, puffs: 14, dies: 0, lean: 0.3 })); } }
  for (const i in R.deeps) { const { at, k } = R.deeps[i], q = ALL[i], e = R.clock - at; if (e >= 0 && e < 5) L.push(spray(q.x, q.y - q.H, q.R * 0.18, 58 * k, e + 0.1, 0.8, 40 + +i, { bursts: 4, out: 0.16, many: 1100, steam: 0.7, puffs: 30 })); }
  for (const i in R.vents) { const { at, k } = R.vents[i], q = VENTS[i], e = R.clock - at; if (e < 6) L.push(spray(q.x, q.y, 5.5, 50 * k, e, 0.85, 20 + +i, { bursts: 4, out: 0.19, many: 900, steam: 0.7, puffs: 34 })); }
  for (const [i, q] of SPRINGS.entries()) {
    const on = R.geo[i], e = on == null ? -1 : R.clock - on;
    if (on == null || (on > 0 && e > q.lasts + 5)) { const T = q.cone ? 1.5 : 1.1, c = R.now / T + i * 0.37, m = Math.floor(c), h = hash(m * 1.9 + i); if (h > 0.25) L.push(spray(q.x + (h - 0.6) * (q.cone ? 0.6 : 5), q.y, q.cone ? 0.8 : 1.6, 5 + 7 * h, (c - m) * T, 0.22, m % 50, { bursts: 1, out: 0.2, many: 70 })); continue; } if (on < 0) continue;
    L.push(q.cone ? spray(q.x, q.y, 2.2, 70, e, q.lasts, 80, { out: 0.045, thin: 0.9, dies: 0.5, lean: 0.4, many: 1500, steam: 1, puffs: 110 }) : spray(q.x, q.y, 6.5, 46, e, q.lasts, 81, { bursts: 15, out: 0.17, thin: 0.8, dies: 0.3, lean: 0.3, many: 2400, steam: 0.9, puffs: 110 }));
  }
  R.spits.forEach((q, n) => L.push(spray(q.x, q.y, 1.2, 26 * q.k, R.clock - q.at, 0.12, 100 + (q.kind || 0) + n, { bursts: 1, out: 0.24, many: 90 })));
  if (R.crown) { const C = R.crown, e = R.clock - C.at; if (e < 1.6) { L.push(spray(C.x + C.ux * 3 * e, C.y + 3 * e, 6.5, 15 * C.k, e, 0.12, 121, { bursts: 2, out: 0.42, many: 1100, fingers: 17, ring: 1, steam: 0.3, puffs: 14 }), spray(C.x + C.ux, C.y + 1, 2.4, 19 * C.k, e - 0.16, 0.16, 120, { bursts: 1, out: 0.10, many: 260 })); } }
  return L;
}
const EYE = { x: 50, y: 0, a: 1e9, d: 1e9 };
const LOW = 0.86, HIGH = 1.3, NEARER = 0.3, softly = (a, b, k) => (a + b + Math.hypot(a - b, k)) / 2, glide = (R, k, to, w) => { const v = R[k + 'V'] || 0; if (R.n < 3) { R[k] = to; R[k + 'V'] = 0; return; } const a = R[k] - to, e = Math.exp(-w * R.dt), c = (v + w * a) * R.dt; R[k] = to + (a + c) * e; R[k + 'V'] = (v - w * c) * e; };
const moves = (S, o) => (o.calm && !o.live ? 0 : VIEW.moves);
const eyeOf = (S, o, R) => ({ x: 50, up: moves(S, o) ? lerp(LOW, HIGH, R.high) : 1 });
const SCRAPS = [[1, 205], [-1, 415], [1, 610], [-1, 905], [1, 1235], [-1, 1520], [1, 1590], [-1, 1800], [1, 1925]], CLOSE = 80;
function close(g, S, o, R, sx, sy, u, top, bottom) {
  const m = moves(S, o), I = plainPuffs(), F = R.F; if (!m || !I || !F || !F.L) return; const L = F.L;
  const scrap = (i, x, y, w, a) => { if (a < 0.01 || y < top - w || y > bottom + w) return; g.save(); g.globalAlpha *= a; g.translate(sx(x), sy(y)); g.rotate(i * 1.3 + 0.03 * R.now); g.drawImage(I.puff[i % 4], -w * u / 2, -w * 0.4 * u, w * u, w * 0.8 * u); g.restore(); };
  SCRAPS.forEach(([e, y], i) => { const p = seen(L, 50, y, CLOSE - 8), w = 46; scrap(i, 50 + e * (0.5 * 100 / (R.z || 1) + 6) + 0.25 * (p.x - 50), p.y, w, 0.34); });
}
export function paint(g, S, o, A, M, top, bottom, sx, sy, u) {
  const R = runOf(S, o), W = S.world, c = g.canvas, T = c && g.getTransform(), k = T ? T.a * u : 0; R.live = false; if (!S.ended) R.top = top; if (!T || Math.abs(T.b) + Math.abs(T.c) > 1e-6 || !(k > 0)) return false;
  if (!R.pond) R.pond = pond(wetAt); const y0 = -(T.d * sy(0) + T.f) / k, w = Math.round(c.width * fineOf(c.width, c.height, S.started && !S.ended ? performance.now() : 0)), fine = w / c.width, F = { A, o: { x: o.calm && !o.live ? 50 : R.x, y: R.y }, fine, k: k * fine, w, h: Math.round(c.height * fine), x: (T.a * sx(0) + T.e) * fine, top: y0, bottom: y0 + c.height / k, t: R.now, pond: R.pond, jets: jetsOf(R, S) }; F.eye = eyeOf(S, o, R); F.soft = W.mode === 'fly' && moves(S, o) ? 1.5 * R.high : 0; F.wide = F.x / F.k > 11 && F.bottom > 1278; R.pond.see(F.top - 6, F.bottom + 14);
  F.swells = ALL.map((q, i) => ({ q, i, up: R.burst[i] == null ? (R.high_[i] = W.u[i]) : R.high_[i] > 0.5 ? R.high_[i] : 0.9, gone: R.burst[i] == null ? 0 : R.burst[i] < 0 ? 99 : Math.max(0.001, R.clock - R.burst[i]), wide: i === LAST ? 1.3 : 1, stone: i === LAST ? 1 : 0 })).filter(s => s.gone < 3.5); F.bowls = ALL.filter((q, i) => q.H < 0 && W.b[i] && q.y + 40 > F.top && q.y - 60 < F.bottom); const on = W.mode === 'swell' || (W.up || 0) > 0.4; F.her = [R.x, R.y, on && !(S.air > 0) && !(S.down > 0) ? 1 : 0];
  F.clear = [[R.x, R.y - 3 - highUp(S), 15, 0.95], ...(S.gates || []).slice(S.next, S.next + 2).map(q => [q.x, q.y - 5, q.w * 0.5 + 7, 0.9]), ...(S.world.bison || []).filter(b => b.guard && b.y > R.y - 90 && b.y < R.y + 200).slice(0, 2).map(b => [b.x, b.y - 4, 17, 0.85])];
  for (const it of (S.collect && S.collect.items) || []) if (it.lift || (it.y > F.top && it.y < F.bottom)) it.lift = lifted(S, it.x, it.y);
  if (VIEW.skip || !paintGround(g, F)) return false; R.live = true; R.F = F; return true;
}
const PLAIN = new Map();
resting(() => { PLAIN.clear(); });
function swelling(g, q, i, up, sx, sy, u) {
  if (up < 0.03) return; let P = PLAIN.get(i); if (!P) PLAIN.set(i, P = slabs(q.R, 11 + i * 7).sort((a, b) => a.c[1] - b.c[1])); const hill = (x, y) => { const r = Math.min(1, Math.hypot(x, y * 1.08) / q.R); return q.H * up * (1 - r * r) ** 1.35 * (1 + 0.25 * r * r); };
  g.fillStyle = '#1f7fa6'; g.beginPath(); for (let j = 0; j <= 40; j++) { const a = TAU * j / 40, x = Math.cos(a) * q.R * 0.9, y = Math.sin(a) * q.R * 0.83; g.lineTo(sx(q.x + x), sy(q.y + y - (Math.sin(a) < 0 ? hill(x * 0.6, y * 0.6) : 0))); } g.fill();
  for (const { c, p } of P) { const z = hill(...c), sl = clamp((hill(c[0] + 0.5, c[1] + 0.5) - hill(c[0] - 0.5, c[1] - 0.5)) * 0.9, -1, 1), v = Math.round(clamp(236 + 26 * sl, 150, 255)), n = 1 - 0.16 * Math.min(1, up) * (1 - Math.hypot(...c) / q.R); g.fillStyle = `rgb(${v - 10},${v - 4},${Math.min(255, v + 8)})`; g.beginPath(); for (const [x, y] of p) g.lineTo(sx(q.x + c[0] + (x - c[0]) * n), sy(q.y + c[1] + (y - c[1]) * n - z)); g.fill(); }
}
function plainJet(g, j, sx, sy, u) { const I = soft('snow'); if (!I || !j.many || j.age > j.lasts + 2.4) return; const n = Math.min(70, j.many / 8); for (let i = 0; i < n; i++) { const h = hash(i * 1.7 + j.n), h2 = hash(i * 3.1 + j.n), e = j.age - h * j.lasts, v = Math.sqrt(132 * j.tall * (0.25 + 0.75 * h2)), z = v * e - 33 * e * e; if (e < 0 || z < 0) continue; const d = (hash(i * 5.3) - 0.5) * (j.wide + j.out * v * e * 1.6), r = (0.8 + j.wide * 0.12) * (1 + e); g.globalAlpha = 0.55 * clamp(1.4 - 33 * e / v, 0, 1); g.drawImage(I, sx(j.x + d) - r * u, sy(j.y - z) - 1.5 * r * u, 2 * r * u, 3 * r * u); } g.globalAlpha = 1; }
function curtain(g, R, sx, sy, u) {
  const P = R.path || [], LIFE = 0.95, I = plainPuffs(); if (!I) return;
  for (const d of [-1, 1]) for (const p of P) {
    const e = R.clock - p.at; if (e > LIFE) continue; const q = sheetAt(p, d, e), k = Math.min(1, 0.15 + 1.1 * q.m); if (k < 0.2) continue; const fall = ss((e - 0.35) / (LIFE - 0.35));
    for (let j = 0; j < 4; j++) { const h = mod(p.h * 7.3 + j * 0.37, 1), t = (j + 0.4 + 0.5 * h) / 4, x = lerp(q.x0, q.x1, t), y = lerp(q.y0, q.y1, t), z = q.z * t * (0.75 + 0.5 * h), r = (0.8 + 1.1 * h) * (0.55 + 0.9 * q.m) * (0.8 + 1.5 * e) * (1.15 - 0.4 * t), a = Math.atan2(-(q.z / Math.max(e, 0.05) - 60 * e) * 0.5 + p.v * 0.3, d * 36 * q.m); g.globalAlpha = k * (1 - fall) * (0.85 - 0.35 * t); g.save(); g.translate(sx(x), sy(y - z)); g.rotate(a + Math.PI / 2); g.drawImage(I.spray[Math.floor(4 * h)], -r * u, -1.7 * r * u, 2 * r * u, 3.4 * r * u); g.restore(); }
    if (e > 0.12 && p.h < 0.4) { const t = 0.8, r = (1.2 + 2.2 * e) * (0.5 + q.m); g.globalAlpha = 0.34 * k * (1 - fall); g.drawImage(I.puff[Math.floor(10 * p.h)], sx(lerp(q.x0, q.x1, t)) - r * u, sy(lerp(q.y0, q.y1, t) - q.z * 0.8) - r * u, 2 * r * u, 2 * r * u); }
  }
  g.globalAlpha = 1;
}
function inIt(R, S) {
  const D = R.dive, K = S.down > 0 && S.world.dive, x = R.x, y = R.y;
  if (!K) {
    if (D) { R.dive = null; R.wrung = R.clock; } const e = R.wrung == null ? 9 : R.clock - R.wrung; if (e > 3 || S.air > 0) return; const v = S.speed || 0, k = 1 - e / 3;
    if (Math.random() < 0.9 * k) { const h = Math.random(), h2 = Math.random(); bit(R, { of: 'steam', x: x + (h - 0.5) * 3, y: y - 1, z: 3 + 3 * h, vx: (h2 - 0.5) * 5, vy: v * 0.3, vz: 6 + 5 * h, g: 0, r: 0.9 + h2, life: 0.7 + 0.5 * h, faint: 0.5 * k }); }
    if (Math.random() < 0.8 * k) { const h = Math.random(), h2 = Math.random(); bit(R, { dot: 1, tint: j3(h), x: x + (h2 - 0.5) * 4, y, z: 1.5 + 3 * h, vx: (h - 0.5) * 8, vy: v * 0.6, vz: 0, r: 0.1 + 0.14 * h2, life: 0.45, g: 50 }); } return;
  }
  if (!D) return; const e = S.time - K.at, [, t2, t3, t4, t5] = K.t, k = clamp(D.v / 70, 0.45, 1.25), ux = S.fall.vx / Math.max(20, D.v), uy = Math.sqrt(Math.max(0.2, 1 - ux * ux)), once = (n, at, f) => { if (D.did < n && e >= at) { D.did = n; f(); } };
  const flat = K.toss ? 1 : 0; if (!flat && e < 0.2) for (let j = 0; j < 9; j++) { const h = Math.random(), h2 = Math.random(), sd = j % 2 ? 1 : -1; bit(R, { dot: 1, tint: j3(h2), x: x + sd * h, y: y + 2.4, z: 0.2, vx: ux * D.v * 0.5 + sd * (4 + 26 * h), vy: uy * D.v * (0.35 + 0.4 * h2), vz: (9 + 20 * h2) * k, r: 0.12 + 0.24 * h * h2, life: 0.45 + 0.4 * h2, g: 60, drag: 0.8 }); }
  once(1, flat ? 9 : 0.03, () => { R.rings.push({ at: R.clock, x: x + ux, y: y + 2, r: 1.4, a: 0.8 }); snd(() => play('splash1', { gain: 0.6, rate: 1.3, pan: panAt(x) })); });
  once(2, flat ? 0 : 0.21, () => {
    const cx = x + (flat ? 0 : ux * 6), cy = y + (flat ? 0.6 : uy * 5.5); R.crown = { at: R.clock, x: cx, y: cy, k, ux };
    ring(R, Math.round(26 * k), cx, cy, 2.6, 34 * k, D.v * 0.16, { of: 'drop', vz: 15 * k, r: 1.4, life: 0.75, faint: 0.75 }); ring(R, Math.round(18 * k), cx, cy, 1.6, 22 * k, D.v * 0.2, { vz: 24 * k, r: 1.2, life: 0.8 });
    for (let j = 0; j < 150 * k; j++) { const a = TAU * Math.random(), h = Math.random(), h2 = Math.random(); bit(R, { dot: 1, tint: j3(h2), x: cx + 3 * Math.cos(a), y: cy + 2.2 * Math.sin(a), z: 0.3, vx: Math.cos(a) * (10 + 34 * h) * k + ux * D.v * 0.2, vy: Math.sin(a) * (7 + 24 * h) * k + uy * D.v * 0.22, vz: (14 + 34 * h2) * k, r: 0.08 + 0.3 * h * h2, life: 0.7 + 0.6 * h2, g: 58, drag: 0.6 }); }
    for (let j = 0; j < 4; j++) R.rings.push({ at: R.clock + 0.2 * j, x: cx, y: cy, r: 3 + j, a: 1 - 0.12 * j });
    snd(() => { play('plunge2', { gain: 1, rate: 1.06 - 0.12 * k, pan: panAt(x) }); play('splash1', { gain: 0.9, rate: 0.72, pan: panAt(x) }); play('plop2', { gain: 0.7, rate: 0.7, delay: 0.06 }); play('swash', { gain: 0.5, rate: 0.7, delay: 0.35 }); });
  });
  if (R.crown && e > (flat ? 0 : 0.21) && e < (flat ? 0.3 : 0.5)) { const C = R.crown, q = R.clock - C.at; for (let j = 0; j < 14; j++) { const a = TAU * Math.random(), h = Math.random(), r = (3 + 20 * q) * (0.75 + 0.5 * Math.random()), w = (0.4 + 0.8 * Math.random()) * (1 + 0.3 * Math.sin(a)); bit(R, { dot: 1, tint: j3(h), x: C.x + C.ux * 5 * q + r * Math.cos(a), y: C.y + 5 * q + 0.74 * r * Math.sin(a), z: Math.max(0.3, (36 * q - 58 * q * q) * k * w), vx: Math.cos(a) * (12 + 16 * h), vy: Math.sin(a) * (9 + 12 * h) + 4, vz: (8 + 14 * Math.random()) * k, r: 0.08 + 0.22 * h * h, life: 0.5 + 0.4 * h, g: 58, drag: 0.7 }); } }
  if (e > 0.34 && e < t2 + 0.05) for (let j = 0; j < 2; j++) { const a = TAU * Math.random(), r = 2.4 * Math.sqrt(Math.random()); (R.froth ||= []).push({ at: R.clock, x: x + r * Math.cos(a), y: y + 2 + 0.8 * r * Math.sin(a), r: 0.14 + 0.42 * Math.random() ** 3 }); }
  once(3, 0.4, () => snd(() => play('bubbles', { gain: 0.8, rate: 1.1, pan: panAt(x) })));
  once(4, t2 + 0.17, () => { drops(R, 54, x, y, 0.6, 34, 0, { vz: 30 }); ring(R, 22, x, y, 1.6, 22, 0, { of: 'drop', vz: 16, r: 1.1 }); for (let j = 0; j < 3; j++) R.rings.push({ at: R.clock + 0.18 * j, x, y, r: 2 + j, a: 0.9 }); snd(() => { play('splash1', { gain: 0.7, rate: 1.1, pan: panAt(x) }); play('swash', { gain: 0.6, rate: 1.2, delay: 0.04 }); play('silk', { gain: 0.35, rate: 1.5, lp: 3000, delay: 0.14 }); }); });
  if (e > t2 + 0.2 && e < t3 + 0.1) for (let j = 0; j < 5; j++) { const h = Math.random(), h2 = Math.random(); bit(R, { dot: 1, tint: j3(h), x: x + (h2 - 0.5) * 3.4, y: y - 0.3, z: 0.6 + 3.2 * h, vx: (h2 - 0.5) * 7, vy: 0, vz: -2, r: 0.1 + 0.16 * h2, life: 0.4, g: 46 }); }
  if (e > t2 + 0.3 && e < t2 + 0.66) for (let j = 0; j < 6; j++) { const a = TAU * Math.random(), h = Math.random(); bit(R, { dot: 1, tint: '#ffffff', x, y, z: 4.2, vx: Math.cos(a) * (12 + 16 * h), vy: Math.sin(a) * (8 + 10 * h), vz: 4 + 9 * h, r: 0.1 + 0.13 * h, life: 0.45, g: 50, drag: 1.4 }); }
  if (e > t3 && e < t4) { const n = Math.floor((e - t3) / 0.31); if (n !== D.beat) { D.beat = n; const sd = n % 2 ? 1 : -1, [wx, wy] = unit_(K); if (n % 2) R.rings.push({ at: R.clock, x, y, r: 2.4, a: 0.5 }); drops(R, 7, x + sd * 2.2 * wy + wx * 2, y - sd * 2.2 * wx + wy * 2, 0.4, 14, wy * 8, { vz: 10 }); snd(() => play('slush', { gain: 0.45, rate: 0.95 + 0.12 * (n % 3), lp: 3400, pan: panAt(x) })); } }
  once(5, t4, () => { R.rings.push({ at: R.clock, x, y, r: 2.4, a: 0.9 }); drops(R, 26, x, y, 2, 16, 0, { vz: 6 }); snd(() => { play('swash', { gain: 0.7, rate: 1, pan: panAt(x) }); play('ice', { gain: 0.3, rate: 1.3, delay: 0.3, lp: 4000 }); }); });
  if (e > t4) { for (let j = 0; j < 4; j++) { const h = Math.random(), h2 = Math.random(); bit(R, { dot: 1, tint: j3(h), x: x + (h2 - 0.5) * 4, y: y + 0.4, z: 1 + 4 * h * ss((e - t4) / 0.3), vx: (h2 - 0.5) * 4, vy: 0, vz: 0, r: 0.1 + 0.18 * h2, life: 0.45, g: 48 }); } if (Math.random() < 0.7) { const h = Math.random(), h2 = Math.random(); bit(R, { of: 'steam', x: x + (h - 0.5) * 3, y: y - 0.5, z: 3 + 3 * h, vx: (h2 - 0.3) * 5, vy: 0, vz: 6 + 6 * h, g: 0, r: 0.9 + 1.1 * h2, life: 0.8 + 0.5 * h, faint: 0.5 }); } }
}
const D_ = e => Math.floor(e * 9), unit_ = K => { const x = K.x2 - K.x1, y = K.y2 - K.y1, n = Math.hypot(x, y) || 1; return [x / n, y / n]; };
function crown(g, R, front, sx, sy, u) {
  const C = R.crown, e = R.clock - C.at, k = C.k, n = 44, I = soft('snow'), J = soft('drop'); if (!I) return; const up = 1 - ss((e - 0.42) / 0.4), wall = 1 - ss((e - 0.2) / 0.2), at = i => {
    const a = TAU * i / n, h = 0.5 + 0.28 * Math.sin(a * 3 + C.x) + 0.22 * Math.sin(a * 11 + C.y) * Math.sin(a * 2 + 1), way = 1 + 0.3 * Math.sin(a) + 0.25 * C.ux * Math.cos(a), r0 = (1.8 + 11 * (1 - Math.exp(-2.6 * e))) * (0.9 + 0.1 * h), z = Math.max(0, (36 * (0.6 + 0.7 * h) * way * e - 58 * e * e) * k), r1 = r0 + (2 + 13 * e) * way * k, mx = C.ux * 5 * e, my = 5 * e;
    return { a, h, z, x0: C.x + mx + r0 * Math.cos(a), y0: C.y + my + 0.74 * r0 * Math.sin(a), x1: C.x + mx + r1 * Math.cos(a), y1: C.y + my + 0.74 * r1 * Math.sin(a) }; };
  if (up <= 0) return; const P = [...Array(n + 1)].map((_, i) => at(i));
  if (!front) { g.globalAlpha = 0.75 * up; for (let j = 0; j < 9; j++) { const q = at(j * 5), r = (1.6 + 1.4 * q.h) * (1 + e); g.drawImage(I, sx((q.x0 + C.x) / 2) - r * u, sy((q.y0 + C.y) / 2 + 2 * e) - 0.8 * r * u, 2 * r * u, 1.6 * r * u); } }
  for (let i = 0; i < n; i++) {
    const p = P[i], q = P[i + 1]; if ((Math.sin(p.a + 0.07) > 0) !== front || (p.z < 0.15 && q.z < 0.15)) continue;
    for (const [k0, k1, c, m] of [[0, 1, '#a9dcf3', 0.3], [0.35, 1, '#d8f0fb', 0.34], [0.7, 1, '#ffffff', 0.5]]) { const X = (s, t) => sx(lerp(s.x0, s.x1, t)), Y = (s, t) => sy(lerp(s.y0, s.y1, t) - s.z * t); if (wall < 0.02) break; g.globalAlpha = wall * m; g.fillStyle = c; g.beginPath(); g.moveTo(X(p, k0), Y(p, k0)); g.lineTo(X(p, k1), Y(p, k1)); g.lineTo(X(q, k1), Y(q, k1)); g.lineTo(X(q, k0), Y(q, k0)); g.fill(); }
    const r = (0.5 + 0.8 * p.h) * (1 + 1.8 * e); g.globalAlpha = lerp(0.42, 0.9, wall) * up * (0.5 + 0.5 * hash(i * 1.7)); g.drawImage(I, sx(p.x1) - r * u, sy(p.y1 - p.z) - r * u, 2 * r * u, 2 * r * u); g.globalAlpha = 0.55 * up; g.drawImage(J, sx(p.x0) - 1.1 * r * u, sy(p.y0) - 0.8 * r * u, 2.2 * r * u, 1.6 * r * u);
  }
  g.globalAlpha = 1;
}
function round(g, R, S, sx, sy, u) {
  for (const b of R.froth ||= []) { const e = (R.clock - b.at) / 0.55; if (e >= 1) continue; const r = b.r * (0.4 + 0.8 * ss(e / 0.4)) * u; g.globalAlpha = 0.6 * (1 - ss((e - 0.6) / 0.4)); g.fillStyle = '#e6f6fd'; g.beginPath(); g.arc(sx(b.x + 0.3 * Math.sin(b.r * 40 + e * 9)), sy(b.y - 1.2 * e), r, 0, TAU); g.fill(); g.globalAlpha *= 0.6; g.strokeStyle = '#2f8fc0'; g.lineWidth = 0.12 * u; g.stroke(); }
  R.froth = R.froth.filter(b => R.clock - b.at < 0.55);
  const K = S.down > 0 && S.world.dive; if (!K) { g.globalAlpha = 1; return; } const e = S.time - K.at, [, t2, t3, t4, t5] = K.t; if (e < 0.24 || !isWater(R.x, R.y)) { g.globalAlpha = 1; return; }
  const B = soft('deep'), k = Math.min(ss((e - 0.24) / 0.2), 1 - ss((e - t4) / (0.5 * (t5 - t4)))), up = ss((e - t2 - 0.16) / 0.2); if (!B) return;
  g.globalAlpha = 0.5 * k; g.drawImage(B, sx(R.x - 4.4), sy(R.y - 2.2), 8.8 * u, 8 * u);
  if (up > 0.01) {
    const go = ss((e - t3) / 0.25) * (1 - ss((e - t4) / 0.15)), [wx, wy] = unit_(K), A = Math.atan2(wy, wx), I = soft('snow');
    g.lineCap = 'round'; for (let i = 0; i < 24; i++) { const b = TAU * i / 24, f = 0.5 + 0.5 * Math.cos(b - A), r = 2.15 + 0.2 * Math.sin(b * 3 + R.clock * 6) + 0.5 * go * f; g.globalAlpha = up * k * (0.35 + 0.6 * f * go); g.strokeStyle = '#ffffff'; g.lineWidth = (0.2 + 0.28 * f * go) * u; g.beginPath(); g.moveTo(sx(R.x + r * Math.cos(b)), sy(R.y + 0.74 * r * Math.sin(b))); g.lineTo(sx(R.x + r * Math.cos(b + 0.24)), sy(R.y + 0.74 * r * Math.sin(b + 0.24))); g.stroke(); }
    if (go > 0.02) for (const d of [-1, 1]) for (const [c, off, m] of [['#0f4f8c', 0.5, 0.3], ['#ffffff', 0, 0.6]]) for (let j = 0; j < 7; j++) { const p = j / 7, q = (j + 1.1) / 7, L = 9, w = t => 1.7 + 3.4 * t, X = t => R.x - wx * L * t - wy * d * w(t), Y = t => R.y + off - wy * L * t + 0.8 * wx * d * w(t); if (!isWater(X(q), Y(q))) continue; g.globalAlpha = m * go * (1 - p) ** 1.4; g.strokeStyle = c; g.lineWidth = 0.42 * u; g.beginPath(); g.moveTo(sx(X(p)), sy(Y(p))); g.lineTo(sx(X(q)), sy(Y(q))); g.stroke(); }
    if (go > 0.02 && I) for (let j = 0; j < 5; j++) { const h = hash(j * 3.3 + D_(e)), r = (0.5 + 0.5 * h) * u; g.globalAlpha = 0.6 * go * h; g.drawImage(I, sx(R.x + wx * 2.5 - wy * (h - 0.5) * 4) - r, sy(R.y + wy * 2 + wx * (h - 0.5) * 3) - r * 0.8, 2 * r, 1.6 * r); }
  }
  g.globalAlpha = 1;
}
const isWater = (x, y) => (y > BIG.y0 - 10 ? inAt(x, y) > 0 : poolAt(x, y) || DOMES.some(q => Math.hypot(x - q.x, y - q.y) < q.R * 0.55));
function wave(g, x, y, r, a, sx, sy, u, on = null) {
  if (a < 0.02 || r < 0.2) return; const n = r > 4 ? 36 : 20, w = Math.min(0.62, 0.26 + 0.05 * r), L = [], D = [];
  for (let i = 0; i < n; i++) {
    const b = TAU * (i + 0.5) / n; if (on && !on(x + r * Math.cos(b), y + 0.78 * r * Math.sin(b))) { L.push(0); D.push(0); continue; } const q = -Math.cos(b) * SUN[0] - Math.sin(b) * SUN[1], gap = 0.6 + 0.4 * Math.sin(b * 3 + x * 1.7 + r * 0.35) * Math.sin(b * 2 - y + r * 0.2);
    L.push(clamp((0.5 + 0.55 * q) * gap, 0, 1)); D.push(clamp((0.45 - 0.5 * q) * gap, 0, 1));
  }
  const draw = (V, least, dy, c, lw, al) => { g.strokeStyle = c; g.lineWidth = lw * u; g.globalAlpha = al * a; g.beginPath(); for (let i = 0; i < n; i++) { if (V[i] <= least || (i && V[i - 1] > least)) continue; let e = i; while (e < n && V[e] > least) e++; const b = TAU * i / n; g.moveTo(sx(x + r * Math.cos(b)), sy(y + dy + 0.78 * r * Math.sin(b))); g.ellipse(sx(x), sy(y + dy), r * u, 0.78 * r * u, 0, b, TAU * e / n); } g.stroke(); };
  g.lineCap = 'round'; for (const k of [0.15, 0.3, 0.5]) draw(D, k, w * 0.8, y > BIG.y ? '#5c2a12' : '#0f4f8c', w * (0.6 + k), 0.16); for (const k of [0.12, 0.25, 0.4, 0.55, 0.7]) draw(L, k, 0, '#eefaff', w * (0.3 + 0.7 * k), 0.2); g.globalAlpha = 1;
}
const ripple = (g, x, y, r, a, sx, sy, u) => wave(g, x, y, r, a, sx, sy, u, isWater);
export function ground(g, S, o, top, bottom, sx, sy, u) {
  const R = runOf(S, o), A = openPictures(PICS), W = S.world; R.q = R.tall ? Math.max(1, (bottom - top) / R.tall) : 1;
  keep(() => {
    if (!R.live) {
      if (bottom > 1278 && top < 2242) for (const n of ['l0', 'r0', 'l1', 'r1', 'l2', 'r2']) { const s = A.s[n]; if (s && s.im && s.y < bottom && s.y + s.h > top) g.drawImage(s.im, sx(s.x) + (n[0] === 'l' ? 0 : -0.5), sy(s.y), s.w * u + 0.5, s.h * u + 0.5); }
      for (const q of R.rings) { const e = (R.clock - q.at) / 2.2; if (e > 0 && e < 1) ripple(g, q.x, q.y + dip(q.x, q.y), q.r + 12 * e ** 0.7, q.a * (1 - e) ** 1.6, sx, sy, u); } g.globalAlpha = 1;
      for (const [i, q] of ALL.entries()) if (R.burst[i] == null && q.y - q.R - q.H < bottom && q.y + q.R > top) swelling(g, q, i, W.u[i], sx, sy, u);
    }
    snowGlints(g, A, R.now, sx, sy, u, top, bottom); mud(g, R, sx, sy, u, top, bottom); g.globalAlpha = 1; round(g, R, S, sx, sy, u);
    const B = soft('shade'); if (!B) return;
    if (R.up != null) { const H = tallAt(R), n = 8; for (let j = 0; j < n; j++) { const z = H * (j + 0.4) / n, r = (3 + 11 * j / n); g.globalAlpha = 0.34 * ss((R.clock - R.up) / 0.6); const y = GEYSER.y + SUN[1] * z; g.drawImage(B, sx(GEYSER.x + SUN[0] * z - r * 1.4), sy(y - r), 2.8 * r * u, 2 * r * u); } }
    for (const [i, q] of SPRINGS.entries()) { const on = R.geo[i], e = on == null || on < 0 ? -1 : R.clock - on; if (e < 0 || e > q.lasts || q.foot < top - 60 || q.foot - 70 > bottom) continue; const H = q.cone ? 62 * jetTall(q, e) : 26, n = 6; for (let j = 0; j < n; j++) { const z = H * (j + 0.4) / n, r = 2 + 4.5 * j / n; g.globalAlpha = 0.2 * ss(e / 0.8) * (1 - ss((e - q.lasts + 1.5) / 1.5)); g.drawImage(B, sx(q.x + SUN[0] * z - r * 1.3), sy(q.foot + SUN[1] * z - r), 2.6 * r * u, 2 * r * u); } }
    g.globalAlpha = 1; herdGround(g, R, A, sx, sy, u, top, bottom);
    for (const b of R.bits) { if (b.dot || b.of) continue; const [x, y, z, p] = bitAt(b, R.clock); const d = z - b.h; if (p <= 0 || p >= 1 || d < 1 || d > 12 || y < top || y > bottom) continue; const r = b.r * (1.1 + p) * u; g.globalAlpha = 0.25 * (1 - p); g.drawImage(B, sx(x + d * SUN[0] * 0.5) - r, sy(y - b.h + d * SUN[1] * 0.5) - 0.6 * r, 2 * r, 1.2 * r); }
    g.globalAlpha = 1;
  }, null, []);
}

const SPRINGS = (G.springs || []).map(([x, y, r, h, cone]) => ({ x, y: y - (cone ? h * 0.62 : 0), r, cone, lead: cone ? 158 : 172, lasts: cone ? 8 : 9, foot: y }));
const jetTall = (q, e) => { const up = 1 - (1 - clamp(e / 1.5, 0, 1)) ** 2.2, out = 1 - ss((e - q.lasts + 2.6) / 2.6); return up * out * (0.93 + 0.07 * Math.sin(e * 6.3) * Math.sin(e * 2.3)); };
function goesOff(R, S, q, i) {
  if (R.geo[i] == null) { if (!S.started || R.y < q.foot - q.lead) return; R.geo[i] = R.y > q.foot + 40 ? -99 : R.clock; if (R.geo[i] < 0) return; const pan = panAt(q.x); snd(() => { play('steamjet', { gain: 0.5, rate: q.cone ? 0.95 : 0.7, lp: 4200, pan }); play('blow', { gain: 0.35, rate: 0.8, pan }); play('waves', { gain: 0.35, rate: 1.1, delay: 0.5, pan }); }); }
  const e = R.clock - R.geo[i]; if (!(R.dt > 0) || R.geo[i] < 0 || e > q.lasts + 1) return; const t = q.cone ? jetTall(q, e) : e < q.lasts ? 0.6 : 0; if (t < 0.1) return;
  for (let j = 0; j < 2; j++) { const h = Math.random(), h2 = Math.random(); bit(R, { dot: 1, tint: j3(h2), x: q.x + (h - 0.3) * (q.cone ? 5 : 9), y: q.y + (h2 - 0.4) * 4, z: (q.cone ? 40 : 22) * t * (0.5 + 0.5 * h2), vx: 3 + 9 * (h - 0.3), vy: (h2 - 0.5) * 8, vz: 4 * h, r: 0.12 + 0.18 * h, life: 0.7 + 0.5 * h2, g: 52, drag: 0.4 }); }
  if (Math.random() < R.dt * 9) bit(R, { of: 'steam', x: q.x + (Math.random() - 0.4) * q.r, y: q.foot + (Math.random() - 0.3) * 5, z: 0.6, vx: 5 + 5 * Math.random(), vy: 1, vz: 3, r: 1.8 + 1.6 * Math.random(), life: 1.3, g: -1, drag: 0.8, faint: 0.5 }); if (!q.cone && Math.random() < R.dt * 5) R.rings.push({ at: R.clock, x: q.x + (Math.random() - 0.5) * 6, y: q.foot + (Math.random() - 0.5) * 4, r: 1.2, a: 0.55 });
}
function mud(g, R, sx, sy, u, top, bottom) {
  for (const [n, [x, y, a, b]] of (G.muds || []).entries()) {
    if (y < top - 12 || y > bottom + 12) continue;
    for (let j = 0; j < 4; j++) { const T = 1.5 + 1.1 * hash(j * 2.7 + n), c = R.now / T + hash(j * 9.1 + n * 3), m = Math.floor(c), e = c - m, h = hash(m * 1.3 + j * 5 + n), h2 = hash(m * 2.9 + j * 3 + n), X = x + (h - 0.5) * a * 1.05, Y = y + 1.4 + (h2 - 0.5) * b * 0.9, r = (0.9 + 1.1 * h2) * ss(e / 0.7);
      if (e < 0.72) { g.globalAlpha = 0.9 * ss(e / 0.2); g.fillStyle = '#8f8276'; g.beginPath(); g.ellipse(sx(X + 0.3), sy(Y + 0.25), r * 1.08 * u, r * 0.8 * u, 0, 0, TAU); g.fill(); g.fillStyle = '#c4b8a9'; g.beginPath(); g.ellipse(sx(X), sy(Y - 0.2 * r), r * u, r * 0.82 * u, 0, 0, TAU); g.fill(); g.fillStyle = '#efe8dd'; g.globalAlpha *= 0.8; g.beginPath(); g.ellipse(sx(X - 0.35 * r), sy(Y - 0.55 * r), 0.32 * r * u, 0.2 * r * u, -0.4, 0, TAU); g.fill(); }
      else { const q = (e - 0.72) / 0.28; g.globalAlpha = 0.8 * (1 - q); g.strokeStyle = '#85786b'; g.lineWidth = 0.3 * u; g.beginPath(); g.ellipse(sx(X), sy(Y), r * (1 + 1.1 * q) * u, r * (1 + 1.1 * q) * 0.74 * u, 0, 0, TAU); g.stroke(); g.fillStyle = '#b3a697'; for (let k = 0; k < 4; k++) { const an = k * 1.7 + h * 6; g.globalAlpha = 1 - q; g.beginPath(); g.arc(sx(X + Math.cos(an) * r * (0.6 + 1.3 * q)), sy(Y + Math.sin(an) * r * 0.7 * (0.6 + 1.3 * q) - 5 * q * (1 - q) * 1.4), 0.24 * u, 0, TAU); g.fill(); } } }
  } g.globalAlpha = 1;
}
const tallAt = R => { const e = R.clock - R.up; return gushOf(R) * (1 - (1 - clamp(e / 1.35, 0, 1)) ** 2.4) * (0.94 + 0.06 * Math.sin(e * 1.7)) * lerp(1, 0.55, ss((e - 7) / 9)); };
export function things(S, o, u, sx, sy, top, bottom, w, h) {
  const R = runOf(S, o), A = openPictures(PICS), out = [], live = !o.calm, t = R.now, F = R.live ? R.F : null, L = F ? F.L : EYE;
  for (const [x, y, name, k] of G.trees) {
    if (y < top - 3 || y > bottom + 46) continue; const hit = S.down > 0 && S.fall && S.fall.o;
    const p = seen(L, x, y, riseAt(x, y)); out.push({ y: hit && Math.abs(hit.x - x) < 1 && Math.abs(hit.y - y) < 1 ? Math.min(y, o.y - 0.02) : y, real: g => { g.globalAlpha = y > o.y ? boughs(A.s[name], k, p, o, S.world.up || 0) : 1; g.translate(sx(p.x), sy(p.y)); g.scale(p.k, p.k); g.transform(1, 0, -(x - L.x) / L.a, 1 - (y - L.y) / L.d, 0, 0); if (live) g.transform(1, 0, 0.006 * Math.sin(t + x * 0.3 + y * 0.05), 1, 0, 0); drawSpr(g, A.s[name], u, k); } });
  }
  out.push({ y: top - 60, real: g => keep(() => drawBits(g, R, sx, sy, u, top, bottom, 2), null, []) }, ...herdThings(R, sx, sy, u, top, bottom));
  if (F) { const Q = R.airy = paintAir(F); if (Q) for (const [j, at] of Q.jet) out.push({ y: j.y - 1 + (j.cone ? 2 : 0), real: g => put(g, Q.im, at, F.fine) }); }
  else for (const j of R.plain = jetsOf(R, S)) if (j.y > top - 5 && j.y - j.tall < bottom) out.push({ y: j.y - 1, real: g => keep(() => plainJet(g, j, sx, sy, u), null, []) });
  if (R.path && R.path.length > 1) out.push({ y: o.y - 0.05, real: g => keep(() => curtain(g, R, sx, sy, u), null, []) });
  if (!F && R.crown && R.clock - R.crown.at < 0.95) for (const front of [false, true]) out.push({ y: o.y + (front ? 0.6 : -0.6), real: g => keep(() => crown(g, R, front, sx, sy, u), null, []) });
  return out;
}
const boughs = (s, k, p, o, up) => { if (!s) return 1; const f = (p.y - o.y + 2.5 + up) / (-s.y * k * p.k); if (f <= 0 || f > 1.1) return 1; const half = 0.5 * s.w * k * p.k * (1.08 - f) + 2, d = Math.abs(o.x - p.x) / half; return lerp(0.34, 1, ss((d - 0.75) / 0.5)); };
const W_ = S => ((RUNS.get(S) || {}).high || 0);

function tells(g, S, o, R, sx, sy, u) {
  const W = S.world, t = W.t; if (W.mode !== 'fly' || !(t > 0.25) || t > 3.1 || S.down > 0) { R.told_ = 0; return; } if (!R.told_) R.told_ = o.x < 50 ? 1 : -1;
  const n = stored(W), d = R.told_, x = sx(o.x) + 15 * d * u, y = sy(o.y) - highUp(S) * u, on = ss((t - 0.25) / 0.25) * (1 - ss((t - 2.7) / 0.4)), L = [[distText(W.high * M_PER_UNIT), 7, 0], n ? [n === 1 ? 'from 1 pool' : `from ${n} pools`, 4, 5.4] : null];
  g.save(); g.globalAlpha = on; g.textAlign = d > 0 ? 'left' : 'right'; g.textBaseline = 'alphabetic'; g.shadowColor = 'rgba(8,26,72,.9)'; g.shadowBlur = 1.6 * u; g.fillStyle = '#ffffff'; g.lineJoin = 'round'; g.strokeStyle = 'rgba(12,34,88,.8)'; for (const q of L) if (q) { g.font = `700 ${(q[1] * u).toFixed(1)}px Jost, system-ui, sans-serif`; g.lineWidth = 0.16 * q[1] * u; g.strokeText(q[0], x, y + (q[2] - 1) * u); g.fillText(q[0], x, y + (q[2] - 1) * u); } g.restore();
}
function drawBits(g, R, sx, sy, u, top, bottom, under = 0) {
  const I = plainPuffs(); if (!I) return; const dots = new Map();
  for (const b of R.bits) {
    if ((b.under || 0) !== under) continue; const [x, y, z, p] = bitAt(b, R.clock); if (p >= 1 || p <= 0) continue; const Y = y - z; if (Y < top - 8 || Y > bottom + 8) continue;
    if (b.dot) { if (z > (b.low ?? 0) + 0.05 || p < 0.1) { const c = b.tint || '#fffdfa'; if (!dots.has(c)) dots.set(c, []); const [x1, y1, z1] = bitAt(b, R.clock - 0.022), dx = x - x1, dy = Y - (y1 - z1), l = Math.min(1.3, Math.hypot(dx, dy)); dots.get(c).push([x - dx * 0.5, Y - dy * 0.5, 0.62 * b.r * (1 - 0.6 * p), l * 0.5, Math.atan2(dy, dx)]); } continue; }
    const e = R.clock - b.at, r = 1.45 * b.r * (0.35 + 0.65 * ss(e / 0.12)) * (1 + (b.grow ?? 1.4) * p); g.globalAlpha = (b.faint ?? 0.85) * (1 - p) * ss(e / 0.05); g.drawImage((b.of === 'drop' ? I.spray : I.puff)[(b.n ??= Math.floor(4 * Math.random()))], sx(x) - r * u, sy(Y) - r * u, 2 * r * u, 2 * r * u);
  }
  g.globalAlpha = 1; for (const [c, L] of dots) { g.fillStyle = c; g.beginPath(); for (const [x, y, r, l, a] of L) { const q = r * u * (l > r ? 0.8 : 1), m = (r + l) * u; g.moveTo(sx(x) + m * Math.cos(a), sy(y) + m * Math.sin(a)); g.ellipse(sx(x), sy(y), m, q, a, 0, TAU); } g.fill(); }
}
export function air(g, S, o, u, sx, sy, top, bottom, under = false) {
  const R = runOf(S, o); if (under) { keep(() => drawBits(g, R, sx, sy, u, top, bottom, 1), null, []); return; }
  keep(() => {
    if (R.live && R.airy && R.airy.mist) put(g, R.airy.im, R.airy.mist, R.F.fine); drawBits(g, R, sx, sy, u, top, bottom);
    if (!o.calm) close(g, S, o, R, sx, sy, u, top, bottom); tells(g, S, o, R, sx, sy, u);
  }, null, []);
}

const overWater = S => (S.y > BIG.y0 - 6 && S.y < BIG.y1 + 6 ? inAt(S.x, S.y) > 1 : poolAt(S.x, S.y));
export const under = () => -0.03;
export const shadow = S => (S.world.mode === 'fly' && S.world.t < 0.5 ? `rgba(8,30,92,${(0.62 * ss((S.world.t - 0.12) / 0.38)).toFixed(3)})` : S.air > 0 && S.world.toss ? (q => `rgba(${[[84, 8], [110, 30], [190, 92]].map(([a, b]) => Math.round(lerp(a, b, q)))},${(0.5 + 0.12 * q).toFixed(3)})`)(ss((depthAt(S.x, S.y) + 2) / 5)) : overWater(S) ? 'rgba(8,30,92,.62)' : 'rgba(84,110,190,.5)'), falls = S => (S.air > 0 ? (S.world.mode === 'fly' ? [0.02, 0.02, 0.02, 1] : [0.3, 0.24]) : SUN);
export const nearer = S => { const W = S.world; return S.air > 0 && W.mode === 'fly' ? W.up * 0.22 : (W.up || 0) * (W.toss ? 0.8 : 0.22) + 0.5 * (riseAt(S.x, S.y) + W.land.up); };
export const lies = riseAt, ownWind = true;
export const view = (S, o, tall) => { const R = runOf(S, o); R.tall = tall; const near = moves(S, o) ? LOW ** -NEARER : 1, cam = R.z ? 1 / (R.q * R.z) : 1, up = ss(R.high / 0.3), far = lerp(0.812, 0.548, R.y > 1300 ? up : 0) / Math.max(0.5, cam), z = 0.9 * lerp(near, 1, up) * (1 - 0.34 * R.high); R.z = Math.min(1.04, softly(z, far, 0.06)); return { e: 0, z: o.calm && !o.live ? 1 : R.z, top: 0 }; };
export const camera = (S, o) => { const R = runOf(S, o); return { z: 1, at: o.calm && !o.live ? 0 : 0.075 }; };
const true_ = S => highUp(S) / ((RUNS.get(S) || {}).q || 1);
export const up = S => (S.air > 0 ? true_(S) : 0), carried = S => (S.air > 0 ? 0 : true_(S));
export const wisp = (S, p) => ([(p.y > BIG.y0 && p.y < BIG.y1) || poolAt(p.x, p.y) ? '226,242,255' : '34,112,196', S.down > 0 ? 0 : 1.15]);
const HELD = new WeakMap(), hump = (x, c, w) => Math.max(0, 1 - ((x - c) / w) ** 2);
export function stance(S) {
  const W = S.world, t = S.time || 0; let P = HELD.get(S); if (!P || t < P.t - 0.05) HELD.set(S, P = { t, k: 0, lift: 0, ln: 0, trick: {}, flew: -9 }); if (W.mode === 'fly' && S.air > 0) P.flew = t; const to = S.down > 0 || S.ended || !S.started ? null : holds(S, W, t - P.flew); const dt = clamp(t - P.t, 0, 0.1), q = 1 - Math.exp(-dt * 13); P.t = t;
  P.k = S.down > 0 ? 0 : P.k + ((to ? 1 : 0) - P.k) * q; if (!to && P.k < 0.04) { P.trick = {}; P.lift = 0; return null; }
  const ln = clamp(S.vx / 62, -0.95, 0.95); P.lift += ((to ? to.lift : 0) - P.lift) * q; P.ln = to ? lerp(ln, to.ln, P.k) : ln; for (const n of new Set([...Object.keys(P.trick), ...Object.keys(to ? to.trick : {})])) P.trick[n] = lerp(P.trick[n] || 0, (to && to.trick[n]) || 0, q);
  return { lift: P.lift, ln: P.ln, cast: 1, trick: { ...P.trick } };
}
function holds(S, W, since) {
  const ln = clamp(S.vx / 62, -0.95, 0.95), y = S.y;
  if (W.mode === 'fly' && S.air > 0) { const e = W.t, low = W.vz < 0 ? 1 - ss((W.up - 6) / 22) : 0; return { lift: 0.35, ln: ln * 0.75, trick: { ext: Math.max(hump(e, 0.1, 0.4), 0.85 * low), tuck: 0.35 * hump(e, 0.75, 0.4), spread: 0.95 * ss((e - 0.7) / 0.6) * (1 - 0.6 * low) } }; }
  if (S.air > 0) { const i = W.met ? W.met - 1 : -1, e = i >= 0 && W.rode[i] ? S.time - W.rode[i] : 1, low = W.vz < 0 ? 1 - ss((W.up - 1) / 7) : 0; return { lift: 0.25, ln: ln * 0.8, trick: W.dropped ? { arms: 0.8 } : { ext: Math.max(hump(e, 0.02, 0.22), 0.7 * low), tuck: 0.75 * hump(e, 0.42, 0.34), spread: 0.4 * hump(e, 0.45, 0.4) } }; }
  if (W.wet) { const k = ss(W.hold / 0.8); return { lift: 0, ln: ln * (1 - 0.6 * k), trick: { absorb: lerp(0.45, 0.2, k), spread: lerp(0.4, 1, k) } }; }
  if (since < 0.6) return { lift: 0, ln: ln * ss(since / 0.4), trick: { absorb: 1 - ss((since - 0.14) / 0.42), spread: 0.45 * (1 - ss(since / 0.4)) } };
  if (W.mode === 'water' && W.shave > 0.2) return { lift: 0, ln: clamp(ln * 1.15, -0.95, 0.95), trick: { absorb: 0.4 * W.shave, spread: 0.12 + 0.03 * W.run } };
  const q = ALL.find((q, i) => !W.b[i] && y > q.y - q.R && y < q.y + 2); if (q) return { lift: 0, ln, trick: { absorb: 0.75 * ss((W.up / q.H - 0.25) / 0.6) } };
  return null;
}
