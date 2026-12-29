import { LAY as G } from './slalometnalay.js';
const { abs, min, max, hypot, floor, ceil } = Math, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;

export const HOLES = (G.holes || []).map((P, i) => { const X = P.map(p => p[0]), Y = P.map(p => p[1]); return { i, P, x0: min(...X), x1: max(...X), y0: min(...Y), y1: max(...Y), x: (min(...X) + max(...X)) / 2, y: (min(...Y) + max(...Y)) / 2 }; });
export const FIRST = HOLES.length ? min(...HOLES.map(h => h.y0)) : 1e9, LAST = HOLES.length ? max(...HOLES.map(h => h.y1)) : -1e9;
export const RIM = { skin: 2.1, graze: 24, rub: 0.5, back: 4.4, spare: 1.4, clear: 4.2, below: 15, crumb: 3.9, slip: 30, warm: [4, 15] };

const FARAWAY = 40, X0 = -20, W = 141; let MAP = null;
function map() {
  if (MAP) return MAP; const y0 = floor(FIRST) - 42, h = max(2, ceil(LAST) + 42 - y0), D = new Float32Array(W * h).fill(FARAWAY);
  for (const q of HOLES) for (let y = max(y0, floor(q.y0) - 40); y < min(y0 + h, q.y1 + 40); y++) for (let x = max(X0, floor(q.x0) - 40); x < min(X0 + W, q.x1 + 40); x++) {
    const k = (y - y0) * W + x - X0; if (max(q.x0 - x, x - q.x1, q.y0 - y, y - q.y1) >= D[k]) continue; let d = 1e9, inn = false; const n = q.P.length;
    for (let i = 0, j = n - 1; i < n; j = i++) { const [ax, ay] = q.P[j], [bx, by] = q.P[i], ex = bx - ax, ey = by - ay, t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey), 0, 1); d = min(d, hypot(x - ax - t * ex, y - ay - t * ey)); if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inn = !inn; }
    D[k] = min(D[k], inn ? -d : d);
  }
  return (MAP = { D, y0, h, x0: X0, w: W });
}
export const mapOf = () => (HOLES.length ? map() : null);
export function near(x, y) {
  if (y < FIRST - 38 || y > LAST + 38) return FARAWAY; const m = map(), u = clamp(x - m.x0, 0, m.w - 1.001), v = clamp(y - m.y0, 0, m.h - 1.001), i = floor(u), j = floor(v), k = j * m.w + i, a = u - i, D = m.D; return lerp(lerp(D[k], D[k + 1], a), lerp(D[k + m.w], D[k + m.w + 1], a), v - j);
}
export const away = (x, y) => { const gx = near(x + 1, y) - near(x - 1, y), gy = near(x, y + 1) - near(x, y - 1), l = hypot(gx, gy); return l > 0.01 ? [gx / l, gy / l] : [0, -1]; };
export const cold = (x, y) => { if (y < FIRST - 20 || y > LAST + 20) return 1; const t = clamp((near(x, y) - RIM.warm[0]) / (RIM.warm[1] - RIM.warm[0]), 0, 1); return t * t * (3 - 2 * t); };

export function beside(x, y, edges) {
  const fine = X => near(X, y) > RIM.clear && [0.3, 0.6, 1].every(k => near(X, y + RIM.below * k) > RIM.clear * 0.8); if (fine(x)) return x; let far = [true, true];
  for (let d = 1; d < 90; d++) for (const [i, s] of [[0, -1], [1, 1]]) { if (!far[i]) continue; const X = x + s * d; if ((s < 0 ? X < edges[0] + 2 : X > edges[1] - 2) || near(X, y) < 1.6) { far[i] = false; continue; } if (fine(X)) return X; } return null;
}
export const pastSide = (x, y, edges) => { const q = lies(null, x, y, edges, 20); return q ? Math.sign(q[2] - x) : 0; };
const roomy = (x, y, edges) => { let best = x, most = near(x, y); for (const s of [-1, 1]) for (let d = 1; d < 30; d++) { const X = x + s * d, r = near(X, y); if (X < edges[0] || X > edges[1] || r < 1.4) break; if (r > most + 0.2) { most = r; best = X; } } return best; };
export function lies(S, x, y, edges, most = 8) {
  for (let up = 0; up <= most; up += 1) { const Y = y - up; if (near(x, Y) < RIM.back - 0.4) continue; const to = beside(x, Y, edges); if (to != null) return [x, Y, to]; } return null;
}
export function settle(S, edges) {
  const f = S.fall; if (!f || f.dist == null || f.y + max(0, f.dist) < FIRST - 14 || f.y > LAST + 4) return; let [x, y] = [f.x, f.y];
  if (near(x, y) < RIM.back) { const [ox, oy] = away(x, y), k = RIM.back - near(x, y); x += ox * k; y += oy * k; }
  else for (let k = 1; k <= 20; k++) { const p = k / 20, X = clamp(f.x + f.dx * f.dist * p, edges[0], edges[1]), Y = f.y + f.dist * p; if (near(X, Y) < RIM.back) break; x = X; y = Y; }
  x = clamp(x, edges[0], edges[1]); const [X, Y, rise] = lies(S, x, y, edges) || [x, y, roomy(x, y, edges)], dist = abs(Y - f.y) < 0.4 ? 0.4 : Y - f.y;
  f.dist = dist; f.dx = (X - f.x) / dist; f.slant = 0; f.own = null; const t = clamp(hypot(X - f.x, dist) / 16, 0.3, max(0.3, f.t)); S.down += t - f.t; f.t = t; S.rise = rise; if (S.grooves) S.grooves = S.grooves.filter(q => q.f !== f);
}
export function rim(S, spare) {
  const d = near(S.x, S.y); if (d > RIM.crumb) return null; const [ox, oy] = away(S.x, S.y), into = -((S.vx || 0) * ox + S.speed * oy); if (d > RIM.skin) return ['crumb', d, ox, oy, into];
  return [into > RIM.graze && !spare ? 'fall' : 'brush', d, ox, oy, into];
}

export const ROUND = { ahead: 1.15, side: 58, graze: 2, keep: 3.6, every: 0.1 };
export function round(S, to, way, within) {
  if (S.y > LAST || S.y + S.speed * ROUND.ahead < FIRST) return to; const v = max(30, S.speed);
  const room = (at, keep) => { let m = FARAWAY, x = S.x, y = S.y; for (let t = ROUND.every; t <= ROUND.ahead; t += ROUND.every) { y += v * ROUND.every; x = within(S, x + clamp(at(y) - x, -ROUND.side * ROUND.every, ROUND.side * ROUND.every), y); m = min(m, near(x, y)); if (m < keep) return m - 40 + 20 * t; } return m; };
  if (room(way, ROUND.graze) >= ROUND.graze) return to; let best = to, most = -99; for (let d = 0; d < 90; d += 3) for (const X of d ? [to - d, to + d] : [to]) { if (X < 5 || X > 95) continue; const r = room(() => X, ROUND.keep); if (r >= ROUND.keep) return X; if (r > most) { most = r; best = X; } } return best;
}
