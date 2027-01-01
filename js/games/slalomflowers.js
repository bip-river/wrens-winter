import { askTap, tapSettled } from './slalomtap.js';
import { TUNE } from './slalomhill.js';
import { PICS, GATES, LAY as G } from './slalomflowerslay.js';
import { HILL } from './slalomflowersland.js';
import { lies, swells } from './slalomswell.js';
export { G as LAYOUT, PICS, GATES };
export const CAUGHT = ['screen', '#544840'];

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const r1 = v => Math.round(v * 10) / 10;

export const GRASS = { top: 0.68, hold: 0.22 };
export const LEAP = { tap: { early: 0.6, late: 0.18 }, soon: 0.2, into: 3, air: [0.4, 1.35], high: 12, bend: 2.6, clean: 0.13, kick: 5, sling: 0.16 };
export const PATCH = { half: [3, 12.5], long: 1.36, lasts: 424, bit: 0.22, full: 1.12, reach: [6.5, 0.6], top: 1.07, follow: [2.6, 5.4], across: 48, turn: [110, 260], ease: [12, 12], on: 2.5, bump: 0.08, kick: 4, sling: 0.12 };
export const OVER = { straight: 15, off: 0.1, high: 11 };

export const KNOLLS = lies(HILL), ROLL = { run: 1.4, back: 1, most: [-0.18, 0.3], over: 1.005 };
const calm = (x, y) => ss((y - 40) / 40) * (1 - ss((y - 625) / 30) * ss((1330 - y) / 40)) * (1 - ss((y - 1730) / 30) * ss((1870 - y) / 30)) * ss((G.fin - 20 - y) / 40);
const roll = swells(KNOLLS, calm, ROLL);

export const halfOf = f => lerp(PATCH.half[0], PATCH.half[1], clamp(f, 0, PATCH.full) ** 0.75);
const mix = (a, f) => lerp(a[1], a[0], clamp(f, 0, 1));
const inRow = (R, x) => { for (let k = 0; k < R.length; k += 2) if (x >= R[k] && x <= R[k + 1]) return true; return false; };
export function onSnow(x, y) {
  if (y <= 0) return true;
  const q = y / G.row, i = Math.floor(q), f = q - i, A = G.rows[i], B = G.rows[i + 1]; if (!A || !B) return false;
  if (A.length !== B.length) return inRow(f < 0.5 ? A : B, x);
  for (let k = 0; k < A.length; k += 2) if (x >= lerp(A[k], B[k], f) && x <= lerp(A[k + 1], B[k + 1], f)) return true;
  return false;
}
const wayAt = (P, y) => { const q = clamp(y / G.step, 0, P.length - 1.001), a = Math.floor(q); return lerp(P[a], P[a + 1], q - a); };
const N = G.leaps.length, FROM = G.last.y;
export const FIRS = [...G.trees, ...G.wood.filter(([x]) => x > -2 && x < 102)];
const TALL = [0, 0, 0, 0, 16, 14.7], YOUNG = k => clamp((k - 8) / 6, 0, 1), TRUNK = { old: 2.3, young: 1.7 };

export function lay(S, P, L) {
  S.fast = (S.fast || 0) + (P.fast ?? -2);
  S.world = { kind: 'flowers', swell: { top: 1 }, lane: [G.leaps[N - 1][1], G.last.y], ev: [], top: 1, up: 0, lean: 0, wet: 0, tap: null, i: 0, hop: null, leapt: 0, clean: 0, said: 0, n: 0, got: {}, hit: {},
    f: 1, ride: 0, lock: 0, c: 0, slide: 0, brook: 0, melt: 0, p: { x: G.last.x, y: G.last.y, v: 0, vx: 0, st: 'rest', k: -1 } };
  nextEdge(S.world);
  const put = ([x, w, y]) => L.gate(x, y - L.y, w);
  L.part('winter', 'The last of the winter'); G.a.forEach(put);
  L.part('tongue', 'The tongue'); G.b.forEach(put);
  L.part('patches', 'Smaller and smaller'); G.c.forEach(put);
  L.part('hill', 'Down the green hill'); G.e.forEach(put); G.f.forEach(put);
  L.part('all', 'All flowers'); G.g.forEach(put);
  FIRS.forEach(([x, y, v, k], i) => { if (y > 8) S.obs.push({ x, y, r: r1((TALL[v] ? TRUNK.young : TRUNK.old) * k), kind: 'tree', edge: 1, bare: 1, i, ...(TALL[v] ? { young: r1(YOUNG(TALL[v] * k)) } : {}) }); });
  S.obs.sort((a, b) => a.y - b.y);
}
export const path = S => {
  const W = S.world; if (W.hop) return W.hop.tx;
  if (W.ride) {
    const P = W.p, v = S.speed || 40, y = S.y + v * 0.18, Q = S.tight ? G.way : G.safe; return clamp(P.x + ((wayAt(Q, y + 3) - wayAt(Q, y - 3)) / 6 * v + (wayAt(Q, S.y + v * 0.03) - P.x) * 2.6) / mix(PATCH.follow, W.f), 4, 96);
  }
  const ahead = S.y + 8 + (S.speed || 40) * 0.1;
  if (W.p.st === 'wait' && !W.ride && W.p.y > S.y) return lerp(W.p.x, wayAt(G.safe, ahead), ss((W.p.y - S.y - 45) / 20));
  return wayAt(S.tight ? G.way : G.safe, ahead);
};
export const flown = () => false;
export const glides = () => true;
export const aboard = S => !!S.world.ride;
export const gaps = (S, y0, y1) => G.leaps.some(l => y1 > l[1] - 4 && y0 < l[3] + 4) || (y1 > G.brook.lip - 6 && y0 < G.brook.land + 6);
export const keepsThumb = S => !!S.world.hop;
export const WAIT = 3600;
export const spot = S => S.gates.filter(g => g.y < G.leaps[N - 1][1]).at(-1).y + 1;
export function afresh(S) {
  const W = S.world; Object.assign(W, { hop: null, up: 0, lean: 0, wet: 0, ride: 0, lock: 0, c: 0, slide: 0, melt: 0, brook: S.y > G.brook.lip ? -99 : 0, got: {}, hit: {}, n: 0, clean: 0, f: 1 });
  W.i = G.leaps.filter(l => l[1] < S.y).length; W.said = W.i; W.p = { x: G.last.x, y: G.last.y, v: 0, vx: 0, st: 'rest', k: -1 }; nextEdge(W);
  if (S.y > FROM - 20) { W.ride = W.lock = -99; W.f = clamp(1 - 0.35 * (S.y - FROM) / PATCH.lasts, 0.4, 1); Object.assign(W.p, { x: S.x, y: S.y, v: S.speed, st: 'ride' }); }
}
export function words(S, g) {
  const W = S.world, y = S.y, e = G.leaps[W.i];
  if (W.ride) {
    if (y < G.brook.lip && g.y > G.brook.lip) return ['A brook, and a bank of grass to fly from. Go straight over it, or a corner of your patch breaks off.', { x: S.x, y: G.brook.lip }];
    const b = G.bits.find((q, j) => !W.got[j] && q[1] > y + 6 && q[1] < g.y + 16);
    return [W.p.v < 20 ? 'It’s sliding, and it carries you. It’s heavy, so start each turn early.' : 'Your patch melts as it slides. Swing out over the snow in the shade and it gathers it up, and lasts longer.', b ? { x: b[0], y: b[1] } : { x: g.x, y: g.y }];
  }
  if (W.p.st === 'wait') return ['It went without you, and it’s waiting. Ski up onto it.', { x: W.p.x, y: W.p.y }];
  if (e && e[1] > y && e[1] < g.y + 1) return [W.i === N - 1 ? 'The last patch of snow. Leap onto it, and hold on.' : 'The snow ends here. Point yourself at the next patch, and tap at the edge to leap to it.', { x: e[0], y: e[1] }];
  return null;
}
export const lasted = S => { const W = S.world; return !W.melt && !W.ride ? 0 : W.melt ? clamp(Math.round(100 * (W.melt - FROM) / (G.fin - FROM)), 0, 99) : S.y >= G.fin - 2 ? 100 : clamp(Math.round(100 * (S.y - FROM) / (G.fin - FROM)), 0, 99); };
const WHERE = [[100, 'All the way'], [84, 'Into the last flowers'], [55, 'Past the brook'], [40, 'To the brook'], [1, 'To the firs'], [0, 'It went without you']];
const where = n => WHERE.find(w => n >= w[0])[1];
export const tally = (S, most = 0) => { const n = lasted(S); return { label: 'Your last patch', n, text: where(n), best: most > n ? 'best: ' + where(most).toLowerCase() : most && most === n ? 'your best' : most ? 'new best' : '' }; };

const say = (W, S, ...e) => W.ev.push([S.time, ...e]);
const push = (S, kick, sling) => { S.speed += kick; S.sling = Math.max(S.sling || 0, sling); };
const nextEdge = W => { W.tap = W.i < N ? askTap('patch', G.leaps[W.i][1], LEAP.tap) : null; };
const settle = (S, vx) => { const at = clamp(S.x + vx / TUNE.follow, 3, 97); S.carry = (S.carry || 0) + at - S.tx; S.tx = at; };

export function step(S, dt, ev = []) {
  const W = S.world; if (!S.started) return;
  watch(S, W);
  away(S, W, dt);
  if (S.ended) return;
  if (W.hop) flight(S, W, dt);
  else if (!(S.down > 0)) { if (!W.ride) edges(S, W, ev); if (!W.hop) brook(S, W, ev); }
  if (W.ride) carry(S, W, dt, ev);
  else if (!W.hop && !(S.down > 0) && W.p.st === 'wait') board(S, W);
  const grass = !W.ride && !W.hop && !(S.air > 0) && !onSnow(S.x, S.y); if (grass && !W.in) say(W, S, 'grass', r1(S.x), r1(S.y)); W.in = grass ? 1 : 0;
  W.wet += clamp((grass ? 1 : 0) - W.wet, -dt / 0.12, dt / GRASS.hold);
  W.top = (W.ride ? lerp(1, PATCH.top, ss((S.time - W.ride) / 1.2)) : lerp(1, GRASS.top, W.wet)) * roll(S, W, dt);
}
function watch(S, W) { const e = G.leaps[W.said]; if (e && S.y > e[1] - Math.max(45, S.speed) * 1.05) { say(W, S, 'whistle', W.said); W.said++; } }

function edges(S, W, ev) {
  const e = G.leaps[W.i], q = W.tap; if (!e) return;
  const v = Math.max(38, S.speed), left = q.at != null ? q.at - S.time : (e[1] - S.y) / v;
  if (q.t != null && left <= (S.hand ? LEAP.soon : S.tight ? 0.04 : 0.2) && Math.abs(S.x - e[0]) < 20) {
    const T = clamp((e[3] + LEAP.into - S.y) / v, ...LEAP.air), fine = (S.hand ? Math.abs(q.t) < LEAP.clean : !!S.tight) && onSnow(S.x, S.y - 4);
    tapSettled(S); leap(S, W, T, { i: W.i, fine, h: LEAP.high * T }, ev); say(W, S, 'leap', W.i, fine ? 1 : 0); W.i++; nextEdge(W); return;
  }
  W.crouch = q.t != null ? 1 : 0;
  if (left < -LEAP.tap.late) { tapSettled(S); say(W, S, 'late', W.i); if (W.i === N - 1) goes(S, W); W.i++; W.crouch = 0; nextEdge(W); }
}
function leap(S, W, T, o, ev) {
  W.hop = { at: S.time, T, k: S.vx / Math.max(38, S.speed), tx: S.tx, ...o }; W.lean = 1; W.crouch = 0; S.air = T; S.flight = { air: T, zone: null, jump: true }; S.jumps = (S.jumps || 0) + 1;
  ev.push({ jump: { x: r1(S.x), y: r1(S.y), half: 8 } });
}
function flight(S, W, dt) {
  const H = W.hop; S.tx = clamp(S.tx - S.vx * dt, 3, 97);
  if (S.air > 0) {
    const p = clamp(1 - S.air / H.T, 0, 1), want = clamp(H.k * S.speed + (S.tx - H.tx) * LEAP.bend, -60, 60);
    S.vx += clamp(want - S.vx, -260 * dt, 260 * dt); W.up = H.h * 4 * p * (1 - p); return;
  }
  W.up = 0; W.lean = 0; W.hop = null; const x = r1(S.x), y = r1(S.y);
  if (H.i === 'brook') { if (W.ride) { W.p.vx = S.vx; W.p.ax = 0; if (Math.abs(H.k * S.speed) > OVER.straight) { W.f -= OVER.off; say(W, S, 'corner', Math.sign(H.k)); } else push(S, PATCH.kick, PATCH.sling); } settle(S, S.vx); say(W, S, 'down', x, y, W.ride ? 1 : 0); return; }
  settle(S, S.vx);
  if (H.i === N - 1) { if (Math.abs(S.x - W.p.x) < halfOf(W.f) + PATCH.on) { if (H.fine) W.clean++; return climb(S, W, H.fine); } say(W, S, 'swish', x, y); return goes(S, W); }
  if (!onSnow(S.x, S.y)) { say(W, S, 'swish', x, y); return; }
  W.leapt++; if (H.fine) { W.clean++; push(S, LEAP.kick, LEAP.sling); } say(W, S, 'land', x, y, H.i, H.fine ? 1 : 0);
}
function brook(S, W, ev) {
  const b = G.brook; if (W.brook || S.y < b.lip) return;
  W.brook = S.time; if (S.y > b.y0) return;
  const T = clamp((b.land - S.y) / Math.max(38, S.speed), 0.6, 1.5); say(W, S, 'over', W.ride ? 1 : 0); leap(S, W, T, { i: 'brook', h: OVER.high * T }, ev);
}

const SLIDE = 7, SHOVE = 80;
function climb(S, W, fine) {
  const P = W.p, h = halfOf(W.f), v = Math.max(40, S.speed), o = clamp(S.y - P.y, -h * PATCH.long * 0.8, -4); P.st = 'ride'; W.ride = S.time; W.lock = 0; P.v = 0; P.vx = 0; P.ax = 0; P.y = S.y - o; P.a = v * v / (2 * (1.5 - o));
  W.c = S.x - P.x; W.slide = S.vx; settle(S, S.vx * TUNE.follow / SLIDE); if (fine) push(S, LEAP.kick, LEAP.sling); W.leapt++; say(W, S, 'on', r1(S.x), r1(S.y), fine ? 1 : 0);
}
function goes(S, W) {
  const P = W.p; if (P.st === 'ride' || P.st === 'lost') return;
  P.k++; if (P.k >= G.stops.length || W.f < 0.2) { P.st = 'lost'; say(W, S, 'lost'); return; }
  P.st = 'off'; P.x0 = P.x; P.y0 = P.y; say(W, S, 'off', P.k);
}
const round = (x, y, h, k) => { for (const [a, b, , q] of G.trees) { const d = x - a, r = 1.6 * q + h + 1, e = Math.abs(y - b) / 60; if (e < 1 && Math.abs(d) < r) x += k * (d < 0 ? -1 : 1) * (r - Math.abs(d)) * ss((1 - e) * 1.25); } return x; };
function away(S, W, dt) {
  const P = W.p; if (P.st !== 'off') { if (P.st === 'wait' && S.y > P.y + halfOf(W.f) * PATCH.long) goes(S, W); else if (P.st === 'lost') { P.v = Math.min(90, P.v + 60 * dt); P.y += P.v * dt; } return; }
  const [x, y] = G.stops[P.k], left = y - P.y, want = Math.min(Math.max(84, S.speed * 1.5), Math.sqrt(2 * 60 * Math.max(0, left)) + 2);
  P.v += clamp(want - P.v, -200 * dt, 95 * dt); P.y = Math.min(y, P.y + P.v * dt); W.f = Math.max(0.1, W.f - P.v * dt / PATCH.lasts); const was = P.x; P.x = round(lerp(P.x0, x, ss((P.y - P.y0) / (y - P.y0))), P.y, halfOf(W.f), Math.min(ss((P.y - P.y0) / 12), ss(left / 24))); P.vx = (P.x - was) / Math.max(dt, 1e-3);
  if (left < 0.6) { P.st = 'wait'; P.v = 0; P.vx = 0; P.y = y; say(W, S, 'waits', P.k); }
}
function board(S, W) { const P = W.p, h = halfOf(W.f); if (Math.abs(S.x - P.x) < h + PATCH.on - 1 && S.y > P.y - h * PATCH.long * 0.85 && S.y < P.y + 2) climb(S, W, false); }

function carry(S, W, dt, ev) {
  const P = W.p, h = halfOf(W.f), fly = !!W.hop, room = Math.max(0.6, h - 2.6);
  S.lat = 0; S.pwant = null;
  if (!W.lock) { P.v = Math.min(S.speed, P.v + P.a * dt); P.y += P.v * dt; if (P.v >= S.speed - 0.5) { W.lock = S.time; W.o = S.y - P.y; } } else { W.o *= Math.exp(-1.6 * dt); P.y = S.y - W.o; P.v = S.speed; }
  const go = P.v / Math.max(30, S.speed);
  if (!fly) {
    const want = clamp((S.tx - P.x) * mix(PATCH.follow, W.f), -PATCH.across, PATCH.across) * go, a = mix(PATCH.turn, W.f); P.ax = (P.ax || 0) + (clamp((want - P.vx) * PATCH.ease[0], -a, a) - (P.ax || 0)) * Math.min(1, dt * PATCH.ease[1]); P.vx += P.ax * dt;
    W.slide *= Math.exp(-SLIDE * dt); W.c += W.slide * dt;
    W.c += clamp((clamp((S.tx - P.x) * 0.3, -room, room) - W.c) * 3.5, -16, 16) * dt; W.c = clamp(W.c, -room - PATCH.on * (1 - ss((S.time - W.ride) / 0.4)) - 2.6, room + PATCH.on * (1 - ss((S.time - W.ride) / 0.4)) + 2.6);
    P.x = clamp(P.x + P.vx * dt, 5, 95); S.x = clamp(P.x + W.c, 3, 97); S.vx = P.vx + W.slide;
  } else P.x = clamp(S.x - W.c, 3, 97);
  if (W.lock && !fly) W.f -= S.speed * dt / PATCH.lasts;
  G.bits.forEach(([x, y], j) => {
    if (W.got[j] || fly || Math.abs(S.y - y) > 6 || Math.abs(P.x - x) > PATCH.reach[0] + PATCH.reach[1] * h) return;
    W.got[j] = S.time; W.n++; W.f = Math.min(PATCH.full, W.f + PATCH.bit); push(S, PATCH.kick, PATCH.sling); say(W, S, 'bit', j, W.n);
  });
  if (!fly) FIRS.forEach(([x, y, , k], j) => {
    const r = 1.4 * k + h * 0.62, dx = P.x - x, dy = P.y - y; if (W.hit[j] || (dx / r) ** 2 + (dy / (1.4 * k + h * 0.62 * PATCH.long * 1.5)) ** 2 > 1) return;
    const side = Math.sign(dx) || 1; W.hit[j] = S.time; P.vx = side * 26; P.ax = 0; W.shove = [x + side * r, side]; W.f -= PATCH.bump; S.speed *= 0.82; S.stumble = { at: S.time, side }; ev.push({ wobble: true }); say(W, S, 'bump', j, side); for (const o of S.obs) if (o.i === j) o.hit = true;
  });
  if (W.shove) { const [to, side] = W.shove, left = (to - P.x) * side, by = Math.min(left, SHOVE * dt); if (left > 0 && !fly) { P.x += side * by; S.x = clamp(S.x + side * by, 3, 97); } if (left <= by || fly) W.shove = null; }
  if (W.f <= 0) { W.f = 0; W.ride = 0; W.melt = r1(S.y); P.st = 'gone'; settle(S, P.vx); say(W, S, 'melt', r1(S.x), r1(S.y)); }
}
