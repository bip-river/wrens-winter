import { keep } from './slalompalette.js';
import { play } from '../core/sfx.js';
import { bell } from './slalomsong.js';
import { FRIENDS, friendAt } from './slalomseamore.js';
import { LAY as LAYOUT, MORE } from './slalomsealong.js';
import { BARS } from './slalomseaboat.js';
import { BERG, WATER, ice, lying } from './slalomseahigh.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const smooth = g => { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; };
const TAU = 6.283;

export const ROW = { lsL: 22, lsR: 22, lsW: 18, lsA: 9, dolU: 10, dolA: 10, pufS: 13, pufF: 8, gulF: 12 };
export function pose(g, A, name, i, u, k = 1) {
  const s = A[name], n = ROW[name]; if (!s) return; const w = s.im.width / n, c = ((Math.round(i) % n) + n) % n;
  g.drawImage(s.im, c * w + 0.5, 0, w - 1, s.im.height, s.x * k * u, s.y * k * u, s.w / n * k * u, s.h * k * u);
}
export function sliced(g, A, q, sx, sy, u) {
  const n = q.n || 14, al = q.al == null ? 1 : q.al; if (al <= 0.01) return;
  const S0 = A[q.wet[0]], S1 = A[(q.dry || q.wet)[0]]; if (!S0 || !S1) return; g.save(); smooth(g); g.globalAlpha = al;
  const y0 = Math.min(S0.y, S1.y) * q.k, y1 = Math.max(S0.y + S0.h, S1.y + S1.h) * q.k, h = (y1 - y0) / n;
  for (let i = 0; i < n; i++) {
    const dy = y0 + i * h, z0 = q.hi(dy), z1 = q.hi(dy + h), out = Math.max(z0, z1) > 0.7, [name, m] = out ? q.dry : q.wet, s = A[name], N = ROW[name] || 1, w = s.im.width / N, c = ((Math.round(m) % N) + N) % N;
    const a = (dy / q.k - s.y) / s.h, b = ((dy + h) / q.k - s.y) / s.h; if (b <= 0 || a >= 1) continue; const a_ = Math.max(0, a), b_ = Math.min(1, b), x0 = q.cx(dy), x1 = q.cx(dy + h), tall = Math.max(0.12, 1 - (z1 - z0) / h);
    g.save(); g.transform(1, 0, (x1 - x0) / h, tall, sx(x0), sy(q.y + dy) - z0 * u);
    g.drawImage(s.im, c * w + 0.5, a_ * s.im.height, w - 1, (b_ - a_) * s.im.height, s.x * q.k * u, (a_ - a) * s.h * q.k * u, s.w / N * q.k * u, (b_ - a_) * s.h * q.k * u + 0.6 / tall); g.restore();
  }
  g.restore();
}
const hop = (L, y) => { const [y0, len, H] = L; return y > y0 && y < y0 + len ? H * Math.sin(Math.PI * (y - y0) / len) ** 0.9 : 0; };

const glance = (t, id, slow = 1.7) => { const q = t / slow + hash(id) * 9, i = Math.floor(q), f = q - i; return lerp(hash(i * 1.7 + id), hash((i + 1) * 1.7 + id), ss((f - 0.78) / 0.22)); };
export function puffin(g, A, id, t, u, k, wary = 0) {
  const flap = Math.max(wary * (0.5 + 0.5 * Math.sin(t * 17 + id)), Math.sin(t * 0.45 + id * 2.4) > 0.985 ? 0.5 + 0.5 * Math.sin(t * 15) : 0), up = Math.max(0, Math.sin(t * 2.1 + id * 2.7)) ** 10;
  g.save(); smooth(g); g.translate(0, -0.5 * up * u); pose(g, A, 'pufS', flap > 0.15 ? 9 + 3 * flap : 8 * glance(t, id), u, k); g.restore();
}
export function puffinShade(g, u, k) { g.save(); g.transform(1, -0.35, 0, 1, 0.4 * k * u, -0.1 * k * u); g.fillStyle = 'rgba(84,104,190,.42)'; keep(() => { g.beginPath(); g.moveTo(0, -0.55 * k * u); g.quadraticCurveTo(2 * k * u, -1.15 * k * u, 3.7 * k * u, -0.6 * k * u); g.quadraticCurveTo(4.9 * k * u, 0, 3.7 * k * u, 0.42 * k * u); g.quadraticCurveTo(2 * k * u, 0.85 * k * u, 0, 0.5 * k * u); g.fill(); }, null, []); g.restore(); }
export const bird = (g, A, e, id, u, k) => pose(g, A, 'pufF', (e * 38 + id * 3) % 8, u, k);
export function birdShade(g, x, y, u, k, f = 0) {
  const w = 3.1 * (0.62 + 0.38 * Math.cos(f / 8 * TAU)); g.save(); g.translate(x, y); g.transform(1, -0.12, 0, 0.8, 0, 0); g.fillStyle = '#4a5cb4'; const was = g.globalAlpha;
  for (const [m, a] of [[1.16, 0.13], [0.98, 0.15], [0.78, 0.14]]) { const q = m * k * u; g.globalAlpha = was * a; g.beginPath(); g.moveTo(0, -1.5 * q); g.quadraticCurveTo(0.6 * w * q, -1.5 * q, w * q, 0.1 * q); g.quadraticCurveTo(0.55 * w * q, 0.05 * q, 0.55 * q, 0.55 * q); g.quadraticCurveTo(0.4 * q, 1.7 * q, 0, 2 * q); g.quadraticCurveTo(-0.4 * q, 1.7 * q, -0.55 * q, 0.55 * q); g.quadraticCurveTo(-0.55 * w * q, 0.05 * q, -w * q, 0.1 * q); g.quadraticCurveTo(-0.6 * w * q, -1.5 * q, 0, -1.5 * q); g.fill(); }
  g.restore();
}
export function onIce(g, A, it, id, t, dt, u, k, { near = false, loud = true, lean = 0, right = false } = {}) {
  const call = near && loud ? Math.max(0, Math.sin(t * 6.3 + id)) : 0, want = call > 0.05 ? 9 + 6 * call : near ? 9 : 9 * glance(t, id, 2.6); if (it.f == null) it.f = want;
  it.f += clamp(want - it.f, -34 * dt, 34 * dt); const br = 1 + 0.008 * Math.sin(t * 1.7 + id);
  g.save(); smooth(g); g.scale(br, 1); pose(g, A, right ? 'lsR' : 'lsL', lean > 0 ? 15 + 6 * lean : it.f, u, k); g.restore();
  return call > 0.9 && !(it.barked > t - 0.8) ? (it.barked = t, true) : false;
}

const LONG = { lion: { back: 9, k: 1, v: 26 }, dolphin: { back: 9, k: 1.12, v: 40 } };
export function swimTo(c, tx, ty, t, dt, quick = 1) {
  const ax = clamp((tx - c.x) * 2.4 * quick, -70, 70), ay = clamp((ty - c.y) * 2.6 * quick, -60, 150); c.vx += (ax - c.vx) * Math.min(1, dt * 5); c.vy += (ay - c.vy) * Math.min(1, dt * 5);
  c.x += c.vx * dt; c.y += c.vy * dt; c.ph = (c.ph || 0) + dt * (c.kind === 'dolphin' ? 1.6 : 0.75) * (0.6 + Math.hypot(c.vx, c.vy) / 90);
  if (c.L && c.y > c.L[0] && c.vy < 30) c.L[0] -= (30 - c.vy) * dt;
  const P = c.P; if (!P.length || Math.abs(c.y - P[P.length - 1][1]) > 0.8 || t - P[P.length - 1][2] > 0.1) { P.push([c.x, c.y, t]); if (P.length > 40) P.shift(); }
}
export const leapC = (c, h, long) => { if (c.L && c.y < c.L[0] + c.L[1] + 4) return; const v = Math.max(28, c.vy); c.L = [c.y + 6, long || clamp(v * 0.62, 20, 46), h]; };
const open = (c, long) => { const n = long || clamp(Math.max(28, c.vy) * 0.62, 20, 46); return !BARS.some(([y, x0, x1]) => c.y - 12 < y && c.y + n * 1.4 + 14 > y && c.x > x0 - 8 && c.x < x1 + 8) && !LAYOUT.floes.some(([x, y, a, b]) => [4, 8, n, n + 6, n * 1.3 + 6].some(d => ((c.x + c.vx * d / Math.max(28, c.vy) - x) / (a + 6)) ** 2 + ((c.y + d - y) / (b + 6)) ** 2 < 1)); };
const behind = (c, y) => { const d = 0.85 * Math.abs(y - c.y); return c.x + clamp(trail(c, y) - c.x, -d, d); };
const trail = (c, y) => { const P = c.P; let i = P.length - 1; if (i < 0 || y >= c.y) return c.x + clamp(c.vx / Math.max(20, c.vy), -0.8, 0.8) * (y - c.y); while (i > 0 && P[i - 1][1] > y) i--; const b = i === P.length - 1 ? [c.x, c.y] : P[i], a = P[Math.max(0, i - 1)] || b; return b[1] > a[1] ? lerp(a[0], b[0], clamp((y - a[1]) / (b[1] - a[1]), 0, 1)) : b[0]; };
export function drawC(g, A, c, t, u, sx, sy, al = 1, frame = 0) {
  const lion = c.kind === 'lion', k = LONG[c.kind].k * (c.k || 1), L = c.L, out = L && c.y + 8 > L[0] && c.y - 8 < L[0] + L[1], hi = dy => (out ? hop(L, c.y + dy) : 0), cx = dy => behind(c, c.y + dy), h0 = hi(0);
  if (h0 > 1) keep(() => { g.save(); g.globalAlpha = 0.3 * al; g.fillStyle = '#03162a'; g.beginPath(); g.ellipse(sx(cx(0) + 1 + 0.9 * h0), sy(c.y + 0.7 * h0), 2.1 * k * u, 5.4 * k * u, 0, 0, TAU); g.fill(); g.restore(); }, null, []);
  const m = c.ph * (lion ? 18 : 10); sliced(g, A, { wet: lion ? ['lsW', m] : ['dolU', m], dry: lion ? ['lsA', m / 2] : ['dolA', m], k, y: c.y, cx, hi, al }, sx, sy, u);
  keep(() => { g.save(); g.fillStyle = '#f2fdff';
    if (out) for (const [ey, dir] of [[L[0], 1], [L[0] + L[1], 1.3]]) { const d = ey - c.y, w = ss((9 - d) / 5) * ss((d + 12) / 8) * dir; if (w <= 0.02) continue; for (let i = 0; i < 22; i++) { const h = hash(i * 3.7 + frame * 0.31), h2 = hash(i * 9.1 + frame * 0.17), a = i * 2.4, r = (0.8 + 4 * h) * w; g.globalAlpha = al * 0.85 * (1 - 0.7 * h) * Math.min(1, w * 1.4); g.beginPath(); g.ellipse(sx(cx(d) + r * Math.cos(a)), sy(ey + r * 0.55 * Math.sin(a) - 3.4 * h2 * w * (1 - h)), (0.25 + 0.6 * h2) * u, (0.22 + 0.45 * h2) * u, 0, 0, TAU); g.fill(); } }
    else for (let i = 0; i < (lion ? 14 : 6); i++) { const h = hash(i * 3.7 + c.id), sd = i % 2 ? 1 : -1, q = (h + t * 1.1) % 1, dy = (4 - 12 * q) * k; g.globalAlpha = al * 0.6 * (1 - q) * (lion ? 1 : 0.6); g.beginPath(); g.ellipse(sx(cx(dy) + sd * (1.3 + 2.4 * q + 0.5 * h) * k), sy(c.y + dy), (0.22 + 0.36 * h) * u, (0.28 + 0.45 * h) * u, 0, 0, TAU); g.fill(); }
    g.restore(); }, null, []);
}
export const beast = (kind, id, x, y, k = 1) => ({ kind, id, x, y, vx: 0, vy: 20, P: [], ph: hash(id * 3.3), k });

const HOME = 'slalom:world:sea:home';
const kept = () => { try { return JSON.parse(localStorage.getItem(HOME) || '[]'); } catch { return []; } };
const keepHome = L => { try { localStorage.setItem(HOME, JSON.stringify(L)); } catch {  } };
const RAIL = (i, j) => [50 + (((i + j) % 2) * 2 - 1) * 9.6, 2416 + MORE + (i * 3 + j) * 5.8 % 86];
const BERTH = [[35, 2404 + MORE, 'fs0'], [21, 2395 + MORE, 'fs2'], [9, 2408 + MORE, 'fs1'], [27, 2420 + MORE, 'fs3'], [13, 2424 + MORE, 'fs0']];
const HARBOR = 2300 + MORE;
export function friendsStep(S, R, { spray, ring, snd, live }) {
  const W = S.world, F = R.fr || (R.fr = { in: {}, home: kept(), birds: [] }), t = R.t, dt = R.dt;
  for (const [id, at] of Object.entries(W.fr)) if (!F.in[id] && S.time >= at) {
    const f = FRIENDS.find(q => q.id === id), [x0, y] = friendAt(f, R.y), x = x0 + (f.kind === 'lion' && R.drift ? R.drift(f.n) : 0); F.in[id] = { f, at, C: [] }; const late = S.time - at > 0.6;
    if (f.kind === 'lion') { const c = beast('lion', f.n + 1, x, y); c.wait = late ? 0 : 0.34; c.side = Math.sign(x - R.x) || 1; F.in[id].C.push(c); }
    if (f.kind === 'pod') for (let i = 0; i < 3; i++) { const c = (F.pod || [])[i] || beast('dolphin', 20 + i, x + (i - 1) * 7, y - 6 * (i % 2), 1 - 0.12 * (i === 2)); F.in[id].C.push(c); }
    if (f.kind !== 'puffin' && !late) { ring(R, x, y + 3, 12, 1.6); snd(() => { bell(Object.keys(F.in).length, { vel: 0.5, pan: x / 50 - 1 }) || play('medal', { gain: 0.42, rate: 0.75 * 2 ** ([0, 4, 7, 12, 16, 19, 24][Math.min(6, Object.keys(F.in).length)] / 12), lp: 5600 }); if (f.kind === 'lion') play('bark', { gain: 0.8, rate: 1 + 0.1 * f.n }); if (f.kind === 'pod') play('blow', { gain: 0.45, rate: 1.7 }); }); }
  }
  const home = R.y > HARBOR; let slot = 0;
  for (const q of Object.values(F.in)) q.C.forEach((c, i) => {
    if (c.wait > 0) { c.wait -= dt; if (c.wait <= 0) { c.vx = -c.side * 14; c.vy = 34; c.L = [c.y - 1, 24, 6]; if (live) snd(() => play('splash1', { gain: 0.4, rate: 1.3, delay: 0.5 })); } return; }
    const B = W.st === 'ride' && W.ride.boat && !W.ride.free ? R.boat : null, v = B ? B.v : Math.max(24, S.speed); let tx, ty;
    if (c.kind === 'lion') { const s = slot++; c.sd = c.sd || (s % 2 ? -(R.sd0 || 1) : (R.sd0 = R.sd0 || c.side)); const edge = R.x + c.sd * 20, sd = edge > 100 || edge < 0 ? -c.sd : c.sd, round = (c.x - R.x) * sd < 8; if (B) { const l = 36 - 17 * (s >> 1) + 4 * Math.sin(t * 0.7 + c.id * 2), w = (s % 2 ? -1 : 1) * (17 + 2 * Math.sin(t * 0.9 + c.id)); tx = B.x + l * Math.sin(B.a) + w * Math.cos(B.a); ty = B.y + l * Math.cos(B.a) - w * Math.sin(B.a); } else { tx = R.x + sd * (W.ride ? 17 + 3 * (s >> 1) : (W.st === 'sunk' ? 18 : 13) + 4 * (s >> 1)) + 2 * Math.sin(t * 0.9 + c.id); ty = R.y + 3 - 9 * (s >> 1) + 4 * Math.sin(t * 0.7 + c.id * 2) - (round ? 26 : 0); } }
    else if (B) { tx = B.bx + [-13, 0, 13][i] + 1.6 * Math.sin(t * 1.3 + i * 2); ty = B.by + [4, 17, 6][i] + 4 * Math.sin(t * 0.8 + i * 2.1); }
    else { tx = R.x + (i - 1) * 9.5 + (W.vx || 0) * 0.3 + 1.6 * Math.sin(t * 1.3 + i * 2); ty = R.y + 24 + 7 * Math.sin(t * 0.8 + i * 2.1); }
    if (home || (B && c.kind === 'dolphin' && B.by > 2285 + MORE)) { const b = c.kind === 'lion' ? BERTH[q.f.n] : [18 + i * 10, 2372 + MORE + 6 * i]; tx = b[0]; ty = b[1] - (c.kind === 'lion' ? 6 : 0); c.home = c.home || t; }
    if (c.L && flying(c)) for (const [x, y, a, b] of LAYOUT.floes) if (Math.abs(c.L[0] + c.L[1] - y) < b + 6 && Math.abs(c.x - x) < a + 6) tx = x + (c.x < x ? -1 : 1) * (a + 9);
    if (c.landed) return; swimTo(c, clamp(tx, 5, 95), ty + (home ? 0 : v * 0.36), t, dt, home ? 0.8 : 1);
    const h = W.hop && W.hop.at, w = W.ride && W.ride.leaps || 0; if ((h && h !== c.h0) || w !== (c.w0 || 0)) { c.h0 = h; c.w0 = w; c.due = t + 0.12 + 0.11 * (c.id % 5); }
    if (!home && !c.due && !(c.idle > t)) { c.idle = t + (c.kind === 'dolphin' ? 1.7 : 3.5) + 2.2 * hash(c.id + Math.floor(t)); if (c.P.length > 12) c.due = t; }
    if (c.due && t >= c.due && open(c, 0)) { c.due = 0; leapC(c, c.kind === 'lion' ? 5.5 : 8.5, 0); c.said = 0; }
    if (c.L && !c.said && c.y > c.L[0] + c.L[1] - 3) { c.said = 1; if (live) snd(() => play('splash1', { gain: 0.2, rate: 1.45 })); ring(R, c.x, c.L[0] + c.L[1], 7, 1.2); }
    if (home && c.kind === 'lion' && Math.hypot(c.x - tx, c.y - ty) < 5) { c.landed = t; spray(R, tx, ty + 4, 18, 10, 6, 0.6); if (live) snd(() => play('bark', { gain: 0.5, rate: 1 + 0.08 * c.id })); }
  });
  if (R.y > 2552 + MORE - 6 && !F.saved) { F.saved = true; const L = [...new Set([...F.home, ...Object.keys(W.fr)])]; F.fresh = Object.keys(W.fr).filter(q => !F.home.includes(q)); if (live) keepHome(L); }
}
const lives = (F, id) => F.home.includes(id);
const flying = c => !!c.L && c.y + 9 > c.L[0] && c.y - 12 < c.L[0] + c.L[1];
export function friendsSea(g, S, R, A, sx, sy, u, top, bottom, high) {
  const F = R.fr, W = S.world, t = R.t; if (!F) return;
  const show = (c, al = 1) => { if (flying(c) !== high || c.y < top - 24 || c.y > bottom + 24) return; drawC(g, A, c, t, u, sx, sy, al, R.n); };
  for (const f of FRIENDS) if (!F.in[f.id] && f.kind === 'pod') {
    if (W.st !== 'ride' && W.st !== 'sea') continue; const [x, y] = friendAt(f, R.y); if (y < top - 40 || y > bottom + 40) continue;
    const P = F.pod || (F.pod = [0, 1, 2].map(i => beast('dolphin', 20 + i, x + (i - 1) * 7, y, 1 - 0.12 * (i === 2)))); P.forEach((c, i) => { if (!high) { swimTo(c, x + (i - 1) * 7, y - 5 * (i % 2) + 14, t, R.dt, 1.6); if (!(c.idle > t)) { c.idle = t + 1.1 + 1.2 * hash(i + Math.floor(t * 2)); if (open(c, 22)) leapC(c, 8, 22); } } show(c); });
  }
  for (const q of Object.values(F.in)) q.C.forEach(c => { if (!(c.wait > 0) && !c.landed) show(c); });
  if (bottom > 2330 + MORE) {
    if (lives(F, 'd') && !F.in.d) { const P = F.hod || (F.hod = [0, 1, 2].map(i => beast('dolphin', 30 + i, 18 + i * 10, 2330 + MORE - 14 * i))); P.forEach((c, i) => { if (high) return show(c, ss((c.y - 2336 - MORE) / 8) * ss((2396 + MORE - c.y) / 8)); const y = 2338 + MORE + ((t * 11 + i * 17) % 52); if (y < c.y - 20) { c.y = y; c.P = []; c.L = null; } swimTo(c, 18 + i * 10, y + 8, t, R.dt, 1.2); if (!(c.idle > t)) { c.idle = t + 1.6 + hash(i + Math.floor(t)); leapC(c, 7, 20); } show(c, ss((c.y - 2336 - MORE) / 8) * ss((2396 + MORE - c.y) / 8)); }); }
  }
}
export function shy(x, y, R) { const k = ss((17 - Math.abs(y - R.y)) / 9) * ss((9.5 - Math.abs(x - R.x)) / 3); return [Math.sign(x - 50) * 4.2 * k, 1.6 * k, k]; }
export function friendsStand(S, R, A, out, sx, sy, u, top, bottom) {
  const F = R.fr, t = R.now; if (!F) return; const M = R.lk || (R.lk = {}), at0 = [sx, sy, u];
  for (const f of FRIENDS) {
    const q = F.in[f.id];
    if (f.kind === 'lion' && bottom > 2370 + MORE && (q || lives(F, f.id))) { const [x, y, fl] = BERTH[f.n], e = !q ? 1 : q.C[0].landed ? ss((R.t - q.C[0].landed) / 0.4) : 0; out.push({ y: y + 0.5, real: g => { smooth(g); const yy = y + 0.4 * Math.sin(t * 1.1 + x), [sx, sy, u] = lying(WATER + BERG, ...at0); ice(g, A[fl], 1, x, yy, 0, BERG, ...at0); if (e <= 0) return; g.translate(sx(x), sy(yy)); if (e < 1) { g.beginPath(); g.rect(-9 * u, -30 * u, 18 * u, 34.5 * u); g.clip(); } g.translate(0, (-0.8 + 6 * (1 - e)) * u); g.globalAlpha = ss(e * 3); onIce(g, A, M['h' + f.id] || (M['h' + f.id] = {}), f.n * 3 + 1, t, R.dt || 0.016, u, 0.9, { near: Math.abs(R.y - y) < 90 || !!R.stop, loud: true, right: x > 26 }); } }); }
    if (f.kind === 'puffin' && bottom > 2400 + MORE && !q && lives(F, f.id)) for (let j = 0; j < 3; j++) { const [x, y] = RAIL(f.n, j); if (y > top - 4 && y < bottom + 6) out.push({ y: y + 1, real: g => { const [sx, sy, u] = lying(3, ...at0), [out_, up, wary] = shy(x, y, R); g.translate(sx(x + out_), sy(y - 1.6 - up)); puffin(g, A, f.n * 7 + j, t, u, 0.95, wary); } }); }
  }
}
export const railOf = RAIL;
