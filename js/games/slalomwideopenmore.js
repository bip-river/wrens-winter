import { keep } from './slalompalette.js';
import { resting, restPics } from './slalomrest.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2, mod = (a, n) => ((a % n) + n) % n;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const MADE = new Map(), once = (key, f) => { let v = MADE.get(key); if (v === undefined) MADE.set(key, v = f()); return v; };
resting(() => restPics(MADE));
const painted = (key, h, y0, color) => (typeof document === 'undefined' ? null : once(key, () => keep(() => {
  const c = canvas(124, h), q = c.getContext('2d'), I = q.createImageData(124, h); for (let j = 0, o = 0; j < h; j++) for (let i = 0; i < 124; i++, o += 4) { const [r, a, b, k = 1] = color(i - 11.5, j + y0 + 0.5); I.data[o] = r; I.data[o + 1] = a; I.data[o + 2] = b; I.data[o + 3] = 255 * k; } q.putImageData(I, 0, 0); return c;
}, null, [])));
const over = (g, im, y0, h, how, sx, sy) => { if (!im) return; g.save(); g.globalCompositeOperation = how; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'medium'; g.globalAlpha = 1; g.drawImage(im, sx(-12), sy(y0), sx(112) - sx(-12), sy(y0 + h) - sy(y0)); g.restore(); };

export const outline = x => -0.62 * (x - 50) + 9 * Math.sin(x * 0.061 + 1.1) + 4.5 * Math.sin(x * 0.137 + 0.4) + 2 * Math.sin(x * 0.31);

export const DAWN = 508, DAWNS = 1250;
export function firstLight(g, edge, top, sx, sy) {
  if (top > DAWNS) return;
  over(g, painted('dawn', DAWNS + 400, -400, (x, y) => { const d = y - edge(x), k = ss((d + 13) / 26); return mix(mix([166, 172, 214], [226, 190, 208], ss((d + 190) / 180)), mix([255, 233, 206], [255, 255, 255], ss(d / (DAWNS - 560))), k); }), -400, DAWNS + 400, 'multiply', sx, sy);
}
export const lowMist = y => 0.36 * ss((y - 120) / 150) * (1 - ss((y - 440) / 90)), ROSY = [232, 220, 236];
export function hollows(g, L, sx, sy, u, top, bottom, sun) {
  for (const [x, y, a, wide] of L) { if (y < top - 12 || y > bottom + 12) continue; g.save(); g.translate(sx(x), sy(y)); g.scale(1, 0.72); g.rotate(-a); const w = 0.62 * wide * u, h = 1.05 * wide * u;
    for (const [dx, dy, k, c, q] of [[0.05, 0.07, 1.1, '255,255,255', 0.75], [0, 0, 1, sun > 0.5 ? '147,169,221' : '150,158,196', 0.62], [-0.05, -0.05, 0.72, '128,146,198', 0.3]]) { const f = g.createRadialGradient(0, 0, 0, 0, 0, 1); f.addColorStop(0, `rgba(${c},${q})`); f.addColorStop(0.72, `rgba(${c},${q * 0.9})`); f.addColorStop(1, `rgba(${c},0)`); g.save(); g.translate(dx * w, dy * h); g.scale(w * k, h * k); g.fillStyle = f; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore(); } g.restore(); }
}

export const FROST = { near: 19, wave: 120, far: [175, 175, 330], takes: 1.5 };
const TINTS = ['#ffffff', '#ffffff', '#fff0c4', '#cfe2ff', '#ffd6ea', '#d2fff0'];
const star = i => once('star' + i, () => keep(() => {
  const c = canvas(64, 64), q = c.getContext('2d'), f = q.createRadialGradient(32, 32, 0, 32, 32, 14); f.addColorStop(0, TINTS[i]); f.addColorStop(0.25, TINTS[i]); f.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = f; q.globalAlpha = 0.9; q.fillRect(0, 0, 64, 64);
  q.globalAlpha = 1; for (const [a, l, w] of [[0, 31, 1.5], [Math.PI / 2, 31, 1.5], [Math.PI / 4, 13, 1.1], [-Math.PI / 4, 13, 1.1]]) { q.save(); q.translate(32, 32); q.rotate(a); const h = q.createLinearGradient(-l, 0, l, 0); h.addColorStop(0, 'rgba(255,255,255,0)'); h.addColorStop(0.5, TINTS[i]); h.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = h; q.beginPath(); q.moveTo(-l, 0); q.quadraticCurveTo(0, -w, l, 0); q.quadraticCurveTo(0, w, -l, 0); q.fill(); q.restore(); } return c;
}, null, []));
export const frost = () => ({ waves: [], shed: new Map(), bits: [] });
export function frostStep(F, t, movers, trees, on) {
  for (const [i, [x, y, name]] of trees.entries()) {
    if (F.shed.has(i) || +name.slice(1) > 10) continue; let at = null;
    for (const [mx, my, mv] of movers) if (mv > 12 && Math.abs(my - y) < 12 && Math.abs(mx - x) < FROST.near) at = t;
    for (const w of F.waves) { const d = Math.hypot(w.x - x, w.y - y); if (d < w.far && t - w.t > d / FROST.wave) at = t; }
    if (at != null) { F.shed.set(i, at); on.shed(i, x, y); }
  }
  F.waves = F.waves.filter(w => t - w.t < 3.2);
}
const twinkle = (t, s, sharp = 10) => Math.max(0, Math.sin(t * (2.2 + 3 * hash(s * 1.7)) + s * 2.4)) ** sharp;
const flash = (g, x, y, r, i, a) => { if (a < 0.03) return; g.globalAlpha = Math.min(1, a); g.drawImage(star(i % TINTS.length), x - r, y - r, 2 * r, 2 * r); };
export function frostWaves(g, F, t, top, bottom, sx, sy, u) {
  if (!F || !F.waves.length || typeof document === 'undefined') return; g.save(); for (const w of F.waves) { const e = t - w.t, r = e * FROST.wave, k = 1 - r / w.far; if (k <= 0) continue; for (let j = 0; j < 280; j++) { const a = TAU * hash(j * 3.3 + w.x), d = r - 34 * hash(j * 7.1) ** 1.5; if (d < 3) continue; const x = w.x + Math.cos(a) * d, y = w.y + Math.sin(a) * d * 0.8; if (y < top || y > bottom || x < -12 || x > 112) continue; flash(g, sx(x), sy(y), (1.2 + 2.2 * hash(j * 5.9)) * u, j, k ** 0.6 * (0.35 + 0.65 * hash(j + Math.floor(t * 12)))); } } g.restore();
}
export function frostTree(g, F, i, t, s, k, X, Y, u, white, bare) {
  const at = F.shed.get(i), p = at == null ? -1 : (t - at) / FROST.takes; if (p < 0) { white(1); if (s) for (let j = 0; j < 9; j++) flash(g, X + (s.x + s.w * (0.15 + 0.7 * hash(j * 3.9 + i))) * k * u, Y + (s.y + s.h * (0.08 + 0.7 * hash(j * 6.1 + i))) * k * u, (1.2 + 1.6 * hash(j + i)) * u, j + i, 0.95 * twinkle(t, j * 5 + i * 13, 14)); g.globalAlpha = 1; return; }
  bare(); if (p >= 1.6) return; const q = ss(p / 0.55); if (q < 1) { white(1 - q); g.globalAlpha = 1; } if (!s) return;
  const e = p * FROST.takes, I = puff(); for (let j = 0; j < 64; j++) { const h = hash(j * 3.7 + i), h2 = hash(j * 8.3 + i), h3 = hash(j * 1.9 + i * 3), d = e - 0.35 * h3; if (d < 0) continue; const z0 = -(s.y + s.h * (0.04 + 0.62 * h2)) * k, z = z0 - (9 * d + 13 * d * d) * (0.6 + 0.6 * h3); if (z < -1) continue; const x = (s.x + s.w * (0.1 + 0.8 * h)) * k + 3.4 * Math.sin(d * 2.3 + h * 9) * d, a = (1 - ss((p - 0.9) / 0.7)); if (j % 3 === 0) { const r = (2 + 3.4 * h2) * (0.6 + 0.7 * d) * u; g.globalAlpha = 0.6 * a * ss(d / 0.1); g.drawImage(I, X + x * u - r, Y - z * u - r, 2 * r, 2 * r); } flash(g, X + x * u, Y - z * u, (1.1 + 1.9 * h2) * u, j, a * (0.25 + 0.75 * hash(j * 2.1 + Math.floor(t * 14)))); } g.globalAlpha = 1;
}
const puff = () => once('puff', () => keep(() => { const c = canvas(64, 64), q = c.getContext('2d'), f = q.createRadialGradient(32, 32, 0, 32, 32, 32); f.addColorStop(0, 'rgba(250,252,255,.95)'); f.addColorStop(0.5, 'rgba(244,248,255,.45)'); f.addColorStop(1, 'rgba(240,246,255,0)'); q.fillStyle = f; q.fillRect(0, 0, 64, 64); return c; }, null, []));
const TALL = 260;
const EACH = 7;
export function hoar(g, y0, t, top, bottom, sx, sy, u) {
  if (typeof document === 'undefined') return; g.save(); for (let j = Math.floor(top / EACH); j <= bottom / EACH; j++) for (let i = -2; i < 16; i++) { const s = i * 7.1 + j * 23.3, h = hash(s), h2 = hash(s * 1.7 + 3), p = (y0 * (0.011 + 0.012 * h2) + t * 0.12 + h * 9) % 1, a = p < 0.16 ? Math.sin(p / 0.16 * Math.PI) ** 2 : 0; if (a < 0.05) continue; flash(g, sx((i + h) * EACH), sy((j + h2) * EACH), (1.1 + 2.3 * hash(s * 3.1) ** 2) * u, Math.floor(h * 60), a); } g.restore();
}
export function frostBits(g, F, t, sx, sy, u, top, bottom) {
  if (typeof document === 'undefined') return; g.save(); for (const b of F.bits) { const e = t - b.t, d = 1.5, q = (1 - Math.exp(-d * e)) / d, z = Math.max(0, b.z + b.vz * q - 5.5 * e * e), x = b.x + b.vx * q, y = b.y + b.vy * q - z, k = 1 - e / b.life; if (k <= 0 || y < top || y > bottom) continue; flash(g, sx(x), sy(y), b.r * (0.8 + 0.6 * k) * u, b.i, Math.min(1, k * 2) * (0.3 + 0.7 * Math.sin(e * (17 + b.i % 11) + b.i) ** 2)); } g.restore();
}
export function diamondDust(g, t, top, bottom, sx, sy, u) {
  if (typeof document === 'undefined') return; g.save(); for (let j = 0; j < 130; j++) { const h = hash(j * 3.7 + 5), h2 = hash(j * 7.3 + 1), deep = j % 4 ? 1.02 : 1.45, a = twinkle(t, j * 3.1, 16); if (a < 0.05) continue; const x = -12 + mod(h * 124 + 1.6 * t * (0.5 + h2) + 1.5 * Math.sin(t * 0.6 + j), 124), y = top - 8 + mod(h2 * TALL + 3.2 * t - top * deep, TALL); if (y > bottom + 3) continue; flash(g, sx(x), sy(y), (deep > 1.2 ? 3.6 : 2.1) * (0.6 + 0.7 * h) * u, j, a); } g.restore();
}
