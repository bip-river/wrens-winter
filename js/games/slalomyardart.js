import { deep } from './slalomcinema.js';
import { keep } from './slalompalette.js';
import { snowGlints } from './slalomglints.js';
import { LOGYARD, loopAt, play, want } from '../core/sfx.js';
import { openPictures } from './slalompictures.js';
import { bell } from './slalomsong.js';
import { PICS, LAY as G } from './slalomyardlay.js';
import { tapClock } from './slalomtap.js';
import { THINGS, TREE, driven, near, outOf } from './slalomyardhit.js';
import { bentAt } from './slalomimpact.js';
import { landAt } from './slalomyardhills.js';
import { covered, flumed, round, shades, sunAt, toil, working } from './slalomyardwork.js';
import { FLUME, LEANS, LEAP, LOGS, RAMP, bareAt, base, boardAt, heapAt, highAt, iceAt, lookUp, midAt, rampAt, roofAt, rutA, rutX, hopOf, offSnow } from './slalomyard.js';
import { resting, restPics } from './slalomrest.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, mod = (a, n) => ((a % n) + n) % n;
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const drawSpr = (g, s, u, k = 1) => s && g.drawImage(s.im, s.x * k * u, s.y * k * u, s.w * k * u, s.h * k * u);
let HUSH = false;
const snd = f => { if (!HUSH) try { f(); } catch {  } }, panAt = x => clamp((x - 50) / 60, -0.6, 0.6);
const F = G.flume, H = F.half, LIP = F.y1, FLOOR = F.high, SUN = G.sun, RACKS = G.racks, LOGGED = G.gates.map((q, i) => (q.log ? i : -1)).filter(i => i >= 0);
const DEEP = -1.9;
export const SNOW = '#c9bfe0', WAIT = 3000;

const MADE = new Map(), once = (key, f) => { let v = MADE.get(key); if (v === undefined) MADE.set(key, v = f()); return v; };
resting(() => restPics(MADE));
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const TINT = { snow: [255, 254, 252], shade: [92, 84, 176], foot: [74, 64, 148], dust: [238, 204, 146], steam: [252, 253, 255], smoke: [226, 230, 242], ice: [214, 240, 252], gold: [255, 176, 64] };
const soft = name => (typeof document === 'undefined' ? null : once(name, () => keep(() => {
  const c = canvas(64, 64), q = c.getContext('2d'), [r, g, b] = TINT[name], f = q.createRadialGradient(32, 32, 0, 32, 32, 32);
  f.addColorStop(0, `rgba(${r},${g},${b},.95)`); f.addColorStop(0.5, `rgba(${r},${g},${b},.5)`); f.addColorStop(1, `rgba(${r},${g},${b},0)`); q.fillStyle = f; q.fillRect(0, 0, 64, 64); return c;
}, null, [])));

export const crowd = S => Math.max(0, 0.7 * (1 - Math.abs(S.y - 2230) / 200), 0.85 * (1 - Math.abs(S.y - G.fin - 10) / 130));

const LONG = 20, ROLL = 0.38, TRAIN = { near: 46, apart: 23, road: 196 }, SPOTS = [0, 2, 4, 7, 9, 11, 14, 16, 19];
const restOf = q => { const c = Math.cos(q.a); return { x: rutX(q.rut, q.y) + q.side * (6.2 + q.out) / c, y: q.y, z: q.z }; };
const wayAt = (L, y) => (y >= F.y0 ? iceAt(Math.min(y, LIP)) : lerp(rutX(L.rut, y), iceAt(F.y0), ss((y - F.y0 + 40) / 40)));
const upAt = (R, y) => { if (y < F.y0) return DEEP * (1 - ss((y - F.y0 + 12) / 12)) + 1.9; const x = iceAt(Math.min(y, LIP)); return highAt(Math.min(y, LIP)) + boardAt(x, y) + 1.7; };
function free(R, S, i, far) {
  const k = LOGGED.indexOf(i), q = RACKS[k]; if (k < 0 || R.logs.some(L => L.k === k)) return; const p = restOf(q), L = { k, q, at: R.clock, ...p, v: 50, turn: 0, rut: q.rut, loose: far ? 0 : 1, go: clamp((S.speed || 50) * (0.05 + ROLL) + LONG / 2 + 7 - (p.y - G.gates[i].y), 26, 60) };
  if (far) L.y = S.y + TRAIN.near + TRAIN.apart * (LOGGED.length - 1 - k); R.logs.push(L); return L;
}
function runLogs(R, S) {
  { let k = 0; const h = LIP - RAMP.long; for (const L of R.logs) if (!L.done && !L.loose) k = Math.max(k, Math.min(ss((L.y + LONG / 2 - h + 1) / 4), 1 - ss((L.y - LONG / 2 - h + 2) / 3))); R.flap = lerp(R.flap, 3.4 * k, Math.min(1, 30 * R.dt)); }
  const N = R.logs.length, near = ss((S.y - (F.y0 - 170)) / 210);
  { const Q = R.logs.filter(L => !L.done && !L.loose).sort((a, b) => b.y - a.y); for (let i = 1; i < Q.length; i++) { const A = Q[i - 1], B = Q[i], gap = LONG + 1 - (A.y - B.y); if (gap <= 0) continue; const m = Math.min(gap, 110 * R.dt); A.y += 0.35 * m; B.y -= 0.65 * m; B.v = Math.min(B.v, A.v); } }
  for (const [j, L] of R.logs.entries()) {
    if (L.done) continue;
    if (L.loose) {
      const p = clamp((R.clock - L.at - 0.05) / ROLL, 0, 1), e = p * p, r = restOf(L.q); L.y = r.y + L.go * p ** 1.15; L.x = lerp(r.x, rutX(L.rut, L.y), e); L.z = lerp(r.z, landAt(L.x, L.y), p * p * p); L.turn += 13 * p * R.dt * -L.q.side; L.a = L.q.a;
      if (p >= 1) { L.loose = 0; L.v = Math.max(112, L.go / ROLL, (S.speed || 0) + 30); ring(R, 26, L.x, L.y, 2, 26, 26, { ice: 1 }); chips(R, 26, L.x, L.y, 0.5, 52, 60); snd(() => { play('log2', { gain: 0.9, rate: 0.82, pan: panAt(L.x) }); play('plunge1', { gain: 0.45, rate: 1.25, pan: panAt(L.x) }); }); }
      continue;
    }
    const ahead = L.y - S.y, want = lerp(TRAIN.road, TRAIN.near, near) + TRAIN.apart * (N - 1 - j), sp = Math.max(50, S.speed || 50);
    if (ahead < want - 14 && near < 0.02) L.v += 150 * R.dt; else L.v += (sp + clamp((want - ahead) * 1.4, -44, 70) - L.v) * Math.min(1, 5 * R.dt);
    L.v = clamp(L.v, L.y > F.y0 ? 56 : 30, 210); L.y += L.v * R.dt; L.x = wayAt(L, L.y); L.z = upAt(R, L.y) + (L.y < F.y0 ? landAt(L.x, L.y) : 0);
    if (L.y < F.y0 && L.y < S.y + 185) for (const i of LOGGED) { const g = G.gates[i], d = L.y - g.y; if (R.knocked[i] != null || Math.abs(d) > 26 || Math.abs(rutX(L.rut, g.y) - rutX(g.r, g.y)) > 3) continue; L.z += 7.5 * Math.exp(-((d / 11) ** 2)); if (d > 14 && L.hop !== i) { L.hop = i; ring(R, 12, L.x, L.y, 2, 20, 40, { ice: 1 }); snd(() => play('log1', { gain: 0.4 * clamp(1.2 - (L.y - S.y) / 170, 0, 1), rate: 1.1, pan: panAt(L.x) })); } } L.turn += 0.5 * R.dt; L.a = Math.atan((wayAt(L, L.y + 8) - wayAt(L, L.y - 8)) / 16);
    if (L.y > S.y - 40 && L.y < S.y + 170 && L.v > 90 && L.y < F.y0 && Math.random() < 0.8) bit(R, { ice: 1, x: L.x + (Math.random() - 0.5) * 3, y: L.y - LONG / 2, z: 0.6, vx: (Math.random() - 0.5) * 16, vy: L.v * 0.4, vz: 5 + 8 * Math.random(), r: 0.5 + 0.7 * Math.random(), life: 0.5, g: 30 });
    if (L.y > LIP - LONG / 2 - 1.5) {
      L.done = 1; R.rose = R.stacked; const n = ++R.stacked, x = [0, -4.6, 4.6][(n - 1) % 3] + midAt(LIP), z = FLOOR + RAMP.top[n]; R.thump = R.clock;
      puffs(R, 12, (h, h2) => ({ x: midAt(LIP) + (h < 0.5 ? -1 : 1) * (RAMP.half + 0.6), y: LIP - 26 * h2, z: FLOOR + lerp(RAMP.back, RAMP.top[n], 1 - h2 * 0.87), vx: (h < 0.5 ? -1 : 1) * (6 + 14 * h2), vy: 6, vz: 3 + 6 * h, r: 0.5 + 0.7 * h2, life: 0.35 + 0.25 * h, drag: 2.4, g: 30, faint: 0.6 })); chips(R, 14, x, LIP + 0.5, z - 2.4, 30, 26);
      const seen = clamp(1.15 - Math.abs(LIP - S.y) / 420, 0.25, 1); snd(() => { play(n % 2 ? 'log1' : 'log2', { gain: 0.95 * seen, rate: 0.72 + 0.025 * n }); play('trunk2', { gain: 0.5 * seen, rate: 0.7, lp: 1400 }); bell(SPOTS[n - 1], { vel: 0.3 + 0.03 * n, pan: 0.05 * n - 0.2 }); if (n % 3 === 0) bell(SPOTS[n - 1] - 7, { vel: 0.28, after: 0.05 }); });
    }
  }
}

const RUNS = new WeakMap();
function runOf(S, o) {
  let R = RUNS.get(S); if (!o) return R; HUSH = !o.live;
  const end = o.stop ? o.stop.t : 0, t = S.started ? (S.time || 0) + end : 0, now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0;
  if (!R || t < R.t - 0.05 || (S.started && Math.abs(o.y - R.y) > 150)) {
    RUNS.set(S, R = { t, dt: 0, n: 0, seen: S.world.ev.length, bits: [], clock: 0, shook: {}, logs: [], stacked: 0, rose: 0, flap: 0, knocked: {} });
    S.world.logs.forEach((at, i) => { if (at) { R.knocked[i] = -9; free(R, S, i, 1); } }); if (S.y > LIP - 60) { for (const L of R.logs) L.done = 1; R.stacked = R.rose = R.logs.length; }
  }
  const dt = S.started ? t - R.t : o.idle != null || o.live ? now - (R.now ?? now) : 0;
  if (t !== R.t || (dt > 0 && now !== R.now)) { R.dt = clamp(dt, 0, 0.05); R.t = t; R.n++; }
  R.now = now; R.x = o.x + (o.stop ? o.stop.dx || 0 : 0); R.y = o.y + (o.stop ? o.stop.dy || 0 : 0);
  if (S.ended && R.end == null) R.end = t; else if (!S.ended) R.end = null;
  return see(S, R);
}
const bit = (R, b) => R.bits.push({ at: R.clock, on: (b.z || 0) < 12 && !b.abs, ...b });
const puffs = (R, n, f) => { for (let j = 0; j < n; j++) bit(R, f(Math.random(), Math.random(), j)); };
function bitAt(b, t) { const e = t - b.at, dr = b.drag ?? 1.6, q = (1 - Math.exp(-dr * e)) / dr, gr = b.g ?? 16; return [b.x + b.vx * q, b.y + b.vy * q, Math.max(b.low ?? 0, b.z + b.vz * e - 0.5 * gr * e * e), e / b.life]; }
const ring = (R, n, x, y, r, v, on = 0, more) => puffs(R, n, (h, h2) => { const a = TAU * h, q = v * (0.4 + 0.6 * h2); return { x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * 0.7, z: 0.3, vx: Math.cos(a) * q, vy: Math.sin(a) * q * 0.7 + on, vz: 4 + 12 * h2, r: 0.7 + 1.5 * h2, life: 0.5 + 0.5 * h, drag: 2.6, ...more }; });
const grains = (R, n, x, y, z, v, on, more) => puffs(R, n, (h, h2) => ({ dot: 1, x: x + (h - 0.5) * 3, y: y + (h2 - 0.5) * 2, z, vx: (h - 0.5) * v, vy: (h2 - 0.3) * v * 0.7 + on, vz: 8 + 22 * h2, r: 0.12 + 0.24 * h, life: 0.55 + 0.35 * h2, drag: 0.7, g: 58, ...more }));
const chips = (R, n, x, y, z, v, on) => grains(R, n, x, y, z, v, on, { tint: '#d6f0ff' });
const chord = (notes, vel, step = 0.07) => notes.forEach((s, i) => bell(s, { vel: vel - 0.02 * i, after: step * i, pan: 0.25 * Math.sin(i * 2) }));

const THUD = {
  timber: k => [['log1', 0.45 + 0.5 * k, 0.8], ['trunk2', 0.3 + 0.6 * k, 0.75, 2600]], truck: k => [['treehit', 0.3 + 0.5 * k, 0.62, 2400], ['clatter1', 0.35 + 0.4 * k, 0.7, 4200], ['trunk3', 0.3 + 0.5 * k, 0.6, 1300]],
  hut: k => [['trunk3', 0.45 + 0.5 * k, 0.8, 2000], ['trunk1', 0.3 + 0.4 * k, 0.7]], boards: k => [['trunk1', 0.45 + 0.5 * k, 1.05], ['clatter1', 0.25 + 0.4 * k, 0.8, 4600]], wing: k => [['trunk1', 0.45 + 0.5 * k, 1.15], ['clatter2', 0.2 + 0.3 * k, 0.85, 4200]],
  post: k => [['trunk1', 0.4 + 0.5 * k, 0.85], ['trunk2', 0.3 * k, 0.9]], stump: k => [['trunk2', 0.5 + 0.5 * k, 0.95]], sign: k => [['poletick', 0.5 + 0.4 * k, 0.8], ['twigs', 0.5 * k, 0.8]], snowbank: k => [['plunge1', 0.3 + 0.5 * k, 1.1, 5200]], person: k => [['body1', 0.4 + 0.5 * k, 1.1], ['ohh', 0.4 + 0.3 * k, 1.05, 3800]],
};
const HEAPED = { timber: 9, hut: 14, boards: 9, truck: 10, wing: 5, stump: 3, sign: 6 };
const TREES_ = new Map(TREE.map(q => [q.n, q]));
const shed = (R, q, k) => puffs(R, Math.round(10 + 34 * k), (h, h2) => { const up = q.tall * (0.12 + 0.62 * h2), wide = 0.2 * (q.tall - up), a = TAU * h; return { x: q.x + Math.cos(a) * wide, y: q.y + Math.abs(Math.sin(a)) * wide * 0.8 + 0.5, z: up, vx: Math.cos(a) * 5, vy: 3 + 4 * h2, vz: 2 * h, r: 0.6 + 1.1 * h2 * k + 0.3 * h, life: 0.55 + 0.5 * h2, drag: 1, g: 46, faint: 0.75 }; });
function met(S, R, k, e, v) {
  if (k === 'hit') {
    const [, , kind, x, y, sev, key, fell, nx, ny] = e, f = clamp(sev, 0.15, 1), pan = panAt(x), wet = kind === 'snowbank';
    puffs(R, Math.round((wet ? 26 : 12) + 34 * f), (h, h2) => { const a = Math.atan2(ny, nx) + (h - 0.5) * 2.6, q = (10 + 34 * h2) * (0.5 + f); return { x: x + nx, y: y + ny * 0.6, z: 0.4 + 2 * h, vx: Math.cos(a) * q, vy: Math.sin(a) * q * 0.7, vz: 6 + 20 * h2 * f, r: 0.6 + 1.5 * h2, life: 0.45 + 0.5 * h, drag: 2.4, g: 30 }; }); grains(R, Math.round(12 + 26 * f), x + nx, y, 0.6, 50 * (0.5 + f), ny * 14);
    if (kind === 'tree') { const n = +key.slice(4), q = TREES_.get(n); if (q) { R.shook[n] = { at: R.clock, v: (nx < 0 ? 1 : -1) * (0.5 + f) }; shed(R, q, f); } }
    else if (HEAPED[kind]) { const z = HEAPED[kind]; puffs(R, Math.round(8 + 20 * f), (h, h2) => ({ x: x - nx * 1.5 + ny * (h - 0.5) * 15, y: y - ny * 1.5 - nx * (h - 0.5) * 15 + 0.5, z: z * (0.7 + 0.5 * h2), vx: nx * (3 + 5 * h2), vy: ny * 3 + 3 * h2, vz: 1.5 * h, r: 0.5 + h2, life: 0.4 + 0.4 * h2, drag: 1.2, g: 44, faint: 0.8 })); if (kind === 'timber' || kind === 'stump' || kind === 'post') grains(R, Math.round(6 + 16 * f), x, y, 2, 40, 4, { tint: '#6b4a3a' }); }
    if (R.jolted) R.jolted[key] = { at: R.clock, v: f, nx, ny }; else R.jolted = { [key]: { at: R.clock, v: f, nx, ny } };
    snd(() => { for (const [n, g, r, lp] of (THUD[kind] || (() => []))(f)) play(n, { gain: Math.min(1, g), rate: r * (0.97 + 0.06 * Math.random()), pan, ...(lp ? { lp } : {}) }); if (HEAPED[kind] > 4 && f > 0.35) play('plop2', { gain: 0.3 + 0.4 * f, delay: 0.22, pan }); });
  } else if (k === 'brush') { const [, , n, x, y, f] = e, q = TREES_.get(n); if (!q) return; R.shook[n] = { at: R.clock, v: (x > q.x ? -1 : 1) * (0.25 + 0.4 * f) }; shed(R, q, 0.12 + 0.3 * f); snd(() => play('needles', { gain: 0.35 + 0.4 * f, rate: 1.05, pan: panAt(x) })); }
  else if (k === 'bend') { const q = TREES_.get(e[2]); if (q) shed(R, q, 0.2); }
  else if (k === 'rub') { const [, , kind, x, y, nx] = e; puffs(R, 3, (h, h2) => ({ x: x + nx, y: y - 1 + 2 * h, z: 0.4, vx: nx * (4 + 12 * h), vy: v * 0.4 * h2, vz: 3 + 8 * h2, r: 0.5 + 0.7 * h, life: 0.35 + 0.2 * h2, g: 34 })); if (kind === 'timber' || kind === 'post') grains(R, 2, x, y, 2, 14, v * 0.3, { tint: '#6b4a3a' }); if (!(R.clock - (R.rubbed ?? -9) < 0.34)) { R.rubbed = R.clock; snd(() => play(kind === 'tree' ? 'needles' : kind === 'timber' ? 'barkscrape' : 'scrape', { gain: 0.22 + 0.3 * clamp(v / 60, 0, 1), rate: kind === 'truck' ? 1.4 : 1, lp: 3600, pan: panAt(x) })); } }
  else if (k === 'jump') { const [, , , x, y] = e; ring(R, 9, x, y, 1.4, 12, 0, { r: 0.7, life: 0.4 }); snd(() => { play('ohh', { gain: 0.32, rate: 1.12, lp: 3600, pan: panAt(x) }); play('plop1', { gain: 0.3, rate: 1.1, delay: 0.2, pan: panAt(x) }); }); }
  else if (k === 'ridge') { const [, , x, y] = e; puffs(R, 16, (h, h2) => ({ x: x + (h - 0.5) * 5, y: y + 2 * h2, z: 0.6, vx: (h - 0.5) * 24, vy: v * (0.3 + 0.5 * h2), vz: 6 + 13 * h2, r: 0.7 + 1.1 * h, life: 0.45 + 0.35 * h2, g: 32 })); snd(() => { play('plop2', { gain: 0.5, rate: 1.1, pan: panAt(x) }); play('edge', { gain: 0.3, rate: 0.85, lp: 3000 }); }); }
}

function see(S, R) {
  if (R.did === R.n) return R; R.did = R.n; R.clock += R.dt; if (S.started && !R.asked) { R.asked = 1; snd(() => want(LOGYARD)); }
  const W = S.world, E = W.ev, t = R.t, v = S.speed || 0; if (R.seen > E.length) R.seen = 0;
  for (; R.seen < E.length; R.seen++) {
    const [at, k, a, b, c, d] = E[R.seen]; if (at > t) break; const old = t - at > 1.5;
    if (k === 'log') { R.knocked[a] = old ? -9 : R.clock; free(R, S, a, old); if (old) continue; const q = G.gates[a], L = R.logs.at(-1);
      chips(R, 18, q.x, q.y, 1, 44, v * 0.7);
      snd(() => { play('trunk1', { gain: 0.8, rate: 1.25, pan: panAt(q.x) }); play('clatter1', { gain: 0.4, rate: 0.85, lp: 3600, pan: panAt(L ? L.x : 50), delay: 0.06 }); play('log1', { gain: 0.6, rate: 0.9, pan: panAt(L ? L.x : 50), delay: 0.14 }); chord([SPOTS[b - 1], SPOTS[b - 1] + 7], 0.4, 0.08); }); continue; }
    if (old) continue; if (k === 'hit' || k === 'brush' || k === 'bend' || k === 'rub' || k === 'jump' || k === 'ridge') { met(S, R, k, E[R.seen], v); continue; }
    if (k === 'in') { chips(R, 16, b, c, 0.4, 34, v * 0.6); snd(() => { play('setdown', { gain: 0.6, rate: 1.25, pan: panAt(b) }); play('scrape', { gain: 0.3, rate: 1.35, lp: 5200 }); }); }
    else if (k === 'sent') sent(S, R, b, c, d, E[R.seen][6], E[R.seen][7], v);
    else if (k === 'light') { ring(R, 9, a, b, 1.2, 16, v * 0.5, { r: 0.7, life: 0.45 }); snd(() => play('silk', { gain: 0.34, rate: 0.95, lp: 3000, pan: panAt(a) })); }
    else if (k === 'thump') { const f = clamp(c / 60, 0.2, 1); puffs(R, Math.round(12 + 20 * f), (h, h2, j) => { const s = j % 2 ? 1 : -1; return { x: a + s * (2.4 + 1.6 * h), y: b - 6 * Math.random(), z: 0.2, vx: s * (12 + 34 * h) * (0.5 + 0.6 * f), vy: v * (0.12 + 0.34 * h2), vz: 3 + 10 * h2 * f, r: 0.5 + 1.1 * h, life: 0.35 + 0.35 * h2, drag: 2.4, g: 34, grow: 1.8, faint: 0.5 }; }); puffs(R, Math.round(18 + 30 * f), (h, h2, j) => { const s = j % 2 ? 1 : -1; return { dot: 1, x: a + s * (1.6 + 1.4 * h), y: b + 1.5 - 7 * Math.random(), z: 0.3, vx: s * (8 + 46 * h * f), vy: v * (0.15 + 0.5 * Math.random()), vz: 9 + 20 * h2 * (0.4 + 0.6 * f), r: 0.12 + 0.22 * h2, life: 0.45 + 0.35 * h, drag: 0.7, g: 60 }; }); snd(() => { play('plop2', { gain: 0.4 + 0.5 * f, rate: 0.86, pan: panAt(a) }); play('thud1', { gain: 0.2 + 0.4 * f, rate: 0.9, lp: 2400 }); }); }
    else if (k === 'stays') { R.stay = { i: a, at: R.clock }; snd(() => bell(-5, { vel: 0.12 })); }
    else if (k === 'flume') snd(() => { play('silk', { gain: 0.6, rate: 0.7, lp: 2200 }); play('trunk1', { gain: 0.6, rate: 0.55, lp: 900 }); });
    else if (k === 'rim') { grains(R, 18, b, c, highAt(c) + 9, 34, v * 0.6, { tint: '#fff', low: 0 }); snd(() => { play('barkscrape', { gain: 0.7, rate: 1.2, pan: panAt(b) }); play('ohh', { gain: 0.3, rate: 1.1, lp: 3400 }); }); }
    else if (k === 'spill') snd(() => { play('ohh', { gain: 0.75, rate: 1, lp: 4600 }); play('silk', { gain: 0.8, rate: 0.6, lp: 2000 }); });
    else if (k === 'deep') { ring(R, 54, a, b, 3, 40, 26); ring(R, 26, a, b, 1, 14, 20, { vz: 26 }); snd(() => { play('plunge2', { gain: 1, rate: 0.85 }); play('snowfall', { gain: 0.8, delay: 0.1 }); }); }
    else if (k === 'tap') { R.tapped = R.clock; snd(() => { play('trunk1', { gain: 0.45, rate: 1.6 }); bell(W.n ? SPOTS[W.n - 1] + 7 : 4, { vel: 0.3 }); }); }
    else if (k === 'leap') { R.tapped ??= R.clock; const big = c / LOGS; ring(R, 34, a, b - 2, 5, 34, 46, { z: W.h0, low: 6 }); grains(R, 34, a, b, W.h0, 46, v * 0.6);
      snd(() => { play('silk', { gain: 1, rate: 0.6, lp: 2600 }); play('trunk3', { gain: 0.6, rate: 0.8 }); play('toot', { gain: 0.5 + 0.3 * big, rate: 0.7, delay: 0.16, lp: 4200 }); play('toot', { gain: 0.5 + 0.3 * big, rate: 0.7, delay: 0.62, lp: 4200 }); play('cheer', { gain: 0.45 + 0.4 * big, rate: 1.02, lp: 5400, delay: 0.3 }); chord([0, 4, 7, 11, 14, 16, 19].slice(0, 2 + Math.round(5 * big)).map(s => s + 2), 0.52, 0.085); }); }
    else if (k === 'drop') { ring(R, 14, a, b - 2, 5, 20, 40, { z: W.h0, low: 6 }); snd(() => { play('silk', { gain: 0.6, rate: 0.5, lp: 1800 }); play('ohh', { gain: 0.6, rate: 0.95, lp: 4600, delay: 0.1 }); }); }
    else if (k === 'land') { const far = !c; R.down = R.clock; if (far) { ring(R, 66, a, b, 3, 46, 34); ring(R, 24, a, b, 1, 14, 30, { vz: 24 }); grains(R, 36, a, b, 0.5, 50, v * 0.5); } else { const z = heapAt(a, b); ring(R, 70, a, b, 3, 44, 34, { dust: 1, z, low: 0, life: 0.9 }); ring(R, 30, a, b, 1, 16, 26, { dust: 1, z, vz: 28 }); grains(R, 90, a, b, z + 0.5, 74, 30, { tint: '#ecc98c', life: 1 }); }
      snd(() => { play('plunge2', { gain: 1, rate: far ? 0.9 : 0.75, lp: far ? 9000 : 2600 }); play('snowfall', { gain: 0.7, delay: 0.08 }); if (far) play('thud1', { gain: 0.5, rate: 0.8 }); }); }
  }
  if (R.dt > 0) {
    runLogs(R, S); steady(R, S); toil(R, S, { bit: (R, b) => bit(R, { abs: 1, ...b }), play, snd, panAt });
    if (R.bits.length > 520) R.bits.splice(0, R.bits.length - 520); R.bits = R.bits.filter(b => R.clock - b.at < b.life);
  }
  if (R.end != null && !R.over) { R.over = 1; const won = W.n >= LOGS; snd(() => { play('cheer', { gain: won ? 0.85 : 0.6, rate: 1.02, lp: 5600, delay: 0.1 }); if (won) { play('toot', { gain: 0.5, rate: 0.8, delay: 0.5, lp: 3600 }); chord([0, 4, 7, 11, 14], 0.42, 0.1); } }); }
  return R;
}
function sent(S, R, to, x, y, k, row, v) {
  R.off = { at: R.clock, k, to }; const q = Math.min(1, k), big = k > 1.15 && LEANS.some(b => b.y1 - b.y0 > 130 && y > b.y0 && y < b.y1 + 14);
  puffs(R, Math.round(8 + 18 * q + (big ? 10 : 0)), (h, h2) => ({ x: x - to * (2 + 7 * h), y: y + 2 - 13 * h2, z: 0.6 + 3 * h2, vx: -to * (8 + 44 * h ** 1.5) * (0.5 + 0.5 * q) + to * 10 * h2, vy: v * (0.3 + 0.62 * h2), vz: 8 + 26 * h * q, r: 0.5 + 1.4 * h2, life: 0.35 + 0.4 * h, drag: 1.8, g: 40, grow: 2, faint: 0.22 + 0.24 * h2 }));
  grains(R, Math.round(26 + 60 * q + (big ? 40 : 0)), x - to * 3, y - 2, 1, 74, v * 0.62, { life: 0.95, g: 66, vz: 20 + 22 * q }); puffs(R, Math.round(20 + 50 * q), (h, h2) => ({ dot: 1, tint: h < 0.5 ? '#d6f0ff' : '#ffffff', x: x - to * (1 + 5 * h), y: y + 1 - 10 * Math.random(), z: 0.6, vx: -to * (6 + 62 * h2 ** 1.6), vy: v * (0.35 + 0.6 * Math.random()), vz: (12 + 34 * h2) * (0.5 + 0.5 * q), r: 0.1 + 0.26 * h, life: 0.6 + 0.5 * h2, drag: 0.6, g: 62 }));
  snd(() => {
    play('silk', { gain: 0.35 + 0.55 * q, rate: 0.72 + 0.3 * q, lp: 2400 + 4200 * q, pan: panAt(x) }); play('edge', { gain: 0.3 + 0.3 * q, rate: 0.9, pan: panAt(x) }); if (q < 0.35) return;
    const n = [0, 2, 4, 7, 9, 12, 14][Math.min(6, Math.max(0, row - 1))]; chord(big ? [n, n + 7, n + 12, n + 16] : row > 1 ? [n, n + 7] : [n], 0.3 + 0.16 * q, 0.06); if (big) play('toot', { gain: 0.5, rate: 0.92, delay: 0.22, lp: 3800, pan: 0.5 });
  });
}
function steady(R, S) {
  const W = S.world, live = S.started && !S.ended && !(S.down > 0) && !(S.air > 0) && !offSnow(S), v = S.speed || 0, rut = live && W.rut >= 0, on = live && W.mode === 'flume', ice = on && W.on, up = W.up || 0, bank = rut ? ss(W.bank / 0.9) : 0;
  if (rut) {
    const s = W.side, fast = clamp(v / 100, 0.4, 1.15), T = R.clock * 9, gust = lerp(hash(Math.floor(T)), hash(Math.floor(T) + 1), ss(T % 1)), k = (0.3 + 0.7 * bank) * fast * (0.55 + 0.75 * gust), n = 2 + 11 * k * (R.dt * 60);
    for (let i = 0; i < n; i++) {
      const h = Math.random(), h2 = Math.random(), out = h2 ** 1.7, dot = h < 0.74, fine = h2 > 0.55;
      bit(R, { dot, ice: h2 < 0.3, tint: h2 < 0.45 ? '#ffffff' : h2 < 0.8 ? '#dff4ff' : '#a9e6ee', x: R.x + s * (1.4 + 1.6 * Math.random()), y: R.y - 0.4 - 3.4 * Math.random(), z: 0.4 + 1.4 * bank * h, low: 0, vx: s * (7 + 58 * out) * k + S.vx * 0.55, vy: v * (0.2 + 0.52 * Math.random()), vz: (9 + 30 * h2) * k, r: dot ? (fine ? 0.09 + 0.12 * h : 0.16 + 0.26 * h2) : (0.5 + 1.5 * out) * (0.5 + 0.6 * k), life: dot ? 0.42 + 0.5 * h2 * (0.4 + bank) : 0.26 + 0.34 * h2, drag: dot ? 0.7 : 2.2, g: dot ? 62 : 34, grow: 1.9, faint: 0.2 + 0.26 * (1 - out) });
    }
  }
  else if (ice) { const k = 0.3 + 0.7 * W.run, s = -Math.sign(R.x - midAt(R.y)) || 1; for (let i = 0; i < 1 + 2.6 * k; i++) { const h = Math.random(), h2 = Math.random(); bit(R, { dot: h < 0.7, ice: 1, tint: '#dff4ff', x: R.x + s * (0.8 + 0.6 * h), y: R.y - 1.2 - 2 * h2, z: up + 0.3, low: 0, vx: s * (6 + 18 * h) * k + S.vx * 0.4, vy: v * (0.35 + 0.3 * h2), vz: (5 + 12 * h2) * k, r: h < 0.7 ? 0.12 + 0.2 * h2 : 0.4 + 0.6 * h2, life: 0.3 + 0.3 * h2, g: 40 }); } }
  else if (on && S.y < LIP - RAMP.long && Math.random() < 0.7) { const h = Math.random(), h2 = Math.random(); bit(R, { dot: 1, tint: h < 0.5 ? '#d9a562' : '#f0d2a0', x: R.x + (h - 0.5) * 3, y: R.y - 1, z: up + 0.3, low: 0, vx: (h - 0.5) * 26, vy: v * 0.35, vz: 5 + 9 * h2, r: 0.14 + 0.16 * h2, life: 0.35, g: 44 }); }
  if (R.y > G.pipe[1] - 210 && R.y < G.pipe[1] + 70) for (let i = 0; i < 2; i++) { const [x, y, z] = G.pipe, h = Math.random(), h2 = Math.random(); bit(R, { dot: i, dust: 1, tint: h < 0.5 ? '#f6dcae' : '#d8b074', x: x - 1 + h, y: y + 0.4, z, low: heapAt(x - 4, y + 8), vx: -7 - 6 * h, vy: 9 + 7 * h2, vz: 2 * h2, r: i ? 0.2 + 0.2 * h : 0.9 + 1.1 * h2, life: 0.8, drag: 0.4, g: 22, faint: 0.5, under: 1 }); }
  snd(() => {
    const e = R.ear ||= {}, say = (n, k, lp, tau) => { if (k > 0.01 || e[n]) loopAt(n, k, lp, tau); e[n] = k > 0.01; }, near = R.logs.reduce((k, L) => (L.done || L.loose ? k : Math.max(k, 1 - Math.abs(L.y - R.y) / 170)), 0), dead = !S.started || S.ended || S.down > 0;
    say('carveice', rut ? 0.3 + 0.65 * bank : ice ? 0.35 + 0.6 * W.run : 0, rut ? 900 + 7600 * bank ** 1.5 : 2600 + 6000 * W.run, rut ? 0.1 : 0.06); say('rush', live ? 0.75 * Math.max(0, W.run - 0.25) : S.air > 0 && W.mode === 'fly' ? 0.7 : 0, 1400 + 5200 * W.run, 0.12);
    say('trainroll', on && !W.on ? 0.42 : on ? 0.14 : 0, on && W.on ? 420 : 900, 0.08); say('boulder', dead ? 0 : Math.max(0.5 * near * near, 0.4 * bank), rut ? 260 + 700 * bank : 900, 0.15); say('chainsaw', R.sawing || 0, 5200, 0.12); say('diesel', R.diesel || 0, 3000, 0.3);
  });
}
const foot = q => { const x = rutX(q.rut, q.y - 9); return [x + q.side * (4.6 + q.out), q.y - 9]; };
const KICK = 0.42, wedgeAt = (R, i) => {
  const g = G.gates[i], x0 = rutX(g.r, g.y), at = R.knocked[i]; if (at == null) return { x: x0, y: g.y, z: DEEP, a: 0 };
  const n = G.gates[i + 1], to = n ? n.x : midAt(F.y0), side = to > x0 + 1 ? -1 : to < x0 - 1 ? 1 : -RACKS[LOGGED.indexOf(i)].side, p = clamp((R.clock - at) / KICK, 0, 1), e = 1 - (1 - p) ** 2;
  return { x: x0 + side * 10.5 * e, y: g.y + 3.5 * e, z: lerp(DEEP, -0.5, p) + 24 * p * (1 - p), a: side * 5.1 * e, p };
};
function rope(g, R, i, sx, sy, u) {
  const q = RACKS[LOGGED.indexOf(i)], [x1, y1] = foot(q), at = R.knocked[i], gone = at == null ? 0 : ss((R.clock - at) / 0.3), g0 = G.gates[i], w = { x: rutX(g0.r, g0.y) + gone * q.side * 1.6, y: g0.y + gone, z: lerp(DEEP, 0, gone) }, mx = (w.x + x1) / 2 - q.side * lerp(3, 1.2, gone), my = (w.y + y1) / 2 + lerp(5, 1.4, gone);
  const h0 = landAt(w.x, w.y), h1 = landAt(x1, y1), P = [], e = at == null ? 0 : R.clock - at, slack = 1.15 * gone, whip = at == null ? 0 : 1.6 * Math.exp(-3.2 * e) * Math.min(1, e / 0.08), n = 22;
  for (let j = 0; j <= n; j++) { const k = j / n, m = 1 - k, x = m * m * w.x + 2 * m * k * mx + k * k * x1, y = m * m * (w.y - w.z - h0) + 2 * m * k * (my - (h0 + h1) / 2) + k * k * (y1 - h1), b = Math.sin(Math.PI * k) ** 0.6 * (slack * Math.sin(k * 15 + i * 2) * (0.7 + 0.3 * Math.sin(k * 6 + i)) + whip * Math.sin(k * 11 - e * 26)); P.push([x + 0.25 * b, y + b]); }
  const line = (dx, dy, c, lw, a) => { g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = lw * u; g.beginPath(); P.forEach(([x, y], j) => g[j ? 'lineTo' : 'moveTo'](sx(x + dx), sy(y + dy))); g.stroke(); };
  g.lineCap = g.lineJoin = 'round'; line(0.35, 0.3, '#5d56a8', 0.55, 0.5); line(0, 0, '#a8723a', 0.5, 1); g.setLineDash([0.5 * u, 0.7 * u]); line(0, -0.05, '#e8bd7c', 0.3, 1); g.setLineDash([]); g.globalAlpha = 1;
}
const BEHIND = [2, 6, 10], THIN = 0.7;
const EAVES = { mill: 6 };
const upright = (C, x, h, up = 0) => { const k = h / (C.H - up); return (x + C.cx * k) / (1 + k); };
const lofty = S => S.air > 0 || S.world.mode === 'flume' || (S.world.up || 0) > 6;
function thinned(R, S) {
  const T = R.thin ||= {}, now = {}, C = R.C, X = C.lift(R.x, R.y, S.world.up || 0)[0], b0 = base(S) + hopOf(S); R.row = R.y - b0; if (!lofty(S)) { const D = [...driven(S, S.world)]; for (let t = 0.8; t < 46; t += 1.8) for (const q of [...near(R.y + t), ...D]) { if (q.low || q.kind === 'snowbank') continue; const key = q.key.replace(/^(wings)[ab]$/, '$1'); if (now[key] >= THIN) continue; let n = 0;
    for (const z of BEHIND) { const h = z + t + b0 - landAt(R.x, R.y + t); if (q.P ? h < q.high && outOf(q, upright(C, X, h, h), R.y + t)[0] < 3 + (EAVES[q.key] || 0) : h < q.tall && Math.hypot(upright(C, X, h, 0.6 * q.tall) - q.x, R.y + t - q.y) < 0.24 * q.tall * (1 - h / q.tall) + 2.5) n++; } if (n) now[key] = Math.max(now[key] || 0, THIN * n / BEHIND.length); } }
  for (const k of new Set([...Object.keys(T), ...Object.keys(now)])) { const v = lerp(T[k] || 0, now[k] || 0, R.dt > 0 ? Math.min(1, 10 * R.dt) : 1); if (v < 0.01 && !now[k]) delete T[k]; else T[k] = v; }
}
export function ground(g, S, o, top, bottom, sx, sy, u) {
  const R = runOf(S, o), A = openPictures(PICS), W = S.world, C = R.C = o.cine;
  deep(g, C.soft);
  snowGlints(g, A, R.now, sx, sy, u, top, bottom);
  keep(() => {
    for (const i of LOGGED) { const y = G.gates[i].y; if (y < bottom + 6 && y + 50 > top) rope(g, R, i, sx, sy, u); }
    R.rolls = rolls(R, S, top, bottom); thinned(R, S); shades(g, R, A, S, sx, sy, u, top, bottom, sheet, soft('foot'), C, [C.left, C.right]); if (R.show) flumed(g, R, sx, sy, u); else trough(g, R, sx, sy, u, top, bottom);
    const k = S.started && !(S.air > 0) && !(S.down > 0) && !S.ended && W.mode === 'flume' && W.on ? 0.25 + 0.75 * W.run : 0; R.shine = lerp(R.shine || 0, k, clamp(R.dt * 9, 0, 1));
    if (R.shine > 0.02 && W.mode === 'flume') {
      const y0 = R.y - 2, y1 = Math.min(y0 + 26 + 60 * R.shine, LIP), P = []; for (let y = y0; y < y1; y += 4) P.push(C.lift(iceAt(y), y, highAt(y) + boardAt(iceAt(y), y)));
      if (P.length > 1) { const L = g.createLinearGradient(0, sy(P[0][1]), 0, sy(P[0][1] + 26 + 60 * R.shine)), a = 0.55 * R.shine; [[0, 1], [0.35, 0.5], [0.7, 0.14], [1, 0]].forEach(([q, k]) => L.addColorStop(q, `rgba(190,234,255,${(a * k).toFixed(3)})`)); g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'butt'; g.lineJoin = 'round'; g.strokeStyle = L; for (const [w, dx, k] of [[5.6, 0, 0.28], [4, 0, 0.34], [2.4, -0.2, 0.36], [1.1, -0.6, 0.6]]) { g.globalAlpha = k; g.lineWidth = w * u; g.beginPath(); P.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](sx(x + dx), sy(y))); g.stroke(); } g.restore(); }
    }
    glow(g, R, S, sx, sy, u, bottom);
    if (bottom + FLOOR > F.y0 && top < LIP) {
      g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'butt'; g.lineJoin = 'round'; const every = 21, a = Math.max(F.y0 + 6, top), b = Math.min(LIP - 5, bottom + FLOOR + 10), n = R.stacked, at = (y, dx) => { const x = iceAt(y) + dx, [X, Y] = C.lift(x, y, highAt(y) + Math.max(boardAt(x, y), rampAt(x, y, n)) + 0.3); return [sx(X), sy(Y)]; };
      for (let j = Math.floor((a - 40 - R.now * 135) / every); j * every + R.now * 135 < b; j++) {
        const h = hash(j), y0 = Math.max(a, j * every + R.now * 135), y1 = Math.min(b, j * every + R.now * 135 + 16 + 22 * h); if (y1 - y0 < 4) continue; const dx = 6 * (hash(j * 1.7 + 3) - 0.5), P = []; for (let i = 0; i <= 7; i++) P.push(lerp(y0, y1, i / 7));
        const [, ya] = at(y0, dx), [, yb] = at(y1, dx), q = ss((y1 - F.y0) / 40), L = g.createLinearGradient(0, ya, 0, yb); for (const [k, v] of [[0, 0], [0.3, 0.3], [0.62, 1], [0.84, 0.45], [1, 0]]) L.addColorStop(k, `rgba(206,236,255,${(v * q).toFixed(3)})`); g.strokeStyle = L;
        for (const [w, v, e] of [[3.4, 0.11, 0], [1.8, 0.16, 0.4], [0.5, 0.34, 0.7]]) { g.globalAlpha = v; g.lineWidth = w * u * C.big(highAt(y0)); g.beginPath(); P.forEach((y, i) => g[i ? 'lineTo' : 'moveTo'](...at(y, dx + e))); g.stroke(); }
      }
      g.restore();
    }
    if (S.finish < bottom + 6 && S.finish + 14 > top) { const at = (x, z) => [sx(x + SUN[0] * z), sy(S.finish + SUN[1] * z)]; g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = g.strokeStyle = '#8d8bd0'; g.lineCap = 'round'; for (const [q, k] of [[0.35, 0.3], [0, 0.35], [-0.35, 0.3]]) { g.globalAlpha = k; g.beginPath(); for (let i = 0; i <= 16; i++) g[i ? 'lineTo' : 'moveTo'](...at(10.5 + 79 * i / 16, 6.8 + q - 0.55 * Math.sin(Math.PI * i / 16))); for (let i = 16; i >= 0; i--) g.lineTo(...at(10.5 + 79 * i / 16, 2.9 - q - 0.95 * Math.sin(Math.PI * i / 16))); g.closePath(); g.fill(); g.lineWidth = (1 + q) * u; for (const x of [10, 90]) { g.beginPath(); g.moveTo(...at(x, 0)); g.lineTo(...at(x, 7.4)); g.stroke(); } } g.restore(); }
    g.save(); g.globalCompositeOperation = 'multiply'; g.lineCap = 'round'; g.strokeStyle = '#7c78c4';
    for (const L of R.logs) { if (L.done || L.y < top - 20 || L.y > bottom + 60) continue; const s = Math.sin(L.a) * 8.4, c = Math.cos(L.a) * 8.4, b = L.y > F.y0 ? 0 : landAt(L.x, L.y), base = L.y > F.y0 ? L.z - 1.7 : 0, z = Math.max(0, L.z - b - base), x = L.x + SUN[0] * (0.8 + z), y = L.y + SUN[1] * (0.8 + z), at = (X, Y) => { const q = C.lift(X, Y - b, base); return [sx(q[0]), sy(q[1])]; }; const q = L.y > F.y0 ? 0.42 : 0.85, far = Math.min(1, z / 9), A = at(x - s, y - c), B = at(x + s, y + c); for (let j = 0; j < 7; j++) { g.globalAlpha = q * 0.2; g.lineWidth = lerp(3.0 - 1.8 * far, 3.8 + 2.2 * far, j / 6) * u * C.big(base); g.beginPath(); g.moveTo(...A); g.lineTo(...B); g.stroke(); } }
    g.restore();
    const B = soft('shade'); if (!B) return;
    for (const b of R.bits) { if (b.dot || b.steam || b.dust || b.smoke) continue; const [x, y, z, p] = bitAt(b, R.clock); if (p <= 0 || p >= 1 || z < 1 || z > 12 || y < top || y > bottom + 14) continue; const r = b.r * (1.1 + p) * u, h = b.on ? landAt(x, y) : 0; g.globalAlpha = 0.25 * (1 - p); g.drawImage(B, sx(x + z * SUN[0] * 0.5) - r, sy(y - h + z * SUN[1] * 0.5) - 0.6 * r, 2 * r, 1.2 * r); } g.globalAlpha = 1;
  }, null, []);
}

const TOP = 3.1;
function glow(g, R, S, sx, sy, u, bottom) {
  const W = S.world, live = S.started && !(S.down > 0) && !S.ended && (W.mode === 'road' || W.mode === 'home'), q = live ? LEANS.find(q => R.y > q.y0 - 78 && R.y < q.y1 - 2) : null;
  if (q) { const r = W.rut >= 0 ? W.rut : q.r.reduce((a, b) => (Math.abs(rutX(b, Math.max(R.y, q.y0)) - R.x) < Math.abs(rutX(a, Math.max(R.y, q.y0)) - R.x) ? b : a)); if (!R.glow || R.glow.q !== q || R.glow.r !== r) { if (R.glow && R.glow.k > 0.02) R.dimmed = R.glow; R.glow = { q, r, k: 0, f: 0 }; } }
  const D = R.dimmed; if (D) { D.k = lerp(D.k, 0, clamp(R.dt * 6, 0, 1)); if (D.k < 0.01) R.dimmed = null; else shine(g, D, R.y - 1, sx, sy, u, bottom); }
  const G_ = R.glow; if (!G_) return; const on = q === G_.q, w = W.rut >= 0 && on ? ss(W.bank / 0.9) : 0, far = ss((R.y - G_.q.y0 + 78) / 60), step = clamp(R.dt * (on ? 7 : 5), 0, 1); G_.k = lerp(G_.k, on ? 0.3 * far + 0.34 * w : 0, step); G_.f = lerp(G_.f, w, step); if (!on && G_.k < 0.01) { R.glow = null; return; }
  shine(g, G_, on ? R.y - 1 : G_.q.y1 - 30, sx, sy, u, bottom);
}
function shine(g, { q, r, k, f }, from, sx, sy, u, bottom) {
  const sd = q.side, y0 = Math.max(q.y0 - 4, from), y1 = q.y1 + 4; if (y1 - y0 < 3 || y0 > bottom + 8) return; const P = []; for (let y = y0; y < y1; y += 4) P.push(y); P.push(y1);
  const at = (y, d) => { const x = rutX(r, y) + sd * d; return [sx(x), sy(y - landAt(x, y) - 2)]; }, L = g.createLinearGradient(0, at(y0, TOP)[1], 0, at(y1, TOP)[1]), gold = ss((f - 0.75) / 0.25);
  for (const [e, a] of [[0, 0.32 + 0.5 * f], [0.55, 0.5 + 0.35 * f], [0.9, 1], [1, 0]]) L.addColorStop(e, `rgba(${Math.round(lerp(96, 255, gold * e * e))},${Math.round(lerp(206, 214, gold * e * e))},${Math.round(lerp(236, 150, gold * e * e))},${(a * k).toFixed(3)})`);
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = L; for (const [lw, a] of [[5.4, 0.1], [4.5, 0.12], [3.6, 0.14], [2.7, 0.18], [1.8, 0.26], [0.9, 0.6]]) { g.globalAlpha = a; g.lineWidth = lw * u; g.beginPath(); P.forEach((y, i) => g[i ? 'lineTo' : 'moveTo'](...at(y, TOP))); g.stroke(); } g.restore();
}

const LOG_ = (PICS.spr.find(s => s[0] === 'log') || []).slice(2);
let SHEET = null; const sheet = (w, h) => { if (typeof document === 'undefined') return null; SHEET ??= canvas(w, h); if (SHEET.width !== w || SHEET.height !== h) { SHEET.width = w; SHEET.height = h; } return SHEET; };
function rolls(R, S, top, bottom) {
  const L_ = []; for (const L of R.logs) if (!L.done && L.y > top - 16 && L.y < bottom + 60) L_.push({ log: L, x: L.x, y: L.y, z: L.z, a: L.a, turn: L.turn * 1.5 + L.k, at: L.y > LIP - 60 ? LIP + 0.4 : L.y + 9 });
  for (const [k, q] of RACKS.entries()) if (R.knocked[LOGGED[k]] == null && q.y > top - 16 && q.y < bottom + 30) { const p = restOf(q), s = R.stay && R.stay.i === LOGGED[k] ? Math.max(0, 1 - (R.clock - R.stay.at) / 0.5) : 0; L_.push({ log: { k }, rack: k, x: p.x + 0.25 * s * Math.sin(R.clock * 50), y: p.y, z: p.z, a: q.a, turn: k, at: q.y + 9 }); }
  return L_;
}
function log(g, A, C, L, sx, sy, u) {
  const im = A.s.log && A.s.log.im; if (!im) return; const [cw, ch, ways, turns] = LOG_, w = im.width / ways, h = im.height / turns, d = L.a * 180 / Math.PI, i = clamp(Math.round((d + 32) / 8), 0, ways - 1), r = mod(Math.floor(L.turn * turns / TAU * 1.5 + L.k), turns);
  g.imageSmoothingQuality = 'high'; { const b = L.y > F.y0 ? 0 : landAt(L.x, L.y), [X, Y] = C.lift(L.x, L.y - b, L.z - b), k = C.big(L.z - b); g.translate(sx(X), sy(Y)); g.scale(k, k); } g.rotate(-(d - (i * 8 - 32)) * Math.PI / 180); g.drawImage(im, i * w, r * h, w, h, -cw / 2 * u, -ch / 2 * u, cw * u, ch * u);
}
const BLOCK = { timber: '#7b5340', truck: '#a9352b', hut: '#8b5c3e', boards: '#c79a60', wing: '#6d4b3a', stump: '#8a6248', sign: '#d9b98c' };
function block(g, q, R, sx, sy, u) {
  const lies = landAt((q.x0 + q.x1) / 2, (q.y0 + q.y1) / 2), at = z => q.P.map(([x, y]) => { const [X, Y] = R.C.lift(x, y - lies, z); return [sx(X), sy(Y)]; }), A = at(0), B = at(q.high * 0.8), n = A.length, fill = (P, c) => { g.fillStyle = c; g.beginPath(); P.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.fill(); };
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; if ((q.P[j][0] - q.P[i][0]) * q.P.out < 0) { fill([A[i], A[j], B[j], B[i]], BLOCK[q.kind] || '#7b5340'); g.globalAlpha *= 0.25; fill([A[i], A[j], B[j], B[i]], q.P[j][1] < q.P[i][1] ? '#2c2560' : '#ffd9a8'); g.globalAlpha /= 0.25; } } fill(B, '#efe8f4');
}
function trough(g, R, sx, sy, u, top, bottom) {
  const C = R.C, H = F.half, a = Math.max(F.y0, Math.floor((top - 20) / 4) * 4), b = Math.min(LIP, bottom + highAt(LIP) + 20); if (a >= b) return;
  const at = (k, y, up = null) => { const x = midAt(y) + k * H, [X, Y] = C.lift(x, y, highAt(y) + (up ?? boardAt(x, y))); return [sx(X), sy(Y)]; }, fill = (P, c) => { g.fillStyle = c; g.beginPath(); P.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.fill(); };
  const band = (k0, k1, y, c, by = 0) => fill([at(k0, y), at(k1, y), at(k1 + by, y + 4.1), at(k0 + by, y + 4.1)], c), mid = y => (iceAt(y) - midAt(y)) / H;
  for (let y = Math.ceil(a / 16) * 16; y < b; y += 16) if (highAt(y) > 3) for (const k of [-1, 1]) { const [X, Y] = at(k, y), [p, q] = C.lift(midAt(y) + k * (H + 3), y, 0); g.strokeStyle = '#5b3f3c'; g.lineWidth = 1.3 * u; g.beginPath(); g.moveTo(X, Y); g.lineTo(sx(p), sy(q)); g.stroke(); }
  for (let y = a; y < b; y += 4) {
    for (let i = 0; i < 8; i++) { const k = -1 + i / 4; band(k, k + 0.27, y, (i + (y / 4 & 3)) % 2 ? '#8d5a41' : '#7d4e3b'); }
    if (!bareAt(y)) { const m = mid(y), d = mid(y + 4.1) - m, w = FLUME.ice / H; band(m - w - 0.05, m + w + 0.05, y, '#efeaf6', d); band(m - w, m + w, y, '#a9c6ee', d); }
    for (const k of [-1, 1]) band(k - 0.05, k + 0.05, y, '#f6f0f7');
  }
}
export function things(S, o, u, sx, sy, top, bottom, w, h) {
  const R = runOf(S, o), A = openPictures(PICS), out = [], live = !o.calm;
  trees(out, A, R, S, o, u, sx, sy, top, bottom, live);
  for (const i of LOGGED) { const q = wedgeAt(R, i); if (q.y > top - 6 && q.y < bottom + 8) out.push({ y: q.p == null && q.y > R.y - 1 && q.y < R.y + 12 ? R.y - 0.6 : q.y + (q.p ? -1.5 : -0.4), real: g => { g.translate(sx(q.x), sy(q.y - q.z - landAt(q.x, q.y))); g.rotate(q.a); drawSpr(g, A.s.wedge, u, 1.15); } }); }
  if (!R.show) for (const q of R.rolls || []) out.push({ y: q.at, real: g => log(g, A, R.C, { ...q, turn: q.turn / 1.5, k: q.log.k }, sx, sy, u) });
  if (LIP > top - 20 && LIP - 90 < bottom) out.push({ y: LIP + 0.5, real: g => ramp(g, R, S, A, sx, sy, u) });
  R.high = lofty(S); covered(out, R, sx, sy, u); working(out, R, sx, sy, u); if (!R.show) for (const q of THINGS) if (q.y1 > top - 4 && q.y0 - q.high < bottom) out.push({ y: q.y1, real: g => { g.globalAlpha = 1 - ((R.thin || {})[q.key.replace(/^(wings)[ab]$/, '$1')] || 0); block(g, q, R, sx, sy, u); } });
  if (bottom > 2080 && top < 2300) out.push({ y: 2200, real: g => keep(() => { drawBits(g, R, sx, sy, u, top, bottom, 1); }, null, []) });
  return out;
}
const WOOD = () => once('wood', () => TREE.filter(q => q.own)), FROM = q => q.y - q.tall * 1.2;
const sunny = q => (q.sun ??= Math.max(sunAt(q.x - 9, q.y - 4.5), sunAt(q.x - 14, q.y - 7)) > 0.45);
function trees(out, A, R, S, o, u, sx, sy, top, bottom, live) {
  const t = R.now, B = S.world.bent || {}, K = R.shook;
  for (const q of WOOD()) {
    if (q.y < top - 3) continue; if (q.y > bottom + 90) break; if (FROM(q) > bottom) continue; const s = A.s[`fir${q.v}${sunny(q) ? 'b' : 'a'}`]; if (!s) continue;
    const paint = g => {
      const C = R.C, X = sx(q.x), Y = sy(q.y - (q.z || 0)); g.translate(X, Y); g.imageSmoothingQuality = 'high'; const b = B[q.n], e = b ? S.time - b.at : 9, k = K[q.n], f = k ? R.clock - k.at : 9; let tip = live ? 0.007 * Math.sin(t * 1.1 + q.x * 0.3 + q.y * 0.05) : 0; if (f < 2.2) tip += 0.13 * k.v * Math.sin(f * 15) * Math.exp(-f * 2.3);
      if (e < 2.6 && e >= 0) { const a = bentAt(b, e), c = Math.cos(a); g.transform(1, 0, -Math.sin(a) * (b.dx || 0) * 1.2, Math.max(0.2, c), 0, 0); }
      C.tilt(g, X, Y, q.tall); if (tip) g.transform(1, 0, -tip, 1, 0, 0); drawSpr(g, s, u, q.k);
    };
    out.push({ y: q.y, real: g => { const thin = R.thin[q.key] || 0; if (thin > 0.02) round(g, R, sx, sy, u, Math.min(1, 1.25 * thin), paint); else paint(g); } });
  }
}
function ramp(g, R, S, A, sx, sy, u) {
  const n = R.stacked, s = A.s['ramp' + n]; if (!s) return; const e = R.clock - (R.thump ?? -9), p = clamp(e / 0.13, 0, 1), was = RAMP.top[R.rose ?? n], top = RAMP.top[n], jolt = e < 0.34 ? 0.9 * Math.sin(e * 34) * (1 - e / 0.34) ** 2 : 0, now = lerp(was, top, 1 - (1 - p) ** 2) + jolt;
  { const C = R.C, x = midAt(LIP), [X, Y] = C.lift(x, LIP, FLOOR), k = C.big(FLOOR); g.imageSmoothingQuality = 'high'; g.translate(sx(X), sy(Y)); g.save(); g.transform(k, 0, (x - X) / FLOOR, (LIP - Y) / FLOOR, 0, 0); drawSpr(g, A.s.posts, u); g.restore(); g.scale(k, k); }
  const k = s.im.width / s.w, cut = (-top - s.y) * k, X = s.x * u, w = s.w * u, back = (s.y - R.flap) * u, M = g.getTransform(), edge = (Math.round(M.f - now * u * M.d) - M.f) / M.d; g.drawImage(s.im, 0, cut, s.im.width, s.im.height - cut, X, edge, w, (s.y + s.h) * u - edge); g.drawImage(s.im, 0, 0, s.im.width, cut, X, back, w, edge - back);
  const q = S.world.tap, t = q && S.started && !S.ended && S.world.mode === 'flume' ? tapClock(S, q) : -9, a = t < -LEAP.tap.early - 0.25 ? 0 : ss((t + LEAP.tap.early + 0.25) / 0.2) * (q.t != null ? 1 : 0.62 + 0.38 * Math.sin(R.clock * 16));
  if (a > 0.02) { const h = RAMP.half + 0.3, L = soft('gold'); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.85 * a; if (L) g.drawImage(L, -h * 1.5 * u, edge - 5.5 * u, 3 * h * u, 11 * u); g.globalAlpha = 0.55 * a; g.fillStyle = '#ffb14a'; g.fillRect(-h * u, edge - 2.2 * u, 2 * h * u, 2.7 * u); }
}
const smoke = (g, x, Y, t, big, sx, sy, u) => {
  const I = soft('smoke'), B = soft('shade'); if (!I) return; const n = big ? 34 : 13, tall = big ? 74 : 34, sp = big ? 0.1 : 0.07; g.globalAlpha = 1;
  for (let j = n - 1; j >= 0; j--) {
    const w = t * sp + j / n, q = mod(w, 1), id = Math.floor(w) * n + j, h = hash(id * 1.7), h2 = hash(id * 3.3 + 5), thick = 0.55 + 0.45 * Math.sin((w - q) * 9 + j * 0.8 + h * 2), size = 0.55 + 0.95 * h, r = (big ? 2 + 12.5 * q ** 0.75 : 0.9 + 4.6 * q) * size, a = ss(q / 0.05) * (1 - q) ** 1.25 * (0.4 + 0.6 * thick);
    const X = x + (big ? 36 : 12) * q ** 1.4 + (big ? 7 : 2.4) * (h2 - 0.5) * q ** 0.6 + (big ? 2.2 : 0.8) * Math.sin(t * 1.3 + id) * q, y = Y - tall * q ** 0.85 + (big ? 5 : 1.5) * (h - 0.5) * q;
    g.globalAlpha = 0.5 * a; g.drawImage(B, sx(X + 0.38 * r) - r * u, sy(y + 0.42 * r) - r * u, 2 * r * u, 2 * r * u); g.globalAlpha = (big ? 0.88 : 0.6) * a; g.drawImage(I, sx(X) - r * u, sy(y) - r * u, 2 * r * u, 2 * r * u);
  } g.globalAlpha = 1;
};

function drawBits(g, R, sx, sy, u, top, bottom, under = 0) {
  const I = soft('snow'); if (!I) return; const dots = new Map();
  for (const b of R.bits) {
    if ((b.under || 0) !== under) continue; const [x0, y, z, p] = bitAt(b, R.clock); if (p >= 1 || p <= 0) continue; const [x, Y] = R.C.lift(x0, b.on ? y - landAt(x0, y) : y, z); if (Y < top - 8 || Y > bottom + 8) continue;
    if (b.dot) { if (z > (b.low ?? 0) + 0.05 || p < 0.1) { const c = b.tint || (b.shade ??= sunAt(b.x, b.y) > 0.35 ? '#fffdfa' : '#c4c0ee'); if (!dots.has(c)) dots.set(c, []); dots.get(c).push([x, Y, b.r * (1 - 0.6 * p)]); } continue; }
    const e = R.clock - b.at, r = b.r * (0.35 + 0.65 * ss(e / 0.12)) * (1 + (b.grow ?? 1.4) * p); if (b.steam || b.smoke) { g.globalAlpha = 0.2 * (1 - p) * ss(e / 0.05); g.drawImage(soft('shade'), sx(x + 0.3 * r) - r * u, sy(Y + 0.45 * r) - r * u, 2 * r * u, 2 * r * u); } g.globalAlpha = (b.faint ?? 0.8) * (1 - p) * ss(e / 0.05); g.drawImage(b.smoke ? soft('smoke') : b.dust ? soft('dust') : b.steam ? soft('steam') : b.ice ? soft('ice') : I, sx(x) - r * u, sy(Y) - r * u, 2 * r * u, 2 * r * u);
  }
  g.globalAlpha = 1; for (const [c, L] of dots) { g.fillStyle = c; g.beginPath(); for (const [x, y, r] of L) { g.moveTo(sx(x) + r * u, sy(y)); g.arc(sx(x), sy(y), r * u, 0, 7); } g.fill(); }
}
export function air(g, S, o, u, sx, sy, top, bottom, under = false) {
  if (under) return; const R = runOf(S, o), W = S.world;
  keep(() => {
    for (const [i, [x, y, z]] of G.smoke.entries()) if (y - z > top - 40 && y - z - 44 < bottom) smoke(g, ...R.C.lift(x, y, z), R.now + i * 3.1, 0, sx, sy, u);
    { const [x, y, z] = G.stack; if (y - z > top - 40 && y - z - 90 < bottom) smoke(g, ...R.C.lift(x, y, z), R.now, 1, sx, sy, u); }
    drawBits(g, R, sx, sy, u, top, bottom);
    const rush = S.down > 0 || S.ended || !S.started ? 0 : W.mode === 'fly' ? 0.75 : W.mode === 'flume' && W.on ? 0.4 + 0.4 * W.run : 0.8 * ss((W.run - 0.45) / 0.55);
    if (rush > 0.06) { g.lineCap = 'round'; g.strokeStyle = '#ffffff'; const [X, Y] = R.C.lift(R.x, R.y - base(S), (W.up || 0) + hopOf(S)); for (let j = 0; j < 16; j++) { const h = hash(j * 4.3), c = (R.t * (2.2 + h) + h * 7) % 1, x = X + (j % 2 ? 1 : -1) * (5 + 13 * hash(j * 2.9)), y = Y + 34 - 84 * c, l = 5 + 10 * h; g.globalAlpha = 0.5 * rush * Math.sin(Math.PI * c); g.lineWidth = (0.18 + 0.26 * h) * u; g.beginPath(); g.moveTo(sx(x), sy(y)); g.lineTo(sx(x + (X - x) * 0.05), sy(y - l)); g.stroke(); } g.globalAlpha = 1; }
  }, null, []);
}

export const shade = () => '#4f4596';
export const shadow = S => `rgba(66,62,160,${(0.14 + 0.44 * (S.air > 0 ? 1 : sunAt(S.x, S.y))).toFixed(2)})`, falls = S => (S.air > 0 ? [SUN[0] * 0.3, SUN[1] * 0.3] : SUN);
export const dress = (g, u, S) => { const W = S.world; if (W.mode === 'fly' && W.leapt && S.air > 0) { const k = 1 + 0.26 * ss((W.up - W.h0) / 34); g.scale(k, k); } };
const UNDER = new WeakMap();
export const floor = S => {
  const W = S.world; if (!(S.air > 0)) { UNDER.delete(S); return W.up || 0; } const to = Math.max(roofAt(S.x, S.y), heapAt(S.x, S.y), W.mode === 'fly' ? landAt(S.x, S.y) : 0), q = UNDER.get(S);
  if (!q || S.time < q.t || S.time > q.t + 0.5) { const z = W.at != null && S.time - W.at < 0.1 && W.mode === 'fly' ? W.h0 : to; UNDER.set(S, { t: S.time, z }); return z; }
  q.z += (to - q.z) * (1 - Math.exp(-15 * (S.time - q.t))); q.t = S.time; return q.z;
};
const chatter = t => Math.sin(t * 47) * (0.6 + 0.4 * Math.sin(t * 11.3)) + 0.5 * Math.sin(t * 71 + 1.3);
const LAID = new WeakMap();
export const wall = S => {
  const W = S.world; if (W.mode === 'flume' && !(S.air > 0) && !(S.down > 0)) { const q = (S.x - midAt(S.y)) / H; return Math.abs(q) > 0.12 ? { dir: -Math.sign(q) * 0.85, q: ss((Math.abs(q) - 0.12) / 0.6) } : null; }
  const on = W.rut >= 0 && !(S.air > 0) && !(S.down > 0) && !S.ended, L = LAID.get(S) || { t: S.time, q: 0, dir: 0 }, dt = clamp(S.time - L.t, 0, 0.1); if (S.time < L.t || S.time > L.t + 0.5) L.q = 0; L.t = S.time; if (on) L.dir = -W.side;
  L.q += clamp((on ? 0.4 + 0.38 * ss(W.bank / 0.6) + 0.22 * ss((W.bank - 0.4) / 1.3) : 0) - L.q, -5 * dt, 3.4 * dt); LAID.set(S, L); return L.q > 0.01 && !(S.air > 0) && !(S.down > 0) ? { dir: L.dir * 0.95, q: clamp(ss(L.q) + (on ? 0.022 * ss(W.bank / 0.5) * chatter(S.time) : 0), 0, 1) } : null;
};
export const passers = S => { const W = S.world, L = LAID.get(S); return W.rut >= 0 && L && L.q > 0.3 ? [{ x: S.x + L.dir * 6.5 * L.q, y: S.y - 1 }] : null; };
export const cine = S => ({ e: lookUp(S) });
const STEP_ = 3.4;
const HELD = new WeakMap(), REST = { lift: 0, ln: 0, cast: 1, trick: {} };
export function stance(S) {
  const to0 = holds(S), as = to0 ? to0.as : '', t = S.time; let P = HELD.get(S); if (!P || t < P.t - 0.05) HELD.set(S, P = { as, at: -9, from: REST, now: REST });
  const ln = clamp(S.vx / 62, -0.95, 0.95); if (as !== P.as) { P.as = as; P.at = t; P.from = { ...P.now, ln: P.now === REST ? ln : P.now.ln }; } P.t = t;
  const k = ss((t - P.at) / (S.down > 0 ? 0.001 : 0.14)); if (!to0 && k >= 1) { P.now = REST; return null; }
  const to = to0 || { ...REST, ln }, trick = {}; for (const n of new Set([...Object.keys(P.from.trick), ...Object.keys(to.trick)])) trick[n] = lerp(P.from.trick[n] || 0, to.trick[n] || 0, k);
  return (P.now = { lift: lerp(P.from.lift, to.lift, k), ln: lerp(P.from.ln, to.ln, k), cast: 1, trick });
}
function holds(S) {
  const W = S.world; if (S.down > 0 || S.ended) return null; const ln = clamp(S.vx / 62, -0.95, 0.95), hump = (x, c, w) => Math.max(0, 1 - ((x - c) / w) ** 2);
  if (W.mode === 'fly' && S.air > 0) { const q = clamp(1 - S.air / W.T, 0, 1); if (!W.leapt) return { as: 'drop', lift: 0.1, ln: ln * 0.7 + 0.2 * Math.sin(S.time * 8) * hump(q, 0.45, 0.45), trick: { arms: hump(q, 0.45, 0.5), absorb: 0.5 * hump(q, 0, 0.2), spread: 0.4 * hump(q, 0.5, 0.4), ext: 0.7 * hump(q, 0.95, 0.12) } }; return { as: 'leap', lift: 0.35 * Math.sin(Math.PI * q), ln: ln * 0.7, trick: { ext: hump(q, 0.03, 0.14) + 0.7 * hump(q, 0.97, 0.12), tuck: hump(q, 0.24, 0.17), spread: 0.95 * hump(q, 0.6, 0.32) } }; }
  if (W.far && !(S.air > 0) && S.time - W.set < 0.62) { const q = (S.time - W.set) / 0.62, k = (1 - q) ** 1.3 * ss(q / 0.06 + 0.35); return { as: 'down', lift: 0, ln: ln * 0.6, trick: { absorb: 0.25 + 0.75 * k, arms: 0.8 * k } }; }
  if (W.mode === 'spill' && S.air > 0) { const q = clamp(1 - S.air / 0.95, 0, 1); return { as: 'spill', lift: 0.1, ln, trick: { arms: hump(q, 0.5, 0.7), spread: 0.5 * hump(q, 0.4, 0.4) } }; }
  if (W.mode === 'flume' && (W.sprung || S.y > LIP - RAMP.long)) return { as: 'up', lift: 0, ln, trick: { absorb: W.sprung ? 0.95 : 0.45 * ss((S.y - LIP + RAMP.long - 6) / 20) } };
  if (W.way && !(S.air > 0)) { const p = (W.steps || 0) / STEP_, k = Math.abs(Math.sin(Math.PI * p)), side = Math.floor(p) % 2 ? 1 : -1; return { as: 'step', lift: 0.05 * k, ln: 0.16 * side * k, trick: { spread: 0.34 * k, absorb: 0.3 - 0.15 * k, arms: 0 } }; }
  { const L = W.hill || {}, press = clamp(1.1 * Math.max(L.press || 0, 0.7 * ((L.load || 1) - 1.2)), 0, 1); if (offSnow(S)) return { as: 'light', lift: 0.05, ln: ln * 0.8, trick: { ext: 0.55, arms: 0.45, spread: 0.12 } }; if (press > 0.12) return { as: 'heavy', lift: 0, ln, trick: { absorb: 0.25 + 0.7 * press } }; }
  { let at = -9; for (let i = W.ev.length - 1; i >= 0 && W.ev[i][0] > S.time - 0.5; i--) if (W.ev[i][1] === 'thump') { at = W.ev[i][0]; break; } const e = (S.time - at) / 0.44; if (e >= 0 && e < 1 && !(S.air > 0)) return { as: 'thump', lift: 0, ln, trick: { absorb: 0.2 + 0.75 * hump(e, 0.3, 0.7), arms: 0.35 * hump(e, 0.25, 0.4) } }; }
  if (W.rut >= 0 && !(S.air > 0)) return { as: 'rut', lift: 0, ln: lerp(ln, -W.side * 0.9, ss(W.bank / 0.5)), trick: { absorb: 0.1 + 0.22 * ss(W.bank / 0.7) + 0.2 * ss((W.bank - 0.5) / 1.3) + 0.05 * ss(W.bank / 0.5) * chatter(S.time) } };
  { const e = (S.time - W.sent) / 0.5; if (e >= 0 && e < 1 && !(S.air > 0)) return { as: 'sent', lift: 0.16 * Math.sin(Math.PI * Math.min(1, e * 1.15)), ln, trick: { ext: 0.8 * hump(e, 0.32, 0.45), arms: 0.35 * hump(e, 0.4, 0.45), absorb: 0.35 * hump(e, 0.95, 0.25) } }; }
  return null;
}
