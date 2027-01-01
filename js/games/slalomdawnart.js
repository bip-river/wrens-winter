import { keep } from './slalompalette.js';
import { snowGlints } from './slalomglints.js';
import { play } from '../core/sfx.js';
import { turn } from '../core/turn.js';
import { drawnAt, hidesHer, seated, seenAt, standUp, stood, isUp, through } from './slalomrise.js';
import { openPictures } from './slalompictures.js';
import { bell } from './slalomsong.js';
import { wildLoad, wildSound } from './slalomwildsound.js';
import { PICS, LAY as G } from './slalomdawnlay.js';
import { EDGE, SNOWS as SWELLS, SUNUP, driftAt, edgeAt, knollAt } from './slalomdawn.js';
import { JUMP, WHO, herdHome } from './slalomelk.js';
import { DAY, deepSnow } from './slalomlongwaysnow.js';
import { resting, restPics } from './slalomrest.js';

let Q = null, coming = null;
export const herdHere = () => coming ||= Promise.all([import('./slalomhorsebody.js'), import('./slalomelkbody.js'), import('./slalomelkshow.js'), import('./slalomhorseplain.js')]).then(all => { Q = Object.assign({}, ...all); }, () => { coming = null; });

const { sin, cos, atan2, hypot, abs, min, max, PI } = Math, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, TAU = PI * 2;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, spin = a => ((a + PI) % TAU + TAU) % TAU - PI;
const hash = n => { const s = sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const snd = f => { try { f(); } catch {  } };
const SUN = G.sun, SHADE = '#8498d8', PRINT = '#8096d2', FAR = 16, CREEK = G.creek;
export const SNOW = '#c3cce4', snowAt = y => (y < CREEK.y - 200 ? SNOW : '#f4f1ee');

export const RISE = { cols: 4, lo: -7, hi: 9, eye: 230, down: 75 };
const above = (S, o) => { const at = drawnAt(S, o); return S.air > 0 ? max(0, (S.world.up || 0) - driftAt(at.x, at.y)) : 0; };
export const seats = seated(driftAt, above);
export const FEEL = { high: SWELLS, gain: 4, hop: 3.5, thump: 10, fall: 125, level: S => S.world.up > 0 };
const TREE = v => max(0, -0.9 * v);
const sized = (s, k) => s && { im: s.im, x: s.x * k, y: s.y * k, w: s.w * k, h: s.h * k };

const DEEP = [98, 120, 192], PALE = [140, 156, 214], SOFT = 9, night = y => { const k = ss((y - 120) / (SUNUP.from - 160)); return DEEP.map((v, n) => lerp(v, PALE[n], k)); };
export const sunAt = (S, x, y) => ss((edgeAt(S.world, x) - y + SOFT) / (2 * SOFT));
export const castFor = S => (x, y) => (S.world.sun == null ? 0 : sunAt(S, x, y));
const first = S => (S.world.lead > 0 && S.world.shone != null ? Math.exp(-max(0, S.time - S.world.shone) / 3.4) : 0);
const rose = S => (S.world.rose == null ? 0 : ss((S.time - S.world.rose) / 2.4)), lampAt = S => 1 - rose(S);

const RISEN = { ...DAY, lit: [255, 251, 240], mid: [214, 219, 243], dark: [138, 155, 216], shade: ['120,142,210', '164,180,230', '130,152,214', '116,138,208', '104,126,200', '128,148,212'], back: 300 };
const inDeep = (x, y) => y > G.deep[0] + 6 + 3 * sin(x * 0.11) + 2 * sin(x * 0.27 + 1) && y < G.deep[1] - 3 + 2 * sin(x * 0.17) + sin(x * 0.41), SNOWS = deepSnow({ ...RISEN, where: inDeep });
const deepAt = y => ss((y - G.deep[0]) / 30) * ss((G.deep[1] + 40 - y) / 30);
export const ownPowder = true, ownWind = true, leafy = S => inDeep(S.x, S.y);

const MADE = new Map(), once = (key, f) => { let v = MADE.get(key); if (v === undefined) MADE.set(key, v = f()); return v; };
resting(() => restPics(MADE));
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const COLORS = { shade: [128, 148, 212], lamp: [255, 176, 92], core: [255, 232, 176], beam: [255, 233, 200], flame: [255, 204, 146] };
const soft = name => (typeof document === 'undefined' ? null : once(name, () => keep(() => {
  const c = canvas(64, 64), q = c.getContext('2d'), k = COLORS[name].join(','), f = q.createRadialGradient(32, 32, 0, 32, 32, 32), glow = name === 'lamp' || name === 'core';
  if (name === 'beam' || name === 'flame') { for (let i = 0; i <= 12; i++) f.addColorStop(i / 12, `rgba(${k},${((1 - (i / 12) ** 2) ** 2.2).toFixed(3)})`); q.fillStyle = f; q.fillRect(0, 0, 64, 64); return c; }
  f.addColorStop(0, `rgba(${k},.95)`); f.addColorStop(glow ? 0.3 : 0.5, `rgba(${k},${glow ? 0.42 : 0.5})`); if (glow) f.addColorStop(0.62, `rgba(${k},.12)`); f.addColorStop(1, `rgba(${k},0)`); q.fillStyle = f; q.fillRect(0, 0, 64, 64); return c;
}, null, [])));
const HUES = { puff: [[255, 251, 244], [170, 184, 228]], dawn: [[255, 229, 178], [204, 158, 150]], breath: [[253, 253, 255], [206, 216, 242]], mist: [[255, 236, 200], [226, 190, 176]] };
const cloud = (hue, i) => (typeof document === 'undefined' ? null : once(hue + (i & 3), () => keep(() => {
  const N = 56, c = canvas(N, N), q = c.getContext('2d'), I = q.createImageData(N, N), D = I.data, [lit, dim] = HUES[hue], thin = hue === 'breath' || hue === 'mist', H = new Float32Array(N * N);
  const L = Array.from({ length: 7 }, (_, j) => { const n = j * 7.3 + (i & 3) * 31.7, a = TAU * hash(n), d = 0.46 * Math.sqrt(hash(n + 1)); return [cos(a) * d, sin(a) * d * 0.8, 0.36 + 0.24 * hash(n + 2)]; });
  for (let y = 0, o = 0; y < N; y++) for (let x = 0; x < N; x++, o++) { const X = (x + 0.5) / N * 2 - 1, Y = (y + 0.5) / N * 2 - 1; let k = 1; for (const [a, b, r1] of L) { const f = max(0, 1 - ((X - a) ** 2 + (Y - b) ** 2) / (r1 * r1 * 1.6)); k *= 1 - 0.75 * f * f; } H[o] = 1 - k; }
  for (let y = 0, o = 0; y < N; y++) for (let x = 0; x < N; x++, o++) { const at = (a, b) => H[clamp(b, 0, N - 1) * N + clamp(a, 0, N - 1)], k = clamp(0.62 + (thin ? 2.2 : 3.2) * ((at(x + 2, y) - at(x - 2, y)) * 0.75 + (at(x, y + 2) - at(x, y - 2)) * 0.66), 0, 1); for (let n = 0; n < 3; n++) D[o * 4 + n] = lerp(dim[n], lit[n], k); D[o * 4 + 3] = 255 * (thin ? 0.8 * H[o] ** 1.5 : ss(H[o] * 1.12)); }
  q.putImageData(I, 0, 0); return c;
}, null, [])));
const HIGH = 40, LOW = 330, edge0 = x => edgeAt({ sun: 0 }, x);
const paint = (h, y0, f) => { const c = canvas(124, h), q = c.getContext('2d'), I = q.createImageData(124, h); for (let j = 0, o = 0; j < h; j++) for (let i = 0; i < 124; i++, o += 4) f(edge0(i - 11.5) - (j + 0.5 + y0), I.data, o); q.putImageData(I, 0, 0); return c; };
const veil = () => (typeof document === 'undefined' ? null : once('veil', () => keep(() => paint(HIGH + LOW, -HIGH, (d, D, o) => { D[o] = D[o + 1] = D[o + 2] = 255; D[o + 3] = 255 * ss((d + SOFT) / (2 * SOFT)); }), null, [])));
const honey = () => (typeof document === 'undefined' ? null : once('honey', () => keep(() => paint(190, -150, (d, D, o) => { D[o] = 255; D[o + 1] = 190; D[o + 2] = 104; D[o + 3] = 255 * ss((d + 4) / 13) * Math.exp(-max(0, d - 6) / 26) * ss((150 - d) / 60); }), null, [])));
const blaze = () => (typeof document === 'undefined' ? null : once('blaze', () => keep(() => paint(190, -150, (d, D, o) => { const k = d < 0 ? Math.exp(-((d / 5) ** 2)) : 0.62 * Math.exp(-d / 34) + 0.38 * Math.exp(-((d / 9) ** 2)); D[o] = 255; D[o + 1] = 176 + 20 * k; D[o + 2] = 84; D[o + 3] = 255 * k * ss((150 - d) / 60); }), null, [])));

const RUNS = new WeakMap();
function runOf(S, o) {
  let R = RUNS.get(S); if (!o) return R;
  const end = o.stop ? o.stop.t : 0, t = S.started ? (S.time || 0) + end : 0, now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0;
  if (!R || t < R.t - 0.05) { RUNS.set(S, R = { t, dt: 0, n: 0, seen: S.world.ev.length, bits: [], prints: [], herd: [], clock: 0, frost: new Map(), veil: new Map(), quiet: !!o.calm }); herdHere(); }
  if (Q && !R.herd.length) R.herd = WHO.map(newElk);
  const dt = S.started ? t - R.t : o.idle != null || o.live ? now - (R.now ?? now) : 0;
  if (t !== R.t || (dt > 0 && now !== R.now)) { R.dt = clamp(dt, 0, 0.05); R.t = t; R.n++; }
  R.now = now; R.x = o.x + (o.stop ? o.stop.dx || 0 : 0); R.y = o.y + (o.stop ? o.stop.dy || 0 : 0); R.back = S.ended || !S.started ? 0 : o.back || 0;
  if (S.ended && R.end == null) R.end = t; else if (!S.ended) { R.end = null; R.home = null; }
  return see(S, R);
}
const bit = (R, b) => R.bits.push({ at: R.clock, ...b });
const puffs = (R, n, f) => { for (let j = 0; j < n; j++) bit(R, f(Math.random(), Math.random(), j)); };
function bitAt(b, t) { const e = t - b.at, dr = b.drag ?? 1.6, q = (1 - Math.exp(-dr * e)) / dr, gr = b.g ?? 16; return [b.x + b.vx * q + (b.rime ? 0.9 * sin(e * 3 + b.r * 40) : 0), b.y + b.vy * q, max(0, b.z + b.vz * e - 0.5 * gr * e * e), e / b.life]; }
const ring = (R, n, x, y, r, v, on = 0, by) => puffs(R, n, (h, h2, j) => { const a = TAU * (j + h) / n, q = v * (0.4 + 0.6 * h2); return { by, x: x + cos(a) * r, y: y + sin(a) * r * 0.7, z: 0.3, vx: cos(a) * q, vy: sin(a) * q * 0.7 + on, vz: 4 + 12 * h2, r: 0.7 + 1.2 * h2, life: 0.4 + 0.4 * h, drag: 2.6 }; });
const panOf = (R, x) => clamp((x - R.x) / 50, -0.7, 0.7);

const WHY = { late: 'Turned late', wide: 'Too far away', crowd: 'Too close', gate: 'Missed the flags', skid: 'Skidded', ford: 'The splash', fall: 'Your fall', hit: 'Your fall' };
function see(S, R) {
  if (R.did === R.n) return R; R.did = R.n; R.clock += R.dt; if (S.started && !R.asked && !R.quiet) { R.asked = 1; snd(() => turn(2).then(wildLoad)); }
  const W = S.world, E = W.ev, t = R.t, H = R.herd;
  if (R.seen > E.length) R.seen = 0;
  for (; R.seen < E.length; R.seen++) {
    const [at, k, a, b, c, d] = E[R.seen]; if (at > t) break; if (t - at > 1.5) continue;
    if (k === 'hear') { R.call = R.clock; snd(() => wildSound('elk')); }
    else if (k === 'off') snd(() => { play('snort1', { gain: 0.5, pan: 0.2, rate: 0.86 }); play('snowfall', { gain: 0.5, delay: 0.1 }); });
    else if (k === 'turn') { for (const w of H) if (w.st && hypot(w.x - R.x, w.y - R.y) < 26) w.glad = R.clock; snd(() => bell(2 + a % 5, { vel: 0.26 + 0.03 * a })); }
    else if (k === 'lead') R.tell = { at: R.clock, say: 'They follow you now', hers: 1 };
    else if (k === 'wary' && H[a]) { if ((R.warned = (R.warned || 0) + 1) < 3) R.tell = { at: R.clock, w: H[a], say: 'Turn sooner' }; snd(() => play('snort1', { gain: 0.42, rate: 1.04, pan: panOf(R, H[a].x) })); }
    else if (k === 'back' && H[a]) { H[a].glad = R.clock; R.tell = { at: R.clock, w: H[a], say: 'Back with you', n: b }; snd(() => [0, 2, 4].forEach((s, i) => bell(2 + s, { vel: 0.34, after: 0.02 + 0.09 * i, pan: panOf(R, H[a].x) }))); }
    else if (k === 'strays' && H[a]) { H[a].shy = R.clock; R.tell = { at: R.clock, w: H[a], say: WHY[c] || '', n: b }; snd(() => play('snort2', { gain: 0.6, rate: 0.9, pan: panOf(R, H[a].x) })); }
    else if (k === 'leap') { R.up = R.clock; snd(() => { play('silk', { gain: 0.9, rate: 0.62, lp: 2400 }); [0, 4, 7, 9, 11, 14].forEach((s, i) => bell(2 + s, { vel: (c ? 0.5 : 0.36) - 0.02 * i, after: 0.09 * i, pan: 0.2 * sin(i * 2) })); }); }
    else if (k === 'land') { ring(R, 20, a, b, 2.5, 34, 24); snd(() => { play('plunge2', { gain: 0.7, rate: 0.95 }); play('snowfall', { gain: 0.7, delay: 0.08 }); }); }
    else if (k === 'ford') { puffs(R, 46, (h, h2, j) => ({ dot: j % 3, water: 1, x: a + (h - 0.5) * 5, y: b + 2 + 5 * h2, z: 0.3, vx: (h - 0.5) * 70, vy: 20 + 34 * h2, vz: 12 + 26 * h2, r: j % 3 ? 0.22 + 0.24 * h : 0.8 + h2, life: 0.55 + 0.4 * h, g: 60, drag: 1 })); snd(() => { play('splash1', { gain: 1 }); play('slush', { gain: 0.8, delay: 0.1 }); }); }
    else if (k === 'way') snd(() => bell(a ? 4 : 2, { vel: 0.22 }));
  }
  if (W.rose != null && t - W.rose < 9 && R.dt > 0) for (const w of H) if (!w.lit && sunAt(S, w.x, w.y) > 0.5) { w.lit = R.clock; const n = R.shone = (R.shone || 0) + 1; if (abs(w.y - R.y) < 70) snd(() => bell(n - 1, { vel: 0.2, pan: panOf(R, w.x) })); if (!w.i) { R.call = R.clock; snd(() => wildSound('elk')); } }
  if (!R.lit && S.started && sunAt(S, R.x, R.y - (W.up || 0)) > 0.5) { R.lit = R.clock; if (W.rose != null && t - W.rose < 6) snd(() => { [0, 2, 4, 7, 9, 11, 14].forEach((s, i) => bell(s, { vel: 0.36 - 0.02 * i, after: 0.1 * i, pan: 0.1 * i - 0.3 })); }); }
  { const a = clamp(atan2(S.vx || 0, max(24, S.speed || 0)), -0.8, 0.8); R.beam = R.beam == null || !(R.dt > 0) ? R.beam ?? a : R.beam + (a - R.beam) * min(1, R.dt * 7); }
  R.gold = first(S); R.edge = x => edgeAt(W, x);
  if (R.dt > 0) frost(S, R);
  if (!Q) return R;
  if (R.dt > 0 || !H[0].body.now[2]) {
    const L = whereabouts(S, R); H.forEach((w, i) => poses(S, R, w, L[i], R.dt));
    const drop = SNOWS.snowStep(R, S, inDeep(R.x, R.y) && !(S.air > 0) && !(S.down > 0)); R.snow.wide = 2.3;
    if (drop === 'in') snd(() => { play('plop2', { gain: 0.9, rate: 0.6, lp: 1300 }); play('swish', { gain: 0.9, rate: 0.55, lp: 1700 }); });
    if (R.bits.length > 620) R.bits.splice(0, R.bits.length - 620); R.bits = R.bits.filter(b => R.clock - b.at < b.life); if (R.prints.length > 620) R.prints.splice(0, R.prints.length - 620);
  }
  return R;
}
function whereabouts(S, R) {
  if (R.end == null) return S.world.herd;
  if (!R.home) { R.home = S.world.herd.map(e => { const c = e.slice(); c.v = e.v; return c; }); R.told = 0; }
  if (R.dt > 0) herdHome(R.home, R.t - R.end, R.dt, { x: R.x, y: R.y }); return R.home;
}

const SLIM = G.trees.map((q, i) => ({ x: q[0], y: q[1], v: +q[2].slice(1), k: q[3], i })).filter(q => q.v > 3 && q.v < 8 && q.x > 2 && q.x < 98);
function frost(S, R) {
  for (const q of SLIM) {
    if (q.y < R.y - 60 || q.y > R.y + 175) continue; const f = R.frost.get(q.i) || { sun: null, at: -9, was: 0 }; R.frost.set(q.i, f);
    const k = sunAt(S, q.x, q.y - 14); if (k > 0.6 && f.was <= 0.6 && S.world.rose != null) f.sun = R.clock + 0.15 + 1.3 * hash(q.i * 3.1); f.was = k; let n = 0;
    if (f.sun != null && R.clock > f.sun) { f.sun = null; n = 20; } else if (S.y < G.fin && k > 0.5 && R.clock - f.at > 1.6 && ((abs(q.x - R.x) < 9 && abs(q.y - R.y) < 7 && !(S.air > 0)) || R.herd.slice(0, 3).some(w => abs(w.x - q.x) < 8 && abs(w.y - q.y) < 6))) n = 26;
    if (n) { f.at = R.clock; puffs(R, n, (h, h2, j) => ({ rime: 1, x: q.x + (h - 0.5) * 13 * q.k, y: q.y + 0.4, z: (9 + 19 * h2) * q.k, vx: 1.5 + 3 * h, vy: 0.5, vz: -1 - 3 * h, r: 0.13 + 0.2 * hash(j * 1.7 + h), life: 1.5 + 1.1 * h2, g: 3.2, drag: 0.5 })); if (abs(q.y - R.y) < 40) snd(() => bell(7 + (q.i * 2) % 8, { vel: 0.13, pan: panOf(R, q.x) })); }
  }
}

const TINTS = [[1, 1, 1], [0.96, 0.95, 0.96], [1.12, 1.08, 1.0], [0.88, 0.86, 0.86], [1.05, 1.0, 0.95], [0.93, 0.92, 0.95], [1.1, 1.1, 1.08], [1.0, 0.95, 0.9], [1.12, 1.08, 1.02], [0.9, 0.9, 0.92], [1.08, 1.02, 0.98], [1.02, 1.0, 1.02]], MANE = { bull: [[0.05, 0.028, 0.018], [0.105, 0.062, 0.038]], cow: [[0.085, 0.047, 0.027], [0.155, 0.093, 0.056]] };
const own = a => atan2(sin(a), cos(a) / Q.FLAT), swift = a => hypot(sin(a), cos(a) / Q.FLAT);
const kindOf = i => (WHO[i].calf ? 'calf' : i ? 'cow' : 'bull'), newBody = i => new Q.HorseBody(i * 1.7 + 0.3, {}, { bull: Q.BULL, cow: Q.COW, calf: Q.CALF }[kindOf(i)]);
const newElk = (_, i) => ({ i, kind: kindOf(i), k: 5.3 * (0.97 + 0.06 * hash(i * 2.3)), x: 0, y: -999, a: 0, v: 0, vx: 0, vy: 0, z: 0, up: 0, floor: 0, fly: null, graze: 1, alert: 0, look: 0, body: newBody(i) });
function poses(S, R, w, e, dt) {
  const W = S.world, i = w.i, k = w.k, t = R.clock; let [x, y] = e; const dx = x - w.x, dy = y - w.y;
  if (hypot(dx, dy) > 14) { w.body = newBody(i); w.vx = sin(e[2]) * e[3]; w.vy = cos(e[2]) * e[3]; w.a = e[2]; w.sn = null; } else if (dt > 0) { const q = min(1, dt * 10); w.vx += (dx / dt - w.vx) * q; w.vy += (dy / dt - w.vy) * q; }
  w.x = x; w.y = y; w.v = hypot(w.vx, w.vy); w.st = e[4];
  const to = e[2] + clamp(spin(atan2(w.vx, w.vy) - e[2]), -0.6, 0.6) * ss((w.v - 6) / 18); w.a = spin(w.a + clamp(spin(to - w.a) * 12, -4.5, 4.5) * dt); if (!dt) w.a = e[2];
  const B = w.body, v = w.v * swift(w.a) / k, p = (y - JUMP[0]) / (JUMP[1] - JUMP[0]), left = (JUMP[0] - y) / max(20, w.vy); let hurry = 1, gather = 0, pitch = 0; w.floor = driftAt(x, y);
  if (left > 0 && left < 1.1 && w.v > 30) { const fq = v / B.stride(v), n = max(1, Math.round(fq * left + B.ph - Q.OFF)) + Q.OFF - B.ph; hurry = clamp(n / (fq * left), 0.8, 1.25); gather = ss((0.36 - left) / 0.2); }
  if (p > 0 && p < 1) { if (!w.fly && dt) ring(R, 5, x, y - w.floor, 1.5, 16, 8, i); w.fly = max(p, 0.001); w.up = 5.6 * (w.kind === 'calf' ? 0.8 : 1) * sin(PI * p) + max(0, driftAt(x, JUMP[0]) * (1 - p * p) - w.floor); pitch = 0.36 * (1 - 1.9 * p); B.leap(p); }
  else { if (w.fly && p >= 1) { ring(R, 8, x + sin(w.a) * 3, y + 3, 2, 24, 26, i); if (abs(y - R.y) < 60) snd(() => play('thud1', { gain: i ? 0.24 : 0.45, rate: 0.8 + 0.1 * hash(i), pan: panOf(R, x), lp: 1400 })); } w.fly = null; w.up = 0; }
  const run = w.v > 3, heard = W.heard != null, off = W.off != null, home = R.end != null, since = home && e.since != null ? R.t - R.end - e.since : -1, calls = R.call != null && !i ? R.clock - R.call : 9;
  if (home && !i && since > 0.3 && R.told !== 1) { R.told = 1; R.call = t; snd(() => wildSound('elk')); }
  const bugle = i ? 0 : ss((calls - 0.05) / 0.35) * ss((2.1 - calls) / 0.5), dxh = (R.x - x) / k, dyh = (R.y - y) / (k * Q.FLAT), yaw = spin(atan2(dxh, dyh) - own(w.a)), seen = abs(yaw) < 2.2 && hypot(dxh, dyh) < 30;
  const feeds = !run && !bugle && ((!heard && !off) || (home && i && since > 0.7 + 1.5 * hash(i * 1.9) && sin(t * 0.55 + i * 2.4) > -0.86)) && (heard || off || sin(t * 0.4 + i * 2.1) > -0.8), wary = !home && (W.wary === i || (!e[4] && off)), pleased = t - (w.glad ?? -9) < 0.8, looks = seen && (home ? !i || !feeds : heard && !off ? 1 : run ? wary || pleased || (sin(t * 0.9 + i * 1.7) > 0.72 && abs(y - R.y) < 40) : 0);
  w.graze += ((feeds ? 1 : 0) - w.graze) * min(1, dt * 2.4) + (dt ? 0 : (feeds ? 1 : 0) - w.graze); w.look += ((looks ? 1 : 0) - w.look) * min(1, dt * 4); w.alert += (((heard && !off) || (home && !i && since > -0.5) || bugle || wary ? 1 : 0) - w.alert) * min(1, dt * 5);
  B.step(dt, { x: x / k, y: y / (k * Q.FLAT), z: w.up / k, a: own(w.a), v: v < 0.12 ? 0 : v, pitch, graze: w.graze, alert: w.alert, gather, look: w.look > 0.02 || bugle ? [clamp(yaw, -1.1, 1.1) * w.look * (1 - 0.6 * bugle), 0.95 * bugle] : null, ears: e[4] && !wary && !(t - w.shy < 1.2) ? 0.1 * bugle : 0.8, jaw: bugle ? 0.9 * bugle : w.graze > 0.5 ? 0.35 + 0.35 * sin(t * 7 + i * 2) : 0, hurry });
  for (const [leg, fx, fy] of B.steps) hoof(R, w, fx * k, fy * k * Q.FLAT, leg > 1, v); B.steps.length = 0; breathes(R, w, dt, bugle);
  const q = w.sn || (w.sn = { q: 0, snow: { cut: [], wide: 1.05, turn: 0 } }), D = q.snow, inn = run && inDeep(x, y); q.q += ((inn ? 1 : 0) - q.q) * min(1, dt * 7); q.x = x; q.y = y;
  if (inn && dt) { const l = D.cut.at(-1); if (!l || y - l.y > 2) D.cut.push({ x, y, w: 0 }); } D.was = inn; while (D.cut.length && D.cut[0] && D.cut[0].y < R.y - 95) D.cut.shift();
}
function hoof(R, w, x, y, hind, v) {
  if (y < R.y - 80 || y > R.y + 190) return; const deep = deepAt(y), wet = y > CREEK.y - 1 && y < CREEK.y + CREEK.w + 3; if (hind && deep < 0.5 && !wet && y < G.fin + 44) R.prints.push([x, y, w.a, driftAt(x, y)]);
  if (v < 1 && !deep) return; const near = abs(y - R.y) < 45;
  if (v < 4) { bit(R, { by: w.i, x, y, z: 0.2, vx: 0, vy: 0, vz: 3, r: 0.5, life: 0.4 }); return; }
  const s = sin(w.a), c = cos(w.a), z0 = driftAt(x, y), k = clamp(w.v / 60, 0.3, 1.2);
  puffs(R, hind ? 2 + Math.round(3 * deep) : 1 + Math.round(2 * deep), (h, h2) => ({ by: w.i, x: x + (h - 0.5) * 1.6, y: y - z0 + (h2 - 0.5), z: 0.2, vx: s * w.v * 0.35 + (h - 0.5) * 16 * k, vy: c * w.v * (0.2 + 0.3 * h2), vz: (4 + 13 * h2) * k * (1 + 0.7 * deep), r: (0.45 + 0.75 * h2) * (1 + 0.9 * deep), life: 0.35 + 0.3 * h, drag: 2, g: 34 }));
  if (hind) puffs(R, near ? 3 : 1, (h, h2) => ({ by: w.i, dot: 1, x: x + (h - 0.5) * 1.6, y: y - z0 + (h2 - 0.5) * 1.8, z: 0.3 + h * h2 * 2, vx: s * w.v * 0.4 + (h - 0.5) * 30, vy: c * w.v * (0.1 + 0.45 * h2), vz: 10 + 24 * h2 * k, r: 0.12 + 0.2 * h, life: 0.5 + 0.25 * h2, drag: 0.7, g: 62 }));
  if (hind && near && w.i < 5 && !(R.clock - (R.beat || 0) < 0.16)) { R.beat = R.clock; R.foot = ((R.foot || 0) + 1) % 3; snd(() => play('hoof' + (1 + R.foot), { gain: 0.2 + 0.12 * k, rate: 0.86 + 0.02 * w.i + 0.06 * Math.random(), pan: panOf(R, x), lp: 2600 })); }
}
function breathes(R, w, dt, bugle) {
  const v = w.body.v || 0, every = bugle > 0.5 ? 0.09 : v > 4 ? 0.5 : 2.2; w.air = min(every * 1.2, w.air ?? hash(w.i) * every) - dt; if (w.air > 0 || (w.graze > 0.5 && !bugle) || abs(w.y - R.y - 50) > 130) return; w.air = every * (0.85 + 0.3 * Math.random());
  const n = w.body.nose(), x = w.x + n[0] * w.k, y = w.y + n[1] * w.k * Q.FLAT, s = sin(w.a), c = cos(w.a);
  puffs(R, 2, (h, h2) => ({ breath: 1, x: x + (h - 0.5) * 0.6, y, z: n[2] * w.k + w.floor + (w.up || 0), vx: s * (w.v * 0.8 + 7) + (h - 0.5) * 4, vy: c * (w.v * 0.8 + 5 * h2), vz: 1.5 + 2 * h2 + 5 * bugle, r: 0.55 + 0.6 * h2, life: v > 4 ? 0.55 : 1.4, drag: 2.4, g: -1.5 }));
}

const cell = (g, im, [x, y, w, h], [bx, by, bw, bh], X, Y, k) => { if (w > 0 && h > 0) g.drawImage(im, x, y, w, h, X + bx * k, Y + by * k, bw * k, bh * k); };
const seenX = (w, R) => w.x - R.back * w.vx, seenY = (w, R) => w.y - R.back * w.vy;
const longer = (R, lit) => (lit == null ? 1 : 1 + 1.3 * Math.exp(-(R.clock - lit) / 1.3));
let DARK = null;
const grass = y => ss((y - G.fin - 24) / 60);
const TORCH = { x: 28, y: 46, on: 25, near: [19, 16] };
function lampOn(R, S, x, y) {
  const L = lampAt(S); if (L < 0.02) return 0; const a = R.beam || 0, dx = x - R.x, dy = y - R.y, p = dx * cos(a) - dy * sin(a), q = dx * sin(a) + dy * cos(a) - TORCH.on; return L * ss(1.35 - min(hypot(p / TORCH.x, q / TORCH.y), hypot(dx, dy) / 24)) * ss((edgeAt(S.world, x) < y ? y - edgeAt(S.world, x) : 0) / 26);
}
const awayFrom = (R, x, y, k) => { const dx = (x - R.x) / k, dy = (y - R.y + 3) / (k * Q.FLAT), d = hypot(dx, dy) || 1, l = clamp(0.5 + d * 0.22, 0.6, 2.1); return [dx / d * l, dy / d * l]; };
function drawHerd(R, S, A, g, u, top, bottom) {
  if (typeof document === 'undefined') return; const px = u * g.getTransform().a, at = R.n + ':' + px.toFixed(3) + ':' + top.toFixed(1); if (R.drew === at) return; R.drew = at; for (const w of R.herd) w.pic = null;
  if (!Q) return; const L = R.herd.filter(w => w.y > top - FAR && w.y - w.up < bottom + FAR && w.body.now[2]), clock = typeof performance === 'undefined' ? 0 : performance.now(); if (!L.length) { Q.pace(clock, false); return; }
  const H = A.s.bull && A.s.cow && Q.theElk({ bull: { buf: A.s.bull.im, tall: 1.5, many: 700, long: 0.17 }, cow: { buf: A.s.cow.im, tall: 1.34, many: 420, long: 0.10 } }); if (!H) return;
  const out = H.draw(L.map(w => { const d = edgeAt(S.world, w.x) - w.y; return { body: w.body, kind: w.kind === 'bull' ? 'bull' : 'cow', bare: w.kind === 'calf', k: w.k, z: 0, cast: (w.lamp = lampOn(R, S, w.x, w.y)) > 0.02 && sunAt(S, w.x, w.y) < 0.02 ? awayFrom(R, w.x, w.y, w.k) : SUN.map(v => v * longer(R, w.lit)), tint: TINTS[w.i], hair: MANE[w.kind] || MANE.cow, dawn: abs(d) > 60 ? [d > 0 ? 1e4 : -1e4, 0] : [d / (w.k * Q.FLAT), -0.30 / Q.FLAT] }; }), px, R.clock); L.forEach((w, i) => { w.pic = out[i]; });
  const c = DARK || (DARK = canvas(16, 16)), q = c.getContext('2d'); if (c.width !== H.canvas.width || c.height !== H.canvas.height) { c.width = H.canvas.width; c.height = H.canvas.height; }
  q.globalCompositeOperation = 'copy'; q.fillStyle = SHADE; q.drawImage(H.canvas, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillRect(0, 0, c.width, c.height); Q.pace(clock);
}
const PLAIN = { bull: { coat: [0.34, 0.24, 0.15], low: [0.12, 0.07, 0.045], hair: [[0, 0, 0], [0.09, 0.05, 0.03]] }, cow: { coat: [0.30, 0.19, 0.11], low: [0.13, 0.08, 0.05], hair: [[0, 0, 0], [0.13, 0.08, 0.05]] } }, RUMP = '#e6d3ac', HORN = '#7d6246';
const BEAM = [[0.62, 1.2, 0.06], [0.4, 1.42, 0.17], [0.18, 1.62, 0.26], [-0.06, 1.8, 0.27]], TINES = [[0, 0.88, 1.33, 0.11], [1, 0.62, 1.68, 0.24], [2, 0.34, 1.9, 0.29]];
function plain(g, w, X, Y, u, dark) {
  const B = w.body, k = w.k * u, K = PLAIN[w.kind === 'bull' ? 'bull' : 'cow']; if (dark) { Q.drawPlain(g, B, K, X, Y, k, SUN, SHADE); return; } Q.drawPlain(g, B, K, X, Y, k); const at = p => [X + p[0] * k, Y + (p[1] * Q.FLAT - p[2]) * k];
  { const [x, y] = at(B.bone('t0')); g.fillStyle = RUMP; g.beginPath(); g.arc(x, y, 0.13 * k * B.built.S / 1.5, 0, 7); g.fill(); }
  if (w.kind === 'bull') { g.strokeStyle = HORN; g.lineCap = g.lineJoin = 'round'; g.lineWidth = 0.045 * k; g.beginPath(); for (const s of [-1, 1]) { const P = BEAM.map(([f, up, r]) => at(B.at(5, [f * 1.5, up * 1.5, r * 1.5 * s]))); P.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); for (const [i, f, up, r] of TINES) { g.moveTo(...P[i]); g.lineTo(...at(B.at(5, [f * 1.5, up * 1.5, r * 1.5 * s]))); } } g.stroke(); }
}
const live = w => w.pic && Q.theElk();
const elk = (g, w, R, sx, sy, u) => { const H = live(w), [X0, Y0, near] = seenAt(seenX(w, R), seenY(w, R) + 1.5 * w.sn.q, w.floor), q = near * (1 + 0.011 * w.up), X = sx(X0), Y = sy(Y0); if (H) cell(g, H.canvas, w.pic.it, w.pic.box, X, Y, w.k * u * q); else plain(g, w, X, Y, u); };
function ploughs(g, w, R, sx, sy, u) {
  const q = w.sn.q; if (q < 0.03 || !cloud('puff', 0)) return; const s = sin(w.a), c = cos(w.a), run = clamp(w.v / 30, 0, 1), X = seenX(w, R), Y = seenY(w, R) - w.floor + 1.5 * q;
  for (let j = 0; j < 11; j++) { const f = (j / 10 - 0.5) * 2, h = hash(j * 3.7 + w.i), x = X + s * f * 0.62 * w.k + c * (h - 0.5) * 2.2, y = Y + c * f * 0.62 * w.k * Q.FLAT + 0.5, up = run * (0.5 + 0.5 * f) * (1.4 + 1.1 * sin(R.clock * (13 + 6 * h) + j * 2.1)), r = (1.1 + 0.5 * h + 0.6 * run) * q; g.globalAlpha = 0.86 * q; g.drawImage(cloud('puff', j + w.i), sx(x) - 1.5 * r * u, sy(y - 0.35 * up) - 1.15 * r * u, 3 * r * u, 2.3 * r * u); }
  g.globalAlpha = 1;
}
const FADE_BY = 1.75, FADE = Array.from({ length: 9 }, (_, i) => [-7 + FADE_BY * i, 1 - (1 - ss((i + 1) / 9)) / (1 - ss(i / 9))]);
export function rise(S, o, top, bottom) {
  const W = S.world, A = openPictures(PICS); if (W.sun > bottom + 30) return null; const N = PICS.g.map((_, i) => A.s['n' + i]), first = N.findIndex(q => q); if (first < 0 || PICS.y0 + (first - 1) * PICS.strip > bottom) return null;
  return { over: [{ strips: N.map((q, i) => (q ? q.im : i === first - 1 && A.g[i])), dawn: [W.sun + FADE[0][0], -EDGE.slant, 9 * FADE_BY], waves: EDGE.waves }] };
}
function blueHour(g, S, A, top, bottom, sx, sy, u) {
  const W = S.world; if (isUp() || W.sun > bottom + 30) return; const N = PICS.g.map((_, i) => A.s['n' + i]);
  for (const s of N) {
    if (!s || s.y > bottom || s.y + s.h < top || W.sun - 26 > s.y + s.h) continue; const put = () => g.drawImage(s.im, sx(s.x), sy(s.y), s.w * u, s.h * u + 0.8); if (W.sun + 34 < s.y) { put(); continue; }
    const x0 = 4 * Math.floor(s.x / 4), x1 = s.x + s.w + 4, line = (x, d) => g.lineTo(sx(x), sy(clamp(edgeAt(W, x) + d, s.y - 2, s.y + s.h + 2)));
    for (const [d, a] of FADE) { g.save(); g.beginPath(); for (let x = x0; x <= x1; x += 4) line(x, d); for (let x = x1 - (x1 - x0) % 4; x >= x0; x -= 4) line(x, a < 1 ? 8 : 999); g.closePath(); g.clip(); g.globalAlpha = a; put(); g.restore(); }
  }
}
export function ground(g, S, o, top, bottom, sx, sy, u) {
  const R = runOf(S, o), A = openPictures(PICS), W = S.world;
  keep(() => {
    g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; blueHour(g, S, A, top, bottom, sx, sy, u); g.restore();
    if (top < CREEK.y + 20 && bottom > CREEK.y) { g.save(); g.strokeStyle = '#ffffff'; g.lineCap = 'round'; for (let j = 0; j < 46; j++) { const h = hash(j * 3.3), h2 = hash(j * 5.1), q = (R.now * (0.035 + 0.03 * h) + h2) % 1, x = -10 + 120 * q, y = CREEK.y + 3 + (CREEK.w - 6) * h + 0.7 * sin(x * 0.2 + j), a = sin(PI * ((R.now * 0.7 + h2 * 9) % 1)); g.globalAlpha = 0.42 * a * a; g.lineWidth = 0.22 * u; g.beginPath(); g.moveTo(sx(x), sy(y)); g.lineTo(sx(x + 1.6 + 2.6 * h2), sy(y + 0.25 * sin(j))); g.stroke(); } g.restore(); }
  }, null, []);
  snowGlints(g, A, R.now, sx, sy, u, top, min(bottom, W.sun - 22));
  keep(() => {
    g.save(); for (const [c, dx, dy, a, z] of [['#ffffff', 0.12, 0.15, 0.2, 1.1], [PRINT, 0, 0, 0.26, 1.15], [PRINT, -0.05, -0.06, 0.4, 0.75]]) { g.globalCompositeOperation = c === PRINT ? 'multiply' : 'source-over'; g.fillStyle = c; g.globalAlpha = a; g.beginPath(); for (const [x, y, an, up] of R.prints) { if (y < top - 2 || y > bottom + 8) continue; const [X0, Y0] = up ? seenAt(x, y, up) : [x, y], X = sx(X0 + dx), Y = sy(Y0 + dy), ca = cos(an); g.moveTo(X + 0.36 * z * u * ca, Y - 0.36 * z * u * sin(an)); g.ellipse(X, Y, 0.36 * z * u, 0.56 * z * u, -an, 0, TAU); } g.fill(); } g.restore();
    g.save(); for (const w of R.herd) if (w.sn && w.sn.snow.cut.length > 3) SNOWS.trenches(g, w.sn, sx, sy, u, top, bottom); SNOWS.trenches(g, R, sx, sy, u, top, bottom); g.restore();
    drawHerd(R, S, A, g, u, top, bottom);
    const I = soft('shade'); g.save(); g.globalCompositeOperation = 'darken'; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    for (const w of R.herd) {
      if (w.y < top - FAR || w.y > bottom + FAR || !w.body.now[2]) continue; const [X0, Y0] = seenAt(seenX(w, R), seenY(w, R), w.floor), X = sx(X0), Y = sy(Y0), k = sunAt(S, w.x, w.y);
      const f = k > 0.02 ? k : live(w) ? w.lamp : 0; if (f > 0.02) for (const [how, a] of [['darken', 0.62 * (1 - grass(w.y))], ['multiply', 0.36 + 0.34 * grass(w.y)]]) if (a > 0.05) { g.globalCompositeOperation = how; g.globalAlpha = (a - 0.014 * w.up) * f; if (live(w)) cell(g, DARK, w.pic.dark, w.pic.floor, X, Y, w.k * u); else plain(g, w, X, Y, u, true); }
      g.globalCompositeOperation = 'darken';
      if (k < 0.98 && I) { g.globalAlpha = 0.75 * (1 - k) * (1 - 0.08 * w.up); g.save(); g.translate(X, Y); g.rotate(-w.a); const z = w.k * u * w.body.built.S / 1.5; g.drawImage(I, -0.62 * z, -1.15 * z, 1.24 * z, 2.3 * z); g.restore(); }
    }
    g.restore();
    if (I) { g.save(); for (const b of R.bits) { if (b.dot || b.breath || b.rime) continue; const [x, y, z, p] = bitAt(b, R.clock); if (p <= 0 || p >= 1 || z < 1 || y < top || y > bottom) continue; const r = b.r * (1.1 + p) * u; g.globalAlpha = 0.3 * (1 - p) * min(1, z / 5); g.drawImage(I, sx(x + z * SUN[0] * 0.5) - r, sy(y + z * SUN[1] * 0.5) - 0.6 * r, 2 * r, 1.2 * r); } g.restore(); }
  }, null, []);
}

const LAMPS = G.in.flatMap(([x, w, y], i) => [[x - w / 2 - 2.4, y + 0.6, -1, i], [x + w / 2 + 2.4, y + 0.6, 1, i]]);
export function things(S, o, u, sx, sy, top, bottom, w, h) {
  const R = runOf(S, o), A = openPictures(PICS), out = [], moves = !o.calm, t = R.now;
  for (const [x, y, name, k] of G.trees) {
    if (y < top - 3 || y > bottom + 60) continue; const v = +name.slice(1), sway = v < 4 ? 0 : v < 8 ? 0.009 : 0.004, hit = S.down > 0 && S.fall && S.fall.o, lit = sunAt(S, x, y - 16 * k), up = v < 4 ? knollAt(x, y) : 0, id = x * 1e4 + y;
    const hid = A.s[name] && hidesHer(sized(A.s[name], k), x, y, 0, TREE, S, o), veil = clamp((R.veil.get(id) || 0) + (hid ? 7 : -5) * R.dt, 0, 1); if (veil) R.veil.set(id, veil); else R.veil.delete(id);
    out.push({ y: hit && abs(hit.x - x) < 1 && abs(hit.y - y) < 6 ? min(y, o.y - 0.02) : y, real: h => through(h, sx(o.x), sy(o.y - 3), 9 * u, 0.82 * ss(veil), g => {
      if (moves && sway) { g.translate(sx(x), sy(y)); g.transform(1, 0, sway * sin(t * 1.0 + x * 0.3 + y * 0.05), 1, 0, 0); g.translate(-sx(x), -sy(y)); }
      const put = s => standUp(g, sized(s, k), x, y + up, u, sx, sy, up, TREE, v < 4 ? 6 : 3), was = g.globalAlpha; if (lit < 1) put(A.s['n' + name]); if (lit > 0) { g.globalAlpha = was * lit; put(A.s[name]); g.globalAlpha = was; } }) });
  }
  for (const [x, y, side] of LAMPS) if (y > top - 2 && y < bottom + 12) out.push({ y, real: g => { const s = A.s.lamp; if (!s) return; stood(g, x, y, 0, 9, u, sx, sy); g.scale(side, 1); g.drawImage(s.im, s.x * u, s.y * u, s.w * u, s.h * u); } });
  for (const w1 of R.herd) if (w1.sn && w1.y > top - FAR && w1.y - w1.up < bottom + FAR) out.push({ y: seenY(w1, R) + (w1.fly ? 2 : 0), real: g => keep(() => { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.save(); drawBits(g, R, w1.i, sx, sy, u, top, bottom); g.restore(); elk(g, w1, R, sx, sy, u); ploughs(g, w1, R, sx, sy, u); }, null, []) });
  if (!o.calm) SNOWS.snowThings(S, R, out, sx, sy, u, top, bottom);
  return out;
}

function drawBits(g, R, by, sx, sy, u, top, bottom) {
  if (!cloud('puff', 0)) return; const dots = [], gold = R.gold > 0.04;
  for (const b of R.bits) {
    if (b.by !== by || b.rime) continue; const [x0, y, z, p] = bitAt(b, R.clock); if (p >= 1 || p <= 0) continue; const [x, Y, near] = seenAt(x0, y, z); if (Y < top - 5 || Y > bottom + 5) continue;
    if (b.dot) { if (z > 0.05 || p < 0.1) dots.push([x, Y, near * b.r * 0.85 * (1 - 0.6 * p)]); continue; }
    const e = R.clock - b.at, r = near * b.r * (0.4 + 0.6 * ss(e / 0.12)) * (1 + (b.breath ? 2.6 : 1.5) * p) * 1.2, i = Math.floor(b.r * 977), a = (b.breath ? 0.5 : 0.72) * (1 - p) ** 1.3 * ss(e / 0.05), k = gold && y < R.edge(x) ? R.gold : 0;
    for (const [hue, f] of b.breath ? [['breath', 1 - k], ['mist', k * 1.3]] : [['puff', 1 - k], ['dawn', k]]) if (f > 0.03) { g.globalAlpha = min(1, a * f); g.drawImage(cloud(hue, i), sx(x) - r * u, sy(Y) - r * u, 2 * r * u, 2 * r * u); }
  }
  g.globalAlpha = 1; if (dots.length) { g.fillStyle = '#fffdf8'; g.beginPath(); for (const [x, y, r] of dots) { g.moveTo(sx(x) + r * u, sy(y)); g.arc(sx(x), sy(y), r * u, 0, 7); } g.fill(); }
}
function dayspring(g, S, sx, sy, u, top, bottom, x0, wide) {
  const W = S.world, y = S.y, lit = W.lead > 0, k = lit ? first(S) : W.rose != null ? 1 : 0, soon = lit ? 0.3 * k : 1.3 * ss((y - SUNUP.from + 90) / 150) * (1 - 0.7 * ss((W.sun - top + 14) / 34)); if ((soon < 0.02 && k < 0.02) || S.ended || W.sun < top - 60 && !soon) return; g.save();
  if (k > 0.02 && W.sun > top - 20) {
    const at = W.sun - 6, e = at < bottom + 60 ? g.createLinearGradient(sx(50) , sy(at), sx(50) + 0.275 * 40 * u, sy(at) - 0.917 * 40 * u) : null; if (e) { e.addColorStop(0, 'rgba(255,205,128,0)'); e.addColorStop(1, 'rgba(255,205,128,1)'); }
    g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.62 * k; g.fillStyle = e || 'rgb(255,205,128)'; g.fillRect(x0, sy(top) - 2, wide, (bottom - top) * u + 4);
  }
  const f = g.createLinearGradient(0, sy(top), 0, sy(top + 95)), c = lit ? 176 : lerp(84, 138, soon / 1.3), a = 0.5 * soon; f.addColorStop(0, `rgba(255,${Math.round(c)},${lit ? 84 : 110},${a.toFixed(3)})`); f.addColorStop(0.45, `rgba(255,${Math.round(c)},96,${(a * 0.34).toFixed(3)})`); f.addColorStop(1, 'rgba(255,170,90,0)');
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1; g.fillStyle = f; g.fillRect(x0, sy(top) - 2, wide, 97 * u); g.restore();
}
function tells(g, S, R, sx, sy, u, top, bottom) {
  const T = R.tell; if (!T || !T.say) return; const e = R.clock - T.at, long = T.hers ? 1.8 : 1.9; if (e > long || S.ended) { R.tell = null; return; }
  const night = edgeAt(S.world, R.x) < R.y, a = ss(e / 0.16) * ss((long - e) / 0.4), size = max(16, 4.1 * u), more = T.n == null ? '' : `${T.n} with you`; g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 ${size}px Jost, system-ui, sans-serif`;
  const half = g.measureText(T.say).width / 2 + 10, x = clamp(sx(T.hers ? R.x : T.w.x), sx(2) + half, sx(98) - half), y0 = T.hers ? R.y + 40 : clamp(T.w.y + 9, top + 14, bottom - 22), near = !T.hers && abs(x - sx(R.x)) < half + 5 * u && abs(y0 - R.y) < 11, y = sy(near ? R.y + 15 : y0) - 2 * u * ss(e / 0.5);
  g.shadowColor = night ? 'rgba(20,30,78,.95)' : 'rgba(255,255,255,.98)'; g.shadowBlur = 7; g.fillStyle = night ? '#ffffff' : '#1d2b4f'; for (let i = 0; i < 2; i++) g.fillText(T.say, x, y); if (more) { g.font = `500 ${size * 0.88}px Jost, system-ui, sans-serif`; for (let i = 0; i < 2; i++) g.fillText(more, x, y + size * 1.08); } g.restore();
}
const blob = (g, I, x, y, rx, ry, a, sx, sy, u) => { if (a > 0.01) { g.globalAlpha = min(1, a); g.drawImage(I, sx(x) - rx * u, sy(y) - ry * u, 2 * rx * u, 2 * ry * u); } };
const steam = (R, f) => { for (let j = 0; j < 30; j++) { const h = hash(j * 2.7), h2 = hash(j * 4.9), q = (R.now * (0.085 + 0.05 * h) + h2) % 1, x = -8 + 116 * hash(j * 7.7) + 10 * q + 2 * sin(R.now * 0.5 + j); f(x, CREEK.y + 3 + 10 * h2, 1 + 17 * q, 3 + 7.5 * q, ss(q / 0.2) * (1 - q) ** 1.1, h); } };
let DUSK = null;
function dusk(g, S, R, sx, sy, u, top, bottom) {
  const W = S.world, L = lampAt(S), y0 = Math.floor(top) - 2, tall = Math.ceil(bottom) + 2 - y0, c = DUSK || (DUSK = canvas(124, tall)); if (c.height < tall) c.height = tall + 8;
  const q = c.getContext('2d'), put = (im, x, y, rx, ry, a) => { q.globalAlpha = clamp(a, 0, 1); q.drawImage(im, x - rx, y - ry, 2 * rx, 2 * ry); }, all = f => { q.globalAlpha = 1; q.fillStyle = f; q.fillRect(-12, y0, 124, tall); };
  q.setTransform(1, 0, 0, 1, 12, -y0); q.globalCompositeOperation = 'source-over'; all(`rgb(${night(R.y).map(Math.round)})`);
  if (L > 0.01) { const f = q.createRadialGradient(50 + 0.4 * (R.x - 50), R.y + 34, 40, 50 + 0.4 * (R.x - 50), R.y + 34, 150), v = lerp(255, 150, L); f.addColorStop(0, '#ffffff'); f.addColorStop(1, `rgb(${Math.round(v)},${Math.round(v + 4 * L)},${Math.round(lerp(255, 188, L))})`); q.globalCompositeOperation = 'multiply'; all(f); q.globalCompositeOperation = 'source-over'; }
  if (W.sun - HIGH > y0) { q.globalAlpha = 1; q.fillStyle = '#ffffff'; q.fillRect(-12, y0, 124, W.sun - HIGH - y0 + 0.5); } if (W.sun + 34 > y0) { q.globalAlpha = 1; q.drawImage(veil(), -12, W.sun - HIGH); }
  if (L > 0.01) {
    for (const [x, y, side, i] of LAMPS) if (y > y0 - 24 && y < bottom + 24) put(soft('flame'), x + 1.6 * side, y - 1, 27, 20, 0.92 * L * flare(S, R, i, x, y));
    q.save(); q.translate(R.x, R.y); q.rotate(-(R.beam || 0)); put(soft('beam'), 0, TORCH.on, TORCH.x * 1.35, TORCH.y * 1.25, 0.95 * L); q.restore(); put(soft('beam'), R.x, R.y - 1, TORCH.near[0], TORCH.near[1], 0.9 * L);
  }
  q.globalAlpha = 1; g.save(); g.globalCompositeOperation = 'multiply'; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, 124, tall, sx(-12), sy(y0), 124 * u, tall * u); g.restore();
}
const flare = (S, R, i, x, y) => { const q = S.gates[i], e = q && q.state === 1 && q.at != null ? S.time - q.at : 9; return (1 + 0.7 * ss(e / 0.1) * Math.exp(-e * 1.6) * (e < 9 ? 1 : 0)) * (0.92 + 0.05 * sin(R.now * 9 + x) + 0.05 * sin(R.now * 23 + y)); };
export function air(g, S, o, u, sx, sy, top, bottom, under = false) {
  if (under) return; const R = runOf(S, o), W = S.world; if (!soft('lamp')) return;
  keep(() => {
    const creek = top < CREEK.y + 30 && bottom > CREEK.y - 20, x0 = sx(-12), wide = sx(112) - x0; g.imageSmoothingEnabled = true;
    if (creek) steam(R, (x0, y0, z, r0, a, h) => { const k = sunAt(S, x0, y0 - z), i = Math.floor(h * 97), [x, y, near] = seenAt(x0, y0, z), r = near * r0; blob(g, cloud('breath', i), x, y, r * 1.5, r * 1.15, 0.46 * a * (1 - k), sx, sy, u); blob(g, cloud('mist', i), x, y, r * 1.5, r * 1.15, 0.5 * a * k, sx, sy, u); });
    drawBits(g, R, undefined, sx, sy, u, top, bottom); g.globalAlpha = 1;
    if (W.sun < bottom + 34) dusk(g, S, R, sx, sy, u, top, bottom);
    dayspring(g, S, sx, sy, u, top, bottom, x0, wide);
    g.save();
    const L = lampAt(S), lamp = soft('lamp'), core = soft('core');
    if (L > 0) for (const [x, y, side, i] of LAMPS) { if (y < top - 20 || y - 22 > bottom) continue; const f = L * flare(S, R, i, x, y); blob(g, lamp, x + 1.4 * side, y - 0.5, 17, 11, 0.26 * f, sx, sy, u); g.globalCompositeOperation = 'lighter'; const [X, Y] = seenAt(x + 1.6 * side, y, 6.1); blob(g, lamp, X, Y, 6.7, 6.7, 0.45 * f, sx, sy, u); blob(g, core, X, Y, 2.5, 2.5, 0.9 * f, sx, sy, u); g.globalCompositeOperation = 'source-over'; }
    if (L > 0.02 && !(S.down > 0)) { g.globalCompositeOperation = 'lighter'; const a = R.beam || 0; blob(g, lamp, R.x + 22 * sin(a), R.y + 22 * cos(a), 22, 26, 0.16 * L, sx, sy, u); if (o.brow) { const { x, y } = o.brow; blob(g, core, x, y - 0.5, 3.6, 3.6, 0.45 * L, sx, sy, u); blob(g, core, x, y - 0.5, 0.8, 0.8, L, sx, sy, u); } }
    g.globalCompositeOperation = 'lighter';
    if (W.sun < bottom) { g.fillStyle = '#bcd0ff'; const y0 = Math.floor(top / 30) * 30; for (let y1 = y0; y1 < bottom; y1 += 30) for (let j = 0; j < 9; j++) { const n = j * 3.7 + y1 * 0.61, tw = sin(R.now * (1.1 + 2 * hash(n)) + 40 * hash(n + 5)); if (tw < 0.55) continue; const x = 100 * hash(n + 1), y = y1 + 30 * hash(n + 2); if (edgeAt(W, x) > y) continue; const r = (0.05 + 0.16 * (tw - 0.55) / 0.45) * u; g.globalAlpha = 0.8; g.fillRect(sx(x) - r * 2.2, sy(y) - r * 0.3, r * 4.4, r * 0.6); g.fillRect(sx(x) - r * 0.3, sy(y) - r * 2.2, r * 0.6, r * 4.4); } }
    const near = W.rose != null ? ss((S.time - W.rose) / 0.5) : 0; if (near && W.sun > top - 60 && W.sun < bottom + 170) { for (const [how, a, im] of [['multiply', 0.46, honey()], ['lighter', 0.1, blaze()]]) { g.globalCompositeOperation = how; g.globalAlpha = a * near; g.drawImage(im, x0, sy(W.sun - 150), wide, 190 * u); } }
    if (near) { g.fillStyle = '#ffe9b8'; const y0 = Math.floor(top / 40) * 40; for (let y1 = y0; y1 < bottom; y1 += 40) for (let j = 0; j < 7; j++) { const n = j * 5.3 + y1 * 0.37, h = hash(n), x = (100 * hash(n + 3) + R.now * (1.5 + 2 * h) + 4 * sin(R.now * 0.6 + n)) % 104 - 2, y = y1 + 40 * ((hash(n + 7) + R.now * 0.03 * (1 + h)) % 1), tw = sin(R.now * (3 + 3 * h) + n * 9); if (tw < 0.2 || edgeAt(W, x) < y || y > W.sun) continue; const r = (0.1 + 0.16 * h) * u * tw; g.globalAlpha = 0.9 * near; g.beginPath(); g.arc(sx(x), sy(y), r, 0, 7); g.fill(); } }
    for (const b of R.bits) { if (!b.rime) continue; const [x0, y, z, p] = bitAt(b, R.clock), [x, Y] = seenAt(x0, y, z); if (p >= 1 || p <= 0 || Y < top - 4 || Y > bottom + 4) continue; const tw = 0.5 + 0.5 * sin(R.clock * 17 + b.r * 190), r = b.r * (0.6 + 0.9 * tw) * u; g.globalAlpha = (0.35 + 0.65 * tw) * min(1, 4 * (1 - p)); g.fillStyle = tw > 0.6 ? '#fff6dc' : '#ffd98e'; g.beginPath(); g.arc(sx(x), sy(Y), r, 0, 7); g.fill(); }
    g.restore();
    tells(g, S, R, sx, sy, u, top, bottom);
  }, null, []);
}

export const dress = (g, u, S) => { const R = RUNS.get(S), h = R && !(S.air > 0) && !(S.down > 0) ? SNOWS.lifted(R) : 0; if (h) g.translate(0, -h * u); };
export const overlaid = true;
export const dark = S => !(S.world.lead > 0 || edgeAt(S.world, 80) > S.y - 44), haze = lampAt;
export const muffled = S => S.world.rose != null && !(S.world.lead > 0) && S.y > SUNUP.over - 110;
export const height = above, carried = () => 0;
export const stands = S => !(S.air > 0);
export const shadow = S => `rgba(104,124,198,${(0.6 * (0.3 + 0.7 * sunAt(S, S.x, S.y))).toFixed(2)})`;
export const falls = S => { const R = RUNS.get(S), k = R ? longer(R, R.lit || null) : 1; return k > 1.01 ? SUN.map(v => v * k) : SUN; };
export function camera(S, o) {
  if (o.calm || S.ended) return { z: 1, at: 0 }; const q = ss((o.y - G.creek.y + 125) / 100) * ss((G.creek.y + 170 - o.y) / 100); return { z: 1 - 0.13 * q, at: 0.12 * q };
}
export const lookUp = S => { const z = 0.8 * (S.world.eye || 0); return (RISE.down + z) / (1 - z / RISE.eye) - RISE.down; };
export const lifted = (S, x, y) => driftAt(x, y);
const HELD = new WeakMap(), REST = { lift: 0, ln: 0, cast: 1, trick: {} };
export function stance(S) {
  const to0 = holds(S), as = to0 ? to0.as : '', t = S.time; let H = HELD.get(S); if (!H || t < H.t - 0.05) HELD.set(S, H = { as, at: -9, from: REST, now: REST });
  const ln = clamp(S.vx / 62, -0.95, 0.95); if (as !== H.as) { H.as = as; H.at = t; H.from = { ...H.now, ln: H.now === REST ? ln : H.now.ln }; } H.t = t;
  const k = ss((t - H.at) / (S.down > 0 ? 0.001 : 0.14)); if (!to0 && k >= 1) { H.now = REST; return null; }
  const to = to0 || { ...REST, ln }, trick = {}; for (const n of new Set([...Object.keys(H.from.trick), ...Object.keys(to.trick)])) trick[n] = lerp(H.from.trick[n] || 0, to.trick[n] || 0, k);
  return (H.now = { lift: lerp(H.from.lift, to.lift, k), ln: lerp(H.from.ln, to.ln, k), cast: 1, trick });
}
function holds(S) {
  const W = S.world; if (S.down > 0 || S.ended) return null; const ln = clamp(S.vx / 62, -0.95, 0.95), hump = (x, c, w) => max(0, 1 - ((x - c) / w) ** 2);
  if (W.hop && S.air > 0) { const q = clamp(1 - S.air / W.hop.T, 0, 1); return { as: 'leap', lift: 0.4 * sin(PI * q), ln: ln * 0.7, trick: { ext: hump(q, 0.04, 0.2) + 0.7 * hump(q, 0.94, 0.2), tuck: 0.8 * hump(q, 0.3, 0.26), spread: 0.95 * hump(q, 0.58, 0.4) } }; }
  if (S.landAt != null && !(S.air > 0) && S.y > CREEK.y && S.time - S.landAt < 0.6) { const e = S.time - S.landAt; return { as: 'land', lift: 0, ln, trick: { absorb: 1.25 * (e < 0.13 ? 1 : 1 - ss((e - 0.13) / 0.45)) } }; }
  if (S.time - W.shone < 1.5 && !(S.air > 0) && !W.set) return { as: 'sun', lift: 0, ln, trick: { ext: 0.3, spread: 0.62 * hump(S.time - W.shone, 0.75, 0.9) } };
  if (W.set > 0 && !(S.air > 0)) return { as: 'set', lift: 0, ln, trick: { absorb: 0.85 * ss((S.time - W.set) / 0.12) } };
  return null;
}
