import { LAY as G } from './slalommeltlay.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const dice = (i, j, s) => { const v = Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453; return 2 * (v - Math.floor(v)) - 1; };
const noise = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), a = ss(x - i), b = ss(y - j), g = (u, v, t) => u + (v - u) * t; return g(g(dice(i, j, s), dice(i + 1, j, s), a), g(dice(i, j + 1, s), dice(i + 1, j + 1, s), a), b); };
const least = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * h * k / 6; }, most = (a, b, k) => -least(-a, -b, k);
export const RISES = [
  { y: 111, h: 12, up: 40, down: 22, left: 0.26, on: 92, slant: -7 },
  { y: 342, h: 10.5, up: 28, down: 27, left: 0.24, on: 70, slant: -5 },
  { y: 531, h: 11, up: 40, down: 24, left: 0, on: 0, slant: 5 },
  { y: 699, h: 11.5, up: 29, down: 29, left: 0.26, on: 66, slant: -6 },
  { y: 1470, h: 10.5, up: 30, down: 23, left: 0, on: 0, slant: -4 },
  { y: 1769, h: 9.5, up: 30, down: 23, left: 0, on: 0, slant: 5 },
  { y: 2242, h: 11.5, up: 32, down: 28, left: 0.26, on: 72, slant: -6 },
  { y: 2448, h: 11.5, up: 38, down: 24, left: 0, on: 0, slant: 5 },
  { y: 2806, h: 15.5, up: 39, down: 33, left: 0.1, on: 110, slant: -6 },
];
RISES.forEach((q, i) => { q.a = q.h / q.up; q.b = q.h / q.down; q.s = 401 + 7 * i; });
const crest = (q, x, y = q.y) => q.y + q.slant * (x - 50) / 50 + 9 * noise((x + 0.5 * (y - q.y)) * 0.024 + q.s, y * 0.012, q.s) + 2.2 * noise((x + 0.8 * (y - q.y)) * 0.066 + q.s, y * 0.03, q.s + 2);
const VALE = { h: 11, from: 2, wide: 46, ease: 46 };
const at = (A, x) => { const q = clamp((x - G.X0) / G.DX, 0, A.length - 1), a = Math.floor(q), b = Math.min(a + 1, A.length - 1); return A[a] + (A[b] - A[a]) * (q - a); };
const along = (r, A, y) => { const q = clamp((y - r.y0) / G.DR, 0, A.length - 1), a = Math.floor(q), b = Math.min(a + 1, A.length - 1); return A[a] + (A[b] - A[a]) * (q - a); };
const ACROSS = [...G.lakes, ...G.rivers.filter(r => r.u)], DOWN = G.rivers.filter(r => r.c), SHORE = 20;
function dry(x, y) {
  let k = 1;
  for (const r of ACROSS) {
    const u = at(r.u, x), d = at(r.d, x); if (y < u - SHORE || y > d + SHORE) continue;
    const off = Math.max(0, y < u ? u - y : y > d ? y - d : 0), side = r.from != null ? Math.max(0, r.from > -5 ? r.from - x : 0, r.to < 105 ? x - r.to : 0) : 0; k = Math.min(k, ss((Math.hypot(off, side) - 1.5) / (SHORE - 1.5)));
  }
  if (G.hole) k = Math.min(k, ss((Math.hypot((x - G.hole.x) / G.hole.rx, (y - G.hole.y) / G.hole.ry) - 1.08) / 0.7));
  for (const r of DOWN) if (y > r.y0 - SHORE && y < r.y1 + SHORE) { const d = Math.abs(x - along(r, r.c, y)) - along(r, r.w, y); k = Math.min(k, ss((Math.hypot(Math.max(0, d), Math.max(0, r.y0 - y, y - r.y1)) - 1.5) / (SHORE - 1.5))); }
  return k;
}
export function highAt(x, y) {
  const k = dry(x, y); if (k <= 0) return 0; let z = 1.5 + 1.1 * noise(x * 0.021, y * 0.027, 91) + 0.4 * noise(x * 0.06, y * 0.055, 93);
  for (const q of RISES) {
    if (y < q.y - q.up - 44 || y > q.y + q.down + q.on + 44) continue; const t = y - crest(q, x, y);
    const far = most(q.h - q.b * t, q.left ? q.h * q.left * ss(1 - (t - 0.6 * q.down) / (q.on + 0.4 * q.down)) : 0, 7); z += (1 + 0.24 * noise(x * 0.022 + 5, q.s, q.s + 1)) * least(most(q.h + q.a * t, 0, 9), far, 5);
  }
  for (const r of DOWN) if (y > r.y0 && y < r.y1) { const d = Math.abs(x - along(r, r.c, y)) - along(r, r.w, y); if (d > 0) z += VALE.h * (1 + 0.35 * noise(y * 0.016, x > 50 ? 1 : 2, 77)) * ss((d - VALE.from) / (VALE.wide * (1 + 0.3 * noise(y * 0.021, x > 50 ? 5 : 6, 79)))) * ss((y - r.y0 - 4) / VALE.ease) * ss((r.y1 - 4 - y) / VALE.ease); }
  return z * k;
}
export function crestAt(x, y) { let d = 1e9; for (const q of RISES) { const e = y - crest(q, x, y); if (Math.abs(e) < Math.abs(d)) d = e; } return d; }
