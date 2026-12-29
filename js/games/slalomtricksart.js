import { clamp } from '../core/util.js';
import { ghostOn } from './slalomtricks.js';

export function drawGhost(g, u, S, ask = 0) {
  if (!ask) { const q = ghostOn(S); if (q) flick(g, u, q.t, S.x > 82 || !!(S.world && S.world.leap && S.world.leap.beside)); return !!q; }
  const now = typeof performance !== 'undefined' ? performance.now() : 0;
  const [rx, ry] = (S.world && S.world.tap && S.world.tap.ring) || [10, 5], X = rx * u, Y = ry * u, z = 1.7, a = 0.75 * ask, cyc = (now / 700) % 1;
  g.save();
  g.strokeStyle = `rgba(240,248,255,${a})`; g.lineWidth = 0.42 * u; g.beginPath(); g.arc(X, Y, (z + (S.world && S.world.tap && S.world.tap.pale ? 0.75 : 0.2)) * u, 0, 7); g.stroke(); g.globalAlpha = 1 - cyc; g.beginPath(); g.arc(X, Y, (1 + 2.2 * cyc) * z * u + 0.3 * u, 0, 7); g.stroke(); g.globalAlpha = 1;
  g.strokeStyle = `rgba(22,38,58,${a * (1 - cyc)})`; g.lineWidth = Math.max(1, 0.3 * u);
  g.beginPath(); g.arc(X, Y, (1 + 2.2 * cyc) * z * u, 0, 7); g.stroke();
  const pale = !!(S.world && S.world.tap && S.world.tap.pale); g.fillStyle = pale ? `rgba(250,253,255,${Math.min(1, a * 1.25)})` : `rgba(22,38,58,${a})`; g.beginPath(); g.arc(X, Y, z * u, 0, 7); g.fill();
  g.restore();
}

const FLICK = { x: 12.5, from: 7.5, to: -4.5, rest: 0.07, dart: 0.24, gone: 0.44, r: 1.75 }, INK = '22,38,58', RIM = '244,250,255';
function flick(g, u, t, left) {
  const F = FLICK, X = (left ? -F.x : F.x) * u, r = F.r * u, e = clamp((t - F.rest) / (F.dart - F.rest), 0, 1), go = 1 - (1 - e) ** 2, Y = (F.from + (F.to - F.from) * go) * u;
  const a = clamp(t / F.rest, 0, 1) * (1 - clamp((t - F.dart - 0.05) / (F.gone - F.dart - 0.05), 0, 1)), tail = Math.min(F.from * u, Y + 9 * u * Math.sin(Math.PI * Math.min(1, 0.15 + 0.75 * e))), top = (F.to - 5.2) * u, w = 1.9 * u;
  g.save(); g.lineCap = g.lineJoin = 'round';
  const way = (k, ink) => { if (tail - Y < 0.5 * r) return; const G = g.createLinearGradient(0, Y, 0, tail); G.addColorStop(0, `rgba(${ink})`); G.addColorStop(1, `rgba(${ink.replace(/[^,]+$/, '0')})`); g.fillStyle = G; g.beginPath(); g.moveTo(X - r * k, Y); g.quadraticCurveTo(X - r * k * 0.7, (Y + tail) / 2, X, tail); g.quadraticCurveTo(X + r * k * 0.7, (Y + tail) / 2, X + r * k, Y); g.fill(); };
  way(1.3, `${RIM},${0.75 * a}`); way(0.9, `${INK},${0.78 * a}`);
  for (const [ink, wide] of [[`rgba(${RIM},${0.9 * a})`, 1.35], [`rgba(${INK},${0.85 * a})`, 0.6]]) { g.strokeStyle = ink; g.lineWidth = wide * u; g.beginPath(); g.moveTo(X - w, top + w); g.lineTo(X, top); g.lineTo(X + w, top + w); g.stroke(); }
  g.fillStyle = `rgba(${INK},${0.85 * a})`; g.strokeStyle = `rgba(${RIM},${0.95 * a})`; g.lineWidth = 0.6 * u; g.beginPath(); g.arc(X, Y, r, 0, 7); g.fill(); g.stroke();
  g.restore();
}
