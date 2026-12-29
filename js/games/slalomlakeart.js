import { keep } from './slalompalette.js';
import { play, loopAt } from '../core/sfx.js';
import { store } from '../core/store.js';
import { inLight, openPictures } from './slalompictures.js';
import { isUp, seenAt } from './slalomrise.js';
import { bell } from './slalomsong.js';
import { PICS, LAY as G } from './slalomlakelay.js';
import { PASS, FELL, SNOWS, START, SWING, hauled, isPass, landAt, rampAt, waterAt, windOf } from './slalomlake.js';
import { LINE, drawBar, drawKite, edgeOf, endsOf } from './slalomlakekite.js';
import { DOWN, NC, NR, NS, Silk, drawLines, drawSilk, drawTails, fall, rise, riseOf, shapeOf } from './slalomlakesilk.js';
import { breaking, drawIce } from './slalomlakebreak.js';
import { doorsteps, houses, iceWall, lit, ramps, water } from './slalomlakejumps.js';
import { RISE, nearerOn, seat, tree, withHer } from './slalomlakehigh.js';
import { burst, crack, cracks, drawSwans, duskOf, glows, lamps, moveSwans, nightAt, nightfall, stars, streamers, under } from './slalomlakelife.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const snd = f => { try { f(); } catch {  } };
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

const SOFT = {};
function soft(name) {
  if (SOFT[name] || typeof document === 'undefined') return SOFT[name];
  const c = canvas(64, 64), q = c.getContext('2d'), [r, g, b] = { snow: [255, 236, 242], ice: [206, 230, 248], gold: [255, 214, 130] }[name];
  keep(() => { const f = q.createRadialGradient(32, 32, 0, 32, 32, 32); f.addColorStop(0, `rgba(${r},${g},${b},.95)`); f.addColorStop(0.45, `rgba(${r},${g},${b},.5)`); f.addColorStop(1, `rgba(${r},${g},${b},0)`); q.fillStyle = f; q.fillRect(0, 0, 64, 64); }, null, []);
  return (SOFT[name] = c);
}
const dab = (g, im, x, y, rx, ry = rx) => im && g.drawImage(im, x - rx, y - ry, 2 * rx, 2 * ry);

const RUNS = new WeakMap();
function runOf(S, o) {
  const W = S.world, stop = o.stop || null, t = (S.time || 0) + (stop ? stop.t : 0), back = o.back || 0, d = t - back; let R = RUNS.get(S);
  if (!R || d < R.d - 0.2) RUNS.set(S, R = { d, dt: 0, n: 0, seen: W.ev.length, bits: [], due: {}, track: [], comb: [], cracks: [], shoal: [], tall: 216, z: 1, eye: 0, up: 0, lit: 0, side: 0, hang: 0, bar: { a: 0, e: 0.1, at: null } });
  const x = o.x + (stop ? stop.dx : 0), y = o.y + (stop ? stop.dy : 0); if (d === R.d && R.n && x === R.x && y === R.y) return R;
  R.dt = clamp(d - R.d, 0, 0.05); R.d = d; R.n++; R.x = x; R.y = y; R.live = !!o.live; R.calm = !!o.calm; R.wind = d + (o.idle || 0); R.back = back;
  const k = clamp(back * 60, 0, 1), was = W.was || [W.kx, W.ku, W.pow, W.kv, W.sag, W.up, W.hi], [kx, ku, , kv, sag, up, hi] = [W.kx, W.ku, W.pow, W.kv, W.sag, W.up, W.hi].map((v, i) => lerp(v, was[i], k));
  R.up = W.fly ? Math.max(0, W.up - W.vz * back - 20 * back * back) : up; R.kx = kx; R.ku = ku; R.kv = kv; R.sag = sag; R.hi = hi; nearerOn(R, rampAt(x, y), !!W.fly); R.lit += (W.pow - R.lit) * (1 - Math.exp(-R.dt * 7)); if (R.n < 3) R.lit = W.pow;
  const high = ss(R.up / 62); R.high = R.n < 3 ? high : R.high + (high - R.high) * (1 - Math.exp(-R.dt * 9)); R.stop = stop ? stop.t : null; R.idle = !S.started && o.idle != null ? o.idle : null; R.kite = kiteOf(S, R); R.kite.thin = R.thin = veil(S, R); stage(S, R); return see(S, R);
}
const soften = v => v / Math.sqrt(1 + v * v);
function kiteOf(S, R) {
  const W = S.world, low = W.st === 'fall' || W.st === 'wait', first = low || W.st === 'start' || (W.at.on > 0 && hauled(S, R.d) < START.up + 0.5), t0 = S.started && !low ? Math.max(0, hauled(S, R.d)) : 0, on = first ? ss((t0 - 1.1) / 0.8) : 1, loop = clamp((R.d - W.at.loop) / 0.75, 0, 1), turn = loop < 1 && W.at.loop > 0 ? 2 * Math.PI * ss(loop) * W.at.dir : 0, side = Math.abs(R.kx);
  const out = W.st === 'home' && !W.fly ? ss((R.y - G.fin + 190) / 170) : 0, a = (W.fell ? 1 : on) * (R.kx * lerp(SWING.far, 1.3, R.ku) + (turn ? 0.34 * Math.sin(turn) : 0)) + clamp((50 - R.x) / 70, -0.35, 0.35) * out;
  let e = 0.29 + 0.17 * side * side - 0.1 * R.sag; e = lerp(e, 1.34 - 0.5 * side, R.ku) - (turn ? 0.3 * (1 - Math.cos(turn)) / 2 : 0) + 0.72 * out; if (first) e = lerp(riseOf(t0).e, e, ss((t0 - 1.75) / 1.15));
  const roll = 1.35 * soften(R.kv * 0.42) * on; if (R.ku < 0.3 && W.st === 'ride' && !first) { const lo = Math.min(...edgeOf({ a, e, long: LINE, roll, open: 1 }).map(p => p[2])), m = clamp((0.3 - R.ku) / 0.3, 0, 1); if (lo < 0.9) e += (0.9 - lo) / LINE * m; }
  R.bar.a = a; R.bar.e = first && t0 < 0.4 ? lerp(0.05, 0.2, t0 / 0.4) : e; const h = R.bar.at || [[-0.9, -4.6], [0.9, -4.6]];
  const pull = W.st === 'ride' ? clamp(Math.abs(Math.sin(R.kx * SWING.far)) * lerp(0.72, 1.12, R.lit) * (R.hi < 0 ? 1 - 0.3 * R.hi : 1 - 0.45 * R.hi) - 0.16, 0, 0.98) : 0; R.hang = lerp(R.hang, Math.sign(R.kx) * pull, 1 - Math.exp(-R.dt * 9));
  return { a, e, long: LINE, roll: roll + turn + (first ? riseOf(t0).roll * (1 - ss((t0 - 1.7) / 0.5)) : 0), open: 1 - 0.3 * R.sag, lit: on * R.lit, sway: 1.5 * soften(R.kv * 0.6), sag: on * R.sag, floor: 0.25 - R.up, taut: on * (0.4 + 0.6 * R.lit), grips: h, tail: lerp(22, 13, R.ku) };
}
export const LET = { go: 0.7, off: 1.35 };
const STEP = 1 / 120, X0 = 50;
function limp(R, K) {
  const s = new Silk(), now = shapeOf(K, R.x - X0, R.y, R.up), r = new Float32Array(2 * NR * 3); for (let e = 0; e < 2; e++) for (let m = 0; m < NR; m++) { const o = (e * NR + m) * 3, i = ((e ? NS - 1 : 0) * NC + NC - 1) * 3; r[o] = now[i]; r[o + 1] = now[i + 1] + m * 1.5; r[o + 2] = now[i + 2] - m * 1.4; }
  s.take(now, now, STEP, r); s.K = K; s.kind = 'down'; s.at = 0; return s;
}
function stage(S, R) {
  const W = S.world, went = hauled(S, R.d), F = W.fell && R.d - W.fell.at < 9 ? W.fell : null;
  if (F && (W.st === 'fall' || W.st === 'wait')) {
    const t = R.d - F.at; if (!R.silk || R.silk.of !== F.at) { R.silk = limp(R, { ...(R.flew || R.kite) }); R.silk.of = F.at; }
    if (F.moved && !R.silk.laid) { R.silk = new Silk().spread(0, FELL.kite[2]).shift(F.spot[0] - X0, F.spot[1]); Object.assign(R.silk, { kind: 'down', of: F.at, laid: 1, at: t, K: R.kite, t0: 9 }); }
    const s = R.silk; for (let n = 0; s.at + STEP <= t && n < 480; n++) { s.at += STEP; if (s.laid || s.at > 2.1) rise(s, -0.5, STEP, 0, 0, 0); else { const by = F.spot ? 0 : (F.k - X0 - s.middle()) * 2.6 * STEP * ss(s.at / 0.6) * (1 - ss((s.at - 1.6) / 0.5)); s.shift(by, 0); s.by = (s.by || 0) + by; fall(s, s.at, STEP, R.x - X0 + s.by, R.y, 0, s.K); } }
    s.t0 = s.laid ? 9 : t; s.fade = 0; s.slack = s.laid ? 1 : ss((t - 0.05) / 0.5); s.drop = s.laid || W.st === 'wait' ? 0 : Math.min(ss(t / 0.25), ss((S.down + R.back) / 0.35)); s.left = s.drop > 0 ? [R.x + 1.2, R.y + 1.5, { grips: R.kite.grips.map(p => [...p]) }] : null; return;
  }
  const up = W.st === 'start' || (S.started && W.at.on > 0 && went < START.up + 0.35 && W.st === 'ride');
  if (up) {
    const t = S.started ? went : R.idle != null ? Math.min(-0.001, R.idle - 2.25) : -2.25; if (!R.silk || (R.silk.kind !== 'up' && !R.silk.of)) { R.silk = new Silk().spread(0, FELL.kite[2]).shift(F ? S.x - X0 : 0, F ? S.y : 0); R.silk.kind = 'up'; R.silk.at = Math.min(t, 0); }
    if (R.silk.kind !== 'up') Object.assign(R.silk, { kind: 'up', at: Math.min(t, 0), left: null, drop: 0, pop: 0 });
    const s = R.silk; for (let n = 0; s.at + STEP <= t && n < 320; n++) { s.at += STEP; rise(s, s.at, STEP, R.x - X0, R.y, 0, R.kite.a); } s.fade = ss((t - START.up + 0.12) / 0.3); s.slack = 1 - ss((t - 0.05) / 0.35); s.t0 = t; return;
  }
  if (W.st === 'ride' || W.st === 'fly' || W.st === 'home') R.flew = R.kite;
  const t = R.stop != null && W.st === 'home' ? R.stop - LET.go : -1; if (t < 0) { R.silk = null; return; }
  if (!R.silk || R.silk.kind !== 'down') R.silk = limp(R, { ...R.kite });
  const s = R.silk; for (let n = 0; s.at + STEP <= t && n < 480; n++) { s.at += STEP; fall(s, s.at, STEP, R.x - X0, R.y, 0, s.K); } s.fade = 0; s.slack = ss((t - 0.5) / 1.1); s.t0 = t; s.drop = ss((R.stop - LET.off) / 0.45); if (s.drop > 0 && !s.left) s.left = [R.x, R.y, { grips: R.kite.grips.map(p => [...p]) }];
}
function veil(S, R) {
  const q = S.gates[S.next], K = edgeOf(R.kite), E = q && S.world.st === 'ride' && !isPass(q) ? K : null; let to = 1, on = 5;
  if (E) { const X = E.map(p => R.x + p[0]), Y = E.map(p => R.y + p[1] - p[2]), x0 = Math.min(...X) - 3, x1 = Math.max(...X) + 3, y0 = Math.min(...Y) - 10, y1 = Math.max(...Y) + 14; if ([-0.5, 0.5].some(e => q.x + e * q.w > x0 && q.x + e * q.w < x1) && q.y > y0 && q.y < y1) to = 0.6; }
  if (S.world.st !== 'start') { const a = K.map(p => p[1] - p[2]), b = K.map(p => p[0]); if (Math.min(...b) < -2 && Math.max(...b) > 2 && Math.min(...a) < 0 && Math.max(...a) > -9) { to = 0.42; on = 16; } }
  return R.n < 3 ? to : R.thin + (to - R.thin) * (1 - Math.exp(-R.dt * on));
}
const bits = (R, n, f) => { for (let j = 0; j < n; j++) R.bits.push({ ...f(Math.random(), Math.random(), j), at: R.d }); };
const every = (R, key, n, f) => { let q = (R.due[key] || 0) + n * R.dt; while (q >= 1) { q--; bits(R, 1, f); } R.due[key] = q; };
function placeOf(b, t) { const e = t - b.at; return [b.x + b.vx * e, b.y + b.vy * e, b.z + b.vz * e - 0.5 * (b.g || 0) * e * e, e / b.life]; }
const onIce = S => S.y > G.ice[0] + 6 && S.y < G.ice[1] - 6 && !S.world.fly && S.world.in == null && !(S.down > 0);

function see(S, R) {
  const W = S.world, dt = R.dt, run = dt > 0, v = S.ended ? 0 : S.speed, vx = S.vx || 0, turn = clamp(Math.abs(vx) / 40, 0, 1), on = onIce(S), last = R.track.at(-1), side = Math.sign(vx) || 1, hang = Math.abs(R.hang);
  if (on && (!last || Math.hypot(last[0] - R.x, last[1] - R.y) > 1.3)) { R.track.push([R.x, R.y, turn, last && last[1] > R.y - 9 ? 1 : 0]); if (R.track.length > 220) R.track.shift(); }
  if (run && on && turn + hang > 0.35) every(R, 'chip', 190 * (0.6 * turn + 0.8 * hang - 0.2) * (0.5 + v / 90), (h, h2) => ({ x: R.x - side * (1 + 1.6 * h), y: R.y + 1.4 * (h2 - 0.4), z: 0.3, vx: -side * (6 + 34 * h * turn), vy: v * (0.45 + 0.5 * h2), vz: 7 + 24 * h2 * turn, r: 0.16 + 0.75 * h * h2 * turn, life: 0.28 + 0.4 * h, g: 66, a: 1, c: 1 }));
  if (run && W.wind >= 0) { const c = edgeOf(R.kite)[7]; every(R, 'gust', 130, (h, h2) => ({ x: R.x + c[0] + (h - 0.5) * 40, y: R.y + c[1] - 14 + 20 * h2, z: c[2] + (h2 - 0.6) * 16, vx: (h - 0.5) * 14, vy: 120 + 90 * h2, vz: 4 - 10 * h, r: 0.3 + 0.9 * h * h2, life: 0.35 + 0.3 * h, g: 0, a: 0.85, c: h > 0.7 ? 2 : 0 })); }
  { const E = R.kite && !R.silk && W.st === 'ride' && R.hi < -0.3 ? edgeOf(R.kite) : null, i = E ? E.reduce((m, q, j) => (q[2] < E[m][2] ? j : m), 0) : 0, p = E && E[i], tip = i % 30 < 8 || i > 22 ? -1 : 1, near = p ? clamp((4.2 - p[2]) / 3, 0, 1) * clamp((-R.hi - 0.3) / 0.5, 0, 1) : 0, wet = p && waterAt(R.y + p[1]) >= 0, off = p && (wet || landAt(R.x + p[0], R.y + p[1]) > 0.5 || rampAt(R.x + p[0], R.y + p[1]) > 0.4);
    if (run && near > 0.05) { const x = R.x + p[0], y = R.y + p[1], way = Math.sign(vx) || 1; every(R, 'comb', 260 * near, (h, h2) => ({ x: x + (h - 0.5) * 2.4, y: y + 2 * (h2 - 0.5), z: 0.3, vx: -way * (2 + 16 * h) + (h2 - 0.5) * 12, vy: v * 0.35 - 14 * h2, vz: 6 + 26 * h2 * h, r: 0.18 + 0.95 * h * h2 * h2 + 0.12, life: 0.35 + 0.45 * h, g: 48, a: 0.95, c: wet ? 1 : 0 })); every(R, 'veil', 26 * near, (h, h2) => ({ x, y, z: 0.8, vx: -way * 7 * h, vy: v * 0.3, vz: 3 + 5 * h2, r: 1.5 + h, grow: 8, life: 0.5 + 0.4 * h2, g: 4, a: 0.17, mist: 1, c: 0 })); const f = R.comb.at(-1); if (!off && near > 0.4 && (!f || Math.hypot(f[0] - x, f[1] - y) > 1.2)) { R.comb.push([x, y, near, f && f[4] === tip && Math.hypot(f[0] - x, f[1] - y) < 7 ? 1 : 0, tip]); if (R.comb.length > 160) R.comb.shift(); } } }
  breaking(S, R, q => { const wide = Math.min(7, q.far * 0.8), n = Math.round(4 + q.A / 26); bits(R, n * 2, (h, h2) => { const p = q.P[Math.floor(Math.random() * q.P.length)], o = q.P[Math.floor(Math.random() * q.P.length)], t = Math.random(); return { x: lerp(p[0], o[0], t), y: lerp(p[1], o[1], t), z: 0.2, vx: (h - 0.5) * 18, vy: (h2 - 0.4) * 14, vz: 12 + 34 * h * h2, r: 0.2 + 1.0 * h2 * h2 * h2, life: 0.45 + 0.5 * h, g: 60, a: 0.95, c: 1 }; }); if (q.h < 0.4) bits(R, 2, (h, h2) => ({ x: q.x + (h - 0.5) * wide, y: q.y + (h2 - 0.5) * wide, z: 1, vx: (h - 0.5) * 6, vy: 4, vz: 7 + 9 * h2, r: 2 + 2.4 * h, grow: 11, life: 0.7 + 0.5 * h2, g: 9, a: 0.3, mist: 1, c: 1 }));
    if (R.live && R.d - (R.bang || -9) > 0.13) { R.bang = R.d; const near = clamp(1.15 - (R.y - q.y) / 60, 0.25, 1), pan = clamp((q.x - R.x) / 60, -0.8, 0.8); snd(() => { play('ice', { gain: 0.75 * near, rate: 0.55 + 0.5 * q.h, lp: 1800 + 3200 * near, pan }); if (q.h2 < 0.55) play('stonebreak', { gain: 0.6 * near, rate: 0.6 + 0.3 * q.h, lp: 1100, pan }); if (q.h2 > 0.5) play(q.h > 0.5 ? 'plop1' : 'splash1', { gain: 0.5 * near, rate: 0.7 + 0.3 * q.h, lp: 2600, pan }); }); } });
  if (run && W.in === 'water') every(R, 'wash', 210, (h, h2, i) => ({ x: R.x + (h - 0.5) * 3, y: R.y - 1 + 2 * h2, z: 0.2, vx: (Math.random() < 0.5 ? -1 : 1) * (8 + 34 * h), vy: 8 + 40 * h2, vz: 9 + 28 * h2, r: 0.2 + 1.1 * h * h2, life: 0.4 + 0.4 * h, g: 62, a: 0.95, c: 1 }));
  if (run && W.in === 'ridge') every(R, 'bump', 90, (h, h2) => ({ x: R.x + (h - 0.5) * 5, y: R.y + 2 * h2, z: R.up + 0.3, vx: (h - 0.5) * 60, vy: 20 + 40 * h2, vz: 8 + 22 * h2, r: 0.3 + 1.1 * h * h2, life: 0.4 + 0.3 * h, g: 60, a: 1, c: 1 }));
  if (run) moveSwans(S, R, (s, k) => every(R, 'swan' + s.i, 80 * k, (h, h2) => ({ x: s.x + (h - 0.5) * 5, y: s.y + 2 * h2, z: 0.2, vx: (h - 0.5) * 26, vy: -6 + 22 * h2, vz: 6 + 20 * h2 * k, r: 0.18 + 0.7 * h * h2, life: 0.35 + 0.3 * h, g: 60, a: 0.9, c: 1 })), q => { if (R.live) snd(() => { play('wings', { gain: 0.7 * q, rate: 0.72 }); play('wings', { gain: 0.5 * q, rate: 0.8, delay: 0.22 }); }); });
  if (run && R.star == null && R.y > 2272) R.star = R.y < 2326 ? R.d : -99;
  if (R.live && run && R.silk) { const s = R.silk, once = (k, t, f) => { if (s.t0 >= t && !s[k]) { s[k] = 1; if (s.t0 < t + 0.3) snd(f); } }; if (s.kind === 'up') once('pop', 0.92, () => { play('silk', { gain: 0.9, rate: 1.05, lp: 5200 }); }); else { once('spill', 0.05, () => play('silk', { gain: 0.5, rate: 0.55, lp: 1700 })); once('touch', DOWN.sink, () => { play('silk', { gain: 0.45, rate: 0.7, lp: 1500 }); play('snowfall', { gain: 0.35, delay: 0.1 }); }); } }
  if (R.live && run) snd(() => {
    const pull = W.st === 'start' ? 0 : W.pow, sweep = clamp(Math.abs(W.kv) / 2.6, 0, 1), low = W.st === 'ride' ? Math.max(0, -W.hi) : 0;
    const lay = W.hi > 0.55 ? 1 : W.hi < -0.55 ? -1 : Math.abs(W.hi) < 0.3 ? 0 : R.lay || 0; if (lay !== (R.lay || 0)) { R.lay = lay; if (W.st === 'ride' && lay) play('silk', lay > 0 ? { gain: 0.45, rate: 0.6, lp: 1700 } : { gain: 0.7, rate: 1.0, lp: 4200 }); }
    loopAt('carveice', on && !S.ended ? clamp(v / 80, 0, 1) * clamp(0.2 + 0.8 * turn + 0.35 * low, 0, 1) : 0, 1500 + 4200 * turn, 0.08); loopAt('rush', S.ended ? 0.12 : W.fly ? 0.85 : W.wind >= 0 ? 1 : gustAt(S, R) > 0 ? 0.25 + 0.75 * gustAt(S, R) : (0.2 + 0.3 * pull + 0.35 * sweep) * (1 - 0.45 * Math.max(0, W.hi)) + 0.4 * low, W.fly ? 3000 : (700 + 1500 * pull + 1300 * sweep) * (1 - 0.4 * Math.max(0, W.hi)) + 1500 * low, 0.16); loopAt('waves', W.in === 'water' ? 0.9 : 0, 1800, 0.06);
    if (Math.sign(R.kx) !== R.side && Math.abs(W.kv) > 0.7 && W.st === 'ride') { R.side = Math.sign(R.kx); play('silk', { gain: 0.25 + 0.55 * sweep * (0.5 + pull), rate: 0.7 + 0.3 * pull, lp: 1600 + 2600 * sweep, pan: clamp(R.kx, -0.6, 0.6) }); }
  });
  if (run && S.wob && S.wob.at !== R.wob) { R.wob = S.wob.at; shed(R, R.x, R.y, 0.5); }
  for (const E = W.ev; R.seen < E.length; R.seen++) { const q = E[R.seen]; if (S.time - q[0] <= 1.5) happen(S, R, q); }
  R.bits = R.bits.filter(b => R.d - b.at < b.life); if (R.bits.length > 420) R.bits.splice(0, R.bits.length - 420); return R;
}
const puff = (R, n, x, y, z, c, w = 1) => { const rnd = Math.random; bits(R, n, (h, h2, i) => { const e = i % 2 ? 1 : -1, q = rnd(); return { x: x + e * (0.6 + 1.6 * h), y: y + 1.5 * (rnd() - 0.4), z: z + 0.2, vx: e * (8 + 58 * h * h) * w, vy: 16 + 74 * q * (1 - 0.6 * h), vz: 5 + 30 * h2 * w, r: 0.18 + 1.25 * rnd() ** 3, life: 0.35 + 0.55 * h2, g: 52, a: 0.95, c }; }); bits(R, n / 7, (h, h2, i) => ({ x: x + (h - 0.5) * 6, y: y + 2 * h2, z: z + 1, vx: (i % 2 ? 1 : -1) * (4 + 22 * h), vy: 14 + 40 * h2, vz: 5 + 10 * rnd(), r: 1.6 + 1.6 * h2, grow: 9, life: 0.6 + 0.6 * h, g: 6, a: 0.2, mist: 1, c })); };
function shed(R, x, y, k) { let q = null, m = 8; for (const f of [...G.wood, ...G.firs, ...G.drowned]) { const d = Math.hypot(f[0] - x, f[1] - y); if (d < m) { m = d; q = f; } } if (!q) return; const tall = G.drowned.includes(q) ? 13 : 24; bits(R, 90 * k, (h, h2) => { const z = 2 + tall * h, w = (1 - h) * (tall > 20 ? 5 : 2) + 0.6; return { x: q[0] + (h2 - 0.5) * 2 * w, y: q[1] + 1.5 * (Math.random() - 0.2), z, vx: (Math.random() - 0.5) * 9, vy: 2 + 7 * Math.random(), vz: 2 - 9 * Math.random(), r: 0.2 + 1.2 * Math.random() ** 3, life: 0.5 + 0.8 * h2, g: 26, a: 0.95, c: 0 }; }); bits(R, 16 * k, (h, h2) => ({ x: q[0] + (h2 - 0.5) * 7, y: q[1] + 1, z: 2 + 0.6 * tall * h, vx: (h2 - 0.5) * 8, vy: 5, vz: -4, r: 2.2 + 2 * h, grow: 7, life: 0.7 + 0.5 * h, g: 3, a: 0.24, mist: 1, c: 0 })); }
const gustTime = (S, R) => { const W = S.world; return !S.started ? (R.idle != null ? R.idle - 2.25 : -9) : W.st === 'fall' ? -9 : R.d - W.went; };
const gustAt = (S, R) => { const t = gustTime(S, R); return ss((t + 0.9) / 0.6) * (1 - ss((t - 1.2) / 1.1)); };
const GUST = { v: 135, long: 165, wide: 62 };
function gust(g, S, R, top, bottom, sx, sy, u) {
  const t = gustTime(S, R); if (t < -1.6 || t > 2.6) return; const front = R.y + 44 + GUST.v * t, on = 1 - ss((t - 1.3) / 1.2); g.save(); g.lineCap = 'round'; const I = soft('snow');
  for (let i = 0; i < 170; i++) {
    const h = hash(i * 3.7 + 2), h2 = hash(i * 8.3), h3 = hash(i * 5.9 + 7), y = front - GUST.long * h + 16 * Math.sin(i + t * 3) * h2, l = 9 + 22 * h2; if (y < top - 4 || y - l > bottom + 4) continue; const x = R.x + (h3 - 0.5) * 2 * GUST.wide, X = q => x + 3.2 * Math.sin((y - q) * 0.05 + i * 2.1) + 1.2 * Math.sin((y - q) * 0.14 + t * 4 + i), a = on * ss(h * 6) * ss((1 - h) * 3) * (1 - 0.8 * Math.abs(h3 - 0.5) * 2);
    g.globalAlpha = a * (0.22 + 0.55 * h2); g.strokeStyle = i % 7 ? '#fff0f7' : '#ffe2a8'; g.lineWidth = (0.25 + 1.0 * hash(i * 2.3) ** 2) * u; g.beginPath(); g.moveTo(sx(X(0)), sy(y)); g.quadraticCurveTo(sx(X(l / 2)), sy(y - l / 2), sx(X(l)), sy(y - l)); g.stroke();
    if (i % 5 === 0) { g.globalAlpha = 0.16 * a; dab(g, I, sx(x), sy(y - l / 2), 9 * u, 12 * u); }
  }
  g.restore();
}
function blind(g, S, R, top, bottom, sx, sy, u) {
  const F = S.world.fell; if (!F || !F.spot) return; const t = R.d - F.at, a = F.moved ? 1 - ss((R.d - F.moved - 0.08) / 0.65) : ss((t - F.hide + 0.42) / 0.38); if (a <= 0 || t > 5) return; const n = nightAt(R.y), c = [[238, 214, 234], [150, 156, 214]].reduce((p, q) => p.map((v, i) => Math.round(lerp(v, q[i], n)))), I = soft('snow'), tall = bottom - top;
  g.save(); g.globalAlpha = Math.min(1, a * 1.02); g.fillStyle = `rgb(${c})`; g.fillRect(sx(-90), sy(top - 200), 280 * u, (tall + 400) * u); g.globalAlpha = 0.5 * a; for (let i = 0; i < 46; i++) { const h = hash(i * 3.1), h2 = hash(i * 6.7 + 1), y = top - 60 + ((h2 + t * (0.9 + 0.5 * h)) % 1) * (tall + 120); dab(g, I, sx(-20 + 140 * h), sy(y), (4 + 9 * h2) * u, (22 + 30 * h) * u); } g.restore();
}
function happen(S, R, [, k, a, b, c]) {
  const X = clamp((R.x - 50) / 70, -1, 1), go = f => { if (R.live) snd(f); };
  if (k === 'haul') { bits(R, 46, (h, h2) => ({ x: R.x + (h - 0.5) * 34, y: R.y + 50 + 8 * h2, z: 0.3, vx: (h - 0.5) * 26, vy: 14 + 34 * h2, vz: 6 + 16 * h2, r: 0.25 + 0.9 * h * h2, life: 0.5 + 0.5 * h, g: 34, a: 0.9, c: 0 })); go(() => { play('silk', { gain: 0.6, rate: 0.5, lp: 1500 }); play('silk', { gain: 0.6, rate: 0.66, lp: 2400, delay: 0.42 }); }); }
  else if (k === 'fill') { puff(R, 60, R.x, R.y + 2, 0, 0, 0.9); go(() => { play('silk', { gain: 1, rate: 0.62, lp: 3400 }); play('thud2', { gain: 0.6, rate: 0.6, lp: 600, delay: 0.3 }); bell(2, { vel: 0.4, after: 0.3 }); }); }
  else if (k === 'fall') { puff(R, 70, R.x, R.y + 1, 0.2, a != null && b > G.ice[0] && b < G.ice[1] ? 1 : 0, 1); shed(R, R.x, R.y, 1); go(() => { play('silk', { gain: 0.7, rate: 0.6, lp: 2200, delay: 0.1 }); if (c) play('snowfall', { gain: 0.9, delay: 0.05 }); }); }
  else if (k === 'back') { R.bits = []; R.track.length = R.comb.length = 0; R.thin = 1; go(() => play('snowfall', { gain: 0.5 })); }
  else if (k === 'tip') { puff(R, 60, a, b, 0.4, b > G.ice[0] && b < G.ice[1] ? 1 : 0, 1); go(() => { play('silk', { gain: 1, rate: 1.3, lp: 4200, pan: X }); play('snowfall', { gain: 0.8 }); play('thud2', { gain: 0.5, rate: 1.1, lp: 900 }); }); }
  else if (k === 'split') { burst(R, a, R.y - 6, 1); for (const e of [-1, 1]) crack(R, a + 4 * e, R.y - 12, e * 1.35, 70, 0.5); go(() => { play('stonebreak', { gain: 1, rate: 0.5, lp: 900 }); play('ice', { gain: 1, rate: 0.42, lp: 3000 }); play('ice', { gain: 0.8, rate: 0.7, lp: 5200, delay: 0.18 }); play('thud3', { gain: 0.9, rate: 0.6, lp: 500 }); }); }
  else if (k === 'took') { puff(R, 90, a, b + 2, 0, 1, 1.1); bits(R, 60, (h, h2) => ({ x: a + (h - 0.5) * 9, y: b + 4 * h2, z: 0.3, vx: (h - 0.5) * 50, vy: 20 + 50 * h2, vz: 20 + 46 * h2 * h, r: 0.25 + 1.3 * h * h2, life: 0.6 + 0.5 * h, g: 62, a: 1, c: 1 })); go(() => { play('plunge1', { gain: 1, rate: 0.95 }); play('ice', { gain: 0.8, rate: 0.6, lp: 3000 }); play('silk', { gain: 0.7, rate: 0.7, lp: 2200, delay: 0.1 }); }); }
  else if (k === 'free') { puff(R, 50, a, b, 0, 1, 0.8); go(() => { play('breach', { gain: 0.8, rate: 1.1 }); play('scrape', { gain: 0.4, rate: 1.1, lp: 3000 }); }); }
  else if (k === 'gap') go(() => { bell(4, { vel: 0.45 }); bell(8, { vel: 0.45, after: 0.08 }); bell(11, { vel: 0.45, after: 0.16 }); });
  else if (k === 'gate') go(() => { bell(Math.round(1 + 8 * a), { vel: 0.4 + 0.2 * a }); });
  else if (k === 'pass') go(() => { bell(7, { vel: 0.5 }); bell(11, { vel: 0.5, after: 0.07 }); bell(14, { vel: 0.5, after: 0.14 }); bell(16, { vel: 0.5, after: 0.21 }); });
  else if (k === 'wind') { R.full = R.d; go(() => { play('silk', { gain: 1, rate: 0.75, lp: 6500 }); bell(9, { vel: 0.45 }); bell(12, { vel: 0.45, after: 0.07 }); }); }
  else if (k === 'face') { puff(R, 70, a, b, c, 1, 1.1); go(() => { play('clatter1', { gain: 1, rate: 0.8, pan: X }); play('stonebreak', { gain: 0.9, rate: 1.1, lp: 3000 }); }); }
  else if (k === 'stay') go(() => bell(Math.min(16, 9 + a), { vel: 0.3 }));
  else if (k === 'full') { R.full = R.d; go(() => { bell(9, { vel: 0.5 }); bell(12, { vel: 0.5, after: 0.08 }); bell(14, { vel: 0.5, after: 0.16 }); }); }
  else if (k === 'leap') { if (R.live && S.hand && S.world.dug > 0.5 && S.world.hi > 0.3) store.set(SLIDE.key, store.get(SLIDE.key, 0) + 1); puff(R, 50, b, c, 0, 1, 0.8); go(() => { play('silk', { gain: 1, rate: 0.9, lp: 5200 }); play('breach', { gain: 0.5, rate: 0.8, lp: 1500 }); bell(7, { vel: 0.5 }); bell(11, { vel: 0.5, after: 0.09 }); if (a > 2) bell(14, { vel: 0.5, after: 0.18 }); }); }
  else if (k === 'spring' || k === 'loop') { R.full = R.d; go(() => { play('silk', { gain: 1, rate: 1.15, lp: 6000 }); play('silk', { gain: 0.6, rate: 0.8, lp: 3000, delay: 0.25 }); bell(9, { vel: 0.5 }); bell(14, { vel: 0.5, after: 0.09 }); bell(16, { vel: 0.45, after: 0.18 }); }); }
  else if (k === 'water') { puff(R, 60, a, b, 0, 1); go(() => { play('breach', { gain: 0.8, rate: 1.2 }); }); }
  else if (k === 'ridge') go(() => { play('clatter1', { gain: 0.8, rate: 0.9, pan: X }); play('stonebreak', { gain: 0.6, rate: 0.8, lp: 2000 }); });
  else if (k === 'boughs') { puff(R, 70, a, b, c, 0, 1.2); go(() => { play('snowfall', { gain: 1 }); play('thud1', { gain: 0.8, rate: 0.9 }); }); }
  else if (k === 'roll') go(() => { play('scrape', { gain: 0.4, rate: 1.2, lp: 3200 }); play('silk', { gain: 0.4, rate: 0.8, lp: 2200 }); });
  else if (k === 'land') { const ice = b != null && c > G.ice[0] && c < G.ice[1] && waterAt(c) < 0; puff(R, 40 + Math.min(80, a / 3), b, c, 0, ice ? 1 : 0); if (ice) burst(R, b, c, clamp(a / 420, 0.1, 0.6)); go(() => { play('land', { gain: 1 }); if (ice) { play('ice', { gain: 0.5, rate: 0.75, lp: 3000, pan: X }); } else play(waterAt(c) < 0 ? 'snowfall' : 'plunge1', { gain: 0.7, delay: 0.05 }); }); }
}

function drift(g, R, top, bottom, sx, sy, u) {
  const a = Math.max(top, G.ice[0] - 30), b = Math.min(bottom, G.ice[1] + 10); if (b < a) return; g.save(); g.lineCap = 'round'; g.strokeStyle = '#ffeaf4'; const cell = 26, v = 118, off = R.wind * v, i0 = Math.floor((a - off) / cell) - 1, i1 = Math.ceil((b - off) / cell);
  for (let i = i0; i <= i1; i++) for (let j = 0; j < 3; j++) {
    const h = hash(i * 7.3 + j * 3.1), h2 = hash(i * 3.7 + j * 9.7 + 5), x = -34 + 172 * ((j + h) / 3), y = off + (i + h2) * cell, l = 9 + 20 * h2; if (y - l > b || y < a) continue; const w = q => x + 2.4 * Math.sin((y - q) * 0.045 + i) + 1.1 * Math.sin((y - q) * 0.12 + R.wind * 2);
    g.globalAlpha = (0.06 + 0.12 * h) * ss((y - a) / 14) * ss((b - y) / 14); g.lineWidth = (0.25 + 0.45 * h * h) * u; g.beginPath(); g.moveTo(sx(w(0)), sy(y)); g.quadraticCurveTo(sx(w(l / 2)), sy(y - l / 2), sx(w(l)), sy(y - l)); g.stroke();
  }
  g.restore();
}
function rivers(g, R, top, bottom, sx, sy, u) {
  for (let n = 0; n < G.winds.length; n++) {
    const [, w, a, b] = windOf(n, 0); if (b < top - 30 || a > bottom + 30) continue; const mid = y => windOf(n, y)[0] + 2.6 * Math.sin(y * 0.026 + R.wind * 1.1 + n) + 1.2 * Math.sin(y * 0.071 - R.wind * 2), ends = y => ss((y - a + 22) / 34) * ss((b + 22 - y) / 34), on = R.caught === n ? 1 : 0;
    g.save(); g.lineCap = 'round'; const I = soft('snow'), I2 = soft('gold'); g.globalCompositeOperation = 'screen';
    for (let y = a - 14; y <= b + 14; y += 8) { const e = ends(y); if (e < 0.03) continue; g.globalAlpha = e * (0.15 + 0.05 * Math.sin(y * 0.13 - R.wind * 8)); dab(g, I, sx(mid(y)), sy(y), w * 1.55 * u, 14 * u); g.globalAlpha = e * (0.08 + 0.13 * on); dab(g, I2, sx(mid(y)), sy(y), w * 1.1 * u, 13 * u); }
    g.globalCompositeOperation = 'source-over'; const L = b - a + 44, N = Math.round(L * 0.42);
    for (let i = 0; i < N; i++) {
      const h = hash(i * 3.1 + n * 17), h2 = hash(i * 7.7 + n * 5 + 2), l = 10 + 24 * h2, y = a - 22 + (h * L + R.wind * 190 * (0.75 + 0.5 * h2)) % L, z = hash(i * 5.3 + n) - hash(i * 2.9 + n * 3 + 1), s = z * (1 + 0.25 * Math.sin(R.wind * 1.7 + i)); if (y < top - 2 || y - l > bottom + 2) continue;
      const e = ends(y) * ends(y - l), X = q => mid(q) + s * w * 1.15 + 1.3 * Math.sin(q * 0.08 + i * 1.7); if (e < 0.03) continue;
      g.globalAlpha = (0.16 + 0.5 * h2 * (1 - 0.7 * Math.abs(z))) * e; g.strokeStyle = i % 6 ? '#fff2f8' : '#ffdf9c'; g.lineWidth = (0.2 + 0.42 * h * h) * u; g.beginPath(); g.moveTo(sx(X(y)), sy(y)); g.quadraticCurveTo(sx(X(y - l / 2)), sy(y - l / 2), sx(X(y - l)), sy(y - l)); g.stroke();
    }
    g.restore();
  }
}
function tracks(g, R, top, sx, sy, u, up) {
  const T = R.track, C = up ? [] : R.comb; g.save(); g.lineCap = 'round';
  if (C.length > 2) for (const [w, c, d] of [[1.7, 'rgba(255,248,255,.13)', 0], [0.36, 'rgba(110,112,180,.26)', 0.35], [0.36, 'rgba(255,250,255,.5)', 0]]) {
    g.strokeStyle = c; g.lineWidth = w * u; g.beginPath(); for (let i = 1; i < C.length; i++) { const p = C[i - 1], q = C[i]; if (!q[3]) continue; const o = C[i - 2], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; if (!p[3] || !o) g.moveTo(sx(p[0] + d), sy(p[1] + d)); g.quadraticCurveTo(sx(p[0] + d), sy(p[1] + d), sx(mx + d), sy(my + d)); } g.stroke();
  }
  for (const e of [-0.62, 0.62]) for (const [w, c] of [[0.85, 'rgba(200,222,244,.2)'], [0.2, 'rgba(240,248,255,.8)']]) { g.strokeStyle = c; for (let i = 1; i < T.length; i++) { const p = T[i - 1], q = T[i]; const h = rampAt(q[0], q[1]); if (!q[3] || q[1] < top - 4 || h > 0.4 !== up) continue; const [X0, Y0] = seenAt(p[0] + e, p[1], up ? rampAt(p[0], p[1]) : 0), [X1, Y1] = seenAt(q[0] + e, q[1], up ? h : 0); g.lineWidth = w * u * (0.7 + 0.9 * q[2]); g.beginPath(); g.moveTo(sx(X0), sy(Y0)); g.lineTo(sx(X1), sy(Y1)); g.stroke(); } }
  g.restore();
}
const LEAN = [1.0, 0.62];
export function ground(g, S, o, top, bottom, sx, sy, u) {
  const R = runOf(S, o); R.q = Math.max(1, (bottom - top) / R.tall);
  keep(() => {
    const I = [soft('snow'), soft('ice'), soft('gold')], P = openPictures(PICS).s; under(g, S, R, top, bottom, sx, sy, u); cracks(g, R, top, bottom, sx, sy, u); tracks(g, R, top, sx, sy, u, false); if (I[0]) water(g, R, P, I, top, bottom, sx, sy, u); drawIce(g, R, top, bottom, sx, sy, u); ramps(g, P, top, bottom, sx, sy, u); tracks(g, R, top, sx, sy, u, true); R.caught = S.world.wind; drift(g, R, top, bottom, sx, sy, u); rivers(g, R, top, bottom, sx, sy, u); gust(g, S, R, top, bottom, sx, sy, u); const C = edgeOf(R.kite)[7]; nightfall(g, R, top, bottom, sx, sy, u, [R.x + 0.35 * C[0], R.y + 0.4 * C[1]]); doorsteps(g, R, P, nightAt(R.y), top, bottom, sx, sy, u); g.save(); if (R.ice && R.ice.y > top) { g.beginPath(); g.rect(sx(-90), sy(R.ice.y + 2), 280 * u, (bottom - R.ice.y + 20) * u); g.clip(); } stars(g, S, R, I, top, bottom, sx, sy, u); g.restore();
    const n = nightAt(R.y); if (n > 0 && R.up < 40) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.26 * n * (1 - R.up / 40); dab(g, I[1], sx(R.x), sy(R.y) - 1.5 * u, 17 * u, 15 * u); g.restore(); }
    const sw = P.swans; drawSwans(g, R, sw && sw.im, I, 'shade', sx, sy, u); drawSwans(g, R, sw && sw.im, I, 'low', sx, sy, u);
    if (R.silk && R.silk.fade < 1) { const H = 0.34 * (1 - R.silk.fade); drawSilk(g, R.silk, (x, y, z) => [sx(x + X0 + z * LEAN[0]), sy(y + z * LEAN[1] + 0.3)], u, 0, `rgba(58,38,120,${(H * 1.15).toFixed(3)})`); if (!R.silk.fade) return; }
    const K = R.kite, z0 = R.up; if (z0 > 40) return; const q = R.q, E = edgeOf(K).map(([x, y, z]) => { const h = (z + 3.7) * q + z0; return [R.x + x * q + h * LEAN[0], R.y + y * q + h * LEAN[1]]; });
    g.save(); g.globalAlpha = 0.34 * (1 - z0 / 40) * (1 - 0.6 * nightAt(R.y)) * (R.silk ? R.silk.fade : 1); g.fillStyle = '#1b1c50'; g.beginPath(); E.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](sx(x), sy(y))); g.closePath(); g.fill(); g.restore();
  }, null, []);
}
export function things(S, o, u, sx, sy, top, bottom) {
  const T = [], P = openPictures(PICS).s, dusk = duskOf(o.y), R = runOf(S, o);
  const put = (x, y, n, k) => { const s = P[n]; if (!s || y < top - 2 || y - 38 > bottom) return; if (isUp()) { T.push({ y, real: g => keep(() => tree(g, { ...s, im: inLight(s.im, dusk) }, x, y, k, S, R, x * 4096 + y, sx, sy, u), null, []) }); return; } const w = s.w * k / 2, by = Math.abs(R.x - x), h = -s.y * k, c = R.y < y && !(R.up > 6) ? ss((w + 1.5 - by) / 3) * ss((y - R.y) / 2.5) * ss((R.y - y + h) / 5) : 0; T.push({ y, real: g => keep(() => { g.save(); if (c > 0) g.globalAlpha = 1 - 0.62 * c; g.translate(sx(x), sy(y)); g.drawImage(inLight(s.im, dusk), s.x * k * u, s.y * k * u, s.w * k * u, s.h * k * u); g.restore(); }, null, []) }); };
  for (const [x, y, i, k] of G.firs) put(x, y, 'f' + i, k); for (const [x, y, i, k] of G.wood) put(x, y, 'f' + i, k); for (const [x, y, i, k] of G.drowned) put(x, y, 's' + i, k);
  iceWall(T, P, sx, sy, u, top, bottom); houses(T, R, P, [soft('snow')], dusk, sx, sy, u, top, bottom); streamers(T, R, u, sx, sy, top, bottom); lamps(T, R, u, sx, sy, top, bottom);
  return T;
}
export function air(g, S, o, u, sx, sy, top, bottom, behind = false) {
  if (behind) return; const R = runOf(S, o), q = R.q || 1, pics = openPictures(PICS).s;
  keep(() => {
    const I = [soft('snow'), soft('ice'), soft('gold')]; if (!I[0]) return; g.save(); g.imageSmoothingEnabled = true; const pale = 1 - 0.5 * nightAt(R.y);
    for (const b of R.bits) { const [x, y, z, p] = placeOf(b, R.d); if (p < 0 || p >= 1 || y < top - 20 || y - z > bottom + 30) continue; const r = b.mist ? b.r + b.grow * p : b.r * (1.1 - 0.4 * p); g.globalAlpha = pale * clamp(b.a * (b.mist ? Math.min(1, p * 8) * (1 - p) ** 1.4 : 1 - p * p), 0, 1); dab(g, I[b.c], sx(x), sy(y - z), r * 1.35 * u); }
    g.globalAlpha = 1;
    const X = sx(R.x), Y = sy(R.y) - R.up * q * u, k = u * q, K = R.kite, P = ([x, y, z = 0]) => [X + x * k, Y + (y - z) * k], C = edgeOf(K)[7];
    drawSwans(g, R, pics.swans && pics.swans.im, I, 'high', sx, sy, u);
    const n = nightAt(R.y); nightfall(g, R, top, bottom, sx, sy, u, null, true); glows(g, R, I, top, bottom, sx, sy, u); if (n > 0.02) lit(g, R, pics, I, n, top, bottom, sx, sy, u);
    g.save(); withHer(g, R, sx, sy); if (n > 0 && !R.silk) { const c = P(C); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.20 * n * (0.35 + 0.65 * K.lit); dab(g, I[2], c[0], c[1], 34 * k, 24 * k); g.globalAlpha = 0.12 * n; dab(g, I[2], X, Y - 3 * k, 15 * k, 12 * k); g.restore(); }
    const e = R.full != null ? R.d - R.full : 9; if (e < 0.9) { const c = P(C); g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.75 * (1 - e / 0.9) ** 1.5; dab(g, I[2], c[0], c[1], (24 + 40 * e) * k, (15 + 26 * e) * k); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
    if (R.silk && R.silk.fade < 1) cloth(g, R, K, P, k);
    if (!R.silk || R.silk.fade > 0) {
      g.globalAlpha = R.silk ? R.silk.fade : 1;
      drawKite(g, P, k, R.wind, K);
    }
    g.globalAlpha = 1; slide(g, S, R, X, Y, u); g.restore(); blind(g, S, R, top, bottom, sx, sy, u); g.restore();
  }, null, []);
}
const SLIDE = { key: 'taps:kite-slide', from: 2, down: [1.65, 0.5], up: [0.42, 0.3], far: 6.5, teach: 3 };
function slide(g, S, R, X, Y, u) {
  const W = S.world, lip = G.leaps[W.leap]; if (!R.live || !S.hand || W.st !== 'ride' || lip == null || S.down > 0) return; const left = (lip - R.y) / Math.max(45, S.speed); if (left > SLIDE.from || left < 0 || store.get(SLIDE.key, 0) >= SLIDE.teach) return;
  const at = ([t, long]) => ss((t - left) / long), a = 0.75 * ss((SLIDE.from - left) / 0.2), p = at(SLIDE.down) - 2 * at(SLIDE.up), x = X - 10 * u, y = Y + 4 * u, r = 1.7 * u, end = p < 0 ? -1 : 1;
  g.lineCap = g.lineJoin = 'round'; for (const [ink, w] of [[`rgba(240,248,255,${0.55 * a})`, 0.9], [`rgba(22,38,58,${0.7 * a})`, 0.4]]) { g.strokeStyle = ink; g.lineWidth = w * u; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + end * SLIDE.far * 1.5 * u); g.moveTo(x - 1.5 * u, y + end * (SLIDE.far * 1.5 - 1.5) * u); g.lineTo(x, y + end * SLIDE.far * 1.5 * u); g.lineTo(x + 1.5 * u, y + end * (SLIDE.far * 1.5 - 1.5) * u); g.stroke(); }
  g.beginPath(); g.arc(x, y + p * SLIDE.far * u, r, 0, 7); g.fillStyle = `rgba(22,38,58,${a})`; g.fill(); g.strokeStyle = `rgba(240,248,255,${a})`; g.lineWidth = 0.42 * u; g.stroke();
}
function cloth(g, R, K, P, k) {
  const s = R.silk, a = 1 - s.fade, X = (x, y, z) => P([x + X0 - R.x, y - R.y, z]), at = s.left ? [s.left[0], s.left[1], s.left[2]] : [R.x, R.y, K], from = p => P([p[0] + at[0] - R.x, p[1] + at[1] - R.y, p[2] || 0]), drop = s.drop || 0, hands = endsOf(at[2]).map(([x, y, z]) => [x + at[0] - X0 + 1.6 * drop, y + at[1], z * (1 - drop) + 0.3 * drop]);
  const lit = s.kind === 'up' ? K.lit * ss((s.t0 - 1.5) / 0.4) : s.K.lit * (1 - ss(s.t0 / 1.5));
  drawTails(g, s, X, k, a); if (s.kind === 'up' ? s.t0 < 0.5 : s.p[2] < 12) { drawLines(g, s, X, k, hands, s.slack, a); drawSilk(g, s, X, k, lit, null, a); } else { drawSilk(g, s, X, k, lit, null, a); drawLines(g, s, X, k, hands, s.slack, a); }
  if (s.fade <= 0) drawBar(g, from, k, at[2], drop);
}

const upOf = S => { const R = RUNS.get(S); return R ? R.up : S.world.up || 0; };
export { RISE };
export const FEEL = { high: SNOWS, gain: 8, hop: 3.5, thump: 10, fall: 120, level: S => S.y < G.ice[1] + 40 };
export function seats(S, o, top, bottom) {
  if (!isUp()) return null; const R = runOf(S, o), at = (x, y, z = 0) => { const [X, Y, k] = seat(R, x, y, x === o.x && y === o.y ? R.near : 0); return { x: X, y: Y - z, k }; };
  return { at, reach: [top - 14, bottom + 40], get her() { return at(o.x, o.y); } };
}
export const up = S => (S.air > 0 ? upOf(S) : 0), height = () => 0;
export const carried = S => (S.air > 0 || S.down > 0 ? 0 : upOf(S)), stands = S => !(S.air > 0);
export const floor = S => Math.max(landAt(S.x, S.y), rampAt(S.x, S.y));
export const view = (S, o, tall) => { const R = runOf(S, o); R.tall = tall; return { e: 0, z: 1 - (o.calm ? 0 : 0.22) * R.high, top: 0 }; };
export function lookUp(S, o) { const R = runOf(S, o); if (o.calm && !o.live) return 0; return (R.up * 0.86 + 34 * Math.max(0, R.ku) ** 2) * (R.q || 1); }
export const shadow = S => (S.y > G.ice[0] && S.y < G.ice[1] ? 'rgba(10,14,52,.5)' : 'rgba(112,92,190,.55)');
export const falls = () => LEAN;
export const wet = S => S.y > G.ice[0] + 6 && S.y < G.ice[1] - 4 && landAt(S.x, S.y) < 1;
export const shade = S => (S.y > G.ice[0] - 30 && S.y < G.ice[1] ? 'rgb(26,34,84)' : null);
export const ownWind = true;
export const dusky = () => true;
export const wisp = (S, p) => (p.y > G.ice[0] && p.y < G.ice[1] ? ['206,232,255', 1.5] : ['62,66,160', 1.5]);
export const haze = S => nightAt(S.y);
export const SNOW = '#d8b0dc';
const hump = (x, c, w) => Math.max(0, 1 - ((x - c) / w) ** 2);
export function stance(S) {
  const W = S.world, ln = clamp((S.vx || 0) / 60, -0.95, 0.95); if (S.down > 0) return null;
  if (W.fly) { const T = S.flight ? S.flight.air : 1, q = clamp(1 - S.air / T, 0, 1), sw = clamp(W.kx, -1, 1); return { lift: 0.3 * Math.sin(Math.PI * q), ln: -sw * 0.8, tip: -0.42 * sw * W.ku, cast: 1, trick: { ext: Math.max(hump(q, 0.05, 0.2), 0.8 * hump(q, 0.95, 0.12)), tuck: 0.5 * hump(q, 0.32, 0.25), spread: 0.3 * hump(q, 0.6, 0.4) } }; }
  if (W.st === 'wait') return { lift: 0, ln: 0, cast: 1, trick: { absorb: 0.12 } };
  if (W.st === 'start' && S.started) { const t = hauled(S); return { lift: 0, ln: 0, cast: 1, trick: { absorb: 0.75 * hump(t, 0.35, 0.35) + 0.55 * hump(t, 1.15, 0.5) + 0.15 * ss((t - 1.2) / 0.5) } }; }
  if (W.st === 'ride') { const hi = (RUNS.get(S) || W).hi || 0; return { lift: 0, ln: ln * lerp(0.4, 0.25, Math.max(0, hi)), cast: 1, trick: { absorb: (0.15 + 0.2 * W.pow) * (1 - 0.9 * Math.max(0, hi)) + 0.4 * Math.max(0, -hi), ext: 0.35 * Math.max(0, hi) } }; }
  return null;
}
export const wall = S => { const R = RUNS.get(S), h = R ? R.hang : 0; return S.world.st === 'ride' && !(S.down > 0) && Math.abs(h) > 0.02 ? { dir: -Math.sign(h), q: Math.abs(h) } : null; };
export const bar = S => { const R = RUNS.get(S); return R && !(R.silk && R.silk.drop > 0) ? R.bar : null; };
export const unseen = (S, gate) => isPass(gate);
