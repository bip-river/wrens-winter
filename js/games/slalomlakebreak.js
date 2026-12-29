import { keep } from './slalompalette.js';
import { openPictures } from './slalompictures.js';
import { PICS, LAY as G } from './slalomlakelay.js';
import { BREAK } from './slalomlake.js';
import { resting } from './slalomrest.js';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, TAU = 2 * Math.PI;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

const cut = (P, x, y, a, b) => { const O = []; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], d = (p[0] - x) * a + (p[1] - y) * b, e = (q[0] - x) * a + (q[1] - y) * b; if (d <= 0) O.push(p); if ((d < 0 && e > 0) || (d > 0 && e < 0)) { const t = d / (d - e); O.push([lerp(p[0], q[0], t), lerp(p[1], q[1], t)]); } } return O; };
const areaOf = P => { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } return Math.abs(a) / 2; };
const midOf = P => [P.reduce((a, p) => a + p[0], 0) / P.length, P.reduce((a, p) => a + p[1], 0) / P.length];
const node = (i, j, s) => hash(i * 12.7 + j * 71.9 + s) - 0.5, noise = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), a = ss(x - i), b = ss(y - j); return lerp(lerp(node(i, j, s), node(i + 1, j, s), a), lerp(node(i, j + 1, s), node(i + 1, j + 1, s), a), b); };
const bend = ([x, y]) => [x + 2.6 * noise(x / 5, y / 5, 1) + 1.1 * noise(x / 1.6, y / 1.6, 2), y + 2.6 * noise(x / 5, y / 5, 3) + 1.1 * noise(x / 1.6, y / 1.6, 4)];
const rough = P => P.flatMap((p, i) => { const q = P[(i + 1) % P.length], n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 1.5)); return Array.from({ length: n }, (_, k) => bend([lerp(p[0], q[0], k / n), lerp(p[1], q[1], k / n)])); });
const SIZE = 25, WIDE = [PICS.x0, PICS.x1], CUT = new Map();
const POSTS = [...['one', 'two', 'three', 'four'].flatMap(k => G[k]).flatMap(([x, w, y]) => [[x - w / 2, y, 2.6], [x + w / 2, y, 2.6]]), [G.boat[0], G.boat[1], 11]];
export function piecesOf(n) {
  if (CUT.has(n)) return CUT.get(n); const [a, b] = BREAK.where[n], y0 = a - BREAK.lead - 14, y1 = b + 12, at = (i, j) => [WIDE[0] + (i + 0.5 + 0.78 * (hash(i * 7.1 + j * 3.3 + n) - 0.5) + (j % 2 ? 0.25 : -0.25)) * SIZE, y0 + (j + 0.5 + 0.78 * (hash(i * 2.9 + j * 8.7 + n) - 0.5)) * SIZE], out = [];
  for (let j = 0; j * SIZE < y1 - y0; j++) for (let i = 0; i * SIZE < WIDE[1] - WIDE[0]; i++) {
    const [x, y] = at(i, j); let P = [[x - 60, y - 60], [x + 60, y - 60], [x + 60, y + 60], [x - 60, y + 60]];
    for (let k = -2; k <= 2; k++) for (let m = -2; m <= 2; m++) { if (!k && !m) continue; const [p, q] = at(i + k, j + m); P = cut(P, (x + p) / 2, (y + q) / 2, p - x, q - y); }
    P = P.map(([p, q]) => [clamp(p, WIDE[0], WIDE[1]), clamp(q, y0, y1)]);
    let L = [P]; for (let c = 0; c < 3; c++) { const next = []; for (const Q of L) { const s = i * 31 + j * 17 + c * 7 + next.length * 3.7 + n, A = areaOf(Q); if (A < 60 || hash(s) > 0.55 + A / 700) { next.push(Q); continue; } const [mx, my] = midOf(Q), d = TAU * hash(s + 1), e = [Math.cos(d), Math.sin(d)], o = [mx + (hash(s + 2) - 0.5) * 5, my + (hash(s + 3) - 0.5) * 5]; if (POSTS.some(([p, q, r]) => Math.abs((p - o[0]) * e[0] + (q - o[1]) * e[1]) < r && Math.hypot(p - mx, q - my) < 24)) { next.push(Q); continue; } for (const g of [1, -1]) { const H = cut(Q, o[0], o[1], e[0] * g, e[1] * g); if (H.length > 2 && areaOf(H) > 6) next.push(H); } } L = next; }
    for (const Q of L) { const [mx, my] = midOf(Q), k = out.length, A = areaOf(Q), far = Math.max(...Q.map(p => Math.hypot(p[0] - mx, p[1] - my))), still = POSTS.some(([p, q, r]) => Math.hypot(p - mx, q - my) < far + r && Q.every((v, h) => { const w = Q[(h + 1) % Q.length], s = (w[0] - v[0]) * (q - v[1]) - (w[1] - v[1]) * (p - v[0]), l = Math.hypot(w[0] - v[0], w[1] - v[1]) || 1; return s / l > -r; })); if (A > 3) out.push({ k, P: rough(Q), box: Q, x: mx, y: my, A, far, still, late: (hash(k * 3.9 + n) - 0.5) * 11 + 0.0009 * (mx - 50) ** 2, h: hash(k * 5.3), h2: hash(k * 9.7 + 1), sinks: !still && hash(k * 2.3) < (A < 30 ? 0.7 : A < 90 ? 0.36 : 0.12) }); }
  }
  out.sort((p, q) => p.y - q.y); CUT.set(n, out); return out;
}

const RES = 7, SIDE = 1.15;
function made(q) {
  const A = openPictures(PICS), M = A.M, x0 = Math.min(...q.P.map(p => p[0])) - 1, y0 = Math.min(...q.P.map(p => p[1])) - 1, w = Math.max(...q.P.map(p => p[0])) + 1 - x0, h = Math.max(...q.P.map(p => p[1])) + 1.4 + SIDE - y0, c = canvas(Math.ceil(w * RES), Math.ceil(h * RES)), g = c.getContext('2d');
  keep(() => {
    const path = d => { g.beginPath(); q.P.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo']((x - x0) * RES, (y - y0 + d) * RES)); g.closePath(); }; g.lineJoin = 'round';
    path(SIDE + 0.35); g.fillStyle = 'rgba(214,240,250,.20)'; g.fill(); for (let d = SIDE; d > 0; d -= 0.3) { path(d); g.fillStyle = `rgb(${[0, 1, 2].map(i => Math.round(lerp([172, 226, 236][i], [54, 128, 160][i], d / SIDE)))})`; g.fill(); }
    path(0); g.save(); g.clip(); g.imageSmoothingQuality = 'high'; for (let i = Math.max(0, Math.floor((y0 - M.y0) / M.strip)); i < M.n && M.y0 + i * M.strip < y0 + h; i++) if (A.g[i]) g.drawImage(A.g[i], (M.x0 - x0) * RES, (M.y0 + i * M.strip - y0) * RES, (M.x1 - M.x0) * RES, A.g[i].height / M.p * RES + 1);
    const f = g.createLinearGradient(0, 0, c.width * 0.5, c.height); const v = 0.6 + 0.8 * q.h2; f.addColorStop(0, `rgba(255,240,250,${(0.2 * v).toFixed(2)})`); f.addColorStop(0.55, 'rgba(255,240,250,.03)'); f.addColorStop(1, 'rgba(20,50,110,.24)'); g.fillStyle = f; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = 'rgba(236,250,255,.30)'; g.lineWidth = 1.7 * RES; path(0); g.stroke(); g.restore();
    g.lineCap = 'round'; for (let i = 0; i < q.P.length; i++) { const p = q.P[i], o = q.P[(i + 1) % q.P.length], ex = (p[0] + o[0]) / 2 - q.x, ey = (p[1] + o[1]) / 2 - q.y, l = clamp(0.5 - (0.55 * ex + 0.8 * ey) / (Math.hypot(ex, ey) || 1) * 0.6, 0.12, 1); g.strokeStyle = `rgba(250,254,255,${(0.95 * l).toFixed(2)})`; g.lineWidth = (0.14 + 0.24 * l) * RES; g.beginPath(); g.moveTo((p[0] - x0) * RES, (p[1] - y0) * RES); g.lineTo((o[0] - x0) * RES, (o[1] - y0) * RES); g.stroke(); }
  }, null, []);
  return { im: c, x: x0 - q.x, y: y0 - q.y, w: c.width / RES, h: c.height / RES };
}
const NET = new Map(), TALL = 32;
resting(() => { NET.clear(); });
function net(n, i) {
  const k = n + '/' + i; if (NET.has(k)) return NET.get(k); const y0 = i * TALL, c = canvas((WIDE[1] - WIDE[0]) * 6, TALL * 6), g = c.getContext('2d');
  keep(() => { g.lineJoin = g.lineCap = 'round'; g.beginPath(); for (const q of piecesOf(n)) if (q.y + q.far > y0 - 1 && q.y - q.far < y0 + TALL + 1) { q.P.forEach(([x, y], j) => g[j ? 'lineTo' : 'moveTo']((x - WIDE[0]) * 6, (y - y0) * 6)); g.closePath(); } g.globalAlpha = 0.16; g.strokeStyle = '#bfeaff'; g.lineWidth = 8; g.stroke(); g.globalAlpha = 0.85; g.strokeStyle = '#f6fdff'; g.lineWidth = 1.5; g.stroke(); }, null, []);
  NET.set(k, c); return c;
}
let CRUSH = null;
function crush() {
  if (CRUSH) return CRUSH; CRUSH = Array.from({ length: 6 }, (_, n) => { const c = canvas(14 * RES, 14 * RES), g = c.getContext('2d'); keep(() => { for (let i = 0; i < 13; i++) { const h = hash(n * 31 + i * 3.3), h2 = hash(n * 17 + i * 7.1), a = TAU * h, r = 1.5 + 5 * Math.sqrt(h2), z = 0.2 + 0.75 * hash(i * 9.1 + n) ** 3; for (const [d, f] of [[0.28, '#6fa6c2'], [0, i % 3 ? '#d6eef8' : '#f4fbff']]) { g.beginPath(); for (let j = 0; j < 5; j++) { const e = j * 1.26 + h * 7, l = z * (0.7 + 0.6 * hash(j * 5.1 + i + n)); g[j ? 'lineTo' : 'moveTo']((7 + Math.cos(a) * r + Math.cos(e) * l) * RES, (7 + d + Math.sin(a) * r + Math.sin(e) * l * 0.8) * RES); } g.closePath(); g.fillStyle = f; g.fill(); } } }, null, []); return c; }); return CRUSH;
}
let WATER = null;
function water(g) {
  if (WATER) return WATER; const A = openPictures(PICS), M = A.M, y = 705, i = Math.floor((y - M.y0) / M.strip), im = A.g[i]; if (!im) return '#141a40'; const tall = 17, w = 76, c = canvas(w * 8, tall * 16), q = c.getContext('2d'), oy = (y - M.y0 - i * M.strip) * M.p;
  keep(() => { q.drawImage(im, (12 - M.x0) * M.p, oy, w * M.p, tall * M.p, 0, 0, w * 8, tall * 8); q.translate(0, tall * 16); q.scale(1, -1); q.drawImage(im, (12 - M.x0) * M.p, oy, w * M.p, tall * M.p, 0, 0, w * 8, tall * 8); }, null, []);
  WATER = g.createPattern(c, 'repeat'); return WATER;
}

export function breaking(S, R, spray) {
  const W = S.world, Q = W.split; if (R.n < 3) BREAK.where.forEach((_, n) => piecesOf(n));
  if (!Q) { R.ice = null; return; } if (!R.ice || R.ice.n !== Q.n || Q.y < R.ice.y - 1) R.ice = { n: Q.n, y: Q.from, gone: new Map(), cut: new Map(), y0: Q.from }; const I = R.ice; I.y = Q.y - (Q.v || 0) * R.back;
  for (const q of piecesOf(Q.n)) { if (q.y + q.late < I.y0 - 6 || q.y > I.y + 12) continue; if (!I.gone.has(q.k) && q.y + q.late < I.y) { I.gone.set(q.k, { at: R.d, q, im: I.cut.get(q.k) || null }); I.cut.delete(q.k); if (R.dt > 0 && q.y > R.y - 90 && Math.abs(q.x - 50) < 72) spray(q); } }
  if (Q.st === 'took' && R.dt > 0) for (const e of I.gone.values()) { const { q } = e, dx = q.x + (e.px || 0) - R.x, dy = q.y - R.y - 5; if (q.still || Math.abs(dy) > 16) continue; const d = Math.hypot(dx, dy), near = clamp(1 - (d - q.far * 0.6) / 7, 0, 1); if (near <= 0) continue; const s = dx < 0 ? -1 : 1; e.vx = (e.vx || 0) + s * near * 190 * R.dt; e.wet = Math.min(1, (e.wet || 0) + near * (q.A < 70 ? 4 : 1.2) * R.dt); }
  for (const e of I.gone.values()) if (e.vx) { e.px = (e.px || 0) + e.vx * R.dt; e.vx *= Math.exp(-2.6 * R.dt); if (Math.abs(e.vx) < 0.05) e.vx = 0; }
}
export function drawIce(g, R, top, bottom, sx, sy, u) {
  const I = R.ice; if (!I || I.y < top - 4 || I.y0 > bottom + 4 || typeof document === 'undefined') return; const path = P => P.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](sx(x), sy(y)));
  if (R.live || R.dt > 0) { let left = 2; for (const q of piecesOf(I.n)) { if (left <= 0 || q.y > I.y + 44) break; if (q.y < I.y - 12 || I.cut.has(q.k) || I.gone.has(q.k) || Math.abs(q.x - 50) > 50 + q.far) continue; I.cut.set(q.k, made(q)); left--; } }
  g.save(); g.lineJoin = g.lineCap = 'round';
  const T = g.getTransform ? g.getTransform() : { a: 1, e: 0 }, wide = g.canvas ? g.canvas.width : 1e9, seen = q => { const x = sx(q.x) * T.a + T.e, m = (q.far + 7) * u * T.a; return x + m > 0 && x - m < wide; };
  for (let i = Math.floor((I.y - 10) / TALL), x = sx(WIDE[0]), w = (WIDE[1] - WIDE[0]) * u; i * TALL < I.y + 26; i++) { const c = net(I.n, i); for (let y = i * TALL; y < (i + 1) * TALL; y += 2) { const a = ss((I.y + 25 - y) / 20); if (a <= 0 || y < I.y - 10 || y + 2 < top || y > bottom) continue; g.globalAlpha = 0.85 * a; g.drawImage(c, 0, (y - i * TALL) * 6, c.width, 12, x, sy(y), w, 2 * u + 0.4); } }
  const L = []; for (const e of I.gone.values()) { const { q } = e; if (q.y + q.far + 4 < top || q.y - q.far > bottom) { if (q.y + q.far + 30 < top) e.im = null; continue; } if (seen(q)) L.push(e); } if (!L.length) { g.restore(); return; }
  g.globalAlpha = 1;
  const a = I.y0 + 24, b = I.y - 34, w = water(g); if (w.setTransform && typeof DOMMatrix !== 'undefined') w.setTransform(new DOMMatrix([u / 8, 0, 0, u / 8, sx(12), sy(700) + 0.9 * Math.sin(R.wind * 0.9) * u])); g.fillStyle = w; if (b > a && b > top) { const y = Math.max(a, top - 2); g.fillRect(sx(WIDE[0]), sy(y), (WIDE[1] - WIDE[0]) * u, (Math.min(b, bottom + 2) - y) * u); }
  g.beginPath(); for (const { q } of L) if (q.y + q.far > b || q.y - q.far < a) { path(q.P); g.closePath(); } g.fill(); g.strokeStyle = w; g.lineWidth = 0.5 * u; g.stroke();
  const C = crush(); for (const { q, at } of L) { const p = q.P[Math.floor(q.h * q.P.length)], a = ss((R.d - at) * 3); g.globalAlpha = a; g.drawImage(C[q.k % 6], sx(p[0] - 7 + 0.5 * Math.sin(R.wind * 0.7 + q.k)), sy(p[1] - 7 + 0.4 * Math.sin(R.wind * 0.9 + q.k * 2)), 14 * u, 14 * u); } g.globalAlpha = 1;
  L.sort((a, b) => a.q.y - b.q.y);
  for (const e of L) {
    const { q } = e, t = R.d - e.at, down = Math.max(q.sinks ? ss((t - 0.35) / 1.5) : 0, ss(e.wet || 0)); if (down >= 1) continue; if (!e.im) e.im = made(q); const m = e.im, a = q.still ? 0 : ss(t / 0.7), rock = q.still ? 0 : Math.exp(-1.3 * t) * Math.sin((q.A < 90 ? 6.4 : 4.6) * t + 0.3) * (0.6 + 0.7 * q.h) + 0.05 * Math.sin(R.wind * 1.3 + q.k), dir = TAU * q.h2, off = a * (0.5 + 1.3 * q.h) + 0.5 * q.h * Math.min(5, t), turn = a * (q.h - 0.5) * (q.A < 90 ? 0.9 : 0.3) * (1 + 0.1 * Math.min(5, t)), k = 1 - 0.115 * a - 0.12 * down, tilt = clamp(1 - 0.5 * Math.abs(rock), 0.35, 1);
    g.save(); g.translate(sx(q.x + (e.px || 0) + Math.cos(dir) * off), sy(q.y + Math.sin(dir) * off * 0.7) + (0.6 * down - 0.7 * Math.max(0, rock)) * u); g.rotate(dir); g.scale(k * tilt, k); g.rotate(turn - dir); g.globalAlpha = 1 - down; g.drawImage(m.im, m.x * u, m.y * u, m.w * u, m.h * u);
    const lit = q.still ? 0 : rock * 0.55; if (Math.abs(lit) > 0.05 || down > 0) { g.beginPath(); q.box.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo']((x - q.x) * u, (y - q.y) * u)); g.closePath(); g.globalAlpha = Math.min(0.75, Math.abs(lit) + 0.8 * down) * (1 - down); g.fillStyle = lit > 0 && down < 0.1 ? '#fff6fb' : '#141c48'; g.fill(); }
    g.restore();
  }
  g.strokeStyle = '#eefaff'; for (const { q, at } of L) { const t = R.d - at, a = (1 - ss(t / 0.7)) * ss(t / 0.06); if (a <= 0.02) continue; g.globalAlpha = 0.6 * a; g.lineWidth = (0.3 + 0.9 * (1 - a)) * u; g.beginPath(); path(q.P); g.closePath(); g.stroke(); }
  g.restore();
}
