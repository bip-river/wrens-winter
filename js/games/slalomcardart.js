import { keep } from './slalompalette.js';
import { Live, ZOOM } from './slalomcardlive.js';

export const CARDS = [
  { id: 'cocoa', name: 'Cocoa at the lodge', at: 3, from: 'wren', text: ['Dear Gran,', 'snow to the windowsill.', 'Your helmet still fits.'] },
  { id: 'snowwren', name: 'A snow wren', at: 8, from: 'wren', text: ['Dear Gran,', 'I built your bird. A real one', 'came to look it over.'] },
  { id: 'chair', name: 'First chair', at: 14, from: 'wren', text: ['Dear Gran,', 'first chair up.', 'I kept your side clear.'] },
  { id: 'lights', name: 'Northern lights', at: 22, from: 'wren', text: ['Dear Gran,', 'I turned my lamp off', 'for this. You were right.'] },
  { id: 'photo', name: 'An old photo', at: 24, from: 'gran', text: ['Wren,', 'same hill, same helmet,', 'worse skis. Keep going.'] },
  { id: 'last', name: 'Last light', at: 35, from: 'wren', text: ['Dear Gran,', 'I skied the whole mountain.', 'Stayed for the last light.'] },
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
function breath(g, W, H, t, x, y, { every = 4.4, size = 0.05, k = 0.4, dir = 1, col = '255,255,255', soft = 0 } = {}) {
  const u = (t % every) / 2.6; if (u >= 1) return;
  for (let i = 0; i < 4; i++) {
    const v = clamp(u - i * 0.05, 0, 1), px = (x + dir * (0.012 + 0.05 * v ** 0.6) + 0.008 * i * dir) * W, py = (y - 0.022 * v - 0.004 * i) * H, r = W * size * (0.18 + 0.82 * v ** 0.7) * (0.7 + 0.2 * i);
    const c = g.createRadialGradient(px, py, 0, px, py, r), a = k * Math.sin(Math.PI * v) ** 1.2 * (soft ? 0.34 : 0.5);
    c.addColorStop(0, `rgba(${col},${a.toFixed(3)})`); if (soft) for (const [q, m] of [[0.35, 0.72], [0.7, 0.2]]) c.addColorStop(q, `rgba(${col},${(a * m).toFixed(3)})`); c.addColorStop(1, `rgba(${col},0)`); g.fillStyle = c; g.fillRect(px - r, py - r, r * 2, r * 2);
  }
}
const glow = (g, x, y, r, col, a) => { if (a <= 0.003) return; const c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, `rgba(${col},${a.toFixed(3)})`); c.addColorStop(0.4, `rgba(${col},${(a * 0.36).toFixed(3)})`); c.addColorStop(1, `rgba(${col},0)`); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); };


const LIVING = {
  cocoa: {
    what: { mid: 0.86, deep: 0.042, bird: [0.857, 0.745, 0.110, 1], fire: [0.851, 0.655, 0.155, 0.257] },
    over(v, g, W, H, t) {
      const f = 0.8 + 0.12 * wave(t, 7.3) + 0.08 * wave(t, 12.1, 1), [fx, fy] = v.at(0.848, 0.54, 0.5), [mx, my] = v.at(0.649, 0.604, 0.92), u = W / 300;
      g.save(); g.globalCompositeOperation = 'lighter'; glow(g, fx, fy, W * 0.5, '255,150,60', 0.13 * f);
      for (const [x, y, k] of [[0.806, 0.114, 1], [0.960, 0.127, 2.3], [0.498, 0.164, 3.1], [0.345, 0.188, 4.4]]) { const [a, b] = v.at(x, y, 0.5); glow(g, a, b, W * 0.075, '255,214,130', 0.20 + 0.12 * wave(t, 0.8 + 0.13 * k, k * 2)); }
      g.restore();
      for (let i = 0; i < 8; i++) { const z = (t * 0.17 + i / 8) % 1; glow(g, mx + (4 * wave(t, 0.9, i * 2) + 11 * z * wave(t, 0.55, i)) * u, my - (2 + 78 * z) * u, (5 + 15 * z) * u, '255,240,222', 0.30 * Math.sin(Math.PI * z) ** 1.3); }
      snowfall(g, W, H, t, 60, { wind: 0.012, k: 0.9 });
    },
  },
  snowwren: {
    what: { mid: 0.62, deep: 0.056, bird: [0.588, 0.592, 0.055, 1], her: [0.175, 0.66, 0.09, 0.02] },
    over(v, g, W, H, t) {
      for (let i = 0; i < 26; i++) { const a = Math.max(0, wave(t, 0.7 + rnd(i) * 1.6, i * 7)) ** 14; if (a < 0.02) continue; const y = 0.72 + 0.27 * rnd(i + 300), [x, Y] = v.at(rnd(i + 200), y, 0.8); glow(g, x, Y, W * 0.007, '255,255,255', a); }
      const [x, y] = v.at(0.225, 0.545, 0.85); breath(g, W, H, t, x / W, y / H, { soft: 1, size: 0.05, k: 0.6 });
      snowfall(g, W, H, t, 18, { slow: 0.55, k: 0.8 });
    },
  },
  chair: {
    what: { mid: 0.72, deep: 0.050, bird: [0.662, 0.697, 0.05, 1], her: [0.335, 0.70, 0.09, 0.018] },
    over(v, g, W, H, t) {
      const [x, y] = v.at(0.365, 0.612, 0.9); breath(g, W, H, t, x / W, y / H, { soft: 1, size: 0.045, k: 0.6, col: '240,244,255' });
      for (let i = 0; i < 40; i++) { const a = Math.max(0, wave(t, 0.8 + rnd(i) * 1.9, i * 5)) ** 10; if (a < 0.03) continue; const X = (rnd(i + 20) + 0.006 * t * (0.3 + rnd(i))) % 1, Y = (rnd(i + 70) + 0.009 * t * (0.5 + rnd(i + 5))) % 1; glow(g, X * W, Y * H, W * (0.004 + 0.005 * rnd(i + 9)), '255,248,226', 0.9 * a); }
    },
  },
  lights: {
    what: { mid: 0.6, deep: 0.055, her: [0.36, 0.72, 0.09, 0.014], sky: [0.40, 0.60, 0.030, 1.15] },
    over(v, g, W, H, t) {
      const [x, y] = v.at(0.375, 0.655, 0.85); breath(g, W, H, t, x / W, y / H, { soft: 1, size: 0.045, k: 0.4, col: '170,236,220' });
      const k = 0.5 + 0.25 * wave(t, 0.7) + 0.2 * wave(t, 1.3, 2);
      g.save(); g.globalCompositeOperation = 'lighter'; glow(g, W * (0.5 + 0.2 * wave(t, 0.3)), H * 0.90, W * 0.75, '50,190,150', 0.10 * k); g.restore();
    },
  },
  photo: {
    what: { mid: 0.93, deep: 0.08 },
    over(v, g, W, H, t, T) {
      const f = 0.5 + 0.3 * wave(t, 3.3) + 0.2 * wave(t, 7.9, 1); g.fillStyle = `rgba(18,8,2,${(0.06 * f).toFixed(3)})`; g.fillRect(0, 0, W, H);
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 22; i++) { const x = (rnd(i) + 0.012 * t * (0.4 + rnd(i + 9)) + 0.02 * wave(t, 0.4, i)) % 1, y = (rnd(i + 50) - 0.010 * t * (0.4 + rnd(i + 19)) + 9) % 1; glow(g, x * W, y * H, W * (0.004 + 0.006 * rnd(i + 3)), '255,220,170', 0.4 * (0.5 + 0.5 * wave(t, 0.8 + rnd(i), i * 3)) * Math.max(0, 1 - Math.hypot(x - 0.3, y - 0.3) * 1.3)); }
      const q = [[0.190, 0.190], [0.715, 0.165], [0.770, 0.697], [0.215, 0.727]].map(([a, b]) => v.at(a, b, 0.93)), s = 0.42 + T.x * 0.7 + T.y * 0.3, l = g.createLinearGradient(W * (s - 0.2), 0, W * (s + 0.2), H * 0.18); l.addColorStop(0, 'rgba(255,236,205,0)'); l.addColorStop(0.5, `rgba(255,236,205,${(0.04 + 0.16 * Math.min(1, Math.hypot(T.x, T.y))).toFixed(3)})`); l.addColorStop(1, 'rgba(255,236,205,0)');
      g.beginPath(); q.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); g.fillStyle = l; g.fill(); g.restore();
    },
  },
  last: {
    what: { mid: 0.55, deep: 0.06, bird: [0.173, 0.257, 0.05, 1], her: [0.615, 0.62, 0.115, 0.018] },
    over(v, g, W, H, t) {
      const k = ease((t - 6) / 40), [sx, sy] = v.at(0.878, 0.342, 0), [x, y] = v.at(0.665, 0.515, 0.85);
      g.save(); g.globalCompositeOperation = 'lighter'; glow(g, sx, sy, W * (0.42 + 0.01 * wave(t, 0.6)), '255,196,110', 0.34 * (1 - k)); g.restore();
      if (k > 0.004) { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgba(112,110,190,${(0.62 * k).toFixed(3)})`; g.fillRect(0, 0, W, H); g.restore(); }
      breath(g, W, H, t, x / W, y / H, { soft: 1, size: 0.045, k: 0.45, col: '255,226,214' });
    },
  },
};
export class CardArt {
  constructor(id) {
    this.id = id; this.scene = LIVING[id]; this.ready = false; this.live = null; this.T = { x: 0, y: 0 };
    this.loading = Promise.all(['back', 'near', 'depth'].map(k => picture(`${DIR}${id}-${k}.webp`))).then(([back, near, depth]) => { this.pics = { back, near, depth }; this.ready = true; return this; });
  }
  at(x, y, d) { const q = this.scene.what; return [((x + this.T.x * q.deep * (d - q.mid) - 0.5) / ZOOM + 0.5) * this.W, ((y + this.T.y * q.deep * (d - q.mid) - 0.5) / ZOOM + 0.5) * this.H]; }
  draw(g, W, H, t, T = { x: 0, y: 0 }, px = 1, once = false) {
    if (!this.ready) return;
    this.W = W; this.H = H; this.T = T;
    if (!this.live && !once) this.live = new Live(this.pics, this.scene.what);
    keep(() => {
      g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip(); g.imageSmoothingQuality = 'high';
      const c = this.live && this.live.draw(t, T, W * px, H * px);
      if (c) g.drawImage(c, 0, 0, W, H); else { const k = 1 / ZOOM, q = this.scene.what; [this.pics.back, this.pics.near].forEach((im, i) => { const d = q.deep * k * ((i ? 0.95 : 0.3) - q.mid); g.drawImage(im, W * ((1 - k) / 2 + T.x * d), H * ((1 - k) / 2 + T.y * d), W * k, H * k); }); }
      this.scene.over(this, g, W, H, t, T); g.restore();
    }, null, []);
  }
  drop() { if (this.live) this.live.drop(); this.live = null; }
}

export function still(id, w, h, px, t = 5.4) {
  const a = new CardArt(id);
  return a.loading.then(() => { const c = sheet(w * px, h * px), g = c.getContext('2d'); g.scale(px, px); a.draw(g, w, h, t, { x: 0, y: 0 }, px, true); return c; });
}
