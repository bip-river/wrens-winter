import { keep } from './slalompalette.js';
import { play } from '../core/sfx.js';
import { bell } from './slalomsong.js';
import { openPictures } from './slalompictures.js';
import { snowGlints } from './slalomglints.js';
import { SPRAY } from './slalomspray.js';
import { tapClock } from './slalomtap.js';
import { smoke, streams, streamStep, letGo, mist, motes } from './slalomcliffair.js';
import { reliefOf, raised, keepUp } from './slalomrelief.js';
import { leopard, drawLeopard, drawPrints } from './slalomleopardart.js';
import { PICS, LAYOUT as G, CRACK, LIP, FAR, mid, half, off } from './slalomcliff.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const hump = (x, c, w) => Math.max(0, 1 - ((x - c) / w) ** 2);
const snd = f => { try { f(); } catch {  } };
export const SNOW = '#e9eef8';

const SOFT = {};
function soft(name) {
  if (SOFT[name] || typeof document === 'undefined') return SOFT[name];
  const c = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }), q = c.getContext('2d'), k = { snow: '255,251,244', cold: '196,212,250', shade: '40,54,120', deep: '7,11,40' }[name];
  keep(() => { const f = q.createRadialGradient(32, 32, 0, 32, 32, 32); for (const [a, b] of [[0, 0.98], [0.45, 0.56], [0.75, 0.15], [1, 0]]) f.addColorStop(a, `rgba(${k},${b})`); q.fillStyle = f; q.fillRect(0, 0, 64, 64); }, null, []);
  return (SOFT[name] = c);
}
const dab = (g, im, x, y, rx, ry = rx) => im && g.drawImage(im, x - rx, y - ry, 2 * rx, 2 * ry);

const RUNS = new WeakMap();
function runOf(S, o) {
  const t = (S.time || 0) + (o.stop ? o.stop.t : 0); let R = RUNS.get(S);
  if (!R || t < R.t - 0.05) RUNS.set(S, R = { t, dt: 0, n: 0, shown: -1, seen: S.world.ev.length, bits: [], due: {}, look: {} });
  if (t !== R.t) { R.dt = Math.min(0.05, Math.max(0, t - R.t)); R.t = t; R.n++; }
  R.x = o.x; R.y = o.y; R.calm = !!o.calm; R.d = t - (o.back || 0); R.now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0;
  return o.live === false ? R : see(S, R);
}
const bits = (R, n, f, over = 0) => { for (let j = 0; j < n; j++) R.bits.push({ at: R.d + over * Math.random(), ...f(Math.random(), Math.random(), j) }); };
const every = (R, key, n, f) => { let q = (R.due[key] || 0) + n * R.dt; while (q >= 1) { q--; bits(R, 1, f, R.dt); } R.due[key] = q; };
function placeOf(b, t) { const e = t - b.at, d = b.drag || 0, q = d ? (1 - Math.exp(-d * e)) / d : e; return [b.x + b.vx * q + (b.wind || 0) * e * e, b.y + b.vy * q + 0.5 * (b.sinks || 0) * e * e, Math.max(0, (b.z || 0) + (b.vz || 0) * e - 0.5 * (b.g || 0) * e * e), e / b.life]; }
const burst = (R, x, y, n, k = 1, on = 0) => bits(R, n, (h, h2, j) => { const a = 6.283 * h, q = (12 + 34 * h2) * k; return { behind: j % 4 > 0, x: x + 2.2 * Math.cos(a), y: y + 1.2 * Math.sin(a), z: 0.4, vx: Math.cos(a) * q, vy: Math.sin(a) * q * 0.55 + on, vz: 8 + 20 * h2, r: (0.7 + 1.7 * h2) * Math.sqrt(k), life: 0.5 + 0.5 * h, g: 38, a: 0.95 }; });

function see(S, R) {
  if (R.shown === R.n) return R; R.shown = R.n;
  const W = S.world, E = W.ev, t = R.t, run = R.dt > 0 && S.started && !S.ended;
  if (R.seen > E.length) R.seen = 0;
  for (; R.seen < E.length; R.seen++) { const e = E[R.seen]; if (e[0] > t) break; if (t - e[0] < 1.5) tell(S, R, e); }
  if (!leopard(S, R, openPictures(PICS), (n, f, over) => bits(R, n, f, over))) goatStep(S, R); streamStep(S, R);
  if (run && !(S.down > 0)) {
    const v = S.speed, vx = S.vx || 0, hard = clamp(Math.abs(vx - (R.vx ?? vx)) / R.dt / 300, 0, 1);
    if (W.leap) {
      const k = 1 - ss((t - W.leap.at - 0.5) / 0.9); if (k > 0.03) every(R, 'tail', 70 * k + 10, (h, h2) => ({ behind: true, x: R.x + (h - 0.5) * 5 - vx * 0.03, y: R.y - 1 - 4 * h2, vx: vx * 0.35 + (h - 0.5) * 16, vy: v * (0.62 + 0.2 * h2), sinks: 40, drag: 0.9, r: 0.8 + 1.2 * h * h2, grow: 4, life: 0.5 + 0.5 * h, a: 0.3 * k, mist: h2 > 0.45 }));
    } else if (!(S.air > 0) && !off(S)) {
      const sd = -Math.sign(vx) || 1, on = W.at === 'fins' ? 1 - W.deep : 0;
      const sheet = t - W.whipAt < 0.46 ? 1 - ((t - W.whipAt) / 0.46) ** 2 : 0, side = R.side || 1;
      if (sheet > 0) every(R, 'sheet', 480 * sheet * R.strong, (h, h2) => ({ behind: h2 > 0.25, x: R.x + side * (1 + 2.4 * h), y: R.y + 0.6 - 1.6 * h2, z: 0.4 + 1.5 * h, vx: side * (26 + 62 * h2) * (0.6 + 0.5 * h), vy: v * (0.42 + 0.3 * h), vz: 13 + 20 * h2 * h, g: 26, sinks: 16, drag: 1.5, r: 0.3 + 1.1 * h2 * h2, grow: 2.4 * h, life: 0.6 + 0.8 * h, a: 0.9 }));
      if (hard > 0.15) every(R, 'carve', 110 * hard * (0.7 + on), (h, h2) => ({ behind: true, x: R.x + sd * (0.6 + 1.6 * h), y: R.y + 0.4, z: 0.3, vx: sd * (8 + 20 * h2), vy: v * (0.45 + 0.25 * h), vz: 5 + 9 * h2, g: 34, drag: 0.9, r: 0.4 + 0.9 * h2, life: 0.4 + 0.3 * h, a: 0.85 }));
      if (W.deep > 0.2) every(R, 'deep', 110 * W.deep, (h, h2) => ({ behind: h2 > 0.35, x: R.x + (h - 0.5) * 4.6 + vx * 0.01, y: R.y + 1.2 * h2, z: 0.2 + 1.2 * h2, vx: vx * 0.5 + (h - 0.5) * 24, vy: v * (0.55 + 0.25 * h2), vz: 7 + 11 * h2, g: 40, drag: 1.2, r: 0.8 + 1.3 * h, grow: 1, life: 0.35 + 0.35 * h, a: 0.8 * W.deep }));
    }
    R.vx = vx;
  }
  R.bits = R.bits.filter(b => R.d - b.at < b.life); if (R.bits.length > 520) R.bits.splice(0, R.bits.length - 520);
  return R;
}
const note = n => clamp(Math.floor(n), 0, 10);
function tell(S, R, [, k, a, b, c, d, e]) {
  if (k === 'whip') {
    R.side = -d; R.strong = 1 - 0.6 * Math.abs(c) / 2.8; letGo(R, a, b, -d, S.speed, R.strong);
    bits(R, Math.round(26 * R.strong), (h, h2) => ({ behind: true, x: a - d * (1 + 5 * h2), y: b - 5 + 12 * h, z: 0.8, vx: -d * (10 + 22 * h2), vy: 20 + 50 * h, vz: 4 * h2, g: 10, sinks: 40, drag: 0.8, r: 0.5 + 1.2 * h * h2, grow: 1.6, life: 0.7 + 0.6 * h2, a: 0.7 }), 0.12);
    snd(() => { play('silk', { gain: 0.35 + 0.4 * R.strong, rate: 1.15 + 0.02 * e, lp: 3400 }); play('mist', { gain: 0.35 * R.strong, rate: 1.3, delay: 0.05 }); bell(note(e - 1 > 10 ? 6 + ((e - 1) % 5) : e - 1), { vel: 0.3 + 0.2 * R.strong }); });
  } else if (k === 'sunk') { burst(R, a, b, 26, 0.7, 30); snd(() => { play('plop2', { gain: 0.5, rate: 0.8, lp: 1200 }); play('snowfall', { gain: 0.4, rate: 0.8 }); }); }
  else if (k === 'foot') {
    const q = clamp(d / 6, 0.3, 1) * (e ? 1 : 0.75), v = S.speed, vx = S.vx || 0; bits(R, Math.round(44 * q), (h, h2) => { const w = 6.283 * h; return { behind: h2 > 0.3, x: a + 1.8 * Math.cos(w), y: b + 0.8 + 1.1 * Math.sin(w), z: 0.3, vx: vx * 0.45 + Math.cos(w) * (9 + 24 * h2) * q, vy: v * 0.66 + Math.sin(w) * 12 * q, vz: (6 + 15 * h2) * q, g: 36, drag: 1.8, r: (0.4 + 1.3 * h2 * h2) * q, grow: 1.4 * h2, life: 0.35 + 0.4 * h, a: 0.85 }; });
    if (e) bits(R, Math.round(16 * q), (h, h2, j) => ({ behind: j % 4 > 0, x: a + (h - 0.5) * 7, y: b + 1.5 * h2, z: 0.6, vx: vx * 0.3 + (h - 0.5) * 46, vy: v * 0.5 + 24 * h2, vz: 7 * h2, g: 14, drag: 1.7, r: 1.5 + h2, grow: 5, life: 0.6 + 0.4 * h, a: 0.75 * q, mist: 1 }));
    snd(() => { const pan = clamp((a - 50) / 70, -0.7, 0.7); if (e) play('thud1', { gain: 0.5 * q, rate: 0.74, pan }); play('plunge2', { gain: (e ? 0.42 : 0.2) * q, rate: 1 + 0.18 * hash(b), pan, delay: 0.01 }); });
  }
  else if (k === 'gap') { if (d) snd(() => { play('rush', { gain: 0.42, rate: 1.25 + 0.06 * a }); bell(note(5 + a), { vel: 0.4 }); }); }
  else if (k === 'brush') { const s = Math.sign(a - mid(b)) || 1, q = clamp(c / 36, 0.25, 1); bits(R, Math.round(34 * q), (h, h2) => ({ behind: h2 > 0.4, x: a + s * 1.6, y: b + 2 * h, z: 0.5 + 3 * h2, vx: -s * (6 + 26 * h2), vy: S.speed * (0.4 + 0.5 * h), vz: 10 * h2, g: 60, r: 0.4 + 1.1 * h, life: 0.45 + 0.3 * h2, a: 0.95 })); snd(() => { play('scrape', { gain: 0.45 + 0.4 * q, rate: 0.85 }); play('rock1', { gain: 0.35 * q, rate: 1.2 }); }); }
  else if (k === 'hit') { burst(R, a, b, 50, 1.1, 30); snd(() => { play('rock1', { gain: 0.8 }); play('snowfall', { gain: 0.8, rate: 0.8 }); }); }
  else if (k === 'leap') {
    burst(R, a, LIP, 44, 1.1, 60); bits(R, 90, (h1, h2) => ({ behind: true, x: a + (h1 - 0.5) * 16, y: LIP + 0.8, vx: (h1 - 0.5) * 16, vy: 20 + 46 * h2, sinks: 80, drag: 0.2, r: 0.25 + 0.6 * h2 * h2, life: 0.9 + 0.7 * h2, a: 0.95 }), 0.8);
    bits(R, 22, (h1, h2) => ({ behind: true, x: a + (h1 - 0.5) * 12, y: LIP + 0.6, vx: (h1 - 0.5) * 22, vy: 26 + 40 * h2, sinks: 34, drag: 0.7, r: 1.6 + 1.4 * h2, grow: 6, life: 0.9 + 0.6 * h2, a: 0.34, mist: 1 }), 0.3);
    snd(() => { play('silk', { gain: 1.2, rate: 0.5, lp: 1900 }); play('mist', { gain: 1.1, rate: 0.75, delay: 0.1 }); play('rush', { gain: 0.5, rate: 0.9, delay: 0.15 }); [4, 7, 9].forEach((n, i) => bell(n, { vel: 0.4 + 0.08 * c, after: 0.11 * i })); });
  } else if (k === 'down') {
    const far = c > 100; burst(R, a, b, far ? 80 : 44, far ? 1.7 : 1, far ? 70 : 0);
    if (far) bits(R, 26, (h1, h2, j) => ({ behind: j % 3 > 0, x: a + (h1 - 0.5) * 12, y: b + 3 * h2, z: 1, vx: (h1 - 0.5) * 70, vy: 50 + 60 * h2, vz: 10, g: 12, drag: 1.4, r: 2.2, grow: 8, life: 1.1, a: 0.42, mist: 1 }));
    snd(() => { play('plunge1', { gain: far ? 1 : 0.6, rate: far ? 0.7 : 0.95 }); play('land', { gain: far ? 0.9 : 0.7, rate: 0.8 }); play('mist', { gain: far ? 1 : 0.5, rate: 0.8 }); (far ? [0, 4, 7, 9, 10] : [2, 4]).forEach((n, i) => bell(n, { vel: far ? 0.6 : 0.4, after: 0.07 * i })); });
  }
}
function drawBits(g, R, A, behind, sx, sy, u, top, bottom) {
  const a = soft('snow'), b = soft('cold'), c = A.s.puff; if (!a) return; g.save(); g.imageSmoothingEnabled = true;
  for (const q of R.bits) {
    if (+(q.behind || 0) !== behind || R.d < q.at) continue; const [x, y, z, p] = placeOf(q, R.d); if (p >= 1 || y < top - 12 || y > bottom + 24) continue;
    const r = q.r * (1 - (q.grow ? 0 : 0.35) * p) + (q.grow || 0) * p, h = hash(q.r * 97), on = clamp(q.a * (q.mist ? Math.min(1, p * 8) * (1 - p) ** 1.3 : 1 - p * p), 0, 1), X = sx(x), Y = sy(y - z);
    if (c && (q.mist || r > 0.9)) { const W = c.im.width / 4, H = c.im.height / 2, n = Math.floor(h * 8), k = r * (q.mist ? 2 : 2.3) * u; g.globalAlpha = on * (q.mist ? 1 : 0.38); g.save(); g.translate(X, Y); g.rotate((hash(h * 31) - 0.5) * (2.4 + p)); if (hash(h * 53) > 0.5) g.scale(1, -1); g.drawImage(c.im, (n % 4) * W, (n >> 2) * H, W, H, -k, -k, 2 * k, 2 * k); g.restore(); }
    if (q.mist) continue; g.globalAlpha = on;
    for (let j = 0, n = r > 0.9 ? 6 : r > 0.5 ? 4 : 2; j < n; j++) { const e = 6.283 * hash(h * 71 + j * 2.7), d = (0.2 + r) * (0.2 + 1.5 * hash(h * 41 + j)) * (0.7 + 0.8 * p) * u; dab(g, q.behind && hash(h * 19 + j) > 0.5 ? b : a, X + d * Math.cos(e), Y + d * Math.sin(e), (0.2 + 0.34 * hash(h * 13 + j * 5) ** 2) * u); }
  }
  g.restore();
}

const TURN = [1.35, 1, 0.65, 0.3, 0, -0.3, -0.6, -0.9, -1.2], NOOK = G.nook;
const GOATS = [{ pic: 'nanny', x: NOOK[0] + 13.5, yaw: 0.42, late: 0, low: [2.2, 7.5] }, { pic: 'kid', x: NOOK[0] + 5.2, yaw: 0.75, late: 0.16, low: [1.1, 5.2] }].map(q => ({ ...q, y: NOOK[2] + NOOK[3] * (q.x - NOOK[0]) - 1.1 }));
function goatStep(S, R) {
  if (R.y < NOOK[2] - 330 || R.y > NOOK[2] + 260) return;
  GOATS.forEach((q, i) => {
    const w = R.look[i] || (R.look[i] = { a: -0.1, v: 0, seen: 0 }), dx = R.x - q.x, dy = R.y - q.y, near = Math.hypot(dx, dy) < 190; w.seen += near ? R.dt : 0;
    let to = near && w.seen > 0.25 + q.late ? clamp(Math.atan2(dy, Math.max(4, dx + 14)) - q.yaw, -1.2, 1.35) : -0.1; if (near && w.seen < 0.25 + q.late) to = w.a;
    const k = 60, c = 13; w.v += (k * (to - w.a) - c * w.v) * R.dt; w.a += clamp(w.v, -5, 5) * R.dt; w.near = near;
  });
}
function drawGoat(g, R, A, i, sx, sy, u) {
  const q = GOATS[i], s = A.s[q.pic]; if (!s) return; const w = R.look[i] || { a: -0.1 }, n = TURN.length + 2, W = s.im.width / n, H = s.im.height;
  let j = 0; for (let m = 1; m < TURN.length; m++) if (Math.abs(TURN[m] - w.a) < Math.abs(TURN[j] - w.a)) j = m;
  if (!w.near) { const e = (R.now + q.low[0]) % q.low[1]; if (e < 2.6) j = TURN.length + (e > 0.16 && e < 2.44 ? 1 : 0); }
  g.save(); g.globalAlpha = 0.42; dab(g, soft('shade'), sx(q.x + (i ? 1.6 : 3)), sy(q.y - 0.1), (i ? 4.4 : 7.4) * u, (i ? 1.2 : 1.9) * u); g.globalAlpha = 1; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  const breath = 1 + 0.006 * Math.sin(R.now * 2.1 + i * 2); g.translate(sx(q.x), sy(q.y)); g.scale(1, breath); g.drawImage(s.im, j * W, 0, W, H, s.x * u, s.y * u, s.w * u, s.h * u); g.restore();
}

export const inky = S => { const y = S.y - 46; return !!S.started && !S.ended && y > CRACK[0] + 60 && y < FAR + 6; };
export const haze = S => 0.8 * ss((S.y - CRACK[0]) / 120) * (1 - ss((S.y - LIP - 130) / 90));
const DROP = 60, SHAPE = { cols: 4, lo: -12, hi: 52 };
const fallen = S => { const L = S.world.leap; return S.y >= FAR || (!L && S.y > FAR - 30) ? 1 : L ? clamp(L.p || 0, 0, 1) ** 2 : 0; };
const eyeOf = o => [50, o.y];
function inRelief(g, S, R, A, veil, sx, sy, u, top, bottom) {
  const it = reliefOf(PICS, A.s.high, SHAPE); if (!it) return; const T = g.getTransform(), f = fallen(S), x0 = Math.max(PICS.x0 - 36, (-T.e / T.a - sx(0)) / u), x1 = Math.min(PICS.x1 + 36, ((g.canvas.width - T.e) / T.a - sx(0)) / u), box = [x0, top, x1 - x0, bottom - top];
  keepUp(it, R.now); it.draw(A.g, box, T.a * u, eyeOf(R), { up: [-DROP * f, LIP, FAR, DROP], low: [CRACK[0] + 40, CRACK[0] + 130, LIP - 60, LIP - 10], rise: [2, 10], more: [24, 60], tone: [0.8, 1.18, 6, 40], soft: [9, 6.5], past: A.s.wing && [A.s.wing.im, FAR - 46, FAR + 174], veil: veil && { ...veil, thins: [8, 32] } });
  g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(it.canvas, sx(x0), sy(top), (x1 - x0) * u, (bottom - top) * u); g.restore();
}
export function below(g, S, o, y, sx, sy, draw) {
  const it = y >= FAR && S.world.leap && reliefOf(PICS, openPictures(PICS).s.high, SHAPE); if (it) raised(g, it, eyeOf(o), -DROP * (1 - fallen(S)), sx, sy, draw); else draw();
}
function onRock(g, S, o, x, y, sx, sy, draw) { const it = reliefOf(PICS, openPictures(PICS).s.high, SHAPE); if (it) raised(g, it, eyeOf(o), it.high(x, y) + DROP * fallen(S), sx, sy, draw); else draw(); }
function aloft(g, S, o, z, sx, sy, draw) { const it = reliefOf(PICS, openPictures(PICS).s.high, SHAPE); if (it) raised(g, it, eyeOf(o), z, sx, sy, draw); else draw(); }
function edge(g, S, sx, sy, u) {
  const q = S.world.tap; if (!q || S.ended) return; const t = tapClock(S, q), k = 0.55 * ss((t + 1.5) / 1.2) + 0.8 * hump(t, -0.04, 0.22); if (k < 0.03) return;
  const x = mid(LIP), r = half(LIP) - 0.6, y0 = sy(LIP - 15), y1 = sy(LIP - 0.4), f = g.createLinearGradient(0, y0, 0, y1), way = () => { g.beginPath(); g.moveTo(sx(x - r), sy(LIP - 1.4)); g.quadraticCurveTo(sx(x), sy(LIP + 0.4), sx(x + r), sy(LIP - 1.4)); };
  g.save(); g.lineCap = 'round'; for (const [a, b] of [[0, 0], [0.55, 0.16], [0.85, 0.5], [1, 0.85]]) f.addColorStop(a, `rgba(255,240,206,${b})`);
  g.globalAlpha = Math.min(1, k); g.fillStyle = f; way(); g.lineTo(sx(x + r), y0); g.lineTo(sx(x - r), y0); g.closePath(); g.fill();
  g.globalCompositeOperation = 'lighter'; for (const [w, a, c] of [[7, 0.07, '#ff9d3c'], [3.4, 0.11, '#ffb45e'], [1.2, 0.22, '#ffe0ae']]) { g.globalAlpha = Math.min(1, a * k); g.strokeStyle = c; g.lineWidth = w * u; way(); g.stroke(); }
  g.restore();
}
export function ground(g, S, o, top, bottom, sx, sy, u) {
  const R = runOf(S, o), A = openPictures(PICS);
  if (o.live && typeof document !== 'undefined') document.documentElement.classList.toggle('sl-sea', inky(S));
  snowGlints(g, A, R.now, sx, sy, u, top, bottom); SPRAY.amount = 0.14;
  keep(() => { inRelief(g, S, R, A, mist(g, A, R.now, sx, sy, u, top, bottom), sx, sy, u, top, bottom); motes(g, R.now, sx, sy, u, top, bottom); streams(g, A, R, sx, sy, u, top, bottom); smoke(g, A, R.now, sx, sy, u, top, bottom); edge(g, S, sx, sy, u); }, null, []);
}

export function things(S, o, u, sx, sy, top, bottom) {
  const R = runOf(S, o), A = openPictures(PICS), T = [];
  if (!R.leo) GOATS.forEach((q, i) => { if (q.y > top - 40 && q.y - 40 < bottom) T.push({ y: q.y, real: g => keep(() => onRock(g, S, o, q.x, q.y, sx, sy, () => drawGoat(g, R, A, i, sx, sy, u)), null, []) }); });
  if (R.prints) T.push({ y: top - 200, real: g => drawPrints(g, R, sx, sy, u) });
  const l = R.leopard && R.leopard.at; if (l && l.y > top - 40 && l.y - 60 < bottom && R.leopard.act !== 'gone' && R.leopard.act !== 'done') { const y = Math.min(l.y, R.y - 0.7); T.push({ y: y - 0.02, real: g => keep(() => drawBits(g, R, A, 2, sx, sy, u, top, bottom), null, []) }, { y, over: l.y, real: g => keep(() => aloft(g, S, o, l.z, sx, sy, () => drawLeopard(g, S, R, A, sx, sy, u, [soft('deep'), soft('shade')])), null, []) }); }
  if (R.bits.length) T.push({ y: R.y - 0.6, real: g => keep(() => drawBits(g, R, A, 1, sx, sy, u, top, bottom), null, []) });
  return T;
}

export function air(g, S, o, u, sx, sy, top, bottom, under = false) {
  if (under) return;
  const R = runOf(S, o), W = S.world; SPRAY.amount = 1;
  keep(() => {
    drawBits(g, R, openPictures(PICS), 0, sx, sy, u, top, bottom);
    const q = W.leap ? 0.9 * Math.sin(Math.PI * clamp(W.leap.p || 0, 0, 1)) : W.at === 'crack' ? 0.4 * ss((R.t - (R.in ??= R.t)) / 0.6) * ss((30 - half(S.y)) / 22) : 0; if (W.at !== 'crack') R.in = undefined; if (q < 0.04 || S.down > 0) return;
    g.save(); g.lineCap = 'round'; g.strokeStyle = '#ffffff';
    for (let j = 0; j < 18; j++) { const h = hash(j * 4.3), c = (R.d * (1.9 + h) + h * 7) % 1, x = R.x + (j % 2 ? 1 : -1) * (7 + 26 * hash(j * 2.9)), y = R.y + 46 - 104 * c, l = 7 + 12 * h; g.globalAlpha = 0.34 * q * Math.sin(Math.PI * c); g.lineWidth = (0.16 + 0.22 * h) * u; g.beginPath(); g.moveTo(sx(x), sy(y)); g.lineTo(sx(x), sy(y + l)); g.stroke(); }
    g.restore();
  }, null, []);
}

const VIEWS = new WeakMap();
const viewOf = S => { let R = VIEWS.get(S); const t = S.time || 0; if (!R || t < R.t - 0.05) VIEWS.set(S, R = { t, z: 0, v: 0 }); const dt = Math.min(0.05, Math.max(0, t - R.t)); R.t = t; const W = S.world, to = S.y > LIP - 230 && (S.y < LIP || W.leap) ? 1 : 0, w = to ? 2.3 : 1.8; R.v += (w * w * (to - R.z) - 2 * w * R.v) * dt; R.z += R.v * dt; return R; };
export const view = (S, o) => ({ e: 0, z: 1 - (o && o.calm ? 0 : 0.2 * viewOf(S).z), top: 0 });
export const camera = (S, o) => ({ z: 1, at: o && o.calm ? 0 : 0.08 * viewOf(S).z });
export const height = S => (S.air > 0 ? S.world.up || 0 : 0);
export const up = height;
export const floor = S => { const l = S.world.leap; return l ? S.y - Math.max(S.y, l.R >= 240 ? FAR + 8 : LIP + l.R) : 0; };
export const falls = S => (S.world.leap ? [0.06, 0] : [0.85, 0.12]);
export const shadow = () => 'rgba(62,88,176,.62)';
export const nearer = S => (S.world.leap ? 10 * Math.sin(Math.PI * (S.world.leap.p || 0)) : 0.9 * (S.world.up || 0));
export const carried = S => (S.air > 0 || S.world.leap ? 0 : S.world.up || 0), wet = S => !S.world.leap && off(S);
export { knees } from './slalomcliff.js';
export function stance(S) {
  const W = S.world; if (S.down > 0) return null; const ln = clamp((S.vx || 0) / 62, -0.95, 0.95);
  if (S.air > 0 && W.leap) { const p = W.leap.p || 0; return { lift: 0.9 * Math.sin(Math.PI * p), ln: ln * 0.6, cast: 1, trick: { ext: Math.max(0.9 * hump(p, 0, 0.14), 0.8 * hump(p, 0.97, 0.12)), tuck: 0.12, arms: 0.9 * Math.sin(Math.PI * p), spread: 0.9 * ss(p / 0.2) * ss((1 - p) / 0.15) } }; }
  const d = S.time - W.landAt; if (d < 0.62) return { lift: 0, ln, cast: 1, trick: { absorb: 1 - ss((d - 0.06) / 0.56) } };
  const w = S.time - W.whipAt; if (w < 0.42) return { lift: 0, ln, cast: 1, trick: { ext: 0.55 * hump(w, 0.14, 0.2), arms: 0.5 * hump(w, 0.16, 0.24), spread: 0.35 * hump(w, 0.16, 0.24) } };
  return null;
}
