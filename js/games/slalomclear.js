import { keep } from './slalompalette.js';

export const CLEAR = { fin: 'ladder', none: 'next', best: 'on', list: 'medal', empty: 'on', goals: 'off', start: 'words', keep: 'on', trail: 'true' };
export const CLEAR_KEYS = {
  fin: ['icon', 'word', 'hero', 'ladder'], none: ['quiet', 'next'], best: ['off', 'on'],
  list: ['ring', 'medal', 'word'], empty: ['off', 'on'], goals: ['on', 'off'],
  start: ['none', 'mark', 'words', 'post'], keep: ['off', 'on'], trail: ['calm', 'true'],
};
export function setClear(o = {}) {
  for (const k of Object.keys(CLEAR_KEYS)) if (CLEAR_KEYS[k].includes(o[k])) CLEAR[k] = o[k];
  if (typeof document !== 'undefined') document.documentElement.classList.toggle('sl-keepmark', CLEAR.keep === 'on');
  return CLEAR;
}
try {
  const h = typeof location !== 'undefined' ? decodeURIComponent('') : '';
  const m = h.match(/[#&]clear=(\{[^}]*\})/);
  if (m) setClear(JSON.parse(m[1]));
} catch {  }

export const RUN_WORD = ['Green run', 'Blue run', 'Black run', 'Double black', 'Backcountry', 'Spring'];
const MARK = [
  { color: '#2f8a4a', path: 'M12,6.6 a5.4,5.4 0 1 0 0.01,0 Z' },
  { color: '#2459a8', path: 'M7.2,7.2 h9.6 v9.6 h-9.6 Z' },
  { color: '#1d2027', path: 'M12,5.6 L18.4,12 L12,18.4 L5.6,12 Z' },
  { color: '#1d2027', path: 'M8,7 L11.6,12 L8,17 L4.4,12 Z M16,7 L19.6,12 L16,17 L12.4,12 Z' },
  { color: '#a5542c', path: 'M12,6 L18,17 L6,17 Z' },
  { color: '#3d9a9c', stroke: 'M5.5,14 q3.25,-5 6.5,0 t6.5,0 M5.5,9.6 q3.25,-5 6.5,0 t6.5,0' },
];
const paths = new Map();
const pathOf = d => { if (!paths.has(d)) paths.set(d, new Path2D(d)); return paths.get(d); };

export function drawRunMark(g, run, x, y, r, a = 1, night = false) {
  const M = MARK[run];
  if (!M || a <= 0.01) return;
  const draw = () => {
    g.save();
    g.globalAlpha *= a;
    g.translate(x, y);
    g.shadowColor = night ? 'rgba(0,0,0,.45)' : 'rgba(11,29,51,.22)'; g.shadowBlur = r * 0.35; g.shadowOffsetY = r * 0.08;
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
    g.shadowColor = 'transparent';
    g.strokeStyle = 'rgba(22,38,58,.18)'; g.lineWidth = Math.max(1, r * 0.06); g.stroke();
    const k = r / 12 * 1.02;
    g.scale(k, k); g.translate(-12, -12);
    if (M.stroke) { g.strokeStyle = M.color; g.lineWidth = 2.1; g.lineCap = 'round'; g.stroke(pathOf(M.stroke)); }
    else { g.fillStyle = M.color; g.fill(pathOf(M.path)); }
    g.restore();
  };
  if (CLEAR.trail === 'true') keep(draw); else draw();
}

export function drawRunLine(g, run, x, y, L, a, night) {
  const word = (RUN_WORD[run] || '').toUpperCase();
  if (!word || a <= 0.01) return;
  const px = Math.max(11, L * 0.44);
  g.save();
  g.font = `600 ${px.toFixed(1)}px Jost, system-ui, sans-serif`;
  if ('letterSpacing' in g) g.letterSpacing = (px * 0.22).toFixed(1) + 'px';
  const tw = g.measureText(word).width, r = px * 0.78, gap = px * 0.55, all = r * 2 + gap + tw;
  const x0 = x - all / 2;
  drawRunMark(g, run, x0 + r, y - px * 0.36, r, a, night);
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.shadowColor = night ? `rgba(4,10,20,${0.7 * a})` : `rgba(255,255,255,${a})`; g.shadowBlur = px * 0.5;
  g.fillStyle = night ? `rgba(238,244,252,${0.85 * a})` : `rgba(22,38,58,${0.78 * a})`;
  g.fillText(word, x0 + r * 2 + gap, y);
  g.restore();
}

export function drawRunPost(g, run, x, y, u, night = false) {
  const h = u * 9, w = u * 0.7, r = u * 3.1;
  g.save();
  g.fillStyle = night ? 'rgba(0,0,0,.22)' : 'rgba(40,60,90,.14)';
  g.beginPath(); g.ellipse(x + u * 3, y + u * 0.3, u * 3.8, u * 0.8, 0.12, 0, Math.PI * 2); g.fill();
  g.fillStyle = night ? '#3a2c22' : '#6b4a33';
  g.fillRect(x - w / 2, y - h, w, h);
  g.fillStyle = night ? '#4a392c' : '#86603f';
  g.fillRect(x - w / 2, y - h, w * 0.38, h);
  g.fillStyle = night ? '#c9d3e2' : '#ffffff';
  g.beginPath(); g.ellipse(x, y, u * 1.3, u * 0.5, 0, 0, Math.PI * 2); g.fill();
  const bx = x, by = y - h - r * 0.55;
  g.fillStyle = night ? '#2a3442' : '#f4f6f8';
  g.strokeStyle = night ? '#141b25' : 'rgba(22,38,58,.35)'; g.lineWidth = Math.max(1, u * 0.12);
  const s = r * 1.35;
  g.beginPath();
  if (g.roundRect) g.roundRect(bx - s, by - s, s * 2, s * 2, u * 0.35); else g.rect(bx - s, by - s, s * 2, s * 2);
  g.fill(); g.stroke();
  g.fillStyle = night ? '#c9d3e2' : '#ffffff';
  g.fillRect(bx - s * 0.9, by - s - u * 0.18, s * 1.8, u * 0.32);
  drawRunMark(g, run, bx, by, r, 1, night);
  g.restore();
}

export function runMarkSvg(run, size = 18) {
  const M = MARK[run];
  if (!M) return '';
  const inner = M.stroke ? `<path d="${M.stroke}" stroke="${M.color}" stroke-width="2.1" fill="none" stroke-linecap="round"/>` : `<path d="${M.path}" fill="${M.color}"/>`;
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true"><circle cx="12" cy="12" r="11.2" fill="#fff" stroke="#16263a2e"/>${inner}</svg>`;
}
