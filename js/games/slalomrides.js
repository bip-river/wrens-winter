import { layWorld } from './slalomworlds.js';
import { AIR, WIDE, creekY, r1 } from './slalomhill.js';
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
  if (Math.abs(off) > RIDE.off) drop = Math.sign(off);
  S.speed += clamp(top * RIDE.fast - S.speed, -60 * dt, 34 * dt);
  const x0 = railX(r, S.y);
  S.y += S.speed * dt;
  S.x = railX(r, Math.min(S.y, r.y1));
  S.vx = railSlope(r, Math.min(S.y, r.y1)) * S.speed;
  S.tx = clamp(S.tx + S.x - x0, 3, WIDE - 3); S.carry = (S.carry || 0) + S.x - x0;
  S.x += (S.tip || 0) * 1.5;
  if (drop) {
    S.rail = null; S.railOff = S.time; S.x += drop * 2.4; S.vx += drop * 9; S.tip = 0;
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
let tried = 0;
const TRIED = {};
export const setPlan = (course, o) => { if (o) { PLANS[course] = o; TRIED[course] = ++tried; } else delete PLANS[course]; };
export const planOf = S => (S.mode === 'course' && (PLANS[S.course] || SETTLED[S.course])) || null;
export const trying = S => S.mode === 'course' && !!PLANS[S.course];
export const tryTag = S => (trying(S) ? ':try' + (TRIED[S.course] || 0) : '');

export const WIDE_OPEN = { world: 'open', fast: 3, level: 'green' };
SETTLED[1] = WIDE_OPEN;
export const BIRCH_GLADE = { world: 'glade', fast: 4, level: 'green' };
SETTLED[2] = BIRCH_GLADE;

export const GOLDEN_LARCHES = { world: 'larches', level: 'blue', over: [0, 12, 4, 2.2, -1.8] };
SETTLED[7] = GOLDEN_LARCHES;

export const DOWN_TO_THE_SEA = { world: 'sea', level: 'blue', over: [0, 12.6, 6, 2.95, -1.1] };
SETTLED[31] = DOWN_TO_THE_SEA;

export const THE_GLACIER = { world: 'glacier', level: 'double', over: [0, 7.9, 3.4, 0.3, -1.7] };
SETTLED[19] = THE_GLACIER;

export const LONG_WAY_ROUND = { world: 'longway', level: 'back', ways: [[-1, 1], [1, -1]], over: [0, 18.4, 7.5, 0.53, -0.57] };
SETTLED[25] = LONG_WAY_ROUND;

export const METRONOME = { world: 'orchard', level: 'green', over: [0, 10, 5, 1.6, 0.15] };
SETTLED[3] = METRONOME;

export const POWDER_BOWL = { world: 'bowl', level: 'blue' };
SETTLED[8] = POWDER_BOWL;

export const THE_GIANTS = { world: 'giants', level: 'black', over: [0, 11, 5, 1, 0.25] };
SETTLED[14] = THE_GIANTS;

export const STEAM_BASINS = { world: 'basins', fast: -4, level: 'black', over: [0, 16, 5.5, 0.7, 0.16] };
SETTLED[15] = STEAM_BASINS;

export const FIRST_LIGHT = { world: 'dawn', fast: -16, level: 'blue', over: [0, 8, 4.3, 1.95, 0.16] };
SETTLED[12] = FIRST_LIGHT;

export const LIFT_LINE = { world: 'lift', fast: -5, level: 'green' };
SETTLED[4] = LIFT_LINE;
export const LOG_YARD = { world: 'yard', level: 'blue', over: [0, 11, 6.3, 3.4, 1] };
SETTLED[11] = LOG_YARD;

export const GIANT = { world: 'race', level: 'green', over: [0, 10, 6, 3, 0.2] };
SETTLED[5] = GIANT;

export const FUNNEL = { world: 'funnel', level: 'green', over: [0, 9, 5, 2.5, 0.15] };
SETTLED[6] = FUNNEL;

export const BIG_AIR = { world: 'train', level: 'double', over: [0, 11.7, 7.5] };
SETTLED[21] = BIG_AIR;

export const THE_RIDGE = { world: 'ridge', level: 'double', over: [0, 9.7, 3.5, 0.35, 0.05] };
SETTLED[23] = THE_RIDGE;

export const THE_FORKS = { world: 'forks', level: 'black', over: [0, 17.7, 6, 0.85, 0.25] };
SETTLED[17] = THE_FORKS;

export const THE_DUNES = { world: 'dunes', fast: 30, level: 'black', over: [0, 29, 18, 1.8, 0.15] };
SETTLED[18] = THE_DUNES;

export const THE_AVALANCHE = { world: 'avalanche', fast: 12, level: 'double', over: [0, 9.3, 4.5, 0.5, 0.15] };
SETTLED[20] = THE_AVALANCHE;

export const THE_BURN = { world: 'burn', level: 'back', fast: 14, over: [0, 8, 3.5, 0.9, 0.3] };
SETTLED[27] = THE_BURN;

export const MOONLESS = { world: 'moonless', level: 'double', over: [0, 15.3, 5.6, 2, 0.5] };
SETTLED[22] = MOONLESS;

export const FIRST_FLOWERS = { world: 'flowers', level: 'blue', over: [0, 8.5, 4.5, 1.6, -0.3] };
SETTLED[29] = FIRST_FLOWERS;

export const GLASS_LAKE = { world: 'lake', level: 'blue', over: [0, 8.5, 4.5, 1.6, -1.5] };
SETTLED[9] = GLASS_LAKE;

export const BEAVER_PONDS = { world: 'beavers', level: 'blue', fast: -1, over: [0, 8.5, 4.2, 1.7, 0.05] };
SETTLED[10] = BEAVER_PONDS;

export const ICE_SHEET = { world: 'melt', level: 'double', fast: 12, over: [0, 11.2, 4.5, 1.3, 0.15] };
SETTLED[24] = ICE_SHEET;

export const CREEK_CROSSING = { world: 'braids', level: 'back', fast: 12, over: [0, 9, 4.5, 1.7, 0.25] };
SETTLED[26] = CREEK_CROSSING;

export const THE_PILLOWS = { world: 'pillows', level: 'black', over: [0, 8.6, 4.1, 0.45, 0.16] };
SETTLED[16] = THE_PILLOWS;

export const THE_WALL = { world: 'cliff', fast: 54, level: 'back', over: [0, 7, 3, 0.7, 0.2] };
SETTLED[28] = THE_WALL;

export const DRIFT_ICE = { world: 'floe', level: 'black', over: [0, 27, 8.5, 0.9, 0.2] };
SETTLED[13] = DRIFT_ICE;
export const SNOW_MONKEYS = { world: 'monkeys', fast: -6, level: 'black', over: [0, 9, 4.5, 1.8, 0.15] };
SETTLED[30] = SNOW_MONKEYS;

export const WHITE_RIBBONS = { world: 'white', fast: 80, level: 'black', over: [0, 15, 5, 0.9, 0.2] };
SETTLED[32] = WHITE_RIBBONS;
export const REINDEER_DRIVE = { world: 'reindeer', level: 'blue', fast: -13, over: [0, 16, 7, 3.2, 0.9] };
SETTLED[33] = REINDEER_DRIVE;

export const MOUNT_ETNA = { world: 'etna', fast: 16, level: 'black', over: [0, 12.5, 4.5, 0.9, 0.2] };
SETTLED[34] = MOUNT_ETNA;

export const POLAR_STAR = { world: 'polar', level: 'back', over: [0, 13, 6, 0.9, 0.2] };
SETTLED[35] = POLAR_STAR;

export const MOUNTAIN_ROAD = { world: 'road', fast: 20, level: 'double', over: [0, 20.42, 10.42, 4.92, 2.02] };
SETTLED[36] = MOUNTAIN_ROAD;

export function layPlan(S, P) {
  const L = {
    gates: [], y: 0, parts: [], end: null,
    gate(x, dy, w = 27.5) { L.y += dy; const q = { n: L.gates.length + 1, x: r1(x), y: r1(L.y), w, state: 0 }; L.gates.push(q); return q; },
    part(id, name, y = L.y) { L.parts.push({ id, name, y: r1(y), n: L.gates.length }); },
  };
  S.rails = []; S.pipes = []; S.powders = []; S.herds = []; S.roofs = [];
  if (P.level) { S.level = P.level; S.hitCost = LEVELS[P.level].pole; }
  (P.lay || layWorld)(S, P, L);
  S.gates = L.gates; S.parts = L.parts;
  S.count = L.gates.length;
  S.gen.y = L.end ?? L.gates[L.gates.length - 1].y; S.gen.n = L.gates.length;
  if (!S.world) scatter(S, P);
}

export function sunupAt(S) {
  if (S.sundown) { const [a, b] = S.sundown, q = smooth((S.y - a) / (b - a)); return { dark: 0, dawn: 1 - 0.55 * q }; }
  const [a, b] = S.sunup, u = clamp((S.y - a) / (b - a), 0, 1), q = u * u * (3 - 2 * u);
  return { dark: 0.5 * Math.max(0, 1 - q * 1.2), dawn: clamp(q * 1.3 - 0.16, 0, 1) };
}

function scatter(S, P) {
  const G = S.gates, h = n => { const v = Math.sin(n * 91.7 + S.course * 13.3) * 43758.5453; return v - Math.floor(v); };
  const near = (x, y) => {
    for (let i = 0; i <= G.length; i++) {
      const a = G[i - 1] || { x: 50, y: 0 }, b = G[i] || { x: a.x, y: a.y + 60 };
      const dx = b.x - a.x, dy = b.y - a.y, u = clamp(((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
      if (Math.hypot(x - a.x - u * dx, y - a.y - u * dy) < 21) return true;
    }
    if (S.patches.some(p => Math.abs(x - p.x) < p.rx + 12 && Math.abs(y - p.y) < p.ry + 10)) return true;
    if (S.rails.some(r => y > r.y0 - 12 && y < r.y1 + 26 && Math.abs(x - railX(r, clamp(y, r.y0, r.y1))) < 17)) return true;
    if (S.roofs.some(r => y > r.y0 - r.drift - 30 && y < r.y1 + r.fly + 24 && Math.abs(x - r.x) < r.half + 9)) return true;
    if (S.pipes.some(p => y > p.y0 - 14 && y < p.y1 + 16 && Math.abs(x - p.x) < p.half + 9)) return true;
    if (S.pipes.some(p => y > p.y1 - 1 && y < p.y1 + 64 && Math.abs(x - p.x) < p.half + 3)) return true;
    if (S.ramps.some(r => y > r.y - 16 && y < r.y + (r.roll ? 10 : (r.air || AIR) * 60 + 20) && (r.roll || Math.abs(x - r.x) < 26))) return true;
    if (S.ramps.some(r => r.zone && y > r.y - 40 && y < r.zone.y + 40 && Math.abs(x - r.x - (r.tan || 0) * (y - r.y)) < 27)) return true;
    if (S.creeks.some(c => Math.abs(y - creekY(c, x)) < 13)) return true;
    if (S.powders.some(w => y > w.y0 - 6 && y < w.y1 + 6 && (x > 9 && x < 91))) return true;
    if (S.herds.some(w => y > w.come && y < w.y1 + 160)) return true;
    return S.obs.some(o => Math.hypot(o.x - x, o.y - y) < 9);
  };
  const y1 = G[G.length - 1].y;
  for (let k = 0; k < y1 / 9; k++) {
    const x = r1(5 + 90 * h(k * 2.1)), y = r1(44 + (y1 - 44) * h(k * 3.7 + 5)), rock = h(k * 1.3 + 9) < 0.22;
    if (near(x, y)) continue;
    if (S.powders.some(w => y > w.y0 - 6 && y < w.y1 + 8)) { if (!S.herds.length) S.obs.push({ x, y, r: 2.6, kind: 'tree', ghost: true }); continue; }
    S.obs.push({ x, y, r: rock ? 2.4 : 3.2, kind: rock ? 'rock' : 'tree' });
  }
  S.obs.sort((p, q) => p.y - q.y);
}
