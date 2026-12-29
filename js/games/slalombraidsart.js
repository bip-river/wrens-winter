import { keep } from './slalompalette.js';
import { play, loopAt } from '../core/sfx.js';
import { openPictures } from './slalompictures.js';
import { drawGate, postsOf } from './slalomgates.js';
import { PICS, GATES, KINDS, LAYOUT as G, SURGES, WATER, ageAt, ageOf, depthAt, outAt, ragged, safeAt, sideAt, since, surgeOf, uneven } from './slalombraids.js';
import { FLOW } from './slalombraidswater.js';
import * as B from './slalombraidsfriend.js';
import { SKIER } from './slalomskier.js';
import { LIFE } from './slalomlife.js';
import { burst, drawSpray, sprayStep } from './slalomspray.js';
import { VIEW, fineOf, paintRiver, wetFor } from './slalombraidsview.js';
import { resting, restPics } from './slalomrest.js';

const { abs, min, max, sin, cos, exp, floor, hypot, atan2, sqrt, PI } = Math, TAU = 2 * PI;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, sm = (a, b, t) => { t = clamp((t - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = sin(n * 127.1 + 311.7) * 43758.5453; return s - floor(s); };
const snd = f => { try { f(); } catch {  } }, panAt = x => clamp((x - 50) / 60, -0.6, 0.6);
export const SNOW = '#f6eef2', WAIT = 3400;
export const falls = () => [0.80, 0.36], shadow = () => 'rgba(66,100,184,.55)';
export const haze = () => 0;
const EYE = { lean: 0.0042, tall: 0.26, at: 0.42 };

const blind = () => typeof document === 'undefined';
const MADE = new Map(), once = (key, f) => { let v = MADE.get(key); if (v === undefined) MADE.set(key, v = blind() ? null : f()); return v; };
resting(() => restPics(MADE));
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const soft = (rgb, mid = 0.5) => once('soft' + rgb + mid, () => keep(() => { const c = canvas(48, 48), q = c.getContext('2d'), f = q.createRadialGradient(24, 24, 0, 24, 24, 24); f.addColorStop(0, `rgba(${rgb},.95)`); f.addColorStop(0.5, `rgba(${rgb},${mid})`); f.addColorStop(1, `rgba(${rgb},0)`); q.fillStyle = f; q.fillRect(0, 0, 48, 48); return c; }, null, []));

const RUNS = new WeakMap(), STARTS = [64.5, -1.5];
function runOf(S, o) {
  let R = RUNS.get(S); if (!o) return R;
  const end = o.stop ? o.stop.t : 0, t = S.started ? (S.time || 0) + end : 0, now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0;
  if (!R || t < R.t - 0.05 || (S.started && abs(o.y - R.y) > 150)) RUNS.set(S, R = { t, dt: 0, n: 0, clock: 0, seen: S.world.ev.length, bits: [], trail: [], owe: {}, x: o.x, y: o.y, F: null, crown: null, stirred: SURGES.map(q => S.y > q.y), drained: SURGES.map((q, k) => ageOf(S, k) > safeAt(q.kind)), age: [], ear: 0 });
  const dt = S.started ? t - R.t : o.idle != null || o.live ? now - (R.now ?? now) : 0;
  if (t !== R.t || (dt > 0 && now !== R.now)) { R.dt = clamp(dt, 0, 0.15); R.t = t; R.n++; }
  R.now = now; R.x = o.x + (o.stop ? o.stop.dx || 0 : 0); R.y = o.y + (o.stop ? o.stop.dy || 0 : 0); R.trail_ = o.trail; R.stop = o.stop || null; R.calm = !!o.calm; R.live = !!o.live;
  return see(S, R);
}
const bit = (R, b) => R.bits.push({ at: R.clock, ...b });
const every = (R, key, rate, f) => { let n = (R.owe[key] || 0) + rate * R.dt; for (; n >= 1; n--) f(Math.random(), Math.random()); R.owe[key] = n; };
function bitAt(b, t) { const e = t - b.at, dr = b.drag ?? 1.6, q = (1 - exp(-dr * e)) / dr, gr = b.g ?? 40; return [b.x + b.vx * q, b.y + b.vy * q, max(0, (b.z || 0) + b.vz * e - 0.5 * gr * e * e), e / b.life]; }
const crown = (R, x, y, k, v = 0, dir = 0) => { for (let j = 0; j < 90 * k; j++) { const a = TAU * Math.random(), h = Math.random(), h2 = Math.random(); bit(R, { of: 'drop', x: x + 2.4 * cos(a), y: y + 1.6 * sin(a), z: 0.3, vx: cos(a) * (9 + 30 * h) * k + dir * 16, vy: sin(a) * (6 + 20 * h) * k + v * 0.3, vz: (14 + 30 * h2) * k, r: 0.10 + 0.30 * h * h2, life: 0.55 + 0.5 * h2, g: 62, drag: 0.7 }); } for (let j = 0; j < 14 * k; j++) { const h = Math.random(), h2 = Math.random(); bit(R, { of: 'mist', x: x + (h - 0.5) * 5, y: y + (h2 - 0.5) * 3, z: 1, vx: (h - 0.5) * 30 + dir * 10, vy: v * 0.25 + (h2 - 0.5) * 12, vz: 12 * h2, r: 1.2 + 1.8 * h, life: 0.4 + 0.3 * h2, g: 20, faint: 0.3 }); } };

const BESIDE = 13, LEVEL = [G.end - 48, G.end - 5], ACROSS = -1.36, size = () => 1.4 * SKIER.size * (LIFE.look.size || 1);
const arms = L => L.map(v => ({ v, k: 1 })), CHEER = q => arms([1, -1].map(d => [d * lerp(1.0, 2.4, q), lerp(0.15, -0.45, q), lerp(2.25, 0.85, q)])), WAVE = a => arms([[1.5, 0.6, -1.5], [-1.55 - 1.05 * sin(a), -0.25, 1.75 - 0.35 * sin(a) ** 2]]), HAIL = (d, a) => arms([1, -1].map(k => (k === d ? [d * 2.65, 0.1, 0.55 + 0.25 * sin(a)] : [k * 1.3, 0.5, -1.6])));
const both = (A, B, k) => A.map((a, i) => ({ v: a.v.map((v, j) => lerp(v, B[i].v[j], k)), k: lerp(a.k, B[i].k, k) }));
function friend(S, R) {
  const was = R.F, m = { x: 100 - R.x, y: R.y - G.trail }, dt = R.dt, c = R.clock, F = { x: m.x, y: m.y, vx: 0, v: S.speed || 0, yaw: 0, lean: 0, ride: true, z: 0, deep: 0, brake: 0 }; F.vx = S.started ? -(S.vx || 0) : 0; let P = null, slow = 0.05;
  if (!S.ended && S.y < 130) { const q = S.started ? sm(0.25, 2.1, S.time) : 0; F.x = lerp(STARTS[0], m.x, q); F.y = S.started ? lerp(min(STARTS[1] + max(0, R.y - 1) * 0.82, m.y + 14), m.y, q) : STARTS[1]; }
  if (!S.lost && R.y > LEVEL[0] && !(S.down > 0)) { R.side ||= abs(m.x - R.x) > 8 ? Math.sign(m.x - R.x) : S.vx > 0 ? -1 : 1; const q = sm(LEVEL[0], LEVEL[1], R.y); F.x = lerp(m.x, clamp(R.x + R.side * BESIDE, 6, 94), q); F.y = lerp(m.y, R.y - 0.5, q); F.vx *= 1 - 0.8 * q; }
  const ax = was && dt > 0 ? clamp((F.vx - was.vx) / dt, -420, 420) : 0; if (dt > 0) R.ax = (R.ax || 0) + (ax - (R.ax || 0)) * (1 - exp(-dt / 0.07));
  const to = atan2(F.vx, max(30, F.v)), pull = clamp((R.ax || 0) / 215, -0.86, 0.86), hold = clamp(0.36 * sin(to), -0.19, 0.19), over = pull * sm(0.02, 0.30, abs(pull)) + hold * (1 - sm(0.10, 0.34, abs(pull)));
  F.yaw = was ? was.yaw + (to - was.yaw) * (1 - exp(-dt / 0.08)) : to; F.lean = was ? was.lean + (over - was.lean) * (1 - exp(-dt / 0.11)) : 0;
  const swing = was && dt > 0 ? (F.lean - was.lean) / dt : 0; R.swing = (R.swing || 0) + (swing - (R.swing || 0)) * (1 - exp(-dt / 0.06)); const L = F.lean, hard = abs(L), fast = min(1, F.v / 70);
  const light_ = exp(-((L / 0.16) ** 2)) * min(1, abs(R.swing) / 2.4), rough = fast * (0.045 * sin(c * 11.3) + 0.03 * sin(c * 19.7 + 1)) * (iced(F.x, F.y) ? 0.4 : 1);
  const calm_ = 1 - clamp((hard - 0.19) / 0.14, 0, 1), still = calm_ > 0.5 && abs(R.swing) < 1.1; R.easy = clamp((R.easy || 0) + (still ? dt : -4 * dt), 0, 2.2); R.long = (R.long || 0) + ((still ? 1 : 0) - (R.long || 0)) * (1 - exp(-dt / 0.13)); const easy = sm(0.05, 0.95, R.long), side = Math.sign(R.x - F.x) || 1, glance = sm(0.34, 0.60, R.easy) * (1 - sm(1.25, 1.6, R.easy)), bal = k => easy * (0.34 * sin(c * 4.4 + k) + 0.18 * sin(c * 7.3 + 2 * k));
  const ride = more => B.riding({ h: -F.yaw - 0.24 * L * (1 - 0.7 * easy) + 0.07 * easy * sin(c * 4.3), lean: L + 0.05 * easy * sin(c * 4.3 + 1.1), low: clamp(0.30 + 0.62 * hard - 0.20 * light_ + rough + easy * (0.10 + 0.13 * sin(c * 5.0)), 0, 1), open: 0.5 + 0.12 * light_ + 0.14 * easy * sin(c * 2.5 + 0.6), look: lerp(-0.85 * F.yaw - 0.75 * L * (1 - easy) - clamp(R.swing * 0.10, -0.3, 0.3), -side * 1.15, 0.9 * glance), press: hard - 0.25 * light_, lag: clamp(R.swing * 0.11, -0.6, 0.6), sway: 0.12 * sin(c * 2.1), glide: easy, hands: easy > 0.02 ? [{ v: [2.65, (L > 0 ? -0.35 : 0.75) + bal(0), 0.1 + 1.1 * bal(1)], k: easy }, { v: [-2.6, 0.55 + bal(2.2), 0.1 + 1.2 * bal(3.4)], k: easy }] : null, ...more });
  const stood = (a, more) => B.riding({ h: ACROSS, lean: 0.10, low: 0.16 + 0.05 * sin(a * 2.6), open: 0.06, look: 0, sway: 0.16 * sin(a * 1.3), ...more });
  if (!S.started) { const a = c + 1, turnTo = sm(1.2, 1.8, a % 7) * (1 - sm(4.0, 4.7, a % 7)), rock = sm(4.9, 5.2, a % 7) * (1 - sm(6.3, 6.7, a % 7)); P = stood(a, { look: 1.15 * turnTo, low: 0.16 + 0.05 * sin(a * 2.6) + 0.28 * rock * (0.5 + 0.5 * sin(a * 9)), hands: [{ v: [1.25, 0.9, -1.75 + 0.3 * rock], k: 0.85 }, { v: [-1.25, 0.9, -1.75 + 0.3 * rock], k: 0.85 }] }); F.ride = false; slow = 0.10; }
  else if (!S.ended && S.time < 0.75 && !(S.down > 0)) { const q = sm(0.10, 0.56, S.time), up = sin(PI * clamp((S.time - 0.08) / 0.42, 0, 1)); P = B.riding({ h: lerp(ACROSS, -F.yaw, q), lean: 0.1 * (1 - q), low: 0.55 - 0.25 * up, open: lerp(0.06, 0.5, q), look: 0, z: 0.75 * up, nose: 0.10 * up, hands: [{ v: [2.2, 0.8, 0.5], k: up }, { v: [-2.2, 0.5, 0.6], k: up }] }); F.ride = q > 0.9; slow = 0.03; }
  if (S.ended && !S.lost) {
    const e = R.t - S.time, d = R.side || 1, q = sm(0.10, 0.46, e), held = 1 - sm(0.95, 1.35, e), a = max(0, e - 1.35); F.v = 62 * (1 - sm(0.1, 1.4, e)); F.vx = 0; F.x = clamp(R.x + d * (BESIDE + 2.5 * sm(0.1, 1.3, e)), 6, 94); F.brake = q * held;
    const b = a % 6.2, on_ = (p, q_) => sm(p, p + 0.3, b) * (1 - sm(q_, q_ + 0.35, b)), jump = on_(0, 1.55), hail = on_(1.6, 2.95), wave = on_(2.75, 4.6), beat = b * 7.6, up = max(0, sin(beat)) * jump, rest = 1 - max(jump, hail, wave);
    let H = CHEER(0.5 + 0.5 * sin(beat - 0.5)); if (b > 1.6) H = both(H, HAIL(-d, b * 5), sm(1.6, 2.0, b)); if (b > 2.7) H = both(H, WAVE(b * 7.5), sm(2.7, 3.2, b)); const arm = a > 0 ? 1 - rest : 0;
    P = B.riding({ h: lerp(-F.yaw, ACROSS, q), lean: lerp(L, 0.62 * held + 0.08, q), low: lerp(0.4, 0.62 * held + 0.16, q) + jump * 0.42 * (0.5 - 0.5 * sin(beat + 0.4)) + 0.05 * sin(a * 2.4) * rest, open: lerp(0.5, 0.05 + 0.45 * d * hail, q), look: d * (hail + 0.7 * wave) * 1.25, sway: -0.35 * d * hail + 0.12 * sin(a * 1.7) * rest, z: 1.25 * up, hands: arm ? H.map(w => ({ ...w, k: w.k * arm })) : null }); F.z = 1.25 * up; F.ride = false; slow = 0.045;
  }
  if (S.down > 0 && S.fall && !S.ended) {
    const e = S.time - S.fall.at, d = F.x < 50 ? -1 : 1; F.ride = false; F.vx = 0;
    if (S.fall.wet) {
      const t1 = WATER.swept, w = depthAt(S, F.x, F.y), n = e - t1, up = WATER.up; F.v = 0; F.deep = e < t1 && w ? min(1, w.h / 0.9) : 0;
      const q = 1 - (1 - clamp(e / (t1 + 0.12), 0, 1)) ** 1.35, roll = () => B.rolling({ th: (d > 0 ? 4.5 : 3.5) * PI * q, e, dir: d, loose: 1 - 0.7 * q, high: 1.1 * abs(sin(2 * PI * q)) * (1 - q) }), sat = sm(t1 - 0.20, t1 + 0.14, e), shaking = sm(0.10, 0.20, n) * (1 - sm(0.36, 0.48, n));
      const sit = () => B.sitting({ up: sm(0.44 * up, 0.68 * up, n), shake: shaking * sin((n - 0.1) * 34), tired: 0.7 * (1 - sm(0.02, 0.16, n)) }), stand = sm(0.62 * up, 0.86 * up, n), turn_ = sm(0.76 * up, 1.0 * up, n);
      P = sat <= 0 ? roll() : sat < 1 ? B.blend(roll(), sit(), sat) : sit(); slow = 0.03; if (stand > 0) P = B.blend(P, B.riding({ h: lerp(ACROSS, 0, turn_), lean: 0.1 * (1 - turn_), low: 0.5 - 0.2 * turn_, open: lerp(0.06, 0.5, turn_), z: 0.45 * sin(PI * turn_) }), stand);
      if (shaking > 0.3 && R.body?.at) every(R, 'shake', 150, (h, h2) => { const z = R.body.at, k = size(), w = TAU * h; bit(R, { of: 'drop', x: F.x + z[0] * k + 0.9 * cos(w), y: F.y + z[1] * k + 0.7 * sin(w), z: 3.2 + h2, vx: cos(w) * (9 + 13 * h2), vy: sin(w) * (7 + 9 * h2), vz: 5 + 8 * h2, r: 0.09 + 0.12 * h2, life: 0.35 + 0.2 * h2, g: 60, drag: 1.2 }); });
    } else {
      const q = sm(0, 0.26, e), held = 1 - sm(0.42, 0.75, e), wave = sm(0.9, 1.2, e); F.v = 55 * max(0, 1 - e / 0.6); F.brake = q * held; const at = -atan2(R.x - F.x, max(4, R.y - F.y));
      P = B.riding({ h: lerp(-F.yaw, ACROSS, q), lean: lerp(L, 0.55 * held + 0.10, q), low: lerp(0.4, 0.5 * held + 0.2, q), open: lerp(0.5, 0.06, q), look: clamp(at, -1.2, 1.2) * q, hands: wave ? WAVE(e * 7.5).map(w => ({ ...w, k: w.k * wave })) : null });
    }
  }
  F.fist = F.ride && !F.brake && R.fist != null && c - R.fist < 0.8 && hard < 0.5; const e = F.fist ? (c - R.fist) / 0.8 : 1, joy = F.fist ? sm(0, 0.2, e) * (1 - sm(0.7, 1, e)) : 0; if (F.fist && e < 0.6) F.z = (0.55 + 0.55 * hash(floor(R.fist * 7))) * sin(PI * e / 0.6) * (1 - hard);
  P ??= ride(joy || F.z ? { z: F.z, nose: 0.12 * F.z, hands: [null, { v: [-1.15, 0.85, 1.9 - 0.35 * sin(e * 26)], k: joy }] } : null);
  const s = R.body ||= {}, k = size(); B.settle(s, P, was ? dt : 9, slow); F.P = s.P; const out = B.shape(s.P), here = [F.x / k, F.y / k], v = was && dt > 0 ? [(F.x - was.x) / k / dt, (F.y - was.y) / k / dt] : [0, 0];
  if (was && dt > 0) { const a = [(v[0] - (s.v || v)[0]) / dt, (v[1] - (s.v || v)[1]) / dt]; B.bobStep(s, dt, clamp(a[0], -160, 160) + 60 * (s.P.p[0] - (s.p0 || s.P.p)[0]) / dt * 0.12, clamp(a[1], -160, 160)); } s.v = v; s.p0 = s.P.p; s.scarf = B.scarfStep(s, c, here, out, hypot(...v)); s.here = here; s.at = out.H;
  const on = iced(F.x, F.y) ? 'ice' : null, wet = depthAt(S, F.x, F.y)?.h > WATER.wet, thrown = S.down > 0 && S.fall && S.fall.wet; sprayStep(s, c, here, [F.vx / k, F.v / k], out, { hard: F.brake ? 0 : Math.sign(L) * max(0, hard - 0.17) / 0.52, skid: F.brake, much: F.brake ? 2.6 : 1.3, carry: F.brake ? 0.9 : 0, side: 1, speed: F.v, on, up: wet || thrown || !S.started || F.z > 0.2 || (!F.ride && !F.brake) }); if (F.z < 0.05 && s.high) burst(s, here, 9, 0.6, [0, F.v / k]); s.high = F.z > 0.3;
  return (R.F = F);
}
export const where = S => { const R = RUNS.get(S); return R && R.F ? [R.F.x, R.F.y, R.F.lean] : null; };
const LIGHT = { a: atan2(0.80, 0.36), k: 0.92, alpha: 1 };
function rider(g, S, R, u, sx, sy) {
  const F = R.F, s = R.body; if (!s || !s.P) return; const k = size() * u, w = F.deep > 0.05 ? depthAt(S, F.x, F.y) : null;
  B.shape(s.P, { scarf: s.scarf, bob: s.bob }); g.save(); g.translate(sx(F.x), sy(F.y)); drawSpray(g, k, s, s.here, false); B.show(g, k * (1 + 0.05 * max(0, s.P.b[2] - 0.35)), LIGHT, { shadow: shadow(), water: w && w.h > 0.15 ? { z: min(1.6, 1.9 * w.h), c: 0x96c4d0, see: 0.5 } : undefined }); drawSpray(g, k, s, s.here, true); g.restore();
}

const COMES = {}; const comesTo = (kind, d) => { const L = COMES[kind] ||= (() => { const W = surgeOf(kind); return Array.from({ length: W.n }, (_, i) => { for (let f = 0; f < W.frames; f++) if (W.deep[f * W.n + i] > 0.06) return f / FLOW.fps; return 1e9; }); })(); return L[clamp(floor(d / FLOW.dx), 0, L.length - 1)]; };
const washed = (S, x, y, at, now) => SURGES.some((q, k) => { const a = ageOf(S, k, now); if (a < 0) return false; const t = (y - q.y + WATER.above) / WATER.run + ragged(y, k) + comesTo(q.kind, outAt(x, y)); return t > ageAt(k, at) && t < a; });
const iced = (x, y) => { if (y < G.ends) return y > 330 && abs(x - 50) < sideAt(y, x < 50 ? -1 : 1); const L = G.ice[floor((y - G.ends) / 2 + 0.5)] || []; for (let i = 0; i < L.length; i += 2) if (x > L[i] && x < L[i + 1]) return true; return false; };
export const surf = (S, x, y) => (iced(x, y) ? 'ice' : null);
export const wisp = (S, p) => { const w = depthAt(S, p.x, p.y), k = w ? Math.max(0, Math.min(1, (w.h - 0.12) / 0.3)) : 0, c = [[28, 100, 184], [234, 246, 255]]; return [c[0].map((v, i) => Math.round(v + (c[1][i] - v) * k)).join(), 1.3 + 0.2 * k]; };

function see(S, R) {
  if (R.did === R.n) return R; R.did = R.n; R.clock += R.dt; const W = S.world, E = W.ev, t = R.t, F = friend(S, R), on = S.started && !S.ended; if (R.seen > E.length) R.seen = 0;
  if (S.started && R.dt > 0) { const T = R.trail, l = T[T.length - 1], gone = !F.ride || depthAt(S, F.x, F.y)?.h > WATER.wet; if (gone) { if (l && !l.gap) T.push({ gap: true, x: F.x, y: F.y }); } else if (!l || l.gap || hypot(F.y - l.y, F.x - l.x) > 1.4) T.push({ x: F.x, y: F.y, at: R.y, w: 1 + 0.5 * abs(F.lean) / 0.72, s: F.lean }); while (T.length && T[0].y < R.y - 80) T.shift(); }
  if (R.trail_) for (const p of R.trail_) { p.at ??= R.y; if (!p.gap && washed(S, p.x, p.y, p.at, R.y)) p.gap = true; } for (const p of R.trail) if (!p.gap && washed(S, p.x, p.y, p.at, R.y)) p.gap = true;
  SURGES.forEach((q, k) => { if (!on || W.up[k] || S.y < q.y - 105) return; const near = sm(q.y - 105, q.y - 10, S.y); if (!R.stirred[k]) { R.stirred[k] = true; if (R.live) snd(() => { play('ice', { gain: 0.9, rate: 0.55, lp: 1200 }); play('bubbles', { gain: 0.5, rate: 0.8, delay: 0.25 }); }); } every(R, 'spit', 46 * near, (h, h2) => bit(R, { of: 'drop', x: 50 + (h - 0.5) * 2.4, y: R.y - 30 + 130 * h2, z: 0.2, vx: (h - 0.5) * 9, vy: 0, vz: 7 + 11 * near * h, r: 0.10 + 0.20 * h2, life: 0.55, g: 42 })); });
  SURGES.forEach((q, k) => { const b = KINDS[q.kind].beat; if (!b || (R.again ||= [])[k]) return; const a = ageOf(S, k, R.y); if (a < b - 0.35) return; R.again[k] = true; if (a < b + 0.3 && R.live && on) snd(() => { play('ice', { gain: 0.8, rate: 0.62, lp: 1400 }); play('swash', { gain: 0.5, rate: 0.75, lp: 2600, delay: 0.12 }); }); });
  SURGES.forEach((q, k) => { if (!R.drained[k] && ageOf(S, k, R.y) > safeAt(q.kind)) { R.drained[k] = true; if (R.live && on) snd(() => { play('swash', { gain: 0.75, rate: 0.9, lp: 4200 }); play('bubbles', { gain: 0.35, rate: 1.1, delay: 0.2 }); }); } });
  SURGES.forEach((q, k) => { const a = ageOf(S, k, R.y), pace = R.dt > 0 ? min(2, (a - (R.age[k] ?? a)) / R.dt) : 0; R.age[k] = a; if (!W.up[k] || pace < 0.2) return; const K = surgeOf(q.kind); every(R, 'edge' + k, 230 * min(1, pace), (h, h2) => { const y = R.y - 45 + 150 * h, e = since(S, k, y, R.y), f = floor(e * FLOW.fps); if (f < 1 || f > 26 || f >= K.frames - 1) return; const v = (K.edge[f + 1] - K.edge[f - 1]) * FLOW.fps / 2 * pace; if (v < 9) return; const d = h2 < 0.5 ? -1 : 1, x = 50 + d * K.edge[f] * sideAt(y, d) * uneven(y, d) / FLOW.side; bit(R, { of: h2 * 7 % 1 < 0.16 ? 'mist' : 'drop', x: x - d * 1.5 * Math.random(), y, z: 0.6, vx: d * v * (0.55 + 0.5 * Math.random()), vy: 8 * (h - 0.5), vz: 6 + 14 * Math.random(), r: 0.10 + 0.26 * Math.random() ** 2, life: 0.5, g: 46, drag: 0.5, faint: 0.35 }); }); });
  for (const [who, x, y, v] of [['her', R.x, R.y, S.speed], ['they', F.x, F.y, F.v]]) { const w = on && !(S.down > 0) ? depthAt(S, x, y) : null; if (!w || w.h < WATER.wet) continue; const k = min(1, w.h / 0.4); every(R, 'fan' + who, 150 * k + 40, (h, h2) => { const d = h < 0.5 ? -1 : 1; bit(R, { of: 'drop', x: x + d * (1.2 + h2), y: y + 1 - 2 * h2, z: 0.1, vx: d * (12 + 26 * h2) * (0.6 + 0.5 * k), vy: v * (0.25 + 0.4 * Math.random()), vz: 5 + 11 * h2, r: 0.08 + 0.20 * h2 * h2, life: 0.35 + 0.2 * h2, g: 52, drag: 1.2 }); }); (R.wake ||= []).push({ who, x, y, at: R.clock, k: min(1, w.h / 0.35) }); }
  if (R.wake) R.wake = R.wake.filter(q => R.clock - q.at < 0.55);
  if (S.down > 0 && S.fall && S.fall.wet && S.time - S.fall.at < WATER.swept) for (const [x, y] of [[R.x, R.y], [F.x, F.y]]) every(R, 'roll' + (x < 50), 120, (h, h2) => bit(R, { of: h < 0.3 ? 'mist' : 'drop', x: x + (h2 - 0.5) * 8, y: y + (h - 0.5) * 4, z: 0.5, vx: (h2 - 0.5) * 26 + Math.sign(x - 50) * 14, vy: 10 * h, vz: 8 + 16 * h2, r: h < 0.3 ? 1 + h2 : 0.1 + 0.25 * h2 * h2, life: 0.45, g: 48, faint: 0.5 }));
  for (; R.seen < E.length; R.seen++) {
    const [at, k, a, b, c] = E[R.seen]; if (at > t + 0.02) break; if (t - at > 1.2) continue;
    if (k === 'surge') { if (R.live) snd(() => { play('swash', { gain: 1, rate: 0.62, lp: 3200 }); play('waves', { gain: 0.9, rate: 1.1, lp: 2600, delay: 0.05 }); play('plunge2', { gain: 0.45, rate: 0.6, lp: 900 }); }); }
    else if (k === 'splash') { crown(R, a, b + 1, 0.35, S.speed); if (R.live) snd(() => play('splash1', { gain: 0.5, rate: 1.25, pan: panAt(a) })); }
    else if (k === 'fist') R.fist = R.clock;
    else if (k === 'swept') { crown(R, a, b, 1.3, 50, c); crown(R, 100 - a, b - G.trail, 1.1, 50, -c); if (R.live) snd(() => { play('plunge2', { gain: 1, rate: 1, pan: panAt(a) }); play('splash1', { gain: 0.9, rate: 0.75, pan: panAt(a) }); play('splash1', { gain: 0.5, rate: 0.9, pan: panAt(100 - a), delay: 0.08 }); play('slush', { gain: 0.6, rate: 0.8, delay: 0.35 }); }); }
  }
  if (R.bits.length) R.bits = R.bits.filter(q => R.clock - q.at < q.life).slice(-900);
  return R;
}

const surgesNow = (S, R) => SURGES.map((q, k) => [q.y, ageOf(S, k, R.y), q.kind, k]).filter(([, e, kind]) => e >= 0 && e < KINDS[kind].lasts + wetFor);
export function paint(g, S, o, A, M, top, bottom, sx, sy, u) {
  const R = runOf(S, o), c = g.canvas, T = c && g.getTransform(), k = T ? T.a * u : 0; R.chip = false; R.top = top; R.tall = bottom - top; if (!T || abs(T.b) + abs(T.c) > 1e-6 || !(k > 0)) return false;
  const w = Math.round(c.width * fineOf(c.width, c.height, S.started && !S.ended && o.live ? performance.now() : 0)), fine = w / c.width, y0 = -(T.d * sy(0) + T.f) / k, next = SURGES.findIndex(q => R.y < q.y);
  return (R.chip = paintRiver(g, { A, fine, k: k * fine, w, h: Math.round(c.height * fine), x: (T.a * sx(0) + T.e) * fine, top: y0, bottom: y0 + c.height / k, t: R.now, eye: [50, R.y + VIEW.low], surges: surgesNow(S, R), rise: next < 0 || !S.started ? [0, 0] : [R.y, sm(SURGES[next].y - 105, SURGES[next].y - 8, S.y)] }));
}
function plainWater(g, S, R, top, bottom, sx, sy, u) {
  SURGES.forEach((q, k) => {
    const a = ageOf(S, k, R.y); if (a < 0 || a > 5) return; const W = surgeOf(q.kind), at = (L, y) => { const f = clamp(since(S, k, y, R.y) * FLOW.fps, 0, W.frames - 1.001), a = floor(f); return since(S, k, y, R.y) < 0 ? 0 : lerp(L[a], L[a + 1], f - a); };
    for (const [L, fill] of [[W.edge, 'rgba(150,196,208,.55)'], [W.brim, 'rgba(28,98,122,.82)']]) { g.fillStyle = fill; g.beginPath(); const P = []; for (let y = top - 4; y <= bottom + 4; y += 3) P.push([y, at(L, y)]); P.forEach(([y, r]) => g.lineTo(sx(50 - r * sideAt(y, -1) * uneven(y, -1) / FLOW.side), sy(y))); P.reverse().forEach(([y, r]) => g.lineTo(sx(50 + r * sideAt(y, 1) * uneven(y, 1) / FLOW.side), sy(y))); g.fill(); if (L === W.edge) { g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 0.7 * u; g.stroke(); } }
  });
}
function board(g, R, sx, sy, u, top, bottom) {
  const T = R.trail; if (T.length < 2) return; g.save(); g.lineCap = 'butt'; g.lineJoin = 'round'; const a0 = g.globalAlpha, runs = []; let run = null;
  for (let i = 1; i < T.length; i++) {
    const p = T[i - 1], q = T[i]; if (p.gap || q.gap || q.y < top - 3 || p.y > bottom + 3) { run = null; continue; }
    if (!iced(q.x, q.y)) { if (!run) runs.push(run = iced(p.x, p.y) ? [] : [p]); run.push(q); continue; }
    run = null; const k = abs(q.s) / 0.72, a = clamp((R.t - q.at) / 0.25, 0, 1) * (0.10 + 0.38 * k) * (hash(floor(q.y / 1.9)) > 0.3 ? 1 : 0.35) * sm(-78, -40, q.y - R.y), dx = 0.2 * Math.sign(q.s); if (a <= 0.01) continue;
    g.globalAlpha = a0 * a; g.strokeStyle = '#f4fbff'; g.lineWidth = (0.28 + 0.5 * k) * u; g.beginPath(); g.moveTo(sx(p.x + dx), sy(p.y)); g.lineTo(sx(q.x + 0.35 * (q.x - p.x) + dx), sy(q.y + 0.35 * (q.y - p.y))); g.stroke();
  }
  const fade = (rgb, a) => { const f = g.createLinearGradient(0, sy(R.y - 78), 0, sy(R.y - 40)); f.addColorStop(0, `rgba(${rgb},0)`); f.addColorStop(1, `rgba(${rgb},${a})`); return f; };
  g.globalAlpha = a0;
  for (const L of runs) {
    if (L.length < 2) continue; const n = L.length, last = L[n - 1] === T[T.length - 1], N = L.map((p, i) => { const a = L[max(0, i - 1)], b = L[min(n - 1, i + 1)], d = hypot(b.x - a.x, b.y - a.y) || 1; return [(b.y - a.y) / d, (a.x - b.x) / d, 0.5 * p.w * min(1, 0.25 + i / 3) * (last ? 1 : min(1, 0.25 + (n - 1 - i) / 3))]; });
    for (const [w, dx, dy, rgb, a] of [[1.7, 0.3, 0.15, '255,255,255', 0.36], [1.35, 0, 0, '169,187,226', 0.42], [0.5, -0.4, -0.1, '127,151,207', 0.32]]) {
      g.fillStyle = fade(rgb, a); g.beginPath(); L.forEach((p, i) => g.lineTo(sx(p.x + dx + N[i][0] * N[i][2] * w), sy(p.y + dy + N[i][1] * N[i][2] * w))); for (let i = n - 1; i >= 0; i--) g.lineTo(sx(L[i].x + dx - N[i][0] * N[i][2] * w), sy(L[i].y + dy - N[i][1] * N[i][2] * w)); g.fill();
    }
  }
  g.restore();
}
function wake(g, R, sx, sy, u) {
  if (!R.wake || R.wake.length < 2) return; g.save(); g.lineCap = 'round'; const a0 = g.globalAlpha;
  for (const who of ['her', 'they']) { const L = R.wake.filter(q => q.who === who); for (let i = 1; i < L.length; i++) { const p = L[i - 1], q = L[i], e = (R.clock - q.at) / 0.55, e0 = (R.clock - p.at) / 0.55; if (q.y - p.y > 6) continue; for (const d of [-1, 1]) for (const [ink, off, w] of [['#1f5f78', 0.35, 0.5], ['#fbfeff', 0, 0.42]]) { g.globalAlpha = a0 * 0.75 * (1 - e) * q.k; g.strokeStyle = ink; g.lineWidth = w * u * (0.6 + 0.8 * e); g.beginPath(); g.moveTo(sx(p.x + d * (0.8 + 6.5 * e0)), sy(p.y + off)); g.lineTo(sx(q.x + d * (0.8 + 6.5 * e)), sy(q.y + off)); g.stroke(); } } }
  g.restore();
}
export function ground(g, S, o, top, bottom, sx, sy, u) {
  const R = runOf(S, o); keep(() => {
    if (!R.chip) plainWater(g, S, R, top, bottom, sx, sy, u); board(g, R, sx, sy, u, top, bottom); wake(g, R, sx, sy, u);
  }, null, []);
}
export function things(S, o, u, sx, sy, top, bottom) {
  const R = runOf(S, o), A = openPictures(PICS), out = [], h = R.tall || bottom - top, y0 = R.top ?? top;
  for (const [x, y, k, s] of G.trees) { if (y < top - 4 || y > bottom + 36) continue; const t = A.s['t' + k]; if (!t) continue; out.push({ y, real: g => { g.save(); g.translate(sx(x), sy(y)); if (!R.calm) g.transform(1, 0, -EYE.lean * (x - 50), 1 - EYE.tall * ((y - y0) / h - EYE.at), 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(t.im, t.x * s * u, t.y * s * u, t.w * s * u, t.h * s * u); g.restore(); } }); }
  const F = R.F; if (F && F.y > top - 8 && F.y < bottom + 18) out.push({ y: F.y, real: g => { rider(g, S, R, u, sx, sy); if (F.deep > 0.1) foamRound(g, R, F.x, F.y, u, sx, sy, F.deep); } });
  if (S.down > 0 && S.fall && S.fall.wet && S.time - S.fall.at < WATER.swept) { const w = depthAt(S, R.x, R.y); if (w && w.h > 0.1) out.push({ y: R.y + 0.6, real: g => foamRound(g, R, R.x, R.y, u, sx, sy, min(1, w.h / 0.9)) }); }
  return out;
}
function foamRound(g, R, x, y, u, sx, sy, k = 1) {
  const I = soft('248,253,255', 0.55); if (!I) return; const a0 = g.globalAlpha, t = R.clock * 7;
  for (let j = 0; j < 34; j++) { const at = t + j * 0.618, life = at % 1, h = hash(j * 3.7 + floor(at) * 1.3), a = TAU * hash(j * 5.1 + floor(at) * 2.3), d = 1.5 + 3.0 * h + 1.4 * life, r = (0.28 + 0.62 * hash(j * 1.9 + floor(at))) * (0.7 + 0.6 * life) * u; g.globalAlpha = a0 * 0.8 * k * sin(PI * life); g.drawImage(I, sx(x + d * 1.25 * cos(a)) - r, sy(y + 0.4 + 0.62 * d * sin(a)) - r * 0.8, 2 * r, 1.6 * r); }
  g.globalAlpha = a0;
}
export function air(g, S, o, u, sx, sy, top, bottom, near) {
  const R = runOf(S, o); if (near || !R.bits.length) return; const M = soft('240,248,253', 0.45), N = soft('255,253,252', 0.6); if (!M) return;
  keep(() => { g.save(); const a0 = g.globalAlpha; for (const b of R.bits) { const [x, y, z, k] = bitAt(b, R.clock); if (k >= 1 || y < top - 4 || y > bottom + 8) continue; const r = b.r * (b.of === 'drop' ? 1 - 0.3 * k : 1 + 1.6 * k) * u, X = sx(x), Y = sy(y - z); if (b.of === 'drop') { g.globalAlpha = a0 * 0.95 * (1 - k * k); g.fillStyle = '#5f8fa6'; g.beginPath(); g.arc(X + 0.25 * r, Y + 0.35 * r, r, 0, 7); g.fill(); g.fillStyle = '#f4fbff'; g.beginPath(); g.arc(X, Y, r * 0.86, 0, 7); g.fill(); } else { g.globalAlpha = a0 * (b.faint ?? 0.8) * (1 - k); g.drawImage(b.of === 'mist' ? M : N, X - 1.5 * r, Y - 1.3 * r, 3 * r, 2.6 * r); } } g.restore(); }, null, []);
}

const BLUES = () => { const s = openPictures(PICS).s.blues; return s && G.blues ? { ...G.blues, im: s.im } : null; };
const blueAt = q => [[q.stand[0] - q.w / 2, q.stand[1], 1], [q.stand[0] + q.w / 2, q.stand[1], 1]];
function collars(g, S, q, { u, sx, sy, lean }) {
  const R = RUNS.get(S), M = soft('250,254,255', 0.7); if (!R || !M) return; const F = q.who === 'b' ? blueAt(q) : postsOf(q);
  F.forEach(([x, y], i) => { const w = depthAt(S, x, y, R.y), a = lean(i); if (!w || w.h < 0.08 || (a && a.flat)) return; const k = min(1, w.h / 0.5), d = w.u > 0 ? -1 : 1, s = x < 50 ? -1 : 1, X = sx(x), Y = sy(y), a0 = g.globalAlpha; g.save(); g.lineCap = 'round';
    for (let j = 0; j < 3; j++) { const e = (R.clock * 1.6 + j / 3) % 1, r = (0.7 + 2.4 * e) * u; g.globalAlpha = a0 * 0.8 * k * (1 - e); g.strokeStyle = '#fbfeff'; g.lineWidth = 0.32 * u; g.beginPath(); g.ellipse(X - s * d * 0.9 * e * u, Y + 0.1 * u, r, r * 0.62, 0, 0, TAU); g.stroke(); }
    for (let j = 0; j < 5; j++) { const h = hash(j * 3.3 + floor(R.clock * 11 + j * 0.3) * 1.7), r = (0.5 + 0.5 * h) * u; g.globalAlpha = a0 * 0.8 * k; g.drawImage(M, X + s * d * -0.2 * u + (h - 0.5) * 1.6 * u - r, Y - (0.1 + 0.5 * h * k) * u - r, 2 * r, 1.7 * r); } g.restore(); });
}
export function gate(g, S, q, at) { flags(g, S, q, at); keep(() => collars(g, S, q, at), null, []); }
function flags(g, S, q, at) {
  const s = openPictures(PICS).s.gates, hers = s && GATES ? { ...GATES, im: s.im, mix: 'multiply' } : null, blue = BLUES(); if (!hers || !blue) return; const theirs = { ...blue, mix: 'multiply' };
  if (q.who === 'o' || !q.who) return drawGate(g, S, q, hers, at);
  if (q.who === 'b') return drawGate(g, S, q, { ...theirs, posts: blueAt }, at);
  const P = postsOf(q); drawGate(g, S, q, { ...hers, posts: () => [P[0]] }, at); drawGate(g, S, q, { ...theirs, posts: () => [P[1]] }, { ...at, lean: () => at.lean(1) });
}

export const passers = S => { const R = RUNS.get(S), F = R && R.F; return F ? [F] : null; };
export const wet = S => !!S.world.wet && !(S.down > 0), skims = wet, pool = S => { if (!(S.down > 0 && S.fall && S.fall.wet && S.time - S.fall.at < WATER.swept)) return null; const w = depthAt(S, S.x, S.y); return w && w.h > 0.15 ? { z: min(1.6, 1.9 * w.h), c: '150,196,208', see: 0.5, in: 1 } : null; };
export function words(S, g) {
  if (!g) return null; const q = SURGES.find(q => S.y < q.y);
  const busy = SURGES.some((o, i) => { const a = ageOf(S, i); return a >= 0 && a < safeAt(o.kind); }); if (q && !busy && q.y - S.y < 95) return ['The river is about to rise from the crack down its middle. Be out by the bank, then cross behind it.', { x: 50, y: q.y + 20 }];
  if (g.who === 'b') return ['Blue flags are your friend’s, and your friend does the opposite of you. Go as far the other way.', { x: g.stand[0], y: g.stand[1] }];
  if (g.who === 'n') return ['One flag of each: you both go through the middle, you first.', { x: g.x, y: g.y }];
  return null;
}
