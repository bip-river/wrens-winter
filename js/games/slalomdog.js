import { WolfBody, FLAT } from './slalomwolfbody.js';
import { openWolves } from './slalomwolfshow.js';
import { noChip } from './slalomheadshow.js';
import { LAYOUT as G, WALLS, driftAt } from './slalomwideopen.js';
import { ALL, OVER, HAY, lineX } from './slalomhorses.js';
import { goes, passes } from './slalomsolid.js';
import { dice } from './slalomhorseways.js';
import { resting } from './slalomrest.js';

const { sin, cos, abs, min, max, sign, hypot, atan2, sqrt, PI } = Math, TAU = PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, spin = a => ((a + PI) % TAU + TAU) % TAU - PI;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

export const DOG = { k: 7.7, waits: [73, 396], wide: 12, fast: 118, turn: [3.4, 190], up: 95, down: 120, clear: [8, 13, 3], loose: [722, 826], gives: 1060, holds: 1.4 };
const SITS = [[73, 396, -1.1], [77, 352, -1.2], [70, 326, -1.0], [22, 318, 1.1], [26, 402, 1.3]];
const COAT_ = { dark: [0, 0, 0], light: [1, 1, 1], frost: 0, big: 1, night: [[0, 0, 0], [0, 0, 0]], star: [0, 0, 0], veil: [0, 0, 0] };

export function newDog(luck = 0, H = []) { const r = luck ? dice(luck * 17 + 3) : null, free = SITS.filter(([x, y]) => H.every(h => hypot(h.x - x, (h.y - y) / FLAT) > 17) && !ALL.near(y - 12, y + 12).some(o => passes(o, x, y - 2, x, y + 2) < 5)), [x, y, a] = r && free.length ? free[Math.floor(r() * free.length)] : [...DOG.waits, -1.1]; return { r, at: r ? DOG.loose[0] + r() * (r() < 0.5 ? 26 : 118) : DOG.loose[0], likes: r ? r() < 0.6 ? 2 : Math.floor(r() * 3) : -1, x, y, z: 0, up: 0, a, v: 0, turn: 0, want: 0, mode: 'sits', wide: DOG.k * 0.62, side: 1, swap: 0, wall: 0, fly: null, body: new WolfBody(3.3, { long: 1.04, spring: 1.15, head: -0.06, tail: 0.02, wide: 1 }), bark: 0, white: 0 }; }
const PARTS = [[-0.42, 0.13], [-0.1, 0.15], [0.24, 0.15], [0.6, 0.11]];
export const dogParts = (w, x = w.x, y = w.y, o = atan2(sin(w.a), cos(w.a) / FLAT)) => PARTS.map(([m, r]) => [x + sin(o) * m * DOG.k, y + cos(o) * m * DOG.k * FLAT, r * DOG.k * 1.15, m > 0.5]);
const horseRound = q => { const s = sin(q.a) * 0.6 * q.wide, c = cos(q.a) * 0.6 * q.wide * 0.8, r = [q.x - s, q.y - c, q.x + 1.6 * s, q.y + 1.6 * c, 0.42 * q.wide]; r.dx = q.dx || 0; r.dy = q.dy || 0; return r; };
const FOOT = WALLS.map((w, i) => w.y - [0, 1, 4][i]);

const TURNS = [0, 0.2, -0.2, 0.45, -0.45, 0.75, -0.75, 1, -1];
function choose(w, H, S, c, to, vw) {
  const O = OVER.near(w.y - 14, w.y + 1.4 * w.v + 26), most = min(DOG.turn[0], DOG.turn[1] / max(w.v, 14)), down = S.down > 0 || c.end != null ? 0 : c.v, q0 = WALLS[w.wall]; let best = 0, bad = 1e9, pace = 1;
  for (const f of [1, 0.65, 1.2]) for (const k of TURNS) {
    let x = w.x, y = w.y, a = w.a, om = w.turn, v = w.v, b = abs(k * most - w.turn) * 0.8 + (f === 1 ? 0 : 1.6); const h = 0.1;
    for (let i = 1; i <= 8; i++) {
      om += (k * most - om) * 0.65; a = clamp(a + om * h * (i > 5 ? 0.4 : 1), -1.45, 1.45); v += clamp(vw * f - v, -DOG.down * h, DOG.up * h); const x0 = x, y0 = y; x += sin(a) * v * h; y += cos(a) * v * h; const soon = 1.2 - i * 0.09;
      for (const o of O) { if (o.length < 4 && (abs(o[0] - x) > o[2] + 16 || abs(o[1] - y) > o[2] + 18)) continue; const d = passes(o, x0, y0, x, y) - 1.7; if (d < 0) b += (70 - 20 * d) * soon; else if (d < 2) b += (2 - d) * 1.2 * soon; }
      if (x < 5) b += (5 - x) * 4; else if (x > 94) b += (x - 94) * 4;
      if (q0 && y0 < FOOT[w.wall] - 6 && y >= FOOT[w.wall] - 6) { const off = min(max(q0.a + 6 - x, x - q0.b + 6), max(q0.gap[0] + 3 - x, x - q0.gap[1] + 3)); if (off > 0) b += 40 + off * 4; }
      const hy = c.y + down * h * i, hx = lineX(c, hy), e = ((x - hx) / DOG.clear[0]) ** 2 + ((y - hy - DOG.clear[2]) / DOG.clear[1]) ** 2; if (e < 1) b += (1 - e) * 70 * soon;
      for (const q of H) { if (q.mode === 'graze') continue; const d = hypot((q.x + sin(q.a) * q.v * h * i - x) / 7.5, (q.y + cos(q.a) * q.v * h * i - y) / 13); if (d < 1) b += (1 - d) * 26 * soon; }
    }
    b += abs(x - to[0]) * 0.5 + abs(y - to[1] - down * 0.8) * 0.2; if (b < bad) { bad = b; best = k; pace = f; }
  }
  w.want = best * most; w.pace = pace;
}

export function dogStep(w, H, S, c) {
  const { t, dt } = c, W = S.world; H.dog ||= () => dogParts(w).map(([x, y, r]) => { const o = [x, y, r]; o.dy = max(w.dy || 0, 0); return o; }); if (!dt) { if (!w.body.now) shape(w, S, c, 0); return; }
  if (w.mode === 'sits') { if (W.met || c.end != null) { w.mode = 'runs'; w.v = 6; w.swap = t + 2.4; c.on.bark(w, 2); } else { w.sit = 1; w.v = 0; if (c.y > w.y + 60) { w.mode = 'runs'; w.v = c.v; w.a = 0; for (const [x, y] of [[c.x + 20, c.y + 22], [c.x - 20, c.y + 22], [50, c.y + 40], [30, c.y + 40], [70, c.y + 40]]) if (!ALL.near(y - 16, y + 16).some(o => passes(o, x, y - 6, x, y + 6) < 3) && !H.some(h => hypot(h.x - x, h.y - y) < 16)) { w.x = x; w.y = y; break; } w.wall = FOOT.filter(f => f - 6 < w.y).length; w.swap = c.t + 2; } shape(w, S, c, dt); return; } }
  if (c.end != null && w.mode !== 'home') { w.mode = 'home'; w.leg = 0; w.since = t; H.loose = null; }
  if (w.fly) flight(w, H, S, c); else if (w.mode === 'home') home(w, H, S, c); else runs(w, H, S, c);
  shape(w, S, c, dt);
}
function goal(w, H, S, c) {
  const { t } = c;
  if (!w.did && c.y > w.at && c.y < DOG.loose[1] + 40 && !(S.down > 0) && !H.some(h => h.fly)) {
    const off = H.find(h => h.mode === 'away'), L = H.filter(h => h.mode === 'with' && h.y > c.y - 6), far = (h, s) => s * (h.x - c.x) + h.y - c.y; let q = null, out = 0;
    for (const s of off && c.y < 800 ? [off.x > 50 ? -1 : 1] : [1, -1]) for (const h of L) if (s * (h.x - c.x) > 0 && (!q || far(h, s) + (h.i === w.likes ? 26 : 0) > far(q, out) + (q.i === w.likes ? 26 : 0))) { q = h; out = s; }
    if (q) { w.did = 1; H.loose = q.i; H.out = w.out = out; w.after = q; w.part = 0; w.gone = t; c.on.shy(q); }
  }
  const q = w.after;
  if (q) {
    const e = t - w.gone, k = w.out, dx = (w.x - q.x) * k, dy = w.y - q.y, at = (x, y) => [clamp(x, 6, 94), y]; w.low = 0;
    if (w.part === 0) {
      H.bolt = [50 + 31 * k, c.y + 82]; if (dy > 15 && dy < 46 && dx > -10 && (q.x - 50) * k > 14 && e > 1.2 && (q.y - c.y > 54 || (e > 2.2 && q.y - c.y > 38)) && !H.some(h => h.fly)) { w.part = 1; w.gone = t; w.holds = 1; H.halt = { i: q.i, t, by: w }; c.on.bark(w, 3); if (c.on.cuts) c.on.cuts(w, q); }
      if (c.y > DOG.gives - 60 || S.down > 0) { w.part = 2; w.gone = t; }
      if (e < 0.5) return at(w.x, c.y + 30);
      return dy < 13 ? at(q.x - 17 * k, q.y + 30) : at(q.x + 7 * k, q.y + 27);
    }
    if (w.part === 1) { H.bolt = [clamp(q.x - 26 * k, 10, 90), max(c.y + 34, q.y - 14)]; w.low = 1; if (e > DOG.holds || q.y < c.y + 24 || S.down > 0) { w.part = 2; w.gone = t; w.holds = 0; H.halt = null; } return at(q.x + 7 * k, q.y + 15); }
    H.bolt = [50 + 4 * k, c.y + 44]; w.low = e < 0.4 ? 1 : 0; if (e > 0.7 && ((q.x - 50) * k < 16 || e > 2.2 || c.y > DOG.gives)) { H.loose = null; w.after = null; w.swap = t + 2.2; w.side = k; c.on.bark(w, 1); if (c.on.back) c.on.back(q); }
    return at(q.x + 13 * k, q.y + 5);
  }
  w.low = 0; const L = H.filter(h => h.mode === 'with' || h.mode === 'fence'), wall = WALLS.some(f => c.y > f.y - 120 && c.y < f.y + 30); if (!L.length) return [clamp(c.x + w.side * 24, 7, 93), c.y + 26];
  if (t > w.swap && !wall) { w.side = -w.side; w.swap = t + 3.4; w.round = t + 1.5; }
  if (t < w.round) { const f = max(...L.map(h => h.y)); return [clamp(50 + w.side * 14, 12, 88), f + 24]; }
  const o = L.reduce((a, b) => ((b.x - a.x) * w.side > 0 ? b : a)); return [clamp(o.x + w.side * DOG.wide, 6, 94), clamp(o.y + 4, c.y - 2, c.y + 44)];
}
function runs(w, H, S, c) {
  const { t, dt } = c, to = goal(w, H, S, c), wall = WALLS[w.wall];
  if (w.y > WALLS[2].y - 70 && w.y < G.house[0][1] + 40) to[0] = clamp(to[0], 38, 66);
  if (w.y < c.y - 110 && !(S.down > 0)) for (const x of [c.x + 14, c.x - 14, 50, 34, 66, 24, 76]) { const y = c.y - 78, X = clamp(x, 8, 92); if (ALL.near(y - 16, y + 16).some(o => passes(o, X, y - 6, X, y + 6) < 3) || H.some(h => hypot(h.x - X, h.y - y) < 16)) continue; Object.assign(w, { x: X, y, a: 0, turn: 0, v: c.v + 20, wall: FOOT.filter(f => f - 6 < y).length, body: newDog().body }); break; } if (wall && wall.y - w.y < 40 && w.x > (wall.b + wall.gap[0]) / 2 - 3) to[0] = (wall.gap[0] + wall.gap[1]) / 2; let vw = clamp(c.v + clamp((to[1] - w.y) * 1.8, S.down > 0 ? -90 : -34, 58), S.down > 0 ? 0 : 14, DOG.fast) / max(0.6, cos(w.a));
  const q = w.after; if ((w.holds && q) || abs(w.a) > 1.45) { const off = spin((w.holds && q ? atan2(q.x - w.x, q.y - w.y) : 0) - w.a), m = w.holds ? 9 : 11; w.turn += (clamp(off * 9, -m, m) - w.turn) * min(1, dt * 16); w.a = spin(w.a + w.turn * dt); const go = w.holds ? (hypot(q.x - w.x, (q.y - w.y) / FLAT) > 20 ? 7 : 0) : 14; w.v += clamp(go - w.v, -190 * dt, 60 * dt); w.sit = 0; moves(w, H, c, dt); return; }
  if (!(t < w.look)) { w.look = t + 0.06; choose(w, H, S, c, to, vw); } vw *= w.pace || 1;
  w.v += clamp(vw - w.v, -DOG.down * dt, DOG.up * dt); w.turn += (w.want * ss(w.v / 8) - w.turn) * min(1, dt * 9); w.a = clamp(w.a + w.turn * dt, -1.5, 1.5); w.sit = 0; moves(w, H, c, dt);
  if (!wall) return; const d = FOOT[w.wall] - 6 - w.y; w.leaps = w.x > wall.a + 3 && w.x < wall.b - 3; if (w.x > wall.b - 3) { if (w.y > wall.y) w.wall++; return; }
  if (d <= 0) { const i = w.wall++; w.fly = { t, T: [0.62, 0.62, 0.92][i], h0: driftAt(w.x, w.y), arc: [4.6, 4.6, 7.5][i], p: 0 }; w.v = max(w.v, 38); c.on.off(w); }
}
function moves(w, H, c, dt) {
  const s = sin(w.a), k = cos(w.a), mx = s * w.v * dt, my = k * w.v * dt, her = [c.x, c.y, 2.6]; her.dx = H.went ? H.went[0] : 0; her.dy = H.went ? H.went[1] : 0;
  let [dx, dy] = goes(dogParts(w), mx, my, [...(H.all || H).filter(q => q.mode !== 'graze' || q.y > 0).map(horseRound), her], dt, 60); [dx, dy] = goes(dogParts(w), dx, dy, (w.fly || w.leaps ? OVER : ALL).near(w.y - 14, w.y + 14), dt); w.x += dx; w.y += dy; w.x = clamp(w.x, 3, 97); w.dx = dx; w.dy = dy;
  const lost = ((mx - dx) * s + (my - dy) * k) / dt; if (!w.fly && lost > 2) w.v = max(w.v - min(lost, 200 * dt), 3);
}
function flight(w, H, S, c) { const f = w.fly; f.p = min(1, f.p + c.dt / f.T); moves(w, H, c, c.dt); w.turn *= 0.9; w.z = f.h0 * (1 - f.p * f.p) + f.arc * sin(PI * f.p); if (f.p >= 1) { w.fly = null; c.on.land(w, f); } }
function home(w, H, S, c) {
  const { t, dt } = c, sy = G.fin + 24; if (!w.leg && (!w.place || hypot(w.x - w.place[0], w.y - w.place[1]) > 16)) {
    let bad = 1e9; for (const s of [1, -1]) for (const [ex, ey] of [[9.5, 1], [10.5, 5], [12, -2]]) { const x = c.x + s * ex, y = sy + ey; let b = hypot(x - w.x, y - w.y) * 0.25 + (ey === 1 ? 0 : 2) - (w.place && w.near === s ? 5 : 0); for (const h of H) for (const q of [h, h.place]) if (q) b += 3 * max(0, 13 - hypot(q.x - x, (q.y - y) / FLAT)); for (const o of ALL.near(y - 14, y + 14)) b += 4 * max(0, 3 - passes(o, x, y, x + 0.1, y)); if (b < bad) { bad = b; w.to = [x, y]; w.near = s; } } w.place = w.to; }
  const [px, py] = w.place;
  if (w.leg < 1) {
    const d = hypot(px - w.x, (py - w.y) / FLAT), far = min(d, 16), at = atan2(px - w.x, py - w.y); let go = at, bad = 1e9;
    for (const o of [0, 0.3, -0.3, 0.6, -0.6, 1, -1, 1.5, -1.5, 2.1, -2.1]) { const X = w.x + sin(at + o) * far, Y = w.y + cos(at + o) * far; let b = abs(o) * 4 + abs(spin(at + o - w.a)); for (const q of [...ALL.near(w.y - 30, w.y + 30), ...H.map(horseRound), [c.x, c.y, 5]]) { const g = passes(q, w.x, w.y, X, Y) - 2; if (g < 0) b += 24 - 4 * g; } if (b < bad) { bad = b; go = at + o; } }
    const off = spin(go - w.a), vw = clamp(2.4 * d, 6, w.y < G.fin ? 90 : 62) * lerp(1, 0.35, ss((abs(off) - 0.5) / 1.4)); w.v += clamp(vw - w.v, -120 * dt, 80 * dt); w.turn += (clamp(off * 6, -6, 6) - w.turn) * min(1, dt * 12); w.a += w.turn * dt; moves(w, H, c, dt);
    if (d < 2 || t - w.since > 6) { w.leg = 1; w.since = t; c.on.bark(w, 1); }
  } else { const off = spin(-w.near * 0.85 - w.a); w.v += clamp(-w.v, -50 * dt, 0); w.turn += (clamp(off * 4, -4, 4) - w.turn) * min(1, dt * 8); w.a += w.turn * dt; if (w.v > 0.5) moves(w, H, c, dt); w.sit = abs(off) < 0.9 && t - w.since > 0.2 ? 1 : 0; w.wag = 1; }
}
function shape(w, S, c, dt) {
  const k = DOG.k, ground = driftAt(w.x, w.y), B = w.body; w.floor = ground; w.up = w.fly ? max(0, w.z - ground) : 0; const v = w.v * hypot(sin(w.a), cos(w.a) / FLAT) / k, a = atan2(sin(w.a), cos(w.a) / FLAT), dx = (c.x - w.x) / k, dy = (c.y - w.y) / (k * FLAT), yaw = clamp(spin(atan2(dx, dy) - a), -1.2, 1.2), q = w.after;
  if (w.fly) B.leap(w.fly.p); const say = c.t - (w.barked ?? -9);
  B.step(dt, { x: w.x / k, y: w.y / (k * FLAT), z: 0, a, v: min(v, 16), pitch: w.fly ? 0.36 * (1 - 1.9 * w.fly.p) : 0, sit: w.sit || 0, low: w.low || 0, look: q ? [clamp(spin(atan2(q.x - w.x, (q.y - w.y) / FLAT) - a), -1, 1), 0] : w.sit ? [yaw, 0.12] : [yaw * 0.25, 0], jaw: say < 0.28 ? 0.9 * sin(PI * say / 0.28) : 0.28 + 0.1 * sin(c.t * 15), ears: w.sit ? 0 : 0.5, wag: w.wag || 0 });
  for (const [i, x, y] of B.steps) c.on.step(w, x * k, y * k * FLAT, i > 1); B.steps.length = 0;
}

const MINE = { starry: 0, shells: 12, least: 5, fine: 1, off: false }, SUNLIT = s => {
  const swap = (a, b) => { if (!s.includes(a)) throw new Error('coat: ' + a.slice(0, 40)); s = s.replace(a, b); };
  swap('c *= c;', `c = vec3(.021, .019, .022) * (.7 + .6 * r) * (.8 + .4 * cl); { float wo = (c2 - .5) * .06 + (n3(q * 6.) - .5) * .05, blz = head * smoothstep(.024, .012, side + wo * .4) * smoothstep(.50, .56, b.x), mz = head * smoothstep(.66, .70, b.x + wo * .4), col = smoothstep(.17, .21, b.x + wo) * smoothstep(.45, .40, b.x + wo) * (1. - head), ch = under * smoothstep(-.1, .1, b.x), ft = smoothstep(.36, .30, b.y + wo) * step(.0, b.x) + smoothstep(.17, .12, b.y + wo) * step(b.x, .0) * (1. - tail), tp = tail * smoothstep(.45, .40, b.y + wo); c = mix(c, vec3(.80, .77, .72) * (.72 + .4 * r) * (.84 + .3 * cl), clamp(max(blz, max(mz, max(col, max(ch, max(ft, tp))))), 0., 1.)); c = mix(c, vec3(.02, .017, .018), nose * head); }`);
  swap('vec3 L = mix(vec3(.13, .19, .44), vec3(.42, .60, 1.25), up * up) * ao + vec3(.95, 1.2, 1.9) * key * key * mix(ao, 1., .3) * 1.05; vec3 s = c * L + vec3(.42, .62, 1.10) * rim', 'vec3 L = mix(vec3(.62, .68, .82), vec3(.52, .72, 1.12), up) * ao + vec3(2.5, 2.14, 1.7) * key * key * mix(ao, 1., .3); vec3 s = c * L + vec3(.30, .34, .42) * .35 * rim');
  swap('s += mix(vec3(2.6, 1.25, .12), vec3(2.4, 2.6, 2.9), uStarry) * smoothstep(.12, .42, eye) * uForm;', 's += vec3(.10, .045, .015) * smoothstep(.12, .42, eye);'); return s;
};
let ONE = null;
resting(() => { const it = ONE; ONE = null; return it && it.gl; });
export function theDog(bytes, any) { if (!bytes || MINE.off) return null; if (ONE && ONE.lost()) ONE = null; if (!ONE) try { ONE = openWolves(bytes, { lit: SUNLIT, show: MINE, cast: [1.5, 0.42] }); if (!ONE || (!any && noChip(ONE.gl))) { ONE = null; MINE.off = true; } } catch (e) { MINE.off = true; console.error(e); ONE = null; } return ONE; }
export const drawDog = (D, w, px, t) => D.draw([{ body: w.body, k: DOG.k, z: w.up / DOG.k, coat: COAT_, form: 1, hot: 0, lamps: [] }], px, t)[0];
