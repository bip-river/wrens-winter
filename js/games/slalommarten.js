import { MARTEN } from './slalommartenlay.js';
import { seenAt } from './slalomrise.js';
export { MARTEN };

const FIRST = MARTEN.n.map((_, k) => MARTEN.n.slice(0, k).reduce((a, b) => a + b, 0));
function rows(L, dots) {
  const out = []; let x = 1, y = 1, row = 0;
  for (let i = 0; i < L.length; i += 4) {
    const w = L[i], h = L[i + 1]; if (x + w + 1 > MARTEN.wide) { x = 1; y += row + 2; row = 0; }
    out.push([x, y, w, h, L[i + 2] / dots, L[i + 3] / dots]); x += w + 2; row = Math.max(row, h);
  }
  return out;
}
const BODY = rows(MARTEN.f, MARTEN.dots), SHADE = rows(MARTEN.s, MARTEN.soft);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

export const DOWN = 1.26;
export const secs = k => MARTEN.n[k] / (k > 1 ? MARTEN.fps : MARTEN.fps / 2);
export function martenPose(k, e, go = DOWN) {
  if (e < 0) return null;
  if (k > 1) { const j = Math.floor(e * MARTEN.fps + 1e-4); return j < MARTEN.n[k] ? { i: FIRST[k] + j, x: MARTEN.way[k - 2][2 * j], y: MARTEN.way[k - 2][2 * j + 1] } : null; }
  const a = 0.5, b = 1.18, wait = e < b ? e : e < go ? (q => a + (b - a) * (q < 1 ? 1 - ss(q) : ss(q - 1)))(((e - b) / 0.8) % 2) : DOWN + (e - Math.max(go, b)), j = Math.floor(wait * MARTEN.fps / 2 + 1e-4);
  return j < MARTEN.n[k] ? { i: FIRST[k] + j, x: 0, y: 0 } : null;
}
function aloft(k, e, x0, y0, z) {
  const [b, T, n] = MARTEN.beat[k - 2], W = MARTEN.way[k - 2], last = W.length / 2 - 1, u = (e - b) / T, j = Math.floor(u), f = u - j;
  const snow = i => { const v = i < 0 ? 0 : clamp(Math.round((b + 0.08 + i * T) * MARTEN.fps), 0, last); return z(x0 + W[2 * v], y0 + W[2 * v + 1]); };
  if (j >= n - 1 && f > 0.4) { const v = clamp(Math.round(e * MARTEN.fps), 0, last), a = snow(n - 1); return lerp(a, z(x0 + W[2 * v], y0 + W[2 * v + 1]), ss((u - n + 0.6) / 0.6)); }
  return j < -1 ? snow(-1) : lerp(snow(j), snow(j + 1), ss((f - 0.4) / 0.6));
}
export function martenBy(k, dx, dy) { const W = MARTEN.way[k - 2]; let at = 0, d = 1e9; for (let i = 0; i < W.length; i += 2) { const q = Math.hypot(W[i] - dx, W[i + 1] - dy); if (q < d) { d = q; at = i / 2; } } return at / MARTEN.fps; }
export function martenGround(g, sheet, k, e, go, [x0, y0], z, sx, sy, u) {
  const P = martenPose(k, e, go); if (e < 0) return;
  const hole = (x, y, q) => {
    if (q <= 0) return; const [X0, Y0, k] = seenAt(x, y, z(x, y)), X = sx(X0), Y = sy(Y0); q *= k;
    g.fillStyle = `rgba(255,255,255,${0.75 * q})`; g.beginPath(); g.ellipse(X + 0.1 * u, Y + 0.2 * u, 1.75 * u * q, 1.2 * u * q, 0, 0, 7); g.fill();
    g.fillStyle = `rgba(92,116,186,${0.8 * q})`; g.beginPath(); g.ellipse(X, Y, 1.1 * u * q, 0.72 * u * q, 0, 0, 7); g.fill();
    g.fillStyle = `rgba(52,68,128,${0.7 * q})`; g.beginPath(); g.ellipse(X - 0.1 * u, Y - 0.08 * u, 0.8 * u * q, 0.45 * u * q, 0, 0, 7); g.fill();
  };
  hole(x0, y0, ss(e / 0.12));
  if (k > 1) {
    for (const [t, x, y, hind, a] of MARTEN.feet[k - 2]) if (e > t + 0.05) print(g, x0 + x, y0 + y, hind, a, z, sx, sy, u);
    const [t, x, y] = MARTEN.dive[k - 2]; hole(x0 + x, y0 + y, ss((e - t) / 0.12));
  }
  const q = P && SHADE[P.i]; if (!sheet || !q) return;
  const [X, Y, near] = seenAt(x0 + P.x, y0 + P.y, z(x0 + P.x, y0 + P.y)), s = near * u / MARTEN.soft; g.globalAlpha = 0.5; g.imageSmoothingEnabled = true; g.globalCompositeOperation = 'multiply';
  g.drawImage(sheet.im, q[0], q[1], q[2], q[3], sx(X + near * q[4]), sy(Y + near * q[5]), q[2] * s, q[3] * s); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}
function print(g, x, y, hind, a, z, sx, sy, u) {
  const [X0, Y0] = seenAt(x, y, z(x, y)), X = sx(X0), Y = sy(Y0), l = (hind ? 0.42 : 0.34) * u, w = 0.26 * u;
  g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(X + 0.12 * u, Y + 0.14 * u, l * 1.2, w * 1.25, a, 0, 7); g.fill();
  g.fillStyle = 'rgba(84,110,190,.74)'; g.beginPath(); g.ellipse(X, Y, l, w, a, 0, 7); g.fill();
}
export function martenThing(g, sheet, puff, k, e, go, [x0, y0], z, sx, sy, u) {
  const P = martenPose(k, e, go);
  if (sheet && P) { const q = BODY[P.i], [X, Y, near] = seenAt(x0 + P.x, y0 + P.y, k > 1 ? aloft(k, e, x0, y0, z) : z(x0, y0)), s = near * u / MARTEN.dots; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(sheet.im, q[0], q[1], q[2], q[3], sx(X + near * q[4]), sy(Y + near * q[5]), q[2] * s, q[3] * s); }
  const burst = (t, x, y, big, n) => {
    const a = e - t; if (a < 0 || a > 0.75) return; const c = 1 - Math.exp(-6 * a), [X, Y] = seenAt(x0 + x, y0 + y, z(x0 + x, y0 + y));
    if (puff) for (let i = 0; i < big; i++) { const h = hash(n * 3.3 + i * 7.1), r = (0.5 + 1.7 * c * (0.6 + 0.6 * h)) * u; g.globalAlpha = 0.8 * (1 - ss(a / 0.65)); g.drawImage(puff.im, sx(X + (h - 0.5) * 3.4 * c) - r, sy(Y - 1.2 * c * hash(i + n)) - r, 2 * r, 2 * r); }
    g.globalAlpha = 1 - ss((a - 0.3) / 0.4); g.fillStyle = '#ffffff'; g.beginPath();
    for (let i = 0; i < 6 * big; i++) { const b = hash(n * 7 + i * 3.1), d = hash(n * 3 + i * 5.7), h = (6 + 11 * d) * a - 30 * a * a; if (h < -0.1) continue; const px = sx(X + (b - 0.5) * 11 * a), py = sy(Y + (d - 0.5) * 4 * a - h), r = (0.1 + 0.15 * b) * u; g.moveTo(px + r, py); g.arc(px, py, r, 0, 7); }
    g.fill(); g.globalAlpha = 1;
  };
  burst(0, 0, 0, 3, 1);
  if (k > 1) { MARTEN.feet[k - 2].forEach(([t, x, y, hind], j) => hind && burst(t + 0.06, x, y, k === 2 ? 2 : 1, 10 + j)); const [t, x, y] = MARTEN.dive[k - 2]; burst(t, x, y, 3, 2); } else burst(Math.max(go, 1.18) + 0.14, 0, 0, 2, 3);
}
