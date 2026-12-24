export const GROUND = { light: 0.5, sparkle: 0.3, depth: 0.6, relief: 1 };
export const setGround = o => Object.assign(GROUND, o);
import { DEPTH, LOOK as DLOOK } from './slalomdepth.js';
import { job, need, pending } from './slalomwork.js';

const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const lerp = (a, b, k) => a + (b - a) * k;

export function ground(g, view, top, bottom, sx, sy, u, t, lit = null, groom = null, piste = [18, 82], marks = 0.5, mid = null, end = null) {
  const { w, h } = view, G = GROUND;
  const snow = g.createLinearGradient(0, 0, w, h);
  snow.addColorStop(0, '#fbfaf5'); snow.addColorStop(1, '#e6ecf1');
  g.fillStyle = snow; g.fillRect(0, 0, w, h);

  if (G.light > 0 && G.relief > 0) relief(g, w, top, bottom, sx, sy, u, G);
  else if (G.light > 0) {
    for (let k = Math.floor(top / 70) - 1; k <= Math.floor(bottom / 70) + 1; k++) {
      const y = k * 70 + hash(k + 0.3) * 30, tilt = (hash(k + 0.7) - 0.5) * 18, depth = 0.5 + hash(k + 0.9) * 0.5;
      const y0 = sy(y), gr = g.createLinearGradient(0, y0 - 22 * u, 0, y0 + 22 * u);
      gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.35, `rgba(255,255,255,${0.5 * G.light * depth})`);
      gr.addColorStop(0.62, `rgba(126,152,182,${0.16 * G.light * depth})`); gr.addColorStop(1, 'rgba(126,152,182,0)');
      g.save(); g.translate(w / 2, y0); g.rotate(tilt * Math.PI / 180 * 0.3); g.translate(-w / 2, -y0);
      g.fillStyle = gr; g.fillRect(-w * 0.2, y0 - 22 * u, w * 1.4, 44 * u); g.restore();
    }
  }

  const gv = groom ? [groom(top), groom((top + bottom) / 2), groom(bottom)] : [1, 1, 1];
  const all = gv.every(v => v >= 0.999), none = gv.every(v => v <= 0.001);
  const edgeAt = (y, side) => {
    const v = groom ? groom(y) : 1, half = v >= 0.5 ? 32 + (v - 0.5) * 2 * 22 : v * 2 * 32, m = mid ? mid(y) : (piste[0] + piste[1]) / 2;
    const wob = 0.8 * Math.sin(y * 0.05 + side * 2.1) + 0.4 * Math.sin(y * 0.17 + side);
    return side < 0 ? m - half * ((piste[1] - piste[0]) / 64) + wob : m + half * ((piste[1] - piste[0]) / 64) + wob;
  };
  const pisteShape = () => {
    g.beginPath();
    for (let y = top - 4; y <= bottom + 4; y += 3) { const x = edgeAt(y, -1); y === top - 4 ? g.moveTo(sx(x), sy(y)) : g.lineTo(sx(x), sy(y)); }
    for (let y = bottom + 4; y >= top - 4; y -= 3) g.lineTo(sx(edgeAt(y, 1)), sy(y));
    g.closePath();
  };
  const going = end && groom && end[1] > top - 4 && end[0] < bottom + 4;
  if (going) {
    groomed(g, w, h, top, bottom, sx, sy, u, null, [sy(end[0]), sy(end[1])]);
    g.save(); g.beginPath(); g.rect(-w, sy(end[0] + 8), w * 3, h * 3); g.clip(); natural(g, w, Math.max(top, end[0] - 4), bottom, sx, sy, u, marks); g.restore();
  } else if (!none) {
    g.save();
    if (!all) { pisteShape(); g.clip(); }
    groomed(g, w, h, top, bottom, sx, sy, u, all || !mid ? null : y => mid(y) - (piste[0] + piste[1]) / 2);
    g.restore();
  }
  if (!all && !going) {
    g.save();
    if (!none) { g.beginPath(); g.rect(-w, -h, w * 3, h * 3); pisteShape(); g.clip('evenodd'); }
    natural(g, w, top, bottom, sx, sy, u, marks);
    g.restore();
    if (!none) {
      for (const side of [-1, 1]) for (const [dx, col, lw] of [[0.35, 'rgba(120,146,176,.22)', 0.5], [-0.15, 'rgba(255,255,255,.75)', 0.32]]) {
        g.strokeStyle = col; g.lineWidth = lw * u; g.beginPath();
        for (let y = top - 4; y <= bottom + 4; y += 3) { const x = edgeAt(y, side) + side * 0.4 + dx; y === top - 4 ? g.moveTo(sx(x), sy(y)) : g.lineTo(sx(x), sy(y)); }
        g.stroke();
      }
    }
  }
  oldTracks(g, top, bottom, sx, sy, u, all ? 0 : none ? 2 : 1);
  if (G.sparkle > 0) sparkles(g, top, bottom, sx, sy, u, t, lit, G);
}

const v2 = (x, y, sd) => {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const c = (i, j) => hash(i * 12.9898 + j * 78.233 + sd * 37.719);
  return lerp(lerp(c(xi, yi), c(xi + 1, yi), sx), lerp(c(xi, yi + 1), c(xi + 1, yi + 1), sx), sy) * 2 - 1;
};
export const reliefZ = (x, y) => 3.2 * v2(x / 46 + 0.3 * v2(y / 90, x / 90, 4), y / 58, 1) + 1.4 * v2(x / 19, y / 23, 2) + 0.35 * v2(x / 7, y / 8, 3);
const CHUNK = 60, RES = 1.25, RCACHE = new Map();
const RKEEP = 96;
const rkey = (k, G) => `${k}|${G.light}|${G.relief}`;
function* paintChunk(k, G, key) {
  const W = Math.ceil(120 / RES) + 1, H = Math.ceil(CHUNK / RES) + 1;
  const cv = typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(W, H) : typeof document !== 'undefined' ? Object.assign(document.createElement('canvas'), { width: W, height: H }) : null;
  if (!cv) return;
  const cg = cv.getContext('2d'), img = cg.createImageData(W, H), d = img.data;
  const L = [-0.55, -0.83, 0.55], ln = Math.hypot(...L), lx = L[0] / ln, ly = L[1] / ln, lz = L[2] / ln, e = 0.5, A = G.light * G.relief;
  for (let j = 0; j < H; j++) {
    for (let i = 0; i < W; i++) {
      const x = -10 + (i + 0.5) * RES, y = k * CHUNK + (j + 0.5) * RES;
      const dx = (reliefZ(x + e, y) - reliefZ(x - e, y)) / (2 * e), dy = (reliefZ(x, y + e) - reliefZ(x, y - e)) / (2 * e), nl = Math.hypot(dx, dy, 1);
      const lit = (-dx * lx - dy * ly + lz) / nl - lz, o = (j * W + i) * 4;
      if (lit >= 0) { d[o] = 255; d[o + 1] = 253; d[o + 2] = 246; d[o + 3] = Math.min(255, lit * 900 * A); }
      else { d[o] = 112; d[o + 1] = 140; d[o + 2] = 176; d[o + 3] = Math.min(255, -lit * 520 * A); }
    }
    if (j % 6 === 5) yield;
  }
  cg.putImageData(img, 0, 0);
  if (RCACHE.size >= RKEEP) RCACHE.delete(RCACHE.keys().next().value);
  RCACHE.set(key, { cv, W, H });
}
export function warmRelief(y0, y1, G = GROUND) {
  if (!(G.light > 0 && G.relief > 0)) return;
  for (let k = Math.max(0, Math.floor(y0 / CHUNK)); k * CHUNK <= y1; k++) {
    const key = rkey(k, G);
    if (!RCACHE.has(key)) job('relief:' + key, () => paintChunk(k, G, key), k * CHUNK);
  }
}
function reliefChunk(k, G) {
  const key = rkey(k, G);
  let c = RCACHE.get(key);
  if (c) return c;
  if (pending('relief:' + key)) need('relief:' + key);
  else for (const _ of paintChunk(k, G, key));
  return RCACHE.get(key) || null;
}
function relief(g, w, top, bottom, sx, sy, u, G) {
  g.save(); g.imageSmoothingEnabled = true; if ('imageSmoothingQuality' in g) g.imageSmoothingQuality = 'high';
  for (let k = Math.floor((top - 4) / CHUNK); k * CHUNK <= bottom + 4; k++) {
    const c = reliefChunk(k, G);
    if (!c) break;
    const rows = CHUNK / RES;
    g.drawImage(c.cv, 0, 0, c.W, rows, sx(-10), sy(k * CHUNK), c.W * RES * u, CHUNK * u);
  }
  g.restore();
}

function groomed(g, w, h, top, bottom, sx, sy, u, shift = null, out = null) {
  const lane = 24;
  const ink = (rgb, a) => { if (!out) return `rgba(${rgb},${a})`; const q = g.createLinearGradient(0, out[0], 0, out[1]); q.addColorStop(0, `rgba(${rgb},${a})`); q.addColorStop(1, `rgba(${rgb},0)`); return q; };
  if (shift) return bentCorduroy(g, top, bottom, sx, sy, u, shift, lane);
  for (let L = 0; L * lane < 100; L++) {
    const x0 = L * lane + (hash(L) - 0.5) * 2, off = hash(L + 0.4) * 1.3;
    g.fillStyle = L % 2 ? ink('150,172,195', 0.035) : ink('255,255,255', 0.1);
    g.fillRect(sx(x0), 0, lane * u, h);
    g.strokeStyle = ink('150,172,195', 0.085); g.lineWidth = 0.2 * u;
    g.beginPath();
    for (let x = x0 + off; x < x0 + lane - 0.4; x += 1.3) { g.moveTo(sx(x), 0); g.lineTo(sx(x), h); }
    g.stroke();
    g.strokeStyle = ink('140,160,185', 0.12); g.lineWidth = 0.45 * u;
    g.beginPath(); g.moveTo(sx(x0), 0); g.lineTo(sx(x0), h); g.stroke();
  }
  for (let k = Math.floor(top / 5) - 1; k <= Math.floor(bottom / 5) + 1; k++) {
    if (hash(k * 1.7 + 0.3) > 0.3) continue;
    const x = sx(hash(k * 2.3) * 100), y = sy(k * 5 + hash(k * 3.1) * 5); if (out && y > out[0]) continue;
    const r = (0.18 + 0.2 * hash(k * 4.7)) * u;
    g.fillStyle = 'rgba(130,156,186,.28)'; g.beginPath(); g.ellipse(x + r * 0.5, y + r * 0.55, r * 1.3, r * 0.8, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(x, y, r * 1.2, r * 0.8, 0, 0, 7); g.fill();
  }
}

function bentCorduroy(g, top, bottom, sx, sy, u, shift, lane) {
  const ys = []; for (let y = top - 6; y <= bottom + 6; y += 4) ys.push(y);
  const dx = ys.map(shift);
  const line = x => { g.moveTo(sx(x + dx[0]), sy(ys[0])); for (let i = 1; i < ys.length; i++) g.lineTo(sx(x + dx[i]), sy(ys[i])); };
  for (let L = -1; L * lane < 110; L++) {
    const x0 = L * lane + (hash(L) - 0.5) * 2, off = hash(L + 0.4) * 1.3;
    g.fillStyle = L % 2 ? 'rgba(150,172,195,.035)' : 'rgba(255,255,255,.1)';
    g.beginPath(); line(x0); for (let i = ys.length - 1; i >= 0; i--) g.lineTo(sx(x0 + lane + dx[i]), sy(ys[i])); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(150,172,195,.085)'; g.lineWidth = 0.2 * u;
    g.beginPath(); for (let x = x0 + off; x < x0 + lane - 0.4; x += 1.3) line(x); g.stroke();
    g.strokeStyle = 'rgba(140,160,185,.12)'; g.lineWidth = 0.45 * u;
    g.beginPath(); line(x0); g.stroke();
  }
  for (let k = Math.floor(top / 5) - 1; k <= Math.floor(bottom / 5) + 1; k++) {
    if (hash(k * 1.7 + 0.3) > 0.3) continue;
    const y = k * 5 + hash(k * 3.1) * 5, x = sx(hash(k * 2.3) * 100 + shift(y)), Y = sy(y), r = (0.18 + 0.2 * hash(k * 4.7)) * u;
    g.fillStyle = 'rgba(130,156,186,.28)'; g.beginPath(); g.ellipse(x + r * 0.5, Y + r * 0.55, r * 1.3, r * 0.8, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(x, Y, r * 1.2, r * 0.8, 0, 0, 7); g.fill();
  }
}

const WIND = -0.28;
function natural(g, w, top, bottom, sx, sy, u, marks = 0.5) {
  for (let k = Math.floor(top / 26) - 1; k <= Math.floor(bottom / 26) + 1; k++) for (let c = 0; c < 4; c++) {
    const n = k * 7.3 + c * 1.9;
    if (hash(n) > 0.55) continue;
    const x = (c + hash(n + 0.2)) * 25, y = k * 26 + hash(n + 0.5) * 26, rx = (7 + 9 * hash(n + 0.7)) * u, ry = rx * (0.28 + 0.15 * hash(n + 0.9));
    g.save(); g.translate(sx(x), sy(y)); g.rotate(WIND + (hash(n + 0.3) - 0.5) * 0.4); g.scale(1, ry / rx);
    for (const [dy, r, rgb, a] of [[0.34, 1, '118,144,180', 0.2], [-0.3, 0.86, '255,255,255', 0.62]]) {
      const gr = g.createRadialGradient(0, dy * rx, 0, 0, dy * rx, r * rx);
      gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(0.45, `rgba(${rgb},${a * 0.52})`); gr.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = gr; g.beginPath(); g.arc(0, dy * rx, r * rx, 0, 7); g.fill();
    }
    g.restore();
  }
  if (typeof Path2D !== 'function') return;
  const lit = new Path2D(), shade = new Path2D(), cell = 5;
  for (let k = Math.floor(top / cell) - 1; k <= Math.floor(bottom / cell) + 1; k++) for (let c = 0; c < 100 / cell; c++) {
    const n = k * 31.7 + c * 3.1, cl = hash(Math.floor(k / 4) * 5.3 + Math.floor(c / 4) * 2.9);
    if (hash(n) > (0.25 + 0.55 * cl) * marks) continue;
    const x = (c + hash(n + 0.3)) * cell, y = (k + hash(n + 0.6)) * cell, l = (0.9 + 1.9 * hash(n + 0.8)) * u, a = WIND + (hash(n + 0.1) - 0.5) * 0.9, bow = (0.25 + 0.35 * hash(n + 0.4)) * u;
    const X = sx(x), Y = sy(y), dx = Math.cos(a) * l, dy = Math.sin(a) * l;
    lit.moveTo(X - dx, Y - dy); lit.quadraticCurveTo(X, Y - bow, X + dx, Y + dy);
    shade.moveTo(X - dx * 0.9, Y - dy * 0.9 + 0.3 * u); shade.quadraticCurveTo(X, Y - bow + 0.45 * u, X + dx * 0.9, Y + dy * 0.9 + 0.3 * u);
  }
  g.lineCap = 'round';
  g.strokeStyle = 'rgba(122,148,180,.15)'; g.lineWidth = 0.38 * u; g.stroke(shade);
  g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 0.16 * u; g.stroke(lit);
}

function oldTracks(g, top, bottom, sx, sy, u, wild) {
  g.strokeStyle = `rgba(150,172,193,${wild ? 0.18 : 0.13})`; g.lineWidth = 0.28 * u; g.lineCap = 'round';
  for (let k = Math.floor(top / 120) - 1; k <= Math.floor(bottom / 120) + 1; k++) {
    for (let j = 0; j < 2 + (wild ? 2 : 0); j++) {
      const n = k * 2 + j, x0 = 10 + hash(n) * 80, amp = 6 + hash(n + 0.2) * 10, per = 30 + hash(n + 0.4) * 25, ph = hash(n + 0.6) * 6.3, y0 = k * 120 + hash(n + 0.8) * 60, len = 70 + hash(n + 0.1) * 60;
      if (y0 > bottom + 4 || y0 + len < top - 4) continue;
      for (const o of [-0.7, 0.7]) {
        g.beginPath();
        for (let y = y0; y <= y0 + len; y += 2) {
          const x = x0 + amp * Math.sin((y / per) * Math.PI * 2 + ph) + o;
          if (y === y0) g.moveTo(sx(x), sy(y)); else g.lineTo(sx(x), sy(y));
        }
        g.stroke();
      }
    }
  }
}

function sparkles(g, top, bottom, sx, sy, u, t, lit, G) {
  {
    const cell = 7;
    for (let k = Math.floor(top / cell) - 1; k <= Math.floor(bottom / cell) + 1; k++) {
      for (let c = 0; c < 100 / cell; c++) {
        const n = k * 31 + c;
        if (hash(n) > G.sparkle * 0.55) continue;
        const x = (c + hash(n + 0.3)) * cell, y = (k + hash(n + 0.5)) * cell;
        const on = Math.max(0, Math.sin(t * (1.2 + hash(n + 0.7) * 1.6) + hash(n + 0.9) * 40));
        if (on < 0.6) continue;
        const seen = lit ? lit(x, y) : 1;
        if (seen < 0.05) continue;
        const a = (on - 0.6) / 0.4 * seen, r = (0.35 + hash(n + 0.1) * 0.35) * a * u, X = sx(x), Y = sy(y);
        g.strokeStyle = `rgba(255,255,255,${0.95 * a})`; g.lineWidth = 0.12 * u;
        g.beginPath(); g.moveTo(X - r * 2, Y); g.lineTo(X + r * 2, Y); g.moveTo(X, Y - r * 2); g.lineTo(X, Y + r * 2); g.stroke();
        g.fillStyle = `rgba(255,252,240,${a})`; g.beginPath(); g.arc(X, Y, r * 0.5, 0, 7); g.fill();
      }
    }
  }
}

export function tracks(g, u, trail, o, down, sx, sy, surf = null, from = null) {
  if (!trail || !trail.length) return;
  if (trail.some(p => p.glow)) {
    g.save(); g.lineCap = 'round';
    for (const [wd, a] of [[3.6, 0.13], [1.8, 0.2]]) {
      g.strokeStyle = `rgba(226,178,84,${a})`; g.lineWidth = wd * u;
      g.beginPath();
      for (let i = 1; i < trail.length; i++) {
        const p = trail[i - 1], q = trail[i];
        if (!q.glow || p.gap || q.gap) continue;
        g.moveTo(sx(p.x), sy(p.y)); g.lineTo(sx(q.x), sy(q.y));
      }
      g.stroke();
    }
    g.restore();
  }
  const G = GROUND;
  const runs = [[]];
  for (const p of trail) { if (p.gap) { if (runs[runs.length - 1].length) runs.push([]); } else runs[runs.length - 1].push(p); }
  if (!down && runs[runs.length - 1].length) runs[runs.length - 1].push({ x: o.x, y: o.y });
  const total = trail.length;
  let seen = 0;
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (const pts of runs) {
    if (pts.length < 2) { seen += pts.length; continue; }
    const dirs = pts.map((p, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
      return { nx: dy / d, ny: -dx / d, slope: dx / (dy || 1) };
    });
    const skid = pts.map((p, i) => {
      if (i === 0 || i === pts.length - 1) return 0;
      const dy = (pts[i + 1].y - pts[i - 1].y) / 2 || 1;
      return Math.max(0, Math.min(1, (Math.abs(dirs[i + 1].slope - dirs[i - 1].slope) / dy - 0.05) * 5)) * (from == null ? 1 : Math.max(0, Math.min(1, (p.y - from - 7) / 6)));
    });
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], da = dirs[i - 1], db = dirs[i];
      const age = Math.max(0.15, (seen + i) / total);
      const k = (skid[i - 1] + skid[i]) / 2, half = 1.3, on = surf ? surf(b.x, b.y) : null;
      if (on === 'powder') continue;
      if (on === 'deep') {
        g.strokeStyle = `rgba(150,172,196,${0.42 * age})`; g.lineWidth = 3.6 * u;
        g.beginPath(); g.moveTo(sx(a.x), sy(a.y)); g.lineTo(sx(b.x), sy(b.y)); g.stroke();
        g.strokeStyle = `rgba(118,142,172,${0.35 * age})`; g.lineWidth = 1.4 * u;
        g.beginPath(); g.moveTo(sx(a.x + 0.3), sy(a.y)); g.lineTo(sx(b.x + 0.3), sy(b.y)); g.stroke();
        continue;
      }
      const iceK = on === 'ice' ? 0.3 : 1;
      if (k > 0.05 && iceK === 1) {
        g.strokeStyle = `rgba(168,188,208,${0.28 * k * age})`; g.lineWidth = (half * 2 + 1.2) * u;
        g.beginPath(); g.moveTo(sx(a.x), sy(a.y)); g.lineTo(sx(b.x), sy(b.y)); g.stroke();
      }
      for (const s of [-1, 1]) {
        const ax = a.x + s * da.nx * half, ay = a.y + s * da.ny * half, bx = b.x + s * db.nx * half, by = b.y + s * db.ny * half;
        if (G.depth > 0 && iceK === 1) {
          const cut = Math.min(1.4, G.depth * (DEPTH.tracks ? DLOOK.tracks : 1)), wd = DEPTH.tracks ? 1.35 : 1;
          g.strokeStyle = `rgba(110,135,165,${Math.min(0.75, 0.45 * cut * age * (1 - k * 0.6))})`; g.lineWidth = 0.22 * u * wd;
          g.beginPath(); g.moveTo(sx(ax + 0.2 * wd), sy(ay + 0.12 * wd)); g.lineTo(sx(bx + 0.2 * wd), sy(by + 0.12 * wd)); g.stroke();
          g.strokeStyle = `rgba(255,255,255,${Math.min(1, 0.9 * cut * age)})`; g.lineWidth = 0.16 * u * wd;
          g.beginPath(); g.moveTo(sx(ax - 0.22 * wd), sy(ay - 0.1 * wd)); g.lineTo(sx(bx - 0.22 * wd), sy(by - 0.1 * wd)); g.stroke();
        }
        g.strokeStyle = `rgba(140,163,188,${(0.75 - 0.4 * k) * age * iceK})`; g.lineWidth = lerp(0.26, 0.5, k) * u * (iceK < 1 ? 0.6 : 1);
        g.beginPath(); g.moveTo(sx(ax), sy(ay)); g.lineTo(sx(bx), sy(by)); g.stroke();
      }
    }
    seen += pts.length;
  }
}
