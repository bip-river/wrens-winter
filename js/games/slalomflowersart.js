import { draws } from './slalomluck.js';
import { keep } from './slalompalette.js';
import { snowGlints } from './slalomglints.js';
import { play, loopAt } from '../core/sfx.js';
import { lean } from './slalomdepth.js';
import { openPictures } from './slalompictures.js';
import { bell } from './slalomsong.js';
import { PICS, GATES, LAY as G } from './slalomflowerslay.js';
import { bentAt } from './slalomimpact.js';
import { FIRS, KNOLLS, PATCH, halfOf, onSnow } from './slalomflowers.js';
import { FLAT, Solids, goes, wayRound } from './slalomsolid.js';
import { RISE, brookAt, fir, isUp, seat, sinks, slab } from './slalomflowershigh.js';
import { resting, restPics } from './slalomrest.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const snd = f => { try { f(); } catch {  } };
const SUN = G.sun, SHADE = 'rgb(30,48,58)';

const MADE = new Map(), once = (key, f) => { let v = MADE.get(key); if (!v) MADE.set(key, v = f()); return v; };
resting(() => restPics(MADE));
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const soft = name => (typeof document === 'undefined' ? null : once(name, () => keep(() => {
  const c = canvas(64, 64), q = c.getContext('2d'), [r, g, b] = { snow: [255, 252, 246], shade: [30, 48, 58] }[name], f = q.createRadialGradient(32, 32, 0, 32, 32, 32);
  f.addColorStop(0, `rgba(${r},${g},${b},.95)`); f.addColorStop(0.5, `rgba(${r},${g},${b},.5)`); f.addColorStop(1, `rgba(${r},${g},${b},0)`); q.fillStyle = f; q.fillRect(0, 0, 64, 64); return c;
}, null, [])));
const shade = s => s && once(s.im, () => keep(() => { const c = canvas(Math.ceil(s.im.width / 4), Math.ceil(s.im.height / 4)), q = c.getContext('2d'); q.drawImage(s.im, 0, 0, c.width, c.height); q.globalCompositeOperation = 'source-in'; q.fillStyle = SHADE; q.fillRect(0, 0, c.width, c.height); return c; }, null, []));

const SIZES = [1.12, 1, 0.9, 0.8, 0.7, 0.6, 0.5, 0.41, 0.33, 0.25, 0.18, 0.12, 0.06, 0];
function sizeOf(f) { let i = 0; while (i < SIZES.length - 2 && f < SIZES[i + 1]) i++; return [i, clamp((f - SIZES[i + 1]) / (SIZES[i] - SIZES[i + 1]), 0, 1)]; }
const pic = (A, i) => A.s['p' + String(i).padStart(2, '0')];
function drawPatch(g, A, f, u, cast = false, as = s => s) {
  const [i, q] = sizeOf(f), put = (s, a) => { if (!s || a < 0.02) return; g.globalAlpha *= a; g.drawImage(cast ? shade(s) : as(s).im, s.x * u, s.y * u, s.w * u, s.h * u); };
  if (cast) { put(pic(A, q > 0.5 ? i : i + 1), 1); return; }
  g.save(); put(pic(A, i + 1), 1); g.restore(); g.save(); put(pic(A, i), ss(q)); g.restore();
}
function lying(S, R) { const W = S.world, P = W.p, v = Math.max(20, P.v || 0), e = P.v > 8 && !S.ended ? 1 : 0; return { x: W.ride ? R.x - (S.x - P.x) : P.x - (P.vx || 0) * R.back, y: W.ride ? R.y - (S.y - P.y) : P.y - (P.v || 0) * R.back, turn: -0.55 * Math.atan2(P.vx || 0, v) + e * 0.008 * Math.sin(R.s * 7.3), jog: e * 0.09 * Math.sin(R.s * 11) }; }
const HIGH = 1.3, topOf = f => HIGH * ss(halfOf(f) / 7), thickOf = f => (isUp() ? 2.2 : 0.9) * ss(halfOf(f) / 7);

const KINDS = [['#ffd62e', '#ffe98a'], ['#8f63e6', '#b795f4'], ['#ffffff', '#f7f1e2'], ['#ff7a26', '#f8a02c']];
const streamAt = x => { const q = clamp((x + 5) / 5, 0, G.stream.length - 1.001), i = Math.floor(q); return [lerp(G.stream[i][0], G.stream[i + 1][0], q - i), lerp(G.stream[i][1], G.stream[i + 1][1], q - i)]; };
const CLUMPS = (() => {
  const o = [], flags = [...G.a, ...G.b, ...G.c, ...G.e, ...G.f, ...G.g].flatMap(([x, w, y]) => [[x - w / 2, y], [x + w / 2, y]]), stand = [...FIRS.map(t => [t[0], t[1]]), ...G.bits, ...G.watch, ...G.stops.map(s => [s[0], s[1]])];
  for (let j = 0, y = 262; y < G.len - 14; j++, y += 9.5 - 4 * ss((y - 2080) / 120)) {
    const x = 6 + 88 * hash(j * 3.7 + 1), Y = y + 5 * hash(j * 5.1); if ([-3.5, 0, 3.5].some(d => onSnow(x + d, Y) || onSnow(x + d, Y - 4))) continue;
    if (flags.some(f => Math.abs(f[0] - x) < 4.5 && Math.abs(f[1] - Y) < 8) || stand.some(s => Math.hypot(s[0] - x, s[1] - Y) < 9)) continue;
    const [m, w] = streamAt(x); if (Math.abs(Y - m) < w + 3.5) continue;
    const near = Math.floor(hash(Math.floor(Y / 70) * 9.1 + (x > 50 ? 4 : 0)) * 4), kind = hash(j * 8.3) < 0.7 ? near : Math.floor(hash(j * 6.7) * 4);
    o.push([x, Y, kind * 2 + (hash(j * 2.3) < 0.5 ? 0 : 1), 0.85 + 0.35 * hash(j * 4.9)]);
  }
  return o;
})();
const BLUES = [[33, 250], [72, 420], [25, 520], [62, 690], [30, 836], [70, 940], [30, 1060], [66, 1180], [55, 1330], [68, 1480], [32, 1575], [66, 1725], [34, 1772], [60, 1850], [30, 1960], [70, 2050], [30, 2140], [66, 2200], [44, 2260]];

const fallTime = q => { let t = (q.z + q.up / 3) / q.vf; for (let i = 0; i < 3; i++) t = (q.z + q.up / 3 * (1 - Math.exp(-3 * t))) / q.vf; return t; };
const petal = q => { q.T = fallTime(q); return q; };
function petalAt(q, e) {
  const t = Math.min(e, q.T), d = (1 - Math.exp(-q.drag * t)) / q.drag, sway = Math.sin(t * 3.4 + q.w) * 0.9 * Math.min(1, t);
  return [q.x + q.vx * d + 1.5 * t + sway, q.y + q.vy * d + 0.4 * sway, e >= q.T ? 0 : Math.max(0, q.z + q.up / 3 * (1 - Math.exp(-3 * t)) - q.vf * t), e >= q.T ? q.w : t * (5 + 3 * Math.sin(q.w)) + q.w];
}
const INKS = [...KINDS.flat(), '#8fbf45', '#b9d66a'];
function drawPetals(g, L, sx, sy, u) {
  for (let c = 0; c < INKS.length; c++) {
    g.fillStyle = INKS[c]; g.beginPath(); let any = false;
    for (const [x, y, a, r, k, flat] of L) { if (k !== c) continue; any = true; const X = sx(x), Y = sy(y), q = r * u, w = q * (c > 7 ? 0.22 : flat ? 0.6 : 0.2 + 0.5 * Math.abs(Math.cos(a * 1.3))), ca = Math.cos(a), sa = Math.sin(a); g.moveTo(X + ca * q, Y + sa * q); g.quadraticCurveTo(X - sa * w * 1.6, Y + ca * w * 1.6, X - ca * q, Y - sa * q); g.quadraticCurveTo(X + sa * w * 1.6, Y - ca * w * 1.6, X + ca * q, Y + sa * q); }
    if (any) g.fill();
  }
}

const AT = { ru: 0, rk: 10, rw: 17, rs: 19, lu: 27, lk: 37, lw: 44, ls: 46, fu: 54, fl: 64, fw: 71, fk: 73 };
function drawMarmot(g, A, i, u, cast = false) {
  const s = A.s[cast ? 'marmotshade' : 'marmots']; if (!s) return;
  const w = s.im.width / 11, h = s.im.height / 7, c = i % 11, r = Math.floor(i / 11); g.drawImage(s.im, c * w, r * h, w, h, s.x * u, s.y * u, s.w * u, s.h * u);
}
const WHISTLE = 0.42;
const toward = (v, to, by) => v + clamp(to - v, -by, by);
const SHY = [1, 3], lookouts = r => G.watch.map((_, j) => (r ? { from: r.near(j === 0 ? 125 : 112, 16), to: SHY.includes(j) ? r.near(62, 12) : -75, shy: SHY.includes(j) } : { from: 125, to: -75 }));
function lookout(S, R, j, dt) {
  const q = (R.lookouts ||= lookouts(draws(S, 'marmots')))[j];
  const [x, y, side] = G.watch[j], m = R.watch[j], d = y - R.y, up = S.started && d < q.from && (d > q.to || (m.cry != null && R.t - m.cry < (q.shy ? WHISTLE : 0.7)) || (q.shy && d < -7)) && d > -75 ? 1 : 0; m.up = toward(m.up, up, dt * (up ? 2.8 : q.shy ? 2.6 : 1.6));
  const to = m.up < 0.95 ? 0 : clamp(Math.atan2(-d, Math.abs(R.x - x) + 4) / 1.1, -1, 1); m.look = toward(m.look, to, dt * 4);
  const n = side > 0 ? 'r' : 'l', e = m.cry == null ? 9 : R.t - m.cry; if (e < WHISTLE) return AT[n + 'w'] + (e < 0.06 || e > WHISTLE - 0.06 ? 0 : 1);
  return m.up < 0.98 ? AT[n + 'u'] + Math.round(9 * ss(m.up)) : AT[n + 'k'] + clamp(Math.round(3 + 3 * m.look * (side > 0 ? 1 : 1)), 0, 6);
}
let WAY = null;
const inWay = () => (WAY ||= new Solids([...FIRS.map(([x, y, , k = 1]) => [x, y, 1.5 * k]), ...[...G.a, ...G.b, ...G.c, ...G.e, ...G.f, ...G.g].flatMap(([x, w, y]) => [[x - w / 2, y, 0.6], [x + w / 2, y, 0.6]]), ...G.stream.slice(1).map(([y, w], i) => [i * 5 - 5, G.stream[i][0], i * 5, y, Math.max(w, G.stream[i][1]) / FLAT])]));
export function scamper(m, q, dt) {
  const vy = 22 * Math.exp(-2 * q), h = Math.atan2(m.side * 34, vy), L = inWay().near(m.y - 26, m.y + 26), to = wayRound(L, m.x, m.y, h, 16, 1.7, m.round || 0), v = Math.hypot(34, vy) * dt, [dx, dy] = goes([[m.x, m.y, 0.9]], Math.sin(to) * v, Math.cos(to) * v, L, dt);
  m.round = Math.abs(to - h) > 0.05 ? Math.sign(to - h) : 0; m.x += dx; m.y += dy; if (dt > 0) { m.vx = dx / dt; m.vy = dy / dt; }
}
function rider(S, R, dt) {
  const W = S.world, P = W.p, m = R.rider, h = halfOf(R.f), e = m.cry == null ? 9 : R.t - m.cry;
  if (P.st === 'gone' && !m.off) { m.off = R.t; m.x = R.px + (m.dx || 0); m.y = R.py + (m.dy || 0); m.side = R.px < 50 ? -1 : 1; }
  if (m.off) {
    const q = R.t - m.off, hop = q < 0.3; scamper(m, q, dt); m.z = hop ? 6 * (q / 0.3) * (1 - q / 0.3) : 0; m.i = AT[m.side > 0 ? 'rs' : 'ls'] + Math.floor(q * 15) % 8; return m;
  }
  const l = lying(S, R), out = Math.max(1.2, h * PATCH.long * (m.fore = toward(m.fore ?? 0.62, P.st === 'ride' ? 0.79 : 0.62, dt * 0.6))), c = m.at = toward(m.at, clamp(-P.vx / 40, -1, 1) * h * 0.16, dt * 3); m.dx = c * Math.cos(l.turn) - out * Math.sin(l.turn); m.dy = out * Math.cos(l.turn) + c * Math.sin(l.turn); m.z = topOf(R.f) * 0.85 + (P.st === 'ride' && W.hop ? W.up : 0);
  const moving = P.st === 'ride' || P.st === 'off' || P.st === 'lost', near = S.started && P.y - R.y < 60; m.up = toward(m.up, moving ? 1 : near ? 0.35 : 0, dt * (moving ? 5 : 1.5));
  m.tilt = toward(m.tilt, clamp(P.vx / 34, -1, 1), dt * 4);
  m.i = e < WHISTLE ? AT.fw + (e < 0.06 || e > WHISTLE - 0.06 ? 0 : 1) : m.up < 0.98 ? AT.fu + Math.round(9 * ss(m.up)) : m.scared != null && R.t - m.scared < 1.7 ? AT.fk + [0, 1, 2, 3, 2, 1][Math.floor((R.t - m.scared) * 7) % 6] : AT.fl + clamp(Math.round(3 + 3 * m.tilt), 0, 6);
  return m;
}

function riderAt(S, R) { const m = R.rider; if (m.off) return [m.x - (m.vx || 0) * R.back, m.y - (m.vy || 0) * R.back]; const l = lying(S, R); return [l.x + m.dx, l.y + m.dy + l.jog]; }

const RUNS = new WeakMap();
function runOf(S, o) {
  const t = (S.time || 0) + (o.stop ? o.stop.t : 0); let R = RUNS.get(S);
  if (!R || t < R.t - 0.05) RUNS.set(S, R = { t, dt: 0, n: 0, shown: -1, seen: S.world.ev.length, path: [], trail: [], skis: [], bits: [], thrown: [], f: S.world.f, px: S.world.p.x, py: S.world.p.y, bent: new Map(), flat: new Set(), met: new Set(), posts: new Map(), blues: BLUES.map(() => null), watch: G.watch.map(() => ({ up: 0, look: 0, cry: null })), rider: { at: 0, up: 0, tilt: 0, cry: null } });
  if (t !== R.t) { R.dt = Math.min(0.05, Math.max(0, t - R.t)); R.t = t; R.n++; }
  R.dx = o.stop ? o.stop.dx : 0; R.dy = o.stop ? o.stop.dy : 0; R.x = o.x + R.dx; R.y = o.y + R.dy; R.now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0; R.live = !!o.live; R.back = o.back || 0; R.s = t - R.back;
 
  return see(S, R);
}
const bit = (R, b, t) => R.bits.push({ ...b, at: t });
const puffs = (R, t, n, f, over = 0.05) => { for (let j = 0; j < n; j++) bit(R, f(Math.random(), Math.random(), j), t + over * Math.random()); };
const grains = (R, t, n, f) => puffs(R, t, n, (h, h2, j) => ({ ...f(h, h2, j), dot: true, r: 0.1 + 0.16 * Math.random(), life: 0.5 + 0.4 * h2, drag: 0.7, g: 60 }));
function bitAt(b, t) { const e = t - b.at, dr = b.drag ?? 1.6, q = (1 - Math.exp(-dr * e)) / dr, gr = b.g ?? 16; return [b.x + b.vx * q, b.y + b.vy * q, Math.max(0, b.z + b.vz * e - 0.5 * gr * e * e), e / b.life]; }
const inkAt = (x, y) => { let k = -1, d = 900; for (const c of CLUMPS) { const q = (c[0] - x) ** 2 + (c[1] - y) ** 2; if (q < d) { d = q; k = c[2] >> 1; } } return k < 0 ? 0 : k; };
function fling(R, n, x, y, f, grass = 0.35) { const k = inkAt(x, y); for (let j = 0; j < n; j++) { const h = Math.random(), h2 = Math.random(), h3 = Math.random(), c = Math.random() < grass ? 8 + Math.floor(1.99 * h2) : (Math.random() < 0.72 ? k : Math.floor(3.99 * h3)) * 2 + (h > 0.5 ? 1 : 0); R.thrown.push(petal({ at: R.t, x, y, z: 0.4, vx: 0, vy: 0, up: 16, vf: 8 + 6 * h2, w: 6.28 * h, r: 0.34 + 0.26 * h3, drag: 1.6, c, ...f(h, h2, h3) })); } }
function see(S, R) {
  if (R.shown === R.n) return R; R.shown = R.n; sinks(R, S);
  const W = S.world, E = W.ev, P = W.p, t = R.t, dt = R.dt, riding = W.ride !== 0, fast = Math.max(30, S.speed || 0), L = lying(S, R);
  R.f += (W.f - R.f) * Math.min(1, dt * 7); if (P.st !== 'gone') { R.px = L.x; R.py = L.y; } else R.f = Math.max(0, R.f - dt);
  if (R.seen > E.length) R.seen = 0;
  const h = halfOf(R.f), sliding = (P.st === 'ride' || P.st === 'off' || P.st === 'lost') && P.v > 6, aloft = riding && !!W.hop, moved = !R.trail.length || Math.abs(L.y - R.trail[R.trail.length - 1][1]) > 1.6;
  if (sliding && moved && P.st !== 'gone') { if (!R.trail.length) for (const q of [0.95, 0.8, 0.5, 0.2]) R.trail.push([G.last.x, G.last.y - q * h * PATCH.long, h * Math.sqrt(1 - q * q)]); R.trail.push([L.x, L.y, aloft ? 0 : h * 0.93]); if (R.trail.length > 900) R.trail.shift(); }
  if (dt > 0 && W.in && !(S.air > 0)) { const K = R.skis, a = K[K.length - 1]; if (!a || Math.abs(R.y - a[1]) > 0.8) K.push([R.x, R.y, !a || R.y - a[1] > 6 ? 1 : 0]); if (K.length > 900) K.shift(); }
  if (dt > 0) {
    for (let i = 0; i < CLUMPS.length; i++) {
      const c = CLUMPS[i], d = c[1] - R.y; if (R.flat.has(i) || (Math.abs(d) > 40 && Math.abs(c[1] - L.y) > 40)) continue;
      if (sliding && !aloft && Math.abs(c[1] - 1 - L.y) < h * PATCH.long * 0.9 && Math.abs(c[0] - L.x) < h * 0.95 + 1) { R.flat.add(i); fling(R, 16, c[0], c[1], (a, b, q) => ({ vx: (c[0] - L.x) * 2.2 + (a - 0.5) * 34, vy: P.v * (0.25 + 0.6 * b), up: 16 + 46 * q, z: 1 + 2 * b, c: Math.random() < 0.2 ? 8 : (c[2] >> 1) * 2 + (a > 0.5 ? 1 : 0) }), 0); if (R.live) snd(() => play('needles', { gain: 0.16, rate: 1.3 + 0.3 * Math.random() })); }
      else if (!(S.air > 0) && !(S.down > 0) && Math.abs(d) < 5 && Math.abs(c[0] - R.x) < (riding ? h + 5 : 6)) { const b = R.bent.get(i); if (!b || t - b[0] > 0.6) R.bent.set(i, [t, Math.sign(c[0] - R.x) || 1, clamp(1.3 - Math.abs(c[0] - R.x) / (riding ? h + 6 : 7), 0.2, 1)]); if (!b && !riding && Math.abs(c[0] - R.x) < 3.5) fling(R, 7, c[0], c[1], (a, b2, q) => ({ vx: (a - 0.5) * 30, vy: fast * (0.2 + 0.5 * b2), up: 12 + 30 * q, z: 1.5 }), 0.2); }
    }
    for (const q of S.gates) { if (Math.abs(q.y - L.y) > 45) continue; for (const i of [0, 1]) {
      const x = q.x + (i ? 0.5 : -0.5) * q.w, key = q.n * 2 + i, p = R.posts.get(key), d = (x - L.x) / (h * 0.96), reach = Math.abs(d) < 1 && !aloft && P.st !== 'gone' ? h * PATCH.long * Math.sqrt(1 - d * d) : 0;
      if (!p) { if (sliding && reach && q.y < L.y + reach + 4 && q.y > L.y - reach) { R.posts.set(key, { at: t, up: null }); if (R.live) snd(() => play('poletick', { gain: 0.5, rate: 0.8, pan: (x - 50) / 70 })); } } else if (p.up == null && q.y < L.y - reach - 0.4) p.up = t;
    } }
    BLUES.forEach((b, i) => { if (R.blues[i] == null && Math.abs(b[1] - R.y) < 24 && S.started) R.blues[i] = t; });
    if (sliding && !aloft && R.f > 0.02) {
      R.owe = (R.owe || 0) + dt * P.v * (0.35 + 0.05 * h) * (L.y > 2100 ? 1.8 : 1);
      for (; R.owe >= 1; R.owe--) { const a = (Math.random() - 0.5) * 2.4, x = L.x + Math.sin(a) * h, y = L.y + Math.cos(a) * h * PATCH.long * 0.95; fling(R, 1, x, y, (p, q, z) => ({ vx: Math.sin(a) * (10 + 20 * p) + P.vx * 0.6, vy: P.v * (0.55 + 0.5 * q), up: 5 + 26 * z * z })); }
      if (R.n % 2 === 0) { const sd = Math.random() < 0.5 ? -1 : 1; grains(R, t, 1, (a, b) => ({ low: true, x: L.x + sd * h * 0.95, y: L.y + (b - 0.3) * h, z: 0.3, vx: sd * (8 + 22 * a) + P.vx * 0.5, vy: P.v * 0.5, vz: 4 + 12 * b })); }
    } else if (W.in && !(S.air > 0) && !(S.down > 0) && !S.ended) { R.owe = (R.owe || 0) + dt * fast * 0.5; for (; R.owe >= 1; R.owe--) { const sd = Math.random() < 0.5 ? -1 : 1; fling(R, 1, R.x + sd * 1.2, R.y - 1.5, (p, q, z) => ({ low: true, vx: sd * (4 + 18 * p), vy: fast * 0.4 * q, up: 5 + 20 * z * z }), 0.72); } }
    if (R.thrown.length > 620) R.thrown.splice(0, R.thrown.length - 620);
    if (R.live) {
      const k = sliding && !aloft && !(S.ended && P.v < 4) ? clamp(P.v / 70, 0, 1) * (riding ? 0.55 : 0.3 * clamp(1 - Math.abs(L.y - R.y) / 90, 0, 1)) : W.in && !(S.air > 0) && !S.ended ? 0.6 : 0; if (k > 0.004 || R.hiss) snd(() => loopAt('barkbrush', k, riding ? 1700 : 3200, 0.12)); R.hiss = k > 0.004;
      const b = S.started && !S.ended ? clamp(1 - Math.abs(G.brook.y0 + 8 - R.y) / 170, 0, 1) ** 1.5 : 0; if (b > 0.004) snd(() => loopAt('brook', b, 1500 + 5000 * b, 0.4));
    }
  }
  G.watch.forEach((_, j) => { R.watch[j].i = lookout(S, R, j, dt); }); rider(S, R, dt);
  if (dt > 0) {
    for (const o of S.obs) { const at = o.bend ? o.bend.at : o.shook; if (at == null || R.met.has(o.i) || Math.abs(t - at) > 0.4) continue; R.met.add(o.i); const [x, y, , k] = FIRS[o.i], tall = o.young != null ? 9 : 17; fling(R, o.young != null ? 14 : 26, x, y, (p, q, z) => ({ x: x + (p - 0.5) * 9 * k, y: y - 0.5 + 2.5 * q, z: (2 + tall * z) * k, vx: (p - 0.5) * 16, vy: 4 + 12 * q, up: 5, vf: 9 + 6 * q, r: 0.2 + 0.2 * z, c: 8 + (q > 0.5 ? 1 : 0) }), 1); }
    const f = S.down > 0 ? S.fall : null, turf = (n, k) => fling(R, n, R.x, R.y, (p, q, z) => ({ x: R.x + (p - 0.5) * 3, vx: Math.cos(6.283 * p) * (8 + 22 * q) * k, vy: Math.sin(6.283 * p) * 12 * k + 22 * k, up: (10 + 34 * z) * k }), 0.6);
    if (f && !onSnow(R.x, R.y)) { if (R.fell !== f.at) turf(34, 1); else if (t - f.at < f.t) { R.owe = (R.owe || 0) + dt * 46 * (1 - (t - f.at) / f.t); for (; R.owe >= 1; R.owe--) turf(1, 0.8); } } if (f) R.fell = f.at;
    if (S.ended && !riding && !R.cut && t - (S.time || 0) > 0 && !onSnow(R.x, R.y)) { R.cut = 1; turf(30, 0.9); }
  }
  const X = (R.x - 50) / 70, cry = (m, rate, gain, pan) => { m.cry = t; if (R.live) snd(() => play('marmot', { gain, rate, pan })); };
  const burst = (x, y, n, big) => { puffs(R, t, n, (a, b, j) => { const q = 6.283 * a, v = (14 + 34 * b) * big; return { low: j % 4 > 0, x: x + Math.cos(q) * 2.4, y: y + Math.sin(q) * 1.7, z: 0.3, vx: Math.cos(q) * v, vy: Math.sin(q) * v * 0.7 + 24, vz: 14 * b, r: (0.7 + 1.6 * b) * big, life: 0.5 + 0.5 * a, drag: 2.6 }; }); grains(R, t, n, (a, b) => { const q = 6.283 * a; return { x: x + Math.cos(q) * 2.6, y: y + Math.sin(q) * 1.8, z: 0.3, vx: Math.cos(q) * (18 + 30 * b) * big, vy: Math.sin(q) * (12 + 20 * b) * big + 24, vz: (12 + 24 * b) * big }; }); };
  for (; R.seen < E.length; R.seen++) {
    const [at, k, a, b, c, d] = E[R.seen]; if (at > t) break; if (t - at > 1.5) continue;
    const go = f => { if (R.live) snd(f); };
    if (k === 'whistle') cry(R.watch[a], 0.96 + 0.05 * a, 1, clamp((G.watch[a][0] - 50) / 45, -0.7, 0.7));
    else if (k === 'leap') { puffs(R, t, 14, (h1, h2, j) => { const sd = j % 2 ? 1 : -1; return { low: true, x: R.x + sd * (0.8 + 2 * h1), y: R.y - 1 + 2 * h2, z: 0, vx: sd * (6 + 20 * h1), vy: 4 + 22 * h2, vz: 4 + 12 * h2, r: 0.4 + 0.9 * h2, life: 0.4 + 0.4 * h1, g: 34 }; }); go(() => { play('silk', { gain: b ? 1 : 0.7, rate: 1.0, lp: 3400 }); if (b && a !== 'brook') bell(1 + a, { vel: 0.42 }); }); }
    else if (k === 'land') { burst(a, b, 26, 0.9); go(() => { play('land', { gain: 0.75, rate: 1 }); play('snowfall', { gain: 0.55, delay: 0.08, rate: 1.1 }); if (!bell(2 + c, { vel: 0.5 })) play('medal', { gain: 0.2, rate: 0.7 * 2 ** ([0, 2, 4, 7, 9][c] / 12), lp: 4600 }); if (d) bell(4 + c, { vel: 0.4, after: 0.08 }); }); }
    else if (k === 'swish' || k === 'down') { const wet = k === 'swish' || !c; if (wet) fling(R, 40, a, b, (p, q, z) => ({ vx: Math.cos(6.283 * p) * (10 + 26 * q), vy: Math.sin(6.283 * p) * 14 + 34, up: 14 + 44 * z }), 0.5); else { burst(a, b, 24, 1); fling(R, 46, L.x, L.y, (p, q, z) => ({ x: L.x + Math.cos(6.283 * p) * h, y: L.y + Math.sin(6.283 * p) * h * 1.3, vx: Math.cos(6.283 * p) * (20 + 34 * q), vy: Math.sin(6.283 * p) * 20 + 34, up: 14 + 54 * z }), 0.35); } go(() => { play('land', { gain: wet ? 0.5 : 0.8, rate: wet ? 0.8 : 0.75 }); play('needles', { gain: 0.7, rate: 0.9 }); if (!wet) { [0, 2, 4].forEach((s, i) => bell(5 + s, { vel: 0.5, after: 0.07 * i })); } }); }
    else if (k === 'grass') go(() => play('needles', { gain: 0.45, rate: 1.05 }));
    else if (k === 'on') { burst(a, b, 40, 1.15); R.rider.scared = t; cry(R.rider, 1.06, 0.8, X); R.shook = t; go(() => { play('land', { gain: 1, rate: 0.72 }); play('snowfall', { gain: 1, delay: 0.1, rate: 0.75 }); play('silk', { gain: 0.9, delay: 0.16, rate: 0.6, lp: 1800 }); [0, 2, 4, 7].forEach((s, i) => bell(3 + s, { vel: 0.58 - 0.04 * i, after: 0.09 * i })); }); }
    else if (k === 'off') { R.rider.scared = t; go(() => { play('silk', { gain: 0.7, rate: 0.6, lp: 1600 }); play('snowfall', { gain: 0.7, rate: 0.8 }); }); }
    else if (k === 'bit') { const q = G.bits[a], sd = Math.sign(q[0] - L.x) || 1; puffs(R, t, 20, (h1, h2) => ({ x: q[0] - sd * 3 * h1, y: q[1] + (h2 - 0.5) * 6, z: 0.4, vx: -sd * (10 + 24 * h1), vy: fast * (0.5 + 0.4 * h2), vz: 6 + 20 * h2, r: 0.5 + 1.1 * h1, life: 0.45 + 0.45 * h2, g: 40 }), 0.12); go(() => { play('plop2', { gain: 0.8, rate: 0.9 }); play('snowfall', { gain: 0.7, rate: 1.15 }); if (!bell(2 + b, { vel: 0.56 })) play('medal', { gain: 0.24, rate: 0.7 * 2 ** ([0, 2, 4, 7, 9, 12, 14][Math.min(6, b - 1)] / 12), lp: 4600 }); bell(4 + b, { vel: 0.44, after: 0.08 }); }); }
    else if (k === 'over') { fling(R, 26, L.x, L.y + h, (p, q, z) => ({ x: L.x + (p - 0.5) * 2 * h, vx: (p - 0.5) * 40, vy: fast * (0.5 + 0.5 * q), up: 16 + 50 * z }), 0.3); go(() => { play('mist', { gain: 0.6, rate: 1.4 }); bell(6, { vel: 0.4 }); }); }
    else if (k === 'corner') { burst(L.x + a * h * 0.7, L.y + h * 0.6, 18, 0.9); cry(R.rider, 1.12, 0.6, X); go(() => { play('ice', { gain: 0.6, rate: 0.9 }); play('splash1', { gain: 0.5, delay: 0.05 }); }); }
    else if (k === 'bump') { const q = FIRS[a]; R.shake = { j: a, t }; burst(lerp(L.x, q[0], 0.6), lerp(L.y, q[1], 0.6), 22, 1); cry(R.rider, 1.12, 0.6, X); go(() => { play('trunk2', { gain: 0.6 }); play('needles', { gain: 0.8 }); play('snowfall', { gain: 0.6, delay: 0.1 }); }); }
    else if (k === 'melt') { grains(R, t, 26, (p, q) => { const r = 6.283 * p; return { x: a + Math.cos(r) * 2, y: b + Math.sin(r) * 2, z: 0.3, vx: Math.cos(r) * (8 + 18 * q), vy: fast * 0.6 + Math.sin(r) * 10, vz: 6 + 14 * q }; }); go(() => { play('splash1', { gain: 0.45, rate: 1.15 }); play('needles', { gain: 0.5, delay: 0.08 }); [4, 2, 0].forEach((s, i) => bell(2 + s, { vel: 0.4 - 0.05 * i, after: 0.12 * i })); }); }
  }
  if (S.ended && !R.home) { R.home = t; if (riding && t - (S.time || 0) < 1) { fling(R, 150, R.x, R.y, (p, q, z) => ({ x: 50 + (p - 0.5) * 76, y: R.y + 6 + 40 * q, vx: (z - 0.5) * 30, vy: 20 * q, up: 40 + 120 * z, vf: 9 + 6 * p, drag: 1.2 }), 0); if (R.live) snd(() => { [0, 2, 4, 7, 9].forEach((s, i) => bell(3 + s, { vel: 0.6 - 0.05 * i, after: 0.08 * i })); }); } }
  if (R.bits.length > 420) R.bits.splice(0, R.bits.length - 420);
  return R;
}

const strip = (g, P, sx, sy, top, bottom, k) => {
  let run = [];
  const flush = () => { if (run.length > 1) { g.moveTo(sx(run[0][0] - run[0][2] * k), sy(run[0][1])); for (const p of run) g.lineTo(sx(p[0] - p[2] * k), sy(p[1])); for (let i = run.length - 1; i >= 0; i--) g.lineTo(sx(run[i][0] + run[i][2] * k), sy(run[i][1])); g.closePath(); } run = []; };
  for (const p of P) { if (p[1] < top - 4 || p[1] > bottom + 4) { if (run.length) { run.push(p); flush(); } continue; } if (!(p[2] > 0)) { flush(); continue; } run.push(p); }
  flush();
};
export function ground(g, S, o, top, bottom, sx, sy, u) {
  const R = runOf(S, o), W = S.world, A = openPictures(PICS), P = W.p, J = soft('shade');
  snowGlints(g, A, R.now, sx, sy, u, top, bottom);
  if (G.brook.y0 - 14 < bottom && G.brook.y1 + 14 > top) keep(() => {
    g.save(); g.fillStyle = '#fbffff';
    for (let i = 0; i < 90; i++) { const h = hash(i * 3.1), h2 = hash(i * 7.7), v = 13 + 12 * h * (1 - h2 * h2), x = (h2 * 977 + R.now * v) % 126 - 13, q = (hash(i * 5.3) - 0.5) * 1.5, [m, w] = streamAt(x), y0 = m + q * w + 0.3 * Math.sin(x * 0.9 + i), [X, y] = brookAt(x, y0), l = 0.6 + 1.5 * h; g.globalAlpha = 0.62 * Math.sin(Math.PI * clamp((x + 13) / 126, 0, 1)) ** 0.3 * (0.45 + 0.55 * Math.sin(R.now * 3 + i * 1.7) ** 2); g.beginPath(); g.ellipse(sx(X), sy(y), l * u, (0.09 + 0.14 * hash(i * 9.1)) * u, 0.12 * Math.sin(x * 0.2 + i), 0, 7); g.fill(); }
    g.restore();
  }, null, []);
  keep(() => {
    g.save(); g.globalCompositeOperation = 'multiply';
    if (R.trail.length) for (const [k, c] of [[1.03, 'rgba(216,222,176,.5)'], [0.95, 'rgba(214,220,170,.55)'], [0.8, 'rgba(220,226,180,.5)']]) { g.fillStyle = c; g.beginPath(); strip(g, R.trail, sx, sy, top, bottom, k); g.fill(); }
    if (R.skis.length) { g.strokeStyle = 'rgba(70,88,34,.6)'; g.lineWidth = 0.55 * u; g.lineCap = g.lineJoin = 'round'; for (const d of [-0.9, 0.9]) { g.beginPath(); for (const [x, y, first] of R.skis) { if (y < top - 4 || y > bottom + 4) continue; const [X, Y] = seat(x + d, y); if (first) g.moveTo(sx(X), sy(Y)); else g.lineTo(sx(X), sy(Y)); } g.stroke(); } }
    g.restore();
    G.bits.forEach(([x, y], j) => {
      if (y < top - 14 || y > bottom + 14) return; const s = A.s['b' + j % 3], at = W.got[j], e = at == null ? 0 : clamp((R.s - at) / 0.42, 0, 1); if (!s || e >= 1) return;
      const L = lying(S, R), q = ss(e), h = halfOf(R.f), sd = Math.sign(x - L.x) || 1, X = lerp(x, L.x + sd * h * 0.7, q), Y = lerp(y, L.y + h * 0.3, q), k = 1 - 0.5 * q; g.save(); g.translate(sx(X), sy(Y));
      g.save(); g.globalAlpha = 0.5 * (1 - q); g.drawImage(shade(s), (s.x + 0.7) * u, (s.y + 0.6) * u, s.w * u, s.h * u); g.restore(); g.globalAlpha = 1 - ss((e - 0.7) / 0.3); slab(g, 1.5 * (1 - q), u, u * (o.dpr || 2), 0, (h2, as) => h2.drawImage(as(s).im, s.x * k * u, s.y * k * u, s.w * k * u, s.h * k * u)); g.restore();
    });
    const L = []; for (const q of R.thrown) { const e = R.s - q.at; if (e >= q.T) { const [x, y, , a] = petalAt(q, e); if (y > top - 5 && y < bottom + 5) { const [X, Y] = seat(x, y); L.push([X, Y, a, q.r, q.c, 1]); } } } if (L.length) drawPetals(g, L, sx, sy, u);
    if (J) { g.globalAlpha = 0.34; for (let i = 0; i < CLUMPS.length; i++) { const c = CLUMPS[i]; if (c[1] > top - 6 && c[1] < bottom + 6 && !R.flat.has(i)) { const [X, Y] = seat(c[0], c[1]); g.drawImage(J, sx(X - 2.2), sy(Y - 1.1), 6.4 * u, 3.6 * u); } } g.globalAlpha = 1; }
    lain(g, S, R, A, sx, sy, u);
    const up = W.ride && W.hop ? W.up : 0, l = lying(S, R), H = halfOf(R.f) * 2;
    if (R.f > 0.004 && l.y > top - H && l.y < bottom + H + 10) {
      const z = up + thickOf(R.f), [px, py] = seat(l.x, l.y); g.save(); g.translate(sx(px + SUN[0] * z), sy(py + SUN[1] * z)); g.rotate(l.turn); g.globalAlpha = up > 0 ? 0.42 : 0.55; g.imageSmoothingEnabled = true; drawPatch(g, A, R.f, u, true); g.restore();
      if (!up) { g.save(); g.translate(sx(px), sy(py + l.jog)); slab(g, thickOf(R.f), u, u * (o.dpr || 2), l.turn, (h, as) => drawPatch(h, A, R.f, u, false, as)); g.restore(); }
    }
    g.globalAlpha = 0.5; G.watch.forEach(([x, y], j) => { if (y < top - 8 || y > bottom + 8) return; const [X, Y] = seat(x, y); g.save(); g.translate(sx(X), sy(Y)); drawMarmot(g, A, R.watch[j].i, u, true); g.restore(); });
    const m = R.rider, [mx, my] = riderAt(S, R); if (m.i != null && my > top - 8 && my < bottom + 8) { const f = m.z * (m.off || up ? 1 : 0); g.save(); g.translate(sx(mx + SUN[0] * f), sy(my + SUN[1] * f - (m.off || up ? 0 : m.z))); drawMarmot(g, A, m.i, u, true); g.restore(); }
    g.globalAlpha = 1;
  }, null, []);
  if (J) keep(() => { g.save(); for (const b of R.bits) { if (b.dot) continue; const [x, y, z, p] = bitAt(b, R.s); if (p <= 0 || p >= 1 || z < 1 || y < top || y > bottom) continue; const r = b.r * (1.1 + p) * u; g.globalAlpha = 0.24 * (1 - p) * Math.min(1, z / 5); g.drawImage(J, sx(x + z * SUN[0] * 0.5) - r, sy(y + z * SUN[1] * 0.5) - 0.6 * r, 2 * r, 1.2 * r); } g.restore(); }, null, []);
}

const SLOPE = 1.25, SLICES = 16, BENT = 2.4;
function drawBent(g, s, u, k, a, dx) {
  if (!s) return; const im = s.im, px = im.height / s.h, foot = 1.6, tall = -s.y - foot, d = tall / SLICES, low = s.y + tall;
  g.drawImage(im, 0, (low - s.y) * px, im.width, im.height - (low - s.y) * px, s.x * k * u, low * k * u, s.w * k * u, (s.h - tall) * k * u);
  let x = 0, y = low;
  for (let i = 0; i < SLICES; i++) {
    const b = a * (0.62 + 0.5 * (i + 0.5) / SLICES), go = d * (SLOPE * Math.sin(b) * (1 - 0.35 * Math.abs(dx)) - Math.cos(b)), mid = y + go / 2, h = Math.max(Math.abs(go), 0.45 * d) + 0.5 / (k * u); x += dx * SLOPE * Math.sin(b) * d; y += go;
    g.save(); g.translate(x * k * u, mid * k * u); if (go > 0) g.scale(1, -1); g.drawImage(im, 0, (low - (i + 1) * d - s.y) * px, im.width, d * px, s.x * k * u, -h / 2 * k * u, s.w * k * u, h * k * u); g.restore();
  }
}
const FAR = G.wood.filter(q => !FIRS.includes(q));
const drawSpr = (g, s, u, k) => s && g.drawImage(s.im, s.x * k * u, s.y * k * u, s.w * k * u, s.h * k * u);
export function things(S, o, u, sx, sy, top, bottom, w, h) {
  const R = runOf(S, o), W = S.world, A = openPictures(PICS), out = [], live = !o.calm, t = R.now, up = W.ride && W.hop ? W.up : 0;
  const met = []; for (const q of S.obs) if (q.i != null) met[q.i] = q;
  const tree = ([x, y, v, k], j) => {
    if (y < top - 6 || y > bottom + 44) return;
    const q = met[j], B = q && q.bend, since = B ? R.s - B.at : 9, down = S.down > 0 && S.fall && S.fall.o && S.fall.o.i === j, e = Math.min(R.shake && R.shake.j === j ? R.s - R.shake.t : 9, q && q.shook != null && R.s >= q.shook ? R.s - q.shook : 9);
    out.push({ y: down || since < 0.7 ? Math.min(y, R.y - 0.05) : y, real: g => {
      const [X, Y] = seat(x, y), sway = live ? 0.010 * Math.sin(t * 1.1 + x * 0.3 + y * 0.05) + (e < 2 ? 0.05 * Math.exp(-3 * e) * Math.sin(e * 20) : 0) : 0; g.translate(sx(X), sy(Y));
      if (live && since < BENT) { lean(g, sx(X), sy(Y), w, h); drawBent(g, A.s['t' + v], u, k, bentAt(B, Math.max(0, since)), B.dx); return; }
      if (!isUp()) { if (live) lean(g, sx(x), sy(y), w, h); g.transform(1, 0, sway, 1, 0, 0); drawSpr(g, A.s['t' + v], u, k); return; }
      g.transform(1, 0, sway, 1, 0, 0); g.translate(-sx(X), -sy(Y)); fir(g, A.s['t' + v], x, y, k, S, R, j, sx, sy, u);
    } });
  };
  FIRS.forEach(tree); FAR.forEach((q, j) => tree(q, 1000 + j));
  for (let i = 0; i < CLUMPS.length; i++) {
    const [x, y, v, k] = CLUMPS[i]; if (y < top - 2 || y > bottom + 8 || R.flat.has(i)) continue;
    const b = R.bent.get(i), e = b ? R.s - b[0] : 9, push = b && e < 2.5 ? b[1] * b[2] * 0.95 * Math.min(1, e / 0.07) * Math.exp(-2.4 * e) * Math.cos(6.5 * Math.max(0, e - 0.07)) : 0;
    out.push({ y, real: g => { const [X, Y] = seat(x, y); g.translate(sx(X), sy(Y)); if (isUp()) lean(g, sx(X), sy(Y), w, h); g.transform(1, 0, -push - (live ? 0.055 * Math.sin(t * 1.5 + x * 0.21 + y * 0.09) + 0.03 * Math.sin(t * 3.7 + i) : 0), 1 - 0.3 * Math.abs(push), 0, 0); drawSpr(g, A.s['c' + v], u, k); } });
  }
  G.watch.forEach(([x, y], j) => { if (y < top - 3 || y > bottom + 8) return; out.push({ y: y + 0.3, real: g => { const [X, Y, k] = seat(x, y); g.translate(sx(X), sy(Y)); g.scale(k, k); drawMarmot(g, A, R.watch[j].i, u); } }); });
  const m = R.rider, [mx, my] = riderAt(S, R), her = R.y + over(S); if (m.i != null && my > top - 6 && my < bottom + 10) out.push({ y: up ? her + 0.02 : my, real: g => { g.translate(sx(mx), sy(my - m.z)); drawMarmot(g, A, m.i, u); } });
  if (up) { const l = lying(S, R); out.push({ y: her - 0.04, real: g => { g.translate(sx(l.x), sy(l.y - up)); g.rotate(l.turn); drawPatch(g, A, R.f, u); } }); }
  out.push({ y: her - 0.03, real: g => keep(() => { const J = soft('shade'); if (W.ride && J) { g.globalAlpha = 0.4; g.drawImage(J, sx(R.x + 0.6) - 3 * u, sy(R.y - up - topOf(R.f) + 0.6) - 1.8 * u, 6 * u, 3.6 * u); g.globalAlpha = 1; } drawBits(g, R, true, sx, sy, u, top, bottom); const f = flying(R, true); if (f.length) drawPetals(g, f, sx, sy, u); }, null, []) });
  return out;
}

function drawBits(g, R, low, sx, sy, u, top, bottom) {
  const I = soft('snow'); if (!I) return; const dots = [];
  for (const b of R.bits) {
    if (!!b.low !== low) continue; const [x0, y0, z, p] = bitAt(b, R.s); if (p >= 1 || p <= 0) continue; const [x, Y] = seat(x0, y0, z); if (Y < top - 5 || Y > bottom + 5) continue;
    if (b.dot) { if (z > 0.05 || p < 0.1) dots.push([x, Y, b.r * (1 - 0.6 * p)]); continue; }
    const e = R.s - b.at, r = b.r * (0.35 + 0.65 * ss(e / 0.14)) * (1 + 1.5 * p); g.globalAlpha = 0.72 * (1 - p) * ss(e / 0.07); g.drawImage(I, sx(x) - r * u, sy(Y) - r * u, 2 * r * u, 2 * r * u);
  }
  g.globalAlpha = 1; if (dots.length) { g.fillStyle = '#fdffff'; g.beginPath(); for (const [x, y, r] of dots) { g.moveTo(sx(x) + r * u, sy(y)); g.arc(sx(x), sy(y), r * u, 0, 7); } g.fill(); }
}
const flying = (R, low) => R.thrown.flatMap(q => { const e = R.s - q.at; if (!!q.low !== low || e < 0 || e >= q.T) return []; const [x, y, z, a] = petalAt(q, e), [X, Y] = seat(x, y, z); return [[X, Y, a, q.r, q.c]]; });
function drawBlue(g, x, y, open, turn, u) { const r = 0.62 * u; g.save(); g.translate(x, y); g.rotate(turn); for (const sd of [-1, 1]) { g.save(); g.scale(sd * Math.max(0.12, open), 1); g.fillStyle = '#5b83ee'; g.beginPath(); g.ellipse(0.62 * r, -0.30 * r, 0.62 * r, 0.52 * r, -0.5, 0, 7); g.fill(); g.fillStyle = '#7da0f8'; g.beginPath(); g.ellipse(0.48 * r, 0.38 * r, 0.44 * r, 0.40 * r, 0.5, 0, 7); g.fill(); g.restore(); } g.fillStyle = '#2a2a3a'; g.fillRect(-0.08 * r, -0.5 * r, 0.16 * r, r); g.restore(); }
export function air(g, S, o, u, sx, sy, top, bottom, under = false) {
  if (under) return;
  const R = runOf(S, o), t = R.now;
  keep(() => {
    BLUES.forEach(([bx, by], i) => { if (by < top - 60 || by > bottom + 20) return; for (let j = 0; j < 5; j++) {
      const h = hash(i * 17 + j * 3.3), h2 = hash(i * 5.7 + j * 9.1), x0 = bx + (h - 0.5) * 9, y0 = by + (h2 - 0.5) * 7, e = R.blues[i] == null ? -1 : R.s - R.blues[i] - 0.12 * j;
      if (e <= 0) { const q = Math.sin(t * (1.4 + h) + 7 * h2), [X, Y] = seat(x0, y0, 1); drawBlue(g, sx(X), sy(Y), 0.25 + 0.75 * q * q, 6.28 * h, u); continue; } if (e > 5) continue;
      const a = 6.28 * h + 1.3 * Math.sin(e * (1.6 + h2)), z = 9 * ss(e / 1.6) + 2 * Math.sin(e * 5 + 6 * h2), x = x0 + Math.cos(6.28 * h) * 9 * e ** 0.8 + 2.2 * Math.sin(e * 3.1 + 6 * h2), [X, Y] = seat(x, y0 + 16 * e ** 0.85 * (0.5 + h2), z); g.globalAlpha = 1 - ss((e - 4) / 1); drawBlue(g, sx(X), sy(Y), Math.abs(Math.sin(e * 19 + 5 * h)), a, u); g.globalAlpha = 1;
    } });
    drawBits(g, R, false, sx, sy, u, top, bottom); drawPetals(g, flying(R, false), sx, sy, u);
    const rush = clamp((S.sling || 0) / 0.2, 0, 1) * (S.down > 0 || S.ended ? 0 : 1);
    if (rush > 0.08) { g.lineCap = 'round'; g.strokeStyle = '#fffef4'; const Y = R.y - (S.world.up || 0); for (let j = 0; j < 12; j++) { const h = hash(j * 4.3), c = (R.s * (2.2 + h) + h * 7) % 1, x = R.x + (j % 2 ? 1 : -1) * (4.5 + 15 * hash(j * 2.9)), y = Y + 32 - 80 * c, l = 6 + 10 * h; g.globalAlpha = 0.34 * rush * Math.sin(Math.PI * c); g.lineWidth = (0.2 + 0.3 * h) * u; g.beginPath(); g.moveTo(sx(x), sy(y)); g.lineTo(sx(x + (R.x - x) * 0.05), sy(y - l)); g.stroke(); } g.globalAlpha = 1; }
  }, null, []);
}

const OVER = { down: 0.1, up: 0.15 };
export { RISE };
export const FEEL = { high: KNOLLS, gain: 3, hop: 3.5, thump: 10, fall: 120, level: S => !!(S.world.ride || S.world.hop || S.world.in) || S.y > 640 };
export const rise = (S, o) => ({ nought: runOf(S, o).low || 0 });
export function bends(S, q, i) {
  const R = RUNS.get(S), p = R && R.posts.get(q.n * 2 + i); if (!p) return null;
  const e = R.s - p.at, f = p.up == null ? -1 : R.s - p.up - OVER.up; if (f < 0) return e > OVER.down ? { gone: true } : { ax: 0, ay: 1.45 * ss(e / OVER.down) };
  return f > 2 ? null : { ax: 0.1 * Math.exp(-3 * f) * Math.sin(11 * f), ay: 1.4 * Math.exp(-4.5 * f) * Math.cos(13 * f) };
}
function lain(g, S, R, A, sx, sy, u) {
  const s = A.s.gates; if (!s || !R.posts.size) return;
  for (const q of S.gates) for (const i of [0, 1]) {
    const p = R.posts.get(q.n * 2 + i); if (!p || R.s - p.at <= OVER.down || (p.up != null && R.s - p.up >= OVER.up)) continue;
    g.save(); g.translate(sx(q.x + (i ? 0.5 : -0.5) * q.w), sy(q.y)); g.rotate(Math.PI); g.scale(1, 0.87); for (const n of [i, 16 + (i * 11 + Math.floor((R.s - p.at) * 24)) % 48]) { const [x, y, w, h, a, b] = GATES.s[n]; g.drawImage(s.im, x, y, w, h, a * u, b * u, w / GATES.p * u, h / GATES.p * u); } g.restore();
  }
}
export const height = S => (S.air > 0 ? S.world.up || 0 : 0);
export const up = S => (S.air > 0 ? (S.world.up || 0) + (S.world.ride ? topOf(S.world.f) : 0) : 0);
export const carried = S => (S.world.ride && !(S.air > 0) ? topOf(S.world.f) : 0);
export const stands = S => !(S.air > 0);
export const over = S => (S.air > 0 && S.world.hop ? 14 : 0);
export const floor = S => (S.world.ride && S.air > 0 ? (S.world.up || 0) + topOf(S.world.f) : 0);
export const falls = () => SUN;
export const shadow = S => (S.world.ride || onSnow(S.x, S.y) ? 'rgba(86,104,160,.55)' : 'rgba(26,44,36,.5)');
export const green = S => !S.world.ride && !onSnow(S.x, S.y);
export const wet = S => !!(S.world.ride || S.world.in);
const HELD = new WeakMap(), REST = { lift: 0, ln: 0, cast: 1, trick: {} };
export function stance(S) {
  const want = holds(S), as = want ? want.as : '', t = S.time; let H = HELD.get(S); if (!H || t < H.t - 0.05) HELD.set(S, H = { as, at: -9, from: REST, now: REST, t });
  const ln = clamp(S.vx / 62, -0.95, 0.95); if (as !== H.as) { H.as = as; H.at = t; H.from = { ...H.now, ln: H.now === REST ? ln : H.now.ln }; } H.t = t;
  const k = ss((t - H.at) / (S.down > 0 ? 0.001 : 0.15)); if (!want && k >= 1) { H.now = REST; return null; }
  const to = want || { ...REST, ln }, trick = {}; for (const n of new Set([...Object.keys(H.from.trick), ...Object.keys(to.trick)])) trick[n] = lerp(H.from.trick[n] || 0, to.trick[n] || 0, k);
  return (H.now = { lift: lerp(H.from.lift, to.lift, k), ln: lerp(H.from.ln, to.ln, k), cast: 1, trick });
}
function holds(S) {
  const W = S.world, ln = clamp(S.vx / 62, -0.95, 0.95), hump = (x, c, w) => Math.max(0, 1 - ((x - c) / w) ** 2); if (S.down > 0) return null;
  if (W.hop && S.air > 0) { const q = clamp(1 - S.air / W.hop.T, 0, 1); return W.ride ? { as: 'fly', lift: 0, ln: 0.4 * ln, trick: { spread: 0.8 * hump(q, 0.5, 0.6), absorb: 0.5 + 0.35 * hump(q, 1, 0.25), arms: 0.4 } } : { as: 'hop', lift: 0.3 * Math.sin(Math.PI * q), ln: ln * 0.8, trick: { ext: Math.max(hump(q, 0, 0.25), 0.7 * hump(q, 0.94, 0.22)), tuck: 0.55 * hump(q, 0.42, 0.36), spread: 0.65 * hump(q, 0.55, 0.45) } }; }
  if (W.ride) { const e = S.time - W.ride, r = Math.max(1, halfOf(W.f)); return { as: 'on', lift: 0, ln: clamp(0.55 * ln + 0.2 * (W.c / r), -0.7, 0.7), trick: { spread: 0.42 * ss(e / 0.3) + 0.1 * Math.sin(e * 2.3), absorb: Math.max(0.85 * (1 - ss(e / 0.5)), 0.22 + 0.06 * Math.sin(e * 5) + clamp((1 - W.swell.top) * 1.8, -0.2, 0.2)) } }; }
  if (W.crouch) return { as: 'set', lift: 0, ln, trick: { absorb: 0.8 } };
  return null;
}
