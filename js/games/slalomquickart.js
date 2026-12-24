import { QLINE, stripX } from './slalomquick.js';

const FADE = 9;
const EVEN = 5;
function midX(q, y) {
  const a = Math.min(EVEN, y - q.y0, q.y1 - 0.01 - y);
  let sum = 0, n = 0;
  for (let d = -a; d <= a + 1e-6; d += Math.max(0.5, a / 5)) { const x = stripX(q, y + d); if (x != null) { sum += x; n++; } }
  return n ? sum / n : stripX(q, y);
}
export function drawQuick(g, u, S, sx, sy, top, bottom, dark = 0) {
  if (!S.quick || !(QLINE.show > 0)) return;
  for (const q of S.quick) {
    if (q.y1 < top - 2 || q.y0 > bottom + 2) continue;
    const y0 = Math.max(q.y0, Math.floor(top) - 2), y1 = Math.min(q.y1 - 1, Math.ceil(bottom) + 2);
    if (y1 <= y0) continue;
    g.save();
    g.lineCap = 'butt'; g.lineJoin = 'round';
    const piece = (y, fn) => { const a = Math.min(1, (y - q.y0) / FADE, (q.y1 - y) / FADE); if (a > 0) fn(a); };
    const path = (ya, yb, dx) => { g.beginPath(); for (let y = ya; y <= yb + 0.6 + 1e-6; y = y + 1 > yb + 0.6 && y < yb + 0.6 ? yb + 0.6 : y + 1) { const x = stripX(q, Math.min(y, q.y1 - 0.01)); if (x == null) continue; const X = sx(x + dx), Y = sy(y); y === ya ? g.moveTo(X, Y) : g.lineTo(X, Y); } };
    const k = Math.min(1, QLINE.show * 1.5) * (dark > 0.5 ? 0.7 : 1);
    if (q.look === 'rut') { rut(g, u, q, sx, sy, k); g.restore(); continue; }
    for (let y = y0; y < y1; y += 3) {
      const yb = Math.min(y1, y + 3);
      piece(y + 1.5, a => {
        const A = a * k;
        if (q.look === 'ice') {
          g.strokeStyle = `rgba(176,212,238,${0.75 * A})`; g.lineWidth = q.half * 1.8 * u; path(y, yb, 0); g.stroke();
          g.strokeStyle = `rgba(232,246,255,${0.9 * A})`; g.lineWidth = q.half * 0.7 * u; path(y, yb, -0.25); g.stroke();
          g.strokeStyle = `rgba(120,165,205,${0.5 * A})`; g.lineWidth = Math.max(0.6, 0.12 * u); path(y, yb, q.half * 0.85); g.stroke();
        } else if (q.look === 'crust') {
          g.strokeStyle = `rgba(250,252,255,${0.85 * A})`; g.lineWidth = q.half * 2 * u; path(y, yb, 0); g.stroke();
          g.strokeStyle = `rgba(186,202,224,${0.7 * A})`; g.lineWidth = q.half * 2.3 * u; g.globalCompositeOperation = 'destination-over'; path(y, yb, 0); g.stroke(); g.globalCompositeOperation = 'source-over';
          g.strokeStyle = `rgba(140,160,190,${0.7 * A})`; g.lineWidth = Math.max(0.5, 0.1 * u);
          g.beginPath();
          for (let yy = Math.ceil(y); yy < yb; yy += 1) { const x = stripX(q, yy); if (x == null) continue; const w = q.half * (0.55 + 0.35 * Math.sin(yy * 1.7)); g.moveTo(sx(x - w), sy(yy)); g.quadraticCurveTo(sx(x), sy(yy - 0.45), sx(x + w), sy(yy + 0.1)); }
          g.stroke();
        }
      });
    }
    if (q.look !== 'rut') {
      g.fillStyle = `rgba(255,255,255,${0.9 * k})`;
      for (let y = Math.ceil(y0 / 4) * 4; y < y1; y += 4) {
        const a = Math.min(1, (y - q.y0) / FADE, (q.y1 - y) / FADE); if (a <= 0) continue;
        const h = Math.sin(y * 12.9898 + q.y0) * 43758.5453, f = h - Math.floor(h), x = stripX(q, y);
        if (x == null || f < 0.45) continue;
        g.globalAlpha = a; g.beginPath(); g.arc(sx(x + (f - 0.7) * q.half * 2), sy(y + f), Math.max(0.6, 0.16 * u), 0, 7); g.fill();
      }
      g.globalAlpha = 1;
    }
    g.restore();
  }
}
function rut(g, u, q, sx, sy, k) {
  const a = sy(q.y0), b = sy(q.y1), f = Math.min(0.5, FADE / (q.y1 - q.y0));
  const fade = (c, al) => { const gr = g.createLinearGradient(0, a, 0, b); gr.addColorStop(0, `rgba(${c},0)`); gr.addColorStop(f, `rgba(${c},${al * k})`); gr.addColorStop(1 - f, `rgba(${c},${al * k})`); gr.addColorStop(1, `rgba(${c},0)`); return gr; };
  const pts = []; for (let y = q.y0; y < q.y1; y++) pts.push([midX(q, y), y]);
  const line = (c, al, w, dx) => { g.strokeStyle = fade(c, al); g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(sx(x + dx), sy(y)) : g.moveTo(sx(x + dx), sy(y)))); g.stroke(); };
  line('168,188,214', 0.3, q.half * 2.5 * u, 0);
  line('168,188,214', 0.6, q.half * 1.9 * u, 0);
  line('236,243,251', 0.6, q.half * 0.8 * u, -0.3);
  for (const d of [-0.38, 0.38]) line('96,122,158', 0.75, Math.max(0.7, 0.13 * u), d);
}
