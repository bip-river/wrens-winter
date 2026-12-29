import { keep } from './slalompalette.js';
import { snowGlints } from './slalomglints.js';
import { WAXWINGS, play, want } from '../core/sfx.js';
import { turn } from '../core/turn.js';
import { hidesHer, opening, seated, seenAt, standUp, through } from './slalomrise.js';
import { poleTilt } from './slalompaper.js';
import { openPictures } from './slalompictures.js';
import { bell } from './slalomsong.js';
import { trickPose } from './slalomtricks.js';
import { PICS, LAY as G } from './slalomorchardlay.js';
import { ALL, APPLES, DOOR, groundAt, over, over_ } from './slalomorchard.js';
import { draws } from './slalomluck.js';
import { pipeFloor, pipeHalf, pipeMid } from './slalompipe.js';
import { pipeShade } from './slalompipeart.js';
import { against, headOf, offEachOther, offHer, offStanding, shapeOfHer, UP } from './slalomloose.js';
import { APPLE } from './slalomwaxwinglay.js';
import { BIRD, bird, drawBird, feeding, flying, goUp, hash, places, seat, sitting, takes } from './slalomwaxwing.js';
import { resting, restPics } from './slalomrest.js';
import { mooseGround, mooseSee, mooseThings } from './slalommooseart.js';
import { barrelGround, barrelHappens, barrelNow, barrelSeen, drawBarrel, offBarrel, roundBarrel } from './slalombarrelart.js';
import { TOSS, appleThrown, appleUnder, drawGran, granSees, isGran, reaches } from './slalomgran.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const snd = f => { try { f(); } catch {  } };
const P = G.pipe, SUN = G.sun || [1.3, 0.52], SHADE = '118,138,210', TREES = G.trees || [], pan = x => clamp((x - 50) / 60, -0.7, 0.7);
const inPipe = y => y > P.y0 && y < P.y1, GRAV = 52;

export const RISE = { cols: 4, lo: -18, hi: 22, eye: 200, down: 70 };
export const seats = seated(groundAt, over_);
export const lookUp = S => { const z = 0.7 * (S.world.eye || 0); return (RISE.down + z) / (1 - z / RISE.eye) - RISE.down; };
const TALL = v => Math.max(0, -0.8 * v), treeAt = new Map(TREES.map(t => [Math.round(t[1] * 10), t]));
const among = (x, y, z, front) => { const t = treeAt.get(Math.round(front * 10)); if (!t) return seenAt(x, y, z); const h = t[2] + TALL(y - z - t[1] + t[2]); return seenAt(x, y - z + h, h); };

const MADE = new Map(), once = (key, f) => { let v = MADE.get(key); if (!v) MADE.set(key, v = f()); return v; };
resting(() => restPics(MADE));
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const soft = (r, g, b) => (typeof document === 'undefined' ? null : once('soft' + r, () => keep(() => {
  const c = canvas(64, 64), q = c.getContext('2d'), f = q.createRadialGradient(32, 32, 0, 32, 32, 32);
  f.addColorStop(0, `rgba(${r},${g},${b},.95)`); f.addColorStop(0.5, `rgba(${r},${g},${b},.5)`); f.addColorStop(1, `rgba(${r},${g},${b},0)`); q.fillStyle = f; q.fillRect(0, 0, 64, 64); return c;
}, null, [])));
const OFTEN = [0, 1, 2, 3, 4, 4], ROLLS = APPLE.rows.length - 1, HANGS = APPLE.rows[ROLLS], AT = 0.84;
const cellOf = a => APPLE.rows[a.roll][((Math.floor(a.turn / 6.2832 * APPLE.turn) % APPLE.turn) + APPLE.turn) % APPLE.turn];
const spin = (a, d, dt) => { a.turn += d / a.r * lerp(1, 0.42, ss((d / Math.max(dt, 1e-3) - 14) / 40)); };
const cut = (g, im, c, k, x = c[0], y = c[1]) => g.drawImage(im, x, y, c[2], c[3], c[4] * k, c[5] * k, c[2] * k / APPLE.dots, c[3] * k / APPLE.dots);
function apple(g, s, X, Y, u, a, hangs) {
  const im = s && s.apples && s.apples.im; if (!im) return;
  const r = a.r * u, c = hangs ? HANGS[a.hang] : cellOf(a);
  g.save(); g.translate(X, Y); if (!hangs) g.rotate(-clamp(a.way || 0, -0.5, 0.5));
  if (a.bites && a.bites.length) cut(g, bitten(im, c, a), c, r, 0, 0); else cut(g, im, c, r);
  g.restore();
}
const RAG = Array.from({ length: 12 }, (_, i) => 0.8 + 0.34 * hash(i * 4.3 + 9));
function bitten(im, c, a) {
  const key = c[0] + ',' + c[1] + a.bites.map(b => '/' + b.n).join(''), d = APPLE.dots; if (a.eaten && a.eaten.key === key) return a.eaten.c;
  const e = a.eaten = { key, c: a.eaten ? a.eaten.c : canvas(8, 8) }; e.c.width = c[2]; e.c.height = c[3];
  const g = e.c.getContext('2d'); g.drawImage(im, c[0], c[1], c[2], c[3], 0, 0, c[2], c[3]); g.translate(-c[4] * d, -c[5] * d); g.scale(d, d);
  for (const b of a.bites) {
    const m = Math.min(0.62, 0.2 + 0.075 * b.n), flat = b.y < 0 ? 0.7 : 0.95, blob = (f, k) => { g.beginPath(); for (let i = 0; i < 12; i++) { const t = i / 12 * 6.283, q = m * k * RAG[(i + b.k) % 12]; g.lineTo(b.x * f + Math.cos(t) * q, b.y * f * 0.92 + Math.sin(t) * q * flat); } g.closePath(); };
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; blob(1.2, 0.72); g.fill();
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#8c3a1c'; blob(0.86, 1.1); g.fill(); g.fillStyle = '#e2bd74'; blob(0.86, 1); g.fill();
    const f = g.createLinearGradient(b.x * 0.86 - m, b.y * 0.8 - m, b.x * 0.86 + m, b.y * 0.8 + m); f.addColorStop(0, '#e6cd8c'); f.addColorStop(0.45, '#fbeec0'); f.addColorStop(1, '#fffae6'); g.fillStyle = f; blob(0.87, 0.86); g.fill();
    if (b.n > 3) { g.fillStyle = 'rgba(120,70,30,.8)'; g.beginPath(); g.ellipse(b.x * 0.74, b.y * 0.7, 0.035, 0.07, b.k, 0, 7); g.fill(); }
  }
  return e.c;
}
const shadeOf = () => (typeof document === 'undefined' ? null : once('appleshade', () => keep(() => {
  const c = canvas(96, 56), q = c.getContext('2d'), f = q.createRadialGradient(0, 0, 0, 0, 0, 1); for (const [t, v] of [[0, 1], [0.62, 0.96], [0.82, 0.6], [1, 0]]) f.addColorStop(t, `rgba(${SHADE},${v})`);
  q.translate(48, 28); q.scale(47, 27); q.fillStyle = f; q.fillRect(-1, -1, 2, 2); return c;
}, null, [])));
const LONG = Math.atan2(SUN[1], SUN[0]);
function appleShade(g, X, Y, r, h) { const im = shadeOf(), k = 1 + 0.12 * Math.min(4, h); g.save(); g.translate(X, Y); g.rotate(LONG); g.drawImage(im, -1.62 * r * k, -0.98 * r * k, 3.24 * r * k, 1.96 * r * k); g.restore(); }

const rim = (side, y) => pipeMid(P, y) + side * pipeHalf(P, y);
export const HANG = APPLES.map((a, i) => { const [x, front, z] = (G.hang || [])[i] || [rim(a.side, a.y) + 7 * a.side, a.y, a.z]; return { x, front: front + 0.3, y: a.y, z, r: 1.25 + 0.19 * hash(i * 3.3), roll: OFTEN[Math.floor(hash(i * 9.7) * OFTEN.length)], hang: Math.floor(hash(i * 5.3 + 4) * HANGS.length), h: hash(i * 1.9), h2: hash(i * 4.7 + 2), h3: hash(i * 6.1 + 7) }; });
const FL = G.flags.map(([s, y]) => [y + 12, s]), WAYS = [...G.out, ...G.home].map(([x, , y]) => [y, x]);
const along = (L, y) => { if (y <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (y < L[i][0]) { const t = (y - L[i - 1][0]) / (L[i][0] - L[i - 1][0]); return lerp(L[i - 1][1], L[i][1], 0.5 - 0.5 * Math.cos(Math.PI * t)); } return L[L.length - 1][1]; };
function wayOf(y, amp, off) {
  const swing = pipeMid(P, y) + pipeHalf(P, y) * amp * along(FL, y) * ss((P.y1 - y) / 60), on = along([[P.y1 - 20, 50], ...WAYS, [G.fin + 20, 50]], y) + off;
  return clamp(lerp(swing, on, ss((y - P.y1 + 50) / 60)), 15, 85);
}
const PLACE = HANG.map((h, i) => ({ off: h.h < 0.74 ? -9 - 48 * h.h2 ** 0.9 : 9 + 26 * h.h2, amp: 0.34 + 0.5 * h.h3, side: (h.h3 - 0.5) * 26 }));
const [RX, RY] = G.rest || [50, G.fin + 60];
const SMALL = 0.58, REST = (() => {
  const L = HANG.map((h, i) => { const r = 1.72 * Math.sqrt(i + 0.35) * (0.8 + 0.42 * h.h), a = i * 2.39996 + 1.5 * h.h2; return { x: RX + 1.22 * r * Math.cos(a), y: RY + r * Math.sin(a), r: h.r * SMALL }; });
  for (let n = 0; n < 60; n++) for (const a of L) for (const b of L) if (a !== b) { const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, w = (a.r + b.r) * 1.03; if (d < w) { const q = (w - d) / d / 2; a.x -= dx * q; a.y -= dy * q; b.x += dx * q; b.y += dy * q; } }
  return L;
})();

const GREAT = TREES.find(t => t[3] === 'z') || [5, G.flags[8][1] + 39, 0, 'z', 8, 1], FLOCK = 54;
const BOUGH = (t, i, n) => { const big = t[3] === 'z', a = 6.283 * hash(i * 3.1 + 0.3), r = Math.sqrt(hash(i * 5.7 + 1)) * (big ? 19 : 9), q = hash(i * 7.9 + 2); return [t[0] + r * Math.cos(a) * t[5], t[1] + 0.35 * r * Math.sin(a), t[2] + (big ? 13 + 27 * q * (1 - 0.35 * (r / 19) ** 2) : 10 + 13 * q) * t[5]]; };
const atApple = (b, i, side) => { const h = HANG[i], r = h.r; return Object.assign(b, { x: h.x - side * (BIRD.bill + r * 0.75), y: h.y, z: h.z - 0.5, front: h.front + 0.02, at: i, a: side * Math.PI / 2 }); };
const some = (r, n) => { const L = [], many = r.odds([[1, 0], [3, 1], [4, 2], [2, 3]]); for (const j of r.mix([...Array(n).keys()])) if (L.length < many && L.every(q => Math.abs(q - j) > 1)) L.push(j); return L.sort((a, b) => a - b); };
const HUNGRY = [[2, [0, 3]], [3, [1, 3]], [4, [0, 2, 5]], [5, [1, 4]], [6, [2, 5]], [7, [0, 3, 6]]];
function birdsOf(r) {
  const luck = r ? 1 + Math.floor(9e4 * r()) : 0, off = r ? 60 * Math.floor(40 * r()) : 0, B = [], row = k => APPLES.flatMap((a, i) => (a.k === k ? [i] : [])), great = row(8);
  for (let i = 0; i < FLOCK; i++) { const b = Object.assign(bird(i, BOUGH(GREAT, i + off, FLOCK), true, luck), { great: true, y0: GREAT[1], front: GREAT[1] + 0.02 }); B.push(great[i] != null && i % 4 < 3 ? atApple(b, great[i], (i + off / 60) % 2 ? 1 : -1) : b); }
  for (const [k, L] of r ? HUNGRY.map(([k]) => [k, some(r, row(k).length)]) : HUNGRY) { const at = row(k), s = r && r() < 0.5 ? 1 : 0; L.forEach((j, n) => { if (at[j] != null) B.push(Object.assign(atApple(bird(100 + k * 9 + n, [0, 0, 0], true, luck), at[j], (n + s) % 2 ? -1 : 1), { y0: HANG[at[j]].y - HANG[at[j]].z })); }); }
  return B;
}

const RUNS = new WeakMap();
export const runOf = S => RUNS.get(S);
function now(S, o) {
  const t = (S.time || 0) + (o.stop ? o.stop.t : 0); let R = RUNS.get(S);
  if (!R || t < R.t - 0.05 || t > R.t + 1) { RUNS.set(S, R = { t, d: t, dt: 0, n: 0, shown: -1, seen: S.world.ev.length, bits: [], specks: [], rolls: [], left: [], swing: new Map(), posts: new Map(), shook: new Map(), birds: birdsOf(draws(S, 'waxwings')), note: 0, home: null }); fresh(S, R); }
  if (t !== R.t) { R.dt = Math.min(0.05, Math.max(0, t - R.t)); R.t = t; R.n++; }
  R.d = t - (o.back || 0); R.back = S.ended ? 0 : o.back || 0; R.now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0;
  if (S.started && !R.asked) { R.asked = 1; snd(() => turn(2).then(() => want(WAXWINGS))); }
  R.x = o.x + (o.stop ? o.stop.dx : 0); R.y = o.y + (o.stop ? o.stop.dy : 0); R.live = !!o.live; R.across = o.stop && !o.stop.stand ? 1.571 * ss(o.stop.t / 0.2) : 0;
  return see(S, R, o);
}
function fresh(S, R) {
  const W = S.world, have = HANG.map((_, i) => i).filter(i => W.A[i] || APPLES[i].y < S.y).slice(-W.with || ALL);
  if (W.with) for (const i of have.slice(0, W.with)) R.rolls.push(roller(i, S, true, R));
  for (const t of TREES) if (t[4] >= 0 && t[1] < S.y - 6) R.shook.set(t, -9);
  for (const b of R.birds) if (b.y0 < S.y + 10) {
    if (!b.great) { b.gone = true; continue; }
    R.burst = R.t - 4; Object.assign(b, { x: 50 + (b.h2 < 0.5 ? -1 : 1) * (29 + 13 * b.h), y: S.y + 24 + 66 * b.h2, z: 20 + 12 * b.h }); goUp(b, 0, S.speed || 40, 0); b.up = 2;
  }
}
function roller(i, S, there, R) {
  const swung = R.swing.get(i), h = swung ? { ...HANG[i], x: swung.x, y: swung.y } : HANG[i], p = PLACE[i]; if (there) { const y = S.y + p.off, x = wayOf(y, p.amp, p.side); return { i, ...h, x, y, z: groundAt(x, y), vx: 0, vy: S.speed || 0, vz: 0, air: false, turn: 6 * h.h2, at: -9, way: 0 }; }
  const d = h.x - S.x, to = Math.abs(d) > 2.4 ? Math.sign(d) : -APPLES[i].side; return { i, ...h, vx: 0.4 * (S.vx || 0) + to * (22 + 13 * h.h2), vy: S.speed * (0.42 + 0.3 * h.h3), vz: 4 + 7 * h.h, air: true, turn: 6 * h.h2, at: S.time, way: 0 };
}
const bit = (R, b, t) => R.bits.push({ ...b, at: t });
const puffs = (R, t, n, f, over = 0.05) => { for (let j = 0; j < n; j++) bit(R, f(Math.random(), Math.random(), j), t + over * Math.random()); };
function bitAt(b, t) { const e = t - b.at, dr = b.drag ?? 1.6, q = (1 - Math.exp(-dr * e)) / dr, gr = b.g ?? 16; return [b.x + b.vx * q, b.y + b.vy * q, Math.max(b.low0 ?? -99, b.z + b.vz * e - 0.5 * gr * e * e), e / b.life]; }

function see(S, R, o) {
  if (R.shown === R.n) return R; R.shown = R.n;
  const W = S.world, E = W.ev, t = R.t, dt = R.dt;
  if (R.seen > E.length) R.seen = 0;
  for (; R.seen < E.length; R.seen++) {
    const [at, k, a, b, c, d] = E[R.seen]; if (at > t + 0.02) break;
    if (k === 'apple') {
      R.rolls.push(roller(a, S, t - at > 1.5, R)); if (t - at > 1.5) continue;
      const h = HANG[a]; R.note++;
      puffs(R, t, 7, (q, q2) => ({ x: h.x + 2 * (q - 0.5), y: h.y, z: h.z + 1, vx: 10 * (q2 - 0.5), vy: 14 * q, vz: 3 - 6 * q2, r: 0.4 + 0.7 * q, life: 0.4 + 0.3 * q2, g: 26 }));
      if (o.live) snd(() => { bell(1 + (R.first || 0) + R.note, { vel: 0.7, pan: pan(h.x) }); play('twigs', { gain: 0.45, rate: 1.25 + 0.4 * h.h, pan: pan(h.x) }); });
    } else if (t - at > 1.5) continue;
    else if (k === 'up') { R.note = 0; R.first = Math.min(4, Math.floor(W.with / 9)); if (o.live) snd(() => play('silk', { gain: 0.22 + 0.2 * W.e, rate: 0.9 + 0.2 * W.e, lp: 2600, pan: a * 0.4 })); }
    else if (k === 'down' && b > 0) { if (o.live) snd(() => play('snowfall', { gain: 0.5, rate: 1.1, delay: 0.05, pan: a * -0.4 })); }
    else if (k === 'row') { const q = TREES.filter(v => v[4] === a); for (const v of q) shake(R, S, v, o, 0.6); if (o.live) snd(() => { for (let j = 0; j < 4; j++) bell(3 + (R.first || 0) + 2 * j, { vel: 0.5 + 0.1 * j, pan: 0.5 * (j / 3 - 0.5), after: 0.07 * j }); }); }
    else if (S.world.barrel && t - at < 0.5) barrelHappens(k, a, b, c, d, S, R, puffs);
    if (k === 'lost') { for (let j = 0; j < a; j++) leave(R, S); if (o.live) snd(() => play('plop2', { gain: 0.4, rate: 0.8, lp: 1800 })); }
  }
  const F = S.air > 0 && S.flight && S.flight.pipe ? S.flight.pipe : null;
  if (F && S.world.far > 0.35) for (const q of TREES) if (q[4] >= 0 && !R.shook.has(q) && q[1] - 7 * q[5] < S.y && q[1] > S.y - 16 && (q[0] - 50) * F.side > 0) shake(R, S, q, o);
  granSees(S, R); barrelSeen(S, R, puffs);
  if (dt > 0) { roll(S, R, dt); fly(S, R, dt, o); }
  R.bits = R.bits.filter(b => t - b.at < b.life);
  if (R.bits.length > 520) R.bits.splice(0, R.bits.length - 520);
  return R;
}
function shake(R, S, q, o, k = 1) {
  const [x, y, z, name, , s] = q, big = (name === 'z' ? 1.8 : 1) * k, t = R.t; R.shook.set(q, t); const w = 9.5 * s * big;
  puffs(R, t, Math.round(70 * big), (h, h2) => { const a = 6.283 * h, r = w * Math.sqrt(h2), up = z + (8 + 15 * Math.random()) * s * big; return { x: x + Math.cos(a) * r, y: y + 0.3 * Math.sin(a) * r, z: up, vx: 5 * (Math.random() - 0.5), vy: 8 + 10 * Math.random(), vz: -1 - 3 * h, r: 0.35 + 0.75 * h2, life: 0.55 + 0.6 * h, g: 34, dot: h < 0.5, low0: z }; }, 0.32);
  puffs(R, t, Math.round(12 * big), (h, h2) => ({ x: x + w * 1.4 * (h - 0.5), y: y - 1, z: z + (7 + 11 * h2) * s * big, vx: 8 * (h2 - 0.5), vy: 9, vz: -3, r: 1.8 + 2.4 * h2, life: 0.8 + 0.5 * h, g: 12, pale: 1 }), 0.25);
  if (o.live) snd(() => { play('shake', { gain: 0.55 * Math.min(1.3, big), rate: big > 1 ? 0.75 : 0.95 + 0.2 * hash(x), pan: pan(x) }); play('snowfall', { gain: 0.45 * big, rate: 1.05, delay: 0.12, pan: pan(x) }); });
}
function leave(R, S) {
  let a = null; for (const q of R.rolls) if (!a || q.y < a.y) a = q; if (!a) return; R.rolls.splice(R.rolls.indexOf(a), 1); R.left.push(Object.assign(a, { vy: 0.6 * a.vy }));
}

const PAST = { room: 7.6, far: 13 };
const standing = (S, R) => R.stand || (R.stand = [...S.gates.flatMap(q => posts(q).map(([x, y]) => [x, y, 0.35])), ...TREES.map(t => [t[0], t[1], 1.2 * t[5]])].sort((a, b) => a[1] - b[1]));
function roll(S, R, time) {
  const n = Math.ceil(time / 0.018), dt = time / n, all = [...R.rolls, ...R.left], up = S.air > 0 ? S.world.up || 0 : 0;
  const x1 = S.ended ? R.x : S.x, y1 = S.ended ? R.y : S.y, was = R.her || { x: x1, y: y1 }, vx = clamp((x1 - was.x) / time, -90, 90), vy = clamp((y1 - was.y) / time, 0, 120); R.her = { x: x1, y: y1 };
  R.lean = (R.lean || 0) + (clamp(((S.vx || 0) - (R.vx ?? (S.vx || 0))) / time / 60, -1, 1) * (S.ended ? 0 : 1.8) - (R.lean || 0)) * Math.min(1, time * 9); R.vx = S.vx || 0;
  const shape = shapeOfHer(R.across || headOf(S), S.down > 0, R.lean), lo = Math.min(...all.map(a => a.y)) - 9, hi = Math.max(...all.map(a => a.y)) + 9, solid = all.length ? standing(S, R).filter(q => q[1] > lo && q[1] < hi) : [];
  const from = all.map(a => [a.x, a.y]);
  for (let k = 1; k <= n; k++) {
    const x = x1 - vx * dt * (n - k), y = y1 - vy * dt * (n - k), z = S.air > 0 ? up : groundAt(x, y), her = { x, y, z, vx, vy, shape, flying: S.air > 0 };
    R.rolls.forEach((a, j) => go(S, R, a, REST[j], her, dt));
    for (const a of R.left) { a.vy *= Math.exp(-1.6 * dt); a.y += a.vy * dt; const c = inPipe(a.y) ? pipeMid(P, a.y) + (a.h3 - 0.5) * 1.5 * pipeFloor(P, a.y) : a.x; a.vx += (3 * (c - a.x) - 2.6 * a.vx) * dt * 1.5; a.x += a.vx * dt; }
    for (const a of all) drop(a, dt, R);
    hanging(S, R, her, dt); if (!S.ended) pushes(S, R, her);
    offEachOther(all, (a, hard) => tick(R, a, hard)); offBarrel(S.world.barrel, all, (a, hard) => tick(R, a, hard)); offStanding(all, solid, (a, hard) => tick(R, a, hard)); offHer(all, her, dt, (a, hard) => { tick(R, a, hard, true); if (!S.ended && hard > 3) knocked(S, a, her); });
    if (!S.ended) for (const a of R.rolls) { a.by = against(a, her, STAY.gap) ? (a.by || 0) + dt : 0; if (a.by > STAY.most) { knocked(S, a, her); a.by = 0; } }
  }
  all.forEach((a, i) => { const dx = a.x - from[i][0], dy = a.y - from[i][1], d = Math.hypot(dx, dy); spin(a, d, time); if (d > 0.02) a.way = Math.atan2(dx, dy); if (!a.air) a.z = groundAt(a.x, a.y); });
  R.left = R.left.filter(a => a.y > S.y - 120);
}
const STAY = { gap: 0.9, most: 0.12 };
const KNOCK = { along: 0.85, out: 26, slow: 0.55, up: 5 };
function knocked(S, a, her) {
  const s = a.x < her.x ? -1 : 1; a.at = S.time; a.vx = her.vx * KNOCK.along + s * Math.max(KNOCK.out + 12 * a.h2, s * (a.vx - her.vx * KNOCK.along)); a.vy = Math.min(a.vy, her.vy * (KNOCK.slow + 0.2 * a.h3)); if (!her.flying) { a.air = true; a.vz = Math.max(a.vz, KNOCK.up + 4 * a.h); }
}
const SWING = { pull: 90, slow: 4.5, near: 16 };
function hanging(S, R, her, dt) {
  HANG.forEach((h, i) => {
    let a = R.swing.get(i); if (S.world.A[i]) { if (a) R.swing.delete(i); return; }
    if (!a) { if (!her.flying || Math.abs(h.x - her.x) > SWING.near || Math.abs(h.y - h.z - her.y + her.z) > SWING.near) return; a = { x: h.x, y: h.y, z: h.z, r: h.r, vx: 0, vy: 0, vz: 0 }; R.swing.set(i, a); }
    a.vx += ((h.x - a.x) * SWING.pull - a.vx * SWING.slow) * dt; a.vy += ((h.y - a.y) * SWING.pull - a.vy * SWING.slow) * dt; a.x += a.vx * dt; a.y += a.vy * dt; if (her.flying) offHer([a], her, dt); a.air = false;
    if (!her.flying && Math.hypot(a.x - h.x, a.y - h.y, a.vx * 0.1, a.vy * 0.1) < 0.03) R.swing.delete(i);
  });
}
const POST = { tall: 9.6, wide: 0.3 };
function pushes(S, R, her) {
  for (const q of S.gates) if (q.pipe && Math.abs(q.y - her.y) < 26) posts(q).forEach(([x, y], i) => {
    const key = q.n * 2 + i, was = R.posts.get(key), z = groundAt(x, y); if ((was && R.t - was.at < 0.7) || her.z - z > POST.tall) return;
    for (let h = 0; h <= POST.tall; h += 1.2) for (const [a, d, r] of her.shape) if (Math.hypot(x - her.x - a, y - z - h - her.y + her.z - d) < r * 0.8 + POST.wide) {
      const v = Math.hypot(her.vx, her.vy) || 1; R.posts.set(key, { at: R.t, ux: her.vx / v, uy: her.vy / v, a: 0.75 }); if (R.live) snd(() => play('twigs', { gain: 0.3, rate: 0.72, pan: pan(x) })); return;
    }
  });
}
export const bends = (S, q, i) => { const R = RUNS.get(S), hit = R && R.posts.get(q.n * 2 + i); return hit ? poleTilt(hit, R.d) : null; };
function go(S, R, a, q, her, dt) {
  const p = PLACE[a.i];
  if (a.home || a.y > G.fin + 6) {
    if (!a.home) { a.home = R.t; a.vy = Math.max(20, a.vy); }
    const kx = 2.0, w = 2.1; a.vx += (kx * kx * (q.x - a.x) - 2 * kx * a.vx) * dt; a.vy += (w * w * (q.y - a.y) - 1.9 * w * a.vy) * dt; a.r += (q.r - a.r) * Math.min(1, dt * 1.3);
    if (a.y < her.y && her.y - a.y < 11 && Math.abs(a.x - her.x) < 8) a.vx += (a.x < her.x ? -1 : 1) * 70 * dt;
    a.still = Math.hypot(a.vx, a.vy) < 1.2 && (Math.hypot(a.x - q.x, a.y - q.y) < 0.5 || R.t - a.home > 5);
  } else if (S.ended || S.y > G.fin - 4) a.vy = Math.max(24, a.vy * (1 - 0.35 * dt));
  else { const v = S.speed, k = 1.7 * ss((S.time - a.at) / 1.1); let on = a.vy - v; const loose = 0.42 * v * (1 - ss((S.time - a.at - 0.35) / 0.9)); on += ((p.off - a.y + S.y) * k * 1.5 - on * k - (on + loose) * 1.1) * dt * 1.6; a.vy = Math.max(6, v + on); }
  if (!a.home) {
    let to = wayOf(a.y, p.amp, p.side); const dy = a.y - a.z - her.y + her.z, dx = a.x - her.x; if (Math.abs(dy) < PAST.far) { const room = PAST.room * Math.sqrt(1 - (dy / PAST.far) ** 2), s = dx < 0 ? -1 : 1; if ((to - her.x) * s < room) to = her.x + s * room; }
    to = roundBarrel(S.world.barrel, a, to);
    const w = a.air ? 2.2 : 5; a.vx += (w * w * (to - a.x) - 2 * w * a.vx) * dt;
  }
  a.x += a.vx * dt; a.y += a.vy * dt;
}
function tick(R, a, hard, her) { if (R.live && hard > (her ? 9 : 16) && R.t - (R.thud || -9) > 0.07) { R.thud = R.t; snd(() => play('plop1', { gain: Math.min(0.34, 0.1 + hard / 160), rate: 1.05 + 0.3 * a.h2, lp: 2600, pan: pan(a.x) })); } }
function drop(a, dt, R) {
  const z = groundAt(a.x, a.y), was = a.g ?? z; a.g = z;
  if (!a.air && was - z > 0.12 && G.rolls.some(q => a.y > q && a.y < q + 14)) { a.air = true; a.z = was; a.vz = 5 + 7 * a.h2; }
  if (!a.air && was - z > 45 * dt) { a.air = true; a.z = was; a.vz = 0; }
  if (!a.air) { a.z = z; return; }
  a.vz -= GRAV * dt; a.z += a.vz * dt;
  if (a.z <= z) { a.z = z; const hit = -a.vz; if (hit > 9) { a.vz = hit * 0.3; if (R.live && hit > 16 && R.t - (R.thud || -9) > 0.045) { R.thud = R.t; snd(() => play('plop1', { gain: 0.3 + 0.3 * a.h, rate: 0.62 + 0.3 * a.h2, lp: 2200, pan: pan(a.x) })); } puffs(R, R.t, 3, (h, h2) => ({ x: a.x, y: a.y, z: z + 0.3, vx: 14 * (h - 0.5), vy: a.vy * 0.4, vz: 5 * h2, r: 0.5 + 0.6 * h, life: 0.3 + 0.2 * h2, g: 30 })); } else { a.air = false; a.vz = 0; } }
}

const near = S => S.world.k === 8, CREAM = ['#f7e7b6', '#fff3cf', '#e9cf8e'];
function eaten(R, a, b, what, live) {
  if (what === 'cry') { if (live) snd(() => play('waxwing', { gain: 0.7, rate: 1.04 + 0.1 * b.h, pan: 0.4 * (b.h2 - 0.5) })); return; }
  if (!a) return;
  const x = Math.sin(b.a), y = Math.cos(b.a), r = a.r, k = what === 'hit' ? 1 : 0.5; a.knock = { t: R.t, x: x * k, y: y * k };
  const crumb = (h, h2) => ({ x: a.x - x * r * 0.8, y: a.y - y * r * 0.8, z: a.z + r * (0.6 + 0.5 * h), vx: -x * 5 * h + 9 * (h2 - 0.5), vy: -y * 5 * h + 9 * (h - 0.5), vz: 4 + 7 * h2, r: 0.2 + 0.28 * h2, life: 0.35 + 0.25 * h, g: 46, dot: true, c: CREAM[Math.floor(h * 2.99)], drag: 0.6 });
  if (what === 'hit' && live && hash(R.t * 91 + b.i) < 0.3) snd(() => play('twigs', { gain: 0.05 + 0.05 * b.h, rate: 1.9 + 0.5 * b.h2, pan: 0.5 * (b.h - 0.5) }));
  if (what === 'hit') { if (a.bites && hash(R.t * 37 + b.i) < 0.35) puffs(R, R.t, 1, crumb, 0); return; }
  if (what !== 'tear') return;
  const L = a.bites = a.bites || [], q = L.find(v => Math.hypot(v.x + x, v.y + y) < 0.5); if (q) q.n = Math.min(6, q.n + 1); else L.push({ x: -x, y: -y, n: 1, k: Math.floor(12 * hash(b.i + L.length * 3.1)) });
  puffs(R, R.t, 4, crumb, 0.03);
  if (b.home) for (let j = 0; j < 2; j++) R.specks.push({ x: a.x - x * r * (1.1 + Math.random()) + 1.6 * (Math.random() - 0.5), y: a.y - y * r * (1.1 + Math.random()) + 1.2 * (Math.random() - 0.5), r: 0.07 + 0.1 * Math.random(), c: Math.random() < 0.25 ? '#b8322a' : CREAM[j] });
  if (R.specks.length > 160) R.specks.splice(0, 2);
}
const guests = n => Math.min(22, 3 + Math.round(0.5 * n));
function table(S, R) {
  const L = R.rolls.filter(a => a.home), still = L.filter(a => a.still).length; let T = R.table;
  if (!T || T.n !== L.length || T.still !== still) {
    T = R.table = { ...(T || { birds: R.birds, ground: groundAt, rests: b => [b.h < 0.5 ? 3 + 5 * b.h2 : 92 + 5 * b.h2, RY - 34 + 60 * b.h2, 15 + 7 * b.h], happens: (b, what) => eaten(R, b.seat && b.seat.a.of, b, what, R.live) }), n: L.length, still, apples: L.map(a => ({ of: a, x: a.x, y: a.y, r: a.r, still: a.still })) };
    T.places = places(T);
  }
  return T;
}
function fly(S, R, dt, o) {
  const B = R.birds, W = S.world, t = R.t, y = R.y, her = { x: R.x, y: R.y - (S.air > 0 ? W.up || 0 : 0), room: 9 }, upAt = GREAT[1] - 34;
  if (!R.burst && ((near(S) && y > upAt) || y > GREAT[1] - 6)) { R.burst = t; if (o.live) snd(() => { play('wings', { gain: 1, rate: 1.35, pan: pan(GREAT[0]) }); play('waxwings', { gain: 1, pan: -0.3 }); play('waxwings', { gain: 0.6, rate: 1.06, delay: 0.7 }); }); }
  const done = S.ended && o.stop ? o.stop.t : 0, T = done > 0 ? table(S, R) : null;
  let here = 0; if (T) { for (const b of B) if (b.seat) here++; if (o.live && here > 3 && t > (R.chat || 0)) { R.chat = t + 0.5 + 1.6 * Math.random(); snd(() => play('waxwing', { gain: 0.25 + 0.3 * Math.random(), rate: 0.94 + 0.2 * Math.random(), pan: 0.8 * (Math.random() - 0.5) })); } }
  for (const b of B) {
    if (b.gone) continue;
    if (b.home) { feeding(b, dt, t, T); continue; }
    if (b.sit) {
      if (b.y0 < y - 90) { b.gone = true; continue; }
      if (b.y0 > y + 190) continue;
      const mine = b.at != null && !W.A[b.at]; sitting(b, dt, t, mine, (q, what) => mine && eaten(R, HANG[b.at], q, what, false));
      const startle = b.great ? R.burst && t - R.burst > 0.42 * b.h ** 1.5 : b.y0 < Math.max(y + 24, S.world.barrel ? S.world.barrel.y - 4 : 0) + 16 * b.h;
      if (startle) { const c = Math.sign(50 - b.x) || 1; goUp(b, c * (4 + 22 * b.h2) + (b.great ? (b.x - GREAT[0]) * 0.8 : 0), 6 + 30 * b.h, 14 + 12 * b.h2); if (!b.great && o.live && t - (R.pip || -9) > 0.6) { R.pip = t; snd(() => { play('wing2', { gain: 0.35, rate: 2.2, pan: pan(b.x) }); play('waxwing', { gain: 0.8, rate: 0.96 + 0.1 * b.h, pan: pan(b.x) }); }); } }
      continue;
    }
    if (!b.great) { flying(b, dt, B, [b.x < 50 ? -40 : 140, b.y + 60, 40], { v: 44, along: 20, her }); if (b.x < -14 || b.x > 114) b.gone = true; continue; }
    if (b.seat) { const p = b.seat; if (Math.hypot(b.x - p.x, b.y - p.y) < 17) takes(T, b, p); else flying(b, dt, B, [p.x, p.y, 9], { v: 40, quick: 3.2, her }); continue; }
    if (T && T.places.length && done > 0.5 + 1.8 * (b.luck ? 0.5 - 2.7 * b.eats : b.h) && here < guests(T.n)) { const p = seat(T, b, Math.hypot(b.x - RX, b.y - RY) + 16 * (hash(b.i * 6.7) - 0.5)); if (p) { b.seat = p; here++; continue; } }
    const e = t - (R.burst || t), side = b.h2 < 0.5 ? -1 : 1, wheel = e * 0.9 + b.h * 1.4;
    const base = S.ended ? [RX + 44 * Math.sin(wheel + b.h2 * 5), RY - 14 + 38 * Math.cos(wheel + b.h2 * 5), 24 + 9 * b.h] : [50 + side * (31 + 13 * b.h) + 6 * Math.sin(wheel) + 7 * Math.sin(e * (0.9 + b.h) + 9 * b.h2), y + 18 + 74 * hash(b.i * 4.9) + 12 * Math.cos(wheel * 0.8) + 9 * Math.sin(e * (0.7 + 0.9 * b.h2) + 9 * b.h), 20 + 12 * b.h + 3 * Math.sin(e * 1.3 + 7 * b.h)];
    flying(b, dt, B, base, { v: 52, along: S.ended ? 0 : S.speed, quick: e < 0.8 ? 1.6 : 2.8, her });
  }
}

const moving = R => [...R.rolls, ...R.left].map(a => (R.back ? { ...a, x: a.x - a.vx * R.back, y: a.y - a.vy * R.back, z: a.z - (a.air ? a.vz * R.back : 0) } : a));

export function ground(g, S, o, top, bottom, sx, sy, u) {
  const R = now(S, o), A = openPictures(PICS);
  snowGlints(g, A, R.now, sx, sy, u, top, bottom);
  mooseSee(S, R, o, { puffs, spin, her: { x: R.x, y: R.y, z: over_(S, o), vx: S.vx || 0, vy: S.speed || 0, shape: shapeOfHer(headOf(S), S.down > 0, R.lean || 0), flying: S.air > 0 }, tree: (x, y) => { const q = TREES.find(t => Math.abs(t[0] - x) < 0.1 && Math.abs(t[1] - y) < 0.1); if (q) shake(R, S, q, o); }, post: (n, i, ux, uy) => { const q = S.gates[n]; if (q) R.posts.set(q.n * 2 + i, { at: R.t, ux, uy, a: 0.9 }); } }); mooseGround(g, S, R, A, sx, sy, u, top, bottom, appleShade);
  if (R.barrel) keep(() => barrelGround(g, S, R, sx, sy, u, { SUN, SHADE, shadeAt }), null, []);
  keep(() => {
    g.save(); g.fillStyle = `rgb(${SHADE})`; g.globalCompositeOperation = 'darken';
    if (isGran(S)) { g.globalAlpha = 0.5; appleUnder(R, u, sx, sy, SUN, (X, Y, r, h) => appleShade(g, X, Y, r, h)); }
    for (const a of moving(R)) { const z = groundAt(a.x, a.y), h = a.z - z, y = a.y - z; if (y < top - 4 || y > bottom + 4) continue; const r = a.r, X = a.x + (0.85 * r + h) * SUN[0], Y = y + (0.85 * r + h) * SUN[1]; g.globalAlpha = 0.74 * (1 - 0.75 * shadeAt(X, y)) * (1 - 0.72 * ss(h / 16)); const [Xs, Ys, near] = seenAt(X, Y + z, z); appleShade(g, sx(Xs), sy(Ys), r * u * near, h); }
    g.restore();
    for (const q of R.specks) { g.fillStyle = q.c; g.beginPath(); const [X, Y, near] = seenAt(q.x, q.y, groundAt(q.x, q.y)); g.arc(sx(X), sy(Y), q.r * u * near, 0, 7); g.fill(); }
    for (const b of R.birds) { if (b.gone || (b.sit && (!b.home || b.away))) continue; const h = b.z - groundAt(b.x, b.y), x = b.x + h * SUN[0], y = b.y + h * SUN[1], z = groundAt(x, y); if (y - z < top - 4 || y - z > bottom + 4) continue; const [X, Y, near] = seenAt(x, y, z); g.save(); g.translate(sx(X), sy(Y)); g.scale(near, near); g.globalCompositeOperation = 'darken'; g.globalAlpha = 1 - 0.85 * shadeAt(x, y); drawBird(g, A.s, u, b, true); g.restore(); }
  }, null, []);
}

const GIVE = { long: 1.5, rate: 11 };
const rock = (R, a) => { const e = a.knock ? R.d - a.knock.t : 9; if (e > 0.6 || e < 0) return [0, 0]; const q = Math.exp(-7 * e) * Math.cos(30 * e); return [a.knock.x * q, a.knock.y * q]; };
export function things(S, o, u, sx, sy, top, bottom, w, h) {
  const R = now(S, o), A = openPictures(PICS), out = [], live = !o.calm, W = S.world;
  for (const q of TREES) {
    const [x, y, z, name, k, s] = q; if (y - z < top - 4 || y - z > bottom + (name === 'z' ? 60 : 40)) continue;
    const a = A.s['t' + name + 0], b = A.s['t' + name + 1]; if (!a || !b) continue;
    const at = R.shook.get(q), e = at == null ? 99 : R.d - at, bare = at == null ? 0 : ss(e / 0.45), give = e < GIVE.long ? 0.075 * Math.exp(-2.6 * e) * Math.sin(GIVE.rate * e + 0.5) * (1 + 0.3 * (name === 'z' ? -1 : 1)) : 0;
    const open = opening(R.windows || (R.windows = new Map()), q, hidesHer({ x: a.x * s, y: a.y * s, w: a.w * s }, x, y, z, TALL, S, o), R.dt);
    out.push({ y, real: h => through(h, sx(o.x), sy(o.y - 3), 9 * u, 0.6 * open, g => { if (live) { const [X, Y] = seenAt(x, y, z); g.translate(sx(X), sy(Y)); g.transform(1, 0, give + 0.006 * Math.sin(R.now * 1.1 + x * 0.3 + y * 0.05), 1, 0, 0); g.translate(-sx(X), -sy(Y)); } keep(() => {
      const put = (c, f) => { if (f <= 0) return; g.globalAlpha = f; standUp(g, { im: c.im, x: c.x * s, y: c.y * s, w: c.w * s, h: c.h * s }, x, y, u, sx, sy, z, TALL, 4); g.globalAlpha = 1; };
      if (bare < 1) put(a, 1); put(b, bare);
    }, null, []); }) });
  }
  out.push(...mooseThings(S, R, sx, sy, u, top, bottom, (g, X, Y, a) => apple(g, A.s, X, Y, u, a, false)));
  if (isGran(S)) R.fruit = (g, X, Y, u, a) => apple(g, A.s, X, Y, u, a, false);
  if (isGran(S) && TOSS.y > top - 14 && TOSS.y < bottom + 16) out.push({ y: TOSS.y, real: g => keep(() => drawGran(g, S, R, u, sx, sy, { SUN, SHADE, apple: (X, Y, u, a) => apple(g, A.s, X, Y, u, a, false) }), null, []) });
  { const B = barrelNow(S, R); if (B && B.y - B.z > top - 10 && B.y - B.z < bottom + 14) out.push({ y: B.y, real: g => keep(() => drawBarrel(g, S, R, sx, sy, u), null, []) }); }
  for (let i = 0; i < ALL; i++) if (!W.A[i]) { const a = HANG[i]; if (a.y - a.z < top - 3 || a.y - a.z > bottom + 3) continue;
    out.push({ y: a.front, real: g => keep(() => { const sway = (live ? 0.16 * Math.sin(R.now * 1.4 + a.h * 9) : 0) + 0.5 * rock(R, a)[0], [X0, Y0, near] = among(a.x, a.y, a.z, a.front - 0.3), q = R.swing.get(i), X = sx(X0 + sway + (q ? q.x - a.x : 0)), Y = sy(Y0 + (q ? q.y - a.y : 0)), r = a.r * u * near; g.strokeStyle = '#4b382c'; g.lineWidth = 0.2 * u; g.lineCap = 'round'; g.beginPath(); g.moveTo(X, Y - r * (AT - 0.12)); g.quadraticCurveTo(X + 0.15 * u, Y - r * AT - 0.7 * u, sx(X0) + 0.7 * u * (a.h - 0.5), Y - r * AT - 1.3 * u); g.stroke(); apple(g, A.s, X, Y, u * near, a, true); }, null, []) }); }
  const mine = o.y + 24 + over(S) + 0.1, her = o.y - groundAt(o.x, o.y) - over_(S, o);
  for (const a of moving(R)) { if (a.y - a.z < top - 3 || a.y - a.z > bottom + 3) continue; const [kx, ky] = rock(R, a), dx = a.x - o.x, dy = a.y - a.z - her; out.push({ y: S.air > 0 && dx > -6 && dx < 14 && dy > -4 && dy < 13 ? Math.max(a.y, mine) : a.y, real: g => keep(() => { g.imageSmoothingEnabled = true; const [X, Y, near] = seenAt(a.x + 0.13 * kx, a.y + 0.1 * ky, a.z); apple(g, A.s, sx(X), sy(Y) - a.r * u * near * UP, u * near, a, false); }, null, []) }); }
  for (const b of R.birds) { if (b.gone) continue; const y = b.y - b.z; if (y < top - 3 || y > bottom + 3) continue; if (b.sit) out.push({ y: b.home && !b.away ? b.y : b.front || b.y + 20, real: g => { const [X, Y, near] = b.front && !b.home ? among(b.x, b.y, b.z, b.front - (b.great && b.at == null ? 0.02 : 0.32)) : seenAt(b.x, b.y, b.z); g.translate(sx(X), sy(Y)); g.scale(near, near); keep(() => drawBird(g, A.s, u, b), null, []); } }); }
  return out;
}

export function air(g, S, o, u, sx, sy, top, bottom, under = false) {
  if (under) return;
  const R = now(S, o), A = openPictures(PICS), I = soft(255, 253, 250);
  keep(() => {
    if (I) for (const b of R.bits) {
      const [x0, y, z, p] = bitAt(b, R.d); if (p >= 1 || p <= 0) continue; const [x, Y, near] = seenAt(x0, y, z); if (Y < top - 5 || Y > bottom + 5) continue; const e = R.d - b.at;
      if (b.dot) { g.globalAlpha = 1 - ss((p - 0.7) / 0.3); g.fillStyle = b.c || '#fffdf8'; g.beginPath(); g.arc(sx(x), sy(Y), near * b.r * 0.36 * u, 0, 7); g.fill(); continue; }
      const r = near * b.r * (0.5 + 0.5 * ss(e / 0.14)) * (1 + 1.2 * p); g.globalAlpha = (b.pale ? 0.42 : 0.8) * (1 - p) * ss(e / 0.06); g.drawImage(I, sx(x) - r * u, sy(Y) - r * u, 2 * r * u, 2 * r * u);
    }
    g.globalAlpha = 1; g.imageSmoothingEnabled = true; if (isGran(S)) appleThrown(g, R, u, sx, sy, (X, Y, u, a) => apple(g, A.s, X, Y, u, a, false));
    for (const b of R.birds) { if (b.gone || b.sit) continue; const y = b.y - b.z; if (y < top - 4 || y > bottom + 4) continue; const [X, Y, near] = seenAt(b.x, b.y, b.z); g.save(); g.translate(sx(X), sy(Y)); g.scale(near, near); drawBird(g, A.s, u, b); g.restore(); }
  }, null, []);
}

export const SNOW = '#f7f0e6';
export const falls = () => SUN;
export const wisp = () => ['92,112,255', 1.8];
const shadeAt = (x, y) => (inPipe(y) ? pipeShade(P, x, y) : 0);
export const shadow = S => { const h = S.air > 0 ? Math.max(0, (S.world.up || 0) - groundAt(S.x, S.y)) : 0; const off = S.air > 0 && S.flight && S.flight.pipe && S.flight.pipe.side > 0 ? 0.5 : 1; return `rgba(${SHADE},${(0.62 * off * (1 - 0.9 * shadeAt(S.x + 2 + h * SUN[0] * 1.4, S.y + h * SUN[1]))).toFixed(3)})`; };
export const cast = (x, y) => (inPipe(y) && x < pipeMid(P, y) ? 1 - 0.85 * pipeShade(P, x + 8, y) : 1);
export function posts(q) {
  if (!q.pipe) return [[q.x - q.w / 2, q.y, 1], [q.x + q.w / 2, q.y, 1]];
  const [a, b] = DOOR.posts.map(d => rim(q.pipe, q.y) + q.pipe * d); return [[Math.min(a, b), q.y, 1], [Math.max(a, b), q.y, 1]];
}
export const row = S => { for (let i = S.world.ev.length - 1; i >= 0 && S.time - S.world.ev[i][0] < 1.7; i--) if (S.world.ev[i][1] === 'row') return `All ${S.world.ev[i][3]} apples!`; return 0; };
const SPREAD = 16.5;
export function view(S, o, tall) {
  if (!S.ended || !o.stop || !S.world.with) return null;
  const x = o.x + (o.stop.dx || 0), a = Math.min(RX - SPREAD, x - 8.5), b = Math.max(RX + SPREAD, x + 8.5), e = ss((o.stop.t - 0.6) / 2.6), z = 1 + (clamp(Math.min(tall / 100, 100 / (b - a)), 1, 2.15) - 1) * e;
  return e > 0 ? { e, z, top: RY - 0.55 * tall / z, x: b - a > 46 ? (a + b) / 2 : clamp(RX, b - 23.2, a + 23.2) } : null;
}
const REACH = new WeakMap();
export function stance(S) {
  const f = S.air > 0 && S.flight; if (!f || S.down > 0) return reaches(S, RUNS.get(S));
  const q = clamp(1 - S.air / f.air, 0, 1), hump = (c, w) => Math.max(0, 1 - ((q - c) / w) ** 2), own = S.tr && S.tr.cur ? null : trickPose(S);
  if (!f.pipe) return { lift: 0.25 * Math.sin(Math.PI * q), ln: clamp(S.vx / 62, -0.95, 0.95) * 0.7, cast: 1, trick: own || { ext: 0.7 * hump(0.1, 0.2) + 0.6 * hump(0.9, 0.2), tuck: 0.6 * hump(0.5, 0.4) } };
  const side = f.pipe.side; let r = REACH.get(S); if (!r || r.t > S.time) REACH.set(S, r = { t: S.time, v: 0 }); r.v += (clamp(S.world.far / 0.7, 0, 1) - r.v) * Math.min(1, (S.time - r.t) * 9); r.t = S.time;
  const k = Math.sqrt(Math.max(0, Math.sin(Math.PI * clamp(q, 0.02, 0.98))));
  return { lift: 0.3 * Math.sin(Math.PI * q), ln: clamp(S.vx / 62, -0.95, 0.95) * 0.5, cast: 1, trick: own || { tuck: 0.62 * k, lead: side * (0.5 - 0.35 * r.v) * k, look: side * (0.45 - 0.5 * r.v) * k, pick: r.v * k, to: side } };
}
