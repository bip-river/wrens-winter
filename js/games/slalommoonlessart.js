import { keep } from './slalompalette.js';
import { play } from '../core/sfx.js';
import { bell } from './slalomsong.js';
import { lean } from './slalomdepth.js';
import { openPictures } from './slalompictures.js';
import { downOf, drawGate, leant, postsOf } from './slalomgates.js';
import { FLAGS, GATES, GONE, LAYOUT as G, PICS, SNOWS, iceAt, seen, through } from './slalommoonless.js';
import { RISE, fallAt, footOf, isUp, onFlag, pane, seat, shine, stand, windowIn } from './slalommoonlesshigh.js';
import { resting, restPics } from './slalomrest.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const wave = (x, s) => Math.sin(x + s * 6.1) * 0.6 + Math.sin(x * 2.3 + s * 11.3) * 0.4;
const snd = f => { try { f(); } catch {  } };
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const blind = () => typeof document === 'undefined';
const made = {}, once = (k, f) => made[k] || (made[k] = blind() ? null : keep(f, null, []));
resting(() => restPics(made));

export const SNOW = '#dfe2ec';
export const LOOK22 = { night: [30, 53, 134], under: [24, 62, 112], her: [118, 108, 84], warm: [226, 92, 84], silk: [255, 158, 104], near: '216,255,250' };
const HUES = [[0, [150, 214, 255], [104, 170, 255], [34, 104, 118]], [300, [96, 240, 236], [84, 255, 180], [30, 150, 118]], [890, [96, 240, 236], [84, 255, 180], [30, 150, 118]], [980, [104, 255, 150], [160, 255, 100], [44, 176, 22]], [1240, [104, 255, 150], [160, 255, 100], [44, 176, 22]], [1390, [96, 196, 255], [90, 220, 255], [26, 100, 118]], [1690, [96, 196, 255], [90, 220, 255], [26, 100, 118]],
  [1800, [150, 158, 255], [120, 120, 255], [66, 66, 112]], [2080, [176, 150, 255], [140, 110, 255], [84, 60, 110]], [2340, [176, 150, 255], [140, 110, 255], [84, 60, 110]], [2470, [236, 142, 255], [190, 110, 255], [122, 56, 100]], [2720, [226, 150, 255], [170, 120, 255], [112, 60, 104]], [2880, [96, 240, 220], [84, 255, 180], [30, 130, 100]]];
const tint = {}, hue = y => { const n = Math.max(0, Math.round(y / 24)); return tint[n] || (tint[n] = (() => { const Y = n * 24, i = Math.max(1, HUES.findIndex(h => h[0] > Y)), b = HUES[HUES.findIndex(h => h[0] > Y) < 0 ? HUES.length - 1 : i], a = HUES[HUES.indexOf(b) - 1] || b, u = a === b ? 0 : ss((Y - a[0]) / (b[0] - a[0])), m = k => a[k].map((v, c) => Math.round(lerp(v, b[k][c], u))); return { mid: m(1).join(','), old: m(2), cold: m(3) }; })()); };

const glow = (c, k = 3.2) => once('g' + c + k, () => { const im = canvas(96, 96), q = im.getContext('2d'), f = q.createRadialGradient(48, 48, 0, 48, 48, 48), end = 1 / (1 + k * k); for (let i = 0; i <= 14; i++) { const d = i / 14; f.addColorStop(d, `rgba(${c},${((1 / (1 + (d * k) ** 2) - end) / (1 - end)).toFixed(4)})`); } q.fillStyle = f; q.fillRect(0, 0, 96, 96); return im; });
const dab = (q, im, x, y, rx, ry, a) => { if (!im || a <= 0.004) return; q.globalAlpha = Math.min(1, a); q.drawImage(im, x - rx, y - ry, 2 * rx, 2 * ry); };

const RUNS = new WeakMap(), KEEP = 420;
function runOf(S, o) {
  const t = (S.time || 0) + (o.stop ? o.stop.t : 0); let R = RUNS.get(S);
  if (!R || t < R.t - 0.05) RUNS.set(S, R = { t, dt: 0, n: 0, shown: -1, seen: S.world.ev.length, path: [], on: 0, front: S.y, ahead: 0, eyes: 0, sky: 0, away: 0, puff: [], waves: [], kept: [], lamps: FLAGS.map(() => 0), aim: 0 });
  if (t !== R.t) { R.dt = Math.min(0.05, Math.max(0, t - R.t)); R.t = t; R.n++; }
  R.x = o.x + (o.stop ? o.stop.dx || 0 : 0); R.y = o.y + (o.stop ? o.stop.dy || 0 : 0); R.now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0; R.end = S.ended ? (R.end ?? t) : null;
  return see(S, R, o);
}
const toward = (v, to, k) => v + (to - v) * Math.min(1, k);
export const share = W => 0.35 + 0.65 * ss(W.n / Math.max(1, Math.min(W.at, FLAGS.length)));
function see(S, R, o) {
  if (R.shown === R.n) return R; R.shown = R.n;
  const W = S.world, dt = R.dt, on = W.lit > 0 && !(S.down > 0);
  const own = W.gone ? R.sky > 0.3 && !(S.down > 0) : on; R.on = toward(R.on, own ? 1 : 0, dt * (own ? 9 : 5));
  const last = S.gates[Math.min(S.gates.length - 1, S.next + W.lit)], to = W.gone ? R.y + 420 : on && last ? through(last).at(-1)[1] + 9 : R.y;
  if (W.gone) { R.front = Math.max(R.front, R.y) + 260 * dt; R.away += 230 * dt; if (R.away > 190) R.ahead = 0; }
  else if (on) { if (R.ahead < 0.05) R.front = R.y; R.ahead = toward(R.ahead, 1, dt * 8); R.front = Math.max(R.y, Math.min(to, R.front + dt * (120 + 4.2 * Math.max(0, to - R.front)))); }
  else { R.ahead = toward(R.ahead, 0, dt * 4.2); if (R.ahead < 0.02) R.front = R.y; }
  R.eyes = toward(R.eyes, on || W.gone ? 0 : Math.min(1, W.dark / 4), dt * 1.5);
  const e = W.gone ? S.time - W.gone + (R.end != null ? R.t - R.end : 0) : 0; R.sky = ss((e - 1.0) / 2.6);
  if (W.gone && e > 1.0 && !R.rose && dt) { R.rose = 1; if (o.live) snd(() => { play('silk', { gain: 0.9, rate: 0.42, lp: 1500 }); for (let i = 0; i < 6; i++) bell([0, 2, 4, 7, 9, 11][i], { vel: 0.2 + 0.05 * i, after: 0.15 + 0.24 * i, pan: 0.3 * Math.sin(i * 2) }); }); }
  R.aim = toward(R.aim, Math.atan2(S.vx || 0, Math.max(20, S.speed || 40)), dt * 10);
  const P = R.path, l = P[P.length - 1]; if (S.started && (!l || Math.abs(R.y - l.y) + Math.abs(R.x - l.x) > 1.1) && !(S.down > 0)) { if (l && R.y < l.y - 0.5) P.length = 0; P.push({ x: R.x, y: R.y, on: R.on, t: R.t }); if (P.length > 1200 || P[0].y < R.y - KEEP - 60) P.splice(0, 40); }
  for (const [i, q] of S.gates.entries()) { const now = q.state ? (R.t - (q.at ?? R.t) < 0.25 ? 1 : 0) : !seen(S, i) ? 0 : i === S.next ? 1 : 0.5; R.lamps[i] = toward(R.lamps[i] || 0, now, dt * (q.state ? 3 : 7)); }
  for (; R.seen < W.ev.length; R.seen++) if (o.live && R.t - W.ev[R.seen][0] < 1) happen(R, W.ev[R.seen]);
  R.puff = R.puff.filter(p => R.t - p.t < p.long); keepLight(R, S);
  return R;
}
function happen(R, [, k, a, x, y]) {
  if (k === 'lit') {
    if (iceAt(x, y)) { R.waves.push({ x, y, t: R.t }); if (R.waves.length > 3) R.waves.shift(); snd(() => play('silk', { gain: 0.3, rate: 0.8, lp: 5200 })); }
    if (a > (R.high || 0)) snd(() => { bell([0, 4, 7][a - 1], { vel: 0.3, after: 0.02 }); bell([4, 7, 11][a - 1], { vel: 0.22, after: 0.16 }); play('silk', { gain: 0.35, rate: 1.25 + 0.12 * a, lp: 4200 }); }); R.high = a;
    for (let i = 0; i < 12; i++) { const h = hash(i * 3.1 + y), g = TAU * hash(i * 5.7 + y); R.puff.push({ x: x + 2 * (h - 0.5), y: y + 1, vx: 14 * Math.cos(g) * h, vy: 40 + 60 * h, t: R.t, long: 0.4 + 0.4 * h, r: 0.35 + 0.5 * h }); }
  } else if (k === 'out') { R.high = 0; snd(() => { play('mist', { gain: 0.75, rate: 0.62 }); play('snowfall', { gain: 0.3, rate: 0.6, lp: 1400 }); }); }
  else if (k === 'gone') snd(() => { play('silk', { gain: 0.8, rate: 0.6, lp: 2600 }); play('mist', { gain: 0.6, rate: 0.5, delay: 0.5 }); });
}

const SOLID = (G.trees || []).filter(t => t[4] && t[2] !== 'w'), KEPT = [...SOLID.filter(t => 'gi'.includes(t[2][0])).map(t => ({ x: t[0], y: t[1], r: t[4], ice: t[2][0] === 'i', name: t[2], k: t[3], t })), ...(G.falls || []).map(([x, y], n) => ({ x, y, r: 7, fall: 1, n }))], BLOCKS = KEPT.filter(q => q.ice),
  PALE = SOLID.filter(([x, y, n]) => 'rg'.includes(n[0]) && !SOLID.some(t => t[1] > y && t[1] < y + 26 && Math.abs(t[0] - x) < 8));
const keptAt = (q, up = 0) => (q.fall ? seat(q.x, q.y, 0, fallAt(q.n)) : seat(q.x, q.y, up, footOf(q.t)));
function keepLight(R, S) {
  const dt = R.dt; for (const q of KEPT) { if (q.y < R.y - 130 || q.y > R.y + 170) continue; const i = KEPT.indexOf(q), d = Math.hypot(q.x - R.x, (q.y - R.y - 6) * 0.9), v = Math.max(R.on * ss((q.r * (q.fall ? 5 : 1) + 30 - d) / 22), 0.8 * R.sky); R.kept[i] = Math.max(v, (R.kept[i] || 0) * Math.exp(-dt / 2.6)); }
}
function shadows(q, R, X, Y, top, bottom) {
  q.globalCompositeOperation = 'multiply'; q.globalAlpha = 1;
  for (const [x, y, n, , r] of SOLID) {
    if (y < R.y - 34 || y > R.y + 52 || y > bottom + 4) continue; const dx = x - R.x, dy = y - R.y, d = Math.hypot(dx, dy) || 1, b = ss((52 - d) / 34) * ss((dy / d + 0.45) / 0.5) * (0.35 + 0.65 * Math.max(R.on, R.sky)); if (b < 0.03) continue;
    const ux = dx / d, uy = dy / d, w = r * (n[0] === 't' ? 1.5 : 0.95), L = r + 32;
    for (const [e, z] of [[0.5, 0.9], [0.9, 1.7], [1.15, 2.5]]) {
      const f = q.createLinearGradient(X(x), Y(y), X(x + ux * L), Y(y + uy * L)), v = Math.round(255 * (1 - 0.27 * b)); f.addColorStop(0, `rgb(${v},${v},${Math.round(v + (255 - v) * 0.3)})`); f.addColorStop(0.35, `rgb(${Math.round(v + (255 - v) * 0.35)},${Math.round(v + (255 - v) * 0.35)},${Math.round(v + (255 - v) * 0.5)})`); f.addColorStop(1, '#fff'); q.fillStyle = f;
      q.beginPath(); q.moveTo(X(x - uy * w * e), Y(y + ux * w * e)); q.lineTo(X(x + ux * L - uy * w * z), Y(y + uy * L + ux * w * z)); q.lineTo(X(x + ux * L + uy * w * z), Y(y + uy * L - ux * w * z)); q.lineTo(X(x + uy * w * e), Y(y - ux * w * e)); q.fill();
    }
  }
}
const EYES = (() => { const at = Object.values(G.gates.firs || []), y0 = at[0] ? at[0][2] - 26 : 0, y1 = at.length ? at.at(-1)[2] + 30 : 0, T = (G.trees || []).filter(t => t[2][0] === 't' && t[1] > y0 && t[1] < y1 && ((t[0] > 14 && t[0] < 31) || (t[0] > 69 && t[0] < 86))), out = []; for (const [x, y, , k] of T) if (out.length < 9 && !out.some(e => Math.abs(e.y - y) < 21 && Math.abs(e.x - x) < 40)) out.push({ x: x + (x < 50 ? 4.4 : -4.4) * k, y: y - 1.5, s: hash(x + y), t: T.find(t => t[0] === x && t[1] === y) }); return out; })();
function eyes(g, R, top, bottom, sx, sy, u) {
  const im = glow('190,255,170', 3.4), hot = glow('255,240,190', 2.2);
  for (const e of EYES) { if (e.y < top - 4 || e.y > bottom + 6) continue; const d = Math.hypot(e.x - R.x, e.y - R.y), t = R.now * 0.45 + e.s * 9, blink = (t % 1) < 0.06 || (t % 2.7 > 1.2 && t % 2.7 < 1.26) ? 0 : 1, a = blink * ss((110 - d) / 40) * ss((d - 24) / 8) * (R.y > e.y + 6 ? 0 : 1) * (0.3 + 0.7 * R.on); if (a < 0.03) continue;
    const look = clamp((R.x - e.x) / 60, -1, 1) * 0.35, [X, Y] = seat(e.x, e.y, 3.4, footOf(e.t)); for (const s of [-0.95, 0.95]) { dab(g, im, sx(X + s + look), sy(Y), 1.9 * u, 1.7 * u, 0.75 * a); dab(g, hot, sx(X + s + look), sy(Y), 0.62 * u, 0.72 * u, a); } }
}
const FROST = Array.from({ length: 260 }, (_, i) => [6 + 88 * hash(i * 2.3 + 1), 10 + 300 * hash(i * 4.1 + 2), hash(i * 6.7)]);
function frost(g, R, top, bottom, sx, sy, u) {
  if (top > 320) return; const im = glow('226,246,255', 5);
  for (const [x, y, s] of FROST) { if (y < top || y > bottom) continue; const d = Math.hypot(x - R.x, (y - R.y - 14) * 0.7), l = ss((46 - d) / 34) * (0.35 + 0.65 * R.on); if (l < 0.03) continue; const b = Math.max(0, Math.sin(s * 40 + (x * 0.5 + (y - R.y) * 0.24) + R.now * (0.5 + s))) ** 9, r = (0.7 + 1.5 * s) * u; dab(g, im, sx(x), sy(y), r, r, l * b); }
}
const CRACKS = (G.cracks || []).map(c => { const P = []; for (let i = 0; i < c.length; i += 2) P.push([c[i], c[i + 1]]); return P; });
function cracks(g, S, R, top, bottom, sx, sy, u) {
  if (!G.ice || !R.waves.length || bottom < G.ice[0] || top > G.ice[1]) return; const W = R.waves.filter(w => R.t - w.t < 2.4); if (!W.length) return; g.globalAlpha = 1; g.lineCap = 'round'; g.lineJoin = 'round'; const [r, gg, b] = hue(R.y).mid.split(',');
  const lit = (x, y) => { let v = 0; for (const w of W) { const e = R.t - w.t, d = Math.hypot(x - w.x, y - w.y), f = 20 + 120 * e; if (d < f) v = Math.max(v, (1 - ss((f - d) / 95) * 0.72) * ss((2.4 - e) / 1.3) * ss((170 - d) / 60)); } return v; };
  const bins = [[], [], [], []]; for (const P of CRACKS) { if (P[0][1] < top - 90 || P[0][1] > bottom + 90) continue; for (let i = 3; i < P.length; i += 3) { const [x, y] = P[i]; if (y < top - 6 || y > bottom + 6) continue; const v = lit(x, y) * (1 - 0.8 * i / P.length) * ss((Math.hypot((x - R.x) / 5.5, (y - R.y + 4) / 9) - 0.8) / 0.8); if (v > 0.04) bins[Math.min(3, Math.floor(v * 4))].push([P, i]); } }
  bins.forEach((B, k) => { if (!B.length) return; g.beginPath(); for (const [P, i] of B) { g.moveTo(sx(P[i - 3][0]), sy(P[i - 3][1])); for (let j = i - 2; j <= i; j++) g.lineTo(sx(P[j][0]), sy(P[j][1])); } const v = (k + 0.7) / 4; for (const [w, a, c] of [[3.6, 0.10, `${r},${gg},${b}`], [1.1, 0.26, `${r},${gg},${b}`], [0.3, 0.75, LOOK22.near]]) { g.lineWidth = w * (0.45 + 0.75 * v) * u; g.strokeStyle = `rgba(${c},${(a * v).toFixed(3)})`; g.stroke(); } });
}
function blocks(g, R, top, bottom, sx, sy, u) {
  const near = glow(LOOK22.near, 4); for (const [i, q] of KEPT.entries()) { const a = R.kept[i] || 0; if (!q.fall || a < 0.03 || q.y < top - 24 || q.y > bottom + 24) continue; const [X, Y, k] = keptAt(q); dab(g, glow(hue(q.y).mid, 2), sx(X), sy(Y), 9 * k * u, 11 * k * u, 0.4 * a); for (let j = 0; j < 14; j++) { const h = hash(j * 3.7 + i), b = Math.max(0, Math.sin(h * 40 + R.y * (0.12 + 0.1 * h) + R.now * (1 + h))) ** 6, r = (0.7 + 1.3 * hash(j * 5.3)) * u; dab(g, near, sx(X + 11 * k * (hash(j * 1.9 + i) - 0.5)), sy(Y + 15 * k * (h - 0.5)), r, r, 0.9 * a * b); } }
  const A = openPictures(PICS); for (const q of BLOCKS) { if (q.y < top - 2 || q.y > bottom + 12) continue; const s = A.s[q.name], a = 0.16 + 0.7 * (R.kept[KEPT.indexOf(q)] || 0); if (s) { g.globalAlpha = Math.min(1, a); shine(g, s, q.t, sx, sy, u); } const [X, Y] = keptAt(q, 3); dab(g, glow(hue(q.y).mid, 2.2), sx(X), sy(Y), 9 * u, 9 * u, 0.42 * (a - 0.1)); }
}

const STEP = 3;
function ahead(S, R, y1) {
  const K = [[R.x, R.y, Math.tan(clamp(R.aim, -1.1, 1.1))]], T = []; for (let i = S.next; i < S.gates.length && T.length < 9; i++) T.push(...through(S.gates[i]).filter(p => p[1] > R.y + 2));
  for (let i = 0; i < T.length && K[K.length - 1][1] < y1; i++) {
    const p = K[K.length - 1], [tx, ty] = T[i], n = T[i + 1], x = i ? tx : lerp(R.x + K[0][2] * (ty - R.y), tx, ss((ty - R.y) / (6 + 1.5 * Math.abs(tx - R.x)))); K.push([x, ty, n ? 0.55 * (n[0] - p[0]) / (n[1] - p[1]) : 0]);
  }
  if (K.length < 2) K.push([R.x, R.y + 200, 0]); const out = []; let i = 0;
  for (let y = R.y; y <= y1; y += STEP) { while (i < K.length - 2 && y > K[i + 1][1]) i++; const [x0, a, m0] = K[i], [x1, b, m1] = K[i + 1], h = b - a, q = Math.min(1, (y - a) / h), q2 = q * q, q3 = q2 * q; out.push([(2 * q3 - 3 * q2 + 1) * x0 + (q3 - 2 * q2 + q) * h * m0 + (3 * q2 - 2 * q3) * x1 + (q3 - q2) * h * m1, y]); }
  return R.away > 0 ? out.filter(p => p[1] > R.y + R.away) : out;
}
const wide = d => 0.5 + 5.6 * ss(d / 58);

const F = 0.5; let low = null;
function floor(R, k, top, bottom) {
  const W = WIDE * F, H = Math.ceil((bottom - top + 4) * F), c = low || (low = canvas(W, H)); if (c.height < H) c.height = H; const q = c.getContext('2d'), green = glow([26, 176, 118], 1.7), violet = glow([96, 34, 120], 1.6);
  q.globalCompositeOperation = 'copy'; q.globalAlpha = 1; q.fillStyle = '#000'; q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'lighter';
  for (const [j, V] of R.veils.entries()) for (let i = 0; i < V.length; i += 3) { const [x, y] = V[i], b = R.sky * k * V.a * feet(y); dab(q, green, (x + 12) * F, (y - top) * F, 30 * F, 24 * F, 0.12 * b); dab(q, violet, (x + (j % 2 ? -26 : 26) + 12) * F, (y - top + 10) * F, 40 * F, 34 * F, 0.074 * b); }
  return c;
}
const P = 2, WIDE = 124; let map = null;
function light(g, S, R, way, top, bottom, sx, sy, u) {
  const W = WIDE * P, H = Math.ceil((bottom - top + 4) * P), c = map || (map = canvas(W, H)); if (c.height < H) c.height = H;
  const q = c.getContext('2d'), y0 = top - 2, X = x => (x + 12) * P, Y = y => (y - y0) * P, L = LOOK22, k = share(S.world), n = 1 + 0.45 * R.eyes;
  q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'copy'; q.globalAlpha = 1; q.fillStyle = `rgb(${L.night.map((v, i) => Math.round(Math.min(255, lerp(v * n, L.under[i], 0.9 * R.sky * k))))})`; q.fillRect(0, 0, W, H);
  q.globalCompositeOperation = 'multiply'; const f = q.createLinearGradient(0, 0, W, 0); for (const [d, v] of [[0, 0.62], [0.2, 0.92], [0.34, 1], [0.66, 1], [0.8, 0.92], [1, 0.62]]) f.addColorStop(d, `rgb(${[v, v, 0.3 + 0.7 * v].map(z => Math.round(255 * z))})`); q.fillStyle = f; q.fillRect(0, 0, W, H);
  q.globalCompositeOperation = 'lighter';
  if (R.sky > 0.01) { q.globalAlpha = 1; q.imageSmoothingEnabled = true; q.drawImage(floor(R, k, top, bottom), 0, 0, WIDE * F, Math.ceil((bottom - top + 4) * F), 0, 0, W, Math.ceil((bottom - top + 4) * F) / F * P); }
  q.globalCompositeOperation = 'source-over'; const warm = glow(L.warm, 2), silk = glow(L.silk, 0.9);
  for (const [i, v] of S.gates.entries()) {
    const a = R.lamps[i], T = postsOf(v); if (!(a > 0.01) || v.y < top - 30 || v.y > bottom + 34) continue; const fl = 0.94 + 0.06 * Math.sin(R.now * 2.1 + i * 2.4);
    if (v.kind === 'single') { dab(q, warm, X(v.pole + v.pass * 9), Y(v.y - 0.5), 15 * P, 12 * P, a * fl); dab(q, warm, X(v.pole + v.pass * 5), Y(v.y), 9 * P, 8 * P, a * fl * 0.7); }
    else { for (const [x, y] of T) dab(q, warm, X(x + 2.4), Y(y - 0.5), 17 * P, 13 * P, a * fl * 0.86); if (v.kind === 'closed') dab(q, warm, X(v.x), Y(v.y), 22 * P, 9 * P, a * fl * 0.8); }
    for (const [x, y] of cloths(S, v, 3.2, -10)) dab(q, silk, X(x), Y(y), 6.6 * P, 5.2 * P, 0.2 + 0.8 * a);
  }
  q.globalCompositeOperation = 'lighter';
  const gold = glow([236, 190, 96], 2.2); for (const c of S.collect ? S.collect.items : []) if (!c.got && c.y > top - 6 && c.y < bottom + 6) dab(q, gold, X(c.x), Y(c.y - 2.4), 6 * P, 5 * P, 0.95);
  const cw = R.ahead; if (cw > 0.01) for (let i = 1; i < way.length; i += 2) { const [x, y] = way[i], d = y - R.y, w = wide(d), e = ss((R.front - y) / 22 + 0.15); dab(q, glow(hue(y).cold), X(x), Y(y), (7 + 2.1 * w) * P, 10 * P, cw * e * lerp(0.6, 0.3, ss(d / 90))); }
  for (let i = R.path.length - 1; i >= 0; i -= 3) { const p = R.path[i]; if (p.y < top - 12) break; dab(q, glow(hue(p.y).cold), X(p.x), Y(p.y), 9 * P, 9 * P, 0.42 * p.on * fade(R, p)); }
  for (const [i, o] of KEPT.entries()) { if (o.y < top - 8 || o.y > bottom + 14) continue; const a = R.kept[i] || 0; const [x, y, k] = keptAt(o, 5); if (o.fall) { for (const [r, b] of [[17, 0.8], [9, 1]]) dab(q, glow(hue(o.y).cold), X(x), Y(y), r * k * P, r * 1.15 * k * P, 0.12 + b * a); continue; } dab(q, glow(hue(o.y).cold), X(x), Y(y), (o.r + 6) * P, (o.r + 9) * P, 1.2 * a); }
  const A = openPictures(PICS); for (const t of PALE) { const [, y, n] = t, s = A.s[n]; if (s && y > top - 6 && y < bottom + 26) { q.globalAlpha = n[0] === 'g' ? 0.34 : 0.46; shine(q, s, t, X, Y, P); } }
  shadows(q, R, X, Y, top, bottom); q.globalCompositeOperation = 'lighter';
  dab(q, glow(L.her, 2), X(R.x), Y(R.y - 3), 17 * P, 17 * P, 1); dab(q, glow([90, 90, 90], 2), X(R.x), Y(R.y - 4), 9 * P, 10 * P, 0.9);
  g.save(); g.globalCompositeOperation = 'multiply'; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'medium'; g.globalAlpha = 1; g.drawImage(c, 0, 0, W, H, sx(-12), sy(y0), WIDE * u, H / P * u); g.restore();
}
const fade = (R, p) => (R.sky > 0.3 ? (R.end == null ? 1 : 1 - 0.75 * ss((R.t - R.end - 0.3) / 1.6)) : Math.exp(-(R.t - p.t) / 2.4));

const N = 13;
function threads(g, S, R, way, top, sx, sy, u) {
  const A = R.ahead, L = LOOK22; if (!(A > 0.02) || way.length < 4) return; const y0 = sy(way[0][1]), far = way[way.length - 1][1] - way[0][1];
  const sunk = 1 - A, H0 = hue(R.y + 30), H1 = hue(R.y + 110), line = (off, w, [c, z], a, end) => {
    const m = Math.max(2, Math.min(way.length, Math.floor((far - end) / STEP))); if (m < 3) return; const y1 = sy(way[m - 1][1]), f = g.createLinearGradient(0, y0, 0, y1), near = Math.min(0.2, 9 / Math.max(10, far));
    f.addColorStop(0, `rgba(${c},0)`); f.addColorStop(near, `rgba(${c},${a.toFixed(3)})`); f.addColorStop(0.55, `rgba(${z},${(a * 0.62).toFixed(3)})`); f.addColorStop(0.86, `rgba(${z},${(a * 0.4).toFixed(3)})`); f.addColorStop(1, `rgba(${z},0)`);
    g.strokeStyle = f; g.lineWidth = w * u; g.beginPath(); for (let i = 0; i < m; i++) { const [x, y] = way[i], d = y - R.y; g[i ? 'lineTo' : 'moveTo'](sx(x + off(d, y)), sy(y)); } g.stroke();
  };
  const M = [H0.mid, H1.mid]; g.lineCap = 'round'; g.lineJoin = 'round';
  line((d, y) => 0.12 * wide(d) * wave(y * 0.05, 1), 5.4, M, 0.10 * A, 6); line((d, y) => 0.12 * wide(d) * wave(y * 0.05, 1), 2.6, M, 0.17 * A, 2);
  for (let j = 0; j < N; j++) {
    const b = (j + 0.5) / N * 2 - 1, h = hash(j * 7.3), k = 1 - 0.55 * Math.abs(b), off = (d, y) => wide(d) * (b * (0.8 + 0.5 * sunk) + 0.32 * wave(y * 0.042 + 0.25 * R.now * (h - 0.5), j) + 0.08 * wave(y * 0.19, j + 5)), a = A * k * (0.72 + 0.28 * Math.sin(R.now * (1.1 + h) + j * 2.2)), end = 2 + 26 * hash(j * 3.9) * Math.abs(b);
    if (j % 2) line(off, 1.1, M, 0.3 * a, end); line(off, 0.26 + 0.2 * hash(j * 5.1), j % 3 ? [L.near, L.near] : [H0.old.join(','), H1.old.join(',')], 0.66 * a, end);
  }
  const im = glow(L.near, 4); for (let j = 0; j < 9; j++) { const q = (R.now * (0.75 + 0.3 * hash(j)) + hash(j * 2.7)) % 1, d = q * far, i = Math.min(way.length - 1, Math.floor(d / STEP)), [x, y] = way[i], b = hash(j * 9.1) * 2 - 1; dab(g, im, sx(x + 0.8 * b * wide(d)), sy(y), 1.1 * u, 2.6 * u, 0.62 * A * Math.sin(Math.PI * q)); }
}
function brow(g, S, R, way, sx, sy, u) {
  if (!(R.ahead > 0.05) || way.length < 6) return; const [x, y] = way[way.length - 1], q = S.gates[Math.min(S.gates.length - 1, S.next + S.world.lit)], on = S.world.gone ? 1 : clamp(((q ? through(q).at(-1)[1] + 9 : y) - R.front) / 24, 0, 1), im = glow(hue(R.front).mid, 2.4); if (on < 0.02) return;
  dab(g, im, sx(x), sy(y - 5), 11 * u, 13 * u, 0.5 * on * R.ahead); dab(g, glow(LOOK22.near, 3), sx(x), sy(y - 3), 5 * u, 6 * u, 0.7 * on * R.ahead);
}
function tracks(g, R, top, sx, sy, u) {
  const T = R.path, n = T.length; if (n < 3) return; g.lineCap = 'butt'; g.lineJoin = 'round'; let i1 = n - 1; const from = T.findIndex(p => p.y > top - 4);
  for (let i0; i1 > Math.max(0, from); i1 = i0) {
    i0 = Math.max(0, i1 - (R.y - T[i1].y < 22 ? 1 : 5)); const p = T[i1], a = p.on * fade(R, p) * ss((Math.hypot((p.x - R.x) / 4.6, (p.y - R.y + 5) / 7.5) - 0.55) / 1.1); if (a < 0.02) continue; const age = ss((R.t - p.t) / 1.1), c = LOOK22.near.split(',').map((v, k) => Math.round(lerp(+v, hue(p.y).old[k], age))).join(',');
    for (const [w, b] of [[2.6, 0.12], [1.0, 0.3], [0.42, 0.85]]) { g.strokeStyle = `rgba(${c},${(b * a).toFixed(3)})`; g.lineWidth = w * u; for (const s of [-1.15, 1.15]) { g.beginPath(); for (let i = i0; i <= i1; i++) { const z = T[i], m = T[Math.min(n - 1, i + 1)], l = T[Math.max(0, i - 1)], dx = m.x - l.x, dy = m.y - l.y, h = Math.hypot(dx, dy) || 1; g[i > i0 ? 'lineTo' : 'moveTo'](sx(z.x + s * dy / h), sy(z.y - s * dx / h)); } g.stroke(); } }
  }
}

const STARS = Array.from({ length: 150 }, (_, i) => [hash(i * 1.7), hash(i * 3.3 + 9), hash(i * 5.9 + 4) ** 3, hash(i * 7.7)]);
function mirror(g, S, R, top, bottom, sx, sy, u) {
  if (!G.ice || bottom < G.ice[0] - 30 || top > G.ice[1] + 30) return; const tall = bottom - top, star = glow('196,220,255', 5), warm = glow([255, 140, 70], 2.6);
  for (const [a, b, m, o] of STARS) { const x = 4 + 92 * a, y = top + tall * ((b + 0.03 * Math.sin(a * 9)) % 1); if (!iceAt(x, y) || !iceAt(x + 2, y + 2) || !iceAt(x - 2, y - 2)) continue; const r = (0.55 + 1.5 * m) * u; dab(g, star, sx(x), sy(y), r, r, (0.42 + 0.58 * m) * (0.86 + 0.14 * Math.sin(R.now * (1 + 2 * o) + o * 40))); }
  for (const [i, v] of S.gates.entries()) { const a = R.lamps[i]; if (a > 0.02 && v.y > top - 20 && v.y < bottom + 4) for (const [x, y, f] of postsOf(v)) if (iceAt(x, y + 3)) for (let k = 0; k < 4; k++) dab(g, warm, sx(x + 2.2 * f + 0.7 * Math.sin(k * 2.1 + R.now * 1.4)), sy(y + 4.5 + 3.6 * k), (3.4 - 0.5 * k) * u, 2.5 * u, 0.3 * a * (1 - 0.2 * k)); }
  const k = R.icy = toward(R.icy || 0, iceAt(R.x, R.y + 3) ? 1 : 0, R.dt * 8); if (k > 0.02) { dab(g, glow('112,146,214', 2.2), sx(R.x), sy(R.y - 1), 15 * u, 16 * u, 0.5 * k); dab(g, glow('190,214,255', 2.6), sx(R.x), sy(R.y + 7), 5 * u, 9 * u, 0.34 * k); }
  g.globalAlpha = 1;
}

export function scuffs(g, S, sx, sy, u, top, bottom) {
  const L = S.scrapes; g.save(); g.lineCap = 'round'; g.lineWidth = 0.16 * u; g.strokeStyle = 'rgba(150,190,240,.5)';
  for (const e of [-1, -0.3, 0.4, 1]) { g.beginPath(); for (let i = 1, on = false; i < L.length; i++) { const p = L[i - 1], q = L[i]; if (q.y < top - 4 || q.y > bottom + 4 || Math.hypot(q.x - p.x, q.y - p.y) > 2.2) { on = false; continue; } const w = m => 0.3 + 1.1 * m.k; if (!on) g.moveTo(sx(p.x + e * w(p)), sy(p.y)); g.lineTo(sx(q.x + e * w(q)), sy(q.y)); on = true; } g.stroke(); }
  g.restore(); return true;
}

const rays = () => once('rays', () => { const W = 256, H = 96, im = canvas(W, H), q = im.getContext('2d'), I = q.createImageData(W, H), C = [[200, 255, 214], [70, 255, 170], [40, 196, 190], [112, 92, 255], [196, 84, 226]]; for (let y = 0, o = 0; y < H; y++) for (let x = 0; x < W; x++, o += 4) { const z = 1 - y / (H - 1), X = x / W * TAU, r = 0.5 + 0.22 * Math.sin(5 * X + 2 * Math.sin(3 * X)) + 0.16 * Math.sin(13 * X + 1.3) + 0.12 * Math.sin(29 * X + 2.1), tall = 0.45 + 0.55 * (0.5 + 0.3 * Math.sin(3 * X + 1) + 0.2 * Math.sin(8 * X)), v = ss(z / 0.05) * Math.exp(-2.6 * z / tall) * (1 - ss((z - 0.7) / 0.3)), k = clamp(z / tall * 3.4, 0, 3.999), i = Math.floor(k), f = k - i; for (let c = 0; c < 3; c++) I.data[o + c] = lerp(C[i][c], C[i + 1][c], f); I.data[o + 3] = 255 * clamp(v * (0.35 + 0.9 * r), 0, 1); } q.putImageData(I, 0, 0); return im; });
let hang = null; const D = 1.6, FINE = 2.1;
const VEIL = [[1, 18, 1, 0], [99, 18, 1, 2.6], [-7, 13, 0.55, 4.4], [107, 13, 0.55, 1.2]], feet = y => ss((y - GONE - 100) / 110), HEM = 3;
function veils(R, top, bottom) {
  const t = R.now, y1 = Math.min(bottom + 76, G.fin + 230); return R.veils = VEIL.map(([x, w, a, o], j) => { const V = [], s = j % 2 ? -1 : 1; let l = 0; for (let y = Math.floor(Math.max(top - 4, GONE + 96) / HEM) * HEM; y < y1; y += HEM) { const X = x + w * Math.sin(y * 0.046 + o + s * t * 0.16) + 0.36 * w * Math.sin(y * 0.112 + 2.3 * o - s * t * 0.27), p = V[V.length - 1]; l += p ? Math.hypot(X - p[0], HEM) : y; V.push([X, y, l]); } V.a = a; return V; });
}
function curtains(g, S, R, top, bottom, sx, sy, u) {
  if (R.sky < 0.01) return; const W = Math.ceil(148 * D), H = Math.ceil((bottom - top) * D), c = hang || (hang = canvas(W, H)), im = rays(), k = share(S.world), rise = R.sky, t = R.now; if (c.height < H) c.height = H; const q = c.getContext('2d'), X = x => (x + 24) * D, Y = y => (y - top) * D;
  q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'copy'; q.globalAlpha = 1; q.fillStyle = 'rgba(0,0,0,1)'; q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'lighter';
  const slip = (x0, y0, l0, x1, y1, l1, h, a, edge) => { let w = X(x1) - X(x0); const n = Math.abs(w); if (n < 1) w = w < 0 ? -1 : 1; q.globalAlpha = clamp(a * (Math.min(1, n) + edge), 0, 1); const [ux, uy] = seat(x0, y0, h); q.setTransform(w, Y(y1) - Y(y0), (x0 - ux) / h, (y0 - uy) / h, X(x0), Y(y0)); q.drawImage(im, (((l0 * FINE + t * 2.6) % 240) + 240) % 240, 0, clamp((l1 - l0) * FINE, 1, 15), 96, 0, -h * D, 1, h * D); };
  for (const [j, V] of R.veils.entries()) for (let i = 1; i < V.length; i++) { const [x1, y1, l1] = V[i], [x0, y0, l0] = V[i - 1], b = feet(y1); if (b > 0.01) slip(x0, y0, l0, x1, y1, l1, (j < 2 ? 58 : 74) * rise * (0.8 + 0.2 * wave(y1 * 0.03 + t * 0.2, j)), 0.5 * V.a * k * b * rise, 0.4); }
  if (R.end != null) { const e = R.t - R.end, T = R.path; for (let i = 1, l = 0; i < T.length; i++) {
    const p = T[i], o = T[i - 1], b = ss((e - 0.05 - (R.y - p.y) / 520) / 0.9), d = Math.hypot(p.x - o.x, p.y - o.y); l += d; if (b <= 0 || p.y < top - 2) continue;
    const s = v => v.x + 5.5 * b * Math.sin(v.y * 0.15 + t * 0.8) + 2 * b * wave(v.y * 0.09 + t * 0.9, 2); slip(s(o), o.y - 7 * b, l - d, s(p), p.y - 7 * b, l, 70 * b, 0.85 * k * b, 0.34); } }
  q.setTransform(1, 0, 0, 1, 0, 0);
  g.save(); g.globalCompositeOperation = 'screen'; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'medium'; g.globalAlpha = 1; g.drawImage(c, 0, 0, W, H, sx(-24), sy(top), 148 * u, H / D * u); g.restore();
}

export function ground(g, S, o) { runOf(S, o); }
export function things(S, o, u, sx, sy, top, bottom, w, h) {
  const R = runOf(S, o), A = openPictures(PICS), out = [], hit = S.down > 0 && S.fall && S.fall.o;
  for (const t of G.trees || []) {
    const [x, y, name, k] = t; if (y < top - 12 || y > bottom + 48) continue; const open = windowIn(R, A.s[name], t, S, o);
    out.push({ y: hit && Math.abs(hit.x - x) < 1 && Math.abs(hit.y - y) < 1 ? Math.min(y, o.y - 0.02) : y, real: g => { const s = A.s[name]; if (!s) return; if (isUp()) { pane(g, o, sx, sy, u, open, h => stand(h, s, t, sx, sy, u)); return; } g.translate(sx(x), sy(y)); if (!o.calm) lean(g, sx(x), sy(y), w, h); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'medium'; g.drawImage(s.im, s.x * k * u, s.y * k * u, s.w * k * u, s.h * k * u); } });
  }
  return out;
}
const cloths = (S, q, x, y) => postsOf(q).map(([px, py, f], i, all) => { const a = downOf(S, q, i, all.length), [dx, dy] = a ? leant(a, x * f, y) : [x * f, y]; return onFlag(px, py, dx, dy); });
export const unseen = (S, q) => { const i = S.gates.indexOf(q); return !q.state && !seen(S, i) && !((RUNS.get(S) || { lamps: [] }).lamps[i] > 0.02); };
export function gate(g, S, q, at) {
  const s = GATES && openPictures(PICS).s.gates; if (!s) return; const R = RUNS.get(S), i = S.gates.indexOf(q), a = R ? clamp(R.lamps[i] * 2.4, q.state ? 0.4 : 0, 1) : 1;
  g.save(); g.globalAlpha *= a; drawGate(g, S, q, { ...GATES, im: s.im, cast: () => 0.35 }, at); g.restore();
}
export function air(g, S, o, u, sx, sy, top, bottom, behind = false) {
  if (behind || blind()) return; const R = runOf(S, o), y1 = Math.min(bottom + 6, R.front), way = R.ahead > 0.01 ? ahead(S, R, y1) : []; if (R.sky > 0.01) veils(R, top, bottom);
  keep(() => {
    light(g, S, R, way, top, bottom, sx, sy, u); curtains(g, S, R, top, bottom, sx, sy, u);
    g.save(); g.globalCompositeOperation = 'lighter'; mirror(g, S, R, top, bottom, sx, sy, u); frost(g, R, top, bottom, sx, sy, u); cracks(g, S, R, top, bottom, sx, sy, u); blocks(g, R, top, bottom, sx, sy, u); eyes(g, R, top, bottom, sx, sy, u); g.globalAlpha = 1; tracks(g, R, top, sx, sy, u); threads(g, S, R, way, top, sx, sy, u); brow(g, S, R, way, sx, sy, u);
    const im = glow([255, 132, 48], 3); for (const [i, v] of S.gates.entries()) { const a = R.lamps[i]; if (a > 0.02 && v.y > top - 16 && v.y < bottom + 28) for (const [x, y] of cloths(S, v, 3.6, -10.4)) dab(g, im, sx(x), sy(y), 8 * u, 6.6 * u, 0.22 * a); }
    const sp = glow(LOOK22.near, 3); for (const p of R.puff) { const e = R.t - p.t, q = e / p.long; dab(g, sp, sx(p.x + p.vx * e), sy(p.y + p.vy * e), p.r * 2.2 * u, p.r * 2.2 * u, 0.8 * (1 - q)); }
    g.restore();
  }, null, []);
}

export { RISE };
export const FEEL = { high: SNOWS, gain: 1.9, hop: 3, thump: 10, fall: 120, level: S => iceAt(S.x, S.y) };
export const overlaid = true;
export const dark = () => true, haze = () => 0.8, cast = () => 0.35, shadow = () => 'rgba(20,30,96,.34)', falls = () => [0.5, 0.3];
export const wisp = () => ['214,226,255', 1.5];
export function view(S, o, tall) { const e = o.stop && !o.calm ? ss((o.stop.t - 0.3) / 2.2) : 0, Z = 0.82; return e > 0 ? { e, z: lerp(1, Z, e), top: S.finish + 104 - tall / Z } : null; }
