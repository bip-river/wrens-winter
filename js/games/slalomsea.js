import { keep } from './slalompalette.js';
import { play, loopAt } from '../core/sfx.js';
import { bell, singing } from './slalomsong.js';
import { lean } from './slalomdepth.js';
import { LAY as LAYOUT, PICS, GATES } from './slalomsealay.js';
import { wayBy } from './slalomway.js';
import { openPictures } from './slalompictures.js';
import { ahead as nextBar, arcAt, call, downAt, share, flung, friendStep, borne, layMore, lifted, lineOf, overSea, overShore, pitAt, pitStep, rideMore, rise, rising, seaLine, taps, thawStep, toIce, toSea, BELL, HOT, MORE_CROWDS, RISE, SHELF, STREAMS, bed } from './slalomseamore.js';
import { isUp, seenAt, seenOn, standUp, through } from './slalomrise.js';
import { lies, swells } from './slalomswell.js';
import { SNOW } from './slalomsealand.js';
import { BERG, FLOE, GULFED, RISE as HIGH, WATER, ice, level, lying, seaAt, seatsOf, tide } from './slalomseahigh.js';
import { bird, birdShade, friendsSea, friendsStand, friendsStep, onIce, pose, puffin, railOf } from './slalomseafriends.js';
import { carriedBy, fallen, gulfOpen, moreAir, moreGround, moreIce, moreSea, moreSee, breathNet, shoved } from './slalomseamoreart.js';
import { resting } from './slalomrest.js';

export { LAYOUT, PICS, GATES };
export const SHOALS = 5;

export const SEA = { silly: 1, calm: 1, light: 'dry' };
export const RULE = {
  build: 0.24, turn: 1.25, grass: 1.5, slow: 0.93, fast: 1.32, wet: 0.5,
  wall: 1.0, side: 0.35, puff: 0.22,
  drag: [12, 14.4, 16], sink: 26, least: 60,
  free: [11, 9, 5], ease: 16, dig: [1.2, 1.5, 2.6], across: 46, grip: 240,
  floe: 36, most: 78, edge: 0.95, bite: 50,
  whale: { v: 86, turn: 12, grip: 560, maxv: 135 }, pan: { v: 68, turn: 9, grip: 400, maxv: 105 }, reach: 12.5, surge: 12, fed: 4,
};
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const r1 = v => Math.round(v * 10) / 10;
const HER = 26, WHALE = 68.9, BACK = 5.2;
const DOCK = 2386, SLIDE = 2300;
export const CROWDS = [[77, 806, 6], [90, 858, 7], [76, 908, 6], ...MORE_CROWDS];
const ICE = [[80, 1150, 'fs0', 'up'], [16, 1236, 'fs2', 'rest'], [88, 1262, 'fs1', null], [27, 1330, 'fs3', null], [30, 1392, 'fs0', 'bark'], [86, 1410, 'fs2', 'up'], [66, 1466, 'fs1', null], [76, 1520, 'fs1', 'rest'], [90, 1575, 'fs3', null], [10, 1660, 'fs0', null], [92, 1760, 'fs1', null], [8, 1900, 'fs3', null], [94, 2030, 'fs0', null], [9, 2150, 'fs1', null]];
const LIE = [0, 1, 4, 5, 7];
const floeAt = (x, y, grow = 1) => LAYOUT.floes.findIndex(([fx, fy, a, b]) => ((x - fx) / (a * grow)) ** 2 + ((y - fy) / (b * grow)) ** 2 < 0.92);
export const lieAt = (x, y) => { const L = LAYOUT.land, r = L[Math.round((y - 2) / 4)]; return r ? r[clamp(Math.round((x - 2) / 4), 0, r.length - 1)] : '.'; };
export const runX = y => { const P = LAYOUT.swim; let i = 0; while (i < P.length - 2 && y > P[i + 1][1]) i++; const [x0, y0] = P[i], [x1, y1] = P[i + 1]; return x0 + (x1 - x0) * ss((y - y0) / (y1 - y0)); };

export const WAIT = 5800;
const along = (P, y) => { let i = 1; while (i < P.length - 1 && P[i][1] < y) i++; const a = P[i - 1], b = P[i]; return a[0] + (b[0] - a[0]) * ss((y - a[1]) / (b[1] - a[1])); };
const toFloe = S => { const W = S.world, on = W.st === 'sea' && W.fl >= 0 ? W.fl : -1; return LAYOUT.floes.find((f, i) => i > on && f[1] + f[3] * 0.4 > S.y); };
export function path(S) {
  const W = S.world, Y = LAYOUT;
  if (W.st === 'ride') return runX(S.y + 10);
  if (W.st === 'jetty') return 50;
  if (W.st !== 'snow' || S.y > Y.lip) { const F = toFloe(S); return F ? F[0] : S.x; }
  return along(S.tight || (S.y > Y.fork.y && Math.abs(S.x - Y.chute[0]) < 14) ? WAY.brave : WAY.safe, S.y + 8 + (S.speed || 40) * 0.1);
}
export function words(S, g) {
  const W = S.world, Y = LAYOUT, side = x => (x < S.x ? 'left' : 'right');
  if (W.st === 'ride' && W.ride.whale && S.y > 2286) return ['The jetty is close. Tap at the last moment, and it throws you up to ring the bell.', { x: 50, y: Y.jetty[0] }];
  if (W.st === 'ride' && nextBar(W) != null) return [W.ride.whale ? 'Ice across the way. Tap, and the whale leaps it.' : 'Ice across the way. Tap to hop it.', { x: S.x, y: nextBar(W) }];
  if (W.st === 'ride') { const q = Y.shoals.find(p => p[1] > S.y); return [`${W.ride.whale ? 'You’re on a whale' : 'Two sea lions are pushing the ice'}. ${q ? `Steer through each shining shoal of fish${W.ride.whale ? ': each one makes it faster' : ''}.` : 'It’s taking you in to the jetty.'}`, q ? { x: q[0], y: q[1] } : { x: 50, y: Y.jetty[0] }]; }
  if (W.st === 'jetty') return ['Straight along the jetty to the finish.', { x: 50, y: Y.fin }];
  if (W.st !== 'snow' || S.y > Y.lip) {
    const F = toFloe(S), at = F ? { x: F[0], y: F[1] } : { x: S.x, y: Y.rise };
    if (W.st === 'sunk') return ['A sea lion is bringing you back onto the ice.', at];
    if (!F || W.due != null) return ['Keep going. Something big is coming up under you.', at];
    return [W.fl >= 0 ? `Turn now, while you’re on the ice, for the next floe on the ${side(F[0])}. Tap at its end to leap off it.` : 'Hold still on the water, and tap as you meet a swell to skip off it. Turn hard out here and you sink.', at];
  }
  if (S.y > Y.fork.y + 21) return ['The shore is close. Tap as you reach it, to leap out toward the first floe.', { x: 50, y: Y.lip }];
  if (g.alt || (S.y > Y.fork.y && Math.abs(S.x - Y.chute[0]) < 14)) return ['Two ways to the shore: between the rocks is quicker, with a deep gap to leap: tap near its edge, or you fall in. Round the headland on the right is safe, and the puffins lend you speed.', { x: Y.fork.brave[0], y: Math.max(g.y, S.y) }];
  const w = STREAMS.findIndex((s, i) => s.b != null && W.op[i] != null && bed(i, 50).y > S.y + 6 && bed(i, 50).y < S.y + 100); if (w >= 0 && bed(w, S.x).h > 1.6) return [`A stream has opened. Tap at its edge to leap it, or cross on the ${side(STREAMS[w].b)}, where the snow still lies.`, { x: S.x, y: bed(w, S.x).y }];
  return [`Pass the next flag on its ${g.pass < 0 ? 'left' : 'right'}, the side its flag points to. In between, go straight: it saves up speed.`, { x: g.x, y: g.y }];
}
export const flown = (S, y) => y > LAYOUT.rise - 34 && y < DOCK;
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
  const F = Y.fork, q = L.gate(F.brave[0], F.y + 20 - L.y, F.brave[1]); q.alt = { x: F.safe[0], w: F.safe[1] };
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
  taps(S, W); friendStep(S, W);
  if (W.st === 'snow') return onSnow(S, W, Y, dt, ev);
  if (W.st === 'sea') return onSea(S, W, Y, dt, ev);
  if (W.st === 'sunk') return inSea(S, W, Y, dt);
  if (W.st === 'ride') return onRide(S, W, Y, dt, ev);
  const [j0, j1, jh] = Y.jetty;
  if (S.y < j1 + 6) { const h = jh - 2.2; if (Math.abs(S.x - 50) > h) { S.x = 50 + Math.sign(S.x - 50) * h; S.vx *= 0.3; } }
  if (W.toss && S.air > 0 && S.y > BELL - 3 && !W.rang) { W.rang = S.time; say(W, S, 'bell'); }
  W.top = 0.86; if (S.y > j0 && !W.plank && !(S.air > 0)) { W.plank = 1; say(W, S, 'plank'); }
}
export const keepsThumb = S => S.air > 0 && ((S.world.st === 'snow' && !!S.world.leapt) || !!S.world.hop);
export const SNOWS = lies(SNOW), ROLL = { run: 9, back: 5, most: [-0.2, 0.34], clear: [50, 14], over: 1.032 };
const by = (x, y) => { let k = 1; for (let i = 0; i < STREAMS.length; i++) { const B = bed(i, x), d = y - B.y; k = Math.min(k, d < 0 ? ss((-d - B.h - ROLL.clear[0]) / 22) : ss((d - B.h - ROLL.clear[1]) / 14)); } return k; };
const roll = swells(SNOWS, (x, y) => ss((y - 20) / 40) * ss((SHELF - 60 - y) / 40) * by(x, y), ROLL);
const ASIDE_V = 80;
function onSnow(S, W, Y, dt, ev) {
  thawStep(S, W, dt); if (W.pit) return;
  const [cx, c0, c1, ch] = Y.chute, flying = S.air > 0;
  if (flying && W.hop && S.y > c0 - 4 && S.y < c1 && Math.abs(S.x - cx) > ch - 1.1 && Math.abs(S.x - cx) < ch + 3.5) { S.x += clamp(cx + Math.sign(S.x - cx) * (ch - 1.1) - S.x, -ASIDE_V * dt, ASIDE_V * dt); if ((S.x - cx) * S.vx > 0) { S.vx = 0; W.hop.line = lineOf(S); W.hop.line.off = 0; S.tx = S.x; } }
  const rolls = roll(S, W, dt);
  if (!flying && S.y < Y.lip && !(W.inS >= 0)) {
    const on = lieAt(S.x, S.y), turn = Math.min(1, Math.abs(S.vx) / 62);
    W.on = on;
    const room = ch - 1.1; W.rub = false;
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
  if (dry(W)) rise(S, W);
  if (over) { put(S, W); return; }
  if (at >= 0) { if (W.fl !== at) { W.fl = at; W.flAt = S.time; W.flN = (W.flN || 0) + 1; W.flX = W.x; if (!W.sunk) call(W); say(W, S, 'floe', at, r1(W.v)); } }
  else if (W.fl != null && W.fl >= 0) { W.fl = -1; say(W, S, 'off', r1(W.x), r1(W.y)); }
  const f = skim(W, S.tx, dt); W.wet = f < 0;
  if (f < 0 && W.dig > 0.25 && !(W.dugAt > S.time - 0.3)) { W.dugAt = S.time; say(W, S, 'dig', r1(W.x), r1(W.y), W.dig); }
  if (f < 0) borne(W, dt);
  if (f < 0 && W.y > RISE.at - (hop && W.due != null ? RISE.near : 0)) return board(S, W, Y, ev);
  if (f < 0 && W.v < RULE.sink) {
    const next = Y.floes.findIndex(q => q[1] - q[3] * 0.4 > W.y), to = next < 0 ? [50, Y.rise - 30] : [Y.floes[next][0] + (next % 2 ? -3 : 3), Y.floes[next][1] - Y.floes[next][3] * 0.62];
    W.st = 'sunk'; W.sunk++; W.sinks.push([r1(W.x), r1(W.y)]); W.sink = { at: S.time, x: W.x, y: W.y, vx: W.vx, v: W.v, to, next, go: clamp(Math.hypot(to[0] - W.x, to[1] - W.y) / 62, 0.7, 1.9) }; say(W, S, 'sink', r1(W.x), r1(W.y));
  }
  put(S, W);
}
const UNDER = 0.95;
function inSea(S, W, Y, dt) {
  const K = W.sink, e = S.time - K.at;
  if (e < UNDER) { const k = Math.exp(-dt * 4); K.v *= k; K.vx *= k; W.x += K.vx * dt; W.y += K.v * dt; K.x = W.x; K.y = W.y; W.v = K.v; W.vx = K.vx; }
  else {
    if (!K.nose) { K.nose = 1; say(W, S, 'nose', r1(W.x)); }
    const q = clamp((e - UNDER) / K.go, 0, 1), k = q * q * (1.8 - 0.8 * q), y0 = W.y; W.x = K.x + (K.to[0] - K.x) * ss(k); W.y = K.y + (K.to[1] - K.y) * k; W.v = Math.max(8, (W.y - y0) / Math.max(dt, 1e-3)); W.vx = 0;
    if (q >= 1) { W.st = 'sea'; W.v = 58; W.vx = 0; W.ax = S.tx; K.end = S.time; say(W, S, 'out', r1(W.x), r1(W.y)); }
  }
  const tx = clamp(S.tx, W.x - 9, W.x + 9); S.carry = (S.carry || 0) + tx - S.tx; S.tx = tx;
  put(S, W);
}
const dry = W => W.sunk <= (SEA.calm === 0 ? 1 : 0);
function board(S, W, Y, ev) {
  const whale = dry(W); if (ev) ev.push({ mark: S.y });
  W.st = 'ride'; W.wet = true; W.fl = -1; W.hop = W.leap = null; W.ride = { at: S.time, whale, y0: W.y, j: Math.max(0, Y.shoals.findIndex(q => q[1] > W.y + 45)), surge: whale ? Math.max(0, W.v - RULE.whale.v) : 0, x0: W.x, v0: W.v, vx0: W.vx };
  say(W, S, whale ? 'whale' : 'pan', r1(W.x)); put(S, W);
}
function onRide(S, W, Y, dt, ev) {
  const R = W.ride, D = R.whale ? RULE.whale : RULE.pan, e = S.time - R.at, home = ss((W.y - SLIDE) / 62);
  rideMore(S, W, dt);
  if (!R.off) {
    const tx = lerp(clamp(S.tx, 9, 91), 50, home), want = lerp(R.vx0, clamp((tx - W.x) * D.turn, -D.maxv, D.maxv), ss(e / 0.5));
    W.vx += clamp(want - W.vx, -D.grip * dt, D.grip * dt); W.x = clamp(W.x + W.vx * dt, 9, 91);
    R.surge = Math.max(0, R.surge - 11 * dt);
    const v = lerp(D.v + R.surge + (R.whale ? RULE.fed : 0) * W.n, 40, ss((W.y - SLIDE - 20) / 66)); W.v += (v - W.v) * Math.min(1, dt * 2.4);
    if (home > 0) S.tx += (W.x - S.tx) * Math.min(1, dt * 5);
  }
  W.y += W.v * dt;
  while (R.j < Y.shoals.length && W.y >= Y.shoals[R.j][1]) {
    const [x] = Y.shoals[R.j], hit = Math.abs(W.x - x) < RULE.reach; if (hit) { W.n++; R.surge = RULE.surge; } say(W, S, hit ? 'shoal' : 'past', R.j, W.n); R.j++; if (R.j === Y.shoals.length - 2 && ev) ev.push({ mark: S.y });
  }
  if (!R.off && W.y >= DOCK) {
    R.off = S.time; R.x = W.x; W.st = 'jetty'; W.wet = false; W.x = W.x + (50 - W.x) * 0.5; W.vx = 0; W.v = 42; say(W, S, 'dock', W.n); if (ev) ev.push({ mark: S.y });
    if (SEA.silly === 2 && R.whale) { W.toss = S.time; S.air = 1.15; S.flight = { air: 1.15, zone: null }; W.v = 48; say(W, S, 'toss'); }
    const a = flung(R, DOCK); if (a) { W.toss = S.time; S.air = a; S.flight = { air: a, zone: null, jump: true }; W.v = 62; say(W, S, 'toss', r1(a)); }
    put(S, W); S.tx = 50; return;
  }
  put(S, W);
}

const RUNS = new WeakMap(), LINE = 'slalom:world:sea:last', DRY = 'slalom:world:sea:dry';
const kept = k => { try { return localStorage.getItem(k); } catch { return null; } }, keepIt = (k, v) => { try { localStorage.setItem(k, v); } catch {  } };
export const beenDry = () => kept(DRY) === '1';
const lineKey = S => LINE + (S.remix ? ':r' : '');
function runOf(S, o, anew) {
  const t = (S.time || 0) + (o && o.stop ? o.stop.t : 0); let R = RUNS.get(S);
  if (!R || t < R.t - 0.05) { let old = null; try { old = JSON.parse(kept(lineKey(S)) || 'null'); } catch {  } RUNS.set(S, R = { t, dt: 0, n: 0, seen: 0, path: [], birds: [], rings: [], said: {}, line: [], blows: [], hits: {}, spray: [], fish: [], old, dry: beenDry() }); }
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
  if (!P.length || R.t > P[P.length - 1][2]) { P.push([R.x, R.y, R.t, W.run]); if (P.length > 200) P.shift(); }
  if (S.started && !S.ended && W.st === 'snow') for (let i = 0; i < CROWDS.length; i++) { const [x, y] = CROWDS[i], d = y - R.y; if (d > 0 && d < 46 && Math.abs(R.x + (S.vx || 0) * d / Math.max(40, S.speed) * 0.5 - x) < 12) fly(R, i); }
  if (S.started && !(S.down > 0) && R.y > 0) R.line[Math.floor(R.y / 16)] = r1(R.x);
  if (R.seen > E.length) R.seen = 0;
  for (; R.seen < E.length && E[R.seen][0] <= S.time + 0.01; R.seen++) {
    const [t0, k, a, b] = E[R.seen];
    if (S.time - t0 > 0.4) { if (k === 'puffins') upPuffins(R, a, t0); else if (k === 'leap') R.up9 = t0; else if (k === 'shoal') R.hits[a] = t0; continue; }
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
    else if (k === 'whale') { LAYOUT.shoals.forEach(([, y], j) => { if (Math.abs(y - R.y) < 40) R.hits[j] = R.t; }); ring(R, a, R.y + 20, 30, 2.4); ring(R, a, R.y + 10, 22, 2); snd(() => { play('whale', { gain: 1 }); play('swash', { gain: 1, rate: 0.7, delay: 0.25 }); for (const [i, r] of [0.5, 0.75, 1, 1.5].entries()) bell([0, 3, 5, 8][i], { after: 0.35 + i * 0.16, vel: 0.6 }) || play('medal', { delay: 0.35 + i * 0.16, gain: 0.45, rate: r, lp: 5200 }); }); R.blow = R.t + 1.15; }
    else if (k === 'pan') snd(() => { play('bark', { gain: 0.9 }); play('swash', { gain: 0.8, rate: 1.1 }); play('ice', { gain: 0.7 }); });
    else if (k === 'shoal') { R.hits[a] = R.t; const [x, y] = LAYOUT.shoals[a]; spray(R, x, y, 40, 34, 14, 1); snd(() => { play('fish', { gain: 1 }); play('gulls', { gain: 0.7, rate: 1 + 0.05 * a }); const n = NOTES[Math.min(5, b - 1)]; for (const [i, q] of [0, 7].entries()) bell(Math.min(5, b - 1) + 2 + 3 * i, { after: i * 0.11, vel: 0.62 }) || play('medal', { delay: i * 0.11, gain: 0.5, rate: 2 ** ((n + q) / 12) * 0.75, lp: 6000 }); }); R.blow = R.t + 0.35; }
    else if (k === 'dock') { spray(R, 50, LAYOUT.jetty[0] - 2, 26, 26, 6, 0.8); snd(() => { play('swash', { gain: 0.9, rate: 0.8 }); play('land', { gain: 0.6, delay: 0.3 }); }); if (S.world.ride.whale) R.blow = R.t + (SEA.silly === 2 ? 0 : 0.7); }
    else if (k === 'toss') snd(() => play('whale', { gain: 1, rate: 1.2 }));
    else if (k === 'plank') snd(() => { play('clatter1', { gain: 0.35, rate: 0.8 }); play('clatter2', { gain: 0.3, rate: 0.75, delay: 0.16 }); });
    else moreSee(S, R, k, E[R.seen], { spray, ring, snd });
  }
  if (R.blow && R.t >= R.blow && !(arc(S) > 1)) { R.blows.push([R.t, 0]); R.blow = 0; snd(() => play('blow', { gain: 0.95 })); }
  const near = clamp((R.y - 560) / 500, 0, 1) * (S.started ? 1 : 0); if (near > 0.004) snd(() => loopAt('waves', near ** 1.4 * (W.st === 'ride' ? 0.8 : 1), 1200 + 6000 * near, 0.5));
  for (const c of ICE) if (c[3] && c[3] !== 'rest' && !R.said['b' + c[1]] && R.y > c[1] - 60 && R.y < c[1]) { R.said['b' + c[1]] = R.t; if (SEA.silly) snd(() => play('bark', { gain: 0.42, rate: 0.95 + 0.2 * hash(c[1]), pan: (c[0] - 50) / 60 })); }
  if (!HUSH && typeof document !== 'undefined') { const wet = inky(S), c = document.documentElement.classList; if (c.contains('sl-sea') !== wet) c.toggle('sl-sea', wet); }
  R.drift = R.drift || (n => (R.aside || {})[LIE[n]] || 0);
  finale(S, R); friendsStep(S, R, { spray, ring, snd, live: !HUSH });
  if (HUSH) return;
  if (W.ride && !W.sunk && !R.across) { R.across = true; if (!beenDry()) keepIt(DRY, '1'); }
  if (R.y > LAYOUT.fin && !R.kept) { R.kept = true; if (!S.practice) { const L = []; for (let i = 0; i < R.line.length; i++) L.push(R.line[i] ?? null); keepIt(lineKey(S), JSON.stringify({ line: L, sinks: W.sinks })); } }
}
export const LAST = n => (n >= 5 ? 'breach' : n >= 3 ? 'slap' : 'wave');
const SHOW = { x: 86, y: 2446, at: 0.9, long: 2.7 };
function finale(S, R) {
  const W = S.world; if (!W.ride || !W.ride.whale || !R.stop) return;
  const k = LAST(W.n), e = R.stop - SHOW.at;
  if (e > 0 && !R.said.up) { R.said.up = R.t; ring(R, SHOW.x, SHOW.y, 20, 2); spray(R, SHOW.x, SHOW.y, 40, 30, 14, 1); snd(() => { play('swash', { gain: 1, rate: 0.85 }); if (k === 'breach') play('whale', { gain: 0.9 }); }); }
  const down = k === 'breach' ? SHOW.long * 0.94 : k === 'slap' ? 1.35 : 9;
  if (e > down && !R.said.fall) { R.said.fall = R.t; for (let i = 0; i < 3; i++) ring(R, SHOW.x - 12, SHOW.y + 3, 26 + 14 * i, 2 + 0.5 * i); spray(R, SHOW.x - (k === 'breach' ? 16 : 0), SHOW.y + 2, k === 'breach' ? 190 : 80, k === 'breach' ? 62 : 40, k === 'breach' ? 34 : 18, 1.6); R.crash = [R.t, SHOW.x - (k === 'breach' ? 16 : 0), SHOW.y + 1, k === 'breach' ? 1 : 0.55]; snd(() => { play('breach', { gain: 1 }); play('cheer', { gain: 0.8, delay: 0.35 }); }); }
}

const LOOKS = [0.84, 0.25];
export function view(S, o, tall) {
  const end = o.stop && !o.calm ? ss((o.stop.t - 0.3) / 1.4) : 0, Z = 0.78; if (end > 0) return { e: end, z: lerp(1, Z, end), top: S.finish + 56 - tall / Z };
  const Y = LAYOUT, y = o.y, e = o.calm ? 0 : ss((y - Y.lip + 130) / 150) * (1 - ss((y - 2330) / 150)); if (e <= 0) return null;
  const z = lerp(1, LOOKS[0], e); return { e, z, top: y - tall / z * LOOKS[1] };
}
export { HIGH as RISE, rises as rise };
export const FEEL = { high: SNOWS, gain: 5, hop: 3, thump: 10, fall: 120, level: S => S.world.st !== 'snow' || S.world.inS >= 0 || !!S.world.pit || S.y > SHELF - 10 };
function rises(S, o) { const R = runOf(S, o), A = ART(), y = o.y + (o.stop ? o.stop.dy || 0 : 0); tide(y); return { nought: level(y), over: fallen(S, R, A), fell: gulfOpen(S) }; }
export const seats = seatsOf(S => (S.world.ride ? carried(S) : null));
export const nearer = S => (isUp() && S.world.ride ? 0.55 * carried(S) : null);
const risen = S => { const W = S.world, R = W.ride; if (!R) return 0; const a = ss((S.time - R.at - 0.1) / 0.75); return R.off ? a * (1 - ss((S.time - R.off) / 0.55)) : a; };
const drawnAt = S => { const y = S.world.y, R = RUNS.get(S); return R && Math.abs(R.y - y) < 3 ? R.y : y; };
const arc = S => { const R = S.world.ride; return R && R.arcs && !R.off ? arcAt(R, drawnAt(S)) : 0; };
export const aloft = S => (arc(S) > 1 || S.world.pit ? 1 : 0);
export const carried = S => { const W = S.world, R = W.ride; if (R) return risen(S) * (R.whale ? BACK : 1.6) + (R.whale ? 0.5 * Math.sin(S.time * 2.3) * risen(S) : 0) + arc(S); if (W.pit) return carriedBy(pitAt(S)); if (W.st === 'sunk') return 0; return W.fl >= 0 && W.st === 'sea' ? 1.6 * ss((S.time - (W.flAt ?? -9)) / 0.1) : 0; };
export const up = S => { const W = S.world; return !(S.air > 0) ? 0 : W.ride && W.ride.off ? carried(S) : W.hop && W.hop.ice ? 1.6 * (1 - ss((S.time - W.hop.at) / 0.25)) : 0; };
export const wet = S => !!S.world.wet || !!S.world.pit || !!(S.world.hop && S.world.hop.over && S.air > 0), skims = S => S.world.st === 'sea' && !!S.world.wet && !(S.air > 0);
export const tally = (S, most = 0) => { const n = S.world.best || 0; return n > 1 ? { label: 'Leaps', n, text: n + ' in a row', best: most > n ? 'best ' + most : most === n ? 'your best' : most ? 'new best' : '' } : null; };
export const hole = (S, x, y) => STREAMS.some((s, i) => { const b = bed(i, x); return Math.abs(y - b.y) < b.h + 5; });
export const tape = S => { const R = S.world.ride; return R ? { y: r1(R.y0), ...(R.whale ? { whale: 1 } : {}), arcs: (R.log || []).map(a => [...a]) } : null; };
const spiritUp = (w, y) => (!w || y < w.y ? 0 : (w.whale ? BACK : 1.6) * ss((y - w.y - 8) / 45) * (1 - ss((y - DOCK) / 30)) + (y < DOCK ? arcAt(w, y) : 0));
export function beside(S, G, p) {
  const far = lerp(48, 105, ss((p.y - LAYOUT.lip) / 90)), off = Math.hypot(p.y - S.y, 1.6 * (p.x - S.x));
  return { show: clamp(1 - (Math.abs(p.y - S.y) - far) / 14, 0, 1) * lerp(0.35, 1, ss((off - 4) / 26)), up: spiritUp(G.w, p.y), of: G };
}
export const inky = S => !!S.started && !S.ended && S.y > 1030;
export const row = S => { const W = S.world; if (!(W.chain > 1) || W.ride) return 0; for (let i = W.ev.length - 1; i >= 0 && S.time - W.ev[i][0] < 1.9; i--) if (W.ev[i][1] === 'hop') return W.chain; return 0; };
export const dusky = () => true;
export const deep = S => { const W = S.world; if (W.st !== 'sunk') return 0; const e = S.time - W.sink.at; return e < UNDER ? ss(e / 0.62) : 1 - 0.62 * ss((e - UNDER) / 0.3); };
export function dress(g, u, S) {
  const P = pitAt(S); if (P && isUp()) { const a = P.out ? 1 - ss(P.out * 2) : P.fall ** 1.6, X = lying(GULFED, x => x, y => y, 1); g.translate((X[0](S.x) - S.x) * a * u, (X[1](S.y) - S.y) * a * u); }
  if (P) { if (P.under) { g.beginPath(); g.rect(0, 0, 0, 0); g.clip(); } else if (!P.out) { const s = 1 - 0.42 * P.fall ** 1.6; g.scale(s, s); } return; }
  const W = S.world, low = W.st === 'sea' && W.wet && !(S.air > 0) ? Math.max(0.2 * (W.dig || 0), 0.24 * (1 - ss((W.v - RULE.sink) / 24))) : 0, d = deep(S) || low;
  if (d <= 0) return;
  g.beginPath(); g.rect(-30 * u, -60 * u, 60 * u, (60 + lerp(9, 1.6, ss(d / 0.14))) * u); g.clip(); g.translate(0, d * 13 * u);
}

const spr = (g, s, u, k = 1) => { if (s) g.drawImage(s.im, s.x * k * u, s.y * k * u, s.w * k * u, s.h * k * u); };
const at = (g, x, y, f) => { g.save(); g.translate(x, y); f(); g.restore(); };
const smooth = g => { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; };
let NET = null;
function net() {
  if (NET || typeof document === 'undefined') return NET;
  const N = 256, c = Object.assign(document.createElement('canvas'), { width: N, height: N }), x = c.getContext('2d'), I = x.createImageData(N, N), G = 13, pts = [];
  for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) pts.push([(i + hash(i * 3 + j * 17)) * N / G, (j + hash(i * 7 + j * 5)) * N / G]);
  for (let py = 0; py < N; py++) for (let px = 0; px < N; px++) {
    const T = 6.2832 / N, wx = px + 7 * Math.sin(py * T * 2 + 1.3 * Math.sin(px * T)) + 3.5 * Math.sin(py * T * 5 + 2), wy = py + 6 * Math.sin(px * T * 2 + 2) + 3 * Math.sin(px * T * 5 + 1);
    let a = 1e9, b = 1e9; const ci = Math.floor(wx / N * G), cj = Math.floor(wy / N * G);
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const p = pts[((cj + j + 2 * G) % G) * G + (ci + i + 2 * G) % G]; let dx = Math.abs(wx - p[0]) % N, dy = (Math.abs(wy - p[1]) % N) * 1.5; if (dx > N / 2) dx = N - dx; if (dy > N * 0.75) dy = N * 1.5 - dy; const d = dx * dx + dy * dy; if (d < a) { b = a; a = d; } else if (d < b) b = d; }
    const e = Math.sqrt(b) - Math.sqrt(a), v = Math.max(0, 1 - e / 8.5), k = (py * N + px) * 4; I.data[k] = 190; I.data[k + 1] = 244; I.data[k + 2] = 236; I.data[k + 3] = v * v * v * (90 + 110 * (0.5 + 0.5 * Math.sin(px * T * 2 + 3 * Math.sin(py * T * 2))));
  }
  x.putImageData(I, 0, 0); return NET = c;
}
export const dusk = y => ss((y - 1500) / 920);
const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(',')})`;
const shore0 = x => { const L = LAYOUT.sea0, q = clamp(x / 4, 0, L.length - 1.001), i = Math.floor(q); return lerp(L[i], L[i + 1], q - i); };
function water(g, S, R, sx, sy, u, top, bottom) {
  const y0 = Math.max(top - 2, 994), y1 = Math.min(bottom + 2, 2446); if (y1 <= y0) return;
  const t = R.now, C = net();
  keep(() => {
    g.save(); g.beginPath();
    if (y0 < 1048) { g.moveTo(sx(-34), sy(shore0(0) + 1)); for (let x = 0; x <= 100; x += 4) g.lineTo(sx(x), sy(shore0(x) + 1)); g.lineTo(sx(134), sy(shore0(100) + 1)); } else { g.moveTo(sx(-34), sy(y0)); g.lineTo(sx(134), sy(y0)); }
    g.lineTo(sx(134), sy(y1)); g.lineTo(sx(-34), sy(y1));
    g.closePath(); g.clip();
    const d = dusk((y0 + y1) / 2), m = g.getTransform(), px = v => (Math.round(v * m.a + m.e) - m.e) / m.a, py = v => (Math.round(v * m.d + m.f) - m.f) / m.d;
    if (C) for (const [k, vx, vy, a] of [[0.5, 1.7, 2.6, 0.2], [0.33, -2.2, 1.5, 0.15]]) {
      const w = 256 * k, ox = ((t * vx) % w + w) % w, oy = ((t * vy) % w + w) % w, B = 8; smooth(g);
      for (let y = Math.floor((y0 - oy) / w) * w + oy; y < y1; y += w) for (let b = 0; b < (y + w > 2370 ? B : 1); b++) {
        const n = y + w > 2370 ? B : 1, h = w / n, yb = y + b * h; g.globalAlpha = a * (1 - 0.35 * d) * (1 - ss((yb + h / 2 - 2376) / 66)); if (g.globalAlpha > 0.004) for (let x = -34 - w + ox; x < 134; x += w) { const x0 = px(sx(x)), y0 = py(sy(yb)); g.drawImage(C, 0, b * 256 / n, 256, 256 / n, x0, y0, px(sx(x + w)) - x0, py(sy(yb + h)) - y0); }
      }
    }
    g.fillStyle = mix([255, 226, 160], [255, 158, 140], d);
    for (let c = Math.floor(y0 / 26); c * 26 < y1; c++) for (let i = 0; i < 40; i++) {
      const id = c * 31.7 + i * 5.3, tw = Math.sin(t * (1.3 + 2 * hash(id)) + id * 7); if (tw < 0.35) continue;
      const x = -20 + 140 * hash(id * 1.3), y = c * 26 + 26 * hash(id * 2.1), near = 0.25 + 0.75 * Math.exp(-(((x - 72 - 6 * Math.sin(y * 0.02)) / 22) ** 2)), l = (0.5 + 2.4 * hash(id * 3.3)) * near; g.globalAlpha = Math.min(1, (tw - 0.35) * 1.7) * near; g.beginPath(); g.ellipse(sx(x), sy(y), l * u, (0.12 + 0.2 * near) * u, 0, 0, 6.283); g.fill();
    }
    g.restore(); g.globalAlpha = 1;
    if (y0 < 1060) for (const [lag, a, wd] of [[0, 0.75, 0.75], [1.3, 0.35, 0.5]]) {
      g.save(); g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineJoin = 'round'; g.globalAlpha = a; g.lineWidth = wd * u; g.beginPath();
      const gone = S.world.op.shelf != null && S.time - S.world.op.shelf > 0.8; let up = true;
      for (let x = -2; x <= 102; x += 2) { if (gone && x > 27 && x < 73) { up = true; continue; } const y = shore0(x) + 1.6 + lag * 1.6 + 1.5 * Math.sin(t * 0.9 - lag + x * 0.09) + 0.5 * Math.sin(x * 0.7 + t); if (up) g.moveTo(sx(x), sy(y)); else g.lineTo(sx(x), sy(y)); up = false; }
      g.stroke(); g.restore();
    }
  }, null, []);
  rings(g, R, sx, sy, u);
}
function rings(g, R, sx, sy, u) {
  keep(() => { g.save(); g.strokeStyle = '#eafcff'; for (const [x, y, t0, big, life] of R.rings) { const e = (R.t - t0) / life; if (e < 0 || e >= 1) continue; for (const q of [e, e * 0.62]) { g.globalAlpha = 0.55 * (1 - e); g.lineWidth = (0.5 - 0.3 * e) * u; g.beginPath(); g.ellipse(sx(x), sy(y), (1.5 + big * q) * u, (0.8 + big * 0.55 * q) * u, 0, 0, 6.283); g.stroke(); } } g.restore(); }, null, []);
}
const ART = () => openPictures(PICS);
function floes(g, S, R, sx, sy, u, top, bottom) {
  const A = ART().s, t = R.now, W = S.world; smooth(g);
  LAYOUT.floes.forEach(([x, y, a, b], i) => {
    if (y + b + 12 < top || y - b - 12 > bottom) return;
    const on = W.st === 'sea' && W.fl === i, e = W.flAt != null && W.flNow !== i && on ? S.time - W.flAt : 9, dip = on ? 0.6 * ss(e / 0.2) + 1.0 * Math.sin(e * 9) * Math.exp(-e * 3) : 0, tip = on ? clamp((R.x - x) * 0.0032, -0.05, 0.05) * ss(e / 0.25) : 0;
    const [sh, turn] = shoved(S, i);
    ice(g, A['fl' + i], 1, x + sh, y + 0.35 * Math.sin(t * 1.1 + i * 2) + dip, turn + tip + 0.006 * Math.sin(t * 0.8 + i), FLOE, sx, sy, u);
  });
  const D = R.aside || (R.aside = {}), whale = W.ride ? W.st === 'ride' && W.ride.whale : rising(S) > 0;
  ICE.forEach(([x, y, f], i) => {
    if (y < top - 16 || y > bottom + 16) return;
    if (!whale && (W.st === 'sea' || W.st === 'sunk' || W.ride)) { const dy = y - R.y, d = x + (D[i] || 0) - R.x, sd = D[i] ? Math.sign(D[i]) : Math.sign(d) || 1, room = (W.ride || W.st === 'sunk' ? 16 : 11.5) * ss((52 - dy) / 36) * ss((dy + 34) / 14); if (room > 0 && sd * d < room) D[i] = (D[i] || 0) + sd * (room - sd * d); }
    if (whale && Math.abs(y - R.y - 4) < 44) { const d = x + (D[i] || 0) - R.x, k = 1 - Math.abs(d) / 30; if (k > 0) D[i] = (D[i] || 0) + (D[i] ? Math.sign(D[i]) : Math.sign(d) || 1) * (26 + 70 * k) * R.dt; }
    ice(g, A[f], 1, x + (D[i] || 0), y + 0.5 * Math.sin(t * 1.2 + x), 0.02 * Math.sin(t * 0.9 + y), BERG, sx, sy, u);
  });
}
const pathX = (R, y) => { const P = R.path; let i = P.length - 1; if (i < 0) return R.x; if (y >= P[i][1]) return P[i][0]; while (i > 0 && P[i - 1][1] > y) i--; const b = P[i], a = P[Math.max(0, i - 1)]; return b[1] > a[1] ? lerp(a[0], b[0], clamp((y - a[1]) / (b[1] - a[1]), 0, 1)) : b[0]; };
function silver(g, S, R, sx, sy, u, top, bottom) {
  const W = S.world, y0 = Math.max(top, W.ride ? Math.min(W.ride.y0 + 20, LAYOUT.rise - 60) : LAYOUT.rise - 60), y1 = Math.min(bottom, 2360); if (y1 <= y0) return; const t = R.now;
  keep(() => {
    g.save(); g.lineCap = 'round';
    for (let c = 0; c < 2; c++) {
      g.strokeStyle = c ? 'rgba(236,252,255,.9)' : 'rgba(120,214,214,.55)'; g.lineWidth = (c ? 0.42 : 0.7) * u; g.beginPath();
      for (let a = Math.floor(y0 / 16) * 16; a < y1; a += 16) for (let i = c; i < 22; i += 2) {
        const h = hash(a * 0.37 + i * 1.7), h2 = hash(a * 0.11 + i * 3.3), y = a + ((h * 16 + t * 9) % 16), x = runX(y) + (h2 - 0.5) * 8 + 1.1 * Math.sin(t * 2 + i + a), k = (runX(y + 2) - runX(y - 2)) / 4, l = 0.8 + 0.5 * h2; if (c && Math.sin(t * 5 + i * 3 + a) < 0.1) continue;
        g.moveTo(sx(x - k * l), sy(y - l)); g.lineTo(sx(x + k * l), sy(y + l));
      }
      g.stroke();
    }
    LAYOUT.shoals.forEach(([x, y], j) => {
      if (y + 22 < top || y - 22 > bottom || y < y0) return; const hit = R.hits[j], e = hit == null ? 0 : R.t - hit, gone = hit == null ? 0 : ss(e / 1.6); if (gone >= 1) return;
      const G = g.createRadialGradient(sx(x), sy(y), 0, sx(x), sy(y), 15 * u); G.addColorStop(0, `rgba(140,236,230,${0.42 * (1 - gone)})`); G.addColorStop(1, 'rgba(120,220,220,0)'); g.fillStyle = G; g.fillRect(sx(x) - 15 * u, sy(y) - 15 * u, 30 * u, 30 * u);
      for (let c = 0; c < 2; c++) {
        g.strokeStyle = c ? `rgba(250,255,255,${1 - gone})` : `rgba(96,190,196,${0.8 * (1 - gone)})`; g.lineWidth = (c ? 0.45 : 0.6) * u; g.beginPath();
        for (let i = c; i < 120; i += 2) {
          const h = hash(i * 1.9 + j * 7), r = 1.5 + 9.5 * Math.sqrt(h) + 26 * gone * hash(i * 3.1), a = i * 2.4 + t * (1.9 - 0.9 * h) + 0.4 * Math.sin(t + i), px = x + r * Math.cos(a), py = y + r * 0.72 * Math.sin(a), l = 0.75; if (c && Math.sin(a * 2 + t * 3) < 0) continue;
          g.moveTo(sx(px + Math.sin(a) * l), sy(py - Math.cos(a) * l * 0.72)); g.lineTo(sx(px - Math.sin(a) * l), sy(py + Math.cos(a) * l * 0.72));
        }
        g.stroke();
      }
    });
    g.restore();
  }, null, []);
}
const END = 2411.5;
const HY = 8.45;
function whale(g, S, R, sx, sy, u, under) {
  const Q = S.world.ride; if (!Q || !Q.whale) return; const J = END; if (R.y + 34 < J) { swims(g, S, R, sx, sy, u, under); return; }
  const C = [[-9.6, J], [9.6, J], [9.6, J + 90], [-9.6, J + 90]].map(([x, y]) => seenAt(50 + x, y, 0));
  g.save(); g.beginPath(); g.rect(sx(-300), sy(R.y - 300), 700 * u, 900 * u); C.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](sx(x), sy(y))); g.closePath(); g.clip('evenodd'); swims(g, S, R, sx, sy, u, under);
  const [ax, ay] = seenAt(50 - 9.6, J, 0), [bx] = seenAt(50 + 9.6, J, 0); g.fillStyle = 'rgba(12,14,44,.05)'; for (let i = 0; i < 5; i++) { const d = 0.6 * i, h = 5 - i; g.fillRect(sx(ax + d), sy(ay - h), (bx - ax - 2 * d) * u, h * u); } g.restore();
}
function swims(g, S, R, sx, sy, u, under) {
  const W = S.world, Q = W.ride;
  const [lx, ly, lu] = lying(WATER, sx, sy, u), A = ART().s, e = S.time - Q.at, off = Q.off ? S.time - Q.off : 0, up = risen(S), y = Q.off ? DOCK + 6 * ss(off / 0.8) - 10 * ss((off - 0.6) / 1.5) : R.y, sinkA = Q.off ? 1 - ss((off - 0.9) / 1.3) : 1;
  if (sinkA <= 0) return; const seen = Math.max(ss(e / 0.5), W.due != null ? 0.95 : 0) * sinkA, t = S.time + R.stop, v = Math.max(20, S.speed), sl = Q.off ? 0 : clamp(W.vx / v, -1.1, 1.1);
  const cx = dy => (Q.off ? Q.x + (dy < 0 ? (pathX(R, DOCK + dy) - pathX(R, DOCK)) * (1 - ss(off / 1.2)) : 0) : dy >= 0 ? R.x + sl * (dy - dy * dy * 0.009) : pathX(R, R.y + dy)) + 0.9 * Math.sin(t * 2.6 + dy * 0.05) * clamp(-dy / 40, 0, 1);
  smooth(g);
  const arcs = !!(Q.arcs && Q.arcs.length && !Q.off), hi = dy => (arcs ? arcAt(Q, y + dy) : 0);
  const slices = (s, al, lift, which = 0) => {
    if (al <= 0.01 || !s) return; g.save(); g.globalAlpha = al; const n = arcs ? 52 : 34, h = s.h / n, ih = s.im.height / n;
    for (let i = 0; i < n; i++) { const ly = s.y + i * h, dy = ly - HY, z0 = hi(dy), z1 = hi(dy + h); if (which && (Math.max(z0, z1) > 1.2) !== (which > 0)) continue; const [X0, Y0, k0] = seaAt(cx(dy), y + dy, lift + z0), [X1, Y1, k1] = seaAt(cx(dy + h), y + dy + h, lift + z1), tall = Math.max(0.12, (Y1 - Y0) / h); g.save(); g.transform((k0 + k1) / 2, 0, (X1 - X0) / h, tall, sx(X0), sy(Y0)); g.drawImage(s.im, 0, i * ih, s.im.width, Math.min(ih + 1, s.im.height - i * ih), s.x * u, 0, s.w * u, h * u + 0.8 / tall); g.restore(); }
    g.restore();
  };
  if (arcs && !under) shade(g, dy => cx(dy), dy => y + dy, hi, lx, ly, lu);
  const on = (px, py, z, f) => { const [X, Y, k] = seaAt(px, py, z); at(g, sx(X), sy(Y), () => { g.scale(k, k); f(); }); };
  const beat = Math.sin(t * 2.6), arm = 13, root = 6.2, D = R.drip || (R.drip = [0, 0]), part = (i, dy) => { if (under) D[i] += (ss((hi(dy) - 0.4) / 2.6) - D[i]) * Math.min(1, 7 * (R.dt || 0)); return under ? 1 - ss(2 * D[i] - 1) : ss(2 * D[i]); }, aq = part(0, arm - HY), fq = part(1, -34 - HY);
  if (aq > 0.01) for (const sd of [1, -1]) on(cx(arm - HY), y + arm - HY + 2, hi(arm - HY), () => { g.globalAlpha = seen * 0.95 * aq; g.rotate(sl * -0.7); g.translate(sd * root * u, 0); g.scale(sd, 1); g.rotate(0.12 + 0.12 * Math.sin(t * 1.5 + 0.6) + 0.22 * sd * sl - 0.35 * ss(hi(arm - HY) / 9)); spr(g, !under && A.finA || A.finU, u, 1.02); });
  if (fq > 0.01) on(cx(-34 - HY), y - 34 - HY, hi(-34 - HY), () => { g.globalAlpha = seen * fq; g.rotate(clamp((cx(-34 - HY) - cx(-26 - HY)) * 0.12, -0.6, 0.6)); g.scale(1, 0.72 + 0.28 * beat); spr(g, !under && A.flA || A.flU, u, 1.02); });
  R.body = Q.off ? null : { y, cx, hi, nose: 27, tail: -40, wide: 8, soft: 30 };
  if (under) { slices(A.whU, seen, 0, arcs ? -1 : 0); return; }
  if (arcs) slices(A.whA || A.whD, seen, 0, 1);
  if (up > 0) {
    slices(A.whD, up, up * 0.8, arcs ? -1 : 0);
    keep(() => {
      g.save(); g.strokeStyle = '#f2fdff'; g.lineCap = 'round';
      g.fillStyle = '#f2fdff'; for (const sd of [-1, 1]) for (let i = 0; i < 46; i++) { const h = hash(i * 3.1 + sd), h2 = hash(i * 7.7 + sd), q = ((i / 46 - t * 0.35 * (0.6 + 0.4 * h)) % 1 + 1) % 1, dy = 28 - 47 * q, w = 7.2 * Math.sin(Math.PI * clamp(0.12 + 0.8 * (1 - q), 0, 1)) ** 0.6, x = cx(dy) + sd * (w + 1.7 * h2 * (0.4 + q)); if (hi(dy) > 1.2) continue; g.globalAlpha = up * sinkA * (0.35 + 0.6 * h) * Math.min(1, (1 - q) * 4); g.beginPath(); g.ellipse(lx(x), ly(y + dy), (0.4 + 0.8 * h2) * lu, (0.5 + 1.1 * h) * lu, sd * -0.2, 0, 6.283); g.fill(); }
      g.lineCap = 'butt'; g.lineWidth = 0.7 * u;
      for (const sd of [-1, 1]) for (let i = 0; i < 42; i++) { const at_ = k => { const dy = 22 - k * 98 / 42; return [cx(dy) + sd * (5 + k * 24.5 / 42), dy]; }, [xa, da] = at_(i), [xb, db] = at_(i + 1), a = 0.32 * up * sinkA * (1 - ss((hi(da) - 0.2) / 2.5)) * ss(i / 6); if (a <= 0.01) continue; g.globalAlpha = a; g.beginPath(); g.moveTo(lx(xa), ly(y + da)); g.lineTo(lx(xb), ly(y + db)); g.stroke(); }
      g.lineCap = 'round';
      if (arcs) for (const [y0, len, H] of Q.arcs) for (const [ey, k0] of [[y0, 0.7], [downAt(y0, len), 1.15 * Math.min(1, 0.3 + share(y0, len, H))]]) { const dy = ey - y, k = k0 * ss((30 - dy) / 6) * ss((dy + 46) / 14); if (k <= 0.02) continue; for (let i = 0; i < 110; i++) { const h = hash(i * 3.7 + R.n * 0.31), h2 = hash(i * 9.1 + R.n * 0.17), a = i * 2.4, rr = (3 + 11 * h) * k; const px = lx(cx(dy) + rr * Math.cos(a)), py = ly(ey + rr * 0.55 * Math.sin(a) - 7 * h2 * k * (1 - h)), M = mist(); if (M && i % 3) { const r = (1.6 + 3 * h2) * u; g.globalAlpha = 0.6 * (1 - h * 0.6) * Math.min(1, k * 1.5); g.drawImage(M, px - r, py - r * 0.8, r * 2, r * 1.6); } else { g.globalAlpha = 0.9 * (1 - h * 0.6) * Math.min(1, k * 1.5); g.beginPath(); g.ellipse(px, py, (0.25 + 0.7 * h2) * u, (0.22 + 0.5 * h2) * u, 0, 0, 6.283); g.fill(); } } }
      g.restore();
    }, null, []);
  }
}
function shade(g, cx, cy, hi, sx, sy, u) {
  const spot = (dy, w) => { const z = hi(dy); return [sx(cx(dy) + 1.15 * z + w), sy(cy(dy) + 0.8 * z)]; }, L = [], P = [], n = 30;
  for (let i = 0; i <= n; i++) { const q = i / n, dy = -42 + 73.5 * q, w = 6.6 * Math.min(1, 1.9 * q) ** 0.8 * Math.sqrt(Math.max(0, 1 - Math.max(0, (q - 0.8) / 0.2) ** 2)) * ss(hi(dy) / 5); L.push(spot(dy, -w)); P.unshift(spot(dy, w)); }
  keep(() => {
    g.save(); g.fillStyle = 'rgba(3,22,40,.34)'; g.beginPath(); for (const q of [...L, ...P]) g.lineTo(...q); g.closePath();
    const arm = 13 - HY, k = ss(hi(arm) / 5); if (k > 0.05) for (const sd of [1, -1]) { const [x, y] = spot(arm, sd * 13); g.moveTo(x + 9 * k * u, y); g.ellipse(x, y, 9 * k * u, 1.9 * k * u, 0, 0, 6.283); }
    g.fill(); g.restore();
  }, null, []);
}
let GHOSTLY = null; const LIGHT = new Map();
resting(() => { LIGHT.clear(); GHOSTLY = null; });
const pale = s => { let c = LIGHT.get(s); if (!c) { const im = Object.assign(document.createElement('canvas'), { width: s.im.width, height: s.im.height }), x = im.getContext('2d'); x.drawImage(s.im, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(206,244,255,.72)'; x.fillRect(0, 0, im.width, im.height); LIGHT.set(s, c = { ...s, im }); } return c; };
function spirit(g, S, p, sx, sy, u) {
  const G = p && p.of, w = G && G.w; if (!w || !w.whale || p.show <= 0.01 || p.y < w.y || typeof document === 'undefined') return; const A = ART().s; if (!A.whU || !A.finU || !A.flU) return;
  const Q = S.world.ride, mine = (Q ? Q.whale : rising(S) > 0) ? ss((Math.hypot((p.x - S.x) / 26, (p.y - S.y) / 78) - 0.92) / 0.25) : 1;
  const k = 0.42 * mine * p.show * ss((p.y - w.y) / 30) * (1 - ss((p.y - DOCK) / 26)), y = Math.min(p.y, DOCK); if (k <= 0.01) return;
  let i = G.y.length - 1; while (i > 0 && G.y[i] > y) i--; let j = i;
  const way = dy => { const q = y + dy; while (j > 0 && G.y[j] > q) j--; while (j < G.y.length - 2 && G.y[j + 1] <= q) j++; const d = G.y[j + 1] - G.y[j]; return d > 0 ? lerp(G.x[j], G.x[j + 1], clamp((q - G.y[j]) / d, 0, 1)) : G.x[j]; }, cx = dy => way(clamp(dy, -60, 12)) - p.x;
  const z = 1.6 * u, X = 34, Y0 = 62, H = 104, C = GHOSTLY || (GHOSTLY = document.createElement('canvas')), cw = Math.ceil(2 * X * z), ch = Math.ceil(H * z); if (C.width !== cw || C.height !== ch) { C.width = cw; C.height = ch; } const c = C.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cw, ch); c.translate(X * z, Y0 * z); smooth(c);
  const hi = dy => arcAt(w, y + dy) * (y < DOCK ? 1 : 0), t = S.time, arm = 13 - HY;
  for (const sd of [1, -1]) at(c, cx(arm) * z, (arm + 2 - hi(arm)) * z, () => { c.scale(sd, 1); c.translate(6.2 * z, 0); c.rotate(0.14 + 0.12 * Math.sin(t * 1.5 + 2)); spr(c, pale(A.finU), z, 1.02); });
  at(c, cx(-34 - HY) * z, (-34 - HY - hi(-34 - HY)) * z, () => { c.scale(1, 0.72 + 0.28 * Math.sin(t * 2.6 + 1)); spr(c, pale(A.flU), z, 1.02); });
  const s = pale(A.whU), n = 26, h = s.h / n, ih = s.im.height / n;
  for (let a = 0; a < n; a++) { const ly = s.y + a * h, dy = ly - HY, z0 = hi(dy), z1 = hi(dy + h), x0 = cx(dy), x1 = cx(dy + h), tall = Math.max(0.12, 1 - (z1 - z0) / h); c.save(); c.transform(1, 0, (x1 - x0) / h, tall, x0 * z, (dy - z0) * z); c.drawImage(s.im, 0, a * ih, s.im.width, Math.min(ih + 1, s.im.height - a * ih), s.x * z, 0, s.w * z, h * z + 0.8 / tall); c.restore(); }
  g.save(); g.globalAlpha = k; smooth(g); g.drawImage(C, sx(p.x) - X * u, sy(y) - Y0 * u, 2 * X * u, H * u); g.restore();
}
function swimmer(g, A, u, k, t) {
  const al = g.globalAlpha; pose(g, A, 'lsW', t * 21, u, k); g.save(); g.fillStyle = '#f2fdff';
  for (let i = 0; i < 16; i++) { const h = hash(i * 3.7), sd = i % 2 ? 1 : -1, q = (h + t * 0.9) % 1; g.globalAlpha = al * 0.75 * (1 - q); g.beginPath(); g.ellipse(sd * (1.5 + 2.2 * q + 0.5 * h) * k * u, (4 - 11 * q) * k * u, (0.25 + 0.4 * h) * u, (0.3 + 0.5 * h) * u, 0, 0, 6.283); g.fill(); }
  g.restore();
}
function pan(g, S, R, sx, sy, u) {
  const W = S.world, Q = W.ride; if (!Q || Q.whale) return;
  const A = ART().s, off = Q.off ? S.time - Q.off : 0, y = Q.off ? DOCK + 14 * ss(off / 0.7) : R.y, x = Q.off ? lerp(Q.x, 50, ss(off / 0.7)) : R.x, t = S.time + R.stop, a = ss((S.time - Q.at) / 0.4), sl = Q.off ? 0 : clamp(W.vx / 90, -0.7, 0.7); smooth(g);
  if (!Q.off || off < 1.2) for (const sd of [-1, 1]) { const px = x + sd * 5.2 - sl * 9, py = y - 13.5 + 0.9 * Math.sin(t * 9 + sd); at(g, sx(px), sy(py), () => { g.globalAlpha = a; g.rotate(-sl * 0.8 + 0.09 * Math.sin(t * 9 + sd * 2) - sd * 0.1); swimmer(g, A, u, 1.12, t + sd); }); }
  at(g, sx(x), sy(y + 0.4 * Math.sin(t * 2.2)), () => { g.globalAlpha = a; g.rotate(sl * 0.12); spr(g, A.fs2, u, 1.12); });
  keep(() => { g.save(); g.strokeStyle = '#f2fdff'; g.lineCap = 'round'; for (const sd of [-1, 1]) { g.beginPath(); for (let i = 0; i <= 12; i++) { const dy = 6 - i * 5.5, px = (dy > 0 || Q.off ? x : pathX(R, y + dy)) + sd * (7 + i * 1.5); if (i) g.lineTo(sx(px), sy(y + dy)); else g.moveTo(sx(px), sy(y + dy)); } g.globalAlpha = 0.4 * a * (Q.off ? 1 - ss(off) : 1); g.lineWidth = 0.7 * u; g.stroke(); } g.restore(); }, null, []);
}
function wake(g, S, R, sx, sy, u) {
  const W = S.world, P = R.path; if (W.st !== 'sea' && W.st !== 'sunk') return;
  keep(() => {
    g.save(); g.lineCap = 'round'; g.strokeStyle = '#f4feff';
    g.fillStyle = '#f4feff'; for (let i = P.length - 1; i > 0 && R.t - P[i][2] < 1.15; i--) { const [x, y, t0] = P[i]; if (P[i - 1][1] < LAYOUT.shore + 4 || floeAt(x, y) >= 0) continue; const e = (R.t - t0) / 1.15, id = Math.round(t0 * 240);
      for (const sd of [-1, 0, 1]) { const h = hash(id * 0.37 + sd), h2 = hash(id * 0.91 + sd * 3), w = (0.9 + 5.4 * e) * (0.82 + 0.3 * h); g.globalAlpha = (sd ? 0.75 : 0.3) * (1 - e) * (0.4 + 0.6 * h2); g.beginPath(); g.ellipse(sx(x + sd * w + (sd ? 0 : (h - 0.5) * 3 * e)), sy(y + (h2 - 0.5) * 1.6), (0.35 + 0.75 * h * (1 - 0.4 * e)) * u, (0.3 + 0.4 * h2) * u, sd * 0.5, 0, 6.283); g.fill(); } }
    if (W.st === 'sea' && W.wet && !(S.air > 0)) {
      const k = clamp((W.v - RULE.sink) / 40, 0, 1), dig = W.dig || 0; g.fillStyle = '#fff';
      for (let i = 0; i < 26; i++) { const h = hash(i * 3.3 + R.n * 0.37), h2 = hash(i * 7.9 + R.n * 0.53), sd = i % 2 ? 1 : -1, q = h2, px = R.x + sd * (1.2 + (4 + 5 * k + 4 * dig) * q) * (0.5 + h), py = R.y + 1.5 - (2 + 5 * k + 4 * dig) * Math.sin(Math.PI * q) * (0.4 + h) - 3 * q; g.globalAlpha = 0.85 * (1 - q * 0.6); g.beginPath(); g.arc(sx(px), sy(py), (0.42 - 0.22 * q) * u, 0, 6.283); g.fill(); }
      if (k < 0.3) { g.globalAlpha = 0.7 * (1 - k / 0.3); g.strokeStyle = '#d8f4f4'; g.lineWidth = 0.5 * u; g.beginPath(); g.ellipse(sx(R.x), sy(R.y), (4 + Math.sin(R.t * 14)) * u, 2.4 * u, 0, 0, 6.283); g.stroke(); }
    }
    g.restore();
  }, null, []);
}
export const lit = (dry, asked = false) => (SEA.light === 'dry' ? !dry || asked : !!SEA.light);
function lightWay(g, S, R, L_, W_, asked) {
  const W = S.world; if (!lit(R.dry, asked) || W.due != null || S.ended || !S.started || !(W.st === 'sea' || (W.st === 'snow' && W.leapt))) { R.lit = 0; return; }
  const A = ahead(S), L = A.L, t = R.now, k = R.lit = (R.lit || 0) + ((A.hit ? 1 : 0) - (R.lit || 0)) * Math.min(1, R.dt * 9), gap = LAYOUT.floes.indexOf(nextFloe(A.y - 24));
  if (A.hit && k > 0.6 && gap >= 0 && R.rang !== gap) { R.rang = gap; snd(() => singing() || play('medal', { gain: 0.2, rate: 2 ** (NOTES[gap] / 12), lp: 4200 })); }
  keep(() => {
    g.save(); const y0 = L[0][1] + 5, y1 = L[L.length - 1][1], col = [mix([226, 244, 250], [255, 214, 116], k), mix([255, 255, 255], [255, 240, 196], k), mix([120, 160, 200], [232, 128, 24], k)]; let i = 0;
    for (let c = Math.ceil(y0 / 1.7), n; (n = c * 1.7) < y1; c++) {
      while (i < L.length - 2 && L[i + 1][1] < n) i++; const a = L[i], b = L[i + 1], f = clamp((n - a[1]) / Math.max(0.01, b[1] - a[1]), 0, 1), x = lerp(a[0], b[0], f), snow = b[2], [sx, sy, u] = n < LAYOUT.lip ? L_ : W_, q = (n - y0) / Math.max(20, y1 - y0), out = Math.min(1, (n - y0 + 1) / 7) * (A.hit ? 1 : 1 - q * 0.75), wide = 1 + 2.1 * q;
      for (let j = 0; j < 3; j++) { const h = hash(c * 3.1 + j * 7.7), h2 = hash(c * 1.7 + j * 2.3), tw = 0.5 + 0.5 * Math.sin(t * (3 + 3 * h) + h2 * 6.283); g.globalAlpha = out * (snow ? 0.6 + 0.3 * tw : 0.42 + 0.58 * tw) * (j ? 0.75 : 1); g.fillStyle = snow ? col[2] : col[j === 1 ? 1 : 0]; g.beginPath(); g.ellipse(sx(x + (h - 0.5) * 2 * wide), sy(n + h2), (0.35 + (0.5 + 0.9 * h2) * wide * (snow ? 0.5 : 0.62)) * u, (snow ? 0.26 : 0.16 + 0.13 * tw) * u, 0, 0, 6.283); g.fill(); }
    }
    if (A.hit && gap >= 0 && A.y < LAYOUT.rise - 60) { const [sx, sy, u] = W_, G = g.createRadialGradient(0, 0, 0, 0, 0, 1), p = 1 + 0.12 * Math.sin(t * 5); G.addColorStop(0, 'rgba(255,196,84,.85)'); G.addColorStop(0.45, 'rgba(255,190,90,.38)'); G.addColorStop(1, 'rgba(255,190,90,0)'); g.globalAlpha = k; g.translate(sx(A.x), sy(A.y + 4)); g.scale(9.5 * p * u, 6 * p * u); g.fillStyle = G; g.fillRect(-1, -1, 2, 2); }
    g.restore();
  }, null, []);
}
const ASIDE = 22;
export function ground(g, S, o, top, bottom, sx, sy, u) {
  const R = runOf(S, o, true), A = ART(), M = A.M; R.x = o.x; R.y = o.y; HUSH = !o.live; see(S, R);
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
  water(g, S, R, ...W, top, bottom); silver(g, S, R, ...lying(WATER - 4, sx, sy, u), top, bottom); moreSea(g, S, R, A, ...W, top, bottom); breathNet(g, S, R, ...W); wake(g, S, R, ...W);
  friendsSea(g, S, R, A.s, ...W, top, bottom, false); R.body = S.world.ride && !S.world.ride.whale && !S.world.ride.off ? { y: R.y, cx: dy => (dy < 0 ? pathX(R, R.y + dy) : R.x), hi: () => arc(S), nose: 14, tail: -18, wide: 9.5, soft: 16 } : null; whale(g, S, R, sx, sy, u, true); moreIce(g, S, R, A, sx, sy, u, top, bottom);
  floes(g, S, R, sx, sy, u, top, bottom); lightWay(g, S, R, L, W, !!o.line); if (o.live) oldSinks(g, R, ...W, top, bottom); friendsSea(g, S, R, A.s, ...W, top, bottom, true); spirit(g, S, o.ghost, ...W); whale(g, S, R, sx, sy, u, false); pan(g, S, R, ...W);
}
function streams(g, S, R, sx, sy, u, top, bottom) {
  if (bottom < 380 || top > 1040) return; const t = R.now;
  keep(() => { g.save(); g.lineCap = 'round'; g.strokeStyle = 'rgba(244,254,255,.75)'; g.lineWidth = 0.26 * u; g.beginPath();
    for (const L of LAYOUT.rills) for (let i = 0; i < 90; i++) { const h = hash(i * 3.7), q = ((h + t * (0.022 + 0.012 * hash(i * 2.3))) % 1) * (L.length - 1.01), k = Math.floor(q), f = q - k, y = lerp(L[k][1], L[k + 1][1], f); if (y < top || y > bottom) continue; const x = lerp(L[k][0], L[k + 1][0], f) + (hash(i * 5.1) - 0.5) * 1.8, dx = (L[k + 1][0] - L[k][0]) / 12; g.moveTo(sx(x), sy(y)); g.lineTo(sx(x + dx * 1.6), sy(y + 1.6)); }
    g.stroke(); g.restore(); }, null, []);
}
function oldLine(g, R, sx, sy, u, top, bottom) {
  const L = R.old && R.old.line; if (!L || L.length < 8) return;
  keep(() => { g.save(); g.lineCap = 'round'; g.lineWidth = 0.42 * u; g.beginPath(); g.strokeStyle = 'rgba(255,196,120,.42)';
    for (let i = Math.max(1, Math.floor(top / 16) - 1); i < L.length && i * 16 < bottom + 16; i++) { const a = L[i - 1], b = L[i]; if (a == null || b == null || (i * 16 > 1000 && i * 16 < 2412)) continue; const y0 = (i - 1) * 16 + 8, mx = (a + b) / 2; g.moveTo(sx(a + (b - a) * 0.15), sy(y0 + 2.4)); g.lineTo(sx(mx + (b - a) * 0.1), sy(y0 + 9.6)); }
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
  for (let j = 0; j < n; j++) { const [x, y] = i === 9 ? CLIFF[j] : perch(i, j), h = hash(i * 13 + j * 5.7), h2 = hash(i * 3 + j * 11.3), wait = i === 9 ? 0.08 * j : clamp((y - CROWDS[i][1] + 7) * 0.012, 0, 0.17) + 0.05 * h2; R.birds.push({ x, y, at: when + wait, ox: (h - 0.5) * 74, oy: 14 + 62 * h2, k: 0.95 + 0.25 * h, ph: h2 * 6.28, off: 4.2 + 3.4 * h, sd: h < 0.5 ? -1 : 1, id: i * 7 + j, f: i !== 9 && j < 3 ? [i, j] : null }); }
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
const hides = (s, x, y, z, k, px, py) => { if (!s) return false; const [d, v] = seenOn(x, y - z, px, py - 3, q => z + TALL(q)), h = -s.y * k; return v < -2 && v > -h * 0.97 && Math.abs(d - (s.x + s.w / 2) * k) < s.w * k * 0.5 + 1.5; };
export function things(S, o, u, sx, sy, top, bottom, w, h) {
  const R = runOf(S, o), A = ART().s, out = [], T = LAYOUT.trees, live = !o.calm, t = R.now, up = isUp(), L = lying(0, sx, sy, u), V = R.veil || (R.veil = new Map());
  for (let i = 0; i < T.length; i++) {
    const [x, y, v, k] = T[i]; if (y < top - 3 || y > bottom + 38) continue;
    if (up) {
      const z = ON[i] || 0, s = A['t' + v], near = y > o.y + 3 && y < o.y + 62 && !(S.air > 0) && [0, 0.1, 0.2].some(q => hides(s, x, y + z, z, k, o.x + S.vx * q, o.y + S.speed * q)), a = clamp((V.get(i) || 0) + (near ? 7 : -5) * R.dt, 0, 1); if (a) V.set(i, a); else V.delete(i);
      out.push({ y, real: h => through(h, sx(o.x), sy(o.y - 3), 9 * u, 0.82 * ss(a), g => { if (live) { g.translate(sx(x), sy(y)); g.transform(1, 0, 0.012 * Math.sin(t * 1.2 + x * 0.3 + y * 0.05), 1, 0, 0); g.translate(-sx(x), -sy(y)); } standUp(g, sized(s, k), x, y + z, u, sx, sy, z, TALL, 7); }) }); continue;
    }
    out.push({ y, real: g => { g.translate(sx(x), sy(y)); if (live) lean(g, sx(x), sy(y), w, h); if (live) g.transform(1, 0, 0.012 * Math.sin(t * 1.2 + x * 0.3 + y * 0.05), 1, 0, 0); smooth(g); spr(g, A['t' + v], u, k); } });
  }
  for (let i = 0; i < CROWDS.length; i++) if (R['up' + i] == null) for (let j = 0; j < CROWDS[i][2]; j++) { const [x, y] = perch(i, j); if (y > top - 4 && y < bottom + 6) out.push({ y, real: g => { g.translate(L[0](x), L[1](y)); puffin(g, A, i * 7 + j, t, L[2], 1.1, ss((R.y - y + 46) / 26)); } }); }
  if (R.up9 == null) for (const [j, [x, y]] of CLIFF.entries()) if (y > top - 4 && y < bottom + 6) out.push({ y, real: g => { const [X, Y, U] = lying(WATER + 6.5, sx, sy, u); g.translate(X(x), Y(y - 4)); puffin(g, A, 70 + j, t, U, 1, ss((R.y - 980) / 24)); } });
  const M = R.lk || (R.lk = {}), fr = S.world.fr;
  for (const [i, [x, y, , how]] of ICE.entries()) if (how && y > top - 6 && y < bottom + 14) {
    const id = 'l' + LIE.indexOf(i), went = fr[id] != null ? S.time - fr[id] : -1; if (went > 0.34) continue;
    out.push({ y: y + 0.5, real: g => { const [X, Y, U] = lying(WATER + BERG, sx, sy, u); g.translate(X(x + ((R.aside || {})[i] || 0)), Y(y - 0.6 + 0.5 * Math.sin(t * 1.2 + x))); const d = R.y - y, said = onIce(g, A, M[i] || (M[i] = {}), i, t, R.dt || 0.016, U, 0.95, { near: d > -75 && d < 18, loud: true, lean: went > 0 ? went / 0.34 : 0, right: x > 50 });
      if (said && live && d < 0) snd(() => play('bark', { gain: 0.5, rate: 0.95 + 0.2 * hash(y), pan: (x - 50) / 60 })); } });
  }
  lions(S, R, out, ...lying(WATER, sx, sy, u)); friendsStand(S, R, A, out, sx, sy, u, top, bottom);
  return out;
}
function lions(S, R, out, sx, sy, u) {
  const W = S.world, A = ART().s, t = S.time + R.stop;
  if (W.st === 'sunk' && S.time - W.sink.at > UNDER - 0.25) out.push({ y: R.y - 0.6, real: g => { const e = ss((S.time - W.sink.at - UNDER + 0.25) / 0.3); g.translate(sx(R.x), sy(R.y + 5 - 9 * (1 - e))); g.globalAlpha = 0.95 * e; g.rotate(0.1 * Math.sin(t * 8)); smooth(g); swimmer(g, A, u, 1.15, t); } });
  if (W.ride && !W.ride.whale && W.ride.off && SEA.silly) for (const [j, x] of [34, 66, 28].entries()) out.push({ y: 2404 + j, real: g => {
    const e = ss((S.time + R.stop - W.ride.off - 0.8 - 0.25 * j) / 0.4); if (e <= 0) return; g.translate(sx(x), sy(2424 + j * 9)); smooth(g); g.globalAlpha = e; spr(g, A.fs0, u, 1); g.translate(0, -0.8 * u - (1 - e) * -5 * u); if (onIce(g, A, R['cl' + j] || (R['cl' + j] = {}), j, t, R.dt || 0.016, u, 1, { near: true, right: x > 50 })) snd(() => play('bark', { gain: 0.4, rate: 0.95 + 0.2 * hash(R.n) }));
  } });
}

export function air(g, S, o, u, sx, sy, top, bottom, low = false) {
  const R = runOf(S, o), L = lying(0, sx, sy, u), W = lying(WATER, sx, sy, u); if (low) return plume(g, S, R, ...L);
  smooth(g); moreAir(g, S, R, sx, sy, u, top, bottom); kelp(g, S, R, ...W); drops(g, R, L, W); blows(g, S, R, sx, sy, u); last(g, S, R, ...W); crash(g, R, ...W); gulls(g, S, R, ...W, top - 10, bottom + 10); puffinsFly(g, S, R, sx, sy, u, top, bottom);
}
function plume(g, S, R, sx, sy, u) {
  const W = S.world, P = R.path; if (W.st !== 'snow' || !S.started) return;
  keep(() => {
    g.save();
    for (let i = P.length - 1; i > 0 && R.t - P[i][2] < 0.85; i -= 1) {
      const [x, y, t0, run] = P[i], e = (R.t - t0) / 0.85, k = clamp((run - 0.25) / 0.75, 0, 1); if (k <= 0) continue;
      for (const sd of [-1, 1]) { const h = hash(i * 1.7 + Math.round(t0 * 60) * 0.31 + sd), px = x + sd * (1 + 6.5 * e * (0.4 + h) * (0.5 + k)), py = y - 1.5 - (1.5 + 6 * k) * Math.sin(Math.min(1, e * 1.1) * 2.6) * h; g.globalAlpha = 0.62 * k * (1 - e); g.fillStyle = h > 0.55 ? '#ffd793' : '#fff6e6'; g.beginPath(); g.arc(sx(px), sy(py), (0.3 + 1.25 * e * k + 0.25 * h) * u, 0, 6.283); g.fill(); }
    }
    g.restore();
  }, null, []);
}
function drops(g, R, L, W) {
  if (!R.spray.length) return;
  keep(() => { g.save(); g.fillStyle = '#fbffff'; for (const [x, y, vx, tall, t0, life, r] of R.spray) { const e = (R.t - t0) / life; if (e < 0 || e >= 1) continue; const [sx, sy, u] = y < LAYOUT.lip || y > 2412 ? L : W; g.globalAlpha = 0.95 * (1 - e * e); g.beginPath(); g.arc(sx(x + vx * e * 0.5), sy(y - tall * 4 * e * (1 - e)), r * (1 - 0.5 * e) * u, 0, 6.283); g.fill(); } g.restore(); }, null, []);
  if (R.t - R.spray[0][4] > 3) R.spray.shift();
}
function crash(g, R, sx, sy, u) {
  if (!R.crash) return; const [t0, x, y, k] = R.crash, e = (R.t - t0) / 2.2, C = mist(); if (e >= 1 || !C) return;
  for (let i = 0; i < 90; i++) { const h = (i * 0.618034) % 1, h2 = (i * 0.754878 + 0.3) % 1, h3 = hash(i * 5.1), q = clamp(e * 1.3 - 0.3 * h3, 0, 1); if (q <= 0) continue; const up = 38 * k * h2 * (1 - 0.7 * Math.abs(2 * h - 1)) * Math.sin(Math.PI * Math.min(1, 0.1 + q * 0.95)), r = (2.4 + 6 * q) * (0.5 + 0.8 * h3) * k; g.globalAlpha = 0.7 * (1 - q) ** 1.1; g.drawImage(C, sx(x + (h - 0.5) * 58 * k * (0.5 + 0.7 * q)) - r * u, sy(y - up) - r * u, 2 * r * u, 2 * r * u); }
  g.globalAlpha = 1;
}
let MIST = null;
const mist = () => { if (!MIST && typeof document !== 'undefined') { MIST = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }); const c = MIST.getContext('2d'), G = c.createRadialGradient(32, 32, 0, 32, 32, 32); G.addColorStop(0, 'rgba(255,240,220,.85)'); G.addColorStop(0.5, 'rgba(255,226,206,.35)'); G.addColorStop(1, 'rgba(255,220,210,0)'); c.fillStyle = G; c.fillRect(0, 0, 64, 64); } return MIST; };
function blows(g, S, R, sx, sy, u) {
  const W = S.world, Q = W.ride, C = mist(); if (!C) return;
  for (const B of R.blows) {
    const z = B[5] || 1; if (z === 1 && !(Q && Q.whale)) continue;
    if (B[2] == null) { B[2] = R.x + clamp(W.vx / 90, -1, 1) * 11; B[3] = (Q.off ? DOCK : R.y) + 11.5; B[4] = Q.off ? 0 : S.speed * 0.72; } const e = (R.t - B[0]) / 1.9; if (e >= 1) continue;
    for (let i = 0; i < 30; i++) { const h = hash(i * 3.1), h2 = hash(i * 7.7), q = clamp(e * 1.35 - 0.35 * h2, 0, 1); if (q <= 0 || q >= 1) continue; const s = i % 2 ? 1 : -1, up = 25 * z * (1 - (1 - q) ** 2.6) * (0.45 + 0.55 * h), r = (1.6 + 7.5 * q) * z * (0.7 + 0.5 * h); g.globalAlpha = 0.62 * (1 - q) ** 1.2; const [X, Y, k] = seaAt(B[2] + z * (s * (0.7 + 6 * q * h) + 3 * q), B[3] + B[4] * e * 1.9 * 0.85, up), m = r * k * u; g.drawImage(C, sx(X) - m, sy(Y) - m, 2 * m, 2 * m); }
    g.globalAlpha = 1;
  }
}
function kelp(g, S, R, sx, sy, u) {
  const W = S.world, K = W.sink; if (!K) return; const e = S.time - K.at;
  if (W.st === 'sunk') keep(() => { g.save(); g.strokeStyle = '#f0ffff'; g.lineWidth = 0.3 * u; for (let i = 0; i < 14; i++) { const h = hash(i * 3.3), q = ((e * 1.4 + h) % 1); g.globalAlpha = 0.8 * (1 - q) * (e < UNDER ? 1 : 0.4); g.beginPath(); g.arc(sx(R.x + (hash(i * 5.7) - 0.5) * 8), sy(R.y + 2 - 7 * q), (0.3 + 0.7 * h) * u, 0, 6.283); g.stroke(); } g.globalAlpha = 0.7; g.lineWidth = 0.5 * u; g.beginPath(); g.ellipse(sx(R.x), sy(R.y + 1.4), (4.6 + 0.6 * Math.sin(R.t * 7)) * u, 1.5 * u, 0, 0, 6.283); g.stroke(); g.restore(); }, null, []);
  const till = K.end ? S.time - K.end : 0; if (!SEA.silly || e < UNDER + 0.05 || till > 1.8) return;
  const d = deep(S), fly = ss((till - 1.1) / 0.7), hx = R.x + fly * 16, hy = R.y - 8.6 + (d > 0 ? d * 13 : 0) - carried(S) - fly * 14;
  at(g, sx(hx), sy(hy), () => { g.rotate(fly * 3); g.globalAlpha = 1 - fly; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { const a = -2.6 + i * 1.02, s = Math.sin(R.t * 9 + i); g.strokeStyle = i % 2 ? '#5d6f1e' : '#83902f'; g.lineWidth = 0.75 * u; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(Math.cos(a) * 1.8 * u, (Math.sin(a) * 1.2 - 0.6) * u, (Math.cos(a) * 3 + 0.3 * s) * u, (Math.sin(a) * 1.4 + 1.5) * u); g.stroke(); } g.fillStyle = '#6b7a26'; g.beginPath(); g.ellipse(0, 0, 1.7 * u, 1 * u, 0, 0, 6.283); g.fill(); });
}
function gulls(g, S, R, sx, sy, u, top, bottom) {
  const A = ART().s, t = R.now, M = R.gulls || (R.gulls = {});
  LAYOUT.shoals.forEach(([x, y], j) => { if (y < top - 60 || y > bottom + 60 || (!S.world.ride && y < LAYOUT.rise - 60)) return; const e = R.hits[j] == null ? 0 : R.t - R.hits[j];
    for (let i = 0; i < 4; i++) { const a = i * 1.571 + t * (0.75 + 0.1 * i) + j, r = 15 + 4 * Math.sin(i * 5 + j) + 46 * e, [px, py] = clear(M[j * 4 + i] || (M[j * 4 + i] = {}), x + r * Math.cos(a), y - 15 - 5 * i + r * 0.5 * Math.sin(a) - 22 * e, S, R, 1, i % 2 ? 1 : -1), f = !e && Math.sin(t * 1.3 + i * 2) > 0.2 ? 3 : t * 22 + i * 5; if (py < top - 12 || py > bottom + 8) continue; at(g, sx(px), sy(py), () => { g.rotate(Math.PI + Math.atan2(0.5 * Math.cos(a), -Math.sin(a)) - Math.PI / 2 + Math.PI); g.globalAlpha = clamp(1.6 - e, 0, 1); pose(g, A, 'gulF', f, u, 1.05); }); } });
}
export function flock(S, R, b, e) {
  const [i, j] = b.f, up = ss(e / 1.3), side = ss((e - 1.5 - 0.2 * j) / 1.5), h = hash(b.id * 3.1), [px, py] = railOf(i, j); if (R.y > 2368 + j * 5 + i * 3 && !b.down) b.down = R.t;
  const w = 1.4 * Math.sin(e * 1.9 + b.ph), k = i * 3 + j, sd = k % 2 ? 1 : -1, n = k >> 1, lane = lerp(R.x + sd * 15, sd > 0 ? 101 : -1, (n + 0.3 + 0.5 * h) / 8.5), fx = lerp(lerp(50, R.x, 0.5) + b.ox, lane, side) + 1.6 * w, fy = R.y + lerp(b.oy, -24 + 60 * ((n * 0.618 + 0.3 * (k % 2)) % 1), side) + w, d = b.down ? ss((R.t - b.down) / 1.25) : 0;
  if (!b.down) { b.lx = fx; b.ly = fy; } if (d >= 1) return { b, x: px, y: py - 1.6, sat: 0.95 };
  const [x, y] = clear(b, lerp(lerp(b.x, fx, up), px, d), lerp(lerp(b.y, fy, up), py - 1.6, d) - 9 * Math.sin(Math.PI * Math.min(1, e / 1.3)) - 5 * Math.sin(Math.PI * d), S, R, ss(e / 0.25) * (1 - d));
  return { b, e, x, y, up: up * (1 - d), turn: -0.13 * Math.cos(e * 1.9 + b.ph) * (1 - d) };
}
function stray(S, R, b, e) {
  const q = ss(e / 1.3), away = Math.max(0, e - b.off), [x, y] = clear(b, lerp(b.x, lerp(50, R.x, 0.5) + b.ox + 2 * Math.sin(e * 2 + b.ph), q) + b.sd * away * away * 15, lerp(b.y, R.y + b.oy, q) - 9 * Math.sin(Math.PI * Math.min(1, e / 1.3)) + away * 26, S, R, ss(e / 0.25));
  return x < -12 || x > 112 ? null : { b, e, x, y, up: q, turn: -b.sd * Math.min(0.9, away * 0.5) - 0.16 * Math.cos(e * 2 + b.ph) };
}
function puffinsFly(g, S, R, sx, sy, u, top, bottom) {
  const A = ART().s, B = R.birds; if (!B.length) return;
  const L = B.map(b => { const e = R.t - b.at; return e < 0 ? { b, x: b.x, y: b.y, sat: 1.1, wary: 1 } : b.f ? flock(S, R, b, e) : stray(S, R, b, e); }).filter(q => q);
  for (let i = 1; i < L.length; i++) for (let j = 0; j < i; j++) { const p = L[i], q = L[j]; if (p.sat || q.sat) continue; const dx = Math.abs(p.x - q.x), dy = p.y - q.y; if (dx > 7 || Math.abs(dy) > 6) continue; const k = 0.5 * (6 - Math.abs(dy)) * (1 - ss((dx - 4) / 3)) * Math.min(1, p.e, q.e) * (dy < 0 ? -1 : 1); p.y += k; q.y -= k; }
  for (const { b, x, y, e, sat, wary, up, turn } of L) {
    if (y > bottom + 10 || y < top - 10) continue; if (sat) { at(g, sx(x), sy(y), () => puffin(g, A, b.id, R.now, u, sat, wary)); continue; }
    birdShade(g, sx(x + 4 * up), sy(y + 9 * up), u, b.k); at(g, sx(x), sy(y), () => { g.rotate(turn); smooth(g); bird(g, A, e, b.id, u, b.k * (1 + 0.15 * up)); });
  }
  while (B.length && !B[0].f && R.t - B[0].at > 12) B.shift();
  if (SEA.silly === 2 && S.world.puffed !== false && B.length + (R.rider || 0) && S.world.st !== 'snow' && S.world.st !== 'sunk') { R.rider = 1; at(g, sx(R.x), sy(R.y - 9.4 - carried(S)), () => puffin(g, A, 99, R.now, u, 0.9)); }
}
function last(g, S, R, sx, sy, u) {
  const W = S.world; if (!W.ride || !W.ride.whale || !R.stop) return; const A = ART().s, k = LAST(W.n), e = R.stop - SHOW.at; if (e <= 0) return; const { x, y } = SHOW;
  const long = k === 'breach' ? SHOW.long : k === 'slap' ? 1.5 : 3.6, white = ss(e / 0.25) * (1 - ss((e - long) / 0.8)), lie = k === 'breach' ? ss((e / long - 0.35) / 0.6) : 0, cx = x - 12 * lie, wide = 1 + 1.1 * lie;
  const foam = front => { if (white <= 0) return; keep(() => {
    const C = mist(); g.save(); g.fillStyle = '#fff4f0';
    for (let i = 0; i < 120; i++) { const h = (i * 0.618034) % 1, h2 = (i * 0.754878 + 0.2) % 1, a = h * 6.283 + 0.2 * Math.sin(R.t * 2 + i), s = Math.sin(a); if ((s > -0.15) !== !!front) continue; const r = (5 + 8 * Math.sqrt(h2) + 1.1 * Math.sin(R.t * 6 + i * 2.3)) * wide, px = sx(cx + r * Math.cos(a)), py = sy(y + 1 + r * 0.27 * s), m = (1.1 + 2 * hash(i * 3.1)) * u;
      if (C && i % 2) { g.globalAlpha = white * 0.55; g.drawImage(C, px - m * 1.6, py - m, m * 3.2, m * 1.9); } else { g.globalAlpha = white * (0.35 + 0.55 * hash(i * 1.9)); g.beginPath(); g.ellipse(px, py - 1.2 * u * hash(i * 4.7) * Math.abs(Math.sin(R.t * 5 + i)), 0.42 * m * (0.5 + h2), 0.2 * m * (0.5 + h2), 0, 0, 6.283); g.fill(); } }
    g.restore(); }, null, []); }; foam(0);
  if (k === 'breach') {
    const q = e / SHOW.long * 24, i = Math.floor(q), f = q - i; if (q < 3 || q > 26.5) return; const a = A['br' + clamp(i, 3, 24)], b = A['br' + clamp(i + 1, 3, 24)], drop = 26 * ss((q - 22) / 4.5);
    g.save(); g.beginPath(); g.rect(sx(-20), sy(y - 120), 150 * u, 121.5 * u); g.clip();
    at(g, sx(x), sy(y + drop), () => { g.scale(-1, 1); spr(g, a, u, 1.05); if (i < 24) { g.globalAlpha = ss(f * 1.6 - 0.3); spr(g, b, u, 1.05); } }); g.restore();
  } else {
    const up = k === 'slap' ? ss(e / 0.7) * (e > 1.12 ? 1 - ss((e - 1.12) / 0.24) : 1) : ss(e / 0.9) * (1 - ss((e - 2.6) / 1.1)); if (up <= 0) return;
    g.save(); g.beginPath(); g.rect(sx(-20), sy(y - 90), 150 * u, 91 * u); g.clip(); at(g, sx(x), sy(y + 36 * (1 - up)), () => { if (k === 'wave') g.rotate(0.16 * Math.sin(e * 3.4)); else if (e > 1) g.scale(1, 1 - 0.55 * ss((e - 1) / 0.3)); g.globalAlpha = 1; spr(g, A.tail, u, 1.35); }); g.restore();
  }
  foam(1);
}
