import { PICS, GATES, LAY as G } from './slalomridgelay.js';
export { G as LAYOUT, PICS, GATES };

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const r1 = v => Math.round(v * 10) / 10;

export const RIDGE = {
  pull: [16, 24], soft: 11, run: 16, ice: 2, light: [0.18, 0.6], from: 16,
  air: [1.9, 2.7], lift: 17, lean: 34, wind: 11, true: 3.4, tip: 2.6, wide: 4.8, ring: [0.55, 1.25, 2.05], fast: 0.14, shelf: 11, slow: 50, safe: 2.2, crack: 2.4, deep: 2.5, lip: G.lip[2],
};
const read = (A, y) => { const q = clamp((y - G.Y0) / G.DS, 0, A.length - 1), a = Math.floor(q); return lerp(A[a], A[Math.min(a + 1, A.length - 1)], q - a); };
export const crest = y => read(G.cx, y), toMorning = y => read(G.wl, y), toNight = y => read(G.wr, y), roof = y => read(G.roof, y);
export const [LIPX, LIP] = G.lip, [LANDX, LAND] = G.land, [ON, OFF] = G.bal;
const FLATS = Object.values(G.gates).flat();
export const iceAt = (x, y) => (y > G.ice[0] && y < G.ice[1]) || (y > G.ice[2] && y < G.ice[3]) ? x - crest(y) > 1 : false;
export const kick = y => (y > LIP - 44 && y <= LIP ? 5 * ((y - LIP + 44) / 44) ** 2 : 0);
export const pullAt = (x, y, v = 80) => { const d = x - crest(y), k = roof(y) * clamp(Math.abs(d) / RIDGE.soft, 0, 1) * Math.min(1.15, v / 80); return Math.sign(d) * k * (iceAt(x, y) ? RIDGE.pull[1] : RIDGE.pull[0]); };

export const STONES = [[74.2, 11, 1.3], [22.7, 24, 0.6], [24.4, 80, 1], [18, 198, 2.1], [17.9, 207, 1.5], [9.1, 320, 2.6], [82.4, 385, 2.9], [11, 419, 1], [11.1, 490, 0.8], [12.8, 519, 3.3], [87.5, 564, 3.2], [13.2, 688, 1.9], [86.8, 706, 2.2], [13.9, 735, 1.5], [12.1, 797, 0.8], [10.3, 863, 2.2], [7.4, 888, 2.5], [12, 1012, 1.2], [12.4, 1042, 0.8], [10.5, 1166, 2.2], [18.5, 1235, 2.2], [24.6, 1254, 1.4], [22.4, 1290, 3], [60.5, 1309, 0.7], [27.1, 1367, 3.2], [23.3, 1480, 2.5], [33, 1497, 0.7], [28.2, 1695, 1.6], [25, 1715, 0.8], [41.9, 1769, 1.4], [25.7, 1808, 2.6], [29.2, 2386, 2], [88.6, 2436, 2.7], [3.2, 2487, 2.3], [7.7, 2526, 0.8], [6.4, 2702, 1.4], [10.2, 2836, 1.4], [6.2, 2865, 1.9], [3.1, 2875, 2.8], [88.6, 2920, 1.3], [10, 2980, 2.4], [10, 2988, 1.4], [13.9, 2994, 1.6], [16.6, 3004, 1.6], [13.8, 3059, 1], [82.1, 3072, 1.3], [83.6, 3156, 1.3], [14.3, 3178, 0.6], [14.1, 3233, 1.9], [14.3, 3237, 1.8]];
export const CAIRNS = [2836, 2920, 3004, 3072], KNEE = 1.6, tall = ([, y, r]) => r >= KNEE || CAIRNS.includes(y);

export function lay(S, P, L) {
  S.fast = (S.fast || 0) + (P.fast ?? 0);
  S.world = { kind: 'ridge', lip: LIP, lane: [LIP, LAND], ev: [], snow: 'firm', grip: 1, top: 1, side: 0, over: -9, up: 0, upV: 0, leap: 0, land: 0, h0: 0, low: 0, out: 0, off: 0, shelf: 0, safe: 0, spills: 0, edge: 0, cracked: 0, hold: 0, ring: 0, rings: 0, big: 0, eye: 0, eyeV: 0 };
  const pair = ([x, w, y]) => L.gate(x, y - L.y, w), g = G.gates;
  L.part('wake', 'Sunrise'); g.wake.forEach(pair);
  L.part('sides', 'Two sides'); g.sides.forEach(pair);
  L.part('crest', 'The wolverine’s crest'); g.crest.forEach(pair);
  L.part('leap', 'The leap', LIP - 90); g.low.forEach(q => { pair(q).low = true; });
  L.part('one', 'One ski wide', ON);
  L.part('dome', 'The dome', OFF); g.dome.forEach(pair);
  L.part('fin', 'Home'); g.home.forEach(pair);
  for (const q of STONES) S.obs.push({ x: q[0], y: q[1], r: q[2], kind: 'rock', edge: 1, ...(tall(q) ? {} : { trip: true }) }); S.obs.sort((a, b) => a.y - b.y);
}

export const BACK = [0, 0.05, 5, 0.3];
export function path(S) {
  const W = S.world, w = G.way, P = W.low && S.y < ON + 30 ? w.low : S.tight ? w.tight : w.safe, i = clamp(S.y / w.step, 0, P.x.length - 2), k = Math.floor(i), q = i - k;
  const e = lerp(P.x[k], P.x[k + 1], q) - S.x, vx = (P.x[k + 1] - P.x[k]) / w.step * (S.speed || 40);
  const t = lerp(P.t[k], P.t[k + 1], q) + e * BACK[0] + Math.sign(e) * Math.max(0, Math.abs(e) - BACK[2]) * BACK[3] + (vx - (S.vx || 0)) * BACK[1], up = ss((S.y - ON + (W.low ? 0 : 16)) / 16) * ss((OFF - 6 - S.y) / 22);
  return up ? lerp(t, steady(S), up) : t;
}
export const STEADY = [0.24, 1, 0.12];
export const steady = S => { const v = S.speed || 40, y = S.y + STEADY[0] * v; return crest(y) + (crest(S.y) - S.x) * STEADY[1] + ((crest(y) - crest(S.y)) / STEADY[0] - (S.vx || 0)) * STEADY[2]; };
export const flown = (S, y) => y > LIP && y < LAND + 6;
export const gaps = (S, y0, y1) => y1 > LIP - 60 && y0 < OFF;
export const keepsThumb = () => true;
export const riding = S => !!S.world.leap && S.y < LAND + 4;
export const WAIT = 3000;
export const spot = S => S.gates.filter(g => g.y < LIP - 120).at(-1).y + 1;
export const from = (S, k) => { const q = S.gates[k - 1]; return q && q.y > LIP - 120 && q.y <= G.gates.dome[0][2] ? S.gates.findIndex(g => g.y > LIP - 140) + 1 : k; };
export function afresh(S) { const W = S.world; W.leap = W.land = S.y > LIP ? -60 : 0; W.over = W.rim = W.deep = W.cracked = -9; W.low = W.off = W.shelf = W.safe = W.spills = W.hold = W.ring = W.rings = W.big = 0; W.top = 1; }
export const RINGS = RIDGE.ring.length, ringsOf = S => S.world.ev.reduce((a, e) => (e[1] === 'ring' ? Math.max(a, e[2]) : a), 0);
export const unlit = S => { const off = S.world.ev.filter(e => e[1] === 'off').at(-1), y = off ? off[4] : ON; return Array.from({ length: RINGS - ringsOf(S) }, () => ({ k: 'ring', x: crest(y), y })); };
export function words(S, g) {
  const y = S.y;
  if (y < LIP && g.y > LIP) return ['The crest narrows and kicks up. Go off the very top of it and you fly over the river of cloud.', { x: LIPX, y: LIP }];
  if (y < OFF && g.y > OFF) return ['One ski wide. Hold the very top: the rings round your shadow grow, and so does your speed.', { x: crest(Math.max(y + 12, ON)), y: Math.max(y + 12, ON) }];
  if (g.y > G.gates.crest[0][2] - 4 && g.y < LIP) return ['The crest runs through the middle of each gate. The ice half is faster, the snow half holds you.', { x: g.x, y: g.y }];
  if (g.y > G.ice[0] && g.y < LIP) return g.x > crest(g.y) ? ['The night side: fast ice that slides you down, away from the crest. Aim higher than you want to go.', { x: g.x, y: g.y }] : ['The morning side: snow that holds you, and a gentler pull. Turn before the crest or after it, not on it.', { x: g.x, y: g.y }];
  return null;
}

const say = (W, S, ...e) => W.ev.push([S.time, ...e]);
const push = (S, kick, sling) => { S.speed += kick; S.sling = Math.max(S.sling || 0, sling); };
const shove = (S, m) => { S.x = clamp(S.x + m, 3, 97); S.tx = clamp(S.tx + m, 3, 97); S.carry = (S.carry || 0) + m; };
const rub = (S, side, ev, k) => { S.speed *= 1 - k; S.sling = 0; S.stumble = { at: S.time, side }; S.flow = 0; ev.push({ wobble: true, scrape: true }); };
export const arcAt = (p, h0) => h0 * (1 - p) + RIDGE.lift * 4 * p * (1 - p);
export const cloudAt = y => -13 * ss((y - LIP - 4) / 26) * ss((LAND + 6 - y) / 42);

export function step(S, dt, ev = [], down) {
  const W = S.world; if (!S.started || S.ended) return;
  const flying = S.air > 0, fell = S.down > 0, y = S.y, c = crest(y);
  W.snow = 'firm'; W.grip = 1; W.big = +(W.leap > 0 && y < OFF);
  if (fell) { W.up = flying ? W.up : 0; W.side = 0; W.hold = 0; W.shelf = 0; W.off = 0; W.safe = S.time + RIDGE.safe * Math.max(1, W.spills); }
  else if (W.leap && !W.land) leaping(S, W, dt, ev, flying);
  else if (W.low && flying) { W.up = S.flight ? arcAt(1 - S.air / S.flight.air, W.h0) * 0.4 : 0; shove(S, W.slide * dt); }
  else if (!flying) {
    if (!W.leap && !W.low && y >= LIP) { if (Math.abs(S.x - LIPX) <= RIDGE.lip && !(W.rim > S.time - 0.7)) { leap(S, W, ev); return; } drop(S, W, ev); return; }
    if (W.low && y < ON) under(S, W, dt);
    else if (y >= ON && y < OFF) balance(S, W, dt, ev, down);
    else flanks(S, W, dt, ev, c);
  }
  if (y > OFF) { W.top = Math.max(1, W.top - 0.03 * dt); W.ring = Math.max(0, W.ring - dt * 0.4); }
  { const w = 9; W.eyeV += (w * w * ((W.leap && !W.land ? W.up : 0) - W.eye) - 2 * w * W.eyeV) * dt; W.eye += W.eyeV * dt; }
}

export const edges = y => { const c = crest(y); return [c - toMorning(y) - RIDGE.deep, c + toNight(y)]; };

function flanks(S, W, dt, ev, c) {
  const d = S.x - c, side = Math.sign(d) || 1, k = roof(S.y), wl = toMorning(S.y), wr = toNight(S.y), ice = iceAt(S.x, S.y);
  W.snow = ice ? 'ice' : 'firm';
  S.x += pullAt(S.x, S.y, S.speed) * dt;
  if (ice && S.speed < 1.13 * 84) S.speed += RIDGE.run * k * dt;
  if (ice) W.grip = RIDGE.ice;
  if (W.side && side !== W.side && k > 0.45 && Math.abs(S.vx) > RIDGE.from && S.y < G.ice[1]) { W.over = S.time; W.pop = r1(1 + 0.035 * Math.abs(S.vx)); say(W, S, 'over', side, r1(S.x), r1(S.y)); }
  W.side = side;
  const t = (S.time - W.over) / RIDGE.light[0];
  if (t < 1) { W.grip = RIDGE.light[1]; W.up = W.pop * 4 * t * (1 - t); } else W.up = kick(S.y);
  const [a0, b0] = edges(S.y), [a1, b1] = edges(S.y + 2), along = q => q / 2 * S.speed;
  if (d > wr - 0.5) S.vx = Math.min(S.vx, along(b1 - b0));
  if (d > wr) { S.x = c + wr; if (!(W.rim > S.time - 0.6)) { S.vx = Math.min(S.vx, along(b1 - b0) - 6); W.rim = S.time; rub(S, -1, ev, 0.22); say(W, S, 'rim', r1(S.x), r1(S.y)); } }
  else if (d < -wl) { if (d < -wl - RIDGE.deep) { S.x = c - wl - RIDGE.deep; S.vx = Math.max(S.vx, along(a1 - a0)); } S.vx += Math.max(0, along(a1 - a0) - S.vx) * Math.min(1, 24 * dt); S.x += (c - wl - S.x) * Math.min(1, 9 * dt); if (S.speed > 48) S.speed -= 95 * dt; if (!(W.deep > S.time - 0.6)) say(W, S, 'deep', r1(S.x), r1(S.y)); W.deep = S.time; }
}

function leap(S, W, ev) {
  const v = Math.max(50, S.speed);
  W.leap = S.time; W.h0 = kick(LIP); W.over = -9; S.air = clamp((LAND - S.y) / v, ...RIDGE.air); if (S.speed * S.air < LAND - S.y) S.speed = (LAND - S.y) / S.air;
  S.flight = { air: S.air, zone: null, jump: true }; S.jumps = (S.jumps || 0) + 1; S.vx *= 0.4;
  ev.push({ jump: { x: r1(S.x), y: r1(S.y), half: RIDGE.lip, big: true } }); say(W, S, 'leap', r1(S.x));
}
function drop(S, W, ev) {
  W.low = S.time; W.h0 = kick(LIP); S.air = 0.5; S.flight = { air: 0.5, zone: null }; W.slide = clamp((26 - S.x) / 0.5, -64, 44); S.vx = 0; S.speed = Math.min(S.speed, 70);
 
  ev.push({ jump: { x: r1(S.x), y: r1(S.y), half: RIDGE.lip } }); say(W, S, 'low', r1(S.x), r1(S.y));
}
function leaping(S, W, dt, ev, flying) {
  if (flying && S.flight) {
    const p = clamp(1 - S.air / S.flight.air, 0, 1); W.up = arcAt(p, W.h0);
    S.vx += clamp(clamp((S.tx - S.x) * 3, -RIDGE.lean, RIDGE.lean) - S.vx, -95 * dt, 95 * dt); S.x -= RIDGE.wind * Math.sin(Math.PI * p) * dt; return;
  }
  const d = S.x - crest(S.y); W.up = 0; W.land = S.time; W.side = 0;
  W.true = Math.abs(d) < RIDGE.true; if (W.true) push(S, 6, 0.12); else S.speed *= 1 - 0.2 * clamp((Math.abs(d) - RIDGE.true) / 8, 0.3, 1);
  say(W, S, 'land', W.true ? 1 : 0, r1(S.x), r1(S.y));
}
function under(S, W, dt) {
  W.up = 0; const hi = crest(S.y) - lerp(9, 0, ss((S.y - LAND + 30) / 40)), lo = lerp(10, crest(S.y) - 4, ss((S.y - LAND + 40) / 70));
  if (S.x > hi) { S.x = hi; if (S.vx > 0) S.vx = 0; } else if (S.x < lo) shove(S, (lo - S.x) * Math.min(1, 8 * dt));
  const slow = S.y > LAND - 40 ? RIDGE.slow : 74; if (S.speed > slow) S.speed = Math.max(slow, S.speed - 80 * dt);
}

function balance(S, W, dt, ev, down) {
  const c = crest(S.y), d = S.x - c, a = Math.abs(d); W.up = 0;
  if (W.shelf) {
    const q = (S.time - W.shelf) / 1.15, x = c - RIDGE.shelf * (1 - ss((q - 0.5) / 0.5)); shove(S, (x - S.x) * Math.min(1, 10 * dt)); S.vx = 0; if (S.speed > RIDGE.slow) S.speed -= 150 * dt;
    if (q >= 1) { W.shelf = 0; S.hold = S.time + 0.3; W.safe = S.time + 0.6 * RIDGE.safe; }
    return;
  }
  W.edge = 0; if (S.time < W.safe) { const w = RIDGE.wide - 0.5; if (a > w) { S.x = c + Math.sign(d) * w; if (S.vx * d > 0) S.vx = 0; } return; }
  S.x += Math.sign(d) * RIDGE.tip * Math.max(0, a - 0.5) * dt;
  W.edge = clamp((d - RIDGE.crack) / (RIDGE.wide - RIDGE.crack), 0, 1); if (W.edge > 0.1 && !(W.cracked > S.time - 0.5)) { W.cracked = S.time; say(W, S, 'crack', r1(S.x), r1(S.y)); }
  if (a > RIDGE.wide) {
    W.hold = 0; W.rings = 0; W.off = S.time; say(W, S, 'off', Math.sign(d), r1(S.x), r1(S.y));
    if (d < 0) { W.shelf = S.time; rub(S, -1, ev, 0.25); return; }
    if (down) { W.spills++; down(S, 'ridge', null, c, null); ev.push({ fall: { kind: 'ridge', x: S.x, y: S.y }, ridge: true }); } return;
  }
  W.hold = a < RIDGE.true ? W.hold + dt : Math.max(0, W.hold - 2 * dt);
  const n = RIDGE.ring.filter(t => W.hold >= t).length; if (n > W.rings) { W.rings = n; say(W, S, 'ring', n); }
  W.ring += (clamp(W.hold / RIDGE.ring[2], 0, 1) - W.ring) * Math.min(1, 5 * dt); W.top = Math.max(W.top, 1 + RIDGE.fast * W.ring);
  if (S.speed < 84 * W.top) S.speed += 22 * W.ring * dt;
}
