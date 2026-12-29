import { goDown } from './slalomski.js';
import * as LAID from './slalomfunnellay.js';
const { PICS, LAY: G } = LAID, GATES = LAID['GATES'] || null;
export { G as LAYOUT, PICS, GATES };

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const r1 = v => Math.round(v * 10) / 10;

export const ROCK = { r: G.rock, keep: [34, 23, 4], pull: 0.9, most: 17, less: 14, ahead: 1.32, smash: 0.42, graze: 0.62, scrape: 0.94, arch: 0.6, pick: 46, near: 12.4, turn: 24, catches: true };
export const CLOSE = { way: 2.8, late: 3, down: 4.2, clip: 11.5 };
export const PUSH = { k: 0.36, swing: 0.5, secs: 1.8 };
export const BODY = 1.6;
export const WALL = { past: 4, rub: 0.86, drag: 46, hard: 40 };
export const LEAP = { air: 1.42, up: 2.5, lip: 1.1, high: 6.5 };

const row = (A, y, k_ = 1) => { const i = clamp((y - G.y0) / G.st / k_, 0, A.length - 1.001), k = Math.floor(i); return lerp(A[k], A[k + 1], i - k); };
export const footL = y => row(G.L, y), footR = y => row(G.R, y);
const laneL = y => row(G.L0, y, 4), laneR = y => row(G.R0, y, 4);
export const midAt = y => (laneL(y) + laneR(y)) / 2;
const inBay = y => y > G.bay.y0 - 6 && y < G.bay.y1 + 6;
const walls = y => y > G.wake[0] && y < G.lip + 6;
export const narrow = y => ss((y - 1236) / 40) * ss((G.lip + 4 - y) / 20);
export const SOLID = [...G.trees.map(([x, y, r]) => ({ x, y, r, k: 'tree' })), ...[[30.6, 1], [23.4, 1], [67.5, -1], [73.5, -1]].map(([x, to]) => ({ x, y: G.arch[1], r: 3.6, k: 'leg', in: to })), ...G.mons.map(([x, y, r]) => ({ x, y, r, k: 'mon' })), { x: G.perch[0], y: G.perch[1], r: G.perch[2], k: 'perch' }, ...G.pil.map(([x, y, r], i) => ({ x, y, r, k: 'pil', i }))];
export const along = (P, y) => { let i = 1; while (i < P.length - 1 && P[i][1] < y) i++; const a = P[i - 1], b = P[i], q = clamp((y - a[1]) / (b[1] - a[1] || 1), 0, 1); return a[0] + (b[0] - a[0]) * q * q * (3 - 2 * q); };

export function lay(S, P, L) {
  S.fast = (S.fast || 0) + (P.fast ?? -2);
  S.world = { kind: 'funnel', ev: [], at: {}, tr: [], down: [], room: [], sd: [], b: { on: 0, x: G.perch[0], y: G.perch[1], h: G.perch[3], vx: 0, v: 0, q: [1, 0, 0, 0] }, was: false, near: 99, past: 0, jam: 0, sun: 0, up: 0, over: 0, top: 1 };
  const pair = ([x, w, y]) => L.gate(x, y - L.y, w);
  L.part('towers', 'The red towers'); G.towers.forEach(pair);
  L.part('one', 'The boulder'); G.one.forEach(pair);
  L.part('two', 'Closer walls'); G.two.forEach(pair);
  L.part('slot', 'The narrows'); G.slot.forEach(pair);
  L.part('fan', 'Into the sun', G.gap[0]); G.fan.forEach(pair);
  S.ramps.push({ x: 50, y: G.lip, half: 60, air: LEAP.lip, roll: true, lip: true, sill: true });
}
const way = [[50, 0], ...G.towers.map(g => [g[0], g[2]]), ...G.pil.slice(0, 4).map(([x, y, r], i) => [x + Math.sign(G.one[i][0] - x) * (r + BODY + CLOSE.way), y + CLOSE.late]),
  ...G.two.map(([x, , y]) => { const p = G.pil.find(q => Math.abs(q[1] - y) < 8); return [p ? p[0] + Math.sign(x - p[0]) * (p[2] + BODY + CLOSE.way) : x, p ? p[1] + CLOSE.late : y]; }), ...G.slot.map(g => [g[0], g[2]]), ...G.nar, ...G.fan.map(g => [g[0], g[2]]), [50, G.fin]].sort((a, b) => a[1] - b[1]);
export const WAY = way;
export const path = S => along(way, S.y + 7 + (S.speed || 40) * 0.12);
export const flown = (S, y) => (y > G.lip - 4 && y < G.lip + 84) || !!(S.world.past && y > G.jam - 50 && y < G.jam + 130);
export const riding = S => { const g = S.gates[S.next - 1]; return !!(S.world.past && g && g.hit && g.hit.mode === 'down'); };
export const keepsThumb = () => true;
export const WAIT = 4200;
export const spot = S => S.gates.filter(g => g.y < G.one[0][2]).at(-1).y + 1;
export function afresh(S) {
  const W = S.world, y = S.y; W.at = {}; W.near = 99; W.tr = []; W.slack = 0; W.push0 = 0; G.pil.forEach((p, i) => { if (p[1] < y) { W.room[i] = 0; W.sd[i] = 1; } });
  if (y > G.wake[0]) { Object.assign(W.b, { on: -99, x: midAt(y - 45), y: y - 45, h: 0, v: 60, vx: 0, land: 1 }); G.pil.forEach((p, i) => { if (p[1] < y) W.down[i] = -99; }); if (y > G.arch[1]) W.arch = -99; if (y > G.jam) { W.jam = -99; Object.assign(W.b, { y: G.jam, v: 0, x: midAt(G.jam) }); } if (y > G.lip) W.sun = -99; }
}
export const smashed = S => S.world.down.filter((t, i) => t && t !== -99 && !(S.world.by || [])[i]).length;
export const tally = (S, most = 0) => { const n = smashed(S), of = G.pil.length; return n || most ? { label: 'Pillars down', n, text: `${n} of ${of}`, best: n >= of ? 'every one' : most > n ? 'best ' + most : most === n ? 'your best' : most ? 'new best' : '' } : null; };
export function words(S, g) {
  const y = S.y, W = S.world, p = G.pil.find(([, py], i) => py > y && py < g.y + 6 && !W.down[i]);
  if (y < G.gap[0] && y > G.two.at(-1)[2]) return ['The canyon narrows down to a gap you can fit through. The boulder can’t. Keep to the middle, and off the rock.', { x: midAt(G.gap[0] + 20), y: G.gap[0] + 20 }];
  if (y >= G.gap[0] && y < G.lip) return ['The canyon ends at an edge, with the sun beyond it. Go straight off it, and she flies.', { x: 50, y: G.lip }];
  if (y < G.arch[1] && g.y > G.arch[1] - 20) return ['A low arch. You fit under it. The boulder doesn’t.', { x: G.arch[0], y: G.arch[1] }];
  if (p) return ['A pillar of stone. Go by it close and the boulder brings it down, and its snow throws you on. Go by two in a row wide, and the boulder has you.', { x: p[0], y: p[1] }];
  return null;
}

const say = (W, S, ...e) => W.ev.push([r1(S.time * 10) / 10, ...e]);
const rub = (S, side, ev, k) => { S.speed *= 1 - k; S.sling = 0; S.stumble = { at: S.time, side }; S.flow = 0; ev.push({ wobble: true, scrape: true }); };
const hits = (W, i) => (W.room[i] < CLOSE.down ? 'down' : W.room[i] < CLOSE.clip ? 'clip' : 'miss');
const STEP = 4, T0 = G.wake[0] - 80;
export const trackAt = (S, y) => { const T = S.world.tr, i = (y - T0) / STEP; if (i <= 0) return T[0] ?? S.x; if (i >= T.length - 1) return S.x; const k = Math.floor(i); return T[k] == null || T[k + 1] == null ? S.x : lerp(T[k], T[k + 1], i - k); };

export function step(S, dt, ev = []) {
  const W = S.world, b = W.b; if (!S.started) return;
  const down = S.down > 0;
  for (let i = W.tr.length; T0 + i * STEP <= S.y; i++) W.tr.push(r1(S.x));
  if (!S.ended && !down) { if (!(S.air > 0)) touch(S, W, dt, ev); fly(S, W, dt, ev); }
  G.pil.forEach(([x, y, r], i) => { if (S.y >= y && W.room[i] == null) { W.room[i] = r1(Math.abs(S.x - x) - r - BODY); W.sd[i] = Math.sign(S.x - x) || 1; } });
  boulder(S, W, dt, ev);
  W.big = !!W.jam && W.jam !== -99 && S.y > G.jam - 40 && S.y < G.fan[1][2] + 10;
  W.top = 1 + 0.06 * ss((S.y - 860) / 120) + 0.1 * narrow(S.y) + (S.y > G.lip ? 0.12 * (1 - ss((S.y - 1900) / 220)) : 0);
  if (W.push0 && S.time - W.push0 < PUSH.secs) { const q = 1 - ss((S.time - W.push0) / PUSH.secs); W.top += PUSH.k * q; if (!(S.air > 0) && !down) S.x += PUSH.swing * q * S.vx * dt; }
  if (!W.sun && S.y > G.lip) { W.sun = S.time; say(W, S, 'sun'); }
}

function touch(S, W, dt, ev) {
  const y = S.y;
  if (walls(y)) {
    const L = footL(y) + BODY, R = footR(y) - BODY;
    S.tx = clamp(S.tx, L - WALL.past, R + WALL.past);
    const sd = S.x < L ? -1 : S.x > R ? 1 : 0;
    if (sd) {
      const v = sd * S.vx, fresh = !(W.rubAt > S.time - 0.45); S.x += clamp((sd < 0 ? L : R) - S.x, -Math.max(90, v) * dt, Math.max(90, v) * dt); if (v > 0) S.vx = -sd * Math.min(12, v * 0.3);
      if (fresh) { W.rubs = (W.rubs || 0) + 1; say(W, S, 'rub', sd, r1(S.x), r1(y), r1(v)); if (v > 7) rub(S, -sd, ev, (1 - WALL.rub) * clamp(v / WALL.hard, 0.35, 1.5)); else ev.push({ scrape: true }); }
      W.rubAt = S.time; if (S.speed > 44) S.speed -= WALL.drag * dt;
    }
  }
  if (inBay(y) && S.x > G.bay.x - 15) { if (!W.bay) { W.bay = S.time; say(W, S, 'bay'); } if (W.b.y < y + 16 && !W.past) S.speed = Math.max(17, S.speed - 120 * dt); }
  for (const t of SOLID) {
    if ((t.k === 'pil' && W.down[t.i]) || (t.k === 'leg' && W.arch)) continue;
    const dx = S.x - t.x, dy = y - t.y, rr = t.r + BODY, d = Math.hypot(dx, dy); if (d >= rr) continue;
    const nx = dx / (d || 1), ny = dy / (d || 1), v = Math.hypot(S.vx, S.speed) || 1, vn = -(S.vx * nx + S.speed * ny) / v, key = t.k + (t.i ?? t.y), fresh = !(W.at[key] > S.time - 0.7), side = t.in || Math.sign(dx) || 1;
    S.x = t.x + side * Math.sqrt(Math.max(0, rr * rr - dy * dy)); if (S.vx * side < 0) S.vx = side * 5;
    if (fresh) { W.at[key] = S.time; W.brush = key; say(W, S, 'rub', -side, r1(S.x), r1(y), 20, t.k === 'tree' ? 1 : 0); rub(S, side, ev, 0.16 + 0.3 * clamp(vn, 0, 1)); }
  }
}

export const heapAt = y => { const q = (y - (G.jam - 62)) / 58; return q <= 0 || y > G.jam + 2 ? 0 : (2 * ROCK.r - 0.4) * ss(Math.min(1, q)); };
function fly(S, W, dt, ev) {
  if (W.past && W.jam && !W.over && !(S.air > 0)) {
    W.up = heapAt(S.y);
    if (S.y >= G.jam - 1) { W.over = S.time; W.h0 = W.up; S.air = LEAP.air; S.flight = { air: S.air, zone: null, jump: true }; S.jumps = (S.jumps || 0) + 1; const l = S.ramps.find(r => r.sill); if (l) l.used = true; ev.push({ jump: { x: r1(S.x), y: r1(S.y), half: 9, big: true } }); say(W, S, 'over'); S.speed = Math.max(S.speed, 62); }
    return;
  }
  if (W.over) {
    if (S.air > 0 && S.flight) { const p = clamp(1 - S.air / S.flight.air, 0, 1); W.up = W.h0 * (1 - p * p) + LEAP.up * 4 * p * (1 - p); const m = midAt(S.y); if (S.y < G.lip) { S.vx += clamp((m - S.x) * 6 - S.vx, -200 * dt, 200 * dt); S.x = clamp(S.x, footL(S.y) + 1, footR(S.y) - 1); } }
    else if (W.up) { W.up = 0; W.land = S.time; say(W, S, 'thump', r1(S.x), r1(S.y), 1); }
    return;
  }
  if (S.y > G.lip - 2 && S.y < G.lip + 120 && S.air > 0 && S.flight) { const p = clamp(1 - S.air / S.flight.air, 0, 1); W.up = LEAP.high * 4 * p * (1 - p); W.out = 1; }
  else if (W.out === 1 && !(S.air > 0)) { W.out = 2; W.up = 0; W.land = S.time; say(W, S, 'thump', r1(S.x), r1(S.y), 0); }
}

function roll(b, dx, dy) { const d = Math.hypot(dx, dy); if (d < 1e-6) return; const a = d / ROCK.r / 2, s = Math.sin(a) / d, x = -dy * s, y = dx * s, w = Math.cos(a), [W, X, Y, Z] = b.q; b.q = [w * W - x * X - y * Y, w * X + x * W + y * Z, w * Y + y * W - x * Z, w * Z + x * Y - y * X]; const n = Math.hypot(...b.q); b.q = b.q.map(v => v / n); }
function drop(b, t) { const P = G.perch, q = clamp(t / 0.62, 0, 1); b.y = P[1] + 15 * q; b.x = lerp(b.fx, b.fx - 7, q); b.h = P[3] * (1 - q * q); return q; }
const skip = b => Math.max(0, 1.6 * Math.sin(b.y / 9.7) * Math.sin(b.y / 23)) * (b.v / 60);
export function rockAt(S, back = 0) {
  const W = S.world, b = W.b; if (!(back > 0) || !b.on || W.jam) return b;
  const c = { ...b, q: [...b.q] }; if (b.land) { c.x -= b.vx * back; c.y -= b.v * back; c.h = skip(c); } else drop(c, S.time - b.on - back);
  roll(c, c.x - b.x, c.y - b.y); return c;
}

export const paceAt = (S, y) => (S.pace0 || 62) * (1 + 0.06 * ss((y - 860) / 120) + 0.1 * narrow(y));
const SEEN = { from: G.pil.at(-1)[1] + 20, y: 1240, long: 400, back: [150, 80], pull: 1.2, most: 40 };
const closer = (S, D) => (S.y < SEEN.y || S.y - D < SEEN.from ? 0 : clamp((D - lerp(...SEEN.back, clamp((S.y - SEEN.y) / SEEN.long, 0, 1))) * SEEN.pull, 0, SEEN.most));
function boulder(S, W, dt, ev) {
  const b = W.b, P = G.perch;
  if (!b.on) {
    if (!W.wake && S.y > P[1] - 52) { W.wake = S.time; say(W, S, 'wake'); }
    if (S.y > P[1] + 6 || (W.wake && S.time - W.wake > 2.6)) { b.on = S.time; b.fx = b.x; say(W, S, 'loose'); }
    return;
  }
  const t = S.time - b.on;
  if (!b.land) {
    const y0 = b.y, x0 = b.x, q = drop(b, t); roll(b, b.x - x0, b.y - y0);
    if (q >= 1) { b.land = S.time; b.h = 0; b.v = 40; b.vx = -9; say(W, S, 'land', r1(b.x), r1(b.y)); }
    return;
  }
  if (W.jam) return;
  const R = ROCK.r, D = S.y - b.y, past = !!W.past, pace = paceAt(S, b.y);
  const want = past ? pace * ROCK.ahead : pace + clamp((D - ROCK.keep[Math.min(2, W.slack || 0)] - (ROCK.back || 0)) * ROCK.pull, -ROCK.less, ROCK.most) + closer(S, D);
  b.v += clamp(want - b.v, -60 * dt, ROCK.pick * dt);
  let to = midAt(b.y + 14); if (past && b.y < S.y + R && b.y > S.y - 40) { const sd = W.aside || Math.sign(b.x - S.x) || 1; to = sd * Math.max(sd * to, sd * S.x + R + 7); }
  if (!past) { let n = 0; to = 0; for (let k = -ROCK.turn; k <= ROCK.turn; k += 8) { const y = b.y + k; to += y > S.y ? S.x : trackAt(S, y); n++; } to /= n;
    const i = G.pil.findIndex(p => p[1] > b.y - 2 && p[1] < b.y + 60), p = G.pil[i];
    if (p && W.room[i] != null && !W.down[i]) { const how = hits(W, i), off = Math.abs(to - p[0]), at = how === 'down' ? Math.min(off, 4) : how === 'clip' ? (R + p[2]) * 0.8 : Math.max(off, R + p[2] + 2); to = p[0] + W.sd[i] * at; } }
  const y1 = b.y + b.v * dt, lo = laneL(y1) + R - 1.5, hi = laneR(y1) - R + 1.5, x0 = b.x;
  b.vx += clamp((to - b.x) * 9 - b.vx, -170 * dt, 170 * dt); b.x += b.vx * dt;
  if (walls(y1) && y1 > G.wake[1] && lo < hi && (b.x < lo || b.x > hi)) {
    const sd = b.x < lo ? -1 : 1, v = sd * b.vx; b.x = sd < 0 ? lo : hi; b.vx = -sd * Math.max(5, v * 0.55); if (!(b.hit > S.time - 0.3)) { b.hit = S.time; say(W, S, 'clack', sd, r1(b.x), r1(y1), r1(v)); }
  } else if (lo >= hi && walls(y1)) b.x = (lo + hi) / 2;
  const y0 = b.y; b.y = y1; roll(b, b.x - x0, b.y - y0);
  b.h = skip(b);
  for (const g of S.gates) { if (g.y < y0 || g.y >= y1 || g.hit?.mode === 'down') continue; const i = [-1, 1].map(k => Math.abs(g.x + k * g.w / 2 - b.x)), k = i[0] < i[1] ? 0 : 1; if (i[k] < R * 0.8) { g.hit = { i: k, x: r1(g.x + (k ? 1 : -1) * g.w / 2), at: S.time, ux: clamp(b.vx / 60, -0.5, 0.5), uy: 0.9, a: 1, dir: Math.sign(b.vx) || 1, mode: 'down' }; say(W, S, 'pole', g.hit.x, r1(g.y)); } }
  G.pil.forEach(([x, y, r], i) => {
    if (W.down[i] || (W.missed || [])[i] || b.y < y - R * 0.8) return;
    const off = Math.abs(b.x - x), full = R + r;
    const how = past ? (off < full * 0.6 ? 'down' : off < full ? 'clip' : 'miss') : hits(W, i);
    if (how === 'down') {
      W.down[i] = S.time; (W.by || (W.by = []))[i] = past; b.v *= ROCK.smash; b.vx += Math.sign(b.x - x || 1) * 5; if (!past) W.slack = 0;
      const clear = !past && W.brush !== 'pil' + i && !(S.down > 0); if (clear) { W.push0 = S.time; say(W, S, 'wave', r1(S.x), r1(S.y)); }
      say(W, S, 'smash', i, 1, r1(b.x), r1(b.y), r1(off), clear ? 1 : 0);
    } else {
      (W.missed || (W.missed = []))[i] = S.time;
      if (how === 'clip') { const on = !past && W.slack > 1; b.v *= on ? ROCK.scrape : ROCK.graze; b.vx += Math.sign(b.x - x || 1) * 12; if (!on) W.slack = 0;
        say(W, S, 'clip', i, r1(b.x), r1(b.y), r1(off)); }
      else { if (!past) W.slack = (W.slack || 0) + 1; say(W, S, 'miss', i, r1(off), W.slack || 0); }
    }
  });
  if (!W.arch && b.y > G.arch[1] - R * 0.9) { W.arch = S.time; b.v *= ROCK.arch; W.slack = 0; say(W, S, 'arch', r1(b.x), r1(b.y)); }
  if (b.y >= G.jam) { b.y = G.jam; b.x = midAt(G.jam); b.v = 0; b.vx = 0; b.h = 0; W.jam = S.time; say(W, S, 'jam', past ? 1 : 0, r1(S.y - G.jam)); return; }
  if (S.ended || past) return;
  const near = S.y - b.y; if (S.y > G.wake[1] && !(S.down > 0)) W.near = Math.min(W.near, r1(near - R));
  const slot = S.y > 1188;
  if (near < ROCK.near + (S.down > 0 ? 3 : 0) && Math.abs(b.x - S.x) < R + 3) {
    if (slot || !ROCK.catches) {
      b.v = Math.min(b.v, Math.max(S.speed, 30)); if (S.speed < pace) S.speed += 90 * dt; if (!(W.push > S.time - 0.8)) { W.push = S.time; say(W, S, 'push'); }
      b.y = Math.min(b.y, S.y - ROCK.near + 0.6);
    } else {
      W.past = S.time; const side = b.x > midAt(b.y) ? -1 : 1, to = clamp(b.x + side * (R + 8), footL(S.y) + 4, footR(S.y) - 4); W.aside = -side; say(W, S, 'caught', side, r1(S.x), r1(S.y));
      if (!(S.down > 0)) { goDown(S, 'rock', null, to); Object.assign(S.fall, { how: 'tumble', spin: 1, gear: [], up: 0.95, dist: 20, dx: (to - S.x) / 20, t: 0.62, wave: 1 }); S.down = 0.62 + 0.95; ev.push({ fall: { kind: 'boulder', x: S.x, y: S.y } }); }
    }
  } else if (near < -6) { W.past = S.time; say(W, S, W.bay ? 'by' : 'pass'); }
}
