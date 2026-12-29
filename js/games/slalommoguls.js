import { LAY as G } from './slalompillowslay.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

export const SWING = { over: 0.58, round: 1.5, near: 0.66, kick: 4, great: 1.6, each: 0.07, most: 0.7, fade: 0.03, steep: 0.18, free: 1.1, between: 1, push: 70, climb: 0.4, grip: 1.25, hop: 13, g: 95, air: 120, rest: 0.7 };
export const ROW = 4;

const bump = ([x, y, rx, ry, h], i, n = -1) => ({ n, x, y, rx, ry, h, lean: 0.3 * Math.sin(x * 1.7 + y * 0.9), p: 1.6 + 0.2 * Math.sin(x * 2.3 + y) });
export const ROUND = G.bumps.round.map((b, i) => bump(b, i, i));
export const HIGH = 8;
const ALL = [...ROUND, ...G.bumps.rest.map(b => bump(b))], TOP = ROUND[0].y - 60, WIDE = 1.22;

const ROWS = new Map(), BAND = 12; for (const m of ALL) for (let k = Math.floor((m.y - 1.6 * m.ry) / BAND); k <= Math.floor((m.y + 1.4 * m.ry) / BAND); k++) { if (!ROWS.has(k)) ROWS.set(k, []); ROWS.get(k).push(m); }
export function rise(x, y) {
  const near = ROWS.get(Math.floor(y / BAND)); if (!near) return 0;
  const X = x + 1.7 * Math.sin(y * 0.075 + x * 0.04) + 0.5 * Math.sin(y * 0.16 + 2), Y = y + 1.6 * Math.sin(x * 0.07 + y * 0.03) + 0.4 * Math.sin(x * 0.13 + 1); let z = 0;
  for (const m of near) {
    const dy = Y - m.y, a = Math.abs((X - m.x - m.lean * dy) / m.rx), b = Math.abs(dy) / (m.ry * (dy > 0 ? 0.94 : 1.12)); if (a >= WIDE || b >= WIDE) continue;
    const q = (a ** m.p + b ** m.p) ** (1 / m.p); if (q < WIDE) z += (1.05 * m.h * (1 - (q / WIDE) ** 2) ** 1.05) ** 3;
  }
  return Math.cbrt(z);
}
export const seen = (x, y) => { let h = 0; if (y > TOP) for (let i = 0; i < 7; i++) h = 0.5 * h + 0.5 * rise(x, y + h); return h; };
export const STAND = G.gates.bumps.flatMap(([x, w, y]) => [-1, 1].map(s => [x + s * w / 2, y, rise(x + s * w / 2, y)]));

export const fresh = y => { const k = ROUND.findIndex(m => m.y > y); return { n: 0, best: 0, more: 0, at: -9, down: -9, next: k < 0 ? ROUND.length : k }; };
const say = (S, ...e) => S.world.ev.push([S.time, ...e]);
export function moguls(S, dt, ev) {
  const W = S.world, m = W.mg; W.grip = 1; W.carries = S.y > TOP; if (!W.carries) return;
  if (W.hop && W.hop.bump) return hop(S, W, dt);
  if (S.air > 0) return;
  const e = 0.6, up = (rise(S.x, S.y + e) - rise(S.x, S.y - e)) / (2 * e);
  S.vx -= SWING.push * (rise(S.x + e, S.y) - rise(S.x - e, S.y)) / (2 * e) * Math.min(1.3, S.speed / 75) * dt; S.speed -= SWING.climb * up * S.speed * dt;
  W.grip = SWING.grip * (1 - 0.35 * clamp(rise(S.x, S.y) / 9, 0, 1)); m.more *= Math.exp(-SWING.fade * dt);
  let free = m.n > 0 ? SWING.between : 0; for (const q of ROUND) if (Math.abs(S.y - q.y) < 1.5 * q.ry) free = Math.max(free, 1 - ss((Math.abs(S.x - q.x) / q.rx - 1.2) / 0.5));
  while (m.next < ROUND.length && S.y >= ROUND[m.next].y) pass(S, W, m, ROUND[m.next++], ev);
  S.flow = m.n >= ROW && !(S.air > 0) ? 5 : 0;
  W.top *= (1 + SWING.free * free * 0.22 * Math.abs(S.vx) / 70) * (1 + m.more + SWING.steep * ss((S.y - ROUND[0].y + 40) / 110));
}
function pass(S, W, m, q, ev) {
  const d = Math.abs(S.x - q.x) / q.rx; if (d >= SWING.round) return;
  if (d < SWING.over) {
    if (S.time < m.down + SWING.rest) return;
    const z = rise(S.x, S.y), vz = SWING.hop * clamp(S.speed / 78, 0.75, 1.15); m.n = 0; m.more *= 0.45;
    let t = 0, h = z, v = vz, x = S.x, y = S.y; do { v -= SWING.g / 60; h += v / 60; x += S.vx / 60; y += S.speed / 60; t += 1 / 60; } while (t < 2 && !(v < 0 && h <= rise(x, y)));
    W.hop = { bump: 1, at: S.time, T: t, vz, z }; S.air = t; S.flight = { air: t, zone: null }; m.down = S.time + t; return say(S, 'pop', q.n, r1(S.x));
  }
  const c = 1 - 0.7 * ss((d - SWING.near) / 0.5); m.n++; m.best = Math.max(m.best, m.n); m.more = Math.min(SWING.most, m.more + SWING.each * c); S.speed += SWING.kick * c * (q.h > HIGH ? SWING.great : 1);
  if (m.n === ROW) ev.push({ flow: true }); m.at = S.time; say(S, 'swing', q.n, r1(S.x), m.n, Math.round(100 * c));
}
const r1 = v => Math.round(v * 10) / 10;
function hop(S, W, dt) {
  const h = W.hop, z = rise(S.x, S.y); h.vz -= SWING.g * dt; h.z += h.vz * dt; W.up = Math.max(0, h.z - z);
  S.vx += clamp(clamp((S.tx - S.x) * 7, -58, 58) - S.vx, -SWING.air * dt, SWING.air * dt);
  if (h.z <= z && h.vz < 0) { W.hop = null; W.up = 0; W.vx = null; S.air = 0; S.flight = null; S.landAt = S.time; } else S.air = Math.max(1.5 * dt, h.at + h.T - S.time);
}
