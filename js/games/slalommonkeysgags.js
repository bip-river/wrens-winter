import { LAY as G } from './slalommonkeyslay.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), BEDS = G.beds;
export const GAGS = ['tote', 'ski', 'surf', 'train', 'tote', 'fight'];
export const gagOf = (W, i) => (W.dealt || GAGS)[i];
export function deal(luck) {
  const out = []; let n = luck; const next = m => { n = (n * 16807 + 11) % 2147483647; return n % m; };
  for (let i = 0; i < BEDS.length; i++) { const L = Object.keys(KINDS).filter(k => k !== out[i - 1] && (k === 'fight') === !BEDS[i + 1]); const few = Math.min(...L.map(k => out.filter(v => v === k).length)), M = L.filter(k => out.filter(v => v === k).length === few); out.push(M[next(M.length)]); }
  return out;
}

export const TOTE = { wait: 0.2, up: 0.3, in: 6.7, over: 9, v: 16, most: 27, near: 21, room: 1.9, hand: 2.5, body: 1.4, sits: 2.8 };
export const SURF = { on: 0.72, stands: 0.55, drag: 0.22, turn: 170, holds: 0.3, shake: 0.36, eases: 0.12, most: 4.6, by: 40 };
export const TRAIN = { wait: 0.12, from: 78, v: 108, slow: 32, lead: 24, away: 40, most: 118, least: 12, n: 5, gap: 5, room: 2.6 }, SKI = { wait: 0.12, from: 74, v: 104, slow: 32, lead: 33, away: 48, most: 118, least: 12, n: 1, gap: 0, room: 2.4, like: 0.75, wide: 2.6 };
export const FIGHT = { spots: [[-26, 33], [-33, 49], [15, 34], [19, 50]], late: [0.06, 0.36, 0.16, 0.50], scoop: 0.42, throw: 0.34, lets: 0.55, fly: 0.52, high: 7, chest: 5.4, falls: 70, low: 0.40, sees: 0.22, hurt: 0.7, down: 2.6, from: -6, least: 0.45, holds: 0.56, slows: 0.8, room: 2.2, body: 1.9 };
const KINDS = { tote: TOTE, ski: SKI, surf: SURF, train: TRAIN, fight: FIGHT };
export const KNOCK = { slows: 0.72, skis: 3.2 };

const ENDS = [[1, 20, 12, 19], [-1, 12.5, -9, 14], [1, 21, 12, 19], [-1, 13, -10, 20], [1, 12, 11, 26]];
export function runAlong(P) {
  const Q = [], at = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3), mix = (a, b, t) => a + (b - a) * t; let l = 0, x, y;
  for (let j = 0; j < P.length - 1; j++) for (let m = 0; m < 14; m++) {
    const t = m / 14, p = k => P[clamp(j + k, 0, P.length - 1)], X = at(p(-1)[0], p(0)[0], p(1)[0], p(2)[0], t), Y = at(p(-1)[1], p(0)[1], p(1)[1], p(2)[1], t), z0 = P[j][2], z1 = P[j + 1][2], Z = z0 || z1 ? mix(z0, z1, z0 ? t * t : t) + 2.4 * Math.sin(Math.PI * t) : 0;
    if (Q.length) l += Math.hypot(X - x, Y - y); x = X; y = Y; Q.push([X, Y, Z, l]);
  }
  const [X, Y, Z] = P.at(-1); l += Math.hypot(X - x, Y - y); Q.push([X, Y, Z, l]); return { Q, long: l };
}
export const along = (L, d) => { let k = 1; while (k < L.Q.length - 1 && L.Q[k][3] < d) k++; const a = L.Q[k - 1], b = L.Q[k], t = clamp((d - a[3]) / Math.max(0.01, b[3] - a[3]), 0, 1), s = d < 0 ? d / Math.max(0.01, b[3] - a[3]) : t; return { x: a[0] + (b[0] - a[0]) * s, y: a[1] + (b[1] - a[1]) * s, z: a[2] + (b[2] - a[2]) * t, a: Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI }; };
const ROADS = !BEDS ? [] : BEDS.slice(0, -1).map((b, i) => {
  const [s, a, o, down] = ENDS[i], n = BEDS[i + 1], e = s > 0 ? 112 : -12, y = b.y1 + a;
  return runAlong([[e, y - 3, 0], [n.x + 0.45 * (e - n.x), y, 0], [n.x + 0.05 * (e - n.x), n.y0 - 9, 0], [n.x, n.y0 + 3, 0], [n.x, n.y0 + 9, 0], [n.x, n.y1 - 6, 0], [n.x + 0.24 * o, n.y1 + 0.42 * down, 0], [n.x + o, n.y1 + down, 0]]);
});
export const roadOf = i => ROADS[i], restOf = i => ROADS[i].Q.at(-1);
export const carAt = (q, k, back = 0) => { const K = KINDS[q.k], p = along(ROADS[q.i], q.d - q.v * back - k * K.gap); if (q.k === 'ski') p.x += q.x - q.vx * back; return p; };
export const landsAt = (q, k) => q.end + k * KINDS[q.k].gap / Math.max(40, q.v);

const r1 = v => Math.round(v * 10) / 10;
export function begins(S, W, i, s) {
  const k = gagOf(W, i); if (k === 'surf') { if (!(W.ride && W.ride.off == null)) W.ride = { i, s, at: W.beds[i], k: 0, off: null }; return; }
  W.gags[i] = k === 'fight' ? { i, k, at: S.time, n: 0, eye: null, hit: null, hurt: null, balls: [], who: FIGHT.spots.map(() => ({ s: 'sits', at: S.time, hits: 0 })) } : k === 'tote' ? { i, k, at: S.time, d: 0, v: 0, still: null, hit: null } : { i, k, at: S.time, go: null, d: 0, v: KINDS[k].v, x: 0, vx: 0, end: null, hit: null };
}
const slider = k => k === 'train' || k === 'ski'; export const clearOf = (W, i) => { const q = W.gags[i - 1]; return !slider(gagOf(W, i)) && gagOf(W, i) !== 'fight' && !(q && slider(q.k) && q.end == null); };
export function gags(S, W, dt, say, pin) { for (const i in W.gags) { const q = W.gags[i]; if (q.k === 'tote') totes(S, W, q, dt, say, pin); else if (q.k === 'fight') fights(S, q, say); else slides(S, W, q, dt, say); } }
function bumps(S, q, x, y, k, room, say) {
  if (q.hit != null || S.down > 0 || Math.hypot(x - S.x, Math.min(0, y - S.y) + Math.max(0, y - S.y - KNOCK.skis)) > room) return; q.hit = k; q.hitAt = S.time; q.hitX = r1(x); q.hitY = r1(y);
  S.speed *= KNOCK.slows; S.stumble = { at: S.time, side: Math.sign(S.x - x) || 1 }; say('knock', q.i, k, q.hitX, q.hitY);
}
export function toteAt(W, i, n, q = W.gags[i]) { const b = BEDS[i + 1], d = q ? q.d : 0, t = clamp(d / TOTE.over, 0, 1), s = t * t * (3 - 2 * t), out = b.half + 1.5 + TOTE.sits; return { x: b.x + n * (out + (TOTE.in - out) * s), y: b.y0 - 1.8 + Math.max(0, d - 0.35 * TOTE.over * s), d, n }; }
function totes(S, W, q, dt, say, pin) {
  const b = BEDS[q.i + 1], g = S.gates.find(v => v.lane === q.i + 1), e = S.time - q.at; if (!g || e < TOTE.wait + TOTE.up) return;
  if (!q.told) { q.told = 1; say('pulls', q.i); }
  const far = toteAt(W, q.i, 1, q).y - S.y; if (q.still == null && (far < TOTE.near || q.d >= TOTE.most)) { q.still = S.time; say('still', q.i); }
  q.v += ((q.still != null ? 0 : TOTE.v) - q.v) * Math.min(1, dt / 0.09); q.d += q.v * dt;
  const [l, r] = [-1, 1].map(n => toteAt(W, q.i, n, q)); if (g.state !== 1 && g.state !== 2) { const t = clamp(q.d / TOTE.over, 0, 1), a = l.x + TOTE.body * t + (1 - t) * TOTE.sits, c = r.x - TOTE.hand * t - (1 - t) * TOTE.sits; g.x = (a + c) / 2; g.w = c - a; g.y = b.y0 - 2 + (l.y - b.y0 + 1.8); }
  for (const p of [l, r]) if (Math.abs(p.y - S.y) < 9) bumps(S, q, p.x, p.y, p.n, TOTE.room, say);
}
function slides(S, W, q, dt, say) {
  const K = KINDS[q.k], L = ROADS[q.i], n = BEDS[q.i + 1], y0 = n.y0; if (q.end != null) return;
  if (q.go == null) { if (S.time < q.at + K.wait || S.y < y0 - K.from) return; q.go = S.time; say('comes', q.i); }
  const head = carAt(q, 0), tail = carAt(q, K.n - 1), near = tail.y - S.y, on = Math.abs(tail.x - S.x) < 26 || tail.y > y0 - 8, out = tail.y > n.y1 - 7, to = Math.max(head.y > y0 - 2 ? clamp(S.speed + ((out ? K.away : K.lead) - near) * (out ? 3.4 : 1.6), K.slow, K.most) : K.v, on && near < K.least ? S.speed + (K.least - near) * 4 : 0);
  q.v += (to - q.v) * Math.min(1, dt / 0.16); q.d += q.v * dt;
  if (q.k === 'ski') { const c = head.y > n.y0 - 14 && head.y < n.y1 + 2 ? clamp(K.like * (S.x - n.x), -K.wide, K.wide) + 1.5 * Math.sin(q.d * 0.16) : 0, a = 60 * (c - q.x) - 13 * q.vx; q.vx += a * dt; q.x += q.vx * dt; }
  if (q.d >= L.long) { q.d = L.long; q.end = S.time; say('heap2', q.i); return; }
  for (let k = 0; k < K.n; k++) { const p = carAt(q, k); if (Math.abs(p.y - S.y) < 9) bumps(S, q, p.x, p.y, k, K.room, say); }
}
export const spotOf = (i, k) => { const b = BEDS[i], [x, y] = FIGHT.spots[k]; return { x: b.x + x, y: b.y1 + y }; }, flung = (b, t) => { const e = t - b.at; return { x: b.x + b.vx * e, y: b.y + b.vy * e, z: FIGHT.high + b.vz * e - FIGHT.falls * e * e / 2 }; };
function fights(S, q, say) {
  const F = FIGHT, t = S.time, P = q.who, goes = (p, s) => { p.s = s; p.at = t; }, on = p => p.s !== 'hurt' && p.s !== 'down'; if (S.y > BEDS[q.i].y1 + 170) return;
  if (q.eye == null && S.y > BEDS[q.i].y1 + F.from - 0.30 * S.speed && t > q.at + F.least && !(S.down > 0)) { q.eye = t; q.aim = r1(S.x + 0.25 * S.vx); for (const p of P) if (p.s !== 'throw' && p.s !== 'down') goes(p, 'aims'); say('eyes', q.i); }
  P.forEach((p, k) => {
    const e = t - p.at, at = spotOf(q.i, k), far = k < 2 ? 1 : -1;
    if (p.s === 'sits' && t > q.at + F.late[k]) { goes(p, 'throw'); p.to = 2 * (k < 2 ? 1 : 0) + (k + 1) % 2; p.out = 0; }
    else if (p.s === 'scoop' && e > F.scoop) { const her = q.eye != null && t < q.eye + 1.2 && S.y < at.y + 6 && !(S.down > 0); goes(p, 'throw'); p.to = her ? 4 : 2 * (k < 2 ? 1 : 0) + (q.n + k) % 2; p.out = 0; }
    else if (p.s === 'aims' && t > q.eye + F.holds + 0.05 * k) { goes(p, 'throw'); p.to = S.down > 0 ? 2 * (k < 2 ? 1 : 0) + k % 2 : 4; p.out = 0; }
    else if (p.s === 'throw') {
      if (!p.out && e > F.throw * F.lets) {
        p.out = 1; const T = F.fly, x = at.x + 1.4 * far, y = at.y - 0.4, o = p.to < 4 ? spotOf(q.i, p.to) : { x: (q.aim ?? S.x + 0.6 * S.vx * T) + [-0.8, 0.9, 0.2, -0.3][k], y: S.y + (S.speed + 4) * T + [1.2, -0.6, 2.2, 0.2][k] }, z = p.to < 4 ? F.chest : 3.6;
        q.balls.push({ n: q.n++, k, to: p.to, at: t, x, y, vx: (o.x - x) / T, vy: (o.y - y) / T, vz: (z - F.high) / T + F.falls * T / 2, end: null }); say('fling', k, r1(x), r1(y));
      }
      if (e > F.throw) goes(p, 'scoop');
    } else if (p.s === 'duck' && e > F.low) goes(p, 'scoop'); else if (p.s === 'hurt' && e > F.hurt) goes(p, 'scoop'); else if (p.s === 'down' && e > F.down) goes(p, 'scoop');
    if (Math.abs(at.y - S.y) < 9 && q.hit == null) { bumps(S, q, at.x, at.y, k, F.body, say); if (q.hit != null) goes(p, 'down'); }
  });
  for (const b of q.balls) {
    if (b.end != null) continue; const { x, y, z } = flung(b, t), e = t - b.at, p = P[b.to], ends = w => { b.end = t; b.hit = w; say('splat', r1(x), r1(y), r1(Math.max(0, z)), w); };
    if (z < 7 && !(S.down > 0) && Math.abs(x - S.x) < F.room && y > S.y - F.room && y < S.y + KNOCK.skis) { ends(4); if (q.hurt == null || t > q.hurt + 0.6) { q.hurt = t; S.speed *= F.slows; S.stumble = { at: t, side: Math.sign(b.vx) || 1 }; } continue; }
    if (p && !b.seen && e > F.fly - F.sees) { b.seen = 1; if ((p.s === 'scoop' || p.s === 'sits' || p.s === 'aims') && b.n % 5 !== 1 && b.n % 5 !== 3) goes(p, 'duck'); }
    if (p && e >= F.fly && !b.by) { b.by = 1; if (p.s !== 'duck' && on(p)) { p.hits++; goes(p, p.hits > 2 ? 'down' : 'hurt'); ends(b.to); continue; } } if (z <= 0) ends(5);
  }
  if (q.balls.length > 24) q.balls = q.balls.filter(b => b.end == null || t < b.end + 1);
}
export function surfs(S, W, dt, say, pin, letGo) {
  const q = W.ride; if (!q || q.off != null || S.time <= q.at + SURF.on) return; const by = BEDS.some(b => S.y > b.y0 - SURF.by && S.y < b.y1 - 2);
  if (!q.on) { q.on = 1; say('rides', r1(S.x), r1(S.y)); pin(by ? 'Shake it off after these' : 'Shake it off: turn hard!', 'lost'); q.told = by ? 0 : 1; } else if (!q.told && !by) { q.told = 1; pin('Now shake it off!', 'lost'); }
  S.speed *= 1 - SURF.drag * dt; q.k = Math.max(0, q.k + (W.edge > SURF.turn && S.time - q.at > SURF.on + SURF.stands + SURF.holds ? dt : -SURF.eases * dt)); if (q.k > SURF.shake || (S.time - q.at > SURF.most && !by)) letGo(Math.sign(S.vx) || 1);
}
