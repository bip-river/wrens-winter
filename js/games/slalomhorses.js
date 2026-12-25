import { LAYOUT as G, LEAP, MEET, WALLS, driftAt } from './slalomwideopen.js';
import { FLAT, HorseBody, OFF } from './slalomhorsebody.js';
import { COATS } from './slalomhorseshow.js';
import { Solids, gapTo, goes, passes } from './slalomsolid.js';

const { sin, cos, abs, min, max, sign, hypot, atan2, sqrt, PI } = Math, TAU = PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, mod = (a, n = 1) => ((a % n) + n) % n;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, spin = a => mod(a + PI, TAU) - PI;
const hash = n => { const s = sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

export const RUNS_AS = { size: 1.1, clear: [11, 18, 4], apart: [10, 17], side: 17, lead: 36, turn: [1.9, 88], up: 52, down: 62, chase: 36, wide: 37 };
export const WHO = [{ long: 1.04, spring: 0.95, head: 0.02 }, { long: 0.99, spring: 1.12, head: 0.05 }, { long: 0.95, spring: 1.05, head: -0.02 }];
export const meter = i => 5.3 * RUNS_AS.size * COATS[i % COATS.length].big;
const own = a => atan2(sin(a), cos(a) / FLAT), swift = a => hypot(sin(a), cos(a) / FLAT);

const GATES = [...G.in, ...G.meet, ...G.sweep, ...G.home].sort((p, q) => p[2] - q[2]);
const HAY = [4.9, 5.3], WIDE = { t0: 2.6, t1: 2.8, t2: 2.4, t3: 2.6, t4: 2.4, t5: 5.4, t6: 6.4, t7: 3.6, t8: 4.4, t9: 6.3, t10: 6.3 };
const THERE = [
  ...GATES.flatMap(([x, w, y]) => [-1, 1].map(s => [x + s * w / 2, y, 0.8])),
  ...G.trees.filter(t => WIDE[t[2]]).map(([x, y, name, k]) => [x, y, WIDE[name] * k]),
  ...G.house.map(([x, y]) => [x - 5, y - 1, x + 5, y - 1, 16]),
  ...G.hay.map(([x, y], i) => Object.assign([x, y, HAY[i]], { low: true })),
  ...G.bush.map(([x, y, k]) => [x, y, 1.9 * k]),
  [10, G.fin, 0.9], [90, G.fin, 0.9],
  ...G.leaf.map(l => [...l, 0.5]),
  [G.fence.x + 0.4, G.fence.y0 - 4, G.fence.x + 0.4, G.fence.y1 + 28, 0.9], [98.2, 712, 98.2, 1142, 1.4], [95.3, 1260, 95.3, 1502, 1.6],
];
const FOOT = WALLS.map((w, i) => w.y - [0, 1, 4][i]), STONES = WALLS.flatMap((w, i) => [[-20, FOOT[i], w.gap[0] - 0.6, FOOT[i], 1.2], [w.gap[1] + 0.6, FOOT[i], 120, FOOT[i], 1.2]]);
export const SOLID = [...THERE, ...STONES];
const ALL = new Solids(SOLID), OVER = new Solids(THERE);
const spanOf = w => [w === WALLS[2] ? 33 : w.a + 7, w.b - 9];

const wayAt = y => { const P = G.safe; let i = 1; while (i < P.length - 1 && P[i][1] < y) i++; const a = P[i - 1], b = P[i], q = clamp((y - a[1]) / (b[1] - a[1] || 1), 0, 1); return lerp(a[0], b[0], ss(q)); };
const lineX = (c, y) => { const e = max(0, y - c.y) / max(20, c.v), x = c.x + ((c.tx ?? c.x) - c.x) * (1 - Math.exp(-e / 0.35)), f = (c.true ?? 1) * (1 - Math.exp(-e * e / 0.7)); return clamp(lerp(x, wayAt(y), f), 4, 96); };

export function newHorse(i) {
  const [x, y, a] = G.herd[i]; return { i, k: meter(i), x, y, z: 0, up: 0, a, v: 0, turn: 0, want: 0, wall: 0, mode: 'graze', fly: null, look: 0, seen: 0, seed: i * 17.3 + 4, graze: 1, alert: 0, ears: 0, gather: 0, hurry: 1, body: new HorseBody(i * 1.7 + 0.3, WHO[i]), slot: i };
}
export function placed(H, S, c) {
  for (const w of H) { if (!S.world.by[w.i]) { w.mode = 'away'; w.out = -1; w.x = 13; w.y = c.y + [34, 12, 23][w.i]; } else { const [x, y] = goal(w, H, S, c); w.mode = 'with'; w.x = x; w.y = y; } w.a = 0; w.v = S.speed || 40; w.graze = 0; for (let n = 0; n < 12; n++) { const [dx, dy] = goes(partsOf(w), 0, 0, SOLID, 1); w.x += dx; w.y += dy; } w.wall = FOOT.filter(f => f < w.y).length; w.body = new HorseBody(w.i * 1.7 + 0.3, WHO[w.i]); }
}
const ORDERS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
function share(H, S, c) {
  const L = H.filter(w => w.mode === 'with'); let best = null, bad = 1e9;
  for (const O of ORDERS) { let b = 0; for (const w of L) { const s = O[w.i], [x, y] = spot(s, S, c); b += abs(x - w.x) + 0.5 * abs(y - w.y) + ((x - c.x) * (w.x - c.x) < 0 && abs(w.y - c.y) < 26 ? 26 : 0) + (s !== w.slot ? 9 : 0) + (s === 2 ? 0 : -6); } if (b < bad) { bad = b; best = O; } }
  if (best) for (const w of L) w.slot = best[w.i];
}
const wallBy = y => WALLS.find(w => y > w.y - 125 && y < w.y + 40);
function spot(s, S, c) {
  const w = wallBy(c.y), A = RUNS_AS;
  if (w) {
    const [a, b] = spanOf(w), hx = c.x, D = 13.5; if (hx > b + 10 && s === 1) return [(w.gap[0] + w.gap[1]) / 2, c.y + 24];
    const X = [-D, D, -2 * D, 2 * D, 3 * D, -3 * D].map(d => (abs(d) < 15 && hx + d > b && hx + d < b + 4 ? b : hx + d)).filter(x => x >= a && x <= b).slice(0, hx > b + 10 ? 2 : 3).sort((p, q) => p - q), x = s === 0 ? X[0] : s === 1 ? X[X.length - 1] : X.length > 2 ? X[1] : hx > b + 10 ? X[1] ?? b : null;
    const on = 30 * ss((hx - b + 2) / 8); return x == null ? [clamp(hx + (hx > (a + b) / 2 ? -6 : 6), a, b), c.y + 30 + on] : [x, c.y + (abs(x - hx) < 20 ? 3 : -4) + on];
  }
  if (s === 2) { const y = c.y + A.lead; return [clamp(lerp(lineX(c, y), wayAt(y), 0.7), 8, 92), y]; }
  const k = s ? 1 : -1, X = lerp(50, (k > 0 ? max : min)(...[6, 22, 38, 56].map(d => lineX(c, c.y + d))), 0.94), g = GATES.find(q => q[2] > c.y + 10), hx = g && g[2] < c.y + 135 ? lineX(c, g[2]) : null;
  const at = [A.side, A.side + 4, A.side - 3, A.side + 8, A.side - 5].find(d => (hx == null ? X + k * d > 5 && X + k * d < 95 : [-1, 1].every(e => abs(hx + k * d - g[0] - e * g[1] / 2) > 5.2) && hx + k * d > 5 && hx + k * d < 95));
  return at ? [X + k * at, c.y + (s ? 5 : 11)] : [X + k * 8, c.y + (s ? 17 : 20)];
}
function goal(w, H, S, c) {
  if (w.mode === 'with') return spot(w.slot, S, c);
  if (w.mode === 'fence') { const x = [13.5, 10.5, 15][w.i], tight = 1 - ss((c.x - x - 11) / 8); return [x, c.y + lerp([8, -13, 27][w.i], [40, 21, 58][w.i], tight)]; }
  const y = c.y + [34, 12, 23][w.i], x = 50 + (w.out || -1) * RUNS_AS.wide; return [y > WALLS[2].y - 60 && y < G.house[0][1] + 34 ? clamp(x, 37, 67) : x, y];
}
function hits(O, x0, y0, x, y, wide) {
  let b = 0; for (const o of O) { if (o.length < 4 && (abs(o[0] - x) > o[2] + 22 || abs(o[1] - y) > o[2] + 24)) continue; const d = passes(o, x0, y0, x, y) - wide; if (d < 0) b += 90 - 20 * d; else if (d < 2.2) b += (2.2 - d) * 1.6; } return b;
}
const TURNS = [0, 0.25, -0.25, 0.55, -0.55, 1, -1];
function choose(w, H, S, c, to, vw) {
  const O = OVER.near(w.y - 14, w.y + 1.6 * w.v + 30), wide = 0.42 * w.k + 1.2, A = RUNS_AS, most = min(A.turn[0], A.turn[1] / max(w.v, 14)), down = S.down > 0 || S.ended ? 0 : c.v, wall = WALLS[w.wall]; let best = 0, bad = 1e9, pace = 1;
  for (const f of [1, 0.7, 1.2, 0.45]) for (const k of TURNS) {
    let x = w.x, y = w.y, a = w.a, om = w.turn, v = w.v, b = abs(k * most - w.turn) * 1.1 + (f === 1 ? 0 : f < 0.5 ? 4 : 1.6); const h = 0.125;
    for (let i = 1; i <= 8; i++) {
      om += (k * most - om) * 0.6; a = clamp(a + om * h * (i > 5 ? 0.35 : 1), -1.3, 1.3); v += clamp(vw * f - v, -A.down * h, A.up * h); const x0 = x, y0 = y; x += sin(a) * v * h; y += cos(a) * v * h; const soon = 1.2 - i * 0.09;
      b += soon * hits(O, x0, y0, x, y, wide);
      if (x < 7) b += (7 - x) * 3; else if (x > 93) b += (x - 93) * 3;
      if (wall && y0 < FOOT[w.wall] - 8 && y >= FOOT[w.wall] - 8) { const [l, r] = spanOf(wall), [g0, g1] = wall.gap, off = min(max(l - x, x - r), max(g0 + 3 - x, x - g1 + 3)); if (off > 0) b += 40 + off * 4; }
      const hy = c.y + down * h * i, hx = lineX(c, hy), ex = (x - hx) / A.clear[0], ey = (y - hy - A.clear[2]) / A.clear[1], e = ex * ex + ey * ey; if (e < 1) b += (1 - e) * 60 * soon;
      for (const q of H) { if (q === w || q.mode === 'graze') continue; const d = hypot((q.x + sin(q.a) * q.v * h * i - x) / A.apart[0], (q.y + cos(q.a) * q.v * h * i - y) / A.apart[1]); if (d < 1) b += (1 - d) * 13 * soon * (q.i < w.i ? 1.2 : 0.8); }
    }
    b += 0.4 * hits(O, x, y, x + sin(a) * v * 0.6, y + cos(a) * v * 0.6, wide);
    b += abs(x - to[0]) * 0.42 + abs(y - to[1] - down) * 0.16 + abs(a) * 0.5;
    if (b < bad) { bad = b; best = k; pace = f; }
  }
  w.want = best * most; w.pace = pace;
}

const PARTS = [[-0.6, 0.38], [0, 0.38], [0.5, 0.38], [0.95, 0.32], [1.38, 0.28]];
export const partsOf = (w, o = own(w.a)) => PARTS.map(([m, r]) => [w.x + sin(o) * m * w.k, w.y + cos(o) * m * w.k * FLAT, r * w.k, m > 0.7]);
const lies = w => { const P = partsOf(w), p = P[0], q = P[P.length - 1], r = [p[0], p[1], q[0], q[1], 0.38 * w.k]; r.dx = w.dx || 0; r.dy = w.dy || 0; return r; };
function moves(w, H, S, c, dt, sx = 0) {
  const P = partsOf(w), s = sin(w.a), k = cos(w.a), L = H.filter(q => q !== w && q.mode !== 'graze').map(lies), her = [c.x, c.y, 3]; her.dx = H.went[0]; her.dy = H.went[1]; L.push(her);
  const mx = (s * w.v + sx) * dt, my = k * w.v * dt; let [dx, dy] = goes(P, mx, my, L, dt, 24); const ax = dx, ay = dy; [dx, dy] = goes(P, dx, dy, (w.fly || w.leaps ? OVER : ALL).near(w.y - 16, w.y + 16), dt);
  w.x += dx; w.y += dy; w.dx = dx; w.dy = dy; if (w.fly || !(dt > 0)) return;
  const lost = ((mx - dx) * s + (my - dy) * k) / dt; if (lost > 2) w.v = max(w.v - min(lost, 170 * dt), 3); if (hypot(dx - ax, dy - ay) > 0.12 * w.v * dt && hypot(dx, dy) > 0.05) w.a += clamp(spin(atan2(dx, dy) - w.a), -2.6 * dt, 2.6 * dt);
}

function rejoins(w, H, c, up) {
  for (let y = c.y - up; y > c.y - up - 90; y -= 6) for (const x of [wayAt(y), 50, 38, 62]) {
    const q = { x, y, a: 0, k: w.k }; if (FOOT.some(f => y > f - 24 && y < f + 14) || ALL.near(y - 20, y + 20).some(o => partsOf(q).some(([a, b, r]) => gapTo(o, a, b)[0] < r + 2)) || H.some(h => h !== w && hypot(h.x - x, (h.y - y) / FLAT) < 16)) continue;
    Object.assign(w, { x, y, a: 0, turn: 0, want: 0, step: 0, edge: 0, v: max(40, c.v), wall: FOOT.filter(f => f < y).length }); w.body = new HorseBody(w.i * 1.7 + 0.3, WHO[w.i]); return;
  }
}

function seats(H, c) {
  let best = null, bad = 1e9; const far = (w, x, y) => hypot(x - w.x, (y - w.y - 12) / FLAT);
  for (const O of ORDERS) { let b = 0; for (const w of H) b += O[w.i] < 2 ? far(w, ...G.hay[O[w.i]]) : 6 + min(far(w, c.x - 15, G.fin + 24), far(w, c.x + 15, G.fin + 24)); if (b < bad) { bad = b; best = O; } }
  return best;
}
const REST = 14;
function rests(w, H, c) {
  const L = []; const put = (x, y, o, cost) => { const s = sin(o), k = cos(o) * FLAT; L.push({ x, y, o, a: atan2(s, k), fx: x - s * REST, fy: y - k * REST, cost }); };
  if (w.seat < 2) { const [x, y] = G.hay[w.seat], r = HAY[w.seat] + 0.95 * w.k; for (const [o, k] of [[-1.35, 0], [1.35, 0], [-1.0, 0], [1.0, 0], [-1.8, 1], [1.8, 1], [-0.6, 3], [0.6, 3], [2.3, 5], [-2.3, 5]]) put(x - sin(o) * r, y - cos(o) * r * FLAT, o, k); }
  else for (const r of [15, 18]) for (const o of [1.75, -1.75, 1.35, -1.35, 2.3, -2.3, 0.9, -0.9]) put(c.x - sin(o) * r, c.sy - cos(o) * r * FLAT, o, r - 15 + 3 * abs(abs(o) - 1.75));
  const wide = 0.42 * w.k; let best = null, bad = 1e9;
  for (const q of L) {
    const to = atan2(q.fx - w.x, q.fy - w.y); let b = q.cost + 0.1 * hypot(q.x - w.x, q.y - w.y) + 2.2 * (abs(spin(to - w.a)) + abs(spin(q.a - to)));
    const P = partsOf({ x: q.x, y: q.y, k: w.k }, q.o), nx = c.x - q.x, ny = (c.sy - q.y) / FLAT, d = hypot(nx, ny); if (w.seat < 2 && d < 13) b += (13 - d) * 9; for (const [x, y] of P) if (abs(x - c.x) < 8.5 && y > c.sy - 5 && y < c.sy + 14) b += 40; if (passes([c.x, c.sy, 20], q.fx, q.fy, q.x, q.y) < 0) b += 25;
   
    for (const o of ALL.near(q.y - 30, q.y + 30)) { if (P.some(([x, y, r, head]) => !(o.low && head) && gapTo(o, x, y)[0] < r - 0.3)) b += 200; if (passes(o, q.fx, q.fy, q.x, q.y) < wide) b += 120; }
    for (const h of H) { const e = h !== w && h.place ; if (!e) continue; const g = hypot(e.x - q.x, (e.y - q.y) / FLAT); if (g < 15) b += (15 - g) * 9; }
    if (q.x < 9 || q.x > 91) b += 60; if (b < bad) { bad = b; best = q; }
  }
  return best;
}
export function herdStep(H, S, c) {
  const { t, dt } = c, W = S.world; c.tx = S.ended ? c.x : S.tx; H.wide = (H.wide || 0) + (abs(c.x - wayAt(c.y)) - (H.wide || 0)) * min(1, dt * 1.5); c.true = 1 - ss((H.wide - 9) / 12); if (!dt) { for (const w of H) if (!w.body.M[0] && !w.body.now[2]) body(w, S, c, 0); return; }
  const h = H.her || c; H.went = hypot(c.x - h.x, c.y - h.y) < 6 ? [c.x - h.x, c.y - h.y] : [0, 0]; H.her = { x: c.x, y: c.y };
  if (!(t < H.turnAt)) { H.turnAt = t + 0.7; share(H, S, c); }
  for (const w of H) {
    const was = w.mode, i = w.i; w.mode = c.end != null ? (w.mode === 'graze' ? was : 'home') : !W.met ? 'graze' : W.by[i] ? 'with' : S.y < MEET.last && !W.since[i] ? 'fence' : 'away';
    if (w.mode !== was) { if (was === 'graze') { w.off = t + [0, 0.22, 0.1][i]; c.on.start(w); } if (w.mode === 'away') { w.shy = was === 'with' ? t : -9; w.out = was === 'with' ? sign(w.x - c.x) || 1 : w.x < 50 ? -1 : 1; } if (w.mode === 'home') { w.leg = 0; w.pick = 0; w.since = t; if (!H.seats) H.seats = seats(H, c); w.seat = H.seats[i]; } w.at = t; share(H, S, c); }
    if (!w.fly && w.mode !== 'graze' && w.y < c.y - 115 && !(S.down > 0)) rejoins(w, H, c, 78);
    if (w.fly) flight(w, H, S, c, dt); else if (w.mode === 'graze' || t < w.off) waits(w, W, c, dt); else if (w.mode === 'home') home(w, H, S, c, dt); else runs(w, H, S, c, dt);
    body(w, S, c, dt);
  }
}
function waits(w, W, c, dt) {
  const heard = W.heard ? c.t - W.heard - 0.12 * w.i : -1; w.v = 0; w.alert = heard > 0 ? 1 : 0; w.ears = heard > 0 ? 1 : 0.2;
  w.graze = heard > 0 ? 0 : hash(Math.floor(c.t / 3.1 + w.i * 0.37) + w.i * 7) < 0.78 ? 1 : 0; w.seen = heard > 0 ? 1 : 0;
}
function runs(w, H, S, c, dt) {
  const to = goal(w, H, S, c), by = WALLS[w.wall]; if (by && by.y - w.y < 44 && w.x > (by.b - 9 + by.gap[0]) / 2) to[0] = (by.gap[0] + by.gap[1]) / 2;
  const A = RUNS_AS, shy = w.mode === 'away' ? ss(1 - (c.t - w.shy - 0.5) / 0.6) : 0, down = S.down > 0;
  let vw = c.v + clamp((to[1] - w.y) * 1.25, down ? -90 : -26, A.chase); if (w.mode === 'away' && c.t - w.shy < 0.9) vw = min(vw, c.v * 0.8); if (down) {
    vw = clamp((to[1] + 16 - w.y) * 1.3, 0, 46); const r = S.rise ?? wayAt(c.y), n = clamp(w.x, min(c.x, r), max(c.x, r)), dx = w.x - n || w.x - c.x, dy = w.y - c.y, e = hypot((w.x - n) / 18, dy / 26);
    if (e < 1 && dy > -9) { to[0] = clamp(w.x + (dx < 0 ? -12 : 12), 8, 92); to[1] = w.y + 26; vw = max(vw, 34 * (1 - e) + 10); }
  }
  vw = clamp(vw, 0, 94) / max(0.62, cos(w.a)); if (!(c.t < w.look)) { w.look = c.t + 0.07; choose(w, H, S, c, shy ? [w.x + (w.x < c.x ? -22 : 22), to[1]] : to, vw); } vw *= w.pace || 1;
  w.v += clamp(vw - w.v, -A.down * dt, A.up * dt); w.turn += (w.want * ss(w.v / 9) - w.turn) * min(1, dt * 7); w.a = clamp(w.a + w.turn * dt, -1.35, 1.35);
  if (!down) { let e = 9, gx = 0; for (const t of [0, 0.2, 0.4]) { const dx = w.x + sin(w.a) * w.v * t - c.x - (c.vx || 0) * t, dy = w.y + cos(w.a) * w.v * t - c.y - c.v * t, q = hypot(dx / 10.5, dy / 15) + t * 0.5; if (q < e) { e = q; gx = dx; } } const push = clamp((1 - e) * 60, 0, 34) * (abs(w.x - c.x) > 1.5 ? sign(w.x - c.x) : sign(gx) || 1); let off = 0; for (const t of [0.1, 0.24]) for (const o of ALL.near(w.y - 8, w.y + 40)) { if (STONES.includes(o)) continue; const [g, nx] = gapTo(o, w.x + sin(w.a) * w.v * t, w.y + cos(w.a) * w.v * t), m = 0.42 * w.k + 0.8 - g; if (m > 0 && abs(m * nx) > abs(off)) off = m * nx; }
    w.step = lerp(w.step || 0, clamp(push + off * 5, -34, 34), min(1, dt * 9)); if (e < 0.8 && w.y < c.y + 8) w.v -= (0.8 - e) * 90 * dt; }
  else w.step = 0;
  w.edge = lerp(w.edge || 0, clamp((w.aside || 0) * 5, -26, 26), min(1, dt * 7)); moves(w, H, S, c, dt, w.step + w.edge); w.a = clamp(w.a, -1.35, 1.35); w.x = clamp(w.x, 3, 97);
  w.graze = 0; w.alert = down || shy > 0.3 ? 1 : 0; w.ears = shy > 0.3 ? -1 : w.mode === 'with' ? 0.75 : 0.3; w.seen = down ? 1 : w.mode === 'with' ? 0.35 : 0; w.hurry = 1; w.gather = 0; w.shake = shy;
  const q = WALLS[w.wall]; w.leaps = false; if (!q) return; const [l, r] = spanOf(q), off = FOOT[w.wall] - 8.5, d = off - w.y; if (d > 75) return; const here = w.x > l - 3 && w.x < r + 3; w.leaps = here && d < 20;
  w.aside = d > -8 && d < 48 ? w.x < l ? l + 1 - w.x : w.x > r && w.x < q.gap[0] + 2 ? (w.x < (r + q.gap[0]) / 2 ? r - 1 : q.gap[0] + 3) - w.x : 0 : 0;
  if (w.x > (r + q.gap[0]) / 2 + (d > 0 ? 0 : 2)) { if (w.y > q.y) w.wall++; return; }
  const vy = max(8, w.v * cos(w.a)), left = d / vy, B = w.body, fq = (w.v * swift(w.a) / w.k) / B.stride(w.v * swift(w.a) / w.k);
  if (left > 0 && left < 1.1) { const n = max(1, Math.round(fq * left + B.ph - OFF)) + OFF - B.ph; w.hurry = clamp(n / (fq * left), 0.8, 1.25); w.gather = ss((0.42 - left) / 0.2); }
  if (here && d <= 0) { const i = w.wall++; w.fly = { t: c.t, T: LEAP.air[i] * (0.93 + 0.05 * hash(w.i + i * 3)), h0: driftAt(w.x, w.y), arc: LEAP.arc[i] * [0.98, 0.9, 0.86][w.i], big: i === 2, p: 0 }; w.v = max(w.v, 34); w.gather = 0; c.on.off(w); }
}
function flight(w, H, S, c, dt) {
  const f = w.fly; f.p = min(1, f.p + dt / f.T); moves(w, H, S, c, dt); w.turn *= 0.9; w.z = f.h0 * (1 - f.p * f.p) + f.arc * sin(PI * f.p); w.alert = 0; w.ears = 1; w.seen = 0; w.gather = 0;
  if (f.p >= 1) { w.fly = null; w.down = c.t; c.on.land(w); }
}
function home(w, H, S, c, dt) {
  w.gather = 0; w.hurry = 1; w.alert = 0; w.seen = 1; w.ears = 0.8; c.sy = G.fin + 24;
  if (w.leg < 2 && !(c.t < w.pick)) { w.pick = c.t + 0.5; w.place = rests(w, H, c); }
  const q = w.place;
  if (w.leg < 3) {
    const [x, y] = w.leg === 0 ? [lerp(w.x, q.fx, 0.5), max(w.y + 24, q.fy)] : w.leg === 1 ? [q.fx, q.fy] : [q.x, q.y], d = hypot(x - w.x, (y - w.y) / FLAT);
    let vw = w.leg === 0 ? (w.y < G.fin ? 60 : 20) : w.leg === 1 ? clamp(0.9 * d, 9, 20) : min(9, sqrt(2 * 7 * max(0, d - 0.6))) + 0.6;
    const go = clearest(w, H, c, x, y), off = spin(go - w.a); vw *= lerp(1, 0.45, ss((abs(off) - 0.5) / 1.4)); w.v += clamp(vw - w.v, -46 * dt, 30 * dt); const m = min(2.4, 60 / max(w.v, 10)); w.turn += (clamp(off * 3.4, -m, m) - w.turn) * min(1, dt * 8); w.a += w.turn * dt;
    if ((w.leg === 0 ? w.y > G.fin && w.v < 25 : w.leg === 1 ? d < 5 : d < 1.2) || c.t - w.since > 7) { w.leg++; w.since = c.t; }
  } else {
    const off = spin(q.a - w.a); w.v += clamp(-w.v, -20 * dt, 0); w.turn += (clamp(off * 1.6, -0.8, 0.8) - w.turn) * min(1, dt * 5); w.a += w.turn * dt; const s = c.t - w.since;
    w.graze = w.seat < 2 ? (s > 0.7 && hash(Math.floor(s / 3.4) + w.i * 5) < 0.8 ? 1 : 0) : 0; w.reach = w.seat === 2 && s > 0.3 ? 1 : 0; w.ears = 0.6;
  }
  moves(w, H, S, c, dt);
}
function clearest(w, H, c, x, y) {
  const at = atan2(x - w.x, y - w.y), far = min(hypot(x - w.x, y - w.y), 14 + w.v * 0.55), wide = 0.42 * w.k + 0.5, L = ALL.near(w.y - 45, w.y + 45), more = [[c.x, c.sy, w.seat < 2 ? 13 : 6], ...H.filter(q => q !== w).map(lies)]; let best = at, bad = 1e9;
  for (const o of [0, 0.25, -0.25, 0.5, -0.5, 0.8, -0.8, 1.15, -1.15, 1.6, -1.6, 2.2, -2.2]) {
    const a = at + o, X = w.x + sin(a) * far, Y = w.y + cos(a) * far; let b = abs(o) * 4 + abs(spin(a - w.a)) * 1.2; if (X < 6 || X > 94) b += 8;
    for (const s of L) { const g = passes(s, w.x, w.y, X, Y) - wide; if (g < 0) b += 30 - 4 * g; } for (const s of more) { const g = passes(s, w.x, w.y, X, Y) - wide; if (g < 0) b += 14 - 3 * g; }
    if (b < bad) { bad = b; best = a; }
  }
  return best;
}
function body(w, S, c, dt) {
  const k = w.k, B = w.body, ground = driftAt(w.x, w.y); w.floor = ground; w.up = w.fly ? max(0, w.z - ground) : 0; if (!w.fly) w.z = ground;
  const v = w.v * swift(w.a) / k, a = own(w.a), dx = (c.x - w.x) / k, dy = (c.y - w.y) / (k * FLAT), yaw = clamp(spin(atan2(dx, dy) - a), -1.15, 1.15), n = w.seen * (abs(spin(atan2(dx, dy) - a)) < 2.4 ? 1 : 0.5);
  if (w.fly) B.leap(w.fly.p);
  B.step(dt, { x: w.x / k, y: w.y / (k * FLAT), z: w.up / k, a, v, pitch: w.fly ? (w.fly.big ? 0.42 : 0.34) * (1 - 1.9 * w.fly.p) : 0, graze: w.graze, alert: w.alert, reach: w.reach || 0, gather: w.gather, look: n ? [yaw * n, 0] : null, ears: w.ears, jaw: w.graze > 0.5 ? 0.35 + 0.35 * sin(c.t * 7 + w.i * 2) : 0, hurry: w.hurry });
  if (w.shake > 0.5 && !w.shook) { B.toss(); w.shook = 1; } else if (!(w.shake > 0)) w.shook = 0;
  for (const [leg, x, y] of B.steps) c.on.step(w, x * k, y * k * FLAT, leg > 1, v); B.steps.length = 0;
}
