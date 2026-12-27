import { PICS, GATES, LAY as G } from './slalommoonlesslay.js';
import { SNOW } from './slalommoonlessland.js';
import { lies, swells } from './slalomswell.js';
export { G as LAYOUT, PICS, GATES };

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const r1 = v => Math.round(v * 10) / 10;

export const GLOW = { turn: 8, far: 3, fast: 0.05, near: 0.75, used: [0.12, 1.3], ice: 2 };
export const NAMES = { stars: 'Starlight', five: 'Among the boulders', bend: 'The snow ghosts', firs: 'Between the firs', drop: 'Black ice', great: 'The narrows', beat: 'Off the beat', sky: 'Under the lights' };
export const GONE = G.gone, FLAGS = Object.values(G.gates).flat();

const TALL = 22, SWING = 8;
function flag(L, x, w, y, { one, across }) {
  if (one) return Object.assign(L.gate(r1(x + one * w / 2), y - L.y, w), { kind: 'single', pole: x, pass: one });
  if (across) return Object.assign(L.gate(x, y - L.y, 0), { kind: 'closed', h: TALL, in: { x: r1(x - across * SWING * 1.5), y: r1(y - TALL * 0.6) }, out: { x: r1(x + across * SWING), y: r1(y + TALL * 0.5) } });
  return L.gate(x, y - L.y, w);
}
export const through = q => (q.kind === 'single' ? [[q.pole + q.pass * 7, q.y]] : q.kind === 'closed' ? [[q.in.x, q.in.y], [q.out.x, q.out.y]] : [[q.x, q.y]]);
const hump = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));
export const iceAt = (x, y) => !!G.ice && y > G.ice[0] + 12 - 30 * hump(x, 44, 20) + 3 * Math.sin(x * 0.19) && y < G.ice[1] - 12 + 30 * hump(x, 58, 19) + 3 * Math.sin(x * 0.17 + 1)
  && x > 15 + 8 * Math.sin(y * 0.031 + 2) + 3 * Math.sin(y * 0.083) && x < 85 + 8 * Math.sin(y * 0.027 + 5) + 3 * Math.sin(y * 0.071 + 1);
export function lay(S, P, L) {
  S.fast = (S.fast || 0) + (P.fast ?? 0);
  S.world = { kind: 'moonless', led: 'light', swell: { top: 1 }, pull: 1, ev: [], snow: 'firm', grip: 1, top: 1, lit: 0, dark: 0, at: 0, n: 0, best: 0, row: 0, lights: [], gone: 0 };
  for (const [k, rows] of Object.entries(G.gates)) { L.part(k, NAMES[k]); for (const [x, w, y, o] of rows) flag(L, x, w, y, o || {}); }
  for (const [x, y, name, , r] of G.trees || []) if (r && x > 1 && x < 99 && y > 6) S.obs.push({ x, y, r, kind: 'riw'.includes(name[0]) ? 'rock' : 'tree', big: true, edge: 1 });
}

export const BACK = [0, 0.05, 5, 0.3];
export function path(S) {
  const w = G.way; if (!w) return null; const P = S.tight && w.tight ? w.tight : w.safe, i = clamp(S.y / w.step, 0, P.x.length - 2), k = Math.floor(i), q = i - k;
  const e = lerp(P.x[k], P.x[k + 1], q) - S.x, vx = (P.x[k + 1] - P.x[k]) / w.step * (S.speed || 40);
  return lerp(P.t[k], P.t[k + 1], q) + e * BACK[0] + Math.sign(e) * Math.max(0, Math.abs(e) - BACK[2]) * BACK[3] + (vx - (S.vx || 0)) * BACK[1];
}
export const WAIT = 3000;

export const reach = W => Math.min(GLOW.used[1], GLOW.near + GLOW.used[0] * W.dark);
export function seen(S, i) {
  const W = S.world, q = S.gates[S.next]; if (i < 4 || i <= S.next + W.lit || W.gone) return true;
  return i === S.next + 1 && !!q && q.y - S.y < reach(W) * Math.max(40, S.speed || 0);
}

export const SNOWS = lies(SNOW), ROLL = { run: 3, back: 2, most: [-0.15, 0.24], over: 0.99 };
const NARROW = [[...G.ice, 50, 40], ...[[G.gates.firs, 140], [G.gates.great, 60]].map(([q, above]) => [q[0][2], q.at(-1)[2], above, 40])];
const calm = (x, y) => ss((y - 325) / 45) * NARROW.reduce((k, [y0, y1, above, below]) => k * (1 - ss((y - y0 + above) / 40) * ss((y1 + below - y) / 40)), 1) * ss((G.fin - 20 - y) / 40);
const roll = swells(SNOWS, calm, ROLL);

const say = (W, S, ...e) => W.ev.push([S.time, ...e]);
export const done = (S, q, n) => q.state === 1 && (!n || q.kind === 'closed' || Math.sign(n.x - q.x) * (S.vx || 0) > -GLOW.turn);
export function step(S, dt) {
  const W = S.world; if (!S.started || S.ended) return; const ice = iceAt(S.x, S.y); W.snow = ice ? 'ice' : 'firm'; W.grip = ice ? GLOW.ice : 1;
  while (W.at < S.next) {
    const q = S.gates[W.at], good = done(S, q, S.gates[W.at + 1]); W.lights[W.at++] = good ? 1 : 0;
    if (good) { W.lit = Math.min(GLOW.far, W.lit + 1); W.dark = 0; W.n++; W.row++; W.best = Math.max(W.best, W.row); say(W, S, 'lit', W.lit, r1(S.x), r1(S.y)); }
    else { say(W, S, W.lit ? 'out' : 'still', q.state === 1 ? 1 : 0, r1(S.x), r1(S.y)); W.lit = 0; W.dark++; W.row = 0; }
  }
  if (S.down > 0 && W.lit) { say(W, S, 'out', 0, r1(S.x), r1(S.y)); W.lit = W.row = 0; }
  if (!W.gone && S.y > GONE + 40) { W.gone = S.time; say(W, S, 'gone', W.n); }
  W.pull += (1 + GLOW.fast * W.lit - W.pull) * Math.min(1, 3 * dt); W.top = W.pull * roll(S, W, dt);
}

export const NARROWS = G.gates.great.length;
const FIRST = FLAGS.findIndex(f => f[2] === G.gates.great[0][2]), outs = (S, a, b) => S.world.ev.filter(e => /^(out|still)$/.test(e[1]) && e[4] > a && e[4] <= b);
const spell = i => [i > FIRST ? G.gates.great[i - FIRST - 1][2] + TALL : G.gates.great[0][2] - TALL, FLAGS[i][2] + TALL];
export const keptLit = S => G.gates.great.filter((_, i) => S.world.lights[FIRST + i] && !outs(S, ...spell(FIRST + i)).length).length;
export const wentOut = S => outs(S, G.gates.great[0][2] - TALL, G.gates.great.at(-1)[2] + TALL).map(e => ({ k: 'glow', x: e[3], y: e[4] }));

export const spot = S => S.gates.filter(g => g.y < G.gates.great[0][2] - 60).at(-1).y + 1;
export function afresh(S) { const W = S.world; Object.assign(W, { at: S.next || 0, lit: S.y > 8 ? GLOW.far : 0, dark: 0, n: S.next || 0, best: 0, row: 0, gone: S.y > GONE + 40 ? S.time - 9 : 0, top: 1, pull: 1 }); W.lights = Array.from({ length: W.at }, () => 1); }
export function words(S, g) {
  const W = S.world, at = { x: g.x, y: g.y };
  if (g.y === G.gates.sky[0][2]) return ['Your light goes on without you. Keep straight down: the next flags aren’t far.', at];
  if (g.y > GONE) return ['All the light you made is standing over the hill now. Ski home under it.', at];
  if (g.y === G.gates.firs[0][2]) return ['These flags stand alone. Ski close by each one, on the side its light falls on.', at];
  if (iceAt(g.x, g.y - 20) && g.y < G.gates.drop[1][2]) return ['Black ice: your skis slide wide on it. Begin every turn early.', at];
  if (g.y === G.gates.five[0][2]) return ['Turn in time and you’ll never meet the rocks. They stand where a late turn ends.', at];
  if (g.kind === 'closed') return null;
  if (!W.lit && W.dark) return ['The light has gone out. Aim early for the flag that glows: one good turn brings it back.', at];
  if (W.lit < GLOW.far) return ['Be turning back before you reach the flags. Your tracks light up, and the light runs ahead of you.', at];
  return null;
}
export const tally = (S, most = 0) => { const n = S.world.n; return { label: 'Turns lit', n, text: `${n} of ${FLAGS.length}`, best: !most ? '' : most > n ? 'best ' + most : most === n ? 'your best' : 'new best' }; };
