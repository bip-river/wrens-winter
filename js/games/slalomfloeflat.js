import { PLATES, PLATE, seamAt } from './slalomfloe.js';
import { MAP } from './slalomfloesea.js';

const { min, max, abs, floor } = Math, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const SEA = [16, 30, 42], JADE = [38, 124, 122], SUN = [250, 236, 226], DIM = [150, 164, 208], ROCK = [92, 84, 88], LIT = new WeakMap();
function lit(im) {
  let c = LIT.get(im); if (c) return c; const w = MAP.w * 4, h = MAP.strip * 4, P = MAP.pad, tall = MAP.strip * 8 + 2 * P, half = h + 2 * P; if (im.width < 2 * w || im.height < tall + 2 * half) return null;
  c = Object.assign(document.createElement('canvas'), { width: w, height: h }); const g = c.getContext('2d', { willReadFrequently: true }), read = (x, y, a, b) => { g.drawImage(im, x, y, a, b, 0, 0, w, h); return g.getImageData(0, 0, w, h).data; };
  const slope = read(0, P, 2 * w, 2 * h), edge = read(w, tall + P, w, h), sun = read(0, tall + half + P, w, h), tone = read(w, tall + half + P, w, h), D = g.createImageData(w, h), d = D.data;
  for (let i = 0; i < d.length; i += 4) {
    const e = 12 * (edge[i] / 255) ** 2 - 2, r = (slope[i] - 128) / 127, s = clamp(0.62 + 0.9 * r, 0, 1) * ss(-0.5, 0.5, 5 * sun[i] / 255 - 2), k = ss(-0.1, 0.15, e), j = ss(-1.4, -0.1, e), t = tone[i] / 255, stone = ss(0.88, 0.94, t);
    for (let q = 0; q < 3; q++) { let v = DIM[q] + (SUN[q] - DIM[q]) * s; v += (ROCK[q] * (0.5 + 0.7 * s) - v) * stone; const sea = SEA[q] + (JADE[q] - SEA[q]) * j * j; d[i + q] = sea + (v - sea) * k; } d[i + 3] = 255;
  }
  g.putImageData(D, 0, 0); LIT.set(im, c); return c;
}
export function paint(g, S, o, A, M, top, bottom, sx, sy, u) {
  const x = sx(M.x0), w = (M.x1 - M.x0) * u; g.fillStyle = `rgb(${SEA})`; g.fillRect(x, sy(top) - 2, w, (bottom - top) * u + 4);
  for (let i = max(0, floor((top - M.y0) / M.strip)); i < M.n && M.y0 + i * M.strip < bottom; i++) { const c = A.g[i] && lit(A.g[i]); if (c) g.drawImage(c, x, sy(M.y0 + i * M.strip), w, M.strip * u + 0.8); }
  for (const { k, mid, y0, y1 } of PLATES) {
    const tip = S.world.tip[k]; if (y1 < top || y0 > bottom || abs(tip) * 42 < PLATE.free) continue; const side = tip > 0 ? 1 : -1, dry = mid + PLATE.free / tip, out = mid + side * 42, a = seamAt(k, dry), b = seamAt(k, out), c = seamAt(k + 1, out), d = seamAt(k + 1, dry);
    const f = g.createLinearGradient(sx(dry), 0, sx(out), 0), deep = clamp((abs(out - mid) * abs(tip) - PLATE.free) / 2, 0, 1); f.addColorStop(0, 'rgba(236,246,246,.75)'); f.addColorStop(0.05, 'rgba(120,180,180,.42)'); f.addColorStop(1, `rgba(24,96,104,${0.45 + 0.45 * deep})`);
    g.fillStyle = f; g.beginPath(); [[dry, a], [out, b], [out, c], [dry, d]].forEach(([p, q], n) => g[n ? 'lineTo' : 'moveTo'](sx(p), sy(q))); g.fill();
  }
  return true;
}
