import { keep } from './slalompalette.js';
import { seenAt } from './slalomrise.js';
import { LAY as G } from './slalomwideopenlay.js';
import { resting, restPics } from './slalomrest.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2, mod = (a, n) => ((a % n) + n) % n;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const MADE = new Map(), once = (key, f) => { let v = MADE.get(key); if (v === undefined) MADE.set(key, v = f()); return v; };
resting(() => restPics(MADE));

const CELL = 256;
const wisps = () => once('wisps', () => keep(() => {
  const c = canvas(CELL, CELL), q = c.getContext('2d'), I = q.createImageData(CELL, CELL), N = (x, y, n, s) => { const X = x / CELL * n, Y = y / CELL * n, i = Math.floor(X), j = Math.floor(Y), a = ss(X - i), b = ss(Y - j), h = (u, v) => hash(mod(u, n) * 13.7 + mod(v, n) * 91.3 + s); return lerp(lerp(h(i, j), h(i + 1, j), a), lerp(h(i, j + 1), h(i + 1, j + 1), a), b); };
  for (let y = 0, o = 0; y < CELL; y++) for (let x = 0; x < CELL; x++, o += 4) { const v = 0.5 * N(x, y, 4, 1) + 0.27 * N(x, y, 9, 2) + 0.15 * N(x, y, 19, 3) + 0.08 * N(x, y, 40, 4); I.data[o] = 246; I.data[o + 1] = 248; I.data[o + 2] = 252; I.data[o + 3] = 255 * ss((v - 0.36) / 0.36); }
  q.putImageData(I, 0, 0); return c;
}, null, []));
let F = null;
export function mist(g, S, R, top, bottom, sx, sy, u, lies, color) {
  if (typeof document === 'undefined') return; const P = 2, W = 124 * P, H = Math.ceil((bottom - top + 4) * P), c = F || (F = canvas(W, H)); if (c.height < H) c.height = H; const q = c.getContext('2d'), t = R.now, y0 = top - 2, at = y => (y - y0) * P, D = Math.max(lies(R.y), 0.7 * lies(R.y + 60));
  q.globalCompositeOperation = 'copy'; const L = q.createLinearGradient(0, 0, 0, H), col = a => `rgba(${color},${clamp(a, 0, 1).toFixed(3)})`;
  for (const [d, a] of [[-60, 0.62], [-34, 0.4], [-14, 0.12], [10, 0.04], [34, 0.2], [62, 0.42], [92, 0.62], [124, 0.77], [170, 0.9]]) { const p = at(R.y + d) / H; if (p >= 0 && p <= 1) L.addColorStop(p, col(a * lies(R.y + d) * 1.02)); } q.fillStyle = L; q.fillRect(0, 0, W, H);
  q.globalCompositeOperation = 'source-over'; const T = wisps();
  for (const [size, vx, vy, a, o] of [[150, 2.4, 1.1, 0.62, 0], [88, -3.6, 1.8, 0.4, 61]]) { const s = size * P, x0 = -mod(t * vx + o, size) * P, z0 = at(Math.floor((y0 - t * vy) / size) * size + t * vy + o - size); q.globalAlpha = a * D; for (let y = z0; y < H; y += s) for (let x = x0; x < W; x += s) q.drawImage(T, x, y, s, s); }
  q.globalAlpha = 1; q.globalCompositeOperation = 'destination-out'; const X = (R.x + 12) * P, Y = at(R.y + 5), r = 46 * P, e = q.createRadialGradient(X, Y, 0, X, Y, r); for (const [k, a] of [[0, 0.94], [0.3, 0.86], [0.6, 0.45], [1, 0]]) e.addColorStop(k, `rgba(0,0,0,${a})`); q.fillStyle = e; q.fillRect(0, 0, W, H);
  g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'medium'; g.globalAlpha = 1; g.drawImage(c, 0, 0, W, H, sx(-12), sy(y0), 124 * u, H / P * u); g.restore();
}

const MOON = [112, 128, 168], WARM = [176, 92, 6];
export const WINDOWS = [[-6.8, 7.2, 0], [9.3, 5.3, 0], [-9.2, 4.4, 1], [5.7, 6.9, 1]].map(([x, y, i]) => [G.house[i][0] + x, G.house[i][1] + y]);
const flick = (t, s) => 0.93 + 0.05 * Math.sin(t * 9.1 + s * 5) + 0.04 * Math.sin(t * 14.7 + s * 11);
export const glow = ([r, a, b]) => once('glow' + r + a + b, () => keep(() => { const c = canvas(128, 128), q = c.getContext('2d'), f = q.createRadialGradient(64, 64, 0, 64, 64, 64); for (let i = 0; i <= 12; i++) { const d = i / 12; f.addColorStop(d, `rgba(${r},${a},${b},${((1 / (1 + (d * 3.4) ** 2) - 1 / (1 + 3.4 ** 2)) * (1 + 1 / 3.4 ** 2)).toFixed(4)})`); } q.fillStyle = f; q.fillRect(0, 0, 128, 128); return c; }, null, []));
export const lanterns = S => S.gates.flatMap(q => [-1, 1].map(s => [q.x + s * (q.w / 2 + 2.6), q.y + 1.4, q]));
export const lantern = () => once('lantern', () => keep(() => {
  const c = canvas(48, 72), q = c.getContext('2d'); q.lineJoin = 'round';
  q.strokeStyle = '#17151a'; q.lineWidth = 3; q.beginPath(); q.arc(24, 17, 12, Math.PI, 0); q.stroke(); q.fillStyle = '#1b191f'; q.beginPath(); q.moveTo(12, 26); q.lineTo(18, 15); q.lineTo(30, 15); q.lineTo(36, 26); q.closePath(); q.fill();
  const f = q.createRadialGradient(24, 44, 1, 24, 44, 20); f.addColorStop(0, '#fffbe6'); f.addColorStop(0.35, '#ffd884'); f.addColorStop(1, '#e88a2c'); q.fillStyle = f; q.beginPath(); q.roundRect(12, 26, 24, 34, 4); q.fill();
  q.strokeStyle = '#1b191f'; q.lineWidth = 2.4; q.strokeRect(12, 26, 24, 34); q.beginPath(); q.moveTo(24, 26); q.lineTo(24, 60); q.globalAlpha = 0.55; q.stroke(); q.globalAlpha = 1; q.fillStyle = '#1b191f'; q.beginPath(); q.roundRect(9, 59, 30, 7, 2); q.fill(); q.fillStyle = 'rgba(236,242,255,.95)'; q.beginPath(); q.ellipse(24, 15, 7, 2.6, 0, 0, TAU); q.fill(); return c;
}, null, []));
const beam = () => once('beam', () => keep(() => { const c = canvas(104, 124), q = c.getContext('2d'), I = q.createImageData(104, 124); for (let y = 0, o = 0; y < 124; y++) for (let x = 0; x < 104; x++, o += 4) { const d = y / 124, w = 5 + 40 * d, e = (x - 51.5) / w, a = Math.exp(-2.6 * e * e) * ss(d / 0.16) * (1 - ss((d - 0.22) / 0.78)); I.data[o] = 158; I.data[o + 1] = 140; I.data[o + 2] = 96; I.data[o + 3] = 255 * a; } q.putImageData(I, 0, 0); return c; }, null, []));
let Lm = null;
export function moonlight(g, S, R, top, bottom, sx, sy, u, dark) {
  if (typeof document === 'undefined') return; const W = 124, H = Math.ceil(bottom - top + 4), c = Lm || (Lm = canvas(W, H)); if (c.height < H) c.height = H; const q = c.getContext('2d'), y0 = top - 2, t = R.now, N = lanterns(S).filter(l => l[1] > top - 30 && l[1] < bottom + 30), Q = WINDOWS.filter(l => l[1] > top - 50 && l[1] < bottom + 40);
  q.globalCompositeOperation = 'copy'; q.globalAlpha = 1; q.fillStyle = `rgb(${MOON})`; q.fillRect(0, 0, W, H); if (dark) { q.globalCompositeOperation = 'multiply'; q.imageSmoothingEnabled = true; q.drawImage(dark[0], 0, dark[1] - y0, W, dark[2] - dark[1]); } q.globalCompositeOperation = 'lighter';
  const put = (im, x, y, rx, ry, a) => { q.globalAlpha = clamp(a, 0, 1); q.drawImage(im, x + 12 - rx, y - y0 - ry, 2 * rx, 2 * ry); };
  { const on = R.lamp = lerp(R.lamp ?? 1, S.ended || S.down > 0 ? 0 : 1, 0.06), B = beam(); put(glow([150, 138, 104]), R.x, R.y - 3, 14, 13, 0.72 + 0.28 * on); R.aim = lerp(R.aim || 0, Math.atan2(S.vx || 0, Math.max(20, S.speed || 40)), 0.12); if (on > 0.02) { q.save(); q.translate(R.x + 12, R.y - y0 - 2); q.rotate(-R.aim); q.globalAlpha = 0.8 * on; q.drawImage(B, -26, 0, 52, 62); q.restore(); } }
  N.forEach(([x, y], i) => put(glow(WARM), x, y - 1, 21, 17, flick(t, i))); for (const [x, y] of Q) put(glow(WARM), x, y + 9, 26, 24, 0.9);
  g.save(); g.globalCompositeOperation = 'multiply'; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.globalAlpha = 1; g.drawImage(c, 0, 0, W, H, sx(-12), sy(y0), W * u, H * u); g.restore();
  g.save(); const I = lantern(); for (const [i, [x, y]] of N.entries()) { const w = 1.9 * u; g.globalAlpha = 1; if (I) g.drawImage(I, sx(x) - w / 2, sy(y) - w * 1.42, w, w * 1.5); }
  g.globalCompositeOperation = 'lighter'; const A = glow([255, 150, 60]); N.forEach(([x, y], i) => { g.globalAlpha = 0.5 * flick(t, i); g.drawImage(A, sx(x) - 3.2 * u, sy(y - 1.2) - 3.2 * u, 6.4 * u, 6.4 * u); }); for (const [x, y] of Q) { const [X, Y] = seenAt(x, y + 4, 4); g.globalAlpha = 0.5; g.drawImage(A, sx(X) - 9 * u, sy(Y) - 7 * u, 18 * u, 14 * u); } g.restore();
}
