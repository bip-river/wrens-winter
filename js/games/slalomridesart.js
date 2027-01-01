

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
