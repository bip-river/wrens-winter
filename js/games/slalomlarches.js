import { keep } from './slalompalette.js';
import { snowGlints } from './slalomglints.js';
import { store } from '../core/store.js';
import { play, loopAt } from '../core/sfx.js';
import { LOOK, lean } from './slalomdepth.js';
import { allAt, seenAt, seenOn, standUp, through } from './slalomrise.js';
import { gustAt, creekY } from './slalomhill.js';
import { LAY as LAYOUT, PICS, GATES } from './slalomlarchlay.js';
import { stagGround, stagThing } from './slalomstag.js';
import { ARM, flap, onBird, paintBird, backPath } from './slalomeagle.js';
import { pace, realBird } from './slalomeagle3.js';
import { wayBy } from './slalomway.js';
import { openPictures } from './slalompictures.js';
import { TAP, askTap, tapClock, tapSettled } from './slalomtap.js';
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
const TALL0 = v => Math.max(0, -0.8 * v);
export const rise = (S, o) => { const n = o.calm ? 0 : height(S); return { nought: n, down: RISE.down - n }; };
export function below(g, S, o, y, sx, sy, draw) { g.save(); allAt(g, 0, sx, sy); draw(); g.restore(); }
export const LARCH = { zone: 1, run: 'turn', gust: 'harder', soft: 47, stag: [138, 98] };
export const STREAM = { wide: 4.6, up: 4.3, down: 0.8, cap: 19, top: 0.18, push: 26, gold: 0.25, hop: 0.4, settle: 2.4 };
export const GUSTS = { was: null, harder: { k: 1.47, past: 12, pk: 0.86 }, hardest: { k: 2.13, past: 12, pk: 0.86 } };
const NEAR3 = 7, YOUNG = 0.95, BENT = [1.5, 0.72, 16], CLOSE = 0.62, FULL3 = 24, ZONE = [2.4, 5.4], SHORT = 0.74, FORD = 14, TIPPED = [30, 1.3], LIFT = [0.8, 1.9, 15, 12];
export const FLY = { air: 1.5, v: 74, turn: 12, grip: 560, maxv: 130, burn: 5, comb: 3, body: 12.8, long: [24, 40], reach: 30, surge: 9, skew: 0.3, high: 34, glide: 110, lane: 18.6, gap: 85, early: 0, more: 12, ask: 2, on: 4, count: 0 };
const MEADOW = 1.24;
let GTREES = null;
const giantTrees = () => GTREES || (GTREES = LAYOUT.trees.map((t, i) => [i, t]).filter(([, t]) => t[2] > 10).map(([i]) => i));
export const skyX = y => { const P = LAYOUT.sky; let i = 0; while (i < P.length - 2 && y > P[i + 1][1]) i++; const [x0, y0] = P[i], [x1, y1] = P[i + 1]; return x0 + (x1 - x0) * ss((y - y0) / (y1 - y0)); };
const along = (P, y) => { let i = 1; while (i < P.length - 1 && P[i][1] < y) i++; const a = P[i - 1], b = P[i]; return a[0] + (b[0] - a[0]) * ss((y - a[1]) / (b[1] - a[1])); };
export function path(S) {
  const F = S.world.fly;
  if (F && !F.end && S.air > 0) return skyX(S.y + 14);
  return along(S.tight ? WAY.brave : WAY.safe, S.y + 8 + (S.speed || 40) * 0.1) - (S.wind || 0) / 7;
}
export function words(S, g) {
  const Y = LAYOUT, y = S.y, F = S.world.fly, next = q => q > y && q < g.y + 1;
  if (F && !F.end && S.air > 0) { const q = Y.giants[F.j]; return q ? ['You’re on the eagle. Swing it round each giant, on the side its gold streams, and it flies faster each time.', { x: skyX(q[2]), y: q[2] }] : ['The eagle sets you down by itself.', { x: 50, y: F.d ? F.d[3] : Y.down }]; }
  if (next(Y.creeks[0].y)) return ['A snow bridge over the creek. Cross it in the middle.', { x: Y.creeks[0].bridges[0].x, y: Y.creeks[0].y }];
  if (next(Y.small[1])) return ['Two ways over the creek: a small ramp, quicker, or the shallow ford on the right, slower and safe.', { x: Y.small[0], y: Y.small[1] }];
  if (g.y === Y.out[2] && y < Y.lane[2]) return ['Two ways on: straight between the old larches, narrow and quick, or down the stream of gold on the left. Keep to the gold and it carries you faster and faster.', { x: Y.lane[0], y: Math.max(y + 4, Y.lane[1]) }];
  if (next(Y.lip) || (y < Y.lip && g.y > Y.lip)) return ['The narrow ramp. Line up with it, and tap at its end to leap onto the eagle. With no tap you fly over the creek and ski on. Go round the ramp and you’re in the creek.', { x: 50, y: Y.lip }];
  const d = Y.drifts.find(q => q[1] > y && q[1] < g.y + 20 && q[1] < Y.lip - 60);
  if (d) return ['Deep needles lie out wide here. Swing through them and they fly with you.', { x: d[0], y: d[1] }];
  if (g.kind === 'single') return [`Pass the next flag on its ${g.pass < 0 ? 'left' : 'right'}, the side its flag points to. Close by the golden larch, its needles fly with you.`, { x: g.x, y: g.y }];
  return null;
}
export const flown = (S, y) => y > S.world.lip - 2 && y < LAYOUT.down;
export const keepsThumb = S => { const F = S.world.fly; return !!F && !F.end && !F.down; };
export const riding = S => { const F = S.world.fly; if (!F || F.end || !(S.air > 0)) return false; const q = FLY.count && !F.down && LAYOUT.giants[F.j]; return !q || (S.x - q[0]) * q[1] > 0; };
export const spot = S => S.gates.filter(g => g.y < S.world.lip).at(-1).y + 1;
export const from = (S, k) => { const i = S.gates.findIndex(g => g.y > S.world.lip); return i > 0 ? Math.min(k, i) : k; };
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
  S.world = { kind: 'larches', lip: Y.lip, lane: [Y.lane[1], Y.lane[2]], gold: 0, ev: [], br: {}, dr: {}, ti: 0, gt: 0, run: 0, rt: 0, hop: 0, was: false, leap: null, tap: askTap('eagle', Y.lip), zone: ZONE[0] };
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
  const GU = GUSTS[LARCH.gust];
  Y.gusts.forEach(([y0, y1, dir, k, pk = 0.5], i) => S.gusts.push(GU && FLAGS.wind[i] ? { y0, y1: FLAGS.wind[i][2] + GU.past, pk: GU.pk, dir, k: GU.k } : { y0, y1, pk, dir, k }));
  S.ramps.push({ x: Y.small[0], y: Y.small[1], half: Y.small[2], air: 0.55, roll: true });
  S.ramps.push({ x: Y.hop[0], y: Y.hop[1], half: Y.hop[2], air: STREAM.hop, roll: true, hop: true });
  S.ramps.push({ x: 50, y: Y.lip, half: Y.ramp, air: SHORT, roll: true, lip: true });
  for (const [x, y, , k, slim = 1] of Y.trees) if (x > -4 && x < 104 && y > 8 && k >= 0.8) S.obs.push({ x, y, r: r1(2.1 * k * (slim < 1 ? 0.7 : 1)), kind: 'tree', edge: 1 });
  S.obs.sort((a, b) => a.y - b.y);
}
const board = S => { const W = S.world; W.hands = 1; W.fly = { at: W.tap.at, vx: S.vx * 0.5, surge: 0, n: 0, row: 0, got: W.gold, j: 0, hit: -1 }; };
export function step(S, dt, ev) {
  const W = S.world, Y = LAYOUT;
  if (!S.started || S.ended) return;
  const flying = S.air > 0, down = S.down > 0, T = Y.trees;
  if (down && !W.was) { W.gold = Math.floor(W.gold * 5) / 10; W.ev.push([S.time, 'l', r1(S.x), r1(S.y)]);
    if (S.fall && S.fall.what === 'creek' && S.y > W.lip) { W.lift = S.time; S.fall.t = LIFT[0]; S.fall.up = LIFT[1]; S.down = LIFT[0] + LIFT[1]; S.fall.climb = (S.fall.climb ?? S.y) + LIFT[2]; S.rise = 50; W.ev.push([S.time, 'c']); }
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
  const q = clamp(W.gold / FULL3, 0, 1), lip = S.ramps.find(r => r.lip);
  if (lip && !lip.used && S.y < lip.y) { W.zone = lerp(ZONE[0], ZONE[1], q) * LARCH.zone; W.off = S.x - 50 + S.vx * FLY.skew; W.on = Math.abs(W.off) <= W.zone; lip.air = W.on && W.tap.t != null ? FLY.air : SHORT; }
  if (!W.leap && S.y >= W.lip) {
    W.leap = flying ? (W.tap.t == null ? 'over' : W.on ? 'ride' : 'wing') : 'creek'; W.rx = S.x; W.side = Math.sign(W.off) || 1; W.ev.push([S.time, W.leap]);
    if (W.leap === 'ride') board(S);
    if (W.leap !== 'over') tapSettled(S);
    else S.air = S.flight.air = W.air = Math.max(S.air, (Y.creeks.at(-1).y + Y.creeks.at(-1).h + 8 - S.y) / Math.max(20, S.speed));
  }
  if (W.leap === 'over' && !W.past && (W.tap.t != null || S.time - W.tap.at > W.tap.late)) {
    W.past = true; tapSettled(S);
    if (W.tap.t != null && W.on && flying) { W.leap = 'ride'; board(S); W.ev.push([S.time, 'ride']); }
  }
  if (W.leap === 'wing' && flying && S.y >= W.lip) { W.rx += W.side * 9 * dt; S.x = S.tx = W.rx; S.vx = 0; }
  const F = W.fly, G = Y.giants || [];
  if (F && flying && !F.end && !F.down) {
    F.vx += clamp((S.tx - S.x) * FLY.turn - F.vx, -FLY.grip * dt, FLY.grip * dt); F.vx = clamp(F.vx, -FLY.maxv, FLY.maxv);
    let x = clamp(S.x + F.vx * dt, 6, 94);
    for (let j = Math.max(0, F.j - 1); j < G.length && j < F.j + 2; j++) {
      const [gx, sd, gy] = G[j], dy = (gy - S.y) / FLY.long[gy > S.y ? 0 : 1]; if (Math.abs(dy) >= 1) continue;
      const r = FLY.body * (1 - dy * dy), d = x - gx;
      if (Math.abs(d) < r) { const side = Math.sign(S.x - gx) || Math.sign(d) || sd; x = gx + side * r; if (j >= F.j && (S.tx - gx) * side < FLY.ask) F.hit = j; F.vx = clamp((x - S.x) / Math.max(dt, 1e-3), -FLY.maxv, FLY.maxv); }
    }
    S.x = x; S.vx = 0; if (S.x <= 6 || S.x >= 94) F.vx = 0;
    F.surge = Math.max(0, F.surge - 12 * dt);
    S.speed += (FLY.v + FLY.more * F.row + F.surge - S.speed) * Math.min(1, dt * 2.4);
    if (F.j > 0) W.gold = Math.max(0, W.gold - FLY.burn * dt);
    if (F.j < G.length && S.y >= G[F.j][2]) {
      const j = F.j++, [gx, sd] = G[j], d = (S.x - gx) * sd;
      if (d > 0 && d <= FLY.reach && F.hit !== j) { W.gold = Math.min(FULL3, W.gold + FLY.comb); F.surge = FLY.surge; F.n++; F.row++; W.ev.push([S.time, 'k', j]); }
      else { F.row = 0; if (F.hit === j) W.ev.push([S.time, 'h', j]); }
      if (F.j >= G.length || (FLY.early && W.gold < FLY.burn * FLY.gap / FLY.v)) {
        const last = F.j >= G.length, all = F.all = !!FLY.on && F.n === G.length; if (all) W.ev.push([S.time, 'a']);
        F.down = S.time; F.h = 1; F.d = [S.x, S.y, last ? 50 : 50 + sd * FLY.lane, last ? (all ? Y.fin - FLY.on : Y.down) : S.y + FLY.glide, sd * 2.6];
        W.ev.push([S.time, 'e']);
      }
    }
    if (S.flight) { S.flight.air = FLY.air; S.air = FLY.air / 2; }
  } else if (F && flying && !F.end) {
    const [x0, y0, x1, y1] = F.d, p = clamp((S.y - y0) / (y1 - y0), 0, 1), was = S.x;
    F.h = (1 - p ** 1.4) ** 1.8; S.x += clamp(x0 + (x1 - x0) * ss((p - 0.3) / 0.7) + F.d[4] * Math.sin(Math.PI * clamp(p / 0.6, 0, 1)) - S.x, -70 * dt, 70 * dt); F.vx = (S.x - was) / Math.max(dt, 1e-3); S.vx = 0; S.tx = S.x; F.surge = 0;
    S.speed += (Math.min(S.speed, F.all ? FLY.v + FLY.more * F.row : FLY.v) - S.speed) * Math.min(1, dt * 2);
    if (S.flight) { S.flight.air = FLY.air; S.air = p >= 1 ? 1e-4 : Math.max(1e-4, (FLY.air / Math.PI) * Math.asin(clamp(F.h, 0, 1))); }
  }
  if (F && !flying && !F.end) { F.end = S.time; F.y = S.y; S.vx = 0; S.tx = S.x; S.landAt = null; if (ev) for (const e of ev) if (e.land) { e.soft = true; e.hard = 0; } W.ev.push([S.time, 's']); }
  W.top = S.y > W.lip + 70 && S.y < Y.fin - 30 ? MEADOW : 1 + STREAM.top * W.run;
  if (W.leap === 'wing' && !W.tip && !flying && S.y > W.lip + 12) { W.tip = S.time + TIPPED[1]; S.speed *= 0.45; W.ev.push([S.time, 't']); }
  if (W.tip && S.time < W.tip && S.speed > TIPPED[0]) S.speed = TIPPED[0];
}
const burst = (R, x, y, n, k) => { for (let i = 0; i < n; i++) { const h = hash(R.n * 1.3 + i * 3.7), h2 = hash(R.n * 0.7 + i * 7.9), a = h * 6.283; R.spray.push([x + Math.cos(a) * 1.6, y + Math.sin(a), R.t + 0.06 * h2, Math.cos(a) * (8 + 20 * h2) * k, 34 * k + Math.sin(a) * 16 * k, (16 + 22 * hash(i * 2.9 + R.n)) * k, 0.7 + 0.5 * h2, i % 5]); } };
const goldFrom = (R, t, x, y, n, seed, wide = 9, tall = 17) => {
  for (let j = 0; j < n; j++) { const h = hash(seed * 31 + j * 7.7); R.gold.push({ at: t, x: x + (h - 0.5) * wide, y: y - 3 - tall * hash(j * 3 + seed), lag: 0.06 + 1.1 * Math.pow(hash(j * 11 + seed * 3), 1.25), off: (hash(j * 13 + seed) - 0.5) * 2, ph: hash(j * 17 + seed) * 6.28, c: Math.floor(hash(j * 19 + seed) * 5), go: 0.5 + 0.7 * hash(j * 23 + seed) }); }
  if (R.gold.length > 900) R.gold.splice(0, R.gold.length - 900);
};
const PER = 36, CAP = PER * FULL3, TAIL = 1.05, lagOf = i => 0.07 + TAIL * Math.pow(Math.min(1, (i + 0.5) / CAP), 0.9);
const LINE_KEY = 'way:larches';
let LAST_LINE, NEXT_LINE; const lastLine = () => (LAST_LINE === undefined ? (LAST_LINE = store.get(LINE_KEY)) : LAST_LINE);
function larchSee(S, R) {
  const W = S.world, E = W.ev, P = R.path, T = LAYOUT.trees, snd = f => { try { f(); } catch {  } };
  if (!P.length || R.t > P[P.length - 1][2]) { P.push([R.x, R.y, R.t]); if (P.length > 190) P.shift(); }
  if (S.started && !(S.down > 0) && R.y > 0) R.line[Math.floor(R.y / 16)] = Math.round(R.x * 10) / 10;
  if (R.seen > E.length) R.seen = 0;
  for (; R.seen < E.length; R.seen++) {
    const [t, k, a, b] = E[R.seen], n = Math.round(W.gold);
    if (k === 'b') { const [x, y] = T[a]; R.brush.set(a, R.now); goldFrom(R, R.t, x, y, Math.round(b * PER), a); snd(() => { play('mist', { gain: 0.8, rate: 1.7 + 0.3 * hash(a) }); chime('medal', { gain: 0.34, rate: 0.5 * 2 ** (NOTES[Math.min(NOTES.length - 1, n >> 1)] / 12), lp: 5200 }); }); }
    else if (k === 'y') { R.brush.set(a, R.now); snd(() => { play('mist', { gain: 1, rate: 1.1 }); play('silk', { gain: 1.2, rate: 0.8, lp: 1800 }); }); }
    else if (k === 'g') { goldFrom(R, R.t, R.x - 16 * Math.sign(gustAt(S) || 1), R.y + 6, PER / 4, R.seen, 22, 6); snd(() => play('mist', { gain: 0.45, rate: 2.1 })); }
    else if (k === 'd') { const [x, y] = LAYOUT.drifts[a]; goldFrom(R, R.t, x, y + 6, 2 * PER, a + 50, 16, 9); snd(() => { play('mist', { gain: 1, rate: 1.4 }); chime('medal', { gain: 0.4, rate: 0.5 * 2 ** (NOTES[Math.min(NOTES.length - 1, n >> 1)] / 12), lp: 5200 }); }); }
    else if (k === 'n') { if (W.run > 0.2) snd(() => play('mist', { gain: 0.25 + 0.35 * W.run, rate: 1.7 + 0.7 * W.run })); }
    else if (k === 'u') { goldFrom(R, R.t, R.x, R.y, PER / 2, R.seen, 8, 2); snd(() => { chime('medal', { gain: 0.3 + 0.05 * a, rate: 0.75 * 2 ** (NOTES[Math.min(4, a)] / 12), lp: 5600 }); if (a >= 4) for (const [i, q] of [1, 1.26, 1.5].entries()) chime('medal', { delay: 0.09 + i * 0.09, gain: 0.36, rate: q, lp: 6000 }); }); if (a >= 4) burst(R, R.x, R.y, 46, 1); }
    else if (k === 'j') { burst(R, R.x, LAYOUT.hop[1], 70, 1.25); snd(() => { play('mist', { gain: 1, rate: 1.2 }); play('silk', { gain: 1.1, rate: 0.7, lp: 1600 }); }); }
    else if (k === 'o') { burst(R, R.x, R.y, 54, 0.9); snd(() => play('mist', { gain: 0.9, rate: 0.95 })); }
    else if (k === 'l') {
      const keep = Math.ceil(R.gold.length / 2), ci = S.fall && S.fall.what === 'creek' ? (S.creeks || []).findIndex(c => Math.abs(creekY(c, a) - b) < c.h + 14) : -1, lost = R.gold.splice(keep);
      lost.forEach((q, j) => {
        const [ox, oy] = pathAt(P, R.t - lagOf(keep + j)), h1 = hash(q.ph), h2 = hash(q.ph * 3), h3 = hash(q.ph * 7);
        if (ci >= 0) R.fallen.push([a + (h1 - 0.5) * 30, (h2 - 0.5) * S.creeks[ci].h * 0.9 - 3, q.ph, q.c, R.t + 0.35 + 0.45 * h3, ox, oy, R.t, ci, 8 + 9 * h1]);
        else R.fallen.push([a + (h1 - 0.5) * 30 + q.off * 4, b + 5 + (h2 - 0.5) * 24, q.ph, q.c, R.t + 0.4 + 0.6 * h3, ox, oy, R.t]);
      });
      if (R.fallen.length > 1400) R.fallen.splice(0, R.fallen.length - 1400);
      if (lost.length) snd(() => { play('mist', { gain: 1, rate: 0.8 }); for (const [i, r] of [1.5, 1.19, 0.94, 0.75, 0.56].entries()) chime('medal', { delay: 0.05 + i * 0.075, gain: 0.44 - i * 0.05, rate: r, lp: 4200 }); });
    }
    else if (k === 'k') { R.brush.set(giantTrees()[a], R.now); const m = S.world.fly ? S.world.fly.row || 1 : 1; R.pops.push([a, R.t, m]); snd(() => { play('mist', { gain: 0.9, rate: 1.9 }); chime('medal', { gain: 0.42, rate: 2 ** (NOTES[Math.min(NOTES.length - 1, 3 + m)] / 12), lp: 6000 }); if (m > 1) chime('medal', { delay: 0.08, gain: 0.3, rate: 2 ** (NOTES[Math.min(NOTES.length - 1, 5 + m)] / 12), lp: 6400 }); play('silk', { gain: 1.3 + 0.1 * m, rate: 0.5 + 0.03 * m, lp: 1300 }); }); }
    else if (k === 'h') { R.brush.set(giantTrees()[a], R.now); snd(() => play('mist', { gain: 0.9, rate: 0.7 })); }
    else if (k === 'a') snd(() => { for (const [i, q] of [1, 1.26, 1.5, 2, 2.52].entries()) chime('medal', { delay: 0.2 + i * 0.1, gain: 0.46, rate: q, lp: 6400 }); });
    else if (k === 's') snd(() => play('mist', { gain: 0.5, rate: 1.3 }));
    else if (k === 'e') snd(() => play('silk', { gain: 1.2, rate: 0.38, lp: 1000 }));
    else if (k === 'ride') snd(() => { const to = LEAP.land - Math.max(0, S.world.tap.t); play('mist', { delay: to - 0.03, gain: 1.1, rate: 0.6, lp: 1800 }); play('silk', { delay: to, gain: 1, rate: 0.5, lp: 900 }); for (const [i, r] of [1, 1.26, 1.5, 2].entries()) chime('medal', { delay: to + 0.06 + i * 0.12, gain: 0.5, rate: r, lp: 6000 }); });
    else if (k === 'wing' || k === 't') snd(() => play('silk', { gain: 1.4, rate: 0.6, lp: 1400 }));
    else if (k === 'f') { R.ford = [R.t, R.x, R.y]; snd(() => { play('splash1', { gain: 0.5, rate: 1.25 }); play('carvewater', { gain: 0.7, rate: 1.1, delay: 0.05 }); }); }
    else if (k === 'c') snd(() => { play('silk', { delay: 0.5, gain: 1.5, rate: 0.5, lp: 1200 }); play('silk', { delay: 1.0, gain: 1.5, rate: 0.55, lp: 1200 }); for (const [i, q] of [0.75, 1, 1.26].entries()) chime('medal', { delay: 0.9 + i * 0.16, gain: 0.4, rate: q, lp: 5200 }); });
  }
  R.got = W.gold; R.sf += R.dt * (24 + 46 * W.run);
  if (W.run > 0.05 && !(S.air > 0) && !(S.down > 0) && R.dt > 0) for (let i = 0, n = 1 + Math.round(3.4 * W.run); i < n; i++) {
    const h = hash(R.n * 2.1 + i * 5.3), h2 = hash(R.n * 3.9 + i * 1.7), sd = (R.n + i) % 2 ? 1 : -1, k = 0.45 + 0.75 * W.run; R.spray.push([R.x + sd * (0.8 + 0.8 * h), R.y - 2 * h2, R.t, sd * (5 + 17 * h) * k + 0.3 * S.vx, S.speed * (0.25 + 0.3 * h2), (9 + 17 * h2) * k, 0.55 + 0.35 * h, (R.n + i) % 5]); }
  if (R.spray.length) { R.spray = R.spray.filter(q => { if (R.t < q[2] + q[6]) return true; if (hash(q[2] * 91 + q[3]) < 0.4) R.fallen.push([q[0] + q[3] * q[6] * 0.8, q[1] + q[4] * q[6], q[3], q[7], R.t, 0, 0, null]); return false; }); if (R.fallen.length > 1400) R.fallen.splice(0, R.fallen.length - 1400); }
  { const d = Math.min(...(S.creeks || []).map(c => Math.abs(c.y - R.y - 20))), k = S.started && !S.ended ? clamp(1 - d / 190, 0, 1) ** 1.5 : 0; if (k > 0.004) snd(() => loopAt('brook', k, 1500 + 5500 * k, 0.4)); }
  if (W.fly && !W.fly.end && S.air > 0 && R.B && R.dt > 0) {
    const hi = up(S), span = 30 * R.B.k;
    for (let j = 0; j < 2; j++) { const h = hash(R.n * 3.3 + j * 7.1), h2 = hash(R.n * 5.7 + j), sd = j ? 1 : -1; R.fallen.push([R.x + sd * (5 + span * h) + 0.3 * hi, R.y + 4 + 14 * h2, h * 6.28, Math.floor(h2 * 5), R.t + 0.5 + 0.5 * h2, R.x + sd * (5 + span * h), R.y - hi + 3, R.t]); }
    if (R.fallen.length > 1400) R.fallen.splice(0, R.fallen.length - 1400);
  }
  if ((S.ended || R.y > LAYOUT.fin) && !R.kept && !S.practice) { R.kept = true; const L = []; for (let i = 0; i < R.line.length; i++) L.push(R.line[i] ?? null); store.set(LINE_KEY, L); NEXT_LINE = L; }
  SHADOWS.forEach(([y], i) => { if (R.sh[i] == null && S.started && R.y > y && R.y < y + 60) { R.sh[i] = R.t; snd(() => play('silk', { gain: 1.1, rate: 0.36, lp: 900 })); } });
}
const SHADOWS = [[520, 1], [1905, -1]];
const sheet = () => (typeof document === 'undefined' ? null : Object.assign(document.createElement('canvas'), { width: 300, height: 186 }));
let cast3 = null;
function larchGround(g, S, R, sx, sy, u, top, bottom) {
  goldStep(S, R);
  streamRuns(g, S, R, sx, sy, u, top, bottom); if (LIVE.glint) snowGlints(g, art(), R.now, sx, sy, u, top, bottom);
  const L = lastLine();
  if (L && L.length > 8) keep(() => {
    g.save(); g.lineCap = 'round'; g.lineWidth = 0.42 * u; g.strokeStyle = 'rgba(233,172,60,.5)'; g.beginPath();
    for (let i = Math.max(1, Math.floor(top / 16) - 1); i < L.length && i * 16 < bottom + 16; i++) { const a = L[i - 1], b = L[i]; if (a == null || b == null) continue; const y0 = (i - 1) * 16 + 8, mx = (a + b) / 2; g.moveTo(sx(a + (b - a) * 0.15), sy(y0 + 2.4)); g.lineTo(sx(mx + (b - a) * 0.1), sy(y0 + 9.6)); }
    g.stroke(); g.restore();
  }, null, []);
  if (R.fallen.length) keep(() => {
    g.save(); g.lineCap = 'round'; g.lineWidth = 0.36 * u;
    for (let c = 0; c < 5; c++) {
      g.strokeStyle = GOLDS[c]; g.beginPath();
      for (const [x, y, a, cc, at, , , , ci, vx] of R.fallen) {
        if (cc !== c || R.t < at) continue;
        if (ci != null) { const e = R.t - at, fx = x + vx * e, fy = creekY(S.creeks[ci], fx) + y; if (e > 6 || fx > 106 || fy < top - 2 || fy > bottom + 2) continue; const w = a + e * 0.8; g.moveTo(sx(fx), sy(fy + 0.3 * Math.sin(e * 3 + a))); g.lineTo(sx(fx + Math.cos(w) * 1.5), sy(fy + Math.sin(w) * 0.8)); continue; }
        if (y < top - 2 || y > bottom + 2) continue;
        g.moveTo(sx(x), sy(y)); g.lineTo(sx(x + Math.cos(a) * 1.5), sy(y + Math.sin(a)));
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
    const x = lerp(dir > 0 ? -70 : 170, dir > 0 ? 170 : -70, e), y = R.y - 40 + 190 * e, s = 1.7;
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
    const k = (R.t - ts) / (at - ts), ty = ci != null ? creekY(S.creeks[ci], x) + y : y, px = lerp(ox, x, 1 - (1 - k) ** 2), py = lerp(oy, ty, k * k) - 9 * Math.sin(Math.PI * k) * (0.4 + hash(a)), w = a + k * 11 * (hash(a * 3) - 0.5);
    if (py < top - 4 || py > bottom + 4) continue;
    lines[c].push(px - Math.cos(w) * 1.2, py - Math.sin(w) * 1.2, px + Math.cos(w) * 1.2, py + Math.sin(w) * 1.2);
  }
  const B = R.B, G = LAYOUT.giants || [];
  for (const [j, t0, m = 1] of R.pops) {
    const e = (R.t - t0) / 0.6; if (e >= 1 || !B || !G[j]) continue;
    const [gx, sd, gy] = G[j];
    for (let n = 0; n < 54 + 34 * m; n++) { const h = hash(j * 7 + n * 3.1), h2 = hash(n * 5.3 + j), q = clamp(e * 1.5 - 0.5 * h, 0, 1); if (q <= 0 || q >= 1) continue; const k = ss(q), px = lerp(gx + sd * (1 + 5 * h), B.x + (h2 - 0.5) * 16, k), py = lerp(gy - FLY.high - 12 + 26 * h2, B.low + 8 * h, k) - 5 * Math.sin(Math.PI * k), w = h * 6.28 + q * 8; lines[n % 5].push(px - Math.cos(w) * 1.3, py - Math.sin(w) * 1.3, px + Math.cos(w) * 1.3, py + Math.sin(w) * 1.3); }
  }
  if (R.pops.length && R.t - R.pops[0][1] > 1) R.pops.shift();
  goldLines(g, lines, sx, sy, u);
}
const goldLines = (g, lines, sx, sy, u) => { if (lines.some(b => b.length)) keep(() => {
  g.save(); g.lineCap = 'round'; g.lineWidth = 0.46 * u;
  for (let c = 0; c < 5; c++) { const b = lines[c]; if (!b.length) continue; g.strokeStyle = GOLDS[c]; g.beginPath(); for (let i = 0; i < b.length; i += 4) { g.moveTo(sx(b[i]), sy(b[i + 1])); g.lineTo(sx(b[i + 2]), sy(b[i + 3])); } g.stroke(); }
  g.restore();
}, null, []); };
function sprayAir(g, R, sx, sy, u, top, bottom) {
  const lines = [[], [], [], [], []];
  for (const [x, y, t0, vx, vy, vz, life, c] of R.spray) {
    const e = R.t - t0; if (e < 0 || e > life) continue; const z = Math.max(0, vz * e * (1 - e / life)), px = x + vx * e * (1 - 0.25 * e / life), py = y + vy * e - z, w = vx + e * (9 + 0.4 * vz); if (py < top - 4 || py > bottom + 4) continue;
    lines[c].push(px - Math.cos(w), py - Math.sin(w), px + Math.cos(w), py + Math.sin(w));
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
        const x0 = sx(x - l * dir), yA = sy(y - 0.16 * l - 0.6), x1 = sx(x + l * 0.3 * dir), yB = sy(y + 0.05 * l - 0.6), gr = g.createLinearGradient(x0, yA, x1, yB);
        const w = (0.9 + 1.3 * hash(i * 6.7)) * u, bend = 1.2 * Math.sin(q * 11 + i), ds = 2.4 * u;
        for (const lit of [0, 1]) {
          const o = lit ? 0 : ds, G = g.createLinearGradient(x0 + o, yA + o * 0.7, x1 + o, yB + o * 0.7), col = lit ? '255,255,255' : '58,84,150', k = lit ? a : a * 0.34;
          G.addColorStop(0, `rgba(${col},0)`); G.addColorStop(0.7, `rgba(${col},${k.toFixed(3)})`); G.addColorStop(1, `rgba(${col},0)`);
          g.strokeStyle = G; g.lineWidth = lit ? w : w * 1.5; g.beginPath(); g.moveTo(x0 + o, yA + o * 0.7); g.quadraticCurveTo(sx(x - l * 0.3 * dir) + o, sy(y - 0.16 * l * 0.2 - 0.6 + bend) + o * 0.7, x1 + o, yB + o * 0.7); g.stroke();
        }
      }
      for (let c = more ? -1 : 0; c < 3; c++) {
        const sh = c < 0;
        g.strokeStyle = sh ? 'rgba(46,66,120,0.2)' : GOLDS[c + 2]; g.lineWidth = (sh ? 0.5 : (0.34 + 0.08 * c) * (more ? 1.25 : 1)) * u; g.beginPath();
        for (let i = sh ? 0 : c; i < 150; i += sh ? 1 : 3) {
          const h = hash(i * 3.1 + y0), v = 62 + 40 * hash(i * 5.3), q = ((R.t * v / 150 + hash(i * 7.7 + y0)) % 1 + 1) % 1, x = dir > 0 ? -20 + 140 * q : 120 - 140 * q, mid = Math.sin(Math.PI * clamp((h * 1.2 - 0.1), 0, 1));
          const y = y0 + 6 + (y1 - y0 - 12) * h + (x - 50) * 0.16 * dir + 2.5 * Math.sin(q * 9 + i), a = 0.16 * dir + 0.5 * Math.sin(q * 14 + i * 2), l = (1.3 + mid) * (more ? 1.7 : 1), up = sh ? 0 : 3 + 3 * mid, ox = sh ? (3 + 3 * mid) * 0.9 : 0, oy = sh ? (3 + 3 * mid) * 0.5 : 0;
          g.moveTo(sx(x + ox - Math.cos(a) * l), sy(y + oy - Math.sin(a) * l * dir - up)); g.lineTo(sx(x + ox + Math.cos(a) * l), sy(y + oy + Math.sin(a) * l * dir - up));
        }
        g.stroke();
      }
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
function streamThings(S, R, out, sx, sy, u, top, bottom) {
  const F = S.world.fly; if (!F || F.end || !LAYOUT.sky) return;
  const show = ss((S.time - F.at - 0.2) / 0.6) * (F.down ? 1 - ss((S.time - F.down) / 0.4) : 1); if (show <= 0.01) return;
  const H = FLY.high, y0 = Math.max(R.y + 24, LAYOUT.lip + 60), y1 = Math.min(R.y + 200, LAYOUT.down - 30), t = R.t, L = 24;
  for (let a = Math.floor(y0 / L) * L; a < y1; a += L) {
    out.push({ y: a + L / 2, real: g => keep(() => {
      g.lineCap = 'round'; g.lineJoin = 'round';
      const far = (1 - 0.5 * ss((a - R.y - 60) / 110)) * ss((a + L - y0) / 30);
      g.strokeStyle = '#f0a630'; g.globalAlpha = show * 0.16 * far; g.lineWidth = 5.5 * u; g.beginPath();
      for (let fy = Math.max(a, y0); fy <= Math.min(a + L, y1) + 0.01; fy += 4) { const X = sx(skyX(fy)), Yy = sy(fy - H); if (fy <= Math.max(a, y0)) g.moveTo(X, Yy); else g.lineTo(X, Yy); }
      g.stroke(); g.lineWidth = 0.5 * u;
      for (let c = 0; c < 3; c++) {
        g.strokeStyle = GOLDS[c + 1]; g.globalAlpha = show * far; g.beginPath();
        for (let i = c; i < 48; i += 3) {
          const h = hash(a * 0.37 + i * 1.7), h2 = hash(a * 0.11 + i * 3.3), fy = a + ((h * L + t * 30) % L); if (fy < y0 || fy > y1) continue;
          const x = skyX(fy) + (h2 - 0.5) * 6 + 1.2 * Math.sin(t * 2.3 + i), py = fy - H + (hash(i * 5.1 + a) - 0.5) * 5, tx = (skyX(fy + 3) - skyX(fy - 3)) / 6, l = 1.2 + 1.5 * h2;
          g.moveTo(sx(x - tx * l), sy(py - l)); g.lineTo(sx(x + tx * l), sy(py + l));
        }
        g.stroke();
      }
      g.globalAlpha = 1;
    }, null, []) });
  }
}
function runOf(S, o, anew) {
  const t = (S.time || 0) + (o && o.stop ? o.stop.t : 0);
  let R = RUNS.get(S);
  if (!R || t < R.t - 0.05) {
    const W = S.world;
    if (NEXT_LINE) { LAST_LINE = NEXT_LINE; NEXT_LINE = null; }
    RUNS.set(S, R = { t, dt: 0, lift: new Map(), brush: new Map(), veil: new Map(), gold: [], path: [], got: W.gold, said: {}, seen: W.ev.length, fallen: [], line: [], sh: [], pops: [], spray: [], sf: 0 });
    if (W.gold > 0) goldFrom(R, t - 2, S.x, S.y, Math.min(CAP, Math.round(W.gold * PER)), 3, 2, 2);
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
  wingsGround(g, S, R, sx, sy, u, top, bottom); g.restore();
}

const drawSpr = (g, s, u, k) => g.drawImage(s.im, s.x * k * u, s.y * k * u, s.w * k * u, s.h * k * u);
const onSnow = (S, o) => o.y < S.world.lip - 215;
const goldTrail = (g, S, R, sx, sy, u, top, bottom) => { goldAir(g, S, R, sx, sy, u); sprayAir(g, R, sx, sy, u, top, bottom); };
const hides = (s, x, y, k, slim, px, py) => { const [d, v] = seenOn(x, y, px, py - 3, TALL), h = -s.y * k; return v < -1.5 && v > -h * 0.97 && Math.abs(d) < s.w * k * slim * 0.5 * (1 + v / h) + 1.5; };
const OUTER = LAYOUT.trees.filter(([x, y]) => y > LAYOUT.lip - 60 && (x < 8 || x > 92)).map(([x, y, v, k]) => [x + (x < 8 ? -14 : 14), y + 3, v, k]);
export function things(S, o, u, sx, sy, top, bottom, w, h) {
  const R = runOf(S, o), A = art(), out = [], T = LAYOUT.trees;
  if (onSnow(S, o)) out.push({ y: o.y - 0.03, real: g => goldTrail(g, S, R, sx, sy, u, top, bottom) });
  const live = !o.calm, t = R.now, far = LOOK.eye ? rise(S, o).nought : 0;
  for (let i = far > 3 ? -OUTER.length : 0; i < T.length; i++) {
    const [x, y, v, k, slim = 1] = i < 0 ? OUTER[-1 - i] : T[i];
    if (y < top - 3 - far || y > bottom + 36 + far) continue;
    const s = A.s['t' + v], bare0 = A.s['b' + v];
    if (!s) continue;
    const hid = LOOK.eye && far < 3 && y > S.y && y < S.y + 60 && !(S.air > 0) && [0, 0.09, 0.18].some(q => hides(s, x, y, k, slim, S.x + S.vx * q, S.y + S.speed * q)), veil = clamp((R.veil.get(i) || 0) + (hid ? 8 : -5) * R.dt, 0, 1); if (veil) R.veil.set(i, veil); else R.veil.delete(i);
    out.push({ y, real: h => through(h, sx(S.x), sy(S.y - 3), 8 * u, 0.85 * ss(veil), g => {
      const up = !!LOOK.eye, [fx, fy] = seenAt(x, y, 0), X = sx(fx), Y = sy(fy), tree = up ? s => standUp(g, { im: s.im, x: s.x * k * slim, y: s.y * k, w: s.w * k * slim, h: s.h * k }, x, y, u, sx, sy, 0, live ? TALL : TALL0, v < 11 ? 1 : 3) : s => drawSpr(g, s, u, k);
      g.translate(X, Y); if (live && !up) lean(g, X, Y, w, h);
      if (live) { const wv = Math.max(0, Math.sin(t * 0.55 - y * 0.012 + x * 0.02)) ** 3; g.transform(1, 0, (0.012 + 0.03 * wv) * Math.sin(t * 1.3 + x * 0.3 + y * 0.05) - 0.02 * wv, 1, 0, 0); }
      const bt = R.brush.get(i), be = bt == null ? 9 : t - bt; if (be < 1.6) g.transform(1, 0, 0.075 * Math.sin(be * 21) * Math.exp(-be * 2.6), 1, 0, 0);
      if (up) g.translate(-X, -Y); else if (slim !== 1) g.scale(slim, 1);
      const bare = v < 8 ? Math.max(bareOf(R, i), be < 9 ? 0.75 * ss(be / 1.1) : 0) : 0;
      if (bare < 1) { g.globalAlpha = bare > 0 ? 1 - bare * bare : 1; tree(s); }
      if (bare > 0) { g.globalAlpha = Math.min(1, bare * 1.6); if (bare0) tree(bare0); }
      g.globalAlpha = 1;
    }) });
  }
  if (seen(R, top, bottom)) { const at = R.stag, x = LAYOUT.stag[0] + (at.go == null ? 0 : Math.max(0, R.t - at.go - 0.5) * 22.8), y = LAYOUT.stag[1] - (x - LAYOUT.stag[0]) * 0.1; out.push({ y, real: g => stagThing(g, A.s.stag, at, R.t, LAYOUT.stag, sx, sy, u, keep, ss((x - 70) / 12)) }); }
  if (S.world.leap === 'over' && R.shows) out.push({ y: R.B.y, real: g => wingsAir(g, S, R, sx, sy, u) });
  streamThings(S, R, out, sx, sy, u, top, bottom);
  return out;
}
export function carried(S) {
  const W = S.world, f = S.fall; if (W.lift == null || !(S.down > 0) || !f) return 0;
  const p = clamp((S.time - f.at - f.t) / f.up, 0, 1);
  return LIFT[3] * ss(p / 0.3) * (1 - ss((p - 0.7) / 0.3));
}
export const under = S => (S.world.fly && !S.world.fly.end ? 5 : 60);
const justDown = S => !!(S.world.fly && S.world.fly.end && S.time - S.world.fly.end < 0.7);
export const over = S => ((S.air > 0 && S.y > S.world.lip - 2) || justDown(S) ? under(S) + (S.world.fly ? 2 : 30) : 0);
export const BANK = { deep: 0.76, push: 35, over: 0.5, hold: 0.12, most: 0.76 };
export function leanTo(b, vx, dt) {
  b.slow = b.slow == null ? vx : b.slow + (vx - b.slow) * (1 - Math.exp(-dt / BANK.over));
  return clamp(BANK.deep * Math.tanh((vx - b.slow) / BANK.push) + BANK.hold * vx / 62, -BANK.most, BANK.most);
}
export const LEAP = { land: 0.76, from: -0.62, ahead: 62, wait: 26, stand: 4.2, hop: 9.5, low: 4, meet: 9, sink: 6.5, climb: [0.24, 1.35], wing: 0.52 };
const sag = a => (a <= 0 ? 0 : (a / 0.16) * Math.exp(1 - a / 0.16));
const leapT = S => (S.world.fly || S.world.leap === 'over' ? tapClock(S) : S.world.leap === 'wing' ? SHORT - S.air : (S.y - S.world.lip) / Math.max(45, S.speed));
const backAt = t => { const a = t - LEAP.land; return a < 0 ? lerp(LEAP.low, LEAP.meet, ss((t - LEAP.from) / (LEAP.land - LEAP.from))) : LEAP.meet - LEAP.sink * sag(a) + (FLY.high - LEAP.meet) * ss((a - LEAP.climb[0]) / LEAP.climb[1]); };
const feetAt = t => { const q = t / LEAP.land; return q >= 1 ? backAt(t) : lerp(3, backAt(LEAP.land), q) + LEAP.hop * 4 * q * (1 - q); };
const jumpAt = (t, D) => { const q = clamp(t / D, 0, 1); return 3 * (1 - q) + 6.5 * 4 * q * (1 - q); };
const wingAt = t => (t < LEAP.wing ? lerp(3, 7, t / LEAP.wing) + 7 * 4 * (t / LEAP.wing) * (1 - t / LEAP.wing) : 7 * (1 - ((t - LEAP.wing) / Math.max(0.01, SHORT - LEAP.wing)) ** 2));
export const aloft = S => { const F = S.world.fly; if (!F || F.end || !(S.air > 0)) return 0; return F.down ? F.h ?? 1 : ss((S.time - F.at) / (LEAP.land + 1.5)); };
export const height = S => aloft(S) * FLY.high;
export const up = S => { const W = S.world, F = W.fly; if (!(S.air > 0) || S.y < W.lip) return 0; if (F) return F.end ? 0 : F.down ? (F.h ?? 1) * FLY.high : W.air ? lerp(jumpAt(leapT(S), W.air), feetAt(leapT(S)), ss((leapT(S) - W.tap.t) / (LEAP.land - W.tap.t))) : feetAt(leapT(S)); if (W.leap === 'over') return jumpAt(leapT(S), W.air); return W.leap === 'wing' ? Math.max(0, wingAt(leapT(S))) : 0; };
export function stance(S) {
  const W = S.world, F = W.fly; if (!(S.air > 0) || S.y < W.lip || !(F && !F.end || W.leap === 'wing' || W.leap === 'over')) return null;
  const t = leapT(S), over = W.leap === 'over', L = F ? LEAP.land : over ? W.air : LEAP.wing, q = clamp(t / L, 0, 1), a = t - L, hump = (x, c, w) => Math.max(0, 1 - ((x - c) / w) ** 2);
  if (a < 0 || over) return { cast: over, lift: 0.42 * Math.sin(Math.PI * q), ln: 0, trick: { ext: Math.max(hump(q, 0, 0.3), 0.75 * hump(q, 0.9, 0.3)), tuck: 0.5 * hump(q, 0.46, 0.32), arms: 0, spread: 0.3 * hump(q, 0.5, 0.45) } };
  if (!F) return { lift: 0, ln: W.side * ss(a / 0.12), trick: { absorb: 0.8 } };
  const load = Math.min(1, 1.15 * ss(a / 0.07) * Math.exp(-a * 3.2) + 0.5 * hump(a, 0.62, 0.36)), set = F.down ? ss((0.3 - (F.h ?? 1)) / 0.3) : 0;
  const ln = clamp(LEAN.get(S) ?? F.vx / 62, -1, 1);
  return { lift: 0, ln: 0.95 * ln, tip: 0.4 * ln, trick: { absorb: clamp(0.34 + 0.66 * load - 0.2 * set, 0, 1), mill: a < 0.75 ? { e: a, dir: 1, a: 0.5 * hump(a, 0.32, 0.36) } : null } };
}
export function air(g, S, o, u, sx, sy, top, bottom, under = false) {
  const R = runOf(S, o);
  if (under) { if (!onSnow(S, o)) goldTrail(g, S, R, sx, sy, u, top, bottom); }
  else { needlesAir(g, S, R, sx, sy, u, top, bottom); gustAir(g, S, R, sx, sy, u, top, bottom); spillAir(g, S, R, sx, sy, u, top, bottom); }
  if (S.y < S.world.lip) R.lx = R.x - 50;
  if (under === (over(S) > 0) && S.world.leap !== 'over') wingsAir(g, S, R, sx, sy, u);
  if (!under && (rideOn(S) || S.world.leap === 'over')) keep(() => leapOver(g, S, R, sx, sy, u), null, []);
}

const GOLDS = ['#8f5412', '#b8741a', '#d8962a', '#efb748', '#ffdf90'];
let NEEDLES = null;
function makeBird() {
  const N = []; let s = 7; const rnd = () => hash(s++ * 1.37);
  const feather = (side, x, y, a, L, w, lit, many) => {
    const n = Math.round(L * many);
    for (let i = 0; i < n; i++) {
      const t = (i + rnd()) / n, off = (rnd() - 0.5) * w * Math.sin(Math.PI * clamp(0.18 + 0.78 * t, 0, 1)), fx = x + Math.sin(a) * L * t + Math.cos(a) * off, fy = y - Math.cos(a) * L * t + Math.sin(a) * off;
      N.push({ x: side * fx, y: fy, a: side * (a + (off / w) * 0.5 + (rnd() - 0.5) * 0.24), l: 2.0 + 1.5 * rnd(), c: lit + (rnd() - 0.5) * 1.5 - (Math.abs(off) > w * 0.36 ? 0.9 : 0) });
    }
  };
  for (const sd of [-1, 1]) {
    for (let k = 0; k < 9; k++) { const q = k / 8; feather(sd, 21 + 8.5 * q, 7.5 - 1.2 * q, 0.3 + 1.12 * q, 17.5 - 2.5 * Math.abs(q - 0.6), 2.3, 1.5 + (k % 2) * 0.5, 2.5); }
    for (let k = 0; k < 11; k++) { const q = k / 10; feather(sd, 3 + 18 * q, 4.5 + 2.6 * q, 0.02 + 0.26 * q, 13.5 - 1.5 * q, 2.4, 1.9 + (k % 2) * 0.45, 2.0); }
    for (let k = 0; k < 12; k++) { const q = k / 11; feather(sd, 2.5 + 26 * q, 6.2 + 3.4 * Math.sin(q * 2.4), 0.08 + 0.75 * q * q, 7.4 - 2 * q, 2.6, 3.0, 2.2); }
    for (let k = 0; k < 11; k++) { const q = k / 10; feather(sd, 2 + 26 * q, 8.4 + 3.6 * Math.sin(q * 2.5), 0.2 + 0.8 * q * q, 4.2 - q, 2.6, 3.9, 2.5); }
  }
  for (let k = 0; k < 9; k++) { const q = (k - 4) / 4; feather(q < 0 ? -1 : 1, Math.abs(q) * 1.5, -8, Math.abs(q) * 0.52, 15 - 2.2 * Math.abs(q), 2.4, 1.7 + (k % 2) * 0.6, 2.2); }
  for (let i = 0; i < 330; i++) { const t = rnd(), v = (rnd() - 0.5) * 2, w = 4.1 * Math.sin(Math.PI * clamp(0.16 + 0.72 * t, 0, 1)), y = -9.5 + 24 * t; N.push({ x: v * w, y, a: v * 0.35 + (rnd() - 0.5) * 0.3, l: 1.8 + rnd(), c: 3.5 - 1.6 * Math.max(0, v) + (rnd() - 0.5) * 1.4 }); }
  for (let i = 0; i < 90; i++) { const t = rnd(), v = (rnd() - 0.5) * 2, w = 2.3 * Math.sqrt(Math.max(0, 1 - (t * 1.7 - 0.7) ** 2)); N.push({ x: v * w, y: 13 + 6 * t, a: v * 0.6, l: 1.3 + 0.6 * rnd(), c: 4.1 - 1.4 * Math.max(0, v) }); }
  for (let i = 0; i < 16; i++) N.push({ x: (rnd() - 0.5) * 0.9 * (1 - i / 16), y: 18.6 + 2.6 * (i / 16), a: 0, l: 1.4, c: 0 });
  const T = LAYOUT.trees.map((t, i) => [...t, i]).filter(t => t[2] < 8 && t[1] > LAYOUT.lip - 260 && t[1] < LAYOUT.lip - 88 && t[0] > -6 && t[0] < 106);
  N.sort((a, b) => Math.abs(a.x) + 14 * hash(a.y * 3) - Math.abs(b.x) - 14 * hash(b.y * 3));
  N.forEach((n, i) => { const t = T[Math.min(T.length - 1, Math.floor(i / N.length * T.length + (hash(i * 3.3) - 0.5) * 7 + 3)) % T.length] || T[0]; n.tree = t[4]; n.tx = t[0] + (hash(i * 5) - 0.5) * 7; n.ty = t[1] - 4 - 21 * hash(i * 7) * t[3]; n.late = 0.9 * hash(i * 9); n.dur = 1.35 + 0.75 * hash(i * 11); n.h = hash(i * 13); n.g = hash(i * 15); n.dx = -46 + 92 * hash(i * 17); n.dy = 150 * Math.pow(hash(i * 19), 0.8); });
  TREES = new Set(T.map(t => t[4]));
  return N;
}
let TREES = new Set();
const bareOf = (R, i) => { const at = R.lift.get(i); return at == null ? 0 : clamp((R.t - at) / 1.5, 0, 1); };
function wingsPose(S, R) {
  const W = S.world, y = R.y, lip = W.lip, dt = R.dt, F = W.fly && !W.fly.end && S.air > 0 ? W.fly : null, Fe = W.fly && W.fly.end ? W.fly : null, wing = W.leap === 'wing' && R.broke == null, past = W.leap === 'over';
  const kk = lerp(0.5, 0.78, goldOf(R)), low = ss((y - (lip - 60)) / 60), go = R.broke != null ? R.t - R.broke : 0, b = R.wb || (R.wb = { ph: 0, amp: 0.5, roll: 0, yaw: 0, dihedral: 0.1, load: 0, fold: 0, fan: 1, tail: 0, pitch: 0, head: 0, slow: null });
  const B = { k: kk, yaw: 0, roll: 0, x: 0, y: 0, h: 0, nod: 0 };
  const near = y > lip - 80 && R.broke == null && (!W.leap || F || wing || past), t = near ? leapT(S) : 0, left = past ? Math.max(0, t - TAP.late) : 0, a = t - (wing ? LEAP.wing : LEAP.land);
  let amp = 0.52, w = 4.7, dihedral = 0.06, load = 0.12, fan = 1, tail = 0, pitch = 0, roll = 0, yaw = 0, head = 0, quick = 5;
  if (W.lift != null && S.down > 0 && R.broke == null) {
    const e2 = S.time - W.lift, h = carried(S), gap = lerp(46, 14 * kk + 5, ss(e2 / LIFT[0]));
    R.bx += (R.x - R.bx) * Math.min(1, dt * 9); amp = 0.66; w = 8.6; dihedral = 0.16; fan = 1.35; tail = 0.3; load = 0.3 * ss((e2 - LIFT[0]) / 0.3);
    Object.assign(B, { x: R.bx, y, h: h + gap, hold: ss((e2 - LIFT[0] * 0.8) / 0.25), hx: R.x, hy: y - h });
  } else if (Fe || R.broke != null) {
    const te = Fe ? R.t - Fe.end : 0, lead = Fe ? (Fe.all ? 9 * ss(te / 0.3) + 105 * te : 7 * ss(te / 0.3) + 58 * (1 - (1 - clamp(te / 1.6, 0, 1)) ** 2)) : 0;
    const want = Fe ? lerp(R.x, skyX(y + lead), ss(te / 1.4)) : 50; R.bx = R.bx == null ? want : Fe ? want : R.bx + (want - R.bx) * Math.min(1, dt * 2.2);
    amp = R.broke != null ? 0.24 : lerp(0.72, 0.3, ss((te - 0.9) / 1.2)); w = 6.4; dihedral = 0.12;
    if (Fe) Object.assign(B, { x: R.bx, y: y - LEAP.stand * kk * (1 - ss(te / 0.4)) + lead, h: 2.6 + (Fe.all ? 60 * ss(te / 0.9) : 24 * ss((te - 0.1) / 1.5)) + (R.broke != null ? 26 * ss(go / 1.6) : 0) });
    else { const h = lerp(13, LEAP.low, low); Object.assign(B, { x: R.bx, y: y + 34 + go * 62 + h, h }); }
  } else {
    const tap = W.tap.t == null || past ? null : Math.max(LEAP.from, W.tap.t), c = near && tap != null ? clamp((t - tap) / ((wing ? LEAP.wing : LEAP.land) - tap), 0, 1) : 0, wait = lerp(LEAP.ahead, LEAP.wait, ss((t - LEAP.from) / (TAP.late - LEAP.from))) + 14 * left + 34 * left * left;
    const want = F ? R.x : past ? lerp(50, 50 + 1.12 * (skyX(y + wait + 3) - 50), ss(left / 0.7)) : wing || W.leap === 'creek' ? 50 : lerp(50, R.x, 0.12 * (1 - low));
    const bx = R.bx; R.bx = bx == null || (F && a >= 0) ? want : bx + (want - bx) * Math.min(1, dt * (F || left ? 10 : 4));
    const h = near ? (F && F.down ? Math.max(2.6, (F.h ?? 1) * FLY.high - 1) : backAt(wing || past ? Math.min(t, LEAP.land - 0.05) : t) - (t > LEAP.land && !past ? 0.8 : 0) + 34 * ss(left / 2.2)) : lerp(13, LEAP.low, low);
    const far = lerp(66, 57, ss((y - (lip - 330)) / 120)) + h, sd = wing ? W.side : 0;
    Object.assign(B, { x: R.bx, y: y + (near ? lerp(lerp(far, wait, ss((y - (lip - 80)) / 40)), wing ? -1 : -LEAP.stand * kk, ss(c)) : far), h });
    if (left) { const v = clamp((R.bx - bx) / Math.max(dt, 1e-3) / 62, -0.9, 0.9); roll = 0.6 * v; yaw = 0.5 * v; amp = lerp(0.72, 0.44, ss((left - 1) / 1.2)); w = 6.8; dihedral = 0.12; load = 0.2; quick = 9; }
    else if (near && a < 0) { const hang = ss((t + 0.45) / 0.35), still = ss((a + 0.26) / 0.2); amp = lerp(lerp(0.5, 0.26, hang), 0.05, still); w = lerp(4.7, 7.5, hang); dihedral = lerp(0.06, 0.26, hang); fan = 1 + 0.42 * hang; tail = 0.42 * hang * (1 - 0.5 * still); pitch = 0.2 * hang * (1 - still); head = still * 0.16; }
    else if (wing && near) { roll = sd * 0.8 * ss(a / 0.16) * (1 - ss((a - 0.3) / 0.5)); load = 0.5 * sag(a); amp = 0.3 + 0.5 * ss((a - 0.2) / 0.2); w = 7; dihedral = 0.2; quick = 14; }
    else if (F) {
      const beat = 1 - ss((a - 1.7) / 0.7), sg = Math.min(1, F.surge / FLY.surge), dn = F.down ? ss((0.5 - (F.h ?? 1)) / 0.4) : 0;
      if (a < 0.05) b.ph = 0.4; quick = a < 0.6 ? 13 : 6;
      amp = Math.max(ss((a - 0.03) / 0.16) * 0.58 * beat, 0.08 + 0.5 * sg) * (1 - dn) + 0.12 * dn; w = lerp(5.4, 7.0, beat); load = 0.62 * sag(a) + 0.12 + 0.12 * sg; dihedral = 0.05 + 0.2 * dn; fan = 1 + 0.35 * sag(a) + 0.4 * dn; tail = 0.35 * dn; pitch = 0.12 * sag(a) + 0.1 * ss((a - 0.3) / 0.4) * beat + 0.2 * dn;
      roll = leanTo(b, F.vx, dt);
      yaw = Math.atan2(F.vx, S.speed) * 0.95; load += 0.3 * Math.abs(b.roll); fan += 0.3 * Math.abs(b.roll); head = clamp((yaw - b.yaw) * 1.3, -0.4, 0.4) + 0.22 * Math.sin(Math.PI * clamp((a + 0.1) / 0.8, 0, 1)) * (a < 0.7 ? 1 : 0);
    }
  }
  const e = 1 - Math.exp(-dt * quick), to = { amp, dihedral, load, fan, tail, pitch, head }; for (const n in to) b[n] += (to[n] - b[n]) * e; const r0 = b.roll; b.roll += (roll - b.roll) * (1 - Math.exp(-dt * (wing ? 16 : 11))); b.yaw += (yaw - b.yaw) * (1 - Math.exp(-dt * 7)); b.ph += dt * w;
  const stroke = -Math.cos(b.ph - 0.9) * b.amp; b.turn = lerp(b.turn || 0, clamp((b.roll - r0) / Math.max(dt, 1e-3), -4, 4), e);
  Object.assign(B, b, { tuck: b.roll, level: -0.82 * b.roll, look: -b.head, nodding: B.nod, twist: -0.4 * b.roll - 0.05 * b.turn, rudder: -0.12 * b.roll, give: 0.05 + 0.11 * b.load + 0.2 * Math.max(-0.12, stroke), splay: 0.10 * b.load + 0.12 * stroke + 0.1 * (b.fan - 1), tailGive: 0.05 * b.load, lean: -0.05 * b.roll });
  drawIn(B, b, F ? F.vx : null, kk, dt);
  if (F && a >= 0) { B.x -= 2 * kk * Math.sin(b.roll); LEAN.set(S, b.roll / BANK.most); }
   B.k = kk * (1 + 0.0026 * B.h); B.low = B.y - B.h; B.hi = clamp(B.h / FLY.high, 0, 1);
  return flap(B);
}
const LEAN = new WeakMap();
export const eagleOf = (S, o) => { const R = runOf(S, o, true); R.x = o.x; R.y = o.y; return wingsPose(S, R); };
export const SLIP = { shut: 17, from: 0.28, open: [5, 19], wide: 28, room: 1.2, dip: 5, other: 0.3, quick: 17, slow: 22 };
let SIZES = null;
export const boughs = ([, , v, k, slim = 1], z) => { SIZES = SIZES || new Map(PICS.spr.map(p => [p[0], p])); const p = SIZES.get('t' + v), tall = -p[3] * k; return z >= tall ? 0 : (p[4] / 2) * k * slim * clamp((tall - Math.max(0, z)) / (0.62 * tall), 0, 1); };
function drawIn(B, b, vx, k, dt) {
  const was = b.was || [B.x, B.y], own = dt > 0 ? [(B.x - was[0]) / dt, (B.y - was[1]) / dt] : b.own || [0, 80]; if (dt > 0 || !b.was) b.was = [B.x, B.y]; b.own = own;
  const want = { [-1]: 0, 1: 0 }, v = vx ?? clamp(own[0], -90, 90), speed = clamp(own[1], 60, 260), y = B.y + LEAP.stand * k, from = SLIP.shut + SLIP.from * speed, half = 49 * k * Math.cos(b.roll), least = 7.4 * k, open = SLIP.open[0] + SLIP.open[1] * k;
  for (const t of LAYOUT.trees) {
    const dy = t[1] - y; if (dy > from || dy < -open - SLIP.wide) continue;
    const ahead = Math.max(0, dy) / speed, dx = t[0] - B.x - 0.6 * v * ahead, s = Math.sign(t[0] - B.x) || 1, d = Math.max(0, dx * s); if (d > half + 12) continue;
    const reach = Math.min(d, half), z = B.h + reach * Math.sin(b.dihedral + 0.4 * b.load - 0.35 * b.amp - s * b.roll), r = boughs(t, Math.min(z, B.h) - SLIP.dip); if (r <= 0) continue;
    const near = ss((from - dy) / (from - SLIP.shut)) * (1 - ss((-dy - open) / SLIP.wide));
    want[s] = Math.max(want[s], near * ss(r / 2) * clamp((half - (d - r - SLIP.room)) / (half - least), 0, 1));
  }
  const I = b.shut || (b.shut = { [-1]: 0, 1: 0 });
  for (const s of [-1, 1]) { const to = Math.max(want[s], SLIP.other * want[-s]); I[s] += (to - I[s]) * (1 - Math.exp(-dt * (to > I[s] ? SLIP.quick : SLIP.slow))); if (I[s] < 0.004) I[s] = 0; }
  B.shut = { [-1]: I[-1], 1: I[1] }; B.fan *= 1 - 0.42 * Math.max(I[-1], I[1]);
}
const away = S => S.world.leap === 'over' && leapT(S) > TAP.late + 3;
function wingsStep(S, R) {
  if (!NEEDLES) NEEDLES = makeBird();
  if (S.started) for (const i of TREES) if (!R.lift.has(i) && R.y > LAYOUT.trees[i][1] - 74) { R.lift.set(i, R.t); }
  if (R.lift.size) once(R, 'lift', () => { play('mist', { gain: 1, rate: 1.5 }); play('mist', { delay: 1.1, gain: 0.8, rate: 1.9 }); });
  if (R.y > S.world.lip - 210) once(R, 'form', () => { for (const [i, r] of [0.5, 0.63, 0.75, 1, 1.26].entries()) chime('medal', { delay: i * 0.17, gain: 0.5, rate: r, lp: 5200 }); });
  if (R.y > S.world.lip - 150 && R.broke == null && !away(S)) { const n = Math.floor(((R.wb ? R.wb.ph : 0) - 1.4) / 6.283); if (n !== R.beatN) { R.beatN = n; const F = S.world.fly && !S.world.fly.end ? S.world.fly : null, k = F ? 0.3 + 0.7 * Math.min(1, F.surge / FLY.surge) : S.world.fly ? 0.45 : 1; play('wing1', { gain: 1.5 * k, rate: 0.5, lp: 2400 }); play('wing2', { delay: 0.62, gain: 0.8 * k, rate: 0.58, lp: 2000 }); } }
  if (R.broke == null && S.world.leap !== 'over' && R.y > S.world.lip + 20 && !(S.air > 0) && !(S.world.fly && R.y < LAYOUT.fin - 50) && !(S.down > 0 || (S.world.leap === 'creek' && S.world.lift == null))) { R.broke = R.t; R.bk = [R.bx ?? 50, R.y + (S.world.fly ? 30 : 0)]; R.bkw = S.world.fly ? 2.4 : 1; once(R, 'broke', () => { play('mist', { gain: 1, rate: 1.2 }); for (const [i, r] of [1.5, 1.26, 1, 0.75].entries()) chime('medal', { delay: i * 0.14, gain: 0.45, rate: r, lp: 6000 }); }); }
}
const fallT = (R, n) => (1.1 + n.dur * 0.9) * (R.bkw > 1 ? 1.7 : 1);
const fell = (R, n) => { const b = R.bk || [50, LAYOUT.lip + 60], w = R.bkw || 1; return [clamp(b[0] + n.dx * w, 2, 98), b[1] + 22 + n.dy * (w > 1 ? 1.5 : 1)]; };
const place = (n, B) => { const [x, y, z, lit] = onBird(B, n.x, n.y); return [x, y - z, lit, B.k]; };
let cast = null;
function wingsGround(g, S, R, sx, sy, u, top, bottom) {
  wingsStep(S, R); if (R.y < S.world.lip) realBird(art().s.skin);
  if (away(S)) R.shows = null;
  if (!R.lift.size || away(S)) return;
  const B = R.B = wingsPose(S, R), go = R.broke != null ? R.t - R.broke : 0, low = ss((R.y - (S.world.lip - 60)) / 60);
  let here = 0; for (const n of NEEDLES) { const at = R.lift.get(n.tree); if (at != null && R.t - at - n.late >= n.dur) here++; }
  const q = here / NEEDLES.length, gone = R.broke != null ? 1 - ss(go / (S.world.fly && S.world.fly.all ? 0.5 : R.bkw > 1 ? 1.1 : 0.42)) : 1;
  R.shows = [ss((q - 0.12) / 0.3) * gone, ss((q - 0.36) / 0.34) * gone, ss((q - 0.62) / 0.34) * gone];
  if (R.shows[0] > 0.02 && (cast || (cast = sheet()))) {
    const C = cast, c = C.getContext('2d'), k = 3;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, 300, 186); paintBird(c, B, k, x => 150 + (x - B.x - 1.15 * B.h) * k, y => 93 + (y - B.y - 0.8 * B.h) * k, R.shows, art().s, true);
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-in'; keep(() => { c.fillStyle = '#4c6cb8'; c.fillRect(0, 0, 300, 186); }, null, []);
    g.save(); g.globalAlpha = 0.44 - 0.12 * B.hi; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(C, sx(B.x + 1.15 * B.h - 50), sy(B.y + 0.8 * B.h - 31), 100 * u, 62 * u); g.restore();
  }
  if (R.broke != null) keep(() => {
    g.lineCap = 'round'; g.lineWidth = 0.34 * u;
    for (let c = 0; c < 5; c++) { g.strokeStyle = GOLDS[c]; g.beginPath(); for (let i = c; i < NEEDLES.length; i += 5) { const n = NEEDLES[i], e = (go - n.late * 0.5) / fallT(R, n), [fx, fy] = fell(R, n); if (e < 1 || fy < top || fy > bottom) continue; const a = n.h * 6.28; g.moveTo(sx(fx), sy(fy)); g.lineTo(sx(fx + Math.cos(a) * 1.5), sy(fy + Math.sin(a) * 1.0)); } g.stroke(); }
  }, null, []);
}
const rideOn = S => S.air > 0 && S.y >= S.world.lip && (S.world.fly ? !S.world.fly.end : S.world.leap === 'wing');
function leapUnder(g, S, R, sx, sy, u) {
  const B = R.B, hb = B.h + 1.3 * B.k, gap = Math.max(0, up(S) - B.h - 0.8);
  g.save(); backPath(g, B, sx, sy); g.clip(); g.lineCap = 'round'; g.strokeStyle = '#3a1a04';
  const X = R.x + 1.15 * gap, Y = R.y - hb + 0.8 * gap, w = 1 + gap * 0.05;
  for (const [l, al] of [[5.4, 0.18], [4.2, 0.2], [2.8, 0.22]]) { g.globalAlpha = al * clamp(1.15 - gap / 17, 0.15, 1); g.lineWidth = l * w * u; g.beginPath(); g.moveTo(sx(X), sy(Y - 1.5)); g.lineTo(sx(X + 7.5), sy(Y + 4.4)); g.stroke(); }
  for (const [l, al] of [[1.9, 0.26], [1.1, 0.42]]) { g.globalAlpha = al * clamp(1.1 - gap / 13, 0, 1); g.lineWidth = l * w * u; g.beginPath(); for (const s of [-1, 1]) { g.moveTo(sx(X + s * 1.25 + 0.35), sy(Y - 3.6)); g.lineTo(sx(X + s * 1.25 + 0.35), sy(Y + 4.6)); } g.stroke(); }
  g.restore();
  const F = S.world.fly, t = leapT(S), a = t - (F ? LEAP.land : LEAP.wing);
  if (a > 0 && a < 1.1) { g.save(); g.lineCap = 'round';
    for (let c = 0; c < 3; c++) { g.strokeStyle = GOLDS[2 + c]; g.lineWidth = 0.36 * u; g.globalAlpha = 1 - ss((a - 0.5) / 0.6); g.beginPath();
      for (let i = c; i < 66; i += 3) { const h = hash(i * 2.3), h2 = hash(i * 5.9), an = h * 6.283, k = 1 - Math.exp(-a * 5), d = (2 + 11 * h2) * k, x = R.x + Math.cos(an) * (1.5 + d) * 1.2, y = R.y - up(S) + 1 + Math.sin(an) * d * 0.6 - (5 + 7 * h) * k - 46 * a * a * (0.6 + 0.6 * h2) + 6 * a, r = an + a * 9 * (h2 - 0.5); g.moveTo(sx(x - Math.cos(r) * 0.8), sy(y - Math.sin(r) * 0.8)); g.lineTo(sx(x + Math.cos(r) * 0.8), sy(y + Math.sin(r) * 0.8)); }
      g.stroke(); }
    g.restore();
  }
}
function leapOver(g, S, R, sx, sy, u) {
  const F = S.world.fly, t = leapT(S), B = R.B; if (!B) return;
  g.save(); g.lineCap = 'round';
  if (t < 0.9) {
    g.fillStyle = '#ffffff';
    for (let i = 0; i < 80; i++) { const h = hash(i * 3.7), h2 = hash(i * 7.9), h3 = hash(i * 11.3), e = t - 0.22 * h3; if (e < 0 || e > 0.7) continue; const x = 50 + (R.lx ?? 0) + (i % 2 ? 1 : -1) * (0.6 + 1.5 * hash(i * 6.1)) + 26 * (h - 0.5) * e, y = S.world.lip - 3 + 5 * h3 + (24 + 50 * h2) * e, z = 3 + (4 + 14 * h) * e - 42 * e * e; if (z < -6) continue; g.globalAlpha = 0.9 * (1 - ss((e - 0.12) / 0.4)); g.beginPath(); g.arc(sx(x), sy(y - z), (0.07 + 0.22 * h2 * h2) * u, 0, 7); g.fill(); }
  }
  const a = t - LEAP.land;
  if (F && a > 0) {
    const q = ss(a / 0.14), H = up(S), ln = clamp(LEAN.get(S) ?? 0, -1, 1);
    for (let i = 0; i < 10; i++) { const s = i % 2 ? 1 : -1, j = i >> 1, h = hash(i * 9.1), x = R.x + s * (2.2 + 0.4 * h) - 0.5 * ln, y = R.y - H + 4.4 - j * 1.5 - 0.6 * h, l = 1.3 + 0.5 * h, tx = x - s * (0.75 + 0.25 * h), ty = y - l;
      g.globalAlpha = q; g.fillStyle = ['#a8691a', '#b8781f', '#c98a2a'][(i * 7 + 1) % 3]; g.strokeStyle = 'rgba(74,38,6,.35)'; g.lineWidth = 0.1 * u; g.beginPath(); g.moveTo(sx(x + s * 0.55), sy(y)); g.quadraticCurveTo(sx(x + s * 0.45), sy(y - l * 0.8), sx(tx), sy(ty)); g.quadraticCurveTo(sx(x - s * 0.75), sy(y - l * 0.1), sx(x + s * 0.55), sy(y)); g.fill(); g.stroke(); }
  }
  g.restore(); g.globalAlpha = 1;
}
function wingsAir(g, S, R, sx, sy, u) {
  if (!R.lift.size || !R.shows) return;
  const B = R.B, buckets = [[], [], [], [], []], broke = R.broke, show = R.shows;
  for (let i = 0; i < NEEDLES.length; i++) {
    const n = NEEDLES[i], at = R.lift.get(n.tree); if (at == null) continue;
    const e = (R.t - at - n.late) / n.dur; if (e <= 0) continue;
    const m = Math.abs(n.x);
    if (broke == null && e >= 1 && show[m > ARM + 1 ? 2 : m > 4.5 ? 1 : 0] >= 0.98) continue;
    let x, y, a, l = n.l, c = n.c;
    const [px, py, lit, q] = place(n, B);
    if (broke != null) {
      const f = (R.t - broke - n.late * 0.5) / fallT(R, n); if (f >= 1) continue;
      const k = f <= 0 ? 0 : 1 - (1 - f) ** 2, [fx, fy] = fell(R, n); x = lerp(px, fx, k) + 5 * Math.sin(f * 7 + n.h * 6.28) * (1 - k) * (f > 0 ? 1 : 0); y = lerp(py, fy, k) - 14 * Math.sin(Math.PI * clamp(f, 0, 1)) * n.g; a = n.a + (f > 0 ? f * 9 * (n.h - 0.5) : 0);
    } else if (e >= 1) { x = px; y = py; a = n.a - B.yaw; l *= q; c += lit * 2.5; }
    else {
      const k = ss(e), w = Math.sin(Math.PI * e), t2 = R.t * 2.2 + n.h * 6.28; x = lerp(n.tx, px, k) + w * (9 * Math.sin(t2) + (n.g - 0.5) * 16); y = lerp(n.ty, py, k * k * 0.35 + k * 0.65) - w * 9 * n.g + w * 5 * Math.cos(t2 * 1.3); a = lerp(n.h * 6.28 + R.t * 4, n.a, k); c += w * 0.8;
    }
    buckets[clamp(Math.round(c), 0, 4)].push(x, y, -Math.sin(a) * l * 0.5, Math.cos(a) * l * 0.5);
  }
  keep(() => {
    g.save(); g.lineCap = 'round';
    const whole = show[1];
    const row = S.world.fly && !S.world.fly.end ? S.world.fly.row : 0; R.row = lerp(R.row || 0, row, Math.min(1, R.dt * 4));
    if (whole > 0) { const X = sx(B.x), Y = sy(B.low), gr = g.createRadialGradient(X, Y, 0, X, Y, 48 * u); gr.addColorStop(0, `rgba(255,206,104,${(0.3 + 0.07 * R.row) * whole})`); gr.addColorStop(0.5, `rgba(255,214,130,${(0.12 + 0.04 * R.row) * whole})`); gr.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = gr; g.fillRect(X - 48 * u, Y - 48 * u, 96 * u, 96 * u); }
    if (show[0] > 0) { g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; 
      const it = realBird(art().s.skin);
      if (it) { pace(performance.now()); const [[x, y, w, h], W, H] = it.draw(B, show, u * Math.abs(g.getTransform().a)); g.drawImage(it.canvas, 0, 0, W, H, sx(B.x + x), sy(B.low + y), w * u, h * u); } else paintBird(g, B, u, sx, sy, show, art().s);
      if (rideOn(S)) leapUnder(g, S, R, sx, sy, u); g.restore(); }
    g.globalAlpha = broke != null ? 0.15 + 0.85 * ss((R.t - broke) / 0.3) : 1;
    for (let c = 0; c < 5; c++) { const b = buckets[c]; if (!b.length) continue; g.strokeStyle = GOLDS[c]; g.lineWidth = (c === 4 ? 0.3 : 0.38) * u; g.beginPath(); for (let i = 0; i < b.length; i += 4) { g.moveTo(sx(b[i] - b[i + 2]), sy(b[i + 1] - b[i + 3])); g.lineTo(sx(b[i] + b[i + 2]), sy(b[i + 1] + b[i + 3])); } g.stroke(); }
    g.globalAlpha = 1;
    if (B.hold > 0.02) { g.strokeStyle = GOLDS[1]; g.lineWidth = 0.42 * u; g.globalAlpha = B.hold; g.beginPath(); for (const s of [-1, 1]) { g.moveTo(sx(B.x + s * 1.6 * B.k), sy(B.low + 9 * B.k)); g.quadraticCurveTo(sx(B.hx + s * 1.5), sy((B.low + 9 * B.k + B.hy) / 2 + 1), sx(B.hx + s * 0.5), sy(B.hy - 2.4)); } g.stroke(); g.globalAlpha = 1; }
    if (R.row > 0.05 && broke == null) {
      for (const c of [0, 1]) { g.strokeStyle = c ? GOLDS[4] : '#fffaf0'; g.lineWidth = (c ? 0.3 : 0.26) * u; g.globalAlpha = Math.min(0.62, 0.16 * R.row); g.beginPath();
        for (let i = c; i < 12 + 12 * R.row; i += 2) { const h = hash(i * 4.7), T = 0.75 + 0.5 * hash(i * 2.1), q = (R.t / T + h) % 1, sd = i % 4 < 2 ? 1 : -1, x = B.x + sd * (17 + 30 * hash(i * 8.3 + Math.floor(R.t / T + h))), y = B.low + 76 - 190 * q, l = 5 + 3.4 * R.row; g.moveTo(sx(x), sy(y)); g.lineTo(sx(x - sd * 0.5), sy(y - l)); }
        g.stroke(); }
      g.globalAlpha = 1;
    }
    if (broke == null && show[2] > 0.5) { g.strokeStyle = GOLDS[3]; g.lineWidth = 0.34 * u; g.beginPath(); for (let i = 0, n = 46 + 26 * row; i < n; i++) { const T = 1.5 + hash(i) * 1.1, q = ((R.t / T + hash(i * 3)) % 1), s = i % 2 ? 1 : -1, x0 = B.x + s * (14 + 26 * hash(i * 5)), x = x0 + 3 * Math.sin(q * 6 + i), y = B.low - 4 - 58 * q * T * 0.7 + 10 * q, a = q * 7 + i; g.moveTo(sx(x), sy(y)); g.lineTo(sx(x + Math.cos(a) * 1.6 * (1 - q)), sy(y + Math.sin(a) * 1.6 * (1 - q))); } g.stroke(); }
    g.restore();
  }, null, []);
}

const NOTES = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
const goldOf = R => clamp(R.got / FULL3, 0, 1);
function goldStep(S, R) {
  if (R.goldN === R.n) return; R.goldN = R.n;
  larchSee(S, R);
}
const pathAt = (P, t) => { let i = P.length - 1; while (i > 0 && P[i][2] > t) i--; const a = P[i], b = P[Math.min(P.length - 1, i + 1)], q = b[2] > a[2] ? clamp((t - a[2]) / (b[2] - a[2]), 0, 1) : 0; return [lerp(a[0], b[0], q), lerp(a[1], b[1], q)]; };
function goldAir(g, S, R, sx, sy, u) {
  goldStep(S, R);
  if (!R.gold.length || !R.path.length || R.broke != null) return;
  const join = ss((R.y - (S.world.lip - 215)) / 110), B = R.B, lines = [[], [], [], [], []];
  if (join >= 1) return;
  const far = lagOf(R.gold.length - 1), SM = 28, sm = [];
  for (let j = 0; j <= SM; j++) sm.push(pathAt(R.path, R.t - 0.05 - far * j / SM));
  for (let i = 0; i < R.gold.length; i++) {
    const n = R.gold[i], lag = lagOf(i), e = (R.t - n.at) / n.go, k = ss(e), a = R.t * (5.2 - 1.6 * n.lag) + n.ph;
    const f = clamp((lag - 0.05) / Math.max(0.02, far), 0, 1), fj = f * SM, j = Math.min(SM - 1, Math.floor(fj)), q = fj - j, p0 = sm[j], p1 = sm[j + 1], dir = Math.atan2(p0[0] - p1[0], p0[1] - p1[1] + 1e-6);
    const off = n.off * lerp(1.45, 0.3, Math.pow(f, 0.7)) + Math.sin(lag * 9 - R.t * 6.5) * 1.5 * f * f + 0.25 * Math.sin(a), d = dir + 0.4 * Math.sin(a * 0.7) + n.off * 0.25;
    let x = p0[0] + (p1[0] - p0[0]) * q + Math.cos(dir) * off, y = p0[1] + (p1[1] - p0[1]) * q - Math.sin(dir) * off * 0.8 - 1.5;
    if (k < 1) { x = lerp(n.x, x, k); y = lerp(n.y, y, k) - 7 * Math.sin(Math.PI * k); }
    if (join > 0 && B) { const j = ss(clamp(join * 1.5 - 0.5 * hash(n.ph), 0, 1)); x = lerp(x, B.x + n.off * 22 * j, j); y = lerp(y, B.low + 4 * Math.sin(n.ph), j); }
    const l = 1.25; lines[n.c].push(x - Math.sin(d) * l, y - Math.cos(d) * l, x + Math.sin(d) * l, y + Math.cos(d) * l);
  }
  keep(() => {
    g.save(); g.lineCap = 'round';
    const q = goldOf(R); if (q > 0.1) { const [px, py] = pathAt(R.path, R.t - 0.35), X = sx(px), Y = sy(py), r = (14 + 16 * q) * u, gr = g.createRadialGradient(X, Y, 0, X, Y, r); gr.addColorStop(0, `rgba(255,204,96,${((0.16 + 0.4 * q) * (1 - join)).toFixed(3)})`); gr.addColorStop(1, 'rgba(255,214,130,0)'); g.fillStyle = gr; g.fillRect(X - r, Y - r, 2 * r, 2 * r); }
    g.strokeStyle = 'rgba(92,84,150,.34)'; g.lineWidth = 0.4 * u; g.beginPath(); for (const b of lines) for (let i = 0; i < b.length; i += 4) { g.moveTo(sx(b[i] + 1.6), sy(b[i + 1] + 2)); g.lineTo(sx(b[i + 2] + 1.6), sy(b[i + 3] + 2)); } g.stroke();
    for (let c = 0; c < 5; c++) { const b = lines[c]; if (!b.length) continue; g.strokeStyle = GOLDS[c]; g.lineWidth = 0.5 * u; g.beginPath(); for (let i = 0; i < b.length; i += 4) { g.moveTo(sx(b[i]), sy(b[i + 1])); g.lineTo(sx(b[i + 2]), sy(b[i + 3])); } g.stroke(); }
    g.restore();
  }, null, []);
}
