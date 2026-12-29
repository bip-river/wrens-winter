import { draws } from './slalomluck.js';
import { keep } from './slalompalette.js';
import { loopAt, play } from '../core/sfx.js';
import { openPictures } from './slalompictures.js';
import { LANDS, PICS, LAYOUT as G, RAFTS, RIVERS, LAKES, POOLS, HOLE, PIT, raftAt, settles } from './slalommelt.js';
import { SPAN, ease, flow, hull, inHole, knock, HITS, openRiver, openWater, rock, tumble, shore, shoreFrom } from './slalommeltice.js';
import { WALL, bits, burst, drawBits, makeReady, splash } from './slalommeltspray.js';
import { SEA, keepUp, lightAt, raftLine, sea } from './slalommeltsea.js';
import { heightAt, lensOf, reach, readyTo, spotOn } from './slalommeltlens.js';
import { gliding } from './slalomfinish.js';
import { VIEW } from './slalomscore.js';
export { carried, nearer } from './slalommelt.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, mod = (a, n) => ((a % n) + n) % n;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const snd = f => { try { f(); } catch {  } };
export const SNOW = '#e6ebef';
export const GAP = 12;

const GLINT = [[0, 236, 250, 255], [1200, 255, 240, 205], [1900, 255, 216, 150], [2600, 255, 196, 170], [3100, 255, 184, 190]];
const glintAt = y => { let i = 1; while (i < GLINT.length - 1 && y > GLINT[i][0]) i++; const a = GLINT[i - 1], b = GLINT[i], t = clamp((y - a[0]) / (b[0] - a[0]), 0, 1); return [1, 2, 3].map(j => (lerp(a[j], b[j], t) / 255) ** 1.6); };

const SOFT = {};
function soft(name) {
  if (SOFT[name] || typeof document === 'undefined') return SOFT[name];
  const c = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }), q = c.getContext('2d'), k = { mist: '240,249,255', ice: '226,240,250' }[name];
  keep(() => { const f = q.createRadialGradient(32, 32, 0, 32, 32, 32); for (const [a, b] of [[0, 1], [0.45, 0.62], [0.75, 0.16], [1, 0]]) f.addColorStop(a, `rgba(${k},${b})`); q.fillStyle = f; q.fillRect(0, 0, 64, 64); }, null, []);
  return (SOFT[name] = c);
}
const dab = (g, im, x, y, rx, ry = rx) => im && g.drawImage(im, x - rx, y - ry, 2 * rx, 2 * ry);
const RUNS = new WeakMap();
function runOf(S, o) {
  const t = (S.time || 0) + (o.stop ? o.stop.t : 0); let R = RUNS.get(S);
  if (!R || t < R.t - 0.05) RUNS.set(S, R = { t, dt: 0, n: 0, shown: -1, seen: S.world.ev.length, bits: [], due: {}, marks: [] });
  if (t !== R.t) { R.dt = Math.min(0.05, Math.max(0, t - R.t)); R.t = t; R.n++; }
  R.live = !!o.live; R.x = o.x; R.y = o.y; R.d = t - (o.back || 0); R.now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0;
  R.w = S.started ? R.d : -1 + (R.now % 1000);
  return o.live === false ? R : see(S, R);
}
const every = (R, key, n, f) => { let q = (R.due[key] || 0) + n * R.dt; while (q >= 1) { q--; bits(R, 1, f, R.dt); } R.due[key] = q; };
const speedOf = (S, k) => (raftAt(S, k, S.time + 0.02) - raftAt(S, k, S.time - 0.02)) / 0.04;

function see(S, R) {
  if (R.shown === R.n) return R; R.shown = R.n;
  const W = S.world, E = W.ev, t = R.t, run = R.dt > 0 && S.started && !S.ended;
  if (R.seen > E.length) R.seen = 0;
  for (; R.seen < E.length; R.seen++) { const e = E[R.seen]; if (e[0] > t) break; if (t - e[0] < 1.5) tell(S, R, e); }
  if (S.started && R.fly == null && S.y >= FLOCK.at + (R.gulls ||= comeOver(draws(S, 'gulls'))).late && S.y < FLOCK.at + R.gulls.late + 30) { R.fly = t; R.flyY = S.y + 26; if (R.live) snd(() => play('gulls', { gain: 0.35, rate: 1.1, pan: -0.5 })); }
  if (R.live && S.started) hear(S, R);
  if (run && !(S.down > 0)) {
    if (W.wet) { const v = clamp(S.speed / 60, 0.3, 1); for (const lump of [0, 1]) every(R, 'wade' + lump, (lump ? 60 : 110) * v, (h, h2) => { const side = Math.random() < 0.5 ? -1 : 1; return { behind: lump || h2 > 0.6, lump: lump && 1.1, x: R.x + side * (0.9 + 1.3 * h), y: R.y + 0.2 + 1.8 * h2, z: 0.1 - WALL, vx: side * (3 + 13 * h) + (S.vx || 0) * 0.4, vy: S.speed * (0.45 + 0.5 * h2), vz: (4 + 11 * h2 * h) * (0.6 + 0.6 * v), g: 40, r: lump ? 0.7 + 0.7 * h2 : 0.07 + 0.13 * h, life: 0.35 + 0.3 * h2, a: 0.96 }; }); }
    else if (W.river >= 0 && R.gap && !(S.air > 0)) for (const lump of [0, 1]) every(R, 'gap' + lump, lump ? 80 : 130, (h, h2) => { const side = Math.random() < 0.5 ? -1 : 1; return { behind: h2 > 0.5, lump: lump && 1.4, x: R.x + side * (0.7 + 0.7 * h), y: R.y - 1.5 + 2.4 * h2, z: 0.2 - WALL * 0.5, vx: side * (7 + (lump ? 14 : 24) * h) + (S.vx || 0) * 0.3, vy: S.speed * (0.25 + 0.45 * h2), vz: 4 + 12 * h * h2, g: 40, r: lump ? 0.45 + 0.6 * h2 : 0.06 + 0.12 * h2, life: 0.3 + 0.25 * h, a: 0.95 }; });
    if (W.on < 0 && !W.wet && !(S.air > 0) && crossing(R.x, R.y)) { if (!R.brook) { bits(R, 40, (h, h2, j) => { const side = j % 2 ? 1 : -1, lump = j % 4 < 2; return { behind: true, lump: lump && 1.5, x: R.x + side * (0.6 + 0.7 * h), y: R.y + 1.6 * (Math.random() - 0.5), z: 0.1, vx: side * (3 + (lump ? 11 : 20) * h * h2) + (S.vx || 0) * 0.35, vy: S.speed * (0.2 + 0.5 * Math.random()), vz: 3 + 11 * h2 * Math.random(), g: 40, r: lump ? 0.4 + 0.5 * h2 : 0.06 + 0.12 * h, life: 0.3 + 0.25 * h, a: 0.93 }; }, 0.08); if (R.live) snd(() => play('plop2', { gain: 0.16, rate: 1.7 })); } R.brook = t; } else if (R.brook && t - R.brook > 0.25) R.brook = 0;
    const k = W.on, m = R.marks.at(-1);
    if (k >= 0 && !W.wet && !(S.air > 0)) { const x = S.x - raftAt(S, k), y = S.y; if (!m || m.k !== k || Math.hypot(m.x - x, m.y - y) > 1.1) R.marks.push({ k, x, y, n: -(S.vx || 0) / Math.max(30, S.speed), gap: !m || m.k !== k }); if (R.marks.length > 160) R.marks.splice(0, 40); }
  }
  R.bits = R.bits.filter(b => R.d - b.at < b.life); if (R.bits.length > 900) R.bits.splice(0, R.bits.length - 900);
  return R;
}
function hear(S, R) {
  const W = S.world, near = HOLE ? clamp(1 - Math.hypot((R.x - HOLE.x) * 0.6, R.y - HOLE.y) / 150, 0, 1) : 0, riv = W.river >= 0 ? 1 : 0, lake = LAKES.some(q => R.y > Math.min(...q.u) - 20 && R.y < Math.max(...q.d) + 20) ? 1 : 0;
  R.riv = lerp(R.riv || 0, riv, Math.min(1, R.dt * 5));
  snd(() => { loopAt('brook', S.ended ? 0.1 : 0.55 * R.riv + 0.25 * lake + 1.1 * near * near, 900 + 1500 * R.riv + 2600 * near, 0.2); loopAt('waves', W.wet && !(S.down > 0) ? 0.9 : 0.8 * near * near, W.wet ? 1800 : 900, 0.1); loopAt('scrape', 0.16 * R.riv, 700, 0.25); });
}
function tell(S, R, [, k, a, b, c]) {
  const go = f => { if (R.live) snd(f); };
  if (k === 'splash') {
    const big = clamp(c / 70, 0.5, 1.2); splash(R, a, b, c, (S.vx || 0) * 0.35);
    go(() => { play('plunge1', { gain: 0.9 * big, rate: 1.05 }); play('mist', { gain: 0.6 * big, rate: 1.2, delay: 0.05 }); });
  } else if (k === 'out') { bits(R, 110, (h1, h2, j) => ({ behind: j % 4 === 0 || h2 > 0.4, lump: j % 4 === 0 && 1.3, x: a + (h1 - 0.5) * 3.2, y: b + (h2 - 0.5) * 2, z: 0.4 + 4.5 * h1 * h2, vx: (h1 - 0.5) * 14 + (S.vx || 0) * 0.6, vy: S.speed * (0.5 + 0.45 * h2), vz: 1 + 8 * h2, g: 40, r: j % 4 === 0 ? 0.45 + 0.4 * h2 : 0.06 + 0.13 * h2 * h2, life: 0.35 + 0.4 * h1, a: 0.94 }), 0.12); go(() => play('plop2', { gain: 0.4, rate: 1.3 })); }
  else if (k === 'go' && RAFTS[a].y1 - S.y < 260) { const p = clamp((RAFTS[a].x0 - 50) / 60, -0.7, 0.7), d = settles(RAFTS[a]); go(() => { play('ice', { gain: 0.28, rate: 0.55, lp: 1500, pan: p }); play('trunk1', { gain: 0.2, rate: 0.5, lp: 420, pan: p }); play('trunk2', { gain: 0.22, rate: 0.45, lp: 380, delay: d }); }); }
  else if (k === 'river') go(() => play('ice', { gain: 0.3, rate: 0.75, lp: 1700 }));
  else if (k === 'crest') go(() => play('swish', { gain: 0.3, rate: 0.62, lp: 2600 }));
  else if (k === 'land') { const hit = clamp(c / 60, 0.2, 1); bits(R, Math.round(26 + 74 * hit), (h1, h2, j) => { const w = 6.283 * h1, v = 5 + 15 * h2; return { behind: true, lump: j % 3 === 0 && 1.6, x: a + 1.3 * Math.cos(w), y: b + 0.5 + 0.9 * Math.sin(w), z: 0.1, vx: v * Math.cos(w) + (S.vx || 0) * 0.45, vy: 0.55 * v * Math.sin(w) + S.speed * 0.5, vz: 2 + 8 * hit * h2, g: 46, r: j % 3 === 0 ? 0.35 + 0.5 * h2 : 0.05 + 0.10 * h2, life: 0.28 + 0.3 * h2, a: 0.9 * (0.5 + 0.5 * hit) }; }, 0.05); go(() => { play('thud1', { gain: 0.34 * hit, rate: 0.85, lp: 900 }); play('plunge2', { gain: 0.20 * hit, rate: 1.5, lp: 2400 }); }); }
  else if (k === 'back') { burst(R, a, b); go(() => { play('plunge2', { gain: 0.7, rate: 0.95 }); play('mist', { gain: 0.5, rate: 1.1, delay: 0.05 }); }); }
  else if (k === 'hole') go(() => { play('plunge1', { gain: 1, rate: 0.7 }); play('ohh', { gain: 0.5, delay: 0.2 }); });
}

export function beneath(g, S, o, top, bottom, sx, sy, u) {
  const R = runOf(S, o), A = openPictures(PICS), M = A.M, tall = M.strip * M.p;
  if (!R.see || !SEA.it) for (let i = Math.max(0, Math.floor((top - M.y0) / M.strip)); i < M.n; i++) {
    const y = M.y0 + i * M.strip; if (y > bottom) break; const im = A.g[i], h = im && (im.height - GAP) / 2; if (!im || h < tall) continue;
    g.drawImage(im, 0, h + GAP + 2, im.width, h - 2, sx(M.x0), sy(y + 2 / M.p), (M.x1 - M.x0) * u, (h - 2) / M.p * u);
  }
  const T = live(A); if (!A.s.shore) return; const L = afloat(S, R, top, bottom);
  keep(() => { if (T) { solid(g, R, A, T, L, seenFrom(R), top, bottom, sx, sy, u); } else plain(g, A, L, top, bottom, sx, sy, u); marks(g, R, L, top, bottom, sx, sy, u); if (T) over(g, T, sx, sy, u); }, null, []);
}
const live = A => { if (!A.s.shore) return null; shoreFrom(A.s.shore.im); return sea(() => ({ lines: LINES, pits: POOLS, isles: RIMS, streams: STREAMS.map(s => s.P), hole: HOLE && HOLE.rim ? HOLE : null, inHole, shore, flow })); };

const seenFrom = R => lensOf(R.x, R.y);
const AWAY = 0.94;
export const camera = (S, o) => ({ z: 1, at: !o.live ? Math.max(0, o.at || 0) : S.started ? VIEW.ahead * ss(S.time / VIEW.ease) * (o.calm ? 1 : 1 - gliding(S.finish - o.y)) : 0 }), view = (S, o) => (o.calm && !o.live ? null : { e: 0, z: AWAY });
const LEGS = new WeakMap();
export function knees(S) {
  const to = LANDS.knees(S), want = to ? to.absorb - to.ext : 0, t = S.time || 0; let L = LEGS.get(S); if (!L || t < L.t - 0.05) LEGS.set(S, (L = { t, k: 0, v: 0 }));
  for (let d = clamp(t - L.t, 0, 0.1); d > 1e-6; d -= 1 / 120) { const h = Math.min(d, 1 / 120); L.v += (420 * (want - L.k) - 24 * L.v) * h; L.k += L.v * h; } L.t = t;
  return Math.abs(L.k) > 0.03 ? { absorb: clamp(L.k, 0, 1), ext: clamp(-L.k, 0, 1) } : null;
}
export const falls = () => [1.85, 0.95], shadow = () => 'rgba(78,98,186,.5)';
export const lookUp = () => 0;
export function seats(S, o, top, bottom) {
  const R = runOf(S, o), L = seenFrom(R); if (!live(openPictures(PICS))) return (R.see = null); return (R.see = { L, reach: reach(L, top, bottom), at: (x, y, z) => spotOn(L, x, y, z), her: spotOn(L, R.x, R.y) });
}
const FLAT = { at: (x, y, z = 0) => ({ x, y: y - z, k: 1 }) };
export function land(g, S, o, A, see, top, bottom, u) {
  const M = A.M, sx = x => x * u, sy = y => (y - top) * u, [y0, y1] = see.reach, line = see.at(50, M.y0).y, across = [sx(M.x0), sx(M.x1) - sx(M.x0)]; g.fillStyle = SNOW;
  beneath(g, S, o, top, bottom, sx, sy, u); for (let i = Math.max(0, Math.floor((y0 - M.y0) / M.strip)); i < M.n; i++) { const y = M.y0 + i * M.strip; if (y > y1) break; if (!A.g[i]) g.fillRect(across[0], sy(y), across[1], M.strip * u + 0.8); }
  if (top < line + 18) { if (top < line) g.fillRect(across[0], -2, across[1], sy(line) + 3); const f = g.createLinearGradient(0, sy(line), 0, sy(line + 18)); f.addColorStop(0, SNOW); f.addColorStop(1, SNOW + '00'); g.fillStyle = f; g.fillRect(across[0], sy(line) - 1, across[1], 18 * u + 1); }
}
const LIVE = { water: null, rivers: [], rafts: null, S: null, w: 0 }, LINES = RAFTS.map((r, k) => raftLine(r, k)), RIMS = G.isleRims || [];
const near = (r, top, bottom) => { const [a, b] = r.u ? [Math.min(...r.u), Math.max(...r.d)] : [r.y0 - 28, r.y1 + 28]; return b > top - 60 && a < bottom + 60; };
function afloat(S, R, top, bottom) {
  const L = LIVE, W = S.world;
  if (!L.water) { L.water = openWater(); L.rafts = RAFTS.map((r, k) => { const H = hull(LINES[k], 14); return { H, far: Math.max(...H.map(p => Math.hypot(...p))), mid: (r.y0 + r.y1) / 2, z: 0, vz: 0, tx: 0, wx: 0, ty: 0, wy: 0, v: 0, x: r.x0, y: 0, vx: 0, vy: 0 }; }); }
  for (let k = 0; k < RIVERS.length; k++) { const q = L.rivers[k]; if (!q) { L.rivers[k] = openRiver(k); break; } if (q.to) { ease(q, 3); break; } }
  if (L.S !== S) { L.S = S; L.w = R.w; L.water.row.fill(-1e6); if (SEA.it) SEA.it.afresh(); for (const b of L.rafts) b.z = b.vz = b.tx = b.wx = b.ty = b.wy = b.v = 0; }
  const dt = clamp(R.w - L.w, 0, 0.06); L.w = R.w; L.water.see(top, bottom + 3); makeReady((top + bottom) / 2 + 60);
  const her = { x: R.x, y: R.y, on: !W.wet && !(S.air > 0) && W.river >= 0 && !(S.down > 0), v: S.speed || 0 }, n = clamp(Math.round(dt * 60), 1, 2);
  if (dt > 0) for (let i = 0; i < n; i++) moment(S, R, L, dt / n, top, bottom, her);
  else RAFTS.forEach((r, k) => { L.rafts[k].x = raftAt(S, k, R.d); L.rafts[k].y = L.rafts[k].mid; });
  return L;
}
function pieces(L, top, bottom, f) { for (const [k, q] of L.rivers.entries()) if (q && !q.to && near(RIVERS[k], top, bottom)) for (const b of q.B) if (b.y > top - 16 && b.y < bottom + 18) for (const x of q.wind ? [b.x] : [b.x - SPAN, b.x, b.x + SPAN]) if (x > -13 - b.s.far && x < 113 + b.s.far) f(b, x, b.y); }
function solid(g, R, A, T, L, eye, top, bottom, sx, sy, u) {
  pieces(L, top, bottom, (b, x, y) => T.put(T.ices[b.s.k], x, y, b.z, b.a, b.tx, b.ty, 1, b.s.seed, b.s.blue, -1));
  for (const q of L.rivers) if (q && !q.to) for (const f of q.fall) if (f.y - f.z > top - 16 && f.y < bottom + 16) T.put(T.ices[f.s.k], f.x, f.y, f.z, f.a, f.tx, f.ty, 1 / (1 - f.z / 80), f.s.seed, f.s.blue, -1);
  RAFTS.forEach((r, k) => { if (r.y1 + 8 < top || r.y0 - 6 > bottom) return; const b = L.rafts[k]; T.put(T.rafts[k], b.x, b.mid, b.z, 0, b.tx, b.ty, 1, 0.13 + 0.061 * k, 0.04, k); });
  for (const q of T.isles) if (q.y + 24 > top && q.y - 24 < bottom) T.put(q.m, q.x, q.y, 0, 0, 0, 0, 1, 0.4, 0.02, -1);
  const M = A.M, m = g.getTransform(), y0 = top - 1, y1 = bottom + 1, x0 = Math.max(M.x0, -(m.e / m.a + sx(0)) / u - 1), x1 = Math.min(M.x1, (g.canvas.width / m.a - m.e / m.a - sx(0)) / u + 1), box = [x0, y0, x1 - x0, y1 - y0], beds = [], tall = M.strip * M.p, [r0, r1] = reach(eye, y0 - 14, y1 + 6);
  let next = null; readyTo(r1 + 110); for (let i = Math.max(0, Math.floor((r0 - M.y0) / M.strip)); i < M.n; i++) { const y = M.y0 + i * M.strip, im = A.g[i], h = im && (im.height - GAP) / 2, b = im && h >= tall && [im, h, M.p, y, M.x0, M.x1]; if (y > r1) { if (b && y < r1 + 60) next = b; break; } if (b) beds.push(b); }
  keepUp(R.now); const [gr, gg, gb] = glintAt((top + bottom) / 2); T.draw(box, eye, Math.min(8.5, u * Math.abs(m.a)), R.w + 7, beds, next, GAP, L.water, [lightAt(y0), lightAt(y1)], [gr * 1.2, gg * 1.1, gb]);
  T.box = box; onto(g, T, sx, sy, u);
}
function onto(g, T, sx, sy, u) { const b = T.box; g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(T.canvas, ...T.from, sx(b[0]), sy(b[1]), b[2] * u, b[3] * u); g.restore(); }
function over(g, T, sx, sy, u) { T.top(); onto(g, T, sx, sy, u); }
let GRAIN = null;
export const uneven = d => { let m = 0; for (let j = 0; j < d.length; j += 4) { if (d[j + 3] < 250) return 255; m += d[j + 1]; } m /= d.length / 4; let far = 0; for (let j = 1; j < d.length; j += 4) far = Math.max(far, Math.abs(d[j] - m)); return far; };
const PLAIN = 40, PIECE = { n: 18, tile: 3, of: 8, laid: 60 };
const paper = (w, h = w) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); return [c, c.getContext('2d', { willReadFrequently: true })]; };
function grain(A) {
  if (GRAIN != null) return GRAIN; const M = A.M, { n, tile, of, laid } = PIECE, w = n * M.p, W = tile * w, bits = [];
  if (!A.g.filter(im => im).length) return null;
  for (let i = 0; i < M.n && bits.length < of; i++) for (let y = 6, here = 0; here < 3 && y < M.strip - n - 6; y += 13) for (let x = 6; here < 3 && x < 94 - n; x += 17) {
    const im = A.g[i], Y = M.y0 + i * M.strip + y; let ok = !!im; for (let a = -3; ok && a <= n + 3; a += 2) for (let b = -3; ok && b <= n + 3; b += 2) ok = shore(x + a, Y + b) < -2; if (!ok || STREAMS.some(s => s.P.some(q => q[0] > x - 4 && q[0] < x + n + 4 && q[1] > Y - 4 && q[1] < Y + n + 4))) continue;
    const [c, q] = paper(w); q.drawImage(im, (x - M.x0) * M.p, y * M.p, w, w, 0, 0, w, w); const I = q.getImageData(0, 0, w, w), d = I.data; if (uneven(d) > PLAIN) continue;
    let m = 0; for (let j = 1; j < d.length; j += 4) m += d[j]; m /= d.length / 4;
    for (let j = 0; j < d.length; j += 4) { const e = d[j + 1] - m, r = Math.hypot((j / 4) % w - w / 2, Math.floor(j / 4 / w) - w / 2) / (w / 2), v = 128 + 3 * e; d[j] = d[j + 1] = d[j + 2] = v; d[j + 3] = 255 * ss((1 - r) / 0.6); }
    q.putImageData(I, 0, 0); bits.push(c); here++;
  }
  if (bits.length < 3) { if (A.g.length === M.n && A.g.every(im => im)) GRAIN = false; return null; }
  const [c, q] = paper(W); q.fillStyle = '#808080'; q.fillRect(0, 0, W, W);
  for (let k = 0; k < laid; k++) { const x = W * hash(k * 1.7), y = W * hash(k * 2.9 + 5), b = bits[k % bits.length], f = hash(k * 4.1) < 0.5 ? -1 : 1; for (const a of [-W, 0]) for (const e of [-W, 0]) { q.setTransform(f, 0, 0, 1, x + a + w / 2, y + e + w / 2); q.drawImage(b, -w / 2, -w / 2); } }
  const I = q.getImageData(0, 0, W, W), d = I.data; for (let j = 0; j < d.length; j += 4) { const e = (d[j] - 128) / 3; d[j] = e > 0 ? 255 : 40; d[j + 1] = e > 0 ? 255 : 110; d[j + 2] = e > 0 ? 255 : 160; d[j + 3] = Math.min(190, Math.abs(e) * (e > 0 ? 9 : 4.5)); }
  q.setTransform(1, 0, 0, 1, 0, 0); q.putImageData(I, 0, 0); return (GRAIN = q.createPattern(c, 'repeat'));
}
function plain(g, A, L, top, bottom, sx, sy, u) {
  const G0 = grain(A), k = u / A.M.p;
  const c = lightAt((top + bottom) / 2), tone = (a, k) => `rgb(${a.map((v, i) => Math.round(255 * Math.min(1, (v * (c[0][i] * 0.4 * k + c[1][i])) / 1.3) ** (1 / 2.2))).join()})`, white = tone([0.66, 0.75, 0.84], 1), side = tone([0.2, 0.6, 0.8], 0.4), foot = 'rgba(70,190,225,.55)';
  const one = (O, x, y, a, h, z) => { const s = Math.sin(a), q = Math.cos(a), way = (d, k) => { g.beginPath(); for (const [i, p] of O.entries()) { const X = sx(x + (p[0] * q - p[1] * s) * k), Y = sy(y + (p[0] * s + p[1] * q) * k + d); if (i) g.lineTo(X, Y); else g.moveTo(X, Y); } g.closePath(); }; g.fillStyle = foot; way(WALL + 0.6, 1.1); g.fill(); g.fillStyle = side; for (let i = 0; i < 4; i++) { way(WALL - h * i / 4 - z, 1); g.fill(); } g.fillStyle = white; way(WALL - h - z, 1); g.fill(); if (G0) { G0.setTransform(new DOMMatrix([k * q, k * s, -k * s, k * q, sx(x), sy(y + WALL - h - z)]).translate(-65, -80)); g.fillStyle = G0; g.fill(); } g.lineWidth = 0.3 * u; g.strokeStyle = 'rgba(255,255,255,.55)'; g.stroke(); };
  const brooks = ice => { for (const s of STREAMS) if (s.b > top && s.a < bottom) for (let i = 1; i < s.P.length; i++) { const [a, b, w, z] = s.P[i - 1], [d, e, , y] = s.P[i]; const r = 1.3 + 1.05 * w; if (shore(d, e) > (ice ? -r : 0.4 - r)) continue; g.strokeStyle = '#2f9fd8'; g.lineWidth = 2 * r * u; g.beginPath(); g.moveTo(sx(a), sy(b - z)); g.lineTo(sx(d), sy(e - y)); g.stroke(); } };
  g.save(); g.lineCap = g.lineJoin = 'round'; brooks(false);
  pieces(L, top, bottom, (b, x, y) => one(b.s.O, x, y, b.a, b.s.h, b.z)); for (const [x, y, O] of RIMS) if (y + 24 > top && y - 24 < bottom) one(O, x, y, 0, WALL + 0.9, 0); RAFTS.forEach((r, k) => { if (r.y1 + 8 > top && r.y0 - 6 < bottom) one(LINES[k], L.rafts[k].x, L.rafts[k].mid, 0, WALL, L.rafts[k].z); }); brooks(true); g.restore();
}
export function ready() { const A = openPictures(PICS); if (!A.s.shore) return false; shoreFrom(A.s.shore.im); RIVERS.forEach((r, k) => { ease(LIVE.rivers[k] || (LIVE.rivers[k] = openRiver(k)), 99); }); return true; }
const stir = (r, y) => (r.u ? 1 : lerp(0.2, 1, ss((y - r.y0 + 150) / 140)));
function moment(S, R, L, dt, top, bottom, her) {
  const w = L.water, W = S.world, by = [];
  RAFTS.forEach((r, k) => {
    const b = L.rafts[k], x = raftAt(S, k, R.d), v = R.dt > 0 || !S.started ? speedOf(S, k) : 0, a = clamp((v - b.v) / dt, -90, 90); b.v = v; b.x = x; b.y = b.mid; b.vx = v; if (r.y1 + 40 < top || r.y0 - 40 > bottom) return; by.push(b);
    const on = W.on === k && !(S.down > 0) ? 1 : 0; b.vz += (14 * (0.06 * Math.sin(R.w * 1.3 + k * 1.9) - b.z) - 1.8 * on) * dt; b.vz *= Math.exp(-2.4 * dt); b.z += b.vz * dt;
    b.wx += (12 * (0.006 * Math.sin(R.w * 1.1 + k) - b.tx) + 0.0028 * a - 0.10 * on * clamp((R.x - x) / 25, -1, 1)) * dt; b.wx *= Math.exp(-2.2 * dt); b.tx = clamp(b.tx + b.wx * dt, -0.03, 0.03);
    b.wy += (12 * (0.006 * Math.sin(R.w * 0.9 + 2 * k) - b.ty) - 0.10 * on * clamp((R.y - b.mid) / 25, -1, 1)) * dt; b.wy *= Math.exp(-2.2 * dt); b.ty = clamp(b.ty + b.wy * dt, -0.03, 0.03);
    if (Math.abs(v) > 0.5) { const O = LINES[k], n = O.length; for (let i = 0; i < n; i += 3) { const p = O[i], q = O[(i + 3) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = (q[1] - p[1]) / l, f = v * nx; w.poke(x + p[0] + nx * 1.2, b.mid + p[1] - (q[0] - p[0]) / l * 1.2, 2.2, clamp(f * 0.05, -0.8, 1.1) * dt * 6, f > 7 ? Math.min(0.9, (f - 7) * 0.05) * dt * 6 : f < -7 ? 0.5 * dt : 0); } }
  });
  RIVERS.forEach((r, k) => {
    const q = L.rivers[k]; if (!q || q.to || !near(r, top, bottom)) return; knock(q, dt, top - 34, bottom + 40, by, stir(r, S.y)); rock(q, dt, w, her); tumble(q, dt);
    for (const [x, y, h] of HITS) if (y > top && y < bottom) w.poke(x, y, 1.6, 0.16 * h, 0.55 * h);
    for (const b of q.B) if (b.on && b.c < 4 && b.y > top - 8 && b.y < bottom + 8) { const e = Math.abs(b.vz) + b.s.r * (Math.abs(b.wx) + Math.abs(b.wy)); if (e > 0.5) w.poke(b.x, b.y, b.s.r + 1.4, clamp(-b.vz, -4, 4) * 0.10 * dt * 8, e > 2 ? 0.02 : 0); }
    if (her.on && W.river === k && !(S.ended)) { const dry = q.B.some(b => b.her > 0.8); R.gap = dry ? 0 : 1; if (!dry) { w.poke(her.x, her.y + 0.6, 1.9, -0.9 * dt * 12, 9 * dt); } }
  });
  for (const q of R.bits) if (!q.mist && !q.fell && R.d > q.at) { const t = (q.vz + Math.sqrt(q.vz * q.vz + 2 * q.g * (q.z + WALL))) / q.g; if (R.d - q.at > t) { q.fell = 1; if (q.lump) w.poke(q.x + q.vx * t, q.y + q.vy * t, 1.0 + 0.6 * q.r, -0.22 * q.r, 0.5); } }
  if (W.wet && !(S.down > 0)) { const v = Math.max(8, S.speed || 0); const c = (S.vx || 0) / Math.hypot(S.vx || 0, v), d = v / Math.hypot(S.vx || 0, v); w.poke(R.x - 0.6 * c, R.y - 0.6 * d, 2.4, -0.10 * v * dt * 1.6, 9 * dt); w.poke(R.x + 1.7 * c, R.y + 1.7 * d, 2.1, 0.075 * v * dt * 1.6, 14 * dt); for (const q of [-1, 1]) w.poke(R.x - 1.5 * c + 1.7 * q * d, R.y - 1.5 * d - 1.7 * q * c, 1.3, 0.05 * v * dt, 9 * dt); if (L.wet !== W.wetAt) { L.wet = W.wetAt; w.poke(R.x, R.y + 0.5, 4.6, -1.6, 1); w.poke(R.x + (S.vx || 0) * 0.04, R.y + 3, 3.4, -0.6, 0.9); } }
  for (const [x, y, h] of mouths()) if (y > top - 2 && y < bottom + 2) { const a = (hash(R.w * 91 + x) - 0.5) * 3.2 * h, b = hash(R.w * 57 + y); w.poke(x + a * (0.6 + b), y - 0.6 + 4.6 * b * b, 1.2 + 0.7 * h, 0.5 * Math.sin(R.w * 21 + x) * dt * 8, 3 * dt); }
  w.go(dt);
}

function marks(g, R, L, top, bottom, sx, sy, u) { RAFTS.forEach((r, k) => { if (r.y1 + 5 > top && r.y0 - 3 < bottom) mark(g, R, k, L.rafts[k].x, -L.rafts[k].z, sx, sy, u); }); }
function mark(g, R, k, x, bob, sx, sy, u) {
  const L = R.marks.filter(m => m.k === k); if (L.length < 2) return; g.save(); g.lineCap = g.lineJoin = 'round';
  for (const [w, c, dx, dy] of [[0.62, 'rgba(112,156,196,.42)', 0, 0], [0.26, 'rgba(255,255,255,.6)', 0.24, 0.12]]) { g.lineWidth = w * u; g.strokeStyle = c; for (const side of [-0.95, 0.95]) { g.beginPath(); L.forEach((m, i) => { const X = sx(x + m.x + side + dx), Y = sy(m.y + bob + side * m.n + dy); if (m.gap || !i) g.moveTo(X, Y); else g.lineTo(X, Y); }); g.stroke(); } }
  g.restore();
}
const STREAMS = (G.streams || []).map(Q => {
  const K = [], c = [0, 0, 0, 0]; for (let i = 0; i < Q.length; i += 4) { for (let j = 0; j < 4; j++) c[j] += Q[i + j]; K.push([c[0] / 10, c[1] / 10, c[2] / 100, c[3] / 10]); }
  const P = [], at = i => K[clamp(i, 0, K.length - 1)]; for (let i = 0; i < K.length - 1; i++) { const n = Math.max(1, Math.round(Math.hypot(K[i + 1][0] - K[i][0], K[i + 1][1] - K[i][1]))); for (let q = 0; q < n; q++) { const t = q / n; P.push([0, 1, 2, 3].map(j => { const a = at(i - 1)[j], b = at(i)[j], d = at(i + 1)[j], e = at(i + 2)[j]; return 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t ** 3); })); } } P.push(K.at(-1));
  return { P, a: Math.min(...P.map(p => p[1])), b: Math.max(...P.map(p => p[1])) };
});
let MOUTHS = null; const mouths = () => MOUTHS || (MOUTHS = STREAMS.map(({ P }) => { let i = P.findIndex(([x, y], j) => j > 2 && shore(x, y) > -0.2); if (i < 0) i = P.length - 1; const [x, y, w] = P[i], [a, b] = P[i - 1], l = Math.hypot(x - a, y - b) || 1; return [x + (x - a) / l * 2.1, y + (y - b) / l * 2.1, 0.42 + 1.05 * w]; }));
const crossing = (x, y) => STREAMS.some(s => { if (y < s.a + 6 || y > s.b) return false; for (let i = 1; i < s.P.length; i++) { const [a, b] = s.P[i - 1], [c, d] = s.P[i], l = (c - a) ** 2 + (d - b) ** 2 || 1, t = clamp(((x - a) * (c - a) + (y - b) * (d - b)) / l, 0, 1); if (Math.hypot(x - a - t * (c - a), y - b - t * (d - b)) < 0.9) return true; } return false; });

export function ground(g, S, o, top, bottom, sx, sy, u) {
  const R = runOf(S, o);
  keep(() => { if (HOLE && HOLE.rim && bottom > HOLE.y - 40 && top < HOLE.y + 40) mist(g, R, sx, sy, u); flock(g, S, R, true, sx, sy, u, top, bottom); }, null, []);
}
function mist(g, R, sx, sy, u) {
  const H = HOLE, m = soft('ice'); if (!m) return; g.save(); g.beginPath(); H.rim.forEach(([x, y], i) => (i ? g.lineTo(sx(x), sy(y)) : g.moveTo(sx(x), sy(y)))); g.closePath(); g.clip();
  for (let i = 0; i < 9; i++) { const k = mod(R.w * 0.13 + i / 9, 1), a = hash(i * 2.3); g.globalAlpha = 0.10 * Math.sin(Math.PI * k); dab(g, m, sx(H.x - 13 + 18 * a + 3 * Math.sin(R.w * 0.7 + i)), sy(H.y + 19 - 26 * k), (11 + 9 * k) * u, (7 + 7 * k) * u); }
  g.restore();
}
const FLOCK = { at: G.gulls ? G.gulls.from : 1e9, v: 82, way: Math.PI * 24 / 180, birds: [[0, 0, 13], [-9, -11, 15], [-7, 12, 12], [-19, -4, 16], [-17, -22, 14], [-20, 17, 13]] };
const comeOver = r => { if (!r) return { late: 0, birds: FLOCK.birds }; const m = r() < 0.5 ? -1 : 1; return { late: r.near(20, 60), birds: FLOCK.birds.map(([a, b, z], i) => [r.near(a, 2) - (i === 5 ? 24 : 0), m * r.near(b, 2.5), r.near(z, 1.5)]) }; };
const SHADE = G.sun || [1.45, 0.80];
function picture(g, A, i, shade, q, sx, sy, u0, a = 1) {
  const B = G.gulls, s = A.s.gulls; if (!B || !s) return; const [px, py, w, h, dx, dy] = (shade ? B.shade : B.birds)[i], x = sx(q.x), y = sy(q.y), u = u0 * q.k; g.globalAlpha = a; g.drawImage(s.im, px, py, w, h, x + dx * u, y + dy * u, w / B.p * u, h / B.p * u); g.globalAlpha = 1;
}
function flock(g, S, R, shade, sx, sy, u, top, bottom) {
  const B = G.gulls; if (!B) return; const A = openPictures(PICS), see = R.see || FLAT;
  for (const [i, [x, y, way]] of B.sit.entries()) {
    if (y < top - 4 || y > bottom + 6) continue; const t = R.now * 0.55 + hash(i * 4.7) * 40, n = Math.floor(t), h = hash(n * 1.31 + i * 9.7), e = t - n, k = h < 0.42 ? 0 : h < 0.58 ? 1 : h < 0.74 ? 2 : Math.floor(e * 9) % 2 && e < 0.7 ? 3 : 4;
    picture(g, A, 13 + 5 * way + k, shade, see.at(x, y), sx, sy, u, shade ? 0.42 : 1);
  }
  if (R.fly == null) return; const e = R.d - R.fly; if (e < 0 || e > 6) return;
  for (const [i, [a, b, z0]] of R.gulls.birds.entries()) {
    const d = FLOCK.v * e, x = -22 + a + d * Math.sin(FLOCK.way) * 1.02 + 1.6 * Math.sin(e * 1.3 + i * 2), y = R.flyY + b + d * Math.cos(FLOCK.way) + 1.8 * Math.sin(e * 1.1 + i * 1.7), z = z0 + 1.2 * Math.sin(e * 1.6 + i * 2.6);
    const c = mod(e * 0.42 + hash(i * 3.3), 1), k = c > 0.62 ? 12 : Math.floor(mod(e * 3.3 * (0.94 + 0.12 * hash(i)) + hash(i * 6.1), 1) * 12);
    if (shade) picture(g, A, k, true, see.at(x + SHADE[0] * z, y + SHADE[1] * z), sx, sy, u, 0.34); else picture(g, A, k, false, see.at(x, y, z - (R.see ? heightAt(x, y) : 0)), sx, sy, u);
  }
}
function cups(g, R, sx, sy, u) {
  const [x0, y0, h] = G.mast, q = (R.see || FLAT).at(x0 - 3.4, y0 - h + 0.7), x = q.x, y = q.y, t = R.now; g.save(); g.lineWidth = 0.13 * u; g.strokeStyle = '#8b96a3';
  for (let i = 0; i < 3; i++) { const a = t * 4.6 + 0.8 * Math.sin(t * 0.6) + i * 2.0944, c = x + 1.25 * Math.cos(a), d = y - 0.45 * Math.sin(a); g.beginPath(); g.moveTo(sx(x), sy(y)); g.lineTo(sx(c), sy(d)); g.stroke(); g.fillStyle = Math.cos(a - 0.7) > 0 ? '#f2f5f7' : '#5f6b78'; g.beginPath(); g.ellipse(sx(c), sy(d), 0.42 * u, 0.36 * u, 0, 0, 7); g.fill(); }
  g.restore();
}

export function things(S, o, u, sx, sy, top, bottom) {
  const R = runOf(S, o), T = [];
  if (G.mast && top < G.mast[1] + 2) T.push({ y: G.mast[1], real: g => keep(() => cups(g, R, sx, sy, u), null, []) });
  if (R.bits.length) T.push({ x: R.x, y: R.y - 0.6, real: g => keep(() => drawBits(g, R, true, sx, sy, u, top, bottom, soft('mist')), null, []) });
  return T;
}
export function air(g, S, o, u, sx, sy, top, bottom, under = false) {
  if (under) return; const R = runOf(S, o);
  keep(() => { g.save(); if (R.see) { const q = R.see.her; g.translate(sx(q.x), sy(q.y)); g.scale(q.k, q.k); g.translate(-sx(R.x), -sy(R.y)); } drawBits(g, R, false, sx, sy, u, top, bottom, soft('mist')); g.restore(); flock(g, S, R, false, sx, sy, u, top, bottom); }, null, []);
}

export const wet = S => (!!S.world.wet && !(S.down > 0)) || LANDS.off(S);
export const bare = S => S.world.on >= 0 || S.world.river >= 0;
const ahead = S => { for (let k = 0; k < 6; k += 0.4) if (shore(S.x, S.y + k) < 0.1) return k; return 6; };
export function pool(S) { const W = S.world; if (S.down > 0) return null; const e = S.time - W.wetAt, o = S.time - W.dryAt; if (W.wet) { const k = ss(e / 0.10) * lerp(0.25, 1, ss(ahead(S) / 5)); return { z: k * (1.25 + 1.0 * Math.exp(-e * 3.4) * Math.sin(Math.min(1.57, e * 9)) + 0.07 * Math.sin(e * 7)), c: 0x1d86c4, see: 1.7, in: true }; } return o < 0.12 && W.dips ? { z: 0.3 * (1 - ss(o / 0.12)), c: 0x1d86c4, see: 1.7, in: true } : null; }
export function stance(S) { const W = S.world; if (!W.wet || S.down > 0) return null; const e = S.time - W.wetAt, k = ss(e / 0.2), a = Math.sin(S.time * 7.5); return { lift: 0, ln: clamp((S.vx || 0) / 70, -0.6, 0.6) + 0.10 * a, cast: 1, trick: { absorb: 0.3 * k * (1 - 0.5 * Math.min(1, e)), spread: k * (0.75 + 0.12 * a) } }; }
export function shown(g, u, S, draw) {
  const W = S.world;
  if (W.pit && W.sunk && S.down > 0) {
    const [t0, x0, y0] = W.sunk, e = S.time - t0; g.save();
    if (S.y >= HOLE.out) g.globalAlpha *= ss((e - PIT[1] - 0.04) / 0.08);
    else { const k = clamp(e / 1.05, 0, 1), f = k * k, z = 1 / (1 + 2.6 * f); g.globalAlpha *= 1 - ss((k - 0.42) / 0.55); g.translate((x0 - S.x + (HOLE.x - x0) * (0.75 * k)) * u, (y0 - S.y + (HOLE.y - y0) * 0.6 * k + 15 * f) * u); g.rotate(1.1 * k * k); g.scale(z, z); }
    draw(g); g.restore(); return;
  }
  const P = pool(S); if (!P) { draw(g); return; } const e = S.time - W.wetAt, low = W.wet ? ss(e / 0.16) * ss(ahead(S) / 5) : 0; g.save(); g.translate(0, (WALL * low + 0.6 * P.z) * u); draw(g); g.restore();
}
