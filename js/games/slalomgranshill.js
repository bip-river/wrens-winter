import { LAY as G, PICS } from './slalomgranshilllay.js';
import { PICS as OPEN } from './slalomwideopenlay.js';
export { G as HILL_LAYOUT };
const shared = f => `../${OPEN.dir}/${f}`;
export const HILL_PICS = { ...PICS, g: [...PICS.g, ...OPEN.g.slice(PICS.g.length - (OPEN.y0 - PICS.y0) / PICS.strip).map(shared)], spr: [...PICS.spr, ...OPEN.spr.filter(s => s[0] !== 'high').map(([n, f, ...at]) => [n, shared(f), ...at])], from: Object.fromEntries(OPEN.spr.map(s => [s[0], /^(high|gate)/.test(s[0]) ? -1e9 : -60])) };

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const TOP = G.start[1], BLOCK = G.block, TIMES = 3;
export const TREES = Array.from({ length: TIMES }, (_, i) => ({ y: G.first + BLOCK * i + G.log.q, h: G.log.h, d: G.log.d, up: G.log.up, a: G.log.a, b: 999, gap: [999, 999] }));
export const TAPS = { early: 1.35, late: 0.17 }, TRIPS = 5;
export const SET = 20;
export const DRIFT = { air: 1.3, arc: 5.5, from: 26, soon: 0.6 };
export const flicksSoon = S => onHill(S) && !(S.air > 0) && !(S.down > 0) && !S.world.hill.drift && S.y < lipAt(S.x) && S.y > lipAt(S.x) - DRIFT.soon * Math.max(30, S.speed);
export const flicked = (S, f) => flicksSoon(S) && (S.world.hill.early = { dx: f.dx, dy: f.dy }, true);
export const GRAN = { sees: 178, off: 94, lead: 48, v: [43.5, 26, 58], gets: 0.75, turns: -9, stop: 1, clear: [10, 13] };
const FENCE = { from: 66, room: 5 };
const LEAF = { x: 3.2, y: 19 };
export const RUSH = { most: 0.17, from: 112 };
export const rushAt = y => 1 + RUSH.most * ss((y - G.lip + RUSH.from) / (RUSH.from - 12)) * (1 - ss((y - G.land) / 62));

export const lipAt = x => G.lip + 1.4 * Math.sin(x * 0.09 + 1) + 0.8 * Math.sin(x * 0.21);
export function hillAt(x, y) {
  if (y > -100 || y < G.first) return 0;
  for (const t of TREES) if (y < t.y && y > t.y - t.up) return t.d * ((y - t.y + t.up) / t.up) ** 1.5 * ss((x - t.a + 4) / 14) * ss((G.log.b + 4 - x) / 14);
  return y > G.lip - 58 ? 8.4 * ss((y - G.lip + 58) / 57) ** 1.5 * (1 - ss((y - lipAt(x) + 0.3) / 4.5)) : 0;
}
export function woodsAt(y) {
  const E = G.woods, q = clamp((y - E.y0) / E.d, 0, E.l.length - 1.001), i = Math.floor(q), k = q - i, at = L => L[i] + (L[i + 1] - L[i]) * k;
  const f = ss((y - G.fence.y + FENCE.from) / (FENCE.from - 8)) * (y < G.fence.y + 3 ? 1 : 0);
  return [Math.max(at(E.l), f * (G.fence.gap[0] + FENCE.room)), Math.min(at(E.r), 100 - f * (100 - G.fence.gap[1] + FENCE.room))];
}
const flows = P => { const m = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)]; return (b[0] - a[0]) / (b[1] - a[1]); }); return y => { let i = 1; while (i < P.length - 1 && P[i][1] < y) i++; const a = P[i - 1], b = P[i], h = b[1] - a[1], t = clamp((y - a[1]) / h, 0, 1), s = 1 - t; return a[0] * s * s * (1 + 2 * t) + b[0] * t * t * (3 - 2 * t) + h * t * s * (m[i - 1] * s - m[i] * t); }; };
const along = (P, y) => { let i = 1; while (i < P.length - 1 && P[i][1] < y) i++; const a = P[i - 1], b = P[i], q = clamp((y - a[1]) / (b[1] - a[1] || 1), 0, 1); return a[0] + (b[0] - a[0]) * q * q * (3 - 2 * q); };
export const hillPath = y => along(G.way, y);
export const hillFlown = y => TREES.some(t => y > t.y - 8 && y < t.y + 32) || (y > G.lip - 4 && y < G.land + 6);

export const onHill = S => !!(S && S.world && S.world.hill && S.world.hill.on);
export const cameDown = S => !!(S && S.world && S.world.hill);
const HERS = new Set(['x', 'y', 'vx', 'speed', 'tx', 'time', 'started', 'ended', 'world', 'gates', 'next', 'hold', 'lead', 'raw', 'bump', 'pivot', 'need', 'edgeA', 'turnV', 'turnA', 'edgeW', 'pwant', 'lat', 'fl', 'float', 'down', 'fall', 'rise', 'air', 'flight', 'flew', 'landAt', 'wob', 'stumble', 'carry', 'ty', 'lifted', 'hand', 'assist', 'mirror', 'sides', 'grooves', 'scrapes', 't0', 'obs', 'patches', 'collect', 'quick', 'parts', 'powders']);
export const HILL_NAME = 'Gran’s Hill';
export function fromTheTop(S) {
  const W = S.world, fresh = { S: {}, W: {} }; if (W.day) W.day = null;
  for (const [k, v] of Object.entries(S)) if (!HERS.has(k)) fresh.S[k] = v && typeof v === 'object' ? structuredClone(v) : v;
  for (const [k, v] of Object.entries(W)) fresh.W[k] = v && typeof v === 'object' ? structuredClone(v) : v;
  S.gates = [...G.gates.map(([x, w, y], i) => ({ n: 0, x, y, w, state: 0, hill: i + 1 })), ...S.gates];
  [S.x, S.y] = G.start; S.tx = S.x;
  W.hill = { on: true, i: 0, missed: 0, leapt: 0, drift: 0, early: null, fresh, gran: { x: G.wait[0], y: G.wait[1], v: 0, sees: null, off: null, hop: null, landed: -9, over: null } }; W.led = true;
  return S;
}
export function crosses(S, ev) {
  const W = S.world, H = W.hill, { fresh } = H;
  for (const k of Object.keys(S)) if (!HERS.has(k) && !(k in fresh.S)) delete S[k];
  Object.assign(S, fresh.S); S.gates = S.gates.filter(g => !g.hill); S.next = 0; S.t0 = S.time;
  const { eye, eyeV, up, landed, hard } = W; for (const k of Object.keys(W)) if (k !== 'hill' && !(k in fresh.W)) delete W[k];
  Object.assign(W, fresh.W, { eye, eyeV, up, landed, hard, hill: { on: false, missed: H.missed, leapt: H.leapt, drift: H.drift, gran: H.gran } });
  ev.push({ begins: true });
}
export function moved(S, d) {
  S.y += d; if (S.fall) S.fall.y += d;
  for (const g of S.grooves || []) { g.y0 += d; g.y1 += d; }
  for (const e of S.world.ev.slice(-4)) if (e[0] === S.time && e[1] === 'leap') e[4] += d;
  for (const L of [S.scrapes, S.ticks, S.plume]) for (const q of L || []) if (typeof q.y === 'number') q.y += d;
  while (S.gates[S.next] && S.gates[S.next].hill && S.gates[S.next].y < S.y) S.gates[S.next++].state = 1;
}
export function comesRound(S, i, up, ev) {
  const H = S.world.hill, d = BLOCK * (TIMES - 1 - i); H.i = TIMES - (up ? 0 : 1); if (!d) return;
  moved(S, d); if (!up) S.world.tap.y += d; for (const e of ev) if (e.jump) e.jump.y += d; ev.unshift({ moved: d });
}

export const granWay = flows(G.gran);
export function granStep(S, H, dt) {
  const q = H.gran, t = S.time; if (!q) return;
  if (q.sees == null) { if (S.y > q.y - GRAN.sees) q.sees = t; else return; }
  if (q.off == null) { if (S.y > q.y - GRAN.off) q.off = t; else return; }
  if (q.over) { const e = t - q.over.t; q.v = q.over.v * Math.max(0, 1 - e / GRAN.stop) ** 1.2; if (S.y > q.y + 130) { H.gran = null; return; } }
  else {
    const [v, lo, hi] = GRAN.v, e = t - q.off, want = q.hop ? q.v : clamp(v + (GRAN.lead - (q.y - S.y)) * 1.2, lo, hi) * (1 - Math.exp(-e / GRAN.gets)); q.v += (want - q.v) * Math.min(1, 6 * dt);
    if (q.y > GRAN.turns) q.over = { t, v: q.v };
  }
  const y0 = q.y; q.y += q.v * dt; q.x = granWay(q.y);
  if (y0 < G.lip && q.y >= G.lip) q.hop = { t, T: DRIFT.air * 0.96, h: hillAt(q.x, G.lip - 1) };
  if (q.hop && t - q.hop.t >= q.hop.T) { q.hop = null; q.landed = t; }
  const dx = S.x - q.x, dy = (S.y - q.y) / GRAN.clear[1], d = Math.hypot(dx / GRAN.clear[0], dy); if (!(d < 1) || S.air > 0) return;
  const s = Math.sign(dx) || -1, m = clamp(clamp(q.x + s * GRAN.clear[0] * Math.sqrt(1 - dy * dy), 4, 96) - S.x, -70 * dt, 70 * dt); S.x += m; S.tx += m; S.carry = (S.carry || 0) + m; if (S.vx * s < 0) S.vx *= 1 - Math.min(1, 12 * dt);
}
export function pastGate(S, dt) { const m = G.fence.gap[0] + LEAF.x - S.x; if (!(m > 0) || S.y > G.fence.y + LEAF.y || S.down > 0) return; S.x += Math.min(m, 60 * dt); S.tx = Math.max(S.tx, S.x); if (S.vx < 0) S.vx *= 1 - Math.min(1, 12 * dt); }
