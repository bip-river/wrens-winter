import { askTap, tapClock, tapSettled } from './slalomtap.js';
import { LAY as LAYOUT, MORE } from './slalomsealong.js';
import { TUNE } from './slalomhill.js';
import { BARS, FLEET, LIP, SHELVES, TOW, barAhead, broken, clears as clearsIce, crestAhead, flung, iceIn, letGo, spring, throws, trackX } from './slalomseaboat.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const r1 = v => Math.round(v * 10) / 10;
const say = (W, S, k, ...a) => W.ev.push([S.time, k, ...a]);

export const STREAMS = [
  { b: 76, m: [244.5,247.6,250.0,251.4,251.9,252.0,252.2,253.0,254.2,255.5,256.2,256.2,255.7,255.1,255.2,256.4,258.7,261.6,264.4,266.5,267.9,268.7,269.5,270.8,272.5,274.4], w: [0.0,1.4,5.1,6.0,6.1,6.4,5.7,4.5,4.4,5.1,5.5,5.2,5.5,6.6,7.0,6.2,5.4,4.1,0.0,0.0,0.0,3.5,5.9,4.8,1.3,0.0] },
  { b: 25, m: [373.7,372.2,370.7,369.8,369.3,369.0,368.5,367.5,366.1,364.6,363.7,363.5,364.2,365.4,366.5,367.1,366.9,366.2,365.2,364.6,364.3,364.3,364.0,363.2,361.7,359.8], w: [0.2,2.7,4.3,4.0,4.4,0.0,0.0,0.0,1.3,5.9,5.5,5.0,5.2,5.3,4.6,3.7,3.8,4.6,4.8,4.6,5.0,5.8,5.9,4.6,1.6,0.0] },
  { b: 29, m: [393.9,393.8,393.7,393.3,392.4,391.5,391.0,391.1,391.9,393.2,394.3,395.0,394.9,394.1,393.1,392.2,391.7,391.6,391.4,390.9,389.9,388.4,387.1,386.2,386.2,387.0], w: [0.0,0.1,2.0,4.8,5.8,5.8,0.0,0.0,0.0,1.4,4.4,4.3,4.8,4.8,4.4,4.8,5.9,6.4,5.8,5.3,5.5,5.5,4.6,3.0,0.9,0.0] },
  { b: 79, m: [515.0,513.2,511.7,511.1,511.4,512.4,513.3,513.4,512.1,509.8,506.9,504.3,502.3,501.0,499.9,498.5,496.5,493.9,491.4,489.5,488.9,489.4,490.5,491.4,491.5,490.4], w: [0.0,1.8,7.2,10.3,9.6,7.9,7.4,7.8,7.5,6.5,6.7,8.4,9.5,9.1,8.7,9.4,9.6,8.1,1.7,0.0,0.0,0.0,7.2,7.3,3.5,0.0] },
  { b: 23, m: [613.8,616.5,619.1,620.9,621.3,620.4,618.9,617.6,617.2,617.6,618.6,619.5,619.9,619.6,619.3,619.6,621.0,623.6,626.8,629.7,631.7,632.3,632.0,631.3,630.9,631.2], w: [0.0,2.5,9.4,11.3,2.4,0.0,0.0,0.0,11.9,11.8,13.3,14.3,12.8,10.5,10.1,10.9,10.3,9.1,10.0,12.6,13.7,12.7,12.2,11.7,4.5,0.0] },
  { b: null, m: [860.1,859.9,859.4,858.9,858.8,859.1,859.7,860.3,860.7,861.0,861.1,861.4,862.1,863.1,864.3,865.4,866.1,866.4,866.3,866.0,865.8,865.8,866.2,866.6,866.9,866.9], w: [0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,5.6,13.0,11.9,12.1,13.6,6.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0] }
];
export const GULF = 5;
const at4 = (L, x) => { const q = clamp(x / 4, 0, L.length - 1.001), i = Math.floor(q); return lerp(L[i], L[i + 1], q - i); };
export const bed = (i, x) => { const s = STREAMS[i]; return { y: at4(s.m, x), h: at4(s.w, x) }; };
export const SHELF = 962, OPEN = 165, SEEN = 142;
export const CRESTS = [1112, 1230, 1281, 1428, 1477];
export const MORE_CROWDS = [[82, 313, 6], [16, 668, 6]];
export const FRIENDS = [
  ...[0, 1, 2, 3, 4].map(n => ({ id: 'p' + n, kind: 'puffin', n })),
  ...[[80, 1150], [16, 1236], [30, 1392], [86, 1410], [76, 1520]].map(([x, y], n) => ({ id: 'l' + n, kind: 'lion', n, x, y, reach: 21 })),
  { id: 'd', kind: 'pod', y: 1900, reach: 17 },
];
export function friendAt(f, y) {
  if (f.kind === 'pod') return [80 + 3 * Math.sin(y * 0.02), f.y + (y - f.y) * 0.45];
  return [f.x, f.y];
}
export function friendStep(S, W) {
  if (S.down > 0 || W.st === 'sunk' || W.st === 'jetty') return;
  for (const f of FRIENDS) if (W.fr[f.id] == null) {
    if (f.kind === 'puffin') { if (W.up[f.n] == null) continue; } else if (f.kind === 'pod' && W.st === 'ride' && W.ride.boat) { if (S.y < f.y - 80) continue; } else { if (Math.abs(S.y - f.y) > 14 || (f.kind !== 'lion' && W.st !== 'ride')) continue; const [x, y] = friendAt(f, S.y); if (Math.abs(S.x - x) > f.reach || Math.abs(S.y - y) > 14) continue; }
    W.fr[f.id] = S.time; say(W, S, 'friend', f.id);
  }
}
export const layMore = W => Object.assign(W, { op: {}, clear: {}, fords: 0, hops: 0, chain: 0, best: 0, hot: 0, inS: -1, hop: null, boat: null, next: null, old: null, fly: null, roll: null, wave: null, meet: MEET.at, crest: 0, fr: {} });

const LATE = 0.14;
const NEAR = 13;
export const LONG = { room: 0.42, land: 2, early: 0.85, v: 55, wind: 0.28 };
function edgeAhead(S) {
  let best = null;
  for (let i = 0; i < STREAMS.length; i++) {
    let d = 0, B = null; for (let k = 0; k < 3; k++) { B = bed(i, clamp(S.x + S.vx * d / Math.max(30, S.speed), 2, 98)); d = B.y - B.h - S.y; }
    if (B.h > 1.6 && d > (S.world.inS === i ? -LATE * S.speed - 1 : -3) && d < 60 && (!best || d < best.d)) best = { i, d, over: d + 2 * B.h };
  }
  return best;
}
const reach = (S, E) => (E.over - E.d + LONG.land + LONG.room * Math.max(S.speed, LONG.v)) * Math.min(1, S.speed / LONG.v);
const clears = (S, E) => reach(S, E) >= E.over + 1;
function up(S, air, q, over) { S.air = air; S.flight = { air, zone: null, jump: true }; S.world.hop = { at: S.time, q, over, line: S.world.line }; S.world.leap = 'hop'; S.jumps = (S.jumps || 0) + 1; }
export const AIR = { bend: 1 };
export const lineOf = (S, x = S.x, vx = S.vx, v = S.speed) => ({ k: vx / Math.max(30, v), off: S.tx - x, tx: S.tx });
function holdLine(S, L, dt) {
  const left = Math.max(0.2, S.air || 0), want = clamp(clamp(L.k * S.speed + (S.tx - S.x - L.off) * 3.6 * AIR.bend, -76, 76), (4 - S.x) / left, (96 - S.x) / left);
  S.vx += clamp(want - S.vx, -300 * dt, 300 * dt);
  S.carry = (S.carry || 0) + clamp(S.tx + S.vx * dt, 3, 97) - S.tx;
}
const iceBy = y => { const F = LAYOUT.floes.find(q => q[1] > y + 5); return F ? F[1] : LAYOUT.rise + 40; };
export const toIce = (y, v) => Math.max(0.34, (iceBy(y) - y) / Math.max(30, v));
const aimed = (S, L, x, y, v) => { L.by = iceBy(y + v * ((S.air || 0) + 0.34)); L.to = x + L.k * v * Math.max(0.34, (L.by - y) / Math.max(30, v)); return L; };
export function seaLine(S, L, x, y, vx, v, dt) {
  const T = Math.max(0.34, (L.by - y) / Math.max(30, v)), left = Math.max(0.2, S.air || 0), want = clamp(clamp((L.to + (S.tx - L.tx) * AIR.bend - x) / T, -76, 76), (4 - x) / left, (96 - x) / left); return vx + clamp(want - vx, -240 * dt, 240 * dt);
}
export function toSea(S) { const L = aimed(S, lineOf(S), S.x, S.y, S.speed), at = clamp(L.to, 4, 96); S.carry = (S.carry || 0) + at - S.tx; S.tx = L.tx = at; return L; }
export const overShore = (S, L, dt) => { S.tx = clamp(S.tx - S.vx * dt, 3, 97); S.vx = seaLine(S, L, S.x, S.y, S.vx, S.speed, dt); };
const LIFT = 0.3;
export function lifted(S, W, dt) {
  if (S.lifted == null || !W.tap || S.time - S.lifted > LIFT || -tapClock(S, W.tap) > W.tap.early + LIFT) return;
  const at = clamp(S.x + S.vx / TUNE.follow, 3, 97); S.carry = (S.carry || 0) + at - S.tx; S.tx = at;
}
function hop(S, W, what) {
  const v = Math.max(34, S.speed), E = edgeAhead(S), lip = LAYOUT.lip - S.y, q = (what === 'shore' ? lip < 15 : E && E.d < NEAR) ? 2 : 1;
  if (what === 'shore') { if (lip > -1) { up(S, lip / v + (q === 2 ? 1.2 : 1.05), q, true); W.hop.shore = true; W.hop.line = toSea(S); S.speed += q === 2 ? 9 : 5; good(S, W, q, 'shore'); } }
  else if (E && E.i === GULF) {
    const far = reach(S, E); if (!clears(S, E)) { up(S, far / v, q, true); say(W, S, 'short'); return; }
    S.speed += q === 2 ? 20 : 14; W.run = Math.min(1, W.run + (q === 2 ? 0.45 : 0.3)); W.wind = LONG.wind; up(S, (q === 2 ? E.over + 12 : far) / S.speed, q, true); good(S, W, q, 'gulf');
  } else if (E) { S.speed += q === 2 ? 7 : 3; W.run = Math.min(1, W.run + (q === 2 ? 0.2 : 0.08)); up(S, clamp((E.over + 7) / S.speed, 0.44, 1.15), q, true); good(S, W, q, 'stream'); }
}
export const HOT = { just: 1, good: 0.35, most: 6, k: 0.028 };
function good(S, W, q, what) { W.hot = Math.min(HOT.most, W.hot + (q === 2 ? HOT.just : HOT.good)); W.hops++; W.chain++; W.best = Math.max(W.best, W.chain); if (q === 2) W.just = (W.just || 0) + 1; say(W, S, 'hop', r1(S.x), r1(S.y), q, W.chain, what); }
export function thawStep(S, W, dt) {
  const flying = S.air > 0; let landed = false;
  if (W.hop) {
    if (W.hop.shore) { if (!W.leapt) overShore(S, W.hop.line, dt); } else holdLine(S, W.hop.line, dt);
    if (!flying) { W.hop = W.leap = null; landed = true; say(W, S, 'down', r1(S.x), r1(S.y)); }
  }
  let inn = -1;
  for (let i = 0; i < STREAMS.length; i++) {
    const B = bed(i, S.x), mid = at4(STREAMS[i].m, 50); if (W.op[i] == null && S.y > mid - (i === GULF ? SEEN : OPEN)) { W.op[i] = S.time; say(W, S, 'crack', i); }
    if (!flying && B.h > 1.6 && Math.abs(S.y - B.y) < B.h * 0.94) inn = i;
    if (W.clear[i] == null && S.y > B.y + B.h) { W.clear[i] = W.hop ? 1 : W.wetS === i ? 0 : 2; if (W.clear[i] === 2 && B.h < 1.6) say(W, S, 'bridge', i); }
  }
  const ford = i => { W.took = true; W.fords++; W.chain = W.hot = 0; W.wetS = i; S.speed *= 0.78; W.run = 0; say(W, S, 'ford', r1(S.x), r1(S.y), i); };
  if (W.inS >= 0 && inn !== W.inS && !W.took && !W.hop) ford(W.inS);
  if (inn >= 0) {
    if (W.inS !== inn) { W.inAt = S.time; W.took = false; }
    if (inn === GULF) { if (landed || S.time - W.inAt >= LATE) return fallIn(S, W); W.inS = inn; return; }
    if (!W.took && S.time - W.inAt >= LATE) ford(inn);
    if (W.took) { if (S.speed > 36) S.speed = Math.max(36, S.speed - 150 * dt); W.run = 0; W.top = 0.5; if (!(W.wadeAt > S.time - 0.12)) { W.wadeAt = S.time; say(W, S, 'splash', r1(S.x), r1(S.y)); } }
  }
  W.inS = inn;
  if (W.op.shelf == null && S.y > SHELF - 58) { W.op.shelf = S.time; say(W, S, 'shelf'); }
}
export const PIT = { drop: 0.62, under: 0.75, out: 1.05, high: 21, v: 54 };
function fallIn(S, W) {
  const B = bed(GULF, S.x), y1 = clamp(S.y + 9, B.y + 1, B.y + B.h * 0.7);
  W.pit = { at: S.time, x: S.x, y0: S.y, y1, y2: B.y + B.h + 7, down: PIT.drop + PIT.under, up: PIT.out }; W.chain = W.hot = 0; W.wetS = GULF; W.clear[GULF] = 0; W.inS = -1; W.run = 0; W.hop = W.leap = null; W.sunkIn = (W.sunkIn || 0) + 1; say(W, S, 'pit', r1(S.x), r1(S.y));
}
export function pitStep(S, W) {
  const P = W.pit; if (!P) return; const e = S.time - P.at, a = clamp(e / PIT.drop, 0, 1), b = clamp((e - P.down) / PIT.out, 0, 1);
  if (S.down > 0) { S.y = b > 0 ? lerp(P.y1, P.y2, b ** 1.6) : lerp(P.y0, P.y1, a * (2 - a)); S.x = P.x + (50 - P.x) * ss(b); if (b > 0 && !P.spout) { P.spout = 1; say(W, S, 'spout', r1(S.x), r1(S.y)); } return; }
  W.pit = null; S.speed = PIT.v; say(W, S, 'thrown', r1(S.x), r1(S.y));
}
export function pitAt(S) {
  const P = S.world.pit; if (!P) return null; const e = S.time - P.at;
  return { fall: clamp(e / PIT.drop, 0, 1), under: e > PIT.drop && e < P.down, wait: clamp((e - PIT.drop) / PIT.under, 0, 1), out: clamp((e - P.down) / PIT.out, 0, 1), x: P.x, y1: P.y1 };
}

export const crestY = (k, x, S) => { const b = CRESTS[k], t = (S.world.leapt || S.world.st !== 'snow' ? S.time - (S.world.leapt || 0) : clamp((S.y - LAYOUT.lip) / 66, -6, 0)) - 0.9;
  return b - 5 * (t - (b - 1080) / 80) + 3 * Math.sin(x * 0.055 + k * 1.7) + 1.3 * Math.sin(x * 0.16 + k * 2.3); };
const iceEnd = (F, x) => F[1] + F[3] * Math.sqrt(Math.max(0.05, 0.92 - ((x - F[0]) / F[2]) ** 2));
const crestIn = (S, W) => { for (let k = W.crest; k < CRESTS.length; k++) { const d = crestY(k, W.x + W.vx * 0.05, S) - W.y; if (d > -9) return { k, d }; } return null; };
function skip(S, W, what) {
  if (what === 'ice') { const d = iceEnd(LAYOUT.floes[W.ice[0]], W.x) - W.y, q = d < 14 ? 2 : 1; W.v = Math.min(q === 2 ? 102 : 88, W.v + (q === 2 ? 14 : 8)); up(S, q === 2 ? 0.86 : 0.78, q, true); W.hop.ice = true; W.fl = -1; W.ice = null; aimed(S, W.hop.line, W.x, W.y, W.v); good(S, W, q, 'ice'); return; }
  const C = crestIn(S, W); if (what !== 'swell' || !C || C.d > 32) return;
  const q = Math.abs(C.d - 5) < 7 ? 2 : 1; W.v = Math.min(q === 2 ? 102 : 88, W.v + (q === 2 ? 13 : 7)); W.crest = Math.max(W.crest, C.k + 1); up(S, q === 2 ? 0.68 : 0.6, q, true); aimed(S, W.hop.line, W.x, W.y, W.v); good(S, W, q, 'swell');
}
export function overSea(S, W, dt) {
  if (!W.hop) {
    while (W.crest < CRESTS.length && W.fl < 0 && W.y > crestY(W.crest, W.x, S) + 9) { W.crest++; W.chain = 0; }
    return false;
  }
  S.tx = clamp(S.tx - S.vx * dt, 3, 97);
  if (S.air > 0) {
    W.vx = seaLine(S, W.hop.line, W.x, W.y, W.vx, W.v, dt);
    W.x = clamp(W.x + W.vx * dt, 4, 96); W.y += W.v * dt; W.ax = S.tx; W.dig = 0; W.wet = false; while (W.crest < CRESTS.length && W.y > crestY(W.crest, W.x, S)) W.crest++;
    return true;
  }
  const H = W.hop; W.hop = W.leap = null; W.ax = S.tx; say(W, S, 'plash', r1(W.x), r1(W.y), H.q, W.chain);
  return false;
}
const LAST = LAYOUT.floes[LAYOUT.floes.length - 1];
export const MEET = { from: LAST[1] - LAST[3], at: LAYOUT.rise - 34, near: 40, v: 58 };
export const thrown = S => { const W = S.world; return W.due == null ? 0 : W.ride ? 1 : W.dueBy; };
export function meet(S, W) {
  if (W.due == null) { if (W.y <= MEET.from + 40) return; W.due = S.time; W.dueBy = 0; W.dueY = W.y; }
  const down = W.hop ? W.y + W.v * Math.max(0, S.air) : 0; W.meet = down > MEET.at - MEET.near ? down : MEET.at;
  W.dueBy += (1 - W.dueBy) * clamp((W.y - W.dueY) / Math.max(0.5, W.meet - W.dueY), 0, 1); W.dueY = W.y; if (!(W.fl >= 0) && !W.hop) W.v = Math.max(W.v, MEET.v);
}

export const ARC = { len: 60, h: 8 }, LAST_HOP = SHELVES[0][0] - 24 - ARC.len;
export const arcAt = (R, y) => { let h = 0; for (const [y0, len, H, t0] of R.arcs || []) if (y > y0 && y < y0 + len) h = Math.max(h, H * Math.sin(Math.PI * (y - y0) / len) ** 0.9 * (t0 == null ? 1 : ss((R.t - t0) / 0.24))); return h; };
const cleared = (R, y) => (R.arcs || []).some(([y0, len]) => y > y0 + 12 && y < y0 + len - 12);
const clearOf = (W, b) => W.x < b[1] - 6 || W.x > b[2] + 6 || (broken(W, b) && Math.abs(W.x - trackX(b[0], b[4])) < TOW.room - 1);
function panHop(S, W) {
  const R = W.ride, L = R.arcs || (R.arcs = []); if (R.off || R.popAt > S.time - 0.7) return; R.popAt = S.time;
  L.push([W.y + 6, ARC.len, ARC.h, S.time]); if (L.length > 4) L.shift(); (R.log = R.log || []).push([r1(W.y + 6), ARC.len, ARC.h]); R.surge = Math.max(R.surge, 8); say(W, S, 'panhop', r1(W.x), r1(W.y));
}
export function rideMore(S, W, dt) {
  const R = W.ride; R.t = S.time; if (R.off) return; R.met = R.met || {};
  BARS.forEach((b, i) => { const y = b[0], nose = W.y + 8; if (R.met[i] || nose < y - 7 || W.y > y + 12) return; const h = Math[b[3] > 5 ? 'min' : 'max'](arcAt(R, y - 7), arcAt(R, y + 7));
    if (h > 3) { R.met[i] = 1; R.over = (R.over || 0) + 1; say(W, S, 'over', i, r1(W.x), y, R.over); } else if (!clearOf(W, b) && nose > y - 2) { R.met[i] = 2; W.v *= 0.5; R.surge = 0; R.bumps = (R.bumps || 0) + 1; say(W, S, 'bump', i, r1(W.x), y); } });
}
export const BELL = 2480 + MORE;

const own = (S, just, good_) => (S.tight ? just : good_);
export const ahead = W => { const R = W.ride, b = barAhead(W.y, R.boat ? 78 : 60); return !b || (R.boat ? W.x < b[1] - 1 || W.x > b[2] + 1 : cleared(R, b[0]) || clearOf(W, b)) ? null : b; };
function place(S, W) {
  const hand = !!S.hand;
  if (W.st === 'snow') {
    if (W.leapt || W.pit) return null; const lip = LAYOUT.lip - S.y, E = edgeAhead(S);
    if (lip > 0 && lip < 60) return ['shore', 'shore', LAYOUT.lip, hand ? 0.65 : own(S, 0.14, 0.36), 0];
    if (E && E.i === GULF) return ['s' + E.i, 'stream', S.y + E.d, hand ? LONG.early : own(S, 0.12, 0.3), LATE, !clears(S, E)];
    return E && !(W.took && W.inS === E.i) ? ['s' + E.i, 'stream', S.y + E.d, hand ? 0.6 : own(S, 0.13, 0.36), LATE] : null;
  }
  if (W.st === 'sea') {
    if (W.fl >= 0) W.ice = [W.fl, S.time]; const F = W.ice && S.time - W.ice[1] < LATE ? W.ice[0] : -1;
    if (F >= 0) return ['f' + F, 'ice', iceEnd(LAYOUT.floes[F], W.x), hand ? 0.5 : own(S, 0.12, 0.34), LATE];
    const C = crestIn(S, W); return C ? ['c' + C.k, 'swell', W.y + C.d, hand ? 0.36 : own(S, 0.1, 0.26), 0.15] : null;
  }
  if (W.st !== 'ride' || W.ride.off) return null; const R = W.ride;
  if (!R.boat) { if (W.y > LAST_HOP) return null; const b = ahead(W); return hand || (b && b[0] - W.y < 26) ? ['ride', 'pan', W.y + 1, 9, 9, !b] : null; }
  if (R.free) return R.fling == null && (hand || LIP - W.y < own(S, 0.1, 0.4) * W.v) ? ['slip', 'slip', LIP, hand ? 1.2 : 9, 0, !(LIP - W.y < 0.62 * W.v)] : null;
  if (W.fly) return null;
  const b = ahead(W), t = crestAhead(W) ?? 9, near = iceIn(W, b);
  return hand ? (b || t < 0.4 ? ['ride', 'wave', W.y + 1, 9, 9, !(b && !(S.air > 0) && clearsIce(W, b))] : null) : b && clearsIce(W, b) && (t < own(S, 0.02, 0.05) || near < own(S, 0.1, 0.16)) ? ['ride', 'wave', W.y + 1, 9, 9] : null;
}
export function taps(S, W) {
  if (W.st === 'ride' && throws(S)) { W.line = lineOf(S); up(S, letGo(S, W), 1, true); if (S.flight) S.flight.unasked = true; W.hop = W.leap = null; }
  let q = W.tap; const P = place(S, W); if (q && q.what === 'wave' && q.t != null && S.air > 0.3) q.t = null;
  if (q && q.t != null && !(S.air > 0) && P && P[0] === q.id) {
    W.line = W.st === 'sea' ? lineOf(S, W.x, W.vx, W.v) : lineOf(S);
    if (P[1] === 'pan') panHop(S, W); else if (P[1] === 'slip') { W.ride.fling = W.y; say(W, S, 'fling'); }
    else if (P[1] === 'wave') { up(S, spring(S, W), 1, true); W.hop = W.leap = null; } else if (W.st === 'sea') skip(S, W, P[1]); else hop(S, W, P[1]);
    tapSettled(S); q = W.tap = null; if (P[1] !== 'wave' && P[1] !== 'pan') return;
  }
  if (q && (!P || P[0] !== q.id)) { if (q.at != null && q.t == null && !W.hop) tapSettled(S); q = W.tap = null; }
  if (!P) return;
  if (!q) q = W.tap = { ...askTap(P[1] === 'wave' || P[1] === 'pan' ? 'seawave' : P[1] === 'slip' ? 'seaslip' : 'sealeap', P[2], { early: P[3], late: P[4], pale: W.st !== 'snow' }), id: P[0], what: P[1] };
  q.y = P[2]; q.quiet = !!P[5]; if (P[0] === 'ride') q.at = null;
}
export function tapCue(S) {
  const W = S.world, q = W.tap; if (!q || q.what === 'swell' || S.ended) return null;
  if (q.what === 'pan') { const b = ahead(W); return b ? { kind: 'bar', y: b[0], k: ss((60 - b[0] + W.y) / 14), now: true } : null; }
  if (q.what === 'wave') { if (S.air > 0) return null; const b = ahead(W), t = b ? crestAhead(W) : null, c = trackX(W.y, W.boat.i), near = iceIn(W, b), over = !!b && !(S.air > 0) && clearsIce(W, b); if (t == null || t > 0.75) return near < 1.7 ? { kind: 'bar', y: b[0] - b[3] + 5, k: ss((1.7 - near) / 0.45), now: over } : null; return { kind: 'wave', x: c + Math.sign(W.vx) * (Math.sign(W.vx) * (W.x - c) > -TOW.crest ? 1 : -1) * TOW.crest, k: ss((0.75 - t) / 0.3), now: over && (t < 0.12 || near < 0.32) }; }
  if (q.what === 'slip') { const t = (LIP - W.y) / Math.max(30, W.v); return { kind: 'slip', k: ss((1.5 - t) / 0.5), now: t < 0.4 }; }
  const t = -tapClock(S, q); return { kind: q.what, i: +q.id.slice(1), k: clamp(1 - (t - 0.2) / 0.75, 0, 1), now: t <= q.early && !q.quiet };
}
