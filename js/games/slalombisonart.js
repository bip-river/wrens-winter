import { play } from '../core/sfx.js';
import { FLAT, HorseBody } from './slalomhorsebody.js';
import { BULL, COW, WAYS, YOUNG } from './slalombisonbody.js';
import { SHOW, SUN, pace, theBison } from './slalombisonshow.js';
import { drawPlain } from './slalomhorseplain.js';
import { riseAt } from './slalombasins.js';
import { ASIDE, CHARGE, CHEWS, FEEDS, HOME, IDLE, LIES, LOOKS, METER as K, RUSH, SHAKES, STOPS, WARNS, herdStep } from './slalombison.js';

const { sin, cos, abs, min, max, hypot, atan2, PI } = Math, TAU = PI * 2, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, hash = n => { const s = sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const spin = a => ((a + PI) % TAU + TAU) % TAU - PI, snd = f => { try { f(); } catch {  } };
const BUILT = { bull: BULL, cow: COW, young: YOUNG }, COATS = 0.74, TINT = [[1, 1, 1], [1.08, 1.03, 0.98], [0.94, 0.94, 0.96], [1.2, 1.1, 1.0], [0.92, 0.9, 0.9], [1.1, 1.05, 1], [1.24, 1.12, 1.0], [1.02, 1, 0.98], [1.06, 1.02, 0.96], [0.96, 0.95, 0.96]];
const PLAIN = { coat: [0.17, 0.1, 0.06], low: [0.07, 0.042, 0.028], hair: [[0, 0, 0], [0.05, 0.03, 0.02]] }, FAR = 26;
const born = (e, i) => ({ i, kind: e.kind, body: new HorseBody(i * 2.3 + 0.7, { ...WAYS }, BUILT[e.kind]), x: e.x, y: e.y, vx: 0, vy: 0, a: e.a, v: 0, up: 0, feed: 1, flag: 0, stare: 0, down: e.lies ? 1 : 0, snow: 0.16 + 0.3 * hash(i * 3.3), face: 0.5, stroke: null, blow: hash(i) * 2, shook: -9, side: 1, pic: null, prints: [] });

export function herdSee(S, R, how, world) {
  const from = S.world.bison; if (!from || !from.length) return; let E = from;
  if (R.end != null) { if (!R.after) R.after = from.map(e => ({ ...e })); if (R.dt > 0) herdStep(R.after, { x: R.x, y: R.y, vx: 0, v: 0, out: true }, R.t, R.dt, world); E = R.after; } else R.after = null;
  if (!R.wild) R.wild = E.map(born); const t = R.clock, dt = R.dt;
  E.forEach((e, i) => { const w = R.wild[i]; if (abs(e.y - R.y) > 260 && w.body.now[2]) return; moves(R, w, e, t, dt, how); });
}
export function herdHear(R, k, a, b, c, d) {
  const w = R.wild && R.wild[a]; if (!w) return; const pan = clamp((w.x - R.x) / 60, -0.7, 0.7);
  if (k === 'toss') { w.threw = R.clock; w.hooks = spin(atan2((R.x - w.x) / K, (R.y - w.y) / (K * FLAT)) - w.a) > 0 ? 1 : -1; snd(() => { play('grunt', { gain: 1, rate: 0.5, pan }); play('snort2', { gain: 0.8, rate: 0.62, pan, delay: 1.2 }); play('snort1', { gain: 0.6, rate: 0.6, pan, delay: 2.3 }); }); return; }
  if (k === 'butt') { snd(() => { play('thud1', { gain: 1, rate: 0.62, pan }); play('grunt', { gain: 0.9, rate: 0.58, pan }); }); return; }
  if (b === 'warns') snd(() => { play('snort1', { gain: 0.7, rate: 0.62, pan }); play('grunt', { gain: 0.45, rate: 0.5, pan, delay: 0.55 }); });
  else if (b === 'rushes') snd(() => play('snort2', { gain: 0.8, rate: 0.6, pan }));
  else if (b === 'charges') snd(() => { play('grunt', { gain: 1, rate: 0.52, pan }); play('snort1', { gain: 0.8, rate: 0.7, pan, delay: 0.3 }); });
  else if (b === 'stops') snd(() => play('snort2', { gain: 0.6, rate: 0.66, pan, delay: 0.25 }));
  else if (b === 'aside') snd(() => play('grunt', { gain: 0.3, rate: 0.72, pan }));
}
function moves(R, w, e, t, dt, how) {
  const i = w.i, B = w.body, dx = e.x - w.x, dy = e.y - w.y; if (hypot(dx, dy) > 14) { w.body = new HorseBody(i * 2.3 + 0.7, { ...WAYS }, BUILT[e.kind]); w.vx = w.vy = 0; w.a = e.a; } else if (dt > 0) { const q = min(1, dt * 14); w.vx += (dx / dt - w.vx) * q; w.vy += (dy / dt - w.vy) * q; }
  w.x = e.x; w.y = e.y; w.v = hypot(w.vx, w.vy / FLAT); w.a = e.a; const v = w.v / K, size = B.built.S / 1.8, dxh = (R.x - e.x) / K, dyh = (R.y - e.y) / (K * FLAT), yaw = spin(atan2(dxh, dyh) - e.a), idle = e.s === IDLE, act = e.k, seen = abs(yaw) < 2.3;
  const angry = e.s === WARNS || e.s === RUSH || e.s === CHARGE || (e.s === STOPS && e.guard), lies = idle || e.s === LOOKS ? act === LIES : false, feeds = idle && act === FEEDS && v < 0.4 && !lies, looks = e.s === LOOKS || e.s === ASIDE || angry;
  const to = (n, v_, r) => { w[n] += (v_ - w[n]) * (dt ? min(1, dt * r) : 1); }; to('feed', feeds ? 1 : 0, 2.2); to('flag', angry ? 1 : 0, angry ? 5 : 1.2); to('stare', looks && seen ? 1 : 0, 3.4); to('down', lies ? 1 : 0, lies ? 1.1 : 0.9); const down = ss(w.down);
  const T = 5.6 + 2.2 * hash(i * 1.9), q = ((t + (R.idle || 0)) / T + hash(i * 5.7)) % 1, swing = feeds ? sin(q * TAU * 3) * ss(q / 0.06) * ss((0.6 - q) / 0.1) : 0, eats = feeds && q > 0.62; if (dt) { const was = w.sw || 0; w.sw = swing; if (feeds && abs(swing) > 0.5 && (swing - was) * swing > 0 && abs(e.y - R.y) < 170) sweeps(R, w, e, swing, how); w.face = clamp(w.face + dt * (feeds && abs(swing) > 0.3 ? 0.35 : v > 6 ? -1.2 : -0.03), 0.12, 0.8); }
  let paw = null, toss = 0; if (e.s === WARNS && v < 0.6 && !dt === false) { w.stroke = (w.stroke ?? -0.35) + dt / 0.78; if (w.stroke >= 1) { w.n = (w.n || 0) + 1; w.stroke = w.n % 2 ? 0 : -0.5; if (!(w.n % 2)) w.side = 1 - w.side; } if (w.stroke >= 0) { paw = [w.side, w.stroke]; if (w.stroke > 0.42 && !(w.dug >= w.n + 1)) { w.dug = w.n ? w.n + 1 : 1; digs(R, w, e, how); } } toss = w.stroke < 0 ? 0 : 0.35 * sin(w.stroke * PI); } else if (e.s !== WARNS) w.stroke = null;
  if (idle && act === SHAKES && e.k !== w.was) w.shook = t; w.was = e.k; const sh = t - w.shook, shake = sh > 0.1 && sh < 1.25 ? sin(sh * 29) * ss(sh / 0.25) * ss((1.25 - sh) / 0.4) : 0; if (abs(shake) > 0.3 && dt && w.snow > 0.05) { w.snow = max(0.05, w.snow - dt * 0.6); flies(R, w, how); } else if (dt) w.snow = min(0.46, w.snow + dt * 0.004); if (v > 6 && dt && w.snow > 0.2) { w.snow -= dt * 0.18; if (Math.random() < 0.5) flies(R, w, how, 1); }
  const thrown = t - (w.threw ?? -9), hook = thrown < 1.1 ? ss(thrown / 0.13) * (1 - ss((thrown - 0.26) / 0.7)) : 0, shakes = thrown > 1.15 && thrown < 3 ? sin((thrown - 1.15) * 10.5) * ss((thrown - 1.15) / 0.2) * ss((3 - thrown) / 0.5) : 0;
  const charge = e.s === CHARGE || e.s === RUSH, chews = (idle && act === CHEWS) || lies || (eats && w.feed > 0.6);
  B.step(dt, { x: e.x / K, y: e.y / (K * FLAT), z: 0, a: e.a, v: v < 0.1 ? 0 : v, graze: max(w.feed, 0), alert: angry ? 0.15 : looks ? 0.75 : 0, lie: down, tip: 0.18 * sin(PI * clamp(w.down, 0, 1)) * (lies ? -1 : 1) + 0.2 * hook, hook: [hook, w.hooks || 1],
    look: w.stare > 0.03 ? [clamp(yaw, -0.95, 0.95) * w.stare * (thrown < 0.5 ? 0.3 : 1) + 0.5 * shakes, angry ? (charge ? -0.42 : -0.3) * w.flag : 0] : null, sweep: feeds ? swing : angry && !charge && v < 1 ? 0.28 * sin(t * 3.1) * w.flag : 0, shake, flag: w.flag, paw, ears: angry ? 0.5 : 0.85, jaw: chews ? 0.3 + 0.3 * sin(t * 6.2 + i * 2) : e.s === CHARGE ? 0.3 : 0, sway: toss * 0.04 });
  for (const [leg, fx, fy] of B.steps) hoof(R, w, fx * K, fy * K * FLAT, leg > 1, v, size, how); B.steps.length = 0; if (dt) breathes(R, w, dt, angry, how); while (w.prints.length > 90) w.prints.shift();
}
function sweeps(R, w, e, s, { puffs }) {
  if (Math.random() > 0.55) return; const n = w.body.nose(), x = w.x + n[0] * K, y = w.y + n[1] * K * FLAT, c = cos(w.a), d = -Math.sign(s), ox = d * -c, oy = d * sin(w.a);
  puffs(R, 2, (h, h2) => ({ under: 2, x: x + (h - 0.5), y: y + (h2 - 0.5) * 0.8, z: 0.5, vx: -ox * (7 + 11 * h), vy: -oy * (5 + 8 * h) + 1, vz: 4 + 6 * h2, r: 0.35 + 0.55 * h2, life: 0.4 + 0.3 * h, drag: 1.6, g: 30 })); puffs(R, 3, (h, h2) => ({ dot: 1, tint: '#ffffff', x, y, z: 0.5, vx: -ox * (8 + 18 * h), vy: -oy * (6 + 12 * h), vz: 6 + 9 * h2, r: 0.1 + 0.14 * h, life: 0.45 + 0.2 * h2, drag: 0.8, g: 46 }));
}
function digs(R, w, e, { puffs }) {
  const s = sin(w.a), c = cos(w.a), r = w.side ? -0.21 : 0.21, x = e.x + (s * 0.35 - c * r) * K, y = e.y + (c * 0.35 + s * r) * K * FLAT;
  puffs(R, 9, (h, h2) => ({ under: 2, x: x + (h - 0.5) * 1.4, y: y + (h2 - 0.5), z: 0.3, vx: -s * (16 + 22 * h) + (h2 - 0.5) * 9, vy: -c * (12 + 16 * h), vz: 9 + 14 * h2, r: 0.5 + 0.9 * h2, life: 0.5 + 0.35 * h, drag: 1.5, g: 34 })); puffs(R, 9, (h, h2) => ({ dot: 1, tint: h > 0.8 ? '#c9cfe2' : '#ffffff', x: x + (h2 - 0.5) * 1.6, y, z: 0.4, vx: -s * (18 + 30 * h) + (h2 - 0.5) * 14, vy: -c * (14 + 22 * h), vz: 12 + 18 * h2, r: 0.07 + 0.13 * h2, life: 0.6 + 0.2 * h2, drag: 0.7, g: 56 }));
  if (abs(e.y - R.y) < 150) snd(() => play('hoof' + (1 + (w.n || 0) % 3), { gain: 0.34, rate: 0.6, pan: clamp((e.x - R.x) / 60, -0.7, 0.7), lp: 1800 }));
}
function flies(R, w, { puffs }, few = 5) { const p = w.body.now, j = 1 + Math.floor(3 * Math.random()), x = w.x + p[j * 3] * K, y = w.y + p[j * 3 + 1] * K * FLAT, z = (p[j * 3 + 2] + 0.6) * K; const soft = n => few > 1 && n % 3 === 0; puffs(R, few, (h, h2, n) => ({ dot: soft(n) ? 0 : 1, tint: '#ffffff', x: x + (h - 0.5) * 5, y: y + (h2 - 0.5) * 3, z: z + h * 2, vx: (h - 0.5) * 34 + w.vx * 0.5, vy: (h2 - 0.5) * 20 + w.vy * 0.5, vz: 5 + 9 * h2, r: soft(n) ? 0.6 + 0.8 * h2 : 0.12 + 0.18 * h, life: 0.5 + 0.35 * h, drag: 1.4, g: 30 })); }
function hoof(R, w, x, y, hind, v, size, { puffs }) {
  if (y < R.y - 90 || y > R.y + 200) return; w.prints.push([x, y, w.a, size]); if (v < 1.5) return; const s = sin(w.a), c = cos(w.a), k = clamp(v / 10, 0.2, 1.25), near = abs(y - R.y) < 90;
  puffs(R, hind ? 4 : 2, (h, h2) => ({ under: 2, x: x + (h - 0.5) * 2, y: y + (h2 - 0.5), z: 0.2, vx: s * w.v * 0.3 + (h - 0.5) * 20 * k, vy: c * w.v * FLAT * (0.15 + 0.3 * h2), vz: (6 + 15 * h2) * k, r: (0.6 + 1.1 * h2) * k, life: 0.45 + 0.35 * h, drag: 1.9, g: 32 })); if (hind && v > 4) puffs(R, 5, (h, h2) => ({ dot: 1, tint: '#ffffff', x, y, z: 0.4, vx: -s * 12 * h + (h2 - 0.5) * 34, vy: -c * 9 * h + (h - 0.4) * 14, vz: 14 + 24 * h2 * k, r: 0.12 + 0.24 * h, life: 0.55 + 0.25 * h2, drag: 0.7, g: 60 }));
  if (near && v > 3 && !(R.clock - (R.beat || 0) < 0.07)) { R.beat = R.clock; R.foot = ((R.foot || 0) + 1) % 3; snd(() => { play('hoof' + (1 + R.foot), { gain: (hind ? 0.55 : 0.4) * k, rate: 0.62 + 0.05 * Math.random(), pan: clamp((x - R.x) / 60, -0.7, 0.7), lp: 2200 }); if (hind) play('thud1', { gain: 0.3 * k, rate: 0.6, pan: clamp((x - R.x) / 60, -0.7, 0.7), lp: 500 }); }); }
}
function breathes(R, w, dt, angry, { puffs }) {
  const v = w.v / K; w.blow = min(w.blow, angry ? 1.1 : v > 4 ? 0.6 : 9) - dt; if (w.blow > 0 || abs(w.y - R.y - 40) > 150 || (w.feed > 0.6 && !angry)) return; w.blow = (angry && v < 4 ? 0.85 : v > 4 ? 0.42 : 2.7) * (0.85 + 0.3 * Math.random()); const n = w.body.nose(), s = sin(w.a), c = cos(w.a), x = w.x + n[0] * K, y = w.y + n[1] * K * FLAT, z = max(0.6, n[2] * K), hard = angry || v > 4 ? 1 : 0;
  puffs(R, hard ? 7 : 4, (h, h2, j) => { const e = j % 2 ? 1 : -1; return { of: 'steam', under: 2 * hard, grow: hard ? 0.8 : 1.4, x: x + e * c * 0.35, y: y - e * s * 0.3, z, vx: w.vx * 0.7 + s * (5 + 15 * hard * h) + e * c * 5 * hard, vy: w.vy * 0.7 + c * (4 + 11 * hard * h) - e * s * 3 * hard, vz: 0.5 + 2 * h2 - 2.5 * hard, r: 0.5 + 0.6 * h2, life: (0.8 + 0.7 * h) * (hard ? 0.6 : 1), drag: 2.3, g: -1.6, faint: hard ? 0.5 : 0.6 }; });
}

const cell = (g, im, [x, y, w, h], [bx, by, bw, bh], X, Y, k) => { if (w > 0 && h > 0) g.drawImage(im, x, y, w, h, X + bx * k, Y + by * k, bw * k, bh * k); };
let DARK = null; const live = w => w.pic && theBison();
function drawAll(R, A, u, top, bottom, px) {
  const at = R.n + ':' + px.toFixed(3) + ':' + top.toFixed(1); if (R.drew === at) return; R.drew = at; for (const w of R.wild) w.pic = null; const now = typeof performance === 'undefined' ? 0 : performance.now(), L = R.wild.filter(w => w.y > top - FAR && w.y < bottom + FAR && w.body.now[2]); if (!L.length) { pace(now, false); return; }
  const s = A.s.bison, H = s && s.im && theBison(s.im); if (!H) return; const out = H.draw(L.map(w => ({ body: w.body, k: K, z: 0, sink: 0, tint: TINT[w.i % TINT.length].map(c => c * COATS), snow: w.snow, face: w.face })), px, R.clock); L.forEach((w, i) => { w.pic = out[i]; });
  const c = DARK || (DARK = document.createElement('canvas')), q = c.getContext('2d'); if (c.width !== H.canvas.width || c.height !== H.canvas.height) { c.width = H.canvas.width; c.height = H.canvas.height; } q.globalCompositeOperation = 'copy'; q.fillStyle = '#6f8ad0'; q.drawImage(H.canvas, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillRect(0, 0, c.width, c.height); pace(now);
}
export function herdGround(g, R, A, sx, sy, u, top, bottom) {
  if (!R.wild || typeof document === 'undefined') return; g.save();
  for (const [c, d, a, z] of [['#ffffff', 0.16, 0.7, 1.15], ['#8fa5da', 0, 0.75, 1]]) { g.fillStyle = c; g.globalAlpha = a; g.beginPath(); for (const w of R.wild) for (const [x, y, an, k] of w.prints) { if (y < top - 2 || y > bottom + 2) continue; const X = sx(x + d), Y = sy(y + d - riseAt(x, y)), r = 0.42 * z * k * u; g.moveTo(X + r, Y); g.ellipse(X, Y, r, r * 1.12, -an, 0, TAU); } g.fill(); }
  drawAll(R, A, u, top, bottom, u * g.getTransform().a); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.82;
  for (const w of R.wild) { if (w.y < top - FAR || w.y > bottom + FAR || !w.body.now[2]) continue; if (live(w)) cell(g, DARK, w.pic.dark, w.pic.floor, sx(w.x), sy(w.y - riseAt(w.x, w.y)), K * u); else drawPlain(g, w.body, PLAIN, sx(w.x), sy(w.y - riseAt(w.x, w.y)), K * u, SUN, '#6f8ad0'); }
  g.restore();
}
export const herdThings = (R, sx, sy, u, top, bottom) => (R.wild || []).filter(w => w.y > top - FAR && w.y < bottom + FAR && w.body.now[2]).map(w => ({ y: w.y + 1.2, real: g => { g.imageSmoothingQuality = 'high'; if (live(w)) cell(g, theBison().canvas, w.pic.it, w.pic.box, sx(w.x), sy(w.y - riseAt(w.x, w.y)), K * u); else drawPlain(g, w.body, PLAIN, sx(w.x), sy(w.y - riseAt(w.x, w.y)), K * u); } }));
export { SHOW };
