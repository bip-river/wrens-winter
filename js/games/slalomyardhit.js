import { LAY as G } from './slalomyardlay.js';
import { fallFrom, hitThing, IMPACT, meet, severity, STUFF } from './slalomimpact.js';

const { abs, min, max, sign, sin, cos, hypot, PI } = Math, HALF = PI / 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, r1 = v => Math.round(v * 10) / 10;

export const HER = { half: 2.5, tip: 4.4, thin: 1, lying: 4.6 };
export const SIDES = [-30, 130];
export const SOLID = { scrape: 0.5, crawl: 9, again: 0.5, back: 0.22, slide: 46, give: 5, stuck: 0.7, steps: 20, keep: 15, past: 75, spared: 5 };
export const TREES = { stiff: 0.105, soft: 0.2, young: 2.4 };
export const FOLK = { sees: 1.2, near: 5.2, clear: 9.6, quick: 0.46, waits: 1.5, back: 1.5, half: 2, pace: 1.184 * 8.4 };

const FEET = { log: 5.3, machine: 7, who: 8.4 };
const box = (x, y, l, w, a) => { const c = cos(a), s = sin(a); return [[l, w], [-l, w], [-l, -w], [l, -w]].map(([p, q]) => [x + c * p - s * q, y + s * p + c * q]); };
const pairs = a => Array.from({ length: a.length / 2 }, (_, i) => [a[2 * i], a[2 * i + 1]]);
function outside(P, px, py) {
  let best = -1e9, bx = 0, by = -1, near = 1e9, nx = 0, ny = -1; const n = P.length;
  for (let i = 0; i < n; i++) {
    const [ax, ay] = P[i], [cx, cy] = P[(i + 1) % n], ex = cx - ax, ey = cy - ay, l = hypot(ex, ey) || 1, ox = P.out * ey / l, oy = -P.out * ex / l, d = (px - ax) * ox + (py - ay) * oy; if (d > best) { best = d; bx = ox; by = oy; }
    const t = clamp(((px - ax) * ex + (py - ay) * ey) / (l * l), 0, 1), qx = px - ax - ex * t, qy = py - ay - ey * t, q = hypot(qx, qy); if (q < near) { near = q; nx = qx / (q || 1); ny = qy / (q || 1); }
  }
  return best <= 0 ? [best, bx, by] : [near, nx, ny];
}
const turned = P => { let a = 0; P.forEach(([x, y], i) => { const [u, v] = P[(i + 1) % P.length]; a += x * v - u * y; }); P.out = a > 0 ? 1 : -1; return P; };
const thing = (name, kind, high, P) => { turned(P); const X = P.map(p => p[0]), Y = P.map(p => p[1]); return { name, kind, high, P, x0: min(...X), x1: max(...X), y0: min(...Y), y1: max(...Y) }; };
const round = (q, px, py) => { const x = px - q.x, y = py - q.y, l = hypot(x, y); return [l - q.r, l ? x / l : 0, l ? y / l : -1]; };
const wall = (q, px, py) => { const ex = q.bx - q.ax, ey = q.by - q.ay, t = clamp(((px - q.ax) * ex + (py - q.ay) * ey) / (ex * ex + ey * ey), 0, 1), x = px - q.ax - ex * t, y = py - q.ay - ey * t, l = hypot(x, y); return [l - q.r, l ? x / l : 0, l ? y / l : -1]; };
export const outOf = (q, x, y) => (q.P ? outside(q.P, x, y) : q.r != null && q.x != null ? round(q, x, y) : wall(q, x, y));

export const TREE = (G.wood || []).map(([x, y, v, k, tall, own, z = 0], n) => ({ n, x, y, z, v, k, tall, own, kind: 'tree', key: 'tree' + n, r: v >= 10 ? TREES.young : tall * TREES.stiff, soft: v >= 10 ? 0 : tall * TREES.soft, ...(v >= 10 ? { young: clamp((tall - 13) / 12, 0.3, 1) } : {}) }));
const BANK = (G.banks || []).map(([ax, ay, bx, by, h], n) => ({ key: 'bank' + n, kind: 'snowbank', ax, ay, bx, by, high: h, r: 1.2 + 0.2 * h, y0: min(ay, by) - 4, y1: max(ay, by) + 4 }));
export const THINGS = (G.things || []).map(([name, kind, high, a]) => Object.assign(thing(name, kind, high, pairs(a)), { key: name }));
const M = FEET.machine, W_ = FEET.who, at = (x, y, a, f, l) => [x + cos(a) * f + sin(a) * l, y + sin(a) * f - cos(a) * l];
G.cranes.forEach(([x, y, , tx, ty], n) => { THINGS.push(Object.assign(thing('lorry' + n, 'truck', 23, box(tx, ty - 0.12 * M, 5.4 * M, 1.6 * M, HALF)), { key: 'lorry' + n }), Object.assign(thing('loader' + n, 'truck', 26, box(x, y, 2.3 * M, 1.5 * M, 0.2)), { key: 'loader' + n })); });
G.work.forEach(([k, x, y, , a], n) => { if (k === 'saw') THINGS.push(Object.assign(thing('bench' + n, 'boards', 9, box(...at(x, y, a, 1.02 * W_, -0.28 * W_), 1.02 * W_, 1.7 * W_, a)), { key: 'bench' + n })); });
const F = G.flume, mid = y => { const u = clamp((y - F.y0) / F.st, 0, F.M.length - 1.001), k = Math.floor(u); return lerp(F.M[k], F.M[k + 1], u - k); }, tall = y => F.high * ss((y - F.y0) / F.rise);
export const legsAt = y => 11 + 8 * tall(y) / 34;
const LEGS = []; for (let y = F.y0; y < F.y1; y += 12) for (const s of [-1, 1]) LEGS.push({ key: 'legs' + s, kind: 'post', high: 40, ax: mid(y) + s * legsAt(y), ay: y, bx: mid(min(F.y1, y + 12)) + s * legsAt(min(F.y1, y + 12)), by: min(F.y1, y + 12), r: 1.2, y0: y - 1, y1: y + 13, low: 1 });
const STILL = [...TREE.map(q => Object.assign(q, { y0: q.y - max(q.r, q.soft), y1: q.y + max(q.r, q.soft) })), ...BANK, ...THINGS, ...LEGS];
const STEP = 24, ROWS = new Map(); for (const q of STILL) for (let k = Math.floor((q.y0 - 8) / STEP); k <= Math.floor((q.y1 + 8) / STEP); k++) { if (!ROWS.has(k)) ROWS.set(k, []); ROWS.get(k).push(q); }
export const near = y => ROWS.get(Math.floor(y / STEP)) || [];

export const HAULER = { from: 318, pace: 10.6, to: 386, slow: 30, long: 80, half: 10 };
export const haulerAt = t => { const q = HAULER, d = q.pace * max(0, t), a = q.to - q.from - q.slow; return q.from + (d < a ? d : a + q.slow * (1 - Math.exp(-(d - a) / q.slow))); };
export const roadAt = (A, y) => { const q = G.train, u = (y - q.y0) / q.st, k = clamp(Math.floor(u), 0, A.length - 2); return A[k] + (A[k + 1] - A[k]) * (u - k); };
const HITCH = 0.5, AXLE = 2.97, REAR = -2.85;
export function haulerIs(t) {
  const y0 = haulerAt(t) - 2 * M, on = y => [roadAt(G.train.X, y), y, roadAt(G.train.Z, y)], way = y => Math.atan2(12, roadAt(G.train.X, y + 6) - roadAt(G.train.X, y - 6)), f = on(y0), a = way(y0), jx = f[0] - cos(a) * (AXLE - HITCH) * M, jy = f[1] - sin(a) * (AXLE - HITCH) * M; let by = jy - 3 * M;
  for (let i = 0; i < 4; i++) { const b = on(by); by += hypot(b[0] - jx, b[1] - jy) - (HITCH - REAR) * M; } const b = on(by), ab = Math.atan2(jy - b[1], jx - b[0]);
  return { a, ab, jx, jy, z: f[2], bz: b[2], fx: f[0] - cos(a) * AXLE * M, fy: f[1] - sin(a) * AXLE * M, bx: b[0] - cos(ab) * REAR * M, by: b[1] - sin(ab) * REAR * M, on: haulerAt(t) < HAULER.to - 5 };
}
export const LOADER = G.front && (([x, y, z, far, z1]) => ({ x, y, z, far, z1 }))(G.front);
function drive(S, W, dt) { const d = W.drives ||= { k: 0, v: 0 }, stay = (W.mode === 'low' || W.mode === 'spill') && W.low > 0, go = stay ? (d.k > 0 ? -0.3 : 0) : S.y > LOADER.y - 250 ? 0.34 * clamp((1 - d.k) / 0.14, 0.12, 1) : 0; d.v += (go - d.v) * min(1, 4 * dt); d.k = clamp(d.k + d.v * dt, 0, 1); }

export const WORK = G.work.map(([k, x, y, z, a, far, Z], n) => ({ k, x, y, z, a, far, Z, n }));
const SEES = 172;
export const downOf = q => !!(q && q.hit >= IMPACT.fall), longOf = q => (downOf(q) ? 4.2 : FOLK.waits + FOLK.quick) + FOLK.back;
export function whereIs(W, w, t) {
  const q = (W.folk || {})[w.n], since = q && q.at != null ? t - q.at - (q.wait || 0) : 0; let { x, y, z, a } = w, d = 0, go = 0;
  if (w.k === 'wave') { const far = 26, c = w.x < 50 ? 0.3 : -0.3, on = q && q.on != null ? FOLK.pace * (t - q.on) : 0; d = min(far, on); const l = far - d; x += c * l; y += 0.954 * l; go = l > 0.1 ? 1 : 0; if (go) a = Math.atan2(-0.954, -c); }
  else if (w.far) { d = min(w.far, FOLK.pace * (q && q.on != null ? t - q.on : 0)); x += cos(w.a) * d; y += sin(w.a) * d; go = d < w.far && d > 0 ? 1 : 0; const u = clamp(d / 4, 0, w.Z.length - 1.001), n = Math.floor(u); z = lerp(w.Z[n], w.Z[n + 1], u - n); }
  const J = q && q.at != null && since < longOf(q) ? q : null, e = J ? since : -1, rest = J ? longOf(J) - FOLK.back : 0, go1 = J ? (J.hit ? 1 - Math.exp(-7 * e) : ss(e / FOLK.quick)) : 0, home = J ? 1 - ss((e - rest) / FOLK.back) : 0, ox = J ? lerp(J.ox, J.dx, go1) * home : 0, oy = J ? lerp(J.oy, J.dy, go1) * home : 0;
  return { x: x + ox, y: y + oy, z, a, d, go, ox, oy, e, J };
}
function passes(S, p, jx, jy) { let d = 99; if (S.down > 0) return d; for (let t = 0.07; t < 0.75; t += 0.07) { const k = ss(t / FOLK.quick); d = min(d, hypot(p.x + jx * k - S.x - S.vx * t, p.y + jy * k - S.y - S.speed * t)); } return d; }
function clear(S, W, w, q, p, ux, uy, off, wide) {
  let best = null; for (const s of off < 0 ? [-1, 1] : [1, -1]) for (const [c, e] of [[1, 0], [0.8, 0.6], [0.8, -0.6], [0.45, 0.9], [0.45, -0.9]].slice(0, wide ? 3 : 5)) { const jx = s * (uy * c + ux * e), jy = s * -ux * c + uy * e, far = FOLK.clear - (wide ? 0 : 0.5 * abs(off)), room = min(6, ...[0.3, 0.6, 1].flatMap(m => near(p.y + jy * far * m).filter(o => o.kind !== 'snowbank' && o.key !== 'bench' + w.n).map(o => { const d = outOf(o, p.x + jx * far * m, p.y + jy * far * m)[0]; return m < 1 ? (d < -0.4 ? -9 : 6) : d; }))) - (s === (off < 0 ? -1 : 1) ? 0 : 3) - 1.4 * abs(e) - (jx * (50 - p.x) > 0 ? 3.5 : 0) - 1.5 * max(0, 6 - passes(S, p, jx * far, jy * far)); if (!best || room > best[0]) best = [room, jx * far, jy * far]; }
  Object.assign(q, { at: S.time, wait: 0, ox: p.ox, oy: p.oy, dx: r1(p.ox + best[1]), dy: r1(p.oy + best[2]), hit: 0 }); W.ev.push([S.time, 'jump', w.n, r1(p.x), r1(p.y)]);
}
const covers = (S, W, x, y) => !(S.air > 0) && !(W.up > 8) && (S.down > 0 || S.speed < 12) && abs(x - S.x) < 6.5 && y - S.y > 1 && y - S.y < 16;
export function folk(S, W, dt) {
  const Q = W.folk ||= {}, v = max(12, S.speed || 0);
  for (const w of WORK) {
    if (w.y - S.y > SEES || w.y < S.y - 40) continue; const q = Q[w.n] ||= { on: S.time };
    if (q.at != null) { const e = S.time - q.at - (q.wait || 0), rest = longOf(q) - FOLK.back; if (e > rest - 0.05 && e < longOf(q)) { const p = whereIs(W, w, S.time), hx = p.x - p.ox, hy = p.y - p.oy, l2 = p.ox * p.ox + p.oy * p.oy, m = l2 ? clamp(((S.x - hx) * p.ox + (S.y - hy) * p.oy) / l2, 0, 1) : 0; if (hypot(S.x - hx - p.ox * m, S.y - hy - p.oy * m) < 7) { q.wait = (q.wait || 0) + dt; if (q.wait > 1.2) { const l = hypot(p.x - S.x, p.y - S.y) || 1; clear(S, W, w, q, p, (p.x - S.x) / l, (p.y - S.y) / l, 0.01); } } } }
    if ((w.far || w.k === 'wave') && !(S.air > 0) && !(W.up > 8)) { const p = whereIs(W, w, S.time); if (p.go && hypot(S.x - p.x, S.y - p.y) < 8 && (S.x - p.x) * cos(p.a) + (S.y - p.y) * sin(p.a) > -1) q.on += dt; }
    { const p = whereIs(W, w, S.time), since = q.at == null ? 99 : S.time - q.at - (q.wait || 0), busy = since < longOf(q); if (busy && since > longOf(q) - FOLK.back - 0.05 && covers(S, W, p.x - p.ox, p.y - p.oy)) q.wait += dt;
      if (covers(S, W, p.x, p.y) && !(busy && (q.hit || since < FOLK.quick))) { if ((q.hides = (q.hides || 0) + dt) > 0.2) { q.hides = 0; clear(S, W, w, q, p, 0, 1, (p.x - S.x) || 0.01, 1); } } else q.hides = 0; }
    if (S.down > 0 || S.air > 0 || W.up > 8 || W.way || S.speed < 12 || (q.at != null && S.time - q.at - (q.wait || 0) < (q.hit ? longOf(q) : FOLK.quick + 0.12))) continue;
    const p = whereIs(W, w, S.time), dx = p.x - S.x, dy = p.y - S.y, l = hypot(S.vx, v), ux = S.vx / l, uy = v / l, on = dx * ux + dy * uy, off = dx * uy - dy * ux; if (on < 0 || on / l > FOLK.sees || abs(off) > FOLK.near) continue;
    clear(S, W, w, q, p, ux, uy, off);
  }
}

export function* driven(S, W) {
  const t = S.time, y = S.y;
  { const h = haulerAt(t); if (y > h - 100 && y < h + 12) { const q = haulerIs(t), v = q.on ? HAULER.pace : 0; yield { key: 'hauler', kind: 'truck', high: 31, vx: v * cos(q.a), vy: v * sin(q.a), P: turned(box(q.fx + 2.82 * M * cos(q.a), q.fy + 2.82 * M * sin(q.a), 2.2 * M, 1.44 * M, q.a)) }; yield { key: 'hauler', kind: 'truck', high: 31, vx: v * cos(q.ab), vy: v * sin(q.ab), P: turned(box(q.bx - 2.6 * M * cos(q.ab), q.by - 2.6 * M * sin(q.ab), 3.3 * M, 1.44 * M, q.ab)) }; } }
  if (LOADER && abs(y - LOADER.y) < 34) { const x = LOADER.x - LOADER.far * (W.drives ? W.drives.k : 0); yield { key: 'front', kind: 'truck', high: 24, P: turned(box(x - 0.45 * M, LOADER.y, 4.2 * M, 1.5 * M, PI)) }; yield { key: 'front', kind: 'truck', high: 13, P: turned(box(x - 3.75 * M, LOADER.y, 0.9 * M, 2.55 * M, PI)) }; }
}
export function* around(S, W) {
  const t = S.time, y = S.y;
  for (const q of near(y)) { if (q.low && W.mode !== 'low') continue; yield q; }
  yield* driven(S, W);
  for (const w of WORK) { if (abs(w.y - y) > 80) continue; const p = whereIs(W, w, t); if (abs(p.y - y) < 12) yield { key: 'who' + w.n, kind: 'person', high: 14, who: w, x: p.x, y: p.y, r: FOLK.half }; }
}
function deepest(S, W, skip) {
  const v = hypot(S.vx, S.speed) || 1, ux = S.speed > 6 ? S.vx / v : 0, uy = S.speed > 6 ? S.speed / v : 1; let best = null;
  for (const q of around(S, W)) {
    if (q.soft && q.soft > q.r) { const d = hypot(S.x - q.x, S.y - q.y) - q.soft - HER.half; if (d < 0) (W.boughs ||= {})[q.n] = 1; }
    if (q.young != null || (skip && skip.has(q.key))) continue; const a = outOf(q, S.x, S.y), b = outOf(q, S.x + ux * HER.tip, S.y + uy * HER.tip), da = HER.half - a[0], db = HER.thin - b[0], tip = db > da, d = tip ? db : da; if (d > 0 && (!best || d > best.d)) best = { q, d, tip, nx: tip ? b[1] : a[1], ny: tip ? b[2] : a[2] };
  }
  return best;
}
export const roomAt = (S, W, x, y, half, climbs = false) => { const s = { x, y, time: S.time }; for (const q of around(s, W)) if (q.young == null && !(climbs && q.kind === 'snowbank') && outOf(q, x, y)[0] < half) return false; return true; };

const say = (W, S, ...e) => W.ev.push([S.time, ...e]);
function along(S, nx, ny, into) { if (abs(nx) > 0.45 && ny < 0) S.vx = S.speed * -ny / nx; else { S.vx += nx * into; S.speed = max(0, S.speed + ny * into); } }
export function solid(S, W, dt, ev, down) {
  if (LOADER) drive(S, W, dt); folk(S, W, dt); if (S.air > 0 || S.down > 0) { W.way = null; W.best = null; return; } const T = W.touch ||= {}; W.boughs = null; if (W.way) return stepping(S, W, dt);
  if (W.keep) { const to = sign(S.tx - S.x) || 1, shut = S.y < W.keep[1] + SOLID.past && [4, 9].some(d => [0, 7].some(e => { const x = S.x + to * d; return x > SIDES[0] && x < SIDES[1] && !roomAt(S, W, x, S.y + e, HER.half); })); if ((S.y < W.keep[1] || shut) && abs(S.x - W.keep[0]) < 6) { S.tx = W.keep[0]; S.vx = clamp((W.keep[0] - S.x) * 5, -5, 5); } else W.keep = null; }
  for (const q of near(S.y)) if (q.young != null && !((W.bent ||= {})[q.n]?.at > S.time - 2.6) && hypot(S.x - q.x, S.y + 1 - q.y) < q.r + HER.half) { const o = { x: q.x, y: q.y, kind: 'tree', young: q.young, r: q.r }; hitThing(S, o, ev, q.r); W.bent[q.n] = o.bend || { at: S.time }; say(W, S, 'bend', q.n, r1(q.x), r1(q.y), q.young); }
  const passed = signs(S, W, T, dt, ev); let held = null, most = hypot(S.vx, S.speed);
  for (let i = 0; i < 5; i++) {
    const c = deepest(S, W, passed); if (!c) break; const { q, nx, ny } = c; if (W.rut >= 0) { W.rut = -1; W.run *= 0.5; } const vx = S.vx - (q.vx || 0), vy = S.speed - (q.vy || 0), into = -(vx * nx + vy * ny); held = c;
    S.x = clamp(S.x + nx * (c.d + 0.01), ...SIDES); S.y += ny * (c.d + 0.01);
    const L = W.struck ||= {}, fresh = !(S.time - (L[q.key] ?? -9) < SOLID.again) && (into > 22 || !(S.time - (T[q.key] ?? -9) < SOLID.again)) && !(q.who && into < 25 && whereIs(W, q.who, S.time).J); T[q.key] = S.time; if (into <= 0) continue;
    if (fresh && into > 5) { L[q.key] = S.time; if (strike(S, W, q, nx, ny, c.tip, ev, down)) return; }
    else { along(S, nx, ny, into); if (q.kind !== 'snowbank' && S.speed > 12 && !(W.rub > S.time - 0.16)) { W.rub = S.time; say(W, S, 'rub', q.kind, r1(S.x - nx * 2), r1(S.y - ny * 2), r1(nx)); } }
    S.speed *= 1 - min(0.5, SOLID.scrape * dt); most = max(most, hypot(q.vx || 0, q.vy || 0));
  }
  if (held) { const v = hypot(S.vx, S.speed); if (v > most) { S.vx *= most / v; S.speed *= most / v; } }
  if (W.boughs) { S.speed *= 1 - min(0.3, 0.9 * dt); for (const n of Object.keys(W.boughs)) { const L = W.brushed ||= {}; if (!(S.time - (L[n] ?? -9) < 1.4)) { L[n] = S.time; say(W, S, 'brush', +n, r1(S.x), r1(S.y), r1(S.speed / 60)); } } }
  if (held && S.speed < 14) { const m = (S.x - S.tx) * min(1, SOLID.give * dt); S.tx = clamp(S.tx + m, ...SIDES); S.carry = (S.carry || 0) + m; }
  if (held) W.held = S.time; if (W.best == null || S.y > W.best + SOLID.crawl) { W.best = S.y; W.stood = S.time; } else if (S.time - W.stood > SOLID.stuck && S.time - (W.held ?? -9) < 0.2) { W.way = wayRound(S, W); W.best = null; W.rut = -1; W.foot = [S.x, S.y]; if (W.way) say(W, S, 'steps', r1(S.x), r1(S.y), W.way.length); }
}
const SIGN = { sees: 0.3, off: 0.05 };
function signs(S, W, T, dt, ev) {
  const v = max(8, S.speed), by = new Set();
  for (const q of new Set([...near(S.y), ...near(S.y + 18)])) {
    if (q.kind !== 'sign' || S.y > q.y1 + HER.half) continue; const x = (q.x0 + q.x1) / 2, to = (q.x1 - q.x0) / 2 + HER.half + SIGN.off, wait = max(0, (q.y0 - HER.tip - S.y) / v); if (wait > SIGN.sees || abs(S.x - x) >= to + 0.01) continue;
    const L = W.turned ||= {}, d = (L[q.key] ||= sign(S.x - x) || 1), left = to - d * (S.x - x); by.add(q.key); S.x = clamp(S.x + d * left * min(1, dt / max(dt, wait)), ...SIDES); if (S.vx * d < 0) S.vx = 0; if (d * (S.tx - x) < to) S.tx += (x + d * to - S.tx) * min(1, 6 * dt);
    if (wait < 0.06 && !(S.time - (T[q.key] ?? -9) < 1)) { S.speed *= 0.86; S.stumble = { at: S.time, side: d }; ev.push({ wobble: true }); say(W, S, 'rub', q.kind, r1(S.x - d * 2), r1(S.y + 2), d); } if (wait < 0.06) T[q.key] = S.time;
  }
  return by;
}
function stepping(S, W, dt) {
  [S.x, S.y] = W.foot; const [x, y] = W.way[0], dx = x - S.x, dy = y - S.y, l = hypot(dx, dy), m = min(l, SOLID.steps * dt), x0 = S.x;
  if (l > 0 && !roomAt(S, W, S.x + dx / l * m, S.y + dy / l * m, W.slim - 0.4, W.climbs) && roomAt(S, W, S.x, S.y, W.slim - 0.4, W.climbs)) { S.vx = S.speed = 0; S.tx = S.x; if (!(S.time - (W.looked ?? -9) < 0.4)) { W.looked = S.time; W.way = wayRound(S, W) || W.way; } return; }
  if (l > 0) { S.x += dx / l * m; S.y += dy / l * m; } const d = S.x - x0; S.tx = clamp(S.x + clamp(S.tx - x0, -6, 6), ...SIDES); S.carry = (S.carry || 0) + d; S.vx = 0; S.speed = 0; W.foot = [S.x, S.y]; W.steps = (W.steps || 0) + m;
  if (l - m < 0.05) W.way.shift(); if (!W.way.length) { W.way = null; W.best = null; S.speed = 6; S.tx = S.x; W.keep = [S.x, S.y + SOLID.keep]; }
}
const CELL = 1.6;
const wayRound = (S, W) => { for (const [half, up, climbs = false] of [[HER.half + 0.15, 26], [1.5, 26], [HER.half + 0.15, 62], [0.8, 26], [1.5, 62], [HER.half + 0.15, 40, true], [0.8, 62, true]]) { const P = wayFor(S, W, half, up, climbs); if (P) { W.slim = half; W.climbs = climbs; return P; } } return null; };
function wayFor(S, W, half, up, climbs) {
  const X0 = SIDES[0] + 1, n = Math.floor((SIDES[1] - SIDES[0] - 2) / CELL) + 1, rows = up + 32, goal = up + 30, id = (i, j) => j * n + i, free = new Map(), ok = (i, j) => { if (i < 0 || i >= n || j < 0 || j >= rows) return false; const k = id(i, j); if (!free.has(k)) free.set(k, roomAt(S, W, X0 + i * CELL, S.y + (j - up) * CELL, max(half, j > up + 6 || abs(X0 + i * CELL - S.x) > 10 ? HER.half + 0.15 : 0), climbs)); return free.get(k); };
  const i0 = clamp(Math.round((S.x - X0) / CELL), 0, n - 1), from = new Map(), heap = [[0, i0, up]], cost = new Map([[id(i0, up), 0]]); let end = null;
  while (heap.length) {
    let b = 0; for (let q = 1; q < heap.length; q++) if (heap[q][0] < heap[b][0]) b = q; const [c, i, j] = heap.splice(b, 1)[0]; if (c > (cost.get(id(i, j)) ?? 1e9)) continue;
    if (j >= goal) { end = [i, j]; break; }
    for (const [a, e] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { if (!ok(i + a, j + e)) continue; const k = id(i + a, j + e), v = c + hypot(a, e) * (e < 0 ? 1.5 : 1); if (v < (cost.get(k) ?? 1e9)) { cost.set(k, v); from.set(k, [i, j]); heap.push([v, i + a, j + e]); } }
  }
  if (!end) return null; const P = []; for (let q = end; q && !(q[0] === i0 && q[1] === up); q = from.get(id(...q))) P.unshift(q);
  const open = P.findIndex(([i, j]) => { for (let q = j; q <= goal; q++) if (!ok(i, q)) return false; return true; }); return P.slice(0, open + 1).map(([i, j]) => [X0 + i * CELL, S.y + (j - up) * CELL]);
}

function strike(S, W, q, nx, ny, tip, ev, down) {
  const vx = q.vx || 0, vy = q.vy || 0, o = { x: S.x - nx, y: S.y - ny }, m = meet(S, o.x, o.y, vx, vy), into = m.vn; let sev = severity(S, m, (STUFF[q.kind] || STUFF.tree).hard, q.x ?? (q.x0 ?? q.ax ?? 0), q.y ?? (q.y0 ?? q.ay ?? 0)), st = null;
  const bx = S.x - nx * HER.half, by = S.y - ny * HER.half; let felled = null;
  if (q.who) felled = knock(S, W, q, m, nx, ny, sev);
  if (sev >= IMPACT.fall && S.time - (W.fell ?? -99) < SOLID.spared) sev = IMPACT.fall - 0.01;
  if (sev >= IMPACT.fall) {
    W.fell = S.time; st = fallFrom(S, m, sev, q.kind, r1(bx), r1(by), ev, { size: 1, knocked: !!felled });
    if (m.square > 0.6 && q.kind !== 'snowbank' && q.kind !== 'stump' && (st.how === 'tumble' || st.how === 'spin')) st.how = st.hit.how = m.v > 52 ? 'face' : 'bounce';
    const v = { x: S.vx + nx * into * (1 + SOLID.back), y: S.speed + ny * into * (1 + SOLID.back) }; down(S, q.kind, { x: bx, y: by, kind: 'solid' }, null, st); lie(S, W, v, st); const f = S.fall;
    say(W, S, 'hit', q.kind, r1(bx), r1(by), r1(sev), q.key, 1, r1(nx), r1(ny)); ev.push({ fall: { kind: q.kind, x: bx, y: by }, hit: st.hit }); W.rut = -1; W.run = 0; f.off = [r1(nx), r1(ny)]; return true;
  }
  hitThing(S, { x: o.x, y: o.y, kind: STAGGER[q.kind] || 'rock', big: true }, ev, q.r); const last = ev.at(-1); if (last && last.hit) last.hit.what = q.kind;
  { const left = -(S.vx * nx + S.speed * ny); if (left > 0) { S.vx += nx * left; S.speed = max(0, S.speed + ny * left); } } if (ny < -0.4) S.speed = max(0, S.speed + ny * into * SOLID.back);
  say(W, S, 'hit', q.kind, r1(bx), r1(by), r1(sev), q.key, 0, r1(nx), r1(ny)); W.rut = -1; W.run *= 0.3; return false;
}
const STAGGER = { tree: 'tree', stump: 'rock' };
function knock(S, W, q, m, nx, ny, sev) { const Q = (W.folk ||= {})[q.who.n] ||= { on: S.time }, p = whereIs(W, q.who, S.time), k = clamp(sev, 0.25, 1), most = 3 + 6 * k, by = d => min(9, ...near(p.y - ny * d).filter(o => o.kind !== 'snowbank' && o.young == null).map(o => outOf(o, p.x - nx * d, p.y - ny * d)[0])), was = by(0); let far = 0;
  for (let d = 0.5; d <= most; d += 0.5) { if (by(d) < min(3, was)) break; far = d; }
  Object.assign(Q, { at: S.time, wait: 0, ox: p.ox, oy: p.oy, dx: r1(p.ox - nx * far), dy: r1(p.oy - ny * far), hit: r1(k), from: Math.atan2(ny, nx) }); return sev >= IMPACT.fall; }
function lie(S, W, v, st) {
  const f = S.fall, sp = hypot(v.x, v.y), far = min(26, sp * sp / (2 * SOLID.slide) * (st.slide || 1)), ux = v.x / (sp || 1), uy = v.y / (sp || 1); let go = 0;
  for (let d = 0.5; d <= far; d += 0.5) { const x = S.x + ux * d, y = S.y + uy * d; if (x < SIDES[0] + 2 || x > SIDES[1] - 2) break; if (!roomAt(S, W, x, y, min(HER.lying, 2.2 + d))) break; go = d; }
  f.dist = uy * go || 1e-3; f.dx = ux * go / f.dist; f.t = sp > 1 ? 2 * go / max(sp * 0.8, 12) : 0; f.hard = sp > 12 || st.sev > 0.8; S.down = f.t + (f.up || 1.1); S.rise = clamp(S.x + ux * go, SIDES[0] + 1, SIDES[1] - 1);
  const L = S.grooves && S.grooves.at(-1); if (L && L.x0 === f.x && L.y0 === f.y) { L.x1 = S.rise; L.y1 = f.y + f.dist; }
}
