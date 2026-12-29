import { fallFrom } from './slalomimpact.js';
import { draws } from './slalomluck.js';
import { PICS, GATES, LAY as G } from './slalomforkslay.js';
export { G as LAYOUT, PICS, GATES };

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const r1 = v => Math.round(v * 10) / 10;

export const FORKS = { across: [7, 72, 64], start: [420, 110, 24], stop: 520, ease: 19, full: 12, throw: [8, 3], slide: [30, 0.85], shoot: [0.28, 0.5, 1.1], load: [0.025, 20, 0], glass: [0.2, 0.8, 0.8], rough: [2, 1.2], rock: 0.86, square: [28, 0.4, 38, 2], pole: 17, drag: [290, 15, 115], throwOut: 1.45, calm: [2.5, 1.2], round: [1.45, 70, 7], reach: [9.4, 5], hard: 2.4, bank: [4, 1, 46], fast: 4 };

const read = (y, k) => { const A = G.way; let i = 1; while (i < A.length - 1 && A[i][0] < y) i++; const s = j => { const a = A[Math.max(0, j - 1)], b = A[Math.min(A.length - 1, j + 1)]; return (b[k] - a[k]) / (b[0] - a[0] || 1); }, a = A[i - 1], b = A[i], h = b[0] - a[0], t = clamp((y - a[0]) / h, 0, 1), u = 1 - t; return a[k] * (1 + 2 * t) * u * u + b[k] * t * t * (3 - 2 * t) + h * t * u * (u * s(i - 1) - t * s(i)); };
export const middle = y => read(y, 1), half = y => read(y, 2);

const PARTS = [['bends', 'Round the bends', 0], ['glass', 'The glass', 700], ['rock', 'Through the rock', 1100], ['face', 'The long slide', 1460], ['necks', 'The narrow places', 1760], ['back', 'The long slide back', 2440], ['home', 'Home to camp', 2700]];
export function lay(S, P, L) {
  S.fast = (S.fast || 0) + (P.fast ?? FORKS.fast); delete S.light;
  S.world = { kind: 'forks', ev: [], top: 1, grip: 0, load: 0, th: 0, om: 0, slide: 0, sl: null, lead: 0, out: -9, q: 0, got: G.stones.map(() => 0), was: [0, 0], plow: 0, knock: -9, up: -9, flung: -9, fell: [], heavy: 1.25 };
  PARTS.forEach(([id, name, from], i) => { L.part(id, name, i ? from : undefined); const to = i + 1 < PARTS.length ? PARTS[i + 1][2] : Infinity; G.gates.forEach(([x, y, w = 14]) => { if (y >= from && y < to) L.gate(x, y - L.y, w); }); }); L.end = G.fin - 40;
}
export const WAIT = 2600;
export const STOWAWAY = { chance: [0, 0.35, 0.5, 1], on: null };
export const comes = S => { const { chance: c, on } = STOWAWAY; if (on != null) return on; const r = draws(S, 'stowaway'); return !!r && r() < c[Math.min(S.world.unseen || 0, c.length - 1)]; };
export const meets = (S, s) => { S.world.unseen = s.unseen || 0; };
export const keeps = (S, s) => { s.unseen = comes(S) ? 0 : (s.unseen || 0) + 1; };
export function afresh(S) {
  const W = S.world, on = W.got.map((t, i) => [t, i]).filter(q => q[0] > 0).sort((a, b) => a[0] - b[0]).slice(0, W.load);
  Object.assign(W, { sl: null, lead: 0, slide: 0, across: 0, out: -9, q: 0, plow: 0, knock: -9, up: -9, flung: -9, fell: [], at: null, got: W.got.map(t => (t ? -9 : 0)), ev: on.map(([, i], n) => [-9, 'stone', i, n + 1]) });
}
export const spot = S => S.gates.filter(g => g.y < G.rock[0][0]).at(-1).y + 1;

const within = ([a, b], y) => ss((y - a) / 20) * ss((b - y) / 20);
const most = (A, y) => { let k = 0; for (const q of A) if (y > q[0] && y < q[1]) k = Math.max(k, within(q, y)); return k; };
export const steep = y => most(G.steep, y), face = y => most(G.face, y), glass = y => most(G.glass, y), stony = y => most(G.rock, y);
const weight = n => { const [, m, k] = FORKS.load; return n <= m ? n : m + (n - m) * k; };
const say = (W, S, ...e) => W.ev.push([S.time, ...e]);
export const sledAt = (S, W = S.world) => [S.x + Math.sin(W.th) * FORKS.pole, S.y - Math.cos(W.th) * FORKS.pole];

export function step(S, dt, ev = [], down) {
  const W = S.world, F = FORKS; if (!S.started || S.ended) return; const t = S.time, n = weight(W.load), f = face(S.y);
  if (S.down > 0) { W.up = t; W.sl = null; W.slide *= Math.exp(-6 * dt); W.across = 0; W.was = [0, 0]; tow(S, W); return; }
  aim(S); const lead = S.tx - S.x, L = Math.abs(lead), d = Math.sign(lead), m = Math.min(1, n / F.full), go = Math.min(1, (S.speed + 6) / 42);
  { const want = d * Math.min(L * F.across[0], Math.sqrt(1.6 * F.stop * L), lerp(F.across[1], F.across[2], m)) * go, a = want * S.vx >= 0 && Math.abs(want) > Math.abs(S.vx) ? lerp(F.start[0], F.start[1], m * Math.min(1, L / F.start[2])) : F.stop; S.vx += clamp((want - S.vx) * Math.min(1, F.ease * dt), -a * dt, a * dt); }
  if (!W.sl || W.sl.d !== d) { if (L > F.throw[0] && S.speed > 28) { W.lead += dt; if (W.lead > 0.03) { say(W, S, W.sl ? 'flip' : 'slide', d); W.sl = { d, t0: t, x0: S.x, v0: S.speed }; W.lead = 0; } } else W.lead = 0; }
  W.drive = !!W.sl;
  if (W.sl) {
    const Q = W.sl; S.speed = Math.max(S.speed - F.slide[0] * (1 - f) * dt, Math.min(S.speed, Q.v0 * F.slide[1]));
    if (lead * Q.d < F.throw[1]) { const q = ss((t - Q.t0) / F.shoot[1]); W.q = q; W.out = t; W.sl = null; say(W, S, 'out', r1(q), Q.d); S.speed += 14 * q; }
  }
  const side = W.sl || (f > 0.5 && t - W.out < 0.6); W.slide += ((side ? 1 : 0) - W.slide) * Math.min(1, (W.sl ? 16 : 11) * dt); if (W.sl) W.to = W.sl.d; W.across = W.slide > 0.02 ? W.slide * (W.to || 1) : 0;
  W.top = (1 + F.load[0] * n) * (1 + F.shoot[0] * W.q * Math.exp(-(t - W.out) / F.shoot[2]));
  const c = middle(S.y), e = S.x - c, w = half(S.y) + APRON * near(S.y, Math.sign(e)), over = Math.abs(e) - (w - F.bank[0]);
  if (over > 0) { const k = clamp(over / F.bank[0], 0, 1); S.speed = Math.max(Math.min(S.speed, F.bank[2]), S.speed * (1 - F.bank[1] * k * dt)); if (k > 0.35 && !W.plow) { W.plow = 1; say(W, S, 'plow', Math.sign(e)); spill(S, W, near(S.y, Math.sign(e)) > 0 ? -54 * Math.sign(e) : S.vx * 0.5); S.stumble = { at: t, side: Math.sign(e) }; ev.push({ wobble: true }); if (W.sl) { W.sl = null; W.out = W.flung = t; W.q = 0; } } if (over > F.bank[0]) { const m = (over - F.bank[0]) * Math.sign(e); if (hits(S, W, e, ev, down)) return; S.x -= m; S.tx = clamp(S.tx - m, 3, 97); if (S.vx * e > 0) S.vx *= Math.exp(-18 * dt); } } else if (over < -3) W.plow = 0;
  const ax = (S.vx - W.was[0]) / dt, ay = (S.speed - W.was[1]) / dt; W.was = [S.vx, S.speed];
  swing(S, W, dt, clamp(ax, -600, 600), clamp(ay, -140, 60), ev); W.at = sledAt(S, W);
}
function aim(S) { let lo = 97, hi = 3; for (let y = S.y; y <= S.y + 120; y += 30) { lo = Math.min(lo, middle(y) - half(y) - 8); hi = Math.max(hi, middle(y) + half(y) + 8); } const at = S.raw != null && clamp(S.raw, 3, 97) === S.tx ? S.raw : S.tx, to = clamp(at, Math.max(3, lo), Math.min(97, hi)); if (to === at) return; S.carry = (S.carry || 0) + to - at; S.tx = S.raw = to; }
function tow(S, W) { const [x, y] = W.at || sledAt(S, W), w = half(y) - 2.5, a = clamp(x, middle(y) - w, middle(y) + w) - S.x, b = y - S.y; W.om = 0; if (b < 0) W.th = Math.atan2(a, -b); W.at = sledAt(S, W); }
export const WALLS = { [-1]: [[1086, 1165]], 1: [[1110, 1265]] };
export const APRON = 4, BESIDE = 5, walled = (y, d) => (WALLS[d] || []).some(([a, b]) => y > a && y < b), near = (y, d) => (WALLS[d] || []).reduce((k, [a, b]) => Math.max(k, ss((y - a + 26) / 26) * ss((b + 26 - y) / 26)), 0);
function hits(S, W, e, ev, down) {
  const F = FORKS, y = S.y, d = Math.sign(e), at = (middle(y + 2) - middle(y - 2)) / 4 + d * (half(y + 2) - half(y - 2)) / 4, n = Math.hypot(1, at), vn = (S.vx - at * S.speed) * d / n; if (!down || !walled(y, d) || !(W.sl || S.time - W.flung < 0.35) || S.speed < F.square[2] || S.time - W.up < F.square[3] || vn < F.square[0] || vn < F.square[1] * Math.hypot(S.vx, S.speed)) return false;
  const v = Math.hypot(S.vx, S.speed), o = { x: r1(S.x + 2 * d), y: r1(y), r: 1, kind: 'rock' }, st = fallFrom(S, { v, vn, square: clamp(vn / v, 0, 1), nx: -d / n, ny: 0, side: -d }, 0.8, 'rock', o.x, o.y, ev, {});
  Object.assign(st, { how: 'side', slide: 1, spin: -d, up: 1, gear: [] }); st.hit.how = 'side'; st.slide *= 0.4; S.vx = -0.3 * d * Math.abs(S.vx); S.x -= d; for (let i = 0; i < 2; i++) spill(S, W, -d * (74 + 24 * i), 26 - 20 * i); say(W, S, 'crash', d, r1(vn)); down(S, 'rock', o, null, st);
  const f = S.fall, l = S.grooves && S.grooves.at(-1); if (f.dist > 0) { f.dx = clamp((middle(f.y + f.dist) - f.x) * 0.6 / f.dist, -0.9, 0.9); if (l) l.x1 = f.x + f.dx * f.dist; } { const y = f.y + f.dist, c = middle(y), w = half(y) - 9; S.rise = clamp(f.x + f.dx * f.dist, c - w, c + w); }
  ev.push({ fall: o, hit: st.hit }); return true;
}
function spill(S, W, vx = S.vx * 0.5, vy = S.speed * 0.5) { if (!W.load) return; W.load--; const [x, y] = sledAt(S, W); W.fell.push([S.time, r1(x), r1(y), r1(vx), r1(vy)]); say(W, S, 'spill', W.load); }
function swing(S, W, dt, ax, ay, ev) {
  const F = FORKS, t = S.time, k = glass(S.y), b = stony(S.y), A = Math.max(F.drag[2], F.drag[0] - F.drag[1] * weight(W.load)) * lerp(1, F.glass[2], k) * lerp(1, F.rough[1], b), out = F.throwOut * lerp(1, F.glass[1], k), calm = lerp(F.calm[0], F.calm[1], Math.min(1, weight(W.load) / F.full)) * lerp(1, F.glass[0], k) * lerp(1, F.rough[0], b);
  for (let i = 0; i < 2; i++) { const h = dt / 2, s = Math.sin(W.th), c = Math.cos(W.th); W.om += ((-out * ax * c - (ay + A) * s) / F.pole - calm * W.om - (Math.abs(W.th) > F.round[0] ? (W.th - Math.sign(W.th) * F.round[0]) * F.round[1] + W.om * F.round[2] : 0)) * h; W.th = clamp(W.th + W.om * h, -2, 2); if (Math.abs(W.th) >= 2) W.om *= -0.2; }
  const [x, y] = sledAt(S, W), e = x - middle(y), w = half(y) - 2.5 + BESIDE * (1 - near(y, Math.sign(e)));
  if (Math.abs(e) > w) { const to = middle(y) + Math.sign(e) * w, s = clamp((to - S.x) / F.pole, -1, 1); W.th = Math.asin(s) * (Math.cos(W.th) < 0 ? 1 : 1); if (W.om * e > 0) { if (Math.abs(W.om) > 1.2 && t - W.knock > 0.5) { W.knock = t; say(W, S, 'knock', r1(x), r1(y), r1(Math.abs(W.om))); if (stony(y) > 0.5) { S.speed *= F.rock; ev.push({ wobble: true }); } if (Math.abs(W.om) > F.hard && S.speed > 25) spill(S, W); } W.om *= -0.25; } }
  for (const g of S.gates) { if (Math.abs(g.y - y) > 20 || (g.hit && t - g.hit.at < 0.5)) continue; for (const i of [0, 1]) { const px = g.x + (i ? 0.5 : -0.5) * g.w, s = Math.sin(W.th), c = -Math.cos(W.th), u = (px - x) * s + (g.y - y) * c, v = (px - x) * -c + (g.y - y) * s; if (u > 1.2 - F.pole && u < 6.2 && Math.abs(v) < (u < -6.2 ? 1.7 : 3)) { const vx = S.vx + W.om * Math.cos(W.th) * (u + F.pole), vy = S.speed + W.om * Math.sin(W.th) * (u + F.pole), k = Math.hypot(vx, vy) || 1; g.hit = { i, x: px, at: t, ux: vx / k, uy: vy / k, a: 1.1, dir: Math.sign(vx) || 1, mode: 'flex' }; say(W, S, 'flag', r1(px), r1(g.y)); } } }
  G.stones.forEach(([bx, by], i) => { if (W.got[i] || Math.hypot(bx - S.x, by - S.y) > 3.2 || S.down > 0) return; const d = Math.sign(bx - S.x) || 1; W.got[i] = -1; W.fell.push([t, bx, by, r1(S.vx * 0.5 + 16 * d), r1(S.speed * 0.75)]); say(W, S, 'kick', i); S.speed *= F.rock; S.stumble = { at: t, side: d }; ev.push({ wobble: true }); });
  G.stones.forEach(([bx, by], i) => { if (W.got[i] || Math.abs(by - y) > 14) return; const s = Math.sin(W.th), c = -Math.cos(W.th), u = (bx - x) * s + (by - y) * c, v = (bx - x) * -c + (by - y) * s; if (Math.abs(u) < F.reach[0] && Math.abs(v) < F.reach[1]) { W.got[i] = t; W.load++; say(W, S, 'stone', i, W.load); } });
}

export function words(S, g) {
  if (!g) return ['Camp is at the bottom. Straight in, with everything you’ve gathered.', { x: 50, y: G.fin - 40 }];
  const at = { x: g.x, y: g.y }, y = g.y; if (y < G.steep[0][0] - 24) return ['The black stones are meteorites. As you turn, the sled swings out behind you: swing it over one, and it’s yours.', at];
  if (face(y) > 0.3) return ['The long blue face. Point your thumb at the next flags as soon as you’re through the last ones: she slides all the way across to them, and a full sled is slow to get going.', at];
  if (stony(y) > 0.3) return ['Rock on both sides. Turn early, while the sled has room to swing, and never slide into the rock.', at];
  if (glass(y) > 0.3) return ['Dark ice, polished smooth. You turn as you did, but the sled swings much further, and goes on swinging. One turn for each pair of flags, and let it swing.', at];
  if (steep(y) > 0.3 || y < G.steep[0][1]) return ['The next flags are far across the ice. Throw your thumb over as soon as you’re through the last ones: she turns sideways, slides across to them, and shoots out.', at];
  return null;
}

export function path(S) {
  const A = G.thumb, y = S.y; let i = 0; while (i < A.length - 1 && A[i + 1][0] <= y) i++; const a = A[i], b = A[i + 1];
  return !b || b[2] ? a[1] : lerp(a[1], b[1], clamp((y - a[0]) / (b[0] - a[0]), 0, 1));
}
