const { hypot, abs, sign, min, max } = Math;
export const GIVE = { ahead: 1.5, room: 8, body: 5, apart: 4, pace: 26 };
export function giveWay(folk, keep, her, dt, solid = []) {
  const was = keep.her || (keep.her = { x: her.x, y: her.y, vx: 0, vy: 0 }), far = hypot(her.x - was.x, her.y - was.y), on = dt > 0 && dt < 0.2 && far < 14;
  if (on) { const k = min(1, dt * 10); was.vx += ((her.x - was.x) / dt - was.vx) * k; was.vy += ((her.y - was.y) / dt - was.vy) * k; } was.x = her.x; was.y = her.y;
  if (!on && far < 14 && keep.set) return; const { ahead, room, body, apart, pace } = GIVE;
  for (const p of folk) {
    const q = keep[p.n] || (keep[p.n] = { x: p.x, y: p.y, step: 0, side: 0 }); if (!on) { Object.assign(q, { x: p.x, y: p.y, step: 0, side: 0 }); continue; }
    const t = was.vy > 6 ? (q.y - her.y) / was.vy : 9, at = her.x + was.vx * 0.5 * min(max(t, 0), 0.8), near = t > -0.25 && t < ahead && abs(p.x - at) < room; if (near && !q.side) q.side = sign(q.x - at) || 1; else if (t < -0.3 || t > ahead + 0.5) q.side = 0;
    let to = p.x; if (q.side) { const need = at + q.side * room; to = q.side > 0 ? max(p.x, need) : min(p.x, need); }
    const go = max(-pace, min(pace, (to - q.x) * 6)); q.step += (go - q.step) * min(1, dt * 9); q.x += q.step * dt; q.y += (p.y - q.y) * min(1, dt * 1.5);
  }
  for (let i = 0; i < 3; i++) for (const p of folk) {
    const q = keep[p.n]; const off = (x, y, r, k = 1) => { const dx = q.x - x, dy = q.y - y, d = hypot(dx, dy); if (d >= r) return; const w = (r - d) * k, a = d > 1e-3 ? dx / d : 1, b = d > 1e-3 ? dy / d : 0; q.x += a * w; q.y += b * w; };
    for (const o of folk) if (o !== p) off(keep[o.n].x, keep[o.n].y, apart, 0.5); for (const [x, y, r] of solid) off(x, y, r); off(her.x, her.y, body); off(her.x, her.y + 3.4, body - 1);
  }
  keep.set = 1;
}
