import { askTap, tapClock, tapSettled } from './slalomtap.js';
import { LAY as LAYOUT } from './slalomsealay.js';
import { TUNE } from './slalomhill.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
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
export const BARS = [1816, 2060, 2180];
export const CRESTS = [1112, 1230, 1281, 1428, 1477];
export const MORE_CROWDS = [[82, 313, 6], [16, 668, 6]];
export const FRIENDS = [
  ...[0, 1, 2, 3, 4].map(n => ({ id: 'p' + n, kind: 'puffin', n })),
  ...[[80, 1150], [16, 1236], [30, 1392], [86, 1410], [76, 1520]].map(([x, y], n) => ({ id: 'l' + n, kind: 'lion', n, x, y, reach: 21 })),
  { id: 'd', kind: 'pod', y: 1900, reach: 17 }, { id: 'c', kind: 'calf', y: 2196, reach: 19 },
];
export function friendAt(f, y) {
  if (f.kind === 'pod') return [80 + 3 * Math.sin(y * 0.02), f.y + (y - f.y) * 0.45]; if (f.kind === 'calf') return [11, f.y + (y - f.y) * 0.5];
  return [f.x, f.y];
}
export function friendStep(S, W) {
  if (S.down > 0 || W.st === 'sunk' || W.st === 'jetty') return;
  for (const f of FRIENDS) if (W.fr[f.id] == null) {
    if (f.kind === 'puffin') { if (W.up[f.n] == null) continue; } else { if (Math.abs(S.y - f.y) > 14 || (f.kind !== 'lion' && W.st !== 'ride')) continue; const [x, y] = friendAt(f, S.y); if (Math.abs(S.x - x) > f.reach || Math.abs(S.y - y) > 14) continue; }
    W.fr[f.id] = S.time; say(W, S, 'friend', f.id);
  }
}
export const layMore = W => Object.assign(W, { op: {}, clear: {}, fords: 0, hops: 0, chain: 0, best: 0, hot: 0, call: 0, inS: -1, hop: null, crest: 0, fr: {} });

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
  if (what === 'shore') { if (lip > -1) { up(S, lip / v + (q === 2 ? 1.2 : 1.05), q, true); W.hop.shore = true; W.hop.line = toSea(S); S.speed += q === 2 ? 9 : 5; good(S, W, q, 'shore'); call(W, q); } }
  else if (E && E.i === GULF) {
    const far = reach(S, E); if (!clears(S, E)) { up(S, far / v, q, true); say(W, S, 'short'); return; }
    S.speed += q === 2 ? 20 : 14; W.run = Math.min(1, W.run + (q === 2 ? 0.45 : 0.3)); W.wind = LONG.wind; up(S, (q === 2 ? E.over + 12 : far) / S.speed, q, true); good(S, W, q, 'gulf'); call(W, q);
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

export const crestY = (k, x, S) => { const b = CRESTS[k], t = S.time - (S.world.leapt || 0) - 0.9; return b - 5 * (t - (b - 1080) / 80) + 3 * Math.sin(x * 0.055 + k * 1.7) + 1.3 * Math.sin(x * 0.16 + k * 2.3); };
const iceEnd = (F, x) => F[1] + F[3] * Math.sqrt(Math.max(0.05, 0.92 - ((x - F[0]) / F[2]) ** 2));
const crestIn = (S, W) => { for (let k = W.crest; k < CRESTS.length; k++) { const d = crestY(k, W.x + W.vx * 0.05, S) - W.y; if (d > -9) return { k, d }; } return null; };
function skip(S, W, what) {
  if (what === 'ice') { const d = iceEnd(LAYOUT.floes[W.ice[0]], W.x) - W.y, q = d < 14 ? 2 : 1; W.v = Math.min(q === 2 ? 102 : 88, W.v + (q === 2 ? 14 : 8)); up(S, q === 2 ? 0.86 : 0.78, q, true); W.hop.ice = true; W.fl = -1; W.ice = null; aimed(S, W.hop.line, W.x, W.y, W.v); call(W, q); good(S, W, q, 'ice'); return; }
  const C = crestIn(S, W); if (what !== 'swell' || !C || C.d > 32) return;
  const q = Math.abs(C.d - 5) < 7 ? 2 : 1; W.v = Math.min(q === 2 ? 102 : 88, W.v + (q === 2 ? 13 : 7)); W.crest = Math.max(W.crest, C.k + 1); up(S, q === 2 ? 0.68 : 0.6, q, true); aimed(S, W.hop.line, W.x, W.y, W.v); call(W, q); good(S, W, q, 'swell');
}
export const CALLS = 6;
export const call = (W, q) => { W.call += q === 2 ? 1.5 : 1; };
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
export const RISE = { from: LAST[1] - LAST[3], at: LAYOUT.rise - 34, near: 40, v: 86 };
export const rising = S => { const W = S.world; return W.due == null ? 0 : W.ride ? 1 : W.dueBy; };
export function rise(S, W) {
  if (W.due == null) { if (W.y <= RISE.from) return; W.due = S.time; W.dueBy = 0; W.dueY = W.y; say(W, S, 'rising', r1(W.x), r1(W.y)); }
  const down = W.hop ? W.y + W.v * Math.max(0, S.air) : 0; W.dueTo = down > RISE.at - RISE.near ? down : RISE.at;
  W.dueBy += (1 - W.dueBy) * clamp((W.y - W.dueY) / Math.max(0.5, W.dueTo - W.dueY), 0, 1); W.dueY = W.y;
}
export function borne(W, dt) { if (W.due != null) { W.v += (Math.max(W.v, RISE.v) - W.v) * Math.min(1, dt * 5); W.dig = 0; } }
const apart = (S, W, F, i) => { const L = W.apart || (W.apart = {}); if (!L[i]) L[i] = [S.time, Math.sign(F[0] - W.x) || 1]; };

export const ARC = { len: 124, h: 23, lead: 30, least: 14 };
const DOWN = [2286, 2342];
export const arcAt = (R, y) => { if (y >= DOWN[1]) return 0; let h = 0; for (const [y0, len, H, t0] of R.arcs || []) if (y > y0 && y < y0 + len) h = Math.max(h, H * Math.sin(Math.PI * (y - y0) / len) ** 0.9 * (t0 == null ? 1 : ss((R.t - t0) / 0.24))); return h * (1 - ss((y - DOWN[0]) / (DOWN[1] - DOWN[0]))); };
export const downAt = (y0, len) => Math.min(y0 + len, DOWN[1] - 6);
export const share = (y0, len, H) => { let h = 0; for (let y = y0; y < y0 + len; y += 4) h = Math.max(h, arcAt({ arcs: [[y0, len, H]] }, y)); return h / H; };
const inWay = (W, from, to) => {
  const near = y => y > W.y + from && y < W.y + to, L = BARS.filter(near); LAYOUT.floes.forEach((F, i) => { if (!(W.apart && W.apart[i]) && near(F[1]) && Math.abs(W.x - F[0]) < F[2] + 8) L.push(F[1]); });
  return L.length ? Math.min(...L) : null;
};
const cleared = (R, y) => (R.arcs || []).some(([y0, len]) => y > y0 + 12 && y < y0 + len - 12);
function whaleLeap(S, W) {
  const R = W.ride, L = R.arcs || (R.arcs = []), last = L[L.length - 1], bar = inWay(W, 26, 150), y0 = W.y + (bar && !cleared(R, bar) ? clamp(bar - W.y - 17, ARC.least, ARC.lead) : ARC.lead);
  if (R.off) return false;
  const leap = (at, len, h) => { L.push([at, len, h, S.time]); if (L.length > 4) L.shift(); (R.log = R.log || []).push([r1(at), len, h]); };
  if (!R.whale) { if (!(R.popAt > S.time - 0.7)) { R.popAt = S.time; leap(W.y + 6, 60, 8); R.surge = Math.max(R.surge, 8); say(W, S, 'panhop', r1(W.x), r1(W.y)); } return true; }
  if (W.y > 2286) { if (!R.fling) { R.fling = { at: S.time, y: W.y }; say(W, S, 'fling'); } return true; }
  if (S.time - R.at < 0.7 || (last && y0 < last[0] + last[1] - 12)) { R.wantLeap = S.time; return true; }
  leap(y0, ARC.len, ARC.h); R.leaps = (R.leaps || 0) + 1; R.surge = Math.max(R.surge, 15); say(W, S, 'breachup', r1(W.x), r1(y0), +share(y0, ARC.len, ARC.h).toFixed(2)); return true;
}
export function rideMore(S, W, dt) {
  const R = W.ride; R.t = S.time; if (R.off) return;
  if (R.wantLeap && S.time - R.wantLeap < 0.45) { const L = R.arcs, last = L && L[L.length - 1]; if (S.time - R.at >= 0.7 && (!last || W.y + ARC.lead >= last[0] + last[1] - 12)) { R.wantLeap = 0; whaleLeap(S, W); } }
  R.met = R.met || {};
  const nose = W.y + (R.whale ? 27 : 8), meet = (id, y, near) => { if (R.met[id] || nose < y - 7 || W.y > y + 12) return; const h = Math.max(arcAt(R, y - 6), arcAt(R, y + 6)); if (h > (R.whale ? 7 : 3)) { R.met[id] = 1; R.over = (R.over || 0) + 1; say(W, S, 'over', id, r1(W.x), y, R.over); } else if (near && nose > y - 2) { R.met[id] = 2; W.v *= 0.5; R.surge = 0; R.bumps = (R.bumps || 0) + 1; say(W, S, 'bump', id, r1(W.x), y); } };
  for (let i = 0; i < BARS.length; i++) meet('b' + i, BARS[i], true);
  LAYOUT.floes.forEach((F, i) => {
    if (F[1] + F[3] < R.y0 || (W.apart && W.apart[i])) return; const off = Math.abs(W.x - F[0]), near = off < F[2] + 5;
    if (F[1] >= R.y0 + 80) { meet('f' + i, F[1], near); if (R.met['f' + i] === 2) return apart(S, W, F, i); }
    if (R.met['f' + i] !== 1 && off < F[2] + 25 && (F[1] < R.y0 + 80 ? near || W.y > F[1] - F[3] - 45 : !near && nose > F[1] - F[3] - 45) && W.y < F[1] + F[3] + 10) apart(S, W, F, i);
  });
}
export const FLING = { lo: 0.95, hi: 1.75 };
export const flung = (R, dock) => (R.fling ? lerp(FLING.lo, FLING.hi, ss(1 - (dock - R.fling.y) / 92)) : 0);
export const BELL = 2480;

const DOCKS = 2378;
const own = (S, just, good_) => (S.tight ? just : good_);
export const ahead = W => { const y = inWay(W, 34, 128); return y && !cleared(W.ride, y) ? y : null; };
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
  if (W.st !== 'ride' || W.ride.off) return null;
  const R = W.ride, asks = W.y > 2300 ? W.y > DOCKS - 40 : ahead(W) != null;
  return hand || (W.y > 2300 ? W.y > DOCKS - 12 && !R.fling : ahead(W) != null && ahead(W) - W.y < 80) ? ['ride', 'whale', W.y + 1, 9, 9, !asks] : null;
}
export function taps(S, W) {
  let q = W.tap; const P = place(S, W);
  if (q && q.t != null && !(S.air > 0) && P && P[0] === q.id) {
    W.line = W.st === 'sea' ? lineOf(S, W.x, W.vx, W.v) : lineOf(S);
    if (P[1] === 'whale') whaleLeap(S, W); else if (W.st === 'sea') skip(S, W, P[1]); else hop(S, W, P[1]);
    tapSettled(S); q = W.tap = null; if (P[1] !== 'whale') return;
  }
  if (q && (!P || P[0] !== q.id)) { if (q.at != null && q.t == null && !W.hop) tapSettled(S); q = W.tap = null; }
  if (!P) return;
  if (!q) q = W.tap = { ...askTap(P[1] === 'whale' ? 'seawhale' : 'sealeap', P[2], { early: P[3], late: P[4] }), id: P[0], what: P[1] };
  q.y = P[2]; q.quiet = !!P[5]; if (P[1] === 'whale') q.at = null;
}
export function tapCue(S) {
  const W = S.world, q = W.tap; if (!q || q.what === 'swell' || S.ended) return null;
  if (q.what === 'whale') { const y = W.y < 2300 && ahead(W); return y ? { kind: 'bar', y, k: ss((128 - y + W.y) / 14), now: true } : null; }
  const t = -tapClock(S, q); return { kind: q.what, i: +q.id.slice(1), k: clamp(1 - (t - 0.2) / 0.75, 0, 1), now: t <= q.early && !q.quiet };
}
