import { askTap, tapSettled } from './slalomtap.js';
import { levelLand } from './slalomlevel.js';
import { lies, swells } from './slalomswell.js';
import { SNOW } from './slalomlongwayland.js';
import { PICS, LAY as Y } from './slalomlongwaylay.js';
export { PICS };
export const LAYOUT = Y;
export const OLD = 11;

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const r1 = v => Math.round(v * 10) / 10;

export const PACK = { fast: 10, near: 14, come: 5, bank: [0.07, 3.2, 1.3], air: [1.2, 0.18], plain: 0.42, high: 5.4, tap: { early: 0.75, late: 0.3, own: 0.08 }, beat: [0.24, 0.08], off: 0.62,
  flame: { start: 0.25, clean: 0.12, touch: -0.2, miss: -0.5, skid: 0.5, fire: 0.25, fast: 0.09, slow: 0.05 }, snow: { high: 1.17, low: 0.88, hi: 27, width: 20, start: 0.55 }, look: [4.5, 0.075] };
export const FIRES = new Set(Y.fires.map(f => f[6])).size;
export const WAIT = 6400;
export const keepsThumb = () => true;

const along = P => {
  const n = P.length, h = [], d = [], m = [];
  for (let i = 0; i < n - 1; i++) { h[i] = P[i + 1][1] - P[i][1]; d[i] = (P[i + 1][0] - P[i][0]) / h[i]; }
  m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) { const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1]; m[i] = d[i - 1] * d[i] <= 0 ? 0 : (a + b) / (a / d[i - 1] + b / d[i]); }
  return y => { if (y <= P[0][1]) return P[0][0]; if (y >= P[n - 1][1]) return P[n - 1][0]; let i = 0; while (y > P[i + 1][1]) i++; const t = (y - P[i][1]) / h[i], a = t * t * (3 - 2 * t), b = t * (1 - t); return P[i][0] * (1 - a) + P[i + 1][0] * a + h[i] * b * ((1 - t) * m[i] - t * m[i + 1]); };
};
export const LEFT = along(Y.left), RIGHT = along(Y.right);
export const FORKS = Y.forks.map(f => { const wall = along(f.lean.map(([y, x]) => [x, y])), [b, g] = Y.gates.filter(q => q[2] < f.nose - 20).slice(-2); return { ...f, wall, pick: g[2] - ((b[0] - g[0]) * f.snow > 0 ? 18 : 60), part: y => lerp(g[0], wall(f.nose), clamp((y - g[2]) / (f.nose - g[2]), 0, 1)) }; });
export const which = y => { const i = FORKS.findIndex(f => y < f.end + 40); return i < 0 ? FORKS.length - 1 : i; };
export const wallAt = y => FORKS[which(y)].wall(y), walled = (y, a = 0, b = a) => { const f = FORKS[which(y)]; return y > f.nose - a && y < f.end + b; };
export const heaped = (x, y) => { const f = FORKS[which(y)]; return y > f.from + 10 && y < f.to - 24 && (x - f.wall(y)) * f.snow > 0; };
export const inSnow = (x, y) => { const f = FORKS[which(y)]; return y > f.from && y < f.to && (x - f.wall(y)) * f.snow > 0; };
export const sideOf = (S, y = S.y) => S.world.sides[which(y)], lineOf = S => y => (sideOf(S, y) > 0 ? RIGHT : LEFT)(y);
const CREST = { up: 62, down: 40, clear: 11.5, pull: 5.5, most: 40 };
const TUMBLE = { most: 34, wall: 11, room: 3.4, t: 0.95, up: 1.45 };
const MEND = { own: 1.7, long: 2.8, far: 130, more: 2, room: 2.6, see: 30, most: 58, fast: 60, out: 150 };
const POST = { r: 2.9, slows: 0.08 };
export const TREE = { from: 12, air: 0.62, tap: { early: 0.75, late: 0.1, own: 0.05 } }, STAR = { lead: 2.1, fall: 1, r: 3.4, near: 10, gain: 0.12 };
export const SNOWS = lies(SNOW), ROLL = { run: 3.6, back: 2.4, most: [-0.18, 0.28], over: 1.024 };
const PLAIN = [...FORKS.map(f => [f.nose - 60, f.nose + 30]), [Y.trunk.y - 50, Y.trunk.y + 30]], calm = (x, y) => (inSnow(x, y) ? 0 : PLAIN.reduce((k, [a, b]) => k * (1 - ss((y - a + 30) / 30) * ss((b + 30 - y) / 30)), ss((y - 60) / 50) * ss((Y.lip - 70 - y) / 50)));
const roll = swells(SNOWS, calm, ROLL);
export const level = S => S.y > Y.lip - 70 || inSnow(S.x, S.y) || Math.abs(S.y - Y.trunk.y) < 40;
export function bankAt(x, y) {
  for (const [, fy, px, how] of Y.fires) {
    if (how === 'gate' || how === 'den' || Math.abs(y - fy) > 78 || (x - 50) * (px - 50) < 0) continue;
    const q = px > 50 ? 1 : -1, out = q * (x - 50) - (q * (px - 50) - 9); return ss(out / 11) * ss((78 - Math.abs(y - fy)) / 40);
  }
  return 0;
}

export function lay(S, P, L) {
  S.fast = (S.fast || 0) + PACK.fast + (P.fast || 0) + Y.fast;
  S.world = { kind: 'longway', led: 1, swell: { top: 1 }, lip: Y.lip, ev: [], lit: Y.fires.map(() => 0), n: 0, torch: 1, fi: 0, flame: PACK.flame.start, skid: 0, row: 0, den: 0, by: 99, bk: 0, top: 1, leap: null, up: 0, had: 0, sides: FORKS.map(f => -f.snow), sideAt: -9, sky: Y.stars.map(() => 0), hole: Y.stars.map(() => 0), past: 0, tap: askTap('tree', Y.trunk.y - TREE.from, TREE.tap) };
  const parts = [['first', 'The first fire', 0], ['stand', 'The old spruces', 548], ['gully', 'The snow gully', 742], ['rocks', 'The boulders', 1120], ['wall', 'The great wall', 1470], ['stars', 'The falling stars', 2150], ['last', 'The last fire', 2540]];
  for (const [x, w, y] of Y.gates) { const p = parts[0]; if (p && y > p[2]) { L.part(p[0], p[1]); parts.shift(); } const q = L.gate(x, y - L.y, w), a = Y.alts.find(a => a[2] === y); if (a) q.alt = { x: a[0], w: a[1], plain: 1 }; }
  S.ramps.push({ x: Y.hop[0], y: Y.hop[1], half: Y.hop[2], air: 0.62, roll: true });
  S.ramps.push({ x: 50, y: Y.lip, half: 60, air: PACK.plain, roll: true, lip: true });
  S.obs.push({ x: Y.start[0], y: Y.start[1], r: 1.5, kind: 'rock', edge: 1 });
  for (const [x, y, v, k, , slim = 1] of Y.trees) if (x > 0 && x < 100 && y > 6) S.obs.push({ x, y, r: r1((v === OLD ? 2.3 : v > 7 ? 1.2 : 1.7) * k * (0.6 + 0.4 * slim)), kind: 'tree', edge: 1, big: true });
  for (const [x, y, r] of Y.rocks) if (x > -r && x < 100 + r) S.obs.push({ x, y, r: r1(r * 0.76), kind: 'rock', edge: 1, big: true });
  S.obs.push({ x: Y.trunk.x, y: Y.trunk.y, half: Y.trunk.half, kind: 'log', edge: 1, big: true });
  for (const [i, [x, y]] of Y.stars.entries()) S.obs.push({ x, y, r: STAR.r * 0.76, kind: 'rock', edge: 1, big: true, star: i + 1, hit: true });
  S.obs.sort((a, b) => a.y - b.y);
}

const gone = (S, side, y) => !!side && sideOf(S, y) !== side;
export const strings = S => ({ all: Y.ribbons.reduce((n, [side, at]) => n + (gone(S, side, at[0][1]) ? 0 : at.length), 0), items: Y.ribbons.flatMap(([side, at], s) => at.map(([x, y], j) => ({ x, y, s, j, ...(side ? { side, off: gone(S, side, y) } : {}) }))) });
function putAway(S) {
  const C = S.collect; if (!C || !C.ready) return;
  for (const it of C.items) if (it.side && !it.got && !it.passed && !!it.off !== gone(S, it.side, it.y)) { it.off = !it.off; it.turn = S.time; }
  C.all = C.items.filter(it => it.got || !it.off).length;
}

const ledge = o => o.kind === 'rock' && o.y > Y.hop[1] - 6 && o.y < Y.hop[1] + 16 && o.x > wallAt(o.y) + 5;
function tumble(S) {
  const W = S.world, f = S.fall, o = f.o || {}, side = sideOf(S), line = lineOf(S);
  if (f.what === 'finish' || S.y > Y.fin) return;
  const band = side > 0 && ledge(o), over = band ? Y.hop[1] + 21 : o.kind === 'log' ? o.y + 9 : 0;
  if (band) for (const q of S.obs) if (ledge(q)) q.hit = true;
  const g = S.gates[S.next], most = over ? over + 8 : Math.max(S.y + 3, Math.min(S.y + TUMBLE.most, g ? g.y - 2.5 : 1e9)), want = over || S.y + clamp(f.dist, 9, 24);
  const near = [...S.obs, ...Y.fires.map(([x, y]) => ({ x, y, r: 1.5 }))].filter(q => q.y > S.y - 20 && q.y < most + 20 && q.kind !== 'log' && !(band && q.hit));
  const step = (x, y) => { const to = line(y), k = Math.sign(to - x); let v = x; while (Math.abs(to - v) > 0.5) { const n = Math.abs(to - v) < 1 ? to : v + k; if (near.some(q => Math.hypot(n - q.x, y - q.y) < q.r * 1.3 + 2.4)) break; v = n; } return v; };
  let best = null;
  for (let y = over || S.y + 1; y <= most; y += 2) for (let x = 7; x <= 93; x += 2) {
    const dx = x - f.x, dy = y - f.y; if (Math.abs(dx) > 26) continue;
    if (walled(y) && (x - wallAt(y)) * side < TUMBLE.wall) continue;
    let room = 9; for (const q of near) { const X = q.x - f.x, Z = q.y - f.y, p = clamp((X * dx + Z * dy) / (dx * dx + dy * dy), 0, 1), d = Math.min(Math.hypot(dx * p - X, dy * p - Z) - Math.min(q.r * 1.3 + 1.8, Math.hypot(X, Z) - 0.05), Math.hypot(x - q.x, y - q.y) - q.r * 1.3 - TUMBLE.room); if (d < room) room = d; }
    const c = Math.abs(y - want) * 0.5 + Math.abs(step(x, y) - line(y)) * 0.6 + Math.abs(x - line(y)) * 0.12 + Math.max(0, Math.abs(dx) - Math.abs(dy) * 0.7) * 0.5 + Math.abs(dx) * 0.2 + (room < 0 ? 40 - room * 20 : (9 - room) * 0.4);
    if (!best || c < best[0]) best = [c, x, y];
  }
  if (!best) return;
  const [, x, y] = best; f.dist = Math.max(0.5, y - f.y); f.dx = (x - f.x) / f.dist; f.t = clamp(Math.hypot(x - f.x, f.dist) * 2 / Math.max(f.v, 30), 0.45, TUMBLE.t); f.over = over ? 1 : 0; f.climb = null;
  if (f.up) f.up = Math.min(f.up, TUMBLE.up); S.down = f.t + (f.up || TUMBLE.up);
  if (S.grooves && S.grooves.length) S.grooves.pop();
  (W.slid || (W.slid = [])).push([f.x, f.y, x, y, S.time, f.t]);
  S.rise = step(x, y);
}
const safe = S => { const m = S.world.mend; return !!m && (S.time - m.t < MEND.long + m.n * MEND.more && S.y < m.y + MEND.far * (1 + m.n) || S.time - (m.on ?? -9) < 0.5 && S.time - m.t < 9); };
const beside = (S, room) => { if (walled(S.y)) { const w = wallAt(S.y), k = sideOf(S), keep = v => ((v - w) * k < room ? w + room * k : v); S.x = keep(S.x); S.tx = keep(S.tx); } };
function piled(S, line) {
  const of = new Set(), by = S.obs.filter(o => o.kind !== 'log' && o.r && !ledge(o) && !(o.star && !S.world.hole[o.star - 1]) && o.y - S.y > -o.r - 1 && o.y - S.y < 16); let a = S.x, b = S.x, n;
  do { n = of.size; for (const o of by) if (!of.has(o) && o.x - o.r - 3 < b && o.x + o.r + 3 > a) { of.add(o); a = Math.min(a, o.x - o.r - 3); b = Math.max(b, o.x + o.r + 3); } } while (of.size > n);
  const to = line(S.y + 8), l = S.x - a + (a < 5 ? 99 : 0) + (to > S.x ? 2 : 0), r = b - S.x + (b > 95 ? 99 : 0) + (to < S.x ? 2 : 0);
  return of.size > 1 ? { of, q: l < r ? -1 : 1 } : null;
}
function mended(S, dt) {
  const W = S.world, m = W.mend, line = lineOf(S);
  if (!safe(S)) { W.mend = null; return; }
  if (m.own && (S.raw ?? null) !== m.raw) m.own = 0;
  if (m.own && S.time - m.t < MEND.own) S.tx = line(S.y + 12);
  if (S.air > 0) return;
  const x0 = S.x, near = [], pile = piled(S, line);
  beside(S, 6);
  for (const o of S.obs) {
    const dy = o.y - S.y; if (dy > MEND.see) break; if (o.kind === 'log' && Math.abs(dy) < 4 && Math.abs(S.x - o.x) > o.half - 3) o.hit = true;
    if (dy < -9 || o.kind === 'log') continue;
    if (o.star && !W.hole[o.star - 1]) continue;
    if (ledge(o) && S.x > wallAt(S.y)) { o.hit = true; if (dy > 0 && dy < 14) S.speed = Math.max(S.speed, 34); if (dy > 0 && dy < 6 && (S.y > Y.hop[1] + 1 ? Math.abs(S.x - o.x) < o.r + 3 : o.y < Y.hop[1] && Math.abs(S.x - o.x) < o.r + 1.2)) { S.air = 0.5; S.flight = { air: S.air, zone: null, jump: true }; } continue; }
    const R = o.r + 1.6 + MEND.room; if (Math.abs(dy) < 8) o.hit = true;
    let q = Math.sign(line(o.y) - o.x) || 1; if (walled(o.y) && Math.abs(o.x - wallAt(o.y)) < 8) q = sideOf(S, o.y); else if (pile && pile.of.has(o)) q = pile.q; else if ((S.x - o.x) * q < -R * 0.6) q = -q;
    const aside = v => { const need = R - (v - o.x) * q; return need > 0 ? v + q * Math.min(need, Math.min(MEND.most, need * (3 + 70 / Math.max(3, dy + 4))) * dt) : v; };
    if (Math.abs(dy) < R && Math.abs(S.x - o.x) < R) m.on = S.time;
    if (dy > -R) { const was = S.x; S.x = aside(S.x); S.tx = aside(S.tx); if (S.x !== was && S.vx * q < 0) S.vx = 0; }
    near.push(o);
  }
  S.x = clamp(S.x, x0 - MEND.fast * dt, x0 + MEND.fast * dt);
  let left = MEND.out * dt;
  for (const o of near) {
    const dx = S.x - o.x, d = Math.hypot(dx, o.y - S.y), R0 = o.r + 1.3; if (d < R0) { const out = Math.min(R0 - d, left); left -= out; S.x += (d ? dx / d : Math.sign(line(o.y) - o.x) || 1) * out; S.y += (d ? (S.y - o.y) / d : 0) * out; S.vx = 0; S.speed *= 1 - Math.min(1, 3 * dt); }
  }
}

export function step(S, dt, ev) {
  const W = S.world; if (!S.started || S.ended) return;
  const say = (k, ...a) => W.ev.push([S.time, k, ...a]), flying = S.air > 0, lying = S.down > 0;
  const F = PACK.flame, burn = d => { W.flame = clamp(W.flame + d, 0, 1); };
  if (!flying && !lying) W.skid = Math.max(W.skid, S.pivot || 0);
  if (ev) for (const e of ev) {
    if (e.pole) W.hit = 1;
    if (e.gate && !e.flown) { const clean = e.made && !W.hit && W.skid < F.skid; W.row = clean ? W.row + 1 : 0; const was = W.flame; burn(!e.made ? F.miss : W.hit ? F.touch : clean ? F.clean : F.clean * 0.25); say('burn', r1(S.x), r1(S.y), W.row, Math.round(100 * was), Math.round(100 * W.flame), inSnow(S.x, S.y) ? 1 : 0); W.hit = 0; W.skid = 0; }
    if (e.fall) W.flame = 0;
    if (e.fall && S.fall) tumble(S);
    if (e.fall && W.torch) { W.torch = 0; say('out', r1(S.x), r1(S.y)); }
    if (e.gate && !e.flown) { say('gate', e.gate.n, e.made ? 1 : 0); if (e.made && !W.torch && !Y.fires.some(f => f[1] === e.gate.y)) { W.torch = 1; say('again', r1(S.x)); } }
    if (e.jump && e.jump.lip) off(S, W, say); else if (e.jump) say('hop', r1(S.x), r1(S.y));
    if (e.land) { say('land', r1(S.x), r1(S.y), W.leap && !W.leap.down ? W.leap.n : -1); if (W.leap && !W.leap.down) { W.leap.down = S.time; W.up = 0; if (S.y < Y.rough[1]) { say('rough', r1(S.x), r1(S.y)); if (!e.crash) S.speed *= 1 - levelLand(S); } } }
  }
  const k = which(S.y), F2 = FORKS[k], side = W.sides[k];
  if (S.y < F2.nose) { const m = F2.part(S.y), to = S.x + (S.tx - S.x) * 0.85, want = to > m + (side < 0 ? 5 : -5) ? 1 : -1; if (S.y > F2.pick && want !== side) { W.sides[k] = want; W.sideAt = S.time; if (S.y > F2.open) say('side', want === F2.snow ? 1 : -1, want); } }
  else if (S.y < F2.end && !lying && (S.x - F2.wall(S.y)) * side < -6) { W.sides[k] = -side; W.sideAt = S.time; }
  putAway(S);
  if (!flying && !lying && S.y > F2.nose - CREST.up && S.y < F2.nose + CREST.down) {
    const m = F2.wall(S.y), q = W.sides[k], slip = v => { const d = (v - m) * q; return d < CREST.clear ? v + q * Math.min((CREST.clear - d) * CREST.pull, CREST.most) * dt : v; }; S.x = slip(S.x); S.tx = slip(S.tx);
  }
  if (ev) for (const e of ev) if (e.up) { const n = W.mend && S.time - W.mend.t < 7 ? Math.min(W.mend.n + 1, 2) : 0; W.mend = { t: S.time, y: S.y, n, raw: S.raw ?? null, own: 1 }; S.hold = false; }
  if (W.mend && !lying) mended(S, dt);
  if (flying && !lying) { const x0 = S.x; beside(S, 4); S.x = clamp(S.x, x0 - MEND.fast * dt, x0 + MEND.fast * dt); }
  if (W.tap.name === 'tree') {
    const T = Y.trunk, on = sideOf(S, T.y) < 0 && S.x < T.x + T.half + 2.5; W.tap.quiet = on ? 0 : 1;
    if (on && (W.tap.t != null || safe(S)) && !flying && !lying && S.y >= T.y - (W.tap.t != null ? TREE.from : 8) && S.y < T.y - 2) { S.speed = Math.max(S.speed, 34); if (safe(S)) S.vx = clamp(S.vx, -10, 10); S.air = TREE.air; S.flight = { air: S.air, zone: null, jump: true }; tapSettled(S); burn(F.clean); say('tree', r1(S.x), r1(S.y), Math.round(100 * W.flame)); W.tap = askTap('pack', Y.lip, PACK.tap); }
    else if (S.y > T.y + 5) W.tap = askTap('pack', Y.lip, PACK.tap);
  }
  for (let i = 0; i < Y.stars.length; i++) {
    const [x, y] = Y.stars[i];
    if (!W.sky[i]) { if (S.y > y - Math.max(45, S.speed) * STAR.lead && S.y < y - 30) { W.sky[i] = S.time; say('star', i); } }
    else if (!W.hole[i] && S.time - W.sky[i] >= STAR.fall) { W.hole[i] = S.time; const o = S.obs.find(o => o.star === i + 1); if (o) o.hit = false; say('hole', i); }
    if (W.past === i && S.y > y) { W.past++; const d = Math.abs(S.x - x); if (W.hole[i] && d < STAR.near && !lying && !flying) { burn(STAR.gain); say('caught', i, r1(S.x), r1(S.y), Math.round(100 * W.flame)); } }
  }
  if (!flying && !lying) for (const [i, [x, y]] of Y.fires.entries()) { const dx = S.x - x, dy = S.y - y, d = Math.hypot(dx, dy); if (d >= POST.r) continue; S.x = x + (dx < 0 ? -1 : 1) * Math.sqrt(POST.r ** 2 - dy * dy); S.vx = 0; if (W.knock !== i) { W.knock = i; S.speed *= 1 - POST.slows; say('knock', i); } }
  while (Y.fires[W.fi] && Y.fires[W.fi][5] && S.y > FORKS[which(Y.fires[W.fi][1])].nose && Y.fires[W.fi][5] !== sideOf(S, Y.fires[W.fi][1])) { W.fi++; W.by = 99; }
  const f = Y.fires[W.fi];
  if (f && !lying) {
    const [fx, fy] = f, near = PACK.near, d = Math.hypot(S.x - fx, (S.y - fy) * 1.2); W.by = Math.min(W.by, d);
    if (W.torch && d < near && S.y > fy - near * 0.72) { W.lit[W.fi] = Math.max(0.01, S.time); W.n++; burn(F.fire); S.speed += PACK.come; say('fire', W.fi, r1(S.x), r1(S.y), W.n); if (f[3] === 'den') W.den = 1; W.fi++; W.by = 99; }
    else if (S.y > fy + 9) { say('dark', W.fi, r1(W.by)); W.fi++; W.by = 99; }
  }
  if (W.den === 1 && S.y > Y.den[1] - 74) { W.den = 2; say('den', r1(S.x)); }
  const b = flying || lying ? 0 : bankAt(S.x, S.y);
  if (b > W.bk) W.bk = Math.min(b, W.bk + PACK.bank[1] * dt); else W.bk = Math.max(0, W.bk - dt / PACK.bank[2]);
  const deep = !flying && !lying && inSnow(S.x, S.y); if (deep && !S.powders.length) S.powders = [{ y0: F2.from, y1: F2.to, ...PACK.snow }]; else if (!deep && S.powders.length && !flying) S.powders = [];
  W.top = (1 - F.slow + (F.slow + F.fast) * W.flame) * (1 + PACK.bank[0] * W.bk) * roll(S, W, dt);
  const q = W.leap;
  if (q && q.n < 0 && !q.down && W.tap.t != null && flying) { q.n = W.n; q.at = S.time; q.from = W.up; S.air = airOf(W); S.flight = { air: S.air, zone: null, jump: true, over: Y.rough[1] }; tapSettled(S); say('leap', W.n, r1(S.x), r1(S.y), r1(S.air), W.leap.beat); }
  if (q && q.n < 0 && !q.told && S.time - W.tap.at > W.tap.late) { q.told = 1; tapSettled(S); }
  if (q && !q.down && S.flight) { const p = clamp(1 - S.air / S.flight.air, 0, 1), T = S.flight.air; W.up = (q.from || 0) * (1 - p) + (q.n < 0 ? 9 : PACK.high) * T * T * 4 * p * (1 - p); } else W.up = 0;
  if (lying && S.fall && S.fall.over && S.fall.t) { const p = clamp((S.time - S.fall.at) / S.fall.t, 0, 1); W.up = 18 * p * (1 - p); }
}
export const beatOf = t => { const [a, b] = PACK.beat; return t < -a ? lerp(1, PACK.off, (-a - t) / (PACK.tap.early - a)) : t > b ? lerp(1, PACK.off, (t - b) / (PACK.tap.late - b)) : 1; };
const airOf = W => (PACK.air[0] + PACK.air[1] * W.n) * (W.leap.beat = beatOf(W.tap.t));
function off(S, W, say) {
  const go = W.tap.t != null; W.leap = { at: S.time, n: go ? W.n : -1, from: 0 };
  if (go) { S.air = airOf(W); S.flight = { air: S.air, zone: null, jump: true, over: Y.rough[1] }; tapSettled(S); say('leap', W.n, r1(S.x), r1(S.y), r1(S.air), W.leap.beat); } else say('over', r1(S.x));
}

export function path(S) {
  const y = S.y + PACK.look[0] + (S.speed || 40) * PACK.look[1], l = S.world.line, k = which(S.y); return ((l ? l[k] : S.y > FORKS[k].open ? S.world.sides[k] : 0) > 0 ? RIGHT : LEFT)(y);
}
export function words(S, g) {
  const W = S.world, f = Y.fires[W.fi], k = FORKS[which(g.y)];
  if (g.alt && S.y < k.nose) return ['A wall of rock, and two ways past it. Lean for the side you want and its gates light up. The pale, heaped snow is deep: long round turns float you through it.', { x: k.wall(k.nose) + 22 * k.snow, y: k.nose }];
  if (f && f[1] > S.y && f[1] <= g.y + 1) return ['Ski close by the lamp: your torch lights it, and a wolf made of stars comes to run with you.', { x: f[2], y: f[1] }];
  if (S.y < Y.lip && g.y > Y.lip - 130) return ['The last rise. Tap just as you reach its edge, and the whole pack leaps with you. The more wolves, the further you all go, right over the rough ice.', { x: 50, y: Y.lip }];
  return null;
}
export const spot = S => S.gates.filter(g => g.y < Y.fires.at(-1)[1] - 20).at(-1).y + 1;
export function afresh(S) {
  const W = S.world; W.lit = W.lit.map(() => 0); W.fi = Y.fires.filter(f => f[1] < S.y).length; W.n = W.had = 0; W.den = 0; W.torch = 1; W.leap = null; W.past = Y.stars.filter(q => q[1] < S.y).length; W.sky = W.sky.map(() => 0); W.hole = W.hole.map(() => 0);
  for (const o of S.obs) if (o.star) o.hit = true; W.tap = S.y < Y.trunk.y - 30 ? askTap('tree', Y.trunk.y - TREE.from, TREE.tap) : askTap('pack', Y.lip, PACK.tap);
  for (const [i, f] of FORKS.entries()) if (S.y > f.nose && S.y < f.end) W.sides[i] = S.x > f.wall(S.y) ? 1 : -1;
}
export const tally = (S, most = 0) => { const n = S.world.n; return n > 0 ? { label: 'Wolves', n, text: n + ' of ' + FIRES, best: most > n ? 'best ' + most : most === n ? 'your best' : most ? 'new best' : '' } : null; };
export const up = S => S.world.up, height = S => S.world.up;
export const dark = () => true;
export const gaps = (S, y0, y1) => y1 > Y.lip - 10;
