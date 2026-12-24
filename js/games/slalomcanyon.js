import { IMPACT, fallFrom, meet } from './slalomimpact.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const ease = q => { q = clamp(q, 0, 1); return q * q * (3 - 2 * q); };

export const CANYON = {
  tilt: 0.62,
  face: 0.5,
  body: 2.1,
  past: 5,
  hard: 36,
  rub: 0.8,
  off: 0.35,
  carry: 1.6,
};
export const setCanyon = o => Object.assign(CANYON, o);

export const canyonAt = (S, y = S.y) => { for (const c of S.canyons || []) if (y > c.y0 && y < c.y1) return c; return null; };
function read(c, y, k) {
  const A = c.at, n = A.length - 1; let i = 0;
  while (i < n - 1 && A[i + 1][0] <= y) i++;
  const lean = j => (j < 0 || j >= n ? null : (A[j + 1][k] - A[j][k]) / (A[j + 1][0] - A[j][0]));
  const at = j => { const a = lean(j - 1), b = lean(j); return a == null || b == null || a * b <= 0 ? 0 : 2 * a * b / (a + b); };
  const h = A[i + 1][0] - A[i][0], t = clamp((y - A[i][0]) / h, 0, 1), q = t * t * (3 - 2 * t);
  return A[i][k] + (A[i + 1][k] - A[i][k]) * q + h * t * (1 - t) * ((1 - t) * at(i) - t * at(i + 1));
}
export const rockFoot = (c, y, side) => read(c, y, side < 0 ? 1 : 2);
export const rockTall = (c, y, side) => read(c, y, side < 0 ? 3 : 4);
export const rockRim = (c, y, side) => rockFoot(c, y, side) + side * rockTall(c, y, side) * CANYON.face;
export const rockTurns = (c, y, side) => (rockFoot(c, y + 1, side) - rockFoot(c, y - 1, side)) / 2;
export const towerHalf = (t, y) => { const d = t.r + CANYON.body, v = y - t.y; return Math.abs(v) < d ? Math.sqrt(d * d - v * v) : 0; };
export const RAMS = { near: 74, gap: 0.42, fly: 0.8, wait: 0.05 };
export const gapAt = (c, y) => ease((y - c.gap[0] + 40) / 60) * ease((c.gap[1] + 10 - y) / 30);

export function canyonHold(S) {
  const c = canyonAt(S);
  if (!c || S.down > 0) return;
  for (const sd of [-1, 1]) {
    const most = rockFoot(c, S.y, sd) + sd * (CANYON.past - CANYON.body), at = S.raw != null ? S.raw : S.tx, past = (at - most) * sd;
    if (past > 0) { S.carry = (S.carry || 0) + (most - at); S.tx = S.raw = most; }
  }
}
export function canyonStep(S, dt, ev) {
  const c = canyonAt(S), k = c ? gapAt(c, S.y) : 0;
  S.rush = Math.max(k * (c ? c.pace : 0), (S.rush || 0) * Math.exp(-dt / CANYON.carry));
  if (S.rush < 0.008) S.rush = 0;
  if (c) {
    if (k > 0.5 && !c.in) { c.in = S.time; ev.push({ gapIn: c }); }
    if (c.in && !c.out && S.y > c.gap[1]) { c.out = S.time; ev.push({ gapOut: c }); }
    const i = c.at.findIndex(q => q[0] > S.y - S.speed * dt && q[0] <= S.y); if (i > 0 && k > 0.5) ev.push({ corner: c.at[i][1] + c.at[i][2] > 100 ? -1 : 1 });
    if (c.bridge && S.y >= c.bridge.y - 16 && S.y - S.speed * dt < c.bridge.y - 16) { c.under = S.time; ev.push({ under: c.bridge }); }
    if (c.rams && c.rams.at == null && S.y > c.rams.y - RAMS.near) { c.rams.at = S.time; ev.push({ rams: c.rams }); }
  }
  if (!c || S.down > 0 || S.air > 0) return null;
  const meets = [];
  for (const sd of [-1, 1]) { const foot = rockFoot(c, S.y, sd) - sd * CANYON.body; if ((S.x - foot) * sd >= 0) meets.push([sd, foot, rockTurns(c, S.y, sd) * S.speed]); }
  for (const t of c.towers || []) {
    const half = towerHalf(t, S.y); if (half <= 0 || Math.abs(S.x - t.x) >= half) continue;
    const sd = S.x < t.x ? 1 : -1, turn = (towerHalf(t, S.y + 1) - half) * -sd * S.speed;
    meets.push([sd, t.x - sd * half, clamp(turn, -90, 90)]);
  }
  for (const [sd, foot, wall] of meets) {
    const close = (S.vx - wall) * sd;
    S.x = foot;
    if (close > CANYON.hard && c.knock && !(S.calm > S.time)) {
      const at = { x: foot + sd * 3, y: S.y + 1.5, r: 3, kind: 'rock', wall: true }, m = meet(S, at.x, at.y);
      c.hits = (c.hits || 0) + 1;
      const f = fallFrom(S, m, Math.max(IMPACT.fall + 0.05, Math.min(1.1, close / 45)), 'rock', at.x, at.y, ev, { size: 1 });
      f.dx = -sd * 0.12;
      return { fall: f, from: at };
    }
    S.vx = wall - sd * Math.max(3, close * CANYON.off);
    if (!(S.rubAt > S.time - 0.25)) {
      S.speed *= 1 - clamp(0.02 + close * 0.004, 0, 0.16);
      S.stumble = { at: S.time, side: -sd }; S.flow = 0;
      c.rubs = (c.rubs || 0) + 1;
      (c.puffs || (c.puffs = [])).push({ x: Math.round((S.x + sd * CANYON.body) * 10) / 10, y: Math.round(S.y * 10) / 10, sd, at: S.time, k: clamp(close / 30, 0.25, 1) }); if (c.puffs.length > 6) c.puffs.shift();
      ev.push({ rub: sd, hard: clamp(close / 30, 0.15, 1), x: S.x + sd * CANYON.body, y: S.y });
    }
    S.rubAt = S.time; S.rubSide = sd;
  }
  return null;
}
export function canyonKeep(S, x, y) {
  const c = canyonAt(S, y); if (!c) return x;
  for (const t of c.towers || []) { const half = towerHalf(t, y); if (half > 0 && Math.abs(x - t.x) < half) x = t.x + (x < t.x ? -half : half); }
  return clamp(x, rockFoot(c, y, -1) + CANYON.body, rockFoot(c, y, 1) - CANYON.body);
}
export function canyonRound(S, from, to) {
  const c = canyonAt(S); if (!c) return null;
  for (const t of c.towers || []) if (towerHalf(t, S.y) > 0 && (from - t.x) * (to - t.x) < 0) { const d = t.r + CANYON.body; return S.y < t.y ? t.y - d : t.y + d; }
  return null;
}
export const canyonPump = S => (1 + (S.rush || 0)) * (S.rubAt > S.time - 0.12 ? CANYON.rub : 1);

export function canyonAim(S, ahead, on) {
  const c = canyonAt(S, ahead);
  if (!c) return on;
  const l = rockFoot(c, ahead, -1), r = rockFoot(c, ahead, 1), k = ease((ahead - c.gap[0] + 16) / 30) * ease((c.gap[1] - ahead) / 24);
  return clamp(on + ((l + r) / 2 - on) * k, l + 5, r - 5);
}
