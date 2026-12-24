import { GREAT, bankLong, bankRim, bankTall } from './slalombank.js';

const hash = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const able = () => typeof OffscreenCanvas === 'function' || typeof document !== 'undefined';
const canvas = (w, h) => (typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }));

export const BANK_CROWD = { thick: 1, wave: 58 };
export const setBankCrowd = o => Object.assign(BANK_CROWD, o);

const COATS = ['#a8332b', '#2f5d46', '#c98a1b', '#24446e', '#6a3a60', '#3b6ea5', '#d07a2a', '#31343c', '#8a3d62', '#4f7a3a', '#d8d2c2', '#1f6f78'];
const HATS = ['#c8322a', '#f3f1ea', '#1c1917', '#e0b63a', '#2d5f86', '#b9524a', '#3d7a5c', '#d98a4a'];
const CLOTHS = ['#b23a30', '#2c5f9e', '#efece2', '#dca63c', '#3a7a5a'];
const LOOKS = 26;
const lookOf = i => ({ coat: COATS[(i * 5 + 1) % COATS.length], hat: HATS[(i * 3 + 2) % HATS.length], scarf: HATS[(i * 7 + 5) % HATS.length], pants: ['#2b2d33', '#3a3f55', '#4a3d36', '#26384c'][i % 4], kid: i % 6 === 4, has: ['', 'bell', '', 'flag', 'bell', '', 'horn'][i % 7], bobble: i % 3 !== 1 });

function fan(g, L, up, dir) {
  const ink = 'rgba(28,36,54,.35)', skin = '#e6bd98';
  g.fillStyle = '#23252b'; for (const k of [-1, 1]) { g.beginPath(); g.ellipse(k * 0.62, -0.05, 0.62, 0.4, 0, 0, 7); g.fill(); }
  g.fillStyle = L.pants; for (const k of [-1, 1]) { g.beginPath(); g.roundRect(k * 0.6 - 0.48, -1.55, 0.96, 1.5, 0.35); g.fill(); }
  const arm = (k, w) => {
    const a = up * w, x = k * 1.35, hx = k * (1.75 + 0.35 * a), hy = -2.5 + (1 - a) * 0.75 - a * 3.6;
    g.strokeStyle = L.coat; g.lineWidth = 0.92; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, -3.15); g.quadraticCurveTo(k * (2.05 - 0.1 * a), -2.7 - 1.2 * a, hx, hy); g.stroke();
    g.fillStyle = L.scarf; g.beginPath(); g.arc(hx, hy - 0.15, 0.5, 0, 7); g.fill();
    return [hx, hy];
  };
  const far = arm(-dir, 0.92);
  const c = g.createLinearGradient(-1.7, -4, 1.6, -0.8); c.addColorStop(0, L.coat); c.addColorStop(1, L.coat);
  g.fillStyle = c; g.beginPath(); g.moveTo(-1.45, -1.05); g.bezierCurveTo(-1.95, -2.4, -1.75, -3.9, -0.7, -4.0); g.lineTo(0.7, -4.0); g.bezierCurveTo(1.75, -3.9, 1.95, -2.4, 1.45, -1.05); g.quadraticCurveTo(0, -0.7, -1.45, -1.05); g.fill();
  g.save(); g.clip(); g.fillStyle = 'rgba(20,28,52,.24)'; g.beginPath(); g.ellipse(1.5, -2.1, 1.35, 2.3, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.ellipse(-1, -3.3, 0.85, 1.1, 0.3, 0, 7); g.fill();
  g.strokeStyle = ink; g.lineWidth = 0.09; for (const y of [-1.75, -2.55, -3.3]) { g.beginPath(); g.moveTo(-1.8, y); g.quadraticCurveTo(0, y + 0.28, 1.8, y); g.stroke(); } g.restore();
  const near = arm(dir, 1);
  g.fillStyle = L.scarf; g.beginPath(); g.ellipse(0, -4.0, 0.98, 0.42, 0, 0, 7); g.fill();
  const hx = dir * 0.12, hy = -4.95; g.fillStyle = skin; g.beginPath(); g.arc(hx, hy, 0.92, 0, 7); g.fill();
  g.fillStyle = 'rgba(180,84,70,.35)'; g.beginPath(); g.arc(hx + dir * 0.42, hy + 0.3, 0.28, 0, 7); g.fill();
  g.fillStyle = '#2a2c34'; for (const k of [-0.05, 0.5]) { g.beginPath(); g.arc(hx + dir * k, hy + 0.02, 0.11, 0, 7); g.fill(); }
  if (up > 0.4) { g.fillStyle = '#7c2f2c'; g.beginPath(); g.ellipse(hx + dir * 0.24, hy + 0.45, 0.22, 0.26, 0, 0, 7); g.fill(); }
  g.fillStyle = L.hat; g.beginPath(); g.moveTo(hx - 1.0, hy - 0.18); g.bezierCurveTo(hx - 1.02, hy - 1.5, hx + 1.02, hy - 1.5, hx + 1.0, hy - 0.18); g.quadraticCurveTo(hx, hy - 0.55, hx - 1.0, hy - 0.18); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 0.26; g.beginPath(); g.moveTo(hx - 0.95, hy - 0.28); g.quadraticCurveTo(hx, hy - 0.62, hx + 0.95, hy - 0.28); g.stroke();
  if (L.bobble) { g.fillStyle = '#f3f1ea'; g.beginPath(); g.arc(hx - 0.05, hy - 1.3, 0.42, 0, 7); g.fill(); }
  if (L.has === 'bell') { const [x, y] = near; g.save(); g.translate(x, y - 0.35); g.rotate(dir * (0.5 - up)); g.fillStyle = '#8b6c3a'; g.beginPath(); g.moveTo(-0.32, -0.75); g.lineTo(0.32, -0.75); g.lineTo(0.62, 0.35); g.lineTo(-0.62, 0.35); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,240,200,.55)'; g.fillRect(-0.24, -0.6, 0.17, 0.8); g.fillStyle = '#4a3a20'; g.beginPath(); g.arc(0.1, 0.45, 0.17, 0, 7); g.fill(); g.restore(); }
  if (L.has === 'horn') { const [x, y] = far; g.fillStyle = '#e8e2d2'; g.beginPath(); g.moveTo(x, y - 0.3); g.lineTo(x - dir * 0.4, y - 1.6); g.lineTo(x + dir * 0.7, y - 1.5); g.closePath(); g.fill(); }
}
const BOX = { x: -5, y: -10.4, w: 10, h: 11.2 }, UPS = [0, 0.55, 1];
let SHEET = null;
function sheet(k) {
  if (SHEET && SHEET.k === k) return SHEET;
  const w = Math.ceil(BOX.w * k), h = Math.ceil(BOX.h * k), c = canvas(w * LOOKS, h * UPS.length * 2), g = c.getContext('2d');
  for (let i = 0; i < LOOKS; i++) for (let p = 0; p < UPS.length; p++) for (const d of [0, 1]) {
    const L = lookOf(i), s = k * (L.kid ? 0.68 : 0.94 + 0.12 * hash(i)); g.save(); g.setTransform(s, 0, 0, s, i * w - BOX.x * k, (p * 2 + d) * h - BOX.y * k); fan(g, L, UPS[p], d ? 1 : -1); g.restore();
  }
  return (SHEET = { k, c, w, h });
}

const isBank = b => b.wide != null, edgeOf = (b, y) => (isBank(b) ? bankRim(b, y) : b.x0 + (b.x1 - b.x0) * ss((y - b.y0) / (b.y1 - b.y0)));
const highOf = (b, y) => (isBank(b) ? b.tall * bankTall(b, y) * GREAT.tilt : 0), endsOf = b => (isBank(b) ? Math.min(GREAT.ends, bankLong(b) * 0.3) : 0);
export const linesOf = S => [...(S.banks || []), ...(S.stands || [])].filter(b => b.race);

function crowdOf(b) {
  const want = BANK_CROWD.thick * b.race;
  if (b.fans && b.fans.thick === want) return b.fans;
  const list = [], e = endsOf(b) * 0.82, y0 = b.y0 + e, y1 = b.y1 - e, wide = b.wide > 17 ? 3 : 2;
  for (let row = 0; row < wide; row++) for (let y = y0 + row * 1.3, i = 0; y < y1; y += 3.5 + 1.7 * hash(i * 3.3 + row * 9 + b.n), i++) {
    const n = i + row * 57 + b.n * 131, knot = 0.5 + 0.5 * Math.sin(y * 0.085 + b.n * 2.1) + 0.35 * Math.sin(y * 0.21 + row), t = (y - y0) / (y1 - y0), mid = isBank(b) ? 1 - Math.abs(t * 2 - 1) ** 3 : 0.35 + 0.9 * t * t;
    if (hash(n * 1.7) > (0.42 + 0.5 * knot) * (row ? 0.92 - 0.2 * row : 1) * mid * BANK_CROWD.thick * b.race) continue;
    list.push({ y: y + 1.4 * (hash(n * 2.9) - 0.5), out: (isBank(b) ? 3.9 : 3.3) + row * 2.9 + 1.2 * hash(n * 4.1), look: Math.floor(hash(n * 5.3) * LOOKS), at: hash(n * 6.1) * 6.28, quick: 6.5 + 3 * hash(n * 7.7), keen: 0.55 + 0.45 * hash(n * 8.3) });
  }
  list.sort((p, q) => p.y - q.y); list.thick = want;
  Object.defineProperty(b, 'fans', { value: list, writable: true, configurable: true, enumerable: false });
  return list;
}

export function warmFans(u, dpr) { if (able()) sheet(Math.min(9, Math.round(u * dpr * 2) / 2)); }
export function drawFans(g, u, S, sx, sy, top, bottom, dpr, time, calm, joy = 0) {
  if (!able()) return;
  const k = Math.min(9, Math.round(u * dpr * 2) / 2);
  for (const b of linesOf(S)) {
    if (b.y1 < top - 4 || b.y0 > bottom + 14) continue;
    const P = sheet(k), list = crowdOf(b), high = y => highOf(b, y), sd = b.side, near = S.started && !(S.down > 0) ? 1 : 0, home = !isBank(b) && S.ended;
    g.fillStyle = 'rgba(96,126,176,.3)'; g.beginPath();
    const seen = list.filter(f => f.y - high(f.y) > top - 3 && f.y - high(f.y) < bottom + 12);
    for (const f of seen) { const x = sx(edgeOf(b, f.y) + sd * f.out), y = sy(f.y - high(f.y)); g.moveTo(x + 3.4 * u, y + 1.7 * u); g.ellipse(x + 1.5 * u, y + 0.95 * u, 2.5 * u, 0.72 * u, 0.5, 0, 7); }
    g.fill();
    for (const f of seen) {
      const d = f.y - S.y - 14, e = near * (home ? ss(1 - Math.abs(d) / 150) : ss(1 - Math.abs(d) / BANK_CROWD.wave)) * f.keen, beat = calm ? 0.5 : 0.5 + 0.5 * Math.sin(time * f.quick + f.at), up = e * (0.55 + 0.6 * beat), p = up > 0.66 ? 2 : up > 0.24 ? 1 : 0;
      const x = sx(edgeOf(b, f.y) + sd * f.out), y = sy(f.y - high(f.y)) - e * beat * (0.95 + 1.3 * joy) * u + (calm ? 0 : Math.sin(time * 1.3 + f.at) * 0.05 * u);
      g.drawImage(P.c, f.look * P.w, (p * 2 + (sd < 0 ? 1 : 0)) * P.h, P.w, P.h, x + BOX.x * u, y + BOX.y * u, BOX.w * u, BOX.h * u);
      if (lookOf(f.look).has === 'flag') flag(g, u, x + sd * 1.7 * u, y - (2.4 + 3.2 * up) * u, time, f, e, calm);
    }
    pennants(g, u, b, sx, sy, top, bottom, time, calm, S.y);
  }
}
function flag(g, u, x, y, t, f, e, calm) {
  const a = calm ? 0.15 : Math.sin(t * (2 + 3.4 * e) + f.at) * (0.18 + 0.42 * e), tx = x + Math.sin(a) * 6 * u, ty = y - Math.cos(a) * 6 * u, w = calm ? 0.2 : Math.sin(t * 7 + f.at) * 0.5;
  g.strokeStyle = '#4a3a28'; g.lineWidth = 0.2 * u; g.beginPath(); g.moveTo(x, y); g.lineTo(tx, ty); g.stroke();
  g.fillStyle = CLOTHS[f.look % CLOTHS.length]; g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(tx + 2.2 * u, ty + (w - 0.3) * u, tx + 4.4 * u, ty + w * u + 0.3 * u); g.lineTo(tx + 4.2 * u, ty + (2.5 + w) * u); g.quadraticCurveTo(tx + 2 * u, ty + (2.2 - w) * u, tx - Math.sin(a) * 2.5 * u, ty + 2.6 * u); g.closePath(); g.fill();
}
function pennants(g, u, b, sx, sy, top, bottom, t, calm, her) {
  const e = endsOf(b) * 0.72, gap = 9.5, n = Math.floor(((b.fence ?? b.y1) - b.y0 - 2 * e) / gap), at = i => { const y = b.y0 + e + i * gap; return [edgeOf(b, y) + b.side * 1.9, y - highOf(b, y)]; }, H = 3.4;
  const cloth = [new Path2D(), new Path2D()], cord = new Path2D(), poles = new Path2D();
  for (let i = 0; i <= n; i++) {
    const [x, y] = at(i); if (y < top - 14 || y > bottom + 14) continue;
    poles.moveTo(sx(x), sy(y)); poles.lineTo(sx(x), sy(y - H));
    if (i === n) continue;
    const [x1, y1] = at(i + 1), mx = (x + x1) / 2 + b.side * 0.5, my = (y + y1) / 2 - H + 0.7; cord.moveTo(sx(x), sy(y - H + 0.15)); cord.quadraticCurveTo(sx(mx), sy(my), sx(x1), sy(y1 - H + 0.15));
    for (let j = 0; j < 5; j++) {
      const q = (j + 0.5) / 5, r = 1 - q, px = r * r * x + 2 * r * q * mx + q * q * x1, py = r * r * (y - H + 0.15) + 2 * r * q * my + q * q * (y1 - H + 0.15), near = Math.exp(-(((y + q * gap - her) / 22) ** 2)), w = calm ? 0.2 : Math.sin(t * (4 + 7 * near) + (i * 5 + j) * 1.1), out = -b.side * (0.1 + 0.25 * w + 0.9 * near), c = cloth[(i * 5 + j) % 2];
      c.moveTo(sx(px - 0.1), sy(py - 0.62)); c.lineTo(sx(px + 0.1), sy(py + 0.62)); c.lineTo(sx(px + out - b.side * 0.95), sy(py + 0.25 + 0.35 * w + 0.6 * (1 - near))); c.closePath();
    }
  }
  g.save(); g.lineCap = 'round';
  g.strokeStyle = 'rgba(96,126,176,.32)'; g.lineWidth = 0.3 * u; g.save(); g.translate(1.6 * u, 3.6 * u); g.stroke(cord); g.restore();
  g.strokeStyle = '#7a5a3a'; g.lineWidth = 0.34 * u; g.stroke(poles); g.strokeStyle = 'rgba(60,66,86,.7)'; g.lineWidth = 0.14 * u; g.stroke(cord);
  g.fillStyle = '#a52a21'; g.fill(cloth[0]); g.fillStyle = '#213a5c'; g.fill(cloth[1]);
  g.restore();
}
