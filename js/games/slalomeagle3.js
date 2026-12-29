import { SHUT, SPAN } from './slalomeagle.js';
import { lateness, noChip } from './slalomheadshow.js';
import { resting } from './slalomrest.js';

const N = 14, STEP = SPAN / N, SUN = [-0.668, -0.465, 0.581], HINGE = [0, -8.4, 0.7], NECK = [0, 11.5, -0.6], TAU = 6.2832;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, t) => { t = clamp((t - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const hash = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const curve = P => x => { let i = 0; while (i < P.length - 2 && x > P[i + 1][0]) i++; const [a, b] = [P[i], P[i + 1]], h = b[0] - a[0], t = clamp((x - a[0]) / h, 0, 1), m = j => { const p = P[Math.max(0, j - 1)], q = P[Math.min(P.length - 1, j + 1)]; return (q[1] - p[1]) / (q[0] - p[0]); }; return (2 * t ** 3 - 3 * t * t + 1) * a[1] + (t ** 3 - 2 * t * t + t) * h * m(i) + (-2 * t ** 3 + 3 * t * t) * b[1] + (t ** 3 - t * t) * h * m(i + 1); };
const bone = curve([[-2, 6.6], [2.5, 8.1], [11, 10.6], [20.5, 9.3], [29.5, 6.4], [36, 3.4]]);

export const PARTS = {
  prim0: [0.00488, 0.00488, 0.05664, 0.38867], prim1: [0.06934, 0.00488, 0.05664, 0.38867], prim2: [0.13379, 0.00488, 0.05664, 0.38867], prim3: [0.19824, 0.00488, 0.05664, 0.38867],
  sec0: [0.26465, 0.00488, 0.05664, 0.32031], sec1: [0.3291, 0.00488, 0.05664, 0.32031], sec2: [0.39355, 0.00488, 0.05664, 0.32031], sec3: [0.45801, 0.00488, 0.05664, 0.32031],
  tail0: [0.52441, 0.00488, 0.06055, 0.32031], tail1: [0.59277, 0.00488, 0.06055, 0.32031], tail2: [0.66113, 0.00488, 0.06055, 0.32031], cov0: [0.73535, 0.00488, 0.04492, 0.18359],
  cov1: [0.78809, 0.00488, 0.04492, 0.18359], cov2: [0.84082, 0.00488, 0.04492, 0.18359], cov3: [0.89355, 0.00488, 0.04492, 0.18359], gold0: [0.73535, 0.19629, 0.04492, 0.11523],
  gold1: [0.78809, 0.19629, 0.04492, 0.11523], gold2: [0.84082, 0.19629, 0.04492, 0.11523], gold3: [0.89355, 0.19629, 0.04492, 0.11523], lesser: [0.00488, 0.40332, 0.50586, 0.15723],
  coat: [0.00488, 0.56934, 0.45703, 0.34961], crown: [0.00488, 0.92676, 0.45703, 0.06641], cere: [0.74316, 0.45996, 0.0293, 0.0293], horn: [0.78223, 0.45996, 0.0293, 0.0293],
  brow: [0.82129, 0.45996, 0.0293, 0.0293], eye: [0.86035, 0.45996, 0.04492, 0.04492], under: [0.73535, 0.32324, 0.11523, 0.11523],
};

export function birdMesh(A = PARTS, { beak = 1, wedge = 1.3 } = {}) {
  const V = [], I = []; let id = 0;
  const patch = (m, k, part, side, at, up = 1) => {
    const base = V.length / 16, G = [], h = hash(id++);
    for (let i = 0; i <= m; i++) for (let j = 0; j <= k; j++) G.push(at(i, j));
    const g = (i, j) => G[clamp(i, 0, m) * (k + 1) + clamp(j, 0, k)].p;
    for (let i = 0; i <= m; i++) for (let j = 0; j <= k; j++) {
      const c = G[i * (k + 1) + j], a = g(i - 1, j), b = g(i + 1, j), d = g(i, j - 1), e = g(i, j + 1), X = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], Y = [e[0] - d[0], e[1] - d[1], e[2] - d[2]];
      let n = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]]; const l = Math.hypot(...n) || 1; n = c.n || n.map(v => v / l); if (!c.n && up && n[2] < 0) n = n.map(v => -v); if (!c.n && up === 0) { const o = c.out; if (n[0] * o[0] + n[1] * o[1] + n[2] * o[2] < 0) n = n.map(v => -v); }
      const r = c.r || [0, 0, 0]; V.push(...c.p, part, ...n, side, ...c.uv, c.f || 0, c.ao ?? 1, ...r, c.id ?? h);
      if (i < m && j < k) { const q = base + i * (k + 1) + j; I.push(q, q + k + 1, q + 1, q + 1, q + k + 1, q + k + 2); }
    }
  };
  const uv = (n, x, y) => { const a = A[n]; return [a[0] + clamp(x, 0, 1) * a[2], a[1] + clamp(y, 0, 1) * a[3]]; };
  const VANE = [0, 0.14, null, 0.68, 1];
  const feather = (part, side, o) => {
    const { d, c, th, L, W, skin, n0 = 0, rise = 0, tilt = 0.10, cup = 0.05, flex = 0, finger = 0, bend = 0, shaft = 0.4, m = 9, ao = 1, blunt = 0.2, splay = 0, dark = 0.55, over = 0, tuck = 0 } = o, C = [[d, c]];
    const dir = u => th + bend * u, k = Math.round(m * 0.62), along = i => (i <= k ? (1 - blunt) * i / k : 1 - blunt + blunt * Math.sin((i - k) / (m - k) * Math.PI / 2));
    for (let i = 1; i <= m; i++) { const l = (along(i) - along(i - 1)) * L, a = dir((along(i) + along(i - 1)) / 2); C.push([C[i - 1][0] + Math.sin(a) * l, C[i - 1][1] - Math.cos(a) * l]); }
    patch(m, 4, part, side, (i, j) => {
      const u = along(i), v = VANE[j] ?? shaft, a = dir(u), tip = u > 1 - blunt ? Math.sqrt(Math.max(0, 1 - ((u - 1 + blunt) / blunt) ** 2)) : 1, lead = v < shaft;
      const w = W * Math.min(1, 0.45 + 3 * u) * (1 - finger * ss(0.42, 0.62, u) * (lead ? 0.75 : 1)) * Math.max(0.02, tip), s = (shaft - v) * w;
      const x = C[i][0] + Math.cos(a) * s, y = C[i][1] + Math.sin(a) * s;
      return { p: [x, y, n0 + rise * u + tilt * s - cup * s * s + over * Math.sin(Math.PI * u) - tuck * (1 - ss(0, 0.45, u)) ** 2], uv: uv(skin, v, u), f: flex * L * u * u, ao: ao * lerp(dark, 1, ss(0, 0.5, u)), r: [d, c, part === 2 ? th : splay] };
    });
  };
  for (const s of [-1, 1]) {
    const pick = (n, k, i) => n + Math.floor(hash(i * 3.7 + s * 5 + k) * 4);
    const Ls = [20.5, 22.5, 24, 25, 25.8, 26, 25.4, 23.8, 21.6, 18.4], at = t => (t < 1 ? 20.5 * t : 20.5 + 9 * (t - 1));
    for (let i = 0; i < 10; i++) { const d = at(1 + i / 9 * 0.96), q = i / 9; feather(1, s, { d, c: bone(d) - 1.3, th: (10 + 68 * q ** 1.15) * Math.PI / 180, L: Ls[i], W: 3.7 - 0.5 * ss(3, 6, i), skin: pick('prim', 1, i), n0: 0.05 - 0.02 * i, rise: 0.25, flex: 0.55 + 0.45 * q, finger: 0.42 * ss(3, 5, i), bend: 0.16 - 0.05 * q, shaft: 0.27, m: 12, tilt: 0.12, splay: (i - 3) / 6 }); }
    for (let i = 0; i < 15; i++) { const t = 1.0 - i / 14 * 0.86, d = at(t); feather(1, s, { d, c: bone(d) - 1.5 - 0.9 * (1 - t), th: (9.5 * t - 4) * Math.PI / 180, L: 19.6 + 1.6 * t, W: 3.3, skin: pick('sec', 2, i), n0: 0.1, rise: -0.25, flex: 0.34, bend: 0.1, m: 8, tilt: 0.13, cup: 0.07, blunt: 0.12 }); }
    for (let i = 0; i < 10; i++) { const q = i / 9, d = at(1 + q * 0.94); feather(1, s, { d, c: bone(d) - 0.5, th: (9 + 64 * q ** 1.1) * Math.PI / 180, L: 10.2 - 2.6 * q, W: 2.6, skin: pick('cov', 3, i), n0: 0.6, rise: -0.3, flex: 0.1, m: 5, tilt: 0.14, over: 0.15, splay: 0.4 * (i - 3) / 6 }); }
    for (let i = 0; i < 16; i++) { const t = 1.02 - i / 15 * 0.9, d = at(t); feather(1, s, { d, c: bone(d) - 1.0 - 0.5 * (1 - t), th: (10 * t - 4) * Math.PI / 180, L: 10.2, W: 2.75, skin: pick('cov', 4, i), n0: 0.85, rise: -0.45, flex: 0.06, m: 5, tilt: 0.14, over: 0.2 }); }
    for (let i = 0; i < 24; i++) { const t = 1.4 - i / 23 * 1.3, d = at(t); feather(1, s, { d, c: bone(d) - 0.4, th: (11 * Math.min(1, t) + 60 * Math.max(0, t - 1) - 4) * Math.PI / 180, L: 6.4, W: 2.3, skin: pick('gold', 5, i), n0: 1.15 - 0.3 * Math.max(0, t - 0.6), rise: -0.5, m: 4, tilt: 0.12, over: 0.2, dark: 0.7 }); }
    for (let i = 0; i < 3; i++) feather(1.25, s, { d: 21.5 + 0.9 * i, c: bone(21.5) + 0.7 - 0.45 * i, th: (74 - 7 * i) * Math.PI / 180, L: 7.6 - i, W: 1.7, skin: pick('cov', 6, i), n0: 0.9 - 0.1 * i, rise: 0.1, m: 5, splay: 0.5 });
    const thick = d => lerp(1, 0.3, ss(4, 32, d)), RIB = [[-7.2, 0.95, 0], [-4.6, 1.5, 0.3], [-2.2, 1.75, 0.55], [-0.2, 1.55, 0.75], [1.1, 0.95, 0.9], [1.55, 0.2, 1], [1.0, -0.5, -0.25], [-1.6, -0.85, -0.6], [-5.5, -0.5, -1]];
    patch(26, RIB.length - 1, 1, s, (i, j) => { const q = i / 26, d = lerp(-1, 33.4, q), k = thick(d), [y, z, v] = RIB[j], close = 1 - 0.55 * ss(28, 33.4, d); return { p: [d, bone(d) + y * lerp(1, 0.62, ss(6, 33, d)) * close, z * k * close + (v >= 0 ? 0.25 * k : 0)], out: [0, y > 0 ? 1 : 0.1, z], uv: v >= 0 ? uv('lesser', d / 32, v) : uv('under', q, -v), ao: v >= 0 ? 0.8 + 0.2 * v : 0.75, id: 0.35 + 0.02 * j }; }, 0);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) feather(0, s, { d: 2.2 + 1.45 * i - 0.35 * r, c: 9.6 - 2.6 * r - 0.42 * i, th: (12 + 5.5 * i) * Math.PI / 180, L: (8.4 - 0.7 * r) * (1 - 0.085 * i), W: 2.8 - 0.12 * i, skin: pick(r ? 'cov' : 'gold', 7 + r, i), n0: 2.35 - 0.2 * i - 0.12 * r, rise: -0.75 - 0.02 * i, m: 6, over: 0.3, tuck: 1.5, dark: 0.75 });
  }
  for (let i = 0; i < 12; i++) { const q = (i - 5.5) / 5.5, m = Math.abs(q), s = q < 0 ? -1 : 1; feather(2, s, { d: 1.7 * m, c: 0.4 - 0.5 * m, th: 40 * m * Math.PI / 180, L: 18.4 - wedge * m, W: 4.0, skin: 'tail' + (i % 3), n0: 0.5 - 0.42 * m, rise: 0.1 - 0.25 * m, flex: 0.2, shaft: 0.5 - 0.2 * m, m: 8, tilt: -0.05 - 0.05 * m, blunt: 0.16 }); }
  for (let i = 0; i < 9; i++) { const q = (i - 4) / 4, m = Math.abs(q), s = q < 0 ? -1 : 1; feather(2, s, { d: 2.6 * m, c: 2.4 - 0.8 * m, th: 24 * m * Math.PI / 180, L: 8.4 - 1.4 * m, W: 3.0, skin: 'cov' + (i % 4), n0: 0.95 - 0.35 * m, rise: -0.25, m: 5, over: 0.25, tuck: 0.9 }); }
  const wide = curve([[-13.5, 0.7], [-10, 3.3], [-5, 5.3], [0, 6.4], [4, 6.9], [8, 6.5], [12, 5.2], [15, 4.3], [17.5, 3.95], [20, 3.75], [22.4, 2.85], [24, 1.85], [25.2, 0.9]]);
  const deep = curve([[-13.5, 0.5], [-10, 2.0], [-5, 3.7], [0, 5.0], [4, 5.5], [8, 5.1], [12, 4.1], [15, 3.6], [17.5, 3.45], [20, 2.95], [22.4, 2.1], [24, 1.35], [25.2, 0.7]]);
  const top = curve([[-13.5, 0.4], [-10, 1.1], [-5, 1.7], [0, 2.0], [4, 2.1], [8, 2.2], [12, 2.5], [15, 2.95], [17.5, 3.5], [20, 3.8], [22.4, 3.15], [24, 2.35], [25.2, 1.6]]);
  const headW = y => ss(9.5, 17.5, y);
  for (const [y0, y1, m, skin] of [[-13.5, 14, 26, 'coat'], [14, 25.2, 16, 'crown']]) patch(m, 28, 0, 0, (i, j) => { const y = lerp(y0, y1, i / m), a = (j / 28) * TAU, w = wide(y), h = deep(y), sx = -Math.sin(a), cz = -Math.cos(a), sq = 1 - 0.06 * Math.sin(2 * a) ** 2; return { p: [w * sx * sq, y, top(y) - h + h * cz * sq], out: [sx, 0, cz], uv: uv(skin, j / 28, i / m), ao: (0.62 + 0.38 * ss(-0.7, 0.5, cz)) * (1 - 0.75 * Math.exp(-(((Math.abs(w * sx) - 2.5) / 0.9) ** 2) - ((y - 22.1) / 1.5) ** 2 - ((top(y) - h + h * cz - 1.7) / 1.0) ** 2)), r: [0, 0, headW(y)], id: 0.2 + 0.3 * hash(i * 7 + (j % 28)) }; }, 0);
  const hook = [[23.3, 1.75, 1.45, 1.35, 'cere'], [24.1, 1.75, 1.4, 1.35, 'cere'], [24.8, 1.65, 1.24, 1.3, 'cere'], [25.0, 1.6, 1.2, 1.28, 'horn'], [25.7, 1.25, 1.0, 1.15, 'horn'], [26.35, 0.6, 0.76, 0.92, 'horn'], [26.7, -0.25, 0.48, 0.64, 'horn'], [26.65, -1.0, 0.24, 0.36, 'horn'], [26.45, -1.5, 0.05, 0.1, 'horn']];
  patch(8, 14, 0, 0, (i, j) => { const [y0, z0, w0, h0, c] = hook[i], y = 23.3 + (y0 - 23.3) * beak, z = 1.75 + (z0 - 1.75) * beak, w = w0 * (1 + (beak - 1) * 0.6), h = h0 * (1 + (beak - 1) * 0.8), a = (j / 14) * TAU; return { p: [w * -Math.sin(a), y, z - h * Math.cos(a) * 0.8], out: [-Math.sin(a), 0.3, -Math.cos(a)], uv: uv(c, 0.5, c === 'horn' ? (i - 3) / 3.4 : 0.5 + 0.35 * Math.cos(a)), r: [0, 0, 1], id: 0.3 }; }, 0);
  for (const s of [-1, 1]) {
    const ball = (x, y, z, rx, ry, rz, skin, turn = 0) => patch(6, 10, 0, 0, (i, j) => { const a = (i / 6) * Math.PI / 2 * 1.15, b = (j / 10) * TAU, o = [Math.cos(a) * s, Math.sin(a) * Math.cos(b), Math.sin(a) * Math.sin(b)], X = o[0] * rx, Y = o[1] * ry, Z = o[2] * rz; return { p: [x * s + X * Math.cos(turn) - Y * Math.sin(turn) * s, y + Y * Math.cos(turn) + X * Math.sin(turn) * s, z + Z], n: o, uv: skin === 'crown' ? uv(skin, 0.42 + 0.05 * s * o[0], 0.5 + 0.3 * o[1]) : uv(skin, 0.5 + 0.5 * Math.sin(a) * Math.cos(b), 0.5 - 0.5 * Math.sin(a) * Math.sin(b)), ao: skin === 'crown' ? 0.5 + 0.5 * ss(-0.3, 0.6, o[2]) : 1, r: [0, 0, 1], id: 0.3 }; }, 0);
    ball(1.95, 21.75, 1.72, 0.86, 1.7, 1.02, 'horn', 0.42);
    ball(2.2, 22.0, 1.78, 0.74, 0.8, 0.8, 'eye', 0.55);
    ball(1.75, 21.1, 2.45, 1.05, 2.3, 0.5, 'crown', 0.36);
  }
  return { v: new Float32Array(V), i: new Uint16Array(I) };
}

const HEAD = `#version 300 es
precision highp float; precision highp int;`;
const BODY = `
layout(location=0) in vec4 p; layout(location=1) in vec4 n; layout(location=2) in vec4 t; layout(location=3) in vec4 r;
uniform vec3 P[30], C[30], T[30], U[30]; uniform mat3 B; uniform float k; uniform vec3 head; uniform vec4 tail; uniform vec4 give; uniform vec3 show; uniform vec2 shut;
out vec3 at, nn; out vec2 uv; out float ao, here, thin;
mat3 turnX(float a){ float c=cos(a), s=sin(a); return mat3(1.,0.,0., 0.,c,s, 0.,-s,c); } mat3 turnY(float a){ float c=cos(a), s=sin(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); } mat3 turnZ(float a){ float c=cos(a), s=sin(a); return mat3(c,s,0., -s,c,0., 0.,0.,1.); }
void along(vec3 q, vec3 m, float s){
  float d = clamp(q.x / ${STEP.toFixed(4)}, 0., 13.999); int i = int(d) + (s > 0. ? 15 : 0); float f = fract(d);
  vec3 A = mix(P[i], P[i+1], f), c = mix(C[i], C[i+1], f), tt = normalize(mix(T[i], T[i+1], f)), up = normalize(mix(U[i], U[i+1], f)); A += tt * min(q.x, 0.) * k;
  at = A + c * q.y + up * q.z * k; nn = normalize(tt * m.x + normalize(c) * m.y + up * m.z);
}

float closes(float d, float f){ float q = clamp((d - 20.5) / 8.64, 0., 1.), w = smoothstep(16.5, 24., d); return f * (${SHUT.turn.toFixed(3)} * w + .06 * q - radians(p.w > 1.1 ? 80. : 10. * step(.001, q) + 68. * pow(q, 1.15))); }
void held(vec3 q, vec3 m, float s){
  float d = clamp(r.x / ${STEP.toFixed(4)}, 0., 13.999); int i = int(d) + (s > 0. ? 15 : 0); float f = fract(d);
  vec3 c = mix(C[i], C[i+1], f), tt = normalize(mix(T[i], T[i+1], f)), up = normalize(mix(U[i], U[i+1], f)); at = mix(P[i], P[i+1], f) + tt * (q.x - r.x) * k + c * q.y + up * q.z * k; nn = normalize(tt * m.x + normalize(c) * m.y + up * m.z);
}
void place(){
  uv = t.xy; ao = t.w; thin = 0.; vec3 q = p.xyz, m = n.xyz; float s = n.w, f = s > 0. ? shut.y : shut.x; here = show.x;
  if (p.w > .5 && p.w < 1.5) {
    vec2 o = q.xy - r.xy; float a = r.z * give.y * (1. - f) + (r.x > 0. ? closes(r.x, f) : 0.), cs = cos(a), sn = sin(a); q.xy = r.x == 0. && r.y == 0. ? q.xy : r.xy + vec2(o.x * cs - o.y * sn, o.x * sn + o.y * cs);
    float e = t.z * (give.x + give.w * s), far = max(length(q.xy - r.xy), .5); if (t.z > 0.) { vec2 dir = (q.xy - r.xy) / far; m = normalize(m - vec3(dir * 2. * e / far, 0.) * m.z); q.z += e; thin = 1.; }
    along(q, m, s); if (f > 0. && r.x > 0.) { vec3 a0 = at, n0 = nn; held(q, m, s); float w = smoothstep(0., .3, f); at = mix(a0, at, w); nn = normalize(mix(n0, nn, w)); } here = q.x > 20. ? show.z : show.y; if (r.x > 20.4 && t.z > 0.) here = show.z;
  } else {
    if (p.w > 1.5) {
      vec2 o = q.xy; float a = r.z * (tail.x - 1.), cs = cos(a), sn = sin(a); q.xy = vec2(o.x * cs - o.y * sn, o.x * sn + o.y * cs); m.xy = vec2(m.x * cs - m.y * sn, m.x * sn + m.y * cs); q.x *= s; m.x *= s; q.z += t.z * give.z; thin = .8;
      mat3 R = turnY(tail.z) * turnX(tail.y) * turnZ(tail.w); q = R * q + vec3(${HINGE.map(v => v.toFixed(2))}); m = R * m;
    } else { if (s != 0.) along(q, m, s); else if (r.z > 0.) { mat3 R = turnZ(head.x * r.z) * turnX(head.y * r.z) * turnY(head.z * r.z); vec3 o = vec3(${NECK.map(v => v.toFixed(2))}); q = R * (q - o) + o; m = R * m; } }
    if (p.w < .5 && s != 0.) { q.x *= s; m.x *= s; float w = smoothstep(0., 7., abs(q.x)) * .5 + .5; at = mix(B * q, at, w); nn = normalize(mix(normalize(B * m), nn, w)); }
    else { at = B * q; nn = normalize(B * m); }
  }
  here = smoothstep(r.w * .75, r.w * .75 + .25, here);
}`;
const LOOK = `${HEAD}${BODY}
uniform vec4 box; out vec3 sh; uniform mat3 sunM; uniform float reach;
void main(){ place(); sh = sunM * at / reach * .5 + .5; gl_Position = vec4((at.x - box.x) / box.z * 2. - 1., 1. - (at.y - at.z - box.y) / box.w * 2., -(at.y + at.z) / 160., 1.); }`;
const LIGHT = { warm: [2.3, 1.96, 1.36], sky: [0.38, 0.37, 0.53], snow: [0.50, 0.41, 0.42] };
const LIT = ({ warm, sky, snow }) => `${HEAD} precision highp sampler2DShadow;
in vec3 at, nn, sh; in vec2 uv; in float ao, here, thin; uniform sampler2D skin; uniform sampler2DShadow dark; uniform vec3 sun; uniform vec3 tone; uniform float k; out vec4 o;
float shade(vec3 q){ float s = 0.; for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) s += texture(dark, vec3(q.xy + vec2(i, j) * ${(1.35 / 512).toFixed(5)}, q.z)); return s / 9.; }
float high(vec2 q){ vec3 c = texture(skin, q).rgb; return dot(c, vec3(.4, .5, .1)); }
void main(){
  if (here < .5) discard;
  vec3 c = texture(skin, uv).rgb; c *= c * tone; vec3 N = normalize(nn), see = vec3(0., .7071, .7071); float back = dot(N, see); if (back < 0.) N = -N;
  vec2 ux = dFdx(uv), uy = dFdy(uv); vec3 X = dFdx(at), Y = dFdy(at), a = cross(Y, N), b = cross(N, X); float D = dot(X, a), hx = high(uv + ux * .7) - high(uv - ux * .7), hy = high(uv + uy * .7) - high(uv - uy * .7); vec3 g = sign(D) * (hx * a + hy * b); N = normalize(abs(D) * N - g * .5 * k);
  float l = dot(N, sun), s = shade(sh + vec3(0., 0., -.004));
  vec3 warm = vec3(${warm.map(v => v.toFixed(3))}), sky = vec3(${sky.map(v => v.toFixed(3))}), snow = vec3(${snow.map(v => v.toFixed(3))});
  vec3 L = warm * max(l, 0.) * s + mix(snow * .62, sky, N.z * .5 + .5) * (.25 + .75 * ao);
  L += vec3(1.15, .62, .16) * max(-l, 0.) * thin * (.35 + .65 * s) * .9;
  vec3 H = normalize(sun + see); float gl = pow(max(dot(N, H), 0.), 11.) * .34 * s, rim = pow(1. - abs(dot(N, see)), 3.);
  vec3 q = c * L * (.55 + .45 * ao) + gl * vec3(1., .84, .5) * (.25 + 1.3 * c.r) + rim * (sky * .10 + warm * .10 * s * max(l + .3, 0.));
  q = q / (1. + max(q.r, max(q.g, q.b)) * .16); o = vec4(sqrt(clamp(q, 0., 1.)), 1.);
}`;
const FAR = `${HEAD}${BODY} uniform mat3 sunM; uniform float reach; void main(){ place(); vec3 q = sunM * at / reach; gl_Position = vec4(q, 1.); }`, FARF = `${HEAD} in float here; void main(){ if (here < .5) discard; }`;

export function openBird(skin, A = PARTS, px = 900, own = {}) {
  const canvas = document.createElement('canvas'); canvas.width = px; canvas.height = Math.round(px * 0.86);
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, powerPreference: 'high-performance' }); if (!gl) return null;
  const make = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p)); const at = {}; return [p, n => (n in at ? at[n] : (at[n] = gl.getUniformLocation(p, n)))]; };
  const look = make(LOOK, LIT({ ...LIGHT, ...own.light })), far = make(FAR, FARF), M = birdMesh(A, own), vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, M.v, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, M.i, gl.STATIC_DRAW);
  for (let i = 0; i < 4; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 64, i * 16); }
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, skin); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  const deep = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, deep); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 512, 512); for (const [a, b] of [['MIN_FILTER', 'LINEAR'], ['MAG_FILTER', 'LINEAR'], ['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE'], ['COMPARE_MODE', 'COMPARE_REF_TO_TEXTURE'], ['COMPARE_FUNC', 'LEQUAL']]) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + a], gl[b]);
  const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, deep, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
  const norm = v => { const l = Math.hypot(...v); return v.map(a => a / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], S = norm(own.sun || SUN), a = norm(cross([0, 0, 1], S)), b = cross(S, a), sunM = [a[0], b[0], -S[0], a[1], b[1], -S[1], a[2], b[2], -S[2]];
  const F = { P: new Float32Array(90), C: new Float32Array(90), T: new Float32Array(90), U: new Float32Array(90) };
  const set = ([p, u], B, show, reach) => {
    gl.useProgram(p); for (const n of ['P', 'C', 'T', 'U']) gl.uniform3fv(u(n), F[n]); gl.uniformMatrix3fv(u('B'), false, F.B); gl.uniform1f(u('k'), B.k); gl.uniform3f(u('head'), B.look || 0, B.nodding || 0, B.level || 0);
    gl.uniform4f(u('tail'), B.fan, -0.3 * B.tail, B.twist || 0, B.rudder || 0);
    gl.uniform4f(u('give'), B.give || 0, B.splay || 0, B.tailGive || 0, B.lean || 0); gl.uniform3f(u('show'), ...show); gl.uniform2f(u('shut'), (B.shut && B.shut[-1]) || 0, (B.shut && B.shut[1]) || 0); gl.uniformMatrix3fv(u('sunM'), false, sunM); gl.uniform1f(u('reach'), reach);
  };
  const it = { canvas, gl, fine: 1, tone: REAL.tone, lost: () => gl.isContextLost(),
    draw(B, show, u) {
      for (const s of [-1, 1]) for (let i = 0; i <= N; i++) { const o = ((s > 0 ? 15 : 0) + i) * 3, w = B.wing[s]; for (let j = 0; j < 3; j++) { F.P[o + j] = w.P[i][j]; F.C[o + j] = w.C[i][j]; F.T[o + j] = w.T[i][j]; F.U[o + j] = w.U[i][j]; } }
      const o = B.to(0, 0, 0); F.B = [...B.to(1, 0, 0), ...B.to(0, 1, 0), ...B.to(0, 0, 1)].map((v, i) => v - o[i % 3]);
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const see = (x, y, z) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y - z); y1 = Math.max(y1, y - z); };
      for (const s of [-1, 1]) for (let i = 0; i <= N; i += 2) for (const c of [12, -14]) { const w = B.wing[s]; see(w.P[i][0] + w.C[i][0] * c, w.P[i][1] + w.C[i][1] * c, w.P[i][2] + w.C[i][2] * c); } for (const y of [-29, 30]) for (const x of [-9, 9]) see(...B.to(x, y, 0));
      const pad = 6 * B.k; x0 -= pad; y0 -= pad; x1 += pad; y1 += pad; const f = Math.min(it.fine, canvas.width / ((x1 - x0) * u), canvas.height / ((y1 - y0) * u)), w = Math.ceil((x1 - x0) * u * f), h = Math.ceil((y1 - y0) * u * f), box = [x0, y0, w / (u * f), h / (u * f)], reach = 52 * B.k;
      gl.bindVertexArray(vao); gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, 512, 512); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); set(far, B, show, reach); gl.drawElements(gl.TRIANGLES, M.i.length, gl.UNSIGNED_SHORT, 0); gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, canvas.height - h, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); set(look, B, show, reach);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(look[1]('skin'), 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, deep); gl.uniform1i(look[1]('dark'), 1); gl.activeTexture(gl.TEXTURE0);
      gl.uniform4f(look[1]('box'), ...box); gl.uniform3f(look[1]('sun'), ...S); gl.uniform3f(look[1]('tone'), ...it.tone); gl.drawElements(gl.TRIANGLES, M.i.length, gl.UNSIGNED_SHORT, 0);
      return [box, w, h];
    } };
  return it;
}

export const REAL = { any: false, bird: null, off: false, hide: false, lost: 0, late: null, tone: [0.55, 0.41, 0.36] };
resting(() => { const it = REAL.bird; REAL.bird = null; return it && it.gl; });
export function realBird(skin) {
  if (REAL.off || typeof document === 'undefined') return null;
  if (REAL.bird && REAL.bird.lost()) { REAL.bird = null; if (REAL.lost++ > 2) REAL.off = true; }
  if (!REAL.bird && skin && !REAL.off) try {
    REAL.bird = openBird(skin.im); if (!REAL.bird || (!REAL.any && noChip(REAL.bird.gl))) { REAL.bird = null; REAL.off = true; } else REAL.late = lateness({ least: 40 });
  } catch (e) { REAL.bird = null; REAL.off = true; REAL.why = String(e && e.message || e); }
  if (REAL.bird) REAL.bird.tone = REAL.tone;
  return REAL.hide ? null : REAL.bird;
}
export const pace = now => { const b = REAL.bird; if (b && !REAL.any && REAL.late(now) && b.fine > 0.5) b.fine -= 0.2; };
