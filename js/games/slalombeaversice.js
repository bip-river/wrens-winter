import { openPictures } from './slalompictures.js';
import { PICS, LAY as G } from './slalombeaverslay.js';
import { plate as bare } from './slalombeaverstall.js';
import { ahead, damAt } from './slalombeavers.js';
import { resting, restPics } from './slalomrest.js';

const TAU = Math.PI * 2, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const MADE = new Map(), once = (key, f) => { let v = MADE.get(key); if (v === undefined) MADE.set(key, v = f()); return v; };
resting(() => restPics(MADE));
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const dice = h => { const rnd = () => ((h = (h * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 9; i++) rnd(); return rnd; };
const bit = (R, b) => R.bits.push({ at: R.clock, ...b }), puffs = (R, n, f) => { for (let j = 0; j < n; j++) bit(R, f(Math.random(), Math.random(), j)); };

export const pondPic = i => { const s = openPictures(PICS).s, q = s && s['m' + i]; return q && q.im ? q : null; };
const boxOf = P => [P.x, P.y, P.w, P.h];
const rowsOf = i => { const A = openPictures(PICS), M = A.M, P = pondPic(i), out = []; for (let k = Math.max(0, Math.floor((P.y - M.y0) / M.strip)); k < M.n && M.y0 + k * M.strip < P.y + P.h; k++) if (A.g[k]) out.push([bare(k), M.x0, M.y0 + k * M.strip, M.x1 - M.x0, M.strip]); return out; };
const dataOf = i => once('data' + i, () => { const P = pondPic(i), n = 192, c = canvas(n, n), q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(P.im, 0, 0, n, n); const D = q.getImageData(0, 0, n, n).data, low = new Float32Array(n); for (let a = 0; a < n; a++) { let b = n - 1; while (b > 0 && D[(b * n + a) * 4] < 128) b--; low[a] = P.y + (b + 1) / n * P.h; } return { D, n, low }; });
const lie = (i, x, q) => { if (!drawn(i)) return 1; const P = pondPic(i), { D, n } = dataOf(i), a = Math.floor((x - P.x) / P.w * n), b = Math.floor((q - P.y) / P.h * n); return a < 0 || b < 0 || a >= n || b >= n ? 0 : D[(b * n + a) * 4] / 255; };
const clearAt = (i, x, q) => { const P = pondPic(i), { D, n } = dataOf(i), a = clamp(Math.floor((x - P.x) / P.w * n), 0, n - 1), b = clamp(Math.floor((q - P.y) / P.h * n), 0, n - 1); return D[(b * n + a) * 4 + 2] / 255; };
const drawn = i => !!pondPic(i) && typeof document !== 'undefined';
const rim = (i, x) => { if (!drawn(i)) return seenAt(i, damAt(G.dams[i], x) ?? G.dams[i].y0 + 60); const P = pondPic(i), { low, n } = dataOf(i); return low[clamp(Math.floor((x - P.x) / P.w * n), 0, n - 1)]; };
export const seenAt = (i, y) => y - 0.115 * Math.max(0, y - G.dams[i].y0);

const N = G.gaps.length, thin = G.dams.map(D => (D.last ? { x: G.last.x, y: G.last.lip, k: N } : D.gap != null ? { ...G.gaps[D.gap], k: D.gap } : null)), leaksOf = G.dams.map((D, i) => G.leaks.map((q, k) => ({ q, k })).filter(p => p.q.dam === i));
export const pondOfGap = k => thin.findIndex(t => t && t.k === k);
export const iceOf = (R, i) => { R.ice ||= new Map(); let K = R.ice.get(i); if (!K) R.ice.set(i, K = { marks: [], cut: null, side: 0, tip: 0, rel: null, seal: null, hit: null, floes: null, front: null, open: new Map() }); return K; };
export const SLIDE = 14.5, SLIDES = 0.66;
const slidAt = e => (e < 0 ? 0 : e < SLIDES ? SLIDE * (0.22 * (e / SLIDES) + 0.78 * (e / SLIDES) ** 2.1) : SLIDE + 0.5 * Math.exp(-(e - SLIDES) * 9) * Math.sin((e - SLIDES) * 34));

const FLOES = i => once('floes' + i, () => {
  const rnd = dice(4242 + 97 * i), T = thin[i], P = pondPic(i), gy = rim(i, T.x) + 1, out = [], lines = [], L_ = (x, y) => lie(i, x, y), x0 = P.x, y0 = P.y, x1 = P.x + P.w, y1 = Math.max(...dataOf(i).low) + 2;
  const mass = C => { let A = 0, x = 0, y = 0; C.forEach((a, k) => { const b = C[(k + 1) % C.length], z = a[0] * b[1] - b[0] * a[1]; A += z; x += (a[0] + b[0]) * z; y += (a[1] + b[1]) * z; }); return [Math.abs(A / 2), x / 3 / A, y / 3 / A]; };
  const wide = (x, y) => lerp(4.0, 15.5, ss((Math.hypot(x - T.x, y - gy) - 2) / 84)), bent = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 2.6) return []; const e = 0.42 + 0.16 * rnd(), w = Math.min(0.17 * l, 3.4) * (rnd() - 0.5), m = [lerp(a[0], b[0], e) - (b[1] - a[1]) / l * w, lerp(a[1], b[1], e) + (b[0] - a[0]) / l * w]; return [...bent(a, m), m, ...bent(m, b)]; };
  const crack = (C, n) => {
    const [A, cx, cy] = mass(C), r = Math.sqrt(A / Math.PI); if (A < 0.3) return; const small = n > 13 || 2 * r < wide(cx, cy) * (0.78 + 0.62 * rnd());
    if (!small) {
      let a = 0, b = 0, c = 0; for (const [x, y] of C) { a += (x - cx) ** 2; b += (x - cx) * (y - cy); c += (y - cy) ** 2; } const way = 0.5 * Math.atan2(2 * b, a - c) + Math.PI / 2 + 0.95 * (rnd() - 0.5), dx = Math.cos(way), dy = Math.sin(way), o = 0.5 * r * (rnd() - 0.5), mx = cx - dy * o, my = cy + dx * o; let lo = null, hi = null;
      for (let k = 0; k < C.length; k++) { const p = C[k], q = C[(k + 1) % C.length], f = (p[0] - mx) * dy - (p[1] - my) * dx, g = (q[0] - mx) * dy - (q[1] - my) * dx; if ((f <= 0) === (g <= 0)) continue; const e = f / (f - g), x = lerp(p[0], q[0], e), y = lerp(p[1], q[1], e), t = (x - mx) * dx + (y - my) * dy; if (t < 0) { if (!lo || t > lo.t) lo = { t, k, v: [x, y] }; } else if (!hi || t < hi.t) hi = { t, k, v: [x, y] }; }
      if (lo && hi && lo.k !== hi.k) { const mid = bent(lo.v, hi.v), part = (p, q, M) => { const D = [p.v]; for (let k = p.k; k !== q.k; k = (k + 1) % C.length) D.push(C[(k + 1) % C.length]); D.push(q.v, ...M); return D; }; if (hi.t - lo.t > 0.6) lines.push({ a: lo.v, b: hi.v, mid, n: Math.min(6, 1 + n * 0.55), h: rnd() * (0.40 + 0.055 * n) }); crack(part(lo, hi, [...mid].reverse()), n + 1); crack(part(hi, lo, mid), n + 1); return; }
    }
    if (C.some(v => L_(...v) > 0.3) || L_(cx, cy) > 0.3) out.push({ C, cx, cy, r, h: [rnd(), rnd(), rnd()] });
  };
  crack([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], 0);
  const crumbs = []; for (const L of lines) { const Q = [L.a, ...L.mid, L.b], l = Math.hypot(L.b[0] - L.a[0], L.b[1] - L.a[1]); for (let t = rnd() * 6; t < l; t += 3 + 7 * rnd()) { const f = t / l * (Q.length - 1), j = Math.floor(f), x = lerp(Q[j][0], Q[j + 1][0], f - j), y = lerp(Q[j][1], Q[j + 1][1], f - j); if (L_(x, y) < 0.6) continue; const s = 0.35 + 0.95 * rnd() ** 2, a0 = TAU * rnd(), C = []; for (let j = 0; j < 5; j++) { const a = a0 + (j + 0.6 * rnd()) / 5 * TAU, k = s * (0.7 + 0.6 * rnd()); C.push([x + Math.cos(a) * k, y + Math.sin(a) * k * 0.8]); } crumbs.push({ C, cx: x, cy: y, r: s, crumb: 1, h: [rnd(), rnd(), rnd()] }); } }
  const all = crumbs.concat(out); all.lines = lines; return all;
});
function drifting(R, K, i) {
  const e = R.clock - K.hit, dt = Math.min(0.034, R.dt || 0), T = thin[i], gy = rim(i, T.x) + 1; K.floes ||= FLOES(i).map(p => ({ p, x: p.cx, y: p.cy, a: 0, vx: 0, vy: 0, w: 0, r: p.r, over: null, tx: 0, ty: 0, z: 0, ride: 0, rx: 0, ry: 0 })); if (!dt || e < 0 || e > 7 || K.moved === R.n) return K.floes; K.moved = R.n; const home = G.dams[i].lodge, L = K.floes, half = lerp(6, 21, ss((e - 0.22) / 0.5)), full = 1 - ss((e - 0.9) / 2.6);
  for (const f of L) {
    if (f.over != null) { const o = (f.over += dt); const far = f.y - gy, slow = T.k === N ? 0 : ss((far - 14 - 14 * f.p.h[1]) / 26); f.vy += ((60 + 16 * f.p.h[0]) * (1 - slow) - f.vy) * Math.min(1, dt * lerp(8, 5, slow)); f.vx += ((f.x - T.x) * (T.k === N ? 0.5 : 1.5) * (1 - slow) - f.vx) * Math.min(1, dt * lerp(2, 5, slow)); f.w *= 1 - slow * Math.min(1, dt * 4);
      { const ax = f.x - R.x, ay = f.y - R.y + 1, m = 3.4 + f.r * 0.8, d = Math.hypot(ax, ay * 0.6); if (d < m && !R.up) { const push = (m - d) * (ax < 0 ? -1 : 1); f.x += push * Math.min(1, dt * 14); f.vx += push * 2; } }
       f.x += f.vx * dt; f.y += f.vy * dt; f.a += f.w * dt;
      const h = f.p.h, small = 1 / (1 + 0.12 * f.r), fall = Math.sin(Math.min(1, o / 0.36) * Math.PI), rock = (1 - slow) * (0.35 + 0.65 * Math.exp(-o * 0.9)), k = Math.min(1, dt * 16); f.ty += (-0.85 * fall * (0.6 + 0.4 * h[1]) + rock * small * 0.34 * Math.sin(o * (6 + 5 * h[2]) + h[0] * 40) - f.ty) * k; f.tx += (rock * small * 0.38 * Math.sin(o * (5 + 5 * h[0]) + h[1] * 40) + (h[0] - 0.5) * 0.7 * fall - f.tx) * k; f.z += ((f.p.crumb ? 0 : 1.6 * fall * h[1]) + 0.3 * rock * Math.sin(o * 7 + h[0] * 30) - f.z) * k; if (!f.wet && o > 0.36) { f.wet = 1; if (f.r > 2) puffs(R, Math.min(9, Math.round(f.r * 1.6)), (a, b) => ({ x: f.x + (a - 0.5) * 2 * f.r, y: f.y + (0.3 + b) * f.r * 0.7, z: 0.4, vx: (a - 0.5) * 26, vy: f.vy * 0.8 + 12 * b, vz: 5 + 12 * Math.random(), r: 0.5 + 1.1 * b, life: 0.35 + 0.3 * a, g: 40, w: 1, behind: 1 })); } continue; }
    const dx = T.x + (f.p.h[2] - 0.5) * half * 1.1 - f.x, dy = gy + 2 - f.y, d = Math.hypot(dx, dy) || 1, on = ss((e - 0.16 - d / 190) / 0.5), v = on * full * (12 + 1150 / (d + 13)), k = Math.min(1, dt * lerp(3.5, 9, 1 / (1 + f.r * 0.2))); f.vx += (dx / d * v - f.vx) * k; f.vy += (dy / d * v - f.vy) * k; f.w += ((f.p.h[1] - 0.5) * 2.4 * v / 40 - f.w) * k; f.x += f.vx * dt; f.y += f.vy * dt; f.a += f.w * dt;
    if (home) { const ax = f.x - home[0], ay = f.y - home[1], d = Math.hypot(ax, ay) || 1, m = home[2] + f.r * (f.p.crumb ? 1 : 0.85); if (d < m && Math.hypot(f.p.cx - home[0], f.p.cy - home[1]) > home[2]) { const k = Math.min(m, Math.hypot(f.p.cx - home[0], f.p.cy - home[1])); if (d < k) { f.x += ax / d * (k - d); f.y += ay / d * (k - d); f.vx += ax / d * 6; } } }
    const low = rim(i, f.x) + 0.2, at = low - f.r * 0.72; if (f.y > at && Math.abs(f.x - T.x) > half - f.r * 0.35) { f.y = at; f.vy = Math.min(f.vy, 0); } if (e > 0.24 && Math.abs(f.x - T.x) <= half && f.y > low - 0.5) f.over = 0;
  }
  const firm = ss(e / 0.7) * 0.5; if (firm > 0 && e < 4.5) for (let n = 0; n < 2; n++) for (let j = 0; j < L.length; j++) { const a = L[j]; if (a.over > 0.15 || a.p.crumb) continue; for (let k = j + 1; k < L.length; k++) { const b = L[k]; if (b.over > 0.15 || b.p.crumb) continue; const dx = b.x - a.x, dy = b.y - a.y, m = (a.r + b.r) * 0.86, q = dx * dx + dy * dy; if (q >= m * m || q < 1e-6) continue; const l = Math.sqrt(q), was = Math.min(m, Math.hypot(a.p.cx - b.p.cx, a.p.cy - b.p.cy)), o = Math.max(0, was - l) * firm, wa = b.r * b.r / (a.r * a.r + b.r * b.r); if (o > 0.04) { const c = a.r < b.r ? a : b, d = c === a ? 1 : -1; c.ride = Math.min(1, c.ride + Math.min(0.09, o * 0.16) * (1.3 - Math.min(1, c.r / 9))); c.rx += (dx / l * d - c.rx) * 0.12; c.ry += (dy / l * d - c.ry) * 0.12; } a.x -= dx / l * o * wa; a.y -= dy / l * o * wa; b.x += dx / l * o * (1 - wa); b.y += dy / l * o * (1 - wa); } }
  { const k = Math.min(1, dt * 10), run = ss(e / 0.5) * full; for (const f of L) { if (f.over != null) continue; const h = f.p.h, s = 1 / (1 + 0.2 * f.r), up = f.ride; f.ride = Math.max(0, f.ride - dt * 0.55); f.tx += (up * 0.42 * f.rx + run * s * 0.20 * Math.sin(e * (6 + 4 * h[0]) + h[1] * 40) - f.tx) * k; f.ty += (up * 0.42 * f.ry + run * s * 0.20 * Math.sin(e * (5 + 5 * h[2]) + h[0] * 40) - f.ty) * k; f.z += (up * (0.7 + 0.12 * f.r) + 0.12 * run * Math.sin(e * 7 + h[2] * 40) - f.z) * k; } }
  return L;
}
const SUN = [-0.6680, -0.4647, 0.5809];
const plate = (D, f, C, cx, cy, T, show, sink) => {
  const c = Math.cos(f.a), s = Math.sin(f.a), { tx, ty, z } = f, l = Math.hypot(tx, ty, 1), lit = ((-tx * SUN[0] - ty * SUN[1] + SUN[2]) / l / SUN[2] - 1) * 0.8, at = (x, y) => { const u = x - cx, v = y - cy, a = u * c - v * s, b = u * s + v * c; return [f.x + a, f.y + b - z - tx * a - ty * b]; }, m = at(cx, cy), t = T * (1 + Math.min(sink, 0)), n = C.length, top = []; let area = 0; for (let j = 0; j < n; j++) { const a = C[j], b = C[(j + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; } const way = area > 0 ? 1 : -1;
  for (let j = 0; j < n; j++) {
    const a = C[j], b = C[(j + 1) % n], k = Math.hypot(b[0] - a[0], b[1] - a[1]); if (k < 1e-3) continue; const nx = (b[1] - a[1]) / k, ny = -(b[0] - a[0]) / k, w = (cx - a[0]) * nx + (cy - a[1]) * ny, g = way, ux = g * (nx * c - ny * s), uy = g * (nx * s + ny * c), pa = at(...a), pb = at(...b);
    if (uy > 0.03 && t > 0.05) { const b0 = 0.62 + 0.34 * Math.max(0, -ux) - 0.10 * uy, V = (p, q, e) => D.push(p[0], p[1] + e * t - 0.12 * (1 - e), q[0], q[1], 1, 1 + e, b0, lit, show, sink); V(pa, a, 0); V(pb, b, 0); V(pa, a, 1); V(pb, b, 0); V(pa, a, 1); V(pb, b, 1); }
    top.push(m[0], m[1], cx, cy, Math.abs(w), 0, 1, lit, show, sink, pa[0], pa[1], a[0], a[1], 0, 0, 1, lit, show, sink, pb[0], pb[1], b[0], b[1], 0, 0, 1, lit, show, sink);
  }
  for (const v of top) D.push(v);
};
function floes(it, R, K, i, P, top, bottom, over) {
  const T = thin[i], gy = rim(i, T.x) + 1, L = over ? K.floes || [] : drifting(R, K, i), e = R.clock - K.hit, D = [], U = [], dry = ss((e - 1.6) / 1.6), here = L.filter(f => (f.over != null) === !!over && f.y + 34 > top && f.y - 34 < bottom).sort((a, b) => (a.p.crumb ? 0 : 1) - (b.p.crumb ? 0 : 1) || a.y + 6 * a.ride - b.y - 6 * b.ride);
  for (const f of here) {
    const o = f.over ?? -1, show = o < 0 || T.k !== N ? 1 : 1 - ss((o - 0.7 - 1.3 * f.p.h[2]) / 0.4); if (show <= 0) continue; const sink = o < 0 ? -1 + ss((e - 0.12 - Math.hypot(f.p.cx - T.x, f.p.cy - gy) / 170) / 0.5) : (T.k === N ? 0.7 : 0.25) * ss((o - 0.5) / 0.6) * (1 - f.p.h[2]), thick = (f.p.crumb ? 0.5 : 1.25) * (o < 0 ? lerp(0.62, 1, Math.max(dry, f.ride)) : 0.8);
    plate(D, f, f.p.C, f.p.cx, f.p.cy, thick, show, sink); const z = Math.max(0, f.z) + thick * 0.8; plate(U, { ...f, x: f.x + 1.15 * z * 0.7, y: f.y + 0.8 * z * 0.7 + thick, z: 0, tx: 0, ty: 0 }, f.p.C, f.p.cx, f.p.cy, 0, show, sink);
  }
  if (!D.length) return; const rows = rowsOf(i); it.floes(P.im, rows, boxOf(P), new Float32Array(U), 0.62); it.floes(P.im, rows, boxOf(P), new Float32Array(D));
}
const RIDGE = i => once('ridge' + i, () => {
  const rnd = dice(977 + 31 * i), D = G.dams[i], X = D.c.map(p => p[0]), x0 = Math.max(4, Math.min(...X) + 3), x1 = Math.min(98, Math.max(...X) - 3), L = [], at = leaksOf[i].map(p => p.q.x);
  for (let r = 2; r >= 0; r--) for (let x = x0 + 2 * rnd(); x < x1; x += 1.8 + 2.6 * rnd()) { if (r === 2 && rnd() < 0.45) continue; const y = damAt(D, x); if (y == null || Math.abs(rim(i, x) - seenAt(i, y)) > 4) continue; const s = (1.2 + 2.4 * rnd() ** 1.4) * (1.05 - 0.12 * r), a0 = TAU * rnd(), n = 4 + (rnd() < 0.4), C = []; for (let j = 0; j < n; j++) { const a = (j + 0.7 * (rnd() - 0.5)) / n * TAU, k = s * (0.75 + 0.45 * rnd()); C.push([Math.cos(a + a0) * k * 1.35, Math.sin(a + a0) * k * 0.72]); } L.push({ x, y: rim(i, x) - 0.4 - 2.3 * r + 1.4 * (rnd() - 0.5), C, lit: (rnd() - 0.45) * 0.55, at: 0.03 * r + 0.14 * rnd() + 0.0016 * Math.min(...at.map(v => Math.abs(x - v))), up: 1.2 * rnd() * (2 - r), w: rnd() - 0.5 }); }
  return L.sort((a, b) => a.y - b.y);
});
function ridge(it, i, P, e) {
  const D = [], cx = P.x + P.w / 2, cy = P.y + P.h * 0.45; for (const q of RIDGE(i)) { const t = ss((e - q.at) / 0.16); if (t <= 0 || lie(i, q.x, q.y - 1) < 0.4) continue; const hx = cx - 10 + q.x * 0.2, hy = cy + q.lit * 30; plate(D, { x: q.x, y: q.y + 1.6 * (1 - t), z: q.up * t, a: q.w * 0.9 * (1 - t), tx: q.w * 0.7 * t, ty: (0.25 + q.lit) * 0.9 * t }, q.C.map(v => [hx + v[0], hy + v[1]]), hx, hy, 1.2, t, 0); }
  if (D.length) it.floes(P.im, rowsOf(i), boxOf(P), new Float32Array(D));
}

const HOLES = G.dams.map((D, i) => { const H = leaksOf[i].map(({ q }) => [q.x + q.side, seenAt(i, damAt(D, q.x)) + 2.6, 11.5 + 6 * q.w, 11 + 3.4 * q.w]); while (H.length < 2) H.push([0, 0, 0, 0]); H.push([0, 0, 0, 0]); return H.flat(); });
const NONE = new Array(53).fill(0), rims = i => (drawn(i) ? once('rims' + i, () => NONE.map((_, j) => rim(i, j * 2 - 1))) : NONE.map((_, j) => rim(i, j * 2 - 1)));
export function frozen(it, S, R, i, top, bottom) {
  const P = pondPic(i), D = G.dams[i]; if (!P || !D.ice || P.y > bottom || P.y + P.h < top) return; const W = S.world, K = iceOf(R, i), hit = K.hit != null ? R.clock - K.hit : -1, T = thin[i];
  if (T) {
    if (W.open[T.k] > 0 && K.hit == null) return;
    if (hit >= 0) return floes(it, R, K, i, P, top, bottom);
    const on = W.pond === i && W.push > 0.01, q = R.y - (W.up || 0), v = Math.hypot(S.vx || 0, S.speed || 1), head = on ? [(S.vx || 0) / v, (S.speed || 1) / v] : [0, 1], swell = on ? [R.x, q, ahead(W.push), 4.9 * ss(W.push * 1.1) + 0.3 * Math.min(1, W.push * 6)] : [0, 0, 9, 0];
    K.front = on ? [R.x, q, ahead(W.push) + 2, W.push] : null; return it.ice(P.im, rowsOf(i), boxOf(P), { hole: HOLES[i], swell, head, line: [0, 0, 0, 0], cut: rims(i) });
  }
  const e = K.rel != null ? R.clock - K.rel : W.free[i] === -9 ? 9 : -1, slid = slidAt(e); let line = [0, 0, 0, 0], cut = NONE;
  if (K.cut) { const s = K.side, order = Array.from({ length: 53 }, (_, j) => (s < 0 ? j : 52 - j)); cut = K.cut.slice(); let last = cut[order.find(j => cut[j] != null)] ?? seenAt(i, D.y0); for (const j of order) { if (cut[j] == null) cut[j] = last; last = cut[j]; } line = [K.rel != null ? (s < 0 ? 200 : -200) : K.tip + 1.2 * s, s, slid, 1]; }
  it.ice(P.im, rowsOf(i), boxOf(P), { hole: K.cut || e < 0 ? HOLES[i] : [...NONE.slice(0, 8), ...HOLES[i].slice(8)], swell: [0, 0, 9, 0], head: [0, 1], line, cut }); if (e > 0.5) ridge(it, i, P, e - 0.5);
}
export function poured(it, R, i, top, bottom) { const K = R.ice && R.ice.get(i), P = pondPic(i); if (K && K.floes && P && R.clock - K.hit < 9) floes(it, R, K, i, P, top, bottom, true); }

const broken = () => { const n = 4 + Math.floor(3 * Math.random() ** 1.4), w = 0.62 + 0.42 * Math.random(), A = Array.from({ length: n }, (_, i) => (i + 0.75 * Math.random()) / n * TAU); return A.map(a => { const k = 0.72 + 0.5 * Math.random(); return [Math.cos(a) * k * 1.12, Math.sin(a) * k * w]; }); };
const shard = (R, x, y, z, vx, vy, vz, r, life = 1.4, floor = 0) => (R.shards ||= []).push({ at: R.clock, x, y, z, vx, vy, vz, r, life, floor, a: TAU * Math.random(), w: (Math.random() - 0.5) * 9, tilt: Math.random() * 6, tw: 4 + 7 * Math.random(), clear: Math.random() < 0.55, snow: Math.random() < 0.5, P: broken() });
export function happens(R, k, a) {
  if (k === 'cutfree') { const K = iceOf(R, a), known = (K.cut || []).filter(v => v != null), last = K.side < 0 ? known.at(-1) : known[0]; K.rel = R.clock; if (K.cut) for (let j = 0; j < 53; j++) if (K.cut[j] == null && (j * 2 - 1 - K.tip) * K.side < 0) K.cut[j] = last + 0.25 * Math.abs(j * 2 - 1 - K.tip); }
  if (k === 'packed') {
    const i = G.leaks[a].dam, K = iceOf(R, i), D = G.dams[i], big = K.seal == null; K.seal ??= R.clock; const q = G.leaks[a], up = y => 0.115 * Math.max(0, y - D.y0);
    for (let j = 0; j < (big ? 46 : 20); j++) { const x = q.x + (big ? 58 : 24) * (Math.random() - 0.5), y = damAt(D, x), near = Math.abs(x - q.x) < 15 ? 1.4 : 1; if (y == null || rim(i, x) < seenAt(i, y) - 4) continue; shard(R, x, y - 1.5 * Math.random(), up(y) + 0.2, (Math.random() - 0.5) * 16, -6 + 13 * Math.random(), 4 + 11 * Math.random() * near, 0.5 + 1.3 * Math.random() * near, 1 + Math.random(), up(y)); }
    if (big) puffs(R, 60, (h, h2) => { const x = q.x + 62 * (h - 0.5), y = damAt(D, x) ?? q.y; return { x, y: y - 1, z: up(y), vx: (h2 - 0.5) * 14, vy: (Math.random() - 0.4) * 14, vz: 4 + 9 * h2, r: 0.4 + 1.1 * h2, life: 0.5 + 0.4 * h, g: 26, behind: 1 }; });
  }
  if (k === 'burst') {
    const i = pondOfGap(a), T = thin[i], K = iceOf(R, i), z = T.y - seenAt(i, T.y); K.hit = R.clock;
    const D = G.dams[i], top = x => damAt(D, x) ?? T.y, up = y => 0.115 * Math.max(0, y - D.y0), late = x => 0.26 * (Math.abs(x - T.x) / 22) ** 1.3;
    for (let j = 0; j < 58; j++) { const x = T.x + 46 * (Math.random() - 0.5), y = top(x) - 1 - 6 * Math.random(); shard(R, x, y, up(y), (x - T.x) * 0.7 + (Math.random() - 0.5) * 22, 12 + 44 * Math.random(), 7 + 20 * Math.random(), 0.45 + 2.4 * Math.random() ** 2.6, 1.1 + 0.6 * Math.random()); R.shards.at(-1).at += late(x) + 0.16 * Math.random(); }
    puffs(R, 110, (h, h2) => { const x = T.x + (h - 0.5) * 42, y = top(x) - 1 + 3 * (h2 - 0.5); return { at: R.clock + late(x) + 0.14 * Math.random(), x, y, z: up(y), vx: (h - 0.5) * 50, vy: 14 + 40 * Math.random(), vz: 6 + 24 * Math.random(), r: 0.5 + 1.7 * h2 * h2, life: 0.5 + 0.6 * Math.random(), g: 36, w: 1, behind: 1 }; });
  }
  if (k === 'leap' || k === 'over') { const K = iceOf(R, pondOfGap(N)); K.hit ??= R.clock; }
}
export function skates(S, R) {
  const W = S.world; if (R.shards) R.shards = R.shards.filter(b => R.clock - b.at < b.life); if (!R.dt || W.pond == null || W.pond < 0 || S.ended) return; const i = W.pond, K = iceOf(R, i), q = R.y - (W.up || 0), sl = clamp((S.vx || 0) / Math.max(20, S.speed), -3, 3), turn = clamp(Math.abs(sl) * 1.3, 0, 1), C = W.cut;
  { const L = K.marks.at(-1); if (!L || Math.hypot(L[0] - R.x, L[1] - q) > 0.5) K.marks.push([R.x, q, C && !C.off ? 1 : 0.6 * turn]); }
  if (C && !C.off) {
    if (!K.cut || K.side !== C.s || K.done) { K.cut = new Array(53).fill(null); K.side = C.s; K.tip = R.x; K.done = 0; for (let j = 0; j < 53; j++) { const d = (j * 2 - 1 - R.x) * C.s; if (d > -1) K.cut[j] = q - d * 0.25; } }
    if ((K.tip - R.x) * C.s > 0) { for (let j = 0; j < 53; j++) { const x = j * 2 - 1; if ((x - K.tip) * C.s <= 0.01 && (x - R.x) * C.s >= 0) K.cut[j] = q; } K.tip = R.x; }
  } else if (C && C.off) K.done = 1;
  const hard = C && !C.off ? 0.35 + 0.65 * turn : 0.05 + 0.5 * turn; R.th = (R.th || 0) + hard * R.dt * (R.calm ? 80 : 210); const h0 = Math.hypot(1, sl), dx = sl / h0, dy = 1 / h0, out = sl < 0 ? -0.35 : 0.35;
  while (R.th > 1) { R.th--; const h = Math.random(), h2 = Math.random(), sp = 14 + 30 * h2; bit(R, { x: R.x - dx * 1.2, y: R.y - dy * 1.2, z: (W.up || 0) + 0.3, vx: dx * 16 * h - dy * sp * out, vy: dy * 14 * h + sp * 0.75, vz: 4 + 10 * h, r: 0.22 + 0.55 * h2 * h2, life: 0.22 + 0.25 * h, g: 40, drag: 2.5, w: 1, behind: 1 }); }
}

export function scores(g, R, top, bottom, sx, sy, u) {
  if (!R.ice) return; g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  for (const [i, K] of R.ice) { const M = K.marks; if (M.length < 2 || K.hit != null || M.at(-1)[1] < top - 4 || M[0][1] > bottom + 4) continue; const slid = K.rel != null ? slidAt(R.clock - K.rel) : 0; if (slid > 1) continue;
    g.strokeStyle = '#eefaff'; for (const o of [-0.75, 0.75]) for (let j = 1; j < M.length; j++) { const [x, y, h] = M[j], [x0, y0] = M[j - 1]; if (y < top - 4 || y0 > bottom + 4 || y - y0 > 8) continue; const l = Math.hypot(x - x0, y - y0) || 1, nx = (y - y0) / l * o, ny = -(x - x0) / l * o * 0.8; g.globalAlpha = 0.35 + 0.45 * h; g.lineWidth = (0.16 + 0.34 * h) * u; g.beginPath(); g.moveTo(sx(x0 + nx), sy(y0 + ny)); g.lineTo(sx(x + nx), sy(y + ny)); g.stroke(); } }
  g.restore();
}
const wayOf = L => (L.way ||= (() => { const Q = [L.a, ...L.mid, L.b], out = [L.a]; for (let k = 1; k < Q.length; k++) { const p = Q[k - 1], q = Q[k], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(l / 1.1)); for (let j = 1; j <= n; j++) { const e = j / n, w = j < n ? 0.42 * (hash(L.h * 977 + k * 31 + j * 7) - 0.5) : 0; out.push([lerp(p[0], q[0], e) - (q[1] - p[1]) / (l || 1) * w, lerp(p[1], q[1], e) + (q[0] - p[0]) / (l || 1) * w]); } } return out; })());
export function cracks(g, R, top, bottom, sx, sy, u) {
  if (!R.ice) return; for (const [i, K] of R.ice) {
    if (!thin[i] || (!K.front && K.hit == null) || !pondPic(i)) continue; const hit = K.hit != null ? R.clock - K.hit : -1; if (hit > 0.4) continue; const P = pondPic(i); if (P.y > bottom || P.y + P.h < top) continue; if (K.front) K.last = K.front; if (!K.last || (hit < 0 && K.last[3] < 0.15)) continue; const fade = hit > 0 ? 1 - ss(hit / 0.4) : 1, [fx, fy, fr] = K.last, end = rim(i, thin[i].x);
    const bright = [[], [], []], slit = [[], [], []];
    for (const L of FLOES(i).lines) {
      const past = v => fr + 1 - (v[1] > fy - 6 ? Math.hypot((v[0] - fx) * 0.62, v[1] - fy) : 0), pa = past(L.a), pb = past(L.b); let t0 = K.open.get(L); const from = pa >= pb, my = (L.a[1] + L.b[1]) / 2, close = ss((my - end + 60) / 56), big = clamp(1.2 - L.n * 0.17, 0.2, 1) * (0.55 + 0.45 * close);
      if (t0 == null) { if (Math.max(pa, pb) < 0 || (hit < 0 && my < K.marks[0]?.[1] - 4)) continue; K.open.set(L, t0 = R.clock + 0.05 * L.n * L.h); } if (R.clock < t0 || L.h > 0.2 + 0.62 * ss((my - end + 106) / 70)) continue;
      if (Math.max(L.a[1], L.b[1]) < top - 2 || Math.min(L.a[1], L.b[1]) > bottom + 2) continue; const W = wayOf(L), n = W.length - 1, t = ss((R.clock - t0) / (0.10 + Math.hypot(L.b[0] - L.a[0], L.b[1] - L.a[1]) / 260)) * n; let was = null;
      for (let k = 0; k <= n && k <= t + 1; k++) { const v = W[from ? k : n - k], q = W[from ? Math.max(0, k - 1) : Math.min(n, n - k + 1)], e = Math.min(1, t - k + 1), x = k ? lerp(q[0], v[0], e) : v[0], y = k ? lerp(q[1], v[1], e) : v[1], on = lie(i, x, y) > 0.45; if (on && was) { const w = clamp(Math.floor(3 * big * (0.7 + 0.6 * hash(L.h * 331 + k))), 0, 2); (clearAt(i, x, y) > 0.4 ? bright : slit)[w].push(was[0], was[1], x, y); } was = on ? [x, y] : null; }
    }
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    const run = (Q, dx, dy, c, w, al) => { if (!Q.length) return; g.strokeStyle = c; g.lineWidth = w * u; g.globalAlpha = al * fade; g.beginPath(); for (let k = 0; k < Q.length; k += 4) { g.moveTo(sx(Q[k] + dx), sy(Q[k + 1] + dy)); g.lineTo(sx(Q[k + 2] + dx), sy(Q[k + 3] + dy)); } g.stroke(); };
    bright.forEach((Q, w) => { run(Q, 0.25, 0.3, '#06222c', 0.5 + 0.35 * w, 0.28); run(Q, 0, 0, '#bfe0e8', 0.34 + 0.3 * w, 0.42); run(Q, 0, 0, '#f6fcfd', 0.13 + 0.12 * w, 0.95); });
    slit.forEach((Q, w) => { run(Q, 0.14 + 0.05 * w, 0.16 + 0.05 * w, '#ffffff', 0.2 + 0.1 * w, 0.8); run(Q, 0, 0, '#5a7596', 0.24 + 0.2 * w, 0.6); run(Q, 0, 0, '#1d3448', 0.1 + 0.12 * w, 0.85); });
    g.restore();
  }
}
export function swirls(g, S, R, top, bottom, sx, sy, u) {
  G.leaks.forEach((q, n) => {
    const i = q.dam, K = R.ice && R.ice.get(i), e = K && K.rel != null ? R.clock - K.rel : S.world.leaks[n] > 0 ? 9 : -1, k = 1 - ss((e - 0.1) / 0.3), x = q.x + q.side, y = seenAt(i, damAt(G.dams[i], q.x)) - 3; if (k <= 0 || y < top - 10 || y > bottom + 10) return; const w = 0.62 + 0.3 * q.w;
    const a0 = g.globalAlpha; g.save(); g.fillStyle = '#04090b'; for (let j = 3; j > 0; j--) { g.globalAlpha = a0 * 0.3 * k; g.beginPath(); g.ellipse(sx(x), sy(y), 0.9 * j * w * u, 0.5 * j * w * u, 0, 0, TAU); g.fill(); }
    for (let j = 0; j < 26; j++) { const c = R.clock * (0.34 + 0.22 * hash(j)) + hash(j * 3 + n), t = c % 1, h = hash(j + 71 * Math.floor(c)), f = 1 - t, r = (0.7 + 7.4 * f ** 0.8) * w, a = TAU * h + 7.5 * (1 - f) ** 1.7 + R.clock * 1.6, chip = j % 7 === 0, z = (chip ? 0.36 : 0.05 + 0.10 * h) * u, X = sx(x + r * Math.cos(a)), Y = sy(y + 0.52 * r * Math.sin(a)); g.globalAlpha = a0 * k * (chip ? 0.95 : 0.75) * ss(t * 5) * (1 - ss((t - 0.86) / 0.14)); g.fillStyle = chip ? '#c9dde4' : '#e9edee'; const b = a + 0.45; g.beginPath(); g.ellipse(X, Y, z * (chip ? 1 : 3 + 3 * t), z * 0.7, Math.atan2(0.52 * Math.cos(b), -Math.sin(b)), 0, TAU); g.fill(); } g.restore();
  });
}
const HALF_ = (() => { const v = [SUN[0], SUN[1] + 0.7, SUN[2] + 0.7], l = Math.hypot(...v); return v.map(a => a / l); })();
export function shards(g, R, sx, sy, u, near = (h, f) => f()) {
  const A = []; for (const b of R.shards || []) {
    const e = R.clock - b.at; if (e < 0) continue; const land = (b.vz + Math.sqrt(b.vz * b.vz + 88 * Math.max(0, b.z - b.floor))) / 44, t = Math.min(e, land), slide = e > land ? (1 - Math.exp(-(e - land) * 4)) / 4 * 0.5 : 0, x = b.x + b.vx * (t + slide), y = b.y + b.vy * (t + slide), z = Math.max(b.floor, b.z + b.vz * t - 22 * t * t), turn = Math.min(1, Math.max(0, (land - t) / 0.12)), a = b.a + b.w * (t + slide), p = (b.tilt + b.tw * t) * turn, al = 1 - ss((e - b.life + 0.35) / 0.35);
    const ca = Math.cos(a), sa = Math.sin(a), cp = Math.cos(p), sp = Math.sin(p), to = (q, h) => { const v = q[1] * b.r, w = v * cp - h * sp, k = v * sp + h * cp, m = q[0] * b.r; return [m * ca - w * sa, m * sa + w * ca, k]; }, th = 0.34 * Math.min(b.r, 1.7) + 0.16, flip = cp - sp * ca > 0 ? 1 : -1;
    A.push({ x, y, z, al, b, to, th, flip, n: [sp * sa * flip, -sp * ca * flip, cp * flip] });
  }
  if (!A.length) return; g.save(); g.fillStyle = '#6a82b2'; for (const q of A) { const h = q.z - q.b.floor; if (h > 16) continue; g.globalAlpha = 0.40 * q.al * Math.exp(-h / 5); g.beginPath(); q.b.P.forEach((p, i) => { const v = q.to(p, 0), X = sx(q.x + v[0] + 1.15 * (h + v[2])), Y = sy(q.y - q.b.floor + v[1] + 0.8 * (h + v[2])); i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.fill(); }
  for (const q of A) near(q.z - q.b.floor, () => { g.globalAlpha = q.al; const face = (h, c) => { g.fillStyle = c; g.beginPath(); q.b.P.forEach((p, i) => { const v = q.to(p, h), X = sx(q.x + v[0]), Y = sy(q.y - q.z + v[1] - v[2]); i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.fill(); }, l = Math.max(0, q.n[0] * SUN[0] + q.n[1] * SUN[1] + q.n[2] * SUN[2]) / SUN[2], w = Math.min(1, 0.30 + 0.62 * l), c = (a, b) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], w))).join()})`;
    const line = (h, c, wide, al) => { g.strokeStyle = c; g.lineWidth = wide * u; g.globalAlpha = q.al * al; g.stroke(); }, flash = ss((q.n[0] * HALF_[0] + q.n[1] * HALF_[1] + q.n[2] * HALF_[2] - 0.93) / 0.06); g.lineJoin = 'round';
    if (!q.b.clear) { for (let k = 0; k < 4; k++) face(q.flip * q.th * (k / 3 - 1), k < 1 ? '#4a6f86' : k < 2 ? '#86a9bd' : '#c3d5e2'); face(q.flip * 0.02, c([128, 152, 192], [255, 251, 244])); return; }
    g.globalAlpha = q.al * 0.82; for (let k = 0; k < 3; k++) face(q.flip * q.th * (k / 3 - 1), k < 1 ? '#1f4d5e' : k < 2 ? '#3f7f90' : '#7fb6c2'); { const X = sx(q.x), Y = sy(q.y - q.z), r = q.b.r * u, G_ = g.createLinearGradient(X - r, Y - 0.7 * r, X + r, Y + 0.7 * r); G_.addColorStop(0, c([112, 150, 166], [218, 236, 240])); G_.addColorStop(0.5, c([84, 124, 142], [160, 198, 208])); G_.addColorStop(1, c([66, 104, 122], [118, 162, 176])); face(q.flip * 0.02, G_);
      if (q.b.snow && q.flip > 0) { const M = q.b.P.map((p, i) => { const v = q.to([p[0] * 0.86 + 0.1, p[1] * (i % 2 ? 0.8 : 0.6) - 0.06], q.flip * 0.03); return [sx(q.x + v[0]), sy(q.y - q.z + v[1] - v[2])]; }), n = M.length, half = i => [(M[i % n][0] + M[(i + 1) % n][0]) / 2, (M[i % n][1] + M[(i + 1) % n][1]) / 2];
      g.globalAlpha = q.al * 0.95; g.fillStyle = c([128, 152, 192], [255, 251, 244]); g.beginPath(); g.moveTo(...half(0)); for (let i = 1; i <= n; i++) g.quadraticCurveTo(...M[i % n], ...half(i)); g.fill(); } } g.beginPath(); q.b.P.forEach((p, i) => { const v = q.to(p, 0), X = sx(q.x + v[0]), Y = sy(q.y - q.z + v[1] - v[2]); i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); line(0, '#eefafc', 0.06 + 0.02 * q.b.r, 0.42);
    { const [A0, B0] = [q.b.P[0], q.b.P[Math.floor(q.b.P.length / 2)]], v0 = q.to([A0[0] * 0.8, A0[1] * 0.8], 0), v1 = q.to([B0[0] * 0.7 + 0.1, B0[1] * 0.7], 0); g.beginPath(); g.moveTo(sx(q.x + v0[0]), sy(q.y - q.z + v0[1] - v0[2])); g.lineTo(sx(q.x + v1[0]), sy(q.y - q.z + v1[1] - v1[2])); line(0, '#d8eff4', 0.09, 0.22); }
    if (flash > 0) { g.globalAlpha = q.al * flash * 0.9; face(q.flip * 0.03, '#ffffff'); } });
  g.restore();
}
export const running = (R, k) => { const K = R.ice && R.ice.get(G.leaks[k].dam), s = K && K.seal != null ? R.clock - K.seal : -1; return s < 0 ? 1 : s > 0.55 ? 0 : (1 - ss(s / 0.55)) * (0.75 + 0.25 * Math.sin(R.clock * 50)); };
