import { SKIER } from './slalomhill.js';
import { ROOF, roofHigh, roofTall } from './slalomroof.js';
import { bamboo, hash, hex, post, snowEdge } from './slalomkit.js';
import { person } from './slalomrealart.js';
import { job, need, pending } from './slalomwork.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), mix = (a, b, t) => a + (b - a) * t;
const smooth = q => { q = clamp(q, 0, 1); return q * q * (3 - 2 * q); };
export const ROOF_LOOK = {
  sun: [-0.6, -0.42, 0.6],
  lit: [255, 253, 248], snow: [240, 244, 250], shade: [176, 196, 224], deep: [138, 163, 202],
  fine: 10,
  people: 6,
};
const PICS = new Map();
const canvas = (W, H) => (typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(W, H) : Object.assign(document.createElement('canvas'), { width: W, height: H }));
const able = () => typeof OffscreenCanvas === 'function' || typeof document !== 'undefined';
const keyOf = (r, u, dpr, what) => `roof|${what}|${r.hut}|${r.half}|${r.drift}|${r.y1 - r.y0}|${r.tall || 1}|${(u * Math.min(dpr, 3)).toFixed(2)}`;

const SIDE = r => r.half * 1.62 + 2, UP = r => r.y1 - r.y0 + r.drift + 2;
function* paintSnow(r, u, dpr, key) {
  const s = Math.min(u * Math.min(dpr, 3), ROOF_LOOK.fine), W = Math.ceil(SIDE(r) * 2 * s), H = Math.ceil(UP(r) * s), pic = canvas(W, H), g = pic.getContext('2d');
  const im = g.createImageData(W, H), px = im.data, L = ROOF_LOOK, [lx, ly, lz] = L.sun, a = r.y0 - r.drift, e = 0.4;
  const ripple = (x, y) => 0.10 * Math.sin(x * 0.42 + y * 0.9 + 1.6 * Math.sin(x * 0.13 + y * 0.05)) * smooth((r.y0 - 2 - y) / 14) + 0.055 * Math.sin(x * 0.55 + 1.3 * Math.sin(y * 0.17 + 1)) * Math.sin(y * 0.23 + x * 0.1);
  const high = (x, y) => roofHigh(r, x, Math.min(y, r.y1)) ;
  for (let i = 0; i < W; i++) {
    const X = (i + 0.5) / s - SIDE(r), x = r.x + X;
    let last = -1;
    const step = 0.8 / s;
    for (let y = a; y <= r.y1 + 0.001; y += step) {
      const h = high(x, y);
      if (y > r.y0 && h <= 0) break;
      const row = Math.floor((y - h * ROOF.tilt - (r.y1 - UP(r))) * s);
      if (row <= last) continue;
      const w = Math.min(1, h * 0.8), rp = h > 0.2 ? w : 0;
      const hx = (high(x + e, y) - high(x - e, y)) / (2 * e) + rp * (ripple(x + e, y) - ripple(x - e, y)) / (2 * e), hy = (high(x, Math.min(r.y1, y + e)) - high(x, y - e)) / (Math.min(r.y1, y + e) - y + e) + rp * (ripple(x, y + e) - ripple(x, y - e)) / (2 * e);
      const sx = Math.abs(X) > r.half * 0.97 && y > r.y0 - 1 ? -Math.sign(X) * 0.5 : clamp(hx, -1.6, 1.6);
      const n = Math.hypot(sx, hy, 1), t = (-sx * lx - hy * ly + lz) / n / lz;
      const g0 = 0.012 * (hash(i * 0.37 + row * 1.71) - 0.5);
      let c;
      if (t > 1) { const q = Math.min(1, (t - 1) / 0.3); c = [0, 1, 2].map(k => mix(L.snow[k], L.lit[k], q)); }
      else { const q = clamp(1 - t, 0, 1); c = q < 0.5 ? [0, 1, 2].map(k => mix(L.snow[k], L.shade[k], q / 0.5)) : [0, 1, 2].map(k => mix(L.shade[k], L.deep[k], (q - 0.5) / 0.5)); }
      const al = 255 * smooth(h / 1.6);
      for (let j = Math.max(0, last + 1); j <= Math.min(H - 1, row); j++) { const p = (j * W + i) * 4; px[p] = c[0] * (1 + g0); px[p + 1] = c[1] * (1 + g0); px[p + 2] = c[2] * (1 + g0); px[p + 3] = al; }
      last = Math.max(last, row);
    }
    if (i % 12 === 11) yield;
  }
  g.putImageData(im, 0, 0);
  yield;
  g.setTransform(s, 0, 0, s, SIDE(r) * s, UP(r) * s);
  const lie = (x, y) => [x - r.x, y - high(x, y) - r.y1];
  g.lineCap = g.lineJoin = 'round';
  for (const [off, amp, ph, al] of [[-1.5, 1.8, 0.4, 0.3], [2.2, 2.4, 2.1, 0.22]]) for (const d of [-0.42, 0.42]) {
    const run = () => { g.beginPath(); for (let y = a + 9; y <= r.y1 - 0.4; y += 1.2) { const q = lie(r.x + off + d + amp * Math.sin(y * 0.07 + ph) * (1 - smooth((y - r.y0) / 26)), y); y === a + 9 ? g.moveTo(...q) : g.lineTo(...q); } };
    run(); g.strokeStyle = `rgba(104,134,182,${al})`; g.lineWidth = 0.34; g.stroke();
    g.save(); g.translate(0.12, 0.16); run(); g.strokeStyle = `rgba(255,255,255,${al * 1.3})`; g.lineWidth = 0.16; g.stroke(); g.restore();
  }
  for (const sd of [-1, 1]) {
    const bare = y => 3.7 * smooth((y - r.y0 - 9) / 15) * (0.66 + 0.24 * Math.sin(y * 0.31 + sd * 2 + 1.4 * Math.sin(y * 0.11)) + 0.12 * Math.sin(y * 0.83 + sd)), at = (d, y) => lie(r.x + sd * (r.half - d), y), from = r.y0 + 7;
    const strip = () => { g.beginPath(); for (let y = from; y <= r.y1; y += 0.5) { const q = at(bare(y), y); y === from ? g.moveTo(...q) : g.lineTo(...q); } for (let y = r.y1; y >= from; y -= 0.5) g.lineTo(...at(0, y)); g.closePath(); };
    g.save(); strip(); g.clip();
    for (let c = 0; c < 5; c++) for (let y = from - 1 + (c % 2) * 0.55, i = 0; y < r.y1; y += 1.1, i++) {
      const v = hash(c * 17 + i * 3.7 + sd), k = (sd < 0 ? 1.12 : 0.66) * (0.82 + 0.34 * v), a = at(c * 0.95, y), b = at((c + 1) * 0.95, y), e = at((c + 1) * 0.95, y + 1.04), f = at(c * 0.95, y + 1.04);
      g.fillStyle = `rgb(${134 * k | 0},${92 * k | 0},${(sd < 0 ? 66 : 78) * k | 0})`; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...e); g.lineTo(...f); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(34,18,14,.45)'; g.lineWidth = 0.13; g.stroke();
    }
    g.restore();
    const lip = (d, from2 = from) => { g.beginPath(); for (let y = from2; y <= r.y1; y += 0.5) { const q = at(Math.max(0, bare(y) + d), y); y === from2 ? g.moveTo(...q) : g.lineTo(...q); } };
    lip(-0.3); g.strokeStyle = 'rgba(38,30,52,.42)'; g.lineWidth = 0.62; g.stroke();
    lip(0.22); g.strokeStyle = sd < 0 ? '#ffffff' : 'rgba(226,235,248,1)'; g.lineWidth = 0.66; g.stroke();
  }
  for (const sd of [-1, 1]) {
    const q0 = lie(r.x + sd * r.half, r.y0 + 2), q1 = lie(r.x + sd * r.half, r.y1), run = dx => { g.beginPath(); for (let y = r.y0 + 2; y <= r.y1; y += 1) { const q = lie(r.x + sd * r.half * 1.0, y); y === r.y0 + 2 ? g.moveTo(q[0] + dx, q[1]) : g.lineTo(q[0] + dx, q[1]); } };
    const fade = (c, a) => { const gr = g.createLinearGradient(0, q0[1], 0, q1[1]); gr.addColorStop(0, `rgba(${c},0)`); gr.addColorStop(0.2, `rgba(${c},0)`); gr.addColorStop(0.6, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},${a})`); return gr; };
    run(sd * 0.1); g.strokeStyle = fade(sd < 0 ? '92,62,46' : '58,42,44', 1); g.lineWidth = 0.5; g.stroke();
    run(-sd * 0.2); g.strokeStyle = fade(sd < 0 ? '255,240,222' : '180,186,214', sd < 0 ? 0.8 : 0.35); g.lineWidth = 0.14; g.stroke();
  }
  chimney(g, r, lie);
  PICS.set(key, { pic, x: -SIDE(r), y: -UP(r), w: W / s, h: H / s });
}
const STACK = { x: -0.56, back: 17 };
const stackAt = r => { const x = r.x + STACK.x * r.half, y = r.y1 - STACK.back; return { x, y, h: roofHigh(r, x, y) }; };
function chimney(g, r, lie) {
  const q = stackAt(r), [x, y] = lie(q.x, q.y), w = 3.1, h = 5.6;
  g.fillStyle = 'rgba(112,140,186,.5)'; g.beginPath(); g.moveTo(x + w / 2, y + 0.3); g.lineTo(x + w / 2 + 5.4, y + 4.4); g.lineTo(x + w / 2 + 2.6, y + 5.0); g.lineTo(x - w / 2, y + 0.5); g.closePath(); g.fill();
  const gr = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); gr.addColorStop(0, '#a79a8b'); gr.addColorStop(0.5, '#85796d'); gr.addColorStop(1, '#5d564f');
  g.fillStyle = gr; g.fillRect(x - w / 2, y - h, w, h + 0.4);
  for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { const c = 96 + 62 * hash(j * 5 + i * 3.1), v = i / 3; g.fillStyle = `rgba(${c * (1.15 - 0.35 * v) | 0},${c * 0.93 * (1.12 - 0.34 * v) | 0},${c * 0.86 * (1.1 - 0.3 * v) | 0},.8)`; g.beginPath(); g.roundRect(x - w / 2 + 0.06 + i * w / 4 + (j % 2 ? 0.18 : -0.1), y - h + 0.1 + j * h / 8, w / 4 - 0.12, h / 8 - 0.1, 0.16); g.fill(); }
  g.fillStyle = '#6a625a'; g.fillRect(x - w / 2 - 0.35, y - h - 0.35, w + 0.7, 0.6);
  g.fillStyle = '#26221f'; g.fillRect(x - w / 2 + 0.6, y - h - 0.55, w - 1.2, 0.35);
  snowEdge(g, x - w / 2 - 0.35, x - w / 2 + 0.75, y - h - 0.35, 0.6, 4); snowEdge(g, x + w / 2 - 0.75, x + w / 2 + 0.35, y - h - 0.35, 0.6, 7);
  g.fillStyle = 'rgba(250,251,253,.96)'; g.beginPath(); g.ellipse(x - 0.2, y + 0.45, w * 0.72, 0.75, 0, 0, 7); g.fill();
}

const WOOD = [118, 78, 50], TRIM = [240, 233, 216];
const GABLE = (r, x) => -roofHigh(r, r.x + x, r.y1);
export const DECK = 10;
function paintFront(g, r, flip = false) {
  const half = r.half, E = half - 1.6, eave = -(r.tall || 1) * ROOF.wall, cabin = r.hut === 'cabin', wood = cabin ? [104, 70, 46] : WOOD;
  const edge = (dy = 0, from = -half, to = half) => { for (let i = 0; i <= 40; i++) { const x = from + (to - from) * i / 40; g.lineTo(x, GABLE(r, x) + dy); } };
  if (!cabin) deck(g, r, E);
  const wall = () => { g.beginPath(); g.moveTo(-E, 0); g.lineTo(-E, GABLE(r, -E)); edge(0, -E, E); g.lineTo(E, 0); g.closePath(); };
  wall(); const wg = g.createLinearGradient(-E, 0, E, 0); wg.addColorStop(0, hex(wood.map(v => v * 1.16))); wg.addColorStop(0.5, hex(wood)); wg.addColorStop(1, hex(wood.map(v => v * 0.78)));
  g.fillStyle = wg; g.fill();
  g.save(); wall(); g.clip();
  const N = 8, lh = -eave / N;
  for (let i = 0; i < N; i++) {
    const y = -i * lh, gr = g.createLinearGradient(0, y - lh, 0, y);
    gr.addColorStop(0, 'rgba(255,226,186,.20)'); gr.addColorStop(0.35, 'rgba(255,226,186,.04)'); gr.addColorStop(0.8, 'rgba(24,12,6,.22)'); gr.addColorStop(1, 'rgba(20,10,4,.52)');
    g.fillStyle = gr; g.fillRect(-E, y - lh, 2 * E, lh);
    g.strokeStyle = 'rgba(30,16,8,.18)'; g.lineWidth = 0.07; g.beginPath(); for (let k = 0; k < 7; k++) { const x = -E + 2 * E * hash(i * 7 + k), w = 1.5 + 3 * hash(i + k * 2.3); g.moveTo(x, y - lh * (0.3 + 0.4 * hash(k + i * 3))); g.lineTo(x + w, y - lh * (0.32 + 0.4 * hash(k + i * 3))); } g.stroke();
  }
  g.fillStyle = hex(cabin ? [92, 62, 42] : [104, 50, 40]); g.fillRect(-E, eave - 20, 2 * E, 20);
  for (let x = -E; x < E; x += 1.15) { const v = hash(x * 3.7 + 2); g.fillStyle = `rgba(${v > 0.5 ? '255,214,180' : '20,8,4'},${0.05 + 0.08 * v})`; g.fillRect(x, eave - 20, 1.08, 20); g.fillStyle = 'rgba(24,10,6,.42)'; g.fillRect(x + 1.05, eave - 20, 0.1, 20); }
  g.fillStyle = hex([70, 44, 30]); g.fillRect(-E, eave - 0.35, 2 * E, 0.7); g.fillStyle = 'rgba(255,230,196,.25)'; g.fillRect(-E, eave - 0.35, 2 * E, 0.14);
  g.beginPath(); g.moveTo(-half, 0); edge(0); edge(3.4, half, -half); g.closePath();
  const sg = g.createLinearGradient(0, -roofTall(r), 0, eave + 4); sg.addColorStop(0, 'rgba(20,16,34,.5)'); sg.addColorStop(1, 'rgba(20,16,34,.28)'); g.fillStyle = sg; g.fill();
  g.restore();
  if (!cabin) for (let x = -E, i = 0; x < E; i++) { const w = 1.3 + 1.1 * hash(i * 2.7), c = 116 + 44 * hash(i * 5.1); g.fillStyle = `rgb(${c | 0},${c * 0.96 | 0},${c * 0.92 | 0})`; g.beginPath(); g.roundRect(x + 0.05, -1.25, Math.min(w, E - x) - 0.1, 1.3, 0.35); g.fill(); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(x + 0.25, -1.15, Math.min(w, E - x) - 0.5, 0.2); x += w; }
  for (let i = 0; i < N; i++) for (const sd of [-1, 1]) { const y = -(i + 0.5) * lh; g.fillStyle = sd < 0 ? '#c39a6c' : '#8d6a48'; g.beginPath(); g.arc(sd * E, y, lh * 0.46, 0, 7); g.fill(); g.strokeStyle = 'rgba(70,40,20,.5)'; g.lineWidth = 0.09; g.beginPath(); g.arc(sd * E, y, lh * 0.26, 0, 7); g.stroke(); }
  if (cabin) { glow(g, -8.4, -6.6, 4.6, 3.6, 2, 2, 1); glow(g, 4.2, -6.6, 4.6, 3.6, 2, 2, 2); door(g, -2.2, 0, 4.2, 7, 0); glow(g, -1.4, eave - 4.1, 2.8, 2.5, 2, 1, 0); }
  else {
    glow(g, -12, -7.3, 6.6, 4.5, 4, 2, 1); glow(g, 5.4, -7.3, 6.6, 4.5, 4, 2, 2);
    door(g, -3.3, 0, 6.6, 7.6, 1);
    glow(g, -2, eave - 5.0, 4, 3.0, 3, 2, 0);
    for (const x of [-12.2, 5.2]) { g.fillStyle = '#4d3222'; g.fillRect(x, -2.85, 7, 0.85); for (let k = 0; k < 16; k++) { g.strokeStyle = k % 3 ? '#2f5a48' : '#3f7560'; g.lineWidth = 0.32; g.beginPath(); g.moveTo(x + 0.3 + k * 0.42, -2.6); g.lineTo(x + 0.1 + k * 0.42 + (hash(k) - 0.5), -3.35 - 0.35 * hash(k + 3)); g.stroke(); } snowEdge(g, x + 0.2, x + 6.8, -2.85, 0.4, x); }
    g.fillStyle = 'rgba(16,10,8,.4)'; g.fillRect(-5.9, eave - 0.95, 12, 1.9);
    g.fillStyle = '#23395a'; g.beginPath(); g.roundRect(-6, eave - 1.15, 12, 1.95, 0.25); g.fill(); g.strokeStyle = '#c9a55b'; g.lineWidth = 0.14; g.beginPath(); g.roundRect(-5.8, eave - 0.96, 11.6, 1.57, 0.18); g.stroke();
    g.fillStyle = '#f6efdc'; g.font = '600 1.12px "Jost", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; try { g.letterSpacing = '0.16px'; } catch {  } if (flip) { g.save(); g.scale(-1, 1); } g.fillText('HALFWAY HUT', 0.05, eave - 0.14); if (flip) g.restore(); try { g.letterSpacing = '0px'; } catch {  }
    snowEdge(g, -5.9, 5.9, eave - 1.15, 0.45, 3);
  }
  const SK = ['#c8322a', '#e0b040', '#2f63b0', '#e9e4d6', '#3a7a5e'];
  for (const [x, i] of cabin ? [[9.9, 0]] : [[-4.9, 0], [-4.2, 1], [4.2, 2], [4.8, 3]]) for (const d of [0, 0.3]) { g.save(); g.translate(x + d, 0.2); g.rotate((i % 2 ? -1 : 1) * 0.045); g.fillStyle = 'rgba(16,10,8,.3)'; g.fillRect(0.12, -6.1, 0.26, 6.1); g.fillStyle = SK[i]; g.beginPath(); g.roundRect(0, -6.3 + d, 0.25, 6.3 - d, 0.12); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0.02, -6.1 + d, 0.07, 5.6); g.restore(); }
  if (cabin) { for (let j = 0; j < 5; j++) for (let k = 0; k < 7 - (j > 3 ? 2 : 0); k++) { const x = -12.8 + k * 0.62 + (j % 2) * 0.3, y = -0.35 - j * 0.56; g.fillStyle = k % 2 ? '#c59b6c' : '#b18555'; g.beginPath(); g.arc(x, y, 0.31, 0, 7); g.fill(); g.strokeStyle = 'rgba(80,48,24,.5)'; g.lineWidth = 0.06; g.beginPath(); g.arc(x, y, 0.17, 0, 7); g.stroke(); } snowEdge(g, -13.1, -8.9, -3.0, 0.7, 2); lantern(g, 3.2, -4.8); }
  g.lineCap = 'butt';
  g.beginPath(); g.moveTo(-half - 0.2, GABLE(r, -half) + 1.5); edge(0.75); g.strokeStyle = hex(cabin ? [66, 44, 30] : TRIM.map(v => v * 0.82)); g.lineWidth = 1.1; g.stroke();
  g.save(); g.translate(0, 0.5); g.strokeStyle = 'rgba(30,20,20,.35)'; g.lineWidth = 0.22; g.stroke(); g.restore();
  const thick = x => 1.15 + 0.55 * hash(Math.round(x * 0.7) * 1.7 + 3) + 0.3 * Math.sin(x * 0.9);
  const lipPath = under => { g.beginPath(); g.moveTo(-half - 0.4, GABLE(r, -half) - 0.5); edge(-0.7, -half - 0.3 + 0.3, half); for (let i = 40; i >= 0; i--) { const x = -half - 0.4 + (2 * half + 0.8) * i / 40; g.lineTo(x, GABLE(r, clamp(x, -half, half)) - 0.4 + under * thick(x)); } g.closePath(); };
  g.fillStyle = 'rgba(196,217,240,.95)';
  for (let k = 0; k < 26; k++) { const x = -half + 0.4 + (2 * half - 0.8) * k / 25, l = (0.5 + 1.5 * hash(k * 2.9 + 1) ** 2) * (Math.abs(x) > half * 0.55 ? 1.35 : 0.7), y = GABLE(r, x) + 0.7; g.beginPath(); g.moveTo(x - 0.17, y); g.lineTo(x + 0.02, y + l); g.lineTo(x + 0.19, y); g.closePath(); g.fill(); }
  lipPath(1.12); g.fillStyle = '#a9c0df'; g.fill();
  lipPath(0.86); const lg = g.createLinearGradient(-half, 0, half, 0); lg.addColorStop(0, '#fffdf8'); lg.addColorStop(0.5, '#f7f9fd'); lg.addColorStop(0.52, '#d3e0f0'); lg.addColorStop(1, '#bccfe8'); g.fillStyle = lg; g.fill();
  for (const sd of [-1, 1]) { g.fillStyle = sd < 0 ? '#e3ebf5' : '#b9cce5'; g.beginPath(); g.moveTo(sd * (E - 2.6), 0.5); g.quadraticCurveTo(sd * (E - 0.4), -0.4, sd * (E + 0.6), -3.2); g.quadraticCurveTo(sd * (E + 3.2), -0.4, sd * (E + 5), 0.8); g.quadraticCurveTo(sd * E, 1.8, sd * (E - 2.6), 0.5); g.fill(); }
}
function glow(g, x, y, w, h, across, down, who) {
  g.fillStyle = 'rgba(16,10,8,.45)'; g.fillRect(x - 0.3, y - 0.25, w + 0.75, h + 0.75);
  g.fillStyle = hex(TRIM); g.fillRect(x - 0.42, y - 0.42, w + 0.84, h + 0.84);
  const gr = g.createRadialGradient(x + w * 0.45, y + h * 0.35, 0, x + w * 0.5, y + h * 0.5, w * 0.75); gr.addColorStop(0, '#fff0bf'); gr.addColorStop(0.45, '#ffcf77'); gr.addColorStop(1, '#e8963f');
  g.fillStyle = gr; g.fillRect(x, y, w, h);
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  if (who) {
    g.fillStyle = 'rgba(110,52,24,.55)';
    for (const [px, r, up] of who === 1 ? [[0.24, 0.62, 0.62], [0.68, 0.58, 0.72]] : [[0.36, 0.6, 0.66], [0.8, 0.62, 0.55]]) { const cx = x + w * px, cy = y + h * up; g.beginPath(); g.arc(cx, cy - 0.5, r * 0.72, 0, 7); g.fill(); g.beginPath(); g.ellipse(cx, cy + 1.3, r * 1.5, 1.3, 0, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(90,44,20,.7)'; g.lineWidth = 0.1; g.beginPath(); g.moveTo(x + w * 0.5, y); g.lineTo(x + w * 0.5, y + 0.8); g.stroke(); g.fillStyle = '#fffbe6'; g.beginPath(); g.arc(x + w * 0.5, y + 1.05, 0.34, 0, 7); g.fill();
  }
  g.restore();
  g.strokeStyle = hex(TRIM); g.lineWidth = 0.22; g.beginPath(); for (let i = 1; i < across; i++) { g.moveTo(x + w * i / across, y); g.lineTo(x + w * i / across, y + h); } for (let j = 1; j < down; j++) { g.moveTo(x, y + h * j / down); g.lineTo(x + w, y + h * j / down); } g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 0.14; g.beginPath(); g.moveTo(x + w * 0.08, y + h * 0.42); g.lineTo(x + w * 0.2, y + h * 0.1); g.stroke();
  snowEdge(g, x - 0.42, x + w + 0.42, y + h + 0.42, 0.42, x + y);
}
function door(g, x, y, w, h, twin) {
  g.fillStyle = 'rgba(16,10,8,.45)'; g.fillRect(x - 0.3, y - h - 0.2, w + 0.8, h + 0.2);
  g.fillStyle = hex(TRIM); g.fillRect(x - 0.45, y - h - 0.45, w + 0.9, h + 0.45);
  for (let i = 0; i < (twin ? 2 : 1); i++) {
    const dw = twin ? w / 2 : w, dx = x + i * dw;
    const gr = g.createLinearGradient(dx, 0, dx + dw, 0); gr.addColorStop(0, '#2f5d4c'); gr.addColorStop(1, '#234739'); g.fillStyle = gr; g.fillRect(dx + 0.06, y - h, dw - 0.12, h);
    const lw = dw - 1.1, gl = g.createLinearGradient(0, y - h, 0, y - h * 0.35); gl.addColorStop(0, '#ffe9ae'); gl.addColorStop(1, '#f2ab53'); g.fillStyle = gl; g.fillRect(dx + 0.55, y - h + 0.6, lw, h * 0.5);
    g.strokeStyle = '#2a5344'; g.lineWidth = 0.2; g.beginPath(); g.moveTo(dx + dw / 2, y - h + 0.6); g.lineTo(dx + dw / 2, y - h * 0.5 + 0.6); g.moveTo(dx + 0.55, y - h * 0.75 + 0.6); g.lineTo(dx + 0.55 + lw, y - h * 0.75 + 0.6); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 0.12; g.strokeRect(dx + 0.6, y - h * 0.38, lw - 0.1, h * 0.3);
    g.fillStyle = '#d6b05e'; g.beginPath(); g.arc(twin ? (i ? dx + 0.35 : dx + dw - 0.35) : dx + dw - 0.45, y - h * 0.43, 0.17, 0, 7); g.fill();
  }
  const cx = x + w / 2, cy = y - h * 0.72; if (!twin) { g.strokeStyle = '#3f7560'; g.lineWidth = 0.5; g.beginPath(); g.arc(cx, cy, 0.85, 0, 7); g.stroke(); g.fillStyle = '#c8322a'; g.beginPath(); g.arc(cx, cy + 0.85, 0.3, 0, 7); g.fill(); }
}
function lantern(g, x, y) {
  g.strokeStyle = '#23262b'; g.lineWidth = 0.14; g.beginPath(); g.moveTo(x, y - 1); g.lineTo(x, y); g.stroke();
  const gr = g.createRadialGradient(x, y + 0.5, 0, x, y + 0.5, 3); gr.addColorStop(0, 'rgba(255,206,120,.55)'); gr.addColorStop(1, 'rgba(255,206,120,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y + 0.5, 3, 0, 7); g.fill();
  g.fillStyle = '#23262b'; g.fillRect(x - 0.42, y - 0.05, 0.84, 0.22); g.fillStyle = '#ffe2a0'; g.fillRect(x - 0.32, y + 0.17, 0.64, 0.8); g.fillStyle = '#23262b'; g.fillRect(x - 0.42, y + 0.97, 0.84, 0.18);
}
function deck(g, r, E) {
  const D = DECK, w = E + 1.2;
  g.fillStyle = 'rgba(96,124,170,.42)'; g.beginPath(); g.moveTo(-w + 0.6, D + 0.3); g.lineTo(w, D + 0.3); g.lineTo(w + 1.8, D + 2.2); g.lineTo(-w + 2, D + 2.2); g.closePath(); g.fill();
  g.fillStyle = '#4c3626'; g.fillRect(-w, D - 0.4, 2 * w, 1.5);
  const gr = g.createLinearGradient(-w, 0, w, 0); gr.addColorStop(0, '#a57c56'); gr.addColorStop(1, '#7c5b40'); g.fillStyle = gr; g.fillRect(-w, -0.3, 2 * w, D);
  for (let y = -0.3, i = 0; y < D - 0.4; y += 0.92, i++) { g.fillStyle = `rgba(${hash(i * 3.3) > 0.5 ? '255,232,200' : '40,20,8'},.08)`; g.fillRect(-w, y, 2 * w, 0.86); g.fillStyle = 'rgba(38,20,10,.42)'; g.fillRect(-w, y + 0.84, 2 * w, 0.09); }
  g.save(); g.globalCompositeOperation = 'screen';
  for (const [x, ww] of [[-8.7, 5.6], [0, 5.4], [8.7, 5.6]]) { const q = g.createRadialGradient(x, 0, 0, x, 1.5, ww * 1.15); q.addColorStop(0, 'rgba(255,186,96,.62)'); q.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = q; g.fillRect(x - ww * 1.2, -0.3, ww * 2.4, D); }
  g.restore();
  g.fillStyle = 'rgba(244,247,252,.95)'; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * (w - 0.35), D - 3.2); g.quadraticCurveTo(sd * (w - 1.4), D - 1.4, sd * (w - 4.6), D - 0.5); g.lineTo(sd * (w - 0.35), D - 0.5); g.closePath(); g.fill(); }
  for (const x of [-8.4, 8.2]) table(g, x, 5.0);
}
function table(g, x, y) {
  g.fillStyle = 'rgba(30,18,24,.35)'; g.beginPath(); g.ellipse(x + 0.7, y + 0.8, 4, 1.7, 0, 0, 7); g.fill();
  for (const d of [-1.7, 1.75]) { g.fillStyle = '#6b4a30'; g.beginPath(); g.roundRect(x - 3.1, y + d - 0.36, 6.2, 0.75, 0.15); g.fill(); g.fillStyle = 'rgba(255,230,196,.25)'; g.fillRect(x - 3, y + d - 0.36, 6, 0.15); }
  g.fillStyle = '#5a3d27'; g.fillRect(x - 3.3, y - 0.1, 6.6, 1.2); const gr = g.createLinearGradient(x - 3, 0, x + 3, 0); gr.addColorStop(0, '#c0935f'); gr.addColorStop(1, '#9b7349'); g.fillStyle = gr; g.beginPath(); g.roundRect(x - 3.3, y - 1.05, 6.6, 1.85, 0.2); g.fill();
  g.strokeStyle = 'rgba(60,34,16,.4)'; g.lineWidth = 0.07; g.beginPath(); for (const d of [-0.45, 0.15]) { g.moveTo(x - 3.2, y + d); g.lineTo(x + 3.2, y + d); } g.stroke();
  for (const [dx, c] of [[-1.9, '#c8322a'], [0.2, '#f3efe4'], [1.8, '#2f63b0']]) { g.fillStyle = 'rgba(40,20,10,.35)'; g.beginPath(); g.ellipse(x + dx + 0.2, y - 0.1, 0.42, 0.24, 0, 0, 7); g.fill(); g.fillStyle = c; g.fillRect(x + dx - 0.32, y - 0.85, 0.64, 0.7); g.fillStyle = '#5a3018'; g.beginPath(); g.ellipse(x + dx, y - 0.85, 0.32, 0.16, 0, 0, 7); g.fill(); }
}
function paintRail(g, r) {
  const E = r.half - 1.6, w = E + 1.2, D = DECK, H = 3;
  for (const sd of [-1, 1]) {
    const a = sd * w, b = sd * 3.4, x0 = Math.min(a, b), x1 = Math.max(a, b);
    g.fillStyle = '#6d4c33'; for (const y of [D - H * 0.42, D - H * 0.72]) g.fillRect(x0, y, x1 - x0, 0.3);
    for (let i = 0; i <= 4; i++) { const x = x0 + (x1 - x0) * i / 4; post(g, x, D + 0.2, D - H, 0.55, [150, 112, 76], [92, 64, 42]); }
    g.fillStyle = '#86603f'; g.fillRect(x0 - 0.3, D - H - 0.2, x1 - x0 + 0.6, 0.5); snowEdge(g, x0 - 0.25, x1 + 0.25, D - H - 0.2, 0.75, sd * 5 + 9);
  }
  for (let i = 0; i < 3; i++) { g.fillStyle = ['#8d6746', '#7c5a3d', '#6b4c33'][i]; g.fillRect(-3.1, D + 0.1 + i * 0.75, 6.2, 0.62); g.fillStyle = 'rgba(248,250,253,.9)'; g.fillRect(-3.1, D + 0.05 + i * 0.75, 6.2 * (0.35 + 0.2 * i), 0.24); }
}
const BOX = r => ({ x0: -r.half - 5.5, x1: r.half + 5.5, y0: -roofTall(r) - 3, y1: DECK + 4 });
function stampOf(r, u, dpr, what, paint) {
  const key = keyOf(r, u, dpr, what);
  if (!PICS.has(key)) { const s = u * Math.min(dpr, 3), b = BOX(r), pic = canvas(Math.ceil((b.x1 - b.x0) * s), Math.ceil((b.y1 - b.y0) * s)), g = pic.getContext('2d'); g.setTransform(s, 0, 0, s, -b.x0 * s, -b.y0 * s); paint(g, r); PICS.set(key, { pic, x: b.x0, y: b.y0, w: pic.width / s, h: pic.height / s }); if (PICS.size > 12) PICS.delete(PICS.keys().next().value); }
  return PICS.get(key);
}
const lettered = () => typeof document === 'undefined' || !document.fonts || document.fonts.check('600 12px "Jost"');
const frontOf = (S, r, u, dpr) => stampOf(r, u, dpr, 'front' + (S.mirror ? '-m' : '') + (lettered() ? '' : '-plain'), (g, q) => paintFront(g, q, !!S.mirror));
const lay = (g, u, q, X, Y) => g.drawImage(q.pic, X + q.x * u, Y + q.y * u, q.w * u, q.h * u);

export function warmRoofs(S, u, dpr, bottom) {
  if (!able()) return;
  for (const r of S.roofs) if (r.y0 - r.drift < bottom + 500) { const k = keyOf(r, u, dpr, 'snow'); if (!PICS.has(k) && !pending(k)) job(k, () => paintSnow(r, u, dpr, k), r.y0 - r.drift); if (r.y0 < bottom + 160) { frontOf(S, r, u, dpr); if (r.hut !== 'cabin') stampOf(r, u, dpr, 'rail', paintRail); } }
}

export function drawRoofs(g, u, S, sx, sy, top, bottom, dpr, sun) {
  if (!able()) return;
  for (const r of S.roofs) {
    if (r.y0 - r.drift > bottom + 2 || r.y1 + 46 < top) continue;
    const X = sx(r.x), Y = sy(r.y1), kS = keyOf(r, u, dpr, 'snow');
    if (!PICS.has(kS)) { need(kS); if (!PICS.has(kS)) for (const _ of paintSnow(r, u, dpr, kS)); }
    const s = Array.isArray(sun) ? sun[0] : sun;
    if (s) shadow(g, u, r, sx, sy, s);
    lay(g, u, PICS.get(kS), X, Y);
    lay(g, u, frontOf(S, r, u, dpr), X, Y);
  }
}
function shadow(g, u, r, sx, sy, s) {
  const k = 0.62 * (s.k || 1), dx = Math.sin(s.a) * k, dy = Math.cos(s.a) * k * 0.8, E = r.half - 0.4, at = (x, y, h) => [sx(r.x + x + dx * h), sy(y + dy * h)];
  const eave = y => Math.max(0, roofHigh(r, r.x + r.half * 0.98, y)), P = [];
  P.push([sx(r.x - E), sy(r.y1)], at(-E, r.y1, eave(r.y1)), at(0, r.y1, roofTall(r)));
  for (let y = r.y1; y >= r.y0 - 10; y -= 5) P.push(at(E, y, eave(y)));
  P.push([sx(r.x + E * 0.8), sy(r.y0 - 10)], [sx(r.x), sy(r.y1 - 4)]);
  {
    const a = sy(r.y0 - 2), b = sy(r.y1 - 0.5), wide = 7 * u, half = r.half * u, X = sx(r.x);
    g.save();
    for (let i = 0; i < 7; i++) {
      const f = i / 7, gr = g.createLinearGradient(0, a, 0, b), al = 0.30 * (1 - f) ** 1.7; gr.addColorStop(0, 'rgba(92,118,172,0)'); gr.addColorStop(0.55, `rgba(92,118,172,${al * 0.55})`); gr.addColorStop(1, `rgba(92,118,172,${al})`);
      g.fillStyle = gr; g.fillRect(X - half - (i + 1) * wide / 7, a, wide / 7 + 0.5, b - a); g.fillRect(X + half + i * wide / 7 - 0.5, a, wide / 7 + 0.5, b - a);
    }
    g.restore();
  }
  g.save(); g.fillStyle = `rgba(92,116,176,${(0.46 * (s.alpha ?? 1)).toFixed(3)})`; g.lineJoin = 'round'; g.lineWidth = 0.7 * u; g.strokeStyle = `rgba(104,132,180,${(0.12 * (s.alpha ?? 1)).toFixed(3)})`;
  g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.stroke(); g.fill();
  g.restore();
}

const COATS = ['#b5382c', '#2f6b57', '#d79a2b', '#2f5f9a', '#7a3f6e', '#d9622b', '#e6dfcf'], HATS = ['#f3f1ea', '#c8322a', '#e8c23a', '#23395a', '#2f6b57', '#1c1917'];
const GUESTS = [[-10.4, 3.0, 1], [-6.4, 7.6, 0], [-1.6, 6.4, 1], [2.1, 3.4, 1], [6.5, 3.1, 1], [10.4, 7.6, 0]];
export function roofThings(S, u, sx, sy, top, bottom, dpr, calm, time) {
  const out = [];
  if (!able()) return out;
  for (const r of S.roofs) {
    if (!r.joy) r.joy = { k: 0, t: time };
    const on = S.roof === r.n || (S.flight && S.flight.roof && S.y > r.y1 - 2) || (S.y > r.y1 && S.y < r.y1 + 110 && r.on != null && !r.off), dt = clamp(time - r.joy.t, 0, 0.1);
    r.joy.t = time; r.joy.k = clamp(r.joy.k + dt * (on ? 3.2 : -0.9), 0, 1);
    if (r.y0 - r.drift > bottom + 2 || r.y1 + 46 < top) continue;
    if (r.hut !== 'cabin') {
      GUESTS.slice(0, ROOF_LOOK.people).forEach(([x, y, face], i) => {
        const j = r.joy.k, beat = calm ? 0.5 : 0.5 + 0.5 * Math.sin(time * (7 + 2 * hash(i)) + i * 1.9), arms = j * (0.55 + 0.45 * beat);
        out.push({ y: r.y1 + y * 0.1 + 0.2 + i * 0.001, draw: g => person(g, u, sx(r.x + x), sy(r.y1 + y + 1.5) - j * beat * 0.7 * u, { coat: COATS[(i * 3 + 1) % COATS.length], hat: HATS[(i * 5 + 2) % HATS.length], face: face || j > 0.2 ? 1 : 0, arms }, calm ? 0 : time, i, 0.98) });
      });
      out.push({ y: r.y1 + 1.4, draw: g => { lay(g, u, stampOf(r, u, dpr, 'rail', paintRail), sx(r.x), sy(r.y1)); bulbs(g, u, r, sx, sy, time, calm); } });
    }
    out.push({ y: r.y1 + 40, draw: g => { smoke(g, u, r, sx, sy, time, calm); slough(g, u, S, r, sx, sy, time); } });
  }
  return out;
}
function bulbs(g, u, r, sx, sy, time, calm) {
  const n = 6, X = sx(r.x), Y = sy(r.y1), at = t => { const x = -r.half + 0.8 + (2 * r.half - 1.6) * t; return [x, GABLE(r, x) + 1.9 + 1.0 * Math.sin(Math.PI * ((t * n) % 1))]; };
  g.save(); g.translate(X, Y); g.scale(u, u); g.strokeStyle = 'rgba(24,26,32,.75)'; g.lineWidth = 0.13; g.beginPath(); for (let i = 0; i <= 60; i++) { const p = at(Math.min(0.9999, i / 60)); i ? g.lineTo(...p) : g.moveTo(...p); } g.stroke();
  for (let i = 0; i < 24; i++) {
    const [x, y] = at((i + 0.5) / 24), k = calm ? 0.9 : 0.86 + 0.14 * Math.sin(time * (1.4 + hash(i)) + i * 2.3), R = 1.5;
    const gr = g.createRadialGradient(x, y + 0.35, 0, x, y + 0.35, R); gr.addColorStop(0, `rgba(255,214,128,${0.6 * k})`); gr.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y + 0.35, R, 0, 7); g.fill();
    g.fillStyle = `rgba(255,243,206,${k})`; g.beginPath(); g.ellipse(x, y + 0.38, 0.26, 0.34, 0, 0, 7); g.fill();
  }
  g.restore();
}
function smoke(g, u, r, sx, sy, time, calm) {
  const q = stackAt(r), X = sx(q.x), Y = sy(q.y - q.h) - 6.4 * u, t0 = calm ? 3 : time;
  g.save();
  for (let i = 0; i < 16; i++) {
    const t = ((t0 * 0.17 + i / 16) % 1 + 1) % 1, id = Math.floor(t0 * 0.17 + i / 16), w = hash(i * 3.1 + id), R = (0.9 + 4.6 * t) * u, x = X + (9 * t * t + 2.5 * t + 1.5 * Math.sin(t * 5 + i + w * 6) * t) * u, y = Y - (17 * t - 3 * t * t) * u, al = 0.5 * Math.min(1, t * 9) * (1 - t) ** 1.4;
    const gr = g.createRadialGradient(x - R * 0.25, y - R * 0.25, 0, x, y, R); gr.addColorStop(0, `rgba(252,250,248,${al})`); gr.addColorStop(0.6, `rgba(226,230,240,${al * 0.6})`); gr.addColorStop(1, 'rgba(214,222,238,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill();
  }
  g.restore();
}
function slough(g, u, S, r, sx, sy, time) {
  if (r.flew == null) { if (S.flight && S.flight.jump && S.flight.roof && S.y >= r.y1 && S.y < r.y1 + 20) { r.flew = time; r.flewX = S.x - r.x; } else return; }
  const e = time - r.flew; if (e < 0 || e > 1.5) return;
  g.save(); g.translate(sx(r.x + r.flewX), sy(r.y1));
  const base = GABLE(r, r.flewX);
  for (let i = 0; i < 46; i++) {
    const h1 = hash(i * 1.7 + 1), h2 = hash(i * 3.3 + 2), h3 = hash(i * 5.9 + 3), d = h3 * 0.22, t = e - d; if (t < 0) continue;
    const x = (h1 - 0.5) * (5 + 9 * t), y = base + (h2 - 0.3) * 1.2 + 6 * t + 17 * t * t; if (y > 6) continue;
    const a = clamp(1.5 - t * 1.2, 0, 1) * 0.95, R = (0.28 + 0.75 * h2 * h3 + 0.9 * t * h1) * u;
    g.fillStyle = `rgba(255,255,255,${a * (h1 > 0.6 ? 0.45 : 1)})`; g.beginPath(); g.arc(x * u, y * u, R, 0, 7); g.fill();
  }
  g.restore();
}

export function roofLights(g, u, S, sx, sy, top, bottom, k, time, calm) {
  for (const r of S.roofs) {
    if (r.y1 - roofTall(r) > bottom + 2 || r.y1 + 40 < top) continue;
    const eave = -(r.tall || 1) * ROOF.wall, fl = calm ? 1 : 0.95 + 0.05 * Math.sin(time * 5.3) * Math.sin(time * 1.7), cabin = r.hut === 'cabin';
    g.save(); g.translate(sx(r.x), sy(r.y1)); g.scale(u, u); g.globalCompositeOperation = 'lighter';
    const panes = cabin ? [[-8.4, -6.6, 4.6, 3.6], [4.2, -6.6, 4.6, 3.6], [-1.4, eave - 4.1, 2.8, 2.5]] : [[-12, -7.3, 6.6, 4.5], [5.4, -7.3, 6.6, 4.5], [-2, eave - 5, 4, 3], [-2.75, -7, 2.2, 3.8], [0.55, -7, 2.2, 3.8]];
    for (const [x, y, w, h] of panes) {
      g.fillStyle = `rgba(120,48,0,${0.26 * k * fl})`; g.fillRect(x, y, w, h);
      const R = Math.max(w, h) * 1.25, gr = g.createRadialGradient(x + w / 2, y + h / 2, 0, x + w / 2, y + h / 2, R); gr.addColorStop(0, `rgba(255,132,36,${0.17 * k * fl})`); gr.addColorStop(1, 'rgba(255,130,40,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x + w / 2, y + h / 2, R, 0, 7); g.fill();
    }
    g.save(); g.translate(0, 5); g.scale(1, 0.62); const gr = g.createRadialGradient(0, 0, 0, 0, 0, 24); gr.addColorStop(0, `rgba(255,128,40,${0.17 * k * fl})`); gr.addColorStop(0.55, `rgba(255,120,44,${0.08 * k * fl})`); gr.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 24, 0, 7); g.fill(); g.restore();
    g.restore();
  }
}
