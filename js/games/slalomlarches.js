import { keep } from './slalompalette.js';
import { snowGlints } from './slalomglints.js';
import { store } from '../core/store.js';
import { play, loopAt } from '../core/sfx.js';
import { LOOK, lean } from './slalomdepth.js';
import { allAt, seenAt, standUp } from './slalomrise.js';
import { gustAt, creekY } from './slalomhill.js';
import { LAY as LAYOUT, PICS, GATES } from './slalomlarchlay.js';
import { stagGround, stagThing } from './slalomstag.js';
import { flap, paintBird } from './slalomeagle.js';
import { pace, realBird } from './slalomeagle3.js';
import { wayBy } from './slalomway.js';
import { openPictures } from './slalompictures.js';
import { askTap, tapSettled } from './slalomtap.js';
import { singing } from './slalomsong.js';
const chime = (name, o) => (singing() ? undefined : play(name, o));

export { LAYOUT, PICS, GATES };
const art = () => openPictures(PICS);

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const r1 = v => Math.round(v * 10) / 10;

export const RISE = { cols: 4, lo: -20, hi: 12, eye: 230, down: 75 };
const TALL = v => Math.max(0, -0.9 * v);
export const rise = () => ({ nought: 0, down: RISE.down });
export function below(g, S, o, y, sx, sy, draw) { g.save(); allAt(g, 0, sx, sy); draw(); g.restore(); }
export const LARCH = { zone: 1, soft: 47, stag: [138, 98] };
export const STREAM = { wide: 4.6, up: 4.3, down: 0.8, cap: 19, top: 0.18, push: 26, gold: 0.25, hop: 0.4, settle: 2.4 };
const GUSTS = { k: 1.47, past: 12, pk: 0.86 };
const NEAR3 = 7, YOUNG = 0.95, BENT = [1.5, 0.72, 16], CLOSE = 0.62, FULL3 = 24, ZONE = 4.6, SHORT = 0.74, FORD = 14, SKEW = 0.3;
export const QUICK = 0.1, WARM = 4;
export const CHASE = { near: 10, more: 0.05, lead: [58, 46, 36, 29, 23, -13], far: 74, short: 17, leap: 2, draw: 2, meadow: 1.15 };
export const skyX = y => { const P = LAYOUT.sky; let i = 0; while (i < P.length - 2 && y > P[i + 1][1]) i++; const [x0, y0] = P[i], [x1, y1] = P[i + 1]; return x0 + (x1 - x0) * ss((y - y0) / (y1 - y0)); };
const along = (P, y) => { let i = 1; while (i < P.length - 1 && P[i][1] < y) i++; const a = P[i - 1], b = P[i]; return a[0] + (b[0] - a[0]) * ss((y - a[1]) / (b[1] - a[1])); };
export function path(S) {
  return along(S.tight ? WAY.brave : WAY.safe, S.y + 8 + (S.speed || 40) * 0.1) - (S.wind || 0) / 7;
}
export function words(S, g) {
  const Y = LAYOUT, y = S.y, next = q => q > y && q < g.y + 1;
  if (next(Y.creeks[0].y)) return ['A snow bridge over the creek. Cross it in the middle.', { x: Y.creeks[0].bridges[0].x, y: Y.creeks[0].y }];
  if (next(Y.small[1])) return ['Two ways over the creek: a small ramp, quicker, or the shallow ford on the right, slower and safe.', { x: Y.small[0], y: Y.small[1] }];
  if (g.y === Y.out[2] && y < Y.lane[2]) return ['Two ways on: straight between the old larches, narrow and quick, or down the stream of gold on the left. Keep to the gold and it carries you faster and faster.', { x: Y.lane[0], y: Math.max(y + 4, Y.lane[1]) }];
  if (next(Y.lip) || (y < Y.lip && g.y > Y.lip)) return ['The narrow ramp. Line up with it, and tap at its end for a long leap, close behind the eagle. With no tap you only just clear the creek. Go round the ramp and you’re in it.', { x: 50, y: Y.lip }];
  if (y > Y.lip && Y.mead.some(q => q[2] === g.y)) return ['Race the eagle to the finish. Ski close by each giant’s flag: every one brings you nearer to it.', { x: g.x, y: g.y }];
  const d = Y.drifts.find(q => q[1] > y && q[1] < g.y + 20 && q[1] < Y.lip - 60);
  if (d) return ['Deep needles lie out wide here. Swing through them, and you go faster.', { x: d[0], y: d[1] }];
  if (g.kind === 'single') return [`Pass the next flag on its ${g.pass < 0 ? 'left' : 'right'}, the side its flag points to. The closer you pass the golden larch, the faster you go.`, { x: g.x, y: g.y }];
  return null;
}
export const flown = (S, y) => y > S.world.lip - 2 && y < LAYOUT.creeks.at(-1).y + 14;
export const gaps = (S, y0, y1) => y1 > S.world.lip - 2;
export const spot = S => S.gates.filter(g => g.y < S.world.lip).at(-1).y + 1;
export const from = (S, k) => { const i = S.gates.findIndex(g => g.y > S.world.lip); return i > 0 ? Math.min(k, i) : k; };
export const told = S => (!S.world.leap ? '' : S.world.row >= LAYOUT.mead.length ? 'You beat the eagle' : 'The eagle was first');
export const WAIT = 3600;
export const FLAGS = {
  after: [[30, 18, 800], [58, 15, 866], [35, 15, 926]], wind: [[72, 17, 985], [27, 18, 1155], [66, 17, 1310]],
  meet: [62, 18, 1510], out: [62, 20, 1950],
  hollow: [[26, 20, 2050], [75, 19, 2150], [27, 18, 2250], [58, 14, 2308], [33, 14, 2362], [60, 14, 2416]], turn: [22, 17, 2565],
};
const KEEP = [[0, 770], [1380, 1500], [1560, 1945], [2580, 9999]];
const mine = [...FLAGS.after, ...FLAGS.wind, FLAGS.meet, FLAGS.out, ...FLAGS.hollow, FLAGS.turn];
export const WAY = { safe: wayBy(LAYOUT.safe, mine, KEEP), brave: wayBy(LAYOUT.way, mine, KEEP, 0.4) };
export function lay(S, P, L) {
  const Y = LAYOUT;
  S.fast = (S.fast || 0) + (P.fast ?? 10);
  S.world = { kind: 'larches', lip: Y.lip, lane: [Y.lane[1], Y.lane[2]], gold: 0, ev: [], br: {}, dr: {}, ti: 0, gt: 0, run: 0, rt: 0, hop: 0, was: false, leap: null, tap: askTap('eagle', Y.lip), j: 0, n: 0, row: 0, gap: CHASE.far };
  const single = ([pole, pass, y]) => Object.assign(L.gate(pole + pass * 10, y - L.y, 20), { kind: 'single', pole, pass }), pair = ([x, w, y]) => L.gate(x, y - L.y, w);
  L.part('avenue', 'The avenue'); Y.sing.forEach(single);
  L.part('bridge', 'The snow bridge'); pair(Y.into); FLAGS.after.forEach(pair);
  L.part('gusts', 'The gusts'); FLAGS.wind.forEach(pair);
  L.part('stag', 'The stag’s way'); pair(FLAGS.meet); pair(FLAGS.out);
  L.part('hollow', 'The hollow'); FLAGS.hollow.forEach(pair);
  L.part('leap', 'The leap'); pair(FLAGS.turn);
  L.part('meadow', 'The giants'); Y.mead.forEach(single); pair(Y.home);
  for (const c of Y.creeks) S.creeks.push({ ...c, bridges: c.bridges.map(b => ({ ...b })) });
  S.creekCount = Y.creeks.length;
  Y.gusts.forEach(([y0, y1, dir, k, pk = 0.5], i) => S.gusts.push(FLAGS.wind[i] ? { y0, y1: FLAGS.wind[i][2] + GUSTS.past, pk: GUSTS.pk, dir, k: GUSTS.k } : { y0, y1, pk, dir, k }));
  S.ramps.push({ x: Y.small[0], y: Y.small[1], half: Y.small[2], air: 0.55, roll: true });
  S.ramps.push({ x: Y.hop[0], y: Y.hop[1], half: Y.hop[2], air: STREAM.hop, roll: true, hop: true });
  S.ramps.push({ x: 50, y: Y.lip, half: Y.ramp, air: SHORT, roll: true, lip: true });
  for (const [x, y, , k, slim = 1] of Y.trees) if (x > -4 && x < 104 && y > 8 && k >= 0.8) S.obs.push({ x, y, r: r1(2.1 * k * (slim < 1 ? 0.7 : 1)), kind: 'tree', edge: 1 });
  S.obs.sort((a, b) => a.y - b.y);
}
export function step(S, dt, ev) {
  const W = S.world, Y = LAYOUT;
  if (!S.started || S.ended) return;
  const flying = S.air > 0, down = S.down > 0, T = Y.trees;
  if (down && !W.was) { W.gold = Math.floor(W.gold * 5) / 10; W.ev.push([S.time, 'l', r1(S.x), r1(S.y)]);
    if (W.leap && W.j > 2) { W.late = 1; W.row = Math.min(W.row, Y.mead.length - 1); }
  }
  if (S.x < Y.soft[1] && S.y > Y.soft[2] - 20 && S.y < Y.soft[3]) { if (down && !W.was) S.rise = along(Y.stream, S.y); else if (S.hold) { S.hold = false; S.tx = along(Y.stream, S.y + 8); } }
  W.was = down;
  if (!flying && !down) {
    while (W.ti < T.length && T[W.ti][1] < S.y - 14) W.ti++;
    for (let i = W.ti; i < T.length && T[i][1] < S.y + 10; i++) {
      const [x, y, v, k] = T[i];
      const kk = k < 0.8 ? YOUNG : k;
      if (v > 7 || W.br[i] || y < S.y - 6 || y > S.y || y > W.lip - 90 || Math.abs(x - S.x) > NEAR3 * kk) continue;
      if (kk !== k && Math.abs(x - S.x) < BENT[0]) { W.br[i] = 1; S.speed *= BENT[1]; S.vx += (Math.sign(S.x - x) || 1) * BENT[2]; W.ev.push([S.time, 'y', i]); if (ev) ev.push({ wobble: true }); continue; }
      const n = Math.abs(x - Y.lane[0]) < Y.lane[3] + 1 && y > Y.lane[1] - 8 && y < Y.lane[2] + 8 ? 0.5 : (Math.abs(x - S.x) < CLOSE * NEAR3 * kk ? 1 : 0.5) * (kk !== k ? 0.5 : 1);
      W.br[i] = 1; W.gold += n; W.ev.push([S.time, 'b', i, n]);
    }
    if (Math.abs(gustAt(S)) > 16) { W.gt += dt; if (W.gt >= 0.3) { W.gt -= 0.3; W.gold += 0.25; W.ev.push([S.time, 'g']); } }
    for (let i = 0; i < Y.drifts.length; i++) {
      const [x, y, r] = Y.drifts[i];
      if (!W.dr[i] && (S.x - x) ** 2 + ((S.y - y) * 1.3) ** 2 < r * r) { W.dr[i] = 1; W.gold += 2; W.ev.push([S.time, 'd', i]); }
    }
    const fd = Y.creeks[1], fb = fd.bridges[0];
    if (Math.abs(S.x - fb.x) <= fb.half && Math.abs(S.y - creekY(fd, S.x)) < 8) { if (S.speed > FORD) S.speed = Math.max(FORD, S.speed - 160 * dt); if (!W.ford) { W.ford = 1; W.ev.push([S.time, 'f']); } }
    const [x0, x1, y0, y1] = Y.soft, P = Y.stream, was = W.run;
    if (S.y > P[0][1] && S.y < P.at(-1)[1] && Math.abs(S.x - along(P, S.y)) < STREAM.wide) {
      W.run = Math.min(1, W.run + dt / STREAM.up); const most = LARCH.soft + STREAM.cap * W.run;
      if (S.speed < most) S.speed = Math.min(most, S.speed + STREAM.push * W.run * dt);
      W.rt += dt; if (W.rt >= 0.3) { W.rt -= 0.3; W.gold += STREAM.gold; W.ev.push([S.time, 'n']); }
      if (Math.floor(W.run * 4) > Math.floor(was * 4)) W.ev.push([S.time, 'u', Math.floor(W.run * 4)]);
    } else W.run = Math.max(0, W.run - dt / STREAM.down);
    if (LARCH.soft && S.x < x1 && S.y > y0 && S.y < y1) { const most = LARCH.soft + STREAM.cap * W.run; if (S.speed > most) S.speed = Math.max(most, S.speed - 70 * dt); }
  }
  if (flying && S.y > Y.hop[1] - 4 && S.y < Y.hop[1] + 90) { S.vx *= Math.exp(-STREAM.settle * dt); if (!W.hop) { W.hop = 1; W.ev.push([S.time, 'j', r1(S.x)]); } }
  else if (W.hop === 1 && !flying && !down) { W.hop = 2; W.ev.push([S.time, 'o', r1(S.x)]); }
  const lip = S.ramps.find(r => r.lip);
  if (lip && !lip.used && S.y < lip.y) { W.on = Math.abs(S.x - 50 + S.vx * SKEW) <= ZONE * LARCH.zone; lip.air = W.on && W.tap.t != null ? LEAP.land : SHORT; }
  if (!W.leap && S.y >= W.lip) {
    W.leap = !flying ? 'creek' : W.on && W.tap.t != null ? 'long' : 'over'; W.off = S.time; W.ev.push([S.time, W.leap]);
    if (W.leap !== 'over' || W.tap.t != null) tapSettled(S);
    if (W.leap === 'over') S.air = S.flight.air = W.air = Math.max(S.air, (Y.creeks.at(-1).y + Y.creeks.at(-1).h + 8 - S.y) / Math.max(20, S.speed));
    if (W.leap === 'long') { W.air = LEAP.land; W.gap = CHASE.lead[0]; }
  }
  if (W.leap === 'over' && !W.past && (W.tap.t != null || S.time - W.tap.at > W.tap.late)) {
    W.past = true; tapSettled(S);
    if (W.tap.t != null && W.on && flying) { W.leap = 'long'; W.gap = CHASE.lead[0]; S.air += LEAP.land - S.flight.air; S.flight.air = LEAP.land; W.ev.push([S.time, 'long']); }
  }
  const G = Y.mead;
  if (W.leap && W.j < G.length && S.y >= G[W.j][2]) {
    const [pole, side] = G[W.j], d = (S.x - pole) * side;
    if (d >= 1 && d <= CHASE.near && !down) { W.n++; W.row = Math.min(W.row + 1, G.length - (W.late || 0)); W.ev.push([S.time, 'k', W.j]); } else { W.ev.push([S.time, 'h', W.j]); W.row = Math.max(0, W.row - (d >= 1 && !down ? 1 : 2)); }
    W.j++;
  }
  if (W.leap) { const long = W.leap === 'long', to = W.row ? CHASE.lead[W.row] + (long ? 0 : CHASE.short * (1 - W.row / G.length)) : long && !W.j ? CHASE.lead[0] : CHASE.far; W.gap += (to - W.gap) * (1 - Math.exp(-CHASE.draw * (W.row >= G.length ? 1.5 : 1) * dt)); }
  if (W.gap < 0 && !W.led) { W.led = 1; W.ev.push([S.time, 'p']); if (ev) ev.push({ tick: 'eagle' }); }
  W.top = (1 + QUICK * clamp((W.gold - WARM) / (FULL3 - WARM), 0, 1)) * (S.y > W.lip + 70 && S.y < Y.fin - 30 ? CHASE.meadow * (1 + CHASE.more * (W.row + (W.leap === 'long' ? CHASE.leap : 0))) : 1 + STREAM.top * W.run);
}
const burst = (R, x, y, n, k) => { for (let i = 0; i < n; i++) { const h = hash(R.n * 1.3 + i * 3.7), h2 = hash(R.n * 0.7 + i * 7.9), a = h * 6.283; R.spray.push([x + Math.cos(a) * 1.6, y + Math.sin(a), R.t + 0.06 * h2, Math.cos(a) * (8 + 20 * h2) * k, 34 * k + Math.sin(a) * 16 * k, (16 + 22 * hash(i * 2.9 + R.n)) * k, 0.7 + 0.5 * h2, i % 5]); } };
const shed = (R, x, y, n, seed, wide = 9, tall = 17, k = 0.35) => {
  for (let j = 0; j < 2 * n; j++) { const h = hash(seed * 31 + j * 7.7), h2 = hash(j * 3 + seed), h3 = hash(j * 11 + seed * 3), x0 = x + (h - 0.5) * wide, y0 = y - 3 - tall * h2, from = R.t + 0.45 * hash(j * 17 + seed); R.fallen.push([lerp(x0, R.x, k * h3) + 7 * (hash(j * 13 + seed) - 0.5), y + 3 + 30 * h3 * h3, h * 6.28, Math.floor(hash(j * 19 + seed) * 5), from + 0.7 + 1.3 * h3, x0, y0, from]); }
  if (R.fallen.length > 2200) R.fallen.splice(0, R.fallen.length - 2200);
};
const PER = 30;
const LINE_KEY = 'way:larches';
let LAST_LINE, NEXT_LINE; const lastLine = () => (LAST_LINE === undefined ? (LAST_LINE = store.get(LINE_KEY)) : LAST_LINE);
function larchSee(S, R) {
  const W = S.world, E = W.ev, T = LAYOUT.trees, snd = f => { try { f(); } catch {  } };
  if (S.started && !(S.down > 0) && R.y > 0) R.line[Math.floor(R.y / 16)] = Math.round(R.x * 10) / 10;
  if (R.seen > E.length) R.seen = 0;
  for (; R.seen < E.length; R.seen++) {
    const [t, k, a, b] = E[R.seen], n = Math.round(W.gold);
    if (k === 'b') { const [x, y] = T[a]; R.brush.set(a, R.now); shed(R, x, y, Math.round(b * PER), a); snd(() => { play('mist', { gain: 0.8, rate: 1.7 + 0.3 * hash(a) }); chime('medal', { gain: 0.34, rate: 0.5 * 2 ** (NOTES[Math.min(NOTES.length - 1, n >> 1)] / 12), lp: 5200 }); }); }
    else if (k === 'y') { R.brush.set(a, R.now); snd(() => { play('mist', { gain: 1, rate: 1.1 }); play('silk', { gain: 1.2, rate: 0.8, lp: 1800 }); }); }
    else if (k === 'g') { shed(R, R.x - 16 * Math.sign(gustAt(S) || 1), R.y + 10, PER / 4, R.seen, 22, 6, 0.8); snd(() => play('mist', { gain: 0.45, rate: 2.1 })); }
    else if (k === 'd') { const [x, y] = LAYOUT.drifts[a]; burst(R, x, y, 80, 1.1); shed(R, x, y + 6, PER, a + 50, 16, 9); snd(() => { play('mist', { gain: 1, rate: 1.4 }); chime('medal', { gain: 0.4, rate: 0.5 * 2 ** (NOTES[Math.min(NOTES.length - 1, n >> 1)] / 12), lp: 5200 }); }); }
    else if (k === 'n') { if (W.run > 0.2) snd(() => play('mist', { gain: 0.25 + 0.35 * W.run, rate: 1.7 + 0.7 * W.run })); }
    else if (k === 'u') { shed(R, R.x, R.y, PER / 2, R.seen, 8, 2); snd(() => { chime('medal', { gain: 0.3 + 0.05 * a, rate: 0.75 * 2 ** (NOTES[Math.min(4, a)] / 12), lp: 5600 }); if (a >= 4) for (const [i, q] of [1, 1.26, 1.5].entries()) chime('medal', { delay: 0.09 + i * 0.09, gain: 0.36, rate: q, lp: 6000 }); }); if (a >= 4) burst(R, R.x, R.y, 46, 1); }
    else if (k === 'j') { burst(R, R.x, LAYOUT.hop[1], 70, 1.25); snd(() => { play('mist', { gain: 1, rate: 1.2 }); play('silk', { gain: 1.1, rate: 0.7, lp: 1600 }); }); }
    else if (k === 'o') { burst(R, R.x, R.y, 54, 0.9); snd(() => play('mist', { gain: 0.9, rate: 0.95 })); }
    else if (k === 'l') { if (n) burst(R, a, b, 70, 1.2); snd(() => { play('mist', { gain: 1, rate: 0.8 }); if (n) for (const [i, q] of [1.5, 1.19, 0.94, 0.75, 0.56].entries()) chime('medal', { delay: 0.05 + i * 0.075, gain: 0.44 - i * 0.05, rate: q, lp: 4200 }); }); }
    else if (k === 'k') { const m = W.row || 1, i = giantTrees()[a]; R.brush.set(i, R.now); shed(R, (T[i][0] + R.x) / 2, LAYOUT.giants[a][2] - 4, PER, a + 90, 9, 16, 0.5); snd(() => { chime('medal', { gain: 0.42, rate: 2 ** (NOTES[Math.min(NOTES.length - 1, 3 + m)] / 12), lp: 6000 }); if (m > 1) chime('medal', { delay: 0.08, gain: 0.3, rate: 2 ** (NOTES[Math.min(NOTES.length - 1, 5 + m)] / 12), lp: 6400 }); }); }
    else if (k === 'p') snd(() => { play('wing1', { gain: 1, rate: 0.7, lp: 2600 }); for (const [i, q] of [1, 1.26, 1.5, 2, 2.52].entries()) chime('medal', { delay: 0.06 + i * 0.1, gain: 0.46, rate: q, lp: 6400 }); });
    else if (k === 'h') snd(() => play('mist', { gain: 0.6, rate: 0.7 }));
    else if (k === 'long') snd(() => { play('mist', { gain: 1.1, rate: 0.7, lp: 2400 }); play('silk', { delay: 0.1, gain: 0.9, rate: 0.6, lp: 1200 }); });
    else if (k === 'f') { R.ford = [R.t, R.x, R.y]; snd(() => { play('splash1', { gain: 0.5, rate: 1.25 }); play('carvewater', { gain: 0.7, rate: 1.1, delay: 0.05 }); }); }
  }
  R.sf += R.dt * (24 + 46 * W.run);
  if (W.run > 0.05 && !(S.air > 0) && !(S.down > 0) && R.dt > 0) for (let i = 0, n = 1 + Math.round(3.4 * W.run); i < n; i++) {
    const h = hash(R.n * 2.1 + i * 5.3), h2 = hash(R.n * 3.9 + i * 1.7), sd = (R.n + i) % 2 ? 1 : -1, k = 0.45 + 0.75 * W.run; R.spray.push([R.x + sd * (0.8 + 0.8 * h), R.y - 2 * h2, R.t, sd * (5 + 17 * h) * k + 0.3 * S.vx, S.speed * (0.25 + 0.3 * h2), (9 + 17 * h2) * k, 0.55 + 0.35 * h, (R.n + i) % 5]); }
  if (R.spray.length) { R.spray = R.spray.filter(q => { if (R.t < q[2] + q[6]) return true; if (hash(q[2] * 91 + q[3]) < 0.4) R.fallen.push([q[0] + q[3] * q[6] * 0.8, q[1] + q[4] * q[6], q[3], q[7], R.t, 0, 0, null]); return false; }); if (R.fallen.length > 2200) R.fallen.splice(0, R.fallen.length - 2200); }
  { const d = Math.min(...(S.creeks || []).map(c => Math.abs(c.y - R.y - 20))), k = S.started && !S.ended ? clamp(1 - d / 190, 0, 1) ** 1.5 : 0; if (k > 0.004) snd(() => loopAt('brook', k, 1500 + 5500 * k, 0.4)); }
  if ((S.ended || R.y > LAYOUT.fin) && !R.kept && !S.practice) { R.kept = true; const L = []; for (let i = 0; i < R.line.length; i++) L.push(R.line[i] ?? null); store.set(LINE_KEY, L); NEXT_LINE = L; }
  SHADOWS.forEach(([y], i) => { if (R.sh[i] == null && S.started && R.y > y && R.y < y + 60) { R.sh[i] = R.t; snd(() => play('silk', { gain: 1.1, rate: 0.36, lp: 900 })); } });
}
const SHADOWS = [[520, 1], [1905, -1]];
const sheet = () => (typeof document === 'undefined' ? null : Object.assign(document.createElement('canvas'), { width: 300, height: 186 }));
let cast3 = null;
function larchGround(g, S, R, sx, sy, u, top, bottom) {
  if (R.goldN !== R.n) { R.goldN = R.n; larchSee(S, R); }
  streamRuns(g, S, R, sx, sy, u, top, bottom); if (LIVE.glint) snowGlints(g, art(), R.now, sx, sy, u, top, bottom);
  const L = lastLine();
  if (L && L.length > 8) keep(() => {
    g.save(); g.lineCap = 'round'; g.lineWidth = 0.42 * u; g.strokeStyle = 'rgba(233,172,60,.5)'; g.beginPath();
    for (let i = Math.max(1, Math.floor(top / 16) - 1); i < L.length && i * 16 < bottom + 16; i++) { const a = L[i - 1], b = L[i]; if (a == null || b == null) continue; const y0 = (i - 1) * 16 + 8, mx = (a + b) / 2; g.moveTo(sx(a + (b - a) * 0.15), sy(y0 + 2.4)); g.lineTo(sx(mx + (b - a) * 0.1), sy(y0 + 9.6)); }
    g.stroke(); g.restore();
  }, null, []);
  if (R.fallen.length) keep(() => {
    g.save(); g.lineCap = 'round'; g.lineWidth = Math.max(1, 0.26 * u);
    for (let c = 0; c < 5; c++) {
      g.strokeStyle = GOLDS[c]; g.beginPath();
      for (const [x, y, a, cc, at, , , , ci, vx] of R.fallen) {
        if (cc !== c || R.t < at) continue;
        if (ci != null) { const e = R.t - at, fx = x + vx * e, fy = creekY(S.creeks[ci], fx) + y; if (e > 6 || fx > 106 || fy < top - 2 || fy > bottom + 2) continue; const w = a + e * 0.8; g.moveTo(sx(fx), sy(fy + 0.3 * Math.sin(e * 3 + a))); g.lineTo(sx(fx + Math.cos(w) * 1.5), sy(fy + Math.sin(w) * 0.8)); continue; }
        if (y < top - 2 || y > bottom + 2) continue;
        g.moveTo(sx(x), sy(y)); g.lineTo(sx(x + Math.cos(a) * 1.1), sy(y + Math.sin(a) * 0.8));
      }
      g.stroke();
    }
    g.restore();
  }, null, []);
  SHADOWS.forEach(([, dir], i) => {
    const t0 = R.sh[i]; if (t0 == null) return; const e = (R.t - t0) / 2.6; if (e <= 0 || e >= 1) return;
    const B = flap({ x: 0, y: 0, h: 0, k: 1, yaw: 0, roll: 0, pitch: 0, amp: 0.34, ph: R.t * 3.9, dihedral: 0.05, load: 0.1, fold: 0, fan: 1, tail: 0, head: 0 });
    const C = cast3 || (cast3 = sheet()); if (!C) return; const c = C.getContext('2d'), k = 3;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, 300, 186); paintBird(c, B, k, x => 150 + x * k, y => 93 + y * k, [1, 1, 1], art().s, true);
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-in'; keep(() => { c.fillStyle = '#3f5fae'; c.fillRect(0, 0, 300, 186); }, null, []);
    const x = lerp(dir > 0 ? -70 : 170, dir > 0 ? 170 : -70, e), y = R.y - 40 + 190 * e, s = 0.62;
    g.save(); g.globalAlpha = 0.3 * Math.sin(Math.PI * e) ** 0.5; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.translate(sx(x), sy(y)); g.rotate(-dir * 0.5); g.drawImage(C, -50 * s * u, -31 * s * u, 100 * s * u, 62 * s * u); g.restore();
  });
}
function streamRuns(g, S, R, sx, sy, u, top, bottom) {
  const P = LAYOUT.stream, a = P[0][1] + 6, L = P.at(-1)[1] - 10 - a, [, hy] = LAYOUT.hop; if (a > bottom + 4 || a + L < top - 4) return;
  const lines = [[], [], []], W = S.world, stars = [];
  for (let i = 0; i < 300; i++) {
    const h = hash(i * 3.17), h2 = hash(i * 7.31), y = a + ((h * L + R.sf * (0.7 + 0.6 * h2)) % L); if (y < top - 3 || y > bottom + 3 || (y > hy && y < hy + 26)) continue;
    const d = (along(P, y + 2) - along(P, y - 2)) / 4, o = (hash(i * 1.9) - 0.5 + 0.22 * Math.sin(R.now * 1.7 + i)) * 4.6, x = along(P, y) + o * Math.hypot(1, d), l = (0.7 + 0.9 * h2) * (1 + 0.5 * W.run), w = 0.5 * Math.sin(R.now * 5 + i * 2.3);
    lines[i % 3].push(x - (d + w) * l, y - l, x + (d + w) * l, y + l);
    if (i % 6 === 0) { const tw = Math.sin(R.now * (2 + 2 * h) + i * 1.7); if (tw > 0.72) stars.push(x, y, (tw - 0.72) / 0.28); }
  }
  keep(() => {
    g.save(); g.lineCap = 'round';
    g.strokeStyle = 'rgba(96,52,8,.3)'; g.lineWidth = 0.42 * u; g.beginPath(); for (const b of lines) for (let i = 0; i < b.length; i += 4) { g.moveTo(sx(b[i] + 0.5), sy(b[i + 1] + 0.45)); g.lineTo(sx(b[i + 2] + 0.5), sy(b[i + 3] + 0.45)); } g.stroke();
    lines.forEach((b, c) => { g.strokeStyle = ['#f6bd49', '#ffdf90', '#fff0bf'][c]; g.lineWidth = (0.36 - 0.03 * c) * u; g.beginPath(); for (let i = 0; i < b.length; i += 4) { g.moveTo(sx(b[i]), sy(b[i + 1])); g.lineTo(sx(b[i + 2]), sy(b[i + 3])); } g.stroke(); });
    g.fillStyle = '#fffbe8'; for (let i = 0; i < stars.length; i += 3) { const X = sx(stars[i]), Y = sy(stars[i + 1]), q = (0.35 + 0.95 * stars[i + 2]) * u, w = 0.1 * u; g.globalAlpha = 0.9 * stars[i + 2]; g.beginPath(); g.moveTo(X - q, Y); g.lineTo(X, Y - w); g.lineTo(X + q, Y); g.lineTo(X, Y + w); g.closePath(); g.moveTo(X, Y - q); g.lineTo(X + w, Y); g.lineTo(X, Y + q); g.lineTo(X - w, Y); g.closePath(); g.fill(); }
    g.restore();
  }, null, []);
}
function spillAir(g, S, R, sx, sy, u, top, bottom) {
  const lines = [[], [], [], [], []];
  for (const [x, y, a, c, at, ox, oy, ts, ci] of R.fallen) {
    if (ts == null || R.t >= at || R.t < ts) continue;
    const k = (R.t - ts) / (at - ts), ty = ci != null ? creekY(S.creeks[ci], x) + y : y, px = lerp(ox, x, k) + 1.1 * Math.sin(k * 9 + a * 5) * (1 - k), py = lerp(oy, ty, k * (0.7 + 0.3 * k)), w = a + k * 9 * (hash(a * 3) - 0.5) + 0.8 * Math.sin(k * 13 + a), l = 0.25 + 0.4 * Math.abs(Math.cos(k * 10 + a * 3));
    if (py < top - 4 || py > bottom + 4) continue;
    lines[c].push(px - Math.cos(w) * l, py - Math.sin(w) * l, px + Math.cos(w) * l, py + Math.sin(w) * l);
  }
  goldLines(g, lines, sx, sy, u);
}
const goldLines = (g, lines, sx, sy, u) => { if (lines.some(b => b.length)) keep(() => {
  g.save(); g.lineCap = 'round'; g.lineWidth = Math.max(1, 0.24 * u);
  for (let c = 0; c < 5; c++) { const b = lines[c]; if (!b.length) continue; g.strokeStyle = GOLDS[c]; g.beginPath(); for (let i = 0; i < b.length; i += 4) { g.moveTo(sx(b[i]), sy(b[i + 1])); g.lineTo(sx(b[i + 2]), sy(b[i + 3])); } g.stroke(); }
  g.restore();
}, null, []); };
function sprayAir(g, R, sx, sy, u, top, bottom) {
  const lines = [[], [], [], [], []];
  for (const [x, y, t0, vx, vy, vz, life, c] of R.spray) {
    const e = R.t - t0; if (e < 0 || e > life) continue; const z = Math.max(0, vz * e * (1 - e / life)), px = x + vx * e * (1 - 0.25 * e / life), py = y + vy * e - z, w = vx + e * (9 + 0.4 * vz); if (py < top - 4 || py > bottom + 4) continue;
    lines[c].push(px - Math.cos(w) * 0.7, py - Math.sin(w) * 0.7, px + Math.cos(w) * 0.7, py + Math.sin(w) * 0.7);
  }
  goldLines(g, lines, sx, sy, u);
}
export const LIVE = { water: 1, glint: 1, needles: 1, wy: 0, gust: 1 };
function waterRuns(g, S, R, sx, sy, u, top, bottom) {
  const t = R.now;
  if (LIVE.water) keep(() => {
    g.save(); g.lineCap = 'round';
    for (const [ci, c] of (S.creeks || []).entries()) {
      if (c.y + 34 < top || c.y - 34 > bottom) continue;
      const fords = (c.bridges || []).filter(b => !b.line); for (const low of fords.length ? [true, false] : [false]) {
      g.save(); allAt(g, low ? -2 : c.leap ? -16 : -10, sx, sy);
      const hw = c.h * 0.6, snow = (c.bridges || []).filter(b => b.line), n = Math.round(26 + c.h * 5), dry = x => snow.some(b => Math.abs(x - b.x) < b.half + 3) || fords.some(b => Math.abs(x - b.x) < b.half + 3) !== low;
      g.lineWidth = Math.max(1, 0.17 * u); g.strokeStyle = 'rgba(238,252,255,.55)'; g.beginPath();
      for (let i = 0; i < n; i++) {
        const h = hash(i * 3.7 + ci * 31), h2 = hash(i * 9.1 + ci * 17), v = 9 + 10 * h2, q = ((t * v / 124 + h) % 1 + 1) % 1, x = -12 + 124 * q, lane = (h2 * 2 - 1) * hw + LIVE.wy, l = 1.4 + 2.4 * hash(i * 5.3), wob = 0.3 * Math.sin(x * 0.4 + i);
        if (dry(x)) continue;
        g.moveTo(sx(x - l), sy(creekY(c, x - l) + lane + wob)); g.lineTo(sx(x), sy(creekY(c, x) + lane + wob * 1.3)); g.lineTo(sx(x + l), sy(creekY(c, x + l) + lane + wob));
      }
      g.stroke();
      g.fillStyle = '#fff';
      for (let i = 0; i < n * 1.5; i++) {
        const h = hash(i * 7.3 + ci * 13), x = -4 + 108 * h, tw = Math.sin(t * (2.2 + 3 * hash(i * 1.9)) + i * 2.4);
        if (tw < 0.8 || dry(x)) continue;
        const y = creekY(c, x) + (hash(i * 4.1 + ci) * 2 - 1) * hw + LIVE.wy, r = (0.1 + 0.2 * (tw - 0.8) / 0.2) * u;
        g.fillRect(sx(x) - r * 1.7, sy(y) - r * 0.3, r * 3.4, r * 0.6); g.fillRect(sx(x) - r * 0.3, sy(y) - r * 1.1, r * 0.6, r * 2.2);
      }
      g.restore(); }
    }
    if (R.ford) {
      const [t0, x0, y0] = R.ford, e = R.t - t0;
      if (e > 1.6) R.ford = null;
      else {
        g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = Math.max(1, 0.2 * u);
        for (let i = 0; i < 3; i++) { const q = e / 1.2 - i * 0.16; if (q <= 0 || q >= 1) continue; g.globalAlpha = 0.6 * (1 - q); g.beginPath(); g.ellipse(sx(x0 + (i - 1) * 1.5), sy(y0 + i * 5), (2 + 9 * q) * u, (1 + 4.2 * q) * u, 0, 0, 6.283); g.stroke(); }
        g.globalAlpha = 1; g.fillStyle = '#fff';
        if (e < 0.75 && !(S.air > 0)) for (let i = 0; i < 26; i++) { const h = hash(i * 3.3 + R.n * 0.37), h2 = hash(i * 7.9 + R.n * 0.53), sd = i % 2 ? 1 : -1, q = h2, px = R.x + sd * (1.2 + 6.5 * q) * (0.5 + h), py = R.y + 2 - 5.5 * Math.sin(Math.PI * q) * (0.4 + h) + 2 * q, r = (0.34 - 0.2 * q) * u; g.globalAlpha = 0.9 * (1 - e / 0.75); g.beginPath(); g.arc(sx(px), sy(py), r, 0, 6.283); g.fill(); }
        g.globalAlpha = 1;
      }
    }
    g.restore();
  }, null, []);
}
function needlesAir(g, S, R, sx, sy, u, top, bottom) {
  if (!LIVE.needles) return;
  const t = R.now, lines = [[], [], []];
  for (let cy = Math.floor((top - 44) / 44); cy * 44 < bottom + 10; cy++) for (let cx = -1; cx < 4; cx++) for (let j = 0; j < 2; j++) {
    const id = cx * 7.13 + cy * 3.71 + j * 11.9, h = hash(id), h2 = hash(id * 1.7 + 3), h3 = hash(id * 2.9 + 5), per = 5 + 5 * h3, q = ((t / per + h) % 1 + 1) % 1;
    if (q > 0.82) continue;
    const k = q / 0.82, x = cx * 34 + 34 * h2 + 4 * Math.sin(k * 7 + id) + 12 * (k - 1), y = cy * 44 + 44 * h - 36 * (1 - k), w = id + k * 9 * (h2 - 0.5) + 0.9 * Math.sin(k * 11 + id);
    if (x < -4 || x > 104 || y < top - 3 || y > bottom + 3) continue;
    lines[Math.floor(h3 * 3)].push(x - Math.cos(w) * 0.9, y - Math.sin(w) * 0.9, x + Math.cos(w) * 0.9, y + Math.sin(w) * 0.9);
  }
  keep(() => {
    g.save(); g.lineCap = 'round'; g.lineWidth = Math.max(1, 0.3 * u);
    for (let c = 0; c < 3; c++) { const b = lines[c]; if (!b.length) continue; g.strokeStyle = GOLDS[c + 2]; g.beginPath(); for (let i = 0; i < b.length; i += 4) { g.moveTo(sx(b[i]), sy(b[i + 1])); g.lineTo(sx(b[i + 2]), sy(b[i + 3])); } g.stroke(); }
    g.restore();
  }, null, []);
}
function gustAir(g, S, R, sx, sy, u, top, bottom) {
  keep(() => {
    g.save(); g.lineCap = 'round';
    const more = LIVE.gust;
    for (const { y0, y1, dir } of S.gusts) {
      if (y1 < top - 10 || y0 > bottom + 10) continue;
      if (more) for (let i = 0; i < 44; i++) {
        const h = hash(i * 2.3 + y0 * 0.7), v = 70 + 50 * hash(i * 4.1), q = ((R.t * v / 170 + hash(i * 9.1 + y0)) % 1 + 1) % 1, x = dir > 0 ? -30 + 160 * q : 130 - 160 * q, mid = Math.sin(Math.PI * h);
        const y = y0 + 4 + (y1 - y0 - 8) * h + (x - 50) * 0.16 * dir + 2 * Math.sin(q * 7 + i), l = 8 + 11 * hash(i * 1.9), a = Math.sin(Math.PI * q) * (0.2 + 0.8 * mid) * 0.6;
        const x0 = sx(x - l * dir), yA = sy(y - 0.16 * l - 0.6), x1 = sx(x + l * 0.3 * dir), yB = sy(y + 0.05 * l - 0.6);
        const w = (1.3 + 1.8 * hash(i * 6.7)) * u, bend = 1.2 * Math.sin(q * 11 + i), ds = 2.4 * u;
        for (const lit of [0, 1]) {
          const o = lit ? 0 : ds, G = g.createLinearGradient(x0 + o, yA + o * 0.7, x1 + o, yB + o * 0.7), col = lit ? '255,255,255' : '58,84,150', k = lit ? a : a * 0.34;
          G.addColorStop(0, `rgba(${col},0)`); G.addColorStop(0.7, `rgba(${col},${k.toFixed(3)})`); G.addColorStop(1, `rgba(${col},0)`);
          g.strokeStyle = G; g.lineWidth = lit ? w : w * 1.5; g.beginPath(); g.moveTo(x0 + o, yA + o * 0.7); g.quadraticCurveTo(sx(x - l * 0.3 * dir) + o, sy(y - 0.16 * l * 0.2 - 0.6 + bend) + o * 0.7, x1 + o, yB + o * 0.7); g.stroke();
        }
      }
      const shade = [], leaves = [[], [], []], size = more ? 1 : 0.8;
      const leaf = (p, [x0, y0, x1, y1, wd, head]) => {
        const mx = x0 + (x1 - x0) * head, my = y0 + (y1 - y0) * head, n = Math.hypot(x1 - x0, y1 - y0) || 1, nx = (y0 - y1) / n * wd * 2, ny = (x1 - x0) / n * wd * 2;
        p.moveTo(x0, y0); p.quadraticCurveTo(mx + nx, my + ny, x1, y1); p.quadraticCurveTo(mx - nx, my - ny, x0, y0);
      };
      for (let i = 0; i < 130; i++) {
        const h = hash(i * 3.1 + y0), h2 = hash(i * 9.7 + y0), v = 62 + 40 * hash(i * 5.3), q = ((R.t * v / 150 + hash(i * 7.7 + y0)) % 1 + 1) % 1, x = dir > 0 ? -20 + 140 * q : 120 - 140 * q, mid = Math.sin(Math.PI * clamp((h * 1.2 - 0.1), 0, 1));
        const y = y0 + 6 + (y1 - y0 - 12) * h + (x - 50) * 0.16 * dir + 2.5 * Math.sin(q * 9 + i), a = 0.16 * dir + 0.22 * Math.sin(q * 14 + i * 2), l = (2 + 1.8 * h2 * h2) * size, wd = (0.27 + 0.23 * h2) * size * u;
        const up = 3 + 3 * mid, cx = Math.cos(a) * l, cy = Math.sin(a) * l * dir, head = dir > 0 ? 0.74 : 0.26;
        leaves[i % 3].push([sx(x - cx), sy(y - cy - up), sx(x + cx), sy(y + cy - up), wd, head]);
        if (more && h2 > 0.55) shade.push([sx(x - cx + up * 0.9), sy(y - cy + up * 0.5), sx(x + cx + up * 0.9), sy(y + cy + up * 0.5), wd * 0.8, head]);
      }
      const fill = (list, color) => { g.fillStyle = color; g.beginPath(); for (const q of list) leaf(g, q); g.fill(); };
      fill(shade, 'rgba(46,66,120,0.22)');
      g.globalAlpha = 0.95; leaves.forEach((list, c) => fill(list, GOLDS[2 + c])); g.globalAlpha = 1;
    }
    g.restore();
  }, null, []);
}
function stagStep(S, R) {
  const at = R.stag || (R.stag = { up: null, go: null }), d = R.y - LAYOUT.stag[1], v = Math.max(40, S.speed || 0); if (!S.started) return;
  LARCH.stag.forEach((far, i) => { const k = i ? 'go' : 'up'; if (at[k] == null && d > -far) at[k] = R.t - (d + far) / v; });
  if (at.go != null && at.go > R.t - 0.3) once(R, 'stag', () => { for (let i = 0; i < 9; i++) play('hooves', { delay: 0.32 + i * 0.3, gain: 0.5 * 0.86 ** i, rate: 0.82 + 0.05 * (i % 2), lp: 2600 }); });
}
const seen = (R, top, bottom) => R.stag && LAYOUT.stag[1] > top - 24 && LAYOUT.stag[1] < bottom + 32 && !(R.stag.go != null && R.t - R.stag.go > 4.4);
const RUNS = new WeakMap();
function runOf(S, o, anew) {
  const t = (S.time || 0) + (o && o.stop ? o.stop.t : 0);
  let R = RUNS.get(S);
  if (!R || t < R.t - 0.05) {
    const W = S.world;
    if (NEXT_LINE) { LAST_LINE = NEXT_LINE; NEXT_LINE = null; }
    RUNS.set(S, R = { t, dt: 0, brush: new Map(), seen: W.ev.length, fallen: [], line: [], sh: [], said: {}, spray: [], sf: 0 });
  }
  if (t !== R.t) { R.dt = Math.min(0.05, Math.max(0, t - R.t)); R.t = t; R.n = (R.n || 0) + 1; } else if (anew) R.dt = 0;
  R.now = (typeof performance !== 'undefined' ? performance.now() / 1000 : 0);
  return R;
}

const once = (R, k, f) => { if (!R.said[k]) { R.said[k] = true; try { f(); } catch {  } } };

export function ground(g, S, o, top, bottom, sx, sy, u) {
  const R = runOf(S, o, true);
  R.x = o.x; R.y = o.y; waterRuns(g, S, R, sx, sy, u, top, bottom); g.save(); allAt(g, 0, sx, sy);
  larchGround(g, S, R, sx, sy, u, top, bottom);
  stagStep(S, R); if (LAYOUT.stag[1] > top - 24 && LAYOUT.stag[1] < bottom + 32) keep(() => stagGround(g, art().s.stagshade, R.stag, R.t, LAYOUT.stag, sx, sy, u), null, []);
  eagleGround(g, S, R, sx, sy, u, top, bottom); g.restore();
}

const drawSpr = (g, s, u, k) => g.drawImage(s.im, s.x * k * u, s.y * k * u, s.w * k * u, s.h * k * u);
export function things(S, o, u, sx, sy, top, bottom, w, h) {
  const R = runOf(S, o), A = art(), out = [], T = LAYOUT.trees;
  out.push({ y: o.y - 0.03, real: g => sprayAir(g, R, sx, sy, u, top, bottom) });
  const live = !o.calm, t = R.now;
  for (let i = 0; i < T.length; i++) {
    const [x, y, v, k, slim = 1] = T[i];
    if (y < top - 3 || y > bottom + 36) continue;
    const s = A.s['t' + v], bare0 = A.s['b' + v];
    if (!s) continue;
    out.push({ y, real: g => {
      const up = !!LOOK.eye, [fx, fy] = seenAt(x, y, 0), X = sx(fx), Y = sy(fy), tree = up ? s => standUp(g, { im: s.im, x: s.x * k * slim, y: s.y * k, w: s.w * k * slim, h: s.h * k }, x, y, u, sx, sy, 0, TALL, v < 11 ? 1 : 3) : s => drawSpr(g, s, u, k);
      g.translate(X, Y); if (live && !up) lean(g, X, Y, w, h);
      if (live) { const wv = Math.max(0, Math.sin(t * 0.55 - y * 0.012 + x * 0.02)) ** 3; g.transform(1, 0, (0.012 + 0.03 * wv) * Math.sin(t * 1.3 + x * 0.3 + y * 0.05) - 0.02 * wv, 1, 0, 0); }
      const bt = R.brush.get(i), be = bt == null ? 9 : t - bt; if (be < 1.6) g.transform(1, 0, 0.075 * Math.sin(be * 21) * Math.exp(-be * 2.6), 1, 0, 0);
      if (up) g.translate(-X, -Y); else if (slim !== 1) g.scale(slim, 1);
      const bare = v < 8 && be < 9 ? 0.75 * ss(be / 1.1) : 0;
      if (bare < 1) { g.globalAlpha = bare > 0 ? 1 - bare * bare : 1; tree(s); }
      if (bare > 0) { g.globalAlpha = Math.min(1, bare * 1.6); if (bare0) tree(bare0); }
      g.globalAlpha = 1;
    } });
  }
  if (seen(R, top, bottom)) { const at = R.stag, x = LAYOUT.stag[0] + (at.go == null ? 0 : Math.max(0, R.t - at.go - 0.5) * 22.8), y = LAYOUT.stag[1] - (x - LAYOUT.stag[0]) * 0.1; out.push({ y, real: g => stagThing(g, A.s.stag, at, R.t, LAYOUT.stag, sx, sy, u, keep, ss((x - 70) / 12)) }); }
  if (R.B && R.B.y < bottom + 90 && !overAll(R)) out.push({ y: R.B.y + (R.wb.mode === 'sit' || R.wb.from != null && R.B.y < perches()[R.wb.from][1] + 1 ? 1.5 : 0), real: g => eagleAir(g, S, R, sx, sy, u) });
  return out;
}
const overAll = R => R.B.y > LAYOUT.fin - 34;
export function front(g, S, o, u, sx, sy, top, bottom) { const R = runOf(S, o); if (R.B && overAll(R) && R.B.y < bottom + 90) eagleAir(g, S, R, sx, sy, u); return false; }
export const over = S => (S.air > 0 && S.y > S.world.lip - 2 ? 90 : 0);
export const LEAP = { land: 1.15, hop: [6.5, 13.5], ease: 0.3 };
const leapT = S => Math.max(0, S.time - S.world.off);
const leaping = S => S.air > 0 && S.y >= S.world.lip && S.world.off != null && S.world.leap !== 'creek';
export const up = S => { const W = S.world; if (!leaping(S)) return 0; const t = leapT(S), e = W.leap === 'long' ? ss((t - W.tap.t) / LEAP.ease) : 0, q = clamp(t / lerp(W.air, LEAP.land, e), 0, 1); return 3 * (1 - q) + lerp(...LEAP.hop, e) * 4 * q * (1 - q); };
export function stance(S) {
  if (!leaping(S)) return null;
  const q = clamp(leapT(S) / S.flight.air, 0, 1), long = S.world.leap === 'long', hump = (x, c, w) => Math.max(0, 1 - ((x - c) / w) ** 2);
  return { cast: true, lift: 0.42 * Math.sin(Math.PI * q), ln: 0, trick: { ext: Math.max(hump(q, 0, 0.3), 0.75 * hump(q, 0.9, 0.3)), tuck: 0.5 * hump(q, 0.46, 0.32), arms: long ? 0.5 * hump(q, 0.5, 0.45) : 0, spread: 0.3 * hump(q, 0.5, 0.45) } };
}
export function air(g, S, o, u, sx, sy, top, bottom, under = false) {
  const R = runOf(S, o); if (under) return;
  needlesAir(g, S, R, sx, sy, u, top, bottom); gustAir(g, S, R, sx, sy, u, top, bottom); spillAir(g, S, R, sx, sy, u, top, bottom);
}

const GOLDS = ['#8f5412', '#b8741a', '#d8962a', '#efb748', '#ffdf90'];
export const EAGLE = { size: 0.165, perch: [48.5, 2849, 58], wait: 0.65, high: [68, 48], over: 42, side: 13, edge: 29, off: 24, least: 42, most: 150, up: 95, down: 80, turn: 62, lean: 0.8, see: 0.3, land: 60 };
const LATER = [[88.3, 3243.8], [89.9, 3275.6]];
let PERCHES = null;
export const perches = () => {
  if (PERCHES) return PERCHES;
  const T = LAYOUT.trees, [, py, ph] = EAGLE.perch, G = LAYOUT.giants, at = (i, x, y, side) => [x, y, ph * crown(T[i])[0] / crown(T[giantTrees()[0]])[0], side, i];
  return (PERCHES = [...G.map(([x, side, y], i) => at(giantTrees()[i], x, y + py - G[0][2], side)), ...LATER.map(([x0, y0]) => { const i = T.findIndex(t => t[0] === x0 && t[1] === y0), [x, y] = T[i]; return [x, y - 1, crown(T[i])[0] * ph / crown(T[giantTrees()[0]])[0], x > 50 ? -1 : 1, i]; })]);
};
const near01 = (v, a, b) => ss((v - a) / (b - a));
const toward = (v, to, up, down) => v + clamp(to - v, -down, up);
const CROUCH = 0.36;
const SITS = { pitch: 0.9, nod: -0.8, yaw: 1.95 };
const fresh = () => { const [x, y, h, side] = perches()[0]; return { mode: 'sit', seat: 0, go: null, x, y, h, v: 0, vx: 0, vh: 0, roll: 0, yaw: SITS.yaw * side, pitch: SITS.pitch, nod: SITS.nod, ph: 0, amp: 0, dihedral: 0.1, load: 0, fan: 0.5, tail: 0, head: 0, open: 0, work: 0, slack: 0 }; };
function eaglePose(S, R) {
  const W = S.world, y = R.y, dt = R.dt, k = EAGLE.size, b = R.wb || (R.wb = fresh()), T = perches(), down = S.down > 0;
  if (b.mode === 'sit') {
    const q = T[b.seat], first = b.seat === 0 && !b.t0, on = first ? W.leap && !down && (W.leap !== 'creek' || y > LAYOUT.creeks.at(-1).y + 14) : !down && S.speed > 12 && q[1] - y < 112 + S.speed;
    if (b.go == null && on) { b.go = R.t + (first ? EAGLE.wait : q[1] - y > 84 ? CROUCH : 0.05); R.go = b.go; }
    if (b.go != null && R.t >= b.go) { Object.assign(b, { mode: 'fly', t0: R.t, v: EAGLE.off, vh: 9, vx: (first ? -9 : 9) * q[3], from: b.seat, ph: 1.2, go: null, off: true }); R.shook = b.seat; }
    if (W.leap && !b.t0 && y > q[1] - 26) Object.assign(b, { mode: 'fly', t0: R.t - 9, go: null, x: skyX(y + W.gap), y: y + W.gap + 12, h: EAGLE.high[0], v: S.speed || 60, vx: 0, yaw: 0, pitch: 0, nod: 0, open: 1, from: null });
  }
  if (W.row >= LAYOUT.mead.length && b.all == null) b.all = R.t;
  if (b.home == null && b.mode === 'fly' && (b.y - 0.9 * b.h > LAYOUT.fin - 2 || S.ended)) b.home = R.t;
  const t = b.mode === 'sit' ? -1 : R.t - b.t0, launch = b.mode === 'fly' ? 1 - near01(t, 0.7, 1.4) : 0, by = b.all == null ? 0 : near01(R.t - b.all, 0.05, 1.1), near = (1 - near01(W.gap, 4, 16)) * near01(b.y, LAYOUT.giants.at(-1)[2] + 6, LAYOUT.giants.at(-1)[2] + 30);
  const out = clamp(R.x + EAGLE.side, skyX(1e4), 100 - EAGLE.edge);
  const want = y + W.gap + 0.9 * b.h;
  if (b.mode === 'fly' && b.home == null) {
    b.fell = down ? (b.fell || 0) + dt : 0;
    if (b.fell > 0.1 && t > 0.9 && (b.from == null || b.y > T[b.from][1] + 18)) { const j = T.findIndex(q => q[1] > b.y + EAGLE.land && q[1] > y + 85); if (j >= 0) { b.mode = 'land'; b.seat = j; b.l = [b.x, b.y, b.h, b.v]; } else b.home = R.t; }
  }
  let push = 0;
  if (b.mode === 'fly') {
    const to = b.home != null ? (W.row >= LAYOUT.mead.length ? 58 : 88) : clamp((S.speed || 0) + (want - b.y) * 1.5, EAGLE.least, EAGLE.most); push = to - b.v;
    b.v = toward(b.v, to, EAGLE.up * dt, EAGLE.down * dt); b.y += b.v * dt;
    const Y = b.y + b.v * EAGLE.see, e = b.home == null ? 0 : R.t - b.home, aim = b.home != null ? b.hx + (W.row >= LAYOUT.mead.length ? 90 : -24) * near01(e, 0.1, 2.4) : lerp(skyX(Y), out, by), go = clamp((aim - b.x) / EAGLE.see, -92, 92);
    if (b.home == null) [b.hx, b.hh] = [b.x - 4, b.h];
    const lean = clamp(Math.atan((go - b.vx) / (0.2 * EAGLE.turn)), -EAGLE.lean, EAGLE.lean) * near01(t, 0, 0.35); b.roll += (lean - b.roll) * (1 - Math.exp(-dt * 11));
    b.vx += EAGLE.turn * Math.tan(b.roll) * dt; b.x += b.vx * dt;
    const high = b.home != null ? b.hh + 5 * e * e : lerp(lerp(...EAGLE.high, near), EAGLE.over, near01(b.y, LAYOUT.fin - 135, LAYOUT.fin - 8)), clear = b.from == null || b.y > T[b.from][1] + 11;
    b.vh = toward(b.vh, clear ? clamp((high - b.h) * 2.6, -52, 30) : 5, 110 * dt, 150 * dt); b.h += b.vh * dt;
  } else if (b.mode === 'land') {
    const q = T[b.seat], [x0, y0, h0, v0] = b.l, s = clamp((b.y - y0) / (q[1] - y0), 0, 1), was = b.x; b.v = toward(b.v, lerp(Math.min(v0, 84), 26, near01(s, 0.6, 1)), 60 * dt, 130 * dt); b.y = Math.min(q[1], b.y + b.v * dt);
    b.x = lerp(x0, q[0], ss(s)); b.vx = dt > 0 ? (b.x - was) / dt : b.vx; b.h = lerp(h0, q[2], near01(s, 0.12, 0.92)) + 2.2 * Math.sin(Math.PI * near01(s, 0.7, 1)); b.roll += (-0.25 * Math.sin(2 * Math.PI * s) * Math.sign(q[0] - x0) - b.roll) * (1 - Math.exp(-dt * 6)); b.vh = 0;
    if (s > 0.995) Object.assign(b, { mode: 'sit', x: q[0], y: q[1], h: q[2], v: 0, vx: 0, roll: 0, go: null });
  }
  const sits = b.mode === 'sit', lands = b.mode === 'land', s = lands ? clamp((b.y - b.l[1]) / (T[b.seat][1] - b.l[1]), 0, 1) : 0, comes = sits && !b.t0 ? near01(y, W.lip - 60, W.lip + 10) : 0;
  b.work += ((lands ? 0.8 * near01(s, 0.55, 0.8) : sits ? 0 : Math.max(launch, near01(push, 7, 26), near01(b.vh, 5, 12), b.home != null ? 0.75 : 0)) - b.work) * (1 - Math.exp(-dt * 7)); b.slack += ((sits || lands ? 0 : near01(-push, 5, 24)) - b.slack) * (1 - Math.exp(-dt * 6));
  const level = (1 - near01(Math.abs(b.roll), 0.3, 0.6)) * near01(Math.sin(R.t * 2.1), 0.05, 0.5) * (1 - b.slack), beat = sits ? 0 : Math.max(b.work, 0.7 * level), flare = lands ? near01(s, 0.6, 0.95) : 0;
  const crouch = sits && b.go != null ? near01(R.t, b.go - CROUCH, b.go) : 0, quick = b.home == null && !launch ? near01(b.v, 60, 85) * (1 - b.slack) : 0;
  const to = {
    amp: sits ? 0 : lerp(0.04, 0.62, beat), dihedral: sits ? 0.1 + 0.3 * crouch : 0.12 + 0.12 * flare, load: 0.12 + 0.25 * Math.max(launch, flare) + 0.12 * Math.abs(b.roll), fan: sits ? 0.5 + 0.3 * crouch : 1 - 0.4 * quick + 0.35 * launch + 0.45 * Math.max(b.slack, flare) + 0.25 * Math.abs(b.roll), tail: 0.35 * Math.max(launch, b.slack, flare),
    pitch: sits ? SITS.pitch - 0.3 * comes - 0.45 * crouch : lands ? 0.7 * near01(s, 0.9, 1) + 0.18 * near01(s, 0.1, 0.4) : clamp(b.vh / 90, -0.35, 0.3) + 0.2 * b.slack, nod: sits ? SITS.nod + 0.25 * comes + 0.5 * crouch : -0.5 * flare, head: sits ? -T[b.seat][3] * (0.35 * comes - 0.45 * Math.sin(R.t * 0.9) * (1 - comes)) : 0, open: sits ? 0.55 * crouch : 1,
    yaw: sits || (lands && s > 0.93) ? SITS.yaw * T[b.seat][3] : Math.atan2(b.vx, Math.max(b.v, 30)) * 0.98,
  }, e = 1 - Math.exp(-dt * (launch ? 10 : 5));
  for (const n in to) b[n] += (to[n] - b[n]) * (n === 'yaw' ? 1 - Math.exp(-dt * (sits || lands ? 4.5 : launch ? 6 : 10)) : n === 'open' ? 1 - Math.exp(-dt * (sits && !crouch ? 6 : 13)) : e);
  b.ph += dt * lerp(11, 16, Math.max(launch, flare));
  const stroke = -Math.cos(b.ph - 0.9) * b.amp, turned = dt > 0 ? clamp((b.roll - (b.r0 ?? b.roll)) / dt, -4, 4) : 0; if (dt > 0) b.r0 = b.roll; b.turn = lerp(b.turn || 0, turned, e);
  const B = { ...b, k, fold: 0, nod: 0, tuck: b.roll, level: -0.82 * b.roll, look: -b.head, nodding: b.nod, twist: -0.4 * b.roll - 0.05 * b.turn, rudder: -0.12 * b.roll, give: 0.05 + 0.11 * b.load + 0.2 * Math.max(-0.12, stroke), splay: 0.10 * b.load + 0.12 * stroke + 0.1 * (b.fan - 1), tailGive: 0.05 * b.load, lean: -0.05 * b.roll };
  B.shut = { [-1]: 1 - b.open, 1: 1 - b.open };
  if (dt > 0) {
    const gold = (i, x, up, n) => { const [gx, gy, , , n1] = T[i]; R.brush.set(n1, R.now); shed(R, lerp(gx, x, 0.4), gy - up, n, i + 70, 9, 10, 0); if (typeof document !== 'undefined') try { play('mist', { gain: 0.5, rate: 1.7 }); } catch {  } };
    if (R.shook != null) { gold(R.shook, b.x, 38, 30); R.shook = null; }
    else if (!sits) LAYOUT.giants.forEach(([gx, , gy], i) => { if (R.by < gy && b.y >= gy && i !== b.from && Math.abs(b.x - gx) < 18) gold(i, b.x, 10, 16); });
  }
  R.by = b.y; return flap(B);
}
export const eagleOf = (S, o) => { const R = runOf(S, o, true); R.x = o.x; R.y = o.y; return (R.B = eaglePose(S, R)); };
let GTREES = null;
const giantTrees = () => GTREES || (GTREES = LAYOUT.trees.map((t, i) => [i, t]).filter(([, t]) => t[2] > 10).map(([i]) => i));
let SIZES = null;
const crown = ([, , v, k, slim = 1]) => { SIZES = SIZES || new Map(PICS.spr.map(p => [p[0], p])); const p = SIZES.get('t' + v); return [-p[3] * k, (p[4] / 2) * k * slim]; };
export const boughs = (t, z) => { const [tall, wide] = crown(t); return z >= tall ? 0 : wide * clamp((tall - Math.max(0, z)) / (0.62 * tall), 0, 1); };
let cast = null, plain = null;
function eagleGround(g, S, R, sx, sy, u, top, bottom) {
  if (R.y < EAGLE.perch[1] - 420) return; realBird(art().s.skin);
  const B = R.B = eaglePose(S, R); if (B.y > bottom + 90) return;
  if (R.wb.mode !== 'sit') { const n = Math.floor((R.wb.ph - 1.4) / 6.283); if (n !== R.beatN) { R.beatN = n; const k = R.wb.amp / 0.6 * (1 - 0.6 * ss(S.world.gap / 80)); if (k > 0.2) try { play('wing1', { gain: 1.2 * k, rate: 0.7, lp: 2600 }); play('wing2', { delay: 0.3, gain: 0.6 * k, rate: 0.8, lp: 2200 }); } catch {  } } }
  if ((cast || (cast = sheet()))) {
    const C = cast, c = C.getContext('2d'), k = 8, w = 300 / k, h = 186 / k, x = B.x + 1.15 * B.h, y = B.y + 0.8 * B.h;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, 300, 186); paintBird(c, B, k, X => 150 + (X - x) * k, Y => 93 + (Y - y) * k, [1, 1, 1], art().s, true);
    c.globalCompositeOperation = 'source-in'; keep(() => { c.fillStyle = '#4c6cb8'; c.fillRect(0, 0, 300, 186); }, null, []);
    g.save(); g.globalAlpha = lerp(0.5, 0.16, ss(B.h / 60)); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(C, sx(x - w / 2), sy(y - h / 2), w * u, h * u); g.restore();
  }
}
function eagleAir(g, S, R, sx, sy, u) {
  const B = R.B, [X, Y, q] = seenAt(B.x, B.y, B.h), it = realBird(art().s.skin); B.low = B.y - B.h;
  g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  if (it) { pace(performance.now()); const [[x, y, w, h], W, H] = it.draw(B, [1, 1, 1], u * q * Math.abs(g.getTransform().a)); keep(() => g.drawImage(it.canvas, 0, 0, W, H, sx(X + x * q), sy(Y + y * q), w * q * u, h * q * u), null, []); }
  else if (plain || (plain = sheet())) {
    const C = plain, k = 12, c = C.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, 300, 186); paintBird(c, B, k, x => 150 + (x - B.x) * k, y => 93 + (y - B.low) * k, [1, 1, 1], art().s);
    c.globalCompositeOperation = 'source-atop'; keep(() => { c.fillStyle = 'rgba(38,20,10,.5)'; c.fillRect(0, 0, 300, 186); g.drawImage(C, sx(X - 150 / k * q), sy(Y - 93 / k * q), 300 / k * q * u, 186 / k * q * u); }, null, []);
  }
  g.restore();
}
const NOTES = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
