import { keep } from './slalompalette.js';
import { loopAt, play } from '../core/sfx.js';
import { openPictures } from './slalompictures.js';
import { PICS, LAY as G } from './slalomavalanchelay.js';
import { pace, realWall } from './slalomavalanchewall.js';
import { realSlab, slabPace } from './slalomavalancheslab.js';
import { RUN, SET, blockAt, ranFor, slidFor, snoutAt, upAt, wayAt } from './slalomavalanche.js';
import { resting, restPics } from './slalomrest.js';

const { abs, min, max, sin, cos, exp, ceil, floor, hypot, sqrt, PI } = Math;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, sm = (a, b, t) => { t = clamp((t - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = sin(n * 127.1 + 311.7) * 43758.5453; return s - floor(s); }, hash2 = (i, j, k) => { const s = sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - floor(s); };
const wander = (x, k) => { const i = floor(x), f = x - i, q = f * f * (3 - 2 * f); return lerp(hash2(i, k, 3), hash2(i + 1, k, 3), q); };
const snd = f => { try { f(); } catch {  } }, panAt = x => clamp((x - 50) / 60, -0.6, 0.6);
export const SNOW = '#e6e6f7', SUN = [1.5, 0.2];
const EYE = { over: 0.35, lean: 0.30, tall: 0.30, at: 0.42, high: 125 };
const leans = (g, R, x, y) => { const e = R.eye; if (e) g.transform(1, 0, -EYE.lean * (x - e.x) / 100, 1 - EYE.tall * ((y - e.top) / e.h - EYE.at), 0, 0); };
const flies = (R, x, y, z) => { const e = R.eye, k = e ? 1 / (1 - min(z, 0.62 * EYE.high) / EYE.high) : 1; return e ? [e.x + (x - e.x) * k, e.y + (y - e.y) * k - z, k] : [x, y - z, 1]; };
function eyes(R, S, o, top, bottom) { if (o.calm) { R.eye = null; return; } const want = 50 + EYE.over * (R.x - 50), h = bottom - top; R.eyeX = R.eyeX == null ? want : R.eyeX + (want - R.eyeX) * min(1, 3 * R.dt); R.eye = { x: R.eyeX, y: top + EYE.at * h, top, h }; }
const SHADE = 'rgb(112,134,214)';
const TREE = { w: 42, h: 56, x: 21, y: 38, n: 6, tall: 30, bent: [2, 9], snap: [10, 14] }, LUMP = { w: 12, n: 12, kinds: 3 }, PUFF = { n: 4 };

const blind = () => typeof document === 'undefined';
const asWas = f => (g, ...a) => { const q = g.imageSmoothingQuality, j = g.lineJoin, c = g.lineCap; try { return f(g, ...a); } finally { g.imageSmoothingQuality = q; g.lineJoin = j; g.lineCap = c; } };
const placed = g => g.getTransform() || { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
const MADE = new Map(), once = (key, f) => { let v = MADE.get(key); if (v === undefined) MADE.set(key, v = blind() ? null : f()); return v; };
resting(() => restPics(MADE));
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const soft = () => (blind() ? null : once('soft', () => keep(() => { const c = canvas(64, 64), q = c.getContext('2d'), f = q.createRadialGradient(32, 32, 0, 32, 32, 32); f.addColorStop(0, 'rgba(255,254,252,.95)'); f.addColorStop(0.5, 'rgba(255,254,252,.5)'); f.addColorStop(1, 'rgba(255,254,252,0)'); q.fillStyle = f; q.fillRect(0, 0, 64, 64); return c; }, null, [])));
const shadeOf = (name, im) => once('shade-' + name, () => keep(() => { const c = canvas(im.width >> 1, im.height >> 1), q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(im, 0, 0, c.width, c.height); q.globalCompositeOperation = 'source-in'; q.fillStyle = SHADE; q.fillRect(0, 0, c.width, c.height); return c; }, null, []));
const blurOf = (name, im, n) => once('blur-' + name, () => { const c = canvas(im.width >> 1, im.height >> 1), q = c.getContext('2d'), s = c.width / n; for (let j = 0; j * s < c.height - 1; j++) for (let i = 0; i < n; i++) { q.save(); q.beginPath(); q.rect(i * s, j * s, s, s); q.clip(); for (const [r, m] of [[0, 1], [0.035, 6], [0.07, 10]]) for (let k = 0; k < m; k++) { q.globalAlpha = r ? 0.22 : 0.3; q.drawImage(im, i * 2 * s, j * 2 * s, 2 * s, 2 * s, i * s + r * s * cos(6.283 * k / m), j * s + r * s * sin(6.283 * k / m), s, s); } q.restore(); } return c; });
const streaks = () => once('streaks', () => keep(() => {
  const W = 128, H = 256, c = canvas(W, H), q = c.getContext('2d'), D = q.createImageData(W, H), at = (i, j, nx, ny, k) => hash(((i % nx) + nx) % nx * 7.31 + ((j % ny) + ny) % ny * 13.7 + k * 91.3);
  const cloud = (x, y, nx, ny, k) => { const X = x * nx, Y = y * ny, i = floor(X), j = floor(Y), a = sm(0, 1, X - i), b = sm(0, 1, Y - j); return lerp(lerp(at(i, j, nx, ny, k), at(i + 1, j, nx, ny, k), a), lerp(at(i, j + 1, nx, ny, k), at(i + 1, j + 1, nx, ny, k), a), b); };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const v = y / H, u = x / W + 0.05 * sin(2 * PI * v) + 0.06 * (cloud(x / W, v, 4, 4, 1) - 0.5), n = 0.42 * cloud(u, v, 7, 4, 2) + 0.33 * cloud(u, v, 15, 7, 3) + 0.25 * cloud(u, v, 34, 17, 4), g = hash(x * 3.7 + y * 57.1);
    D.data.set([255, 255, 255, 255 * min(1, 0.62 * sm(0.46, 0.8, n) + (g > 0.965 ? 0.5 * sm(0.36, 0.6, n) : 0))], (y * W + x) * 4);
  }
  q.putImageData(D, 0, 0); return c;
}, null, []));
const tongues = () => once('tongues', () => keep(() => { const W = 128, H = 192, c = canvas(W, H), q = c.getContext('2d'), D = q.createImageData(W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W * 10, e = 0.93 - 0.16 * wander(u, 41) - 0.08 * wander(u * 2.7, 42), v = y / H, d = e - v, n = wander(u * 1.3 + 3 * v, 43) * 0.6 + 0.4 * wander(u * 3.1 - 5 * v, 44); D.data[(y * W + x) * 4 + 3] = d < 0 ? 0 : 255 * sm(0, 0.05, d) * exp(-d * 2.1) * (0.5 + 0.6 * n) * sm(0, 0.12, v); } q.putImageData(D, 0, 0); return c; }, null, []));

const edge = y => { const f = clamp((y - 880) / 8, 0, G.edges.length - 1.001), i = floor(f), q = f - i, a = G.edges[i], b = G.edges[i + 1]; return [lerp(a[0], b[0], q), lerp(a[1], b[1], q)]; };
const crown = x => { const f = clamp((x + 12) / 2, 0, G.crown.length - 1.001), i = floor(f); return lerp(G.crown[i], G.crown[i + 1], f - i); };
const TOP = { mid: 51, half: 46, top: 62, foot: 100, snout: 136, deep: 5.4, quick: 145 };
const rough = (x, k) => 2.6 * (wander(x * 0.21, k) - 0.5) + 1.5 * (wander(x * 0.62, k + 1) - 0.5) + 0.7 * (wander(x * 1.7, k + 2) - 0.5);
const rim = x => { const a = abs(x - TOP.mid) / TOP.half; return a >= 1 ? 999 : TOP.top + (TOP.foot - TOP.top) * a ** 5 + 9 * (wander(x * 0.052 + 0.3, 60) - 0.5) + 4.5 * sm(28.6, 30.4, x) - 5.5 * sm(47, 49.4, x) + 4 * sm(67, 68.6, x) - 1.5 * sm(80, 81.5, x) + 0.8 * rough(x, 61); };
const side = (y, k) => { const out = 0.30 * max(0, y - TOP.snout); return TOP.mid + (k ? 1 : -1) * (TOP.half + out) + rough(y, 70 + 5 * k); };
const RIM = (() => { const L = []; for (let y = TOP.snout - 2; y > TOP.foot; y -= 1.1) L.push([side(y, 0), y]); for (let x = TOP.mid - TOP.half + 0.8; x < TOP.mid + TOP.half - 0.4; x += 0.9) L.push([x, rim(x)]); for (let y = TOP.foot + 0.6; y < TOP.snout - 2; y += 1.1) L.push([side(y, 1), y]); return L; })();
const topEdge = y => [side(y, 0), side(y, 1)];
const SHEETS = [{ crown: G.crown, snout: RUN.snout, wave: 1, lean: 1, deep: 3.4, quick: 420, skin: [992, 288], seed: 11 },
  { crown: Array.from({ length: 63 }, (_, i) => min(rim(-12 + 2 * i), rim(-11 + 2 * i))), snout: TOP.snout, wave: 0.3, deep: TOP.deep, lean: 1, quick: TOP.quick, skin: [32, 192], worn: 1, late: 0.75, seed: 23, rim: RIM }];
const wanders = (a, b, w, seed, fork = 0) => { const d = hypot(b[0] - a[0], b[1] - a[1]), n = max(2, ceil(d / 2.6)), q = [-(b[1] - a[1]) / d, (b[0] - a[0]) / d], P = []; let o = 0; for (let i = 0; i <= n; i++) { const t = i / n; o = i === n ? 0 : 0.72 * o + 2.4 * (hash2(i, seed, 5) - 0.5) * min(1, 5 * (1 - t)); P.push([lerp(a[0], b[0], t) + q[0] * o, lerp(a[1], b[1], t) + q[1] * o, w * (0.7 + 0.6 * hash2(i, seed, 6)) * (fork ? 1 - t : 1)]); } return P; };
function tearOf(q) {
  const L = [], one = (P, at) => { let d = at; L.push(P.map((p, i) => { if (i) d += hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]); return [...p, d / TOP.quick]; })); return d; }, from = [q.x, q.y + 1.5], y = clamp(q.y + 4, TOP.foot, TOP.snout), w = 0.95;
  [0, 1].forEach(k => {
    const to = [side(y, k), y], main = wanders(from, to, w, 11 + k), d = one(main, 0), up = (k ? [...RIM].reverse() : RIM).filter(p => p[1] < y - 0.5 && (k ? p[0] >= TOP.mid - 1 : p[0] <= TOP.mid + 1)).map(p => [...p, w]); one([to.concat(w), ...up], d);
    for (let i = 3, n = 0; i < main.length - 2; i += 3 + floor(3 * hash2(i, k, 21))) { const p = main[i], s = n++ % 2 ? 1 : -1, l = 9 + 17 * hash2(i, k, 22), a = (k ? 0 : PI) + s * (k ? 1 : -1) * (0.7 + 0.6 * hash2(i, k, 23)); one(wanders(p, [p[0] + l * cos(a), p[1] + l * sin(a)], w * 0.7, 40 + 9 * i + k, 1), hypot(p[0] - from[0], p[1] - from[1])); }
  });
  return L;
}
const warnOf = q => {
  const L = [], one = (a, b, w, seed, at) => { L.push(wanders(a, b, w, seed, 1).map((p, i, P) => { if (i) at += hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]); return [...p, at / 105]; })); return L.at(-1); };
  const a = one([q.x + 0.8, q.y + 2.2], [q.x + 30, q.y + 13], 0.72, 71, 0), b = one([q.x - 0.8, q.y + 2.4], [q.x - 25, q.y + 17], 0.66, 77, 1), c = a[floor(a.length * 0.4)], d = b[floor(b.length * 0.45)], e = a[floor(a.length * 0.7)]; one(c, [c[0] + 5, c[1] + 15], 0.48, 83, 12); one(d, [d[0] + 2, d[1] + 14], 0.42, 86, 12); one(e, [e[0] + 4, e[1] - 8], 0.36, 89, 21); return L;
};
const CRACKS = [[848, 80, 850, 150, -0.05], [884, 22, 890, 116, 0.06], [930, 58, 926, 84, -0.04]].map(([on, x, y, long, lean], k) => {
  const line = (x, y, long, lean, w, seed) => { const P = [[x, y, 0.04]]; for (let s = 0, a = lean, i = 0; s < long; i++) { const d = 2.2 + 5 * hash2(i, seed, 1); a = lerp(a, lean + 1.5 * (hash2(i, seed, 2) - 0.5), 0.75); x += d * a; y += d; s += d; P.push([x, y, w * sm(0, 14, s) * (1 - s / long) ** 0.7 * (0.65 + 0.7 * hash2(i, seed, 4))]); } return P; };
  const main = line(x, y, long, lean, 0.62, k * 7 + 1), L = [main]; for (let i = 3; i < main.length - 3; i++) if (hash2(i, k, 9) < 0.34) { const s = hash2(i, k, 10) < 0.5 ? -1 : 1; L.push(line(main[i][0], main[i][1], 7 + 15 * hash2(i, k, 11), lean + s * (0.55 + 0.6 * hash2(i, k, 12)), main[i][2] * 0.7, k * 31 + i)); } return { on, y, end: y + long + 12, L };
});
const GUSTS = [318, 545, 760, 960, 1420, 1765, 2010, 2290, 2520];

const RUNS = new WeakMap();
function runOf(S, o) {
  let R = RUNS.get(S); if (!o) return R;
  const end = o.stop ? o.stop.t : 0, t = S.started ? (S.time || 0) + end : 0, now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0;
  if (!R || t < R.t - 0.05 || (S.started && abs(o.y - R.y) > 150)) RUNS.set(S, R = { t, dt: 0, n: 0, seen: S.world.ev.length, bits: [], puffs: [], lumps: [], gusts: [], cracked: CRACKS.map(c => (S.y > c.on + 40 ? -9 : null)), blew: GUSTS.map(y => S.y > y), clock: 0, owe: {}, ear: {}, ran: null, posts: new Map(), trees: new Map(), thrown: 0, much: 0, wide: 9, hx: o.x, hy: -12, slid: 0, flow: 0, level: 1.4, left: 0, hit: -9 });
  const dt = S.started ? t - R.t : o.idle != null || o.live ? now - (R.now ?? now) : 0;
  if (t !== R.t || (dt > 0 && now !== R.now)) { R.dt = clamp(dt, 0, 0.05); R.t = t; R.n++; }
  R.now = now; R.x = o.x + (o.stop ? o.stop.dx || 0 : 0); R.y = o.y + (o.stop ? o.stop.dy || 0 : 0); R.trail = o.trail;
  return see(S, R);
}
const bit = (R, b) => R.bits.push({ at: R.clock, ...b });
const GOES = 0.25, leaving = (R, b) => (b.off == null ? 1 : 1 - (R.clock - b.off) / GOES);
const thin = (R, L, most) => { let n = L.length - most; if (n > 0) for (const b of L) { if (n-- <= 0) break; b.off ??= R.clock; } };
const every = (R, key, rate, f) => { let n = (R.owe[key] || 0) + rate * R.dt; for (; n >= 1; n--) f(Math.random(), Math.random()); R.owe[key] = n; };
function bitAt(b, t) { const e = t - b.at, dr = b.drag ?? 1.6, q = (1 - exp(-dr * e)) / dr, gr = b.g ?? 16; return [b.x + b.vx * q, b.y + b.vy * q + (b.on || 0) * e, max(0, b.z + b.vz * e - 0.5 * gr * e * e), e / b.life]; }
const burst = (R, x, y, n, k, on = 0) => { for (let j = 0; j < n; j++) { const h = Math.random(), h2 = Math.random(); bit(R, { dot: j % 3 > 0, x: x + (h - 0.5) * 3, y: y + (h2 - 0.5) * 2, z: 0.6, vx: (h - 0.5) * 34 * k, vy: (h2 - 0.4) * 20 * k, on, vz: (12 + 30 * h2) * k, r: j % 3 ? 0.14 + 0.3 * h * h : 0.6 + 1.3 * h2, life: 0.45 + 0.4 * h, g: j % 3 ? 52 : 22 }); } };
const puff = (R, x, y, r, more = {}) => R.puffs.push({ at: R.clock, x, y, z: 0, r, vx: 0, vy: 0, up: 6, grow: 1.6, life: 1.3, a: 0.8, i: floor(Math.random() * PUFF.n), on: 0, ...more });

function see(S, R) {
  if (R.did === R.n) return R; R.did = R.n; R.clock += R.dt; const W = S.world, E = W.ev, t = R.t, was = R.front; if (R.seen > E.length) R.seen = 0;
  const u = W.go == null ? 0 : t - W.go, ran = ranFor(u), moved = W.go != null && W.off == null && R.ran != null ? ran - R.ran : 0; R.ran = ran; R.u = u;
  if (S.ended && W.front != null) { if (!R.over) { R.over = true; R.front = W.front; R.fv = W.v; } const left = G.rest - R.front; R.fv += (min(74, 1.9 * left) - R.fv) * min(1, 7 * R.dt); R.front = min(G.rest, R.front + max(0, R.fv) * R.dt); if (R.lain == null && left < 2) { R.lain = R.clock; snd(() => { play('snowfall', { gain: 1, rate: 0.7, lp: 1500 }); play('thud1', { gain: 0.5, rate: 0.5, lp: 400 }); }); } } else { R.front = W.front; R.over = false; if (W.rest == null) R.lain = null; else R.lain ??= R.clock; }
  R.gap = R.front == null ? 1e9 : R.y - R.front; const q = W.loose; R.since = q ? t - q.at : null; const slid = q ? slidFor(W, R.front) : 0, more = q && R.broke ? slid - R.broke : 0; R.broke = slid; R.from = q ? q.y - SET.back : -1e9; R.born = R.front == null ? 0 : q && R.since < 6 ? max(sm(0.3, 3.7, R.since) ** 0.9, min(R.much > 0 ? 1 : 0, (R.born || 0) + 0.9 * R.dt)) : 1; R.thin = R.lain == null ? 0 : sm(0.5, 3.6, R.clock - R.lain);
  R.fast = R.over ? R.fv || 0 : W.v || 0; inIt(S, R, was);
  if (moved > 0 && R.trail) { for (const p of R.trail) if (p.y > crown(p.x) + ran - 6) { if (p.laid) p.y += moved; p.laid = true; } }
  if (q && R.since < 1.6 && R.trail) for (const p of R.trail) { const y = p.y - R.broke; if (p.gap || y < rim(p.x) - more || y > TOP.snout) continue; if (more > 0 && p.laid) p.y += more; p.laid = true; if (R.since > 0.25 && hash(p.x * 31 + y * 0.01) < 2.2 * R.dt * sm(0.2, 0.9, R.since) * 4) p.gap = true; }
  for (; R.seen < E.length; R.seen++) {
    const [at, k, a, b] = E[R.seen]; if (at > t) break; if (t - at > 1.5) continue;
    if (k === 'crack') { R.warn = { at: R.clock, x: a, y: b, L: warnOf({ x: a, y: b }) }; R.shook = R.clock - 0.35; burst(R, a, b, 18, 0.6); snd(() => { play('thud3', { gain: 0.8, rate: 0.42, lp: 260 }); play('snap', { gain: 0.5, rate: 0.75, pan: panAt(a), delay: 0.03 }); }); }
    else if (k === 'loose') { R.tear = { at: R.clock, x: a, y: b, L: tearOf({ x: a, y: b }) }; R.shook = R.clock + 0.05; for (let j = 0; j < 26; j++) { const c = cos(j * 2.4), d = sin(j * 2.4), h = hash(j * 3.7); puff(R, a + 2 * c, b + 1.5 * d, 1 + 1.3 * h, { vx: c * (16 + 26 * h), vy: d * (12 + 20 * h) + 8, up: 3 + 5 * h, a: 0.5, life: 0.4 + 0.35 * h, grow: 1.9 }); bit(R, { dot: true, x: a + 2 * c, y: b + d, z: 0.5, vx: c * (20 + 40 * h), vy: d * (14 + 26 * h) + 10, vz: 12 + 22 * h, r: 0.16 + 0.24 * h, life: 0.6, g: 50 }); } snd(() => { play('thud3', { gain: 1.5, rate: 0.36, lp: 230 }); play('thud1', { gain: 0.9, rate: 0.45, lp: 320, delay: 0.02 }); play('snap', { gain: 1.1, rate: 0.6, pan: panAt(a), delay: 0.05 }); play('stonebreak', { gain: 0.8, rate: 0.55, lp: 2200, delay: 0.16 }); play('boulder', { gain: 0.9, rate: 0.6, lp: 600, delay: 0.55 }); play('snowfall', { gain: 1, rate: 0.7, lp: 2400, delay: 0.75 }); }); }
    else if (k === 'rock') { const r = G.rocks[a]; snd(() => { play('thud3', { gain: 1.1, rate: 0.55, lp: 700 }); play('snowfall', { gain: 1, rate: 0.7, lp: 1800, delay: 0.05 }); }); for (let j = 0; j < 22; j++) { const h = hash(j * 3.3 + a), h2 = hash(j * 7.1 + a), s = (j % 2 ? 1 : -1); puff(R, r.x + s * (3 + 13 * h), r.y - 22 + 18 * h, 7 + 6 * h2, { at: R.clock + 0.3 * h * h2, z: 6 + 12 * h2, vx: s * (8 + 26 * h), vy: 18 + 34 * h2, up: 34 + 40 * h2, fall: 34, grow: 1.9, life: 1.2 + 0.7 * h, a: 0.95 }); } }
    else if (k === 'go') { R.crack = [R.clock, a]; snd(() => { play('snap', { gain: 1.2, rate: 0.55 }); play('stonebreak', { gain: 0.8, rate: 0.6, lp: 1800, delay: 0.05 }); play('thud3', { gain: 1.2, rate: 0.5, lp: 600, delay: 0.12 }); });
      if (R.much < 0.5) for (let i = 0; i < 40; i++) { const x = 2 + 96 * i / 39, w = abs(x - a) / 260; puff(R, x, crown(x) + 2 + 2 * hash(i), 2.6 + 2.6 * hash(i * 3.7), { at: R.clock + w, vy: 10, up: 9 + 12 * hash(i * 1.9), on: 14, a: 0.8, life: 1 + 0.5 * hash(i * 5) }); }
    } else if (k === 'rest') snd(() => { play('snowfall', { gain: 1, rate: 0.7, lp: 1500 }); play('thud1', { gain: 0.5, rate: 0.5, lp: 400 }); });
    else if (k === 'caught') { R.caught = R.clock; burst(R, a, b, 70, 1.2, 40); snd(() => { play('body2', { gain: 0.8, rate: 0.8, pan: panAt(a) }); play('snowfall', { gain: 1.2, rate: 0.9 }); }); }
    else if (k === 'thump') { const q = clamp((a - 15) / 45, 0.2, 1); for (let j = 0; j < 14 + 20 * q; j++) { const w = j % 2 ? 1 : -1, h = Math.random(), h2 = Math.random(); bit(R, { at: R.clock + 0.03 + 0.05 * h2, dot: j % 4 > 0, x: R.x + w * (1.4 + h), y: R.y + 1.5 + 2 * h2, z: 0, vx: w * (14 + 24 * h) * (0.6 + 0.5 * q), vy: 6 * (h2 - 0.6), on: S.speed * 0.3, vz: (3 + 7 * h2) * (0.6 + 0.5 * q), r: j % 4 ? 0.14 + 0.24 * h : 0.6 + 0.9 * h2, life: 0.35 + 0.3 * h, g: j % 4 ? 46 : 24 }); }
      snd(() => { play('thud1', { gain: 0.25 + 0.35 * q, rate: 0.62, lp: 420, pan: panAt(R.x) }); play('snowfall', { gain: 0.18 + 0.3 * q, rate: 1.35, lp: 2600, delay: 0.02, pan: panAt(R.x) }); }); }
    else if (k === 'tap') { R.hit = R.clock; burst(R, R.x, R.y - 1, 16, 0.8, W.v); snd(() => { play('snowfall', { gain: 0.5, rate: 1.5 + 0.4 * a, lp: 1200 + 3000 * a, pan: panAt(R.x) }); play('thud1', { gain: 0.35, rate: 0.9 + 0.5 * a, lp: 700 }); }); }
    else if (k === 'top') { burst(R, a, R.y, 90, 1.3, W.v); for (let j = 0; j < 8; j++) { const k = j % 2 ? 1 : -1; puff(R, a + k * (6 + 5 * hash(j * 3.1)), R.y + 4 - 7 * hash(j * 5.3), 2.6 + 2.4 * hash(j), { up: 9, vx: k * (14 + 16 * hash(j * 3.1)), on: W.v, a: 0.7, life: 0.7, grow: 1.7 }); } snd(() => { play('snowfall', { gain: 1.1, rate: 1.15 }); play('slide', { gain: 0.8, rate: 1.05, lp: 5000 }); }); }
    else if (k === 'lost') snd(() => { play('thud3', { gain: 1, rate: 0.45, lp: 260 }); play('snowfall', { gain: 0.9, rate: 0.55, lp: 600 }); });
    else if (k === 'clear') { burst(R, a, b, 60, 1.2, W.v * 0.5); snd(() => play('snowfall', { gain: 0.8, rate: 1.2, pan: panAt(a) })); }
    else if (k === 'block') { burst(R, a === undefined ? R.x : b, R.y + 1, 60, 1.1, RUN.v * 0.6); snd(() => { play('body1', { gain: 0.8, rate: 0.9, pan: panAt(R.x) }); play('stonebreak', { gain: 0.6, rate: 0.9, lp: 2600, pan: panAt(R.x) }); }); }
  }
  if (R.dt > 0) steady(S, R);
  R.bits = R.bits.filter(b => R.clock - b.at < b.life && leaving(R, b) > 0); thin(R, R.bits, 420); R.puffs = R.puffs.filter(b => R.clock - b.at < b.life && leaving(R, b) > 0); thin(R, R.puffs, R.since != null && R.since < 4 ? 190 : 110);
  return R;
}
const DUG = [1.5, 2.3];
function inIt(S, R, was) {
  const W = S.world, dt = R.dt, q = W.in, lost = W.lost != null, here = q || W.on || lost, to = (v, goal, k) => v + (goal - v) * min(1, k * dt), e = lost ? R.t - W.lost : 0, out = S.ended && lost ? R.t - S.time : 0; if (R.front == null) return;
  { const v = lost ? S.speed * (S.ended ? 0 : 1) : R.fast * 0.94; if (was != null) R.slid += R.front - was - v * dt; R.flow += dt * (lost ? sm(0, 50, v) : R.lain != null ? 0 : 1); }
  if (!here && R.much <= 0) { R.level = 1.4; R.wide = 7; R.hx = R.x; R.hy = R.y - R.front; R.left = 0; R.bed = null; return; }
  R.much = here ? min(1, R.much + dt / 0.3) : max(0, R.much - dt / 0.7); if (R.lain != null && !lost) R.much = min(R.much, 1 - sm(0.2, 1, R.thin));
  R.wide = lost ? to(R.wide, 0.5, 5) : to(R.wide, q ? 9 + 10 * q.up : W.on ? 35 : 12, q ? 5 : 3.4); if (here) { R.hx = to(R.hx, R.x, 7); R.hy = to(R.hy, R.y - R.front - (W.on ? 5 : 0), lost ? 60 : 8); }
  R.left = lost ? sm(0.3, 2.2, e) : 0;
  R.level = lost ? (out > DUG[0] ? 0.62 * sm(DUG[0], DUG[1], out) : to(R.level, 0, 6)) : q ? to(R.level, 0.36 + 0.56 * q.up + 0.05 * sin(R.clock * 9), 7) : W.on ? to(R.level, 1.2, 9) : to(R.level, 1.4, 12);
  if (out > DUG[0] && !R.dug) { R.dug = true; burst(R, R.x, R.y - 2, 50, 0.9); snd(() => { play('snowfall', { gain: 0.8, rate: 1.3, pan: panAt(R.x) }); play('thud1', { gain: 0.4, rate: 1.1, lp: 1500 }); }); } if (!lost) R.dug = false;
}
function steady(S, R) {
  const W = S.world, live = S.started && !S.ended, f = R.front; if (!S.started) return;
  CRACKS.forEach((c, k) => { if (R.cracked[k] == null && R.y > c.on) { R.cracked[k] = R.clock; R.shook = R.clock; snd(() => { play('snap', { gain: 0.8, rate: 0.6 + 0.1 * (k % 3), pan: panAt(c.L[0][0][0]) }); play('thud3', { gain: 0.6, rate: 0.5, lp: 380, delay: 0.06 }); }); } });
  if (f != null && live) GUSTS.forEach((y, k) => { if (!R.blew[k] && R.y > y) { R.blew[k] = true; R.gusts.push({ at: R.clock, y: f + 4, v: 168, i: k }); snd(() => play('slide', { gain: 0.7, rate: 0.75, lp: 1500 })); } });
  R.gusts = R.gusts.filter(g => { g.lead = g.y + g.v * (R.clock - g.at); return g.lead < R.y + 330; });
  const soon = f == null ? 0 : sm(20, 90, R.gap) * R.born; if (soon > 0 && live && W.go == null) every(R, 'sluff', 46 * soon, (h, h2) => { const x = 100 * h; if (abs(x - R.x) < 9) return; bit(R, { dot: h2 < 0.85, x, y: R.y - min(R.gap - 10, 120) + 10 * h2, z: 0.3, vx: (h2 - 0.5) * 6, vy: 0, on: 84 + 46 * h2, vz: 3 + 5 * h2, r: h2 < 0.85 ? 0.16 + 0.42 * h2 * h2 : 0.5 + 0.9 * h, life: 1.7, g: 14 }); });
  if (f != null && live && R.lain == null && R.gap < 95 && R.born > 0.75) every(R, 'lumps', 3.4, () => {
    const k = ++R.thrown, h = hash(k * 2.7), high = k % 13 === 4, h2 = high ? 0.8 + 0.2 * hash(k * 5.9) : hash(k * 5.9), T = high ? 1.75 + 0.3 * h : 0.75 + 0.5 * h2, vy = high ? W.v + 30 + 14 * h : W.v + 14 + 40 * h, y = f - 2, down = y + vy * T, z0 = 5 + 7 * h, up = 0.5 * 78 * T - 7 / T * 0.8, size = high ? 2.1 + 0.7 * h : 1.2 + 2.3 * h2 ** 2.4;
    const over = []; for (let t = 0; t < T + 0.5; t += 0.06) { const z = max(0, z0 + up * t - 39 * t * t), Y = y + vy * t, her = R.y + S.speed * t, at = abs(her - R.y) < 3 ? R.x : wayAt(her), [, seen, k] = flies(R, 50, Y, z); if (abs(seen - her) < size * k + 9) over.push([t, Y, z, at, size * k + 7]); }
    let best = null; for (let j = 0; j < 8; j++) { const x = 5 + 90 * hash(k * 9.1 + j * 3.3), d = min(...over.map(q => 19 + abs(flies(R, x, q[1], q[2])[0] - q[3]) - q[4]), abs(x - wayAt(down)), abs(x - wayAt(down + 26)), abs(x - R.x) + 4, ...S.gates.filter(q => abs(q.y - down) < 22).map(q => abs(x - q.x) - q.w / 2 + 6), ...G.rocks.filter(q => down > q.y - 46 && down < q.y + 12).map(q => abs(x - q.x) - 3)); if (!best || d > best[1]) best = [x, d]; } if (best[1] < 19) return;
    R.lumps.push({ k, x: best[0], y, z: z0, vy, vx: 4 * (h2 - 0.5), vz: up, r: size, kind: k % LUMP.kinds, turn: 12 * h, spin: (9 + 8 * h) * (h2 < 0.5 ? -1 : 1), n: 0 }); });
  for (const b of R.lumps) {
    if (b.n < 2 && b.r > 1.7) every({ owe: (b.owe ||= {}), dt: R.dt }, 'trail', 16, (h, h2) => puff(R, b.x + b.r * (h - 0.5), b.y - 0.5 * b.r, b.r * (0.5 + 0.5 * h2), { z: b.z, up: 1, vy: 0.55 * b.vy, a: 0.34, life: 0.4 + 0.3 * h, grow: 1.9 }));
    if (b.n > 3) { b.on = 0; continue; } b.vz -= 78 * R.dt; b.x += b.vx * R.dt; b.y += b.vy * R.dt; b.z += b.vz * R.dt; b.turn += b.spin * R.dt; const d = b.x - R.x; if (abs(d) < b.r + 5 && abs(b.y - R.y) < b.r + 9) b.x += (d < 0 ? -1 : 1) * 46 * R.dt;
    if (b.z < 0) { b.z = 0; b.n++; const v = -b.vz; b.vz = v > 14 ? v * 0.34 : 0; b.vy *= 0.62; b.spin *= 0.8; if (v > 12) { puff(R, b.x, b.y, 1.5 * b.r * min(1.2, v / 26), { up: 5 + 4 * b.r, vy: b.vy * 0.4, a: 0.8, life: 0.7 + 0.12 * b.r }); burst(R, b.x, b.y, floor(5 + 5 * b.r), 0.55, b.vy * 0.5); } if (v <= 14) b.n = 4; }
  }
  R.lumps = R.lumps.filter(b => f != null && b.y > f - 6 && b.y > R.y - 160);
  if (f != null && R.lain == null && R.gap < 105 && R.born > 0.4) every(R, 'foot', 90 * R.born, (h, h2) => { const x = 100 * h; bit(R, { dot: h2 < 0.7, x, y: f + 4 + 5 * (h2 - 0.5), z: 1 + 4 * h2, vx: (h2 - 0.5) * 12, vy: 20 + 30 * h2, on: W.v, vz: 8 + 22 * h2, r: h2 < 0.7 ? 0.2 + 0.4 * h2 * h2 : 0.6 + 0.9 * h, life: 0.5 + 0.4 * h, g: 46, drag: 1.2 }); });
  if (R.since != null && R.since < 3.4 && R.tear) {
    const e = R.since, T = R.tear, on = 0.72 * W.v; if (e < 0.75) every(R, 'tore', 150, (h, h2) => { const P = T.L[floor(h * 4) % 4], i = floor(h2 * P.length), p = P[i]; if (!p || p[3] > e || p[3] < e - 0.16) return; bit(R, { dot: h < 0.8, x: p[0], y: p[1], z: 0.4, vx: 22 * (hash(h * 91) - 0.5), vy: 16 * (hash(h * 57) - 0.6), vz: 10 + 20 * h2, r: h < 0.8 ? 0.16 + 0.3 * h2 * h2 : 0.7 + h2, life: 0.55, g: 44 }); });
    if (e > 0.3) every(R, 'bursts', 105 * sm(0.3, 0.9, e) * (1 - sm(2.4, 3.4, e)), (h, h2) => { const x = TOP.mid + (h - 0.5) * 2 * TOP.half * 0.96, y0 = min(rim(x), 200) + 3, y = lerp(y0, TOP.snout, h2 ** 0.8) + R.broke; if (hypot(x - R.x, y - R.y) < 11 || y > R.y + 4) return; const k = hash(h * 71 + h2 * 13); puff(R, x, y, 1.6 + 5.6 * k * sm(0.3, 1.5, e), { up: 7 + 17 * k, vx: 8 * (k - 0.5), vy: 6, on, a: 0.62 + 0.25 * k, life: 1 + 0.7 * k, grow: 2.1 }); });
    if (e > 0.15 && e < 1.5) every(R, 'rim', 34, (h, h2) => { const p = RIM[floor(h * RIM.length)]; puff(R, p[0], p[1] + TOP.deep + 1, 1.4 + 2 * h2, { up: 4 + 5 * h2, vy: 14, a: 0.5, life: 0.7 + 0.5 * h, grow: 1.8 }); });
  }
  if (W.go != null) { const a = max(R.y - 90, G.go + R.ran), b = min(R.y + 130, snoutAt(S)); if (b > a) every(R, 'dust', 13 * min(1, (b - a) / 140), (h, h2) => { const y = lerp(a, b, h2), [l, r] = edge(y), x = lerp(l + 4, r - 4, h); if (abs(x - R.x) < 9 && y > R.y - 8 && y < R.y + 34) return; puff(R, x, y, 2 + 2.6 * h2, { up: 5 + 6 * h, on: RUN.v, a: 0.5, life: 1.1 + 0.7 * h, grow: 2.1 }); });
    if (R.y > snoutAt(S) - 170 && R.front != null && R.front < snoutAt(S)) every(R, 'snout', 26, (h, h2) => { const x = 100 * h; puff(R, x, snoutAt(S, x) - 1 + 2 * h2, 2.4 + 3.2 * h2, { up: 7 + 9 * h2, vy: 8, on: RUN.v * 0.8, a: 0.72, life: 0.8 + 0.6 * h, grow: 1.9 }); }); }
  const deep = W.go != null && W.off == null ? 1 : 0; if ((deep || W.on) && live && !(S.down > 0)) every(R, 'ski', W.on ? 70 : 16, (h, h2) => { const k = h < 0.5 ? -1 : 1; bit(R, { x: R.x + k, y: R.y - 1 - h2, z: 0.4, vx: k * (5 + 12 * h2), vy: (S.speed || 0) * (W.on ? 0.75 : 0.5), vz: 5 + (W.on ? 13 : 8) * h2, r: 0.4 + 0.9 * h2, life: 0.4 + 0.3 * h, g: 26 }); });
  if (R.much > 0.3 && live && W.lost == null) every(R, 'ring', W.on ? 22 : 9, (h, h2) => { const a = 6.283 * h, w = R.wide * (0.95 + 0.3 * h2), x = R.hx + w * cos(a), y = f + R.hy + 0.9 * w * sin(a); if (y > f + 6 || y > R.y + 13) return; puff(R, x, y, 4 + 5 * h2, { up: 7 + 9 * h2, vx: -7 * cos(a), on: W.v + 4, a: 0.7, life: 0.9 + 0.5 * h, grow: 1.8 }); });
  if (R.much > 0.2 && live && W.lost == null) every(R, 'lip', 40 * R.much, (h, h2) => { const x = 104 * h - 2, k = sm(8, 26, abs(x - R.x)); const h3 = hash(R.clock * 91 + h * 7); puff(R, x, f - 3 - 11 * h3, (1.6 + 5 * h2 * h2) * (0.6 + 0.7 * k), { up: 3 + 13 * h2, vy: 22 * h3, vx: 10 * (h2 - 0.5), on: W.v, a: 0.5 + 0.35 * k, life: 0.45 + 0.45 * h, grow: 1.9 }); });
  let near = f == null ? 0 : exp(-max(0, R.gap - 6) / 62) * (R.since == null ? 1 : sm(0.15, 1.9, R.since)), low = lerp(300, 2300, near ** 1.5); if (deep) { near = max(near, 0.42 * sm(0, 0.8, R.u)); low = max(low, 1100); } near *= 1 - 0.95 * sm(0, 1.6, R.lain == null ? 0 : R.clock - R.lain);
  if (W.in) low = lerp(260, 1500, W.in.up ** 2); if (W.lost != null) { near = 0.9 * (1 - sm(0.4, 2.6, R.t - W.lost)); low = 240; }
  snd(() => { const e = R.ear, say = (n, k, lp, tau) => { if (k > 0.01 || e[n]) loopAt(n, k, lp, tau); e[n] = k > 0.01; }; say('rush', 1.25 * near, low, 0.12); say('boulder', 1.3 * near, 420 + 500 * near, 0.15); });
}

const windAt = (R, x, y) => { let w = 0; for (const g of R.gusts) { const e = g.lead - 12 * wander(x * 0.08, g.i) - y; if (e > 0) w = max(w, 0.62 * sm(0, 12, e) * exp(-e / 85)); } if (R.front != null && R.thin < 0.4) w = max(w, sm(44, 7, y - R.front) * R.born); return w; };
function treeAt(R, q, i) {
  let T = R.trees.get(i); if (!T) R.trees.set(i, T = { w: 0, v: 0, n: R.n, bare: false, snap: null }); if (T.n === R.n) return T; T.n = R.n; const [x, y, h] = q, up = y < R.from + 4, d = R.front == null || up ? 1e9 : y - R.front, a = hash(i * 1.3), wind = up ? 0 : windAt(R, x, y);
  const k = 90 * 30 / h, dt = R.dt; T.v += (k * (wind - T.w) - 7 * T.v) * dt; T.w += T.v * dt; const crack = R.shook != null ? exp(-3 * (R.clock - R.shook)) : 0; T.tremble = (0.010 * sm(130, 40, d) + 0.016 * crack) * sin(R.clock * (31 + 9 * a) + 20 * a);
  if (!T.bare && (wind > 0.3 || d < 70 || (crack > 0.5 && a < 0.45))) { T.bare = true; for (let j = 0; j < 4; j++) puff(R, x + 5 * (hash2(i, j, 1) - 0.5) + 2, y + 0.5, 2 + 1.6 * hash2(i, j, 2), { at: R.clock + 0.08 * j, z: h * (0.7 - 0.17 * j), up: -9, vy: 9, vx: 7 + 5 * hash2(i, j, 4), a: 0.4, life: 0.8 + 0.4 * hash2(i, j, 3), grow: 2.1 }); for (let j = 0; j < 12; j++) bit(R, { dot: true, x: x + 0.3 * h * (hash2(i, j, 13) - 0.5), y: y + 0.4, z: h * (0.2 + 0.6 * hash2(i, j, 14)), vx: 6 + 8 * hash2(i, j, 15), vy: 6 + 6 * hash2(i, j, 16), vz: 0, r: 0.14 + 0.26 * hash2(i, j, 17) ** 2, life: 0.7 + 0.5 * hash2(i, j, 18), g: 16 }); }
  if (T.snap == null && d < 3 + 8 * a && R.born > 0.3 + 0.35 * a) { T.snap = R.clock; T.bare = true; snd(() => play(a < 0.5 ? 'snap' : 'stonebreak', { gain: 0.35 * exp(-max(0, R.gap - 20) / 60), rate: 0.7 + 0.5 * a, pan: panAt(x) })); for (let j = 0; j < 4; j++) bit(R, { dot: true, x, y: y + 0.5, z: h * 0.17, vx: 40 * (hash2(i, j, 5) - 0.5), vy: 16 + 20 * hash2(i, j, 6), vz: 14 + 20 * hash2(i, j, 7), r: 0.2 + 0.2 * hash2(i, j, 8), life: 0.5, g: 60, wood: true }); }
  if (T.snap != null && !T.gone && d < -3 && R.lain == null) { T.gone = true; for (let j = 0; j < 5; j++) puff(R, x + 9 * (hash2(i, j, 8) - 0.5), y + 5 + 5 * hash2(i, j, 9), 3 + 3.4 * hash2(i, j, 10), { at: R.clock + 0.04 * j, z: h * 0.16 * j, up: 6 + 10 * hash2(i, j, 11), on: 0.8 * R.fast, a: 0.85, life: 0.7 + 0.4 * hash2(i, j, 12), grow: 1.9 }); }
  return T;
}
function frameOf(T, R) { if (T.snap != null) return min(TREE.snap[1], TREE.snap[0] + 4 * min(1, (R.clock - T.snap) / 0.44) ** 0.85); if (!T.bare) return 0; const w = clamp(T.w, 0, 1); return w < 0.04 ? 1 : TREE.bent[0] - 1 + 8 * w; }
const sweeps = (T, R, y) => { const d = R.front == null || T.snap == null ? 0 : max(0, R.front + 5 - y); return [0.62 * d, 1 - sm(9, 36, d)]; };
function putTree(g, im, k, q, T, R, u, sx, sy, shade) {
  const [on, left] = sweeps(T, R, q[1]); if (left < 0.02) return; if (on > 0) q = [q[0], q[1] + on, q[2] * (1 - 0.14 * (1 - left)), q[3]];
  const f = frameOf(T, R), a = floor(f), m = f - a, s = q[2] / TREE.tall * u, W = im.width / TREE.n, H = W * TREE.h / TREE.w, put = (i, al) => { if (al < 0.02) return; g.globalAlpha = al * left; g.drawImage(im, (i % TREE.n) * W + 0.5, floor(i / TREE.n) * H + 0.5, W - 1, H - 1, -TREE.x * s, -TREE.y * s, TREE.w * s, TREE.h * s); };
  const lean = T.tremble + (T.w < 0 ? 0.12 * T.w * (k % 2 ? 1 : -1) : 0); g.save(); g.translate(sx(q[0]), sy(q[1])); if (shade) g.transform(-0.13, 0.99, -SUN[0], -SUN[1], 0, 0); else leans(g, R, q[0], q[1]); g.transform(1, 0, -lean, 1, 0, 0);
  const K = shade ? 0.62 * (T.snap != null ? 1 - sm(0, 0.22, R.clock - T.snap) : 1) : 1; if (a < 1 || m < 0.02 || a >= TREE.snap[1]) put(a, K); else if (shade) put(m < 0.5 ? a : a + 1, K); else { put(a, K); put(a + 1, K * sm(0.1, 0.9, m)); } g.restore();
}

const lies = { down: 0.1, up: 0.2 };
function blockOn(S, x, y) { const W = S.world; if (W.go == null || W.off != null) return false; for (const b of G.blocks) { const dx = x - b.x, w = b.r + 0.6; if (abs(dx) >= w) continue; const h = sqrt(w * w - dx * dx), d = blockAt(S, b) - y; if (d > -h - 4 && d < h) return true; } return false; }
export function bends(S, q, i) {
  const R = RUNS.get(S); if (!R) return null; const x = q.x + (i ? 0.5 : -0.5) * q.w, d = R.front == null ? 1e9 : q.y - R.front; if (d < -9) return { gone: true }; if (d < 12) { const k = sm(12, -3, d), w = windAt(R, x, q.y); return { ax: lerp(0.05 * w * sin(R.clock * 27 + 3 * x), 0.1 * sin(R.clock * 23 + x), k), ay: lerp(w * (0.34 + 0.1 * sin(R.clock * 19 + x)), 1.42, k), fade: sm(-9, -2, d) }; }
  const key = q.n * 2 + i, on = blockOn(S, x, q.y); let p = R.posts.get(key); if (!p && on) R.posts.set(key, p = { on: true, at: R.t }); if (p && R.t < p.at - 0.05) { R.posts.delete(key); p = null; }
  if (p) { if (p.on !== on) { p.on = on; p.at = R.t; if (!on) burst(R, x, q.y, 26, 0.7); } const e = R.t - p.at; if (on) return e > lies.down ? { gone: true } : { ax: 0, ay: 1.45 * sm(0, lies.down, e) }; if (e < 1.6) return e < lies.up ? { ax: 0, ay: 1.45 * (1 - 1.12 * sin(e / lies.up * 1.5708)) } : { ax: 0.08 * exp(-3 * e) * sin(12 * e), ay: -0.17 * exp(-4.2 * (e - lies.up)) * cos(17 * (e - lies.up)) }; }
  const w = windAt(R, x, q.y); return w > 0.02 ? { ax: 0.05 * w * sin(R.clock * 27 + 3 * x), ay: w * (0.34 + 0.1 * sin(R.clock * 19 + x)) } : null;
}

const softSpot = () => once('spot', () => { const c = canvas(64, 64), q = c.getContext('2d'), f = q.createRadialGradient(32, 32, 0, 32, 32, 32); f.addColorStop(0, SHADE); f.addColorStop(0.45, SHADE); f.addColorStop(1, 'rgba(112,134,214,0)'); q.fillStyle = f; q.fillRect(0, 0, 64, 64); return c; });
const looks = G.blocks.map((b, i) => i % 5);
const BLOCK = { cell: 34, r: 7.5, foot: 0.64 };
const plainBlocks = (S, R, top, bottom) => (realSlab(SUN, SHEETS) ? [] : G.blocks.map((b, i) => ({ x: b.x, y: blockAt(S, b), r: b.r, look: looks[i] })).filter(b => b.y > top - 14 && b.y < bottom + 20 && !(R.front != null && b.y < R.front - 14)));
function sheet(g, S, R, top, bottom, sx, sy, u) {
  const q = S.world.loose; if (!q || R.since == null || R.since > 9 || R.front == null || top > TOP.snout + R.broke + 40) return null; if (R.sheet && R.sheet.n === R.n && R.sheet.top === top) return R.sheet.it; const it = realSlab(SUN, SHEETS); let out = null;
  if (it) {
    const own = [1, 2].map(i => openPictures(PICS).g[i]); if (!it.dressed(1) && own.every(Boolean)) it.dress(own, 1);
    const m = placed(g), d = m.a || 1, x0 = (-m.e / d - sx(0)) / u, a = top + (-m.f / d - sy(top)) / u, y0 = max(a - 10, R.born > 0.97 ? R.front - 40 : TOP.top - 8), w = g.canvas.width / d / u, h = min(a + g.canvas.height / d / u, TOP.snout + R.broke + 14) - y0, posts = []; if (h < 4) { R.sheet = { n: R.n, top, it: null }; return null; }
    for (const p of S.gates) if (p.y > y0 - 12 && p.y < y0 + h + 4) for (const i of [0, 1]) if (R.broke > 0.3) posts.push([p.x + (i ? 0.5 : -0.5) * p.w, p.y, min(R.broke, 10), 0.5]);
    out = it.draw(1, [x0, y0, w, h], u * d, { u: R.since, ran: R.broke, clock: R.clock, crack: [q.x, q.y], edge: topEdge, posts, blocks: [] });
  }
  R.sheet = { n: R.n, top, it: out }; return out;
}
function slab(g, S, R, top, bottom, sx, sy, u) {
  const W = S.world, still = W.go == null; if (top > snoutAt(S) + 30 || bottom < (still ? G.blocks[0].y - 40 : 900)) return null; if (R.slab && R.slab.n === R.n && R.slab.top === top) return R.slab.it; const it = realSlab(SUN, SHEETS); let out = null;
  if (it) {
    const own = [11, 12, 13].map(i => openPictures(PICS).g[i]); if (!it.dressed() && own.every(Boolean)) it.dress(own);
    const m = placed(g), d = m.a || 1, x0 = (-m.e / d - sx(0)) / u, y0 = max(top + (-m.f / d - sy(top)) / u, (R.front ?? -1e9) - 40), w = g.canvas.width / d / u, h = top + (-m.f / d - sy(top)) / u + g.canvas.height / d / u - y0, posts = [], blocks = [], c = R.crack ? R.crack[1] : 50; if (h < 4) { R.slab = { n: R.n, top, it: null }; return null; }
    for (const q of S.gates) if (q.y > y0 - 12 && q.y < y0 + h + 4) for (const i of [0, 1]) { const run = min(R.ran, 10); if (run > 0.3) posts.push([q.x + (i ? 0.5 : -0.5) * q.w, q.y, run, 0.5]); }
    G.blocks.forEach((b, i) => { const y = blockAt(S, b), go = still ? 0 : sm(0, 0.7, R.u - abs(b.x - c) / 420); if (y < y0 - 14 || y > y0 + h + 16) return; blocks.push({ i, x: b.x, y, r: b.r, up: go * 0.4 * sin(R.clock * 2.3 + 2 * i), lean: [go * 0.085 * sin(R.clock * 1.7 + 1.7 * i), go * 0.1 * sin(R.clock * 1.3 + 2.9 * i)], look: looks[i] }); });
    out = it.draw(0, [x0, y0, w, h], u * d, { u: still ? -1 : R.u, ran: R.ran || 0, clock: R.clock, crack: [c, G.go], edge, posts, blocks }); out.stood = blocks; slabPace(typeof performance !== 'undefined' ? performance.now() : 0);
  }
  R.slab = { n: R.n, top, it: out }; return out;
}
function ring(g, T, e, sx, sy, u) {
  if (!T || !(e > 0) || e > 0.42) return; const r = 150 * e, a = (1 - e / 0.42) ** 1.1; g.save(); g.translate(sx(T.x), sy(T.y)); g.scale(1, 0.92);
  const f = g.createRadialGradient(0, 0, max(0, (r - 15) * u), 0, 0, (r + 5) * u); f.addColorStop(0, 'rgba(92,112,196,0)'); f.addColorStop(0.4, `rgba(92,112,196,${0.09 * a})`); f.addColorStop(0.62, `rgba(92,112,196,${0.17 * a})`); f.addColorStop(0.78, `rgba(255,253,248,${0.26 * a})`); f.addColorStop(1, 'rgba(255,253,248,0)'); g.fillStyle = f; g.beginPath(); g.arc(0, 0, (r + 5) * u, 0, 7); g.fill(); g.restore();
}
function tears(g, L, e, on, a, sx, sy, u) {
  if (!(a > 0.02) || !(e > 0) || blind()) return; const D = new Path2D(), B = new Path2D(), wide = 0.55 + 0.75 * sm(0, 0.5, e);
  for (const P of L) { let n = P.findIndex(p => p[3] > e); if (n < 0) n = P.length; if (n < 2) continue; for (let i = 0; i < n; i++) D[i ? 'lineTo' : 'moveTo'](sx(P[i][0] - 0.5 * P[i][2] * wide), sy(P[i][1] + on - 0.45 * P[i][2] * wide)); for (let i = n - 1; i >= 0; i--) D.lineTo(sx(P[i][0] + 0.5 * P[i][2] * wide), sy(P[i][1] + on + 0.45 * P[i][2] * wide)); D.closePath(); for (let i = 0; i < n; i++) B[i ? 'lineTo' : 'moveTo'](sx(P[i][0] + 0.5 * P[i][2] * wide + 0.12), sy(P[i][1] + on + 0.5 * P[i][2] * wide + 0.2)); }
  g.globalAlpha = a; g.lineJoin = 'round'; g.strokeStyle = 'rgba(255,253,248,.9)'; g.lineWidth = 0.36 * u; g.stroke(B); g.fillStyle = 'rgba(52,70,146,.92)'; g.fill(D); g.globalAlpha = 1;
}
function crackLines(g, R, top, bottom, sx, sy, u) {
  if (!blind()) CRACKS.forEach((c, k) => {
    if (R.cracked[k] == null || c.end < top || c.y > bottom) return; const e = R.clock - R.cracked[k], to = c.y + 260 * e; if (e <= 0) return;
    const D = new Path2D(), B = new Path2D(); for (const P of c.L) { const n = P.findIndex(p => p[1] > to), Q = n < 0 ? P : P.slice(0, n); if (Q.length < 2) continue; Q.forEach(([x, y, w], i) => D[i ? 'lineTo' : 'moveTo'](sx(x - w), sy(y))); for (let i = Q.length - 1; i >= 0; i--) D.lineTo(sx(Q[i][0] + Q[i][2]), sy(Q[i][1] + 0.3)); D.closePath(); Q.forEach(([x, y, w], i) => B[i ? 'lineTo' : 'moveTo'](sx(x + w + 0.22), sy(y + 0.15))); }
    g.fillStyle = 'rgba(66,86,160,.82)'; g.fill(D); g.strokeStyle = 'rgba(255,253,248,.85)'; g.lineWidth = 0.34 * u; g.lineJoin = 'round'; g.stroke(B);
  });
}
const WARM = { slab: null, n: 0 };
const wallOf = A => { const s = A.s.wall; return s && s.im instanceof ArrayBuffer ? realWall(s.im) : null; };
function ready(A, R) {
  const it = wallOf(A); if (it) it.warm(R.clock + 1); if (WARM.n++ === 3) { streaks(); tongues(); for (let k = 0; k < 4; k++) if (A.s['tree' + k]) shadeOf('tree' + k, A.s['tree' + k].im); }
  if (WARM.n > 6) { const it = realSlab(SUN, SHEETS); if (it && WARM.slab !== it) { WARM.slab = it; it.draw(1, [0, 60, 100, 90], 0.4, { u: 1, ran: 10, clock: 1, crack: [70, 105], edge: topEdge, posts: [], blocks: [] }); it.draw(0, [0, 1000, 100, 180], 0.4, { u: 1, ran: 40, clock: 1, crack: [50, G.go], edge, posts: [], blocks: [{ x: 50, y: 1090, r: 8, up: 0, lean: [0, 0], look: 0 }] }); } }
}
export const ground = asWas(paintGround), air = asWas(paintAir);
function paintGround(g, S, o, top, bottom, sx, sy, u) {
  const R = runOf(S, o), A = openPictures(PICS), W = S.world; eyes(R, S, o, top, bottom);
  keep(() => {
    ready(A, R);
    if (R.front != null && R.front > 2440) {
      const seen = R.lain == null ? 0 : sm(0, 0.9, R.clock - R.lain), whole = R.front - 48, d = placed(g).d || 1, L = Object.entries(A.s).filter(([n, s]) => n.startsWith('end') && s.y < bottom && s.y + s.h > top).map(q => q[1]);
      const band = (y0, y1, a) => { if (a < 0.01 || y1 <= y0) return; g.save(); g.globalAlpha = a; g.beginPath(); g.rect(sx(-14), sy(y0), 130 * u, (y1 - y0) * u); g.clip(); for (const s of L) if (s.y < y1 && s.y + s.h > y0) { const a = Math.round(sy(s.y) * d) / d, b = Math.round(sy(s.y + s.h) * d) / d; g.drawImage(s.im, sx(s.x), a, s.w * u, b - a); } g.restore(); };
      if (seen > 0.99) band(top, bottom + 2, 1); else { band(top, whole, 1); for (let k = 0; k < 9; k++) band(whole + 4 * k, whole + 4 * k + 4, max(seen, 1 - (k + 1) / 10)); if (seen > 0) band(whole + 36, bottom + 2, seen); }
    }
    for (const b of plainBlocks(S, R, top, bottom)) { g.globalAlpha = 0.8; g.drawImage(softSpot(), sx(b.x - 1.0 * b.r), sy(b.y - 0.75 * b.r), 4 * b.r * u, 1.9 * b.r * u); g.globalAlpha = 1; }
    const Z = slab(g, S, R, top, bottom, sx, sy, u); if (Z && W.go == null) { const c = once('lie', () => { const c = canvas(64, 32), q = c.getContext('2d'); q.scale(1, 0.5); const f = q.createRadialGradient(32, 32, 0, 32, 32, 32); f.addColorStop(0, SHADE); f.addColorStop(0.72, SHADE); f.addColorStop(1, 'rgba(112,134,214,0)'); q.fillStyle = f; q.fillRect(0, 0, 64, 64); return c; }); g.globalAlpha = 0.62; for (const b of Z.stood) g.drawImage(c, sx(b.x - 0.9 * b.r), sy(b.y - 0.5 * b.r), 3.3 * b.r * u, 1.25 * b.r * u); g.globalAlpha = 1; } if (Z) { g.imageSmoothingQuality = 'high'; g.drawImage(Z.canvas, ...Z.field, sx(Z.box[0]), sy(Z.box[1]), Z.box[2] * u, Z.box[3] * u); }
    if (R.warn) tears(g, R.warn.L, R.clock - R.warn.at, 0, R.since == null ? 1 : 1 - sm(0.18, 0.42, R.since), sx, sy, u);
    const Y = Z ? null : sheet(g, S, R, top, bottom, sx, sy, u); ring(g, R.warn, R.warn ? R.clock - R.warn.at : -1, sx, sy, u); if (Y) { g.imageSmoothingQuality = 'high'; g.drawImage(Y.canvas, ...Y.field, sx(Y.box[0]), sy(Y.box[1]), Y.box[2] * u, Y.box[3] * u); }
    if (R.tear && top < TOP.snout + 60) tears(g, R.tear.L, R.since, R.broke, Y ? 1 - sm(7, 17, R.broke) : 1 - sm(14, 30, R.broke), sx, sy, u);
    crackLines(g, R, top, bottom, sx, sy, u);
    G.trees.forEach((q, i) => { if (q[1] < top - 12 || q[1] > bottom + 10 || (R.front != null && q[1] < R.front - 40 && q[1] > R.from + 4)) return; const s = A.s['tree' + q[3]]; if (s) putTree(g, shadeOf('tree' + q[3], s.im), q[3], q, treeAt(R, q, i), R, u, sx, sy, true); }); g.globalAlpha = 1;
    for (const b of R.lumps) { if (b.r < 0.7) continue; const q = sm(0, 16, b.z), r = b.r * (1 + 0.7 * q); g.globalAlpha = 0.72 * (1 - 0.82 * q); g.save(); g.translate(sx(b.x + SUN[0] * (b.z + 0.45 * b.r)), sy(b.y + SUN[1] * b.z)); g.transform(1, SUN[1] / SUN[0], 0, 1, 0, 0); g.drawImage(softSpot(), -1.9 * r * u, -0.95 * r * u, 3.8 * r * u, 1.9 * r * u); g.restore(); } g.globalAlpha = 1;
    for (const q of R.gusts) { const T = once('dim', () => { const c = canvas(128, 192), x = c.getContext('2d'); x.drawImage(tongues(), 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = 'rgb(104,128,214)'; x.fillRect(0, 0, 128, 192); return c; }); g.globalAlpha = 0.34; g.drawImage(T, sx(-10), sy(q.lead - 150 + 6), 128 * u, 160 * u); g.globalAlpha = 1; }
  }, null, []);
}

const rockItem = (g, A, R, r, i, u, sx, sy) => { const s = A.s['rock' + i]; if (s) { g.save(); g.translate(sx(r.x), sy(r.y)); leans(g, R, r.x, r.y); g.imageSmoothingQuality = 'high'; g.drawImage(s.im, s.x * u, s.y * u, s.w * u, s.h * u); g.restore(); } };
function rockUnder(g, A, R, r, i, u, sx, sy, e) {
  const s = A.s['rock' + i]; if (!s) return; const w = s.im.width >> 1, h = s.im.height >> 1, c = once('under' + i, () => canvas(w, h)), q = c.getContext('2d'); q.globalCompositeOperation = 'copy'; q.drawImage(s.im, 0, 0, w, h); q.globalCompositeOperation = 'destination-out';
  for (let k = 0; k < 26; k++) { const a = hash(k * 3.3 + i), y = (k + 0.5) / 26, p = clamp(e * 2.1 - 1.1 * y - 0.25 * a, 0, 1); if (p <= 0) continue; const R = (0.16 + 0.42 * p) * w, X = hash(k * 7.7 + i) * w, Y = y * h - 0.04 * h, m = q.createRadialGradient(X, Y, 0, X, Y, R), o = sm(0, 0.5, p); m.addColorStop(0, `rgba(0,0,0,${o})`); m.addColorStop(0.55, `rgba(0,0,0,${o * 0.8})`); m.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = m; q.fillRect(0, 0, w, h); }
  g.save(); g.translate(sx(r.x), sy(r.y)); leans(g, R, r.x, r.y); g.globalAlpha *= 1 - sm(0.75, 1, e); g.imageSmoothingQuality = 'high'; g.drawImage(c, s.x * u, s.y * u, s.w * u, s.h * u); g.restore();
}
export function things(S, o, u, sx, sy, top, bottom) {
  const R = runOf(S, o), A = openPictures(PICS), out = [], W = S.world, f = R.front, taken = f != null && (W.in || W.on || W.lost != null || W.leap && R.y < f + 8), low = y => (taken && y <= f + 0.5 ? min(y, R.y - 0.6) : y);
  G.trees.forEach((q, i) => { if (q[1] < top - 22 || q[1] > bottom + 36 || (f != null && q[1] < f - 40 && q[1] > R.from + 4)) return; const s = A.s['tree' + q[3]]; if (!s) return; const T = treeAt(R, q, i); out.push({ y: low(q[1]) + (T.snap != null && !(taken && q[1] <= f) ? 46 : 0), real: g => { const a = g.globalAlpha; g.imageSmoothingQuality = 'high'; putTree(g, s.im, q[3], q, T, R, u, sx, sy, false); g.globalAlpha = a; } }); });
  const Z = R.slab && R.slab.n === R.n ? R.slab.it : null; if (Z) Z.stood.forEach((b, k) => { const t = Z.tiles[k]; out.push({ y: low(b.y + 0.3 * b.r), real: g => { g.imageSmoothingQuality = 'high'; g.drawImage(Z.canvas, ...t.from, sx(t.box[0]), sy(t.box[1]), t.box[2] * u, t.box[3] * u); } }); });
  if (A.s.blocks) for (const b of plainBlocks(S, R, top, bottom)) { const im = A.s.blocks.im, c = im.height, w = BLOCK.cell * b.r / BLOCK.r; out.push({ y: low(b.y + 0.3 * b.r), real: g => { g.imageSmoothingQuality = 'high'; g.drawImage(im, b.look * c, 0, c, c, sx(b.x - w / 2), sy(b.y - w * BLOCK.foot), w * u, w * u); } }); }
  G.rocks.forEach((r, i) => { if (r.y > top - 4 && r.y < bottom + 60 && !(R.lain != null && R.clock - R.lain > 0.9)) out.push({ y: low(r.y), real: g => rockItem(g, A, R, r, i, u, sx, sy) }); });
  const under = (x, y, at) => { for (const q of G.trees) if (abs(q[0] - x) < 14 && y + 3 > q[1] && y < q[1] + 24) at = min(at, low(q[1]) - 0.01); return at; };
  for (const b of R.lumps) if (b.y - b.z < bottom + 40 && b.y > top - 8) { const s = A.s.lumps; if (!s) continue; if (b.z > 16) b.high = true; out.push({ y: b.high ? 1e6 : under(b.x, b.y, b.y + b.r * 0.4), real: g => { const c = s.im.width / LUMP.n, i = ((floor(b.turn / (2 * PI) * LUMP.n) % LUMP.n) + LUMP.n) % LUMP.n, [X, Y, k] = flies(R, b.x, b.y, b.z), q = LUMP.w * b.r / 4 * u * k, near = sm(1.16, 1.5, k), a = g.globalAlpha, put = (im, z) => g.drawImage(im, i * c * z, b.kind * c * z, c * z, c * z, sx(X) - q / 2, sy(Y - 0.5 * b.r * k) - q / 2, q, q); g.imageSmoothingQuality = 'high'; put(s.im, 1); if (near > 0.02) { g.globalAlpha = a * near; put(blurOf('lumps', s.im, LUMP.n), 0.5); g.globalAlpha = a; } } }); }
  if (R.left > 0) out.push({ y: R.y - 0.52, real: g => leftBehind(g, A, R, u, sx, sy, top, bottom) });
  const it = f == null || f < top - 24 || R.thin > 0.995 || R.born < 0.02 ? null : wallOf(A); if (it) it.flow.set(A.s.flow && A.s.flow.im); if (it) it.flow.warm(R.flow); if (it) out.push({ y: taken ? R.y - 0.5 : f, real: g => {
    const m = placed(g), d = m.a || 1, x0 = (-m.e / d - sx(0)) / u, w = g.canvas.width / d / u, y0 = top + (-m.f / d - sy(top)) / u, y1 = min(y0 + g.canvas.height / d / u, f + it.M.r1); if (y1 < y0 + 0.5) return;
    const C = it.draw(R.clock + 1, [x0, y0 - f, w, y1 - y0], u * d, [R.x, R.y - f - 2, 7.5, 0.35 * (1 - R.much)], R.thin, { much: max(R.much, sm(0.5, 0.95, R.born) * (1 - sm(0, 0.5, R.thin))), open: R.much, hole: [R.hx, R.hy, R.wide, R.wide * 1.05], slid: R.slid, t: R.flow, left: R.left, grow: 0.94 + 0.34 * sm(300, 2300, R.front) }, R.born, R.since == null ? 1e3 : f - TOP.top - 6 + 40 * sm(2, 6, R.since)); if (!C) return; const a = g.globalAlpha; g.globalAlpha = a * (C.see ?? 1); g.imageSmoothingQuality = 'high'; g.drawImage(C.canvas, ...C.from, sx(C.box[0]), sy(f + C.box[1]), C.box[2] * u, C.box[3] * u); if (C.over) { g.globalAlpha = a * C.over.a; const [x, y, w, h] = C.over.box; g.drawImage(C.over.im, sx(x), sy(f + y), w * u, h * u); } g.globalAlpha = a; pace(typeof performance !== 'undefined' ? performance.now() : 0);
    G.rocks.forEach((r, i) => { const e = (f - r.y) / 30; if (e > 0 && e < 1) rockUnder(g, A, R, r, i, u, sx, sy, e); });
  } });
  for (const q of out) q.real = asWas(q.real);
  return out;
}

const LIES = [109, 120, 102, 101, 141, 155, 131, 125, 115, 147];
function leftBehind(g, A, R, u, sx, sy, top, bottom) {
  const L = [0, 1, 2, 3].map(k => A.s['bed' + k]); if (!L.every(Boolean)) return; if (R.bed == null) R.bed = LIES[clamp(floor(R.x / 10), 0, 9)];
  const d = placed(g).d || 1, y0 = R.y - R.bed, end = R.front - 30, at = y => Math.round(sy(y) * d) / d, band = (a, b, o) => { if (b <= a) return; g.save(); g.globalAlpha = o; g.beginPath(); g.rect(sx(-14), sy(a), 130 * u, (b - a) * u); g.clip(); for (const s of L) if (y0 + s.y < b && y0 + s.y + s.h > a) { const p = at(y0 + s.y), q = at(y0 + s.y + s.h); g.drawImage(s.im, sx(s.x), p, s.w * u, q - p); } g.restore(); };
  g.imageSmoothingQuality = 'high'; band(max(top, y0) - 1, min(bottom + 2, end), 1); for (let k = 0; k < 8; k++) if (end + 4 * k < bottom + 2) band(end + 4 * k, end + 4 * k + 4, 1 - (k + 1) / 9);
  G.rocks.forEach((r, i) => {
    const s = A.s['rock' + i]; if (!s || r.y > R.front - 34 || r.y < top - 4 || r.y > bottom + 60) return; const w = s.im.width, h = s.im.height, c = once('foot' + i, () => { const c = canvas(w, h), q = c.getContext('2d'); q.drawImage(s.im, 0, 0); q.globalCompositeOperation = 'destination-out'; for (let k = 0; k < 40; k++) { q.beginPath(); q.ellipse(w * (k + hash(k + i)) / 40, h * (1.0 - 0.05 * hash(k * 3.7 + i)), w * (0.03 + 0.05 * hash(k * 1.9)), h * (0.05 + 0.09 * hash(k * 5.1 + i)), 0, 0, 7); q.fill(); } return c; });
    g.drawImage(c, sx(r.x + s.x), sy(r.y + s.y), s.w * u, s.h * u);
  });
}

function paintAir(g, S, o, u, sx, sy, top, bottom, under = false) {
  if (under) return; const R = runOf(S, o), I = soft(), A = openPictures(PICS), P = A.s.puffs; if (!I) return;
  keep(() => {
    if (P) { const c = P.im.width / PUFF.n; g.imageSmoothingQuality = 'high'; for (const b of R.puffs) { const e = R.clock - b.at; if (e < 0) continue; const p = e / b.life, q = (1 - exp(-1.7 * e)) / 1.7, x = b.x + b.vx * q, y = b.y + b.vy * q + b.on * e, z = max(0, b.z + (b.fall ? b.up * e - 0.5 * b.fall * e * e : b.up * q)), [X, Y, near] = flies(R, x, y, z), r = near * b.r * (0.45 + b.grow * (1 - exp(-3 * e))); if (Y < top - r || Y > bottom + r) continue; const d = hypot(X - R.x, Y - R.y + 2), k = sm(r * 0.3, r * 0.9 + 3, d); g.globalAlpha = b.a * sm(0, 0.08, p) * (1 - p) ** 1.3 * (0.25 + 0.75 * k) * max(0, leaving(R, b)); g.drawImage(P.im, b.i * c, 0, c, c, sx(X) - r * u, sy(Y) - r * u, 2 * r * u, 2 * r * u); } g.globalAlpha = 1; }
    const dots = [], wood = [];
    for (const b of R.bits) { const e = R.clock - b.at; if (e < 0) continue; const [x, y, z, p] = bitAt(b, R.clock); if (p >= 1) continue; const Y = y - z; if (b.wood && Y < (R.front ?? -1e9) - 4) continue; if (Y < top - 8 || Y > bottom + 8) continue; if (b.dot) { (b.wood ? wood : dots).push([x, Y, b.r * (1 - 0.6 * p) * max(0, leaving(R, b))]); continue; } const r = b.r * (0.35 + 0.65 * sm(0, 0.12, e)) * (1 + 1.4 * p); g.globalAlpha = 0.85 * (1 - p) * sm(0, 0.05, e) * max(0, leaving(R, b)); g.drawImage(I, sx(x) - r * u, sy(Y) - r * u, 2 * r * u, 2 * r * u); }
    g.globalAlpha = 1; for (const [L, color] of [[dots, '#fffdfa'], [wood, '#5a3d2a']]) if (L.length) { g.fillStyle = color; g.beginPath(); for (const [x, y, r] of L) { g.moveTo(sx(x) + r * u, sy(y)); g.arc(sx(x), sy(y), r * u, 0, 7); } g.fill(); }
    if (!blind()) for (const q of R.gusts) {
      const c = once('sheet', () => canvas(256, 320)), x = c.getContext('2d'), T = streaks(), e = R.clock - q.at; x.globalCompositeOperation = 'copy'; x.drawImage(tongues(), 0, 0, 256, 320); x.globalCompositeOperation = 'source-in'; const s = x.createPattern(T, 'repeat'); s.setTransform(new DOMMatrix().translate(0, (e * 90) % 512).scale(2)); x.fillStyle = s; x.fillRect(0, 0, 256, 320);
      const near = sm(-60, 60, q.lead - R.y); g.globalAlpha = 0.95 - 0.25 * near; g.drawImage(c, sx(-10), sy(q.lead - 150), 128 * u, 160 * u); g.globalAlpha = 1;
    }
    dim(g, S, R); asks(g, S, R, u, sx, sy);
  }, null, []);
}

export function camera(S, o) {
  const y = S.started ? o.y : 0, t = S.ended && o.stop ? o.stop.t : 0, on = S.world.lost == null ? 0.13 * (1 - exp(-t / 0.32)) * (1 - 0.6 * sm(0.9, 3, t)) : 0, far = sm(14, 100, y), q = S.world.loose, wide = q ? sm(0, 0.9, S.time - q.at) * (1 - sm(2.6, 5.5, S.time - q.at)) : 0, left = S.world.lost != null, back = S.ended ? sm(left ? 0.1 : 0.7, 3.4, t) : 0; return left ? { z: 1 - 0.1 * far, at: 0.31 * far - 0.5 * back } : { z: 1 - 0.1 * far - 0.07 * wide - 0.09 * back, at: 0.31 * far + 0.05 * wide - on + 0.14 * back };
}
export const falls = () => SUN;
export const shadow = () => 'rgba(78,104,196,.58)';
export const height = () => 0, aloft = () => 0, up = () => 0;

function dim(g, S, R) {
  const W = S.world, want = W.in ? 0.4 + 0.75 * (1 - W.in.up) : W.lost != null ? 0.9 * (1 - sm(0.5, 2.4, R.t - W.lost)) : 0; R.dim = (R.dim || 0) + (want - (R.dim || 0)) * min(1, 5 * R.dt); if (R.dim < 0.01) return;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const w = g.canvas.width, h = g.canvas.height, q = g.createRadialGradient(w / 2, h * 0.42, 0.1 * h, w / 2, h * 0.42, 0.62 * h); q.addColorStop(0, `rgba(46,66,140,${0.16 * R.dim})`); q.addColorStop(0.5, `rgba(40,58,126,${0.5 * R.dim})`); q.addColorStop(1, `rgba(24,36,88,${0.92 * R.dim})`); g.fillStyle = q; g.fillRect(0, 0, w, h); g.restore();
}
function asks(g, S, R, u, sx, sy) {
  const W = S.world, up = upAt(S), want = up == null || !S.hand ? 0 : 1; R.asks = (R.asks || 0) + (want - (R.asks || 0)) * min(1, 9 * R.dt); if (up != null) R.up = up; if (R.asks < 0.02 || !S.hand) return;
  const beat = exp(-9 * (R.clock - R.hit)), q = W.in || want ? R.up : 1, low = sm(0.34, 0.12, q), d = placed(g), wide = g.canvas.width / (d.a || 1), left = -d.e / (d.a || 1), x = sx(R.x), y = sy(R.y - 4), r = (10.5 + 0.8 * beat) * u; g.save(); g.globalAlpha = R.asks; g.lineCap = 'round';
  g.lineWidth = 1.7 * u; g.strokeStyle = 'rgba(26,40,96,.42)'; g.beginPath(); g.arc(x, y, r, 0, 2 * PI); g.stroke(); g.lineWidth = (1.2 + 0.5 * low * (0.5 + 0.5 * sin(R.clock * 16))) * u; g.strokeStyle = `rgb(255,${Math.round(255 - 118 * low)},${Math.round(255 - 150 * low)})`; g.beginPath(); g.arc(x, y, r, PI / 2 - PI * q, PI / 2 + PI * q); if (q > 0.01) g.stroke();
  const size = (6.4 + 0.7 * beat + 0.35 * sin(R.clock * 14)) * u; g.font = `700 ${size.toFixed(1)}px Jost, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; const half = g.measureText('Tap fast!').width / 2 + 2 * u, X = clamp(x, left + half, left + wide - half); g.lineWidth = 1.5 * u; g.strokeStyle = 'rgba(26,40,96,.85)'; g.strokeText('Tap fast!', X, y + 18 * u); g.fillStyle = '#fff'; g.fillText('Tap fast!', X, y + 18 * u); g.restore();
}
const BOX = [-26, -34, 52, 56];
export function shown(g, u, S, draw) {
  const R = RUNS.get(S), m = placed(g); if (!R || R.level > 1.35 || blind()) return draw(g); if (R.level < 0.02) return;
  const k = hypot(m.a, m.b) * u, w = ceil(BOX[2] * k), h = ceil(BOX[3] * k); if (!(w > 4 && w < 3000)) return draw(g); const c = once('her', () => canvas(4, 4)); if (c.width < w || c.height < h) { c.width = w; c.height = h; }
  const q = c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, c.width, c.height); q.save(); q.setTransform(k / u, 0, 0, k / u, -BOX[0] * k, -BOX[1] * k); draw(q); q.restore();
  keep(() => { q.globalCompositeOperation = 'destination-out'; q.setTransform(k, 0, 0, k, -BOX[0] * k, -BOX[1] * k); const y = lerp(-9.5, 6.5, R.level); q.fillStyle = '#000'; q.fillRect(BOX[0], y + 1.6, BOX[2], 60); for (let i = 0; i < 17; i++) { const x = (i - 8) * 1.7, r = 1.5 + 0.7 * hash(i * 3.3), Y = y + 1.5 + 0.8 * sin(R.clock * (5 + 3 * hash(i)) + 9 * hash(i * 7.7)), f = q.createRadialGradient(x, Y, r * 0.45, x, Y, r); f.addColorStop(0, '#000'); f.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = f; q.beginPath(); q.arc(x, Y, r, 0, 7); q.fill(); } }, null, []);
  g.drawImage(c, 0, 0, w, h, BOX[0] * u, BOX[1] * u, w / k * u, h / k * u);
}
