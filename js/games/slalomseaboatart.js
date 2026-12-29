import { keep } from './slalompalette.js';
import { BOAT, loopAt, play, want } from '../core/sfx.js';
import { bell as chime } from './slalomsong.js';
import { MORE } from './slalomsealong.js';
import { isUp } from './slalomrise.js';
import { resting } from './slalomrest.js';
import { BERG, WATER, ice, level, lying } from './slalomseahigh.js';
import { foams, made, mist, puff, strip } from './slalomseafoam.js';
import { sweep, taken } from './slalomseawave.js';
import { BARS, BELLS, BERGS, BIG, FLEET, HULL, LIP, SHELVES, TOW, boatAt, boatFor, boats, crestAhead, hungAt, trackX } from './slalomseaboat.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, TAU = 6.2832;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }, rag = (n, k = 1) => (hash(n) - 0.5) * 2 * k;
const smooth = g => { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; };
const FOAM = '#f2fdff';

export function boatNow(S, R) {
  const W = S.world, per = R.per || (R.per = []); R.fleet = boats(W).map(B => ({ ...boatAt(Math.max(0, B.s - B.v * (R.back || 0)), B.i), v: B.v, st: B.st, i: B.i, P: per[B.i] || (per[B.i] = { aglow: [] }) })); return R.fleet.find(b => W.boat && b.i === W.boat.i) || null;
}
const each = (R, f) => { const was = R.boat; for (const B of R.fleet || []) { R.boat = B; f(B); } R.boat = was; };

export function wash(g, S, R, ...at) { foams(); each(R, B => washOf(g, S, R, B, ...at)); }
function washOf(g, S, R, B, sx, sy, u, top, bottom) {
  const V = B.P, X = y => trackX(y, B.i); V.way = V.way == null ? B.v : V.way + (B.v - V.way) * Math.min(1, (R.dt || 0) * (B.v > V.way ? 3 : 0.9)); const q = clamp(V.way / 80, 0, 1); if (q < 0.03) return;
  const long = 170, y1 = Math.min(bottom + 6, B.by), y0 = Math.max(top - 6, B.y - long); if (y1 <= y0) return; const c = Math.cos(B.a), fore = Math.min(1, c * 1.02);
  const line = y => (y > B.y ? lerp(B.x, B.bx, (y - B.y) / Math.max(1, B.by - B.y)) : X(y)), half = y => { const l = B.by - y; return y > B.y ? 1.6 + 7.4 * Math.min(1, 1.35 * Math.sqrt(l / HULL.long)) * lerp(1, 1.12, l / HULL.long) : lerp(9.9, TOW.crest, ss((B.y - y) / 26)) + Math.max(0, B.y - y - 52) * 0.08; };
  keep(() => {
    g.save(); smooth(g); const d = y => B.y - y, white = y => ss((d(y) + 1) / 4);
    strip(g, 'lace', y0, B.y, X, y => 0.62 + 0.62 * ss(d(y) / 90), y => 0.75 * q * white(y) * ss((d(y) - 12) / 34) * (1 - ss((d(y) - 52) / 96)), sx, sy, u);
    strip(g, 'churn', y0, B.y, X, y => 0.6 + 0.4 * ss(d(y) / 50), y => 0.95 * q * white(y) * (1 - ss((d(y) - 4) / 54)), sx, sy, u);
    for (const k of [-1, 1]) { const x = y => line(y) + k * half(y), wide = y => 0.5 + 0.5 * ss((B.by - y) / 60);
      strip(g, 'old' + k, y0, y1, x, wide, y => q * ss((B.by - y) / 8) * (0.35 + 0.65 * ss((d(y) - 20) / 60)) * (1 - ss((d(y) - 84) / 84)), sx, sy, u);
      strip(g, 'arm' + k, y0, y1, x, wide, y => q * fore * ss((B.by - y) / 6) * (1 - 0.94 * ss((d(y) - 26) / 72)) * (1 - ss((d(y) - 90) / 30)), sx, sy, u); }
    g.restore();
  }, null, []);
}
function bow(g, S, R, sx, sy, u) {
  const B = R.boat, q = clamp((B.P.way || 0) / 80, 0, 1), t = R.t; if (q < 0.05) return; const c = Math.cos(B.a), s = Math.sin(B.a), at = (across, up) => [sx(B.x + across * c + up * s), sy(B.y - across * s + up * c)];
  const side = e => HULL.half * 0.93 * Math.min(1, 1.5 * Math.sqrt(e)) * (e > 0.6 ? 1 - 0.2 * (e - 0.6) / 0.4 : 1);
  for (const k of [-1, 1]) for (let i = 0; i < 22; i++) {
    const h = hash(i * 3.1 + k), h2 = hash(i * 7.7 + k), n = h + t * (1.05 + 0.35 * h2), e = n % 1, id = i + Math.floor(n) * 7; puff(g, id, ...at(k * (side(e) + 0.5 + (0.6 + 3 * h2) * e * q), HULL.long * (1 - e) + 1.6), (1.5 + 2.6 * h2) * (0.6 + 0.8 * ss(e * 3)) * u, id * 2.4 + k * e * 2, q * (0.95 - 0.85 * e ** 0.6) * ss(e * 16));
  }
  g.fillStyle = FOAM; for (const k of [-1, 1]) for (let i = 0; i < 16; i++) { const h = hash(i * 5.3 + k), h2 = hash(i * 9.1 + k), e = (h + t * (2.2 + h2)) % 1, [x, y] = at(k * (0.8 + (3 + 6 * h2) * e), HULL.long + 1 - 12 * e); g.globalAlpha = q * 0.85 * (1 - e); g.beginPath(); g.arc(x, y - 4 * (1 + h2) * e * (1 - e) * 2 * u, (0.18 + 0.3 * h) * u, 0, TAU); g.fill(); }
  g.globalAlpha = 1;
}
export function fan(g, S, R, sx, sy, u) {
  const W = S.world, Q = W.ride; if (!Q || !Q.boat || Q.off || S.air > 0) return; const e = R.lean || 0, k = clamp(Math.abs(e) * clamp((W.v || 0) / 90, 0.3, 1.3), 0, 1.1), sd = e > 0 ? -1 : 1, t = R.t; if (k < 0.12) return;
  keep(() => { g.save(); smooth(g);
    for (let i = 0; i < 34; i++) { const h = hash(i * 4.1), h2 = hash(i * 9.7), q = (h + t * (1.7 + 0.9 * h2)) % 1, l = (3 + 11 * h2) * k, x = R.x + sd * (0.6 + l * q), y = R.y + 1.4 - 8 * q - (2 + 9 * hash(i * 2.9)) * k * q * (1 - q) * 2.6; mist(g, Math.floor(h + t * (1.7 + 0.9 * h2)) * 7 + i, sx(x), sy(y), (0.9 + 3.1 * q) * (0.55 + 0.6 * k) * u, 0.85 * (1 - q) ** 1.1 * ss(q * 9) * Math.min(1, k * 1.5)); }
    g.fillStyle = '#f7ffff'; for (let i = 0; i < 90; i++) { const h = hash(i * 3.3), h2 = hash(i * 7.9), q = (h + t * (2.1 + 1.2 * h2)) % 1, l = (4 + 15 * h2) * k, x = R.x + sd * (0.8 + l * q), y = R.y + 1.6 - 7 * q - (3 + 13 * hash(i * 5.7)) * k * q * (1 - q) * 2.4; g.globalAlpha = 0.8 * (1 - q) ** 0.8 * Math.min(1, k * 1.6); g.beginPath(); g.ellipse(sx(x), sy(y), (0.7 - 0.4 * q) * (0.5 + h) * u, (0.45 - 0.2 * q) * (0.5 + h) * u, -sd * 0.5, 0, TAU); g.fill(); } g.restore(); }, null, []);
}

const BUILT = [{ hull: 'bo', house: 'bh', from: -34, by: 4, n: 15, at: [31.7, 7], mast: 12.2, aft: [5.2, 0.6, 5.8], bow: 9.6 }, { hull: 'co', house: 'ch', from: -34, by: 6, n: 11, at: [32.3, 7.4], mast: 12.8, aft: [6, 0.6, 5.6], bow: 10 }, { hull: 'do', house: 'dh', from: -19, by: 6, n: 8, at: [28.5, 8.5], mast: 12.7, aft: [3.7, 0.8, 6.8], bow: 10.2 }], DEG = 180 / Math.PI;
const POST = [0, 2.6, 6.4], MAST = [0, 28.6, 22.5], HAND = [3, 5, 2.5];
function onIt(B, sx, sy, u) { const [X, Y, U] = lying(WATER, sx, sy, u), c = Math.cos(B.a), s = Math.sin(B.a), bob = 0.3 * Math.sin(B.t * 1.9) * U; return { U, i: B.i, at: (across, l, z = 0) => [X(B.x + across * c + l * s), Y(B.y - across * s + l * c) - z * U + bob] }; }
const put = (g, s, U) => g.drawImage(s.im, s.x * U, s.y * U, s.w * U, s.h * U);
function painted(g, A, a, P) {
  const T = BUILT[P.i], q = clamp((a * DEG - T.from) / T.by, 0, T.n - 1), i = Math.round(q), d = q - i, j = clamp(i + Math.sign(d), 0, T.n - 1), k = ss((Math.abs(d) - 0.36) / 0.14) * 0.5 * (1 - (P.rest || 0)), al = g.globalAlpha;
  for (const [n, l, z] of [[T.hull, 0, 0], [T.house, ...T.at]]) for (const [m, w] of [[i, 1], [j, k]]) {
    const s = A[n + m]; if (!s || w < 0.01 || (m === i && w < 1)) continue; const b = (T.from + m * T.by) / DEG, [x, y] = P.at(0, l, z); g.save(); g.globalAlpha = al * w; g.translate(x, y); g.rotate(b - a); g.translate(-l * Math.sin(b) * P.U, -(l * Math.cos(b) - z) * P.U); put(g, s, P.U); g.restore();
  }
}
const DO = { rest: [0, 2, 1.2], wave: [2, 5, 9], cheer: [7, 4, 8], swing: [11, 2, 6], throw: [13, 3, 7], right: [16, 1, 1], left: [17, 1, 1] };
function doing(S, R) {
  const W = S.world, B = R.boat, Q = W.ride, t = R.t;
  if (W.next && B.i === W.next.i) return W.fly ? (S.world.y > FLEET[B.i].meet - 95 ? ['throw', Math.min(0.42, (W.y - FLEET[B.i].meet + 95) / 200)] : ['swing', t]) : ['wave', t]; if (W.boat && B.i !== W.boat.i || W.fly) return ['cheer', t];
  if (R.show) return [R.show.n >= 3 ? 'cheer' : 'wave', t];
  if (W.due != null && t < W.due + 0.75) return ['throw', Math.min(0.42, t - W.due)];
  if (!Q || !Q.boat) return B.st === 'come' && (W.meet - W.y) / Math.max(40, S.speed) < 1.5 ? ['swing', t] : W.sunk ? ['rest', t] : ['wave', t];
  if (Q.free) return ['wave', t]; const rung = R.rung && Math.max(-9, ...R.rung.filter(v => v != null)); if (t - rung < 0.85) return ['cheer', t - rung];
  const b = BELLS[Q.j]; return b && b[3] === B.i && W.y < b[1] - 8 ? [b[2] > 0 ? 'right' : 'left', t] : ['rest', t];
}
function crew(g, S, R, A, P) {
  const s = A.hand; if (!s) return; const [what, e] = doing(S, R), [i0, n, fps] = DO[what], i = i0 + (what === 'throw' ? Math.min(n - 1, Math.floor(e * fps)) : Math.floor(Math.max(0, e) * fps) % n), w = s.im.width / 18, [x, y] = P.at(...HAND), U = P.U, k = s.w / 18;
  g.drawImage(s.im, i * w, 0, w, s.im.height, x + s.x * U, y + s.y * U, k * U, s.h * U);
}
const RIG = BUILT.map(T => { const lines = [[0, 45.6, T.bow], [-T.aft[0], T.aft[1], T.aft[2]], T.aft]; return { lines, lamps: lines.flatMap((p, j) => [...Array(8)].map((_, i) => { const q = (i + 0.7) / 8; return [lerp(MAST[0], p[0], q), lerp(MAST[1], p[1], q), lerp(MAST[2], p[2], q) - 3 * q * (1 - q) - 0.5, j ? 8 + i : 7 - i]; })) }; });
export function boat(g, S, R, A, ...at) { each(R, () => boatOf(g, S, R, A, ...at)); }
function boatOf(g, S, R, A, sx, sy, u, top = -1e9, bottom = 1e9) {
  const B = R.boat; if (!B || B.y > bottom + 20 || B.y < top - 70) return; B.t = R.now; const P = onIt(B, sx, sy, u), { U, at } = P; P.rest = B.st === 'home' && S.world.boat.at != null ? ss((R.t - S.world.boat.at) / 1.2) : 0; const late = ss((B.y - 1900) / 1200);
  keep(() => {
    g.save(); smooth(g); g.lineCap = g.lineJoin = 'round';
    g.save(); g.fillStyle = '#04101f'; for (const [k, a] of [[1.32, 0.16], [1.16, 0.2], [1.02, 0.3]]) { g.globalAlpha = a; g.beginPath(); for (let i = -14; i <= 14; i++) { const q = Math.abs(i) / 14, l = HULL.long * (1 - q), w = HULL.half * k * Math.min(1, 1.5 * Math.sqrt(q)) * Math.sign(i || 1); const [x, y] = at(w, lerp(HULL.long / 2, l, 0.96 + 0.05 * k)); g.lineTo(x + 2.6 * (k - 0.8) * U, y - 0.8 * (k - 0.8) * U); } g.closePath(); g.fill(); } g.restore();
    mirrored(g, S, R, P); bow(g, S, R, ...lying(WATER, sx, sy, u)); g.globalAlpha = 1; painted(g, A, B.a, P);
    crew(g, S, R, A, P);
    const m = at(...MAST); for (const [w, c, o] of [[0.95, '#3a261c', 0], [0.4, '#c98a56', -0.22]]) { g.strokeStyle = c; g.lineWidth = w * U; g.beginPath(); const a = at(MAST[0], MAST[1], BUILT[B.i].mast); g.moveTo(a[0] + o * U, a[1]); g.lineTo(m[0] + o * U, m[1]); g.stroke(); }
    g.strokeStyle = 'rgba(24,20,30,.8)'; g.lineWidth = 0.2 * U; for (const p of RIG[B.i].lines) { g.beginPath(); for (let i = 0; i <= 10; i++) { const q = i / 10; g.lineTo(...at(lerp(MAST[0], p[0], q), lerp(MAST[1], p[1], q), lerp(MAST[2], p[2], q) - 3 * q * (1 - q))); } g.stroke(); }
    const t = R.now, wind = clamp(B.v / 60, 0.25, 1); g.fillStyle = '#d8452f'; g.beginPath(); for (let i = 0; i <= 8; i++) { const q = i / 8; g[i ? 'lineTo' : 'moveTo'](m[0] + 0.5 * q * U * Math.sin(t * 11 - q * 5), m[1] + (0.2 - 5.2 * q * wind) * U); } for (let i = 8; i >= 0; i--) { const q = i / 8; g.lineTo(m[0] + (1.9 * (1 - 0.8 * q) + 0.5 * q * Math.sin(t * 11 - q * 5)) * U, m[1] + (0.3 - 4.9 * q * wind) * U); } g.closePath(); g.fill();
    g.globalCompositeOperation = 'lighter'; for (const [p, r, a] of [[at(0, 38.5, 8.6), 9, 0.2 + 0.34 * late], [m, 3.4, 0.45 + 0.4 * late], [at(0, 44, 1), 13, 0.16 * late]]) glow(g, p[0], p[1], r * U, a);
    g.restore();
  }, null, []);
}
function glow(g, x, y, r, a) { const G = g.createRadialGradient(x, y, 0, x, y, r); G.addColorStop(0, `rgba(255,224,160,${a})`); G.addColorStop(0.3, `rgba(255,170,80,${0.45 * a})`); G.addColorStop(1, 'rgba(255,130,50,0)'); g.fillStyle = G; g.fillRect(x - r, y - r, 2 * r, 2 * r); }

const flew = (S, R) => { const W = S.world; return W.ride ? 1 : W.due == null ? 0 : ss(clamp((R.t - W.due) / 0.9, 0, 1) * 0.5 + 0.5 * W.dueBy); };
const comes = W => (W.fly ? ss((W.y - FLEET[W.boat.i + 1].meet + 95) / 92) : 0);
export function rope(g, S, R, sx, sy, u) {
  const W = S.world, B = R.boat, Q = W.ride; if (!B || (W.sunk && !B.i && !W.fly) || W.due == null && !W.fly && !Q || (Q && !Q.boat)) return; const at = R.bar && R.bar.at || [[-0.9, -4.6], [0.9, -4.6]], mid = [(at[0][0] + at[1][0]) / 2, (at[0][1] + at[1][1]) / 2]; B.t = R.now; const post = onIt(B, sx, sy, u).at(...POST), t = R.t;
  const P = (a, b, sag, n = 22, sway = 0) => { g.beginPath(); for (let i = 0; i <= n; i++) { const q = i / n, d = 4 * q * (1 - q); g.lineTo(lerp(a[0], b[0], q) + sway * d * Math.sin(q * 9 - t * 3) * u, lerp(a[1], b[1], q) + sag * d * u); } }, ink = () => { g.strokeStyle = 'rgba(8,20,40,.5)'; g.lineWidth = 0.75 * u; g.stroke(); g.strokeStyle = '#ffe7b8'; g.lineWidth = 0.42 * u; g.stroke(); };
  const handle = (x, y, a, half) => { const c = Math.cos(a) * half * u, s = Math.sin(a) * half * u; for (const [w, k] of [[1.05, 'rgba(8,20,40,.55)'], [0.75, '#e8583c']]) { g.strokeStyle = k; g.lineWidth = w * u; g.beginPath(); g.moveTo(x - c, y - s); g.lineTo(x + c, y + s); g.stroke(); } };
  const dx = at[1][0] - at[0][0], dy = at[1][1] - at[0][1], grip = Math.atan2(dy, dx), half = Math.hypot(dx, dy) / 2 + 0.9;
  keep(() => {
    g.save(); g.lineCap = g.lineJoin = 'round'; const H = [sx(R.x + mid[0]), sy(R.y + mid[1])];
    if (!Q) {
      const q = flew(S, R), end = [lerp(post[0], H[0], q), lerp(post[1], H[1], q) - 26 * Math.sin(Math.PI * q) * u]; P(post, end, 9, 26, 2.2 * (1 - q)); ink(); handle(end[0], end[1], grip + 9 * (1 - q) ** 1.3, lerp(1.5, half, q));
    } else if (!Q.free && !W.fly) { const slack = 1 - ss((R.t - Q.at) / 0.5); P(post, H, 9 * slack + 0.35 * Math.sin(t * 31)); ink();
      handle(H[0], H[1], grip, half); }
    else if (!(W.fly && W.panned && !B.i)) {
      const [X, Y] = lying(WATER, sx, sy, u), c = Math.cos(B.a), s = Math.sin(B.a), px = B.x + POST[0] * c + POST[1] * s, py = B.y - POST[0] * s + POST[1] * c, D = B.P.drag || (B.P.drag = { x: R.x + mid[0], y: R.y, z: -mid[1], vz: 3, len: Math.hypot(px - R.x - mid[0], py - R.y), a: grip, half }), dt = R.dt || 0;
      D.len = Math.max(3, D.len - (5 + 16 * ss((R.t - (W.fly ? W.fly.at : Q.free) - 0.6) / 0.8)) * dt); const d = Math.hypot(px - D.x, py - D.y) || 1, go = Math.max(0, d - D.len); D.x += (px - D.x) / d * go; D.y += (py - D.y) / d * go; D.v = dt ? lerp(D.v || 0, go / dt, 0.2) : D.v || 0;
      if (D.z > 0) { D.vz -= 46 * dt; D.z = Math.max(0, D.z + D.vz * dt); D.a += 5 * dt; if (D.z === 0) { R.rings.push([D.x, D.y, R.t, 6, 1]); for (let i = 0; i < 14; i++) R.spray.push([D.x + rag(i, 1), D.y, rag(i * 3, 8), 3 + 4 * hash(i * 5), R.t, 0.45, 0.2 + 0.25 * hash(i * 7), 0]); } }
      if (d > 4.5) { const k = ss((d - 4.5) / 4), x = X(D.x), y = Y(D.y) - D.z * u; g.globalAlpha = k; if (D.z === 0) for (let i = 0; i < 3; i++) puff(g, i, X(D.x) + rag(i + Math.floor(t * 12), 1) * u, Y(D.y - i * 1.6), (1.2 + 0.8 * i) * u, t * 3 + i, k * 0.8 * clamp((D.v || 0) / 40, 0, 1)); P(post, [x, y], 1.5 + 2 * D.z / 5, 22, 0.8); ink(); handle(x, y, D.a, D.half); }
    }
    const N = W.fly && R.fleet.find(b => b.i === B.i + 1), qn = N ? comes(W) : 0; if (qn > 0) { N.t = R.now; const p2 = onIt(N, sx, sy, u).at(...POST), end = [lerp(p2[0], H[0], qn), lerp(p2[1], H[1], qn) - 22 * Math.sin(Math.PI * qn) * u]; P(p2, end, 9, 26, 2.2 * (1 - qn)); ink(); handle(end[0], end[1], grip + 9 * (1 - qn) ** 1.3, lerp(1.5, half, qn)); }
    g.restore();
  }, null, []);
}

const PIN = 14.8;
export function bells(S, R, A, out, sx, sy, u, top, bottom) {
  const W = S.world, Q = W.ride; if (W.st === 'snow' && !W.leapt) return;
  BELLS.forEach(([, y, k], i) => {
    const x = hungAt(i), T = taken(S, R, x, y); if (T && T.q >= 1) return; if (y < top - 4 || y > bottom + 26) return;
    const rung = R.rung && R.rung[i], e = rung ? R.t - rung : 9, next = Q && !Q.off && !W.fly && Q.j === i;
    const hit = lag => (rung && e > lag ? ss((e - lag) / 0.1) * Math.exp(-(e - lag) * 0.75) * Math.cos((e - lag) * 6.2) : 0);
    const sway = 0.06 * Math.sin(R.now * 1.7 + i * 2), swing = sway - 0.62 * k * hit(0), tongue = sway * 1.9 - 0.95 * k * hit(0.09);
    out.push({ y, real: g => keep(() => { const [X, Y, U] = lying(WATER, sx, sy, u), e2 = R.now; g.translate(X(x), Y(y - (T ? T.up : 0)) + 0.35 * Math.sin(e2 * 1.1 + i) * U); smooth(g); if (T) { g.globalAlpha = 1 - ss((T.q - 0.75) / 0.25); g.rotate(-T.turn * (x < 50 ? 1 : -1)); }
      g.save(); g.fillStyle = '#04101f'; g.globalAlpha *= 0.34; g.beginPath(); g.ellipse(2.6 * U, -0.3 * U, 9 * U, 4.2 * U, -0.12, 0, TAU); g.fill(); g.strokeStyle = FOAM; g.lineWidth = 0.35 * U; for (const q of [0, 0.5]) { const p = (e2 * 0.35 + q + i * 0.3) % 1; g.globalAlpha = 0.5 * (1 - p); g.beginPath(); g.ellipse(0, 0.3 * U, (7.4 + 3 * p) * U, (5 + 2 * p) * U, 0, 0, TAU); g.stroke(); } g.restore();
      g.rotate(0.025 * Math.sin(e2 * 1.3 + i * 2)); if (A.bellfr) put(g, A.bellfr, U);
      const hung = (s, a) => { if (!s) return; g.save(); g.translate(0, -PIN * U); g.rotate(a); g.translate(0, PIN * U); put(g, s, U); g.restore(); };
      hung(A.bellcl, tongue); hung(A.bell, swing);
      g.globalCompositeOperation = 'lighter'; const beat = next ? 0.5 + 0.5 * Math.sin(e2 * 6) : 0, a = rung ? Math.exp(-e * 2.2) : next ? 0.16 + 0.2 * beat : 0;
      if (a > 0.02) glow(g, 0, -10 * U, (rung ? 13 + 8 * e : 10 + 2 * beat) * U, a);
      if (e < 1.3) { g.lineCap = 'round'; for (let n = 0; n < 3; n++) {
        const q = e * 1.5 - n * 0.22; if (q <= 0 || q >= 1) continue; const r = (7.5 + 9 * q) * U;
        g.globalAlpha = 0.9 * (1 - q); g.strokeStyle = '#ffe08a'; g.lineWidth = (0.95 - 0.45 * q) * U; for (const m of [0, Math.PI]) { g.beginPath(); g.arc(0, -9.5 * U, r, m - 0.62, m + 0.62); g.stroke(); } } }
    }, null, []) });
  });
}

const wedge = l => HULL.half * 1.15 * Math.min(1, 1.5 * Math.sqrt(clamp(l, 0, HULL.long) / HULL.long));
export function bars(g, S, R, A, sx, sy, u, top, bottom) {
  smooth(g); BARS.forEach(([y, x0, x1, , leg], i) => {
    if (y < top - 14 || y > bottom + 14) return; const t = R.now, B = (R.fleet || []).find(b => b.i === leg), mid = trackX(y, leg), pan = R.body, D = (R.barred || (R.barred = {}))[i] || (R.barred[i] = []), hit = R.hits && R.hits[i], e = hit ? R.t - hit[0] : 0, went = 1 - Math.exp(-3.2 * e);
    const all = [];
    for (const pass of [0, 1]) for (let k = pass ? 0 : 1; k < 30; k += 2) {
      const h = hash(k * 3.1 + i * 11), h2 = hash(k * 7.7 + i * 5), big = k % 2 === 0, size = big ? 0.6 + 0.5 * h2 : 0.2 + 0.26 * h2, x = -10 + k * 4.2 + rag(k + i * 3, 1.7), yy = y + (big ? (k % 4 ? 4.4 : -3) + rag(k * 1.7 + i, 1.9) : rag(k * 2.9 + i * 7, 10.5)) + 0.35 * Math.sin(t * 1.2 + k * 1.7); if (x < x0 || x > x1 - 6 * size) continue;
      let off = 0, turn = 0; if (B) { const l = B.by - yy, m = l > 0 ? mid : lerp(mid, B.bx, 0.5), d = x - m, sd = Math.sign(d) || 1, room = Math.max(5.6 * size * ss((l + 13) / 12) + wedge(l), (12.5 + 5 * size) * ss((l - 6) / 26)); off = sd * Math.max(0, room - Math.abs(d)) + sd * 5 * Math.exp(-Math.abs(d) / 16) * ss((l - 14) / 90); }
      if (pan && Math.abs(yy - pan.y) < 46) { const dy = yy - pan.y, d = x + off + (D[k] || 0) - pan.cx(clamp(dy, pan.tail, pan.nose)), sd = D[k] ? Math.sign(D[k]) : Math.sign(d) || 1, room = (pan.wide + 5.5 * size) * ss((pan.nose + 16 - dy) / pan.soft) * ss((dy - pan.tail + 6) / 14) * (1 - ss(pan.hi(dy) / 5)); if (sd * d < room) D[k] = (D[k] || 0) + sd * (room - sd * d); }
      off += D[k] || 0; if (hit) { const d = x + off - hit[1], near = Math.exp(-((d / 13) ** 2)); off += (Math.sign(d) || 1) * 6 * near * went * (1.3 - size); turn = 1.1 * near * (d < 0 ? -1 : 1) * went + 0.3 * near * Math.sin(e * 9) * Math.exp(-2 * e); }
      const as = (up, over, only) => ice(g, A.s['fs' + (Math.floor(h * 4) % 4)], size, x + off, yy - up + 0.12 * Math.abs(off) + (hit ? 0.8 * turn * Math.sin(e * 7) * Math.exp(-2 * e) : 0), rag(k * 2.7, 0.2) + clamp(off * 0.05, -0.8, 0.8) + 0.02 * Math.sin(t + k) + turn + over, BERG * size, sx, sy, u, only); if (!sweep(S, R, x + off, yy, as, size)) all.push(as);
    }
    for (const only of ['low', 'top']) for (const as of all) as(0, 0, only);
    if (hit) for (let k = 0; k < 11; k++) {
      const h = hash(k * 3.7 + i), h2 = hash(k * 9.1 + i), z = Math.max(0, (20 + 16 * h2) * e - 44 * e * e), land = (20 + 16 * h2) / 44, q = Math.min(e, land) + 0.25 * (1 - Math.exp(-3 * Math.max(0, e - land))), size = 0.09 + 0.15 * h; ice(g, A.s['fs' + (k % 4)], size, hit[1] + (h - 0.5) * 44 * q, y + (2 + 34 * h2 * h) * q - z, k + 7 * q * (h2 - 0.3), BERG * size * (z ? 0 : 1), sx, sy, u);
    }
  });
}
export function slip(g, S, R, A, sx, sy, u, top, bottom) {
  const s = A.slip; if (!s || s.y > bottom + 8 || s.y + s.h < top - 8) return; const n = 16, h = s.im.height / n;
  keep(() => { g.save(); smooth(g); for (let i = 0; i < n; i++) { const y = s.y + s.h * i / n, y1 = y + s.h / n, z = q => lerp(WATER + 0.4, level(q), ss((q - s.y - 2) / 8)), [X, Y] = lying(isUp() ? z(y) : 0, sx, sy, u), [, Y1] = lying(isUp() ? z(y1) : 0, sx, sy, u); g.drawImage(s.im, 0, i * h, s.im.width, h, X(s.x), Y(y), X(s.x + s.w) - X(s.x), Y1(y1) - Y(y) + 0.6); }
    const [X, Y, U] = lying(WATER, sx, sy, u); g.fillStyle = FOAM; for (let i = 0; i < 26; i++) { const k = hash(i * 3.3), e = (k + R.now * (0.4 + 0.3 * hash(i))) % 1; g.globalAlpha = 0.7 * Math.sin(Math.PI * e); g.beginPath(); g.ellipse(X(41 + 18 * hash(i * 7.1)), Y(s.y + 1.4 + 1.8 * e * Math.sin(i)), (0.5 + 0.9 * k) * U, (0.25 + 0.3 * k) * U, 0, 0, TAU); g.fill(); }
    g.restore(); }, null, []);
}

const STEPS = [0, 2, 4, 7, 9, 12, 16], PEAL = [-5, -3, 0, 2, 4, 7, 12], run = (from, n, gap, vel, more = 0, after = 0) => { for (let i = 0; i < n; i++) chime(from + i, { after: after + i * gap, vel: vel + more * i, pan: 0.7 * (i / n - 0.5) }); };
export function boatSee(S, R, k, E, { spray, ring, snd }) {
  const [, , a, b, c] = E;
  if (k === 'boat') { if (a > 0) snd(() => play('toot', { gain: 0.6, rate: [1, 1.12, 0.9][a], pan: a === 1 ? 0.7 : -0.7 })); return true; }
  if (k === 'rope') { spray(R, R.x, R.y, 20, 14, 6, 0.6); snd(() => { if (b === 2) for (const q of [4, 7, 9, 12]) chime(q, { vel: 0.55 }); play('cheer', { gain: 0.35, rate: 1.1 }); play('swish', { gain: 0.6, rate: 0.8 }); }); return true; }
  if (k === 'ding') {
    (R.rung = R.rung || [])[a] = R.t; if (S.world.ride && S.world.ride.boat && R.per) (R.per[BELLS[a][3]] ||= { aglow: [] }).aglow.push(R.t); const [, y, s] = BELLS[a], x = hungAt(a), gap = Math.max(4, (x - c) * s); if (R.spray.length > 420) R.spray.splice(0, R.spray.length - 420);
    for (let i = 0; i < 46; i++) { const h = hash(i * 3.7 + a), h2 = hash(i * 7.9 + a), h3 = hash(i * 2.9 + a); R.spray.push([c + s * (1.5 + 0.35 * gap * h3), y + 4 - 11 * h2, s * gap * (0.9 + 1.0 * h), 3 + 9 * h3, R.t + 0.1 * h2, 0.42 + 0.3 * h, 0.16 + 0.42 * hash(i * 1.7) ** 2, 0]); }
    for (let i = 0; i < 84; i++) { const h = hash(i * 5.3 + a), h2 = hash(i * 8.7 + a), q = i * 2.4, near = 0.5 + 0.5 * Math.sin(q); R.spray.push([x + 5 * Math.cos(q), y + 3.4 * Math.sin(q), Math.cos(q) * (9 + 15 * h) + s * 4, (4 + 13 * h2 * h2 + 3 * h) * (1 - 0.6 * near), R.t + 0.12 + 0.06 * h, 0.5 + 0.4 * h2, 0.13 + 0.3 * h2 * h2, 0]); }
    ring(R, x, y, 15, 1.9); ring(R, x, y, 8, 1.3);
    snd(() => { chime(STEPS[b - 1] ?? 16, { vel: 0.8, pan: x / 50 - 1 }) || play('medal', { gain: 0.6, rate: 2 ** ((STEPS[b - 1] ?? 16) / 12) * 0.75, lp: 6000 }); play('buoybell', { gain: 0.9, rate: 2 ** ((PEAL[b - 1] ?? 12) / 12), pan: x / 50 - 1 }); play('splash1', { gain: 0.6, rate: 1.1, pan: x / 50 - 1 }); }); return true;
  }
  if (k === 'wave') { spray(R, a, b, c === 2 ? 40 : 16, 14, c === 2 ? 10 : 5, 0.7); ring(R, a, b, 9, 1.2); snd(() => { play('jump', { gain: 0.5, rate: c === 2 ? 0.95 : 1.15 }); play('swish', { gain: 0.5 }); }); return true; }
  if (k === 'now') { snd(() => { const side = FLEET[a].side; play('toot', { gain: 0.55, rate: [1.12, 0.9][a], pan: 0.7 * side }); chime(7, { vel: 0.6, pan: 0.5 * side }) || play('medal', { gain: 0.4, rate: 1.5, lp: 6000 }); chime(12, { vel: 0.75, after: 0.09, pan: 0.5 * side }); }); return true; }
  if (k === 'letgo') { if (c === 2) { spray(R, a, b, 34, 14, 10, 0.7); ring(R, a, b, 10, 1.4); } snd(() => { play('swish', { gain: c === 2 ? 0.9 : 0.5, rate: c === 2 ? 0.85 : 0.7 }); if (c === 2) { play('jump', { gain: 0.7, rate: 0.85 }); play('cheer', { gain: 0.4, rate: 1.15, delay: 0.15 }); run(2, 9, 0.075, 0.34, 0.03, 0.05); } }); return true; }
  if (k === 'slip') { snd(() => { play('jump', { gain: 0.7 }); play('swish', { gain: 0.5 }); }); spray(R, 50, LIP - 6, 34, 18, 8, 0.8); return true; }
  if (k === 'shelfon') { spray(R, a, b, 26, 18, 6, 0.6); snd(() => { play('land', { gain: 0.6 }); play('ice', { gain: 0.8 }); }); return true; }
  if (k === 'crackberg') { snd(() => { play('ice', { gain: 1, rate: 0.45 }); play('thud2', { gain: 1, rate: 0.5, delay: 0.25 }); play('breach', { gain: 1, rate: 0.7, delay: 0.7 }); play('splash1', { gain: 0.9, rate: 0.55, delay: 1.05 }); for (const [q, t, v] of [[-5, 0, 0.8], [-3, 0.7, 0.8], [0, 1.05, 0.9]]) chime(q, { after: t, vel: v, pan: -0.5 }); }); return true; }
  if (k === 'wave0') { snd(() => { play('swash', { gain: 1, rate: 0.5 }); play('breach', { gain: 0.8, rate: 0.6 }); run(0, 10, 0.13, 0.26, 0.045); }); return true; }
  return ['past', 'gone', 'moored', 'fling'].includes(k);
}

export function barOf(S, R) {
  const W = S.world, Y = W.ride, B = R.boat, k = Y ? (W.fly ? Math.max(1 - ss((S.time - W.fly.at) / 0.28), W.next ? ss((comes(W) - 0.55) / 0.35) : 0) : Y.free ? 1 - ss((S.time - Y.free) / 0.28) : 1) : ss((flew(S, R) - 0.4) / 0.35); if (k <= 0) return null; const Q = R.bar || (R.bar = { a: 0, e: 0.12, at: null }); Q.k = k; Q.e = Y ? lerp(0.5, 0.12, ss((S.time - Y.at) / 0.3)) : 0.5; if (!B) return Q;
  const N = W.fly && comes(W) > 0.3 && R.fleet.find(b => b.i === B.i + 1) || B, to = clamp(Math.atan2(N.x - R.x, Math.max(6, N.y - R.y)), -1.1, 1.1);
  Q.a = Q.of === N.i || k > 0.05 && Q.a != null && Q.of != null ? Q.a + (to - Q.a) * Math.min(1, (R.dt || 0) * (Q.of === N.i ? 30 : 9)) : to; if (Math.abs(to - Q.a) < 0.05 || k <= 0.05) Q.of = N.i; Q.long = Math.hypot(B.x - R.x, B.y - R.y); return Q;
}
export function stood(S, R) {
  const W = S.world, Q = W.ride, vx = S.vx || 0; if (S.air > 0) { const T = S.flight ? S.flight.air : 1, q = clamp(1 - S.air / T, 0, 1); return { lift: Math.sin(Math.PI * q) * (T > 0.7 ? 1 : 0.45), ln: clamp(vx / 90, -0.7, 0.7), cast: 1, trick: { tuck: 0.55 * ss(q * 4) * (1 - ss((q - 0.6) / 0.3)), ext: 0.5 * ss((q - 0.7) / 0.25) } }; }
  const e = Q.free ? 0 : Q.edge || 0; if (R) R.lean = (R.lean || 0) + (e - (R.lean || 0)) * Math.min(1, (R.dt || 0) * 9); const n = R && R.knock != null ? R.t - R.knock : 9, jolt = n < 1.5 ? Math.exp(-n * 2.9) * ss(n / 0.05) : 0;
  const hopped = n < 0.42 ? 0.34 * Math.sin(Math.PI * n / 0.42) : 0; return { lift: hopped, ln: clamp((R ? R.lean : e) * 0.75 * (1 - 0.7 * jolt) + vx / 260 + 1.15 * jolt * Math.sin(n * 13), -1.05, 1.05), cast: 1, trick: { absorb: Math.min(1, 0.22 + 0.3 * Math.abs(R ? R.lean : e) + 0.9 * jolt * (n < 0.2 ? 0.4 : 1)) } };
}

export function abeam(b, x, y, R) {
  const B = R.boat; if (!B) return x; const l = (y - B.y) / Math.max(0.5, Math.cos(B.a)), k = ss((l + 16) / 14) * ss((HULL.long + 14 - l) / 14), mid = B.x + l * Math.sin(B.a); if (k <= 0) { b.beam = 0; return x; }
  if (!b.beam) b.beam = x < mid ? -1 : 1; const d = (x - mid) * b.beam, room = 13.5 * k; return d < 2 * room ? x + b.beam * (d < 0 ? room - d : room - d / 2) : x;
}

const HAS = FLEET.map((_, i) => BELLS.filter(b => b[3] === i).length), shines = (S, R, n) => { const B = R.boat, L = B && B.P.aglow; if (!L) return 0; const N = HAS[B.i], EACH = 16 / N, j = Math.min(N - 1, Math.floor(n / EACH)), t0 = L[j]; return t0 == null ? 0 : ss((R.t - t0 - 0.25 - 0.09 * (n - j * EACH)) / 0.22); };
export function lamps(g, S, R, ...at) { each(R, () => lampsOf(g, S, R, ...at)); }
function lampsOf(g, S, R, sx, sy, u) {
  const B = R.boat, E = R.show; if (!B.P.aglow.length) return; B.t = R.now; const run = E && E.n >= BELLS.length ? (R.t - E.at - 0.4) / 0.09 : -9, { U, at } = onIt(B, sx, sy, u);
  keep(() => { g.save(); g.globalCompositeOperation = 'lighter'; for (const [a, l, z, n] of RIG[B.i].lamps) { const k = shines(S, R, n), up = run > 0 ? 0.7 * ss(run - n) + 0.9 * Math.exp(-(((run - n - 1) / 1.6) ** 2)) : 0; if (k > 0) { const [x, y] = at(a, l, z); glow(g, x, y, (2.3 + 1.1 * up + 0.2 * Math.sin(R.now * 3 + n)) * U, k * (0.8 + 0.2 * up)); g.globalAlpha = k; g.fillStyle = '#fff3d0'; g.beginPath(); g.arc(x, y, (0.42 + 0.1 * up) * U, 0, TAU); g.fill(); g.globalAlpha = 1; } } g.restore(); }, null, []);
}
function mirrored(g, S, R, P) {
  if (!R.boat.P.aglow.length) return; const { U, at } = P, B = R.boat, t = R.now; g.save(); g.globalCompositeOperation = 'lighter'; let all = 0;
  for (const [a, l, z, n] of RIG[B.i].lamps) { const k = shines(S, R, n); if (k <= 0) continue; all += k / 24; const [x, y] = at(a * 1.7, l, -1.15 * z); g.fillStyle = '#ffc877'; for (let i = 0; i < 4; i++) { const w = Math.sin(t * (2.3 + 0.6 * i) + n * 1.9 + i * 2); g.globalAlpha = 0.34 * k * (0.55 + 0.45 * w); g.beginPath(); g.ellipse(x + 0.7 * w * U, y + (i - 1.5) * 1.1 * U, (1.3 - 0.2 * i + 0.4 * w) * U, 0.26 * U, 0, 0, TAU); g.fill(); } }
  g.globalAlpha = 1; for (const [l, r] of [[8, 17], [26, 19], [42, 17]]) { const [x, y] = at(0, l); glow(g, x, y, r * U, 0.42 * all); } g.restore();
}
export function fast(g, S, R, sx, sy, u) {
  const M = S.world.boat, B = R.boat; if (!B || M.st !== 'home' || M.i !== FLEET.length - 1) return; B.t = R.now; const { U, at } = onIt(B, sx, sy, u), [X, Y] = lying(0, sx, sy, u);
  keep(() => { g.save(); g.lineCap = 'round'; for (const [i, l, y] of [[0, 3, 2414 + MORE], [1, 37, 2440 + MORE]]) { const k = ss((R.t - M.at - 0.5 - 0.6 * i) / 0.45); if (k <= 0) continue; const a = at(-6.6 + i, l, 4.6), b = [X(59.2), Y(y)], n = 14; for (const [w, c] of [[0.7, 'rgba(8,14,30,.5)'], [0.4, '#e9cfa4']]) { g.strokeStyle = c; g.lineWidth = w * U; g.beginPath(); for (let j = 0; j <= n; j++) { const q = j / n * k; g.lineTo(lerp(a[0], b[0], q), lerp(a[1], b[1], q) + (3 * q * (1 - q) - 9 * (1 - k) * q) * U); } g.stroke(); } } g.restore(); }, null, []);
}
export function roar(S, R) {
  const V = S.world.wave, Q = S.world.roll, e = Q ? S.time + R.stop - Q.at : -1; if (e < 0) return 0; if (R.broke != null) return 0.75 * Math.exp(-(R.t - R.broke) * 1.3);
  return V ? ss((S.time - V.at) / 1.2) * (0.35 + 0.4 * clamp((30 - V.gap) / 22, 0, 1)) : 0.6 * ss((e - 0.7) / 0.5) * (1 - 0.7 * ss((e - 2) / 2));
}
export function hum(S, R, snd) {
  if (R.broke != null && !R.crashed) { R.crashed = 1; snd(() => { play('breach', { gain: 1, rate: 0.55 }); play('swash', { gain: 1, rate: 0.6, delay: 0.05 }); play('splash1', { gain: 0.8, rate: 0.7, delay: 0.12 }); }); }
  if (!R.asked && S.y > 500) { R.asked = 1; snd(() => want(BOAT)); } const B = S.world.boat; if (!B && !R.hums) return; const P = B && boatAt(B.s, B.i), d = B ? Math.hypot(P.x - R.x, P.y + 20 - R.y) : 999, k = !B ? 0 : B.st === 'home' ? 0.1 * (1 - ss((R.t - B.at - 3) / 2)) : (0.25 + 0.55 * clamp(B.v / 95, 0, 1.2)) * (1 - ss((d - 50) / 110));
  if (k > 0.004 || R.hums) snd(() => loopAt('motor', k, 700 + 2200 * clamp(B ? B.v / 100 : 0, 0, 1) * (1 - ss((d - 40) / 120)), 0.15)); R.hums = k > 0.004;
}
export function finale(S, R, { snd }) {
  if (!S.ended || R.show || !S.world.boat) return; const n = S.world.n; R.show = { at: R.t, n };
  snd(() => { if (n >= 3) { play('toot', { gain: 1, rate: 0.8 }); play('toot', { gain: 0.9, rate: 0.8, delay: 0.65 }); } play('cheer', { gain: 0.5, delay: 0.5 }); if (n >= BELLS.length) for (const [i, k] of STEPS.entries()) chime(k, { after: 0.6 + i * 0.16, vel: 0.6 }); });
}

const LAID = SHELVES.map(([y0, y1, side]) => [side > 0 ? 69 : 31, (y0 + y1) / 2]);
export function shelves(g, S, R, A, sx, sy, u, top, bottom) { smooth(g); LAID.forEach(([x, y], j) => { if (y + 60 > top && y - 60 < bottom) ice(g, A['pk' + j], 1, x, y + 0.3 * Math.sin(R.now * 0.9 + j), 0, FLOE_, sx, sy, u); }); }
const FLOE_ = 3;
export function bergs(g, S, R, A, sx, sy, u, top, bottom) {
  smooth(g); BERGS.forEach(([x, y, r], i) => { if (y < top - 20 || y > bottom + 30) return; const hit = R.hits && R.hits[100 + i], e = hit ? R.t - hit[0] : 9, rock = 0.14 * Math.sin(e * 6) * Math.exp(-e * 1.6), t = R.now; ice(g, A.s['fs1'], r / 8.6, x, y + 0.4 * Math.sin(t + i), 0.4 + i + rock, 9, sx, sy, u); ice(g, A.s['fs3'], r / 13, x + 1, y - 9 * 0 + 0.4 * Math.sin(t + i), 1.2 + i + rock, 19, sx, sy, u); });
}
const ROLLS = [0, 0.34, 0.68, 0.9, 1.04, 1.13, 1.21, 1.28, 1.345, 1.41, 1.475, 1.54, 1.605, 1.67, 1.735, 1.805, 1.88, 1.965, 2.06, 2.17, 2.31, 2.5, 2.76, 3.1], ROLLED = ROLLS.length - 1;
const turned = e => { let i = 0; while (i < ROLLED && ROLLS[i + 1] <= e) i++; return i < ROLLED ? i + clamp((e - ROLLS[i]) / (ROLLS[i + 1] - ROLLS[i]), 0, 1) : i; };
let WET = null; resting(() => { WET = null; });
function runs(g, s, X, Y, u, e) {
  const T = made('fall'); if (!T || !s || !s.im || !s.im.width) return; const P = 4, w = Math.ceil(s.w * P), h = Math.ceil(s.h * P); if (!WET) WET = document.createElement('canvas'); if (WET.width !== w || WET.height !== h) Object.assign(WET, { width: w, height: h }); const q = WET.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, w, h);
  for (let k = 0; k < 2; k++) for (let c = 0, W = T.width * (k ? 0.8 : 1.15), H = T.height * (k ? 1.05 : 0.8); c * W * 0.6 < w + W; c++) { const X_ = c * W * 0.6, y0 = ((e * (k ? 130 : 90) * (0.85 + 0.3 * hash(c + k * 9)) + H * hash(c * 3.7 + k)) % H) - H; q.globalAlpha = (k ? 0.85 : 0.65) * (0.25 + 0.75 * hash(c * 5.1 + k * 3)); q.save(); q.transform(1, 0, (X_ / w - 0.5) * 0.75, 1, X_ - (X_ / w - 0.5) * 0.3 * h, 0); for (let y = y0; y < h; y += H) q.drawImage(T, -W / 2, y, W, H + 0.5); q.restore(); }
  q.globalAlpha = 1; q.globalCompositeOperation = 'destination-in'; q.drawImage(s.im, 0, 0, w, h); const G = q.createLinearGradient(0, 0, 0, h), dry = ss((e - 1.25) / 1.4); G.addColorStop(0, `rgba(0,0,0,${1 - dry})`); G.addColorStop(clamp(0.1 + 0.8 * dry, 0.02, 0.95), `rgba(0,0,0,${1 - 0.6 * dry})`); G.addColorStop(1, 'rgba(0,0,0,1)'); q.fillStyle = G; q.fillRect(0, 0, w, h);
  g.globalAlpha = 0.9 * ss((e - 0.9) / 0.35) * (1 - ss((e - 1.7) / 1.5)); g.drawImage(WET, X + s.x * u, Y + s.y * u, s.w * u, s.h * u); g.globalAlpha = 1;
}
export function big(g, S, R, A, sx0, sy0, u0, top, bottom) {
  const [x, y, r] = BIG, W = S.world; if (y < top - 50 || y > bottom + 62) return; smooth(g); const e = W.roll ? S.time + R.stop - W.roll.at : -1, t = R.now, f = turned(e), n = Math.floor(f), k = f - n, shake = e > 0 && e < 0.55 ? 0.45 * Math.sin(e * 75) * (1 - e / 0.55) : 0, bob = 0.5 * Math.sin(t * 0.8), [sx, sy, u] = lying(WATER, sx0, sy0, u0), go = ss((e - 0.9) / 0.5) * (1 - ss((e - 2.2) / 1.6)), go2 = ss((e - 1.15) / 0.9);
  const G = g.createRadialGradient(0, 0, 0.55, 0, 0, 1); G.addColorStop(0, 'rgba(96,226,222,.62)'); G.addColorStop(0.45, 'rgba(60,180,190,.3)'); G.addColorStop(1, 'rgba(40,140,170,0)'); g.save(); g.translate(sx(x), sy(y + 4)); g.scale((r + 20) * u, (r * 0.68 + 18) * u); g.fillStyle = G; g.fillRect(-1, -1, 2, 2); g.restore();
  const show = (i, al) => { const s = A['be' + i]; if (s && al > 0.01) { g.globalAlpha = al; put(g, s, u); } };
  g.save(); g.translate(sx(x + shake), sy(y + bob)); show(n, n < ROLLED ? 1 - ss((k - 0.5) * 2) : 1); if (n < ROLLED) show(n + 1, ss(k * 2)); g.restore(); g.globalAlpha = 1;
  keep(() => { g.save();
    const rim = (a, o) => [sx(x + 5 - 6 * go2 + (r + o) * (1 - 0.24 * go2) * Math.cos(a)), sy(y + 3 + (r * 0.68 + o * 0.8) * (1 - 0.1 * go2) * Math.sin(a))];
    for (let i = 0; i < 150; i++) { const h = hash(i * 3.3), h2 = hash(i * 7.1), a = ((i + h) / 150 * 1.5 - 0.25) * Math.PI, there = ss((0.6 * Math.sin(a * 7 + 1.3) + 0.5 * Math.sin(a * 17 + 4) + h2 + 0.35 + 1.6 * go) / 1.2), w = 0.8 * Math.sin(t * 1.4 + i) + (h - 0.35) * (3 + 9 * go), [X, Y] = rim(a, w), fade = ss((Math.sin(a) + 0.75) / 0.6); puff(g, i, X, Y, (0.7 + 1.3 * h2 * h2 + 3.4 * go * h) * u, a + t * 0.2, there * fade * (0.3 + 0.35 * h2 + 0.35 * go)); }
    if (e > 1.05 && e < 5) for (let i = 0; i < 210; i++) { const h = hash(i * 4.3), h2 = hash(i * 6.9), o = (e - 1.05 - 0.6 * h2) / (1.4 + 1.6 * h); if (o <= 0 || o >= 1) continue; const a = hash(i * 1.7) * TAU, [X, Y] = rim(a, 1 + (16 + 26 * h) * (1 - (1 - o) ** 1.8)); puff(g, i, X, Y, (1.4 + 3 * h2) * (0.7 + 1.2 * o) * u, i + o, 0.8 * (1 - o) ** 1.3 * ss(o * 9)); }
    if (e > 0.95 && e < 3.6) for (let i = 0; i < 330; i++) { const h = hash(i * 3.3 + 1), h2 = hash(i * 7.1 + 2), a = h * TAU, o = (e - 0.95 - 0.8 * h2) / (0.9 + 0.7 * hash(i * 1.9)); if (o <= 0 || o >= 1) continue; const d = 0.95 + 0.85 * o * (0.4 + h), up = (16 + 38 * hash(Math.floor(a * 3) * 4.7) * (0.5 + 0.5 * hash(i * 4.7))) * 2.4 * o * (1 - o); mist(g, i, sx(x + r * d * Math.cos(a)), sy(y + 2 + 0.68 * r * d * Math.sin(a) - up), (2.5 + 5 * h2) * (0.6 + 0.9 * o) * u, 0.7 * (1 - o) * ss(o * 6)); g.fillStyle = '#f2fffd'; g.globalAlpha = 0.85 * (1 - o); g.beginPath(); g.arc(sx(x + r * (d + 0.25 * o) * Math.cos(a + 0.1)), sy(y + 2 + 0.68 * r * (d + 0.2 * o) * Math.sin(a + 0.1) - 1.5 * up), (0.1 + 0.24 * h * h) * u, 0, TAU); g.fill(); g.globalAlpha = 1; }
    if (e > 1.05 && e < 3.8) runs(g, A['be' + n], sx(x + shake), sy(y + bob), u, e - 0.15);
    g.restore(); }, null, []);
}
