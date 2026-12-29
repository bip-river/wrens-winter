import { draws } from './slalomluck.js';
import { keep } from './slalompalette.js';
import { play } from '../core/sfx.js';
import { bell } from './slalomsong.js';
import { isUp, seenAt, standUp } from './slalomrise.js';
import { openPictures } from './slalompictures.js';
import { snowGlints } from './slalomglints.js';
import { SPRAY } from './slalomspray.js';
import { trench } from './slalombowlart.js';
import { PICS, LAY as Y } from './slalompillowslay.js';
import { P, GREAT, TINY, SNOWS, rise as rise_, high, dent } from './slalompillows.js';
import { HIGH, ROUND, STAND, rise as mogul, seen as moguls } from './slalommoguls.js';
import { MARTEN, martenBy, martenGround, martenPose, martenThing, secs } from './slalommarten.js';
import { resting, restPics } from './slalomrest.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const snd = f => { try { f(); } catch {  } };
const blind = () => typeof OffscreenCanvas !== 'function' && typeof document === 'undefined';
const canvas = (w, h) => (typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }));
const MADE = {}, once = (k, f) => MADE[k] || (MADE[k] = f());
resting(() => restPics(MADE));
const soft = (k, rgb) => (blind() ? null : once(k, () => { const c = canvas(64, 64), g = c.getContext('2d'); keep(() => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); for (const [a, b] of [[0, 1], [0.4, 0.62], [0.72, 0.18], [1, 0]]) q.addColorStop(a, `rgba(${rgb},${b})`); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }, null, []); return c; }));
const dab = (g, im, x, y, rx, ry = rx) => im && g.drawImage(im, x - rx, y - ry, 2 * rx, 2 * ry);

export const RISE = { cols: 4, lo: -1, hi: 23, eye: 230, down: 75 };
export const FEEL = { high: SNOWS, gain: 7, hop: 3.5, thump: 10, fall: 120, level: S => S.y > P[0].near - 6 };
const side = (x, y) => { const e = (a, b, v) => ss((v - a) / (b - a)); return 5.5 * (e(9, -16, x + 5 * Math.sin(y * 0.033)) + e(91, 116, x + 5 * Math.sin(y * 0.029 + 2))); };
export function rise(S, o, top, bottom) {
  const R = runOf(S, o), A = openPictures(PICS), edge = sunEdge(S, R.t - R.back), k = blown(S, R), over = given(S, R, A, top, bottom, true);
  if (A.s.sun0 && edge <= BREAK + 10) over.push({ strips: SUNS.map(n => n && A.s[n] && A.s[n].im), dawn: [edge, TILT, EDGE] });
  return { over, fell: k ? { at: [GREAT.x, GREAT.y, 1.1 * GREAT.a, 1.3 * GREAT.a], left: lerp(1, LEFT, k) } : null };
}
const SUNS = PICS.g.map((_, i) => (['sun0', 'sun1', 'sun2'].find(n => PICS.spr.some(s => s[0] === n && s[3] === PICS.y0 + i * PICS.strip)))), LEFT = 0.25;
function lay(S, x, y, t, z = null) {
  if (y > GREAT.y + 60) { const q = STAND.find(s => Math.abs(s[0] - x) < 0.6 && Math.abs(s[1] - y) < 0.6); return q ? [q[2], moguls(x, y - q[2])] : [0, moguls(x, y)]; }
  if (y < P[0].y - 40) return [0, side(x, y)];
  const up = z ?? snowAt(S, x, y, t); if (up <= 0) return [0, side(x, y)]; let h = up; for (let i = 0; i < 4; i++) h = whole(S, x, y - up + h); return [up, h];
}
const whole = (S, x, y) => { let z = 0; for (const p of P) if (y > p.y - 1.15 * p.a && y < p.y + p.a) z = Math.max(z, rise_(p, x, y) * (p === GREAT && S.world.burst ? LEFT : 1)); return z; };
const place = (S, x, y, t, z = 0, on = null) => { const [up, h] = lay(S, x, y, t, on); return seenAt(x, y - up + h, h + z); };
const above = S => (S.air > 0 ? Math.max(0, upOf(S) - lay(S, S.x, S.y, S.time)[0]) : 0);
export function seats(S, o, top, bottom) {
  const R = runOf(S, o), t = R.t - R.back, at = (x, y, z = 0) => { const [X, Y, k] = place(S, x, y, t, z, x === o.x && y === o.y && !(S.air > 0) && y > P[0].near - 4 && y < GREAT.y + 40 ? upOf(S) : null); return { x: X, y: Y, k }; };
  return { at, up: above(S), reach: [top - 14, bottom + 40], over: L => { let far = -1e9; return L.filter(p => p.y > far + 0.4 && ((far = p.y), true)); }, get her() { return at(o.x, o.y); } };
}
const TREE = v => Math.max(0, -0.9 * v), sized = (s, k) => s && { im: s.im, x: s.x * k, y: s.y * k, w: s.w * k, h: s.h * k };

const BREAK = 1836, TOP = PICS.spr.length ? 1572 : BREAK, EDGE = 30, TILT = 0.28;
export function sunEdge(S, t) {
  const W = S.world, q = W.burst ? ss((t - W.burst - 0.06) / 1.25) : ss((S.y - GREAT.y - 30) / 120);
  return lerp(BREAK + 24, TOP - 40, q);
}
const lit = (x, y, edge) => Math.max(ss((y - 1820) / 32), ss((y + TILT * (x - 50) - edge) / EDGE));

const PRESS = new WeakMap(), pressOf = W => { let m = PRESS.get(W); if (!m) PRESS.set(W, m = {}); return m; };
function sunk(p, D, x, y) {
  const r = rise_(p, x, y); if (r <= 0) return 0;
  const a = (x - D.x) / (0.56 * p.a), b = (y - D.y) / (0.60 * p.a); let d = D.d * (0.86 * Math.exp(-a * a - b * b) + 0.14 * Math.min(1, r / (0.7 * p.h)));
  if (D.s) { const c = (x - p.x - D.side * 0.86 * p.a) / (0.46 * p.a), e = (y - p.y - 0.18 * p.a) / (0.72 * p.a); d += D.s * Math.exp(-c * c - e * e); }
  return d * Math.min(1, r / (0.42 * p.h));
}
function dentOf(S, i, t) {
  const W = S.world, H = W.hit[i] || trodden(S, i), L = W.slump[i]; if (!H && !L) return null; const p = P[i], m = pressOf(W);
  const D = { d: H ? dent(H, t) : 0, x: H ? H[1] : p.x, y: H ? m[i] ?? p.y : p.y, s: 0, side: 1, still: true };
  if (H && t < H[0] + H[2] + 1.1) D.still = false;
  if (L) { const e = t - L[0]; D.s = 0.52 * p.h * ss(e / 0.34); D.side = L[1]; if (e < 0.45) D.still = false; }
  return D;
}
function trodden(S, i) { const k = P[i].kind === 'tiny' && HOPS.findIndex(h => h.p.i === i), R = k >= 0 && k !== false && RUNS.get(S), M = R && R.marten[LEADS]; return M && M.hops > k ? [M.t0 + HOPS[k].at, HOPS[k].p.x, 0.2, 2.4] : null; }
let NOW = null;
function snowAt(S, x, y, t) {
  const W = S.world; let z = 0;
  for (const p of P) { if (y < p.y - 1.15 * p.a || y > p.y + p.a || Math.abs(x - p.x) >= p.a) continue; if (p === GREAT && W.burst) { z = Math.max(z, LEFT * rise_(p, x, y)); continue; } const r = rise_(p, x, y); if (r <= 0) continue; const D = dentOf(S, p.i, t); z = Math.max(z, r - (D ? sunk(p, D, x, y) : 0)); }
  return z;
}
export const lifted = (S, x, y) => (y > P[0].y - 40 && y < GREAT.y + 40 ? snowAt(S, x, y, S.time) : 0);
export function lies(x, y) {
  if (y > GREAT.y + 60) { const q = STAND.find(s => Math.abs(s[0] - x) < 0.6 && Math.abs(s[1] - y) < 0.6); return q ? q[2] : 0; }
  return NOW ? lifted(NOW, x, y) : high(x, y);
}

const RUNS = new WeakMap();
const TROD = { max: 320 };
function runOf(S, o) {
  const t = (S.time || 0) + (o.stop ? o.stop.t : 0); let R = RUNS.get(S);
  if (!R || t < R.t - 0.05) RUNS.set(S, R = { t, dt: 0, n: 0, shown: -1, seen: S.world.ev.length, bits: [], trail: [], falls: [], marten: {}, had: S.y, owe: 0 });
  if (t !== R.t) { R.dt = Math.min(0.05, Math.max(0, t - R.t)); R.t = t; R.n++; }
  R.x = o.x; R.y = o.y; R.back = o.back || 0; R.now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0; NOW = S;
  return o.live === false ? R : see(S, R);
}
const bit = (R, b) => R.bits.push({ at: R.t, ...b });
const puffs = (R, n, f, over = 0.05) => { for (let j = 0; j < n; j++) bit(R, { at: R.t + over * Math.random(), ...f(Math.random(), Math.random(), j) }); };
const grains = (R, n, f) => puffs(R, n, (h, h2, j) => ({ ...f(h, h2, j), dot: true, r: 0.1 + 0.2 * Math.random(), life: 0.55 + 0.45 * h2, drag: 0.6, g: 56 }));
function bitAt(b, t) { const e = t - b.at, dr = b.drag ?? 1.8, q = (1 - Math.exp(-dr * e)) / dr; return [b.x + b.vx * q, b.y + b.vy * q, Math.max(b.z0 || 0, b.z + b.vz * e - 0.5 * (b.g ?? 16) * e * e), e / b.life]; }
const NOTE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
const note = (n, vel, after = 0) => bell(n, { vel, after }) || play('medal', { gain: 0.5 * vel, rate: 0.5 * 2 ** (NOTE[clamp(n, 0, 10)] / 12), delay: after, lp: 5200 });
const row = n => Math.min(9, 1 + Math.floor((n - 1) * 0.5));

function see(S, R) {
  if (R.shown === R.n) return R; R.shown = R.n;
  const W = S.world, E = W.ev, t = R.t, m = pressOf(W);
  if (W.on && W.i >= 0) m[W.i] = lerp(m[W.i] ?? S.y, clamp(S.y, P[W.i].y - 0.5 * P[W.i].a, P[W.i].y + 0.16 * P[W.i].a), 0.5);
  if (R.seen > E.length) R.seen = 0;
  for (; R.seen < E.length; R.seen++) { const e = E[R.seen]; if (e[0] > t) break; if (t - e[0] < 1.5) tell(S, R, e); }
  const T = R.trail, p = T[T.length - 1], air = S.air > 0 || S.down > 0;
  if (S.started && !S.ended && (!p || S.y > p.y + 0.8)) { T.push({ x: S.x, y: S.y, t: S.time, air, f: S.float || 0, hard: S.y > Y.powder[1][1] }); if (T.length > TROD.max) T.splice(0, 60); }
  if (R.dt > 0 && !air && !S.ended && S.started && S.y > Y.powder[0][0] && S.y < Y.powder[1][1] && !W.on) {
    const ax = (S.vx - (R.vx ?? S.vx)) / R.dt, hard = clamp(Math.abs(ax) / 170, 0, 1) * clamp(S.speed / 50, 0.3, 1.2), out = -Math.sign(ax) || 1; R.out = lerp(R.out || 0, out, 0.3); R.owe += (4 + 60 * hard) * R.dt;
    for (; R.owe >= 1; R.owe--) puffs(R, 1, (h, h2) => ({ behind: true, x: R.x + R.out * (0.8 + h), y: R.y - 0.5 - 1.5 * h2, z: 0.4 + W.up, z0: W.up, vx: R.out * (4 + 20 * h * hard), vy: S.speed * 0.2 * h2, vz: 4 + 20 * h2 * hard, r: 0.7 + 1.7 * h * (0.4 + hard), life: 0.45 + 0.6 * h2, g: 30 }));
  }
  R.vx = S.vx;
  const about = R.about ||= aboutToday(draws(S, 'martens'));
  MARTENS.forEach((q, i) => {
    const a = about[i]; let M = R.marten[i]; if (!M && a && S.started && S.y > a.from && R.had < a.from + 30 && S.y < a.from + 60) { M = R.marten[i] = { t0: t, go: q.k > 1 ? 0 : 2.6, hops: 0 }; snd(() => play('mist', { gain: 0.25, rate: 2 })); }
    if (M && q.k < 2 && !q.stay && q.y - S.y < about[i].near) M.go = Math.min(M.go, t - M.t0);
    if (M && q.stay) M.go = 99;
    if (M && i === LEADS) for (; M.hops < HOPS.length && t >= M.t0 + HOPS[M.hops].at; M.hops++) {
      const { p, at } = HOPS[M.hops], n = M.hops; if (t - M.t0 - at > 0.3) continue;
      puffs(R, 16, (h, h2) => { const g = 6.283 * h; return { behind: true, x: p.x + Math.cos(g) * p.a * 0.9, y: p.y + Math.sin(g) * p.a * 0.7, z: 0.6, z0: 0, vx: Math.cos(g) * (7 + 12 * h2), vy: Math.sin(g) * 9, vz: 3 + 8 * h2, r: 0.6 + 0.9 * h2, life: 0.4 + 0.35 * h, g: 24 }; });
      grains(R, 12, (h, h2) => ({ x: p.x + (h - 0.5) * 6, y: p.y, z: p.h, vx: (h - 0.5) * 30, vy: 12 * h2, vz: 14 + 20 * h2 }));
      snd(() => { play('plop2', { gain: 0.35, rate: 1.5, lp: 2600 }); note(6 + 2 * n, 0.3); });
    }
  });
  while (R.falls.length && t - R.falls[0].at > 3) R.falls.shift();
  R.bits = R.bits.filter(b => t < b.at + b.life); if (R.bits.length > 520) R.bits.splice(0, R.bits.length - 520);
  return R;
}
function tell(S, R, [, k, a, b, c, d, e]) {
  const W = S.world, t = R.t;
  if (k === 'on') {
    const p = P[a], big = p.a / 14, z = 0.55 * p.h; pressOf(W)[a] = c;
    puffs(R, Math.round(20 * Math.min(1.8, big)), (h, h2) => { const g = 0.35 + 5.6 * h + (h > 0.5 ? 0.1 : 0), X = p.x + Math.cos(g) * p.a * 0.98, Yy = p.y + Math.sin(g) * (Math.sin(g) > 0 ? 0.8 : 1) * p.a; return { behind: true, x: X, y: Yy, z: 0.6, z0: 0, vx: Math.cos(g) * (8 + 18 * h2), vy: Math.sin(g) * (7 + 14 * h2), vz: 2 + 6 * h2, r: (0.6 + 1.1 * h2) * Math.min(1.5, big), life: 0.4 + 0.45 * h, g: 22 }; }, 0.16);
    puffs(R, 12, (h, h2, j) => { const sd = j % 2 ? 1 : -1; return { behind: j % 4 > 0, x: b + sd * (0.8 + 2 * h), y: c + 1 - 3 * h2, z: z + 0.5, z0: 0, vx: sd * (10 + 20 * h), vy: 10 * h2, vz: 8 + 14 * h2, r: 0.7 + 1.4 * h2, life: 0.4 + 0.4 * h, g: 40 }; });
    snd(() => { play('plop2', { gain: 0.85 * Math.min(1.3, big), rate: clamp(0.86 - 0.16 * (big - 1), 0.5, 1.2), lp: 1500 }); play('mist', { gain: 0.45, rate: 0.8 / Math.sqrt(big) }); });
  }
  else if (k === 'great') { snd(() => { play('plunge2', { gain: 1.1, rate: 0.5, lp: 900 }); play('snowfall', { gain: 0.5, rate: 0.6, delay: 0.1 }); }); }
  else if (k === 'throw') {
    const p = P[a], q = e; R.flung = t;
    puffs(R, Math.round(12 + 16 * q), (h, h2) => ({ behind: true, x: b + (h - 0.5) * 7, y: c - 1 + 3 * h2, z: 0.75 * p.h * (0.7 + 0.4 * h), z0: 0, vx: (h - 0.5) * 34, vy: S.speed * (0.15 + 0.35 * h2), vz: 14 + 30 * h2 * (0.4 + 0.6 * q), r: 0.7 + 1.7 * h2, life: 0.55 + 0.5 * h, g: 46 }));
    grains(R, Math.round(10 + 26 * q), (h, h2) => ({ x: b + (h - 0.5) * 6, y: c, z: 0.75 * p.h, vx: (h - 0.5) * 44, vy: S.speed * (0.3 + 0.5 * h2), vz: 18 + 30 * h2 }));
    snd(() => { play('silk', { gain: 0.35 + 0.5 * q, rate: 1.0 + 0.02 * d, lp: 2400 + 1800 * q }); note(row(d), 0.3 + 0.34 * q); if (q > 0.85 && d % 6 === 0) note(row(d) + 4, 0.32, 0.09); });
    if (q > 0.7 && d % 2 === 0) shake(R, S);
  }
  else if (k === 'burst') burst(S, R, a, b, c, d);
  else if (k === 'far') {
    puffs(R, 54, (h, h2, j) => { const g = 6.283 * h, q = 12 + 36 * h2; return { behind: j % 5 > 0, x: a + Math.cos(g) * 3, y: b + Math.sin(g) * 2, z: 0.4, z0: 0, vx: Math.cos(g) * q, vy: Math.sin(g) * q * 0.6 + 34, vz: 6 + 16 * h2, r: 1 + 2.2 * h2, life: 0.6 + 0.6 * h, g: 30, sun: 1 }; });
    snd(() => { play('land', { gain: 1, rate: 0.8 }); play('plunge1', { gain: 0.6, rate: 0.8 }); note(4, 0.5, 0.02); note(8, 0.45, 0.12); });
  }
  else if (k === 'swing') {
    const q = (e ?? 100) / 100, B = ROUND[a], out = Math.sign(b - B.x) || 1, big = (0.35 + 0.65 * Math.min(1, c / 8)) * q * (B.h > HIGH ? 1.35 : 1), n = Math.round(26 + 60 * big), long = B.h > HIGH ? 0.34 : 0.22, y0 = S.y;
    const fan = (h, h2, j) => { const w = long * j / n; return { from: w, behind: true, x: b + out * (1.2 + 1.2 * h) + S.vx * w, y: y0 - 3.2 - 1.6 * h2 + S.speed * w, z: 0.4 + mogul(b, y0), z0: 0, vx: out * (7 + 34 * h * (0.35 + big)), vy: S.speed * (0.12 + 0.3 * h2), vz: 6 + (12 + 22 * big) * h2, g: 46 }; };
    for (let j = 0; j < n; j++) { const f = fan(Math.random(), Math.random(), j); bit(R, { ...f, at: t + f.from, r: 0.5 + (0.7 + 1.1 * big) * Math.random(), life: 0.4 + 0.45 * Math.random(), sun: 1 }); }
    for (let j = 0; j < 1.4 * n; j++) { const f = fan(Math.random(), Math.random(), j / 1.4); bit(R, { ...f, at: t + f.from, dot: true, r: 0.08 + 0.13 * Math.random(), life: 0.5 + 0.45 * Math.random(), drag: 0.6 }); }
    snd(() => { play('swish', { gain: 0.35 + 0.35 * big, rate: 0.95 + 0.05 * c }); note(Math.min(10, 1 + c), 0.3 + 0.03 * c); if (B === ROUND[ROUND.length - 1] && c >= 4) [0, 4, 7].forEach((s, i) => note(s + 2, 0.4, 0.08 + 0.07 * i)); });
  }
  else if (k === 'pop') { const f = (h, h2) => ({ behind: true, x: b + (h - 0.5) * 4, y: S.y - 3, z: mogul(b, S.y), z0: 0, vx: (h - 0.5) * 18, vy: S.speed * (0.05 + 0.2 * h2), vz: 3 + 8 * h2, g: 40 }); puffs(R, 6, (h, h2) => ({ ...f(h, h2), r: 0.4 + 0.6 * h2, life: 0.4, sun: 1 })); grains(R, 16, f); snd(() => play('silk', { gain: 0.35, rate: 0.8, lp: 1800 })); }
  else if (k === 'roll') snd(() => { play('silk', { gain: 0.45, rate: 0.6, lp: 1200 }); });
  else if (k === 'sink') { puffs(R, 40, (h, h2, j) => { const g = 6.283 * h; return { behind: j % 3 > 0, x: a + Math.cos(g) * 2.5, y: b + Math.sin(g) * 1.8, z: 0.4, z0: 0, vx: Math.cos(g) * (8 + 18 * h2), vy: Math.sin(g) * 10 + 12, vz: 10 + 22 * h2, r: 1 + 2.1 * h2, life: 0.6 + 0.5 * h, g: 40 }; }); snd(() => { play('plop1', { gain: 0.9, rate: 0.6 }); play('mist', { gain: 0.7, rate: 0.7 }); }); }
  else if (k === 'slump') {
    const p = P[a], sd = e;
    puffs(R, 60, (h, h2) => ({ behind: true, x: p.x + sd * p.a * (0.55 + 0.5 * h), y: p.y + p.a * (h2 - 0.4), z: 0.5 * p.h * (1 - 0.5 * h), z0: 0, vx: sd * (8 + 26 * h2), vy: 12 + 22 * h, vz: 3 + 10 * h2, r: 1.1 + 2.4 * h2, life: 0.7 + 0.6 * h, g: 34 }), 0.25);
    for (let j = 0; j < 14; j++) bit(R, { at: t + 0.2 * Math.random(), lump: j, behind: true, x: p.x + sd * p.a * (0.7 + 0.3 * Math.random()), y: p.y + p.a * (Math.random() - 0.3), z: 0.45 * p.h, z0: 0, vx: sd * (10 + 22 * Math.random()), vy: 14 + 26 * Math.random(), vz: 4 + 9 * Math.random(), r: 0.5 + 1.1 * Math.random() ** 2, life: 1.6, g: 46, drag: 1.7 });
    snd(() => { play('snowfall', { gain: 1.1, rate: 0.8 }); play('plop1', { gain: 0.7, rate: 0.5, delay: 0.1 }); });
  }
  else if (k === 'flop') { puffs(R, 60, (h, h2, j) => { const g = 6.283 * h; return { behind: j % 3 > 0, x: a + Math.cos(g) * 3, y: b + Math.sin(g) * 2, z: 0.4, z0: 0, vx: Math.cos(g) * (12 + 24 * h2), vy: Math.sin(g) * 14 + 16, vz: 14 + 26 * h2, r: 1.1 + 2.3 * h2, life: 0.7 + 0.5 * h, g: 40 }; }); snd(() => { play('plunge1', { gain: 0.9, rate: 0.7 }); play('mist', { gain: 0.8, rate: 0.6 }); }); }
}
function burst(S, R, x, y, n, q) {
  const v = S.speed, k = 0.7 + 0.3 * q; R.burst = R.t;
  puffs(R, 120, (h, h2) => { const g = 6.283 * h, d = 25 * Math.sqrt(h2); return { behind: true, x: GREAT.x + Math.cos(g) * d, y: GREAT.y + Math.sin(g) * d * 0.72, z: 3 + 14 * (1 - h2), z0: 0, vx: Math.cos(g) * (10 + 40 * h2) * k, vy: Math.sin(g) * 14 + v * (0.12 + 0.55 * Math.random()), vz: (14 + 44 * (1 - h2) * Math.random()) * k, r: 2.6 + 5.5 * Math.random(), life: 0.9 + 1.0 * Math.random(), g: 26, drag: 1.5, grow: 1.5 }; }, 0.10);
  for (let j = 0; j < 26; j++) { const h = Math.random(), sd = j % 2 ? 1 : -1; bit(R, { lump: j, behind: j % 5 > 0, x: x + sd * (4 + 18 * h), y: y - 8 * Math.random(), z: 12, z0: 0, vx: sd * (10 + 34 * h), vy: v * (0.4 + 0.5 * Math.random()), vz: 26 + 34 * Math.random(), r: 0.6 + 1.7 * Math.random() ** 2, life: 1.9, g: 62, drag: 0.5 }); }
  grains(R, 90, (h, h2) => ({ x: x + (h - 0.5) * 30, y: y - 4 * h2, z: 14, vx: (h - 0.5) * 90, vy: v * (0.4 + 0.7 * h2), vz: 20 + 50 * h2, g: 40 }));
  shake(R, S, 4);
  snd(() => { play('plunge1', { gain: 1.4, rate: 0.55 }); play('snowfall', { gain: 1.4, rate: 0.7, delay: 0.05 }); play('mist', { gain: 1.2, rate: 0.5, delay: 0.1 }); play('swish', { gain: 1, rate: 0.7, delay: 0.1 }); [0, 2, 4, 7, 9, 11].forEach((s, i) => note(s, 0.72 - 0.04 * i, 0.07 * i)); });
}
function shake(R, S, n = 1) {
  const near = Y.wood.map((w, i) => [w, i]).filter(([w]) => w[2] < 4 && w[1] > S.y + 10 && w[1] < S.y + 90 && !R.falls.some(f => f.i === w)).sort((a, b) => Math.abs(a[0][0] - S.x) - Math.abs(b[0][0] - S.x)).slice(0, 5);
  for (; n > 0 && near.length; n--) {
    const [w] = near.splice(Math.floor(Math.random() * near.length), 1), H = [44, 38, 50, 32][w[2]] * w[3], at = R.t + 0.12 + 0.25 * Math.random(); R.falls.push({ at, i: w });
    for (let j = 0; j < 34; j++) { const h = Math.random(), h2 = Math.random(), z = H * (0.2 + 0.65 * h); bit(R, { at: at + 0.35 * (1 - h), tall: true, x: w[0] + (h2 - 0.5) * 16 * (1.1 - h), y: w[1] + 1, z, z0: 0, vx: (h2 - 0.5) * 7, vy: 1, vz: -2, r: 0.7 + 1.7 * Math.random(), life: 0.9 + 0.7 * h, g: 42, drag: 1 }); }
    snd(() => { play('snowfall', { gain: 0.45, rate: 1.1, delay: 0.2 }); play('needles', { gain: 0.3, rate: 0.8, delay: 0.15 }); });
  }
}

let made = 0; const WARP = new Map();
resting(() => { WARP.clear(); });
const LEVELS = 15, SUN = [0.95, 1.1], WIDE = 1.22;
const SWELL = 0.36;
function piece(A, p) {
  let q = WARP.get(p.i); if (q) return q;
  const M = A.M, x0 = p.x - WIDE * p.a, y0 = p.y - 1.2 * p.a - 1, x1 = p.x + WIDE * p.a, y1 = p.y + 0.86 * p.a + 5, k = p.a > 20 ? M.p * 0.75 : M.p, w = Math.round((x1 - x0) * k), h = Math.round((y1 - y0) * k);
  const c = canvas(w, h), g = c.getContext('2d', { willReadFrequently: true });
  for (let i = Math.floor((y0 - M.y0) / M.strip); M.y0 + i * M.strip < y1; i++) { const im = A.g[i]; if (!im) return null; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, (M.x0 - x0) * k, (M.y0 + i * M.strip - y0) * k, (M.x1 - M.x0) * k, M.strip * k); }
  try { q = { x0, y0, w, h, k, from: g.getImageData(0, 0, w, h), mid: new Uint8ClampedArray(w * h * 4), to: g.createImageData(w, h), c, g, key: '' }; } catch { q = { off: true }; }
  if (WARP.size > 5) WARP.delete(WARP.keys().next().value);
  q.at = made++; WARP.set(p.i, q); return q;
}
function press(q, p, D) {
  const { x0, y0, w, h, k, from, to } = q, f = from.data, o = q.mid; new Uint32Array(o.buffer).set(new Uint32Array(f.buffer));
  const src = new Float32Array(LEVELS), dst = new Float32Array(LEVELS), sh = new Float32Array(LEVELS), E = 0.6;
  for (let i = 0; i < w; i++) {
    const x = x0 + (i + 0.5) / k, u = Math.abs(x - p.x) / p.a; if (u >= 0.995) continue;
    const e = (1 - u ** 2.5) ** 0.4, ya = p.y - 1.15 * p.a * e, yb = p.y + 0.82 * p.a * e; let any = 0, last = -1e9;
    for (let j = 0; j < LEVELS; j++) {
      const c = j / (LEVELS - 1), y = lerp(ya, yb, c < 0.75 ? c * 1.12 : 0.84 + (c - 0.75) * 0.64), r = rise_(p, x, y), d = sunk(p, D, x, y); any = Math.max(any, d);
      src[j] = (y - r - y0) * k; dst[j] = Math.max(last + 0.3, src[j] + d * k); last = dst[j];
      sh[j] = r > 0.4 * p.h ? clamp(-0.5 * (SUN[0] * (sunk(p, D, x + E, y) - sunk(p, D, x - E, y)) + SUN[1] * (sunk(p, D, x, y + E) - sunk(p, D, x, y - E))) / (2 * E) - 0.028 * Math.max(0, d), -0.22, 0.3) : 0;
    }
    if (any < 0.05 && D.d > -0.05) continue;
    let j = 0;
    for (let v = Math.max(0, Math.ceil(dst[0])); v < h && v <= dst[LEVELS - 1]; v++) {
      while (j < LEVELS - 2 && v > dst[j + 1]) j++;
      const c = clamp((v - dst[j]) / (dst[j + 1] - dst[j]), 0, 1), s = src[j] + (src[j + 1] - src[j]) * c, l = sh[j] + (sh[j + 1] - sh[j]) * c, s0 = clamp(Math.floor(s), 0, h - 2), fr = clamp(s - s0, 0, 1), A = (s0 * w + i) * 4, B = A + w * 4, O = (v * w + i) * 4;
      const m0 = l < 0 ? 1 + l * 1.25 : 1 + l * 0.46, m1 = l < 0 ? 1 + l * 0.9 : 1 + l * 0.38, m2 = l < 0 ? 1 + l * 0.3 : 1 + l * 0.2;
      o[O] = (f[A] + (f[B] - f[A]) * fr) * m0; o[O + 1] = (f[A + 1] + (f[B + 1] - f[A + 1]) * fr) * m1; o[O + 2] = (f[A + 2] + (f[B + 2] - f[A + 2]) * fr) * m2; o[O + 3] = 255;
    }
  }
  const T = to.data, b32 = new Uint32Array(T.buffer), m32 = new Uint32Array(o.buffer), swell = SWELL * D.d, ya = p.y - 0.9 * p.a - 0.6 * p.h, yb = p.y + 0.84 * p.a, mid = (p.x - x0) * k; b32.set(m32);
  if (Math.abs(swell) > 0.05) for (let v = 0; v < h; v++) {
    const s = (y0 + v / k - ya) / (yb - ya); if (s <= 0 || s >= 1) continue; const e = swell * Math.sin(Math.PI * s ** 1.5) * k, A = p.a * k * Math.min(1, 0.72 + 0.6 * s), far = w / 2 - 1;
    for (let i = 1; i < w - 1; i++) {
      const dx = i + 0.5 - mid, n = Math.abs(dx), g = A + e, z = n <= g ? n * A / g : n < far ? A + (n - g) * (far - A) / (far - g) : n, x = mid + Math.sign(dx) * z - 0.5, c = clamp(Math.floor(x), 0, w - 2), fr = clamp(x - c, 0, 1), P0 = (v * w + c) * 4, O = (v * w + i) * 4;
      for (let j = 0; j < 3; j++) T[O + j] = o[P0 + j] + (o[P0 + 4 + j] - o[P0 + j]) * fr;
    }
  }
  q.seen = false;
}
function given(S, R, A, top, bottom, raw = false) {
  const W = S.world, L = [];
  for (const p of P) {
    if (p.y + p.a + 4 < top || p.y - 1.2 * p.a - p.h > bottom) { if (WARP.has(p.i)) WARP.delete(p.i); continue; }
    if (p === GREAT && W.burst) { const s = A.s.after, k = blown(S, R); if (s) L.push({ id: 'after', im: s.im, at: [s.x, s.y, s.w, s.h], a: k, key: 1 }); if (k >= 1 || !s) continue; }
    const D = dentOf(S, p.i, R.t - R.back); if (!D || blind()) continue;
    const q = piece(A, p); if (!q || q.off) continue; const key = D.still ? 'still' : R.n + '/' + R.back;
    if (q.key !== key) { q.key = key; press(q, p, D); q.n = (q.n || 0) + 1; } if (!raw && !q.seen) { q.g.putImageData(q.to, 0, 0); q.seen = true; } L.push({ id: p.i, im: raw ? q.to : q.c, at: [q.x0, q.y0, q.w / q.k, q.h / q.k], a: 1, key: q.at + ':' + q.n });
  }
  return L;
}
const blown = (S, R) => (S.world.burst ? ss((R.t - S.world.burst) / 0.12) : 0);
function pillows(g, S, R, A, top, bottom, sx, sy, u) {
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; for (const { im, at: [x, y, w, h], a } of given(S, R, A, top, bottom)) { g.globalAlpha = a; g.drawImage(im, sx(x), sy(y), w * u, h * u); } g.globalAlpha = 1;
}

function sunUp(g, S, R, A, edge, top, bottom, sx, sy, u) {
  if (!A.s.sun0 || edge > BREAK + 10 || blind()) return;
  const M = A.M, y0 = A.s.sun0.y, y1 = A.s.sun2.y + A.s.sun2.h, ya = Math.max(y0, edge - TILT * 62), yb = Math.min(y1, edge + EDGE + TILT * 62), full = Math.max(y0, Math.min(y1, yb));
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  for (const n of ['sun0', 'sun1', 'sun2']) {
    const s = A.s[n]; if (!s || s.y > bottom || s.y + s.h < top) continue; const a = Math.max(s.y, full), b = s.y + s.h; if (b <= a) continue; const k = s.im.height / s.h;
    g.drawImage(s.im, 0, (a - s.y) * k, s.im.width, (b - a) * k, sx(M.x0), sy(a), (M.x1 - M.x0) * u, (b - a) * u + 0.5);
  }
  if (yb <= ya || ya > bottom || yb < top) return;
  const k = A.s.sun0.im.height / A.s.sun0.h, w = A.s.sun0.im.width, h = Math.ceil((yb - ya) * k), c = once('edge', () => canvas(w, Math.ceil((EDGE + TILT * 124 + 2) * k))), p = c.getContext('2d');
  p.globalCompositeOperation = 'source-over'; p.clearRect(0, 0, c.width, c.height); for (const n of ['sun0', 'sun1', 'sun2']) { const s = A.s[n]; if (s) p.drawImage(s.im, 0, (s.y - ya) * k); }
  const l = EDGE / (TILT * TILT + 1), X = v => (v - M.x0) * k, V = v => (v - ya) * k, f = p.createLinearGradient(X(50), V(edge), X(50 + TILT * l), V(edge + l));
  keep(() => { for (const v of [0, 0.25, 0.5, 0.75, 1]) f.addColorStop(v, `rgba(0,0,0,${ss(v)})`); p.globalCompositeOperation = 'destination-in'; p.fillStyle = f; p.fillRect(0, 0, c.width, c.height); }, null, []);
  g.drawImage(c, 0, 0, w, h, sx(M.x0), sy(ya), (M.x1 - M.x0) * u, h / k * u);
}
export const ownPowder = true;
export const wisp = () => ['28,96,168', 1.4];
export const shadow = S => { const k = lit(S.x, S.y, sunEdge(S, S.time)); return `rgba(${Math.round(lerp(72, 52, k))},${Math.round(lerp(94, 82, k))},${Math.round(lerp(160, 172, k))},${lerp(0.36, 0.56, k).toFixed(2)})`; };
const LOW = [0.8, 1.35]; export const falls = S => (lit(S.x, S.y, sunEdge(S, S.time)) > 0.5 ? LOW : SUN), SLANT = [0.97, 0.5, -0.55, 0.97];
export function ground(g, S, o, top, bottom, sx, sy, u) {
  const R = runOf(S, o), A = openPictures(PICS), edge = R.edge = sunEdge(S, R.t - R.back);
  SPRAY.amount = R.y > Y.powder[0][0] && R.y < Y.powder[1][1] ? 0.45 : 1;
  keep(() => {
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    if (!isUp()) { pillows(g, S, R, A, top, bottom, sx, sy, u); sunUp(g, S, R, A, edge, top, bottom, sx, sy, u); }
    snowGlints(g, A, R.now, sx, sy, u, Math.max(top, Math.min(edge, 1820)), bottom, (x, y) => { const h = moguls(x, y); return seenAt(x, y + h, h); });
    const t = S.time; let run = []; const T = R.trail, heights = new Map();
    const mark = (x, y, f) => { const [up, h] = lay(S, x, y, t), v = y - up, l = run[run.length - 1]; if (!l || v > l.y + 0.5) { run.push({ x, y: v, f }); heights.set(v, h); } };
    const flush = () => { if (run.length > 3) trench(g, run, sx, sy, u, top - 30, bottom, 1, 1.15, (x, v) => { const h = heights.get(v) || 0; return seenAt(x, v + h, h); }); run = []; };
    for (const q of T) { if (q.y < top - 26) continue; if (q.air || q.hard) flush(); else mark(q.x, q.y, q.f); } if (run.length && !(S.air > 0) && !(S.down > 0) && o.y < Y.powder[1][1]) mark(o.x, o.y + 0.5, S.float || 0); flush();
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    const J = soft('shade', '96,116,176'); for (const b of R.bits) { if (b.dot || b.tall) continue; const [x, y, h, p] = bitAt(b, R.t - R.back); if (p < 0 || p >= 1 || h < 0.5) continue; const r = b.r * (1 + (b.grow ?? 1) * p) * (b.lump != null ? 1 : 1.2); g.globalAlpha = (b.lump != null ? 0.5 : 0.16) * (1 - p) / (1 + (h / 12) ** 2); const [X, Y] = place(S, x, y, t); dab(g, J, sx(X + 0.95 * h), sy(Y + 0.8 * h), r * u, 0.75 * r * u); }
    g.globalAlpha = 1;
    each(R, (q, M, i) => { if (q.y + FAR(q) < top || q.y > bottom + 6) return; martenGround(g, A.s.martenshade, q.k, R.t - R.back - M.t0, M.go, [q.x, q.y], (x, y) => lifted(S, x, y), sx, sy, u); });
    g.restore();
  }, null, []);
}

const aboutToday = r => MARTENS.map(q => (!r || q.k > 1 || q.stay ? { from: q.from, near: 58 } : r() < 0.38 ? null : { from: q.from + r.near(8, 14), near: r.odds([[2, 58], [1, 92], [2, 26]]) }));
const MARTENS = Y.martens || [], LEADS = MARTENS.findIndex(q => q.k === 2);
const HOPS = LEADS < 0 ? [] : TINY.map(p => ({ p, at: martenBy(2, p.x - MARTENS[LEADS].x, p.y - MARTENS[LEADS].y) }));
const FAR = q => (q.k > 1 ? MARTEN.dive[q.k - 2][2] : 0) + 12;
const each = (R, f) => MARTENS.forEach((q, i) => { const M = R.marten[i]; if (M && R.t - M.t0 < 9) f(q, M, i); });

const puffPic = (A, n) => A.s['p' + (n % 6)];
const warmPuff = (A, n) => once('warm' + (n % 6), () => {
  const s = puffPic(A, n).im, c = canvas(s.width, s.height), p = c.getContext('2d'); p.drawImage(s, 0, 0); const I = p.getImageData(0, 0, c.width, c.height), D = I.data;
  for (let i = 0; i < D.length; i += 4) { const k = ss(((D[i] * 0.3 + D[i + 1] * 0.59 + D[i + 2] * 0.11) / 255 - 0.5) / 0.36); D[i] = lerp(226, 255, k); D[i + 1] = lerp(204, 246, k); D[i + 2] = lerp(212, 234, k); }
  p.putImageData(I, 0, 0); return c;
});
function drawBits(g, R, A, pick, sx, sy, u, top, bottom) {
  const t = R.t - R.back, W = soft('white', '255,255,255'), edge = R.edge ?? 9e9, hy = R.y - (R.up || 0) - 3;
  for (const [i, b] of R.bits.entries()) {
    if (!pick(b)) continue; const [x0, y, z, p] = bitAt(b, t); if (p < 0 || p >= 1) continue; const [x, Yy, near] = seenAt(x0, y, z); if (Yy < top - 12 || Yy > bottom + 12) continue;
    if (b.dot) { const r = near * b.r * u; g.globalAlpha = 1 - p * p; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(sx(x), sy(Yy), r, 0, 7); g.fill(); continue; }
    if (b.lump != null) { lump(g, b, sx(x), sy(Yy), near * b.r * u, (t - b.at) * (3 + b.lump % 4), z > 0.05 ? 1 : 1 - ss((p - 0.6) / 0.4), lit(x, y, edge) > 0.5); continue; }
    const s = puffPic(A, Math.floor(b.r * 971)), r = near * b.r * (1 + (b.grow ?? 1) * (1 - (1 - p) ** 2)), d = b.behind || b.tall ? 1 : Math.hypot(x - R.x, Yy - hy);
    g.globalAlpha = Math.min(1, p * 12) * (1 - p) ** 1.2 * 0.95 * (b.behind || b.tall ? 1 : 1 - 0.75 * Math.exp(-d * d / 60)); if (s) dab(g, !blind() && lit(x, y - 14 * (b.r % 1), edge) > 0.5 ? warmPuff(A, Math.floor(b.r * 971)) : s.im, sx(x), sy(Yy), 1.25 * r * u); else dab(g, W, sx(x), sy(Yy), r * u); void i;
  }
  g.globalAlpha = 1;
}
function lump(g, b, x, y, r, turn, a, warm) {
  g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(turn + b.lump); g.beginPath(); for (let i = 0; i < 9; i++) { const w = i * 0.698, q = r * (0.8 + 0.34 * hash(b.lump * 9 + i)); g.lineTo(Math.cos(w) * q, Math.sin(w) * q); } g.closePath(); g.rotate(-turn - b.lump);
  const f = g.createLinearGradient(-r * 0.7, -r, r * 0.7, r); f.addColorStop(0, '#ffffff'); f.addColorStop(0.45, warm ? '#fdeadb' : '#eef2fb'); f.addColorStop(1, warm ? '#c3aecb' : '#a9bbe2'); g.fillStyle = f; g.fill(); g.restore();
}
export function things(S, o, u, sx, sy, top, bottom, w, h) {
  const R = runOf(S, o), A = openPictures(PICS), out = [], live = !o.calm, t = R.now, edge = R.edge ?? 9e9;
  Y.wood && Y.wood.forEach((T, i) => {
    const [x, y, v, k] = T; if (y < top - 3 || y - 62 > bottom) return; const s = A.s['t' + v], q = A.s['t' + v + 'w'], c = q ? lit(x, y, edge) : 0; if (!s && !q) return;
    out.push({ y, real: g => {
      if (live) { g.translate(sx(x), sy(y)); const f = R.falls.find(e => e.i === T), e = f ? R.t - f.at : -1; g.transform(1, 0, 0.004 * Math.sin(t * 0.9 + x * 0.3 + y * 0.05) + (e > 0 ? 0.03 * Math.exp(-2.2 * e) * Math.sin(9 * e) : 0), 1, 0, 0); g.translate(-sx(x), -sy(y)); }
      const z = side(x, y), put = im => standUp(g, sized(im, k), x, y + z, u, sx, sy, z, TREE, 4); if (c < 1) put(s); if (c > 0) { g.globalAlpha = c; put(q); g.globalAlpha = 1; }
    } });
  });
  Y.stumps.forEach(([x, y, , H], i) => { if (y < top - 3 || y - H - 6 > bottom) return; out.push({ y, real: g => standUp(g, A.s['s' + i], x, y, u, sx, sy) }); });
  each(R, (q, M) => { const e = R.t - R.back - M.t0, at = martenPose(q.k, e, M.go); if (q.y > bottom + 8 || q.y + FAR(q) < top || (!at && e > (q.k > 1 ? secs(q.k) : Math.max(M.go, 1.2) + 0.3) + 0.8)) return; out.push({ y: q.y + (at ? at.y : MARTEN.dive[Math.max(0, q.k - 2)][2]), real: g => keep(() => martenThing(g, A.s.marten, A.s.p1, q.k, e, M.go, [q.x, q.y], (x, y) => lifted(S, x, y), sx, sy, u), null, []) }); });
  out.push({ y: R.y + over(S) - 0.6, real: g => keep(() => drawBits(g, R, A, b => b.behind, sx, sy, u, top, bottom), null, []) });
  for (const f of R.falls) out.push({ y: f.i[1] + 0.3, real: g => keep(() => drawBits(g, R, A, b => b.tall && Math.abs(b.y - f.i[1]) < 1.6, sx, sy, u, top, bottom), null, []) });
  return out;
}

export function air(g, S, o, u, sx, sy, top, bottom, under = false) {
  if (under) return;
  const R = runOf(S, o), A = openPictures(PICS), W = S.world, tall = bottom - top, edge = R.edge ?? 9e9; SPRAY.amount = 1;
  keep(() => {
    g.save(); drawBits(g, R, A, b => !b.behind && !b.tall, sx, sy, u, top, bottom);
    const f = soft('white', '255,255,255'), n = o.calm ? 40 : 110;
    for (let j = 0; j < n; j++) {
      const h = hash(j * 3.7), h2 = hash(j * 9.1), near = 0.25 + 0.75 * h2 * h2, fall = (5 + 5 * h) * (0.6 + 0.6 * near), y = top + (((h * 997 + R.now * fall - top * (0.35 + 0.5 * near)) % (tall + 8)) + tall + 8) % (tall + 8) - 4, x = -4 + 108 * hash(j * 5.3) + 1.8 * Math.sin(R.now * (0.5 + 0.5 * h) + j);
      const k = 1 - lit(x, y, edge); if (k <= 0.02) continue; const r = (0.32 + 0.75 * near) * u; g.globalAlpha = k * (0.55 + 0.4 * near); dab(g, f, sx(x), sy(y), r);
    }
    if (edge < 1800 || bottom > 1830) {
      const e = W.burst ? R.t - W.burst : 9, more = e < 5 ? 1 + 2 * (1 - e / 5) : 1; g.fillStyle = '#fffaf0';
      for (let j = 0; j < (o.calm ? 24 : 60) * Math.min(1.7, more); j++) {
        const h = hash(j * 2.9), h2 = hash(j * 7.7), y = top + (((h * 991 + R.now * (3 + 4 * h2) - top * 0.7) % tall) + tall) % tall, x = -4 + 108 * hash(j * 4.7) + 2 * Math.sin(R.now * 0.6 + j), tw = Math.sin(R.now * (3 + 3 * h) + j * 5); if (tw < 0.4) continue;
        const k = lit(x, y, edge) * (tw - 0.4) * 1.6, r = (0.09 + 0.22 * (tw - 0.4)) * u; if (k < 0.03) continue; g.globalAlpha = k; g.fillRect(sx(x) - r * 2.1, sy(y) - r * 0.26, r * 4.2, r * 0.52); g.fillRect(sx(x) - r * 0.26, sy(y) - r * 2.1, r * 0.52, r * 4.2);
      }
    }
    const q = W.hop, fast = S.down > 0 || S.ended || !q || q.soft || !(S.air > 0) ? 0 : q.big ? 0.9 : 0.18 + 0.5 * clamp((S.speed - 60) / 50, 0, 1);
    if (fast > 0.05) { g.lineCap = 'round'; g.strokeStyle = '#ffffff'; const [hx, Yy] = seenAt(R.x, R.y, W.up || 0), v = Math.sin(Math.PI * clamp(1 - S.air / q.T, 0, 1)); for (let j = 0; j < 22; j++) { const h = hash(j * 4.3), c = (R.t * (2.2 + h) + h * 7) % 1, x = hx + (j % 2 ? 1 : -1) * (5 + 17 * hash(j * 2.9)), y = Yy + 34 - 84 * c, l = 6 + 11 * h; g.globalAlpha = 0.5 * fast * v * Math.sin(Math.PI * c); g.lineWidth = (0.2 + 0.26 * h) * u; g.beginPath(); g.moveTo(sx(x), sy(y)); g.lineTo(sx(x), sy(y - l)); g.stroke(); } }
    g.globalAlpha = 1; g.restore();
  }, null, []);
}

const UPS = new WeakMap(), upOf = S => { const q = UPS.get(S); return q && q.t === S.time ? q.d : S.world.up || 0; };
export const height = above, carried = () => 0;
export const stands = S => !(S.air > 0);
export const over = S => (S.world.big && S.air > 0 ? 44 : upOf(S) > 0.5 ? 14 : 0);
export const under = S => over(S) - 0.5;
export function lookUp(S, o) {
  const z = S.world.up || 0, was = UPS.get(S), t = S.time, q = was && was.t === t ? was : { t, up: z, from: was && t > was.t && t - was.t < 0.1 ? was : { t: t - 1, up: z }, eye: was && t > was.t && t - was.t < 0.1 ? lerp(was.eye, z, 1 - Math.exp(-(t - was.t) / 0.4)) : z };
  q.d = lerp(q.up, q.from.up, clamp((o && o.back ? o.back : 0) / (t - q.from.t), 0, 1)); const eye = lerp(q.eye, q.from.eye ?? q.eye, clamp((o && o.back ? o.back : 0) / (t - q.from.t), 0, 1)); delete q.from.from; UPS.set(S, q);
  const z1 = 0.8 * eye; return (RISE.down + z1) / (1 - z1 / RISE.eye) - RISE.down;
}
export function camera(S, o) {
  if (o.calm) return { z: 1, at: 0 };
  const b = ss((o.y - GREAT.y + 85) / 85) * (1 - ss((o.y - GREAT.y - 160) / 95)); return { z: 1 - 0.12 * b, at: 0.02 * b };
}
export function stance(S) {
  const W = S.world; if (S.down > 0) return null;
  const ln = clamp(S.vx / 62, -0.95, 0.95), hump = (x, c, w) => Math.max(0, 1 - ((x - c) / w) ** 2);
  if (W.on && W.i >= 0) { const s = clamp((S.time - W.on) / W.ts, 0, 1.4), great = P[W.i].kind === 'great'; return { lift: 0, ln: 0.6 * ln, cast: 1, trick: { absorb: s < 1 ? (great ? 0.95 : 0.85) * Math.sin(Math.PI * clamp(0.12 + 0.76 * s, 0, 1)) : 0.3, arms: 0, spread: great ? 0.7 * hump(s, 0.5, 0.6) : 0.2 } }; }
  if (W.hop && W.hop.bump && S.air > 0) { const q = clamp((S.time - W.hop.at) / W.hop.T, 0, 1); return { lift: 0, ln, cast: 1, trick: { ext: 0.6 * hump(q, 0.8, 0.4), absorb: 0.4 * hump(q, 0.1, 0.4), arms: 0, spread: 0.3 } }; }
  if (!(S.air > 0) && S.y > ROUND[0].y - 30) { const z = mogul(S.x, S.y), dz = (mogul(S.x, S.y + 3) - mogul(S.x, S.y - 3)) / 6, up = clamp(z / 8 + 0.9 * Math.max(0, dz), 0, 1); return { lift: 0, ln, cast: 1, trick: { absorb: 0.85 * up, ext: 0.4 * clamp(-1.6 * dz, 0, 1) * (1 - up), arms: 0 } }; }
  if (W.hop && S.air > 0) {
    const q = clamp(1 - S.air / W.hop.T, 0, 1);
    if (W.hop.big) return { lift: 0.8 * Math.sin(Math.PI * q), ln: ln * 0.7, cast: 1, trick: { ext: Math.max(0.9 * hump(q, 0, 0.16), 0.8 * hump(q, 0.97, 0.14)), tuck: 0.12, arms: 0, spread: ss(q / 0.12) * (1 - ss((q - 0.86) / 0.12)) } };
    if (W.hop.soft) return { lift: 0, ln, cast: 1, trick: { absorb: 0.4 * hump(q, 0.6, 0.5), spread: 0.6 * hump(q, 0.5, 0.6), arms: 0 } };
    return { lift: 0.35 * Math.sin(Math.PI * q), ln, cast: 1, trick: { ext: Math.max(0.9 * hump(q, 0, 0.26), 0.75 * hump(q, 0.95, 0.26)), tuck: 0.7 * hump(q, 0.46, 0.34), arms: 0, spread: 0.45 * hump(q, 0.5, 0.45) } };
  }
  return null;
}
