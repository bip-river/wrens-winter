import { PICS, GATES, LAY as G } from './slalomavalanchelay.js';
import { makeLand } from './slalomweight.js';
import { goDown } from './slalomski.js';
import { fallFrom, meet } from './slalomimpact.js';
export { G as LAYOUT, PICS, GATES };
PICS.films = ['wall', 'flow'];
PICS.from = { ...Object.fromEntries(PICS.spr.filter(q => /^(bed|end)/.test(q[0])).map(q => [q[0], q[0][0] === 'b' ? 700 : q[3]])), blocks: 1000 };

const { abs, min, max, sign, exp, hypot } = Math;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, sm = (a, b, t) => { t = clamp((t - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const co = t => (1 - Math.cos(Math.PI * clamp(t, 0, 1))) / 2;
const r1 = v => Math.round(v * 10) / 10;

export const SET = { top: 40, warn: 90, from: 92, hard: 150, by: 130, fall: 72, back: 26, gather: 1.05, slab: 0.72 };
export const WALL = { from: 150, v: [[0, 96.5], [330, 74.4], [980, 74.4], [1040, 71.4], [1640, 71], [1720, 70.2], [2560, 70.2]], far: [[0, 150], [440, 56], [960, 44], [1070, 56], [1590, 50], [1760, 46], [2300, 36]] };
export const UNDER = { at: 0, deep: 22, from: 0.5, tap: 0.14, long: 3.6, sink: [0.1, 0.22, 0.04, 0.14], least: 1.1, own: [5.5, 0.6], still: 1.3 };
export const TOP = { out: 12, turn: 3, hold: 7, low: 0.36, tap: 0.12, air: 0.72, off: 32, clear: 98, wait: 1.6, spare: 0.4 };
export const RUN = { v: 42, slow: 0.6, keep: 0.72, square: 0.62, snout: 1236 };

const along = (T, y) => { let k = 1; while (k < T.length - 1 && T[k][0] < y) k++; const a = T[k - 1], b = T[k]; return lerp(a[1], b[1], clamp((y - a[0]) / (b[0] - a[0]), 0, 1)); };
export const frontAt = S => S.world.front;
export const gapAt = S => (S.world.front == null ? 1e9 : S.y - S.world.front);
export const ranFor = u => (u <= 0 ? 0 : RUN.v * (u - RUN.slow * (1 - exp(-u / RUN.slow))));
export const ranAt = S => (S.world.go == null ? 0 : ranFor(S.time - S.world.go));
export const snoutAt = (S, x = 50) => RUN.snout + 13 * Math.sin(x * 0.055 + 1) + 5 * Math.sin(x * 0.17) + ranAt(S);
export const slidFor = (W, front = W.front) => (W.loose && front != null ? SET.slab * max(0, front - W.loose.y + SET.back) : 0);
export const blockAt = (S, b) => b.y + ranAt(S);

const swell = (t, up, down) => (t <= -up || t >= down ? 0 : t < 0 ? (1 + t / up) ** 1.7 : 0.5 + 0.5 * Math.cos(Math.PI * t / down)), SOFT = [[-2.8, 0.12], [-1.4, 0.24], [0, 0.28], [1.4, 0.24], [2.8, 0.12]];
export const crestAt = ([y, , , , slant, bow], x) => y + slant * (x - 50) + bow * ((x - 50) / 50) ** 2 + 1.6 * Math.sin(x * 0.11 + y);
const share = (none, full, x) => { if (none == null) return 1; const q = min(1, max(0, (x - none) / (full - none))); return q * q * (3 - 2 * q); };
export function high(x, y) {
  let z = 0; for (const R of G.rolls) { const t = y - crestAt(R, x); if (t < -R[2] - 4 || t > R[3] + 4) continue; const h = R[1] * (0.86 + 0.14 * Math.sin(x * 0.05 + R[0])) * share(R[6], R[7], x); for (const [d, w] of SOFT) z += h * w * swell(t + d, R[2], R[3]); }
  return z;
}
export const LAND = makeLand({ high, level: 0, back: 0.65, run: 0.7, fall: 172, pull: 14, thump: 20 });
export const carried = S => LAND.up(S), nearer = S => 0.6 * LAND.up(S), wet = S => LAND.off(S), knees = S => (aboard(S) || S.air > 0 ? null : LAND.knees(S));

export function lay(S, P, L) {
  S.fast = (S.fast || 0) + (P.fast ?? 0);
  S.world = { kind: 'avalanche', ev: [], top: 1, front: null, v: 0, pv: 0, warned: false, loose: null, caught: null, go: null, off: null, rest: null, block: -1, hits: 0, near: 1e9, in: null, on: null, lost: null, taps: null, drive: 0, spare: -9 };
  LAND.fresh(S.world);
  const cut = [0, G.go, G.away, G.rocks[2].y - 26], names = [['behind', 'Behind you'], ['round', 'All around you'], ['on', 'On your heels'], ['rest', 'It comes to rest']];
  names.forEach(([id, name], k) => { L.part(id, name, cut[k]); G.gates.filter(([, y]) => y > cut[k] && y <= (cut[k + 1] ?? 1e9)).forEach(([x, y, w]) => L.gate(x, y - L.y, w)); });
  for (const r of G.rocks) for (const [dx, dy, q] of r.solid) S.obs.push({ x: r.x + dx, y: r.y + dy, r: q, kind: 'rock', edge: 1, own: 1 });
  for (const [x, y, h] of G.trees) if (x > 1 && x < 99 && y > 8) S.obs.push({ x, y, r: r1(0.05 * h), kind: 'tree', edge: 1, bare: 1 });
  S.obs.sort((a, b) => a.y - b.y);
}

export const WAY = { look: 0.14, ahead: 4, ease: 1, wide: 0.25 };
const POINTS = [[0, 50], ...G.gates.map(([x, y], i, A) => { const a = A[i - 1] || [50], b = A[i + 1] || [x], out = 2 * x - a[0] - b[0]; return [y, x + WAY.wide * A[i][2] / 2 * clamp(out / 30, -1, 1)]; })];
export function wayAt(y, Q = POINTS) { let k = Q.findIndex(p => p[0] > y); if (k < 0) return Q.at(-1)[1]; if (k === 0) k = 1; const p = Q[k - 1], q = Q[k], t = (y - p[0]) / (q[0] - p[0]); return lerp(p[1], q[1], lerp(t, co(t), WAY.ease)); }
export const path = S => (S.world.on ? S.world.on.to : wayAt(S.y + WAY.ahead + (S.speed || 50) * WAY.look));

export function words(S, g) {
  if (S.world.front != null && S.y < G.go - 60) return ['Your turn broke the slope, and it’s coming. It comes down at the pace of a steady skier. Clean turns hold it off. A late one lets it gain.', { x: S.x, y: S.y - 20 }];
  if (S.y > G.go - 60 && S.world.go != null && S.y < snoutAt(S)) return ['The slope runs down with you, slower than you ski. Pick your side of each block early.', { x: g.x, y: g.y }];
  return null;
}
export const spot = () => G.gates.filter(([, y]) => y < G.away).at(-1)[1] + 1;
export function afresh(S) {
  const W = S.world; Object.assign(W, { front: S.y > WALL.from ? S.y - along(WALL.far, S.y) : null, v: 60, pv: 0, warned: S.y > SET.top, loose: null, caught: null, go: S.y > G.go ? S.time - (S.y - G.go) / 66 : null, off: null, rest: null, block: -1, near: 1e9, in: null, on: null, lost: null, taps: null, drive: 0, grip: null, leap: null, spare: -9 }); LAND.fresh(W);
}

const say = (W, S, ...e) => W.ev.push([S.time, ...e]);
const stumble = (S, side, ev) => { S.stumble = { at: S.time, side }; S.flow = 0; ev.push({ wobble: true, scrape: true }); };
export function step(S, dt, ev = []) {
  const W = S.world; if (!S.started) return;
  if (S.ended) { W.up = 0; if (W.front != null) come(S, W, dt); return; }
  const free = !(W.in || W.on || W.lost != null || S.air > 0 || S.down > 0); if (free) LAND.weigh(S, W, dt, ev); else { const g = W.grip; LAND.fresh(W); W.grip = aboard(S) ? g : null; }
  if (W.front == null) breaks(S, W, dt);
  if (W.go == null && (S.y > G.go || (aboard(S) && W.front > G.go))) { W.go = S.time; say(W, S, 'go', r1(S.x)); }
  G.rocks.forEach((r, k) => { if (W.front != null && W.front < r.y - 14 && W.front + W.v * dt >= r.y - 14) say(W, S, 'rock', k); });
  if (W.go != null && W.off == null && S.y > snoutAt(S, S.x)) { W.off = S.time; say(W, S, 'off', r1(S.x)); }
  if (W.front != null) come(S, W, dt);
  if (W.leap) { if (S.air > 0) flown(S, W, dt); else W.leap = null; }
  if (W.in || W.on || W.lost != null) return taken(S, W, dt, ev);
  const gap = gapAt(S); if (W.front != null && S.y > 330) W.near = min(W.near, gap);
  if (gap < UNDER.at && !(S.air > 0) && W.v > 12 && S.y < G.fin) return swallow(S, W, ev);
  { const f = S.fall; if (S.down > 0 && f && f.what === 'rock' && W.fell !== f.at) { W.fell = f.at; const r = G.rocks.find(r => abs(r.x - f.x) < 18 && f.y > r.y - 40 && f.y < r.y + 6); if (r) aside(S, f, r); } }
  if (S.down > 0 || S.air > 0) return;
  if (S.collect && W.front != null) { const y = W.front - 1; for (const q of [...S.collect.items, ...S.collect.loose]) if (q.y < y) q.under = true; }
  LAND.run(S, W, dt); for (const e of ev) if (e.thump && !e.said) { e.said = true; say(W, S, 'thump', r1(e.thump)); }
  if (W.go != null && W.off == null) for (let k = 0; k < G.blocks.length; k++) {
    const b = G.blocks[k], y = blockAt(S, b), d = hypot(S.x - b.x, S.y - y); if (d >= b.r + 0.8) continue; const s = sign(S.x - b.x) || 1, x = clamp(b.x + s * (b.r + 0.9), 4, 96);
    if (S.y > y) { S.y = max(S.y, y + Math.sqrt(max(0, (b.r + 0.8) ** 2 - (S.x - b.x) ** 2))); continue; }
    const m = clamp(x - S.x, -80 * dt, 80 * dt); S.x += m; S.tx = clamp(S.tx + m, 4, 96); S.carry = (S.carry || 0) + m; if (S.vx * s < 0) S.vx = 0; S.speed = min(S.speed, W.block === k ? RUN.v * 0.96 : 1e9);
    if (W.block !== k) {
      W.block = k; W.hits++; say(W, S, 'block', k, r1(S.x), r1(S.y)); const h = meet({ x: S.x - m, y: S.y, vx: S.vx, speed: max(S.speed, 60) }, b.x, y, 0, RUN.v);
      if (h.square > RUN.square) { const o = { x: b.x, y, r: b.r, kind: 'rock' }, st = fallFrom(S, h, 0.9, 'rock', b.x, y, ev); Object.assign(st, { how: st.how === 'bounce' || st.how === 'sit' ? 'side' : st.how, slide: 0.25 }); goDown(S, 'rock', { ...o, tan: 1 }, x + s * 2.5, st); ev.push({ fall: o, hit: st.hit }); return; }
      S.speed *= RUN.keep; stumble(S, s, ev);
    }
  }
}
function aside(S, f, r) {
  const s = sign(f.x - r.x) || 1, x = clamp(r.x + s * 17, 6, 94), k = S.grooves && S.grooves.at(-1); f.how = 'side'; f.dist = clamp(r.y + 3 - f.y, 9, 24); f.dx = (x - f.x) / f.dist; const t = 2 * f.dist / max(30, f.v); S.down += t - f.t; f.t = t;
  if (k && k.y0 === f.y) { k.x1 = x; k.y1 = f.y + f.dist; k.how = 'side'; }
}
function breaks(S, W, dt) {
  const bite = S.air > 0 || !(dt > 0) ? 0 : abs(S.vx - W.pv) / dt; W.pv = S.vx;
  if (!W.warned && S.y > SET.top && (bite > SET.warn || S.y > SET.from - 12)) { W.warned = true; say(W, S, 'crack', r1(S.x), r1(S.y)); }
  if ((S.y > SET.from && bite > SET.hard) || S.y > SET.by || (S.down > 0 && S.y > SET.fall)) { W.loose = { at: S.time, x: r1(S.x), y: r1(S.y) }; W.front = S.y - SET.back; W.v = 0; say(W, S, 'loose', r1(S.x), r1(S.y));
    if (!(S.down > 0)) { S.wob = { at: S.time, dur: 0.6, amp: 0.2, side: S.x < 50 ? 1 : -1, style: 'quiver', what: 'snow' }; S.back = { at: S.time + 0.45, side: S.x < 50 ? 1 : -1 }; } }
}
function come(S, W, dt) {
  const gap = S.y - W.front, far = along(WALL.far, S.y), left = G.rest - W.front; let v = along(WALL.v, S.y);
  if (gap > far) v = max(v, (W.sv ?? v) + 1.6 * (gap - far));
  if (left < 60) v = min(v, max(0, 1.15 * left)); W.sv = dt > 0 ? (S.y - (W.ly ?? S.y)) / dt : W.sv; W.ly = S.y;
  const u = W.loose ? S.time - W.loose.at : 9; W.v += (v - W.v) * min(1, dt * (left < 60 ? 9 : lerp(1 / SET.gather, 3.2, sm(1.6, 3.4, u))));
  W.front = min(G.rest, W.front + max(0, W.v) * dt); if (W.rest == null && left < 2.5) { W.rest = S.time; say(W, S, 'rest'); }
}

function swallow(S, W, ev) {
  if (S.down > 0) { S.down = 0; S.fall = null; S.rise = null; S.tx = S.x; S.hold = false; ev.push({ up: true }); }
  const d = max(0, W.front - S.y); W.caught = S.time; W.hits++; W.near = 0; W.on = null; W.in = { at: S.time, d, up: UNDER.from, n: 0 }; W.taps = { at: S.time, n: 0, own: UNDER.own }; W.drive = 1; W.grip = 0.15; S.wob = null; S.slip = 0;
  stumble(S, S.x < 50 ? -1 : 1, ev); say(W, S, 'caught', r1(S.x), r1(S.y));
}
function taken(S, W, dt, ev) {
  const T = W.taps;
  if (W.lost != null) {
    const e = (S.time - W.lost) / UNDER.still; S.speed = W.lostV * max(0, 1 - e) ** 1.6; S.vx *= 1 - min(1, 5 * dt); if (e >= 1) { S.speed = 0; S.vx = 0; S.ended = true; ev.push({ out: true }); } return;
  }
  part(S, dt); if (S.collect) S.collect.items = S.collect.items.filter(q => q.y > W.front - 6);
  if (W.in) {
    const q = W.in, e = S.time - q.at, was = q.d; q.up = clamp(q.up + (T.n - q.n) * UNDER.tap - (e < 1 ? UNDER.sink[0] : UNDER.sink[1] + UNDER.sink[2] * (e - 1) + UNDER.sink[3] * max(0, e - UNDER.long)) * dt, 0, 1); if (T.n > q.n) { S.stumble = { at: S.time, side: T.n % 2 ? 1 : -1 }; say(W, S, 'tap', r1(q.up)); } q.n = T.n;
    q.d += (UNDER.deep - q.d) * min(1, 2.2 * dt); S.y = W.front - q.d; S.speed = max(0, W.v - (q.d - was) / max(dt, 1e-3)); S.vx *= 1 - min(1, 1.5 * dt);
    if (q.up >= 0.995 && e >= UNDER.least) { W.on = { at: S.time, d: q.d, v: -2, hold: 1, n: 0, wait: 0, to: (G.gates.find(([, y]) => y > W.front + 120) || G.gates.at(-1))[0] }; W.in = null; W.taps = { at: S.time, n: 0, own: [0, 1e9] }; W.grip = 0.8; S.tx = S.x; ev.push({ up: true }); say(W, S, 'top', r1(S.x), r1(S.y)); }
    else if (q.up <= 0) { W.lost = S.time; W.lostV = S.speed; W.in = null; W.taps = null; say(W, S, 'lost', r1(S.x), r1(S.y)); }
    return;
  }
  const q = W.on, turn = sm(14, 50, abs(S.vx)); q.v += (lerp(TOP.out, -TOP.turn, turn) - q.v) * min(1, 2.6 * dt); q.hold = min(1, q.hold - dt * (1 + 0.6 * turn) / TOP.hold + (q.hold < TOP.low ? (T.n - q.n) * TOP.tap : 0)); q.n = T.n;
  const v = max(W.v + q.v, 34); q.d -= (v - W.v) * dt; S.y = W.front - q.d; S.speed = v;
  const way = q.d <= 6 ? landing(S, W) : null; if (q.d <= 6 && !way.clear && q.wait < TOP.wait) { q.wait += dt; q.d = 6; S.y = W.front - 6; S.speed = W.v; q.v = 0; }
  else if (q.d <= 6) {
    W.on = null; W.taps = null; W.drive = 0; W.grip = null; W.leap = { at: S.time, from: S.x, to: way.x, v: S.speed }; W.spare = S.time + TOP.air + TOP.spare; S.air = TOP.air; S.flight = { air: TOP.air, zone: null }; S.jumps = (S.jumps || 0) + 1; ev.push({ jump: { x: r1(S.x), y: r1(S.y), half: 9 } }); say(W, S, 'clear', r1(S.x), r1(S.y));
  } else if (q.hold <= 0) { say(W, S, 'again'); swallow(S, W, ev); W.in.d = q.d; }
}
const over = t => sm(0, 0.8, t);
function landing(S, W) {
  let best = null; for (const dx of [0, 3, -3, 6, -6, 9, -9, 12, -12, 15, -15, 18, -18, 22, -22]) {
    const x = clamp(S.x + dx, 12, 88), at = y => lerp(S.x, x, over((y - S.y) / TOP.clear)), end = S.y + TOP.clear; let n = 0;
    for (const o of S.obs) { if (o.y < S.y - 4) continue; const h = o.kind === 'tree' ? o.r / 0.05 : 0, up = h ? 0.9 * h : 2 * o.r, w = (h ? 0.2 * h : o.r) + 2; if (o.y - up > end) continue; for (let y = max(S.y, o.y - up); y <= min(end, o.y + 2); y += 3) if (abs(at(y) - o.x) < w) { n++; break; } }
    if (W.go != null && W.off == null) for (const b of G.blocks) { const y0 = blockAt(S, b), t = (y0 - S.y) / (W.v + TOP.off - RUN.v), y = y0 + RUN.v * t; if (t > -0.1 && y < end + 14 && abs(at(y) - b.x) < b.r + 4) n++; }
    if (!best || n < best.n) best = { x, n, clear: n === 0 }; if (!n) break;
  }
  return best;
}
function flown(S, W, dt) {
  const q = W.leap; S.speed = lerp(q.v, W.v + TOP.off, over(min(1, (S.time - q.at) / 0.24)));
  const x = lerp(q.from, q.to, over((S.time - q.at) * (W.v + TOP.off) / TOP.clear)), m = clamp(x - S.x, -70 * dt, 70 * dt); S.x += m; S.tx = clamp(S.tx + m, 4, 96); S.carry = (S.carry || 0) + m; S.vx *= 1 - min(1, 6 * dt);
}
export const upAt = S => { const W = S.world; return W.in ? W.in.up : W.on && W.on.hold < TOP.low ? W.on.hold / TOP.low : null; };
function part(S, dt) {
  for (const r of G.rocks) { const w = 22 * sm(r.y - 52, r.y - 24, S.y) * (1 - sm(r.y + 4, r.y + 22, S.y)), d = S.x - r.x; if (abs(d) >= w) continue; const x = clamp(r.x + (d < 0 ? -1 : 1) * w, 5, 95), m = clamp(x - S.x, -95 * dt, 95 * dt); S.x += m; S.tx = clamp(S.tx + m, 4, 96); S.carry = (S.carry || 0) + m; }
}
export const aboard = S => !!(S.world.in || S.world.on || S.world.lost != null);
export function judge(S, gate) { const W = S.world; if (!aboard(S)) return S.time < W.spare && abs(S.x - gate.x) > gate.w / 2 ? 'none' : null; if (W.paid !== W.hits) { W.paid = W.hits; return false; } return 'none'; }
export const muffled = S => !!(S.world.in || S.world.lost != null);
export const ending = S => ({ title: 'Buried!', text: 'The avalanche waits for nobody. When it swallows you, tap fast to come up on top of it.' });
export const WAIT = 5200;
