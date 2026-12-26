import { keep } from './slalompalette.js';

export const FLAKES = [
  { deep: 1.0, n: 150, r: [0.34, 0.56], fall: 9, soft: 0, a: 1 },
  { deep: 1.22, n: 96, r: [0.55, 0.92], fall: 11, soft: 0.35, a: 1 },
  { deep: 1.7, n: 30, r: [1.2, 2.1], fall: 15, soft: 1, a: 0.62 },
];
const TALL = 260, WIDE = 124, LEFT = -12, TAU = Math.PI * 2, mod = (a, n) => ((a % n) + n) % n;
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const made = [];
function flake(kind, soft) {
  const at = kind + (soft > 0.7 ? 4 : soft > 0.1 ? 8 : 0); if (made[at]) return made[at];
  const c = document.createElement('canvas'); c.width = c.height = 48; const q = c.getContext('2d');
  keep(() => { const n = soft > 0.7 ? 5 : 7; for (let i = 0; i < n; i++) { const a = TAU * hash(i * 3.1 + kind * 17), d = (i ? 7 : 0) * (0.5 + 0.8 * hash(i * 5.7 + kind)), x = 24 + Math.cos(a) * d, y = 24 + Math.sin(a) * d, r = (soft > 0.7 ? 15 : 9) * (0.7 + 0.5 * hash(i * 9.1 + kind)), f = q.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, 'rgba(255,255,255,.85)'); f.addColorStop(soft > 0.7 ? 0.3 : 0.62, `rgba(255,255,255,${soft > 0.7 ? 0.42 : 0.7})`); f.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = f; q.fillRect(0, 0, 48, 48); } }, null, []);
  return (made[at] = c);
}
export function flakeAt(L, l, j, t, top) {
  const h = hash(j * 3.7 + l * 41), h2 = hash(j * 7.3 + l * 13), h3 = hash(j * 11.9 + l * 29), v = L.fall * (0.75 + 0.5 * h3);
  return [LEFT + mod(h * WIDE + 2.6 * L.deep * Math.sin(t * (0.5 + 0.5 * h2) + h * TAU * 3) + 0.7 * t * L.deep, WIDE), top - 12 + mod(h2 * TALL + v * t - top * L.deep, TALL), L.r[0] + (L.r[1] - L.r[0]) * h3];
}
export function snowfall(g, t, top, bottom, sx, sy, u, k = 1, where = null) {
  if (typeof document === 'undefined' || !(k > 0)) return; g.save(); g.imageSmoothingEnabled = true;
  FLAKES.forEach((L, l) => { for (let j = 0; j < L.n * k; j++) { const [x, y, r] = flakeAt(L, l, j, t, top); if (y > bottom + 3) continue; const q = r * u * 2.6, on = where ? where(x, y) : 1; if (on < 0.02) continue; g.globalAlpha = on * L.a * (0.7 + 0.3 * hash(j * 2.3)); g.drawImage(flake(j % 4, L.soft), sx(x) - q / 2, sy(y) - q / 2, q, q); } });
  g.restore();
}
