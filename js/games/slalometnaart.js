import { keep } from './slalompalette.js';
import { poleTilt } from './slalompaper.js';
import { openPictures } from './slalompictures.js';
import { bell } from './slalomsong.js';
import { clothAt, clothWas, downOf, gateNow, postsOf, snowUp, topOf } from './slalomgates.js';
import { bigger, keepUp, reliefOf } from './slalomrelief.js';
import { SPRAY } from './slalomspray.js';
import { tapClock } from './slalomtap.js';
import { loopAt, play } from '../core/sfx.js';
import { PICS, LAY as G } from './slalometnalay.js';
import { HOLES, near as rimAt } from './slalometnaroof.js';
import { FAR, FROM, OVER, TO, ashAt, fastAt, iceAt } from './slalometna.js';
import { again, lava, lineOf, plunge } from './slalometnalava.js';
import { drawChough, flockOf, flying, pottering, takeOff } from './slalomchough.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2;
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mod = (a, n) => ((a % n) + n) % n;
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const snd = f => { try { f(); } catch {  } }, panAt = x => clamp((x - 50) / 60, -0.6, 0.6);
export const SNOW = '#f0eeef';
const [LOW, HIGH_SUN, EVENING, DUSK] = G.sky, ASHES = G.ashes;

const LINE = lineOf(G.river, (x, y, s) => 4.7 + 0.8 * Math.sin(s * 0.021) + 0.5 * Math.sin(s * 0.058 + 1), G.lake);
const riverX = (() => { const X = []; for (const p of LINE) { const i = Math.round(p.y / 4); if (p.y < OVER - 10 || p.y > FAR + 10) X[i] = p.x; } return y => { const i = Math.round(y / 4); return X[i] ?? X[i - 1] ?? X[i + 1] ?? X[i - 2] ?? X[i + 2]; }; })();
const SUNS = [[LOW, [1.9, 0.97, 1], [112, 134, 178]], [HIGH_SUN, [1.95, 0.95, 1], [106, 126, 172]], [EVENING, [3.5, 1.08, 1], [104, 120, 168]]], LAST = [[3.8, 1.12, 1], [116, 126, 178]];
export function lightAt(x, y) {
  let i = 0; while (i < SUNS.length - 1 && y > SUNS[i + 1][0]) i++; const a = SUNS[i], b = SUNS[Math.min(i + 1, SUNS.length - 1)], t = b === a ? 0 : ss(a[0], b[0], y); let s = a[1].map((v, k) => lerp(v, b[1][k], t)), c = a[2].map((v, k) => lerp(v, b[2][k], t));
  const home = ss(TO - 40, TO + 60, y);
  if (home > 0) { s = s.map((v, j) => lerp(v, LAST[0][j], home)); c = c.map((v, j) => lerp(v, LAST[1][j], home)); }
  return { s, c };
}
const SUNNY = { im: null }, sunny = () => { const p = openPictures(PICS).s.sun; if (!p || typeof document === 'undefined') return null; if (SUNNY.im === p.im) return SUNNY; const n = 4, w = Math.round(p.im.width / n), h = p.im.height, c = canvas(w, h * n), q = c.getContext('2d', { willReadFrequently: true }); for (let i = 0; i < n; i++) q.drawImage(p.im, i * w, 0, w, h, 0, i * h, w, h); const D = q.getImageData(0, 0, w, h * n), A = new Uint8Array(w * h * n); for (let i = 0; i < A.length; i++) { A[i] = Math.min(255, 1.35 * D.data[i * 4]); D.data[i * 4] = D.data[i * 4 + 1] = D.data[i * 4 + 2] = 0; D.data[i * 4 + 3] = A[i]; } q.putImageData(D, 0, 0); return Object.assign(SUNNY, { im: p.im, c, A, w, h: h * n }); };
const sunAt = (x, y) => { const m = sunny(); if (!m) return 1; let v = 0; for (const [a, b] of [[0, 0], [-1.6, 0], [1.6, 0], [0, -1.6], [0, 1.6]]) v += m.A[clamp(Math.round(y + b - PICS.y0), 0, m.h - 1) * m.w + clamp(Math.round(x + a - PICS.x0), 0, m.w - 1)]; return v / 1275; };
let DIM = null; function shaded(g, R, [x0, y0, x1, y1], sx, sy, u, paint) {
  const m = sunny(), T = g.getTransform(), f = T.a, W = Math.ceil((x1 - x0) * u * f), H = Math.ceil((y1 - y0) * u * f); if (!(W > 1 && H > 1)) return; if (!DIM) DIM = canvas(16, 16); if (DIM.width < W || DIM.height < H) { DIM.width = Math.max(DIM.width, W + 32); DIM.height = Math.max(DIM.height, H + 32); }
  const q = DIM.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, DIM.width, DIM.height); q.setTransform(f, 0, 0, f, -sx(x0) * f, -sy(y0) * f); q.imageSmoothingEnabled = true; q.save(); paint(q); q.restore();
  if (m) { const k = seat(R, (x0 + x1) / 2, (y0 + y1) / 2)[2], X = 50 + (PICS.x0 - 50) * k, a = Math.max(0, Math.floor(y0 - PICS.y0) - 12), n = Math.min(m.h - a, Math.ceil(y1 - y0) + 24); q.globalCompositeOperation = 'destination-in'; q.globalAlpha = 1; q.drawImage(m.c, 0, a, m.w, n, sx(X), sy(R.y + (PICS.y0 + a - R.y) * k), m.w * k * u, n * k * u); }
  g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 1; g.drawImage(DIM, 0, 0, W, H, sx(x0), sy(y0), W / f, H / f); g.restore();
}
const rgb = c => `rgb(${c.map(v => clamp(v, 0, 255) | 0)})`;
const TINTS = [[LOW, [1, 1, 1]], [HIGH_SUN, [1.01, 0.98, 0.94]], [EVENING + 60, [1.0, 0.86, 0.80]]];
function tintAt(x, y) {
  let i = 0; while (i < TINTS.length - 1 && y > TINTS[i + 1][0]) i++; const a = TINTS[i], b = TINTS[Math.min(i + 1, TINTS.length - 1)], t = b === a ? 0 : ss(a[0], b[0], y), T = a[1].map((v, k) => lerp(v, b[1][k], t)), n = ss(EVENING + 130, DUSK, y), h = ss(TO - 40, TO + 60, y); if (!n) return T;
  const r = riverX(y) ?? 50, k = ss(62, 20, Math.abs(x - r)); return T.map((v, j) => lerp(lerp(v, lerp([0.84, 0.86, 1.02][j], [1.10, 0.92, 0.82][j], k), n), [0.90, 0.82, 0.94][j], h));
}
const puffKind = (x, y) => (y < DUSK - 60 ? 'snow' : y < TO ? (iceAt(x, y) > 0.5 ? 'blue' : 'pink') : 'lilac');

const MADE = new Map(), once = (key, f) => { let v = MADE.get(key); if (v === undefined) MADE.set(key, v = f()); return v; };
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.ceil(w)), height: Math.max(1, Math.ceil(h)) });
const SOFT = { snow: [255, 253, 250], blue: [214, 230, 255], pink: [255, 222, 206], lilac: [198, 194, 222], shade: [70, 88, 150], ash: [46, 43, 48], dust: [96, 88, 92], fire: [255, 112, 26], gold: [255, 214, 120], steam: [250, 236, 232], glow: [255, 196, 150], gas: [168, 160, 205] };
const DOTS = { snow: '#fffdfa', blue: '#e4eeff', pink: '#ffe3d6', lilac: '#cfcbe2', ash: '#242228', fire: '#ff8a22', gold: '#ffc152', white: '#ffeeb4', clot: '#5c1a0a', ember: '#d8480f', dull: '#8c1f08' };
const soft = name => (typeof document === 'undefined' ? null : once(name, () => keep(() => {
  const c = canvas(64, 64), q = c.getContext('2d'), [r, g, b] = SOFT[name], f = q.createRadialGradient(32, 32, 0, 32, 32, 32); for (let i = 0; i <= 8; i++) f.addColorStop(i / 8, `rgba(${r},${g},${b},${(0.95 * Math.exp(-((i / 8 * 1.9) ** 2)) * (1 - (i / 8) ** 4)).toFixed(3)})`); q.fillStyle = f; q.fillRect(0, 0, 64, 64); return c;
}, null, [])));
const CLOUDS = { snow: [255, 253, 252], blue: [226, 236, 252], pink: [250, 226, 216], lilac: [186, 184, 212], ash: [70, 66, 70], dust: [112, 104, 106], steam: [236, 222, 218], plume: [222, 196, 190] }, SMOKE = { ash: 1, dust: 1, steam: 1, plume: 1 };
const cloudsOf = kind => { const P = openPictures(PICS).s.puffs; return P && typeof document !== 'undefined' ? once('clouds' + kind, () => keep(() => { const c = canvas(P.im.width, P.im.height), q = c.getContext('2d'); q.drawImage(P.im, 0, 0); q.globalCompositeOperation = 'multiply'; q.fillStyle = rgb(CLOUDS[kind]); q.fillRect(0, 0, c.width, c.height); q.globalCompositeOperation = 'destination-in'; q.drawImage(P.im, 0, 0); return c; }, null, [])) : null; };
function cloud(g, kind, n, x, y, r, turn) { const c = cloudsOf(kind); if (!c) return; const w = c.width / 4, i = SMOKE[kind] ? 5 + n % 3 : n % 5; g.save(); g.translate(x, y); g.rotate(turn); g.drawImage(c, i % 4 * w, i > 3 ? w : 0, w, w, -1.7 * r, -1.7 * r, 3.4 * r, 3.4 * r); g.restore(); }
const dab = (g, im, x, y, rx, ry = rx) => g.drawImage(im, x - rx, y - ry, 2 * rx, 2 * ry);

const RUNS = new WeakMap();
function runOf(S, o) {
  const t = (S.time || 0) + (o.stop ? o.stop.t : 0); let R = RUNS.get(S);
  if (!R || t < R.t - 0.05) RUNS.set(S, R = { t, dt: 0, n: 0, did: -1, seen: S.world.ev.length, bits: [], owe: {}, ear: {}, q: [], ink: new Map(), mark: null, bombs: {}, brush: {}, up: 0, turn: 0, vx: 0 });
  if (t !== R.t) { R.dt = clamp(t - R.t, 0, 0.05); R.t = t; R.n++; }
  R.d = t - (o.back || 0); R.now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0; R.x = o.x + (o.stop ? o.stop.dx || 0 : 0); R.y = o.y + (o.stop ? o.stop.dy || 0 : 0); R.o = o; R.nought = noughtOf(S); R.z = S.world.leap ? (S.world.up || 0) + over(S) - sunk(R.y) : null;
  return see(S, R);
}
const bits = (R, n, f) => { for (let j = 0; j < n; j++) R.bits.push({ at: R.d, ...f(Math.random(), Math.random(), j) }); };
const every = (R, key, rate, f) => { let n = (R.owe[key] || 0) + rate * R.dt; for (; n >= 1; n--) bits(R, 1, f); R.owe[key] = n; };
function bitAt(b, t) { const e = t - b.at, dr = b.drag ?? 1.6, q = (1 - Math.exp(-dr * e)) / dr; return [b.x + b.vx * q, b.y + b.vy * q, Math.max(0, b.z + b.vz * e - 0.5 * (b.g ?? 16) * e * e), e / b.life]; }
const CHIME = [0, 4, 7, 9, 12, 14, 16];
const thrown = (R, x, y, v, m, kind) => bits(R, Math.round(34 * m), (h, h2, j) => { const s = j % 2 ? 1 : -1, w = hash(j * 1.7), fine = j % 3, q = 0.15 + 1.1 * h; return { x: x + s * (0.8 + 1.1 * w), y: y - 0.6 - 2.6 * w * h2, z: 0.2, vx: s * Math.sin(q) * (9 + 36 * h2 * w) * m, vy: v * (0.55 + 0.25 * w) - 12 * w * m, vz: (3 + 15 * h2 * h) * m * (fine ? 1.2 : 0.8), r: (fine ? 0.10 + 0.24 * w : 0.5 + 1.3 * w * h2) * m, life: 0.28 + 0.4 * w, drag: 2.4, g: 38, dot: fine, kind }; });
function see(S, R) {
  if (R.did === R.n) return R; R.did = R.n; const W = S.world, E = W.ev, v = S.speed || 0; if (R.seen > E.length) R.seen = 0;
  for (; R.seen < E.length; R.seen++) {
    const [at, k, a, b, c] = E[R.seen]; if (R.t - at > 1.5) continue;
    if (k === 'hit') { thrown(R, a, b, v, 1.1, puffKind(a, b)); snd(() => { play('rock1', { gain: 0.9, rate: 0.8, pan: panAt(a) }); play('stonebreak', { gain: 0.35, rate: 1.1, pan: panAt(a), delay: 0.03 }); }); }
    else if (k === 'brush') { bits(R, 16, (h, h2) => ({ x: a, y: b - 2 * h, z: 1.5 * h2, vx: (a > 50 ? -1 : 1) * (6 + 26 * h), vy: v * 0.4, vz: 4 + 12 * h2, r: 0.12 + 0.24 * h, life: 0.35, g: 44, dot: 1, kind: h2 < 0.5 ? 'ash' : puffKind(a, b) })); snd(() => play('scrape', { gain: 0.6, rate: 0.9, pan: panAt(a) })); }
    else if (k === 'flare') bits(R, 16, (h, h2) => ({ x: a + 2 * (h - 0.5), y: b, z: 0.4, vx: 6 * (h - 0.5), vy: 0, vz: 6 + 9 * h2, r: 0.5 + 1.1 * h * h2, life: 0.3 + 0.4 * h2, g: -5, drag: 0.6, faint: 0.9, grow: 0.5, kind: h < 0.5 ? 'gold' : 'fire' }));
    else if (k === 'rim') {
      const [, , , , , dy = -1, all] = E[R.seen], n = all ? 46 : 9; bits(R, n, (h, h2, j) => { const w = (h - 0.5) * (all ? 9 : 2.6), l = 1.2 + (all ? 3.4 : 1.6) * h2; return { x: a - c * l - dy * w, y: b - dy * l + c * w, z: 0.2, vx: -c * (3 + 13 * h2) + 5 * (h - 0.5), vy: -dy * (3 + 13 * h2) + (all ? 0.12 : 0.3) * v, vz: 1 + 7 * hash(j * 3.7), r: j % 4 ? 0.14 + 0.3 * hash(j * 1.9) : 0.6 + 1.2 * h, life: 0.45 + 0.5 * h2, g: 34, dot: j % 4, faint: 0.8, kind: 'pink' }; });
      snd(() => { play(all ? 'stonebreak' : 'rock1', { gain: all ? 0.7 : 0.22, rate: all ? 0.7 : 1.5, pan: panAt(a) }); if (all) { play('plunge2', { gain: 0.6, rate: 0.9, pan: panAt(a) }); play('thud1', { gain: 0.6, rate: 0.6, pan: panAt(a), delay: 0.05 }); play('torch', { gain: 0.4, rate: 0.7, pan: panAt(a), delay: 0.25 }); } });
    }
    else if (k === 'singe') { bits(R, 12, (h, h2) => ({ x: a + c * 2.4, y: b + 1 - 4 * h, z: 0.6 * h2, vx: -c * (4 + 22 * h), vy: v * 0.5, vz: 4 + 14 * h2, r: h2 < 0.6 ? 0.13 + 0.2 * h : 1.6 + 1.4 * h, life: 0.35 + 0.4 * h2, g: h2 < 0.6 ? 26 : 2, dot: h2 < 0.6, faint: 0.4, kind: h2 < 0.6 ? 'fire' : 'steam' })); snd(() => play('torch', { gain: 0.32, rate: 1.5, pan: panAt(a) })); }
    else if (k === 'leap') { bits(R, 26, (h, h2) => ({ x: a + (h - 0.5) * 4, y: b - 2 * h2, z: 0.3, vx: (h - 0.5) * 34, vy: v * 0.35, vz: 5 + 14 * h2, r: 0.5 + 1.1 * h, life: 0.5, g: 30, kind: 'pink' })); snd(() => { play('torch', { gain: 0.7, rate: 0.62 }); play('rush', { gain: 0.5, rate: 0.8 }); [0, 4, 7, 12].forEach((n, i) => bell(n + 5, { vel: 0.3 - 0.03 * i, after: 0.07 * i, pan: 0.2 * Math.sin(i * 2) })); }); }
    else if (k === 'short' || k === 'down') { const m = k === 'short' ? 0.8 : 1.5; thrown(R, a, b, v, m, 'pink'); if (k === 'down') {
        const kd = puffKind(a, b), most = (S.vx || 0) < 0 ? 0.3 : 0.7; bits(R, 130, (h, h2, j) => { const sd = hash(j * 2.9 + a) < most ? 1 : -1, w = hash(j * 1.9), q = 0.15 + 1.25 * h; return { x: a + sd * (0.4 + 1.6 * w), y: b + 1 - 4 * h2, z: 0.3, vx: sd * Math.sin(q) * (12 + 40 * w), vy: v * (0.35 + 0.5 * h2) + Math.cos(q) * 34 * w, vz: (6 + 34 * w * h2), r: 0.6 + 3.2 * w * w * h2, life: 0.5 + 0.9 * h2 * w, g: 30, drag: 1.3, faint: 0.75, grow: 1.9, kind: w < 0.5 ? 'snow' : kd }; });
        bits(R, 150, (h, h2, j) => { const sd = hash(j * 4.3 + a) < 1 - 0.8 * most ? 1 : -1, q = 0.1 + 1.35 * h; return { x: a + sd * 1.2, y: b - 2 * h2, z: 0.4, vx: sd * Math.sin(q) * (16 + 74 * h2), vy: v * 0.5 + Math.cos(q) * (10 + 60 * h2), vz: 8 + 36 * h * h2, r: 0.09 + 0.26 * h2 * h, life: 0.45 + 0.6 * h, g: 46, dot: 1, kind: 'snow' }; }); R.pit = [a, b - 4];
      } if (k === 'short') { thrown(R, a, b - 2, v, 1.2, 'ash'); bits(R, 40, (h, h2) => ({ x: a + 9 * (h - 0.5), y: b - 3 - 4 * h2, z: 0.4, vx: 40 * (h - 0.5), vy: 16 * (h2 - 0.6), vz: 8 + 22 * h2, r: 0.14 + 0.24 * h2, life: 0.6 + 0.8 * h, g: 24, dot: 1, kind: 'fire' })); } snd(() => { play('thud1', { gain: k === 'down' ? 1 : 0.7, rate: k === 'down' ? 0.6 : 0.75, pan: panAt(a) }); play('plunge2', { gain: 0.6 * m, rate: 0.95, pan: panAt(a), delay: 0.01 }); if (k === 'short') play('rock2', { gain: 0.8, rate: 0.9, pan: panAt(a) }); else [12, 16, 19, 24].forEach((n, i) => bell(n, { vel: 0.3 - 0.03 * i, after: 0.09 * i, pan: 0.25 * Math.sin(i * 2) })); }); }
  }
  if (S.ended && R.end == null) { R.end = R.d; snd(() => { play('thud1', { gain: 0.6, rate: 0.42, delay: 0.15 }); play('torch', { gain: 0.5, rate: 0.6, delay: 0.2 }); }); }
  if (R.dt > 0) steady(S, R); if (R.dt > 0 || !S.started) ravens(S, R);
  R.bits = R.bits.filter(b => R.d - b.at < b.life); if (R.bits.length > 900) R.bits.splice(0, R.bits.length - 900);
  return R;
}
function steady(S, R) {
  const W = S.world, live = S.started && !S.ended && !(S.down > 0), v = S.speed || 0, up = W.up || 0; R.turn += (((S.vx || 0) - R.vx) / R.dt - R.turn) * Math.min(1, R.dt * 12); R.vx = S.vx || 0;
  const turn = clamp((S.turnA || 0) / 260, 0, 1), out = -Math.sign(R.turn) * clamp(Math.abs(R.turn) / 160, 0, 1), on = live && up < 0.05 && !W.leap, ash = on ? ashAt(S.x, S.y) : 0, kind = puffKind(S.x, S.y);
  if (live && !W.leap && R.up > 0.6 && up <= 0.05) { thrown(R, R.x, R.y, v, clamp(0.35 + 0.16 * R.high, 0.4, 1), ash > 0.5 ? 'ash' : kind); R.high = 0; } R.high = up > 0 ? Math.max(R.high || 0, up) : 0; R.up = up;
  if (ash > 0.3) {
    const e = W.edge, o = Math.abs(out), sd = Math.sign(out);
    if (e > 0.25) {
      every(R, 'cut', v * e * (0.9 + 2.2 * o), (h, h2) => ({ x: R.x + (h - 0.5) * 2, y: R.y - 1 - h2, z: 0.2, vx: (sd || h - 0.5) * (12 + 62 * h * o), vy: v * 0.4, vz: 5 + 17 * h2, r: 0.13 + 0.30 * h2, life: 0.36 + 0.3 * h, g: 40, dot: 1, kind: h2 < 0.3 ? 'ash' : kind }));
      every(R, 'plume', v * e * o * 1.0, (h, h2) => ({ x: R.x + sd * 1.5 * h, y: R.y - 1.2 - h2, z: 0.4, vx: sd * (12 + 40 * h), vy: v * 0.4, vz: 5 + 13 * h2, r: 0.8 + 1.8 * h, life: 0.4 + 0.35 * h2, g: 26, faint: 0.7, kind }));
    }
    if (e < 0.7) {
      every(R, 'grit', v * (1 - e) * 2.2, (h, h2) => ({ x: R.x + (h - 0.5) * 3.4, y: R.y + 1 - 2 * h2, z: 0.1, vx: (h - 0.5) * 40, vy: v * 0.8, vz: 3 + 10 * h2, r: 0.11 + 0.2 * h, life: 0.28 + 0.2 * h2, g: 40, dot: 1, kind: 'ash' }));
      every(R, 'dust', v * (1 - e) * 0.62, (h, h2) => ({ x: R.x + (h - 0.5) * 3, y: R.y - 1.6 - 1.5 * h2, z: 0.6, vx: (h - 0.5) * 16, vy: v * (0.25 + 0.2 * h2), vz: 3 + 5 * h2, r: 1.2 + 1.5 * h, life: 0.7 + 0.5 * h2, g: 5, drag: 2.2, faint: 0.55, grow: 1.7, kind: 'dust' }));
    }
  } else if (on && S.y > FROM) {
    if (W.ice > 0.5) every(R, 'chips', v * (0.25 + 1.6 * turn), (h, h2) => ({ x: R.x + (h - 0.5) * 2.4, y: R.y - 0.8, z: 0.1, vx: (Math.sign(out) || h - 0.5) * (10 + 44 * h * (0.3 + turn)), vy: v * 0.5, vz: 2 + 7 * h2, r: 0.09 + 0.2 * h2, life: 0.3 + 0.2 * h, g: 44, dot: 1, kind: 'blue' }));
    else {
      every(R, 'soft', v * (0.22 + 1.5 * turn), (h, h2) => ({ x: R.x + (h - 0.5) * 2.2, y: R.y - 1, z: 0.4, vx: (Math.sign(out) || h - 0.5) * (8 + 44 * h * (0.3 + turn)), vy: v * 0.45, vz: 5 + 16 * h2, r: 0.9 + 2.2 * h, life: 0.5 + 0.4 * h2, g: 25, faint: 0.75, kind }));
      every(R, 'knee', v * 0.5, (h, h2, j) => ({ x: R.x + (h < 0.5 ? -1 : 1) * (0.9 + h2), y: R.y + 1.2, z: 0.3, vx: (h < 0.5 ? -1 : 1) * (6 + 12 * h2), vy: v * 0.75, vz: 5 + 6 * h2, r: 0.5 + 0.7 * h2, life: 0.35, g: 26, faint: 0.6, kind }));
    }
  } else if (on && turn > 0.12) every(R, 'snow', v * turn * 0.8, (h, h2) => ({ x: R.x + (h - 0.5) * 1.6, y: R.y - 1, z: 0.3, vx: Math.sign(out) * (8 + 28 * h), vy: v * 0.4, vz: 4 + 9 * h2, r: h2 < 0.6 ? 0.12 + 0.2 * h : 0.5 + 0.8 * h, life: 0.3 + 0.25 * h2, g: 34, dot: h2 < 0.6, faint: 0.6, kind }));
  const fast = S.ended ? 0 : fastAt(S.y); if (fast > 0.05) { const few = R.o.calm ? 0.4 : 1, q = on ? fast * clamp((v - 60) / 60, 0, 1) : 0;
    if (q > 0) { const back = () => { const d = R.dt * Math.random(); return [R.x - (S.vx || 0) * d, R.y - v * d]; };
      every(R, 'tail', v * q * 1.6 * few, (h, h2, j, [x, y] = back()) => ({ x: x + (h - 0.5) * 2.2, y: y - 1.4 - 2 * h2, z: 0.4, vx: Math.sign(out) * 24 * h * turn + (h2 - 0.5) * 8, vy: v * (0.22 + 0.3 * h), vz: 5 + 9 * h2 * (0.6 + turn), r: 1.0 + 1.3 * h, life: 0.7 + 0.8 * h2, g: 8, drag: 1.5, faint: 0.34, grow: 2.6, kind })); every(R, 'fine', v * q * 1.2 * few, (h, h2, j, [x, y] = back()) => ({ x: x + (h - 0.5) * 2.6, y: y - 1 - h2, z: 0.3, vx: Math.sign(out) * 40 * h2 * turn + (h - 0.5) * 22, vy: v * (0.35 + 0.3 * h2), vz: 5 + 15 * h2, r: 0.10 + 0.16 * h, life: 0.5 + 0.5 * h, g: 20, dot: 1, kind: 'snow' }));
      every(R, 'fan', v * q * turn * 1.7, (h, h2, j, [x, y] = back()) => ({ x: x + Math.sign(out) * 1.4 * h, y: y - 1 - h2, z: 0.4, vx: Math.sign(out) * (16 + 52 * h), vy: v * 0.5, vz: 7 + 18 * h2, r: 0.7 + 2 * h2, life: 0.45 + 0.45 * h, g: 26, faint: 0.6, kind })); } }
  const near = LINE.filter((p, i) => i % 3 === 0 && p.y > R.y - 70 && p.y < R.y + 150); R.lava = 0;
  if (near.length) { const one = () => near[Math.floor(Math.random() * near.length)], k = near.length / 40; every(R, 'spark', 26 * k, (h, h2) => { const p = one(), d = (h - 0.5) * 2 * p.h; return { x: p.x + p.nx * d, y: p.y + p.ny * d, z: 0.5, vx: 5 * (h2 - 0.5), vy: 2 * (h - 0.5), vz: 7 + 12 * h2, r: 0.10 + 0.17 * h * h2, life: 0.8 + 1.1 * h, g: 2, drag: 0.5, dot: 1, kind: 'fire', wave: 6 * h2 }; }); every(R, 'steam', 2.6 * k, (h, h2) => { const p = one(), s = h < 0.5 ? -1 : 1, d = s * (p.h + 1.5); return { x: p.x + p.nx * d, y: p.y + p.ny * d, z: 0.5, vx: 3 * (h2 - 0.5), vy: 1.5 * (h - 0.5), vz: 6 + 4 * h2, r: 3 + 3 * h2, life: 1.8 + 1.2 * h, g: 0.5, drag: 0.3, faint: 0.16, kind: 'steam', grow: 1.6 }; }); R.lava = Math.max(0, ...near.map(p => 1 - Math.hypot(p.x - R.x, (p.y - R.y) * 0.8) / 95)); }
  bombs(S, R); spouts(S, R); chimneys(S, R); breath(S, R); brush(S, R);
  if (ash > 0.5) { const sd = Math.sign(S.vx || 0); if (W.edge > 0.62 && sd && sd !== R.side) { R.side = sd; R.note = (R.note ?? -1) + 1; const n = CHIME[Math.min(R.note, CHIME.length - 1)] + (R.note >= CHIME.length ? [0, -2][R.note % 2] : 0); snd(() => { bell(n, { vel: 0.26, pan: 0.3 * sd }); play('swish', { gain: 0.5, rate: 0.8, pan: 0.3 * sd }); }); R.cut = R.d; } if (R.note >= 0 && W.edge < 0.3 && R.d - (R.cut || 0) > 1.1) { R.note = -1; R.side = 0; } } else if (R.side) { R.side = 0; R.note = -1; }
  if (R.end != null && R.d - R.end < 6) every(R, 'rain', 34 * ss(0.3, 1.2, R.d - R.end) * ss(6, 4, R.d - R.end), (h, h2) => ({ x: -6 + 112 * h, y: R.y - 40 + 150 * h2, z: 60 + 30 * Math.random(), vx: 4 * (Math.random() - 0.3), vy: 3, vz: -14 - 8 * Math.random(), r: 0.22 + 0.26 * h2 * h, life: 3.4, g: 0, drag: 0.05, dot: 1, kind: 'fire', wave: 6 * h }));
  const own = clamp((v - 74) / 26, 0, 1) + 0.7 * fast * clamp((v - 90) / 30, 0, 1); R.wind = lerp(R.wind || 0, own, Math.min(1, R.dt * 4));
  if (typeof document !== 'undefined') { const c = document.documentElement.classList, dark = inky(S), ink = !S.ended && (ASHES.some(([a, b]) => S.y > a + 14 && S.y < b + 10) || rimAt(S.x + 22, S.y + 24) < 2); if (c.contains('sl-sea') !== dark) c.toggle('sl-sea', dark); if (c.contains('sl-ink') !== ink) c.toggle('sl-ink', ink); }
  snd(() => { const e = R.ear, say = (n, k, lp, tau) => { if (k > 0.01 || e[n]) loopAt(n, k, lp, tau); e[n] = k > 0.01; }, dead = !live;
    say('rush', dead ? 0.1 * R.wind : 0.42 * R.wind + (W.leap ? 0.5 : 0), 1500 + 900 * R.wind, 0.25); say('boulder', 0.34 * R.lava ** 1.4, 300 + 420 * R.lava, 0.3); say('fire', 0.6 * R.lava ** 1.6, 2200, 0.3);
    say('scrape', dead ? 0 : ash * (0.10 + 1.0 * (1 - W.edge)) * clamp(v / 50, 0, 1), 900 + 2200 * (1 - W.edge), 0.08); say('carveice', dead || !on ? 0 : (W.ice || 0) * clamp(v / 80, 0, 1) * (0.25 + 0.75 * turn), 1800 + 3800 * turn, 0.08); });
}

const RAVENS = 5, SIZE = 1.45, SEATS = [[24, 40], [31, 66], [16, 78], [86, 34], [12, 118]], LEFT = 430, BACK = G.lava.to + 60;
function ravens(S, R) {
  const gone = S.started ? R.dt : 0, dt = S.started ? gone : clamp(R.now - (R.sat ?? R.now), 0, 0.05), clock = S.started ? R.t : R.now; R.sat = R.now; if (!R.birds) R.birds = flockOf(0).slice(0, RAVENS).map((b, i) => Object.assign(b, S.y > 60 ? { x: -40, y: S.y, far: true } : { x: SEATS[i][0], y: SEATS[i][1] }));
  const q = { x: 50 + (R.x - 50) * 0.5, y: R.y + (S.ended ? 0 : 26), r: 25 }, end = R.y > BACK;
  for (const [i, b] of R.birds.entries()) {
    let to = null, v = 96 + 14 * b.h; if (end && (b.far || b.y < R.y - 110)) Object.assign(b, { far: false, sit: false, x: i % 2 ? 126 : -26, y: R.y + 20 + 22 * i, z: 14, vx: i % 2 ? -60 : 60, vy: 60 });
    if (b.sit && !b.far && !(S.started && Math.hypot(b.x - R.x, b.y - R.y) < 26 + 12 * b.h)) { pottering(b, dt, clock, S.started ? [R.x, R.y] : null); continue; }
    else if (end || R.y < LEFT + 30 * i) { const a = R.t * (1.15 + 0.12 * b.h) + i * TAU / RAVENS + b.ph; to = [q.x + Math.cos(a) * q.r * 1.12, q.y + Math.sin(a) * q.r * 1.02, 12 + 6 * b.h]; }
    else { if (b.far || b.x < -28 || b.x > 128 || b.y < R.y - 110) { b.far = true; continue; } to = [b.x + (b.h > 0.5 ? 120 : -120), b.y - 40, 30]; }
    if (gone <= 0) continue; if (b.sit) { takeOff(b); snd(() => { play('wing2', { gain: 0.4, rate: 1.35 + 0.2 * b.h, pan: panAt(b.x) }); play('wing1', { delay: 0.1, gain: 0.3, rate: 1.6, pan: panAt(b.x) }); }); }
    flying(b, gone, R.birds, { to, v, quick: 4.6, land: null, along: S.down > 0 || S.ended || (!end && R.y > LEFT + 30 * i) ? 0 : S.speed || 0 });
  }
}
function drawRavens(g, R, shade, sx, sy, u, top, bottom) {
  const A = openPictures(PICS); if (!A.s.birds || !R.birds) return; for (const b of R.birds) { if (b.far || b.y < top - 30 || b.y - b.z > bottom + 10) continue; const { s } = lightAt(b.x, b.y); g.save(); if (shade) g.globalCompositeOperation = 'multiply'; g.translate(sx(b.x + (shade ? s[0] * 0.8 * b.z : 0)), sy(b.y + (shade ? s[1] * 0.8 * b.z : -b.z))); const k = SIZE * (1 + b.z / 90); drawChough(g, A.s, u * k, b, shade); g.restore(); }
}

const TALL_JET = 0.5;
function jet(R, id, x, y, k, few, wide = 1) {
  every(R, 'jet' + id, 400 * k * few, (h, h2) => { const a = TAU * h, w = Math.random(), big = w > 0.88, out = wide * (5 + 30 * h2 * w), vz = (16 + 54 * (1 - 0.6 * h2) * Math.random() ** 0.6) * k * (big ? 0.75 : 1); return { x: x + 1.6 * wide * Math.cos(a), y: y + 1.2 * wide * Math.sin(a), z: 0.5, vx: out * Math.cos(a) + 3, vy: 0.9 * out * Math.sin(a), vz, r: big ? 0.26 + 0.36 * h2 * h2 : 0.09 + 0.20 * w * w, life: Math.min(2.6, 0.25 + 2 * vz / 42), g: 42, drag: big ? 0.2 : 0.4, dot: 1, long: 0.04, cools: 1, spin: big ? 6 * h : null, kind: 'fire', tall: TALL_JET }; });
  every(R, 'glow' + id, 26 * k * few, (h, h2) => ({ x: x + 3 * wide * (h - 0.5), y, z: 1, vx: 10 * wide * (h - 0.5), vy: 4 * (h2 - 0.5), vz: (8 + 20 * h2) * k, r: 1.8 + 2.4 * h, life: 0.4 + 0.3 * h2, g: 30, drag: 0.6, faint: 0.30, grow: 0.8, kind: 'fire', tall: TALL_JET }));
  every(R, 'fume' + id, 9 * k * few, (h, h2) => ({ x: x + 5 * wide * (h - 0.5), y: y - 1, z: 6 + 16 * h2, vx: 6 + 6 * h, vy: 1, vz: 10 + 8 * h2, r: 2.6 + 3 * h, life: 1.5 + 1.2 * h2, g: 0, drag: 0.5, faint: 0.26, grow: 1.9, turn: 6 * h, kind: 'plume', tall: TALL_JET }));
}
const SPOUTS = [[22, 26, 0.0, 1.15], [70, 34, 0.05, 1.3], [36, 52, 0.12, 1.35], [80, 58, 0.18, 1.5], [18, 74, 0.25, 1.45], [63, 84, 0.31, 1.5], [34, 98, 0.38, 1.3]], JET = 0.9;
const wells = R => { const L = (R.jets || []).map((at, i) => { if (at == null) return null; const e = R.d - at, [x, y] = SPOUTS[i]; return [x, OVER + y, ss(0, 0.12, e) * Math.exp(-Math.max(0, e - JET) / 1.3)]; }).filter(q => q && q[2] > 0.02); if (G.river) L.push([(FOOT[0] + FOOT[1]) / 2, CLIFF.to + 2, 0.85 + 0.1 * Math.sin(R.d * 3.1)]); return L.slice(-8); };
function spouts(S, R) {
  if (R.y > OVER - 170 && R.y < FAR) every(R, 'pall', R.o.calm ? 3 : 7, (h, h2) => ({ x: 12 + 76 * h, y: OVER + 14 + (G.lava.wide - 20) * h2, z: 14 + 26 * Math.random(), vx: 5 * (h2 - 0.5), vy: 3, vz: 5, r: 7 + 7 * h2, life: 2.6 + h, g: 0, drag: 0.2, faint: 0.20, grow: 0.8, kind: h > 0.5 ? 'steam' : 'dust' }));
  const l = S.world.leap; if (l && R.jets == null) R.jets = SPOUTS.map(() => null); if (!R.jets) return; const few = R.o.calm ? 0.4 : 1;
  SPOUTS.forEach(([x, y, from, high], i) => {
    if (R.jets[i] == null) { if (!l || (l.p || 0) < from || S.y > OVER + y + 30) return; R.jets[i] = R.d; snd(() => { play('torch', { gain: 0.55, rate: 0.7 + 0.12 * i, pan: panAt(x) }); play('thud2', { gain: 0.35, rate: 0.5, pan: panAt(x) }); }); }
    const e = (R.d - R.jets[i]) / JET; if (e < 1) jet(R, i, x, OVER + y, Math.sin(Math.PI * Math.min(1, e * 1.15 + 0.1)) * high, few);
  });
}
const MOUTHS = HOLES.map(q => { const L = []; for (let i = 0; L.length < 26 && i < 400; i++) { const x = q.x0 + (q.x1 - q.x0) * hash(i * 3.3 + q.i), y = q.y0 + (q.y1 - q.y0) * hash(i * 7.9 + q.i * 5); if (rimAt(x, y) < -2 && x > -4 && x < 92) L.push([x, y]); } return L; });
function breath(S, R) {
  const few = R.o.calm ? 0.4 : 1; for (const q of HOLES) {
    if (q.y0 > R.y + 150 || q.y1 < R.y - 60) continue; const L = MOUTHS[q.i], big = Math.min(3, (q.y1 - q.y0) * (q.x1 - q.x0) / 900), one = h => L[Math.floor(h * L.length)]; if (!L.length) continue;
    every(R, 'up' + q.i, 13 * big * few, (h, h2) => { const [x, y] = one(h); return { x: x + 6 * (h2 - 0.5), y: y + 5 * (Math.random() - 0.5), z: -2, vx: 6 * (h2 - 0.4), vy: 3 * (h - 0.5), vz: 12 + 18 * h2, r: 0.10 + 0.18 * h * h2, life: 0.9 + 1.2 * h, g: 1, drag: 0.4, dot: 1, kind: 'fire', wave: 6 * h2 }; });
    every(R, 'mist' + q.i, 2.6 * big * few, (h, h2) => { const [x, y] = one(h); return { x, y, z: 0, vx: 4 + 4 * h2, vy: -1, vz: 6 + 5 * h2, r: 2.6 + 2.6 * h2, life: 2.2 + 1.4 * h, g: 0.2, drag: 0.3, faint: 0.27, grow: 2.0, turn: 6 * h, kind: 'plume' }; });
  }
  const d = rimAt(R.x, R.y); if (d < 40) R.lava = Math.max(R.lava, 1 - Math.max(0, d) / 46);
}
const PASS = 1.1, LAST_FOR = 4.2;
function chimneys(S, R) {
  if (R.y < G.vents[0][1] - 190) return; if (!R.vents) R.vents = G.vents.map(() => ({ at: null, k: 0, low: 0 })); const few = R.o.calm ? 0.35 : 0.7;
  G.vents.forEach(([x, y, high, by], i) => {
    const v = R.vents[i], mouth = y - 1.5; let k = 0;
    if (by) { if (v.at == null && S.started && !S.ended && R.y > y - 74 && R.y < y + 20) { v.at = R.d; snd(() => play('torch', { gain: 0.4, rate: 0.8 + 0.09 * i, pan: panAt(x) })); } if (v.at != null) k = high * 0.72 * Math.sin(Math.PI * clamp((R.d - v.at) / PASS, 0, 1)); }
    else if (R.end != null) { const e = R.d - R.end - 0.1 - 0.13 * (i - 5); if (v.at == null && e > 0) { v.at = R.d; snd(() => { play('torch', { gain: 0.6, rate: 0.62 + 0.07 * (i - 5), pan: panAt(x) }); play('thud2', { gain: 0.35, rate: 0.5, pan: panAt(x) }); }); } k = e > 0 ? high * 0.95 * ss(0, 0.35, e) * ss(LAST_FOR, LAST_FOR - 1.6, e) * (0.86 + 0.14 * Math.sin(R.d * 5 + i * 2)) : 0; }
    const [mx, my, wide] = (G.mouths || [])[i] || [x, mouth, 2], b = R.d * (0.55 + 0.35 * hash(i * 3.7)) + 9 * hash(i * 5.1), beat = Math.max(0, Math.sin(b * TAU)) ** 5 * (0.4 + 0.6 * hash(Math.floor(b) * 2.3 + i));
    v.k = k; v.low = 0.55 + 0.45 * beat + 0.10 * Math.sin(R.d * 7.3 + i * 2) + 0.08 * Math.sin(R.d * 11.9 + i); if (R.y < y - 170 || R.y > y + 80) return; if (k > 0.04) jet(R, 'v' + i, mx, my, k, few, 0.55 * wide / 2.4); if (!R.o.calm || k <= 0.04) { const q = 0.30 * (0.35 + beat) * (R.o.calm ? 0.5 : 1); every(R, 'low' + i, 34 * q, (h, h2) => { const a = TAU * h, vz = 7 + 34 * q * h2 + 5 * Math.random(); return { x: mx + 0.5 * wide * Math.cos(a), y: my + 0.4 * wide * Math.sin(a), z: 0.5, vx: (2 + 9 * h2) * Math.cos(a) + 1.5, vy: (2 + 8 * h2) * Math.sin(a), vz, r: 0.10 + 0.18 * h2, life: 0.3 + 2 * vz / 30, g: 30, drag: 0.4, dot: 1, long: 0.04, cools: 1, kind: 'fire', tall: 0.6 }; }); every(R, 'haze' + i, 1.6, (h, h2) => ({ x: mx + (h - 0.5), y: my, z: 1, vx: 4 + 4 * h2, vy: 1 + h, vz: 6 + 4 * h, r: 1.6 + 1.6 * h2, life: 1.6 + 1.2 * h, g: 0, drag: 0.4, faint: 0.22, grow: 2, turn: 6 * h, kind: 'plume', tall: 0.6 })); }
  });
}
function firelight(g, R, sx, sy, u) {
  if (!R.vents) return; const f = soft('fire'), w = soft('gold'); g.save(); g.globalCompositeOperation = 'lighter';
  G.vents.forEach(([x, y], i) => {
    const v = R.vents[i], k = v.k, low = v.low || 0; if (y < R.y - 80 || y > R.y + 170) return; const [mx, my, wide] = (G.mouths || [])[i] || [x, y - 1.5, 2], [px, py] = seat(R, x, y + 1), [qx, qy, z] = seat(R, mx, my), q = low + 0.8 * k; for (let j = 0; j < 4; j++) { const a = R.d * (1.1 + 0.5 * j) * (j % 2 ? 1 : -1) + j * 1.7 + i, d = 0.42 * wide * (0.4 + 0.6 * Math.sin(R.d * (2.1 + j) + j * 2 + i) ** 2); g.globalAlpha = Math.min(1, (0.16 + 0.34 * wav(R.d * (3 + j), i * 7 + j)) * q); dab(g, j % 2 ? w : f, sx(qx + d * Math.cos(a)), sy(qy + 0.5 + 0.6 * d * Math.sin(a)), (j % 2 ? 0.7 : 1.15) * wide * z * u, (j % 2 ? 0.5 : 0.85) * wide * z * u); }
    g.globalAlpha = Math.min(1, 0.09 * low + 0.30 * k); dab(g, f, sx(px), sy(py), (15 + 17 * Math.min(1, k)) * u, (12 + 14 * Math.min(1, k)) * u); if (k > 0.03) { g.globalAlpha = Math.min(1, 0.20 * k); dab(g, w, sx(px), sy(py), 13 * u, 10 * u); } }); g.restore();
}

const BOMBS = [[420, 118, 92], [1330, 112, 97], [1560, 118, 99], [1730, 112, 96], [2080, 118, 3], [2290, 112, 2], [2500, 120, 8]], FLIES = 1.25;
function bombs(S, R) {
  if (!S.started || S.ended) return;
  BOMBS.forEach(([y, a, x], i) => { let b = R.bombs[i]; if (!b) { if (S.y > y && S.y < y + 60) R.bombs[i] = b = { t: R.d, x, y: y + a }; else return; } const p = (R.d - b.t) / FLIES;
    if (p < 1) every(R, 'tail' + i, 46, (h, h2) => { const [bx, by, bz] = bombAt(b, p); return { x: bx + (h - 0.5), y: by, z: bz, vx: 3 * (h - 0.5), vy: 3 * (h2 - 0.5), vz: 1, r: h < 0.5 ? 0.14 + 0.2 * h2 : 0.9 + 1.2 * h2, life: 0.4 + 0.5 * h2, g: 3, dot: h < 0.5, faint: 0.4, kind: h < 0.5 ? 'fire' : 'ash' }; });
    else if (!b.down) { b.down = 1; bits(R, 30, (h, h2, j) => ({ x: b.x + 2 * (h - 0.5), y: b.y, z: 0.5, vx: 44 * (h - 0.5), vy: 30 * (hash(j * 3.1 + 1) - 0.5), vz: 5 + 22 * h2 * h2, r: j % 3 ? 0.14 + 0.24 * hash(j * 1.9) : 1.2 + 1.8 * h2, life: 0.5 + 0.6 * h2, g: 26, dot: j % 3, faint: 0.7, kind: j % 3 === 1 ? 'fire' : 'ash' })); snd(() => { play('thud1', { gain: 0.7, rate: 0.6, pan: panAt(b.x) }); play('stonebreak', { gain: 0.3, rate: 0.8, pan: panAt(b.x), delay: 0.03 }); }); } });
}
const bombAt = (b, p) => [b.x + (b.x < 50 ? -26 : 26) * (1 - p), b.y - 34 * (1 - p), 58 * (1 - p) * (1 + 1.1 * p)];
function drawBombs(g, R, sx, sy, u) {
  for (const b of Object.values(R.bombs)) { const p = (R.d - b.t) / FLIES; if (p < 0 || p > 5) continue; const e = p - 1, [x, y, z] = p < 1 ? bombAt(b, p) : [b.x + Math.sign(b.x - 50) * 2.2 * (1 - Math.exp(-4 * e)), b.y + 3.4 * (1 - Math.exp(-3.4 * e)), 0.5 + 2.6 * Math.max(0, Math.sin(Math.PI * Math.min(1, e / 0.28))) + 0.8 * Math.max(0, Math.sin(Math.PI * clamp((e - 0.28) / 0.18, 0, 1)))], hot = p < 1 ? 1 : 1 - ss(1, 4, p), r = 1.3 * (p > 4 ? 1 - ss(4, 5, p) : 1);
    if (p < 1) { g.globalAlpha = 0.5 * p; dab(g, soft('shade'), sx(b.x + (x - b.x) + z * 0.5), sy(y + z * 0.25), (2.6 - p) * u, (1.7 - 0.6 * p) * u); } g.globalAlpha = 1; const turn = p < 1 ? p * 6 : 6 + 2.4 * (1 - Math.exp(-3.4 * e)), shape = (k, m) => { g.beginPath(); for (let i = 0; i < 13; i++) { const a = i / 13 * TAU + turn, q = r * k * (0.62 + 0.5 * hash(i * 3.3 + m) + 0.2 * hash(i * 7.7 + m)); g[i ? 'lineTo' : 'moveTo'](sx(x + 1.15 * q * Math.cos(a)), sy(y - z + 0.85 * q * Math.sin(a))); } g.closePath(); g.fill(); };
    g.fillStyle = '#231a1a'; shape(0.86, 0); if (hot > 0.02) { g.globalAlpha = hot; g.fillStyle = '#ff7a1e'; shape(0.80, 0); g.fillStyle = '#ffc45e'; shape(0.5, 5); g.globalAlpha = 1; g.fillStyle = '#2c1713'; for (let i = 0; i < 5; i++) { const a = TAU * hash(i * 2.3 + 1) + turn, d = 0.6 * r * hash(i * 4.1) ** 0.5, w = r * (0.16 + 0.30 * hash(i * 5.9)); g.beginPath(); g.ellipse(sx(x + 1.1 * d * Math.cos(a)), sy(y - z + 0.8 * d * Math.sin(a)), w * 1.2 * u, w * 0.9 * u, a, 0, 7); g.fill(); }
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.28 * hot; dab(g, soft('fire'), sx(x), sy(y - z), 3.6 * r * u); g.globalCompositeOperation = 'source-over'; } }
  g.globalAlpha = 1;
}

const SHAPE = { cols: 4, lo: -13, hi: 17, eye: 215, pit: [PICS.x0, 1296, PICS.x1 - PICS.x0, 12.5, 624] };
export const CLIFF = { from: OVER + 1, to: OVER + 6, deep: 70 };
export const LEDGE = [-1, 0, 2, 3, 3.4, 2.2, -1, -4, -4.6, -3, -0.5, 0.5, 1.6, 2.4, 2.2, 1.4, 0.8, 0.4, 0, -0.6, -1, -2.5, -4.8, -4, -1.5, 1.8, 3, 2.6, 1, -1, -3, -2, 0.5, 1];
const FOOT_OF = [2.2, 1.4, -0.6, -1.2, 0.8, 2.6, 1.2, 4.5, 6.1, 3.7, 0.4, -1.4, 0.6, 2, 0.6, -1.6, -0.4, 1.8, 0.4, 0.8, 1.6, 2.3, 6.1, 3.9, 0.9, -1.1, -1.6, 0.8, 1.4, 0, 4.3, 3, -0.5, 0.6];
const WARP = { of: Float32Array.from(LEDGE.flatMap((v, i) => [v, FOOT_OF[i]])), over: OVER };
export const ledgeAt = x => { const s = clamp((x + 16) / 4, 0, 32.999), i = Math.floor(s); return lerp(LEDGE[i], LEDGE[i + 1], s - i); };
for (const y of G.river ? [CLIFF.from, CLIFF.to] : []) { const i = LINE.findIndex(p => p.y > y), a = LINE[i - 1], b = LINE[i]; if (a) LINE.splice(i, 0, Object.fromEntries(Object.keys(a).map(k => [k, lerp(a[k], b[k], (y - a.y) / (b.y - a.y))]))); }
const sunk = y => CLIFF.deep * clamp((y - CLIFF.from) / (CLIFF.to - CLIFF.from), 0, 1), dropped = p => p * (0.3 + 0.7 * p);
const noughtOf = S => { const l = S.world.leap; return l ? -CLIFF.deep * ss(0.06, 1, l.p || 0) : S.y > OVER ? -CLIFF.deep : 0; };
const over = S => { const l = S.world.leap; return l ? Math.max(0, sunk(S.y) - CLIFF.deep * dropped(l.p || 0)) : 0; };
const reliefHere = () => { const A = openPictures(PICS); return A.s.high ? reliefOf(PICS, A.s.high, SHAPE) : null; };
const seat = (R, x, y, z = 0) => { const it = reliefHere(); if (!it) return [x, y, 1]; const k = bigger(Math.max(0, it.high(x, y)) + z - sunk(y) - R.nought, SHAPE.eye); return [50 + (x - 50) * k, R.y + (y - R.y) * k, k]; };
const HEAD = 25;
export function seats(S, o, top, bottom) {
  const it = reliefHere(); if (!it) return null; const y0 = o.y + (o.stop ? o.stop.dy || 0 : 0), nought = noughtOf(S), far = S.world.up || 0, more = far > 0 ? over(S) / far : 0, near = (x, y, z) => bigger(Math.max(0, it.high(x, y)) + z + more * Math.min(z, far) - sunk(y) - nought, SHAPE.eye), top0 = near(o.x, y0, far), less = far > 0 ? clamp((y0 - top - HEAD * top0) / (far * top0), 0.1, 1) : 1, at = (x, y, z = 0) => { const k = near(x, y, z); return { x: 50 + (x - 50) * k, y: y0 + (y - z * less - y0) * k, k }; };
  return { at, up: S.world.up || 0, reach: [top - 14, bottom + 30 + (sunk(bottom + 30) + nought) * (bottom - y0) / SHAPE.eye], get her() { return at(o.x, o.y); } };
}
const boxOf = (g, top, bottom, sx, u) => { const T = (g.getTransform && g.getTransform()) || { a: 1, e: 0 }, x0 = Math.max(PICS.x0 - 30, (-T.e / T.a - sx(0)) / u), x1 = Math.min(PICS.x1 + 30, ((g.canvas.width - T.e) / T.a - sx(0)) / u); return [[x0, top, x1 - x0, bottom - top], T.a * u]; };
const DEEPS = { over: OVER, rafts: G.rafts || [], pits: HOLES.map(q => [q.x0 - 14 - 0.45 * Math.max(0, 50 - q.x0), q.y0 - 24, q.x1 + 14 + 0.45 * Math.max(0, q.x1 - 50), q.y1 + 50]) }, melt = () => { const P = openPictures(PICS).s, im = k => P[k] && P[k].im; return { stream: im('stream'), deep: im('deep'), sea: im('sea'), who: im('who') }; };
export function beneath(g, S, o, top, bottom, sx, sy, u) {
  if (bottom < LINE[0].y - 20) return; const R = runOf(S, o), [box, dots] = boxOf(g, top, bottom, sx, u); keep(() => { g.fillStyle = '#120807'; const a = Math.max(top, FROM - 60), b = Math.min(bottom, TO + 60); if (b > a) g.fillRect(sx(box[0]), sy(a), box[2] * u, (b - a) * u); lava(g, melt(), LINE, DEEPS, box, R.now, sx, sy, u, dots, streamAt(R), !!o.calm, wells(R)); }, null, []);
}
export function paint(g, S, o, A, M, top, bottom, sx, sy, u) {
  const it = reliefHere(); if (!it) return false; const R = runOf(S, o), [box, dots] = boxOf(g, top, bottom, sx, u); keepUp(it, R.now); ink(S, R); const over = [...R.ink].map(([i, c]) => ({ id: 'ink' + mod(i, 6), im: c, at: [PICS.x0, sheetTop(i), WIDTH, TALL + 2 / FINE], key: i + ':' + c.n }));
  const { cliff, foot, sideL, sideR } = openPictures(PICS).s, lain = (id, im, y, h, x = PICS.x0, w = WIDTH) => im && top < y + h + 60 && bottom > y - 40 && over.unshift({ id, im: im.im, at: [x, y, w, h], key: 1 });
  lain('sideL', sideL, 1970, 260, PICS.x0 - 8.4, 10); lain('sideR', sideR, 1970, 260, PICS.x1 - 1.6, 10);      lain('foot', foot, CLIFF.to, 13); lain('cliff', cliff, CLIFF.from, CLIFF.to - CLIFF.from + .3);
  const deep = (sunk(bottom + 60) + R.nought) / SHAPE.eye, less = (bottom - R.y) * deep, a = Math.max(0, Math.floor((top - 24 - M.y0) / M.strip)), b = Math.min(M.n - 1, Math.floor((bottom + 24 + less - M.y0) / M.strip)); for (let i = a; i <= b; i++) if (!A.g[i]) return false;
  it.draw(A.g, box, dots, [50, R.y], { up: [R.nought, CLIFF.from, CLIFF.to, CLIFF.deep], low: [-1e6, -1e6 + 1, 1e6, 1e6 + 1], rise: [-90, -89], more: [16 + Math.max(0, R.y - top) * Math.max(0, deep), 24 + less], tone: [1, 1, 0, 1], holes: true, edge: A.s.rim && A.s.rim.im, over, warp: WARP });
  g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(it.canvas, sx(box[0]), sy(top), box[2] * u, (bottom - top) * u); g.restore(); return true;
}

const TALL = 96, FINE = 7, WIDTH = PICS.x1 - PICS.x0, sheetTop = i => PICS.y0 + i * TALL - 1 / FINE, inkFor = (R, i) => { let c = R.ink.get(i); if (!c) { c = canvas(WIDTH * FINE, TALL * FINE + 2); c.q = c.getContext('2d'); R.ink.set(i, c); for (const k of R.ink.keys()) if (k < i - 3) R.ink.delete(k); } c.n = (c.n || 0) + 1; return c.q; };
const wav = (y, j) => { const i = Math.floor(y), k = y - i, e = k * k * (3 - 2 * k), h = (a, b) => hash(a * 1.37 + b * 7.1); return lerp(h(i, j), h(i + 1, j), e); }, rag = (y, j) => 0.55 * wav(y * 0.8, j) + 0.45 * wav(y * 2.3, j + 9);
const inked = S => !S.world.leap && !(S.world.up > 0.05) && !(S.y > OVER && S.y < FAR - 4);
function ink(S, R) {
  if (R.pit && typeof document !== 'undefined') { const p = R.pit; R.pit = null; pit(R, p); }
  const W = S.world, stop = S.ended && R.o.stop && !(S.down > 0) ? R.o.stop : null, X = stop ? R.x : S.x, Y = stop ? R.y : S.y, vx = stop ? 0 : S.vx || 0, v = stop ? stop.v0 * (stop.v ?? 1) : S.speed;
  if (typeof document === 'undefined' || !S.started || S.down > 0 || !inked(S) || !(S.speed > 4)) { if (R.mark && R.mark.w > 0.05) torn(R, R.mark); R.mark = null; R.fresh = []; return; }
  const a = R.mark, L = Math.hypot(vx, v) || 1; if (a && Y - a.y < 0.5) return;
  const ash = ashAt(X, Y), b = { x: X, y: Y, nx: stop ? 1 : v / L, ny: stop ? 0 : -vx / L, w: ash > 0.3 ? clamp((W.edge - 0.18) / 0.5, 0, 1) ** 0.8 : 0, ash, ice: ash > 0.3 ? 0 : W.ice, out: stop ? 0 : -Math.sign(R.turn) * clamp(Math.abs(R.turn) / 210, 0, 1), slip: stop ? ss(0.02, 0.3, stop.t || 0) : clamp(Math.abs((S.tx ?? S.x) - S.x) / 22, 0, 1) * clamp((S.turnA || 0) / 60, 0.35, 1), scrape: stop ? ss(0.05, 0.4, stop.t || 0) : 0, i: a ? a.i + 1 : Math.floor(Y * 7), from: a ? a.from : Y }; b.w *= ss(-0.5, 5, b.y - b.from); b.ice *= ss(-0.5, 4, b.y - b.from); if (a) { const l = Math.hypot(X - a.x, Y - a.y); b.w = clamp(b.w, a.w - 0.10 * l, a.w + 0.085 * l); } R.mark = b;
  if (!a || b.y - a.y > 9) return;
  const put = (a, b, how) => { for (let k = Math.floor((a.y - 9 - PICS.y0) / TALL); k <= Math.floor((b.y + 9 - PICS.y0) / TALL); k++) stroke(inkFor(R, k), a, b, sheetTop(k), how); };
  if (b.w <= 0.015 && !(R.fresh || []).length) { put(a, b); return; } (R.fresh ||= []).push([a, b]); R.fresh = R.fresh.filter(([a, b]) => { const done = Y - a.y > OPENS; put(a, b, done ? null : y => 0.2 + 0.8 * clamp((Y - y) / OPENS, 0, 1)); return !done; });
}
const OPENS = 5.5;
function torn(R, a) {
  const L = 6.5; for (let k = Math.floor((a.y - 9 - PICS.y0) / TALL); k <= Math.floor((a.y + 3 - PICS.y0) / TALL); k++) {
    const y0 = sheetTop(k), q = inkFor(R, k), at = (back, side) => [(a.x - (-a.ny) * back + a.nx * side - PICS.x0) * FINE, (a.y - a.nx * back + a.ny * side - y0) * FINE], n = 14; q.save(); q.globalAlpha = 1; q.globalCompositeOperation = 'destination-out'; q.fillStyle = '#000';
    for (const [m, dir] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) { q.beginPath(); for (let i = 0; i <= n; i++) { const p = i / n, w = (1 - p) ** 0.8 * (dir === m ? 9 : 1.2) * (0.7 + 0.6 * wav(a.y * 3 + i * 1.3, 51 + m + dir)); q[i ? 'lineTo' : 'moveTo'](...at(L * (1 - p) - 0.5, m * 1.0 + dir * Math.min(w, dir === m ? 9 : 1.05))); } const far = dir === m ? 14 : 1.05; q.lineTo(...at(-1.5, m + dir * far)); q.lineTo(...at(L, m + dir * far)); q.closePath(); q.fill(); }
    q.restore();
  }
}
const LATE = {}, dimmed = (c, K) => { const k = K.join() + c; return LATE[k] || (LATE[k] = '#' + K.map((q, i) => Math.round(parseInt(c.slice(1 + 2 * i, 3 + 2 * i), 16) * q).toString(16).padStart(2, '0')).join('')); };
const CUT = [[1, 1, 1], [0.58, 0.61, 0.68], [0.42, 0.46, 0.56]], LOOSE = [[1, 1, 1], [0.94, 0.90, 0.92], [0.84, 0.81, 0.90]], lightOf = y => (y < HIGH_SUN + 0.6 * (EVENING - HIGH_SUN) ? 0 : y < FAR ? 1 : 2);
function pit(R, [x, y]) {
  for (let k = Math.floor((y - 12 - PICS.y0) / TALL); k <= Math.floor((y + 14 - PICS.y0) / TALL); k++) {
    const q = inkFor(R, k), y0 = sheetTop(k), e = (dx, dy, rx, ry, c, al) => { q.save(); q.translate((x + dx - PICS.x0) * FINE, (y + dy - y0) * FINE); q.scale(rx * FINE, ry * FINE); const f = q.createRadialGradient(0, 0, 0, 0, 0, 1); f.addColorStop(0, `rgba(${c},${al})`); f.addColorStop(0.62, `rgba(${c},${al * 0.8})`); f.addColorStop(1, `rgba(${c},0)`); q.globalAlpha = 1; q.fillStyle = f; q.fillRect(-1, -1, 2, 2); q.restore(); };
    e(0, 1, 6.4, 10, '255,244,240', 0.55); e(0.5, 1.5, 4.0, 7.6, '96,98,166', 0.42); for (const s of [-1, 1]) { e(s * 1.05, 2, 0.75, 8.2, '70,74,146', 0.55); e(s * 1.05 - 0.5, 1.6, 0.4, 6.0, '255,250,246', 0.35); }
    for (let i = 0; i < 46; i++) { const a = hash(i * 3.1) * TAU, d = 0.8 + 1.1 * hash(i * 5.7), r = 0.12 + 0.34 * hash(i * 7.9) ** 2; e(5.2 * d * Math.cos(a), 1 + 8.4 * d * Math.sin(a), r, r, '255,248,244', 0.95); e(5.2 * d * Math.cos(a) + r, 1 + 8.4 * d * Math.sin(a) + r * 0.7, r, r * 0.7, '96,98,166', 0.5); }
  }
}
function stroke(q, a, b, y0, open = null) {
  const ix = x => (x - PICS.x0) * FINE, iy = y => (y - y0) * FINE; let s = b.i * 13 % 9973; const rnd = () => (s = (s * 48271 + 11) % 2147483647) / 2147483647, seg = Math.hypot(b.x - a.x, b.y - a.y), an = Math.atan2(b.nx, -b.ny); for (let i = 0; i < 4; i++) rnd();
  const lay = (s0, s1, t0, t1, c, k = 1, e = 0.12) => { if (k < 0.02) return; q.globalAlpha = Math.min(1, k); q.fillStyle = lit(c); q.beginPath(); q.moveTo(ix(a.x + a.nx * s0 + a.ny * e), iy(a.y + a.ny * s0 - a.nx * e)); q.lineTo(ix(a.x + a.nx * s1 + a.ny * e), iy(a.y + a.ny * s1 - a.nx * e)); q.lineTo(ix(b.x + b.nx * t1 - b.ny * e), iy(b.y + b.ny * t1 + b.nx * e)); q.lineTo(ix(b.x + b.nx * t0 - b.ny * e), iy(b.y + b.ny * t0 + b.nx * e)); q.closePath(); q.fill(); };
  const late = b.y > TO - 10, lit = late && b.ash > 0.3 ? c => dimmed(c, [0.80, 0.77, 0.87]) : c => c;
  const spot = (x, y, r, c, al, k = 1.4, w = 0) => { q.globalAlpha = al; q.fillStyle = lit(c); q.beginPath(); q.ellipse(ix(x), iy(y), r * FINE, r * k * FINE, w, 0, 7); q.fill(); };
  if (b.ice > 0) {
    const w = p => 1.0 + 3.6 * p.slip, n = 13; for (let i = 0; i < n; i++) { const c = i / (n - 1) * 2 - 1 + 0.10 * (hash(i * 5.3) - 0.5), k = wav(b.y * 0.22 + i * 7.3, i + 3), edge = Math.abs(Math.abs(c) - 1) < 0.12 ? 1 : 0.5 + 0.5 * b.slip; if (k < 0.42 - 0.3 * edge) continue; const d = c * w(a), e = c * w(b), r = (0.03 + 0.09 * hash(i * 3.1) ** 2) * (0.5 + k), al = (k - 0.1) * edge * b.ice; lay(d - r, d + r, e - r, e + r, '#f3f8ff', 0.72 * al, 0); lay(d + r, d + r + 0.10, e + r, e + r + 0.10, '#3f66b4', 0.30 * al, 0); }
    lay(-w(a), w(a), -w(b), w(b), '#eaf2ff', 0.13 * b.ice * (0.3 + b.slip), 0); for (let i = 0, m = seg * (1 + 9 * b.slip); i < m; i++) if (rnd() < m - i) { const c = 2 * rnd() - 1; spot(b.x + b.nx * c * w(b) * 1.15, b.y + b.ny * c * w(b) * 1.15 - seg * rnd(), 0.05 + 0.13 * rnd() ** 2, '#f3f8ff', 0.5 * b.ice * rnd(), 1.5 + rnd(), an); } return;
  }
  const far = (p, sd, y) => (open ? open(p.y) : 1) * p.w * (1.9 + 7.4 * Math.max(0, sd * p.out) ** 1.1) * (0.72 + 0.34 * rag(y * 0.35 + sd * 40, 3 + sd) + 0.24 * (wav(y * 4.1 + sd * 9, 21 + sd) - 0.4)), mid = k => { const o = {}; for (const n of ['x', 'y', 'nx', 'ny', 'w', 'out']) o[n] = lerp(a[n], b[n], k); return o; }, ln = b.out;
  if (b.ash <= 0.3 && b.w <= 0.015) {
    const lean = Math.abs(b.out), pack = 0.45 + 0.75 * ss(0.25, 0.7, wav(b.y * 0.11, 77)), k0 = (1 - b.ice) * ss(-0.5, 5, b.y - b.from), day = lightOf(b.y), cut = c => dimmed(c, CUT[day]), up = c => dimmed(c, LOOSE[day]);
    for (const sd of [-1, 1]) {
      const big = sd * b.out > 0 ? 1 : 0.35, c0 = sd * (1 + 0.1 * lean), w = 0.075 + 0.035 * rag(b.y * 1.7, sd + 4) + (0.05 + 0.26 * big) * lean * (0.7 + 0.6 * wav(b.y * 1.1, sd + 11)), k = k0 * Math.min(1, pack + lean), o1 = Math.sign(b.out) || sd; lay(c0 - w, c0 + w, c0 - w, c0 + w, cut('#8ea3c4'), 0.62 * k); lay(c0 - w, c0 - w * 0.2, c0 - w, c0 - w * 0.2, cut('#5d75a0'), 0.55 * k); lay(c0 + w, c0 + w + 0.05 + 0.07 * lean, c0 + w, c0 + w + 0.05 + 0.07 * lean, up('#fff1e6'), (0.42 + 0.4 * lean) * k * (0.5 + 0.7 * wav(b.y * 1.9, sd + 21)));
      if (lean > 0.06) {
        const m = Math.min(40, seg * (4 + 30 * lean) * big); for (let i = 0; i < m; i++) if (rnd() < m - i) { const f = -Math.log(1 - 0.95 * rnd()) * (0.25 + 1.3 * lean), d = c0 + o1 * (w + f), q = rnd(), px = lerp(a.x, b.x, q), py = lerp(a.y, b.y, q), r = 0.04 + 0.15 * rnd() ** 3 + 0.04 * lean; spot(px + b.nx * d + r * 0.7, py + b.ny * d + r * 0.4, r, cut('#7288b2'), 0.34 * k, 1.2, an); spot(px + b.nx * d, py + b.ny * d, r, rnd() < 0.4 ? up('#fff3ea') : up('#e9eefa'), (0.45 + 0.45 * rnd()) * k, 1 + 0.7 * rnd(), an); }
      }
    }
    if (b.scrape > 0) { const n = 22, wide = (p, sd) => (1 + 4.2 * p.scrape) * (0.62 + 0.66 * rag(p.y * 1.6 + sd * 31, 41 + sd)), L0 = wide(a, -1), R0 = wide(a, 1), L1 = wide(b, -1), R1 = wide(b, 1), w = (L1 + R1) / 2, sway = (p, i) => 0.7 * (wav(p.y * 0.55 + i * 2.9, 61 + i) - 0.5); for (const [m, al] of [[1, 0.16], [0.78, 0.14], [0.5, 0.12]]) lay(-L0 * m, R0 * m, -L1 * m, R1 * m, cut('#aebcd6'), al * b.scrape, 0); for (let i = 0; i < n; i++) { const c = (i + hash(i * 5.3)) / n * 2 - 1, v = wav(b.y * 1.3 + i * 7.3, i + 3) - 0.48; if (v > 0) { const t = 0.025 + 0.05 * hash(i * 3.3), d = c * (c < 0 ? L0 : R0) + sway(a, i), e = c * (c < 0 ? L1 : R1) + sway(b, i); lay(d - t, d + t, e - t, e + t, i % 2 ? up('#fdf4ee') : cut('#7f95bd'), 1.3 * v * b.scrape, 0); } } for (let i = 0; i < 10; i++) { const d = (rnd() < 0.5 ? -1 : 1) * (w + 0.5 * rnd() ** 2), r = 0.05 + 0.16 * rnd() ** 2; spot(b.x + d, b.y - seg * rnd(), r, up('#e9eefa'), 0.7 * b.scrape * rnd(), 1, 0); } return; }
    if (b.slip > 0.45) { const n = 9; for (let i = 0; i < n; i++) { const c = (i / (n - 1) * 2 - 1) * 0.9 + 0.1 * (hash(i * 5.3) - 0.5), v = wav(b.y * 0.3 + i * 7.3, i + 3) - 0.35; if (v > 0) { lay(c - 0.03, c + 0.03, c - 0.03, c + 0.03, i % 2 ? up('#fdf4ee') : cut('#7f95bd'), 0.5 * v * (b.slip - 0.45) * k0, 0); } } }
    return;
  }
  if (b.w > 0.015) {
    const n = Math.max(1, Math.ceil(seg / 0.35)), P = [...Array(n + 1)].map((_, i) => { const p = mid(i / n); return { ...p, l: -far(p, -1, p.y), r: far(p, 1, p.y) }; }), band = (f, g, c, k) => { q.globalAlpha = k; q.fillStyle = lit(c); q.beginPath(); P.forEach((p, i) => { const d = f(p), e = i ? i === n ? 0.12 : 0 : -0.12; q[i ? 'lineTo' : 'moveTo'](ix(p.x + p.nx * d - p.ny * e), iy(p.y + p.ny * d + p.nx * e)); }); for (let i = n; i >= 0; i--) { const p = P[i], d = g(p), e = i ? i === n ? 0.12 : 0 : -0.12; q.lineTo(ix(p.x + p.nx * d - p.ny * e), iy(p.y + p.ny * d + p.nx * e)); } q.closePath(); q.fill(); };
    const thin = 0.25 + 0.75 * ss(0.05, 0.4, b.ash);
    band(p => p.l * 1.22 - 0.15, p => p.r * 1.22 + 0.15, '#6f707c', 0.30 * thin); band(p => p.l * 1.05, p => p.r * 1.05, '#a9aebd', 0.55 * thin); band(p => p.l * 0.94, p => p.r * 0.94, '#cdd4e3', 0.72 * thin); band(p => p.l * 0.76, p => p.r * 0.76, '#e3e9f4', 0.66 * thin); band(p => p.l * 0.52, p => p.r * 0.52, '#f1f4fa', 0.6 * thin);
    band(p => p.l - 0.05, p => p.l + 0.10 + 0.24 * wav(p.y * 3, 5), '#7484b2', 0.6 * b.w); band(p => p.r - 0.02, p => p.r + 0.12 + 0.2 * wav(p.y * 3, 6), '#17161b', 0.5 * b.w);
    if (!open) for (let i = 0, m = Math.min(46, seg * (7 + 20 * Math.abs(ln))); i < m; i++) if (rnd() < m - i) { const k = rnd(), sd = rnd() < 0.5 + 0.42 * Math.sign(ln) * Math.min(1, Math.abs(ln) * 4) ? 1 : -1, p = mid(k), e = far(p, sd, p.y), d = sd * (e * 0.96 - (0.5 + 1.3 * Math.abs(ln)) * Math.log(1 - rnd() * 0.97)); spot(p.x + p.nx * d, p.y + p.ny * d, 0.05 + 0.20 * rnd() ** 3, rnd() < 0.3 ? '#b9c6e2' : '#f4f7ff', 0.45 + 0.5 * rnd(), 1 + rnd(), an + rnd() * 1.2 - 0.6); }
    if (!open) for (let i = 0; i < Math.min(46, seg * 17); i++) { const p = mid(rnd()), sd = rnd() < 0.5 ? -1 : 1, f = rnd(), d = sd * far(p, sd, p.y) * (i % 3 ? 0.55 + 0.5 * f : f), k = wav(p.y * 0.5 + 9 * sd, 31); spot(p.x + p.nx * d, p.y + p.ny * d, 0.04 + 0.12 * rnd() ** 2, i % 4 ? '#55525b' : '#8b8a96', (0.18 + 0.5 * rnd()) * (0.4 + 0.9 * k), 1.4 + (i % 3 ? 2 : 7) * rnd(), an); }
  }
  for (const sd of [-1, 1]) { const c = sd, w = p => 0.16 + 0.34 * p.w; if (b.w < 0.75) { const v = wav(b.y * 0.9, sd + 7), e = 0.13 + 0.09 * v; lay(c - e, c + e * 0.9, c - e, c + e * 0.9, '#b9bac6', (0.45 + 0.45 * v) * (1 - b.w)); lay(c + e * 0.9, c + e * 0.9 + 0.17, c + e * 0.9, c + e * 0.9 + 0.17, '#1b1a1f', 0.45 * (1 - b.w)); } if (b.w > 0.02) { lay(c - w(a), c + w(a) * 0.6, c - w(b), c + w(b) * 0.6, '#93a3c8', (0.30 + 0.45 * wav(b.y * 0.7, sd + 41)) * b.w); lay(c + w(a) * 0.6, c + w(a) * 0.6 + 0.2, c + w(b) * 0.6, c + w(b) * 0.6 + 0.2, '#ffffff', b.w); } }
}
export const bare = S => !!S.started;

function edge(g, S, R, sx, sy, u) {
  const q = S.world.tap; if (q && !S.ended) { const t = tapClock(S, q); R.lip = [0.20 * ss(-2.6, -1.4, t) + 0.35 * ss(-1.3, -0.4, t) + 0.75 * Math.exp(-(((Math.min(t, -0.06) + 0.06) / 0.2) ** 2)), R.d]; } if (!R.lip) return; const k = R.lip[0] * ss(0.55, 0, R.d - R.lip[1]), f = soft('fire'), w = soft('pink'); if (k < 0.03) return;
  g.save(); g.globalCompositeOperation = 'lighter'; for (let x = 4; x <= 92; x += 3) { const j = ledgeAt(x), y = OVER - 2.2 + j, e = ss(0, 16, x) * ss(98, 80, x) * clamp(0.62 - 0.2 * j + 0.3 * Math.sin(x * 0.57), 0.12, 1.25); g.globalAlpha = Math.min(1, 0.15 * k * e); dab(g, f, sx(x), sy(y - 1.5), 6 * u, 5.5 * u); g.globalAlpha = Math.min(1, 0.11 * k * e); dab(g, w, sx(x), sy(y), 2.2 * u, 1.1 * u); } g.restore();
}
function pall(g, R, top, bottom, sx, sy, u) {
  const k = (CLIFF.deep + R.nought) / CLIFF.deep; if (k < 0.02 || bottom < CLIFF.from || !reliefHere()) return; const y = Math.max(seat(R, 50, CLIFF.to)[1], R.y + (OVER + 2 - R.y) * bigger(-R.nought, SHAPE.eye) + 6), a = 0.30 * k, q = g.createLinearGradient(0, sy(y - 6), 0, sy(y + 14)); q.addColorStop(0, 'rgba(110,72,104,0)'); q.addColorStop(1, `rgba(110,72,104,${a.toFixed(3)})`); g.fillStyle = q; const x0 = sx(-80), x1 = sx(180); g.fillRect(x0, sy(Math.max(top - 2, y - 6)), x1 - x0, sy(bottom + 4) - sy(Math.max(top - 2, y - 6)));
}
const LIP = [-7, 22];
function brink(g, R, top, bottom, sx, sy, u) {
  const { lip } = openPictures(PICS).s; if (!lip || bottom < OVER + LIP[0] - 5) return; const it = reliefHere(), k = it ? bigger(it.high(50, OVER - 4) - R.nought, SHAPE.eye) : 1, x = 50 + (PICS.x0 - 50) * k, y = R.y + (OVER + LIP[0] - R.y) * k; if (y + LIP[1] * k < top) return;
  const deep = it ? (CLIFF.deep + R.nought) / CLIFF.deep : 0, y1 = y - LIP[0] * k; if (deep > 0.02) { const q = g.createLinearGradient(0, sy(y1 - 7), 0, sy(y1 + 24)); q.addColorStop(0, 'rgba(18,6,14,0)'); q.addColorStop(0.3, `rgba(18,6,14,${(0.42 * deep).toFixed(3)})`); q.addColorStop(1, 'rgba(18,6,14,0)'); g.fillStyle = q; g.fillRect(sx(-80), sy(y1 - 7), sx(180) - sx(-80), 31 * u); }
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(lip.im, sx(x), sy(y), WIDTH * k * u, LIP[1] * k * u);
}
const streamAt = R => (reliefHere() ? { eye: [50, R.y], far: SHAPE.eye, up: [R.nought, CLIFF.from, CLIFF.to, CLIFF.deep] } : null), pourAt = R => { const h = streamAt(R); return h && { ...h, eye: [65, R.y], up: [R.nought, CLIFF.from, Math.max(CLIFF.to + 5, R.y + (OVER + 7 - R.y) * (SHAPE.eye + CLIFF.deep + R.nought) / (SHAPE.eye + R.nought)), CLIFF.deep] }; }, sidesAt = y => { const p = LINE.find(p => p.y > y); return [p.x - p.h, p.x + p.h]; }, EDGE = G.river ? sidesAt(OVER) : [], FOOT = G.river ? sidesAt(CLIFF.to + 1) : [];
function pour(g, R, top, bottom, sx, sy, u, dots) {
  if (bottom < OVER - 10 || top > CLIFF.to + 40) return; const [a, b] = EDGE, A = seat(R, a, OVER + LIP[0]), B = seat(R, b, OVER + LIP[0]), C = seat(R, FOOT[0], CLIFF.to + 3), D = seat(R, FOOT[1], CLIFF.to + 3), E = seat(R, (a + b) / 2, OVER), x0 = Math.min(A[0], C[0]) - 22, x1 = Math.max(B[0], D[0]) + 6, y0 = A[1] - 1, y1 = Math.max(C[1], E[1] + 2) + 16, down = C[1] - E[1]; g.save();
  if (!again(g, [x0, y0, x1 - x0, y1 - y0], R.now, sx, sy, u, dots, pourAt(R)) && down > 0) {
    plunge(g, melt().stream, [seat(R, a, OVER), seat(R, b, OVER), D, C].map(p => [sx(p[0]), sy(p[1])]), R.now);
  }
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.20 + 0.04 * wav(R.d * 1.7, 90); dab(g, soft('fire'), sx(E[0]), sy(E[1]), 13 * E[2] * u, 7 * E[2] * u); if (down > 1) { g.globalAlpha = 0.34 * ss(1, 9, down); dab(g, soft('fire'), sx((C[0] + D[0]) / 2), sy(C[1]), 9 * u, 5 * u); } g.restore();
}
export function shadeIn(S) {
  const R = RUNS.get(S); if (!R || !R.on || rimAt(S.x, S.y) > 24) return null; return g => { const T = g.getTransform(), [B, sx, sy] = R.on; g.setTransform(B); g.beginPath(); g.rect(-1e4, -1e4, 3e4, 3e4); for (const q of HOLES) if (q.y0 < R.y + 60 && q.y1 > R.y - 60) { q.P.forEach(([x, y], i) => { const [X, Y] = seat(R, x, y); g[i ? 'lineTo' : 'moveTo'](sx(X), sy(Y)); }); g.closePath(); } g.setTransform(T); g.clip('evenodd'); };
}
const DRIFT = { long: 192, of: [[58, 1, 0.62, 1], [37, 1.55, 0.46, -1]] }; let BLOWN = null;
function streams(g, R, top, bottom, sx, sy, u) {
  const im = openPictures(PICS).s.drift; if (!im || fastAt(top) + fastAt(bottom) + fastAt(R.y) < 0.02) return; const T = g.getTransform(), f = 0.6 * T.a, w = WIDTH, W = Math.ceil(w * u * f), H = Math.ceil((bottom - top) * u * f); if (!(W > 1 && H > 1)) return; if (!BLOWN) BLOWN = canvas(16, 16); if (BLOWN.width < W || BLOWN.height < H) { BLOWN.width = Math.max(BLOWN.width, W); BLOWN.height = Math.max(BLOWN.height, H); }
  const q = BLOWN.getContext('2d'), n = 12; q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, BLOWN.width, BLOWN.height); q.setTransform(u * f, 0, 0, u * f, -PICS.x0 * u * f, -top * u * f); q.imageSmoothingEnabled = true;
  for (const [v, big, a, way] of DRIFT.of.slice(0, R.o.calm ? 1 : 2)) { const L = DRIFT.long * big, on = mod(R.d * v * (R.o.calm ? 0.5 : 1), L), side = 5 * Math.sin(R.d * 0.5 + big) - (big - 1) * 36; q.save(); if (way < 0) { q.translate(100, 0); q.scale(-1, 1); } q.globalAlpha = a * (0.88 + 0.12 * Math.sin(R.d * 0.8 + big)); for (let y = Math.floor((top - on) / L) * L + on; y < bottom; y += L) q.drawImage(im.im, PICS.x0 + side, y, w * big, L); q.restore(); }
  const m = q.createLinearGradient(0, top, 0, bottom); for (let i = 0; i <= n; i++) m.addColorStop(i / n, `rgba(0,0,0,${fastAt(top + (bottom - top) * i / n).toFixed(3)})`); q.globalCompositeOperation = 'destination-in'; q.globalAlpha = 1; q.fillStyle = m; q.fillRect(PICS.x0 - 1, top - 1, w + 2, bottom - top + 2);
  g.save(); g.imageSmoothingEnabled = true; g.drawImage(BLOWN, 0, 0, W, H, sx(PICS.x0), sy(top), W / f, H / f); g.restore();
}
function flown(g, S, R, sx, sy, u) {
  if (!S.world.leap) return; const h = (S.world.up || 0) + over(S), f = ss(0.5, 4, h); if (!(f > 0)) return; const [ax, ay] = falls(S), far = Math.min(0.14 * h, 9) / (Math.hypot(ax, ay) || 1), [px, py, k] = seat(R, R.x + far * ax, R.y + far * ay), q = (1 + 0.004 * h) * k * u, X = sx(px), Y = sy(py);
  g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = f * lerp(0.9, 0.66, ss(8, 60, h)); const im = soft('shade'); dab(g, im, X, Y - 0.5 * q, 4.4 * q, 4.8 * q); for (const sd of [-1, 1]) dab(g, im, X + 1.7 * sd * q, Y + 1.5 * q, 1.2 * q, 9 * q); g.restore();
}
export function ground(g, S, o, top, bottom, sx, sy, u) {
  const R = runOf(S, o); SPRAY.amount = 0; SPRAY.light = R.y > TO - 60 ? '190,188,216' : null;
  keep(() => {
    if (R.lava > 0 && !o.calm) { g.save(); g.globalCompositeOperation = 'lighter'; const f = soft('fire'); for (let i = 0; i < LINE.length; i += 13) { const p = LINE[i]; if (p.y < top - 30 || p.y > bottom + 30) continue; g.globalAlpha = 0.055 * (0.5 + 0.5 * Math.sin(R.now * (1.3 + hash(i)) + i)); const [px, py, k] = seat(R, p.x, p.y); dab(g, f, sx(px), sy(py), 27 * k * u, 30 * k * u); } g.restore(); }
    drawRavens(g, R, true, sx, sy, u, top, bottom); R.on = [g.getTransform ? g.getTransform() : null, sx, sy, u]; streams(g, R, top, bottom, sx, sy, u); pall(g, R, top, bottom, sx, sy, u); brink(g, R, top, bottom, sx, sy, u); pour(g, R, top, bottom, sx, sy, u, boxOf(g, top, bottom, sx, u)[1]);
    if (!reliefHere()) { ink(S, R); g.save(); g.imageSmoothingEnabled = true; for (const [i, c] of R.ink) { const y = sheetTop(i); if (y < bottom && y + TALL > top) g.drawImage(c, sx(PICS.x0), sy(y), WIDTH * u, (TALL + 2 / FINE) * u); } g.restore(); }
    firelight(g, R, sx, sy, u); edge(g, S, R, sx, sy, u); flown(g, S, R, sx, sy, u);
  }, null, []);
}

const FLAG = G.flag || { p: 12, of: [], s: [] }, CLOTH = 2, SHEETS = new Map(), TALL_ = 12.8;
const sheet = (im, key, small, paint) => { let c = SHEETS.get(key); if (c) { SHEETS.delete(key); SHEETS.set(key, c); return c; } if (SHEETS.size > 11) SHEETS.delete(SHEETS.keys().next().value); c = canvas(im.width / small, im.height / small); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height); paint(x, c); c.small = small; SHEETS.set(key, c); return c; };
const round = (c, n) => c.map(v => Math.round(v / n) * n), dyed = (x, c, how, col) => { x.globalCompositeOperation = how; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); };
const inLight = (im, T, glow) => { const t = round(T, 0.05), k = Math.round(glow * 4) / 4; return sheet(im, 'lit' + t + k, 1, (x, c) => { dyed(x, c, 'multiply', rgb(t.map(v => 255 * Math.min(1, v)))); if (k) dyed(x, c, 'soft-light', `rgba(255,150,60,${0.55 * k})`); x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0, c.width, c.height); }); };
const inShade = (im, col) => { const t = round(col, 16); return sheet(im, 'shade' + t, 3, (x, c) => dyed(x, c, 'source-in', rgb(t))); };
const bit = (g, im, k, u) => { const [x, y, w, h, a, b] = FLAG.s[FLAG.of[k]], q = im.small || 1; g.drawImage(im, x / q, y / q, w / q, h / q, a * u, b * u, w / FLAG.p * u, h / FLAG.p * u); };
const REACH = 3.5;
function brush(S, R) { if (!S.started || S.down > 0 || S.world.leap) return; S.gates.forEach((q, i) => { if (Math.abs(q.y - S.y) > 1.5 || q.y - S.y < -1.2) return; postsOf(q).forEach(([x], j) => { const d = x - S.x, k = i + ':' + j; if (Math.abs(d) < REACH && !R.brush[k] && !(q.hit && q.hit.i === j)) { R.brush[k] = { at: R.d, to: Math.sign(d) || 1, k: 0.35 + 0.65 * ss(REACH, 1.5, Math.abs(d)) }; snd(() => play('swish', { gain: 0.16, rate: 1.5, pan: panAt(x) })); } }); }); }
const brushed = (R, i, j) => { const b = R.brush[i + ':' + j], e = b ? R.d - b.at : 9; if (e > 1.7) return null; const w = b.k * ss(0, 0.07, e) * Math.exp(-2.9 * e) * Math.cos(12.5 * e); return { ax: 0.46 * b.to * w, ay: 0.34 * w }; };
export function gate(g, S, q, { u, sx, sy, tilt, lean }) {
  const R = RUNS.get(S), A = openPictures(PICS).s.flag; if (!R || !A) return; const N = gateNow(S, q), i = S.gates.indexOf(q), Q = R.q[i] || (R.q[i] = { n: N.next ? 1 : 0, at: R.d}), dt = clamp(R.d - Q.at, 0, 0.1); Q.at = R.d; Q.n += ((N.next ? 1 : 0) - Q.n) * (1 - Math.exp(-dt * 8));
  const { s, c } = lightAt(q.x, q.y), T = tintAt(q.x, q.y), dusk = ss(DUSK - 130, DUSK - 10, q.y), r = riverX(q.y), warm = dusk * (r == null ? 0.5 : ss(70, 14, Math.abs(q.x - r))), im = inLight(A.im, T, warm), dark = inShade(A.im, c);
  const posts = postsOf(q).map(([x, y], j) => {
    const [px, py, k] = seat(R, x, y), a = downOf(S, q, j) || lean(j) || (q.hit && q.hit.i === j ? poleTilt(q.hit, S.time) : null) || brushed(R, i, j);

    return { x, y, X: sx(px), Y: sy(py), u: u * k * (1 + 0.08 * Q.n), j, a, m: clothAt(N, q, R.d, j), was: clothWas(N, q, j) };
  });
  const cloth = (g, im, p) => { if (!p.was) return bit(g, im, CLOTH + p.m, p.u); const a = g.globalAlpha; g.globalAlpha = a * Math.min(1, 2 * p.was[1]); bit(g, im, CLOTH + p.was[0], p.u); g.globalAlpha = a * Math.min(1, 2 - 2 * p.was[1]); bit(g, im, CLOTH + p.m, p.u); g.globalAlpha = a; }, turned = (g, a) => { if (!a) return; const [tx, ty] = topOf(a); g.rotate(Math.atan2(tx, -ty)); g.scale(1, Math.max(0.12, Math.hypot(tx, ty))); };
  g.save(); g.globalCompositeOperation = 'multiply'; for (const p of posts) { g.globalAlpha = 0.34; dab(g, soft('shade'), p.X + 0.3 * p.u, p.Y + 0.2 * p.u, 1.5 * p.u, 0.8 * p.u); } g.restore();
  const xs = posts.map(p => (p.X - sx(0)) / u), y0 = R.y + (Math.min(...posts.map(p => p.Y)) - sy(R.y)) / u; shaded(g, R, [Math.min(...xs) - 9, y0 - 8, Math.max(...xs) + 10 + 15 * s[0], y0 + 6 + 15 * s[1]], sx, sy, u, g => { g.globalCompositeOperation = 'source-over'; for (const p of posts) {
    const flat = p.a && p.a.flat ? p.a.flat : 0, up = p.a ? Math.max(0.1, Math.cos(p.a.ax || 0) * Math.cos(p.a.ay || 0)) : 1, over = p.a && !flat ? Math.sin(p.a.ax || 0) : 0, al = 0.92;
    if (flat < 0.98) { g.save(); g.globalAlpha = al * (1 - flat); g.translate(p.X, p.Y); g.transform(1, 0, -s[0] * up - over, -s[1] * up, 0, 0); bit(g, dark, p.j % 2, p.u); cloth(g, dark, p); g.restore(); } if (flat > 0.02) { g.save(); g.globalAlpha = al * flat; g.translate(p.X + 0.5 * p.u, p.Y + 0.6 * p.u); turned(g, p.a); bit(g, dark, p.j % 2, p.u); cloth(g, dark, p); g.restore(); }
  } });
  if (dusk > 0 && Q.n > 0.02 && !q.state) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.14 * dusk * Q.n; const [px, py] = seat(R, q.x, q.y); dab(g, soft('fire'), sx(px), sy(py - 4), 11 * u, 9 * u); g.restore(); }
  for (const p of posts) {
    if (p.a && p.a.lay > 0) { g.save(); g.translate(p.X, p.Y); snowUp(g, p.u, p.a, TALL_, i * 7 + p.j * 3); g.restore(); } g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.translate(p.X, p.Y); if (tilt) tilt(p.X, p.Y); turned(g, p.a); bit(g, im, p.j % 2, p.u); cloth(g, im, p); g.restore();
  }
}
const FRONT = 0.4;
function drawBits(g, R, behind, sx, sy, u, top, bottom) {
  const dots = new Map(), [hx, hy] = seat(R, R.x, R.y);
  for (const b of R.bits) {
    const [x, y, z, p] = bitAt(b, R.d), tall = b.tall ?? 1; if (p >= 1 || p < 0 || y - z < top - 8 || y - z > bottom + 8 || (R.z == null ? b.y - R.y > -FRONT : z - sunk(y) > R.z) === behind) continue; const q0 = seat(R, x + (b.wave != null ? 0.7 * Math.sin(b.wave + p * 9) : 0), y, z), X = q0[0], K = q0[2], Y = q0[1] - z * K * tall;
    if (b.dot) { if (!behind && b.kind === 'ash' && Math.hypot(X - hx, Y - hy + 3.5) < 6) continue; const k = !b.cools ? b.kind : p < 0.10 ? 'white' : p < 0.26 ? 'gold' : p < 0.46 ? 'fire' : p < 0.7 ? 'ember' : 'dull';
      if (!dots.has(k)) dots.set(k, []); const l = [X, Y, b.r * K * (1 - 0.6 * p)]; if (b.long) { const [x0, y0, z0] = bitAt(b, Math.max(b.at, R.d - b.long)), q = seat(R, x0, y0, z0); l.push(q[0], q[1] - z0 * q[2] * tall); } if (b.spin != null) { l.spin = b.spin + 9 * p; l.odd = b.at % 1 + b.x; } dots.get(k).push(l); continue; }
    const e = R.d - b.at, r = b.r * K * (0.35 + 0.65 * ss(0, 0.12, e)) * (1 + (b.grow ?? 1.4) * p), clear = behind ? 1 : ss(2.2, 5.7, Math.hypot(X - R.x, (Y - R.y + 3.5) * 0.8) - 0.5 * r); if (clear < 0.03) continue; g.globalAlpha = (b.faint ?? 0.85) * (1 - p) * ss(0, 0.05, e) * clear; if (CLOUDS[b.kind]) { const n = Math.floor(hash(b.at * 91.7 + b.x) * 997); cloud(g, b.kind, n, sx(X), sy(Y), r * u, (n % 13 - 6) * 0.11 + (n % 2 ? 0.5 : -0.5) * p); } else dab(g, soft(b.kind), sx(X), sy(Y), r * u);
  }
  g.globalAlpha = 1; for (const [k, L] of dots) { g.fillStyle = DOTS[k]; g.beginPath(); for (const o of L) { const [x, y, r, x0, y0] = o, X = sx(x), Y = sy(y), q = r * u; if (o.spin != null) { const v = o.odd * 97; for (let i = 0; i < 8; i++) { const d = 1.2 * q * (0.45 + 0.8 * hash(i * 3.1 + v)), n = o.spin + i * 0.785; g[i ? 'lineTo' : 'moveTo'](X + d * Math.cos(n) * 1.25, Y + d * Math.sin(n) * 0.85); } g.closePath(); continue; } const dx = x0 == null ? 0 : X - sx(x0), dy = x0 == null ? 0 : Y - sy(y0), l = Math.hypot(dx, dy); if (l < q) { g.moveTo(X + q, Y); g.arc(X, Y, q, 0, 7); continue; } const e = q / l, mx = X - 0.35 * dx, my = Y - 0.35 * dy; g.moveTo(X - dx, Y - dy); g.lineTo(mx - dy * e * 0.8, my + dx * e * 0.8); g.lineTo(X + dx * e * 0.7, Y + dy * e * 0.7); g.lineTo(mx + dy * e * 0.8, my - dx * e * 0.8); g.closePath(); } g.fill(); if (k === 'fire' || k === 'white' || k === 'gold' || k === 'ember') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = k === 'ember' ? 0.18 : 0.32; for (const [x, y, r] of L) if (r > 0.13) dab(g, soft('fire'), sx(x), sy(y), 4.2 * r * u); g.globalAlpha = 1; } g.globalCompositeOperation = 'source-over'; }
}
export function things(S, o, u, sx, sy, top, bottom) {
  const R = runOf(S, o), T = []; if (R.birds) for (const b of R.birds) if (b.sit && !b.far && b.y > top - 5 && b.y < bottom + 5) T.push({ x: b.x, y: b.y, real: g => keep(() => { g.translate(sx(b.x), sy(b.y - b.z)); drawChough(g, openPictures(PICS).s, u * SIZE, b, false); }, null, []) });
  if (R.bits.length) T.push({ y: R.y - 0.6, real: g => keep(() => drawBits(g, R, true, sx, sy, u, top, bottom), null, []) }); return T;
}
export function air(g, S, o, u, sx, sy, top, bottom, under = false) {
  if (under) return; const R = runOf(S, o); SPRAY.amount = 1; SPRAY.light = null;
  keep(() => {
    drawBits(g, R, false, sx, sy, u, top, bottom); if (R.birds) drawRavens(g, { birds: R.birds.filter(b => !b.sit) }, false, sx, sy, u, top, bottom); g.save(); drawBombs(g, R, sx, sy, u); g.restore();
    const k = Math.max(...ASHES.map(([a, b]) => ss(a - 90, a + 60, R.y) * (1 - ss(b - 60, b + 120, R.y)))); if (k > 0.02) {
      const H = bottom - top + 20, n = Math.round((o.calm ? 26 : 54) * k), [hx, hy] = seat(R, R.x, R.y); for (const lit of [0, 1]) {
         g.fillStyle = lit ? 'rgba(168,164,176,.62)' : 'rgba(38,35,42,.62)'; g.beginPath();
        for (let j = lit; j < n; j += 2) { const h = hash(j * 3.7), z = 1 + 0.5 * h, y = top - 10 + mod(hash(j * 9.1) * H + R.d * (9 + 7 * h) - (z - 1) * R.y, H), x = mod(hash(j * 5.3) * 120 + R.d * (4 + 3 * h) + 1.8 * Math.sin(R.d * 1.7 + j), 120) - 10, r = (0.16 + 0.24 * h * h) * z; if (Math.hypot(x - hx, y - hy + 4) < 8) continue; g.moveTo(sx(x) + r * u, sy(y)); g.ellipse(sx(x), sy(y), r * u, r * 0.6 * u, j + R.d * 2, 0, 7); } g.fill(); }
    }
  }, null, []);
}

const VIEWS = new WeakMap();
const viewOf = S => { let R = VIEWS.get(S); const t = S.time || 0; if (!R || t < R.t - 0.05) VIEWS.set(S, R = { t, z: 0, v: 0 }); const dt = Math.min(0.05, Math.max(0, t - R.t)); R.t = t; const to = S.y > OVER - 130 && (S.y < OVER || S.world.leap) ? 1 : 0, w = to ? 2.3 : 1.8; R.v += (w * w * (to - R.z) - 2 * w * R.v) * dt; R.z += R.v * dt; return R; };
export function view(S, o, tall) { const V = viewOf(S); V.tall = tall; return { e: 0, z: 1 - (o && o.calm ? 0 : 0.03 * V.z), top: 0 }; }
export const camera = (S, o) => { const V = viewOf(S), at = o && o.calm ? 0.18 * ss(OVER - 330, OVER - 30, S.y) * (1 - ss(FAR + 70, FAR + 400, S.y)) : 0.205 * V.z; return { z: 1, at: at * (1 + 0.75 * ss(150, 80, V.tall || 180)) }; };
export const height = S => (S.air > 0 ? S.world.up || 0 : 0), up = height, lookUp = () => 0;
export const falls = S => { const { s } = lightAt(S.x, S.y), k = S.world.leap ? ss(0.2, 5, S.world.up || 0) : 0; return [s[0] * (1 - 0.7 * k), lerp(s[1], -0.3, k)]; };
export const sunOn = (S, x, y) => { const { s } = lightAt(x, y), [ax, ay] = x === S.x && y === S.y ? falls(S) : s; return { a: Math.atan2(ax, ay), k: clamp(1.05 * Math.hypot(ax, ay), 0.3, 1.7), alpha: s[2] * lerp(0.28, 1, ss(0, 0.6, sunAt(x, y))) * (x === S.x && y === S.y ? 1 : ss(-0.5, 1.2, rimAt(x + 3.5 * ax, y + 3.5 * ay))) }; };
export const shadow = S => {
  const { s, c } = lightAt(S.x, S.y), a = ashAt(S.x, S.y), z = S.world.leap ? (S.world.up || 0) + over(S) : 0, far = S.world.leap && S.y > OVER + 2 && S.y < FAR - 6 ? 0.3 : 1; return `rgba(${c.map((v, i) => Math.round(clamp(lerp(v * 0.62 - 6, [10, 10, 18][i], a), 0, 255)))},${(lerp(0.66, 0.7, a) * s[2] * lerp(0.30, 1, ss(0, 0.6, sunAt(S.x, S.y))) * lerp(1, 0.5, ss(4, 40, z)) * far).toFixed(3)})`;
};
export const inky = S => !!S.started && !S.ended && ASHES.some(([a, b]) => S.y - 24 > a + 14 && S.y - 24 < b - 20);
export const crumbs = () => '255,250,246', ownWind = () => true, dusky = S => S.y > OVER;
export const haze = S => 0.8 * ss(EVENING, DUSK + 100, S.y);
