import { draws } from './slalomluck.js';
import { keep } from './slalompalette.js';
import { loopAt, play } from '../core/sfx.js';
import { bell } from './slalomsong.js';
import { openPictures } from './slalompictures.js';
import { PICS, LAY as G } from './slalombeaverslay.js';
import { under } from './slalombeaversunder.js';
import { before, eyeOf, flattens, plate, stirs, tall } from './slalombeaverstall.js';
import { LAND } from './slalombeavershills.js';
import { FACE, TURN, frontAt, goes, green, lies, share, spotOf, spring, waveX, waveZ, waveHigh } from './slalombeavers.js';
import { ACROSS, pace, theWater } from './slalombeaverswater.js';
import { deepAt, ending, feels, lead, lifts, raft, sweeps as swept, pond as lastPond, rest, sheet, spray, surge, taken } from './slalombeaversend.js';
import { SURGE, endOf, herAt, surgeAt } from './slalombeaversfill.js';
import { cracks, frozen, happens, pondOfGap, pondPic, poured, running as leaking, scores, shards, skates, swirls } from './slalombeaversice.js';
import { resting, restPics } from './slalomrest.js';
import { along as race, among, below as grooves } from './slalomotterrun.js';
export { meets } from './slalomotterrun.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const SNOW = '#eef1f8';
const snd = f => { try { f(); } catch {  } }, panAt = x => clamp((x - 50) / 60, -0.6, 0.6), ring = (notes, vel, after = 0, gap = 0.08) => notes.forEach((n, i) => bell(n, { vel, after: after + gap * i, pan: 0.15 * (i % 2 ? 1 : -1) }));

const MADE = new Map(), once = (key, f) => { let v = MADE.get(key); if (v === undefined) MADE.set(key, v = f()); return v; };
resting(() => restPics(MADE));
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const soft = name => (typeof document === 'undefined' ? null : once(name, () => keep(() => { const c = canvas(64, 64), q = c.getContext('2d'), f = q.createRadialGradient(32, 32, 0, 32, 32, 32); const [r, g, b] = name === 'foam' ? [232, 236, 236] : [96, 118, 166]; f.addColorStop(0, `rgba(${r},${g},${b},.95)`); f.addColorStop(0.5, `rgba(${r},${g},${b},.5)`); f.addColorStop(1, `rgba(${r},${g},${b},0)`); q.fillStyle = f; q.fillRect(0, 0, 64, 64); return c; }, null, [])));
const TUFTS = 8, tufts = name => (typeof document === 'undefined' ? null : once('tufts' + name, () => keep(() => {
  const N = 72, c = canvas(N * TUFTS, N), q = c.getContext('2d'), I = q.createImageData(N * TUFTS, N), d = I.data, h2 = (x, y, k) => hash(x * 1.7 + y * 57.3 + k * 911), ns = (x, y, k) => { const a = Math.floor(x), b = Math.floor(y), f = ss(x - a), g = ss(y - b); return lerp(lerp(h2(a, b, k), h2(a + 1, b, k), f), lerp(h2(a, b + 1, k), h2(a + 1, b + 1, k), f), g); }, fb = (x, y, k) => 0.5 * ns(x, y, k) + 0.27 * ns(x * 2.1, y * 2.1, k + 1) + 0.15 * ns(x * 4.3, y * 4.3, k + 2) + 0.08 * ns(x * 8.7, y * 8.7, k + 3), [lo, hi] = name === 'snow' ? [[186, 202, 230], [255, 252, 246]] : [[150, 162, 176], [250, 246, 236]];
  for (let k = 0; k < TUFTS; k++) { const at = (x, y) => { const u = (x - N / 2) / (N / 2), v = (y - N / 2) / (N / 2), r = Math.hypot(u, v); return 1.05 - 1.25 * r + 1.9 * (fb(x / 13 + 9 * k, y / 13, k * 7) - 0.5); }; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = at(x, y), l = clamp(0.62 + 1.5 * (a - at(x - 3, y - 2.2)), 0, 1), r = Math.hypot(x - N / 2, y - N / 2) / (N / 2), o = (y * N * TUFTS + k * N + x) * 4; for (let i = 0; i < 3; i++) d[o + i] = lerp(lo[i], hi[i], l); d[o + 3] = 255 * ss(a * 1.25) * ss((1 - r) * 5); } }
  q.putImageData(I, 0, 0); return c; }, null, [])));

const RUNS = new WeakMap();
function runOf(S, o) {
  let R = RUNS.get(S); if (!o) return R;
  const end = o.stop ? o.stop.t : 0, t = S.started ? (S.time || 0) + end : 0, now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0;
  if (!R || t < R.t - 0.05) RUNS.set(S, R = { t, dt: 0, n: 0, seen: S.world.ev.length, bits: [], clock: 0, way: [], jets: G.leaks.map(() => 1), rills: G.leaks.map(() => 0), fill: G.dams.map(q => q.full), wake: [], sticks: [], spills: [], dry: G.leaks.map((q, i) => (S.world.leaks[i] > 0 ? 1 : 0)), bank: [], turn: 0, thrown: 0, note: 0, broke: [], pals: new Map() });
  const dt = S.started ? t - R.t : o.idle != null || o.live ? now - (R.now ?? now) : 0; if (t !== R.t || (dt > 0 && now !== R.now)) { R.dt = clamp(dt, 0, 0.05); R.t = t; R.n++; }
  R.now = now; R.live = !!o.live; R.calm = !!o.calm; R.x = o.x + (o.stop ? o.stop.dx || 0 : 0); R.y = o.y + (o.stop ? o.stop.dy || 0 : 0); return see(S, R);
}
function heard(S, R, k, a, b, c) {
  const W = S.world, pan = panAt(R.x);
  if (k === 'burst') { const q = a < G.gaps.length ? G.gaps[a] : G.last, p = panAt(q.x); play('ice', { gain: 1, rate: 0.45, lp: 3200, pan: p }); play('stonebreak', { gain: 0.7, rate: 0.6, lp: 1200, pan: p }); play('snap', { gain: 0.9, rate: 0.75, delay: 0.16, pan: p }); play('clatter1', { gain: 1, rate: 0.85, delay: 0.24, pan: p }); play('twigs', { gain: 0.9, delay: 0.28, pan: p }); play('breach', { gain: 1, rate: 0.9, lp: 4200, delay: 0.26, pan: p }); ring([0, 4, 7], 0.4, 0.3); }
  else if (k === 'ice') play('swash', { gain: 0.35, rate: 1.7, lp: 5200, pan });
  else if (k === 'bite') { play('scrape', { gain: 0.6, rate: 1.15, pan }); play('ice', { gain: 0.35, rate: 1.4, pan }); }
  else if (k === 'stops') play('thud2', { gain: 0.4, rate: 1.2, lp: 700, pan });
  else if (k === 'cutfree') { play('ice', { gain: 1, rate: 0.6, pan }); play('ice', { gain: 0.7, rate: 0.9, delay: 0.09, pan: -pan }); play('stonebreak', { gain: 0.6, rate: 0.5, lp: 900, delay: 0.05 }); }
  else if (k === 'sticks') { play('clatter1', { gain: 0.8, rate: 0.85 }); play('twigs', { gain: 0.9 }); play('snap', { gain: 0.6, rate: 0.9, delay: 0.05 }); }
  else if (k === 'led') { play('swash', { gain: 0.45, rate: 1.15, lp: 3600, pan }); ring([4, 7], 0.36); }
  else if (k === 'lost') play('swash', { gain: 0.75, rate: 0.85, lp: 2200, pan: panAt(b + 40 * G.turns[a].side) });
  else if (k === 'packed') { const q = G.leaks[a], p = panAt(q.x), big = q.w > 1.4; play('ice', { gain: 0.9, rate: big ? 0.5 : 0.7, lp: 4200, pan: p }); play('thud2', { gain: 1, rate: big ? 0.7 : 0.9, lp: 1100, pan: p }); play('snap', { gain: 0.5, rate: 0.8, delay: 0.04, pan: p }); ring(big ? [7, 9, 11, 14] : [7, 11], 0.42, 0.06); }
  else if (k === 'wash') { play('plunge1', { gain: 0.9, rate: 1.05 }); play('splash1', { gain: 0.8 }); }
  else if (k === 'leap' || k === 'over') { const n = Math.round(6 * share(W)); if (!(W.open[G.gaps.length] > 0)) { play('breach', { gain: 0.6 + 0.4 * share(W), rate: 0.8 }); play('clatter1', { gain: 0.7, rate: 0.8, delay: 0.08 }); play('snap', { gain: 0.6, rate: 0.75, delay: 0.14 }); } if (k === 'leap') ring([0, 4, 7, 9, 11, 14].slice(0, Math.max(2, n)), c ? 0.5 : 0.4, 0.06); }
  else if (k === 'ride') { play('plunge2', { gain: 0.8, rate: 0.85 }); play('swash', { gain: 0.8, rate: 0.8 }); }
  else if (k === 'foam') play('swash', { gain: 0.7, rate: 1.1, pan });
  else if (k === 'off') { play('plunge2', { gain: 1, rate: 0.9 }); play('swash', { gain: 0.8, rate: 0.75, delay: 0.1 }); }
  else if (k === 'home') play('swash', { gain: 0.7, rate: 0.7, lp: 3000 });
}
function running(S, R) {
  const W = S.world, V = W.wave, on = S.started, near = (y, far) => clamp(1 - Math.abs(y - R.y - 14) / far, 0, 1);
  let k = 0; if (on) { for (const q of LED) if (W.open[q.gap] > 0) k = Math.max(k, 0.8 * (R.y - LAG < q.to + 30 ? 1 : near(q.to, 110))); else if (!W.open[q.gap]) k = Math.max(k, 0.18 * near(q.from - 30, 120)); G.leaks.forEach((q, i) => { k = Math.max(k, (q.w > 1.4 ? 1 : 0.62) * R.jets[i] * near(q.y, 90)); }); if (V) k = Math.max(k * (V.on ? 0 : 1), V.on ? 0 : V.left ? 0.75 * near(Math.min(front(R, V), G.home.y), 170) : 0); }
  const high = V && V.f != null ? clamp(waveHigh(V, V.f) / 10.5, 0, 1) : 0, roar = R.end && R.end.E.rides ? (R.end.slam == null ? 0.55 + 0.45 * ss(R.end.e / 0.9) : 0.12 + 0.88 * Math.exp(-(R.clock - R.end.slam) / 1.1)) : V ? (V.on || W.hop ? 0.35 + 0.65 * high : 0.5 * high * near(V.f, 60)) : 0;
  if (k > 0.004 || R.runs) { loopAt('brook', k, 1500 + 4800 * k, 0.3); R.runs = k > 0.004; }
  if (roar > 0.004 || R.roars) { loopAt('waves', roar, 1100 + 4200 * roar * (0.6 + 0.4 * W.foam), 0.25); R.roars = roar > 0.004; }
  const h = G.dams.findIndex(q => q.home); if (V && !R.filled && R.fill[h] > 0.1 && R.fill[h] >= fills(S) - 0.005) { R.filled = 1; const n = Math.round(5 * share(W)); if (n) ring([0, 4, 7, 9, 14].slice(0, n), 0.42, 0.1, 0.12); }
}
const bit = (R, b) => R.bits.push({ at: R.clock, ...b });
const puffs = (R, n, f) => { for (let j = 0; j < n; j++) bit(R, f(Math.random(), Math.random(), j)); };
function bitAt(b, t) { const e = t - b.at, dr = b.drag ?? 1.6, q = (1 - Math.exp(-dr * e)) / dr, gr = b.g ?? 16; return [b.x + b.vx * q, b.y + b.vy * q + (b.go || 0) * e, Math.max(b.floor || 0, b.z + b.vz * e - 0.5 * gr * e * e), e / b.life]; }
const front = (R, V) => V.f + (R.past || 0);
const LAG = 15;
const lagOf = R => { const q = G.gaps.findLast(g => R.y > g.y - 2); return q ? lerp(4.5, LAG, ss((R.y - q.y - 6) / 46)) : LAG; };
function throws(S, R, dt) {
  const W = S.world, was = R.vx; R.vx = S.vx; if (!dt) return; R.turn += (clamp(was == null ? 0 : (S.vx - was) / dt, -150, 150) - R.turn) * Math.min(1, dt * 18);
  const on = !S.ended && !(S.down > 0) && !(S.air > 0) && !(W.pond >= 0) && R.y < G.last.y0, m = on ? clamp((Math.abs(R.turn) - 6) / 36, 0, 1.15) : 0, side = -Math.sign(R.turn) || 1, T = G.turns[W.turns.indexOf(0)], here = T && R.y > G.gates[T.g[0]][2] - TURN.from;
  const led = LED.find(q => W.open[q.gap] > 0 && R.y > G.gaps[q.gap].y + 46 && R.y < q.to + 4);
  { const B = W.bend, v = here && B && T.lead ? Math.min(1, B.got) : 0, n = Math.floor(v * 3); if (n > R.note && n < 3) { if (R.live) snd(() => { play('snowfall', { gain: 0.4, rate: 1.15 + 0.15 * n, pan: panAt(R.x + side * 14) }); ring([n > 1 ? 4 : 2], 0.3); }); } R.note = n; }
  if (m < 0.05 || !led) return;
  R.thrown += m * dt * 221 * (R.calm ? 0.4 : 1); const x0 = R.x + side * 1.4, y0 = R.y + 0.9, z0 = 0.4 + (S.world.up || 0);
  while (R.thrown >= 1) {
    R.thrown--; const h = Math.random(), h2 = Math.random(), e = 0.2 + 0.08 * h, x1 = R.x + side * (3.4 + 3.4 * h2), y1 = y0 + S.speed * e * 0.35 + 2 * (h - 0.5), gr = 60;
    bit(R, { x: x0, y: y0, z: z0, vx: (x1 - x0) / e, vy: (y1 - y0) / e, vz: (0.5 - z0 + 0.5 * gr * e * e) / e, r: 0.5 + 0.8 * h2, life: e, g: gr, drag: 0.001, lump: 1, behind: 1 });
  }
  if (m < 0.2) return; const L = R.bank.at(-1); if (L && Math.hypot(L.px - R.x, L.py - R.y) < 0.8) return;
  for (const [o, k] of [[3.7, 0.72], [5.2, 1]]) { const n = R.laid = (R.laid || 0) + 1; R.bank.push({ px: R.x, py: R.y, x: R.x + side * (o + 1.1 * (hash(n) - 0.5)), y: R.y + 0.5 + 1.2 * (hash(n + 5) - 0.5), m, at: R.clock + 0.11 + 0.05 * hash(n + 2), n: Math.floor(8 * hash(n * 3.7 + 1)), k: k * (0.8 + 0.5 * hash(n + 9)) }); }
}
function shaken(S, R) {
  R.met ||= new Map(); for (const o of S.obs) {
    if (o.y > R.y + 14) break; if (o.y < R.y - 14) continue; const at = o.bend ? o.bend.at : o.shook ?? -9; if (S.time - at > 0.25 || R.met.get(o) === at) continue; R.met.set(o, at); const v = Math.max(16, S.speed), side = Math.sign(o.x - R.x) || 1;
    if (o.bend) puffs(R, 34, (h, h2) => ({ x: o.x + (h - 0.5) * 2.6 * o.r, y: o.y - 0.6 + 1.2 * h2, z: 0.6 + 5 * Math.random(), vx: (h - 0.5) * 20 + side * 5, vy: v * (0.15 + 0.4 * h2), vz: 3 + 10 * h2, r: 0.25 + 0.8 * h * h2, life: 0.5 + 0.5 * h2, g: 30 }));
    else { const tall = o.kind === 'tree' && o.r < 2.6 ? 1 : 0; puffs(R, 26, (h, h2) => ({ x: R.x + (o.x - R.x) * 0.5 + (h - 0.5) * 4, y: R.y + 0.8, z: 0.4 + 2 * h2, vx: (h - 0.5) * 34, vy: -6 + 18 * h2, vz: 8 + 14 * h2, r: 0.35 + 0.9 * h * h2, life: 0.5 + 0.4 * h2, g: 40 })); if (tall) puffs(R, 40, (h, h2, j) => ({ at: R.clock + 0.12 + 0.5 * h2, x: o.x + (h - 0.5) * 7, y: o.y + (Math.random() - 0.5) * 3, z: 8 + 13 * h2, vx: (h - 0.5) * 5, vy: 1, vz: -1, r: 0.3 + 0.9 * Math.random() * h2, life: 1.1, g: 24 })); }
  }
}
function swells(S, R) {
  const L = S.world.land; if (L.up > 0.05) { if (!R.aloft) puffs(R, 16, (h, h2) => ({ x: R.x + (h - 0.5) * 5, y: R.y - 1.5 * h2, z: (S.world.up || 0) + 0.2, vx: S.vx * 0.5 + (h - 0.5) * 9, vy: S.speed * (0.35 + 0.35 * h2), vz: 2 + 5 * h2, r: 0.3 + 0.6 * h * h2, life: 0.45 + 0.3 * h2, g: 14, behind: 1 })); R.aloft = Math.max(R.aloft || 0, L.up); return; }
  if (!R.aloft) return; const k = clamp(R.aloft / 3.4, 0, 1); R.aloft = 0; if (k < 0.12 || S.down > 0) return;
  puffs(R, Math.round(16 + 44 * k), (h, h2, j) => ({ x: R.x + (h - 0.5) * 3.4, y: R.y + 0.8 * h2, z: (S.world.up || 0) + 0.2, vx: S.vx * 0.55 + (j % 2 ? 1 : -1) * (7 + 24 * h) * (0.5 + 0.5 * k), vy: S.speed * (0.3 + 0.5 * h2), vz: 4 + 11 * h2 * k, r: 0.35 + 1.0 * h * h2, life: 0.4 + 0.35 * h2, g: 32, behind: 1 })); if (R.live) snd(() => { play('land', { gain: 0.2 + 0.4 * k, rate: 0.9, pan: panAt(R.x) }); play('snowfall', { gain: 0.3 + 0.4 * k, rate: 0.72, pan: panAt(R.x) }); });
}
const burst = (R, n, x, y, z, wide, ahead, salt = 0, wet = false) => { for (let j = 0; j < n; j++) { const J = j + salt, h = hash(J + 3), h2 = hash(J + 11), h3 = hash(J + 17), d = j % 2 ? 1 : -1, big = hash(J + 41) ** 3.4, l = lerp(1.3, 13, big), slow = 1 - 0.45 * big; R.sticks.push({ at: R.clock + 0.05 * hash(j), x: x + d * (0.12 + 0.4 * h) * wide, y: y + (h2 - 0.5) * 5, z: z + 2.5 * h3, vx: d * (7 + 24 * h * h + 10 * hash(J + 7)) * slow, vy: ahead * (j % 5 ? 0.15 + 0.7 * h2 * h2 : 0.9 + 0.4 * h2), vz: (j % 7 === 3 ? 25 + 12 * h3 : 6 + 15 * h3) * slow, a: TAU * hash(J + 23), w: (hash(J + 29) - 0.5) * 11 * slow, p: (hash(J + 43) - 0.5) * 2, pw: (hash(J + 47) - 0.5) * 13 * slow, l, r: (0.09 + 0.036 * l) * (0.7 + 0.7 * hash(J + 31)), bow: (hash(J + 53) - 0.5) * 0.16, c: hash(J + 59) < 0.06 ? 5 : [0, 1, 1, 2, 4, 4, 6, 3][Math.floor(8 * hash(J + 61))], snow: hash(J + 67) < 0.4, wet: wet && j % 5 < 3 }); const q = R.sticks.at(-1), T = (q.vz + Math.sqrt(q.vz * q.vz + 88 * q.z)) / 44; if (Math.abs(q.x + q.vx * T - x) > 17 || q.vy * T > 30) q.wet = false; aside(q); } };
const aside = q => { const T = (q.vz + Math.sqrt(q.vz * q.vz + 88 * q.z)) / 44 + 0.08; if (q.wet && q.vy * T < 22) return; const x = q.x + q.vx * T, w = wayAt(q.y + q.vy * T), far = 8.5 + 0.45 * q.l, d = x - w; if (Math.abs(d) < far) q.vx += ((d || q.vx) < 0 ? -far - d : far - d) / T; };
const wayAt = y => { const W = G.way; let i = 1; while (i < W.length - 1 && W[i][1] < y) i++; const a = W[i - 1], b = W[i]; return lerp(a[0], b[0], clamp((y - a[1]) / (b[1] - a[1] || 1), 0, 1)); };
const WOODS = [['#2f2a27', '#6d645b', '#b5a894'], ['#1f1814', '#47382d', '#8b7259'], ['#2b201a', '#5f4836', '#a88663'], ['#37312c', '#80766a', '#cbbda6'], ['#241b16', '#523c2d', '#977555'], ['#4b3823', '#a37f52', '#e6cb98'], ['#2a2522', '#5c544d', '#a3978a']];
const EYE = 62, closer = h => 1 / (1 - clamp(h, 0, 34) / EYE), toward = (g, R, h, sx, sy) => { const k = closer(h), X = sx(50), Y = sy(R.mid); g.translate(X, Y); g.scale(k, k); g.translate(-X, -Y); };
function log(g, q, x, y, z, a, p, f, sx, sy, u, al, sunk = 0, R = null) {
  const c = Math.cos(a) * Math.cos(p), s = Math.sin(a) * Math.cos(p), v = Math.sin(p), P = [], n = 3; for (let i = 0; i <= n; i++) { const t = i / n - 0.5, b = q.bow * q.l * (0.25 - t * t) * 4; P.push([x + c * q.l * t - Math.sin(a) * b, y + s * q.l * t + Math.cos(a) * b, z + v * q.l * t, q.r * (1.05 - 0.45 * (t + 0.5))]); }
  const band = (at, from, to, color) => { const W = P.map(at), L = [], M = []; W.forEach(([X, Y, r], i) => { const A = W[Math.max(0, i - 1)], B = W[Math.min(n, i + 1)], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, up = dx < 0 ? 1 : -1, nx = -dy / l * -up, ny = dx / l * -up; L.push([X + nx * r * from, Y + ny * r * from]); M.push([X + nx * r * to, Y + ny * r * to]); }); g.fillStyle = color; g.beginPath(); L.forEach((k, i) => (i ? g.lineTo(...k) : g.moveTo(...k))); for (let i = M.length - 1; i >= 0; i--) g.lineTo(...M[i]); g.closePath(); g.fill(); }, seen = ([X, Y, Z, r]) => [sx(X), sy(Y - Z), r * u];
  if (!sunk) { g.globalAlpha = al * 0.5 / (1 + 0.05 * Math.max(0, z - f)); band(([X, Y, Z, r]) => { const h = Math.max(0, Z - f); return [sx(X + 1.15 * h + 0.25), sy(Y - f + 0.8 * h + 0.2), r * u]; }, -1, 1.1, '#4f679a'); }
  const up = R && z - f > 1; if (up) { g.save(); toward(g, R, z - f, sx, sy); }
  g.globalAlpha = al; const [dark, own, sun] = WOODS[q.c]; band(seen, -1, 1, dark); band(seen, -1, 0.35, own); if (q.snow && !sunk) band(seen, -1.1, -0.15, '#eaeef6'); else band(seen, -0.86, -0.42, sun);
  if (q.r > 0.24) { const E = seen(P[v * (s > 0 ? 1 : -1) >= 0 ? (s > 0 ? n : 0) : s > 0 ? n : 0]); g.fillStyle = q.c === 5 ? '#ecd3a4' : '#b39670'; g.beginPath(); g.ellipse(E[0], E[1], E[2] * 0.92, E[2] * 0.92 * Math.max(0.25, Math.abs(s) * 0.7 + 0.2), a + Math.PI / 2, 0, TAU); g.fill(); }
  if (up) g.restore();
}
const BREAKS = [...G.gaps.map((q, k) => ({ k, x: q.x, y: q.y, dam: G.dams.findIndex(d => d.gap === k) })), { k: G.gaps.length, x: G.last.x, y: G.last.lip, dam: G.dams.findIndex(d => d.last) }], HALF = 27;
const gone = (S, R, k) => { const B = R.broke[k]; return B ? R.clock >= B.at - 0.02 : k < G.gaps.length ? S.world.open[k] > 0 : !!S.world.wave; };
const clumps = q => once('clumps' + q.k, () => {
  const D = G.dams[q.dam], C = D.c.slice().sort((a, b) => a[0] - b[0]), line = x => { let i = 1; while (i < C.length - 1 && C[i][0] < x) i++; return lerp(C[i - 1][1], C[i][1], (x - C[i - 1][0]) / (C[i][0] - C[i - 1][0])); }, h = n => hash(n + 41 * q.k), z = 0.115 * (q.y - D.y0), out = [], N = 14, T = [-11, -1, 26];
  const X = (i, r) => (i === 0 ? -HALF - 5 : i === N ? HALF + 5 : (i / N * 2 - 1) * HALF + 2.2 * (h(i * 7 + r) - 0.5)) + q.x, Y = (i, r) => line(X(i, r)) - z * 0.75 + T[r] + (r === 1 ? 4 * (h(i * 5 + 3) - 0.5) : 0);
  for (let i = 0; i < N; i++) for (let r = 0; r < 2; r++) { const P = [[X(i, r), Y(i, r)], [X(i + 1, r), Y(i + 1, r)], [X(i + 1, r) + 1.6 * (h(i * 3 + r + 1) - 0.5), (Y(i + 1, r) + Y(i + 1, r + 1)) / 2], [X(i + 1, r + 1), Y(i + 1, r + 1)], [X(i, r + 1), Y(i, r + 1)], [X(i, r) + 1.6 * (h((i - 1) * 3 + r + 1) - 0.5), (Y(i, r) + Y(i, r + 1)) / 2]]; out.push({ P, x: (P[0][0] + P[1][0]) / 2, y: r ? P[0][1] + 5 : (P[0][1] + P[4][1]) / 2, r, i, h: h(i * 11 + r * 5), h2: h(i * 13 + r * 3 + 2) }); }
  return out;
});
const torn = c => (c.J ||= c.P.flatMap((a, i) => { const b = c.P[(i + 1) % c.P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 1.1)), out = []; for (let k = 0; k < n; k++) { const e = k / n, key = Math.round((a[0] + b[0]) * 3) + Math.round((a[1] + b[1]) * 5) * 7, j = Math.abs((a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]) ? k : n - k)), w = k ? 2.6 * (hash(key + j * 3.1) - 0.5) : 0, w2 = k ? 2.6 * (hash(key + j * 7.7 + 5) - 0.5) : 0; out.push([lerp(a[0], b[0], e) + w, lerp(a[1], b[1], e) + w2]); } return out; }));
const lets = (B, c) => 0.02 + Math.max(0, Math.abs(c.x - B.x) - 3.5) / (B.last ? 100 : 48) + 0.05 * c.h + (c.r ? 0.04 : 0);
function see(S, R) {
  if (R.did === R.n) return R; R.did = R.n; R.clock += R.dt; const W = S.world, dt = R.dt, E = W.ev, lag = R.lag = lagOf(R); if (S.ended && W.wave) R.past = (R.past || 0) + dt * Math.max(46, W.wave.v * 0.8); if (R.seen > E.length) R.seen = 0;
  ending(S, R, dt, { puffs, burst, snd, front, bed, swimmers, flattens, water: theWater() });
  { const L = R.way.at(-1); if (!L || Math.hypot(R.x - L[0], R.y - L[1]) > 1.6) R.way.push([R.x, R.y]); }
  for (; R.seen < E.length; R.seen++) {
    const [at, k, a, b, c] = E[R.seen]; if (at > R.t) break; if (R.t - at > 1.5) continue; if (R.live) snd(() => heard(S, R, k, a, b, c));
    if (k === 'lost') R.spills.push({ x: b, y: c, side: G.turns[a].side, at: R.clock, from: R.y - lag });
    happens(R, k, a);
    if (k === 'burst') { const q = BREAKS[a]; R.broke[a] = { at: R.clock + 0.24, x: q.x, n: 0, last: a === G.gaps.length, lean: R.clock }; }
    if ((k === 'leap' || k === 'over') && !R.broke[G.gaps.length]) { R.broke[G.gaps.length] = { at: R.clock, x: a, n: 0, last: 1 }; burst(R, 40, a, b - 1, G.last.z - 3, 16, 62); puffs(R, 70, (h, h2) => ({ x: a + (h - 0.5) * 24, y: b + 1, z: G.last.z * h2, vx: (h - 0.5) * 40, vy: 14 + 36 * Math.random(), vz: 3 + 20 * Math.random(), r: 0.5 + 1.5 * h2 * h2, life: 0.5 + 0.6 * Math.random(), g: 36, w: 1, behind: 1 })); }
    if (k === 'packed') { const q = G.leaks[a], [x, y] = spring(q); puffs(R, Math.round(40 * q.w), (h, h2) => ({ x: x + (h - 0.5) * 2 * q.w, y: y + 0.5, z: q.z, vx: -q.side * (6 + 20 * h2) + (h - 0.5) * 40, vy: 4 + 22 * h2, vz: 4 + 16 * h, r: 0.4 + 1.1 * h2, life: 0.4 + 0.35 * h, g: 40, w: h2 > 0.3 ? 1 : 0 })); }
    else if (k === 'wash') puffs(R, 40, (h, h2) => ({ x: b + (h - 0.5) * 4, y: c + 1, z: 0.4, vx: (h - 0.5) * 44, vy: S.speed * 0.55 + 14 * h2, vz: 9 + 20 * h2, r: 0.4 + 1.0 * h, life: 0.5 + 0.35 * h2, g: 44, w: 1 }));
    else if (k === 'ride') puffs(R, 46, (h, h2) => ({ x: a + (h - 0.5) * 6, y: b, z: W.up, vx: (h - 0.5) * 46, vy: -8 - 16 * h2, vz: 8 + 22 * h2, r: 0.5 + 1.3 * h, life: 0.6 + 0.4 * h2, g: 36, go: S.speed, w: 1 }));
  }
  { const to = W.wave && (W.wave.on || W.hop) ? 0 : 1; R.loose = R.loose == null || !W.wave ? to : R.loose + clamp(to - R.loose, -dt * 4, dt / 1.3); }
  R.drift = (R.drift || 0) + dt * 31; throws(S, R, dt); skates(S, R); shaken(S, R); swells(S, R);
  for (const q of BREAKS) { const B = R.broke[q.k]; if (!B || B.done) continue; const e = R.clock - B.at, C = clumps(q), v = q.k < G.gaps.length ? 46 : 60; C.forEach((c, i) => { if (B[i] || e < lets(B, c)) return; B[i] = 1; B.n++; let y = c.y; for (let j = 0; j < 4; j++) y = c.y + lies(c.x, y); burst(R, 8, c.x, y + 3, 2, 7, v, 40 + i * 9 + q.k * 271, Math.abs(c.x - q.x) < 17); puffs(R, 7, (h, h2) => ({ x: c.x + (h - 0.5) * 5, y: c.y + 4 * h2, z: 2 * h, vx: (h - 0.5) * 26, vy: v * (0.4 + 0.7 * h2), vz: 5 + 13 * Math.random(), r: 0.6 + 1.5 * h2 * h2, life: 0.4 + 0.35 * h, g: 34, w: h2 > 0.35 ? 1 : 0, behind: 1 })); }); if (B.n >= C.length) B.done = 1; }
  for (const q of LED) { const y = R.y - lag; if (!(W.open[q.gap] > 0) || y < q.from || y > q.to || !dt) continue; const at = R.way.findLast(p => p[1] <= y) || R.way[0]; if (at) for (let j = 0; j < (lag < 13 ? 5 : 2); j++) if (Math.random() < dt * 42) bit(R, { x: at[0] + (Math.random() - 0.5) * 4, y: at[1], z: 0.5 + lies(...at), vx: (Math.random() - 0.5) * 16, vy: S.speed * (0.7 + 0.5 * Math.random()), vz: 5 + 10 * Math.random(), r: 0.35 + 0.9 * Math.random(), life: 0.3 + 0.25 * Math.random(), g: 34, w: 1, behind: 1 }); }
  G.leaks.forEach((q, i) => { const v = W.leaks[i] > 0 ? leaking(R, i) : 1; R.jets[i] = W.leaks[i] > 0 && R.dry[i] >= 1 ? 0 : v; R.rills[i] = clamp(R.rills[i] + (S.y > q.y - 190 ? dt / 1.3 : 0), 0, 1); if (v < 0.6) R.dry[i] = Math.min(1, R.dry[i] + dt / 0.9); });
  for (const q of R.spills) if (!q.out && R.clock - q.at >= Math.max(0, (q.y - q.from) / 50)) { q.out = 1; R.bank = R.bank.filter(b => Math.hypot(b.x - q.x - q.side * 3, b.y - q.y) > 6.5); puffs(R, 56, (h, h2) => ({ x: q.x + q.side * 2, y: q.y + (h - 0.5) * 7, z: 0.6, vx: q.side * (16 + 40 * h2), vy: 6 + 26 * h, vz: 5 + 17 * Math.random(), r: 0.45 + 1.2 * h, life: 0.5 + 0.4 * h2, g: 34, w: h2 > 0.35 ? 1 : 0 })); }
  for (const q of BREAKS) if (gone(S, R, q.k)) { const B = R.broke[q.k], e = B ? R.clock - B.at : 9; R.fill[q.dam] = Math.min(R.fill[q.dam], 1 - 0.55 * ss(e / 2.6) - 0.1 * ss(e / 6)); }
  G.dams.forEach((q, i) => { if (q.full > 0.9) return; const V = W.wave, L = LED.find(l => l.pond === i); let to = q.full; if (q.home) { if (R.end && R.end.Q) return; const it = theWater(); if (R.came == null && !(it && it.gl) && V && V.f != null && front(R, V) > G.home.y - 22) { R.came = R.clock; R.stir = 0.9; } if (R.came == null) return; R.stir += ((R.clock - R.came < FILLS ? 0.75 : 0.12) - R.stir) * (1 - Math.exp(-dt / 1.6)); R.fill[i] = fills(S) * ss((R.clock - R.came + 0.4) / (FILLS + 0.6)); return; } else if (L && R.y - lag > L.to + 34) to = q.full + (0.97 - q.full) * L.turns.filter(k => W.turns[k] > 0).length / L.turns.length; R.fill[i] += clamp(to - R.fill[i], 0, dt * (q.home ? 0.24 : 0.26)); });
  const V = W.wave; if (V && waveHigh(V, V.f) > 0.5 && dt > 0) {
    const n = Math.random() < dt * 60 ? 3 : 1; for (let j = 0; j < n * 2; j++) { const x = 8 + 84 * Math.random(), q = frontAt(V, x); if (q.on < 0.2) continue; const F = q.high * FACE.long + 1.5, wh = q.white, e = wh > 0.5 ? Math.random() : 0.96 + 0.1 * Math.random(); if (wh < 0.5 && Math.random() < 0.4) continue;
      const y = V.f + q.back - F * Math.sin(Math.min(1, e) * Math.PI / 2), z = q.high * (wh > 0.5 ? e : 1); bit(R, { x, y, z, vx: (Math.random() - 0.5) * 12, vy: -4 + 14 * Math.random() * wh, vz: 6 + 12 * Math.random(), r: 0.35 + (wh > 0.5 ? 1.2 : 0.7) * Math.random(), life: 0.45 + 0.35 * Math.random(), g: 30, drag: 1, go: S.world.wave.v * 0.96, w: 1, behind: 1 }); }
    if (V.on) { R.wake.push([R.x, V.f - R.y, R.clock]); while (R.wake.length && R.clock - R.wake[0][2] > 0.8) R.wake.shift(); if (Math.random() < dt * 90) bit(R, { x: R.x - Math.sign(S.vx || 1) * 1.2, y: R.y - 0.6, z: W.up, vx: -S.vx * 0.35 + (Math.random() - 0.5) * 8, vy: -6 - 8 * Math.random(), vz: 5 + 10 * Math.random(), r: 0.3 + 0.7 * Math.random(), life: 0.4, g: 26, go: S.speed, w: 1, behind: 1 }); } else R.wake.length = 0;
  }
  if (R.live) snd(() => running(S, R));
  pals(S, R, dt); race(S, R, dt, puffs, snd); if (R.spills.length) R.spills = R.spills.filter(q => q.y > R.y - 150); if (R.sticks.length) R.sticks = R.sticks.filter(q => q.y > R.y - 130 && R.clock - q.at < 7); if (R.bank.length && R.bank[0].y < R.y - 110) R.bank.shift();
  if (R.bits.length) R.bits = R.bits.filter(b => R.clock - b.at < b.life);
  return R;
}
function drawBits(g, R, behind, sx, sy, u, top, bottom) {
  const a0 = g.globalAlpha, L = []; for (const b of R.bits) { if (!!b.behind !== behind || R.clock < b.at) continue; let [x, y, z, e] = bitAt(b, R.clock); const lift = b.on ? lies(x, y) : 0; y -= lift; if (y - z < top - 4 || y - z > bottom + 4) continue; L.push([b, x, y, z, e, b.r * (1 + (b.lump ? 0.3 : 1.1) * e) * u * closer(b.go || b.lump ? 0 : z), lift]); }
  const dark = soft('shade'); for (const [b, x, y, z, e, r] of L) if (z > 0.8 && b.r > 0.45) { const q = r * 1.3; g.globalAlpha = a0 * (b.w ? 0.20 : 0.32) * (b.lump ? 1 : 1 - e * e); g.drawImage(dark, sx(x + 1.15 * z) - q, sy(y + 0.8 * z) - q * 0.7, q * 2, q * 1.4); }
  for (const [b, x, y, z, e, r] of L) { const T = tufts(b.w ? 'foam' : 'snow'), n = b.n9 ??= Math.floor(TUFTS * Math.random()), k = r * 1.25; if (!T) break; g.globalAlpha = a0 * (b.lump ? 0.95 : (1 - e * e) * (b.w ? 0.86 : 0.9)); g.drawImage(T, n * 72, 0, 72, 72, sx(x) - k, sy(y - z) - k, k * 2, k * 2); }
  g.lineCap = 'round'; for (const c of ['#aebccb', '#fbf7ee']) { g.strokeStyle = c; const o = c === '#aebccb' ? 0.10 * u : 0; for (const [b, x, y, z, e, , lift] of L) { if (b.lump) continue; const m = b.r > 0.9 ? 3 : b.r > 0.5 ? 2 : 1, t = R.clock; g.globalAlpha = a0 * 0.75 * (1 - e * e); g.lineWidth = (0.07 + 0.07 * b.r) * u; g.beginPath(); for (let j = 0; j < m; j++) { const h = hash(b.at * 91 + b.x * 7 + j * 13), h2 = hash(b.at * 37 + b.y * 5 + j * 29), k = 1 + 0.5 * h, at = q => { const [X, Y, Z] = bitAt(b, q), s = (q - b.at) * k; return [X + (h - 0.5) * 22 * s, Y - lift + (h2 - 0.5) * 16 * s - Z - 9 * h2 * s + 14 * s * s]; }, p = at(t), w = at(Math.max(b.at, t - 0.012)), go = (b.go || 0) * Math.min(0.012, t - b.at); g.moveTo(sx(w[0]) + o, sy(w[1] + go) + o); g.lineTo(sx(p[0]) + o, sy(p[1]) + o); } g.stroke(); } }
  g.globalAlpha = a0;
}

const LED = G.led || [];
const from = i => (i ? (i > 1 ? 0 : -0.4) : -1);
function brook(it, S, R, q, top, bottom) {
  const W = S.world;
  if (!(W.open[q.gap] > 0)) return; const P = [], behind = R.y - R.lag, head = Math.min(behind, q.to); if (head < q.from) return;
  const n = q.turns.filter(i => W.turns[i] > 0).length, w0 = 2.7 * (1 + 0.1 * n), holes = R.spills.filter(h => h.out && h.y > q.from && h.y < q.to), kept = y => holes.reduce((m, h) => m * (1 - 0.6 * ss((y - h.y + 3) / 6)), 1);
  for (const p of q.source) P.push(p); for (const [x, y] of R.way) if (y >= q.from && y <= head && y > top - 30 && y < bottom + 20) P.push([x, y - lies(x, y)]); if (behind > q.to) { const more = (behind - q.to) / 26; q.into.forEach((p, i) => { if (i < more * q.into.length) P.push(p); }); }
  const B = R.broke[q.gap], e = B ? R.clock - B.at : 9, source = lerp(3.2, 7, ss(e / 0.6)) - 2.6 * ss((e - 1.2) / 2.5);
  let s = 0; const N = q.source.length, out = P.map(([x, y], i) => { if (i) s += Math.hypot(x - P[i - 1][0], y - P[i - 1][1]); return [x, y, 0, 0, s]; }); for (const p of out) { const tip = ss((s - p[4]) / 5 + 0.15); p[2] = w0 * kept(p[1]) * (0.35 + 0.65 * tip); p[3] = behind < q.to + 30 ? 1.15 * (1 - ss((s - p[4] - 1.5) / 7)) : 0; p[2] *= 1 + 0.16 * (behind < q.to + 30 ? 1 - ss((s - p[4] - 3) / 22) : 0); } for (let i = 0; i < N; i++) { out[i][2] = Math.max(out[i][2], 3.4 - 0.2 * i, source * (0.75 + 0.25 * i / N)); out[i][3] = i < 3 ? from(i) : 0.35; } it.run(out, 24, false, behind > q.to + 26 ? 9 : 0);
}

function rush(it, S, R, q, top, bottom) {
  const gap = G.gaps[q.gap]; if (!(S.world.open[q.gap] > 0) || gap.y < top - 70 || gap.y > bottom + 20) return; const B = R.broke[q.gap], e = B ? R.clock - B.at : 9, y0 = gap.y - 12, y1 = gap.y - 8 + 44 * (1 - Math.exp(-3 * e)) + 46 * (1 - Math.exp(-0.75 * e)), P = []; if (e < 0 || y1 < y0 + 4) return;
  const hole = lerp(4, 21, ss(e / 0.5)) - 7 * ss((e - 1.6) / 2.5), low = ss((e - 1.9) / 1.8);
  for (let y = y0; ; y += y < y0 + 9 ? 1 : 3) { if (y > y1 - 1.5) y = y1; const d = y - gap.y, c = clamp((d + 12) / 10, 0, 1), a = Math.sqrt(1 - (1 - c) * (1 - c)), fan = ss((d - 3) / 34), out = (y1 - y) / 15, tip = out < 1 ? Math.sqrt(1 - (1 - out) * (1 - out)) : 1, x = gap.x + 1.5 * Math.sin(d * 0.09 + q.gap); P.push([x, y - lies(x, y), Math.max(0.6, (hole * a + 13 * fan * ss(e / 0.7)) * (0.30 + 0.70 * tip) * (1 - 0.72 * low * ss(d / 16))), clamp(0.34 + 0.45 * ss((d + 7) / 8) * (1 - ss((d - 14) / 16)) + 0.42 * (1 - ss((e - 0.4) / 0.9)) + 0.5 * (1 - ss((y1 - y) / 16)) * (1 - low), 0, 1), y - y0]); if (y >= y1) break; }
  it.run(P, lerp(46, 11, ss(e / 2.6)), true, 1);
}

function leftOf(g, R, q, sx, sy, u) {
  const s = openPictures(PICS).s, P = s['breach' + q.k], F = s['wall' + q.k], B = R.broke[q.k]; if (!P || !P.im) return; const k = B ? ss((R.clock - B.at - 0.28) / 0.35) : 1, bare = B ? ss((R.clock - B.at) / 1.1) : 1; if ((k >= 1 && bare >= 1) || !F) return still(g, 'breach' + q.k, q.x, q.y, sx, sy, u);
  const c = once('left', () => canvas(8, 8)), f = c.getContext('2d'), w = P.im.width, h = P.im.height, d = h / P.h, at = (F.y + F.h - P.y) * d; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  const fade = f.createLinearGradient(0, 0, 0, h), y0 = clamp((at - 14 * d + k * (h - at + 14 * d)) / h, 0, 1), y1 = clamp(y0 + 12 * d / h, 0, 1); { const v = `rgba(0,0,0,${bare.toFixed(3)})`, brow = (F.y - P.y) * d, near = clamp((brow + 2 * d) / h, 0, y0 * 0.99), dam = clamp((brow + 9 * d) / h, near, y0 * 0.995); fade.addColorStop(0, v); fade.addColorStop(near, v); fade.addColorStop(dam, '#000'); } fade.addColorStop(y0 * 0.999, '#000'); fade.addColorStop(k >= 1 ? 1 : y1, k >= 1 ? '#000' : 'rgba(0,0,0,0)');
  f.globalCompositeOperation = 'copy'; f.drawImage(P.im, 0, 0); f.globalCompositeOperation = 'destination-in'; f.fillStyle = fade; f.fillRect(0, 0, w, h); f.globalCompositeOperation = 'source-over'; g.drawImage(c, sx(q.x + P.x), sy(q.y + P.y), P.w * u, P.h * u);
}
const HOME = G.dams.findIndex(q => q.home), IN = [60.5, 2316];
export const bedOf = (red, green, w, h, at) => {
  const n = w * h, x0 = (IN[0] - at.x) / at.w * w, y0 = (IN[1] - at.y) / at.h * h, wave = (x, y) => Math.sin(x * 0.19 + 1.3 * Math.sin(y * 0.11)) * Math.sin(y * 0.23 + 1.7 * Math.sin(x * 0.083 + 2)) + 0.6 * Math.sin(x * 0.41 + y * 0.13 + 2 * Math.sin(y * 0.071)) * Math.sin(y * 0.47 - x * 0.09), low = new Float32Array(n), far = new Float32Array(n).fill(1e9), slow = new Float32Array(n);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0, c = 0; for (let b = -4; b <= 4; b += 2) for (let a = -4; a <= 4; a += 2) { const X = clamp(x + a, 0, w - 1), Y = clamp(y + b, 0, h - 1); s += green[Y * w + X]; c++; } const i = y * w + x, v = wave(x, y); low[i] = clamp(s / c + 0.06 * v, 0, 1); slow[i] = red[i] < 0.3 ? 1e6 : 1 / (0.09 + 0.5 * Math.max(0, low[i] - 0.05) ** 1.5 + 1.1 * Math.max(0, v) ** 1.4); }
  { const s0 = clamp(Math.round(y0), 0, h - 1) * w + clamp(Math.round(x0), 0, w - 1); for (let b = -3; b <= 3; b++) for (let a = -5; a <= 5; a++) far[clamp(s0 + b * w + a, 0, n - 1)] = 0; const near = (i, j, l) => { const v = far[j] + l * 0.5 * (slow[i] + slow[j]); if (v < far[i]) far[i] = v; }, D = Math.SQRT2;
    for (let k = 0; k < 5; k++) { for (let y = 1; y < h - 1; y++) { for (let x = 1; x < w - 1; x++) { const i = y * w + x; near(i, i - 1, 1); near(i, i - w, 1); near(i, i - w - 1, D); near(i, i - w + 1, D); } for (let x = w - 2; x > 0; x--) near(y * w + x, y * w + x + 1, 1); } for (let y = h - 2; y > 0; y--) { for (let x = w - 2; x > 0; x--) { const i = y * w + x; near(i, i + 1, 1); near(i, i + w, 1); near(i, i + w + 1, D); near(i, i + w - 1, D); } for (let x = 1; x < w - 1; x++) near(y * w + x, y * w + x - 1, 1); } } }
  let most = 0; for (let i = 0; i < n; i++) if (red[i] > 0.5 && far[i] < 1e5) most = Math.max(most, far[i]);
  const out = new Uint8ClampedArray(4 * n), top = new Int16Array(w).fill(-1), L = G.dams[HOME].lodge; for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) if (red[y * w + x] > 0.5) { top[x] = y; break; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, X = at.x + (x + 0.5) / w * at.w, Y = at.y + (y + 0.5) / h * at.h, u = at.h / h, under = top[x] < 0 ? 0 : (y - top[x]) * u, bank = 6.5 + 2 * Math.sin(X * 0.31) + 1.1 * Math.sin(X * 0.83 + 1) + 0.5 * Math.sin(X * 1.9), lodge = L ? ss((1.18 - Math.hypot((X - L[0]) / L[2], (Y - LODGE_LOW) / 11)) / 0.35) * ss((Y - LODGE_LOW + 5) / 3) : 0;
    out[4 * i] = 255 * red[i]; out[4 * i + 1] = 255 * low[i]; out[4 * i + 2] = Math.min(255, 235 * (far[i] / most) ** 0.8); out[4 * i + 3] = 255 * Math.max(lodge, 0.75 * ss((bank - under) / 6));
  }
  return out;
};
const LODGE_LOW = 2333;
const bed = () => { const P = pondPic(HOME); if (!P || !P.im || typeof document === 'undefined') return null; const A = openPictures(PICS), strips = [], k0 = Math.floor((P.y - PICS.y0) / PICS.strip); for (let k = k0; k < PICS.g.length && PICS.y0 + k * PICS.strip < P.y + P.h; k++) { if (!A.g[k]) return null; strips.push([plate(k), PICS.y0 + k * PICS.strip]); } return once('bed', () => { const w = P.im.width, h = P.im.height, c = canvas(w, h), q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(P.im, 0, 0); const D = q.getImageData(0, 0, w, h).data, red = new Float32Array(w * h), green = new Float32Array(w * h); for (let i = 0; i < w * h; i++) { red[i] = D[4 * i] / 255; green[i] = D[4 * i + 1] / 255; }
  { const e = w / P.w; q.globalCompositeOperation = 'copy'; q.fillStyle = '#000'; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'source-over'; q.imageSmoothingQuality = 'high'; strips.forEach(([im, y]) => q.drawImage(im, (PICS.x0 - P.x) * e, (y - P.y) * e, (PICS.x1 - PICS.x0) * e, PICS.strip * e)); const B = q.getImageData(0, 0, w, h).data, pale = new Float32Array(w * h); for (let i = 0; i < w * h; i++) pale[i] = ss((B[4 * i + 2] - 92) / 40); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { let v = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) v += pale[(y + b) * w + x + a]; red[y * w + x] *= 1 - ss((v / 9 - 0.30) / 0.5); } }
  return { im: new ImageData(bedOf(red, green, w, h, P), w, h), w, h, P }; }); };
const FILLS = 4.4, fills = S => 0.10 + 0.90 * share(S.world) ** 1.7, come = (S, R) => { const e = R.came == null ? -1 : R.clock - R.came; return e < 0 ? -0.1 : (0.20 + 0.90 * share(S.world) ** 2) * (1 - (1 - clamp(e / FILLS, 0, 1)) ** 1.7) - 0.02; }, wetAt = (S, R, x, q) => { const B = bed(); if (!B) return R.fill[HOME] > 0.4; const { P, w, h, im } = B, i = clamp(Math.floor((q - P.y) / P.h * h), 0, h - 1) * w + clamp(Math.floor((x - P.x) / P.w * w), 0, w - 1); return come(S, R) > im.data[4 * i + 2] / 255 + 0.03; };
const BLUR = 7, softOf = i => { const im = plate(i); return im ? once('far' + i, () => { const c = canvas(Math.round(im.width / BLUR), Math.round(im.height / BLUR)), q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(im, 0, 0, c.width, c.height); return c; }) : null; };
function farBelow(g, S, top, bottom, sx, sy, u) {
  const h = S.world.hop; if (!h || !h.jump) return; const p = clamp(1 - S.air / h.T, 0, 1), k = ss(p / 0.22) * ss((1 - p) / 0.34); if (k < 0.02) return; const n = PICS.strip, x = sx(PICS.x0), w = (PICS.x1 - PICS.x0) * u; g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.beginPath(); g.rect(x, sy(G.last.lip + 9), w, sy(bottom) - sy(G.last.lip + 9) + 2); g.clip(); g.globalAlpha *= 0.92 * k;
  for (let i = Math.max(0, Math.floor((Math.max(top, G.last.lip) - PICS.y0) / n)); PICS.y0 + i * n < bottom; i++) { const c = softOf(i); if (c) g.drawImage(c, x, sy(PICS.y0 + i * n), w, n * u + 0.8); } g.restore();
}
export function ground(g, S, o, top, bottom, sx, sy, u) {
  farBelow(g, S, top, bottom, sx, sy, u); const R = runOf(S, o), W = S.world, it = theWater(); eyeOf(R, o.x, R.dt, o.calm); stirs(R, [o.x, o.y], S.world.up || 0, S.vx || 0, S.down > 0 ? 0 : S.speed, R.dt); if (!it) { tall(g, R, top, bottom, sx, sy, u); return; } R.mid = (top + bottom) / 2; R.tall = bottom - top; if (!S.ended) R.quick = S.speed; pace(performance.now());
  const dots = Math.min(6, u * (window.devicePixelRatio || 1)); it.begin(top, bottom - top, dots, R.clock);
  const pool = (q, i) => { const P = pondPic(i); if (!P || P.y + P.h < top || P.y > bottom || (q.ice && !BREAKS.some(b => b.dam === i && gone(S, R, b.k)))) return; if (R.fill[i] < 0.02) return; const rising = R.fill[i] > q.full + 0.01 && R.fill[i] < 0.96; it.pond(P.im, [P.x, P.y, P.w, P.h], DEEP * (1 - R.fill[i]), DEEP, BREAKS.some(b => b.dam === i) ? 1 : rising ? 0.45 : 0); }; G.dams.forEach((q, i) => { if (!q.home) pool(q, i); });
  G.dams.forEach((q, i) => { if (q.ice) frozen(it, S, R, i, top, bottom); });
  for (const q of BREAKS) if (gone(S, R, q.k) && q.y > top - 34 && q.y < bottom + 80) leftOf(g, R, q, sx, sy, u);
  for (const q of LED) brook(it, S, R, q, top, bottom);
  for (const q of LED) rush(it, S, R, q, top, bottom);
  G.leaks.forEach((q, i) => { const k = R.rills[i], P = curve(q), n = Math.max(2, Math.round(k * P.length)), from = Math.round(R.dry[i] * (P.length + 10)), thin = R.dry[i] > 0 ? 0.55 : 0.35 + 0.65 * Math.min(1, R.jets[i]); if (k <= 0.01 || from > n - 3 || q.run.at(-1)[1] < top - 10 || q.run[0][1] > bottom + 10) return;
    it.run(P.slice(from, n).map(([x, y, s], j) => { const c = j + from, tail = from ? ss((j + 1) / 9) : 0.35 + 0.65 * ss((j + 0.5) / 5); return [x, y, (1.3 + 1.0 * q.w) * thin * tail * (n - c < 14 ? 1 + 0.9 * (1 - (n - c) / 14) : 1), n - c < 14 ? -ss((14 - n + c) / 14) : Math.max(0.2, 0.95 - c / 9), s]; }), 20); });
  for (const q of R.spills) spill(it, R, q);
  if (W.wave && W.wave.f != null) flood(it, S, R, W.wave, top, bottom); sheet(it, R, top);
  it.settle(); for (const k of [...G.gaps.keys(), G.gaps.length]) poured(it, R, pondOfGap(k), top, bottom);
  G.leaks.forEach((q, i) => { const v = R.jets[i], shut = W.leaks[i] > 0 ? ss((0.75 - v) / 0.75) : 0, k = shut > 0 && R.dry[i] < 1 ? Math.max(v, 0.5) : v; if (k <= 0.01 || shut >= 1 || q.y < top - 20 || q.y > bottom + 20) return; const [x, y] = spring(q), [x1, y1] = q.run[0], fall = 0.5; it.jet(x, y, q.z, (x1 - x) / fall, (y1 - y) / fall, 0, fall, [1.1 * q.w * (0.4 + 0.6 * k), 3.6 * q.w * (0.4 + 0.6 * k)], k, shut); });
  if (W.wave && W.wave.f != null) { if (waveHigh(W.wave, front(R, W.wave)) > 0.05) wave(it, S, R, W.wave); }
  G.dams.forEach((q, i) => { if (q.home) { const B = it.gl && bed(), P = pondPic(i); if (B && P && P.y < bottom && lastPond(it, R, B)) return; if (!B) pool(q, i); else if (R.came != null && P && P.y < bottom && P.y + P.h > top) it.pond(B.im, [P.x, P.y, P.w, P.h], DEEP * (1 - R.fill[i]), DEEP, R.stir, come(S, R)); } });
  surge(it, R); spray(it, R);
  g.save(); g.imageSmoothingEnabled = true; g.drawImage(it.canvas, sx(ACROSS[0]), sy(top), ACROSS[1] * u, it.canvas.height / it.canvas.width * ACROSS[1] * u); g.restore();
  under(g, S, R, top, bottom, sx, sy, u); flotsam(g, R, sx, sy, u); floats(g, R, sx, sy, u);
  if (W.wave && W.wave.on) wake(g, S, R, sx, sy, u);
  swirls(g, S, R, top, bottom, sx, sy, u); cracks(g, R, top, bottom, sx, sy, u); scores(g, R, top, bottom, sx, sy, u); bank(g, R, sx, sy, u, top, bottom); tears(g, R, sx, sy, u); springs(g, S, R, sx, sy, u, top, bottom); shards(g, R, sx, sy, u, (h, f) => { g.save(); toward(g, R, h, sx, sy); f(); g.restore(); }); beavers(g, S, R, sx, sy, u, top, bottom, !o.calm); grooves(g, R, top, bottom, sx, sy, u); planks(g, R, sx, sy, u); tall(g, R, top, bottom, sx, sy, u); smoke(g, S, R, sx, sy, u, top, bottom);
  drawBits(g, R, true, sx, sy, u, top, bottom);
}
const CURVES = new Map(); function curve(q) { let P = CURVES.get(q); if (P) return P; P = []; const R = q.run, at = i => R[clamp(i, 0, R.length - 1)]; let s = 0; for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < 6; j++) { const t = j / 6, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], m = n => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t ** 3), p = [m(0), m(1)]; if (P.length) s += Math.hypot(p[0] - P.at(-1)[0], p[1] - P.at(-1)[1]); P.push([...p, s]); } CURVES.set(q, P); return P; }
const DEEP = 7;
function wave(it, S, R, V) {
  const y = front(R, V), c = waveX(y), s = goes(y), h = green(V), x0 = Math.max(-4, c - lerp(h * 3 + 20, h * 1.5 + 34, ss(s / 0.8 + 0.5))), x1 = Math.min(104, c + lerp(h * 3 + 20, h * 1.5 + 34, ss(0.5 - s / 0.8))), k = waveHigh(V, y);
  const e = S.time - V.at, on = ss((y - G.fin) / 60), last = ss(k / 1.6), reach = e < 0.9 ? lerp(11, 66, ss(e / 0.9)) : on ? lerp(66, 17, on) : 0, mid = on ? lerp(c, creek(y)[0], on) : G.last.x; it.wave(x => {
    const q = frontAt(V, x, y); q.on *= last; if (!reach) return { ...q, white: q.torn };
    const a = Math.abs(x - mid) / reach, m = ss((1 - a) * 2.4); return { ...q, white: q.torn, high: q.high * m, on: q.on * m, back: q.back - 11 * a * a * (e < 0.9 ? 1 - ss((e - 0.3) / 0.6) : on) };
  }, y, () => 0, k, x0, x1, s);
}
const creek = y => { const C = G.creek; let i = 1; while (i < C.length - 1 && C[i][1] < y) i++; const a = C[i - 1], b = C[i], q = ss((y - a[1]) / (b[1] - a[1])); return [lerp(a[0], b[0], q), lerp(a[2], b[2], q)]; };
function flood(it, S, R, V, top, bottom) {
  const B = R.broke[G.gaps.length], hole = B ? lerp(8, 21, ss((R.clock - B.at) / 0.5)) : 21, lip = G.last.lip, hi = waveHigh(V, front(R, V)), held = 1 - ss(R.loose), f = Math.min(front(R, V) - (hi * FACE.long + 2) * (V.how === 'home' ? held * held : Math.max(held, ss(hi / 0.7))), G.home.y - 14 - 14 * (R.came == null ? 0 : ss((R.clock - R.came) / 1.6))), P = [], k = share(S.world), end = V.on ? 9e9 : V.left, ran = V.on ? 0 : front(R, V) - V.left; if (f < lip) return;
  for (let y = Math.max(lip, lip + 60 + 7 * Math.floor((top - 74 - lip) / 7)), n = 0; ; y += y < lip + 60 || y > f - 26 ? 3 : 7) { if (y > f - 3) y = f;
    const c = creek(y), fall = ss((lip + 16 - y) / 14), z = y < lip + 14 ? G.last.z * (1 - ((y - lip) / 14) ** 2) : 0; let x = lerp(50, waveX(y), 0.55 * ss((y - lip - 20) / 60)), w = lerp(hole, 31 + 4 * Math.sin(y * 0.045) + 2 * Math.sin(y * 0.12 + 2), ss((y - lip) / 70));
    if (y > end - 20) { const q = ss((y - end + 20) / 90) * (1 - held), thin = 3.4 + 4 * k; w = lerp(w, y > 2150 ? Math.min(c[1] * 0.62, thin + 1.5) : thin, q); } if (y > end - 130) w = lerp(w, Math.min(w, 2.6), (V.how === 'fall' ? ss((ran - 30) / 140) : ss((ran - 120) / 260)) * ss((y - end + 130) / 130));
    const q = ss((y - 2050) / 90); x = lerp(x, c[0], q);
    const tip = ss((f - y) / 58); P.push([x, y - z, w * lerp(1, 0.54 + 0.46 * tip, held), Math.max(0.75 * fall, lerp(0.9 * ss(1 - (f - y) / 16), 1.25 * ss(1 - (f - y) / 24), held)), y]); if (y >= f || y > bottom + 20 || n++ > 90) break; }
  if (P.length > 1) { it.run(P, 36, true, 1 - held); R.flood = P; }
}
const FLOTSAM = Array.from({ length: 20 }, (_, j) => ({ at: 380 * (j + hash(j + 5)) / 20, k: hash(j * 3 + 1) - 0.5, v: 0.86 + 0.14 * hash(j + 71), l: lerp(2.2, 11, hash(j + 13) ** 2.2), a: TAU * hash(j + 29), w: (hash(j + 31) - 0.5) * 1.6, bow: (hash(j + 37) - 0.5) * 0.2, c: [0, 1, 2, 4, 6, 1][Math.floor(6 * hash(j + 43))] })).map(q => ({ ...q, r: 0.12 + 0.034 * q.l }));
function flotsam(g, R, sx, sy, u) {
  const P = R.flood; if (!P || !P.length) return; const lip = G.last.lip, y0 = P[0][4], y1 = P.at(-1)[4], a0 = g.globalAlpha; g.save();
  for (const q of FLOTSAM) for (let y = lip + ((q.at + R.drift) % 380 + 380) % 380; y < y1; y += 380) { if (y < y0 + 4) continue; let i = 1; while (i < P.length - 1 && P[i][4] < y) i++; const A = P[i - 1], B = P[i], e = clamp((y - A[4]) / (B[4] - A[4] || 1), 0, 1), x = lerp(A[0], B[0], e), v = lerp(A[1], B[1], e), w = lerp(A[2], B[2], e), t = R.clock, al = ss((y - lip - 10) / 12) * (1 - ss((y - 2254) / 12)) * ss((y1 - y - 2) / 9) * ss((w - 2) / 4); if (al <= 0) continue;
    log(g, q, x + 1.5 * q.k * w + Math.sin(t * 0.9 + q.a) * 1.2, v + 0.3 * Math.sin(t * 3 + q.a), 0, q.a + q.w * t + 0.4 * Math.sin(t * 1.3 + q.at), 0.1 * Math.sin(t * 4 + q.a), 0, sx, sy, u, a0 * al, 1); }
  g.restore(); g.globalAlpha = a0;
}
function spill(it, R, q) {
  const e = R.clock - q.at - Math.max(0, (q.y - q.from) / 50); if (e < 0) return; const far = 38 * ss(e / 0.9 + 0.12), dry = 1 - ss((e - 4) / 3), P = []; if (dry <= 0) return;
  for (let i = 0; i <= 12; i++) { const a = i / 12; P.push([q.x + q.side * (far * a - 1.5), q.y + far * 0.5 * a + 7 * a * a, (2.3 + 4.6 * ss(a * 1.25) * (1 - 0.6 * ss((a - 0.72) / 0.28)) * ss(e / 0.9)) * dry, clamp(1.1 * (1 - ss(e / 1.6)) + 0.5 * (1 - ss(a / 0.35)), 0, 1), far * a * 1.2]); } it.run(P, 20, false, 0.6);
}
function springs(g, S, R, sx, sy, u, top, bottom) {
  const F = tufts('foam'); if (!F) return; const a0 = g.globalAlpha; G.leaks.forEach((q, i) => {
    if (q.y < top - 12 || q.y > bottom + 24) return; const [x, y] = spring(q), k = R.jets[i], z = q.z, [x1, y1] = q.run[0]; if (k <= 0.02) return;
    g.globalAlpha = a0 * 0.85 * k; g.fillStyle = '#120e0c'; g.beginPath(); for (let j = 0; j < 18; j++) { const a = TAU * j / 18, r = 0.8 + 0.4 * hash(i * 31 + j); g[j ? 'lineTo' : 'moveTo'](sx(x + q.side * 0.5 + 1.35 * q.w * r * Math.cos(a)), sy(y - z - 0.5 + 0.85 * q.w * r * Math.sin(a))); } g.closePath(); g.fill();
    for (let j = 0; j < 22; j++) { const c = R.clock * (1.5 + hash(j) * 0.9) + hash(i * 9 + j), e = c % 1, n = j + i * 7 + 13 * Math.floor(c), a = TAU * hash(n), far = (1.2 + 3.6 * hash(n + 3)) * q.w * e, up = (1.5 + 5 * hash(n + 5)) * q.w * e * (1 - e), r = (0.5 + (j % 3 ? 0.9 : 2.4) * e) * q.w * u, X = sx(x1 + Math.cos(a) * far), Y = sy(y1 + Math.sin(a) * far * 0.8 + 0.8 - up); g.globalAlpha = a0 * (j % 3 ? 0.85 : 0.32) * k * (1 - e) * ss(e * 7); g.drawImage(F, Math.floor(TUFTS * hash(n + 9)) * 72, 0, 72, 72, X - r, Y - r, r * 2, r * 2); }
    g.lineCap = 'round'; g.strokeStyle = '#f7f6f2'; for (let j = 0; j < 26; j++) { const c = R.clock * (1.8 + hash(j + 50)) + hash(i * 5 + j), e = c % 1, n = j + i * 11 + 17 * Math.floor(c), a = TAU * hash(n), v = (3 + 5.5 * hash(n + 3)) * q.w, h = (7 + 9 * hash(n + 5)) * q.w, at = f => [sx(x1 + Math.cos(a) * v * f), sy(y1 + Math.sin(a) * v * f * 0.8 - h * f * (1 - f))]; g.globalAlpha = a0 * 0.8 * k * (1 - e); g.lineWidth = (0.09 + 0.10 * hash(n + 7)) * u; g.beginPath(); g.moveTo(...at(Math.max(0, e - 0.05))); g.lineTo(...at(e)); g.stroke(); }
  }); g.globalAlpha = a0;
}
const haze = () => (typeof document === 'undefined' ? null : once('haze', () => keep(() => { const N = 96, c = canvas(N * 3, N), q = c.getContext('2d'), I = q.createImageData(N * 3, N), d = I.data, h2 = (x, y) => hash(x * 1.7 + y * 57.3), ns = (x, y) => { const a = Math.floor(x), b = Math.floor(y), f = ss(x - a), v = ss(y - b); return lerp(lerp(h2(a, b), h2(a + 1, b), f), lerp(h2(a, b + 1), h2(a + 1, b + 1), f), v); }; for (let k = 0; k < 3; k++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N * 2 - 1, v = y / N * 2 - 1, r = Math.hypot(u, v), X = x / 22 + 9 * k, Y = y / 22, w = 1.6 * ns(X * 0.7 + 3, Y * 0.7), n = 0.55 * ns(X + w, Y) + 0.30 * ns(X * 2.1, Y * 2.1 + w) + 0.15 * ns(X * 4.3, Y * 4.3), o = (y * N * 3 + k * N + x) * 4; d[o] = 255; d[o + 1] = 246; d[o + 2] = 234; d[o + 3] = 255 * ss(1.15 - 1.2 * r) * ss((n - 0.28) * 2.4); } q.putImageData(I, 0, 0); return c; }, null, [])));
function smoke(g, S, R, sx, sy, u, top, bottom) {
  const T = haze(); if (!T || R.calm) return; const a0 = g.globalAlpha, puff = (x, y, wide, high, al, n, salt) => { for (let j = 0; j < n; j++) { const c = R.clock * (0.16 + 0.07 * hash(j + salt)) + hash(j * 3 + salt), e = c % 1, m = j + salt + 13 * Math.floor(c), z = high * e, X = x + (hash(m) - 0.5) * 2 * wide + 7 * e, Y = y + (hash(m + 5) - 0.5) * 1.1 * wide, k = closer(z), w = (2.6 + 0.22 * wide + 6 * e) * k * u; if (Math.abs(X + 1 - R.x) < 7 && Math.abs(Y - z - R.y) < 9) continue; g.globalAlpha = a0 * al * ss(e * 4) * (1 - e) ** 1.3; g.drawImage(T, 96 * (m % 3), 0, 96, 96, sx(X) - w, sy(Y - z) - w * 0.8, w * 2, w * 1.6); } };
  G.leaks.forEach((q, i) => { if (q.y < top - 30 || q.y > bottom + 20) return; const [x1, y1] = q.run[0]; puff(x1, y1, 3.5, 13, 0.42 * R.jets[i], 7, 40 * i); });
  for (const q of BREAKS) { if (!gone(S, R, q.k)) continue; const D = G.dams[q.dam], P = pondPic(q.dam), y = D.y0 - 34; if (!P || y < top - 60 || y > bottom + 40) continue; const B = R.broke[q.k], e = B ? R.clock - B.at : 9; puff(P.x + P.w / 2, y, 34, 17, 0.34 * ss(e / 2), 18, 300 + 40 * q.k); }
  { const D = G.dams.find(q => q.home), i = G.dams.indexOf(D), P = pondPic(i); if (P && P.y < bottom + 20 && P.y + P.h > top - 30) puff(P.x + P.w / 2, P.y + P.h * 0.5, 30, 15, 0.30 * ss(R.fill[i] * 4), 14, 700); }
  g.globalAlpha = a0;
}
const still = (g, name, x, y, sx, sy, u) => { const s = openPictures(PICS).s, q = s && s[name]; if (q && q.im) g.drawImage(q.im, sx(x + q.x), sy(y + q.y), q.w * u, q.h * u); };
function tears(g, R, sx, sy, u) {
  for (const q of BREAKS) { const B = R.broke[q.k]; if (!B || R.clock - B.at > 1.5) continue; const e = R.clock - B.at, both = () => { still(g, 'wall' + q.k, q.x, q.y, sx, sy, u); }, draw = P => P.forEach((p, i) => (i ? g.lineTo(sx(p[0]), sy(p[1])) : g.moveTo(sx(p[0]), sy(p[1])))), lean = x => (B.lean ? 3.4 * ss((R.clock - B.lean) / 0.26) * Math.exp(-(((x - B.x) / 15) ** 2)) : 0), L = clumps(q).map(c => [c, e - lets(B, c)]), v = q.k < G.gaps.length ? 46 : 58;
    if (B.lean) for (const [c, t] of L) { if (t > 0) continue; const m = lean(c.x); g.save(); g.translate(0, m * u); g.beginPath(); draw(torn(c)); g.closePath(); g.clip(); both(); g.restore(); } else if (L.some(c => c[1] <= 0)) { g.save(); g.beginPath(); for (const [c, t] of L) if (t <= 0) { draw(torn(c)); g.closePath(); } g.clip(); both(); g.restore(); }
    for (const [c, t] of L) { if (t <= 0 || t > 0.62) continue; const d = Math.sign(c.x - B.x) || 1; g.save(); g.globalAlpha *= 1 - ss((t - 0.26) / 0.34); g.translate(sx(c.x) + d * (3 + 9 * c.h) * t * u, sy(c.y) + (lean(c.x) + v * (t - 0.13 * (1 - Math.exp(-t / 0.13))) - 4.5 * Math.sin(Math.PI * Math.min(1, t / 0.4)) * c.h2) * u); g.rotate(d * (0.4 + 2.2 * c.h2) * t * (c.r ? 1 : -0.7)); const k = 1 - 0.35 * t; g.scale(k, k); g.translate(-sx(c.x), -sy(c.y)); g.beginPath(); draw(torn(c)); g.closePath(); g.clip(); both(); g.restore(); } }
}
function bank(g, R, sx, sy, u, top, bottom) {
  const s = openPictures(PICS).s, q = s && s.lumps; if (!q || !q.im || !R.bank.length) return; const a0 = g.globalAlpha, W = q.im.width / 4, H = q.im.height / 2;
  for (const b of R.bank) { if (R.clock <= b.at || b.y < top - 8 || b.y > bottom + 8) continue; const t = ss((R.clock - b.at) / 0.18), k = (0.34 + 0.50 * b.m) * b.k * (0.45 + 0.55 * t), w = 10 * k * u, h = w * H / W; g.globalAlpha = a0 * Math.min(1, t * 1.6); g.drawImage(q.im, b.n % 4 * W, Math.floor(b.n / 4) * H, W, H, sx(b.x) - w / 2, sy(b.y - 0.5 * k) - h / 2, w, h); }
  g.globalAlpha = a0;
}
function knock(q, R, x, y, a) {
  const dt = Math.min(0.034, R.dt || 0); if (!dt || Math.abs(x - R.x) > 5 + q.l / 2 || Math.abs(y - R.y - 2) > 9 + q.l / 2) return;
  const c = Math.cos(a) * q.l / 2, s = Math.sin(a) * q.l / 2; let most = 0, end = 0, side = Math.sign(x - R.x) || 1;
  for (let k = -1; k <= 1; k += 0.25) { const ax = x + c * k - R.x, ay = y + s * k - R.y; if (ay < -6 || ay > 10) continue; const in_ = 4.2 - side * ax; if (in_ > most) { most = in_; end = k; } }
  if (most <= 0) return; const by = side * Math.min(most, 6) * Math.min(1, dt * 20); q.off = (q.off || 0) + by; q.spun = (q.spun || 0) - by * end * Math.sin(a) * 1.2 / Math.max(2, q.l / 2);
}
const swimmers = R => HOMES.map(q => palOf(R, q)).filter(p => p.up && p.x != null).map(p => [p.x + (p.ox || 0), p.y + (p.oy || 0) - rest(p.y + (p.oy || 0))]);
const floats = (g, R, sx, sy, u) => { const a0 = g.globalAlpha; g.save(); raft(R, (q, x, y, z, a, al) => log(g, q, x, y, z + 0.1, a, 0.05 * Math.sin(R.clock * 2.6 + q.s * 9), z, sx, sy, u, a0 * al, 1)); g.restore(); };
function planks(g, R, sx, sy, u) {
  if (!R.sticks.length) return; const a0 = g.globalAlpha, L = [];
  for (const q of R.sticks) { const e = R.clock - q.at, down = (q.vz + Math.sqrt(q.vz * q.vz + 88 * q.z)) / 44; if (e < 0 || (q.wet && e > down + 3.8)) continue; const t = Math.min(e, down), slide = e > down ? (1 - Math.exp(-(e - down) * 5)) / 5 * 0.4 : 0, swum = q.wet && e > down ? e - down : 0, x = q.x + q.vx * (t + slide) + (q.off || 0), y = q.y + q.vy * (t + slide) + 44 * (1 - Math.exp(-0.9 * swum)) / 0.9, z = Math.max(0, q.z + q.vz * t - 22 * t * t), f = lies(x, y), rest = Math.min(1, Math.max(0, (down - t) / 0.16)), p = (q.p + q.pw * t) * rest + (swum ? 0.10 * Math.sin(R.clock * 9 + q.a * 3) : 0), a = q.a + q.w * (t + slide) + (swum ? 0.5 * Math.sin(swum * 2 + q.a) : 0) + (q.spun || 0); if (z < 3 && !R.up) knock(q, R, x, y, a); L.push([q, x, y, f + z + q.r + Math.abs(Math.sin(p)) * q.l * 0.5 * (1 - rest * 0.6), a, p, f, a0 * (1 - ss((swum - 2.4) / 1.3)), swum]); }
  L.sort((a, b) => a[2] - b[2]); g.save(); for (const v of L) log(g, v[0], v[1], v[2], v[3], v[4], v[5], v[6], sx, sy, u, v[7], v[8], R); g.restore();
}

const cell = (g, n, i, x, y, k, u, sx, sy, other = null) => { const s = openPictures(PICS).s, im = s && s[n], C = G.cells[n]; if (!im || !im.im || !C) return; g.imageSmoothingQuality = 'high'; g.drawImage(other || im.im, i % C.cols * C.w, Math.floor(i / C.cols) * C.h, C.w, C.h, sx(x) + C.x * k * u, sy(y) + C.y * k * u, C.w / C.p * k * u, C.h / C.p * k * u); };
const HOMES = G.beavers.filter(q => q.dam === HOME);
const onMud = (name = 'sit') => { const s = openPictures(PICS).s, P = s && s[name]; if (!P || !P.im) return null; return once('mud' + name, () => { const c = canvas(P.im.width, P.im.height), q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(P.im, 0, 0); const I = q.getImageData(0, 0, c.width, c.height), d = I.data; for (let i = 0; i < d.length; i += 4) { const k = ss((d[i + 2] - d[i] - 8) / 26) * ss((235 - d[i + 3]) / 60); if (k > 0) { d[i] = lerp(d[i], 20, k); d[i + 1] = lerp(d[i + 1], 15, k); d[i + 2] = lerp(d[i + 2], 12, k); } } q.putImageData(I, 0, 0); return c; }); };
const palOf = (R, q) => { let p = R.pals.get(q.id); if (!p) R.pals.set(q.id, p = { s: 200 * (R.luck || 0) * hash(q.id.charCodeAt(0) * 1.7 + q.id.length) + 40 * hash(q.x0 || q.id.length * 3 + q.id.charCodeAt(0)), up: 0 }); return p; };
const LOOPS = new Map(), loop = q => { let L = LOOPS.get(q); if (L) return L; const P = q.swim, n = P.length, A = []; let s = 0; for (let i = 0; i < n; i++) for (let j = 0; j < 10; j++) { const t = j / 10, [a, b, c, d] = [P[(i + n - 1) % n], P[i], P[(i + 1) % n], P[(i + 2) % n]], m = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3), p = [m(0), m(1)]; if (A.length) s += Math.hypot(p[0] - A.at(-1)[0], p[1] - A.at(-1)[1]); A.push([...p, s]); } A.long = s + Math.hypot(A[0][0] - A.at(-1)[0], A[0][1] - A.at(-1)[1]); LOOPS.set(q, A); return A; };
const along = (A, s) => { s = ((s % A.long) + A.long) % A.long; let i = 0; while (i < A.length - 1 && A[i + 1][2] <= s) i++; const a = A[i], b = i < A.length - 1 ? A[i + 1] : [...A[0].slice(0, 2), A.long], t = (s - a[2]) / (b[2] - a[2] || 1); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; };
const level = (R, i, y) => { const D = G.dams[i]; return 0.115 * (y - D.y0) - 0.35 - (D.full > 0.9 && R.fill[i] > 0.999 ? 0 : DEEP * (1 - R.fill[i])); };
const h01 = s => hash(s.charCodeAt(0) + s.length), homeAt = (R, x, y) => level(R, HOME, y) + lifts(R, x, y - rest(y));
const bedUnder = (q, y) => Math.max(0.115 * (y - G.dams[q.dam].y0) - DEEP, 0.115 * (y - G.dams[q.dam].y0) - 5.4);
const SWUM = (() => { const Y = G.beavers.filter(q => q.dam === HOME && q.swim).flatMap(q => q.swim.map(p => p[1])); return [Math.min(...Y), Math.max(...Y)]; })();
const shoreAt = (S, R) => { if (R.came == null || !bed()) return null; if (R.shoreAt && R.clock - R.shoreAt[0] < 0.2 && R.clock >= R.shoreAt[0]) return R.shoreAt[1]; let y = SWUM[1] + 14; while (y > SWUM[0] && !(wetAt(S, R, 52, y - level(R, HOME, y)) && wetAt(S, R, 68, y - level(R, HOME, y)))) y -= 1.5; R.shoreAt = [R.clock, y]; return y; };
const FLEE = { pa: { door: [34, 2334.5], mind: 0.42, out: 1.35 }, ma: { door: [35, 2337.5], mind: 0.20, out: 1.75 }, kit: { door: [33.5, 2337], mind: 0.60, out: 2.2 }, kit2: { door: [34, 2335.5], mind: 0.12, out: 2.75 } }, FLIES = 27, OUT = [43.5, 2338];
function flees(R, q, p, dt) {
  const Z = lead(R), F = FLEE[q.id]; if (!Z || !F || p.up || !(dt > 0)) return p.fled != null && !p.up && !!Z; p.alert = Z.e > -0.45; const [x0, y0] = q.sit, long = Math.hypot(F.door[0] - x0, F.door[1] - y0);
  if (p.fled == null) { if (Z.e < F.mind) return true; p.fled = 0; p.goes = R.clock; p.hop = -1; }
  if (!p.hid) { const e = R.clock - p.goes, was = p.fled; p.fled = FLIES * (e - 0.12 * (1 - Math.exp(-e / 0.12))); const k = Math.min(1, p.fled / long); p.x = lerp(x0, F.door[0], k); p.y = lerp(y0, F.door[1], k); const z = bedUnder(q, p.y), hop = Math.floor(p.fled / 5.2);
    if (hop !== p.hop) { p.hop = hop; if (was > 0) puffs(R, 6, (h, h2) => ({ x: p.x + 1.6 * (q.k || 1) + (h - 0.5) * 2, y: p.y + 0.4, z: z + 0.3, vx: 4 + 11 * h, vy: (h2 - 0.5) * 10, vz: 4 + 8 * h2, r: 0.14 + 0.28 * h * h2, life: 0.3 + 0.2 * h, g: 44, w: 1, behind: 1 })); }
    if (k >= 1) p.hid = 1; else if (deepAt(R, p.x, p.y - z) > 0.35) { p.hid = 1; puffs(R, 10, (h, h2) => ({ x: p.x + (h - 0.5) * 4, y: p.y, z: z + 1, vx: (h - 0.5) * 14, vy: 8 * h2, vz: 4 + 7 * h2, r: 0.25 + 0.4 * h, life: 0.4, g: 30, w: 1, behind: 1 })); } }
  if (p.hid && Z.slam != null && R.clock > Z.slam + F.out + (Z.Q ? 0 : 1) && (!Z.Q || deepAt(R, OUT[0], OUT[1] - rest(OUT[1])) > 1.2)) { p.up = R.clock; p.s = 0; p.rose = 1; Z.hello ??= R.clock; const [x, y] = OUT, z = homeAt(R, x, y); puffs(R, 14, (h, h2) => ({ x: x + (h - 0.5) * 3, y, z, vx: (h - 0.5) * 18, vy: (h2 - 0.5) * 12, vz: 5 + 9 * h2, r: 0.25 + 0.45 * h, life: 0.5, g: 34, w: 1, behind: 1 })); if (R.live) snd(() => play('splash1', { gain: 0.35, rate: 1.4 + 0.3 * h01(q.id), pan: panAt(x) })); }
  return !p.up;
}
function pals(S, R, dt) {
  R.luck ??= (r => (r ? r() : 0))(draws(S, 'beavers'));
  const afloat = []; for (const q of G.beavers) {
    const p = palOf(R, q); if (q.swim && (!q.at || p.up)) {
      p.s += q.v * dt * (q.at ? ss((R.clock - p.up) / 1.1) : 1) * (p.rose ? 1.35 : 1) * (p.slow ?? 1); const a = along(loop(q), p.s), b = along(loop(q), p.s + 0.8), k0 = p.near ?? 1, up = dt > 0 && q.dam === HOME ? shoreAt(S, R) : null; if (up != null) p.near = k0 + clamp(clamp((up - 7 - SWUM[0]) / (SWUM[1] - SWUM[0]), 0.12, 1) - k0, -dt * 0.22, dt * 0.22); const at = y => q.dam === HOME ? SWUM[0] + (y - SWUM[0]) * (p.near ?? 1) : y, by = dt > 0 ? (at(a[1]) - (SWUM[0] + (a[1] - SWUM[0]) * (q.dam === HOME ? k0 : 1))) / dt * 0.8 / q.v : 0; { const m = p.rose ? ss((R.clock - p.up) / 2.1) : 1, x1 = p.x, y1 = p.y; p.x = lerp(OUT[0], a[0], m); p.y = lerp(OUT[1], at(a[1]), m); const h = Math.atan2(at(b[1]) - at(a[1]) + (q.dam === HOME && p.near !== k0 ? by : 0), b[0] - a[0]); if (m < 1 && dt > 0 && x1 != null && R.clock - p.up > 0.05) { const dx = p.x - x1, dy = p.y - y1, w = Math.hypot(dx, dy) > 0.01 ? Math.atan2(dy, dx) : 0.5, d = Math.atan2(Math.sin(w - p.h), Math.cos(w - p.h)); p.h += d * (1 - Math.exp(-dt * 7)); } else p.h = m < 1 ? 0.5 : p.rose ? p.h + Math.atan2(Math.sin(h - p.h), Math.cos(h - p.h)) * (dt > 0 ? 1 - Math.exp(-dt * 7) : 0) : h; } afloat.push(p); p.r = 3.6 * (q.k || 1); p.dam = q.dam; }
    if (q.at && flees(R, q, p, dt)) continue;
    if (q.at && !p.up && wetAt(S, R, q.sit[0], q.sit[1] - bedUnder(q, q.sit[1]) + 1)) { p.up = R.clock; p.s = 0; puffs(R, 10, (h, h2) => ({ at: R.clock + 0.25 + 0.2 * h2, x: q.sit[0] + (h - 0.5) * 5, y: q.sit[1] + 1, z: 0.3 + bedUnder(q, q.sit[1]), vx: (h - 0.5) * 12, vy: (h2 - 0.5) * 8, vz: 3 + 6 * h2, r: 0.25 + 0.4 * h, life: 0.45, g: 30, w: 1, behind: 1 })); }
  }
  if (R.came != null && !R.slap && share(S.world) >= 1 && (R.end && R.end.Q && R.end.E.rides ? HOMES.every(q => { const p = palOf(R, q); return p.up && R.clock > p.up + 1; }) : R.clock - R.came > 4.6) && afloat.length > 2) { R.slap = 1; const p = afloat[Math.floor((R.luck || 0) * afloat.length)], x = p.x + (p.ox || 0) - 3.4 * Math.cos(p.h), y = p.y + (p.oy || 0) - 3.4 * Math.sin(p.h), z = p.dam === HOME ? homeAt(R, x, y) : level(R, p.dam, y); if (R.live) snd(() => play('splash1', { gain: 0.8, rate: 1.2, pan: panAt(x) })); puffs(R, 46, (h, h2) => ({ x: x + (h - 0.5) * 2, y, z, vx: (h - 0.5) * 34, vy: (Math.random() - 0.5) * 24, vz: 8 + 18 * h2, r: 0.3 + 0.7 * h * h2, life: 0.5 + 0.35 * h2, g: 40, w: 1, behind: 1 })); }
  afloat.forEach((p, i) => { let ox = 0, oy = 0, slow = 1; afloat.forEach((o, j) => { if (i === j || o.dam !== p.dam) return; const dx = p.x + (p.ox || 0) - o.x - (o.ox || 0), dy = p.y + (p.oy || 0) - o.y - (o.oy || 0), d = Math.hypot(dx, dy) || 0.1, m = (p.r + o.r) * 1.25; if (d < m * 1.6 && -(dx * Math.cos(p.h) + dy * Math.sin(p.h)) > 0.3 * d && j < i) slow = Math.min(slow, 0.35 + 0.65 * ss((d - m) / (0.6 * m))); if (d < m) { ox += dx / d * (m - d) * 0.7; oy += dy / d * (m - d) * 0.7; } }); const k = Math.min(1, dt * 3.5); p.ox = (p.ox || 0) + (ox + (p.ox || 0) * 0.55 - (p.ox || 0)) * k; p.oy = (p.oy || 0) + (oy + (p.oy || 0) * 0.55 - (p.oy || 0)) * k; p.slow = (p.slow ?? 1) + (slow - (p.slow ?? 1)) * k; });
}
function vee(g, x, y, a, k, u, sx, sy, t) {
  g.save(); g.lineCap = 'round'; const c = Math.cos(a), d = Math.sin(a), a0 = g.globalAlpha; for (const q of [-1, 1]) for (let j = 0; j < 22; j++) { const e = (j + 0.4) / 22, L = 17 * k * e, w = q * (0.8 + L * 0.27 + 0.22 * Math.sin(L * 1.1 - t * 5)) * k ** 0.3, X = x + c * (3.0 * k - L) - d * w, Y = y + d * (3.0 * k - L) + c * w, M = 0.75 * k; for (const [col, o, al] of [['#0d1214', 0.30, 0.42], ['#dfe3e2', 0, 0.55]]) { g.globalAlpha = a0 * al * (1 - e) ** 1.3 * (0.6 + 0.4 * Math.sin(L * 2.3 - t * 7)); g.strokeStyle = col; g.lineWidth = (0.30 - 0.14 * e) * u; g.beginPath(); g.moveTo(sx(X) + o * u, sy(Y) + o * u); g.lineTo(sx(X - c * M - d * q * 0.3 * M) + o * u, sy(Y - d * M + c * q * 0.3 * M) + o * u); g.stroke(); } } g.restore();
}
const sits = (g, R, q, k, salt, [x, y], z, sx, sy, u, mud = null) => {
  const p = palOf(R, q), t = R.clock, near = Math.abs(R.y - y) < 26 || p.alert, c = (t * 0.23 + salt) % 1, up = near || c > 0.8, f = up ? 6 + Math.floor((t * 0.9 + salt * 4) % 4) : Math.floor((t * 7 + salt * 6) % 6), a0 = g.globalAlpha, put = (i, al) => { g.globalAlpha = a0 * al; cell(g, 'sit', q.face * 10 + i, x, y - z, k, u, sx, sy, mud); };
  if (p.f !== f) { p.f0 = p.f ?? f; p.f = f; p.fAt = t; p.fT = up || p.f0 > 5 ? 0.22 : 0.12; } const e = ss((t - p.fAt) / p.fT); put(p.f0, e < 1 ? 1 : 0); if (e > 0) put(p.f, e); g.globalAlpha = a0;
};
function ashore(g, S, R, q, P, sx, sy, u) {
  const p = palOf(R, q), k = q.k || 1; if (P.as === 'sit') return sits(g, R, q, k, hash(q.id.charCodeAt(0) + q.id.length), [P.x, P.y], 0, sx, sy, u);
  if (P.as === 'haul') return cell(g, 'haul', P.d > 0 && P.d < q.go ? Math.floor((P.d / 0.72) % 8) : 0, P.x, P.y, k, u, sx, sy);
  const hop = Math.floor(P.d / 5.2); if (p.hop !== hop) { p.hop = hop; if (P.d > 1) puffs(R, 9, (h, h2) => ({ x: P.x + 2 + (h - 0.5) * 2, y: P.y + 0.4, z: 0.3, vx: 4 + 12 * h, vy: (h2 - 0.5) * 12, vz: 4 + 9 * h2, r: 0.2 + 0.5 * h * h2, life: 0.4 + 0.2 * h, g: 40 })); if (q.haul && !p.left) { p.left = 1; R.sticks.push({ at: R.clock, x: P.x0 + 1.5, y: P.y0 + 0.6, z: 0.2, vx: 0, vy: 0, vz: 0, l: 7.5, r: 0.17, c: 5, bow: 0.12, a: -0.2, w: 0, p: 0, pw: 0 }); } }
  cell(g, 'run', Math.floor(P.d / 5.2 * 8 + 2) % 8, P.x, P.y, k, u, sx, sy);
}
function beavers(g, S, R, sx, sy, u, top, bottom, live) {
  for (const q of G.beavers) {
    const y0 = (q.sit || q.haul || q.swim[0])[1]; if (y0 < top - 50 || y0 > bottom + 60) continue; const p = palOf(R, q), k = q.k || 1, t = R.clock, salt = hash(q.id.charCodeAt(0) + q.id.length);
    if (q.dam == null) continue;
    if (p.fled != null && !p.up) { if (!p.hid) { const y = p.y - bedUnder(q, p.y), a = Math.atan2(FLEE[q.id].door[1] - q.sit[1], q.sit[0] - FLEE[q.id].door[0]), t = -0.75 * (a - 0.28); g.save(); g.translate(sx(p.x), sy(y)); g.rotate(t); g.translate(-sx(p.x), -sy(y)); cell(g, 'run', Math.floor(p.fled / 5.2 * 8 / k ** 0.5 + 8 * salt) % 8, p.x, y, k, u, sx, sy, onMud('run')); g.restore(); } continue; }
    const e = p.up ? R.clock - p.up : q.sit ? 0 : 9, a0 = g.globalAlpha, dry = !q.sit || p.rose ? 0 : 1 - ss((e - 0.12) / 0.34); if (dry > 0) { g.globalAlpha = a0 * dry; sits(g, R, q, k, salt, [q.sit[0], q.sit[1] + 1.6 * ss(e / 0.4)], bedUnder(q, y0) - 0.8 * ss(e / 0.4), sx, sy, u, onMud()); g.globalAlpha = a0; } if (!p.up && q.sit) continue;
    const swims = q.sit ? ss((e - 0.08) / 0.34) : 1, x = p.x + (p.ox || 0), Y = p.y + (p.oy || 0), h = p.h, deep = q.dam === HOME ? homeAt(R, x, Y) : level(R, q.dam, Y), to = q.sit && !p.rose ? lerp(bedUnder(q, Y), deep, ss(e / 1.4)) : deep, z = p.z = p.z == null || e < 0.05 ? to : p.z + (to - p.z) * (1 - Math.exp(-R.dt * 7)), y = Y - z; if (p.x == null) continue; g.globalAlpha = a0 * swims * ss((e - 0.3) / 0.8);
    vee(g, x, y, h, k, u, sx, sy, t); g.globalAlpha = a0 * swims; const way = h / TAU * 16, i = Math.round(way), foot = Math.floor((t * 3.4 * (k < 1 ? 1.4 : 1) + salt * 3) % 3); g.save(); g.translate(sx(x), sy(y)); g.rotate((way - i) / 16 * TAU); g.translate(-sx(x), -sy(y)); cell(g, 'swim', ((i % 16) + 16) % 16 * 3 + foot, x, y, k, u, sx, sy); g.restore(); g.globalAlpha = a0;
  }
}
function wake(g, S, R, sx, sy, u) {
  const V = S.world.wave, P = R.wake, T = tufts('foam'); if (P.length < 3 || !T) return; const a0 = g.globalAlpha, at = q => { const age = R.clock - q[2], y = V.f - q[1] - age * 15; return [sx(q[0]), sy(y - waveZ(V, q[0], y)), age / 0.8]; }, L = P.map(at);
  g.save(); g.lineCap = 'round'; g.strokeStyle = '#10201d'; for (let i = 1; i < L.length; i++) { const e = L[i][2]; g.globalAlpha = a0 * 0.34 * (1 - e); g.lineWidth = (0.7 + 0.9 * e) * u; g.beginPath(); g.moveTo(L[i - 1][0], L[i - 1][1] + 0.55 * u); g.lineTo(L[i][0], L[i][1] + 0.55 * u); g.stroke(); }
  for (let i = 1; i < L.length; i++) { const [x, y, e] = L[i], [x1, y1] = L[i - 1], n = 2; for (let j = 0; j < n; j++) { const h = hash(P[i][2] * 57 + j * 7), h2 = hash(P[i][2] * 31 + j * 13), r = (0.42 + 1.5 * e * (0.5 + h)) * u, m = Math.floor(TUFTS * h2), w = 1.5 * e * (h - 0.5) * u; g.globalAlpha = a0 * (1 - e) * (0.95 - 0.35 * e); g.drawImage(T, m * 72, 0, 72, 72, lerp(x, x1, j / n) - r + w, lerp(y, y1, j / n) - r + w * 0.6, r * 2, r * 2); } }
  g.restore();
}
export function things(S, o, u, sx, sy, top, bottom) {
  const out = [], R = RUNS.get(S); if (!R) return out; const lying = S.down > 0 && S.fall && S.fall.o, front = (x, y, past, low) => out.push({ y: y + 0.02, real: g => before(g, R, [x, y], 0, top, bottom, sx, sy, u, past, low) });
  for (const q of G.beavers) { if (q.dam != null) continue; const P = spotOf(S, S.world, q); if (P.gone || P.y < top - 8 || P.y > bottom + 12) continue; out.push({ y: P.y, real: g => ashore(g, S, R, q, P, sx, sy, u) }); if (P.as === 'run') front(P.x, P.y, P.y + 0.6, 1.5); }
  for (const P of among(R)) { out.push({ y: P.y, real: g => P.draw(g, sx, sy, u) }); if (P.x > 84) front(P.x, P.y, P.y + 0.6, 1.5); }
  if (R.end && R.end.her) { if (R.y < 2290) front(R.x, R.y, R.y + 0.6); } else front(o.x, o.y, Math.max(o.y + 0.6, lying ? lying.y + 1.6 : 0)); return out;
}
export function air(g, S, o, u, sx, sy, top, bottom, under) { const R = RUNS.get(S); if (R && under) drawBits(g, R, false, sx, sy, u, top, bottom); }

const comes = S => { const H = S.world.hop; return H && H.jump ? 1 - clamp(S.air / H.T, 0, 1) : 0; }, below = S => { const p = comes(S), V = S.world.wave; return p > 0 && V ? 0.4 * waveHigh(V, S.y) * ss((p - 0.35) / 0.6) : 0; };
const goesOn = S => { const Z = S.ended && (RUNS.get(S) || {}).end; return (Z && Z.her) || null; };
export const after = (S, e, calm) => { const E = endOf(S, calm), H = E && herAt(E, e); if (!H) return null; const way = []; for (let i = 0; i <= 14; i++) { const p = herAt(E, e * i / 14); if (p.on !== 'snow') break; way.push({ x: p.x, y: p.y }); } const out = { ...H, v0: E.v1, way, side: H.vx < 0 ? -1 : 1 }; out.trick = feels(RUNS.get(S), e, out); return out; };
export const lost = (S, x, y) => { const R = RUNS.get(S), Z = R && lead(R); return !!(Z && !(Z.sinks > 0) && y < Z.f); };
export { taken }; export const sweeps = (g, S, ...a) => swept(g, RUNS.get(S), ...a);
export const up = S => (S.air > 0 ? S.world.up : 0), height = S => (S.air > 0 ? S.world.up : 0), carried = S => (S.air > 0 ? 0 : goesOn(S) ? goesOn(S).z : (S.world.up || 0) * (S.ended ? Math.exp(-((RUNS.get(S) || {}).past || 0) / 14) : 1)), stands = S => !(S.air > 0) && !LAND.off({ world: S.world.land }), over = S => (S.y > G.fin - 16 ? -14 : S.world.on === 'wave' || S.world.hop ? 40 : 0), floor = S => (S.air > 0 ? below(S) : lies(S.x, S.y) + (S.world.ease || 0)); export { lies };
export const lifted = (S, x, y) => lies(x, y);
export const shadow = S => { const k = S.air > 0 ? ss((comes(S) - 0.45) / 0.45) : skims(S) ? 1 : 0; return `rgba(${Math.round(lerp(70, 14, k))},${Math.round(lerp(100, 30, k))},${Math.round(lerp(176, 60, k))},${lerp(0.56, 0.42, k).toFixed(2)})`; };
export const falls = () => [1.15, 0.8];
export const lookUp = S => 0.6 * (S.world.eye || 0);
export const nearer = S => { const W = S.world, H = W.hop; return S.air > 0 ? (W.up || 0) + (H && H.jump ? 1.3 * H.arc * Math.sin(Math.PI * clamp(1 - S.air / H.T, 0, 1)) : 0) : goesOn(S) ? goesOn(S).z : W.up || 0; };
export const skims = S => S.world.on === 'wave' || S.world.on === 'ice' || (goesOn(S) || {}).on === 'wave', wet = S => skims(S) || LAND.off({ world: S.world.land }), knees = S => (S.air > 0 || S.down > 0 || skims(S) ? null : LAND.knees({ world: S.world.land }));
const VIEW = { at: 0.085, far: 0.155 }, HERS = 0.25, LOW = 2431.5;
export const camera = (S, o) => {
  if (o && o.calm && !o.live) return { z: 1, at: 0 }; const R = RUNS.get(S), out = { z: 0.93, at: VIEW.at }; if (!S.ended || !R || !o || o.calm || !R.tall) return out;
  const E = R.stops ||= { at: R.clock, y: o.y, v: Math.max(30, R.quick || 0) }, long = Math.max(11 + VIEW.far * R.tall, R.end && R.end.her ? Math.min(LOW - R.tall, 2304) - (E.y - (HERS + VIEW.at) * R.tall) : 0); out.at += (o.at || 0) + (o.y - E.y - long * (1 - Math.exp(-E.v * (R.clock - E.at) / long))) / R.tall; return out;
};
export const bends = (S, q, i) => { const V = S.world.wave; if (!V || V.f == null || q.y <= G.last.lip) return null; const Z = S.ended && (RUNS.get(S) || {}).end, f = Z && Z.E.rides && !(q.y < V.left) ? Z.f : V.on || q.y < V.left ? V.f : null; if (f == null) return null; const e = (f - 1 - q.y) / 13; if (e <= 0) return null; if (e > 2.3) return { gone: 1 }; const a = Math.min(1, e); return { ax: 0.5 * a * (i % 2 ? 1 : -1) * Math.sin(3 * a) + (e > 1 ? 0.9 * (e - 1) * (i % 2 ? 1 : -1) : 0), ay: 1.5 * ss(a * 1.15), go: 11 * Math.max(0, e - 0.7), fade: 1 - ss((e - 1.1) / 1.1), dim: 1 - ss(e / 0.6) }; };
export const strip = i => plate(i), ends = () => true;
export const WAIT = 7000, WAIT_CALM = 5600;
