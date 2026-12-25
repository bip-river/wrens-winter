import { WIDE } from './slalomhill.js';
import { levelSunk } from './slalomlevel.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

export const FLOAT = { sunk: 0.76, high: 1.4, lo: 7, hi: 37, width: 26, even: 0.7, rise: 0.8, fall: 0.9, grip: 0.8, carry: 1.6, start: 0.35, ghost: 0.8, land: 0.3 };
export const setFloat = o => Object.assign(FLOAT, o);

export const powderAt = (S, y = S.y) => (S.powders && S.powders.find(w => y >= w.y0 && y < w.y1)) || null;

export function floatStep(S, dt, ev) {
  const w = powderAt(S), F = S.fl || (S.fl = { v: 0, side: 0, far: 0, x: S.x, w: 0 });
  F.v += (Math.abs(S.vx) - F.v) * Math.min(1, dt / FLOAT.even);
  if (!w) {
    if (!S.float) return 1;
    S.float = Math.max(0, S.float - dt / FLOAT.carry); F.in = false;
    return 1 + ((F.high || FLOAT.high) - 1) * Math.max(0, S.float);
  }
  if (!F.in) { F.in = true; F.high = w.high ?? null; F.x = S.x; F.w = FLOAT.width * 0.7; S.float = Math.max(S.float || 0, w.start ?? FLOAT.start); F.v = Math.max(F.v, FLOAT.lo + (FLOAT.hi - FLOAT.lo) * S.float); ev.push({ powder: w }); }
  if (S.landAt != null && S.landAt !== F.land && S.time - S.landAt < 0.1) {
    F.land = S.landAt; S.float = Math.min(1, S.float + FLOAT.land);
    const P = S.plume || (S.plume = []);
    for (let i = 0; i < 8; i++) P.push({ x: S.x + (i % 2 ? 1.2 : -1.2), y: S.y + 0.37 * i, at: S.time, a: i % 2 ? -46 : 46, k: 0.75 + 0.03 * i, v: S.speed * 1.5 });
  }
  const u = clamp((F.v - FLOAT.lo) / ((w.hi || FLOAT.hi) - FLOAT.lo), 0, 1), big = clamp(Math.max(F.w, Math.abs(S.x - F.x)) / (w.width || FLOAT.width), 0, 1), to = u * u * (3 - 2 * u) * big * big;
  S.float += (to - S.float) * Math.min(1, dt / (to > S.float ? FLOAT.rise : FLOAT.fall));
  const side = Math.sign(S.vx);
  F.far = Math.max(F.far, Math.abs(S.vx));
  if (side && side !== F.side) { if (F.side && F.far > 14) ev.push({ whoosh: S.float, side: -side }); if (F.side) { F.w = Math.abs(S.x - F.x); F.x = S.x; } F.side = side; F.far = 0; }
  F.a = (F.a || 0) + ((S.vx - (F.vx0 ?? S.vx)) / dt - (F.a || 0)) * Math.min(1, dt / 0.07); F.vx0 = S.vx;
  const P = S.plume || (S.plume = []), last = P[P.length - 1];
  if (!(S.air > 0) && (!last || S.time - last.at > 0.03)) P.push({ x: S.x, y: S.y, at: S.time, a: F.a, k: S.float, v: S.speed });
  while (P.length && S.time - P[0].at > 1.8) P.shift();
  const low = w.low ?? levelSunk(S) ?? FLOAT.sunk;
  return low + ((w.high || FLOAT.high) - low) * S.float;
}

export function floatPath(S, y) {
  const w = powderAt(S, y);
  if (!w) return null;
  const G = S.gates, key = G.length + ':' + (G.length ? G[G.length - 1].y : 0);
  if (w.wayOf !== key) {
    w.wayOf = key;
    w.way = [...G.filter(g => g.y > w.y0 - 130 && g.y < w.y1 + 130).map(g => ({ x: g.x, y: g.y })), ...(w.turns || [])].sort((a, b) => a.y - b.y);
    const i = w.lip ? w.way.findIndex(k => k.y > w.y0) : 0;
    if (i > 0) { const a = w.way[i - 1], b = w.way[i], u = (w.y0 - a.y) / (b.y - a.y); w.way.splice(0, i, { x: a.x + (b.x - a.x) * u, y: w.y0 }); }
  }
  const K = w.way;
  let i = K.findIndex(k => k.y > y);
  if (i < 0) return K.length ? K[K.length - 1].x : null;
  if (!i) return K[0].x;
  const a = K[i - 1], b = K[i], u = (y - a.y) / (b.y - a.y);
  return clamp(a.x + (b.x - a.x) * (0.5 - 0.5 * Math.cos(Math.PI * u)), 4, WIDE - 4);
}

export function ghostBurst(S, o, ev) {
  o.burst = S.time; S.speed *= FLOAT.ghost; if (S.float) S.float *= 0.5;
  ev.push({ ghost: o });
}

const lobes = (x, s) => { let y = 0; for (const [k, a, p] of [[0.052, 4.6, 0], [0.121, 2.4, 1.7], [0.29, 0.85, 4]]) y += a * Math.sqrt(Math.abs(Math.sin(x * k + s * 1.31 + p))); return y; };
export const edgeAt = (w, x, top) => (top ? w.y0 + 5 - lobes(x, w.y0) : w.y1 - 4 + lobes(x, w.y1));
