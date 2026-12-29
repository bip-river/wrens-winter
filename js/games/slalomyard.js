import { PICS, GATES, LAY as G } from './slalomyardlay.js';
import { M_PER_UNIT, distText } from './slalommeasure.js';
import { askTap, tapClock, tapSettled } from './slalomtap.js';
import { SIDES, folk, haulerAt, near, roomAt, solid } from './slalomyardhit.js';
import { landAt } from './slalomyardhills.js';
import { makeLand } from './slalomweight.js';
export { G as LAYOUT, PICS, GATES };
const SEEN = [0, 592, 1037, 1286, 1502, 1720, 1933, 2088];
Object.assign(PICS, { from: Object.fromEntries(PICS.spr.flatMap(([k]) => { const y = /^solid/.test(k) ? SEEN[k.slice(5)] : /^ramp/.test(k) ? G.flume.y1 - 140 : 0; return y ? [[k, y]] : []; })) });

const { abs, min, max, sign, exp } = Math;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100;

const R = G.ruts, F = G.flume, H = F.half, MILL = G.mill, HEAP = G.heap, LIP = F.y1;
export const LEAN = { half: 4.4, across: 26, full: 0.92, long: 0.5, least: 0.22, kick: [1, 14], run: [0, 0.42], grip: 1.5, wall: 7, hold: 66, draw: 20, quick: 100, well: 0.55, row: 2, more: 0.06, most: 7, top: [98, 114], fling: 0.35, fade: 0.85 };
export const RUN = { up: 1.7, down: 1.1, slow: 3.6, top: [0.58, 0.3], road: 1.03 };
export const FLUME = { throw: 0.25, even: 0.009, ice: 5, deep: 9, over: 0.62, scrape: 2.2, fast: [70, 86], slow: 54, gain: 26, lose: 22 };
export const SPILL = { air: 0.95, keep: 0.7, deep: 0.5, slow: 0.8, clear: [9, 11, 13, 15, 18, 21] };
export const LEAP = { tap: { early: 1.3, late: 0.18 }, far: [152, 172, 10.25], drop: 131, pace: [88, 100], kick: 9, pull: [30, 66], steer: 3, sail: [0.75, 1.5] };
export const farOf = n => (n ? LEAP.far[1] + LEAP.far[2] * (n - 1) : LEAP.far[0]);
export const RAMP = { top: [3, 5.4, 6.2, 7, 9.6, 10.4, 11.2, 13.8, 14.6, 15.4], back: 2.2, long: 40, half: 7.5, in: 36 };
export const DEEP = { bed: 14.5, ridge: 0.96, slow: 0.92, sink: 0.8, low: 1.15 };
export const HILLS = { fall: 150, back: 1.3, run: 0.5, push: 40, pull: 18, most: [-0.2, 0.3], level: 0, hop: 9, light: 0.45, heavy: 1.4, thump: 16, cross: SIDES, drop: 34, quick: 0.24 };
const LAND = makeLand({ high: landAt, ...HILLS });
export const LOGS = G.gates.filter(g => g.log).length;

export const rutX = (i, y) => { const q = R[i], u = (y - q.y0) / q.st, k = clamp(Math.floor(u), 0, q.X.length - 2); return q.X[k] + (q.X[k + 1] - q.X[k]) * (u - k); };
export const rutA = (i, y) => (rutX(i, y + 1.5) - rutX(i, y - 1.5)) / 3;
const there = (i, y) => y >= R[i].y0 && y < R[i].y1;
const along = (a, y) => { const u = (y - F.y0) / F.st, k = clamp(Math.floor(u), 0, a.length - 2), t = clamp(u - k, 0, 1); return a[k] + (a[k + 1] - a[k]) * t; };
export const midAt = y => along(F.M, y), bendAt = y => { if (y <= F.y0 || y >= LIP) return 0; const k = along(F.K, y); return FLUME.even * Math.tanh(k / FLUME.even); }, iceAt = y => midAt(y) + H * along(F.I, y);
export const bareAt = y => (F.bare || []).some(q => y > q[0] && y < q[1]);
export const highAt = y => (y <= F.y0 || y > LIP ? 0 : F.high * ss((y - F.y0) / F.rise));
export const tiltAt = y => (y > F.y0 && y < LIP + 1 ? G.tilt * along(F.I, y) / 0.58 : 0);
export const boardAt = (x, y) => { const u = clamp((x - midAt(y)) / H, -1, 1); return FLUME.deep * abs(u) ** 2.2 + tiltAt(y) * u; };
export const rampAt = (x, y, n) => { const t = (min(y, LIP) - LIP + RAMP.long) / RAMP.long; return y > LIP + 0.5 || t < -0.3 || abs(x - midAt(LIP)) > RAMP.half + 1 ? 0 : t < 0 ? RAMP.back * ss(1 + t / 0.3) : lerp(RAMP.back, RAMP.top[n], t); };
export const heapAt = (x, y) => (y < HEAP.y0 - 14 || y > HEAP.y1 + 14 ? 0 : 16.5 * exp(-((((x - HEAP.x) / HEAP.half) ** 2 + ((y - (HEAP.y0 + HEAP.y1) / 2 + 2) / 31) ** 2) / 0.56 ** 2)));
export const roofAt = (x, y) => (abs(x - MILL.x) < MILL.half && y > MILL.y0 && y < MILL.y1 ? lerp(MILL.ridge, MILL.wall, abs(y - (MILL.y0 + MILL.y1) / 2) / ((MILL.y1 - MILL.y0) / 2)) : 0);
export const LEANS = G.leans, leanAt = y => LEANS.find(q => y >= q.y0 && y < q.y1);

export function lay(S, P, L) {
  S.fast = (S.fast || 0) + (P.fast ?? 0); S.sides = SIDES;
  S.world = { kind: 'yard', ev: [], carries: 1, top: 1, up: 0, eye: 0, eyeV: 0, rut: -1, was: -1, bank: 0, row: 0, sent: -9, bends: 0, run: 0, flung: 0, logs: G.gates.map(() => 0), n: 0, g: 0, aside: 0, hops: 0, tap: askTap('logs', LIP, LEAP.tap), leapt: 0, sprung: 0, mode: 'road', x0: 50, over: 0, low: 0, deep: 0, folk: {}, touch: {}, hill: LAND.fresh({}) };
  const put = q => L.gate(q.x, q.y - L.y, q.w);
  L.part('road', 'The ice road'); G.gates.slice(0, 6).forEach(put);
  L.part('cross', 'Where the roads cross', G.gates[5].y + 48); G.gates.slice(6).forEach(put);
  L.part('flume', 'The flume', F.y0);
  L.part('mill', 'Over the mill', LIP - 30); G.home.forEach(put);
}

export const WAY = { ahead: 7, look: 0.1, turn: 34 };
const ALL = [...G.gates, ...G.home];
const TURNS = [[56, 50, 0], ...G.gates.slice(0, 1).map(g => [g.y, g.x, 0]), ...LEANS.flatMap(q => { const g = ALL.find(g => g.r >= 0 && g.y > q.y0 && g.y < q.y1), at = y => [y, rutX(g.r, y), rutA(g.r, y), g.r]; return [...(q.y0 > LIP && !(q.y0 > LEANS.find(q => q.y0 > LIP).y0) ? [[F.y0, midAt(F.y0), 0], [HEAP.y1, 50, 0]] : []), at(q.y0), at(q.y1)]; }), ...[G.home.at(-1)].map(g => [g.y, g.x, 0])];
for (const g of G.gates.slice(1)) {
  if (leanAt(g.y)) continue; const x0 = lineAt(g.y), x = clamp(x0, g.x - g.w / 2 + 3.6, g.x + g.w / 2 - 3.6); if (abs(x - x0) < 0.5) continue;
  const k = TURNS.findIndex(q => q[0] > g.y), a = TURNS[k - 1], b = TURNS[k]; TURNS.splice(k, 0, [g.y, x, ((x - a[1]) / (g.y - a[0]) + (b[1] - x) / (b[0] - g.y)) / 2]);
}
export function lineAt(y) {
  let k = 0; while (k < TURNS.length - 2 && TURNS[k + 1][0] <= y) k++; const [y0, x0, a0, r0] = TURNS[k], [y1, x1, a1, r1] = TURNS[k + 1]; if (y <= y0) return x0; if (y >= y1) return x1;
  if (r0 != null && r0 === r1 && LEANS.some(q => q.y0 === y0)) return rutX(r0, y); const h = y1 - y0, u = (y - y0) / h, a = u * u * u, b = u * u; return (2 * a - 3 * b + 1) * x0 + (a - 2 * b + u) * h * a0 + (3 * b - 2 * a) * x1 + (a - b) * h * a1;
}
const ROUND = { sees: 60, room: 3.9, across: 44, gap: 14 };
export function path(S) { const x = way(S), m = S.world.mode; return S.world.rut >= 0 || (m !== 'road' && m !== 'home') || S.air > 0 ? x : past(S, x); }
function past(S, x) {
  const v = max(20, S.speed || 0), L = [], had = new Set(); let first = null;
  for (const d of [0, 24, 48, 72]) for (const q of near(S.y + d)) {
    if (had.has(q) || q.young != null || q.kind === 'snowbank' || q.kind === 'sign' || q.low || q.y1 < S.y - 2 || q.y0 > S.y + ROUND.sees) continue; had.add(q);
    const a = (q.x0 ?? q.x - q.r) - ROUND.room, b = (q.x1 ?? q.x + q.r) + ROUND.room, k = { a, b, y0: q.y0, y1: q.y1 }; L.push(k); if (max(S.x, x) <= a || min(S.x, x) >= b) continue;
    const far = S.x <= a ? b - S.x : S.x >= b ? S.x - a : 0, y = q.y0 - S.y; if (far && y > 0 && far / ROUND.across < y / v) continue;
    if (!first || q.y0 < first.y0) first = k;
  }
  if (!first) return x; let { a, b, y0, y1 } = first;
  for (let more = true; more;) { more = false; for (const q of L) if (q.a < b && q.b > a && q.y0 < y1 + ROUND.gap && q.y1 > y0 - ROUND.gap && (q.a < a || q.b > b)) { a = min(a, q.a); b = max(b, q.b); more = true; } }
  return S.x <= a ? a : S.x >= b ? b : abs(S.x - a) + 0.1 * abs(x - a) < abs(S.x - b) + 0.1 * abs(x - b) ? a : b;
}
function way(S) {
  const W = S.world, y = S.y + WAY.ahead + (S.speed || 40) * WAY.look;
  if (W.mode === 'low') return lowX(S, y);
  if (y > F.y0 - 6 && S.y < LIP) { const D = FLUME.throw * (S.speed || 50) ** 2 * bendAt(S.y); return y > LIP - RAMP.long - RAMP.in ? midAt(LIP) : (y < F.y0 + 30 ? midAt(y) : iceAt(y)) - (y - S.y > 0 ? D / 7 : 0); }
  return lineAt(S.y < LIP ? min(y, F.y0) : y);
}
const lowX = (S, y) => { const s = S.world.low; return y < LIP - 30 ? midAt(min(y, LIP)) + s * (H + 14) : y < MILL.y1 + 8 ? MILL.x + s * (MILL.half + 8) : rutX(ALL[S.next] ? ALL[S.next].r : 4, y); };
const RIBBONS = [[3, 306, 326, 3, 1], [5, 604, 624, 3, 3], [7, 918, 938, 3, 0], [8, 1052, 1072, 3, 2], [9, 1346, 1382, 4, -1], [10, 1502, 1538, 4, -1], [11, 1660, 1692, 4, -1], [12, 1886, 1912, 4, -1], [13, 2504, 2524, 3, 4]]
  .flatMap(([s, a, b, n, i]) => Array.from({ length: n }, (_, j) => { const y = a + (b - a) * j / (n - 1), x = i < 0 ? iceAt(y) : rutX(i, y); return { x: r1(x), y: r1(y), s, j, lift: r1(i < 0 ? highAt(y) + boardAt(x, y) : landAt(x, y)) }; }));
export const strings = () => ({ all: RIBBONS.length, items: RIBBONS });
export function words(S, g) {
  const W = S.world, q = G.gates.find(q => q.y > S.y), at = { x: g.x, y: g.y };
  if (W.mode === 'low') return ['Round the mill, and back to the road.', at];
  if (S.y < F.y0 && q) return [S.y > G.gates[0].y && leanAt(S.y + 60) ? 'Lean on the bank of ice all the way round the bend. The longer you lean, the harder it sends you out.' : 'The wedge under these flags holds a log back. Go over it and you knock it out.', at];
  if (S.y < LIP) return ['The blue ice is the fast way down, on the outside of each bend. Your logs lift the ramp at the end: tap at its red edge to leap.', { x: iceAt(S.y + 60), y: S.y + 60 }];
  return null;
}
export const spot = () => G.gates.at(-1).y + 1;
export const flown = (S, y) => y > LIP - 4 && y < HEAP.y1 && !(S.y > HEAP.y1 - 20);
export const keepsThumb = () => true;
export function afresh(S) {
  const W = S.world, y = S.y;
  Object.assign(W, { rut: -1, was: -1, bank: 0, row: 0, sent: -9, run: 0, flung: 0, g: G.gates.filter(g => g.y <= y).length, mode: y > LIP ? 'home' : y > F.y0 ? 'flume' : 'road', x0: midAt(y), up: highAt(y), eye: highAt(y), eyeV: 0, over: 0, low: 0, deep: 0, folk: {}, touch: {}, way: null, best: null, sail: 0, hill: LAND.fresh({}), leapt: 0, sprung: 0, tap: y > LIP - 40 ? null : askTap('logs', LIP, LEAP.tap) });
}
export const stood = S => G.gates.map((g, i) => ({ k: 'log', x: g.x, y: g.y, i, log: g.log })).filter(q => q.log && q.y < S.y && !S.world.logs[q.i]).map(({ k, x, y }) => ({ k, x, y }));
export const flew = far => distText(far * M_PER_UNIT);
const asked = S => { const q = S.world.tap; return !!q && !S.world.sprung && tapClock(S, q) > -LEAP.tap.early; };
export const row = S => {
  const W = S.world, far = d => flew(Math.max(0, d)); if (S.down > 0) return 0;
  if (W.mode === 'flume' && S.y > LIP - RAMP.long - 130) return !asked(S) ? 0 : { big: 1, text: 'Tap', sub: 'at the red edge' };
  if (W.mode === 'fly' && W.leapt) return { big: 1, text: far(S.y - LIP) };
  if (W.mode === 'road') { const at = Math.max(...W.logs); return at && S.time - at < 1.7 ? `${W.n} of ${LOGS} logs` : 0; }
  if (!W.far || S.time > W.set + 2.6) return 0; return W.leapt ? { big: 1, text: far(W.far), sub: W.n ? `${W.n} log${W.n > 1 ? 's' : ''} under the ramp` : 'No logs under the ramp' } : { big: 1, text: 'Sawdust!', sub: 'Tap at the red edge to leap' };
};
export const inky = S => { if (!S.started || S.ended) return false; if (S.world.mode === 'flume' && asked(S)) return true; if (S.mirror || S.world.mode !== 'road' || S.y > 460) return false; const y = haulerAt(S.time) - S.y; return y > -32 && y < 66; };
export const tally = (S, most) => { const W = S.world, n = W.n; return { label: 'Logs to the mill', n, text: `${n} of ${LOGS}`, best: W.leapt && W.far ? `a ${flew(W.far)} leap` : most > n ? `most: ${most} of ${LOGS}` : '' }; };

const WEDGE = 3.5;
const say = (W, S, ...e) => W.ev.push([S.time, ...e]);
const shove = (S, m) => { S.x = clamp(S.x + m, ...SIDES); S.tx = clamp(S.tx + m, ...SIDES); S.carry = (S.carry || 0) + m; };
const stumble = (S, side, ev) => { S.stumble = { at: S.time, side }; S.flow = 0; ev.push({ wobble: true, scrape: true }); };

export function step(S, dt, ev = [], down = null) {
  const W = S.world; if (!S.started || S.ended) return;
  if (S.down > 0) { folk(S, W, dt); LAND.fresh(W.hill); W.grip = 1; W.rut = -1; W.run = W.flung = 0; W.top = 1; W.was = S.y; W.way = null; return; }
  let ice = 0, drag = 1; const brow = hills(S, W, dt, ev), aloft = W.hill.up > OFF;
  if (W.mode === 'spill') spill(S, W, dt, ev);
  else if (W.mode === 'fly') fly(S, W, dt, ev);
  else if (W.mode === 'flume') [ice, drag] = flume(S, W, dt, ev);
  else {
    if (W.mode === 'low') drag = low(S, W, dt);
    if (W.mode === 'road' && S.y >= F.y0) mouth(S, W);
    if (W.mode !== 'low' || S.y > MILL.y1 + 20) [ice, drag] = ruts(S, W, dt, drag * deep(S, W, dt, ev));
    if (W.mode === 'home') W.up = heapAt(S.x, S.y);
    if (W.mode === 'home' && W.soft > 0) { W.soft -= dt; drag *= 0.7; }
  }
  if (W.mode !== 'flume' && !(S.air > 0)) { const most = 10 + 1.2 * S.speed; S.vx = clamp(S.vx, -most, most); }
  solid(S, W, dt, ev, down); if (S.down > 0) { W.top = 1; return; }
  W.drive = W.mode === 'flume' ? 1 : 0;
  const g = G.gates[W.g]; if (g && S.y >= g.y) { if (g.log) { if (!aloft && (W.rut === g.r || abs(S.x - g.x) < WEDGE)) { W.logs[W.g] = S.time; W.n++; W.hops++; say(W, S, 'log', W.g, W.n); ev.push({ tick: 'log' }); } else say(W, S, 'stays', W.g); } W.g++; }
  const road = W.mode === 'road' || W.mode === 'home';
  if (!aloft) W.run = clamp(W.run + (ice ? dt / RUN.up : -dt / (road ? RUN.slow : RUN.down)), 0, 1);
  W.top = (road ? RUN.road * (1 + RUN.top[0] * W.run) : 1 + RUN.top[1] * ss(W.run)) * drag * (W.rut >= 0 ? max(1, brow) : brow) * (1 + LEAP.sail[0] * (W.sail || 0)) * (1 + W.flung); W.flung *= exp(-dt / LEAN.fade); if (W.sail) W.sail = max(0, W.sail - dt / LEAP.sail[1]);
  { const w = W.mode === 'fly' && W.leapt ? lerp(2.6, 9, ss((1 - S.air / W.T - 0.3) / 0.45)) : 8; W.eyeV += (w * w * (W.up - W.eye) - 2 * w * W.eyeV) * dt; W.eye += W.eyeV * dt; }
}
const OFF = 0.3;
export const hopOf = S => (S.world.hill && !(S.air > 0) ? S.world.hill.up || 0 : 0), offSnow = S => hopOf(S) > OFF;
function hills(S, W, dt, ev) {
  const L = W.hill; if (S.air > 0 || W.mode === 'flume' || W.mode === 'fly' || W.mode === 'spill' || W.way) { LAND.fresh(L); W.grip = 1; return 1; }
  const n = ev.length, was = L.up; LAND.weigh(S, L, dt, ev); W.grip = L.grip;
  if (L.up > 0.05) { if (S.speed < 92) S.speed += HILLS.drop * dt; L.top += (1 + HILLS.quick - L.top) * min(1, dt / 0.1); } else LAND.run(S, L, dt);
  if (was <= OFF && L.up > OFF) say(W, S, 'light', r1(S.x), r1(S.y)); if (ev.length > n) say(W, S, 'thump', r1(S.x), r1(S.y), r1(ev.at(-1).thump)); return L.top;
}
function ruts(S, W, dt, drag) {
  const v = S.speed, q = leanAt(S.y); let i = -1, near = LEAN.half; if (S.air > 0) { W.rut = -1; W.bank = 0; return [0, drag]; }
  if (q && !(W.hill.up > OFF)) for (const k of q.r) { const d = abs(S.x - rutX(k, S.y)); if (there(k, S.y) && d < near) { near = d; i = k; } }
  if (i >= 0 && W.rut !== i && abs(S.vx - rutA(i, S.y) * v) > LEAN.across) i = -1;
  if (W.rut >= 0 && W.rut !== i) sends(S, W);
  if (i < 0) return [0, drag];
  if (W.rut < 0) { W.rut = i; W.side = q.side; W.bank = 0; W.pace = v; W.next = S.time - W.sent < LEAN.row; say(W, S, 'in', i, r1(S.x), r1(S.y), q.side); }
  const wide = (S.x - rutX(i, S.y)) * q.side, out = (S.vx - rutA(i, S.y) * v) * q.side; if (wide > 0 && out > 0) S.vx -= q.side * out * min(1, LEAN.wall * dt);
  W.grip = (W.grip ?? 1) * LEAN.grip; W.bank += dt / LEAN.full; W.pace = max(W.pace, v); if (v < W.pace) S.speed = min(W.pace, v + LEAN.hold * dt); if (v < LEAN.quick) S.speed += LEAN.draw * ss(W.bank) * dt;
  return [1, drag];
}
function sends(S, W) {
  const i = W.rut, b = W.bank, k = ss((b - LEAN.least) / (1 - LEAN.least)) + LEAN.long * clamp(b - 1, 0, 1.2); W.rut = -1; W.bank = 0; if (b < LEAN.least) return;
  const well = b > LEAN.well; W.row = !well ? 0 : W.next ? min(LEAN.most, W.row + 1) : 1; W.sent = S.time; W.bends++; const g = max(0, W.row - 1), m = 1 + LEAN.more * g;
  S.speed = max(S.speed, min(lerp(...LEAN.top, g / (LEAN.most - 1)), S.speed + lerp(...LEAN.kick, k) * m)); W.run = min(1, W.run + lerp(...LEAN.run, min(1, k))); W.flung = max(W.flung, LEAN.fling * clamp(k - 0.3, 0, 1) * m); say(W, S, 'sent', i, -W.side, r1(S.x), r1(S.y), r2(k), W.row);
}
const ROADS = [[0, 1], [2, 3], [4, 5]].map(([a, b]) => ({ y0: max(R[a].y0, R[b].y0), y1: min(R[a].y1, R[b].y1), at: y => (rutX(a, y) + rutX(b, y)) / 2 }));
export const offRoad = (x, y) => { let d = null; for (const q of ROADS) if (y > q.y0 - 40 && y < q.y1 + 40) { const e = abs(x - q.at(y)); if (d == null || e < d) d = e; } return d; };
function deep(S, W, dt, ev) {
  if (W.hill.up > OFF) return lerp(1, DEEP.slow, ss(W.deep || 0)); const d = offRoad(S.x, S.y), out = d != null && d > DEEP.bed && !(S.air > 0); if (out !== !!W.out && d != null && !(S.air > 0)) { W.out = out ? 1 : 0; if (S.speed > 14) { S.speed *= DEEP.ridge; say(W, S, 'ridge', r1(S.x), r1(S.y), sign(S.vx), r1(S.speed)); } }
  W.deep = clamp((W.deep || 0) + (out ? dt : -dt) / DEEP.sink, 0, 1); return lerp(1, DEEP.slow, ss(W.deep));
}
function mouth(S, W) {
  const d = S.x - midAt(F.y0); W.rut = -1; W.deep = 0; W.out = 0; if (abs(d) > H + 1) { W.mode = 'low'; W.low = sign(d); W.wade = 0; return; }
  W.mode = 'flume'; W.x0 = midAt(S.y); W.over = 0; say(W, S, 'flume', W.n);
}
function flume(S, W, dt, ev) {
  const M = midAt(S.y); W.x0 = M;
  S.x += FLUME.throw * S.speed * S.speed * bendAt(S.y) * dt;
  const deck = S.y > LIP - RAMP.long; { const w = lerp(H - 0.6, RAMP.half - 1.6, ss((S.y - LIP + RAMP.long + RAMP.in) / (RAMP.in - 6))), d = S.x - M; if (S.y > LIP - RAMP.long - RAMP.in && abs(d) > w) { shove(S, -sign(d) * min(abs(d) - w, 60 * dt)); if (S.vx * d > 0) S.vx *= 1 - min(1, 14 * dt); } }
  let d = S.x - M; const far = H - 0.6, tall = highAt(S.y) > 14 && S.y < LIP - RAMP.long - RAMP.in; W.edge = abs(d) / H;
  if (S.y >= LIP) return off(S, W, ev), [0, 1];
  { const q = W.tap; if (q && q.t != null && !W.sprung) { W.sprung = 1; say(W, S, 'tap'); } }
  if (abs(d) > far) { if (tall && (S.tx - M) * d > far * abs(d) && (W.over += dt) > FLUME.over) return spilt(S, W, sign(d), ev), [0, 1]; S.x = M + sign(d) * far; d = S.x - M; { const v = (M - midAt(S.y - 2)) / 2 * S.speed; if ((S.vx - v) * d > 0) S.vx = v; } S.speed *= 1 - FLUME.scrape * dt; if (!W.rim) { W.rim = 1; say(W, S, 'rim', sign(d), r1(S.x), r1(S.y)); } } else { W.over = max(0, W.over - dt); if (abs(d) < H * 0.86) W.rim = 0; }
  W.up = highAt(S.y) + max(boardAt(S.x, S.y), rampAt(S.x, S.y, W.n));
  const on = !deck && !bareAt(S.y) && abs(S.x - iceAt(S.y)) < FLUME.ice; if (on !== !!W.on) { W.on = on ? 1 : 0; if (on) say(W, S, 'ice'); } if (!deck) { const to = on ? lerp(...FLUME.fast, W.run) : FLUME.slow; S.speed += clamp(to - S.speed, -FLUME.lose * dt, FLUME.gain * dt); } return [on ? 1 : 0, 1];
}
function spilt(S, W, side, ev) {
  W.mode = 'spill'; W.low = side; W.h0 = W.up; W.x1 = S.x; { const y = S.y + 0.76 * SPILL.air * S.speed; W.clear = SPILL.clear.find(c => [0, 8, 16].every(d => roomAt(S, W, midAt(y + d) + side * (H + c), y + d, 3))) ?? SPILL.clear[0]; } S.air = SPILL.air; S.flight = { air: SPILL.air, zone: null }; S.speed *= 0.8; W.run = 0; ev.push({ jump: { x: r1(S.x), y: r1(S.y), half: 8 } }); say(W, S, 'spill', side, r1(S.x), r1(S.y));
}
function spill(S, W, dt, ev) {
  const p = clamp(1 - S.air / SPILL.air, 0, 1), want = lerp(W.x1, midAt(S.y) + W.low * (H + W.clear), p); shove(S, want - S.x); S.vx = 0; W.up = W.h0 * (1 - p * p) + 5 * 4 * p * (1 - p); if (S.air > 0) return;
  W.mode = 'low'; W.up = 0; W.wade = SPILL.deep; S.speed *= SPILL.keep; stumble(S, W.low, ev); say(W, S, 'deep', r1(S.x), r1(S.y));
}
const shownAt = (y, s) => { let t = 0; while (t < 44 && t < highAt(y + t)) t += 2; const x = midAt(min(LIP, y + t)) + s * (H + 1.5), h = highAt(min(LIP, y + t)); return x + (x - 50) * h / 136; };
function low(S, W, dt) {
  W.up = 0; if (S.y > MILL.y1 + 40) W.mode = 'home';
  if (S.y > F.y0 && S.y < LIP) { const s = W.low, need = max(...[0, 0.15, 0.3].map(e => shownAt(S.y + e * S.speed, s) * s)) + 4.5 - S.x * s; if (need > 0) { shove(S, s * min(need, 75 * dt)); if (S.vx * s < 0) S.vx *= 1 - min(1, 12 * dt); } }
  if (W.wade > 0) { W.wade -= dt; return SPILL.slow; } return DEEP.low;
}
function off(S, W, ev) {
  const n = W.n, tap = W.tap && W.tap.t != null; W.mode = 'fly'; W.h0 = highAt(LIP) + max(boardAt(S.x, LIP), RAMP.top[n]); W.y0 = LIP; S.vx *= 0.3; S.jumps = (S.jumps || 0) + 1;
  ev.push({ jump: { x: r1(S.x), y: r1(S.y), half: 10, big: true } }); if (tap) return leap(S, W);
  W.leapt = 0; W.late = 1; fling(S, W, LEAP.drop); say(W, S, 'drop', r1(S.x), r1(S.y), n);
}
function leap(S, W) { W.leapt = 1; W.hops++; W.late = 0; fling(S, W, farOf(W.n)); tapSettled(S); say(W, S, 'leap', r1(S.x), r1(S.y), W.n); }
const SPRING = 0.28;
function fling(S, W, far) {
  const v = clamp(S.speed + LEAP.kick, ...LEAP.pace), T = (LIP + far - S.y) / v, z = heapAt(S.x, LIP + far); W.to = LIP + far; W.z = z; W.T = T; W.at = S.time; W.pull = LEAP.pull[W.leapt]; W.vz = W.pull * T / 2 + (z - W.h0) / T; S.air = T; W.v0 = min(v, S.speed); W.v1 = (LIP + far - S.y - W.v0 * SPRING / 2) / (T - SPRING / 2); S.flight = { air: T, zone: null, jump: true };
}
function fly(S, W, dt, ev) {
  S.tx = clamp(S.tx - S.vx * dt, ...SIDES); S.vx += (clamp((S.tx - S.x) * LEAP.steer, -16, 16) - S.vx) * min(1, 6 * dt);
  const t = W.T - S.air; W.up = max(heapAt(S.x, S.y), roofAt(S.x, S.y), W.h0 + W.vz * t - 0.5 * W.pull * t * t + (heapAt(S.x, W.to) - W.z) * t / W.T);
  if (W.late) { if (W.tap && W.tap.t != null) { W.h0 = W.up; return leap(S, W); } if (!W.tap || tapClock(S, W.tap) > LEAP.tap.late) { W.late = 0; tapSettled(S); } }
  if (S.air > 0.02) { S.speed = t < SPRING ? lerp(W.v0, W.v1, t / SPRING) : clamp((W.to - S.y) / S.air, 60, 130); return; } if (S.air > 0) return;
  W.mode = 'home'; W.up = heapAt(S.x, S.y); const soft = S.y < HEAP.y1; if (soft) { S.speed *= 0.72; W.soft = 0.5; } else W.sail = 1; say(W, S, 'land', r1(S.x), r1(S.y), soft ? 1 : 0); W.far = W.to - LIP; W.set = S.time;
}
export const height = S => (S.air > 0 ? S.world.up : 0), carried = S => (S.air > 0 ? 0 : (S.world.up || 0) + hopOf(S)), lookUp = S => (S.world.eye || 0) + (S.world.mode === 'fly' && S.air > 0 ? 9 * Math.sin(Math.PI * clamp(1 - S.air / S.world.T, 0, 1)) : 0);
export const lifted = (S, x, y) => (y > HEAP.y0 - 14 && y < HEAP.y1 + 14 ? heapAt(x, y) : y > F.y0 && y < LIP + 0.5 && abs(x - midAt(y)) < H + 1 ? highAt(y) + max(boardAt(x, y), rampAt(x, y, S.world.n)) : 0);
const inside = (x, y) => y > F.y0 && y < LIP + 0.5 && abs(x - midAt(y)) < H + 1;
export const lies = landAt, rests = (S, x, y) => (inside(x, y) ? 0 : landAt(x, y)), base = S => { const W = S.world, m = W.mode; return m === 'flume' || m === 'fly' ? 0 : landAt(S.x, S.y) * (m === 'spill' ? clamp(1 - S.air / SPILL.air, 0, 1) : 1); };
export const over = S => (S.world.mode === 'flume' || S.world.mode === 'fly' || S.world.mode === 'spill' ? 130 : 0);
export const stands = S => !(S.air > 0) && !offSnow(S), wet = offSnow;
