import { askTap, tapSettled } from './slalomtap.js';
import { PICS, GATES, LAY as G } from './slalomtrainlay.js';
export { G as LAYOUT, PICS, GATES };

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const r1 = v => Math.round(v * 10) / 10;

export const PACE = { by: 110, roof: 56, from: 440, hers: 77 };
export const LEAN = [6, 58, 240];
export const HOLE = { lead: 1.05, last: 2.3, sling: 0.3, lean: LEAN, far: 34 };
export const LEAP = { long: 2.7, up: 34, drop: 1.3, late: 0.78, lean: LEAN, reach: 11, tap: { early: 0.6, late: 0.6 } };
export const ROOF = { rel: [26, 27, 29, 31, 33, 36], keep: -0.25, grip: 0.35, edge: 6.8, past: 4.5, brink: 0.28, reach: 7.5, wide: 7, hop: 6.5, soon: [0.39, 0.37, 0.35, 0.34, 0.33], hold: 0.12, little: 0.26, gather: 0.16, tap: { early: 1.1, late: 0.14 }, clean: 0.13, gain: 1.34, lasts: 0.9 };
export const DOWN = { still: 0.35, clear: 17, slow: 0.66, calm: 1.4 };
export const BACK = { air: 0.92, small: 0.5, up: 17, lean: LEAN, tap: { early: 0.9, late: 0.3 } };
const BRINK = [G.ramp[0], G.ramp[1] - G.ramp[4], G.ramp[2]];
export const PASS = { at: 30, v: 74 };
export const LAST = { air: 2.05, up: 26, lean: LEAN, from: 2600, pace: [34, 72], out: 10 };
const T2 = G.T2, TR = G.TRAIN, N = TR.coach.length;

export function railAt(T, s) {
  const i = clamp(s / G.DS, 0, T.length - 1.001), a = Math.floor(i), f = i - a, p = T[a], q = T[a + 1];
  if (s < 0) return [p[0] + Math.sin(p[2]) * s, p[1] + Math.cos(p[2]) * s, p[2]];
  return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, p[2] + (q[2] - p[2]) * f];
}
export function alongAt(y) {
  let a = 0, b = T2.length - 1; if (y <= T2[0][1]) return y - T2[0][1];
  while (b - a > 1) { const m = (a + b) >> 1; if (T2[m][1] <= y) a = m; else b = m; }
  return (a + clamp((y - T2[a][1]) / (T2[b][1] - T2[a][1] || 1), 0, 1)) * G.DS;
}
export const railX = y => railAt(T2, alongAt(y))[0];
export const STACKS = G.stacks;
const wayBy = ([, , c, r]) => (c > 0 ? c - r - 3.3 : c + r + 3.3);
const spanOf = i => (i < N ? TR.coach[N - 1 - i] : TR.ten);
export { spanOf };
export const roofAt = (i, d) => TR.h - 0.022 * d * d + (i === N ? 1 : 0);

export function lay(S, P, L) {
  S.fast = (S.fast || 0) + (P.fast ?? -1);
  S.world = { kind: 'train', ev: [], hops: 0, tap: askTap('train', G.LIP, LEAP.tap), top: 1, up: 0,
    seg: 1, e: PACE.from, v: PACE.by, blow: [], thrown: [], lip: 0, drop: null, on: 0, i: -1, rode: 0, hop: 0, gap: 0, off: 0, leap: 0, land: 0, slow: 0, brink: 0, hit: {},
    zones: G.zones.map(([x, y, rx, ry]) => ({ x, y, rx, ry })), back: 0, to: -1 };
  const put = ([x, w, y]) => L.gate(x, y - L.y, w);
  L.part('whistle', 'The whistle'); G.gates.first.forEach(put);
  L.part('holes', 'The smoke holes'); G.gates.hill.slice(0, 10).forEach(put);
  L.part('mouth', 'The way out'); G.gates.hill.slice(10).forEach(put);
  L.part('roofs', 'The roofs'); G.gates.lane.forEach(put);
  L.part('home', 'Home'); G.gates.home.forEach(put);
}
export const flown = (S, y) => y > G.LIP - 6 && y < G.gates.home[0][2] - 40;
const roofed = S => !!(S.world.on || S.world.hop || S.world.gap);
export const glides = S => roofed(S) || !(S.air > 0), lineUp = S => (roofed(S) ? TR.h : 0);
export const keepsThumb = S => !!S.world.lean;
export const riding = S => { const W = S.world; return !!(W.on || W.hop || W.gap || (W.leap && !W.land) || W.climb || (W.drop && !W.off && !W.rode) || (W.fell && S.time - W.fell < DOWN.calm)); };
export const WAIT = 5600;
export const offTrain = S => S.world.ev.filter(e => e[1] === 'side' || e[1] === 'miss').map(() => ({ k: 'train', x: G.lipx, y: G.LIP }));
export const wholeTrain = S => !!S.world.leap && S.world.rode === N && !offTrain(S).length;

export function words(S, g) {
  const W = S.world, y = S.y, next = q => q > y && q < g.y + 1;
  if (W.on || W.hop) {
    if (W.i >= N) return ['Up the coal, and hold on. It throws you over the engine.', { x: S.x, y: y + 40 }];
    const o = W.e - alongAt(y), [a] = spanOf(W.i), end = y + Math.max(20, o - a), k = STACKS.find(q => q[0] === W.i && lerp(spanOf(W.i)[1], a, q[1]) < o);
    if (k) return [k[0] === 3 ? 'Ice hatches along one side of this roof. Keep to the open side of them.' : 'A stove pipe. Keep to the open side of it.', { x: railX(y + 30) + wayBy(k), y: y + 30 }];
    return ['Tap near the end of the roof to leap to the next. She springs the moment you tap, and the closer to the edge, the faster she lands.', { x: railX(end), y: end }];
  }
  if (W.off && !W.back && W.to >= 0 && y < BRINK[1] && y > BRINK[1] - 260) return ['The snow bank beside the rails is the one way back up. Ski over it, and tap at its edge.', { x: BRINK[0], y: BRINK[1] }];
  if (W.off && y < G.gates.home[0][2] - 80) return ['Ski on beside the train to the finish.', { x: g.x, y: g.y }];
  if (W.leap) return W.land ? null : ['Lean towards the spruce boughs beside the rails, land between them, and go out through the gate.', { x: W.zones[4].x, y: W.zones[4].y }];
  const v = G.vents.find(q => next(q[1])); if (v) return ['A smoke hole. Ski over it as it blows, and it throws you up. In the air, lean towards the spruce boughs, land between them, and go out through the gate at their end.', { x: v[0], y: v[1] }];
  if (y > G.vents[2][1] && y < G.LIP) return ['The train is coming out from under the hill. Tap at the edge and you drop towards its roof: steer to stay over it. Without a tap you fly on, and land beside it.', { x: G.lipx, y: G.LIP }];
  return null;
}
export const spot = S => S.gates.filter(g => g.y < G.LIP).at(-1).y + 1;
export const from = (S, k) => { const q = S.gates[k - 1]; if (!q || !(q.y > G.LIP - 60 && q.y < G.gates.home[0][2] - 10)) return k; let j = k; while (j > 0 && S.gates[j - 1].y > G.LIP - 60) j--; return j; };
export function afresh(S) {
  const W = S.world, past = S.y > G.LIP; W.lean = 0; W.up = 0; W.blow = G.vents.map(q => (q[1] < S.y ? -99 : null)); W.thrown = []; W.hit = {}; W.on = W.hop = W.gap = W.leap = W.land = W.soft = W.back = W.climb = 0; W.i = -1; W.rode = 0; W.drop = null; W.brink = 0; W.zones.forEach(z => { delete z.got; }); W.lip = past ? -99 : 0; W.off = past ? -99 : 0;
  if (!past) W.tap = askTap('train', G.LIP, LEAP.tap); else { W.tap = null; W.seg = 0; }
  if (!past && W.seg === 1 && S.y > 200) { W.seg = 0; W.e = 0; } if (!past && W.seg > 1) { W.seg = 0; W.e = 0; }
}

const say = (W, S, ...e) => W.ev.push([S.time, ...e]);
const settle = S => { const m = S.x - S.tx; S.tx = S.x; S.carry = (S.carry || 0) + m; S.vx *= DOWN.still; };
const steerTo = (S, to, dt, [k, v, a]) => { S.vx += clamp(clamp((to - S.x) * k, -v, v) - S.vx, -a * dt, a * dt); };
export function step(S, dt, ev = []) {
  const W = S.world; if (!S.started) return;
  train(S, W, dt); if (S.ended) return;
  const down = S.down > 0;
  if (down && !W.was) { say(W, S, 'l', r1(S.x), r1(S.y)); S.sling = 0; }
  W.was = down; W.big = +(!!W.lip && !W.off && !W.land);
  if (S.y < 446) bank(S, W, ev);
  if (S.y < G.LIP) { holes(S, W, dt, ev, down); return; }
  if (!W.lip) lip(S, W, ev);
  if (W.leap) return over(S, W, dt);
  if (W.on || W.hop || W.gap) return roofs(S, W, dt, ev);
  if (!W.off) return flight(S, W, dt, ev);
  beside(S, W, dt, ev);
}

function train(S, W, dt) {
  if (W.seg === 1) { W.e += PACE.by * dt; if (W.e > G.IN + TR.len + 10) { W.seg = 0; W.e = 0; W.v = PACE.roof; say(W, S, 'gone'); } return; }
  if (W.seg === 0) {
    if (S.y > G.LIP) return;
    const to = tailAt(S); if (to > -30 && S.y > G.LIP - 700) { W.seg = 2; W.e = to; W.v = PACE.roof; say(W, S, 'out'); }
    return;
  }
  if (W.seg === 2) {
    if (!W.lip) W.v = clamp(PACE.roof + (tailAt(S) - W.e) * 1.4, S.down > 0 || S.speed < 40 ? 6 : 36, 84);
    else if (W.off && W.to >= 0 && !W.back) W.v += clamp(clamp((bankAt(S, W) - W.e) / S_(S), 34, 88) - W.v, -40 * dt, 40 * dt);
    else if (W.i > 0 && !W.off && !W.leap) W.v += clamp(clamp((alongAt(LAST.from) + spanOf(N)[0] - W.e) / leftOn(S, W), ...LAST.pace) - W.v, -40 * dt, 40 * dt);
    else W.v += clamp(PACE.roof - W.v, -30 * dt, 30 * dt);
    W.e += W.v * dt;
    if (W.e > (T2.length - 1) * G.DS + TR.len) { W.seg = 0; W.e = 0; }
  }
  if (S.y > 2774) { const to = PASS.at - PASS.v * (FIN - S.y) / Math.max(55, S.speed), v = clamp((to - W.e) / 0.25, 0, PASS.v * 1.3); if (W.seg !== 3) { W.seg = 3; W.e = to; W.v = PASS.v; say(W, S, 'by'); } else { W.v = v; W.e = Math.min(PASS.at, W.e + v * dt); } }
}
const FIN = G.gates.home[G.gates.home.length - 1][2] + 45;
export const rolling = (e, t) => e + PASS.v * Math.max(0, t);
const leftOn = (S, W) => { let o = W.e - alongAt(S.y), t = 0; for (let i = W.i; i <= N; i++) { const a = i < N ? spanOf(i + 1)[1] : spanOf(N)[0]; t += Math.max(0, o - a) / ROOF.rel[i]; o = Math.min(o, a); } return Math.max(0.25, t); };
const bankAt = (S, W) => { const y = BRINK[1] + BACK.air * Math.max(60, S.speed), [a, b] = spanOf(W.to); return alongAt(y) + b - 9; };
const S_ = S => Math.max(0.3, (BRINK[1] - S.y) / Math.max(55, S.speed) + BACK.air);
function nearest(S, W) { if (S.y > BRINK[1] - 60) { W.to = -1; return; } const e = W.e + PACE.roof * S_(S); let k = N - 1, far = 1e9; for (let i = N - 2; i < N; i++) { W.to = i; const d = Math.abs(bankAt(S, W) - e); if (d < far) { far = d; k = i; } } W.to = k; }
const tailAt = S => TR.len - 16 - PACE.roof * (G.LIP - S.y) / PACE.hers;

const BANK = [[0, 26], [300, 27], [340, 37], [364, 55], [376, 70], [394, 70], [401, 61], [416, 51], [427, 50], [436, 38], [446, 3]];
function bank(S, W, ev) {
  const j = BANK.findIndex(q => q[0] > S.y), [a, b] = [BANK[Math.max(0, j - 1)], BANK[Math.max(0, j)]], edge = lerp(a[1], b[1], clamp((S.y - a[0]) / (b[0] - a[0] || 1), 0, 1));
  if (S.x >= edge) return;
  const into = -S.vx; S.x = edge; S.tx = Math.max(S.tx, edge); if (S.vx < 0) S.vx = 0; if (S.air > 0 || S.down > 0) return;
  graze(S, W, ev, into, 1);
}
function graze(S, W, ev, into, side) {
  S.speed = Math.max(40, S.speed * 0.995); if (W.rubAt > S.time - 0.4) return;
  W.rubAt = S.time; if (into > 9) { S.speed = Math.max(34, S.speed * (1 - Math.min(0.45, into / 90))); S.vx = side * Math.min(16, into * 0.4); S.stumble = { at: S.time, side }; ev.push({ wobble: true, scrape: true }); }
  say(W, S, side > 0 ? 'rim' : 'rub', r1(S.x), r1(S.y));
}
const carry = (S, z, dt, k) => { if (z) S.speed += clamp((z.y - S.y) / Math.max(0.05, S.air) - S.speed, -k * dt, k * dt); };
function holes(S, W, dt, ev, down) {
  G.vents.forEach(([x, y, r, air], i) => {
    if (W.blow[i] == null) { if (S.y > y - Math.max(50, S.speed) * HOLE.lead) { W.blow[i] = S.time; say(W, S, 'blow', i); } return; }
    if (W.thrown[i] || S.air > 0 || down || Math.abs(S.y - y) > r * 0.8 || Math.abs(S.x - x) > r + 0.8) return;
    if (S.time - W.blow[i] > HOLE.last) return;
    W.thrown[i] = S.time; W.lean = 1; S.air = air; S.flight = { air, zone: W.zones[i] }; S.jumps = (S.jumps || 0) + 1; S.sling = Math.max(S.sling || 0, HOLE.sling); W.h = 9 + 17 * air;
    ev.push({ jump: { x: r1(S.x), y: r1(S.y), half: 9, big: air > 1 } }); W.hops++; say(W, S, 'thrown', i);
  });
  if (W.lean) {
    if (S.air > 0 && S.flight) { const p = clamp(1 - S.air / S.flight.air, 0, 1); W.up = W.h * 4 * p * (1 - p) * (1 + 0.25 * (1 - p)); steerTo(S, S.tx, dt, HOLE.lean); carry(S, S.flight.zone, dt, HOLE.far); }
    else { W.up = 0; W.lean = 0; settle(S); say(W, S, 'thump', r1(S.x), r1(S.y)); }
  }
}

function lip(S, W, ev) {
  W.lip = S.time; W.lipx = S.x; W.lipv = S.speed; W.lean = 1; S.down = 0; S.air = LEAP.long; S.flight = { air: LEAP.long, zone: W.zones[3], jump: true }; S.jumps = (S.jumps || 0) + 1;
  ev.push({ jump: { x: r1(S.x), y: r1(S.y), half: 9, big: true } }); say(W, S, 'lip');
}
function flight(S, W, dt, ev) {
  const t = S.time - W.lip, q = W.tap;
  if (!W.drop && q.t != null && t < LEAP.long - 0.9) {
    tapSettled(S);
    const T = Math.max(LEAP.drop, t + LEAP.late), left = T - t; W.drop = [t, T, W.up]; S.air = left; S.flight = { air: T, zone: null }; say(W, S, 'drop');
  }
  if (W.drop && S.air > 0) {
    const [t0, T, h0] = W.drop, left = Math.max(0.02, T - t), p = clamp((t - t0) / (T - t0), 0, 1), [, b] = spanOf(0);
    const e1 = W.e + PACE.roof * left, s = alongAt(S.y + S.speed * left), o = clamp(e1 - s, b - 16, b - 6), y1 = railAt(T2, e1 - o)[1];
    S.speed += clamp((y1 - S.y) / left - S.speed, -170 * dt, 170 * dt); steerTo(S, S.tx, dt, LEAP.lean);
    { const most = (railX(y1) + ROOF.edge - 1 - S.x) / Math.max(0.05, left); if (S.vx > most && most < 40) S.vx = Math.max(most, S.vx - 400 * dt); }
    W.up = lerp(h0, roofAt(0, 0), ss(p)) + (18 * (T - t0) * 4 * p * (1 - p)) * (t0 < 0.2 ? 1 : 0.35);
    return;
  }
  if (W.drop) {
    const d = S.x - railX(S.y); S.sling = 0;
    if (d < -LEAP.reach) { W.up = roofAt(0, 0); say(W, S, 'side', -1); return tumble(S, W); }
    if (d > ROOF.edge) { S.x = railX(S.y) + ROOF.edge; S.speed *= 0.8; W.slow = S.time; }
    d < -ROOF.edge && (S.x = railX(S.y) - ROOF.edge); settle(S);
    W.on = S.time; W.i = 0; W.rode = 1; W.up = roofAt(0, 0); W.lean = 0; W.brink = 0; nextGap(S, W); W.hops++; say(W, S, 'on', 0, r1(S.x), r1(S.y)); return;
  }
  if (S.air > 0) {
    const p = clamp(t / LEAP.long, 0, 1); W.up = LEAP.up * 4 * p * (1 - p) * (1 + 0.35 * (1 - p));
    carry(S, W.zones[3], dt, HOLE.far); const clear = railX(S.y + S.speed * S.air) - 21; steerTo(S, lerp(railX(S.y), Math.min(S.tx, clear), ss((p - 0.2) / 0.4)), dt, LEAP.lean);
    return;
  }
  if (!W.off) { if (q.t == null) tapSettled(S); W.off = S.time; W.up = 0; W.lean = 0; settle(S); nearest(S, W); W.far = r1((S.y - G.LIP) / 5.3); say(W, S, 'far', r1(S.x), r1(S.y)); }
}

function nextGap(S, W) { if (W.i < N) { W.tap = askTap('roof', S.y + Math.max(45, S.speed) * 9, ROOF.tap); W.tap.quiet = true; } }
const relAt = (S, W) => ROOF.rel[W.i] * (S.time - W.slow < 0.7 && W.slow ? 0.6 : W.quick && S.time - W.quick < ROOF.lasts ? ROOF.gain : 1) * (W.i === 2 ? 1.12 : 1);

function roofs(S, W, dt, ev) {
  const y0 = S.y - S.speed * dt, x0 = railX(y0), s = alongAt(S.y), [xc, , h] = railAt(T2, s), m = (xc - x0) * (ROOF.keep + (1 - ROOF.keep) * (W.on ? 1 - ss((S.time - W.on) / ROOF.grip) : 0));
  S.x += m; S.tx = clamp(S.tx + m, 3, 97); S.carry = (S.carry || 0) + m;
  W.rel = (W.rel || relAt(S, W)) + clamp(relAt(S, W) - (W.rel || 0), -60 * dt, 60 * dt);
  const d = S.x - xc, o = W.e - s;
  if (W.hop && !W.little && S.air > 0) W.rel = Math.min(70, Math.max(W.rel, (o - spanOf(W.i + 1)[1] + 1.5) / Math.max(dt, S.air)));
  S.speed = (W.v + W.rel) * Math.cos(h);
  if (W.hop) {
    const p = clamp(1 - S.air / W.span, 0, 1), end = spanOf(W.i)[0], to = spanOf(W.i + 1)[1], out = S.tx - xc; steerTo(S, out < -ROOF.edge + 1 && out > -ROOF.wide ? xc - ROOF.edge + 1 : Math.min(S.tx, xc + ROOF.edge), dt, LEAN);
    W.up = W.little ? roofAt(W.i, clamp(d, -ROOF.edge, ROOF.edge)) + 0.4 * ROOF.hop * 4 * p * (1 - p) : lerp(roofAt(W.i, 0), roofAt(W.i + 1, 0), p) + ROOF.hop * 4 * p * (1 - p);
    if (S.air > 0) return;
    W.hop = 0; W.lean = 0; W.on = S.time;
    if (W.little) { W.little = 0; nextGap(S, W); W.tap.early = Math.max(0.1, (o - end) / Math.max(8, W.rel) - ROOF.gather); if (d < -ROOF.edge) S.x = xc - ROOF.edge; if (d > ROOF.edge) S.x = xc + ROOF.edge; settle(S); say(W, S, 'back', W.i, r1(S.x), r1(S.y)); return; }
    if (o > end) { nextGap(S, W); settle(S); say(W, S, 'on', W.i, r1(S.x), r1(S.y), 1); return; }
    if (o > to + 1) { say(W, S, 'miss', W.i); return tumble(S, W); }
    if (d < -ROOF.reach) { say(W, S, 'side', W.i); return tumble(S, W); }
    S.x = clamp(S.x, xc - ROOF.edge, xc + ROOF.edge); settle(S); W.i++; if (W.fine) W.quick = S.time;
    if (W.i < N) { W.rode++; nextGap(S, W); } W.hops++; say(W, S, 'on', W.i, r1(S.x), r1(S.y), 0, W.fine); return;
  }
  const [a, b] = spanOf(W.i), q = W.tap, ta = (o - a) / Math.max(8, W.rel);
  W.up = roofAt(W.i, d);
  if (W.i === N) {
    W.up = TR.h + 1 + 6 * ss((b - o) / (b - a));
    if (o <= a) { W.leap = S.time; W.on = 0; W.lean = 1; W.h0 = W.up; settle(S); S.tx -= LAST.out; S.carry -= LAST.out; S.air = LAST.air; S.flight = { air: LAST.air, zone: W.zones[4], jump: true }; S.jumps = (S.jumps || 0) + 1; ev.push({ jump: { x: r1(S.x), y: r1(S.y), half: 9, big: true } }); say(W, S, 'leap'); }
    return;
  }
  const soon = ROOF.soon[W.i], springs = q.t != null && ta <= (S.hand ? soon : soon * (S.tight ? 0.13 : 0.5)), ready = Math.min(0.22, ROOF.hold); W.near = clamp((soon + ready - ta) / ready, 0, 1);
  if (q.at == null) q.y = S.y + Math.max(45, S.speed) * Math.max(ta, 0.0001);
  q.quiet = ta > soon;
  if (S.hand && q.t != null && ta > soon + ROOF.hold) { W.hop = S.time; W.little = 1; W.on = 0; W.lean = 1; S.air = W.span = ROOF.little; S.flight = { air: S.air, zone: null }; ev.push({ jump: { x: r1(S.x), y: r1(S.y), half: 6 } }); say(W, S, 'early', W.i); return; }
  if (springs) { tapSettled(S); W.fine = ta < ROOF.clean ? 1 : 0; W.hop = S.time; W.on = 0; W.gap = 0; W.lean = 1; S.air = (a - spanOf(W.i + 1)[1] + 1.5) / W.rel + soon; W.span = S.air; S.flight = { air: S.air, zone: null }; ev.push({ jump: { x: r1(S.x), y: r1(S.y), half: 6 } }); say(W, S, 'hop', W.i); return; }
  if (ta <= 0) {
    if (q.at == null) q.at = S.time;
    W.gap = 1; W.on = 0; W.up = roofAt(W.i, d) - 60 * (-ta) * (-ta);
    if (-ta > ROOF.tap.late) { tapSettled(S); say(W, S, 'miss', W.i); return tumble(S, W); }
    return;
  }
  STACKS.forEach(([i, at, c, r], k) => {
    if (i !== W.i || W.hit[k]) return; const so = lerp(b, a, at); if (o > so + 1.5) return;
    W.hit[k] = 1; const near = Math.abs(d - c) - r - 1.3; if (near > 0) { say(W, S, near < 1.6 ? 'close' : 'past', k); return; }
    const side = Math.sign(d - c) || -1; W.slow = S.time; S.x += side * -near * 0.7; S.vx = side * 14; S.stumble = { at: S.time, side }; ev.push({ wobble: true, scrape: true }); say(W, S, 'stack', k, side);
  });
  if (d > ROOF.edge) {
    S.x = xc + ROOF.edge; S.tx = Math.min(S.tx, S.x + 3); if (S.vx > 0) S.vx = 0; W.slow = S.time; if (!(W.rubAt > S.time - 0.5)) { W.rubAt = S.time; ev.push({ wobble: true, scrape: true }); say(W, S, 'rub', r1(S.x), r1(S.y)); }
  } else if (d < -ROOF.edge) {
    S.x = xc - ROOF.edge; if (S.vx < 0) S.vx = 0; if (!(W.rimAt > S.time - 0.5)) say(W, S, 'rim', r1(S.x), r1(S.y)); W.rimAt = S.time;
    W.brink = S.tx < S.x + ROOF.past ? (W.brink || 0) + dt : Math.max(0, (W.brink || 0) - dt * 2);
    if (W.brink > ROOF.brink) { say(W, S, 'side', W.i); tumble(S, W); }
  } else if (W.brink) W.brink = Math.max(0, W.brink - dt * 2);
}
const FALL = 0.62, aside = S => clamp((railX(S.y + S.speed * S.air) - DOWN.clear - S.x) / Math.max(0.05, S.air), -60, 20);
function tumble(S, W) {
  if (W.tap && W.tap.at == null) W.tap = null;
  W.off = S.time; W.on = 0; W.gap = 0; W.lean = 1; W.h0 = W.up; S.speed = Math.max(58, S.speed * 0.86); S.air = FALL; S.flight = { air: FALL, zone: null }; W.fell = S.time; S.vx = aside(S); S.stumble = { at: S.time, side: -1 }; W.soft = 1; W.quick = 0; if (!W.back) nearest(S, W);
}
function climb(S, W, dt) {
  const t = S.time - W.climb, q = W.tap, edge = railX(S.y) - 12.5;
  if (!W.got && q && q.t != null) { tapSettled(S); W.got = 1; S.air = BACK.air - t; S.flight = { air: BACK.air, zone: null, jump: true }; say(W, S, 'climb', W.to); }
  if (S.air > 0) {
    const T = W.got ? BACK.air : BACK.small, p = clamp(1 - S.air / T, 0, 1);
    if (!W.got) { W.up = W.h0 * (1 - p * p) + 5 * 4 * p * (1 - p); if (S.x > edge) S.vx = Math.min(S.vx, -30); return; }
    W.up = lerp(W.h0, roofAt(W.to, 0), p) + BACK.up * 4 * p * (1 - p) * 0.6; steerTo(S, Math.min(S.tx, railX(S.y) + ROOF.edge), dt, BACK.lean); const [, b] = spanOf(W.to), left = Math.max(0.03, S.air), o = W.e + W.v * left - alongAt(S.y + S.speed * left);
    if (left > 0.05) S.speed += clamp((o - clamp(o, b - 13, b - 6)) / left, -60 * dt, 60 * dt); return;
  }
  if (!W.got) { if (q) tapSettled(S); W.climb = 0; W.lean = 0; W.up = 0; W.tap = null; W.fell = S.time; settle(S); S.speed *= 0.86; say(W, S, 'soft', r1(S.x), r1(S.y)); return; }
  const [a, b] = spanOf(W.to), o = W.e - alongAt(S.y), d = S.x - railX(S.y); W.climb = 0; W.lean = 0; W.i = W.to;
  if (d < -ROOF.reach || o < a || o > b) { W.up = roofAt(W.to, 0); say(W, S, 'side', W.to); return tumble(S, W); }
  S.x = railX(S.y) + clamp(d, -ROOF.edge, ROOF.edge); settle(S);
  W.off = 0; W.fell = 0; W.soft = 0; W.on = S.time; W.rode++; W.rel = 0; W.brink = 0; W.up = roofAt(W.i, d); nextGap(S, W); W.hops++; say(W, S, 'on', W.i, r1(S.x), r1(S.y), 0, 0);
}
function beside(S, W, dt, ev) {
  if (W.soft === 1) {
    if (S.air > 0) { const p = clamp(1 - S.air / FALL, 0, 1); W.up = W.h0 * (1 - p * p) + 4 * Math.sin(Math.PI * p); S.vx = aside(S); return; }
    W.soft = 2; W.up = 0; W.lean = 0; W.fell = S.time; settle(S); S.speed *= DOWN.slow; say(W, S, 'soft', r1(S.x), r1(S.y));
  }
  if (S.y > 2690) return;
  const [rx, ry, half] = BRINK;
  if (W.climb) return climb(S, W, dt);
  if (!W.back && W.to >= 0 && S.y > ry - 200 && (!W.tap || W.tap.name !== 'back')) W.tap = askTap('back', ry, BACK.tap);
  if (!W.back && S.y >= ry) {
    W.back = S.time; if (Math.abs(S.x - rx) > half || S.down > 0 || W.to < 0) { W.tap = null; return; }
    W.climb = S.time; W.lean = 1; W.h0 = 0; W.got = 0; S.air = BACK.small; S.flight = { air: BACK.small, zone: null }; S.jumps = (S.jumps || 0) + 1; ev.push({ jump: { x: r1(S.x), y: r1(S.y), half: 8 } }); say(W, S, 'bank'); return climb(S, W, dt);
  }
  const edge = railX(S.y) - 12.5; if (S.x > edge) { const into = S.vx - (edge - railX(S.y - S.speed * dt) + 12.5) / dt; S.x = edge; S.tx = Math.min(S.tx, edge + 2); if (S.vx > 0) S.vx = 0; if (!(S.air > 0) && !(S.down > 0)) graze(S, W, ev, into, -1); }
}
function over(S, W, dt) {
  if (W.land) return;
  if (S.air > 0) { const p = clamp((S.time - W.leap) / LAST.air, 0, 1); W.up = W.h0 * (1 - p * p) + LAST.up * 4 * p * (1 - p); const y1 = clamp(W.zones[4].y - 4, S.y + 40 * S.air, S.y + 130 * S.air); S.speed += clamp((y1 - S.y) / Math.max(0.02, S.air) - S.speed, -70 * dt, 70 * dt); steerTo(S, S.tx, dt, LAST.lean); return; }
  W.land = S.time; W.up = 0; W.lean = 0; settle(S); say(W, S, 'down', r1(S.x), r1(S.y));
}

export function path(S) {
  const W = S.world, y = S.y, look = 8 + (S.speed || 40) * 0.12;
  if (W.on || W.hop) {
    const o = W.e - alongAt(S.y) - (W.rel || 28) * 0.12, F = [[TR.len - 6, 0], ...Array.from({ length: N }, (_, i) => { const [a, b] = spanOf(i), q = STACKS.filter(k => k[0] === i); return q.length ? q.flatMap(k => [12, -2].map(c => [lerp(b, a, k[1]) + c, wayBy(k)])) : [[(a + b) / 2, 0]]; }).flat(), [spanOf(N)[0], 0]];
    let j = F.findIndex(q => q[0] < o); if (j < 1) j = j < 0 ? F.length - 1 : 1;
    const p = F[j - 1], n = F[j]; return railX(y + (S.speed || 60) * 0.21) + lerp(p[1], n[1], clamp(1.6 * (p[0] - o) / Math.max(1, p[0] - n[0]), 0, 1));
  }
  if (S.air > 0 && S.flight) {
    const z = S.flight.zone; if (z) { const g = S.gates[S.next]; return g && g.y < z.y && g.y > y ? g.x : z.x; }
    if (W.drop || W.climb && W.got) return railX(y + S.speed * S.air);
  }
  const g = S.gates[S.next]; if (!g) return null;
  if (W.off && !W.back && y < BRINK[1] && g.y > BRINK[1]) return between(S, BRINK, y + look);
  for (const [x, yy] of G.vents) if (yy > y && yy < g.y + 1) return between(S, [x, yy], y + look);
  if (y > G.gates.hill[G.gates.hill.length - 1][2] && y < G.LIP) return between(S, [G.lipx, G.LIP], y + look);
  return null;
}
function between(S, to, y) { const p = S.gates[S.next - 1] || { x: 50, y: 0 }, t = clamp((y - p.y) / (to[1] - p.y), 0, 1); return lerp(p.x, to[0], t); }
