export const BONES = 'pelvis belly ribs neck head jaw lidl lidr eyel eyer arml forel handl fingl tipl armr forer handr fingr tipr thighl shankl footl toel thighr shankr footr toer tail'.split(' '), NB = BONES.length;
const I = Object.fromEntries(BONES.map((b, i) => [b, i]));
const { sin, cos, abs, min, max, sqrt, hypot, exp, PI, random, atan2 } = Math, TAU = 2 * PI;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, some = (a, b) => a + (b - a) * random();
export const AT = { spine: 0, back: 12, head: 15, yaw: 18, pitch: 19, roll: 20, twist: 21, hands: 22, elbow: 28, palm: 34, back_of: 40, curl: 46, feet: 48, knee: 54, toes: 60, mouth: 66, lids: 67, gaze: 69, brow: 71, shrug: 72, tail: 75, fat: 76, size: 77, puff: 78, wet: 79 }, NP = 80;
const LONG = { spine: 12, back: 3, head: 3, hands: 6, elbow: 6, palm: 6, back_of: 6, curl: 2, feet: 6, knee: 6, toes: 6, lids: 2, gaze: 2, shrug: 3 };
const STILL = { back: [-1, 0, 0.2], elbow: [[-0.6, 0.5, -0.4], [-0.6, -0.5, -0.4]], palm: [[1, 0, -0.1], [1, 0, -0.1]], back_of: [[0, 0, 1], [0, 0, 1]], curl: [0.5, 0.5], knee: [[1, 0.5, 0.6], [1, -0.5, 0.6]], toes: [[1, 0.25, -0.05], [1, -0.25, -0.05]], lids: [0.12, 0.12], fat: 1, size: 1 };
export function pose(o, like) {
  const p = new Float32Array(NP); if (like) p.set(like); else for (const k in STILL) put(p, k, STILL[k]);
  for (const k in o) if (k in AT) put(p, k, o[k]); return p;
}
function put(p, k, v) { if (k === 'lids' && typeof v === 'number') v = [v, v]; if (typeof v === 'number') { p[AT[k]] = v; return; } let i = AT[k]; for (const q of v) if (typeof q === 'number') p[i++] = q; else for (const e of q) p[i++] = e; }
export const between = (a, b, t, o = new Float32Array(NP)) => { for (let i = 0; i < NP; i++) o[i] = a[i] + (b[i] - a[i]) * t; return o; };

let REST = null, REL = null;
const PAR = { belly: 'pelvis', ribs: 'belly', neck: 'ribs', arml: 'ribs', armr: 'ribs', forel: 'arml', forer: 'armr', thighl: 'pelvis', thighr: 'pelvis', shankl: 'thighl', shankr: 'thighr', handl: 'forel', handr: 'forer' };
export function restAs(list) {
  REST = BONES.map((b, i) => (list.length ? list.slice(i * 12, i * 12 + 12) : Float32Array.from(list[b])));
  REL = {}; for (const b in PAR) { const A = REST[I[PAR[b]]], B = REST[I[b]], R = new Float32Array(9); for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) R[c * 3 + r] = A[r * 3] * B[c * 3] + A[r * 3 + 1] * B[c * 3 + 1] + A[r * 3 + 2] * B[c * 3 + 2]; REL[b] = R; }
}
const L1 = 0.150, L2 = 0.158, K1 = 0.170, K2 = 0.172;
const v3 = () => [0, 0, 0], norm = v => { const l = hypot(v[0], v[1], v[2]) || 1e-9; v[0] /= l; v[1] /= l; v[2] /= l; return v; }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const frame = (x, z) => { x = norm(x.slice()); z = norm(add(z, x, -dot(z, x))); return [x, cross(z, x), z]; };
const col = (F, v) => [0, 1, 2].map(r => F[0][r] * v[0] + F[1][r] * v[1] + F[2][r] * v[2]);
function swung(P, R, to) {
  const F = [col(P, [R[0], R[1], R[2]]), col(P, [R[3], R[4], R[5]]), col(P, [R[6], R[7], R[8]])], a = F[0], c = dot(a, to); if (c > 0.99999) return [to, norm(add(F[1], to, -dot(F[1], to))), norm(add(F[2], to, -dot(F[2], to)))];
  const k = cross(a, to), q = 1 / (1 + max(c, -0.985)), turn = v => { const d = dot(k, v), w = cross(k, v); return [v[0] * c + w[0] + k[0] * d * q, v[1] * c + w[1] + k[1] * d * q, v[2] * c + w[2] + k[2] * d * q]; }; return [to, norm(turn(F[1])), norm(turn(F[2]))];
}
const rolled = (F, a) => { const c = cos(a), s = sin(a); return [F[0], [0, 1, 2].map(i => F[1][i] * c + F[2][i] * s), [0, 1, 2].map(i => F[2][i] * c - F[1][i] * s)]; };
function joint(a, b, l1, l2, pole) { const d = sub(b, a), L = hypot(...d) || 1e-6, m = clamp(L, abs(l1 - l2) + 0.012, (l1 + l2) * 0.995), u = d.map(v => v / L), p = (l1 * l1 - l2 * l2 + m * m) / (2 * m), h = sqrt(max(l1 * l1 - p * p, 0)), o = norm(add(pole, u, -dot(pole, u))); return [[0, 1, 2].map(i => a[i] + u[i] * p + o[i] * h), [0, 1, 2].map(i => a[i] + u[i] * m)]; }
const euler = (y, p, r) => { const cy = cos(y), sy = sin(y), cp = cos(p), sp = sin(p), cr = cos(r), sr = sin(r); return [[cy * cp, sy * cp, -sp], [cy * sp * sr - sy * cr, sy * sp * sr + cy * cr, cp * sr], [cy * sp * cr + sy * sr, sy * sp * cr - cy * sr, cp * cr]]; };

export class Monkey {
  constructor(coat = {}) { this.coat = coat; this.M = new Float32Array(NB * 12); this.J = new Float32Array(NB * 3); this.lag = new Float32Array(NB * 3); this.lagv = new Float32Array(NB * 3); this.was = null; this.x = this.y = this.z = this.h = 0; this.k = 1; this.lean = this.bank = 0; this.p = null; this.v = new Float32Array(NP); this.to = null; this.t = random() * 100; this.breath = 0; this.own = random(); this.blink = some(0.5, 4); this.shut = 9; }
  bones(p = this.p) {
    const S = [0, 1, 2, 3].map(i => [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]]), g = (n, i) => { const e = AT[n] + i * 3; return [p[e], p[e + 1], p[e + 2]]; }, back = norm(g('back', 0)), F = {}, O = {}, fat = p[AT.fat], z = p[AT.size];
    const c01 = norm(sub(S[1], S[0])), c12 = norm(sub(S[2], S[1])), c23 = norm(sub(S[3], S[2])), tw = p[AT.twist], b1 = 1 + 0.045 * this.breath;
    F.pelvis = frame(c01, back); O.pelvis = S[0]; F.belly = rolled(frame(norm(add(c01, c12)), back), tw * 0.4); O.belly = S[1]; F.ribs = rolled(frame(c12, back), tw); O.ribs = S[2];
    const A = euler(p[AT.yaw], p[AT.pitch], p[AT.roll]); F.head = A; O.head = [p[AT.head], p[AT.head + 1], p[AT.head + 2]]; F.neck = frame(c23, norm(add(add(F.ribs[2].map(v => v * 0.75), A[2], 0.35), A[0], -0.25))); O.neck = S[3];
    const inHead = (i, R) => { const q = REST[I[i]], h = REST[I.head]; O[i] = add(O.head, col(A, [q[9] - h[9], q[10] - h[10], q[11] - h[11]].map(v => v * z))); F[i] = R; };
    inHead('jaw', euler2(A, 0, 0.55 * (p[AT.mouth] - 0.5)));
    for (const [i, s] of [[0, 1], [1, -1]]) { const c = s > 0 ? 'l' : 'r'; const E = euler2(A, s * 0.16, 0); inHead('eye' + c, euler2(A, s * 0.16 + p[AT.gaze], p[AT.gaze + 1])); inHead('lid' + c, euler2(E, 0, 0.96 * p[AT.lids + i] - 0.10)); }
    const side = F.ribs[1], hip = F.pelvis[1], shr = g('shrug', 0);
    for (const [i, s] of [[0, 1], [1, -1]]) {
      const c = s > 0 ? 'l' : 'r'; let j = add(add(add(S[2], side, s * 0.074 * fat), F.ribs[0], -0.012), shr); const want = g('hands', i); { const d = sub(want, j), l = hypot(...d); if (l > 0.27) j = add(j, d, min(0.030, (l - 0.27) * 0.5) / l); }
      const [e, h] = joint(j, want, L1, L2, g('elbow', i)); const a = 'arm' + c, f = 'fore' + c; F[a] = swung(F.ribs, REL[a], norm(sub(e, j))); O[a] = j; F[f] = swung(F[a], REL[f], norm(sub(h, e))); O[f] = e;
      const H = frame(g('palm', i), g('back_of', i)), n = add(H[1], F[f][0], -dot(H[1], F[f][0])), l = hypot(...n); if (l > 0.15) { const u = col(F[f], REL['hand' + c].slice(3, 6)), t = atan2(dot(cross(u, n), F[f][0]), dot(u, n)); F[f] = rolled(F[f], clamp(t, -2.4, 2.4) * 0.55 * ss(0.15, 0.6, l)); }
      const cu = p[AT.curl + i], W = 'hand' + c; F[W] = H; O[W] = h; const f1 = euler2(H, 0, cu * 0.8), f2 = euler2(H, 0, cu * 1.9); F['fing' + c] = f1; O['fing' + c] = add(h, H[0], 0.040); F['tip' + c] = f2; O['tip' + c] = add(O['fing' + c], f1[0], 0.026);
      const q = add(S[0], hip, s * 0.066 * fat), [kn, t] = joint(q, g('feet', i), K1, K2, g('knee', i)), T = 'thigh' + c, N = 'shank' + c; F[T] = swung(F.pelvis, REL[T], norm(sub(kn, q))); O[T] = q; F[N] = swung(F[T], REL[N], norm(sub(t, kn))); O[N] = kn;
      const fd = norm(g('toes', i)), FT = frame(fd, add([0, 0, 0.55], F[N][0], -0.6)); F['foot' + c] = FT; O['foot' + c] = t; const bend = clamp(-fd[2] * 0.9, 0, 0.9); F['toe' + c] = euler2(FT, 0, -bend); O['toe' + c] = add(t, FT[0], 0.072);
    }
    { const u = F.pelvis, a = 0.72 - p[AT.tail]; O.tail = add(add(S[0], u[0], -0.058), u[2], 0.038); F.tail = frame(add(u[0].map(v => -v * cos(a)), u[2], -sin(a)), add(u[2], u[0], -1)); }
    const ch = cos(this.h), sh = sin(this.h), cl = cos(this.lean), sl = sin(this.lean), cb = cos(this.bank), sb = sin(this.bank), k = this.k, pv = this.pivot || 0;
    const out = v => { let [x, y, w] = v; { const t = y * cb - w * sb; w = y * sb + w * cb; y = t; } { const t = x * cl + w * sl; w = -x * sl + w * cl; x = t; } return [x * ch - y * sh, x * sh + y * ch, w]; }, M = this.M, J = this.J;
    for (let b = 0; b < NB; b++) {
      const n = BONES[b], f = F[n], R = REST[b], X = f.map(out), o = out([O[n][0], O[n][1], O[n][2] - pv]); let s1 = 1, s2 = 1; if (n === 'head' || n === 'jaw' || n.startsWith('lid') || n.startsWith('eye')) s1 = s2 = z; else if (n === 'pelvis' || n === 'belly') s2 = n === 'belly' ? fat * (1 + 0.030 * this.breath) : fat; else if (n === 'ribs') { s2 = fat * b1; } else if (n === 'neck') s2 = sqrt(fat);
      const px = this.x + o[0] * k, py = this.y + o[1] * k, pz = this.z + (o[2] + pv) * k; J[b * 3] = px; J[b * 3 + 1] = py; J[b * 3 + 2] = pz;
      for (let r = 0; r < 3; r++) { const a = X[0][r] * k * s1, d = X[1][r] * k * s2, e = X[2][r] * k * s2, i = b * 12 + r * 4, w = [a * R[0] + d * R[3] + e * R[6], a * R[1] + d * R[4] + e * R[7], a * R[2] + d * R[5] + e * R[8]]; M[i] = w[0]; M[i + 1] = w[1]; M[i + 2] = w[2]; M[i + 3] = (r ? (r > 1 ? pz : py) : px) - (w[0] * R[9] + w[1] * R[10] + w[2] * R[11]); }
    }
    return this;
  }
  trails(dt) {
    const J = this.J; if (!this.was || dt <= 0) { this.was = J.slice(); this.wasv = new Float32Array(NB * 3); return; } const W = this.was, V = this.wasv, G = this.lag, U = this.lagv, k = this.k, h = min(dt, 0.05);
    for (let i = 0; i < NB * 3; i++) { const v = (J[i] - W[i]) / dt / k, a = clamp((v - V[i]) / dt, -60, 60); W[i] = J[i]; V[i] = v; const drag = -v * 0.20 - a * 0.016; U[i] += ((clamp(drag, -1.5, 1.5) - G[i]) * 420 - U[i] * 17) * h; G[i] = clamp(G[i] + U[i] * h, -1.6, 1.6); }
  }
}
const euler2 = (A, y, p) => { const c = cos(y), s = sin(y), x = add(A[0].map(v => v * c), A[1], s), l = add(A[1].map(v => v * c), A[0], -s), cp = cos(p), sp = sin(p); return [add(x.map(v => v * cp), A[2], -sp), l, add(A[2].map(v => v * cp), x, sp)]; };
export { I as BONE, TAU, norm, dot, cross, sub, add };
