import { keep } from './slalompalette.js';

export const RUN_WORD = ['Green run', 'Blue run', 'Black run', 'Double black', 'Backcountry', 'Spring', 'Far Snow'];
const MARK = [
  { color: '#2f8a4a', path: 'M12,6.6 a5.4,5.4 0 1 0 0.01,0 Z' },
  { color: '#2459a8', path: 'M7.2,7.2 h9.6 v9.6 h-9.6 Z' },
  { color: '#1d2027', path: 'M12,5.6 L18.4,12 L12,18.4 L5.6,12 Z' },
  { color: '#1d2027', path: 'M8,7 L11.6,12 L8,17 L4.4,12 Z M16,7 L19.6,12 L16,17 L12.4,12 Z' },
  { color: '#1d2027', path: 'M12,4.4 L15.4,8.4 L12,12.4 L8.6,8.4 Z M7.9,10.8 L11.3,14.8 L7.9,18.8 L4.5,14.8 Z M16.1,10.8 L19.5,14.8 L16.1,18.8 L12.7,14.8 Z' },
  { color: '#3d9a9c', stroke: 'M5.5,14 q3.25,-5 6.5,0 t6.5,0 M5.5,9.6 q3.25,-5 6.5,0 t6.5,0' },
  { color: '#7a4f9c', path: 'M4,17.4 L9.6,7.6 L12.6,12.8 L14.6,9.8 L20,17.4 Z' },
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
  keep(draw);
}

export function drawRunLine(g, run, x, y, L, a, night, also = '') {
  const word = [RUN_WORD[run], also].filter(Boolean).join(' · ').toUpperCase();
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


export function runMarkSvg(run, size = 18) {
  const M = MARK[run];
  if (!M) return '';
  const inner = M.stroke ? `<path d="${M.stroke}" stroke="${M.color}" stroke-width="2.1" fill="none" stroke-linecap="round"/>` : `<path d="${M.path}" fill="${M.color}"/>`;
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true"><circle cx="12" cy="12" r="11.2" fill="#fff" stroke="#16263a2e"/>${inner}</svg>`;
}
