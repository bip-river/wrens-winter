import { fight } from './slalomfight.js';
import { askTap, tapSettled } from './slalomtap.js';
import { PICS, GATES, LAY as G } from './slalomliftlinelay.js';
export { G as LAYOUT, PICS, GATES };

const { abs, min, max, sign, sin, cos, atan2, PI } = Math;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const r1 = v => Math.round(v * 10) / 10;

const H = G.hut, D = G.deck;
export const DROP = { warn: 1.5, fall: 0.95, long: 6, keep: 0.84 };
const PELTED = 0.55;
export const RAMP = { on: 9.5, least: 40, far: 5, arc: 6, home: 3 };
export const ROOF = { calm: 4, slip: 0.9, side: { air: 0.45, keep: 0.86 }, corner: { air: 0.62, keep: 0.92 } };
export const LEAP = { at: 11, tap: { early: 0.95, late: 0.16 }, off: 2, air: [1.18, 1.36], arc: [7, 11], clean: 0.2, kick: [2, 6], sling: 0.2 };
export const CAT = { from: 560, to: 1036, slow: 12, quick: 58, turn: [1.3, -0.92] };
export const FRESH = { wide: G.cat.wide + 0.3, up: 1.5, down: 0.7, top: 0.24, old: 0.07, push: 34, slip: 0.3 };
export const SLEDGES = [[90, 832, 2, 2], [94.4, 834, 8, 2]], SLEDS = [[86.6, 840], [95.4, 841.5]];

const K = G.ramp;
export function rampAt(x, y) { return y > K.y0 && y <= K.y1 && abs(x - H.x) < K.half ? K.z * ((y - K.y0) / (K.y1 - K.y0)) ** 1.55 : 0; }
export function roofAt(x, y) { const d = abs(x - H.x); return y >= H.y0 && y <= H.y1 && d < H.half ? H.ridge - (H.ridge - H.wall) * (d / H.half) ** 1.25 : 0; }
export const WALLS = [...[545, 556, 567, 578, 590].map(y => [88, y, 14]), ...[[11, 1449.7], [89.5, 1491.2], [9, 1557.6], [91, 1604.8], [14, 1690], [84.5, 1711.6]].flatMap(([x, y]) => [-21, -10, 0, 6].map(d => [x < 50 ? x - 12 : x + 12, y + d, 12])), [92.4, 820, 4.5], [92.4, 831, 4.5]];
const WAY = G.cat.way, FROM = WAY[0][1], LAST = WAY.at(-1);
export const catX = y => along(WAY, y), catA = y => atan2(catX(y + 1) - catX(y - 1), 2);
export const combed = W => W.cat.y - G.cat.comb * cos(min(1, abs(W.cat.a)));
export function onFresh(W, x, y) { if (y < FROM || y > combed(W)) return null; return (x - catX(y)) * cos(catA(y)); }
const along = (P, y) => { let i = 1; while (i < P.length - 1 && P[i][1] < y) i++; const a = P[i - 1], b = P[i], q = clamp((y - a[1]) / (b[1] - a[1] || 1), 0, 1); return a[0] + (b[0] - a[0]) * q * q * (3 - 2 * q); };

export function lay(S, P, L) {
  S.fast = (S.fast || 0) + (P.fast ?? 0);
  S.world = { kind: 'lift', ev: [], tap: askTap('roof', H.y1 - LEAP.at, LEAP.tap), up: 0, eye: 0, eyeV: 0, roof: 0, hop: null, went: '', top: 1, pull: 0, drops: G.drop.map(() => 0), snowed: 0,
    fresh: 0, off: 0, out: 0, turns: 0, g: 0, cat: { x: WAY[0][0], y: FROM, a: catA(FROM), v: 0, mode: 'wait' } };
  const put = ([x, w, y]) => L.gate(x, y - L.y, w);
  L.part('towers', 'Tower to tower'); G.in.forEach(put);
  L.part('drift', 'The ramp', G.in.at(-1)[2] + 30);
  L.part('roof', 'Over the roof', H.y0);
  L.part('wide', 'Out wide', D.y1 + 40); G.wide.forEach(put);
  L.part('bend', 'Round the lantern tree', G.wide.at(-1)[2] + 34); G.bend.forEach(put);
  L.part('home', 'Home', G.bend.at(-1)[2] + 34); G.home.forEach(put);
  for (const [x, y, , , r] of G.trees) if (r && x > 1 && x < 99) S.obs.push({ x, y, r, kind: 'tree', edge: 1 });
  for (const [x, y] of SLEDGES) S.obs.push({ x, y, r: 1.6, kind: 'tree', edge: 1 });
  for (const [x, y] of SLEDS) S.obs.push({ x, y, r: 2.2, kind: 'tree', edge: 1 });
  for (const [x, y, r] of WALLS) S.obs.push({ x, y, r, kind: 'tree', edge: 1 });
  for (const [a, d, r] of [[0, -14, 14], [0, -4, 14], [0, 6, 14], [-8, 8, 7]]) S.obs.push({ x: LAST[0] + a, y: LAST[1] + d, r, kind: 'tree', edge: 1 });
  S.obs.sort((a, b) => a.y - b.y);
}

export const LANE = H.x + H.half + 13;
export const path = S => {
  const y = S.y + 8 + (S.speed || 40) * 0.1, W = S.world, k = S.tight === true ? 1 : S.tight ?? 0.5, x = lerp(along(G.safe, y), along(G.way, y), k);
  const round = y > K.y0 - 6 && y < D.y1 + 8 && !W.roof && !W.hop && (S.y > K.y0 + 8 ? !(rampAt(S.x, S.y) > 0 || W.up > 0) : S.x - H.x > 16 && S.y > K.y0 - 6); return round ? (S.x < H.x ? H.x - H.half - 9 : LANE) : x;
};
export const edges = (y, S) => { const W = S.world, a = H.half + 6; return y < K.y1 + 3 || y > D.y1 + 4 || W.roof || W.hop || W.up > 1 ? [3, 97] : S.x < H.x ? [3, H.x - a] : [H.x + a, 97]; };
const RIBBONS = [[1, 100, 136, [37.2, 42.8, 48.5, 52.3]], [3, 242, 278, [41.9, 46.6, 50.6, 53.1]], [6, H.y0 + 14, H.y1 - 14, [0, 0, 0, 0, 0].map(() => H.x)], [8, 920, 956, [51.9, 45.2, 38.9, 33.6, 30.1]], [12, 1224, 1256, [56.6, 63.1, 69.3, 73.6]], [15, 1416, 1449, [41.5, 46.7, 51.7, 55.2]]]
  .flatMap(([s, a, b, X]) => X.map((x, j) => ({ x, y: r1(lerp(a, b, j / (X.length - 1))), s, j })));
export const strings = () => ({ all: RIBBONS.length, items: RIBBONS });
export const flown = (S, y) => !!(S.world.roof || S.world.hop || S.y < H.y0) && ((y > K.y1 - 2 && y < H.y0 + 4) || (y > H.y1 - 4 && y < D.y1 + 50)) && !(S.y > D.y1 + 40);
export const keepsThumb = S => !!S.world.hop;
export const spot = () => G.bend.at(-1)[2] + 1;
export function afresh(S) {
  const W = S.world, y = S.y, below = y > H.y1 - 20; Object.assign(W, { hop: null, roof: 0, up: rampAt(S.x, y), eye: 0, eyeV: 0, drops: G.drop.map(q => (q.y < y + 40 ? -99 : 0)), snowed: 0, went: below ? 'leap' : '', fresh: 0, off: 0, out: 0, turns: 0, g: G.wide.filter(g => g[2] <= y).length });
  W.tap = below ? null : askTap('roof', H.y1 - LEAP.at, LEAP.tap);
  Object.assign(W.cat, place(goal(y)), { v: 0, mode: y > CAT.to ? 'there' : y > CAT.from ? 'go' : 'wait' }); if (y > CAT.to) W.cat.a = CAT.turn[1];
}
export function words(S, g) {
  const y = S.y, q = G.drop.find(d => d.y > y && d.y < y + 110);
  if (y < G.drop.at(-1).y && q) return ['The riders knock snow off their skis. It lands on the outside of the turn, so keep close to the flag on the inside.', { x: q.x, y: q.y }];
  if (y < H.y1 && g.y > H.y1) return ['Between the lanterns, up the ramp, and you land on the roof. Go straight along it and tap at its end to fly over the deck. Or go round, just as quick.', { x: H.x, y: K.y0 + 10 }];
  if (y > H.y1 && y < LAST[1] - 60) return ['The snow behind the snowcat is new and fast. The longer you keep to it, the faster you go.', { x: catX(g.y), y: g.y }];
  return null;
}
export const TURNS = G.wide.length - 1, kept = S => S.world.turns;
export const missed = S => S.world.ev.filter(e => e[1] === 'wide');
export const tally = (S, most) => { const n = kept(S); return { label: 'On the fresh snow', n, text: `${n} of ${TURNS} turns`, best: most > n ? `${most} of ${TURNS}` : '' }; };

const say = (W, S, ...e) => W.ev.push([S.time, ...e]);
const shove = (S, m) => { S.x = clamp(S.x + m, 4, 96); S.tx = clamp(S.tx + m, 4, 96); S.carry = (S.carry || 0) + m; };
const stumble = (S, side, ev) => { S.stumble = { at: S.time, side }; S.flow = 0; ev.push({ wobble: true, scrape: true }); };

export function step(S, dt, ev = []) {
  const W = S.world; if (!S.started || S.ended) return;
  riders(S, W, ev);
  if (S.down > 0) { W.hop = null; W.roof = 0; W.up = rampAt(S.x, S.y); }
  else if (W.hop) fly(S, W, dt); else if (W.roof) roof(S, W, dt, ev); else snow(S, W, dt, ev);
  cat(S, W, dt); fresh(S, W, dt);
  fight(S, W, dt, y => along(G.safe, y), (side, x, y, z) => { if (S.time - (W.pelted ?? -9) < 2.5) return false; W.pelted = S.time; W.peltSide = side; W.snowed++; S.speed *= PELTED; stumble(S, side, ev); say(W, S, 'pelted', r1(x), r1(y), r1(z)); return true; }, (...e) => say(W, S, ...e));
  { const w = 10; W.eyeV += (w * w * (W.up - W.eye) - 2 * w * W.eyeV) * dt; W.eye += W.eyeV * dt; }
}
function riders(S, W, ev) {
  G.drop.forEach((q, i) => {
    const v = max(38, S.speed), away = (q.y - S.y) / v;
    if (!W.drops[i] && away < DROP.warn && away > 0.5) { W.drops[i] = S.time; say(W, S, 'loose', i); }
    const t = W.drops[i] > 0 ? S.time - W.drops[i] - DROP.fall : -1; if (t < 0 || W.drops[i] === -99) return;
    if (abs(S.y - q.y) < DROP.long && t < 1.4 && !(S.down > 0) && !W['in' + i]) { if (abs(S.x - q.x) < q.r + 1) { W['in' + i] = 1; W.snowed++; S.speed *= DROP.keep; stumble(S, sign(q.x - S.x) || 1, ev); say(W, S, 'hatful', i, r1(S.x), r1(S.y)); } }
    if (S.y > q.y + DROP.long && !W['in' + i]) { W['in' + i] = 2; say(W, S, 'clear', i); }
  });
}
function snow(S, W, dt, ev) {
  const d = S.x - H.x, a = abs(d), out = sign(d) || 1, was = W.up; W.up = rampAt(S.x, S.y);
  if (S.y > K.y0 && S.y < K.y1) {
    if (was > 1.6) { if (a > K.half - 1.5) { S.x = H.x + out * (K.half - 1.5); if (S.vx * out > 0) S.vx *= 1 - min(1, 14 * dt); W.up = rampAt(S.x, S.y); } if (a > 2) shove(S, -out * min(a - 2, 7 * dt)); return; }
    if (a < RAMP.on && S.y < K.y0 + 14) { if (a > K.half - 0.6) shove(S, -out * (a - K.half + 0.8)); W.up = rampAt(S.x, S.y); return; }
  }
  if (S.y >= K.y1 && was > 1.6 && !W.went) return edge(S, W, ev);
  if (S.y >= K.y1 && !W.went) { W.went = 'round'; tapSettled(S); say(W, S, 'round', out); }
  const wide = S.y < K.y1 + 3 ? K.half + 3.5 : H.half + 4.5, from = S.y < K.y1 + 3 ? K.y0 + 8 : K.y1 + 3; if (S.y > from && S.y < D.y1 + 6 && a < wide) { const k = ss((S.y - from) / 12); shove(S, out * k * min(wide - a, 62 * dt)); if (S.vx * out < 0) S.vx *= 1 - min(1, 9 * dt); }
}
function edge(S, W, ev) {
  S.speed = max(S.speed, RAMP.least); const T = (H.y0 + RAMP.far - S.y) / S.speed, d = S.x - H.x; W.went = 'on'; S.air = T; S.flight = { air: T, zone: null, jump: true }; W.up = K.z;
  W.hop = { T, h0: K.z, h1: H.ridge, arc: RAMP.arc, out: sign(d) || 1, to: H.x + clamp(d, -RAMP.home, RAMP.home), x0: S.x, how: 'ramp' }; ev.push({ jump: { x: r1(S.x), y: r1(S.y), half: K.half } }); say(W, S, 'ramp', r1(S.x), r1(S.y));
}
function roof(S, W, dt, ev) {
  const d = S.x - H.x, a = abs(d), out = sign(d) || 1, q = W.tap; W.up = roofAt(S.x, min(S.y, H.y1));
  if (a > ROOF.calm) shove(S, out * (a - ROOF.calm) * ROOF.slip * dt);
  if (a > H.half - 1.5) { W.roof = 0; W.went = 'side'; tapSettled(S); hop(S, W, ROOF.side, W.up, out, H.half + 5); stumble(S, -out, ev); say(W, S, 'side', r1(S.x), r1(S.y), out); return; }
  if (q.t != null && !W.set) { W.set = S.time; say(W, S, 'set'); }
  if (S.y < H.y1 - LEAP.off) return;
  if (q.t != null) return leap(S, W, ev);
  if (S.hand && S.y < H.y1 + 0.5) return;
  W.roof = 0; W.went = 'corner'; tapSettled(S); const to = a > 1.5 ? out : 1; hop(S, W, ROOF.corner, W.up || H.ridge, to, H.half + 5); say(W, S, 'corner', r1(S.x), r1(S.y), to);
}
function hop(S, W, K, h0, out, to) { S.air = K.air; S.flight = { air: K.air, zone: null }; S.speed *= K.keep; S.sling = 0; W.hop = { T: K.air, h0, arc: 1.6, out, to: H.x + out * to, x0: S.x, how: W.went }; }
function leap(S, W, ev) {
  const off = S.hand ? abs(W.tap.t + 0.06) : S.tight ? 0 : 0.24, clean = off <= LEAP.clean, k = clean ? 1 : clamp(1.3 - off, 0.35, 0.85); tapSettled(S); W.roof = 0; W.set = 0; W.went = 'leap'; W.clean = clean ? 1 : 0;
  S.air = lerp(...LEAP.air, clean ? 1 : k * 0.6); S.flight = { air: S.air, zone: null, jump: true }; S.jumps = (S.jumps || 0) + 1; W.hop = { T: S.air, h0: H.ridge, arc: lerp(...LEAP.arc, clean ? 1 : k * 0.6), how: 'leap' };
  S.speed += lerp(...LEAP.kick, clean ? 1 : 0); S.sling = max(S.sling || 0, clean ? LEAP.sling : LEAP.sling * 0.4); ev.push({ jump: { x: r1(S.x), y: r1(S.y), half: 12, big: true } }); say(W, S, 'leap', r1(S.x), r1(S.y), W.clean);
}
function fly(S, W, dt) {
  const h = W.hop, p = clamp(1 - S.air / h.T, 0, 1), on = h.how === 'ramp';
  if (on) { const m = lerp(h.x0, h.to, ss(p)) - S.x; shove(S, m); S.vx *= 1 - min(1, 5 * dt); }
  else if (h.out) { const want = lerp(h.x0, h.to, 1 - (1 - p) ** 1.7), m = want - S.x; if (m * h.out > 0) shove(S, m); }
  if (S.air > 0) { W.up = on ? lerp(h.h0, h.h1, p) + h.arc * sin(PI * p) : h.h0 * (1 - p * p) + h.arc * sin(PI * p); return; }
  W.hop = null; say(W, S, 'land', r1(S.x), r1(S.y), h.how); if (on) { W.roof = 1; W.up = H.ridge; return; }
  W.up = 0; if (S.vx * (h.out || 0) > 0) S.vx *= 0.4;
}
const goal = y => lerp(FROM, LAST[1], clamp((y - CAT.from) / (CAT.to - CAT.from), 0, 1)), place = y => ({ x: r1(catX(y)), y, a: catA(min(y, LAST[1] - 1.5)) });
function cat(S, W, dt) {
  const C = W.cat; if (C.mode === 'there') return;
  if (C.mode === 'wait') { if (S.y > CAT.from) { C.mode = 'go'; say(W, S, 'cat'); } return; }
  if (C.mode === 'go') {
    const to = goal(S.y), want = clamp((to - C.y) * 3 + (S.speed || 0) * (LAST[1] - FROM) / (CAT.to - CAT.from), CAT.slow, CAT.quick) * (LAST[1] - C.y < 14 ? max(0.12, (LAST[1] - C.y) / 14) : 1);
    C.v += clamp(want - C.v, -90 * dt, 60 * dt); C.y = min(LAST[1], C.y + C.v * dt); C.x = catX(C.y); C.a = catA(min(C.y, LAST[1] - 1.5));
    if (C.y > LAST[1] - 0.4) { Object.assign(C, { y: LAST[1], mode: 'turn', v: 0, at: S.time, a0: C.a }); say(W, S, 'draws in'); }
    return;
  }
  const q = clamp((S.time - C.at) / CAT.turn[0], 0, 1); C.a = lerp(C.a0, CAT.turn[1], ss(q)); if (q >= 1) C.mode = 'there';
}
function fresh(S, W, dt) {
  const d = S.down > 0 || S.air > 0 || W.up > 1 ? null : onFresh(W, S.x, S.y), on = d != null && abs(d) < FRESH.wide, was = W.fresh;
  W.fresh = clamp(W.fresh + (on ? dt / FRESH.up : -dt / FRESH.down), 0, 1); { const old = ss((S.y - FROM) / 30) * ss((G.wide.at(-1)[2] - S.y) / 40) * (1 - min(1, W.fresh * 3)); W.top = 1 + FRESH.top * ss(W.fresh) - FRESH.old * old; }
  if (on && S.speed < 66) S.speed += FRESH.push * W.fresh * dt;
  if (on) { W.off = 0; if (floor5(W.fresh) > floor5(was)) say(W, S, 'faster', floor5(W.fresh)); } else if (d != null || S.down > 0) { W.off += dt; if (was > 0.5 && W.fresh <= 0.5) say(W, S, 'wide', r1(S.x), r1(S.y)); }
  if (!on && S.y > FROM + 26) W.out += dt; const g = G.wide[W.g]; if (!g || S.y < g[2]) return;
  if (++W.g <= TURNS) { if (W.out < FRESH.slip) { W.turns++; say(W, S, 'kept', W.turns, r1(S.x), r1(S.y)); } W.out = 0; }
}
const floor5 = v => Math.floor(v * 5 + 1e-6);
