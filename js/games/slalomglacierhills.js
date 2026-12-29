import { makeLand } from './slalomweight.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const HILLS = [[176, 21, 92, 34, 14, -10, 57, 0.2, 0.85], [392, 17, 62, 28, -7, 6, 45, 0.8, 0.62], [989, 26, 78, 40, 16, -9, 58, 0.3, 0.9], [2899, 40, 104, 56, -12, 14, 46, 0.75, 0.7]], OUT = 40;
const swept = (d, a, b) => (d < 0 ? a : b) * (d / OUT) ** 2, held = q => q * q * (1.5 - 0.5 * q);
export function highAt(x, y) {
  let z = 0; const d = clamp(x - 50, -62, 62);
  for (const [at, h, up, down, a, b, mid, le, ri] of HILLS) { const t = y - at - swept(d, a, b); if (t > -up && t < down) z += h * held(t < 0 ? 1 + t / up : 1 - t / down) * (1 - (1 - (x < mid ? le : ri)) * ss((Math.abs(x - mid) - 7) / 45)); }
  return z;
}
export const SEEN = 30, stands = (x, y) => { const z = highAt(x, y); return z > 0 ? z * Math.min(1, SEEN / (HILLS.find(([at, , up, down, a, b]) => Math.abs(y - at) < up + down + 40) || [0, 1])[1]) : 0; };
export const brows = HILLS.map(([at, , up, down, a, b]) => ({ at, up, down, edge: x => at + swept(clamp(x - 50, -62, 62), a, b) }));
export const onHill = y => HILLS.some(([at, , up, down]) => y > at - up - 20 && y < at + down + 44);
export const HILL = { level: 0, fall: 185, hop: 28, pull: 8, run: 1.05, back: 1.2, push: 100, most: [-0.28, 0.42], light: 0.7, heavy: 1.15, thump: 24, cross: [-1e3, 1e3] };
export const RUSH = { gain: 1, most: 0.34, fades: 1.6, push: 230 };
export const LANDS = makeLand({ high: highAt, ...HILL });
