import { makeLand, sheet } from './slalomweight.js';

export const SWELLS = { run: 2, back: 1.3, push: 120, most: [-0.22, 0.34], over: 1 };
export const lies = s => sheet({ ...s, P: Float32Array.from(atob(s.at), c => s.lo + (s.hi - s.lo) * c.charCodeAt(0) / 255) });
export function swells(high, calm = () => 1, how = {}) {
  const { over, ...own } = { ...SWELLS, ...how }, land = makeLand({ ...own, high, slope: (x, y) => [0, calm(x, y) * (high(x, y + 3) - high(x, y - 3)) / 6], level: 0, cross: [-1e3, 1e3] });
  return (S, W, dt) => { if (S.air > 0 || S.down > 0) W.swell.top += (1 - W.swell.top) * Math.min(1, dt * 4); else land.run(S, W.swell, dt); if (Math.abs(W.swell.top - 1) < 1e-9) W.swell.top = 1; return over === 1 ? W.swell.top : W.swell.top * (1 + (over - 1) * calm(S.x, S.y)); };
}
