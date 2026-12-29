import { keep } from './slalompalette.js';
import { snowGlints } from './slalomglints.js';
import { play, loopAt } from '../core/sfx.js';
import { openPictures } from './slalompictures.js';
import { bell } from './slalomsong.js';
import { PICS, LAY as G } from './slalomtrainlay.js';
import { HOLE, PACE, ROOF, PASS, STACKS, railAt, alongAt, rolling, spanOf, roofAt } from './slalomtrain.js';
import { pace, realTrain } from './slalomtrain3.js';
import { allAt, eyeNow, seenAt, standUp, through } from './slalomrise.js';
import { resting } from './slalomrest.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const snd = f => { try { f(); } catch {  } };
const TR = G.TRAIN, N = TR.coach.length, TRACK = [null, G.T1, G.T2, G.T3];
const CHIM = 9, WHIS = 27.4, HALF = 28, BOGIE = 18, W_ = 7.25, INN = 6.9;

export const RISE = { cols: 4, lo: -52, hi: 28, eye: 230, down: 75 };
const FACE = G.face, FOOT = G.LIP + 13, MOUTH = railAt(G.T1, G.IN);
const deep = (x, y) => { const s = Math.sin(MOUTH[2]), c = Math.cos(MOUTH[2]), u = (x - MOUTH[0]) * s + (y - MOUTH[1]) * c, v = (x - MOUTH[0]) * c - (y - MOUTH[1]) * s; return u < 0 ? -24 * ss((u + 96) / 96) ** 1.25 * ss((92 - Math.abs(v + 8)) / 62) : 0; };
const trackX = y => { const T = G.T1; let i = clamp(Math.floor((y - T[0][1]) / G.DS), 0, T.length - 1); while (i < T.length - 1 && T[i][1] < y) i++; return T[i][0]; };
const floorAt = (x, y) => (y > FOOT ? -FACE : y > 200 && y < MOUTH[1] && Math.abs(x - trackX(y)) < 13 ? deep(x, y) : 0);
const seen = (x, Y, z) => seenAt(x, Y + z, z), level = (g, z, sx, sy, draw) => { g.save(); allAt(g, z, sx, sy); draw(); g.restore(); };
function heldAt(S, o) {
  const W = S.world, R = RUNS.get(S), roof = W.on || W.hop || W.gap, up = R && R.held != null ? R.held : W.up || 0, T = W.drop ? W.drop[1] : 2.7, fell = S.y < G.LIP && !W.lip ? 0 : W.lip > 0 && !W.off && !roof && !W.leap ? ss((S.time - W.lip) / T) : 1;
  return [o.calm ? Math.min(up, W.lip ? 16 : 0) : up < 22 ? up : 22 + 0.4 * (up - 22), -FACE * fell + bankUp(S)];
}
const bankUp = S => { const [x, y, w, l, h] = G.ramp, d = S.y + h - y; return S.world.lip && !S.world.on && Math.abs(S.x - x) < w + 1 && d > -l && d < 40 ? h * (d < 0 ? ss((d + l) / l) : 1 - ss(d / 40)) : 0; };
export const rise = (S, o) => { const [up, on] = heldAt(S, o); return { nought: up + on, down: RISE.down - up }; };
export const below = (g, S, o, y, sx, sy, draw) => level(g, y > FOOT ? -FACE : 0, sx, sy, draw);

const SOFT = {};
function soft(name) {
  if (SOFT[name] || typeof document === 'undefined') return SOFT[name];
  const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = c.height = 64;
  if (name === 'foot') { const d = q.createImageData(64, 64); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const e = (v, w) => ss((1 - Math.abs(v / 31.5 - 1)) / w); d.data.set([70, 88, 146, 255 * e(x, 0.12) * e(y, 0.5)], (y * 64 + x) * 4); } q.putImageData(d, 0, 0); return (SOFT[name] = c); }
  keep(() => {
    const [r, g, b] = { snow: [255, 255, 255], shade: [118, 146, 214], glow: [255, 186, 92], pane: [255, 132, 48], red: [255, 54, 30] }[name], gr = q.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, `rgba(${r},${g},${b},.95)`); gr.addColorStop(name === 'snow' || name === 'shade' ? 0.5 : 0.28, `rgba(${r},${g},${b},.5)`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`); q.fillStyle = gr; q.fillRect(0, 0, 64, 64);
  }, null, []);
  return (SOFT[name] = c);
}
const dab = (g, im, x, y, rx, ry = rx) => im && g.drawImage(im, x - rx, y - ry, 2 * rx, 2 * ry);

export function trainNow(S, t, back = 0) { const W = S.world; if (!S.started && !W.on) return [0, 0]; return [W.seg, S.ended ? W.seg === 3 ? rolling(W.e, t - S.time) : W.e + Math.max(0, t - S.time) * (W.seg === 1 ? PACE.by : PACE.roof) : W.e - back * (W.seg === 1 ? PACE.by : W.v || 0)]; }
function wagon(T, s, half) { const a = railAt(T, s + half), b = railAt(T, s - half), h = Math.atan2(a[0] - b[0], a[1] - b[1]); return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, h, fx: Math.sin(h), fy: Math.cos(h), rx: Math.cos(h), ry: -Math.sin(h) }; }
const at = (B, a, d, z = 0) => [B.x + a * B.fx + d * B.rx, B.y + a * B.fy + d * B.ry - z];
const on = (B, a, d, z = 0) => { const [x, y] = at(B, a, d, z); return seen(x, y, z + B.lies[0] + B.lies[1] * a); };
const liesAt = (T, seg, s, half) => { if (seg !== 1) return [-FACE, 0]; const h = q => { const [x, y] = railAt(T, q); return deep(x, y); }, a = h(s + half), b = h(s - half); return [(a + b) / 2, (a - b) / (2 * half)]; };
const span = o => (o[0] + o[1]) / 2;

const RUNS = new WeakMap();
function runOf(S, o) {
  const t = (S.time || 0) + (o.stop ? o.stop.t : 0);
  let R = RUNS.get(S);
  if (!R || t < R.t - 0.05) RUNS.set(S, R = { t, dt: 0, n: 0, seen: S.world.ev.length, bits: [], steam: [], trail: [], due: {}, shown: -1, lit: [], veil: {}, horn: [] });
  if (t !== R.t) { R.dt = Math.min(0.05, Math.max(0, t - R.t)); R.t = t; R.n++; }
  R.back = o.back || 0;
  { const W = S.world, up = W.up || 0, k = W.on || W.hop || W.gap ? 6 : 22; if (R.held == null || !S.started) { R.held = up; R.rate = 0; } else { const d = R.held - up, m = (R.rate + k * d) * R.dt, e = Math.exp(-k * R.dt); R.rate = (R.rate - k * m) * e; R.held = up + (d + m) * e; } }
  R.x = o.x; R.y = o.y; R.now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0;
  return see(S, R, o);
}
const bit = (R, b) => R.bits.push({ ...b, f: floorAt(b.x, b.y + (b.e || 0)) + (b.e || 0), at: R.t });
const bits = (R, n, f) => { for (let j = 0; j < n; j++) bit(R, f(Math.random(), Math.random(), j)); };
const puff = (R, x, y, z, o) => R.steam.push({ x, y, z, vx: 0, vy: 0, vz: 30, r: 2.4, grow: 7, life: 2.4, a: 0.9, k: Math.floor(Math.random() * 6), turn: Math.random() * 6.28, drag: 1.9, f: floorAt(x, y), ...o, at: R.t });
const beneath = S => (S.world.seg === 0 && !S.world.lip && S.world.blow.length + 1 && S.y > 330 && S.y < G.LIP - 60 ? [S.y + Math.max(50, S.speed) * HOLE.lead, S.y + Math.max(50, S.speed) * HOLE.lead + TR.len] : null);
const WAY = [[G.T1[Math.round(G.IN / G.DS)][0], G.T1[Math.round(G.IN / G.DS)][1]], ...G.vents.map(q => [q[0], q[1]]), [G.lipx, G.LIP]];
const overTunnel = y => { let i = 0; while (i < WAY.length - 2 && WAY[i + 1][1] < y) i++; const [a, b] = [WAY[i], WAY[i + 1]]; return lerp(a[0], b[0], ss((y - a[1]) / (b[1] - a[1]))); };
const every = (R, key, n, f) => { let q = (R.due[key] || 0) + n * R.dt; while (q >= 1) { q--; f(Math.random(), Math.random()); } R.due[key] = q; };
function placeOf(b, t) { const e = t - b.at, q = (1 - Math.exp(-b.drag * e)) / b.drag, w = b.wind ?? 1; return [b.x + b.vx * q - 7 * w * e * ss(e / 1.4), b.y + b.vy * q, Math.max(0, b.z + b.vz * q - 0.5 * (b.g || 0) * e * e), e / b.life]; }
const whistle = (R, long = 1, gain = 1, pan = 0) => { R.horn.push([R.t, long]); snd(() => play(long > 1.3 ? 'whistlelong' : 'whistle', { gain, pan })); };

function see(S, R, o) {
  if (R.shown === R.n) return R; R.shown = R.n;
  const W = S.world, E = W.ev, t = R.t, up = W.up || 0, [seg, e] = trainNow(S, t), v = seg === 3 && S.ended ? PASS.v : seg === 1 ? PACE.by : W.v || PACE.roof, run = R.dt > 0;
  if (S.started && !R.off) { R.off = 1; if (S.time < 1) whistle(R, 2.4, 1, -0.4); }
  if (seg && run) {
    const T = TRACK[seg], hidden = (seg === 1 && e - CHIM > G.IN) || (seg === 2 && e - CHIM < 0), [x, y, h] = railAt(T, e - CHIM), beat = 0.55 + 0.45 * Math.sin(t * 25.6);
    if (!hidden && y > R.y - 150 && y < R.y + 260) {
      every(R, 'chim', seg === 2 ? 26 : 30, (a, b) => puff(R, x + (a - 0.5) * 2.6, y + (b - 0.5) * 2.6, 19.5, { vx: Math.sin(h) * v * (0.42 + 0.16 * b) + (a - 0.62) * 15, vy: Math.cos(h) * v * (0.42 + 0.16 * a) + (b - 0.5) * 10, vz: 30 + 26 * beat + 10 * a, r: 1.2 + 1.3 * beat * b, grow: 5 + 7 * a, life: (seg === 2 ? 1.8 : 2.9) + 1.2 * b, a: 0.5 + 0.34 * beat }));
      const [px, py] = railAt(T, e + 1); if (v > 12 && (seg === 1 ? e < G.IN - 6 : e > 6)) {
        every(R, 'plough', 60, (a, b) => { const sd = b < 0.5 ? -1 : 1; bit(R, { x: px + sd * 5 * Math.cos(h), y: py - sd * 5 * Math.sin(h), z: 1 + 2 * a, vx: Math.sin(h) * v * 0.7 + sd * Math.cos(h) * (18 + 30 * a), vy: Math.cos(h) * v * 0.7 - sd * Math.sin(h) * (18 + 30 * a), vz: 14 + 20 * a, r: 0.4 + 1.1 * b * a, life: 0.5 + 0.45 * a, g: 60 }); });
        every(R, 'cloud', 30, (a, b) => { const sd = b < 0.5 ? -1 : 1; puff(R, px + sd * 5.5 * Math.cos(h), py - sd * 5.5 * Math.sin(h), 1.5, { low: -sd * Math.sin(h) < -0.4, vx: Math.sin(h) * v * 0.55 + sd * Math.cos(h) * (14 + 22 * a), vy: Math.cos(h) * v * 0.55 - sd * Math.sin(h) * (14 + 22 * a), vz: 7 + 9 * a, r: 1.3, grow: 6 + 4 * a, life: 0.8 + 0.7 * a, a: 0.62, wind: 0.5 }); });
      }
    }
    const on = R.horn.find(q => t >= q[0] && t < q[0] + 0.55 * q[1]);
    if (on && !hidden) { const [wx, wy] = railAt(T, e - WHIS); every(R, 'horn', 60, (a, b) => puff(R, wx, wy, 17.5, { vx: Math.sin(h) * v * 0.7 + (a - 0.5) * 10, vy: Math.cos(h) * v * 0.7, vz: 60 + 20 * b, r: 0.7, grow: 7, life: 0.8, a: 0.9, wind: 0.4 })); }
    for (const [k, f, d] of STACKS) { if (k === 3) continue; const [p0, p1] = spanOf(k), s = e - lerp(p1, p0, f); if (s < 0 || (seg === 1 && s > G.IN - 14)) continue; const [cx, cy, ch] = railAt(T, s); if (Math.abs(cy - R.y - 40) < 160) every(R, 'st' + k, 5, (a, b) => puff(R, cx + d * Math.cos(ch), cy - d * Math.sin(ch), 22.4, { vx: Math.sin(ch) * v * 0.6, vy: Math.cos(ch) * v * 0.6, vz: 12 + 6 * a, r: 0.6, grow: 2.4, life: 1.0 + 0.5 * b, a: 0.34 })); }
  }
  if (seg && run && v > 12) {
    const T = TRACK[seg], f = (key, n, g) => every(R, key, n, (a, b) => { const s = e - lerp(44, TR.len, a), end = seg === 1 ? G.IN - 8 : 1e9; if (s < (seg === 2 ? 8 : -60) || s > end) return; const [x, y, h] = railAt(T, s); if (y > R.y - 90 && y < R.y + 190) g(x, y, h, b, Math.random()); });
    f('dust', 44, (x, y, h, b, c) => { const sd = b < 0.5 ? -1 : 1; puff(R, x + sd * 7.6 * Math.cos(h), y - sd * 7.6 * Math.sin(h), 0.6, { low: -sd * Math.sin(h) < 0.4, vx: Math.sin(h) * v * 0.6 + sd * Math.cos(h) * 8 * c, vy: Math.cos(h) * v * 0.6 - sd * Math.sin(h) * 8 * c, vz: 3 + 6 * c, r: 1.1, grow: 4 + 2 * c, life: 0.8 + 0.7 * c, a: 0.4, wind: 0.6, fog: 1 }); });
    f('loose', 34, (x, y, h, b, c) => { const d = lerp(-7, 5, b); bit(R, { x: x + d * Math.cos(h), y: y - d * Math.sin(h) - 16.4, e: 16.4, z: 0, vx: Math.sin(h) * v * 0.55 - 7 - 9 * c, vy: Math.cos(h) * v * 0.55, vz: 1 + 5 * c, r: 0.5 + 1.1 * c, life: 0.5 + 0.6 * b, g: 4, thin: 1 }); });
  }
  if (run && seg === 1 && e - CHIM > G.IN - 6 && Math.abs(R.y - 420) < 180) { const [x, y] = railAt(G.T1, G.IN - 5); every(R, 'in', 9, (a, b) => puff(R, x + (a - 0.5) * 9, y - 9 + (b - 0.5) * 5, 15, { vx: -10 * a, vy: -8, vz: 10 + 8 * b, r: 2.6, grow: 5, life: 1.9, a: 0.6 })); }
  if (run && seg === 2 && e > 12 && R.y > G.LIP - 190 && R.y < G.LIP + 90) { const [x, y] = railAt(G.T2, 1.5); every(R, 'out', e < 60 ? 26 : 9, (a, b) => puff(R, x + (a - 0.5) * 11, y + 2, 13 + 6 * b, { vx: (a - 0.5) * 22 - 6, vy: 34 + 30 * b, vz: 16 + 14 * a, r: 2.2 + 1.6 * b, grow: 9, life: 1.3 + 0.6 * a, a: e < 60 ? 0.55 : 0.3, drag: 1.5 })); }
  if (run && beneath(S)) { const [a, b] = beneath(S), y0 = Math.max(a, R.y - 90), y1 = Math.min(b, R.y + 160); if (y1 > y0) every(R, 'jump', 1.3 * (y1 - y0), (h, h2) => { const y = lerp(y0, y1, h), c = (hash(Math.floor(h2 * 997) + y) - 0.5) * 10; bit(R, { x: overTunnel(y) + c, y, z: 0, vx: c * 1.4, vy: 10, vz: 20 + 22 * h2, r: 0.5 + 1.1 * h2 * h2, life: 0.4 + 0.3 * h2, g: 105, d: 1 }); }); }
  if (run) G.vents.forEach(([x, y, r], i) => {
    if (y < R.y - 90 || y > R.y + 230) return; const b = W.blow[i], q = b == null ? -1 : t - b;
    if (q < 0) every(R, 'v' + i, 6, (a, c) => puff(R, x + (a - 0.5) * r, y + (c - 0.5) * r * 0.7, 1, { from: y, vx: 0, vy: 0, vz: 15, r: 1.8, grow: 3.4, life: 1.9, a: 0.5 }));
    else if (q < HOLE.last) { const k = ss(q / 0.12) * (1 - 0.75 * ss((q - 0.9) / (HOLE.last - 0.9))); every(R, 'v' + i, 64 * k, (a, c) => puff(R, x + (a - 0.5) * r * 1.3, y + (c - 0.5) * r * 0.9, 1, { from: y, vx: (a - 0.5) * 16, vy: (c - 0.5) * 9, vz: (95 + 45 * c) * (0.6 + 0.4 * k), r: 2.2 + a, grow: 8.5, life: 1.05 + 0.55 * c, a: 0.86, drag: 2.3 })); }
    else every(R, 'v' + i, 4, (a, c) => puff(R, x + (a - 0.5) * r, y + (c - 0.5) * r * 0.7, 1, { from: y, vz: 11, r: 1.6, grow: 3, life: 1.6, a: 0.35 }));
  });
  if (seg === 2 && W.on && run) {
    const i = W.i, m = e - span(spanOf(i)), T = G.T2, s = alongAt(S.y), a = s - m, d = S.x - railAt(T, s)[0], q = R.trail[R.trail.length - 1]; if (!q || q[0] !== i || Math.abs(q[1] - a) > 1.2) R.trail.push([i, a, d]);
    const snowy = i === 0 || i === 4; every(R, 'ski', snowy ? 60 : 16, (h, h2) => bit(R, { x: R.x + (h - 0.5) * 2.6, y: R.y - up - 1.2, e: up, z: 0, vx: -S.vx * 0.3 + (h - 0.5) * 26, vy: S.speed * 0.45, vz: 5 + 12 * h2, r: 0.35 + 0.8 * h, life: 0.35 + 0.35 * h, g: 40, c: i === N ? 1 : 0 }));
  }
  if (seg === 2 && W.on && run && W.brink > 0) every(R, 'lip', 110, (h, h2) => bit(R, { x: R.x - 1.5 - 1.5 * h, y: R.y - 2 + 5 * h2, z: up, vx: -8 - 22 * h, vy: v * 0.7, vz: 2 + 9 * h2, r: 0.5 + 1.3 * h * h2, life: 0.55 + 0.35 * h, g: 85 }));
  for (; R.seen < E.length; R.seen++) { const ev = E[R.seen]; if (t - ev[0] <= 1.5) happen(S, R, ev); }
  if (R.bits.length > 420) R.bits.splice(0, R.bits.length - 420);
  R.bits = R.bits.filter(b => t - b.at < b.life); R.steam = R.steam.filter(b => t - b.at < b.life); if (R.steam.length > 380) R.steam.splice(0, R.steam.length - 380);
  hear(S, R, seg, e, v);
  return R;
}
const burst = (R, x, y, n, k = 1, up = 0) => bits(R, n, (h, h2) => { const g = 6.283 * h, q = (16 + 40 * h2) * k, o = 2.6 + 1.6 * h2; return { x: x + Math.cos(g) * o, y: y - up + Math.sin(g) * o * 0.6 + 1, e: up, z: 0.4, vx: Math.cos(g) * q, vy: Math.sin(g) * q * 0.7 + 18, vz: 14 * h2 + 6, r: (0.9 + 2.2 * h2) * Math.sqrt(k), life: 0.6 + 0.5 * h, g: 24 }; });
function happen(S, R, [, k, a, b, c, , fine]) {
  const W = S.world, up = W.up || 0, t = R.t;
  if (k === 'gone') return;
  else if (k === 'blow') snd(() => { play('steamjet', { gain: 0.9, rate: 1.05 - 0.09 * a }); play('trunk1', { gain: 0.45, rate: 0.45, lp: 420 }); });
  else if (k === 'thrown') { snd(() => { play('silk', { gain: 1.2, rate: 0.7, lp: 2600 }); if (!bell(2 + 2 * a, { vel: 0.6 })) play('medal', { gain: 0.3, rate: 0.8 + 0.15 * a, lp: 5000 }); bell(4 + 2 * a, { vel: 0.5, after: 0.1 }); }); }
  else if (k === 'thump' || k === 'far' || k === 'down') { const big = k !== 'thump'; burst(R, a, b, big ? 60 : 34, big ? 1.35 : 0.9); R.thump = big ? t : R.thump; snd(() => { play('trunk1', { gain: big ? 0.9 : 0.5, rate: 0.5, lp: 600 }); play('silk', { gain: 0.9, rate: 0.6, lp: 1600 }); }); if (k === 'down') whistle(R, 2.4, 0.9, 0.4); }
  else if (k === 'lip') snd(() => { play('silk', { gain: 1.4, rate: 0.5, lp: 1800 }); play('mist', { gain: 0.7, delay: 0.2, rate: 1.2 }); });
  else if (k === 'drop') snd(() => play('silk', { gain: 0.7, rate: 1.3, lp: 3600 }));
  else if (k === 'on') {
    R.lit[a] = t; R.dip = [a, t, fine < 0 ? 1.5 : 1]; if (fine > 0) { R.fine = t; bits(R, 26, (h, h2) => ({ x: R.x + (h - 0.5) * 7, y: R.y - roofAt(a, 0) - 2 - 6 * h2, e: roofAt(a, 0), z: 0, vx: (h - 0.5) * 34, vy: 50 + 50 * h2, vz: 4 + 9 * h2, r: 0.3 + 0.7 * h, life: 0.45 + 0.3 * h2, g: 34 })); } burst(R, b, c, a === N ? 14 : a === 0 || a === 4 ? 34 : 14, 0.75, roofAt(a, 0));
    snd(() => { play(['trunk1', 'log1', 'ice', 'log2', 'trunk1', 'rock1'][a], { gain: [1, 0.8, 0.9, 0.8, 0.9, 0.9][a], rate: [0.6, 1.1, 1.5, 0.95, 0.55, 0.8][a], lp: a === 2 ? 6000 : 2400 }); if (a < N) { if (!bell(2 + 2 * a, { vel: 0.62 })) play('medal', { gain: 0.34, rate: [1, 1.122, 1.26, 1.498, 1.682][a] * 0.75, lp: 5200 }); bell(4 + 2 * a, { vel: 0.46, after: 0.09 }); if (fine > 0) bell(7 + 2 * a, { vel: 0.5, after: 0.18 }); } });
    if (a === 4) whistle(R, 1);
  }
  else if (k === 'bank' || k === 'climb') { if (k === 'bank') bits(R, 24, (h, h2) => ({ x: R.x + (h - 0.5) * 9, y: R.y - up, e: up, z: 0, vx: (h - 0.5) * 40, vy: 34 + 26 * h2, vz: 9 + 12 * h2, r: 0.5 + h, life: 0.6, g: 44 })); snd(() => { play('silk', { gain: k === 'climb' ? 1.3 : 0.8, rate: k === 'climb' ? 0.7 : 1, lp: 2600 }); if (k === 'climb') bell(3, { vel: 0.6 }); }); }
  else if (k === 'hop' || k === 'early') snd(() => { play('silk', { gain: 0.9, rate: 1.05, lp: 3600 }); });
  else if (k === 'back') { burst(R, a, b, 8, 0.5, up); snd(() => play('trunk1', { gain: 0.5, rate: 0.7, lp: 1600 })); }
  else if (k === 'miss' || k === 'side') { burst(R, R.x, R.y, 20, 0.7, up); snd(() => { play('clatter1', { gain: 0.6, rate: 1.1 }); play('silk', { gain: 0.8, rate: 0.7, lp: 1800 }); }); }
  else if (k === 'soft') { bits(R, 80, (h, h2) => { const g = 6.283 * h, q = 14 + 46 * h2; return { x: a, y: b, z: 0.5, vx: Math.cos(g) * q, vy: Math.sin(g) * q * 0.7 + 34, vz: 18 + 24 * h2, r: 1.5 + 3 * h2, life: 0.8 + 0.6 * h, g: 40 }; }); snd(() => { play('snowfall', { gain: 1.3, rate: 0.8 }); play('mist', { gain: 0.8, rate: 0.7 }); }); }
  else if (k === 'stack') { bits(R, 20, (h, h2) => ({ x: R.x, y: R.y - up - 2, e: up, z: 2, vx: b * 40 * h, vy: 30 * h2, vz: 14 + 20 * h2, r: 0.4 + 0.8 * h, life: 0.5 + 0.4 * h, g: 60 })); snd(() => play(STACKS[a] && STACKS[a][0] === 3 ? 'log2' : 'poletick', { gain: 1.1, rate: STACKS[a] && STACKS[a][0] === 3 ? 1.2 : 0.7, lp: 5200 })); }
  else if (k === 'rub' || k === 'rim') { bits(R, 14, (h, h2) => ({ x: R.x + (k === 'rub' ? 1.6 : -1.6), y: R.y - up, e: up, z: 0.5, vx: (k === 'rub' ? -1 : -0.4) * 30 * h, vy: 26 * h2, vz: 10 + 14 * h2, r: 0.5 + h, life: 0.5, g: 50 })); snd(() => play(k === 'rub' ? 'silk' : 'scrape', { gain: 0.6, rate: k === 'rub' ? 0.8 : 1.5 })); }
  else if (k === 'close') snd(() => play('silk', { gain: 0.6, rate: 1.3, lp: 4600 }));
  else if (k === 'leap') { bits(R, 30, (h, h2) => ({ x: R.x + (h - 0.5) * 8, y: R.y - up, e: up, z: 0, vx: (h - 0.5) * 50, vy: 40 + 30 * h2, vz: 10 + 14 * h2, r: 0.4 + 0.9 * h, life: 0.7, g: 44, c: 1 })); snd(() => { play('silk', { gain: 1.4, rate: 0.5, lp: 1800 }); play('mist', { gain: 0.9, delay: 0.1, rate: 1.2 }); }); }
  else if (k === 'by') whistle(R, 2.4, 0.9, 0.4);
  else if (k === 'out') whistle(R, 1, 0.55);
}
function hear(S, R, seg, e, v) {
  let near = 0, eng = 0; const W = S.world;
  if (seg) { const T = TRACK[seg], s1 = seg === 1 ? Math.min(e, G.IN) : e, s0 = Math.max(0, e - TR.len); if (s1 > s0) { let d = 1e9; for (let s = s0; s <= s1; s += 30) { const [x, y] = railAt(T, s); d = Math.min(d, Math.hypot((x - R.x) * 0.7, y - R.y)); } near = clamp(1 - d / 190, 0, 1) ** 1.6; const [x, y] = railAt(T, Math.min(e, s1)); eng = clamp(1 - Math.hypot(x - R.x, y - R.y) / 260, 0, 1) ** 1.5; } }
  if (W.on || W.hop) near = 1;
  const under = seg === 0 && S.y > 440 && S.y < G.LIP ? 0.28 : 0, dead = !S.started || (S.ended && R.t - S.time > 9);
  snd(() => { loopAt('trainroll', dead ? 0 : 0.62 * near + 0.5 * under, under ? 420 : 5200, 0.15); loopAt('chuff', dead ? 0 : 0.55 * eng, 5200, 0.15); }); void v;
}

const PLAIN = { coach: ['#4d2018', '#38150f', '#e9ecf6', 14, 16], tend: ['#26272a', '#1c1c1f', '#2b2d33', 13, 17], loco: ['#26272a', '#1b1b1e', '#3a3b40', 11, 15] };
function plain(g, kind, B, L, sx, sy) {
  const [side, end, roof, z0, z1] = PLAIN[kind], face = (c, P) => { g.fillStyle = c; g.beginPath(); P.forEach(([a, d, z], i) => { const [x, y] = on(B, a, d, z); if (i) g.lineTo(sx(x), sy(y)); else g.moveTo(sx(x), sy(y)); }); g.closePath(); g.fill(); }, w = kind === 'loco' ? 5 : INN;
  for (const d of B.h > 0 ? [-w] : [w]) face(side, [[-L, d, 1], [L, d, 1], [L, d, z0], [-L, d, z0]]);
  face(end, [[L, -w, 1], [L, w, 1], [L, w, z0], [L, 0, z1], [L, -w, z0]]); face(roof, [[-L, -w, z0], [-L, 0, z1], [-L, w, z0], [L, w, z0], [L, 0, z1], [L, -w, z0]]);
}
const roofZ = q => 16.3 - 0.036 * q * q;
function onCoach(g, R, B, i, sx, sy, u) {
  const pt = (a, d, z) => { const [x, y] = on(B, a, d, z); return [sx(x), sy(y)]; };
  const tr = R.trail.filter(q => q[0] === i); if (tr.length > 1) { g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 0.5 * u; g.strokeStyle = i === 0 || i === 4 ? 'rgba(112,136,206,.62)' : i === 2 ? 'rgba(255,255,255,.35)' : 'rgba(236,240,250,.5)'; for (const w of [-0.75, 0.75]) { g.beginPath(); tr.forEach(([, a, d_], j) => { const [X, Y] = pt(a, d_ + w, roofZ(d_)); if (j) g.lineTo(X, Y); else g.moveTo(X, Y); }); g.stroke(); } g.restore(); }
  if (i === 0) { const L = soft('red'), a = 0.75 + 0.25 * Math.sin(R.now * 5); for (const q of [-5.6, 5.6]) { const [X, Y] = pt(-HALF, q, 14.4); dab(g, L, X, Y, 1.9 * u * a); g.fillStyle = '#ffb090'; g.beginPath(); g.arc(X, Y, 0.32 * u, 0, 7); g.fill(); } }
}
function outOfHill(g, seg, sx, sy, u) {
  const to = (x, y, z = 0) => { const [X, Y] = seen(x, y, z); g.lineTo(sx(X), sy(Y)); };
  if (seg === 1) { g.beginPath(); G.clip1.forEach(([x, y]) => to(x, y)); const [x, y] = G.clip1[G.clip1.length - 1]; to(x + 60, y - 54); g.lineTo(sx(130), sy(-700)); g.lineTo(sx(-120), sy(-700)); g.lineTo(sx(-120), sy(330)); g.closePath(); g.clip(); return; }
  if (seg === 2) { const [x, y] = G.T2[0], Y = y + 1.4; const f = -FACE; g.beginPath(); to(-200, Y, f); to(x - 9.3, Y, f); to(x - 9.3, Y - 12, f + 12); for (let i = 0; i <= 12; i++) { const a = Math.PI * (1 - i / 12), z = 12 + 8.6 * Math.sin(a); to(x + 9.3 * Math.cos(a), Y - z, f + z); } to(x + 9.3, Y, f); to(400, Y, f); to(400, Y + 2000, f); to(-200, Y + 2000, f); g.closePath(); g.clip(); }
}
function pieces(S, R, top, bottom) {
  const [seg, e] = trainNow(S, R.t, R.back), out = []; if (!seg) return { seg, e, out };
  const T = TRACK[seg], end = seg === 1 ? G.IN + 40 : (T.length - 1) * G.DS, add = (kind, [a, b], half, i) => { const s = e - (a + b) / 2, L = (b - a) / 2; if (s + L < 0 || s - L > end) return; const B = wagon(T, s, half), r = L + 12 + (eyeNow() ? 30 : 0); B.lies = liesAt(T, seg, s, half); if (B.y + r < top - 30 || B.y - r - 26 > bottom || B.x < -60 || B.x > 160) return; out.push({ kind, i, B, L, s }); };
  for (let i = 0; i < N; i++) add('coach', spanOf(i), BOGIE, i);
  add('tend', TR.ten, 7); add('loco', TR.eng, 11);
  return { seg, e, out };
}

const KEPT = new Map(), STEP = Math.PI / 36, LOW = [0, 0, 6, 1.2];
resting(() => { KEPT.clear(); });
function kept(it, c, u) {
  const k = Math.round(c.h / STEP), key = [c.name, k, c.low, Math.round(u * 4)].join(); let q = KEPT.get(key);
  if (!q) {
    const o = { ...c, x: 0, y: 0, h: k * STEP, go: 0, rock: 0 }, s = it.draw([o], Math.min(6, u), [-34, -34, 90, 96], INK), copy = p => { const n = document.createElement('canvas'); n.width = p.from[2]; n.height = p.from[3]; n.getContext('2d').drawImage(it.canvas, ...p.from, 0, 0, n.width, n.height); return { im: n, box: p.box }; };
    if (KEPT.size > 260) KEPT.clear(); KEPT.set(key, q = { car: copy(o), shade: s && s.from ? copy(s) : null });
  }
  return { ...c, from: 1, im: q.car.im, box: q.car.box, turn: k * STEP - c.h, dark: q.shade };
}
let WANT = null;
function ahead(it, u) {
  if (!WANT) { WANT = []; for (const seg of [1, 2, 3]) { const K = new Set(TRACK[seg].map(q => Math.round(q[2] / STEP))); for (const k of K) for (const name of ['engine', 'tender', 'coach4', 'coach3', 'coach2', 'coach1', 'coach0']) WANT.push({ name, h: k * STEP, low: LOW[seg], x: 0, y: 0, go: 0, t: 0 }); } }
  const c = WANT.shift(); if (c) kept(it, c, u);
}
const NAMES = { coach: i => 'coach' + i, tend: () => 'tender', loco: () => 'engine' };
function solid(g, S, R, A, seg, e, out, top, bottom, u) {
  const it = realTrain(A.s.skin, A.s.light, STACKS); if (!it) return null; pace(performance.now());
  const cars = out.map(({ kind, i, B }) => {
    const q = R.dip && kind === 'coach' && R.dip[0] === i ? R.t - R.dip[1] : 9;
    return { kind, i, name: NAMES[kind](i), x: B.x, y: B.y, h: B.h, go: e, t: R.now, rock: 0.006 * Math.sin(R.now * 7 + i * 1.7) + (q < 1.4 ? 0.022 * R.dip[2] * Math.exp(-q * 3.2) * Math.sin(q * 15) : 0), low: LOW[seg], lies: B.lies };
  });
  if (!cars.length) { if (it.slow && R.n % 3 === 0) ahead(it, u * Math.abs(g.getTransform().a)); return null; }
  if (it.slow) { R.shade = null; R.cars = cars.map(c => kept(it, c, u * Math.abs(g.getTransform().a))); return it; }
  it.eye = eyeNow(); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const c of cars) { const L = 31; x0 = Math.min(x0, c.x - 32); x1 = Math.max(x1, c.x + 54); y0 = Math.min(y0, c.y - L); y1 = Math.max(y1, c.y + L + 22); }
  if (it.eye) { x0 -= 14; x1 += 14; y0 -= 30; y1 += 30; } x0 = Math.max(-12, x0); x1 = Math.min(112, x1); y0 = Math.max(top - 2, y0); y1 = Math.min(bottom + 2, y1);
  R.shade = it.draw(cars, u * Math.abs(g.getTransform().a), x1 > x0 && y1 > y0 ? [x0, y0, x1 - x0, y1 - y0] : null, INK); R.cars = cars; return it;
}
const INK = [0.43, 0.525, 0.735];
const lay3 = (g, it, q, sx, sy, u) => (q.im ? laid(g, q.im, q.box, q, sx, sy, u) : g.drawImage(it.canvas, ...q.from, sx(q.box[0]), sy(q.box[1]), q.box[2] * u, q.box[3] * u));
const laid = (g, im, box, c, sx, sy, u) => { g.save(); g.translate(sx(c.x), sy(c.y)); g.rotate(c.turn); g.drawImage(im, box[0] * u, box[1] * u, box[2] * u, box[3] * u); g.restore(); };

const POLES = [[[0.5, -48.05, 2.1], [0.5, 13.77, 2.3], [0.5, 75.33, 2.1], [0.5, 137.05, 4.6], [0.5, 200.62, 2.1], [0.5, 261.67, 5]], [[72.71, 1570.44, -11.5], [75.56, 1633.01, -10.2], [79.06, 1693.02, -10.7], [87.1, 1754.01, -10.9], [97.66, 1815.6, -13.2], [95.62, 1882.52, -9.7], [80.93, 1944.18, -10.4], [72.93, 2000.94, -10.5], [80.87, 2058.45, -10.4], [93.81, 2120.12, -11.5], [90.39, 2187.32, -11.9], [73.53, 2249.09, -10.8], [66.51, 2304.08, -11.1], [77.81, 2361.15, -12.5], [93.37, 2424.29, -10], [93.02, 2489.61, -11.3], [84.65, 2551.25, -12.2], [82.14, 2610.24, -11.1]]];
const ARM = 19.2, rises = v => Math.max(0, -v);
function telegraph(g, A, sx, sy, u, top, bottom) {
  const s = A.s.pole; if (!s) return;
  keep(() => {
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = 'rgba(86,70,72,.78)'; g.lineWidth = 0.21 * u;
    for (const L of POLES) L.forEach(([x, y, z], i) => {
      if (i) { const [x0, y0, z0] = L[i - 1]; if (y > top - 30 && y0 < bottom + 90) { g.beginPath(); for (const d of [-2.75, 2.75]) for (let j = 0; j <= 14; j++) { const t = j / 14, h = ARM - 9 * t * (1 - t), [X, Y] = seen(lerp(x0, x, t) + d, lerp(y0, y, t) - h, lerp(z0, z, t) + h); if (j) g.lineTo(sx(X), sy(Y)); else g.moveTo(sx(X), sy(Y)); } g.stroke(); } }
    });
    for (const L of POLES) for (const [x, y, z] of L) if (y > top - 20 && y < bottom + 60) standUp(g, s, x, y + z, u, sx, sy, z, rises, 5);
    g.restore();
  }, null, []);
}

export function ground(g, S, o, top, bottom, sx, sy, u) { onSnow(g, S, o, top, bottom, sx, sy, u); telegraph(g, openPictures(PICS), sx, sy, u, top, bottom); }
function onSnow(g, S, o, top, bottom, sx, sy, u) {
  const R = runOf(S, o), W = S.world;
  snowGlints(g, openPictures(PICS), R.now, sx, sy, u, top, bottom);
  { const s = openPictures(PICS).s.mark0; if (s) keep(() => W.zones.forEach(z => { const e = z.rx / 5, f = z.ry / 11; if (z.y + 20 < top - 30 || z.y - 20 > bottom + 30) return; level(g, floorAt(50, z.y), sx, sy, () => g.drawImage(s.im, sx(z.x) + s.x * e * u, sy(z.y) + s.y * f * u, s.w * e * u, s.h * f * u)); }), null, []); }
  keep(() => { const L = soft('glow'); G.vents.forEach(([x, y, r], i) => { if (y < top - 12 || y > bottom + 12) return; const b = W.blow[i], q = b == null ? 0 : R.t - b, B = beneath(S), k = b == null ? 0.3 + (B ? ss((y - B[0]) / 14) * ss((B[1] - y) / 14) * (0.32 + 0.24 * Math.sin(R.now * 15 + i)) : 0) : q < HOLE.last ? 0.95 : 0.25; g.save(); allAt(g, 0, sx, sy); g.globalCompositeOperation = 'lighter'; g.globalAlpha = k; dab(g, L, sx(x), sy(y), r * 1.5 * u, r * 1.2 * u); g.restore(); }); g.globalAlpha = 1; }, null, []);
  const { seg, e, out } = pieces(S, R, top, bottom), it = solid(g, S, R, openPictures(PICS), seg, e, out, top, bottom, u); R.it = it; if (!out.length && !it) return;
  keep(() => {
    g.save(); outOfHill(g, seg, sx, sy, u);
    { const F = soft('foot'); g.globalAlpha = 0.5; if (F) for (const { kind, B, L } of out) { const [X, Y] = at(B, kind === 'loco' ? -1.5 : 0, 0), w = kind === 'coach' ? 11.5 : 10.6; g.save(); allAt(g, B.lies[0], sx, sy); g.transform(B.fx * u, B.fy * u, B.rx * u, B.ry * u, sx(X), sy(Y)); g.drawImage(F, -L - 1, -w, 2 * L + 2, 2 * w); g.restore(); } g.globalAlpha = 1; }
    if (it) {
      if (R.shade && R.shade.from) { g.save(); g.globalCompositeOperation = 'darken'; lay3(g, it, R.shade, sx, sy, u); g.restore(); }
      else if (it.slow) { g.save(); g.globalCompositeOperation = 'darken'; for (const c of R.cars) if (c.dark) laid(g, c.dark.im, c.dark.box, c, sx, sy, u); g.restore(); }
    }
    else {
      g.fillStyle = 'rgba(84,112,190,.62)'; g.beginPath();
      for (const { kind, B, L } of out) {
        const H = kind === 'coach' ? 15.5 : kind === 'loco' ? 15 : 16, w = kind === 'coach' ? 7 : 6.4, bank = seg === 2, c = [[-L, -w], [L, -w], [L, w], [-L, w]].map(([a, d]) => at(B, a, d));
        const far = c.map(([x, y]) => [x + 1.12 * H, y + 0.8 * H]), pts = hull([...c, ...far]); if (bank && B.x < 100) { const q = [at(B, -L, 0), at(B, L, 0), at(B, L + 1, 12.2), at(B, -L + 3, 12.2)]; pts.length = 0; pts.push(...q); }
        pts.forEach(([x, y], i) => (i ? g.lineTo(sx(x), sy(y)) : g.moveTo(sx(x), sy(y)))); g.closePath();
      }
      g.fill();
    }
    const L_ = soft('pane'); g.globalAlpha = 0.2; g.globalCompositeOperation = 'lighter';
    for (const { kind, B } of out) if (kind === 'coach') for (const a of [-15, 0, 15]) { const [x, y] = at(B, a, B.h > 0 ? -11 : 10); if (B.h > 0 || seg !== 2) level(g, B.lies[0], sx, sy, () => dab(g, L_, sx(x), sy(y), 15 * u, 8 * u)); }
    g.globalCompositeOperation = 'source-over'; for (const b of R.steam) if (b.low) billow(g, R, openPictures(PICS), b, sx, sy, u, top, bottom);
    g.restore();
  }, null, []);
}
function hull(P) { P = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const c = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = Q => { const h = []; for (const p of Q) { while (h.length > 1 && c(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; }; return [...half(P), ...half([...P].reverse())]; }

function hides(S, B, L) {
  if (!S.started || S.world.on || (S.world.up || 0) > 1 || S.air > 0) return false; const [a, b] = [-L, L].map(q => on(B, q, -6.8, 11)), y = S.y - 3, t = (y - a[1]) / (b[1] - a[1]);
  return t > -0.1 && t < 1.1 && S.x + 3 > lerp(a[0], b[0], t);
}
const OVER = 130;
export function things(S, o, u, sx, sy, top, bottom) {
  const R = runOf(S, o), A = openPictures(PICS), { seg, out } = pieces(S, R, top, bottom), T = [];
  const it = R.it && !R.it.lost() ? R.it : null, car = (kind, i) => it && R.cars && R.cars.find(c => c.kind === kind && c.i === i && c.from);
  for (const { kind, i, B, L } of out) {
    const y = B.y + L * B.fy;
    const c = car(kind, i), k = kind + i, veil = R.veil[k] = clamp((R.veil[k] || 0) + (hides(S, B, L) ? 5 : -4) * R.dt, 0, 1);
    T.push({ y, real: h => through(h, sx(S.x), sy(S.y - 3), 8.5 * u, 0.5 * ss(veil), g => keep(() => { g.save(); if (seg < 3) outOfHill(g, seg, sx, sy, u); if (c) lay3(g, it, c, sx, sy, u); else plain(g, kind, B, L, sx, sy); if (kind === 'coach') onCoach(g, R, B, i, sx, sy, u); if (kind === 'loco') { const [X, Y] = on(B, 16.9, 0, 16), a = 0.5 + 0.06 * Math.sin(R.now * 9); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; dab(g, soft('glow'), sx(X), sy(Y), 5 * u); g.restore(); } g.restore(); }, null, [])) });
  }
  return T;
}

function billow(g, R, A, b, sx, sy, u, top, bottom, thin = 0, hy = 0) {
  const s = b.fog ? { im: soft('snow') } : A.s['puff' + b.k]; if (!s) return; const [x0, y, z, p] = placeOf(b, R.t - R.back); if (p >= 1 || p < 0) return; const [x, Y, k] = seen(x0, y - z, Math.min(z, 60) + b.f), r = k * (b.r + b.grow * (1 - (1 - p) ** 1.8)) * 1.42; if (Y < top - r || Y > bottom + r) return;
  const d = Math.hypot(x - R.x, Y - hy); g.globalAlpha = b.a * Math.min(1, p * 9) * (1 - p) ** 1.15 * (1 - thin * Math.exp(-d * d / 210)); g.save(); g.translate(sx(x), sy(Y)); g.rotate((b.turn % 0.6) - 0.3); g.drawImage(s.im, -r * u, -r * u, 2 * r * u, 2 * r * u); g.restore();
}
export function air(g, S, o, u, sx, sy, top, bottom, behind = false) {
  const R = runOf(S, o), A = openPictures(PICS), hy = R.y - (S.world.up || 0) - 3;
  keep(() => {
    const I = soft('snow'), J = soft('shade');
    if (!behind) for (const b of R.bits) { const [x0, y, z, p] = placeOf({ drag: 1.6, wind: 0, ...b }, R.t - R.back); if (p >= 1 || p < 0) continue; const [x, Y, k] = seen(x0, y - z, z + b.f); if (Y < top - 4 || Y > bottom + 4) continue; const r = k * b.r * (1 + 1.5 * p); g.globalAlpha = 0.85 * (1 - p) ** 0.8; if (b.d) { const e = R.t - b.at, z0 = b.vz * e - 0.5 * b.g * e * e; g.globalAlpha = 0.55 * (1 - p) ** 0.5; dab(g, J, sx(x + 0.5 + 0.5 * z0), sy(Y + z + 0.5 + 0.35 * z0), 1.25 * r * u, 0.8 * r * u); g.globalAlpha = 0.95 * (1 - p) ** 0.4; } if (b.thin) { g.globalAlpha *= 0.5; dab(g, I, sx(x), sy(Y), 1.9 * r * u, 0.8 * r * u); } else if (b.c) { g.fillStyle = '#17171c'; g.fillRect(sx(x) - b.r * 0.5 * u, sy(Y) - b.r * 0.5 * u, b.r * u, b.r * u); } else dab(g, I, sx(x), sy(Y), r * u); }
    for (const b of R.steam) if (!b.low && (b.from != null && b.from < R.y + 3) === behind) billow(g, R, A, b, sx, sy, u, top, bottom, behind ? 0.35 : 0.9, hy);
    g.globalAlpha = 1; if (behind) return;
    const W = S.world, fast = S.down > 0 || S.ended ? 0 : W.on || W.hop ? 0.35 + 0.13 * Math.max(0, W.i) : S.air > 0 && (W.leap || W.lip) ? 0.8 : Math.min(1, (S.sling || 0) / 0.3);
    if (fast > 0.05) { g.lineCap = 'round'; g.strokeStyle = '#ffffff'; const Y = R.y - (W.up || 0); for (let j = 0; j < 22; j++) { const h = hash(j * 4.3), c = (R.t * (2.2 + h) + h * 7) % 1, x = R.x + (j % 2 ? 1 : -1) * (5 + 17 * hash(j * 2.9)), y = Y + 34 - 84 * c, l = 6 + 11 * h; g.globalAlpha = 0.55 * fast * Math.sin(Math.PI * c); g.lineWidth = (0.2 + 0.3 * h) * u; g.beginPath(); g.moveTo(sx(x), sy(y)); g.lineTo(sx(x + (R.x - x) * 0.05), sy(y - l)); g.stroke(); } g.globalAlpha = 1; }
  }, null, []);
}

export const height = S => (S.air > 0 ? S.world.up || 0 : 0);
export const carried = S => (S.air > 0 ? 0 : S.world.up || 0);
export const stands = S => !(S.air > 0);
export const shadow = () => 'rgba(52,84,164,.5)';
export const over = S => ((S.world.up || 0) > 0.5 && S.world.lip ? OVER : (S.world.up || 0) > 0.5 ? 20 : 0);
export const under = S => over(S) - 0.5;
export const lookUp = S => 0.85 * (S.world.up || 0);
export const wet = S => !!(S.world.on || S.world.hop || S.world.gap);
export function floor(S) {
  const W = S.world; if (!(S.air > 0) || W.seg !== 2) return 0; const s = alongAt(S.y), o = W.e - s, d = S.x - railAt(G.T2, s)[0]; if (s < 0 || Math.abs(d) > W_ + 0.5 || o < 0 || o > TR.len) return 0;
  for (let i = 0; i <= N; i++) { const [a, b] = spanOf(i); if (o >= a && o <= b) return roofAt(i, d); } return o < TR.eng[1] ? 14 : 0;
}
export function stance(S) {
  const W = S.world; if (S.down > 0) return null; const ln = clamp(S.vx / 62, -0.95, 0.95), hump = (x, c, w) => Math.max(0, 1 - ((x - c) / w) ** 2), q = S.air > 0 && S.flight ? clamp(1 - S.air / S.flight.air, 0, 1) : 0;
  if (W.hop && S.air > 0) return { lift: 0.3 * Math.sin(Math.PI * q), ln, cast: 1, trick: { ext: Math.max(hump(q, 0, 0.3), 0.7 * hump(q, 0.92, 0.28)), tuck: 0.75 * hump(q, 0.48, 0.34), arms: 0, spread: 0.35 * hump(q, 0.5, 0.45) } };
  if (W.climb && S.air > 0) return { lift: 0.6 * Math.sin(Math.PI * q), ln, cast: 1, trick: { ext: Math.max(hump(q, 0, 0.3), 0.7 * hump(q, 0.94, 0.26)), tuck: 0.6 * hump(q, 0.55, 0.36), arms: 0, spread: 0.6 * hump(q, 0.4, 0.4) } };
  if (W.drop && S.air > 0) return { lift: 0.6 * Math.sin(Math.PI * q), ln, cast: 1, trick: { ext: 0.8 * hump(q, 0.95, 0.3), tuck: 0.6 * hump(q, 0.5, 0.4), arms: 0, spread: 0.7 * hump(q, 0.3, 0.4) } };
  if (S.air > 0 && ((W.lip && !W.off) || (W.leap && !W.land))) return { lift: 0.9 * Math.sin(Math.PI * q), ln: ln * 0.7, cast: 1, trick: { ext: Math.max(0.8 * hump(q, 0, 0.18), 0.8 * hump(q, 0.97, 0.16)), tuck: 0.12, arms: 0, spread: ss(q / 0.12) * (1 - ss((q - 0.86) / 0.12)) } };
  if (W.lean && S.air > 0 && !W.lip) {
    const k = W.thrown.filter(Boolean).length; return { lift: 0.5 * Math.sin(Math.PI * q), ln: ln * 0.6, cast: 1, trick: { ext: Math.max(0.8 * hump(q, 0, 0.2), 0.7 * hump(q, 0.97, 0.2)), tuck: k < 2 ? 0.75 * hump(q, 0.5, 0.36) : 0.1, arms: 0, spread: k < 2 ? 0.3 * hump(q, 0.5, 0.4) : ss(q / 0.18) * (1 - ss((q - 0.8) / 0.16)) } };
  }
  if (W.on && W.brink > 0) { const k = ss(W.brink / 0.1); return { lift: 0, ln: lerp(ln, 0.42 * Math.sin(S.time * 21) - 0.28, k), cast: 1, trick: { absorb: 0.25 * k, arms: 0, spread: 0.8 * k } }; }
  const a = W.on > 0 && W.i >= 0 ? S.time - W.on : 9; if (a < 0.4) return { lift: 0, ln, cast: 1, trick: { absorb: 0.8 * (1 - ss(a / 0.4)) } };
  if (W.on && W.tap && W.tap.name === 'roof' && (W.tap.t != null || W.near > 0)) return { lift: 0, ln, cast: 1, trick: { absorb: W.tap.t != null ? 0.75 : 0.45 * ss(W.near) } };
  return null;
}
export const row = S => { const W = S.world; return W.on && W.i > 0 && W.i < N && S.time - W.on < 1.3 ? W.rode : 0; };
export const tally = (S, most = 0) => { const n = S.world.rode || 0; return n || most ? { label: 'Coaches', n, text: n + ' of ' + N, best: most > n ? 'best ' + most : most === n ? 'your best' : most ? 'new best' : '' } : null; };
