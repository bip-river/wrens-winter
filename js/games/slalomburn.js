import { PICS, GATES, LAY as G } from './slalomburnlay.js';
import { askTap } from './slalomtap.js';
export { G as LAYOUT, PICS, GATES };

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const r1 = v => Math.round(v * 10) / 10;

export const BURN = { slack: 45, hop: [0.62, 8.6], far: [0.24, 5.6], land: 0.955, soon: 0.85, early: 0.6, neat: [0.15, 0.38], brush: 0.8, head: 6, close: 26, gust: 0.5, clip: 1.7, thin: 0.8, trip: 0.7, body: 1.4, leap: [1.15, 92, 0.25, 34], run: 110, lipTap: 0.1, drop: [0.8, 26] };
export const LEAN = [6, 64, 330], TURN = [7, 62, 340];
export const TREES = G.trees, BODIES = G.bodies, STANDS = G.stands;

const FPS = 20, UNIT = 20;
const K = b => (b[3] ? 4 : 7);
TREES.forEach((t, i) => { t.i = i; });
for (const b of BODIES) { b.tree = TREES[b.t]; let lo = 1e9, hi = -1e9, w = 1e9, e = -1e9; for (const t of b.tr) { const n = K(t), k = t[4]; if (t[3]) { lo = Math.min(lo, t[3][1]); hi = Math.max(hi, t[3][1]); w = Math.min(w, t[3][0]); e = Math.max(e, t[3][0]); } for (let i = 0; i < k.length; i += n) for (let j = i + 1; j < i + n; j += 3) { lo = Math.min(lo, k[j + 1] / UNIT); hi = Math.max(hi, k[j + 1] / UNIT); w = Math.min(w, k[j] / UNIT); e = Math.max(e, k[j] / UNIT); } } b.lo = lo; b.hi = hi; b.w = w; b.e = e; }
export const thick = (b, s) => b.tree.r * (1 - 0.56 * (b.a + (b.b - b.a) * s));
function keyed(t, tau, out) {
  const k = t[4], n = K(t), f = tau * FPS, N = k.length / n; let lo = 0, hi = N - 1; if (f <= k[0]) hi = 0; else if (f >= k[hi * n]) lo = hi; else while (hi - lo > 1) { const m = (lo + hi) >> 1; if (k[m * n] <= f) lo = m; else hi = m; }
  const p = lo * n, q = hi * n, u = lo === hi ? 0 : clamp((f - k[p]) / (k[q] - k[p]), 0, 1), v = j => (k[p + j] + (k[q + j] - k[p + j]) * u) / UNIT;
  if (t[3]) { out[0] = t[3][0]; out[1] = t[3][1]; out[2] = t[3][2]; out[3] = v(1); out[4] = v(2); out[5] = v(3); } else for (let j = 0; j < 6; j++) out[j] = v(j + 1); return out;
}
function eased(W, b, t, i, p, k) { const o = pose(W, { tr: b.tr.slice(0, i) }, t, []); if (o) for (let j = 0; j < 6; j++) p[j] = lerp(o[j], p[j], ss(k)); return p; }
export function pose(W, b, t, out = []) {
  for (let i = b.tr.length - 1; i >= 0; i--) { const q = b.tr[i], at = W.at[q[0]], tau = at == null ? -1 : t - at; if (tau < q[1] && (i || q[1] > 0)) continue; if (at != null && q[2] != null && tau >= q[2]) return null; return i && tau - q[1] < 0.35 ? eased(W, b, t, i, keyed(q, tau, out), (tau - q[1]) / 0.35) : keyed(q, Math.max(0, tau), out); }
  return null;
}
export function moving(W, b, t) { for (const q of b.tr) { const at = W.at[q[0]]; if (at == null) continue; const tau = t - at, k = q[4], n = K(q); if (tau >= q[1] && tau * FPS <= k[k.length - n] + 1 && k.length > n) return true; } return false; }
export function by(p, x, y) { const dx = p[3] - p[0], dy = p[4] - p[1], h2 = dx * dx + dy * dy, s = h2 > 0.01 ? clamp(((x - p[0]) * dx + (y - p[1]) * dy) / h2, 0, 1) : 0, h = Math.sqrt(h2); return [s, Math.hypot(x - p[0] - dx * s, y - p[1] - dy * s), p[2] + (p[5] - p[2]) * s, h, h ? Math.abs(dy) / h : 0]; }

const wig = (x, k) => 2.2 * Math.sin(x * 0.11 + k) + 1.3 * Math.sin(x * 0.27 + 2 * k);
export const rimAt = x => G.cliff.y + wig(x, 4.1), GIANT = BODIES.findIndex(b => b.t === G.giant), giantOf = W => pose(W, BODIES[GIANT], 1e9);
export const side = x => ss((Math.abs(x - G.cliff.way[0]) - G.cliff.way[1] + 5) / 10);
export const lowAt = () => 0;
export function highAt(x, y) { const e = y - rimAt(x), H = G.cliff.high; return e <= 0 ? H : e < H ? H - e : 0; }

const fresh = () => ({ at: STANDS.map(() => null), said: STANDS.map(() => 0), hop: null, buf: null, up: 0, eye: 0, tap: null, wide: 1, hit: {}, low: {}, past: {}, stay: null, down: -9, top: 1, near: 0, run: 0, off: 0, sign: null, lit: 0, flew: 0, close: 0, over: 0, hops: 0 });
export function lay(S, P, L) {
  S.fast = (S.fast || 0) + (P.fast ?? 0); S.world = { kind: 'burn', ev: [], ...fresh() };
  G.parts.forEach(([name, a], i) => { const b = i + 1 < G.parts.length ? G.parts[i + 1][1] : G.gates.length; L.part('p' + i, name); G.gates.slice(a, b).forEach(([x, w, y]) => L.gate(x, y - L.y, w)); });
  TREES.forEach((t, i) => { if (t.x > -4 && t.x < 104 && t.y > 8 && !t.arch) S.obs.push({ x: t.x, y: t.y, r: r1(Math.min(t.r, 3)), kind: 'tree', edge: 1, bare: 1, at: 't' + i }); });
}
const along = (P, y) => {
  let i = 1; while (i < P.length - 1 && P[i][1] < y) i++;
  const g = k => (k < 1 || k >= P.length ? 0 : (P[k][0] - P[k - 1][0]) / (P[k][1] - P[k - 1][1] || 1)), m = k => { const a = g(k), b = g(k + 1); return a * b > 0 ? 2 * a * b / (a + b) : 0; };
  const a = P[i - 1], b = P[i], h = b[1] - a[1] || 1, q = clamp((y - a[1]) / h, 0, 1), r = 1 - q; return a[0] + (b[0] - a[0]) * q * q * (3 - 2 * q) + h * q * r * (r * m(i - 1) - q * m(i));
};
export function path(S) { const W = S.world, y = S.y; if (W.off || (y > G.cliff.y - 70 && y < G.cliff.y + 90 && !W.hop && (blocked(S) || (y > G.cliff.y - 20 && side(S.x) < 0.6)))) return G.cliff.way[0]; return along(G.rough, y + 9 + (S.speed || 40) * 0.1); }
function blocked(S) { const W = S.world, b = BODIES[GIANT]; if (!b || S.y > b.tree.y + 3) return false; const p = pose(W, b, S.time + Math.max(0, b.tree.y - S.y) / Math.max(40, S.speed)); if (!p) return false; const [s, , z] = by(p, S.x, b.tree.y); return z - thick(b, s) < BURN.head + 1; }
export const WAIT = 2600;
export function words(S, g) { const t = STANDS[0]; return S.y < t.go + 150 && g.y > t.go - 40 ? ['The trees knock each other down. Ski around them. When one lies right across your way and catches the light, tap to jump it.', { x: 50, y: t.go }] : null; }
export const spot = S => S.gates.filter(g => g.y < G.cliff.y - 60).at(-1).y + 1;
export function afresh(S) { Object.assign(S.world, fresh()); STANDS.forEach((t, i) => { if (t.go < S.y + 4) { S.world.at[i] = -99; S.world.said[i] = t.ev.length; } }); }
export const flown = (S, y) => y > G.cliff.y - 20 && y < G.cliff.y + 190, gaps = (S, a, b) => flown(S, a) || flown(S, b);
export const riding = () => false, aboard = riding, keepsThumb = S => !!S.world.hop;

export const JUMPS = G.jumps.length + 1;
const clean = (S, i) => S.world.ev.some(e => (i < 0 ? e[1] === 'leap' : e[1] === 'over' && e[2] === i && e[3]));
const jumps = () => [...G.jumps.map(i => ({ i, x: along(G.rough, BODIES[i].lo), y: BODIES[i].lo })), { i: -1, x: along(G.rough, G.cliff.y), y: G.cliff.y }];
export const cleared = S => jumps().filter(q => clean(S, q.i)).length;
export const clipped = S => jumps().filter(q => S.y > q.y + 60 && !clean(S, q.i)).map(q => ({ k: 'trunk', x: r1(q.x), y: r1(q.y) }));

const say = (W, S, ...e) => W.ev.push([S.time, ...e]);
const slow = (S, k) => { S.speed = Math.max(S.speed * k, Math.min(S.speed, 36)); };
const settle = S => { const m = S.x - S.tx; S.tx = S.x; S.carry = (S.carry || 0) + m; S.vx *= 0.2; };
const steerTo = (S, to, dt, [k, v, a]) => { S.vx += clamp(clamp((to - S.x) * k, -v, v) - S.vx, -a * dt, a * dt); };
const scrape = (S, sd, ev, k) => { S.speed *= 1 - k; S.sling = 0; S.stumble = { at: S.time, side: sd }; S.flow = 0; ev.push({ wobble: true, scrape: true }); };
const air = (S, F, ev, big) => { S.air = F; S.flight = { air: F, zone: null, jump: true }; S.jumps = (S.jumps || 0) + 1; ev.push({ jump: { x: r1(S.x), y: r1(S.y), half: 9, big: !!big } }); };
const P0 = [], P1 = [], P2 = [];
const close = (S, b, a = 30, c = 30) => b.lo - c < S.y && b.hi + a > S.y;
function felled(S, W, i, why, ev, down) {
  const b = BODIES[i]; W.tap = null; W.hop = null; W.buf = null; W.up = 0; S.air = 0; say(W, S, why, i, r1(S.x), r1(S.y)); if (!down) { W.hit[i] = 1; return; }
  down(S, 'log', null, S.x); const f = S.fall; let go = 12; W.hit[i] = 1;
  for (let n = 0; n < 4; n++) BODIES.forEach((q, j) => { if (j === GIANT || !close(S, q, 4, 40)) return; const p = pose(W, q, S.time + 0.7, P2); if (!p) return; const [s, d, z, h] = by(p, S.x, S.y + go); if (h > 3 && z - thick(q, s) < 9 && d < thick(q, s) + 4.5) { W.hit[j] = 1; go += 3; } });
  if (f) { f.dist = Math.max(f.dist || 0, go); f.t = Math.max(f.t || 0, 0.55); f.how = why === 'hit' ? 'tumble' : 'face'; }
  ev.push({ fall: { x: S.x, y: S.y }, hit: { sev: why === 'hit' ? 1.1 : 0.9 } });
}

export function step(S, dt, ev = [], down) {
  const W = S.world; if (!S.started || S.ended) return; const t = S.time, fell = S.down > 0;
  STANDS.forEach((s, i) => { if (W.at[i] == null && ((S.y >= s.go && (!i || t - W.at[i - 1] >= s.link || S.y > s.go + BURN.slack)))) { W.at[i] = t; say(W, S, 'stand', i); } const at = W.at[i]; if (at == null) return; while (W.said[i] < s.ev.length && s.ev[W.said[i]][0] <= t - at) { const e = s.ev[W.said[i]++]; say(W, S, ...e.slice(1)); if (e[1] === 'land') W.near = Math.max(W.near, clamp(1.3 - Math.abs(S.y - e[4]) / 90, 0, 1)); } });
  W.near *= Math.exp(-2.2 * dt);
  W.eye += (W.up - W.eye) * Math.min(1, (W.hop && W.hop.leap ? 2.6 : 0) * dt); if (!W.hop) W.eye *= Math.exp(-3.5 * dt);
  const live = STANDS.some((s, i) => W.at[i] != null && t - W.at[i] < s.T + 0.5), wide = S.y > G.cliff.y - 150 && S.y < G.cliff.y + 170 ? 0.82 : live ? 0.88 : 0.95; W.wide += clamp(wide - W.wide, -0.16 * dt, 0.1 * dt);
  { const L = G.lane, on = L && !fell && S.y > L[0] && S.y < L[1] ? clamp(1.4 - Math.abs(S.vx) / 20, 0, 1) : 0; W.run += (on - W.run) * Math.min(1, (on > W.run ? 3.2 : 5) * dt); if (on > 0 && S.speed < L[2]) S.speed = Math.min(L[2], S.speed + BURN.run * W.run * dt); }
  if (fell) { W.stay = null; W.hop = null; W.tap = null; W.buf = null; W.up = 0; return; }
  if (!W.stay || S.y > W.stay[0] + 2.5) W.stay = [S.y, t]; else if (t - W.stay[1] > 1.3) { BODIES.forEach((b, i) => { if (i !== GIANT && close(S, b, 12, 12)) W.past[i] = 1; }); W.stay = [S.y, t]; }
  if (W.hop) flying(S, W, t, dt, ev, down); else W.up = 0;
  if (W.hop && W.hop.leap) return;
  if (S.guess) { W.stay = null; cliff(S, W, t, dt, ev); return; }
  for (let i = 0; i < BODIES.length; i++) if (close(S, BODIES[i], 8, 8) && !(S.down > 0)) meet(S, W, i, t, dt, ev, down);
  if (!(S.down > 0)) { ask(S, W, t, ev); cliff(S, W, t, dt, ev); } else W.tap = W.buf = null;
  const q = W.tap, now = q && q.t == null ? q.what : null; if (now != null && now !== W.sign) { W.sign = now; W.lit = 0; } W.lit += ((now != null || (W.hop && !W.hop.leap && !W.hop.done) ? 1 : 0) - W.lit) * Math.min(1, 11 * dt);
}
export function ahead(S, W, far) {
  let best = null; const v = Math.max(45, S.speed);
  for (const i of G.jumps) { const b = BODIES[i]; if (W.hit[i] || W.past[i] || b.lo - far * v - 6 > S.y || b.hi + 4 < S.y) continue;
    for (let e = 0; e <= far; e += 0.03) { if (best && e >= best[0]) break; const p = pose(W, b, S.time + e, P1); if (!p) continue; const x = S.x + S.vx * e * 0.6, [s, d, z, h] = by(p, x, S.y + v * e), r = thick(b, s); if (h < 3 || d > r + BURN.body || z - r > BURN.head) continue; if (r < BURN.thin) continue; best = [e, z + r, i]; break; } }
  return best;
}
function ask(S, W, t, ev) {
  const T = W.tap, F = BURN.hop[0] + BURN.far[0] * W.run, H = BURN.hop[1] + BURN.far[1] * W.run, q = W.hop ? null : ahead(S, W, BURN.soon);
  if (T && T.t != null) W.buf = t;
  if (q && q[0] < 0.27 && !S.hand) W.buf = t;
  const lip = !q && !W.hop && S.y < rimAt(S.x) + 8 && side(S.x) > 0.5 && !blocked(S) ? (rimAt(S.x) - S.y) / Math.max(45, S.speed) : 9;
  if (W.buf != null && lip < 0.5) { W.hop = { t0: t, F, H, k: 1, i: -1, c: 0 }; W.hops++; air(S, F, ev, false); say(W, S, 'hop', -1, 0); W.buf = null; }
  else if (W.buf != null && q && q[0] < BURN.early) {
    const e = Math.max(0.03, q[0]), need = clamp((q[1] - BURN.clip + 1.2) / H, 0.3, 0.97), x = (1 - Math.sqrt(1 - need)) / 2;
    W.hop = { t0: t, F, H, k: clamp(Math.log(Math.max(x, 0.02)) / Math.log(clamp((e - 0.03) / F, 0.02, 0.9)), 0.34, 1), i: q[2], c: e >= BURN.neat[0] && e <= BURN.neat[1] ? 1 : 0 }; W.hops++; air(S, F, ev, false); say(W, S, 'hop', W.hop.i, W.hop.c); W.buf = null;
  } else if (!q && lip > 1) W.buf = null;
  W.tap = q && !W.hop && W.buf == null ? { ...askTap('burn', S.y + q[0] * Math.max(45, S.speed), { early: BURN.soon + 0.05, late: 0.1, own: -9 }), what: q[2] } : null;
}
function flying(S, W, t, dt, ev, down) {
  const h = W.hop, p = clamp((t - h.t0) / h.F, 0, 1);
  if (!h.leap) { steerTo(S, S.tx, dt, TURN); if (S.speed < 44) S.speed += 34 * dt; const e = p ** h.k; W.up = h.H * 4 * e * (1 - e); if (p >= 1) { W.hop = null; W.up = 0; S.air = 0; W.down = t; if (!h.done) { slow(S, BURN.land); S.sling = 0; } else if (h.c) S.sling = Math.max(S.sling || 0, 0.35); say(W, S, 'down', r1(S.x), r1(S.y)); } return; }
  const left = Math.max(0.02, h.F - (t - h.t0)); W.up = G.cliff.high * (1 - p * p) + h.z0 * (1 - p) + h.arc * 4 * p * (1 - p); steerTo(S, S.tx, dt, LEAN); S.speed += clamp((h.y1 - S.y) / left - S.speed, -900 * dt, 900 * dt); S.air = Math.max(S.air, p < 1 ? 0.02 : 0);
  if (p < 1) return; W.hop = null; W.up = 0; S.air = 0; settle(S); W.off = 0;
  if (h.lost) { say(W, S, 'flop', r1(S.x), r1(S.y)); if (down) { down(S, 'ridge', null, S.x); ev.push({ fall: { x: S.x, y: S.y }, cliff: true }); } return; }
  S.speed = 80 + 12 * h.c; S.sling = 0.3 + 0.4 * h.c; say(W, S, 'landed', r1(S.x), r1(S.y), r1(h.c));
}
function meet(S, W, i, t, dt, ev, down) {
  if (W.hit[i] || W.past[i]) return; const b = BODIES[i], p = pose(W, b, t, P0); if (!p) return; const [s, d, z, h, steep] = by(p, S.x, S.y); if (h < 3) return;
  const r = thick(b, s), edge = i === GIANT && S.y < lerp(p[1], p[4], s) && !moving(W, b, t) ? 2 * r + 2.6 : r + BURN.body, tall = r * Math.sqrt(1 + ((p[5] - p[2]) / h) ** 2), under = z - tall, top = z + r, up = W.hop ? W.up : 0;
  if (i === GIANT && W.off && s > 0.97 && d < edge + 4) { S.x = clamp(S.x - 30 * dt, 3, 97); settle(S); return; }
  if (d > edge) return;
  if (under > BURN.head + up + (i === GIANT && W.off ? 2.5 : 0)) { if (i === GIANT && W.off) W.past[i] = 1; if (W.low[i] == null) { const c = under < BURN.close && moving(W, b, t); W.low[i] = r1(under); if (c) { W.close++; S.sling = Math.max(S.sling || 0, BURN.gust); } say(W, S, 'under', i, c ? 1 : 0, r1(under), r1(S.x)); } return; }
  if (W.low[i] != null && S.y > lerp(p[1], p[4], s)) return;
  if (up > top - BURN.clip) { if (W.hop && !W.hop.done) { W.hop.done = 1; W.over++; if (!W.hop.c) { slow(S, BURN.brush); S.sling = 0; S.flow = 0; ev.push({ wobble: true }); } say(W, S, 'over', i, W.hop.c, r1(S.x)); } return; }
  const o = pose(W, b, t - 0.05, P2) || p, zo = o[2] + (o[5] - o[2]) * s, v = Math.hypot(lerp(p[0] - o[0], p[3] - o[3], s), lerp(p[1] - o[1], p[4] - o[4], s), z - zo) / 0.05;
  if (i === GIANT) return v > 9 ? felled(S, W, i, 'hit', ev, down) : wall(S, W, b, p, r, dt, ev);
  if ((v > 14 && z < zo - 0.3) || v > 30) return felled(S, W, i, 'hit', ev, down);
  if (r < BURN.thin || (W.hop && up > top - BURN.clip - 1.8) || (t - W.down < 0.2 && top < 5.2)) { W.past[i] = 1; scrape(S, S.vx > 0 ? 1 : -1, ev, 1 - BURN.trip); say(W, S, 'snag', i, r1(S.x), r1(S.y)); return; }
  if (steep > 0.8 || (s < 0.02 || s > 0.98) && steep > 0.5) { const q = (S.x - lerp(p[0], p[3], s)) || 0.1; S.x = clamp(S.x + Math.sign(q) * Math.min(edge - d, 60 * dt), 3, 97); settle(S); S.speed *= 1 - 0.5 * dt; if (!W.low['s' + i]) { W.low['s' + i] = 1; scrape(S, Math.sign(q), ev, 0.18); say(W, S, 'rub', i, r1(S.x), r1(S.y)); } return; }
  if (S.y > lerp(p[1], p[4], s) + 0.4 * r) return;
  felled(S, W, i, 'trip', ev, down);
}
function wall(S, W, b, p, r, dt, ev) {
  const d = Math.sign(p[3] - p[0]), y = lerp(p[1], p[4], clamp((S.x - p[0]) / (p[3] - p[0]), 0, 1)); if (S.y > y) return; const near = y - 2 * r - 2.6; S.y = Math.min(S.y, y - r - BURN.body, Math.max(near, S.y - 30 * dt)); S.x = clamp(S.x + 30 * d * dt, 3, 97); settle(S); if (!W.off) { W.off = 1; scrape(S, d, ev, 0.55); say(W, S, 'wall', r1(S.x), r1(S.y)); } S.speed = clamp(S.speed - 200 * dt, 16, 60);
}
function cliff(S, W, t, dt, ev) {
  const rim = rimAt(S.x), H = G.cliff.high, on = side(S.x) > 0.5; if (S.y > rim + H) { W.off = 0; return; } if (S.y < rim - 62) return;
  if (!on) { W.top = S.y > rim ? 0.8 : 1; return; }
  if (S.y > rim + 6) { S.x = lerp(S.x, G.cliff.way[0], 0.1); return; }
  if ((!S.hand || S.guess) && !W.hop && !blocked(S) && S.y > rim - 9 && S.y < rim) W.buf = t; if (!W.hop && !blocked(S) && S.y < rim + 8 && rim - S.y < BURN.soon * Math.max(45, S.speed)) W.tap = { ...askTap('burn', rim - 1, { early: BURN.soon + 0.05, late: BURN.lipTap, own: -9 }), what: 'rim' };
  if (S.y < rim) return;
  const y = S.y, go = (F, far, arc, c, lost) => { const z0 = W.up; W.tap = null; W.up = H + z0; S.y += H; W.eye += H; W.hop = { leap: 1, t0: t, F, y1: y + H + far, arc, z0, k: 1, c, lost }; air(S, F, ev, true); if (!lost) W.flew = 1; say(W, S, lost ? 'drop' : 'leap', r1(c), r1(S.x), r1(y)); };
  if (W.hop) { const c = clamp(1.1 - (t - W.hop.t0) / 0.6, 0, 1); return go(BURN.leap[0] + BURN.leap[2] * c, BURN.leap[1] + BURN.leap[3] * c, 8 + 10 * c, c, 0); }
  if (S.y >= rim + BURN.lipTap * S.speed * 0.6) go(BURN.drop[0], BURN.drop[1], 0, 0, 1);
}
