import { keep } from './slalompalette.js';
import { openPictures } from './slalompictures.js';
import { bell } from './slalomsong.js';
import { loopAt, play } from '../core/sfx.js';
import { PICS, LAY as G } from './slalomduneslay.js';
import { DRIFTS, POUR, frontAt, highAt, tailAt, wayAt, wayOf } from './slalomdunes.js';
import { dipsBy, drawLand, drifts, eyeStep, landReady, lensOf, live, reach, spotOn } from './slalomdunesland.js';
import { cracksAt, dipAt, driftOf, frontSeen, letGo, parted, poseDrift, poseSheet, reachOf, shapeOf, sheetOf, tailSeen, warm } from './slalomdunesbreak.js';
import { SUN, litAt, herdGround, herdHere, herdSeen, herdThings } from './slalomcamelart.js';
import { resting, restPics } from './slalomrest.js';
export { herdHere };

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, mod = (a, n) => ((a % n) + n) % n;
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const rough = (y, s) => 0.55 * Math.sin(y * 0.21 + s) + 0.3 * Math.sin(y * 0.53 + 2.3 * s) + 0.15 * Math.sin(y * 1.31 + 4.1 * s);
const snd = f => { try { f(); } catch {  } }, panAt = x => clamp((x - 50) / 60, -0.6, 0.6);
export const SNOW = '#e6e4f0';

const MADE = new Map(), once = (key, f) => { let v = MADE.get(key); if (v === undefined) MADE.set(key, v = f()); return v; };
resting(() => restPics(MADE));
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.ceil(w)), height: Math.max(1, Math.ceil(h)) });
const TINT = { snow: [255, 253, 250], shade: [96, 120, 196], sand: [222, 126, 52] };
const soft = name => (typeof document === 'undefined' ? null : once(name, () => keep(() => {
  const c = canvas(64, 64), q = c.getContext('2d'), [r, g, b] = TINT[name], f = q.createRadialGradient(32, 32, 0, 32, 32, 32);
  f.addColorStop(0, `rgba(${r},${g},${b},.95)`); f.addColorStop(0.5, `rgba(${r},${g},${b},.5)`); f.addColorStop(1, `rgba(${r},${g},${b},0)`); q.fillStyle = f; q.fillRect(0, 0, 64, 64); return c;
}, null, [])));
const fxOf = name => G.fx && G.fx[name];
function frame(g, A, name, i, x, y, k, u, tall = k) { const f = fxOf(name), s = A.s[name]; if (!f || !s) return; i = f.loop ? mod(i, f.n) : i; if (i < 0 || i >= f.n) return; g.drawImage(s.im, i % f.c * f.w, Math.floor(i / f.c) * f.h, f.w, f.h, x - f.ox / f.u * k * u, y - f.oy / f.u * tall * u, f.w / f.u * k * u, f.h / f.u * tall * u); }

const RUNS = new WeakMap();
function runOf(S, o) {
  const t = (S.time || 0) + (o.stop ? o.stop.t : 0); let R = RUNS.get(S);
  if (!R || t < R.t - 0.05) { RUNS.set(S, R = { t, dt: 0, n: 0, did: -1, seen: S.world.ev.length, bits: [], cracks: [], slept: {}, torn: {}, owe: {}, ear: {} }); herdHere(); }
  if (t !== R.t) { R.dt = clamp(t - R.t, 0, 0.05); R.t = t; R.n++; }
  R.d = t - (o.back || 0); R.now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0; R.x = o.x + (o.stop ? o.stop.dx || 0 : 0); R.y = o.y + (o.stop ? o.stop.dy || 0 : 0);
  R.o = o; return see(S, R);
}
const since = (S, R, k) => { const t = S.world.woke[k]; return t == null ? -1 : R.d - t; };
const bits = (R, n, f) => { for (let j = 0; j < n; j++) R.bits.push({ at: R.d, ...f(Math.random(), Math.random(), j) }); };
const every = (R, key, rate, f) => { let n = (R.owe[key] || 0) + rate * R.dt; for (; n >= 1; n--) bits(R, 1, f); R.owe[key] = n; };
function bitAt(b, t) { const e = t - b.at, dr = b.drag ?? 1.6, q = (1 - Math.exp(-dr * e)) / dr; return [b.x + b.vx * q, b.y + b.vy * q, Math.max(0, b.z + b.vz * e - 0.5 * (b.g ?? 16) * e * e), e / b.life]; }
const chord = (notes, vel, step = 0.08) => notes.forEach((s, i) => bell(s, { vel: vel - 0.02 * i, after: step * i, pan: 0.25 * Math.sin(i * 2) }));
const CHORDS = [[0, 4, 7], [2, 7, 9], [4, 7, 12], [5, 9, 12], [7, 11, 14], [0, 7, 12, 16, 19]];

function see(S, R) {
  if (R.did === R.n) return R; R.did = R.n; const W = S.world, E = W.ev, v = S.speed || 0; if (R.seen > E.length) R.seen = 0;
  for (; R.seen < E.length; R.seen++) {
    const [at, k, a, b, c, d] = E[R.seen]; if (R.t - at > 1.5) continue;
    if (k === 'wake') {
      const n = W.woke.filter(t => t != null).length, big = G.drifts[a].face ? 1.25 : 1, side = b < G.drifts[a].x ? 1 : -1;
      bits(R, 34 * big, (h, h2, j) => { const s = hash(j * 3.1), fine = j % 3; return { x: b - side * (1.5 + 3 * h), y: c - 2.5 - 4 * s, z: 0.5, vx: -side * (6 + 34 * h2), vy: v * (0.25 + 0.3 * h), vz: (6 + 24 * h * h2) * (fine ? 1.3 : 0.8), r: fine ? 0.12 + 0.3 * h2 : 0.6 + 1.3 * h2 * h, life: 0.4 + 0.45 * h, drag: 2.2, g: 34, dot: fine > 1 }; });
      snd(() => { const p = panAt(G.drifts[a].x); play('thud1', { gain: 1 * big, rate: 0.62, pan: p }); play('snowfall', { gain: 1.1 * big, rate: 0.85, pan: p, delay: 0.04 }); play('plunge2', { gain: 0.8 * big, rate: 0.6, pan: p, delay: 0.1 }); chord(CHORDS[Math.min(n, 6) - 1], 0.4); });
    } else if (k === 'crack') { R.cracks.push({ i: a, x: b, y: c, k: d, at: R.d }); snd(() => play('ice', { gain: 0.35 + 0.6 * d, rate: 1.55 - 0.4 * d, pan: panAt(b) })); }
    else if (k === 'gone') {
      bits(R, 40, (h, h2) => ({ x: b + (h - 0.5) * 10, y: c + 5 * h2, z: 0.5, vx: (h - 0.5) * 60, vy: v * 0.5 + 20 * h2, vz: 8 + 18 * h2, r: 0.5 + 1.1 * h, life: 0.5 + 0.4 * h2, drag: 2, g: 34, sand: h2 < 0.4 }));
      snd(() => { play('ice', { gain: 1, rate: 0.8, pan: panAt(b) }); play('snowfall', { gain: 0.9, rate: 1.1, pan: panAt(b), delay: 0.05 }); play('scrape', { gain: 0.6, rate: 0.7, pan: panAt(b), delay: 0.08 }); });
    } else if (k === 'swept') {
      bits(R, 34, (h, h2) => ({ x: b + (h - 0.5) * 6, y: c - 3 + 5 * h2, z: 1, vx: (h - 0.5) * 50, vy: 40 + 50 * h2, vz: 8 + 22 * h2, r: 0.9 + 1.6 * h, life: 0.5 + 0.4 * h2, drag: 1.6, g: 30 }));
      snd(() => { play('plunge2', { gain: 1, rate: 0.8, pan: panAt(b) }); play('snowfall', { gain: 0.9, pan: panAt(b) }); });
    } else if (k === 'slept') { R.slept[a] = R.d; snd(() => { play('tinkle1', { gain: 0.6, rate: 0.85, pan: 0 }); chord([12, 16, 19], 0.26, 0.12); }); }
    else if (k === 'crest') snd(() => play('swish', { gain: 0.34, rate: 0.62, lp: 2600, pan: panAt(a) }));
    else if (k === 'down') {
      const m = clamp(c / 60, 0.3, 1.2); bits(R, 44 * m, (h, h2, j) => { const s = j % 2 ? 1 : -1, w = hash(j * 1.7), fine = j % 5 > 1, q = 0.15 + 1.1 * h; return { x: a + s * (0.8 + 1.1 * w), y: b - 1 - 3.2 * w * h2, z: 0.2, vx: s * Math.sin(q) * (9 + 38 * h2 * w) * m, vy: v * (0.55 + 0.25 * w) - 16 * w * m, vz: (3 + 17 * h2 * h) * m * (fine ? 1.25 : 0.8), r: (fine ? 0.10 + 0.26 * w : 0.45 + 1.25 * w * h2) * m, life: 0.28 + 0.4 * w, drag: 2.4, g: 38, dot: fine && j % 2 }; });
      snd(() => { play('thud1', { gain: 0.55 * m, rate: 0.72, pan: panAt(a) }); play('plunge2', { gain: 0.4 * m, rate: 1.05, pan: panAt(a), delay: 0.01 }); });
    }
    else if (k === 'under' && a === 'crust') snd(() => play('setdown', { gain: 0.45, rate: 1.25, pan: panAt(b) }));
    else if (k === 'under' && a === 'sand') snd(() => play('scrape', { gain: 0.7, rate: 0.75, pan: panAt(b) }));
  }
  if (R.dt > 0) steady(S, R); herdSeen(S, R, R.o, bits);
  R.bits = R.bits.filter(b => R.d - b.at < b.life); if (R.bits.length > 320) R.bits.splice(0, R.bits.length - 320); R.cracks = R.cracks.filter(c => c.y > R.y - 90);
  return R;
}
function steady(S, R) {
  const W = S.world, live = S.started && !S.ended && !(S.down > 0), v = S.speed || 0, turn = clamp((S.turnA || 0) / 260, 0, 1), side = -Math.sign(S.vx || 1);
  if (live && (W.on === 'sand' || W.on === 'heap' || W.on === 'loose' || W.on === 'moving')) { const sand = W.on === 'sand'; every(R, 'under', v * (sand ? 1 : 0.8), (h, h2) => ({ x: R.x + (h - 0.5) * 3, y: R.y - 1 - h2, z: 0.4, vx: side * (6 + 26 * h * (0.4 + turn)), vy: v * 0.45, vz: 5 + 12 * h2, r: sand ? 0.14 + 0.3 * h : 0.5 + 1.1 * h, life: 0.35 + 0.3 * h2, g: 36, dot: sand, sand })); }
  if (live && W.on === 'crust' && turn > 0.2) every(R, 'crust', v * turn * 0.5, (h, h2) => ({ x: R.x + (h - 0.5) * 2, y: R.y - 1, z: 0.3, vx: side * (12 + 34 * h), vy: v * 0.4, vz: 3 + 9 * h2, r: 0.12 + 0.24 * h2, life: 0.3 + 0.2 * h, g: 44, dot: 1 }));
  let near = 0; for (let k = 0; k < DRIFTS; k++) { const t = since(S, R, k); if (t < 0 || t > 9) continue; const a = tailAt(k, t), b = frontAt(k, t), rest = restAt(k), d = R.y < a ? a - R.y : R.y > b ? R.y - b : 0; near = Math.max(near, (1 - ss((t - rest) / 1.2)) * ss(t / 0.4) * clamp(1 - d / 190, 0, 1) * (G.drifts[k].face ? 1.2 : 1)); }
  snd(() => { if (near > 0.01 || R.ear.pour) { loopAt('boulder', 0.5 * near ** 1.3, 420 + 1500 * near, 0.18); R.ear.pour = near > 0.01; } if (near > 0.15) { R.owe.fall = (R.owe.fall || 0) + R.dt * (1.2 + 2 * near); if (R.owe.fall > 1) { R.owe.fall = 0; play('snowfall', { gain: 0.5 * near, rate: 0.7 + 0.3 * Math.random(), pan: panAt(50 + 40 * (Math.random() - 0.5)) }); } } });
}

function lieOn(g, see, x, y, sx, sy) { const p = see.at(x, y), a = see.at(x + 1, y), b = see.at(x, y + 1); g.transform(a.x - p.x, a.y - p.y, b.x - p.x, b.y - p.y, sx(p.x), sy(p.y)); }

const beside = (x, y, m) => G.sheets.some(([a, b, l, r]) => y > a - 4 && y < b + 4 && x > l - m && x < r + m);
const endOf = k => once('end' + k, () => { const d = G.drifts[k], e = d.rest[1]; let z = e + 17; for (const [a, , l, r] of G.sheets) if (a > e - 10 && a - 4 < z && r > 10 && l < 90) z = a - 4; for (const q of G.drifts) if (q !== d && q.y > e) z = Math.min(z, q.y - 1.18 * q.b); return z; });
const restAt = k => once('rest' + k, () => { const e = G.drifts[k].rest[1]; let a = 0, b = 12; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (frontAt(k, m) < e - 0.01) a = m; else b = m; } return b; });
const runAt = (k, t) => { const d = G.drifts[k], v = d.v || POUR.v, stop = restAt(k); return v * (Math.min(t, stop) - 0.5 * (1 - Math.exp(-Math.min(t, stop) / 0.5))) + v * 0.35 * (1 - Math.exp(-Math.max(0, t - stop) / 0.35)); };
const partAt = (k, y) => { const d = G.drifts[k]; return d.lane ? d.lane * ss((y - d.rest[0] + 130) / 95) : 0; };
const flowAt = (k, y) => { const d = G.drifts[k], [m, h] = wayOf(k, y), q = ss((y - d.y - d.f + 6) / 34); if (q > 0.999) return [m, h]; const e = (y - d.y) / (y < d.y ? d.b : d.f + 14), a = d.a * Math.sqrt(Math.max(0.04, 1 - e * e)) * 0.95; return [lerp(d.x, m, q), lerp(a, h, q)]; };
const LUMPS = k => once('lumps' + k, () => Array.from({ length: G.drifts[k].face ? 64 : 34 }, (_, i) => { const h = j => hash(k * 31 + i * 5.7 + j * 1.93), big = h(3) ** 2; return [h(1) ** 1.7 * 0.8 - 0.05, (2 * h(2) - 1) * (h(9) < 0.2 ? 1.12 : 0.95), 0.30 + 0.85 * big, (0.7 + 2.2 * h(4)) * (1 - 0.4 * big), 1.6 + 1.6 * h(5), h(6), Math.floor(h(7) * 4), 0.9 + 1.4 * h(8) - 0.6 * big]; }));
const BAND = () => once('band', () => { const c = canvas(64, 1), q = c.getContext('2d'), I = q.createImageData(64, 1); for (let i = 0; i < 64; i++) { const e = Math.abs(i / 31.5 - 1), v = ss((1 - e) / 0.38); I.data.set([0, 255, 0, 255 * v], i * 4); } q.putImageData(I, 0, 0); return c; });
function brow(q, k, m) { const d = G.drifts[k]; for (let i = 0; i <= 30; i++) { const a = TAU * i / 30, r = 1 + 0.05 * Math.sin(5 * a + k), x = d.x + (d.a + m) * r * Math.cos(a), y = d.y + (Math.sin(a) < 0 ? d.b + m : d.f + m) * r * Math.sin(a); q[i ? 'lineTo' : 'moveTo'](x, y); } q.closePath(); }
const ownOf = k => driftOf(k, flowAt, partAt);
function plotPour(P, k, t, y0, y1, on2, w0) {
  const { q } = P, d = G.drifts[k], F = frontSeen(k, t), T = tailSeen(k, t), e = t - restAt(k), end = endOf(k), fade = 1 - ss((e - 0.05) / 1.3); P.on = true;
  const side = (y, s, m) => { const [c, h] = wayOf(k, y), x = c + s * (h + m); return m < 10 && y < d.rest[0] && beside(x, y, 6) ? c + s * (h + 4.4 + 0.9 * rough(y * 2, k)) : x; };
  const low = e > 0 ? end : F > d.rest[0] - 30 ? F - 9 : lerp(T, F, 0.6), wide = 13, red = v => `rgb(${Math.round(255 * v)},0,0)`;
  const left = k === 2 ? wayOf(1, d.y)[0] + wayOf(1, d.y)[1] + 4 : -14, x0 = Math.max(left, d.x - 1.62 * d.a - 34), low1 = d.y + d.f, top = d.y - 1.3 * d.b - 12;
  q.save(); q.beginPath(); q.rect(-20, top - 40, 140, low1 - top + 240); for (const [a, b, l, r] of G.sheets) if (b > top - 40 && a < d.y + 160) q.rect(l - 8, a - 5, r - l + 16, b - a + 10); q.clip('evenodd');
  const a1 = ss((F - low1 - 15) / 50); if (a1 > 0) { const w = q.createLinearGradient(0, low1 - 14, 0, low1 + 14); w.addColorStop(0, 'rgba(0,0,0,0)'); w.addColorStop(1, red(a1)); q.fillStyle = w; q.beginPath(); q.moveTo(x0, low1 - 14); for (let y = low1 - 14; y <= low1 + 92; y += 4) q.lineTo(Math.max(side(y, -1, 13 + 5 * ss((y - low1 - 40) / 25)), x0), y); q.lineTo(x0, low1 + 92); q.closePath(); q.fill(); } q.restore();
  baring(q, ownOf(k), ...w0, reachOf(t));
  if (low > d.y + d.f) {
    const a = d.y + d.f - 2, z = Math.min(low, end), w = (y, s) => { const [c, h] = wayOf(k, y); return beside(c + s * (h + wide), y, 6) ? 8 : wide; }, at = (y, s) => (z < end - 1 ? lerp(-4, w(y, s), ss((z - y) / 34)) : w(y, s)), L = [], Q = []; q.fillStyle = '#f00'; q.beginPath();
    for (let y = a; ; y = Math.min(z, y + 4)) { L.push([side(y, -1, at(y, -1)), y]); Q.push([side(y, 1, at(y, 1)), y]); if (y >= z) break; } [...L, ...Q.reverse()].forEach(([x, y], i) => q[i ? 'lineTo' : 'moveTo'](x, y)); q.closePath(); q.fill();
  }
  if (fade < 0.01 || F - T < 2 && e < 0) return; const B = BAND(), who = `rgb(0,0,${40 * (k + 1)})`, lie = d.rest[0] - 16;
  for (let y = Math.floor(Math.max(T - 30, y0) / 2) * 2; y < Math.min(F + 40, y1); y += 2) {
    const [m, h0] = flowAt(k, y), h = 1.22 * h0 * (1 + 0.10 * rough(y * 0.5 - 0.2 * runAt(k, t), k + 3)), s = partAt(k, y), nose = F + 3 * rough(y * 0.4, k) - y, on = ss((t - 0.2) / 0.4) * ss((y - T) / 26) * (0.62 + 0.38 * ss((44 - nose) / 34)) * (y > lie ? 1 : ss((F - y) < 0 ? 0 : 1)); 
    for (const [a, b] of s > 0.5 ? [[m - h, 50 - s], [50 + s, m + h]] : [[m - h, m + h]]) {
      q.globalAlpha = 1; q.fillStyle = who; { let l = a - 26, r = b + 26; for (const j of on2) if (y < G.drifts[j].rest[1] + 40) { const [n, h2] = flowAt(j, y), w = 1.22 * h2; if (n < m) l = Math.max(l, (n + w + a) / 2); else r = Math.min(r, (n - w + b) / 2); } q.fillRect(l, y, r - l, 2); } if (on < 0.02) continue;
      const n = Math.max(4, Math.round((b - a) / 6.5)); if (nose < 15) { for (let i = 0; i < n; i++) { const c = lerp(a, b, (i + 0.5) / n) + 2.2 * Math.sin(t * 2.6 + i * 2.1 + k), far = 7 * hash(i * 3.7 + k) + 2.5 * Math.sin(t * 3.3 + i * 1.9), w = (b - a) / n * 0.9 * Math.sqrt(clamp((nose + 4 - far) / 13, 0, 1)); if (w < 0.4) continue; q.globalAlpha = on * ss((1.02 - Math.abs(2 * (i + 0.5) / n - 1)) / (0.9 - 0.35 * ss((nose - 5) / 9))); q.drawImage(B, 0, 0, 64, 1, c - w, y, 2 * w, 2.05); } }
      else { q.globalAlpha = on; q.drawImage(B, 0, 0, 64, 1, a, y, b - a, 2.05); }
    }
  }
  q.globalAlpha = 1;
}
function pour(g, S, R, A, k, t, sx, sy, u, top, bottom, see) {
  if (typeof document === 'undefined') return;
  const d = G.drifts[k], F = frontAt(k, t), T = tailAt(k, t), stop = restAt(k), e = t - stop, y0 = d.y - d.b - 4, J = soft('shade'); if (T > bottom + 30 || F < top - 60 && e < 0) return;
  const L = A.s.lumps, still = 1 - ss(e / 0.45), tt = Math.min(t, stop + 0.4), go = ss(t / 0.35);
  if (L && J) {
    const at = LUMPS(k).map(([s, w, r, z, hz, p, kind, w8]) => { let y = lerp(F, T, clamp(s, -0.05, 1)) + (s < 0 ? -s * 60 * still : 0); const [m, h] = flowAt(k, y), q = partAt(k, y); let x = m + w * h * 0.97 + 1.2 * Math.sin(tt * 3 + p * 9) * still; if (q > 0.5 && Math.abs(x - 50) < q + 1.5 + r) x = 50 + (x < 50 ? -1 : 1) * (q + 1.5 + r + 0.3 * Math.abs(x - 50)); const b = mod(tt * hz + p, 1); return [x, y, r * go, z * 4 * b * (1 - b) * still, kind, Math.floor(mod(tt * w8 * 1.9 + p, 1) * 14), 0]; }).filter(q => q[1] > top - 6 && q[1] < bottom + 10 && q[2] > 0.1);
    g.globalAlpha = 0.42; for (const [x, y, r, z] of at) { const p = see.at(x + SUN[0] * (z + 0.4 * r), y + SUN[1] * z); g.drawImage(J, sx(p.x - 1.2 * r), sy(p.y - 0.75 * r), 2.4 * r * u, 1.5 * r * u); }
    g.globalAlpha = 1; for (const [x, y, r, z, kind, f] of at) { const p = see.at(x, y, z), q = r * p.k; g.drawImage(L.im, f * 50, kind * 50, 50, 50, sx(p.x - 1.25 * q), sy(p.y - 1.45 * q), 2.5 * q * u, 2.5 * q * u); }
  }
  const I = soft('snow'), mist = ss((t - 0.1) / 0.5) * (1 - ss((e + 0.2) / 1.1)); if (I && mist > 0.01) for (let i = 0, n = d.face ? 64 : 40; i < n; i++) {
    const h = j => hash(k * 13 + i * 3.7 + j * 1.61), life = 0.55 + 0.7 * h(1), p = mod(t / life + h(2), 1), was = Math.max(0, t - p * life), y = Math.min(frontAt(k, was) + 5 * h(3) - 6 + 26 * p * h(4), F + 9), [m, w] = flowAt(k, Math.min(y, F)), q = partAt(k, y); let x = m + (2 * h(5) - 1) * w * 1.05; if (q > 0.5 && Math.abs(x - 50) < q + 6) x = 50 + (x < 50 ? -1 : 1) * (q + 6);
    if (y < top - 12 || y > bottom + 12) continue; const P = see.at(x, y, 1.5 + 5 * p), r = (2.6 + 4.6 * h(6)) * (0.5 + 1.1 * p) * P.k; g.globalAlpha = 0.46 * mist * ss(p / 0.12) * (1 - p) ** 1.2; g.drawImage(I, sx(P.x - r), sy(P.y - r), 2 * r * u, 2 * r * u);
  }
  g.globalAlpha = 1;
}

const jagged = (y, x, s) => { const n = Math.floor(x / 6.5), t = x / 6.5 - n, h = i => 5.2 * (hash(i * 3.3 + s * 7.7) - 0.5), k = 0.2 + 0.6 * hash(n * 1.9 + s); return y + (t < k ? lerp(h(n), h(n) * 0.4 + h(n + 1) * 0.6 + 1.6 * (hash(n * 5.1 + s) - 0.5), t / k) : lerp(h(n) * 0.4 + h(n + 1) * 0.6 + 1.6 * (hash(n * 5.1 + s) - 0.5), h(n + 1), (t - k) / (1 - k))); };
const hemAt = (i, sd, y) => { const [, , l, r] = G.sheets[i]; let x = sd < 0 ? l - 7 : r + 7; for (let k = 0; k < DRIFTS; k++) { const d = G.drifts[k]; if (y < d.y - d.b || y > d.rest[0]) continue; const [m, h] = wayOf(k, y); if (sd < 0 && m < 50 && m + h < l + 12) x = Math.max(x, m + h + 3.5); if (sd > 0 && m > 50 && m - h > r - 12) x = Math.min(x, m - h - 3.5); } return x; };
const footOf = i => { const b = G.sheets[i][1]; let y = b + 14; for (const d of G.drifts) if (d.y > b && d.y - d.b - 5 < y) y = d.y - d.b - 5; return y; };
function tornOf(S, R, i) {
  const g = S.world.gone[i], L = R.torn[i] || (R.torn[i] = []); if (!g) return L; if (L.length && L.at(-1).when === g[0]) return L;
  const e = S.world.ev.findLast(e => e[1] === 'gone' && e[2] === i) || [0, 0, 0, 50, g[3] + 12], was = L.map(q => [q.from, q.to]); if (!L.length && g[3] > g[1] + 0.1) was.push([g[1], g[3]]); L.push(Object.assign(letGo(sheetOf(i, hemAt), g[3], g[2], was, e[3], e[4], L.length), { when: g[0] })); return L;
}
function slab(g, S, R, A, i, sx, sy, u, top, bottom, see) {
  const [when, from, to, last] = S.world.gone[i], [a, b, l, r] = G.sheets[i], t = R.d - when; if (from > bottom + 60 || to < top - 60) return;
  const across = (f, y = from) => { const p = hemAt(i, -1, y), q = hemAt(i, 1, y); for (let j = 0; j <= 48; j++) f(lerp(p, q, j / 48), j); };
  if (from > a + 1) { let on = 0; g.strokeStyle = '#8094cf'; g.lineWidth = 0.8 * u; g.lineJoin = 'round'; g.beginPath(); across((x, j) => { if (x > l + 3 && x < r - 3) { const p = see.at(x, jagged(from, x, i) + 0.4); g[on ? 'lineTo' : 'moveTo'](sx(p.x), sy(p.y)); on = 1; } }); g.stroke(); }
  const L = A.s.lumps, J = soft('shade'); if (L && J && to < b - 1) { const e = ss((t - 0.5) / 0.6); for (let j = 0; j < 46; j++) { const x = lerp(l + 3, r - 3, hash(j * 3.1 + i)), y = jagged(to, x, i + 3) - 6 * hash(j * 1.7) ** 2 - 14 * (1 - e), q = (0.35 + 1 * hash(j * 9.1) ** 2) * e; if (q < 0.05) continue; const p = see.at(x, y); g.globalAlpha = 0.4; g.drawImage(J, sx(p.x - 1.8 * q), sy(p.y - 0.4 * q), 2.5 * q * u, 1.5 * q * u); g.globalAlpha = 1; g.drawImage(L.im, j % 14 * 50, j % 4 * 50, 50, 50, sx(p.x - 1.25 * q), sy(p.y - 1.45 * q), 2.5 * q * u, 2.5 * q * u); } }
  g.globalAlpha = 1;
}
function crack(g, c, R, i, sx, sy, u, see) {
  const e = (R.d - c.at) / 0.22, far = c.k > 0.5 ? 26 : 16, L = cracksAt(sheetOf(i, hemAt), c.x, c.y + 3, far), at = (x, y) => { const p = see.at(x, y); return [sx(p.x), sy(p.y)]; }, wide = (x, y) => { const d = Math.hypot(x - c.x, (y - c.y - 3) * 1.5) / far; return clamp(e * 1.4 - d, 0, 1) * (0.05 + 0.62 * (1 - d) ** 1.6) * (0.35 + 1.1 * hash(Math.round(x * 9) * 0.37 + Math.round(y * 9) * 0.71)); };
  const D = new Path2D(), W = new Path2D(); let any = 0; for (const [x0, y0, x1, y1, , h] of L) {
    const l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l, ny = (x1 - x0) / l, a = Math.max(0, wide(x0, y0)), b = Math.max(0, wide(x1, y1)); if (a + b < 0.06) continue; any = 1;
    const P = [], n = Math.max(2, Math.round(l / 0.9)); for (let j = 0; j <= n; j++) { const t = j / n, m = 0.34 * Math.sin(Math.PI * t) * (hash(j * 3.3 + h * 97) - 0.5) * Math.min(1.6, l), w = lerp(a, b, t) * (0.7 + 0.6 * hash(j * 1.9 + h * 31)); P.push([x0 + (x1 - x0) * t + nx * m, y0 + (y1 - y0) * t + ny * m, w]); }
    P.forEach(([x, y, w], j) => D[j ? 'lineTo' : 'moveTo'](...at(x - nx * w * 0.5, y - ny * w * 0.5))); for (const [x, y, w] of [...P].reverse()) D.lineTo(...at(x + nx * w * 0.5, y + ny * w * 0.5)); D.closePath();
    const s = ny * SUN[1] + nx * SUN[0] < 0 ? -1 : 1; if (Math.abs(nx * SUN[0] + ny * SUN[1]) > 0.35 && a + b > 0.35) { P.forEach(([x, y, w], j) => W[j ? 'lineTo' : 'moveTo'](...at(x + s * nx * w * 0.5, y + s * ny * w * 0.5))); for (const [x, y, w] of [...P].reverse()) W.lineTo(...at(x + s * nx * w * 0.95, y + s * ny * w * 0.95)); W.closePath(); }
  }
  if (!any) return; g.fillStyle = 'rgba(255,250,244,.5)'; g.fill(W); g.fillStyle = 'rgba(84,98,140,.92)'; g.fill(D); g.strokeStyle = 'rgba(84,98,140,.5)'; g.lineWidth = 0.09 * u; g.stroke(D);
}

const FLAT = { at: (x, y, z = 0) => ({ x, y: y - z, k: 1, h: 0 }) };
function openAt(S, y) { const w = S.world.woke[DRIFTS - 1] == null ? null : S.world.ev.find(e => e[1] === 'wake' && e[2] === DRIFTS - 1); return w ? ss((y - w[4]) / 170) * (1 - ss((y - w[4] - 260) / 300)) : 0; }
export function seats(S, o, top, bottom) {
  if (!landReady()) return null; const R = runOf(S, o); drifts(standing(S, R)); dipsBy((x, y) => bedAt(S, R, x, y)); const x = R.x, y = R.y, L = lensOf(eyeStep(R.eye || (R.eye = {}), x, y, o.live ? R.d : NaN), x, y, o.calm ? 0 : openAt(S, y)); L.reach = reach(L, top, bottom);
  const went = goneBy(S, R); return R.see = { L, reach: L.reach, at: (x, y, z) => spotOn(L, x, y, z), her: spotOn(L, x, y), lost: went.length ? p => went.some(f => f(p.x, p.y)) : null };
}
const goneBy = (S, R) => { const L = []; for (let k = 0; k < DRIFTS; k++) { const t = since(S, R, k); if (t < 0 || t > 6) continue; const [x, y] = wokeAt(S, k), far = reachOf(t), { dips } = ownOf(k); L.push((a, b) => b < y + 1 && b > y - 70 && Math.hypot(a - x, b - y) < far && dips(a, b) > 0.6); } const E = S.world.ev; E.forEach((e, i) => { if (e[1] !== 'under' || e[2] !== 'moving' || e[4] < R.y - 200) return; const n = E.slice(i + 1).find(q => q[1] === 'under'), z = n ? n[4] : 1e9; L.push((x, y) => y > e[4] - 1 && y < z); });
  S.world.gone.forEach(g => { if (g) L.push((a, b) => b > g[1] && b < g[2]); }); return L; };
function bedAt(S, R, x, y) {
  let z = 0; G.drifts.forEach((d, k) => { if (y < d.y - 50 || y > d.y + 50) return; const t = since(S, R, k); if (t > 0) z = Math.max(z, ownOf(k).dips(x, y) * ss(t / 0.5)); });
  G.sheets.forEach(([a, b], i) => { const g = S.world.gone[i]; if (g && y > a - 6 && y < b + 6) z = Math.max(z, dipAt(sheetOf(i, hemAt), x, y, g[1], g[2]) * ss((R.d - g[0]) / 0.35)); }); return z;
}
const BEDS = [...G.drifts.map((d, k) => [k, (x, y) => (y < d.y - 60 || y > d.y + 60 ? 0 : ownOf(k).dips(x, y))]), ...G.sheets.map(([a, b], i) => [8 + i, (x, y) => (y < a - 8 || y > b + 8 ? 0 : sheetOf(i, hemAt).dips(x, y))])];
const passed = (k, y) => once(`by${k}:${Math.round(y / 4)}`, () => { let a = 0, b = 9; for (let i = 0; i < 16; i++) { const m = (a + b) / 2; if (frontSeen(k, m) < Math.round(y / 4) * 4) a = m; else b = m; } return b; });
function dustOf(k, t, top, bottom, out) {
  const d = G.drifts[k], e = t - restAt(k), B = ownOf(k); if (e > 3.4) return;
  const puff = (x, y, z, r, a, h, p) => { if (a > 0.01 && y > top - 14 && y < bottom + 14) out.push(x, y, highAt(x, y) + z, r, a, h, litAt(x, y), p); };
  const n = d.face ? 120 : 64, far = ss((t - 0.25) / 0.5) * (1 - ss((e + 0.1) / 0.9)); if (far > 0.01) for (let i = 0; i < n; i++) {
    const h = j => hash(k * 13 + i * 3.7 + j * 1.61), life = 0.5 + 0.8 * h(1), p = mod(t / life + h(2), 1), was = Math.max(0, t - p * life), on = Math.max(0, frontSeen(k, was) - d.y - d.f); if (on < 3) continue;
    const back = h(3) ** 2.2 * Math.min(70, 0.6 * on), y = frontSeen(k, was) - back + (1 - Math.exp(-3 * p)) * 16 * h(4) + 3, side = 2 * h(5) - 1, x = B.way(y, back > 12 ? Math.sign(side) * (0.75 + 0.4 * Math.abs(side)) : side * 1.05) - 5 * p * h(7);
    puff(x, y, 1 + 5 * p * h(8), (3.4 + 5.6 * h(6)) * (0.45 + 1.15 * Math.sqrt(p)), 0.85 * far * ss(p / 0.10) * (1 - p) ** 1.3 * (back > 12 ? 0.6 : 1), h(9), p);
  }
  const hang = d.face ? 74 : 26; for (let i = 0; i < hang; i++) { const h = j => hash(k * 23 + i * 4.3 + j * 1.27), y = lerp(d.y + d.f, d.rest[1] + 8, (i + h(1)) / hang), at = passed(k, Math.min(y, d.rest[1] - 12)) + 0.1 * h(2), p = (t - at) / (1.6 + 1.7 * h(3)); if (p <= 0 || p >= 1) continue; const s = 2 * h(4) - 1; puff(B.way(y, Math.sign(s) * Math.sqrt(Math.abs(s)) * 0.95) - 7 * p, y + 9 * p, 2 + 6 * p * h(5), (13 + 11 * h(6)) * (0.6 + 0.7 * Math.sqrt(p)), 0.30 * ss(p / 0.08) * (1 - p) ** 1.3, h(7), 0.15); }
  const c = B.C, m = Math.min(c.length, d.face ? 90 : 46); for (let i = 0; i < m; i++) { const q = c[Math.floor(hash(i * 5.1 + k) * c.length)], h = j => hash(i * 2.9 + j * 1.3 + k), at = 0.10 + 0.9 * h(1), p = (t - at) / (0.6 + 0.7 * h(2)); if (p <= 0 || p >= 1) continue; puff(q.x - 6 * p, q.y + 22 * p * h(3) + 3, 0.6 + 4 * p, (3 + 4.6 * h(4)) * (0.5 + 1.2 * p), 0.62 * ss(p / 0.12) * (1 - p) ** 1.4, h(5), p); }
}
function dustOfSheet(B, t, top, bottom, out) { if (t > 2.6) return; for (let i = 0; i < 70; i++) { const q = B.C[Math.floor(hash(i * 5.1 + B.i) * B.C.length)]; if (!q) return; const h = j => hash(i * 2.9 + j * 1.3 + B.i), at = 0.10 + 1.5 * h(1), p = (t - at) / (0.5 + 0.6 * h(2)), o = q.n * 20, y = B.data[o + 3] ? B.data[o + 1] + 4 * h(3) : q.y; if (p <= 0 || p >= 1 || y < top - 10 || y > bottom + 10) continue; out.push(q.x - 5 * p, y, highAt(q.x, y) + 0.5 + 2.5 * p, (1.8 + 2.6 * h(4)) * (0.5 + 1.1 * p), 0.38 * ss(p / 0.12) * (1 - p) ** 1.4, h(5), litAt(q.x, y), p); } }
const CRESTS = [195, 470, 730, 1240, 1560, 1830, 2150, 2440, 2690, 2950];
function veils(L, time, out) {
  for (const c of CRESTS) { if (c < L.y - 150 || c > L.y + 190) continue; for (let i = 0; i < 6; i++) { const h = j => hash(c + i * 7.3 + j * 2.1), p = mod(time * (0.22 + 0.10 * h(1)) + h(2), 1), s = i % 2 ? 1 : -1, z = (0.24 + 0.16 * h(3)) * L.far, x = 50 + s * (46 + 9 * h(4)) * (1 - z / L.far) + 10 * (0.5 - p); out.push(x, c + z + 60 * (h(5) - 0.5) + 26 * p, L.z + z, 7 + 6 * h(6), 0.28 * Math.sin(Math.PI * p), 1.01 + h(7), 0.9, 0.3); } }
}
const standing = (S, R) => k => { const t = since(S, R, k); return t < 0 ? 1 : 1 - ss((t - 0.05) / (0.9 * G.drifts[k].d + 0.25)); };
const paceOf = (k, t) => (t <= 0 ? 0 : (runAt(k, t + 0.02) - runAt(k, t)) / 0.02);
const wokeAt = (S, k) => { const w = S.world.ev.find(q => q[1] === 'wake' && q[2] === k); return w ? [w[3], w[4]] : [G.drifts[k].x, G.drifts[k].y]; };
function baring(q, B, x, y, far) { if (far < 3) return; q.save(); q.globalAlpha = 1; q.fillStyle = '#f00'; if (far < 999) { q.beginPath(); q.arc(x, y, Math.max(0, far - 5), 0, TAU); q.clip(); } q.fill(shapeOf(B)); q.restore(); }
export function land(g, S, o, A, see, top, bottom, u) {
  const R = runOf(S, o), W = S.world, [y0, y1] = see.reach, P = live(y0 - 4), F = [], before = [], N = { beds: BEDS, burst: [], torn: [], pieces: [], soon: [], dust: [] };
  G.sheets.forEach((q, i) => { const w = W.gone[i]; N.torn.push(w ? [w[1], w[2], w[3]] : null); for (const B of tornOf(S, R, i)) { const t = R.d - B.when, far = reachOf(t, true); N.burst[8 + i] = [B.x, B.y, far]; if (B.from < y1 + 20 && B.to + 30 > y0) { keep(() => { P.on = true; baring(P.q, B, B.x, B.y, far); }, null, []); N.pieces.push(poseSheet(B, t, y0, y1)); dustOfSheet(B, t, y0, y1, N.dust); } } });
  if (W.sheet >= 0) warm(sheetOf(W.sheet, hemAt), R.y);
  for (let k = 0; k < DRIFTS; k++) {
    const t = since(S, R, k), d = G.drifts[k], e = t - restAt(k); const w = t < 0 ? null : wokeAt(S, k); N.burst[k] = w && [...w, reachOf(t)]; F.push([t < 0 ? 0 : runAt(k, t), paceOf(k, t), clamp((e - 0.1) / 1.2, 0, 1), t < 0 ? 0 : frontSeen(k, t)]);
    if (t < 0) { if (d.y > y0 - 40 && d.y < y1 + 60) N.soon.push(ownOf(k)); continue; } if (d.y - 2 * d.b - 20 < y1 && d.rest[1] + 30 > y0) { keep(() => plotPour(P, k, t, y0 - 4, y1 + 6, before, w), null, []); if (frontSeen(k, t) + 24 > y0) { N.pieces.push(poseDrift(ownOf(k), t, ...w, y0, y1, ss((e + 0.15) / 0.5))); dustOf(k, t, y0, y1, N.dust); } } before.push(k);
  }
  if (!o.calm) veils(see.L, Math.max(0, R.d), N.dust);
  return drawLand(g, see.L, A.M, A.g, A.o, F, N, SUN, Math.max(0, R.d), top, bottom, u);
}

function baredFlat(g, S, R, A, sx, sy, u, top, bottom) {
  const M = A.M, W = S.world, lay = (path, o, a, b) => { if (b < top || a > bottom || o < 0.02) return; g.save(); g.beginPath(); path((x, y, f) => g[f ? 'moveTo' : 'lineTo'](sx(x), sy(y))); g.closePath(); g.clip(); g.globalAlpha = o; for (let i = Math.max(0, Math.floor((a - M.y0) / M.strip)); i < M.n && M.y0 + i * M.strip < b; i++) if (A.o[i]) g.drawImage(A.o[i], sx(M.x0), sy(M.y0 + i * M.strip), (M.x1 - M.x0) * u, A.o[i].height / M.p * u); g.restore(); };
  G.drifts.forEach((d, k) => { const t = since(S, R, k); if (t < 0) return; const a = d.y - 1.4 * d.b - 12, b = Math.min(frontAt(k, t), endOf(k)), at = (y, s) => { const [m, h] = wayOf(k, Math.max(y, d.y)); return m + s * (y < d.y + d.f ? 1.6 * d.a + 20 : h + 13); }; lay(to => { for (let y = a, n = 0; y <= b; y += 4) to(at(y, -1), y, !n++); for (let y = b; y >= a; y -= 4) to(at(y, 1), y); }, ss(t / 0.6), a, b); });
  G.sheets.forEach((q, i) => { const w = W.gone[i]; if (w) lay(to => { to(hemAt(i, -1, w[1]), w[1], 1); to(hemAt(i, 1, w[1]), w[1]); to(hemAt(i, 1, w[2]), w[2]); to(hemAt(i, -1, w[2]), w[2]); }, ss((R.d - w[0]) / 0.5), w[1], w[2]); });
}

export function ground(g, S, o, top, bottom, sx, sy, u, see = FLAT) {
  const R = runOf(S, o), A = openPictures(PICS), W = S.world;
  keep(() => {
    g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; if (see === FLAT && A.M) baredFlat(g, S, R, A, sx, sy, u, top, bottom);
    if (see === FLAT) G.sheets.forEach((q, i) => { if (W.gone[i]) slab(g, S, R, A, i, sx, sy, u, top, bottom, see); });
    for (const c of R.cracks) if (c.y > top - 24 && c.y < bottom + 24 && !(W.gone.some(q => q && c.y > q[1] && c.y < q[2]))) crack(g, c, R, c.i, sx, sy, u, see);
    for (const i in R.slept) { const e = R.d - R.slept[i], [a, b, l, r] = G.sheets[i]; if (e > 1.7) continue; g.fillStyle = '#fff'; for (let j = 0; j < 90; j++) { const h = hash(j * 3.7 + 1), k = e / 0.8 - (1 - h) * 1.0; if (k < 0 || k > 1) continue; const y = lerp(a, b, h), x = lerp(l + 4, r - 4, hash(j * 1.3)), q = (0.2 + 0.5 * hash(j * 7.1)) * Math.sin(Math.PI * k) * u; if (y < top - 2 || y > bottom + 2) continue; const p = see.at(x, y); g.globalAlpha = 0.95; g.fillRect(sx(p.x) - q * 2, sy(p.y) - q * 0.24, q * 4, q * 0.48); g.fillRect(sx(p.x) - q * 0.24, sy(p.y) - q * 2, q * 0.48, q * 4); } g.globalAlpha = 1; }
    if (see === FLAT) for (let k = 0; k < DRIFTS; k++) { const t = since(S, R, k), d = G.drifts[k]; if (t >= 0 && d.y - d.b - 20 < bottom && d.rest[1] + 30 > top) pour(g, S, R, A, k, t, sx, sy, u, top, bottom, see); }
    g.restore();
  }, null, []);
  herdGround(g, R, A, top, bottom, sx, sy, u, see);
  if (G.fin < bottom + 30 && G.fin > top - 30) { const at = (x, z) => [sx(x + SUN[0] * z), sy(G.fin + 0.3 + SUN[1] * z)], line = L => { L.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.closePath(); }; g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(150,164,214,.78)'; g.beginPath(); for (const x of [10, 90]) line([at(x - 0.5, 0), at(x + 0.5, 0), at(x + 0.5, 7.6), at(x - 0.5, 7.6)]); const n = 24, sag = i => Math.sin(Math.PI * i / n); line([...Array.from({ length: n + 1 }, (_, i) => at(10.5 + 79 * i / n, 6.8 - 0.55 * sag(i))), ...Array.from({ length: n + 1 }, (_, i) => at(89.5 - 79 * i / n, 2.9 - 0.95 * sag(i)))]); g.fill(); g.restore(); }
}

export function things(S, o, u, sx, sy, top, bottom, w, h) {
  const R = runOf(S, o), A = openPictures(PICS), out = [];
  herdThings(R, out, sx, sy, u, top, bottom);
  palms(out, A, sx, sy, u, top, bottom);
  return out;
}

function palms(out, A, sx, sy, u, top, bottom) {
  for (const [x, dy, n] of G.palms || []) { const s = A.s['palm' + n], y = G.fin + dy; if (!s || y < top - 4 || y > bottom + 50) continue; out.push({ x, y, real: g => keep(() => g.drawImage(s.im, sx(x + s.x), sy(y + s.y), s.w * u, s.h * u), null, []) }); }
}

export function air(g, S, o, u, sx, sy, top, bottom, behind = false) {
  if (behind) return; const R = runOf(S, o), see = R.see || FLAT;
  keep(() => {
    const I = soft('snow'), D = soft('sand'); if (!I) return; const dots = [[], []], at = see.at(R.x, R.y), hx = at.x, hy = at.y - 3.5;
    for (const b of R.bits) {
      const [bx, by, bz, p] = bitAt(b, R.d); if (p >= 1 || p < 0 || by < top - 8 || by > bottom + 8) continue; const { x, y: Y, k } = see.at(bx, by, bz);
      if (b.dot) { dots[b.sand ? 1 : 0].push([x, Y, k * b.r * (1 - 0.6 * p)]); continue; }
      const e = R.d - b.at, r = k * b.r * (0.35 + 0.65 * ss(e / 0.12)) * (1 + 1.4 * p), clear = ss((Math.hypot(x - hx, (Y - hy) * 0.8) - 2.2 - 0.5 * r) / 3.5); if (clear < 0.03) continue; g.globalAlpha = (b.faint ? 0.4 : 0.85) * (1 - p) * ss(e / 0.05) * clear;
      g.drawImage(b.sand ? D : I, sx(x) - r * u, sy(Y) - r * u, 2 * r * u, 2 * r * u);
    }
    g.globalAlpha = 1; dots.forEach((L, i) => { g.fillStyle = i ? '#d9762c' : '#fffdfa'; g.beginPath(); for (const [x, y, r] of L) { g.moveTo(sx(x) + r * u, sy(y)); g.arc(sx(x), sy(y), r * u, 0, 7); } g.fill(); });
  }, null, []);
}

const SUNWAY = Math.atan2(SUN[0], SUN[1]); export const sunOn = (S, x, y) => ({ a: SUNWAY, k: 1.9, alpha: 0.25 + 0.75 * litAt(x, y) });
export const SLANT = [1, 0, 0.69, 2.19], cast = litAt, MIX = 'multiply', falls = () => SUN, shadow = S => (S.world.on === 'sand' ? 'rgba(92,46,30,.42)' : 'rgba(96,120,196,.55)'), crumbs = () => '255,250,244';
export function bends(S, q, i) {
  const R = RUNS.get(S); if (!R) return null; const x = q.x + (i ? 0.5 : -0.5) * q.w;
  for (let k = 0; k < DRIFTS; k++) {
    const t = since(S, R, k), d = G.drifts[k]; if (t < 0 || q.y < d.y + d.f || q.y > d.rest[1] || t > restAt(k) + 3) continue; const [m, h] = wayOf(k, q.y); if (Math.abs(x - m) > h + 1 || Math.abs(x - 50) < partAt(k, q.y)) continue;
    const at = once(`at${k}:${q.y}`, () => { let a = 0; while (a < 12 && frontAt(k, a) < q.y - 0.01) a += 0.01; let b = a; while (b < 14 && tailAt(k, b) < q.y) b += 0.01; return [a, Math.min(b, restAt(k) + 0.2)]; }), e = t - at[0], f = t - at[1];
    if (e < 0 || f > 2) continue; return f < 0 ? { ax: 0.07 * Math.sin(31 * t + i), ay: 0.42 * ss(e / 0.12) * (0.8 + 0.2 * Math.sin(23 * t + 2 * i)) } : { ax: 0.05 * Math.exp(-3 * f) * Math.sin(13 * f), ay: 0.42 * Math.exp(-4 * f) * Math.cos(15 * f) };
  }
  return null;
}
