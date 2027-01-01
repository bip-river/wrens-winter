import { GATES, PICS, LAY as G } from './slalomorchardlay.js';
import { grade } from './slalomhill.js';
import { pitchTop } from './slalomreal.js';
import { PIPE, pipeDeep, pipeHalf, pipeMid } from './slalompipe.js';
import { ACT, placeAt, planFor, ready, solidAt, step as moose } from './slalommoose.js';
import { whirl } from './slalomtricks.js';
import { barrel } from './slalombarrel.js';
export { GATES, G as LAYOUT, PICS };

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const r1 = v => Math.round(v * 10) / 10;

export const SWING = { full: 42, fast: 0.27, fell: 0.4 };
export const FLIGHT = { high: 7, out: 1.2, in: -0.6, from: 0.2, to: 0.95, quick: 9, away: 0.5, deep: 2.6, near: 4.2, tall: 11, low: 1.5 };
export const APPLES = G.apples.map(([k, side, x, y, z], i) => { const h = (G.hang || [])[i]; return { i, k, side, x: h ? h[0] : x, y, z: h ? h[2] : z }; }), ALL = APPLES.length;
const P = G.pipe;

export const DOOR = { up: 2, first: -8, posts: [0.6, 15] };
export function lay(S, plan, L) {
  S.fast = (S.fast || 0) + (plan.fast ?? 3);
  S.world = { kind: 'orchard', ev: [], up: 0, eye: 0, eyeV: 0, top: 1, e: 0, with: 0, got: 0, A: Array(ALL).fill(0), k: -1, far: 1, farV: 0, was: 0, falls: 0 }; ready(S.world);
  const pair = ([x, w, y]) => L.gate(x, y - L.y, w);
  L.part('tick', 'Tick, tock'); G.tick.forEach(pair);
  L.part('pipe', 'The halfpipe', P.y0);
  S.pipes.push({ ...P, n: G.flags.length, own: 1 });
  G.flags.forEach(([side, y], i) => { const at = y - (i ? DOOR.up : DOOR.first), [a, b] = DOOR.posts, g = L.gate(pipeMid(P, at) + side * (pipeHalf(P, at) + (a + b) / 2), at - L.y, b - a); g.pipe = side; g.fly = y; });
  L.part('rolls', 'The terraces', P.y1); G.out.forEach(pair);
  for (const y of G.rolls) S.ramps.push({ x: 50, y, half: 60, air: 0.42, roll: true });
  L.part('fin', 'Double time'); G.home.forEach(pair);
  for (const [x, y] of G.trees || []) if (x > 1 && x < 99 && y > 6 && (y < P.y0 || y > P.y1 + 6)) S.obs.push({ x, y, r: 1.3, kind: 'tree', edge: 1 });
}

export const highIn = (air, u) => FLIGHT.high * air * air * 4 * u * (1 - u);
const say = (W, S, ...e) => W.ev.push([Math.round(S.time * 100) / 100, ...e]);
const lose = (S, W, n, why) => { n = Math.min(W.with, n); if (n > 0) { W.with -= n; say(W, S, 'lost', n, why); } };

export const solid = S => (S.y < ACT.gone && S.world.mq != null ? solidAt(planFor(S), S.world.mq) : []);
export function step(S, dt, ev = []) {
  const W = S.world; if (!S.started || S.ended) return; moose(S, W, dt, ev, say, whirl);
  const F = S.air > 0 && S.flight && S.flight.pipe ? S.flight : null;
  if (F) fly(S, W, F, dt); else { if (W.k >= 0) down(S, W); terrace(S, W, dt); }
  if ((S.falls || 0) > W.falls) { W.falls = S.falls; lose(S, W, Math.ceil(W.with * SWING.fell), 'fall'); }
  barrel(S, W, dt, n => lose(S, W, n, 'barrel'), (...e) => { say(W, S, ...e); if (e[0] === 'knock') ev.push({ wobble: true }); });
  W.e += (Math.min(1, W.with / SWING.full) - W.e) * Math.min(1, dt / 0.35);
  W.top = (1 + SWING.fast * W.e) / (S.y > P.y0 && S.y < P.y1 ? pitchTop(S, grade(S, S.next).t) : 1); S.lift = Math.round(W.e * 1000) / 1000;
  const w = 2.6; W.eyeV += (w * w * (W.up - W.eye) - 2 * w * W.eyeV) * dt; W.eye += W.eyeV * dt;
}
const asked = (S, side) => clamp((S.tx - pipeMid(P, S.y)) * side * PIPE.reach / pipeHalf(P, S.y), -1, 1.2);
const farOf = a => FLIGHT.in + (FLIGHT.out - FLIGHT.in) * clamp((a - FLIGHT.from) / (FLIGHT.to - FLIGHT.from), 0, 1);
function fly(S, W, F, dt) {
  const f = F.pipe, y = S.y, u = clamp(1 - S.air / F.air, 0, 1);
  if (W.k < 0) { W.k = G.flags.reduce((a, q, i) => (Math.abs(q[1] - y) < Math.abs(G.flags[a][1] - y) ? i : a), 0); W.far = 1; W.farV = 0; W.n0 = W.got; say(W, S, 'up', f.side, r1(F.air)); W.was = y - W.up; }
  const w = FLIGHT.quick, g = S.gates[S.next], least = g && g.pipe === f.side ? FLIGHT.away : FLIGHT.in; W.farV += (w * w * (Math.max(least, farOf(asked(S, f.side))) - W.far) - 2 * w * W.farV) * dt; W.far += W.farV * dt; f.far = W.far;
  const rim = pipeMid(P, y) + f.side * (pipeHalf(P, y) - 0.5), deep = FLIGHT.deep * clamp(W.far / FLIGHT.in, 0, 1); f.x1 = rim - f.side * deep;
  W.up = highIn(F.air, u) - pipeDeep(P, f.x1, y) * u * u;
  const Y = y - W.up;
  for (const a of APPLES) if (!W.A[a.i] && a.side === f.side && Math.abs(a.x - S.x) < FLIGHT.near) { const q = a.y - a.z; if (q < Math.max(Y, W.was) + FLIGHT.low && q > Math.min(Y, W.was) - FLIGHT.tall) { W.A[a.i] = Math.round(S.time * 1000) / 1000; W.got++; W.with++; say(W, S, 'apple', a.i, W.with); } }
  W.was = Y;
}
const AIR = { follow: 7, turn: 210 };
function terrace(S, W, dt) {
  if (!(S.air > 0)) { W.up = groundAt(S.x, S.y); W.h0 = 0; return; }
  if (!W.h0) W.h0 = Math.max(0.01, W.up);
  if (S.y > P.y1) { S.tx = clamp(S.tx - S.vx * dt, 2, 98); S.vx += clamp((S.tx - S.x) * AIR.follow - S.vx, -AIR.turn * dt, AIR.turn * dt); }
  const T = S.flight ? S.flight.air : S.air, p = clamp(1 - S.air / T, 0, 1); W.up = W.h0 * (1 - p * p) + (W.boing || HOP * T * T) * 4 * p * (1 - p);
}
function down(S, W) { const k = W.k, n = W.got - W.n0; W.k = -1; say(W, S, 'down', -S.pipeSide || 0, n); const L = APPLES.filter(a => a.k === k); if (L.length && L.every(a => W.A[a.i])) { W.rows = (W.rows || 0) + 1; say(W, S, 'row', k, L.length); } }

export const glides = () => true;
export const WAIT = 8000;
export const ROWS = [
  [[0, 1]],
  [[0, 1]],
  [[0.6, 1], [0.92, 0.1]],
  [[0.55, 1.1], [0.85, -0.2]],
  [[0.2, 0.9], [0.45, 0.05], [0.6, 0.05], [0.88, 1.2]],
  [[0.58, 1.2], [0.86, -0.5]],
  [[0.2, 0.9], [0.45, -0.2], [0.62, -0.2], [0.9, 1.2]],
  [[0.55, 1.2], [0.85, -0.55]],
  [[0.35, 1], [0.5, 0.5], [0.65, 1.2]],
];
export const LINE = { ahead: 0.2, back: 0.06 };
const row = (L, u) => { if (u <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (u < L[i][0]) { const t = (u - L[i - 1][0]) / (L[i][0] - L[i - 1][0]); return L[i - 1][1] + (L[i][1] - L[i - 1][1]) * ss(t); } return L[L.length - 1][1]; };
export function path(S) {
  if (!S.pipeSide || S.y > P.y1 - PIPE.ends * 1.6) return null;
  const g = S.gates[S.next], c = pipeMid(P, S.y), most = pipeHalf(P, S.y) / PIPE.reach, F = S.air > 0 && S.flight && S.flight.pipe ? S.flight : null;
  if (F && S.world.k >= 0) {
    if (S.air < LINE.back) return c - S.pipeSide * most;
    const far = row(ROWS[S.world.k], 1 - (S.air - LINE.ahead) / F.air); return c + S.pipeSide * most * (FLIGHT.from + (FLIGHT.to - FLIGHT.from) * clamp((far - FLIGHT.in) / (FLIGHT.out - FLIGHT.in), 0, 1));
  }
  return g && g.pipe ? c + g.pipe * most : null;
}
export const gaps = (S, y0, y1) => y1 > P.y0 - 4 && y0 < P.y1;
export const spot = S => S.gates.filter(g => g.y < P.y0).at(-1).y + 1;
export function words(S, g) {
  if (g.y === G.tick[1][2]) return ['This moose ate too many old apples. He runs down the hill ahead of you. Watch where he lands, and ski around him.', placeAt(planFor(S), S.world.mq || 0)];
  if (!g.pipe) return G.rolls.some(y => y > S.y && y < g.y) ? ['An old orchard terrace: a small hop, and your thumb steers her through it.', { x: 50, y: G.rolls.find(y => y > S.y) }] : null;
  const k = G.flags.findIndex(q => Math.abs(q[1] - g.fly) < 1), at = { x: rimAt(g.pipe, g.y), y: g.y };
  if (k === 0) return ['Fly off the wall, out between the flags.', at];
  if (k === LAST) return ['The oldest tree of all, and it is full of birds. Follow the apples right through it.', at];
  return ['Follow the apples with your thumb: out along the trees, then in again. The ones you touch roll on with you, and the more you have, the higher you fly.', at];
}
const LAST = G.flags.length - 1, rimAt = (side, y) => pipeMid(P, y) + side * pipeHalf(P, y);
export function afresh(S) { const W = S.world; Object.assign(W, { k: -1, falls: S.falls || 0 }); }
export function hanging(S) {
  const left = G.flags.map(([side, y], k) => ({ k: 'apple', x: rimAt(side, y), y, n: APPLES.filter(a => a.k === k && !S.world.A[a.i]).length })).filter(q => q.n && q.y < S.y);
  return left.sort((a, b) => b.n - a.n).slice(0, 3).map(({ k, x, y }) => ({ k, x, y }));
}
export const tally = (S, most = 0) => { const n = S.world.with; return { label: 'Apples', n, text: `${n} of ${ALL}`, best: !most ? '' : most > n ? 'best ' + most : most === n ? 'your best' : 'new best' }; };

export const deepAt = (x, y) => (y > P.y0 && y < P.y1 ? pipeDeep(P, x, y) : 0);
const HOP = 9;
export const rollAt = y => { const [up, away, h] = G.roll; let z = 0; for (const q of G.rolls) if (y > q - up && y < q + away) z += h * ss((y - q + up) / up) * (1 - ss((y - q) / away)); return z; };
const hollow = (x, y) => { const [a, b, w, d, h] = G.rest; return y < b - 3 * d || y > b + 3 * d ? 0 : -h * Math.exp(-(((x - a) / w) ** 2) - ((y - b) / d) ** 2); };
export const groundAt = (x, y) => -deepAt(x, y) + rollAt(y) + hollow(x, y);
export const lifted = (S, x, y) => groundAt(x, y), lies = groundAt;
export const keepsThumb = () => true;
export const stands = S => !(S.air > 0);
export const over_ = (S, o = S) => (S.air > 0 ? Math.max(0, (S.world.up || 0) - groundAt(o.x, o.y)) : 0);
export const height = S => (S.air > 0 && S.flight && S.flight.pipe ? Math.max(0, S.world.up || 0) : over_(S)), carried = () => 0, nearer = S => 0.5 * height(S);
export const over = S => (S.air > 0 && S.flight && S.flight.pipe ? 75 : 0);
