export const FLAT = 0.72;
const { min, max, hypot, floor, abs } = Math;

export class Solids {
  constructor(list, cell = 40) { this.list = list; this.cell = cell; this.rows = new Map(); for (const s of list) { const r = s[s.length - 1], a = min(s[1], s.length > 3 ? s[3] : s[1]) - r, b = max(s[1], s.length > 3 ? s[3] : s[1]) + r; for (let i = floor(a / cell); i <= floor(b / cell); i++) (this.rows.get(i) || this.rows.set(i, []).get(i)).push(s); } }
  near(y0, y1) { const c = this.cell, a = floor(y0 / c), b = floor(y1 / c); if (a === b) return this.rows.get(a) || []; const out = new Set(); for (let i = a; i <= b; i++) for (const s of this.rows.get(i) || []) out.add(s); return [...out]; }
}
export function gapTo(s, x, y) {
  let px = s[0], py = s[1]; if (s.length > 3) { const ex = s[2] - px, ey = (s[3] - py) / FLAT, l = ex * ex + ey * ey, q = l ? min(1, max(0, ((x - px) * ex + (y - py) / FLAT * ey) / l)) : 0; px += ex * q; py += ey * q * FLAT; }
  const dx = x - px, dy = (y - py) / FLAT, d = hypot(dx, dy) || 1e-6; return [d - s[s.length - 1], dx / d, dy / d];
}
export function passes(s, x, y, x2, y2) {
  if (s.length > 3) return min(gapTo(s, x, y)[0], gapTo(s, x2, y2)[0], gapTo(s, (x + x2) / 2, (y + y2) / 2)[0]);
  const ex = x2 - x, ey = (y2 - y) / FLAT, l = ex * ex + ey * ey, q = l ? min(1, max(0, ((s[0] - x) * ex + (s[1] - y) / FLAT * ey) / l)) : 0; return hypot(x + ex * q - s[0], (y + ey * q * FLAT - s[1]) / FLAT) - s[2];
}
export function goes(parts, dx, dy, L, dt, out = 80, ease = 8) {
  for (let n = 0; n < 2; n++) for (const s of L) for (const [x, y, r, head] of parts) {
    if (head && s.low) continue;
    const [g, nx, ny] = gapTo(s, x, y), gap = g - r, into = -((dx - (s.dx || 0)) * nx + (dy - (s.dy || 0)) / FLAT * ny), may = gap < 0 ? max(gap, -out * dt) : gap * min(1, ease * dt);
    if (into > may) { dx += nx * (into - may); dy += ny * (into - may) * FLAT; }
  }
  return [dx, dy];
}
const TURNS = [0, 0.1, 0.22, 0.36, 0.52, 0.72, 0.95, 1.2, 1.5, 1.9];
export function wayRound(L, x, y, h, look, room, was = 0) {
  if (!L.length) return h; let best = h, bad = 1e9; const legs = max(2, Math.ceil(look / 9)), leg = look / legs;
  for (const t of TURNS) for (const k of t ? [1, -1] : [0]) {
    const a = h + k * t, dx = Math.sin(a) * leg, dy = Math.cos(a) * leg; let clear = 1;
    for (let i = 0; i < legs && clear === 1; i++) for (const s of L) if (passes(s, x + dx * i, y + dy * i, x + dx * (i + 1), y + dy * (i + 1)) < room) { clear = i / legs; break; }
    const c = t + (1 - clear) * 3.2 + (k && was && k !== was ? 0.35 : 0); if (c < bad) { bad = c; best = a; }
  }
  return best;
}
export function setClear(P, r, L) { let most = 0; P.forEach((p, i) => { for (const s of L) { const [g, nx, ny] = gapTo(s, p.x, p.y), in_ = r(i) - g; if (in_ > 0) { p.x += nx * in_; p.y += ny * in_ * FLAT; most = max(most, in_); } } }); return most; }
