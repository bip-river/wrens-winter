import { draws } from './slalomluck.js';
import { keep } from './slalompalette.js';
import { LAY as G } from './slalomduneslay.js';
import { BOLTS, FLAT, HURRIES, K, ON, SHIES, STOPS, WHO } from './slalomcamels.js';
import { play } from '../core/sfx.js';

let Q = null, coming = null;
export const herdHere = () => coming ||= Promise.all([import('./slalomhorsebody.js'), import('./slalomcamelbody.js'), import('./slalomcamelshow.js'), import('./slalomhorseplain.js')]).then(all => { Q = Object.assign({}, ...all); }, () => { coming = null; });

const { sin, cos, atan2, hypot, abs, min, max, PI } = Math, TAU = 2 * PI, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, spin = a => ((a + PI) % TAU + TAU) % TAU - PI, hash = n => { const s = sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const snd = f => { try { f(); } catch {  } }, FAR = 30;
const COATS = [[[1, 1, 1], [[0.11, 0.066, 0.036], [0.26, 0.165, 0.092]]], [[1.36, 1.44, 1.52], [[0.26, 0.19, 0.12], [0.50, 0.39, 0.27]]], [[0.50, 0.42, 0.38], [[0.045, 0.028, 0.018], [0.11, 0.066, 0.040]]], [[1.12, 1.0, 0.82], [[0.13, 0.075, 0.036], [0.31, 0.19, 0.095]]], [[0.78, 0.64, 0.54], [[0.07, 0.042, 0.025], [0.17, 0.10, 0.06]]]];
const HALTER = [null, [0.52, 0.045, 0.030], [0.05, 0.12, 0.30]];
export const SUN = [-1.35, 1.75];
export function litAt(x, y) { const L = G.lit; if (!L) return 1; const u = clamp(x / L.dx, 0, L.n - 1.001), w = clamp((y - L.y0) / L.dy, 0, L.s.length / L.n - 1.001), i = Math.floor(u), j = Math.floor(w), a = u - i, b = w - j, f = (i, j) => (L.s.charCodeAt(j * L.n + i) - 48) / 9; return lerp(lerp(f(i, j), f(i + 1, j), a), lerp(f(i, j + 1), f(i + 1, j + 1), a), b); }

const own = a => atan2(sin(a), cos(a) / FLAT), swift = a => hypot(sin(a), cos(a) / FLAT);
const newOne = (_, i) => ({ i, k: K, body: new Q.HorseBody(i * 1.7 + 0.3, {}, WHO[i].calf ? Q.CAMEL_CALF : Q.CAMEL), x: 0, y: -999, vx: 0, vy: 0, v: 0, a: 0, look: 0, alert: 0, chew: 0, bump: null, air: hash(i) * 2 });
const trodden = H => { const L = []; H.forEach((e, i) => { if (WHO[i].home) return; const z = WHO[i].calf ? 0.62 : 1, st = 1.75 * z * K * 0.5, s = sin(e[2]), c = cos(e[2]) * FLAT; for (let n = 0; n < 60; n++) { const d = -(n + 0.4) * st * 0.5 - 1.5 * z, x = e[0] + s * d, r = (n % 2 ? 1 : -1) * 0.62 * z; if (x < -14) break; L.push([x + 0.5 * (hash(n * 3 + i) - 0.5), e[1] + c * d + 0.09 * (e[0] + s * d - e[0]) * sin(i) + r * s * 0.8 + 0.3 * hash(n + i * 9), e[2], z]); } }); return L; };

export function herdSeen(S, R, o, bits) {
  if (!Q || !S.world.camels) return; const H = S.world.camels, dt = R.dt, t = R.now; if (!R.herd) { R.herd = WHO.map(newOne); R.prints = trodden(H); R.tell = 0; }
  R.back = clamp(o.back || 0, 0, 0.05);
  const E = S.world.ev; if (R.tell > E.length) R.tell = 0; for (; R.tell < E.length; R.tell++) {
    const [at, k, i, how, where, side] = E[R.tell], w = R.herd[i]; if (R.t - at > 1.2) continue; const pan = clamp(((w && w.x || 50) - 50) / 60, -0.6, 0.6);
    if (k === 'bump') { w.bump = { at: R.d, how, where, side }; w.groan = R.d + (how ? 0.05 : 0.2); snd(() => { play('grunt', { gain: how === 2 ? 1 : 0.6, rate: how === 2 ? 0.58 : 0.7, pan, delay: 0.06 }); if (how === 2) play('grunt', { gain: 0.6, rate: 0.5, pan, delay: 0.75 }); }); }
    else if (k === 'camel' && how === SHIES) { w.groan = R.d + 0.1; snd(() => play('grunt', { gain: 0.45, rate: 0.66 + 0.1 * hash(i), pan, delay: 0.1 })); }
  }
  R.says ||= (r => WHO.map(q => (r && q.halter && !q.home ? r.near(52, 14) : null)))(draws(S, 'camels'));
  R.says.forEach((far, i) => { const w = R.herd[i], off = H[i][1] - R.y; if (far == null || w.said || !(off < far && off > 0) || dt <= 0) return; w.said = 1; if (w.groan != null && R.d - w.groan < 2) return; w.groan = R.d + 0.05; snd(() => play('grunt', { gain: 0.42, rate: 0.62 + 0.08 * hash(i), pan: clamp((H[i][0] - 50) / 60, -0.6, 0.6), delay: 0.06 })); });
  for (const w of R.herd) if (abs(H[w.i][1] - R.y) < 420) one(S, R, w, H[w.i], dt, t, bits);
  if (R.prints.length > 900) R.prints.splice(0, R.prints.length - 900);
}
function one(S, R, w, e, dt, t, bits) {
  const i = w.i, k = K, [x, y] = e, dx = x - w.x, dy = y - w.y, B = w.body, kid = WHO[i].calf;
  if (hypot(dx, dy) > 14) { w.vx = sin(e[2]) * e[3] * K; w.vy = cos(e[2]) * e[3] * K * FLAT; w.a = e[2]; } else if (dt > 0) { const q = min(1, dt * 12); w.vx += (dx / dt - w.vx) * q; w.vy += (dy / dt - w.vy) * q; }
  w.x = x; w.y = y; w.a = e[2]; w.v = e[3]; const mode = e[4];
  const hx = (R.x - x) / k, hy = (R.y - y) / (k * FLAT), far = hypot(hx, hy), yaw = spin(atan2(hx, hy) - own(w.a)), b = w.bump && R.d - w.bump.at < 3 ? w.bump : null, since = b ? R.d - b.at : 9;
  const looks = far < 34 && abs(yaw) < 2.5 && !(mode === BOLTS && e[3] > 2) && (mode > ON || far < 15 || sin(t * 0.7 + i * 2.1) > -0.2); w.look += ((looks ? 1 : 0) - w.look) * min(1, dt * (far < 16 ? 6 : 3)); w.alert += ((mode === STOPS || mode === SHIES || (b && since < 2) ? 1 : 0) - w.alert) * min(1, dt * 5);
  const groan = w.groan != null ? ss((R.d - w.groan) / 0.15) * ss((w.groan + (b && b.how === 2 ? 1.5 : 0.8) - R.d) / 0.3) : 0, calm = mode === ON && !b; w.chew += ((calm && sin(t * 0.31 + i * 1.3) > -0.55 ? 1 : 0) - w.chew) * min(1, dt * 2);
  const feeds = WHO[i].home && calm && w.look < 0.3 && sin(t * 0.5 + i * 2.4) > -0.5; w.graze = (w.graze || 0) + ((feeds ? 1 : 0) - (w.graze || 0)) * min(1, dt * 1.8);
  let sway = 0, up = 0, pitch = 0, rear = 0, kick = 0; if (b) { const big = [0.10, 0.2, 0.34][b.how]; sway = -b.side * (sin(e[2]) * sin(R.y > y ? 1 : -1) || 1) * big * Math.exp(-3.4 * since) * cos(8.5 * since); if (b.how === 2 && since > 0.16 && since < 0.66) { const p = (since - 0.16) / 0.5; if (b.where < 1) { B.leap(clamp(p, 0.001, 0.999)); kick = 1; up = 1.1 * sin(PI * p); pitch = -0.22 * sin(PI * p); } else rear = 0.34 * sin(PI * p); } }
  B.step(dt, { x: x / k, y: y / (k * FLAT), z: up / k, a: own(w.a), v: e[3] * (e[3] < 0.1 ? 0 : 1) * swift(w.a) * lerp(1, 1, 0), pitch, rear, kick, sway, graze: w.graze, alert: max(w.alert, groan), look: w.look > 0.02 || groan > 0.02 ? [clamp(yaw, -1.5, 1.5) * w.look, 0.42 * groan + 0.05 * w.alert] : null, ears: mode === BOLTS || b ? 0.9 : mode === SHIES ? 0.7 : 0.05, jaw: max(0.95 * groan, w.chew * (0.16 + 0.16 * sin(t * 6.3 + i * 2) + 0.05 * sin(t * 12.6 + i))) });
  for (const [leg, fx, fy] of B.steps) {
    const X = fx * k, Y = fy * k * FLAT; R.prints.push([X, Y, w.a, kid ? 0.62 : 1]); if (abs(y - R.y) > 150) continue;
    if (e[3] > 2) bits(R, leg > 1 ? 4 : 3, (h, h2) => ({ x: X + (h - 0.5) * 2, y: Y + (h2 - 0.5), z: 0.3, vx: w.vx * 0.5 + (h - 0.5) * 14, vy: w.vy * 0.5 + 6 * h2, vz: 4 + 11 * h2, r: 0.45 + 0.8 * h, life: 0.35 + 0.3 * h2, drag: 2, g: 34 })); else if (leg > 1) bits(R, 1, (h, h2) => ({ x: X, y: Y, z: 0.2, vx: (h - 0.5) * 5, vy: 0, vz: 3 + 2 * h2, r: 0.42, life: 0.35, drag: 2, g: 20 }));
    if (abs(y - R.y) < 50 && e[3] > 2 && leg > 1) snd(() => play('setdown', { gain: 0.35, rate: 0.6 + 0.08 * hash(i), pan: clamp((x - 50) / 60, -0.6, 0.6) }));
  }
  B.steps.length = 0;
  if ((w.air -= dt) < 0 && abs(y - R.y - 50) < 130) { w.air = (e[3] > 2 || groan > 0.3 ? 0.42 : 1.9) * (0.8 + 0.4 * Math.random()); const n = B.nose(), nx = n[0] * k, ny = n[1] * k * FLAT, s = sin(own(w.a) + (yaw * w.look)), c = cos(own(w.a) + yaw * w.look); bits(R, 2, (h, h2) => ({ x: nx, y: ny, z: n[2] * k * Q.RISE, vx: s * (6 + 4 * h) + w.vx, vy: c * 4 + w.vy, vz: -1 + 2 * h2, r: 0.4 + 0.5 * h, life: 0.8 + 0.4 * h2, drag: 2.6, g: -2, faint: 1 })); }
}

const seenX = (w, R) => w.x - R.back * w.vx, seenY = (w, R) => w.y - R.back * w.vy, live = w => w.pic && Q.theCamels();
const cell = (g, im, [x, y, w, h], [bx, by, bw, bh], X, Y, k) => { if (w > 0 && h > 0) g.drawImage(im, x, y, w, h, X + bx * k, Y + by * k, bw * k, bh * k); };
const SHADE = '#90a2dc', PLAIN = { coat: [0.44, 0.29, 0.165], low: [0.42, 0.28, 0.16], hair: [[0, 0, 0], [0.16, 0.10, 0.055]] }; let DARK = null;
function drawHerd(R, A, g, u, top, bottom) {
  if (typeof document === 'undefined') return; const px = u * g.getTransform().a, at = R.n + ':' + px.toFixed(3) + ':' + top.toFixed(1); if (R.drew === at) return; R.drew = at; for (const w of R.herd) w.pic = null;
  const L = R.herd.filter(w => w.y > top - FAR && w.y < bottom + FAR && w.body.now[2]), clock = typeof performance === 'undefined' ? 0 : performance.now(); if (!L.length) { Q.pace(clock, false); return; }
  const H = A.s.camel && Q.theCamels(A.s.camel.im, { tall: 1.85 }); if (!H) return;
  const out = H.draw(L.map(w => { const [tint, hair] = COATS[WHO[w.i].coat]; w.lit = litAt(w.x, w.y); return { body: w.body, k: w.k, z: 0, tint, hair, band: HALTER[WHO[w.i].halter || 0], lit: w.lit, young: WHO[w.i].calf }; }), px, R.now); L.forEach((w, i) => { w.pic = out[i]; });
  const c = DARK || (DARK = Object.assign(document.createElement('canvas'), { width: 16, height: 16 })), q = c.getContext('2d'); if (c.width !== H.canvas.width || c.height !== H.canvas.height) { c.width = H.canvas.width; c.height = H.canvas.height; }
  q.globalCompositeOperation = 'copy'; q.fillStyle = SHADE; q.drawImage(H.canvas, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillRect(0, 0, c.width, c.height); Q.pace(clock);
}
export function herdGround(g, R, A, top, bottom, sx, sy, u, see) {
  if (!Q || !R.herd) return;
  keep(() => {
    g.save(); for (const [c, dx, dy, a, z, how] of [['#fff6ea', -0.13, 0.16, 0.34, 1, 'source-over'], ['#bcc5e6', 0, 0, 0.8, 1, 'multiply'], ['#a3aedb', 0.10, -0.09, 0.75, 0.68, 'multiply']]) { g.fillStyle = c; g.globalAlpha = a; g.globalCompositeOperation = how; g.beginPath(); for (const [x, y, an, q] of R.prints) { if (y < top - 2 || y > bottom + 2 || how === 'source-over' && litAt(x, y) < 0.5) continue; const p = see.at(x, y), r = q * z * p.k * u, X = sx(p.x + dx * q), Y = sy(p.y + dy * q); g.moveTo(X + 0.62 * r, Y); g.ellipse(X, Y, 0.62 * r, 0.46 * r, 0, 0, TAU); } g.fill(); } g.restore();
    drawHerd(R, A, g, u, top, bottom); g.save(); g.globalCompositeOperation = 'multiply'; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    for (const w of R.herd) {
      if (w.y < top - FAR || w.y > bottom + FAR || !w.body.now[2]) continue; const p = see.at(seenX(w, R), seenY(w, R)), X = 0, Y = 0, f = w.lit ?? 1; g.save(); g.translate(sx(p.x), sy(p.y)); g.scale(p.k, p.k);
      if (f > 0.03) { g.globalAlpha = 0.88 * f; if (live(w)) cell(g, DARK, w.pic.dark, w.pic.floor, X, Y, w.k * u); else Q.drawPlain(g, w.body, PLAIN, X, Y, w.k * u, SUN, SHADE); }
      const z = w.k * u * w.body.built.S / 1.85, dark = (at, wide, long, o, inner) => { g.save(); g.globalAlpha = o; g.scale(1, FLAT); g.rotate(-w.a); g.translate(0, at * z); g.scale(wide * z, long * z); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, inner); q.addColorStop(0.5, '#b3bfe6'); q.addColorStop(1, '#fff'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore(); };
      dark(0, 0.72, 1.35, lerp(0.6, 0.2, f), '#a3b0da'); dark(0.52, 0.30, 0.38, lerp(0.5, 0.35, f), '#8295cd'); dark(-0.5, 0.30, 0.38, lerp(0.5, 0.35, f), '#8295cd'); g.restore();
    } g.restore();
  }, null, []);
}
export function herdThings(R, out, sx, sy, u, top, bottom) {
  if (!Q || !R.herd) return; for (const w of R.herd) if (w.y > top - FAR && w.y < bottom + FAR && w.body.now[2]) out.push({ x: seenX(w, R), y: seenY(w, R), real: g => keep(() => { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; const X = sx(seenX(w, R)), Y = sy(seenY(w, R)); if (live(w)) cell(g, Q.theCamels().canvas, w.pic.it, w.pic.box, X, Y, w.k * u); else Q.drawPlain(g, w.body, PLAIN, X, Y, w.k * u); }, null, []) });
}
export { HURRIES };
