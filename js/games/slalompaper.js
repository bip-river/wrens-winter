
import { drawChair, drawChairShadow, whoRides } from './slalomchairs.js';
import { bodyOn } from './slalombody.js';

const ridgeAt = (r, y) => { const u = Math.min(1, Math.max(0, (y - r.y0) / ((r.y1 - r.y0) || 1))); return { x: r.x0 + (r.x1 - r.x0) * u + (r.bow || 0) * Math.sin(Math.PI * u) ** 2, half: r.half * (1 - (r.taper || 0) * u) }; };
export const SNOW = '#fbfaf5';
let dpr = 1;
export const setDpr = d => { dpr = d || 1; };
export const LIFE = { wind: true, shake: true, spray: true, chairs: true, spill: true, puff: 0.7, sprayAmt: 1 };
export const setLife = o => Object.assign(LIFE, o);

const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

export function layer(g, u, make, kind, color, lift = 1) {
  if (kind === 'shade') return;
  g.beginPath(); make();
  g.save();
  g.shadowColor = 'rgba(30,50,80,.22)'; g.shadowOffsetX = 0.7 * u * dpr * lift; g.shadowOffsetY = 0.9 * u * dpr * lift; g.shadowBlur = 0;
  g.fillStyle = color; g.fill(); g.restore();
}

export const WOODS = { spread: 1.5 };
export const sizeOf = (kind, n) => (kind === 'rock' ? 1.075 + (hash(n) - 0.5) * 0.45 : kind === 'birch' ? 1.05 + (hash(n) - 0.5) * 0.3 : 1.05 + (hash(n) - 0.5) * 0.4) * 1;
export const drawnSize = (kind, n) => { const s = sizeOf(kind, n), mid = kind === 'rock' ? 1.075 : 1.05; return mid + (s - mid) * WOODS.spread; };
export const SUN = { a: 0.55, k: 1, alpha: 1 };
export function foot(g, u, r, tall, sh = SUN) {
  for (const d of Array.isArray(sh) ? sh : [sh]) {
    if (!d || d.alpha < 0.02) continue;
    g.save(); g.rotate(-d.a);
    g.fillStyle = `rgba(110,135,165,${(0.24 * d.alpha).toFixed(3)})`;
    g.beginPath(); g.ellipse(0, (tall * 0.42 * d.k) * u, r * 0.75 * u, tall * 0.5 * d.k * u, 0, 0, 7); g.fill();
    g.restore();
  }
  const gr = g.createRadialGradient(0, 0, r * 0.3 * u, 0, 0, r * u);
  gr.addColorStop(0, 'rgba(120,145,172,.40)'); gr.addColorStop(0.85, 'rgba(120,145,172,.24)'); gr.addColorStop(1, 'rgba(120,145,172,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r * u, 0, 7); g.fill();
}

export const FLAG = { wind: 1 };
export const BLOW = { x: null };
export function pole(g, u, color, dir, fade, t = 0, n = 0, tilt = null, tall = false, flap = 0, limp = 0) {
  g.globalAlpha = fade;
  const H = tall ? 7.4 : 5.6, F = tall ? 5.2 : 3.4;
  g.fillStyle = 'rgba(110,135,165,.3)'; g.beginPath(); g.ellipse(0.3 * u, 0.3 * u, 1.2 * u, 0.5 * u, 0, 0, 7); g.fill();
  g.fillStyle = SNOW; g.beginPath(); g.ellipse(0, 0.12 * u, 0.85 * u, 0.36 * u, 0, 0, 7); g.fill();
  for (let i = 0; i < 3; i++) {
    const x = (hash(n + i * 1.7) - 0.5) * 2.4 * u, y = (0.5 + hash(n + i * 2.9) * 0.9) * u, r = (0.14 + 0.14 * hash(n + i)) * u;
    g.fillStyle = 'rgba(150,170,195,.55)'; g.beginPath(); g.arc(x + r * 0.4, y + r * 0.4, r, 0, 7); g.fill();
    g.fillStyle = SNOW; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  const ax = tilt ? tilt.ax : 0, ay = tilt ? tilt.ay : 0;
  const tx = Math.sin(ax), ty = Math.sin(ay) * Math.cos(ax) - Math.cos(ax) * Math.cos(ay);
  const along = Math.max(0.12, Math.hypot(tx, ty));
  g.save(); g.rotate(Math.atan2(tx, -ty)); g.scale(1, along);
  g.lineCap = 'round';
  g.strokeStyle = '#1c1917'; g.lineWidth = 0.5 * u;
  g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -H * u); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.32)'; g.lineWidth = 0.12 * u;
  g.beginPath(); g.moveTo(-0.12 * u, -1.2 * u); g.lineTo(-0.12 * u, -H * u + 0.2 * u); g.stroke();
  layer(g, u, () => g.roundRect(-0.42 * u, -1.15 * u, 0.84 * u, 0.65 * u, 0.2 * u), 'accent', '#3a3f47', 0.5);
  g.fillStyle = '#8a929c'; g.fillRect(-0.42 * u, -1.15 * u, 0.84 * u, 0.16 * u);
  g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-0.3 * u, -1.0 * u, 0.14 * u, 0.4 * u);
  const folds = (cloth, len) => {
    g.save(); g.beginPath(); cloth(); g.clip();
    const sh = Math.sin(t * 5 + n) * 0.06 * len * u, gr = g.createLinearGradient(sh, 0, dir * len * u + sh, 0);
    gr.addColorStop(0, 'rgba(255,255,255,.14)'); gr.addColorStop(0.3, 'rgba(0,0,0,0)'); gr.addColorStop(0.48, 'rgba(0,0,0,.15)');
    gr.addColorStop(0.66, 'rgba(255,255,255,.08)'); gr.addColorStop(0.85, 'rgba(0,0,0,.12)'); gr.addColorStop(1, 'rgba(0,0,0,.04)');
    g.fillStyle = gr; g.fillRect(-len * u, -H * u - u, 2 * len * u, 5 * u);
    g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(-u * 3 * len, -H * u - u, 6 * len * u, 1.1 * u);
    g.restore();
  };
  const bl = BLOW.x, bk = bl == null ? 1 : 0.45 + 0.65 * Math.min(1.6, Math.abs(bl)), fq = bl == null ? 7 : 5 + 3.5 * Math.min(1.6, Math.abs(bl));
  const wind = (LIFE.wind ? FLAG.wind * bk : 0) * (1 - limp), wave = wind * Math.sin(t * fq + n) * 0.45 + flap * Math.sin(t * 24) * 1.3, wave2 = wind * Math.sin(t * fq + n + 1.7) * 0.35 + flap * Math.sin(t * 24 + 1.4) * 1.1;
  const reach = (1 - limp * 0.8) * (bl == null ? 1 : 1 + 0.14 * Math.max(-1.2, Math.min(1.2, bl * dir)) * (1 - limp)), sag = limp * 3.2;
  const cloth = () => {
    g.moveTo(0, -H * u);
    g.quadraticCurveTo(dir * F * 0.5 * reach * u, (-H - 0.3 + wave + sag * 0.5) * u, dir * F * reach * u, (-H + 0.9 + wave2 + sag) * u);
    g.lineTo(dir * F * 0.95 * reach * u, (-H + 1.9 + wave2 * 0.8 + sag) * u);
    g.quadraticCurveTo(dir * F * 0.5 * reach * u, (-H + 2.2 + wave + sag * 0.5) * u, 0, (-H + 2.3) * u);
    g.closePath();
  };
  layer(g, u, cloth, 'accent', color); folds(cloth, F * reach);
  g.restore();
  g.globalAlpha = 1;
}

export const LIFT = { riders: 0.72, gap: 70, speed: 4, pad: '#d9822b', scale: 2.8, high: 15 };
const shade = (hex, k) => {
  const n = parseInt(hex.slice(1), 16), f = c => Math.max(0, Math.min(255, Math.round(c * k)));
  return '#' + ((f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).padStart(6, '0');
};
function* chairsAt(y0, y1, t, xs, kind) {
  const gap = LIFT.gap, seats = kind ? kind.seats : 2;
  for (const [x, d] of kind && kind.up > 0 ? [[xs[1], -1], [xs[0], 1]] : [[xs[0], -1], [xs[1], 1]]) for (let y = Math.floor(y0 / gap) * gap - gap; y < y1 + gap; y += gap) {
    const shift = d * t * LIFT.speed, id = (Math.round(y / gap) - Math.floor(shift / gap)) * 2 + (d > 0 ? 1 : 0);
    yield { x, y: y + (d > 0 ? gap * 0.45 : 0) + (shift % gap + gap) % gap, id, down: d > 0, seats, who: whoRides(id, d > 0, seats, LIFT.riders) };
  }
}
export function chairShadows(g, u, sx, sy, top, bottom, t, xs, kind, sun, dpr = 1) {
  const s = sun || SUN, hi = LIFT.high * 0.62 * (s.k || 1), dx = Math.sin(s.a) * hi, dy = Math.cos(s.a) * hi * 0.8, al = s.alpha ?? 1;
  g.strokeStyle = `rgba(104,132,180,${0.2 * al})`; g.lineWidth = 0.2 * u;
  g.beginPath(); for (const x of xs) { g.moveTo(sx(x + dx), sy(top - 10)); g.lineTo(sx(x + dx), sy(bottom + 10)); } g.stroke();
  if (LIFE.chairs) for (const c of chairsAt(top - dy - 24, bottom - dy, t, xs, kind)) drawChairShadow(g, sx(c.x + dx), sy(c.y + dy + 6), u * LIFT.scale, dpr, c.down, c.who, c.seats, 0.42 * al);
}
export function chairs(g, u, sx, sy, top, bottom, t, xs, kind, dpr = 1, joy = null, clear = []) {
  g.strokeStyle = 'rgba(58,64,74,.72)'; g.lineWidth = 0.2 * u;
  g.beginPath(); for (const x of xs) { g.moveTo(sx(x), sy(top - 10)); g.lineTo(sx(x), sy(bottom + 10)); } g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 0.06 * u;
  g.beginPath(); for (const x of xs) { g.moveTo(sx(x - 0.07), sy(top - 10)); g.lineTo(sx(x - 0.07), sy(bottom + 10)); } g.stroke();
  if (LIFE.chairs) for (const c of chairsAt(top - 24, bottom, t, xs, kind)) {
    let see = 1;
    for (const w of clear) { const q = Math.max(0, Math.min(1, (Math.max(Math.abs(c.x - w.x) / w.rx, Math.abs(c.y + 8 - w.y) / w.ry) - 0.75) / 0.6)); see = Math.min(see, 1 - 0.72 * (w.k ?? 1) * (1 - q * q * (3 - 2 * q))); }
    g.globalAlpha = see;
    drawChair(g, sx(c.x), sy(c.y), u * LIFT.scale, dpr, c.down, c.who, c.seats, t, c.id, joy ? joy.k * Math.max(0, 1 - Math.abs(c.y - joy.y) / 110) : 0);
  }
  g.globalAlpha = 1;
}

const runs = new WeakMap();
const bitsOf = S => { let r = runs.get(S); if (!r) runs.set(S, r = { bits: [], t: S.time }); return r; };
export function lifeStep(S, near, on = null) {
  const r = bitsOf(S), bits = r.bits, dt = Math.max(0, Math.min(0.1, S.time - r.t));
  r.t = S.time;
  for (const b of bits) { if (b.vd != null) { b.drop += b.vd * dt; b.vd += 22 * dt; } b.x += b.vx * dt; b.y += b.vy * dt; b.z = Math.max(0, b.z + b.vz * dt); b.vz -= 30 * dt; b.life -= dt; }
  for (let i = bits.length - 1; i >= 0; i--) if (bits[i].life <= 0) bits.splice(i, 1);
  if (LIFE.puff && S.bent && S.bent.length) {
    for (const t of S.bent) {
      if (!t.bend || t.bend.puffed) continue;
      t.bend.puffed = true;
      const n = Math.round((6 + 16 * t.bend.size) * LIFE.puff);
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, sp = 2 + Math.random() * 6;
        bits.push({ x: t.x + Math.cos(a) * 1.2, y: t.y - 1 + Math.sin(a) * 1.5, vx: Math.cos(a) * sp + S.vx * 0.2, vy: Math.sin(a) * sp * 0.6 + S.speed * 0.35, z: 1 + Math.random() * 2, vz: 3 + Math.random() * 6, life: 0.6 + Math.random() * 0.6, r: 0.25 + Math.random() * 0.45 });
      }
    }
    S.bent = S.bent.filter(t => t.bend && S.time - t.bend.at < 1);
  }
  if (LIFE.puff && !bodyOn() && S.fall && !S.fall.puffed && S.time - S.fall.at < 0.2) {
    const f = S.fall, n = Math.round((10 + 22 * Math.min(1, f.v / 30)) * LIFE.puff * (f.how === 'tumble' ? 2 : f.how === 'face' || f.how === 'spin' ? 1.4 : f.how === 'bounce' || f.how === 'sit' ? 0.7 : 1));
    f.puffed = true;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = 3 + Math.random() * 7 * Math.min(1, f.v / 25);
      bits.push({ x: f.x + Math.cos(a) * 0.8, y: f.y + Math.sin(a) * 0.8, vx: Math.cos(a) * sp + f.dx * f.v * 0.25, vy: Math.sin(a) * sp * 0.6 + f.v * 0.3, z: 0.5 + Math.random(), vz: 5 + Math.random() * 7, life: 0.6 + Math.random() * 0.5, r: 0.3 + Math.random() * 0.45 });
    }
  }
  if (!dt || S.down > 0 || S.air > 0 || S.ended) return;
  if (LIFE.spray && !bodyOn() && on !== 'powder' && !(S.pipes || []).some(p => S.y > p.y0 && S.y < p.y1) && Math.abs(S.vx) > 14 && S.speed > 12) {
    const k = Math.round(Math.min(3, Math.floor(Math.abs(S.vx) / 12)) * LIFE.sprayAmt);
    for (let i = 0; i < k; i++) bits.push({ x: S.x - Math.sign(S.vx) * 1.2 + (Math.random() - 0.5), y: S.y + 1.5, vx: -S.vx * (0.25 + Math.random() * 0.25), vy: S.speed * 0.55, z: 0.3, vz: 6 + Math.random() * 5, life: 0.45 + Math.random() * 0.25, r: 0.25 + Math.random() * 0.3 });
  }
  if (LIFE.spill) {
    for (const r of S.ridges || []) {
      if (S.y < r.y0 + 2 || S.y > r.y1 - 2) continue;
      const { x: cx, half } = ridgeAt(r, S.y), off = S.x - cx;
      if (Math.abs(off) > half - (r.edge || 1.6) && S.speed > 6 && Math.random() < 0.55) {
        const sd = Math.sign(off) || 1;
        bits.push({ x: cx + sd * (half + 0.3), y: S.y + Math.random() * 1.5, vx: sd * (2 + Math.random() * 3), vy: S.speed * 0.15, z: 0, vz: 0, drop: 0, vd: 4 + Math.random() * 4, life: 0.7 + Math.random() * 0.4, r: 0.2 + Math.random() * 0.3 });
      }
      break;
    }
    for (const c of S.cornices || []) {
      if (c.spilt || S.y < c.y - 0.5 || S.y > c.y + 3) continue;
      c.spilt = true;
      for (let i = 0; i < 16; i++) bits.push({ x: S.x + (Math.random() - 0.5) * 6, y: c.y + Math.random(), vx: (Math.random() - 0.5) * 4, vy: S.speed * 0.2, z: 0, vz: 0, drop: 0, vd: 5 + Math.random() * 6, life: 0.8 + Math.random() * 0.5, r: 0.25 + Math.random() * 0.4 });
    }
  }
  if (LIFE.shake) for (const o of near) {
    if (o.shook || o.bare || (o.kind && o.kind !== 'tree')) continue;
    if (Math.abs(o.y - S.y) < 2 && Math.abs(o.x - S.x) < 7) {
      o.shook = S.time;
      for (let i = 0; i < 14; i++) bits.push({ x: o.x + (Math.random() - 0.5) * 4, y: o.y - 2 + (Math.random() - 0.5) * 2, vx: (Math.random() - 0.5) * 3, vy: (Math.random() - 0.5) * 2, z: 4 + Math.random() * 5, vz: -2 - Math.random() * 3, life: 0.9 + Math.random() * 0.5, r: 0.2 + Math.random() * 0.35 });
    }
  }
}
export function shed(S, x, y, dir, n = 3) {
  const bits = bitsOf(S).bits;
  for (let i = 0; i < n; i++) bits.push({ x: x + (Math.random() - 0.5) * 3, y: y - 1 + (Math.random() - 0.5) * 2, vx: dir * (5 + Math.random() * 6), vy: (Math.random() - 0.3) * 2, z: 5 + Math.random() * 6, vz: -1 - Math.random() * 2, life: 0.8 + Math.random() * 0.6, r: 0.15 + Math.random() * 0.25 });
}
export function lifeDraw(g, u, sx, sy, S, tint = '255,255,255') {
  for (const b of bitsOf(S).bits) {
    const k = b.drop ? 1 / (1 + b.drop * 0.12) : 1;
    if (!b.drop) {
      g.fillStyle = `rgba(110,135,165,${Math.min(1, b.life * 2.2) * 0.3})`;
      g.beginPath(); g.arc(sx(b.x) + b.z * 0.45 * u, sy(b.y) + b.z * 0.25 * u, b.r * u * 1.1, 0, 7); g.fill();
    }
    g.fillStyle = `rgba(${tint},${Math.min(1, b.life * 2.2) * 0.95})`;
    g.beginPath(); g.arc(sx(b.x), sy(b.y) - b.z * u + (b.drop || 0) * 0.6 * u, b.r * u * k, 0, 7); g.fill();
  }
}
export const flapOf = (f, now) => (f ? Math.max(0, Math.exp(-(now - f.at) * 3.5)) : 0);
export const POLE_SPRING = { spring: 13, damp: 3.4, knock: 1 };
export function poleTilt(hit, now) {
  if (!hit) return null;
  const d = Math.max(0, now - hit.at);
  const th = hit.mode === 'down' ? 1.45 * Math.min(1, d / 0.18)
    : (hit.a || 1) * 1.45 * POLE_SPRING.knock * Math.exp(-POLE_SPRING.damp * d) * Math.sin(POLE_SPRING.spring * d);
  if (Math.abs(th) < 0.002 && d > 0.2) return null;
  const ux = hit.ux != null ? hit.ux : hit.dir * 0.6, uy = hit.uy != null ? hit.uy : 0.8;
  return { ax: th * ux, ay: th * uy };
}
