import { LAY as G } from './slalommoonlesslay.js';
import { FALLS, FEET } from './slalommoonlessland.js';
import { eyeNow, hidesHer, isUp, opening, seenAt, standUp, through } from './slalomrise.js';

export const RISE = { cols: 4, lo: -2, hi: 36, eye: 230, down: 75 };
const Z = Float32Array.from(atob(FEET), c => c.charCodeAt(0) / 7), AT = new Map((G.trees || []).map((t, i) => [t, Z[i]]));
export const footOf = t => (isUp() ? AT.get(t) || 0 : 0);
export const fallAt = i => (isUp() ? FALLS[i] || 0 : 0);
export const seat = (x, y, z = 0, foot = 0) => (isUp() ? seenAt(x, y + foot, foot + z) : [x, y - z, 1]);
const TALL = { t: 0.92, g: 1, i: 1, r: 0.8 };
const sized = (s, k) => ({ ...s, x: s.x * k, y: s.y * k, w: s.w * k, h: s.h * k }), tall = t => v => (TALL[t[2][0]] || 1) * Math.max(0, -v);
export function stand(g, s, t, sx, sy, u) { const [x, y, , k] = t, z = footOf(t); standUp(g, sized(s, k), x, y + z, u, sx, sy, z, tall(t), 20); }
export const windowIn = (R, s, t, S, o) => (s && isUp() ? opening(R.windows || (R.windows = new Map()), t, hidesHer(sized(s, t[3]), t[0], t[1] + footOf(t), footOf(t), tall(t), S, o), R.dt) : 0);
export const pane = (g, o, sx, sy, u, a, draw) => through(g, sx(o.x), sy(o.y - 3), 9 * u, 0.6 * a, draw);
const SHEETS = []; let turn = 0;
export function shine(g, s, t, sx, sy, u) {
  if (!isUp() || typeof document === 'undefined') { stand(g, s, t, sx, sy, u); return; }
  const [x, y, , k] = t, z = footOf(t), T = g.getTransform(), C = [[s.x, 0], [s.x + s.w, 0], [s.x, 1.1], [s.x + s.w, 1.1]].map(([a, h]) => seat(x + a * k, y, -s.y * k * h, z)), X = C.map(c => T.a * sx(c[0]) + T.e), Y = C.map(c => T.d * sy(c[1]) + T.f), pad = (s.h + s.y) * k * u * T.d * 1.3 + 3;
  const x0 = Math.floor(Math.min(...X)) - 3, y0 = Math.floor(Math.min(...Y)) - 3, w = Math.ceil(Math.max(...X)) + 3 - x0, h = Math.ceil(Math.max(...Y) + pad) - y0; if (w < 1 || h < 1 || w > 1600 || h > 1600) return;
  turn = (turn + 1) % 8; const c = SHEETS[turn] ||= document.createElement('canvas'); if (c.width < w || c.height < h) { c.width = Math.max(c.width, w); c.height = Math.max(c.height, h); } const q = c.getContext('2d');
  q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, w, h); q.imageSmoothingEnabled = true; q.setTransform(T.a, 0, 0, T.d, T.e - x0, T.f - y0); stand(q, s, t, sx, sy, u);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c, 0, 0, w, h, x0, y0, w, h); g.restore();
}
export const onFlag = (x, y, a, b) => { const E = isUp() && eyeNow(); return E ? [x + a + (E[0] - x) / E[2] * b, y + (1 + (E[1] - y) / E[2]) * b] : [x + a, y + b]; };
export { isUp };
