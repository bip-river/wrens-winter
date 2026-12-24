import { edgeAt, powderAt } from './slalomfloat.js';
import { job } from './slalomwork.js';

const hash = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), mix = (a, b, t) => a + (b - a) * t, ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const canvas = (w, h) => (typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }));
const blind = () => typeof OffscreenCanvas !== 'function' && typeof document === 'undefined';
const made = new Map();
const once = (k, f) => { let v = made.get(k); if (!v) made.set(k, v = f()); return v; };

const TALL = 170, PX = 2.4;
const lattice = (x, y, nx, ny, s) => {
  const i = Math.floor(x), j = Math.floor(y), u = ss(x - i), v = ss(y - j), at = (a, b) => hash(((a % nx) + nx) % nx * 17.3 + ((b % ny) + ny) % ny * 5.71 + s);
  return mix(mix(at(i, j), at(i + 1, j), u), mix(at(i, j + 1), at(i + 1, j + 1), u), v);
};
const light = (nx, ny) => (nx * -0.52 + ny * -0.62 + 0.86) / Math.sqrt(nx * nx + ny * ny + 1) / 0.86;
const FLAT = [245, 249, 253], SUN = [255, 254, 249], BLUE = [170, 198, 234];
const snowAt = (d, o, k, a = 255) => { const T = k > 0 ? SUN : BLUE, m = k > 0 ? Math.min(1, k * 2.4) : Math.min(1, -k) ** 0.9; for (let c = 0; c < 3; c++) d[o + c] = mix(FLAT[c], T[c], m); d[o + 3] = a; };
function* paintField(out) {
  const W = Math.round(100 * PX), H = Math.round(TALL * PX), h = new Float32Array(W * H);
  for (let j = 0; j < H; j++) {
    for (let i = 0; i < W; i++) {
      const x = i / W, y = j / H;
      const qx = x + 0.11 * (lattice(x * 3, y * 6, 3, 6, 7) - 0.5), qy = y + 0.06 * (lattice(x * 4, y * 5, 4, 5, 23) - 0.5);
      h[j * W + i] = lattice(qx * 3, qy * 8, 3, 8, 1) * 8 + lattice(qx * 6, qy * 17, 6, 17, 40) * 2.1 + lattice(qx * 13, qy * 31, 13, 31, 90) * 0.4;
    }
    if (j % 24 === 23) yield;
  }
  const c = canvas(W, H), g = c.getContext('2d'), im = g.createImageData(W, H);
  for (let j = 0; j < H; j++) {
    for (let i = 0; i < W; i++) {
      const nx = (h[j * W + (i + W - 1) % W] - h[j * W + (i + 1) % W]) * PX / 2, ny = (h[((j + H - 1) % H) * W + i] - h[((j + 1) % H) * W + i]) * PX / 2, q = light(nx, ny) - 1;
      snowAt(im.data, (j * W + i) * 4, q > 0 ? q * 1.2 : Math.max(-0.72, q * 1.25));
    }
    if (j % 60 === 59) yield;
  }
  g.putImageData(im, 0, 0);
  out.c = c;
}
const field = () => once('field', () => { const o = {}; for (const _ of paintField(o)); return o.c; });
export function warmPowder(S, bottom) {
  if (blind()) return;
  const w = (S.powders || []).find(q => q.y1 > bottom - 80);
  if (!w) return;
  if (!made.has('field')) { job('powder field', function* () { const o = {}; yield* paintField(o); made.set('field', o.c); }, w.y0); job('powder puffs', () => { puffs(); }, w.y0 + 1); }
  if (!made.has('ghost3') && S.obs.some(o => o.ghost)) for (let v = 0; v < 4; v++) job(`powder ghost ${v}`, () => { ghostPic(v); }, w.y0 + 2 + v);
}

export function drawPowder(g, u, S, sx, sy, top, bottom, X0, X1) {
  if (typeof DOMMatrix === 'undefined') return;
  for (const w of S.powders || []) {
    if (w.y1 + 12 < top || w.y0 - 12 > bottom) continue;
    const a = Math.floor(X0 / u) - 2, b = Math.ceil(X1 / u) + 2, hasTop = w.y0 + 8 > top, hasEnd = w.y1 - 8 < bottom;
    const edge = (t, d = 0, back = false) => { for (let i = 0, n = Math.ceil((b - a) / 1.2); i <= n; i++) { const x = back ? b - (b - a) * i / n : a + (b - a) * i / n; g.lineTo(sx(x), sy(edgeAt(w, x, t) + d)); } };
    const line = (t, d, c, wd) => { g.strokeStyle = c; g.lineWidth = wd * u; g.beginPath(); edge(t, d); g.stroke(); };
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    if (hasEnd) for (const [d, wd, al] of [[1.2, 7.5, 0.05], [1, 5.6, 0.07], [0.8, 3.8, 0.1], [0.5, 2.2, 0.16], [0.2, 1, 0.24]]) line(false, d, `rgba(82,116,164,${al})`, wd);
    if (hasTop) for (const [d, wd, al] of [[-0.2, 2.6, 0.06], [-0.1, 1.3, 0.12]]) line(true, d, `rgba(96,130,174,${al})`, wd);
    g.beginPath();
    if (hasTop) edge(true); else { g.moveTo(sx(a), sy(top - 2)); g.lineTo(sx(b), sy(top - 2)); }
    if (hasEnd) edge(false, 0, true); else { g.lineTo(sx(b), sy(bottom + 2)); g.lineTo(sx(a), sy(bottom + 2)); }
    g.closePath();
    const F = field(), pat = g.createPattern(F, 'repeat');
    pat.setTransform(new DOMMatrix().translate(sx(0), sy(w.y0)).scale(100 * u / F.width, TALL * u / F.height));
    g.fillStyle = pat; g.fill();
    if (hasTop || hasEnd) {
      g.clip();
      if (hasTop) for (const [d, wd, al] of [[2.2, 5, 0.3], [1.2, 2.6, 0.55], [0.35, 0.9, 1]]) line(true, d, `rgba(255,255,255,${al})`, wd);
      if (hasEnd) { for (const [d, wd, al] of [[-0.2, 6.4, 0.09], [0, 4.2, 0.13], [0, 2.4, 0.17], [0, 1, 0.2]]) line(false, d, `rgba(104,142,194,${al})`, wd); line(false, -3.9, 'rgba(255,255,255,.5)', 1.6); }
    }
    g.restore();
  }
}

export function drawTrench(g, u, S, trail, o, sx, sy, top) {
  if (!S.powders || !S.powders.length || !trail) return;
  const runs = []; let run = null;
  for (const p of trail) { if (p.gap || p.f == null) { run = null; continue; } if (!run) runs.push(run = []); run.push(p); }
  if (run && !(S.down > 0) && !(S.air > 0) && powderAt(S)) run.push({ x: o.x, y: o.y, f: S.float || 0 });
  for (const R of runs) {
    if (R.length < 3 || R[R.length - 1].y < top - 4) continue;
    const n = R.length, N = R.map((p, i) => { const a = R[Math.max(0, i - 2)], b = R[Math.min(n - 1, i + 2)], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1; return [dy / d, -dx / d]; });
    const half = R.map((p, i) => (2.5 - 0.75 * p.f) * Math.min(1, (i + 1) / 4) * Math.min(1, (n - i + 1) / 3));
    const at = (i, k, e = 0) => [sx(R[i].x + N[i][0] * (half[i] * k + e)), sy(R[i].y + N[i][1] * (half[i] * k + e))];
    const strip = (k0, e0, k1, e1, fill) => { g.fillStyle = fill; g.beginPath(); for (let i = 0; i < n; i++) g.lineTo(...at(i, k0, e0)); for (let i = n - 1; i >= 0; i--) g.lineTo(...at(i, k1, e1)); g.closePath(); g.fill(); };
    const line = (k, e, c, w) => { g.strokeStyle = c; g.lineWidth = w * u; g.beginPath(); for (let i = 0; i < n; i++) g.lineTo(...at(i, k, e)); g.stroke(); };
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    strip(1, 0.2, 1, 2.6, 'rgba(118,152,200,.13)'); strip(1, 0.2, 1, 1.7, 'rgba(118,152,200,.16)');
    strip(-1, -1.15, -1, 0.1, 'rgba(255,255,255,.95)'); strip(1, -0.1, 1, 1.0, '#ffffff');
    strip(-1, 0, 1, 0, '#d3e1f2');
    strip(-1, 0, 0.1, 0, 'rgba(140,172,216,.3)'); strip(-1, 0, -0.35, 0, 'rgba(118,152,204,.34)'); strip(-1, 0, -0.7, 0, 'rgba(98,134,190,.34)');
    strip(0.3, 0, 1, 0, 'rgba(255,255,255,.4)'); strip(0.62, 0, 1, 0, 'rgba(255,255,255,.6)');
    for (const q of [-0.62, 0.62]) { g.strokeStyle = 'rgba(96,130,180,.38)'; g.lineWidth = 0.26 * u; g.beginPath(); for (let i = 0; i < n; i++) g.lineTo(sx(R[i].x + N[i][0] * q), sy(R[i].y + N[i][1] * q)); g.stroke(); }
    for (let i = 3; i < n - 2; i++) {
      const p = R[i], h = hash(p.y * 3.17), a = R[i - 3], b = R[Math.min(n - 1, i + 3)], bend = (b.x - 2 * p.x + a.x) / 3, out = Math.abs(bend) > 0.12 ? -Math.sign(bend) : h > 0.5 ? 1 : -1;
      if (h > 0.34 + Math.min(0.5, Math.abs(bend) * 0.5)) continue;
      const e = 0.9 + 3.6 * hash(p.y * 7.7) ** 2, r = (0.28 + 0.5 * hash(p.y * 5.3)) * u, x = sx(p.x + N[i][0] * out * (half[i] + e)), y = sy(p.y + N[i][1] * out * (half[i] + e));
      g.fillStyle = 'rgba(104,140,192,.34)'; g.beginPath(); g.ellipse(x + r * 0.5, y + r * 0.55, r * 1.15, r * 0.85, 0, 0, 7); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x, y, r * 1.1, r * 0.9, 0, 0, 7); g.fill();
    }
    g.restore();
  }
}

const PUFF = 112;
const puffs = () => once('puffs', () => [0, 1, 2, 3, 4].map(v => [[255, 255, 253], [150, 182, 226]].map((col, blue) => {
  const c = canvas(PUFF, PUFF), g = c.getContext('2d'), R = PUFF / 2;
  for (let i = 0; i < 15; i++) {
    const a = hash(v * 31 + i) * 6.283, d = R * 0.56 * Math.sqrt(hash(v * 17 + i * 3.3)), x = R + Math.cos(a) * d, y = R + Math.sin(a) * d * 0.86, r = R * (0.24 + 0.2 * hash(v * 7 + i * 1.7)), k = blue ? 0 : clamp((x + y - 2 * R) / R * 0.5 + 0.35, 0, 1) * 0.5;
    const cc = [mix(col[0], 206, k), mix(col[1], 224, k), mix(col[2], 246, k)].map(Math.round).join(','), gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(${cc},.8)`); gr.addColorStop(0.45, `rgba(${cc},.55)`); gr.addColorStop(1, `rgba(${cc},0)`);
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  return c;
})));
export const softPuffs = puffs;
const shadePuff = () => once('shade', () => { const c = canvas(64, 64), g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(84,120,176,.6)'); gr.addColorStop(0.5, 'rgba(84,120,176,.28)'); gr.addColorStop(1, 'rgba(84,120,176,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c; });
export const softShade = shadePuff;

export const PLUME = { life: 1.35, size: 1.15, throw: 1, many: 3 };
export const setPlume = o => Object.assign(PLUME, o);
function puffOf(p, i, e, size) {
  const h1 = hash(p.y * 2.3 + i * 13.1), h2 = hash(p.y * 5.9 + i * 7.3), h3 = hash(p.y * 9.1 + i * 3.7);
  const turn = ss(Math.abs(p.a) / 52), m = turn * (0.3 + 0.7 * p.k), life = PLUME.life * (0.4 + 0.75 * m) * (0.75 + 0.4 * h3);
  if (e < 0 || e > life || (m < 0.12 && i)) return null;
  const out = p.a ? -Math.sign(p.a) : h1 > 0.5 ? 1 : -1, go = 1 - Math.exp(-3 * e), far = 27 * m * (0.12 + 0.95 * h1) * PLUME.throw * size, up = 13 * size * m * (0.25 + 0.85 * h2);
  return {
    x: p.x + out * (0.9 * m + far * go), y: p.y + (h3 - 0.5) * 2 + p.v * 0.24 * m * go * (0.6 + 0.6 * h2), z: Math.max(0, up * (1 - Math.exp(-3.4 * e)) - 2.6 * e * e),
    r: (0.7 + (0.9 + 10 * m) * (0.5 + 0.65 * h2) * (1 - Math.exp(-3 * e))) * size, a: Math.min(1, e / 0.04) * (1 - (e / life) ** 1.6) * (0.62 + 0.38 * m), v: (h1 * 97 | 0) % 5,
  };
}
export function drawPlumes(g, u, S, sx, sy, over = false) {
  if (blind()) return;
  const P = S.plume;
  if (!P || !P.length) return;
  const pic = puffs(), dark = shadePuff(), size = (S.powders[0] || {}).plume || PLUME.size;
  g.save();
  if (!over) for (const p of P) {
    const q = puffOf(p, 0, S.time - p.at, size); if (!q) continue;
    const r = q.r * 1.25 * u; g.globalAlpha = q.a * 0.3; g.drawImage(dark, sx(q.x) + (q.z * 0.55 + q.r * 0.3) * u - r, sy(q.y) + (q.z * 0.35 + q.r * 0.45) * u - r * 0.75, r * 2, r * 1.5);
  }
  for (const lit of [0, 1]) for (const p of P) {
    const e = S.time - p.at;
    if ((e < 0.11) !== over) continue;
    for (let i = 0; i < PLUME.many; i++) {
      const q = puffOf(p, i, e, size); if (!q) continue;
      const r = q.r * u, X = sx(q.x) + (lit ? 0 : r * 0.2), Y = sy(q.y - q.z) + (lit ? 0 : r * 0.3);
      g.globalAlpha = q.a * (lit ? (over ? 0.75 : 0.9) : 0.62); g.drawImage(pic[q.v][lit ? 0 : 1], X - r, Y - r, r * 2, r * 2);
    }
  }
  if (!over) for (const p of P) {
    const e = S.time - p.at;
    if (p.k > 0.35 && Math.abs(p.a) > 22) for (let i = 0; i < 2; i++) {
      const h = hash(p.y * 4.7 + i * 9.3), h2 = hash(p.y * 8.1 + i * 5.1), life = 0.5 + 0.5 * h; if (e > life) continue;
      const out = -Math.sign(p.a) || 1, go = 1 - Math.exp(-2.6 * e), x = p.x + out * (3 + 26 * h * p.k * ss(Math.abs(p.a) / 52)) * go, y = p.y - (12 * h2 * p.k) * go * (1 - e) + 5 * e * e;
      g.globalAlpha = 1 - e / life; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(sx(x), sy(y), (0.16 + 0.22 * h2) * u, 0, 7); g.fill();
    }
  }
  g.restore();
}
export function drawInPowder(g, L, S, head) {
  if (blind()) return;
  const f = S.float || 0, k = 1 - 0.75 * ss(f), pic = puffs(), t = S.time || 0;
  g.save(); g.rotate(head);
  const at = (x, y, r, a, v) => { g.globalAlpha = a; g.drawImage(pic[v % 5][0], (x - r) * L, (y - r) * L, r * 2 * L, r * 2 * L); };
  const w = 0.12 * Math.sin(t * 17);
  at(0, 3.7 + w, 1.1 + 1.1 * k, 0.95, 0); at(-0.9, 3.1, 0.8 + 0.7 * k, 0.9 * k, 1); at(1, 3.1 - w, 0.8 + 0.7 * k, 0.9 * k, 2);
  at(0, -3.2, 1.1 + 0.9 * k, 0.95 * k, 3);
  g.restore();
}

export const GHOST_BOX = { x0: -6.5, x1: 7.5, y0: -15.5, y1: 2 };
const GP = 11;
const ghostPic = v => once(`ghost${v}`, () => {
  const B = GHOST_BOX, W = Math.round((B.x1 - B.x0) * GP), H = Math.round((B.y1 - B.y0) * GP), tall = 12.4 + 1.6 * hash(v * 3.1), bow = (hash(v * 5.7) > 0.5 ? 1 : -1) * (0.5 + 0.9 * hash(v * 2.9)), L = [];
  for (let y = 0.4, j = 0; y < tall; j++) {
    const t = y / tall, w = 0.35 + 3.5 * (1 - t) ** 0.78 * (0.84 + 0.32 * hash(v * 9 + j * 4.3)), cx = bow * Math.max(0, (t - 0.4) / 0.6) ** 2 + 0.35 * (hash(v * 6 + j * 2.7) - 0.5), n = Math.max(1, Math.round(w * 0.95));
    for (let i = 0; i <= n; i++) {
      const q = n ? (i + 0.7 * (hash(v * 11 + j * 7.7 + i * 3.1) - 0.5)) / n * 2 - 1 : 0, r = (0.72 + 0.6 * hash(v * 13 + j * 3.3 + i * 5.7)) * (0.7 + 0.5 * (1 - t));
      L.push([cx + q * w * 0.88, -y + 1.05 * q * q * (1 - t * 0.5) + 0.34 * (hash(j * 5 + i * 9 + v) - 0.5), r * 1.42, r * (0.82 + 0.3 * hash(i * 3 + j + v)), w * Math.sqrt(Math.max(0, 1 - q * q * 0.8)) + 0.5 * hash(j * 3.9 + i + v)]);
    }
    L.push([cx, -y + 0.1, Math.max(0.5, w * 0.72), 0.95 + 0.25 * w, w * 0.55]);
    y += (0.95 + 0.5 * hash(v * 4 + j * 6.1)) * (0.62 + 0.62 * (1 - t));
  }
  L.push([0.1, 0.5, 4.5, 1.25, 0.1], [bow * 1.12, -tall + 0.35, 0.6, 0.7, 0.3]);
  const h = new Float32Array(W * H).fill(-9);
  for (const [cx, cy, rx, ry, z] of L) for (let j = Math.max(0, Math.floor((cy - ry - B.y0) * GP)); j < Math.min(H, (cy + ry - B.y0) * GP); j++) for (let i = Math.max(0, Math.floor((cx - rx - B.x0) * GP)); i < Math.min(W, (cx + rx - B.x0) * GP); i++) {
    const a = (B.x0 + i / GP - cx) / rx, b = (B.y0 + j / GP - cy) / ry, e = 1 - a * a - b * b;
    if (e > 0) h[j * W + i] = Math.max(h[j * W + i], z + Math.sqrt(e) * Math.min(rx, ry) * 1.25);
  }
  for (let n = 0; n < 5; n++) { const c = h.slice(); for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) { const o = j * W + i; if (c[o] < -5) continue; let s = c[o] * 2, m = 2; for (const q of [o - 1, o + 1, o - W, o + W]) if (c[q] > -5) { s += c[q]; m++; } h[o] = s / m; } }
  const c = canvas(W, H), g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data, at = (i, j, f) => { const q = i < 0 || j < 0 || i >= W || j >= H ? -9 : h[j * W + i]; return q < -5 ? f - 0.35 : q; };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const v0 = h[j * W + i], o = (j * W + i) * 4; if (v0 < -5) continue;
    const nx = (at(i - 1, j, v0) - at(i + 1, j, v0)) * GP / 2, ny = (at(i, j - 1, v0) - at(i, j + 1, v0)) * GP / 2, q = light(nx * 0.55, ny * 0.55) - 1;
    let sh = 0; for (let k = 1; k <= 7; k++) sh = Math.max(sh, clamp((at(i - Math.round(k * 0.13 * GP), j - Math.round(k * 0.2 * GP), v0) - v0 - k * 0.17) * 0.6, 0, 1));
    const x = B.x0 + i / GP, y = -(B.y0 + j / GP), w = 0.5 + 3.6 * Math.max(0, 1 - y / tall) ** 0.78, side = clamp((x - bow * Math.max(0, (y / tall - 0.4) / 0.6) ** 2) / w, -1, 1);
    snowAt(d, o, clamp((q > 0 ? q * 1.1 : q * 0.8) - sh * 0.62 - ss((side + 0.25) / 1.2) * 0.5, -1, 1), 255 * (y < 0 ? ss(1 + y / 1.7) : 1));
    const dk = ss((sh - 0.45) / 0.45) * 0.7 * (y > 0.7 ? 1 : 0); if (dk) { d[o] = mix(d[o], 52, dk); d[o + 1] = mix(d[o + 1], 82, dk); d[o + 2] = mix(d[o + 2], 96, dk); }
  }
  g.putImageData(im, 0, 0);
  return c;
});
export function paintGhost(g, v) { if (blind()) return; const B = GHOST_BOX; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(ghostPic(v), B.x0, B.y0, B.x1 - B.x0, B.y1 - B.y0); }
export function drawGhostFall(g, u, t, k) {
  if (blind()) return;
  const pic = puffs(), dark = shadePuff(), big = t.big ? 1 : 0.68, L = [];
  if (k > 1.7) return;
  for (let i = 0; i < 40; i++) {
    const h1 = hash(t.y + i * 3.7), h2 = hash(t.y * 1.7 + i * 6.1), h3 = hash(t.y * 2.3 + i * 4.9), z0 = (2 + 18 * h2) * big, e = Math.max(0, k - 0.12 * h1), z = Math.max(0, z0 - 46 * e * e), on = Math.max(0, e - Math.sqrt(z0 / 46)), out = 1 - Math.exp(-3.2 * on), sd = (h1 - 0.5) * 2, life = 0.8 + 0.85 * h3;
    const a = Math.min(1, k / 0.05) * Math.max(0, 1 - (k / life) ** 2);
    if (a > 0) L.push([(sd * (7 - 5 * h2) + sd * 13 * out) * big, 1 - z + (h3 - 0.35) * 6 * out - 2.5 * out, (1.5 + 1.9 * h3 + 4.2 * out + 1.5 * Math.min(1, e * 3)) * big, a, z, i]);
  }
  g.save();
  for (const [x, y, r, a, z, i] of L) if (i % 2 === 0) { g.globalAlpha = a * 0.4; const R = r * 1.3; g.drawImage(dark, (x + 1.2 + z * 0.4 - R) * u, (y + z * 1.3 + 1 - R * 0.7) * u, R * 2 * u, R * 1.4 * u); }
  for (const lit of [0, 1]) for (const [x, y, r, a, , i] of L) { g.globalAlpha = a * (lit ? 0.95 : 0.7); g.drawImage(pic[i % 5][lit ? 0 : 1], (x + (lit ? 0 : r * 0.2) - r) * u, (y + (lit ? 0 : r * 0.3) - r) * u, r * 2 * u, r * 2 * u); }
  g.restore();
}
