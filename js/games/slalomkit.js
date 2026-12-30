
import { sprite } from './slalomtrees.js';
import { BLOW } from './slalompaper.js';


const fract = v => v - Math.floor(v);
const hash = n => fract(Math.sin(n * 127.1 + 311.7) * 43758.5453);
const hex = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const SNOW = [251, 250, 245], SNOW_SH = [206, 219, 234];
const SHADE = 'rgba(110,135,165,';

function seat(g, w, n = 0, drifts = 2) {
  const gr = g.createRadialGradient(0.25, 0.15, 0, 0.25, 0.15, w * 1.25);
  gr.addColorStop(0, SHADE + '.38)'); gr.addColorStop(1, SHADE + '0)');
  g.fillStyle = gr; g.beginPath(); g.ellipse(0.25, 0.15, w * 1.25, w * 0.42, 0, 0, 7); g.fill();
  for (let i = 0; i < drifts; i++) {
    const s = i % 2 ? 1 : -1, x = s * w * (0.55 + 0.3 * hash(n + i)), r = 0.35 + 0.35 * hash(n + i * 2.3);
    g.fillStyle = hex(SNOW_SH, 0.9); g.beginPath(); g.ellipse(x + 0.12, 0.12, r * 1.5, r * 0.6, 0, 0, 7); g.fill();
    g.fillStyle = hex(SNOW); g.beginPath(); g.ellipse(x, 0, r * 1.4, r * 0.55, 0, 0, 7); g.fill();
  }
}
function snowEdge(g, x0, x1, y, h, n = 0) {
  const k = Math.max(3, Math.round((x1 - x0) / 0.7));
  const top = i => y - h * (0.55 + 0.45 * hash(n + i * 1.31));
  g.fillStyle = hex(SNOW_SH); g.beginPath(); g.moveTo(x0, y + h * 0.35);
  for (let i = 0; i <= k; i++) g.lineTo(x0 + (x1 - x0) * i / k, top(i) + h * 0.35);
  g.lineTo(x1, y + h * 0.35); g.closePath(); g.fill();
  g.fillStyle = hex(SNOW); g.beginPath(); g.moveTo(x0 - 0.05, y + h * 0.15);
  for (let i = 0; i <= k; i++) { const x = x0 + (x1 - x0) * i / k; g.quadraticCurveTo(x - (x1 - x0) / k / 2, top(i) - h * 0.2, x, top(i)); }
  g.lineTo(x1 + 0.05, y + h * 0.15); g.closePath(); g.fill();
}
function post(g, x, y0, y1, w, lit, dark) {
  const gr = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  gr.addColorStop(0, hex(lit)); gr.addColorStop(0.45, hex(lit)); gr.addColorStop(0.5, hex(dark)); gr.addColorStop(1, hex(dark));
  g.fillStyle = gr; g.fillRect(x - w / 2, y1, w, y0 - y1);
}


const STEEL = { lit: [150, 158, 170], mid: [96, 104, 116], dark: [54, 60, 72] };
function paintTower(g, k, r, pad, no) {
  seat(g, r * 1.15, no, 3);
  const tube = g.createLinearGradient(-0.8, 0, 0.8, 0);
  tube.addColorStop(0, hex(STEEL.lit)); tube.addColorStop(0.35, hex(STEEL.mid)); tube.addColorStop(1, hex(STEEL.dark));
  g.fillStyle = tube; g.beginPath(); g.moveTo(-0.75, 0.3); g.lineTo(-0.42, -8.2); g.lineTo(0.42, -8.2); g.lineTo(0.75, 0.3); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 0.09; g.beginPath(); g.moveTo(-0.5, 0); g.lineTo(-0.28, -8.1); g.stroke();
  g.strokeStyle = hex(STEEL.dark); g.lineWidth = 0.07;
  g.beginPath(); g.moveTo(0.62, -2.6); g.lineTo(0.42, -8); g.moveTo(0.98, -2.6); g.lineTo(0.78, -8);
  for (let y = -3; y > -8; y -= 0.45) { const f = (y + 2.6) / -5.4; g.moveTo(0.62 - f * 0.2, y); g.lineTo(0.98 - f * 0.2, y); }
  g.stroke();
  g.fillStyle = '#f4f1e8'; g.beginPath(); g.roundRect(-0.55, -6.9, 1.1, 0.95, 0.12); g.fill();
  g.fillStyle = '#1f2a38'; g.font = '700 0.72px "Jost", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(String(no), 0, -6.4);
  const A = 4.4 * k;
  g.fillStyle = hex(STEEL.dark); g.beginPath(); g.roundRect(-A, -8.5, 2 * A, 0.75, 0.15); g.fill();
  g.fillStyle = hex(STEEL.mid); g.fillRect(-A + 0.1, -8.5, 2 * A - 0.2, 0.3);
  g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(-A + 0.1, -8.5, 2 * A - 0.2, 0.08);
  g.strokeStyle = hex(STEEL.mid); g.lineWidth = 0.16;
  g.beginPath(); for (const s of [-1, 1]) { g.moveTo(s * 0.4, -6.6); g.lineTo(s * A * 0.45, -7.8); } g.stroke();
  for (const s of [-1, 1]) {
    const x = s * 3.6 * k, n = 4, wr = 0.36 * Math.sqrt(k);
    g.fillStyle = hex(STEEL.dark); g.fillRect(x - wr * n, -7.85, wr * 2 * n, 0.32);
    for (let i = 0; i < n; i++) {
      const cx = x - wr * (n - 1) + i * wr * 2;
      g.fillStyle = '#2b3038'; g.beginPath(); g.arc(cx, -7.4, wr * 0.9, 0, 7); g.fill();
      g.fillStyle = '#c9a55b'; g.beginPath(); g.arc(cx, -7.4, wr * 0.32, 0, 7); g.fill();
    }
  }
  snowEdge(g, -A + 0.15, A - 0.15, -8.5, 0.35, no * 3.1);
  const h = 2.6, pc = pad.match(/\w\w/g).map(v => parseInt(v, 16));
  const pg = g.createLinearGradient(-r, 0, r, 0);
  pg.addColorStop(0, hex(pc.map(v => Math.min(255, v + 40)))); pg.addColorStop(0.4, hex(pc)); pg.addColorStop(1, hex(pc.map(v => v * 0.68)));
  g.fillStyle = pg; g.beginPath(); g.roundRect(-r, -h, 2 * r, h + 0.35, 0.5); g.fill();
  g.strokeStyle = 'rgba(60,30,10,.35)'; g.lineWidth = 0.12;
  g.beginPath(); for (const y of [-h * 0.72, -h * 0.28]) { g.moveTo(-r + 0.1, y); g.lineTo(r - 0.1, y); } g.stroke();
  g.strokeStyle = 'rgba(60,30,10,.25)'; g.lineWidth = 0.06; g.beginPath(); g.moveTo(r * 0.35, -h + 0.2); g.lineTo(r * 0.35, 0.2); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(-r * 0.7, -h * 0.55, r * 1.1, 0.32);
  snowEdge(g, -r + 0.1, r - 0.1, -h, 0.45, no * 5.7);
}
export function drawTower(g, u, k, r, pad, no, dpr = 1) {
  const A = 4.4 * k + 1.5, box = { x0: -A, x1: A, y0: -10, y1: 1.6 };
  const sp = sprite(`tower|${k}|${r.toFixed(2)}|${pad}|${no}`, u, dpr, f => paintTower(f, k, r, pad, no), box, 0.5);
  if (!sp) { g.save(); g.scale(u, u); paintTower(g, k, r, pad, no); g.restore(); return; }
  g.drawImage(sp.pic, sp.ox, sp.oy, sp.W, sp.H);
}


const WOODC = { lit: [184, 140, 92], mid: [146, 104, 64], dark: [96, 64, 38], burn: [58, 36, 20] };
const MARK = { narrow: '#1c1917', mid: '#2b5ea8', wide: '#2f7d4a' };
function paintSign(g, left, right, n) {
  seat(g, 3.6, n, 2);
  for (const x of [-2.6, 2.6]) post(g, x, 0.2, -4.4, 0.55, WOODC.lit, WOODC.dark);
  const bx = -4.3, by = -7.6, bw = 8.6, bh = 3.5;
  const gr = g.createLinearGradient(0, by, 0, by + bh);
  gr.addColorStop(0, hex(WOODC.lit)); gr.addColorStop(1, hex(WOODC.mid));
  g.fillStyle = gr; g.beginPath(); g.roundRect(bx, by, bw, bh, 0.35); g.fill();
  g.fillStyle = hex(WOODC.dark); g.fillRect(bx + 0.2, by + bh - 0.28, bw - 0.4, 0.28);
  g.strokeStyle = 'rgba(80,50,26,.4)'; g.lineWidth = 0.06; g.beginPath();
  g.moveTo(bx + 0.1, by + bh / 2); g.lineTo(bx + bw - 0.1, by + bh / 2);
  for (let i = 0; i < 6; i++) {
    const y = by + 0.35 + (bh - 0.7) * (i + 0.5) / 6, x0 = bx + 0.3 + hash(n + i) * 2, x1 = x0 + 2.5 + hash(n + i * 1.7) * 3.5;
    g.moveTo(x0, y); g.bezierCurveTo(x0 + 1, y - 0.12, x1 - 1, y + 0.12, Math.min(bx + bw - 0.3, x1), y);
  }
  g.stroke();
  for (const x of [-2.6, 2.6]) { g.fillStyle = '#5d564c'; g.beginPath(); g.arc(x, by + bh / 2, 0.14, 0, 7); g.fill(); }
  for (const [side, k] of [[-1, left], [1, right]]) {
    const cx = side * 1.45, cy = by + bh / 2;
    g.fillStyle = 'rgba(40,30,20,.25)'; g.beginPath(); g.roundRect(cx - 1.05 + 0.08, cy - 1.05 + 0.1, 2.1, 2.1, 0.35); g.fill();
    g.fillStyle = '#f6f3ea'; g.beginPath(); g.roundRect(cx - 1.05, cy - 1.05, 2.1, 2.1, 0.35); g.fill();
    const r = 0.72; g.fillStyle = MARK[k]; g.beginPath();
    if (k === 'narrow') { g.moveTo(cx, cy - r * 1.2); g.lineTo(cx + r, cy); g.lineTo(cx, cy + r * 1.2); g.lineTo(cx - r, cy); g.closePath(); }
    else if (k === 'mid') g.rect(cx - r * 0.85, cy - r * 0.85, r * 1.7, r * 1.7);
    else g.arc(cx, cy, r, 0, 7);
    g.fill();
    const ax = side * 3.65;
    g.strokeStyle = hex(WOODC.burn); g.lineWidth = 0.34; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(side * 2.75, cy); g.lineTo(ax, cy); g.moveTo(ax - side * 0.55, cy - 0.6); g.lineTo(ax, cy); g.lineTo(ax - side * 0.55, cy + 0.6); g.stroke();
  }
  snowEdge(g, bx + 0.05, bx + bw - 0.05, by, 0.5, n * 2.3);
}
export function drawSign(g, u, sg, dpr = 1, sun = null) {
  const n = Math.round(sg.x * 7 + sg.y), box = { x0: -5.5, x1: 5.5, y0: -9, y1: 1.6 };
  if (sun) {
    const X = 0.62 * sun.k * Math.sin(sun.a), Y = 0.62 * sun.k * Math.cos(sun.a), P = (x, h) => [(x + h * X) * u, (0.2 + h * Y) * u], quad = (x0, h0, x1, h1) => { g.moveTo(...P(x0, h0)); g.lineTo(...P(x1, h0)); g.lineTo(...P(x1, h1)); g.lineTo(...P(x0, h1)); g.closePath(); };
    g.fillStyle = `rgba(70,95,170,${0.4 * sun.alpha})`; g.beginPath(); for (const x of [-2.6, 2.6]) quad(x - 0.27, 0, x + 0.27, 4.15); quad(-4.3, 4.1, 4.3, 7.6); g.fill();
  } else { g.fillStyle = SHADE + '.3)'; g.beginPath(); g.ellipse(1.6 * u, 0.6 * u, 4.4 * u, 1 * u, 0.06, 0, 7); g.fill(); }
  const sp = sprite(`sign|${sg.left}|${sg.right}|${n % 5}`, u, dpr, f => paintSign(f, sg.left, sg.right, n % 5), box, 0.5);
  if (!sp) { g.save(); g.scale(u, u); paintSign(g, sg.left, sg.right, n % 5); g.restore(); return; }
  g.drawImage(sp.pic, sp.ox, sp.oy, sp.W, sp.H);
}


const BAMBOO = { lit: [222, 198, 132], dark: [168, 140, 80], tape: [236, 104, 28] };
function bamboo(g, x0, y0, x1, y1, w, n) {
  const L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(x1 - x0, -(y1 - y0));
  g.save(); g.translate(x0, y0); g.rotate(a);
  post(g, 0, 0, -L, w, BAMBOO.lit, BAMBOO.dark);
  g.fillStyle = 'rgba(110,84,40,.55)';
  for (let y = -0.9 - hash(n) * 0.5; y > -L * 0.7; y -= 1.3) g.fillRect(-w / 2, y, w, 0.12);
  post(g, 0, -L * 0.72, -L, w * 1.08, BAMBOO.tape.map(v => Math.min(255, v + 18)), BAMBOO.tape.map(v => v * 0.72));
  g.restore();
}
function paintCrestSign(g, d) {
  seat(g, 2.2, d, 2);
  post(g, 0, 0.2, -6.4, 0.5, STEEL.lit, STEEL.mid);
  const D = 3.1, cy = -9;
  const dia = s => { g.beginPath(); g.moveTo(0, cy - s); g.lineTo(s, cy); g.lineTo(0, cy + s); g.lineTo(-s, cy); g.closePath(); };
  g.fillStyle = '#3b3a36'; dia(D + 0.12); g.fill();
  const gr = g.createLinearGradient(-D, cy - D, D, cy + D);
  gr.addColorStop(0, '#ffd84a'); gr.addColorStop(0.55, '#f2c230'); gr.addColorStop(1, '#d6a417');
  g.fillStyle = gr; dia(D); g.fill();
  g.strokeStyle = '#1c1917'; g.lineWidth = 0.26; dia(D - 0.5); g.stroke();
  g.fillStyle = '#1c1917'; g.beginPath();
  g.moveTo(-d * 1.3, cy - 0.35); g.lineTo(d * 0.2, cy - 0.35); g.lineTo(d * 0.2, cy - 1.2); g.lineTo(d * 1.6, cy); g.lineTo(d * 0.2, cy + 1.2); g.lineTo(d * 0.2, cy + 0.35); g.lineTo(-d * 1.3, cy + 0.35); g.closePath(); g.fill();
  g.save(); g.translate(0, cy - D); g.rotate(Math.PI / 4); snowEdge(g, 0.2, D * 1.35, 0, 0.42, d + 3); g.restore();
  g.save(); g.translate(0, cy - D); g.rotate(-Math.PI / 4); snowEdge(g, -D * 0.9, -0.2, 0, 0.28, d + 7); g.restore();
  bamboo(g, -1.9, 0.3, 1.6, -5.2, 0.36, 1);
  bamboo(g, 1.9, 0.3, -1.6, -5.2, 0.36, 2);
  for (const x of [-1.9, 1.9]) { g.fillStyle = hex(SNOW); g.beginPath(); g.ellipse(x, 0.15, 0.6, 0.25, 0, 0, 7); g.fill(); }
}
export function drawCrestSign(g, u, d, dpr = 1) {
  const box = { x0: -4.5, x1: 4.5, y0: -13, y1: 1.6 };
  g.fillStyle = SHADE + '.28)'; g.beginPath(); g.ellipse(1.8 * u, 0.7 * u, 3 * u, 0.9 * u, 0.1, 0, 7); g.fill();
  const sp = sprite(`crestsign|${d}`, u, dpr, f => paintCrestSign(f, d), box, 0.5);
  if (!sp) { g.save(); g.scale(u, u); paintCrestSign(g, d); g.restore(); return; }
  g.drawImage(sp.pic, sp.ox, sp.oy, sp.W, sp.H);
}


export function ropeLine(g, u, pts, n) {
  const H = 3.6, tops = pts.map(([x, y], i) => { const lean = (hash(n + i * 1.9) - 0.5) * 0.5; return [x + lean * u, y - H * u]; });
  const sag = 0.9 * u, tie = 0.75;
  const rope = (dx, dy) => {
    g.beginPath();
    tops.forEach(([x, y], i) => { const Y = y + tie * u + dy; if (!i) g.moveTo(x + dx, Y); else { const [px, py] = tops[i - 1]; g.quadraticCurveTo((px + x) / 2 + dx, (py + y) / 2 + tie * u + sag * 2 + dy, x + dx, Y); } });
  };
  g.strokeStyle = SHADE + '.3)'; g.lineWidth = 0.16 * u; g.save(); g.translate(1.6 * u, 2.2 * u); rope(0, 0); g.stroke(); g.restore();
  pts.forEach(([x, y], i) => {
    g.fillStyle = SHADE + '.3)'; g.beginPath(); g.ellipse(x + 0.35 * u, y + 0.15 * u, 0.7 * u, 0.28 * u, 0, 0, 7); g.fill();
    g.save(); g.scale(u, u); bamboo(g, x / u, y / u, tops[i][0] / u, tops[i][1] / u, 0.36, n + i); g.restore();
    g.fillStyle = hex(SNOW); g.beginPath(); g.ellipse(x, y + 0.05 * u, 0.55 * u, 0.22 * u, 0, 0, 7); g.fill();
  });
  g.lineCap = 'round';
  g.strokeStyle = 'rgba(60,46,20,.7)'; g.lineWidth = 0.2 * u; rope(0, 0.03 * u); g.stroke();
  g.strokeStyle = '#e8c23a'; g.lineWidth = 0.13 * u; rope(0, 0); g.stroke();
  g.strokeStyle = '#1c1917'; g.lineWidth = 0.13 * u; g.setLineDash([0.25 * u, 0.9 * u]); rope(0, 0); g.stroke(); g.setLineDash([]);
}


export function drawFinish(g, u, sx, y, t, font, colors, part = 'all', own = null) {
  const { red, ink } = colors, L = sx(own ? own.from : 10), R = sx(own ? own.to : 90), W = R - L;
  if (part !== 'cloth') finishBase(g, u, L, R, W, y, part !== 'line' && !(own && !own.posts));
  if (part === 'all' || part === 'cloth') { if (own && own.before) own.before(g, u, sx, y); const cloth = () => finishCloth(g, u, sx, L, R, W, y - (own ? own.up : 0) * u, t, font, red, ink); if (own && own.wrap) own.wrap(cloth); else cloth(); }
}
function finishBase(g, u, L, R, W, y, posts) {
  g.fillStyle = SHADE + '.3)'; g.fillRect(L, y + 0.3 * u, W, 1.1 * u);
  g.fillStyle = 'rgba(200,50,42,.32)'; g.beginPath(); g.moveTo(L, y + 0.15 * u);
  for (let i = 0; i <= 24; i++) g.lineTo(L + W * i / 24, y + (0.05 + 0.12 * hash(i * 1.3)) * u);
  for (let i = 24; i >= 0; i--) g.lineTo(L + W * i / 24, y + (0.62 + 0.12 * hash(i * 2.1)) * u);
  g.closePath(); g.fill();
  g.fillStyle = 'rgba(200,50,42,.22)';
  for (let i = 0; i < 18; i++) { g.beginPath(); g.arc(L + W * hash(i * 3.7), y + (0.35 + (hash(i * 5.1) - 0.5) * 2) * u, (0.06 + 0.1 * hash(i)) * u, 0, 7); g.fill(); }
  if (posts) for (const x of [L, R]) finishPost(g, u, x, y);
}
export function finishPost(g, u, x, y, stands = true) {
  g.save(); g.translate(x, y); g.scale(u, u);
  if (stands) seat(g, 1.2, x, 2);
  post(g, 0, 0.2, -7.6, 1.1, [70, 96, 130], [22, 38, 58]);
  g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(-0.55, -2.2, 1.1, 0.3);
  g.fillStyle = '#c9a55b'; g.beginPath(); g.ellipse(0, -7.6, 0.6, 0.22, 0, 0, 7); g.fill();
  if (stands) snowEdge(g, -0.55, 0.55, -7.6, 0.3, x);
  g.restore();
}
function finishCloth(g, u, sx, L, R, W, y, t, font, red, ink) {
  const top = y - 6.8 * u, bot = y - 2.9 * u, sagT = 0.55 * u, sagB = 0.95 * u, k = 16;
  const bw = BLOW.x == null ? 1 : 0.5 + 0.8 * Math.min(1.6, Math.abs(BLOW.x)), bf = BLOW.x == null ? 2.2 : 1.6 + 1.6 * Math.min(1.6, Math.abs(BLOW.x));
  const at = (i, base, sag) => { const f = i / k; return base + sag * Math.sin(Math.PI * f) + Math.sin(t * bf + f * 9 * Math.sign(BLOW.x || 1)) * 0.12 * bw * u * Math.sin(Math.PI * f); };
  const cloth = () => {
    g.beginPath(); g.moveTo(L + 0.5 * u, at(0, top, sagT));
    for (let i = 1; i <= k; i++) g.lineTo(L + 0.5 * u + (W - u) * i / k, at(i, top, sagT));
    for (let i = k; i >= 0; i--) g.lineTo(L + 0.5 * u + (W - u) * i / k, at(i, bot, sagB));
    g.closePath();
  };
  g.save(); g.shadowColor = 'rgba(30,50,80,.22)'; g.shadowOffsetX = 0.7 * u; g.shadowOffsetY = 0.9 * u;
  const gr = g.createLinearGradient(0, top, 0, bot + sagB);
  gr.addColorStop(0, '#d9463b'); gr.addColorStop(1, red);
  g.fillStyle = gr; cloth(); g.fill(); g.restore();
  g.save(); cloth(); g.clip();
  const fg = g.createLinearGradient(L, 0, R, 0);
  for (let i = 0; i <= 12; i++) fg.addColorStop(i / 12, i % 2 ? `rgba(90,10,10,${(0.08 + 0.06 * hash(i)).toFixed(3)})` : `rgba(255,255,255,${(0.04 + 0.05 * hash(i + 9)).toFixed(3)})`);
  g.save(); g.translate(Math.sin(t * 1.3) * 0.25 * u, 0); g.fillStyle = fg; g.fillRect(L - u, top - u, W + 2 * u, 7 * u); g.restore();
  g.strokeStyle = 'rgba(90,10,10,.28)'; g.lineWidth = 0.14 * u;
  for (const [x, s] of [[L + 0.5 * u, 1], [R - 0.5 * u, -1]]) for (let j = 0; j < 3; j++) {
    g.beginPath(); g.moveTo(x, top + (0.6 + j * 1.2) * u); g.quadraticCurveTo(x + s * 2 * u, top + (1 + j * 1.1) * u, x + s * (4.5 + j) * u, top + (1.8 + j * 0.6) * u); g.stroke();
  }
  g.strokeStyle = 'rgba(255,250,240,.9)'; g.lineWidth = 0.28 * u;
  g.beginPath(); for (let i = 0; i <= k; i++) { const X = L + 0.5 * u + (W - u) * i / k, Y = at(i, top, sagT) + 0.2 * u; if (!i) g.moveTo(X, Y); else g.lineTo(X, Y); } g.stroke();
  g.beginPath(); for (let i = 0; i <= k; i++) { const X = L + 0.5 * u + (W - u) * i / k, Y = at(i, bot, sagB) - 0.2 * u; if (!i) g.moveTo(X, Y); else g.lineTo(X, Y); } g.stroke();
  g.restore();
  g.strokeStyle = ink; g.lineWidth = 0.12 * u;
  g.beginPath(); for (const x of [L, R]) for (const yy of [top + 0.3 * u, bot - 0.2 * u]) { g.moveTo(x, yy); g.lineTo(x + (x === L ? 0.7 : -0.7) * u, yy); } g.stroke();
  g.fillStyle = '#fbf6e8'; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('FINISH', sx(50), (at(k / 2, top, sagT) + at(k / 2, bot, sagB)) / 2 + 0.05 * u);
}


export function kickerKit(g, u, w, L, n) {
  g.strokeStyle = SHADE + '.4)'; g.lineWidth = 0.12 * u; g.lineCap = 'round';
  g.beginPath();
  for (const side of [-1, 1]) for (let i = 0; i < 5; i++) {
    const f = (i + 0.5 + (hash(n + i + side) - 0.5) * 0.5) / 5, y = -L + L * f, x = side * (w * (0.78 + 0.22 * f) + 0.3 * u);
    g.moveTo(x, y - 0.25 * u); g.lineTo(x + side * 0.55 * u, y + 0.35 * u);
  }
  g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 0.1 * u; g.beginPath();
  for (let i = 1; i < 4; i++) { const y = -L * i / 4; g.moveTo(-w * 0.6, y); g.quadraticCurveTo(0, y + 0.35 * u, w * 0.6, y); }
  g.stroke();
  for (const side of [-1, 1]) {
    const x = side * (w + 0.5 * u);
    g.save(); g.translate(x, 0); g.scale(u, u);
    g.fillStyle = SHADE + '.35)'; g.beginPath(); g.ellipse(0.6, 0.35, 0.9, 0.3, 0.3, 0, 7); g.fill();
    post(g, 0, 0.1, -2.6, 0.3, WOODC.lit, WOODC.dark);
    post(g, 0, -1.9, -2.7, 0.34, [250, 130, 50], [196, 80, 20]);
    g.fillStyle = hex(SNOW); g.beginPath(); g.ellipse(0, 0.05, 0.45, 0.18, 0, 0, 7); g.fill();
    g.restore();
  }
}

export function paintSample(g, u, what, a = 'narrow', b = 'wide') {
  g.save(); g.scale(u, u);
  if (what === 'tower') paintTower(g, 1, 1.5, '#d9822b', 7);
  else if (what === 'sign') paintSign(g, a, b, 1);
  else if (what === 'crest') paintCrestSign(g, 1);
  g.restore();
}

export { seat, snowEdge, post, bamboo, hash, hex, STEEL, SNOW, SNOW_SH, SHADE };
