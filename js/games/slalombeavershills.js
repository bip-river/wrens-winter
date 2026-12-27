import { makeLand, sheet } from './slalomweight.js';
import { LAY as G } from './slalombeaverslay.js';

const { min, max, sin } = Math, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const ROLLS = G.rolls || [];
export const crest = (q, x) => q.y + q.tilt * (x - 50) + q.bow * ((x - 50) / 50) ** 2 + 1.3 * sin(x * 0.11 + q.y) + 0.7 * sin(x * 0.23 + 2 * q.y);
const up = (q, x, y) => { const t = y - crest(q, x), e = 0.35 + 0.65 * min(ss((x + 4) / 16), ss((104 - x) / 16)); if (t <= -q.back || t >= q.side) return 0; const a = t < 0 ? 1 + t / q.back : 1 - t / q.side; return q.h * e * (t < 0 ? a * a * (2 - a) : a * a); };
const D = 2, X0 = -18, N = 69, Y0 = -30, ROWS = Math.ceil((G.len + 60) / D), P = new Float32Array(N * ROWS);
for (let j = 0; j < ROWS; j++) for (let i = 0; i < N; i++) { const x = X0 + i * D, y = Y0 + j * D; for (const q of ROLLS) if (y > q.y - 110 && y < q.y + 80) P[j * N + i] = max(P[j * N + i], up(q, x, y)); }
export const swell = ROLLS.length ? sheet({ P, n: N, x0: X0, y0: Y0, d: D }) : () => 0;
export const LAND = makeLand({ high: swell, level: 0, fall: 420, back: 0.15, run: 0.8, pull: 5, hop: 1.4, light: 0.9, heavy: 1.06, most: [-0.06, 0.2], cross: [-9, 109] });
