import { PICS, GATES, LAY as G } from './slalommonkeyslay.js';
import { begins, clearOf, deal, GAGS, gags, surfs } from './slalommonkeysgags.js';
export { G as LAYOUT, PICS, GATES };

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), r1 = v => Math.round(v * 10) / 10;

export const HUSH = { turn: 140, over: 0.06, lip: 4, side: 2.4, far: 9, slow: 0.45, wary: [1.1, 1.1], room: 1 };
export const THIEF = { out: 13.5, down: 20, wide: 14, near: 5, sees: 9, take: 74, enough: 3, side: 8.5, clear: 7 };
export const WOKEN = { speed: 74, wait: 0.24, get: 0.1, off: 0.5, ahead: 40, bump: 2.3, skis: 3.2, slows: 0.72 };
export const BALL = { room: 0.2, hold: 0.9, grip: 8, mid: 4, pop: 11, back: 30, slow: 1.6, idle: 26, least: 14, reach: 3.8, side: 30, heavy: 0.2, fade: 1.4, bowl: 6, edge: 26, wall: 31, r0: 2.8, r1: 5.2, grow: 700, next: 44 };

export const NAMES = { top: 'Before they wake', sleep: 'Don’t wake them', thief: 'The thief', ball: 'Keep it rolling' };
export const BEDS = G.beds, FORKS = G.forks, ROLL = G.ball;
export const DASH = (G.dash || []).map(([lane, heap, k, P, late]) => { let l = 0; return { lane, heap, k, side: G.heaps[heap][4], P: P.map((p, i) => { if (i) l += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]); return [...p, l]; }), late }; });
export function lay(S, P, L) {
  S.fast = (S.fast || 0) + (P.fast ?? 0);
  S.world = { kind: 'monkeys', ev: [], snow: 'firm', top: 1, edge: 0, vx: 0, beds: BEDS.map(() => 0), first: BEDS.map(() => 0), dash: BEDS.map(() => 0), hit: {}, ride: null, gags: {}, kept: 0, gain: 0, scarf: 1, side: FORKS.map(() => 0), ball: null, made: [], woke: 0, fell: null };
  L.part('top', NAMES.top); for (const [x, w, y] of G.top) L.gate(x, y - L.y, w);
  L.part('sleep', NAMES.sleep); BEDS.forEach((b, i) => { L.gate(b.x, b.y0 - 2 - L.y, b.half * 2 + 3).lane = i; });
  L.part('thief', NAMES.thief); FORKS.forEach((f, i) => { Object.assign(L.gate(f.x, f.y + THIEF.down - L.y, THIEF.wide), { fork: i, whose: 'Not his side' }); });
  L.part('ball', NAMES.ball); ROLL.gates.forEach(([x, y, w], i) => { Object.assign(L.gate(x, y - L.y, w), { ball: i, whose: 'The ball missed' }); });
  L.end = G.end; for (const g of S.gates) g.easy = true;
  for (const f of FORKS) for (const [dx, dy, r] of f.rocks) S.obs.push({ x: f.x + dx, y: f.y + dy, r, kind: 'rock', big: true, edge: 1 });
  for (const [x, y, name, , r] of G.trees || []) if (r && x > 1 && x < 99 && y > 6) S.obs.push({ x, y, r, kind: 'rs'.includes(name[0]) ? 'rock' : 'tree', big: true, edge: 1 });
  for (const [x, y, r] of G.stones || []) S.obs.push({ x, y, r: r * 0.8, kind: 'rock', big: true, edge: 1 });
  S.obs.sort((a, b) => a.y - b.y);
}
export const laneX = (b, y) => b.x + (b.lean || 0) * (clamp(y, b.y0, b.y1) - b.y0);

const say = (W, S, ...e) => W.ev.push([Math.round(S.time * 1000) / 1000, ...e]);
export function step(S, dt, ev = [], down) {
  const W = S.world; if (!S.started || S.ended) return;
  const a = (S.vx - W.vx) / dt; W.vx = S.vx; W.edge += (Math.abs(a) - W.edge) * Math.min(1, dt / HUSH.over);
  if (S.down > 0) { W.edge = 0; if (W.ride && W.ride.off == null) letGo(S, W, Math.sign(S.x - 50) || 1); } else { sleepers(S, W, ev); into(S, W, ev, down); if (!(S.down > 0)) wade(S, W, ev, down); if (!(S.down > 0)) { across(S, W, ev); mischief(S, W, dt, ev); thief(S, W, ev); } }
  gags(S, W, dt, (...e) => say(W, S, ...e));
  if (S.down > 0 && S.fall && S.fall.at !== W.fell) { W.fell = S.fall.at; stopShort(S, W); }
  ball(S, W, dt, ev);
}
const pin = (S, ev, text, tone = 'sign', at = null) => { if (!S.guess) ev.push({ pin: { text, tone, x: at ? at.x : S.x, y: at ? at.y : S.y, secs: 2.4 } }); };
export function gapTo(i, x, y) {
  let d = 99; for (const [a, b, k, j] of G.heaps || []) { if (j !== i || Math.abs(b - y) > 14) continue; const w = G.kinds[k].w, n = Math.hypot((x - a) / w, (y - b + 0.6) / 4.6); d = Math.min(d, (n - 1) * w); }
  return d;
}
const inWay = (S, W, x, y) => {
  for (const [a, b, k, i, s] of G.heaps || []) if (Math.abs(b - y) < 12 && !up(S, W, i, s) && Math.hypot((x - a) / (G.kinds[k].w + 1.6), (y - b + 0.6) / 6) < 1) return true;
  for (const o of S.obs) { if (o.y < y - 14) continue; if (o.y > y + 14) break; if (Math.hypot(x - o.x, y - o.y) < o.r + 2) return true; }
  const B = W.ball || { x: ROLL.x, y: ROLL.at, d: 0 }; return Math.hypot(x - B.x, y - B.y) < sizeAt(B.d) + 2.4 || streamAt(x + 2, y);
};
function standBy(S, W, i, x, y) {
  const b = BEDS[i], c = laneX(b, y); if (Math.abs(x - c) < b.half + 1.5) return c; const free = q => { for (let d = 0; d < 21; d += 3) if (inWay(S, W, q, y + d)) return false; return true; }, way = q => { for (let t = 0.1; t < 1; t += 0.1) if (inWay(S, W, x + (q - x) * t, y)) return false; return true; };
  let to = null, d = 1e9; for (let q = 4; q <= 96; q += 1) { const e = Math.abs(q - x) + (way(q) ? 0 : 40); if (e < d && free(q)) { d = e; to = q; } } return to ?? c;
}
function stopShort(S, W) {
  const f = S.fall, on = d => [f.x + f.dx * d, f.y + d], first = inWay(S, W, f.x, f.y); let d = 0, out = !first;
  while (d < f.dist) { const [x, y] = on(d + 0.5), hit = inWay(S, W, x, y); if (hit && out) break; if (!hit) out = true; if (hit && d > 5) break; d += 0.5; }
  if (d < f.dist) { f.dist = d; const t = d > 0 && f.v > 0 ? 2 * d / f.v : 0; S.down += t - f.t; f.t = t; const q = (S.grooves || []).at(-1); if (q && q.f === f) { if (d > 0) Object.assign(q, { x1: f.x + f.dx * d, y1: f.y + d }); else S.grooves.pop(); } }
  const x1 = f.x + f.dx * f.dist, y1 = f.y + f.dist, b = BEDS.findIndex(q => y1 > q.y0 - 8 && y1 < q.y1 + 4); if (b >= 0) S.rise = standBy(S, W, b, x1, y1);
  const k = FORKS.find(q => Math.abs(q.y + 4 - f.y - f.dist) < 26); if (k && W.side[FORKS.indexOf(k)] && Math.abs(f.x - k.x) < 3) S.rise = k.x + W.side[FORKS.indexOf(k)] * Math.max(THIEF.out, k.r + 5); else if (k && S.rise == null) S.rise = k.x + (Math.sign(f.x + f.dx * f.dist - k.x) || 1) * Math.max(THIEF.out, k.r + 5);
}
const BROOK = G.brook || [];
const bankAt = (y, k = -1) => { if (BROOK.length < 2 || y < BROOK[0][1] || y > BROOK.at(-1)[1]) return null; let i = 1; while (i < BROOK.length - 1 && BROOK[i][1] < y) i++; const [a, b, w] = BROOK[i - 1], [c, d, v] = BROOK[i], t = (y - b) / (d - b); return a + (c - a) * t + k * (w + (v - w) * t - 0.4); };
export const streamAt = (x, y) => { const e = bankAt(y); return e != null && x > e && x < bankAt(y, 1); };
function wade(S, W, ev, down) {
  const e = bankAt(S.y); if (e == null || S.x < e || !down) return; if (W.wet != null && S.time - W.wet < 6) { S.x = e - 0.05; S.vx = Math.min(0, S.vx); S.speed *= 0.99; W.wet = S.time; return; }
  W.wet = S.time; say(W, S, 'wade', r1(S.x), r1(S.y)); const at = { x: S.x, y: S.y, r: 1, kind: 'stream' }; down(S, 'creek', at, e - 10, null); ev.push({ fall: at });
}
function wake(S, W, i, s, near) { const b = BEDS[i]; W.beds[i] = S.time || 0.001; W.first[i] = s; W.woke++; if (b.y1 + 12 - S.y > WOKEN.ahead && clearOf(W, i)) W.dash[i] = s; say(W, S, 'woke', i, s, near, r1(S.x), r1(S.y)); begins(S, W, i, s); }
export const ran = e => { const q = e - WOKEN.wait; return q > 0 ? WOKEN.speed * (q - WOKEN.get * (1 - Math.exp(-q / WOKEN.get))) : 0; };
export function dashAt(W, j, time) {
  const q = DASH[j]; if (W.dash[q.lane] !== q.side) return null; let e = time - W.beds[q.lane] - 0.05 - q.late; if (e < 0) return null;
  const h = W.hit[j]; if (h != null && time > h) e = h - W.beds[q.lane] - 0.05 - q.late + Math.max(0, time - h - 0.6) - 0.05 * Math.min(1, (time - h) / 0.12);
  const d = ran(e), P = q.P; if (d >= P.at(-1)[2]) return false; let i = 1; while (i < P.length - 1 && P[i][2] < d) i++; const a = P[i - 1], b = P[i], l = Math.max(0.01, b[2] - a[2]), t = clamp((d - a[2]) / l, 0, 1);
  return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, d, e, ux: (b[0] - a[0]) / l, uy: (b[1] - a[1]) / l };
}
function across(S, W, ev) {
  for (let j = 0; j < DASH.length; j++) {
    const q = DASH[j]; if (!W.dash[q.lane] || S.time - W.beds[q.lane] > 5 || W.hit[j] != null) continue; const p = dashAt(W, j, S.time); if (!p || p.d <= 0 || Math.hypot(p.x - S.x, Math.min(0, p.y - S.y) + Math.max(0, p.y - S.y - WOKEN.skis)) > WOKEN.bump) continue;
    DASH.forEach((o, i) => { if (o.lane !== q.lane || o.side !== q.side || W.hit[i] != null) return; const at = dashAt(W, i, S.time); if (at && (at.x - S.x) * q.side > 0) W.hit[i] = S.time; else if (i === j) W.hit[i] = Infinity; });
    S.speed *= WOKEN.slows; S.stumble = { at: S.time, side: Math.sign(S.x - p.x) || 1 }; say(W, S, 'bump', j, r1(p.x), r1(p.y));
  }
}
function letGo(S, W, to) { const q = W.ride; q.off = S.time; q.to = to; q.x = r1(S.x); q.y = r1(S.y); q.v = r1(S.speed); say(W, S, 'thrown', to, q.x, q.y); }
function mischief(S, W, dt, ev) {
  if (W.beds.some(at => at > 0 && S.time - at < HUSH.wary[0])) S.speed *= 1 - HUSH.wary[1] * dt;
  surfs(S, W, dt, (...e) => say(W, S, ...e), (text, tone) => pin(S, ev, text, tone), to => letGo(S, W, to));
}
function sleepers(S, W, ev) {
  for (let i = 0; i < BEDS.length; i++) {
    const b = BEDS[i]; if (W.beds[i] || S.y < b.y0 + HUSH.lip) continue; if (b.y0 > S.y + 90) break;
    if (S.y > b.y1 - HUSH.lip) { W.beds[i] = -1; say(W, S, 'past', i); continue; }
    const off = S.x - laneX(b, S.y), near = gapTo(i, S.x, S.y) < HUSH.side; if (!near && (W.edge < HUSH.turn || Math.abs(off) > b.half + HUSH.far)) continue;
    S.speed *= HUSH.slow; S.stumble = { at: S.time, side: Math.sign(S.vx) || 1 }; wake(S, W, i, near ? Math.sign(off) : Math.sign(-S.vx) || 1, near ? 1 : 0);
    pin(S, ev, near ? 'Too close: you woke them' : 'Your turn woke them', 'lost');
  }
}
const up = (S, W, i, s) => W.beds[i] > 0 && S.time - W.beds[i] > WOKEN.off + (s === W.first[i] ? 0 : 0.22);
function into(S, W, ev, down) {
  for (const [x, y, k, i, s] of G.heaps || []) {
    if (Math.abs(y - S.y) > 12 || up(S, W, i, s)) continue; const b = BEDS[i], w = G.kinds[k].w + HUSH.room; if (((S.x - x) / w) ** 2 + ((S.y - y + 0.6) / 4.6) ** 2 >= 1) continue;
    if (!(W.beds[i] > 0)) { wake(S, W, i, s, 1); pin(S, ev, 'You woke them', 'lost'); }
    const out = (S.x - x) * s > 0; say(W, S, 'heap', r1(S.x), r1(S.y)); const at = { x, y, r: w, kind: 'monkeys' }; if (down) down(S, 'monkeys', at, out ? clamp(x + s * (w + 6), 6, 94) : laneX(b, S.y), null); ev.push({ fall: at }); return;
  }
}
function thief(S, W, ev) {
  if (W.scarf === 1 && S.y >= THIEF.take && S.y < BEDS[0].y0) { W.scarf = 0; say(W, S, 'taken', r1(S.x), r1(S.y)); pin(S, ev, 'He took your scarf!', 'lost'); }
  const n = near(S); if (W.scarf === 0 && n !== W.gain) { W.gain = n; if (n >= THIEF.enough) { W.scarf = 2; say(W, S, 'back', r1(S.x), r1(S.y)); pin(S, ev, 'You got it back!', 'good'); } else if (n) { say(W, S, 'gains', n); pin(S, ev, n === THIEF.enough - 1 ? 'Nearly got him!' : 'You’re gaining on him!', 'good'); } }
  if (!W.kept && W.scarf === 0 && FORKS.length - S.gates.filter(g => g.fork != null && g.state === 2).length < THIEF.enough) { W.kept = 1; say(W, S, 'kept', r1(S.x), r1(S.y)); pin(S, ev, 'He keeps your scarf!', 'lost'); }
  for (let i = 0; i < FORKS.length; i++) {
    const f = FORKS[i]; if (W.side[i] || S.y < f.y - f.near - THIEF.sees) continue;
    const s = W.side[i] = S.x < f.x ? 1 : -1, g = S.gates.find(q => q.fork === i); if (g) g.x = r1(f.x + s * THIEF.out); say(W, S, 'off', i, s); if (!S.guess) ev.push({ way: true }); if (i === 0) pin(S, ev, 'Follow him!', 'sign', g ? { x: g.x, y: f.y - 6 } : null);
  }
}

export const near = S => S.gates.reduce((n, g) => n + (g.fork != null && g.state === 1 ? 1 : 0), 0);

const total = ROLL.gates.at(-1)[1];
export const sizeAt = d => BALL.r0 + (BALL.r1 - BALL.r0) * clamp(d / BALL.grow, 0, 1);
export const turnsAt = r => BALL.side * (1 - BALL.heavy * clamp((r - BALL.r0) / (BALL.r1 - BALL.r0), 0, 1));
const meets = R => R - 0.6;
const CLOTH = { wide: 4.6, low: 3.7 };
function ball(S, W, dt, ev) {
  if (!W.ball) { if (S.y < ROLL.y0) return; W.ball = { x: ROLL.x, y: ROLL.at, vx: 0, vy: 4, d: 0, k: 0, v: S.speed, n: 0, t: 0 }; say(W, S, 'ball'); if (!S.guess) ev.push({ pin: { text: 'Push the ball through these', tone: 'sign', x: ROLL.gates[0][0], y: ROLL.gates[0][1] - 12, secs: 2.2 } }); }
  const B = W.ball, r = sizeAt(B.d), R = r + BALL.reach, v = B.v += (S.speed - B.v) * Math.min(1, dt / 0.25);
  let dx = B.x - S.x, dy = B.y - S.y; const up = !(S.down > 0);
  if (up && !(B.t > 0) && Math.abs(dx) < R && dy < meets(R) && dy > -1 && B.vy < S.speed) {
    B.t = BALL.hold; B.n++; B.on = 1; say(W, S, 'touch', r1(B.x), r1(B.y), r1(dx / R * 10) / 10, r1(r));
  }
  if (B.t > 0 && up && Math.abs(dx) < R * 1.15) {
    const grip = BALL.grip * (1 - BALL.heavy * clamp((r - BALL.r0) / (BALL.r1 - BALL.r0), 0, 1)), most = turnsAt(r);
    B.vx += (clamp(S.vx - dx * BALL.mid, -most, most) - B.vx) * Math.min(1, grip * dt); B.vy += (S.speed + (meets(R) - dy) * 8 - B.vy) * Math.min(1, 14 * dt);
    B.t -= dt; if (B.t <= 0) { B.t = 0; B.vy = S.speed + BALL.pop; }
  } else {
    B.t = 0;
    const by = dy < R * 0.8 && Math.abs(dx) >= R * 0.98, free = B.on || dy < R * 0.8;
    B.vy += ((free ? Math.max(0, v - (by ? 0 : BALL.back)) : Math.min(v, BALL.idle)) - B.vy) * (free ? BALL.slow : 5) * dt; B.vy = Math.max(B.vy, by ? v : free ? v - BALL.least : 0, 0);
    B.vx -= BALL.fade * B.vx * dt;
  }
  if (S.down > 0) B.vy = Math.min(B.vy, Math.max(0, 40 - dy) * 1.2);
  const o = B.x - ROLL.mid; B.vx -= BALL.bowl * Math.max(0, Math.abs(o) - BALL.edge) * Math.sign(o) * dt; if (Math.abs(o) > BALL.wall && B.vx * o > 0) B.vx *= -0.4;
  B.x += B.vx * dt; B.y += B.vy * dt; B.d += Math.hypot(B.vx, B.vy) * dt;
  const g = ROLL.gates[B.k]; if (g && B.y >= g[1] - r * 0.7 && B.near !== B.k) { B.near = B.k;
    const q = S.gates.find(v => v.ball === B.k), off = [-1, 1].map(s => B.x - g[0] - s * g[2] / 2), pole = q ? off.findIndex(d => Math.abs(d) < r * 0.95) : -1, i = q && pole < 0 ? off.findIndex(d => d > 0 && d < CLOTH.wide + 0.6 * r && r > CLOTH.low) : pole, V = Math.hypot(B.vx, B.vy) || 1;
    if (i >= 0) q.hit = { i, x: g[0] + (i ? 1 : -1) * g[2] / 2, at: S.time, ux: B.vx / V, uy: B.vy / V, a: pole < 0 ? 0.5 : 1.1, dir: Math.sign(B.vx) || 1, mode: 'flex' };
  }
  if (g && B.y >= g[1]) { const ok = Math.abs(B.x - g[0]) < g[2] / 2 + r * BALL.room; W.made[B.k] = ok ? 1 : 2; say(W, S, 'through', B.k, ok ? 1 : 0, r1(B.x)); B.k++;
  }
}

const sway = (a, b, n) => Array.from({ length: n }, (_, j) => { const t = n > 1 ? j / (n - 1) : 0.5; return [r1(a[0] + (b[0] - a[0]) * t * t * (3 - 2 * t)), r1(a[1] + (b[1] - a[1]) * t)]; });
const RIBBONS = !BEDS ? [] : [sway([50, 22], [46, 50], 4), ...[0, 2].map(i => { const a = FORKS[i], b = FORKS[i + 1]; return sway([a.x, a.y + 38], [a.x + 0.45 * (b.x - a.x), b.y - 54], i ? 3 : 4); })];
export const strings = () => ({ all: RIBBONS.reduce((n, q) => n + q.length, 0), items: RIBBONS.flatMap((q, s) => q.map(([x, y], j) => ({ x, y, s, j, side: 0 }))) });

export function judge(S, g) { const W = S.world; if (g.ball == null) return null; const m = W.made[g.ball]; return m ? m === 1 : W.ball && S.y < g.y + 60 && S.y < G.end ? 'wait' : false; }

export const WAIT = 9500;
const F = 7;
function byThem(S, W, i) {
  const clear = x => { for (const [a, b, k, j, s] of G.heaps) if (j === i && b > S.y - 5 && b < S.y + 26 && !up(S, W, j, s) && Math.abs(x - a) < G.kinds[k].w + 3.4) return false; return !S.obs.some(o => o.y > S.y && o.y < S.y + 24 && Math.abs(o.x - x) < o.r + 3); };
  for (let d = 0; d < 40; d += 1) for (const q of [S.x + d, S.x - d]) if (q > 4 && q < 96 && clear(q)) return q; return S.x;
}
export function path(S) {
  const W = S.world, y = S.y, B = W.ball; if (B && ROLL.gates[B.k]) return rolling(S, W, B);
  const i = BEDS.findIndex(b => b.y1 - HUSH.lip > y); if (i >= 0 && y > G.top.at(-1)[2]) {
    const b = BEDS[i], g = i && y < b.y0 + 3 ? S.gates.find(q => q.lane === i) : null, inside = y > b.y0 - 2, vx = (b.lean || 0) * S.speed, x = g ? g.x : laneX(b, y);
    if (y > b.y0 && Math.abs(S.x - laneX(b, y)) > b.half + 2) return byThem(S, W, i);
    return inside ? S.x + (vx + LINE.calm * (x - S.x)) / F : x + vx / F;
  }
  const k = FORKS.findIndex(f => f.y + THIEF.down > y); if (k >= 0 && i < 0) {
    const f = FORKS[k], s = W.side[k]; if (s) return f.x + s * THIEF.out;
    const on = Math.sign(S.x - f.x) || 1; return f.x + on * THIEF.near;
  }
  return null;
}
export const LINE = { calm: 2.5, inside: 1, ahead: 0.45, shift: 3, round: 0.6, lead: 0.8, most: 0.8, clear: 2.4 };
const WAY = !ROLL ? [] : [[ROLL.at, ROLL.x], ...ROLL.gates.map(([x, y]) => [y + LINE.shift, x - Math.sign(x - ROLL.mid) * LINE.inside]), [G.end + 60, ROLL.mid]];
export function wayAt(y) { let i = 1; while (i < WAY.length - 1 && WAY[i][0] < y) i++; const [a, x0] = WAY[i - 1], [b, x1] = WAY[i], q = clamp((y - a) / (b - a), 0, 1); return x0 + (x1 - x0) * (q + (0.5 - 0.5 * Math.cos(Math.PI * q) - q) * LINE.round); }
function rolling(S, W, B) {
  const r = sizeAt(B.d), R = r + BALL.reach, V = S.speed, on = B.t > 0, t = on ? 0 : clamp((B.y - S.y - meets(R)) / Math.max(5, V - B.vy), 0, 1.2);
  const px = B.x + B.vx * (1 - Math.exp(-BALL.fade * t)) / BALL.fade, py = B.y + B.vy * t, to = clamp((wayAt(py + V * LINE.ahead) - px) * LINE.lead, -R * LINE.most, R * LINE.most);
  let x = px + to * (1 - clamp(t / 0.4, 0, 1));
  const g = ROLL.gates.find(g => g[1] > S.y - 1 && g[1] < S.y + 9); if (g) for (const p of [g[0] - g[2] / 2, g[0] + g[2] / 2]) if (Math.abs(x - p) < LINE.clear) x = p + (S.x < p ? -1 : 1) * LINE.clear;
  return x;
}
export const led = (S, y) => FORKS.some((f, i) => !S.world.side[i] && y > f.y - f.near - THIEF.sees);
export function words(S, g) {
  const b = BEDS.find(q => q.y1 > S.y && q.y0 - 2 <= g.y); if (g.lane != null && b) return ['Sleeping monkeys. Do your turning in the open snow, then keep your thumb still all the way past them.', { x: laneX(b, b.y0), y: b.y0 }];
  if (g.fork != null) { const f = FORKS[g.fork], s = S.world.side[g.fork]; return s ? [`He’s gone ${s < 0 ? 'left' : 'right'}. Follow him between his flags.`, { x: g.x, y: g.y }] : [(S.world.scarf === 2 ? 'You have your scarf, and his flags still count. ' : S.world.kept ? 'He keeps your scarf this time, but his flags still count. ' : 'Follow him at any three of the five rocks and you get your scarf back. ') + 'He waits until you’re close, then runs down the side you aren’t on: be ready to cross.', { x: f.x, y: f.y }]; }
  if (g.ball != null) { const B = S.world.ball; return ['These flags are for the snowball. Ski up behind it and push: it goes the way you’re skiing.', B ? { x: B.x, y: B.y } : { x: ROLL.x, y: ROLL.at }]; }
  return null;
}
export const spot = () => FORKS.at(-1).y + THIEF.down + 2, from = (S, k) => { const i = S.gates.findIndex(g => g.ball === 0), g = S.gates[k]; return g && g.ball > 0 ? i : k; };
export function afresh(S) { const W = S.world; Object.assign(W, { edge: 0, vx: 0, woke: 0, beds: BEDS.map(b => (b.y0 < S.y ? -1 : 0)), first: BEDS.map(() => 0), dash: BEDS.map(() => 0), hit: {}, ride: null, gags: {}, kept: 0, gain: 0, scarf: S.y >= THIEF.take ? 0 : 1, side: FORKS.map(f => (f.y - f.near - THIEF.sees < S.y ? 1 : 0)), ball: null, wet: null, made: ROLL.gates.map(() => 1) }); }
export const disturbed = S => S.world.ev.filter(e => e[1] === 'woke').map(e => ({ k: 'monkey', x: e[5], y: e[6] }));
export const tally = (S, most = 0) => { const n = BEDS.length - S.world.woke; return { label: 'Still asleep', n, text: `${n} of ${BEDS.length}`, best: !most ? '' : most > n ? 'best ' + most : most === n ? 'your best' : 'new best' }; };
