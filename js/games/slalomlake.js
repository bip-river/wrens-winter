import { askTap, tapSettled } from './slalomtap.js';
import { fallFrom } from './slalomimpact.js';
import { PICS, GATES, LAY as G } from './slalomlakelay.js';
import { SNOW } from './slalomlakeland.js';
import { lies, swells } from './slalomswell.js';
export { G as LAYOUT, PICS, GATES };

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const r1 = v => Math.round(v * 10) / 10;

export const PULL = { fast: [42, 77], high: 0.92, quick: 2.4, start: 0.3, swing: 0.18, gate: 0.05, still: 0.2, miss: 0.08, least: 0.12, tug: 14, wind: 0.9, gale: 26, lee: 0.5 };
export const SWING = { reach: 24, quick: 11, settle: 0.72, side: [210, 310], drag: 4.8, calm: [1.5, 22], far: 1.12, fling: 1.3, air: [170, 1.7], edge: 3 };
export const HIGH = { dead: 7, reach: 17, quick: 7, fast: [1.17, 0.86], side: [1.45, 0.9], hold: [0.65, 1.3], far: [1.45, 1], gale: [1, 0.55], still: [1, 0.2], float: [1.5, 0.95], pop: 0.1, flung: 8, tip: [0.5, 0.64, 0.07], caught: [0.45, 0.6, 0.8] };
const by = (W, k) => { const h = W.hi, [low, high] = HIGH[k]; return h < 0 ? lerp(1, low, -h) : lerp(1, high, h); };
export const START = { up: 1.9, ease: 0.9, tug: 5, again: 1.3 };
export const hauled = (S, now = S.time) => { const t = now - S.world.went; return S.world.fell && t > 0 ? t * START.again : t; };
export const FELL = { sink: 2.45, gust: 0.35, up: 0.75, hide: 1.15, near: 17, ahead: 9, step: 14, kite: [19, 9, 53] };
export const BREAK = { where: [[812, 1404]], off: 70, lead: 40, fast: [77, 110], far: 42, most: 50, times: 2, near: 9, rest: 36, slow: 26, wait: 2.6, out: 54, spill: 0.3 };
export const FLY = { air: [0.8, 2.6], fuller: 1.2, weight: 40, more: [-2, 10], spend: 0.55, loop: [0.3, 0.68], dive: 12, place: [-0.25, 0.15, 0], far: [282, 350, 415] };
export const LIP = { late: 0.35, drop: 52, more: 0.75, least: 2.3, fast: 60, rail: 1.5, from: 7, lean: 0.62 };
export const POLES = G.ramps.flatMap(([lip, back, , mid, half], i) => [0, 1].flatMap(q => [-1, 1].map(e => [mid + e * (half + (q ? 4.5 : 11)), lip - q * back, i * 4 + q * 2 + (e + 1) / 2])));
const airOf = pow => lerp(...FLY.air, pow ** FLY.fuller);
export const METER = 5.3;
export const PASS = { x: G.pass[0], w: G.pass[1], y: G.pass[2], high: G.pass[3], side: G.pass[1] / 2 + 5.2, foot: 58 };

const fresh = S => ({ st: 'start', began: 0, went: 0, fell: null, up: 0, vz: 0, pow: 0, kx: 0, kv: 0, ku: 0, sag: 1, way: 0, turn: 0, grip: 1, drive: 0, long: 0, in: null, fly: null, flown: [], onto: null, best: 0, loops: 0, wind: -1, caught: [], gap: 0, leap: 0, tap: null, at: { on: 0, land: -9, loop: -9, wind: -9, tip: -9, dir: 1 }, hi: 0, dug: 0, tip: 0, split: null, was: null, seen: S.next, ev: S.world?.ev || [], top: 1, swell: { top: 1 } });
export function lay(S, P, L) {
  S.fast = (S.fast || 0) + (P.fast ?? 0); S.world = { kind: 'lake', hands: 1, lip: G.leaps[1], lane: [G.leaps[1], G.leaps[1] + FLY.far[1]], rows: [G.gap[0][1], G.gap.at(-1)[1]], ev: [], top: 1, ...fresh(S) };
  const put = ([x, w, y]) => L.gate(x, y - L.y, w);
  L.part('one', 'The clear ice'); G.one.forEach(put);
  L.part('two', 'The long wind'); G.two.forEach(put); put([PASS.x, PASS.w, PASS.y]);
  L.part('three', 'The black ice'); G.three.forEach(put);
  L.part('four', 'The last wood'); G.four.forEach(put);
  L.end = G.fin - 45;
  [-1, 1].forEach(e => S.obs.push({ x: PASS.x + e * PASS.side, y: PASS.y, r: 5, kind: 'tree', edge: 1, bare: 1 }));
  for (const [x, y, r] of BOAT) S.obs.push({ x, y, r, kind: 'tree', edge: 1, bare: 1 });
  for (const [x, y, r] of TREES) if (x > 0 && x < 100 && y > 8) S.obs.push({ x, y, r, kind: 'tree', edge: 1, bare: 1 });
}
export const wayAt = y => { const q = clamp(y / G.step, 0, G.way.length - 1.001), a = Math.floor(q); return lerp(G.way[a], G.way[a + 1], q - a); };
export const gapAt = y => { const P = G.gap; let i = 0; while (i < P.length - 2 && P[i + 1][1] < y) i++; const [a, y0] = P[i], [b, y1] = P[i + 1]; return lerp(a, b, ss((y - y0) / (y1 - y0))); };
const inGap = (W, y) => !!(W.gap && y > G.gap[0][1] && y < G.gap.at(-1)[1] + 6), lineAt = (W, y) => (inGap(W, y) ? gapAt(y) : wayAt(y));
export const LINE = { ahead: 0.16, back: 4, room: 2.5, sees: 1.4, tries: [0, 0.3, -0.3, 0.6, -0.6, 1, -1, 1.5, -1.5] };
export function path(S) {
  const W = S.world, v = S.speed || 40; if (W.st !== 'ride' && W.st !== 'fly') return wayAt(S.y + 8 + v * 0.1);
  let ask = askAt(W, S.x, S.y, v); if (!W.fly && Math.abs(S.x - lineAt(W, S.y)) > 3) ask = round(S, W, v, ask);
  return S.x + SWING.reach * Math.asin(clamp(ask, -0.9, 0.9)) / SWING.far;
}
function askAt(W, x, y0, v) {
  const y = y0 + v * LINE.ahead, d = 12, a = lineAt(W, y - d), b = lineAt(W, y), e = lineAt(W, y + d), vx = (e - a) / (2 * d) * v, ax = (e - 2 * b + a) / (d * d) * v * v, [A, c] = drags(W, vx); return (ax + c * vx + LINE.back * (lineAt(W, y0) - x)) / A;
}
function round(S, W, v, ask) {
  const far = v * LINE.sees, near = ROUND.filter(q => q[1] > S.y - 1 && q[1] < S.y + far && Math.abs(q[0] - S.x) < 60); if (!near.length) return ask; let best = ask, most = -1;
  for (const q of LINE.tries) {
    let x = S.x, y = S.y, vx = S.vx || 0, room = LINE.room; for (let t = 0; t < LINE.sees && room > 0; t += 0.04) { const [A, c] = drags(W, vx), g = clamp(t < 0.4 ? ask + q : askAt(W, x, y, v), -0.9, 0.9); vx += (A * g - c * vx) * 0.04; const y1 = y + v * 0.04; x += vx * 0.04; for (const [a, b, r] of near) if (b >= y - r && b < y1 + r) room = Math.min(room, Math.abs(x - a) - r - 1.6); y = y1; }
    if (room > most + 0.01) { most = room; best = ask + q; } if (most >= LINE.room) break;
  }
  return best;
}
const drags = (W, vx) => (W.fly ? SWING.air : [lerp(...SWING.side, W.pow) * (W.wind >= 0 ? SWING.fling : 1) * by(W, 'side'), (SWING.drag + SWING.calm[0] * Math.max(0, 1 - Math.abs(vx) / SWING.calm[1])) * by(W, 'hold')]);
export const isPass = gate => Math.abs(gate.y - PASS.y) < 3;
export const judge = (S, g) => { const W = S.world, on = Math.abs(S.x - g.x) <= g.w / 2; return isPass(g) ? on : on && !(W.fly && W.up > 2.5); };
export const flown = (S, y) => { const W = S.world, f = W.fly; return (!!f && y > f.y) || W.flown.some(([a, b]) => y > a && y < b); };
export const glides = () => true;
const RIBBONS = [[2, 312, 16], [5, 1034, 18], [10, 2128, 15]].flatMap(([s, y0, on]) => Array.from({ length: 5 }, (_, j) => ({ x: r1(wayAt(y0 + on * j)), y: y0 + on * j, s, j })));
export const strings = () => ({ all: RIBBONS.length, items: RIBBONS });
export const keepsThumb = () => true, twoWay = true;
export const WAIT = 5200;
export const spot = () => PASS.y - 1;
export const from = (S, k) => { const n = S.gates.findIndex(isPass) + 1; return k === n || k === n + 1 ? n - 1 : k; };
export const FAR = 60, longest = S => Math.round(S.world.best / METER), short = S => (longest(S) < FAR ? [{ k: 'flight', x: 50, y: G.lip }] : []);
export const tape = S => (S.world.flown.length ? { fly: S.world.flown.map(q => [...q]) } : null);
export const beside = (S, run, p) => { const f = ((run.w && run.w.fly) || []).find(([a, b]) => p.y > a && p.y < b), q = f ? (p.y - f[0]) / (f[1] - f[0]) : 0; return { up: f ? r1(4 * (f[2] || 0) * q * (1 - q)) : 0 }; };
export const HOME = G.fin - 150;
export function afresh(S) { const W = S.world; Object.assign(W, fresh(S)); if (S.y < 8) return; W.st = S.y > HOME ? 'home' : 'ride'; W.at.on = S.time - 9; W.went = S.time - 9 - START.up; W.pow = 0.45; W.drive = 1; W.grip = 0; W.leap = G.leaps.filter(y => y < S.y).length; }
export function words(S, g) {
  const W = S.world; if (S.y > HOME) return null; if (W.fly) return ['Tap once more, and the kite loops and carries you further.', { x: g.x, y: g.y }]; const next = G.leaps[W.leap] ?? G.lip;
  if (S.y > next - 110 && S.y < next) return ['Tap at the top of the ramp, and the kite lifts you over.', { x: 50, y: next }];
  if (S.y > G.gap[0][1] - 190 && S.y < G.gap[0][1] + 40) return ['The best wind blows between the lamps, through the firs. The open way round is safer.', { x: G.gap[1][0], y: G.gap[1][1] }];
  if (S.next % 2) return ['Slide down and the kite flies low: fast, and hard to hold. Slide up and it floats: slow and calm.', { x: g.x, y: g.y }];
  return ['Your thumb flies the kite, and the kite drags you. Sweep it wide.', { x: g.x, y: g.y }];
}
export const tally = (S, most) => { const n = Math.round(S.world.best / METER); return { label: 'Longest flight', n, text: n + ' m', best: most > n ? `best ${most} m` : most === n ? 'your best' : most ? 'new best' : '' }; };

export const waterAt = y => G.water.findIndex(([a, b]) => y > a && y < b);
const bump = (y, [a, b]) => (y > a && y < b ? Math.sin(Math.PI * (y - a) / (b - a)) ** 0.7 : 0);
export const ridgeAt = (x, y) => G.ridge.high * bump(y, G.ridge.y);
export const shoreAt = y => 9 * bump(y, [G.ice[1] - 6, G.ice[1] + 34]);
export const rampAt = (x, y) => { for (const [lip, back, high, mid, half] of G.ramps) if (y > lip - back && y <= lip + 0.01 && Math.abs(x - mid) <= half + 0.5) return high * clamp((y - lip + back) / back, 0, 1) ** 1.45; return 0; };
export const landAt = (x, y) => Math.max(ridgeAt(x, y), shoreAt(y));
const FIRS = [27, 31, 22, 34, 25, 16], TRUNKS = [19, 23, 15, 21, 13, 17], TREES = [...[...G.wood, ...G.firs].map(([x, y, v, k]) => [x, y, r1(1.9 * k), FIRS[v] * k]), ...G.drowned.map(([x, y, v, k]) => [x, y, r1(1.5 * k), TRUNKS[v] * k])].sort((a, b) => a[1] - b[1]);
const BOAT = [[-3, -11.5, 4.4], [-1.4, -6, 4.8], [0, 0, 5], [2.6, 6, 4]].map(([x, y, r]) => [r1(G.boat[0] + x), G.boat[1] + y, r]), HARD = [...TREES, ...BOAT.map(q => [...q, 3]), ...[-1, 1].map(e => [PASS.x + e * PASS.side, PASS.y, 5, PASS.high])];
export const treeBy = (x, y, d) => TREES.some(q => Math.abs(q[1] - y) < d + 3 && Math.hypot(q[0] - x, q[1] - y) < d + q[2]);
const ROUND = [...TREES, ...[-12, 0, 12].map(d => [G.boat[0] + d * 0.25, G.boat[1] + d, 5.5, 3])];
const byBoat = (x, y) => Math.hypot((x - G.boat[0]) / 11, (y - G.boat[1]) / 19) < 1;
export const amongTrees = (x, y) => TREES.filter(q => Math.hypot(q[0] - x, q[1] - y) < FELL.near + q[2]).length > 1 || TREES.some(q => q[1] > y - 2 && Math.hypot(q[0] - x, q[1] - y) < FELL.ahead + q[2]);
export const roomFor = (x, y) => { const [a, b, on] = FELL.kite; return !HARD.some(q => Math.abs(q[1] - y - on) < b + q[2] && Math.abs(q[0] - x) < a + q[2]) && !(waterAt(y + on) >= 0 || ridgeAt(x, y + on) > 1); };
export const highAt = y => { let m = 0; for (const [a, b] of G.high) m = Math.max(m, ss((y - a + 46) / 42) * ss((b + 16 - y) / 30)); return m; };
const barred = (x, y, g) => !!g && TREES.some(q => q[1] > y - 2 && q[1] < Math.min(g.y, y + 50) && q[0] > Math.min(x, g.x) - 3 && q[0] < Math.max(x, g.x) + 3);
export function spotNear(S, y0) {
  const n = S.next, from = Math.max(12, (n > 1 ? S.gates[n - 2].y : 12) + 4), to = Math.min(HOME - 12, (S.gates[n] ? S.gates[n].y : HOME) - 24); let best = null, least = Infinity;
  for (let y = from; y <= to; y += 2) { const x = wayAt(y); if (treeBy(x, y, 7) || !roomFor(x, y) || waterAt(y) >= 0 || landAt(x, y) > 0.5 || G.ramps.some(([lip, back]) => y > lip - back - 60 && y < lip + 8)) continue; const c = (y >= y0 ? y - y0 : 1.5 * (y0 - y) + 10) + (barred(x, y, S.gates[n]) ? 200 : 0); if (c < least) { least = c; best = [r1(x), y]; } }
  return best;
}

const say = (W, S, ...e) => W.ev.push([S.time, ...e]);

export function step(S, dt, ev = [], down = null) {
  const W = S.world; if (!S.started) return; W.was = [W.kx, W.ku, W.pow, W.kv, W.sag, W.up, W.hi];
  if (S.ended) { if (W.st !== 'home') { W.st = 'home'; W.fly = null; W.up = 0; } W.grip = 1; W.drive = 0; swing(S, W, dt); return; }
  chase(S, W, dt); if (S.down > 0) return fallen(S, W); if (W.st === 'fall') { W.st = 'wait'; W.kv = 0; W.kx = W.fell.moved ? 0 : Math.asin(clamp((W.fell.k - S.x) / 50, -0.85, 0.85)) / SWING.far; W.went = Math.max(S.time + FELL.gust, W.fell.at + FELL.sink) + (W.fell.moved ? 0.3 : 0); }
  if (W.st === 'wait') { W.grip = 0; W.drive = 1; S.vx = 0; S.speed = 0; if (S.time < W.went) return; W.st = 'start'; W.began = 0; }
  if (W.st === 'start') return start(S, W, dt);
  swing(S, W, dt); gates(S, W); if (W.st === 'ride' && S.y > HOME) W.st = 'home';
  if (W.fly) { drag(S, W, dt); fly(S, W, dt, ev, down); } else if (W.st === 'ride') { drag(S, W, dt); ride(S, W, dt, ev); } else W.grip = 1, W.drive = 0;
}
function fallen(S, W) {
  const f = S.fall;
  if (W.st !== 'fall') {
    const at = clamp(f.x + f.dx * f.dist, 8, 92), y = f.y + f.dist, step = clamp(wayAt(y) - at, -FELL.step, FELL.step), x = at + step * ([1, 0.5, 0].find(q => !byBoat(at + step * q, y)) ?? 0), k = clamp((2 * x + S.x + 50 * Math.sin(W.kx * SWING.far)) / 3, 21, 79), woods = amongTrees(at, y) || amongTrees(x, y) || !roomFor(k, y) || byBoat(x, y) || !!(W.split && W.split.y > y - 3); gates(S, W); W.st = 'fall'; W.fly = null; W.up = 0; W.tap = null; W.wind = -1; W.in = null; W.pow = 0; W.long = 0; W.fell = { at: S.time, spot: woods ? spotNear(S, y) : null, moved: 0, hide: Math.min(FELL.hide + 0.5, Math.max(FELL.hide, f.t + 0.3)), k }; if (!woods) S.rise = x; if (f.up) { S.down -= f.up * (1 - FELL.up); f.up *= FELL.up; } if (woods) S.down = Math.max(S.down, W.fell.hide + 0.15); say(W, S, 'fall', r1(f.x), r1(f.y), W.fell.spot ? 1 : 0);
  }
  W.kv = 0; const F = W.fell; if (!F.spot || F.moved || S.time - F.at < F.hide) return;
  const [x, y] = F.spot; F.moved = S.time; W.gap = 0; S.x = S.tx = x; S.y = y; S.rise = x; Object.assign(f, { x, y, t: 0, dist: 0, dx: 0, from: x }); delete f.climb; S.down = 1e-4; W.kx = W.kv = 0; for (const o of S.obs) if (o.hit && o.y > y - 8) o.hit = false; W.leap = Math.max(W.leap, G.leaps.filter(l => l < y).length); if (W.split) W.split.y = Math.min(W.split.y, y - 26); say(W, S, 'back', x, y);
}
function chase(S, W, dt) {
  let Q = W.split; const n = W.st === 'ride' && !W.in ? BREAK.where.findIndex(([a, b], i) => i > (Q ? Q.n : -1) && S.y > a && S.y < b - 200 && (S.speed > BREAK.off || S.y > a + 110)) : -1;
  if (n >= 0) { const y = r1(S.y - BREAK.lead); W.split = Q = { n, from: y, y, to: BREAK.where[n][1], st: 'go', at: S.time, v: 0, took: 0 }; say(W, S, 'split', r1(S.x), y); }
  if (!Q) return; const y0 = Q.y, gap = S.y - Q.y, free = W.st === 'ride' || W.st === 'fly'; let v = 0;
  if (!free) { Q.st = 'hold'; Q.at = S.time; v = clamp((gap - BREAK.near) * 2.5, 0, BREAK.fast[0]); }
  else if (Q.st === 'took') { v = Q.y < Q.edge ? 95 : 0; if (S.y > Q.y + 1 && !v) { Q.st = 'hold'; Q.at = S.time; if (Q.took >= BREAK.times) Q.to = Q.y; say(W, S, 'free', r1(S.x), r1(S.y)); } }
  else if (Q.st === 'hold') { if (gap > BREAK.rest) Q.st = 'go'; else if (S.time - Q.at > BREAK.wait) v = BREAK.slow; }
  else v = lerp(BREAK.fast[0] - 9 * Q.took, BREAK.fast[1], clamp((gap - BREAK.near) / (BREAK.far - BREAK.near), 0, 1)) * (1 + 0.12 * Math.sin(3.1 * (S.time - Q.at)));
  Q.y = Math.min(Q.to, Math.max(Q.y + v * dt, Q.st === 'go' ? S.y - BREAK.most : -9)); Q.v = (Q.y - y0) / dt; if (Q.y >= Q.to || !free || W.fly || Q.st === 'took') return;
  if (Q.y > S.y - 2 && Q.v > 0) { Q.st = 'took'; Q.edge = Math.min(Q.to, S.y + BREAK.out); Q.took++; W.pow = Math.max(PULL.least, W.pow * BREAK.spill); say(W, S, 'took', r1(S.x), r1(S.y)); }
}
export const soaked = S => { const Q = S.world.split; return !!Q && Q.st === 'took' && S.y < Q.y; };
function start(S, W, dt) {
  W.grip = 0; W.drive = 1; S.vx = 0; const q = hauled(S) / START.up; if (!W.began) { W.began = 1; say(W, S, 'haul'); }
  S.speed = 0.4 + START.tug * ss((q - 0.62) / 0.38); W.pow = PULL.start * ss(q); if (q > 0.6) swing(S, W, dt);
  if (q < 1) return; W.st = 'ride'; W.at.on = S.time; W.pow = PULL.start; W.way = 0; say(W, S, 'fill');
}
function swing(S, W, dt) {
  const near = W.st !== 'home' ? ss((S.y - PASS.y + 128) / 40) * (S.y < PASS.y ? 1 : 0) : 0, [, back, , mid, half] = G.ramps.at(-1), home = ss((S.y - G.lip + back + 110) / 60) * (S.y < G.lip ? 1 : 0), L = lerp(lerp(SWING.edge, PASS.x - PASS.w / 2 + 19, near), mid - half + 9, home), H = lerp(lerp(100 - SWING.edge, PASS.x + PASS.w / 2 - 19, near), mid + half - 9, home);
  const y = -(S.ty || 0), up = highAt(S.y), ask = W.st === 'home' || W.st === 'start' ? 0 : S.tight ? quickest(S) : Math.sign(y) * clamp((Math.abs(y) - HIGH.dead) / (HIGH.reach - HIGH.dead), 0, 1), hi = S.time - W.at.tip < HIGH.caught[2] ? 0.35 : ask < 0 ? ask * (1 - up) : ask;
  W.hi += (hi - W.hi) * (1 - Math.exp(-dt * HIGH.quick)); W.dug = Math.max(-W.hi, W.dug - dt * 1.3);
  const air = !!W.fly && !W.fly.roll, most = room => Math.asin(clamp(room / 50, 0, 0.9)) / SWING.far, to = W.st === 'home' ? 0 : clamp((S.tx - S.x) / SWING.reach * (air ? 1 : by(W, 'far')), -most(S.x - L), most(H - S.x)), w = SWING.quick;
  W.kv = clamp(W.kv + ((to - W.kx) * w * w - 2 * SWING.settle * w * W.kv) * dt, -4.5, 4.5); W.kx = clamp(W.kx + W.kv * dt, -1.1, 1.1);
  const ku = air ? 1 + 0.6 * Math.min(0, W.hi) : W.st === 'ride' ? Math.max(0.84 * up, 0.74 * W.hi) + 0.25 * Math.min(0, W.hi) : 0; W.ku += (ku - W.ku) * (1 - Math.exp(-dt * (air ? 5 : Math.abs(W.hi) > 0.2 ? 6 : 3.2)));
  const slack = W.st === 'ride' ? ss(1.15 - 2.2 * W.pow - 1.1 * Math.abs(W.kv) - 0.8 * Math.abs(W.kx)) : 0; W.sag += (slack - W.sag) * (1 - Math.exp(-dt * (slack > W.sag ? 2 : 9)));
}
const LOW = { up: 0.3, near: [40, 13], far: [75, 26] };
function quickest(S) {
  const W = S.world, lip = G.leaps[W.leap]; if (W.fly || (lip != null && lip - S.y < LOW.up * Math.max(30, S.speed))) return 1;
  return [LOW.near, LOW.far].every(([on, off]) => Math.abs(wayAt(S.y + on) - S.x) < off) ? -1 : 0;
}
function drag(S, W, dt) {
  const [A, c] = drags(W, S.vx || 0), wet = W.in ? 0.6 : 1; W.grip = 0; W.pull = A * wet * Math.sin(W.kx * SWING.far); S.vx = clamp((S.vx || 0) + (W.pull - c * (S.vx || 0)) * dt, -115, 115);
}
function gates(S, W) {
  const n = S.next; if (n === W.seen) return; const from = W.seen ?? n; W.seen = n;
  for (let i = from; i < n; i++) { const g = S.gates[i], ok = g.state === 1; if (!W.fly) W.pow = clamp(W.pow + (ok ? PULL.gate : -PULL.miss), PULL.least, 1); say(W, S, ok ? (isPass(g) ? 'pass' : 'gate') : 'miss', r1(W.pow * 10) / 10, r1(g.x), g.y); }
}
export const kiteAt = (S, W = S.world) => { const a = W.kx * SWING.far, e = lerp(0.34, 1.2, W.ku); return [S.x + 53 * Math.cos(e) * Math.sin(a), S.y + 53 * Math.cos(e) * Math.cos(a) - 50 * Math.sin(e)]; };
export const windOf = (n, y) => { const [w, y0, st, ...X] = G.winds[n], q = clamp((y - y0) / st, 0, X.length - 1.001), a = Math.floor(q); return [lerp(X[a], X[a + 1], q - a), w, y0, y0 + st * (X.length - 1)]; };
export const windAt = (x, y) => { for (let n = 0; n < G.winds.length; n++) { const [cx, w, a, b] = windOf(n, y); if (y > a && y < b && Math.abs(x - cx) < w * Math.min(1, 0.45 + Math.min(y - a, b - y) / 40)) return n; } return -1; };
export const leeAt = (x, y) => y > G.gap[1][1] && y < G.gap[5][1] && x < G.isles[1][0] - 24;
export const SNOWS = lies(SNOW), ROLL = { run: 17, back: 10, most: [-0.2, 0.34] };
const roll = swells(SNOWS, (x, y) => ss((y - 2620) / 60) * ss((G.fin - 20 - y) / 40), ROLL);
function ride(S, W, dt, ev) {
  const v = Math.abs(W.kv), full = W.pow > 0.985; if (W.kv * W.way < 0 || !W.way) { W.way = Math.sign(W.kv); W.turn = W.kx; }
  const i0 = windAt(...kiteAt(S, W)); if (i0 >= 0 && i0 !== W.wind && !W.caught.includes(i0)) { W.caught.push(i0); W.at.wind = S.time; say(W, S, 'wind', i0); W.long = 0; } W.wind = i0;
  if (i0 >= 0) { const was = Math.floor(W.long / 70); W.long += S.speed * dt; if (Math.floor(W.long / 70) > was) say(W, S, 'stay', was + 1); }
  const wide = ss((Math.abs(W.kx - W.turn) - 0.15) / 0.3); W.pow = clamp(W.pow + dt * (PULL.swing * wide * Math.min(2.4, v) + (i0 >= 0 ? PULL.wind : 0) - (i0 < 0 && leeAt(S.x, S.y) ? PULL.lee : 0) - PULL.still * by(W, 'still') * (1 - Math.min(1, v / 0.7)) * (1 - 0.7 * Math.min(1, Math.abs(W.kx)))), PULL.least, 1); if (!full && W.pow > 0.985) say(W, S, 'full');
  let to = (lerp(...PULL.fast, W.pow) + (S.fast || 0) * W.pow) * by(W, 'fast') * lerp(1, PULL.high, highAt(S.y)) * (0.35 + 0.65 * ss((S.time - W.at.on) / START.ease)) + PULL.tug * Math.min(1, v / 1.6) + (i0 >= 0 ? (W.gap && S.y < G.gap.at(-1)[1] ? PULL.gale * by(W, 'gale') : 8) : 0), q = PULL.quick;
  if (!W.gap && S.y > G.gap[1][1] && S.y < G.gap[2][1] && Math.abs(S.x - gapAt(S.y)) < 13) { W.gap = 1; say(W, S, 'gap'); }
  if (W.hi < -HIGH.tip[0] && Math.abs(W.kx * SWING.far) > HIGH.tip[1] && !W.in) W.tip += dt; else W.tip = 0;
  if (W.tip > HIGH.tip[2]) { W.tip = 0; W.at.tip = S.time; W.pow = Math.max(PULL.least, W.pow * HIGH.caught[0]); S.speed *= HIGH.caught[1]; W.kv = -Math.sign(W.kx) * 3; const [x, y] = kiteAt(S, W); say(W, S, 'tip', r1(x + Math.sign(W.kx) * 15), r1(y)); }
  const i = waterAt(S.y), h = landAt(S.x, S.y), was = W.in; W.in = i >= 0 || soaked(S) ? 'water' : h > 1.5 ? 'ridge' : null;
  if (W.in !== was) { W.at.in = S.time; say(W, S, W.in ? W.in : 'out', r1(S.x), r1(S.y)); if (i >= 0) S.speed *= 0.5; if (W.in === 'ridge' && S.y < G.ridge.y[1]) { S.speed *= 0.6; S.stumble = { at: S.time, side: W.kx > 0 ? 1 : -1 }; S.wob = { at: S.time, dur: 0.8, amp: 1, side: W.kx > 0 ? 1 : -1, style: 'rock', what: 'ice' }; } }
  if (W.in) { to = W.in === 'water' ? 28 + 14 * Math.max(0, W.hi) : 22; q = W.in === 'water' ? 5 : 9; W.pow = Math.max(PULL.least, W.pow - dt * (S.time - W.at.in > LIP.late ? 0.9 : 0.2)); }
  if (S.y > G.ice[1]) to *= roll(S, W, dt);
  W.up = Math.max(W.in === 'ridge' ? h : 0, rampAt(S.x, S.y)); S.speed += (to - S.speed) * (1 - Math.exp(-q * dt));
  const Q = G.ramps.find(r => S.y > r[0] - r[1] + LIP.from && S.y <= r[0] + 0.01);
  if (!Q) { if (W.onto && S.y < W.onto[0] - W.onto[1]) W.onto = null; } else {
    const [lip, , , mid, half] = Q, d = S.x - mid, e = Math.sign(d) || 1, foot = half + 2 * LIP.rail + LIP.lean * rampAt(mid, S.y); if (!W.onto || W.onto[0] !== lip) W.onto = [lip, Q[1], Math.abs(d) <= half ? 1 : 0];
    if (W.onto[2] ? Math.abs(d) > half - LIP.rail : Math.abs(d) < foot) { S.x = mid + e * (W.onto[2] ? half - LIP.rail : foot); if (S.vx * e > 0 === !!W.onto[2]) S.vx = 0; }
  }
  if (!(W.onto && W.onto[2])) for (const [x, y, i] of POLES) { const d = S.x - x, to = y - S.y, lip = i % 4 < 2, e = lip ? Math.sign(x - 50) : Math.sign(d) || 1; if (to > -2 && to < (lip ? 36 : 26) && e * d < 3.8 && e * d > (lip ? -10 : -1)) S.vx = e * Math.max(e * S.vx, (3.8 - e * d) * S.speed / Math.max(3, to)); }
  { const d = S.x - PASS.x, e = Math.sign(d), to = PASS.y - 14 - S.y, over = e * d - PASS.w / 2 + 6; if (over > 0 && to > 0 && to < PASS.foot) S.vx = -e * Math.max(-e * S.vx, over * S.speed / Math.max(4, to)); }
  const y = G.leaps[W.leap]; if (y == null) { W.tap = null; return; } const last = y === G.lip;
  if (!W.tap || W.tap.y !== y) W.tap = askTap('kite', y, { late: 0, own: 0.04 });
  if (S.y < y) return; tapSettled(S); const on = W.onto && W.onto[0] === y && W.onto[2]; W.up = Math.max(W.up, rampAt(S.x, y));
  const tap = W.tap.t != null;
  if (last) return leap(S, W, ev, tap ? LIP.more : 0, LIP.least, tap);
  if (!on) { W.tap = null; W.leap++; return; } leap(S, W, ev, 0, 0, tap);
}
function leap(S, W, ev, more, least, tap) {
  const roll = !tap && !least, T = roll ? till(W.up, 0, LIP.drop) : Math.max(least, airOf(W.pow) + more + (FLY.place[W.leap] || 0)) + HIGH.pop * Math.max(0, W.hi) * (1 + W.dug); W.leap++;
  W.fly = { at: S.time, T, y: S.y, x: r1(S.x), pow: W.pow, loop: roll ? 1 : 0, roll, v: Math.max(S.speed + (roll ? 0 : lerp(...FLY.more, W.pow) + HIGH.flung * Math.max(0, W.hi) * (0.5 + 0.5 * W.dug)), W.leap > 2 ? LIP.fast : 0), late: tap ? 0 : S.time }; W.vz = roll ? 0 : FLY.weight * T / 2 - W.up / T; S.air = T; S.flight = { air: T, zone: null, jump: true }; W.st = 'fly';
  if (!roll) { S.jumps = (S.jumps || 0) + 1; ev.push({ jump: { x: r1(S.x), y: r1(S.y), half: 9 } }); } say(W, S, roll ? 'roll' : 'leap', r1(T), r1(S.x), r1(S.y)); W.tap = askTap('loop', 1e6, { early: 1e6, late: 9, own: -99, quiet: true });
}
const till = (h, vz, g = FLY.weight) => (vz + Math.sqrt(vz * vz + 2 * g * Math.max(0, h))) / g;
const ROOFS = Math.max(...G.houses.map(q => q[1])) + 4;
function fly(S, W, dt, ev, down) {
  const f = W.fly; if (W.tap) W.tap.quiet = !!f.loop || W.vz > 6 || W.up < 3;
  if (W.tap && W.tap.t != null) {
    if (!W.tap.quiet) tapSettled(S); W.tap = askTap('loop', 1e6, { early: 1e6, late: 9, own: -99, quiet: true });
    if (f.late && S.time - f.late < LIP.late) { if (f.roll) { S.jumps = (S.jumps || 0) + 1; f.v += lerp(...FLY.more, f.pow); f.roll = false; f.loop = 0; } f.late = 0; W.vz += FLY.weight * Math.max(0.3, airOf(f.pow) + (W.leap > 2 ? LIP.more : FLY.place[W.leap - 1]) - f.T) / 2; say(W, S, 'spring'); }
    else if (!f.loop && S.time - f.at > 0.22) { f.loop = 1; W.loops++; W.at.loop = S.time; W.at.dir = Math.sign(W.kx || S.vx) || 1; W.vz = Math.max(W.vz, 0) + FLY.weight * lerp(...FLY.loop, f.pow) / 2; f.v += 7 * f.pow; f.spent = 0.5;
      const g = FLY.weight * by(W, 'float'), T = Math.max(0.3, (f.y + FLY.far[W.leap - 1] - S.y) / f.v); W.vz = Math.min(W.vz, g * T / 2 - W.up / T); say(W, S, 'loop', r1(S.x), r1(S.y)); }
    S.air = till(W.up, W.vz); S.flight.air = S.time - f.at + S.air;
  }
  S.speed += (f.v - S.speed) * (1 - Math.exp(-5 * dt));
  const g = f.roll ? LIP.drop : FLY.weight * (S.y > G.lip && S.y < ROOFS ? Math.min(0.95, by(W, 'float')) : by(W, 'float')); W.vz -= g * dt; W.up = Math.max(0, W.up + W.vz * dt); f.top = Math.max(f.top || 0, W.up); const h = landAt(S.x, S.y); if (S.air > 0) { S.air = Math.max(1e-4, till(W.up - h, W.vz, g)); S.flight.air = S.time - f.at + S.air; }
  if (Math.abs(S.y - PASS.y) < 3 && W.up < PASS.high && !f.face) { const e = Math.sign(S.x - PASS.x); if (e * (S.x - PASS.x) > PASS.w / 2 - 1.5) { f.face = 1; S.x = PASS.x + e * (PASS.w / 2 - 1.5); S.vx = -e * 40; S.speed *= 0.6; f.v *= 0.7; W.pow = Math.max(PULL.least, W.pow * 0.6); say(W, S, 'face', r1(S.x + 3 * e), PASS.y, r1(W.up)); } }
  if (!f.boughs && S.time - f.at > 0.3) for (const [x, y, r, tall] of TREES) if (Math.abs(S.y - y) < 3 && Math.abs(S.x - x) < r + 2.2 && W.up < tall * 0.75) { f.boughs = 1; say(W, S, 'boughs', r1(S.x), r1(S.y), r1(W.up)); f.v = 20; W.vz = Math.min(W.vz, -22); break; }
  if (S.time - f.at < 0.5 && W.up < h + 0.5) W.up = h + 0.5;
  if ((W.up > h + 0.02 && S.air > 0.02) || S.time - f.at < 0.35) return;
  const far = S.y - f.y; W.flown.push([r1(f.y), r1(S.y), r1(f.top || 0)]); W.best = Math.max(W.best, far); W.pow = Math.max(PULL.least + 0.1, W.pow * (f.roll ? 1 : FLY.spend * (f.spent || 1))); W.fly = null; W.vz = 0; W.at.land = S.time; if (!f.boughs) S.speed += FLY.dive * W.pow; S.air = Math.min(S.air, 1e-4);
  say(W, S, 'land', r1(far), r1(S.x), r1(S.y), W.up > 1 ? 1 : 0); W.tap = null; W.up = h; W.st = 'ride'; if (f.boughs && down) { const v = Math.max(18, S.speed), m = { v, vn: v, square: 0.6, nx: 0, ny: -1, side: Math.sign(S.vx) || 1 }, o = { x: r1(S.x), y: r1(S.y), kind: 'tree' }, st = fallFrom(S, m, 0.8, 'tree', o.x, o.y, ev, {}); S.air = 0; S.flight = null; down(S, 'tree', null, null, st); ev.push({ fall: o, hit: st.hit }); fallen(S, W); }
}
