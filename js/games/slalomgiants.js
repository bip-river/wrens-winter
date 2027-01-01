import { wayBy } from './slalomway.js';
import { goDown } from './slalomski.js';
import { hitThing } from './slalomimpact.js';
import { askTap, tapSettled } from './slalomtap.js';
import { PICS, GATES, LAY as G } from './slalomgiantslay.js';
export { G as LAYOUT, PICS, GATES };

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const r1 = v => Math.round(v * 10) / 10;

export const BOWL = 15, SLING = [0.36, 95], BODY = 1.5, TOE = 2.2, STEEP = 0.62;
export const BACK = { on: 15, slide: 1.5, air: 1.55, up: 14, pace: 1.25 };
export const HOP = { reach: 15, before: 0.42, on: 12, arc: 8.5, tap: { early: 0.85, late: 0.4 } };
export const BALANCE = { tip: 70, sway: [26, 2.3], thumb: 9.5, most: 11, calm: 3.6, hold: [16, 7] };
const BESIDE = 12;
export const bankAt = (y, d) => backAt(y, d) * (1 - ss((Math.abs(d) - 6) / (BESIDE - 6)));
export const LOAD = { warn: 1.05, ahead: 1.3, first: 1.6, near: 4, high: 0.72, spare: 3, up: 0.95 };
const PAIR = [G.loads.length - 2, G.loads.length - 1];
const FIRST = G.loads.findIndex(q => q[1] > G.ride.y1);
export const heapAt = (r, dx, dy) => { const q = Math.hypot(dx, dy) / (r * 1.12); return q < 1 ? LOAD.high * r * (1 - q ** 1.7) : 0; };

export const SOLID = [...G.hook.map(t => ['hook', ...t]), ...G.last.map(t => ['hook', ...t]), ['hollow', G.hol.x, G.hol.y, G.hol.r], ...G.twins.map(t => ['twin', ...t])]
  .concat(G.big.slice(G.hook.length + G.last.length + 1 + G.twins.length).map(([x, y, , , r]) => ['edge', x, y, r, x < 50 ? 1 : -1]))
  .map(([k, x, y, r, side = 0], i) => ({ x, y, r, side, i, k }));
export const solid = [...SOLID, ...SOLID.filter(t => t.k !== 'hollow').map(t => ({ ...t, y: t.y + 2 * TOE }))];
export const YOUNG = { f0: 1.3, f1: 1.1, f2: 0.9, f3: 1.2, f4: 0.7 };
export const FALLEN = [[12, 300, 14, 0.55], [91, 352, 16.5, -0.42], [8, 690, 13.5, -0.26], [92, 800, 16, 0.31], [10, 1660, 18, 0.37], [92, 1840, 15, -0.37], [10, 2110, 16, 0.31], [94.5, 2188.6, 9.5, -0.55]];
export const along = (P, y) => { let i = 1; while (i < P.length - 1 && P[i][1] < y) i++; const a = P[i - 1], b = P[i], q = clamp((y - a[1]) / (b[1] - a[1] || 1), 0, 1); return a[0] + (b[0] - a[0]) * q * q * (3 - 2 * q); };
export function driftAt(x, y) {
  const l = G.log, up = l.r * 2 + 1.2; if (y < l.y - l.run || y > l.y + 1) return 0;
  const k = ss((y - (l.y - l.run)) / (l.run - 3)), w = l.half, q = clamp((y - (l.y - l.run)) / (l.run - l.r - 6), 0, 1), wide = lerp(w + 7, w, q);
  return up * k * ss((Math.abs(x - l.door) - wide) / lerp(20, 7, q));
}
export const axisAt = y => { const R = G.ride, i = clamp((y - R.y0) / R.step, 0, R.ax.length - 1), a = Math.floor(i); return lerp(R.ax[a], R.ax[Math.min(a + 1, R.ax.length - 1)], i - a); };
export const thick = y => { const R = G.ride, t = clamp((y - R.y0) / (R.y1 - R.y0), 0, 1); return lerp(R.r0, R.r1, t ** 0.9); };
export const midAt = y => { const R = G.ride, t = clamp((y - R.y0) / (R.y1 - R.y0), 0, 1); return thick(y) - 4.6 * (1 - t) ** 3 + 5 * t ** 1.6; };
export const backAt = (y, d = 0) => { const R = G.ride, r = thick(y) + 1.4; if (y < R.y0 - 34) return 0; return (midAt(Math.max(y, R.y0)) + Math.sqrt(Math.max(0, r * r - d * d * 0.8))) * ss((y - R.y0 + 34) / 34); };
export const halfAt = y => { const R = G.ride; return lerp(BACK.on, Math.max(8, 0.84 * thick(y)), ss((y - R.y0) / 60)); };
const besideAt = y => { const R = G.ride; return lerp(thick(y) + 2.4 + 6.5 * ss((y - R.y0 - 4) / 36), R.plate + 2, ss((y - R.y1 + 90) / 80)); };

export const FLAGS = {
  in: [[66, 16, 84], [64, 12.5, 184], [40, 15, 250], [64, 13, 294]],
  far: [[[43.5, 14, 440], [19.5, 13, 492]], [[54, 14, 612], [85, 12.5, 664], [71, 14, 712]]],
  hollow: [[38, 14, 814], [63, 12.5, 860], [40, 12.5, 904]],
  meet: [[60, 20, 1088]],
  snow: [[66, 14, 1782], [44, 13, 1876], [72, 14, 1928]],
  last: [[[50, 13, 2068], [86, 12, 2128]], [[29, 14, 2268]]],
  home: [[26, 13, 2364], [47, 13.5, 2406], [27, 15, 2448]],
};
const KEEP = [[360, 413], [524, 577], [744, 790], [930, 1660], [1990, 2042], [2174, 2226]];
const flagsOf = F => [...F.in, ...F.far.flat(), ...F.hollow, ...F.meet, ...F.snow, ...F.last.flat(), ...F.home];
const round = room => G.loads.flatMap(([x, y, r, side]) => [[r1(x + side * (r + BODY + room)), 0, y - 1], [r1(x + side * (r + BODY + room - 0.6)), 0, y + 6]]);
export const WAY = { safe: wayBy(G.safe, [...flagsOf(FLAGS), ...round(3)], KEEP), close: wayBy(G.way, [...flagsOf(FLAGS), ...round(2.4)], KEEP, 0.5) };
export function lay(S, P, L) {
  S.fast = (S.fast || 0) + (P.fast ?? 2);
  S.world = { kind: 'giants', lip: G.ride.y1, lane: [G.ride.y0, G.ride.y1], ev: [], at: {}, hug: {}, was: false, door: null, over: 0, up: 0, hol: null, tap: askTap('log', G.ride.y0 - 34, HOP.tap), set: 0, hop: 0, on: 0, off: 0, leap: 0, land: 0, load: [], top: 1 };
  const pair = ([x, w, y]) => L.gate(x, y - L.y, w);
  const by = ([x, y, r, side], w = 18) => { const pole = r1(x + side * (r - 1.6)); return Object.assign(L.gate(pole + side * w / 2, r1(y + r * 0.42) - L.y, w), { kind: 'single', pole, pass: side, bark: 1 }); };
  L.part('in', 'Into the big trees'); FLAGS.in.forEach(pair);
  L.part('bowls', 'The bowls'); G.hook.forEach((t, i) => { by(t); FLAGS.far[i].forEach(pair); });
  L.part('hollow', 'The hollow giant'); FLAGS.hollow.forEach(pair);
  L.part('door', 'The way through'); FLAGS.meet.forEach(pair);
  L.part('ride', 'The giant’s back');
  L.part('snow', 'The trees let go'); FLAGS.snow.forEach(pair);
  L.part('home', 'Home'); G.last.forEach((t, i) => { by(t); FLAGS.last[i].forEach(pair); }); FLAGS.home.forEach(pair);
  for (const [x, y, name, k] of G.trees) if (x > 0 && x < 100 && y > 8) S.obs.push({ x, y, r: r1(YOUNG[name] * k), kind: 'tree', edge: 1 });
  for (const [x, y, half, tan] of FALLEN) S.obs.push({ x, y, half, tan, r: half, kind: 'log', edge: 1 });
  S.obs.sort((a, b) => a.y - b.y);
  for (const [x, y, half] of G.roll) S.ramps.push({ x, y, half, air: 0.5, roll: true });
  for (const [x, y] of G.hump) S.ramps.push({ x, y, half: 9, air: 0.42, roll: true });
  S.ramps.push({ x: 50, y: G.log.y + 1, half: 60, air: 0.8, roll: true, lip: true, log: true });
}

export const path = S => {
  const P = S.tight ? WAY.close : WAY.safe, W = S.world; if (!(W && W.on && S.level && W.bx != null)) {
    const y = S.y + 8 + (S.speed || 40) * 0.1;
    if (W && W.off && y < G.ride.y1 + 14) return axisAt(y) + W.side * (besideAt(y) + 4);
    if (W && W.door === 'over' && y < G.log.y + 8) return S.x;
    return along(P, y);
  }
  const B = BALANCE, y = S.y, v = S.speed, to = along(P, y + 0.1 * v), go = (along(P, y + 0.2 * v) - along(P, y)) / 0.2;
  return W.bx + clamp((B.hold[0] * (to - W.bx) + B.hold[1] * (go - W.bv) + B.calm * W.bv - leanAt(S, W.bx)) / B.thumb, -B.most, B.most);
};
const leanAt = (S, x) => { const B = BALANCE, t = S.time - S.world.on; return B.tip * (x - axisAt(S.y)) / halfAt(S.y) + B.sway[0] * Math.sin(2 * Math.PI * t / B.sway[1]) * ss(t / 0.6); };
export const flown = (S, y) => y > G.ride.y0 - 40 && y < G.ride.y1 + 90;
export const glides = () => true;
export const gaps = (S, y0, y1) => (y1 > G.ride.y0 - 40 && y0 < G.ride.y1 + 90) || G.loads.some(([, y, r]) => y1 > y - r - 14 && y0 < y + r + 10);
export const keepsThumb = S => !!S.world.lean;
export function words(S, g) {
  const y = S.y, R = G.ride, W = S.world, next = q => q > y && q < g.y + 1;
  if (next(G.hol.y)) return ['A hollow giant. Ski straight through the middle of it, or go round it on the right, the longer way.', { x: G.hol.x, y: G.hol.y }];
  if (y < G.log.y && g.y > G.log.y) return ['A fallen giant, with a door cut through it. Go through the middle. Miss the door and you climb over the top, slower.', { x: G.log.door, y: G.log.y }];
  if (y < R.y1 && g.y > R.y1 && !W.off) return [W.on ? S.level ? 'You’re up on the giant’s back, and it rocks. Lean the other way as she starts to tip, a little at a time, and leap off its roots.' : 'You’re up on the giant’s back. Keep to the middle, go round the stumps, and leap off its roots.' : 'A giant lying down the hill. Tap as you come to it and you jump up on to its back, the fast way. Without a tap you ski on beside it.', { x: axisAt(Math.max(y, R.y0)), y: Math.max(y + 10, R.y0) }];
  const q = G.loads.find(([, b], i) => next(b) && !(W.load[i] && W.load[i].done));
  if (q) return ['The trees are letting go of their snow, and it lies where it lands. Ski round each heap: hit one square and you go over it.', { x: q[0], y: q[1] }];
  if (g.bark) { const t = SOLID.find(o => o.k === 'hook' && o.y > y && Math.abs(o.y - g.y) < 20); return [`A giant, in a bowl of snow. Ride round it on the ${g.pass < 0 ? 'left' : 'right'}, close to its bark, and the bowl slings you out faster. Don’t touch it.`, t ? { x: t.x, y: t.y } : { x: g.x, y: g.y }]; }
  return null;
}
export const WAIT = 4200;
export const spot = S => S.gates.filter(g => g.y < G.ride.y0).at(-1).y + 1;
export function afresh(S) { const W = S.world; if (W.tap.at != null) W.tap.at = -99; for (const k of ['set', 'hop', 'on', 'off', 'leap', 'land', 'over']) if (W[k]) W[k] = -99; W.at = {}; W.near = W.fell = null; if (W.let) W.let = -99; for (const q of W.load) if (q) { q.at = q.hit = -99; q.down = q.done = 1; } }
export const buried = S => G.loads.flatMap(([x, y], i) => (S.world.load[i] && S.world.load[i].on ? [{ k: 'load', x, y }] : []));

function barkFall(S, t, ev, nx, ny) {
  const o = { x: t.x + nx * (t.r - 2), y: t.y + ny * (t.r - 2), r: 2, kind: 'tree', edge: 1, big: true };
  const st = hitThing(S, o, ev, 3);
  if (st && !st.fall) return false;
  goDown(S, 'tree', o, null, st);
  const f = S.fall, side = t.side && nx * t.side > -0.4 ? t.side : Math.sign(nx) || 1, to = clamp(t.x + side * (t.r + 7), 5, 95), clear = t.r + BODY, n = Math.hypot(S.x - t.x, S.y - t.y) || 1;
  if (n < clear) { S.x = f.x = clamp(t.x + (S.x - t.x) / n * clear, 3, 97); S.y = f.y = t.y + (S.y - t.y) / n * clear; }
  const inside = d => { const px = f.x - t.x, py = f.y - t.y, ax = to - f.x, q = clamp(-(px * ax + py * d) / (ax * ax + d * d || 1), 0, 1); return Math.hypot(px + ax * q, py + d * q) < t.r + 0.5; };
  let far = Math.max(f.dist, 9); if (S.finish) far = Math.min(far, S.finish - 2 - S.y); while (far > 3 && inside(far)) far -= 0.5;
  f.dist = far; f.dx = (to - f.x) / Math.max(far, 1); f.t = Math.max(f.t, 0.55); S.down = f.t + (f.up || 1.1); S.rise = to; if (S.grooves && S.grooves.length && st && st.slide) Object.assign(S.grooves.at(-1), { x0: f.x, y0: f.y, x1: to, y1: f.y + far });
  ev.push({ fall: o, ...(st ? { hit: st.hit } : {}) });
  return true;
}
const say = (W, S, ...e) => W.ev.push([S.time, ...e]);
const rub = (S, side, ev, k = 1) => { S.speed *= 1 - 0.3 * k; S.sling = 0; S.stumble = { at: S.time, side }; S.flow = 0; ev.push({ wobble: true, scrape: true }); };
const sling = (S, dt, k) => { S.sling = Math.max(S.sling || 0, SLING[0] * k); S.speed += SLING[1] * k * dt; };
export function step(S, dt, ev = []) {
  const W = S.world; if (!S.started || S.ended) return;
  const down = S.down > 0, flying = S.air > 0, l = G.log, R = G.ride;
  if (down && !W.was) { say(W, S, 'l', r1(S.x), r1(S.y)); S.sling = 0; if (W.on) { W.on = 0; W.up = 0; } }
  W.was = down;
  for (const q of (S.collect && S.collect.loose) || []) if (!q.clear) { q.clear = 1; for (const t of SOLID) { const dx = q.x - t.x, dy = q.y - t.y, n = Math.hypot(dx, dy) || 1, r = t.r + 3; if (n < r) { q.x = clamp(t.x + dx / n * r, 4, 96); q.y = t.y + dy / n * r; } } }
  if (!down && !flying) {
    if (!W.on) trunks(S, W, dt, ev);
    if (S.down > 0) return;
    if (S.y > l.y - l.run && S.y < l.y + 3 && !W.over) {
      const off = Math.abs(S.x - l.door), w = l.half, h = driftAt(S.x, S.y); W.up = h;
      if (W.door == null && S.y >= l.y - l.r - 3) {
        W.door = off <= w + 2.2 ? 'door' : 'over'; const lip = S.ramps.find(r => r.log);
        if (W.door === 'door') { if (lip) lip.used = true; if (off > w - BODY) { rub(S, Math.sign(l.door - S.x) || 1, ev); W.clip = true; say(W, S, 's', r1(S.x), r1(S.y)); } else sling(S, 0.12, 0.7); say(W, S, 'door', W.clip ? 1 : 0); }
        else say(W, S, 'over');
      }
      if (W.door === 'door') { W.up = 0; S.x = clamp(S.x, l.door - w + BODY, l.door + w - BODY); }
      else if (h > 2 && S.speed > 36) S.speed = Math.max(36, S.speed - 70 * dt);
    } else if (!W.over && !W.on) W.up = 0;
    ride(S, W, dt, ev);
  }
  if (W.door === 'over' && !W.over && (flying || S.y > l.y + 1)) { W.over = S.time; W.h0 = Math.max(W.up, l.r * 2); }
  if (W.over && !W.on && !W.off && !W.leap) { if (flying && S.flight) { const p = clamp(1 - S.air / (S.flight.air || 0.8), 0, 1); W.up = W.h0 * (1 - p * p) + 7 * Math.sin(Math.PI * p); } else W.up = 0; }
  if (W.hop && flying && S.flight) {
    const p = clamp(1 - S.air / S.flight.air, 0, 1), d = S.x - axisAt(S.y), up = W.miss ? 0 : backAt(Math.max(S.y, R.y0 + HOP.on), clamp(d, -8, 8));
    W.up = lerp(W.h0, up, p) + HOP.arc * 4 * p * (1 - p);
    if (!W.miss) { const to = axisAt(S.y) + clamp(S.tx - axisAt(S.y), -4, 4); S.vx += clamp((to - S.x) * 7 - S.vx, -260 * dt, 260 * dt); }
  }
  if (W.leap || (W.off > 0 && !W.sat)) {
    if (S.air > 0 && S.flight) {
      const p = clamp(1 - S.air / S.flight.air, 0, 1); W.up = W.h0 * (1 - p * p) + (W.leap ? BACK.up : 3) * Math.sin(Math.PI * p);
      if (W.leap) { const want = clamp((S.tx - S.x) * 3, -30, 30); S.vx += clamp(want - S.vx, -90 * dt, 90 * dt); }
    } else if (W.up || W.off > 0) { W.up = 0; W.lean = 0; if (W.off > 0) W.sat = 1; if (W.leap && !W.land) { W.land = S.time; say(W, S, 'thump', r1(S.x), r1(S.y)); } }
  }
  if (!W.land && S.y > R.y1 + 150) { W.land = S.time; say(W, S, 'thump', r1(S.x), r1(S.y)); }
  snow(S, W, dt, ev, down);
  W.top = W.on ? lerp(1.04, BACK.pace, ss((S.y - R.y0) / (R.y1 - R.y0))) : 1;
}

function trunks(S, W, dt, ev) {
  for (const t of SOLID) {
    const dx = S.x - t.x, dy = S.y - t.y, hol = t.k === 'hollow', H = G.hol;
    if (Math.abs(dy) > 96) continue;
    if (hol) {
      const w = H.half, inn = Math.abs(dy) < t.r + 3;
      if (inn && W.hol == null && dy < 0 && Math.abs(dx) < w + 3) {
        W.hol = 'in'; if (Math.abs(dx) > w - BODY) { rub(S, -Math.sign(dx) || 1, ev); say(W, S, 's', r1(S.x), r1(S.y)); } else W.clean = 1; say(W, S, 'hollow', W.clean || 0); }
      if (W.hol === 'in') { if (dy > t.r) { W.hol = 'through'; } else { S.x = clamp(S.x, t.x - w + BODY, t.x + w - BODY); if (W.clean) sling(S, dt, 1); } continue; }
      if (W.hol == null && dy > t.r) W.hol = 'round';
      if (dy < -t.r + 2 && dy > -60 && Math.abs(dx) < t.r + 3) { const in_ = Math.abs(dx) < w + 6, m = (in_ ? -1.7 * dx : Math.sign(dx) * 16) * ss((dy + 60) / 30) * dt; S.x += m; S.tx = clamp(S.tx + m, 4, 96); S.carry = (S.carry || 0) + m; }
    } else if (dy < -t.r + 2 && Math.abs(dx) < t.r + 3) {
      const side = t.side || Math.sign(dx) || 1, q = 1 - clamp((Math.abs(dx) - t.r * 0.4) / (t.r * 0.6 + 3), 0, 1), m = side * (10 + 20 * q) * ss((dy + 96) / 40) * dt;
      S.x = clamp(S.x + m, 4, 96); S.tx = clamp(S.tx + m, 4, 96); S.carry = (S.carry || 0) + m;
    }
    if (Math.abs(dy) > t.r + BOWL) continue;
    const Rr = t.r + BODY, toe = TOE * (1 + 1.4 * clamp(1 - Math.abs(dx) / 9, 0, 1)), low = dy > 6 && !hol ? 6 + (dy - 6) * (Rr - 6) / (Rr + toe - 6) : dy, d = Math.hypot(dx, dy) - Rr;
    if (Math.hypot(dx, low) < Rr) {
      const n = Math.hypot(dx, dy) || 1, nx = dx / n, ny = dy / n, v = Math.hypot(S.vx, S.speed) || 1, vn = -(S.vx * nx + S.speed * ny) / v;
      const fresh = !(W.at[t.i] > S.time - 0.6);
      if (fresh && vn > STEEP && !(W.fell && W.fell[0] === t.i && S.time - W.fell[1] < 5)) {
        W.fell = [t.i, S.time]; W.at[t.i] = S.time; say(W, S, 'x', t.i, r1(S.x), r1(S.y)); if (barkFall(S, t, ev, nx, ny)) { W.was = true; S.sling = 0; say(W, S, 'down'); return; } }
      const side = Math.sign(dx) || t.side || 1, out = Math.sqrt(Math.max(0, Rr * Rr - low * low)); { const q = Math.max(90, Math.abs(S.vx)) * dt; S.x = clamp(S.x + clamp(t.x + side * out - S.x, -q, q), 3, 97); } if (S.vx * side < 0) S.vx = side * 4;
      if (fresh) { W.at[t.i] = S.time; say(W, S, 's', r1(S.x), r1(S.y)); rub(S, side, ev, 0.6 + clamp(vn / STEEP, 0, 1)); }
      else if (S.speed > 40) S.speed = Math.max(40, S.speed - 60 * dt);
    } else if (t.k === 'hook' && d < BOWL && dx * t.side > -4 && dy > -t.r * 0.7 && W.at[t.i] == null) {
      const c = ss((1 - d / BOWL) * 1.35); W.hug[t.i] = Math.max(W.hug[t.i] || 0, c); sling(S, dt, c); W.near = [t.i, S.time, c];
      const h = W.hug[t.i]; if (h > 0.25 && !W['w' + t.i]) { W['w' + t.i] = 1; say(W, S, 'w', t.i, r1(h)); } if (h > 0.85 && W['w' + t.i] === 1) { W['w' + t.i] = 2; say(W, S, 'W', t.i); }
    }
  }
}

function ride(S, W, dt, ev) {
  const R = G.ride; if (S.y < R.y0 - 34 || S.y > R.y1 + 4 || W.leap) return;
  const d = S.x - axisAt(S.y), a = Math.abs(d), h = halfAt(S.y), side = Math.sign(d) || 1;
  if (!W.on && !W.off) {
    const tapped = W.tap.t != null; if (!tapped) W.set = 0; else if (!W.set) { W.set = S.time; say(W, S, 'tap'); }
    if (S.y < R.y0 && W.hop) { W.hop = 0; W.up = 0; }
    if (S.y < R.y0) {
      const v = Math.max(30, S.speed);
      if (tapped && !W.sprung && S.y >= R.y0 - Math.max(12, HOP.before * v)) {
        W.hop = W.sprung = S.time; W.lean = 1; W.miss = a >= HOP.reach; W.h0 = W.up || 0; S.air = Math.max(0.42, (R.y0 + HOP.on - S.y) / v); S.flight = { air: S.air, zone: null };
        ev.push({ jump: { x: r1(S.x), y: r1(S.y), half: 9 } }); say(W, S, 'hop'); tapSettled(S); return;
      }
      if (!W.hop && !(tapped && !W.sprung) && a < BESIDE + 1) {
        if (!W.side) W.side = Math.sign(d + 0.3 * S.vx) || -1;
        const q = ss((S.y - (R.y0 - 44)) / 42), m = W.side * Math.max(0, BESIDE * q - d * W.side); S.x = clamp(S.x + m, 4, 96); if ((S.tx - S.x) * W.side < 0) S.tx = S.x;
        if (S.vx * W.side < 0) S.vx *= 1 - q;
        W.up = bankAt(S.y, S.x - axisAt(S.y));
        if (q > 0.3 && !W.shed) { W.shed = 1; say(W, S, 'shed', W.side); }
      } else W.up = 0;
      return;
    }
    W.lean = 0; if (!W.sprung) tapSettled(S);
    const made = W.hop && !W.miss && a < BACK.on; W.hop = 0;
    if (made) { W.on = S.time; say(W, S, 'on'); } else { W.off = -9; W.offY = R.y0; W.side = side; W.up = 0; }
  }
  if (W.on) {
    W.up = backAt(S.y, d);
    if (S.level) {
      const B = BALANCE; if (W.bx == null) { W.bx = S.x; W.bv = clamp(S.vx, -12, 12); }
      const e = (W.bx - axisAt(S.y)) / h, force = leanAt(S, W.bx) + B.thumb * clamp(S.tx - W.bx, -B.most, B.most);
      W.bv += (force - B.calm * W.bv) * dt; W.bx += W.bv * dt; S.x = W.bx; S.vx = W.bv; W.tip = clamp(e + W.bv / 40, -1, 1);
    } else { const m = BACK.slide * d * (a / h) * dt; S.x += m; }
    G.stub.forEach(([y, sd], i) => {
      const x = axisAt(y) + sd * h * 0.62; if (W['b' + i] || S.y < y - 2 || S.y > y + 3) return;
      W['b' + i] = 1; if (Math.abs(S.x - x) < 1.9 + BODY) { rub(S, -sd, ev, 1.2); S.vx = -sd * 16; if (S.level) { W.bv = -sd * 9; W.bx = S.x; } say(W, S, 'stub', i); } else say(W, S, Math.abs(S.x - x) < 6.5 ? 'close' : 'by', i);
    });
    if (S.y >= R.y1) {
      W.leap = S.time; W.lean = 1; W.h0 = W.up; W.on = 0; S.air = BACK.air; S.flight = { air: S.air, zone: null, jump: true }; S.jumps = (S.jumps || 0) + 1; ev.push({ jump: { x: r1(S.x), y: r1(S.y), half: 9, big: true } }); say(W, S, 'leap'); return;
    }
    if (a > h) {
      W.off = S.time; W.offY = S.y; W.side = side; W.h0 = W.up; W.on = 0; S.vx = side * 46; S.speed *= 0.8; S.air = 0.5; S.flight = { air: 0.5, zone: null }; say(W, S, 'off', side);
    }
  } else if (W.off) {
    const x = axisAt(S.y) + W.side * besideAt(S.y); if ((S.x - x) * W.side < 0) { S.x = clamp(S.x + W.side * Math.min(Math.abs(x - S.x), 120 * dt), 3, 97); S.tx = W.side > 0 ? Math.max(S.tx, S.x) : Math.min(S.tx, S.x); if (S.vx * W.side < 0) S.vx = 0; }
  }
}

function snow(S, W, dt, ev, down) {
  const v = Math.max(45, S.speed); if (!W.let && S.y > G.ride.y1 + 6) W.let = S.time;
  for (const q of (S.collect && S.collect.loose) || []) G.loads.forEach(([x, y, r], i) => { const dx = q.x - x, dy = q.y - y, n = Math.hypot(dx, dy) || 1, to = r + 3; if (W.load[i] && n < to) { q.x = clamp(x + dx / n * to, 4, 96); q.y = y + dy / n * to; } });
  G.loads.forEach(([x, y, r], i) => {
    const q = W.load[i];
    if (!q) { if (S.y > y - v * (LOAD.warn + (i ? LOAD.ahead : LOAD.first)) && (y < G.ride.y0 || (i === FIRST ? W.let : W.land))) { W.load[i] = { at: S.time, hit: S.time + LOAD.warn }; say(W, S, 'drop', i); } return; }
    if (!q.down && S.time >= q.hit) { q.down = 1; say(W, S, 'plump', i); }
    if (q.down) heap(S, W, i, q, dt, ev, down);
  });
  if (!W.gap && !down) { const [a, b] = PAIR; if (S.y > G.loads[a][1] && W.load[a] && W.load[b]) { W.gap = 1; if (!W.load[a].on && !W.load[b].on && S.x > G.loads[a][0] && S.x < G.loads[b][0]) { S.sling = Math.max(S.sling || 0, 0.42); S.speed += 16; say(W, S, 'gap', r1(S.x)); } } }
  if (W.tossed && down) { const [x, y, r] = G.loads[W.tossed - 1]; W.up = 0.75 * heapAt(r, S.x - x, S.y - y); } else if (W.tossed) { W.tossed = 0; W.up = 0; }
}
function heap(S, W, i, q, dt, ev, down) {
  const [x, y, r] = G.loads[i], R = r + BODY, dx = S.x - x, dy = S.y - y, d = Math.hypot(dx, dy);
  if (q.done || down || S.air > 0 || Math.abs(dy) > r + 12) return;
  if (d >= R) {
    q.by = Math.min(q.by ?? 99, d - R); if (dy < R) return;
    q.done = 1; if (!q.on && q.by < LOAD.near) { S.sling = Math.max(S.sling || 0, 0.26); S.speed += 12; say(W, S, 'near', i, Math.sign(dx) || 1); } return;
  }
  if (!q.on && !S.guess) {
    q.on = S.time; W.buried = S.time; S.sling = 0;
    const o = { x, y, r, kind: 'heap', big: true, ...(S.time - (W.thrown ?? -99) < LOAD.spare ? { trip: true } : {}) }, st = hitThing(S, o, ev, 3); say(W, S, 'hit', i, r1(S.x), r1(S.y), st ? 1 : 0);
    if (st) { over(S, W, i, o, st, ev); return; }
  }
  const side = Math.sign(dx) || 1, w = Math.sqrt(Math.max(0, R * R - dy * dy)), m = Math.min(w - Math.abs(dx), Math.max(60, S.speed) * dt); if (m > 0) { S.x = clamp(S.x + side * m, 3, 97); if (S.vx * side < 0) S.vx = 0; if ((S.tx - S.x) * side < 0) S.tx = S.x; }
}
function over(S, W, i, o, st, ev) {
  if (st.how !== 'tumble') st.how = st.hit.how = 'face'; goDown(S, 'heap', o, null, st); W.thrown = S.time; W.was = true; W.load[i].over = 1; W.tossed = i + 1; const f = S.fall, g = S.gates[S.next];
  f.dist = Math.max(8, Math.min(o.y + o.r + 5 - S.y, (g ? g.y : S.finish) - 6 - S.y)); f.dx = clamp((S.x - o.x) * 0.5 / f.dist, -0.3, 0.3); f.t = 0.85; f.up = Math.min(f.up, LOAD.up); S.down = f.up + f.t;
  if (S.grooves && S.grooves.length && st.slide) Object.assign(S.grooves.at(-1), { x0: f.x, y0: f.y + 7, x1: f.x + f.dx * f.dist, y1: f.y + f.dist });
  ev.push({ fall: o, hit: st.hit }); say(W, S, 'l', r1(S.x), r1(S.y));
}
