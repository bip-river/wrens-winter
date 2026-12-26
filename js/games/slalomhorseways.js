import { LAYOUT as G } from './slalomwideopen.js';

const { sin, cos, abs, min, max, hypot, floor, PI } = Math;
export const dice = seed => { let a = (seed * 2654435761) >>> 0 || 1; const f = () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; for (let i = 0; i < 4; i++) f(); return f; };

export const LIKE = [
  { places: [5, 5, -10], hears: 0, eye: 0.25, arc: 0.96, side: 1, does: { heels: 0, dash: 0.6, toss: 0.7, lag: 0.1 }, rises: 0.1, lies: 0.3 },
  { places: [-7, -7, 9], hears: 0.22, eye: 0.7, arc: 1.12, side: -2, does: { heels: 0.12, dash: 0.1, toss: 0.4, lag: 0.7 }, rises: 0, lies: 0.8 },
  { places: [4, 4, -10], hears: 0.5, eye: 0.15, arc: 1.04, side: 2, does: { heels: 1.6, dash: 1.2, toss: 0.7, lag: 0.4 }, rises: 0.5, lies: 0.5 },
];
const FOUND = [
  [3, [[13.5, 382, 0.5], [11.5, 350, 0.6], [17.5, 404, 0.25]]],
  [3, [[11, 338, -0.9], [14, 388, 0.7], [15, 430, -0.4]]],
  [3, [[12, 376, -1.1], [84, 392, -1.0], [13, 404, 1.0]]],
  [3, [[84, 372, -0.6], [12, 392, 0.9], [80, 404, -1.2]]],
  [2, [[13, 392, 1.2], [23, 398, -1.2], [14, 418, 0.4]]],
  [2, [[82, 356, -1.1], [86, 386, 0.3], [79, 412, -0.9]]],
];
const BAND = FOUND.filter(([, L]) => L.every(p => p[0] < 50) || L.every(p => p[0] > 50));
const OPEN = [[594, 622], [722, 758], [792, 828], [864, 900], [934, 968], [1002, 1034], [1070, 1096], [1228, 1268], [1312, 1346], [1386, 1420]];

export function ways(luck, kind = '', band = false, fits = () => true) {
  if (!luck) return null; const r = dice(luck), pick = L => { let s = L.reduce((a, q) => a + q[0], 0) * r(); for (const q of L) if ((s -= q[0]) <= 0) return q[1]; return L[0][1]; }, near = (v, d) => v + (r() - 0.5) * 2 * d;
  const W = { r, luck, plan: [], at: [], doing: [], mood: LIKE.map(() => 0.6 + 0.8 * r()) };
  let spots = null; for (let n = 0; n < 30 && !spots; n++) { const L = pick(band ? BAND : FOUND).map(([x, y, a]) => [near(x, 1.4), near(y, 5), near(a, 0.25)]).sort((p, q) => p[1] - q[1]); if (fits(L)) spots = L; } spots ||= G.herd.map(p => p.slice()).sort((p, q) => p[1] - q[1]); const order = r() < 0.55 ? [0, 1, 2] : r() < 0.5 ? [1, 0, 2] : r() < 0.5 ? [0, 2, 1] : [2, 1, 0]; order.forEach((w, i) => { W.at[w] = spots[i]; });
  W.doing = LIKE.map(q => { const d = r(); return r() < 0.1 * q.lies ? 'lies' : d < 0.55 ? 'eats' : d < 0.75 ? 'looks' : d < 0.9 ? 'dozes' : 'walks'; }); W.rears = LIKE.findIndex((q, i) => W.doing[i] !== 'lies' && r() < q.rises * W.mood[i] * 0.7);
  if (kind === 'asleep') W.doing = ['lies', 'lies', 'lies'];
  let last = -1; for (const [a, b] of OPEN) {
    if (r() < 0.22) { last = -1; continue; } const L = []; LIKE.forEach((q, i) => { for (const k in q.does) if (q.does[k]) L.push([q.does[k] * W.mood[i] * (i === last ? 0.35 : 1), [i, k]]); }); const [i, k] = pick(L); last = i; W.plan.push({ y: a + (b - a) * r(), i, k, n: k === 'heels' ? 1 + floor(r() * 2.6) : 1 });
  }
  W.wish = () => LIKE.map(q => q.places.map(v => v + (r() - 0.5) * 26)); W.next = () => 4 + 5 * r();
  return W;
}
