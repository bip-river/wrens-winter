export const GIVES = { from: 1, tow: [1.3, 2, 3.3], sled: [3.5, 1.5], drag: 0.35, flat: 1.47, fall: 24, turn: 12, spring: 12, still: 3.2 };
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, k) => a + (b - a) * k;

export const seenFrom = (rig, x, y) => { const s = Math.sin(rig.th), c = -Math.cos(rig.th), dx = x - rig.x, dy = y - rig.y; return [dx * s + dy * c, dy * s - dx * c]; };
const reach = (rig, r, F = GIVES) => (r < F.from || r > rig.back ? null : r < rig.front ? [lerp(F.tow[0], F.tow[1], r / rig.front), F.tow[2]] : F.sled);

export function press(P, rig, [x, y], tall, dt, F = GIVES) {
  const [r, v] = seenFrom(rig, x, y), at = reach(rig, r), was = P.r == null ? null : [P.r, P.v]; P.r = r; P.v = v;
  if (!P.on && at && was) {
    const from = Math.sign(was[1]) || 1;
    if (from * v < at[0]) P.on = from * was[1] >= at[0] - 0.01 && reach(rig, was[0]) ? { side: from } : { side: 0, r0: r < rig.front ? F.from : Math.min(r, rig.front) };
  }
  if (P.on) {
    const { side, r0 } = P.on, d = !at ? -1 : side ? at[0] - side * v : r - r0;
    if (d < 0 || (side ? d > 2 * at[0] + tall : Math.abs(v) > at[0] + 1.5)) P.on = null;
    else {
      const s = Math.sin(rig.th), c = -Math.cos(rig.th), nx = side ? -c * side : -s, ny = side ? s * side : -c, k = Math.hypot(rig.vx, rig.vy) || 1; let ex = nx + F.drag * rig.vx / k, ey = ny + F.drag * rig.vy / k; { const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l; }
      if (P.th < 0) { P.th = -P.th; P.ex = -P.ex; P.ey = -P.ey; P.w = -P.w; }
      if (!(P.th > 0.2)) { P.ex = ex; P.ey = ey; } else { const a = Math.atan2(P.ey, P.ex), to = Math.atan2(ey, ex), q = Math.atan2(Math.sin(to - a), Math.cos(to - a)), b = a + clamp(q, -F.turn * dt, F.turn * dt); P.ex = Math.cos(b); P.ey = Math.sin(b); }
      const need = Math.min(F.flat, Math.atan2(d / Math.max(0.4, nx * P.ex + ny * P.ey), at[1])), th = P.th || 0; P.th = need > th ? Math.min(need, th + F.fall * dt) : Math.max(need, th - F.spring * dt); P.w = 0;
    }
  }
  if (!P.on && P.th) for (let i = 0; i < 2; i++) { const h = dt / 2; P.w += (-F.spring * F.spring * P.th - 2 * F.still * P.w) * h; P.th += P.w * h; if (Math.abs(P.th) < 0.004 && Math.abs(P.w) < 0.05) P.th = P.w = 0; }
  return P;
}
export const leans = P => { if (!P || !P.th) return null; const s = Math.sin(P.th); return { ax: Math.asin(s * P.ex), ay: Math.atan2(s * P.ey, Math.cos(P.th)), flat: Math.min(0.999, Math.abs(P.th) / (Math.PI / 2)) }; };
