import { keep } from './slalompalette.js';

const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const SUNLIT = new WeakMap();
function sunOf(im) {
  if (!im) return null;
  let m = SUNLIT.get(im); if (m !== undefined) return m;
  m = null;
  try {
    const c = Object.assign(document.createElement('canvas'), { width: 50, height: 48 }), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, 50, 48);
    const d = x.getImageData(0, 0, 50, 48).data; m = new Uint8Array(2400);
    for (let k = 0; k < 2400; k++) { const r = d[k * 4], g = d[k * 4 + 1], b = d[k * 4 + 2]; m[k] = r > 226 && g > 220 && b > 208 && r - b < 30 ? 1 : 0; }
  } catch { m = null; }
  SUNLIT.set(im, m); return m;
}
export function snowGlints(g, A, t, sx, sy, u, top, bottom, at = null) {
  const M = A.M, cw = (M.x1 - M.x0) / 50;
  keep(() => {
    g.save(); g.fillStyle = '#fff';
    for (let i = Math.max(0, Math.floor((top - M.y0) / M.strip)); i < M.n; i++) {
      const y0 = M.y0 + i * M.strip; if (y0 > bottom) break;
      const m = sunOf(A.g[i]); if (!m) continue;
      for (let k = 0; k < 96; k++) {
        const tw = Math.sin(t * (1.6 + 2.6 * hash(k * 1.9 + i)) + k * 2.4 + i);
        if (tw < 0.82) continue;
        const hx = hash(k * 7.3 + i * 13.1), hy = hash(k * 4.1 + i * 5.7), cx = Math.floor(hx * 50), cy = Math.floor(hy * 48);
        if (!m[cy * 50 + cx]) continue;
        const x = M.x0 + (cx + 0.5) * cw, y = y0 + (cy + 0.5) * 2, r = (0.09 + 0.2 * (tw - 0.82) / 0.18) * u;
        if (y < top - 2 || y > bottom + 2) continue;
        const [X, Y] = at ? at(x, y) : [x, y]; g.globalAlpha = 0.95; g.fillRect(sx(X) - r * 1.8, sy(Y) - r * 0.28, r * 3.6, r * 0.56); g.fillRect(sx(X) - r * 0.28, sy(Y) - r * 1.8, r * 0.56, r * 3.6);
      }
    }
    g.restore();
  }, null, []);
}
