import { creekY } from './slalomhill.js';
import { bandBot, bandTop, pondEndX } from './slalomnature.js';

const { max, min, abs } = Math, WIDE = 100;
const FOOT = { tree: 0.62, birch: 0.6, rock: 0.95, block: 1, tower: 0.9 };
export function standing(S, y0, y1, { poles = true, wet = true } = {}) {
  const L = [], put = (x, y, r) => { if (y > y0 - r && y < y1 + r) L.push([x, y, r]); };
  for (const o of S.obs) {
    if (o.y < y0 - 12 || o.y > y1 + 12) continue;
    if (o.kind === 'log') { const s = [o.x - o.half, o.y - (o.tan || 0) * o.half, o.x + o.half, o.y + (o.tan || 0) * o.half, 1.1]; s.low = true; L.push(s); }
    else put(o.x, o.y, (o.r || 2) * (FOOT[o.kind] ?? 0.62));
  }
  if (poles) for (const g of S.gates) {
    if (g.y < y0 - 20 || g.y > y1 + 20) continue;
    if (g.kind === 'single') put(g.pole, g.y, 0.7); else if (g.kind === 'closed') { put(g.x, g.y - g.h / 2, 0.7); put(g.x, g.y + g.h / 2, 0.7); }
    else for (const o of [g, g.alt, g.alt2]) if (o) { put(o.x - o.w / 2, o.y ?? g.y, 0.7); put(o.x + o.w / 2, o.y ?? g.y, 0.7); }
  }
  for (const v of (S.visits && S.visits.items) || []) {
    if (v.kind === 'hut' && v.hy > y0 - 12 && v.hy < y1 + 12) L.push([v.hx - 4, v.hy - 1, v.hx + 4, v.hy - 1, 3.4]);
    if (v.kind === 'stash') for (const t of v.trees) put(t.x, t.y, t.r * FOOT.tree);
    if (v.kind === 'cat') { put(v.x, v.y + 4, 8.5); put(v.x, v.y - 5, 7.5); }
  }
  if (wet) L.push(...water(S, y0, y1));
  return L;
}
export function water(S, y0, y1) {
  const L = [];
  for (const c of S.creeks || []) if (c.y > y0 - 30 && c.y < y1 + 30) for (let x = -10; x < WIDE + 10; x += 6) {
    if (c.bridges.some(b => x + 6 > b.x - b.half && x < b.x + b.half)) continue; const s = [x, creekY(c, x), x + 6, creekY(c, x + 6), (c.h || 2.2) / 0.72]; s.creek = c; if (max(s[1], s[3]) > y0 - 4 && min(s[1], s[3]) < y1 + 4) L.push(s);
  }
  for (const w of S.ponds || []) if (w.y1 > y0 - 8 && w.y0 < y1 + 8) for (let y = w.y0 + 3, end = w.y1 - 3; y <= end; y += max(2, (end - y) / 4 || 9)) {
    let a = -14, b = WIDE + 14; const ends = w.xa != null || w.xb != null ? pondEndX(w, y) : null; if (w.xa != null) a = ends + 3; else if (w.xb != null) b = ends - 3; if (b - a < 2) continue;
    const at = x => min(max(y, bandTop(w, 'pond', x) + 3), bandBot(w, 'pond', x) - 3), n = 4; for (let i = 0; i < n; i++) { const x = a + (b - a) * i / n, x2 = a + (b - a) * (i + 1) / n, s = [x, at(x), x2, at(x2), 3.6]; s.pond = w; L.push(s); }
  }
  return L;
}
export function shore(S, x, y, far) { for (const c of S.creeks || []) { const d = creekY(c, x) - (c.h || 2.2) - y; if (d > 0 && d < far && !c.bridges.some(b => abs(b.x - x) < b.half)) return { d, creek: c, over: 2 * (c.h || 2.2) }; } for (const w of S.ponds || []) { const d = bandTop(w, 'pond', x) - y; if (d > 0 && d < far && !(w.xa != null && x < w.xa) && !(w.xb != null && x > w.xb)) return { d, pond: w }; } return null; }
