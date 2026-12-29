import { powderAt } from './slalomfloat.js';
import { lies, swells } from './slalomswell.js';
import { HIGH, SNOW } from './slalombowlland.js';
import { PICS, GATES, LAY as LAYOUT } from './slalombowllay.js';
export { LAYOUT, PICS, GATES };

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const r1 = v => Math.round(v * 10) / 10;

export const BOWL = {
  grow: 0.105, wide: [20, 42], even: [0.5, 0.78], spoil: 0.62, still: 0.85, sink: 0.5, low: 1.24, high: 1.5,
  air: [0.4, 0.92], reach: [10, 28], round: [16, 30], least: 0.3, brush: 7, load: 0.035, float: 0.5, wade: 0.28, foot: 38, mud: [30, 1.3], loose: 210, puff: 7, great: 0.6, out: [52, 74, 90],
};

const Y = LAYOUT;
export const SNOWS = lies(SNOW), highAt = lies(HIGH);
export const ROLL = { run: 5, back: 3, most: [-0.2, 0.3], over: 1.02 };
const roll = swells(SNOWS, (x, y) => ss((y - 20) / 40) * Math.max(ss((Y.lip - 130 - y) / 60), ss((y - Y.lip - 130) / 40)) * Math.max(ss((Y.pillows[0] - 40 - y) / 30), ss((y - Y.pillows.at(-1) - 50) / 30)), ROLL);
export const WAIT = 3400;
export const ownPowder = true;
export const led = (S, y) => y > LAYOUT.lip && y < LAYOUT.turns.at(-1)[1] + 45;
export const keepsThumb = () => true;
export const spot = S => S.gates.filter(g => g.y < S.world.lip).at(-1).y + 1;
export function afresh(S) { const W = S.world; for (const i in W.gold) W.gold[i] = -9; W.had = Object.keys(W.gold).length; }
export const freed = S => Object.keys(S.world.gold).length - (S.world.had || 0);
export const tally = (S, most = 0) => { const n = freed(S); return n > 0 ? { label: 'Larches', n, text: n + ' set free', best: most > n ? 'best ' + most : most === n ? 'your best' : most ? 'new best' : '' } : null; };
export function words(S, g) {
  const y = S.y, lip = S.world.lip, next = q => q > y && q < g.y + 1;
  if (g.y > Y.powder[0] && g.y <= Y.first.at(-1)[1]) return ['Deep powder: swing as wide as you can, each turn as big as the last. The plume of snow behind you grows, and a tall plume carries you faster. Go straight and it falls.', y < Y.powder[0] ? { x: 50, y: Y.powder[0] + 20 } : { x: g.x, y: g.y }];
  if (g.y > Y.first.at(-1)[1] && g.y < lip) return ['Snow ghosts: larches the storm has buried. Turn wide just past one and your plume shakes it gold. Don’t brush it, or its snow comes down on you.', { x: g.x, y: g.y }];
  if (next(lip)) return ['The lip. The taller your plume, the further you fly. Go off it the way you want to land.', { x: Y.at, y: lip }];
  if (y >= lip && g.y > lip && y < Y.exit[1] - 90) { const t = Y.turns.find(q => q[1] > y + 6); return ['The bowl: no gates, just three great turns. Swing as wide as you can.', t ? { x: t[0], y: t[1] } : { x: g.x, y: g.y }]; }
  const p = Y.pillows.find(next);
  if (p) return ['A pillow of snow. Ease off as you go over its top, and it springs you on.', { x: 50, y: p }];
  return null;
}
const WIDTH = { first: 21, soft: 28 };
export function lay(S, P, L) {
  S.fast = (S.fast || 0) + (P.fast ?? 3);
  S.world = { kind: 'bowl', lip: Y.lip, p: 0, h: 0, n: 0, ax: 50, wd: 0, side: 0, still: 0, gold: {}, ev: [], leap: null, top: 1, swell: { top: 1 } };
  const pair = ([x, y, w]) => L.gate(x, y - L.y, w);
  L.part('run', 'On the packed snow'); Y.run.forEach(pair);
  L.part('first', 'First powder'); Y.first.forEach(([x, y]) => pair([x, y, WIDTH.first]));
  L.part('trees', 'Round the snow ghosts'); Y.trees8.forEach(pair);
  L.part('lip', 'The lip', Y.lip - 40);
  L.part('bowl', 'The bowl', Y.lip + 90); pair(Y.exit);
  L.part('pillows', 'The pillows'); Y.soft.forEach(([x, y]) => pair([x, y, WIDTH.soft]));
  L.part('fin', 'Out, flat out'); Y.out.forEach(pair);
  S.powders.push({ y0: Y.powder[0], y1: Y.powder[1], high: BOWL.low, bowl: [Y.lip + 60, Y.turns.at(-1)[1] + 45], turns: [{ x: Y.at, y: Y.lip + 2, lip: true }, ...Y.turns.map(([x, y]) => ({ x, y }))] });
  S.ramps.push({ x: 50, y: Y.lip, half: 60, air: BOWL.air[0], roll: true, lip: true });
  for (const y of Y.pillows) S.ramps.push({ x: 50, y, half: 60, air: 0.36, roll: true, pillow: true });
  Y.ghosts.forEach(([x, y, , where], i) => { if (x > -4 && x < 104) S.obs.push({ x, y, r: where === 'in' ? 3.4 : 3, kind: 'tree', big: true, ghost: true, edge: 1, gi: i }); });
  for (const [x, y, , k = 1] of Y.trees || []) if (x > -4 && x < 104 && y > 8) S.obs.push({ x, y, r: r1(2.1 * k), kind: 'tree', edge: 1 });
  S.obs.sort((a, b) => a.y - b.y);
}

export const reachOf = p => BOWL.reach[0] + (BOWL.reach[1] - BOWL.reach[0]) * p;

export function step(S, dt, ev) {
  const W = S.world;
  if (!S.started || S.ended) return;
  const say = (k, ...a) => W.ev.push([S.time, k, ...a]);
  W.top = roll(S, W, dt);
  const flying = S.air > 0, down = S.down > 0, w = powderAt(S), lip = S.ramps.find(r => r.lip), over = S.y >= W.lip;
  if (lip && !lip.used) lip.air = BOWL.air[0] + (BOWL.air[1] - BOWL.air[0]) * W.p;
  if (!W.leap && over) { W.leap = W.p >= BOWL.float ? 'fly' : W.p >= BOWL.wade ? 'low' : 'sink'; say('lip', W.leap); W.wd = 0; }
  if (ev) for (const e of ev) {
    if (e.ghost) { const i = e.ghost.gi; W.p *= 0.3; W.n = 0; W.gold[i] = S.time + 0.05; say('clip', i); }
    if (e.fall) { W.p = 0; W.n = 0; }
    if (e.jump && e.jump.pillow) {
      if (W.edge > BOWL.loose) { W.p *= 0.5; S.speed *= 0.8; S.stumble = { at: S.time, side: Math.sign(S.vx) || 1 }; say('bury', r1(S.x), r1(S.y)); } else { S.speed += BOWL.puff; say('puff', r1(S.x), r1(S.y)); }
    }
    if (e.land) e.deep = true;
    if (e.land && !W.landed && over) { W.landed = S.time; W.ax = S.x; say('down', W.leap, r1(S.x), r1(S.y)); if (W.leap === 'sink') W.mud = S.time + BOWL.mud[1]; }
  }
  if (flying && over && !W.landed) S.y += Math.max(0, (W.lip + BOWL.foot - S.y) / Math.max(S.air, dt) - S.speed) * dt;
  W.edge = S.edgeA || 0;
  if (W.mud && S.time < W.mud && S.speed > BOWL.mud[0]) S.speed = Math.max(BOWL.mud[0], S.speed - 260 * dt);
  if (w) w.high = BOWL.low + (BOWL.high - BOWL.low) * W.p;
  if (!w && S.y > Y.powder[1] - 1) {
    if (W.out == null) W.out = W.p;
    const go = BOWL.out[0] + (BOWL.out[1] - BOWL.out[0]) * W.out;
    if (!down && !flying && S.speed < go) S.speed = Math.min(go, S.speed + BOWL.out[2] * dt);
  }
  if (!w || down) { if (!w && S.y > (Y.powder[1] - 1)) W.p = Math.max(0, W.p - 0.55 * dt); W.h += (W.p - W.h) * Math.min(1, dt * 3); W.ax = S.x; return; }
  if (!flying) {
    const side = Math.abs(S.vx) > 4 ? Math.sign(S.vx) : 0;
    const quiet = S.y > W.lip - 52 && !over;
    if (side && side !== W.side) {
      if (W.side && !quiet) turned(S, W, Math.abs(S.x - W.ax), say);
      W.side = side; W.ax = S.x;
    }
    W.still = Math.abs(S.vx) < 13 ? W.still + dt : 0;
    if (W.still > BOWL.still && !quiet) W.p = Math.max(0, W.p - BOWL.sink * dt);
    const r = reachOf(W.p), out = S.x > 50 ? 1 : -1;
    Y.ghosts.forEach(([x, y, , where], i) => {
      if (where === 'in') {
        if (!W.gold[i] && Math.abs(y - S.y - 3) < 5 && W.p >= BOWL.least && Math.abs(x - S.x) > BOWL.brush && Math.abs(x - S.x) <= BOWL.round[0] + (BOWL.round[1] - BOWL.round[0]) * W.p) { W.gold[i] = S.time + 0.1; say('shed', i, r1(S.x), r1(S.y)); }
        return;
      }
      if (W.gold[i] || y < S.y - 16 || y > S.y + 26 || (where !== 'old' && (x - S.x) * out < 0)) return;
      const d = Math.abs(x - S.x);
      if (where === 'old') {
        if (y < S.y + 20 && W.p >= BOWL.great && Y.ghosts.filter(([, , , k], j) => k === 'great' && W.gold[j]).length >= 4) { W.gold[i] = S.time + 0.3; say('old', i, r1(S.x), r1(S.y)); }
      } else if (d <= r) { W.gold[i] = S.time + d / 150; W.p = Math.min(1, W.p + BOWL.load); say('shed', i, r1(S.x), r1(S.y)); }
    });
  }
  W.h += (W.p - W.h) * Math.min(1, dt * 3);
}
function turned(S, W, wd, say) {
  if (wd < 9) { W.p *= 0.94; return; }
  const big = ss((wd - BOWL.wide[0]) / (BOWL.wide[1] - BOWL.wide[0])), as = W.wd ? wd / W.wd : 1, even = clamp((as - BOWL.even[0]) / (BOWL.even[1] - BOWL.even[0]), 0, 1);
  if (as < BOWL.even[0]) { W.p *= BOWL.spoil; W.n = 0; say('jerk', r1(S.x), r1(S.y)); }
  else { const g = big * even; W.p = Math.min(1, W.p + BOWL.grow * g); if (g > 0.45) W.n++; else W.n = Math.max(0, W.n - 1); say('turn', r1(S.x), r1(S.y), Math.round(g * 100) / 100, W.n); }
  W.wd = wd;
}
