import { askTap, tapSettled } from './slalomtap.js';
import { lies, swells } from './slalomswell.js';
import { PICS, GATES, LAY as G } from './slalompillowslay.js';
import { SNOW } from './slalompillowsland.js';
import { ROUND, fresh, moguls } from './slalommoguls.js';
export { G as LAYOUT, PICS, GATES };

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const r1 = v => Math.round(v * 10) / 10;

export const GIVE = { first: 0.52, wide: 0.42, plain: 0.36, stair: [0.34, 0.27], tiny: 0.24, great: 0.92, rolled: 0.1 };
export const TAP = { early: 0.3, late: 0.19, clean: 0.1, fade: 0.24 };
export const THROW = { v: [58, 86], up: [7, 15], kept: 0.35, most: 20, tiny: 22 };
export const LEAN = [6, 54, 300], ON = 12;
export const HOLD = { on: 0.74, shoulder: 1.06, roll: 0.86 };
export const SOFT = { roll: 40, slide: 36, flop: 0.5, float: 0.12 };
export const BURST = { air: 1.45, each: 0.045, most: 2.25, v: [98, 60], up: [13, 9.5], least: 0.86, hand: 0.6 };
const flight = T => T * (BURST.v[0] + BURST.v[1]) / 2;

export const P = G.pillows.map(([x, y, a, h, kind, flag, to], i) => ({ i, x, y, a, h, kind, flag, to, near: y - 0.6 * a, off: y + 0.36 * a }));
const STAIRS = P.filter(p => p.kind === 'stair');
P.forEach(p => { p.give = p.kind === 'stair' ? lerp(...GIVE.stair, STAIRS.indexOf(p) / (STAIRS.length - 1)) : GIVE[p.kind]; });
export const GREAT = P[P.length - 1], FIRST = P[0], TINY = P.filter(p => p.kind === 'tiny');
export const MOST = P.filter(p => p.flag).length + TINY.length;
const FLAGS = P.filter(p => p.flag);
export const whole = S => S.world.best >= MOST - 1;
export const broken = S => S.world.ev.filter(e => e[1] === 'roll' || e[1] === 'slump' || e[1] === 'flop').map(e => ({ k: 'pillow', x: e[1] === 'flop' ? e[2] : P[e[2]].x, y: e[1] === 'flop' ? e[3] : P[e[2]].y }));

export function rise(p, x, y) {
  const u = Math.abs(x - p.x) / p.a, v = (y - p.y) / (y > p.y ? 0.82 * p.a : -1.15 * p.a); if (u >= 1 || v >= 1) return 0;
  const q = u ** 2.5 + v ** 2.5; return q >= 1 ? 0 : p.h * Math.sqrt(1 - q ** 1.5);
}
export function high(x, y) { let z = 0; for (const p of P) if (y > p.y - 1.15 * p.a && y < p.y + p.a) z = Math.max(z, rise(p, x, y)); return z; }
export const SNOWS = lies(SNOW), ROLL = { run: 8, back: 4, most: [-0.2, 0.34], over: 1.06 };
const roll = swells(SNOWS, (x, y) => ss((y - 20) / 40) * ss((FIRST.near - 20 - y) / 40), ROLL);
export function dent(H, t) {
  if (!H) return 0; const s = t - H[0], [, , ts, d] = H; if (s < 0) return 0;
  if (s < ts) return d * Math.sin(Math.PI * (s / ts) ** 0.8);
  const e = s - ts; return d * (0.16 * ss(e / 0.4) - 0.3 * Math.exp(-5.5 * e) * Math.sin(15 * e));
}

export function lay(S, plan, L) {
  S.fast = (S.fast || 0) + (plan.fast ?? 0);
  S.world = { kind: 'pillows', ev: [], i: -1, on: 0, hop: null, up: 0, n: 0, best: 0, tap: null, hit: {}, slump: {}, burst: 0, far: 0, down: 0, leap: 0, top: 1, swell: { top: 1 }, vx: null, mg: fresh(0) };
  const put = ([x, w, y]) => L.gate(x, y - L.y, w), on = p => L.gate(p.x, p.y - L.y, p === GREAT ? 17 : r1(1.24 * p.a));
  L.part('cedars', 'Under the cedars'); G.gates.cedars.forEach(put);
  L.part('first', 'The first pillow'); on(FIRST);
  L.part('two', 'Two, then three'); FLAGS.filter(p => p !== FIRST && p.kind !== 'stair' && p.kind !== 'great').forEach(on);
  L.part('stairs', 'The staircase'); STAIRS.forEach(on);
  L.part('great', 'The marten’s way', STAIRS[STAIRS.length - 1].y + 1); on(GREAT);
  L.part('out', 'The moguls'); G.gates.bumps.forEach(put); L.end = G.over;
  for (const [y0, y1, best] of G.powder) S.powders.push({ y0, y1, high: best, turns: [] });
  for (const [x, y, r] of G.trees) S.obs.push({ x, y, r, kind: 'tree', edge: 1 });
  for (const [x, y, v, k] of G.wood || []) if (x > 1 && x < 99 && y > 8) S.obs.push({ x, y, r: r1((v < 4 ? 1.6 : 1) * k), kind: 'tree', edge: 1 });
}
const FIELD = [FIRST.near, GREAT.off];
export const DOWN = [r1(GREAT.off + 80), r1(GREAT.off + 6 + flight(BURST.most))];
export const flown = (S, y) => y > FIELD[0] - 4 && (y < DOWN[0] || (y < DOWN[1] && (S.y < GREAT.off || S.world.burst > 0)));
export const keepsThumb = S => !!S.world.hop;
export const riding = S => { const h = S.world.hop; return !!(h && h.big); };
export const WAIT = 4200;
export const row = S => { const m = S.world.mg; return m.n > 1 && S.time < m.at + 1.5 ? `${m.n} in a row` : 0; };
export const tally = (S, most = 0) => { const n = S.world.best; return n || most ? { label: 'Pillows in a row', n, text: String(n), best: most > n ? 'best ' + most : most === n ? 'your best' : most ? 'new best' : '' } : null; };

const say = (W, S, ...e) => W.ev.push([S.time, ...e]);
const steerTo = (S, to, dt, [k, v, a]) => { S.vx += clamp(clamp((to - S.x) * k, -v, v) - S.vx, -a * dt, a * dt); };
export function step(S, dt, ev = []) {
  const W = S.world; if (!S.started || S.ended) return; W.top = roll(S, W, dt);
  if (W.vx != null) { S.tx = clamp(S.tx - W.vx * dt, 3, 97); W.vx = null; }
  if (S.down > 0) { if (!W.was) { W.n = 0; W.i = -1; W.on = 0; W.hop = null; W.leap = 0; W.tap = null; W.mg.n = W.mg.more = 0; } W.was = 1; W.up = high(S.x, S.y); return; }
  W.was = 0; if (W.big && !W.hop && S.y > G.gates.bumps[1][2]) W.big = 0;
  if (W.hop && W.hop.bump) {  } else if (W.hop) fly(S, W, dt, ev); else if (W.on) give(S, W, dt, ev); else snow(S, W, dt, ev);
  moguls(S, dt, ev);
  if (S.air > 0) W.vx = S.vx; else if (W.down && S.time - W.down < BURST.hand) steerTo(S, S.tx, dt, [7, 70, 300]);
}
function snow(S, W, dt, ev) {
  W.up = high(S.x, S.y);
  if (S.y < FIELD[0] - 2 || S.y > GREAT.near + 8 || S.air > 0) return;
  const p = P.find(q => q.i !== W.i && S.y >= q.near && S.y < q.near + 6 && Math.abs(S.x - q.x) <= HOLD.roll * q.a); if (p) touch(S, W, p, dt, ev, 1);
}
function touch(S, W, p, dt, ev, rolled = 0) {
  const ts = p.give + (rolled ? GIVE.rolled : 0), d = (p.kind === 'great' ? 0.6 : 0.54) * p.h * (rolled ? 0.85 : 1);
  W.i = p.i; W.on = S.time; W.ts = ts; W.y0 = S.y; W.v0 = S.speed; W.rolled = rolled; W.n++; W.best = Math.max(W.best, W.n); W.hit[p.i] = [S.time, r1(S.x), ts, d]; W.leap = 0;
  if (!W.tap || rolled) W.tap = ask(p, 0); W.tap.at = S.time + ts; S.sling = 0;
  S.speed = clamp((along(W, p, dt) - S.y) / dt, 8, 130);
  say(W, S, 'on', p.i, r1(S.x), r1(S.y), W.n, rolled); if (p.kind === 'great') say(W, S, 'great', W.n);
}
const ask = (p, more) => Object.assign(askTap('pillow', p.y, { early: p.give + GIVE.rolled + TAP.early, late: TAP.late }), { quiet: true, more });
const along = (W, p, s) => { const c = clamp(s / W.ts, 0, 1), k = W.rolled ? 0.25 : 0.55; return W.y0 + (p.off - W.y0) * (c + k * Math.sin(2 * Math.PI * c) / (2 * Math.PI)) + 44 * Math.max(0, s - W.ts); };
function give(S, W, dt, ev) {
  const p = P[W.i], t = S.time - W.on, ts = W.ts, q = W.tap;
  S.speed = clamp((along(W, p, t + dt) - S.y) / dt, 8, 130); S.vx = clamp(S.vx, -ON, ON); S.x = clamp(S.x, p.x - 0.8 * p.a, p.x + 0.8 * p.a); S.pivot = 0; S.float = SOFT.float;
  W.up = Math.max(0, high(S.x, S.y) - dent(W.hit[p.i], S.time)); q.quiet = t < ts - 0.34;
  if (q.t != null && t >= ts - 0.03) return thrown(S, W, p, ev);
  if (t > ts + TAP.late) { tapSettled(S); W.tap = null; say(W, S, 'roll', p.i, r1(S.x), r1(S.y), W.n); drop(S, W, p, 0); }
}
const worth = S => { const e = S.hand ? Math.abs(S.world.tap.t) : S.tight ? 0 : 0.14; return clamp(1 - (e - TAP.clean) / TAP.fade, 0, 1); };
function thrown(S, W, p, ev) {
  const q = worth(S), kept = Math.min(W.n, THROW.most); tapSettled(S); W.on = 0; W.leap = 1; W.tap = null;
  ev.push({ jump: { x: r1(S.x), y: r1(S.y), half: p.kind === 'great' ? 9 : 6, big: p.kind === 'great' } }); S.jumps = (S.jumps || 0) + 1;
  if (p.kind === 'great') {
    const T = Math.min(BURST.most, BURST.air + BURST.each * W.n) * lerp(BURST.least, 1, q); W.burst = S.time; W.big = T;
    W.hop = { i: p.i, j: -1, big: 1, T, y0: S.y, h0: W.up, h1: 0, H: BURST.up[0] + BURST.up[1] * T, q }; S.speed = BURST.v[0]; say(W, S, 'burst', r1(S.x), r1(S.y), W.n, q);
  } else {
    const j = aim(S, p), v = lerp(...THROW.v, q) + THROW.kept * kept + (p.kind === 'tiny' ? THROW.tiny : 0), T = (j.near - S.y) / v;
    W.hop = { i: p.i, j: j.i, T, y0: S.y, h0: W.up, h1: 0.8 * j.h, H: lerp(...THROW.up, q) * (0.55 + 0.6 * T) * (1 + 0.012 * kept), q, v }; W.tap = ask(j, 1); W.tap.at = S.time + T + j.give;
    say(W, S, 'throw', p.i, r1(S.x), r1(S.y), W.n, Math.round(q * 100) / 100);
  }
  S.air = W.hop.T; S.flight = { air: S.air, zone: null, jump: true };
}
const aim = (S, p) => { let best = null, far = 1e9; for (const i of p.to) { const j = P[i], d = Math.abs(S.tx - j.x) + 0.35 * Math.abs(S.x - j.x); if (d < far) { far = d; best = j; } } return best; };
function fly(S, W, dt, ev) {
  const h = W.hop;
  if (S.air > 0) {
    if (h.v && P[h.i].to.length > 1 && S.air > 0.45 * h.T) { const j = aim(S, P[h.i]); if (j.i !== h.j) { h.j = j.i; h.h1 = 0.8 * j.h; } }
    const c = clamp(1 - S.air / h.T, 0, 1); W.up = h.soft ? h.h0 * (1 - c * c) : lerp(h.h0, h.h1, c) + 4 * h.H * c * (1 - c);
    if (h.big) S.speed = lerp(...BURST.v, c);
    if (h.j >= 0 && S.air > dt) S.speed = clamp((P[h.j].near - S.y) / S.air, 30, 135);
    if (h.soft) S.vx = lerp(h.side * 30, 0, c); else steerTo(S, S.tx, dt, LEAN);
    return;
  }
  W.hop = null; W.leap = 0; for (const e of ev) if (e.land) e.deep = true;
  if (h.big) { W.up = 0; W.i = -1; W.far = r1((S.y - h.y0) / 5.3); W.down = S.time; S.wobbleAt = S.time; say(W, S, 'far', r1(S.x), r1(S.y), W.n, W.far); W.n = 0; return; }
  if (h.soft) { W.up = high(S.x, S.y); S.float = SOFT.float; S.speed = Math.min(S.speed, SOFT.roll); say(W, S, 'sink', r1(S.x), r1(S.y)); return; }
  const j = P[h.j], d = (S.x - j.x) / j.a;
  if (Math.abs(d) <= HOLD.on) return touch(S, W, j, dt, ev);
  if (Math.abs(d) <= HOLD.shoulder) { W.i = j.i; W.up = rise(j, S.x, S.y); W.slump[j.i] = [S.time, Math.sign(d), r1(S.x)]; say(W, S, 'slump', j.i, r1(S.x), r1(S.y), W.n, Math.sign(d)); return drop(S, W, j, Math.sign(d)); }
  W.i = j.i; W.up = high(S.x, S.y); W.tap = null; say(W, S, 'flop', r1(S.x), r1(S.y), W.n); W.n = 0; S.speed *= SOFT.flop; S.vx *= 0.4; S.float = SOFT.float;
}
function drop(S, W, p, side) {
  const T = 0.24 + 0.012 * W.up; W.on = 0; W.tap = null; W.n = 0; W.leap = 1; W.hop = { i: p.i, j: -1, soft: 1, side, T, y0: S.y, h0: W.up }; S.air = T; S.flight = { air: T, zone: null }; S.speed = side ? SOFT.slide : 46; if (!side) W.hop.side = S.vx / 30;
}

export function path(S) {
  const W = S.world, y = S.y, h = W.hop;
  if (h && h.big) { const y1 = y + (S.speed + BURST.v[1]) / 2 * S.air + 14, k = S.gates.findIndex(g => g.y > y1), g = S.gates[k], b = S.gates[k - 1]; return g ? lerp(b.x, g.x, clamp((y1 - b.y) / (g.y - b.y), 0, 1)) : null; }
  if (h && h.j >= 0) return P[h.j].x;
  if (W.on && W.i >= 0) { const j = way(S, P[W.i].to.map(i => P[i])); return j ? j.x : S.x; }
  if (y < FIELD[0] - 46 || y > GREAT.near) return null;
  return (way(S, P.filter(q => q.near > y + 2)) || GREAT).x;
}
const way = (S, list) => list.find(q => q.flag || (S.tight ? q.kind === 'tiny' : q.kind !== 'tiny' && q.y > TINY[0].y)) || null;

export function words(S, g) {
  const W = S.world, y = S.y;
  if (y > FIELD[0] - 60 && y < GREAT.y) {
    const h = W.hop, j = h && h.j >= 0 ? P[h.j] : P.find(q => q.near > y);
    if (W.on && P[W.i].kind === 'great' || (j && j.kind === 'great')) return ['The great pillow sinks a long way before it springs. Wait for it, then tap. The more pillows you’ve had in a row, the further it throws you.', { x: GREAT.x, y: GREAT.y }];
    if (j && j.y > TINY[0].y - 60 && y < TINY[2].y) return ['Follow the marten over three small pillows, or go round over two big ones. There are no flags on either way.', { x: TINY[0].x, y: TINY[0].y }];
    if (j) return ['Lean for the next pillow and come down on the middle of it. It sinks, then springs back: tap as it springs.', { x: j.x, y: j.y }];
  }
  if (y > GREAT.y && W.mg.next < ROUND.length) return ['Go round each bump, close in, and it swings you on. Each one in a row makes you faster. Go over the top of one and you hop, and start again.', { x: ROUND[W.mg.next].x, y: ROUND[W.mg.next].y }];
  return null;
}
export const spot = () => GREAT.y - 1;
export function afresh(S) { const W = S.world; Object.assign(W, { i: -1, on: 0, hop: null, up: high(S.x, S.y), n: 0, best: 0, tap: null, hit: {}, slump: {}, burst: 0, big: 0, far: 0, down: 0, leap: 0, vx: null, mg: fresh(S.y) }); }
