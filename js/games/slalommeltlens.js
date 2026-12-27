import { LAY as G } from './slalommeltlay.js';
import { highAt } from './slalommeltrise.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const LENS = { far: 170, near: 122, from: 200, to: 50, back: 230 };
const farAt = y => { const H = G.hole; if (!H || y < H.y - LENS.from || y > H.y + LENS.back) return LENS.far; return lerp(LENS.far, LENS.near, Math.min(ss((y - H.y + LENS.from) / (LENS.from - LENS.to)), ss((H.y + LENS.back - y) / (LENS.back - LENS.to)))); };
export const lensOf = (x, y) => ({ x: 50, y, far: farAt(y) });
export function spotOn(L, x, y, z = 0) { const h = Math.min(heightAt(x, y) + z, L.far * 0.6), k = L.far / (L.far - h); return { x: L.x + (x - L.x) * k, y: L.y + (y - L.y - h) * k, k, h }; }

export const STEP = 2, X0 = -14, NX = 65; const ROWS = new Map(), Y0 = -80;
function row(j) { let r = ROWS.get(j); if (!r) { r = new Float32Array(NX); for (let i = 0; i < NX; i++) r[i] = highAt(X0 + i * STEP, Y0 + j * STEP); ROWS.set(j, r); } return r; }
export function readyTo(y) { const j = Math.ceil((y - Y0) / STEP); let n = 0; for (let i = j - 90; i <= j && n < 3; i++) if (i >= 0 && !ROWS.has(i)) { row(i); n++; } }
export function heightAt(x, y) {
  const u = clamp((x - X0) / STEP, 0, NX - 1.001), v = (y - Y0) / STEP, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, p = row(j), q = row(j + 1); return (p[i] * (1 - a) + p[i + 1] * a) * (1 - b) + (q[i] * (1 - a) + q[i + 1] * a) * b;
}

export function reach(L, top, bottom) {
  let a = top, b = bottom; const seen = y => { let lo = 1e9, hi = -1e9; for (let x = -10; x <= 110; x += 15) { const s = spotOn(L, x, y).y; lo = Math.min(lo, s); hi = Math.max(hi, s); } return [lo, hi]; };
  for (let n = 0; n < 24 && seen(a)[0] > top; n++) a -= 6; for (let n = 0; n < 24 && seen(b)[1] < bottom; n++) b += 6; for (let n = 0; n < 24 && seen(b - 6)[0] > bottom; n++) b -= 6; return [a, b];
}
