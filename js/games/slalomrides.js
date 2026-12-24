import { layWorld } from './slalomworlds.js';
import { AIR, WIDE, creekY, r1 } from './slalomhill.js';
import { PIPE } from './slalompipe.js';
import { bankFoot } from './slalombank.js';
import { LEVELS } from './slalomlevel.js';

export const RIDE = {
  high: 0.62,
  hold: 520,
  catch: 4.6,
  fast: 1.22,
  off: 17,
  exit: 0.62,
  balance: false,
};
export const setRide = o => Object.assign(RIDE, o);

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const smooth = q => { q = clamp(q, 0, 1); return q * q * (3 - 2 * q); };

export const railX = (r, y) => r.x0 + (r.x1 - r.x0) * smooth((y - r.y0) / (r.y1 - r.y0)) + (r.bow || 0) * Math.sin(Math.PI * clamp((y - r.y0) / (r.y1 - r.y0), 0, 1)) ** 2;
export const railSlope = (r, y) => (railX(r, y + 0.5) - railX(r, y - 0.5));
export const railAhead = (S, reach = 34) => (S.rails || []).find(r => !r.used && r.y0 > S.y - 1 && r.y0 - S.y < reach);

export function railStep(S, dt, top, ev) {
  const r = S.rail;
  if (!r) return false;
  const off = S.tx - S.x;
  let drop = 0;
  if (RIDE.balance) {
    S.tip = (S.tip || 0) + ((S.tip || 0) * 1.7 + 0.75 * Math.sin((S.time - S.railAt) * 2.3 + r.y0) + clamp(off, -14, 14) * 0.22) * dt;
    if (Math.abs(S.tip) > 1) drop = Math.sign(S.tip);
  } else if (Math.abs(off) > RIDE.off) drop = Math.sign(off);
  S.speed += clamp(top * RIDE.fast - S.speed, -60 * dt, 34 * dt);
  const x0 = railX(r, S.y);
  S.y += S.speed * dt;
  S.x = railX(r, Math.min(S.y, r.y1));
  S.vx = railSlope(r, Math.min(S.y, r.y1)) * S.speed;
  S.tx = clamp(S.tx + S.x - x0, 3, WIDE - 3); S.carry = (S.carry || 0) + S.x - x0;
  S.x += (S.tip || 0) * 1.5;
  if (drop) {
    S.rail = null; S.railOff = S.time; S.x += drop * 2.4; S.vx += drop * 9; S.tip = 0;
    if (RIDE.balance) { S.speed *= 0.86; S.wob = { at: S.time, dur: 0.8, amp: 1, side: drop, style: 'rock', what: 'rail' }; S.stumble = { at: S.time, side: drop }; }
    ev.push({ railOff: r, side: drop });
    return false;
  }
  if (S.y >= r.y1) {
    S.rail = null; S.railOff = S.time; S.tip = 0; S.railed = (S.railed || 0) + 1; r.done = true;
    S.air = RIDE.exit; S.flight = { air: S.air, zone: null, side: true, rail: true };
    ev.push({ jump: r, railEnd: true });
  }
  return true;
}
export function railCatch(S, y0, ev) {
  for (const r of S.rails || []) {
    if (r.used || r.y0 <= y0 || r.y0 > S.y) continue;
    if (Math.abs(S.x - r.x0) > RIDE.catch) continue;
    r.used = true; S.rail = r; S.railAt = S.time; S.tip = 0;
    S.tx = S.x = r.x0;
    ev.push({ railOn: r });
  }
}
export function railPose(S) {
  if (!S.rail) return null;
  const e = S.time - S.railAt, k = smooth(e / 0.22), left = (S.rail.y1 - S.y) / Math.max(20, S.speed), b = smooth(left / 0.16);
  const dir = S.rail.x1 >= S.rail.x0 ? 1 : -1;
  return { skiA: dir * 1.25 * k * b, lead: -dir * 0.75 * k * b + (S.tip || 0) * 0.6, tuck: 0.35 * k, spread: 0.001, tip: S.tip || 0, dir };
}

export const SETTLED = {};
export const PLANS = {};
export const setPlan = (course, o) => { if (o) PLANS[course] = o; else delete PLANS[course]; };
export const planOf = S => (S.mode === 'course' && (PLANS[S.course] || SETTLED[S.course])) || null;
export const trying = S => S.mode === 'course' && !!PLANS[S.course];

const LAY = { 1: layWideOpen, 2: layBirchGlade, 3: layMetronome, 4: layLiftLine, 5: layGiant, 6: layFunnel, 12: layFirstLight };
export const WIDE_OPEN = {};
SETTLED[1] = WIDE_OPEN;
export const BIRCH_GLADE = { weave: 1, lane: 1, banks: 1, rail: 'birch', rolls: 0, clearing: 1, big: 0 };
SETTLED[2] = BIRCH_GLADE;

export const GOLDEN_LARCHES = { world: 'larches', level: 'blue' };
SETTLED[7] = GOLDEN_LARCHES;

export const DOWN_TO_THE_SEA = { world: 'sea', level: 'blue', over: [0, 10, 6, 1.8, -0.1] };
SETTLED[31] = DOWN_TO_THE_SEA;

export const THE_GLACIER = { world: 'glacier', level: 'double', over: [0, 8, 3.5, 0.4, -1.6] };
SETTLED[19] = THE_GLACIER;

export const METRONOME = { tick: 1, pipe: 7, gates: 1, rolls: 3, quick: 1 };
SETTLED[3] = METRONOME;

export const POWDER_BOWL = { world: 'bowl', level: 'blue' };
SETTLED[8] = POWDER_BOWL;

export const THE_GIANTS = { world: 'giants', level: 'black', over: [0, 8, 3.5, 1.2, 0] };
SETTLED[14] = THE_GIANTS;

export const FIRST_LIGHT = { sunrise: 1, early: 6, n: 24, flags: 0, swings: 6, leap: 1, open: 4, snow: 1, out: 6 };
SETTLED[12] = FIRST_LIGHT;

export const LIFT_LINE = { towers: 1, roof: 1, hut: 'half', air: 1.25, sweeps: 1, home: 6, station: 1, sky: 'late' };
SETTLED[4] = LIFT_LINE;

export const GIANT = { banks: 1, great: 2, long: 1, big: 1, race: 1, high: 0.5 };
SETTLED[5] = GIANT;

export const FUNNEL = { tight: 0.5, bends: 8, pace: 0.5, knock: 1, towers: 1, arch: 1, rams: 1 };
SETTLED[6] = FUNNEL;

export function layPlan(S, P) {
  const L = {
    gates: [], y: 0, parts: [],
    gate(x, dy, w = 27.5) { L.y += dy; const q = { n: L.gates.length + 1, x: r1(x), y: r1(L.y), w, state: 0 }; L.gates.push(q); return q; },
    part(id, name, y = L.y) { L.parts.push({ id, name, y: r1(y), n: L.gates.length }); },
  };
  S.rails = []; S.pipes = []; S.powders = []; S.herds = []; S.roofs = []; S.banks = []; S.stands = []; S.dye = []; S.canyons = [];
  if (P.level) { S.level = P.level; S.hitCost = LEVELS[P.level].pole; }
  (P.lay || (P.world ? layWorld : LAY[S.course]))(S, P, L);
  S.gates = L.gates; S.parts = L.parts;
  S.count = L.gates.length;
  S.gen.y = L.gates[L.gates.length - 1].y; S.gen.n = L.gates.length;
  if (!S.world) scatter(S, P);
}

const longBank = (S, x, y, side, long, rx = 19) => { S.patches.push({ kind: 'berm', long: true, x: r1(x), y: r1(y), rx, ry: long, side }); };

function layWideOpen(S, P, L) {
  S.fast = (S.fast || 0) + (P.fast ?? 3);
  L.part('first', 'First turns');
  L.gate(31, 70, 26); for (const x of [69, 31, 69]) L.gate(x, 68, 26);
  L.part('wider', 'Wider');
  for (const x of [30, 71, 28]) L.gate(x, 76, 25);
  L.part('glide', 'The glide');
  S.obs.push({ x: 82, y: r1(L.y + 62), r: 4.4, kind: 'tree', big: true });
  L.gate(62, 124, 26);
  L.part('field', 'The big sweeps');
  for (const x of [24, 77, 23, 75]) L.gate(x, 88, 28);
  L.part('fin', 'The finish');
  for (const x of [41, 67, 41]) L.gate(x, 56, 16);
}

function layBirchGlade(S, P, L) {
  S.fast = (S.fast || 0) + (P.fast ?? 4);
  L.part('weave', 'In among the birches');
  if (P.weave) { L.gate(36, 68, 18); for (const x of [64, 35, 65, 35]) L.gate(x, 51, 17); }
  else { L.gate(62, 70, 21); for (const x of [36, 62, 42]) L.gate(x, 58, 21); }
  L.part('lane', 'The birch lane');
  if (P.lane) {
    const y0 = r1(L.y + 26), len = 100 + 60 * (P.laneLong ?? 0.5), c = { y0, y1: r1(y0 + len), x0: 46, amp: 12 };
    S.lane = c;
    for (let y = y0, i = 0; y <= c.y1; y += 6.5, i++) for (const sd of [-1, 1]) {
      const v = Math.sin(i * 12.9 + sd * 4.1 + 2) * 43758.5453, h = v - Math.floor(v);
      S.obs.push({ x: r1(laneX(c, y) + sd * (12.2 + 1.6 * h)), y: r1(y + 2.4 * h), r: 1.6, kind: 'birch', lane: 2 });
      if (h > 0.35) S.obs.push({ x: r1(laneX(c, y) + sd * (17.5 + 5 * h)), y: r1(y + 3), r: 1.6, kind: 'birch', lane: 2 });
    }
    L.gate(laneX(c, y0 + len * 0.3), y0 + len * 0.3 - L.y, 16);
    L.gate(laneX(c, y0 + len * 0.78), len * 0.48, 16);
    L.y = c.y1 - 8;
  } else for (const x of [60, 36, 60]) L.gate(x, 58, 21);
  L.part('banks', 'The long bank');
  const nb = P.banks | 0, hl = 40 + 34 * (P.bankLong ?? 0.6);
  let side = 1;
  if (nb) for (let i = 0; i < nb; i++) {
    const g = L.gate(50 + side * 19, i ? hl * 2 + 10 : hl + 30, 24);
    longBank(S, 50 + side * 13, g.y + 2, side, hl); side = -side;
  } else for (const x of [36, 62]) L.gate(x, 58, 21);
  L.part('rail', 'The fallen birch');
  const sx = nb === 2 ? -1 : 1, a = L.gate(50 - sx * 8, nb ? hl + 40 : 58, 24);
  if (P.rail) {
    const len = P.railLong ?? 88, y0 = a.y + 24, x0 = a.x - sx * 2, x1 = x0 + sx * 24;
    S.rails.push({ x0: r1(x0), y0: r1(y0), x1: r1(x1), y1: r1(y0 + len), kind: P.rail });
    L.gate(railX(S.rails[0], y0 + len / 2), 24 + len / 2, 16);
    L.gate(x1 + sx * 6, len / 2 + 46, 20);
  } else { L.gate(a.x + sx * 26, 58, 21); L.gate(a.x, 58, 21); }
  L.part('clearing', 'The clearing');
  let gx = L.gates[L.gates.length - 1].x;
  if (P.rolls) {
    for (let i = 0; i < P.rolls; i++) S.ramps.push({ x: 50, y: r1(L.y + 30 + i * 34), half: 60, air: 0.4, roll: true });
    gx = L.gate(gx < 50 ? gx + 18 : gx - 18, 30 + P.rolls * 34 + 16, 25).x;
  }
  if (P.big) {
    const g = L.gate(50, 62, 30), v = 40 + 28 * S.t + S.fast, fly = v * P.big;
    S.ramps.push({ x: g.x, y: r1(g.y + 30), half: 12, air: P.big, big: true });
    S.creeks.push({ x: g.x, y: r1(g.y + 30 + fly * 0.45), amp: 2, ph: 1.1, h: 2.6, bridges: [{ x: 22, half: 9 }, { x: 78, half: 9 }] }); S.creekCount = 1;
    gx = L.gate(50, 30 + fly + 34, 30).x;
  }
  const y0 = L.y + 20;
  if (P.clearing) { const d = gx < 50 ? 1 : -1; for (const x of [25, -24, 24]) L.gate(50 + d * x, 80, 25); S.clearing = [y0, L.y + 10]; }
  else for (const x of [62, 38, 60]) L.gate(x, 58, 21);
  L.part('fin', 'Out of the trees');
  const e = L.gates[L.gates.length - 1].x < 50 ? 1 : -1;
  for (const x of [14, -14, 14]) L.gate(50 + e * x, 52, 18);
}
function layMetronome(S, P, L) {
  S.fast = (S.fast || 0) + (P.fast ?? 3);
  L.part('tick', 'Tick, tock');
  for (let i = 0, n = P.pipe ? (P.tick ? 5 : 3) : 14; i < n; i++) L.gate(50 + (i % 2 ? -15 : 15), i ? 59 : 70, 19);
  if (P.pipe) {
    L.part('pipe', 'The halfpipe');
    const wide = P.pipeWide ?? 0.5, half = 24 + 8 * wide, high = P.pipeHigh ?? 1, v = 51 + (P.fast ?? 3), gap = r1(v * (PIPE.cross + PIPE.air[1] * high + 0.16 * (wide - 0.5))), y0 = r1(L.y + 26);
    const p = { x: 50, y0, y1: 0, half, floor: r1(half * 0.36), n: P.pipe, high, v, reach: P.pipeReach, soft: P.pipeSoft, beat: gap, first: 0 };
    let side = -Math.sign(L.gates[L.gates.length - 1].x - 50), y = y0 + 78;
    p.first = side;
    for (let i = 0; i < P.pipe; i++, y += gap, side = -side) if (P.gates) L.gate(50 + side * (half - 4), y - L.y, 28).pipe = side;
    p.y1 = r1(y - gap + 56); S.pipes.push(p);
    L.gate(50 + side * 14, p.y1 + 34 - L.y, 20);
  }
  let sd = -Math.sign(L.gates[L.gates.length - 1].x - 50);
  const beat = (off, dy, w) => { L.gate(50 + sd * off, dy, w); sd = -sd; };
  if (P.rolls) {
    L.part('rolls', 'Three rolls');
    for (let i = 0; i < P.rolls; i++) { S.ramps.push({ x: 50, y: r1(L.y + 26), half: 60, air: 0.42, roll: true }); beat(14, 58, 18); }
  }
  L.part('fin', 'Double time');
  if (P.quick) for (let i = 0; i < 6; i++) beat(14, i ? 45 : 57, 17);
  else for (let i = 0; i < 4; i++) beat(14, 58, 18);
}
function layLiftLine(S, P, L) {
  S.fast = (S.fast || 0) + (P.fast ?? 2);
  const M = WIDE / 2, T = LL_LINE, tower = y => S.obs.push({ kind: 'tower', x: M, y: r1(y), r: 2 });
  const wide = 0.75 + 0.5 * (P.wide ?? 0.5);
  L.part('towers', 'Tower to tower');
  let sd = -1;
  for (const [w, dy, only] of P.towers ? T.towers : T.same) { const g = L.gate(M + sd * w * wide, dy, 19); if (!only) tower(g.y); sd = -sd; }
  sd = -1;
  if (P.roof) {
    L.part('roof', P.hut === 'cabin' ? 'Over the cabin' : 'Over the halfway hut');
    const x = 19, half = 15, drift = 36, deep = 40, v = 40 + 28 * S.t + S.fast, air = P.air ?? 1.25;
    const g = L.gate(x + 8, 74, 22), y0 = r1(g.y + 24 + drift), y1 = r1(y0 + deep), fly = v * 1.03 * air;
    tower(g.y - 6);
    const r = { n: 1, x, y0, y1, half, drift, hut: P.hut || 'half', fly: r1(fly) };
    S.roofs.push(r);
    S.ramps.push({ x, y: y1, half: half + 0.6, air, big: true, roof: r.n });
    tower(y1 + 12);
    sd = 1; L.y = y1 + fly;
    L.gate(M + 11, Math.max(52, 100 - fly * 0.35), 23); sd = 1;
  } else { L.gate(M - 17, 66, 21); tower(L.y); L.gate(M + 17, 66, 21); sd = 1; }
  if (P.sweeps) {
    L.part('sweeps', 'Out wide');
    for (const [x, dy, w, t] of T.sweeps) { const g = L.gate(M + (x - M) * (0.9 + 0.2 * (P.wide ?? 0.5)), dy, w); if (t) tower(g.y + t); }
    sd = Math.sign(M - T.sweeps[T.sweeps.length - 1][0]);
  } else for (let i = 0; i < 4; i++) { sd = -sd; const g = L.gate(M + sd * 17, 64, 20); tower(g.y); if (i === 3) sd = -sd; }
  L.part('fin', 'Home');
  T.home.slice(0, P.home ?? 6).forEach(([w, dy, wd], i) => { const g = L.gate(M + sd * w, dy, wd); if (i % 2) tower(g.y); sd = -sd; });
  const foot = r1(L.y + 45 + 78);
  S.lifts = [{ n: 1, whole: true, y0: -400, y: -400, y1: foot, top: null, bottom: P.station ? foot : null, look: { kind: 'double', paint: 1, hut: 0, up: -1 }, work: -1 }];
  if (P.sky === 'late') { S.light = 'cycle'; S.sundown = [0, r1(L.y + 45)]; Object.assign(S, sunupAt(S)); } else if (P.sky !== 'clear') S.weather = 'flurries';
}
export const LL_LINE = {
  towers: [[15, 72], [16, 58], [18.5, 66], [21, 80], [22, 88], [17, 66], [14.5, 52], [14, 50]],
  same: [[24, 70], [16, 58, 1], [24, 62], [22, 56, 1], [24, 62], [16, 58, 1], [24, 62], [22, 58, 1]],
  sweeps: [[84, 76, 22, 8], [56, 74, 20, -26], [31, 82, 18, -18], [12.6, 72, 18, 6], [42, 78, 20, -24], [69, 84, 18, -18], [87.4, 70, 18, 6], [58, 76, 20, -26]],
  home: [[16, 78, 20], [17, 66, 19], [16, 59, 19], [15, 53, 18], [14.5, 48, 17], [14, 45, 17]],
};
function layGiant(S, P, L) {
  S.fast = (S.fast || 0) + (P.fast ?? 10);
  const G = GS_LINE, M = WIDE / 2, gain = P.high ?? 0.5, race = P.race ?? 1;
  let sd = -1;
  const turns = list => { for (const [w, dy, wide] of list) { L.gate(M + sd * w, dy, wide); sd = -sd; } };
  const big = list => { const n = L.gates.length + 1; turns(P.big === 0 ? list.slice(0, 2) : list); if (race) S.dye.push([n, L.gates.length]); };
  const bank = ({ gap, long, a, b, out, wide, high, bow, flags, race: people, star }) => {
    const y0 = r1(L.y + gap), y1 = r1(y0 + long * (star ? P.long ?? 1 : 1)), k = { n: S.banks.length + 1, side: sd, y0, y1, x0: r1(M + sd * a), x1: r1(M + sd * b), out, wide, tall: high, bow, fast: r1(20 * gain) / 10, race: r1(race * people * 10) / 10, ...(star ? { star: 1 } : {}) };
    S.banks.push(k);
    for (const [t, u, w] of flags) { const y = r1(y0 + (y1 - y0) * t), q = L.gate(bankFoot(k, y) + sd * k.wide * u, y - L.y, w); q.bank = k.n; if (u < 0.2) q.low = 1; }
    L.y = y1; sd = -sd;
  };
  L.part('first', 'Out of the gate');
  turns(G.first);
  L.part('pair', P.banks ? 'Bank to bank' : 'Side to side');
  if (P.banks) G.pair.forEach(bank); else turns(G.plain);
  L.part('sweeps', 'The whole hill');
  big(G.sweeps);
  if (P.great) { L.part('great', 'The Great Bank'); bank(G.great); }
  L.part('after', 'Flat out');
  big(P.great ? G.after : G.after.map((q, i) => [i ? q[0] : 31, q[1] + 20, q[2]]));
  L.part('quick', 'Side to side');
  if (P.banks) G.quick.forEach(bank); else turns(G.plain.slice(1));
  if (P.great > 1) {
    L.part('gold', 'The Golden Bank');
    if (sd < 0) turns(G.home.slice(0, 1));
    bank(G.gold);
  }
  L.part('fin', 'Home');
  turns(G.home.slice(P.great > 1 ? 1 : 0));
  for (const g of L.gates) g.panel = 1;
  if (race) for (const side of [-1, 1]) S.stands.push({ n: side < 0 ? 11 : 12, side, y0: r1(L.y - 150), y1: r1(L.y + 45 + 11), fence: r1(L.y + 45 - 40), x0: M + side * 45, x1: M + side * 40, race: r1(race * 9) / 10 });
}
export const GS_LINE = {
  first: [[14, 74, 22], [17, 74, 22], [21, 86, 22], [26, 100, 23]],
  pair: [
    { gap: 34, long: 210, a: -8, b: -10, out: 30, wide: 15, high: 9, bow: 2.3, flags: [[0.5, 0.52, 17]], race: 0.4 },
    { gap: 4, long: 240, a: -10, b: -8, out: 31, wide: 16, high: 10, bow: 2.3, flags: [[0.52, 0.52, 17]], race: 0.55 },
  ],
  sweeps: [[31, 84, 23], [34, 122, 24], [29, 114, 23], [34.5, 130, 24]],
  great: { gap: 40, long: 440, a: -14, b: -16, out: 32, wide: 19, high: 14, bow: 2.6, flags: [[0.17, -0.12, 18], [0.6, 0.64, 16]], race: 1, star: 1 },
  gold: { gap: 40, long: 380, a: -14, b: -14, out: 31, wide: 19, high: 14, bow: 2.6, flags: [[0.17, -0.12, 18], [0.6, 0.64, 16]], race: 0.9, star: 1 },
  after: [[34, 92, 25], [34, 136, 25], [32, 126, 24], [27, 112, 23]],
  quick: [
    { gap: 32, long: 150, a: -6, b: -8, out: 24, wide: 13, high: 8, bow: 2.1, flags: [[0.5, 0.5, 16]], race: 0.16 },
    { gap: 4, long: 145, a: -8, b: -8, out: 23, wide: 13, high: 8, bow: 2.1, flags: [[0.5, 0.5, 16]], race: 0.16 },
    { gap: 4, long: 140, a: -8, b: -6, out: 22, wide: 13, high: 8, bow: 2.1, flags: [[0.5, 0.5, 16]], race: 0.16 },
  ],
  plain: [[24, 92, 22], [21, 84, 22], [19, 76, 21], [17, 70, 20]],
  home: [[20, 88, 21], [19, 88, 21], [18.5, 84, 20.5], [17.5, 80, 20], [16.5, 76, 20]],
};
function layFunnel(S, P, L) {
  S.fast = (S.fast || 0) + (P.fast ?? 2.5);
  const F = FN_LINE, M = WIDE / 2, half = 11.6 - 4.4 * ((P.tight ?? 0.5) - 0.5), n = P.bends ?? 8, at = [], towers = [];
  let sd = -1;
  const turn = ([w, dy, wide, r, kind]) => {
    const g = L.gate(M + sd * w, dy, wide);
    if (r && P.towers) towers.push({ x: r1(M + sd * (w - wide / 2 - r - 4.6)), y: r1(g.y + F.lead), r, kind });
    sd = -sd; return g;
  };
  const beside = (g, near, tall) => { const s = Math.sign(g.x - M), o = Math.abs(g.x - M) + g.w / 2 + 5, i = o * near; at.push([g.y, r1(M - (s < 0 ? o : i)), r1(M + (s < 0 ? i : o)), r1(tall), r1(tall)]); };
  L.part('towers', 'The red towers');
  at.push([-60, 12, 88, 17, 17]);
  F.towers.forEach((t, i) => beside(turn(t), 0.84 - 0.05 * i, 17));
  L.part('close', 'Closing in');
  F.close.forEach((t, i) => beside(turn(t), 0.64 - 0.42 * i / (F.close.length - 1), 18 + i));
  const g7 = L.gates[F.lookout[0] - 1], lookout = P.rams ? { x: r1(g7.x + F.lookout[1]), y: r1(g7.y + F.lookout[2]), z: F.lookout[3] } : null;
  L.part('gap', 'The gap');
  const a = r1(L.y + 30), waist = Math.round(n * 0.62); let leap = null;
  for (let i = 0; i < n; i++) {
    const near = Math.exp(-(((i - waist + 0.5) / 2.2) ** 2)), h = half + 0.9 - 1.8 * near, g = L.gate(M + sd * F.gap[0], F.gap[1] - F.gap[2] * near + (i ? 0 : 4), r1(h * 2 - 8.4));
    const low = P.rams && i >= waist - 2 && i <= waist - 1;
    if (P.rams && i === waist - 1) leap = { y: r1((at[at.length - 1][0] + g.y) / 2), side: -1, n: 3 };
    at.push([g.y, r1(g.x - h), r1(g.x + h), low ? 15 : 23, low ? 15 : 23]);
    sd = -sd;
  }
  const [y, l, r] = at[at.length - 1], b = r1(y + 20), stands = [];
  at.push([r1(y + 16), r1(l - (sd < 0 ? 9 : 2)), r1(r + (sd < 0 ? 2 : 9)), 24, 24]);
  L.part('out', 'Out into the sun');
  const bridge = P.arch ? { y: r1(y + 44) } : null;
  at.push([r1(y + 50), 9, 91, 24, 24]);
  F.out.forEach((t, i) => { const g = turn(t); if (i) beside(g, 0.52 + 0.05 * i, 20); });
  at.push([r1(L.y + 8), 7, 93, 19, 19], [r1(L.y + 36), -20, 120, 18, 18]);
  if (P.arch) {
    const [i, k] = F.alone, p = L.gates[i - 1], q = L.gates[i], x = r1((p.x + q.x) / 2), ay = r1((p.y + q.y) / 2); stands.push({ kind: 'freestanding', x, y: ay, s: k });
    for (const s of [-1, 1]) towers.push({ x: r1(x + s * 12.8 * k), y: ay, r: r1(4.4 * k) });
    const w = L.gates[F.windows[0] - 1]; stands.push({ kind: 'windows', x: r1(w.x + F.windows[1]), y: r1(w.y + F.windows[2]), z: F.windows[3], s: F.windows[4] });
    stands.push({ kind: 'ribbon', x: M + 1, y: r1(L.y + F.ribbon), s: 1 });
  }
  if (P.towers) for (const [x, dy, r, kind] of F.far) towers.push({ x, y: r1(L.y + dy), r, kind });
  S.canyons.push({
    n: 1, y0: -60, y1: r1(L.y + 36), gap: [a, b], pace: r1((P.pace ?? 0.5) * 32) / 100, knock: !!P.knock, at, towers, stands, ...(bridge ? { bridge } : {}), ...(leap ? { rams: leap, lookout } : {}),
  });
}
export const FN_LINE = {
  lead: 1,
  towers: [[25, 82, 22, 5, 'toadstools'], [28, 98, 22, 6.5, 'hoodoos'], [27.5, 100, 21.5, 7.5, 'beehive'], [26.5, 94, 21, 6, 'balanced']],
  close: [[24.5, 88, 20], [22, 82, 18.5], [20, 76, 17.5], [18, 70, 16.5], [16, 66, 15]],
  gap: [13.5, 63, 7],
  out: [[19, 84, 18], [25, 98, 20, 6.5, 'spire'], [28, 112, 21, 8.5, 'mitten'], [29, 122, 22, 9.5, 'sisters'], [28, 118, 23]],
  alone: [5, 1.1], windows: [15, 45, 14, 23, 0.78], ribbon: 26, lookout: [9, 46, 14, 22.6],
  far: [[14, 112, 9, 'hat'], [86, 146, 13, 'castle'], [24, 198, 9.5, 'pipes'], [80, 246, 10, 'sail']],
};
function layFirstLight(S, P, L) {
  S.fast = (S.fast || 0) + (P.fast ?? 3);
  let sd = 1;
  const last = () => L.gates[L.gates.length - 1];
  L.part('early', P.sunrise ? 'Before sunrise' : 'First gates');
  for (const [w, dy] of FL_LINE.early.slice(0, P.early ?? 6)) { L.gate(50 + sd * w, dy, 20); sd = -sd; }
  const flags = P.flags || !P.n;
  if (P.swings !== 0) {
    const big = 0.7 + 0.6 * (P.wide ?? 0.5), far = 0.88 + 0.24 * (P.wide ?? 0.5), room = P.room ?? 14;
    const h = { come: r1(L.y + 6), y0: r1(L.y + 74), y1: 0, turns: [{ x: last().x, y: L.y }], n: P.n, room, gain: P.gain, seed: 12 };
    let y = L.y + 34;
    const swing = ([w, dy], first) => { y += first ? dy : dy * far; h.turns.push({ x: r1(50 + sd * w * big), y: r1(y), out: sd }); if (flags) L.gate(50 + sd * w * big, y - L.y, 21); sd = -sd; };
    L.part('herd', P.n ? 'The herd' : 'The turns');
    FL_LINE.herd.slice(0, P.swings ?? 6).forEach((q, i) => swing(q, !i));
    if (P.leap) {
      L.part('leap', 'The leap', y);
      const lip = r1(y + 79 * far), x = r1(50 + sd * 7.4 * big), up = P.air ?? 0.95, fly = (40 + 28 * S.t + S.fast) * 1.3 * up;
      h.turns.push({ x, y: r1(lip - 22) }, { x, y: r1(lip + fly + 6) });
      S.ramps.push({ x, y: lip, half: 11, air: up, big: true, leap: true });
      S.creeks.push({ x, y: r1(lip + fly * 0.42), amp: 2.4, ph: 0.7, h: 4, bridges: [], leap: true }); S.creekCount = 1;
      y = lip + fly + 6; sd = -sd;
    }
    if (P.open) L.part('open', 'The open slope', y);
    for (const q of FL_LINE.open.slice(0, P.open ?? 4)) swing(q);
    y += 74 * far; h.turns.push({ x: 50, y: r1(y) });
    h.y1 = r1(y + 6);
    if (P.n) S.herds.push(h);
    if (P.sunrise) { S.light = 'cycle'; S.sunup = [r1(h.come - 150), r1(h.y0 + 150)]; Object.assign(S, sunupAt(S)); }
    if (!flags) { L.gate(50 + sd * 14, y + 74 - L.y, 26); sd = -sd; }
  }
  if (P.snow) {
    L.part('snow', 'Untouched snow');
    const w = { y0: r1(L.y + 26), y1: 0, turns: [] };
    for (const [dx, dy] of FL_LINE.snow) { L.gate(50 + sd * dx, dy, 25); sd = -sd; }
    w.y1 = r1(L.y + 34); S.powders.push(w);
    for (const [i, dx, dy, r] of FL_LINE.grove) { const q = L.gates[L.gates.length - 4 + i], s = q.x < 50 ? 1 : -1; S.obs.push({ x: r1(50 + s * dx), y: r1(q.y + dy), r, kind: 'tree', ghost: true, ...(r > 3 ? { big: true } : {}) }); }
  }
  L.part('fin', 'Home');
  FL_LINE.home.slice(0, P.out ?? 6).forEach(([w, dy, wide], i) => { L.gate(50 + sd * w, i || P.snow ? dy : 74, wide); sd = -sd; });
}
export const FL_LINE = {
  early: [[13.5, 70], [14.5, 54], [16, 60], [18, 68], [20, 77], [21, 86]],
  herd: [[20, 78], [24, 100], [27, 116], [15, 96], [16, 72], [22, 88]],
  open: [[25, 116], [28, 120], [19, 106], [28, 108]],
  snow: [[24, 96], [27, 98], [27, 98], [24, 94]],
  grove: [[0, 37, -9, 3.4], [0, 30, 1, 2.6], [0, 41, 8, 2.6], [1, 40, 2, 3.4], [1, 34, 13, 2.6], [2, 36, -14, 2.6], [2, 41, -3, 3.4], [2, 32, 5, 2.6], [2, 39, 17, 2.6], [3, 38, -6, 2.6], [3, 33, 6, 3.4]],
  home: [[20, 92, 20], [18, 78, 20], [16.5, 68, 19], [15, 61, 18], [14, 55, 17], [13.5, 50, 16]],
};
export function sunupAt(S) {
  if (S.sundown) { const [a, b] = S.sundown, q = smooth((S.y - a) / (b - a)); return { dark: 0, dawn: 1 - 0.55 * q }; }
  const [a, b] = S.sunup, u = clamp((S.y - a) / (b - a), 0, 1), q = u * u * (3 - 2 * u);
  return { dark: 0.5 * Math.max(0, 1 - q * 1.2), dawn: clamp(q * 1.3 - 0.16, 0, 1) };
}
const laneX = (c, y) => c.x0 + c.amp * Math.sin(Math.PI * 2 * (y - c.y0) / (c.y1 - c.y0));

function scatter(S, P) {
  const wood = S.sig === 'birch', G = S.gates, h = n => { const v = Math.sin(n * 91.7 + S.course * 13.3) * 43758.5453; return v - Math.floor(v); };
  const near = (x, y) => {
    for (let i = 0; i <= G.length; i++) {
      const a = G[i - 1] || { x: 50, y: 0 }, b = G[i] || { x: a.x, y: a.y + 60 };
      const dx = b.x - a.x, dy = b.y - a.y, u = clamp(((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
      if (Math.hypot(x - a.x - u * dx, y - a.y - u * dy) < (wood ? 15.5 : 21)) return true;
    }
    if (S.patches.some(p => Math.abs(x - p.x) < p.rx + (wood ? 5 : 12) && Math.abs(y - p.y) < p.ry + 10)) return true;
    if (S.rails.some(r => y > r.y0 - 12 && y < r.y1 + 26 && Math.abs(x - railX(r, clamp(y, r.y0, r.y1))) < 17)) return true;
    if (S.roofs.some(r => y > r.y0 - r.drift - 30 && y < r.y1 + r.fly + 24 && Math.abs(x - r.x) < r.half + 9)) return true;
    if (S.stands.some(b => y > b.y0 - 16)) return true;
    if (S.canyons.some(c => y > c.y0 - 20 && y < c.y1 + 30)) return true;
    if (S.banks.some(b => y > b.y0 - 20 && y < b.y1 + 30 && (x - bankFoot(b, y)) * b.side > -16)) return true;
    if (S.pipes.some(p => y > p.y0 - 14 && y < p.y1 + 16 && Math.abs(x - p.x) < p.half + 9)) return true;
    if (S.pipes.some(p => y > p.y1 - 1 && y < p.y1 + 64 && Math.abs(x - p.x) < p.half + 3)) return true;
    if (S.ramps.some(r => y > r.y - 16 && y < r.y + (r.roll ? 10 : (r.air || AIR) * 60 + 20) && (r.roll || Math.abs(x - r.x) < 26))) return true;
    if (S.ramps.some(r => r.zone && y > r.y - 40 && y < r.zone.y + 40 && Math.abs(x - r.x - (r.tan || 0) * (y - r.y)) < 27)) return true;
    if (S.creeks.some(c => Math.abs(y - creekY(c, x)) < 13)) return true;
    if (S.lane && y > S.lane.y0 - 6 && y < S.lane.y1 + 8 && Math.abs(x - laneX(S.lane, clamp(y, S.lane.y0, S.lane.y1))) < 25) return true;
    if (S.clearing && y > S.clearing[0] && y < S.clearing[1] && (x > 12 && x < 88)) return true;
    if (S.powders.some(w => y > w.y0 - 6 && y < w.y1 + 6 && (x > 9 && x < 91))) return true;
    if (S.herds.some(w => y > w.come && y < w.y1 + 160)) return true;
    if (S.sig === 'lift' && Math.abs(x - 50) < 9) return true;
    return S.obs.some(o => Math.hypot(o.x - x, o.y - y) < (wood ? 5 : 9));
  };
  const y1 = G[G.length - 1].y;
  for (let k = 0; k < y1 / (wood ? 1.6 + 5 * (1 - (P.thick ?? 1)) : 9); k++) {
    const x = r1(5 + 90 * h(k * 2.1)), y = r1(44 + (y1 - 44) * h(k * 3.7 + 5)), rock = h(k * 1.3 + 9) < (wood ? 0.05 : 0.22);
    if (near(x, y)) continue;
    if (S.powders.some(w => y > w.y0 - 6 && y < w.y1 + 8)) { if (!S.herds.length) S.obs.push({ x, y, r: 2.6, kind: 'tree', ghost: true }); continue; }
    S.obs.push({ x, y, r: rock ? 2.4 : wood ? 1.6 : 3.2, kind: rock ? 'rock' : wood ? 'birch' : 'tree' });
  }
  S.obs.sort((p, q) => p.y - q.y);
}
