import { keep } from './slalompalette.js';
import { loopAt, play } from '../core/sfx.js';
import { openPictures } from './slalompictures.js';
import { bell } from './slalomsong.js';
import { LAY as G, PICS } from './slalomroadlay.js';
import { PLOW, PLOWS, ROAD as Q, SLEDS, alongAt, atD, comeIn, drawn, iOf, lands, lane, low as lowSide, race } from './slalomroad.js';
import { OFF, fan, gate, lifter, loose, plowing, racing, theRoad, thrown } from './slalomroad3.js';
import { eyeNow } from './slalomrise.js';
import { LOOK } from './slalomdepth.js';
import { resting, restPics } from './slalomrest.js';
const { sin, cos, abs, min, max, sign, hypot, PI, round, exp } = Math, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }, snd = f => { try { f(); } catch {  } };
export const SNOW = '#e6ecf8';
export const led = () => true;
export const shadow = () => 'rgba(62,104,204,.55)', falls = () => [1.45, 0.75];
export const apiece = () => true;

const MADE = new Map(), once = (key, f) => { let v = MADE.get(key); if (v === undefined) MADE.set(key, v = f()); return v; };
resting(() => restPics(MADE));
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const puffy = (i, lit, dim, sun) => { const N = 96, c = canvas(N, N), q = c.getContext('2d'), I = q.createImageData(N, N), D = I.data, H = new Float32Array(N * N), T = new Float32Array(N * N);
  const L = Array.from({ length: 34 }, (_, j) => { const n = j * 7.3 + i * 31.7, a = 6.283 * hash(n), d = 0.62 * Math.sqrt(hash(n + 1)); return [cos(a) * d, sin(a) * d * 0.88, (0.13 + 0.22 * hash(n + 2) ** 1.6) * (1.15 - 0.6 * d)]; });
  for (let y = 0, o = 0; y < N; y++) for (let x = 0; x < N; x++, o++) { const X = (x + 0.5) / N * 2 - 1, Y = (y + 0.5) / N * 2 - 1; let k = 1, h = 0; for (const [a, b, r] of L) { const f = max(0, 1 - ((X - a) ** 2 + (Y - b) ** 2) / (r * r * 1.7)); k *= 1 - 0.62 * f * f; h = max(h, r * 1.2 * Math.sqrt(f)); } T[o] = 1 - k; H[o] = h + 0.35 * (1 - k); }
  for (let y = 0, o = 0; y < N; y++) for (let x = 0; x < N; x++, o++) { const at = (a, b) => H[clamp(b, 0, N - 1) * N + clamp(a, 0, N - 1)], k = clamp(sun + 2.1 * ((at(x + 2, y) - at(x - 2, y)) * 0.75 + (at(x, y + 2) - at(x, y - 2)) * 0.66) - 0.22 * ((x + y * 1.4) / N / 1.2 - 1), 0, 1); for (let n = 0; n < 3; n++) D[o * 4 + n] = lerp(dim[n], lit[n], k); D[o * 4 + 3] = 255 * clamp(T[o] * 1.2 - 0.08, 0, 1) ** 1.15; }
  q.putImageData(I, 0, 0); return c; };
const made = (kind, n, f) => i => (typeof document === 'undefined' ? null : once(kind + (((i | 0) % n) + n) % n, () => keep(() => f((((i | 0) % n) + n) % n), null, [])));
const cloud = made('cloud', 6, i => puffy(i, [255, 254, 250], [150, 178, 232], 0.60)), gloom = made('gloom', 4, i => puffy(i + 20, [206, 220, 246], [122, 150, 214], 0.36));
const mist = made('mist', 4, i => puffy(i + 40, [255, 255, 254], [222, 232, 250], 0.7));
const lump = (kind, tones) => made(kind, 8, i => { const N = 40, c = canvas(N, N), q = c.getContext('2d'), I = q.createImageData(N, N), D = I.data, W = [1, 2, 3, 5].map((n, j) => [n, 6.283 * hash(i * 9 + j), [0.09, 0.08, 0.07, 0.06][j]]), B = Array.from({ length: 26 }, (_, j) => [hash(i * 5 + j) * 1.6 - 0.8, hash(i * 7 + j) * 1.6 - 0.8, 0.10 + 0.22 * hash(i + j * 3) ** 2, 0.34 * (hash(i * 3 + j) - 0.42)]);
  const high = (x, y) => { const a = Math.atan2(y, x), r = W.reduce((v, [n, f, k]) => v + k * sin(n * a + f), 0.80), d = hypot(x, y) / r; let h = Math.sqrt(max(0, 1 - d ** 2.6)); for (const [a, b, w, k] of B) h += k * exp(-((x - a) ** 2 + (y - b) ** 2) / (w * w)); return [h, d]; };
  for (let y = 0, o = 0; y < N; y++) for (let x = 0; x < N; x++, o++) { const X = (x + 0.5) / N * 2 - 1, Y = (y + 0.5) / N * 2 - 1, e = 0.06, [, d] = high(X, Y), nx = high(X - e, Y)[0] - high(X + e, Y)[0], ny = high(X, Y - e)[0] - high(X, Y + e)[0], l = hypot(nx, ny, 2 * e), k = clamp(0.34 + 0.72 * (-0.58 * nx - 0.48 * ny + 0.66 * 2 * e) / l, 0, 1); tones.forEach(([u, v], n) => { D[o * 4 + n] = lerp(u, v, k); }); D[o * 4 + 3] = 255 * clamp((1 - d) * N * 0.2, 0, 1); }
  q.putImageData(I, 0, 0); return c; });
const clod = lump('clod', [[178, 252], [199, 253], [240, 254]]), dim = lump('dim', [[74, 168], [108, 194], [186, 238]]);
const dot = col => (typeof document === 'undefined' ? null : once('dot' + col, () => keep(() => { const c = canvas(64, 64), q = c.getContext('2d'), f = q.createRadialGradient(32, 32, 0, 32, 32, 32); f.addColorStop(0, `rgba(${col},1)`); f.addColorStop(0.55, `rgba(${col},.7)`); f.addColorStop(1, `rgba(${col},0)`); q.fillStyle = f; q.fillRect(0, 0, 64, 64); return c; }, null, [])));
const blot = (g, x, y, rx, ry, a, col = '92,122,196') => { const c = rx > 0 && ry > 0 && a > 0.004 && dot(col); if (!c) return; const was = g.globalAlpha; g.globalAlpha = was * min(1, a); g.drawImage(c, x - rx, y - ry, 2 * rx, 2 * ry); g.globalAlpha = was; };

const RUNS = new WeakMap();
const came = (q, k) => { const L = [], d0 = Q.D[iOf(16, 0.15)] + 7 * hash(k), v0 = (k - 2) * 2.6; for (let d = max(d0, q.d - 236); d < q.d; d += 2) { const i = atD(d, L.length ? L.at(-1)[3] : 0), v = lerp(v0, q.o, ss((d - q.d + 46) / 40)) + 1.1 * sin(d * 0.05 + k); L.push([...alongAt(d, v, i), i, v]); } L.faint = 16; return L; };
function runOf(S, o) {
  let R = RUNS.get(S); const back = o && !S.ended ? clamp(o.back || 0, 0, 0.05) : 0, t = S.started ? max(0, (S.time || 0) + (o && o.stop ? o.stop.t : 0) - back) : 0; if (!R || t < R.t - 0.05) RUNS.set(S, R = { t, clock: 0, bits: [], heaps: [], ruts: S.world.sleds.map((q, k) => (S.world.go == null && q.x != null ? came(q, k) : [])), seen: S.world.ev.length, n: 0, fell: 0 });
  const dt = clamp(t - R.t, 0, 0.05); R.t = t; if (o) { R.d = (S.time || 0) - back; R.f = back * 60; } if (o) { R.x = o.x; R.y = o.y; } if (dt > 0) see(S, R, dt); return R;
}
const pan = (R, x) => clamp((x - R.x) / 50, -0.7, 0.7);
const puff = (R, n, f) => { for (let j = 0; j < n; j++) R.bits.push({ at: R.clock, c: j, ...f(Math.random(), Math.random(), j) }); };
const spot = (b, t) => { const e = t - b.at, dr = b.drag ?? 1.8, q = (1 - exp(-dr * e)) / dr; return [b.x + b.vx * q, b.y + b.vy * q, max(0, (b.z || 0) + b.vz * e - 0.5 * (b.g ?? 16) * e * e), e / b.life]; };
function see(S, R, dt) {
  R.clock += dt; const W = S.world, E = W.ev; if (R.seen > E.length) R.seen = 0;
  for (; R.seen < E.length; R.seen++) {
    const [at, k, a, b, c, d] = E[R.seen]; if (S.time - at > 1.5) continue;
    if (k === 'race') snd(() => { play('cowbell', { gain: 0.35, delay: 0.1 }); play('cowbell', { gain: 0.3, delay: 0.42, rate: 1.06 }); });
    else if (k === 'by') { const n = W.passed; snd(() => { play('swish', { gain: 0.8, rate: 0.9 }); [0, 2, 4].forEach((s, i) => bell(s + n, { vel: 0.3, after: 0.09 * i })); }); }
    else if (k === 'lost') snd(() => play('swish', { gain: 0.6, rate: 0.7, pan: pan(R, a) }));
    else if (k === 'brush') { const s = sign(a - R.x) || 1; puff(R, 16, (h, h2) => ({ x: a, y: b + (h - 0.5) * 3, z: 0.6, vx: (h - 0.5) * 26, vy: 30 * h2, vz: 8 + 12 * h2, r: 0.7 + 1.1 * h, life: 0.55 })); snd(() => { play(c ? 'scrape' : 'snowfall', { gain: c ? 0.4 : 0.6, rate: 1.1, pan: 0.3 * s }); }); }
    else if (k === 'sled') { puff(R, b ? 40 : 14, (h, h2) => ({ x: c + (h - 0.5) * 6, y: d + (h2 - 0.5) * 4, z: 0.6, vx: (h - 0.5) * 50, vy: 40 * h2, vz: 8 + 16 * h2, r: 0.8 + 1.4 * h, life: 0.7 })); snd(() => { play('clatter1', { gain: b ? 0.7 : 0.35, rate: 1.1 }); if (b) play('thud2', { gain: 0.7 }); }); }
    else if (k === 'plow') snd(() => { play('toot', { gain: 0.5, rate: 0.62 }); play('steamjet', { gain: 0.35, rate: 0.6, delay: 0.7 }); });
    else if (k === 'plowed') snd(() => play(a ? 'thud3' : 'thud1', { gain: 0.8 }));
    else if (k === 'white') { puff(R, 60, (h, h2) => ({ x: a + (h - 0.5) * 11, y: b + (h2 - 0.5) * 8, z: 6 * h, vx: (h - 0.5) * 34, vy: 30 * h2, vz: 14 * h2, r: 1.4 + 2.2 * h, life: 0.9 + 0.5 * h2 })); snd(() => { play('plunge2', { gain: 0.8, rate: 0.8 }); play('snowfall', { gain: 1, delay: 0.05 }); }); }
  }
  if (S.ended) home(S, R, dt);
  if (S.y > ARM.y - ARM.from + 40 && !R.rang && S.time) { R.rang = true; snd(() => { play('scrape', { gain: 0.3, rate: 0.7 }); [0.2, 0.55, 0.95, 1.5].forEach((d, i) => play('cowbell', { gain: 0.3 + 0.05 * i, delay: d, rate: 0.94 + 0.05 * (i % 3), pan: i % 2 ? 0.5 : -0.5 })); }); }
  sledsOf(S, R).forEach((q, k) => {
    if (q.x == null || q.y < R.y - (S.ended ? 130 : 60) || q.y > R.y + 220) return; const L = R.ruts[k];
    if (q.out) { const e = q.out, was = q._t ?? 0, now = S.time - e.at; q._t = now; for (const [, b, h] of OFF.hits) if (was < b && now >= b && b - was < 0.2) { puff(R, round(14 + 40 * h), (h1, h2) => ({ low: h2 < 0.4 ? 1 : 0, fine: h1 < 0.6 ? 1 : 0, x: q.x + (h1 - 0.5) * 7, y: q.y + (h2 - 0.5) * 4, z: 0.4, vx: sin(q.a) * q.v * 0.5 + (h1 - 0.5) * 40 * (0.5 + h), vy: cos(q.a) * q.v * 0.5 + (h2 - 0.4) * 26 * (0.5 + h), vz: 7 + 22 * h2 * (0.4 + h), r: 0.8 + 1.5 * h1 * (0.5 + h), life: 0.5 + 0.35 * h2 })); if (h > 0.2) snd(() => play('thud2', { gain: 0.35 + 0.5 * h, rate: 1.1, pan: pan(R, q.x) })); }
      { const F = (R.furrows ||= {}), L = F[k] ||= [[], []]; if (now < 1.55) for (const [n, a, b] of [[0, 'x', 'y'], [1, 'sx', 'sy']]) if (q[a] != null) { const z = L[n].at(-1); if (!z || hypot(q[a] - z[0], q[b] - z[1]) > 0.8) L[n].push([q[a], q[b], OFF.hits.some(([p, r, h]) => now > p + 0.06 && now < r - 0.04 && h > 0.2) ? 0 : 1]); } }
      if (q.v > 3) puff(R, Math.random() < dt * 90 ? 2 : 0, (h, h2) => ({ x: q.x + (h - 0.5) * 5, y: q.y + (h2 - 0.5) * 3, z: 0.4, low: h2 < 0.6 ? 1 : 0, fine: 1, vx: sin(q.a) * q.v * 0.7 + (h - 0.5) * 22, vy: cos(q.a) * q.v * 0.7 * h2, vz: 6 + 12 * h2, r: 0.7 + 1.2 * h, life: 0.5 + 0.3 * h2 })); return; }
    { const z = L.at(-1), far = z ? hypot(q.x - z[0], q.y - z[1]) : 9, o = clamp(q.o + (q.push || 0), -(Q.W[q.i] - 3), Q.W[q.i] - 3);
      if (far > 30) L.length = L.faint = 0; if (far > 2) { const n = L.length && !q.home && z && z[3] != null && far > 3 ? min(40, q.i - z[3]) : 0; for (let j = 2; j < n; j += 2) { const i = z[3] + j, v = lerp(z[4], o, j / n); L.push([Q.X[i] - Q.V[i] * v, Q.Y[i] + Q.U[i] * v, Math.atan2(Q.U[i], Q.V[i]), i, v]); } L.push([q.x, q.y, q.a, q.i, o]); while (L.length > 190) { L.shift(); if (L.faint) L.faint--; } } }
    const turn = abs(Q.K[q.i]), n = dt * (70 + 620 * turn) * min(1, q.v / 34), m = Math.floor(n) + (Math.random() < n % 1 ? 1 : 0), s = -sign(Q.K[q.i]) || 1, ux = sin(q.a), uy = cos(q.a); if (m) puff(R, m, (h, h2, j) => { const out = Math.random() < 0.75 ? 1 : -1.3, e = out * s; return { low: 1, fine: 1, x: q.x - ux * (1 + 5 * h) + uy * e * 1.5, y: q.y - uy * (1 + 5 * h) - ux * e * 1.5, z: 0.2, vx: ux * q.v * 0.35 + uy * e * (5 + 26 * turn) * h2, vy: uy * q.v * 0.35 - ux * e * (5 + 26 * turn) * h2, vz: 3 + 9 * h2 * (0.3 + turn), r: 0.5 + 0.95 * h * (0.5 + turn), life: 0.35 + 0.4 * h2 }; });
  });
  if (W.plow && W.plow.on > 0.3 && S.time - W.plow.at > PLOWS.first - 0.2) { R.fell -= dt; if (R.fell <= 0) { R.fell = 0.05; const { lx, ly } = W.plow; if (R.heaps.length < 5000) for (let j = 0; j < 9; j++) { const a = 6.283 * Math.random(), d = PLOW.r * (j > 2 ? 1 : 0.6) * Math.sqrt(Math.random()); R.heaps.push([lx + cos(a) * d, ly + sin(a) * d * 0.7, j > 2 ? 0.25 + 0.95 * Math.random() ** 3 : 0, R.n++]); }  puff(R, 3, (h, h2) => ({ x: lx + (h - 0.5) * 9, y: ly + (h2 - 0.5) * 6, z: 1, vx: (h - 0.5) * 34, vy: 16 * (h2 - 0.3), vz: 4 + 15 * h2 * h2, r: 2.2 + 3.4 * h * h, soft: 1, life: 0.7 + 0.8 * h2 })); puff(R, 3, (h, h2) => ({ lump: 1, x: lx + (h - 0.5) * 8, y: ly + (h2 - 0.5) * 5, z: 0.5, vx: (h - 0.5) * 46, vy: 26 * (h2 - 0.4), vz: 14 + 16 * h2, g: 70, drag: 0.8, r: 0.2 + 0.5 * h * h2, life: 0.5 })); if (R.n % 9 === 0 && abs(ly - R.y) < 160) snd(() => play('snowfall', { gain: 0.5 * (1 - abs(ly - R.y) / 180), rate: 0.8, pan: pan(R, lx) })); } }
  { const p = W.plow, dead = !S.started || S.ended, k = p && !dead ? clamp(1 - abs(p.y - R.y) / 230, 0, 1) : 0, f = p && !dead && S.time - p.at > PLOWS.first - 0.4 ? clamp(1 - min(abs(p.y - R.y), abs(p.ly - R.y)) / 120, 0, 1) : 0; if (k > 0 || R.hum) snd(() => { loopAt('snowcat', 1.5 * k * k, 700 + 3400 * k, 0.15); loopAt('diesel', 0.9 * k * k, 500 + 2600 * k, 0.15); R.hum = k > 0; }); if (f > 0 || R.blow) snd(() => { loopAt('rush', 0.85 * f * f, 900 + 4200 * f, 0.15); R.blow = f > 0; }); }
  bursts(S, R, dt);
  if (S.time - W.white < 1.7 && Math.random() < dt * 60 * (1 - (S.time - W.white) / 1.9)) puff(R, 2, (h, h2) => ({ x: R.x + (h - 0.5) * 5, y: R.y - 0.5, z: 1 + 8 * h2, vx: (h - 0.5) * 8 + 0.8 * (S.vx || 0), vy: 0.8 * S.speed, vz: 2, g: 26, drag: 2.4, r: 0.7 + 0.9 * h2, life: 0.5 }));
  R.bits = R.bits.filter(b => R.clock - b.at < b.life); if (R.bits.length > 560) R.bits.splice(0, R.bits.length - 560);
}

function home(S, R, dt) {
  if (!R.on) { R.on = comeIn(S); R.onT = S.time; R.on.sleds.forEach((q, k) => { if (!q.home && q._x == null) R.ruts[k] = []; }); const n = R.on.sleds.filter(q => !q.home).length; if (n) snd(() => { play('swish', { gain: 0.5, rate: 0.8, delay: 0.5 }); for (let i = 0; i < n; i++) play('cowbell', { gain: 0.32, delay: 0.7 + 0.24 * i, rate: 0.95 + 0.06 * i, pan: i % 2 ? 0.4 : -0.4 }); }); }
  R.onT += dt; R.d = R.onT; race({ x: S.x, y: S.y, time: R.onT, ended: true, world: R.on }, R.on, dt);
}
const sledsOf = (S, R) => (R.on ? R.on.sleds : S.world.sleds);

export const finish = S => ({ from: 31.2, to: 68.8, up: 6.1, posts: false, wrap: f => keep(f, null, []), before: (g, u, sx, y) => { const im = spr(S, 'arch'); if (im) keep(() => { g.imageSmoothingQuality = 'high'; g.drawImage(im, sx(24), y - 20 * u, 52 * u, 23 * u); }, null, []); } });
const spr = (S, n) => { const A = openPictures(PICS); return A && A.s[n] && A.s[n].im; };
export function cut(S) { const c = S.world.cut, R = c && RUNS.get(S); return R ? { x: c.x, y: c.y, v: c.v, vx: 0, e: max(0, (S.ended ? R.t : R.d ?? S.time) - c.at) } : null; }
export const RISE = { cols: 4, lo: -12, hi: 52, eye: 230, down: 75 };
const SHADE = '#5f8ad4';
const TALL = 2.6, up3 = (sx, sy, x, y, z) => { const e = eyeNow(); if (!e) return [sx(x), sy(y - z), 1]; const k = 1 / max(0.2, 1 - z / (e[2] * TALL)); return [sx(e[0] + (x - e[0]) * k), sy(e[1] + (y - z - e[1]) * k), k]; };
export const ground = (...a) => keep(grounds, null, a);
function grounds(g, S, o, top, bottom, sx, sy, u) {
  if (LOOK.eye) LOOK.eye.up *= TALL;
  const R = runOf(S, o), W = S.world; g.save(); g.lineCap = 'round';
  const from = L => { let i = L.faint || 0; while (i < L.length && (L[i][1] < top - 8 || L[i][1] > bottom + 8)) i++; return i; };
  for (const [col, off, w] of [['rgba(255,255,255,.50)', 0.22, 0.34], ['rgba(64,108,212,.42)', 0, 0.40], ['rgba(48,86,190,.25)', -0.06, 0.20]]) { let any = 0; g.strokeStyle = col; g.lineWidth = w * u; g.lineJoin = 'round'; g.beginPath();
    for (const L of R.ruts) for (const s of [-1.22, 1.22]) { let X0 = null, Y0 = 0; for (let i = from(L); i < L.length; i++) { const [x, y, a] = L[i]; if (y < top - 8 || y > bottom + 8) { X0 = null; continue; } const X = sx(x + cos(a) * s + off), Y = sy(y - sin(a) * s + off * 0.6); if (X0 == null) g.moveTo(X, Y); else g.quadraticCurveTo(X0, Y0, (X0 + X) / 2, (Y0 + Y) / 2); X0 = X; Y0 = Y; any++; } if (X0 != null) g.lineTo(X0, Y0); }
    if (any) g.stroke();
    for (const L of R.ruts) if (L.faint && L[0][1] < bottom && L[L.faint][1] > top) for (let i = 0; i < L.faint; i++) { g.globalAlpha = (i + 0.5) / L.faint; g.beginPath(); for (const s of [-1.22, 1.22]) for (const j of [i, i + 1]) { const [x, y, a] = L[j]; g[j === i ? 'moveTo' : 'lineTo'](sx(x + cos(a) * s + off), sy(y - sin(a) * s + off * 0.6)); } g.stroke(); } g.globalAlpha = 1; }
  cleared(g, S, R, top, bottom, sx, sy, u);
  if (S.mirror) numbered(g, sx, sy, u, top, bottom);
  furrows(g, R, sx, sy, u, top, bottom);
  heaped(g, R, sx, sy, u, top, bottom);
  for (const b of R.bits) if (b.low) { const [x, y, z, k] = spot(b, R.clock), Y = y - z; if (k >= 1 || Y < top - 6 || Y > bottom + 6) continue; const r = b.r * (1 + 1.8 * k); if (b.fine) { const n = b.c + round(b.at * 60), m = n % 3 ? clod(n) : mist(n), q = (n % 3 ? 0.10 + 0.22 * b.r * hash(n) : b.r * (1.2 + 2.2 * k)) * u; if (!m) break; g.globalAlpha = n % 3 ? min(1, 2.4 * (1 - k)) : 0.5 * (1 - k) ** 1.4; g.drawImage(m, sx(x) - q, sy(Y) - q, 2 * q, 2 * q); continue; } const c = cloud(b.c + round(b.at * 60)); if (!c) break; g.globalAlpha = 0.85 * (1 - k) ** 0.8; g.drawImage(c, sx(x - r), sy(Y - r * 0.8), 2 * r * u, 1.6 * r * u); } g.globalAlpha = 1;
  figures(g, S, R, o, sx, sy, u, top, bottom);
  const p = R.big; if (p) for (const [i, [x, y, z]] of p.lamps.entries()) { const a = R.clock * (o.calm ? 1.5 : 7.5) + i * PI, d = z * 1.2; blot(g, sx(x + d * cos(a)), sy(y + d * 0.7 * sin(a)), 15 * u, 10 * u, 0.05, '255,196,110'); }
  g.restore();
}
const LANE = { in: -4.9, out: 3.9, tire: 3.2, fade: 26 };
function cleared(g, S, R, top, bottom, sx, sy, u) {
  const P = S.world.plow; if (!P) return; const d0 = P.d + PLOW.v * R.f / 60 - 4.6, i0 = atD(d0, P.i), i1 = iOf(G.plow + 1, 0.42); if (i0 >= i1) return;
  if (Q.Y[i1] < top - 20 || Q.Y[i0] > bottom + 30) return; const wall = lowSide(iOf(G.plow, 0.5)), im = max(i0, i1 - LANE.fade), at = (i, v) => { const k = i === i0 ? lane(d0, i) : lane(Q.D[i], i), o = k * PLOW.off + v * wall, [x, y] = i === i0 ? alongAt(d0, o, i) : [Q.X[i] - Q.V[i] * o, Q.Y[i] + Q.U[i] * o]; return [sx(x), sy(y)]; };
  g.save(); g.lineJoin = 'round'; g.lineCap = 'butt';
  for (const [a, b, out] of [[i0, im, 0], [im, i1, 1]]) {
    if (b <= a) continue; const [ax, ay] = at(a, 0), [bx, by] = at(b, 0), ink = (c, k) => { if (!out) return `rgba(${c},${k})`; const f = g.createLinearGradient(ax, ay, bx, by); f.addColorStop(0, `rgba(${c},${k})`); f.addColorStop(1, `rgba(${c},0)`); return f; };
    const line = (v, back) => { for (let n = 0; n <= b - a; n++) { const [x, y] = at(back ? b - n : a + n, v); g[n || back ? 'lineTo' : 'moveTo'](x, y); } }, draw = (v, c, k, w) => { g.beginPath(); line(v); g.strokeStyle = ink(c, k); g.lineWidth = w * u; g.stroke(); };
    g.beginPath(); line(LANE.in); line(LANE.out, true); g.closePath(); g.fillStyle = ink('120,158,226', 0.30); g.fill();
    draw(LANE.in + 0.35, '62,100,196', 0.42, 0.8); draw(LANE.in - 0.25, '255,255,255', 0.75, 0.42); draw(LANE.out, '255,255,255', 0.5, 0.4);
    for (const v of [-LANE.tire, LANE.tire]) { draw(v, '70,108,200', 0.16, 1.7); g.setLineDash([0.34 * u, 0.42 * u]); draw(v, '58,94,188', 0.15, 1.7); g.setLineDash([]); }
  }
  g.restore();
}
function furrows(g, R, sx, sy, u, top, bottom) {
  if (!R.furrows) return; g.save(); g.lineJoin = 'round';
  for (const [who, L] of Object.entries(R.furrows)) for (const [n, P] of L.entries()) { const m = P.length; if (m < 3 || P[m - 1][1] < top - 20 || P[0][1] > bottom + 20) continue; const seed = +who * 31 + n * 7;
    const wide = P.map(([, , k], i) => { let v = 0; for (let j = -2; j <= 2; j++) v += (P[clamp(i + j, 0, m - 1)][2] ? 1 : 0.16) / 5; return (n ? 1.15 : 1.6) * v * (0.72 + 0.56 * hash(seed + i * 1.7)) * min(1, (i + 1) / 3) * (i > m - 4 && !n ? 1.18 : 1); }), at = (i, o) => { const a = P[max(0, i - 1)], b = P[min(m - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [P[i][0] - (b[1] - a[1]) / l * o, P[i][1] + (b[0] - a[0]) / l * o]; };
    const patch = (c, k, dx, dy) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < m; i++) { const [x, y] = at(i, wide[i] * k * (0.86 + 0.28 * hash(seed + i * 3.1))); g[i ? 'lineTo' : 'moveTo'](sx(x + dx), sy(y + dy)); } const e = P[m - 1], w = wide[m - 1] * k; g.quadraticCurveTo(sx(e[0] + dx), sy(e[1] + dy + w * 0.9), sx(at(m - 1, -w)[0] + dx), sy(at(m - 1, -w)[1] + dy)); for (let i = m - 1; i >= 0; i--) { const [x, y] = at(i, -wide[i] * k * (0.86 + 0.28 * hash(seed + i * 5.3))); g.lineTo(sx(x + dx), sy(y + dy)); } g.closePath(); g.fill(); };
    patch('rgba(255,255,255,.62)', 1.12, 0.34, 0.26); patch('rgba(118,154,228,.52)', 1, 0, 0); patch('rgba(76,116,210,.34)', 0.62, -0.26, -0.18); patch('rgba(214,228,252,.5)', 0.3, 0.42, 0.3);
    for (let i = 0; i < m; i++) for (let j = 0; j < 2; j++) { const h = hash(seed + i * 2.3 + j * 11), c = clod(i + j); if (h > 0.62 || !P[i][2] || !c) continue; const s = j ? 1 : -1, [x, y] = at(i, s * (wide[i] + 0.2 + 1.5 * hash(h * 91) ** 2)), q = (0.16 + 0.34 * hash(h * 57) ** 2) * u; blot(g, sx(x) + 0.9 * q, sy(y) + 0.5 * q, q * 1.5, q * 0.8, 0.4); g.drawImage(c, sx(x) - q, sy(y) - q, 2 * q, 2 * q); } }
  g.restore();
}
function roped(g, L, sx, sy, u) {
  const P = L.map(v => up3(sx, sy, ...v)); g.lineCap = g.lineJoin = 'round';
  for (const [c, w, d] of [['rgba(60,50,60,.45)', 0.26, 0.10], ['#efe2c4', 0.19, 0]]) { g.strokeStyle = c; g.lineWidth = w * u; g.beginPath(); g.moveTo(P[0][0], P[0][1] + d * u); for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [x, y] = P[i]; g.quadraticCurveTo((a + x) / 2, (b + y) / 2 + (0.35 + d) * u, x, y + d * u); } g.stroke(); }
}
function bursts(S, R, dt) {
  if (!R.beds || !R.heaps.length || S.down > 0 || S.ended || !(S.speed > 8)) return; let near = 0; for (const [x, y, r] of R.heaps) if (r && abs(x - R.x) < 2.2 && abs(y - R.y) < 2.6 && ++near > 5) break; if (near < 3) return;
  bedsOf().forEach(([a, c, w, h], b) => { const C = R.beds.c[b]; if (!C || R.x < a || R.x > a + w || R.y < c || R.y > c + h) return; const q = C.getContext('2d'), k = R.beds.k, X = (R.x - a) * k, Y = (R.y - c) * k; q.save(); q.globalCompositeOperation = 'destination-out'; blot(q, X, Y, 1.9 * k, 1.9 * k, 0.85); q.restore(); });
  R.heaps.forEach(q => { if (q[2] && abs(q[0] - R.x) < 1.3 && abs(q[1] - R.y) < 1.3) q[2] = 0; });
  if (!(R.clock - (R.burst ?? -9) < 0.35)) { R.burst = R.clock; snd(() => play('snowfall', { gain: 0.55, rate: 1.25, pan: pan(R, R.x) })); }
  const v = S.speed, vx = S.vx || 0; puff(R, round(dt * 260), (h, h2, j) => ({ x: R.x + (h - 0.5) * 3.4, y: R.y + 1 + (h2 - 0.5) * 2, z: 0.6, vx: vx * 0.55 + (h - 0.5) * 46, vy: v * (0.55 + 0.35 * h2), vz: 7 + 17 * h2, r: 0.9 + 1.7 * h * h2, life: 0.45 + 0.4 * h2 })); puff(R, round(dt * 150), (h, h2) => ({ lump: 1, x: R.x + (h - 0.5) * 3, y: R.y + 1, z: 0.6, vx: vx * 0.5 + (h - 0.5) * 54, vy: v * (0.5 + 0.5 * h2), vz: 10 + 18 * h2, g: 70, drag: 0.8, r: 0.2 + 0.5 * h * h2, life: 0.55 }));
}
const bedsOf = () => once('beds', () => PLOWS.on.map((_, b) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let t = 0; t < 40; t += 0.05) { const [x, y] = lands(t); if (Math.floor(t / (PLOWS.stay + PLOWS.over)) !== b || (t / (PLOWS.stay + PLOWS.over)) % 1 > PLOWS.stay / (PLOWS.stay + PLOWS.over)) continue; x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y); } const m = PLOW.r + 8; return [x0 - m, y0 - m, x1 - x0 + 2 * m, y1 - y0 + 2 * m]; }));
const light = (x, y) => {
  const A = openPictures(PICS), M = A && A.M, i = M ? Math.floor((y - M.y0) / M.strip) : -1, im = i >= 0 && A.g[i]; if (!im) return 1;
  const D = once('light' + i, () => keep(() => { const w = round(M.x1 - M.x0), h = Math.ceil(im.height / M.p), c = canvas(w, h), q = c.getContext('2d', { willReadFrequently: true }); q.imageSmoothingQuality = 'high'; q.drawImage(im, 0, 0, w, h); const d = q.getImageData(0, 0, w, h).data; return { w, h, v: Array.from({ length: w * h }, (_, n) => ss((d[n * 4] - 125) / 70)) }; }, null, []));
  return D.v[clamp(round(y - M.y0 - i * M.strip), 0, D.h - 1) * D.w + clamp(round(x - M.x0), 0, D.w - 1)]; };
const boardsAt = () => once('boards', () => { const L = [[27, 710.9], [73.9, 774.9], [28, 849]]; for (let k = 2; k <= 35; k++) if (k < 13 || k > 15) { const i = round((k + 0.27) * 48), s = sign(Q.U[i]), d = s * (Q.W[i] + 3.4); L.push([Q.X[i] - Q.V[i] * d, Q.Y[i] + Q.U[i] * d + 5.3]); } return L; });
function numbered(g, sx, sy, u, top, bottom) {
  const A = openPictures(PICS), M = A && A.M, w = 5.4, h = 4.3; if (!M || typeof document === 'undefined') return;
  boardsAt().forEach(([x, y], n) => { if (y + h < top || y - h > bottom) return;
    const c = once('board' + n, () => { const p = M.p, q = canvas(round(w * p), round(h * p)), b = q.getContext('2d'); for (let i = Math.floor((y - h / 2 - M.y0) / M.strip); i <= Math.floor((y + h / 2 - M.y0) / M.strip); i++) { const im = A.g[i]; if (!im) return undefined; b.drawImage(im, (M.x0 - x + w / 2) * p, (M.y0 + i * M.strip - y + h / 2) * p); }
      b.globalCompositeOperation = 'destination-in'; for (const [X, Y] of [[q.width, 0], [0, q.height]]) { const s = b.createLinearGradient(0, 0, X, Y); s.addColorStop(0, 'rgba(0,0,0,0)'); s.addColorStop(0.1, '#000'); s.addColorStop(0.9, '#000'); s.addColorStop(1, 'rgba(0,0,0,0)'); b.fillStyle = s; b.fillRect(0, 0, q.width, q.height); } return q; });
    if (!c) return; g.save(); g.translate(sx(x), sy(y)); g.scale(-1, 1); g.drawImage(c, -w / 2 * u, -h / 2 * u, w * u, h * u); g.restore(); });
}
function heaped(g, R, sx, sy, u, top, bottom) {
  if (!R.heaps.length || typeof document === 'undefined') return; const BEDS = bedsOf(), k = min(12, round(u * (g.getTransform ? g.getTransform().a : 2) * 4) / 4); if (!R.beds || R.beds.k !== k) R.beds = { k, n: 0, c: BEDS.map(() => null) };
  for (; R.beds.n < R.heaps.length; R.beds.n++) { const [x, y, r0, n] = R.heaps[R.beds.n], b = BEDS.findIndex(([a, c, w, h]) => x > a + 5 && x < a + w - 5 && y > c + 5 && y < c + h - 5); if (b < 0) continue; const [bx, by, w, h] = BEDS[b], c = R.beds.c[b] || (R.beds.c[b] = canvas(Math.ceil(w * k), Math.ceil(h * k))), q = c.getContext('2d'), X = (x - bx) * k, Y = (y - by) * k;
    if (!r0) { const r = (3.4 + 1.8 * hash(n)) * k, lit = light(x, y) > 0.5, m = lit ? mist(n >> 3) : gloom(n >> 3); blot(q, X + 1.6 * k, Y + 1.0 * k, r * 1.3, r * 0.8, 0.09); if (m) { q.globalAlpha = lit ? 0.42 : 0.34; q.drawImage(m, X - r * 1.35, Y - r * 0.8, r * 2.7, r * 1.6); q.globalAlpha = 1; } }
    else { const r = r0 * k, m = light(x, y) > 0.5 ? clod(n) : dim(n); blot(q, X + 0.95 * r, Y + 0.5 * r, r * 1.5, r * 0.8, 0.42, m === dim(n) ? '46,80,168' : undefined); if (m) { q.save(); q.translate(X, Y); q.rotate(0.5 * (hash(n * 3) - 0.5)); q.drawImage(m, -r, -r, r * 2, r * 2); q.restore(); } } }
  BEDS.forEach(([x, y, w, h], b) => { const c = R.beds.c[b]; if (c && y < bottom && y + h > top) g.drawImage(c, sx(x), sy(y), c.width / k * u, c.height / k * u); });
}
const ARM = { x: 36.5, y: 2262, z: 5, long: 35.5, from: 235, takes: 1.5, up: 1.5 };
const HOUSES = [[12.5, 30, 2285.5, 30.5, 12], [12.5, 25, 2349, 52, 22, 1], [16, 23, 2395, 43, 17, 1], [13, 32, 2445.5, 39.5, 19], [88, 26, 2301.5, 45.5, 16, 1], [80, 29, 2356.5, 49.5, 18, 1], [87, 31, 2407, 36, 16], [87, 31, 2470, 52.5, 21, 1], [7, 21, 2537, 28, 11], [19.4, 7, 2540, 66, 30], [91, 27, 2533, 36, 17], [14, 29, 2605.5, 47.5, 18, 1], [87, 30, 2601.5, 48.5, 19, 1]];
const HOMES = HOUSES.map(([x, w, y, h]) => [x - w / 2 - 2.5, x + w / 2 + 2.5, y - h, y + 1]);
const CLEAR = [[36.5, 2262, 8], [72.5, 2262, 5], [23.5, 2492, 8.5], [80.5, 2496, 8.5], [71, 2566, 8.5], [50, 2577, 8], [28, 2572, 6], ...[[41, 2294], [28.5, 2322], [61.5, 2332], [25.8, 2372], [62.5, 2384], [29.6, 2418], [69.6, 2434], [24, 2478], [75.4, 2512], [22.2, 2556], [74, 2584], [33, 2604]].map(([x, y]) => [x, y, 2.6])];
const KNOTS = [[-1, 3.4, 2280, 3], [1, 3.4, 2276, 2], [-1, 3.2, 2311, 2], [1, 3.4, 2313, 4], [-1, 3.0, 2368, 4], [1, 3.2, 2342, 1], [1, 3.0, 2371, 3], [1, 3.2, 2392, 2], [-1, 3.0, 2399.5, 2], [-1, 3.0, 2424, 4], [1, 3.0, 2420, 4], [-1, 2.8, 2438, 3], [1, 2.8, 2432, 3], [1, 2.8, 2443, 2], [-1, 3.0, 2458, 5], [-1, 3.0, 2470, 3], [-1, 3.0, 2481, 1], [1, 3.0, 2475, 4], [1, 3.0, 2484, 2], [-1, 3.2, 2505, 4], [-1, 3.0, 2517, 2], [-1, 3.0, 2529, 3], [1, 3.0, 2508, 2], [1, 3.0, 2520, 4], [1, 3.0, 2541, 5], [1, 3.0, 2551, 1], [-1, 0.5, 2546, 3]], STAND = [[0, 0], [3.3, -2.1], [0.4, -4.4], [2.6, 2.6], [5.6, -0.4]];
const WATCH = [[80.4, 1757.4, 4], [83.6, 1758.8, 1], [77.2, 1760.4, 0], [73.0, 1757.6, 2], [27, 1702, 3], [23.6, 1704.4, 0]];
export const FOLK = (() => { const L = []; KNOTS.forEach(([s, d, y, m], k) => { const up = hash(k * 5.3) < 0.5 ? 1 : -1; let i = 0; while (i < Q.n - 1 && Q.Y[i] < y) i++; for (let j = 0; j < m; j++) { const h = k * 7.7 + j * 17, [a, b] = STAND[j], x = Q.X[i] + s * (Q.W[i] + d + a + 0.9 * (hash(h) - 0.5)), Y = y + up * b + 1.1 * (hash(h + 1) - 0.5);
  if (CLEAR.some(([a, b, r]) => hypot(x - a, Y - b) < r) || HOMES.some(([a, b, c, e]) => x > a - 1 && x < b + 1 && Y > c && Y < e + 0.6)) continue;
  L.push([x, Y, L.length, hash(h + 3), [0, 4, 1, 2, 3][(k * 2 + j * 3) % 5]]); } });
  for (const [x, y, k] of WATCH) L.push([x, y, L.length, hash(x + y), k]);
  return L.sort((p, q) => p[1] - q[1]); })();
export const crowd = S => (S.y == null ? 0 : ss((S.y - G.foot + 70) / 190));
const comes = S => max(S.y || 0, ...S.world.sleds.map(q => (q.out ? 0 : q.y || 0))) > ARM.y - ARM.from;
const lifts = (R, S) => { if (comes(S) && R.lift == null) { R.lift = R.clock; } if (R.lift == null) return 0; const t = (R.clock - R.lift) / ARM.takes; return ARM.up * (t < 1 ? ss(t) : 1 - 0.05 * exp(-3 * (t - 1)) * sin(9 * (t - 1))); };
const wrap = a => Math.atan2(sin(a), cos(a)), toward = (R, key, v, rate) => { const L = (R.eased ||= {}), q = L[key]; if (!q || R.clock - q[1] > 0.4) { L[key] = [v, R.clock]; return v; } q[0] += (v - q[0]) * (1 - exp(-rate * (R.clock - q[1]))); q[1] = R.clock; return q[0]; };
const leans = (d, i) => { let k = 0; for (let n = -2; n <= 6; n++) k += Q.K[atD(d + 2.6 * n, i)]; return clamp(-k / 9 * 1.35, -1, 1); };
let ready = null;
function rouse(it3) {
  ready = it3; const it = it3.it, L = [], put = (q, x, y) => { q.x = x; q.y = y; L.push(q); };
  try {
    SLEDS.forEach((s, k) => put(racing(it, 'first' + k, { x: 10 + 14 * k, y: 10, a: 0, v: 0, d: 0 }, { w: 0, n: k, two: s.two }), 10 + 14 * k, 10)); put(plowing(it, { x: 40, y: 40, a: PI, v: 0, d: 0 }, { aim: 0, at: 0, calm: true }), 40, 40); put(fan(it, 'first', 80, 30, { a: 0, kind: 0, glad: 0, look: 0, t: 0, h: 0.5, n: 0, calm: true }), 80, 30);
    it3.draw(L, 8, { cx: 50, H: 1e6, row: 30, e: 0, soft: 0 }, [0, 0, 100, 60]); const q = canvas(8, 8).getContext('2d'); for (const a of L) if (a.im) q.drawImage(a.im, ...a.from, 0, 0, 8, 8);
  } catch {  }
  for (const f of [clod, mist, cloud]) for (let i = 0; i < 8; i++) f(i);
}
function figures(g, S, R, o, sx, sy, u, top, bottom) {
  R.show = []; R.big = null; const A = openPictures(PICS), it3 = theRoad(A.s.road3 && A.s.road3.im), W = S.world, L = R.show, see = (y, up, dn) => y > top - dn && y < bottom + up, calm = o.calm; R.solid = !!it3; if (!it3) return; if (ready !== it3 && (!S.started || S.y < 4)) rouse(it3); const it = it3.it, hx = R.x, hy = R.y, put = (q, x, y) => { q.x = x; q.y = y; L.push(q); };
  const looking = (key, x, y, a, far) => { const d = hypot(hx - x, hy - y), r = wrap(a - Math.atan2(hy - y, hx - x)); return toward(R, key, d < far && abs(r) < 2.3 ? clamp(r, -1.15, 1.15) : 0, 7); };
  sledsOf(S, R).forEach((q0, k) => { if (q0.x == null) return; const q = drawn(q0, R.f), two = SLEDS[k].two; if (!see(q.y, 24, 24)) return;
    if (!q.out) { q.d = q0.d - q0.v * R.f / 60; put(racing(it, 'sled' + k, q, { w: toward(R, 'w' + k, leans(q.d, q0.i) * min(1, q.v / 26), 14), w2: toward(R, 'v' + k, leans(q.d - 7, q0.i) * min(1, q.v / 26), 11), n: k, two, look: looking('look' + k, q.x, q.y, PI / 2 - q.a, 34), over: max(0, q0.over || 0) / 0.35, at: R.clock + k * 1.7, calm, cheer: toward(R, 'ch' + k, q0.home && q0.home.t > q0.home.T * 0.8 ? 1 : 0, 6), wins: q0.home && !q0.home.L ? 1 : 0, off: W.go != null && !q0.home && !(q0.over > 0) ? ss((q.v - 1) / 5) * ss((34 - q.v) / 10) : 0 }), q.x, q.y + 0.5); return; }
    const e = q.out, t = max(0, R.d - e.at), to = (x, y) => Math.atan2(hy - y, hx - x); const go = q.sx != null && !two ? Math.atan2(q.sy - q.y, q.sx - q.x) : null, gone = (e.ran || 0) / 5.7;
    if (q.sx != null) put(loose(it, 'loose' + k, q.sx, q.sy, { t, face: e.a, s: e.side, n: k, two }), q.sx, q.sy);
    put(thrown(it, 'off' + k, q.x, q.y, { t, face: e.a, s: e.side, n: k, i: 0, at: R.clock, calm, to: to(q.x, q.y), go, gone, w: (R.eased && R.eased['w' + k] || [0])[0] }), q.x, q.y + 0.5); if (q.tx != null) put(thrown(it, 'off2' + k, q.tx, q.ty, { t, face: e.a, s: e.side, n: k, i: 1, at: R.clock, calm, to: to(q.tx, q.ty) }), q.tx, q.ty + 0.5); });
  for (const [x, y, n, h, kind] of FOLK) if (see(y, 14, 12)) { const glad = S.ended ? 1 : clamp(1.25 - abs(y - S.y) / 95, 0, 1), base = x < 50 ? -0.45 + 0.3 * h : PI + 0.45 - 0.3 * h, at = Math.atan2(hy - y, hx - x), a = base + toward(R, 'fa' + n, clamp(wrap(at - base), -0.9, 0.9) * 0.6, 4); put(fan(it, 'fan' + n, x, y, { a, kind, glad: toward(R, 'fg' + n, glad, 6), look: looking('fl' + n, x, y, a, 120), t: R.clock + 9 * h, h, n, calm }), x, y); }
  if (see(ARM.y, 24, 60)) { const up = lifts(R, S), q = gate(it, ARM.x, ARM.y, ARM.z, ARM.long, up); put(q, ARM.x, ARM.y + 0.5); put(lifter(it, ARM.x - 6.4, ARM.y + 0.6, q.end, Math.atan2(hy - ARM.y, hx - ARM.x + 6), R.clock, calm, R.lift == null ? 0 : R.clock - R.lift - ARM.takes - 0.35), ARM.x - 6.4, ARM.y + 0.6); }
  if (W.plow) { const p = drawn(W.plow, R.f); if (p.y > top - 420 && p.y < bottom + 60) { p.d = -(W.plow.d + PLOW.v * R.f / 60); const ux = sin(p.a), uy = cos(p.a), q = plowing(it, p, { aim: Math.atan2(p.ly - p.y - uy * 8, p.lx - p.x - ux * 8), at: R.clock, calm }); R.big = q; if (see(p.y, 60, 50)) put(q, p.x, p.y + 5); } }
  if (!L.length) return; const T = g.getTransform(), dots = Math.hypot(T.a, T.b), e = eyeNow(), x0 = (-T.e / T.a - sx(0)) / u, x1 = ((g.canvas.width - T.e) / T.a - sx(0)) / u; it3.draw(L, round(min(u * dots, 14) * 8) / 8, { cx: e ? e[0] : 50, H: e ? e[2] * TALL : 1e6, row: e ? e[1] : R.y, e: 0, soft: 0 }, [x0 - 2, top - 2, x1 + 2, bottom + 2]);
  g.save(); const C = once('sheet', () => canvas(8, 8)), w = g.canvas.width >> 1, h = g.canvas.height >> 1, q = C.getContext('2d'); if (C.width !== w || C.height !== h) { C.width = w; C.height = h; } q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, w, h); q.setTransform(T.a / 2, T.b / 2, T.c / 2, T.d / 2, T.e / 2, T.f / 2);
  for (const a of L) if (a.sfrom) { const [bx, by, bw, bh] = a.sbox; q.drawImage(a.sim, ...a.sfrom, sx(bx), sy(by), bw * u, bh * u); } arc(q, S, R, sx, sy, u, top, bottom, calm, true); q.globalAlpha = 1; if (bottom > G.foot) strung(q, R, sx, sy, u, top, bottom, calm, true); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = SHADE; q.fillRect(0, 0, w, h);
  for (const [x, w, y, h, e, gable] of HOUSES) if (y - h < bottom && y > top) { g.beginPath(); g.rect(sx(-60), sy(top - 5), 220 * u, (bottom - top + 10) * u); const m = w / 2, X = v => sx(x + v), Y = v => sy(y - v); g.moveTo(X(-m), Y(0)); g.lineTo(X(m), Y(0)); g.lineTo(X(m), Y(e)); g.lineTo(X(m + 2), Y(e)); const c = gable ? 10 : 1; g.lineTo(X(m + 2), Y(h - c)); if (gable) g.lineTo(X(0), Y(h)); g.lineTo(X(-m - 2), Y(h - c)); g.lineTo(X(-m - 2), Y(e)); g.lineTo(X(-m), Y(e)); g.closePath(); g.clip('evenodd'); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'darken'; g.globalAlpha = 0.92; g.imageSmoothingQuality = 'high'; g.drawImage(C, 0, 0, w * 2, h * 2); g.restore();
}
function plainly(g, S, R, T, u, sx, sy, top, bottom) {
  const slab = (x, y, a, long, wide, tall, col, cap) => T.push({ x, y, real: g => { for (const [z, c] of [[0, 'rgba(90,118,190,.4)'], [tall * 0.4, col], [tall, cap]]) { g.save(); g.translate(sx(x + (z ? 0 : tall)), sy(y - z + (z ? 0 : tall * 0.5))); g.rotate(-a); g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, wide * (z === tall ? 0.7 : 1) * u, long * (z === tall ? 0.6 : 1) * u, 0, 0, 7); g.fill(); g.restore(); } } });
  S.world.sleds.forEach((q0, k) => { if (q0.x == null) return; const q = drawn(q0, R.f); if (q.y > top - 20 && q.y < bottom + 20) slab(q.x, q.y, q.a, 5, 1.8, 2.6, '#a87440', ['#1b5fc4', '#f26a12', '#12866a', '#f2c417', '#d3261f'][k]); }); const p = S.world.plow && drawn(S.world.plow, R.f); if (p && p.y > top - 40 && p.y < bottom + 40) slab(p.x, p.y, p.a, 13, 5.9, 9, '#b85a08', '#ee7a10');
}
export const things = (...a) => stands(...a).map(t => ({ ...t, real: g => keep(t.real, null, [g]) }));
function stands(S, o, u, sx, sy, top, bottom) {
  const R = runOf(S, o), T = []; if (R.solid === false) plainly(null, S, R, T, u, sx, sy, top, bottom);
  const L = R.show || []; for (const a of L) if (a.im) T.push({ x: a.x, y: a.y, real: g => { g.imageSmoothingQuality = 'high'; g.drawImage(a.im, ...a.from, sx(a.box[0]), sy(a.box[1]), a.box[2] * u, a.box[3] * u); if (a.rope) roped(g, a.rope, sx, sy, u); } });
  { const A = openPictures(PICS), M = A.M; for (const [x, y] of G.posts || []) if (y > top - 2 && y < bottom + 4) { const near = (y > R.y - 62 && y < R.y + 12) || sledsOf(S, R).map(q => [q.x, q.y]).some(([a, b]) => abs(a - x) < 9 && y > b - 9 && y < b + 12) || (S.world.plow && abs(S.world.plow.x + 5 - x) < 26 && abs(S.world.plow.y + 6 - y) < 22); if (near) T.push({ x, y: y + 0.4, real: g => { const i = Math.floor((y - 1.5 - M.y0) / M.strip), im = A.g[i], y0 = M.y0 + i * M.strip; if (!im) return; g.beginPath(); g.ellipse(sx(x), sy(y - 2.35), 0.80 * u, 0.72 * u, 0, PI, 2 * PI); g.lineTo(sx(x + 0.62), sy(y - 1.6)); g.lineTo(sx(x + 0.60), sy(y + 0.25)); g.lineTo(sx(x - 0.60), sy(y + 0.25)); g.lineTo(sx(x - 0.62), sy(y - 1.6)); g.closePath(); g.clip(); g.drawImage(im, sx(M.x0), sy(y0), (M.x1 - M.x0) * u, im.height / M.p * u); } }); } }
  const p = R.big; if (p && L.includes(p)) T.push({ x: p.x, y: p.y + 0.01, real: g => {
    for (const [i, v] of p.lamps.entries()) { const b = o.calm ? 0.5 : max(0, sin(R.clock * 7.5)) ** 3, [x, y, k] = up3(sx, sy, ...v); blot(g, x, y, 2.3 * u * k * (0.6 + 0.5 * b), 2.1 * u * k * (0.6 + 0.5 * b), 0.5 * b, '255,176,64'); blot(g, x, y, 1.1 * u, 1.1 * u, 0.9 * b, '255,238,190'); }
    for (let n = 0; n < 22; n++) { const f = (hash(n) + R.clock * (1.5 + hash(n + 9))) % 1, v = p.mouth(lerp(-1.3, 1.3, hash(n * 7 + Math.floor(hash(n) + R.clock * (1.5 + hash(n + 9)))))), [x, y, k] = up3(sx, sy, v[0], v[1], max(0.6, v[2] - 1.5 + 4.5 * f)), c = n % 3 ? cloud(n) : clod(n), r = (n % 3 ? 1.1 + 1.6 * f : 0.5) * u * k; if (!c) break; g.globalAlpha = 0.92 * (1 - f); g.drawImage(c, x - r, y - r, 2 * r, 2 * r); } g.globalAlpha = 1; } });
  return T;
}
const FLY = 0.95, MOST = 27;
function arc(g, S, R, sx, sy, u, top, bottom, calm, low = false, behind = null) {
  const P = S.world.plow, big = R.big; if (!P || !big) return; const t = R.d - P.at - PLOWS.first + FLY; if (t < 0) return; const [X0, Y0, Z0] = big.lip;
  const at = (f, left, a, b, c) => { const [lx, ly, on] = lands(left), w = 0.09 + 1.35 * f ** 1.3, e = f * (1 - f) * 4; return [lerp(X0, lx, f) + a * 6.0 * w, lerp(Y0, ly, f) + b * 4.6 * w, Z0 * (1 - f) + (MOST + 5 * c * w) * e + c * 1.2 * w, on]; }, mine = y => behind == null || (y < R.y - 1) === behind;
  const each = (rate, far, f) => { const last = Math.floor(t * rate), n = Math.ceil(FLY * far * rate); for (let j = max(0, last - n); j <= last; j++) { const gone = (t - j / rate) / FLY; if (gone >= 0 && gone < far) f(j, gone, j / rate - 0.0001); } };
  if (low) { each(84, 1, (j, f, left) => { const [x, y, z, on] = at(f, left, (hash(j * 3.3) - 0.5) * 0.9, (hash(j * 5.1) - 0.5) * 0.9, 0), X = x + 1.45 * z, Y = y + 0.75 * z; if (Y < top - 14 || Y > bottom + 14) return; const r = (2.6 + 5.4 * f) * u; blot(g, sx(X), sy(Y), r * 1.35, r * 0.9, (0.46 - 0.10 * f) * (0.4 + 0.6 * on), '0,0,0'); }); return; }
  const hx = sx(R.x), hy = sy(R.y - 1.5);
  const draw = (c, x, y, z, r, a, spin = 0, wide = 1) => { if (!mine(y) || !c) return; const [X, Y, k] = up3(sx, sy, x, y, z), q = r * u * k; a *= lerp(0.14, 1, ss((hypot((X - hx) / u, (Y - hy) / u) - 0.45 * r - 2.6) / 5.5)); if (Y < sy(top) - q || Y > sy(bottom) + q) return; g.globalAlpha = a; if (spin || wide !== 1) { g.save(); g.translate(X, Y); g.rotate(spin); g.drawImage(c, -q * wide, -q, 2 * q * wide, 2 * q); g.restore(); } else g.drawImage(c, X - q, Y - q, 2 * q, 2 * q); };
  each(calm ? 7 : 13, 1.9, (j, f, left) => { const q = min(f, 0.92), [x, y, z, on] = at(q, left, hash(j * 4.7) - 0.3, hash(j * 2.9) - 0.7, 0.4), e = max(0, f - 0.35); if (f < 0.16) return; draw(mist(j), x + 7 * e, y + 1.5 * e, z * (1 - 0.12 * e) + 1.5, lerp(2.4, 8.5, f / 1.9) * (0.7 + 0.6 * hash(j)), 0.22 * on * ss((f - 0.16) / 0.2) * ss((1.9 - f) / 1.1), 6.28 * hash(j * 7) * 0.2); });
  const way = (f, left) => { const A = at(f, left, 0, 0, 0), B = at(min(1, f + 0.04), left, 0, 0, 0); return Math.atan2(B[1] - B[2] - A[1] + A[2], B[0] - A[0]); };
  for (const lit of [0, 1]) each(calm ? 34 : lit ? 64 : 40, 1, (j, f, left) => { const h = hash(j * 3.1 + lit * 50), a = (hash(j * 7.7 + lit) + hash(j * 1.7 + lit) - 1) * 1.15, b = (hash(j * 5.3 + lit) + hash(j * 9.3 + lit) - 1) * 1.15, [x, y, z, on] = at(f, left, a, b, lit ? 0.55 : -1.35), r = lerp(1.5, 9.4, f ** 0.9) * (0.62 + 0.76 * h); draw(lit ? cloud(j) : gloom(j), x, y, z, r, (0.35 + 0.65 * on) * lerp(1, lit ? 0.48 : 0.40, f ** 0.75) * clamp((1 - f) * 9, 0, 1), way(f, left) * (cos(way(f, left)) < 0 ? 0 : 0.5), lerp(1.5, 1.05, f)); });
  each(calm ? 60 : 150, 1, (j, f, left) => { const a = (hash(j * 2.3) + hash(j * 8.7) - 1) * 1.9, b = (hash(j * 4.1) + hash(j * 6.3) - 1) * 1.9, [x, y, z, on] = at(f, left, a, b, (hash(j * 9.1) - 0.35) * 1.8); if (on < 0.4 && j % 2) return; draw(clod(j), x, y, z, 0.18 + 0.72 * hash(j * 1.9) ** 3, min(0.9, f * 9), R.clock * (hash(j) - 0.5) * 14 + j); });
  g.globalAlpha = 1;
}
export function shown(g, u, S, draw) {
  draw(g); const e = S.time - S.world.white; if (!(e >= 0 && e < 2.4)) return; g.save();
  for (let j = 0; j < 15; j++) { const off = 0.35 + 1.7 * hash(j * 3.3), k = clamp((e - off) / 0.45, 0, 1), c = cloud(j); if (k >= 1 || !c) continue; const a = hash(j * 7.1) * 6.283, d = 2.1 * Math.sqrt(hash(j * 5.9)), x = cos(a) * d * 0.8, y = sin(a) * d - 0.6 - 2.6 * k, r = (0.75 + 0.7 * hash(j * 2.7)) * (1 + 0.5 * k); g.globalAlpha = 0.96 * (1 - k); g.drawImage(c, (x - r) * u, (y - r) * u, 2 * r * u, 1.8 * r * u); }
  g.restore();
}
const CHIMNEYS = [[78.5, 1715.8, 19], [18.3, 2299.4, 25], [10.9, 2353.2, 22], [93, 2258.4, 22], [87.2, 2309.6, 23], [94.5, 2365.4, 21], [87.6, 2491, 25], [93.5, 2555, 23], [8.1, 2561.6, 23]], PUFFS = 20;
function stoves(g, R, sx, sy, u, top, bottom) {
  CHIMNEYS.forEach(([x, y, z], c) => { if (y < top - 2 || y - 26 > bottom) return; for (let n = PUFFS - 1; n >= 0; n--) { const at = R.clock / 6 + n / PUFFS + 0.37 * c, f = at % 1, h = hash(Math.floor(at) * 7.1 + n * 3.3 + c * 17), im = gloom(n + c); if (!im) return; const [X, Y, k] = up3(sx, sy, x + 8 * f ** 1.6 + (h - 0.5) * 2.2 * f + 0.6 * sin(R.clock * 0.7 + 5 * f + c) * f, y + z, z + 17 * f ** 0.85), r = (0.7 + 2.5 * f ** 0.85) * (0.85 + 0.3 * h) * u * k, a = 0.52 * min(1, f * 14) * (1 - f) ** 1.5; g.globalAlpha = 1; blot(g, X, Y, 1.5 * r, 1.5 * r, a, '150,170,212'); g.globalAlpha = a * ss((f - 0.12) / 0.4); g.drawImage(im, X - r, Y - r, 2 * r, 2 * r); } });
}
const STRINGS = [[24, 2349, 19.5, 66.5, 2356.5, 15.5, 4.5], [27.2, 2395, 15, 72, 2407, 14.5, 5.0], [22.8, 2540, 24, 78, 2533, 16, 5.5], [28, 2605.5, 17, 72.6, 2601.5, 17.5, 5.5]].map(([a, b, c, d, e, f, sag]) => ({ at: v => [lerp(a, d, v), lerp(b, e, v), lerp(c, f, v) - sag * 4 * v * (1 - v)], n: round(abs(d - a) / 1.32), y0: min(b, e) - 26, y1: max(b, e) + 20 }));
const FLAGS = [['#b3302a', '#8d211f'], ['#ece4d4', '#b9bfd0'], ['#2a5490', '#1c3a68']];
function strung(g, R, sx, sy, u, top, bottom, calm, shade = false) {
  STRINGS.forEach((L, k) => { if (L.y1 < top || L.y0 > bottom) return; const t = calm ? 0 : R.clock, on = v => { const [x, y, z0] = L.at(v), e = 4 * v * (1 - v), z = z0 + 0.22 * e * sin(t * 1.7 + v * 7 + k), q = 0.8 * (z > 12 ? 12 + (z - 12) * 0.55 : z); return shade ? [sx(x + 1.45 * z), sy(y + 0.75 * z), 1] : up3(sx, sy, x, y - z + q + 0.15 * e * cos(t * 1.3 + v * 5), q); };
    g.lineWidth = 0.17 * u; g.strokeStyle = '#3a3230'; g.beginPath(); for (let i = 0; i <= 24; i++) { const [X, Y] = on(i / 24); g[i ? 'lineTo' : 'moveTo'](X, Y); } g.stroke();
    for (let i = 1; i < L.n; i++) { const v = i / L.n, [X, Y, m] = on(v), [X1, Y1] = on(v + 0.52 / L.n), dx = (X1 - X) * 0.96, dy = (Y1 - Y) * 0.96, f = sin(t * (4.2 + hash(i) * 1.4) + i * 1.9 + k) * 0.5 + sin(t * 2.1 + i * 0.35) * 0.5, tip = (hash(i * 3 + k) - 0.5) * 0.5 + 0.55 * f, long = 2.05 * (1 - 0.10 * abs(f)), [c, d] = FLAGS[i % 3];
      const x2 = shade ? X + (tip - 1.45 * long * 0.9) * u : X + tip * u * m, y2 = shade ? Y - 0.75 * long * 0.9 * u : Y + long * u * m; g.fillStyle = c; g.beginPath(); g.moveTo(X - dx, Y - dy); g.lineTo(X + dx, Y + dy); g.lineTo(x2, y2); g.closePath(); g.fill();
      if (!shade) { g.fillStyle = d; g.beginPath(); g.moveTo(X + dx * (0.1 - 0.5 * f), Y + dy * (0.1 - 0.5 * f)); g.lineTo(X + dx, Y + dy); g.lineTo(x2, y2); g.closePath(); g.fill(); } } });
}
export function air(g, S, o, u, sx, sy, top, bottom, under = false) {
  const R = runOf(S, o); g.save(); if (under) { arc(g, S, R, sx, sy, u, top, bottom, o.calm, false, true); g.restore(); return; }
  for (const b of R.bits) { if (b.low) continue; const [x, y, z, k] = spot(b, R.clock); if (k >= 1 || y - z < top - 6 || y - z > bottom + 6) continue; const [X, Y, n] = up3(sx, sy, x, y, z), r = b.r * (b.lump ? 1 : 1 + 1.2 * k) * n * u, c = b.lump ? clod(b.c + round(b.at * 60)) : b.soft ? mist(b.c + round(b.at * 60)) : cloud(b.c + round(b.at * 60)); if (!c) break; g.globalAlpha = (b.soft ? 0.62 : 0.92) * (1 - k) ** (b.soft ? 1.5 : 0.8); g.drawImage(c, X - r, Y - r, 2 * r, 2 * r); }
  if (bottom > G.foot) keep(strung, null, [g, R, sx, sy, u, top, bottom, o.calm]);
  if (bottom > 1690) stoves(g, R, sx, sy, u, top, bottom);
  g.globalAlpha = 1; arc(g, S, R, sx, sy, u, top, bottom, o.calm, false, false); g.restore();
}
