import { keep } from './slalompalette.js';
import { Summit } from './slalomsummit.js';
import { wrenSvg, KIT } from './slalomwrenart.js';
import { paintBird, birdTone, BIRD_ACTS, BIRD_NEXT } from './slalommenu.js';

export const CARDS = [
  { id: 'cocoa', name: 'Cocoa at the lodge', at: 3, from: 'wren', text: ['Dear Gran,', 'snow to the windowsill.', 'Your helmet still fits.'] },
  { id: 'snowwren', name: 'A snow wren', at: 8, from: 'wren', text: ['Dear Gran,', 'I built your bird. A real one', 'came to look it over.'] },
  { id: 'chair', name: 'First chair', at: 14, from: 'wren', text: ['Dear Gran,', 'first chair up.', 'I kept your side clear.'] },
  { id: 'lights', name: 'Northern lights', at: 22, from: 'wren', text: ['Dear Gran,', 'I turned my lamp off', 'for this. You were right.'] },
  { id: 'photo', name: 'An old photo', at: 24, from: 'gran', text: ['Wren,', 'same hill, same helmet,', 'worse skis. Keep going.'] },
  { id: 'last', name: 'Last light', at: 32, from: 'wren', text: ['Dear Gran,', 'I skied the whole mountain.', 'Stayed for the last light.'] },
];
export const cardOf = id => CARDS.find(c => c.id === id) || null;
export const SHAPE = 0.8;

const DIR = 'assets/cards/';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = k => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
const rnd = i => { const s = Math.sin(i * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
const wave = (t, a, b = 0) => Math.sin(t * a + b);
const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const pics = new Map();
const picture = src => {
  if (!pics.has(src)) pics.set(src, new Promise((ok, no) => { const im = new Image(); im.onload = () => (im.decode ? im.decode().then(() => ok(im), () => ok(im)) : ok(im)); im.onerror = no; im.src = src; }).catch(e => { pics.delete(src); throw e; }));
  return pics.get(src);
};


function snowfall(g, W, H, t, n, { wind = 0.02, slow = 1, k = 1, seed = 0, col = '255,255,255' } = {}) {
  for (let i = 0; i < n; i++) {
    const d = rnd(i + seed), near = d ** 3, v = (0.035 + 0.05 * near) * slow, y = ((rnd(i * 3 + 1 + seed) + t * v) % 1.08) - 0.04;
    const x = ((rnd(i * 5 + 2 + seed) + t * wind * (0.6 + near) + 0.016 * wave(t, 0.7 + d, i)) % 1.1 + 1.1) % 1.1 - 0.05, r = W * (0.0016 + 0.0052 * near);
    g.fillStyle = `rgba(${col},${((0.85 - 0.45 * near) * k).toFixed(3)})`; g.beginPath(); g.arc(x * W, y * H, r, 0, 7); g.fill();
  }
}
function breath(g, W, H, t, x, y, { every = 4.4, size = 0.05, k = 0.4, dir = 1, col = '255,255,255' } = {}) {
  const u = (t % every) / 2.6; if (u >= 1) return;
  for (let i = 0; i < 4; i++) {
    const v = clamp(u - i * 0.05, 0, 1), px = (x + dir * (0.012 + 0.05 * v ** 0.6) + 0.008 * i * dir) * W, py = (y - 0.022 * v - 0.004 * i) * H, r = W * size * (0.18 + 0.82 * v ** 0.7) * (0.7 + 0.2 * i);
    const c = g.createRadialGradient(px, py, 0, px, py, r), a = k * Math.sin(Math.PI * v) ** 1.2 * 0.5;
    c.addColorStop(0, `rgba(${col},${a.toFixed(3)})`); c.addColorStop(1, `rgba(${col},0)`); g.fillStyle = c; g.fillRect(px - r, py - r, r * 2, r * 2);
  }
}
const glow = (g, x, y, r, col, a) => { if (a <= 0.003) return; const c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, `rgba(${col},${a.toFixed(3)})`); c.addColorStop(0.4, `rgba(${col},${(a * 0.36).toFixed(3)})`); c.addColorStop(1, `rgba(${col},0)`); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); };

class Visitor {
  constructor({ at, size = 1, side = 1, first = 1.6, room = 0.03, tone = 'day', dim = 0, sits = false }) {
    Object.assign(this, { at, size, side, first, room, col: birdTone(tone, dim) });
    this.p = { x: 0, y: 0, face: -side, head: 0, tail: 0.75, dip: 0, puff: 0, wing: 0, open: 0, hop: 0 };
    this.a0 = 0; this.act = null; this.next = first + 1.4; this.last = 0; this.sits = sits;
  }
  draw(g, W, H, t, dx, dy) {
    const p = this.p, u = W / 390 * this.size, land = this.first + 0.8;
    if (this.sits) this.first = -9;
    if (t < this.first) return;
    if (t < this.last) { this.act = null; this.next = t + 1; } this.last = t;
    const X = ((this.at[0] - 0.5) * 1.05 + 0.5) * W + dx;
    let fly = null, x = X + p.x * u, y = ((this.at[1] - 0.5) * 1.05 + 0.5) * H + dy;
    if (t < land && !this.sits) {
      const k = (t - this.first) / 0.8, q = 1 - (1 - k) ** 1.9;
      fly = { tilt: k > 0.72 ? -0.55 * ((k - 0.72) / 0.28) : 0.14 }; x += this.side * (1 - q) * W * 0.6; y -= ((1 - k) * 0.13 + Math.sin(k * Math.PI) * 0.03) * H;
    } else {
      if (!this.act && t >= this.next) { let kind = BIRD_NEXT[Math.floor(Math.random() * BIRD_NEXT.length)]; if (kind === 'hop' && !this.room) kind = 'look'; this.act = { kind, at: t }; this.did = false; this.a0 = p.x; this.to = (Math.random() < 0.5 ? -1 : 1) * 0.85; this.dx = p.face * 6; if (kind === 'hop' && Math.abs(p.x + this.dx) > this.room * 390) this.act.kind = 'turn'; }
      if (this.act) { const A = BIRD_ACTS[this.act.kind], k = (t - this.act.at) / A.len, b = this; A.go(b, clamp(k, 0, 1)); if (k >= 1) { Object.assign(p, { hop: 0, head: 0, tail: 0.75, dip: 0, puff: 0, open: 0, up: 0 }); this.next = t + 0.4 + 1.6 * Math.random(); this.act = null; } }
      y -= p.hop * u; x = X + p.x * u;
    }
    paintBird(g, p, { x, y, fly, t, k: 1.12 * u, col: this.col });
  }
}


let faces = null;
function atTheWindow() {
  if (faces) return faces;
  const wear = { ...KIT, helmet: false, goggles: false, gloves: false, poles: false };
  const one = (mood, face) => picture('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(wrenSvg({ style: 'paint', age: 'young', emblem: true, wear, pose: 'chin', mood, crop: 'bust', id: 'pcw', ...(face ? { mo: { face } } : {}) }).replace('<svg ', '<svg width="560" height="560" ')));
  faces = Promise.all([one('calm'), one('calm', { eo: 0 }), one('sleepy'), one('calm', { lx: 0.8, ly: -0.3 })]).catch(e => { faces = null; throw e; });
  return faces;
}

const SCENES = {
  cocoa: {
    more: () => Promise.all([atTheWindow(), picture(DIR + 'cocoa-in.webp').catch(() => null)]),
    draw(v, g, W, H, t, T) {
      const [her, room] = v.extra, [nx, ny] = v.near(T), x0 = 0.1404 * v.S * W + nx + v.ox, x1 = 0.6394 * v.S * W + nx + v.ox, y0 = 0.2769 * v.S * H + ny + v.oy, y1 = 0.6174 * v.S * H + ny + v.oy, w = x1 - x0, h = y1 - y0;
      const s = g.createLinearGradient(0, H * 0.1, 0, H * 0.75); s.addColorStop(0, '#5b76b4'); s.addColorStop(0.55, '#a9a6cf'); s.addColorStop(1, '#e7b9b4'); g.fillStyle = s; g.fillRect(W * 0.6, 0, W * 0.4, H);
      const fire = 0.94 + 0.04 * wave(t, 5.1) + 0.03 * wave(t, 8.7, 1) + 0.02 * wave(t, 13.3, 2);
      g.save(); g.beginPath(); g.rect(x0 - 2, y0 - 2, w + 4, h + 4); g.clip();
      const m = 0.05 * w; g.fillStyle = '#e0a05a'; g.fillRect(x0, y0, w, h);
      if (room) g.drawImage(room, x0 - m - T.x * w * 0.05, y0 - m * 0.7 - T.y * h * 0.05, w + 2 * m, h + 1.4 * m);
      glow(g, x0 + w * 0.80 - T.x * w * 0.05, y0 + h * 0.30, w * 0.62, '255,196,110', 0.55 * fire);
      const k = (t % 9.2), f = k > 5.6 && k < 7.9 ? 2 : (t % 3.7) < 0.12 ? 1 : k > 2.4 && k < 4.4 ? 3 : 0, b = h * 0.87, bx = x0 + w * 0.42 - b / 2 - T.x * w * 0.025, by = y1 - b * 0.985 + 1.2 * wave(t, 1.5) * h / 300;
      if (!v.her) v.her = sheet(560, 560);
      const q = v.her.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, 560, 560); q.drawImage(her[f], 0, 0, 560, 560);
      q.globalCompositeOperation = 'source-atop'; const l = q.createLinearGradient(560, 120, 60, 460); l.addColorStop(0, 'rgba(255,190,96,.42)'); l.addColorStop(0.5, 'rgba(214,120,60,.16)'); l.addColorStop(1, 'rgba(60,40,90,.42)'); q.fillStyle = l; q.fillRect(0, 0, 560, 560);
      g.drawImage(v.her, bx, by, b, b);
      const u = b / 225, mx = bx + 114 * u, my = by + 164 * u, lift = f === 2 ? -3 * u * ease((k - 5.6) * 3) * ease((7.9 - k) * 3) : 0;
      g.save(); g.translate(mx, my + lift);
      const c = g.createLinearGradient(-15 * u, 0, 15 * u, 0); c.addColorStop(0, '#a99a92'); c.addColorStop(0.45, '#efe2cc'); c.addColorStop(0.8, '#ffeac8'); c.addColorStop(1, '#e8c79a');
      g.fillStyle = c; g.beginPath(); g.moveTo(-14.5 * u, -15 * u); g.lineTo(14.5 * u, -15 * u); g.quadraticCurveTo(14.5 * u, 13 * u, 9.5 * u, 14.5 * u); g.lineTo(-9.5 * u, 14.5 * u); g.quadraticCurveTo(-14.5 * u, 13 * u, -14.5 * u, -15 * u); g.fill();
      g.fillStyle = '#fff1d6'; g.beginPath(); g.ellipse(0, -15 * u, 14.5 * u, 3.3 * u, 0, 0, 7); g.fill(); g.fillStyle = '#6b3d28'; g.beginPath(); g.ellipse(0, -14.6 * u, 12.6 * u, 2.4 * u, 0, 0, 7); g.fill();
      g.fillStyle = '#b8483a'; g.fillRect(-13.8 * u, 1 * u, 27.4 * u, 2.6 * u);
      for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) {
        const fx = sd * (11.4 - (i === 0 || i === 3 ? 0 : 1.2)) * u, fy = (-11 + i * 4.3 - sd * 0.8) * u, c2 = g.createLinearGradient(fx - 7 * u, 0, fx + 7 * u, 0); c2.addColorStop(0, sd < 0 ? '#cf9c84' : '#f3bf98'); c2.addColorStop(1, sd < 0 ? '#dba98c' : '#e9b18c');
        g.fillStyle = c2; g.beginPath(); g.ellipse(fx, fy, 6.6 * u, 2.65 * u, sd * 0.12, 0, 7); g.fill();
        g.strokeStyle = 'rgba(120,66,52,.30)'; g.lineWidth = 0.55 * u; g.beginPath(); g.ellipse(fx, fy, 6.6 * u, 2.65 * u, sd * 0.12, sd < 0 ? -1.9 : 1.25, sd < 0 ? 1.9 : 5.03); g.stroke();
      }
      g.restore();
      for (let i = 0; i < 7; i++) { const z = (t * 0.22 + i / 7) % 1, sx = mx + (5 * wave(t, 1.1, i * 2) + 9 * z * wave(t, 0.6, i)) * u, sy = my - (17 + 62 * z) * u, r = (4 + 13 * z) * u; glow(g, sx, sy, r, '255,246,232', 0.34 * Math.sin(Math.PI * z) ** 1.4); }
      for (const [px, py, r] of [[0, 1, 0.30], [1, 1, 0.26], [0, 0.28, 0.2], [1, 0.28, 0.17]]) glow(g, x0 + px * w, y0 + py * h, r * w, '226,238,255', 0.6);
      const gl = g.createLinearGradient(x0, y0, x1, y1); gl.addColorStop(0, 'rgba(150,180,235,.20)'); gl.addColorStop(0.34, 'rgba(150,180,235,.03)'); gl.addColorStop(0.36, 'rgba(190,210,250,.12)'); gl.addColorStop(0.5, 'rgba(190,210,250,.03)'); gl.addColorStop(1, 'rgba(150,180,235,0)'); g.fillStyle = gl; g.fillRect(x0, y0, w, h);
      g.restore();
      v.land(g, W, H, T);
      const lx = 0.7875 * v.S * W + nx + v.ox, ly = 0.3099 * v.S * H + ny + v.oy, fl = 0.8 + 0.12 * wave(t, 7.3) + 0.08 * wave(t, 12.1, 1);
      g.save(); g.globalCompositeOperation = 'lighter'; glow(g, lx, ly, W * 0.2, '255,170,80', 0.30 * fl); glow(g, lx, ly, W * 0.035, '255,232,180', 0.7 * fl); glow(g, (x0 + x1) / 2, (y0 + y1) / 2, W * 0.5, '255,170,80', 0.10 * fire); g.restore();
      snowfall(g, W, H, t, 74, { wind: 0.012 });
    },
  },
  snowwren: {
    kind: 'day', lit: () => 1, visitor: { at: [0.640, 0.383], size: 1.15, side: 1, first: 2.2, room: 0.018 },
    draw(v, g, W, H, t, T) {
      v.sky(g, W, H, t, T); v.land(g, W, H, T);
      const [nx, ny] = v.near(T); v.bird.draw(g, W, H, t, nx, ny);
      breath(g, W, H, t, 0.315, 0.372, { size: 0.06, k: 0.55 });
      glints(g, W, H, t, 30, 0.66, nx, ny);
      snowfall(g, W, H, t, 16, { slow: 0.55, k: 0.8 });
    },
  },
  chair: {
    kind: 'day', lit: t => 0.42 + 0.30 * ease(t / 26), sway: [0.5114, 0.02], visitor: { at: [0.632, 0.603], size: 1.05, side: 1, first: 3, room: 0.05, tone: 'dusk', dim: 0.12 },
    draw(v, g, W, H, t, T) {
      v.sky(g, W, H, t, T);
      const a = 0.011 * wave(t, 0.9) + 0.005 * wave(t, 1.7, 1) + T.x * 0.02, [nx, ny] = v.near(T), px = 0.5114 * W + nx, py = -0.02 * H;
      g.save(); g.translate(px, py); g.rotate(a); g.translate(-px, -py); v.land(g, W, H, T); v.bird.draw(g, W, H, t, nx, ny); breath(g, W, H, t, 0.44, 0.52, { size: 0.045, k: 0.45, dir: 1, col: '255,240,228' }); g.restore();
      glow(g, 0.33 * W, 0.5 * H, W * 0.8, '255,190,130', 0.10 + 0.10 * ease(t / 26));
    },
  },
  lights: {
    kind: 'stars', lit: () => 1,
    draw(v, g, W, H, t, T) {
      v.sky(g, W, H, t, T);
      if (v.mountain) { const y = 0.715 * H; g.save(); g.beginPath(); g.rect(0, y, W, H * 0.2); g.clip(); g.fillStyle = '#0c2036'; g.fillRect(0, y, W, H * 0.2); g.translate(0, H * 0.91); g.scale(1, -0.3); g.globalAlpha = 0.8; v.mountain.aurora(g, W, H * 0.92, t, 0, 1, 1); g.restore(); }
      v.land(g, W, H, T);
      const k = 0.5 + 0.25 * wave(t, 0.7) + 0.2 * wave(t, 1.3, 2);
      g.save(); g.globalCompositeOperation = 'lighter'; glow(g, W * (0.5 + 0.2 * wave(t, 0.3)), H * 0.86, W * 0.8, '60,190,150', 0.13 * k); g.restore();
      breath(g, W, H, t, 0.64, 0.51, { size: 0.055, k: 0.3, dir: -1, col: '190,230,225' });
      const u = ((t + 6) % 17) / 0.7; if (u < 1) { const x = W * (0.2 + 0.5 * rnd(Math.floor((t + 6) / 17))), q = g.createLinearGradient(x + W * 0.2 * u, H * (0.06 + 0.07 * u), x + W * 0.2 * u - W * 0.09, H * (0.06 + 0.07 * u) - H * 0.025); q.addColorStop(0, `rgba(255,255,255,${(0.9 * Math.sin(Math.PI * u)).toFixed(3)})`); q.addColorStop(1, 'rgba(255,255,255,0)'); g.strokeStyle = q; g.lineWidth = W / 390 * 1.2; g.beginPath(); g.moveTo(x + W * 0.2 * u, H * (0.06 + 0.07 * u)); g.lineTo(x + W * 0.2 * u - W * 0.09, H * (0.06 + 0.07 * u) - H * 0.025); g.stroke(); }
    },
  },
  photo: {
    draw(v, g, W, H, t, T) {
      v.land(g, W, H, { x: T.x * 0.4, y: T.y * 0.4 });
      const f = 0.5 + 0.3 * wave(t, 3.3) + 0.2 * wave(t, 7.9, 1); g.fillStyle = `rgba(18,8,2,${(0.07 * f).toFixed(3)})`; g.fillRect(0, 0, W, H);
      g.save(); g.globalCompositeOperation = 'lighter'; glow(g, W * 0.36, H * 0.30, W * 0.75, '255,180,96', 0.10 + 0.05 * (1 - f));
      for (let i = 0; i < 22; i++) { const x = (rnd(i) + 0.012 * t * (0.4 + rnd(i + 9)) + 0.02 * wave(t, 0.4, i)) % 1, y = (rnd(i + 50) - 0.010 * t * (0.4 + rnd(i + 19)) + 9) % 1; glow(g, x * W, y * H, W * (0.004 + 0.006 * rnd(i + 3)), '255,220,170', 0.5 * (0.5 + 0.5 * wave(t, 0.8 + rnd(i), i * 3)) * Math.max(0, 1 - Math.hypot(x - 0.36, y - 0.34) * 1.3)); }
      const s = 0.42 + T.x * 0.7 + T.y * 0.3, q = g.createLinearGradient(W * (s - 0.2), 0, W * (s + 0.2), H * 0.18); q.addColorStop(0, 'rgba(255,236,205,0)'); q.addColorStop(0.5, `rgba(255,236,205,${(0.05 + 0.13 * Math.min(1, Math.hypot(T.x, T.y))).toFixed(3)})`); q.addColorStop(1, 'rgba(255,236,205,0)');
      g.beginPath(); g.moveTo(W * 0.155, H * 0.245); g.lineTo(W * 0.735, H * 0.205); g.lineTo(W * 0.77, H * 0.60); g.lineTo(W * 0.195, H * 0.645); g.closePath(); g.fillStyle = q; g.fill(); g.restore();
    },
  },
  last: {
    kind: 'dusk', lit: t => 0.10 + 0.86 * ease((t - 3) / 34), visitor: { at: [0.0745, 0.366], size: 1, side: -1, first: 4, room: 0, tone: 'dusk', dim: 0.18 },
    draw(v, g, W, H, t, T) {
      const k = ease((t - 3) / 34);
      v.sky(g, W, H, t, T);
      const [nx, ny] = v.near(T);
      glow(g, W * 0.60, H * 0.50, W * 0.75, '255,150,80', 0.42 * (1 - k));
      v.land(g, W, H, T, k > 0.004 ? `rgba(44,54,104,${(0.52 * k).toFixed(3)})` : null);
      v.bird.draw(g, W, H, t, nx, ny);
      breath(g, W, H, t, 0.56, 0.54, { size: 0.05, k: 0.32, dir: 1, col: '255,226,210' });
    },
  },
};
function glints(g, W, H, t, n, y0, dx, dy) {
  for (let i = 0; i < n; i++) { const a = Math.max(0, wave(t, 0.7 + rnd(i) * 1.6, i * 7)) ** 14; if (a < 0.02) continue; const x = rnd(i + 200) * W + dx, y = (y0 + (1 - y0) * rnd(i + 300)) * H + dy; glow(g, x, y, W * 0.007, '255,255,255', a); }
}

export class CardArt {
  constructor(id) {
    this.id = id; this.scene = SCENES[id]; this.ready = false; this.pic = null; this.extra = null; this.mountain = null;
    this.S = 1.05; this.ox = 0; this.oy = 0; this.bird = this.scene.visitor ? new Visitor(this.scene.visitor) : null;
    const jobs = [picture(DIR + id + '.webp').then(p => { this.pic = p; })];
    if (this.scene.kind) { this.mountain = new Summit(this.scene.kind); jobs.push(this.mountain.loading); }
    if (this.scene.more) jobs.push(this.scene.more().then(x => { this.extra = x; }));
    this.loading = Promise.all(jobs).then(() => { this.ready = true; return this; });
  }
  near(T) { return [T.x * this.W * 0.018, T.y * this.H * 0.014]; }
  sky(g, W, H, t, T) {
    const m = this.mountain, k = 1.05; g.save(); g.translate(-W * 0.025 - T.x * W * 0.016, -H * 0.025 - T.y * H * 0.012);
    m.draw(g, W * k, H * k, Math.min(2, this.px || 1), t * 0.25, 0, clamp(this.scene.lit(t), 0, 1), 1); g.restore();
  }
  land(g, W, H, T, tint = null) {
    const [nx, ny] = this.near(T), w = W * this.S, h = H * this.S;
    if (!tint) { g.drawImage(this.pic, this.ox + nx, this.oy + ny, w, h); return; }
    const c = this.wash || (this.wash = sheet(this.pic.naturalWidth, this.pic.naturalHeight)), q = c.getContext('2d');
    q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, c.width, c.height); q.drawImage(this.pic, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = tint; q.fillRect(0, 0, c.width, c.height);
    g.drawImage(c, this.ox + nx, this.oy + ny, w, h);
  }
  draw(g, W, H, t, T = { x: 0, y: 0 }, px = 1) {
    if (!this.ready) return;
    this.W = W; this.H = H; this.px = px; this.ox = -W * (this.S - 1) / 2; this.oy = -H * (this.S - 1) / 2;
    keep(() => { g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip(); g.imageSmoothingQuality = 'high'; this.scene.draw(this, g, W, H, t, T); g.restore(); }, null, []);
  }
}
export function still(id, w, h, px, t = 5.4) {
  const a = new CardArt(id); if (a.bird) { a.bird.sits = true; }
  return a.loading.then(() => { const c = sheet(w * px, h * px), g = c.getContext('2d'); g.scale(px, px); a.draw(g, w, h, t, { x: 0, y: 0 }, px); return c; });
}
