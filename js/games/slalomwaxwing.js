import { WAXWING } from './slalomwaxwinglay.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), PI2 = Math.PI * 2;
export const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const near = a => a - PI2 * Math.round(a / PI2);

export const FLY = { ways: 16, beat: 10, glide: 10, shut: 11, left: 12, right: 13, flare: 14 };
export const SIT = { ways: 8, stand: 0, look: 1, crouch: [9, 10], puff: 11, jab: [12, 13, 14], twist: [15, 16], gulp: [17, 18] };
export const BIRD = {
  beats: 8.5,
  apart: 5,
  bound: 1.15,
  size: 2.05,
  bill: 1.35,
};

const EVEN = { eats: 0, cross: 1 }, like = i => ({ eats: 0.36 * (hash(i * 11.3) - 0.5), cross: hash(i * 4.1) < 0.11 ? 3.5 : hash(i * 4.1) < 0.5 ? 0.3 : 1 });
export const bird = (i, [x, y, z], sit = true, luck = 0) => ({ i, luck: luck % 977, ...(luck ? like(i) : EVEN), h: hash(i * 7.3), h2: hash(i * 3.9 + 5 + (luck % 977) * 1.7), x, y, z, vx: 0, vy: 0, vz: 0, sit, a: Math.floor(8 * hash(i * 2.2 + (luck % 977) * 0.9)) * Math.PI / 4, pic: SIT.stand, ph: hash(i * 9.1), lean: 0, up: 0, landed: 0, todo: [], left: 0 });

const lot = b => hash(b.i * 5.37 + (b.lots = (b.lots || 0) + 1) * 3.71 + (b.luck || 0) * 2.3);
const { stand, look, crouch, puff, jab, twist, gulp } = SIT, glance = b => look + Math.floor(4 * lot(b));
const WAYS = Array.from({ length: 8 }, (_, w) => [Math.sin(w * Math.PI / 4), Math.cos(w * Math.PI / 4)]);
export const wayTo = (x, y) => ((Math.round(Math.atan2(x, y) / (Math.PI / 4)) % 8) + 8) % 8;
const face = (b, w) => { b.a = w * Math.PI / 4; };
function looks(b, n = 1 + Math.floor(3 * lot(b))) { for (let j = 0; j < n; j++) b.todo.push([lot(b) < 0.3 ? stand : glance(b), 0.12 + 0.75 * lot(b) ** 2]); }
function eats(b) {
  for (let j = 1 + Math.floor(4.5 * lot(b)); j > 0; j--) { b.todo.push([jab[0], 0.04 + 0.05 * lot(b)], [jab[1], 0.03], [jab[2], 0.05 + 0.05 * lot(b), 'hit'], [jab[1], 0.035], [jab[0], 0.05 + 0.3 * lot(b) ** 3]); if (lot(b) < 0.12) b.todo.push([glance(b), 0.1 + 0.2 * lot(b)]); }
  if (lot(b) < 0.28) return;
  b.todo.push([jab[1], 0.03], [jab[2], 0.09, 'hit']); for (let j = 1 + Math.floor(4 * lot(b)); j > 0; j--) b.todo.push([twist[j % 2], 0.05 + 0.04 * lot(b), 'tug']);
  b.todo.push([jab[1], 0.05, 'tear'], [stand, 0.05 + 0.06 * lot(b)]); for (let j = lot(b) < 0.3 ? 2 : 1; j > 0; j--) b.todo.push([gulp[0], 0.06], [gulp[1], 0.09 + 0.16 * lot(b)], [gulp[0], 0.05]);
  b.todo.push([stand, 0.08 + 0.3 * lot(b)]);
}
export function sitting(b, dt, t, food, happens) {
  if (b.landed > 0) { b.todo = [[crouch[1], 0.07], [crouch[0], 0.08], [puff, 0.1 + 0.2 * lot(b)]]; b.landed = 0; b.left = 0; }
  if (!b.todo.length) { const r = lot(b); if (food && r < 0.6 + (b.eats || 0)) eats(b); else if (r < 0.9) looks(b); else if (r < 0.95) b.todo.push([puff, 0.4 + 1.2 * lot(b)]); else if (!food) { face(b, Math.round(b.a / (Math.PI / 4)) + (lot(b) < 0.5 ? 1 : 7)); b.todo.push([crouch[0], 0.06], [stand, 0.3]); } else looks(b, 1); }
  b.left = (b.left || 0) - dt;
  while (b.left <= 0 && b.todo.length) { const [pic, long, what] = b.todo.shift(); b.pic = pic; b.left += long; if (what && happens) happens(b, what); }
}

export function places(T) {
  const L = []; for (const a of T.apples) if (a.still) for (let w = 0; w < 8; w++) {
    const d = BIRD.bill + a.r * 0.8, x = a.x - WAYS[w][0] * d, y = a.y - WAYS[w][1] * d;
    if (T.apples.every(q => q === a || Math.hypot(q.x - x, q.y - y) > q.r + 0.55)) L.push({ a, w, x, y });
  }
  return L;
}
const open = (T, b, p) => T.birds.every(o => o === b || !(o.seat || o.sit && o.home) || Math.hypot((o.seat || o).x - p.x, (o.seat || o).y - p.y) > 1.5);
export function seat(T, b, far) {
  let best = null, least = 1e9; for (let n = 0; n < 14; n++) { const p = T.places[Math.floor(lot(b) * T.places.length)]; if (!p || p === b.seat || !open(T, b, p)) continue; const d = Math.hypot(p.x - b.x, p.y - b.y), q = Math.abs(d - far) + 3 * lot(b); if (q < least) { least = q; best = p; } }
  return best;
}
const moves = (b, to, fly) => {
  const d = Math.hypot(to.x - b.x, to.y - b.y, (to.z || 0) - b.z); b.todo = []; b.left = 0;
  b.move = { x: b.x, y: b.y, z: b.z, vx: b.sit ? 0 : b.vx, vy: b.sit ? 0 : b.vy, to, e: 0, fly, n: Math.max(1, Math.round(d / 1.25)), T: fly ? 0.34 + d / 25 + 0.12 * lot(b) : Math.max(1, Math.round(d / 1.25)) * (0.15 + 0.05 * lot(b)), high: fly ? (b.sit ? Math.min(9, 1.6 + 0.22 * d) : 0) : 0.55 };
  if (fly) b.sit = false;
};
function moving(b, dt, T) {
  const m = b.move, was = b.a; m.e += dt; const p = clamp(m.e / m.T, 0, 1), to = m.to, dx = to.x - m.x, dy = to.y - m.y;
  if (m.fly) {
    const q = p * p * (3 - 2 * p), on = p * (1 - p) * (1 - p) * m.T, x0 = b.x, y0 = b.y; b.x = m.x + dx * q + m.vx * on; b.y = m.y + dy * q + m.vy * on; b.z = m.z + ((to.z || 0) - m.z) * q + m.high * 4 * p * (1 - p);
    if (Math.hypot(b.x - x0, b.y - y0) > 3 * dt) b.a += clamp(near(Math.atan2(b.x - x0, b.y - y0) - b.a), -9 * dt, 9 * dt); b.lean = 0; b.beat = ((b.beat ?? b.ph) + dt * (BIRD.beats + 3)) % 1; b.pic = p > 0.82 ? FLY.flare : Math.floor(b.beat * FLY.beat) % FLY.beat;
  } else {
    const k = Math.min(m.n - 1, Math.floor(p * m.n)), u = p * m.n - k, q = (k + clamp((u - 0.2) / 0.7, 0, 1)) / m.n; b.x = m.x + dx * q; b.y = m.y + dy * q; const up = clamp((u - 0.2) / 0.7, 0, 1); b.z = to.ground(b.x, b.y) + m.high * 4 * up * (1 - up);
    face(b, wayTo(dx, dy)); b.pic = u < 0.2 || u > 0.92 ? crouch[0] : stand;
  }
  if (p < 1) return;
  Object.assign(b, { sit: true, move: null, x: to.x, y: to.y, z: to.z || 0, vx: 0, vy: 0, vz: 0 }); face(b, to.w ?? Math.round(was / (Math.PI / 4)));
  b.todo = m.fly ? [[crouch[1], 0.06], [crouch[0], 0.07], [stand, 0.05 + 0.2 * lot(b)]] : [[stand, 0.03 + 0.1 * lot(b)]]; b.left = 0;
  if (to.away) return;
  const o = T.birds.find(q => q !== b && q.sit && !q.move && q.home && Math.hypot(q.x - b.x, q.y - b.y) < 2.9); if (!o || lot(b) > (m.fly ? 0.4 : 0.2) * Math.max(b.cross ?? 1, o.cross ?? 1)) return;
  const [stays, goes] = lot(b) < 0.7 + 0.12 * ((o.cross ?? 1) - (b.cross ?? 1)) ? [o, b] : [b, o], back = wayTo(goes.x - stays.x, goes.y - stays.y); stays.was = Math.round(stays.a / (Math.PI / 4)); face(stays, back);
  stays.todo = [[puff, 0.09], [jab[1], 0.04], [jab[2], 0.08, 'cry'], [jab[0], 0.07], [jab[2], 0.07], [puff, 0.25, 'turn']]; stays.left = 0; goes.todo = [[crouch[0], 0.12], [crouch[1], 0.05, 'flee']]; goes.left = 0;
}
const seated = (T, b, p) => ({ ...p, z: T.ground(p.x, p.y), ground: T.ground });
export function takes(T, b, p, fly = true) { b.home = true; b.seat = p; moves(b, seated(T, b, p), fly); }
export function feeding(b, dt, t, T) {
  if (b.move) { moving(b, dt, T); return; }
  if (b.away) { b.away -= dt; sitting(b, dt, t, false); if (b.away <= 0) { b.away = 0; const p = seat(T, b, 0); if (p) takes(T, b, p); else b.away = 0.5 + lot(b); } return; }
  if (!b.todo.length) {
    const r = lot(b);
    if (r < 0.62 + (b.eats || 0) * 0.7) { eats(b); if (lot(b) < 0.6) looks(b, 1); }
    else if (r < 0.75) looks(b);
    else if (r < 0.8) b.todo.push([puff, 0.4 + 0.9 * lot(b)]);
    else if (r < 0.93) { const p = seat(T, b, 1.5 + 2 * lot(b)); if (p && Math.hypot(p.x - b.x, p.y - b.y) < 5.5 && clear(T, b, p)) { b.seat = p; moves(b, seated(T, b, p), false); return; } looks(b, 1); }
    else if (r < 0.965 || !T.rests) { const p = seat(T, b, 9); if (p) { takes(T, b, p); return; } looks(b, 1); }
    else { b.seat = null; b.away = 1.5 + 3 * lot(b); const [x, y, z] = T.rests(b); moves(b, { x, y, z, w: Math.floor(8 * lot(b)), away: true }, true); return; }
  }
  sitting(b, dt, t, true, (q, what) => {
    if (what === 'turn') { face(q, q.was); return; }
    if (what === 'flee') { const p = seat(T, q, 8); if (p) takes(T, q, p); return; }
    T.happens(q, what);
  });
}
const clear = (T, b, p) => { const n = Math.ceil(Math.hypot(p.x - b.x, p.y - b.y) / 0.5); for (let i = 1; i < n; i++) { const x = b.x + (p.x - b.x) * i / n, y = b.y + (p.y - b.y) * i / n; if (T.apples.some(a => Math.hypot(a.x - x, a.y - y) < a.r + 0.5) || T.birds.some(o => o !== b && o.sit && o.home && Math.hypot(o.x - x, o.y - y) < 1.2)) return false; } return true; };
export const goUp = (b, vx, vy, vz) => Object.assign(b, { sit: false, up: 0, vx, vy, vz });

export function flying(b, dt, all, [tx, ty, tz], { v = 46, along = 0, quick = 3, land = false, her = null }) {
  b.up += dt;
  const dx = tx - b.x, dy = ty - b.y, dz = tz - b.z, d = Math.hypot(dx, dy) || 1, far = Math.hypot(d, dz), slow = Math.min(1, d / (land ? 15 : 12)), k = Math.min(1, dt * quick * clamp(b.up / 0.5, 0.3, 1));
  let ax = dx / d * v * slow, ay = dy / d * v * slow + along;
  for (const o of all) if (o !== b && !o.sit) {
    const x = b.x - o.x, y = b.y - b.z - o.y + o.z; if (Math.abs(x) > BIRD.apart || Math.abs(y) > BIRD.apart) continue; const q = Math.hypot(x, y); if (q < BIRD.apart) { const f = 90 * (1 - q / BIRD.apart) / (q || 1); ax += (x || b.h - 0.5) * f; ay += y * f; }
  }
  if (her) { const x = b.x - her.x, y = b.y - b.z - her.y, q = Math.hypot(x, y) || 1; if (q < her.room + 7) { const f = 150 * Math.min(1, (her.room + 7 - q) / 7) / q; ax += x * f; ay += y * f; } }
  b.vx += (ax - b.vx) * k; b.vy += (ay - b.vy) * k; b.vz += (clamp(dz * 2.6, -26, 24) - b.vz) * Math.min(1, dt * 4);
  b.x += b.vx * dt; b.y += b.vy * dt; b.z = Math.max(0, b.z + b.vz * dt);
  const was = b.a, sp = Math.hypot(b.vx, b.vy); if (sp > 5) b.a += clamp(near(Math.atan2(b.vx, b.vy) - b.a), -10 * dt, 10 * dt);
  b.lean += (near(b.a - was) / Math.max(dt, 1e-3) - b.lean) * Math.min(1, dt * 8);
  if (land && far < 1.6) { Object.assign(b, { sit: true, x: tx, y: ty, z: tz, vx: 0, vy: 0, vz: 0, landed: 0.3, a: Math.round(b.a / (Math.PI / 4)) * Math.PI / 4 }); return; }
  const c = (b.up / BIRD.bound + b.ph) % 1, rest = b.up > 0.7 && b.vz < 6 && c > 0.66 && !(land && far < 20);
  b.beat = ((b.beat ?? b.ph) + dt * (BIRD.beats + 1.6 * b.h)) % 1;
  b.pic = land && far < 5 ? FLY.flare : rest ? (b.lean > 1.6 ? FLY.right : b.lean < -1.6 ? FLY.left : c > 0.9 ? FLY.glide : FLY.shut) : Math.floor(b.beat * FLY.beat) % FLY.beat;
}

export function drawBird(g, sheets, u, b, shade) {
  const s = sheets && sheets[shade ? 'birdshade' : 'birds']; if (!s || !s.im) return;
  const n = b.sit ? SIT.ways : FLY.ways, w = Math.round(b.a / PI2 * n), q = WAXWING[(b.sit ? 'sit' : 'fly') + (shade ? 'Shade' : '')][b.pic * n + ((w % n) + n) % n], U = u * BIRD.size, k = U / WAXWING[shade ? 'soft' : b.sit ? 'near' : 'dots'];
  if (!q) return;
  if (!b.sit) g.rotate(w / n * PI2 - b.a);
  if (shade) g.globalAlpha *= b.sit ? 0.5 : clamp(0.46 - b.z * 0.007, 0.2, 0.46);
  g.drawImage(s.im, q[0], q[1], q[2], q[3], q[4] * U, q[5] * U, q[2] * k, q[3] * k);
}
