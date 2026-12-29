import { made, mist, puff, strip } from './slalomseafoam.js';
import { luckOf } from './slalomluck.js';
import { keep } from './slalompalette.js';
import { play, loopAt } from '../core/sfx.js';
import { bell, singing } from './slalomsong.js';
import { lean } from './slalomdepth.js';
import { LAY as LAYOUT, MORE, PICS, GATES } from './slalomsealong.js';
import { wayBy } from './slalomway.js';
import { openPictures } from './slalompictures.js';
import { ahead as nextBar, arcAt, friendStep, layMore, lifted, lineOf, meet, overSea, overShore, pitAt, pitStep, rideMore, seaLine, taps, thawStep, toIce, toSea, BELL, HOT, MEET, MORE_CROWDS, SHELF, STREAMS, bed } from './slalomseamore.js';
import { BELLS, FLEET, LIP, SHELVES, between, boatStep, flung, glide, inside, takeRope, towStep, towTo } from './slalomseaboat.js';
import { abeam, barOf, bars, bells, bergs, big, boat, boatNow, boatSee, fan, fast, finale, hum, lamps, roar, rope, shelves, slip, stood, wash } from './slalomseaboatart.js';
import { sweep, wave } from './slalomseawave.js';
import { hidesHer, isUp, standUp, through } from './slalomrise.js';
import { lies, swells } from './slalomswell.js';
import { SNOW } from './slalomsealand.js';
import { BERG, FLOE, GULFED, RISE as HIGH, WATER, ice, level, lying, seatsOf, tide } from './slalomseahigh.js';
import { bird, birdShade, friendsSea, friendsStand, friendsStep, onIce, pose, puffin, puffinShade, railOf, shy } from './slalomseafriends.js';
import { carriedBy, fallen, glow, gulfOpen, moreAir, moreGround, moreSea, moreSee } from './slalomseamoreart.js';

export { LAYOUT, PICS, GATES };

export const SEA = { silly: 1, calm: 1, light: 'dry' };
export const RULE = {
  build: 0.24, turn: 1.25, grass: 1.5, slow: 0.93, fast: 1.32, wet: 0.5,
  wall: 1.0, side: 0.35, puff: 0.22,
  drag: [12, 14.4, 16], sink: 26, least: 60,
  free: [11, 9, 5], ease: 16, dig: [1.2, 1.5, 2.6], across: 46, grip: 240,
  floe: 36, most: 78, edge: 0.95, bite: 50,
  pan: { v: 68, turn: 9, grip: 400, maxv: 105, reach: 22, surge: 12 },
};
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const r1 = v => Math.round(v * 10) / 10;
const SQUARE = 20;
const DOCK = SHELVES[0][0] - 14, SLIDE = DOCK - 85;
export const CROWDS = [[77, 806, 6], [90, 858, 7], [76, 908, 6], ...MORE_CROWDS];
const ICE = [[80, 1150, 'fs0', 'up'], [16, 1236, 'fs2', 'rest'], [88, 1262, 'fs1', null], [27, 1330, 'fs3', null], [30, 1392, 'fs0', 'bark'], [86, 1410, 'fs2', 'up'], [66, 1466, 'fs1', null], [76, 1520, 'fs1', 'rest'], [90, 1575, 'fs3', null], [10, 1660, 'fs0', null], [102, 1850, 'fs1', null], [-2, 1960, 'fs3', null], [102, 2130, 'fs0', null], [-1, 2370, 'fs1', null], [101, 2560, 'fs3', null], [-2, 2655, 'fs1', null], [102, 2820, 'fs0', null], [102, 2950, 'fs3', null], [101, 3210, 'fs1', null], [-1, 3392, 'fs3', null], [101, 3460, 'fs0', null], [-1, 3590, 'fs1', null]];
const LIE = [0, 1, 4, 5, 7];
const floeAt = (x, y, grow = 1) => LAYOUT.floes.findIndex(([fx, fy, a, b]) => ((x - fx) / (a * grow)) ** 2 + ((y - fy) / (b * grow)) ** 2 < 0.92);
export const lieAt = (x, y) => { const L = LAYOUT.land, r = L[Math.round((y - 2) / 4)]; return r ? r[clamp(Math.round((x - 2) / 4), 0, r.length - 1)] : '.'; };
const RUN = [[50, MEET.at], ...BELLS.filter(b => b[3] === 0).map(([x, y, k]) => [x - 16 * k, y]), [50, DOCK - 20], [50, DOCK + 400]];
export const runX = y => { let i = 0; while (i < RUN.length - 2 && y > RUN[i + 1][1]) i++; const [x0, y0] = RUN[i], [x1, y1] = RUN[i + 1]; return x0 + (x1 - x0) * ss((y - y0) / (y1 - y0)); };

export const WAIT = 5800;
const along = (P, y) => { let i = 1; while (i < P.length - 1 && P[i][1] < y) i++; const a = P[i - 1], b = P[i]; return a[0] + (b[0] - a[0]) * ss((y - a[1]) / (b[1] - a[1])); };
const toFloe = S => { const W = S.world, on = W.st === 'sea' && W.fl >= 0 ? W.fl : -1; return LAYOUT.floes.find((f, i) => i > on && f[1] + f[3] * 0.4 > S.y); };
export function path(S) {
  const W = S.world, Y = LAYOUT;
  if (W.st === 'ride') return W.ride.boat ? towTo(S) : runX(S.y + 10);
  if (W.st === 'jetty') return 50;
  if (W.st !== 'snow' || S.y > Y.lip) { const F = toFloe(S); return F ? F[0] : S.x; }
  return along(S.tight || (S.y > Y.fork.y && Math.abs(S.x - Y.chute[0]) < 14) ? WAY.brave : WAY.safe, S.y + 8 + (S.speed || 40) * 0.1);
}
export function words(S, g) {
  const W = S.world, Y = LAYOUT, side = x => (x < S.x ? 'left' : 'right');
  if (W.st === 'ride') {
    const R = W.ride, q = BELLS.find(b => b[1] > S.y), ice = nextBar(W), to = q ? { x: q[0], y: q[1] } : { x: 50, y: Y.jetty[0] };
    if (R.free) return ['The slip goes up onto the jetty. Tap at the very top of it, and you fly up to ring the bell.', { x: 50, y: LIP }];
    if (ice != null) return [R.boat ? 'Ice ahead. Stay right behind the boat to go through where it breaks it, or tap as you cross its wave, and leap over.' : 'Ice across the way. Tap to hop it.', { x: S.x, y: ice[0] }];
    if (R.boat && W.fly) return ['The next boat has a rope for you. Steer for it.', { x: towTo(S), y: FLEET[W.boat.i + 1].meet }];
    if (R.boat && FLEET[W.boat.i].off && S.y > FLEET[W.boat.i].win - 150) return [`The next boat is coming in on the ${FLEET[W.boat.i].side > 0 ? 'right' : 'left'}. Hold on: where this one turns off, you fly over the ice to its rope.`, { x: 50 + 40 * FLEET[W.boat.i].side, y: SHELVES[W.boat.i][0] }];
    if (R.boat && W.wave) return [q ? `The iceberg’s wave is coming in behind you. Hold on to the rope, and swing out to the ${side(q[0])} for the bell.` : 'The iceberg’s wave is coming in behind you. Hold on to the rope: the boat is making for the jetty.', to];
    if (!q) return ['It’s taking you in to the jetty.', to];
    return [R.boat ? `The boat is towing you. Swing out wide to the ${side(q[0])} and ring the bell there: each one makes the boat go faster.` : `Two sea lions are pushing the ice. Steer by the bell on the ${side(q[0])}, close enough to ring it.`, to];
  }
  if (W.st === 'jetty') return ['Straight along the jetty to the finish.', { x: 50, y: Y.fin }];
  if (W.st !== 'snow' || S.y > Y.lip) {
    const F = toFloe(S), at = F ? { x: F[0], y: F[1] } : { x: S.x, y: Y.rise };
    if (W.st === 'sunk') return ['A sea lion is bringing you back onto the ice.', at];
    if (!F || W.due != null) return [dry(W) ? 'Keep going. The boat is throwing you a rope.' : 'Keep going, as straight as you can.', at];
    return [W.fl >= 0 ? `Turn now, while you’re on the ice, for the next floe on the ${side(F[0])}. Tap at its end to leap off it.` : 'Hold still on the water, and tap as you meet a swell to skip off it. Turn hard out here and you sink.', at];
  }
  if (S.y > Y.fork.y + 21) return ['The shore is close. Tap as you reach it, to leap out toward the first floe.', { x: 50, y: Y.lip }];
  if (g.alt || (S.y > Y.fork.y && Math.abs(S.x - Y.chute[0]) < 14)) return ['Two ways to the shore: between the rocks is quicker, with a deep gap to leap: tap near its edge, or you fall in. Round the headland on the right is safe, and the puffins lend you speed.', { x: Y.fork.brave[0], y: Math.max(g.y, S.y) }];
  const w = STREAMS.findIndex((s, i) => s.b != null && W.op[i] != null && bed(i, 50).y > S.y + 6 && bed(i, 50).y < S.y + 100); if (w >= 0 && bed(w, S.x).h > 1.6) return [`A stream has opened. Tap at its edge to leap it, or cross on the ${side(STREAMS[w].b)}, where the snow still lies.`, { x: S.x, y: bed(w, S.x).y }];
  return [`Pass the next flag on its ${g.pass < 0 ? 'left' : 'right'}, the side its flag points to. In between, go straight: it saves up speed.`, { x: g.x, y: g.y }];
}
export const flown = (S, y) => y > LAYOUT.rise - 34 && y < LIP;
export const gaps = (S, y0, y1) => y1 > LAYOUT.lip;
export const led = (S, y) => y > LAYOUT.lip && y < LAYOUT.jetty[0];
export const wisp = (S, p) => (p.y > LAYOUT.lip && p.y < LAYOUT.jetty[0] && floeAt(p.x, p.y) < 0 ? ['190,240,255', 1.5] : ['28,96,168', 1.45]);
export const spot = () => LAYOUT.floes[0][1];
export function afresh(S) { const W = S.world; delete W.rubAt; delete W.grAt; for (const L of [W.op, W.fr]) for (const k of Object.keys(L)) L[k] = S.time - 9; W.tap = null; }
export const FLAGS = [[45, -1, 84], [55, 1, 141], [43, -1, 198], [66, 1, 312], [34, -1, 436], [69, 1, 556], [36, -1, 670]];
const KEEP = [[0, 60], [700, 9999]], bys = FLAGS.map(([pole, pass, y]) => [pole + pass * 6.5, 20, y]);
export const WAY = { safe: wayBy(LAYOUT.safe, bys, KEEP), brave: wayBy(LAYOUT.way, bys, KEEP, 0.5) };
export function lay(S, P, L) {
  const Y = LAYOUT;
  S.fast = (S.fast || 0) + (P.fast ?? 8);
  S.world = { kind: 'sea', lip: Y.lip, run: 0.25, top: 1, ev: [], st: 'snow', sunk: 0, sinks: [], n: 0, up: {}, swell: { top: 1 } }; layMore(S.world);
  L.part('save', 'Save it');
  for (const [pole, pass, y] of FLAGS) Object.assign(L.gate(pole + pass * 10, y - L.y, 20), { kind: 'single', pole, pass });
  L.part('choose', 'Straight, or round the headland');
  const F = Y.fork, q = L.gate(F.brave[0], F.y + 20 - L.y, F.brave[1]); q.alt = { x: F.safe[0] - 2.5, w: F.safe[1] + 5 };
  L.part('shore', 'The shore', Y.lip - 40);
  S.ramps.push({ x: 50, y: Y.lip, half: 60, air: 0.85, roll: true, lip: true });
  L.part('floes', 'Floe to floe', Y.shore + 60);
  L.part('ride', 'The ride', Y.rise);
  L.part('harbor', 'The jetty', Y.jetty[0]);
  L.gate(50, Y.fin - 45 - L.y, 17);
  for (const [x, y, v, k] of Y.trees) if (x > -4 && x < 104 && y > 8 && y < 1000) S.obs.push({ x, y, r: r1((v === 8 ? 1.2 : 2) * k), kind: 'tree', edge: 1 });
  S.obs.sort((a, b) => a.y - b.y);
}

const say = (W, S, k, ...a) => W.ev.push([S.time, k, ...a]);
export function step(S, dt, ev) {
  const W = S.world, Y = LAYOUT;
  if (!S.started || S.ended) return;
  if (W.pit && W.pit.in) pitStep(S, W);
  if (S.down > 0) { W.run = Math.min(W.run, 0.1); return; }
  if (W.st === 'snow' && !(S.air > 0)) lifted(S, W, dt);
  boatStep(S, W, dt); taps(S, W); friendStep(S, W);
  if (W.st === 'snow') return onSnow(S, W, Y, dt, ev);
  if (W.st === 'sea') return onSea(S, W, Y, dt, ev);
  if (W.st === 'sunk') return inSea(S, W, Y, dt);
  if (W.st === 'ride') return onRide(S, W, Y, dt, ev);
  const [j0, j1, jh] = Y.jetty;
  const h = jh - 2.2 + (SQUARE - jh) * ss((S.y - j1 - 6) / 34); if (Math.abs(S.x - 50) > h) { const d = Math.sign(S.x - 50); S.x = 50 + d * Math.max(h, Math.abs(S.x - 50) - 60 * dt); if (S.vx * d > 0) S.vx *= S.y < j1 + 6 ? 0.3 : 1 - 9 * dt; S.tx = clamp(S.tx, 50 - h, 50 + h); }
  if (W.toss && S.air > 0 && S.y > BELL - 3 && !W.rang) { W.rang = S.time; say(W, S, 'bell'); }
  W.top = 0.86; if (S.y > j0 && !W.plank && !(S.air > 0)) { W.plank = 1; say(W, S, 'plank'); }
}
export const keepsThumb = S => S.air > 0 && ((S.world.st === 'snow' && !!S.world.leapt) || !!S.world.hop);
export const SNOWS = lies(SNOW), ROLL = { run: 9, back: 5, most: [-0.2, 0.34], clear: [50, 14], over: 1.032 };
const by = (x, y) => { let k = 1; for (let i = 0; i < STREAMS.length; i++) { const B = bed(i, x), d = y - B.y; k = Math.min(k, d < 0 ? ss((-d - B.h - ROLL.clear[0]) / 22) : ss((d - B.h - ROLL.clear[1]) / 14)); } return k; };
const roll = swells(SNOWS, (x, y) => ss((y - 20) / 40) * ss((SHELF - 60 - y) / 40) * by(x, y), ROLL);
const ASIDE_V = 80;
export const STANDS = [[57.5, 199, 6, 11], [59.5, 216, 5.5, 8], [57.5, 450, 12.5, 13], [41, 669, 3, 4], [50.5, 668, 3.5, 4], [58.5, 691, 6, 14, 0.6]];
const LEADS = 11, wideAt = ([, y, a, b], at) => { const d = (at - y) / b, k = Math.sqrt(Math.max(0, 1 - Math.max(-0.5, d) ** 2)), up = (at - (y - b - LEADS)) / (0.5 * b + LEADS); return (a + 1.3) * k * (d < -0.5 ? clamp(up, 0, 1) : 1); };
function pastStands(S, W) {
  for (const T of STANDS) {
    const w = S.y > T[1] - T[3] - LEADS && S.y < T[1] + T[3] ? wideAt(T, S.y) : 0, cx = T[0] + (T[4] || 0) * Math.max(-T[3], S.y - T[1]), d = S.x - cx; if (Math.abs(d) >= w) { if (W.by === T && !w) W.by = null; continue; }
    if (W.by !== T) { W.by = T; W.bySide = Math.sign(Math.abs(d) > 1 ? d : S.tx - cx) || 1; } const s = W.bySide; S.x = cx + s * w; if (s * S.vx < 0) S.vx = 0; if (s * (S.tx - cx) < w) S.tx = S.x; W.rub = true;
  }
}
function onSnow(S, W, Y, dt, ev) {
  thawStep(S, W, dt); if (W.pit) return;
  const [cx, c0, c1, ch] = Y.chute, flying = S.air > 0;
  if (flying && W.hop && S.y > c0 - 4 && S.y < c1 && Math.abs(S.x - cx) > ch - 1.1 && Math.abs(S.x - cx) < ch + 3.5) { S.x += clamp(cx + Math.sign(S.x - cx) * (ch - 1.1) - S.x, -ASIDE_V * dt, ASIDE_V * dt); if ((S.x - cx) * S.vx > 0) { S.vx = 0; W.hop.line = lineOf(S); W.hop.line.off = 0; S.tx = S.x; } }
  const rolls = roll(S, W, dt);
  if (!flying && S.y < Y.lip && !(W.inS >= 0)) {
    const on = lieAt(S.x, S.y), turn = Math.min(1, Math.abs(S.vx) / 62);
    W.on = on;
    const room = ch - 1.1; W.rub = false; pastStands(S, W);
    if (S.y > c0 - 4 && S.y < c1 && Math.abs(S.x - cx) < ch + 3.5) {
      W.chute = 1;
      if (Math.abs(S.x - cx) > room) { S.x += clamp(cx + Math.sign(S.x - cx) * room - S.x, -ASIDE_V * dt, ASIDE_V * dt); S.tx = clamp(S.tx, cx - room, cx + room); if (Math.abs(S.vx) > 3) { S.vx *= 0.4; W.rub = true; } }
    } else if (on === 'r') {
      let d = 0; for (let k = 1; k < 12 && !d; k++) { if (lieAt(S.x + k * 2, S.y) !== 'r' && S.x + k * 2 < 98) d = 1; else if (lieAt(S.x - k * 2, S.y) !== 'r' && S.x - k * 2 > 2) d = -1; }
      S.x += d * 58 * dt; S.vx = 0; S.tx = S.x + d * 4; W.rub = true; if (S.speed > 30) S.speed -= 130 * dt;
    }
    if (W.rub) { W.run = Math.max(0, W.run - RULE.wall * dt); if (S.speed > 38) S.speed -= 60 * dt; if (!(W.rubAt > S.time - 0.28)) { W.rubAt = S.time; say(W, S, 'rub', r1(S.x)); } }
    const grass = on === 'g' || on === 'w';
    W.run = clamp(W.run + (grass ? -RULE.grass : RULE.build * Math.max(0, 1 - turn / 0.4) - RULE.turn * Math.max(0, turn - 0.3)) * dt, 0, 1);
    W.top = grass ? RULE.wet : lerp(RULE.slow, RULE.fast, W.run) * (1 + HOT.k * W.hot + (W.wind || 0)) * rolls;
    if (!grass && W.run > 0.4 && S.speed > 45) S.speed += (9 + 2 * W.hot) * W.run * (1 - turn) * dt;
    if (grass && S.speed > 34) S.speed -= 26 * dt;
    if (grass && !(W.grAt > S.time - 0.4)) { W.grAt = S.time; say(W, S, on === 'w' ? 'wade' : 'grass', r1(S.x)); }
    for (let i = 0; i < CROWDS.length; i++) if (!W.up[i]) {
      const [x, y] = CROWDS[i]; if (S.y > y - 13 && Math.abs(S.x - x) < 13 && S.y < y + 8) { W.up[i] = S.time; W.run = Math.min(1, W.run + RULE.puff); S.speed += 8; say(W, S, 'puffins', i); }
    }
  }
  if (S.y >= Y.lip && !W.leapt) {
    W.leapt = S.time; W.leap = 'shore'; W.off = W.hop && W.hop.shore ? W.hop.line : toSea(S); const s = Math.min(1, Math.abs(S.vx) / 60); S.speed *= 1 - RULE.side * s; W.offV = r1(S.speed); say(W, S, 'leap', r1(S.speed)); W.wet = true;
  }
  if (S.air > 0 && W.leapt) overShore(S, W.off, dt);
  if (W.leapt && !flying) { W.leap = null; W.st = 'sea'; W.x = S.x; W.y = S.y; W.v = Math.max(RULE.least, S.speed); W.vx = S.vx; W.ax = S.tx; W.top = 1; say(W, S, 'touch', r1(S.x), r1(S.y)); if (ev) ev.push({ mark: S.y }); }
}
const put = (S, W) => { S.x = W.x; S.y = W.y; S.vx = W.vx; S.speed = W.v; };
const nextFloe = y => LAYOUT.floes.find(q => q[1] > y + 5);
function skim(q, tx, dt) {
  const f = floeAt(q.x, q.y);
  if (f >= 0) {
    const F = LAYOUT.floes[f], stay = q.y < F[1] + F[3] * 0.45, T = stay ? Math.max(0.24, (F[1] + F[3] * RULE.edge - q.y) / Math.max(40, q.v)) : toIce(q.y, q.v), room = stay ? F[2] * (Math.sqrt(Math.max(0.1, 0.92 - ((q.y - F[1]) / F[3]) ** 2)) - 0.12) : 99,
      want = clamp((clamp(tx, F[0] - room, F[0] + room) - q.x) / T, -RULE.bite, RULE.bite); q.vx += clamp(want - q.vx, -300 * dt, 300 * dt);
    q.v = Math.min(RULE.most, Math.max(q.v, 30) + RULE.floe * dt); q.ax = tx; q.dig = 0;
  } else {
    const c = SEA.calm, F = nextFloe(q.y), T = Math.max(0.34, ((F ? F[1] : LAYOUT.rise + 40) - q.y) / Math.max(30, q.v)), want = clamp((tx - q.x) / T, -RULE.across, RULE.across), off = tx - q.ax;
    q.vx += clamp(want - q.vx, -RULE.grip * dt, RULE.grip * dt); q.ax += clamp(off, -RULE.ease * dt, RULE.ease * dt);
    const deep = Math.max(0, Math.abs(off) - RULE.free[c]); q.v -= (RULE.drag[c] + RULE.dig[c] * deep) * dt; q.dig = Math.min(1, deep / 12);
  }
  q.x += q.vx * dt; q.y += q.v * dt; if (q.x < 4 || q.x > 96) { q.x = clamp(q.x, 4, 96); q.vx = 0; }
  return f;
}
export function ahead(S) {
  const W = S.world, on = W.st === 'sea', H = S.air > 0 ? (on ? W.hop && W.hop.line : W.off) : null, q = on ? { x: W.x, y: W.y, v: W.v, vx: W.vx, ax: W.ax, dig: 0 } : { x: S.x, y: S.y, v: S.speed, vx: S.vx, ax: S.tx, dig: 0 }, L = [[q.x, q.y, 0]], y0 = q.y; let off = !on || floeAt(q.x, q.y) < 0, hit = false;
  for (let i = 0; i < 150; i++) {
    if (H && i / 30 < S.air) { q.vx = seaLine(S, H, q.x, q.y, q.vx, q.v, 1 / 30); q.x += q.vx / 30; q.y += q.v / 30; q.ax = S.tx; off = true; L.push([q.x, q.y, 0]); continue; }
    const f = skim(q, S.tx, 1 / 30); if (f < 0) off = true; else if (off && q.y > y0 + 6) { hit = true; break; }
    L.push([q.x, q.y, f >= 0 ? 1 : 0]); if (q.y > LAYOUT.rise - 34) { hit = true; break; } if (f < 0 && q.v < RULE.sink) break;
  }
  return { L, hit, x: q.x, y: q.y };
}
function onSea(S, W, Y, dt, ev) {
  if (W.ax == null) W.ax = S.tx;
  const hop = W.hop, over = overSea(S, W, dt), at = over ? -1 : floeAt(W.x, W.y);
  if (dry(W)) meet(S, W);
  if (over) { put(S, W); return; }
  if (at >= 0) { if (W.fl !== at) { W.fl = at; W.flAt = S.time; W.flN = (W.flN || 0) + 1; W.flX = W.x; say(W, S, 'floe', at, r1(W.v)); } }
  else if (W.fl != null && W.fl >= 0) { W.fl = -1; say(W, S, 'off', r1(W.x), r1(W.y)); }
  const f = skim(W, S.tx, dt); W.wet = f < 0;
  if (f < 0 && W.dig > 0.25 && !(W.dugAt > S.time - 0.3)) { W.dugAt = S.time; say(W, S, 'dig', r1(W.x), r1(W.y), W.dig); }
  if (f < 0 && W.y > MEET.at - (hop && W.due != null ? MEET.near : 0)) return board(S, W, Y, ev);
  if (f < 0 && W.v < RULE.sink) {
    const next = Y.floes.findIndex(q => q[1] - q[3] * 0.4 > W.y), F = Y.floes[next], [nx, ny] = F ? fromIce(F, W.x + W.vx * 0.2, W.y + W.v * 0.2) : [], to = F ? [F[0] + nx * F[2] * RIM, F[1] + ny * F[3] * RIM] : [50, Y.rise - 30], land = F ? [F[0] + nx * F[2] * 0.5, F[1] + ny * F[3] * 0.5] : null;
    W.st = 'sunk'; W.sunk++; W.sinks.push([r1(W.x), r1(W.y)]); W.sink = { at: S.time, x: W.x, y: W.y, vx: W.vx, v: W.v, to, next, land, go: clamp(Math.hypot(to[0] - W.x, to[1] - W.y) / 62, 0.7, 1.9) }; say(W, S, 'sink', r1(W.x), r1(W.y));
  }
  put(S, W);
}
const UNDER = 0.95, TOSS = 0.46, RIM = 1.18;
const fromIce = (F, x, y) => { const a = (x - F[0]) / F[2], b = Math.min(-0.25, (y - F[1]) / F[3]), d = Math.hypot(a, b) || 1; return [a / d, b / d, d]; };
function inSea(S, W, Y, dt) {
  const K = W.sink, e = S.time - K.at;
  if (e < UNDER) { const k = Math.exp(-dt * 4); K.v *= k; K.vx *= k; W.x += K.vx * dt; W.y += K.v * dt; if (K.land) { const F = Y.floes[K.next], a = (W.x - F[0]) / F[2], b = (W.y - F[1]) / F[3], d = Math.hypot(a, b); if (d < RIM) { W.x = F[0] + a / d * RIM * F[2]; W.y = F[1] + b / d * RIM * F[3]; } } K.x = W.x; K.y = W.y; W.v = K.v; W.vx = K.vx; }
  else if (K.up != null) {
    const q = clamp((S.time - K.up) / TOSS, 0, 1), y0 = W.y; W.x = lerp(K.to[0], K.land[0], q); W.y = lerp(K.to[1], K.land[1], q); W.v = Math.max(8, (W.y - y0) / Math.max(dt, 1e-3)); W.vx = 0;
    if (q >= 1) { W.st = 'sea'; W.v = 58; W.ax = S.tx; K.end = S.time; W.fl = K.next; W.flAt = S.time - 0.2; W.flN = (W.flN || 0) + 1; W.flX = W.x; say(W, S, 'floe', K.next, 58); }
  }
  else {
    if (!K.nose) { K.nose = 1; say(W, S, 'nose', r1(W.x)); }
    const q = clamp((e - UNDER) / K.go, 0, 1), k = q * q * (1.8 - 0.8 * q), y0 = W.y; W.x = K.x + (K.to[0] - K.x) * ss(k); W.y = K.y + (K.to[1] - K.y) * k; W.v = Math.max(8, (W.y - y0) / Math.max(dt, 1e-3)); W.vx = 0;
    if (q >= 1) { say(W, S, 'out', r1(W.x), r1(W.y)); if (K.land) K.up = S.time; else { W.st = 'sea'; W.v = 58; W.vx = 0; W.ax = S.tx; K.end = S.time; } }
  }
  const tx = clamp(S.tx, W.x - 9, W.x + 9); S.carry = (S.carry || 0) + tx - S.tx; S.tx = tx;
  put(S, W);
}
const HAUL = 55;
const dry = W => W.sunk <= (SEA.calm === 0 ? 1 : 0);
function board(S, W, Y, ev) {
  const boat = dry(W) && !!W.boat; if (ev) ev.push({ mark: S.y });
  W.st = 'ride'; W.wet = true; W.fl = -1; W.hop = W.leap = null; W.ride = { at: S.time, boat, y0: W.y, j: Math.max(0, BELLS.findIndex(q => q[1] > W.y)), surge: 0, x0: W.x, v0: W.v, vx0: W.vx, ...(boat ? takeRope(S, W) : {}) };
  say(W, S, boat ? 'rope' : 'pan', r1(W.x)); put(S, W);
}
function onRide(S, W, Y, dt, ev) {
  const R = W.ride;
  if (S.carry && !R.free && S.time - R.at < 2.5) { const m = clamp(-S.carry, -HAUL * dt, HAUL * dt); S.carry += m; S.tx = clamp(S.tx + m, 3, 97); }
  if (R.boat) {
    if (W.fly) between(S, W, dt); else { W.wet = true; if (R.free) glide(S, W, dt); else towStep(S, W, dt, ev); }
    if (W.y >= LIP) { const a = flung(R.fling); R.off = S.time; R.x = W.x; W.st = 'jetty'; W.wet = false; if (R.fling != null) W.toss = S.time; S.air = a; S.flight = { air: a, zone: null, jump: true }; W.vx = (50 - W.x) * 0.8; say(W, S, 'slip', r1(a), R.fling != null ? 1 : 0); if (ev) ev.push({ mark: S.y }); put(S, W); S.tx = 50; return; }
    return put(S, W);
  }
  const D = RULE.pan, e = S.time - R.at, home = ss((W.y - SLIDE) / 62);
  rideMore(S, W, dt);
  const tx = lerp(clamp(S.tx, 9, 91), 50, home), want = lerp(R.vx0, clamp((tx - W.x) * D.turn, -D.maxv, D.maxv), ss(e / 0.5));
  W.vx += clamp(want - W.vx, -D.grip * dt, D.grip * dt); W.x += W.vx * dt; inside(W, 14.5, dt, 9);
  R.surge = Math.max(0, R.surge - 11 * dt);
  const v = lerp(D.v + R.surge, 40, ss((W.y - SLIDE - 20) / 66)); W.v += (v - W.v) * Math.min(1, dt * 2.4);
  if (home > 0) S.tx += (W.x - S.tx) * Math.min(1, dt * 5);
  W.y += W.v * dt;
  while (R.j < BELLS.length && W.y >= BELLS[R.j][1]) {
    const hit = Math.abs(W.x - BELLS[R.j][0]) < D.reach; if (hit) { W.n++; (W.got = W.got || [])[R.j] = 1; R.surge = D.surge; } say(W, S, hit ? 'ding' : 'past', R.j, W.n, r1(W.x)); R.j++; if (R.j === BELLS.length - 1 && ev) ev.push({ mark: S.y });
  }
  if (W.y >= DOCK) {
    R.off = S.time; R.x = W.x; W.panned = R; W.vx = 0; W.v = 60; W.ride = { boat: true, i: 0, at: S.time, y0: W.y, j: BELLS.findIndex(b => b[3] > 0), surge: 0, x0: W.x, v0: W.v, vx0: 0, bars: {}, bumps: R.bumps }; W.boat.i = 0; W.fly = { at: S.time, y: W.y, x: W.x, q: 0, air: 0, tx: S.tx, vx: 0 }; W.shelf = 0; say(W, S, 'dock', W.n); if (ev) ev.push({ mark: S.y }); return put(S, W);
  }
  put(S, W);
}

const RUNS = new WeakMap(), LINE = 'slalom:world:sea:last', DRY = 'slalom:world:sea:dry';
const kept = k => { try { return localStorage.getItem(k); } catch { return null; } }, keepIt = (k, v) => { try { localStorage.setItem(k, v); } catch {  } };
export const beenDry = () => kept(DRY) === '1';
const lineKey = S => LINE + (S.remix ? ':r' : '');
function runOf(S, o, anew) {
  const t = (S.time || 0) + (o && o.stop ? o.stop.t : 0); let R = RUNS.get(S);
  if (!R || t < R.t - 0.05) { let old = null; try { old = JSON.parse(kept(lineKey(S)) || 'null'); } catch {  } RUNS.set(S, R = { t, dt: 0, n: 0, seen: 0, path: [], birds: [], rings: [], said: {}, line: [], spray: [], old, dry: beenDry() }); }
  if (t !== R.t) { R.dt = Math.min(0.05, Math.max(0, t - R.t)); R.t = t; R.n++; R.drawn = false; } if (anew) { if (R.drawn) R.dt = 0; R.drawn = true; }
  R.now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0; R.stop = o && o.stop ? o.stop.t : 0;
  return R;
}
let HUSH = false;
const snd = f => { if (!HUSH) try { f(); } catch {  } };
const NOTES = [0, 4, 7, 12, 16, 19];
const spray = (R, x, y, n, wide, tall, life = 0.8, up = 0) => { for (let i = 0; i < n; i++) { const h = hash(i * 3.7 + R.n), h2 = hash(i * 7.9 + R.n * 1.3); R.spray.push([x + (h - 0.5) * wide * 0.7, y + (h2 - 0.5) * wide * 0.4, (h - 0.5) * wide * 1.5, tall * (0.3 + 0.7 * hash(i * 2.9 + R.n)), R.t + 0.18 * hash(i * 4.3), life * (0.6 + 0.6 * h2), 0.22 + 0.6 * hash(i * 1.7) ** 2, up]); } if (R.spray.length > 420) R.spray.splice(0, R.spray.length - 420); };
const ring = (R, x, y, big = 9, life = 1.6) => { R.rings.push([x, y, R.t, big, life]); if (R.rings.length > 40) R.rings.shift(); };
const fly = (R, i) => { if (R['up' + i] == null) { upPuffins(R, i); snd(() => { play('wings', { gain: 1 }); play('puffin', { gain: 0.8, delay: 0.1 }); }); } };
function see(S, R) {
  if (R.did === R.n && R.did !== undefined && R.t === R.dt0) return; R.did = R.n; R.dt0 = R.t;
  const W = S.world, E = W.ev, P = R.path;
  if (!P.length || R.t > P[P.length - 1][2]) { P.push([R.x, R.y, R.t, W.run, S.air > 0]); if (P.length > 200) P.shift(); }
  if (S.started && !S.ended && W.st === 'snow') for (let i = 0; i < CROWDS.length; i++) { const [x, y] = CROWDS[i], d = y - R.y; if (d > 0 && d < 46 && Math.abs(R.x + (S.vx || 0) * d / Math.max(40, S.speed) * 0.5 - x) < 12) fly(R, i); }
  if (S.started && !(S.down > 0) && R.y > 0) R.line[Math.floor(R.y / 16)] = r1(R.x);
  if (R.seen > E.length) R.seen = 0;
  for (; R.seen < E.length && E[R.seen][0] <= S.time + 0.01; R.seen++) {
    const [t0, k, a, b] = E[R.seen];
    if (S.time - t0 > 0.4) { if (k === 'puffins') upPuffins(R, a, t0); else if (k === 'leap') R.up9 = t0; else if (k === 'ding') { (R.rung = R.rung || [])[a] = t0; if (W.boat && W.ride && W.ride.boat) ((R.per ||= [])[BELLS[a][3]] ||= { aglow: [] }).aglow.push(t0); } continue; }
    if (k === 'rub') snd(() => { play('scrape', { gain: 0.5, rate: 1.1 }); play('mist', { gain: 0.7, rate: 1.5 }); });
    else if (k === 'grass') snd(() => play('slush', { gain: 0.5, rate: 1.3 }));
    else if (k === 'wade') { spray(R, R.x, R.y + 2, 12, 9, 5, 0.6); snd(() => play('splash1', { gain: 0.45, rate: 1.4 })); }
    else if (k === 'puffins') { fly(R, a); snd(() => { bell(a, { vel: 0.4 }) || play('medal', { gain: 0.3, rate: 2 ** (NOTES[a] / 12), lp: 5200 }); }); }
    else if (k === 'leap') { upPuffins(R, 9); snd(() => { play('wings', { gain: 0.9, delay: 0.1 }); play('gulls', { gain: 0.7, delay: 0.2 }); }); }
    else if (k === 'touch') { spray(R, a, b, 46, 26, 11, 0.95); ring(R, a, b, 14); snd(() => { play('splash1', { gain: 0.8 }); play('swash', { gain: 0.8 }); }); }
    else if (k === 'floe') { spray(R, R.x, R.y, 14, 14, 5, 0.6); snd(() => { play('land', { gain: 0.6 }); play('ice', { gain: 0.8, rate: 0.94 + 0.05 * a }); }); }
    else if (k === 'off') { spray(R, a, b, 22, 16, 7, 0.7); ring(R, a, b, 10); snd(() => play('splash1', { gain: 0.55, rate: 1.2 })); }
    else if (k === 'dig') { spray(R, a, b + 1, 16, 16, 5 + 5 * E[R.seen][4], 0.6); snd(() => play('slush', { gain: 0.35 + 0.4 * E[R.seen][4], rate: 0.8 })); }
    else if (k === 'sink') { spray(R, a, b, 30, 14, 8, 0.8); ring(R, a, b, 12, 2); ring(R, a, b + 1, 7, 1.4); snd(() => { play('plunge2', { gain: 0.8 }); play('bubbles', { gain: 0.9, delay: 0.25 }); }); }
    else if (k === 'nose') { spray(R, R.x, R.y, 24, 12, 7, 0.7); snd(() => { play('splash1', { gain: 0.6, rate: 0.9 }); play('bark', { gain: SEA.silly ? 0.95 : 0.45, delay: 0.15 }); }); }
    else if (k === 'out') { spray(R, a, b, 24, 16, 6, 0.7); snd(() => { play('swash', { gain: 0.7, rate: 1.2 }); if (SEA.silly) play('bark', { gain: 0.7, rate: 1.12, delay: 0.3 }); }); }
    else if (k === 'pan') snd(() => { play('bark', { gain: 0.9 }); play('swash', { gain: 0.8, rate: 1.1 }); play('ice', { gain: 0.7 }); });
    else if (k === 'dock') { spray(R, 50, LAYOUT.jetty[0] - 2, 26, 26, 6, 0.8); snd(() => { play('swash', { gain: 0.9, rate: 0.8 }); play('land', { gain: 0.6, delay: 0.3 }); }); }
    else if (k === 'plank') snd(() => { play('clatter1', { gain: 0.35, rate: 0.8 }); play('clatter2', { gain: 0.3, rate: 0.75, delay: 0.16 }); });
    else if (!boatSee(S, R, k, E[R.seen], { spray, ring, snd })) moreSee(S, R, k, E[R.seen], { spray, ring, snd });
  }
  const near = clamp((R.y - 560) / 500, 0, 1) * (S.started ? 1 : 0); if (near > 0.004) { const loud = roar(S, R); snd(() => loopAt('waves', near ** 1.4 * (W.st === 'ride' ? 0.7 : 1) + loud, 1200 + 6000 * near, loud > 0 ? 0.18 : 0.5)); }
  for (const c of ICE) if (c[3] && c[3] !== 'rest' && !R.said['b' + c[1]] && R.y > c[1] - 60 && R.y < c[1]) { R.said['b' + c[1]] = R.t; if (SEA.silly) snd(() => play('bark', { gain: 0.42, rate: 0.95 + 0.2 * hash(c[1]), pan: (c[0] - 50) / 60 })); }
  if (!HUSH && typeof document !== 'undefined') { const wet = inky(S), c = document.documentElement.classList; if (c.contains('sl-sea') !== wet) c.toggle('sl-sea', wet); }
  R.drift = R.drift || (n => (R.aside || {})[LIE[n]] || 0);
  hum(S, R, snd); finale(S, R, { spray, ring, snd }); friendsStep(S, R, { spray, ring, snd, live: !HUSH });
  if (HUSH) return;
  if (W.ride && !W.sunk && !R.across) { R.across = true; if (!beenDry()) keepIt(DRY, '1'); }
  if (R.y > LAYOUT.fin && !R.kept) { R.kept = true; if (!S.practice) { const L = []; for (let i = 0; i < R.line.length; i++) L.push(R.line[i] ?? null); keepIt(lineKey(S), JSON.stringify({ line: L, sinks: W.sinks })); } }
}
const LOOKS = [0.84, 0.25];
export function view(S, o, tall) {
  const end = o.stop && !o.calm ? ss((o.stop.t - 0.3) / 1.4) : 0, Z = 0.78; if (end > 0) return { e: end, z: lerp(1, Z, end), top: S.finish + 56 - tall / Z };
  const Y = LAYOUT, y = o.y, e = o.calm ? 0 : ss((y - Y.lip + 130) / 150) * (1 - ss((y - 2330 - MORE) / 150)); if (e <= 0) return null;
  const z = lerp(1, LOOKS[0], e); return { e, z, top: y - tall / z * LOOKS[1] };
}
export { HIGH as RISE, rises as rise };
export const FEEL = { high: SNOWS, gain: 5, hop: 3, thump: 10, fall: 120, level: S => S.world.st !== 'snow' || S.world.inS >= 0 || !!S.world.pit || S.y > SHELF - 10 };
function rises(S, o) { const R = runOf(S, o), A = ART(), y = o.y + (o.stop ? o.stop.dy || 0 : 0); tide(y); return { nought: level(y), over: fallen(S, R, A), fell: gulfOpen(S) }; }
export const seats = seatsOf(S => (S.world.ride && !(S.air > 0) ? carried(S) : null));
export const nearer = S => (isUp() && S.world.ride && !S.world.ride.boat ? 0.55 * carried(S) : null);
const risen = S => { const W = S.world, R = W.ride; if (!R) return 0; const a = ss((S.time - R.at - 0.1) / 0.75); return R.off ? a * (1 - ss((S.time - R.off - 0.12) / 0.2)) : a; };
const drawnAt = S => { const y = S.world.y, R = RUNS.get(S); return R && Math.abs(R.y - y) < 3 ? R.y : y; };
const arc = S => { const R = S.world.ride; return R && R.arcs && !R.off ? arcAt(R, drawnAt(S)) : 0; };
export const aloft = S => (arc(S) > 1 || S.world.pit || tossed(S) > 1 ? 1 : 0);
const SUN = [1.5, -0.52], SUNWAY = Math.atan2(SUN[0], SUN[1]), wetUnder = S => S.y < LAYOUT.jetty[0] && (S.world.st !== 'snow' && S.world.st !== 'jetty' || !!(S.world.hop && S.world.hop.over && S.air > 0) || (!!S.world.leapt && S.y > LAYOUT.lip));
export const ownWind = S => S.world.st !== 'snow';
export const falls = () => SUN, sunOn = () => ({ a: SUNWAY, k: 1.5, alpha: 1 }), shadow = S => (wetUnder(S) ? 'rgba(2,16,34,.3)' : S.y > 2000 + MORE ? 'rgba(104,58,140,.5)' : 'rgba(84,104,190,.56)');
const tossed = S => { const K = S.world.sink; if (!K || K.up == null || S.world.st !== 'sunk') return 0; const q = clamp((S.time - K.up) / TOSS, 0, 1); return lerp(-2, 1.6, ss(q * 2.5)) + 9 * Math.sin(Math.PI * q); };
export const carried = S => { const W = S.world, R = W.ride; if (R) return W.fly ? (W.fly.on && !(S.air > 0) ? FLOE * ss((S.time - W.fly.on) / 0.1) * (W.fly.went ? 1 - ss((S.time - W.fly.went) / 0.16) : 1) : 0) : W.wave ? 4.5 * ss((16 - W.wave.gap) / 12) : R.boat ? 0 : risen(S) * 1.6 + arc(S); if (W.pit) return carriedBy(pitAt(S)); if (W.st === 'sunk') return tossed(S); return W.fl >= 0 && W.st === 'sea' ? 1.6 * ss((S.time - (W.flAt ?? -9)) / 0.1) : 0; };
export const up = S => { const W = S.world; return !(S.air > 0) ? 0 : W.ride && W.ride.off ? carried(S) : W.hop && W.hop.ice ? 1.6 * (1 - ss((S.time - W.hop.at) / 0.25)) : 0; };
export const wet = S => !!S.world.wet || !!S.world.pit || !!(S.world.hop && S.world.hop.over && S.air > 0), skims = S => (S.world.st === 'sea' || !!(S.world.ride && S.world.ride.boat)) && !!S.world.wet && !(S.air > 0);
export const tally = (S, most = 0) => { const n = S.world.n, all = BELLS.length; return { label: 'Bells', n, text: `${n} of ${all}`, best: n >= all ? '' : most > n ? `most: ${most} of ${all}` : '' }; };
const RING = 'M8 1.3c.8 0 1.4.6 1.4 1.3 2.2.7 3.5 2.5 3.6 5 .1 2.7.7 3.9 1.8 5 .5.5.2 1.3-.5 1.3H1.7c-.7 0-1-.8-.5-1.3 1.1-1.1 1.7-2.3 1.8-5 .1-2.5 1.4-4.3 3.6-5C6.6 1.9 7.2 1.3 8 1.3Z';
export function takes(S) {
  const W = S.world, Q = W.ride; if (!Q) return null; const got = i => (W.got || [])[i], now = W.ev.findLast(e => e[1] === 'ding'), last = now && S.time - now[0] < 0.7 ? now[2] : -1;
  const one = i => `<g transform="translate(${i * 17})"${got(i) ? ` class="on${i === last ? ' now' : ''}"` : ''}>` + (got(i) ? `<path d="${RING}" fill="url(#sl-brass)" stroke="#6b3d08" stroke-width=".9"/><path d="M5.4 5.2c.5-.9 1.2-1.4 2-1.6" fill="none" stroke="#fff6d8" stroke-width="1.1" stroke-linecap="round"/><path d="M5.9 15.1a2.1 2.1 0 0 0 4.2 0Z" fill="#c77a17" stroke="#6b3d08" stroke-width=".7"/>`
    : i < Q.j ? `<path d="${RING}" fill="none" stroke="#f1f5f8" stroke-opacity=".5" stroke-width="1"/>` : `<path d="${RING}" fill="#f1f5f8" fill-opacity=".62" stroke="#f1f5f8" stroke-width=".9"/>`) + '</g>';
  return { n: W.n, row: true, key: BELLS.map((_, i) => (got(i) ? 2 : i < Q.j ? 1 : 0)).join('') + last, say: `${W.n} of ${BELLS.length} bells`, icon: `<svg class="sl-calmed" width="119" height="20" viewBox="-1 0 119 19" aria-hidden="true"><defs><linearGradient id="sl-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9a6"/><stop offset=".42" stop-color="#f3b63c"/><stop offset="1" stop-color="#b9731a"/></linearGradient></defs>${BELLS.map((_, i) => one(i)).join('')}</svg>` };
}
export const hole = (S, x, y) => STREAMS.some((s, i) => { const b = bed(i, x); return Math.abs(y - b.y) < b.h + 5; });
export function beside(S, G, p) {
  const far = lerp(48, 105, ss((p.y - LAYOUT.lip) / 90)), off = Math.hypot(p.y - S.y, 1.6 * (p.x - S.x));
  return { show: clamp(1 - (Math.abs(p.y - S.y) - far) / 14, 0, 1) * lerp(0.35, 1, ss((off - 4) / 26)), up: 0 };
}
export const bar = S => { const W = S.world, Q = W.ride, R = RUNS.get(S); return R && (Q ? Q.boat && !Q.off : W.due != null && !W.sunk && W.st === 'sea') && !(S.down > 0) ? barOf(S, R) : null; };
export const stance = S => { const Q = S.world.ride; return Q && Q.boat && !Q.off && !(S.down > 0) ? stood(S, RUNS.get(S)) : null; };
export const inky = S => !!S.started && !S.ended && S.y > 1030;
export const row = S => { const W = S.world; if (!(W.chain > 1) || W.ride) return 0; for (let i = W.ev.length - 1; i >= 0 && S.time - W.ev[i][0] < 1.9; i--) if (W.ev[i][1] === 'hop') return W.chain; return 0; };
export const dusky = () => true;
const LOW = 0.24, RAISED = 0.38;
export const deep = S => { const W = S.world, K = W.sink; if (!K) return 0; if (W.st !== 'sunk') return (W.st === 'sea' || W.st === 'ride') && K.end != null && K.up == null ? RAISED * (1 - ss((S.time - K.end) / 0.3)) : 0; const e = S.time - K.at; return K.up != null ? RAISED * (1 - ss((S.time - K.up) / 0.14)) : e < UNDER ? lerp(LOW, 1, ss(e / 0.62)) : 1 - (1 - RAISED) * ss((e - UNDER) / 0.3); };
export function dress(g, u, S) {
  const P = pitAt(S); if (P && isUp()) { const a = P.out ? 1 - ss(P.out * 2) : P.fall ** 1.6, X = lying(GULFED, x => x, y => y, 1); g.translate((X[0](S.x) - S.x) * a * u, (X[1](S.y) - S.y) * a * u); }
  if (P) { if (P.under) { g.beginPath(); g.rect(0, 0, 0, 0); g.clip(); } else if (!P.out) { const s = 1 - 0.42 * P.fall ** 1.6; g.scale(s, s); } return; }
  const W = S.world, low = W.st === 'sea' && W.wet && !(S.air > 0) ? Math.max(0.2 * (W.dig || 0), LOW * (1 - ss((W.v - RULE.sink) / 24))) : 0, d = Math.max(deep(S), low);
  if (d <= 0) return;
  g.beginPath(); g.rect(-30 * u, -60 * u, 60 * u, (60 + lerp(9, 1.6, ss(d / 0.14))) * u); g.clip(); g.translate(0, d * 13 * u);
}

const spr = (g, s, u, k = 1) => { if (s) g.drawImage(s.im, s.x * k * u, s.y * k * u, s.w * k * u, s.h * k * u); };
const at = (g, x, y, f) => { g.save(); g.translate(x, y); f(); g.restore(); };
const smooth = g => { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; };
export const dusk = y => ss((y - 1500 - MORE) / 920);
const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(',')})`;
const shore0 = x => { const L = LAYOUT.sea0, q = clamp(x / 4, 0, L.length - 1.001), i = Math.floor(q); return lerp(L[i], L[i + 1], q - i); };
function water(g, S, R, sx, sy, u, top, bottom) {
  const y0 = Math.max(top - 2, 994), y1 = Math.min(bottom + 2, 2446 + MORE); if (y1 <= y0) return;
  const t = R.now;
  keep(() => {
    g.save(); g.beginPath();
    if (y0 < 1048) { g.moveTo(sx(-34), sy(shore0(0) + 1)); for (let x = 0; x <= 100; x += 4) g.lineTo(sx(x), sy(shore0(x) + 1)); g.lineTo(sx(134), sy(shore0(100) + 1)); } else { g.moveTo(sx(-34), sy(y0)); g.lineTo(sx(134), sy(y0)); }
    g.lineTo(sx(134), sy(y1)); g.lineTo(sx(-34), sy(y1));
    g.closePath(); g.clip();
    const d = dusk((y0 + y1) / 2), m = g.getTransform(), px = v => (Math.round(v * m.a + m.e) - m.e) / m.a, py = v => (Math.round(v * m.d + m.f) - m.f) / m.d;
    for (const [n, w, vx, vy, a] of [[0, 64, 0.8, 2.3, 0.86], [1, 109, -0.9, 3.4, 0.56]]) {
      const ox = ((t * vx + 23 * n) % w + w) % w, oy = ((t * vy + 41 * n) % w + w) % w; smooth(g);
      for (let y = Math.floor((y0 - oy) / w) * w + oy; y < y1; y += w) { const B = y < 1100 || y + w > 2370 + MORE ? 16 : 1, h = w / B; for (let b = 0; b < B; b++) {
        const yb = y + b * h, mid = yb + h / 2, al = a * (B > 1 ? lerp(0.16, 1, ss((mid - 1022) / 76)) * (1 - ss((mid - 2376 - MORE) / 66)) : 1); if (yb > y1 || yb + h < y0 || al < 0.004) continue;
        for (const [C, k] of [[made('sea0'), 1 - d], [made('sea1'), d]]) { if (!C || k < 0.01) continue; g.globalAlpha = al * k; const N = C.width; for (let x = -34 - w + ox; x < 134; x += w) { const xa = px(sx(x)), ya = py(sy(yb)); g.drawImage(C, 0, b * N / B, N, N / B, xa, ya, px(sx(x + w)) - xa, py(sy(yb + h)) - ya); } }
      } }
    }
    g.fillStyle = mix([255, 232, 176], [255, 176, 150], d); g.beginPath();
    for (let c = Math.floor(y0 / 26); c * 26 < y1; c++) for (let i = 0; i < 46; i++) {
      const id = c * 31.7 + i * 5.3, tw = Math.sin(t * (1.3 + 2.6 * hash(id)) + id * 7); if (tw < 0.4) continue;
      const mid = 74 + 7 * Math.sin(c * 0.5), o = (hash(id * 1.3) + hash(id * 4.7) - 1) * 40, x = mid + o, y = c * 26 + 26 * hash(id * 2.1), k = ss((tw - 0.4) / 0.4) * (1 - Math.abs(o) / 46) * (0.4 + 0.6 * hash(id * 3.3)), l = 1.5 * k * u, z = 0.17 * k * u, X = sx(x), Y = sy(y); if (x > 122) continue; g.moveTo(X - l, Y); g.quadraticCurveTo(X, Y - z, X + l, Y - 0.1 * u * hash(id)); g.quadraticCurveTo(X, Y + z, X - l, Y);
    }
    g.globalAlpha = 0.85; g.fill();
    g.restore(); g.globalAlpha = 1;
    if (y0 < 1060) { const gone = S.world.op.shelf != null && S.time - S.world.op.shelf > 0.8, line = (x, k) => shore0(x) + 1.6 + 1.9 * k + (1.5 - 0.5 * k) * Math.sin(t * 0.9 - 1.1 * k + x * 0.09) + 0.5 * Math.sin(x * 0.7 + t); g.save();
      for (let k = 1; k >= 0; k--) for (let i = 0, x = -4; x < 104; x += 0.95 / Math.hypot(1, shore0(x + 0.5) - shore0(x - 0.5)), i++) { if (gone && x > 27 && x < 73) continue; const h = hash(i * 2.7 + k * 40), h2 = hash(i * 6.1 + k * 17), y = line(x, k); puff(g, i, sx(x + 1.4 * (h2 - 0.5)), sy(y + (h - 0.5) * (1 + 2.4 * k)), (k ? 1.1 + 2.2 * h2 : 1 + 1.7 * h2 * h2) * u, i * 1.7 + 0.25 * Math.sin(t + i), (k ? 0.12 + 0.35 * h * h : 0.55 + 0.45 * h) * (0.8 + 0.2 * Math.sin(t * 1.3 + x * 0.3))); }
      g.restore(); }
  }, null, []);
  rings(g, R, sx, sy, u);
}
function rings(g, R, sx, sy, u) {
  keep(() => { g.save(); for (const [x, y, t0, big, life] of R.rings) { const e = (R.t - t0) / life; if (e < 0 || e >= 1) continue; for (const [q, w, a, c] of [[e, 1.7, 0.16, '#8fdcd8'], [e, 0.28, 0.5, '#e4fbfb'], [e * 0.62, 1.3, 0.14, '#8fdcd8'], [e * 0.62, 0.22, 0.36, '#e4fbfb']]) { g.globalAlpha = a * (1 - e) ** 1.4; g.strokeStyle = c; g.lineWidth = w * (1 - 0.4 * e) * u; g.beginPath(); g.ellipse(sx(x), sy(y), (1.5 + big * q) * u, (0.8 + big * 0.55 * q) * u, 0, 0, 6.283); g.stroke(); } } g.restore(); }, null, []);
}
const ART = () => openPictures(PICS);
function floes(g, S, R, sx, sy, u, top, bottom) {
  const A = ART().s, t = R.now, W = S.world; smooth(g);
  LAYOUT.floes.forEach(([x, y, a, b], i) => {
    if (y + b + 12 < top || y - b - 12 > bottom) return;
    const on = W.st === 'sea' && W.fl === i, e = W.flAt != null && W.flNow !== i && on ? S.time - W.flAt : 9, dip = on ? 0.6 * ss(e / 0.2) + 1.0 * Math.sin(e * 9) * Math.exp(-e * 3) : 0, tip = on ? clamp((R.x - x) * 0.0032, -0.05, 0.05) * ss(e / 0.25) : 0;
    ice(g, A['fl' + i], 1, x, y + 0.35 * Math.sin(t * 1.1 + i * 2) + dip, tip + 0.006 * Math.sin(t * 0.8 + i), FLOE, sx, sy, u);
  });
  const D = R.aside || (R.aside = {});
  ICE.forEach(([x, y, f], i) => {
    if (y < top - 16 || y > bottom + 16) return;
    if (W.st !== 'snow' && W.st !== 'jetty') { const dy = y - R.y, d = x + (D[i] || 0) - R.x, sd = D[i] ? Math.sign(D[i]) : Math.sign(d) || 1, room = ((W.ride && !W.ride.boat) || W.st === 'sunk' ? 16 : 11.5) * ss((52 - dy) / 36) * ss((dy + 34) / 14); if (room > 0 && sd * d < room) D[i] = (D[i] || 0) + sd * (room - sd * d); }
    const as = (up, over) => ice(g, A[f], 1, x + (D[i] || 0), y - up + 0.5 * Math.sin(t * 1.2 + x), 0.02 * Math.sin(t * 0.9 + y) + over, BERG, sx, sy, u); if (!sweep(S, R, x + (D[i] || 0), y, as, 1)) as(0, 0);
  });
}
const pathX = (R, y) => { const P = R.path; let i = P.length - 1; if (i < 0) return R.x; if (y >= P[i][1]) return P[i][0]; while (i > 0 && P[i - 1][1] > y) i--; const b = P[i], a = P[Math.max(0, i - 1)]; return b[1] > a[1] ? lerp(a[0], b[0], clamp((y - a[1]) / (b[1] - a[1]), 0, 1)) : b[0]; };
function swimmer(g, A, u, k, t) {
  const al = g.globalAlpha; pose(g, A, 'lsW', t * 21, u, k); g.save(); g.fillStyle = '#f2fdff';
  for (let i = 0; i < 16; i++) { const h = hash(i * 3.7), sd = i % 2 ? 1 : -1, q = (h + t * 0.9) % 1; g.globalAlpha = al; puff(g, i, sd * (1.5 + 2.2 * q + 0.5 * h) * k * u, (4 - 11 * q) * k * u, (0.6 + 0.9 * h) * (0.7 + 0.6 * q) * u, i, 0.9 * (1 - q)); }
  g.restore();
}
function pan(g, S, R, sx, sy, u) {
  const W = S.world, Q = W.ride; if (Q ? Q.boat : W.st !== 'sea' || dry(W) || R.y < MEET.at - 38) return;
  const A = ART().s, off = Q && Q.off ? S.time + R.stop - Q.off : 0, t = S.time + R.stop, e = Q ? S.time - Q.at : 0, due = Q ? 1 : ss((R.y - MEET.at + 38) / 38), a = Q ? lerp(0.5, 1, ss(e / 0.22)) : 0.5 * due, sl = !Q || Q.off ? 0 : clamp(W.vx / 90, -0.7, 0.7); smooth(g);
  const y = off ? DOCK + 2.4 * ss(off / 0.25) - 7 * ss((off - 0.25) / 2.4) : R.y - 10 * (1 - due), x = off ? Q.x + 1.5 * Math.sin(off * 1.1) : R.x;
  if (off < 1.1) for (const sd of [-1, 1]) { const go = ss(off / 1.1), px = x + sd * (5.2 + 15 * go) - sl * 9, py = y - 13.5 - 9 * go + 0.9 * Math.sin(t * 9 + sd); at(g, sx(px), sy(py), () => { g.globalAlpha = a * (1 - ss((off - 0.45) / 0.6)); g.rotate(-sl * 0.8 + 0.09 * Math.sin(t * 9 + sd * 2) - sd * (0.1 + 1.5 * go)); swimmer(g, A, u, 1.12, t + sd); }); }
  at(g, sx(x), sy(y + 0.4 * Math.sin(t * 2.2)), () => { g.globalAlpha = a; g.rotate(sl * 0.12 + 0.07 * Math.sin(off * 3.1) * Math.exp(-off * 0.9)); spr(g, A.fs2, u, 1.12 * lerp(0.9, 1, Q ? ss(e / 0.22) : 0)); });
  if (Q && e < 0.8) keep(() => { g.save(); for (let i = 0; i < 34; i++) { const h = hash(i * 3.3), h2 = hash(i * 7.1), q = 6.283 * h2, r = 0.86 + 0.5 * h * ss((e + 0.12) / 0.8); puff(g, i, sx(x + 9.4 * r * Math.cos(q)), sy(y + 7.6 * r * Math.sin(q)), (0.9 + 2.6 * hash(i * 5.9)) * u, q * 3, (0.35 + 0.6 * h) * (1 - ss((e - 0.35 * h2) / 0.45))); } g.restore(); }, null, []);
  if (Q) keep(() => { g.save(); const y1 = y + 3, X = sd => q => pathX(R, Math.min(q, y)) + sd * (7.4 + 0.2 * (y1 - q)); for (const sd of [-1, 1]) { strip(g, 'old' + sd, y - 80, y1, X(sd), () => 0.6, q => ss(e / 0.4) * ss((y1 - q) / 5) * (1 - ss((y1 - q) / 82)) * (1 - ss(off / 1.4)), sx, sy, u); strip(g, 'arm' + sd, y - 50, y1, X(sd), () => 0.55, q => 0.9 * ss(e / 0.4) * ss((y1 - q) / 5) * (1 - ss((y1 - q) / 46)) * (1 - ss(off / 0.9)), sx, sy, u); } g.restore(); }, null, []);
}
function trail(g, L, R, sx, sy, u) {
  if (L.length < 3) return; let j = 0; const place = y => { while (j < L.length - 2 && L[j + 1][1] > y) j++; while (j > 0 && L[j][1] < y) j--; const a = L[j], b = L[j + 1], q = clamp((a[1] - y) / Math.max(0.01, a[1] - b[1]), 0, 1); return [lerp(a[0], b[0], q), (R.t - lerp(a[2], b[2], q)) / 1.4]; }, X = y => place(y)[0], age = y => clamp(place(y)[1], 0, 1);
  const y0 = L[L.length - 1][1], y1 = L[0][1]; strip(g, 'lace', y0, y1, X, y => 0.2 + 0.42 * age(y), y => 0.9 * (1 - age(y)) * ss((y1 - y + 2) / 4), sx, sy, u, 2.5);
  for (const k of [-1, 1]) strip(g, 'arm' + k, y0, y1, y => X(y) + k * (0.7 + 4.2 * age(y)), y => 0.24 + 0.3 * age(y), y => 0.95 * (1 - age(y)) ** 1.4, sx, sy, u, 2.5);
}
function froth(g, R, sx, sy, u, wide, tall, dy, al) { for (let i = 0; i < 26; i++) { const h = hash(i * 3.7), a = i * 0.2417 + 0.5 * Math.sin(R.t * 2 + i), d = 0.86 + 0.3 * h; puff(g, i, sx(R.x + wide * d * Math.cos(a)), sy(R.y + dy + tall * d * Math.sin(a)), (0.7 + 1.3 * h) * u, i + R.t, al * (0.4 + 0.6 * hash(i * 1.9 + Math.floor(R.t * 9) * 0.13))); } }
function wake(g, S, R, sx, sy, u) {
  const W = S.world, P = R.path, tow = W.ride && W.ride.boat && W.st === 'ride'; if (W.st !== 'sea' && W.st !== 'sunk' && !tow) return;
  keep(() => {
    g.save(); g.lineCap = 'round'; g.strokeStyle = '#f4feff';
    const L = []; for (let i = P.length - 1; i >= 0 && R.t - P[i][2] < 1.4; i--) L.push(P[i]); let i0 = 0;
    const cut = (p, q) => p && q && p[1] - q[1] > 6; for (let i = 0; i <= L.length; i++) if (i === L.length || floeAt(L[i][0], L[i][1]) >= 0 || L[i][1] < LAYOUT.shore + 4 || L[i][4] || cut(L[i - 1], L[i])) { trail(g, L.slice(i0, i), R, sx, sy, u); i0 = i + (i < L.length && !cut(L[i - 1], L[i]) ? 1 : 0); }
    if ((W.st === 'sea' || tow) && W.wet && !(S.air > 0)) {
      const k = clamp((W.v - RULE.sink) / 40, 0, 1), dig = W.dig || 0; g.fillStyle = '#fff';
      for (let i = 0; i < 26; i++) { const h = hash(i * 3.3 + R.n * 0.37), h2 = hash(i * 7.9 + R.n * 0.53), sd = i % 2 ? 1 : -1, q = h2, px = R.x + sd * (1.2 + (4 + 5 * k + 4 * dig) * q) * (0.5 + h), py = R.y + 1.5 - (2 + 5 * k + 4 * dig) * Math.sin(Math.PI * q) * (0.4 + h) - 3 * q; if (i % 3 === 0) { g.globalAlpha = 1; mist(g, i + R.n, sx(px), sy(py), (0.9 + 1.5 * q) * u, 0.8 * (1 - q * 0.7)); } else { g.globalAlpha = 0.9 * (1 - q * 0.6); g.beginPath(); g.arc(sx(px), sy(py), (0.3 - 0.18 * q) * u, 0, 6.283); g.fill(); } } g.globalAlpha = 1;
      if (k < 0.3) { g.globalAlpha = 1; froth(g, R, sx, sy, u, 4.2 + 0.5 * Math.sin(R.t * 14), 2.4, 0, 0.75 * (1 - k / 0.3)); }
    }
    g.restore();
  }, null, []);
}
export const lit = (dry, asked = false) => !dry || asked;
function lightWay(g, S, R, L_, W_, asked) {
  const W = S.world; if (!lit(R.dry, asked) || W.due != null || S.ended || !S.started || !(W.st === 'sea' || (W.st === 'snow' && W.leapt))) { R.lit = R.shone = 0; return; }
  const A = ahead(S), L = A.L, t = R.now, k = R.lit = (R.lit || 0) + ((A.hit ? 1 : 0) - (R.lit || 0)) * Math.min(1, R.dt * 9), gap = LAYOUT.floes.indexOf(nextFloe(A.y - 24));
  if (A.hit && k > 0.6 && gap >= 0 && R.rang !== gap) { R.rang = gap; snd(() => singing() || play('medal', { gain: 0.2, rate: 2 ** (NOTES[gap] / 12), lp: 4200 })); }
  keep(() => {
    g.save(); const y0 = L[0][1] + 5, y1 = L[L.length - 1][1], come = ss(R.shone = Math.min(1, (R.shone || 0) + R.dt * 2.6)), pale = [mix([226, 244, 250], [255, 208, 112], k), mix([255, 255, 255], [255, 243, 206], k)], deep_ = mix([112, 150, 200], [222, 120, 22], k); let i = 0;
    const put = n => { while (i < L.length - 2 && L[i + 1][1] < n) i++; while (i > 0 && L[i][1] > n) i--; const a = L[i], b = L[i + 1]; return [lerp(a[0], b[0], clamp((n - a[1]) / Math.max(0.01, b[1] - a[1]), 0, 1)), b[2]]; }, far = n => (n - y0) / Math.max(20, y1 - y0);
    for (let c = Math.ceil(y0 / 5), n; (n = c * 5) < y1; c++) { const [x, snow] = put(n), [sx, sy, u] = n < LAYOUT.lip ? L_ : W_, q = far(n), r = (2 + 2.6 * q) * u, G = glow(false), al = !G ? 0 : come * Math.min(1, (n - y0 + 1) / 12) * (A.hit ? 1 : 1 - 0.8 * q) * (snow ? 0.24 : 0.3) * (0.35 + 0.65 * k); if (al < 0.01) continue; g.globalAlpha = al; g.globalCompositeOperation = snow ? 'source-over' : 'lighter'; g.drawImage(G, sx(x) - r, sy(n) - 1.9 * r, 2 * r, 3.8 * r); } g.globalCompositeOperation = 'source-over';
    for (let c = Math.ceil(y0 / 0.42), n; (n = c * 0.42) < y1; c++) {
      const h = hash(c * 3.1), h2 = hash(c * 1.7 + 9), h3 = hash(c * 5.3 + 2), tw = Math.sin(t * (2.4 + 3.4 * h) + h2 * 6.283); if (tw < -0.25) continue;
      const [x, snow] = put(n), [sx, sy, u] = n < LAYOUT.lip ? L_ : W_, q = far(n), on = ss((tw + 0.25) / 0.8), o = (h + h3 - 1) * (1.4 + 2.6 * q), l = (0.5 + 1.5 * h2 * h2 + 0.6 * q) * (0.5 + 0.5 * on) * u, z = (snow ? 0.24 : 0.26) * (0.6 + 0.7 * h3) * u, X = sx(x + o), Y = sy(n + 1.4 * (h3 - 0.5)), v = 0.16 * (h - 0.5) * u;
      g.globalAlpha = come * on * Math.min(1, (n - y0 + 1) / 9) * (A.hit ? 1 : 1 - 0.8 * q) * (snow ? 0.62 : 0.96); g.fillStyle = snow ? deep_ : pale[h2 > 0.55 ? 1 : 0]; g.beginPath(); g.moveTo(X - l, Y); g.quadraticCurveTo(X, Y - z + v, X + l, Y); g.quadraticCurveTo(X, Y + z + v, X - l, Y); g.fill();
    }
    if (A.hit && gap >= 0 && A.y < LAYOUT.rise - 60) { const [sx, sy, u] = W_, G = g.createRadialGradient(0, 0, 0, 0, 0, 1), p = 1 + 0.12 * Math.sin(t * 5); G.addColorStop(0, 'rgba(255,196,84,.85)'); G.addColorStop(0.45, 'rgba(255,190,90,.38)'); G.addColorStop(1, 'rgba(255,190,90,0)'); g.globalAlpha = k; const at_ = LAYOUT.floes[floeAt(A.x, A.y)] || LAYOUT.floes[floeAt(A.x, A.y + 4)], X = at_ ? at_[0] + clamp(A.x - at_[0], -0.42 * at_[2], 0.42 * at_[2]) : A.x; g.translate(sx(X), sy(A.y + 4)); g.scale(9.5 * p * u, 6 * p * u); g.fillStyle = G; g.fillRect(-1, -1, 2, 2); }
    g.restore();
  }, null, []);
}
const ASIDE = 22;
export function ground(g, S, o, top, bottom, sx, sy, u) {
  const R = runOf(S, o, true), A = ART(), M = A.M; R.x = o.x; R.y = o.y; HUSH = !o.live; see(S, R);
  for (let i = Math.max(0, Math.floor((top - 12 - M.y0) / M.strip)); i < M.n; i++) { const y = M.y0 + i * M.strip; if (y > bottom + 12) break; if (A.g[i] || y < LAYOUT.lip + 60) continue; keep(() => { const k = ss((y - 2700) / 500); g.fillStyle = y > LIP + 60 ? '#c987b4' : `rgb(${[[12, 24], [48, 26], [72, 58]].map(([a, b]) => Math.round(lerp(a, b, k))).join()})`; g.fillRect(sx(M.x0 - ASIDE), sy(y), (M.x1 - M.x0 + 2 * ASIDE) * u, M.strip * u + 1); }, null, []); }
  if (bottom > 800 && !isUp()) {
    g.save(); smooth(g);
    for (let i = Math.max(0, Math.floor((top - M.y0) / M.strip)); i < M.n; i++) {
      const y = M.y0 + i * M.strip, im = A.g[i]; if (y > bottom) break; if (y <= 800 || !im) continue;
      const H = im.height / M.p * u + 0.8;
      for (const [c, x] of [[0, M.x0], [im.width - ASIDE * M.p, M.x1]]) { g.save(); g.translate(sx(x), sy(y)); g.scale(-1, 1); g.drawImage(im, c, 0, ASIDE * M.p, im.height, c ? -ASIDE * u : -0.3, 0, ASIDE * u + 0.3, H); g.restore(); }
    }
    g.restore();
  }
  {
    const im = A.g[M.n - 1], end = im ? M.y0 + (M.n - 1) * M.strip + im.height / M.p : 1e9, H = Math.min(60, bottom - end + 1);
    if (H > 0) { g.save(); smooth(g); g.translate(sx(M.x0), sy(end) - 0.4); g.scale(1, -1); g.drawImage(im, 0, im.height - H * M.p, im.width, H * M.p, 0, -H * u, im.width / M.p * u, H * u); g.restore(); }
  }
  const L = lying(0, sx, sy, u), W = lying(WATER, sx, sy, u), more = isUp() ? 12 : 0; top -= more; bottom += more;
  moreGround(g, S, R, A, sx, sy, u, top, bottom);
  streams(g, S, R, ...lying(-2, sx, sy, u), top, bottom); if (o.live) oldLine(g, R, ...L, top, bottom);
  water(g, S, R, ...W, top, bottom); moreSea(g, S, R, A, ...W, top, bottom); R.back = o.back || 0; R.boat = boatNow(S, R); wash(g, S, R, ...W, top, bottom); wake(g, S, R, ...W); fan(g, S, R, ...W);
  friendsSea(g, S, R, A.s, ...W, top, bottom, false); { const Q = S.world.ride, cx = dy => (dy < 0 ? pathX(R, R.y + dy) : R.x); R.body = !Q || Q.off ? null : Q.boat ? (S.air > 0 ? null : { y: R.y, cx, hi: () => 0, nose: 6, tail: -14, wide: 4.5, soft: 11 }) : { y: R.y, cx, hi: () => arc(S), nose: 14, tail: -18, wide: 9.5, soft: 16 }; }
   bars(g, S, R, A, sx, sy, u, top, bottom); shelves(g, S, R, A.s, sx, sy, u, top, bottom); big(g, S, R, A.s, sx, sy, u, top, bottom); bergs(g, S, R, A, sx, sy, u, top, bottom); slip(g, S, R, A.s, sx, sy, u, top, bottom);
  floes(g, S, R, sx, sy, u, top, bottom); lightWay(g, S, R, L, W, !!o.line); if (o.live) oldSinks(g, R, ...W, top, bottom); friendsSea(g, S, R, A.s, ...W, top, bottom, true); wave(g, S, R, A.s, ...W, top); boat(g, S, R, A.s, sx, sy, u, top, bottom); pan(g, S, R, ...W);
}
function streams(g, S, R, sx, sy, u, top, bottom) {
  if (bottom < 380 || top > 1040) return; const t = R.now;
  keep(() => { g.save(); g.fillStyle = '#e9fbff';
    for (const [r, L] of LAYOUT.rills.entries()) for (let i = 0; i < 90; i++) {
      const h = hash(i * 3.7 + r), v = 0.022 + 0.012 * hash(i * 2.3), q = ((h + t * v) % 1) * (L.length - 1.01), k = Math.floor(q), f = q - k, y = lerp(L[k][1], L[k + 1][1], f); if (y < top || y > bottom) continue;
      const tw = Math.sin(t * (2.2 + 2 * h) + i * 2.4); if (tw < 0.1) continue; const x = lerp(L[k][0], L[k + 1][0], f) + (hash(i * 5.1) - 0.5) * 1.1, dx = (L[k + 1][0] - L[k][0]) / 12, l = (0.35 + 0.75 * hash(i * 7.3)) * ss((tw - 0.1) / 0.5), w = 0.1 * (0.7 + 0.6 * h), bend = 0.3 * (hash(i * 9.7) - 0.5);
      g.globalAlpha = 0.62 * ss((tw - 0.1) / 0.6); g.beginPath(); g.moveTo(sx(x - dx * l), sy(y - l)); g.quadraticCurveTo(sx(x + bend + w), sy(y), sx(x + dx * l), sy(y + l)); g.quadraticCurveTo(sx(x + bend - w), sy(y), sx(x - dx * l), sy(y - l)); g.fill();
    }
    g.restore(); }, null, []);
}
function oldLine(g, R, sx, sy, u, top, bottom) {
  const L = R.old && R.old.line; if (!L || L.length < 8) return;
  keep(() => { g.save(); g.lineCap = 'round'; g.lineWidth = 0.42 * u; g.beginPath(); g.strokeStyle = 'rgba(255,196,120,.42)';
    for (let i = Math.max(1, Math.floor(top / 16) - 1); i < L.length && i * 16 < bottom + 16; i++) { const a = L[i - 1], b = L[i]; if (a == null || b == null || (i * 16 > 1000 && i * 16 < 2412 + MORE)) continue; const y0 = (i - 1) * 16 + 8, mx = (a + b) / 2; g.moveTo(sx(a + (b - a) * 0.15), sy(y0 + 2.4)); g.lineTo(sx(mx + (b - a) * 0.1), sy(y0 + 9.6)); }
    g.stroke(); g.restore(); }, null, []);
}
function oldSinks(g, R, sx, sy, u, top, bottom) {
  const L = R.old && R.old.sinks; if (!L || !L.length) return;
  keep(() => { g.save(); g.strokeStyle = '#ffe2b0'; g.lineWidth = 0.35 * u; for (const [x, y] of L) if (y > top - 8 && y < bottom + 8) for (let i = 0; i < 3; i++) { const q = ((R.now * 0.35 + i / 3) % 1); g.globalAlpha = 0.6 * (1 - q); g.beginPath(); g.ellipse(sx(x), sy(y), (1 + 7 * q) * u, (0.6 + 4 * q) * u, 0, 0, 6.283); g.stroke(); } g.restore(); }, null, []);
}

const STAND = [];
export const perch = (i, j) => {
  if (!STAND[i]) {
    const [x0, y0, n] = CROWDS[i], L = STAND[i] = [], free = (x, y) => x > 4 && x < 96 && [0.25, 0.5, 0.75].every(q => lieAt(lerp(x0, x, q), lerp(y0, y, q)) !== 'r') && [[0, 0], [2.4, 0], [-2.4, 0], [0, 2], [0, -2]].every(([a, b]) => lieAt(x + a, y + b) === '.') && !LAYOUT.trees.some(([a, b]) => Math.hypot(a - x, b - y) < 4.5) && !LAYOUT.rills.some(L => y > L[0][1] - 3 && y < L[L.length - 1][1] + 3 && Math.abs(along(L, y) - x) < 4);
    for (const [gap, way] of [[4.8, 6.5], [4.4, 5], [3.6, 0]]) for (let k = 0; k < 170 && L.length < n; k++) { const a = k * 2.4 + i * 1.7, r = 1.15 * Math.sqrt(k + 0.5), x = x0 + r * 1.15 * Math.cos(a), y = y0 + r * Math.sin(a); if (free(x, y) && Math.abs(x - along(LAYOUT.safe, y)) >= way && L.every(([a, b]) => Math.hypot(a - x, b - y) >= gap)) L.push([x, y]); }
    while (L.length < n) L.push([x0 + 2.2 * (L.length - n / 2), y0]);
  }
  return STAND[i][j];
};
const CLIFF = [[10, 1061], [14, 1062], [12, 1058], [19, 1056], [21.5, 1057], [84, 1062], [88, 1063], [86, 1059], [78, 1052], [80.5, 1053]];
function upPuffins(R, i, when = R.t) {
  if (R['up' + i] != null) return; const n = i === 9 ? CLIFF.length : CROWDS[i][2];
  for (let j = 0; j < n; j++) { const [x, y] = i === 9 ? CLIFF[j] : perch(i, j), h = hash(i * 13 + j * 5.7), h2 = hash(i * 3 + j * 11.3), wait = i === 9 ? 0.08 * j : clamp((y - CROWDS[i][1] + 7) * 0.012, 0, 0.17) + 0.05 * h2; R.birds.push({ x, y, at: when + wait, ox: (h - 0.5) * 74, oy: 14 + 62 * h2, k: 0.78 + 0.42 * h, ph: h2 * 6.28, off: i === 9 ? 0.5 + 0.9 * h : 1.6 + 2.6 * h, sd: i === 9 ? (x < 50 ? -1 : 1) : h < 0.5 ? -1 : 1, id: i * 7 + j, f: i !== 9 && j < (i > 2 ? 1 : 2) ? [i, j] : null }); }
  R['up' + i] = when;
}
export function clear(b, x, y, S, R, q = 1, keepTo = 0) {
  const dx = x - R.x, side = keepTo || (dx < 0 ? -1 : 1); if (b.s == null) { b.s = b.m = side; b.o = 0; }
  const py = y + 66 * ss(b.o) * q, dy = py - (R.y - carried(S) - 4), free = dy > 36 || dy < -28, wrong = side !== b.s && Math.abs(dx) > 3; if (wrong && free) b.s = side;
  b.m += clamp(b.s - b.m, -4 * R.dt, 4 * R.dt); b.o = clamp(b.o + (wrong || Math.abs(b.m - b.s) > 0.1 ? 1.5 : -0.6) * R.dt, 0, 1);
  const k = q * Math.max(dy > 0 ? 1 - ss((dy - 14) / 24) : 1 - ss((-dy - 16) / 14), dy > 0 ? 0.62 * (1 - ss((dy - 64) / 24)) : 0), n = 11 * k;
  const to = lerp(x, R.x + b.m * (n + Math.abs(dx) * Math.max(0.4, 1 - n / 45)), ss(k / 0.35));
  b.w = b.w == null ? to : b.w + clamp(to - b.w, -150 * R.dt, 150 * R.dt); return [b.w, py];
}
const ON = { 235: 9.3, 237: 13.5, 238: 3.8, 239: 10.3, 242: 12, 243: 4.2, 247: 7.5 }, TALL = v => Math.max(0, -0.9 * v), sized = (s, k) => s && { im: s.im, x: s.x * k, y: s.y * k, w: s.w * k, h: s.h * k };
const ROSE = new WeakMap();
function rosy(s) {
  if (!s || !s.im || !s.im.width || typeof document === 'undefined') return s; let q = ROSE.get(s.im); if (q) return q;
  const c = Object.assign(document.createElement('canvas'), { width: s.im.width, height: s.im.height }); keep(() => { const k = c.getContext('2d'), G = k.createLinearGradient(0, 0, c.width, 0.25 * c.height); G.addColorStop(0.1, '#ffb9a4'); G.addColorStop(0.5, '#d99bb4'); G.addColorStop(0.95, '#8d7cc0'); k.drawImage(s.im, 0, 0); k.globalCompositeOperation = 'multiply'; k.fillStyle = G; k.fillRect(0, 0, c.width, c.height); k.globalCompositeOperation = 'destination-in'; k.drawImage(s.im, 0, 0); }, null, []);
  ROSE.set(s.im, q = { ...s, im: c }); return q;
}
export function things(S, o, u, sx, sy, top, bottom, w, h) {
  const R = runOf(S, o), A = ART().s, out = [], T = LAYOUT.trees, live = !o.calm, t = R.now, up = isUp(), L = lying(0, sx, sy, u), V = R.veil || (R.veil = new Map());
  for (let i = 0; i < T.length; i++) {
    const [x, y, v, k] = T[i]; if (y < top - 3 || y > bottom + 38) continue;
    if (up) {
      const z = ON[i] || 0, s = y > 2400 + MORE ? rosy(A['t' + v]) : A['t' + v], near = s && hidesHer(sized(s, k), x, y + z, z, TALL, S, o), a = clamp((V.get(i) || 0) + (near ? 7 : -5) * R.dt, 0, 1); if (a) V.set(i, a); else V.delete(i);
      out.push({ y, real: h => through(h, sx(o.x), sy(o.y - 3), 9 * u, 0.82 * ss(a), g => { if (live) { g.translate(sx(x), sy(y)); g.transform(1, 0, 0.012 * Math.sin(t * 1.2 + x * 0.3 + y * 0.05), 1, 0, 0); g.translate(-sx(x), -sy(y)); } standUp(g, sized(s, k), x, y + z, u, sx, sy, z, TALL, 7); }) }); continue;
    }
    out.push({ y, real: g => { g.translate(sx(x), sy(y)); if (live) lean(g, sx(x), sy(y), w, h); if (live) g.transform(1, 0, 0.012 * Math.sin(t * 1.2 + x * 0.3 + y * 0.05), 1, 0, 0); smooth(g); spr(g, y > 2400 + MORE ? rosy(A['t' + v]) : A['t' + v], u, k); } });
  }
  for (let i = 0; i < CROWDS.length; i++) if (R['up' + i] == null) for (let j = 0; j < CROWDS[i][2]; j++) { const [x, y] = perch(i, j); if (y > top - 4 && y < bottom + 6) out.push({ y, real: g => { g.translate(L[0](x), L[1](y)); puffinShade(g, L[2], 1.1); puffin(g, A, i * 7 + j, t, L[2], 1.1, ss((R.y - y + 46) / 26)); } }); }
  if (R.up9 == null) for (const [j, [x, y]] of CLIFF.entries()) if (y > top - 4 && y < bottom + 6) out.push({ y, real: g => { const [X, Y, U] = lying(WATER + 6.5, sx, sy, u); g.translate(X(x), Y(y - 4)); puffin(g, A, 70 + j, t, U, 1, ss((R.y - 980) / 24)); } });
  R.lionLuck ??= luckOf(S) % 53;
  const M = R.lk || (R.lk = {}), fr = S.world.fr;
  for (const [i, [x, y, , how]] of ICE.entries()) if (how && y > top - 6 && y < bottom + 14) {
    const id = 'l' + LIE.indexOf(i), went = fr[id] != null ? S.time - fr[id] : -1; if (went > 0.34) continue;
    out.push({ y: y + 0.5, real: g => { const [X, Y, U] = lying(WATER + BERG, sx, sy, u); g.translate(X(x + ((R.aside || {})[i] || 0)), Y(y - 0.6 + 0.5 * Math.sin(t * 1.2 + x))); const d = R.y - y, far = R.lionLuck ? [70, 118, 44, 92, 62][LIE.indexOf(i)] : 75, said = onIce(g, A, M[i] || (M[i] = {}), i + R.lionLuck, t, R.dt || 0.016, U, 0.95, { near: d > -far && d < 18, loud: true, lean: went > 0 ? went / 0.34 : 0, right: x > 50 });
      if (said && live && d < 0) snd(() => play('bark', { gain: 0.5, rate: 0.95 + 0.2 * hash(y), pan: (x - 50) / 60 })); } });
  }
  bells(S, R, A, out, sx, sy, u, top, bottom); lions(S, R, out, ...lying(WATER, sx, sy, u)); friendsStand(S, R, A, out, sx, sy, u, top, bottom);
  return out;
}
function lions(S, R, out, sx, sy, u) {
  const W = S.world, A = ART().s, t = S.time + R.stop;
  const K = W.sink, since = K && (K.up ?? (W.st !== 'sunk' ? K.end : null)), left = since != null ? Math.max(0.001, (S.time - since) / 0.55) : 0; if (K && left < 1 && S.time - K.at > UNDER - 0.25) out.push({ y: (left ? K.to[1] : R.y) - 0.6, real: g => { const e = ss((S.time - K.at - UNDER + 0.25) / 0.3) * (1 - ss(left)); g.translate(sx(left ? K.to[0] : R.x), sy((left ? K.to[1] - 7 * ss(left) : R.y) + (K.land ? 0.5 : 5) - 9 * (1 - ss((S.time - K.at - UNDER + 0.25) / 0.3)))); g.globalAlpha = 0.95 * e; g.rotate(0.1 * Math.sin(t * 8)); smooth(g); swimmer(g, A, u, 1.15, t); } });
  if (W.ride && !W.ride.boat && SEA.silly) for (const [j, [x, y]] of [[36, 2431 + MORE], [68, 2393 + MORE], [30, 2446 + MORE]].entries()) out.push({ y: 2404 + MORE + j, real: g => {
    const e = W.ride.off ? ss((S.time + R.stop - W.ride.off - 0.8 - 0.25 * j) / 0.4) : 0; g.translate(sx(x), sy(y + 0.4 * Math.sin(t * 1.1 + x))); smooth(g); spr(g, A.fs0, u, 1); if (e <= 0) return; g.globalAlpha = ss(e * 3); g.beginPath(); g.rect(-9 * u, -30 * u, 18 * u, 34.5 * u); g.clip(); g.translate(0, (-0.8 + (1 - e) * 6) * u); if (onIce(g, A, R['cl' + j] || (R['cl' + j] = {}), j, t, R.dt || 0.016, u, 1, { near: true, right: x > 50 })) snd(() => play('bark', { gain: 0.4, rate: 0.95 + 0.2 * hash(R.n) }));
  } });
}

export function air(g, S, o, u, sx, sy, top, bottom, low = false) {
  const R = runOf(S, o), L = lying(0, sx, sy, u), W = lying(WATER, sx, sy, u); if (low) return plume(g, S, R, ...L);
  smooth(g); moreAir(g, S, R, sx, sy, u, top, bottom); kelp(g, S, R, ...W); drops(g, R, L, W); rope(g, S, R, sx, sy, u); fast(g, S, R, sx, sy, u); lamps(g, S, R, sx, sy, u); smoke(g, S, R, ...L, top, bottom); gulls(g, S, R, ...W, top - 10, bottom + 10); puffinsFly(g, S, R, sx, sy, u, top, bottom);
}
function plume(g, S, R, sx, sy, u) {
  const W = S.world, P = R.path; if (W.st !== 'snow' || !S.started) return;
  keep(() => {
    g.save();
    for (let i = P.length - 1; i > 0 && R.t - P[i][2] < 0.85; i -= 1) {
      const [x, y, t0, run] = P[i], e = (R.t - t0) / 0.85, k = clamp((run - 0.25) / 0.75, 0, 1); if (k <= 0) continue;
      for (const sd of [-1, 1]) { const h = hash(i * 1.7 + Math.round(t0 * 60) * 0.31 + sd), px = x + sd * (1 + 6.5 * e * (0.4 + h) * (0.5 + k)), py = y - 1.5 - (1.5 + 6 * k) * Math.sin(Math.min(1, e * 1.1) * 2.6) * h; mist(g, i + (sd > 0 ? 1 : 0), sx(px), sy(py), (0.8 + 3.4 * e * k + 0.9 * h) * u, 0.8 * k * (1 - e), h > 0.5 ? 'dust' : 'mist'); }
    }
    g.restore();
  }, null, []);
}
function drops(g, R, L, W) {
  if (!R.spray.length) return;
  keep(() => { g.save(); g.fillStyle = '#fbffff'; for (const [x, y, vx, tall, t0, life, r] of R.spray) { const e = (R.t - t0) / life; if (e < 0 || e >= 1) continue; const [sx, sy, u] = y < LAYOUT.lip || y > 2412 + MORE ? L : W; const X = sx(x + vx * e * 0.5), Y = sy(y - tall * 4 * e * (1 - e)); if (r > 0.42) { g.globalAlpha = 1; mist(g, Math.floor(r * 900), X, Y, (1.2 + 3.2 * r) * (0.6 + 0.7 * e) * u, 0.95 * (1 - e)); } else { g.globalAlpha = 0.95 * (1 - e * e); g.beginPath(); g.arc(X, Y, 0.8 * r * (1 - 0.5 * e) * u, 0, 6.283); g.fill(); } } g.restore(); }, null, []);
  if (R.t - R.spray[0][4] > 3) R.spray.shift();
}
let CLOUD = null;
const cloudlet = () => { if (!CLOUD) { CLOUD = Object.assign(document.createElement('canvas'), { width: 96, height: 96 }); keep(() => { const q = CLOUD.getContext('2d'); for (let i = 0; i < 15; i++) { const a = i * 2.4, d = 24 * Math.sqrt(hash(i * 3.7)), x = 48 + d * Math.cos(a), y = 48 + d * Math.sin(a), r = 12 + 11 * hash(i * 5.3), G = q.createRadialGradient(x, y, 0, x, y, r); G.addColorStop(0, i % 3 ? 'rgba(232,206,224,.42)' : 'rgba(255,214,196,.4)'); G.addColorStop(1, 'rgba(214,188,220,0)'); q.fillStyle = G; q.fillRect(0, 0, 96, 96); } }, null, []); } return CLOUD; };
const CHIMNEYS = [[92.9, 2508.5], [11.9, 2552.7], [95.1, 2573.9], [16.9, 2636], [88.9, 2643.7]];
function smoke(g, S, R, sx, sy, u, top, bottom) {
  if (bottom < 2440 + MORE) return;
  keep(() => { g.save(); for (const [j, [x, y0]] of CHIMNEYS.entries()) { const y = y0 + MORE; if (y < top - 4 || y > bottom + 40) continue; for (let i = 0; i < 9; i++) { const q = (R.now * 0.115 + i / 9 + j * 0.37) % 1, n = Math.floor(R.now * 0.115 + i / 9 + j * 0.37) * 9 + i; const r = (1.5 + 5.6 * q) * u, X = sx(x + 1.3 * Math.sin(q * 5 + j * 2 + 0.3 * R.now) * q + 9 * q * q), Y = sy(y - 0.6 - 27 * q ** 0.85); g.save(); g.translate(X, Y); g.rotate(n * 2.4 + 0.5 * q); g.globalAlpha = 0.42 * ss(q * 9) * (1 - q) ** 1.2; g.drawImage(cloudlet(), -r, -r, 2 * r, 2 * r); g.restore(); } } g.restore(); }, null, []);
}
function kelp(g, S, R, sx, sy, u) {
  const W = S.world, K = W.sink; if (!K) return; const e = S.time - K.at;
  if (W.st === 'sunk' && K.up == null) keep(() => { g.save(); for (let i = 0; i < 26; i++) { const h = hash(i * 3.3) ** 2, q = ((e * 1.4 + hash(i * 2.1)) % 1), x = sx(R.x + (hash(i * 5.7) - 0.5) * 7 + 0.5 * Math.sin(q * 9 + i)), y = sy(R.y + 2 - 8 * q), d = (0.16 + 0.5 * h) * (0.7 + 0.5 * q) * u, a = (1 - q) * (e < UNDER ? 1 : 0.5); g.globalAlpha = 0.38 * a; g.fillStyle = '#a8e8e6'; g.beginPath(); g.arc(x, y, d, 0, 6.283); g.fill(); g.globalAlpha = 0.95 * a; g.fillStyle = '#f6ffff'; g.beginPath(); g.arc(x - 0.3 * d, y - 0.35 * d, 0.38 * d, 0, 6.283); g.fill(); } g.globalAlpha = 1; froth(g, R, sx, sy, u, 4.4 + 0.5 * Math.sin(R.t * 7), 1.7, 1.4, 0.7); g.restore(); }, null, []);
  const till = K.end ? S.time - K.end : 0; if (!SEA.silly || e < UNDER + 0.05 || till > 1.8) return;
  const d = deep(S), fly = ss((till - 1.1) / 0.7), hx = R.x + fly * 16, hy = R.y - 8.6 + (d > 0 ? d * 13 : 0) - carried(S) - fly * 14;
  at(g, sx(hx), sy(hy), () => { g.rotate(fly * 3); g.globalAlpha = 1 - fly; 
    for (let i = 0; i < 7; i++) {
      const a = -2.75 + i * 0.92, sw = 0.35 * Math.sin(R.t * 7 + i), L = (3.3 + 1.1 * hash(i * 3.1)) * u, ex = Math.cos(a) * L + sw * u, ey = Math.sin(a) * 0.45 * L + 1.9 * u, mx = Math.cos(a) * L * 0.62, my = Math.sin(a) * 0.5 * L - 0.7 * u, n = 9, P = q => [2 * q * (1 - q) * mx + q * q * ex, 2 * q * (1 - q) * my + q * q * ey], G = g.createLinearGradient(0, -1.2 * u, 0, 2.4 * u); G.addColorStop(0, i % 2 ? '#a8a644' : '#8f9434'); G.addColorStop(0.55, i % 2 ? '#6c7226' : '#575f1e'); G.addColorStop(1, '#333c14');
      g.beginPath(); for (let j = 0; j <= 2 * n; j++) { const f = j > n, q = (f ? 2 * n - j : j) / n, [x, y] = P(q), w = (0.62 * Math.sin(Math.PI * Math.min(1, 0.12 + 0.86 * q)) + 0.12 * Math.sin(j * 2.6 + i)) * u * (f ? 1 : -1), nx = -(ey - my), ny = ex - mx, d = Math.hypot(nx, ny) || 1; g.lineTo(x + nx / d * w, y + ny / d * w); } g.closePath(); g.fillStyle = G; g.fill();
      g.strokeStyle = 'rgba(226,222,140,.7)'; g.lineWidth = 0.13 * u; g.beginPath(); for (let j = 1; j < n; j++) g.lineTo(...P(j / n)); g.stroke();
    }
    const B = g.createRadialGradient(-0.4 * u, -0.5 * u, 0, 0, 0, 1.5 * u); B.addColorStop(0, '#c2bd5c'); B.addColorStop(0.5, '#767b2a'); B.addColorStop(1, '#3f4818'); g.fillStyle = B; g.beginPath(); g.ellipse(0, 0, 1.35 * u, 0.85 * u, 0, 0, 6.283); g.fill(); });
}
function gulls(g, S, R, sx, sy, u, top, bottom) {
  const A = ART().s, t = R.now, M = R.gulls || (R.gulls = {}), B = R.boat; if (!B || B.y < top - 60 || B.y > bottom + 60) return; const home = B.st === 'home' ? ss((R.t - (S.world.boat.at || R.t)) / 3) : 0;
  for (let i = 0; i < 5; i++) {
    const b = M[i] || (M[i] = {}), k = i % 2 ? 1 : -1, a = i * 1.257 + t * 0.55, gx = B.x + k * (17 + 3 * (i >> 1) + 3 * Math.sin(t * 0.7 + i * 2)), gy = B.y + 2 + 9 * (i >> 1) + 5 * Math.sin(t * 0.5 + i * 3), hx = B.x + (20 + 3 * i) * Math.cos(a), hy = B.y + 18 + (22 + 3 * i) * 0.8 * Math.sin(a), [qx, qy] = clear(b, lerp(gx, hx, home), lerp(gy, hy, home), S, R, 1, home ? 0 : k), px = home < 1 ? abeam(b, qx, qy, R) : qx; if (qy < top - 12 || qy > bottom + 8) continue;
    const vx = home * -Math.sin(a), vy = lerp(1, 0.8 * Math.cos(a), home), glide_ = Math.sin(t * 1.3 + i * 2) > 0.2 ? 3 : t * 22 + i * 5; at(g, sx(px), sy(qy), () => { g.rotate(Math.atan2(-vx, vy)); pose(g, A, 'gulF', glide_, u, 1.05); });
  }
}
const flown_ = (S, R) => (S.world.due != null && !S.world.sunk ? R.t - S.world.due : -1);
export function flock(S, R, b, e) {
  const [i, j] = b.f, up = ss(e / 1.3), side = ss((e - 1.5 - 0.2 * j) / 1.5), h = hash(b.id * 3.1), [px, py] = railOf(i, j), on = flown_(S, R) - 0.25 - 0.16 * j; if (!b.down && (R.y > 2368 + MORE + j * 5 + i * 3 || on > 0 && b.ly > py - 30)) b.down = R.t;
  const w = 1.4 * Math.sin(e * 1.9 + b.ph), k = i * 3 + j, sd = k % 2 ? 1 : -1, n = k >> 1, lane = lerp(R.x + sd * 15, sd > 0 ? 101 : -1, (n + 0.3 + 0.5 * h) / 8.5), fx = lerp(lerp(50, R.x, 0.5) + b.ox, lane, side) + 1.6 * w, fy = R.y + lerp(b.oy, -24 + 60 * ((n * 0.618 + 0.3 * (k % 2)) % 1), side) + w + (on > 0 ? 22 * on * on : 0), d = b.down ? ss((R.t - b.down) / 1.25) : 0;
  if (!b.down) { b.lx = fx; b.ly = fy; } if (d >= 1) return { b, x: px, y: py - 1.6, sat: 0.95 };
  const [x, y] = clear(b, lerp(lerp(b.x, fx, up), px, d), lerp(lerp(b.y, fy, up), py - 1.6, d) - 9 * Math.sin(Math.PI * Math.min(1, e / 1.3)) - 5 * Math.sin(Math.PI * d), S, R, ss(e / 0.25) * (1 - d));
  return { b, e, x, y, up: up * (1 - d), turn: -0.13 * Math.cos(e * 1.9 + b.ph) * (1 - d) };
}
function stray(S, R, b, e) {
  const on = flown_(S, R), q = ss(e / 1.3); if (on > 0) b.off = Math.min(b.off, e - on); const away = Math.max(0, e - b.off), [x, y] = clear(b, lerp(b.x, lerp(50, R.x, 0.5) + b.ox + 2 * Math.sin(e * 2 + b.ph), q) + b.sd * away * away * 15, lerp(b.y, R.y + b.oy, q) - 9 * Math.sin(Math.PI * Math.min(1, e / 1.3)) + away * 26, S, R, ss(e / 0.25));
  return x < -12 || x > 112 ? null : { b, e, x, y, up: q, turn: -b.sd * Math.min(0.9, away * 0.5) - 0.16 * Math.cos(e * 2 + b.ph) };
}
function puffinsFly(g, S, R, sx, sy, u, top, bottom) {
  const A = ART().s, B = R.birds; if (!B.length) return;
  const L = B.map(b => { const e = R.t - b.at; return e < 0 ? { b, x: b.x, y: b.y, sat: 1.1, wary: 1 } : b.f ? flock(S, R, b, e) : stray(S, R, b, e); }).filter(q => q);
  for (let i = 1; i < L.length; i++) for (let j = 0; j < i; j++) { const p = L[i], q = L[j]; if (p.sat || q.sat) continue; const dx = Math.abs(p.x - q.x), dy = p.y - q.y; if (dx > 7 || Math.abs(dy) > 6) continue; const k = 0.5 * (6 - Math.abs(dy)) * (1 - ss((dx - 4) / 3)) * Math.min(1, p.e, q.e) * (dy < 0 ? -1 : 1); p.y += k; q.y -= k; }
  for (const { b, x: x_, y, e, sat, wary, up, turn } of L) { const x = sat ? x_ : abeam(b, x_, y, R);
    if (y > bottom + 10 || y < top - 10) continue; if (sat) { const [out_, up_, k] = b.down ? shy(x, y, R) : [0, 0, 0]; at(g, sx(x + out_), sy(y - up_), () => puffin(g, A, b.id, R.now, u, sat, wary || k)); continue; }
    if (!(y > 1000 && y < 2380 + MORE)) birdShade(g, sx(x + (2 + 9 * up) * b.k), sy(y + (2 - 1.4 * up) * b.k), u, b.k, e * 38 + b.id * 3); at(g, sx(x), sy(y), () => { g.rotate(turn); smooth(g); bird(g, A, e, b.id, u, b.k * (1 + 0.15 * up)); });
  }
  while (B.length && !B[0].f && R.t - B[0].at > 12) B.shift();
  if (SEA.silly === 2 && S.world.puffed !== false && B.length + (R.rider || 0) && S.world.st !== 'snow' && S.world.st !== 'sunk') { R.rider = 1; at(g, sx(R.x), sy(R.y - 9.4 - carried(S)), () => puffin(g, A, 99, R.now, u, 0.9)); }
}
