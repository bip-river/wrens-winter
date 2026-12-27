import { PICS, GATES, LAY as G } from './slalommeltlay.js';
import { highAt } from './slalommeltrise.js';
import { makeLand } from './slalomweight.js';
export { G as LAYOUT, PICS, GATES };

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const r1 = v => Math.round(v * 10) / 10;

export const MELT = {
  raft: { go: 45, stop: 22, last: 9, ebb: 1.6 },
  water: { slow: 34, brake: 150, grip: 0.5, out: 44, hold: 0.25 },
  river: { edge: 4, run: 0.17, rush: 0.18, aim: 0.2, lee: 10 },
};
export const LANDS = makeLand({ high: highAt, level: 0, fall: 262, hop: 6.5, pull: 12, run: 0.5, push: 70, back: 0.65, most: [-0.2, 0.3], light: 0.7, heavy: 1.2, thump: 14 });
const at = (A, x) => { const q = clamp((x - G.X0) / G.DX, 0, A.length - 1), a = Math.floor(q); return lerp(A[a], A[Math.min(a + 1, A.length - 1)], q - a); };
export const bank = at;
export const LAKES = G.lakes, RAFTS = G.rafts, RIVERS = G.rivers, POOLS = G.pools || [], HOLE = G.hole || null;

const slide = r => {
  const { go, stop, last, ebb } = MELT.raft, L = Math.abs(r.x1 - r.x0), e = Math.min(last, L / 2), u = e / ebb, v = Math.max(u, Math.min(r.v, Math.sqrt((2 * (L - e) + u * u / stop) / (1 / go + 1 / stop)))), a = v / go, b = (v - u) / stop;
  return { go, stop, ebb, L, e, u, v, a, b, c: Math.max(0, (L - e - v * a / 2 - (v + u) * b / 2) / v) };
};
export function gone(r, t) {
  if (t <= 0) return 0;
  const { go, stop, ebb, L, e, v, a, b, c } = slide(r);
  if (t < a) return 0.5 * go * t * t;
  if (t < a + c) return v * (t - a / 2);
  const q = t - a - c; return q < b ? v * (a / 2 + c) + v * q - 0.5 * stop * q * q : L - e * Math.exp((b - q) / ebb);
}
export const settles = r => { const { a, b, c } = slide(r); return a + b + c; };
export const raftAt = (S, k, time = S.time) => { const r = RAFTS[k], a = S.world.off[k]; return a == null ? r.x0 : r.x0 + Math.sign(r.x1 - r.x0) * gone(r, time - a); };
export const half = (r, y) => { const q = clamp((y - r.y0) / (r.y1 - r.y0), 0, 1) * (r.l.length - 1), a = Math.floor(q), b = Math.min(a + 1, r.l.length - 1); return [lerp(r.l[a], r.l[b], q - a), lerp(r.r[a], r.r[b], q - a)]; };
export const aboard = (S, x = S.x, y = S.y, time = S.time) => RAFTS.findIndex((r, k) => { if (y < r.y0 || y > r.y1) return false; const d = x - raftAt(S, k, time), [l, q] = half(r, y); return d > -l && d < q; });
export const lakeAt = (x, y) => LAKES.findIndex(q => x > q.from && x < q.to && y > at(q.u, x) && y < at(q.d, x));
export const CRACK = 1.8;
export const inWater = S => (lakeAt(S.x, S.y) >= 0 && aboard(S) < 0 && aboard(S, S.x, S.y - CRACK) < 0 && aboard(S, S.x, S.y + CRACK) < 0) || POOLS.some(([x, y, w, h]) => ((S.x - x) / w) ** 2 + ((S.y - y) / h) ** 2 < 1);

const along = (r, A, y) => { const q = clamp((y - r.y0) / G.DR, 0, A.length - 1), a = Math.floor(q); return lerp(A[a], A[Math.min(a + 1, A.length - 1)], q - a); };
export const middle = (r, y) => along(r, r.c, y), width = (r, y) => along(r, r.w, y);
export const ISLES = G.isles || [];
export function flowAt(x, y, calm = 0) {
  let lee = 1; for (const [a, b, w, h] of ISLES) { const e = Math.hypot((x - a) / w, (y - b) / h); if (e < 1) return null; if (calm) lee = Math.min(lee, ss((e - 1) * h / calm)); }
  for (let k = 0; k < RIVERS.length; k++) {
    const r = RIVERS[k];
    if (r.c) {
      if (y < r.y0 || y > r.y1) continue; const c = middle(r, y), w = width(r, y), d = w - Math.abs(x - c); if (d <= 0) continue;
      const m = (middle(r, y + 6) - middle(r, y - 6)) / 12, q = ss(d / MELT.river.edge) * ss((y - r.y0) / 14) * ss((r.y1 - y) / 14) * lee; return { k, x: r.v * m * q, y: q, in: q };
    }
    if (r.to != null && x > r.to) continue;
    const u = at(r.u, x), d = at(r.d, x); if (y <= u || y >= d) continue; const q = ss(Math.min(y - u, d - y) / MELT.river.edge) * lee; return { k, x: r.v * q, y: 0, in: q };
  }
  return null;
}
function swept(S, y1, v) { let m = 0; const n = Math.max(1, Math.ceil((y1 - S.y) / 6)), h = (y1 - S.y) / n; for (let i = 0; i < n; i++) { const f = flowAt(S.x + m, S.y + (i + 0.5) * h); if (f) m += f.x * h / v; } return m; }

export function lay(S, P, L) {
  S.fast = (S.fast || 0) + (P.fast ?? 0);
  S.world = { kind: 'melt', named: { x: 50 }, ev: [], snow: 'firm', grip: 1, top: 1, drive: 0, off: RAFTS.map(() => null), on: -1, wet: 0, wetAt: -9, dryAt: -9, dips: 0, river: -1, flow: 0, led: true, from: null };
  LANDS.fresh(S.world);
  const put = ([x, w, y, k, dx]) => { const g = L.gate(x, y - L.y, w); if (k != null) { g.raft = k; g.at = null; g.dx = dx || 0; g.x = RAFTS[k].x0 + g.dx; } return g; };
  for (const [id, name, list] of G.parts) { L.part(id, name, list[0][2] - 60); list.forEach(put); }
  for (const [x, y, r] of G.rocks || []) S.obs.push({ x, y, r, kind: 'rock', edge: 1, big: true });
  S.obs.sort((a, b) => a.y - b.y);
}
const say = (W, S, ...e) => W.ev.push([S.time, ...e]);
const shove = (S, m) => { const a = m * MELT.river.aim; S.x = clamp(S.x + m, 3, 97); S.tx = clamp(S.tx + a, 3, 97); S.carry = (S.carry || 0) + a; };

export function step(S, dt, ev = [], down) {
  const W = S.world; if (!S.started || S.ended) return; W.clock = S.time;
  RAFTS.forEach((r, k) => {
    if (W.off[k] == null && (r.by != null ? W.off[r.by] != null && S.time - W.off[r.by] >= r.after : S.y >= r.trig)) { W.off[k] = S.time; say(W, S, 'go', k); }
  });
  for (let i = S.next; i < S.gates.length && S.gates[i].y < S.y + 260; i++) { const g = S.gates[i]; if (g.raft != null) g.x = raftAt(S, g.raft) + g.dx; }
  for (const e of ev) if (e.gate) W.from = [S.x, S.y];
  if (W.pit && !(S.down > 0) && W.pit.in) W.pit = null;
  W.grip = 1; W.drive = 0; W.flow = 0;
  if (S.down > 0) { LANDS.fresh(W); if (W.pit && S.y < HOLE.out) out(S, W); W.wet = 0; W.river = -1; W.top = 1; return; }
  const were = W.up > 0; LANDS.weigh(S, W, dt, ev, !!W.wet); if (W.up > 0 && !were && S.speed > 40) say(W, S, 'crest', r1(S.x), r1(S.y)); for (const e of ev) if (e.thump) say(W, S, 'land', r1(S.x), r1(S.y), r1(e.thump));
  const wet = inWater(S);
  if (wet) {
    if (!W.wet) { W.wet = 1; W.wetAt = S.time; W.dips++; S.sling = 0; say(W, S, 'splash', r1(S.x), r1(S.y), r1(S.speed)); ev.push({ wobble: true, water: true }); S.flow = 0; }
    W.drive = 1; W.grip = MELT.water.grip; if (S.speed > MELT.water.slow) S.speed = Math.max(MELT.water.slow, S.speed - MELT.water.brake * dt); else S.speed += 40 * dt;
  } else if (W.wet) { W.wet = 0; W.dryAt = S.time; S.speed = Math.max(S.speed, MELT.water.out); say(W, S, 'out', r1(S.x), r1(S.y)); }
  W.on = aboard(S);
  if (HOLE && !W.pit && Math.hypot((S.x - HOLE.x) / HOLE.rx, (S.y - HOLE.y) / HOLE.ry) < 1) { W.pit = { down: 1.3, up: 0.9 }; W.sunk = [S.time, r1(S.x), r1(S.y)]; say(W, S, 'hole', r1(S.x), r1(S.y)); return; }
  const f = flowAt(S.x, S.y, MELT.river.lee); LANDS.run(S, W, dt, 1 + (f ? MELT.river.run * f.y + MELT.river.rush * (1 - f.y) * f.in : 0));
  if (f) { shove(S, f.x * dt); W.flow = f.x; if (W.river !== f.k) { W.river = f.k; say(W, S, 'river', f.k, r1(S.x), r1(S.y)); } }
  else if (W.river >= 0) { say(W, S, 'bank', W.river, r1(S.x), r1(S.y)); W.river = -1; }
}

export const PIT = [0.4, 1.3];
function out(S, W) {
  const [t0, x0, y0] = W.sunk, q = clamp((S.time - t0 - PIT[0]) / (PIT[1] - PIT[0]), 0, 1), k = q * q * q * (10 - 15 * q + 6 * q * q);
  if (S.collect) for (const b of S.collect.loose) if (!b.sinks && b.at >= t0 - 0.1) Object.assign(b, { sinks: true, x: r1(HOLE.x + (b.x - HOLE.x) * 0.5), y: r1(HOLE.y + (b.y - HOLE.y) * 0.5) });
  if (q < 1) { S.x = x0 + (HOLE.back - x0) * k; S.y = y0 + (HOLE.out - 0.1 - y0) * k; } else { S.x = S.tx = S.rise = HOLE.back; S.y = HOLE.out; }
  if (!W.pit.spat && S.time - t0 > PIT[1] - 0.1) { W.pit.spat = true; say(W, S, 'back', HOLE.back, HOLE.out); }
}

export const carried = LANDS.up, nearer = S => 0.6 * LANDS.up(S), knees = LANDS.knees;

export const meets = (S, g) => { if (g.raft == null) return g.x; const now = raftAt(S, g.raft) + g.dx, then = raftAt(S, g.raft, S.time + Math.max(0, g.y - S.y) / Math.max(40, S.speed)) + g.dx; return S.world.lead == null ? then : lerp(now, then, S.world.lead); };
export const led = () => true;
export const gaps = (S, y0, y1) => LAKES.some(q => y1 > Math.min(...q.u) - 4 && y0 < Math.max(...q.d) + 4);
export const WAIT = 3200;

export const WAY = { ahead: 0.16, lean: 0.6, cut: 0.5, room: 3.4 };
export function path(S) {
  const W = S.world, g = S.gates[S.next]; if (!g) return S.x - (W.flow || 0) / 7;
  const b = S.gates[S.next + 1], v = Math.max(40, S.speed), to = meets(S, g), n = b ? meets(S, b) : to, p = W.from || [50, 0], room = Math.max(0, g.w / 2 - (S.tight ? 2.7 : WAY.room));
  const X = to + clamp((p[0] + n) / 2 - to, -room, room) * (S.tight ? 0.9 : WAY.cut);
  const y = S.y + v * WAY.ahead, u = clamp((y - p[1]) / (g.y - p[1] || 1), 0, 1), on = lerp(p[0], X, u);
  return on + (on - S.x) * WAY.lean - (W.flow || 0) / 7;
}
export function words(S, g) {
  if (g.raft != null) return ['The flags drift with the ice they stand on. Aim for where they’ll be when you get there.', { x: g.x, y: g.y }];
  const f = flowAt(g.x, g.y - 30); if (f) return ['The river carries you with it. Lean against it, or let it take you to the flags.', { x: g.x, y: g.y }];
  return null;
}
export const spot = () => (G.spot != null ? G.spot : null);
export const from = (S, k) => { let i = k; while (i > 1 && S.gates[i - 1] && S.gates[i - 1].raft != null) i--; return i; };
export function afresh(S) { const W = S.world; Object.assign(W, { wet: 0, river: -1, on: -1, wetAt: -9, dryAt: -9, flow: 0, from: null }); LANDS.fresh(W); const gone = (W.clock || 0) - (S.time || 0); W.off = W.off.map(v => (v == null ? null : v - gone)); W.clock = S.time; }
