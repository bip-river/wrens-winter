import { finaleSay } from './slalomhername.js';
import { TOP } from './slalomhill.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const copy = o => JSON.parse(JSON.stringify(o));

export const HEART_READ = { finale: { on: true, when: 'first', torches: 14, view: 0.42, hold: 10.5, line: true } };
export const HEART = copy(HEART_READ);
export const setHeart = o => { for (const k of Object.keys(o || {})) if (HEART[k]) Object.assign(HEART[k], o[k]); return HEART; };
export const resetHeart = (to = HEART_READ) => { for (const k of Object.keys(HEART)) HEART[k] = copy(to[k]); return HEART; };

const FINALES = new WeakMap();
export function heartEnd(S, firstFinish) {
  if (!HEART.finale.on || S.mode !== 'course' || S.practice || !(S.course === TOP || S.finaleForce)) return null;
  if (HEART.finale.when === 'first' && !firstFinish && !S.finaleForce) return null;
  const F = { t: 0, hold: HEART.finale.hold, torches: [], n: HEART.finale.torches };
  FINALES.set(S, F);
  return F;
}
export const finaleOf = S => FINALES.get(S) || null;
export function finaleLift(S, t) {
  const F = FINALES.get(S);
  if (!F) return 0;
  const k = clamp((t - 1.3) / 2.4, 0, 1);
  return HEART.finale.view * k * k * (3 - 2 * k);
}
function torchPath(S) {
  const top = S.finish - 230, pts = [];
  for (const q of S.gates) if (q.y > top) pts.push([q.x, q.y]);
  pts.unshift([pts.length ? pts[0][0] : 50, top]);
  pts.push([50, S.finish + 2]);
  let L = 0; const at = [0];
  for (let i = 1; i < pts.length; i++) { L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); at.push(L); }
  return { pts, at, L };
}
function along(P, s) {
  if (s <= 0) return { x: P.pts[0][0], y: P.pts[0][1] + s };
  for (let i = 1; i < P.pts.length; i++) if (P.at[i] >= s) { const k = (s - P.at[i - 1]) / ((P.at[i] - P.at[i - 1]) || 1); return { x: P.pts[i - 1][0] + (P.pts[i][0] - P.pts[i - 1][0]) * k, y: P.pts[i - 1][1] + (P.pts[i][1] - P.pts[i - 1][1]) * k }; }
  return { x: P.pts[P.pts.length - 1][0], y: P.pts[P.pts.length - 1][1] };
}
export function heartFrame(S, me, t) {
  const F = FINALES.get(S);
  if (!F) return;
  F.t = t;
  if (!F.path) F.path = torchPath(S);
  const P = F.path, v = 30, gap = 6.5, start = 1.6, k0 = P.L - 150;
  if (!F.torches.length) for (let i = 0; i < F.n; i++) {
    const a = Math.PI * 0.92 + (i + 0.5) / F.n * Math.PI * 1.16, r = 20 + (i % 3) * 4.5;
    F.torches.push({ i, s: k0 - i * gap, slot: { dx: Math.cos(a) * r, dy: Math.sin(a) * r * 0.75 }, x: 0, y: 0, at: null, flick: Math.random() * 9 });
  }
  for (const q of F.torches) {
    if (t < start) { const p = along(P, q.s); q.x = p.x; q.y = p.y; continue; }
    const s = q.s + v * (t - start);
    if (s < P.L) { const p = along(P, s); q.x = p.x + Math.sin((s + q.i * 11) / 9) * 1.2; q.y = p.y; q.at = null; continue; }
    if (q.at == null) { q.at = t; q.fx = q.x; q.fy = q.y; }
    const e = clamp((t - q.at) / 1.4, 0, 1), ee = e * e * (3 - 2 * e);
    q.x = q.fx + (me.x + q.slot.dx - q.fx) * ee; q.y = q.fy + (me.y + q.slot.dy - q.fy) * ee;
  }
}
export function heartLights(S, top, bottom) {
  const F = FINALES.get(S);
  if (!F || !F.torches.length) return [];
  const out = [];
  for (const q of F.torches) {
    if (q.y < top - 12 || q.y > bottom + 12) continue;
    const fl = 0.9 + 0.1 * Math.sin(F.t * 13 + q.flick) + 0.06 * Math.sin(F.t * 29 + q.flick * 3);
    out.push({ x: q.x, y: q.y - 1.5, r: 9.5 * fl, a: 0.82, glow: false });
    out.push({ x: q.x + 0.5, y: q.y - 3.2, r: 2.4 * fl, a: 0.95, glow: true, color: '255,176,96' });
  }
  return out;
}
export function heartThings(S, sx, sy, u, top, bottom) {
  const F = FINALES.get(S), out = [];
  if (!F || !F.torches.length) return out;
  for (const q of F.torches) {
    if (q.y < top - 6 || q.y > bottom + 6) continue;
    out.push({ y: q.y, draw: g => {
      const x = sx(q.x), y = sy(q.y);
      g.fillStyle = 'rgba(20,24,34,.85)';
      g.beginPath(); g.ellipse(x, y, 0.9 * u, 1.3 * u, 0, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(20,24,34,.75)'; g.lineWidth = Math.max(1, 0.32 * u);
      g.beginPath(); g.moveTo(x - 0.55 * u, y - 1.2 * u); g.lineTo(x - 0.55 * u, y + 2.2 * u); g.moveTo(x + 0.55 * u, y - 1.2 * u); g.lineTo(x + 0.55 * u, y + 2.2 * u); g.stroke();
      g.strokeStyle = '#4a3a28'; g.lineWidth = Math.max(1, 0.25 * u);
      g.beginPath(); g.moveTo(x + 0.6 * u, y - 0.4 * u); g.lineTo(x + 0.6 * u, y - 3 * u); g.stroke();
      const fl = 0.85 + 0.15 * Math.sin(F.t * 17 + q.flick);
      g.fillStyle = '#ffcf7a'; g.beginPath(); g.ellipse(x + 0.6 * u, y - 3.4 * u, 0.45 * u * fl, 0.8 * u * fl, 0, 0, TAU); g.fill();
      g.fillStyle = '#fff3d6'; g.beginPath(); g.arc(x + 0.6 * u, y - 3.2 * u, 0.2 * u, 0, TAU); g.fill();
    } });
  }
  return out;
}

export const finaleLine = n => finaleSay(n);
