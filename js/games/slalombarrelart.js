import { BARREL, gapTo } from './slalombarrel.js';
import { groundAt } from './slalomorchard.js';
import { seenAt } from './slalomrise.js';
import { keep } from './slalompalette.js';
import { play } from '../core/sfx.js';
import { resting, restPics } from './slalomrest.js';

const { sin, cos, asin, floor, hypot, round, abs, min, max, sqrt } = Math, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const TAU = 6.28319, hash = n => { const s = sin(n * 127.1 + 311.7) * 43758.5453; return s - floor(s); }, pan = x => clamp((x - 50) / 60, -0.7, 0.7), snd = f => { try { f(); } catch {  } };
const MADE = {}; resting(() => { restPics(MADE); });
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

const W = 150, H = 110, DOTS = 11.6, ROUND = 256, STAVES = 16, HOOPS = [0.94, 0.62, 0.3];
const n2 = (x, y) => { const s = sin(x * 127.1 + y * 311.7) * 43758.5453; return s - floor(s); };
const grain = (x, y) => { const i = floor(x), j = floor(y), f = x - i, h = y - j, a = f * f * (3 - 2 * f), b = h * h * (3 - 2 * h); return lerp(lerp(n2(i, j), n2(i + 1, j), a), lerp(n2(i, j + 1), n2(i + 1, j + 1), a), b); };
const hide = () => MADE.hide || (MADE.hide = (() => {
  const D = new Float32Array(W * ROUND * 4);
  for (let j = 0, o = 0; j < ROUND; j++) for (let i = 0; i < W; i++, o += 4) {
    const t = clamp((i - W / 2 + 0.5) / DOTS / BARREL.half, -1, 1), th = j / ROUND * TAU, r = BARREL.r * (1 - 0.2 * t * t), st = j / ROUND * STAVES, id = floor(st), f = st - id, seam = min(f, 1 - f); let R, G, B, shine;
    if (HOOPS.some(h => abs(abs(t) - h) < 0.052)) { const w = 0.85 + 0.3 * grain(t * 9, th * 3), edge = 1 - 0.35 * ss((max(...HOOPS.map(h => 0.052 - abs(abs(t) - h))) < 0.012 ? 1 : 0)); R = 74 * w * edge; G = 70 * w * edge; B = 74 * w * edge; shine = 0.75; }
    else { const w = 0.78 + 0.34 * n2(id, 3) + 0.26 * (grain(t * 5 + id * 9, st * 22) - 0.5) + 0.12 * (grain(t * 30, st * 3) - 0.5), g = 1 - 0.62 * ss((0.075 - seam) / 0.075); R = 176 * w * g; G = 108 * w * g; B = 58 * w * g; shine = 0.22; }
    const bung = hypot(t * BARREL.half, (th - Math.PI) * r); if (bung < 0.62) { R = 58; G = 34; B = 22; } else if (bung < 0.85) { R *= 0.7; G *= 0.7; B *= 0.7; }
    D[o] = R; D[o + 1] = G; D[o + 2] = B; D[o + 3] = shine;
  }
  return D;
})());
const shape = () => MADE.shape || (MADE.shape = (() => {
  const L = []; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const t = (i - W / 2 + 0.5) / DOTS / BARREL.half; if (abs(t) > 1.01) continue; const r = BARREL.r * (1 - 0.2 * t * t), v = (j - H / 2 + 0.5) / DOTS / r; if (abs(v) > 1.03) continue;
    const c = clamp(v, -1, 1), z = sqrt(1 - c * c), a = 0.4 * BARREL.r / BARREL.half * t, l = sqrt(a * a + 1), cover = clamp((1.01 - abs(t)) * BARREL.half * DOTS, 0, 1) * clamp((1 - abs(v)) * r * DOTS + 0.5, 0, 1); L.push(j * W + i, i, asin(c) / TAU * ROUND, a / l, c / l, z / l, cover);
  }
  return Float32Array.from(L);
})());
const to = (row, i) => (((floor(row) % ROUND) + ROUND) % ROUND * W + i) * 4;
function picture(roll, a, blur) {
  const c = MADE.pic || (MADE.pic = canvas(W, H)), q = c.getContext('2d'), I = MADE.dots || (MADE.dots = q.createImageData(W, H)), D = I.data, T = hide(), P = shape(), ca = cos(a), sa = sin(a), lx = -0.55 * ca - 0.35 * sa, ly = 0.55 * sa - 0.35 * ca, lz = 0.76, on = roll / TAU * ROUND;
  for (let i = 0; i < P.length; i += 7) {
    const row = P[i + 2] + on, at = to(row, P[i + 1]), a2 = to(row - blur, P[i + 1]), a3 = to(row + blur, P[i + 1]), o = P[i] * 4, r = (T[at] + T[a2] + T[a3]) / 3, g_ = (T[at + 1] + T[a2 + 1] + T[a3 + 1]) / 3, b_ = (T[at + 2] + T[a2 + 2] + T[a3 + 2]) / 3, d = max(0, P[i + 3] * lx + P[i + 4] * ly + P[i + 5] * lz), hl = d > 0.8 ? T[at + 3] * d ** 18 : 0, e = 0.46 + 0.1 * P[i + 5] + 0.72 * d, cool = 1 - d;
    D[o] = r * e * (1 - 0.1 * cool) + 255 * hl; D[o + 1] = g_ * e + 244 * hl; D[o + 2] = b_ * e * (1 + 0.35 * cool) + 226 * hl; D[o + 3] = 255 * P[i + 6];
  }
  q.putImageData(I, 0, 0); return c;
}
export const barrelNow = (S, R) => { const B = S.world.barrel; if (!B) return null; const b = R.back || 0; return { ...B, x: B.x - B.vx * b, y: B.y - B.vy * b, z: B.z - (B.air ? B.vz * b : 0) }; };
export function drawBarrel(g, S, R, sx, sy, u) {
  const B = barrelNow(S, R), [X, Y, n] = seenAt(B.x, B.y, B.z + BARREL.r), c = picture((R.barrel && R.barrel.roll) || 0, -B.h, R.barrel ? clamp(abs(R.barrel.rate || 0) / 60 / TAU * ROUND * 0.36, 0, 5) : 0), w = W / DOTS * u, h = H / DOTS * u;
  g.save(); g.translate(sx(X), sy(Y)); g.scale(n, n); g.rotate(-B.h); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(c, -w / 2, -h / 2, w, h); g.restore();
}

const under = () => MADE.under || (MADE.under = (() => {
  const c = canvas(W, H), q = c.getContext('2d'), I = q.createImageData(W, H); for (let j = 0, o = 0; j < H; j++) for (let i = 0; i < W; i++, o += 4) {
    const x = (i - W / 2 + 0.5) / DOTS, y = (j - H / 2 + 0.5) / DOTS, l = BARREL.half - 0.5, t = clamp(x / l, -1, 1), r = BARREL.r * (1 - 0.2 * t * t) - 0.4, d = max(abs(x) - l, abs(y) - r); I.data[o] = SHADOW[0]; I.data[o + 1] = SHADOW[1]; I.data[o + 2] = SHADOW[2]; I.data[o + 3] = 255 * ss(0.5 - d / 1.5);
  }
  q.putImageData(I, 0, 0); return c;
})());
let SHADOW = [120, 140, 200];
const HOLLOW = [[-0.9, 0.42], [-0.78, 0.32], [-0.62, 0.25], [-0.42, 0.18], [-0.18, 0.13], [0.12, 0.1], [0.46, 0.08]], WIDE = 4.7;
const edge = (x, y, h, q, w) => { const s = q < 0 ? -1 : 1, e = q * w * (1 + abs(q) * (0.07 * (grain(y * 0.4, s * 7 + 20) - 0.5) + 0.05 * (grain(y * 1.3, s * 5 + 40) - 0.5))); return [x + e * cos(h), y - e * sin(h)]; };
export function barrelGround(g, S, R, sx, sy, u, { SUN, SHADE, shadeAt }) {
  const V = R.barrel; if (!V) return; const B = barrelNow(S, R), low = B ? B.y - 0.5 : 1e9, runs = [], sunny = hypot(...SUN); let run = null;
  for (const p of V.trail) { if (p[1] > low) break; if (!run || p[4]) runs.push(run = []); run.push(p); }
  for (const L of runs) {
    const n = L.length, left = L[n - 1][6], shut = left == null ? 0 : ss((R.t - left) / 0.4), open = left == null && B && L === runs.at(-1) && !B.air; if (n < 3 || (n < 14 && shut === 1)) continue;
    const e01 = d => (d >= 1 ? 1 : sqrt(max(0, 1 - (1 - d) ** 2))), w = i => { const k = n - 1 - i, end = open ? 0.8 + 0.2 * ss(k / 5) : 1 - shut * (1 - e01(k / 5)); return e01(i / 5) * end; };
    const at = (i, q, r = WIDE) => { const [x, y] = edge(L[i][0], L[i][1], L[i][2], q, r * w(i)), [X, Y] = seenAt(x, y, groundAt(x, y)); return [sx(X), sy(Y)]; };
    const face = L.map(p => clamp((cos(p[2]) * SUN[0] - sin(p[2]) * SUN[1]) / sunny, -1, 1)), side = face.reduce((a, b) => a + b, 0) < 0 ? -1 : 1;
    const top = at(0, 0)[1], foot = at(n - 1, 0)[1], soft = min(0.45, 7 * u / max(1, foot - top)), inks = {};
    const ink = c => inks[c] || (inks[c] = (() => { const G = g.createLinearGradient(0, top, 0, max(foot, top + 1)); G.addColorStop(0, L[0][4] || L[0] === V.trail[0] ? c + '00' : c); G.addColorStop(soft, c); if (shut) { G.addColorStop(1 - soft, c); G.addColorStop(1, c + round(255 * (1 - shut)).toString(16).padStart(2, '0')); } return G; })());
    const all = n < 14 ? 1 - shut : 1, band = (q0, q1, c, a, r) => { g.globalAlpha = a * all; g.fillStyle = ink(c); g.beginPath(); for (let i = 0; i < n; i++) g[i ? 'lineTo' : 'moveTo'](...at(i, q0 * side, r)); for (let i = n - 1; i >= 0; i--) g.lineTo(...at(i, q1 * side, r)); g.fill(); };
    const line = (q, c, wide, a) => { g.strokeStyle = ink(c); g.lineWidth = wide * u; g.globalAlpha = a * all; g.beginPath(); for (let i = 0; i < n; i++) g[i ? 'lineTo' : 'moveTo'](...at(i, q * side)); g.stroke(); };
    g.save(); if (open) { const [X, Y] = seenAt(B.x, B.y, B.z + BARREL.r), c = cos(B.h) * 1e4, s = -sin(B.h) * 1e4, x = sx(X), y = sy(Y); g.beginPath(); g.moveTo(x - c, y - s); g.lineTo(x + c, y + s); g.lineTo(x + c + s, y + s - c); g.lineTo(x - c + s, y - s - c); g.clip(); }
    g.lineCap = g.lineJoin = 'round'; g.globalCompositeOperation = 'multiply';
    for (const r of [WIDE + 0.35, WIDE + 0.12, WIDE - 0.12]) band(-1, 1, '#dfe5f8', 0.2, r);
    for (const [q, a] of HOLLOW) band(-1.02, q, '#b1beeb', a);
    for (const h of HOOPS) for (const s of [-1, 1]) { line(s * h * 0.97, '#c3cdf0', 0.75, 0.32); line(s * h * 0.97 - 0.03 * side, '#b4c0ea', 0.24, 0.3); }
    g.globalCompositeOperation = 'source-over'; for (const [q, wide, a] of [[0.95, 0.75, 0.5], [1.05, 0.35, 0.55], [-1.09, 0.45, 0.3]]) { g.strokeStyle = '#fffdf8'; g.lineWidth = wide * u; for (let i = 1; i < n; i++) { const k = a * (1 - 0.75 * shadeAt(L[i][0] + 4 * side, L[i][1])) * (0.65 + 0.5 * grain(L[i][1] * 0.5, 9 + q)) * all * (1 - shut * (1 - ss((n - 1 - i) / 12 - 0.35))) * (L[0][4] || L[0] === V.trail[0] ? ss(i / 9 - 0.25) : 1); if (k < 0.03) continue; g.globalAlpha = min(1, k); g.beginPath(); g.moveTo(...at(i - 1, q * side)); g.lineTo(...at(i, q * side)); g.stroke(); } }
    for (let i = 2; i < n - 1; i++) { const [x, y, , , , q] = L[i], h = hash(q * 97 + 3), s = h < 0.5 ? -1 : 1; if (q > 0.42) continue; const X0 = x + s * (5.2 + 2.2 * hash(h * 31)), Y0 = y + h, r = 0.14 + 0.34 * q, [X, Y] = seenAt(X0, Y0, groundAt(X0, Y0)); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.55; g.fillStyle = '#a9b8e6'; g.beginPath(); g.arc(sx(X) + r * 0.7 * u, sy(Y) + r * 0.5 * u, r * u, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.9 - 0.45 * shadeAt(X0, Y0); g.fillStyle = '#fbfaff'; g.beginPath(); g.arc(sx(X), sy(Y), r * u, 0, 7); g.fill(); }
    g.restore();
  }
  if (!B) return; const z = B.air ? V.low ?? groundAt(B.x, B.y) : B.z, up = max(0, B.z - z), x = B.x + up * SUN[0], y = B.y + up * SUN[1], [X, Y] = seenAt(x, y, B.air ? z : groundAt(x, y)), much = 1 - 0.6 * shadeAt(x + 4, y); SHADOW = String(SHADE).split(',').map(Number);
  const put = (dx, dy, k, a) => { g.globalAlpha = a; g.save(); g.translate(sx(X) + dx * u, sy(Y) + dy * u); g.rotate(-B.h); g.drawImage(under(), -W / DOTS / 2 * u * k, -H / DOTS / 2 * u * k, W / DOTS * u * k, H / DOTS * u * k); g.restore(); };
  g.save(); g.globalCompositeOperation = 'darken'; put(1.9, 1.3, 1 + 0.02 * up, 0.72 * much * (1 - 0.55 * ss(up / 14))); if (up < 1.5) { g.globalCompositeOperation = 'multiply'; put(0.7, 0.6, 1, 0.45 * (1 - up / 1.5)); } g.restore();
}

export function barrelSeen(S, R, puffs) {
  const B = S.world.barrel; if (!B) return; const V = R.barrel || (R.barrel = { roll: 0, trail: [], x: B.x, y: B.y, turn: 0 }), dx = B.x - V.x, dy = B.y - V.y, go = hypot(dx, dy); V.x = B.x; V.y = B.y; if (go > 30 || !(R.dt > 0)) return;
  if (!B.air) V.rate = go / R.dt / BARREL.r; V.roll -= (V.rate || 0) * R.dt; { const g = groundAt(B.x, B.y); V.low = V.low == null || !B.air ? g : V.low + (g - V.low) * min(1, R.dt * 11); }
  const L = V.trail, l = L.at(-1); if (B.air || (B.m === 'out' && groundAt(B.x + B.side * 5, B.y) > -2)) { if (!V.off && l) l[6] = R.t; V.off = 1; }
   else if (!l || hypot(B.x - l[0], B.y - l[1]) > 0.8) { L.push([B.x, B.y, B.h, groundAt(B.x, B.y), V.off ? 1 : 0, hash(floor(B.y * 3))]); V.off = 0; if (L.length > 240) L.shift(); }
  const c = cos(B.h), s = -sin(B.h), along = q => { const a = (q - 0.5) * 9.4; return { x: B.x + a * c + 2.6 * s, y: B.y + a * s - 2.6 * c }; };
  if (!B.air) puffs(R, R.t, 2, (q, q2) => ({ ...along(q), z: B.z + 0.6, vx: 16 * (q - 0.5) - 0.25 * B.vx, vy: 8 * q2, vz: 5 + 12 * q2, r: 0.6 + 1.2 * q2, life: 0.4 + 0.4 * q, g: 30 }));
  const n = floor(-V.roll / 4); if (n !== V.turn) { V.turn = n; const k = clamp(1.15 - abs(B.y - S.y) / 90, 0.2, 1); if (R.live && !B.air) snd(() => play(n % 2 ? 'log1' : 'log2', { gain: 0.3 * k, rate: 0.72 + 0.12 * hash(n), lp: 1500, pan: pan(B.x) })); }
}
export function barrelHappens(k, a, b, c, d, S, R, puffs) {
  const B = S.world.barrel;
  if (k === 'barrel') { if (R.live) snd(() => { play('clatter1', { gain: 0.5, rate: 0.7, lp: 2200, pan: B ? pan(B.x) : 0 }); play('thud3', { gain: 0.5, rate: 0.7, delay: 0.1, lp: 1200, pan: B ? pan(B.x) : 0 }); }); }
  else if (k === 'thump' && B) { const c = cos(B.h), s = -sin(B.h); puffs(R, R.t, 30, (h, h2) => { const a = 12.5 * (h - 0.5), k = hash(h * 91 + h2 * 17), back = 2.8 + 3.2 * k; return { x: B.x + a * c + back * s, y: B.y + a * s - back * c, z: B.z + 0.3 + 1.2 * k, vx: 3.4 * a * c + 10 * (k - 0.5), vy: B.vy * (0.25 + 0.4 * k) + 3.4 * a * s, vz: 3 + 24 * k * h2, r: 0.4 + 1.5 * k * k, life: 0.35 + 0.5 * h2, g: 44 }; }); if (R.live) snd(() => { play('trunk1', { gain: min(1, 0.4 + a / 60), rate: 0.6, lp: 1600, pan: pan(B.x) }); play('snowfall', { gain: 0.5, rate: 1.1, delay: 0.05, pan: pan(B.x) }); }); }
  else if (k === 'knock') { puffs(R, R.t, 26, (h, h2) => { const k = hash(h * 53 + h2 * 29); return { x: a + 3.2 * c + 3 * (h - 0.5), y: b + 2 + 3 * (k - 0.5), z: (B ? B.z : 0) + 0.3 + k, vx: 40 * (h - 0.5), vy: 26 + 34 * k, vz: 4 + 20 * h2, r: 0.35 + 1.3 * k * k, life: 0.35 + 0.45 * h2, g: 44 }; }); if (R.live) snd(() => { play('trunk1', { gain: 0.95, rate: 0.85, pan: 0.3 * c }); play('clatter2', { gain: 0.6, rate: 0.75, delay: 0.03, lp: 3600, pan: 0.3 * c }); play('plop1', { gain: 0.6, rate: 0.7, delay: 0.06 }); }); }
}

const STANDS = 2.5;
export function roundBarrel(B, a, to) {
  if (!B || B.m === 'out') return to; const dy = a.y - B.y + STANDS; if (abs(dy) > 22) { a.bs = 0; return to; } const room = 11.5 * sqrt(1 - (dy / 22) ** 2), s = a.bs || (a.bs = a.x < B.x ? -1 : 1); return (to - B.x) * s < room ? B.x + s * room : to;
}
export function offBarrel(B, L, hit) {
  if (!B) return;
  for (const a of L) { if (abs(a.y - B.y) > 26 || abs(a.x - B.x) > 14 || a.z - groundAt(a.x, a.y) > 5) continue; const [d, nx, ny] = gapTo(B, a.x, B.y + (a.y - a.z - a.r) - (B.y - B.z - BARREL.r)), deep = a.r + 0.3 - d; if (deep <= 0) continue; if (B.m === 'out') { const s = a.y < B.y ? -1 : 1; a.y += s * deep; a.vy += s * 4; continue; } a.x += nx * deep; a.y += ny * deep;
    const v = (a.vx - B.vx) * nx + (a.vy - B.vy) * ny; if (v < 0) { a.vx -= 1.4 * v * nx; a.vy -= 1.4 * v * ny; if (hit) hit(a, -v); } }
}
