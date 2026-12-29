import { hitAnimal } from './slalomimpact.js';
import { PICS, LAY as G } from './slalomreinlay.js';
import { A, BACK, FENCES, FIRST, GONE, HERD, MANY, SINCE, ST, V, WITH, X, Y, bankAt, gather, herdRun, wideAt, newHerd, onSeg, peel, setOff } from './slalomreinherd.js';
export { G as LAYOUT, PICS };
const { abs, min, max, sign, hypot, sin } = Math, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, r1 = v => Math.round(v * 10) / 10;

export const NEED = [0, 0, 22, 26, MANY];
export const RUN = { hear: 118, go: 74, pull: 0.10, slow: 0.35, more: 0.2 };
export const PACE = { near: 27, shy: 38, soft: 11, wary: 20, far: 66, wheel: 2.4, turn: 0.30, from: G.rivers[0].y - 125, to: G.rivers.at(-1).y + 60, quick: 1.18, v: 40 };

const WAYS = [...G.open.map((q, i) => ({ ...q, i })), ...G.rivers.map(q => ({ ...q, w: q.half * 2, i: -1 }))].sort((a, b) => a.y - b.y);
export function lay(S, P, L) {
  S.fast = (S.fast || 0) + (P.fast ?? 0);
  S.world = { kind: 'reindeer', carries: true, ev: [], herd: newHerd(), off: null, heard: null, n: FIRST, near: FIRST, need: NEED, cx: 50, cy: 155, last: 114, first: 196, long: 76, sent: 0, own: false, hy: 0, hv: 0, fear: 0, worry: 0, wheel: 0, wheels: 0, wx: 50, wy: 0, wr: 1, ease: 0, home: null, top: 1, pace: 1, bump: -9 };
  const names = [['first', 'The first groups', 0], ['pair', 'One after the other', G.open[0].y + 20], ['river', 'The river', PACE.from + 60], ['run', 'The ones on the move', PACE.to]];
  WAYS.forEach((q, i) => { while (names.length && names[0][2] <= q.y) L.part(...names.shift()); L.gate(q.x, q.y + (q.half ? 6 : 0) - L.y, q.w); }); for (const n of names) L.part(...n);
  L.part('pen', 'The pen', G.open.at(-1).y + 20); L.end = G.fin - 48;
}
export const WAIT = 5200;
export const strings = () => ({ all: 0, items: [] }), gaps = () => true;
export const led = () => true, untied = true, restAt = 0.17;
export const spot = S => S.gates.at(-1).y;
export const judge = (S, gate) => { const W = S.world, i = WAYS[gate.n - 1] ? WAYS[gate.n - 1].i : -1; if (i >= 0) return (W.through && W.through[i] || 0) >= 0.5 * (W.at && W.at[i] || MANY); return true; };

export const strayed = S => {
  const W = S.world, r = W.round || {}, out = G.groups.filter((q, g) => r[g] === -1).map(q => ({ k: 'herd', x: q.x, y: q.y })), of = new Set(G.groups.flatMap((q, g) => (r[g] === -1 ? q.who : [])));
  if (W.herd.some((h, i) => h[ST] === GONE && !of.has(i))) out.push({ k: 'herd', x: 50, y: G.strays[0][0] }); return out;
};

const say = (W, S, ...e) => W.ev.push([S.time, ...e]);
export function step(S, dt, ev = [], down = null) {
  const W = S.world; if (!S.started) return; const H = W.herd, tell = (...e) => say(W, S, ...e);
  const first = 114; if (W.heard == null && S.y > first - RUN.hear) { W.heard = S.time; tell('hear'); } if (W.off == null && S.y > first - RUN.go) { W.off = S.time; setOff(H); { const lo = Math.min(...H.map(h => h[Y])); W.wake = H.map((h, i) => 0.05 + 0.007 * (h[Y] - lo) + 0.3 * Math.abs(Math.sin(i * 7.7))); } W.long = (W.first - W.last) * HERD.close; tell('off'); }
  let top = 1; if (W.off == null) { W.top = 1; return; }
  gather(S, W, dt, tell);
  while (W.sent < G.strays.length && S.y > G.strays[W.sent][0]) { const [, s, n] = G.strays[W.sent++]; peel(S, W, s, n, tell); }
  if (!S.ended) pace(S, W, dt, tell);
  const was = H.map(h => h[Y]); herdRun(S, W, dt, tell);
  G.open.forEach((q, i) => { let n = 0; H.forEach((h, k) => { if (h[ST] === WITH && h[Y] >= q.y && was[k] < q.y && abs(h[X] - q.x) <= q.w / 2 + 1.5) n++; }); if (n) { W.at ||= []; W.through ||= []; if (!W.at[i]) W.at[i] = W.near; W.through[i] = (W.through[i] || 0) + n; } });
  if (S.ended) return;
  fence(S, W, dt, ev); river(S, W, dt); meets(S, W, dt, ev, down, tell);
  top *= 1 + RUN.more * max(0, W.n - FIRST) / (MANY - FIRST) - RUN.slow * ((W.lost || 0) / MANY); if (W.own) top *= PACE.quick * (1 - PACE.turn * min(1, abs(S.vx) / 46)); if (W.wheel > 0) top *= clamp((W.wy - 28 * W.wr - 12 - S.y) / 60, 0.02, 0.10);
  W.pace += clamp(top - W.pace, -2.2 * dt, 1.3 * dt); W.top = W.pace;
}
function pace(S, W, dt, tell) {
  const P = PACE, on = W.cy > P.from && S.y < P.to; if (on && !W.own) { W.own = true; W.hy = max(W.cy, S.y + 78); W.hv = S.speed; W.fear = 0; W.ease = S.time + 1.6; } if (!on) { if (W.own) { W.own = false; W.wheel = W.worry = 0; } return; }
  let b = 1e9; for (const h of W.herd) if (h[ST] === WITH && !(h[SINCE] > 0 && S.time - h[SINCE] < 3)) b = min(b, hypot(max(0, h[Y] - S.y), 0.6 * (h[X] - S.x))); W.back = b;
  if (W.wheel > 0) { W.worry = 1; W.wheel -= dt; W.hv = 0; W.wy = max(W.wy, min(S.y + 28 * W.wr + 13, W.wm)); if (W.wheel <= 0) { W.wheel = 0; W.fear = 0; W.hy = max(W.cy + 8, S.y + 74); W.hv = P.v * 1.15; W.ease = S.time + 1.7; tell('settled'); } return; }
  const q = G.rivers.find(q => W.cy > q.y - 105 && W.last < q.y + 8), over = W.cy > G.rivers.at(-1).y - 4, lim = q ? P.shy : P.near; W.lim = lim; const v = P.v * (1 - RUN.slow * ((W.lost || 0) / MANY));
  W.fear = S.time < W.ease || over || W.met && S.time - W.met[0] < 1.5 ? 0 : clamp(W.fear + (b < lim ? (lim - b) / P.soft : -1.1) * dt, 0, 1); W.hv += ((b > P.far ? v * 0.55 : b < lim ? v * 1.14 : v) - W.hv) * 1.6 * dt; W.hy += W.hv * dt;
  W.worry += ((over ? 0 : max(W.fear, ss(lim + P.wary, lim - 2, b))) - W.worry) * min(1, 5 * dt);
  if (W.fear >= 1 && W.cy < (q ? q.y - 14 : 1e9)) { W.wheel = P.wheel; W.bank = q ? q.y - 3 : 1e9; W.turned = S.time; W.wheels++; W.wx = clamp(W.cx, 28, 72); W.wy = q ? min(max(S.y + 42, W.cy + 6), q.y - 34) : max(S.y + 42, W.cy + 6); W.wr = q ? clamp((q.y - 8 - W.wy) / 28, 0.6, 1) : 1; W.wm = q ? q.y - 8 - 28 * W.wr : 1e9; tell('wheel', r1(W.wx), r1(W.wy)); } else if (W.fear >= 1) W.fear = 0.9;
}
const RAIL = 3.8, sideOf = (f, x, y) => sign((f[2] - f[0]) * (y - f[1]) - (f[3] - f[1]) * (x - f[0]));
function fence(S, W, dt, ev) {
  if (S.y > G.fin - 4) { W.stood = null; return; }
  for (const f of FENCES) {
    if (S.y < f[1] - 3 || S.y > f[3] + 1.5) continue;
    const inn = sign(f[2] - f[0]), was = W.stood && sideOf(f, W.stood[0], W.stood[1]); let m = 0;
    if (was && S.y > f[1] && S.y < f[3] && sideOf(f, S.x, S.y) !== was) { const on = f[0] + (f[2] - f[0]) * (S.y - f[1]) / (f[3] - f[1]); m = on - was * RAIL * hypot(f[2] - f[0], f[3] - f[1]) / (f[3] - f[1]) - S.x; }
    else { const [ex, ey] = onSeg(S.x, S.y, f), e = hypot(ex, ey); if (e >= RAIL || e < 1e-6) continue; m = (RAIL - e) * (abs(ex) > 0.2 ? sign(ex) : inn); }
    S.x += m; S.tx = clamp(S.tx + m, 4, 96); S.carry = (S.carry || 0) + m; S.speed *= 1 - 0.8 * dt; if (S.time - W.bump > 0.6) say(W, S, 'rail', r1(S.x), r1(S.y)); W.bump = S.time;
  }
  W.stood = [S.x, S.y];
}
function river(S, W, dt) {
  for (const q of G.rivers) { const y = bankAt(q, S.x), d = y - S.y, e = S.x - q.x, w = q.half - 2.6 + max(0, d - 6) * 0.9; if (d > 34 || S.y > y + wideAt(q, S.x) + 3 || abs(e) <= w) continue; const m = -sign(e) * min(abs(e) - w, 95 * dt); S.x += m; S.tx = clamp(S.tx + m * 0.8, 4, 96); S.carry = (S.carry || 0) + m * 0.8; if (S.vx * e > 0) S.vx *= 1 - min(1, 7 * dt); }
}
const MEET = { long: 6.4, wide: 4, knock: 15, touch: 5, again: 1.3 };
function meets(S, W, dt, ev, down, tell) {
  if (S.guess || S.down > 0 || S.air > 0 || W.wheel > 0) return;
  for (let i = 0; i < W.herd.length; i++) {
    const h = W.herd[i], dx = S.x - h[X], dy = S.y - h[Y]; if (abs(dx) > 13 || abs(dy) > 13) continue;
    const s = sin(h[A]), c = Math.cos(h[A]), al = dx * s + dy * c, si = dx * c - dy * s, e = hypot(al / MEET.long, si / MEET.wide), vx = s * h[V], vy = c * h[V];
    if (dy < 0) h[X] -= sign(dx || 1) * 9 * ss(12, 5, hypot(dx, dy)) * dt;
    if (e > 1 || S.time - (W.hit ?? -9) < MEET.again) continue;
    const d = hypot(dx, dy) || 1, into = -((S.vx - vx) * dx + (S.speed - vy) * dy) / d, hers = -(S.vx * dx + S.speed * dy) / d; if (into < MEET.touch || hers < 3) continue;
    const full = into > MEET.knock && hers > 0.6 * into && S.time > (W.shaky ?? -9), k = hitAnimal(S, 'reindeer', { x: h[X], y: h[Y] }, ev, { vx, vy, ...(full ? { floor: MEET.knock * 0.5 } : { floor: 1e9, brush: 0.42 }) });
    W.hit = S.time; W.hits = (W.hits || 0) + 1; h[A] = clamp(h[A] - sign(dx || 1) * (full ? 0.8 : 0.45), -1.3, 1.3); h[V] = max(h[V], full ? 52 : 40); tell('hit', i, k.fall ? 1 : 0, r1(h[X]), r1(h[Y]));
    if (k.fall && down) { down(S, 'elk', { x: h[X], y: h[Y], kind: 'reindeer' }, null, k); W.shaky = S.time + S.down + 2.2; ev.push({ fall: { kind: 'reindeer', x: h[X], y: h[Y] }, hit: k.hit }); }
    return;
  }
}
function drive(W, H, to, T) { const need = (to - W.cx) / T; let v = 0, n = 0; for (const h of H) if (h[ST] === WITH) { v += sin(h[A]) * h[V]; n++; } v /= n || 1; return W.cx - clamp(need * 0.5 + (need - v) * 0.42, -27, 27); }
export function path(S) {
  const W = S.world, H = W.herd; if (W.off == null || S.y > G.fin - 40) return 50;
  const gate = G.open.find(q => q.y > S.y - 1), past = gate && W.cy > gate.y + 4, room = gate ? gate.y - S.y : 1e9;
  let x; const g = (G.groups || []).find((q, i) => !(W.round && W.round[i])), far = g ? min(...g.who.map(i => H[i][Y])) - S.y : 1e9;
  const met = W.met && S.time - W.met[0] < 0.6 ? H.filter((h, i) => G.groups[W.met[2]].who.includes(i) && h[Y] < S.y + 30 && h[Y] > S.y - 6 && h[X] * W.met[1] > 50 * W.met[1] - 40 ) : [];
  if (met.length) x = (max(...met.map(h => h[X] * W.met[1])) + 10) * W.met[1];
  else if (g && g.by && far < 175 && W.cy < g.y + 24 && !(W.own && (W.last < G.rivers.at(-1).y + 14 || S.y < G.rivers.at(-1).y + 12))) x = drive(W, H, g.x - g.s * 13, max(0.4, (g.y - W.cy) / 50));
  else if (far < 112 && !g.by) x = (max(...g.who.map(i => H[i][X] * g.s)) + 6) * g.s;
  else if (W.own) { if (W.wheel > 0) return S.x; const q = G.rivers.find(q => q.y > S.y - 12), c = q ? q.x : 50; if (q && q.y - S.y < 60) return q.x; const far = min(W.back ?? 99, W.last - S.y), wide = far < (W.lim || 30) + 26 ? 26 : 7; x = c + (wide > 20 ? wide * sign(sin(S.time * 3.1)) : wide * sin(S.time * 1.6)); }
  else {
  const lost = H.filter(h => abs(h[ST]) === 1 && h[Y] > S.y + 6);
  if (lost.length) { const s = lost[0][ST]; x = max(...lost.filter(h => h[ST] === s).map(h => h[X] * s)) * s + s * 10; }
  else { const q = G.open.find(q => q.y > W.cy - 3); x = drive(W, H, q ? q.x : 50, q ? max(0.4, (q.y - W.cy) / 50) : 1); } }
  if (gate && room < 90) { const w = gate.w / 2 - 8.5 + max(0, room - 52) * 0.8; x = clamp(x, gate.x - w, gate.x + w); }
  return clamp(x, 5, 95);
}
export const tally = (S, most = 0) => { const n = S.world.n; return { label: 'Reindeer home', n, text: `${n} of ${MANY}`, best: most > n ? 'best ' + most : most === n && most ? 'your best' : most ? 'new best' : '' }; };
export function words(S, g) { return null; }
export function afresh(S) { const W = S.world; W.stood = null; const on = S.y > 60; if (!on) return; W.ease = 0; W.met = null; for (const h of W.herd) h[SINCE] = -9; W.off = W.heard = S.time - 9; W.ev.length = 0; W.sent = G.strays.filter(q => q[0] < S.y).length; }
