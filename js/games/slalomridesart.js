import { railX, railSlope } from './slalomrides.js';

const hash = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

function along(g, r, sx, sy, o, a = r.y0, b = r.y1, dy = 0) {
  g.beginPath();
  for (let i = 0, n = Math.max(6, Math.ceil((b - a) / 4)); i <= n; i++) {
    const y = a + (b - a) * i / n, s = railSlope(r, y), c = 1 / Math.hypot(1, s);
    const X = sx(railX(r, y) + o * c), Y = sy(y - o * s * c + dy);
    i ? g.lineTo(X, Y) : g.moveTo(X, Y);
  }
}
export function drawRail(g, u, r, sx, sy, top, bottom) {
  if (r.y1 + 8 < top || r.y0 - 14 > bottom) return;
  g.save(); g.lineCap = 'butt'; g.lineJoin = 'round';
  const line = (o, w, c, a, b, dy) => { g.strokeStyle = c; g.lineWidth = w * u; along(g, r, sx, sy, o, a, b, dy); g.stroke(); };
  const n = r.x0 * 3.1 + r.y0, x0 = sx(r.x0), y0 = sy(r.y0);
  const ramp = (w, L) => {
    const gr = g.createLinearGradient(0, y0 - L * u, 0, y0 + 1.5 * u);
    gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,.9)'); gr.addColorStop(1, '#ffffff');
    g.fillStyle = 'rgba(104,132,168,.3)'; g.beginPath(); g.moveTo(x0 + w * 0.7 * u, y0 - L * 0.7 * u); g.quadraticCurveTo(x0 + (w + 1.6) * u, y0 - 2 * u, x0 + (w + 1.2) * u, y0 + 2.4 * u); g.lineTo(x0, y0 + 2 * u); g.fill();
    g.fillStyle = gr; g.beginPath(); g.moveTo(x0 - w * 0.75 * u, y0 - L * u); g.lineTo(x0 + w * 0.75 * u, y0 - L * u);
    g.quadraticCurveTo(x0 + w * 1.05 * u, y0 - L * 0.4 * u, x0 + w * u, y0 + 0.6 * u); g.quadraticCurveTo(x0, y0 + 2.4 * u, x0 - w * u, y0 + 0.6 * u);
    g.quadraticCurveTo(x0 - w * 1.05 * u, y0 - L * 0.4 * u, x0 - w * 0.75 * u, y0 - L * u); g.fill();
  };
  if (r.kind === 'rail') {
    line(2.6, 0.9, 'rgba(84,112,150,.34)', r.y0, r.y1, 1.6);
    for (let y = r.y0 + 6; y < r.y1; y += 13) { const X = sx(railX(r, y)), Y = sy(y); g.strokeStyle = '#4b5563'; g.lineWidth = 0.7 * u; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + 1.4 * u, Y + 1.6 * u); g.stroke(); }
    line(0, 1.7, '#7d1c17'); line(-0.1, 1.35, '#c8322a'); line(-0.38, 0.36, 'rgba(255,220,212,.9)');
    ramp(2.6, 9);
  } else if (r.kind === 'box') {
    line(1.5, 6.4, 'rgba(84,112,150,.32)', r.y0, r.y1, 1.4);
    line(0.25, 5.4, '#1b3a5e'); line(-0.1, 4.7, '#e9eef4'); line(-0.1, 3.9, '#f8fafc');
    for (const o of [-1.1, 0, 1.1]) line(o, 0.09, 'rgba(70,96,130,.35)');
    line(-2.35, 0.34, '#c8322a'); line(2.15, 0.34, '#c8322a');
    ramp(3.6, 9);
  } else {
    line(1.7, 4.2, 'rgba(84,112,150,.3)', r.y0 + 1, r.y1 + 1, 1.6);
    const birch = r.kind === 'birch';
    if (birch) { line(0, 4.4, '#8b8a86'); line(-0.16, 3.9, '#d9d6cd'); line(-0.8, 1.9, '#f1eee6'); line(-1.6, 0.4, '#ffffff'); }
    else { line(0, 4.5, '#3c2c21'); line(-0.18, 3.9, '#6a4c38'); line(-0.75, 1.9, '#8f6b50'); line(-1.55, 0.5, '#b08c6e'); }
    if (birch) for (let y = r.y0 + 3, i = 0; y < r.y1 - 1; y += 1.7 + 2.6 * hash(n + i * 2.2), i++) {
      const sd = hash(n + i * 3.9) < 0.5 ? -1 : 1, o = sd * (1.25 + 0.5 * hash(n + i)), X = sx(railX(r, y) + o), Y = sy(y), w = (0.3 + 0.55 * hash(n + i * 6.1)) * u;
      g.strokeStyle = `rgba(52,46,44,${(0.5 + 0.35 * hash(n + i * 4.4)).toFixed(2)})`; g.lineWidth = (0.16 + 0.22 * hash(n + i * 8.8)) * u; g.beginPath(); g.moveTo(X - w, Y); g.quadraticCurveTo(X, Y + 0.18 * u, X + w, Y); g.stroke();
    }
    if (!birch) for (let i = 0; i < 9; i++) {
      const o = -1.8 + 3.7 * hash(n + i * 1.3), a = r.y0 + (r.y1 - r.y0) * hash(n + i * 2.7) * 0.8, b = Math.min(r.y1, a + 8 + 22 * hash(n + i * 5.1));
      line(o, 0.12, 'rgba(40,26,18,.5)', a, b);
    }
    line(-0.1, 1.45, '#d9b98d', r.y0, r.y1 - 0.5); line(-0.35, 0.5, '#ecd4ae', r.y0, r.y1 - 0.5); line(0.42, 0.1, 'rgba(120,84,50,.55)', r.y0 + 2, r.y1 - 2); line(-0.1, 0.07, 'rgba(120,84,50,.4)', r.y0 + 5, r.y1 - 6);
    for (let i = 0; i < 5; i++) {
      const y = r.y0 + 10 + (r.y1 - r.y0 - 18) * (i + 0.6 * hash(n + i)) / 5, sd = hash(n + i * 3.3) < 0.5 ? -1 : 1, X = sx(railX(r, y) + sd * 2), Y = sy(y), l = (1.2 + 1.2 * hash(n + i * 7)) * u;
      g.lineCap = 'round'; g.strokeStyle = 'rgba(84,112,150,.28)'; g.lineWidth = 0.8 * u; g.beginPath(); g.moveTo(X, Y + 0.8 * u); g.lineTo(X + sd * l + 0.6 * u, Y + 1.5 * u); g.stroke();
      g.strokeStyle = birch ? '#a9a59b' : '#4d392b'; g.lineWidth = 0.75 * u; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + sd * l, Y + 0.7 * u); g.stroke();
      g.strokeStyle = '#d9b98d'; g.lineWidth = 0.4 * u; g.beginPath(); g.moveTo(X + sd * l, Y + 0.7 * u); g.lineTo(X + sd * (l + 0.12 * u), Y + 0.74 * u); g.stroke();
    }
    g.lineCap = 'round';
    for (let i = 0; i < 6; i++) { const a = r.y0 + 6 + (r.y1 - r.y0 - 20) * hash(n + i * 9.1), b = a + 5 + 9 * hash(n + i * 4.7), sd = i % 2 ? 1 : -1; line(sd * 2.15, 0.95, '#ffffff', a, b); line(sd * 2.5, 0.2, 'rgba(150,172,198,.5)', a, b); }
    g.lineCap = 'butt';
    const X = sx(railX(r, r.y1)), Y = sy(r.y1);
    g.fillStyle = '#3c2c21'; g.beginPath(); g.ellipse(X, Y, 2.25 * u, 1.15 * u, 0, 0, 7); g.fill();
    g.fillStyle = '#dcb988'; g.beginPath(); g.ellipse(X, Y + 0.08 * u, 1.9 * u, 0.92 * u, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(140,98,58,.7)'; g.lineWidth = 0.1 * u; for (const k of [0.72, 0.46, 0.2]) { g.beginPath(); g.ellipse(X, Y + 0.08 * u, 1.9 * k * u, 0.92 * k * u, 0, 0, 7); g.stroke(); }
    ramp(3, 10);
  }
  g.restore();
}

export function drawRoll(g, u, r, sx, sy, X0, X1) {
  const y = sy(r.y), lip = x => y + (Math.sin(x * 0.11 + r.y) * 0.9 + Math.sin(x * 0.31 + r.y * 2) * 0.35) * u, a = Math.floor(X0 / u) - 2, b = Math.ceil(X1 / u) + 2;
  const band = (d0, d1, fill) => { g.fillStyle = fill; g.beginPath(); for (let x = a; x <= b; x += 2) g.lineTo(sx(x), lip(x) + d0 * u); for (let x = b; x >= a; x -= 2) g.lineTo(sx(x), lip(x) + d1 * u); g.closePath(); g.fill(); };
  const up = g.createLinearGradient(0, y - 13 * u, 0, y);
  up.addColorStop(0, 'rgba(150,174,204,0)'); up.addColorStop(0.3, 'rgba(150,174,204,.34)'); up.addColorStop(0.62, 'rgba(255,253,244,.55)'); up.addColorStop(1, '#ffffff');
  band(-13, 0, up);
  const dn = g.createLinearGradient(0, y - 0.8 * u, 0, y + 7.5 * u);
  dn.addColorStop(0, 'rgba(96,124,160,.62)'); dn.addColorStop(0.3, 'rgba(112,140,174,.36)'); dn.addColorStop(1, 'rgba(130,156,188,0)');
  band(0, 8.5, dn);
  g.strokeStyle = '#ffffff'; g.lineWidth = 0.7 * u; g.beginPath(); for (let x = a; x <= b; x += 2) g.lineTo(sx(x), lip(x) - 0.25 * u); g.stroke();
  g.lineWidth = 0.2 * u;
  for (const d of [2.4, 4.8, 7.8]) { g.strokeStyle = `rgba(112,142,178,${0.34 - d * 0.028})`; g.beginPath(); let on = false; for (let x = a; x <= b; x += 1.5) { if (Math.sin(x * 0.23 + d * 3) + Math.sin(x * 0.09 + d) > 1.1) { on = false; continue; } const Y = lip(x) - d * u; on ? g.lineTo(sx(x), Y) : g.moveTo(sx(x), Y); on = true; } g.stroke(); }
}

export function drawBig(g, u, r) {
  const w = r.half * u, L = 17 * u, b = w * 0.8;
  const sh = g.createLinearGradient(0, 0, 0, 7 * u);
  sh.addColorStop(0, 'rgba(76,104,142,.6)'); sh.addColorStop(0.5, 'rgba(96,124,160,.24)'); sh.addColorStop(1, 'rgba(110,135,165,0)');
  g.fillStyle = sh; g.beginPath(); g.moveTo(-w, 0); g.quadraticCurveTo(0, 1.6 * u, w, 0); g.lineTo(w + 3 * u, 6 * u); g.quadraticCurveTo(2 * u, 8.4 * u, -w * 0.9, 5 * u); g.closePath(); g.fill();
  for (const sd of [-1, 1]) {
    const gr = g.createLinearGradient(0, -L, 0, 0);
    gr.addColorStop(0, 'rgba(120,146,180,0)'); gr.addColorStop(1, sd > 0 ? 'rgba(92,120,156,.68)' : 'rgba(178,196,216,.7)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(sd * b, -L); g.lineTo(sd * w, 0); g.lineTo(sd * (w + (sd > 0 ? 2.3 : 1.2) * u), 0.9 * u); g.closePath(); g.fill();
  }
  const f = g.createLinearGradient(0, -L, 0, 0);
  f.addColorStop(0, 'rgba(226,235,244,0)'); f.addColorStop(0.25, 'rgba(222,232,242,.75)'); f.addColorStop(0.7, '#f7fafc'); f.addColorStop(1, '#ffffff');
  g.fillStyle = f; g.beginPath(); g.moveTo(-b, -L); g.lineTo(b, -L); g.lineTo(w, 0); g.quadraticCurveTo(0, 1.6 * u, -w, 0); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(46,96,170,.42)'; g.lineWidth = 0.34 * u; g.lineCap = 'round';
  for (const k of [-0.62, 0.62]) { g.beginPath(); g.moveTo(b * k, -L * 0.86); g.lineTo(w * k, -0.6 * u); g.stroke(); }
  g.strokeStyle = r.used ? 'rgba(40,90,170,.3)' : 'rgba(40,90,170,.8)'; g.lineWidth = 0.7 * u;
  g.beginPath(); g.moveTo(-w * 0.97, -0.1 * u); g.quadraticCurveTo(0, 1.45 * u, w * 0.97, -0.1 * u); g.stroke();
  g.strokeStyle = '#ffffff'; g.lineWidth = 0.32 * u; g.beginPath(); g.moveTo(-w * 0.94, -0.95 * u); g.quadraticCurveTo(0, 0.6 * u, w * 0.94, -0.95 * u); g.stroke();
}
