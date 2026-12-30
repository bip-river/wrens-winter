import { keep } from './slalompalette.js';
import { loopAt, play } from '../core/sfx.js';
import { gateNow, postsOf, snowUp, topOf } from './slalomgates.js';
import { LAY as G, PICS } from './slalompolarlay.js';
import { openPictures } from './slalompictures.js';
import { water } from './slalompolarsea.js';
import { SLIDE, bareAt, deepIn, halfOf, leftAt, lipAt, rightAt, runsAt } from './slalompolar.js';
const { sin, cos, abs, min, max, hypot, floor, exp, atan2, PI } = Math, TAU = 2 * PI, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = sin(n * 127.1 + 311.7) * 43758.5453; return s - floor(s); }, snd = f => { try { f(); } catch {  } }, panAt = x => clamp((x - 50) / 60, -0.6, 0.6);
export const things = () => [];
export const SNOW = '#b9cbe9', snowAt = y => (y < G.mouth + 60 ? SNOW : y < G.ice - 60 ? '#f3f2fa' : '#d6e8ef');
const art = () => openPictures(PICS).s;
const lump = (g, A, sun, i, turn, X, Y, z) => { const s = A['lumps' + sun]; if (!s) return; const n = s.im.width / 12, k = ((floor(turn) % 12) + 12) % 12; g.drawImage(s.im, k * n, (i % 3) * n, n, n, X - z, Y - z, 2 * z, 2 * z); };
const puff = (g, A, sun, i, X, Y, z) => { const s = A['puffs' + sun]; if (!s) return; const n = s.im.width / 4; g.drawImage(s.im, (i & 3) * n, 0, n, n, X - z, Y - z, 2 * z, 2 * z); };

const RUNS = new WeakMap();
function runOf(S, o) {
  const t = (S.time || 0) + (o.stop ? o.stop.t : 0); let R = RUNS.get(S); if (!R || t < R.t - 0.05) RUNS.set(S, R = { t, dt: 0, n: 0, did: -1, seen: S.world.ev.length, bits: [], owe: {}, ear: {}, beds: [] });
  if (t !== R.t) { R.dt = clamp(t - R.t, 0, 0.05); R.t = t; R.n++; } R.d = t - (o.back || 0); R.x = o.x + (o.stop ? o.stop.dx || 0 : 0); R.y = o.y + (o.stop ? o.stop.dy || 0 : 0); return see(S, R);
}
const bits = (R, n, f) => { for (let j = 0; j < n; j++) R.bits.push({ at: R.d, i: floor(Math.random() * 4), ...f(Math.random(), Math.random(), j) }); };
const every = (R, key, rate, f) => { let n = (R.owe[key] || 0) + rate * R.dt; for (; n >= 1; n--) bits(R, 1, f); R.owe[key] = n; };
function bitAt(b, t) { const e = t - b.at, dr = b.drag ?? 1.6, q = (1 - exp(-dr * e)) / dr; return [b.x + b.vx * q, b.y + b.vy * q, max(0, b.z + b.vz * e - 0.5 * (b.g ?? 16) * e * e), e / b.life]; }
function see(S, R) {
  if (R.did === R.n) return R; R.did = R.n; const W = S.world, E = W.ev, v = S.speed || 0; if (R.seen > E.length) R.seen = 0;
  for (; R.seen < E.length; R.seen++) {
    const [at, k, a, b, c] = E[R.seen]; if (R.t - at > 1.2) continue;
    if (k === 'loose') {
      R.beds.push({ x: a + 2 * c, y: b, side: c, at, to: b, n: R.beds.length });
      bits(R, 40, (h, h2) => ({ x: a + c * (1 + 9 * h), y: b - 5 + 12 * h2, z: 0.4, vx: c * (6 + 30 * h2), vy: 90 + 80 * h, vz: 5 + 12 * h2, r: 0.35 + 1.1 * h * h2, life: 0.45 + 0.4 * h2, g: 26 }));
      bits(R, 12, (h, h2, j) => ({ puff: 1, x: a + c * (12 * h - 2), y: b - 6 + 14 * h2, z: 0.6, vx: c * 9 * h, vy: 70 + 60 * h2, vz: 3 + 5 * h, r: 3 + 3 * h, life: 0.7 + 0.5 * h2, g: 3, drag: 1.4 }));
      snd(() => { play('snowfall', { gain: 0.9, rate: 0.8, pan: panAt(a + 14 * c) }); play('plunge2', { gain: 0.4, rate: 0.7, pan: panAt(a + 14 * c) }); });
    }
    else if (k === 'hit' || k === 'brush') { const m = k === 'hit' ? 1.4 : 0.8, s = a > 50 ? -1 : 1; bits(R, 46 * m, (h, h2) => ({ x: a - s * 1.5, y: b + 3 * h, z: 0.6, vx: s * 44 * h2 * m, vy: v * (0.2 + 0.5 * h), vz: 5 + 14 * h * m, r: 0.25 + 1.1 * h * h2, life: 0.35 + 0.4 * h2, g: 34 })); snd(() => { play('scrape', { gain: 0.8, rate: 0.75, pan: panAt(a) }); if (k === 'hit') { play('rock1', { gain: 0.9, rate: 0.85, pan: panAt(a) }); play('body2', { gain: 0.7 }); } }); }
    else if (k === 'under' || k === 'ice' || k === 'scrape') { bits(R, 70, (h, h2) => ({ x: (k === 'scrape' ? R.x : a) + 7 * (h - 0.5), y: R.y + 4 * (h2 - 0.5), z: 0.6, vx: 60 * (h - 0.5), vy: 30 + 90 * h2, vz: 6 + 18 * h * h2, r: h2 > 0.6 ? 2 + 3 * h : 0.3 + 1.2 * h2, puff: h2 > 0.6, life: 0.5 + 0.6 * h, g: 24 })); snd(() => { play(k === 'under' ? 'plunge1' : k === 'ice' ? 'ice' : 'scrape', { gain: 0.9, rate: 0.8 }); play('body1', { gain: k === 'scrape' ? 0 : 0.7 }); }); }
    else if (k === 'leap') { bits(R, 44, (h, h2) => ({ x: a + (h - 0.5) * 5, y: b - 7 - 5 * h2, z: 0.3, vx: (h - 0.5) * 40, vy: v * (0.12 + 0.2 * h2), vz: 4 + 13 * h2, r: h2 > 0.55 ? 1.6 + 2 * h : 0.3 + 0.8 * h, puff: h2 > 0.55, life: 0.5 + 0.4 * h, g: 26 })); snd(() => { play('rush', { gain: 0.7, rate: 0.85, pan: panAt(a) }); play('snowfall', { gain: 0.5, rate: 1.1, pan: panAt(a) }); }); }
    else if (k === 'down' || k === 'past' || k === 'short' || k === 'lands') { const m = k === 'down' ? 1 : k === 'short' ? 0.4 : 1.4;
      bits(R, 96 * m, (h, h2) => { const s = h < 0.5 ? -1 : 1, q = Math.random(), fine = h2 < 0.45, puff = h2 > 0.74 && k !== 'short'; return { x: a + s * (0.8 + 1.6 * q), y: b + 2 * h2, z: 0.3, vx: s * (14 + 58 * q), vy: v * (0.45 + 0.6 * h2) - 26 * q, vz: 3 + (fine ? 12 : 8) * Math.random() * m, r: fine ? 0.15 + 0.2 * h : puff ? 1 + 1.5 * q : 0.25 + 0.9 * h * q, puff, dot: fine, faint: puff ? 0.6 : 1, life: 0.35 + 0.4 * q, g: 30, drag: puff ? 2.4 : 1.4 }; }); snd(() => { play('plunge1', { gain: 0.9, rate: k === 'down' ? 0.95 : 0.75, pan: panAt(a) }); if (k === 'short') { play('rock1', { gain: 0.9, rate: 0.85, pan: panAt(a) }); play('scrape', { gain: 0.8, rate: 0.7, pan: panAt(a) }); } }); }
    else if (k === 'burst' || k === 'buried') { const hw = k === 'burst' ? E[R.seen][5] : 8, m = hw / 12, y0 = b + (k === 'burst' ? 0 : 6);
      bits(R, 74 * m, (h, h2) => ({ x: a + (h - 0.5) * 1.9 * hw, y: y0 - 6 + 8 * h2, z: 1 + 8 * h2, vx: (h - 0.5) * 60, vy: 70 + 150 * h2, vz: 6 + 26 * Math.random(), r: 0.4 + 2.3 * h2 * Math.random(), life: 0.8 + 0.7 * Math.random(), g: 30, drag: 1 }));
      bits(R, 44 * m, (h, h2) => ({ puff: 1, quick: 1, x: a + (h - 0.5) * 1.75 * hw, y: y0 - 8 + 12 * h2, z: 1 + 6 * h2, vx: (h - 0.5) * 26, vy: 50 + 140 * h2, vz: 5 + 14 * Math.random(), r: 3.6 + 4 * Math.random(), life: 0.55 + 0.6 * Math.random(), g: 5, drag: 1.2 }));
      snd(() => { play('plunge1', { gain: 1, rate: 0.55, pan: panAt(a) }); play('snowfall', { gain: 1, rate: 0.6, pan: panAt(a) }); play('plunge2', { gain: 0.8, rate: 0.6, pan: panAt(a), delay: 0.08 }); }); }
    else if (k === 'plough') { bits(R, 90, (h, h2) => ({ x: a + (h - 0.5) * 7, y: b + 5 * h2, z: 0.6, vx: (h - 0.5) * 80, vy: v * (0.4 + 0.6 * h2), vz: 6 + 18 * h, r: h2 > 0.5 ? 2 + 3 * h : 0.4 + 1.3 * h, puff: h2 > 0.5, life: 0.5 + 0.6 * h, g: 24 })); snd(() => play('plunge2', { gain: 0.9, rate: 0.8, pan: panAt(a) })); }
    else if (k === 'gone') snd(() => play('rush', { gain: 0.8, rate: 1.05, pan: panAt(a) }));
    else if (k === 'through') snd(() => play('rush', { gain: 0.7, rate: 1.1 }));
  }
  if (R.dt > 0) { steady(S, R); posts(S, R); } R.bits = R.bits.filter(b => R.d - b.at < b.life); if (R.bits.length > 420) R.bits.splice(0, R.bits.length - 420); return R;
}
function steady(S, R) {
  const W = S.world, v = S.speed || 0, live = S.started && !S.ended && !(S.down > 0), hard = live ? clamp((S.turnA || 0) / 240, 0, 1) * ss(40, 110, v) : 0, side = -Math.sign(S.edgeV || S.vx || 1), ice = S.y > G.ice + 8, off = !!W.leap;
  if (hard > 0.12 && !off) every(R, 'edge', (ice ? 0.4 : 1.5) * v * hard, (h, h2) => ({ x: R.x + (h - 0.5) * 2, y: R.y - 1, z: 0.3, vx: Math.sign(S.vx || 1) * (6 + 46 * h * hard), vy: v * (0.35 + 0.3 * h2), vz: 4 + 12 * h2 * hard, r: h2 < 0.5 ? 0.16 + 0.18 * h : h2 < 0.72 ? 0.25 + 0.5 * h * hard : 1 + 1.7 * h * hard, life: 0.28 + 0.34 * h2, g: 34, dot: h2 < 0.5, puff: h2 >= 0.72, faint: h2 >= 0.72 ? 0.7 : 1 }));
  if (live && !off && v > 100) every(R, 'wake', (v - 90) * 0.4, (h, h2) => ({ x: R.x + (h - 0.5) * 2.4, y: R.y - 2, z: 0.2, vx: 10 * (h - 0.5), vy: v * 0.55, vz: 2 + 5 * h2, r: 0.9 + 1.2 * h, life: 0.4, g: 12, puff: 1, faint: 0.4 }));
  if (live && W.in_ > 0) { const d = 0.35 + 0.65 * W.in_; every(R, 'clog', 150 * d, (h, h2) => ({ on: 1, x: R.x + (h - 0.5) * 6.5, y: R.y + 1 + 3.5 * h2, z: 0.4, vx: (h - 0.5) * 46, vy: v * (0.75 + 0.35 * h2), vz: 7 + 15 * h2 * d, r: 0.3 + 1.0 * h * h2, life: 0.3 + 0.3 * h2, g: 34 })); every(R, 'clogs', 34 * d, (h, h2) => ({ on: 1, puff: 1, x: R.x + (h - 0.5) * 5, y: R.y + 1 + 4 * h2, z: 0.5, vx: (h - 0.5) * 26, vy: v * 0.85, vz: 5 + 8 * h2, r: 1.8 + 2.2 * h2, life: 0.35 + 0.3 * h, g: 8, faint: 0.85 })); }
  let near = 0; for (const q of W.slides) { const f = 1 - ss(0.5, 0.95, q.k); if (f <= 0) continue; const w = halfOf(q), out = ss(0, 0.3, S.time - q.at);
    every(R, 'front', 46 * f * out, (h, h2, j) => ({ puff: 1, x: runsAt(q, q.a - 5) + (h - 0.5) * 2.1 * w, y: q.a - 1 - 9 * h2 - 10 * (2 * h - 1) ** 2, z: 0.8 + 2 * h2, vx: 16 * (h - 0.5), vy: q.vf * f * (0.78 + 0.2 * h2), vz: 3 + 8 * Math.random(), r: 2.6 + 3.4 * Math.random(), life: 0.5 + 0.55 * Math.random(), g: 5, drag: 0.9 }));
    every(R, 'side', 16 * f * out, (h, h2) => ({ puff: 1, x: runsAt(q, lerp(q.b, q.a, h2)) + (h < 0.5 ? -1 : 1) * w * (0.8 + 0.3 * h2), y: lerp(q.b, q.a, h2), z: 0.6, vx: (h < 0.5 ? -8 : 8), vy: q.vt * f * 0.7, vz: 2 + 4 * h2, r: 2 + 2.4 * h2, life: 0.5 + 0.4 * h, g: 4, drag: 1.2, faint: 0.6 }));
    every(R, 'spill', 40 * f * out, (h, h2) => ({ x: q.x + (h - 0.5) * 1.9 * w, y: q.a - 2 - 8 * h2, z: 1.5, vx: 26 * (h - 0.5), vy: q.vf * f * (0.98 + 0.16 * h2), vz: 7 + 12 * h2, r: 0.3 + 0.9 * h * h2, life: 0.4 + 0.3 * h2, g: 30, drag: 0.5 }));
    const d = R.y > q.b && R.y < q.a ? 0 : min(abs(R.y - q.a), abs(R.y - q.b)); near = max(near, f * (1 - ss(0, 90, d))); R.pan = panAt(q.x); }
  snd(() => { const e = R.ear, say = (n, k, lp, tau) => { if (k > 0.01 || e[n]) loopAt(n, k, lp, tau); e[n] = k > 0.01; }; say('slide', 0.75 * near, 1700, 0.12); say('rush', off ? 0.5 : 0, 1500, 0.15); });
}

let AS = 0, SHEET = null, LIGHT = null; const WIDER = 40;
function light() {
  if (LIGHT) return LIGHT; const w = 2 * SUN.n + 2 * WIDER, h = 2 * SUN.m.length / SUN.n, c = document.createElement('canvas'), q = c.getContext('2d'); c.width = w; c.height = h; const D = q.createImageData(w, h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D.data[4 * (j * w + i) + 3] = 255 * sunAt(SUN.x + (i - WIDER + 0.5) * SUN.dx / 2 - SUN.dx / 2, SUN.y + (j + 0.5) * SUN.dy / 2 - SUN.dy / 2);
  q.putImageData(D, 0, 0); return (LIGHT = c);
}
function inLight(g, [x0, y0, x1, y1], sx, sy, draw, tall = true) {
  if (y1 <= y0) return; let lo = 1, hi = 0; for (let j = floor((y0 - SUN.y) / SUN.dy); j <= Math.ceil((y1 - SUN.y) / SUN.dy); j++) for (let i = floor((x0 - SUN.x) / SUN.dx); i <= Math.ceil((x1 - SUN.x) / SUN.dx); i++) { const k = sunAt(SUN.x + i * SUN.dx, SUN.y + j * SUN.dy); lo = min(lo, k); hi = max(hi, k); }
  AS = 0; draw(g); if (lo > 0.97) { if (tall) { AS = 2; draw(g); } AS = 1; draw(g); AS = 0; } if (lo > 0.97 || hi < 0.03) return;
  const T = g.getTransform(); if (!T || typeof document === 'undefined') return; const X0 = max(0, floor(T.a * sx(x0) + T.e)), Y0 = max(0, floor(T.d * sy(y0) + T.f)), X1 = min(g.canvas.width, Math.ceil(T.a * sx(x1) + T.e)), Y1 = min(g.canvas.height, Math.ceil(T.d * sy(y1) + T.f)), w = X1 - X0, h = Y1 - Y0; if (w < 2 || h < 2) return;
  if (!SHEET) SHEET = document.createElement('canvas'); if (SHEET.width < w || SHEET.height < h) { SHEET.width = max(SHEET.width, w); SHEET.height = max(SHEET.height, h); }
  const q = SHEET.getContext('2d'); q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, SHEET.width, SHEET.height); q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.setTransform(T.a, 0, 0, T.d, T.e - X0, T.f - Y0);
  if (tall) { AS = 2; draw(q); } AS = 1; draw(q); AS = 0; const L = light(), ex = SUN.x - SUN.dx / 2, ey = SUN.y - SUN.dy / 2, us = sx(1) - sx(0), vs = sy(1) - sy(0); q.globalAlpha = 1; q.globalCompositeOperation = 'destination-in';
  const a = clamp(floor((y0 - ey) / SUN.dy * 2) - 2, 0, L.height - 2), b = clamp(Math.ceil((y1 - ey) / SUN.dy * 2) + 2, a + 2, L.height); q.drawImage(L, 0, a, L.width, b - a, sx(ex - WIDER * SUN.dx / 2), sy(ey + a * SUN.dy / 2), L.width * SUN.dx / 2 * us, (b - a) * SUN.dy / 2 * vs); q.restore();
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(SHEET, 0, 0, w, h, X0, Y0, w, h); g.restore();
}
const BLUE = new WeakMap(), blue = im => { let c = BLUE.get(im); if (!c) { c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const q = c.getContext('2d'); q.drawImage(im, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#93a0c8'; q.fillRect(0, 0, c.width, c.height); BLUE.set(im, c); } return c; };
function lit(g, dim, sun, cut, to, sx, sy, u, alpha, flip = 1) {
  const [x, y, w, h] = to; if (h <= 0 || cut[3] <= 0 || alpha < 0.02) return; const im = AS === 2 ? blue(dim.im) : AS ? sun.im : dim.im, X = sx(x + (AS === 2 ? 1.5 : 0)), Y = sy(y + (AS === 2 ? 0.7 : 0)), W = w * u, H = h * u; g.globalAlpha = alpha * (AS === 2 ? 0.5 : 1);
  if (flip > 0) g.drawImage(im, ...cut, X, Y, W, H); else { g.save(); g.translate(X + W, Y); g.scale(-1, 1); g.drawImage(im, ...cut, 0, 0, W, H); g.restore(); }
}
function crown(g, b, t, sx, sy, u) {
  const open = ss(0, 0.13, t), N = 14, at = f => { const x = b.x + b.side * (17 * f - 4), n = hash(floor(f * N + 0.5) * 3.7 + b.y); return [x, b.y - 9 + 9 * f * f + 1.5 * (n - 0.5) + 1.2 * sin(f * 9 + b.y)]; }, far = floor(N * open); if (far < 1) return;
  const sun = sunAt(b.x, b.y), line = (dy, w, c) => { g.beginPath(); for (let i = 0; i <= far; i++) { const [x, y] = at(i / N); g[i ? 'lineTo' : 'moveTo'](sx(x), sy(y + dy)); } g.lineWidth = w * u; g.strokeStyle = c; g.stroke(); };
  g.lineCap = g.lineJoin = 'round'; g.globalAlpha = 1; line(0.75, 1.1, `rgba(62,88,150,${0.34 + 0.12 * sun})`); line(0.3, 0.42, 'rgba(38,58,118,.62)'); line(-0.12, 0.3, sun > 0.5 ? 'rgba(255,253,248,.95)' : 'rgba(214,228,250,.85)');
}
function bed(g, A, b, R, sx, sy, u, top, bottom) {
  const L = 96, w = 27, y0 = b.y - 7, from = max(y0, top - 4), to = min(b.to, bottom + 4), t = R.d - b.at; if (y0 > bottom || b.to < top) return;
  if (!A.bed0 || !A.bed1 || to <= from) return; const T = g.getTransform(), s0 = sy(0), s1 = sy(1) - s0, snap = p => ((Math.round(T.f + T.d * (s1 * p + s0)) - T.f) / T.d - s0) / s1, H = A.bed0.im.height, e = min(b.end, b.to), first = y0 + 2 * floor((from - y0) / 2), at = y => runsAt(b, y) + 1.7 * sin(y * 0.037 + b.y) + 0.6 * sin(y * 0.113 + b.n * 2); let was = snap(first);
  for (let p = first + 2; was < to - 0.01; p += 2) {
    const q = min(snap(p), to), m = p - 1, v = ((was - y0) % L + L) % L; if (q <= was) { if (p > to + 3) break; continue; } const k = 0.8 * ss(y0, y0 + 16, m) * (1 - ss(e - 46, e - 2, m)), W = w * (0.8 + 0.2 * ss(y0, y0 + 40, m)) * (1 + 0.08 * sin(m * 0.052 + b.y) + 0.015 * sin(m * 0.131 + b.n)), X = at(m), k2 = at(m + 0.5) - at(m - 0.5);
    g.save(); g.transform(1, 0, k2, 1, -k2 * sy(m), 0); lit(g, A.bed0, A.bed1, [0, min(v / L * H, H - max(0.5, (q - was) / L * H)), A.bed0.im.width, max(0.5, (q - was) / L * H)], [X - W / 2, was, W, q - was], sx, sy, u, k, b.n & 1 ? -1 : 1); g.restore(); was = q;
  }
  g.globalAlpha = 1;
}
function slide(g, A, q, R, sx, sy, u, top, bottom) {
  if (!A.flow0 || !A.flow1) return; const f = 1, t = R.d - q.at, h = halfOf(q), long = q.a - q.b, FW = A.flow0.im.width / 8, FH = A.flow0.im.height / 3, px = FH / 72, out = ss(0.02, 0.22, t), w = 34 * h / 12.2 * (0.55 + 0.45 * out), STEP = 34; if (t < 0) return;
  const T = g.getTransform(), s0 = sy(0), s1 = sy(1) - s0, snap = p => ((Math.round(T.f + T.d * (s1 * p + s0)) - T.f) / T.d - s0) / s1;
  const n = Math.ceil(max(0, long - 50) / STEP); for (let i = n; i >= 0; i--) {
    const k = (floor(q.ph || 0) + i * 11 + 240) % 24, foot = q.a + 8 - i * STEP, up = 72, y = foot - up; if (y > bottom || foot < top) continue;
    const X = (k % 8) * FW, Y = floor(k / 8) * FH, a = f * out, flip = i & 1 ? -1 : 1, one = (v0, v1, k) => {
      const p = y + v0, m = y + (v0 + v1) / 2, wide = w * lerp(0.66, 1, ss(-4, 66, m - q.b)) * (1 + 0.08 * sin(m * 0.045 + q.at * 5) + 0.015 * sin(m * 0.117 + q.at * 11)), way = runsAt(q, m) + 1.1 * sin(m * 0.061 + q.at * 9) + 0.5 * sin(m * 0.19 + q.at), k2 = runsAt(q, m + 0.5) - runsAt(q, m - 0.5) + 0.0671 * Math.cos(m * 0.061 + q.at * 9) + 0.095 * Math.cos(m * 0.19 + q.at);
      g.save(); g.transform(1, 0, k2, 1, -k2 * sy(m), 0); lit(g, A.flow0, A.flow1, [X, Y + max(0, v0) * px, FW, (min(up, v1) - max(0, v0)) * px], [way - wide / 2, p, wide, v1 - v0], sx, sy, u, a * k * lerp(ss(-10, 6, m - q.b), 1, ss(0.15, 0.6, t)), flip); g.restore(); };
    const lay = (v0, v1, k) => { if (y + v1 < top || y + v0 > bottom) return; let was = snap(y + v0) - y; for (let v = v0, by = AS === 2 ? 2 : 1; v < v1 - 0.01; v += by) { const to = snap(y + Math.min(v1, v + by)) - y; if (to > was) one(was, to, k); was = to; } };
    if (i) { const v = 50; lay(0, v, 1); for (let j = 0; j < 7; j++) lay(v + 2 * j, v + 2 * j + 2, 1 - (j + 0.5) / 7); } else lay(0, up, 1);
  }
  g.globalAlpha = 1;
}
function troughs(g, S, A, R, sx, sy, u, top, bottom) {
  for (const t of S.world.troughs || []) {
    const f = t.f, now = S.fall === f && S.down > 0, y1 = min(f.y + f.dist, now ? R.y : 1e9), at = y => f.x + f.dx * (y - f.y) + 0.5 * sin(y * 0.31 + f.x), wide = y => (1.5 + 0.7 * hash(floor(y / 1.7) + f.x) + 0.5 * sin(y * 0.23 + f.y)) * ss(f.y - 1, f.y + 4, y) * ss(f.y + f.dist + 2.5, f.y + f.dist - 4, y); if (y1 - f.y < 1 || f.y > bottom || y1 < top) continue;
    for (const [a, b] of G.leap ? [[f.y, min(y1, lipAt(f.x))], [max(f.y, lipAt(f.x) + G.leap.rock), y1]] : [[f.y, y1]]) {
      if (b - a < 1) continue; const P = []; for (let y = a; y < b; y += 0.9) P.push(y); P.push(b); const sun = sunAt(at((a + b) / 2), (a + b) / 2), edge = (s, o) => P.forEach((y, i) => g[i ? 'lineTo' : 'moveTo'](sx(at(y) + s * wide(y) + o), sy(y))), line = (s, o, w, c) => { g.beginPath(); edge(s, o); g.lineWidth = w * u; g.strokeStyle = c; g.stroke(); };
      g.globalAlpha = 1; g.lineCap = g.lineJoin = 'round'; g.beginPath(); edge(-1, 0); for (let i = P.length - 1; i >= 0; i--) g.lineTo(sx(at(P[i]) + wide(P[i])), sy(P[i])); g.closePath(); g.fillStyle = sun > 0.5 ? 'rgba(170,178,208,.42)' : 'rgba(92,120,178,.24)'; g.fill();
      line(-1, 0.25, 0.7, sun > 0.5 ? 'rgba(128,142,192,.5)' : 'rgba(70,98,160,.34)'); line(1, 0.05, 0.35, sun > 0.5 ? 'rgba(255,253,248,.95)' : 'rgba(208,224,248,.7)'); line(-1, -0.3, 0.3, sun > 0.5 ? 'rgba(255,253,248,.7)' : 'rgba(198,216,244,.55)');
      for (let y = Math.ceil(a / 1.3); y * 1.3 < b; y++) { const h = hash(y * 3.1 + f.x), h2 = hash(y * 7.7 + f.y); if (h > 0.62) continue; const s = h2 > 0.5 ? 1 : -1, Y = y * 1.3; lump(g, A, sun > 0.5 ? 1 : 0, y, 12 * h, sx(at(Y) + s * (wide(Y) + 0.3 + 1.6 * h * h2)), sy(Y), (0.25 + 0.65 * h2 * h) * u); }
    }
  }
  g.globalAlpha = 1;
}
const LIFT = 40, TALL = 68, WIDTH = 124, X0 = -12, MID = 50, HALF = 20, KEEP = 13, INTO = 9, ENDS = new WeakMap();
function endAt(A, i, h, side, at) {
  let K = ENDS.get(h); if (!K) ENDS.set(h, K = {}); if (K[side]) return K[side]; const dim = A['dim' + i].im, sun = A['lit' + i].im, p = dim.width / WIDTH, w = KEEP + INTO, y = G.drifts[i].y - LIFT, cut = [((side < 0 ? MID - HALF - KEEP : MID + HALF - INTO) - X0) * p, 0, w * p, dim.height];
  const make = (W, H) => { const c = document.createElement('canvas'); c.width = Math.round(W); c.height = Math.round(H); return [c, c.getContext('2d')]; }, [c, q] = make(w * p, dim.height), [k, kq] = make(w * p, dim.height), [m, mq] = make(w, TALL);
  for (let v = 0; v < TALL; v += 2) for (let o = 0; o < w; o += 2) { mq.fillStyle = `rgba(0,0,0,${sunAt(at + o + 1, y + v + 1)})`; mq.fillRect(o, v, 2, 2); }
  kq.drawImage(sun, ...cut, 0, 0, k.width, k.height); kq.globalCompositeOperation = 'destination-in'; kq.imageSmoothingQuality = 'high'; kq.drawImage(m, 0, 0, k.width, k.height); q.drawImage(dim, ...cut, 0, 0, c.width, c.height); q.globalCompositeOperation = 'source-atop'; q.drawImage(k, 0, 0); q.globalCompositeOperation = 'destination-in';
  const f = q.createLinearGradient(0, 0, c.width, 0); for (const [t, v] of side < 0 ? [[0, 0], [7 / w, 1], [(w - 6) / w, 1], [1, 0]] : [[0, 0], [6 / w, 1], [(w - 7) / w, 1], [1, 0]]) f.addColorStop(t, `rgba(0,0,0,${v})`); q.fillStyle = f; q.fillRect(0, 0, c.width, c.height); return (K[side] = c);
}
function openAt(R, S, i, h) {
  const t = S.time || 0, L = R.open || (R.open = []); let o = L[i]; if (!o || o.t > t + 0.05) o = L[i] = { h, t, at: h[2], l0: h[0], r0: h[0] };
  const now = k => [lerp(o.l0, o.h[0] - o.h[1], k), lerp(o.r0, o.h[0] + o.h[1], k)], k = ss(0.05, 0.24, t - o.at); if (o.h !== h) { const [l, r] = now(k); Object.assign(o, { h, at: t - 0.05, l0: l, r0: r }); return [l, r, 1]; } o.t = t; return [...now(k), o.l0 === o.r0 ? k : 1];
}
function walls(g, S, R, A, sx, sy, u, top, bottom) {
  (G.drifts || []).forEach((d, i) => {
    const y = d.y - LIFT, W = A['drift' + i], h = S.world.holes[i]; if (!W || y > bottom || y + TALL < top) return; const im = W.im, p = im.width / WIDTH, Y = sy(y), T = TALL * u; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.beginPath(); for (const [f, o, dir] of [[y => bareAt(-1, y), 0.4, 1], [y => bareAt(1, y), -0.4, -1]]) for (let v = 0; v <= TALL; v += 2) { const q = dir > 0 ? v : TALL - v; g.lineTo(sx(f(y + q) + o), sy(y + q)); } g.closePath(); g.save(); g.clip();
    const part = (a, b) => { a = max(a, X0); b = min(b, X0 + WIDTH); if (b > a) g.drawImage(im, (a - X0) * p, 0, (b - a) * p, im.height, sx(a), Y, (b - a) * u, T); };
    if (!h || !A['dim' + i] || !A['lit' + i]) { if (!h) part(X0, X0 + WIDTH); g.restore(); return; } if (h[2] < 0) { g.restore(); return; }
    const [l, r, open] = openAt(R, S, i, h), y0 = d.y - 4, L = bareAt(-1, y0) + 0.5, Q = bareAt(1, y0) - 0.5;
    const end = (side, x) => { const a = max(x, L), b = min(x + KEEP + INTO, Q); if (b <= a) return; const c = endAt(A, i, h, side, side < 0 ? h[0] - h[1] - KEEP : h[0] + h[1] - INTO), k = c.width / (KEEP + INTO); g.drawImage(c, (a - x) * k, 0, (b - a) * k, c.height, sx(a), Y, (b - a) * u, T); };
    if (open < 0.01) { part(X0, X0 + WIDTH); g.restore(); return; }
    if (l > L + 1.5) { part(X0, l - 2); end(-1, l - KEEP); } else part(X0, L); if (d.x && r > d.x[1] - 6) { g.restore(); return; } if (r < Q - 1.5) { part(r + 2, X0 + WIDTH); end(1, r - INTO); } else part(Q, X0 + WIDTH); g.restore();
  });
}
function flying(g, S, R, sx, sy, u) {
  const z = S.world.up || 0; if (!S.world.leap || z < 0.2) return; const [ax, ay] = fallAt(max(0.6, sunAt(R.x, R.y))), k = min(z, 18), X = sx(R.x + ax * k * 0.8), Y = sy(R.y + ay * k * 0.8), q = (2.6 + 0.10 * z) * u; g.save(); g.translate(X, Y); g.scale(1, 1.5); const m = g.createRadialGradient(0, 0, 0, 0, 0, q); m.addColorStop(0, `rgba(20,30,66,${0.72 - 0.012 * z})`); m.addColorStop(0.5, `rgba(20,30,66,${0.42 - 0.006 * z})`); m.addColorStop(1, 'rgba(20,30,66,0)'); g.fillStyle = m; g.beginPath(); g.arc(0, 0, q, 0, 7); g.fill(); g.restore();
}
export function ground(g, S, o, top, bottom, sx, sy, u) {
  const R = runOf(S, o), A = art(); keep(() => {
    if (!R.warm && A.flow0 && A.flow1) { R.warm = 1; blue(A.flow1.im); g.globalAlpha = 0.004; g.drawImage(A.flow0.im, 0, 0, 1, 1, 0, 0, 1, 1); g.globalAlpha = 1; }
    for (const b of R.beds) { const q = S.world.slides.find(q => abs(q.at - b.at) < 0.02) || S.world.lain.find(q => abs(q.at - b.at) < 0.02); if (q) { b.w = q.w; b.to = max(b.to, q.b + 0.45 * (q.a - q.b)); b.end = 1e9; } else if (b.end > 1e8) b.end = b.to; if (b.end == null) b.end = 1e9; }
    const wide = q => [0, 1, 2, 3, 4, 5, 6].map(i => runsAt(q, lerp(top, bottom, i / 6))), span = (L, a, b, w) => [min(...L.flatMap(wide)) - w, max(top - 4, min(...L.map(a)) - 24), max(...L.flatMap(wide)) + w, min(bottom + 4, max(...L.map(b)) + 14)], B = R.beds.filter(b => b.to > top && b.y - 12 < bottom), Q = [...S.world.lain, ...S.world.slides].filter(q => q.a + 10 > top && q.b - 80 < bottom);
    if (B.length) { inLight(g, span(B, b => b.y, b => b.to, 19), sx, sy, g => { for (const b of B) bed(g, A, b, R, sx, sy, u, top, bottom); }, false); for (const b of B) crown(g, b, R.d - b.at, sx, sy, u); g.globalAlpha = 1; }
    troughs(g, S, A, R, sx, sy, u, top, bottom); walls(g, S, R, A, sx, sy, u, top, bottom);
    if (Q.length) inLight(g, span(Q, q => q.b - 60, q => q.a, 24), sx, sy, g => { for (const q of Q) slide(g, A, q, R, sx, sy, u, top, bottom); });
    water(g, S, R, sx, sy, u, bottom); flying(g, S, R, sx, sy, u);
  }, null, []);
}

const POLE = 10.6, [FW, FH, FX, FY] = [8, 15, 1.6, 1.6], DARK = new WeakMap();
const shadeOf = im => { if (typeof document === 'undefined') return null; let c = DARK.get(im); if (!c) { c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const q = c.getContext('2d'); q.drawImage(im, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#5570b4'; q.fillRect(0, 0, c.width, c.height); DARK.set(im, c); } return c; };
export function gate(g, S, q, { u, sx, sy, tilt, lean, part }) {
  const A = art(), now = gateNow(S, q), t = S.time || (typeof performance === 'undefined' ? 0 : performance.now() / 1000), R = RUNS.get(S); if (!A.gate0 || !A.gate1) return;
  keep(() => { for (const [i, [x, y]] of postsOf(q).entries()) {
    const a = lean && lean(i); if (a && a.gone) continue; const X = sx(x), Y = sy(y), s = x < q.x ? 0 : 1, sun = sunAt(x, y), im = A.gate0.im, fw = im.width / 16, fh = im.height / 2, k = floor(t * 15 + q.n * 5 + i * 7) % 16, cut = [k * fw, s * fh, fw, fh], box = [(s ? -FX : FX - FW) * u, (FY - FH) * u, FW * u, FH * u], [tx, ty] = a ? topOf(a) : [0, -1];
    if (part !== 'flag') { const c = shadeOf(im), [fx, fy] = fallAt(sun), d = 0.62; if (sun < 0.6) { g.save(); g.globalAlpha *= 0.30 * (1 - sun); g.translate(X, Y + 0.1 * u); g.scale(1, 0.45); const m = g.createRadialGradient(0, 0, 0, 0, 0, 2.1 * u); m.addColorStop(0, 'rgba(40,62,122,1)'); m.addColorStop(1, 'rgba(40,62,122,0)'); g.fillStyle = m; g.beginPath(); g.arc(0, 0, 2.1 * u, 0, 7); g.fill(); g.restore(); }
      if (c && sun > 0.1) { g.save(); g.globalAlpha *= 0.5 * ss(0.1, 0.7, sun); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.translate(X, Y); g.transform(1, 0, -(fx * d * -ty + tx), -(fy * d * -ty + (1 + ty) * 0.6), 0, 0); g.drawImage(c, ...cut, ...box); g.restore(); } }
    if (part === 'shadow') continue;
    g.save(); g.translate(X, Y); if (tilt) tilt(X, Y); if (a) { g.rotate(atan2(tx, -ty)); g.scale(1, max(0.12, hypot(tx, ty))); } g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    if (sun < 0.98) g.drawImage(im, ...cut, ...box); if (sun > 0.02) { g.globalAlpha *= sun; g.drawImage(A.gate1.im, ...cut, ...box); }
    g.restore(); if (a && a.lay > 0) { g.save(); g.translate(X, Y); snowUp(g, u, a, POLE, q.n * 7 + i * 3, 1); g.restore(); }
  } }, null, []);
}
function posts(S, R) {
  if (!R.posts) R.posts = new Map(); const dt = R.dt; if (!dt) return;
  for (const q of S.gates) { if (abs(q.y - R.y) > 260) continue; postsOf(q).forEach(([x, y], i) => {
    const key = q.n * 2 + i; let P = R.posts.get(key), push = 0, side = 0; for (const w of [...S.world.slides, ...S.world.lain]) { if (y > w.a + 2 || y < w.b - 2) continue; const e = 1 - abs(x - runsAt(w, y)) / (halfOf(w) + 1.5), f = 1 - 0.45 * ss(0.8, 1, w.k); if (e > 0) { push = max(push, ss(0, 0.35, e) * f * ss(-2, 5, w.a - y) * ss(-2, 14, y - w.b)); side = sin(S.time * 31 + key) * 0.5 * (1 - ss(0.6, 0.95, w.k)); } }
    if (!P) { if (!push) return; R.posts.set(key, P = { a: 0, v: 0, s: 0, up: 0 }); } P.up = max(P.up, 0.12 * ss(0.2, 0.8, push)); const to = max(P.up, 0.40 * push), quick = push > 0.05;
    P.v += ((to - P.a) * (quick ? 260 : 30) - P.v * (quick ? 20 : 8) + push * abs(side) * 26 * sin(S.time * 44 + key * 2)) * dt; P.a = clamp(P.a + P.v * dt, -0.1, 0.52); P.s += (max(push, P.up) * (0.34 * (i ? 1 : -1) + side * 0.6) - P.s) * min(1, 18 * dt);
  }); }
}
export const bends = (S, q, i) => { const R = RUNS.get(S), P = R && R.posts && R.posts.get(q.n * 2 + i); return P ? { ax: P.s, ay: P.a } : null; };

export const haze = () => 0;

export function air(g, S, o, u, sx, sy, top, bottom, behind = false) {
  if (behind) return; const R = runOf(S, o);
  keep(() => {
    const A = art(), dots = [], next = S.gates[S.next], posts2 = next && !S.ended ? postsOf(next) : [], flags = (x, y, r) => { let k = 1; for (const [a, b] of posts2) k = min(k, ss(0.4 * r + 1, r + 5, hypot(x - a, (y - b + 6) * 0.7))); return 0.2 + 0.8 * k; };
    for (const b of R.bits) {
      const [bx, by, bz, p] = bitAt(b, R.d); if (p >= 1 || p < 0 || by < top - 12 || by > bottom + 12) continue; if (b.dot) { dots.push([bx, by - bz, b.r * (1 - 0.6 * p)]); continue; }
      const e = R.d - b.at, sun = sunAt(bx, by) > 0.5 ? 1 : 0, r = b.puff ? b.r * (b.quick ? 0.35 + 0.65 * ss(0, 0.16, e) : 0.45 + 0.55 * ss(0, 0.2, e)) * (1 + 0.9 * p) : b.r * (1 - 0.35 * p), clear = b.on ? 1 : ss(2.4 + 0.5 * r, 6 + 0.7 * r, hypot(bx - R.x, (by - bz - R.y + 3.5) * 0.8)); g.globalAlpha = (b.faint || 1) * (b.puff ? 0.8 * (1 - p) ** 1.3 : 1 - ss(0.7, 1, p)) * ss(0, b.quick ? 0.07 : 0.05, e) * (b.puff ? clear * flags(bx, by - bz, r) : max(0.25, clear)); if (g.globalAlpha < 0.02) continue;
      if (b.puff) puff(g, A, sun, b.i, sx(bx), sy(by - bz), r * 1.35 * u); else lump(g, A, sun, b.i, b.i * 5 + e * 22, sx(bx), sy(by - bz), r * 1.5 * u);
    }
    g.globalAlpha = 1; g.fillStyle = '#fbfdff'; g.beginPath(); for (const [x, y, r] of dots) { g.moveTo(sx(x) + r * u, sy(y)); g.arc(sx(x), sy(y), r * u, 0, 7); } g.fill();
  }, null, []);
}
export const camera = (S, o) => { const y = S.started ? o.y : 0; return { z: 1 - 0.1 * ss(14, 160, y) - 0.09 * ss(G.mouth - 60, G.mouth + 260, y), at: -0.05 * ss(14, 160, y) + 0.12 * ss(G.end - 330, G.end + 20, y) }; };
const SUN = G.sun, sunRow = (i, a, f) => { const r = clamp(i, 0, SUN.m.length / SUN.n - 1) * SUN.n; return lerp(+SUN.m[r + a], +SUN.m[r + min(a + 1, SUN.n - 1)], f); };
export function sunAt(x, y) { const p = clamp((x - SUN.x) / SUN.dx, 0, SUN.n - 1), a = floor(p), q = (y - SUN.y) / SUN.dy, i = floor(q); return ss(0.12, 0.8, lerp(sunRow(i, a, p - a), sunRow(i + 1, a, p - a), q - i) / 9); }
export const RISE = { cols: 4, lo: -4, hi: 60, eye: 380, down: 90 };
const FAR = [1.93, 0.77], NEAR = [0.12, 0.3], fallAt = k => [lerp(NEAR[0], 1.0, k), lerp(NEAR[1], 0.4, k)];
export const falls = S => fallAt(S ? sunAt(S.x, S.y) : 0), shadow = S => (sunAt(S.x, S.y) > 0.5 ? 'rgba(74,100,176,.55)' : 'rgba(58,84,150,.42)');
export const sunOn = (S, x, y) => { const k = sunAt(x, y), [a, b] = fallAt(k); return { a: atan2(a, b), k: clamp(hypot(a, b), 0.3, 1.2), alpha: 0.25 + 0.75 * k }; };
export const cast = (x, y) => sunAt(x, y), crumbs = () => '240,246,255', shade = () => '#8ea6da';
