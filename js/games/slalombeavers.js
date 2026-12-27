import { askTap, tapClock, tapSettled } from './slalomtap.js';
import { PICS, GATES, LAY as G } from './slalombeaverslay.js';
import { put as standing, spotOf, stand, wild } from './slalombeaversstand.js';
import { LAND, swell } from './slalombeavershills.js';
export { G as LAYOUT, PICS, GATES, spotOf };

const { abs, min, max, sign, sin, PI } = Math;
const LIFT = 0.115;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const r1 = v => Math.round(v * 10) / 10;

export const TURN = { from: 26, to: 1.5, back: 10, least: 0.42 };
export const ICE = { top: 1.3, gain: 24, most: 74, slack: [6, 32] };
export const PUSH = { from: 56, full: 8, fades: 0.8, near: 8, far: 45, least: 0.8, half: 12, gone: 0.26 };
export const CUT = { near: 13, far: 7, back: 4, wide: 46, slides: 0.66 };
export const DAM = { half: 20, air: 0.62, keep: 0.72, shove: 0.85, for: 1.7, gives: 26 };
export const WASH = { keep: [0.8, 0.68], wide: 3 };
export const SKIM = { least: 44 };
export const POOL = { in: 0.55, keep: 0.72, mid: (D, x) => { const y = damAt(D, x); return y - level(D, y) + 2.6; } };
export const LEAP = { tap: { early: 0.95, late: 0.12 }, air: [1.05, 1.3], arc: [6, 11], clean: 0.2, slide: 0.55 };
export const POCKET = { at: 0.78, more: 0.17, less: 0.05 };
export const WAVE = { speed: [44, 66], builds: [0.9, 1.26, 640], far: [0.36, 1.2], half: [11, 14.5], foam: 0.85, high: [4, 10.5], back: 0.35 };

const along = (P, y) => { let i = 1; while (i < P.length - 1 && P[i][1] < y) i++; const a = P[i - 1], b = P[i], q = clamp((y - a[1]) / (b[1] - a[1] || 1), 0, 1); return a[0] + (b[0] - a[0]) * q; };
const lineX = y => { const i = clamp(y / 6, 0, G.way.length - 1.001), n = Math.floor(i); return lerp(G.way[n][0], G.way[n + 1][0], i - n); };
export const waveX = lineX;
export const pondUp = y => G.last.z * clamp((y - G.last.y0 - 22) / (G.last.lip - G.last.y0 - 22), 0, 1);
function adrift(S, W, dt) {
  const V = W.wave, e = V && V.how === 'fall' ? S.time - V.t : 9; if (e > 4 || !S.collect) return;
  S.collect.loose.forEach((q, i) => { if (q.at < V.t - 0.1 || q.got || abs(q.x - waveX(q.y)) > 13) return; const k = 0.5 + 0.7 * ((i * 0.618) % 1), d = 44 * k * Math.exp(-e / (1 + 0.6 * k)) * dt; q.x = clamp(q.x + 0.7 * (waveX(q.y + d) - waveX(q.y)) + (k - 0.85) * 5 * Math.exp(-e) * dt, 4, 96); q.y += d; });
}
const PONDS = G.dams.map((D, i) => ({ D, i, S: D.shore || [], gap: D.last ? G.gaps.length : D.gap })).filter(q => q.D.ice), pondOf = i => PONDS.find(q => q.i === i);
const banks = (S, y) => { const i = clamp((y - S[0][0]) / 4, 0, S.length - 1.001), n = Math.floor(i); return [lerp(S[n][1], S[n + 1][1], i - n), lerp(S[n][2], S[n + 1][2], i - n)]; };
export const shores = (i, y) => banks(pondOf(i).S, y);
export const pondAt = (x, y) => { for (const { S, i } of PONDS) if (S.length && y >= S[0][0] && y <= S.at(-1)[0] + 3) { const [a, b] = banks(S, y); return x >= a && x <= b ? i : -1; } return -1; };
export const damAt = (D, x) => { const C = D.c, k = C.findIndex((p, j) => j && (x - C[j - 1][0]) * (x - p[0]) <= 0); if (k < 1) return null; const a = C[k - 1], b = C[k]; return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0])); };
const level = (D, y) => LIFT * max(0, y - D.y0);
export const gaps = (S, y0, y1) => G.gaps.some(q => y1 > q.y - 36 && y0 < q.y + 54) || (y1 > G.last.lip - 40 && y0 < G.last.lip + 110);
export const turnOf = i => G.turns.findIndex(t => t.g.includes(i));
export const MOST = G.gaps.length + 1 + G.turns.reduce((n, t) => n + (t.lead ? 1 : t.leaks.length), 0);
const RIDE = G.gates.filter(q => q[2] > G.last.lip);
export const share = W => W.kept / MOST;
export const waveEnd = W => lerp(G.wave.y0, G.wave.y1, lerp(...WAVE.far, share(W)));

export function lay(S, P, L) {
  S.fast = (S.fast || 0) + (P.fast ?? 0);
  S.world = { kind: 'beavers', steady: true, ownEye: true, ev: [], tap: askTap('dam', G.last.lip, LEAP.tap), open: G.gaps.map(() => 0).concat(0), past: G.dams.map(() => 0), pond: -1, push: 0, shove: 0, aim: 0, hit: null, cut: null, free: G.dams.map(() => 0), turns: G.turns.map(() => 0), leaks: G.leaks.map(() => 0), washed: G.leaks.map(() => 0), kept: 0, bend: null, fled: {}, hauls: null, dunk: null, fell: null, rose: null, again: null, off: null, round: null, most: null, still: 0,
    up: 0, eye: 0, eyeV: 0, on: 'snow', hop: null, drop: null, foam: 0, wave: null, grip: 1, top: 1, ease: 0, land: LAND.fresh({}) };
  const put = ([x, w, y]) => L.gate(x, y - L.y, w), g = (a, b) => G.gates.slice(a, b).forEach(put);
  const from = (id, name, k, up, y0) => { const a = k, b = NEXT[id] ?? G.gates.length; L.part(id, name, y0 ?? G.gates[a][2] - up); g(a, b); }, at = (k, n = 0) => G.turns[k].g[0] + n, NEXT = { top: at(0), lead: at(1), cut: at(1, 2), third: at(2), meadow: at(4), wide: at(5), great: at(5, 2), last: G.gates.findIndex(q => q[2] > G.last.lip) };
  from('top', 'The top pond', 0, 0, 0); from('lead', 'Lead the water', at(0), 24); from('cut', 'Cut the ice', at(1), 24); from('third', 'Fast across', at(1, 2), 40); from('meadow', 'Round the meadow', at(2), 24);
  from('wide', 'From bank to bank', at(4), 24); from('great', 'The great leak', at(5), 24); from('last', 'The last pond', at(5, 2), 40); from('wave', 'Ride the water', NEXT.last, 0, G.last.lip);
  standing(S);
  S.obs.sort((a, b) => a.y - b.y);
}
const LODGES = (G.stands || []).filter(q => q[2] === 'h').map(([x, y, , r]) => ({ x, y, r: r + 5 }));
const round = (S, x) => {
  for (const o of LODGES) { const dy = o.y - S.y; if (dy < -o.r || dy > 60 || abs(S.x - o.x) > 45) continue; const side = S.x < o.x ? -1 : 1, at = o.x + side * o.r, open = side < 0 ? at > 5 : at < 95; if (!open) return dy > -o.r * 0.6 ? o.x - side * o.r : x; if ((x - at) * side < 0 && dy > -o.r * 0.6) return at; }
  return x;
};
export const path = S => {
  const y = S.y + 3 + (S.speed || 40) * 0.145, x = round(S, lineX(y)), V = S.world.wave; if (!S.tight || !V || !V.on || y > V.end - 20) return x;
  const g = goes(y); let off = green(V) * POCKET.at * ss((abs(g) - 0.15) / 0.5); for (const q of RIDE) off = min(off, q[1] / 2 - 3.5 + abs(y - q[2]) * 0.4); return x - sign(g) * max(0, off);
};
export const EYE = { quick: 4.6 };
export const flown = (S, y) => y > G.last.lip - 4 && y < G.last.lip + 80;
const SHOULDER = { wide: 13, long: 44, foot: 20 }, leaves = PONDS.map(q => { const Y = G.way.filter(([x, y]) => pondAt(x, y) === q.i).map(p => p[1]); return Y.length ? max(...Y) : q.D.y0; });
export const lies = (x, y) => swell(x, y) + PONDS.reduce((m, q, n) => {
  const { D, S } = q; if (D.last || !S.length || y < D.y0 || y > S.at(-1)[0] + 60) return m; const h = level(D, y), end = damAt(D, x), gap = G.gaps[D.gap];
  if (end != null && y > end) { const k = gap && 1 - ss((abs(x - gap.x) - DAM.half) / 5); return k ? max(m, level(D, end) * ss((end + SHOULDER.foot - y) / SHOULDER.foot) * k) : m; }
  const [a, b] = banks(S, y), d = max(a - x, x - b, 0); return max(m, h * (1 - ss(d / SHOULDER.wide)) * (gap ? 1 : 1 - ss((y - leaves[n]) / SHOULDER.long) * ss(d / 5)));
}, 0);
export const keepsThumb = S => !!S.world.hop;
export const spot = () => G.last.lip - 10;
export function afresh(S) {
  const W = S.world, y = S.y, on = pondAt(S.x, y), P = PONDS.find(q => q.i === on); let n = 0;
  Object.assign(W, { open: [...G.gaps.map(q => (y > q.y ? 1 : 0)), y > G.last.lip ? 1 : 0], past: G.dams.map(D => (y > max(...D.c.map(p => p[1])) ? 1 : 0)), pond: on, push: 0, shove: 0, hit: null, cut: null, free: G.dams.map(() => 0), bend: null, hop: null, drop: null, up: 0, eye: 0, eyeV: 0, foam: 0, wave: null, ease: 0, on: on < 0 ? 'snow' : 'ice', top: 1, kept: 0, washed: G.leaks.map(() => 0), fled: {}, hauls: null, dunk: null, fell: null, rose: null, again: null, off: null, round: null, most: null, still: 0, land: LAND.fresh({}) });
  W.leaks = G.leaks.map((q, k) => (y > leaves[PONDS.findIndex(p => p.i === q.dam)] ? 1 : 0)); W.turns = G.turns.map(t => (t.lead ? +(G.gates[t.g[0]][2] - TURN.from < y) : +t.leaks.every(k => W.leaks[k]))); W.free = G.dams.map((D, i) => (G.leaks.some((q, k) => q.dam === i && W.leaks[k]) ? -9 : 0));
  n = W.open.filter(Boolean).length + W.leaks.filter(Boolean).length + G.turns.filter((t, i) => t.lead && W.turns[i]).length; W.kept = n;
  if (P && P.D.ice === 'burst') W.push = clamp((y - P.S[0][0]) / 60, 0, 1); else if (P) W.cut = { i: on, s: P.D.from, tip: S.x, x: S.x + P.D.from * CUT.wide, y: r1(y), off: 0 };
  W.tap = y > G.last.lip - 30 ? null : askTap('dam', G.last.lip, LEAP.tap);
}
export function words(S, g) {
  const T = G.turns.find(t => G.gates[t.g[0]][2] >= g.y - 1 && G.gates[t.g[0]][2] < g.y + 60), k = G.gaps.findIndex(q => q.y > g.y && q.y < g.y + 130);
  if (S.y < G.last.lip && g.y > G.last.y0 - 20) return ['The last pond is full. Go fast and straight across it, and tap at the top of the dam to leap off. All the water comes with you.', { x: 50, y: G.last.lip }];
  if (S.y > G.last.lip) return ['Stay on the green face of the wave. The white water slows you, and too long in it the wave goes on without you.', { x: waveX(g.y), y: g.y }];
  if (k >= 0) return ['Ski fast and straight over the frozen pond. You push a wave along under the ice, and it breaks the dam.', { x: G.gaps[k].x, y: G.gaps[k].y - 40 }];
  if (T && T.lead) return ['The water is following you. Make one round turn through the gates: the snow you push up holds it in.', { x: g.x, y: g.y }];
  if (T) return ['This dam is leaking. Make one long turn over the ice, all the way from one bank to the other. That cuts it free, and it slides over the hole.', { x: g.x, y: g.y }];
  return null;
}
export const astray = S => S.world.ev.filter(e => (e[1] === 'lost' || e[1] === 'leaks' || e[1] === 'held') && e[4] != null).map(e => ({ k: 'water', x: e[3], y: e[4] }));
export const tally = (S, most) => { const n = S.world.kept; return { label: 'Water saved', n, text: `${n} of ${MOST}`, best: most > n ? `${most} of ${MOST}` : '' }; };

const say = (W, S, ...e) => W.ev.push([S.time, ...e]);
const stumble = (S, side, ev) => { S.stumble = { at: S.time, side }; S.flow = 0; ev.push({ wobble: true, scrape: true }); };

export function step(S, dt, ev = [], goDown = null) {
  const W = S.world; if (!S.started || S.ended) return;
  const L = W.land, own = S.air > 0 || S.down > 0 || !!(W.wave && W.wave.on); if (own) LAND.fresh(L); else LAND.weigh(S, L, dt, ev, W.pond >= 0);
  if (goDown) stand(S, W, dt, ev, goDown); wild(S, W, ev);
  W.grip = L.grip; W.top = 1; W.drive = false; ice(S, W, dt, ev); dams(S, W, ev); turns(S, W, dt, ev); wash(S, W, ev);
  W.ease = abs(W.ease) < 0.02 ? 0 : W.ease * Math.exp(-9 * dt);
  if (S.down > 0) { const V = W.wave; if (V && (V.on || (W.hop && V.left == null))) { V.f ??= S.y; leave(S, W, 'fall'); } W.hop = null; W.up = W.wave && W.wave.how === 'fall' ? tossed(W.wave, S) : 0; }
  else if (W.drop) drop(S, W); else if (W.hop) fly(S, W, dt); else if (W.wave && W.wave.on) ride(S, W, dt, ev); else if (S.y > G.last.y0 + 10 && S.y < G.last.lip + 14 && !W.hopped) last(S, W, dt, ev); else W.up = lies(S.x, S.y) + W.ease + L.up;
  if (S.down > 0) W.shove = 0; if (W.shove > 0) { W.top = max(W.top, 1 + (ICE.top - 1) * DAM.shove * ss(W.shove * 2)); if (W.pond < 0) { if (S.speed < ICE.most) S.speed += DAM.gives * W.shove * dt; W.shove = max(0, W.shove - dt / DAM.for); } }
  if (!own && W.pond < 0) { LAND.run(S, L, dt); W.top *= lerp(L.top, 1, 0.7 * ss(W.shove * 2)); }
  if (W.wave && !W.wave.done) roll(S, W, dt); if (W.wave) adrift(S, W, dt);
  { const w = EYE.quick, hump = W.hop || (W.wave && W.wave.on) ? 0 : W.up; W.eyeV += (w * w * (W.up - hump - W.eye) - 2 * w * W.eyeV) * dt; W.eye += W.eyeV * dt; }
}
const water = (W, ev, n = 1) => { for (let i = 0; i < n; i++) { W.kept++; ev.push({ tick: 'water' }); } };
function ice(S, W, dt, ev) {
  const was = W.pond, i = S.air > 0 || S.down > 0 || (W.wave && W.wave.on) ? -1 : pondAt(S.x, S.y), q = PONDS.find(p => p.i === i); W.pond = i;
  if (i !== was) { if (i >= 0 && !W.past[i]) say(W, S, 'ice', i, r1(S.x), r1(S.y)); if (was >= 0) W.cut = null; if (i < 0) W.push = 0; if (!(W.wave && W.wave.on)) W.on = i < 0 ? (S.air > 0 ? 'air' : 'snow') : 'ice'; }
  for (const p of PONDS) if (p.D.ice === 'cut' && W.free[p.i] > 0 && S.time >= W.free[p.i] + CUT.slides) { W.free[p.i] = -9; G.leaks.forEach((l, k) => { if (l.dam === p.i && W.leaks[k] === 0) { W.leaks[k] = 1; water(W, ev); say(W, S, 'packed', k, r1(S.x), r1(S.y)); } }); W.turns[G.turns.findIndex(t => t.ice === p.i)] = 1; }
  if (W.hit && S.time >= W.hit.at + PUSH.gone) { W.hit = null; }
  if (q && q.D.ice === 'cut' && !W.free[i] && !(W.dunk && W.dunk[i])) G.leaks.forEach((l, k) => { if (l.dam === i && !W.leaks[k] && ((S.x - l.x - l.side) / (11.5 + 6 * l.w)) ** 2 + ((S.y - W.up - POOL.mid(q.D, l.x)) / (11 + 3.4 * l.w)) ** 2 < POOL.in) { (W.dunk ||= {})[i] = 1; S.speed *= POOL.keep; stumble(S, sign(S.x - l.x) || 1, ev); say(W, S, 'wash', k, r1(S.x), r1(S.y - W.up)); } });
  if (!q) return; { const k = 1 - clamp((abs(S.vx) - ICE.slack[0]) / (ICE.slack[1] - ICE.slack[0]), 0, 1); W.top = lerp(1, ICE.top, k); if (S.speed < ICE.most) S.speed += ICE.gain * k * dt; } if (q.D.ice === 'burst') push(S, W, dt, ev, q); else cuts(S, W, ev, q);
}
export const ahead = p => PUSH.near + PUSH.far * p;
function push(S, W, dt, ev, q) {
  if (W.open[q.gap]) return; const g = S.speed - PUSH.from; W.push = clamp(W.push + (g > 0 ? g / PUSH.full : -PUSH.fades) * dt, 0, 1); const T = q.D.last ? { x: G.last.x, y: G.last.lip } : G.gaps[q.gap];
  W.aim = S.x + S.vx / S.speed * (T.y - S.y); if (W.push < PUSH.least || S.y + ahead(W.push) < T.y - 5 || abs(W.aim - T.x) > PUSH.half) return;
  W.open[q.gap] = 1; if (!q.D.last) W.shove = 1; W.hit = { k: q.gap, at: S.time }; water(W, ev); say(W, S, 'burst', q.gap, r1(S.x), r1(S.y));
}
function cuts(S, W, ev, q) {
  if (W.free[q.i]) return; const [a, b] = banks(q.S, S.y), C = W.cut;
  if (!C || C.off) { const s = b - a < CUT.wide ? 0 : S.x - a < CUT.near ? -1 : b - S.x < CUT.near ? 1 : 0; if (s && !C) { W.cut = { i: q.i, s, tip: S.x, x: r1(S.x), y: r1(S.y), off: 0 }; say(W, S, 'bite', q.i, r1(S.x), r1(S.y)); } return; }
  const on = (C.tip - S.x) * C.s; if (on > 0) C.tip = S.x; else if (on < -CUT.back) { const left = C.s < 0 ? C.tip - a : b - C.tip; if (left < CUT.near + 6) { C.tip = S.x; return; } C.off = 1; say(W, S, 'stops', q.i, r1(C.tip), r1(S.y)); return; }
  if ((C.s < 0 ? b - S.x : S.x - a) < CUT.far && abs(S.x - C.x) > CUT.wide) { W.free[q.i] = S.time; W.cut = null; say(W, S, 'cutfree', q.i, r1(S.x), r1(S.y)); }
}
function dams(S, W, ev) {
  for (const { D, i, gap } of PONDS) {
    if (W.past[i] || D.last) continue; const y = damAt(D, S.x); if (S.y < (y ?? max(...D.c.map(p => p[1])))) continue; W.past[i] = 1;
    if (D.ice === 'burst' && !W.open[gap]) { W.open[gap] = -1; say(W, S, 'held', gap, r1(S.x), r1(S.y)); }
    if (D.ice === 'cut' && !W.free[i]) { W.free[i] = -1; G.leaks.forEach((l, k) => { if (l.dam === i) { W.leaks[k] = -1; say(W, S, 'leaks', k, r1(S.x), r1(S.y)); } }); W.turns[G.turns.findIndex(t => t.ice === i)] = -1; }
    if (W.open[gap] > 0 && !(S.down > 0) && abs(S.x - G.gaps[gap].x) < DAM.half) { W.shove = 1; continue; } if (y == null || S.air > 0 || S.down > 0) continue;
    W.pond = -1; W.cut = null; S.speed *= DAM.keep; S.air = DAM.air; S.flight = { air: DAM.air, zone: null, jump: false }; W.drop = { h: level(D, y), T: DAM.air }; W.up = W.drop.h; ev.push({ jump: { x: r1(S.x), y: r1(S.y), half: 10, big: false } }); say(W, S, 'sticks', i, r1(S.x), r1(S.y));
  }
}
function drop(S, W) { const p = clamp(1 - S.air / W.drop.T, 0, 1); W.up = W.drop.h * (1 - p * p); if (S.air > 0) return; W.drop = null; W.up = 0; }
function turns(S, W, dt, ev) {
  const i = W.turns.indexOf(0), T = G.turns[i]; if (!T || !T.lead) return;
  const y0 = G.gates[T.g[0]][2] - TURN.from, y1 = G.gates[T.g.at(-1)][2]; if (S.y < y0) return;
  const L = G.led.find(q => q.turns.includes(i)); if (L && W.open[L.gap] < 1) { if (S.y > y1) { W.turns[i] = -1; W.bend = null; } return; }
  const v = S.vx * T.side, B = W.bend || (W.bend = { i, v, got: 0, back: 0, x: S.x, y: S.y }), much = T.need / TURN.least * dt, d = S.down > 0 || S.air > 0 ? 0 : clamp(B.v - v, -much, much); B.v = v;
  if ((S.x - B.x) * T.side > 0) { B.x = S.x; B.y = S.y; }
  lead(S, W, ev, T, B, d, y1);
}
function lead(S, W, ev, T, B, d, y1) {
  B.got = max(0, B.got + d / T.need); if (d < 0 && S.y > G.gates[T.g[0]][2] - 6 && B.got > 0.25) B.back -= d; else if (d > 0) B.back = max(0, B.back - 0.5 * d);
  const hole = S.down > 0 || B.back >= TURN.back; if (!hole && S.y < y1 + (B.got >= 1 ? 0 : TURN.to)) return;
  const ok = !hole && B.got >= 1; W.turns[B.i] = ok ? 1 : -1; W.bend = null; if (ok) water(W, ev);
  if (ok) say(W, S, 'led', B.i, r1(S.x), r1(S.y)); else say(W, S, 'lost', B.i, r1(hole ? S.x : B.x), r1(hole ? S.y : B.y));
}
export const spring = q => [q.x - q.side * 2.6, q.y + 1.7];
function wash(S, W, ev) {
  G.leaks.forEach((q, k) => {
    if (W.washed[k] || W.leaks[k] >= 0 || S.air > 0) return;
    const R = q.run; if (S.y < R[0][1] || S.y > R.at(-1)[1]) return;
    const x = along(R, S.y); if (abs(S.x - x) > WASH.wide + (q.w - 1) * 1.5) return;
    W.washed[k] = 1; S.speed *= WASH.keep[q.w > 1.4 ? 1 : 0]; stumble(S, sign(S.x - x) || 1, ev); say(W, S, 'wash', k, r1(S.x), r1(S.y));
  });
}
function last(S, W, dt, ev) {
  W.up = pondUp(S.y); if (W.on !== 'ice') { W.on = 'ice'; S.speed = max(S.speed, SKIM.least); } if (!(S.y < W.again)) S.speed = max(S.speed, 40); const V = W.wave;
  if (W.open[G.gaps.length] && !V && !W.hit) { const k = share(W); W.wave = { on: 0, y: G.last.lip, f: G.last.lip - 4, v: lerp(...WAVE.speed, k), k, at: S.time, end: waveEnd(W), done: 0 }; }
  const wide = lerp(38, 9, ss((S.y - G.last.y0) / (G.last.lip - G.last.y0 - 10))), d = S.x - G.last.x; if (abs(d) > wide) { const k = min(abs(d) - wide, 40 * dt) * -sign(d); S.x += k; S.tx = clamp(S.tx + k, 4, 96); S.carry = (S.carry || 0) + k; if (S.vx * d > 0) S.vx *= 1 - min(1, 8 * dt); }
  const q = W.tap; if (S.y < G.last.lip) return; if (q && q.t == null && S.hand && tapClock(S) < LEAP.tap.late) return; go(S, W, ev, q ? q.t : null);
}
function go(S, W, ev, t) {
  const n = G.gaps.length; if (W.open[n] < 1) { W.open[n] = -1; say(W, S, 'held', n, r1(S.x), r1(S.y)); }
  const k = share(W), off = t == null ? 9 : S.hand ? abs(t + 0.05) : S.tight ? 0 : 0.2, clean = off <= LEAP.clean, jump = t != null; if (W.tap) tapSettled(S);
  const T = jump ? lerp(...LEAP.air, clean ? 1 : 0.4) : LEAP.slide; S.air = T; S.flight = { air: T, zone: null, jump: true }; W.on = 'air'; W.clean = clean ? 1 : 0; W.hopped = 1; W.pond = -1;
  W.hop = { T, h0: G.last.z, arc: jump ? lerp(...LEAP.arc, clean ? 1 : 0.4) : 1.2, jump }; if (jump) { S.jumps = (S.jumps || 0) + 1; S.speed += clean ? 10 : 3; }
  ev.push({ jump: { x: r1(S.x), y: r1(S.y), half: 10, big: jump } }); say(W, S, jump ? 'leap' : 'over', r1(S.x), r1(S.y), W.clean);
  W.wave ||= { on: 0, y: G.last.lip, v: lerp(...WAVE.speed, k), k, at: S.time, end: waveEnd(W), done: 0 };
}
export const waveHigh = (V, y = V.y) => lerp(...WAVE.high, V.k) * ss((y - G.wave.y0) / 60) * (0.62 + 0.48 * ss((y - G.wave.y0 - 60) / 480)) * ss((V.end + 14 - y) / lerp(80, 150, V.k));
function fly(S, W, dt) {
  const h = W.hop, V = W.wave, p = clamp(1 - S.air / h.T, 0, 1), to = waveHigh(V, S.y) * 0.4; W.up = h.h0 * (1 - p) + to * p + h.arc * sin(PI * p) * (h.jump ? 1 : 0.6);
  if (S.air > 0) return; W.hop = null; V.on = 1; V.y = S.y; W.on = 'wave'; V.f = V.f ?? S.y; W.foam = 0; W.up = to; W.ease = to - waveZ(V, S.x, S.y); say(W, S, 'ride', r1(S.x), r1(S.y));
}
export const green = V => lerp(...WAVE.half, V.k);
export const goes = y => { const m = (lineX(y + 9) - lineX(y - 9)) / 18; return clamp(m / 0.22, -1, 1); };
export const FACE = { long: 1.15, sit: 0.52 };
const right = s => ss((s + 0.7) / 1.4);
const facing = (V, x, y, side, s) => {
  const h = green(V), a = (x - waveX(y)) * side, two = 1 - abs(s), white = max(ss((-a - h * 0.55) / (h * 0.7)), ss((a - h * 0.7) / (h * 0.7)) * two), fall = lerp(ss((h * 1.75 - a) / (h * 1.1)), ss((h * 2.6 - a) / (h * 1.2)), two), on = fall * ss((h * 1.3 + 34 + a) / 16);
  return [on * (1 - 0.16 * white), white, -13 * ss((a - h * 0.2) / (h * 1.5)) * abs(s) - 12 * ss((-a - h * 1.5) / 26) + 2.5 * white, on, max(ss((-a - h * 0.2) / (h * 1.4)), ss((a - h * 0.35) / (h * 1.4)) * two)];
};
export function frontAt(V, x, y = V.f) {
  const s = goes(y), t = right(s), A = t < 1 ? facing(V, x, y, -1, s) : null, B = t > 0 ? facing(V, x, y, 1, s) : A, [high, white, back, on, torn] = A && t > 0 ? A.map((v, i) => lerp(v, B[i], t)) : B; return { high: high * waveHigh(V, y), white, back, on, torn };
}
export function waveZ(V, x, y) {
  const q = frontAt(V, x), F = q.high * FACE.long + 1.5, foot = V.f + q.back, e = (foot - y) / F; if (e < 0) return 0; if (e < 1) return q.high * (1 - Math.sqrt(max(0, 1 - e * e)));
  return lerp(1.6 * q.on, q.high, Math.exp(-(e - 1) * F / 7));
}
const grows = y => lerp(WAVE.builds[0], WAVE.builds[1], clamp((y - G.wave.y0) / WAVE.builds[2], 0, 1));
function ride(S, W, dt, ev) {
  const V = W.wave, c = waveX(S.y), out = abs(S.x - c) - green(V), k = clamp(out / 6, 0, 1), was = W.foam; front(S, V, dt); W.up = waveZ(V, S.x, S.y) + W.ease; W.drive = true;
  const s = goes(V.f), t = right(s), two = 1 - abs(s), e = (S.x - waveX(V.f)) / green(V), L = ss((-e - 0.2) / 0.6), Q = ss((e - 0.2) / 0.6), pocket = lerp(max(Q, two * L), max(L, two * Q), t) * (1 - k), far = (1 - two) * lerp(ss((-e - 0.3) / 0.6), ss((e - 0.3) / 0.6), t);
  const want = V.v * grows(S.y) * (0.95 + POCKET.more * pocket - POCKET.less * far) * (1 - 0.3 * k); W.pocket = pocket; S.speed += clamp(want - S.speed, -60 * dt, 40 * dt);
  W.foam = out > 0 ? W.foam + dt * (0.5 + 0.7 * k) : max(0, W.foam - dt * 1.5); if (out > 0 && was === 0) say(W, S, 'foam', r1(S.x), r1(S.y)); W.grip = 1 - 0.45 * k;
  if (W.foam > WAVE.foam) { leave(S, W, 'off'); S.speed *= 0.55; stumble(S, sign(S.x - c), ev); return; }
  V.y = S.y; if (S.y > min(V.end, G.fin - 1.5)) leave(S, W, 'home');
}
function leave(S, W, how) { const V = W.wave; V.on = 0; V.how = how; V.left = S.y; V.t = S.time; W.on = 'snow'; W.ease = how === 'fall' ? 0 : W.up; say(W, S, how, r1(S.x), r1(S.y)); }
const tossed = (V, S) => (V.f == null ? 0 : waveZ(V, S.x, S.y) * (1 - ss((V.f - S.y - 26) / 50)));
function front(S, V, dt) { const q = frontAt(V, S.x), F = q.high * FACE.long + 1.5, want = S.y + F * Math.sqrt(1 - (1 - FACE.sit) ** 2) - q.back; V.f = V.f == null ? want : V.f + S.speed * dt; V.f += clamp(want - V.f, -26 * dt, 26 * dt); }
function roll(S, W, dt) { const V = W.wave; if (V.on) return; if (W.hop) { V.y = max(V.y, S.y - 3); V.f = V.f == null ? V.y : V.f + max(S.speed, V.v) * dt; V.f += clamp(S.y + 6 - V.f, -14 * dt, 14 * dt); return; } V.f = (V.f ?? V.y) + max(V.v, 50) * dt; V.y = V.f; if (V.f > G.home.y) V.done = 1; }
