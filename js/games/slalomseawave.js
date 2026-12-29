import { keep } from './slalompalette.js';
import { resting } from './slalomrest.js';
import { band, made, mist, puff, sheet as net } from './slalomseafoam.js';
import { BIG, LIP } from './slalomseaboat.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, TAU = 6.2832;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const smoothly = (v, id) => { const i = Math.floor(v); return lerp(hash(i * 7.13 + id), hash((i + 1) * 7.13 + id), ss(v - i)); };
const SURF = { foot: 3.4, top: 27, dots: 6, crash: 0.95 };

export function waveAt(S, R) {
  const V = S.world.wave; if (!V) return null; const e = S.time + R.stop - V.at, t = R.t, foot = Math.min(LIP - 3, R.y - (R.gap_ == null ? V.gap : R.gap_)); if (foot >= LIP - 3.01 && R.broke == null) R.broke = R.t; const o = R.broke == null ? 0 : (R.t - R.broke) / SURF.crash, b = ss(o);
  return { b, e, foot: x => foot - 0.0042 * (x - 52) ** 2 + 1.7 * Math.sin(x * 0.07 + t * 0.9) + 9 * b, high: x => (1 - b) * (1 + 0.1 * Math.sin(Math.PI * clamp(o * 2.2, 0, 1))) * (27 + 2.6 * Math.sin(x * 0.05 - t * 0.7 + 1) + 1.2 * Math.sin(x * 0.15 + t * 1.4)) * ss(e / 1.3) * ss((e * 200 + 40 - Math.abs(x - BIG[0])) / 120),
    white: x => Math.max(ss((0.78 * smoothly(x / 50 + t * 0.24, 3) + 0.22 * smoothly(x / 16 - t * 0.4, 5) - 0.2) / 0.68) * ss((e - 0.7) / 0.9), ss(o * 3)) };
}
const TAKES = 21;
export function taken(S, R, x, y) { const V = R.hill === undefined ? waveAt(S, R) : R.hill; if (!V) return null; const d = V.foot(x) + 5 - y, h = V.high(x); if (d <= 0 || h < 3) return null; const q = clamp(d / TAKES, 0, 1); return { q, up: h * ss(q) ** 1.2 + d * 0.9, turn: 0.7 * q * q }; }
export function sweep(S, R, x, y, f, k = 1) { const T = taken(S, R, x, y); if (!T) return false; if (T.q < 1) (R.swept || (R.swept = [])).push({ x, y, k, T, f }); return true; }

let FLAT = null; resting(() => { FLAT = null; });
const sheet = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
function put(s, V, t, x0) {
  const D = SURF.dots, w = Math.round(s.w * D), h = Math.round(s.h * D), T = made('boil'), L = FLAT || (FLAT = (() => {
    const a = sheet(w, h), b = sheet(w, h), n = Math.ceil(s.w / 1.5), top = [], c = sheet(n, 128), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(s.im, 0, 0, n, 128); const I = x.getImageData(0, 0, n, 128).data;
    for (let i = 0; i < n; i++) { let j = 0; while (j < 127 && I[(j * n + i) * 4 + 3] < 110) j++; top.push(j / 128 * s.h); }
    const round = sheet(32, 32), r = round.getContext('2d'), G = r.createRadialGradient(16, 16, 0, 16, 16, 16); G.addColorStop(0, '#000'); G.addColorStop(0.55, 'rgba(0,0,0,.8)'); G.addColorStop(1, 'rgba(0,0,0,0)'); r.fillStyle = G; r.fillRect(0, 0, 32, 32);
    const dark = sheet(32, 32), z = dark.getContext('2d'); z.drawImage(round, 0, 0); z.globalCompositeOperation = 'source-in'; z.fillStyle = '#4f7fb4'; z.fillRect(0, 0, 32, 32);
    return { a, b, q: a.getContext('2d'), p: b.getContext('2d'), n, top, round, dark };
  })()), { a, b, q, p, n, top } = L, step = s.w / n, Y = [];
  p.globalCompositeOperation = 'source-over'; p.globalAlpha = 1; p.clearRect(0, 0, w, h);
  if (T) for (const [k, al, v, over] of [[0.92, 1, 26, 0], [0.55, 0.62, 41, 19]]) {
    const W = 64 * k, H = 32 * k, y0 = ((t * v + over) % H) - H, slip = (over + 2.2 * t * (k < 0.7 ? -1 : 1)) % W; p.globalAlpha = al; for (let y = y0; y < s.h; y += H) for (let x = -W + ((slip % W) + W) % W; x < s.w; x += W) { p.save(); p.setTransform(0, D * H / T.width, D * W / T.height, 0, x * D, y * D); p.drawImage(T, 0, 0, T.width + 0.5, T.height + 0.5); p.restore(); }
  }
  for (let i = 0; i <= n; i++) {
    const x = x0 + i * step, c = V.white(x), y0 = top[Math.min(i, n - 1)], v = x / 7.5 + 0.12 * t, j = Math.floor(v), f = v - j, o = (hash(j * 3.7) + t * (0.42 + 0.2 * hash(j * 8.3))) % 1, tongue = Math.sin(Math.PI * f) ** 2 * (1 - (1 - Math.min(1, o * 1.25)) ** 2) * (1 - ss((o - 0.8) / 0.2));
    Y.push([y0, 3 + lerp(0, s.h - y0 - 1, c ** 1.7) + tongue * (4 + 20 * c * (1.15 - c)) * (0.6 + 0.8 * hash(j * 5.1)) + 2.6 * (smoothly(x / 2.1 - 0.5 * t, 13) + 0.6 * smoothly(x / 0.9 + 0.9 * t, 17) - 0.8), c]);
  }
  for (let pass = 0; pass < 2; pass++) { let was = Y[0][1]; for (let i = 0; i <= n; i++) { const here = Y[i][1], next = Y[Math.min(n, i + 1)][1]; Y[i][1] = (was + 2 * here + next) / 4; was = here; } }
  const under = (d, k) => { for (let i = 0; i <= n; i++) k[i ? 'lineTo' : 'moveTo'](i * step * D, (Y[i][0] + Math.max(1.4, Y[i][1]) + d) * D); };
  p.globalAlpha = 1; p.globalCompositeOperation = 'source-atop'; for (let j = 0; j < 80; j++) { const h_ = hash(j * 4.9), at = hash(j * 6.7) + t * (0.45 + 0.3 * h_), f = at % 1, X = s.w * hash(j * 2.7 + Math.floor(at) * 0.59), [y0, l] = Y[Math.min(n - 1, Math.floor(X / step))], r = 2.4 + 4.4 * h_; p.globalAlpha = 0.5 * Math.sin(Math.PI * f); p.drawImage(L.dark, (X - 1.3 * r) * D, (y0 + l * f - 0.6 * r) * D, 2.6 * r * D, 1.3 * r * D); }
  p.globalAlpha = 1; for (let j = 0; j < 110; j++) { const h_ = hash(j * 4.3), at = hash(j * 6.1) + t * (0.5 + 0.3 * h_), f = at % 1, X = s.w * hash(j * 2.3 + Math.floor(at) * 0.53), [y0, l] = Y[Math.min(n - 1, Math.floor(X / step))]; puff(p, j, X * D, (y0 + l * f) * D, (2.6 + 4.5 * h_) * D, j + 1.5 * f, 0.8 * Math.sin(Math.PI * f)); }
  { const G = p.createLinearGradient(0, 3 * D, 0, h); G.addColorStop(0, 'rgba(255,238,232,.26)'); G.addColorStop(0.35, 'rgba(190,206,232,.1)'); G.addColorStop(1, 'rgba(58,104,156,.52)'); p.fillStyle = G; p.fillRect(0, 0, w, h); p.fillStyle = '#000'; }
  p.globalCompositeOperation = 'destination-out'; p.beginPath(); under(0, p); p.lineTo(w, h + 9); p.lineTo(0, h + 9); p.fill();
  for (let j = 0; j < 260; j++) { const h_ = hash(j * 3.3), at = hash(j * 5.7) + t * (0.6 + 0.5 * h_), f = at % 1, X = s.w * hash(j * 1.9 + Math.floor(at) * 0.37), [y0, l, c] = Y[Math.min(n - 1, Math.floor(X / step))], r = (0.6 + 1.1 * h_ * (0.4 + c)) * Math.sin(Math.PI * f); p.globalAlpha = 0.7; p.drawImage(L.round, (X - r) * D, (y0 + Math.max(1.4, l) - 1.4 + 2 * f - r) * D, 2 * r * D, 2 * r * D); }
  p.globalAlpha = 1;
  p.beginPath(); p.moveTo(0, -9); for (let i = 0; i <= n; i++) p.lineTo(i * step * D, (Y[i][0] + 0.25) * D); p.lineTo(w, -9); p.fill();
  p.globalCompositeOperation = 'source-over'; for (let j = 0; j < 330; j++) { const h_ = hash(j * 3.9), h2 = hash(j * 7.9), at = h_ + t * (0.8 + 0.6 * h2), f = at % 1, X = s.w * hash(j * 2.9 + Math.floor(at) * 0.41), [y0, l, c] = Y[Math.min(n - 1, Math.floor(X / step))]; puff(p, j, X * D, (y0 + Math.max(1.4, l) - 2.2 + 8 * f * f * (0.35 + c)) * D, (0.9 + 2.2 * h2 * (0.4 + c)) * D, j + 2 * f, ss(f * 8) * (1 - f * f)); }
  for (let j = 0; j <= n; j++) { const h_ = hash(j * 9.7), h2 = hash(j * 2.3 + 5), [y0, l, c] = Y[j], r = (1.3 + 2 * h_ * (0.5 + c)) * (0.86 + 0.14 * Math.sin(t * (2.2 + h2) + j)); puff(p, j, (j * step + 1.1 * (h2 - 0.5)) * D, (y0 + Math.max(1.4, l) - 0.55 * r + 0.5 * Math.sin(t * 3 + j * 1.7)) * D, r * D, j + 0.3 * t, 0.92); }
  q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, w, h); q.drawImage(s.im, 0, 0, w, h); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(2,24,42,.062)'; for (const d of [0.4, 0.9, 1.4, 1.9, 2.5, 3.1, 3.8, 4.6, 5.5]) { q.beginPath(); under(d, q); q.lineTo(w, 0); q.lineTo(0, 0); q.fill(); }
  q.globalCompositeOperation = 'source-over'; q.drawImage(b, 0, 0); q.globalCompositeOperation = 'destination-out'; const G = q.createLinearGradient(0, h - 6 * D, 0, h); G.addColorStop(0, 'rgba(0,0,0,0)'); G.addColorStop(1, '#000'); q.fillStyle = G; q.fillRect(0, h - 6 * D, w, 6 * D); return a;
}
export function wave(g, S, R, A, sx, sy, u, top) {
  const G = S.world.wave, s = A.surf; if (!G) return; R.gap_ = R.gap_ == null ? G.gap : R.gap_ + (G.gap - R.gap_) * Math.min(1, (R.dt || 0) * 10); const V = R.hill = waveAt(S, R), { foot, high, white, b, e } = V, t = R.t, late = R.broke == null ? 0 : R.t - R.broke; if (late > 7 || foot(50) < top - 8) return;
  const m = g.getTransform() || { a: 1, e: 0 }, l0 = -m.e / (m.a || 1), l1 = (g.canvas ? g.canvas.width : 1e4) / (m.a || 1) + l0, seen = x => sx(x) > l0 - 6 * u && sx(x) < l1 + 6 * u, X0 = -30, X1 = Math.min(130, BIG[0] + e * 200 + 40),
     back = ss((e - 0.7) / 0.8), ST = 4, P = (x, f) => foot(x) - high(x) * f, line = (f0, f1, c, a = 1) => { g.globalAlpha = a; g.fillStyle = c; g.beginPath(); for (let x = X0; x <= X1; x += ST) g.lineTo(sx(x), sy(P(x, f0)) + 0.6); for (let x = X1; x >= X0; x -= ST) g.lineTo(sx(x), sy(P(x, f1))); g.closePath(); g.fill(); };
  keep(() => { g.save(); g.lineCap = 'round'; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    { const k = ss(e / 0.45) * (1 - ss((e - 0.75) / 0.6)); if (k > 0.01) { g.save(); g.globalAlpha = k; band(g, 'swell', X0, X1, x => foot(x) - high(x) * 0.7, x => ss((e * 200 + 60 - Math.abs(x - BIG[0])) / 90), sx, sy, u * 1.5); g.restore(); } }
    if (b < 1) {
      const wane = 1 - ss(b * 2.2); for (let k = 1; k <= 8; k++) { const d = 18 * (k / 8) ** 1.4; g.globalAlpha = 0.092 * wane * ss((e - 0.1) / 0.7); g.fillStyle = '#060a26'; g.beginPath(); for (let x = X0; x <= X1; x += ST) g.lineTo(sx(x), sy(foot(x) + d * high(x) / 27)); for (let x = X1; x >= X0; x -= ST) g.lineTo(sx(x), sy(foot(x) - 1)); g.closePath(); g.fill(); }
      line(0.8, 1.5, '#0d3a58', 0.9 * back * wane); for (let k = 0; k < 10; k++) line(1.5 + 0.15 * k, 1.66 + 0.15 * k, '#0d3a58', 0.8 * (1 - k / 10) ** 2.2 * back * wane);
      if (s && s.im && s.im.width) {
        const drift = 9 * Math.sin(t * 0.33) + 3 * Math.sin(t * 0.9), im = put(s, V, t, s.x - drift), D = SURF.dots, wide = 0.8; g.globalAlpha = 1 - ss((b - 0.7) / 0.3);
        const dot = v => (Math.round(v * m.a + m.e) - m.e) / (m.a || 1);
        for (let x = X0; x < X1; x += wide) { if (!seen(x)) continue; const x2 = x + wide, h1 = high(x) / SURF.top, h2 = high(x2) / SURF.top, h = (h1 + h2) / 2; if (h < 0.02) continue; const xa = dot(sx(x)), dx = dot(sx(x2)) - xa, y1 = sy(foot(x)), y2 = sy(foot(x2)), lean = (y2 - y1) - (h2 - h1) * SURF.top * 0.7 * u; if (dx < 0.01) continue; g.save(); g.transform(1, lean / dx, 0, 1, xa, (y1 + y2 - lean) / 2); g.drawImage(im, clamp((x + drift - s.x) * D, 0, im.width - wide * D), 0, wide * D, im.height, 0, (s.y - SURF.foot) * h * u, dx, s.h * h * u); g.restore(); }
      }
      for (let i = 0; i < 80; i++) { const h = hash(i * 3.7), h2 = hash(i * 8.3), q = (h + t * (0.5 + 0.35 * h2)) % 1, x = X0 + (X1 - X0) * hash(i * 1.7), l = 0.1 + 0.16 * h2, lean = (x - R.x) * 0.05, f = v => P(x, 0.72 * v); if (!seen(x) || white(x) > 0.5) continue; g.globalAlpha = (0.1 + 0.26 * h) * Math.sin(Math.PI * q) * (1 - b); g.strokeStyle = q > 0.55 ? '#d9fff2' : '#7fd8d6'; g.lineWidth = (0.14 + 0.3 * h2) * u; g.beginPath(); g.moveTo(sx(x + lean), sy(f(Math.max(0, q - l)))); g.quadraticCurveTo(sx(x + lean * 0.6), sy(f(q - l * 0.4)), sx(x), sy(f(Math.min(1, q)))); g.stroke(); }
      for (let i = 0; i < 340; i++) { const h = hash(i * 2.9), h2 = hash(i * 7.3), n = h + t * (0.9 + 0.6 * h2), q = n % 1, x = X0 + (X1 - X0) * hash(i * 1.9 + Math.floor(n) * 0.61); if (!seen(x)) continue; const c = white(x), up = c * (2 + 11 * h2) * Math.sin(Math.PI * Math.min(1, q * 1.15)); puff(g, i + Math.floor(n), sx(x + 3 * (h - 0.5) * q), sy(foot(x) - 0.8 + (3.4 + 4.5 * c) * q * h - up * 0.8), (0.9 + 1.5 * h2 + 3.6 * c * h) * (0.6 + 0.8 * q) * u, i + 2 * q, (0.5 + 0.5 * c) * Math.sin(Math.PI * q) * ss(high(x) / 2.5)); }
      for (let i = 0; i < 120; i++) { const h = hash(i * 3.1), h2 = hash(i * 7.7), n = h + t * (0.8 + 0.6 * h2), q = n % 1, x = X0 + (X1 - X0) * hash(i * 1.3 + Math.floor(n) * 0.37); if (seen(x)) mist(g, i, sx(x + 3 * (h2 - 0.5) * q), sy(P(x, 0.95) - (3 + 9 * h2) * q * (1.3 - q) * ss(high(x) / 14)), (1.6 + 3.6 * h2) * (0.6 + 0.9 * q) * u * ss(high(x) / 10), (0.3 + 0.3 * white(x)) * (1 - q) * ss(q * 8)); }
      g.fillStyle = '#f7fffb'; for (let i = 0; i < 150; i++) { const h = hash(i * 5.3), h2 = hash(i * 9.1), q = (h + t * (0.9 + h2)) % 1, x = X0 + (X1 - X0) * hash(i * 2.9); if (!seen(x)) continue; g.globalAlpha = 0.85 * (1 - q) * ss(high(x) / 14); g.beginPath(); g.arc(sx(x + 5 * (h2 - 0.5) * q), sy(P(x, 0.98) - 38 * (0.25 + h2) * q * (1 - q * 0.8) + 14 * q * q), (0.12 + 0.28 * h * h) * u, 0, TAU); g.fill(); }
    }
    for (const { x, y, k, T, f } of R.swept || []) { g.globalAlpha = 1 - ss((T.q - 0.8) / 0.2); f(T.up, T.turn); g.globalAlpha = 1; for (let i = 0; i < 9; i++) puff(g, i, sx(x + k * 9 * (hash(i * 3.3 + x) - 0.5)), sy(y - T.up + 2.5 * k * hash(i * 5.1)), (1.2 + 2 * hash(i * 7.7)) * k * u, i + T.q * 3, 0.85 * ss(T.q * 5)); }
    if (R.swept) R.swept.length = 0;
    if (R.broke != null) crash(g, R, sx, sy, u, late, seen, foot);
    g.restore(); }, null, []);
}
function crash(g, R, sx, sy, u, e, seen, foot) {
  const rush = ss(e / 0.5), old = 1 - ss((e - 1.6) / 5);
  for (const [i, w, h, d] of [[0, 176, 74, 0.7], [1, 150, 60, -0.5]]) {
    const c = net('net' + i, w, h, (x, y, r) => Math.abs(x - w / 2) < 11 + 1.2 * r && y > h - 40), go = ss((e - 0.1 - 0.15 * i) / 1.2), wide = 1 + 0.012 * e; if (!c || go <= 0) continue; const W = w * wide, y = LIP - h + 16 + 5 * i + 1.6 * go + 0.5 * Math.sin(e * 0.9 + i * 2), x = 50 - W / 2 + d * Math.sin(e * 0.6);
    g.globalAlpha = (i ? 0.75 : 0.95) * go * old; g.drawImage(c, sx(x), sy(y), W * u, h * u); g.globalAlpha = 1;
  }
  for (let i = 0; i < 420; i++) {
    const h = hash(i * 3.9), h2 = hash(i * 6.7), kind = i % 4, late = kind === 3 ? 0.5 * h : 0.22 * h2, q = (e - late) / (0.75 + 0.8 * h); if (q <= 0 || q >= 1) continue;
    let x, y, up;
    if (kind === 0) { x = 50 + 17 * (hash(i * 1.1) - 0.5); y = LIP - 4 + 40 * (0.3 + 0.7 * h) * Math.sin(Math.PI * Math.min(1, q * 0.8)); up = 7 * h2 * 4 * q * (1 - q); }
    else if (kind === 3) { const sd = h2 < 0.5 ? -1 : 1; x = 50 + sd * (9.5 + 16 * hash(i * 1.1) + 9 * q * h); y = LIP - 2 + 6 * h2 * q; up = (16 + 46 * hash(i * 4.3)) * (2.7 * q - 2.9 * q * q); }
    else { x = -30 + 160 * hash(i * 1.1); y = foot(x) + 14 * q * h - 3 * h2; up = (9 + 20 * Math.exp(-(((x - 50) / 24) ** 2))) * h2 * 4 * q * (1 - q); }
    if (!seen(x)) continue; const al = (1 - q) * ss(q * 7);
    if (kind === 0 && i % 8) puff(g, i, sx(x), sy(y), (1.2 + 2.4 * h2) * (0.7 + 0.9 * q) * u, i + q, 0.85 * al); else mist(g, i, sx(x), sy(y - up), (2 + 5.4 * h2) * (0.6 + q) * u, 0.75 * al);
    g.fillStyle = '#fff6ef'; g.globalAlpha = 0.9 * al; g.beginPath(); g.arc(sx(x + 9 * (h - 0.5) * q), sy(y - up * 1.25 - 1), (0.12 + 0.28 * h * h) * u, 0, TAU); g.fill(); g.globalAlpha = 1;
  }
  for (let i = 0; i < 60 && rush > 0; i++) { const h = hash(i * 4.1), h2 = hash(i * 8.9), q = ((e - 0.9) * (0.35 + 0.3 * h2) + h) % 1; if (e < 0.9 || e > 3.6) break; g.globalAlpha = 0.6 * Math.sin(Math.PI * q) * (1 - ss((e - 2) / 1.6)); g.strokeStyle = '#eafcff'; g.lineWidth = (0.2 + 0.35 * h2) * u; const x = 50 + 17 * (hash(i * 2.3) - 0.5), y = LIP + 14 - 24 * q; g.beginPath(); g.moveTo(sx(x), sy(y)); g.lineTo(sx(x + 0.6 * (h - 0.5)), sy(y + 3.5)); g.stroke(); }
  g.globalAlpha = 1;
}
