import { keep } from './slalompalette.js';
import { worldDark } from './slalomworlds.js';

const DIR = 'assets/opening/', PIC = { w: 920, h: 1300 };
const BOX = { far: [580, 760], mid: [358, 1300], near: [695, 1300] };
const SEAS = ['cloud-far', 'cloud-near'];
const NAMES = ['far-shade', 'far-sun', 'mid-shade', 'mid-sun', 'near-shade', 'near-sun', 'cloud-1', 'cloud-2'];
export const LIGHTS = {
  day: { sky: [['#8fa6cc', '#cfc6da', '#efd3d2'], ['#8ab4de', '#d3dbe8', '#ffe6d0']], tint: [null, null, null], fog: '#c6d5e8', edge: '255,176,112', orb: ['255,250,242', '255,196,150'], veil: '#c9d3e6' },
  dusk: { sky: [['#5b6c9c', '#f0b79c'], ['#1c2a4c', '#6b6a92']], tint: ['#66759f', '#ffd9c4', '#8c90b4'], fog: '#6d7699', edge: '255,140,96', orb: null, veil: '#0a1422' },
  moon: { sky: [['#0a1426', '#1d304c'], ['#0e1d35', '#33496b']], tint: ['#33456a', '#8ea6d0', '#7488ae'], fog: '#53668a', edge: '196,216,255', orb: ['246,249,255', '190,210,250'], veil: '#0a1422' },
  stars: { sky: [['#060e1c', '#13243b'], ['#071222', '#15304a']], tint: ['#2a3a5a', '#437a86', '#51688c'], fog: '#33455f', edge: '120,235,200', orb: null, veil: '#0a1422' },
};
const ease = k => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
const span = (a, b, x) => Math.max(0, Math.min(1, (x - a) / (b - a)));
const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const rnd = s => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;

export function lightFor(S, name = '') {
  const l = (S && S.light) || '';
  if (l === 'dusk' || l === 'nightfall' || worldDark(S)) return 'dusk';
  if (/moonless/i.test(name)) return 'stars';
  if (l === 'night' || (l === 'cycle' && S.dark >= 0.25)) return 'moon';
  return 'day';
}

export class Summit {
  constructor(kind = 'day') {
    this.kind = LIGHTS[kind] ? kind : 'day'; this.L = LIGHTS[this.kind];
    this.pics = {}; this.ready = false; this.failed = false;
    const one = n => new Promise((ok, no) => {
      const im = new Image();
      im.onload = () => { const go = () => { this.pics[n] = this.tinted(n, im); ok(); }; im.decode ? im.decode().then(go, go) : go(); };
      im.onerror = no; im.src = DIR + n + '.webp';
    });
    this.loading = Promise.all(NAMES.map(one)).then(() => { this.ready = true; }, () => { this.failed = true; });
    this.one = one;
  }
  sea() { return this.seas || (this.seas = Promise.all(SEAS.map(this.one)).catch(() => {})); }
  drawSea(g, W, H, top, t, mist) {
    const solid = (y0, y1) => { const f = g.createLinearGradient(0, y0, 0, y1); f.addColorStop(0, mist + '0)'); f.addColorStop(0.55, mist + '.8)'); f.addColorStop(1, mist + '1)'); g.fillStyle = f; g.fillRect(0, y0, W, H - y0 + 1); };
    const k = Math.max(W / 390, 1), go = 1 - Math.exp(-t / 7);
    solid(top - 6 * k, top + 60 * k); g.globalAlpha = this.kind === 'day' ? 1 : 0.76;
    for (const [n, w, y, x] of [[SEAS[0], 560, -34, 9], [SEAS[1], 720, 18, 26]]) {
      const im = this.pics[n]; if (!im) continue;
      const ww = Math.max(w * k, W + 2 * x * k), h = ww * im.height / im.width;
      g.drawImage(im, (W - ww) / 2 + x * k * (go - 0.5) * 2, top + y * k + 7 * k * Math.exp(-t / 1.1), ww, h);
    }
    g.globalAlpha = 1; solid(top + 62 * k, H - 4);
  }

  tinted(n, im) {
    const t = this.L.tint[n.startsWith('cloud') ? 2 : n.endsWith('sun') ? 1 : 0];
    if (!t) return im;
    const c = sheet(im.naturalWidth, im.naturalHeight), g = c.getContext('2d');
    g.drawImage(im, 0, 0);
    g.globalCompositeOperation = 'multiply'; g.fillStyle = t; g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0);
    return c;
  }

  place(layer, W, H, t, d) {
    const s = Math.max(H / PIC.h, W / PIC.w), near = { far: 0.02, mid: 0.2, near: 1.1 }[layer];
    const drift = { far: 0.004, mid: 0.012, near: 0.03 }[layer] * t;
    const up = { far: 0.6, mid: 0.63, near: 0.83 }[layer];
    const k = s * (1 + drift + near * d), vx = 505, vy = 430;
    return { k, x: W / 2 + (0 - vx) * k + (vx - PIC.w / 2) * s, y: vy * s - vy * k - up * H * d };
  }
  layer(g, n, lit, W, H, t, d) {
    const p = this.place(n, W, H, t, d), [y0, y1] = BOX[n], im = this.pics[n + (lit ? '-sun' : '-shade')];
    const y = p.y + y0 * p.k, h = (y1 - y0) * p.k;
    if (y < H && y + h > 0) g.drawImage(im, p.x, y, PIC.w * p.k, h);
    if (n === 'near' && y + h < H) g.drawImage(im, 0, y1 - y0 - 3, PIC.w, 2, p.x, y + h - 1, PIC.w * p.k, H - y - h + 2);
  }

  light(W, H, t, d, lit) {
    const k = this.kind === 'dusk' ? 1 - lit : lit, p = this.place('mid', W, H, t, d), top = p.y + 340 * p.k, foot = H * 1.35, soft = H * 0.2;
    return { k, soft, edge: k > 0.004 ? top + (foot - top) * k ** 1.25 : -H };
  }
  draw(g, W, H, dpr, t, d, lit, a = 1, side = false) {
    const L = this.L, dusk = this.kind === 'dusk';
    g.save(); g.globalAlpha = a;
    const sky = (c, k) => { if (k <= 0.004) return; const gr = g.createLinearGradient(0, 0, 0, H * 0.56); c.forEach((x, i) => gr.addColorStop(i / (c.length - 1), x)); g.globalAlpha = a * k; g.fillStyle = gr; g.fillRect(0, 0, W, H); };
    sky(L.sky[0], 1); sky(L.sky[1], ease(lit));
    g.globalAlpha = a;
    const far = this.place('far', W, H, t, d), s = Math.max(H / PIC.h, W / PIC.w);
    if (this.kind === 'moon' || this.kind === 'stars' || dusk) this.stars(g, W, H, t, far.y, dusk ? ease(lit) * 0.8 : 1, a);
    if (this.kind === 'stars') this.aurora(g, W, H, t, far.y, ease(lit), a);
    this.layer(g, 'far', false, W, H, t, d);
    if (L.orb) {
      const m = this.place('mid', W, H, t, d), up = ease(span(0.18, 1, lit));
      const x = m.x + (side ? 84 : 303) * m.k, y = m.y + (side ? 650 - 200 * up : 606 - 74 * up) * m.k - 14 * d, r = 13 * s * 1.35;
      const glow = (R, k) => { const gr = g.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, `rgba(${L.orb[1]},${k.toFixed(3)})`); gr.addColorStop(0.35, `rgba(${L.orb[1]},${(k * 0.34).toFixed(3)})`); gr.addColorStop(1, `rgba(${L.orb[1]},0)`); g.fillStyle = gr; g.fillRect(x - R, y - R, R * 2, R * 2); };
      glow(W * 0.95, 0.5 * ease(span(0, 0.7, lit)));
      glow(r * 5, 0.85 * up);
      const c = g.createRadialGradient(x, y, r * 0.72, x, y, r * 1.12);
      c.addColorStop(0, `rgba(${L.orb[0]},${ease(up * 4).toFixed(3)})`); c.addColorStop(1, `rgba(${L.orb[0]},0)`);
      g.fillStyle = c; g.fillRect(x - r * 1.2, y - r * 1.2, r * 2.4, r * 2.4);
    }
    this.layer(g, 'mid', false, W, H, t, d);
    this.layer(g, 'near', false, W, H, t, d);
    const { k, edge, soft } = this.light(W, H, t, d, lit);
    if (k > 0.004) {
      const q = Math.min(dpr, 1.5);
      if (!this.sheet || this.sheet.width !== Math.ceil(W * q) || this.sheet.height !== Math.ceil(H * q)) this.sheet = sheet(W * q, H * q);
      const c = this.sheet.getContext('2d');
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, this.sheet.width, this.sheet.height);
      c.setTransform(q, 0, 0, q, 0, 0);
      for (const n of ['far', 'mid', 'near']) this.layer(c, n, true, W, H, t, d);
      if (k < 0.995) {
        const line = (y, h) => c.createLinearGradient(W * 0.5 - h * 0.16, y, W * 0.5 + h * 0.16, y + h);
        const glow = line(edge - soft * 1.7, soft * 2);
        glow.addColorStop(0, `rgba(${L.edge},0)`); glow.addColorStop(0.75, `rgba(${L.edge},.5)`); glow.addColorStop(1, `rgba(${L.edge},.62)`);
        c.globalCompositeOperation = 'source-atop'; c.fillStyle = glow; c.fillRect(0, 0, W, H);
        const m = line(edge - soft, soft);
        m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(0.5, 'rgba(0,0,0,.55)'); m.addColorStop(1, 'rgba(0,0,0,0)');
        c.globalCompositeOperation = 'destination-in'; c.fillStyle = m; c.fillRect(0, 0, W, H);
      }
      g.globalAlpha = a; g.drawImage(this.sheet, 0, 0, W, H);
    }
    const v = this.place('near', W, H, t, d);
    for (const [i, x, y, w, o] of [[0, 130, 742, 560, 0.5], [1, 690, 800, 620, 0.42]]) {
      const im = this.pics['cloud-' + (i + 1)], ww = w * v.k, x0 = v.x + (x + (i ? -9 : 11) * t) * v.k;
      g.globalAlpha = a * o * (1 - 0.6 * d); g.drawImage(im, x0 - ww / 2, v.y + y * v.k - ww * 0.11, ww, ww * 0.22);
    }
    g.restore();
  }

  stars(g, W, H, t, y, k, a) {
    const R = rnd(4243);
    for (let i = 0; i < 150; i++) {
      const x = R() * W, sy = R() ** 1.3 * H * 0.5 + y, m = R(), b = R();
      if (sy < 0) continue;
      g.globalAlpha = a * k * (0.25 + 0.6 * m) * (0.8 + 0.2 * Math.sin(t * (1 + b * 2) + b * 20)) * (1 - 0.6 * Math.max(0, (sy - y) / (H * 0.5)));
      const s = b > 0.93 ? 1.5 : 0.8; g.fillStyle = '#e8f0fb'; g.beginPath(); g.arc(x, sy, s, 0, 7); g.fill();
    }
    g.globalAlpha = a;
  }
  aurora(...a) { keep(this.lights, this, a); }
  lights(g, W, H, t, y, k, a) {
    if (k < 0.01) return;
    const w = 132, h = 150, c = this.auroraC || (this.auroraC = sheet(w, h)), x = c.getContext('2d');
    if (!this.ray) {
      const r = this.ray = sheet(1, 64), q = r.getContext('2d'), gr = q.createLinearGradient(0, 0, 0, 64);
      for (const [f, col] of [[0, '150,110,220,0'], [0.35, '110,130,215,.16'], [0.62, '80,200,190,.42'], [0.86, '120,245,180,.95'], [0.93, '170,255,205,.8'], [1, '120,245,180,0']]) gr.addColorStop(f, `rgba(${col})`);
      q.fillStyle = gr; q.fillRect(0, 0, 1, 64);
    }
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); x.globalCompositeOperation = 'lighter';
    for (const [x0, x1, y0, y1, o, sp, fold, ph] of [[-0.12, 1.1, 0.74, 0.3, 0.2, 0.5, 0.1, 0], [0.3, 1.15, 0.95, 0.62, 0.1, -0.36, 0.07, 2.1]]) {
      const n = 230, even = (x1 - x0) * w / n;
      let was = null;
      for (let i = 0; i <= n; i++) {
        const f = i / n, a1 = f * 9 + t * sp + ph, a2 = f * 21 - t * sp * 1.3 + ph;
        const px = (x0 + (x1 - x0) * f + fold * Math.sin(a1) + fold * 0.3 * Math.sin(a2)) * w;
        const foot = (y0 + (y1 - y0) * f + 0.07 * Math.cos(a1) + 0.025 * Math.cos(a2)) * h;
        const tall = h * (0.4 + 0.1 * Math.sin(f * 13 + t * 0.7 + ph)) * (0.7 + 0.3 * f);
        const lum = (0.62 + 0.24 * Math.sin(f * 37 + t * 1.7) + 0.14 * Math.sin(f * 83 - t * 2.3)) * Math.min(1, f * f * 9, (1 - f) * 5);
        const step = was == null ? 1 : Math.min(1.5, Math.abs(px - was) / even); was = px;
        x.globalAlpha = Math.max(0, 1.15 * o * lum * (0.16 + 0.84 * step)); x.drawImage(this.ray, px - 1.5, foot - tall, 3, tall);
      }
    }
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * k; g.imageSmoothingQuality = 'high';
    let from = c; if (this.fine) { from = this.auroraS || (this.auroraS = sheet(w / 3, h)); const q = from.getContext('2d'); q.clearRect(0, 0, w, h); q.imageSmoothingQuality = 'high'; q.drawImage(c, 0, 0, w / 3, h); }
    g.drawImage(from, -W * 0.02, -H * 0.02 + y, W * 1.04, H * 0.46);
    g.restore();
  }

  clouds(g, W, H, t, len, a = 1, part = '') {
    if (t <= 0 || t >= len || !this.ready) return;
    const f = t / len, R = rnd(77);
    g.save();
    const fog = part === 'front' ? 0 : ease(span(0.2, 0.42, f)) * (1 - ease(span(0.52, 0.86, f)));
    if (fog > 0.003) { g.globalAlpha = fog * a; g.fillStyle = this.L.fog; g.fillRect(0, 0, W, H); }
    if (fog > 0.003) for (let i = 0; i < 7; i++) {
      const u = f * 1.5 - 0.35 + (i - 3) * 0.24, w = Math.max(W * 2.6, H * 1.25), h = w * 0.5;
      g.save(); g.translate(W * (0.5 + 0.42 * Math.sin(i * 2.4)), H * (1 - u)); g.rotate(0.3 * Math.sin(i * 1.7)); g.scale(i % 2 ? -1 : 1, 1);
      g.globalAlpha = 0.34 * fog * a; g.drawImage(this.soft(i % 2), -w / 2, -h / 2, w, h); g.restore();
    }
    for (let i = 0; i < 15; i++) {
      const at = i / 15 * 0.62 + R() * 0.03, u = span(at, at + 0.38, f), x0 = (R() - 0.5) * 1.5, side = R() > 0.5, fl = R() > 0.5, dy = (R() - 0.5) * 0.2;
      const o = Math.sin(Math.PI * Math.min(1, u * 1.05)) ** 0.8;
      if (u <= 0 || u >= 1 || (part && (i % 3 === 1) !== (part === 'front'))) continue;
      const k = 0.7 + 2.1 * u * u, w = Math.max(W, H * 0.5) * 1.25 * k, h = w * 0.62;
      const x = W / 2 + x0 * W * (0.35 + 0.9 * u), y = H * (1.12 - 1.5 * u) + dy * H;
      g.save(); g.translate(x, y); g.scale(fl ? -1 : 1, 1); g.globalAlpha = 0.85 * o * a;
      g.drawImage(this.pics[side ? 'cloud-1' : 'cloud-2'], -w / 2, -h / 2, w, h); g.restore();
    }
    g.restore();
  }
  static hidden(t, len) { return t / len >= 0.42; }

  soft(i) {
    const S = this.softs || (this.softs = []);
    if (!S[i]) {
      const a = sheet(18, 11), b = S[i] = sheet(144, 88), q = b.getContext('2d'), x = a.getContext('2d');
      x.imageSmoothingQuality = q.imageSmoothingQuality = 'high';
      const half = sheet(144, 88), z = half.getContext('2d'); z.imageSmoothingQuality = 'high'; z.drawImage(this.pics[i ? 'cloud-2' : 'cloud-1'], 0, 0, 144, 88);
      const q2 = sheet(48, 30), z2 = q2.getContext('2d'); z2.imageSmoothingQuality = 'high'; z2.drawImage(half, 0, 0, 48, 30);
      x.drawImage(q2, 1, 1, 16, 9); q.drawImage(a, 0, 0, 144, 88);
    }
    return S[i];
  }

  puff(g, x, y, w, a, i = 0) { if (a <= 0.004 || !this.ready) return; g.save(); g.globalAlpha *= a; g.drawImage(this.soft(i % 2), x - w / 2, y - w * 0.31, w, w * 0.62); g.restore(); }
}

export function shadePic(rgb, glow) {
  const w = 96, h = 256, c = sheet(w, h), g = c.getContext('2d'), id = g.createImageData(w, h), D = id.data;
  const [r0, g0, b0] = rgb, [r1, g1, b1] = glow;
  for (let x = 0; x < w; x++) {
    const f = x / w, peak = q => Math.exp(-((Math.abs(f - q[0]) / q[1]) ** 1.35)) * q[2];
    const edge = 96 - (peak([0.64, 0.3, 40]) + peak([0.14, 0.2, 15]) + peak([1, 0.16, 9])) + 2.4 * Math.sin(f * 31) + 1.5 * Math.sin(f * 57 + 1);
    for (let y = 0; y < h; y++) {
      const dark = ease((y - edge + 7) / 22), lite = Math.exp(-(((y - edge + 12) / 15) ** 2)) * 0.62, i = (y * w + x) * 4, al = Math.max(dark, lite), m = al ? Math.min(1, lite / al) * (1 - dark) : 0;
      D[i] = r0 + (r1 - r0) * m; D[i + 1] = g0 + (g1 - g0) * m; D[i + 2] = b0 + (b1 - b0) * m; D[i + 3] = 255 * al;
    }
  }
  g.putImageData(id, 0, 0);
  return c;
}
