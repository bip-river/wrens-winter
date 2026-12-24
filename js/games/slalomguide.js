import { keep } from './slalompalette.js';
import { RIBBONS } from './slalomcollectart.js';

export const GUIDE = [
  [0.35, 1.1, 0.06, 0.1], [0.7, 0.86, 0.13, 0.11], [1.0, 0.48, 0.17, 0.13], [1.25, 0.2, 0.25, 0.16], [1.45, 0.22, 0.36, 0.2],
  [1.7, 0.52, 0.41, 0.27], [1.93, 0.8, 0.49, 0.36], [2.13, 0.68, 0.61, 0.48], [2.33, 0.32, 0.6, 0.62], [2.53, 0.16, 0.45, 0.74],
  [2.73, 0.4, 0.31, 0.84], [2.93, 0.73, 0.3, 0.92], [3.12, 0.81, 0.42, 0.97], [3.29, 0.64, 0.54, 1], [3.45, 0.4, 0.55, 1],
  [3.6, 0.28, 0.45, 1], [3.75, 0.44, 0.38, 1], [3.9, 0.67, 0.42, 1], [4.06, 0.66, 0.59, 1], [4.24, 0.46, 0.8, 1.02], [4.45, 0.46, 1.1, 1.05], [4.8, 0.6, 1.6, 1.05],
];
export const GUIDE_LOOK = { long: 0.62, wide: 8.5 };
export const guideGone = f => (GUIDE[GUIDE.length - 1][0] - 0.05) * f;

export function guideAt(s) {
  const K = GUIDE, n = K.length;
  if (s <= K[0][0]) return K[0].slice(1);
  if (s >= K[n - 1][0]) return K[n - 1].slice(1);
  let i = 0; while (K[i + 1][0] < s) i++;
  const a = K[Math.max(0, i - 1)], b = K[i], c = K[i + 1], d = K[Math.min(n - 1, i + 2)], h = c[0] - b[0], q = (s - b[0]) / h;
  const h00 = 2 * q ** 3 - 3 * q * q + 1, h10 = q ** 3 - 2 * q * q + q, h01 = -2 * q ** 3 + 3 * q * q, h11 = q ** 3 - q * q;
  return [1, 2, 3].map(j => h00 * b[j] + h10 * h * (c[j] - a[j]) / ((c[0] - a[0]) || 1) + h01 * c[j] + h11 * h * (d[j] - b[j]) / ((d[0] - b[0]) || 1));
}

const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const css = (c, a = 1) => `rgba(${c.map(v => Math.round(Math.max(0, Math.min(255, v)))).join(',')},${a})`;

export function drawGuide(g, W, H, t, f, o) { keep(paint, null, [g, W, H, t / f, o]); }
function paint(g, W, H, s, { a = 1, light = 1, snow = 0, rise = null }) {
  const L = GUIDE_LOOK.long, first = GUIDE[0][0], last = GUIDE[GUIDE.length - 1][0];
  if (a < 0.01 || s < first || s - L > last) return;
  const n = 120, unit = Math.min(W, H * 0.62) / 390, P = [], x0 = W / 2, sw = Math.min(W, H * 0.75);
  for (let i = 0; i <= n; i++) {
    const age = i / n * L, q = s - age; if (q < first) break;
    const [x, y, z] = guideAt(q), up = rise ? (rise(s) - rise(q)) * z : 0;
    P.push([x0 + (x - 0.5) * sw, y * H - up, z * unit, age / L]);
  }
  const m = P.length; if (m < 4) return;
  const E = P.map(([x, y, z, k], i) => {
    const b = P[Math.max(0, i - 1)], c = P[Math.min(m - 1, i + 1)], dx = c[0] - b[0], dy = c[1] - b[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
    const wave = z * (1.5 + 11 * k) * Math.sin(k * 13 - s * 6), turn = 0.5 + k * 8.2 + 0.7 * Math.sin(k * 9 - s * 3.2);
    const w = GUIDE_LOOK.wide * z * Math.min(1, k * 16 + 0.12, (1 - k) * 9 + 0.1);
    const c0 = Math.cos(turn) + 0.4 * Math.sin(turn) * ny;
    const px = x + nx * wave, py = y + ny * wave, ex = nx * w * c0, ey = ny * w * c0;
    return { px, py, ex, ey, w, c0, turn, nx, ny, end: Math.min(1, k * 7, (1 - k) * 7) };
  });
  const [mid, low, high] = RIBBONS.saffron.map(hex), dim = 0.62 + 0.38 * light;
  g.save(); g.lineJoin = g.lineCap = 'round';
  if (snow > 0.01) {
    g.fillStyle = `rgba(52,76,116,${(0.03 * a * snow * (0.4 + 0.6 * light)).toFixed(4)})`;
    const ox = 15 * unit, oy = 19 * unit;
    for (let r = 0; r < 9; r++) {
      const fat = 0.35 + r * 0.17, pad = r * 0.7 * unit, off = e => { const h = e.w * Math.max(0.25, Math.abs(e.c0)) * fat + pad * e.end; return [e.nx * h, e.ny * h]; };
      g.beginPath(); E.forEach((e, i) => { const [x, y] = off(e); g[i ? 'lineTo' : 'moveTo'](e.px + x + ox, e.py + y + oy); }); for (let i = m - 1; i >= 0; i--) { const [x, y] = off(E[i]); g.lineTo(E[i].px - x + ox, E[i].py - y + oy); } g.closePath(); g.fill();
    }
  }
  if (light < 0.9) {
    g.globalCompositeOperation = 'lighter'; g.strokeStyle = css(mid, 0.011 * a * (1 - light));
    for (let q = 1.5; q < 6.5; q += 0.45) { g.lineWidth = E[Math.floor(m / 3)].w * 2 * q; g.beginPath(); E.forEach((e, i) => g[i ? 'lineTo' : 'moveTo'](e.px, e.py)); g.stroke(); }
    g.globalCompositeOperation = 'source-over';
  }
  g.globalAlpha = a;
  const LANES = 3;
  for (let i = m - 2; i >= 0; i--) {
    const p = E[i], q = E[i + 1], front = p.c0 >= 0, open = Math.min(1, Math.abs(p.c0));
    for (let j = 0; j < LANES; j++) {
      const u0 = 1 - 2 * j / LANES, u1 = 1 - 2 * (j + 1) / LANES, lit = Math.abs(Math.cos(p.turn - 0.55 + (j - 1) * 0.42)) ** 6;
      const col = (front ? mix(mix(low, mid, 0.25 + 0.75 * open), high, 0.95 * lit) : mix(low.map(v => v * 0.86), mid, 0.2 * open + 0.6 * lit)).map(v => v * dim);
      g.fillStyle = g.strokeStyle = css(col); g.lineWidth = 0.6;
      g.beginPath(); g.moveTo(p.px + p.ex * u0, p.py + p.ey * u0); g.lineTo(q.px + q.ex * u0, q.py + q.ey * u0); g.lineTo(q.px + q.ex * u1, q.py + q.ey * u1); g.lineTo(p.px + p.ex * u1, p.py + p.ey * u1); g.closePath(); g.fill(); g.stroke();
    }
  }
  g.lineCap = 'butt';
  for (let i = m - 2; i >= 0; i--) {
    const p = E[i], q = E[i + 1], k = Math.max(0, p.c0) ** 0.6; if (k < 0.05 || p.w < 1.2) continue;
    g.strokeStyle = `rgba(255,246,220,${(0.8 * k * dim).toFixed(3)})`; g.lineWidth = Math.max(0.4, p.w * 0.17);
    g.beginPath(); g.moveTo(p.px, p.py); g.lineTo(q.px, q.py); g.stroke();
  }
  g.restore();
}

export function guideLook(t, f, W, H, x, y) {
  const s = t / f; if (s < 3.02 || s > 4.7) return null;
  const [gx, gy] = guideAt(s), dx = W / 2 + (gx - 0.5) * Math.min(W, H * 0.75) - x, dy = gy * H - y;
  return Math.atan2(-dx, dy);
}
