import { keep } from './slalompalette.js';
import { SKIER, drawSkier, skierState, skierStep } from './slalomskier.js';
import { wears } from './slalombody.js';
import { trickPose } from './slalomtricks.js';
import { tracks } from './slalomtracks.js';
import { hidesHer, isUp, opening, seenAt, sheetUp, standUp, through } from './slalomrise.js';
import { BLOCK, DRIFT, GRAN, HILL_LAYOUT as G, hillAt } from './slalomgranshill.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

const TREE = v => Math.max(0, -0.9 * v), LOG = v => clamp(-0.75 * v, 0, 7), SIDES = [-17.4, -9, 0, 9, 17.3], HOUSE = [[-38.4, 31], [-29.6, 23.4], [-6.5, 12], [-4, 9.5], [4, 0], [13.7, 0]].map(q => () => q);
const AT = G.trees.map(([, y]) => (y < G.first || y > G.first + 3 * BLOCK ? y : (y - G.first) % BLOCK)), KEY = G.trees.map(([x, , name], i) => `${name}:${x}:${Math.round(AT[i])}`);
export function hillThings(S, R, A, o, out, u, sx, sy, top, bottom) {
  const live = !o.calm, near = S.world.hill.on;
  for (const [i, [x, y, name, k]] of G.trees.entries()) {
    if (y < top - 3) continue; if (y > bottom + 46) break; const s = A.s[name]; if (!s) continue;
    if (name === 'hcabin') { out.push({ y, real: g => sheetUp(g, s, x, y, u, sx, sy, SIDES, HOUSE) }); continue; }
    if (name === 'hlog') { out.push({ y: near && o.y > y - 15 ? Math.min(y, o.y - 0.6) : y, real: g => standUp(g, s, x, y, u, sx, sy, 0, LOG, 4) }); continue; }
    const q = { im: s.im, x: s.x * k, y: s.y * k, w: s.w * k, h: s.h * k }, open = isUp() && near ? opening(R.windows || (R.windows = new Map()), KEY[i], hidesHer(q, x, y, 0, TREE, S, o), R.dt) : 0;
    out.push({ y, real: g => through(g, sx(o.x), sy(o.y - 3), 9 * u, 0.6 * open, g => { if (live) { g.translate(sx(x), sy(y)); g.transform(1, 0, 0.006 * Math.sin(R.now + x * 0.3 + AT[i] * 0.05), 1, 0, 0); g.translate(-sx(x), -sy(y)); } standUp(g, q, x, y, u, sx, sy, 0, TREE, 3); }) });
  }
  const q = S.world.hill.gran; if (q && q.y > top - 14 && q.y < bottom + 16) out.push({ y: granY(q, o) + (q.hop ? 2 : 0), real: g => gran(g, S, R, q, o, u, sx, sy) });
}
export function hillGlow(g, R, u, sx, sy, top) {
  if (top > G.house[1] + 40) return; g.save(); g.globalCompositeOperation = 'screen';
  for (const [dx, dy, r, a] of [[-9, 6, 21, 0.13], [9, 6, 21, 0.13], [8.5, 14, 13, 0.16]]) {
    const X = sx(G.house[0] + dx), Y = sy(G.house[1] + dy), f = g.createRadialGradient(X, Y, 0, X, Y, r * u), k = a * (1 + 0.05 * Math.sin(R.now * 7 + dx) + 0.04 * Math.sin(R.now * 13.7));
    f.addColorStop(0, `rgba(255,176,92,${k.toFixed(3)})`); f.addColorStop(1, 'rgba(255,150,70,0)'); g.fillStyle = f; g.fillRect(X - r * u, Y - r * u, 2 * r * u, 2 * r * u);
  }
  g.restore();
}

export const KIT = { jacket: '#1f6f78', helmet: '#b8392f' };
wears(KIT.jacket, { hair: 0xc9c6c4, hl: 0xf0ede8, hd2: 0x9b9896, ski: 0x9a6236, skil: 0xc48a52, pants: 0x5b4c42, pl: 0x77665a, pd: 0x40352e, glove: 0xd9b15a, band: 0xb8392f, gl: 0xe8cb86, wool: 1 });
export const CAST = { falls: [0.7, 0.28], a: 0.3 };
const granY = (q, o) => q.y - (o.back || 0) * q.v, granX = (q, V, o) => q.x - (o.back || 0) * V.vx;
export function granSeen(S, R) {
  const q = S.world.hill.gran; if (!q) { R.gran = null; return; } const t = S.time || 0, V = R.gran || (R.gran = { st: skierState(), trail: [], x: q.x, y: q.y, vx: 0, t, spin: null });
  const dt = t - V.t; if (dt > 0) { V.vx = lerp(V.vx, clamp((q.x - V.x) / dt, -45, 45), Math.min(1, dt * 14)); if (q.off == null) V.vx = 0; }
  Object.assign(V, { x: q.x, y: q.y, t, seen: q.off == null ? Math.min(1, (V.seen || 0) + (S.y > G.wait[1] - GRAN.sees - 60 ? 3 * Math.max(0, dt) : 0)) : 1 });
  if (S.tr && S.tr.n > (V.tricks || 0)) { V.tricks = S.tr.n; V.glad = t + 0.12; }
  if (q.hop && !V.spin) V.spin = { cur: { kind: 'spin', dir: -1, at: q.hop.t + 0.16, dur: 0.74 }, sk: null }; if (!q.hop) V.spin = null;
  if (q.off != null) skierStep({ time: t - q.off, x: q.x, y: q.y, vx: V.vx, speed: Math.max(1, q.v), down: 0, air: q.hop ? q.hop.T - (t - q.hop.t) : 0, tx: q.x, gates: [], next: 0, obs: [], started: true, gran: true }, V.st);
  if (q.over) V.st.skid = 0;
  const as = q.off == null ? 'waits' : q.hop ? 'flies' : q.over ? 'stops' : t - q.off < 1 ? 'pushes' : 'skis'; if (V.as && as !== V.as && V.st.last) V.st.rising = { P: V.st.last, at: t - q.off }; V.as = as;
  const L = V.trail, l = L[L.length - 1]; if (q.hop) { if (l && !l.gap) L.push({ gap: true, y: q.y }); } else if (q.v > 3 && (!l || l.gap || q.y - l.y > 1.1)) L.push({ x: q.x, y: q.y, land: l && l.gap ? 1 : 0 }); if (L.length > 160) L.shift();
}
export function granTracks(g, S, R, o, u, sx, sy) {
  const q = S.world.hill.gran, V = R.gran; if (!q || !V || V.trail.length < 2) return; const lay = p => { if (p.gap) return p; const [x, y] = seenAt(p.x, p.y, hillAt(p.x, p.y)); return { ...p, x, y }; }, [x, y] = seenAt(granX(q, V, o), granY(q, o), hillAt(q.x, q.y));
  tracks(g, u, V.trail.map(lay), { x, y }, !!q.hop, sx, sy);
}
function holds(S, q, V, t) {
  const h = q.hop, z = hillAt(q.x, q.y);
  if (h) { const p = clamp((t - h.t) / h.T, 0, 1); return { z: h.h * (1 - p * p), up: 4 * DRIFT.arc * p * (1 - p), lift: Math.sin(Math.PI * p), trick: trickPose({ air: h.T - (t - h.t), flight: { air: h.T }, time: t, tr: V.spin, landAt: null }) || {} }; }
  const wave = (from, long, to = q.x > 50 ? -1 : 1) => { const e = t - from, k = ss(e / 0.4) * (1 - ss((e - long) / 0.5)); return k > 0 ? { wave: k, ph: e * 9.5, to } : null; }, e = t - q.landed;
  let trick = null; if (q.off == null) trick = q.sees != null ? wave(q.sees + 0.1, 9) : null; else if (q.over) trick = wave(q.over.t + 0.4, 2.8, 1);
  else if (e < 0.42) trick = { absorb: 1.4 * ss(e / 0.05) * (1 - ss((e - 0.1) / 0.32)) }; else { const k = ss((q.y - G.lip + 17) / 14) * (q.y < G.lip ? 1 : 0); trick = k > 0 ? { absorb: 1.2 * k, load: ss((k - 0.3) / 0.7) } : V.glad != null ? wave(V.glad, 0.55) : wave(q.off - 0.3, 0.1); }
  return { z, up: 0, lift: 0, trick };
}
function gran(g, S, R, q, o, u, sx, sy) {
  const V = R.gran; if (!V) return; const t = (S.time || 0), e = q.off == null ? -1 : t - q.off, H = holds(S, q, V, t), was = { jacket: SKIER.jacket, helmet: SKIER.helmet }, k = 1.4 * SKIER.size, [X, Y, near] = seenAt(granX(q, V, o), granY(q, o), H.z + H.up), c = q.over ? t - q.over.t : null;
  Object.assign(SKIER, KIT);
  keep(() => {
    g.save(); if (V.seen < 1) g.globalAlpha *= V.seen;
    const q1 = 1 + 0.011 * (0.25 * (H.z + H.up) + (q.hop ? 1.8 * DRIFT.arc * H.lift : 0)); g.translate(sx(X), sy(Y)); g.scale(near * q1, near * q1);
    drawSkier(g, u * 1.4, { rise: 1, cast: 1, below: H.up || q.hop ? (H.up + H.z - hillAt(q.x, q.y)) / (k * q1) : 0, grown: q1, falls: CAST.falls, shadow: `rgba(104,126,196,${CAST.a})`, vx: e >= 0 ? V.vx : 0, speed: e >= 0 ? Math.max(q.v, 1) : 0, floor: 20, down: false, lift: H.lift, time: Math.max(0, e), wob: null, st: V.st, fall: null, p: 0, slid: 1, back: null, on: null, float: 1,
      idle: e < 0 ? 40 + (R.now || 0) % 1000 : null, wait: null, push: e >= 0 && e < 1 ? e : null, stop: c != null ? { t: c, T: GRAN.stop, side: 1, v0: 0, vx0: 0, k: ss((c - 0.1) / 0.65), v: Math.max(0, 1 - c / GRAN.stop) } : null, trick: H.trick, wall: null });
    g.restore();
  }, null, []);
  Object.assign(SKIER, was);
}
