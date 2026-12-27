import { PICS, LAY as G } from './slalomfloelay.js';
export { G as LAYOUT, PICS };

const { abs, min, max, sign, sqrt, hypot, sin, cos, atan2, PI } = Math, TAU = 2 * PI;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, r1 = v => Math.round(v * 10) / 10;
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const say = (S, ...e) => S.world.ev.push([Math.round(S.time * 100) / 100, ...e]);

export const PACE = { up: 26, down: 40, across: 0.9, late: 1.1, plates: [74, 82], cracks: 84, home: 84 };

export const SWELL = { len: 160, v: 70, high: 8.5, first: -52, pace: 54, front: 24.4, back: 18, late: 2.4, up: 44, down: 50 };
export const swellAt = y => ss(G.swell[0], G.swell[0] + 40, y) * ss(G.swell[1], G.swell[1] - 150, y);
export const slantAt = y => { const s = G.slant; let i = 1; while (i < s.length - 1 && y > s[i][0]) i++; return lerp(s[i - 1][1], s[i][1], ss(s[i - 1][0], s[i][0], y)); };
export const phaseAt = (x, y, t) => { const p = (y - slantAt(y) * (x - 50) - SWELL.first - SWELL.v * t) / SWELL.len; return p - Math.floor(p); };
export const swellHigh = (x, y, t) => SWELL.high * swellAt(y) * cos(TAU * phaseAt(x, y, t));

export const PLATE = { lean: 0.0016, most: 0.085, free: 1.55, calm: 0.36, slow: [46, 28], deep: 1.1, drag: 70, draw: 0 };
export const PLATES = G.plates.map(([y0, y1, quick, lean, mid], k) => ({ k, y0, y1, quick, lean, mid: mid ?? 50 }));
export const seamAt = (k, x) => { const s = G.seams[k]; return s ? s[0] + s[1] * (x - 50) : null; };
export const plateAt = (x, y) => { if (y < seamAt(0, x)) return -1; for (let k = 0; k < PLATES.length; k++) if (y < seamAt(k + 1, x)) return k; return -1; };
export const deepAt = (S, k, x) => (x - PLATES[k].mid) * S.world.tip[k] - PLATE.free;
function tipping(S, W, dt, on) {
  for (const p of PLATES) {
    if (p.k !== on && !W.tip[p.k] && !W.tv[p.k]) continue;
    const to = p.k === on && !(S.down > 0) ? clamp((S.x - p.mid) * PLATE.lean * p.lean, -PLATE.most, PLATE.most) : 0, q = p.quick;
    W.tv[p.k] += (q * q * (to - W.tip[p.k]) - 2 * PLATE.calm * q * W.tv[p.k]) * dt; W.tip[p.k] = clamp(W.tip[p.k] + W.tv[p.k] * dt, -PLATE.most * 1.3, PLATE.most * 1.3);
    if (p.k !== on && abs(W.tip[p.k]) < 1e-5 && abs(W.tv[p.k]) < 1e-5) W.tip[p.k] = W.tv[p.k] = 0;
  }
}

export const CRACK = { square: 25, brush: 13, cost: 0.24, least: 36, push: 5, past: 8, spare: 60 };
export const crackY = (c, x) => c[0] + c[1] * (x - 50);
const DEG = 180 / PI;
export const offSquare = (c, vx, v) => (atan2(vx, v) + atan2(c[1], 1)) * DEG;

export function lay(S, P, L) {
  S.fast = (S.fast || 0) + (P.fast ?? 0);
  S.world = { kind: 'floe', ev: [], snow: 'firm', top: 1, grip: 1, drive: 1, named: { x: 50 }, at: 'swell', v: 40, ph: 0, front: 0, off: 0, rode: 0, on: -1, tip: PLATES.map(() => 0), tv: PLATES.map(() => 0), deep: -9, wet: 0, soaked: 0, crossed: 0, slips: 0, fell: -999, was: 0, side: 0 };
  G.parts.forEach(([id, name, y], k) => { L.part(id, name, y); G.gates.filter(g => g[1] > y && g[1] <= (G.parts[k + 1] ? G.parts[k + 1][2] : 1e9)).forEach(([x, gy, w]) => L.gate(x, gy - L.y, w)); });
}
const pace = (W, S, dt, want, up, down, late = PACE.late) => { W.v = max(W.v, 18); W.v += clamp(want - W.v, -down * dt, up * dt); if (S.pivot > 0.05) W.v *= 1 - late * S.pivot * dt; S.speed = sqrt(max(196, W.v * W.v - PACE.across * S.vx * S.vx)); };

export function step(S, dt, ev = [], down = null) {
  const W = S.world; if (!S.started || S.ended) return;
  const k = plateAt(S.x, S.y); tipping(S, W, dt, k);
  if (S.down > 0) { W.v = 26; W.fell = max(W.fell, S.y); W.was = S.y; W.deep = -9; W.wet = 0; W.on = k; return; }
  for (const e of ev) if (e.pole && !e.fall) W.v *= 0.9;
  if (S.y < G.swell[1]) {
    W.at = 'swell'; const e = swellAt(S.y); W.ph = phaseAt(S.x, S.y, S.time); W.front = sin(TAU * W.ph) * e;
    const lost = W.ph > 0.5 && e > 0.5; if (lost && !W.lost && S.time > 2) say(S, 'lost', r1(S.x), r1(S.y)); if (!lost && W.lost) say(S, 'caught', r1(S.x), r1(S.y)); W.lost = lost ? 1 : 0; if (lost) W.off += dt; else W.rode += dt;
    pace(W, S, dt, lerp(PACE.plates[0], SWELL.pace, e) + W.front * (W.front > 0 ? SWELL.front : SWELL.back), SWELL.up, SWELL.down, SWELL.late);
  } else if (k >= 0) {
    W.at = 'plates'; W.deep = deepAt(S, k, S.x); const wet = ss(0, PLATE.deep, W.deep); if (wet > 0.05 && !(W.wet > 0.05)) say(S, 'wet', r1(S.x), r1(S.y), k); if (wet > 0.05) W.soaked += dt; W.wet = wet;
    const dry = lerp(...PACE.plates, k / (PLATES.length - 1)); pace(W, S, dt, W.deep > 0 ? lerp(PLATE.slow[0], PLATE.slow[1], wet) : dry, PACE.up, W.deep > 0 ? PLATE.drag * (0.3 + 0.7 * wet) : PACE.down);
    if (k !== W.on) { if (W.on >= 0 || k === 0) say(S, 'over', r1(S.x), r1(S.y), k); }
  } else { W.at = S.y < G.home ? 'cracks' : 'home'; W.wet = 0; W.deep = -9; pace(W, S, dt, S.y < G.home ? PACE.cracks : PACE.home, PACE.up, PACE.down); }
  W.on = k; crossing(S, W, ev, down); W.was = S.y;
}
function crossing(S, W, ev, down) {
  while (W.crossed < G.cracks.length) {
    const c = G.cracks[W.crossed], y = crackY(c, S.x); if (S.y < y) return; W.crossed++; if (S.y > y + 12) continue;
    const off = offSquare(c, S.vx, S.speed), how = abs(off);
    if (how <= CRACK.square) { say(S, 'reach', r1(S.x), r1(y), W.crossed - 1, r1(off)); W.v += CRACK.push; continue; }
    W.slips++; if (how <= CRACK.square + CRACK.brush || S.y < W.fell + CRACK.spare || !down) { say(S, 'catch', r1(S.x), r1(y), W.crossed - 1, r1(off)); const q = 1 - CRACK.cost, slow = min(S.speed, max(S.speed * q, CRACK.least)); S.vx *= q; S.speed = slow; W.v = min(W.v, hypot(slow, sqrt(PACE.across) * S.vx)); S.stumble = { at: S.time, side: sign(off) }; ev.push({ wobble: true }); continue; }
    W.fell = S.y; W.fellAt = S.time; W.v = 26; say(S, 'drop', r1(S.x), r1(y), W.crossed - 1, r1(off)); down(S, 'floe', { x: S.x, y: y - 1 }, null, null); clear(S, c); ev.push({ fall: { kind: 'floe', x: S.x, y: S.y } }); return;
  }
}
function clear(S, c) {
  const f = S.fall, g = S.gates[S.next], room = (g ? g.y - 4 : G.home) - S.y; if (!f) return; const near = CRACK.past + c[2] / 2, over = (x, y) => y - crackY(c, x) - near * hypot(1, c[1]);
  f.dx = clamp(f.dx, -0.3, 0.3); const n = G.cracks[S.world.crossed], short = d => n && S.y + d > crackY(n, S.x + f.dx * d) - near;
  let d = max(f.dist, near); while (d < room && over(S.x + f.dx * d, S.y + d) < 0) d += 0.5; d = min(d, room); while (d > near && short(d)) d -= 0.5;
  S.down += (2 * (d - f.dist)) / f.v; f.dist = d; f.t = (2 * d) / f.v; f.own = null; f.slant = 0; const s = S.grooves && S.grooves.at(-1); if (s && s.f === f) { s.x1 = S.x + f.dx * d; s.y1 = S.y + d; }
  const x0 = S.x + f.dx * d, y0 = S.y + d; let to = clamp(wayAt(y0 + 6), 10, 90); while (abs(to - x0) > 1 && (over(to, y0) < -CRACK.past / 2 || (n && y0 > crackY(n, to) - near))) to += sign(x0 - to); S.rise = to;
}
export const CRACKS = G.cracks.length, caught = S => S.world.ev.filter(e => e[1] === 'catch' || e[1] === 'drop').map(e => ({ k: 'crack', x: e[2], y: e[3] }));
export const knees = () => null;

export const WAY = { ahead: 4, lead: 0.17 };
export function wayAt(y) {
  const P = G.way; let k = P.findIndex(p => p[0] > y); if (k < 0) return P.at(-1)[1]; if (k === 0) return P[0][1];
  const [ya, xa, ma] = P[k - 1], [yb, xb, mb] = P[k], h = yb - ya, t = (y - ya) / h, u = 1 - t; return u * u * (1 + 2 * t) * xa + t * u * u * h * ma + t * t * (3 - 2 * t) * xb - t * t * u * h * mb;
}
export const path = S => wayAt(S.y + WAY.ahead + (S.speed || 50) * WAY.lead);
export const WAIT = 2600;
export function afresh(S) { const W = S.world; Object.assign(W, { v: max(44, S.speed || 0), tip: PLATES.map(() => 0), tv: PLATES.map(() => 0), was: S.y, on: plateAt(S.x, S.y), crossed: G.cracks.filter(c => crackY(c, S.x) < S.y).length }); }
export function words(S, g) {
  const at = g && { x: g.x, y: g.y }, y = g ? g.y : S.y;
  if (y < G.swell[1]) return ['Stay on the sunny front of the wave. Hard turns let it go by.', at];
  if (plateAt(50, y) >= 0) return ['The ice tips to your side. Get out to the flags and back before the water comes.', at];
  if (y < G.home) return ['Cross each crack head-on: turn to face it.', at];
  return null;
}
export const spot = () => G.plates[3][0];
