import { PICS, GATES, LAY as G } from './slalomduneslay.js';
import { HERDS, herdStep, meets, newHerd, placed } from './slalomcamels.js';
import { makeLand } from './slalomweight.js';
export { G as LAYOUT, PICS, GATES };

const { abs, min, max, sign, exp, hypot } = Math;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const co = t => (1 - Math.cos(Math.PI * clamp(t, 0, 1))) / 2, r1 = v => Math.round(v * 10) / 10;

export const WAKE = { hard: 200, after: 16, kick: 70, for: 0.55 };
export const POUR = { v: 186, soon: 0.5, free: 1.05, edge: 3.5, keep: 0.55, aside: 46 };
export const RIPPLE = { from: 130, full: 0.38, settle: 0.4, long: 92, above: 12, keep: 0.8 };
export const RUN = { crust: 1.28, ripple: 1.18, loose: 0.8, sand: 0.52, heap: 0.62, push: 22 };
export const DRIFTS = G.drifts.length, SHEETS = G.sheets.length;

const LD = G.land, steep = (A, i, j) => { const c = A.charCodeAt(j * LD.n + i); return ((c > 92 ? c - 49 : c - 48) - 36) / 36; }, ROWS = LD ? LD.gx.length / LD.n : 0;
export function slopeAt(x, y) {
  if (!LD) return [0, 0]; const u = clamp(x / LD.dx, 0, LD.n - 1.001), w = clamp((y - LD.y0) / LD.dy, 0, ROWS - 1.001), i = Math.floor(u), j = Math.floor(w), a = u - i, b = w - j;
  const f = A => lerp(lerp(steep(A, i, j), steep(A, i + 1, j), a), lerp(steep(A, i, j + 1), steep(A, i + 1, j + 1), a), b); return [f(LD.gx), f(LD.gy)];
}
const H = G.high, HIGH = H ? H.s.length / H.n : 0; let Z = null;
function points() { if (Z) return Z; Z = new Float32Array(H.n * HIGH); const at = i => { const c = H.s.charCodeAt(i); return ((c > 92 ? c - 36 : c - 35) - 44) * H.q; }; for (let j = 0; j < HIGH; j++) for (let i = 0; i < H.n; i++) Z[j * H.n + i] = (j ? Z[(j - 1) * H.n + i] : 0) + at(j * H.n + i); return Z; }
const flat = (t, w) => { const s = 1 - t; w[0] = s * s * s / 6; w[1] = (3 * t * t * t - 6 * t * t + 4) / 6; w[2] = (3 * s * s * s - 6 * s * s + 4) / 6; w[3] = t * t * t / 6; }, U = [0, 0, 0, 0], V = [0, 0, 0, 0];
export function highAt(x, y) {
  if (!H) return 0; const P = points(), u = clamp((x - H.x0) / H.dx, 1, H.n - 2.001), v = clamp((y - H.y0) / H.dy, 1, HIGH - 2.001), i = Math.floor(u), j = Math.floor(v); let s = 0; flat(u - i, U); flat(v - j, V);
  for (let b = 0; b < 4; b++) { const r = (j + b - 1) * H.n + i - 1; s += V[b] * (U[0] * P[r] + U[1] * P[r + 1] + U[2] * P[r + 2] + U[3] * P[r + 3]); } return s;
}
const LAND = makeLand({ high: highAt, slope: slopeAt });
export const LANDS = LAND.K, pullAt = LAND.pull;
export function wayOf(k, y) {
  const W = G.drifts[k].way; if (y <= W[0][0]) return [W[0][1], W[0][2]];
  for (let i = 1; i < W.length; i++) if (y < W[i][0]) { const t = co((y - W[i - 1][0]) / (W[i][0] - W[i - 1][0])); return [lerp(W[i - 1][1], W[i][1], t), lerp(W[i - 1][2], W[i][2], t)]; }
  return [W.at(-1)[1], W.at(-1)[2]];
}
export const crown = (k, x, y, m = 0) => { const d = G.drifts[k]; return hypot((x - d.x) / (d.a + m), y < d.y ? (y - d.y) / (d.b + m) : (y - d.y) / (d.f + m)); };
export const run = (k, t) => (t <= 0 ? 0 : (G.drifts[k].v || POUR.v) * (t - POUR.soon * (1 - exp(-t / POUR.soon))));
export const frontAt = (k, t) => { const d = G.drifts[k]; return min(d.y + d.f + run(k, t), d.rest[1]); };
export const tailAt = (k, t) => { const d = G.drifts[k]; return min(d.y - d.b + run(k, t - d.d) + (d.b + d.f) * clamp(t / d.d, 0, 1), d.rest[0]); };
export function pourAt(k, x, y, t) {
  const d = G.drifts[k], top = d.y - d.b; if (y < top - 2 || y > d.way.at(-1)[0]) return null;
  const [m, h] = wayOf(k, y), on = y < d.y + d.f ? crown(k, x, y) < 1 || (y > d.way[0][0] && abs(x - m) < h) : abs(x - m) < h; if (!on) return null;
  if (t == null) return y > d.rest[0] ? null : 'loose';
  if (y > frontAt(k, t)) return y > d.rest[0] ? null : 'loose';
  if (d.lane && y > d.rest[0] - 40 && abs(x - 50) < d.lane) return 'crust';
  if (y > tailAt(k, t)) return tailAt(k, t) >= d.rest[0] - 0.5 ? 'heap' : 'moving';
  return 'crust';
}
export const sheetAt = (x, y) => G.sheets.findIndex(([a, b, l, r]) => y > a && y < b && x > l && x < r);
export const sandAt = (x, y) => !!((G.bare[Math.floor(y / 5)] || 0) >> (19 - clamp(Math.floor(x / 5), 0, 19)) & 1);
const slidAt = (W, i, y) => { const q = W.gone[i]; return !!q && y > q[1] && y < q[2]; };
export function underAt(S, x, y) {
  const W = S.world; if (sandAt(x, y)) return 'sand';
  const i = sheetAt(x, y); if (i >= 0) return slidAt(W, i, y) ? 'sand' : 'ripple';
  let on = null; for (let k = 0; k < DRIFTS; k++) { const q = pourAt(k, x, y, W.woke[k] == null ? null : S.time - W.woke[k]); if (q && (!on || q === 'moving' || (q === 'crust' && on === 'loose'))) on = q; }
  return on;
}

export function lay(S, P, L) {
  S.fast = (S.fast || 0) + (P.fast ?? 0);
  S.world = { kind: 'dunes', ev: [], top: 1, snow: 'firm', on: null, woke: G.drifts.map(() => null), swept: G.drifts.map(() => 0), gone: G.sheets.map(() => null), kept: G.sheets.map(() => 0), slept: G.sheets.map(() => 0), crack: 0, sheet: -1, camels: newHerd(), n: 0, up: 0, load: 1, press: 0, grip: 1 };
  const put = q => L.gate(q.x, q.y - L.y, q.w);
  G.parts.forEach(([id, name, y], k) => { L.part(id, name, y); G.gates.filter(g => g.y > y && g.y <= (G.parts[k + 1] ? G.parts[k + 1][2] : 1e9)).forEach(put); });
}

export const WAY = { look: 0.16, ahead: 1.5, up: 0.12, back: 0.2 };
export function wayAt(y) { const u = clamp(y / G.st, 0, G.line.length - 2.001), k = Math.floor(u), t = u - k, L = G.line, a = L[max(0, k - 1)], b = L[k], c = L[k + 1], d = L[min(L.length - 1, k + 2)]; return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))); }
export const path = S => { const y = S.y + WAY.ahead + (S.speed || 50) * WAY.look; return wayAt(y) - WAY.up * pullAt(S.x, (S.y + y) / 2, S.speed) + WAY.back * (wayAt(S.y) - S.x); };

const say = (S, ...e) => S.world.ev.push([r1(S.time * 100) / 100, ...e]);
const stumble = (S, side, ev) => { S.stumble = { at: S.time, side }; S.flow = 0; ev.push({ wobble: true, scrape: true }); };
const shove = (S, m) => { S.x = clamp(S.x + m, 4, 96); S.tx = clamp(S.tx + m, 4, 96); S.carry = (S.carry || 0) + m; };
export function step(S, dt, ev = [], down = null) {
  const W = S.world, told = (...e) => say(S, ...e); if (!S.started || S.ended) return; herdStep(S, dt, told, W.woke.at(-1) == null ? 0 : frontAt(DRIFTS - 1, S.time - W.woke.at(-1))); meets(S, dt, ev, down, told, wayAt);
  if (S.down > 0) { W.py = S.y; W.top = 1; Object.assign(W, { up: 0, gz: null, load: 1, press: 0, grip: 1 }); return; }
  const was = W.up, n = ev.length; LAND.weigh(S, W, dt, ev, G.drifts.some((d, k) => W.woke[k] == null && crown(k, S.x, min(S.y, d.y), 3) < 1 && S.y < d.y + d.f + WAKE.after));
  if (ev.length > n) told('down', r1(S.x), r1(S.y), r1(ev.at(-1).thump)); if (!was && W.up > 0 && S.speed > 40) told('crest', r1(S.x), r1(S.y));
  const y0 = W.py ?? S.y, turn = S.turnA || 0; W.py = S.y;
  for (let k = 0; k < DRIFTS; k++) {
    const d = G.drifts[k]; if (W.woke[k] == null && S.y > d.y - d.b && S.y < d.y + d.f + WAKE.after && crown(k, S.x, min(S.y, d.y), 3) < 1 && turn > (d.hard || WAKE.hard)) { W.woke[k] = S.time; say(S, 'wake', k, r1(S.x), r1(S.y)); W.n++; ev.push({ tick: 'dune' }); }
    if (W.woke[k] == null && y0 < d.y + d.f + WAKE.after && S.y >= d.y + d.f + WAKE.after) say(S, 'left', k, r1(S.x), r1(S.y));
  }
  const on = underAt(S, S.x, S.y);
  if (on === 'moving') for (let k = 0; k < DRIFTS; k++) {
    if (W.woke[k] == null || S.time - W.woke[k] < POUR.free || pourAt(k, S.x, S.y, S.time - W.woke[k]) !== 'moving') continue;
    const [m, h] = wayOf(k, S.y), side = S.x < m ? -1 : 1; if (abs(S.x - m) > h - POUR.edge) continue;
    if (!W.swept[k]) { W.swept[k] = 1; S.speed *= POUR.keep; stumble(S, side, ev); say(S, 'swept', k, r1(S.x), r1(S.y)); }
    shove(S, side * POUR.aside * dt);
  }
  const i = sheetAt(S.x, S.y), sh = G.sheets.findIndex(([a, b]) => y0 < b && S.y >= b);
  if (i !== W.sheet) { if (i >= 0) { W.crack = 0; say(S, 'on', i, r1(S.x), r1(S.y)); } W.sheet = i; }
  if (on === 'ripple') {
    W.kept[i] += S.y - y0; const was = W.crack;
    W.crack = max(0, W.crack + (turn > RIPPLE.from ? (turn - RIPPLE.from) / 100 / RIPPLE.full : -RIPPLE.settle) * dt);
    for (const at of [0.3, 0.65]) if (was < at && W.crack >= at) say(S, 'crack', i, r1(S.x), r1(S.y), at);
    if (W.crack >= 1) { W.crack = 0; const old = W.gone[i], from = max(G.sheets[i][0], S.y - RIPPLE.above); W.gone[i] = [S.time, old ? old[1] : from, min(G.sheets[i][1], S.y + RIPPLE.long), from]; S.speed *= RIPPLE.keep; stumble(S, sign(S.vx) || 1, ev); say(S, 'gone', i, r1(S.x), r1(S.y)); }
  } else W.crack = max(0, W.crack - RIPPLE.settle * dt);
  if (sh >= 0 && !W.gone[sh] && W.kept[sh] > 0.6 * (G.sheets[sh][1] - G.sheets[sh][0])) { W.slept[sh] = 1; W.n++; say(S, 'slept', sh, r1(S.x), r1(S.y)); ev.push({ tick: 'dune' }); }
  if (on !== W.on) { say(S, 'under', on, r1(S.x), r1(S.y)); W.on = on; }
  const to = on === 'loose' && G.drifts.some((d, k) => crown(k, S.x, S.y) < 1) ? 1 : on === 'crust' ? RUN.crust : on === 'ripple' ? RUN.ripple : on === 'loose' ? RUN.loose : on === 'sand' ? RUN.sand : on === 'heap' || on === 'moving' ? RUN.heap : 1;
  LAND.run(S, W, dt, to); if (W.up <= 0.05 && (on === 'crust' || on === 'ripple')) S.speed += RUN.push * dt;
  if (W.woke.some(t => t != null && S.time - t < WAKE.for)) S.speed += WAKE.kick * dt;
}
export const wet = LAND.off, carried = LAND.up, nearer = S => 0.6 * LAND.up(S), knees = LAND.knees;

export const mixes = (S, r) => { const W = S.world; [W.back, W.herd] = r.of(HERDS); W.camels = newHerd(W.herd, W.back); };
export function afresh(S) { Object.assign(S.world, { up: 0, gz: null, vz: null, load: 1, press: 0, grip: 1, py: S.y, crack: 0, sheet: -1, on: null }); G.drifts.forEach((d, k) => { if (S.y > d.y + d.f) S.world.woke[k] = -60; }); placed(S); }
export const muffled = S => S.world.on === 'ripple';
export function words(S, g) {
  const y = g ? g.y : S.y, d = G.drifts.findIndex(q => y > q.y - q.b - 30 && y < q.y + q.f + 10), i = sheetAt(50, y);
  const at = g && { x: g.x, y: g.y };
  if (d >= 0 && S.world.woke[d] == null) return ['Turn hard on the fat drift, and it slides away.', at];
  return i >= 0 ? ['Turn softly here, so the thin snow holds.', at] : null;
}
export const slipped = S => [...G.drifts.map((d, i) => ({ k: 'drift', x: d.x, y: d.y - 40, off: S.world.woke[i] == null && S.y > d.y + d.f })), ...G.sheets.map((q, i) => ({ k: 'ripple', x: wayAt(q[0]), y: q[0] - 20, off: !S.world.slept[i] && S.y > q[1] }))].filter(q => q.off).map(({ k, x, y }) => ({ k, x, y })).concat(S.world.ev.filter(e => e[1] === 'bump' && e[3] < 2).map(e => ({ k: 'camel', x: e[6], y: e[7] })));
export const bumped = S => S.world.ev.filter(e => e[1] === 'bump').length;
export const spot = () => G.gates.filter(g => g.y < G.drifts.at(-1).y - 60).at(-1).y + 1;
export const tally = (S, most) => { const n = S.world.woke.filter(t => t != null).length; return { label: 'Drifts woken', n, text: `${n} of ${DRIFTS}`, best: most > n ? `${most} of ${DRIFTS}` : '' }; };
export const WAIT = 2600;
