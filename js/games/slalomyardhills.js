import { LAY as G } from './slalomyardlay.js';

const { abs, min, max, exp, log, hypot, sin } = Math, clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const { rolls: ROLLS = [], pads: PADS = [], wider: WIDER = 1, fade: FADE = 20 } = G.hills || {};
const both = (a, b) => (a > b ? a + log(1 + exp(b - a)) : b + log(1 + exp(a - b)));
const edge = ([a, b, c, , , , wind = 0], x) => { const w = 1.5 * sin(x * 0.16 + a) + 0.8 * sin(x * 0.37 + b * 2) + wind * (sin(x * 0.058 + b) - sin(50 * 0.058 + b)); x = clamp(x, -34, 134); return w + a * (x - 50) * (x - 115) / 7500 + b * (x + 10) * (x - 115) / -3900 + c * (x + 10) * (x - 50) / 8125; };
const STEP = 32, rows = (L, of) => { const M = new Map(); for (const q of L) { const [a, b] = of(q); for (let k = Math.floor(a / STEP); k <= Math.floor(b / STEP); k++) { if (!M.has(k)) M.set(k, []); M.get(k).push(q); } } return M; };
const ends = ([, , , , , , , xl = -99, xr = 199], x) => { const k = clamp(min(x - xl + FADE, xr + FADE - x) / FADE, 0, 1); return k * k * (3 - 2 * k); };
const NEAR = rows(ROLLS, q => { const [, , , , up, dn] = q, Y = Array.from({ length: 30 }, (_, i) => edge(q, -36 + 6 * i)); return [min(...Y) - 1.6 * up - 3, max(...Y) + 2.4 * dn + 3]; });
const LEVEL = rows(PADS, ([, y, , b, w]) => [y - b - w, y + b + w]);
export function landAt(x, y) {
  const k = Math.floor(y / STEP), R = NEAR.get(k), P = LEVEL.get(k); let h = 0;
  if (R) { const e = clamp((abs(x - 50) - 16) / 30, 0, 1), wide = 1 + (WIDER - 1) * e * e * (3 - 2 * e); for (const q of R) { const [, , , A, up, dn] = q, t = y - edge(q, x); if (t <= -1.6 * up || t >= 2.4 * dn) continue; h += A * wide * ends(q, x) * 0.09 * both(0, -0.07 * both(-(1 + t / up) / 0.07, -(1 - t / dn) / 0.07) / 0.09); } }
  if (P) for (const [px, py, a, b, w, to] of P) { const i = clamp(1 - hypot(max(abs(x - px) - a, 0), max(abs(y - py) - b, 0)) / w, 0, 1); if (i > 0) { const q = i * i * i * (i * (6 * i - 15) + 10); h += (to - h) * q; } }
  return h;
}
export const BROWS = ROLLS.length;
export const browAt = (i, x) => edge(ROLLS[i], x);
