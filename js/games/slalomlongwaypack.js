import { LAY as Y } from './slalomlongwaylay.js';
import { FORKS, LEFT, OLD, PACK, RIGHT, inSnow, lineOf, wallAt, walled, which } from './slalomlongway.js';
import { FLAT, WolfBody } from './slalomwolfbody.js';
import { gapTo, goes } from './slalomsolid.js';
import { COATS } from './slalomwolfshow.js';

const { sin, cos, abs, min, max, sign, hypot, atan2, PI } = Math, TAU = PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, mod = (a, n = 1) => ((a % n) + n) % n;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, spin = a => mod(a + PI, TAU) - PI;
const hash = n => { const s = sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

export const RUNS_AS = { size: 2.3, clear: [22, 26], ahead: [16, 64], apart: [13, 20], turn: [2.7, 135], up: 70, down: 105, loose: 0.6, play: 1 };
export const WHO = [
  { at: 30, spread: 26, stay: 4.5, leap: 0.12, bold: 1.0, pace: 0.05, long: 1.06, spring: 0.95 },
  { at: -22, spread: 20, stay: 5.5, leap: 0.06, bold: 1.5, pace: 0.07, long: 1.0, spring: 0.85, head: 0.02 },
  { at: 72, spread: 22, stay: 3.2, leap: 0.3, bold: 1.15, pace: 0.1, long: 1.08, spring: 1.2 },
  { at: 5, spread: 45, stay: 1.7, leap: 0.6, bold: 0.9, pace: 0.16, long: 0.92, spring: 1.25, mate: 5, head: 0.14 },
  { at: 48, spread: 30, stay: 3.8, leap: 0.16, bold: 1.2, pace: 0.06, long: 1.02, spring: 1.0 },
  { at: 12, spread: 28, stay: 2.9, leap: 0.25, bold: 1.05, pace: 0.09, long: 0.97, spring: 1.1, mate: 4 },
  { at: -8, spread: 24, stay: 5, leap: 0.05, bold: 1.3, pace: 0.04, long: 1.09, spring: 0.8, head: -0.06 },
];
export const meter = i => 5.3 * RUNS_AS.size * COATS[i % 7].big;
const own = a => atan2(sin(a), cos(a) / FLAT), swift = a => hypot(sin(a), cos(a) / FLAT);

let OBS = null;
const isle = [17, 3108, 9, 0];
const within = (dx, dy, r, room = 0) => hypot(dx / (r + 2.2 + room), dy / (dy > 0 ? r * 1.3 + 5.5 + room : r * 0.55 + 4 + room));
export const near = y => {
  if (!OBS) { OBS = []; const put = (x, y, r, low) => (OBS[max(0, Math.floor(y / 20))] ||= []).push([x, y, r, low]); for (const [x, y, v, k] of Y.trees) if (x > -8 && x < 108) put(x, y, (v === OLD ? 3.2 : v > 7 ? 1.9 : 3) * k, 0); for (const [x, y, r] of Y.rocks) put(x, y, r, walled(y, 6) && abs(x - wallAt(y)) < 8 ? 3 : r < 3.3 ? 1 : 2); if (Y.trunk) for (let q = Y.trunk.x - Y.trunk.half; q <= Y.trunk.x + Y.trunk.half; q += 3) put(q, Y.trunk.y, 2, 1); for (const [x, y] of [...Y.fires, Y.start]) put(x, y, 2.6, 0); for (const [x, y, w] of Y.gates) for (const s of [-1, 1]) put(x + s * w / 2, y, 1, 0); put(...isle); }
  const i = max(0, Math.floor(y / 20)); return [...(i ? OBS[i - 1] || [] : []), ...(OBS[i] || []), ...(OBS[i + 1] || []), ...(OBS[i + 2] || []), ...(OBS[i + 3] || [])];
};
const taken = (O, x, y, r) => O.some(o => hypot(o[0] - x, o[1] - y) < o[2] + r);

export const lineX = (S, y) => { const f = lineOf(S); return clamp(f(y), 4, 96) + (S.x - f(S.y)) * Math.exp(-abs(y - S.y) / 26); };

export function newWolf(i, fire, at, x, y) {
  const who = WHO[i % WHO.length], q = meter(i); return { id: i, who, k: q, fire, at, x0: x, y0: y, x, y, z: 33, a: 0, v: 60, turn: 0, want: 0, form: 0, goal: null, bent: 0, to: 0, look: 0, trail: [], body: new WolfBody(i * 1.7 + 0.3, { long: who.long, spring: who.spring, ...(who.head != null ? { head: who.head } : {}) }), n: 0, seed: i * 17.3 + fire };
}
const rnd = w => hash(w.seed + ++w.n * 1.618);
function place(w, S, pack, t, lip) {
  const { who } = w, F = S.world.flame ?? 0.6, at = lerp(-52 - 6 * (w.id % 3), who.at + 8, ss(F / 0.62)), mates = pack.filter(q => q !== w && q.goal), mate = who.mate != null && pack.find(q => q.id === who.mate && q.here), C = RUNS_AS.clear; let best = null, bad = 1e9;
  for (let n = 0; n < 16; n++) {
    const follow = mate && n < 5, dy = follow ? mate.y - S.y - 10 - 9 * rnd(w) : clamp(at + (rnd(w) + rnd(w) - 1) * who.spread * 1.5, -62, 104), x = follow ? mate.x + (rnd(w) < 0.5 ? -1 : 1) * (11 + 6 * rnd(w)) : 5 + 90 * rnd(w), y = S.y + dy, line = lineX(S, y);
    if (x < 4 || x > 96) continue;
    let c = ((dy - at) / who.spread) ** 2 * 1.4 + abs(x - w.x) / 34 + abs(y - w.y) / 60 + rnd(w) * 1.6 - (follow ? 1.3 : 0);
    const m = abs(x - line), n1 = C[0] * who.bold; if (dy > -14 && dy < 70 && m < n1 + 4) c += 5 * (1 - m / (n1 + 4)) + 2;
    if (dy > -30 && dy < C[1] && abs(x - S.x) < n1 + 2) c += 6;
    for (const q of mates) { const e = hypot((q.goal.x - x) / 17, (q.goal.dy - dy) / 24); if (e < 1) c += 4 * (1 - e) * (follow && q === mate ? 0.3 : 1); }
    if (taken(near(y - 20), x, y, 4)) c += 0.7;
    if (walled(y, 6)) { const F = FORKS[which(y)], m = x - F.wall(y); if (abs(m) < 14) c += 7; if (w.y > F.nose - 60 && m * (w.x - F.wall(max(w.y, F.nose))) < 0) c += 16; }
    if (c < bad) { bad = c; best = { x, dy }; }
  }
  w.goal = { ...(best || { x: clamp(w.x, 8, 92), dy: at }), F, till: t + who.stay * (0.6 + 0.8 * rnd(w)), mate: null };
}
const TURNS = [0, 0.22, -0.22, 0.5, -0.5, 0.8, -0.8, 1, -1];
function choose(w, S, pack, to, vw, t, pull) {
  const O = near(w.y - 12), C = RUNS_AS.clear, B = RUNS_AS.ahead, A = RUNS_AS.apart, most = min(RUNS_AS.turn[0], RUNS_AS.turn[1] / max(w.v, 12)), n1 = C[0] * w.who.bold, down = S.down > 0 ? 0 : S.speed;
  if (!(t < w.sway)) { w.to = -(w.to || (w.id % 2 ? 1 : -1)); w.sway = t + (0.75 + 0.75 * rnd(w)) * (1.15 - 0.3 * hash(w.id * 7.7)); w.bent = w.to * (0.36 + 0.44 * rnd(w)) * RUNS_AS.play; } if (abs(to - w.x) > 26 && w.bent * (to - w.x) < 0) w.bent = 0.45 * sign(to - w.x);
  const hold0 = S.y + (w.goal ? w.goal.dy : 0) - w.y; let best = 0, bad = 1e9, slow = 1;
  const F = FORKS[which(w.y)], side = sign(w.x - F.wall(max(w.y, F.nose))) || 1, brave = w.who.leap >= 0.25 && w.v > 48;
  const others = pack.filter(q => q !== w && (q.here || q.q > 0.5) && abs(q.y - w.y) < 70 && abs(q.x - w.x) < 50);
  for (const f of [1, 0.62]) for (const k of TURNS) {
    let x = w.x, y = w.y, a = w.a, om = w.turn, c = abs(k * most - w.turn) * 2.2 + (f < 1 ? 2.2 + 9 * clamp((hold0 - 8) / 40, 0, 1) : 0), v = w.v; const h = 0.1;
    for (let i = 1; i <= 10; i++) {
      om += (k * most - om) * 0.55; a = clamp(a + om * h * (i > 6 ? 0.4 : 1), -1.45, 1.45); v += clamp(vw * f - v, -RUNS_AS.down * h, RUNS_AS.up * h); x += sin(a) * v * h; y += cos(a) * v * h; const soon = 1.25 - i * 0.085;
      if (walled(y, 6)) { const m = (x - wallAt(y)) * side; if (m < 12.5) c += (60 + (12.5 - max(m, -8)) * 5) * soon; else if (m < 16) c += (16 - m) * 1.6 * soon; }
      for (const o of O) { const dx = o[0] - x, dy = o[1] - y; if (o[3] === 3 || abs(dx) > 16 || abs(dy) > 20) continue;
        if (o[3] === 2) { const e = within(dx, dy, o[2]), up = y - S.y - down * h * i; if (e < 1) c += (brave && !(up > -6 && up < 32 && abs(x - lineX(S, y - up)) < 12) ? 7 : 60) * soon;
          else if (e < 1.4) c += (1.4 - e) * (brave ? 2 : 16) * soon; continue; }
        if (abs(dx) > 9 || abs(dy) > 11) continue; const d = hypot(dx, dy * 0.8) - o[2] - 2; if (d < 0) c += (o[3] ? 2.6 : 60) * soon; else if (d < 2.6) c += (2.6 - d) * (o[3] ? 0.15 : 1.3) * soon; }
      if (x < 3) c += (3 - x) * 2.4; else if (x > 97) c += (x - 97) * 2.4;
      const hy = S.y + down * h * i, hx = lineX(S, hy), ex = abs(x - hx) / n1, ey = abs(y - hy) / C[1], e = ex * ex + ey * ey; if (e < 1) c += (1 - e) * 30 * soon;
      if (y > hy + 4 && y < hy + B[1]) { const m = abs(x - lineX(S, y)); if (m < B[0]) c += (1 - m / B[0]) * 9 * (1 - (y - hy) / B[1]) * soon + 0.6; }
      for (const q of others) { const qx = q.x + sin(q.a) * q.v * h * i, qy = q.y + cos(q.a) * q.v * h * i, d = hypot((qx - x) / A[0], (qy - y) / A[1]); if (d < 1) c += (1 - d) * 11 * soon * (q.id < w.id ? 1.15 : 0.85); }
    }
    c += abs(x - to) * pull + abs(a - w.bent) * 3.4;
    if (c < bad) { bad = c; best = k; slow = f; }
  }
  w.want = best * most; w.hold = slow; w.bad = bad;
}

function ahead(w) {
  const s = sin(w.a), c = cos(w.a), all = [];
  for (const [x, y, r, low] of near(w.y - 6)) { if (!low) continue; const dx = x - w.x, dy = y - w.y, f = dx * s + dy * c, m = dx * c - dy * s, big = low > 1; if (f > 0 && f < 78 && abs(m) < r + (big ? 2.4 : 1.7)) all.push([f - r * (big ? 1.3 : 1), f + r * (big ? 0.6 : 1), r]); }
  if (!all.length) return null; all.sort((a, b) => a[0] - b[0]); const q = [...all[0]]; for (const [a, b, r] of all) if (a < q[1] + 9) { q[1] = max(q[1], b); q[2] = max(q[2], r); }
  return { n: q[0], f: q[1], r: q[2] };
}
const OFF = 0.35;
const spring = (w, t, long, high, why = null) => { w.leap = { t, long, high, why }; w.joy = t; };
const clearAt = (w, d) => { const x = w.x + sin(w.a) * d, y = w.y + cos(w.a) * d; return !taken(near(y - 20), x, y, 1.6) && !taken(near(y - 14), x + sin(w.a) * 6, y + cos(w.a) * 6, 1.2) && inAt(w, x, y) <= 0; };
const foot = ([x, y, r, low]) => Object.assign([x, y, r * [0.46, 0.76, 0.76, 0.76][low]], { low: low === 1 });
const about = (x, y) => near(y - 24).filter(o => abs(o[0] - x) < o[2] + 22 && abs(o[1] - y) < o[2] + 26).map(foot);
const partsAt = (w, x, y) => { const s = sin(w.a), q = cos(w.a), long = lerp(0.88, FLAT, abs(q)); return [[0.62, 0.09], [0.2, 0.12], [-0.12, 0.12], [-0.42, 0.1]].map(([p, r], i) => [x + s * p * w.k, y + q * p * w.k * long, r * w.k, !i]); };
const inAt = (w, x, y, way) => { let most = -9; const P = partsAt(w, x, y); for (const o of about(x, y)) for (const [a, b, r, head] of P) { if (head && o.low) continue; const [g, nx] = gapTo(o, a, b); if (r - g > most) { most = r - g; if (way) way.x = nx < 0 ? -1 : 1; } } return most; };

const SEATS = [[28, 5, 'sit'], [-30, 4, 'stand'], [24, 37, 'shake'], [-22, 34, 'bow'], [39, 21, 'lie'], [-40, 19, 'sit'], [1, 53, 'stand'], [-9, 72, 'sit']];
const facing = (w, c) => { const a = atan2(c.x - w.x, c.y - w.y), s = abs(c.x - w.x) < 7 ? (w.a < 0 ? -1 : 1) : sign(a); return s * (clamp(abs(a), 1.15, 1.8) + (hash(w.id * 3.3) - 0.5) * 0.3); };
export const HOWL = i => 2.05 + i * 0.16, GO = i => 3.55 + i * 0.17;
export function packStep(pack, S, c) {
  const { t, dt } = c; if (!dt) return; const L = S.world.leap, rise = S.y < Y.lip + 10 && !L ? ss((S.y - Y.lip + 250) / 120) : 0;
  if (L && pack.off !== L) { pack.off = L; for (const w of pack) w.slot = null; }
  if (rise || L) { const by = pack.filter(w => w.here).sort((p, q) => p.x - q.x); if (by.some(w => w.slot == null)) { const n = by.length, l = clamp(by.filter(w => w.x < S.x).length, n - 4, 4); by.forEach((w, j) => { w.slot = j < l ? -(18 + 10 * (l - 1 - j)) : 18 + 10 * (j - l); }); } }
  if (c.end != null && pack.length && !pack[0].seat) { const all = []; for (const w of pack) for (const s of SEATS) all.push([hypot(c.x + s[0] - w.x, (c.y + s[1] - w.y - 34) * 0.6) + (s[2] === 'stand' && w.id === 6 ? -8 : 0), w, s]); all.sort((a, b) => a[0] - b[0]); for (const [, w, s] of all) if (!w.seat && !pack.some(q => q.seat === s)) w.seat = s; }
  for (const w of pack) if (w.here) { const x = w.x, y = w.y; one(w, pack, S, c, L, rise); if (!w.leap && !(w.z > 0.6)) solid(w, x, y, dt); if (S.y - w.y > 130 && !w.leap && c.end == null && !(S.down > 0)) back(w, pack, S, t); } else come(w, pack, S, c);
  for (const w of pack) body(w, S, c, dt, t);
}

function solid(w, x, y, dt) {
  const L = about(x, y); if (!L.length) return; const s = sin(w.a), q = cos(w.a);
  const dx = w.x - x, dy = w.y - y, [ax, ay] = goes(partsAt(w, x, y), dx, dy, L, dt, 70, 12), off = hypot(ax - dx, ay - dy); if (off < 1e-5) return;
  w.x = x + ax; w.y = y + ay; const go = w.v * dt; if (go > 1e-4) { const did = (ax * s + ay * q) / go; if (did < 0.97) w.v = max(min(w.v, 8), w.v - min(w.v * (1 - max(0, did)), 160 * dt)); }
}
function back(w, pack, S, t) {
  for (let y = S.y - 84; y > S.y - 126; y -= 6) for (let n = 0; n < 8; n++) {
    const x = 10 + 80 * rnd(w); if (taken(near(y - 20), x, y, 7) || pack.some(q => q !== w && hypot(q.x - x, q.y - y) < 18)) continue;
    const { who } = w; Object.assign(w, { x, y, px: null, py: null, a: 0, turn: 0, want: 0, v: max(50, S.speed), back: 0, goal: null, trail: [], body: new WolfBody(w.id * 1.7 + 0.3, { long: who.long, spring: who.spring, ...(who.head != null ? { head: who.head } : {}) }) }); return;
  }
}

const parting = y => FORKS.some(f => y > f.open && y < f.nose + 60);
export const RISE = 0.5, FALL = 1.15, COME = RISE + FALL;
function come(w, pack, S, c) {
  const e = c.t - w.at, q = clamp((e - RISE) / FALL, 0, 1); let side = sign(w.side ||= (S.x > 50 ? -1 : 1) * (w.id % 3 === 2 ? -1 : 1));
  if (!w.land) { const y1 = S.y + S.speed * (COME - e); let best = null, bad = 1e9; for (let n = 0; n < 40; n++) { const y = y1 + 2 + 44 * rnd(w), hx = lineX(S, y), x = 6 + 88 * rnd(w), m = parting(y) ? min(abs(x - LEFT(y)), abs(x - RIGHT(y)), abs(x - hx)) : abs(x - hx); let c1 = abs(m - 30) / 12 + (m < 22 ? 9 : 0) + (sign(x - hx) === side ? 0 : 0.8) + abs(y - y1 - 14) / 40; for (let j = 0; j < 4; j++) if (taken(near(y - 16 + j * 7), x, y + j * 7, 2.4)) c1 += 4 - j; if (c1 < bad && inAt(w, x, y) > -1) c1 += 60; for (const p of pack) if (p.here && hypot(p.x - x, p.y + p.v * (COME - e) - y) < 18) c1 += 3; if (c1 < bad) { bad = c1; best = [x, y]; } } w.land = best; w.v = max(50, S.speed); side = w.side = sign(best[0] - lineX(S, best[1])) || side; }
  const [lx, ly] = w.land, p = ss(q), q2 = q * q, q3 = q2 * q; w.q = q; w.z = 33 * (1 - q) ** 1.3 + 16 * sin(PI * q) * (1 - q) ** 0.6; w.y = (2 * q3 - 3 * q2 + 1) * w.y0 + (q3 - 2 * q2 + q) * 30 + (3 * q2 - 2 * q3) * ly + (q3 - q2) * w.v * FALL; w.x = lerp(w.x0, lx, p) + 5 * sin(q * 5.2 + w.id) * (1 - q) * q * 2; w.a = 0;
  { const h = w.y - w.z - S.y; w.x += side * max(0, 11 - side * (w.x - S.x)) * ss(1 - abs(h + 2) / 28); }
  if (q > 0) { w.trail.push([w.x, w.y - w.z, c.t, w.z]); if (w.trail.length > 46) w.trail.shift(); }
  w.form = ss((q - 0.76) / 0.2); w.air = w.form > 0 ? 0.5 + 0.5 * clamp((q - 0.76) / 0.24, 0, 1) : null;
  if (q >= 1) { w.here = c.t; w.z = 0; w.form = 1; w.air = null; w.x = lx; w.y = ly; w.landed = c.t; w.joy = c.t; if (w.at > c.t - 8) c.on.land(w, true); }
}
export function placed(w, pack, S, t) { place(w, S, pack, t); w.x = w.goal.x; w.y = S.y + w.goal.dy; for (let i = 0; i < 9 && taken(near(w.y - 20), w.x, w.y, 3); i++) w.y -= 5; w.v = max(20, S.speed); w.here = t || 1e-6; w.form = 1; }

function one(w, pack, S, c, L, rise) {
  const { t, dt } = c, { who, id: i } = w, oy = w.y; let vw = 0, to = w.x;
  if (c.end != null) return stop(w, pack, S, c);
  const fly = L && !L.down, ice = S.y > Y.lip && !fly, tall = who.pace * sin(t * (0.5 + 0.13 * i) + i * 2.1) + who.pace * 0.5 * sin(t * 1.31 + i);
  if (rise || fly || ice) { const line = fly || ice ? S.x : lineX(S, w.y), n = abs(w.slot) / 10; w.goal = { x: clamp(line + w.slot + 3 * hash(i * 4.1), 8 - n, 92 + n), dy: (fly ? [6, -9, 17, 1, -14, 24, 11, -4][i] : [-3, -14, 12, 3, -24, 20, 28, 8][i]) * (ice ? 1.2 : 1), till: 0 }; }
  else if (!w.goal || t > w.goal.till || Math.abs((w.goal.F ?? S.world.flame) - S.world.flame) > 0.3 || w.bad > 60) { if (w.goal && w.bad > 60 && t < (w.again || 0)) {  } else { place(w, S, pack, t); w.again = t + 0.8; } }
  const G = w.goal, ty = S.y + G.dy; to = G.x;
  const F = FORKS[which(w.y)]; if (w.y > F.nose - 90 && w.y < F.end - 6 && !fly) { const m = F.wall(clamp(w.y + 24, F.nose, F.end)); w.half = w.y > F.nose - 30 || !w.half ? sign(w.x - F.wall(max(w.y, F.nose))) || 1 : w.half; to = m + w.half * max(15, (to - m) * w.half); } else w.half = 0;
  if (S.down > 0) { vw = max(0, min(70, (S.y + clamp(G.dy, -30, 46) - w.y) * 1.1)); if (!w.leap) { const q = ahead(w); if (q) vw = min(vw, Math.sqrt(150 * max(0, q.n - 11))); } }
  else { const short = ty - w.y; vw = clamp((S.speed + short * (short > 25 ? RUNS_AS.loose * 1.7 : RUNS_AS.loose)) * (1 + tall) / max(0.72, cos(w.a)), 26, 134); }
  if (!w.leap) {
    if (!(t < w.next)) { w.next = t + 0.09 + 0.03 * hash(t * 7 + i); if (w.v > 9) choose(w, S, pack, to, vw, t, 0.13); else w.want = 0; }
    w.turn += (w.want - w.turn) * min(1, dt * 9); vw *= w.hold ?? 1;
    if (S.down > 0 && w.v < 14) { const a = atan2(S.x - w.x, S.y - w.y), d = spin(a - w.a); w.turn = clamp(d * 2.2, -2.1, 2.1) * (abs(d) > 0.5 ? 1 : 0); w.back = 1; } else if (w.back && abs(w.a) < 1.3) w.back = 0;
    if (w.back && !(S.down > 0)) w.turn = clamp(-w.a * 3, -3, 3);
    w.a = w.back ? spin(w.a + w.turn * dt) : clamp(w.a + w.turn * dt, -1.45, 1.45); w.v += clamp((w.back && abs(w.a) > 0.9 ? min(vw, 14) : vw) - w.v, -RUNS_AS.down * dt, RUNS_AS.up * dt);
  }
  w.x += sin(w.a) * w.v * dt; w.y += cos(w.a) * w.v * dt; const vm = w.v * swift(w.a) / w.k, B = w.body, fq = vm / max(0.5, B.stride(vm));
  if (!w.leap?.run && w.v > 20) { let off = 0; for (const q of pack) if (q !== w && q.here) { const dx = w.x - q.x, by = 1 - abs(dx) / 7, up = 1 - abs(w.y - w.z - q.y + q.z) / 19; if (by > 0 && up > 0) off += ((dx || q.id - i) < 0 ? -1 : 1) * min(1, by * 2) * min(1, up * 2.5); } w.x += clamp(off, -1, 1) * 15 * dt; }
  if (!w.leap) for (const [x, y, r, low] of near(w.y - 14)) {
    const dx = w.x - x, dy = w.y - y, k = dx < 0 ? -1 : 1;
    if (low > 1) {
      const e = within(-dx, -dy, r, -0.6); if (e >= 1) continue; const s = low === 3 ? (w.x < wallAt(w.y) ? -1 : 1) : k;
      if (e < 0.55 && w.v > 34) { const T = clamp((r * 1.4 + 12) / w.v / 0.8, 0.4, 1); let T1 = T; for (let j = 0; j < 6 && !clearAt(w, w.v * T1); j++) T1 += 0.08; if (clearAt(w, w.v * T1)) { spring(w, t, T1, 6 + 1.6 * r, 'late'); break; } }
      w.x += s * min((1 - e) * (r + 2), 85 * dt); w.want = w.turn = s * 0.9; continue;
    }
    const d = hypot(dx, dy), m = r + 1.5; if (d < m && d > 0.01) { w.x += k * min(Math.sqrt(max(0, m * m - dy * dy)) - abs(dx), 70 * dt); w.want = w.turn = k * 0.9; }
  }
  if (!w.leap && w.v < 40) for (const [x, y, r, low] of near(w.y - 24)) {
    if (!low || abs(w.x - x) > r + 14 || abs(w.y - y) > r + 16) continue;
    for (const p of [0.62, 0.2, -0.38]) {
      const dx = (w.x + sin(w.a) * p * w.k - x) / (r + 2), q = w.y + cos(w.a) * p * w.k * lerp(0.88, FLAT, abs(cos(w.a))) - y, dy = q / (q < 0 ? r * 1.3 + 1.5 : r * 0.6 + 1.5), e = hypot(dx, dy); if (e >= 1) continue;
      const go = min((1 - e) * (r + 2), 55 * dt); if (low === 3) w.x += (w.x < wallAt(w.y) ? -1 : 1) * go; else { w.x += dx / (e || 1) * go; w.y += dy / (e || 1) * go; } w.v = min(w.v, 30);
    }
  }
  w.hurry = 1;
  if (L && L.n >= 0 && !w.big && oy < Y.lip + 26 && w.y > Y.lip + (hash(i * 3.3) - 0.3) * 4) { const T = max(0.55, L.at + PACK.air[0] + PACK.air[1] * L.n - t + 0.06 + 0.05 * ((i * 3) % 7)); w.big = 1; w.leap = { t, long: T, high: PACK.high * T * T * (0.72 + 0.5 * hash(i * 9.1)), run: 1 }; c.on.off(w); }
  else if (!w.leap && w.v > 34 && !fly) {
    const q = ahead(w), hopped = oy < Y.hop[1] && w.y >= Y.hop[1] - 8 && abs(w.x - Y.hop[0]) < 14;
    if (q) { const T = clamp((q.f - q.n + 15) / w.v / 0.86, 0.46, 1.15), tt = (q.n - (q.r > 3.3 ? 8 : 9.5) - 0.05 * T * w.v) / w.v; if (tt <= 0.012) { let T1 = T; for (let j = 0; j < 8 && !clearAt(w, w.v * T1); j++) T1 += 0.07; if (clearAt(w, w.v * T1)) { const y = w.y + w.v * T1 * 0.5, on = y - S.y - S.speed * T1 * 0.5, by = abs(w.x + sin(w.a) * w.v * T1 * 0.5 - lineX(S, y - on)) < 13 && on > 0 && on < 34 && !(S.down > 0); spring(w, t, T1, (4 + 1.6 * q.r) * (by ? 0.62 : 1), q.r > 3.3 ? 'rock' : 'low'); } } else if (tt < 0.55) { const n = tt * fq, ph = mod(B.ph), m = Math.round(n + ph - OFF), h = (m + OFF - ph) / max(n, 0.05); if (n > 0.12) w.hurry = clamp(h, 0.8, 1.25); } }
    else if (hopped) spring(w, t, 0.62, 7);
    else if (t - (w.joy || 0) > (inSnow(w.x, w.y) ? 0.75 : 1.6) && !rise && !ice && w.v > 46 && abs(w.turn) < 0.8 && mod(B.ph - OFF) < 0.1 && hash(t * 31 + i) < (inSnow(w.x, w.y) ? 1.1 + who.leap : who.leap * (0.4 + 1.2 * S.world.flame)) * RUNS_AS.play * dt * 14) { const T = 0.4 + 0.16 * hash(t * 9 + i); if (clearAt(w, w.v * T)) spring(w, t, T, 2.6 + 9 * T * hash(t * 5 + i)); }
  }
  const J = w.leap; w.air = null; w.z = 0; w.pitch = w.yaw = 0;
  if (J) {
    const p = (t - J.t) / J.long, left = J.long - (t - J.t);
    if (p >= 1) { w.leap = null; w.landed = t; c.on.land(w, !!J.run); }
    else {
      w.z = J.high * 4 * p * (1 - p); const e = t - J.t;
      if (!J.run && left < 0.4) { const way = {}, n = inAt(w, w.x + sin(w.a) * w.v * left, w.y + cos(w.a) * w.v * left, way); if (n > -0.4) w.x += way.x * min((n + 0.4) / max(left, 0.05) * 1.4, 55) * dt; }
      if (!J.run) w.air = p; else if (e < 0.34) w.air = 0.5 * ss(e / 0.34) ; else if (left < 0.4) w.air = 1 - 0.45 * left / 0.4; else { w.air = null; w.hurry = 0.62; }
      w.pitch = (J.run ? 0.2 : 0.3) * cos(PI * p); w.turn *= 1 - min(1, dt * (J.run ? 1 : 5)); w.a = clamp(w.a + w.turn * dt + (J.run ? 0.35 * sin(t * 1.7 + i * 2) * dt - w.a * 0.6 * dt : 0), -1.3, 1.3); w.v += clamp((J.run ? vw : w.v) - w.v, -40 * dt, 40 * dt);
      if (J.run) {
        let off = 0; for (const q of pack) if (q !== w && q.here) { const dx = w.x - q.x, dy = w.y - w.z - q.y + q.z, by = 1 - abs(dx) / 11, up = 1 - abs(dy) / 22; if (by > 0 && up > 0) { off += (dx || q.id - i) < 0 ? -by : by; w.y += (dy < 0 ? -1 : 1) * by * up * 16 * dt; } }
        w.x += clamp(off * 60, -34, 34) * dt;
        const m = w.x - S.x; w.x += (clamp((to - w.x) * 1.6, -20, 20) + (abs(m) < 17 ? (m < 0 ? -1 : 1) * (17 - abs(m)) * 4 : 0)) * dt; w.a *= 1 - min(1, dt * 2.5); w.yaw = (m < 0 ? 1 : -1) * (0.38 + 0.3 * sin(i * 2.3 + t * 1.3)) * ss(p / 0.25) * ss((1 - p) / 0.22); }
    }
  }
}
function stop(w, pack, S, c) {
  const { t, dt, end } = c, i = w.id, [sx, sy, does] = w.seat || (w.seat = SEATS.find(s => !pack.some(q => q.seat === s))), x1 = clamp(c.x + sx, 5, 93), y1 = c.y + sy, dx = x1 - w.x, dy = y1 - w.y, d = hypot(dx, dy), late = end > 3.2; w.air = null; w.z = max(0, w.z - 30 * dt); w.leap = null; w.pitch = 0; w.hurry = 1;
  if (!w.set && (d < 2.2 || (w.v < 5 && end > 1.7) || end > 2.3 + 0.1 * i)) w.set = t;
  if (!w.set) {
    let aim = atan2(dx, dy); const hx = c.x - w.x, hy = c.y - w.y, hd = hypot(hx, hy), off = spin(atan2(hx, hy) - aim); if (hd < d && hd < 34 && abs(off) < 0.6) aim -= (sign(off) || 1) * (0.6 - abs(off)) * 1.6;
    for (const q of pack) if (q !== w && q.here) { const qx = q.x - w.x, qy = q.y - w.y, qd = hypot(qx, qy), o = spin(atan2(qx, qy) - aim); if (qd < 17 && abs(o) < 0.8) aim -= (sign(o) || 1) * (0.8 - abs(o)) * 0.9; }
    const most = min(4.2, 170 / max(w.v, 20)), turn = clamp(spin(aim - w.a) * 4.5, -most, most); w.turn += (turn - w.turn) * min(1, dt * 10); w.a = spin(w.a + w.turn * dt);
    const vw = min(95, Math.sqrt(2 * 80 * d)) * (abs(spin(aim - w.a)) > 1.1 ? 0.45 : 1); w.v += clamp(vw - w.v, -150 * dt, 70 * dt);
  } else {
    w.v = max(0, w.v - 120 * dt); const f = spin(facing(w, c) - w.a); w.turn += (clamp(f * 4, -3.4, 3.4) * (abs(f) > 0.16 ? 1 : 0) - w.turn) * min(1, dt * 10); w.a = spin(w.a + w.turn * dt);
    const e = t - w.set; w.sit = does === 'sit' ? (e > 0.12 ? 1 : 0) : does === 'shake' ? (e > 1 ? 1 : 0) : does === 'bow' ? (e > 0.75 ? 1 : 0) : does === 'lie' ? (end > HOWL(i) - 0.35 ? 1 : 0) : 0; w.lie = does === 'lie' && end < HOWL(i) - 0.35 ? 1 : 0; w.bow = does === 'bow' && e < 0.7 ? 1 : 0; if (does === 'shake' && !w.shook && e > 0.1) { w.shook = 1; w.body.shake(); }
  }
  w.x += sin(w.a) * w.v * dt; w.y += cos(w.a) * w.v * dt;
  if (end > HOWL(i) && !w.sang) { w.sang = 1; c.on.howl(w); } if (end > GO(i) && !w.gone) { w.gone = t; c.on.go(w); }
  w.howl = end > HOWL(i) && end < HOWL(i) + 1.4 ? 1 : 0;
}

function body(w, S, c, dt, t) {
  if (!w.here && !(w.form > 0)) return; const B = w.body, k = w.k, i = w.id, first = B.new;
  if (!(t < w.glance)) { const far = hypot(S.x - w.x, S.y - w.y), on = !w.looks; w.looks = on; w.glance = t + (on ? 0.5 + 0.8 * hash(t * 3 + i) : 0.9 + 3 * hash(t * 5 + i) + (far > 60 ? 1 : 0)); }
  let look = null; if ((w.looks || c.end != null || S.down > 0) && !w.howl) { const a = spin(atan2(c.x - w.x, c.y - w.y) - w.a); if (abs(a) < 2.4) look = [clamp(-a, -1.15, 1.15), 0.04]; }
  const J = w.leap; if (w.air != null) B.leap(w.air);
  const n = dt > 1 / 45 ? 2 : 1, to = { z: 0, a: own(w.a) + (w.yaw || 0), v: w.v * swift(w.a) / k, sit: w.sit, lie: w.lie, bow: w.bow, howl: w.howl, look, ears: w.v > 60 ? 0.35 : 0, jaw: w.howl ? 0.55 : w.v > 40 ? 0.25 : 0.05, pitch: w.pitch || 0, hurry: w.hurry, wag: w.set && !w.howl ? 0.5 : w.id === 3 ? 0.3 : 0, low: w.landed ? 0.8 * max(0, 1 - (t - w.landed) / 0.18) : 0 };
  const px = w.px ?? w.x - sin(w.a) * w.v * dt, py = w.py ?? w.y - cos(w.a) * w.v * dt; for (let j = 1; j <= n; j++) { if (w.air != null) B.leap(w.air); B.step(dt / n, { ...to, x: lerp(px, w.x, j / n) / k, y: lerp(py, w.y, j / n) / (k * FLAT) }); } w.px = w.x; w.py = w.y;
  if (!first && !(w.z > 0.6)) for (const [p, x, y] of B.steps) c.on.step(w, x * k, y * k * FLAT, p > 1); else if (J && J.run) for (const [, x, y] of B.steps) c.on.step(w, x * k, y * k * FLAT - w.z, false, true); B.steps.length = 0;
}
