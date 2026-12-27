import { clamp } from '../core/util.js';
import { SKIER, EDGE, WIDE } from './slalomhill.js';
import { fallFrom, meet, severity } from './slalomimpact.js';
import { LAY as G } from './slalombeaverslay.js';

const KIND = { t: 'tree', s: 'tree', h: 'rock', r: 'rock', b: 'tree' };
export const STAND = { square: 0.86, body: 0.6, again: 2.5, step: 7, scrub: 1.4, slow: 22, soon: 50, near: 40, round: 13, twigs: 0.12, straight: 13, stuck: 1.4, fell: 0.75 };
const DOME = [2.6, 0.7];
export function put(S) {
  const near = (x, r) => x + r + SKIER > EDGE && x - r - SKIER < WIDE - EDGE;
  const slim = (x, r) => { const at = r + SKIER + 0.15 - (x < 50 ? x - EDGE : WIDE - EDGE - x); return at > 0 && at < 0.7 ? r - at : r; };
  for (const [x, y, k, r] of G.stands || []) if (KIND[k] && y > 8 && near(x, r)) S.obs.push({ x, y: k === 'h' ? y - DOME[0] : y, r: k === 'h' ? r + DOME[1] : k === 'b' ? r : slim(x, r), kind: KIND[k], big: true, edge: 1, ...(k === 'b' ? { young: STAND.twigs, bare: 1 } : { solid: 1 }) });
  const L = G.logs || [], next = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 4; let from = 0;
  L.forEach((q, i) => {
    if (i + 1 < L.length && next(q, L[i + 1])) return; const T = L.slice(from, i + 1), xs = T.map(p => p[0]), shut = Math.max(...xs) > WIDE - EDGE ? -1 : Math.min(...xs) < EDGE ? 1 : 0; from = i + 1;
    for (const [x, y, r] of T) if (near(x, r)) S.obs.push({ x, y, r, kind: 'tree', big: true, edge: 1, solid: 1, shut });
  });
}
const about = (S, up, down) => S.obs.filter(o => o.solid && o.y > S.y - up - o.r && o.y < S.y + down + o.r);
const inside = (L, x, y, pad) => L.find(o => Math.hypot(x - o.x, y - o.y) < o.r + pad);

export function stand(S, W, dt, ev, goDown) {
  if (S.down > 0) { if (S.fall && S.fall !== W.fell) { W.fell = S.fall; W.still = (W.still || 0) + STAND.fell; lie(S); } W.round = null; return; }
  if (W.round) return works(S, W, dt); if (S.air > 0) return; const L = about(S, 12, 12);
  if (W.fell && W.fell !== W.rose) { W.rose = W.fell; W.again = S.y + STAND.near; if (L.length && !inside(L, S.x, S.y + 3, SKIER)) W.off = { x: S.x, y: S.y + STAND.straight }; }
  if (W.off) { if (S.y > W.off.y) W.off = null; else { S.tx = W.off.x; S.x += (W.off.x - S.x) * Math.min(1, dt * 10); S.vx = 0; } }
  if (!(S.y < (W.most ?? -1e9) + 3)) { W.most = S.y; W.still = 0; } else W.still = (W.still || 0) + dt; if (!L.length) return;
  if (W.still > STAND.stuck && (W.round = wayOut(S))) return works(S, W, 0);
  for (const o of L) if (o.hit && Math.hypot(S.x - o.x, S.y - o.y) > o.r + SKIER + STAND.again) o.hit = false;
  for (let i = 0; i < 4; i++) { let clear = true; for (const o of L) { const r = against(S, W, o, i ? 0 : dt, ev, goDown); if (r === 'down') return; if (r) clear = false; } if (clear) return; }
  for (let i = 0; i < 40 && inside(L, S.x, S.y, SKIER - 0.1); i++) S.y -= 0.25; S.speed = Math.min(S.speed, 8);
}
function wayOut(S, pad = 0.7) {
  const L = about(S, 40, 44), clear = (x, y, x1, y1) => { const n = Math.ceil(Math.hypot(x1 - x, y1 - y) * 2) || 1; for (let k = 1; k <= n; k++) if (inside(L, x + (x1 - x) * k / n, y + (y1 - y) * k / n, SKIER * pad)) return false; return true; }; let best = null;
  for (let up = 0; up <= 24; up += 2) for (let x = EDGE + 1; x <= WIDE - EDGE - 1; x++) {
    const y = S.y - up, far = up * 1.5 + Math.abs(x - S.x) + 0.05 * Math.abs(x - WIDE / 2); if (best && far >= best.far) continue; if ([0, 3, 6, 9, 12, 15, 18, 21].some(k => inside(L, x, y + k, SKIER + 0.5)) ) continue; const line = clear(S.x, S.y, x, y); if (!line && (!clear(S.x, S.y, S.x, y) || !clear(S.x, y, x, y))) continue; best = { far, x0: S.x, y0: S.y, x, y, e: 0, line };
  }
  return best || (pad > 0 ? wayOut(S, pad - 0.25) : pad > -9 ? wayOut(S, -9) : null);
}
function works(S, W, dt) {
  const q = W.round, up = q.y0 - q.y, across = Math.abs(q.x - q.x0), side = Math.sign(q.x - q.x0), l = Math.hypot(up, across) || 1; q.e += dt * STAND.round * (q.line ? (up + across) / l : 1); const k = Math.min(1, q.e / (up + across || 1)), a = q.line ? up * k : Math.min(up, q.e), b = q.line ? across * k : clamp(q.e - up, 0, across);
  S.y = q.y0 - a; S.x = q.x0 + side * b; S.tx = S.x; S.vx = b > 0 && b < across ? side * STAND.round : 0; S.speed = 6; if (q.e < up + across) return; W.round = null; W.still = 0; W.most = S.y; S.speed = 14; W.off = { x: q.x, y: S.y + 20 };
}
function against(S, W, o, dt, ev, goDown) {
  const R = o.r + SKIER, dx = S.x - o.x, dy = S.y - o.y, d = Math.hypot(dx, dy) || 1e-6; if (d >= R - 0.01) return null;
  const side = Math.sign(dx) || 1, x = o.x + side * Math.sqrt(Math.max(0, R * R - dy * dy)), pinned = o.shut || (side < 0 ? o.x - R < EDGE : o.x + R > WIDE - EDGE), to = o.shut || (pinned ? -side : side);
  if (dy < 0 && (S.y < (W.again ?? -1e9) ? S.speed < STAND.soon : Math.hypot(S.vx, S.speed) < STAND.slow)) { if (pinned) { S.x += to * STAND.round * dt; S.y = o.y - Math.sqrt(Math.max(0, R * R - (S.x - o.x) ** 2)); } else { S.x = clamp(o.x + dx / d * R, EDGE, WIDE - EDGE); S.y = o.y + dy / d * R; } S.vx = to * Math.max(S.vx * to, STAND.round); S.tx = clamp(o.x + to * (R + 2), EDGE, WIDE - EDGE); S.speed = Math.max(S.speed * (1 - STAND.scrub * dt), 6); return 'round'; }
  if (dy < 0 && (-dy / d > STAND.square || pinned)) {
    const m = meet(S, o.x, o.y), st = fallFrom(S, { ...m, square: Math.max(m.square, 0.8) }, Math.max(0.65, severity(S, m, 1, o.x, o.y)), o.kind, o.x, o.y, ev, { size: clamp(o.r / 3, 0, 1) });
    for (let i = ev.length - 1; i >= 0; i--) if (ev[i].stumble === o) ev.splice(i, 1);
    o.hit = true; o.shook = S.time; goDown(S, o.kind, o, null, st); ev.push({ fall: o, hit: st.hit }); W.fell = S.fall; lie(S); return 'down';
  }
  S.x = clamp(x, EDGE, WIDE - EDGE); if (S.vx * side < 0) S.vx *= 0.2; S.speed *= 1 - STAND.scrub * dt; return 'aside';
}
function lie(S) {
  const f = S.fall, L = about(S, 14, f.dist + 14), pad = SKIER * STAND.body, groove = (S.grooves || []).at(-1), mine = groove && groove.y0 === f.y ? groove : null; if (f.climb != null) return;
  for (let i = 0; i < 12; i++) for (const o of L) { const dx = S.x - o.x, dy = S.y - o.y, d = Math.hypot(dx, dy) || 1e-6, R = o.r + pad; if (d < R) { S.x = clamp(o.x + dx / d * R, EDGE, WIDE - EDGE); S.y = o.y + dy / d * R; } }
  f.x = S.x; f.y = S.y;
  const runs = dx => { for (let p = 0.5; p < f.dist; p += 0.5) if (inside(L, clamp(f.x + dx * p, EDGE, WIDE - EDGE), f.y + p, pad - 0.15)) return p - 0.5; return f.dist; };
  let far = runs(f.dx);
  if (far < f.dist) {
    const o = inside(L, f.x + f.dx * (far + 0.6), f.y + far + 0.6, pad), side = o ? Math.sign(f.x - o.x) || 1 : 1;
    if (o && Math.abs(f.x - o.x) > 0.55 * o.r) { const dx = side * 0.8, q = runs(dx); if (q > far) { far = q; f.dx = dx; } }
    if (far < 2) { far = 0; f.spin = 0; if (f.how !== 'bounce' && f.how !== 'sit') f.how = f.v > 40 ? 'bounce' : 'sit'; if (f.hit) f.hit.how = f.how; }
    S.down -= f.t; f.dist = far; f.t = far > 0 && f.v > 0 ? (2 * far) / f.v : 0; S.down += f.t;
  }
  if (mine) Object.assign(mine, { x0: f.x, y0: f.y, x1: clamp(f.x + f.dx * f.dist, EDGE, WIDE - EDGE), y1: f.y + f.dist });
  const x1 = clamp(f.x + f.dx * f.dist, EDGE, WIDE - EDGE), y1 = f.y + f.dist, g = S.gates[S.next], to = Math.sign((g ? g.x : WIDE / 2) - x1) || 1;
  const free = x => x >= EDGE + 1 && x <= WIDE - EDGE - 1 && [0, 3, 6, 9, 12, 15].every(k => !inside(L, x, y1 + k, SKIER + 0.5));
  const way = x => { for (let k = 0, n = Math.ceil(Math.abs(x - x1) * 2); k <= n; k++) if (inside(L, x1 + (x - x1) * k / (n || 1), y1, pad - 0.1)) return false; return true; };
  S.rise = x1;
  for (let k = 0; k <= 30; k++) {
    const q = [to, -to].map(s => x1 + s * k * 0.5 * (k > 24 ? 2 : 1)).find(x => free(x) && way(x)); if (q != null) { S.rise = q; break; }
  }
  if (Math.abs(S.rise - x1) > STAND.step + 2) { const s = Math.sign(S.rise - x1); let k = STAND.step + 2; while (k > 0 && !(way(x1 + s * k) && !inside(L, x1 + s * k, y1, SKIER * 0.55))) k -= 0.5; S.rise = x1 + s * k; }
  if (S.rise === x1 && g) { const x = x1 + clamp(g.x - x1, -STAND.step, STAND.step); if (free(x) && way(x)) S.rise = x; }
}

const LAND = (G.beavers || []).filter(q => q.haul || (q.sit && q.dam == null));
export const FLEE = { sees: 54, wide: 15, near: 18, v: 21, wakes: 0.16, way: 2.86, body: 3.4, trees: -9, keeps: 0.8 };
export function spotOf(S, W, q) {
  const [x0, y0] = q.haul || q.sit, at = W.hauls, d = q.haul ? Math.min(q.go, Math.max(0, at == null ? 0 : ((W.fled[q.id] ?? S.time) - at) * q.v)) : 0, x = x0 + (q.haul ? Math.cos(0.62) * d : 0), y = y0 + (q.haul ? Math.sin(0.62) * d : 0), t = W.fled[q.id];
  if (t == null) return { x, y, d, as: q.haul ? 'haul' : 'sit' };
  const e = Math.max(0, S.time - t), run = FLEE.v * (e - FLEE.wakes * (1 - Math.exp(-e / FLEE.wakes))), X = x + Math.cos(FLEE.way) * run; return { x: X, y: y + Math.sin(FLEE.way) * run, d: run, as: 'run', gone: X < FLEE.trees, x0: x, y0: y };
}
export function wild(S, W, ev) {
  for (const q of LAND) {
    if (q.haul && W.hauls == null && S.y > q.from) W.hauls = S.time; const p = spotOf(S, W, q), dy = p.y - S.y; if (p.gone || dy > FLEE.sees || dy < -12) continue; const d = Math.hypot(S.x - p.x, dy);
    if (W.fled[q.id] == null && (d < FLEE.near || (dy > 0 && Math.abs(S.x + S.vx / Math.max(S.speed, 10) * dy - p.x) < FLEE.wide))) W.fled[q.id] = S.time;
    if (d < FLEE.body && !(S.down > 0) && !(S.air > 0) && W.trod !== q.id) { W.trod = q.id; const side = Math.sign(S.x - p.x) || 1; S.speed *= FLEE.keeps; S.vx += side * 6; S.stumble = { at: S.time, side }; S.flow = 0; ev.push({ wobble: true, scrape: true }); }
  }
}
