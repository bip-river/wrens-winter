import { LOOK as DLOOK } from './slalomdepth.js';
import { stopAt } from './slalomlife.js';

const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, k) => a + (b - a) * k, ss = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
export const TRACK = { half: 1.3, wide: 0.42, load: 0.62, bank: 1.15, depth: 0.6 };

const POINT = { in: 6, out: 3 };
function shapeOf(pts, from, ends = []) {
  const n = pts.length, P = pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
    return { x: p.x, y: p.y, nx: dy / d, ny: -dx / d, a: Math.atan2(dx, dy), slope: dx / (dy || 1), h: i === n - 1 ? 0.5 : hash(p.x * 3.1 + p.y * 7.7), h2: i === n - 1 ? 0.5 : hash(p.x * 9.3 + p.y * 2.3), land: p.land || 0, scrape: p.scrape || 0 };
  });
  const bend = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], d = Math.hypot(b.x - a.x, b.y - a.y) || 1; return (b.a - a.a) / d; });
  P.forEach((p, i) => {
    let s = 0, w = 0; for (let j = -3; j <= 3; j++) if (bend[i + j] != null) { const q = 4 - Math.abs(j); s += bend[i + j] * q; w += q; }
    p.turn = s / w; const near = from == null ? 1 : clamp((p.y - from - 7) / 6, 0, 1), first = from == null ? 1 : ss((p.y - from + 1) / 13);
    const dy = i && i < n - 1 ? (pts[i + 1].y - pts[i - 1].y) / 2 || 1 : 0;
    p.skid = dy ? clamp((Math.abs(P[i + 1].slope - P[i - 1].slope) / dy - 0.05) * 5, 0, 1) * near : 0;
    p.load = clamp(Math.abs(p.turn) * 22 - 0.12, 0, 1) * near * (1 - p.scrape); p.first = lerp(0.5, 1, first) * (1 - p.scrape); p.skid *= 1 - p.scrape;
  });
  for (const k of ['skid', 'load']) { const v = P.map(p => p[k]); P.forEach((p, i) => { p[k] = (v[Math.max(0, i - 1)] + 2 * v[i] + v[Math.min(n - 1, i + 1)]) / 4; }); }
  let d = 0; const far = P.map((p, i) => (d += i ? Math.hypot(p.x - P[i - 1].x, p.y - P[i - 1].y) : 0));
  P.forEach((p, i) => { p.k = (ends[0] ? ss(far[i] / POINT.in) : 1) * (ends[1] ? ss((d - far[i]) / POINT.out) : 1); p.first *= p.k; p.load *= p.k; p.skid *= p.k * p.k; });
  return P;
}
function band(g, P, sx, sy, a, b, side) {
  g.beginPath(); const back = [];
  for (let i = a; i <= b; i++) { const p = P[i], [l, r] = side(p, i); g[i > a ? 'lineTo' : 'moveTo'](sx(p.x + p.nx * l), sy(p.y + p.ny * l)); back.push([p.x + p.nx * r, p.y + p.ny * r]); }
  for (let i = back.length - 1; i >= 0; i--) g.lineTo(sx(back[i][0]), sy(back[i][1]));
  g.closePath(); g.fill();
}
function aged(g, sy, y0, y1, rgb, a, a0, a1) {
  const c = k => `rgba(${rgb},${(a * k).toFixed(3)})`, G = g.createLinearGradient && y1 > y0 ? g.createLinearGradient(0, sy(y0), 0, sy(y1)) : null;
  if (!G) return c((a0 + a1) / 2); G.addColorStop(0, c(a0)); G.addColorStop(1, c(a1)); return G;
}
function hollow(g, u, X, Y, k, a, seed) {
  const R = (2.5 + 1.5 * k) * u, blob = (rx, ry, x, y, rough, s) => { g.beginPath(); for (let i = 0; i <= 26; i++) { const t = i / 26 * 6.2832, q = 1 + rough * (hash(seed + s + (i % 26) * 1.7) - 0.5); g[i ? 'lineTo' : 'moveTo'](X + x + Math.cos(t) * rx * q, Y + y + Math.sin(t) * ry * q); } g.closePath(); g.fill(); };
  g.fillStyle = `rgba(255,255,255,${0.8 * a})`; blob(R * 1.18, R * 0.98, 0.1 * u, 0.12 * u, 0.36, 3);
  g.fillStyle = `rgba(150,170,204,${0.5 * a})`; blob(R * 0.96, R * 0.76, 0, 0, 0.2, 5);
  g.fillStyle = `rgba(104,128,172,${0.42 * a})`; blob(R * 0.74, R * 0.5, -0.16 * R, -0.13 * R, 0.24, 9);
  g.fillStyle = `rgba(236,242,252,${0.6 * a})`; blob(R * 0.56, R * 0.3, 0.2 * R, 0.3 * R, 0.3, 13);
  for (let i = 0; i < 9 + 12 * k; i++) {
    const t = hash(seed + i * 3.3) * 6.2832, d = R * (1.15 + (0.7 + 0.8 * k) * hash(seed + i * 5.1) ** 1.4), x = X + Math.cos(t) * d, y = Y + Math.sin(t) * d * 0.8 + 0.25 * d, r = (0.12 + 0.26 * hash(seed + i * 7.7)) * u;
    g.fillStyle = `rgba(120,142,180,${0.42 * a})`; g.beginPath(); g.ellipse(x + r * 0.5, y + r * 0.45, r * 1.15, r * 0.85, 0, 0, 7); g.fill();
    g.fillStyle = `rgba(255,255,255,${0.95 * a})`; g.beginPath(); g.ellipse(x, y, r, r * 0.8, 0, 0, 7); g.fill();
  }
}

export function tracks(g, u, trail, o, down, sx, sy, surf = null, from = null) {
  if (!trail || !trail.length) return;
  if (trail.some(p => p.glow)) {
    g.save(); g.lineCap = 'round';
    for (const [wd, a] of [[3.6, 0.13], [1.8, 0.2]]) {
      g.strokeStyle = `rgba(226,178,84,${a})`; g.lineWidth = wd * u; g.beginPath();
      for (let i = 1; i < trail.length; i++) { const p = trail[i - 1], q = trail[i]; if (!q.glow || p.gap || q.gap) continue; g.moveTo(sx(p.x), sy(p.y)); g.lineTo(sx(q.x), sy(q.y)); }
      g.stroke();
    }
    g.restore();
  }
  const runs = [[]], ends = [[]];
  for (const p of trail) { const i = runs.length - 1; if (!p.gap) runs[i].push(p); else { if (runs[i].length) { ends[i][1] = !!p.fall; runs.push([]); ends.push([]); } if (p.fall) ends[runs.length - 1][0] = true; } }
  const own = o.stop && o.stop.own, st = o.stop && !o.stop.stand && !down && !own ? o.stop : null, last = runs[runs.length - 1];
  if (st && last.length) { const at = stopAt(st, st.t), X = o.x + st.dx - at.x, Y = o.y + st.dy - at.y; for (let i = 0; i < 26 && st.T * i / 26 < st.t - 0.01; i++) { const p = stopAt(st, st.T * i / 26); if (Y + p.y > last[last.length - 1].y + 0.4) last.push({ x: X + p.x, y: Y + p.y, scrape: p.k }); } last.push({ x: X + at.x, y: Y + at.y, scrape: at.k }); }
  else if (own && last.length) { if (own.way) for (const p of own.way) if (p.y > last[last.length - 1].y + 0.4) last.push(p); }
  else if (!down && last.length) { while (last.length && last[last.length - 1].y > o.y - 0.4) last.pop(); last.push({ x: o.x, y: o.y }); }
  const total = trail.length, T = TRACK, cut = Math.min(1.4, T.depth * DLOOK.tracks); let seen = 0;
  g.save(); g.lineCap = 'butt'; g.lineJoin = 'round';
  for (const [r, pts] of runs.entries()) {
    const n = pts.length, age = i => clamp((seen + i) / total, 0.15, 1);
    if (n > 1) {
      const P = shapeOf(pts, from, ends[r]), kind = P.map(p => (surf ? surf(p.x, p.y) : null));
      for (let a = 0; a < n - 1;) {
        const on = kind[a + 1]; let b = a + 1; while (b < n - 1 && kind[b + 1] === on) b++;
        const ink = (rgb, k) => aged(g, sy, P[a].y, P[b].y, rgb, k, age(a), age(b)), lay = side => band(g, P, sx, sy, a, b, side);
        if (on === 'powder') {  }
        else if (on === 'deep') {
          g.fillStyle = ink('255,255,255', 0.6); lay(p => [(-1.7 - 0.7 * p.h) * p.k, (2.2 + 0.7 * p.h2) * p.k]);
          g.fillStyle = ink('150,172,200', 0.62); lay(p => [(-1.45 - 0.35 * p.h) * p.k, (1.75 + 0.35 * p.h2) * p.k]);
          g.fillStyle = ink('108,132,170', 0.45); lay(p => [(-1.45 - 0.35 * p.h) * p.k, (0.1 + 0.5 * p.h2) * p.k]);
        } else if (on === 'ice') {
          for (const s of [-1, 1]) { g.fillStyle = ink('140,163,188', 0.3); lay(p => { const w = (0.1 + 0.16 * p.load + 0.1 * p.skid) / 2 * p.k; return [s * T.half - w, s * T.half + w]; }); }
        } else tracked(g, u, P, a, b, ink, lay, cut, sx, sy, age);
        a = b;
      }
      if (P[0].land && kind[0] !== 'ice') hollow(g, u, sx(P[0].x), sy(P[0].y), P[0].land, age(0), P[0].x * 3 + P[0].y);
    }
    seen += n;
  }
  g.restore();
}
function tracked(g, u, P, a, b, ink, lay, cut, sx, sy, age) {
  const T = TRACK, some = k => { for (let i = a; i <= b; i++) if (P[i][k] > 0.04) return true; return false; };
  if (some('skid')) {
    const w = p => (T.half + 0.75 + 0.35 * p.h) * ss(p.skid * 2.6);
    g.fillStyle = ink('255,255,255', 0.5); lay(p => [-w(p) * 1.12, w(p) * 1.12 + 0.2 * p.h2 * ss(p.skid * 2.6)]);
    g.fillStyle = ink('158,180,208', 0.4); lay(p => [-w(p), w(p)]);
  }
  if (some('scrape')) {
    const w = p => T.half + (3.1 - T.half) * p.scrape, on = p => Math.min(1, p.scrape * 3);
    for (const [k, r, c, al] of [[1.1, 1.3, '255,255,255', 0.3], [1, 0.9, '255,255,255', 0.34], [0.9, 0.7, '170,190,219', 0.26], [0.74, 0.6, '160,182,214', 0.24]]) { g.fillStyle = ink(c, al); lay(p => [-(w(p) * k + r * (p.h - 0.5)) * on(p), (w(p) * k + r * (p.h2 - 0.5)) * on(p)]); }
    for (let i = 0; i < 11; i++) { const q = (i - 5) / 5.6 + 0.12 * (hash(i * 3.7) - 0.5), r = 0.03 + 0.07 * hash(i * 5.3); g.fillStyle = ink(i % 3 ? '255,255,255' : '118,142,184', 0.34); lay(p => { const m = q * w(p) * on(p) + 0.12 * (p.h - 0.5), z = r * p.scrape * (0.3 + 1.2 * p.h2); return [m - z, m + z]; }); }
    for (let i = a; i <= b; i++) for (const sd of [-1, 1]) for (let j = 0; j < 3; j++) {
      const p = P[i], h = hash(p.x * 5.1 + p.y * 3.3 + j * 7.7 + sd), h2 = hash(p.x * 2.3 + p.y * 9.1 + j * 4.9 - sd); if (p.scrape < 0.3 || h > 0.75) continue;
      const d = sd * (w(p) + 0.9 * h2 - 0.25), x = sx(p.x + p.nx * d), y = sy(p.y + p.ny * d + h), r = (0.1 + 0.26 * h2 * h2) * u;
      g.fillStyle = 'rgba(118,142,184,.34)'; g.beginPath(); g.ellipse(x + r * 0.5, y + r * 0.45, r * 1.15, r * 0.85, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.ellipse(x, y, r, r * 0.8, 0, 0, 7); g.fill();
    }
  }
  for (const s of [-1, 1]) {
    const big = p => (Math.sign(p.turn) === -s ? 1 : 0.42), out = p => -Math.sign(p.turn) || s, half = p => (T.wide * (0.86 + 0.28 * p.h) * p.first + T.load * p.load * big(p) + 0.3 * p.skid) / 2, m = p => s * T.half * (1 + 0.1 * p.load);
    if (some('load')) {
      const wide = p => T.bank * p.load * big(p) * (0.35 + 1.0 * p.h2), bank = (d, k) => p => { const o1 = out(p), e = m(p) + o1 * (half(p) - 0.05); return [e + d, e + o1 * wide(p) * k + d]; };
      g.fillStyle = ink('118,142,184', 0.3); lay(bank(0.24, 1.12));
      g.fillStyle = ink('255,255,255', 0.92); lay(bank(0, 1));
      for (let i = a; i < b; i++) { const p = P[i], w = wide(p); if (w < 0.3 || p.h > 0.62) continue; const o1 = out(p), d = m(p) + o1 * (half(p) + w + 0.9 * p.h * p.load + 0.1), x = sx(p.x + p.nx * d), y = sy(p.y + p.ny * d), r = (0.1 + 0.2 * p.h2) * u, k = age(i); g.fillStyle = `rgba(118,142,184,${0.38 * k})`; g.beginPath(); g.arc(x + r * 0.5, y + r * 0.5, r, 0, 7); g.fill(); g.fillStyle = `rgba(255,255,255,${0.9 * k})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    }
    const f = p => p.first;
    g.fillStyle = ink('255,255,255', 0.78 * cut); lay(p => [m(p) - half(p) - 0.15 * f(p), m(p) + half(p) + (0.2 + 0.1 * p.h2) * f(p)]);
    g.fillStyle = ink('146,168,200', 0.8 * cut); lay(p => [m(p) - half(p), m(p) + half(p)]);
    g.fillStyle = ink('92,118,160', 0.55 * cut); lay(p => [m(p) - half(p), m(p) - half(p) + Math.min(0.3, half(p) * 0.9)]);
  }
}
