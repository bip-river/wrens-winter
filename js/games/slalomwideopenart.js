import { keep } from './slalompalette.js';
import { snowGlints } from './slalomglints.js';
import { HORSES, play, want } from '../core/sfx.js';
import { turn } from '../core/turn.js';
import { lean } from './slalomdepth.js';
import { openPictures } from './slalompictures.js';
import { bell } from './slalomsong.js';
import { PICS, LAY as G } from './slalomwideopenlay.js';
import { WALLS, driftAt } from './slalomwideopen.js';
import { DAY, deepSnow } from './slalomlongwaysnow.js';

let Q = null, coming = null;
export const herdHere = () => coming ||= Promise.all([import('./slalomhorses.js'), import('./slalomhorsebody.js'), import('./slalomhorseshow.js'), import('./slalomhorseplain.js')]).then(all => { Q = Object.assign({}, ...all); }, () => { coming = null; });

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const drawSpr = (g, s, u, k) => s && g.drawImage(s.im, s.x * k * u, s.y * k * u, s.w * k * u, s.h * k * u);
const snd = f => { try { f(); } catch {  } };
const SHADE = '#8fa3da', PRINT = '#93a9dd', SUN = G.sun, FAR = 15;
export const SNOW = '#d6d8e9', snowAt = y => (y < 300 ? SNOW : '#f1f3fb');
const ridge = x => 304 - 0.62 * (x - 50) + 9 * Math.sin(x * 0.061 + 1.1) + 4.5 * Math.sin(x * 0.137 + 0.4) + 2 * Math.sin(x * 0.31);
export const sunAt = (x, y) => ss((y - ridge(x) + 9) / 18);
const DIM = [204, 217, 246], ENDS = 372;
const shade = () => (typeof document === 'undefined' ? null : once('mountain', () => keep(() => {
  const c = canvas(124, ENDS + 400), q = c.getContext('2d'), I = q.createImageData(c.width, c.height);
  for (let j = 0, o = 0; j < c.height; j++) for (let i = 0; i < c.width; i++, o += 4) { const k = sunAt(i - 11.5, j - 399.5); for (let n = 0; n < 3; n++) I.data[o + n] = lerp(DIM[n], 255, k); I.data[o + 3] = 255; }
  q.putImageData(I, 0, 0); return c;
}, null, [])));
const deepAt = y => ss((y - G.deep[0]) / 30) * ss((G.deep[1] + 40 - y) / 30);

const inDeep = (x, y) => y > G.deep[0] + 6 + 3 * Math.sin(x * 0.11) + 2 * Math.sin(x * 0.27 + 1) && y < G.deep[1] - 3 + 2 * Math.sin(x * 0.17) + Math.sin(x * 0.41), SNOWS = deepSnow({ ...DAY, where: inDeep });
export const ownPowder = true, leafy = S => inDeep(S.x, S.y);

const MADE = new Map(), once = (key, f) => { let v = MADE.get(key); if (v === undefined) MADE.set(key, v = f()); return v; };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const soft = name => (typeof document === 'undefined' ? null : once(name, () => keep(() => {
  const c = canvas(64, 64), q = c.getContext('2d'), [r, g, b] = { snow: [255, 252, 246], shade: [143, 163, 218], smoke: [226, 230, 244], breath: [246, 249, 255] }[name], f = q.createRadialGradient(32, 32, 0, 32, 32, 32);
  f.addColorStop(0, `rgba(${r},${g},${b},.95)`); f.addColorStop(0.5, `rgba(${r},${g},${b},.5)`); f.addColorStop(1, `rgba(${r},${g},${b},0)`); q.fillStyle = f; q.fillRect(0, 0, 64, 64); return c;
}, null, [])));

const RUNS = new WeakMap();
function runOf(S, o) {
  let R = RUNS.get(S); if (!o) return R;
  const end = o.stop ? o.stop.t : 0, t = S.started ? (S.time || 0) + end : 0, now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0;
  if (!R || t < R.t - 0.05) {
    RUNS.set(S, R = { t, dt: 0, n: 0, seen: S.world.ev.length, bits: [], prints: [], herd: [], clock: 0 }); herdHere();
  }
  if (Q && !R.herd.length) { R.herd = [0, 1, 2].map(Q.newHorse); if (S.world.met) Q.placed(R.herd, S, { x: o.x, y: o.y, v: S.speed || 40 }); }
  const dt = S.started ? t - R.t : o.idle != null || o.live ? now - (R.now ?? now) : 0;
  if (t !== R.t || (dt > 0 && now !== R.now)) { R.dt = clamp(dt, 0, 0.05); R.t = t; R.n++; }
  R.clock += R.did === R.n ? 0 : 0; R.now = now; R.x = o.x + (o.stop ? o.stop.dx || 0 : 0); R.y = o.y + (o.stop ? o.stop.dy || 0 : 0); R.back = S.ended || !S.started ? 0 : o.back || 0;
  if (S.ended && R.end == null) R.end = t; else if (!S.ended) R.end = null;
  return see(S, R);
}
export const herdOf = S => (RUNS.get(S) || { herd: [] }).herd;
const bit = (R, b) => R.bits.push({ at: R.clock, ...b });
const puffs = (R, n, f) => { for (let j = 0; j < n; j++) bit(R, f(Math.random(), Math.random(), j)); };
function bitAt(b, t) { const e = t - b.at, dr = b.drag ?? 1.6, q = (1 - Math.exp(-dr * e)) / dr, gr = b.g ?? 16; return [b.x + b.vx * q, b.y + b.vy * q, Math.max(0, b.z + b.vz * e - 0.5 * gr * e * e), e / b.life]; }
const ring = (R, n, x, y, r, v, on = 0, by) => puffs(R, n, (h, h2) => { const a = TAU * h, q = v * (0.4 + 0.6 * h2); return { by, x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * 0.7, z: 0.3, vx: Math.cos(a) * q, vy: Math.sin(a) * q * 0.7 + on, vz: 4 + 12 * h2, r: 0.7 + 1.5 * h2, life: 0.5 + 0.5 * h, drag: 2.6 }; });

function see(S, R) {
  if (R.did === R.n) return R; R.did = R.n; if (S.started && !R.asked) { R.asked = 1; snd(() => turn(2).then(() => want(HORSES))); } R.clock += R.dt;
  const W = S.world, E = W.ev, t = R.t, H = R.herd;
  if (R.seen > E.length) R.seen = 0;
  for (; R.seen < E.length; R.seen++) {
    const [at, k, a, b, c] = E[R.seen]; if (at > t) break; if (t - at > 1.5) continue;
    if (k === 'hear') snd(() => play('snort1', { gain: 0.6, pan: -0.4, delay: 0.25 }));
    else if (k === 'off') snd(() => { play('neigh1', { gain: 0.9, pan: -0.45 }); });
    else if (k === 'comes' && H[a]) { H[a].glad = t; snd(() => { play('snort1', { gain: 0.55, rate: [0.94, 1.02, 1.1][a], pan: clamp((H[a].x - 50) / 60, -0.6, 0.6) }); [0, 2, 4].forEach((s, i) => bell(b * 2 - 2 + s, { vel: 0.34 + 0.04 * b, after: 0.05 + 0.09 * i, pan: (H[a].x - 50) / 90 })); if (b === 3) [7, 9].forEach((s, i) => bell(s, { vel: 0.36, after: 0.34 + 0.1 * i })); }); }
    else if (k === 'strays' && H[a]) snd(() => { play('snort2', { gain: 0.8, rate: 1.15, pan: clamp((H[a].x - 50) / 60, -0.6, 0.6) }); });
    else if (k === 'leap') snd(() => { play('silk', { gain: 0.9, rate: a === 2 ? 0.6 : 0.8, lp: 2400 }); (a === 2 ? [0, 4, 7, 9, 11, 14] : [0, 4, 7]).forEach((s, i) => bell(2 + s, { vel: (d1(E[R.seen][5]) ? 0.5 : 0.34) - 0.02 * i, after: 0.09 * i, pan: 0.2 * Math.sin(i * 2) })); if (a === 2) play('neigh2', { gain: 0.7, rate: 1.03, delay: 0.25, pan: 0.3 }); });
    else if (k === 'land') { const big = c === 2; ring(R, big ? 46 : c < 0 ? 16 : 26, a, b, 2.5, big ? 40 : 26, 22); snd(() => { play(big ? 'plunge2' : 'land', { gain: c < 0 ? 0.6 : 0.9, rate: 0.9 }); if (big) play('snowfall', { gain: 0.8, delay: 0.08 }); }); }
    else if (k === 'clip') { puffs(R, 24, (h, h2) => ({ x: a + (h - 0.5) * 9, y: b + 1, z: 4 + 2 * h2, vx: (h - 0.5) * 24, vy: 14 + 30 * h2, vz: 4 + 12 * h2, r: 0.7 + 1.2 * h2, life: 0.5 + 0.4 * h, g: 40 })); snd(() => { play('scrape', { gain: 0.8, rate: 1.2 }); play('plop1', { gain: 0.7, rate: 0.9 }); }); }
    else if (k === 'way') snd(() => bell(4, { vel: 0.22 }));
  }
  { const k = S.started ? sunAt(R.x, R.y) : 0; if (k > 0.5 && !R.sun) { R.sun = 1; if (R.y < ENDS + 20 && !(S.down > 0)) snd(() => [0, 2, 4, 7, 9, 11].forEach((s, i) => bell(s, { vel: 0.3 - 0.02 * i, after: 0.11 * i, pan: 0.1 * i - 0.25 }))); } }
  if (!Q) return R;
  if (R.dt > 0) {
    const on = R.on || (R.on = doing(R));
    Q.herdStep(H, S, { t: R.clock, dt: R.dt, x: R.x, y: R.y, vx: S.ended || S.down > 0 ? 0 : S.vx, v: S.ended ? 0 : S.down > 0 ? 0 : S.speed, end: R.end != null && !(S.down > 0) ? t - R.end : null, on });
    for (const w of H) { breathes(R, w); const q = w.sn || (w.sn = {}); Object.assign(q, { dt: R.dt, t: R.clock, x: w.x, y: w.y }); SNOWS.snowStep(q, { speed: w.v * 0.8 }, w.v > 2 && !w.fly && inDeep(w.x, w.y)); q.snow.wide = 1.15; q.snow.falls.length = 0; }
    const drop = SNOWS.snowStep(R, S, inDeep(R.x, R.y) && !(S.air > 0) && !(S.down > 0));
    R.snow.wide = 2.3;
    if (drop === 'in') snd(() => { play('plop2', { gain: 0.9, rate: 0.6, lp: 1300 }); play('swish', { gain: 0.9, rate: 0.55, lp: 1700 }); });
    if (R.bits.length > 420) R.bits.splice(0, R.bits.length - 420); R.bits = R.bits.filter(b => R.clock - b.at < b.life); if (R.prints.length > 900) R.prints.splice(0, R.prints.length - 900);
  } else if (!H[0].body.now[0] && !H[0].body.now[2]) Q.herdStep(H, S, { t: 0, dt: 0, x: R.x, y: R.y, v: 0, end: null, on: { step() {} } });
  return R;
}
const d1 = v => v === 1;
const doing = R => ({
  step(w, x, y, hind, v) {
    const deep = deepAt(y); R.prints.push([x, y - driftAt(x, y), w.a, 0]); if (deep > 0.5) R.prints.pop(); if (v < 4) { if (v > 1 || deep) bit(R, { by: w.i, x, y, z: 0.2, vx: 0, vy: 0, vz: 3, r: 0.5, life: 0.4 }); return; }
    const s = Math.sin(w.a), c = Math.cos(w.a), z0 = driftAt(x, y), k = clamp(w.v / 50, 0.3, 1.2);
    puffs(R, hind ? 3 + Math.round(5 * deep) : 1 + Math.round(4 * deep), (h, h2) => ({ by: w.i, x: x + (h - 0.5) * 1.6, y: y - z0 + (h2 - 0.5), z: 0.2, vx: s * w.v * 0.35 + (h - 0.5) * 16 * k, vy: c * w.v * (0.2 + 0.3 * h2), vz: (4 + 13 * h2) * k * (1 + 0.6 * deep), r: (0.45 + 0.75 * h2) * (1 + 0.7 * deep), life: 0.35 + 0.3 * h, drag: 2, g: 34 }));
    if (hind) puffs(R, 5, (h, h2) => ({ by: w.i, dot: 1, x: x + (h - 0.5), y: y - z0, z: 0.4, vx: s * w.v * 0.4 + (h - 0.5) * 30, vy: c * w.v * (0.1 + 0.45 * h2), vz: 10 + 24 * h2 * k, r: 0.12 + 0.2 * h, life: 0.55 + 0.25 * h2, drag: 0.7, g: 62 }));
    if (hind && w.mode !== 'away' && !(R.clock - w.beat < 0.3)) { w.beat = R.clock; snd(() => play('hoof' + (1 + (R.beat = ((R.beat || 0) + 1) % 3)), { gain: (0.34 + 0.16 * k) * (Math.abs(w.y - R.y) < 40 ? 1 : 0.5), rate: 0.94 + 0.05 * w.i + 0.05 * Math.random(), pan: clamp((w.x - R.x) / 45, -0.7, 0.7), lp: 3200 })); }
  },
  off(w) { ring(R, 10, w.x, w.y - driftAt(w.x, w.y), 1.5, 16, 8, w.i); },
  land(w) { ring(R, w.wall === 3 ? 26 : 16, w.x + Math.sin(w.a) * 3, w.y + 3, 2, 24, 26, w.i); snd(() => play('thud1', { gain: 0.5, rate: 0.8, pan: clamp((w.x - R.x) / 45, -0.7, 0.7), lp: 1400 })); },
  start(w) { puffs(R, 10, (h, h2) => ({ by: w.i, x: w.x + (h - 0.5) * 5, y: w.y - 2 * h2, z: 0.3, vx: (h - 0.5) * 20, vy: -10 * h2, vz: 6 + 12 * h2, r: 0.6 + 0.8 * h2, life: 0.5 + 0.3 * h, g: 30 })); },
});
function breathes(R, w) {
  const v = w.body.v || 0, every = v > 4 ? 0.52 : 2.3; w.air = (w.air ?? hash(w.i) * every) - R.dt; if (w.air > 0 || w.graze > 0.5) return; w.air = every * (0.85 + 0.3 * Math.random());
  const n = w.body.nose(), x = n[0] * w.k, y = n[1] * w.k * Q.FLAT, s = Math.sin(w.a), c = Math.cos(w.a);
  puffs(R, 4, (h, h2) => ({ breath: 1, x: x + (h - 0.5) * 0.6, y, z: n[2] * w.k + w.floor, vx: s * (w.v * 0.8 + 7) + (h - 0.5) * 4, vy: c * (w.v * 0.8 + 5 * h2), vz: 1.5 + 2 * h2, r: 0.5 + 0.6 * h2, life: v > 4 ? 0.45 : 1.1, drag: 2.4, g: -1.5 }));
}

const cell = (g, im, [x, y, w, h], [bx, by, bw, bh], X, Y, k) => { if (w > 0 && h > 0) g.drawImage(im, x, y, w, h, X + bx * k, Y + by * k, bw * k, bh * k); };
const seenX = (w, R) => w.x - R.back * w.v * Math.sin(w.a), seenY = (w, R) => w.y - R.back * w.v * Math.cos(w.a);
let DARK = null;
function drawHerd(R, S, A, g, u, top, bottom) {
  if (typeof document === 'undefined') return; const px = u * g.getTransform().a, at = R.n + ':' + px.toFixed(3) + ':' + top.toFixed(1); if (R.drew === at) return; R.drew = at; for (const w of R.herd) w.pic = null;
  if (!Q) return; const L = R.herd.filter(w => w.y > top - FAR && w.y - w.z < bottom + FAR && w.body.now[2]), clock = typeof performance === 'undefined' ? 0 : performance.now(); if (!L.length) { Q.pace(clock, false); return; }
  const H = A.s.horse && Q.theHorses(A.s.horse.im); if (!H) return;
  const out = H.draw(L.map(w => ({ body: w.body, k: w.k, z: 0, coat: Q.COATS[w.i], stout: 0.006 })), px, R.clock); L.forEach((w, i) => { w.pic = out[i]; });
  const c = DARK || (DARK = canvas(16, 16)), q = c.getContext('2d'); if (c.width !== H.canvas.width || c.height !== H.canvas.height) { c.width = H.canvas.width; c.height = H.canvas.height; }
  q.globalCompositeOperation = 'copy'; q.fillStyle = SHADE; q.drawImage(H.canvas, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillRect(0, 0, c.width, c.height); Q.pace(clock);
}
const horse = (g, w, R, sx, sy, u) => { const H = w.pic && Q.theHorses(), q = 1 + 0.011 * w.up, X = sx(seenX(w, R)), Y = sy(seenY(w, R) - w.floor + 1.3 * sunkIn(w)); if (H) cell(g, H.canvas, w.pic.it, w.pic.box, X, Y, w.k * u * q); else Q.drawPlain(g, w.body, Q.COATS[w.i], X, Y, w.k * u); };

const sunkIn = w => (w.sn && w.sn.snow ? w.sn.snow.q : 0);
function ploughs(g, w, R, sx, sy, u) {
  const q = sunkIn(w), I = soft('snow'); if (q < 0.03 || !I) return; const s = Math.sin(w.a), c = Math.cos(w.a), run = clamp(w.v / 30, 0, 1), X = seenX(w, R), Y = seenY(w, R) - w.floor + 1.3 * q;
  for (let j = 0; j < 11; j++) { const f = (j / 10 - 0.5) * 2, h = hash(j * 3.7 + w.i), x = X + s * f * 0.62 * w.k + c * (h - 0.5) * 2.2, y = Y + c * f * 0.62 * w.k * Q.FLAT + 0.5, up = run * (0.5 + 0.5 * f) * (1.2 + 0.9 * Math.sin(R.clock * (13 + 6 * h) + j * 2.1)), r = (1.0 + 0.5 * h + 0.5 * run) * q; g.globalAlpha = 0.92 * q; g.drawImage(I, sx(x) - 1.35 * r * u, sy(y - 0.35 * up) - r * u, 2.7 * r * u, 2 * r * u); }
  g.globalAlpha = 1;
}

export function ground(g, S, o, top, bottom, sx, sy, u) {
  const R = runOf(S, o), A = openPictures(PICS);
  snowGlints(g, A, R.now, sx, sy, u, Math.max(top, ENDS - 60), bottom);
  keep(() => {
    g.save(); for (const [c, dx, dy, a] of [['#ffffff', 0.12, 0.16, 0.75], [PRINT, 0, 0, 0.62]]) { g.fillStyle = c; g.globalAlpha = a; g.beginPath(); for (const [x, y, an] of R.prints) { if (y < top - 2 || y > bottom + 2) continue; const X = sx(x + dx), Y = sy(y + dy); g.moveTo(X + 0.44 * u * Math.cos(an), Y); g.ellipse(X, Y, 0.44 * u, 0.38 * u, -an, 0, TAU); } g.fill(); } g.restore();
    g.save(); for (const w of R.herd) if (w.sn) SNOWS.trenches(g, w.sn, sx, sy, u, top, bottom); SNOWS.trenches(g, R, sx, sy, u, top, bottom); g.restore();
    drawHerd(R, S, A, g, u, top, bottom);
    g.save(); g.globalCompositeOperation = 'darken'; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; const live = Q && Q.theHorses();
    for (const w of R.herd) { if (w.y < top - FAR || w.y > bottom + FAR) continue; const X = sx(seenX(w, R)), Y = sy(seenY(w, R) - w.floor); g.globalAlpha = (0.88 - 0.02 * w.up) * sunAt(w.x, w.y); if (w.pic && live) cell(g, DARK, w.pic.dark, w.pic.floor, X, Y, w.k * u); else Q.drawPlain(g, w.body, Q.COATS[w.i], X, Y, w.k * u, SUN, SHADE); }
    g.restore();
    const I = soft('shade'); g.save(); for (const b of R.bits) { if (b.dot || b.breath) continue; const [x, y, z, p] = bitAt(b, R.clock); if (p <= 0 || p >= 1 || z < 1 || y < top || y > bottom) continue; const r = b.r * (1.1 + p) * u; g.globalAlpha = 0.3 * (1 - p) * Math.min(1, z / 5); g.drawImage(I, sx(x + z * SUN[0] * 0.5) - r, sy(y + z * SUN[1] * 0.5) - 0.6 * r, 2 * r, 1.2 * r); } g.restore();
  }, null, []);
}

export function things(S, o, u, sx, sy, top, bottom, w, h) {
  const R = runOf(S, o), A = openPictures(PICS), out = [], live = !o.calm, t = R.now;
  for (const [x, y, name, k] of G.trees) {
    if (y < top - 3 || y > bottom + 44) continue; const sway = +name.slice(1) < 9 ? 0.008 : 0;
    const hit = S.down > 0 && S.fall && S.fall.o; out.push({ y: hit && Math.abs(hit.x - x) < 1 && Math.abs(hit.y - y) < 1 ? Math.min(y, o.y - 0.02) : y, real: g => { g.translate(sx(x), sy(y)); if (live && sway) { lean(g, sx(x), sy(y), w, h); g.transform(1, 0, sway * Math.sin(t * 1.0 + x * 0.3 + y * 0.05), 1, 0, 0); } drawSpr(g, A.s[name], u, k); } });
  }
  for (const w1 of R.herd) if (w1.y > top - FAR && w1.y - w1.z < bottom + FAR) out.push({ y: seenY(w1, R) + (w1.fly ? 2 : 0), real: g => keep(() => { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.save(); drawBits(g, R, w1.i, sx, sy, u, top, bottom); g.restore(); horse(g, w1, R, sx, sy, u); ploughs(g, w1, R, sx, sy, u); }, null, []) });
  if (!o.calm) SNOWS.snowThings(S, R, out, sx, sy, u, top, bottom);
  return out;
}

function drawBits(g, R, by, sx, sy, u, top, bottom) {
  const I = soft('snow'), B = soft('breath'); if (!I) return; const dots = [];
  for (const b of R.bits) {
    if (b.by !== by) continue; const [x, y, z, p] = bitAt(b, R.clock); if (p >= 1 || p <= 0) continue; const Y = y - z; if (Y < top - 5 || Y > bottom + 5) continue;
    if (b.dot) { if (z > 0.05 || p < 0.1) dots.push([x, Y, b.r * (1 - 0.6 * p)]); continue; }
    const e = R.clock - b.at, r = b.r * (0.35 + 0.65 * ss(e / 0.12)) * (1 + (b.breath ? 2.6 : 1.4) * p); g.globalAlpha = (b.breath ? 0.5 : 0.8) * (1 - p) * ss(e / 0.05); g.drawImage(b.breath ? B : I, sx(x) - r * u, sy(Y) - r * u, 2 * r * u, 2 * r * u);
  }
  g.globalAlpha = 1; if (dots.length) { g.fillStyle = '#fffdf8'; g.beginPath(); for (const [x, y, r] of dots) { g.moveTo(sx(x) + r * u, sy(y)); g.arc(sx(x), sy(y), r * u, 0, 7); } g.fill(); }
}
export function air(g, S, o, u, sx, sy, top, bottom, under = false) {
  if (under) return; const R = runOf(S, o);
  keep(() => {
    const I = soft('smoke'); if (I) for (const [i, [x, y, dx, z]] of G.smoke.entries()) { const X = x + dx, Y = y - z; if (Y < top - 5 || Y - 60 > bottom) continue; for (let j = 0; j < 16; j++) { const q = (R.now * 0.07 + j / 16 + i * 0.3) % 1, r = 1.1 + 6.4 * q, a = 0.55 * ss(q / 0.08) * (1 - q) ** 1.2; g.globalAlpha = a; g.drawImage(I, sx(X + 9 * q * q + 1.6 * Math.sin(q * 7 + R.now * 0.4 + i) * q) - r * u, sy(Y - 46 * q) - r * u, 2 * r * u, 2 * r * u); } }
    const N = soft('snow'); if (N) for (const w of WALLS) { if (w.y < top - 6 || w.y - 20 > bottom) continue; for (let j = 0; j < 12; j++) { const q = (R.now * 0.16 + hash(j * 3.1 + w.y)) % 1, x = w.a - 10 + 74 * hash(j * 7.7 + w.y) + 16 * q, r = 0.6 + 1.7 * q; g.globalAlpha = 0.5 * ss(q / 0.15) * (1 - q); g.drawImage(N, sx(x) - r * u, sy(w.y - w.h - 0.6 - 1.5 * q + 3 * q * q) - 0.6 * r * u, 2.6 * r * u, 1.2 * r * u); } }
    drawBits(g, R, undefined, sx, sy, u, top, bottom);
    const M = top < ENDS && shade(); if (M) { g.save(); g.globalCompositeOperation = 'multiply'; g.imageSmoothingEnabled = true; g.globalAlpha = 1; g.drawImage(M, sx(-12), sy(-400), sx(112) - sx(-12), sy(ENDS) - sy(-400)); g.restore(); }
    const rush = clamp((S.sling || 0) / 0.32, 0, 1) * (S.down > 0 || S.ended ? 0 : 1);
    if (rush > 0.08) { g.lineCap = 'round'; g.strokeStyle = '#ffffff'; const Y = R.y - (S.world.up || 0); for (let j = 0; j < 14; j++) { const h = hash(j * 4.3), c = (R.t * (2.2 + h) + h * 7) % 1, x = R.x + (j % 2 ? 1 : -1) * (4.5 + 12 * hash(j * 2.9)), y = Y + 32 - 80 * c, l = 5 + 9 * h; g.globalAlpha = 0.55 * rush * Math.sin(Math.PI * c); g.lineWidth = (0.18 + 0.26 * h) * u; g.beginPath(); g.moveTo(sx(x), sy(y)); g.lineTo(sx(x + (R.x - x) * 0.05), sy(y - l)); g.stroke(); } g.globalAlpha = 1; }
  }, null, []);
}

export const dress = (g, u, S) => { const R = RUNS.get(S), h = R && !(S.air > 0) && !(S.down > 0) ? SNOWS.lifted(R) : 0; if (h) g.translate(0, -h * u); };
export const height = S => (S.air > 0 ? S.world.up || 0 : 0);
export const carried = S => (S.air > 0 ? 0 : S.world.up || 0);
export const stands = S => !(S.air > 0);
export const shadow = S => `rgba(104,126,196,${(0.6 * (0.3 + 0.7 * sunAt(S.x, S.y))).toFixed(2)})`, cast = sunAt;
export const falls = () => SUN;
export const floor = S => (S.air > 0 ? driftAt(S.x, S.y) : 0);
export function view(S, o, tall) { const e = o.stop && !o.calm ? ss((o.stop.t - 0.4) / 1.9) : 0, Z = 0.81; return e > 0 ? { e, z: lerp(1, Z, e), top: S.finish + 84 - tall / Z } : null; }
export const lookUp = S => 0.8 * (S.world.eye || 0);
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
  const W = S.world; if (S.down > 0 || S.ended) return null; const ln = clamp(S.vx / 62, -0.95, 0.95), hump = (x, c, w) => Math.max(0, 1 - ((x - c) / w) ** 2);
  if (W.hop && S.air > 0) { const q = clamp(1 - S.air / W.hop.T, 0, 1), big = W.hop.i === 2 ? 1 : 0.75; if (W.hop.clip) return { as: 'clip', lift: 0.1, ln, trick: { tuck: 0.5 * hump(q, 0.4, 0.5), arms: 0.6 * hump(q, 0.5, 0.6) } };
    return { as: 'leap', lift: 0.35 * Math.sin(Math.PI * q), ln: ln * 0.7, trick: { ext: hump(q, 0.04, 0.2) + 0.7 * hump(q, 0.94, 0.2), tuck: big * hump(q, 0.44, 0.34), spread: 0.55 * hump(q, 0.5, 0.45) } }; }
  if (W.set > 0 && !(S.air > 0)) return { as: 'set', lift: 0, ln, trick: { absorb: 0.85 * ss((S.time - W.set) / 0.12) } };
  return null;
}
