const { hypot, max, min, abs, sin, cos, atan2 } = Math;

export const LOOSE = {
  spring: 0.42,
  high: 2.4,
  tall: 22,
  under: 1.6,
  aside: 60,
  hop: 0.16,
};

export const UP = 0.8;
const mid = b => b.y - b.z - UP * b.r;

export function shapeOfHer(head, down = false, lean = 0) {
  if (down) return [[0, -1.2, 5]];
  const s = sin(head), c = cos(head), at = (a, d, r) => [d * s + a * c, d * c - a * s, r];
  return [at(1.2, 4, 0.8), at(-1.2, 4, 0.8), at(0, 1.8, 2.3), [lean, -1.6, 3.2], at(0, -4.4, 1.6), [4.2 + lean, -2, 1.5], [-4.2 + lean, -2, 1.5]];
}
export const headOf = S => atan2(S.vx || 0, max(20, S.speed || 0)) * (S.air > 0 ? 0.5 : 0.9);
export function clearOf(a, b, side, most = 12) {
  const under = d => a.shape.some(([x, y, r]) => b.shape.some(([X, Y, q]) => hypot(a.x + x - b.x - X - side * d, a.y + y - b.y - Y) < r + q));
  if (!under(0)) return 0; let lo = 0, hi = most; for (let n = 0; n < 7; n++) { const d = (lo + hi) / 2; if (under(d)) lo = d; else hi = d; } return hi;
}

function into(shape, hx, hy, x, y, r) {
  let best = null; for (const [a, d, w] of shape) { const dx = x - hx - a, dy = y - hy - d, q = hypot(dx, dy) || 1e-3, deep = w + r - q; if (deep > 0 && (!best || deep > best[0])) best = [deep, dx / q, dy / q]; }
  return best;
}
export const against = (b, her, gap) => !!into(her.shape, her.x, her.y - her.z, b.x, mid(b), b.r + gap);
function knock(b, nx, ny, wx, wy, spring) {
  const v = (b.vx - wx) * nx + (b.vy - wy) * ny; if (v >= 0) return 0;
  b.vx -= (1 + spring) * v * nx; b.vy -= (1 + spring) * v * ny; return -v;
}
export function offHer(L, her, dt, hit) {
  for (const b of L) {
    const h = b.z - her.z; if ((her.flying || b.air) && (h > LOOSE.tall || h < -LOOSE.under)) { const q = into(her.shape, her.x, her.y - her.z, b.x, mid(b), b.r + 0.8); if (q) { const go = min(q[0], LOOSE.aside * dt), s = b.x < her.x ? -1 : 1; b.x += s * go; b.vx = s * max(8, b.vx * s); } continue; }
    let hard = 0; for (let n = 0; n < 4; n++) { const q = into(her.shape, her.x, her.y - her.z, b.x, mid(b), b.r); if (!q) break; b.x += q[0] * 1.02 * q[1]; b.y += q[0] * 1.02 * q[2]; hard = max(hard, knock(b, q[1], q[2], her.vx, her.vy, LOOSE.spring)); }
    if (hard > 6) { if (!b.air) { b.air = true; b.vz = 0; } b.vz += LOOSE.hop * min(60, hard); }
    if (hard > 0 && hit) hit(b, hard);
  }
}
export function offStanding(L, solid, hit) {
  for (const b of L) for (const s of solid) {
    const dx = b.x - s[0], dy = b.y - s[1], w = b.r + s[2]; if (abs(dx) > w || abs(dy) > w || b.air && b.z - (b.g || 0) > 6) continue; const q = hypot(dx, dy) || 1e-3; if (q >= w) continue;
    b.x += dx / q * (w - q); b.y += dy / q * (w - q); const hard = knock(b, dx / q, dy / q, 0, 0, LOOSE.spring); if (hard > 0 && hit) hit(b, hard, s);
  }
}
export function offEachOther(L, hit, fixed = () => false) {
  const S = L.slice().sort((a, b) => (a.y - a.z) - (b.y - b.z));
  for (let n = 0; n < 3; n++) for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) {
    const a = S[i], b = S[j], dy = b.y - b.z - a.y + a.z; if (dy > 4) break; const dx = b.x - a.x, w = a.r + b.r; if (abs(dx) >= w || (a.air || b.air) && abs(b.z - a.z) > LOOSE.high) continue;
    const q = hypot(dx, dy); if (q >= w) continue; const nx = q > 1e-3 ? dx / q : 1, ny = q > 1e-3 ? dy / q : 0, fa = fixed(a), fb = fixed(b); if (fa && fb) continue;
    const ma = fa ? 0 : fb ? 1 : b.r ** 3 / (a.r ** 3 + b.r ** 3), mb = 1 - ma, in_ = (w - q) * 1.01;
    a.x -= nx * in_ * ma; a.y -= ny * in_ * ma; b.x += nx * in_ * mb; b.y += ny * in_ * mb;
    const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v >= 0) continue; const J = -(1 + LOOSE.spring) * v; a.vx -= J * nx * ma; a.vy -= J * ny * ma; b.vx += J * nx * mb; b.vy += J * ny * mb; if (hit) hit(a, -v, b);
  }
}
