import { keep } from './slalompalette.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }, TAU = Math.PI * 2;
const canvas = (w, h) => (typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }));
const blind = () => typeof OffscreenCanvas !== 'function' && typeof document === 'undefined';

export const NIGHT = { lit: [226, 236, 255], mid: [138, 163, 232], dark: [34, 48, 126], warm: [255, 158, 82], shade: ['26,38,112', '40,56,146', '24,34,106', '18,26,88', '14,20,74', '26,38,116'], bright: ['206,221,255', '216,229,255', '128,155,232', '196,214,255', '214,227,255'], back: 130 };
export const DAY = { lit: [255, 253, 249], mid: [205, 218, 247], dark: [130, 152, 214], warm: [255, 220, 170], shade: ['112,138,208', '158,180,232', '122,148,214', '108,134,206', '98,122,198', '120,144,210'], bright: ['255,255,255', '255,255,255', '214,226,250', '252,252,255', '255,254,250'], back: 330 };
export const DEEP = { size: 1.35, hang: 1.7, deep: 5.6, rise: 1.9, trench: 2.9 };

export function deepSnow(C) {
  const made = {}, once = (k, f) => made[k] || (made[k] = blind() ? null : keep(f, null, [])), { lit: LIT, mid: MID, dark: DARK, warm: WARM } = C;
  const heap = (k, c, lit) => once('heap' + k, () => [0, 1, 2, 3, 4].map(v => {
    const P = 112, im = canvas(P, P), g = im.getContext('2d'), R = P / 2;
    for (let i = 0; i < 17; i++) {
      const a = hash(v * 31 + i) * TAU, d = R * 0.57 * Math.sqrt(hash(v * 17 + i * 3.3)), x = R + Math.cos(a) * d, y = R + Math.sin(a) * d * 0.88, r = R * (0.22 + 0.2 * hash(v * 7 + i * 1.7)), q = lit ? clamp((x + y - 2 * R) / R * 0.62 + 0.38, 0, 1) : 0;
      const cc = c.map((n, j) => Math.round(lerp(n, MID[j], q))).join(','), w = g.createRadialGradient(x, y, 0, x, y, r); w.addColorStop(0, `rgba(${cc},.78)`); w.addColorStop(0.45, `rgba(${cc},.52)`); w.addColorStop(1, `rgba(${cc},0)`); g.fillStyle = w; g.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    return im;
  }));
  const lit = () => heap('lit', LIT, true), dark = () => heap('dark', DARK, false), warm = () => heap('warm', WARM, false), mid = () => heap('mid', MID, false);
  const put = (g, L, v, x, y, r, a, ry = r) => { if (!L || a <= 0.01 || r <= 0) return; g.globalAlpha = Math.min(1, a); g.drawImage(L[v % 5], x - r, y - ry, 2 * r, 2 * ry); };

  const fresh = () => ({ q: 0, turn: 0, cut: [], falls: [], was: false, x: 0 });
  function snowStep(R, S, inn) {
    const D = R.snow || (R.snow = fresh()), dt = R.dt; let say = null;
    const a = inn && S.fl ? clamp(Math.abs(S.fl.a || 0) / 62, 0, 1) : 0;
    D.turn += (ss(a) - D.turn) * Math.min(1, dt * 9); D.q += ((inn ? 1 : 0) - D.q) * Math.min(1, dt * (inn ? 11 : 6));
    if (inn !== D.was && dt) { D.was = inn; say = inn ? 'in' : 'out'; D.falls.push({ x: R.x, y: R.y, t: R.t, v: S.speed, vx: S.vx || 0, k: inn ? 1 : 0.55 }); if (!inn) D.cut.push(null); }
    if (inn && dt) { const L = D.cut.at(-1); if (!L || R.y - L.y > 0.9) D.cut.push({ x: R.x, y: R.y, w: D.turn }); }
    while (D.cut.length && (!D.cut[0] || D.cut[0].y < R.y - C.back)) D.cut.shift(); D.falls = D.falls.filter(f => R.t - f.t < 1.7);
    return say;
  }

  function trenches(g, R, sx, sy, u, top, bottom) {
    const D = R.snow; if (!D || blind()) return; let run = []; const all = [];
    for (const p of [...D.cut, null]) { if (p) run.push(p); else { if (run.length > 3) all.push(run); run = []; } }
    const mine = D.was && D.cut.at(-1) && all.length && all.at(-1).at(-1) === D.cut.at(-1) ? all.at(-1) : null;
    if (mine && mine.at(-1).y < R.y - 0.05) mine.push({ x: R.x, y: R.y, w: D.turn });
    for (const T of all) {
      if (T.at(-1).y < top - 4 || T[0].y > bottom + 4) continue; const n = T.length, open = T === mine;
      const P = T.map((p, i) => { const b = T[Math.max(0, i - 2)], c = T[Math.min(n - 1, i + 2)], dx = c.x - b.x, dy = c.y - b.y, d = Math.hypot(dx, dy) || 1, end = Math.sqrt(clamp((p.y - T[0].y + 0.4) / 5, 0, 1)) * (open ? 1 : Math.sqrt(clamp((T[n - 1].y - p.y + 0.4) / 5, 0, 1))); return [p.x, p.y, dy / d, -dx / d, ((D.wide || DEEP.trench) + 0.9 * p.w + 0.3 * Math.sin(p.y * 0.47) + 0.22 * Math.sin(p.y * 0.83 + 1)) * end, end]; });
      const at = (p, k, e) => [sx(p[0] + p[2] * (p[4] * k + e * p[5])), sy(p[1] + p[3] * (p[4] * k + e * p[5]))];
      const strip = (k0, e0, k1, e1, c) => { g.fillStyle = c; g.beginPath(); for (const p of P) g.lineTo(...at(p, k0, e0)); for (let i = n - 1; i >= 0; i--) g.lineTo(...at(P[i], k1, e1)); g.closePath(); g.fill(); };
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      strip(1, 0.4, 1, 3.4, `rgba(${C.shade[0]},.16)`); strip(1, 0.4, 1, 2.3, `rgba(${C.shade[0]},.2)`);
      strip(-1, -1.9, -1, 0, `rgba(${C.bright[0]},.2)`); strip(-1, -1, -1, 0, `rgba(${C.bright[1]},.26)`); strip(1, 0, 1, 1.7, `rgba(${C.bright[0]},.2)`); strip(1, 0, 1, 0.9, `rgba(${C.bright[1]},.26)`);
      strip(-1, 0, 1, 0, `rgba(${C.shade[1]},.72)`); strip(-1, 0, 0.3, 0, `rgba(${C.shade[2]},.4)`); strip(-1, 0, -0.05, 0, `rgba(${C.shade[3]},.4)`); strip(-1, 0, -0.4, 0, `rgba(${C.shade[4]},.5)`); strip(0.46, 0, 1, 0, `rgba(${C.bright[2]},.46)`); strip(0.74, 0, 1, 0, `rgba(${C.bright[3]},.5)`);
      const H = [], B = [];
      for (let i = 0; i < n; i++) {
        const p = P[i], a = T[Math.max(0, i - 4)], b = T[Math.min(n - 1, i + 4)], bend = clamp((b.x - 2 * T[i].x + a.x) / 5, -1, 1), id = Math.round(p[1] * 10);
        for (const side of [-1, 1]) {
          const h = hash(id * 0.31 + side), h2 = hash(id * 0.77 + side * 3), up = clamp(-side * bend, 0, 1), far = side * (p[4] + 0.25 + 1.1 * h2 * h2), swell = 0.5 + 0.5 * Math.sin(p[1] * 0.39 + side * 2) * Math.sin(p[1] * 0.23 + side);
          if (h > 0.3 - 0.3 * up) H.push([sx(p[0] + p[2] * far), sy(p[1] + p[3] * far), (0.7 + 0.9 * swell * h + 1.1 * up) * p[5] * u, id]);
          if (h2 > 0.82 - 0.25 * up) { const e = side * (p[4] + 1.6 + 5 * h * h); B.push([sx(p[0] + p[2] * e), sy(p[1] + p[3] * e), (0.2 + 0.45 * hash(id * 0.53 + side) ** 2) * p[5] * u]); }
        }
      }
      for (const [x, y, r, v] of H) put(g, dark(), v, x + r * 0.45, y + r * 0.5, r * 1.15, 0.3); for (const [x, y, r, v] of H) put(g, lit(), v, x, y, r, 0.78, r * 0.86); g.globalAlpha = 1;
      for (const [c, d] of [[`rgba(${C.shade[5]},.4)`, 0.5], [`rgba(${C.bright[4]},.9)`, 0]]) { g.fillStyle = c; g.beginPath(); for (const [x, y, r] of B) { g.moveTo(x + d * r + r, y + d * r); g.ellipse(x + d * r, y + d * r, r, r * 0.86, 0, 0, TAU); } g.fill(); }
    }
  }

  const lump = (p, i, e) => {
    const h1 = hash(p.y * 2.3 + i * 13.1), h2 = hash(p.y * 5.9 + i * 7.3), h3 = hash(p.y * 9.1 + i * 3.7), turn = ss(Math.abs(p.a) / 56), m = turn * (0.45 + 0.55 * p.k) * DEEP.size; if (m < 0.1) return null;
    const long = DEEP.hang * [0.75, 1, 0.42][i] * (0.55 + 0.45 * m) * (0.75 + 0.45 * h3); if (e < 0 || e > long) return null;
    const out = -Math.sign(p.a) || 1, go = 1 - Math.exp(-3.1 * e), far = [24 * (0.2 + 0.85 * h1), 9 * (h1 - 0.1), 4.5 * h1][i] * m, on = p.v * [0.42, 0.2, 0.95][i] * (0.55 + 0.6 * h2) * (i === 2 ? e : go * 0.5), up = [6.5, 12, 6.5][i] * m * (0.3 + 0.85 * h2);
    return [p.x + out * (1.2 + far * go), p.y + 1 + (h3 - 0.5) * 2 + on, Math.max(0, up * (1 - Math.exp(-4 * e)) - [5, 2.2, 7][i] * e * e), (0.8 + [7, 7.5, 2.4][i] * m * (0.5 + 0.65 * h2) * go), Math.min(1, e / 0.05) * (1 - (e / long) ** 1.7) * (i === 2 ? 0.8 : 0.9), Math.floor(h1 * 97), out];
  };
  const crown = (f, i, e) => { const h = hash(i * 1.7 + f.y), h2 = hash(i * 3.1 + f.y), an = TAU * (i / 26 + 0.04 * h), long = 0.8 + 0.7 * h; if (e > long) return null; const go = 1 - Math.exp(-3.4 * e); return [f.x + f.vx * 0.3 * go * 0.4 + Math.cos(an) * (2 + 12 * h * f.k) * go * 1.15, f.y + 1.5 + f.v * 0.36 * go * 0.7 + Math.sin(an) * (1.5 + 7 * h * f.k) * go, Math.max(0, 11 * f.k * h2 * (1 - Math.exp(-4 * e)) - 4.5 * e * e), (1 + 4.6 * f.k * go * (0.5 + 0.6 * h2)), Math.min(1, e / 0.04) * (1 - (e / long) ** 1.6) * 0.9, Math.floor(h * 97), 0]; };

  function cloud(g, L, sx, sy, u, R, burn) {
    for (const q of L) put(g, dark(), q[5], sx(q[0]) + q[3] * 0.2 * u, sy(q[1] - q[2]) + q[3] * 0.34 * u, q[3] * 1.04 * u, q[4] * 0.55 * ss(q[3] / 5));
    for (const q of L) put(g, lit(), q[5], sx(q[0]), sy(q[1] - q[2]), q[3] * u, q[4] * 0.95);
    if (burn > 0.02) { g.globalCompositeOperation = 'lighter'; for (const q of L) { const d = Math.hypot(q[0] - R.x + 2, q[1] - q[2] - R.y + 6); if (d < 17) put(g, warm(), q[5], sx(q[0]), sy(q[1] - q[2]), q[3] * 0.92 * u, q[4] * 0.5 * burn * (1 - d / 17)); } g.globalCompositeOperation = 'source-over'; }
  }
  function snowThings(S, R, out, sx, sy, u, top, bottom) {
    const D = R.snow; if (!D || blind()) return; const burn = (R.torch || 0) * (0.55 + 0.45 * (R.burn || 0)), back = [], front = [];
    const see = q => { if (q && q[4] > 0.02 && q[1] - q[2] > top - q[3] && q[1] - q[2] < bottom + q[3]) (q[1] > R.y + 0.4 && Math.abs(q[0] - R.x) < 9 ? front : back).push(q); };
    for (const p of S.plume || []) if (C.where(p.x, p.y)) for (let i = 0; i < 3; i++) see(lump(p, i, R.t - p.at));
    for (const f of D.falls) for (let i = 0; i < 26; i++) see(crown(f, i, R.t - f.t));
    if (back.length) out.push({ y: R.y - 0.4, real: g => keep(() => { g.save(); cloud(g, back, sx, sy, u, R, burn); g.restore(); }, null, []) });
    if (D.q > 0.02 || front.length) out.push({ y: R.y + 0.6, real: g => keep(() => {
      g.save();
      if (D.q > 0.02 && !(S.air > 0) && !(S.down > 0)) {
        const deep = DEEP.deep * D.q * (0.5 + 0.5 * D.turn), lean = clamp((S.vx || 0) / 60, -1, 1), wide = 5 + 1.2 * D.turn, t = R.t;
        const row = (n, pic, a0, f) => { for (let i = 0; i < n; i++) { const a = (i / (n - 1) - 0.5) * 2, h = hash(i * 7.7 + n), [x, y, z, r, al] = f(a, h, i); put(g, pic, i + n, sx(R.x + x + lean * 1.5), sy(R.y + y - z), r * u, a0 * al * D.q); } };
        row(8, mid(), 0.8, (a, h) => [a * (wide + 1.6), 6.7 - 4.6 * a * a, 0, 3.1 - 0.9 * a * a, 1]);
        row(6, dark(), 0.22, (a, h) => [a * wide * 0.8 + 1, 5.6 - 2.8 * a * a, 0, 2, 1]);
        row(9, lit(), 0.8, (a, h) => [a * wide, 5.4 - 3.8 * a * a, deep * (0.3 - 0.24 * a * a), 2.5 - 0.8 * a * a + 0.12 * deep, 1]);
        row(13, lit(), 1, (a, h, i) => [a * (wide - 0.3), 3.4 - 2.6 * a * a, deep * (0.62 - 0.5 * a * a) + 0.35 * Math.sin(t * (11 + 6 * h) + i * 2.1), 1 + 0.75 * h + 0.35 * Math.sin(t * (9 + 5 * h) + i), 0.95]);
        for (const side of [-1, 1]) for (let k = 0; k < 7; k++) { const e = ((k + t * 7) % 7) / 7, h = hash(k * 3.3 + side); put(g, lit(), k + 2, sx(R.x + side * (wide - 1.3 - 1.1 * e + 0.6 * h) + lean * 1.5 * (1 - e) - (S.vx || 0) / Math.max(30, S.speed) * 9 * e), sy(R.y + 1.4 - 9 * e - 1.6 * (1 - e) * D.turn), (1.7 - 1.05 * e) * u, 0.85 * D.q * (1 - e)); }
        if (burn > 0.02) { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) put(g, warm(), i, sx(R.x - 4 + 1.8 * i), sy(R.y + 2 - 0.3 * deep), 2.3 * u, 0.3 * burn * D.q * (1 - i * 0.22)); g.globalCompositeOperation = 'source-over'; }
      }
      if (front.length) cloud(g, front, sx, sy, u, R, burn);
      g.restore();
    }, null, []) });
  }
  const lifted = R => { const D = R.snow; return D ? D.q * (DEEP.rise * (1 - D.turn) - 0.9 * D.turn) : 0; };
  return { snowStep, trenches, snowThings, lifted };
}
