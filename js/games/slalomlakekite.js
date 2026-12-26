const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
export const LINE = 54, SPAN = 19, CHORD = 10.5, BOW = 1.12, CELLS = 13;
const add = (p, q, k) => [p[0] + q[0] * k, p[1] + q[1] * k, p[2] + q[2] * k];

export function frame(K) {
  const ca = Math.cos(K.a), sa = Math.sin(K.a), ce = Math.cos(K.e), se = Math.sin(K.e), d = [sa * ce, ca * ce, se], n = [-sa * se, -ca * se, ce], h = [ca, -sa, 0], cr = Math.cos(K.roll), sr = Math.sin(K.roll);
  const t = [n[0] * cr + h[0] * sr, n[1] * cr + h[1] * sr, n[2] * cr + h[2] * sr], w = [d[1] * t[2] - d[2] * t[1], d[2] * t[0] - d[0] * t[2], d[0] * t[1] - d[1] * t[0]]; return { d, t, w, C: [d[0] * K.long, d[1] * K.long, d[2] * K.long] };
}
export function at(F, K, s, c, out = 0) {
  const o = K.open, th = s * BOW * lerp(0.45, 1, o), r = SPAN * lerp(0.6, 1, o), ch = CHORD * (1 - 0.62 * s * s) * lerp(0.5, 1, o), belly = (1.9 * Math.sin(Math.PI * Math.min(1, c * 1.25 + 0.08)) + out) * o;
  let p = add(F.C, F.w, r * Math.sin(th)); p = add(p, F.d, r * (Math.cos(th) - 1) * 0.92 + belly * Math.cos(th)); p = add(p, F.w, belly * Math.sin(th) * 0.8); return add(p, F.t, ch * (0.42 - c) - 2.6 * s * s * o * (1 - 0.2 * c));
}
const mix = (p, q, t) => p.map((v, i) => Math.round(lerp(v, q[i], t))), css = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const ROSE = [226, 84, 96], DEEP = [150, 38, 84], PALE = [255, 170, 150], GOLD = [255, 206, 104], WHITE = [255, 244, 214];

export function tint(s, c, lit, light = 1, through = 0) {
  const far = Math.abs(s), glow = clamp((lit * 1.12 - far) * 5, 0, 1), side = 0.5 + 0.5 * Math.sin(s * 1.3 - 0.35), low = mix(mix(DEEP, ROSE, 0.25 + 0.75 * side), GOLD, glow * 0.75), mid = mix(mix(ROSE, PALE, 0.55 * side), GOLD, glow), end = mix(mix(ROSE, PALE, 0.2 + 0.5 * side), WHITE, glow * 0.85);
  let q = c < 0.3 ? mix(low, mid, c / 0.3) : mix(mid, end, Math.min(1, (c - 0.3) / 0.5)); q = light < 1 ? mix(DEEP, q, clamp((light - 0.3) / 0.7, 0, 1)) : mix(q, WHITE, Math.min(0.35, (light - 1) * 0.9)); return css(through ? mix(q, ROSE, through) : q, 0.97);
}
const barOf = K => { const [h0, h1] = K.grips, bx = h1[0] - h0[0], by = h1[1] - h0[1]; return [[h0[0] - bx * 0.55, h0[1] - by * 0.55, 0], [h1[0] + bx * 0.55, h1[1] + by * 0.55, 0]]; };
export function drawBar(g, P, k, K, drop = 0) { const [p, q] = barOf(K).map(([x, y]) => P([x + 1.6 * drop, y + 5.2 * drop, 0])); g.save(); g.lineCap = 'round'; g.strokeStyle = '#3a2338'; g.lineWidth = 0.42 * k; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); g.strokeStyle = css(ROSE); g.lineWidth = 0.46 * k; for (const [m, n] of [[p, q], [q, p]]) { g.beginPath(); g.moveTo(...m); g.lineTo(lerp(m[0], n[0], 0.18), lerp(m[1], n[1], 0.18)); g.stroke(); } g.restore(); }
export const endsOf = K => barOf(K).map(([x, y]) => [x, 0, -y]);
export function drawKite(g, P, k, t, K) {
  const F = frame(K), flap = 1 - K.open, rib = i => (i / CELLS) * 2 - 1, wave = (s, c) => 0.32 * Math.sin(t * (9 + 5 * flap) + s * 5 + c * 3) * (0.3 + c) * (1 + 3 * flap + 3.2 * K.sag);
  const V = (s, c, o = 0) => P(at(F, K, s, c, o + wave(s, c)));
  const lineTo = (p, first) => g[first ? 'moveTo' : 'lineTo'](p[0], p[1]);
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; const over = g.globalAlpha, thin = K.thin ?? 1;
  for (const e of [-1, 1]) {
    const r = V(e * 0.96, 0.9); g.strokeStyle = css(mix(ROSE, GOLD, 0.35 + 0.5 * K.lit), 0.85); g.lineWidth = 0.62 * k; g.beginPath(); lineTo(r, 1);
    for (let i = 1; i <= 9; i++) { const q = i / 9, p = add(at(F, K, e * 0.96, 0.9), F.t, -(K.tail ?? 22) * q); g.lineTo(...P([p[0] - K.sway * 5 * q * q + 1.3 * q * Math.sin(t * 7 - i * 1.1 + e), p[1] + 1.0 * q * Math.cos(t * 6 - i + e), Math.max(K.floor ?? -99, p[2] - 2 * q)])); } g.stroke();
  }
  const bar = barOf(K).map(P); g.strokeStyle = 'rgba(255,246,238,.7)'; g.lineWidth = Math.max(0.6, 0.12 * k);
  for (const [s, c, b] of [[-0.93, 0.25, 0], [-0.45, 0.2, 0], [0.45, 0.2, 1], [0.93, 0.25, 1]]) { const p = bar[b], q = V(s, c, -1.6 * K.open), n = 0.35 * Math.sin(t * 34 + s * 9) * (1 - K.sag) * K.taut; g.beginPath(); g.moveTo(p[0], p[1]); g.quadraticCurveTo((p[0] + q[0]) / 2 + n * k, (p[1] + q[1]) / 2 + (K.sag * (5 + 1.5 * Math.sin(t * 3 + s * 2)) + (1 - K.open) * 3) * k, q[0], q[1]); g.stroke(); }
  drawBar(g, P, k, K);
  g.globalAlpha = over * thin;
  const order = Array.from({ length: CELLS }, (_, i) => i).sort((a, b) => at(F, K, (rib(a) + rib(a + 1)) / 2, 0.5)[1] - at(F, K, (rib(b) + rib(b + 1)) / 2, 0.5)[1]);
  for (const i of order) {
    const a = rib(i), b = rib(i + 1), m = (a + b) / 2, far = Math.abs(m), glow = clamp((K.lit * 1.12 - far) * 5, 0, 1), side = 0.5 + 0.5 * Math.sin(m * 1.3 - 0.35), A = V(m, 0.02), B = V(m, 1);
    const f = g.createLinearGradient(A[0], A[1], B[0], B[1]), low = mix(mix(DEEP, ROSE, 0.25 + 0.75 * side), GOLD, glow * 0.75), mid = mix(mix(ROSE, PALE, 0.55 * side), GOLD, glow), end = mix(mix(ROSE, PALE, 0.2 + 0.5 * side), WHITE, glow * 0.85);
    f.addColorStop(0, css(low, 0.97)); f.addColorStop(0.3, css(mid, 0.93)); f.addColorStop(0.8, css(end, 0.9)); f.addColorStop(1, css(mix(end, DEEP, 0.2 * (1 - glow)), 0.94)); g.fillStyle = f; g.beginPath();
    for (let j = 0; j <= 5; j++) lineTo(V(a, j / 5, -0.35), !j); lineTo(V(m, 1.045, 0.3)); for (let j = 5; j >= 0; j--) lineTo(V(b, j / 5, -0.35)); lineTo(V(m, -0.035, 0.3)); g.closePath(); g.fill(); g.strokeStyle = css(mix(mid, DEEP, 0.18), 0.5); g.lineWidth = 0.14 * k; g.stroke();
  }
  g.strokeStyle = css(mix(DEEP, [214, 112, 60], K.lit * 0.8), 0.9); g.lineWidth = 0.95 * k * lerp(0.6, 1, K.open); g.beginPath(); for (let i = 0; i <= 22; i++) lineTo(V(i / 11 - 1, 0.03), !i); g.stroke();
  g.strokeStyle = css(mix(PALE, WHITE, K.lit), 0.55); g.lineWidth = 0.28 * k; g.beginPath(); for (let i = 1; i <= 21; i++) lineTo(V(i / 11 - 1, -0.005, 0.25), i === 1); g.stroke();
  g.restore();
}
export function edgeOf(K) { const F = frame(K), E = []; for (let i = 0; i <= 14; i++) E.push(at(F, K, i / 7 - 1, 0)); for (let i = 14; i >= 0; i--) E.push(at(F, K, i / 7 - 1, 1)); return E; }
