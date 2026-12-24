export const ARM = 20, SPAN = 49;
const N = 14, STEP = SPAN / N, SUN = [-0.668, -0.465, 0.581], FLAT = 0.581;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;

const WRIST = [21, 9.3], swing = d => { const t = clamp((d - 16.5) / 7.5, 0, 1); return t * t * (3 - 2 * t); };
export const SHUT = { turn: 1.5, arm: 0.74 };
export function flap(B) {
  const cy = Math.cos(B.yaw), sy = Math.sin(B.yaw), cr = Math.cos(B.roll), sr = Math.sin(B.roll), k = B.k;
  const cp = Math.cos(B.pitch), sp = Math.sin(B.pitch);
  B.to = (x, y, z) => { const X = x * cr + z * sr, Z0 = z * cr - x * sr, Y = y * cp - Z0 * sp, Z = Z0 * cp + y * sp; return [k * (X * cy + Y * sy), k * (Y * cy - X * sy), k * Z]; };
  B.wing = {};
  for (const s of [-1, 1]) {
    const P = [], C = [], L = [], Ts = [], U = [], f = (B.shut && B.shut[s]) || 0, at = []; let x = 0, y = 0, z = 0;
    for (let i = 0; i <= N; i++) {
      const d = i * STEP, q = d / SPAN, hand = clamp((d - ARM) / 6, 0, 1), up = Math.max(0, Math.cos(B.ph - 0.35 - 0.7 * q)) * B.amp;
      const tilt = (B.dihedral + B.amp * (0.88 + 0.32 * q) * Math.sin(B.ph - 1.05 * q) + B.load * (0.16 + 1.0 * q * q) + 0.16 * Math.max(0, (d - ARM) / (SPAN - ARM)) ** 2) * (1 - 0.8 * f);
      const back = lerp(-0.16, 0.85, hand) * (B.fold + 0.55 * up + 0.4 * Math.max(0, s * (B.tuck || 0))) * (1 - f);
      const twist = (0.30 * B.amp * Math.cos(B.ph - 1.3 * q) * q - 0.1 * B.load * q) * (1 - f);
      const ct = Math.cos(tilt), t = [s * ct * Math.cos(back), -ct * Math.sin(back), Math.sin(tilt)], l = STEP * (1 - SHUT.arm * f * clamp((ARM + STEP / 2 - d) / STEP, 0, 1));
      at.push([[s * x, y, z + 1.7 * f * Math.min(1, d / 8)], [0, Math.cos(twist), Math.sin(twist)], t]); x += t[0] * s * l; y += t[1] * l; z += t[2] * l;
    }
    if (f > 0) {
      const e = WRIST[0] / STEP, j = Math.floor(e), w = [0, 1].map(n => lerp(at[j][0][n], at[j + 1][0][n], e - j)); w[1] += WRIST[1];
      for (let i = 0; i <= N; i++) { const a = -s * SHUT.turn * f * swing(i * STEP); if (!a) continue; const c = Math.cos(a), n = Math.sin(a), turn = v => [v[0] * c - v[1] * n, v[0] * n + v[1] * c, v[2]], o = at[i], r = turn([o[0][0] - w[0], o[0][1] - w[1], o[0][2]]); at[i] = [[w[0] + r[0], w[1] + r[1], r[2]], turn(o[1]), turn(o[2])]; }
    }
    for (const [p, c0, t] of at) {
      P.push(B.to(...p)); C.push(B.to(...c0));
      const T = B.to(...t).map(v => v / k), Q = C[C.length - 1].map(v => v / k); let n = [T[1] * Q[2] - T[2] * Q[1], T[2] * Q[0] - T[0] * Q[2], T[0] * Q[1] - T[1] * Q[0]]; const m = s / (Math.hypot(...n) || 1); Ts.push(T); U.push(n.map(v => v * m));
      L.push((n[0] * SUN[0] + n[1] * SUN[1] + n[2] * SUN[2]) * m - FLAT);
    }
    B.wing[s] = { P, C, L, T: Ts, U };
  }
  return B;
}
export function onBird(B, x, y) {
  const s = x < 0 ? -1 : 1, d = Math.min(SPAN - 0.01, Math.abs(x)), i = Math.floor(d / STEP), q = d / STEP - i, w = B.wing[s], a = w.P[i], b = w.P[i + 1], c = w.C[i], e = w.C[i + 1];
  return [B.x + lerp(a[0], b[0], q) + y * lerp(c[0], e[0], q), B.y + lerp(a[1], b[1], q) + y * lerp(c[1], e[1], q), B.h + lerp(a[2], b[2], q) + y * lerp(c[2], e[2], q), lerp(w.L[i], w.L[i + 1], q)];
}

const D = 10;
let SKIN = null;
const blank = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function tinted(c, colour) { const o = blank(c.width, c.height), g = o.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = colour; g.fillRect(0, 0, o.width, o.height); return o; }
const DARK = '#3d1c05', LIGHT = '#fff2c4';
function skin(P) {
  if (SKIN) return SKIN;
  if (typeof document === 'undefined' || !['trunk', 'armL', 'armR', 'handL', 'handR'].every(n => P[n])) return null;
  const S = {};
  for (const [n, s] of [['L', -1], ['R', 1]]) for (const part of ['hand', 'arm']) {
    const p = P[part + n], c = blank(SPAN * D + 20, 36 * D), g = c.getContext('2d');
    g.setTransform(s, 0, 0, 1, 10, 18 * D);
    g.drawImage(p.im, p.x * D, p.y * D, p.w * D, p.h * D);
    S[part + s] = [c, tinted(c, DARK), tinted(c, LIGHT)];
  }
  const t = P.trunk, c = blank(t.w * D, t.h * D); c.getContext('2d').drawImage(t.im, 0, 0, c.width, c.height); S.trunk = [c, tinted(c, DARK), tinted(c, LIGHT)]; S.box = t;
  const b = blank(c.width, c.height), q = b.getContext('2d'), y0 = (-11 - t.y) * D, fade = q.createLinearGradient(0, y0, 0, y0 + 4.5 * D); q.drawImage(c, 0, 0); fade.addColorStop(0, 'rgba(0,0,0,1)'); fade.addColorStop(1, 'rgba(0,0,0,0)');
  q.globalCompositeOperation = 'destination-out'; q.fillStyle = '#000'; q.fillRect(0, 0, b.width, y0); q.fillStyle = fade; q.fillRect(0, y0, b.width, 4.5 * D + 1); S.back = [b, tinted(b, DARK), tinted(b, LIGHT)];
  return (SKIN = S);
}
export function paintBird(g, B, u, X, Y, show, P, shade = false) {
  const S = skin(P); if (!S) return;
  const at = (x, y, z) => (shade ? [x + 1.15 * z, y + 0.8 * z] : [x, y - z]), o = at(B.x, B.y, B.h), K = g.globalAlpha;
  const put = (im, sx0, sy0, sw, sh, ax, ay, bx, by, cx, cy, light, al) => {
    const e = X(0) + (o[0] + ax) * u, f = Y(0) + (o[1] + ay) * u;
    g.setTransform(M.a * bx * u + M.c * by * u, M.b * bx * u + M.d * by * u, M.a * cx * u + M.c * cy * u, M.b * cx * u + M.d * cy * u, M.a * e + M.c * f + M.e, M.b * e + M.d * f + M.f);
    g.globalAlpha = K * al; g.drawImage(im[0], sx0, sy0, sw, sh, 0, 0, sw, sh); if (shade || Math.abs(light) < 0.02) return;
    g.globalAlpha = K * al * Math.min(0.62, light < 0 ? -light * 1.25 : light * 0.7); g.drawImage(im[light < 0 ? 1 : 2], sx0, sy0, sw, sh, 0, 0, sw, sh);
  };
  g.save(); const M = g.getTransform();
  const tr = (im, y0, y1, wide, tip, turn, light) => {
    const t = S.box, a0 = B.to(0, y0, 1.4), c0 = Math.cos(turn), s0 = Math.sin(turn), q = v => at(...v);
    const ex = q(B.to(wide * c0, -wide * s0, 0)), ey = q(B.to(s0, c0 * Math.cos(tip), Math.sin(tip))), a = q(a0);
    const dx = t.x, px = [a[0] + dx * ex[0], a[1] + dx * ex[1]];
    put(im, 0, (y0 - t.y) * D, t.w * D, (y1 - y0) * D, px[0], px[1], ex[0] / D, ex[1] / D, ey[0] / D, ey[1] / D, light, show[0]);
  };
  const roll = -0.35 * B.roll;
  for (const part of ['hand', 'arm']) for (const s of [-1, 1]) {
    const al = show[part === 'hand' ? 2 : 1]; if (al <= 0.01) continue; const w = B.wing[s], im = S[part + s];
    for (let i = part === 'hand' ? 4 : 0; i < (part === 'hand' ? N : 8); i++) {
      const p = at(...w.P[i]), e = at(...w.P[i + 1]), nar = 1 - 0.78 * ((B.shut && B.shut[s]) || 0) * swing((i + 0.5) * STEP), c = at(...w.C[i].map((v, j) => nar * (v + w.C[i + 1][j]) / 2)), bx = (e[0] - p[0]) / STEP, by = (e[1] - p[1]) / STEP, sx0 = 10 + i * STEP * D, last = i === N - 1, sw = STEP * D + (last ? 10 : 1.2);
      put(im, sx0, 0, sw, 36 * D, p[0] - 18 * c[0], p[1] - 18 * c[1], bx / D, by / D, c[0] / D, c[1] / D, (w.L[i] + w.L[i + 1]) / 2, al);
    }
  }
  if (show[0] > 0.01) {
    { const y1 = -5, w = B.to(0, y1, 1.2), ey = B.to(0, Math.cos(B.tail), -Math.sin(B.tail)), y0 = S.box.y, a = at(w[0] + (y0 - y1) * ey[0], w[1] + (y0 - y1) * ey[1], w[2] + (y0 - y1) * ey[2]), ex = at(...B.to(B.fan, 0, 0)), e = at(...ey);
      put(S.trunk, 0, 0, S.box.w * D, (y1 - y0) * D, a[0] + S.box.x * ex[0], a[1] + S.box.x * ex[1], ex[0] / D, ex[1] / D, e[0] / D, e[1] / D, roll - 0.12 * B.tail, show[0]); }
    tr(S.back, -11, 14.4, 1, 0, 0, roll); tr(S.back, 14, S.box.y + S.box.h, 1, B.nod || 0, B.head || 0, roll);
  }
  g.restore(); g.globalAlpha = K;
}
export function backPath(g, B, X, Y) {
  const pt = (x, y) => { const [a, b, z] = onBird(B, x, y); return [X(a), Y(b - z)]; }, P = []; g.beginPath();
  for (let x = -34; x <= 34; x += 4) P.push(pt(x, 9)); P.push(pt(34, -13)); for (let x = 30; x >= -30; x -= 5) P.push(pt(x, Math.abs(x) < 6 ? -24 : -14)); P.push(pt(-34, -13));
  P.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); for (const [a, b] of [[-6, 4], [-5, 17], [0, 27], [5, 17], [6, 4]].map(q => pt(...q))) g.lineTo(a, b); g.closePath();
}
