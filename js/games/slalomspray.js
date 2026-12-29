
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const SPRAY = { amount: 1, light: null };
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

const KINDS = 12, LUMP = [0, 6], WISP = [6, 9], SCATTER = [9, 12];
let CLOUDS = null;
export function clouds() {
  if (CLOUDS !== null) return CLOUDS || null;
  const N = 80, sheet = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(N * KINDS, N) : (typeof document !== 'undefined' && document.createElement ? Object.assign(document.createElement('canvas'), { width: N * KINDS, height: N }) : null), g = sheet && sheet.getContext('2d');
  if (!g || !g.createImageData || !g.putImageData) { CLOUDS = false; return null; }
  const im = g.createImageData(N * KINDS, N), D = im && im.data; if (!D) { CLOUDS = false; return null; }
  const H = (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); }, e = t => t * t * (3 - 2 * t);
  const noise = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), u = e(x - i), v = e(y - j), a = H(i, j, s), b = H(i + 1, j, s), c = H(i, j + 1, s), d = H(i + 1, j + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
  const fine = (x, y, s) => 0.5 * noise(x, y, s) + 0.27 * noise(x * 2.1, y * 2.1, s + 3) + 0.15 * noise(x * 4.3, y * 4.3, s + 7) + 0.08 * noise(x * 8.7, y * 8.7, s + 11);
  const F = new Float32Array(N * N);
  for (let k = 0; k < KINDS; k++) {
    const wisp = k >= WISP[0] && k < WISP[1], scatter = k >= SCATTER[0];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const X = (x / N - 0.5) * 2, Y = (y / N - 0.5) * 2, n = fine(x / 13, y / 13, k * 17); let m = 0;
      if (wisp) m = 0.78 - Math.hypot(X * 0.8, (Y + 0.3 * Math.sin(X * 2.4 + k)) * 2.3); else for (let j = 0; j < 5; j++) m = Math.max(m, (j ? 0.44 : 0.62) + 0.14 * H(j, k, 1) - Math.hypot(X - (j ? Math.cos(j * 1.6 + k) * (0.24 + 0.24 * H(j, k, 2)) : 0), (Y - (j ? Math.sin(j * 1.6 + k) * (0.2 + 0.2 * H(j, k, 3)) : 0)) * 1.12));
      const edge = 1 - Math.max(0, Math.hypot(X, Y) - 0.72) / 0.26;
      F[y * N + x] = Math.max(0, Math.min(1, (m * 1.5 + (n - 0.5) * (wisp ? 1.5 : 1.25)) * 1.5)) * Math.max(0, Math.min(1, edge));
    }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const d = F[y * N + x], at = (dx, dy) => F[Math.max(0, Math.min(N - 1, y + dy)) * N + Math.max(0, Math.min(N - 1, x + dx))], lit = Math.max(0, Math.min(1, 0.66 + (at(3, 3) - at(-3, -3)) * 0.85 + (at(8, 8) - at(-8, -8)) * 0.35)), o = (y * N * KINDS + k * N + x) * 4;
      D[o] = 176 + 79 * lit; D[o + 1] = 195 + 60 * lit; D[o + 2] = 227 + 28 * lit; D[o + 3] = 255 * (scatter ? 0.16 * d : wisp ? 0.62 * d : 0.9 * d ** 1.15);
    }
  }
  g.putImageData(im, 0, 0);
  for (let k = SCATTER[0]; k < KINDS; k++) for (let i = 0; i < 46; i++) {
    const a = H(i, k, 5) * 6.2832, d = (H(i, k, 6) ** 0.7) * N * 0.44, x = k * N + N / 2 + Math.cos(a) * d, y = N / 2 + Math.sin(a) * d * 0.8, r = 0.5 + 1.5 * H(i, k, 7) ** 2.4;
    g.fillStyle = 'rgba(136,160,204,.55)'; g.beginPath(); g.arc(x + r * 0.5, y + r * 0.5, r, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  return (CLOUDS = { im: sheet, N });
}

const list = s => s.snowfly || (s.snowfly = []);
function fly(s, soft, x, y, z, vx, vy, vz, r, life, thick = 0) { const L = list(s); if (L.length >= MOST) L.shift(); const q = soft ? R() : 0, of = q < 0.5 ? LUMP : q < 0.74 ? WISP : SCATTER, k = soft ? of[0] + Math.floor(R() * (of[1] - of[0])) : 0, big = soft ? 0.55 + 1.5 * R() ** 2.6 : 1;
  L.push({ soft, x, y, z, vx, vy, vz, r: r * big, life: soft ? life * (0.75 + 0.35 * big) : life, thick, age: 0, a: soft ? (of === WISP ? Math.atan2(vy * 0.7, vx) + (R() - 0.5) * 0.9 : R() * 6.3) : 0, k, spin: (R() - 0.5) * 1.6, flip: R() < 0.5 ? -1 : 1, long: 0.8 + 0.5 * R() }); }

export function burst(s, at, n, hard, on = [0, 0], fine = false) {
  for (let i = 0; i < n * SPRAY.amount; i++) {
    const a = R() * Math.PI * 2, v = (2 + 9 * R()) * hard, soft = fine ? i % 4 === 0 : i % 5 < 3;
    fly(s, soft, at[0] + Math.cos(a) * 0.9 * R(), at[1] + Math.sin(a) * 0.7 * R(), 0.3 + 0.8 * R(), Math.cos(a) * v * (soft ? 1 : 1.5) + on[0] * (0.2 + 0.3 * R()), Math.sin(a) * v * 0.7 * (soft ? 1 : 1.5) + on[1] * (0.2 + 0.3 * R()), (2 + 6 * R()) * hard, soft ? (fine ? 0.24 + 0.2 * R() : 0.4 + 0.5 * R()) : 0.05 + 0.07 * R(), soft ? 0.5 + 0.5 * R() : 0.4 + 0.4 * R());
  }
}

export function thump(s, at, k, on = [0, 0]) {
  const n = (16 + 34 * k) * SPRAY.amount;
  for (let i = 0; i < n; i++) {
    const sd = i % 2 ? 1 : -1, soft = i % 5 < 3, q = R(), v = (5 + 17 * R()) * (0.55 + 0.6 * k) * (soft ? 0.8 : 1.5);
    fly(s, soft, at[0] + sd * (1.3 + 1.1 * R()), at[1] - 2.6 + 5 * q, 0.1, sd * v + on[0] * 0.3, on[1] * (0.3 + 0.35 * R()) + (q - 0.6) * v * 0.7, (1 + 4.5 * R()) * (0.5 + 0.6 * k), soft ? (0.34 + 0.46 * R()) * (0.75 + 0.5 * k) : 0.05 + 0.08 * R(), (soft ? 0.55 : 0.4) + 0.5 * R());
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
  const gust = 0.45 + 0.75 * (0.5 + 0.5 * Math.sin(now * 17 + 2.1 * Math.sin(now * 6.3))) + 0.5 * Math.max(0, Math.sin(now * 41 + 3 * Math.sin(now * 11))) ** 3;
  const many = (rate, f) => { let n = rate * dt * SPRAY.amount * gust; n = Math.floor(n) + (R() < n % 1 ? 1 : 0); for (let i = 0; i < n; i++) f(); };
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

export const OTHERS = { at: [] };
const thins = (p, here) => { let a = 1; for (const [x, y] of OTHERS.at) { if (Math.hypot(x - here[0], y - here[1]) < 2.4) continue; const d = Math.hypot(p.x - x, p.y - p.z * 0.55 - y) - p.r * 1.9; a = Math.min(a, 0.06 + 0.94 * Math.max(0, Math.min(1, (d - 1.6) / 3))); } return a; };
export function drawSpray(g, u, s, here, over, near = 1.6) {
  const L = s.snowfly, C = clouds(); if (!L || !L.length || !C) return;
  const ga = g.globalAlpha, dots = [], soft = puffs();
  g.save();
  for (const p of L) {
    const x = p.x - here[0], y = p.y - here[1], q = p.age / p.life;
    if ((y > near && (Math.abs(x) > 1.4 || y > 3.3)) !== over) continue;
    if (!p.soft) { dots.push(p); continue; }
    const a = Math.min(1, q * 9 + 0.25) * (1 - q) ** 1.25, r = p.r * 2.7 * u, X = x * u, Y = (y - p.z * 0.55) * u, N = C.N;
    if (!over && soft && p.r > 0.42) { g.globalAlpha = ga * a * 0.13; g.drawImage(soft.s, X + p.z * 0.4 * u - r * 0.7, (y + p.z * 0.25) * u - r * 0.3, r * 1.8, r * 1.15); }
    const t = p.a + p.spin * q, c = Math.cos(t), n = Math.sin(t), l = p.k >= WISP[0] && p.k < WISP[1] ? 1.35 : p.long;
    g.globalAlpha = ga * a * (p.thick ? 1 : 0.92) * (over && !p.thick ? 0.6 : 1) * (OTHERS.at.length ? thins(p, here) : 1);
    g.save(); g.transform(c * l, n * l, -n * p.flip / l ** 0.5, c * p.flip / l ** 0.5, X, Y); g.drawImage(C.im, p.k * N, 0, N, N, -r, -r, r * 2, r * 2); g.restore();
  }
  if (dots.length) for (const [col, off, big, k] of [['#7f98bd', 0.05, 1.2, 0.5], ['#ffffff', 0, 1, 1]]) for (const late of [false, true]) {
    g.globalAlpha = ga * k * (late ? 0.5 : 1); g.fillStyle = col; g.beginPath();
    for (const p of dots) {
      const q = p.age / p.life; if ((q > 0.6) !== late) continue;
      const x = (p.x - here[0] + off) * u, y = (p.y - here[1] - p.z * 0.55 + off) * u, r = p.r * big * u, m = Math.min(2.6, 1 + 0.05 * Math.hypot(p.vx, p.vy - p.vz * 0.55)), w = Math.atan2(p.vy - p.vz * 0.55, p.vx);
      g.moveTo(x + Math.cos(w) * r * m, y + Math.sin(w) * r * m); g.ellipse(x, y, r * m, r, w, 0, 6.2832);
    }
    g.fill();
  }
  g.restore(); g.globalAlpha = ga;
}

const LIT = new Map();
function inLight(im) {
  const c = SPRAY.light; if (!c || !im) return im; if (LIT.has(c)) return LIT.get(c);
  const dye = p => { const cv = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(p.width, p.height) : Object.assign(document.createElement('canvas'), { width: p.width, height: p.height }), g = cv.getContext('2d'); g.drawImage(p, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgb(${c})`; g.fillRect(0, 0, p.width, p.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(p, 0, 0); return cv; };
  const q = { w: dye(im.w), s: dye(im.s) }; LIT.set(c, q); return q;
}

export function drawBank(g, u, grow, side) {
  const img = inLight(puffs()); if (!img) return;
  const ga = g.globalAlpha, H = n => { const s = Math.sin(n * 91.7 + 13.1) * 43758.5453; return s - Math.floor(s); };
  for (const lit of [false, true]) for (let i = 0; i < 22; i++) {
    const q = (i % 11 + 0.5 + 0.6 * (H(i) - 0.5)) / 11 * 2 - 1, r = (0.75 + 0.55 * H(i * 3 + 1)) * (0.45 + 0.55 * grow) * (1 - 0.45 * q * q), x = q * 3.7 + side * 0.35, y = 1.75 + 0.35 * grow + 0.3 * q * q + 0.35 * (H(i * 5 + 2) - 0.5);
    g.globalAlpha = ga * Math.min(1, grow * 1.6) * (lit ? 0.95 : 0.55);
    if (lit) g.drawImage(img.w, (x - r * 1.5) * u, (y - r * 1.05) * u, r * 3 * u, r * 2 * u);
    else g.drawImage(img.s, (x + 0.22 - r * 1.6) * u, (y + 0.3 - r * 1.05) * u, r * 3.2 * u, r * 2.1 * u);
  }
  g.globalAlpha = ga;
}
