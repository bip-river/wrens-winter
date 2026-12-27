import { PICS, GATES, LAY as G } from './slalombraidslay.js';
import { FLOW, surge, waterAt } from './slalombraidswater.js';
export { G as LAYOUT, PICS, GATES };

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const r1 = v => Math.round(v * 10) / 10;

export const TRAIL = G.trail;
export const WATER = { run: 420, above: 60, wet: 0.06, slow: 44, thick: 0.4, drag: 130, push: 30, most: 84, swept: 1.0, bank: 7, up: 0.9, clear: 0.3, rode: 0.3 };
export const KINDS = {
  full: { high: 1.9, out: 44, on: 0.5, lasts: 2.6, pace: [100, 52, 92, 16] },
  short: { high: 1.4, out: 34, on: 0.4, lasts: 2, pace: [95, 50, 52, 16] },
  long: { high: 2, out: 52, on: 3.2, lasts: 4.4, beat: 1.7, falls: 0.5, pace: [62, 62, 100, 16] },
  dash: { high: 1.9, out: 44, on: 0.5, lasts: 2.6, pace: [100, 52, 92, 16] },
};
const MADE = {};
export const surgeOf = kind => MADE[kind] || (MADE[kind] = surge(KINDS[kind]));
export const SURGES = G.surges.map(([y, kind]) => ({ y, kind }));

const along = (A, y) => { const f = clamp((y - G.shore.y0) / G.shore.step, 0, A.length - 1.001), i = Math.floor(f); return lerp(A[i], A[i + 1], f - i); };
export const sideAt = (y, d = 1) => along(d < 0 ? G.shore.l : G.shore.r, y);
export const uneven = (y, d = 1) => 1 + 0.05 * Math.sin(0.13 * y + 2.1 * d) + 0.035 * Math.sin(0.31 * y + 5 * d + 1) + 0.045 * Math.sin(0.047 * y + 1.3 * d);
export const ragged = (y, k) => 0.055 * (1 + Math.sin(0.085 * y + 2.3 * k)) + 0.03 * (1 + Math.sin(0.23 * y + 5.1 * k));
export function outAt(x, y) {
  const mid = 50 + along(G.shore.mid, y) * Math.exp(-(((x - 50) / 9) ** 2)), e = x < mid ? -1 : 1;
  return FLOW.side * Math.abs(x - mid) / (sideAt(y, e) * uneven(y, e) * Math.max(0.001, ss((G.ends - y) / 80)));
}
export function ageAt(k, at) {
  const q = SURGES[k], [out, back, turn, over] = KINDS[q.kind].pace, d = at - q.y; if (d < 0) return -1;
  return d / out + (1 / back - 1 / out) * (d < turn - over ? 0 : d > turn + over ? d - turn : (d - turn + over) ** 2 / (4 * over));
}
export const ageOf = (S, k, at = S.y) => { const a = ageAt(k, at); return a < 0 ? a : Math.max(a, S.world.spent[k]); };
const SAFE = {};
export const safeAt = kind => (SAFE[kind] ??= (() => { const W = surgeOf(kind); let f = W.frames - 1; while (f > 0 && W.brim[f] < 4) f--; return f / FLOW.fps; })());
export const since = (S, k, y, at = S.y) => { const a = ageOf(S, k, at); return a < 0 ? -1 : a - (y - SURGES[k].y + WATER.above) / WATER.run - ragged(y, k); };
export function depthAt(S, x, y, at = S.y) {
  let best = null; const d = outAt(x, y);
  for (let k = 0; k < SURGES.length; k++) { const t = since(S, k, y, at); if (t < 0 || t > KINDS[SURGES[k].kind].lasts) continue; const w = waterAt(surgeOf(SURGES[k].kind), d, t); if (w && (!best || w.h > best.h)) best = { ...w, k }; }
  return best;
}
export function brimAt(S, y, at = S.y, d = 1) {
  let far = 0; for (let k = 0; k < SURGES.length; k++) { const t = since(S, k, y, at), W = surgeOf(SURGES[k].kind), f = t * FLOW.fps; if (f < 0 || f >= W.frames - 1) continue; const a = Math.floor(f); far = Math.max(far, lerp(W.brim[a], W.brim[a + 1], f - a)); }
  return far * sideAt(y, d) * uneven(y, d) / FLOW.side;
}

export function lay(S, P, L) {
  S.fast = (S.fast || 0) + (P.fast ?? 0);
  S.world = { kind: 'braids', named: { x: 50 }, lead: 7, ev: [], snow: 'firm', grip: 1, up: SURGES.map(() => false), spent: SURGES.map(() => 0), wet: 0, swims: 0, from: null, rode: SURGES.map(() => 0) };
  const put = ([x, w, y, who]) => { const g = who === 'b' ? L.gate(100 - x, y + TRAIL - L.y, w) : L.gate(x, y - L.y, w); g.who = who; if (who === 'b') g.stand = [x, y]; return g; };
  for (const [id, name, from, list] of G.parts) { L.part(id, name, from); list.forEach(put); }
  for (const [x, y, , s] of G.trees) if (x > -2 && x < 102) S.obs.push({ x, y, r: 0.8 * s, kind: 'tree', edge: 1 });
  S.obs.sort((a, b) => a.y - b.y);
}
const say = (W, S, ...e) => W.ev.push([S.time, ...e]);

export const friendAt = S => ({ x: 100 - S.x, y: S.y - TRAIL });

export function step(S, dt, ev = [], down) {
  const W = S.world; if (!S.started || S.ended) return;
  SURGES.forEach((q, k) => { if (!W.up[k] && S.y >= q.y) { W.up[k] = true; say(W, S, 'surge', k); } });
  SURGES.forEach((q, k) => { const a = ageAt(k, S.y); if (a < 0 || !(S.down > 0 || W.spent[k])) return; const at = Math.max(a, W.spent[k]); W.spent[k] = at + dt * (S.down > 0 ? Math.max(1, (safeAt(q.kind) + 0.1 - at) / Math.max(dt, S.down - WATER.clear)) : 1); });
  for (const e of ev) if (e.gate) { W.from = [S.x, S.y]; if (e.made && e.gate.who === 'b') say(W, S, 'fist'); }
  W.grip = 1; if (S.down > 0) { W.wet = 0; return; }
  const w = depthAt(S, S.x, S.y), h = w ? w.h : 0;
  if (h > FLOW.deep && down) return swept(S, W, w, ev, down);
  if (h > WATER.wet) {
    if (!W.wet) say(W, S, 'splash', r1(S.x), r1(S.y)); W.wet = 1;
    if (h > WATER.thick) { if (S.speed > WATER.slow) S.speed = Math.max(WATER.slow, S.speed - WATER.drag * (h - WATER.thick) * dt); }
    else if (w.u < 0) {
      if (S.speed < WATER.most) S.speed = Math.min(WATER.most, S.speed + WATER.push * dt);
      const was = W.rode[w.k]; W.rode[w.k] = was + dt; if (was < WATER.rode && was + dt >= WATER.rode) ev.push({ tick: 'wave' });
    }
  } else W.wet = 0;
}
function swept(S, W, w, ev, down) {
  const side = S.x < 50 ? -1 : 1, x2 = 50 + side * (sideAt(S.y + 16, side) + WATER.bank), dist = 12 + 0.12 * S.speed, vx = S.vx; W.swims++; W.wet = 0;
  say(W, S, 'swept', r1(S.x), r1(S.y), side); down(S, 'surge', null, x2, { how: 'tumble', slide: 0, spin: 0, gear: [], up: 1, dx: 0, hit: null });
  Object.assign(S.fall, { t: WATER.swept, up: WATER.up, vx, hard: true, dist, dx: (x2 - S.x) / dist, wet: 1 }); S.down = WATER.swept + WATER.up; ev.push({ fall: { kind: 'surge', x: S.x, y: S.y }, water: true });
}

export const WAY = { ahead: 0.16, lean: 0.6, cut: 0.5, room: 3.4, clear: 5, near: 6, over: 62 };
export function path(S) {
  const W = S.world, g = S.gates[S.next]; if (!g) return S.x;
  const b = S.gates[S.next + 1], v = Math.max(40, S.speed), n = b ? b.x : g.x, p = W.from || [50, 0], room = Math.max(0, g.w / 2 - (S.tight ? 2.7 : WAY.room));
  const X = g.x + clamp((p[0] + n) / 2 - g.x, -room, room) * (S.tight ? 0.9 : WAY.cut), y = S.y + v * WAY.ahead, u = clamp((y - p[1]) / (g.y - p[1] || 1), 0, 1), on = lerp(p[0], X, ss(u) * 0.5 + u * 0.5);
  let to = on + (on - S.x) * WAY.lean;
  const me = Math.sign(S.x - 50); if (Math.abs(S.x - 50) > WAY.near && me * (g.x - 50) < 4) { for (let q = 0.1; q < 1.35; q += 0.1) { const x = S.x - me * Math.min(Math.abs(S.x - g.x), WAY.over * Math.max(0, q - 0.08)), e = Math.sign(x - 50) || 1; const y1 = S.y + v * q; if (y1 > g.y) break; const far = brimAt(S, y1, y1, e); if (far > 0 && Math.abs(x - 50) < far + 1) { to = 50 + me * Math.max(Math.abs(S.x - 50) - 2, sideAt(S.y + v * 0.4, me) + 3); break; } } }
  const d = Math.sign(Math.abs(S.x - 50) > 14 ? S.x - 50 : g.x - 50) || 1, far = Math.max(brimAt(S, S.y + v * 0.1, S.y + v * 0.1, d), brimAt(S, S.y + v * 0.3, S.y + v * 0.3, d)); if (far > 0 && far < Math.abs(S.x - 50) + 6 && d * (S.x - 50) > -14) to = d < 0 ? Math.min(to, 50 - far - WAY.clear) : Math.max(to, 50 + far + WAY.clear);
  return clamp(to, 3, 97);
}
export const WAIT = 3000;
export function afresh(S) { Object.assign(S.world, { wet: 0, from: null, spent: SURGES.map(() => 0), rode: SURGES.map(() => 0) }); }

const ridden = (S, k) => S.world.rode[k] >= WATER.rode;
export const rode = S => SURGES.filter((q, k) => ridden(S, k)).length;
export const unridden = S => SURGES.flatMap((q, k) => (S.y > q.y && !ridden(S, k) ? [{ k: 'wave', x: 50, y: q.y + KINDS[q.kind].pace[2] }] : []));
const LONG = SURGES.find(q => q.kind === 'long').y, ENDS = SURGES.map((q, k) => { let d = 0; while (ageAt(k, q.y + d) < KINDS[q.kind].lasts) d++; return q.y + d; });
export const spot = () => LONG - 20;
export const gaps = (S, y0, y1) => SURGES.some((q, k) => y1 > q.y - 12 && y0 < ENDS[k] + 70);
