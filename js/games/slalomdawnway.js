import { LAY as G } from './slalomdawnlay.js';

export function smoothLine(P) {
  const n = P.length, d = [], m = [0]; for (let i = 0; i < n - 1; i++) d.push((P[i + 1][0] - P[i][0]) / (P[i + 1][1] - P[i][1] || 1));
  for (let i = 1; i < n - 1; i++) { const a = d[i - 1], b = d[i], h0 = P[i][1] - P[i - 1][1], h1 = P[i + 1][1] - P[i][1]; m.push(a * b <= 0 ? 0 : (3 * (h0 + h1)) / ((2 * h1 + h0) / a + (h1 + 2 * h0) / b)); } m.push(0);
  let i = 0; return y => {
    if (y <= P[0][1]) return P[0][0]; if (y >= P[n - 1][1]) return P[n - 1][0]; while (i > 0 && P[i][1] > y) i--; while (i < n - 2 && P[i + 1][1] <= y) i++;
    const h = P[i + 1][1] - P[i][1], t = (y - P[i][1]) / h, u = t * t, w = u * t; return (2 * w - 3 * u + 1) * P[i][0] + (w - 2 * u + t) * h * m[i] + (3 * u - 2 * w) * P[i + 1][0] + (w - u) * h * m[i + 1];
  };
}
const round = [...G.herd.filter(p => p[1] < G.round[0][1]), ...G.round, ...G.herd.filter(p => p[1] > G.round.at(-1)[1])], swing = G.swing.map(g => [g[0], g[2]]);
const LINES = { herd: smoothLine(G.herd), round: smoothLine(round), open: smoothLine(G.open), lane: smoothLine(G.lane), deep: smoothLine([G.open.at(-1), ...swing, [G.home[0][0], G.home[0][2]]]), safe0: smoothLine(G.safe[0]), safe1: smoothLine(G.safe[1]), way0: smoothLine(G.way[0]), way1: smoothLine(G.way[1]) };
export const wayAlong = (name, y) => LINES[name](y);
