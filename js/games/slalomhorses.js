import { KEEPS, LAYOUT as G, LEAP, LOOKS, MEET, RUNS, VISITS, WALLS, driftAt, farOf, inAt, stageOf } from './slalomwideopen.js';
import { FLAT, HorseBody, OFF, growing } from './slalomhorsebody.js';
import { COATS, coatAt } from './slalomhorseshow.js';
import { Solids, gapTo, goes, passes } from './slalomsolid.js';
import { LIKE, ways } from './slalomhorseways.js';

const { sin, cos, abs, min, max, sign, hypot, atan2, sqrt, PI } = Math, TAU = PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, mod = (a, n = 1) => ((a % n) + n) % n;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, spin = a => mod(a + PI, TAU) - PI;
const hash = n => { const s = sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

export const RUNS_AS = { size: 1.1, clear: [11, 18, 4], apart: [10, 17], side: 17, lead: 36, turn: [1.9, 88], up: 52, down: 62, chase: 36, wide: 37 };
export const WHO = [{ long: 1.04, spring: 0.95, head: 0.02 }, { long: 0.99, spring: 1.12, head: 0.05 }, { long: 0.95, spring: 1.05, head: -0.02 }];
export const meter = i => 5.3 * RUNS_AS.size * COATS[i % COATS.length].big;
const own = a => atan2(sin(a), cos(a) / FLAT), swift = a => hypot(sin(a), cos(a) / FLAT);

const GATES = [...G.in, ...G.meet, ...G.sweep, ...G.home].sort((p, q) => p[2] - q[2]);
export const HAY = [4.9, 5.3], WIDE = { t0: 2.6, t1: 2.8, t2: 2.4, t3: 2.6, t4: 2.4, t5: 5.4, t6: 6.4, t7: 3.6, t8: 4.4, t9: 6.3, t10: 6.3 };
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
export const ALL = new Solids(SOLID), OVER = new Solids(THERE);
const spanOf = w => [w === WALLS[2] ? 33 : w.a + 7, w.b - 9];

const wayAt = y => { const P = G.safe; let i = 1; while (i < P.length - 1 && P[i][1] < y) i++; const a = P[i - 1], b = P[i], q = clamp((y - a[1]) / (b[1] - a[1] || 1), 0, 1); return lerp(a[0], b[0], ss(q)); };
export const lineX = (c, y) => { const e = max(0, y - c.y) / max(20, c.v), x = c.x + ((c.tx ?? c.x) - c.x) * (1 - Math.exp(-e / 0.35)), f = (c.true ?? 1) * (1 - Math.exp(-e * e / 0.7)); return clamp(lerp(x, wayAt(y), f), 4, 96); };

export function newHorse(i, at) {
  const [x, y, a] = at || G.herd[i]; return { i, k: meter(i), wide: meter(i), x, y, z: 0, up: 0, a, v: 0, turn: 0, want: 0, wall: 0, mode: 'graze', fly: null, look: 0, seen: 0, seed: i * 17.3 + 4, graze: 1, alert: 0, ears: 0, gather: 0, hurry: 1, coat: COATS[i], body: new HorseBody(i * 1.7 + 0.3, WHO[i]), slot: i };
}
export const YOUNG = { dam: 1, wide: 0.66, at: [-3.6, -15, 0.75], beside: [9.5, 5], turnOff: 150, skip: 1.7, ages: [0, 0.3, 0.62, 1], high: [2, 1, 0, 0], ahead: 62 };
const newBody = w => (w.foal ? new HorseBody(5.9, { long: 1, spring: lerp(1.35, 1.1, w.old), head: lerp(0.1, 0.04, w.old), tail: lerp(0.25, 0.08, w.old), wide: 1 }, w.built ||= growing(w.old)) : new HorseBody(w.i * 1.7 + 0.3, WHO[w.i]));
export function newFoal(age = 0, H = null) {
  const m = H ? H[YOUNG.dam] : newHorse(YOUNG.dam), w = newHorse(YOUNG.dam), old = YOUNG.ages[age], [x, y, a] = YOUNG.at; Object.assign(w, { i: 3, foal: 1, age, old, wide: w.k * lerp(YOUNG.wide, 0.97, old), x: m.x + x, y: m.y + y, a, coat: coatAt(old), slot: 3, side: -1 });
  if (H && H.ways) { let best = null; for (const [dx, dy, o] of [[-3.6, -15, 0.75], [4, -15, -0.6], [3, 15, -0.7], [-3, 15, 0.7], [11, -7, -0.9], [-11, -7, 0.9], [12, 8, -1], [-12, 8, 1]]) { const q = { x: m.x + dx, y: m.y + dy, wide: w.wide }, P = partsOf(q, own(o)); let g = 9; for (const e of ALL.near(q.y - 20, q.y + 20)) for (const [X, Y, r] of P) g = min(g, gapTo(e, X, Y)[0] - r); for (const h of H) for (const [X, Y, r] of P) for (const [A, B, r2] of partsOf(h)) g = min(g, hypot(X - A, (Y - B) / FLAT) - r - r2); if (q.x < 7 || q.x > 93) g = -9; if (!best || g > best[3] + 1) best = [q.x, q.y, o, min(g, 2)]; } [w.x, w.y, w.a] = best; if (m.does === 'walks') m.does = 'looks'; w.does = m.does; w.lie = m.lie; }
  w.body = newBody(w); return w;
}
export const newHerd = (foal, luck = 0, kind = '', runs = 0) => { const knows = [0, 1, 2].map(i => stageOf(i, runs)), W = ways(luck, kind, knows[2] < KEEPS, L => L.every((p, i) => { const q = { x: p[0], y: p[1], wide: meter(0) }, P = [p[2], 0].flatMap(a => partsOf(q, own(a))); return ALL.near(p[1] - 24, p[1] + 24).every(o => P.every(([x, y, r]) => gapTo(o, x, y)[0] > r + 1.6)) && L.every((b, j) => j === i || partsOf(q, own(p[2])).every(([x, y]) => partsOf({ x: b[0], y: b[1], wide: q.wide }, own(b[2])).every(([X, Y]) => hypot(x - X, (y - Y) / FLAT) > 8.5))); })), H = [0, 1, 2].map(i => newHorse(i, W && W.at[i])); H.ways = W; H.knows = knows; H.runs = runs; if (W) for (const w of H) { w.does = W.doing[w.i]; w.lie = w.does === 'lies' ? 1 : 0; } H.all = foal || foal === 0 ? [...H, H.foal = newFoal(foal === true ? 0 : foal, H)] : H; return H; };
const all = H => H.all || H;
export function placed(H, S, c) {
  for (const w of all(H)) { const off = !w.foal && H.knows[w.i] <= LOOKS; if (off && c.y < AGAIN.at[1][1] - AGAIN.lets) { gone(w); continue; } if (off) Object.assign(w, { again: 2, mode: 'away', out: 1, x: c.y > 1000 && c.y < 1190 ? 58 : 86, y: c.y + AGAIN.ahead[w.i] }); else if (w.foal) { const m = H[YOUNG.dam]; w.mode = 'with'; w.x = clamp(m.x + (m.x < c.x ? -9 : 9), 8, 92); w.y = m.y - 8; } else if (!S.world.by[w.i]) { w.mode = 'away'; w.out = -1; w.x = 13; w.y = c.y + [34, 12, 23][w.i]; } else { const [x, y] = goal(w, H, S, c); w.mode = 'with'; w.x = x; w.y = y; } w.a = 0; w.v = S.speed || 40; w.graze = 0; for (let n = 0; n < 12; n++) { const [dx, dy] = goes(partsOf(w), 0, 0, SOLID, 1); w.x += dx; w.y += dy; } w.wall = FOOT.filter(f => f < w.y).length; w.body = newBody(w); }
}
const ORDERS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
function share(H, S, c) {
  const L = H.filter(w => w.mode === 'with'), W = H.ways; let best = null, bad = 1e9; if (W && !(c.t < W.till)) { W.till = c.t + W.next(); W.now = W.wish(); }
  for (const O of ORDERS) { let b = 0; for (const w of L) { const s = O[w.i], [x, y] = spot(s, S, c); b += abs(x - w.x) + 0.5 * abs(y - w.y) + ((x - c.x) * (w.x - c.x) < 0 && abs(w.y - c.y) < 26 ? 26 : 0) + (s !== w.slot ? 9 : 0) + (s === 2 ? 0 : -6) + (W ? W.now[w.i][s] : 0); } if (b < bad) { bad = b; best = O; } }
  if (best) for (const w of L) w.slot = best[w.i];
}
const wallBy = y => WALLS.find(w => y > w.y - 125 && y < w.y + 40);
const ALONE = [6, 22];
function spot(s, S, c, who) {
  const w = wallBy(c.y), A = RUNS_AS;
  if (w) {
    const [a, b] = spanOf(w), hx = c.x, D = 13.5; if (hx > b + 10 && s === 1) return [(w.gap[0] + w.gap[1]) / 2, c.y + 24];
    const X = [-D, D, -2 * D, 2 * D, 3 * D, -3 * D].map(d => (abs(d) < 15 && hx + d > b && hx + d < b + 4 ? b : hx + d)).filter(x => x >= a && x <= b).slice(0, hx > b + 10 ? 2 : 3).sort((p, q) => p - q), x = s === 0 ? X[0] : s === 1 ? X[X.length - 1] : X.length > 2 ? X[1] : hx > b + 10 ? X[1] ?? b : null;
    const on = 30 * ss((hx - b + 2) / 8); return x == null ? [clamp(hx + (hx > (a + b) / 2 ? -6 : 6), a, b), c.y + 30 + on] : [x, c.y + (abs(x - hx) < 20 ? 3 : -4) + on];
  }
  if (s === 2) { const y = c.y + A.lead; return [clamp(lerp(lineX(c, y), wayAt(y), 0.7), 8, 92), y]; }
  const k = s ? 1 : -1, X = lerp(50, (k > 0 ? max : min)(...(c.lone ? ALONE : [6, 22, 38, 56]).map(d => lineX(c, c.y + d))), 0.94), g = GATES.find(q => q[2] > c.y + 10), hx = g && g[2] < c.y + 135 ? lineX(c, g[2]) : null;
  const at = [A.side, A.side + 4, A.side - 3, A.side + 8, A.side - 5].map((d, i) => (who && i < 2 ? d + who.side : d)).find(d => (hx == null ? X + k * d > 5 && X + k * d < 95 : [-1, 1].every(e => abs(hx + k * d - g[0] - e * g[1] / 2) > 5.2) && hx + k * d > 5 && hx + k * d < 95));
  return at ? [X + k * at, c.y + (s ? 5 : 11)] : [X + k * 8, c.y + (s ? 17 : 20)];
}
function byHer(w, H, c) {
  if (w.age === 3 && w.mode === 'with') {
    const wall = wallBy(w.y + 20); if (w.y < c.y + 24) { const x = c.x + (w.x < c.x ? -21 : 21), y = c.y + 70; return [wall ? clamp(x, ...spanOf(wall)) : clamp(x, 8, 92), y]; }
    const y = c.y + YOUNG.ahead; return [wall ? clamp(w.x, ...spanOf(wall)) : clamp(wayAt(y), 9, 91), y];
  }
  const m = H[YOUNG.dam], q = WALLS[w.wall], [out, back] = YOUNG.beside; if (abs(m.x - c.x) > 8) w.side = sign(m.x - c.x);
  if (tooHigh(w) && q.y - w.y < YOUNG.turnOff) { const x = (q.gap[0] + q.gap[1]) / 2, her = c.x > w.x + 4 && c.x < x + 12 && c.y < q.y + 6; return [x, her ? c.y - 30 : w.x > q.gap[0] ? c.y + 14 : min(max(m.y, c.y + 8), q.y - 14)]; }
  const x = m.x + w.side * out, wall = wallBy(m.y); if (x < 7 || x > 93 || (wall && !tooHigh(w))) return [m.x, m.y - 21]; return [x, m.y - back];
}
const tooHigh = w => w.foal && w.wall < YOUNG.high[w.age];
function goal(w, H, S, c) {
  if (H.loose === w.i && H.bolt) return H.bolt;
  if (w.foal) return byHer(w, H, c);
  if (w.mode === 'with' && H.loose != null && H.out && !wallBy(w.y + 20)) { const o = -H.out, near = !H.some(q => q.i < w.i && q !== w && q.i !== H.loose && q.mode === 'with'); return [clamp(c.x + o * (near ? 15 : 30), 8, 92), c.y + (near ? 24 : 8)]; }
  if (w.mode === 'with') { const p = spot(w.slot, S, c, H.ways && LIKE[w.i]); if (c.t < w.dash && !wallBy(w.y + 20)) { p[1] = max(p[1], c.y + 30) + 30; if (w.slot < 2) p[0] = clamp(lerp(p[0], wayAt(p[1]), 0.25), 8, 92); } else if (c.t < w.lag && !wallBy(c.y)) p[1] -= 30;
    const dx = w.x - c.x, dy = w.y - c.y; if (w.slot < 2 && dy > 3 && dy < 40 && abs(dx) < 28 && ((c.vx || 0) * dx > 0 || (p[0] - c.x) * dx < 0) && !wallBy(w.y + 20)) { p[0] = clamp(w.x + 3 * sign(dx), 8, 92); p[1] = max(p[1], c.y + 40); } return p; }
  if (w.mode === 'fence') { const far = H.ways && w.x > 50, x0 = [13.5, 10.5, 15][w.i], x = far ? 99.5 - x0 : x0, tight = 1 - ss((abs(c.x - x) - 11) / 8); return [x, c.y + lerp([20, 14, 34][w.i], [40, 24, 58][w.i], tight)]; }
  if (w.mode === 'leaves') return [clamp(lerp(w.x, GONE.over[w.out < 0 ? 1 : 0][w.i], ss((w.y - 430) / 90)), 12, 88), c.y + GONE.ahead[w.i]];
  const know = H.knows[w.i], most = lerp(200, farOf(w.i, H.runs) + 8, ss((c.y - 1290) / 60)), y = c.y + min(most, w.again ? AGAIN.ahead[w.i] : know < RUNS && !(c.t - w.shy < 3) ? ALONG.ahead[know === KEEPS || waitsFor(w, H, S) ? 0 : 1] - ALONG.less[w.i] + (know === KEEPS && w.y > WALLS[1].y ? ALONG.more : 0) : [34, 12, 23][w.i]), x = 50 + (w.out || -1) * (know < RUNS ? ALONG.wide : RUNS_AS.wide);
  if ((x - w.x) * (c.x - w.x) > 0 && abs(x - w.x) > 22 && abs(c.x - w.x) < 30 && w.y - c.y > -14 && w.y - c.y < 44) return [clamp(w.x + (w.x < c.x ? -9 : 9), 8, 92), y];
  if ((x - w.x) * (w.out || -1) > 22 && H.some(q => q !== w && q.y > 0 && (q.x - w.x) * (x - w.x) > 0 && abs(q.y - w.y) < 26)) return [w.x, y];
  return [y > WALLS[2].y - 60 && y < G.house[0][1] + 34 ? clamp(x, 37, 67) : x, y];
}
function hits(O, x0, y0, x, y, wide) {
  let b = 0; for (const o of O) { if (o.length < 4 && (abs(o[0] - x) > o[2] + 22 || abs(o[1] - y) > o[2] + 24)) continue; const d = passes(o, x0, y0, x, y) - wide; if (d < 0) b += 90 - 20 * d; else if (d < 2.2) b += (2.2 - d) * 1.6; } return b;
}
const TURNS = [0, 0.25, -0.25, 0.55, -0.55, 1, -1], PACES = [1, 0.7, 1.2, 0.45, 1.6];
function choose(w, H, S, c, to, vw) {
  const O = OVER.near(w.y - 14, w.y + 1.6 * w.v + 30), wide = 0.42 * w.wide + 1.2, low = tooHigh(w), near = w.foal ? [7, 12] : RUNS_AS.apart, A = RUNS_AS, most = min(A.turn[0], A.turn[1] / max(w.v, 14)), down = S.down > 0 || S.ended ? 0 : c.v, wall = WALLS[w.wall]; let best = 0, bad = 1e9, pace = 1;
  for (const f of w.mode === 'with' && w.y > c.y && w.y < c.y + 40 && abs(w.x - c.x) < 45 ? PACES : PACES.slice(0, 4)) for (const k of TURNS) {
    let x = w.x, y = w.y, a = w.a, om = w.turn, v = w.v, b = abs(k * most - w.turn) * 1.1 + (f === 1 ? 0 : f < 0.5 ? 4 : 1.6); const h = 0.125;
    for (let i = 1; i <= 8; i++) {
      om += (k * most - om) * 0.6; a = clamp(a + om * h * (i > 5 ? 0.35 : 1), -1.3, 1.3); v += clamp(vw * f - v, -A.down * h, A.up * h); const x0 = x, y0 = y; x += sin(a) * v * h; y += cos(a) * v * h; const soon = 1.2 - i * 0.09;
      b += soon * hits(O, x0, y0, x, y, wide);
      if (x < 7) b += (7 - x) * 3; else if (x > 93) b += (x - 93) * 3;
      if (wall && y0 < FOOT[w.wall] - 8 && y >= FOOT[w.wall] - 8) { const [l, r] = spanOf(wall), [g0, g1] = wall.gap, off = min(low ? 1e9 : max(l - x, x - r), max(g0 + 3 - x, x - g1 + 3)); if (off > 0) b += 40 + off * 4; }
      const hy = c.y + down * h * i, hx = lineX(c, hy), ex = (x - hx) / A.clear[0], ey = (y - hy - A.clear[2]) / A.clear[1], e = ex * ex + ey * ey; if (e < 1) b += (1 - e) * 60 * soon;
      for (const q of H) { if (q === w || q.mode === 'graze') continue; const d = hypot((q.x + sin(q.a) * q.v * h * i - x) / near[0], (q.y + cos(q.a) * q.v * h * i - y) / near[1]); if (d < 1) b += (1 - d) * 13 * soon * (q.i < w.i ? 1.2 : 0.8); }
    }
    b += 0.4 * hits(O, x, y, x + sin(a) * v * 0.6, y + cos(a) * v * 0.6, wide);
    b += abs(x - to[0]) * 0.42 + abs(y - to[1] - down) * 0.16 + abs(a) * 0.5;
    if (b < bad) { bad = b; best = k; pace = f; }
  }
  w.want = best * most; w.pace = pace;
}

const PARTS = [[-0.6, 0.38], [0, 0.38], [0.5, 0.38], [0.95, 0.32], [1.38, 0.28]];
export const partsOf = (w, o = own(w.a)) => PARTS.map(([m, r]) => [w.x + sin(o) * m * w.wide, w.y + cos(o) * m * w.wide * FLAT, r * w.wide, m > 0.7]);
const lies = w => { const P = partsOf(w), p = P[0], q = P[P.length - 1], r = [p[0], p[1], q[0], q[1], 0.38 * w.wide]; r.dx = w.dx || 0; r.dy = w.dy || 0; return r; };
const deep = (w, a) => { const P = partsOf(w, own(a)); let d = 0; for (const o of ALL.near(w.y - 16, w.y + 16)) for (const [x, y, r, head] of P) if (!(head && o.low)) d = max(d, r - gapTo(o, x, y)[0]); return d; };
function moves(w, H, S, c, dt, sx = 0) {
  if (w.v < 14 && !w.fly && w.had != null && w.had !== w.a) { const d = deep(w, w.a); if (d > 0.25 && d > deep(w, w.had)) w.a = w.had; }
  w.had = w.a;
  const P = partsOf(w), s = sin(w.a), k = cos(w.a), L = all(H).filter(q => q !== w && (q.mode !== 'graze' || w.mode === 'graze') && (w.foal || !q.foal || w.mode === 'home' || q.y > w.y + 2)).map(lies), her = [c.x, c.y, S.down > 0 ? 5.5 : 3]; her.dx = H.went[0]; her.dy = H.went[1]; L.push(her); if (H.dog && (w.mode === 'home' || w.y > c.y - 60)) L.push(...H.dog(dt));
  const mx = w.mode === 'leaves' ? (s * w.v + sx) * dt : clamp(w.x + (s * w.v + sx) * dt, min(3, w.x), max(97, w.x)) - w.x, my = k * w.v * dt; let [dx, dy] = goes(P, mx, my, L, dt, w.foal ? 80 : 24); const ax = dx, ay = dy; [dx, dy] = goes(P, dx, dy, (w.fly || w.leaps ? OVER : ALL).near(w.y - 16, w.y + 16), dt);
  w.x += dx; w.y += dy; w.dx = dx; w.dy = dy; if (w.fly || !(dt > 0)) return;
  const lost = ((mx - dx) * s + (my - dy) * k) / dt; if (lost > 2) w.v = max(w.v - min(lost, 170 * dt), 3); if (hypot(dx - ax, dy - ay) > 0.12 * w.v * dt && hypot(dx, dy) > 0.05) w.a += clamp(spin(atan2(dx, dy) - w.a), -2.6 * dt, 2.6 * dt);
}

function rejoins(w, H, c, up) {
  for (let y = c.y - up; y > c.y - up - 90; y -= 6) for (const x of [wayAt(y), 50, 38, 62]) {
    const q = { x, y, a: 0, wide: w.wide }; if (FOOT.some(f => y > f - 24 && y < f + 14) || ALL.near(y - 20, y + 20).some(o => partsOf(q).some(([a, b, r]) => gapTo(o, a, b)[0] < r + 2)) || all(H).some(h => h !== w && hypot(h.x - x, (h.y - y) / FLAT) < 16)) continue;
    Object.assign(w, { x, y, a: 0, turn: 0, want: 0, step: 0, edge: 0, v: max(40, c.v), wall: FOOT.filter(f => f < y).length }); w.body = newBody(w); return;
  }
}

const aside = (w, S, c) => { const d = abs(w.x - c.x), out = S.down > 0 ? (d < 17 && w.y < c.y + 8 ? 8 : 0) : S.air > 0 && d < 14 && abs(w.y - c.y) < 16 ? 7 : 0; return out * (sign(w.x - c.x) || 1); };

const lets = (w, c) => w.v < 1 && c.t - w.sets < 3 && c.end == null && abs(w.a) > 0.6 && abs(w.a) < 2.5 && sin(w.a) * (c.x - w.x) > 0 && abs(c.x - w.x) < 46 && w.y > c.y - 6 && w.y < c.y + 42;

const HAY_AT = G.hay.map(([x, y], i) => [x, y, HAY[i]]), BELOW = 4;
const seats = H => H.map((w, i) => (H.knows[i] < RUNS ? BELOW : i === YOUNG.dam ? 2 : hypot(HAY_AT[0][0] - w.x, HAY_AT[0][1] - w.y) < hypot(HAY_AT[1][0] - w.x, HAY_AT[1][1] - w.y) ? 0 : 1));
const ROUND = [-0.34, 0.1, 0.42];
const REST = 14;
function rests(w, H, c) {
  const L = []; const put = (x, y, o, cost) => { const s = sin(o), k = cos(o) * FLAT, r = w.foal ? 8 : REST; L.push({ x, y, o, a: atan2(s, k), fx: x - s * r, fy: y - k * r, cost }); };
  if (w.seat < 2) { const [x, y, r0] = HAY_AT[w.seat], r = r0 + 0.95 * w.wide; for (const [o, k] of [[-1.35, 0], [1.35, 0], [-1.0, 0], [1.0, 0], [-1.8, 1], [1.8, 1], [-0.6, 3], [0.6, 3], [2.3, 5], [-2.3, 5]]) put(x - sin(o) * r, y - cos(o) * r * FLAT, o, k); }
  else if (w.seat === BELOW) { const d = farOf(w.i, H.runs), at = (H.ways && H.ways.side < 0 ? -1 : 1) * ROUND[w.i]; for (const e of [0, 0.25, -0.25, 0.5, -0.5, 0.8, -0.8]) for (const k of [0.55, -0.55]) { const x = c.x + sin(at + e) * d * 0.85, y = c.sy + cos(at + e) * d; put(x, y, atan2(c.x - x, (c.sy - y) / FLAT) + k, 5 * abs(e)); } }
  else for (const r of w.foal ? [14, 16, 19] : [15, 18]) for (const o of [1.75, -1.75, 1.35, -1.35, 2.3, -2.3, 0.9, -0.9]) { put(c.x - sin(o) * r, c.sy - cos(o) * r * FLAT, o, r - 15 + 3 * abs(abs(o) - 1.75)); if (!w.foal) Object.assign(L.at(-1), { fx: L.at(-1).x, fy: L.at(-1).y - 4 }); }
  if (w.foal && H[YOUNG.dam].place) { const m = H[YOUNG.dam].place; for (const o of [m.o + PI / 2, m.o - PI / 2]) put(m.x - sin(o) * 9.5, m.y - cos(o) * 9.5 * FLAT, o, 9); }
  const wide = 0.42 * w.wide; let best = null, bad = 1e9;
  for (const q of L) {
    const to = atan2(q.fx - w.x, q.fy - w.y); let b = q.cost + 0.1 * hypot(q.x - w.x, q.y - w.y) + 2.2 * (abs(spin(to - w.a)) + abs(spin(q.a - to)));
    const P = partsOf({ x: q.x, y: q.y, wide: w.wide }, q.o), nx = c.x - q.x, ny = (c.sy - q.y) / FLAT, d = hypot(nx, ny); if (w.seat < 2 && d < 13) b += (13 - d) * 9; for (const [x, y] of P) if (abs(x - c.x) < 8.5 && y > c.sy - 5 && y < c.sy + 14) b += 40; if (passes([c.x, c.sy, w.foal ? 11 : 20], q.fx, q.fy, q.x, q.y) < 0) b += 25; if (w.foal && (passes([c.x, c.sy + 5, 9], w.x, w.y, q.fx, q.fy) < 0 || (q.x - c.x) * (H[YOUNG.dam].x - c.x) < 0)) b += 40;
    if (w.foal && P.some(([x, y]) => y < G.fin + 21 && abs(abs(x - 50) - 17) < 7)) b += 70;
    for (const o of ALL.near(q.y - 30, q.y + 30)) { if (P.some(([x, y, r, head]) => !(o.low && head) && gapTo(o, x, y)[0] < r - 0.3)) b += 200; if (passes(o, q.fx, q.fy, q.x, q.y) < wide) b += 120; }
    for (const h of all(H)) { const e = h !== w && (!h.foal || w.foal) && h.place; if (!e) continue; const g = hypot(e.x - q.x, (e.y - q.y) / FLAT); const n = w.foal || h.foal ? 10 : 15; if (g < n) b += (n - g) * 9; }
    if (q.x < 9 || q.x > 91) b += w.foal ? 400 : 60; if (w.place && hypot(w.place.x - q.x, w.place.y - q.y) < 5) b -= 8;
    if (b < bad) { bad = b; best = q; }
  }
  return best;
}
export function herdStep(H, S, c) {
  const { t, dt } = c, W = S.world; c.tx = S.ended ? c.x : S.tx; H.wide = (H.wide || 0) + (abs(c.x - wayAt(c.y)) - (H.wide || 0)) * min(1, dt * 1.5); c.true = 1 - ss((H.wide - 9) / 12); if (!dt) { for (const w of all(H)) if (!w.body.M[0] && !w.body.now[2]) body(w, S, c, 0); return; }
  c.lone = H.filter(w => w.mode === 'with').length < 2; const h = H.her || c; H.went = hypot(c.x - h.x, c.y - h.y) < 6 ? [c.x - h.x, c.y - h.y] : [0, 0]; H.her = { x: c.x, y: c.y };
  if (!(t < H.turnAt)) { H.turnAt = t + 0.7; share(H, S, c); }
  for (const w of H) {
    const was = w.mode, i = w.i; w.mode = w.gone ? 'gone' : was === 'leaves' ? was : c.end != null ? (was === 'graze' ? was : 'home') : !W.met ? 'graze' : W.by[i] ? (H.loose === i ? 'away' : 'with') : H.knows[i] <= LOOKS && !w.again ? 'leaves' : H.knows[i] === RUNS && S.y < MEET.last && !W.since[i] ? 'fence' : 'away';
    if (w.mode !== was) { if (was === 'graze') { w.sets = t; w.off = H.ways ? max(t + LIKE[i].hears * 0.7 * H.ways.mood[i], w.busy || 0) : t + [0, 0.22, 0.1][i]; if (!(w.off > t + 0.4)) c.on.start(w); } if (w.mode === 'away') { w.shy = was === 'with' ? t : -9; w.out = was === 'with' ? sign(w.x - c.x) || 1 : w.x < 50 ? -1 : 1; if (H.loose === i) w.out = H.out; } if (w.mode === 'leaves') w.out = H.reduce((a, q) => a + q.x, 0) < 150 ? 1 : -1; if (w.mode === 'away' && was === 'graze' && i === 0) w.out = H[2].x < 50 ? 1 : -1; if (w.mode === 'home') { w.leg = 0; w.pick = 0; w.there = 0; w.since = t; H.seats ||= seats(H); w.seat = H.seats[i]; } w.at = t; share(H, S, c); }
    if (w.mode === 'gone') { if (c.y < AGAIN.from || c.end != null) continue; again(w, H, c); }
    if (!w.fly && w.mode !== 'graze' && w.mode !== 'leaves' && w.y < c.y - 115 && !(S.down > 0)) rejoins(w, H, c, 78);
    if (w.fly) flight(w, H, S, c, dt); else if (w.mode === 'graze' || t < w.off || lets(w, c)) waits(w, H, S, c, dt); else if (w.mode === 'leaves') leaves(w, H, S, c, dt); else if ((w.mode === 'away' || w.mode === 'with') && lingers(w, H, S, c, dt)) {  } else if (w.mode === 'home') home(w, H, S, c, dt); else if (H.halt && H.halt.i === i) balks(w, H, S, c, dt); else runs(w, H, S, c, dt);
    body(w, S, c, dt);
  }
  if (H.ways && c.end == null && !(S.down > 0)) for (const q of H.ways.plan) if (!q.did && c.y > q.y) { q.did = 1; if (c.y < q.y + 14) fun(H[q.i], q, H, c); }
  if (H.foal) follows(H.foal, H, S, c, dt);
}
export const GONE = { y: 610, apart: 9, over: [[24, 36, 48], [62, 50, 38]], ahead: [122, 104, 112], edge: 20, lets: [62, -14] };
export const AGAIN = { from: 900, at: [[72, 1082], [79, 1064]], lets: 88, ahead: [108, 0, 92] };
export const ALONG = { ahead: [98, 66], more: 18, less: [-4, 4, 10], wide: 40, stops: [[[848], [915]], null, [[848], [776, 1046]]], waits: [766], lets: [54, 44] };
function stands(w, H, S, c, dt, side, walks = 0, x = c.x, y = c.y) {
  const to = atan2(x - w.x, y - w.y) + 0.5 * side, round = spin(to - w.a); w.about = walks && abs(round) > 1.9 ? w.about || (abs(w.x - c.x) < 8 && w.y > c.y ? sign(x - w.x) || 1 : cos(w.a) * (w.x - c.x) < sin(w.a) * (w.y - c.y) ? -1 : 1) : 0;
  const off = (w.about ? abs(round) * w.about : round) * (1 - ss((w.v - 11) / 14)); w.v += clamp((abs(off) > 0.5 ? 8 : walks) - w.v, -84 * dt, 30 * dt); w.turn += (clamp(off * 3, -2.7, 2.7) - w.turn) * min(1, dt * 7); w.a = spin(w.a + w.turn * dt); moves(w, H, S, c, dt);
  Object.assign(w, { graze: 0, alert: 1, ears: 1, seen: 1, gather: 0, hurry: 1, shake: 0, sway: 0, lie: 0, tip: 0, rear: 0, leaps: false, edge: 0, step: 0, want: 0 });
}
function rounds(w, H, S, c, dt, to) {
  const off = spin(to - w.a); w.v += clamp((abs(off) > 0.9 ? 9 : 18) - w.v, -60 * dt, 40 * dt); w.turn += (clamp(off * 4, -3.4, 3.4) - w.turn) * min(1, dt * 9); w.a = spin(w.a + w.turn * dt); moves(w, H, S, c, dt); Object.assign(w, { alert: 1, seen: 0, ears: 0.3 });
}
const waitsFor = (w, H, S) => H.knows[w.i] === VISITS && !S.world.since[w.i] && inAt(w.i, H.runs) > WALLS[1].y;
function lingers(w, H, S, c, dt) {
  if (w.fly || S.down > 0) return false; const s = w.out || -1, waits = waitsFor(w, H, S);
  if (w.again === 1) { if (w.y - c.y < AGAIN.lets) { w.again = 2; w.at = c.t; c.on.start(w); return turned(); } stands(w, H, S, c, dt, s); if (w.y - c.y > AGAIN.lets + (w.i ? 26 : 46)) Object.assign(w, { graze: 1, alert: 0, ears: 0.2, seen: 0 }); return true; }
  if (w.again || w.mode === 'with' || !(waits || (H.knows[w.i] === KEEPS && !H.dog))) { w.stop = null; return turned(); } const L = waits ? ALONG.waits : ALONG.stops[w.i][s < 0 ? 0 : 1], y = L[w.stops || 0];
  if (w.stop == null) { if (y == null) return turned(); if (c.y > y - 40) { w.stops = (w.stops || 0) + 1; return turned(); } if (w.y < y || w.y - c.y < 74 || (w.x - 50) * s < 30) return turned(); w.stop = c.t; w.stops = (w.stops || 0) + 1; }
  if (waits ? w.y - c.y < 54 || c.t - w.stop > 5 : w.y - c.y < lerp(...ALONG.lets, clamp((58 - farOf(w.i, H.runs)) / 20, 0, 1)) || c.t - w.stop > 5) { w.stop = null; w.at = c.t; c.on.start(w); return turned(); }
  stands(w, H, S, c, dt, s); return true;
  function turned() { if (abs(w.a) <= 1.3) return false; rounds(w, H, S, c, dt, w.mode === 'with' ? 0 : 0.3 * s); return true; }
}
const gone = w => { w.gone = 1; w.mode = 'gone'; w.y = -900; w.v = 0; w.fly = null; };
function leaves(w, H, S, c, dt) {
  const s = w.out, over = w.wall > 0; if (over && (w.x < -14 || w.x > 114)) { gone(w); return; }
  if (over && !w.looked && H.knows[w.i] === LOOKS && (w.x - 50) * s > GONE.edge) {
    const q = (farOf(w.i, H.runs) - 58) / 20, lets = lerp(GONE.lets[1], GONE.lets[0], clamp((q - 0.35) / 0.65, 0, 1));
    if (w.y - c.y < lets || S.ended) { w.looked = 1; w.at = c.t; c.on.start(w); } else { stands(w, H, S, c, dt, s); return; }
  }
  if (abs(w.a) > 1.5) { rounds(w, H, S, c, dt, 1.2 * s); return; }
  if (!over) { runs(w, H, S, c, dt); return; }
  const to = clamp(atan2(50 + 72 * s - w.x, GONE.y + GONE.apart * ((H.crossed ||= []).includes(w.i) ? H.crossed.indexOf(w.i) : H.crossed.push(w.i) - 1) - w.y), -1.45, 1.45), off = to - w.a, m = min(2.3, 100 / max(w.v, 20)); w.v += clamp((abs(off) > 0.4 ? 47 : 66) - w.v, -50 * dt, 42 * dt);
  w.turn += (clamp(off * 4, -m, m) - w.turn) * min(1, dt * 7); w.a = clamp(w.a + w.turn * dt, -1.45, 1.45); moves(w, H, S, c, dt); Object.assign(w, { graze: 0, alert: 0, ears: 0.3, seen: 0, gather: 0, hurry: 1, shake: 0, sway: 0, lie: 0, tip: 0, rear: 0, leaps: false });
}
function again(w, H, c) {
  const [x, y] = AGAIN.at[w.i ? 1 : 0]; Object.assign(w, { gone: 0, again: 1, mode: 'away', out: 1, x: x + (H.ways ? 4 * hash(H.ways.luck % 89 + w.i) - 2 : 0), y, a: w.i ? 2.1 : -2.4, v: 0, turn: 0, want: 0, wall: 2, shy: -9, at: c.t, since: c.t }); w.body = newBody(w);
}
function follows(w, H, S, c, dt) {
  const m = H[YOUNG.dam], { t } = c; w.mode = m.mode === 'graze' ? 'graze' : m.mode === 'home' ? 'home' : 'with';
  if (w.mode !== w.was) { if (w.was === 'graze') { w.off = t + 0.35; c.on.start(w); } if (w.mode === 'home') { w.leg = 0; w.pick = 0; w.since = t; w.seat = 3; } w.was = w.mode; }
  if (!w.fly && w.mode !== 'graze' && w.y < c.y - 115 && !(S.down > 0)) rejoins(w, H, c, 78);
  if (w.fly) flight(w, H, S, c, dt); else if (w.mode === 'graze' || t < w.off) { waits(w, H, S, c, dt); w.graze *= hash(Math.floor(t / 2.3)) < 0.3 ? 1 : 0; } else if (w.mode === 'home') home(w, H, S, c, dt); else {
    runs(w, H, S, c, dt);
    const q = WALLS[w.wall], open = !(q && q.y - w.y < 70) && !WALLS.some(f => w.y > f.y - 4 && w.y < f.y + 30); if (!w.fly && open && w.v > 24 && t > (w.skips || 0) && abs(w.turn) < 0.5) { w.skips = t + YOUNG.skip * (1 + 1.6 * hash(Math.floor(t * 9))); w.fly = { t, T: 0.36, h0: driftAt(w.x, w.y), arc: 2.4, p: 0, kick: H.ways && H.ways.r() < 0.45 ? 1 : 0 }; if (w.fly.kick) { w.fly.T = 0.44; w.fly.arc = 1.7; } if (w.age) w.skips += w.age * 1.5; }
  }
  body(w, S, c, dt);
}
function fun(w, q, H, c) {
  if (w.mode !== 'with' || w.fly || H.loose === w.i || abs(w.y - c.y) > 80) return; const { t } = c, wall = WALLS[w.wall]; if (q.k === 'toss') return w.body.toss();
  if ((wall && wall.y - w.y < 66) || WALLS.some(f => w.y > f.y - 4 && w.y < f.y + 24)) return; if (q.k === 'dash') w.dash = t + 1.5 + 0.9 * H.ways.r(); else if (q.k === 'lag') w.lag = t + 1.3; else if (abs(w.x - 50) < 34) { w.heels = q.n; w.again = t; }
}
const RISE = [1, 0.93, 0.78, 0.56, 0.32, 0.13, 0], UP = 1.25;
function waits(w, H, S, c, dt) {
  const W = S.world, Y = H.ways, { t } = c, own = Y && LIKE[w.i], does = w.does || 'eats'; if (W.heard && w.woke == null) w.woke = t;
  const heard = !W.heard ? -1 : Y ? t - w.woke - (own ? own.hears * Y.mood[w.i] : 0.4) : t - W.heard - 0.12 * w.i, up = heard > 0, now = hash(Math.floor(t / 3.1 + w.i * 0.37) + w.i * 7 + (Y ? Y.luck % 97 : 0)); w.v = 0; w.rear = 0; w.sway = 0;
  w.alert = up ? 1 : does === 'looks' && now < 0.7 ? 0.7 : 0; w.ears = up ? 1 : does === 'dozes' || w.lie ? -0.25 : 0.2; w.seen = up ? 1 : 0; w.graze = up ? 0 : w.lie ? (now < 0.6 ? 0.34 : 0.05) : does === 'dozes' ? 0.3 : does === 'looks' ? 0 : now < 0.78 ? 1 : 0;
  if (does === 'walks' && !up && c.y > w.y - 300 && (w.walked || 0) < 15 && (w.x < 18 || w.x > 82)) { w.graze = 0; w.v = 5; w.turn = lerp(w.turn, 0.12 * sin(t * 0.7 + w.i), min(1, dt * 2)); w.a = clamp(w.a + w.turn * dt, -1.3, 1.3); const x = w.x, y = w.y; moves(w, H, S, c, dt); w.walked = (w.walked || 0) + hypot(w.x - x, w.y - y); if (hypot(w.x - x, w.y - y) < 2 * dt) w.walked = 99; w.x = clamp(w.x, 8, 92); }
  if (w.lie && heard > 0.15) {
    const k = (heard - 0.15) / UP, i = min(5, Math.floor(k * 6)), e = k * 6 - i; w.lie = k >= 1 ? 0 : lerp(RISE[i], RISE[i + 1], e); w.tip = k >= 1 ? 0 : 0.34 * sin(PI * clamp(k * 1.05, 0, 1)) ** 1.4; w.busy = t + (1 - k) * UP + 0.35; w.wobble = k >= 0.98 ? t : w.wobble; if (k >= 0.98) { w.lie = 0; w.tip = 0; w.up0 = t; if (c.on.shakes) c.on.shakes(w); }
  }
  if (Y && Y.rears === w.i && !w.lie && heard > 0.3 && heard < 1.4) { const k = (heard - 0.3) / 1.1; w.rear = ss(k / 0.4) * (1 - ss((k - 0.62) / 0.38)); w.busy = t + 0.05; w.a = clamp(w.a, -1.3, 1.3); if (!w.reared) { w.reared = 1; if (c.on.rears) c.on.rears(w); } }
}
function runs(w, H, S, c, dt) {
  const to = goal(w, H, S, c), by = WALLS[w.wall]; if (by && by.y - w.y < 44 && w.x > (by.b - 9 + by.gap[0]) / 2) to[0] = (by.gap[0] + by.gap[1]) / 2;
  if (S.down > 0 || w.y > (w.last ?? -9) + 6 || w.y < w.last - 20) { w.last = w.y; w.held = c.t; } if (c.t - w.held > 0.8) { w.free = c.t + 1.1; w.held = c.t; } if (c.t < w.free) { to[0] = w.x < 50 ? 26 : 74; to[1] = max(to[1], w.y + 24); }
  const A = RUNS_AS, shy = w.mode === 'away' ? ss(1 - (c.t - w.shy - 0.5) / 0.6) : 0, down = S.down > 0;
  let vw = c.v + clamp((to[1] - w.y) * 1.25, down ? -90 : -26, H.loose === w.i || w.age === 3 ? 50 : A.chase); if (w.mode === 'away' && c.t - w.shy < 0.9 && H.loose !== w.i) vw = min(vw, c.v * 0.8); if (down) {
    vw = clamp((to[1] + 16 - w.y) * 1.3, 0, 46); const r = S.rise ?? wayAt(c.y), n = clamp(w.x, min(c.x, r), max(c.x, r)), dx = w.x - n || w.x - c.x, dy = w.y - c.y, e = hypot((w.x - n) / 18, dy / 26);
    if (e < 1 && dy > -9) { to[0] = clamp(w.x + (dx < 0 ? -12 : 12), 8, 92); to[1] = w.y + 26; vw = max(vw, 34 * (1 - e) + 10); }
  }
  if (w.mode === 'leaves') vw = c.v + clamp((to[1] - w.y) * 0.9, 4, 46);
  if (H.ways && c.t - w.at < 1.4 && w.mode !== 'away') vw *= lerp(1, 0.28, ss((abs(w.a) - 0.25) / 0.6));
  vw = clamp(vw, 0, 94) / max(0.62, cos(w.a)); if (!(c.t < w.look)) { w.look = c.t + 0.07; choose(w, H, S, c, shy && H.loose !== w.i ? [w.x + (w.x < c.x ? -22 : 22), to[1]] : to, vw); } vw *= w.pace || 1;
  w.v += clamp(vw - w.v, -A.down * dt, A.up * dt); w.turn += (w.want * ss(w.v / 9) - w.turn) * min(1, dt * 7); w.a = clamp(w.a + w.turn * dt, -1.35, 1.35);
  if (!down) { let e = 9, gx = 0; for (const t of [0, 0.2, 0.4, 0.6]) { const dx = w.x + sin(w.a) * w.v * t - c.x - (c.vx || 0) * t, dy = w.y + cos(w.a) * w.v * t - c.y - c.v * t, q = hypot(dx / 10.5, dy / 15) + t * 0.5; if (q < e) { e = q; gx = dx; } } const push = clamp((1 - e) * 60, 0, 34) * (abs(w.x - c.x) > 1.5 ? sign(w.x - c.x) : sign(gx) || 1); let off = 0; for (const t of [0.1, 0.24]) for (const o of ALL.near(w.y - 8, w.y + 40)) { if (STONES.includes(o)) continue; const [g, nx] = gapTo(o, w.x + sin(w.a) * w.v * t, w.y + cos(w.a) * w.v * t), m = 0.42 * w.wide + 0.8 - g; if (m > 0 && abs(m * nx) > abs(off)) off = m * nx; }
    w.step = lerp(w.step || 0, clamp(push + off * 5, -34, 34), min(1, dt * 9)); if (e < 1.3 && w.y > c.y + 3 && !w.fly && abs(w.a) < 0.9) w.v = min(94, w.v + (1.3 - e) * 190 * dt); else if (e < 0.8 && w.y < c.y + 8) w.v -= (0.8 - e) * 90 * dt; }
  else w.step = 0;
  if (c.t - w.held > 0.25 && w.v < 20) { let gx = 0; for (const o of ALL.near(w.y - 12, w.y + 16)) for (const [x, y, r] of partsOf(w)) { const [g, nx] = gapTo(o, x, y); if (g < r + 0.8 && abs(nx) > abs(gx)) gx = nx; } if (abs(gx) > 0.2) w.step = lerp(w.step, 15 * sign(gx), min(1, dt * 9)); }
  w.edge = lerp(w.edge || 0, clamp((w.aside || 0) * 5, -26, 26), min(1, dt * 7)); moves(w, H, S, c, dt, w.step + w.edge); w.a = clamp(w.a, -1.35, 1.35);
  w.graze = 0; w.lie = w.tip = w.rear = 0; w.alert = down || shy > 0.3 ? 1 : 0; w.ears = shy > 0.3 ? -1 : w.mode === 'with' ? 0.75 : 0.3; w.seen = down ? 1 : w.mode === 'with' ? (H.ways && w.i < 3 ? (c.t < w.dash && w.y > c.y + 40 ? 0.9 : LIKE[w.i].eye) : 0.35) : w.mode === 'away' && !shy && hash(Math.floor(c.t / 1.3) + w.i * 9) < 0.55 ? 0.75 : 0; w.hurry = 1; w.gather = 0; w.shake = shy; w.sway = 0;
  if (w.wobble && c.t - w.wobble < 1.6) { const e = c.t - w.wobble; vw *= lerp(0.5, 1, ss((e - 0.35) / 0.8)); w.sway = 0.3 * Math.exp(-3 * e) * sin(e * 15); w.shake = e > 0.55 ? 1 : 0; }
  if (w.heels > 0 && !w.fly && c.t >= w.again && w.v > 20 && !(w.y > c.y - 8 && w.y < c.y + 60 && abs(lineX(c, w.y + 24) - w.x) < 10) && !(WALLS[w.wall] && WALLS[w.wall].y - w.y < 46)) { w.heels--; w.again = c.t + 0.62; w.fly = { t: c.t, T: 0.46, h0: driftAt(w.x, w.y), arc: 1.7, p: 0, kick: 1 }; c.on.off(w); return; }
  const q = WALLS[w.wall]; w.leaps = false; w.aside = 0; if (!q) return; const [l, r] = spanOf(q), off = FOOT[w.wall] - 8.5, d = off - w.y; if (d > 75) return; const low = tooHigh(w), here = !low && w.x > l - 3 && w.x < r + 3; w.leaps = here && d < 20; if (H.ways && here && d < 34) { const x = w.x + sin(w.a) * 48, m = x < 14 ? min(0.3, (14 - x) * 0.04) : x > 86 ? -min(0.3, (x - 86) * 0.04) : 0; w.a += (clamp(w.a, m > 0 ? -0.02 : -0.3, m < 0 ? 0.02 : 0.3) - w.a) * min(1, dt * 8); }
  w.aside = low ? (d < 40 && w.x < q.gap[0] + 2 ? q.gap[0] + 3 - w.x : 0) : d > -8 && d < 48 ? w.x < l ? l + 1 - w.x : w.x > r && w.x < q.gap[0] + 2 ? (w.x < (r + q.gap[0]) / 2 ? r - 1 : q.gap[0] + 3) - w.x : 0 : 0;
  if (low || w.x > (r + q.gap[0]) / 2 + (d > 0 ? 0 : 2)) { if (w.y > q.y) w.wall++; return; }
  const vy = max(8, w.v * cos(w.a)), left = d / vy, B = w.body, fq = (w.v * swift(w.a) / w.k) / B.stride(w.v * swift(w.a) / w.k);
  if (left > 0 && left < 1.1) { const n = max(1, Math.round(fq * left + B.ph - OFF)) + OFF - B.ph; w.hurry = clamp(n / (fq * left), 0.8, 1.25); w.gather = ss((0.42 - left) / 0.2); }
  if (here && d <= 0) { const i = w.wall++; w.fly = { t: c.t, T: LEAP.air[i] * (0.93 + 0.05 * hash(w.i + i * 3)), h0: driftAt(w.x, w.y), arc: LEAP.arc[i] * [0.98, 0.9, 0.86, 0.8][w.i] * (H.ways && w.i < 3 ? LIKE[w.i].arc : 1), big: i === 2, p: 0 }; w.v = max(w.v, 34); w.gather = 0; c.on.off(w); }
}
function balks(w, H, S, c, dt) {
  const e = c.t - H.halt.t, D = H.halt.by, k = clamp((26 - w.v) / 20, 0, 1); w.v += clamp(-w.v, -118 * dt, 0); w.turn += (clamp(spin(atan2(D.x - w.x, D.y - w.y) - w.a) * 3, -1.4, 1.4) - w.turn) * min(1, dt * 6); w.a = clamp(w.a + w.turn * dt * (1 - 0.7 * k), -1.35, 1.35); moves(w, H, S, c, dt);
  if (k > 0.2 && !w.balked) { w.balked = c.t; if (c.on.rears) c.on.rears(w); } const r = w.balked ? (c.t - w.balked) / 0.95 : 0; w.rear = 0.95 * ss(r / 0.4) * (1 - ss((r - 0.62) / 0.38)); w.gather = 0; w.hurry = 1; w.alert = 1; w.ears = e < 0.3 ? 0.2 : -0.6; w.seen = 0; w.shake = 0; w.graze = 0; w.sway = 0;
}
function flight(w, H, S, c, dt) {
  const f = w.fly; f.p = min(1, f.p + dt / f.T); if (H.ways && (w.x < 12 ? w.a < 0 : w.x > 88 && w.a > 0)) w.a -= w.a * min(1, dt * 7); moves(w, H, S, c, dt, aside(w, S, c)); w.turn *= 0.9; w.z = f.h0 * (1 - f.p * f.p) + f.arc * sin(PI * f.p); w.alert = 0; w.ears = 1; w.seen = 0; w.gather = 0;
  if (f.p >= 1) { w.fly = null; w.down = c.t; if (w.foal && f.big && !w.age) w.wobble = c.t; c.on.land(w, f); }
}
const flank = (w, m, c) => [1, -1].map(k => { const o = own(m.a), x = m.x + 9.5 * k * cos(o), y = m.y - 9.5 * k * sin(o) * FLAT; return [x, y, hypot(x - w.x, y - w.y) + (hypot(x - c.x, (y - c.y) / FLAT) < 13 ? 40 : 0) + (ALL.near(y - 14, y + 14).some(q => gapTo(q, x, y)[0] < 3) ? 40 : 0)]; }).sort((p, q) => p[2] - q[2])[0];
function home(w, H, S, c, dt) {
  w.gather = 0; w.hurry = 1; w.alert = 0; w.seen = 1; w.ears = 0.8; c.sy = G.fin + 24;
  if (w.leg < 2 && !(c.t < w.pick)) { w.pick = c.t + 0.5; w.place = rests(w, H, c); }
  const by = w.seat === 2 || w.foal, stops = by || w.seat === BELOW;
  if (stops && w.leg) {
    const [x, y] = w.foal ? flank(w, H[YOUNG.dam], c) : [c.x + w.by * 15, c.sy], d = by && !w.there ? hypot(x - w.x, (y - w.y) / FLAT) : 0; if ((d < (w.foal ? 3 : 5) && w.v < 25) || c.t - w.since > 4) w.there = 1;
    if (w.there) stands(w, H, S, c, dt, by ? 0 : w.x < c.x ? -1 : 1); else stands(w, H, S, c, dt, 0, w.foal ? 13 : 8, x, y);
    w.alert = by ? 0.3 : 0.9; w.reach = by && !w.foal && w.there && w.v < 1 ? 1 : 0; Object.assign(w.place, { x: w.x, y: w.y, o: own(w.a) }); return;
  }
  const q = w.place;
  if (w.leg < 3) {
    const [x, y] = w.leg === 0 ? [lerp(w.x, q.fx, 0.5), max(w.y + 24, q.fy)] : w.leg === 1 ? [q.fx, q.fy] : [q.x, q.y], d = hypot(x - w.x, (y - w.y) / FLAT);
    let vw = w.leg === 0 ? (w.y < G.fin ? 60 : w.seat === BELOW ? clamp(0.7 * (q.fy - w.y), 20, 44) : 20) : w.leg === 1 ? clamp(0.9 * d, 9, 20) : min(9, sqrt(2 * 7 * max(0, d - 0.6))) + 0.6;
    const go = clearest(w, H, c, x, y), off = spin(go - w.a); vw *= lerp(1, 0.45, ss((abs(off) - 0.5) / 1.4)); w.v += clamp(vw - w.v, -46 * dt, 30 * dt); const m = min(2.4, 60 / max(w.v, 10)); w.turn += (clamp(off * 3.4, -m, m) - w.turn) * min(1, dt * 8); w.a += w.turn * dt;
    if ((w.leg === 0 ? w.y > G.fin && (stops && !w.foal ? q.y - w.y < 2 + w.v * w.v / 168 : w.v < 25) : w.leg === 1 ? d < 5 : d < 1.2) || c.t - w.since > 7) { w.by = sign((w.seat === 2 ? w.x : q.x) - c.x) || 1; w.leg++; w.since = c.t; }
  } else {
    const off = spin(q.a - w.a); w.v += clamp(-w.v, -20 * dt, 0); w.turn += (clamp(off * 1.6, -0.8, 0.8) - w.turn) * min(1, dt * 5); w.a += w.turn * dt; const s = c.t - w.since;
    w.graze = s > 0.7 && hash(Math.floor(s / 3.4) + w.i * 5) < 0.8 ? 1 : 0; w.ears = 0.6; w.alert = 0;
  }
  moves(w, H, S, c, dt);
}
function clearest(w, H, c, x, y) {
  const at = atan2(x - w.x, y - w.y), far = min(hypot(x - w.x, y - w.y), 14 + w.v * 0.55), wide = 0.42 * w.wide + 0.5, L = ALL.near(w.y - 45, w.y + 45), more = [w.foal ? [c.x, c.sy + 4, 9] : [c.x, c.sy, w.seat < 2 ? 13 : 6], ...all(H).filter(q => q !== w).map(lies)]; let best = at, bad = 1e9;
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
  B.step(dt, { x: w.x / k, y: w.y / (k * FLAT), z: w.up / k, a, v, lie: w.lie || 0, tip: w.tip || 0, rear: w.rear || 0, kick: w.fly ? w.fly.kick : 0, pitch: w.fly && w.fly.kick ? -0.4 * sin(PI * min(1, w.fly.p * 1.08)) : w.fly ? (w.fly.big ? 0.42 : w.fly.arc < 3 ? 0.24 : 0.34) * (1 - 1.9 * w.fly.p) : 0, graze: w.graze, alert: w.alert, reach: w.reach || 0, gather: w.gather, look: n ? [yaw * n, 0] : null, ears: w.ears, sway: w.sway, jaw: w.graze > 0.5 ? 0.35 + 0.35 * sin(c.t * 7 + w.i * 2) : 0, hurry: w.hurry });
  if (w.wobble === c.t) B.s.dip.v = -3.4;
  if (w.shake > 0.5 && !w.shook) { B.toss(); w.shook = 1; } else if (!(w.shake > 0)) w.shook = 0;
  for (const [leg, x, y] of B.steps) c.on.step(w, x * k, y * k * FLAT, leg > 1, v); B.steps.length = 0;
}
