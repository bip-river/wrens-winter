import { askTap, tapClock, tapped, tapSettled } from './slalomtap.js';
import { trickTouch } from './slalomtricks.js';
import { lies, swells } from './slalomswell.js';
import { PICS, GATES, LAY as G } from './slalomwideopenlay.js';
import { SNOW } from './slalomwideopenland.js';
import { DRIFT, HILL_LAYOUT as HILL, TAPS, TREES, TRIPS, comesRound, crosses, granStep, hillAt, hillFlown, hillPath, lipAt, SET, onHill, pastGate, rushAt, woodsAt } from './slalomgranshill.js';
const from = { horse: G.herd[0][1] - 40 }; for (const [, y, name] of G.trees) from[name] = Math.min(from[name] ?? 1e9, y - 34);
Object.assign(PICS, { run: 165, from });
export { G as LAYOUT, PICS, GATES };

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const r1 = v => Math.round(v * 10) / 10;

export const HORSES = 3, WALLS = G.walls;
export const MEET = { hear: 156, from: -10, last: G.walls[0].y - 46, apart: 0.4 };
export const KEEP = { stray: 1.1, back: 1.5 };
const QUICK = 0.032;
export const LEAP = { at: 13, tap: { early: 0.95, late: 0.26 }, off: 6, air: [0.84, 0.84, 1.3], arc: [7.5, 7.5, 12.5], clean: 0.17, kick: [3, 7], sling: [0.1, 0.24], shows: 0.6 };
export const CLIP = { keep: 0.52, air: 0.46, reel: 1.1, throws: [0, 0, 1], down: [0.66, 0.95, 19] };
export const WAY = 0.94;
export const ROLL = { run: 6.2, back: 4.6, most: [-0.22, 0.34], over: 1.009, clear: [70, 34] };

export const KNOWS = { comes: [[8, 8], [0, 0, 0, 4], [5, 8, 11, 14]], far: [88, 76, 62, 38, 15], shy: 48, go: [124, 74], beside: [742, 590] };
export const LEAVES = 0, LOOKS = 1, KEEPS = 2, VISITS = 3, RUNS = 4;
export const stageOf = (i, n) => KNOWS.comes[i].filter(q => n >= q).length;
const partOf = (i, n) => { const C = KNOWS.comes[i], s = stageOf(i, n), a = s ? C[s - 1] : 0; return C[s] == null ? Math.min(1, (n - a) / 10) : (n - a) / (C[s] - a); };
export const farOf = (i, n) => { const s = stageOf(i, n), F = KNOWS.far; return i ? lerp(F[s], F[s + 1] ?? F[s], partOf(i, n)) : lerp(F[s], s ? KNOWS.shy : F[1], partOf(i, n)); };
export const goOf = n => lerp(...KNOWS.go, clamp(n / KNOWS.comes[1][3], 0, 1));
export const inAt = (i, n) => KNOWS.beside[partOf(i, n) < 0.5 ? 0 : 1];

export const DAYS = { first: 2, every: 2, kinds: ['clears', 'asleep', 'foal', 'frost', 'dog', 'moon', 'foal', 'clears', 'asleep', 'foal', 'dog', 'frost', 'foal', 'moon', 'dog'], again: ['clears', 'asleep', 'foal', 'frost', 'dog', 'moon'] };
export function dayOf(n) {
  const { first, every, kinds: K, again: A } = DAYS, j = (n - first) / every; if (j < 0 || j % 1) return null;
  const kind = j < K.length ? K[j] : A[(j - K.length) % A.length]; return { kind, age: kind === 'foal' ? Math.min(3, K.slice(0, j).filter(k => k === 'foal').length) : 0 };
}
export const setRun = (W, n, d = null, luck = 0) => Object.assign(W, { runs: n, day: d ? d.kind : undefined, age: d ? d.age || 0 : 0, luck });

export function driftAt(x, y) {
  if (y < 0) return hillAt(x, y);
  for (const w of WALLS) if (y < w.y && y > w.y - w.up) return w.d * ((y - w.y + w.up) / w.up) ** 1.6 * ss((x - w.a + 12) / 14) * ss((w.b - x) / 13);
  return 0;
}
export const SNOWS = lies(SNOW);
const roll = swells(SNOWS, (x, y) => WALLS.reduce((k, w) => k * Math.max(ss((w.y - ROLL.clear[0] - y) / 30), ss((y - w.y - ROLL.clear[1]) / 30)), 1) * ss((y - 20) / 40), ROLL);
const along = (P, y) => { let i = 1; while (i < P.length - 1 && P[i][1] < y) i++; const a = P[i - 1], b = P[i], q = clamp((y - a[1]) / (b[1] - a[1] || 1), 0, 1); return a[0] + (b[0] - a[0]) * q * q * (3 - 2 * q); };

export function lay(S, P, L) {
  S.fast = (S.fast || 0) + (P.fast ?? 3);
  S.world = { kind: 'open', ev: [], runs: 0, met: 0, by: [0, 0, 0], since: [0, 0, 0], n: 0, most: 0, g: 0, i: 0, tap: null, up: 0, eye: 0, eyeV: 0, hop: null, leapt: [], top: 1, pace: 1, swell: { top: 1 }, last: WALLS[2].y };
  nextWall(S.world);
  const put = ([x, w, y]) => L.gate(x, y - L.y, w);
  L.part('first', 'First turns'); G.in.forEach(put);
  L.part('company', 'Company'); G.meet.forEach(put);
  L.part('walls', 'Two walls', G.meet[1][2] + 40);
  L.part('sweeps', 'The big sweeps', G.walls[1].y + 50); G.sweep.forEach(put);
  L.part('last', 'The last wall', G.sweep.at(-1)[2] + 40);
  L.part('field', 'The last field', G.deep[0]); G.home.forEach(put);
  S.powders.push({ y0: G.deep[0], y1: G.deep[1], low: 0.92, high: 1.14, start: 0.6, width: 24, turns: [] });
  for (const [x, y, , , r] of G.trees) if (r && x > 1 && x < 99) S.obs.push({ x, y, r, kind: 'tree', edge: 1 });
  S.obs.sort((a, b) => a.y - b.y);
}
const up_ = W => !!W.hill && W.hill.on, nextOf = W => (up_(W) ? TREES[W.hill.i] : WALLS[W.i]), nth = W => (up_(W) ? 0 : W.i);
export const byHill = W => up_(W) || (!!W.hill && W.i === 0) || W.leapt.includes('clip') || !tapped('wall');
export const nextWall = W => { const w = nextOf(W); W.tap = w ? askTap('wall', w.y - LEAP.at, { ...(up_(W) ? TAPS : LEAP.tap), quiet: byHill(W) }) : null; };
const past = W => { if (up_(W)) W.hill.i++; else W.i++; nextWall(W); };

export const path = S => { const y = S.y + 8 + (S.speed || 40) * 0.1; if (onHill(S) && y < 0) return hillPath(y); return y > G.deep[0] + 40 && y < G.deep[1] - 34 ? null : along(S.tight ? G.way : G.safe, y); };
export const flown = (S, y) => (y < 0 ? hillFlown(y) : WALLS.some((w, i) => y > w.y - 8 && y < w.y + [44, 44, 70][i]));
export const keepsThumb = S => !!S.world.hop;
export const WAIT = 4200;
export const spot = S => S.gates.filter(g => g.y < WALLS[2].y - 60).at(-1).y + 1;
export function afresh(S) { const W = S.world, by = [0, 1, 2].map(i => (S.y > G.meet[1][2] && here(W, i, S.y) ? 1 : 0)); Object.assign(W, { i: WALLS.filter(w => w.y < S.y + 4).length, met: S.y > G.herd[0][1] - goOf(W.runs) ? -99 : 0, by, since: by.map(b => (b ? -99 : 0)), n: by.reduce((a, b) => a + b), g: S.next || 0, hop: null, over: null, up: 0, eye: 0, eyeV: 0 }); nextWall(W); }
export function judge(S, g) { if (!g.hill || Math.abs(S.x - g.x) <= g.w / 2) return null; S.world.hill.wide = 1; return 'none'; }
export function words(S, g) {
  const W = S.world, y = S.y, w = WALLS[W.i];
  if (onHill(S)) { const t = TREES[W.hill.i]; return t && y > t.y - 110 ? ['A fallen tree. Tap as you come to it and you leap it.', { x: 50, y: t.y }] : ['Follow the tracks, wide and round.', { x: g.x, y: g.y }]; }
  if (w && w.y > y && (g.y > w.y || y > w.y - 110)) return [W.i === 2 ? 'The highest wall, too high to scramble over. Tap as you come to it and you leap it. Or go round, through the gateway.' : 'An old wall. Tap as you come to it and you leap it. Or go round, through the gateway.', { x: 49, y: w.y }];
  if (y > WALLS[1].y && y < WALLS[2].y) return ['Big, round turns, right across the hill and back.', { x: g.x, y: g.y }];
  if (y > WALLS[2].y) return ['Deep, soft snow, and nothing in it to trip on. Swing wide and easy.', { x: g.x, y: g.y }];
  return null;
}
const leapt = (W, i) => W.leapt[i] === 'leap' || W.leapt[i] === 'clean';
export const leaped = S => WALLS.filter((w, i) => leapt(S.world, i)).length;
export const unleaped = S => (S.world ? WALLS.filter((w, i) => w.y < S.y - 4 && !leapt(S.world, i)).map(w => ({ k: 'wall', x: 49, y: w.y })) : []);

const say = (W, S, ...e) => W.ev.push([S.time, ...e]);
const shove = (S, m) => { S.x = clamp(S.x + m, 4, 96); S.tx = clamp(S.tx + m, 4, 96); S.carry = (S.carry || 0) + m; };
const comes = (S, W, i) => { W.by[i] = 1; W.since[i] = S.time; W.n++; W.most = Math.max(W.most, W.n); say(W, S, 'comes', i, W.n); };
const strays = (S, W, why) => { const i = [2, 1, 0].find(k => W.by[k] && S.time - W.since[k] > KEEP.stray); if (i == null || S.time - (W.shied || -9) < KEEP.stray) return; W.by[i] = 0; W.since[i] = S.time; W.shied = S.time; W.n--; say(W, S, 'strays', i, W.n, why); };

export function step(S, dt, ev = [], down = null) {
  const W = S.world; if (!S.started) return;
  if (S.ended) return;
  if (W.hill) { granStep(S, W.hill, dt); if (W.hill.on) { hill(S, W, dt, ev, down); return; } pastGate(S, dt); }
  company(S, W);
  if (S.down > 0) { if (!W.fell) { W.fell = 1; W.hop = null; strays(S, W, 'fall'); } over(S, W); if (WALLS[W.i] && S.y > WALLS[W.i].y) { W.i++; nextWall(W); } }
  else { W.fell = 0; if (W.hop) fly(S, W); else walls(S, W, dt, ev, down); houses(S, dt); rails(S, dt); }
  eyes(W, dt);
  const last = WALLS[W.i - 1], way = last && S.y < last.y + 12 && W.leapt[W.i - 1] === 'way' ? WAY : 1;
  W.pace += clamp((S.y > G.herd[0][1] ? 1 + QUICK : 1) * way - W.pace, -0.4 * dt, 0.3 * dt); W.top = W.pace * roll(S, W, dt);
}
function eyes(W, dt) { const w = 12, h = W.hop || W.over, up = W.up - (h && h.now || 0) * LEAP.shows; W.eyeV += (w * w * (up - W.eye) - 2 * w * W.eyeV) * dt; W.eye += W.eyeV * dt; }
function hill(S, W, dt, ev, down) {
  const H = W.hill, lip = lipAt(S.x); if (W.tap && W.tap.y > 0) nextWall(W); W.top = rushAt(S.y);
  if (S.down > 0) { W.hop = null; W.up = hillAt(S.x, S.y); }
  else if (W.hop) { if (H.early && S.time - H.drift > 0.08) { trickTouch(S, H.early); H.early = null; } fly(S, W); }
  else if (!H.drift && S.y >= lip && S.y < lip + 9 && S.speed > DRIFT.from) {
    S.air = DRIFT.air; S.flight = { air: S.air, zone: null, jump: true }; W.hop = { T: S.air, h0: hillAt(S.x, lip - 1), arc: DRIFT.arc, i: 0, drift: 1 }; H.drift = S.time; W.up = W.hop.h0;
    ev.push({ jump: { x: r1(S.x), y: r1(S.y), half: 9 } }); say(W, S, 'leap', 0, r1(S.x), r1(S.y), 0, 0);
  } else {
    const i = H.i; if (i === TREES.length - 1 && H.missed >= i && W.tap.t == null && tapClock(S) >= 0) W.tap.t = 0.2;
    walls(S, W, dt, ev, down);
    if (H.i > i) { if (leapt(W, 0)) { H.leapt = S.time; comesRound(S, i, true, ev); nextWall(W); } else { H.missed++; H.late = S.time; } }
    else if (W.set > 0 && i < TREES.length - 1 && S.y > TREES[i].y - SET) comesRound(S, i, false, ev);
  }
  if (H.wide) { H.wide = 0; ev.push({ wide: true }); }
  const [a, b] = woodsAt(S.y), m = S.x < a ? a - S.x : S.x > b ? b - S.x : 0; if (m) { S.x += clamp(m, -60 * dt, 60 * dt); S.tx = clamp(S.tx, a, b); if (S.vx * m < 0) S.vx *= 1 - Math.min(1, 12 * dt); }
  eyes(W, dt);
  if (S.y >= HILL.fence.y && !(S.down > 0)) { crosses(S, ev); nextWall(W); W.g = 0; }
}
const here = (W, i, y) => { const s = stageOf(i, W.runs); return s === RUNS || (s === VISITS && y > inAt(i, W.runs)); };
function company(S, W) {
  const h = G.herd[0]; if (S.y < h[1] - MEET.hear) { W.g = S.next || 0; return; }
  if (!W.heard) { W.heard = S.time; say(W, S, 'hear'); }
  if (!W.met && S.y > h[1] - goOf(W.runs)) { W.met = S.time; say(W, S, 'off'); }
  if (S.y > h[1] + MEET.from && !(S.down > 0) && S.time - Math.max(...W.since) > MEET.apart) {
    const i = [1, 2].find(i => !W.by[i] && !W.since[i] && here(W, i, S.y) && (S.y < MEET.last || stageOf(i, W.runs) === VISITS)); if (i) comes(S, W, i);
  }
  if (S.y > G.meet[1][2] && S.pivotAt > S.time - 0.02 && !(S.air > 0)) { W.skid = S.next; strays(S, W, 'skid'); }
  for (; W.g < (S.next || 0); W.g++) {
    const g = S.gates[W.g]; if (!g || g.y < WALLS[0].y) continue;
    if (g.state === 2) strays(S, W, 'gate'); else if (W.skid !== W.g) { const i = [1, 2].find(k => !W.by[k] && W.since[k] && here(W, k, S.y) && S.time - W.since[k] > KEEP.back); if (i) comes(S, W, i); }
  }
}
const onWall = (w, x) => x < w.b - 4;
const LEAF = [4.7, 10];
const clear = (S, w, k, dt) => { const m = S.x - w.gap[1] + LEAF[0] + 2.5; if (m > 0) shove(S, -k * Math.min(m, 60 * dt)); };
function walls(S, W, dt, ev, down) {
  W.up = driftAt(S.x, S.y); const was = up_(W) ? null : WALLS[W.i - 1]; if (was && S.y < was.y + LEAF[1] + 1 && S.x > was.b) clear(S, was, 1, dt);
  const w = nextOf(W), q = W.tap; if (!w || S.y < w.y - 70) return;
  const d = S.y - w.y, [g0, g1] = w.gap; if (d > -34 && d < 1.5 && S.x > w.b - 8 && S.x < g0 + 2.5) shove(S, ss((d + 34) / 26) * Math.min(g0 + 2.5 - S.x, 60 * dt)); else if (d > -54 && d < 1.5 && S.x > (g0 + g1) / 2) clear(S, w, ss((d + 54) / 26), dt);
  if (q.t != null && !W.set) { W.set = S.time; say(W, S, 'set'); }
  if (q.t != null && S.y >= w.y - LEAP.off && onWall(w, S.x)) return leap(S, W, w, ev);
  if (S.y < w.y - (up_(W) ? TRIPS : 1)) return;
  W.set = 0;
  if (!onWall(w, S.x)) { W.leapt[W.i] = 'way'; tapSettled(S); say(W, S, 'way', W.i); past(W); return; }
  trips(S, W, w, ev, down);
}
function trips(S, W, w, ev, down) {
  const i = nth(W), side = Math.sign(S.vx) || (i % 2 ? -1 : 1), h0 = Math.max(W.up, w.d * 0.9); W.leapt[i] = 'clip'; tapSettled(S); past(W); S.sling = 0; S.flow = 0;
  if (CLIP.throws[i] && down) {
    const [t, up, far] = CLIP.down; say(W, S, 'clip', i, r1(S.x), r1(w.y), 1); W.over = { t: S.time, T: 0.44, h0, arc: 3.2 };
    const L = S.grooves || (S.grooves = []), n = L.length; down(S, 'wall', null, null, { how: 'tumble', spin: side, slide: 1, up: 1, dx: 0, gear: [{ what: 'pole', at: 0.3, off: 3.4 * side, a: 0.7 }, { what: 'ski', at: 0.45, off: -3, a: 2.2 }], hit: { how: 'tumble' } });
    Object.assign(S.fall, { side, dist: far, t, up, dx: clamp(S.fall.vx / 90, -0.35, 0.35), hard: true }); S.down = t + up; S.rise = clamp(S.x + S.fall.dx * far, 6, w.b - 6); L.length = n;
    L.push({ x0: S.x + S.fall.dx * 9, y0: S.y + 9, x1: S.x + S.fall.dx * far, y1: S.y + far, how: 'tumble' });
    ev.push({ fall: { kind: 'wall', x: S.x, y: S.y }, off: w.y - 3 }); return;
  }
  W.hop = { T: CLIP.air, h0, arc: 1.6, clip: 1, side }; S.speed *= CLIP.keep; S.stumble = { at: S.time, side };
  S.air = CLIP.air; S.flight = { air: S.air, zone: null }; ev.push({ wobble: true, scrape: true, off: w.y - 3 }); say(W, S, 'clip', i, r1(S.x), r1(w.y), 0);
}
function leap(S, W, w, ev) {
  const i = nth(W), off = S.hand ? Math.abs(W.tap.t) : S.tight ? 0 : 0.12, clean = off <= LEAP.clean, k = clean ? 1 : clamp(1.35 - off, 0.4, 0.8); tapSettled(S);
  W.leapt[i] = clean ? 'clean' : 'leap'; W.set = 0; past(W);
  S.air = LEAP.air[i] * (0.94 + 0.06 * k); S.flight = { air: S.air, zone: null, jump: true }; S.jumps = (S.jumps || 0) + 1;
  W.hop = { T: S.air, h0: Math.max(W.up, w.d * 0.8), arc: LEAP.arc[i] * (0.72 + 0.28 * k), i }; S.speed += lerp(...LEAP.kick, clean ? 1 : 0); S.sling = Math.max(S.sling || 0, LEAP.sling[clean ? 1 : 0]);
  ev.push({ jump: { x: r1(S.x), y: r1(S.y), half: 9, big: i === 2 } }); say(W, S, 'leap', i, r1(S.x), r1(S.y), clean ? 1 : 0, W.n);
}
function fly(S, W) {
  const h = W.hop, p = clamp(1 - S.air / h.T, 0, 1);
  if (S.air > 0) { h.now = h.arc * Math.sin(Math.PI * p); W.up = h.h0 * (1 - p * p) + h.now; return; }
  W.hop = null; W.up = driftAt(S.x, S.y); W.landed = S.time; W.hard = h.clip ? 0.5 : h.i === 2 ? 1 : 0.8;
  if (h.clip) S.wob = { at: S.time, dur: CLIP.reel, amp: 0.95, side: h.side, style: h.side > 0 ? 'hand' : 'ski', what: 'wall' };
  say(W, S, 'land', r1(S.x), r1(S.y), h.clip ? -1 : h.i, W.n);
}
function over(S, W) {
  const o = W.over, p = o ? (S.time - o.t) / o.T : 1;
  if (p < 1) { o.now = o.arc * Math.sin(Math.PI * p); W.up = o.h0 * (1 - p * p) + o.now; } else { W.up = driftAt(S.x, S.y); if (o) { W.over = null; say(W, S, 'land', r1(S.x), r1(S.y), -2, W.n); } }
}
const RAILS = [[1, 7, G.fence.y0, G.fence.y1 + 26], [-1, 95, 714, 1140], [-1, 91.5, 1262, 1500]];
function rails(S, dt) {
  for (const [side, x, y0, y1] of RAILS) if (S.y > y0 - 6 && S.y < y1 && (x - S.x) * side > 0) { S.x += side * Math.min((x - S.x) * side, 60 * dt); if (S.vx * side < 0) S.vx = 0; S.speed *= 1 - 0.15 * dt; }
}
export const YARD = { rx: 28, ry: 40 };
function houses(S, dt) {
  for (const [x, y] of G.house) { const a = (S.x - x) / YARD.rx, b = (S.y - y + 4) / YARD.ry, d = Math.hypot(a, b); if (d < 1) { const side = x < 50 ? 1 : -1; shove(S, side * Math.min((1 - d) * YARD.rx, 70 * dt)); if (S.vx * side < 0) S.vx *= 1 - Math.min(1, 9 * dt); S.speed *= 1 - 0.35 * dt; } }
}
