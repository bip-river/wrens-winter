import { ghostOn } from './slalomtricks.js';

export function drawGhost(g, u, S, now, ask = 0) {
  const gh = ask ? { k: ask } : ghostOn(S);
  if (!gh) return;
  const [rx, ry] = (ask && S.world && S.world.tap && S.world.tap.ring) || [10, 5], X = rx * u, Y = ry * u, z = ask ? 1.7 : 1, a = 0.75 * gh.k, cyc = ((now || 0) / 700) % 1;
  g.save();
  if (ask) { g.strokeStyle = `rgba(240,248,255,${a})`; g.lineWidth = 0.42 * u; g.beginPath(); g.arc(X, Y, (z + 0.2) * u, 0, 7); g.stroke(); g.globalAlpha = 1 - cyc; g.beginPath(); g.arc(X, Y, (1 + 2.2 * cyc) * z * u + 0.3 * u, 0, 7); g.stroke(); g.globalAlpha = 1; }
  g.strokeStyle = `rgba(22,38,58,${a * (1 - cyc)})`; g.lineWidth = Math.max(1, 0.3 * u);
  g.beginPath(); g.arc(X, Y, (1 + 2.2 * cyc) * z * u, 0, 7); g.stroke();
  g.fillStyle = `rgba(22,38,58,${a})`; g.beginPath(); g.arc(X, Y, z * u, 0, 7); g.fill();
  g.restore();
}
