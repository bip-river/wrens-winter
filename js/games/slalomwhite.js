import { LAY as G } from './slalomwhitelay.js';
import { makeLand, sheet } from './slalomweight.js';
export { G as LAYOUT };

const { abs, min, max, sign, sqrt, hypot } = Math;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, r1 = v => Math.round(v * 10) / 10;
const co = t => (1 - Math.cos(Math.PI * clamp(t, 0, 1))) / 2, ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

export const GRAVEL = { skin: 1.2, touch: 2.5, fall: 18, over: 32, drag: 80, least: 26, spare: 80, keep: 0.86 };
export const THIN = { least: 0.62 }, RUSH = { per: 0.011, most: 0.15, last: 1.1 };

export const wander = (at, x) => 2.6 * Math.sin(x * 0.062 + at) + 1.4 * Math.sin(x * 0.15 + at * 1.7);
export function ribbonAt(r, y) {
  const P = r.pts; if (y < P[0][0] || y > P.at(-1)[0]) return null; let i = 1; while (i < P.length - 1 && y > P[i][0]) i++;
  const a = P[i - 1], b = P[i], t = (y - a[0]) / (b[0] - a[0]), k = co(t); return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
}
const [MAIN, ...THINS] = G.ribbons;
export function mainAt(y) { const q = ribbonAt(MAIN, y); if (!q) return null; const k = ss(13, 22, q[1]), l = k * (2.6 * Math.sin(y * 0.047 + 1) + 1.8 * Math.sin(y * 0.119 + 2)), r = k * (2.6 * Math.sin(y * 0.041 + 4) + 1.8 * Math.sin(y * 0.127)); return [q[0] + (r + l) / 2, q[1] + (r - l) / 2]; }
export function snowUnder(x, y) {
  const m = mainAt(y), d = m ? m[1] - abs(x - m[0]) : -99; let best = d, thick = 1;
  if (d < 0) for (const r of THINS) { const q = ribbonAt(r, y); if (!q) continue; const e = q[1] - abs(x - q[0]); if (e > best) { best = e; thick = lerp(r.thin[0], r.thin[1], clamp((y - r.from) / (r.pts.at(-1)[0] - r.from), 0, 1)); } }
  const t = bareTop(x, y); if (t > 0) best = min(best, -t); return [best, thick];
}
export function bareTop(x, y) { for (const [a, b, c, d] of G.tops) { if (y < min(a, c) - 5 || y > max(b, d) + 5) continue; const m = mainAt(y), u = (x - m[0]) / (2 * m[1]) + 0.5, t = ss(0.34, 0.66, u), by = wander(a, x), from = lerp(a, c, t) + by, to = lerp(b, d, t) + by; if (y > from && y < to) return min(y - from, to - y) + 0.01; } return 0; }
const rise = d => (d <= 0 ? 0 : d >= 1 ? 1 : d * d * (1.6 - 0.6 * d)), drop = d => (d <= 0 ? 1 : d >= 1 ? 0 : (1 - d) ** 1.5), round = d => (1 + Math.cos(Math.PI * clamp(d, 0, 1))) / 2;
const swell = (x, y) => { let z = 0; for (const [at, up, down, h, slant, soft] of G.crests) { const d = y - at - slant * (x - 50) - wander(at, x); if (d > -up && d < down) z += h * (soft ? round(d < 0 ? -d / up : d / down) : d < 0 ? rise(1 + d / up) : drop(d / down)); } return z; };
export const high = (() => { const n = 32, y0 = -80, rows = Math.ceil((G.end + 280) / 4), P = new Float32Array(n * rows); for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) P[j * n + i] = swell(-12 + 4 * i, y0 + 4 * j); return sheet({ P, n, x0: -12, y0, d: 4 }); })();
export const LAND = makeLand({ high, hop: 14 });

export function lay(S, P, L) {
  S.fast = (S.fast || 0) + (P.fast ?? 0);
  S.world = { kind: 'white', ev: [], snow: 'firm', top: 1, grip: 1, up: 0, load: 1, press: 0, on: 0, bare: 0, fell: -999, touched: 0, rush: 0, thick: 1, gray: -999, told: [] };
  G.parts.forEach(([id, name, y], k) => { L.part(id, name, y); G.gates.filter(g => g[1] > y && g[1] <= (G.parts[k + 1] ? G.parts[k + 1][2] : 1e9)).forEach(([x, gy, w]) => L.gate(x, gy - L.y, w)); });
  L.end = G.end - 60;
}

export const WAY = { look: 0.17, ahead: 1.5, up: 0.1 };
const flagged = y => G.gates.some(g => abs(g[1] - y) < 90);
const POINTS = [...G.gates.map(g => [g[1], g[0]]), ...G.tops.flatMap(([a, b, c, d, x]) => [[(b - a < d - c ? a : c) - 4, x], [(b - a < d - c ? a : c) + 28, x + (x > 50 ? 1 : -1)]]), ...MAIN.pts.filter(p => !flagged(p[0]) || (p[2] < 13 && !G.gates.some(g => abs(g[1] - p[0]) < 40))).map(p => [p[0], p[1]])].sort((a, b) => a[0] - b[0]);
export const AIMS = POINTS;
export function wayAt(y) { let k = POINTS.findIndex(p => p[0] > y); if (k < 0) return POINTS.at(-1)[1]; k = max(1, k); const p = POINTS[k - 1], q = POINTS[k], t = clamp((y - p[0]) / (q[0] - p[0]), 0, 1); return lerp(p[1], q[1], lerp(t, co(t), 0.75)); }
export const path = S => { const y = S.y + WAY.ahead + (S.speed || 50) * WAY.look; return wayAt(y) - WAY.up * LAND.pull(S.x, (S.y + y) / 2, S.speed); };

const say = (S, ...e) => S.world.ev.push([Math.round(S.time * 100) / 100, ...e]);
const calm = W => Object.assign(W, { up: 0, gz: null, vz: null, load: 1, press: 0, grip: 1, rush: 0 });
export function step(S, dt, ev = [], down = null) {
  const W = S.world; if (!S.started || S.ended) return;
  if (S.down > 0) { calm(W); W.top = 1; W.bare = 0; W.rose = S.time; W.py = null; return; }
  const n = ev.length, was = W.up; LAND.weigh(S, W, dt, ev); if (ev.length > n) say(S, 'down', r1(S.x), r1(S.y), r1(ev.at(-1).thump)); if (!was && W.up > 0 && S.speed > 40) say(S, 'crest', r1(S.x), r1(S.y));
  const z = high(S.x, S.y); W.rush = clamp(W.rush * Math.exp(-dt / RUSH.last) + max(0, (W.pz ?? z) - z) * RUSH.per, 0, RUSH.most); W.pz = z;
  const [d, thick] = snowUnder(S.x, S.y), y0 = W.py ?? S.y, off = d < -GRAVEL.skin; W.py = S.y; W.on = d;
  if (!off && thick < 0.5) W.gray = S.y;
  if (off && W.up <= 0.05) { if (gravel(S, W, dt, ev, down, S.y - y0)) return; } else W.bare = max(0, W.bare - (off ? 0 : 2) * (S.y - y0));
  W.thick += ((off ? W.thick : thick) - W.thick) * min(1, dt / 0.1);
  LAND.run(S, W, dt, lerp(THIN.least, 1, W.thick) * (1 + W.rush)); if (W.rush > 0.02 && W.up <= 0.05) S.speed += 40 * W.rush * dt;
}
function gravel(S, W, dt, ev, down, gone) {
  const was = W.bare; W.bare += gone; S.speed = max(min(S.speed, GRAVEL.least), S.speed - GRAVEL.drag * dt);
  if (was < GRAVEL.touch && W.bare >= GRAVEL.touch) { S.speed *= GRAVEL.keep; S.stumble = { at: S.time, side: sign(S.vx) || 1 }; S.flow = 0; W.touched++; ev.push({ wobble: true, scrape: true }); say(S, 'touch', r1(S.x), r1(S.y)); if (onTop(S.y)) why(S, ev, 'Cross where it’s shortest'); }
  if (W.bare < GRAVEL.fall || S.speed < GRAVEL.over || !down || S.y < W.fell + GRAVEL.spare) { const m = mainAt(S.y + 14); if (m && W.bare > GRAVEL.touch) S.vx += clamp((m[0] - S.x) * 4, -60, 60) * dt; return false; }
  say(S, 'fall', r1(S.x), r1(S.y)); W.fell = S.y; down(S, 'rock', null, null, null); ev.push({ fall: { kind: 'rock', x: S.x, y: S.y } }); why(S, ev, onTop(S.y) ? 'Cross where it’s shortest' : S.y - W.gray < 140 ? 'Gray snow runs out' : 'Stay on the snow'); toSnow(S); return true;
}
const onTop = y => G.tops.some(t => y > min(t[0], t[2]) - 4 && y < max(t[1], t[3]) + 8);
function why(S, ev, tell) { const T = S.world.told; if (T.includes(tell)) return; T.push(tell); ev.push({ tell }); }
function toSnow(S) {
  const f = S.fall; if (!f) return; let to = null;
  for (let y = f.y + 12; y < f.y + 110 && !to; y += 3) {
    const m = mainAt(y), l = m[0] - m[1] + 4, r = m[0] + m[1] - 4;
    for (const aside of [0, 4, -4, 8, -8, 12, -12]) { const x = clamp(clamp(f.x, l, r) + aside, l, r); if (snowUnder(x, y)[0] > 2 && abs(x - f.x) < 0.8 * (y - f.y) && free(f, x, y)) { to = [x, y]; break; } }
  }
  if (!to) { const y = f.y + 60, m = mainAt(y); to = [clamp(f.x, m[0] - m[1] + 4, m[0] + m[1] - 4), y]; }
  const [x, y] = to, t = clamp(hypot(x - f.x, y - f.y) / 46, 0.6, 1.8); f.dist = y - f.y; f.dx = (x - f.x) / f.dist; f.slant = 0; S.rise = x; S.down += t - f.t; f.t = t; if (S.grooves) S.grooves = S.grooves.filter(q => q.f !== f);
}
const free = (f, x, y) => !G.gates.some(([gx, gy, w]) => gy > f.y - 2 && gy < y + 11 && [-w / 2, w / 2].some(p => abs(gx + p - lerp(f.x, x, clamp((gy - f.y) / (y - f.y), 0, 1))) < (gy > y - 9 ? 9 : 4)));
export const wet = LAND.off, carried = LAND.up, nearer = S => 0.6 * LAND.up(S), knees = LAND.knees;
const stony = S => { if (S.world.up > 0.05 && !(S.down > 0)) return false; const [d, thick] = snowUnder(S.x, S.y); return d < -GRAVEL.skin || thick < 0.35 || bareTop(S.x, S.y) > 0 || bareTop(S.x, S.y + 1.5) > 0; };
export const bare = stony, green = stony;
export const muffled = () => false;
const SPLITS = [[560, 800], [1105, 1325], [1625, 1985]];
export const led = (S, y) => SPLITS.some(([a, b]) => y > a && y < b) || S.world.on < -GRAVEL.skin || S.world.thick < 0.5;
export const gaps = (S, y0, y1) => SPLITS.some(([a, b]) => y1 > a && y0 < b) || G.tops.some(t => y1 > min(t[0], t[2]) - 6 && y0 < max(t[1], t[3]) + 14);
export function words(S, g) {
  const y = S.y, at = g && { x: g.x, y: g.y };
  if (SPLITS.some(([a, b]) => y > a - 120 && y < b - 60)) return ['White snow goes through. Gray snow runs out.', at];
  if (y > 2314 && y < 2850) return ['No flags here. Turn where the snow turns.', at];
  if (G.tops.some(t => y > t[0] - 150 && y < max(t[1], t[3]))) return ['Go over where the bare ground is shortest, and you float across it.', at];
  return null;
}
export function afresh(S) { calm(S.world); Object.assign(S.world, { py: S.y, pz: null, bare: 0, fell: -999, thick: 1, gray: -999, told: [] }); }
export const spot = () => 3510;
export const WAIT = 2600;
export const scraped = S => S.world.ev.filter(e => e[1] === 'touch').map(e => ({ k: 'stone', x: e[2], y: e[3] }));
