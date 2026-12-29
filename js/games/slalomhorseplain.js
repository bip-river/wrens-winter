import { BONES, FLAT, TALL } from './slalomhorsebody.js';

const I = Object.fromEntries(BONES.map((b, i) => [b, i])), css = (c, k) => `rgb(${c.map(v => Math.round(255 * Math.sqrt(Math.min(1, v * k)))).join(',')})`;
const FORE = [['hu', 0.13], ['ra', 0.085], ['ca', 0.048], ['ho', 0.05]], HIND = [['fe', 0.19], ['ti', 0.12], ['mt', 0.056], ['ft', 0.052]];
function limb(g, P, X, Y, k) {
  for (let i = 0; i < P.length - 1; i++) { const [ax, ay, ar] = P[i], [bx, by, br] = P[i + 1], d = Math.hypot(bx - ax, by - ay) || 1e-4, nx = (by - ay) / d, ny = -(bx - ax) / d; g.moveTo(X + (ax + nx * ar) * k, Y + (ay + ny * ar) * k); g.lineTo(X + (bx + nx * br) * k, Y + (by + ny * br) * k); g.lineTo(X + (bx - nx * br) * k, Y + (by - ny * br) * k); g.lineTo(X + (ax - nx * ar) * k, Y + (ay - ny * ar) * k); g.closePath(); }
  for (const [x, y, r] of P) { g.moveTo(X + (x + r) * k, Y + y * k); g.arc(X + x * k, Y + y * k, r * k, 0, 7); }
}
export function drawPlain(g, body, K, X, Y, k, sun = null, shade = null) {
  const N = body.now, B = body.built, z = B.S / TALL * (K.stout || 1); if (!N[2]) return; const see = sun ? (x, y, z) => [x + sun[0] * z, (y + sun[1] * z) * FLAT] : (x, y, z) => [x, y * FLAT - z], at = (i, r) => [...see(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]), r * z], part = (L, c) => { g.fillStyle = c; g.beginPath(); limb(g, L, X, Y, k); g.fill(); };
  const nose = body.nose(), hoof = (s, b) => { const f = I[s + b], e = body.at(f, B.REST[f].map((v, n) => v + B.D[f][n] / B.K[f][n])); return [...see(...e), 0.055 * z]; }, far = N[I.lra * 3 + 1] < N[I.rra * 3 + 1] ? ['l', 'r'] : ['r', 'l'], dark = shade || css(K.coat, 0.75), mid = shade || css(K.coat, 1.7), low = shade || css(K.low, 1.3), hair = shade || css(K.hair[1], 1.2);
  const legs = s => { for (const [L, h] of [[HIND, 'ft'], [FORE, 'ho']]) { const P = L.map(([b, r]) => at(I[s + b], r)); part([...P, hoof(s, h)], low); part(P.slice(0, 2), dark); } };
  legs(far[0]); part([at(I.t0, 0.05), at(I.t1, 0.07), at(I.t2, 0.08), at(I.t3, 0.07), at(I.t4, 0.04)], hair); if (!shade) legs(far[1]);
  part([at(I.pelvis, 0.25), at(I.loin, 0.27), at(I.chest, 0.27), at(I.neck, 0.2)], dark); part([at(I.neck, 0.19), at(I.neck2, 0.13), at(I.head, 0.11), [...see(...nose), 0.055 * z]], dark); if (shade) return legs(far[1]);
  const up = (i, r, dx = -0.05, dy = -0.07) => { const p = at(i, r); return [p[0] + dx * z, p[1] + dy * z, r * z]; }; part([up(I.pelvis, 0.16), up(I.loin, 0.17), up(I.chest, 0.16), up(I.neck, 0.11, -0.03, -0.05), up(I.neck2, 0.07, -0.02, -0.04)], mid); part([up(I.neck, 0.05, 0, -0.16), up(I.neck2, 0.06, 0, -0.1), up(I.head, 0.04, 0, -0.08)], hair);
}
