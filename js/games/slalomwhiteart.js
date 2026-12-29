import { keep } from './slalompalette.js';
import { openPictures } from './slalompictures.js';
import { loopAt, play } from '../core/sfx.js';
import { PICS, LAY as G } from './slalomwhitepics.js';
import { GRAVEL, bareTop, green } from './slalomwhite.js';
import { drawLand, eyeStep, landReady, lensOf, reach, spotOn } from './slalomwhiteland.js';
import { resting, restPics } from './slalomrest.js';
export { PICS, GATES } from './slalomwhitepics.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, mod = (a, n) => ((a % n) + n) % n;
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }, snd = f => { try { f(); } catch {  } }, panAt = x => clamp((x - 50) / 60, -0.6, 0.6);
export const SNOW = '#eceff6', SUN = [1.25, 1.0];

const MADE = new Map(), once = (key, f) => { let v = MADE.get(key); if (v === undefined) MADE.set(key, v = f()); return v; };
resting(() => restPics(MADE));
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }), TINT = { snow: [255, 253, 250], dust: [228, 203, 180] };
const soft = name => (typeof document === 'undefined' ? null : once(name, () => keep(() => { const c = canvas(64, 64), q = c.getContext('2d'), [r, g, b] = TINT[name], f = q.createRadialGradient(32, 32, 0, 32, 32, 32); f.addColorStop(0, `rgba(${r},${g},${b},.95)`); f.addColorStop(0.5, `rgba(${r},${g},${b},.5)`); f.addColorStop(1, `rgba(${r},${g},${b},0)`); q.fillStyle = f; q.fillRect(0, 0, 64, 64); return c; }, null, [])));

const RUNS = new WeakMap();
function runOf(S, o) {
  const t = (S.time || 0) + (o.stop ? o.stop.t : 0); let R = RUNS.get(S); if (!R || t < R.t - 0.05) RUNS.set(S, R = { t, dt: 0, n: 0, did: -1, seen: S.world.ev.length, bits: [], owe: {}, ear: {} });
  if (t !== R.t) { R.dt = clamp(t - R.t, 0, 0.05); R.t = t; R.n++; } R.d = t - (o.back || 0); R.now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0; R.x = o.x + (o.stop ? o.stop.dx || 0 : 0); R.y = o.y + (o.stop ? o.stop.dy || 0 : 0); return see(S, R);
}
const bits = (R, n, f) => { for (let j = 0; j < n; j++) R.bits.push({ at: R.d, ...f(Math.random(), Math.random(), j) }); };
const every = (R, key, rate, f) => { let n = (R.owe[key] || 0) + rate * R.dt; for (; n >= 1; n--) bits(R, 1, f); R.owe[key] = n; };
function bitAt(b, t) { const e = t - b.at, dr = b.drag ?? 1.6, q = (1 - Math.exp(-dr * e)) / dr; return [b.x + b.vx * q, b.y + b.vy * q, Math.max(0, b.z + b.vz * e - 0.5 * (b.g ?? 16) * e * e), e / b.life]; }
const grit = (R, n, x, y, v, m) => bits(R, n, (h, h2) => ({ x: x + 3 * (h - 0.5), y: y - 2 * h2, z: 0.3, vx: (h - 0.5) * 60 * m, vy: v * (0.35 + 0.5 * h2), vz: 5 + 17 * h2 * m, r: 0.14 + 0.32 * h * h2, life: 0.4 + 0.4 * h2, g: 46, dot: 1, dust: 1 }));
function see(S, R) {
  if (R.did === R.n) return R; R.did = R.n; const E = S.world.ev, v = S.speed || 0; if (R.seen > E.length) R.seen = 0;
  for (; R.seen < E.length; R.seen++) {
    const [at, k, a, b, c] = E[R.seen]; if (R.t - at > 1.5) continue;
    if (k === 'crest') snd(() => play('swish', { gain: 0.36, rate: 0.62, lp: 2600, pan: panAt(a) }));
    else if (k === 'down') {
      const m = clamp(c / 60, 0.3, 1.2); bits(R, 48 * m, (h, h2, j) => { const s = j % 2 ? 1 : -1, w = hash(j * 1.7), fine = j % 5 > 1, q = 0.15 + 1.1 * h; return { x: a + s * (0.8 + 1.1 * w), y: b - 1 - 3.2 * w * h2, z: 0.2, vx: s * Math.sin(q) * (9 + 38 * h2 * w) * m, vy: v * (0.55 + 0.25 * w) - 16 * w * m, vz: (3 + 17 * h2 * h) * m * (fine ? 1.25 : 0.8), r: (fine ? 0.10 + 0.26 * w : 0.45 + 1.25 * w * h2) * m, life: 0.28 + 0.4 * w, drag: 2.4, g: 38, dot: fine && j % 2 }; });
      snd(() => { play('thud1', { gain: 0.55 * m, rate: 0.72, pan: panAt(a) }); play('plunge2', { gain: 0.4 * m, rate: 1.05, pan: panAt(a), delay: 0.01 }); });
    } else if (k === 'touch') { grit(R, 30, a, b, v, 1); bits(R, 6, (h, h2) => ({ x: a + 3 * (h - 0.5), y: b - 2, z: 0.4, vx: 26 * (h - 0.5), vy: v * 0.3, vz: 4 + 6 * h2, r: 0.8 + 1.1 * h, life: 0.6, g: 6, faint: 1, dust: 1 })); snd(() => { play('scrape', { gain: 0.85, rate: 0.7, pan: panAt(a) }); play('rock1', { gain: 0.35, rate: 1.3, pan: panAt(a) }); }); }
    else if (k === 'fall') { grit(R, 70, a, b, v, 1.3); bits(R, 16, (h, h2) => ({ x: a + 5 * (h - 0.5), y: b, z: 0.5, vx: 44 * (h - 0.5), vy: v * 0.5 * h2, vz: 5 + 9 * h2, r: 1 + 1.7 * h, life: 0.8, g: 6, faint: 1, dust: 1 })); snd(() => { play('rock1', { gain: 0.8, rate: 0.85, pan: panAt(a) }); play('scrape', { gain: 0.9, rate: 0.55, pan: panAt(a), delay: 0.05 }); }); }
  }
  if (R.dt > 0) steady(S, R); R.bits = R.bits.filter(b => R.d - b.at < b.life); if (R.bits.length > 320) R.bits.splice(0, R.bits.length - 320); return R;
}
function steady(S, R) {
  const W = S.world, live = S.started && !S.ended && !(S.down > 0) && !(W.up > 0.05), v = S.speed || 0, turn = clamp((S.turnA || 0) / 260, 0, 1), side = -Math.sign(S.vx || 1), off = live && W.on < -GRAVEL.skin ? 1 : 0, thin = live && !off ? clamp((1 - W.thick) / 0.7, 0, 1) : 0;
  if (S.down > 0 && S.fall && S.fall.t - S.down < S.fall.t * 0.7 && green(S)) { every(R, 'slid', 90, (h, h2) => ({ x: R.x + (h - 0.5) * 5, y: R.y - 1, z: 0.4, vx: 34 * (h - 0.5), vy: 14 + 22 * h2, vz: 3 + 9 * h2, r: 0.14 + 0.3 * h, life: 0.35 + 0.3 * h2, g: 40, dot: 1, dust: 1 })); every(R, 'slip', 26, (h, h2) => ({ x: R.x + (h - 0.5) * 4, y: R.y - 1.5, z: 0.5, vx: 12 * (h - 0.5), vy: 8 * h2, vz: 2 + 4 * h2, r: 1.1 + 1.5 * h, life: 0.85, g: 4, faint: 1, dust: 1 })); }
  if (off) { every(R, 'stones', v * 1.3, (h, h2) => ({ x: R.x + (h - 0.5) * 3, y: R.y - 1 - h2, z: 0.3, vx: side * (4 + 24 * h), vy: v * 0.5, vz: 4 + 13 * h2, r: 0.14 + 0.28 * h, life: 0.35 + 0.3 * h2, g: 40, dot: 1, dust: 1 })); every(R, 'dust', v * 0.25, (h, h2) => ({ x: R.x + (h - 0.5) * 2, y: R.y - 1.5, z: 0.5, vx: 14 * (h - 0.5), vy: v * 0.25, vz: 3 + 5 * h2, r: 0.9 + 1.2 * h, life: 0.7, g: 5, faint: 1, dust: 1 })); }
  if (thin > 0.05) every(R, 'thin', v * 0.5 * thin, (h, h2) => ({ x: R.x + (h - 0.5) * 2.6, y: R.y - 1, z: 0.2, vx: side * (4 + 20 * h), vy: v * 0.5, vz: 3 + 8 * h2, r: 0.12 + 0.18 * h, life: 0.3, g: 42, dot: 1, dust: h2 < 0.6 }));
  if (live && !off && turn > 0.12) every(R, 'snow', v * turn * 0.7, (h, h2) => ({ x: R.x + (h - 0.5) * 1.8, y: R.y - 1, z: 0.3, vx: side * (9 + 32 * h), vy: v * 0.3, vz: 4 + 9 * h2, r: h2 < 0.6 ? 0.12 + 0.2 * h : 0.5 + 0.8 * h, life: 0.3 + 0.25 * h2, g: 36, dot: h2 < 0.6 }));
  snd(() => { const e = R.ear, say = (n, k, lp, tau) => { if (k > 0.01 || e[n]) loopAt(n, k, lp, tau); e[n] = k > 0.01; }; say('scrape', (off * 0.8 + 0.42 * thin) * clamp(v / 60, 0, 1), off ? 1500 : 2300, 0.07); });
}

const FLAT = { at: (x, y, z = 0) => ({ x, y: y - z, k: 1, h: 0 }) };
export function seats(S, o, top, bottom) {
  const A = openPictures(PICS); if (!landReady(A)) return null; const R = runOf(S, o), { x, y } = R, L = lensOf(eyeStep(R.eye || (R.eye = {}), x, y, o.live ? R.d : NaN), x, y); L.reach = reach(L, top, bottom);
  return R.see = { L, reach: L.reach, at: (x, y, z) => spotOn(L, x, y, z), her: spotOn(L, x, y) };
}
export const land = (g, S, o, A, see, top, bottom, u) => drawLand(g, see.L, A.M, A.g, top, bottom, u);
export function ground(g, S, o) { runOf(S, o); if (o.live && typeof document !== 'undefined') for (const c of ['sl-sea', 'sl-rock']) document.documentElement.classList.toggle(c, inky(S)); }
export const inky = S => !!S.started && !S.ended;
export const things = () => [];

const STEAM = { across: 8, down: 4, foot: [0.7, 0.3], low: 0.89, wide: 5.2, pace: 10 };
function steam(g, R, see, sx, sy, u, top, bottom, calm) {
  const A = openPictures(PICS).s, n = STEAM.across * STEAM.down; if (!A.steamL || !A.steamR) return;
  G.vents.forEach(([x, y, r], k) => {
    if (y < top - 40 || y > bottom + 60) return; const right = x < 50 ? 0 : 1, im = (right ? A.steamR : A.steamL).im, w = im.width / STEAM.across, h = im.height / STEAM.down, q = see.at(x, y, 0), W = STEAM.wide * r * q.k * u, H = W * h / w;
    const t = mod((calm ? 0 : R.now * STEAM.pace) + 7.3 * k, n), i = Math.floor(t), f = t - i;
    for (const [j, a] of [[i, 1 - f], [(i + 1) % n, f]]) { if (a < 0.02) continue; g.globalAlpha = 0.9 * a; g.drawImage(im, (j % STEAM.across) * w + 0.5, Math.floor(j / STEAM.across) * h + 0.5, w - 1, h - 1, sx(q.x) - STEAM.foot[right] * W, sy(q.y) - STEAM.low * H, W, H); }
  }); g.globalAlpha = 1;
}
export function air(g, S, o, u, sx, sy, top, bottom, behind = false) {
  if (behind) return; const R = runOf(S, o), see = R.see || FLAT;
  keep(() => {
    steam(g, R, see, sx, sy, u, top, bottom, o.calm); const I = soft('snow'), D = soft('dust'); if (!I) return; const dots = [[], []], at = see.at(R.x, R.y), hx = at.x, hy = at.y - 3.5;
    for (const b of R.bits) {
      const [bx, by, bz, p] = bitAt(b, R.d); if (p >= 1 || p < 0 || by < top - 8 || by > bottom + 8) continue; const { x, y: Y, k } = see.at(bx, by, bz); if (b.dot) { if (Math.hypot(x - hx, (Y - hy) * 0.8) > 2.4) dots[b.dust ? 1 : 0].push([x, Y, k * b.r * (1 - 0.6 * p)]); continue; }
      const e = R.d - b.at, r = k * b.r * (0.35 + 0.65 * ss(e / 0.12)) * (1 + 1.4 * p), clear = ss((Math.hypot(x - hx, (Y - hy) * 0.8) - 2.2 - 0.5 * r) / 3.5); if (clear < 0.03) continue; if (!b.dust && bareTop(bx, by) > 0) continue; g.globalAlpha = (b.faint ? 0.62 : 0.85) * (1 - p) * ss(e / 0.05) * clear; g.drawImage(b.dust ? D : I, sx(x) - r * u, sy(Y) - r * u, 2 * r * u, 2 * r * u);
    }
    g.globalAlpha = 1; dots.forEach((L, i) => { g.fillStyle = i ? '#dcb491' : '#fffdfa'; g.beginPath(); for (const [x, y, r] of L) { g.moveTo(sx(x) + r * u, sy(y)); g.arc(sx(x), sy(y), r * u, 0, 7); } g.fill(); });
  }, null, []);
}
const SUNWAY = Math.atan2(SUN[0], SUN[1]); export const sunOn = () => ({ a: SUNWAY, k: 1.6, alpha: 1 });
export const MIX = 'multiply', falls = () => SUN, shadow = S => (bareTop(S.x, S.y + 3) > 0 ? 'rgba(44,30,30,.5)' : 'rgba(92,112,158,.56)'), shade = () => '#8d9dc4', crumbs = () => '255,250,244', cast = () => 1;
