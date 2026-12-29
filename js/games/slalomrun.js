import { keep } from './slalompalette.js';
import { dropPicture, takePicture } from './slalompictures.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, k) => { const n = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), A = n(a), B = n(b); return A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(','); };

export function downhill(run, fin) {
  const out = []; if (!run || !run.x) return out;
  for (let i = 0; i < run.x.length && run.y[i] <= fin; i++) if (!out.length || run.y[i] > out[out.length - 1][1] + 0.5) out.push([run.x[i], run.y[i]]);
  return out;
}
export function across(path, y) {
  let a = 0, b = path.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (path[m][1] > y) b = m; else a = m; }
  const p = path[a], q = path[b]; return p[0] + (q[0] - p[0]) * clamp((y - p[1]) / (q[1] - p[1] || 1), 0, 1);
}

const TAIL = 620, END = 0.93, N = 240;
export function drawTracks(c, v, path, mirror = false) {
  if (path.length < 8) return false;
  const W = 600, H = 900, top = v.near * H, [sx, sy] = v.ski, last = path[path.length - 1], long = Math.min(TAIL, last[1] - path[0][1]); if (long < 120) return false;
  c.width = W; c.height = Math.round(H - top);
  const raw = Array.from({ length: N + 1 }, (_, i) => (mirror ? -1 : 1) * across(path, last[1] - long * i / N)), x = raw.map((_, i) => { let s = 0; for (let k = -4; k <= 4; k++) s += raw[clamp(i + k, 0, N)]; return s / 9; });
  const mid = x.map((u, i) => { const t = i / N, d = (u - x[0]) * 0.0018 * (1 + 6.5 * t ** 1.1) * (v.sway ?? 1); return [(sx + 0.24 * Math.tanh(d / 0.24)) * W, (sy + (END - sy) * t ** 1.35) * H - top]; });
  const g = c.getContext('2d'), dusk = v.ink === 'light' ? 0.72 : 1;
  const band = (side, width, dx, dy, ink, a) => {
    const L = [], R = [];
    mid.forEach((p, i) => {
      const t = i / N, q = mid[Math.max(0, i - 1)], r = mid[Math.min(N, i + 1)], len = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1, nx = (r[1] - q[1]) / len, ny = -0.45 * (r[0] - q[0]) / len;
      const off = side * (0.009 + 0.028 * t ** 1.1) * W, cx = p[0] + off * nx + dx(t) * W, cy = p[1] + off * ny + dy(t) * W, w = width(t) * W / 2 * (0.5 + 0.5 * Math.min(1, t / 0.08));
      L.push([cx + nx * w, cy + ny * w]); R.push([cx - nx * w, cy - ny * w]);
    });
    const G = g.createLinearGradient(0, mid[0][1], 0, mid[N][1]); G.addColorStop(0, `rgba(${ink},0)`); G.addColorStop(0.03, `rgba(${ink},${a})`); G.addColorStop(0.66, `rgba(${ink},${a})`); G.addColorStop(1, `rgba(${ink},0)`);
    g.fillStyle = G; g.beginPath(); [...L, ...R.reverse()].forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill();
  };
  keep(() => {
    for (const side of [-1, 1]) {
      band(side, t => 0.003 + 0.01 * t, t => 0.004 + 0.008 * t, t => 0.001 + 0.002 * t, mix(v.snow, '#fffaf2', 0.85), 0.55);
      for (const [k, a] of [[1.7, 0.22], [1.25, 0.34], [0.85, 0.52]]) band(side, t => k * (0.0045 + 0.015 * t), () => 0, () => 0, mix(v.snow, '#232c6e', 0.5), a * dusk);
      band(side, t => 0.002 + 0.006 * t, t => -0.0012 - 0.0035 * t, () => -0.001, mix(v.snow, '#171d52', 0.68), 0.45 * dusk);
    }
  }, null, []);
  return true;
}

const COLS = 5, WIDE = 112, LEFT = -6, GAP = 8;
function column(g, x, w, h, r = Math.min(10, w / 5)) {
  g.moveTo(x + r, 0); g.arcTo(x + w, 0, x + w, h, r); g.arcTo(x + w, h, x, h, r); g.arcTo(x, h, x, 0, r); g.arcTo(x, 0, x + w, 0, r); g.closePath();
}
export function hillSize(w, h, fin) {
  const span = fin / COLS, cw = Math.floor(Math.max(8, Math.min((Math.min(w, 420) - GAP * (COLS - 1)) / COLS, h * WIDE / span))), ch = Math.round(cw * span / WIDE);
  return { cw, ch, w: cw * COLS + GAP * (COLS - 1), h: ch };
}
export async function drawHill(c, v, path, fin, size, { mirror = false, still = () => true } = {}) {
  const { cw, ch } = size, q = Math.min(3, window.devicePixelRatio || 1), P = v.pics, s = cw / WIDE, span = fin / COLS, at = i => i * (cw + GAP);
  const paper = (n = document.createElement('canvas')) => { n.width = Math.round(size.w * q); n.height = Math.round(ch * q); const g = n.getContext('2d'); g.imageSmoothingQuality = 'high'; g.scale(q, q); g.beginPath(); for (let i = 0; i < COLS; i++) column(g, at(i), cw, ch); g.clip(); return [n, g]; };
  const [off, g] = paper(); keep(() => { g.fillStyle = v.under || v.snow; g.fillRect(0, 0, size.w, ch); }, null, []);
  const each = (y, h, draw) => {
    for (let i = Math.max(0, Math.floor(y / span)); i < COLS && i * span < y + h; i++) { g.save(); g.beginPath(); g.rect(at(i), 0, cw, ch); g.clip(); if (mirror) { g.translate(2 * at(i) + cw, 0); g.scale(-1, 1); } keep(() => draw(at(i) - LEFT * s, (y - i * span) * s, i * span), null, []); g.restore(); }
  };
  const px = (i, x) => at(i) + (clamp(mirror ? 100 - x : x, LEFT + 2, LEFT + WIDE - 2) - LEFT) * s;
  const [, out] = paper(c); c.style.width = size.w + 'px'; c.style.height = ch + 'px';
  const show = () => keep(() => {
    out.drawImage(off, 0, 0, size.w, ch); if (v.tint) { out.globalCompositeOperation = 'multiply'; out.fillStyle = v.tint; out.fillRect(0, 0, size.w, ch); out.globalCompositeOperation = 'source-over'; }
    out.fillStyle = 'rgba(16,26,52,.14)'; out.fillRect(0, 0, size.w, ch);
    out.lineJoin = out.lineCap = 'round';
    for (let i = 0; path.length > 1 && i < COLS; i++) {
      const a = Math.max(path[0][1], i * span), b = Math.min(path[path.length - 1][1], (i + 1) * span); if (b <= a) continue;
      out.save(); out.beginPath(); out.rect(at(i), 0, cw, ch); out.clip();
      out.beginPath(); for (let y = a; ; y = Math.min(b, y + 2.5)) { if (y === a) out.moveTo(px(i, across(path, y)), (y - i * span) * s); else out.lineTo(px(i, across(path, y)), (y - i * span) * s); if (y >= b) break; }
      out.strokeStyle = 'rgba(40,18,0,.82)'; out.lineWidth = 5.4; out.stroke(); out.strokeStyle = '#ffb80c'; out.lineWidth = 3; out.stroke(); out.restore();
    }
    if (path.length > 1) {
      const [x0, y0] = path[0], i0 = Math.min(COLS - 1, Math.floor(y0 / span)); out.beginPath(); out.arc(px(i0, x0), Math.max(5, (y0 - i0 * span) * s), 3.6, 0, 7); out.fillStyle = '#fff'; out.fill(); out.lineWidth = 1.6; out.strokeStyle = 'rgba(40,18,0,.85)'; out.stroke();
      const [x1, y1] = path[path.length - 1], i1 = Math.min(COLS - 1, Math.floor(y1 / span)), k = 3.4, fx = px(i1, x1) - 1.5 * k, fy = Math.min(ch - 2 * k - 2, (y1 - i1 * span) * s - k);
      for (let a = 0; a < 3; a++) for (let b = 0; b < 2; b++) { out.fillStyle = (a + b) % 2 ? '#fff' : '#1c1308'; out.fillRect(fx + a * k, fy + b * k, k, k); }
    }
  }, null, []);
  show();
  let whole = true;
  const take = async f => { try { return await takePicture(P, f); } catch { whole = false; return null; } };
  for (let i = 0; i < P.g.length && P.y0 + i * P.strip < fin; i++) {
    const y = P.y0 + i * P.strip; if (y + P.strip < 0) continue;
    const im = await take(P.g[i]); if (!still()) { dropPicture(im); return false; } if (!im) continue;
    each(y, P.strip, (ox, top) => g.drawImage(im, (LEFT - P.x0) * P.p, 0, WIDE * P.p, P.strip * P.p, ox + LEFT * s, top, WIDE * s, P.strip * s + 0.6));
    dropPicture(im); if (i % 4 === 3) show();
  }
  for (const pts of v.isles ? v.isles(path) : []) {
    const ys = pts.map(p => p[1]), y = Math.min(...ys), h = Math.max(...ys) - y;
    each(y, h, (ox, top, from) => { g.beginPath(); pts.forEach(([x, py], i) => (i ? g.lineTo(ox + x * s, (py - from) * s) : g.moveTo(ox + x * s, (py - from) * s))); g.closePath(); g.fillStyle = '#e4edf6'; g.fill(); g.strokeStyle = '#93bcd6'; g.lineWidth = 1.2; g.stroke(); });
  }
  const spr = new Map();
  for (const t of [...(v.trees || [])].sort((a, b) => a[1] - b[1])) {
    const [x, y, kind, k] = t, name = typeof kind === 'number' ? 't' + kind : kind, slim = typeof kind === 'number' ? t[4] ?? 1 : 1;
    const e = (P.spr || []).find(q => q[0] === name); if (!e || !e[4] || y < 0 || y > fin + 30) continue;
    const [, file, dx, dy, w, h] = e; if (!spr.has(name)) spr.set(name, await take(file)); if (!still()) break;
    const im = spr.get(name); if (im) each(y + dy * k, h * k, (ox, top) => g.drawImage(im, ox + (x + dx * k * slim) * s, top, w * k * slim * s, h * k * s));
  }
  for (const im of spr.values()) dropPicture(im);
  if (still()) show();
  off.width = off.height = 1;
  return whole && still();
}
