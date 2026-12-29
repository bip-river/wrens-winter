import { keep } from './slalompalette.js';
import { snowGlints } from './slalomglints.js';
import { SNOWCAT, loopAt, play, want } from '../core/sfx.js';
import { turn } from '../core/turn.js';
import { lean, LOOK as VIEW } from './slalomdepth.js';
import { allAt, seenAt, sheetUp, standUp } from './slalomrise.js';
import { openPictures } from './slalompictures.js';
import { bell } from './slalomsong.js';
import { PICS, LAY as G } from './slalomliftlinelay.js';
import { DROP, SLEDGES, TURNS, combed, rampAt, roofAt } from './slalomliftline.js';
import { resting, restPics } from './slalomrest.js';
import { fightGround, fightThings } from './slalomfight.js';
import { WAITING, climbed, coolAgain, drawFolk, dusk, flare, folkAt, isDark, lit, standsAt, standsDark, treeGlow, village } from './slalomvillage.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, mod = (a, n) => ((a % n) + n) % n;
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const drawSpr = (g, s, u, k = 1) => s && g.drawImage(s.im, s.x * k * u, s.y * k * u, s.w * k * u, s.h * k * u);
const snd = f => { try { f(); } catch {  } };
const H = G.hut, D = G.deck, K = G.ramp, CATS = G.cat.heads, SUN = G.sun;
export const SNOW = '#f3d3e6', snowAt = y => (y < 650 ? SNOW : '#eef0ff');

const ridge = x => 650 + 0.30 * (x - 50) + 7 * Math.sin(x * 0.055 + 2.2) + 3.5 * Math.sin(x * 0.13 + 0.7) + 1.6 * Math.sin(x * 0.29);
export const sunAt = (x, y) => ss((ridge(x) + 10 - y) / 20);
const DIM = [212, 209, 241], WARM = [255, 247, 232], FROM = 600, LAST = G.len + 40, GREAT = G.trees.find(q => q[2] === 't8'), POSTS = G.trees.filter(q => q[2] === 't9').map(([x, y]) => [x + 1.6, y, 7]);
const LAMPS = [...POSTS.filter(q => q[1] > FROM + 60).map(([x, y]) => [x, y + 2, 12, 0.95]), [GREAT[0], GREAT[1] + 9, 36, 0.8], [H.x, D.y1 + 2, 20, 0.35], ...G.trees.filter(q => /^t1[234]$/.test(q[2])).map(([x, y]) => [x, y + 7, 13, 0.4])];
const evening = () => (typeof document === 'undefined' ? null : once('evening', () => keep(() => {
  const c = canvas(124, LAST - FROM), q = c.getContext('2d'), I = q.createImageData(c.width, c.height);
  for (let j = 0, o = 0; j < c.height; j++) {
    const y = j + FROM + 0.5, late = ss((y - 720) / 900), near = LAMPS.filter(l => Math.abs(l[1] - y) < l[2] * 2.2);
    for (let i = 0; i < c.width; i++, o += 4) { const x = i - 11.5, k = y < 710 ? sunAt(x, y) : 0; let w = 0; for (const l of near) w = 1 - (1 - w) * (1 - l[3] * Math.exp(-(((x - l[0]) / l[2]) ** 2) - ((y - l[1]) / (l[2] * 0.8)) ** 2)); for (let n = 0; n < 3; n++) I.data[o + n] = lerp(lerp(DIM[n] * (1 - late * [0.17, 0.15, 0.05][n]), WARM[n], w), 255, k); I.data[o + 3] = 255; }
  }
  q.putImageData(I, 0, 0); return c;
}, null, [])));

const EVE = { canvas: (w, h) => canvas(w, h), once: (k, f) => once(k, f), sunAt, LAMPS, DIM, WARM, FROM, LAST, evening };

let NOW_ = null;
function lampsIn(L0, C, top, bottom) {
  if (C.y > bottom + 10 || C.y + BEAM.far < top) return L0; const c = NOW_ || (NOW_ = canvas(L0.width, L0.height)), q = c.getContext('2d'), y0 = Math.max(0, Math.floor(top - FROM) - 4), h = Math.min(c.height - y0, Math.ceil(bottom - top) + 32); if (h < 2) return L0;
  q.globalCompositeOperation = 'copy'; q.save(); q.beginPath(); q.rect(0, y0, c.width, h); q.clip(); q.drawImage(L0, 0, y0, c.width, h, 0, y0, c.width, h); q.globalCompositeOperation = 'source-over'; q.globalAlpha = BEAM.k; beamOn(q, cone('warm', [255, 240, 214]), C, x => x + 12, y => y - FROM, 1); q.restore(); return c;
}

export const RISE = { cols: 4, lo: -4, hi: 28, eye: 230, down: 75, x: 60 };
const levelOf = (S, o) => { const n = !(S.air > 0) && (S.world.roof || rampAt(S.x, S.y) > 0) ? S.world.up : S.world.eye || 0; return o.calm ? Math.min(n, H.ridge) : n; };
export const rise = (S, o) => { const n = levelOf(S, o); return { nought: n, down: RISE.down - n }; };
const level = (g, z, sx, sy, draw) => { g.save(); allAt(g, z, sx, sy); draw(); g.restore(); };
export const below = (g, S, o, y, sx, sy, draw) => level(g, 0, sx, sy, draw);
const TALL = v => Math.max(0, -1.4 * v), house = (foot, wall, slope) => v => (foot - v < wall ? Math.max(0, foot - v) : wall + (foot - v - wall) * slope);
const HIGH = { t8: v => Math.max(0, -v), t9: v => Math.max(0, -v), t10: v => Math.max(0, -v), t11: house(17, 13, 0.12), t12: house(4, 9, 0.3), t13: house(4, 9, 0.3), t14: house(4, 7, 0.3) }, BANDS_ = { t8: 6, t10: 3, t11: 4, t12: 4, t13: 4, t14: 4 };
const sized = (s, k) => (k === 1 || !s ? s : { im: s.im, x: s.x * k, y: s.y * k, w: s.w * k, h: s.h * k });
const CAT_UP = 7, DECK_UP = D.z;
const seen = (x, Y, z) => seenAt(x, Y + z, z);

const MADE = new Map(), once = (key, f) => { let v = MADE.get(key); if (v === undefined) MADE.set(key, v = f()); return v; };
resting(() => restPics(MADE));
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const TINT = { snow: [255, 248, 250], shade: [150, 138, 214], smoke: [236, 226, 240], glow: [255, 176, 92], lamp: [255, 226, 168] };
const soft = name => (typeof document === 'undefined' ? null : once(name, () => keep(() => {
  const c = canvas(64, 64), q = c.getContext('2d'), [r, g, b] = TINT[name], f = q.createRadialGradient(32, 32, 0, 32, 32, 32);
  f.addColorStop(0, `rgba(${r},${g},${b},.95)`); f.addColorStop(0.5, `rgba(${r},${g},${b},${name === 'glow' ? 0.28 : 0.5})`); f.addColorStop(1, `rgba(${r},${g},${b},0)`); q.fillStyle = f; q.fillRect(0, 0, 64, 64); return c;
}, null, [])));
const SEAT = [-4, -10, 36, 16];
const seatShade = (riders, skis) => (typeof document === 'undefined' ? null : once('seat' + riders + skis, () => keep(() => {
  const k = 5, [x0, y0, w, h] = SEAT, c = canvas(w * k, h * k), q = c.getContext('2d'), at = (x, y, v) => [x - SUN[0] * v, y - SUN[1] * v]; q.setTransform(k, 0, 0, k, -x0 * k, -y0 * k); q.fillStyle = q.strokeStyle = '#99a9e6'; q.lineCap = q.lineJoin = 'round'; q.filter = 'blur(1px)';
  const bar = (a, b, wide) => { q.lineWidth = wide; q.beginPath(); q.moveTo(...at(...a)); q.lineTo(...at(...b)); q.stroke(); };
  bar([0, 0, 0], [0, 0, 8.4], 0.5); for (const x of [-3.2, 3.2]) bar([x, 0, 8.4], [x, 0, 12.4], 0.5); bar([-3.2, 0, 8.4], [3.2, 0, 8.4], 0.5);
  for (const [y, v0, v1] of [[0, 9.3, 12.2], [1.9, 11.6, 12.4]]) { q.beginPath(); for (const p of [[-3.3, y, v0], [3.3, y, v0], [3.3, y, v1], [-3.3, y, v1]]) q.lineTo(...at(...p)); q.fill(); } q.beginPath(); for (const p of [[-3.3, 0, 12.2], [3.3, 0, 12.2], [3.3, 2, 12.4], [-3.3, 2, 12.4]]) q.lineTo(...at(...p)); q.fill();
  if (riders) for (const x of [-1.6, 1.6]) { bar([x, 0.8, 7.6], [x, 0.8, 11.4], 2.3); bar([x, 0.8, 5.9], [x, 0.8, 6.1], 1.7); if (skis) { bar([x, 2.2, 12.4], [x, 2.6, 16.2], 0.9); bar([x + 0.2, 0.6, 16.6], [x + 0.2, 6, 16.6], 0.7); } }
  return c;
}, null, [])));

const C = G.chair, NEAR = C.x - C.apart, OFF = C.x + C.apart, GAP = (G.drop[1].y - G.drop[0].y) / 3, PACE = 13.2, TOPS = [-128, ...C.towers];
const UP_ = ['chA', 'chB', 'chC', 'chB', 'chA', 'chC'], DOWN_ = ['che0', 'cha', 'che1', 'che0', 'chb', 'che1', 'che0'];
export function cableAt(y) {
  if (y >= TOPS.at(-1)) return C.z + 11 - (y - TOPS.at(-1)) / (C.y1 - TOPS.at(-1)) * 13;
  let i = 0; while (i < TOPS.length - 2 && TOPS[i + 1] <= y) i++; const q = clamp((y - TOPS[i]) / (TOPS[i + 1] - TOPS[i]), 0, 1); return C.z + 11 - 2.6 * 4 * q * (1 - q);
}
function runLift(R, S) {
  const i = G.drop.findIndex((d, j) => !S.world.drops[j] && d.y > S.y), d = G.drop[i]; let v = PACE;
  if (d && S.started && !(S.down > 0)) { const left = (d.y - S.y) / Math.max(38, S.speed || 40) - DROP.warn; if (left > 0.25) { const far = mod(R.lift - d.y, GAP), n = Math.max(0, Math.round((PACE * left - far) / GAP)); v = clamp((far + n * GAP) / left, 7.5, 20); } else v = R.liftV || PACE; }
  R.liftV = lerp(R.liftV || PACE, v, Math.min(1, R.dt * 4)); R.lift -= R.liftV * R.dt; R.lift2 += PACE * R.dt;
}
const seats = (R, top, bottom, f) => {
  for (let k = Math.ceil((Math.max(top - 12, -130) - R.lift) / GAP), y; (y = R.lift + k * GAP) < Math.min(bottom + 40, C.y1 + 8); k++) f(NEAR, y, UP_[mod(k, UP_.length)] + (R.light.has(k) ? 3 : 0), k);
  for (let k = Math.ceil((Math.max(top - 12, -130) - R.lift2) / GAP), y; (y = R.lift2 + k * GAP) < Math.min(bottom + 40, C.y1 + 8); k++) { const n = DOWN_[mod(-k, DOWN_.length)]; f(OFF, y, n.length > 3 ? n : n + (Math.abs(y - R.y) < 62 ? 3 : 2), null); }
};

const DECK = [[-12, 24.4, 0, 0], [-6.8, 25.2, 4, 13], [-1.2, 24.7, 2, 1], [12.2, 23.4, 5, 0], [12.3, 13.6, 8, 1], [-8.4, 4.8, 6, 13], [-3.9, 8, 1, 0], [0.7, 8.6, 11, 1], [5.4, 6.6, 9, 13], [9.6, 7.8, 10, 0]].map(([x, y, i, idle], n) => ({ x: H.x + x, y: H.y1 + y, z: D.z, i, idle, n, deck: 1 }));
const LINE = [[17, 1682, 10, 3], [22.5, 1686, 2, 3], [27.5, 1690.5, 6, 2], [83, 1681.5, 9, 3], [77.5, 1686, 1, 3], [72, 1690, 8, 2], [12, 1688, 5, 2], [88, 1688, 11, 3]].map(([x, y, i, idle], n) => ({ x, y, z: 0, i, idle, n: n + 20 }));
const KIDS = SLEDGES.map(([x, y, i, idle], n) => ({ x, y, z: 0, i, idle, n: n + 40, kid: 1 }));
export const PEOPLE = [...DECK, ...LINE, ...KIDS];
function doing(R, S, p) {
  const t = R.clock, late = 0.25 * hash(p.n * 3.7), dx = R.x - p.x, dy = R.y - p.y, W = S.world, end = R.end != null ? R.t - R.end : -1, beat = t * (2.6 + 0.5 * hash(p.n)) + hash(p.n * 1.9) * 9;
  const loud = p.deck ? W.went === 'leap' || W.went === 'side' || W.went === 'corner' : 1, glad = p.kid ? Math.abs(dy - 6) < 26 : p.deck ? R.up && t - R.up > late && t - R.up < 4.2 + late : end > late;
  const seen = p.deck ? dy > -118 && dy < 150 : dy > -96 || end >= 0; if (!seen) return [p.idle === 13 && Math.sin(t * 0.5 + p.n * 2) > 0.3 ? 0 : p.idle, false, 0];
  const jump = glad ? 1.5 * Math.max(0, Math.sin(beat * Math.PI)) ** 1.5 : 0, a = Math.atan2(dx, -dy);
  if (glad && dy > 12) return [9 + mod(Math.floor(beat * 2), 4), false, jump];
  const q = Math.abs(a), left = a < 0, up = glad || (loud && p.deck && dy > -34) || (!p.deck && !p.kid && (dy > -52 || end >= 0)); if (!up) return [q < 0.35 ? 3 : q < 1.4 ? 2 : 1, q < 1.4 ? left : !left, 0];
  return [[4, 5, 6, 7, 8][Math.min(4, Math.floor(q / Math.PI * 4 + 0.5))], !left, jump];
}
function person(g, im, W, [f, back], i, x, y, u) { const [cw, ch, up, n] = W, w = im.width / n, h = im.height / WHO.length, r = WHO.indexOf(i); g.save(); g.translate(x, y); if (back) g.scale(-1, 1); g.drawImage(im, f * w, r * h, w, h, -cw / 2 * u, -up * u, cw * u, ch * u); g.restore(); }
const WHO = [0, 1, 2, 4, 5, 6, 8, 9, 10, 11];
const STRUNG = [[24.6, 1740, 73.4, 1748, 11.5, 4], [22.2, 1678, 24.2, 1739, 11.5, 2.6], [77.8, 1678, 74.2, 1747, 11.5, 2.6]].map(([a, b, c, d, z, sag]) => Array.from({ length: 25 }, (_, i) => { const q = i / 24; return [lerp(a, c, q), lerp(b, d, q), z - sag * 4 * q * (1 - q)]; }));
export const crowd = S => Math.max(0, 0.75 * (1 - Math.abs(S.y - 640) / 130), 0.8 * (1 - Math.abs(S.y - G.fin - 10) / 120));

const BANDS = 6, WIDE = (H.y1 - H.y0) / BANDS, EAVE = H.half + H.eave, over_ = d => H.ridge - 7 * (Math.min(d, EAVE) / H.half) ** 1.25 - 0.9 * ss((d - 15.6) / 2.6);
const edge = (j, s, d) => (j <= 0 ? H.y0 - 14 : j >= BANDS ? H.y1 + 14 : H.y0 + j * WIDE + 2.2 * Math.sin(d * 0.42 + j * 2.1 + s) + 0.7 * Math.sin(d * 1.15 + j * 1.3 + 2 * s));
function piece(g, j, j2, s, d0, d1, sx, sy) {
  const n = Math.max(2, Math.ceil((d1 - d0) / 1.6)), P = [], rough = (d, q) => (d <= 0 || d > EAVE ? d : d + 1.2 * Math.sin(q * 3.4 + j * 2.7 + s + d) + 0.4 * Math.sin(q * 8 + j + d * 2)), put = (d, y) => { const z = over_(Math.max(0, d)); P.push(seenAt(H.x + s * d, y, z)); };
  for (let i = 0; i <= n; i++) { const d = lerp(d0, d1, i / n); put(d, edge(j, s, d)); }
  for (let q = 1; q < 6; q++) { const d = rough(d1, q / 6); put(d, lerp(edge(j, s, d1), edge(j2, s, d1), q / 6)); }
  for (let i = n; i >= 0; i--) { const d = lerp(d0, d1, i / n); put(d, edge(j2, s, d)); }
  for (let q = 5; q > 0; q--) { const d = rough(d0, q / 6); put(d, lerp(edge(j, s, d0), edge(j2, s, d0), q / 6)); }
  P.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](sx(x), sy(y))); g.closePath();
}
const PARTS = [[0, 7.2, 0.14], [7.2, 13.4, 0.06], [13.4, 21, 0]];
const SLIDE = 20; function slid(e, d) { e = Math.max(0, e); const far = SLIDE * e * e, at = d + far; if (at <= EAVE) return { dx: far, dz: over_(d) - over_(at), z: over_(at) }; const t0 = Math.sqrt((EAVE - d) / SLIDE), f = e - t0, v = 2 * SLIDE * t0; const z = over_(EAVE) - v * 0.42 * f - 26 * f * f; return { dx: EAVE - d + v * f * 0.8, dz: over_(d) - z, z }; }

const RUNS = new WeakMap();
function runOf(S, o) {
  let R = RUNS.get(S); if (!o) return R;
  const end = o.stop ? o.stop.t : 0, t = S.started ? (S.time || 0) + end : 0, now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0;
  if (!R || t < R.t - 0.05) { RUNS.set(S, R = { t, dt: 0, n: 0, seen: S.world.ev.length, bits: [], clock: 0, lift: G.drop[0].y + 30, lift2: 0, light: new Set(), slabs: {}, lit: 0, sun: sunAt(S.x, S.y) > 0.5 }); }
  const dt = S.started ? t - R.t : o.idle != null || o.live ? now - (R.now ?? now) : 0;
  if (t !== R.t || (dt > 0 && now !== R.now)) { R.dt = clamp(dt, 0, 0.05); R.t = t; R.n++; }
  R.now = now; R.x = o.x + (o.stop ? o.stop.dx || 0 : 0); R.y = o.y + (o.stop ? o.stop.dy || 0 : 0); R.back = S.ended || !S.started ? 0 : o.back || 0;
  if (S.ended && R.end == null) R.end = t; else if (!S.ended) R.end = null;
  return see(S, R);
}
const bit = (R, b) => R.bits.push({ at: R.clock, ...b });
const puffs = (R, n, f) => { for (let j = 0; j < n; j++) bit(R, f(Math.random(), Math.random(), j)); };
function bitAt(b, t) { const e = t - b.at, dr = b.drag ?? 1.6, q = (1 - Math.exp(-dr * e)) / dr, gr = b.g ?? 16; return [b.x + b.vx * q, b.y + b.vy * q, Math.max(0, b.z + b.vz * e - 0.5 * gr * e * e), e / b.life]; }
const ring = (R, n, x, y, r, v, on = 0, more) => puffs(R, n, (h, h2) => { const a = TAU * h, q = v * (0.4 + 0.6 * h2); return { x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * 0.7, z: 0.3, vx: Math.cos(a) * q, vy: Math.sin(a) * q * 0.7 + on, vz: 4 + 12 * h2, r: 0.7 + 1.5 * h2, life: 0.5 + 0.5 * h, drag: 2.6, ...more }; });
const grains = (R, n, x, y, z, v, more) => puffs(R, n, (h, h2) => ({ dot: 1, x: x + (h - 0.5) * 3, y: y + (h2 - 0.5) * 2, z, vx: (h - 0.5) * v, vy: (h2 - 0.3) * v * 0.7, vz: 8 + 22 * h2, r: 0.12 + 0.24 * h, life: 0.55 + 0.35 * h2, drag: 0.7, g: 58, ...more }));

function see(S, R) {
  if (R.did === R.n) return R; R.did = R.n; village(S, R); if (S.started && !R.asked) { R.asked = 1; snd(() => turn(2).then(() => want(SNOWCAT))); } R.clock += R.dt;
  const W = S.world, E = W.ev, t = R.t; if (R.seen > E.length) R.seen = 0;
  for (; R.seen < E.length; R.seen++) {
    const [at, k, a, b, c, d, lv] = E[R.seen]; if (at > t) break; if (t - at > 1.5) continue;
    if (k === 'loose') { const q = G.drop[a], n = Math.round((q.y - R.lift) / GAP); R.light.add(n); (R.drops ||= [])[a] = { at: R.clock, n }; snd(() => { play('clatter1', { gain: 0.55, rate: 1.5, pan: 0.45, lp: 5200 }); play('clatter2', { gain: 0.4, rate: 1.7, pan: 0.45, delay: 0.16, lp: 5200 }); }); }
    else if (k === 'hatful') { puffs(R, 34, (h, h2) => ({ x: b + (h - 0.5) * 6, y: c + 1 + h2, z: 5 + 5 * h2, vx: (h - 0.5) * 30, vy: S.speed * 0.6 + 20 * (h2 - 0.3), vz: 6 + 14 * h2, r: 0.8 + 1.6 * h, life: 0.5 + 0.4 * h2, g: 34 })); grains(R, 26, b, c, 6, 40, { vy: S.speed * 0.7 }); snd(() => { play('plop2', { gain: 1, rate: 0.85 }); play('snowfall', { gain: 0.8, rate: 1.2 }); }); }
    else if (k === 'pelted') { R.pelted = R.clock; const f = -2 * (W.peltSide || 1); puffs(R, 20, (h, h2, j) => { const w = 6.283 * h, k = Math.random(), q = 30 * k * k + 3; return { at: R.clock - 0.03, clean: 1, x: a + f + Math.cos(w) * 1.0 * k, y: b + 0.4, z: c + 1.0 * k * Math.sin(w), vx: Math.cos(w) * q + 5 * f, vy: S.speed * (0.94 - 0.3 * k) + 6 * (h2 - 0.5), vz: 3 + Math.sin(w) * q * 0.8, r: j < 5 ? 1.2 + 0.8 * h2 : 0.4 + 0.8 * h2 * h2, life: j < 5 ? 0.13 + 0.08 * h2 : 0.2 + 0.22 * h2, drag: 1.4, g: 46 }; }); puffs(R, 80, (h, h2) => { const w = 6.283 * h, k = Math.random(), q = 6 + 44 * k * k; return { at: R.clock - 0.035, dot: 1, x: a + Math.cos(w) * 1.2 * h2, y: b + 0.5, z: c + Math.sin(w) * 1.2 * h2, vx: Math.cos(w) * q, vy: S.speed * (0.95 - 0.35 * k), vz: 6 + Math.sin(w) * q, r: 0.14 + 0.42 * h2 * h2, life: 0.4 + 0.5 * k, drag: 0.9, g: 58 }; }); snd(() => { play('plop2', { gain: 1, rate: 0.95 }); play('snowfall', { gain: 0.5, rate: 1.4 }); play('ohh', { gain: 0.4, rate: 1.12, lp: 4600, delay: 0.1 }); }); }
    else if (k === 'thrown') { const w = Math.sign(a - 4.5) * 0.4; if (Math.abs(R.y - 1480) < 130) snd(() => play('silk', { gain: b ? 0.4 : 0.16, rate: 1.7, lp: 4200, pan: w })); }
    else if (k === 'splat' || k === 'smack') { const hard = d === 2 ? 2 : k === 'smack' ? 1.2 : 0.8, l = c < 1, w = d === 1 || !l ? Math.sign(a - 50) : 0;
      puffs(R, Math.round(7 * hard), (h, h2) => ({ at: R.clock - 0.03, x: a + (h - 0.5) * 1.6, y: b + (l ? 0.4 * (h2 - 0.5) : 0.6), z: c + 0.8 * h2, vx: (h - 0.5) * 22 - 4 * w, vy: 12 * (h2 - 0.4), vz: 2 + 9 * h2, r: 0.4 + 0.8 * h * hard, life: 0.22 + 0.2 * h2, g: 30 }));
      puffs(R, Math.round(26 * hard), (h, h2) => { const f = 6.283 * h, k = Math.random(), q = (5 + 30 * k * k) * (0.7 + 0.3 * hard); return { at: R.clock - 0.03, dot: 1, x: a + 0.8 * Math.cos(f) * h2, y: b + (l ? 0.6 * Math.sin(f) * h2 : 0.6), z: c + (l ? 0.2 : 0.8 * Math.sin(f)), vx: Math.cos(f) * q, vy: (l ? 0.75 : 0.3) * Math.sin(f) * q + 3 * (h2 - 0.3), vz: l ? 4 + 16 * h2 : 4 + 0.7 * Math.sin(f) * q, r: 0.12 + 0.4 * h2 ** 3, life: 0.3 + 0.35 * k, drag: 1.2, g: 62 }; });
      if (l) (R.dents ||= []).push([a, b]); const near = clamp(1.1 - Math.abs(R.y - b) / 130, 0, 1); if (near > 0) snd(() => { play(k === 'smack' ? 'plop2' : 'plop1', { gain: 0.6 * near, rate: 1.1 + 0.3 * Math.random(), pan: (a - 50) / 80 }); }); }
    else if (k === 'clear') snd(() => [4, 7].forEach((s, i) => bell(s + a, { vel: 0.3, after: 0.08 * i, pan: 0.2 })));
    else if (k === 'ramp') { R.hopped = R.clock; ring(R, 14, a, b, 2, 20, 34, { z: K.z }); grains(R, 16, a, b + 1, K.z, 26, { vy: S.speed * 0.6 }); snd(() => { play('silk', { gain: 0.8, rate: 0.8, lp: 3000 }); play('ohh', { gain: 0.5, lp: 4200, rate: 1.05, delay: 0.1 }); [0, 4, 7].forEach((s, i) => bell(s, { vel: 0.32, after: 0.06 * i, pan: -0.1 })); }); }
    else if (k === 'leap') { R.up = R.clock; ring(R, 16, a, b, 2, 22, 30, { z: H.ridge }); snd(() => { play('silk', { gain: 0.9, rate: 0.62, lp: 2600 }); play('cheer', { gain: c ? 0.85 : 0.6, rate: 1.03, lp: 5400, delay: 0.12 }); play('cowbell', { gain: 0.55, delay: 0.2 }); [0, 4, 7, 9, 11, 14].slice(0, c ? 6 : 3).forEach((s, i) => bell(2 + s, { vel: 0.52 - 0.03 * i, after: 0.09 * i, pan: 0.25 * Math.sin(i * 2) })); }); }
    else if (k === 'corner' || k === 'side') { R.up = R.clock + 0.2; snd(() => { play(k === 'side' ? 'ohh' : 'cheer', { gain: 0.5, rate: 1.05, lp: 4600, delay: 0.1 }); play('silk', { gain: 0.6, rate: 0.9, lp: 2600 }); }); }
    else if (k === 'land' && c === 'ramp') { ring(R, 40, a, b, 2.5, 30, 26, { z: H.ridge, floor: 1 }); grains(R, 22, a, b, H.ridge, 40, { vy: 40 }); R.thump = R.clock; snd(() => { play('trunk1', { gain: 0.8, rate: 0.8 }); play('plunge1', { gain: 0.8, rate: 1.05 }); play('clatter2', { gain: 0.35, rate: 0.7, delay: 0.05, lp: 3200 }); }); }
    else if (k === 'land') { const big = c === 'leap'; ring(R, big ? 54 : 34, a, b, 2.5, big ? 42 : 28, 24); grains(R, big ? 34 : 18, a, b, 0.5, 46, { vy: 40 }); snd(() => { play(big ? 'plunge2' : 'plunge1', { gain: 0.95, rate: 0.9 }); play('snowfall', { gain: 0.7, delay: 0.08 }); }); }
    else if (k === 'faster') { if (a > (R.step || 0)) snd(() => bell([0, 2, 4, 7, 9][a - 1], { vel: 0.22 + 0.05 * a, pan: 0.08 * a - 0.2 })); R.step = a; }
    else if (k === 'wide') { R.step = 0; snd(() => { bell(4, { vel: 0.2 }); bell(2, { vel: 0.18, after: 0.1 }); }); }
    else if (k === 'kept') { const all = a === TURNS; snd(() => (all ? [7, 9, 11, 14, 16] : [4 + a, 7 + a]).forEach((s, i) => bell(s, { vel: all ? 0.44 : 0.34, after: 0.07 * i, pan: 0.12 * i - 0.1 }))); }
    else if (k === 'draws in') { R.toot = R.clock; snd(() => { play('toot', { gain: 0.8, pan: 0.45, lp: 5000 }); }); }
  }
  lets(R, S);
  { const on = sunAt(R.x, R.y) > 0.5; if (S.started && R.sun && !on && R.y < 730 && !(S.down > 0) && W.went !== 'leap') snd(() => [9, 7, 4, 2, 0].forEach((s, i) => bell(s, { vel: 0.26, after: 0.12 * i, pan: 0.1 * i - 0.2 }))); R.sun = on; }
  cat(R, S);
  { const q = clamp((R.y - TREE[1] + 78) / 128, 0, 1), n = Math.floor(q * 5 + 0.01); if (n > R.lit && S.started && q < 1.01 && !R.dark) { if (R.y < TREE[1] + 90 && !(S.down > 0)) snd(() => bell([0, 2, 4, 7, 9][Math.min(4, n - 1)] + 2, { vel: 0.26, pan: -0.3 })); R.lit = n; } }
  if (R.end != null && !R.over) { R.over = 1; const won = W.turns >= TURNS; snd(() => { play('cheer', { gain: won ? 0.8 : 0.5, rate: 1.02, lp: 5600, delay: 0.1 }); if (won) { play('cowbell', { gain: 0.6, delay: 0.2 }); [0, 4, 7, 11, 14].forEach((s, i) => bell(s, { vel: 0.42, after: 0.3 + 0.1 * i, pan: 0.2 * Math.sin(i * 2) })); } }); }
  if (R.dt > 0) {
    runLift(R, S);
    if (R.bits.length > 900) R.bits.splice(0, R.bits.length - 900); R.bits = R.bits.filter(b => R.clock - b.at < b.life);
  }
  return R;
}
const TREE = GREAT;
const CAT_ = (C, x, y) => { const s = Math.sin(C.a), c = Math.cos(C.a); return [C.x + x * c + y * s, C.y - x * s + y * c]; };
const near_ = (C, S) => clamp(1 - Math.abs(C.y - S.y) / 190, 0, 1);
function cat(R, S) {
  const C = S.world.cat, k = near_(C, S), dead = S.ended || !S.started || S.y > C.y + 230;
  snd(() => { const go = C.mode === 'go' ? 1 : 0.62; if (k > 0 || R.hum) { loopAt('snowcat', dead ? 0 : k * k * go, 900 + 3600 * k, 0.2); R.hum = k > 0; } const f = S.world.fresh; if (f > 0.02 || R.zip) { loopAt('rush', dead || S.air > 0 || S.down > 0 ? 0 : 0.75 * f, 1200 + 5200 * f, 0.12); R.zip = f > 0.02; } });
  if (!(R.dt > 0)) return;
  if (C.mode === 'go' && C.v > 2 && C.y < R.y + 190) {
    const v = C.v / 40; puffs(R, 3, (h, h2) => { const [x, y] = CAT_(C, (h - 0.5) * 21, -12.8 - h2); return { x, y, z: 0.4, vx: (h2 - 0.5) * 5, vy: 9 * v + 6 * h2, vz: (3 + 7 * h2) * v, r: 0.7 + 1.1 * h, life: 0.45 + 0.4 * h2, drag: 2.4, g: 20, low: 1 }; });
    grains(R, 2, ...CAT_(C, (Math.random() - 0.5) * 20, 13), 1.5, 16, { vy: 30 * v });
  }
  if (Math.random() < 0.35 && Math.abs(C.y - R.y) < 190) { const [x, y] = CAT_(C, 4.4, -4); bit(R, { x, y, z: 13, vx: -2 + 2 * Math.random(), vy: -1, vz: 7, r: 0.7 + 0.5 * Math.random(), life: 1.1, drag: 0.8, g: -3, faint: 0.35 }); }
  const f = S.world.fresh; if (f > 0.12 && !(S.air > 0) && !(S.down > 0) && !S.ended) for (let i = 0; i < 1 + 3 * f; i++) { const h = Math.random(), h2 = Math.random(), sd = Math.random() < 0.5 ? -1 : 1; bit(R, { dot: h < 0.55, x: R.x + sd * (0.9 + h), y: R.y - 1 - 2 * h2, z: 0.2, vx: sd * (8 + 20 * h) * (0.5 + f) + 0.3 * S.vx, vy: S.speed * (0.25 + 0.3 * h2), vz: (5 + 13 * h2) * (0.5 + 0.7 * f), r: h < 0.55 ? 0.13 + 0.2 * h2 : 0.4 + 0.6 * h2, life: 0.35 + 0.35 * h2, drag: 1.6, g: 40 }); }
}
const BEAM = { far: 92, wide: 0.56, soft: 0.34, fade: 66, k: 0.66 };
export function beamAt(C, x, y) { const [ox, oy] = CAT_(C, 0, 6), dx = x - ox, dy = y - oy, d = Math.hypot(dx, dy); if (d < 4 || d > BEAM.far) return 0; const off = Math.abs(Math.atan2(dx, dy) - C.a); return ss((BEAM.wide - off) / BEAM.soft) * ss((BEAM.far - d) / BEAM.fade); }
const cone = (name, [cr, cg, cb]) => once('cone' + name, () => typeof document === 'undefined' ? null : keep(() => { const n = BEAM.far, c = canvas(2 * n, n), q = c.getContext('2d'), I = q.createImageData(2 * n, n); for (let j = 0, o = 0; j < n; j++) for (let i = 0; i < 2 * n; i++, o += 4) { const x = i + 0.5 - n, y = j + 0.5, d = Math.hypot(x, y), off = Math.abs(Math.atan2(x, y)); I.data[o] = cr; I.data[o + 1] = cg; I.data[o + 2] = cb; I.data[o + 3] = 255 * ss((BEAM.wide - off) / BEAM.soft) * ss((n - d) / BEAM.fade) * ss((d - 1) / 6); } q.putImageData(I, 0, 0); return c; }, null, []));
const beamOn = (g, im, C, sx, sy, u) => { const [x, y] = CAT_(C, 0, 6); g.save(); g.translate(sx(x), sy(y)); g.rotate(-C.a); g.drawImage(im, -BEAM.far * u, 0, 2 * BEAM.far * u, BEAM.far * u); g.restore(); };
const facing = (a, y) => { const d = a * 180 / Math.PI; let n = 0; CATS.forEach((h, i) => { if (Math.abs(h - d) < Math.abs(CATS[n] - d)) n = i; }); return ['k' + n + (Math.floor(y / 2.4) % 2 ? 'b' : 'a'), -(d - CATS[n]) * Math.PI / 180]; };
function lets(R, S) {
  if (S.world.went && S.world.went !== 'round') for (let j = 0; j < BANDS; j++) if (!R.slabs[j] && S.y > H.y0 + (j + 0.55) * WIDE) { R.slabs[j] = R.clock; if (R.t - (R.whump || -9) > 0.24) { R.whump = R.t; snd(() => { play('snowfall', { gain: 0.5, rate: 0.75 + 0.06 * j, pan: j % 2 ? 0.4 : -0.4, delay: 0.25 }); if (j % 2 === 0) play('thud3', { gain: 0.42, rate: 0.62, lp: 700, delay: 0.75, pan: j % 4 ? 0.35 : -0.35 }); }); } }
  for (const j in R.slabs) {
    const e = R.clock - R.slabs[j], y = H.y0 + (+j + 0.5) * WIDE; if (!R['down' + j] && e > 0.74) { R['down' + j] = R.clock; for (const s of [-1, 1]) puffs(R, 12, (h, h2) => ({ x: H.x + s * (18 + 8 * h), y: y + (h2 - 0.5) * WIDE * 1.2, z: 1 + 3 * h, vx: s * (4 + 20 * h2), vy: (h - 0.5) * 16, vz: 4 + 9 * h2, r: 1.2 + 2.2 * h2, life: 0.7 + 0.6 * h, drag: 2.4, g: 12 })); }
    else if (e < 0.8 && R.dt > 0) for (const s of [-1, 1]) if (hash(R.n * 1.3 + +j * 7 + s) < 0.6) bit(R, { x: H.x + s * (EAVE - 1 + 2 * Math.random()), y: y + (Math.random() - 0.5) * WIDE, z: 9, vx: s * 7, vy: 0, vz: 1, r: 0.6 + Math.random(), life: 0.6, g: 30 });
  }
}

const heap = s => once('heap' + s, () => Array.from({ length: 13 }, (_, i) => [(hash(i * 2.3 + s) - 0.5) * 11, (hash(i * 5.1 + s) - 0.5) * 7, 0.7 + 1.5 * hash(i * 9.7 + s)]).sort((a, b) => a[1] - b[1]));
export function ground(g, S, o, top, bottom, sx, sy, u) {
  const R = runOf(S, o), A = openPictures(PICS);
  snowGlints(g, A, R.now, sx, sy, u, top, bottom);
  const far = VIEW.eye ? levelOf(S, o) : 0; top -= far; bottom += far;
  keep(() => {
    allAt(g, 0, sx, sy);
    fresh(g, A, S, sx, sy, u, top, bottom);
    g.save(); g.globalCompositeOperation = 'multiply'; g.imageSmoothingEnabled = true;
    if (top < C.y1) seats(R, top - 14, bottom, (x, y, n) => { const c = seatShade(!n.startsWith('che'), !/^ch[A-Ze]/.test(n)), z = cableAt(y); if (!c) return; g.globalAlpha = sunAt(x + SUN[0] * z, y + SUN[1] * z); g.drawImage(c, sx(x + SUN[0] * z + SEAT[0]), sy(y + SUN[1] * z + SEAT[1]), SEAT[2] * u, SEAT[3] * u); });
    g.restore();
    const I = soft('snow'), B = soft('shade');
    for (const [i, d] of G.drop.entries()) {
      const q = R.drops && R.drops[i]; if (!q || !I || d.y < top - 10 || d.y > bottom + 10) continue; const e = R.clock - q.at, p = clamp((e - 0.18) / (DROP.fall - 0.18), 0, 1);
      if (p < 1) { const r = lerp(3, d.r * 1.15, p) * u; g.globalAlpha = 0.75 * p; g.drawImage(B, sx(d.x) - r, sy(d.y) - 0.6 * r, 2 * r, 1.2 * r); g.globalAlpha = 1; continue; }
      if (!q.down) { q.down = 1; ring(R, 40, d.x, d.y, 3, 34, 0); snd(() => { play('plop1', { gain: 0.95, rate: 0.8, pan: 0.3 }); play('snowfall', { gain: 0.45, rate: 1.3, pan: 0.3 }); }); }
      for (const [x, y, r] of heap(i)) { g.globalAlpha = 0.6; g.drawImage(B, sx(d.x + x - r * 1.7), sy(d.y + y - r * 0.3), 2.8 * r * u, 1.5 * r * u); }
      for (const [x, y, r] of heap(i)) { g.globalAlpha = 1; g.drawImage(I, sx(d.x + x - r * 1.2), sy(d.y + y - r * 1.1), 2.4 * r * u, 1.9 * r * u); } g.globalAlpha = 1;
    }
    fightGround(g, S, u, sx, sy, top, bottom, { seenAt, soft });
    for (const p of [...LINE, ...KIDS]) { if (p.y < top || p.y > bottom + 12 || !B) continue; g.globalAlpha = 0.5; g.drawImage(B, sx(p.x - 3), sy(p.y - 1.2), 6 * u, 2.8 * u); } g.globalAlpha = 1;
    g.save(); for (const b of R.bits) { if (b.dot || b.clean || !B) continue; const [x, y, z, p] = bitAt(b, R.clock); if (p <= 0 || p >= 1 || z < 1 || y < top || y > bottom) continue; const r = b.r * (1.1 + p) * u, k = sunAt(x, y); g.globalAlpha = 0.3 * (1 - p) * Math.min(1, z / 5); g.drawImage(B, sx(x + z * SUN[0] * 0.5 * k) - r, sy(y + z * SUN[1] * 0.5 * k) - 0.6 * r, 2 * r, 1.2 * r); } g.restore();
  }, null, []);
}

function fresh(g, A, S, sx, sy, u, top, bottom) {
  const C = S.world.cat, P = G.cat.fresh, end = combed(S.world); if (P[0][1] > bottom || end + 14 < top) return;
  g.save(); g.imageSmoothingEnabled = true; g.beginPath(); const [ax, ay] = CAT_(C, -60, -G.cat.comb), [bx, by] = CAT_(C, 60, -G.cat.comb);
  if (C.mode === 'go' || C.mode === 'wait') { g.moveTo(sx(ax), sy(ay)); g.lineTo(sx(bx), sy(by)); g.lineTo(sx(bx + 200), sy(by - 500)); g.lineTo(sx(ax - 200), sy(ay - 500)); g.clip(); }
  for (const [n, y0, y1] of P) { const s = A.s[n]; if (s && y0 < bottom && y1 > top) g.drawImage(s.im, sx(s.x), sy(s.y), s.w * u, s.h * u); } g.restore();
  const B = soft('shade'); if (B && C.y > top - 20 && C.y < bottom + 20) { g.save(); g.globalCompositeOperation = 'multiply'; g.translate(sx(C.x), sy(C.y)); g.rotate(-C.a); for (const [x, y, w, h, a] of [[0, -1, 34, 40, 0.75], [-6.6, 0, 11, 26, 0.7], [6.6, 0, 11, 26, 0.7], [0, 13, 26, 8, 0.6], [0, -12.6, 24, 6, 0.6]]) { g.globalAlpha = a; g.drawImage(B, (x - w / 2) * u, (y - h / 2) * u, w * u, h * u); } g.restore(); }
}

export function things(S, o, u, sx, sy, top, bottom, w, h) {
  const R = runOf(S, o), A = openPictures(PICS), out = [], live = !o.calm, t = R.now, up = !!VIEW.eye, far = up ? levelOf(S, o) : 0; top -= far; bottom += far;
  for (const [x, y, name, k] of G.trees) {
    if (y < top - 3 || y > bottom + 56) continue; const sway = +name.slice(1) < 8 ? 0.008 : 0, hit = S.down > 0 && S.fall && S.fall.o;
    out.push({ y: hit && Math.abs(hit.x - x) < 1 && Math.abs(hit.y - y) < 1 ? Math.min(y, o.y - 0.02) : y, real: g => {
      const s = A.s[name], [fx, fy] = seenAt(x, y, 0), X = sx(fx), Y = sy(fy); if (!s) return; g.translate(X, Y); if (live && sway) { if (!up) lean(g, X, Y, w, h); g.transform(1, 0, sway * Math.sin(t + x * 0.3 + y * 0.05), 1, 0, 0); }
      const f = HIGH[name], put = (s, a) => { g.save(); g.globalAlpha *= a; if (up) { g.translate(-X, -Y); standUp(g, sized(s, k), x, y, u, sx, sy, 0, f ? v => k * f(v / k) : TALL, BANDS_[name] || 1); } else drawSpr(g, s, u, k); g.restore(); };
      if (!standsDark(EVE, R, A, name, y, put)) put(s, 1);
    } });
  }
  if (top < C.y1 + 10) {
    seats(R, top, bottom, (x, y, n) => { const z = cableAt(y), [X, Y, k] = seenAt(x, y, z); out.push({ y: y + 6, real: g => { g.translate(sx(X), sy(Y)); g.rotate(live ? 0.012 * Math.sin(t * 1.3 + y * 0.05) : 0); drawSpr(g, A.s[n], u, k); } }); });
    for (const [i, d] of G.drop.entries()) { const q = R.drops && R.drops[i]; if (q && R.clock - q.at < DROP.fall + 1.5 && d.y > top - 6 && d.y < bottom + 40) out.push({ y: d.y + 5.9, real: g => keep(() => falling(g, R, d, i, R.clock - q.at, sx, sy, u), null, []) }); }
  }
  if (bottom > H.y0 - 30 && top < D.y1 + 12) hut(R, S, A, out, u, sx, sy);
  fightThings(S, R, A, out, u, sx, sy, top, bottom, { seenAt, level, soft });
  const W2 = A.s.who; for (const p of isDark(S) ? [...PEOPLE, ...WAITING] : PEOPLE) if (W2 && p.y > top - 2 && p.y < bottom + 16) out.push({ y: standsAt(R, p).y, real: g => { g.imageSmoothingQuality = 'high'; allAt(g, p.z, sx, sy); const { x: X, y: Y } = standsAt(R, p); if (p.waits && R.sw != null) { const B = soft('shade'), a = treeGlow(R, 0.4), d = Math.atan2(Y - TREE[1], X - TREE[0]), far = Math.hypot(X - TREE[0], Y - TREE[1]), l = 5 + 0.14 * far; if (B && a > 0) { g.save(); g.translate(sx(X), sy(Y - 0.3)); g.rotate(d); g.globalAlpha = 0.8 * a; g.globalCompositeOperation = 'multiply'; g.drawImage(B, -1.2 * u, -1.5 * u, l * u, 3 * u); g.restore(); } }
    if (p.deck || p.waits) { const B = soft('shade'); if (B) { g.globalAlpha = p.waits ? 0.7 : 0.45; g.globalCompositeOperation = 'multiply'; g.drawImage(B, sx(X - 3), sy(Y - p.z - 1.3), 6 * u, 2.8 * u); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } } if (p.waits) { if (A.s.folk) drawFolk(g, A.s.folk.im, p, folkAt(p, t, R.sw == null ? null : R.t - R.sw, live), sx(X), sy(Y), u); return; } const f = live ? doing(R, S, p) : [p.idle, false, 0]; person(g, W2.im, CELL, f, p.i, sx(X), sy(Y - p.z - f[2]), u); } });
  const K_ = S.world.cat; if (K_.y > top - 20 && K_.y < bottom + 34) { const [n, q] = facing(K_.a, K_.y), go = K_.mode === 'go' ? 1 : 0.4; out.push({ y: K_.y + 9, real: g => { g.imageSmoothingQuality = 'high'; allAt(g, CAT_UP, sx, sy); g.translate(sx(K_.x + (live ? 0.05 * go * Math.sin(t * 71) : 0)), sy(K_.y - (live ? 0.07 * go * Math.abs(Math.sin(t * 53)) : 0))); g.rotate(q); drawSpr(g, A.s[n], u); } }); }
  return out;
}
const CELL = (PICS.spr.find(s => s[0] === 'who') || []).slice(2);
function falling(g, R, d, i, e, sx, sy, u) {
  const I = soft('snow'), B = soft('shade'); if (!I) return; const z0 = 17;
  for (let j = 0; j < 12; j++) { const h = hash(j * 3.3 + i), q = clamp((e - 0.12 - 0.1 * h) / (DROP.fall - 0.16), 0, 1); if (q >= 1 || e < 0.12 + 0.1 * h) continue; const z = z0 * (1 - q * q), x = lerp(NEAR + (h - 0.5) * 5, d.x + (h - 0.5) * 9, q), y = d.y + (hash(j * 7.7) - 0.5) * 6 * q, r = 0.9 + 1.4 * hash(j * 5.9 + i); const [X, Y, k] = seenAt(x, y, z), n = r * k; g.globalAlpha = 0.5; g.drawImage(B, sx(X - n * 1.5), sy(Y - n * 0.6), 2.8 * n * u, 2.3 * n * u); g.globalAlpha = 1; g.drawImage(I, sx(X - n * 1.25), sy(Y - n * 1.25), 2.5 * n * u, 2.3 * n * u); }
  for (let j = 0; j < 22; j++) { const at = 0.2 + 1.35 * hash(j * 2.7 + i), q = (e - at) / 0.8; if (q <= 0 || q >= 1) continue; const h = hash(j * 9.1), z = z0 * (1 - q ** 1.4), x = lerp(NEAR - 1, d.x + (h - 0.5) * 13, q), r = 0.8 + 1.7 * q; g.globalAlpha = 0.6 * ss(q / 0.2) * (1 - q * 0.6); const [X, Y, k] = seenAt(x, d.y + (hash(j * 4.4) - 0.5) * 9 * q, z), n = r * k; g.drawImage(I, sx(X - n), sy(Y - n), 2 * n * u, 2 * n * u); }
  g.globalAlpha = 1;
}
const ACROSS = Array.from({ length: 25 }, (_, i) => (i - 12) * 19.2 / 12), roofed = d => H.ridge - (H.ridge - H.wall) * (Math.min(Math.abs(d), 19) / H.half) ** 1.25, LODGE = [d => [-94, roofed(d)], d => [-52, roofed(d)], d => [4 - roofed(d), roofed(d)], () => [0.6, 0]], SNOWY = [d => [-85, roofed(d)], d => [-46, roofed(d)], d => [6 - roofed(d), roofed(d)]];
const STRING = 11, part = (g, s, v0, v1, u, sx, sy) => { const a = (v0 - s.y) / s.h, b = (v1 - s.y) / s.h, h = s.im.height; g.drawImage(s.im, 0, a * h, s.im.width, (b - a) * h, sx(H.x + s.x), sy(H.y1 + v0), s.w * u, (v1 - v0) * u); };
function hut(R, S, A, out, u, sx, sy) {
  const at = n => g => { g.translate(sx(H.x), sy(H.y1)); drawSpr(g, A.s[n], u); };
  const heapBand = (g, n, j) => { const s = A.s[n], y = H.y0 + j * WIDE - (j ? 0 : 20), h = WIDE + (j ? 0 : 20) + (j === BANDS - 1 ? 20 : 0), k = ss((R.clock - R['down' + j]) / 0.2); if (!s) return; const a = (y - H.y1 - s.y) / s.h, b = (y + h - H.y1 - s.y) / s.h, f = clamp(a, 0, 1), e = clamp(b, 0, 1); if (e <= f) return; g.globalAlpha = k; g.drawImage(s.im, 0, f * s.im.height, s.im.width, (e - f) * s.im.height, sx(H.x + s.x), sy(H.y1 + s.y + f * s.h), s.w * u, (e - f) * s.h * u + 0.6); g.globalAlpha = 1; };
  out.push({ y: H.y1 + 0.1, real: g => {
    for (let j = 0; j < BANDS; j++) if (R['down' + j]) for (const n of ['heapL', 'heapR']) level(g, 1, sx, sy, () => heapBand(g, n, j));
    level(g, DECK_UP, sx, sy, () => at('deck')(g)); sheetUp(g, A.s.hut, H.x, H.y1, u, sx, sy, ACROSS, LODGE);
    const s = A.s.snow; if (!s) return; const full = () => sheetUp(g, s, H.x, H.y1, u, sx, sy, ACROSS, SNOWY), some = (k, d0, d1) => sheetUp(g, s, H.x, H.y1, u, sx, sy, k > 0 ? [d0 - 0.8, (d0 + d1) / 2, d1 + 1.8] : [-d1 - 1.8, -(d0 + d1) / 2, 0.8 - d0], [SNOWY[0], SNOWY[2]]), gone = j => R.slabs[j] != null; if (!gone(0)) { full(); return; }
    let on = 0; while (on < BANDS && gone(on)) on++; if (on < BANDS) { g.save(); g.beginPath(); for (const k of [-1, 1]) piece(g, on, BANDS, k, 0, 22, sx, sy); g.clip(); full(); g.restore(); }
    for (let j = 0; j < on; j++) for (const k of [-1, 1]) {
      const e = R.clock - R.slabs[j] - 0.08 * hash(j * 3 + k); if (e > 1.1) continue;
      for (const [d0, d1, late] of PARTS) { const m = slid(e - late, (d0 + Math.min(d1, EAVE)) / 2); if (m.z <= 0.5) continue; g.save(); g.translate(k * m.dx * u, m.dz * u); g.beginPath(); piece(g, j, j + 1, k, d0, d1, sx, sy); g.clip(); some(k, d0, d1); g.restore(); }
    }
  } });
  out.push({ y: D.y1 + 0.4, real: g => { const s = A.s.rail; if (!s) return; level(g, 5, sx, sy, () => part(g, s, 17.4, s.y + s.h, u, sx, sy)); level(g, STRING, sx, sy, () => part(g, s, s.y, 17.4, u, sx, sy)); } });
}

function drawBits(g, R, sx, sy, u, top, bottom) {
  const I = soft('snow'); if (!I) return; const dots = [];
  for (const b of R.bits) {
    const [x0, y, z, p] = bitAt(b, R.clock); if (p >= 1 || p <= 0) continue; const [x, Y, k] = seenAt(x0, y, z); if (Y < top - 5 || Y > bottom + 5) continue;
    if (b.dot) { if (z > 0.05 || p < 0.1) dots.push([x, Y, b.r * k * (1 - 0.6 * p)]); continue; }
    const e = R.clock - b.at, r = k * b.r * (0.35 + 0.65 * ss(e / 0.12)) * (1 + 1.4 * p); g.globalAlpha = (b.faint ?? 0.8) * (1 - p) * ss(e / 0.05); g.drawImage(I, sx(x) - r * u, sy(Y) - r * u, 2 * r * u, 2 * r * u);
  }
  g.globalAlpha = 1; if (dots.length) { g.fillStyle = '#fffafc'; g.beginPath(); for (const [x, y, r] of dots) { g.moveTo(sx(x) + r * u, sy(y)); g.arc(sx(x), sy(y), r * u, 0, 7); } g.fill(); }
}
const BULB = ['#ffc864', '#ff8a5c', '#ffd98a', '#8fe0c0', '#ffb04a'], bulb = (g, [x, Y, k], i, sx, sy, u) => { g.save(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = BULB[i % 5]; g.beginPath(); g.arc(sx(x), sy(Y + 0.5 * k), 0.42 * k * u, 0, TAU); g.fill(); g.restore(); };
function crown(g, R, one, sx, sy, u) {
  const at = seen(TREE[0] - 1.9, TREE[1] - 55.6, HIGH.t8(-55.6)), e = R.sw == null ? -1 : R.t - R.sw - 0.94, k = ss(e / 0.14), f = e < 0 ? 0 : Math.exp(-(((e - 0.13) / 0.28) ** 2)), [x, y, n] = at, r = 2.1 * n * u * (1 + 0.12 * f), X0 = sx(x), Y0 = sy(y);
  one(at, 6.5 + 7 * f, k * (0.3 + 0.35 * f), 0.24);
  g.save(); g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 10; i++) { const p = j => { const w = -Math.PI / 2 + j * Math.PI / 5, q = j % 2 ? 0.42 * r : r; return [X0 + Math.cos(w) * q, Y0 + Math.sin(w) * q]; }, L = 0.5 - 0.5 * Math.cos(-Math.PI / 2 + (i + 0.5) * Math.PI / 5 + 0.8), mix_ = (a, b) => a.map((v, j) => Math.round(lerp(v, b[j], k))), c = i % 2 ? mix_([92, 90, 130], [255, 196, 92]) : mix_([132, 128, 164], [255, 236, 176]); g.globalAlpha = 1; g.fillStyle = `rgb(${c.map(v => Math.round(v * (0.86 + 0.14 * L)))})`; g.beginPath(); g.moveTo(X0, Y0); g.lineTo(...p(i)); g.lineTo(...p(i + 1)); g.fill(); }
  const w = treeGlow(R, 1); if (w > 0) { const X = sx(TREE[0]), Y = sy(TREE[1] - 4), F = g.createRadialGradient(X, Y, 0, X, Y, 52 * u); for (const [q, a] of [[0, 0], [0.35, 0], [0.5, 0.55], [0.68, 0.4], [1, 0]]) F.addColorStop(q, `rgba(255,158,70,${a})`); g.globalCompositeOperation = 'soft-light'; g.globalAlpha = w; g.fillStyle = F; g.beginPath(); g.arc(X, Y, 52 * u, 0, TAU); g.fill(); }
  g.restore();
}
function lights(g, R, sx, sy, u, top, bottom) {
  const L = soft('glow'), P = soft('lamp'); if (!L) return; g.save(); g.globalCompositeOperation = 'lighter';
  const one = ([x, Y, k], r, a, c = 0.42) => { r *= k; g.globalAlpha = clamp(a, 0, 1); g.drawImage(L, sx(x) - r * u, sy(Y) - r * u, 2 * r * u, 2 * r * u); g.globalAlpha = clamp(a * 1.7, 0, 1); g.drawImage(P, sx(x) - r * c * u, sy(Y) - r * c * u, 2 * r * c * u, 2 * r * c * u); };
  const burn = n => 0.85 + 0.1 * Math.sin(R.now * (2.1 + hash(n)) + n * 2.3) + 0.05 * Math.sin(R.now * 7.3 + n * 5), near = y => ss(1 - Math.abs(y - R.y) / 60), won = R.end != null ? ss((R.t - R.end) / 0.8) : 0;
  for (const [i, [x, y, z]] of G.bulbs.entries()) if (y - z > top - 4 && y - z < bottom + 4) one(seen(x, y - z, STRING), 2.3, 0.42 * burn(i) + 0.22 * near(y), 0.34);
  for (const [i, [x, y, z]] of POSTS.entries()) if (y - z > top - 14 && y - z < bottom + 14) { const k = (y < FROM ? 0.6 : 1) * lit(R, y), f = flare(R, y); if (k > 0) one(seenAt(x, y, z), 6.5 + 3 * near(y) + 5 * f, k * (0.5 * f + 0.26 * burn(i + 30) + 0.22 * near(y) + 0.16 * won * (y > G.fin - 60)), 0.24); }
  for (const [k, L] of STRUNG.entries()) if (L.at(-1)[1] > top - 4 && L[0][1] - 20 < bottom) for (const [i, [x, y, z]] of L.entries()) if (i % 2 && lit(R, y, 0.012 * i + 0.1 * k) > 0.5) { const q = seenAt(x, y, z); bulb(g, q, i + k, sx, sy, u); one([q[0], q[1] + 0.5 * q[2], q[2]], 2.4, 0.36 * burn(i + 90 * k) + 0.3 * won, 0.3); }
  const C = R.cat; if (C && C.y > top - 30 && C.y < bottom + 60) {
    const face = ss((Math.cos(C.a) + 0.2) / 0.6), k = R.toot && R.clock - R.toot < 0.5 && (R.clock - R.toot < 0.18 || R.clock - R.toot > 0.26) ? 1.7 : 1; for (const [x, y, z, a] of [[-3.2, 9.4, 6, 1], [3.2, 9.4, 6, 1], [-3.4, 6.8, 13.2, 0.7], [3.4, 6.8, 13.2, 0.7]]) { const [X, Y] = CAT_(C, x, y); one(seen(X, Y - z, CAT_UP), 5.5, 0.5 * a * face * k, 0.3); }
    const w = (R.now * 1.1) % 1, [X, Y] = CAT_(C, -3.2, -1.6), f = Math.max(0, Math.cos(w * TAU)) ** 6; one(seen(X, Y - 14.3, CAT_UP), 2.4 + 3.2 * f, 0.26 + 0.3 * f, 0.16);
  }
  if (H.y1 + 20 > top - 6 && H.y1 + 14 < bottom) for (let i = 0; i < 5; i++) { const q = (R.now * (0.9 + 0.2 * i) + i * 0.37) % 1; one(seen(H.x + 6.4 + 1.1 * Math.sin(i * 2.4) * (1 - q), H.y1 + 20.4 - D.z - 1.6 - 3.4 * q, DECK_UP), 2.6 * (1 - 0.6 * q), 0.5 * (1 - q) * burn(i + 7), 0.4); }
  if (TREE[1] > top - 10 && TREE[1] - 64 < bottom) { const d = R.dark, q = d ? Math.min(1, climbed(R)) * 1.15 : clamp((R.y - TREE[1] + 78) / 128, 0, 1) * 1.15; if (!d || q > 0) for (const [i, [x, y, z, r]] of G.lamps.entries()) { const v = y - z, k = (d ? 0 : 0.2) + (d ? 1.25 : 0.8) * ss((q - z / 54) / 0.1), f = Math.exp(-(((q - z / 54) / 0.07) ** 2)); one(seen(TREE[0] + x, TREE[1] + v, HIGH.t8(v)), (2.4 + 1.2 * k + 1.6 * f) * (0.8 + 0.3 * r), (0.3 * k + 0.35 * f) * burn(i + 60), 0.32); } one(seen(TREE[0], TREE[1] - 24, 24), 34, 0.16 * clamp(q, 0, 1), 0.01); if (d) crown(g, R, one, sx, sy, u); }
  g.restore();
}
export function air(g, S, o, u, sx, sy, top, bottom, under = false) {
  if (under) return; const R = runOf(S, o), far = VIEW.eye ? levelOf(S, o) : 0; R.cat = S.world.cat; top -= far; bottom += far;
  keep(() => {
    if (top < C.y1) { g.lineCap = 'round'; g.strokeStyle = '#3b3f58'; g.lineWidth = Math.max(0.8, 0.2 * u); g.globalAlpha = 0.9; for (const x of [NEAR, OFF]) { g.beginPath(); for (let y = Math.max(-128, top - 10), first = 1; y < Math.min(C.y1 + 6, bottom + 46); y += 7, first = 0) { const [X, Y] = seenAt(x, y, cableAt(y)); g[first ? 'moveTo' : 'lineTo'](sx(X), sy(Y)); } g.stroke(); } g.globalAlpha = 1; }
    g.lineCap = 'round'; g.strokeStyle = '#2f2a3c'; g.lineWidth = Math.max(0.7, 0.14 * u); for (const L of STRUNG) if (L.at(-1)[1] > top - 4 && L[0][1] - 20 < bottom) { g.beginPath(); L.forEach(([x, y, z], i) => { const [X, Y] = seenAt(x, y, z); g[i ? 'lineTo' : 'moveTo'](sx(X), sy(Y)); }); g.stroke(); }
    const I = soft('smoke'); if (I) for (const [i, [x, y, dx, z]] of G.smoke.entries()) { const X = x + dx, Y = y - z; if (Y < top - 5 || Y - 60 > bottom) continue; for (let j = 0; j < 14; j++) { const q = (R.now * 0.06 + j / 14 + i * 0.3) % 1, [a, b, k] = seen(X - 9 * q * q + 1.6 * Math.sin(q * 7 + R.now * 0.4 + i) * q, Y - 36 * q, 12 + 20 * q), r = (1.1 + 6 * q) * k; g.globalAlpha = 0.5 * ss(q / 0.08) * (1 - q) ** 1.2; g.drawImage(I, sx(a) - r * u, sy(b) - r * u, 2 * r * u, 2 * r * u); } }
    drawBits(g, R, sx, sy, u, top, bottom);
    const L0 = R.dark ? dusk(EVE, R, openPictures(PICS), top, bottom) : evening(), M = bottom > FROM && L0 && lampsIn(L0, S.world.cat, top, bottom); if (M) { const y0 = Math.max(FROM, Math.floor(top) - 3), y1 = Math.min(LAST, Math.ceil(bottom) + 24); if (y1 > y0) { g.save(); allAt(g, 0, sx, sy); g.globalCompositeOperation = 'multiply'; g.imageSmoothingEnabled = true; g.globalAlpha = 1; for (const [a, w, x0, x1] of [[0, M.width, -12, 112], [0, 1, -50, -12], [M.width - 1, 1, 112, 150]]) g.drawImage(M, a, y0 - FROM, w, y1 - y0, sx(x0), sy(y0), sx(x1) - sx(x0), sy(y1) - sy(y0)); if (R.dark) coolAgain(g, EVE, R, sx, sy, u, top, bottom); g.restore(); } }
    { const C = S.world.cat, W = cone('gold', [255, 184, 96]); if (W && C.y < bottom + 10 && C.y + BEAM.far > top) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.13; allAt(g, 0, sx, sy); beamOn(g, W, C, sx, sy, u); g.restore(); } }
    lights(g, R, sx, sy, u, top, bottom);
    const rush = Math.max(clamp((S.sling || 0) / 0.2, 0, 1), 0.7 * ss((S.world.fresh - 0.25) / 0.75)) * (S.down > 0 || S.ended ? 0 : 1);
    if (rush > 0.08) { g.lineCap = 'round'; g.strokeStyle = '#ffffff'; const Y = R.y - (S.world.up || 0); for (let j = 0; j < 14; j++) { const h = hash(j * 4.3), c = (R.t * (2.2 + h) + h * 7) % 1, x = R.x + (j % 2 ? 1 : -1) * (4.5 + 12 * hash(j * 2.9)), y = Y + 32 - 80 * c, l = 5 + 9 * h; g.globalAlpha = 0.5 * rush * Math.sin(Math.PI * c); g.lineWidth = (0.18 + 0.26 * h) * u; g.beginPath(); g.moveTo(sx(x), sy(y)); g.lineTo(sx(x + (R.x - x) * 0.05), sy(y - l)); g.stroke(); } g.globalAlpha = 1; }
  }, null, []);
}

export const over = S => (S.world.roof || S.world.hop ? 130 : rampAt(S.x, S.y) > 1 ? 90 : 0);
export const height = S => (S.air > 0 ? S.world.up || 0 : 0), carried = S => (S.air > 0 ? 0 : S.world.up || 0), stands = S => !(S.air > 0);
const beam = S => (S.y > 700 && S.world.cat ? beamAt(S.world.cat, S.x, S.y) : 0);
export const shadow = S => `rgba(120,104,196,${(0.62 * Math.max(0.35 + 0.65 * sunAt(S.x, S.y), 0.35 + 0.8 * beam(S))).toFixed(2)})`, cast = sunAt;
export const falls = S => { const b = beam(S); if (b > 0) { const [x, y] = CAT_(S.world.cat, 0, 6), dx = S.x - x, dy = S.y - y, d = Math.hypot(dx, dy); return [2.1 * b * dx / d, 2.1 * b * dy / d]; } const k = sunAt(S.x, S.y); return [SUN[0] * k, SUN[1] * k]; };
export const floor = S => (S.air > 0 ? (S.y > H.y1 && S.y < D.y1 && Math.abs(S.x - H.x) < H.half ? D.z : roofAt(S.x, S.y)) : 0);
export const lookUp = S => 0.85 * (S.world.eye || 0);
export const lifted = (S, x, y) => rampAt(x, y) + roofAt(x, y);
const HELD = new WeakMap(), REST = { lift: 0, ln: 0, cast: 1, trick: {} };
export function stance(S) {
  const to0 = holds(S), as = to0 ? to0.as : '', t = S.time; let P = HELD.get(S); if (!P || t < P.t - 0.05) HELD.set(S, P = { as, at: -9, from: REST, now: REST });
  const ln = clamp(S.vx / 62, -0.95, 0.95); if (as !== P.as) { P.as = as; P.at = t; P.from = { ...P.now, ln: P.now === REST ? ln : P.now.ln }; } P.t = t;
  const k = ss((t - P.at) / (S.down > 0 ? 0.001 : 0.14)); if (!to0 && k >= 1) { P.now = REST; return null; }
  const to = to0 || { ...REST, ln }, trick = {}; for (const n of new Set([...Object.keys(P.from.trick), ...Object.keys(to.trick)])) trick[n] = lerp(P.from.trick[n] || 0, to.trick[n] || 0, k);
  return (P.now = { lift: lerp(P.from.lift, to.lift, k), ln: lerp(P.from.ln, to.ln, k), cast: 1, trick });
}
function holds(S) {
  const W = S.world; if (S.down > 0 || S.ended) return null; const ln = clamp(S.vx / 62, -0.95, 0.95), hump = (x, c, w) => Math.max(0, 1 - ((x - c) / w) ** 2);
  if (W.hop && S.air > 0) { const q = clamp(1 - S.air / W.hop.T, 0, 1), big = W.hop.how === 'leap'; if (W.hop.how === 'ramp') return { as: 'ramp', lift: 0.28 * Math.sin(Math.PI * q), ln: ln * 0.7, trick: { ext: hump(q, 0.04, 0.24) + 0.7 * hump(q, 0.96, 0.18), tuck: 0.9 * hump(q, 0.42, 0.3), arms: hump(q, 0.5, 0.7) } };
    if (!big) return { as: 'hop', lift: 0.1, ln, trick: { tuck: 0.5 * hump(q, 0.4, 0.5), arms: 0.6 * hump(q, 0.5, 0.6) } };
    return { as: 'leap', lift: 0.35 * Math.sin(Math.PI * q), ln: ln * 0.7, trick: { ext: hump(q, 0.04, 0.2) + 0.7 * hump(q, 0.95, 0.16), tuck: hump(q, 0.36, 0.28), spread: 0.85 * hump(q, 0.62, 0.4) } }; }
  if (W.set > 0) return { as: 'set', lift: 0, ln, trick: { absorb: 0.85 * ss((S.time - W.set) / 0.12) } };
  if (rampAt(S.x, S.y) > 1) return { as: 'up', lift: 0, ln, trick: { absorb: 0.7 * ss((S.y - K.y0 - 14) / 20) } };
  if (W.roof) return { as: 'roof', lift: 0, ln, trick: { arms: 0.45 + 0.1 * Math.sin(S.time * 7) } };
  return null;
}
export const byLamps = () => true;
