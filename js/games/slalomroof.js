
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const smooth = q => { q = clamp(q, 0, 1); return q * q * (3 - 2 * q); };

export const ROOF = {
  wall: 9,
  peak: 8,
  tilt: 1,
  bank: 1.8,
  carry: 1.05,
  up: 7,
};
export const setRoof = o => Object.assign(ROOF, o);
export const roofTall = r => (r.tall || 1) * (ROOF.wall + ROOF.peak);

export function roofHigh(r, x, y) {
  const a = r.y0 - r.drift;
  if (y <= a || y > r.y1) return 0;
  const u = (y - a) / (r.y1 - a), k = 0.3, ridge = roofTall(r) * (u < k ? u * u / (2 * k) : u - k / 2) / (1 - k / 2), d = Math.abs(x - r.x) / r.half;
  const peak = (r.tall || 1) * ROOF.peak;
  const on = smooth((y - (r.y0 - 12)) / 16), slope = peak * (Math.sqrt(d * d + 0.012) - 0.11) * on;
  if (y > r.y0) return d > 1.02 ? 0 : Math.max(0, ridge - slope);
  const skirt = 0.95 - 0.7 * smooth((y - (r.y0 - 16)) / 16);
  return Math.max(0, ridge - Math.min(slope, ridge)) * (1 - smooth((d - (1.02 - skirt * 0.45)) / skirt));
}
export const roofAt = (S, y = S.y) => (S.roofs || []).find(r => y > r.y0 - r.drift && y <= r.y1) || null;
export const roofLift = (S, x, y) => { const r = S.roofs && S.roofs.length ? roofAt(S, y) : null; return r ? roofHigh(r, x, y) * ROOF.tilt : 0; };

export function roofStep(S, y0, dt, pace, ev) {
  for (const r of S.roofs) {
    if (S.y < r.y0 || y0 > r.y1) continue;
    const dx = S.x - r.x, side = Math.sign(dx) || 1, d = Math.abs(dx);
    if (y0 < r.y0 && d <= r.half) { S.roof = r.n; r.on = S.time; ev.push({ roofOn: r }); }
    if (S.roof === r.n) {
      S.speed = Math.max(S.speed, Math.min(pace * ROOF.carry, S.speed + 44 * dt));
      if (d > r.half + 0.4 && S.y < r.y1 - 1.5) {
        const h = roofHigh(r, r.x + side * r.half * 0.98, S.y);
        S.roof = null; r.off = side; S.vx = side * Math.max(16, Math.abs(S.vx));
        S.air = 0.2 + 0.022 * h; S.flight = { air: S.air, zone: null, side: true, roof: { h, up: 1 } };
        ev.push({ roofOff: r, side });
      } else if (S.y >= r.y1) S.roof = null;
    } else if (!(S.air > 0) && d < r.half + ROOF.bank && S.y <= r.y1 + 1) {
      if (S.vx * side < 0) { S.vx = 0; if (!r.brush) { r.brush = S.time; ev.push({ roofBrush: r, side }); } }
      S.x = r.x + side * (r.half + ROOF.bank);
    }
  }
}
export function roofFly(S) {
  const f = S.flight && S.flight.roof;
  if (!f || !(S.air > 0)) return 0;
  const q = clamp(1 - S.air / S.flight.air, 0, 1);
  return f.h * (1 - q * q * 0.35 - q * 0.65) + (f.up ?? ROOF.up) * 4 * q * (1 - q);
}
export const roofUp = S => (!S.roofs || !S.roofs.length || S.down > 0 ? 0 : S.air > 0 ? roofFly(S) : roofLift(S, S.x, S.y));
export function roofAim(S, ahead) {
  const r = (S.roofs || []).find(q => !q.round && q.y1 > S.y - 0.5 && q.y0 - q.drift - 40 < ahead);
  if (!r) return null;
  if (S.y > r.y0 && S.roof !== r.n) return null;
  return { x: r.x, k: smooth((ahead - (r.y0 - r.drift - 40)) / 44) };
}
