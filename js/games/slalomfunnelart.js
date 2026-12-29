import { draws } from './slalomluck.js';
import { keep } from './slalompalette.js';
import { snowGlints } from './slalomglints.js';
import { play, loopAt } from '../core/sfx.js';
import { openPictures } from './slalompictures.js';
import { bell } from './slalomsong.js';
import { PICS, LAY as G } from './slalomfunnellay.js';
import { PUSH, ROCK, footL, footR, midAt, heapAt, narrow, rockAt } from './slalomfunnel.js';
import { RAMS, flockFor, ramPose } from './slalomrams.js';
import { seenAt, standUp } from './slalomrise.js';
import { realBoulder, pace, ROOM, STONE } from './slalomboulder.js';

export const RISE = { cols: 4, lo: -4, hi: 80, eye: 380, down: 90 };
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const snd = f => { try { f(); } catch {  } };
const drawSpr = (g, s, u) => s && g.drawImage(s.im, s.x * u, s.y * u, s.w * u, s.h * u);
export const LOOK6 = { near: 1, shake: 1 };

const LT = G.lit;
export function litAt(x, y) {
  if (!LT) return 1; const a = clamp((x - 0) / LT.dx, 0, LT.rows[0].length - 1.001), b = (y - LT.y0) / LT.st; if (b < 0 || b >= LT.rows.length - 1) return 1;
  const i = Math.floor(a), j = Math.floor(b), q = (m, n) => +LT.rows[n][m] / 9; return lerp(lerp(q(i, j), q(i + 1, j), a - i), lerp(q(i, j + 1), q(i + 1, j + 1), a - i), b - j);
}
const PAIRS = [...G.one, ...G.two];
export const RUBBLE = { pil: [7, 12, 9], arch: [-25, null, null, 20], frail: [1, 2] };
const FALLS = [1.22, 0.62];

const SOFT = {}, TINT = { snow: [[255, 253, 252], [206, 194, 228]], blue: [[206, 198, 234], [138, 124, 192]], dust: [[232, 142, 96], [150, 66, 44]] };
function soft(name) {
  if (SOFT[name] || typeof document === 'undefined') return SOFT[name];
  return (SOFT[name] = [0, 1, 2, 3].map(v => {
    const c = document.createElement('canvas'), q = c.getContext('2d'), H = (i, k) => hash(v * 31.7 + i * 5.3 + k * 17.9); c.width = c.height = 96;
    keep(() => TINT[name].slice().reverse().forEach(([r, g, b], lit) => { for (let i = 0; i < 15; i++) {
      const a = 6.283 * H(i, 1), d = 25 * Math.sqrt(H(i, 2)), s = 20 - 0.42 * d + 5 * H(i, 3) - (lit ? 4 : 0), x = 48 + Math.cos(a) * d - (lit ? 5 : -2), y = 48 + Math.sin(a) * d * 0.9 - (lit ? 5 : -3), G_ = q.createRadialGradient(x, y, 0, x, y, s);
      G_.addColorStop(0, `rgba(${r},${g},${b},${lit ? 0.42 : 0.4})`); G_.addColorStop(0.55, `rgba(${r},${g},${b},${lit ? 0.2 : 0.22})`); G_.addColorStop(1, `rgba(${r},${g},${b},0)`); q.fillStyle = G_; q.fillRect(0, 0, 96, 96);
    } }), null, []);
    return c;
  }));
}
const CHIP = [...Array(7)].map((_, i) => { const n = 5 + (i % 3), P = [...Array(n)].map((_, j) => { const a = (j / n) * 6.283 + 0.5 * hash(i * 7 + j), r = 0.65 + 0.5 * hash(i * 3 + j * 5); return [Math.cos(a) * r, Math.sin(a) * r * 0.86]; }); return { P, c: [0.25 * (hash(i) - 0.5), 0.2 * (hash(i + 9) - 0.5)] }; });
const FACE = ['#e58a56', '#c85a36', '#8f3524', '#6a2520'], FACE2 = ['#b2583c', '#93402f', '#6b2a26', '#4e1d22'];
function chip(g, k, r, a, lit) { const { P, c } = CHIP[k % 7], F = lit ? FACE : FACE2, n = P.length, ca = Math.cos(a), sa = Math.sin(a), q = ([x, y]) => [(x * ca - y * sa) * r, (x * sa + y * ca) * r], [cx, cy] = q(c); for (let j = 0; j < n; j++) { const A = q(P[j]), B = q(P[(j + 1) % n]), mx = A[0] + B[0], my = A[1] + B[1], l = (-mx * 0.75 - my * 0.66) / (2 * r); g.fillStyle = F[l > 0.45 ? 0 : l > 0 ? 1 : l > -0.5 ? 2 : 3]; g.beginPath(); g.moveTo(cx, cy); g.lineTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.fill(); } }

const RUNS = new WeakMap();
let warm = false;
function runOf(S, o) {
  const t = (S.time || 0) + (o.stop ? o.stop.t : 0); let R = RUNS.get(S);
  if (!R || t < R.t - 0.05) RUNS.set(S, R = { t, dt: 0, n: 0, seen: S.world.ev.length, bits: [], shown: -1, track: [], jolt: 0, close: 0 });
  if (t !== R.t) { R.dt = Math.min(0.05, Math.max(0, t - R.t)); R.t = t; R.n++; }
  R.back = o.back || 0; R.d = t - R.back;
  R.x = o.x + (o.stop ? o.stop.dx || 0 : 0); R.y = o.y + (o.stop ? o.stop.dy || 0 : 0); if (!warm && typeof document !== 'undefined') { warm = true; realBoulder()?.draw([1, 0, 0, 0], [1, 1, 1, 0], 64, 0); }
  R.now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0; return o.live === false ? R : see(S, R);
}
const puffs = (R, n, f) => { for (let j = 0; j < n; j++) R.bits.push({ at: R.t, ...f(Math.random(), Math.random(), j) }); };
function bitAt(b, t) {
  const e = t - b.at, dr = b.drag ?? 1.6, q = (1 - Math.exp(-dr * e)) / dr, gr = b.g ?? 16; let z = b.z + b.vz * e - 0.5 * gr * e * e, x = b.x + b.vx * q, y = b.y + b.vy * q;
  if (b.kind === 'chip' && z < 0) { const t0 = (b.vz + Math.sqrt(b.vz * b.vz + 2 * gr * b.z)) / gr, q0 = (1 - Math.exp(-dr * t0)) / dr, s = 1 - Math.exp(-5 * (e - t0)); x = b.x + b.vx * (q0 + 0.12 * s); y = b.y + b.vy * (q0 + 0.12 * s); z = Math.max(0, 1.4 * Math.sin(Math.min(Math.PI, (e - t0) * 9)) * (b.vz > 12 ? 1 : 0)); b.rest = Math.min(b.rest ?? 99, t0 + 0.35); }
  b.low ??= b.kind === 'chip' && b.y > G.wake[0] && b.x > footL(b.y) && b.x < footR(b.y); if (b.low && y < G.lip) { const q = 0.6 + 7 * hash(b.at * 31 + b.vx) ** 2; x = clamp(x, footL(y) + q, footR(y) - q); }
  return [x, y, Math.max(0, z), e / b.life];
}
function burst(R, x, y, vx, vy, k) {
  puffs(R, Math.round(26 * k), (h, h2, j) => ({ kind: 'chip', x: x + (h - 0.5) * 7, y: y + 1 + 2 * h2, z: 2 + 20 * h * h2, vx: vx * 0.5 + (h - 0.5) * 74, vy: vy * (0.35 + 0.6 * h2), vz: 8 + 26 * h2, r: 0.35 + 1.25 * h2 * h2 + 0.3 * h, g: 62, drag: 1.1, life: 60, s: j, spin: (h - 0.5) * 16 }));
  puffs(R, Math.round(20 * k), (h, h2) => ({ kind: 'dust', x: x + (h - 0.5) * 9, y: y + 2 * h2, z: 2 + 18 * h, vx: vx * 0.3 + (h2 - 0.5) * 46, vy: vy * 0.35 * h + 8 * (h2 - 0.4), vz: 5 + 12 * h2, r: 2.4 + 3.6 * h2, g: 9, drag: 2.4, life: 0.9 + 1.1 * h }));
  puffs(R, Math.round(18 * k), (h, h2) => ({ kind: 'snow', x: x + (h - 0.5) * 8, y: y + 2, z: 4 + 22 * h2, vx: (h - 0.5) * 50, vy: vy * 0.4 * h, vz: 10 * h2, r: 1.2 + 2.4 * h, g: 24, drag: 1.8, life: 0.7 + 0.7 * h2 }));
}
function see(S, R) {
  if (R.shown === R.n) return R; R.shown = R.n;
  const W = S.world, E = W.ev, t = R.t, b = W.b; if (R.seen > E.length) R.seen = 0;
  for (; R.seen < E.length; R.seen++) {
    const [at, k, a, c, d, e] = E[R.seen]; if (t - at > 1.5) continue;
    if (k === 'wake') snd(() => { play('scrape', { gain: 0.8, rate: 0.5, lp: 1500 }); play('rock1', { gain: 0.6, rate: 0.6, delay: 0.25 }); play('rock2', { gain: 0.7, rate: 0.5, delay: 0.62 }); });
    else if (k === 'loose') { burst(R, G.perch[0], G.perch[1], -8, 20, 0.5); snd(() => { play('stonebreak', { gain: 0.8, rate: 0.8 }); play('scrape', { gain: 1, rate: 0.4, lp: 1100 }); }); }
    else if (k === 'land') { R.jolt = 1; ring(R, a, c, 1, 0.8 * ROCK.r); snd(() => { play('thud3', { gain: 1.5, rate: 0.5 }); play('rock2', { gain: 1, rate: 0.5 }); play('snowfall', { gain: 1.1, rate: 0.8, delay: 0.05 }); }); }
    else if (k === 'smash') { const [x, y] = G.pil[a]; R.jolt = Math.max(R.jolt, c ? 0.9 : 0.6); burst(R, x, y, b.vx + (x - d) * 1.5, 46, c ? 1 : 0.8); snd(() => { play('stonebreak', { gain: 1.25, rate: 0.86 + 0.1 * hash(a) }); play('thud2', { gain: 1.1, rate: 0.6 }); play('tumble', { gain: 0.9, rate: 0.7, delay: 0.1, lp: 3000 }); play('rock1', { gain: 0.8, rate: 0.7, delay: 0.3 }); play('rock2', { gain: 0.7, rate: 0.62, delay: 0.52 }); }); if (S.world.past === 0) bell(3 + a, { vel: 0.7, after: 0.05 }); }
    else if (k === 'pole') snd(() => play('thwack', { gain: 0.8, rate: 0.8 }));
    else if (k === 'clip') {
      const [x, y, r, tall] = G.pil[a], sd = Math.sign(c - x) || 1; R.jolt = Math.max(R.jolt, 0.45); (R.shook || (R.shook = {}))[a] = t;
      puffs(R, 16, (h, h2, j) => dustOff(R, x + sd * r, y - 3, sd, h, h2, j)); puffs(R, 4, (h, h2, j) => ({ kind: 'chip', x: x + sd * r, y: y + 2 * h, z: 5 + 7 * h2, vx: sd * (6 + 26 * h), vy: 30 * h2, vz: 9 * h, r: 0.4 + 0.8 * h2, g: 62, drag: 1.6, life: 60, s: j, spin: 9 }));
      puffs(R, 16, (h, h2) => ({ kind: 'snow', x: x + (h - 0.5) * 8, y: y + 1, z: tall - 4 + 4 * h2, vx: (h - 0.5) * 16, vy: 8 * h2, vz: 2 * h, r: 1.2 + 1.9 * h, g: 40, drag: 0.8, life: 0.9 + 0.5 * h2 }));
      snd(() => { play(hash(a) < 0.5 ? 'rock1' : 'rock2', { gain: 1, rate: 0.56 }); play('thud1', { gain: 0.9, rate: 0.6 }); play('snowfall', { gain: 0.6, rate: 1, delay: 0.12 }); });
    }
    else if (k === 'wave') { R.wave = t; snd(() => { play('snowfall', { gain: 1, rate: 1.1, delay: 0.1 }); play('silk', { gain: 1.1, rate: 0.8, lp: 2200, delay: 0.12 }); }); }
    else if (k === 'miss') snd(() => { play('mist', { gain: 0.7, rate: 0.6, lp: 900 }); if (d) play('scrape', { gain: 0.6 + 0.4 * d, rate: 0.36, lp: 800, delay: 0.1 }); });
    else if (k === 'arch') { R.jolt = 1.2; const [x, y] = G.arch; for (const q of [-12, -4, 5, 13]) burst(R, x + q, y, (q + x - a) * 2, 48, 0.42); snd(() => { play('stonebreak', { gain: 1.4, rate: 0.66 }); play('stonebreak', { gain: 0.9, rate: 0.95, delay: 0.12 }); play('thud3', { gain: 1.3, rate: 0.5 }); play('tumble', { gain: 1.1, rate: 0.55, delay: 0.12, lp: 2600 }); play('snowfall', { gain: 1, rate: 0.7, delay: 0.2 }); }); }
    else if (k === 'clack') { R.jolt = Math.max(R.jolt, 0.35); puffs(R, 16, (h, h2, j) => dustOff(R, c + a * 9, d, -a, h, h2, j)); puffs(R, 6, (h, h2, j) => ({ kind: 'chip', x: c + a * 9.5, y: d + 2 * h, z: 7 + 8 * h2, vx: -a * 34 * h, vy: 34 * h2, vz: 8 * h, r: 0.35 + 0.7 * h2, g: 62, drag: 1.1, life: 60, s: j, spin: 9 })); snd(() => { play(Math.random() < 0.5 ? 'rock1' : 'rock2', { gain: 0.8, rate: 0.52 + 0.1 * Math.random() }); play('thud1', { gain: 0.7, rate: 0.6 }); }); }
    else if (k === 'jam') {
      R.jolt = 1.7; R.jam = t; burst(R, b.x, G.jam + 6, 0, 40, 1); ring(R, b.x, G.jam + 6, 0.8, 0.8 * ROCK.r);
      snd(() => { play('thud3', { gain: 1.8, rate: 0.42 }); play('stonebreak', { gain: 1.3, rate: 0.55 }); play('rock2', { gain: 1.2, rate: 0.42, delay: 0.03 }); play('scrape', { gain: 1.2, rate: 0.42, lp: 1300, delay: 0.05 }); play('snowfall', { gain: 1.4, rate: 0.62, delay: 0.25 }); play('snowfall', { gain: 1.1, rate: 0.8, delay: 0.9 }); });
    }
    else if (k === 'caught') { R.jolt = 1.3; puffs(R, 70, (h, h2) => ({ kind: 'snow', x: c + (h - 0.5) * 22, y: d + (h2 - 0.6) * 8, z: 1 + 8 * h2, vx: (h - 0.5) * 80, vy: 30 + 50 * h2, vz: 12 + 22 * h2, r: 1.8 + 3.6 * h, g: 36, drag: 1.8, life: 0.8 + 0.8 * h })); snd(() => { play('snowfall', { gain: 1.5, rate: 0.9 }); play('slide', { gain: 1.2, rate: 0.8 }); play('mist', { gain: 1, rate: 0.6 }); }); }
    else if (k === 'push') { puffs(R, 24, (h, h2) => ({ kind: 'snow', x: R.x + (h - 0.5) * 12, y: R.y - 3, z: 1 + 3 * h2, vx: (h - 0.5) * 60, vy: 40 + 30 * h2, vz: 14 * h2, r: 1.2 + 2 * h, g: 34, life: 0.5 + 0.5 * h })); snd(() => play('slide', { gain: 0.9, rate: 1 })); }
    else if (k === 'by') snd(() => { play('silk', { gain: 1.2, rate: 0.5, lp: 1100 }); play('mist', { gain: 1, rate: 0.5 }); });
    else if (k === 'rub' && E[R.seen][6]) { puffs(R, 26, (h, h2, j) => ({ kind: 'snow', x: c + a * (1 + 5 * h2), y: d + 5 * h - 4, z: 2 + 9 * h2, vx: -a * 26 * h, vy: 16 + 40 * h2, vz: 9 * h, r: 0.7 + 1.7 * h * h2 + 0.4 * h, g: 26, drag: 1.6, life: 0.45 + 0.6 * h })); snd(() => { play('snowfall', { gain: 1.1, rate: 1.1 }); play('scrape', { gain: 0.35, rate: 1.5 }); }); }
    else if (k === 'rub') { puffs(R, 14, (h, h2, j) => ({ kind: j % 3 ? 'dust' : 'chip', x: c + a * 1.5, y: d - 3 * h, z: 2 + 5 * h2, vx: -a * 30 * h, vy: 20 + 40 * h2, vz: 10 * h, r: j % 3 ? 0.8 + 1.4 * h : 0.25 + 0.4 * h2, g: j % 3 ? 14 : 60, life: j % 3 ? 0.4 + 0.5 * h : 40, s: j, spin: 8 })); snd(() => play('scrape', { gain: 0.9, rate: 0.95 })); }
    else if (k === 'knock') snd(() => { play('rock2', { gain: 1, rate: 0.8 }); play('snowfall', { gain: 0.8, delay: 0.15 }); });
    else if (k === 'sun') { R.sun = t; snd(() => { play('silk', { gain: 1.3, rate: 0.62, lp: 2400 }); play('mist', { gain: 0.8, rate: 1.25, delay: 0.1 }); }); bell(9, { vel: 0.7 }); }
    else if (k === 'over') { R.over = t; puffs(R, 34, (h, h2) => ({ kind: 'snow', x: R.x + (h - 0.5) * 12, y: R.y - W.up + 1, z: 0, vx: (h - 0.5) * 60, vy: 30 + 50 * h2, vz: 12 * h2, r: 0.9 + 1.8 * h, g: 26, life: 0.7 + 0.7 * h })); snd(() => { play('silk', { gain: 1.4, rate: 0.55, lp: 1800 }); play('jump', { gain: 1 }); }); bell(7, { vel: 0.7 }); }
    else if (k === 'thump') { ring(R, a, c, d ? 1 : 0.55); snd(() => { play('land', { gain: d ? 1.4 : 1 }); play('snowfall', { gain: d ? 1 : 0.6, rate: 0.9 }); }); }
  }
  const rolling = b.land && !W.jam, D = S.y - b.y, near = rolling ? clamp(1 - (Math.abs(D) - 12) / 74, 0, 1) : 0; R.close += (near - R.close) * Math.min(1, R.dt * 6);
  if (rolling && R.dt > 0) { const T = R.track, l = T[T.length - 1]; if (!l || b.y - l[1] > 2.2) T.push([b.x, b.y, hash(b.y)]); }
  if (rolling && R.dt > 0 && Math.abs(D) < 130) {
    const v = b.v / 62;
    if (W.arch || Math.abs(b.y - G.arch[1] + 14) > 17) puffs(R, Math.round((2 + 3 * Math.random()) * v), (h, h2) => ({ kind: 'snow', x: b.x + (h - 0.5) * 16, y: b.y + 5 + 3 * h2, z: 0.5, vx: (h - 0.5) * 46 + b.vx, vy: b.v * (0.75 + 0.5 * h2), vz: 5 + 13 * h2, r: 0.9 + 2 * h, g: 34, drag: 1.5, life: 0.35 + 0.45 * h }));
    if (Math.random() < 0.3) puffs(R, 1, (h, h2) => ({ kind: 'chip', x: b.x + (h - 0.5) * 12, y: b.y + 2, z: 1, vx: (h - 0.5) * 30, vy: b.v * 0.6, vz: 8 + 14 * h2, r: 0.25 + 0.4 * h, g: 62, life: 14, s: Math.floor(h * 90), spin: 9 }));
  }
  if (R.wave != null && R.dt > 0 && t - R.wave < PUSH.secs && !(S.down > 0)) { const q = 1 - (t - R.wave) / PUSH.secs, v = S.speed || 60; puffs(R, Math.round(1 + 4 * q), (h, h2, j) => { const sd = j % 2 ? 1 : -1; return { kind: 'snow', x: S.x + sd * (4.6 + 5 * h), y: S.y - 9 + 6 * h2, z: 0.3, vx: sd * (4 + 16 * h) + 0.7 * (S.vx || 0), vy: v * (0.82 + 0.26 * h2), vz: 2 + 8 * h2 * q, r: 0.6 + 1.2 * h2 * (0.4 + q), g: 30, drag: 0.7, life: 0.26 + 0.3 * h }; }); }
  R.jolt *= Math.exp(-R.dt * 3.4);
  if (R.bits.length > 640) { const i = R.bits.findIndex(q => q.kind !== 'chip'); R.bits.splice(Math.max(0, Math.min(i, 60)), R.bits.length - 640); }
  if (!S.ended || rolling) snd(() => loopAt('boulder', rolling ? 0.15 + 1.25 * R.close ** 1.5 : 0, 500 + 3600 * R.close, 0.12));
  return R;
}
const dustOff = (R, x, y, sd, h, h2, j) => { const w = 0.2 * hash(j * 3.7 + 1); return { at: R.t + w, kind: 'dust', x: x - sd * 1.2 * h2, y: y + 58 * w + 2 * h, z: 3 + 11 * hash(j * 5.1), vx: sd * (3 + 24 * h * h), vy: 10 + 24 * h2, vz: 7 * h, r: 0.8 + 1.7 * h * h2 + 0.5 * h2, g: 9, drag: 2.2, life: 0.5 + 0.7 * h }; };
const ring = (R, x, y, k, r = 3) => puffs(R, Math.round(44 * k), (h, h2, j) => { const h3 = hash(j * 7.3 + R.t), a = 6.283 * h, c = Math.cos(a), s = Math.sin(a), q = (8 + 62 * h2 * (0.35 + 0.65 * h3)) * (0.6 + 0.4 * k) * (0.75 + 0.35 * Math.sin(3 * a + R.t * 9)), d = r * (0.8 + 0.5 * h3); return { at: R.t + 0.09 * h3 * h3, kind: 'snow', x: x + c * d, y: y + s * d * 0.6, z: 0.5, vx: c * q, vy: s * q * 0.7 + 20, vz: 18 * h2, r: (0.9 + 3.2 * h2 * h3 + 0.6 * h) * (0.6 + 0.4 * k), g: 22, drag: 2.5, life: 0.55 + 0.8 * h3 }; });

const blot = (...a) => keep(blot_, null, a);
const DEEP = [122, 121, 197];
const blot_ = (g, x, y, rx, ry, a, turn = 0, edge = 0.72, rough = 0, roll = 0) => {
  g.save(); g.globalCompositeOperation = 'multiply'; g.translate(x, y); g.rotate(turn); g.scale(rx, ry);
  const q = g.createRadialGradient(0, 0, 0, 0, 0, 1), c = k => `rgb(${DEEP.map(v => Math.round(255 - (255 - v) * k)).join(',')})`; q.addColorStop(0, c(a)); q.addColorStop(edge, c(a)); q.addColorStop((1 + edge) / 2, c(a * 0.5)); q.addColorStop(1, c(0)); g.fillStyle = q; g.beginPath(); if (rough) for (let i = 0; i < 40; i++) { const t = i * 0.15708, k = 1 - rough * (0.5 + 0.3 * Math.sin(3 * t + 1.3 + roll) + 0.2 * Math.sin(7 * t - 1.7 * roll)); g.lineTo(k * Math.cos(t), k * Math.sin(t)); } else g.arc(0, 0, 1, 0, 7); g.fill(); g.restore();
};
export function ground(g, S, o, top, bottom, sx, sy, u) {
  const R = runOf(S, o), W = S.world, A = openPictures(PICS), b = rockAt(S, R.back);
  snowGlints(g, A, R.now, sx, sy, u, top, bottom);
  const shade = (name, [x, y], at, left) => {
    if (y < top - 60 || y > bottom + 60) return; const k = at ? 1 - ss((R.d - at) / 0.55) : 1, l = left + (1 - left) * k, an = Math.atan2(FALLS[1], FALLS[0]); if (l < 0.02) return;
    g.save(); g.translate(sx(x), sy(y)); if (l < 1) { g.rotate(an); g.scale(l, 1); g.rotate(-an); if (!left) g.globalAlpha *= Math.min(1, 2 * k); } drawSpr(g, A.s[name], u); g.restore();
  };
  G.pil.forEach((p, i) => shade('sh_p' + i, p, W.down[i], 0.24)); shade('sh_arch', G.arch, W.arch, 0);
  const T = R.track; if (T.length > 2) keep(() => {
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (const [dx, w, c, how] of [[0, 8.4, 'rgb(228,216,241)', 'multiply'], [-3.3, 1.8, 'rgb(202,188,229)', 'multiply'], [3.5, 1.2, 'rgba(255,255,255,.5)', 'soft-light']]) { g.globalCompositeOperation = how; g.strokeStyle = c; g.lineWidth = w * u; g.beginPath(); let on = false; for (const [x, y, h] of T) { if (y < top - 6 || y > bottom + 6) { on = false; continue; } const X = sx(x + dx + 0.8 * (h - 0.5)), Y = sy(y); if (on) g.lineTo(X, Y); else g.moveTo(X, Y); on = true; } g.stroke(); }
    g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(206,193,231)'; g.beginPath(); for (const [x, y, h] of T) { if (y < top || y > bottom) continue; const X = sx(x + 5 * (h - 0.5)), Y = sy(y), r = (0.7 + 1.3 * hash(h * 91)) * u; g.moveTo(X + r, Y); g.ellipse(X, Y, r, r * 0.6, 0, 0, 7); } g.fill(); g.globalCompositeOperation = 'source-over';
  }, null, []);
  if (b.y > top - 40 && b.y < bottom + 40) {
    const Rr = ROCK.r, z = b.h + Rr * 0.92, cx = b.x + FALLS[0] * z, cy = b.y + FALLS[1] * z, lit = litAt(cx, cy), an = Math.atan2(FALLS[1], FALLS[0]);
    if (lit > 0.03 && !W.jam) { g.save(); g.beginPath(); for (let y = cy - 24; y <= cy + 24; y += 3) g.lineTo(sx(footR(y)), sy(y)); for (let y = cy + 24; y >= cy - 24; y -= 3) g.lineTo(sx(footL(y)), sy(y)); g.clip(); blot(g, sx(cx), sy(cy), Rr * 1.68 * u, Rr * 1.03 * u, lit, an, 0.86, 0.16, b.y / Rr); g.restore(); }
    if (b.on) blot(g, sx(b.x + 0.6), sy(b.y + 0.4), Rr * 0.98 * u, Rr * 0.52 * u, (0.8 - 0.55 * (W.jam ? 0 : lit)) * clamp(1 - b.h / 16, 0, 1), 0, 0.4);
  }
  keep(() => { g.fillStyle = 'rgba(96,84,156,.42)'; g.beginPath(); for (const q of R.bits) { if (q.kind !== 'chip') continue; const [x, y, z, p] = bitAt(q, R.d); if (p >= 1 || y < top || y > bottom) continue; const X = sx(x + z * 1.2 + q.r * 0.5), Y = sy(y + z * 0.6 + q.r * 0.25); const k = q.r * u * Math.max(0.25, 1 - z / 26); g.moveTo(X + k, Y); g.ellipse(X, Y, k, k * 0.5, 0.4, 0, 7); } g.fill(); }, null, []);
}

function piece(s, e, i, seed, push, whirl, to) {
  const h = hash(seed * 3.1 + i * 7.7), h2 = hash(seed * 5.3 + i * 2.9), cx = s.x + s.w / 2, z0 = -(s.y + s.h / 2), vy = push[1] * (0.35 + 0.35 * h), vz = 6 + 9 * h2, gr = 62, rest = Math.min(s.w, s.h) * 0.40;
  const t1 = (vz + Math.sqrt(vz * vz + 2 * gr * Math.max(0, z0 - rest))) / gr, v2 = 0.26 * (gr * t1 - vz), t2 = (2 * v2) / gr, a = Math.min(e, t1), b = clamp(e - t1, 0, t2), c = Math.max(0, e - t1 - t2), sl = (1 - Math.exp(-6 * c)) / 6, vx = to == null ? push[0] * (0.4 + 0.5 * h) + (h2 - 0.5) * 30 : (to - cx) / (t1 + 0.55 * t2 + 0.05);
  const far = a + 0.55 * b + 0.3 * sl, x = cx + vx * far, y = vy * far, z = e < t1 ? z0 + vz * e - 0.5 * gr * e * e : rest + v2 * b - 0.5 * gr * b * b, turn = whirl * (vx > 0 ? 1 : -1) * (1.6 + 2 * h) * (a + 0.5 * b + 0.25 * sl) * 1.3;
  return { x, y, z: Math.max(rest, z), turn, down: e > t1, t1, rest };
}
function pieces(out, S, R, A, name, n, x0, y0, at, push, seed, sx, sy, u, { whirl = 1, to = [], frail = [] } = {}) {
  const e = Math.max(0, R.d - at);
  for (let i = 0; i < n; i++) {
    const s = A.s[name + (i)]; if (!s) continue; const P = piece(s, e, i, seed, push, whirl, to[i]), X = x0 + P.x, Y = y0 + P.y, lit = litAt(X, Y), bits = P.down && frail.includes(i);
    if (!bits) out.push({ y: Y - 0.5, real: g => { blot(g, sx(X + FALLS[0] * P.z * 0.7 + 1), sy(Y + FALLS[1] * P.z * 0.7), s.w * 0.62 * u, s.w * 0.34 * u, 0.5 * (0.35 + 0.65 * lit), 0.4); g.translate(sx(X), sy(Y - P.z)); g.rotate(P.turn); g.drawImage(s.im, -s.w / 2 * u, -s.h / 2 * u, s.w * u, s.h * u); } });
    if (P.down && !(R['d' + seed + '_' + i])) { R['d' + seed + '_' + i] = 1; if (e < P.t1 + 0.2) { if (bits) burst(R, X, Y, 0, 14, 0.7); puffs(R, 9, (h, h2) => ({ kind: h < 0.5 ? 'dust' : 'snow', x: X + (h2 - 0.5) * 5, y: Y, z: 0.5, vx: (h2 - 0.5) * 50, vy: 16 * h, vz: 9 * h, r: 1.1 + 1.8 * h2, g: 20, drag: 2.2, life: 0.5 + 0.4 * h })); snd(() => play(i % 2 ? 'rock1' : 'rock2', { gain: 0.5, rate: 0.6 + 0.2 * hash(i) })); } }
  }
}
export function things(S, o, u, sx, sy, top, bottom, w, h) {
  const R = runOf(S, o), W = S.world, A = openPictures(PICS), out = [], b = rockAt(S, R.back), stand = (name, x, y, tall, at = y) => { if (y > top - 3 && y - tall < bottom) out.push({ y: at, real: g => standUp(g, A.s[name], x, y, u, sx, sy) }); };
  G.mons.forEach(([x, y, , t], i) => stand('m' + i, x, y, t + 6)); G.far.forEach(([x, y, , t], i) => stand('f' + i, x, y, t + 6)); stand('grand', G.grand[0], G.grand[1], 66); stand('perch', G.perch[0], G.perch[1], 32);
  for (const [x, y] of [[G.bay.x - 9, G.bay.y - 13], [G.bay.x - 6, G.bay.y + 20]]) stand('flag', x, y, 14);
  G.pil.forEach(([x, y, , t], i) => { if (y < top - 60 || y - t > bottom) return; const at = W.down[i]; if (!at) { const e = R.shook && R.shook[i] != null ? R.d - R.shook[i] : 9; return stand('p' + i, x + (e < 0.6 ? 0.55 * Math.sin(e * 44) * (1 - e / 0.6) : 0), y, t + 6); } stand(`p${i}_0`, x, y, 14); const q = W.ev.find(v => v[1] === 'smash' && v[2] === i), z = (W.by || [])[i] && PAIRS.find(z => Math.abs(z[2] - y) < 8), sd = z ? Math.sign(x - z[0]) : 0;
    pieces(out, S, R, { s: { 0: A.s[`p${i}_1`], 1: A.s[`p${i}_2`], 2: A.s[`p${i}_3`] } }, '', 3, x, y, at, [q ? (x - q[4]) * 3 : 12, 44], i + 1, sx, sy, u, { to: sd ? RUBBLE.pil.map(v => sd * v) : [] });
  });
  { const [x, y] = G.arch; if (y > top - 60 && y - 40 < bottom) { if (!W.arch) stand('arch', x, y, 38); else { stand('arch_0', x, y, 30); stand('arch_1', x, y, 30); pieces(out, S, R, { s: { 0: A.s.arch_2, 1: A.s.arch_3, 2: A.s.arch_4, 3: A.s.arch_5 } }, '', 4, x, y, W.arch, [0, 30], 31, sx, sy, u, { whirl: 0.22, to: RUBBLE.arch, frail: RUBBLE.frail }); } } }
  flock(out, S, R, A, sx, sy, u, top, bottom);
  const P = G.perch, up = !b.on, bx = b.x + (up && W.wake ? 0.5 * Math.sin((R.d - W.wake) * 13) * ss((R.d - W.wake) / 0.7) : 0), bh = b.h;
  if (b.y > top - 30 && b.y - bh - 24 < bottom) out.push({ y: up ? b.y + 0.05 : b.y + 1.5, real: g => stone(g, S, R, A, bx, b.y, bh, b.q, sx, sy, u) });
  if (W.jam && W.past) { const y = G.jam; if (y > top - 8 && y - 80 < bottom) { out.push({ y: y - 30, real: g => { const k = ss((R.d - W.jam) / 0.35); g.globalAlpha = k; g.translate(sx(50), sy(y)); drawSpr(g, A.s.heap, u); g.globalAlpha = 1; } }); } }
  if (R.jam) curtains(out, S, R, sx, sy, u, top, bottom);
  if (R.jam && !W.past) { const e = R.d - R.jam - 0.5; if (e > 0) pebble(out, S, R, e, sx, sy, u, top, bottom); }
  return out;
}
function flock(out, S, R, A, sx, sy, u, top, bottom) {
  const s = A.s.rams, W = S.world, D = R.sheep ||= flockFor(draws(S, 'sheep')), F = R.flock || (R.flock = D.map(() => ({ at: null, k: null, hold: 0 }))); if (!s) return;
  D.forEach((q, i) => {
    const m = F[i], [, y0, z0] = q.way[0]; if (y0 < top - 130 || y0 - z0 - 12 > bottom) return;
    if (m.at == null && W.wake && S.y > y0 - z0 - 100) m.at = R.t;
    const p = ramPose(q, m.at, m.at == null ? R.t : Math.max(m.at, R.d)), [a, b, w, h, cx, cy] = RAMS.f[p.i], k = u / RAMS.dots, foot = q.way[p.hold];
    if (R.dt > 0 && (p.hold !== m.hold || (p.k != null && p.k > 0.3 && !(m.k > 0.3)))) {
      puffs(R, 9, (h1, h2, j) => ({ kind: j % 3 ? 'snow' : 'chip', x: foot[0] + 2 * h1, y: foot[1] + 0.4, z: foot[2] + 0.4, vx: (h1 - 0.7) * 16, vy: 3 * h2, vz: 5 * h2, r: j % 3 ? 0.35 + 0.6 * h1 : 0.16 + 0.22 * h2, g: 40, drag: 1.4, life: 0.35 + 0.4 * h2, s: j, spin: 9 }));
      if (foot[1] - foot[2] > top) snd(() => play(i % 2 ? 'rock1' : 'rock2', { gain: 0.16, rate: 1.5 + 0.3 * hash(i + p.hold) }));
    }
    m.k = p.k; m.hold = p.hold; if (foot[1] - foot[2] < top - 20) return;
    const off = p.k == null ? 0 : ss((p.k - 0.32) / 0.12) * (1 - ss((p.k - 0.7) / 0.1)), to = q.way[p.k > 0.55 ? p.hold + 1 : p.hold];
    out.push({ y: p.y, real: g => {
      const [tx, ty, tk] = seenAt(...to), [px, py, pk] = seenAt(p.x, p.y, p.z), U = u * pk;
      if (off < 1) blot(g, sx(tx + 2.6 * tk), sy(ty + 0.15), 3.6 * tk * u, 1.0 * tk * u, 0.62 * (1 - off), -0.12, 0.45);
      g.imageSmoothingQuality = 'high'; g.drawImage(s.im, a, b, w, h, sx(px) + cx * U, sy(py) + cy * U, w * k * pk, h * k * pk);
    } });
  });
}
function stone(g, S, R, A, x, y, h, turn, sx, sy, u) {
  const Rr = ROCK.r, it = realBoulder(), [bx, by, k] = seenAt(x, y, h + Rr * 0.94), X = sx(bx), Y = sy(by), size = 2 * Rr * ROOM * u * k, dpr = Math.abs((g.getTransform && g.getTransform() || {}).a) || 1;
  if (it) {
    if (R.pn !== R.n) { R.pn = R.n; pace(R.now * 1000); }
    const lit = z => litAt(x + FALLS[0] * (h + z), y + FALLS[1] * (h + z)), near = narrow(y) * 0.75 + 0.15, w = it.draw(turn, [lit(1), lit(Rr), lit(2 * Rr), near], size * dpr, 0); g.drawImage(it.canvas, 0, 0, w, w, X - size / 2, Y - size / 2, size, size);
  } else if (A.s.stone) { const s = A.s.stone, a = 2 * Math.atan2(turn[1], turn[0]); g.translate(X, Y); g.rotate(a * 0.35); g.drawImage(s.im, -Rr * ROOM * u, -Rr * ROOM * u, 2 * Rr * ROOM * u, 2 * Rr * ROOM * u); }
}
const HANG = [...Array(14)].map((_, i) => ({ y: G.jam + 12 + i * 5.6, sd: i % 2 ? 1 : -1, h: hash(i * 3.9) }));
function curtains(out, S, R, sx, sy, u, top, bottom) {
  const J = soft('blue'), I = soft('snow'); if (!I) return;
  HANG.forEach((q, i) => {
    if (q.y > G.lip - 2 || q.y < top - 4 || q.y - 60 > bottom) return;
    if (q.at == null || q.run !== R) { q.run = R; q.at = null; } if (q.at == null) { if (S.y > q.y + 5 || R.t - R.jam > 0.25 + i * 0.09) q.at = R.t; else return; }
    const e = R.d - q.at; if (e > 2.6) return;
    out.push({ y: q.y, real: g => keep(() => {
      const x = q.sd < 0 ? footL(q.y) : footR(q.y);
      for (let j = 0; j < 22; j++) { const h = hash(i * 13 + j * 3.3), h2 = hash(i * 7 + j * 5.9), f = e - 0.55 * h; if (f <= 0) continue; const z0 = 18 + 26 * h2, z = z0 - 8 * f - 44 * f * f, land = z <= 0, t0 = (-8 + Math.sqrt(64 + 176 * z0)) / 88, qe = land ? f - t0 : 0, a = (land ? Math.max(0, 1 - qe / 0.8) : Math.min(1, f * 7)) * 0.85; if (a <= 0.02) continue; const r = (1.6 + 2.8 * h) * (1 + (land ? qe * 1.4 : f * 0.5)), [ax, ay, ak] = seenAt(x + q.sd * (z0 * 0.36) * (1 - Math.min(1, f / t0) * 0.9) - q.sd * (1 + 5 * h2) * Math.min(1, f / t0), q.y + (h - 0.5) * 6, Math.max(0, z)), px = sx(ax), py = sy(ay); const q_ = 1.45 * r * ak * u; g.globalAlpha = a; g.drawImage(j % 3 ? I[j % 4] : J[j % 4], px - q_, py - q_ * (land ? 1 : 1.7), 2 * q_, q_ * (land ? 2 : 3.4)); }
      g.globalAlpha = 1;
    }, null, []) });
  });
}
function pebble(out, S, R, e, sx, sy, u, top, bottom) {
  const last = R.peb || (R.peb = { y: G.jam + 14, x: 50, t: R.d, ph: 0, v: 40, turn: 0 }), dt = Math.min(0.05, R.d - last.t); last.t = R.d;
  if (dt > 0) { const end = S.finish != null && S.ended; const to = R.y - (end ? 2.9 : 15), want = clamp((to - last.y) * (end ? 1.5 : 2.2) + (end ? 0 : S.speed), 0, 128); last.v += clamp(want - last.v, -90 * dt, 120 * dt); if (end && to - last.y < 0.1) last.v = 0; last.y += last.v * dt; const wx = last.y < G.lip ? midAt(last.y) : R.x + (end ? 5.2 : 7); last.x += clamp((wx - last.x) * 2.4, -34, 34) * dt; last.ph += dt * (last.v > 3 ? 9.5 : 0); last.turn += last.v * dt * 0.5; if (last.v <= 3 && last.v > 0 && !last.tap && end) { last.tap = 1; snd(() => play('tick', { gain: 0.9, rate: 0.8 })); } }
  if (last.y < top - 3 || last.y > bottom + 3) return; const z = last.v > 3 ? Math.abs(Math.sin(last.ph)) * Math.min(3.2, last.v * 0.06) : 0;
  out.push({ y: last.y, real: g => { blot(g, sx(last.x + z * 1.2 + 0.4), sy(last.y + z * 0.6), 1.5 * u, 0.8 * u, 0.55, 0.4); g.translate(sx(last.x), sy(last.y - z - 0.7)); keep(() => chip(g, 2, 1.25 * u, last.turn, true), null, []); } });
}

export function air(g, S, o, u, sx, sy, top, bottom, under = false) {
  if (under) return; const R = runOf(S, o), I = soft('snow'), J = soft('blue'), D = soft('dust');
  if (I) keep(() => {
    for (const b of R.bits) {
      const [x, y, z, p] = bitAt(b, R.d); if (p >= 1 || p < 0) continue; const [X, Y, k] = seenAt(x, y, z); if (Y < top - 6 || Y > bottom + 6) continue;
      if (b.kind === 'chip') { const e = R.d - b.at; g.save(); g.translate(sx(X), sy(Y - b.r * 0.4)); chip(g, b.s, b.r * k * u, (b.spin || 0) * Math.min(e, b.rest ?? e), litAt(x, y) > 0.5); g.restore(); continue; }
      const r = 1.5 * b.r * k * (1 + 1.4 * p), P = b.kind === 'dust' ? D : litAt(x, y) < 0.5 ? J : I; b.v ??= Math.floor(4 * Math.random()); g.globalAlpha = P === D ? 0.85 * ss((R.d - b.at) / 0.09) * (1 - p) ** 1.1 : 0.95 * (1 - p) ** 0.8; g.drawImage(P[b.v], sx(X) - r * u, sy(Y) - r * u, 2 * r * u, 2 * r * u);
    }
    g.globalAlpha = 1;
  }, null, []);
  if (R.sun && R.t - R.sun < 1.6) keep(() => { const e = R.t - R.sun, k = ss(e / 0.35) * (1 - ss((e - 0.4) / 1.2)) * 0.36; if (k <= 0.01) return; const X = sx(-6), Y = sy(R.y - 30), r = 190 * u, q = g.createRadialGradient(X, Y, 0, X, Y, r); q.addColorStop(0, `rgba(255,190,104,${(1.5 * k).toFixed(3)})`); q.addColorStop(1, 'rgba(255,190,104,0)'); g.globalCompositeOperation = 'soft-light'; g.fillStyle = q; g.fillRect(X - r, Y - r, 2 * r, 2 * r); g.globalCompositeOperation = 'source-over'; }, null, []);
}

export function front(g, S, o, u, sx, sy, top, bottom) {
  const A = openPictures(PICS), W = S.world, y = o.y, again = (name, [x, y0], tall, box) => { if (y0 - tall > bottom || y0 < top || !A.s[name]) return; g.save(); if (box) { g.beginPath(); g.rect(sx(box[0]), sy(box[1]), box[2] * u, box[3] * u); g.clip(); } standUp(g, A.s[name], x, y0, u, sx, sy); g.restore(); };
  let beside = false;
  const near = [o.x - 17, y - 34, 34, 36], by = (name, p, r, tall) => { if (y > p[1] - tall && y < p[1] - 0.5 && Math.abs(o.x - p[0]) < r + 14) { again(name, p, tall, near); beside = true; } };
  if (!W.arch && y > G.arch[1] - 46 && y < G.arch[1] - 3) { again('arch', G.arch, 44, near); beside = true; }
  G.mons.forEach((p, i) => by('m' + i, p, p[2], p[3] + 6)); G.pil.forEach((p, i) => { if (!W.down[i]) by('p' + i, p, p[2], p[3] + 6); }); by('perch', G.perch, G.perch[2], 32);
  if (S.finish != null && S.finish < bottom + 40) G.far.forEach((p, i) => { if (p[1] > S.finish && p[1] < S.finish + 70) again('f' + i, p, p[3] + 10); });
  return beside;
}

const VIEWS = [[0, 1, 0.25], [330, 1, 0.25], [440, 0.95, 0.40], [900, 0.95, 0.42], [1230, 0.96, 0.43], [1560, 0.97, 0.45], [1650, 0.95, 0.44], [1730, 0.88, 0.34], [1850, 0.92, 0.28], [2060, 0.96, 0.25], [9999, 1, 0.25]];
export function camera(S, o) {
  if (o.calm) return { z: 1, at: 0 }; let i = 0; while (i < VIEWS.length - 2 && o.y > VIEWS[i + 1][0]) i++;
  const a = VIEWS[i], b = VIEWS[i + 1], q = ss((o.y - a[0]) / (b[0] - a[0])), R = RUNS.get(S), j = R && LOOK6.shake ? R.jolt * LOOK6.shake * (1 - ss((o.y - G.lip + 26) / 20)) : 0;
  return { z: 1 - (1 - lerp(a[1], b[1], q)) * LOOK6.near, at: (lerp(a[2], b[2], q) - 0.25) * LOOK6.near + (j > 0.02 ? j * 0.006 * Math.sin(R.t * 71) : 0) };
}
export const height = S => (S.air > 0 ? S.world.up || 0 : 0);
export const carried = S => (S.air > 0 ? 0 : S.world.up || 0);
export const stands = S => !(S.air > 0);
export const shadow = S => (litAt(S.x, S.y) > 0.5 ? 'rgba(92,84,158,.62)' : 'rgba(84,72,140,.34)');
export const falls = () => FALLS;
export const over = S => (S.world.past && S.world.jam && (S.world.up || 0) > 0.3 ? 40 : 0);
export const floor = S => { const W = S.world; return W.over && S.air > 0 && S.y < G.jam + 9 ? 2 * ROCK.r : 0; };
export const lookUp = S => 0.85 * (S.world.up || 0);
export const lifted = (S, x, y) => (S.world.past && S.world.jam ? heapAt(y) : 0);
export function stance(S) {
  const W = S.world; if (S.down > 0) return null; const ln = clamp(S.vx / 62, -0.95, 0.95), d = S.y - (G.arch[1] - 12);
  if (!(S.air > 0) && d > -30 && d < 22) return { lift: 0, ln, cast: 1, trick: { absorb: 0.95 * ss((d + 30) / 18) * (1 - ss((d - 6) / 16)) } };
  if (W.over && S.air > 0 && S.flight) { const q = clamp(1 - S.air / S.flight.air, 0, 1), k = Math.sin(Math.PI * q); return { lift: 0.25 * k, ln, cast: 1, trick: { ext: 0.5 * (1 - ss(q / 0.3)), tuck: 0.35 * ss((q - 0.5) / 0.4), arms: 0, spread: 0.85 * k } }; }
  return null;
}
export { STONE };
