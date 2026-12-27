import { LAY as G, PICS } from './slalomyardlay.js';
import { FOLK, HAULER, LOADER, THINGS, WORK, downOf, haulerAt as headAt, haulerIs, whereIs } from './slalomyardhit.js';
import { highAt, midAt } from './slalomyard.js';
import { landAt } from './slalomyardhills.js';
import { arms, looks, play as pace, pose, stand, theYard, turnTo } from './slalomyard3.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2, HALF = Math.PI / 2;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, mod = (a, n) => ((a % n) + n) % n;
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const LOG = 5.3, M = 7, WHO_ = 8.4, SEES = 172;
const LOADERS = G.cranes.map(([x, y, z, tx, ty, tz, zp], n) => ({ x, y, z, tx, ty, tz, zp, n }));

const DULL = [0.75, 0.82, 0.85, 0.35, 0.95, 0.85, 0.8, 0.9, 0.85, 0.28, 0.6, 0.8, 0.3, 0.4], MUD = [0, 1, 1, 0.6, 1, 1, 1, 1, 1, 0.3, 0.4, 0, 0.2, 0.3];
const wears = L => looks(L.map((c, i) => [c, DULL[i], 0, i === 3 ? 0.1 : 0, 0.28, MUD[i]]), [0.55, 3.2, 1.7, 0]);
const once = f => { let v; return () => (v ??= f()); };
const WHO = once(() => [
  ['#c98f6e', '#f2641a', '#23262d', '#dfe3df', '#2c3440', '#e8621a', '#3a2a20', '#17161a', '#d9a441', '#f07a1e', '#1b1c20', '#4a2f1e', '#14161a', '#1d1f24'],
  ['#e0ac88', '#c6e01c', '#1f2a44', '#e4e8e4', '#27303a', '#c6e01c', '#2a2320', '#17161a', '#2a2c33', '#f4f4f0', '#1b1c20', '#8a5a34', '#14161a', '#c8261c'],
  ['#8a5638', '#f0561a', '#20242c', '#dfe3df', '#2b2f36', '#e8a01a', '#4a3524', '#17161a', '#e8e2d0', '#f2c21a', '#1b1c20', '#17110e', '#14161a', '#23252a'],
  ['#d8a07a', '#c6e01c', '#2a2f3a', '#e4e8e4', '#3a3f38', '#e8621a', '#33261c', '#17161a', '#d9a441', '#d22a1e', '#1b1c20', '#b98a4a', '#14161a', '#1d1f24'],
  ['#6b4430', '#f2641a', '#1f2a44', '#dfe3df', '#27303a', '#c6e01c', '#3a2a20', '#17161a', '#c22a1c', '#f4f4f0', '#1b1c20', '#120d0a', '#14161a', '#1d1f24']].map(wears));
const TOOL = once(() => looks([['#e8621a', 0.45], ['#1a1b1e', 0.7], ['#b9bcc2', 0.3, 0.8], ['#a8814f', 0.7], ['#c22a1c', 0.45], ['#c9ccd2', 0.25, 0.9], ['#2f7bd6', 0.35]], [0.25, 0, 9, 0]));
const MACHINE = once(() => Object.fromEntries(Object.entries({ loader: ['#e9a410', '#33363b', '#c9ccd0', 0], loader2: ['#e2611c', '#33363b', '#c9ccd0', 0], forwarder: ['#125a44', '#34383c', '#d8d2c0', 0], truck: ['#8c1712', '#3b3e43', '#c9ccd0', 0], truck2: ['#17467e', '#3b3e43', '#c9ccd0', 0], front: ['#e8a512', '#2f3237', '#e8a512', 0], wood: ['#ffffff', '#ffffff', '#ffffff', 0.6], bare: ['#ffffff', '#5a4a3c', '#ffffff', 0.06] }).map(([k, [a, b, r, snow]]) => [k, looks([[a, 0.38, 0, 0, 0.12], [b, 0.6, 0, 0, 0.2], ['#1d1f22', 0.7, 0, 0, 0.4], ['#17171a', 0.92, 0, 0, 0.45], ['#6c7077', 0.5, 0.75, 0, 0.4], ['#d6dae0', 0.12, 0.95, 0, 0.05, 0.3], ['#0c1418', 0.04, 0, 0, 0, 0.35], ['#fff6dc', 0.2, 0, 0.9, 0, 0.2], ['#ff8a1c', 0.25, 0, 0.5, 0, 0.2], ['#121316', 0.55, 0, 0, 0.2], [k === 'bare' ? '#9a6a42' : '#6b4a33', 0.95, 0, 0, 2], [k === 'bare' ? '#eebf80' : '#dcae72', 0.9, 0, 0, 3, 0.2], [r, 0.5, 0, 0, 0.25], ['#22242a', 0.9], [k === 'bare' ? '#a97c48' : '#eef0ee', k === 'bare' ? 0.95 : 0.5, 0, 0, k === 'bare' ? 1.3 : 0.1, k === 'bare' ? 0.1 : 1], ['#16181b', 0.8]], [k === 'wood' || k === 'bare' ? 0.15 : 0.7, k === 'wood' || k === 'bare' ? 5.8 : 2.4, 2.6, snow])])));
const flash = (L, t, n) => { L.how[8 * 4 + 1] = 0.25 + 2.4 * Math.max(0, Math.sin(t * 7.5 + n * 2)) ** 6; return L; };

const BIG = 48 * 12, fresh = n => Array.from({ length: n }, () => new Float32Array(BIG));
function set(A, b, x, y, z, a, th = 0, px = 0, pz = 0, qx = px, qz = pz, side = 0, roll = 0, rx = 0, rz = 0) {
  const c = Math.cos(a), s = Math.sin(a), C = Math.cos(th), S = Math.sin(th), o = b * 12, tx = qx - C * px - S * pz, tz = qz + S * px - C * pz;
  let r0 = [C, 0, S, tx], r1 = [0, 1, 0, side], r2 = [-S, 0, C, tz]; if (roll) { const q = Math.cos(roll), w = Math.sin(roll), a1 = r1, a2 = r2; r1 = a1.map((v, i) => q * (v - (i === 3 ? rx : 0)) - w * (a2[i] - (i === 3 ? rz : 0)) + (i === 3 ? rx : 0)); r2 = a1.map((v, i) => w * (v - (i === 3 ? rx : 0)) + q * (a2[i] - (i === 3 ? rz : 0)) + (i === 3 ? rz : 0)); }
  const K = A.big || M; for (let i = 0; i < 4; i++) { A[o + i] = K * (c * r0[i] + s * r1[i]); A[o + 4 + i] = K * (s * r0[i] - c * r1[i]); A[o + 8 + i] = K * r2[i]; } A[o + 3] += x; A[o + 7] += y; A[o + 11] += z;
}
const about = (b, A, o, x, y, z) => { const i = b * 12; return [A[i] * x + A[i + 1] * y + A[i + 2] * z + A[i + 3], A[i + 4] * x + A[i + 5] * y + A[i + 6] * z + A[i + 7], A[i + 8] * x + A[i + 9] * y + A[i + 10] * z + A[i + 11]]; };

function forwarder(R, t, MF) {
  const q = haulerIs(t), d = headAt(t) - HAULER.from, shake = 0.012 * Math.sin(R.clock * 31) + 0.03 * Math.sin(d * 0.55);
  set(MF, 0, q.fx, q.fy, q.z, q.a, 0.006 * Math.sin(d * 0.8), 0, 0, 0, shake, 0, 0.012 * Math.sin(d * 0.47)); set(MF, 1, q.bx, q.by, q.bz, q.ab, 0.004 * Math.sin(d * 0.8 + 2), 0, 0, 0, shake * 0.6, 0, 0.014 * Math.sin(d * 0.47 + 1.3));
  [2.32, 3.62, -2.2, -3.5].forEach((x, i) => { for (let s = 0; s < 2; s++) { const n = 2 + i * 2 + s; if (i < 2) set(MF, n, q.fx, q.fy, q.z, q.a, d / (0.68 * M) + i, x, 0.68, x, 0.68); else set(MF, n, q.bx, q.by, q.bz, q.ab, d / (0.68 * M) + i, x, 0.68, x, 0.68); } });
  return { x: q.jx, y: q.jy, z: q.z, a: q.a, fx: q.fx, fy: q.fy, on: q.on };
}

const JIB = { b: [0.55, 1.95], e: [4.35, 4.05], t: [6.55, 1.75], r1: [[1.05, 1.45], [2.75, 3.45]], r2: [[2.55, 4.15], [4.85, 4.55]] }, L1 = Math.hypot(JIB.e[0] - JIB.b[0], JIB.e[1] - JIB.b[1]), L2 = Math.hypot(JIB.t[0] - JIB.e[0], JIB.t[1] - JIB.e[1]), ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]), TURN = 9.4, HANG = 1.42;
const since = (R, y, key, far) => { const q = R.seenAt ||= {}; if (q[key] == null && y - R.y < far) q[key] = R.clock; return q[key] == null ? -1 : R.clock - q[key]; };
const slowly = e => (e < 0.62 ? e : e < 3.32 ? 0.62 + (e - 0.62) * 0.6 : e < 4.43 ? e - 1.08 : e < 6.93 ? 3.35 + (e - 4.43) * 0.76 : e - 1.68), SWING = 0.4;
const over = p => (p < 3.3 ? ss((p - 0.62) / 1.62) : 1 - ss((p - 3.35) / 1.9));
function lifting(R, c) {
  const e = Math.max(0, since(R, c.y, 'loader' + c.n, SEES + 90)) + 0.6, p = Math.min(7.4, slowly(mod(e, TURN))), rp = Math.hypot(1, 38) / M, dx = c.tx - c.x, dy = c.ty - 1.4 * M - c.y, rt = Math.hypot(dx, dy) / M, ap = Math.atan2(38, 1), at = Math.atan2(dy, dx), s = over(p), zp = (c.zp - c.z) / M + 1.46 + HANG, zt = (c.tz - c.z) / M + 2.86 + HANG, up = Math.max(zp, zt) + 0.75;
  const z = p < 3.3 ? lerp(lerp(zp, up, ss(p / 0.9)), zt, ss((p - 1.95) / 0.75)) : lerp(lerp(zt, up, ss((p - 3.0) / 0.8)), zp, ss((p - 4.9) / 1.0)), acc = (over(p + 0.12) - 2 * s + over(p - 0.12)) / 0.0144, shut = p < 2.78 ? 1 : p < 5.9 ? 1 - ss((p - 2.78) / 0.3) : ss((p - 5.95) / 0.45);
  return { p, e, s, a: lerp(ap, at, s), r: lerp(rp, rt, s * s * (1.2 - 0.2 * s)), z, sway: clamp(-0.10 * SWING * acc * (at - ap), -0.34, 0.34) + 0.03 * Math.sin(e * 3.1) * (1 - Math.abs(2 * s - 1)), shut, has: p < 2.86, ap, at, rt, zt, rp, zp };
}
function loader(R, c, ML, MW) {
  const l = lifting(R, c), B = JIB.b, T = [l.r, l.z], d = clamp(Math.hypot(T[0] - B[0], T[1] - B[1]), 1.3, (L1 + L2) * 0.995), f = ang(B, T), al = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), p1 = f + al, E = [B[0] + L1 * Math.cos(p1), B[1] + L1 * Math.sin(p1)], t1 = ang(JIB.b, JIB.e) - p1, t2 = ang(JIB.e, JIB.t) - ang(E, T), side = -0.3, v = 0.004 * Math.sin(R.clock * 37), put = (b, th, p, q, sd = 0, roll = 0, rx = 0, rz = 0) => set(ML, b, c.x, c.y, c.z, l.a, th, p[0], p[1], q[0], q[1], sd, roll, rx, rz);
  const spin = (th, p, q, v) => { const C = Math.cos(th), S = Math.sin(th), x = v[0] - p[0], z = v[1] - p[1]; return [q[0] + C * x + S * z, q[1] - S * x + C * z]; };
  set(ML, 0, c.x, c.y, c.z, l.ap - 0.05); put(1, 0, [0, 0], [0, v]); put(2, t1, B, B); put(3, t2, JIB.e, E); const [a1, b1] = JIB.r1, b1n = spin(t1, B, B, b1), h1 = ang(a1, b1) - ang(a1, b1n); put(7, h1, a1, a1); put(8, h1, b1, b1n); const a2 = spin(t1, B, B, JIB.r2[0]), b2 = spin(t2, JIB.e, E, JIB.r2[1]), h2 = ang(...JIB.r2) - ang(a2, b2); put(9, h2, JIB.r2[0], a2); put(10, h2, JIB.r2[1], b2);
  const tip = JIB.t; put(4, 0, tip, T, 0, l.sway, side, T[1]); const jaw = (b, s) => { const th = s * lerp(-0.42, 0.10, l.shut), p = [tip[0] + s * 0.224, tip[1] - 0.54], q = [T[0] + s * 0.224, T[1] - 0.54]; put(b, th, p, q, 0, l.sway, side, T[1]); }; jaw(5, -1); jaw(6, 1);
  const h = l.has ? about(4, ML, 0, tip[0], side, tip[1] - HANG) : [c.x + Math.cos(l.at) * l.rt * M, c.y + Math.sin(l.at) * l.rt * M, c.z + (l.zt - HANG) * M], wa = (l.has ? l.a : l.at) + HALF; set(MW, 0, h[0], h[1], h[2], wa, 0, 0, 0, 0, 0, -0.18); return { ...l, tip: about(3, ML, 0, tip[0], side, tip[1]), log: h, back: about(1, ML, 0, -1.3, 0.55, 3.06) };
}
function front(R, S, MF) {
  const e = R.clock, d = S.world.drives || { k: 0, v: 0 };
  const k = d.k, far = LOADER.far * k, x = LOADER.x - far, z = lerp(LOADER.z, LOADER.z1, k), a = Math.PI, roll = far / (0.82 * M), nod = 0.010 * Math.sin(e * 5.2) * Math.min(1, Math.abs(d.v) * 4), y = LOADER.y, up = 0.10 + 0.25 * ss((k - 0.72) / 0.28), th = -up;
  set(MF, 0, x, y, z, a, nod); set(MF, 1, x, y, z, a, nod); [1.28, 1.28, -1.88, -1.88].forEach((w, i) => set(MF, 2 + i, x, y, z, a, roll + i, w, 0.82, w, 0.82)); const p = [0.85, 1.78], co = Math.cos(th), si = Math.sin(th), q = [p[0] + co * 2.1 + si * -1.16, p[1] - si * 2.1 + co * -1.16]; set(MF, 6, x, y, z, a, th + nod, ...p); set(MF, 7, x, y, z, a, nod, 2.95, 0.62, ...q); return { x, y, z, moving: Math.abs(d.v) > 0.03, e };
}

const BODY = { saw: 'man', shovel: 'big', pike: 'woman', carry: 'woman', walk: 'man', signal: 'man', mark: 'woman', strap: 'big', wave: 'man' }, HOLDS = { saw: 't_saw', shovel: 't_shovel', pike: 't_pike', carry: 't_sawdown', mark: 't_can' }, GREETS = { walk: 1, signal: 1, strap: 1, mark: 1, carry: 1 };
const joy = (R, w) => { const J = (R.hello ||= {}); if (J[w.n] == null && (GREETS[w.k] || w.k === 'wave') && w.y - R.y < (w.k === 'wave' ? 1e9 : 46) && (w.k !== 'wave' || R.end != null) && w.y > R.y - 30) J[w.n] = R.clock + 0.25 * hash(w.n); return J[w.n] == null ? -1 : R.clock - J[w.n]; };
const POSES = [], angle = v => Math.atan2(Math.sin(v), Math.cos(v));
function person(R, S, w, it, i) {
  const W = S.world, P = POSES[i] ||= pose(), body = w.k === 'wave' && w.n % 2 ? 'big' : BODY[w.k], J = it.meshes[body].J, C = it.clips, t = R.clock + 9 * hash(w.n * 3.1), time = S.started ? R.t : 0, p = whereIs(W, w, time), { x, y, z } = p, to = Math.atan2(R.y - y, R.x - x), away = Math.hypot(R.y - y, R.x - x), F = (R.faces ||= {}), j = p.J, E = p.e; let a = p.a, clip = C[w.k], tt = t;
  if (p.go) { clip = C.walk; tt = p.d / FOLK.pace; if (w.k === 'wave') F[w.n] = a; }
  else if (w.k === 'wave') { const f = F[w.n] ?? w.a; a = F[w.n] = f + clamp(angle(to - f), -2.6 * R.dt, 2.6 * R.dt); clip = C.signal; } else if (w.far && p.d > 0) clip = C.signal;
  const down = downOf(j), last = j ? (down ? 4.2 : FOLK.waits + FOLK.quick) + FOLK.back : 0, turn = j ? ss(E / 0.22) * (1 - ss((E - last + 0.6) / 0.6)) : 0; if (j) { const T = (R.tos ||= {}), q = T[w.n]; if (!q || q.at !== j.at || (E < 0.8 && !j.hit)) T[w.n] = { at: j.at, to }; a += angle(T[w.n].to - a) * turn; }
  { const H = (R.does ||= {}), q = H[w.n] ||= { clip, tt, at: -9 }; if (q.clip !== clip) { q.from = q.clip; q.t0 = q.tt; q.at = R.clock; q.clip = clip; } q.tt = tt; const k = ss((R.clock - q.at) / 0.4); if (k < 1) { pace(P, q.from, q.t0); pace(P, clip, tt, k); } else pace(P, clip, tt); }
  const g = clip.grip || [0.3, 0.3]; P.grip = [g[0], g[1]];
  const e = j ? -1 : joy(R, w); if (e >= 0) { const long = w.k === 'wave' ? 7 : 1.9, k = ss(e / 0.28) * (1 - ss((e - long) / 0.4)); if (k > 0.01) { const q = mod(1.35 + e, 1.9) + 1.1; if (HOLDS[w.k]) pace(P, C.wave, 1.4 + 0.35 * Math.sin(e * 7), k, true, 14); else pace(P, C.wave, w.k === 'wave' ? 1.5 + 0.6 * Math.sin(e * 4.2) : q, k, true, 9); } if (HOLDS[w.k]) { const S = P.q; const C0 = clip, T = POSES.back ||= pose(); pace(T, C0, tt); for (let n = 18 * 4; n < 22 * 4; n++) S[n] = T.q[n]; } }
  if (j) {
    const b = whereIs(W, w, time - 0.03), vx = (x - b.x) / 0.03, vy = (y - b.y) / 0.03, sp = Math.hypot(vx, vy), L = (R.legs ||= {}); L[w.n] = (L[w.n] || 0) + (sp * R.dt / FOLK.pace) * (vx * Math.cos(a) + vy * Math.sin(a) < -0.2 * sp ? -1 : 1);
    if (down && C.fallen) { pace(P, C.fallen, E < 0.3 ? 1.74 : E < 0.58 ? lerp(1.74, 0.42, ((E - 0.3) / 0.28) ** 1.5) : E < 1.25 ? 0.42 - 0.3 * ss((E - 0.58) / 0.3) : Math.min(0.12 + (E - 1.25) * 1.78, C.fallen.n / C.fallen.fps - 0.07), (Math.min(1, E / 0.3) ** 1.6) * (1 - ss((E - 3.9) / 0.4)), true); const up = 1.1 * ss(E / 0.12) * (1 - ss((E - 0.4) / 0.4)); if (up > 0.01) arms(P, up); }
    else { const k = ss((sp - 1.5) / 7); if (k > 0.01) { pace(P, C.walk, L[w.n], k); pace(P, clip, tt, 1, false, 9); } const up = (j.hit ? 1.25 : 0.95) * ss(E / 0.16) * (1 - ss((E - 0.45) / 0.7)); if (up > 0.01 && !HOLDS[w.k]) arms(P, up); }
  }
  { const H = (R.heads ||= {}), rel = angle(to - a), k = away < (w.k === 'saw' && !j ? 46 : 95) && Math.abs(rel) < 2.2 && !(down && E > 0.2) ? clamp(rel, -1.15, 1.15) : 0; H[w.n] = (H[w.n] || 0) + (k - (H[w.n] || 0)) * Math.min(1, 7 * R.dt); if (Math.abs(H[w.n]) > 0.01) turnTo(P, H[w.n]); }
  stand(P, J, x, y, z, a, WHO_, it.meshes[body].X); const L = WHO()[w.n % 5], parts = [{ mesh: body, M: P.M, look: L }];
  if (HOLDS[w.k]) { const D = (R.dropped ||= {}); let M = P.M; if (down && E > 0.12 && E < 4) { const q = D[w.n] && D[w.n].at === j.at ? D[w.n] : (D[w.n] = { at: j.at, M: Float32Array.from(P.M), z: P.p[17 * 3 + 2] - z }), e = E - 0.12, fall = Math.min(Math.max(0, q.z - 0.8), 0.5 * 90 * e * e - 6 * e), far = 7 * Math.min(e, 0.45); M = POSES['drop' + i] ||= new Float32Array(q.M.length); M.set(q.M); for (let b = 0; b < M.length; b += 12) { M[b + 3] += far * Math.sin(a); M[b + 7] -= far * Math.cos(a); M[b + 11] -= fall; } } parts.push({ mesh: HOLDS[w.k], M, look: TOOL() }); }
  return { x, y, z, a, P, J, parts, down: down ? 1 : 0 };
}

const LIT = G.lit;
export const sunAt = (x, y) => { if (!LIT) return 1; const u = clamp((x - LIT.x) / LIT.w, 0, LIT.n - 1.001), v = clamp((y - LIT.y) / LIT.h, 0, LIT.d.length / LIT.n - 1.001), i = Math.floor(u), j = Math.floor(v), at = (a, b) => +LIT.d[b * LIT.n + a] / 9; return lerp(lerp(at(i, j), at(i + 1, j), u - i), lerp(at(i, j + 1), at(i + 1, j + 1), u - i), v - j); };
const SOLIDS = PICS.spr.map(q => q[0]).filter(k => /^solid/.test(k));
const MS = {}, mats = (k, big = M) => (MS[k] ||= Object.assign(fresh(1)[0], { big }));
const PARTS = once(() => { const P = new Map(); for (const q of THINGS) { const k = q.name.replace(/^wings[ab]$/, 'wings'); if (!P.has(k)) P.set(k, []); P.get(k).push(q); } return P; });
const frontOf = (q, x) => { const n = q.P.length; let y = -1e9; x = clamp(x, q.x0 + 0.01, q.x1 - 0.01); for (let i = 0; i < n; i++) { const [a, b] = q.P[i], [c, d] = q.P[(i + 1) % n]; if ((x - a) * (x - c) <= 0 && a !== c) y = Math.max(y, b + (d - b) * (x - a) / (c - a)); } return y; };
export function orderOf(L, x, y) { const y1 = Math.max(...L.map(q => q.y1)); let over = false; for (const q of L) { const e = x > q.x1 ? q.x1 : x < q.x0 ? q.x0 : null; if (e != null && Math.abs(x - e) > 1 && (x - e) * (e - 50) <= 0) continue; if (y < frontOf(q, x) - 0.3) over = true; } return over ? Math.max(y1, y + 0.05) : Math.min(y1, y - 0.05); }
export function shades(g, R, A, S, sx, sy, u, top, bottom, blur, foot, eye, view) {
  R.show = null; const Y3 = theYard(A.s.yard3 && A.s.yard3.im); if (!Y3) return; for (const k of SOLIDS) if (A.s[k]) Y3.lay(k, A.s[k].im); Y3.near(R.y); const it = Y3.it, L = [], K = MACHINE(), t = S.started ? R.t : 0, see = (y0, y1) => y1 > top - 4 && y0 < bottom + 4; let n = 0;
  for (const [k, P] of PARTS()) { const y0 = Math.min(...P.map(q => q.y0)), y1 = Math.max(...P.map(q => q.y1)), q = Y3.solid(k); if (q && see(y0 - 52, y1 + 4)) L.push({ solid: k, key: k, turned: !!S.mirror && /^mark/.test(k), y: orderOf(P, R.x, R.y), rack: /^rack/.test(k) ? +k.slice(4) : null }); }
  for (const q of Y3.lengths || []) if (see(q.box[1] - q.box[5] - 60, q.box[4] + 4)) L.push({ solid: q.name, length: 1, y: q.box[4] });
  const thing = k => PARTS().get(k);
  for (const w of WORK) {
    const f = w.far || 0; if (!see(w.y - 34 - (w.k === 'wave' ? 46 : 0), w.y + 22 + f * Math.max(0, Math.sin(w.a)))) continue; const q = person(R, S, w, it, n++), long = w.k === 'pike'; if (!see(q.y - 22, q.y + 22)) continue;
    if (w.k === 'saw') { const B = mats('bench' + w.n, WHO_); set(B, 0, w.x, w.y, w.z, w.a); q.parts.push({ mesh: 'm_bench', M: B, look: K.bare }); }
    const lies = q.down; L.push({ who: w, y: q.y + (w.k === 'saw' ? 2 : 0), at: q, dim: ss(sunAt(q.x, q.y) * 1.3), flat: sunAt(q.x, q.y) > 0.25, parts: q.parts, mid: [q.x + Math.cos(q.a) * (long ? 0.85 : w.k === 'saw' ? 0.49 : 0) * WHO_, q.y + Math.sin(q.a) * (long ? 0.85 : w.k === 'saw' ? 0.49 : 0) * WHO_, q.z + (long || lies ? 0.76 : w.k === 'saw' ? 0.76 : 0.95) * WHO_], far: (long ? 2.7 : lies ? 2.1 : w.k === 'saw' ? 2.75 : w.k === 'shovel' ? 1.75 : 1.32) * WHO_, low: q.z });
  }
  for (const c of LOADERS) if (see(c.y - 62, c.y + 78)) {
    const ML = mats('loader' + c.n), MW = mats('log' + c.n), MT = mats('truck' + c.n), l = loader(R, c, ML, MW); set(MT, 0, c.tx, c.ty, c.tz, HALF);
    const y1 = orderOf([...thing('lorry' + c.n), ...thing('loader' + c.n)], R.x, R.y);
    L.push({ key: 'lorry' + c.n, y: y1, dim: sunAt(c.tx, c.ty), parts: [{ mesh: 'm_truck', M: MT, look: c.n ? K.truck : K.truck2 }, { mesh: 'm_load2', M: MT, look: K.wood }], mid: [c.tx, c.ty - 0.5 * M, c.tz + 1.5 * M], far: 6.6 * M, low: c.tz });
    const look = flash(c.n ? K.loader2 : K.loader, R.clock, c.n), mx = c.x + Math.cos(l.a) * 2.1 * M, my = c.y + Math.sin(l.a) * 2.1 * M; L.push({ key: 'loader' + c.n, y: y1 + 0.02, loader: c, l, dim: Math.max(0.5, sunAt(c.x + 8, c.y)), parts: [{ mesh: 'm_loader', M: ML, look }], mid: [mx, my, c.z + 2.4 * M], far: 6.1 * M, low: c.z });
    L.push({ key: 'loader' + c.n, y: l.has ? y1 + 0.03 : y1 + 0.01, parts: [{ mesh: 'm_log', M: MW, look: K.wood }], mid: [l.log[0], l.log[1], l.log[2]], far: 2.6 * M, low: l.has ? c.z : l.log[2] - 2.1, flat: l.has });
  }
  if (LOADER && see(LOADER.y - 32, LOADER.y + 32)) { const B = mats('front'), f = front(R, S, B); L.push({ key: 'front', y: f.y + 17, dim: sunAt(f.x, f.y), parts: [{ mesh: 'm_front', M: B, look: flash(K.front, R.clock, 3) }], front: f, mid: [f.x - 0.5 * M, f.y, f.z + 1.4 * M], far: 4.9 * M, low: f.z }); }
  if (headAt(t) > top - 6 && headAt(t) - 96 < bottom) { const B = mats('forwarder'), f = forwarder(R, t, B); R.hauler = f; L.push({ key: 'hauler', y: f.fy + 4, hauler: f, dim: ss(sunAt(f.x, f.y) * 1.3), parts: [{ mesh: 'm_forwarder', M: B, look: flash(K.forwarder, R.clock, 5) }], mid: [f.x - 0.7 * M * Math.cos(f.a), f.y - 0.7 * M * Math.sin(f.a), f.z + 1.9 * M], far: 6.8 * M, low: f.z }); }
  for (const q of R.rolls || []) { const B = mats('run' + n++, LOG); set(B, 0, q.x, q.y, q.z, HALF - q.a, 0, 0, 0, 0, 0, 0, q.turn || 0); const r = q.rack == null ? null : L.find(a => a.rack === q.rack); L.push({ log: q.log, y: r ? r.y + 0.01 : q.at, parts: [{ mesh: 'm_run', M: B, look: K.bare }], mid: [q.x, q.y, q.z], far: 2.15 * LOG, low: q.y > FL.y0 ? 0 : landAt(q.x, q.y), flat: false }); }
  if (!L.length) return; const T = g.getTransform(), k = Math.min(u * Math.hypot(T.a, T.b), 14); Y3.draw(L, Math.round(k * 8) / 8, eye, [view[0] - 2, top - 2, view[1] + 2, bottom + 2]); R.show = L;
  if (foot) { g.save(); g.globalCompositeOperation = 'multiply'; const spot = (x, y, w, h, v) => { g.globalAlpha = v; g.drawImage(foot, sx(x - w), sy(y - h), 2 * w * u, 2 * h * u); }; for (const a of L) if (a.who) { const { x, y, z, P, J } = a.at, m = P.M; spot(x, y - z - 0.4, 5.2, 2.6, 0.5); for (const b of [4, 8]) { const at = n => m[b * 12 + n] * J[b * 3] + m[b * 12 + n + 1] * J[b * 3 + 1] + m[b * 12 + n + 2] * J[b * 3 + 2] + m[b * 12 + n + 3], up = Math.max(0, at(8) - z); spot(at(0), at(4) - z, 2.1, 1.2, 0.95 * Math.exp(-up * 0.5)); } } g.restore(); }
  g.save(); g.globalCompositeOperation = 'multiply'; g.imageSmoothingQuality = 'high'; const C = blur(g.canvas.width >> 1, g.canvas.height >> 1); if (C) { const q = C.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, C.width, C.height); q.setTransform(T.a / 2, T.b / 2, T.c / 2, T.d / 2, T.e / 2, T.f / 2);
    for (const a of L) if (a.sfrom) { const [bx, by, bw, bh] = a.sbox; q.globalAlpha = 0.1 + 0.9 * ss(1.5 * Math.min(1, 0.15 + sunAt(bx + bw / 2, by + bh / 2))); q.drawImage(a.sim, ...a.sfrom, sx(bx), sy(by), bw * u, bh * u); } q.globalAlpha = 1; 
    q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#7773ba'; q.fillRect(0, 0, C.width, C.height); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 0.96; g.drawImage(C, 0, 0, C.width * 2, C.height * 2); } g.restore();
}
let PANE = null; const ROUND = 13, pane = (w, h) => { PANE ||= document.createElement('canvas'); if (PANE.width < w) PANE.width = w; if (PANE.height < h) PANE.height = h; return PANE.getContext('2d'); };
function opened(g, R, a, sx, sy, u, thin) {
  const T = g.getTransform(), k = Math.hypot(T.a, T.b), w = Math.ceil(a.box[2] * u * k), h = Math.ceil(a.box[3] * u * k); if (!(w > 0 && h > 0)) return; const q = pane(w, h), x = (R.x - a.box[0]) * u * k, y = (R.row - 4 - a.box[1]) * u * k, r = ROUND * u * k, G = q.createRadialGradient(x, y, 0, x, y, r); G.addColorStop(0, `rgba(0,0,0,${thin})`); G.addColorStop(0.6, `rgba(0,0,0,${0.94 * thin})`); G.addColorStop(1, 'rgba(0,0,0,0)');
  q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, PANE.width, PANE.height); q.imageSmoothingQuality = 'high'; q.drawImage(a.im, ...a.from, 0, 0, w, h); q.globalCompositeOperation = 'destination-out'; q.fillStyle = G; q.fillRect(x - r, y - r, 2 * r, 2 * r); g.drawImage(PANE, 0, 0, w, h, sx(a.box[0]), sy(a.box[1]), a.box[2] * u, a.box[3] * u);
}
export function round(g, R, sx, sy, u, thin, draw) {
  const M = g.getTransform(), k = Math.hypot(M.a, M.b), X = sx(R.x), Y = sy(R.row - 4), cx = M.a * X + M.c * Y + M.e, cy = M.b * X + M.d * Y + M.f, r = ROUND * u * k, n = Math.ceil(2 * r), x = Math.round(cx - r), y = Math.round(cy - r);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(0, 0, g.canvas.width, g.canvas.height); g.rect(x, y, n, n); g.clip('evenodd'); g.setTransform(M); draw(g); g.restore();
  const q = pane(n, n), G = q.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); G.addColorStop(0, `rgba(0,0,0,${thin})`); G.addColorStop(0.55, `rgba(0,0,0,${0.94 * thin})`); G.addColorStop(1, 'rgba(0,0,0,0)');
  q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, PANE.width, PANE.height); q.setTransform(M.a, M.b, M.c, M.d, M.e - x, M.f - y); draw(q); q.restore(); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'destination-out'; q.fillStyle = G; q.fillRect(0, 0, n, n); q.globalCompositeOperation = 'source-over';
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(PANE, 0, 0, n, n, x, y, n, n); g.restore();
}
export function flumed(g, R, sx, sy, u) {
  const all = g => { g.imageSmoothingQuality = 'high'; for (const a of R.show || []) if (a.im && a.length) g.drawImage(a.im, ...a.from, sx(a.box[0]), sy(a.box[1]), a.box[2] * u, a.box[3] * u); };
  if (R.cover > 0.02) round(g, R, sx, sy, u, Math.min(1, R.cover), all); else all(g);
}
export function covered(out, R, sx, sy, u) {
  const L = (R.show || []).filter(a => a.im && a.length), k0 = R.C && !R.high ? L.some(a => a.box[0] < R.x + 4 && a.box[0] + a.box[2] > R.x - 4 && a.box[1] < R.row && a.box[1] + a.box[3] > R.row - 12) && behind(R) : 0; R.cover = lerp(R.cover || 0, k0, R.dt > 0 ? Math.min(1, 12 * R.dt) : 1); if (R.cover < 0.02) return;
  out.push({ y: R.y + 0.05, real: g => { const T = g.getTransform(), k = Math.hypot(T.a, T.b), W = 26, n = Math.ceil(2 * W * u * k), c = n / 2, q = pane(n, n), r = c / W; q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, n, n); q.imageSmoothingQuality = 'high'; for (const a of L) q.drawImage(a.im, ...a.from, (a.box[0] - R.x + W) * r, (a.box[1] - R.row + 4 + W) * r, a.box[2] * r, a.box[3] * r);
    const G = q.createRadialGradient(c, c, 0, c, c, c), v = 0.3 * (1 - R.cover); for (const [p, a] of [[0, v], [0.3, v], [0.5, 1], [0.8, 1], [1, 0]]) G.addColorStop(p, `rgba(0,0,0,${a * Math.min(1, 3 * R.cover)})`); q.globalCompositeOperation = 'destination-in'; q.fillStyle = G; q.fillRect(0, 0, n, n); g.drawImage(PANE, 0, 0, n, n, sx(R.x - W), sy(R.row - 4 - W), 2 * W * u, 2 * W * u); } });
}
const FL = G.flume, behind = R => { for (let t = 1; t < 46; t += 2) { const y = R.y + t; if (y < FL.y0 || y > FL.y1) continue; const z = highAt(y); for (const b of [2, 6, 10]) { const h = b + t + R.y - R.row, k = h / (R.C.H - h), x = (R.x + R.C.cx * k) / (1 + k); if (h > z - 1 && h < z + 10 && Math.abs(x - midAt(y)) < FL.half + 1.6) return 1; } } return 0; };
export function working(out, R, sx, sy, u) { for (const a of R.show || []) if (a.im && !a.length) out.push({ y: a.y, real: g => { g.imageSmoothingQuality = 'high'; const thin = a.key && R.thin && R.thin[a.key]; if (thin) opened(g, R, a, sx, sy, u, Math.min(1, 1.25 * thin)); else g.drawImage(a.im, ...a.from, sx(a.box[0]), sy(a.box[1]), a.box[2] * u, a.box[3] * u); } }); }

const flying = (dust, sun, h) => (dust ? (sun ? ['#f3cf92', '#dba258'] : ['#a5776a', '#7f5759']) : sun ? ['#fff4ea', '#f0dcd4'] : ['#b3b0ea', '#8d8cd2'])[h < 0.5 ? 0 : 1];
export function toil(R, S, { bit, play, snd, panAt }) {
  const near = (y, d = 120) => clamp(1.15 - Math.abs(y - R.y - 34) / d, 0, 1), first = (key, k, f) => { const q = R.beats ||= {}; if (q[key] !== k) { const had = q[key] != null; q[key] = k; if (had) f(); } }; let saws = 0, diesel = 0;
  for (const w of WORK) {
    if (w.y < R.y - 70 || w.y > R.y + SEES + 12) continue; const c = Math.cos(w.a), s = Math.sin(w.a), t = R.clock + 9 * hash(w.n * 3.1), v = near(w.y), at = (f, l) => [w.x + (c * f + s * l) * WHO_, w.y + (s * f - c * l) * WHO_];
    if (w.k === 'saw') { const p = mod(t, 7.2) / 7.2, cut = p > 0.06 && p < 0.78; saws = Math.max(saws, v * (cut ? 1 : 0.4)); if (cut) for (let i = 0; i < 4; i++) { const h = Math.random(), q = Math.random(), [x, y] = at(0.66, -0.12); bit(R, { dot: 1, tint: flying(1, sunAt(w.x, w.y) > 0.4, h), x, y, z: w.z + 7, low: w.z, vx: (-c * (7 + 9 * h) - s * (q - 0.5) * 5), vy: (-s * (7 + 9 * h) + c * (q - 0.5) * 5), vz: -3 + 5 * q, r: 0.12 + 0.16 * q, life: 0.55 + 0.2 * h, g: 44 }); } }
    else if (w.k === 'shovel') { const p = mod(t, 3) / 3, [x, y] = at(1.25, 0.8); if (p > 0.55 && p < 0.69) for (let i = 0; i < 9; i++) { const h = Math.random(), q = Math.random(), k = 0.75 + 0.5 * Math.random(), e = p - 0.55; bit(R, { dot: i > 0, tint: flying(w.y > 2200, sunAt(w.x, w.y) > 0.4, q), x: x + 2.6 * (h - 0.5) + s * 22 * e, y: y + 2.6 * (q - 0.5) - c * 22 * e, z: w.z + 6.5 + 26 * e, low: w.z, vx: (c * 0.4 + s) * 17 * k + 5 * (h - 0.5), vy: (s * 0.4 - c) * 17 * k + 5 * (q - 0.5), vz: 6 + 9 * h, r: i ? 0.07 + 0.2 * h * h : 0.7 + 0.5 * h, faint: 0.3, dust: w.y > 2200 ? 1 : 0, life: 0.8, g: 40 }); } first('shovel' + w.n, Math.floor((t - 1.8) / 3), () => snd(() => play('plop1', { gain: 0.3 * v, rate: 0.8, lp: 3600, pan: panAt(w.x) }))); }
  }
  const puff = (x, y, z, k = 1) => bit(R, { smoke: 1, dust: 0, x, y, z, low: 0, vx: 5 + 4 * Math.random(), vy: -1, vz: 13 + 6 * Math.random(), r: 0.8 + 0.5 * Math.random(), life: 1.3, g: -3, faint: 0.34 * k, grow: 3, drag: 0.6 });
  for (const a of R.show || []) {
    if (a.loader) { const l = a.l, c = a.loader, v = near(c.y + 16, 140); diesel = Math.max(diesel, v); if (Math.random() < 0.3) puff(...l.back, l.p < 0.9 ? 1.3 : 0.8); first('laid' + c.n, l.has ? 0 : 1, () => { if (l.has) return; for (let i = 0; i < 14; i++) { const h = Math.random(), q = Math.random(); bit(R, { x: l.log[0] + 6 * (h - 0.5), y: l.log[1] + 20 * (q - 0.5), z: l.log[2], low: 0, vx: (h - 0.5) * 12, vy: 3 * q, vz: 3 + 5 * q, r: 0.6 + 0.8 * q, life: 0.5 + 0.3 * h, g: 24, faint: 0.55 }); } snd(() => play('log2', { gain: 0.8 * v, rate: 0.7, pan: -0.4 })); }); }
    if (a.hauler) { const f = a.hauler, v = clamp(1.1 - Math.abs(f.fy - 20 - R.y) / 150, 0, 1); diesel = Math.max(diesel, v); if (Math.random() < (f.on ? 0.45 : 0.2)) puff(f.fx - (Math.cos(f.a) * 0.11 + Math.sin(f.a) * 0.79) * M, f.fy + (Math.cos(f.a) * 0.79 - Math.sin(f.a) * 0.11) * M, f.z + 2.92 * M, f.on ? 1.3 : 0.7); if (f.on && Math.random() < 0.5) for (const d of [-1, 1]) { const h = Math.random(); bit(R, { x: f.x + d * 8 * Math.sin(f.a), y: f.y - 18 - d * 8 * Math.cos(f.a), z: 0.8, low: 0, vx: (h - 0.5) * 6, vy: -5 * h, vz: 3 + 5 * h, r: 0.5 + 0.7 * h, life: 0.5, g: 22, faint: 0.5 }); } }
    if (a.front) { const f = a.front, v = near(f.y, 130); diesel = Math.max(diesel, v); if (Math.random() < 0.35) puff(f.x + 1.6 * M, f.y + 0.49 * M, f.z + 2.87 * M, 1); }
  }
  R.sawing = S.ended ? 0 : saws; R.diesel = S.ended ? 0.25 * diesel : diesel;
  if (S.started && !S.ended && R.hauler && R.salute == null && R.y > headAt(R.t) - 120 && R.y < headAt(R.t)) { R.salute = R.clock; snd(() => { play('toot', { gain: 0.5, rate: 0.86, pan: 0.5 }); play('toot', { gain: 0.45, rate: 0.86, pan: 0.5, delay: 0.32 }); }); }
}
