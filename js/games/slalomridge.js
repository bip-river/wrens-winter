import { PICS, GATES, LAY as G } from './slalomridgelay.js';
import { makeLand, sheet } from './slalomweight.js';
export { G as LAYOUT, PICS, GATES };

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const r1 = v => Math.round(v * 10) / 10;

export const RIDGE = {
  pull: [11, 14], soft: 11, run: 12, ice: 2.4, slide: 0.1, light: [0.18, 0.8], from: 16,
  air: [1.9, 2.7], lift: 17, lean: 34, wind: 11, true: 3.4, tip: 2.6, wide: 4.8, ring: [0.55, 1.25, 2.05], fast: 0.14, shelf: 11, slow: 50, safe: 2.2, crack: 2.4, deep: 2.5, lip: G.lip[2],
};
const read = (A, y) => { const q = clamp((y - G.Y0) / G.DS, 0, A.length - 1), a = Math.floor(q); return lerp(A[a], A[Math.min(a + 1, A.length - 1)], q - a); };
export const crest = y => read(G.cx, y), toMorning = y => read(G.wl, y), toNight = y => read(G.wr, y), roof = y => read(G.roof, y);
export const [LIPX, LIP] = G.lip, [LANDX, LAND] = G.land, [ON, OFF] = G.bal;
const spread = y => { let v = 0; for (const [at, h] of G.hills) { const t = y - at + 5, q = t < 0 ? 40 : 13; if (Math.abs(t) < 2.4 * q) v = Math.max(v, Math.exp(-((t / q) ** 2)) * ss((h - 5) / 8)); } return 8.5 * v; };
export const iceAt = (x, y) => (y > G.ice[0] && y < G.ice[1]) || (y > G.ice[2] && y < G.ice[3]) ? x - crest(y) > 1 + spread(y) : false;
export const kick = y => (y > LIP - 44 && y <= LIP ? 5 * ((y - LIP + 44) / 44) ** 2 : 0);
export const pullAt = (x, y, v = 80) => { const d = x - crest(y), k = roof(y) * clamp(Math.abs(d) / RIDGE.soft, 0, 1) * Math.min(1.15, v / 80); return Math.sign(d) * k * (iceAt(x, y) ? RIDGE.pull[1] : RIDGE.pull[0]); };

export const STONES = [[33.0, 30, 1.4], [19.6, 41, 1.8], [27.0, 111, 1.6], [24.9, 161, 2.9], [24.2, 162, 3.3], [23.9, 175, 1.1], [13.5, 240, 1.1], [5.9, 312, 1.3], [3.4, 370, 1.6], [20.4, 613, 1.0], [5.0, 797, 0.9], [18.6, 987, 1.2], [5.5, 1167, 1.3], [22.8, 1290, 3.3], [23.3, 1480, 2.9], [39.4, 1507, 1.3], [40.6, 1511, 1.0], [20.3, 1585, 1.8], [20.5, 1590, 1.8], [36.3, 1629, 1.0], [40.5, 1786, 2.0], [7.6, 2529, 0.7], [7.8, 2582, 2.3], [7.4, 2683, 0.7], [6.0, 2836, 1.4], [1.6, 2854, 2.5], [89.1, 2920, 1.3], [13.7, 2964, 1.9], [14.9, 2980, 2.7], [19.9, 3004, 1.6], [79.2, 3072, 1.3], [11.0, 3075, 0.8], [17.7, 3369, 3.2], [16.7, 3370, 1.1]];
export const CAIRNS = [2836, 2920, 3004, 3072], KNEE = 1.6, tall = ([, y, r]) => r >= KNEE || CAIRNS.includes(y);

export const HILLS = G.hills, OUT = 30;
const swept = (d, a, b) => (d < 0 ? a : b) * (d / OUT) ** 2, held = q => q * q * (1.5 - 0.5 * q);
const rises = (x, y) => { const d = clamp(x - crest(y), -46, 46), low = 1 - 0.5 * ss(Math.abs(d) / 40); let z = 0; for (const [at, h, up, down, a, b] of HILLS) { const t = y - at - swept(d, a, b); if (t > -up && t < down) z += h * held(t < 0 ? 1 + t / up : 1 - t / down); } return z * low; };
const D = 4, N = 32, X0 = -12, Y0 = G.Y0 - 8, ROWS = Math.ceil((G.fin + 200 - Y0) / D);
let lies = null;
export const highAt = (x, y) => (lies || (lies = sheet({ P: Float32Array.from({ length: N * ROWS }, (_, i) => rises(X0 + D * (i % N), Y0 + D * Math.floor(i / N))), n: N, x0: X0, y0: Y0, d: D })))(x, y);
export const HILL = { level: 0, fall: 250, hop: 6, pull: 8, run: 0.9, back: 0.5, push: 100, most: [-0.1, 0.34], light: 0.7, heavy: 1.15, thump: 24 };
export const RUSH = { gain: 0.75, most: 0.14, fades: 0.8, push: 190 };
export const LANDS = makeLand({ high: highAt, ...HILL }), felt = S => ({ world: S.world.hill, speed: S.speed });
export const offSnow = S => LANDS.off(felt(S)), knees = S => {
  const want = S.air > 0 || S.down > 0 ? null : LANDS.knees(felt(S)), was = KNEES.get(S), dt = was ? S.time - was.t : -1, k = dt < 0 || dt > 0.2 ? 1 : 1 - Math.exp(-dt / 0.045), to = n => (was && k < 1 ? was[n] + ((want ? want[n] : 0) - was[n]) * k : want ? want[n] : 0), q = { t: S.time, absorb: to('absorb'), ext: to('ext') };
  KNEES.set(S, q); return S.air > 0 || S.down > 0 || (q.absorb < 0.03 && q.ext < 0.03) ? null : { absorb: q.absorb, ext: q.ext };
}, KNEES = new WeakMap();

export function lay(S, P, L) {
  S.fast = (S.fast || 0) + (P.fast ?? 0);
  S.world = { kind: 'ridge', lip: LIP, lane: [LIP, LAND], ev: [], snow: 'firm', grip: 1, top: 1, quick: 1, rush: 0, land: 0, hill: LANDS.fresh({}), side: 0, over: -9, up: 0, upV: 0, leap: 0, h0: 0, low: 0, out: 0, off: 0, shelf: 0, safe: 0, spills: 0, edge: 0, cracked: 0, hold: 0, ring: 0, rings: 0, big: 0, eye: 0, eyeV: 0 };
  const TALL = 34, pair = ([x, w, y, across]) => (across ? Object.assign(L.gate(x, y - L.y, 0), { kind: 'closed', h: TALL, in: { x: r1(x - 12 * across), y: r1(y - 0.6 * TALL) }, out: { x: r1(x + 8 * across), y: r1(y + 0.5 * TALL) } }) : L.gate(x, y - L.y, w)), g = G.gates;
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
export function afresh(S) { const W = S.world; LANDS.fresh(W.hill); W.leap = W.land = S.y > LIP ? -60 : 0; W.over = W.rim = W.deep = W.cracked = -9; W.low = W.off = W.shelf = W.safe = W.spills = W.hold = W.ring = W.rings = W.big = 0; W.top = W.quick = 1; W.rush = 0; }
export const RINGS = RIDGE.ring.length, ringsOf = S => S.world.ev.reduce((a, e) => (e[1] === 'ring' ? Math.max(a, e[2]) : a), 0);
export const unlit = S => { const off = S.world.ev.filter(e => e[1] === 'off').at(-1), y = off ? off[4] : ON; return Array.from({ length: RINGS - ringsOf(S) }, () => ({ k: 'ring', x: crest(y), y })); };
export function words(S, g) {
  const y = S.y;
  if (y < LIP && g.y > LIP) return ['The crest narrows and kicks up. Go off the very top of it and you fly over the river of cloud.', { x: LIPX, y: LIP }];
  if (y < OFF && g.y > OFF) return ['One ski wide. Hold the very top: the rings round your shadow grow, and so does your speed.', { x: crest(Math.max(y + 12, ON)), y: Math.max(y + 12, ON) }];
  if (g.y > G.gates.crest[0][2] - 4 && g.y < LIP) return ['The crest runs through the middle of each gate. The ice half is faster, the snow half holds you.', { x: g.x, y: g.y }];
  if (g.y > G.ice[0] && g.y < LIP) return g.x > crest(g.y) ? ['The night side: fast ice, and it draws you down, away from the crest. Aim a little higher than you want to go.', { x: g.x, y: g.y }] : ['The morning side: snow that holds you, and a gentler pull. Turn before the crest or after it, not on it.', { x: g.x, y: g.y }];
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
  const hilly = !fell && !flying && !(W.leap && !W.land) && !(W.low && y < ON) && (y < LIP - 60 || y > OFF); if (!hilly) LANDS.fresh(W.hill); else { const n = ev.length; LANDS.weigh(S, W.hill, dt, ev); if (ev.length > n) say(W, S, 'foot', r1(S.x), r1(S.y), r1(ev.at(-1).thump)); }
  if (fell) { W.up = flying ? W.up : 0; W.side = 0; W.hold = 0; W.shelf = 0; W.off = 0; W.safe = S.time + RIDGE.safe * Math.max(1, W.spills); }
  else if (W.leap && !W.land) leaping(S, W, dt, ev, flying);
  else if (W.low && flying) { W.up = S.flight ? arcAt(1 - S.air / S.flight.air, W.h0) * 0.4 : 0; shove(S, W.slide * dt); }
  else if (!flying) {
    if (!W.leap && !W.low && y >= LIP) { if (Math.abs(S.x - LIPX) <= RIDGE.lip) { leap(S, W, ev); return; } drop(S, W, ev); return; }
    if (W.low && y < ON) under(S, W, dt);
    else if (y >= ON && y < OFF) balance(S, W, dt, ev, down);
    else flanks(S, W, dt, ev, c);
  }
  if (hilly && !(S.down > 0)) { const L = W.hill; W.grip *= L.grip; LANDS.run(S, L, dt); }
  if (hilly && !(S.down > 0)) { const f = (highAt(S.x, S.y - 1.5) - highAt(S.x, S.y + 1.5)) / 3; if (f > 0.05) W.rush = Math.min(RUSH.most, W.rush + RUSH.gain * f * dt); } W.rush *= Math.exp(-dt / RUSH.fades);
  if (W.rush > 0.02 && S.speed < 84 * (1 + W.rush)) S.speed += RUSH.push * W.rush * dt;
  W.top = W.quick * Math.min(1, W.hill.top) * Math.max(1, W.hill.top, 1 + W.rush);
  if (y > OFF) { W.quick = Math.max(1, W.quick - 0.03 * dt); W.ring = Math.max(0, W.ring - dt * 0.4); }
  { const w = 9; W.eyeV += (w * w * ((W.leap && !W.land ? W.up : 0) - W.eye) - 2 * w * W.eyeV) * dt; W.eye += W.eyeV * dt; }
}

export const edges = y => { const c = crest(y); return [c - toMorning(y) - RIDGE.deep, c + toNight(y)]; };

function flanks(S, W, dt, ev, c) {
  const d = S.x - c, side = Math.sign(d) || 1, k = roof(S.y), wl = toMorning(S.y), wr = toNight(S.y), ice = iceAt(S.x, S.y);
  W.snow = ice ? 'ice' : 'firm';
  S.x += pullAt(S.x, S.y, S.speed) * dt;
  if (ice && S.speed < 1.13 * 84) S.speed += RIDGE.run * k * dt;
  if (ice) { W.grip = RIDGE.ice; if (S.slip) S.slip *= Math.exp(-dt / RIDGE.slide); }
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
    S.vx += clamp(clamp((S.tx - S.x) * 3, -RIDGE.lean, RIDGE.lean) - S.vx, -95 * dt, 95 * dt); S.x -= RIDGE.wind * Math.sin(Math.PI * p) * dt;
    const [a, b] = edges(LAND), q = ss((p - 0.25) / 0.7); S.x = clamp(S.x, lerp(3, a, q), lerp(97, b, q)); return;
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
  W.ring += (clamp(W.hold / RIDGE.ring[2], 0, 1) - W.ring) * Math.min(1, 5 * dt); W.quick = Math.max(W.quick, 1 + RIDGE.fast * W.ring);
  if (S.speed < 84 * W.quick) S.speed += 22 * W.ring * dt;
}
