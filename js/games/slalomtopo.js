
import { bankFoot } from './slalombank.js';

export const EDGES = { margin: 9, wander: 14, deep: 26, rows: 6, birch: 1, rocks: 1, floor: 1, soft: 1 };
export const setEdges = o => { Object.assign(EDGES, o); GEN.n++; return EDGES; };
export const GEN = { n: 0 };

const WIDE = 100;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const smooth = t => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const n1 = (x, sd) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return (hash(i * 1.37 + sd * 7.1) * (1 - u) + hash((i + 1) * 1.37 + sd * 7.1) * u) * 2 - 1; };

export const laid = S => !!S && ((S.mode === 'course' && S.course >= 1) || S.mode === 'daily');
const seedOf = S => (S.mode === 'daily' ? ((S.day | 0) % 9973) * 0.913 + 50 : S.course);

function spanAt(S, y, path) {
  let lo = Infinity, hi = -Infinity;
  const take = (a, b) => { if (a < lo) lo = a; if (b > hi) hi = b; };
  if (path) for (let j = Math.max(0, Math.floor((y - 14 - path.y0) / 2)); j <= Math.min(path.n - 1, Math.ceil((y + 14 - path.y0) / 2)); j++) if (path.lo[j] < Infinity) take(path.lo[j] - 3, path.hi[j] + 3);
  const gs = S.gates;
  for (const g of gs) {
    if (Math.abs(g.y - y) > 46) continue;
    const half = (g.w || 0) / 2 + 1;
    if (g.kind === 'single') take(g.pole - 2, g.pole + 2);
    else take(g.x - half, g.x + half);
    for (const a of [g.alt, g.alt2]) if (a) take(a.x - a.w / 2 - 1, a.x + a.w / 2 + 1);
    for (const a of [g.in, g.out]) if (a) take(a.x - 2, a.x + 2);
  }
  for (let i = 0; i + 1 < gs.length; i++) {
    const a = gs[i], b = gs[i + 1];
    if (y < a.y - 6 || y > b.y + 6) continue;
    const u = clamp((y - a.y) / ((b.y - a.y) || 1), 0, 1), x = a.x + (b.x - a.x) * u;
    take(x - 3, x + 3);
    for (const [p, q] of [[a.alt, b], [a, b.alt], [a.alt2, b], [a, b.alt2]]) if (p && q) { const xx = p.x + (q.x - p.x) * u; take(xx - 3, xx + 3); }
  }
  for (const p of S.patches || []) if (Math.abs(p.y - y) < (p.ry || 8) + 14) take(p.x - (p.rx || 8) - 3, p.x + (p.rx || 8) + 3);
  for (const r of S.ramps || []) {
    if (y > r.y - 50 && y < r.y + 8) take(r.x - (r.half || 5) - 4, r.x + (r.half || 5) + 4);
    const z = r.zone; if (z && Math.abs(z.y - y) < (z.ry || 6) + 14) take(z.x - (z.rx || 8) - 4, z.x + (z.rx || 8) + 4);
  }
  for (const r of S.roofs || []) if (y > r.y0 - r.drift - 16 && y < r.y1 + r.fly + 10) take(r.x - r.half - 7, r.x + r.half + 7);
  for (const b of S.banks || []) if (y > b.y0 - 8 && y < b.y1 + 8) { const f = bankFoot(b, y); take(Math.min(f - 5 * b.side, f + (b.wide + 12) * b.side), Math.max(f - 5 * b.side, f + (b.wide + 12) * b.side)); }
  for (const b of S.stands || []) if (y > b.y0 - 8 && y < b.y1 + 60) b.side < 0 ? take(-4, 20) : take(80, 104);
  for (const o of S.obs || []) if (o.kind === 'tower' && Math.abs(o.y - y) < 30) take(o.x - 8, o.x + 8);
  if (lo === Infinity) {
    const g = y < gs[0].y ? gs[0] : gs[gs.length - 1];
    lo = g.x - 18; hi = g.x + 18;
  }
  return [lo, hi];
}
function busyAt(S, y) {
  for (const c of S.creeks || []) if (Math.abs(c.y - y) < 22) return true;
  for (const c of S.cornices || []) if (y > c.y - 10 && y < (c.clear || c.y + 20) + 12) return true;
  for (const r of S.ridges || []) if (y > r.y0 - 12 && y < r.y1 + 12) return true;
  for (const p of S.ponds || []) if (y > p.y0 - 12 && y < p.y1 + 12) return true;
  for (const l of S.lakes || []) if (y > l.y0 - 12 && y < l.y1 + 12) return true;
  for (const c of S.chutes || []) if (y > (c.y0 ?? c.y) - 14 && y < (c.y1 ?? c.y) + 14) return true;
  for (const c of S.crests || []) if (Math.abs(c.y - y) < 26) return true;
  for (const l of S.lifts || []) if (l.whole ? l.bottom != null && Math.abs(y - l.bottom) < 34 : y > l.y0 - 10 && y < l.y1 + 10) return true;
  return false;
}
const EDGE_MEMO = new WeakMap(), PATHS = new WeakMap();
let SKI = null;
function pathOf(S) {
  if (PATHS.has(S)) return PATHS.get(S);
  if (!SKI) return null;
  const T = structuredClone(S), P = newPath(S);
  for (let i = 0; i < 60 * 240 && !T.ended; i++) { SKI.steer(T, SKI.follow(T)); SKI.step(T, 1 / 60); addPath(P, T); }
  PATHS.set(S, P);
  return P;
}
export function newPath(S) {
  const y0 = -40, n = Math.ceil(((S.finish || 2000) + 100 - y0) / 2) + 1;
  return { y0, n, lo: new Float32Array(n).fill(Infinity), hi: new Float32Array(n).fill(-Infinity) };
}
export function addPath(P, T) {
  const j = Math.round((T.y - P.y0) / 2);
  if (j >= 0 && j < P.n) { P.lo[j] = Math.min(P.lo[j], T.x); P.hi[j] = Math.max(P.hi[j], T.x); }
}
export function edgeLines(S) {
  if (!laid(S) || !S.gates || !S.gates.length) return null;
  let E = EDGE_MEMO.get(S);
  if (E && E.gen === GEN.n) return E;
  const sd = seedOf(S) * 7.31 + 2, step = 2;
  const y0 = -80, y1 = (S.finish || S.gates[S.gates.length - 1].y + 40) + 60, n = Math.ceil((y1 - y0) / step) + 1;
  const L = new Float32Array(n), R = new Float32Array(n), OUT = 20, path = pathOf(S);
  for (let i = 0; i < n; i++) {
    const y = y0 + i * step;
    if (busyAt(S, y)) { L[i] = -OUT; R[i] = WIDE + OUT; continue; }
    const [lo, hi] = spanAt(S, y, path);
    const wl = EDGES.wander * (0.5 + 0.5 * n1(y / 70, sd)), wr = EDGES.wander * (0.5 + 0.5 * n1(y / 70, sd + 3));
    L[i] = Math.min(EDGES.deep, lo - EDGES.margin - wl); R[i] = Math.max(WIDE - EDGES.deep, hi + EDGES.margin + wr);
    for (const w of S.powders || []) if (y > w.y0 + (w.lip ? 34 : -20) && y < w.y1 + 10) { L[i] = Math.min(L[i], 1 - wl * 0.7); R[i] = Math.max(R[i], WIDE - 1 + wr * 0.7); }
    for (const c of S.canyons || []) if (y > c.y1 - 20) { const k = 1 - smooth((y - c.y1 - 60) / 170); L[i] += (Math.min(L[i], -8) - L[i]) * k; R[i] += (Math.max(R[i], WIDE + 8) - R[i]) * k; }
    for (const h of S.herds || []) { const k = smooth((y - h.y0 + 100) / 80) * smooth((h.y1 + 240 - y) / 80); if (k > 0) { L[i] += (Math.min(L[i], 1 - wl * 0.8) - L[i]) * k; R[i] += (Math.max(R[i], WIDE - 1 + wr * 0.8) - R[i]) * k; } }
    for (const p of S.pipes || []) if (y > p.y0 - 24 && y < p.y1 + 20) { L[i] = Math.min(L[i], p.x - p.half - 10 - wl * 0.5); R[i] = Math.max(R[i], p.x + p.half + 10 + wr * 0.5); }
  }
  finishArea(S, y0, step, n, L, R);
  const mn = (A, sgn) => { const B = new Float32Array(n), r = Math.round(24 / step); for (let i = 0; i < n; i++) { let v = A[i]; for (let j = Math.max(0, i - r); j <= Math.min(n - 1, i + r); j++) v = sgn < 0 ? Math.min(v, A[j]) : Math.max(v, A[j]); B[i] = v; } return B; };
  const av = A => { const B = new Float32Array(n), r = Math.round(8 / step); for (let i = 0; i < n; i++) { let s = 0, c = 0; for (let j = Math.max(0, i - r); j <= Math.min(n - 1, i + r); j++) { s += A[j]; c++; } B[i] = s / c; } return B; };
  const Ls = av(mn(L, -1)), Rs = av(mn(R, 1));
  for (let i = 0; i < n; i++) { Ls[i] = Math.min(Ls[i], L[i] + EDGES.wander * 0.5); Rs[i] = Math.max(Rs[i], R[i] - EDGES.wander * 0.5); }
  E = { gen: GEN.n, y0, step, n, L: Ls, R: Rs };
  EDGE_MEMO.set(S, E);
  return E;
}
export const FINISH_AREA = { above: 40, ease: 18, out: 10 };
function finishArea(S, y0, step, n, L, R) {
  const F = FINISH_AREA, fy = S.finish;
  if (fy == null) return;
  for (let i = 0; i < n; i++) {
    const k = smooth((y0 + i * step - (fy - F.above - F.ease + 24)) / F.ease);
    if (k > 0) { L[i] = Math.min(L[i], L[i] + (-F.out - L[i]) * k); R[i] = Math.max(R[i], R[i] + (WIDE + F.out - R[i]) * k); }
  }
}
export function edgeAt(S, y) {
  const E = edgeLines(S);
  if (!E) return null;
  const f = clamp((y - E.y0) / E.step, 0, E.n - 1.001), i = Math.floor(f), u = f - i;
  return [E.L[i] * (1 - u) + E.L[i + 1] * u, E.R[i] * (1 - u) + E.R[i + 1] * u];
}
export function plantEdges(S, ski = null, path = null) {
  if (ski) SKI = ski;
  if (path && !PATHS.has(S)) PATHS.set(S, path);
  const E = edgeLines(S);
  if (!E) return 0;
  const sd = seedOf(S) * 3.17 + 1, add = [], deep = [];
  const cells = new Map(), key = (i, j) => i * 4096 + j;
  const put = (o, d) => { const k = key(Math.floor(o.x / 5), Math.floor(o.y / 5)); (cells.get(k) || cells.set(k, []).get(k)).push([o.x, o.y, d]); };
  for (const o of S.obs) put(o, 5);
  const near = (x, y) => {
    const i0 = Math.floor(x / 5), j0 = Math.floor(y / 5);
    for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) for (const [ox, oy, d] of cells.get(key(i, j)) || []) if (Math.abs(oy - y) < d && Math.abs(ox - x) < d) return true;
    return false;
  };
  if (S.canyons && S.canyons.length) return 0;
  for (const side of [-1, 1]) {
    for (let y = -76, k = 0; y < E.y0 + E.n * E.step - 30; k++) {
      const [l, r] = edgeAt(S, y), e = side < 0 ? l : r;
      const h = hash(sd + k * 1.7 + side * 31);
      y += 5 + 2 * h;
      const inside = side < 0 ? e : WIDE - e;
      if (inside < -6) continue;
      const birch = EDGES.birch && n1(y / 90, sd + side * 5) > 0.5, rocks = EDGES.rocks && n1(y / 75, sd + side * 9 + 2) > 0.62;
      for (let row = 0; row <= EDGES.rows; row++) {
        const x = e + side * (1.5 + 2.2 * h + row * (5 + 1.5 * hash(sd + k + row * 3)));
        const yy = y + (row ? 2.4 * (hash(sd + k * 2 + row) - 0.5) + row * 1.3 : 0);
        if (side < 0 ? x < -13 : x > WIDE + 13) break;
        if (near(x, yy)) continue;
        const rock = rocks && row < 2 && hash(sd + k * 5 + row) < 0.6;
        const o = { x: Math.round(x * 10) / 10, y: Math.round(yy * 10) / 10, r: 3.2, kind: 'tree', edge: 1 };
        if (rock) Object.assign(o, { r: 2.4, kind: 'rock' });
        else if (birch && hash(sd + k * 3 + row) < 0.75) Object.assign(o, { r: 1.6, kind: 'birch' });
        deep.push(o);
        const past = x < -5 || x > WIDE + 5;
        if (row < 2 && o.y >= 6 && !past) add.push(o);
        if (!past) put(o, 4.2);
      }
    }
  }
  if (add.length) { S.obs.push(...add); S.obs.sort((p, q) => p.y - q.y); SORTED.add(S.obs); }
  deep.sort((p, q) => p.y - q.y);
  DEEP.set(S, deep);
  return add.length;
}
const DEEP = new WeakMap();
const SORTED = new WeakSet();
export function nearFrom(obs, y) {
  if (!SORTED.has(obs)) return 0;
  let lo = 0, hi = obs.length;
  while (lo < hi) { const m = (lo + hi) >> 1; if (obs[m].y < y) lo = m + 1; else hi = m; }
  return lo;
}
export const sortedObs = obs => SORTED.has(obs);
export function woodsIn(S, y0, y1) {
  const D = DEEP.get(S);
  if (!D || !D.length) return NONE;
  let lo = 0, hi = D.length;
  while (lo < hi) { const m = (lo + hi) >> 1; if (D[m].y < y0) lo = m + 1; else hi = m; }
  let e = lo; while (e < D.length && D[e].y < y1) e++;
  return D.slice(lo, e);
}
const NONE = [];
export const hasWoods = S => !!(DEEP.get(S) || NONE).length;
