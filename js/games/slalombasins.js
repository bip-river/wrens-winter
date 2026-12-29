import { PICS, GATES, LAY as G } from './slalombasinslay.js';
import { M_PER_UNIT, distText } from './slalommeasure.js';
import { CHARGE, FLAT, RUSH, herdStep, moodsOf, near, newHerd, partsOf, struck } from './slalombison.js';
import { hitAnimal } from './slalomimpact.js';
import { Solids, gapTo, passes } from './slalomsolid.js';
import { makeLand, sheet } from './slalomweight.js';
export { G as LAYOUT, PICS, GATES };

const { abs, min, max, sign, hypot, PI, exp } = Math, TAU = PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const r1 = v => Math.round(v * 10) / 10;

export const SWELLS = G.swells, GEYSER = G.geyser, BIG = G.big, FIRST = SWELLS[0].y - SWELLS[0].lead, POOLS_END = G.end;
export const WATER = { near: 4, first: 8, gain: 0.05, most: 9, kick: 5, ease: 5, fall: 52 };
export const TOUCH = { reach: 0.8, full: 1.7, flat: 1.5, edge: [70, 240], dig: 3.5, slow: [54, 34], mire: 4, dry: 2, grab: 0.4, worse: 1.5, fresh: 2, bank: 26, pull: 9, jolt: 0.82, drag: 46 };
export const DIVE = { deep: 5, stop: 0.2, least: 7, far: 16, under: 0.36, rise: 0.6, wade: 11, out: 0.75, swim: 14, most: 2.6 };
export const SWELL = { ride: 0.74, near: 0.28, side: [20, 26], up: [2, 6], high: 21, steer: 6, most: 44, push: 12, kick: [0, 9], round: 0.8, meet: 3.2, burst: 0.42, soon: 2.6, low: 0.07, fade: 4, ease: 4, calm: 64, slow: 3 };
export const BOWL = { open: 100, pull: 46, lean: 0.16, run: 62, high: 0.93, clear: 0.09, low: 0.6, side: [6, 21], up: [2, 5], kick: [0, 22], pace: 0.3, wet: 0.3, shut: 0.8 };
export const FLIGHT = { high: [58, 80], lift: 44, full: 14, hurry: 0.16, from: [5, 20], rise: 1.65, pace: [58, 68], gain: 16, steer: 2.6, most: 44, turn: 6, at: [-2, 6, 16, 30, 43, 53], sink: [105, 98, 86, 70, 41, -4], skim: 9, short: 45, land: 1, run: 1.24 };
export const ROLL = { level: 0, pull: 16, run: 0.45, back: 0.58, push: 40, most: [-0.2, 0.3], fall: 165, hop: 5, light: 0.55, heavy: 1.3, thump: 22, thud: 1.8 };

const raw = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i); return a; };
const HILL = G.hill, HB = raw(HILL.b), DB = raw(BIG.b), DEEP = 128;
export const wayX = y => { const u = clamp(y / 4, 0, G.way.length - 1.001), k = Math.floor(u); return lerp(G.way[k], G.way[k + 1], u - k); };
export const chX = y => { const u = clamp((y - BIG.ch0) / 8, 0, BIG.ch.length - 1.001), k = Math.floor(u); return lerp(BIG.ch[k], BIG.ch[k + 1], u - k); };
const four = (A, q, x, y, f) => { const u = clamp((x - q.x0) / q.st, 0, q.w - 1.001), v = clamp((y - q.y) / q.st, 0, q.h - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * q.w + i; return lerp(lerp(f(A[k]), f(A[k + 1]), a), lerp(f(A[k + q.w]), f(A[k + q.w + 1]), a), b); };
const HQ = { ...HILL, y: HILL.y0 };
export const swR = (q, x, y) => hypot(x - q.x, (y - q.y) * 1.08) / q.R;
const BOWLS = SWELLS.filter(q => q.H < 0);
export const shoreAt = (x, y) => { let d = shore0(x, y); for (const q of BOWLS) if (abs(y - q.y) < 1.6 * q.R) d = max(d, (q.mid - swR(q, x, y)) * q.R); return d; };
const shore0 = (x, y) => (y > HILL.y0 && y < HILL.y0 + (HILL.h - 1) * HILL.st ? four(HB, HQ, clamp(x, 0, 100), y, v => (v - 128) / 4) : -32);
export const poolAt = (x, y) => shoreAt(x, y) > 0;
export const VENTS = G.vents.map(([x, y, side]) => ({ x, y, side }));
export const inAt = (x, y) => (y < BIG.y || y > BIG.y + (BIG.h - 1) * BIG.st ? -9 : four(DB, BIG, x, y, v => v - 64));
const RQ = G.rolls, ROWS = Math.round(2368 / RQ.d), PTS = new Float32Array(ROWS * RQ.n), HILLS = RQ.b.map(([y, n, b]) => { const A = raw(b), k = Math.round((y - RQ.y0) / RQ.d) * RQ.n; for (let i = 0; i < A.length; i++) PTS[k + i] = A[i] / RQ.q; return [y - 2 * RQ.d, y + (n + 1) * RQ.d]; });
const rolled = sheet({ P: PTS, n: RQ.n, x0: RQ.x0, y0: RQ.y0, d: RQ.d });
export const HILL_AT = y => HILLS.some(([a, b]) => y > a && y < b);
export const riseAt = (x, y) => (HILLS.some(([a, b]) => y > a && y < b) ? rolled(x, y) : 0);
const ALLSW = [...SWELLS, GEYSER];
export const lieAt = (x, y) => { for (const q of BOWLS) if (abs(y - q.y) < q.R) { const r = swR(q, x, y); if (r < 1) return bowlAt(q, r); } return riseAt(x, y); };
const bowlAt = (q, r) => { const t = clamp((r - q.mid) / (1 - q.mid), 0, 1) ** 1.25; return q.H * (1 - t * t * (3 - 2 * t)); };
export const swellAt = (W, i, x, y) => { const q = ALLSW[i], r = swR(q, x, y); return r >= 1 ? 0 : q.H < 0 ? (W.b[i] ? bowlAt(q, r) : 0) : q.H * W.u[i] * (1 - r * r) ** 1.35 * (1 + 0.25 * r * r); };
export const groundAt = (W, x, y) => { for (let i = 0; i < ALLSW.length; i++) { const q = ALLSW[i]; if (abs(y - q.y) < q.R && (W.u[i] > 0 || q.H < 0)) return swellAt(W, i, x, y); } return 0; };

let here = null; const land = makeLand({ high: (x, y) => riseAt(x, y) + (here ? groundAt(here, x, y) : 0), slope: (x, y) => [(riseAt(x + 1.5, y) - riseAt(x - 1.5, y)) / 3, (riseAt(x, y + 1.5) - riseAt(x, y - 1.5)) / 3], ...ROLL });
export const rollPull = land.pull;

export function lay(S, P, L) {
  S.fast = (S.fast || 0) + (P.fast ?? 0);
  S.world = { kind: 'basins', hops: 0, ev: [], top: 1, up: 0, vz: 0, eye: 0, eyeV: 0, ownEye: true, named: { x: 50 }, mode: 'water', sink: 0, hold: 0, held: 0, dive: null, toss: null, shave: 0, run: 0, best: 0, deep: 0, pace: 1, v: VENTS.map(() => 0), u: ALLSW.map(() => SWELL.low), b: ALLSW.map(() => 0), n: 0, rode: ALLSW.map(() => 0), land: land.fresh({}), wet: 0, dips: 0, back: 0, bison: newHerd(G.herd || []) };
  const put = q => L.gate(q.x, q.y - L.y, q.w);
  L.part('water', 'Between the hot pools'); G.gates.filter(q => q.y < POOLS_END).forEach(put);
  L.part('swell', 'The ground swells', FIRST); G.gates.filter(q => q.y > POOLS_END && q.y < GEYSER.y).forEach(put);
  L.part('over', 'Over the rainbow', GEYSER.y - GEYSER.lead); G.gates.filter(q => q.y > GEYSER.y).forEach(put);
  for (const [x, y, , , r] of G.trees) if (r && x > 1 && x < 99 && y > 6) S.obs.push({ x, y, r, kind: 'tree', edge: 1 }); for (const [x, y, a] of [...(G.springs || []), ...(G.cups || []).filter(q => q[0] + q[2] > 6 && q[0] - q[2] < 94 && q[0] > -6 && q[0] < 106)]) S.obs.push({ x, y, r: a * 0.72, kind: 'rock', edge: 1 });
  S.obs.sort((a, b) => a.y - b.y);
}

export const WAY = { ahead: 6, look: 0.09 };
export function path(S) {
  const W = S.world, y = S.y + WAY.ahead + (S.speed || 40) * WAY.look;
  if (W.mode === 'fly' || S.y > GEYSER.y) { if (S.y < BIG.y1 - 20) return chX(y + 8); const g = S.gates[S.next]; return g ? g.x : 50; }
  return wayX(y);
}
export const keepsThumb = () => true;
export const flown = (S, y) => y > GEYSER.y && y < BIG.y1 && S.y < BIG.y1;
export const spot = () => GEYSER.y - GEYSER.lead - 60;
export function words(S) {
  const W = S.world, y = S.y;
  if (y < POOLS_END) return [W.wrung && S.time - W.wrung < 4 ? 'On the water, keep your skis flat and get off it. Turn there and it trips you.' : 'Ski on the blue ice at a pool’s edge. The pool goes off behind you and throws you on.', { x: wayX(y + 50), y: y + 50 }];
  if (y < GEYSER.y - 40) { const q = SWELLS.find(q => q.y > y); if (q) return [q.H < 0 ? 'Ride low round the side of the bowl, just over the water. Its pool goes off behind you and slings you out.' : 'Cross its top on the side you want to go, and it throws you that way. Choose before you’re up.', { x: q.x, y: q.y }]; return [stored(S.world) > 1 ? `Straight over the top. ${stored(S.world)} pools are pushing under it.` : 'Straight over the top, for the highest throw. Every pool you set off in a row makes it higher.', { x: GEYSER.x, y: GEYSER.y }]; }
  if (y < BIG.y1) return ['Stay over the deep blue. That’s where the warm air holds you up.', { x: chX(y + 60), y: y + 60 }];
  return null;
}
export function afresh(S) {
  const W = S.world, y = S.y;
  W.bison = newHerd(G.herd || [], W.moods); Object.assign(W, { mode: y > BIG.y1 ? 'home' : y > POOLS_END ? 'swell' : 'water', wet: 0, vz: 0, sink: 0, hold: 0, held: 0, dive: null, toss: null, wheel: null, shave: 0, run: 0, pace: 1, grip: 1 }); VENTS.forEach((v, i) => { W.v[i] = y > v.y ? -1 : 0; }); ALLSW.forEach((q, i) => { const past = y > q.y; W.b[i] = past ? 0.01 : 0; W.u[i] = past ? 0 : rises(q, y); }); land.fresh(W.land); W.up = groundAt(W, S.x, y); W.eye = W.up + riseAt(S.x, y); W.eyeV = 0;
}
export const FULL = 12;
export const quiet = S => { const W = S.world, went = new Set(W.ev.filter(e => e[1] === 'deep').map(e => e[2])), at = (x, y) => ({ k: 'pool', x: r1(x), y: r1(y) });
  return [...VENTS.filter((v, i) => W.v[i] < 0).map(v => at(v.x, v.y)), ...SWELLS.map((q, i) => [q, i]).filter(([q, i]) => q.H < 0 && q.y + q.R < S.y && !went.has(i)).map(([q]) => at(q.x, q.y - q.R))]; };
export const row = S => { const W = S.world; return W.run > 1 && W.mode === 'water' && S.time < W.set + 1.5 ? `${W.run} in a row` : W.far && S.time < W.set + 2.8 ? (W.dry ? `Dry across, ${distText(W.high * M_PER_UNIT)} up` : 'Into the shallows') : 0; };
export const tally = (S, most) => { const n = stored(S.world); return { label: 'Geyser pools', n, text: `${n} of ${MOST}`, best: most > n ? `${most} of ${MOST}` : '' }; };

const say = (W, S, ...e) => W.ev.push([S.time, ...e]);
const shove = (S, m) => { S.x = clamp(S.x + m, 4, 96); S.tx = clamp(S.tx + m, 4, 96); S.carry = (S.carry || 0) + m; };
const stumble = (S, side, ev) => { S.stumble = { at: S.time, side }; S.flow = 0; ev.push({ wobble: true, scrape: true }); };
const rises = (q, y) => { const t = (y - (q.y - q.lead)) / (q.lead - q.R * 0.55); return t <= 0 ? SWELL.low : lerp(SWELL.low, 1, ss(t)) + 0.1 * clamp((y - q.y + q.R) / q.R, 0, 1); };
const hold = (S, T) => { S.air = T; S.flight = { air: T, zone: null }; };

export function step(S, dt, ev = [], down = null) {
  const W = S.world; if (!S.started || S.ended) return; bison(S, W, dt, ev, down);
  if (S.down > 0) { W.laid = 1; { const i = ALLSW.findIndex(q => abs(S.y - q.y) < q.R * 1.2 && swR(q, S.x, S.y) < 1.25); if (i >= 0) W.spent = i + 1; } W.up = groundAt(W, S.x, S.y); W.vz = 0; W.wet = 0; W.top = 1; W.sink = 0; W.hold = 0; W.grip = 1; land.fresh(W.land); const v = W.eyeV; if (W.dive) wading(S, W); else if (W.toss) flung(S, W, ev, down); else if (S.fall) { if (!S.fall.dry) stops(S, W); if (S.time - S.fall.at < S.fall.t + 0.5 * (S.fall.up || 1)) S.rise = aside(S, W); }
    if (W.toss) { const w = 5.5; W.eyeV = v + (w * w * (TOSS.eye * W.up + riseAt(S.x, S.y) - W.eye) - 2 * w * v) * dt; W.eye += W.eyeV * dt; } return; }
  W.toss = null; if (W.dive) { W.dive = null; W.wrung = S.time; } if (W.laid) { W.laid = 0; W.again = S.time; }
  W.drive = 0; let drag = 1; W.top = 1; W.grip = 1;
  if (S.time - (W.felled ?? -9) < 5) { const most = 5 + 1.05 * S.speed; S.vx = clamp(S.vx, -most, most); }
  if (!(S.air > 0) && W.mode !== 'fly') round(S, dt);
  swellUp(S, W, dt); weigh(S, W, dt, ev);
  if (W.mode === 'fly') fly(S, W, dt, ev, down);
  else {
    const h = groundAt(W, S.x, S.y);
    if (S.air > 0) loft(S, W, h, dt, ev);
    else if (S.y < POOLS_END + 6) drag = water(S, W, h, dt, ev, down);
    else { drag = swell(S, W, h, dt, ev, down) * W.pace; W.pace += (1 - W.pace) * min(1, SWELL.ease * dt); if (S.y < SWELLS[0].y) S.speed -= max(0, S.speed - SWELL.calm) * min(1, SWELL.slow * dt); }
    if (S.y > POOLS_END && W.mode === 'water') W.mode = 'swell';
    if (W.mode === 'home') drag = shallows(S, W, dt, ev, down);
    W.top = drag;
  }
  if (S.air > 0 || W.mode === 'fly' || W.wet) W.land.top = 1; else { land.run(S, W.land, dt); W.top *= W.land.top; }
  { const w = W.mode === 'fly' ? 6.5 : 7, z = W.up + riseAt(S.x, S.y) + 0.5 * W.land.up; W.eyeV += (w * w * (z - W.eye) - 2 * w * W.eyeV) * dt; W.eye += W.eyeV * dt; }
}
function weigh(S, W, dt, ev) {
  const L = W.land; if (S.air > 0 || W.mode === 'fly') { L.gz = L.vz = null; L.up = 0; L.press *= Math.exp(-dt / 0.16); return; }
  const n = ev.length, was = L.up; here = W; land.weigh(S, L, dt, ev, !!W.wet || groundAt(W, S.x, S.y) > 0.3); here = null; W.grip = L.grip;
  if (L.up > 0 && !(was > 0)) L.off = S.time; if (L.up > 0 && L.off != null && S.time - L.off > 0.05) { L.off = null; say(W, S, 'crest', r1(S.x), r1(S.y)); } if (ev.length > n) say(W, S, 'thud', r1(S.x), r1(S.y), r1(ev[n].thump));
}
function heavy(W, hit, ev) { const L = W.land; land.fresh(L); L.press = min(1, hit / 80); L.load = min(2.2, 1 + hit / 45); if (hit > ROLL.thump) ev.push({ thump: hit }); }
function loft(S, W, h, dt, ev) {
  if (W.cast != null) { W.cast *= Math.exp(-SWELL.fade * dt); S.tx = clamp(S.tx - (S.vx - W.cast) * dt, 4, 96); const want = W.cast + clamp((S.tx - S.x) * SWELL.steer, -SWELL.most, SWELL.most); S.vx += (want - S.vx) * min(1, 7 * dt); }
  const j = W.cast == null ? -1 : SWELLS.findIndex((q, j) => !W.rode[j] && !W.b[j] && S.y < q.y - 2 && swR(q, S.x, S.y) < 0.8);
  W.vz -= WATER.fall * (j < 0 ? 1 : SWELL.meet) * dt; W.up += W.vz * dt; W.top = 1; if (W.up > h) { S.air = max(S.air, 0.1); return; }
  heavy(W, -W.vz * ROLL.thud, ev); W.up = h; W.vz = 0; S.air = min(S.air, 1e-6); W.cast = null; W.landed = S.time; say(W, S, 'down', r1(S.x), r1(S.y), r1(h), poolAt(S.x, S.y) ? 1 : 0);
}
export function mixes(S, r) { const W = S.world; W.moods = moodsOf(G.herd, r); W.bison = newHerd(G.herd, W.moods); }
const POST = 0.7, CUPS = G.cups || [], LAND = { solids: new Solids([...G.trees.map(t => [t[0], t[1], t[4]]), ...G.gates.flatMap(q => [[q.x - q.w / 2, q.y, POST], [q.x + q.w / 2, q.y, POST]]), ...CUPS.map(([x, y, a, b]) => [x, y, max(a, b / 0.72)]), ...(G.springs || []).map(([x, y, a]) => [x, y, a])]), wet: (x, y) => (y > BIG.y - 8 ? inAt(clamp(x, -39, 139), y) > -2 : shoreAt(x, y) > -1.6) };
export const bisonLand = LAND;
export const RUN = { floor: 7, least: 26, clear: 1.6 };
export const TOSS = { off: 1, turn: [0.14, 0.07], long: 14, back: 9, hook: 0.12, high: [20, 30], g: 66, his: 0.3, hers: 0.22, far: [13, 36], slide: [5, 0.45], room: 5, up: 1.5, fore: 3, eye: 0.55 };
const lying = (S, W) => (W.dive || (S.down > 0 && W.toss && W.toss.wet) || W.mode === 'fly' || !(S.time - (W.felled ?? -9) < RUN.clear) ? null : S.down > 0 && W.toss && S.time < W.toss.at + S.fall.t ? [W.toss.x2, W.toss.y2] : [S.x, S.y]);
function bison(S, W, dt, ev, down) {
  if (S.down > 0) W.felled = S.time; const out = S.guess || S.down > 0 || S.air > 0 || !!W.dive || W.mode === 'fly' || S.time - (W.felled ?? -9) < RUN.clear;
  herdStep(W.bison, { x: S.x, y: S.y, vx: S.down > 0 ? 0 : S.vx, v: S.down > 0 ? 0 : S.speed, out, lies: lying(S, W) }, S.time, dt, LAND, (i, what) => say(W, S, 'bison', i, what), (i, e) => {
    if (out || S.down > 0 || S.time - (W.butted ?? -9) < 1) return; W.butted = S.time; const v = e.v, vx = Math.sin(e.a) * v, vy = Math.cos(e.a) * v * FLAT, ran = v > RUN.least, P = partsOf(e), off = q => hypot(q[0] - S.x, q[1] - S.y), at = P.reduce((a, q, j) => (off(q) < off(P[a]) ? j : a), 0), [px, py] = P[at], n = off(P[at]) || 1;
    const k = hitAnimal(S, 'bison', { x: px, y: py }, ev, ran ? { vx: S.vx + (S.x - px) / n * v, vy: S.speed + (S.y - py) / n * v, floor: 0.1 } : { vx, vy, floor: RUN.floor });
    const throws = down && (ran || (k.fall && at >= (e.s === CHARGE || e.s === RUSH ? 2 : TOSS.fore) && !(e.lies > 0.1)));
    say(W, S, 'butt', i, ran ? 1 : 0, r1(S.x), r1(S.y), r1(v)); if (throws) { const b = Math.atan2(S.x - e.x, (S.y - e.y) / FLAT) - e.a, da = Math.atan2(Math.sin(b), Math.cos(b)); if (abs(da) > TOSS.off) { W.wheel = { i, at: S.time, t: TOSS.turn[0] + TOSS.turn[1] * abs(da), a: e.a, da, v: max(e.v, 48), k, x: S.x + TOSS.back * Math.sin(e.a + da), y: S.y + TOSS.back * Math.cos(e.a + da) * FLAT, ex: e.x, ey: e.y, long: TOSS.long }; stumble(S, sign(S.x - e.x) || 1, ev); } else toss(S, W, e, i, ev, down, k); } if (e.guard || throws) struck(e, S.time); if (throws || !k.fall || !down) return;
    W.run = 0; W.pace = 1; W.wet = 0; W.hold = 0; W.held = 0; down(S, 'bison', { x: e.x, y: e.y, kind: 'bison' }, null, k); ev.push({ fall: { kind: 'bison', x: e.x, y: e.y }, hit: k.hit });
  });
  if (W.wheel) wheels(S, W, dt, ev, down);
  if (!out || S.guess || S.down > 0 || S.air > 0 || W.mode === 'fly') return;
  for (const e of W.bison) {
    if (abs(e.y - S.y) > 16) continue; const P = partsOf(e), [g, , ny] = P.map(p => gapTo(p, S.x, S.y)).reduce((a, q) => (q[0] < a[0] ? q : a)), into = 1.8 - g; if (into <= 0) continue;
    const left = S.x - min(...P.map(p => p[0] - p[2])), right = max(...P.map(p => p[0] + p[2])) - S.x; if (ny < 0) S.y += ny * FLAT * min(into, S.speed * dt); S.speed = max(8, S.speed - 80 * dt); const way = left < right ? -1 : 1; if (S.vx * way < 0) S.vx = 0; shove(S, way * min(into + 0.3, 60 * dt)); W.felled = max(W.felled, S.time - RUN.clear + 0.4);
  }
}
function wheels(S, W, dt, ev, down) {
  const w = W.wheel, e = W.bison[w.i], q = clamp((S.time - w.at) / w.t, 0, 1); if (S.down > 0 || S.air > 0 || !down) { W.wheel = null; return; }
  const near_ = 1 - Math.exp(-14 * dt); S.x += (w.x - S.x) * near_; S.y += (w.y - S.y) * near_; S.speed = 4; S.vx = 0; e.v = 6;
  e.a = w.a + w.da * ss(q); const s = Math.sin(e.a), c = Math.cos(e.a) * FLAT, k = ss(q); e.x = lerp(w.ex, S.x - w.long * s, k); e.y = lerp(w.ey, S.y - w.long * c, k);
  if (q >= 1) { W.wheel = null; e.v = w.v; toss(S, W, e, w.i, ev, down, w.k); struck(e, S.time); }
}
function toss(S, W, e, i, ev, down, k) {
  const T = TOSS, fast = clamp(e.v / 75, 0, 1), high = lerp(...T.high, fast) * (e.guard ? 1 : 0.85), v = T.g * (Math.sqrt(T.hook ** 2 / 4 + 2 * high / T.g) - T.hook / 2), z = v * T.hook / 2, air = T.hook + (v + Math.sqrt(v * v + 2 * T.g * z)) / T.g;
  const x0 = S.x, y0 = S.y, gate = S.gates[S.next], low = (gate ? gate.y : S.finish ?? 1e9) - 6, big = y0 > BIG.y, sin = Math.sin(e.a), cos = Math.cos(e.a) * FLAT, his = max(e.v, 20) * T.his, wx = (sin * his + S.vx * T.hers) * air, wy = (cos * his + S.speed * T.hers) * air, way = Math.atan2(wx, wy), far = clamp(hypot(wx, wy), ...T.far);
  const L = LAND.solids.near(y0 - 40, y0 + 60), herd = W.bison.flatMap(b => (abs(b.y - y0) > 70 || b === e ? [] : [b])), stop = clamp(e.v * e.v / 580, 3, 12), most = T.slide[0] * clamp(far / air / 18, 0.4, 1);
  const bad = (x, y, r) => max(0, 15 - hypot(x - e.x - sin * stop, (y - e.y - cos * stop) / FLAT)) + max(0, r - L.reduce((g, s) => min(g, gapTo(s, x, y)[0]), 99)) + max(0, r - herd.reduce((g, b) => min(g, near(b, x, y)), 99)) + max(0, 7 - x) + max(0, x - 93) + max(0, y - low) * 2 + (ALLSW.some((q, j) => !W.b[j] && swR(q, x, y) < 1.1) ? 9 : 0);
  const flags = S.gates.filter(q => abs(q.y - y0) < 70).flatMap(q => [q.x - q.w / 2, q.x + q.w / 2].map(x => [x, q.y])), hid = (x, y) => (flags.some(([a, b]) => x > a - 5 && x < a + 13 && y > b - 17 && y < b + 3) ? 7 : 0);
  const ways = new Map(), way0 = y => { const k = Math.round(y / 4) * 4; if (!ways.has(k)) ways.set(k, path({ ...S, y: k, world: W })); return ways.get(k); }, across = (x, y) => { const x3 = way0(y + 26); let n = 0; for (let j = 1; j <= 6; j++) if (depthAt(lerp(x, x3, j / 6), y + 26 * j / 6) > -1) n++; return n; };
  let best = 1e9, to = null; for (let a = 0; a <= 16; a++) for (const q of a ? [-1, 1] : [1]) for (let r = 0; r <= 8; r++) {
    const b = way + q * a * 0.19, f = far * (1.12 - 0.09 * r), ux = Math.sin(b), uy = Math.cos(b), x1 = x0 + ux * f, y1 = y0 + uy * f, x2 = x1 + ux * most, y2 = y1 + uy * most, d = depthAt(x1, y1), deep = (big ? 2 : 1) * DIVE.deep + 1, wet = d > 0 ? 1 : 0;
    const cost = hid(x2, y2) + a * 0.5 + abs(r - 1.3) * 0.5 + 12 * bad(x1, y1, T.room) + (wet ? 6 * max(0, deep - d) : 6 * max(0, 3.4 + d) + 6 * max(0, 2.6 + depthAt(x2, y2)) + 12 * bad(x2, y2, T.room)) + (L.some(s => s[2] > POST && passes(s, x0, y0, x1, y1) < 3) ? 5 : 0) + max(0, y0 - 5 - y1)
      + (wet ? 0 : 0.5 * (16 - snowTo(x2, y2, 16)) + 2.5 * across(x2, y2))
      + (e.y + cos * stop > y2 - 7 && e.y + cos * stop < y2 + 34 ? 0.5 * max(0, 15 - abs(x2 - e.x - sin * stop)) : 0);
    if (cost < best) { best = cost; to = { x1, y1, x2, y2, wet, a: b }; }
  }
  const side = sign(Math.sin(to.a)) || 1, over = fast > 0.35 ? 1.25 : 0.75, dice = n => { const q = Math.sin((S.seed || 1) * 12.9 + x0 * 7.1 + y0 * 0.37 + n * 3.3) * 43758.5; return q - Math.floor(q); };
  const his_ = [0.4, 1, 1.6].map(q => ({ ...e, x: e.x + sin * stop * q, y: e.y + cos * stop * q })), falls = n => {
    const f = min(far * 0.75, 11 + 8 * dice(n + 4)), a0 = to.a + side * (n ? -1 : 1) * (0.5 + 0.5 * dice(n + 2)); let low = 1e9, at = [0, 0]; for (let j = 0; j < 12; j++) { const b = a0 + (j % 2 ? -1 : 1) * Math.ceil(j / 2) * 0.5, x = Math.sin(b) * f, y = Math.cos(b) * f, c = j + (his_.some(b => near(b, x0 + x, y0 + y) < 9) ? 40 : 0) + (depthAt(x0 + x, y0 + y) > -2 ? 20 : 0) + (L.some(s => gapTo(s, x0 + x, y0 + y)[0] < 3) ? 20 : 0) + (hypot(x0 + x - to.x2, y0 + y - to.y2) < 7 ? 10 : 0); if (c < low) { low = c; at = [r1(x), r1(y)]; } } return at; };
  const loose = to.wet ? [] : ['ski', ...(dice(1) < 0.6 ? ['pole'] : [])].map((what, n) => ({ what, at: 0, off: (n ? -side : side) * 2, a: dice(n + 6), to: falls(n), air: 0.8 + 0.3 * dice(n + 8), high: 9 + 7 * dice(n + 9) }));
  W.toss = { at: S.time, by: i, x0, y0, x1: r1(to.x1), y1: r1(to.y1), x2: r1(to.x2), y2: r1(to.y2), a: to.a, side, wet: to.wet, over, air, hook: T.hook, v, high: r1(high), vx: S.vx * 0.6, vy: S.speed * 0.6, down: 0 };
  W.run = 0; W.pace = 1; W.wet = 0; W.hold = 0; W.held = 0; W.flings = (W.flings || 0) + 1; S.flight = null; const was = S.vx;
  down(S, 'bison', { x: e.x, y: e.y, kind: 'bison' }, null, { how: over > 1 ? 'tumble' : 'face', slide: 0, spin: 0, gear: loose, up: T.up, dx: 0, hit: k.hit || null, animal: k.animal || null });
  Object.assign(S.fall, { t: air + (to.wet ? 0 : T.slide[1]), vx: was, hard: true, dist: max(0.1, W.toss.y2 - y0), toss: W.toss }); S.fall.dx = (W.toss.x2 - x0) / S.fall.dist; S.down = S.fall.t + S.fall.up;
  ev.push({ fall: { kind: 'bison', x: e.x, y: e.y }, hit: k.hit }); say(W, S, 'toss', i, r1(high), side);
}
function flung(S, W, ev, down) {
  const K = W.toss, T = TOSS, e = S.time - K.at;
  if (e < K.air) {
    const q = e / K.air, m = q * (1 - q) ** 4 * K.air; S.x = lerp(K.x0, K.x1, q) + (K.vx - (K.x1 - K.x0) / K.air) * m; S.y = lerp(K.y0, K.y1, q) + max(0, K.vy - (K.y1 - K.y0) / K.air) * m;
    const t = e - K.hook; W.up = max(0, t < 0 ? 0.5 * K.v / K.hook * e * e : K.v * K.hook / 2 + K.v * t - 0.5 * T.g * t * t); S.air = 1e-3; return;
  }
  const first = !K.down; if (first) { K.down = S.time; S.air = 0; }
  if (K.wet) { if (!first) return; const n = S.falls; S.x = K.x1; S.y = K.y1; S.vx = (K.x1 - K.x0) / K.air; S.speed = (K.y1 - K.y0) / K.air; dive(S, W, [], down, 1, K); S.falls = n; ev.push({ sink: true }); return; }
  if (first) { (S.grooves = S.grooves || []).push({ x0: K.x1, y0: K.y1, x1: K.x2, y1: K.y2, how: S.fall.how }); say(W, S, 'lands', K.x1, K.y1, K.high); }
  const q = (e - K.air) / T.slide[1], b = clamp((e - K.air) / 0.24, 0, 1); if (q < 1) { S.x = lerp(K.x1, K.x2, q * (2 - q)); S.y = lerp(K.y1, K.y2, q * (2 - q)); } W.up = 0.055 * K.high * Math.sin(Math.PI * b);
  if (e < S.fall.t + 0.5 * S.fall.up) S.rise = aside(S, W);
}
const snowTo = (x, y, most) => { let n = 0; while (n < most && depthAt(x, y + n + 2) < -1.6) n += 2; return n; };
function stops(S, W) {
  const f = S.fall, L = [...LAND.solids.near(f.y - 4, f.y + f.dist + 14), ...W.bison.flatMap(b => (abs(b.y - f.y) < 40 ? partsOf(b) : []))].filter(s => gapTo(s, f.x, f.y)[0] > 1.8); f.dry = true;
  let far = 0, best = -1; for (let d = 0; d <= f.dist + 0.01; d += 0.5) {
    const x = clamp(f.x + f.dx * d, 4, 96), y = f.y + d; if (d > 0 && (depthAt(x, y) > -2.4 || L.some(s => gapTo(s, x, y)[0] < 1.6))) break;
    const room = clamp((roomAt(W, x, y)[1] - 4) / 10, 0, 1) * 12 + d; if (room >= best) { best = room; far = d; }
  }
  const was = f.t; f.dist = far; f.t = far > 0 && f.v > 0 ? 2 * far / f.v : 0; S.down = max(0, S.down + f.t - was);
  const g = S.grooves && S.grooves[S.grooves.length - 1]; if (g && g.y0 === f.y && g.x0 === f.x) { if (far > 0) { g.x1 = clamp(f.x + f.dx * far, 4, 96); g.y1 = f.y + far; } else S.grooves.pop(); }
}
const ASIDE = [5, 11], ROOM = 18;
function roomAt(W, x0, y) {
  const near = [...LAND.solids.near(y - 12, y + ROOM), ...W.bison.flatMap(b => (abs(b.y - y) < 26 ? partsOf(b) : []))], first = snowTo(x0, y, ROOM), most = lerp(...ASIDE, clamp((ROOM - first) / 8, 0, 1)), want = wayX(y + 8);
  let x = x0, room = 0, top = -1e9; for (const way of [1, -1]) for (let q = way > 0 ? 0 : 1; q <= 8; q++) {
    const to = clamp(x0 + way * most * q / 8, 6, 94); if (q && (depthAt(to, y) > -1.6 || near.some(s => passes(s, x0, y, to, y) < 1.8 && gapTo(s, to, y)[0] < gapTo(s, x0, y)[0]))) break;
    let n = snowTo(to, y, ROOM); while (n > 0 && near.some(s => passes(s, to, y, to, y + n) < 2.2)) n -= 2; const k = min(n, 14) * 3 - abs(to - want) * 0.6 - abs(to - x0) * 0.25; if (k > top) { top = k; x = to; room = n; }
  }
  return [x, room];
}
const aside = (S, W) => roomAt(W, S.x, S.y)[0];
export function line(S, pts) { let k = -1; pts.forEach((p, i) => { if (p.y < BIG.y && shoreAt(p.x, p.y) > 0.4) k = i; }); return k < 0 ? pts : pts.slice(k + 1); }
const RIMS = [...CUPS.map(([x, y, a, b]) => (b > a * FLAT + 0.5 ? [x, y - b + a * FLAT, x, y + b - a * FLAT, a] : [x, y, b / FLAT])), ...(G.springs || []).map(([x, y, a]) => [x, y, a * 0.75])], BLOCKS = new Solids([...RIMS, ...G.trees.map(t => [t[0], t[1], t[4]])]);
function round(S, dt) {
  for (const s of BLOCKS.near(S.y - 3, S.y + 3)) {
    const [g, nx, ny] = gapTo(s, S.x, S.y), into = 1.1 - g; if (into <= 0) continue;
    const way = S.x < 9 ? 1 : S.x > 91 ? -1 : abs(nx) > 0.12 ? sign(nx) : S.x < 50 ? 1 : -1; if (ny < 0) S.y += ny * FLAT * min(into, S.speed * dt); S.speed = max(8, S.speed - 60 * dt); if (S.vx * way < 0) S.vx = 0; shove(S, way * min(into + 0.3, 45 * dt));
  }
}
function water(S, W, h, dt, ev, down) {
  W.up = h; const d = shoreAt(S.x, S.y); if (touch(S, W, d, dt, ev, down, toPool(S))) return 1;
  const i = VENTS.findIndex((v, i) => !W.v[i] && S.y < v.y + 3), v = VENTS[i]; let close = 0;
  if (v && S.y > v.y - 17) { const near = -d < (i < 2 ? WATER.first : WATER.near) && (S.x - wayX(S.y)) * v.side > -2.4; if (near) { close = 1; if (W.hot !== i + 1) { W.hot = i + 1; say(W, S, 'boil', i); } } }
  W.shave += (close - W.shave) * min(1, 12 * dt);
  if (v && S.y > v.y + 1) {
    if (W.hot === i + 1) { W.v[i] = S.time; W.run++; W.best = max(W.best, W.run); W.set = S.time; S.speed += WATER.kick; say(W, S, 'vent', i, W.run, r1(S.x), r1(S.y)); } else { W.v[i] = -1; if (W.run) say(W, S, 'cold', i); W.run = max(0, W.run - 2); }
  }
  W.pace += (1 + WATER.gain * min(WATER.most, W.run) - W.pace) * min(1, WATER.ease * dt);
  return W.pace;
}
const toPool = S => () => (shoreAt(S.x + 2, S.y) > shoreAt(S.x - 2, S.y) ? 1 : -1);
function touch(S, W, d, dt, ev, down, toward) {
  const T = TOUCH, on = clamp((d + T.reach) / T.full, 0, 1), v = S.speed;
  if (on > 0 && !W.wet) { W.wet = 1; say(W, S, 'splash', r1(S.x), r1(S.y), 0); } else if (!on && W.wet) { W.wet = 0; say(W, S, 'out', r1(S.x), r1(S.y), 0); }
  if (!on) { W.hold = max(0, W.hold - T.dry * dt); W.sink = max(0, W.sink - 4 * dt); if (W.hold < 0.1) W.held = 0; return false; }
  const edge = clamp(((S.edgeA || 0) - T.edge[0]) / (T.edge[1] - T.edge[0]), 0, 1), slow = clamp((T.slow[0] - v) / (T.slow[0] - T.slow[1]), 0, 1);
  const fresh = (W.wrung && S.time - W.wrung < T.fresh) || (W.again && S.time - W.again < T.fresh); if (fresh) { const a = depthAt(S.x + 1, S.y) - depthAt(S.x - 1, S.y); S.x -= clamp(a * 2, -1, 1) * T.bank * on * dt; W.sink += (0.3 * on - W.sink) * min(1, 14 * dt); return false; }
  W.hold += on * (T.flat + T.dig * edge * clamp(v / 65, 0.5, 1.4) + T.mire * slow) * (W.held ? T.worse : 1) * dt; W.sink += (0.12 * on + 0.5 * ss(W.hold) - W.sink) * min(1, 14 * dt); S.speed = max(8, S.speed - T.drag * on * (1 + edge) * dt);
  if (W.hold > T.grab && !W.held) {
    const side = toward(); W.held = 1; W.grabs = (W.grabs || 0) + 1; S.speed *= T.jolt; S.vx += T.pull * side; if (W.run) W.run = max(0, W.run - 2);
    S.wob = { at: S.time, style: 'ski', side, amp: 1.1, dur: 0.9 }; S.flow = 0; ev.push({ wobble: true, scrape: true }); say(W, S, 'grab', side, r1(S.x), r1(S.y));
  }
  if (W.hold < 1 || !down) return false;
  dive(S, W, ev, down, d); return true;
}
export const depthAt = (x, y) => (y > BIG.y - 1 ? inAt(x, y) : shoreAt(x, y));
function dive(S, W, ev, down, d, from = null) {
  const D = DIVE, v = max(20, S.speed), m = hypot(S.vx, v), big = S.y > BIG.y ? 1 : 0, gate = S.gates[S.next], low = (gate ? gate.y : S.finish ?? 1e9) - 5, x0 = S.x, y0 = S.y; const run = from ? 3.4 : clamp(m * D.stop, D.least, D.far), ux = S.vx / m, uy = v / m; let go = run;
  go = min(go, max(3, (low - y0) / max(0.3, uy))); let x1 = clamp(x0 + ux * go, 5, 95), y1 = y0 + uy * go;
  const least = big ? 2 * D.deep : D.deep; if (depthAt(x1, y1) < least) { let top = -1e9; for (let k = 0; k <= 12; k++) for (const q of k ? [-1, 1] : [1]) for (let r = run; r > 3.5; r -= 1) { const a = Math.atan2(uy, ux) + q * k * 0.18, x = clamp(x0 + r * Math.cos(a), 5, 95), y = y0 + r * Math.sin(a), n = min(depthAt(x, y), least) * 4 - k - (run - r) * 0.3 - max(0, y - low - 3) * 9; if (n > top) { top = n; x1 = x; y1 = y; } } go = hypot(x1 - x0, y1 - y0); }
  { const q = BOWLS.find(q => swR(q, x1, y1) < q.mid * 1.5); if (q) { x1 = q.x + 0.3 * (x1 - q.x); y1 = clamp(q.y - 3.5, y0 + 0.5, max(y0 + 0.5, y1)); go = max(3, hypot(x1 - x0, y1 - y0)); } }
  let x2 = x1, y2 = y1, best = 1e9; for (let k = 0; k < 32; k++) { const a = TAU * k / 32, c = Math.cos(a), n = Math.sin(a); let r = 0; while (r < 90 && depthAt(x1 + c * r, y1 + n * r) > -1.6) r += 0.7; const x = x1 + c * r, y = y1 + n * r; if (r >= 90 || x < 5 || x > 95 || y > low) continue; const cost = r + (gate && [-1, 1].some(s => hypot(x - gate.x - s * gate.w / 2, y - gate.y) < 8) ? 9 : 0) + (W.bison.some(e => abs(e.y - y) < 40 && near(e, x, y) < 9) ? 30 : 0) + (LAND.solids.near(y - 4, y + 4).some(s => gapTo(s, x, y)[0] < 2.2) ? 14 : 0) + max(0, y1 - 3 - y) * 0.8 + abs(x - path({ ...S, x, y, world: W })) * 0.25; if (cost < best) { best = cost; x2 = x; y2 = y; } }
  const far = hypot(x2 - x1, y2 - y1), t1 = 2 * go / m, t2 = max(t1, 0.42) + D.under, t3 = t2 + D.rise, t4 = t3 + clamp((far - 2.4) / D.wade, 0.35, D.most), t5 = t4 + D.out;
  W.dive = { at: S.time, x0, y0, x1: r1(x1), y1: r1(y1), x2: r1(x2), y2: r1(y2), t: [t1, t2, t3, t4, t5], v: r1(m), big, deep: depthAt(x1, y1) > D.swim ? 1 : 0, toss: from }; W.dips++; W.run = 0; W.pace = 1; W.wet = 0; W.hold = 0; W.held = 0; S.air = 0; S.flight = null;
  const vx = S.vx; down(S, 'pool', null, x2, { how: 'dive', slide: 0, spin: 0, gear: [], up: 1, dx: 0, hit: null }); Object.assign(S.fall, { t: t1, up: t5 - t1, vx, hard: false, dive: W.dive }); S.down = t5;
  ev.push({ fall: { kind: 'pond', x: r1(x0), y: r1(y0) }, sink: true }); say(W, S, 'dive', r1(x1), r1(y1), W.dive.v, big);
}
function wading(S, W) {
  const K = W.dive, e = S.time - K.at, [t1, , t3, t4, t5] = K.t; let x, y;
  if (e < t3) { const q = clamp(e / t1, 0, 1), p = q * (2 - q); x = lerp(K.x0, K.x1, p); y = lerp(K.y0, K.y1, p); }
  else { const d = hypot(K.x2 - K.x1, K.y2 - K.y1) || 1, last = min(0.9, 2.4 / d), q = clamp((e - t3) / (t4 - t3), 0, 1), s = q + 0.35 * Math.sin(TAU * q * max(1, Math.round((t4 - t3) / 0.5))) / (TAU * max(1, Math.round((t4 - t3) / 0.5))), p = lerp(0, 1 - last, clamp(s, 0, 1)) + last * ss((e - t4) / ((t5 - t4) * 0.7)); x = lerp(K.x1, K.x2, p); y = lerp(K.y1, K.y2, p); }
  S.x = x; S.y = y; W.eyeV = 0;
}
function swellUp(S, W, dt) {
  for (let i = 0; i < ALLSW.length; i++) {
    const q = ALLSW[i]; if (S.y < q.y - q.lead - 5) break;
    if (W.b[i]) { W.u[i] = max(-0.25, W.u[i] - 5 * dt); continue; }
    if (!W.hum || W.hum < i + 1) { if (S.y > q.y - q.lead) { W.hum = i + 1; say(W, S, 'rise', i); } }
    W.u[i] = min(W.u[i] + SWELL.soon * dt, max(W.u[i], rises(q, S.y)));
    if (q.H < 0) { if (S.y > q.y - BOWL.open) { W.b[i] = S.time; say(W, S, 'cave', i); } continue; }
    if (i < SWELLS.length && S.y > q.y + q.R * SWELL.burst) { W.b[i] = S.time; if (S.collect) S.collect.items = S.collect.items.filter(p => !(p.y < S.y - 2 && swR(q, p.x, p.y) < 1)); say(W, S, 'burst', i, W.rode[i]); }
  }
}
const onDome = (W, h, x, y) => h > 0.4 && !(shoreAt(x, y) > 0.6 && ALLSW.some(q => abs(y - q.y) < q.R && swR(q, x, y) > 0.66));
function swell(S, W, h, dt, ev, down) {
  W.up = h; let drag = 1; const b = SWELLS.findIndex((q, i) => q.H < 0 && W.b[i] && swR(q, S.x, S.y) < 1); if (b >= 0) return bowl(S, W, b, dt, ev, down); if (touch(S, W, onDome(W, h, S.x, S.y) ? -9 : shoreAt(S.x, S.y), dt, ev, down, toPool(S))) return 1; const i = ALLSW.findIndex(q => S.y < q.y + q.R * 0.5 && S.y > q.y - q.R); 
  if (S.y > GEYSER.y - 90 && S.y < BIG.y0) { const d = S.x - GEYSER.x, far = lerp(34, 15, ss((S.y - GEYSER.y + 90) / 80)); if (abs(d) > far) { shove(S, -sign(d) * min(abs(d) - far, 40 * dt)); if (S.vx * d > 0) S.vx *= 1 - min(1, 10 * dt); } }
  if (S.y > GEYSER.y - 4 && S.y < BIG.y0 && W.mode === 'swell' && (abs(S.x - GEYSER.x) < GEYSER.R || S.y > BIG.y0 - 5)) { launch(S, W, ev); return 1; }
  if (i < 0 || W.b[i] || W.spent === i + 1) return 1;
  const q = ALLSW[i], d = S.x - q.x, r = swR(q, S.x, S.y); if (r > 1.15) return 1;
  if (r < 1) shove(S, SWELL.push * clamp(d / q.R / 0.5, -1, 1) * W.u[i] * dt);
  if (S.y < q.y - 1 || W.met === i + 1) return W.met === i + 1 && !W.rode[i] ? SWELL.round : r > SWELL.ride + 0.05 && S.y > q.y - q.R * 0.4 ? SWELL.round : 1;
  if (i === SWELLS.length) return 1;
  W.met = i + 1; const k = abs(d) / q.R; if (k > SWELL.ride) { say(W, S, 'round', i, sign(d), r1(S.x), r1(S.y)); return SWELL.round; }
  const s = k < q.mid ? 0 : sign(d), v = s * lerp(...SWELL.side, clamp((k - 0.25) / 0.4, 0, 1)) * ss(k / max(SWELL.near, q.mid * 1.5)); W.rode[i] = S.time; W.n++; W.cast = v; S.vx = v; W.vz = lerp(lerp(...SWELL.up, clamp(h / q.H, 0, 1)), SWELL.high, ss(1 - (k - q.mid) / 0.1)); hold(S, 0.5); S.speed += lerp(...SWELL.kick, clamp((h / q.H - 0.2) / 0.75, 0, 1)); S.jumps = (S.jumps || 0) + 1;
  ev.push({ jump: { x: r1(S.x), y: r1(S.y), half: 8 } }); say(W, S, 'throw', i, s, r1(S.x), r1(S.y), r1(h)); return drag;
}
function bowl(S, W, i, dt, ev, down) {
  const q = SWELLS[i], B = BOWL, r = swR(q, S.x, S.y); if (W.into !== i + 1) { W.into = i + 1; W.low = 1; W.from = 0; W.dip = 0; }
  if (touch(S, W, (q.mid - r) * q.R, dt, ev, down, () => sign(q.x - S.x) || 1)) return 1;
  const e = 0.8, gx = (swellAt(W, i, S.x + e, S.y) - swellAt(W, i, S.x - e, S.y)) / (2 * e), gy = (swellAt(W, i, S.x, S.y + e) - swellAt(W, i, S.x, S.y - e)) / (2 * e), v = min(1.2, S.speed / 60);
  if (W.wet) W.dip = 1; if (!(W.land.up > 0.3)) { const g = hypot(gx, gy), least = r < 0.94 && r > q.mid && g < B.lean ? B.lean * clamp((0.94 - r) / 0.08, 0, 1) : 0; shove(S, -(least ? sign(S.x - q.x) * least * abs(S.x - q.x) / (r * q.R) : gx) * B.pull * v * dt); S.speed -= gy * B.run * v * dt; }
  W.low = min(W.low, r); if (!W.from && S.y > q.y - 4) W.from = sign(S.x - q.x) || 1;
  if (S.y < q.y + q.R * B.shut || r < 0.8 || W.rode[i] || W.wet || W.spent === i + 1) return 1;
  if (W.low > B.high) { say(W, S, 'round', i, W.from, r1(S.x), r1(S.y)); return SWELL.round; }
  const m = clamp((B.high - W.low) / (B.high - q.mid - B.clear), 0, 1), k = W.dip ? B.wet : ss((m - 0.1) / 0.85), s = -W.from; W.rode[i] = S.time; W.n++; W.pace = max(W.pace, 1 + B.pace * k); if (m > B.low && !W.dip) { W.deep++; W.set = S.time; say(W, S, 'deep', i, W.best + W.deep, r1(S.x), r1(S.y)); } W.met = i + 1; W.sling = r1(k * 10) / 10; W.cast = s * lerp(...B.side, k); S.vx += (W.cast - S.vx) * 0.7; W.vz = lerp(...B.up, k); hold(S, 0.4); S.speed += lerp(...B.kick, k); S.jumps = (S.jumps || 0) + 1;
  ev.push({ jump: { x: r1(S.x), y: r1(S.y), half: 8 } }); say(W, S, 'throw', i, s, r1(S.x), r1(S.y), r1(k)); return 1;
}
export const stored = W => W.best + W.deep, power = W => clamp(stored(W) / FLIGHT.full, 0, 1), MOST = VENTS.length + BOWLS.length;
function launch(S, W, ev) {
  const F = FLIGHT, q = clamp((F.from[1] - abs(S.x - GEYSER.x)) / (F.from[1] - F.from[0]), 0, 1);
  Object.assign(W, { mode: 'fly', h0: W.up, top0: lerp(...F.high, q) + F.lift * power(W) * lerp(0.5, 1, q), t: 0, q: r1(q), high: 0, by: 0 }); W.b[SWELLS.length] = S.time; hold(S, 9); S.jumps = (S.jumps || 0) + 1; ev.push({ jump: { x: r1(S.x), y: r1(S.y), half: 10, big: true } }); say(W, S, 'geyser', r1(S.x), r1(S.y), W.q);
}
export const sinkAt = d => { const F = FLIGHT, A = F.at; let k = 0; while (k < A.length - 1 && d > A[k + 1]) k++; return d <= A[0] ? F.sink[0] : k === A.length - 1 ? F.sink[k] : lerp(F.sink[k], F.sink[k + 1], (d - A[k]) / (A[k + 1] - A[k])); };
function fly(S, W, dt, ev, down) {
  const F = FLIGHT; W.t += dt; W.drive = 1; 
  S.tx = clamp(S.tx - S.vx * dt, 4, 96); S.vx += (clamp((S.tx - S.x) * F.steer, -F.most, F.most) - S.vx) * min(1, F.turn * dt);
  const D = inAt(S.x, S.y), p = clamp(W.t / F.rise, 0, 1), pace = S.y < BIG.y0 + 60 || S.y > BIG.y1 - 60 ? F.pace[1] : lerp(...F.pace, ss((D - 14) / 38)), fast = 1 + F.hurry * power(W); W.over = D; S.speed += clamp(pace * fast - S.speed, -F.gain * dt, F.gain * dt);
  if (p < 1) { const z = lerp(W.h0, W.top0, 1 - (1 - p) ** 2.2); W.vz = (z - W.up) / dt; W.up = z; } else { const far = BIG.y1 - F.short - S.y, want = -(S.y > BIG.y1 - 24 ? F.sink[0] : far > 0 ? min(sinkAt(D), max(2, (W.up - 3) * S.speed / far)) : sinkAt(D));
    W.vz += (want - W.vz) * min(1, 3 * dt); W.up += W.vz * dt; }
  W.high = max(W.high, W.up); if (W.up > 0) { S.air = max(S.air, 0.2); return; }
  W.up = 0; W.vz = 0; S.air = min(S.air, 1e-6); W.mode = 'home'; heavy(W, 90, ev); W.far = r1(S.y - GEYSER.y); W.set = S.time; W.dry = D < 1 ? 1 : 0; W.high = r1(W.high);
  if (W.dry) { S.speed *= F.land; say(W, S, 'dry', r1(S.x), r1(S.y), W.high); return; }
  W.wet = 1; S.speed *= 0.9; say(W, S, 'splash', r1(S.x), r1(S.y), 1); ev.push({ wobble: true }); W.hold = D > F.skim ? 1 : 0.1; if (W.hold >= 1 && down) dive(S, W, ev, down, D);
}
function shallows(S, W, dt, ev, down) { touch(S, W, inAt(S.x, S.y) - 0.5, dt, ev, down, () => (inAt(S.x + 2, S.y) > inAt(S.x - 2, S.y) ? 1 : -1)); return W.dry ? FLIGHT.run : 1; }

export const highUp = S => (S.world.up || 0) + riseAt(S.x, S.y) + S.world.land.up;
export const height = S => (S.air > 0 ? highUp(S) : 0), carried = S => (S.air > 0 ? 0 : highUp(S)), lookUp = S => S.world.eye || 0;
export const lifted = (S, x, y) => groundAt(S.world, x, y) + riseAt(x, y);
export const floor = S => (S.air > 0 && S.world.mode === 'fly' ? 0 : lifted(S, S.x, S.y));
const hops = S => S.world.land.up > 0.25;
export const over = S => (S.world.mode === 'fly' ? 130 : S.world.toss && S.world.up > 6 ? 26 : 0);
export const stands = S => !(S.air > 0) && !hops(S);
export const wet = S => !!S.world.wet || S.world.land.up > 0.6, knees = S => land.knees({ world: S.world.land }), skims = S => !!S.world.wet && !(S.down > 0);
export const green = S => !!(S.down > 0 && S.fall && S.fall.dive);
const WATERS = { sapphire: [0x8fdcdc, 0x1c7fb0], emerald: [0xa6cf9a, 0x1f8a80], opal: [0xa8e0de, 0x45aec0], ink: [0x93d8d4, 0x0f4f80], rust: [0x9fd6c0, 0x2a9cc0] };
const colorsAt = (x, y) => { let k = 'sapphire', d = 1e9; if (y < BIG.y - 8) (G.pools || []).forEach(([cx, cy, a, b], i) => { const e = hypot((x - cx) / a, (y - cy) / b); if (e < d) { d = e; k = (G.looks || [])[i]; } }); return WATERS[k] || WATERS.sapphire; };
const tint = (a, b, k) => [16, 8, 0].reduce((c, s) => c | Math.round(lerp(a >> s & 255, b >> s & 255, k)) << s, 0);
export function pool(S) {
  const W = S.world, K = S.down > 0 && W.dive; if (!K) return W.wet ? { z: 0.05 + 1.5 * W.sink, c: colorsAt(S.x, S.y)[0], see: 2 } : null;
  const e = S.time - K.at; if (e < 0.05 || e > lerp(K.t[3], K.t[4], 0.66)) return null; const d = depthAt(S.x, S.y); if (d < -1 && e > K.t[3]) return { z: 0, c: colorsAt(S.x, S.y)[0], see: 2.6, in: 1 };
  return { z: 0, c: tint(...colorsAt(S.x, S.y), ss(d / 9)), see: e < K.t[1] ? 6 : 4.4, in: 1 };
}
export const deep = S => { const K = S.down > 0 && S.world.dive; if (!K) return 0; const e = S.time - K.at; return e > 0.3 && e < K.t[1] ? 1 : e < K.t[3] && e > 0.3 ? 0.5 : 0; };
