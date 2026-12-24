
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const SPRAY = { amount: 1 };
const R = Math.random, MOST = 260;

let PUFFS = null;
export function puffs() {
  if (PUFFS !== null) return PUFFS || null;
  const px = 64, make = c => {
    const cv = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(px, px) : (typeof document !== 'undefined' && document.createElement ? Object.assign(document.createElement('canvas'), { width: px, height: px }) : null), g = cv && cv.getContext('2d');
    if (!g || !g.createRadialGradient) return null;
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4, d = i ? 5 + (i * 37 % 9) : 0, r = i ? 13 + (i * 53 % 7) : 26, x = px / 2 + Math.cos(a) * d, y = px / 2 + Math.sin(a) * d, gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(${c},.34)`); gr.addColorStop(0.5, `rgba(${c},.15)`); gr.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = gr; g.fillRect(0, 0, px, px);
    }
    return cv;
  };
  const w = make('255,255,255'), s = make('128,152,190');
  return (PUFFS = w && s ? { w, s } : false) || null;
}

const list = s => s.snowfly || (s.snowfly = []);
function fly(s, soft, x, y, z, vx, vy, vz, r, life, thick = 0) { const L = list(s); if (L.length >= MOST) L.shift(); L.push({ soft, x, y, z, vx, vy, vz, r, life, thick, age: 0, a: R() * 6.3 }); }

export function burst(s, at, n, hard, on = [0, 0], fine = false) {
  for (let i = 0; i < n * SPRAY.amount; i++) {
    const a = R() * Math.PI * 2, v = (2 + 9 * R()) * hard, soft = fine ? i % 4 === 0 : i % 5 < 3;
    fly(s, soft, at[0] + Math.cos(a) * 0.9 * R(), at[1] + Math.sin(a) * 0.7 * R(), 0.3 + 0.8 * R(), Math.cos(a) * v * (soft ? 1 : 1.5) + on[0] * (0.2 + 0.3 * R()), Math.sin(a) * v * 0.7 * (soft ? 1 : 1.5) + on[1] * (0.2 + 0.3 * R()), (2 + 6 * R()) * hard, soft ? (fine ? 0.24 + 0.2 * R() : 0.4 + 0.5 * R()) : 0.05 + 0.07 * R(), soft ? 0.5 + 0.5 * R() : 0.4 + 0.4 * R());
  }
}

export function sprayStep(s, now, here, vel, out, q) {
  const dt = s.sprayT == null ? 0 : now - s.sprayT; s.sprayT = now;
  if (dt < 0 || dt > 0.4) { s.snowfly = []; return; }
  const L = list(s);
  for (const p of L) {
    p.age += dt;
    const k = Math.exp(-dt * (p.soft ? p.thick ? 2.4 : 4.2 : 1.1));
    p.vx *= k; p.vy *= k; p.x += p.vx * dt; p.y += p.vy * dt; p.vz = p.soft ? p.vz * k - 2 * dt : p.vz - 26 * dt; p.z = Math.max(0, p.z + p.vz * dt);
    if (p.soft) p.r += dt * (0.7 + 0.9 * (1 - p.age / p.life));
  }
  for (let i = L.length - 1; i >= 0; i--) if (L[i].age >= L[i].life) L.splice(i, 1);
  if (!dt || q.up) return;
  const many = (rate, f) => { let n = rate * dt * SPRAY.amount; n = Math.floor(n) + (R() < n % 1 ? 1 : 0); for (let i = 0; i < n; i++) f(); };
  if (q.down) {
    if (q.left > 0.02) many(150 * q.left, () => { const a = R() * Math.PI * 2, soft = R() < 0.6; fly(s, soft, here[0] + out.chest.c[0] * R() + Math.cos(a) * 1.6, here[1] + out.chest.c[1] * R() + Math.sin(a) * 1.2 + 0.8, 0.2, vel[0] * 0.55 + Math.cos(a) * 5, vel[1] * (0.45 + 0.4 * R()) + Math.sin(a) * 3, 2 + 5 * R(), soft ? 0.35 + 0.4 * R() : 0.05 + 0.06 * R(), 0.35 + 0.4 * R()); });
    return;
  }
  const deep = q.on === 'deep', ice = q.on === 'ice', fast = clamp(q.speed / 45, 0, 1.3), bite = clamp((Math.abs(q.hard) - 0.22) / 0.7, 0, 1) * fast, power = Math.min(1.3, bite + q.skid * 1.1);
  const off = [-1, 1].map(sd => { const b = out.boots[sd > 0 ? 1 : 0], load = Math.sign(q.hard) === -sd ? 1 : 0.45; return { b, load, sd }; });
  if (power > 0.03) {
    const away = q.skid > 0.3 ? -(q.side || 1) : -Math.sign(q.hard);
    for (const { b, load } of off) {
      many((ice ? 25 : 95) * power * load * (q.much || 1), () => {
        const y = -3.3 + (q.much ? 6.4 : 4.6) * R(), v = (3 + 9 * R()) * (0.5 + power) * (q.much ? 1.5 : 1);
        fly(s, true, here[0] + b.c[0] + b.sf[0] * y + away * 0.25, here[1] + b.c[1] + b.sf[1] * y, 0.1, vel[0] * 0.5 + away * v * Math.abs(b.ss[0]), vel[1] * ((q.carry || 0.45) + 0.2 * R()) + away * v * b.ss[1], (1.5 + 5 * R()) * (0.4 + power), (q.much ? 0.5 : 0.22) + 0.3 * R() * (0.5 + power), (q.much ? 0.5 : 0.3) + 0.35 * R(), q.much ? 1 : 0);
      });
      many(80 * power * load * (q.much || 1), () => {
        const y = -3.2 + (q.much ? 6.4 : 5) * R(), v = (6 + 15 * R()) * (0.5 + power);
        fly(s, false, here[0] + b.c[0] + b.sf[0] * y, here[1] + b.c[1] + b.sf[1] * y, 0.1, vel[0] * 0.5 + away * v * Math.abs(b.ss[0]), vel[1] * ((q.carry || 0.5) + 0.25 * R()) + away * v * b.ss[1], (3 + 7 * R()) * (0.4 + power), 0.04 + 0.06 * R(), 0.3 + 0.35 * R());
      });
    }
  }
  if (q.wall && q.wall.q > 0.08) {
    const w = q.wall, up = -w.dir, k = w.q * Math.min(1.2, fast);
    for (const { b } of off) {
      many(150 * k, () => { const y = -3.4 + 4.6 * R(), v = (7 + 13 * R()) * (0.5 + 0.7 * k); fly(s, true, here[0] + b.c[0] + b.sf[0] * y + up * 0.3, here[1] + b.c[1] + b.sf[1] * y, 0.2, vel[0] * 0.55 + up * v, vel[1] * (0.4 + 0.22 * R()), (3 + 7 * R()) * k, 0.2 + 0.24 * R(), 0.45 + 0.45 * R(), 1); });
      many(110 * k, () => { const y = -3.2 + 5 * R(), v = (9 + 20 * R()) * (0.4 + 0.7 * k); fly(s, false, here[0] + b.c[0] + b.sf[0] * y, here[1] + b.c[1] + b.sf[1] * y, 0.2, vel[0] * 0.5 + up * v, vel[1] * (0.45 + 0.25 * R()), (4 + 10 * R()) * k, 0.045 + 0.06 * R(), 0.35 + 0.4 * R()); });
    }
    const h = out.hands[w.dir > 0 ? 1 : 0]; if (h && h.hd) many(70 * k, () => fly(s, R() < 0.6, here[0] + h.hd[0], here[1] + h.hd[1], 0.15, vel[0] * 0.5 + (R() - 0.5) * 5, vel[1] * (0.35 + 0.2 * R()), 1.5 + 3.5 * R(), 0.07 + 0.13 * R(), 0.3 + 0.3 * R()));
  }
  if (deep) for (const { b, sd } of off) many(80 * Math.min(1, fast), () => { const y = 2.6 - 5 * R(); fly(s, true, here[0] + b.c[0] + b.sf[0] * y + sd * 0.3, here[1] + b.c[1] + b.sf[1] * y, 0.2, vel[0] * 0.6 + sd * (3 + 6 * R()), vel[1] * (0.5 + 0.2 * R()), 3 + 6 * R(), 0.35 + 0.45 * R(), 0.4 + 0.4 * R()); });
  else if (fast > 0.6 && !ice) for (const { b } of off) many(16 * (fast - 0.5), () => fly(s, true, here[0] + b.c[0] - b.sf[0] * 3.3, here[1] + b.c[1] - b.sf[1] * 3.3, 0.1, vel[0] * 0.55, vel[1] * 0.5, 1 + 2 * R(), 0.16 + 0.16 * R(), 0.35 + 0.2 * R()));
}

export function drawSpray(g, u, s, here, over, near = 1.6) {
  const L = s.snowfly, img = puffs(); if (!L || !L.length || !img) return;
  const ga = g.globalAlpha;
  for (const p of L) {
    const x = p.x - here[0], y = p.y - here[1], q = p.age / p.life;
    if ((y > near) !== over) continue;
    if (p.soft) {
      const a = Math.min(1, q * 9 + 0.25) * (1 - q) ** 1.3, r = p.r * 2.3, sy = y - p.z * 0.55;
      if (!over) { g.globalAlpha = ga * a * 0.28; g.drawImage(img.s, (x + p.z * 0.4 - r) * u, (y + p.z * 0.25 - r * 0.7) * u, r * 2 * u, r * 1.4 * u); }
      g.globalAlpha = ga * a * (p.thick ? 0.66 * (1 - 0.7 * q) : 0.42); g.drawImage(img.s, (x - r * 0.86) * u, (sy - r * 0.8) * u, r * 2 * u, r * 2 * u);
      g.globalAlpha = ga * a * (over && !p.thick ? 0.6 : 0.95); g.drawImage(img.w, (x - r) * u, (sy - r) * u, r * 2 * u, r * 2 * u);
    } else {
      const a = Math.min(1, (1 - q) * 2), sy = y - p.z * 0.55;
      g.globalAlpha = ga * a * 0.45; g.fillStyle = '#7f98bd'; g.beginPath(); g.arc((x + 0.05) * u, (sy + 0.05) * u, p.r * 1.25 * u, 0, 7); g.fill();
      g.globalAlpha = ga * a; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x * u, sy * u, p.r * u, 0, 7); g.fill();
    }
  }
  g.globalAlpha = ga;
}

export function drawBank(g, u, grow, side) {
  const img = puffs(); if (!img) return;
  const ga = g.globalAlpha, H = n => { const s = Math.sin(n * 91.7 + 13.1) * 43758.5453; return s - Math.floor(s); };
  for (const lit of [false, true]) for (let i = 0; i < 22; i++) {
    const q = (i % 11 + 0.5 + 0.6 * (H(i) - 0.5)) / 11 * 2 - 1, r = (0.75 + 0.55 * H(i * 3 + 1)) * (0.45 + 0.55 * grow) * (1 - 0.45 * q * q), x = q * 3.7 + side * 0.35, y = 1.75 + 0.35 * grow + 0.3 * q * q + 0.35 * (H(i * 5 + 2) - 0.5);
    g.globalAlpha = ga * Math.min(1, grow * 1.6) * (lit ? 0.95 : 0.55);
    if (lit) g.drawImage(img.w, (x - r * 1.5) * u, (y - r * 1.05) * u, r * 3 * u, r * 2 * u);
    else g.drawImage(img.s, (x + 0.22 - r * 1.6) * u, (y + 0.3 - r * 1.05) * u, r * 3.2 * u, r * 2.1 * u);
  }
  g.globalAlpha = ga;
}
