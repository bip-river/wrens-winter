import { CHOUGH } from './slalomchoughlay.js';
import { inLight } from './slalompictures.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), PI2 = Math.PI * 2;
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const near = a => a - PI2 * Math.round(a / PI2);

export const FLY = { ways: 16, beat: [0, 12], deep: [12, 8], glide: 20, tuck: 21, left: 22, right: 23, flare: 24 };
export const SIT = { ways: 8, stand: 0, look: 1, peck: [5, 6, 7, 8, 7, 8, 6, 5], walk: [9, 8], crouch: [17, 18], puff: 19 };
export const BIRD = {
  flock: 7,
  beats: 4.7, deep: 6,
  stride: 0.97, walk: 2.2,
  off: 0.12,
  apart: 9,
  clear: 17,
};

export function flockOf(y0, r = null) {
  if (r) { const at = r.mix([...Array(BIRD.flock).keys()]), n = Math.floor(400 * r()); return flockOf(y0).map((b, i, L) => ({ ...b, x: r.near(L[at[i]].x, 1.5), y: L[at[i]].y, a: Math.floor(8 * r()) * Math.PI / 4, n, stays: 0.9 * b.h, bold: !i })); }
  return [...Array(BIRD.flock)].map((_, i) => ({ i, h: hash(i * 7.3), x: 13 + ((i * 11.3) % 29), y: y0 + i * 9.4 + 4 * hash(i * 5.9 + 1), z: 0, vx: 0, vy: 0, sit: true, a: Math.floor(8 * hash(i * 2.2)) * Math.PI / 4, ph: hash(i * 9.1), n: 0, at: -99, pic: 0, up: 0, lean: 0, hop: 0 }));
}

export function pottering(b, dt, t, eye, down) {
  if (t < b.at) b.at = -99;
  if (b.landed > 0) { b.landed -= dt; b.pic = b.landed > 0.2 ? SIT.crouch[1] : b.landed > 0.12 ? SIT.crouch[0] : SIT.puff; return; }
  if (b.hop > 0) { b.hop = Math.max(0, b.hop - dt); b.z = 0.55 * Math.sin(Math.PI * b.hop / 0.2); b.pic = b.hop > 0.15 || b.hop < 0.04 ? SIT.crouch[0] : SIT.stand; if (b.hop < 0.1) b.a = b.to; if (!b.hop) b.z = 0; return; }
  if (t >= b.at + (b.long || 0)) {
    b.n++; b.at = t; const r = hash(b.i * 3.7 + b.n * 1.93), q = hash(b.i * 8.1 + b.n * 2.71), way = Math.PI / 4;
    const want = eye ? Math.round(Math.atan2(eye[0] - b.x, eye[1] - b.y) / way) * way : b.a + (q < 0.5 ? -way : way);
    if ((eye && Math.abs(near(want - b.a)) > 0.1) || (!eye && r < 0.24)) { b.to = want; b.hop = 0.2; b.long = 0.25; b.does = 'stand'; }
    else if (r < (eye ? 0.55 : 0.42)) { b.does = 'look'; b.k = Math.floor(q * 4); b.long = 0.5 + 0.8 * q; }
    else if (r < 0.72 && !eye) { b.does = 'peck'; b.long = 0.62; }
    else if (r < 0.9 && !eye) { b.does = 'walk'; b.long = 0.5 + 0.9 * q; b.went = 0; }
    else { b.does = 'stand'; b.long = 0.4 + 0.7 * q; }
  }
  const e = t - b.at;
  if (down) { b.pic = b.does === 'look' ? SIT.look + b.k : SIT.peck[b.does === 'peck' ? 1 : 0]; return; }
  if (b.does === 'walk') { const d = BIRD.walk * dt; b.x += d * Math.sin(b.a); b.y += d * Math.cos(b.a); b.went += d; b.pic = SIT.walk[0] + Math.floor(b.went / BIRD.stride * SIT.walk[1]) % SIT.walk[1]; }
  else b.pic = b.does === 'look' ? SIT.look + b.k : b.does === 'peck' ? SIT.peck[Math.min(7, Math.floor(e / 0.075))] : SIT.stand;
}

export function flying(b, dt, flock, { to: [tx, ty, tz], v, along = 0, quick = 3.4, land = null, her = null }) {
  if (b.up < BIRD.off) { b.up += dt; b.pic = b.up < BIRD.off / 2 ? -1 - SIT.crouch[0] : -1 - SIT.crouch[1]; return; }
  b.up += dt;
  const dx = tx - b.x, dy = ty - b.y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, dt * quick * clamp((b.up - BIRD.off) / 0.5, 0.25, 1)), slow = Math.min(1, d / 16);
  let ax = dx / d * v * slow, ay = dy / d * v * slow + along;
  for (const o of flock) if (o !== b && !o.sit && !o.far) {
    const x = b.x - o.x, y = b.y - b.z - o.y + o.z, q = Math.hypot(x, y); if (q < BIRD.apart) { const f = 170 * (1 - q / BIRD.apart) / (q || 1); ax += (x || b.h - 0.5) * f; ay += y * f; }
  }
  b.vx += (ax - b.vx) * k; b.vy += (ay - b.vy) * k;
  if (her) { const x = b.x - her[0], y = b.y - b.z - her[1] - 1.5, q = Math.hypot(x, y); if (q < BIRD.clear) { const f = 1500 * dt * (1 - q / BIRD.clear) / (q || 1); b.vx += (x || b.h - 0.5) * f; b.vy += y * f; } }
  b.x += b.vx * dt; b.y += b.vy * dt;
  const rise = tz - b.z; b.z = Math.max(0, b.z + rise * Math.min(1, dt * (land == null ? 3 : 8)));
  const was = b.a, sp = Math.hypot(b.vx, b.vy); if (sp > 6) b.a = b.a + clamp(near(Math.atan2(b.vx, b.vy) - b.a), -9 * dt, 9 * dt);
  b.lean += (near(b.a - was) / Math.max(dt, 1e-3) - b.lean) * Math.min(1, dt * 8);
  const down = land != null && land < 13, deep = b.up < 0.62 || down, rest = !deep && rise < 3 && Math.sin(b.up * (1.1 + 0.7 * b.h) + b.ph * PI2) > 0.15 - Math.min(0.9, Math.abs(b.lean) * 0.35), n = deep ? FLY.deep[1] : FLY.beat[1];
  const level = b.ph2 > 0.2 && b.ph2 < 0.36;
  if (!(rest && (b.still || level))) { b.still = false; b.ph2 = ((b.ph2 ?? 0.06) + dt * (deep ? BIRD.deep : BIRD.beats + 0.7 * b.h)) % 1; } else b.still = true;
  b.pic = b.still ? (b.lean > 1.1 ? FLY.right : b.lean < -1.1 ? FLY.left : b.vy > 104 ? FLY.tuck : FLY.glide) : down && land < 5 ? FLY.flare : (deep ? FLY.deep[0] : FLY.beat[0]) + Math.floor(b.ph2 * n) % n;
}
export function takeOff(b) { b.sit = false; b.up = 0; b.ph2 = 0.02; b.still = false; b.vx = b.vy = 0; b.z = 0; b.hop = 0; b.landed = 0; b.lean = 0; }
export function alight(b, x, y) { b.sit = true; b.x = x; b.y = y; b.z = 0; b.vx = b.vy = 0; b.landed = 0.3; b.a = Math.round(b.a / (Math.PI / 4)) * Math.PI / 4; b.at = -99; b.long = 0; }

export function drawChough(g, sheets, u, b, shade, evening) {
  const s = sheets && sheets[shade ? 'birdshade' : 'birds']; if (!s || !s.im) return;
  const air = b.pic >= 0 && !b.sit, n = air ? FLY.ways : SIT.ways, pic = air ? b.pic : b.pic < 0 ? -1 - b.pic : b.pic, w = Math.round(b.a / PI2 * n), q = CHOUGH[(air ? 'fly' : 'sit') + (shade ? 'Shade' : '')][pic * n + ((w % n) + n) % n], k = u / (shade ? CHOUGH.soft : CHOUGH.dots);
  if (!q) return;
  if (air) g.rotate(w / n * PI2 - b.a);
  if (shade) g.globalAlpha *= air ? clamp(0.5 - b.z * 0.009, 0.26, 0.5) : 0.52;
  g.imageSmoothingEnabled = true; g.drawImage(shade ? s.im : inLight(s.im, evening), q[0], q[1], q[2], q[3], q[4] * u, q[5] * u, q[2] * k, q[3] * k);
}
