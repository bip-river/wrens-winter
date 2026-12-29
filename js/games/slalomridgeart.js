import { draws } from './slalomluck.js';
import { allAt, isUp, seated, seenAt } from './slalomrise.js';
import { keep } from './slalompalette.js';
import { snowGlints } from './slalomglints.js';
import { play } from '../core/sfx.js';
import { openPictures } from './slalompictures.js';
import { bell } from './slalomsong.js';
import { lastRig } from './slalombody.js';
import { SKIER } from './slalomskier.js';
import { LIFE } from './slalomlife.js';
import { PICS, LAY as G } from './slalomridgelay.js';
import { CAIRNS, LIP, LAND, ON, OFF, HILLS, RIDGE, STONES, cloudAt, crest, edges, highAt, iceAt, knees, offSnow, roof } from './slalomridge.js';
import { river, keepUp } from './slalomcloud3.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const SUN = [1.35, 1.5];
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const snd = f => { try { f(); } catch {  } };
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

const PAINTED = 1.05, level = (x, y) => (isUp() ? PAINTED * highAt(x, y) : 0);
let mean = null; const EVERY = 8, WIDE = 46;
const meanAt = y => { const k = clamp((y - G.Y0) / EVERY, 0, 440); if (!mean) { const L = Array.from({ length: 442 }, (_, i) => { const at = G.Y0 + i * EVERY; return PAINTED * highAt(crest(at), at); }); mean = L.map((_, i) => { let a = 0, b = 0; for (let j = -16; j <= 16; j++) { const w = Math.exp(-((j * EVERY / WIDE) ** 2)); a += w * (L[clamp(i + j, 0, 441)]); b += w; } return a / b; }); } const i = Math.floor(k); return lerp(mean[i], mean[i + 1], k - i); };
const on = (x, y, z = 0) => { const h = level(x, y); return seenAt(x, y + h, h + z); };
const LEVEL = [1500, ON];
const over_ = S => { const W = S.world; return S.air > 0 ? W.up - (S.flight && W.h0 ? (W.low ? 0.4 : 1) * W.h0 * clamp(S.air / S.flight.air, 0, 1) : 0) : W.hill.up; }, high_ = seated(level, over_, true);
export const seats = (S, o, top, bottom) => (S.world.low || (o.y > LEVEL[0] && o.y < LEVEL[1]) ? null : high_(S, o, top, bottom));
export const carried = S => (S.air > 0 || S.down > 0 ? 0 : S.world.hill.up), nearer = S => (S.air > 0 || S.down > 0 ? null : 0.6 * S.world.hill.up), wet = S => !(S.down > 0) && offSnow(S);
export { knees };

const SOFT = {};
function soft(name) {
  if (SOFT[name] || typeof document === 'undefined') return SOFT[name];
  const c = canvas(64, 64), q = c.getContext('2d'), [r, g, b] = { snow: [255, 246, 240], cold: [206, 216, 255], shade: [58, 62, 150], glow: [255, 190, 104], day: [255, 214, 160] }[name];
  keep(() => { const f = q.createRadialGradient(32, 32, 0, 32, 32, 32); f.addColorStop(0, `rgba(${r},${g},${b},.95)`); f.addColorStop(0.5, `rgba(${r},${g},${b},.45)`); f.addColorStop(1, `rgba(${r},${g},${b},0)`); q.fillStyle = f; q.fillRect(0, 0, 64, 64); }, null, []);
  return (SOFT[name] = c);
}
const dab = (g, im, x, y, rx, ry = rx) => im && g.drawImage(im, x - rx, y - ry, 2 * rx, 2 * ry);
const BOW = [[92, 96, 226, 0], [84, 120, 236, 0.6], [66, 186, 214, 0.75], [96, 206, 128, 0.8], [246, 222, 104, 0.9], [250, 150, 74, 0.95], [232, 70, 92, 0.85], [206, 60, 130, 0]];
function rings(n) {
  const k = 'bow' + n; if (SOFT[k] || typeof document === 'undefined') return SOFT[k];
  const c = canvas(256, 256), q = c.getContext('2d'), r0 = [0.27, 0.52, 0.76][n], w = [0.21, 0.2, 0.2][n];
  keep(() => { const f = q.createRadialGradient(128, 128, 0, 128, 128, 128); if (!n) { f.addColorStop(0, 'rgba(255,252,236,.9)'); f.addColorStop(0.14, 'rgba(255,250,232,.62)'); } f.addColorStop(Math.max(0, r0 - 0.03), n ? 'rgba(92,96,226,0)' : 'rgba(236,236,255,.24)'); BOW.forEach(([r, g, b, a], i) => f.addColorStop(Math.min(1, r0 + w * i / 7), `rgba(${r},${g},${b},${a})`)); q.fillStyle = f; q.fillRect(0, 0, 256, 256); }, null, []);
  return (SOFT[k] = c);
}

const WOLF = { from: 1318, turn: 1778, wake: 64, stride: 11.5, n: 10, ways: 11, step: 15, prints: [[3.4, 0.5], [4.6, -0.5], [5.5, 0.5], [6.6, -0.5]] };
const WAY = (() => {
  const P = []; let x = crest(WOLF.from), y = WOLF.from, h = 0; for (; y < WOLF.turn; y += 1) P.push([crest(y), y]);
  x = crest(y); h = Math.atan2(crest(y) - crest(y - 2), 2); for (let i = 0; x > -20 && i < 200; i++) { P.push([x, y]); h += (-1.2 - h) * 0.055; x += Math.sin(h); y += Math.cos(h); }
  const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  return { P, L, end: L[L.length - 1] };
})();
export const wayAt = s => { const { P, L } = WAY; let a = 0, b = L.length - 1; s = clamp(s, 0, WAY.end); while (b - a > 1) { const m = (a + b) >> 1; if (L[m] <= s) a = m; else b = m; } const q = clamp((s - L[a]) / (L[b] - L[a] || 1), 0, 1); return [lerp(P[a][0], P[b][0], q), lerp(P[a][1], P[b][1], q)]; };
const headAt = s => { const [x0, y0] = wayAt(s - 2.5), [x1, y1] = wayAt(s + 2.5); return Math.atan2(x1 - x0, y1 - y0); };
const meant = y => { const a = y - (WOLF.from - WOLF.wake); if (a <= 0) return 0; const m = a < 36 ? a * a / 72 : 18 + (a - 36) * 1.035, i = Math.min(m, WOLF.turn - WOLF.from); return WAY.L[Math.floor(i)] + (i % 1) * (WAY.L[Math.min(Math.floor(i) + 1, WAY.L.length - 1)] - WAY.L[Math.floor(i)]) + Math.max(0, m - i) * 1.12; };
const DRAWS = 230, waits = (r, gates) => { for (let i = 0; r && i < 30; i++) { const a = r.near(1325, 65), far = r.near(96, 8), y = wayAt(meant(a + DRAWS + far))[1]; if (!gates.some(q => y > q.y - 28 && y < q.y + 7)) return [[a, far]]; } return []; };
const ahead = (y, L) => { for (const [a, far] of L) { const e = y - a, back = DRAWS + far + 6; if (e > 0 && e < back + 40) return e < DRAWS ? far * ss(e / DRAWS) : e < back ? far + DRAWS - e : -6 * (1 - ss((e - back) / 40)); } return 0; };
export function wolfStep(S, R) {
  const w = R.wolf || (R.wolf = { s: meant(R.y), v: 0, look: 0, was: R.y }), dt = R.dt; if (!(dt > 0)) return;
  const L = R.waits ||= waits(draws(S, 'wolverine'), S.gates), to = meant(R.y + ahead(R.y, L)), go = (to - meant(w.was + ahead(w.was, L))) / dt; w.was = R.y; if (w.s >= WAY.end || (to <= 0 && w.s <= 0)) { w.look = R.y > WOLF.from - 150 ? w.look + dt : 0; return; }
  w.side = clamp((w.side ?? 1) + (w.v < 26 && (go < 26 || w.v === 0) ? 5 : -4.5) * dt, 0, 1);
  const v = clamp(go + (to - w.s) * 2.2, 0, 140); w.v += clamp(v - w.v, -(L.length ? 340 : 190) * dt, 230 * dt); if (w.v < 5 && v < 5) w.v = 0; w.s = Math.min(WAY.end, w.s + w.v * dt); w.look = w.v > 0 ? 0 : w.look + dt;
}
function drawWolf(g, R, s, sx, sy, u) {
  const w = R.wolf, [x, y] = wayAt(w.s), W = s.im.width / WOLF.n, H = s.im.height / (WOLF.ways + 1); let i, j, turn = 0;
  const side = w.side ?? 1;
  if (w.v > 0 || side < 1) { const a = lerp(headAt(w.s) * 180 / Math.PI, 72, ss(side)), q = clamp(a / WOLF.step + 5, 0, 10); j = Math.round(q); turn = (j - q) * WOLF.step * Math.PI / 180 * 0.8; i = Math.floor(w.s / WOLF.stride * WOLF.n) % WOLF.n; }
  else { j = WOLF.ways; const e = w.look; i = e < 0.6 ? clamp(Math.floor(e / 0.07), 0, 5) : e < 0.7 ? 6 : [7, 8][Math.floor((e - 0.7) / 0.6) % 2]; }
  g.save(); g.translate(sx(x), sy(y)); if (turn) g.rotate(turn); g.drawImage(s.im, i * W, j * H, W, H, s.x * u, s.y * u, s.w * u, s.h * u); g.restore();
}

const RUNS = new WeakMap();
function runOf(S, o) {
  const t = (S.time || 0) + (o.stop ? o.stop.t : 0);
  let R = RUNS.get(S);
  if (!R || t < R.t - 0.05) RUNS.set(S, R = { t, dt: 0, n: 0, seen: S.world.ev.length, bits: [], cracks: new Map(), bites: [], due: {}, shown: -1, open: 0, rim: [0, 0, 0], sun: -9 });
  if (t !== R.t) { R.dt = Math.min(0.05, Math.max(0, t - R.t)); R.t = t; R.n++; }
  R.x = o.x; R.y = o.y; R.d = t - (o.back || 0); R.now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0;
  return see(S, R, o);
}
const bits = (R, n, f) => { for (let j = 0; j < n; j++) R.bits.push({ ...f(Math.random(), Math.random(), j), at: R.d }); };
const every = (R, key, n, f) => { let q = (R.due[key] || 0) + n * R.dt; while (q >= 1) { q--; bits(R, 1, f); } R.due[key] = q; };
function placeOf(b, t) { const e = t - b.at; if (b.drag) { const q = (1 - Math.exp(-b.drag * e)) / b.drag; return [b.x + b.vx * q - 14 * (b.wind || 0) * e, b.y + b.vy * q, Math.max(0, b.z + b.vz * q), e / b.life]; } return [b.x + b.vx * e, b.y + b.vy * e + (b.sinks || 0) * e * e, Math.max(0, b.z + b.vz * e - 0.5 * (b.g || 0) * e * e), e / b.life]; }
const CRACK = 2.5, BRINK = 4.4, lump = (y, h, h2, vy = 0) => ({ x: crest(y) + BRINK - 1 + 1.6 * h, y, z: 0, vx: 5 + 12 * h2, vy, r: 0.5 + 1.1 * h * h2, life: 0.7 + 0.5 * h2, a: 1, cold: 1, sinks: 26 + 20 * h });
const puff = (x, y, z, q) => ({ x, y, z, vx: 0, vy: 0, vz: 8, r: 2, grow: 6, life: 1, a: 0.5, drag: 2, wind: 1, mist: 1, ...q });

function see(S, R, o) {
  if (R.shown === R.n) return R; R.shown = R.n;
  const W = S.world, E = W.ev, t = R.t, up = W.up || 0, on = S.started && !S.ended && !(S.down > 0) && !(S.air > 0), run = R.dt > 0, dt = R.dt;
  if (R.y > WOLF.from - 170 && R.y < LIP + 40) wolfStep(S, R);
  if (run && R.wolf && R.wolf.v > 20 && R.wolf.s < WAY.end) every(R, 'paws', 26, (h, h2) => { const q = headAt(R.wolf.s), [x, y] = wayAt(R.wolf.s - 3 * h); return { x: x + (h2 - 0.5) * 2.4, y, z: 0.4, vx: -8 * h - Math.sin(q) * 12, vy: Math.cos(q) * R.wolf.v * 0.35, vz: 7 + 12 * h2, r: 0.45 + 0.8 * h * h2, life: 0.4 + 0.3 * h, g: 46, a: 0.9 }; });
  if (run && on && W.edge > 0) {
    for (let k = Math.floor((R.y - 2) / CRACK); k <= Math.floor((R.y + 6) / CRACK); k++) R.cracks.set(k, Math.max(R.cracks.get(k) || 0, W.edge * (k * CRACK > R.y + 3 ? 0.6 : 1)));
    every(R, 'lump', 8 + 46 * W.edge, (h, h2) => lump(R.y + 7 * h - 3, h, h2, S.speed * 0.5));
  }
  R.open = clamp(R.open + (W.low && R.y < LAND + 30 ? dt / 0.28 : -dt / 0.5), 0, 1);
  { const many = W.leap && !W.land ? 1 : R.y > ON - 30 && R.y < OFF + 30 ? (W.rings || 0) : 0; for (let i = 0; i < 3; i++) R.rim[i] += ((i < many ? 1 : 0) - R.rim[i]) * Math.min(1, dt * 7); }
  if (run && R.sun < 0 && S.started && R.y > G.sunup && R.y < G.sunup + 40) { R.sun = t; snd(() => { bell(0, { vel: 0.4 }); bell(4, { vel: 0.42, after: 0.12 }); bell(7, { vel: 0.46, after: 0.26 }); }); }
  if (run && on) {
    const ice = W.snow === 'ice', v = Math.abs(S.vx || 0), side = Math.sign(S.vx || 0) || 1;
    if (ice && v > 18) every(R, 'chip', 0.9 * v, (h, h2) => ({ x: R.x - side * (0.6 + h), y: R.y + 0.4 - h2, z: 0.3, vx: -side * (10 + 34 * h), vy: S.speed * (0.5 + 0.3 * h2), vz: 6 + 16 * h2, r: 0.18 + 0.3 * h * h2, life: 0.28 + 0.3 * h, g: 70, cold: 1, a: 1 }));
    if (R.y > ON && R.y < OFF && !W.shelf) every(R, 'brink', 40, (h, h2) => { const s = h < 0.5 ? -1 : 1; return { x: R.x + s * 1.6, y: R.y + 1 - 3 * h2, z: 0.2, vx: s * (8 + 16 * h2), vy: 24 + 20 * h, vz: 1 + 4 * h2, r: 0.4 + 0.8 * h2, life: 0.6, g: 34, a: 0.9, cold: s > 0 }; });
  }
  if (run && W.low && R.y < LAND) every(R, 'gold', 14, (h, h2) => puff(R.x + (h - 0.5) * 34, R.y + 30 * h2 - 4, 4, { vy: S.speed * 0.4, r: 3, grow: 9, life: 0.9, a: 0.16, wind: 1.4 }));
  for (; R.seen < E.length; R.seen++) { const e = E[R.seen]; if (t - e[0] <= 1.5) happen(S, R, e, up); }
  R.bits = R.bits.filter(b => R.d - b.at < b.life); if (R.bits.length > 420) R.bits.splice(0, R.bits.length - 420);
  void o; return R;
}
const burst = (R, x, y, n, k = 1, cold = 0) => bits(R, n, (h, h2) => { const g = 6.283 * h, q = (16 + 40 * h2) * k; return { skis: 1, x: x + 2.4 * Math.cos(g), y: y + 1.4 * Math.sin(g), z: 0.4, vx: Math.cos(g) * q, vy: Math.sin(g) * q * 0.7 + 22, vz: 14 * h2 + 6, r: (0.8 + 1.9 * h2) * Math.sqrt(k), life: 0.55 + 0.5 * h, g: 26, a: 0.9, cold }; });
const W_ice = S => S.world.snow === 'ice';
function happen(S, R, [, k, a, b, c], up) {
  const vx = S.vx || 0;
  if (k === 'over') { R.over = (R.over || 0) + 1; bits(R, S.world.hill.up > 0.3 ? 8 : 22, (h, h2) => ({ skis: 1, x: b - vx * 0.05 + (h - 0.5) * 4, y: c - 5 + 2 * h2, z: 0.4, vx: vx * (0.25 + 0.5 * h), vy: S.speed * 0.6 + 14 * h2, vz: 10 + 16 * h2, r: 0.5 + 1.2 * h * h2, life: 0.5 + 0.3 * h, g: 60, a: 0.95, cold: a > 0 })); snd(() => { play('silk', { gain: 0.6, rate: a > 0 ? 1.25 : 0.95, lp: 3400, pan: 0.2 * a }); bell((a > 0 ? [2, 4, 6] : [0, 3, 5])[R.over % 3], { vel: 0.34 }); }); }
  else if (k === 'foot') { const hit = clamp((c - 14) / 46, 0.25, 1), ice = W_ice(S); bits(R, Math.round(18 + 34 * hit), (h, h2, j) => ({ skis: 1, x: a + (h - 0.5) * 3.6, y: b + 0.6 + h2, z: 0.2, vx: vx * 0.5 + (j % 2 ? 1 : -1) * (8 + 26 * h) * (0.5 + 0.5 * hit), vy: S.speed * (0.35 + 0.45 * h2), vz: 5 + 13 * h2 * hit, r: (ice ? 0.3 : 0.5) + (ice ? 0.6 : 1.3) * h * h2, life: 0.4 + 0.35 * h2, g: 44, a: 0.92, cold: ice })); snd(() => { play('snowfall', { gain: 0.26 + 0.4 * hit, rate: ice ? 1.1 : 0.74 }); play('land', { gain: 0.16 + 0.34 * hit, rate: 0.85 }); }); }
  else if (k === 'rim') { bits(R, 34, (h, h2) => ({ x: a + 1.5, y: b + (h - 0.5) * 6, z: 0.6, vx: 14 - 60 * h2, vy: S.speed * (0.5 + 0.4 * h), vz: 10 + 22 * h2, r: 0.6 + 1.5 * h * h2, life: 0.6 + 0.3 * h, g: 60, a: 0.95, cold: 1 })); snd(() => { play('scrape', { gain: 0.8, rate: 1.1, pan: 0.4 }); play('silk', { gain: 0.8, rate: 0.7, lp: 1800 }); }); }
  else if (k === 'deep') { burst(R, a, b, 30, 0.9); snd(() => play('silk', { gain: 0.9, rate: 0.6, lp: 1500, pan: -0.4 })); }
  else if (k === 'leap') { burst(R, R.x, LIP, 46, 1.1); bits(R, 10, (h, h2) => puff(R.x + (h - 0.5) * 12, LIP + 2, 2, { skis: 1, vy: 60 * h2, vz: 12 + 10 * h2, r: 3, grow: 12, life: 1.1, a: 0.45 })); snd(() => { play('silk', { gain: 1.4, rate: 0.5, lp: 1800 }); play('mist', { gain: 0.9, delay: 0.1, rate: 1.15 }); bell(4, { vel: 0.5 }); bell(7, { vel: 0.46, after: 0.14 }); bell(9, { vel: 0.44, after: 0.3 }); }); }
  else if (k === 'land') { burst(R, b, c, a ? 54 : 36, a ? 1.25 : 0.9); bits(R, 12, (h, h2) => puff(b + (h - 0.5) * 16, c + 2 * h2, 1.5, { skis: 1, vx: (h - 0.5) * 50, vy: S.speed * 0.4, vz: 8, r: 2.4, grow: 10, life: 0.9, a: 0.4 })); R.true = a ? R.t : R.true; snd(() => { play('trunk1', { gain: a ? 0.6 : 0.9, rate: 0.5, lp: 600 }); play('silk', { gain: 0.9, rate: a ? 0.8 : 0.55, lp: 1700 }); if (a) { bell(7, { vel: 0.6 }); bell(11, { vel: 0.5, after: 0.1 }); } }); }
  else if (k === 'low') { bits(R, 30, (h, h2) => puff(a + 26 * (h - 0.7), b + 10 + 22 * h2, 2, { vx: (h - 0.7) * 50, vy: 40 * h2, vz: 6 * h, r: 3, grow: 11, life: 1, a: 0.3 })); snd(() => { play('snowfall', { gain: 0.9, rate: 0.8 }); play('mist', { gain: 1, rate: 0.8 }); }); }
  else if (k === 'ring') snd(() => { bell(2 + 3 * a, { vel: 0.5 }); bell(4 + 3 * a, { vel: 0.42, after: 0.09 }); if (a === 3) bell(14, { vel: 0.42, after: 0.2 }); });
  else if (k === 'crack') snd(() => play('snowfall', { gain: 0.34, rate: 1.5, pan: 0.4 }));
  else if (k === 'off' && a > 0) {
    R.bites.push([c, R.t]); bits(R, 26, (h, h2) => lump(c + (h - 0.5) * 9, hash(37 * h), h2, 8 * h2)); bits(R, 8, (h, h2) => puff(b + 3 + 6 * h, c + 10 + 8 * h2, 0, { at: 0, vy: 14, vz: 3, r: 2, grow: 7, life: 1.1, a: 0.32, cold: 1, wind: 0.2 }));
    snd(() => { play('snowfall', { gain: 1, rate: 1.1, pan: 0.4 }); play('trunk1', { gain: 0.6, rate: 0.6, lp: 700, pan: 0.3 }); });
  } else if (k === 'off') { bits(R, 30, (h, h2) => ({ x: b, y: c + (h - 0.5) * 5, z: 0.4, vx: a * (16 + 34 * h2), vy: S.speed * 0.5 * h, vz: 5 + 12 * h2, r: 0.7 + 1.5 * h * h2, life: 0.7, g: 40, a: 0.95 })); snd(() => { play('snowfall', { gain: 0.8, rate: 1.1, pan: -0.4 }); play('trunk1', { gain: 0.5, rate: 0.7, lp: 900 }); }); }
  void up;
}

const BAND = [LIP + 17, LAND - 2], REACH = 34, CLOUD = -13;
function drawRiver(g, S, R, A, top, bottom, sx, sy, u) {
  const y0 = Math.max(Math.floor(top) - 12, BAND[0] - REACH), y1 = Math.min(Math.ceil(bottom) + 12, BAND[1] + REACH), it = y1 > y0 + 2 && river(A.s.cloud); if (!it) return;
  keepUp(R.now); const box = [-20, y0, 140, y1 - y0]; it.draw(box, Math.min(5.5, u * Math.abs(g.getTransform().a) * 0.62), 40 + R.d, BAND, [R.x, R.y, ss(R.open), 0]);
  g.save(); allAt(g, CLOUD, sx, sy); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(it.canvas, ...it.from, sx(box[0]), sy(box[1]), box[2] * u, box[3] * u); g.restore();
}
export function castAt(S, x, y) {
  const W = S.world;
  if (W.leap && !W.land) { const z = W.up - cloudAt(y); return [x + 1.05 * z, y - cloudAt(y) + 0.12 * z, clamp((y - LIP - 8) / 22, 0, 1) * clamp((LAND + 4 - y) / 14, 0, 1), 1]; }
  if (y > ON - 24 && y < OFF + 24 && !W.low) return [x + 38, y + 10, ss((y - ON + 24) / 40) * ss((OFF + 24 - y) / 40) * (S.down > 0 ? 0 : 1), 1.25];
  return null;
}
const CAST = [34, 34], BANK = -42;
function drawCast(g, S, R, sx, sy, u) {
  const at = castAt(S, R.x, R.y), rig = lastRig(); if (!at || at[2] < 0.02 || typeof document === 'undefined') return; const [x, y, a, big] = at, s = 17 * big;
  g.save(); allAt(g, big > 1 ? BANK : cloudAt(R.y), sx, sy); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  R.rim.forEach((k, i) => { if (k < 0.02) return; g.globalAlpha = a * k * [0.66, 0.42, 0.32][i]; const r = s * [1, 1.06, 1.12][i] * (0.86 + 0.14 * k); dab(g, rings(i), sx(x), sy(y - 5 * big), r * u, r * u); });
  if (rig) {
    const q = 5, c = SOFT.hers || (SOFT.hers = canvas(CAST[0] * q, CAST[1] * q)), p = c.getContext('2d'), k = 1.5 * big * SKIER.size * (LIFE.look.size || 1), w = c.width, h = c.height;
    p.setTransform(1, 0, 0, 1, 0, 0); p.clearRect(0, 0, w, h); p.translate(w / 2, h * 0.72); p.fillStyle = 'rgb(70,72,168)'; p.beginPath(); rig.shadow(p, q * k, 0.34, -0.62, 0); p.fill();
    g.globalAlpha = 0.74 * a; g.drawImage(c, 0, 0, w, h, sx(x) - CAST[0] / 2 * u, sy(y) - CAST[1] * 0.72 * u, CAST[0] * u, CAST[1] * u);
  }
  g.restore();
}
function drawSpindrift(g, R, top, bottom, sx, sy, u) {
  const a = soft('snow'), b = soft('cold'); if (!a) return;
  g.save(); for (let k = Math.floor((top - 20) / 5); k * 5 < bottom + 6; k++) {
    const h = hash(k), h2 = hash(k + 0.37), h3 = hash(k + 0.71), y0 = k * 5 + 15 * h2; if (h3 < 0.3 || y0 < 150 || (y0 > LIP - 2 && y0 < LAND + 8) || y0 > G.fin - 40) continue;
    const steep = roof(y0), narrow = y0 > ON && y0 < OFF ? 1.5 : 1, p = (R.d * (0.5 + 0.35 * h) + 7 * h2) % 1, far = 24 * p, x = crest(y0) + 8 * h3 - far, gust = 0.55 + 0.45 * Math.sin(R.d * 0.9 + y0 * 0.021 + 2 * h3);
    g.globalAlpha = clamp(0.42 * steep * narrow * gust * Math.sin(Math.PI * p) ** 0.8, 0, 0.7); const r = (0.5 + 0.8 * h3) + 2.6 * p; const [X, Y] = on(x, y0 + 3 * Math.sin(p * 5 + h * 6) - 1.5 * p); dab(g, p < 0.24 ? b : a, sx(X), sy(Y), r * 2.3 * u, r * u * 0.8);
  }
  g.restore();
}

function drawEdge(g, R, top, bottom, sx, sy, u) {
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  for (const [k, v] of R.cracks) {
    const y = k * CRACK; if (y < top - 4 || y > bottom + 4) continue; const h = hash(k), at = (q, i) => sx(crest(y + q) + BRINK - 0.7 - 1.7 * v * hash(k + i)), a = clamp(v * 1.6, 0, 1);
    g.strokeStyle = `rgba(16,20,74,${0.85 * a})`; g.lineWidth = (0.14 + 0.34 * v) * u; g.beginPath(); g.moveTo(at(0, 0), sy(y)); g.lineTo(at(1.2, 0.5), sy(y + 1.2)); g.lineTo(at(CRACK, 1), sy(y + CRACK)); g.stroke();
    if (hash(k + 0.4) < 0.55) { g.lineWidth = (0.1 + 0.2 * v) * u; g.beginPath(); g.moveTo(at(1.2, 0.5), sy(y + 1.2)); g.lineTo(sx(crest(y) + BRINK + 0.9), sy(y + 1.2 + 1.6 * (h - 0.5))); g.stroke(); }
  }
  for (const [y, t] of R.bites) {
    if (y < top - 8 || y > bottom + 8) continue; const q = ss((R.t - t) / 0.12), x = crest(y) + BRINK + 1, n = 11, edge = (k, w) => { g.beginPath(); for (let i = 0; i <= n; i++) { const e = i / n, dy = (e - 0.5) * (9 + w), dx = -(3.3 * q + w) * Math.sin(Math.PI * e) ** 0.6 * (0.75 + 0.45 * hash(i + y)); g[i ? 'lineTo' : 'moveTo'](sx(x + dx), sy(y + dy)); } g.closePath(); g.fillStyle = k; g.fill(); };
    edge('rgba(206,216,255,.8)', 0.5); edge('rgb(15,17,54)', 0);
  }
  g.restore();
}

function drawHaze(g, top, bottom, sx, sy, u) {
  for (const [x, d, rgb] of [[PICS.x0, 1, '236,190,214'], [PICS.x1, -1, '128,132,214']]) { const a = sx(x + 5 * d), b = sx(x - 5 * d), f = g.createLinearGradient(a, 0, b, 0); f.addColorStop(0, `rgba(${rgb},0)`); f.addColorStop(0.55, `rgba(${rgb},.72)`); f.addColorStop(1, `rgba(${rgb},.96)`); g.fillStyle = f; g.fillRect(Math.min(a, sx(x - 40 * d)), sy(top), Math.abs(sx(x - 40 * d) - a), sy(bottom) - sy(top)); }
}
function drawStones(g, top, bottom, sx, sy, u) {
  const J = soft('shade'); g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.55;
  for (const [x, y, r] of STONES) if (y > top - 8 && y < bottom + 8 && y > G.sunup && x < crest(y) && x > edges(y)[0] - r - 3 && !CAIRNS.includes(y)) { const q = r * u; const [X, Y] = on(x, y); dab(g, J, sx(X) + 1.1 * q, sy(Y) + 1.1 * q, 1.7 * q, 1.5 * q); dab(g, J, sx(X) + 0.5 * q, sy(Y) + 0.5 * q, 1.2 * q, 0.9 * q); }
  g.restore();
}

export function ground(g, S, o, top, bottom, sx, sy, u) {
  const R = runOf(S, o), A = openPictures(PICS), W = S.world;
  snowGlints(g, A, R.now, sx, sy, u, top, bottom);
  keep(() => drawStones(g, top, bottom, sx, sy, u), null, []);
  if (R.wolf && R.wolf.s > 0 && bottom > WOLF.from) keep(() => {
    g.save(); g.fillStyle = 'rgba(96,84,158,.6)'; const s1 = R.wolf.s, n0 = Math.max(0, Math.floor((s1 - 150) / WOLF.stride) - 1);
    for (let n = n0; n * WOLF.stride < s1; n++) { const h = headAt(n * WOLF.stride + 5), c = Math.cos(h), s = Math.sin(h); for (const [d, q] of WOLF.prints) { const e = n * WOLF.stride + d; if (e > s1 + 0.5) continue; const [x, y] = wayAt(e); if (y < top || y > bottom) continue; g.beginPath(); g.ellipse(sx(x + q * c), sy(y - q * s), 0.30 * u, 0.40 * u, -h, 0, 7); g.fill(); } }
    const [x, y] = wayAt(s1); g.globalAlpha = 0.5; dab(g, soft('shade'), sx(x + 1.2), sy(y + 1), 3.4 * u, 1.9 * u); g.restore();
  }, null, []);
  if (R.cracks.size && bottom > ON && top < OFF) keep(() => drawEdge(g, R, top, bottom, sx, sy, u), null, []);
  keep(() => drawSpindrift(g, R, top, bottom, sx, sy, u), null, []);
  if (sx(PICS.x0) > 0) keep(() => drawHaze(g, top, bottom, sx, sy, u), null, []);
  if (bottom > G.fin) keep(() => { const [x, y] = on(...G.door); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.34 + 0.05 * Math.sin(R.now * 7) + 0.03 * Math.sin(R.now * 17); dab(g, soft('glow'), sx(x), sy(y), 9 * u, 7 * u); g.restore(); }, null, []);
  if (bottom > BAND[0] - REACH && top < BAND[1] + REACH && R.open < 0.02) keep(() => drawRiver(g, S, R, A, top, bottom, sx, sy, u), null, []);
  if (bottom > LIP && top < OFF + 60 && !W.low) keep(() => drawCast(g, S, R, sx, sy, u), null, []);
}

export function scuffs(g, S, sx, sy, u, top, bottom) {
  const L = S.scrapes; let i = 0; g.save(); g.lineCap = 'butt'; g.lineJoin = 'round';
  while (i < L.length) {
    let j = i + 1; while (j < L.length && Math.hypot(L[j].x - L[j - 1].x, L[j].y - L[j - 1].y) < 2.2) j++;
    const run = L.slice(i, j), n = run.length; i = j; if (n < 3 || run[n - 1].y < top - 4 || run[0].y > bottom + 4) continue;
    const half = m => (0.25 + 0.95 * run[m].k) * ss(m / 4) * ss((n - 1 - m) / 4), side = (e, m) => [sx(run[m].x + e * half(m)), sy(run[m].y)];
    g.fillStyle = 'rgba(214,228,255,.36)'; g.beginPath(); for (let m = 0; m < n; m++) g.lineTo(...side(-1, m)); for (let m = n - 1; m >= 0; m--) g.lineTo(...side(1, m)); g.fill();
    g.strokeStyle = 'rgba(236,243,255,.6)'; g.lineWidth = 0.13 * u; for (const e of [-0.8, 0.8]) { g.beginPath(); for (let m = 0; m < n; m++) g.lineTo(...side(e, m)); g.stroke(); }
  }
  g.restore(); return true;
}

export function things(S, o, u, sx, sy, top, bottom) {
  const R = runOf(S, o), T = [], s = openPictures(PICS).s.wolf, w = R.wolf;
  if (w && s && w.s < WAY.end) { const [, y] = wayAt(w.s); if (y > top - 8 && y < bottom + 8) T.push({ y, real: g => keep(() => drawWolf(g, R, s, sx, sy, u), null, []) }); }
  return T;
}
export const unseen = (S, q) => !!q.low && !S.world.low;

export function air(g, S, o, u, sx, sy, top, bottom, behind = false) {
  const R = runOf(S, o), W = S.world;
  keep(() => {
    const a = soft('snow'), b = soft('cold'); if (!a) return; g.save(); g.imageSmoothingEnabled = true;
    for (const q of R.bits) { if (!!q.skis !== behind) continue; const [x, y, z, p] = placeOf(q, R.d); if (p < 0 || p >= 1 || y < top - 20 || y > bottom + 30) continue; const [X, Y, K] = on(x, y, z), r = K * (q.mist ? q.r + q.grow * p : q.r * (1.1 - (q.sinks ? 0.8 : 0.4) * p)); g.globalAlpha = clamp(q.a * (q.mist ? Math.min(1, p * 8) * (1 - p) ** 1.4 : Math.min(1, 0.35 + p * 9) * (1 - p * p)), 0, 1); dab(g, q.cold ? b : a, sx(X), sy(Y), r * 1.35 * u); }
    g.restore();
  }, null, []);
  if (behind) return;
  if (bottom > BAND[0] - REACH && top < BAND[1] + REACH && R.open >= 0.02) keep(() => drawRiver(g, S, R, openPictures(PICS), top, bottom, sx, sy, u), null, []);
  keep(() => {
    const e = R.t - R.sun; if (R.sun > 0 && e < 2.6) { g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.5 * ss(e / 0.5) * (1 - ss((e - 0.7) / 1.9)); dab(g, soft('day'), sx(-6), sy(lerp(top, bottom, 0.42)), 92 * u, 120 * u); g.restore(); }
    if (W.leap && !W.land && S.air > 0) { const p = S.flight ? 1 - S.air / S.flight.air : 0, q = Math.sin(Math.PI * clamp(p, 0, 1)), a = soft('snow'); g.save(); for (let j = 0; j < 9; j++) { const h = hash(j * 3.7), c = (R.d * (0.9 + 0.5 * h) + h * 5) % 1; g.globalAlpha = 0.24 * q * Math.sin(Math.PI * c); dab(g, a, sx(104 - 120 * c), sy(R.y - 40 + 110 * hash(j * 1.9) - 50 * c), (13 + 8 * h) * u, (3 + 2 * h) * u); } g.restore(); }
  }, null, []);
}

export const RISE = { cols: 4, lo: -64, hi: 24, eye: 420, down: 60, deep: 1.7 };
const FLOOR = [[LIP, 0], [LIP + 24, -18], [LIP + 56, -24], [LIP + 108, -24], [LIP + 142, -16], [LIP + 162, -14], [LIP + 180, -5], [LAND + 16, 0]];
const floorAt = y => { let i = 1; while (i < FLOOR.length - 1 && FLOOR[i][0] < y) i++; const [y0, a] = FLOOR[i - 1], [y1, b] = FLOOR[i]; return lerp(a, b, ss((y - y0) / (y1 - y0))); };
export const rise = (S, o) => ({ nought: S.world.low ? floorAt(o.y) : meanAt(o.y) });
export function below(g, S, o, y, sx, sy, draw) { g.save(); allAt(g, y > LIP && y < LAND ? floorAt(y) : 0, sx, sy); draw(); g.restore(); }
export const up = S => S.world.up, height = S => S.world.eye, under = () => -0.03;
const VIEWS = [[0, 1, 0.25], [1780, 1, 0.25], [1900, 0.88, 0.33], [1990, 0.84, 0.36], [2060, 0.85, 0.35], [2190, 1, 0.25], [9999, 1, 0.25]];
export function camera(S, o) {
  if (o.calm) return { z: 1, at: 0 }; let i = 0; while (i < VIEWS.length - 2 && o.y > VIEWS[i + 1][0]) i++;
  const a = VIEWS[i], b = VIEWS[i + 1], q = ss((o.y - a[0]) / (b[0] - a[0])); return { z: lerp(a[1], b[1], q), at: lerp(a[2], b[2], q) - 0.25 };
}
export const shadow = S => { const at = S.y > ON - 24 && S.y < OFF + 24 ? castAt(S, S.x, S.y) : null; return at && at[2] > 0.02 ? `rgba(112,82,168,${(0.5 * (1 - at[2])).toFixed(3)})` : shade(S); };
const lee = (x, y) => HILLS.some(([at, , , down, a, b]) => { const d = x - crest(y), t = y - at - (d < 0 ? a : b) * (d / 30) ** 2; return t > -1 && t < down * (d < 0 ? 1 : 1.6); });
const TONE = new WeakMap(), shade = S => {
  if (S.world.low) return 'rgba(120,84,150,.3)';
  const want = iceAt(S.x, S.y) || S.y < G.sunup || lee(S.x, S.y) ? 0 : 1, was = TONE.get(S), dt = was ? S.time - was.t : -1, v = dt < 0 || dt > 0.3 ? want : was.v + clamp(want - was.v, -dt / 0.16, dt / 0.16), m = (a, b) => Math.round(lerp(a, b, v));
  TONE.set(S, { t: S.time, v }); return `rgba(${m(24, 112)},${m(34, 82)},${m(120, 168)},${lerp(0.32, 0.5, v).toFixed(3)})`;
};
export const falls = () => SUN;
export const wisp = () => ['62,66,160', 1.5];
const over = S => { const f = S.fall; return S.down > 0 && f && f.what === 'ridge' ? { e: S.time - f.at, all: S.time - f.at + S.down } : null; };
const GONE = [0.46, 0.72];
export const sunk = S => { const q = over(S); return q && q.e > GONE[0] && q.e < GONE[1] * q.all ? { hide: true } : null; };
export function dress(g, u, S) {
  const q = over(S); if (!q) return; const up = GONE[1] * q.all, a = clamp(q.e / GONE[0], 0, 1), b = ss((q.e - up) / (q.all - up));
  const [x, y, k, seen] = q.e < up ? [3.4 * a, 1.5 * a + 13 * a * a, 1 - 0.45 * a * a, 1 - ss((a - 0.55) / 0.45)] : [2.6 * (1 - b), 4.5 * (1 - b), 0.84 + 0.16 * b, ss(b * 2.2)];
  g.translate(x * u, y * u); g.scale(k, k); g.globalAlpha *= seen;
}
export function stance(S) {
  const W = S.world; if (S.down > 0) return null; const ln = clamp((S.vx || 0) / 62, -0.95, 0.95), hump = (x, c, w) => Math.max(0, 1 - ((x - c) / w) ** 2);
  if (S.air > 0 && W.leap && !W.land) { const q = S.flight ? clamp(1 - S.air / S.flight.air, 0, 1) : 0; return { lift: 0.9 * Math.sin(Math.PI * q), ln: ln * 0.7, trick: { ext: Math.max(0.8 * hump(q, 0, 0.18), 0.8 * hump(q, 0.97, 0.16)), tuck: 0.12, arms: 0, spread: ss(q / 0.12) * (1 - ss((q - 0.86) / 0.12)) } }; }
  if (W.land && S.time - W.land < 0.4) return { lift: 0, ln, cast: 1, trick: { absorb: 0.8 * (1 - ss((S.time - W.land) / 0.4)) } };
  if (S.y > ON - 6 && S.y < OFF && !W.shelf && !W.low) { const d = (S.x - crest(S.y)) / RIDGE.wide, k = ss((S.y - ON + 6) / 16) * ss((OFF - S.y) / 16); return { lift: 0, ln: lerp(ln, ln + 0.34 * d + (0.10 + 0.2 * W.edge) * Math.sin(S.time * (W.edge > 0.1 ? 13 : 7)), k), cast: 1, trick: { absorb: 0.18 * k, arms: 0, spread: k * (0.55 + 0.35 * Math.min(1, Math.abs(d))) } }; }
  return null;
}
