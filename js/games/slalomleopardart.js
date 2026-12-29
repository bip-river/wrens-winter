import { play } from '../core/sfx.js';
import { WAY, leopardStep, shade } from './slalomleopard.js';
import { comes } from './slalomcliff.js';
import { LeopardBody, STAND } from './slalomleopardbody.js';
import { LIGHT, SHOW, pace, theLeopard } from './slalomleopardshow.js';
import { bigger } from './slalomrelief.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, unit = v => { const l = Math.hypot(...v); return v.map(q => q / l); };
const snd = f => { try { f(); } catch {  } };
const SUN = { ledge: unit([-0.80, 0.46, 0.40]), rock: unit([-0.72, -0.30, 0.62]), slope: unit([-0.85, -0.12, 1]) };
let BEAM = null;
function beamAt(P, x, y) {
  if (!BEAM) { BEAM = {}; try { const c = document.createElement('canvas'); c.width = 144; c.height = 1440; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(P.light.im, 0, 0, 144, 1440); BEAM.d = q.getImageData(0, 0, 144, 1440).data; } catch {  } }
  const i = (clamp(Math.round(y - LIGHT.y0), 0, 1439) * 144 + clamp(Math.round(x - LIGHT.x0), 0, 143)) * 4; return BEAM.d ? ss((BEAM.d[i] / Math.max(1, BEAM.d[i + 2]) - 0.72) / 0.53) : 0;
}

const shown = P => (P && P.leopard && P.coat && P.light ? theLeopard(P.leopard.im, P.coat.im, P.light.im) : null);
export function leopard(S, R, A, bits, note) {
  if (R.leo === undefined) R.leo = comes(S); if (R.leo && SHOW.off) { R.leo = false; R.leopard = null; } if (!R.leo) return null;
  if (!R.met) { const H = shown(A.s); if (H) { R.met = 1; new_(H); } }
  const on = (x, y, z) => { const k = bigger(z, R.eye); return [50 + (x - 50) * k, R.y + (y - R.y) * k]; };
  const tell = (what, x, y, z, how, act) => {
    const [X, Y] = on(x, y, z), foot = y > 2600, pan = clamp((x - 50) / 70, -0.7, 0.7);
    if (what === 'flick') { bits(5, (h, h2) => ({ x: X + 2 * (h - 0.5), y: Y - 2.5, vx: 3 * (h - 0.5), vy: 3 + 5 * h2, sinks: 40, drag: 0.6, r: 0.12 + 0.2 * h2, life: 0.4 + 0.3 * h, a: 0.7 }), 0.5); snd(() => play('snowfall', { gain: 0.05, rate: 1.7, pan: -0.5 })); return; }
    if (what === 'wake') { bits(46, (h, h2, j) => ({ x: X - 1 + 15 * (h - 0.5), y: Y - 5 + 5 * h2, vx: (h - 0.5) * 6, vy: 2 + 9 * h2, sinks: 55, drag: 0.6, r: j % 9 ? 0.12 + 0.34 * h2 * h2 : 0.9 + h, grow: j % 9 ? 0 : 3, life: 0.45 + 0.5 * h2, a: j % 9 ? 0.75 : 0.35, mist: j % 9 ? 0 : 1 }), 0.5); snd(() => { play('snowfall', { gain: 0.16, rate: 1.25, pan: -0.5 }); play('rock1', { gain: 0.10, rate: 1.7, pan: -0.5, delay: 0.08 }); }); return; }
    const hind = what === 'hind' || what === 'off', fell = how > 250, big = fell ? 1.9 : what === 'on' ? 1.35 : 1, sun = !foot || Y > shade(X) ? 1 : 0.55, n = Math.round((foot ? (hind ? 34 : 20) : hind ? 15 : 8) * big * (fell ? 1.7 : 1));
    if (foot && what !== 'off') (R.prints ||= []).push({ x, y, a: here.leopard && here.leopard.runs ? here.leopard.runs.a : 0.3, hind, deep: fell, at: R.t, j: R.prints.length });
    bits(n, (h, h2, j) => { const w = (h - 0.5) * 2.6, back = hind ? -1 : 0.8; return { behind: j % 9 > 0 ? 2 : 0, x: X + 2.4 * (h - 0.5), y: Y + 0.8 * (h2 - 0.5), z: 0.2, vx: Math.sin(w) * (5 + 16 * h2) * big + 4, vy: (back * Math.cos(w) * (3 + 15 * h2) + (foot ? 26 : 44)) * big, vz: (6 + 17 * h2 * h2) * big, g: 40, sinks: foot ? 0 : 50, drag: 1.4, r: (0.16 + 0.75 * h2 * h2) * (foot ? 1.15 : 0.7) * Math.sqrt(big), grow: 1.1 * h2, life: (0.32 + 0.45 * h) * (fell ? 1.35 : 1), a: (foot ? 0.95 : 0.7) * sun }; });
    if (foot && what !== 'off') bits(Math.round((fell ? 14 : 5) * big), (h, h2) => ({ behind: 2, x: X + (h - 0.5) * 6, y: Y - 1 + 1.5 * h2, z: 0.6, vx: (h - 0.5) * 22, vy: 24 + 14 * h2, vz: 5 * h2, g: 10, drag: 1.4, r: (1.1 + h2) * (fell ? 1.5 : 1), grow: fell ? 9 : 5, life: (0.45 + 0.4 * h) * (fell ? 1.6 : 1), a: 0.42 * sun, mist: 1 }));
    snd(() => { if (foot) play('plunge2', { gain: fell ? 0.34 : what === 'on' ? 0.18 : hind ? 0.13 : 0.08, rate: what === 'on' ? 0.9 : hind ? 1.15 : 1.35, pan }); else { play('plop2', { gain: what === 'on' ? 0.20 : hind ? 0.13 : 0.07, rate: hind ? 1.05 : 1.25, lp: 1500, pan }); if (hind) play('rock1', { gain: 0.05, rate: 1.6 + 0.2 * Math.sin(y), pan, delay: 0.03 }); } if (what === 'off') { play('silk', { gain: 0.30, rate: 0.8, lp: 2200, pan }); if (note) note(); } });
  };
  const was = R.paced || (R.paced = { t: R.t - R.dt, x: R.x, y: R.y }), gone = clamp(R.t - was.t, 0, 0.4), n = Math.max(1, Math.ceil(gone * 30 - 0.01)), here = R.it || (R.it = {}); let L = null; if (gone < 0.4) for (let i = 1; i <= n; i++) L = leopardStep(S, Object.assign(here, { t: R.t - gone * (1 - i / n), dt: gone / n, x: was.x + (R.x - was.x) * i / n, y: was.y + (R.y - was.y) * i / n }), tell); else L = leopardStep(S, Object.assign(here, { t: R.t, dt: 0.05, x: R.x, y: R.y }), tell);
  R.paced = { t: R.t, x: R.x, y: R.y }; R.leopard = here.leopard; return L;
}
const new_ = H => H.draw({ body: new LeopardBody().step(1 / 60, STAND, { a: 1.4 }), k: 15, at: [50, 1500], view: [0.34, 0.94], sun: SUN.ledge, cast: null }, 2, 0);
let MASK = null, PAW = null;
const cell = (g, im, [x, y, w, h], [bx, by, bw, bh], X, Y, k) => { if (w > 0 && h > 0) g.drawImage(im, x, y, w, h, X + bx * k, Y + by * k, bw * k, bh * k); };
function paw() {
  if (PAW) return PAW; const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = c.height = 96;
  const soft = (x, y, a, b, r, col, hard) => { q.save(); q.translate(x, y); q.rotate(r); q.scale(a, b); const f = q.createRadialGradient(0, 0, 0, 0, 0, 1), [h, s2] = col; f.addColorStop(0, `rgba(${h},${s2})`); f.addColorStop(hard, `rgba(${h},${s2})`); f.addColorStop(1, `rgba(${h},0)`); q.fillStyle = f; q.beginPath(); q.arc(0, 0, 1, 0, 6.2832); q.fill(); q.restore(); };
  soft(52, 50, 33, 31, 0, ['255,249,236', 0.75], 0.55); soft(47, 47, 29, 27, 0, ['146,112,176', 0.78], 0.40); soft(50, 50, 21, 19, 0, ['176,146,196', 0.50], 0.3);
  for (const [x, y, a, b, r] of [[47, 38, 13, 10, 0], [31, 53, 6.5, 8, 0.45], [41, 61, 6.5, 8.5, 0.14], [54, 61, 6.5, 8.5, -0.14], [64, 53, 6.5, 8, -0.45]]) soft(x, y, a, b, r, ['112,84,158', 0.42], 0.35);
  return (PAW = c);
}
export function drawPrints(g, R, sx, sy, u) {
  const c = paw(); g.save(); g.imageSmoothingQuality = 'high'; for (const q of R.prints) for (const k of [-1, 1]) {
    const s = (q.deep ? 6.2 : 4.6) * u; g.save(); g.translate(sx(q.x) + k * (q.hind ? 1.6 : 1.3) * u, sy(q.y) + (k * (q.hind ? 0.6 : 2.4) + 0.5 * Math.sin(q.j * 5 + k)) * u); g.rotate(-q.a * 0.9 + 0.12 * k); g.scale(1, 0.85); g.globalAlpha = (q.y < shade(q.x) ? 0.45 : 0.9) * ss((R.t - q.at) / 0.08); g.drawImage(c, -s / 2, -s / 2, s, s); g.restore();
  } g.restore();
}
export function drawLeopard(g, S, R, A, sx, sy, u, soft) {
  const L = R.leopard, s = L && L.at; if (!s) return; const K = L.k, H = shown(A.s); if (!H) return;
  const T = g.getTransform(), runs = L.act === 'run' || L.act === 'beside', flying = L.act === 'leap' && s.air != null, foot = s.y > 2540, X = sx(s.x), Y = sy(s.y);
  const lie = clamp((s.view[0] - 0.34) / 0.46, 0, 1), to = foot ? SUN.slope : SUN.rock, sun = unit(SUN.ledge.map((v, i) => v + (to[i] - v) * lie));
  const out = flying ? 1.9 * clamp((s.air - 0.24) / 0.42, 0, 1) - 0.25 : 0, edge = flying ? [0.45, -0.75, out] : foot ? [0, 0, (s.y - shade(s.x)) / 3] : [0, 0, -9];
  const lit = foot || !runs ? 1 : beamAt(A.s, s.x, s.y), down = flying ? Math.max(0, L.flight.lands + L.give[1] - s.y) : 0, high = clamp(down / 60, 0, 1);
  const cast = flying || foot ? { out: [0, 0, 1], off: 0.02, fine: 0.4, sun: unit([-0.6 + 0.5 * high, -0.45 - 0.15 * high, 1]) } : runs ? { out: [0, 0, 1], off: 0.03, fine: 0.12 + 0.2 * lit, sun: unit([-0.5 * lit - 0.1, -0.35, 1]) } : null;
  const r = H.draw({ body: L.body, k: K, at: [s.x, s.y], view: s.view, sun, slope: foot || flying ? 1 : 0, edge, cast, wind: clamp(L.v / 13, 0, 1), stone: L.stone, eye: L.act === 'rest' || L.act === 'brink' ? 0.6 : 0.2 }, u * T.a, R.now);
  g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  const dark = soft[foot ? 1 : 0]; if (dark) {
    const dab = (x, y, w, h, a) => { g.globalAlpha = a; g.drawImage(dark, X + (x - w / 2) * K * u, Y + (y - h / 2) * K * u, w * K * u, h * K * u); }, thick = foot ? 0.6 : 0.85;
    for (const b of ['rpw', 'lpw', 'rft', 'lft']) { const [x, y, z] = L.body.bone(b), near = 1 - ss((z - 0.05) / 0.10); if (near > 0) dab(x + 0.03, y * s.view[0] + 0.03, 0.34, runs ? 0.26 : 0.15, near * thick); }
    const [x0, , z0] = L.body.bone('pelvis'), [x1, , z1] = L.body.bone('chest'), low = 1 - ss((Math.min(z0, z1) - 0.16) / 0.30); if (s.air == null && !runs) dab((x0 + x1) / 2, 0.02, Math.abs(x1 - x0) * 1.5 + 0.35, 0.26, (0.25 + 0.75 * low) * thick);
  }
  if (r.dark) { const c = MASK || (MASK = document.createElement('canvas')), q = c.getContext('2d'), [x, y, w, h] = r.dark; if (c.width < w || c.height < h) { c.width = Math.max(c.width, w); c.height = Math.max(c.height, h); } q.globalCompositeOperation = 'copy'; q.fillStyle = flying || foot ? '#3e58b0' : '#070b26'; q.drawImage(H.canvas, x, y, w, h, 0, 0, w, h); q.globalCompositeOperation = 'source-in'; q.fillRect(0, 0, w, h); g.globalAlpha = flying ? 0.62 * ss((s.air - 0.04) / 0.2) : foot ? 0.62 : 0.42 + 0.22 * lit; cell(g, c, [0, 0, w, h], r.floor, X + 0.06 * down * u, Y + down * u, K * u); }
  g.globalAlpha = 1; cell(g, H.canvas, r.it, r.box, X, Y, K * u); g.restore(); pace(R.now * 1000);
}
