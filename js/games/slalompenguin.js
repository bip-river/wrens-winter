import { dice, draws } from './slalomluck.js';
import { middle, half } from './slalomforks.js';
import { rest } from './slalompenguinbody.js';
import { VIEW } from './slalompenguinshow.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const wrap = a => a - 360 * Math.round(a / 360);
const DEG = Math.PI / 180, TAU = Math.PI * 2;

export const UNITS = 14.5;
export const PENGUIN = { swing: 4.5, again: 4.0, early: 3.9, g: 80, ride: [1.0, 1.4], step: 0.24, pace: 4.6, glide: 24 };
const TEETER = 0.34, CROUCH = 0.13, RISE = 0.22, SKIP = 0.44, LYING = 1.45;

export function perch(load, slots) {
  if (load < 5) return [3.3, 0, 1.5];
  let z = 1.5; const n = Math.min(load, slots.length); for (let i = 0; i < n; i++) { const q = slots[i]; if (Math.abs(q.u - 2.4) < 2.4 && Math.abs(q.v) < 1.7) z = Math.max(z, q.z + 1.8); }
  return [2.4, 0, z];
}
const onSled = (R, u, v) => { const c = Math.cos(R.th), s = Math.sin(R.th); return [R.sx - s * u + c * v, R.sy + c * u + s * v]; };

const SORTS = {
  grand: [[2, 'still'], [3, 'look'], [2.5, 'proud'], [1.5, 'flap'], [1.5, 'preen'], [1, 'shake'], [1, 'stretch']],
  nosy: [[1.5, 'still'], [3, 'look'], [3, 'tilt'], [2.5, 'peck'], [1.5, 'preen'], [1, 'shake'], [1, 'stretch']],
  nervous: [[1.5, 'still'], [4, 'look'], [2, 'shake'], [2, 'preen'], [1, 'flap'], [1, 'tilt'], [1, 'stretch']],
};
const LASTS = { still: [0.8, 1.6], stretch: [1.5, 2.1], look: [1.4, 2.6], tilt: [1.3, 2.0], shake: [0.6, 0.75], preen: [1.6, 2.4], flap: [0.9, 1.2], proud: [2.0, 2.6], peck: [2.0, 2.3], shuffle: [0.7, 0.9], flinch: [0.45, 0.45] };
const env = (u, a = 0.18, b = 0.2) => ss(0, a, u) * ss(1, 1 - b, u);
function doing(T, a, now) {
  const t = now - a.t0, u = clamp(t / a.dur, 0, 1), e = env(u), s = a.side, [r1, r2, r3] = a.r, W = f => Math.sin(TAU * f * t);
  if (a.name === 'still') { const k = ss(0, 0.4, u) * ss(1, 0.6, u); T.roll += 0.085 * s * k; T.tilt -= 0.05 * s * k; if (r1 > 0.45) { const f = T.foot[s < 0 ? 1 : 0]; f.z += 0.022 * Math.max(0, Math.sin(Math.PI * clamp((u - 0.25) / 0.3, 0, 1))); f.turn += 0.12 * k; } }
  else if (a.name === 'stretch') { const k = ss(0, 0.3, u) * ss(1, 0.72, u), i = s < 0 ? 0 : 1, f = T.foot[i]; T.flip[i] += 1.25 * k; T.back[i] += 0.55 * k; T.flip[1 - i] += 0.25 * k; T.roll -= 0.11 * s * k; T.bend += 0.1 * k; T.neck += 0.035 * k; T.nod += 0.35 * k; f.f -= 0.1 * k; f.z += 0.04 * k; f.tip += 0.9 * k; T.wag += 0.3 * k * W(2.5); }
  else if (a.name === 'look') { const L = [[s * (0.5 + 0.7 * r1), 0.25 * r2], [-s * (0.4 + 0.6 * r2), -0.2 + 0.4 * r3], [s * 0.3 * r3, 0.1]], k = L[Math.min(2, Math.floor(u * 3))]; T.yaw += k[0]; T.nod += k[1]; T.tilt += 0.12 * s * (u > 0.5 ? 1 : -1); }
  else if (a.name === 'tilt') { const q = u < 0.55 ? 1 : -1; T.yaw += s * 0.85 * ss(0, 0.1, u) * ss(1, 0.85, u); T.tilt += s * q * 0.55 * e; T.nod -= 0.12 * e; T.bend += 0.08 * e; }
  else if (a.name === 'shake') { T.roll += 0.19 * e * W(10); T.twist += 0.2 * e * Math.sin(TAU * 10 * t + 0.8); T.yaw += 0.7 * e * Math.sin(TAU * 10.5 * t + 1.2); T.tilt += 0.25 * e * W(12); T.wag += 0.9 * e * W(12); T.flip[0] += 0.55 * e + 0.25 * e * W(10); T.flip[1] += 0.55 * e - 0.25 * e * W(10); T.squash += 0.2 * e; }
  else if (a.name === 'preen') { const k = ss(0, 0.2, u) * ss(1, 0.82, u); T.yaw += 2.3 * s * k; T.nod += -0.85 * k + 0.24 * k * W(7.5); T.tilt += 0.35 * s * k + 0.12 * k * W(3.7); T.bend += 0.2 * k; T.flip[s < 0 ? 0 : 1] += 1.0 * k; T.back[s < 0 ? 0 : 1] += 0.35 * k; T.wag += 0.4 * k * W(3); }
  else if (a.name === 'flap') { for (const i of [0, 1]) { T.flip[i] += e * (0.7 + 0.5 * W(4.2)); T.flex[i] += e * 0.3 * Math.sin(TAU * 4.2 * t - 1.3); } T.bend -= 0.08 * e; T.nod += 0.2 * e; T.neck += 0.02 * e; }
  else if (a.name === 'proud') {
    T.nod += 1.25 * e; T.neck += 0.055 * e; T.bend -= 0.14 * e; for (const i of [0, 1]) { T.flip[i] += e * (0.75 + 0.24 * W(1.6)); T.back[i] -= 0.1 * e; }
    T.beak = Math.max(T.beak, e * Math.max(0, W(2.4)) * 0.85); T.squash += 0.05 * e * W(3.1);
  } else if (a.name === 'peck') {
    if (u < 0.46) { const k = ss(0, 0.18, u); T.bend += 0.6 * k; T.nod -= 1.0 * k; T.nod += 0.16 * ss(0.2, 0.3, u) * Math.abs(W(3.2)); T.back[0] += 0.5 * k; T.back[1] += 0.5 * k; }
    else { const k = ss(0.46, 0.52, u) * ss(1, 0.7, u); T.bend -= 0.2 * k; T.nod += 0.55 * k; T.neck += 0.03 * k; for (const i of [0, 1]) T.flip[i] += k * (1.0 + 0.25 * W(7)); T.beak = Math.max(T.beak, k); T.yaw += 0.6 * ss(0.62, 0.72, u) * ss(1, 0.88, u) * W(8.5); }
  } else if (a.name === 'shuffle') { T.foot[s < 0 ? 0 : 1].z += 0.028 * Math.max(0, Math.sin(Math.PI * u * 2)); T.foot[s < 0 ? 1 : 0].z += 0.028 * Math.max(0, -Math.sin(Math.PI * u * 2)); T.roll += 0.08 * s * Math.sin(TAU * u); }
  else if (a.name === 'flinch') { const k = ss(0, 0.2, u) * ss(1, 0.5, u); T.squash += 0.4 * k; T.nod -= 0.2 * k; for (const i of [0, 1]) T.flip[i] += 0.8 * k; }
}

const HOW = { pitch: [13, 0.85], roll: [15, 0.6], twist: [14, 0.75], bend: [13, 0.8], squash: [27, 0.5], neck: [14, 0.75], yaw: [20, 0.85], nod: [20, 0.85], tilt: [18, 0.85], flip: [20, 0.6], back: [18, 0.7], flex: [22, 0.5], foot: [34, 1], tail: [13, 0.6], wag: [34, 0.75], beak: [34, 0.85], loose: [18, 1] };
const SCALARS = ['pitch', 'roll', 'twist', 'bend', 'squash', 'neck', 'yaw', 'nod', 'tilt', 'tail', 'wag', 'beak', 'loose'], PAIRS = ['flip', 'back', 'flex'], FEET = ['f', 's', 'z', 'turn', 'tip'];
const zeroes = () => { const q = rest(); for (const k of SCALARS) q[k] = 0; for (const k of PAIRS) q[k] = [0, 0]; for (const f of q.foot) for (const k of FEET) f[k] = 0; return q; };
function follow(P, T, dt, hard) {
  const q = P.pose, v = P.vel, n = Math.max(1, Math.ceil(dt * 90)), h = dt / n;
  const one = (o, ov, to, k, [w, z], now) => { if (now) { ov[k] = 0; o[k] = to; return; } for (let i = 0; i < n; i++) { ov[k] += (w * w * (to - o[k]) - 2 * z * w * ov[k]) * h; o[k] += ov[k] * h; } };
  for (const k of SCALARS) one(q, v, T[k], k, HOW[k], hard[k]);
  for (const k of PAIRS) for (const i of [0, 1]) one(q[k], v[k], T[k][i], i, HOW[k], hard[k]);
  for (const i of [0, 1]) for (const k of FEET) one(q.foot[i], v.foot[i], T.foot[i][k], k, HOW.foot, hard.foot);
  q.breath = T.breath;
}

function meet(S) {
  const luck = draws(S, 'penguin'), r = luck || dice(7), q = (v, d) => (luck ? v + (2 * r() - 1) * d : v);
  const sort = luck ? ['grand', 'nosy', 'nervous'][Math.floor(r() * 3)] : 'grand';
  return { S, r, sort, mode: 'wait', t: 0, clock: null, seen: 0, side: luck ? (r() < 0.5 ? -1 : 1) : -1, swing: q(PENGUIN.swing, 0.35), again: q(PENGUIN.again, 0.8), slideFor: q((PENGUIN.ride[0] + PENGUIN.ride[1]) / 2, 0.2), looks: luck ? r() : 0.5, since: -9, out: 0,
    x: 0, lag: 0, z: 0, up: 0, sits: null, skip: -9, kickAt: -9, rise: 0, vx: 0, vz: 0, lv: 0, head: 90, ground: 1, blink: 0, size: 1, sled: null, svx: 0, svy: 0, flung: 0, lean: 0, leaning: 0, wobble: -9, tee: null, act: null, trail: [], pose: rest(), vel: zeroes(), blinks: 1 + 3 * r(), call: -9, falling: null };
}
const RUNS = new WeakMap();
export function penguinOf(S) { let P = RUNS.get(S); if (!P) RUNS.set(S, P = meet(S)); return P; }

function next(P, clock, list, not) {
  const L = list.filter(q => !not.includes(q[1])); let s = L.reduce((a, q) => a + q[0], 0) * P.r(), name = L[0][1]; for (const q of L) if ((s -= q[0]) <= 0) { name = q[1]; break; }
  if (P.act && P.act.name === name && name !== 'still' && name !== 'look') name = 'look';
  const [a, b] = LASTS[name]; P.act = { name, t0: clock, dur: a + (b - a) * P.r(), side: P.r() < 0.5 ? -1 : 1, r: [P.r(), P.r(), P.r()] };
}
const act = (P, name, clock, dur) => { P.act = { name, t0: clock, dur: dur || LASTS[name][0], side: P.r() < 0.5 ? -1 : 1, r: [P.r(), P.r(), P.r()] }; };
const quiet = (P, T, clock, list, not, say) => {
  if (!P.act || clock - P.act.t0 >= P.act.dur) next(P, clock, list, not);
  const a = P.act; doing(T, a, clock);
  if (a.name === 'peck' && !a.hot && clock - a.t0 > a.dur * 0.47) { a.hot = 1; say('hot'); }
  if (a.name === 'proud' && !a.sung && clock - a.t0 > 0.4) { a.sung = 1; say('proud'); }
};
const toward = (P, x, y, z, fromX, fromY, fromZ) => { const dx = x - fromX, dy = y - fromY, a = wrap(Math.atan2(dy, dx) / DEG - P.head) * DEG; return [clamp(a, -1.9, 1.9), clamp(Math.atan2(z - fromZ, Math.hypot(dx, dy) + 1), -0.4, 0.9)]; };

function aboard(R, P) {
  const [u, v, z] = perch(P.S.world.load, P.slots), k = P.tee ? clamp((P.now - P.tee.at) / TEETER, 0, 1) : 0, c = Math.cos(R.th) < 0 ? -1 : 1;
  const [x, y] = onSled(R, u, v + (P.tee ? P.tee.side * c * 2.8 * k * k : 0)); return [x, y, (P.sits ?? z) + P.up];
}

function fling(S, R, P, side, s, say, back = 0) {
  const [x, y, z] = aboard(R, P);
  P.sits = null; P.up = 0;
  const vz = 21 + 15 * s, long = (vz + Math.sqrt(vz * vz + 2 * PENGUIN.g * z)) / PENGUIN.g, room = d => half(y) - 3 - d * (x - middle(y));
  if (room(side) < 16 && room(-side) > room(side)) side = -side;
  const vx = side * (15 + 15 * s + 0.8 * Math.max(0, side * P.svx));
  Object.assign(P, { mode: 'air', t: 0, x, lag: y - R.sy, z, vx, vz, lv: -9 - back, long, far: s, out: side, tee: null, act: null, h0: P.head, lean0: P.pose.pitch });
  P.flung++; P.call = P.now; say('flung', x, y);
}
function leap(R, P) {
  Object.assign(P, { mode: 'hop', t: 0, from: [P.x - R.sx, P.lag, P.z], h0: P.head, dur: 0.52, rise: P.mode === 'slide' ? RISE : 0, act: null, sits: null, up: 0 });
}

export function penguinMove(S, R, clock, slots, near, say, sky = () => null) {
  const P = penguinOf(S), W = S.world; P.slots = slots;
  if (P.clock == null || clock < P.clock - 0.05) { P.clock = clock; P.sled = [R.sx, R.sy]; }
  const dt = clamp(clock - P.clock, 0, 0.05); P.clock = clock; P.now = clock;
  if (dt > 0) { P.svx = (R.sx - P.sled[0]) / dt; P.svy = (R.sy - P.sled[1]) / dt; P.sled = [R.sx, R.sy]; }
  const down = S.down > 0, T = rest(), hard = {}, heard = (what, x, y) => say(what, x ?? penguinAt(P, R)[0], y ?? penguinAt(P, R)[1]);
  const E = W.ev; if (P.seen > E.length) P.seen = E.length;
  for (; P.seen < E.length; P.seen++) {
    const e = E[P.seen]; if (e[0] > clock + 0.02) break; if (clock - e[0] > 0.4 || P.mode !== 'ride') continue;
    if (e[1] === 'stone') { if (!P.tee) { P.skip = e[0]; P.act = null; } }
    else if (e[1] === 'knock') fling(S, R, P, e[2] > middle(e[3]) ? -1 : 1, 0.55, say);
    else if (e[1] === 'plow') fling(S, R, P, -e[2], 0.75, say);
    else if (e[1] === 'crash') fling(S, R, P, -e[2], 0.9, say, 12);
  }
  T.breath = 0.03 * Math.sin(TAU * 0.8 * clock); T.squash += 0.035 * Math.sin(TAU * 0.8 * clock + 1);
  let turn = 9, want = P.head;
  if (!S.started || (P.mode === 'wait' && !P.waited)) {
    P.mode = 'wait'; P.waited = 1; const [x, y] = onSled(R, 1, P.side * 8.5); P.x = x; P.lag = y - R.sy; P.z = 0; P.ground = 1;
    if (!P.opened && clock > 0.7) { P.opened = 1; act(P, 'flap', clock, 1.3); }
    quiet(P, T, clock, [...SORTS[P.sort], [1.5, 'shuffle']], ['peck'], heard);
    want = 90 - P.side * 36 + (P.act.name === 'shuffle' ? P.act.side * 22 : 0); turn = 4;
  } else if (dt <= 0) return P;
  else {
    P.t += dt;
    if (P.mode === 'wait') leap(R, P);
    if (P.mode === 'ride') ride(S, R, P, T, clock, dt, down, say, heard, sky);
    else if (P.mode === 'air') air(S, R, P, T, dt, say, hard);
    else if (P.mode === 'slide') slide(S, R, P, T, clock, dt, down, say);
    else if (P.mode === 'stand') stand(S, R, P, T, clock, dt, down);
    else if (P.mode === 'hop') hop(S, R, P, T, clock, dt, say);
    else off(S, R, P, T, clock, dt, heard, hard);
    want = P.want ?? P.head; turn = P.turn ?? 9; P.want = null; P.turn = null;
  }
  P.head += wrap(want - P.head) * Math.min(1, turn * dt || (P.mode === 'wait' ? 0.05 : 0));
  if (clock - P.call < 0.55) T.beak = Math.max(T.beak, Math.abs(Math.sin((clock - P.call) * 17)) * ss(0.55, 0.35, clock - P.call));
  if (clock > P.blinks) P.blinks = clock + 1.4 + 3.6 * P.r(); P.blink = P.blinks - clock < 0.11 ? 1 : 0;
  follow(P, T, dt || 0.016, hard);
  if (P.mode === 'slide' || P.mode === 'stand') {
    let x = P.x, y = R.sy + P.lag;
    const long = P.mode === 'slide' ? [-3.8, 0, 3.8] : [0], h = P.head * DEG;
    for (const [ox, oy, r] of near(y)) for (const l of long) { const a = x + l * Math.cos(h) - ox, b = y + l * Math.sin(h) - oy, d = Math.hypot(a, b), m = l ? r - 0.9 : r; if (d < m) { const k = (m - d) / (d || 1); x += (a || P.out) * k; y += b * k; P.vx += (a || P.out) * k * 6; } }
    for (const [t, r] of [[0, 10.5], [0.33, 7], [0.66, 8], [1, 11]]) { const a = x - lerp(R.sx, S.x, t), b = y - lerp(R.sy, S.y, t); if (a * a + b * b < r * r) x += (Math.sign(a) || P.out) * (Math.sqrt(r * r - b * b) - Math.abs(a)); }
    const c = middle(y), w = half(y) - 5; if (Math.abs(x - c) > w) { const s = Math.sign(x - c); x = c + s * w; if (P.vx * s > 0) { P.vx *= -0.5; say('bumps', x, y); } }
    P.x = x; P.lag = y - R.sy;
  }
  return P;
}

function ride(S, R, P, T, clock, dt, down, say, heard, sky) {
  const W = S.world, om = Math.abs(W.om || 0), sw = Math.abs(P.svx), [ax, ay, az] = aboard(R, P);
  P.ground = 1; P.z = az; P.want = 90 + R.th / DEG; P.turn = 14;
  { const [, , top] = perch(W.load, P.slots); P.sits = P.sits == null ? top : P.sits + (top - P.sits) * Math.min(1, 16 * dt); }
  const hopped = clamp((clock - P.skip) / SKIP, 0, 1), air = P.tee ? 0 : Math.sin(Math.PI * hopped); P.up = 7.5 * air;
  const work = clamp((om - 0.5) / 3, 0, 1) + 0.5 * clamp((sw - 10) / 40, 0, 1);
  for (const f of T.foot) { f.s = 0.092; f.turn = 0.45; }
  const rush = clamp((S.speed - 45) / 40, 0, 1);
  T.squash += 0.05 + 0.3 * work + 0.1 * rush; T.bend += 0.04 + 0.2 * work + 0.1 * rush; T.flip = [0.28 + 0.7 * work + 0.2 * rush, 0.28 + 0.7 * work + 0.2 * rush]; T.back = [0.1 + 0.2 * work + 0.35 * rush, 0.1 + 0.2 * work + 0.35 * rush]; T.nod -= 0.12 * work - 0.1 * rush;
  if (om > 1.4) T.foot[Math.sin(clock * 11) > 0 ? 0 : 1].z = 0.03 * clamp((om - 1.4) / 1.6, 0, 1);
  if (P.sort === 'grand') { T.bend -= 0.07 * (1 - work); T.neck += 0.012 * (1 - work); } else if (P.sort === 'nervous') { T.squash += 0.1; T.flip[0] += 0.12; T.flip[1] += 0.12; }
  const to = clamp(-(W.om || 0) * 0.125, -0.44, 0.44) * (clock - P.wobble < 0.5 ? 1.5 : 1); P.leaning += ((to - P.lean) * 130 - P.leaning * 9) * dt; P.lean = clamp(P.lean + P.leaning * dt, -0.6, 0.6);
  const h = P.head * DEG, roll = P.lean * Math.sin(h); T.roll += roll; T.pitch += P.lean * Math.cos(h) * 0.8; T.tilt -= roll * 0.75; T.flip[0] += Math.max(0, roll) * 1.7; T.flip[1] += Math.max(0, -roll) * 1.7;
  const calm = om < 0.8 && sw < 14 && clock - P.wobble > 0.6, stone = sky();
  if (P.falling && !stone && calm && P.falling.near) { act(P, 'flinch', clock); }
  P.falling = stone && { near: Math.hypot(stone[0] - ax, stone[1] - ay) < 75 };
  if (calm && !P.tee) {
    if (stone && !(P.act && (P.act.name === 'flinch' || P.act.name === 'peck'))) { const [y, n] = toward(P, stone[0], stone[1], stone[2], ax, ay, az + 6); T.yaw += y; T.nod += n; T.tilt += 0.16 * Math.sign(y); P.act = null; }
    else quiet(P, T, clock, SORTS[P.sort], W.load >= 5 ? [] : ['peck'], heard);
  } else if (!(P.act && P.act.name === 'flinch')) { P.act = null; T.yaw += clamp(P.svx / 60, -0.4, 0.4) * (Math.sin(P.head * DEG) > 0 ? -1 : 1); }
  if (P.act && P.act.name === 'flinch') { doing(T, P.act, clock); if (clock - P.act.t0 > P.act.dur) P.act = null; }
  const first = P.flung === 0 && clock > 2.5, due = first ? PENGUIN.early : P.swing;
  if (down) fling(S, R, P, -(Math.sign(S.vx) || P.side), 0.6, say, 12);
  else if (P.tee) {
    const t = clock - P.tee.at, s = P.tee.side * (Math.sin(P.head * DEG) > 0 ? -1 : 1), k = ss(0, 0.6, t / TEETER), f = T.foot[s < 0 ? 1 : 0];
    T.flip = [1.35 + 0.65 * Math.sin(t * 34), 1.35 - 0.65 * Math.sin(t * 34)]; T.back = [0.75 * Math.cos(t * 34), -0.75 * Math.cos(t * 34)]; T.roll = -s * (0.28 + 0.3 * k) + 0.15 * Math.sin(t * 28); f.z = 0.1 * k; f.tip = 0.5 * k; T.beak = 1; T.nod = 0.35; T.squash = -0.15; T.neck = 0.03; T.tilt = s * 0.3 * k;
    if (t >= TEETER) fling(S, R, P, P.tee.side, P.tee.s, say);
  }
  else if (!S.ended && clock - P.since > P.again && om > due && sw > 16) { P.tee = { at: clock, side: Math.sign(P.svx) || P.side, s: clamp((om - due) / 2.2, 0, 1) }; P.act = null; heard('teeter'); }
  else if (!S.ended && om > due * 0.72 && sw > 14 && clock - P.wobble > 1.8 && clock - P.since > 0.6) P.wobble = clock;
  if (!P.tee && clock - P.wobble < 0.55) { const t = clock - P.wobble, k = ss(0.55, 0.3, t); T.flip = [0.3 + k * (0.65 + 0.5 * Math.sin(t * 34)), 0.3 + k * (0.65 - 0.5 * Math.sin(t * 34))]; T.foot[Math.sin(t * 17) > 0 ? 0 : 1].z = 0.035 * k; T.beak = Math.max(T.beak, 0.35 * k); }
  if (P.mode === 'ride' && air > 0) {
    T.flip = [0.5 + 0.9 * air + 0.3 * Math.sin(clock * 40), 0.5 + 0.9 * air - 0.3 * Math.sin(clock * 40)]; for (const f of T.foot) Object.assign(f, { z: 0.07 * air, tip: 0.6 * air }); T.squash += hopped > 0.75 ? 2 * (1 - hopped) - 0.1 : -0.2 * air; T.nod -= 0.25 * air;
  }
  if (P.mode === 'ride' && S.ended && R.stop && R.stop.t > 0.3) {
    const [x, y, z] = aboard(R, P), out = S.x < 50 ? 1 : -1; Object.assign(P, { mode: 'off', t: 0, from: [x - R.sx, y - R.sy, z], x, wy: y, z, out, tee: null, act: null, h0: P.head, walk: null });
  }
}

function air(S, R, P, T, dt, say, hard) {
  P.vz -= PENGUIN.g * dt; P.z += P.vz * dt; P.x += P.vx * dt; { const y = R.sy + P.lag, c = middle(y), w = half(y) - 3; if (Math.abs(P.x - c) > w) { P.x = c + Math.sign(P.x - c) * w; P.vx = 0; } }
  P.lag += P.lv * dt; P.vx *= Math.exp(-0.7 * dt);
  const k = clamp(P.t / P.long, 0, 1), t = P.t, up = ss(0, 0.45, k), dive = ss(0.45, 1, k), beat = 1 - 0.6 * dive;
  T.pitch = lerp(lerp(P.lean0, -0.3 - 0.2 * P.far, up), LYING, dive); T.tail = lerp(0.7, 1.42, dive); T.roll = P.out * (0.55 + 0.25 * P.far) * Math.sin(Math.PI * clamp(k * 1.25, 0, 1)); T.twist = P.out * 0.5 * Math.sin(t * 13) * (1 - dive); T.loose = 1; T.nod = lerp(0.15, 1.2, dive); T.yaw = 0.35 * Math.sin(t * 17) * (1 - dive); T.neck = 0.05; T.squash = -0.3; T.beak = t < 0.5 ? 1 : 0.3;
  T.flip = [1.25 + 0.75 * beat * Math.sin(t * 42), 1.25 - 0.75 * beat * Math.sin(t * 42 + 0.5)]; T.flex = [0.45 * Math.sin(t * 42 - 1.3), -0.45 * Math.sin(t * 42 - 0.8)]; T.back = [lerp(0, 0.8, dive), lerp(0, 0.8, dive)];
  for (const i of [0, 1]) Object.assign(T.foot[i], { f: (i ? -1 : 1) * 0.085 * Math.sin(t * 30) * beat - 0.06 * dive, z: 0.03 + (i ? -1 : 1) * 0.03 * Math.sin(t * 30) * beat, tip: 0.8 + 0.4 * Math.sin(t * 30 + i * 3) * beat, s: 0.095 });
  P.ground = ss(0.72, 1, k); P.size = 1 + (0.1 + 0.16 * P.far) * Math.sin(Math.PI * k);
  P.want = P.h0 + wrap(Math.atan2(Math.max(30, S.speed), P.vx * 1.4) / DEG + P.out * 26 - P.h0) * ss(0.25, 1, k); P.turn = 14;
  if (P.z <= 0 && P.vz < 0) { P.z = 0; P.out = Math.sign(P.x - R.sx) || P.out; P.mode = 'slide'; P.t = 0; P.stroke = 0; P.trail = []; P.size = 1; P.ground = 1; P.vel.squash += 14; P.vel.flip[0] += 9; P.vel.flip[1] += 9; P.vel.neck -= 0.6; say('lands', P.x, R.sy + P.lag); }
}

function rowing(T, ph, foot, f, out) {
  const push = ph < 0.45 ? Math.sin(Math.PI * ph / 0.45) : 0, sweep = ph < 0.45 ? lerp(-0.7, 1.35, ss(0, 0.45, ph)) : lerp(1.35, -0.7, ss(0.45, 1, ph)), lift = ph < 0.45 ? 0 : Math.sin(Math.PI * (ph - 0.45) / 0.55);
  T.pitch = LYING; T.loose = 1; T.bend = -0.14 + 0.08 * push; T.nod = 1.34 - 0.18 * push; T.neck = 0.055 + 0.02 * push; T.tail = 1.42; T.squash = -0.4 + 0.3 * push;
  T.flip = [0.45 + 0.85 * lift, 0.45 + 0.85 * lift]; T.back = [sweep, sweep]; T.flex = [-0.4 * push + 0.4 * lift, -0.4 * push + 0.4 * lift];
  for (const i of [0, 1]) Object.assign(T.foot[i], i === foot ? { f: -0.02 - 0.17 * push, z: 0.02 + 0.03 * push, tip: 1.0 + 0.7 * push, s: 0.09 } : { f: 0.01, z: 0.035, tip: 1.1, s: 0.075 });
  T.roll = 0.1 * Math.sin(Math.PI * f); T.twist = -out * 0.45 + 0.2 * Math.sin(Math.PI * f); T.yaw = out * 0.4; T.wag = 0.3 * Math.sin(Math.PI * f);
}
function slide(S, R, P, T, clock, dt, down, say) {
  const still = down, f = P.t * 2.6, ph = f % 1, was = P.x, foot = Math.floor(f) % 2;
  P.vx *= Math.exp(-(still ? 3.5 : 3.2) * dt); P.x += P.vx * dt;
  if (!still) {
    P.lag += (1.5 + 3 * Math.sin(TAU * ph - 0.6) - P.lag) * Math.min(1, 3.2 * dt);
    P.x += (R.sx + P.out * 14 - P.x) * Math.min(1, 1.5 * ss(0, 1, (P.t - 0.2) / 0.4) * dt);
    if (Math.floor(f) > P.stroke) { P.stroke = Math.floor(f); P.kickAt = clock; say('kick', P.x, R.sy + P.lag); }
  }
  P.z = P.t < 0.22 ? 1.8 * Math.sin(Math.PI * P.t / 0.22) : 0; P.ground = 1;
  if (!still) rowing(T, ph, foot, f, P.out);
  else { T.pitch = LYING; T.loose = 1; T.bend = -0.14; T.neck = 0.02; T.tail = 1.42; T.nod = 0.95; T.twist = -P.out * 0.4; T.flip = [0.35, 0.35]; T.back = [0.7, 0.7]; for (const q of T.foot) Object.assign(q, { f: -0.03, tip: 1.2 }); }
  const way = still ? 90 + P.out * 20 : Math.atan2(Math.max(30, S.speed), (P.x - was) / dt * 1.4) / DEG + P.out * 28;
  P.want = way + (still ? 0 : 10 * Math.sin(Math.PI * f)); P.turn = 9;
  const h = P.head * DEG; P.trail.push([P.x - 3.4 * Math.cos(h), R.sy + P.lag - 3.4 * Math.sin(h) * VIEW[0], clock, P.z]); if (P.trail.length > 90) P.trail.shift();
  if (still ? P.t > 0.9 : P.t > P.slideFor) { if (still) { P.mode = 'stand'; P.t = 0; P.act = null; } else leap(R, P); }
}

function stand(S, R, P, T, clock, dt, down) {
  const y = R.sy + P.lag, up = ss(0.05, 0.55, P.t); P.ground = 1; P.z = 0;
  T.pitch = 1.45 * (1 - up); T.tail = lerp(1.42, 0.42, up); T.loose = 1 - up; T.back = [0.9 * (1 - up) + 0.1, 0.9 * (1 - up) + 0.1]; T.nod = 0.8 * (1 - up);
  if (P.t > 0.6 && !P.act) act(P, 'shake', clock);
  if (P.act && clock - P.act.t0 < P.act.dur) doing(T, P.act, clock);
  else if (P.t > 1.3) { T.tilt = 0.45 * Math.sin((P.t - 1.3) * 2.2) ; T.nod += 0.12; T.flip = [0.3, 0.3]; }
  if (P.t > 0.45) { P.want = Math.atan2(S.y - y, S.x - P.x) / DEG; P.turn = 6; }
  if (!down) leap(R, P);
}

function hop(S, R, P, T, clock, dt, say) {
  const ride = 90 + R.th / DEG, t = P.t - P.rise;
  const hold = () => { const y = R.sy + P.from[1], w = half(y) - 4; P.x = clamp(R.sx + P.from[0], middle(y) - w, middle(y) + w); P.from[0] = P.x - R.sx; P.lag = P.from[1]; P.z = P.from[2]; P.ground = 1; };
  if (t < 0) {
    const k = ss(0, 1, P.t / P.rise); hold(); T.pitch = lerp(LYING, 0.45, k); T.loose = 1 - k; T.tail = lerp(1.42, 0.6, k); T.squash = 0.3 * k; T.nod = lerp(1.3, -0.1, k); T.neck = 0.02; T.flip = [1.2 - 0.6 * k, 1.2 - 0.6 * k]; T.back = [-0.3, -0.3];
    for (const q of T.foot) Object.assign(q, { f: 0.02 * k, s: 0.085 }); P.turn = 9; return;
  }
  if (t < CROUCH) {
    hold(); T.squash = 0.85; T.bend = 0.34; T.back = [1.15, 1.15]; T.flip = [0.35, 0.35]; T.pitch = 0.3; T.nod = 0.1;
    const [tx, ty] = onSled(R, 2.4, 0); P.want = Math.atan2(ty - (R.sy + P.lag), tx - P.x) / DEG; P.turn = 11; return;
  }
  const k = clamp((t - CROUCH) / P.dur, 0, 1), e = 0.35 * k + 0.65 * ss(0, 1, k), [u, v, z] = perch(S.world.load, P.slots), [tx, ty] = onSled(R, u, v), [fx, fl, fz] = P.from, arc = Math.sin(Math.PI * k);
  P.x = R.sx + lerp(fx, tx - R.sx, e); P.lag = lerp(fl, ty - R.sy, e); P.z = lerp(fz, z, e) + 32 * k * (1 - k); P.ground = Math.max(ss(0.2, 0, k), ss(0.75, 1, k));
  const up = 1 - k, out = ss(0.6, 0.95, k);
  T.pitch = lerp(0.75, -0.12, ss(0.15, 0.85, k)); T.loose = 0.8 * arc; T.bend = -0.08 * arc; T.squash = -0.55 * up * ss(0, 0.15, k); T.neck = 0.05 * arc; T.nod = lerp(0.55, -0.1, k); T.tail = 0.58 + 0.5 * arc;
  T.flip = [0.45 + arc * (1.05 + 0.6 * Math.sin(P.t * 40)), 0.45 + arc * (1.05 + 0.6 * Math.sin(P.t * 40 + 0.6))]; T.back = [1.0 * up * arc, 1.0 * up * arc];
  for (const q of T.foot) Object.assign(q, { f: -0.07 * arc * up + 0.05 * arc * out, z: 0.09 * arc * (1 - out), tip: 0.9 * arc * (1 - out) - 0.2 * arc * out, s: 0.085 });
  const way = Math.atan2(ty - (R.sy + P.lag), tx - P.x) / DEG; P.want = way + wrap(ride - way) * ss(0.25, 0.95, k); P.turn = 9;
  if (k >= 1) { P.mode = 'ride'; P.since = clock; P.wobble = -9; P.lean = 0; P.leaning = P.out * 4.2; P.ground = 1; P.sits = z; P.vel.squash += 15; P.vel.flip[0] += 11; P.vel.flip[1] += 11; P.vel.bend += 3; act(P, 'shake', clock, 0.6); say('aboard', tx, ty); P.call = P.r() < 0.5 ? clock + 0.1 : -9; }
}

const DOWN = 0.5, WALKS = 0.9, STOPS = 2.45, FLOPS = 3.45, ARRIVE = 62;
function off(S, R, P, T, clock, dt, heard, hard) {
  const vx = P.out * 1.3, vy = PENGUIN.pace, way = Math.atan2(vy / VIEW[0], vx) / DEG;
  if (P.t < DOWN) {
    const k = P.t / DOWN, [fx, fl, fz] = P.from, arc = Math.sin(Math.PI * k);
    P.x = R.sx + lerp(fx, P.out * 10, k); P.wy = R.sy + lerp(fl, 9, k); P.lag = P.wy - R.sy; P.z = lerp(fz, 0, k * k) + 26 * k * (1 - k); P.ground = Math.max(ss(0.2, 0, k), ss(0.75, 1, k));
    T.pitch = 0.4 * arc; T.loose = 0.7 * arc; T.squash = -0.3 * arc; T.flip = [0.4 + arc * (0.9 + 0.5 * Math.sin(P.t * 40)), 0.4 + arc * (0.9 + 0.5 * Math.sin(P.t * 40 + 0.6))]; for (const q of T.foot) Object.assign(q, { z: 0.07 * arc, tip: 0.6 * arc });
    P.want = way; P.turn = 10; return;
  }
  P.z = 0; P.ground = 1;
  if (!P.shook) { P.shook = 1; P.vel.squash += 12; P.vel.flip[0] += 8; P.vel.flip[1] += 8; act(P, 'shake', clock, 0.45); }
  if (P.t < WALKS) { if (P.act) doing(T, P.act, clock); P.want = way; P.turn = 7; }
  else if (P.t < STOPS) waddle(P, T, dt, vx, vy, hard);
  else if (P.t < FLOPS) {
    plant(P, T, hard);
    const u = (P.t - STOPS) / (FLOPS - STOPS), k = ss(0, 0.3, u) * ss(1, 0.75, u), y = R.sy + P.lag, i = P.out > 0 ? 0 : 1;
    const [a, n] = toward(P, S.x, S.y, 8, P.x, y, 8); T.yaw += a * k; T.nod += n * k + 0.2 * k; T.tilt += 0.25 * P.out * k; T.flip[i] += (1.3 + 0.5 * Math.sin(P.t * 19)) * k; T.neck += 0.03 * k;
    if (!P.said && u > 0.35) { P.said = 1; P.call = P.now; heard('proud'); }
    P.want = way - P.out * 24 * k; P.turn = 5;
  } else glide(S, R, P, T, clock, dt, heard);
  P.lag = P.wy - R.sy;
}
function footAt(P, T, i, at, z = 0, tip = 0) {
  const h = P.head * DEG, c = Math.cos(h), s = Math.sin(h), dx = (at[0] - P.x) / UNITS, dy = (at[1] - P.wy) / UNITS / VIEW[0];
  Object.assign(T.foot[i], { f: dx * c + dy * s, s: (dy * c - dx * s) * (i ? 1 : -1), z, turn: 0.24, tip });
}
function plant(P, T, hard) {
  const Q = P.walk; if (!Q) return; if (Q.now) { Q.at[Q.up] = Q.now; Q.now = null; } footAt(P, T, 0, Q.at[0]); footAt(P, T, 1, Q.at[1]); hard.foot = true;
}
function waddle(P, T, dt, vx, vy, hard) {
  const h = P.head * DEG, F = [Math.cos(h), Math.sin(h)], Rt = [-Math.sin(h), Math.cos(h)], step = PENGUIN.step, go = Math.hypot(vx, vy / VIEW[0]) / UNITS;
  const mark = (i, ahead) => { const l = (i ? 1 : -1) * 0.072; return [P.x + (F[0] * ahead + Rt[0] * l) * UNITS, P.wy + (F[1] * ahead + Rt[1] * l) * UNITS * VIEW[0]]; };
  if (!P.walk) { P.act = null; const feet = [mark(0, 0), mark(1, 0)]; P.walk = { p: 0, up: P.out > 0 ? 0 : 1, at: feet, from: feet[P.out > 0 ? 0 : 1] }; }
  const Q = P.walk; P.x += vx * dt; P.wy += vy * dt; Q.p += dt / step;
  const to = p => mark(Q.up, go * step * (1 - p) + go * step * 0.5);
  Q.now = Q.from;
  if (Q.p >= 1) { Q.at[Q.up] = to(1); Q.up = 1 - Q.up; Q.from = Q.at[Q.up]; Q.p -= 1; }
  const p = clamp(Q.p, 0, 1), e = ss(0, 1, p), arc = Math.sin(Math.PI * p), stand = Q.up ? -1 : 1, next = to(p);
  Q.now = [lerp(Q.from[0], next[0], e), lerp(Q.from[1], next[1], e)];
  for (const i of [0, 1]) footAt(P, T, i, i === Q.up ? Q.now : Q.at[i], i === Q.up ? 0.07 * arc : 0, i === Q.up ? 0.4 * Math.sin(TAU * p) : 0);
  hard.foot = true;
  T.roll = -stand * 0.24 * arc; T.twist = stand * 0.2 * Math.cos(Math.PI * p); T.tilt = stand * 0.16 * arc; T.pitch = 0.13; T.yaw = -stand * 0.1 * arc; T.nod = -0.06 + 0.1 * Math.sin(TAU * p); T.squash = 0.1 * Math.cos(TAU * p);
  T.flip = [0.6 + 0.34 * arc * (Q.up ? 1 : -0.4), 0.6 + 0.34 * arc * (Q.up ? -0.4 : 1)]; T.back = [0.3, 0.3]; T.wag = stand * 0.4 * arc; T.neck = 0.012 * arc; T.tail = 0.66;
  P.want = Math.atan2(vy / VIEW[0], vx) / DEG; P.turn = 7;
}
function glide(S, R, P, T, clock, dt, heard) {
  const t = P.t - FLOPS, left = S.finish + ARRIVE - P.wy;
  if (!P.gone) { P.gone = 1; P.walk = null; P.trail = []; P.stroke = 0; P.act = null; P.vel.squash += 6; }
  if (left > 0.3 && P.there == null) {
    const f = t * 2.4, ph = f % 1, speed = Math.min(PENGUIN.glide * ss(0, 0.7, t), 3 + left * 1.7), down = ss(0, 0.3, t), stop = ss(2, 9, left);
    rowing(T, stop > 0.5 ? ph : 0.7, Math.floor(f) % 2, f, P.out); T.pitch = lerp(0.2, LYING, down); T.loose = down;
    P.x += (50 + P.out * 16 - P.x) * Math.min(1, 0.5 * dt); P.wy += speed * dt; P.z = 0; P.want = 90 + P.out * (28 + 8 * Math.sin(Math.PI * f)); P.turn = 7;
    if (Math.floor(f) > P.stroke && stop > 0.5) { P.stroke = Math.floor(f); P.kickAt = clock; heard('kick', P.x, P.wy); }
    const h = P.head * DEG; P.trail.push([P.x - 3.4 * Math.cos(h), P.wy - 3.4 * Math.sin(h) * VIEW[0], clock, 0]); if (P.trail.length > 90) P.trail.shift();
  } else {
    if (P.there == null) P.there = clock;
    const s = clock - P.there, up = ss(0, 0.45, s);
    T.pitch = LYING * (1 - up); T.tail = lerp(1.42, 0.58, up); T.loose = 1 - up; T.nod = 1.1 * (1 - up);
    if (s > 0.55) { quiet(P, T, clock, [[3, 'still'], [2, 'look'], [1.5, 'preen'], [1, 'shake'], [1, 'stretch']], [], heard); T.yaw *= 0.45; }
    P.want = 90; P.turn = 5;
  }
}

export const penguinAt = (P, R) => (P.mode === 'ride' ? aboard(R, P) : [P.x, R.sy + P.lag, P.z]);
