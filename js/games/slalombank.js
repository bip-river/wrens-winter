
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), mix = (a, b, t) => a + (b - a) * t;
const smooth = q => { q = clamp(q, 0, 1); return q * q * (3 - 2 * q); };

export const GREAT = {
  tilt: 0.7,
  steep: 1.2,
  ends: 44,
  top: 0.86,
  low: 0.2,
  fast: 0.36,
  carry: 1.5,
  push: 1.6,
  over: 2.5,
};
export const setGreat = o => Object.assign(GREAT, o);

export const bankLong = b => b.y1 - b.y0;
export const bankTall = (b, y) => { const e = Math.min(GREAT.ends, bankLong(b) * 0.3); return smooth((y - b.y0) / e) * smooth((b.y1 - y) / e); };
export function bankFoot(b, y) {
  const t = clamp((y - b.y0) / bankLong(b), 0, 1);
  return mix(b.x0, b.x1, t) + b.side * b.out * (1 - Math.pow(Math.abs(2 * t - 1), b.bow || 2));
}
export const bankTurns = (b, y) => (bankFoot(b, y + 1) - bankFoot(b, y - 1)) / 2;
export const bankRim = (b, y) => bankFoot(b, y) + b.side * b.wide;
const SIN = Math.sin(GREAT.steep), COS = Math.cos(GREAT.steep);
export function bankShape(b, u) {
  if (u <= 0) return 0;
  if (u <= 1) return (1 - Math.sqrt(1 - (u * SIN) ** 2)) / (1 - COS);
  const past = (u - 1) * b.wide, flat = b.flat ?? 11, back = b.back ?? 17;
  return past <= flat ? 1 : 1 - smooth((past - flat) / back);
}
export const greatAt = (S, y = S.y) => { for (const b of S.banks || []) if (y > b.y0 && y < b.y1) return b; return null; };
export const bankU = (b, x, y) => (x - bankFoot(b, y)) * b.side / b.wide;
export const bankHigh = (b, x, y) => b.tall * bankTall(b, y) * bankShape(b, bankU(b, x, y));
export const bankLift = (S, x, y) => { const b = S.banks && S.banks.length ? greatAt(S, y) : null; return b ? bankHigh(b, x, y) * GREAT.tilt : 0; };
export const bankUp = S => { const b = S.banks && S.banks.length && !(S.air > 0) && !(S.down > 0) ? greatAt(S) : null; return b ? clamp(bankU(b, S.x, S.y), 0, 1) * bankTall(b, S.y) : 0; };

function hold(S, b, k, far) {
  const most = bankFoot(b, S.y) + b.side * (b.wide * GREAT.top + GREAT.over), at = S.raw != null ? S.raw : S.tx, past = (at - most) * b.side;
  if (past <= 0 || k < 0.5 || !far) return;
  S.carry = (S.carry || 0) + (most - at); S.tx = S.raw = most;
}
export function bankTurn(S, dt, follow, carve) {
  const b = greatAt(S), k = b ? bankTall(b, S.y) : 0;
  if (k < 0.04) return false;
  const top = bankFoot(b, S.y) + b.side * b.wide * GREAT.top, u = bankU(b, S.x, S.y);
  if (u < -0.4 && (S.tx - bankFoot(b, S.y)) * b.side < -b.wide * 0.4) return false;
  hold(S, b, k, u > 0.3);
  const past = (S.tx - top) * b.side, to = mix(S.tx, past > 0 ? top : S.tx, k), held = smooth((past + 4) / 5) * k * smooth(u / 0.4);
  const want = (to - S.x) * follow + bankTurns(b, S.y) * S.speed * held;
  S.vx += clamp(want - S.vx, -carve * 1.35, carve * 1.35);
  return true;
}
export function bankStep(S, dt, ev) {
  const b = greatAt(S), k = b ? bankTall(b, S.y) : 0;
  let q = 0;
  if (b && k > 0.04 && !(S.air > 0) && S.down === 0) {
    const u = bankU(b, S.x, S.y), most = GREAT.top + 0.05;
    if (u > most) { S.x = bankFoot(b, S.y) + b.side * b.wide * mix(u, most, k); }
    q = smooth((u - GREAT.low) / (GREAT.top - GREAT.low)) * k;
    if (q > 0.05 && !b.on) { b.on = S.time; b.sum = 0; ev.push({ bankOn: b }); }
    if (b.on != null) { b.sum += q * dt; if (q > (b.best || 0)) b.best = q; }
    S.banking = b.n;
  } else if (S.banking) {
    const p = S.banks[S.banking - 1]; S.banking = 0;
    if (p && p.on != null) { p.q = clamp(p.sum / Math.max(0.3, (S.time - p.on) * 0.72), 0, 1); p.off = S.time; ev.push({ bankOff: p, q: p.q }); }
  }
  S.fling = Math.max(q * GREAT.fast * ((b && b.fast) ?? 1), (S.fling || 0) * Math.exp(-dt / GREAT.carry));
  if (S.fling < 0.012) S.fling = 0;
}
export const bankPump = S => 1 + (S.fling || 0);
export const bankPush = S => (S.banking && S.fling > 0.02 ? GREAT.push : 1);

export function bankAim(S, ahead) {
  const b = S.banks && greatAt(S, ahead);
  if (!b) return null;
  return { x: bankFoot(b, ahead) + b.side * b.wide * (S.tight ? GREAT.top : 0.7), k: smooth((bankTall(b, ahead) - 0.15) / 0.5), b };
}
