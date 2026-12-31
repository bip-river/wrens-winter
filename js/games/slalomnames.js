import { specOf, SIGS } from './slalomhill.js';
import { drawRunLine } from './slalomclear.js';
import { underName } from './slalomopen.js';
import { resting } from './slalomrest.js';

const VEIL = 1;
export const CNAME_AIR = { at: 0.11 };

export const sigOf = n => (specOf(n) || {}).sig;
export const wordOf = n => ((SIGS[sigOf(n)] || {}).name || '');

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const E = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const O = k => { k = clamp(k, 0, 1); return 1 - (1 - k) ** 3; };
const B = k => { k = clamp(k, 0, 1); const c = 1.7; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; };
const decay = (t, d) => Math.exp(-t / d);
const side = i => (i % 2 ? 1 : -1);

const ACTS = {
  open: (i, n, t, L) => { const u = (t - 0.1 - i * 0.1) / 0.62, k = clamp(u, 0, 1), up = Math.sin(Math.PI * k); return { dx: -(1 - k) * L * 1.5, dy: -up * L * 0.85, r: -0.5 * Math.cos(Math.PI * k) * Math.sqrt(up), a: E(u * 3), puff: t - 0.72 - i * 0.1 }; },
  birch: (i, n, t) => { const k = t - 0.4 - i * 0.085, q = k < 0 ? 1 : decay(k, 0.17) * Math.cos(k * 13); return { r: 1.2 * q, a: E((t - i * 0.03) / 0.35), up: 1 }; },
  rhythm: (i, n, t) => { const k = t - i * 0.2; return { r: side(i) * 0.6 * decay(Math.max(0, k), 0.18) * Math.cos(Math.max(0, k) * 14), a: k > 0 ? 1 : 0, pivot: 1 }; },
  lift: (i, n, t, L, hx, W) => { const k = O(t / 1.7); return { dx: (1 - k) * W * 1.1, r: Math.sin(t * 5 + i * 0.6) * 0.18 * (1 - k), a: E(t / 0.4), hang: 1 }; },
  giant: (i, n, t, L) => { const k = O((t - i * 0.12) / 1.3); return { dx: side(i) * (1 - k) * L * 1.6, dy: -(1 - k) * L * 1.2, sx: 1 + (1 - k) * 0.6, sy: 1 + (1 - k) * 0.6, a: E(k * 2) }; },
  narrowing: (i, n, t, L, hx) => ({ dx: hx * 1.4 * (1 - O(t / 1.6)), a: E(t / 0.4) }),
  larches: (i, n, t, L) => { const u = (t - ((i * 5) % n) * 0.07) / 1.25, k = O(u), away = 1 - k; return { dx: Math.sin(u * 5.5 + i * 1.7) * L * 0.75 * away, dy: -away * L * 2.1, r: Math.sin(u * 5.5 + i * 1.7 + 0.9) * 0.85 * away, a: E(u * 2.4) }; },
  deep: (i, n, t, L) => { const k = O((t - i * 0.08) / 0.8); return { dy: (1 - k) * L * 0.7, a: E(k * 2), clip: k, puff: t - i * 0.08 }; },
  lake: (i, n, t, L, hx, W) => { const k = t - i * 0.05; return { dx: -(1 - B(k / 1.2)) * W * 0.9, r: -0.12 * (1 - O(k / 1.2)), a: E(k / 0.3), reflect: 1 }; },
  tight: (i, n, t, L, hx, W, w2) => { const k = O(t / 1.5), away = 1 - k, w = t * 4.4 - i * 0.7; return { dx: (w2 ? 1 : -1) * away * W * 0.55, dy: Math.sin(w) * L * 0.3 * away, r: Math.cos(w) * 0.16 * away, a: E(t / 0.4), reflect: 1, ripple: k }; },
  yard: (i, n, t, L, hx, W) => { const k = O((t - (n - 1 - i) * 0.05) / 1.1); return { dx: -(1 - k) * W * 0.7, r: -(1 - k) * 6.28, a: E(k * 3) }; },
  dawn: (i, n, t, L, hx, W) => { const k = (t * 1.0 - 0.15) - (hx + W / 2) / W * 0.9; return { a: E(k / 0.35), warm: clamp(1 - (k - 0.3) / 0.8, 0, 1) }; },
  floe: (i, n, t, L, hx, W) => { const w = (hx / W) * 5 - t * 2.2, k = decay(t, 0.8); return { dy: Math.cos(w) * L * 0.34 * k, r: -Math.sin(w) * 0.2 * k, a: E((t - i * 0.04) / 0.5), reflect: 1 }; },
  giants: (i, n, t, L) => { const k = (t - ((i * 7) % n) * 0.09) / 0.42, q = clamp(k, 0, 1), s = k > 1 ? 0.22 * decay((k - 1) * 0.42, 0.14) : 0; return { dy: -(1 - q * q) * L * 3.2, sx: 1 + s, sy: 1 - s, a: E(k * 3) }; },
  rollers: (i, n, t, L) => { const k = clamp((t - i * 0.07) / 0.9, 0, 1), h = Math.sin(Math.PI * k) ** 1.4; return { dy: -h * L * 0.95, sx: 1 + 0.12 * h, sy: 1 + 0.12 * h, r: side(i) * 0.1 * h, a: E(k * 5) }; },
  field: (i, n, t, L) => { const k = Math.max(0, t - i * 0.05); return { dy: -Math.abs(Math.sin(k * 8 + i)) * L * 0.5 * decay(k, 0.5), a: E(k / 0.25) }; },
  fork3: (i, n, t, L) => { const s = t - i * 0.06, k = clamp(s / 0.8, 0, 1), q = (1 - k) ** 2, z = Math.max(0, s - 0.62); return { dx: L * 5.5 * q, r: -0.55 * q + 0.24 * decay(z, 0.3) * Math.sin(z * 9), a: E(s / 0.25) }; },
  cornice: (i, n, t, L) => { const k = Math.max(0, t - i * 0.06), w = decay(k, 0.3); return { dx: -w * L * 0.8, dy: -w * L * 3.4 + Math.sin(Math.min(k, 1.2) * 9) * decay(k, 0.35) * L * 0.12, r: 0.5 * decay(k, 0.34) * (i % 2 ? 1 : -1), a: E(k / 0.3) }; },
  glacier: (i, n, t, L) => { const k = t - 0.35 - i * 0.085, q = clamp(k / 0.5, 0, 1); return { dy: -L * 0.42 * (1 - B(q)), r: side(i * 3 + 1) * 0.2 * decay(Math.max(0, k), 0.22) * Math.sin(Math.max(0, k) * 15), a: E((t - i * 0.03) / 0.3), puff: k - 0.1 }; },
  narrows: (i, n, t, L) => { const k = t - 0.1 - 0.5 * Math.abs(Math.sin(i * 12.9)) , q = clamp(k / 0.62, 0, 1), e = 1 - (1 - q) ** 3; return { dy: -(1 - e) * L * 3.4, dx: (1 - e) * L * 0.9 * side(i * 5 + 2), r: (1 - e) * 1.5 * side(i * 3 + 1) + 0.16 * side(i) * decay(Math.max(0, k - 0.62), 0.2) * Math.sin(Math.max(0, k - 0.62) * 15), a: E(k * 5), puff: k - 0.4 }; },
  kickers: (i, n, t, L, hx, W) => { const j = n - 1 - i, k = t - 1.05 - j * 0.07; return { dx: -(1 - O(t / 1.15)) * W * 1.15 - j * L * 0.16 * (k < 0 ? 1 : decay(k, 0.1)) + (k > 0 ? L * 0.1 * decay(k, 0.13) * Math.sin(k * 26) : 0), a: E(t / 0.35) }; },
  moonless: () => ({ a: 1, glow: 1 }),
  ridge: (i, n, t, L, hx, W) => { const u = hx / (W / 2), k = t - 0.5, m = k < 0 ? 1 : decay(k, 0.3) * Math.cos(k * 8.5); return { dy: Math.abs(u) * L * 0.62 * m, r: Math.sign(Math.round(u * 20)) * 0.3 * Math.min(1, Math.abs(u) * 3) * m, a: E((t - Math.abs(u) * 0.3) / 0.35) }; },
  melt: (i, n, t, L) => { const k = O((t - i * 0.06) / 1.6); return { dx: side(i) * (1 - k) * L * 2.4, dy: Math.sin(t * 2.6 + i * 1.7) * L * 0.09 * decay(t, 1.1), r: side(i) * 0.16 * (1 - k) + Math.sin(t * 2.1 + i * 2.3) * 0.05 * decay(t, 1.1), a: E((t - i * 0.03) / 0.4), reflect: 1 }; },
  delay: (i, n, t, L, hx, W) => { const k = O((t - i * 0.06) / 1.4), a = (1 - k) * Math.PI * 0.9; return { dx: -Math.sin(a) * W * 0.6, dy: -(1 - Math.cos(a)) * L * 2, a: E(k * 2) }; },
  bridge: (i, n, t, L, hx, W, w2) => { const k = clamp((t - (w2 ? 0.12 : 0)) / 1.7, 0, 1), away = (1 - k) ** 1.5 * Math.cos(k * Math.PI * 1.5), d = w2 ? 1 : -1, sm = q => { const c = clamp(q, 0, 1); return c * c * (3 - 2 * c); }, apart = sm((0.3 - away) / 0.3) * (1 - sm((k - 0.76) / 0.24)); return { dx: d * away * W * 0.8, dy: d * apart * L * 0.62, r: -d * 0.16 * Math.sin(k * Math.PI * 1.5) * (1 - k), a: E(t / 0.4) }; },
  burn: (i, n, t) => { const k = Math.max(0, t - 0.4 - i * 0.1); return { r: 1.25 * decay(k, 0.24) * Math.sin(Math.min(k, 1.4) * 7.5), a: E((t - i * 0.02) / 0.35), up: 1 }; },
  wall: (i, n, t, L) => { const s = t - i * 0.07, k = clamp(s / 1.35, 0, 1), q = (1 - k) ** 1.6; return { dx: Math.sin(k * Math.PI * 3) * L * 0.9 * q * side(i), dy: -L * 3.4 * q, r: Math.cos(k * Math.PI * 3) * 0.32 * q * side(i), a: E(s / 0.25), up: 1 }; },
  flowers: (i, n, t, L) => { const k = t - ((i * 5) % n) * 0.09, q = clamp(k / 0.55, 0, 1), o = B(q), s = 0.25 + 0.75 * o; return { dy: (1 - o) * L * 0.55, sx: s, sy: s, r: side(i) * 0.16 * decay(Math.max(0, k - 0.3), 0.45) * Math.sin(Math.max(0, k) * 6), a: E(k / 0.2), pivot: 1 }; },
  reindeer: (i, n, t, L, hx, W) => { const g = Math.floor(i / 3), s = g % 2 ? 1 : -1, k = O((t - 0.05 - ((g * 3) % 5) * 0.1 - (i % 3) * 0.05) / 1.25), away = 1 - k; return { dx: s * away * W * 0.75, dy: -Math.abs(Math.sin(k * 15 + i)) * L * 0.16 * Math.min(1, away * 3), r: Math.sin(k * 15 + i) * 0.07 * Math.min(1, away * 3), a: E(k * 3) }; },
  monkeys: (i, n, t, L) => { const s = t - (n - 1 - i) * 0.055, k = clamp(s / 0.95, 0, 1), h = k * 3, on = h - Math.floor(h), up = k < 1 ? Math.sin(Math.PI * on) * (1 - 0.6 * k) : 0, sat = k < 1 ? 0 : 0.2 * decay((k - 1) * 0.95 + Math.max(0, s - 0.95), 0.14); return { dx: -(1 - k) * L * 4.2, dy: -up * L * 1.15, r: up * 0.22 * side(i), sx: 1 + sat, sy: 1 - sat, a: E(s / 0.2), up: 1 }; },
  sea: (i, n, t, L) => { const u = (t - i * 0.05) / 1.7, k = O(u), away = 1 - k, w = t * 4.6 - i * 0.75; return { dx: -away * L * 1.6, dy: (Math.sin(w) * 0.6 - 0.25) * L * away, r: Math.cos(w) * 0.3 * away, a: E(u * 3), reflect: 1, ripple: k }; },
  white: (i, n, t, L) => { const k = O((t - (n - 1 - i) * 0.05) / 1.6), away = 1 - k, w = away * 7; return { dx: -away * L * 5, dy: Math.sin(w) * L * 1.15 * Math.min(1, away * 2.2), r: Math.cos(w) * 0.5 * Math.min(1, away * 2.2), a: E((t - (n - 1 - i) * 0.05) / 0.3), up: 1 }; },
  polar: (i, n, t, L) => { const s = t - i * 0.05, k = clamp(s / 1.5, 0, 1), away = (1 - k) ** 2, w = (1 - away) * 13; return { dx: Math.sin(w) * L * 1.7 * (1 - k), dy: -away * L * 9, r: -Math.cos(w) * 0.5 * (1 - k) * Math.min(1, k * 5), a: E(s / 0.2), up: 1 }; },
  etna: (i, n, t, L, hx) => { const s = t - 0.05 - ((i * 7) % n) * 0.07, k = clamp(s / 0.9, 0, 1), away = 1 - k, sat = k < 1 ? 0 : 0.18 * decay(Math.max(0, s - 0.9), 0.12); return { dx: -hx * away, dy: away * L * 2.6 - Math.sin(Math.PI * k) * L * 2.2, r: away * side(i) * 1.5, sx: 1 + sat, sy: 1 - sat, a: E(s / 0.15), up: 1 }; },
  road: (i, n, t, L) => { const s = t - 0.05 - i * 0.075, k = clamp(s / 0.85, 0, 1), away = 1 - k, sat = k < 1 ? 0 : 0.16 * decay(Math.max(0, s - 0.85), 0.12); return { dx: -away * L * 1.1, dy: away * L * 0.7 - Math.sin(Math.PI * k) * L * 1.7, r: -away * away * 6.28, sx: 1 + sat, sy: 1 - sat, a: E(s / 0.14), puff: s - 0.72 }; },
};
const CALM = (i, n, t, L, hx, W) => ({ a: E((t - 0.1) * 1.4 - (hx + W / 2) / W) });
export const ACT_KEYS = Object.keys(ACTS);
const OWN = {
  hill: (i, n, t, L, hx) => { const k = O((t - Math.abs(hx) / L * 0.025) / 1.45), s = 0.3 + 0.7 * k; return { dx: -hx * (1 - s) * 1.15, dy: (1 - k) * L * 4.2, sx: s, sy: s, a: E((t - 0.05) / 0.7) }; },
  ride: (i, n, t, L) => { const k = clamp((t - ((i * 5) % n) * 0.07) / 1.5, 0, 1), f = 1 - O(k); return { dx: Math.sin(k * 7 + i * 1.7) * L * 0.75 * f, dy: -f * L * 2.7, r: Math.sin(k * 6 + i) * 0.4 * f, a: E(k * 2.4) }; },
  day: (i, n, t) => { const k = Math.max(0, t - 0.1 - i * 0.085), s = k < 0.34 ? Math.sin((k / 0.34) * Math.PI / 2) : 1 + 0.12 * Math.sin((k - 0.34) * 17) * decay(k - 0.34, 0.13); return { sy: Math.max(0.02, s), a: E(k / 0.1), hang: 1 }; },
};
export const actOf = sig => (ACTS[sig] || OWN[sig]) || CALM;
export const SETTLE = 2.2;
export const SIZE = 27;

const cache = new Map();
function layout(word, want) {
  const key = word + '|' + Math.round(want);
  if (cache.has(key)) return cache.get(key);
  const c = typeof document !== 'undefined' ? document.createElement('canvas') : null, g = c && c.getContext('2d');
  const up = word.toUpperCase(), track = 0.22;
  const meas = px => { if (!g) return [...up].map(ch => (ch === ' ' ? px * 0.35 : px * 0.66)); g.font = `500 ${px}px Jost, system-ui, sans-serif`; return [...up].map(ch => g.measureText(ch).width); };
  const m100 = meas(100), w100 = m100.reduce((s, v) => s + v, 0) + 100 * track * (up.length - 1);
  const px = clamp(Math.min(SIZE, 100 * want / w100), 13, SIZE), ws = meas(px);
  const W = ws.reduce((s, v) => s + v, 0) + px * track * (up.length - 1);
  let x = -W / 2;
  const letters = [...up].map((ch, i) => { const o = { ch, w: ws[i], hx: x + ws[i] / 2 }; x += ws[i] + px * track; return o; });
  const out = { px, letters, W, word2: up.indexOf(' ') };
  cache.set(key, out);
  return out;
}

export function nameSpot(word, w, unit, lane) {
  const want = Math.min(w * 0.86, 420);
  if (!lane) return { x: 50, most: want };
  const pad = 3, l = Math.max(4, lane[0] + pad), r = Math.min(96, lane[1] - pad), most = Math.min(want, Math.max(want * 0.8, (r - l) * unit));
  const half = layout(word, most).W / 2 / unit;
  return { x: half * 2 >= r - l ? clamp((l + r) / 2, 4 + half, 96 - half) : clamp(50, l + half, r - half), most };
}

const SOFT = new Map();
resting(() => { SOFT.clear(); });
function soft(ch, L, night, kind, res) {
  const key = [ch, L.toFixed(1), night ? 1 : 0, kind, res].join('|');
  if (SOFT.has(key)) return SOFT.get(key);
  let c = null;
  if (typeof document !== 'undefined') {
    const R = L * 1.9, n = Math.ceil(R * 2 * res);
    c = document.createElement('canvas'); c.width = c.height = n;
    const g = c.getContext('2d'), far = n * 3;
    g.scale(res, res); g.font = `500 ${L.toFixed(1)}px Jost, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#000';
    g.shadowOffsetX = far;
    const ink = (color, blur) => { g.shadowColor = color; g.shadowBlur = blur * res; g.fillText(ch, R - far / res, R + L * 0.35); };
    if (kind === 'cast') ink(night ? 'rgba(2,8,18,.42)' : 'rgba(38,62,98,.3)', L * 0.38);
    else { const a = night ? 'rgba(8,16,30,' : 'rgba(250,252,255,'; ink(a + (night ? '.5)' : '.9)'), L * 0.95); ink(a + (night ? '.5)' : '.95)'), L * 0.6); ink(a + (night ? '.75)' : '1)'), L * 0.3); if (!night) ink(a + '1)', L * 0.3); }
    c.R = R;
  }
  if (SOFT.size > 160) SOFT.clear();
  SOFT.set(key, c);
  return c;
}

export function drawCourseName(g, t, sx, sy, w) {
  if (!t || !t.word) return;
  const Lo = layout(t.word, t.most || Math.min(w * 0.86, 420)), act = actOf(t.sig), L = Lo.px;
  const X = sx(t.x), Y = sy(t.y), night = !!t.night;
  const ink = a => (night ? `rgba(238,244,252,${Math.min(1, a * 1.15)})` : `rgba(22,38,58,${a})`);
  const lit = a => (night ? `rgba(4,10,20,${a})` : `rgba(255,255,255,${a})`);
  const tt = t.t, n = Lo.letters.length;
  const fx = act(0, n, tt, L, Lo.letters[0].hx, Lo.W, false);
  g.save();
  g.font = `500 ${L.toFixed(1)}px Jost, system-ui, sans-serif`;
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  const base = Y + L * 0.35;
  const fine = t.place === 'air', res = fine ? Math.min(3, Math.abs(g.getTransform ? g.getTransform().a : 2) || 2) : 1;
  if (!fx.glow && !fine) {
    const gone = t.blow ? clamp(t.blow.t / 1.4, 0, 1) : 0;
    const k = E(clamp(tt / 0.7, 0, 1)) * (1 - gone) * (t.alpha == null ? 1 : t.alpha) * VEIL;
    if (k > 0.01) {
      const rx = Lo.W * 0.62 + L * 0.9, ry = L * 1.25;
      g.save(); g.translate(X, Y); g.scale(1, ry / rx);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx);
      const c = night ? '6,14,28' : '250,252,255';
      gr.addColorStop(0, `rgba(${c},${(k * (night ? 0.6 : 0.72)).toFixed(3)})`);
      gr.addColorStop(0.55, `rgba(${c},${(k * (night ? 0.42 : 0.5)).toFixed(3)})`);
      gr.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = gr; g.fillRect(-rx, -rx, rx * 2, rx * 2);
      g.restore();
    }
  }
  if (fx.ripple != null) { for (let r = 0; r < 3; r++) { const k = clamp(tt * 0.8 - r * 0.25, 0, 1); if (k <= 0 || k >= 1) continue; g.strokeStyle = night ? `rgba(190,210,240,${0.4 * (1 - k)})` : `rgba(80,120,160,${0.35 * (1 - k)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(X, base + L * 0.3, Lo.W * 0.3 * (0.4 + k), L * 0.25 * (0.4 + k), 0, 0, Math.PI * 2); g.stroke(); } }
  let beam = null, lit1 = 0;
  if (fx.glow) { const k = clamp((tt - 0.2) / 1.6, 0, 1); lit1 = fine ? E((tt - 1.4) / 0.7) : 0; beam = X - Lo.W * 0.7 + E(k) * Lo.W * 1.4; const gr = g.createRadialGradient(beam, Y, 0, beam, Y, L * 2.4); gr.addColorStop(0, `rgba(140,226,255,${0.4 * (1 - E((k - 0.85) / 0.15))})`); gr.addColorStop(1, 'rgba(140,226,255,0)'); g.fillStyle = gr; g.fillRect(beam - L * 2.4, Y - L * 2.4, L * 4.8, L * 4.8); }
  const blow = t.blow, reach = Lo.W * 0.7, front = 1.1;
  const air = t.place === 'air';
  for (const pass of fine ? ['under', 'ink'] : ['all']) Lo.letters.forEach((Lt, i) => {
    if (Lt.ch === ' ') return;
    const w2 = Lo.word2 >= 0 && i > Lo.word2;
    const f = act(i, n, tt, L, Lt.hx, Lo.W, w2);
    let a = (f.a == null ? 1 : f.a) * (t.alpha == null ? 1 : t.alpha);
    if (beam != null) { const d = Lt.hx + X - beam; const seen = d < L * 0.6 ? clamp(1 - (d - L * 0.6) / L, 0.18, 1) * (d < -L * 3 ? (fine ? 0.55 + 0.45 * clamp(1 - (-d - L * 3) / (L * 2), 0, 1) : 0.55) : 1) : 0.05; a *= seen + (0.92 - seen) * lit1; }
    let gone = 0;
    if (blow) { const st = Math.abs(X + Lt.hx - blow.x) / reach * front; gone = clamp((blow.t - st) / 0.5, 0, 1); a *= 1 - gone; }
    if (a <= 0.01 && !(blow && gone > 0 && gone < 1)) return;
    g.save();
    let hx = X + Lt.hx + (f.dx || 0), hy = base + (f.dy || 0);
    g.translate(hx, hy - (f.pivot ? L * 0.9 : f.hang ? L * 0.95 : 0));
    if (f.r) g.rotate(f.r);
    const sxk = f.sx == null ? 1 : f.sx, syk = f.sy == null ? 1 : f.sy;
    if (sxk !== 1 || syk !== 1) g.scale(sxk, syk);
    g.translate(0, f.pivot ? L * 0.9 : f.hang ? L * 0.95 : 0);
    if (f.clip != null && f.clip < 1) { g.beginPath(); if (f.up) g.rect(-Lt.w * 1.5, -L * 1.1 * Math.max(0, f.clip), Lt.w * 3, L * 1.1 * Math.max(0, f.clip) + L * 0.35); else g.rect(-Lt.w * 1.5, -L * 3, Lt.w * 3, L * 3 - (f.dy || 0) + L * 0.05); g.clip(); }
    if (pass === 'under') {
      const put = (kind, x, y, k) => { const c = soft(Lt.ch, L, night, kind, res); if (!c) return; const ga = g.globalAlpha; g.globalAlpha = ga * a * k; g.drawImage(c, x - c.R, y - c.R - L * 0.35, c.R * 2, c.R * 2); g.globalAlpha = ga; };
      if (!f.reflect) put('cast', L * 0.5, L * 1.02, 1);
      put('halo', 0, 0, VEIL);
      g.restore(); return;
    }
    if (f.reflect) { g.save(); g.scale(1, -0.55); g.fillStyle = ink(0.16 * a); g.fillText(Lt.ch, 0, -L * 0.55); g.restore(); }
    const warm = f.warm || 0, dusk = f.dusk ? E(tt / 1.6) : 0;
    if (air && !fine) { g.fillStyle = night ? `rgba(0,0,0,${0.25 * a})` : `rgba(30,50,80,${0.12 * a})`; g.fillText(Lt.ch, L * 0.12, L * 0.5); }
    if (!fine) { g.shadowColor = lit((night ? 0.75 : 1) * a); g.shadowBlur = L * 0.32; }
    const col = warm > 0 ? `rgba(${Math.round(22 + (226 - 22) * warm)},${Math.round(38 + (140 - 38) * warm)},${Math.round(58 + (60 - 58) * warm)},${(0.82 * a).toFixed(3)})`
      : dusk > 0 && !night ? `rgba(${Math.round(22 + 60 * (1 - dusk))},${Math.round(38 + 20 * (1 - dusk))},${Math.round(58 + 40 * (1 - dusk))},${(0.82 * a).toFixed(3)})` : ink(0.82 * a);
    g.fillStyle = col; g.fillText(Lt.ch, 0, 0);
    if (fine) { g.restore(); return; }
    g.shadowBlur = L * 0.12; g.fillText(Lt.ch, 0, 0);
    g.shadowBlur = 0; g.fillText(Lt.ch, 0, 0);
    g.restore();
    if (blow && gone > 0) {
      const st = Math.abs(X + Lt.hx - blow.x) / reach * front, age = blow.t - st;
      for (let p = 0; p < 26; p++) {
        const r1 = ((i * 31 + p * 17) % 97) / 97, r2 = ((i * 13 + p * 29) % 89) / 89, r3 = ((i * 7 + p * 41) % 83) / 83;
        const life = 1.6 + r3 * 0.8, k = age / life;
        if (k <= 0 || k >= 1) continue;
        const dir = Math.sign(X + Lt.hx - blow.x) || 1;
        const gx = hx + (r1 - 0.5) * Lt.w + (dir * (6 + r2 * 14) + 14) * age + 10 * age * age + Math.sin(age * 3 + r1 * 6) * 6;
        const gy = hy - r2 * L * 0.8 - (8 + r3 * 14) * age;
        g.fillStyle = night ? `rgba(225,235,250,${(0.8 * (1 - k)).toFixed(3)})` : `rgba(60,80,106,${(0.5 * (1 - k)).toFixed(3)})`;
        const s = 1 + r3 * 1.6; g.fillRect(gx, gy, s, s);
      }
    }
  });
  if (t.under) {
    const a = E((tt - 0.75) / 0.6) * (t.alpha == null ? 1 : t.alpha);
    if (a > 0.01) underName(g, { ...t.under, t: tt }, X, base + L * 1.42, L, a, night);
  } else if (t.run != null) {
    const a = E((tt - 0.45) / 0.6) * (t.alpha == null ? 1 : t.alpha) * (blow ? 1 - clamp(blow.t / 0.9, 0, 1) : 1);
    drawRunLine(g, t.run, X, base + L * 1.35, L, a, night, t.remix ? 'Remix' : '');
  }
  g.restore();
}
