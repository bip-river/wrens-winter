import { LAY as G } from './slalomlakelay.js';
import { POLES, gapAt, wayAt } from './slalomlake.js';
import { draws } from './slalomluck.js';
import { keep } from './slalompalette.js';
import { allAt, isUp, seenAt } from './slalomrise.js';
import { resting } from './slalomrest.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const turnTo = (a, b, t) => a + ((((b - a) % TAU) + TAU * 1.5) % TAU - Math.PI) * t;

export const NIGHT = { from: 1690, over: 480, dark: [100, 114, 186], near: [206, 204, 238], shore: [138, 148, 214], all: [218, 218, 240], steps: 10 };
export const nightAt = y => ss((y - NIGHT.from) / NIGHT.over);
const toward = (q, m) => `rgb(${q.map(v => Math.round(lerp(255, v, m)))})`;
export const duskOf = y => { const n = Math.round(nightAt(y) * NIGHT.steps) / NIGHT.steps; return n ? toward([136, 146, 212], n) : null; };
const [DARK0, CELL, DARKS] = G.dark || [0, 4, ''], ACROSS = 45;
export const bareAt = (x, y) => { const i = Math.floor((x + 40) / CELL), j = Math.floor((y - DARK0) / CELL); return i < 0 || i >= ACROSS || j < 0 ? 0 : (parseInt(DARKS[j * ACROSS + i] || '0', 16) || 0) / 15; };
export function nightfall(g, R, top, bottom, sx, sy, u, at, light = false) {
  const n = nightAt(R.y); if (n < 0.01) return; g.save(); g.globalCompositeOperation = 'multiply';
  if (light) g.fillStyle = toward(NIGHT.all, n); else { const far = ss((R.y - G.ice[1] + 60) / 260), dark = NIGHT.dark.map((v, i) => lerp(v, NIGHT.shore[i], far)); const X = sx(at[0]), Y = sy(at[1]), f = g.createRadialGradient(X, Y, 12 * u, X, Y, 105 * u); f.addColorStop(0, toward(NIGHT.near, n)); f.addColorStop(0.45, toward(NIGHT.near.map((v, i) => (v + dark[i]) / 2), n)); f.addColorStop(1, toward(dark, n)); g.fillStyle = f; }
  g.fillRect(sx(-80), sy(top - 160), 260 * u, (bottom - top + 320) * u); g.restore();
}
const STARS = Array.from({ length: 120 }, (_, i) => { const band = i % 5 < 2, q = hash(i * 1.7 + 3); return [band ? 8 + 74 * q + 26 * (hash(i * 5.9) - 0.5) : -36 + 172 * q, band ? 1 - q * 0.9 + 0.18 * (hash(i * 9.1) - 0.5) : hash(i * 3.3 + 1), 0.13 + 0.42 * hash(i * 7.1 + 2) ** 4, hash(i * 2.3), i % 7 === 0 ? 2 : 1]; });
export function stars(g, S, R, soft, top, bottom, sx, sy, u) {
  const n = ss((nightAt(R.y) - 0.25) / 0.6); if (n < 0.02 || !soft[0]) return; const tall = bottom - top;
  g.save(); g.globalCompositeOperation = 'lighter'; const dab = (im, x, y, r, a) => { g.globalAlpha = a; g.drawImage(im, sx(x) - r * u, sy(y) - r * u, 2 * r * u, 2 * r * u); };
  for (const [x, q, r, h, c] of STARS) {
    const y = top + q * tall; if (y < G.ice[0] || y > G.ice[1]) continue; const b = bareAt(x, y); if (b < 0.35) continue; const a = n * b * (0.45 + 0.55 * h) * (0.8 + 0.2 * Math.sin(R.wind * (3 + 4 * h) + h * 40)); dab(soft[c], x, y, r * 1.7, Math.min(1, a * 1.2)); if (r > 0.26) dab(soft[1], x, y, r * 6, a * 0.26);
  }
  const t = R.star != null ? (R.d - R.star) / 0.85 : 9; if (t < 1) for (let i = 0; i < 26; i++) { const q = t * 1.25 - i * 0.011; if (q < 0 || q > 1) continue; const x = lerp(96, 6, q), y = top + tall * lerp(0.42, 0.66, q); dab(soft[1], x, y, 1.1 - 0.035 * i, 0.85 * (1 - i / 26) * Math.sin(Math.PI * Math.min(1, t * 1.05)) * Math.max(0.25, bareAt(x, y))); }
  g.restore();
}
const LAMPS = [...[...G.three, ...G.four].flatMap(([x, w, y]) => [[x - w / 2 - 1.6, y + 1.2], [x + w / 2 + 1.6, y + 1.2]]), ...[-1, 1].flatMap(e => [0, 1].map(q => [G.ramps[2][3] + e * (G.ramps[2][4] + (q ? 5 : 11.5)), G.ramps[2][0] - q * G.ramps[2][1] + 1.5])), ...[[1884, 14], [2050, 13]].flatMap(([y, d]) => [-1, 1].map(e => [gapAt(y) + e * d, y]))];
const flick = (R, i) => 0.9 + 0.1 * Math.sin(R.wind * 9 + i * 2.1) * Math.sin(R.wind * 5.3 + i);
export const lamps = (T, R, u, sx, sy, top, bottom) => LAMPS.forEach(([x, y], i) => { if (y < top - 4 || y > bottom + 6) return; T.push({ y, real: g => keep(() => { const X = sx(x), Y = sy(y), n = nightAt(R.y) * flick(R, i); g.save(); g.fillStyle = '#2a1c22'; g.fillRect(X - 0.75 * u, Y - 0.35 * u, 1.5 * u, 0.45 * u); g.fillRect(X - 0.62 * u, Y - 2.5 * u, 1.24 * u, 0.4 * u); g.fillStyle = `rgb(255,${Math.round(lerp(196, 226, n))},${Math.round(lerp(120, 160, n))})`; g.fillRect(X - 0.5 * u, Y - 2.15 * u, 1 * u, 1.85 * u); g.fillStyle = '#2a1c22'; g.fillRect(X - 0.06 * u, Y - 2.15 * u, 0.12 * u, 1.85 * u); g.strokeStyle = '#2a1c22'; g.lineWidth = 0.18 * u; g.beginPath(); g.arc(X, Y - 2.5 * u, 0.5 * u, Math.PI, 0); g.stroke(); g.restore(); }, null, []) }); });
export function glows(g, R, soft, top, bottom, sx, sy, u) {
  const n = nightAt(R.y); if (n < 0.02 || !soft[2]) return; g.save(); g.globalCompositeOperation = 'lighter'; const dab = (x, y, rx, ry, a) => { g.globalAlpha = a; g.drawImage(soft[2], sx(x) - rx * u, sy(y) - ry * u, 2 * rx * u, 2 * ry * u); };
  LAMPS.forEach(([x, y], i) => { if (y < top - 14 || y > bottom + 14) return; const f = n * flick(R, i); dab(x, y - 1.2, 9, 8, 0.34 * f); dab(x, y - 9, 5, 6, 0.20 * f); dab(x, y - 1.2, 2.2, 2.4, 0.8 * f); const b = bareAt(x, y + 6); if (b > 0.2) { const w = 0.25 * Math.sin(R.wind * 4 + i); dab(x + w, y + 6.5, 0.8, 7, 0.42 * f * b); } });
  g.restore();
}

const BODY = [[0, 0.012], [0.05, 0.05], [0.14, 0.082], [0.28, 0.112], [0.45, 0.096], [0.65, 0.056], [0.82, 0.02], [0.9, 0.014]];
const wideAt = (T, s) => { let k = 0; while (k < T.length - 2 && T[k + 1][0] < s) k++; const [a, p] = T[k], [b, q] = T[k + 1]; return lerp(p, q, ss((s - a) / (b - a))); };
function fish(g, X, Y, dir, L, p, sw, c, a, T = BODY, n = 9) {
  const cs = Math.sin(dir), sn = Math.cos(dir), at = (s, o) => { const w = L * 0.11 * sw * (0.12 + s * s) * Math.sin(p - s * 4.6), l = L * (0.42 - s); return [X + cs * l + sn * (w + o * L), Y + sn * l - cs * (w + o * L)]; };
  g.globalAlpha = a; g.fillStyle = c[2]; g.beginPath(); for (const e of [-1, 1]) { g.moveTo(...at(0.2, e * 0.07)); g.lineTo(...at(0.36, e * 0.19)); g.lineTo(...at(0.31, e * 0.06)); g.moveTo(...at(0.54, e * 0.05)); g.lineTo(...at(0.65, e * 0.12)); g.lineTo(...at(0.62, e * 0.04)); } g.moveTo(...at(0.87, 0.012)); g.lineTo(...at(1.02, 0.07)); g.lineTo(...at(0.965, 0)); g.lineTo(...at(1.02, -0.07)); g.lineTo(...at(0.87, -0.012)); g.fill();
  const side = (k, col) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i <= n; i++) g[i ? 'lineTo' : 'moveTo'](...at(0.9 * i / n, k * wideAt(T, 0.9 * i / n))); for (let i = n; i >= 0; i--) g.lineTo(...at(0.9 * i / n, -k * wideAt(T, 0.9 * i / n))); g.closePath(); g.fill(); }; side(1, c[1]); side(0.62, c[0]);
}
const CHAR = ['#20383c', '#5d7a68', '#f08a4c'];
export const SHOALS = [[7, 226, 16, 10]];
const SHOAL = SHOALS.map(([o, y, n, w], k) => { const x = clamp(wayAt(y) + o, 14, 86); return { x, y, dir: 1.2 * (k % 2 ? 1 : -1) + 0.4 * k, f: Array.from({ length: n }, (_, i) => { const r = j => hash(k * 91.7 + i * 7.3 + j * 13.9), a = TAU * r(1), d = Math.sqrt(r(2)) * w; return { dx: Math.cos(a) * d * 1.25, dy: Math.sin(a) * d, r1: r(3), r2: r(4), r3: r(5), L: 3.4 + 1.6 * r(6) }; }) }; });
const DEEP = 10;
function shoals(g, S, R, top, bottom, sx, sy, u) {
  const cast = isUp() ? 3.4 : 2.1;
  const D = R.shoals ||= (r => SHOAL.map(s => (r ? { ...s, x: clamp(s.x + r.of([-15, -7, 0, 5]), 14, 86), y: r.near(s.y, 26), dir: TAU * r() } : s)))(draws(S, 'shoal'));
  D.forEach((s, k) => {
    if (s.y < top - 60 || s.y > bottom + 24) return; if (R.shoal[k] == null && R.y > s.y - 58) R.shoal[k] = R.d; const e = R.shoal[k] != null ? R.d - R.shoal[k] : -1, cx = lerp(s.x, R.x, 0.35), t = R.wind;
    for (const f of s.f) {
      let x = s.x + f.dx + 1.6 * Math.sin(t * 0.5 + f.r1 * 9), y = s.y + f.dy + 1.2 * Math.cos(t * 0.43 + f.r2 * 9), dir = s.dir + 0.35 * Math.sin(t * 0.6 + f.r3 * 7), sw = 0.5, p = t * 6 + f.r1 * 9, a = 1; const w = e - 0.16 * f.r2;
      if (w > 0) { const out = Math.atan2(x - cx + 6 * (f.r3 - 0.5), y - s.y + 9 + 5 * f.r1), D = 19 + 26 * f.r2, go = D * (1 - Math.exp(-3.1 * w)) + 3.5 * w; x += Math.sin(out) * go; y += Math.cos(out) * go; dir = turnTo(dir, out + 0.3 * Math.sin(w * 3 + f.r1 * 6), ss(w / 0.13)); sw = 0.5 + 1.5 * Math.exp(-1.8 * w); p += 20 * (1 - Math.exp(-2.2 * w)); a = 1 - ss((w - 1.6) / 1.4); }
      if (a < 0.02 || y < top - 4 || y > bottom + 4) continue; const X = sx(x), Y = sy(y);
      { g.globalAlpha = 0.24 * a; g.fillStyle = '#081416'; g.save(); g.translate(X + cast * u, Y + 0.7 * cast * u); g.rotate(-dir); g.beginPath(); g.ellipse(0, 0, 0.13 * f.L * u, 0.46 * f.L * u, 0, 0, TAU); g.fill(); g.restore(); }
      fish(g, X, Y, dir, f.L * u, p, sw, CHAR, 0.86 * a);
    }
  });
}
export function under(g, S, R, top, bottom, sx, sy, u) { g.save(); allAt(g, -DEEP, sx, sy); g.lineCap = g.lineJoin = 'round'; shoals(g, S, R, top, bottom, sx, sy, u); g.restore(); }

function line(x, y, dir, n, step, seed, w, D) { const P = [[x, y, 0]]; let d = dir, off = 0; for (let i = 1; i <= n; i++) { off = off * 0.8 + (hash(seed + i * 3.7) - 0.5) * 0.62; const s = step * (0.5 + hash(seed + i * 9.1)); if (hash(seed * 1.3 + i * 5.1) < 0.08) d += (hash(seed + i) - 0.5) * 0.7; x += Math.sin(d + off) * s; y += Math.cos(d + off) * s; P.push([x, y, P[i - 1][2] + s]); } return { P, w, D }; }
export function crack(R, x, y, dir, long, w = 0.34) {
  const seed = x * 3.1 + y, n = Math.round(long / 4.2), main = line(x, y, dir, n, 4.2, seed, w, 0), all = [main]; for (let i = 0; i < Math.round(long / 32); i++) { const k = 2 + Math.floor(hash(seed + i * 21.3) * (n - 6)), p = main.P[k]; if (p) all.push(line(p[0], p[1], dir + (hash(seed + i * 7) < 0.5 ? -1 : 1) * (0.5 + 0.6 * hash(seed + i * 11)), 4 + Math.floor(9 * hash(seed + i * 5)), 3.2, seed + i * 40, w * 0.55, p[2])); }
  R.cracks.push({ at: R.d, all, v: 330 }); if (R.cracks.length > 14) R.cracks.shift();
}
export function burst(R, x, y, k) { const n = 5 + Math.round(3 * k); for (let i = 0; i < n; i++) { const a = TAU * (i + 0.6 * hash(x + i * 3.3)) / n; R.cracks.push({ at: R.d, all: [line(x, y, a, 4 + Math.round((3 + 5 * k) * hash(y + i * 7.7)), 3, x + y * 1.7 + i * 31, 0.36, 0)], v: 210 }); } while (R.cracks.length > 24) R.cracks.shift(); }
export function cracks(g, R, top, bottom, sx, sy, u) {
  g.save(); g.lineCap = g.lineJoin = 'round'; for (const c of R.cracks) { const t = R.d - c.at, a = 1 - 0.45 * ss((t - 0.5) / 2); for (const { P, w, D } of c.all) {
    const far = t * c.v - D; if (far <= 0) continue; const Q = []; for (let i = 0; i < P.length; i++) { if (P[i][2] <= far) Q.push(P[i]); else { const p = P[i - 1], q = (far - p[2]) / (P[i][2] - p[2]); Q.push([lerp(p[0], P[i][0], q), lerp(p[1], P[i][1], q)]); break; } } if (Q.length < 2 || Math.max(Q[0][1], Q.at(-1)[1]) < top - 5 || Math.min(Q[0][1], Q.at(-1)[1]) > bottom + 5) continue;
    const path = (dx, dy) => { g.beginPath(); Q.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](sx(x + dx), sy(y + dy))); g.stroke(); }; const hot = Math.exp(-t * 2.2);
    g.strokeStyle = '#bfeaff'; for (const [m, h] of [[6, 0.035], [3.6, 0.06]]) { g.globalAlpha = h * (1 + 2.2 * hot) * a; g.lineWidth = w * m * u; path(0.25, 0.45); } g.globalAlpha = (0.7 + 0.3 * hot) * a; g.strokeStyle = '#f4fcff'; g.lineWidth = w * u; path(0, 0); } } g.restore();
}

export const SWANS = { home: [[15, 701, 0.5], [25, 712, -0.4], [33, 697, 0.2], [73, 703, -0.6], [85, 713, 0.3]], slot: [[-46, 30, 0], [-41, 4, 3], [-29, 24, 7], [31, 6, 4], [43, 28, 8]], wide: 17, off: 572, leave: 930, back: 2412, beat: 3.5 };
export function swansFor(r) {
  if (!r) return SWANS.home.map((home, i) => ({ home, slot: SWANS.slot[i], late: -14 * i }));
  const m = r() < 0.5 ? -1 : 1, late = [-22, -14, -44, -6, 62];
  return SWANS.home.map(([x, y, a], i) => { const [ox, oy, oz] = SWANS.slot[i]; return { home: [50 + m * (r.near(x, 2.2) - 50), r.near(y, 2.5), r.near(0, 0.7)], slot: [m * ox, r.near(oy, 3), oz], late: r.near(late[i], 5) }; });
}
const newSwan = (i, x, y, z, st) => ({ i, x, y, z, vx: 0, vy: 0, vz: 0, p: hash(i * 3.3), st, a: 0 });
export function moveSwans(S, R, splash, flap) {
  const W = S.world, dt = R.dt, v = S.ended ? 0 : S.speed, H = R.flock ||= swansFor(draws(S, 'swans')); let F = R.swans; if (!F) F = R.swans = R.y < SWANS.leave ? H.map(({ home: [x, y, a] }, i) => Object.assign(newSwan(i, x, y, 0, 'rest'), { a })) : [];
  if (R.y > SWANS.back && !R.again && R.y < SWANS.back + 90) { R.again = 1; H.forEach(({ slot: [dx, , dz] }, i) => F.push(Object.assign(newSwan(i, clamp(50 + dx * 1.05, 4, 96), R.y - 78 - 9 * i, 20 + dz, 'join'), { vy: v + 34 }))); flap(1); }
  if (!(dt > 0)) return;
  for (const s of F) { s.px = 0; if (s.st === 'rest') continue; for (const q of F) { const dx = s.x - q.x, dy = (s.y - s.z) - (q.y - q.z), d = Math.hypot(dx, dy * 0.9); if (q !== s && d < SWANS.wide) s.px += (Math.sign(dx) || (s.i < q.i ? -1 : 1)) * (1 - d / SWANS.wide); } }
  for (const s of F) {
    const [ox, oy, oz] = H[s.i].slot, e = Math.sign(ox); s.p += dt * SWANS.beat * (s.st === 'run' ? 1.25 : 1) * (0.94 + 0.12 * hash(s.i * 9.1));
    if (s.st === 'rest') { s.x += 0.35 * Math.sin(R.d * 0.5 + s.i * 2) * dt; if (R.y > SWANS.off + H[s.i].late) { s.st = 'run'; s.t = R.d; flap(0.8); } continue; }
    if (s.st === 'run') { s.a = lerp(s.a, 0, Math.min(1, 6 * dt)); const q = R.d - s.t; if (q < 0.25) { s.up = 1; s.p = 0.02; continue; } s.vy += (74 - s.vy) * Math.min(1, 1.15 * dt * (0.6 + q)); s.vx += (e * 5 - s.vx) * 2 * dt; if (s.vy > 38) s.vz = lerp(s.vz, 11, 2.5 * dt); if (s.z < 1.5) splash(s, clamp(s.vy / 40, q < 0.5 ? 0.8 : 0.2, 1)); if (s.z > 5) s.st = 'fly'; }
    else {
      const go = s.st === 'fly' && R.y > SWANS.leave, on = s.st === 'join' && (W.st === 'home' && !W.fly || S.ended), tx = go ? 50 + e * 175 : clamp(lerp(50, R.x, 0.45) + ox, 5, 95), ty = on ? s.y + 60 : R.y + oy + (go ? 30 : 0), tz = (go ? 26 : on ? 34 : clamp(R.up, 0, 60) * 0.85 + 7) + oz, k = go || on ? 1.1 : 3.4;
      s.vx += ((tx - s.x) * k * 0.8 - 2.6 * s.vx) * dt; s.vy += (on ? (78 - s.vy) * 1.5 : clamp((ty - s.y) * k, -70, 70) + 2.7 * (v - s.vy)) * dt; s.vz += ((tz - s.z) * 3 - 3 * s.vz) * dt; s.a = lerp(s.a, clamp(Math.atan2(s.vx, Math.max(20, s.vy)), -1.05, 1.05), Math.min(1, 7 * dt));
    }
    s.vx = clamp(s.vx + 260 * s.px * dt, -70, 70); s.x += s.vx * dt; s.y += s.vy * dt; s.z = Math.max(0, s.z + s.vz * dt);
  }
  R.swans = F.filter(s => s.st === 'rest' || (Math.abs(s.x - 50) < 110 && s.y > R.y - 190 && s.y < R.y + 330));
}
const CUTS = new Map();
resting(() => { CUTS.clear(); });
const cut = (im, i) => { let c = CUTS.get(i); if (!c) { const [x, y, w, h] = G.swans.s[i]; c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, x, y, w, h, 0, 0, w, h); CUTS.set(i, c); } return c; };
const DARK = new Map(), dark = (im, i) => { let c = DARK.get(i); if (!c) { const p = cut(im, i), g = (c = document.createElement('canvas')).getContext('2d'); c.width = p.width; c.height = p.height; g.drawImage(p, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#141a48'; g.fillRect(0, 0, c.width, c.height); DARK.set(i, c); } return c; };
function swan(g, im, s, X, Y, u, of = cut) {
  const M = G.swans, n = M.n, sits = s.st === 'rest' || (s.up && s.st === 'run' && s.vy < 1), row = s.st === 'rest' ? 21 + (Math.floor(s.p * 0.4 + s.i) % 3) : sits ? 23 : s.st === 'run' ? 12 + Math.floor((s.p % 1) * 8) : Math.floor((s.p % 1) * 12);
  const a = clamp(s.a * 180 / Math.PI / 15 + 4, 0, n - 1), j = Math.round(a), k = u / M.p, one = row => { const i = row * n + j, [, , w, h, ox, oy] = M.s[i]; g.drawImage(of(im, i), ox * u, oy * u, w * k, h * k); };
  g.save(); g.translate(X, Y); if (!sits) g.rotate((j - a) * 15 * Math.PI / 180);
  const opens = s.st === 'run' && !sits ? clamp(1 - (s.vy - 1) / 9, 0, 1) : 0; if (opens > 0) { const al = g.globalAlpha; one(row); g.globalAlpha = al * opens; one(23); } else one(row);
  g.restore();
}
export const low = s => s.z < 2;
export function drawSwans(g, R, im, soft, which, sx, sy, u) {
  const q = R.q || 1, X0 = sx(R.x), Y0 = sy(R.y) - R.up * q * u;
  if (!R.swans || !R.swans.length || !im || !G.swans) return; g.save();
  for (const s of R.swans) { if (which === 'shade') { if (s.z > 45) continue; g.globalAlpha = 0.34 * (1 - s.z / 45); g.fillStyle = '#141a48'; const X = sx(s.x + s.z), Y = sy(s.y + 0.62 * s.z); if (s.st === 'rest') { g.beginPath(); g.ellipse(X + u, Y + 0.6 * u, 1.3 * u, 2.6 * u, -s.a, 0, TAU); g.fill(); } else swan(g, im, s, X + 0.4 * u, Y + 0.4 * u, u, dark); } else if (low(s) === (which === 'low')) { const m = ss(s.z / 14); swan(g, im, s, lerp(sx(s.x), X0 + (s.x - R.x) * q * u, m), lerp(sy(s.y - s.z), Y0 + (s.y - R.y - s.z + R.up) * q * u, m), u * lerp(1, q, m)); } }
  g.restore();
}

export function streamers(T, R, u, sx, sy, top, bottom) {
  for (const [x, y, i] of POLES) { if (y < top - 26 || y - 18 > bottom) continue; T.push({ y, real: g => keep(() => {
    const t = R.wind * 1.0 + i * 1.9, H = 15, n = 16, P = q => [x + (0.6 + 2.1 * q) * Math.sin(t * 5.2 - q * 5.5) * q + 1.2 * q * Math.sin(t * 1.3), y + 19 * q, H - 0.9 - 5.5 * q * q + 0.8 * q * Math.sin(t * 4.1 - q * 7)], X = (p, d = 0) => { const [a, b] = seenAt(p[0], p[1] + d, p[2]); return [sx(a), sy(b)]; }, pole = d => { g.moveTo(sx(x + d), sy(y + 0.2)); g.lineTo(...X([x + d, y, H])); }, [tx, ty] = X([x, y, H + 0.3]);
    g.save(); g.lineCap = g.lineJoin = 'round'; g.globalAlpha = 0.22; g.strokeStyle = '#1a1c50'; g.lineWidth = 0.5 * u; g.beginPath(); g.moveTo(sx(x), sy(y)); g.lineTo(sx(x + H), sy(y + H * 0.62)); g.stroke(); g.globalAlpha = 1;
    g.strokeStyle = '#4a2f30'; g.lineWidth = 0.62 * u; g.beginPath(); pole(0); g.stroke(); g.strokeStyle = '#a87a5c'; g.lineWidth = 0.2 * u; g.beginPath(); pole(-0.16); g.stroke();
    for (let j = 0; j < n; j++) { const a = P(j / n), b = P((j + 1) / n), w0 = 1.5 - 0.9 * j / n, w1 = 1.5 - 0.9 * (j + 1) / n, l = clamp(0.5 + 0.42 * Math.cos(t * 5.2 - j / n * 5.5) + 0.12 * Math.sin(j * 1.9 + t * 3), 0, 1), A = [a[0] - w0, a[1], a[2] + 0.25 * w0], B = [a[0] + w0, a[1], a[2] - 0.25 * w0], C = [b[0] + w1, b[1], b[2] - 0.25 * w1], D = [b[0] - w1, b[1], b[2] + 0.25 * w1]; g.fillStyle = g.strokeStyle = `rgb(${Math.round(lerp(150, 250, l))},${Math.round(lerp(22, 74, l))},${Math.round(lerp(44, 70, l))})`; g.lineWidth = 0.1 * u; g.beginPath(); g.moveTo(...X(A)); g.lineTo(...X(B)); g.lineTo(...X(C)); g.lineTo(...X(D)); g.closePath(); g.fill(); g.stroke(); }
    g.fillStyle = '#ffd98a'; g.beginPath(); g.arc(tx, ty, 0.62 * u, 0, TAU); g.fill(); g.restore();
  }, null, []) }); }
}
