import { race } from './slalomgranrace.js';
import { askTap, tapSettled } from './slalomtap.js';
import { PICS, GATES, LAY as G } from './slalomgladelay.js';
export { G as LAYOUT, PICS, GATES };

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const r1 = v => Math.round(v * 10) / 10;

export const SPRING = { big: { reach: 3.6, ahead: 8, kick: 12, sling: 0.28, lag: 15 }, old: { reach: 5, ahead: 10, kick: 16, sling: 0.36, lag: 20 }, door: { reach: 4, ahead: 7, kick: 9, sling: 0.24, lag: 14 }, twig: { reach: 2.7, ahead: 2.5, kick: 3, sling: 0.1, lag: 4 }, rim: { reach: 3, ahead: 2.5, kick: 3, sling: 0.1, lag: 6 } };
export const ROW = 0.035;
const CROWN = 0.62, BODY = 1.5;
export const TRUNK = { reach: 14, before: 0.42, on: 10, arc: 7.5, bend: 5.5, air: 1.7, up: 21, pace: 1.18, tap: { early: 0.85, late: 0.4 } };
const BESIDE = 11;
export const HEAP = { x: G.heap[0], y: r1(G.heap[1] - G.heap[2]), rx: 10.5, ry: 8.5, kick: 8, sling: 0.4 };

export const BIRCHES = [...G.bent.map(b => ['big', b]), ...G.twig.map(b => ['twig', b]), ...G.doors.map(b => ['door', b]), ...G.rim.map(b => ['rim', b]), ['old', G.old], ...G.lone.map(b => ['big', b]), ...G.arch.map(b => ['arch', b])]
  .map(([k, [x0, y0, x1, y1, z0, z1]], i) => { const up = k === 'rim'; return { i, k, x0, y0: up ? y0 : r1(y0 - z0), x1, y1: up ? y1 : r1(y1 - z1), z0: up ? z0 : 0, z1: up ? z1 : 0, d: Math.hypot(x1 - x0, y1 - y0) }; });
export const OF = BIRCHES.filter(b => b.k !== 'arch').length;
export const along = (P, y) => { let i = 1; while (i < P.length - 1 && P[i][1] < y) i++; const a = P[i - 1], b = P[i], q = clamp((y - a[1]) / (b[1] - a[1] || 1), 0, 1); return a[0] + (b[0] - a[0]) * q * q * (3 - 2 * q); };
export const laneX = y => { const q = clamp((y - G.lane.y0) / 5, 0, G.laneX.length - 1), a = Math.floor(q); return lerp(G.laneX[a], G.laneX[Math.min(a + 1, G.laneX.length - 1)], q - a); };
export const laneHalf = y => { const l = G.lane; return y < l.y0 ? lerp(l.half, 46, ss((l.y0 - y) / 62)) : y > l.y1 ? lerp(l.half, 60, ss((y - l.y1 - 8) / 34)) : l.half; };
export function bankAt(x, y) { const b = G.bank; if (y <= b.y0 || y >= b.y1 || x <= b.x0) return 0; return b.h * Math.min(1, (x - b.x0) / (b.x1 - b.x0)) ** 1.7 * ss((y - b.y0) / 46) * ss((b.y1 - y) / 40); }
export const axisAt = y => { const R = G.ride, i = clamp((y - R.y0) / R.step, 0, R.ax.length - 1), a = Math.floor(i); return lerp(R.ax[a], R.ax[Math.min(a + 1, R.ax.length - 1)], i - a); };
export const thick = y => { const R = G.ride, t = clamp((y - R.y0) / (R.y1 - R.y0), 0, 1); return lerp(R.r0, R.r1, t ** 0.85); };
export const midAt = y => { const R = G.ride, t = clamp((y - R.y0) / (R.y1 - R.y0), 0, 1); return thick(y) * 0.7 + R.tip * t ** 1.5; };
export const backAt = (y, bent = 0) => { const R = G.ride, t = clamp((y - R.y0) / (R.y1 - R.y0), 0, 1); return midAt(y) + thick(y) - bent * t * t; };
export const heapAt = (y, d) => { const y0 = G.ride.y0; return y < y0 - 28 || y > y0 + 13 ? 0 : 5.2 * ss((y - y0 + 28) / 24) * ss((y0 + 13 - y) / 16) * Math.exp(-(((d - 1.2 * Math.sin(y * 0.13)) / 7.5) ** 2)); };

export function lay(S, P, L) {
  S.fast = (S.fast || 0) + (P.fast ?? 4);
  S.world = { kind: 'glade', lip: G.ride.y1, lane: [G.ride.y0, G.ride.y1], rows: [G.lane.y0, G.lane.y1], ev: [], sp: {}, at: {}, row: 0, n: 0, up: 0, tap: askTap('birch', G.ride.y0 - 26, TRUNK.tap), set: 0, hop: 0, on: 0, off: 0, leap: 0, land: 0, heap: 0, bend: 0, lag: 0, lagV: 0, eye: 0, eyeV: 0, top: 1 };
  const pair = ([x, w, y]) => L.gate(x, y - L.y, w);
  L.part('in', 'In among the birches'); G.in.forEach(pair);
  L.part('lane', 'The birch lane'); pair(G.mouth);
  L.part('bank', 'The long bank'); pair(G.out); G.climb.forEach(pair); pair(G.off);
  L.part('trunk', 'The fallen birch'); pair(G.set);
  L.part('open', 'The clearing'); G.open.forEach(pair); G.home.forEach(pair);
  for (const [x, y, , k = 1] of G.trees || []) if (x > 2 && x < 98 && y > 8) S.obs.push({ x, y, r: r1(1.1 * k), kind: 'tree', edge: 1 });
  S.obs.sort((a, b) => a.y - b.y);
  S.ramps.push({ x: 50, y: G.ride.y1 + 6, half: 60, air: 0.55, roll: true });
}

export const path = S => along(S.tight ? G.way : G.safe, S.y + 8 + (S.speed || 40) * 0.1);
export const flown = (S, y) => y > G.ride.y0 - 30 && y < G.ride.y1 + 110;
export const glides = () => true;
export const keepsThumb = S => !!S.world.lean || (S.air > 0 && S.y > G.ride.y1 - 30 && S.y < G.ride.y1 + 110);
export const WAIT = S => (S && S.world && S.world.sur === 'wood' ? 5100 : 3400);
export const spot = S => S.gates.filter(g => g.y < G.ride.y0 - 30).at(-1).y + 1;
export function afresh(S) { const W = S.world; if (W.tap.at != null) W.tap.at = -99; for (const k of ['set', 'hop', 'on', 'off', 'leap', 'land', 'heap']) if (W[k]) W[k] = -99; W.at = {}; for (const k of Object.keys(W.sp)) W.sp[k] = -99; }
export function words(S, g) {
  const y = S.y, R = G.ride, W = S.world;
  if (y < R.y1 && g.y > R.y1 && !W.off) return [W.on ? 'It bends under you all the way to its tip, and then it throws you. Stay near the middle.' : 'A fallen birch. Tap as you come to it and you jump up on it. Without a tap you ski on beside it.', { x: axisAt(Math.max(y, R.y0)), y: Math.max(y + 10, R.y0) }];
  if (W.leap && !W.land) return ['Lean as you fly, and come down in the leaves.', { x: HEAP.x, y: HEAP.y }];
  const b = BIRCHES.find(q => q.y1 > y + 4 && q.y1 < g.y + 6 && !W.sp[q.i] && q.k !== 'arch'); if (!b) return null;
  const at = { x: lerp(b.x0, b.x1, 0.85), y: lerp(b.y0, b.y1, 0.85) };
  return [b.k === 'twig' ? 'Small birches, bowed into the lane on the inside of each bend. Lean in and each one flicks you on. Keep off the trunks.' : b.k === 'door' ? 'Two birches, bowed to each other. Ski straight between them and both spring open.'
    : b.k === 'rim' ? 'Ride high up the bank, along its rim, and every small birch there flicks you on. Low down is the easy way.' : g.y > b.y1 + 30 ? 'A birch, bowed under the snow. Ski through the gold leaves at its tip and it springs up and flicks you on.' : 'The leaves hang just inside the flag. Pass close to it, through them, and the birch springs up and flicks you on. The middle is the easy way.', at];
}
export const FEW = 6;
export const stillBowed = S => { const left = S.world ? BIRCHES.filter(b => b.k !== 'arch' && b.y1 < S.y && !S.world.sp[b.i]) : []; return left.length <= FEW ? left.map(b => ({ k: 'birch', x: b.x1, y: b.y1 })) : []; };
const WHERE = [[G.lane.y0, 'near the top'], [G.lane.y1 + 30, 'in the lane'], [G.ride.y0, 'on the bank'], [Infinity, 'in the clearing']];
export const whereBowed = S => { const n = WHERE.map(() => 0); for (const q of stillBowed(S)) n[WHERE.findIndex(w => q.y < w[0])]++; const say = WHERE.flatMap(([, at], i) => (n[i] ? [`${n[i]} ${at}`] : [])); return say.length > 1 ? say.slice(0, -1).join(', ') + ' and ' + say.at(-1) : say[0] || ''; };
export const tally = (S, most = 0) => { const n = S.world.n; return { label: 'Birches set free', n, text: `${n} of ${OF}`, best: !most ? '' : most > n ? 'best ' + most : most === n ? 'your best' : 'new best' }; };

const say = (W, S, ...e) => W.ev.push([S.time, ...e]);
const rub = (S, side, ev, k = 1) => { S.speed *= 1 - 0.24 * k; S.sling = 0; S.stumble = { at: S.time, side }; S.flow = 0; ev.push({ wobble: true, scrape: true }); };
const push = (S, kick, sling) => { S.speed += kick; S.sling = Math.max(S.sling || 0, sling); };
const shove = (S, m) => { S.x = clamp(S.x + m, 4, 96); S.tx = clamp(S.tx + m, 4, 96); S.carry = (S.carry || 0) + m; };
const toCrown = (b, x, y) => { const ax = lerp(b.x0, b.x1, CROWN), ay = lerp(b.y0, b.y1, CROWN), dx = b.x1 - ax, dy = b.y1 - ay, t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(x - ax - t * dx, y - ay - t * dy); };

export function step(S, dt, ev = []) {
  const W = S.world; if (!S.started) return;
  if (S.y > G.fin - 1.5 && !W.home) { W.home = 1; BIRCHES.filter(b => b.k === 'arch').forEach((b, j) => { const at = S.time + 0.5 + 0.2 * j; W.sp[b.i] = at; W.ev.push([at, 'free', b.i, j]); }); }
  if (S.ended) return;
  race(S, W, dt, BIRCHES, (b, x, y) => { const K = SPRING[b.k]; return Math.min(toCrown(b, x, y), toCrown(b, x, y + 0.6 * K.ahead)) < K.reach + 1; }, b => { W.sp[b.i] = S.time; say(W, S, 'hers', b.i); });
  const down = S.down > 0, flying = S.air > 0;
  if (down) { W.up = flying ? W.up : bankAt(S.x, S.y); W.row = 0; if (W.on) { W.on = 0; W.bend = 0; } sameSide(S, W); }
  if (!down && !flying) {
    lane(S, W, dt, ev); bank(S, W, dt); springs(S, W, ev); trunk(S, W, dt, ev);
    if (!W.heap && Math.hypot((S.x - HEAP.x) / HEAP.rx, (S.y - HEAP.y) / HEAP.ry) < 1) { W.heap = S.time; push(S, HEAP.kick, HEAP.sling); say(W, S, 'heap', r1(S.x), r1(S.y)); }
  }
  const R = G.ride;
  if (W.hop && flying && S.flight) {
    const p = clamp(1 - S.air / S.flight.air, 0, 1), up = W.miss ? 0 : backAt(R.y0 + TRUNK.on);
    W.up = lerp(W.h0, up, p) + TRUNK.arc * 4 * p * (1 - p);
    if (!W.miss) S.vx += clamp((axisAt(S.y) - S.x) * 7 - S.vx, -260 * dt, 260 * dt);
  }
  if (W.leap || (W.off && S.time - W.off < 1)) {
    if (S.air > 0 && S.flight) {
      const p = clamp(1 - S.air / S.flight.air, 0, 1); W.up = W.h0 * (1 - p * p) + (W.leap ? TRUNK.up : 2) * Math.sin(Math.PI * p);
      if (W.leap) S.vx += clamp(clamp((S.tx - S.x) * 3, -30, 30) - S.vx, -90 * dt, 90 * dt);
    } else if (W.up && !W.on) { W.up = 0; W.lean = 0; if (W.leap && !W.land) { W.land = S.time; push(S, 6, 0.2); say(W, S, 'land', r1(S.x), r1(S.y)); } }
  }
  { const k = W.whip && S.time - W.whip[0] < 0.4 ? W.whip[1] : 0, w = k ? 7 : 2.6; W.lagV += (w * w * (k - W.lag) - 2 * w * W.lagV) * dt; W.lag += W.lagV * dt; }
  { const w = 13; W.eyeV += (w * w * (W.up - W.eye) - 2 * w * W.eyeV) * dt; W.eye += W.eyeV * dt; }
  W.top = W.on ? lerp(1.02, TRUNK.pace, ss((S.y - R.y0) / (R.y1 - R.y0))) : 1;
}

function sameSide(S, W) {
  const R = G.ride; if (S.rise == null || S.y < R.y0 - 6 || S.y > R.y1 + 4) return;
  const c = axisAt(S.y), side = W.off && W.side || Math.sign(S.x - c) || 1, x = clamp(c + side * (thick(S.y) + 5.5), 3, 97); if ((S.rise - x) * side < 0) S.rise = x;
}
function lane(S, W, dt, ev) {
  const l = G.lane; if (S.y < l.y0 - 62 || S.y > l.y1 + 30) return;
  const h = laneHalf(S.y) - BODY, d = S.x - laneX(S.y), a = Math.abs(d), side = Math.sign(d) || 1; if (a <= h) return;
  if (S.y < l.y0 && a - h > 0.5) { shove(S, -side * Math.min(a - h, (26 + 5 * (a - h)) * dt)); return; }
  S.x = laneX(S.y) + side * Math.max(h, a - 60 * dt); if (S.vx * side > 0) S.vx = -side * 5;
  if (!(W.at.lane > S.time - 0.7)) { W.at.lane = S.time; W.row = 0; rub(S, -side, ev); say(W, S, 'scrape', r1(S.x + side * BODY), r1(S.y)); }
}
export const edges = y => { const l = G.lane; if (y < l.y0 - 8 || y > l.y1 + 8) return [3, 97]; const x = laneX(y), h = laneHalf(y) - BODY; return [Math.max(3, x - h), Math.min(97, x + h)]; };
function bank(S, W, dt) {
  const b = G.bank, was = W.up; if (S.y < b.y0 || S.y > b.y1 + 2) { if (!W.on && !W.hop && S.y < G.ride.y0 - 30) W.up = 0; return; }
  const h = W.up = bankAt(S.x, S.y), dh = h - was;
  if (dh < 0) S.speed -= dh * 1.5; else S.speed -= dh * 0.5;
  if (h > 0.5) S.x -= 0.32 * h * dt;
  if (S.x > b.x1 - 3) { S.x = Math.max(b.x1 - 3, S.x - 60 * dt); if (S.vx > 0) S.vx = 0; }
}
function springs(S, W, ev) {
  for (const b of BIRCHES) {
    if (W.sp[b.i] || b.k === 'arch' || S.y < Math.min(b.y0, b.y1) - 17 || S.y > Math.max(b.y0, b.y1) + 7) continue;
    const K = SPRING[b.k], c = Math.min(toCrown(b, S.x, S.y), toCrown(b, S.x + 0.5 * K.ahead * clamp(S.vx / Math.max(30, S.speed), -1, 1), S.y + K.ahead)), small = b.k === 'twig' || b.k === 'rim';
    if (c < K.reach) {
      W.sp[b.i] = S.time; W.n++; W.whip = [S.time, K.lag]; const last = b.i - 1, keptUp = small && W.sp[last] != null && BIRCHES[last].k === b.k; W.row = small ? (keptUp ? W.row + 1 : 1) : 0;
      push(S, K.kick + (small ? 0.4 * W.row : 0), K.sling + (small ? Math.min(0.24, ROW * W.row) : 0));
      const pal = b.k === 'door' && BIRCHES.find(q => q.k === 'door' && q !== b); if (pal && W.sp[pal.i]) push(S, 6, 0.42);
      say(W, S, 'free', b.i, small ? W.row : pal && W.sp[pal.i] ? 2 : 1, r1(S.x), r1(S.y)); continue;
    }
    if (small) continue;
    const y = lerp(b.y0, b.y1, clamp((S.x - b.x0) / (b.x1 - b.x0 || 1), 0, 1)), past = S.y > y;
    if (Math.hypot(S.x - b.x0, S.y - b.y0) < 1.3 + BODY && !W.at[b.i]) { W.at[b.i] = S.time; rub(S, Math.sign(S.x - b.x0) || 1, ev, 0.8); S.vx = (Math.sign(S.x - b.x0) || 1) * 14; say(W, S, 'scrape', b.x0, b.y0); }
    else if (past && !W.at['u' + b.i] && (S.x - b.x0) * (b.x1 - b.x0) > 0 && Math.abs(S.x - b.x0) < b.d * 0.75) { W.at['u' + b.i] = S.time; say(W, S, 'under', b.i); }
  }
}
function trunk(S, W, dt, ev) {
  const R = G.ride; if (S.y < R.y0 - 34 || S.y > R.y1 + 4 || W.leap) return;
  const d = S.x - axisAt(S.y), a = Math.abs(d), side = Math.sign(d) || 1;
  if (!W.on && !W.off) {
    const tapped = W.tap.t != null; if (!tapped) W.set = 0; else if (!W.set) { W.set = S.time; say(W, S, 'tap'); }
    if (S.y < R.y0 && W.hop) { W.hop = 0; W.up = 0; }
    if (S.y < R.y0) {
      const v = Math.max(30, S.speed);
      if (tapped && !W.sprung && S.y >= R.y0 - Math.max(12, TRUNK.before * v)) {
        W.hop = W.sprung = S.time; W.lean = 1; W.miss = a >= TRUNK.reach; W.h0 = W.up || 0; S.air = Math.max(0.42, (R.y0 + TRUNK.on - S.y) / v); S.flight = { air: S.air, zone: null };
        ev.push({ jump: { x: r1(S.x), y: r1(S.y), half: 9 } }); say(W, S, 'hop'); tapSettled(S); return;
      }
      if (!W.hop && !(tapped && !W.sprung) && a < BESIDE + 1) {
        if (!W.side) W.side = Math.sign(d + 0.3 * S.vx) || -1;
        const q = ss((S.y - (R.y0 - 34)) / 32), m = W.side * Math.min(70 * dt, Math.max(0, BESIDE * q - d * W.side)); S.x = clamp(S.x + m, 4, 96); if ((S.tx - S.x) * W.side < 0) S.tx = S.x;
        if (S.vx * W.side < 0) S.vx *= 1 - q;
        W.up = heapAt(S.y, S.x - axisAt(S.y)); if (q > 0.3 && !W.shed) { W.shed = 1; say(W, S, 'shed', W.side); }
      } else W.up = 0;
      return;
    }
    W.lean = 0; if (!W.sprung) tapSettled(S);
    const made = W.hop && !W.miss; W.hop = 0;
    if (made) { W.on = S.time; W.wide = 0; W.tx0 = S.tx; say(W, S, 'on'); } else { W.off = -9; W.side = side; W.up = 0; }
  }
  if (W.on) {
    const t = clamp((S.y - R.y0) / (R.y1 - R.y0), 0, 1), want = S.tx - axisAt(S.y), lean = clamp(want / 16, -1, 1);
    W.wide = Math.abs(want) > 17 ? W.wide + dt : 0; W.tilt = lean;
    const x = axisAt(S.y) + lean * thick(S.y) * 0.5; S.vx = clamp((x - S.x) * 9, -26, 26); S.x += (x - S.x) * Math.min(1, 5 * dt);
    W.bend = TRUNK.bend * ss(t * 1.05) * (1 + 0.1 * Math.sin((S.time - W.on) * 9) * (1 - t)); W.up = backAt(S.y, W.bend);
    if (S.y >= R.y1 - 1) {
      W.leap = S.time; W.lean = 1; W.h0 = W.up; W.on = 0; S.air = TRUNK.air; S.flight = { air: S.air, zone: null, jump: true }; S.jumps = (S.jumps || 0) + 1; push(S, 10, 0.3); S.vx = 0;
      ev.push({ jump: { x: r1(S.x), y: r1(S.y), half: 9, big: true } }); say(W, S, 'throw'); return;
    }
    if (W.wide > 0.4) { W.off = S.time; W.side = Math.sign(want); W.h0 = W.up; W.on = 0; W.bend = 0; S.vx = W.side * 40; S.air = 0.45; S.flight = { air: 0.45, zone: null }; say(W, S, 'off', W.side); }
  } else if (W.off) {
    const x = axisAt(S.y) + W.side * (thick(S.y) + 5.5); if ((S.x - x) * W.side < 0) { S.x = clamp(x, 3, 97); if ((S.tx - S.x) * W.side < 0) S.tx = S.x; if (S.vx * W.side < 0) S.vx = 0; }
  }
}
