import { hash, hex } from './slalomkit.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const canvas = (W, H) => (typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(W, H) : Object.assign(document.createElement('canvas'), { width: W, height: H }));
const able = () => typeof OffscreenCanvas === 'function' || typeof document !== 'undefined';
const RIDERS = [
  ['#b5382c', '#f0e6cf', '#2b3140', '#e0b040'], ['#2f6b57', '#e8c23a', '#3a3f4c', '#c8322a'], ['#d79a2b', '#23395a', '#2b3140', '#2f63b0'], ['#2f5f9a', '#f3f1ea', '#4a4038', '#e9e4d6'],
  ['#7a3f6e', '#d6b05e', '#2b3140', '#3a7a5e'], ['#e6dfcf', '#b5382c', '#38506e', '#1c1917'], ['#d9622b', '#2f3b4c', '#2b3140', '#f0e6cf'],
];
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const tone = (c, k) => hex(rgb(c).map(v => clamp(Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k), 0, 255)));

const W2 = n => (n === 2 ? 2.05 : 0.65 + n * 0.62);
function paint(g, down, who, seats) {
  const w = W2(seats), at = i => (seats === 2 ? (i ? 0.93 : -0.93) : -w + 2 * w * (i + 0.5) / seats);
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = '#39404b'; g.lineWidth = 0.34; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(0.5, 0.6, 0.5, 1.4, 0, 2.05); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 0.09; g.beginPath(); g.moveTo(-0.08, 0.1); g.bezierCurveTo(0.4, 0.6, 0.4, 1.4, -0.08, 2.0); g.stroke();
  g.fillStyle = '#242a33'; g.beginPath(); g.roundRect(-0.5, -0.32, 1, 0.62, 0.14); g.fill(); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(-0.4, -0.27, 0.8, 0.09);
  if (!down) who.forEach((q, i) => { if (q) legs(g, at(i), q, false, i); });
  const loop = () => { g.beginPath(); g.moveTo(-w, 4.75); g.lineTo(-w, 2.75); g.quadraticCurveTo(-w, 2.05, -w + 0.7, 2.05); g.lineTo(w - 0.7, 2.05); g.quadraticCurveTo(w, 2.05, w, 2.75); g.lineTo(w, 4.75); };
  if (down) back(g, w, who, seats, true);
  who.forEach((q, i) => { if (q) rider(g, at(i), q, down, i); });
  if (!down) back(g, w, who, seats, false);
  else who.forEach((q, i) => { if (q) legs(g, at(i), q, true, i); });
  loop(); g.strokeStyle = '#39404b'; g.lineWidth = 0.3; g.stroke(); g.save(); g.translate(-0.07, -0.07); g.strokeStyle = 'rgba(255,255,255,.42)'; g.lineWidth = 0.08; g.stroke(); g.restore();
  snow(g, -w + 0.5, w - 0.5, 1.95, 0.22, seats + who.length);
}
function back(g, w, who, seats, down) {
  for (const [y, h] of down ? [[2.75, 0.5], [3.4, 0.5]] : [[3.25, 0.44], [3.8, 0.44]]) {
    g.fillStyle = 'rgba(20,14,12,.35)'; g.beginPath(); g.roundRect(-w + 0.08, y + 0.1, 2 * w - 0.1, h, 0.14); g.fill();
    const gr = g.createLinearGradient(-w, 0, w, 0); gr.addColorStop(0, '#d8a869'); gr.addColorStop(0.55, '#b98549'); gr.addColorStop(1, '#936536'); g.fillStyle = gr; g.beginPath(); g.roundRect(-w + 0.05, y, 2 * w - 0.1, h, 0.14); g.fill();
    g.fillStyle = 'rgba(255,240,214,.5)'; g.fillRect(-w + 0.2, y + 0.04, 2 * w - 0.4, 0.08);
  }
  const y = 4.32; g.fillStyle = '#1c2836'; g.beginPath(); g.roundRect(-w + 0.02, y, 2 * w - 0.04, 0.62, 0.22); g.fill();
  const cg = g.createLinearGradient(-w, 0, w, 0); cg.addColorStop(0, '#4c7199'); cg.addColorStop(0.6, '#2f5075'); cg.addColorStop(1, '#223b57'); g.fillStyle = cg; g.beginPath(); g.roundRect(-w + 0.06, y - 0.02, 2 * w - 0.12, 0.44, 0.2); g.fill();
  if (!who.some(Boolean)) snow(g, -w + 0.2, w - 0.2, y + 0.02, 0.62, w * 7);
}
function rider(g, x, q, down, i) {
  const [coat, hat, , ] = q, lean = (i % 2 ? -1 : 1) * 0.06;
  g.save(); g.translate(x, 0); g.rotate(lean);
  const body = () => { g.beginPath(); g.moveTo(-0.82, 4.4); g.bezierCurveTo(-0.98, 3.3, -0.72, 2.72, -0.26, 2.62); g.lineTo(0.26, 2.62); g.bezierCurveTo(0.72, 2.72, 0.98, 3.3, 0.82, 4.4); g.closePath(); };
  body(); const gr = g.createLinearGradient(-0.9, 2.6, 0.9, 3.6); gr.addColorStop(0, tone(coat, 1.28)); gr.addColorStop(0.45, coat); gr.addColorStop(1, tone(coat, 0.62)); g.fillStyle = gr; g.fill();
  g.strokeStyle = 'rgba(20,16,24,.22)'; g.lineWidth = 0.09; g.beginPath(); g.moveTo(-0.5, 3.1); g.quadraticCurveTo(-0.62, 3.7, -0.5, 4.35); g.moveTo(0.5, 3.1); g.quadraticCurveTo(0.62, 3.7, 0.5, 4.35); g.stroke();
  if (down) { g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 0.08; g.beginPath(); g.moveTo(0, 2.75); g.lineTo(0, 4.3); g.stroke(); g.fillStyle = '#26221f'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 0.42, 4.2, 0.24, 0.2, 0, 0, 7); g.fill(); } }
  g.fillStyle = tone(hat, 0.86); g.beginPath(); g.ellipse(0, 2.68, 0.36, 0.19, 0, 0, 7); g.fill();
  if (down) { g.fillStyle = '#dfb18c'; g.beginPath(); g.arc(0, 2.26, 0.42, 0, 7); g.fill(); g.fillStyle = '#1d2733'; g.beginPath(); g.roundRect(-0.38, 2.12, 0.76, 0.24, 0.1); g.fill(); g.fillStyle = 'rgba(150,196,236,.8)'; g.fillRect(-0.3, 2.15, 0.26, 0.09); }
  const hg = g.createRadialGradient(-0.18, 1.86, 0.05, 0, 2.1, 0.62); hg.addColorStop(0, tone(hat, 1.4)); hg.addColorStop(0.5, hat); hg.addColorStop(1, tone(hat, 0.66)); g.fillStyle = hg;
  g.beginPath(); if (down) { g.arc(0, 2.14, 0.47, Math.PI, 0); g.quadraticCurveTo(0, 1.96, -0.47, 2.14); } else g.arc(0, 2.16, 0.48, 0, 7); g.fill();
  if (i % 3 === 0) { g.fillStyle = tone(hat, 1.25); g.beginPath(); g.arc(0, 1.64, 0.17, 0, 7); g.fill(); }
  else if (!down) { g.strokeStyle = 'rgba(24,26,32,.5)'; g.lineWidth = 0.1; g.beginPath(); g.moveTo(-0.46, 2.2); g.quadraticCurveTo(0, 2.36, 0.46, 2.2); g.stroke(); }
  g.restore();
}
function legs(g, x, q, down, i) {
  const [, , pants, ski] = q;
  for (const s of [-1, 1]) {
    const lx = x + s * 0.36, sw = 0.05 * Math.sin(i * 3 + s), L = down ? 1.0 : 0.62;
    g.save(); g.translate(lx, 4.6); g.rotate(sw + s * 0.05);
    g.strokeStyle = pants; g.lineWidth = 0.46; g.beginPath(); g.moveTo(0, -0.1); g.lineTo(0, L * 0.75); g.stroke();
    if (down) {
      g.fillStyle = 'rgba(20,16,20,.4)'; g.beginPath(); g.roundRect(-0.09, L * 0.35, 0.34, 2.35, 0.16); g.fill();
      const gr = g.createLinearGradient(-0.16, 0, 0.16, 0); gr.addColorStop(0, tone(ski, 1.25)); gr.addColorStop(1, tone(ski, 0.78)); g.fillStyle = gr; g.beginPath(); g.roundRect(-0.16, L * 0.3, 0.32, 2.35, 0.16); g.fill();
      g.fillStyle = '#22262d'; g.beginPath(); g.roundRect(-0.25, L * 0.62, 0.5, 0.74, 0.16); g.fill(); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(-0.18, L * 0.7, 0.12, 0.5);
    } else {
      const gr = g.createLinearGradient(-0.16, 0, 0.16, 0); gr.addColorStop(0, tone(ski, 1.1)); gr.addColorStop(1, tone(ski, 0.66)); g.fillStyle = gr; g.beginPath(); g.roundRect(-0.16, L * 0.4, 0.32, 1.5, 0.08); g.fill();
      g.fillStyle = 'rgba(24,26,32,.35)'; g.fillRect(-0.03, L * 0.5, 0.06, 1.3);
      g.fillStyle = '#22262d'; g.beginPath(); g.roundRect(-0.24, L * 0.5, 0.48, 0.46, 0.14); g.fill();
    }
    g.restore();
  }
}
function snow(g, x0, x1, y, h, n) {
  const k = Math.max(3, Math.round((x1 - x0) / 0.75));
  for (const [c, d] of [['rgba(176,196,224,.95)', 0.1], ['#fbfaf6', 0]]) { g.fillStyle = c; g.beginPath(); g.moveTo(x0, y + 0.12 + d); for (let i = 1; i <= k; i++) { const x = x0 + (x1 - x0) * i / k, dx = (x1 - x0) / k; g.quadraticCurveTo(x - dx / 2, y + d - h * (1.1 + 0.5 * hash(n + i * 1.3)), x, y + d - h * (i === k ? 0 : 0.35 + 0.3 * hash(n + i))); } g.lineTo(x1, y + 0.12 + d); g.closePath(); g.fill(); }
}

const PICS = new Map(), B = { x: 5, up: 0.6, down: 7.6 };
function stamp(key, s, down, who, seats) {
  if (PICS.has(key)) return PICS.get(key);
  const bx = Math.max(2.8, W2(seats) + 0.6), w = Math.ceil(bx * 2 * s), h = Math.ceil((B.up + B.down) * s), pic = canvas(w, h), g = pic.getContext('2d');
  g.setTransform(s, 0, 0, s, bx * s, B.up * s); paint(g, down, who, seats);
  const sil = canvas(w, h), k = sil.getContext('2d'); k.filter = `blur(${(0.16 * s).toFixed(1)}px)`; k.drawImage(pic, 0, 0); k.filter = 'none'; k.globalCompositeOperation = 'source-in'; k.fillStyle = 'rgb(96,124,170)'; k.fillRect(0, 0, w, h);
  const q = { pic, sil, bx, w: w / s, h: h / s }; PICS.set(key, q); if (PICS.size > 90) PICS.delete(PICS.keys().next().value); return q;
}
export function whoRides(id, down, seats, full) {
  if (hash(id * 1.7) >= (down ? 0.16 : full)) return Array(seats).fill(null);
  const a = Math.floor(hash(id + 3) * RIDERS.length);
  return Array.from({ length: seats }, (_, i) => (i === 0 || hash(id * 2.9 + i * 1.3) < (seats === 2 ? 0.62 : 0.5) ? RIDERS[(a + i * 3 + Math.floor(hash(id + i) * 2)) % RIDERS.length] : null));
}
export function drawChair(g, X, Y, k, dpr, down, who, seats, t, id, joy = 0) {
  const s = k * Math.min(dpr, 3), sway = Math.sin(t * 1.1 + id * 2.1) * 0.022;
  if (!able()) return;
  const q = stamp(`${down ? 'd' : 'u'}|${seats}|${who.map(r => (r ? RIDERS.indexOf(r) : '-')).join('')}|${s.toFixed(1)}`, s, down, who, seats);
  g.save(); g.translate(X, Y); g.rotate(sway);
  if (joy > 0.02 && !down) who.forEach((r, i) => {
    if (!r) return; const x = (seats === 2 ? (i ? 0.93 : -0.93) : -W2(seats) + 2 * W2(seats) * (i + 0.5) / seats), sd = i % 2 ? 1 : -1, w = Math.sin(t * 9 + i * 2 + id) * 0.35 * joy, a = sd * (0.5 + w), y = 2.95, L = 1.55 * joy, hx = x + sd * 0.6 + Math.sin(a) * L, hy = y - Math.cos(a) * L;
    g.lineCap = 'round'; g.strokeStyle = tone(r[0], sd < 0 ? 1.1 : 0.85); g.lineWidth = 0.42 * k; g.beginPath(); g.moveTo((x + sd * 0.55) * k, y * k); g.lineTo(hx * k, hy * k); g.stroke();
    g.strokeStyle = '#2b2f36'; g.lineWidth = 0.1 * k; g.beginPath(); g.moveTo((hx - Math.sin(a + 0.9 * sd) * 0.5) * k, (hy + Math.cos(a + 0.9 * sd) * 0.5) * k); g.lineTo((hx + Math.sin(a + 0.9 * sd) * 1.7) * k, (hy - Math.cos(a + 0.9 * sd) * 1.7) * k); g.stroke();
    g.fillStyle = '#26221f'; g.beginPath(); g.arc(hx * k, hy * k, 0.24 * k, 0, 7); g.fill();
  });
  g.drawImage(q.pic, -q.bx * k, -B.up * k, q.w * k, q.h * k);
  g.restore();
}
export function drawChairShadow(g, X, Y, k, dpr, down, who, seats, alpha) {
  if (!able()) return;
  const s = k * Math.min(dpr, 3), q = stamp(`${down ? 'd' : 'u'}|${seats}|${who.map(r => (r ? RIDERS.indexOf(r) : '-')).join('')}|${s.toFixed(1)}`, s, down, who, seats);
  g.save(); g.globalAlpha *= alpha; g.translate(X, Y); g.drawImage(q.sil, -q.bx * k * 0.9, 0, q.w * k * 0.9, q.h * k * 0.62); g.restore();
}
