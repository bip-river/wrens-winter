import { noChip } from './slalomheadshow.js';
import { resting } from './slalomrest.js';
import { CHEST, HIPS, N, THICK } from './slalomotters.js';

const { sin, cos, min, max, hypot, sqrt, ceil, floor, PI, round, abs } = Math, TAU = PI * 2, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, k) => a + (b - a) * k;
const SUN = [1.15, 0.8], TALL = 0.82, AROUND = 14, AIR = 3;
const FORM = [[-1, 0.04, 0.04], [-0.97, 0.26, 0.15], [-0.86, 0.48, 0.26], [-0.68, 0.57, 0.32], [-0.46, 0.59, 0.36], [-0.22, 0.65, 0.45], [0.05, 0.77, 0.53], [0.3, 0.75, 0.55], [0.6, 0.57, 0.52], [1, 0.55, 0.56], [1.5, 0.74, 0.70], [2, 0.88, 0.80], [2.6, 0.92, 0.86], [3.3, 0.93, 0.88], [4, 0.98, 0.92], [4.6, 1.05, 0.96], [5, 1.02, 0.92], [5.4, 0.90, 0.80], [5.8, 0.76, 0.66], [6.3, 0.62, 0.53], [7, 0.48, 0.41], [8, 0.32, 0.28], [8.6, 0.21, 0.19], [8.93, 0.11, 0.10], [9, 0.02, 0.02]];
const RINGS = []; for (let i = 0; i < FORM.length - 1; i++) { const [a, b] = [FORM[i], FORM[i + 1]], n = max(1, round((b[0] - a[0]) / 0.3)); for (let j = 0; j < n; j++) RINGS.push(a.map((v, e) => lerp(v, b[e], j / n))); } RINGS.push(FORM.at(-1));
const EGG = []; for (let i = 0; i <= 5; i++) for (let j = 0; j < 8; j++) { const a = PI * i / 5, b = TAU * j / 8; EGG.push([cos(a), sin(a) * cos(b), sin(a) * sin(b)]); }
const LIMB = 6, KNEE = 7, STEP = 14;
const CORNERS = RINGS.length * AROUND + EGG.length * (2 + 2 + 1 + 4) + 4 * LIMB * KNEE, FACES = [];
{ let at = 0; const grid = (rows, n) => { for (let i = 0; i < rows - 1; i++) for (let j = 0; j < n; j++) { const a = at + i * n + j, b = at + i * n + (j + 1) % n; FACES.push(a, b, a + n, b, b + n, a + n); } at += rows * n; }; grid(RINGS.length, AROUND); for (let i = 0; i < 9; i++) grid(6, 8); for (let i = 0; i < 4; i++) grid(LIMB, KNEE); }

const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = a => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], mix3 = (a, b, s, c, t) => [a[0] + b[0] * s + c[0] * t, a[1] + b[1] * s + c[1] * t, a[2] + b[2] * s + c[2] * t];
export function skin(o, V) {
  const k = o.k, P = o.P, big = o.id === 'tag' ? 1.52 : 1.32, pt = i => { i = clamp(i, 0, N - 1); return [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]; }, G = i => { i = clamp(i, 0, N - 1); return P[i * 3 + 2] - o.over[i]; };
  const h0 = pt(0), n0 = norm([0, 1, 2].map(e => h0[e] - pt(1)[e])), tw = clamp(o.see[1] * 0.40, -0.5, 0.5), c = cos(-tw), s = sin(-tw), hd = norm([n0[0] * c - n0[1] * s, n0[0] * s + n0[1] * c, n0[2] * (1 - 0.6 * max(0, n0[2])) - 0.06 + o.see[0] * 0.5]), nose = [0, 1, 2].map(e => h0[e] + hd[e] * 1.02 * k * big);
  const C = i => (i < 0 ? nose : pt(i)), at = t => { const i = floor(clamp(t, -1, N - 1.001)), f = t - i, a = i - 1 < -1 ? null : C(i - 1), b = C(i), d = C(i + 1), e = i + 2 > N - 1 ? null : C(i + 2), out = [0, 0, 0], dir = [0, 0, 0]; for (let q = 0; q < 3; q++) { const A = a ? a[q] : 2 * b[q] - d[q], E = e ? e[q] : 2 * d[q] - b[q], m0 = (d[q] - A) / 2, m1 = (E - b[q]) / 2, B = b[q], D = d[q]; out[q] = B + f * (m0 + f * (3 * (D - B) - 2 * m0 - m1 + f * (2 * (B - D) + m0 + m1))); dir[q] = m0 + f * (2 * (3 * (D - B) - 2 * m0 - m1) + 3 * f * (2 * (B - D) + m0 + m1)); } return [out, norm(dir.map(v => -v))]; };
  const frame = (T, roll) => { const l = hypot(T[0], T[1]), f = l > 0.15 ? [T[0] / l, T[1] / l] : [sin(o.h), cos(o.h)], up = 1 - abs(T[2]), r = norm([-f[0] * T[2], -f[1] * T[2], up]), d = dot(r, T), B0 = norm([r[0] - T[0] * d, r[1] - T[1] * d, r[2] - T[2] * d]), S0 = cross(T, B0), cr = cos(roll), sr = sin(roll); return [[0, 1, 2].map(e => S0[e] * cr + B0[e] * sr), [0, 1, 2].map(e => B0[e] * cr - S0[e] * sr)]; };
  const g = t => { const i = clamp(floor(t), 0, N - 2), f = clamp(t - i, 0, 1); return lerp(G(i), G(i + 1), f); };
  let n = 0; const put = (p, q, r, on, part, d) => { V[n++] = p[0]; V[n++] = p[1]; V[n++] = on + (p[2] - on) * TALL; V[n++] = q[0]; V[n++] = q[1]; V[n++] = q[2]; V[n++] = r[0]; V[n++] = r[1]; V[n++] = r[2]; V[n++] = p[2] - on; V[n++] = part; V[n++] = d[0]; V[n++] = d[1]; V[n++] = d[2]; };
  let chest = null, hips = null; const roll = o.roll;
  for (const [t, w, h] of RINGS) {
    const [p, T] = at(t), hold = t < 1 ? 0.55 + 0.45 * max(0, t) : 1, [S, B] = frame(T, roll * hold), on = g(t), z = t < 0.9 ? big : 1, down = [-T[0], -T[1], -T[2]]; if (!chest && t >= CHEST) chest = [p, T, S, B, on]; if (!hips && t >= HIPS) hips = [p, T, S, B, on];
    for (let j = 0; j < AROUND; j++) { const a = TAU * j / AROUND, x = cos(a), y = sin(a), flat = y < 0 ? 0.90 : 1, W = w * k * z, H = h * k * z * flat; put(mix3(p, S, x * W, B, y * H), norm(mix3([0, 0, 0], S, x / W, B, y / H)), [t, x * w, y], on, 0, down); }
  }
  const [S, B] = frame(hd, roll * 0.55), on = g(0), K = k * big, spot = (f, s, u) => [0, 1, 2].map(e => h0[e] + (hd[e] * f + S[e] * s + B[e] * u) * K);
  const egg = (p, A, a, b, c, X, Y, part, ground) => { for (const [i, j, l] of EGG) put([0, 1, 2].map(e => p[e] + A[e] * i * a + X[e] * j * b + Y[e] * l * c), norm([0, 1, 2].map(e => A[e] * i / a + X[e] * j / b + Y[e] * l / c)), [part, j, l], ground, part, [-A[0], -A[1], -A[2]]); };
  for (const e of [-1, 1]) egg(spot(-0.26, e * 0.70, 0.31), hd, 0.10 * K, 0.15 * K, 0.15 * K, S, B, 1, on);
  for (const e of [-1, 1]) egg(spot(0.42, e * 0.36, 0.27), hd, 0.115 * K, 0.10 * K, 0.115 * K, S, B, 2, on);
  egg(spot(0.97, 0, 0.08), hd, 0.11 * K, 0.21 * K, 0.13 * K, S, B, 3, on);
  const legs = []; for (let i = 0; i < 4; i++) { const fore = i < 2, e = i % 2 ? 1 : -1, [p, T, S, B, on] = fore ? chest : hips, q = o.feet[i], a = [0, 1, 2].map(j => p[j] + (S[j] * e * 0.56 - B[j] * 0.34) * k), foot = [0, 1, 2].map(j => a[j] + (T[j] * q[0] + S[j] * e * q[1] + B[j] * q[2]) * k), least = on + 0.16 * k; if (o.over[fore ? CHEST : HIPS] > 0) foot[2] = max(foot[2], least); const reach = hypot(...[0, 1, 2].map(j => foot[j] - a[j])), fold = sqrt(max(0, 0.8 - (reach / k / 2) ** 2)) * k * 0.7, knee = [0, 1, 2].map(j => (a[j] + foot[j]) / 2 + (T[j] * (fore ? -0.5 : 0.6) + S[j] * e * 0.7) * fold); legs.push([a, knee, foot, T, S, B, fore, on]); }
  for (const [a, m, f, T, S, B, fore, on] of legs) { const toe = norm([T[0], T[1], T[2] * 0.3]), X = norm(cross(toe, [0, 0, 1])), Y = cross(X, toe), r = fore ? 0.9 : 1.15; egg([0, 1, 2].map(j => f[j] + toe[j] * 0.14 * k), toe, 0.46 * k * r, 0.27 * k * r, 0.11 * k, X, Y, 4, on); }
  for (const [a, m, f, T, S, B, fore, on] of legs) for (let i = 0; i < LIMB; i++) { const t = i / (LIMB - 1), p = [0, 1, 2].map(j => (1 - t) * (1 - t) * a[j] + 2 * t * (1 - t) * m[j] + t * t * f[j]), d = norm([0, 1, 2].map(j => 2 * (1 - t) * (m[j] - a[j]) + 2 * t * (f[j] - m[j]) + 1e-5)), X = norm(cross(d, abs(d[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1])), Y = cross(X, d), r = k * lerp(fore ? 0.42 : 0.58, fore ? 0.19 : 0.21, t ** 0.8); for (let j = 0; j < KNEE; j++) { const u = TAU * j / KNEE, n = [0, 1, 2].map(e => X[e] * cos(u) + Y[e] * sin(u)); put([0, 1, 2].map(e => p[e] + n[e] * r), n, [5 + t, cos(u), sin(u)], on, 5, d); } }
  return V;
}

const HEAD = `#version 300 es
precision highp float; uniform vec4 uBox; uniform vec4 uCast;
`, VERT = `${HEAD}layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aR; layout(location=3) in vec2 aH; layout(location=4) in vec3 aD; uniform float uShell, uLong; out vec3 vN, vR, vD; out vec2 vH;
void main(){ float hair = aH.y < .5 ? 1. : aH.y > 4.5 ? .6 : 0., L = uLong * hair; vec3 P = aP + (aN * uShell * .8 + aD * uShell * uShell * .9) * L; vN = aN; vR = aR; vD = aD; vH = vec2(aH.x + aN.z * uShell * L, aH.y);
  vec2 q = uCast.w > 0. ? vec2(P.x + uCast.x * max(0., vH.x), P.y - (aP.z - aH.x * ${TALL}) + uCast.y * max(0., vH.x)) : vec2(P.x, P.y - P.z);
  gl_Position = vec4((q.x - uBox.x) / uBox.z * 2. - 1., 1. - (q.y - uBox.y) / uBox.w * 2., -(P.y + P.z - uBox.y) / 60., 1.); }`, FRAG = `${HEAD}in vec3 vN, vR, vD; in vec2 vH; uniform float uShell, uSnow, uWet; uniform vec3 uTint; out vec4 o;
const vec3 SUN = normalize(vec3(${-SUN[0]}, ${-SUN[1]}, 1.)), SEE = vec3(0., .7071, .7071);
float h1(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(h1(i), h1(i + vec3(1,0,0)), f.x), mix(h1(i + vec3(0,1,0)), h1(i + vec3(1,1,0)), f.x), f.y), mix(mix(h1(i + vec3(0,0,1)), h1(i + vec3(1,0,1)), f.x), mix(h1(i + vec3(0,1,1)), h1(i + vec3(1,1,1)), f.x), f.y), f.z); }
void main(){
  vec3 q = vec3(vR.x * 2.2 + 7., vR.y * 8.5 + 20., vR.z * 7.5 + 40.); float tuft = n3(q), fine = n3(q * vec3(1.6, 2.6, 2.6) + 9.), big = n3(vec3(vR.x * 1.1 + 3., vR.yz * 2.4 + 11.));
  if (vH.x < (tuft - .5) * .10) discard; if (uCast.w > 0.) { o = vec4(vec3(${(70 / 255).toFixed(3)}, ${(100 / 255).toFixed(3)}, ${(176 / 255).toFixed(3)}) * uCast.z, uCast.z); return; }
  float part = vH.y, body = step(part, .5), leg = step(4.5, part), t = uShell; if (t > 0. && (body + leg < .5 || mix(tuft, fine, .45) < .18 + t * .55)) discard;
  vec3 n = normalize(vN), d = normalize(vD); if (dot(n, SEE) < -.25) n = -n;

  float up = vR.z, head = body * (1. - smoothstep(.2, .9, vR.x)), pale = body * mix(smoothstep(-.42, -.86, up + (big - .5) * .26) * (1. - smoothstep(4.6, 5.6, vR.x)), smoothstep(.50, -.10, up - .40 * smoothstep(.0, -.7, vR.x) + (tuft - .5) * .14), head);
  vec3 dark = vec3(.072, .037, .019), warm = vec3(.186, .102, .055), light = mix(vec3(.300, .238, .190), vec3(.46, .385, .31), 1. - smoothstep(.6, 1.8, vR.x)), c = mix(warm, dark, smoothstep(-.35, .75, up + (tuft - .5) * .22)); c = mix(c, light, pale); if (leg > .5) c = mix(warm, dark, smoothstep(5.1, 5.9, vR.x) * .8); if (part > .5 && part < 1.5) c = warm * .8; if (part > 3.5 && part < 4.5) c = mix(dark, warm, .35);
  c *= uTint * mix(.80 + .24 * tuft + .16 * fine, .90 + .10 * fine, pale * .8) * (.72 + .56 * t); float ao = mix(.50, 1., smoothstep(-.1, 1.0, vH.x + n.z * .5)) * mix(.75, 1., t * .5 + .5);

  float white = uSnow * smoothstep(.60, .72, big * .55 + fine * .55 + .12 * up) * (body + leg) * step(.2, t + .21); c = mix(c, vec3(.80, .86, .95), white * .85);
  vec3 nn = normalize(n + (vec3(tuft, fine, big) - .5) * .26 * (body + leg)), hv = normalize(SUN + SEE); float k = clamp((dot(nn, SUN) + .22) / 1.22, 0., 1.), sky = n.z * .5 + .5;
  vec3 y = c * (vec3(3.05, 2.45, 1.72) * k * mix(ao, 1., .3) + vec3(.42, .55, .86) * max(0., .35 - n.z) * .9 + mix(vec3(.52, .54, .62), vec3(.50, .68, 1.02), sky) * mix(ao * ao, ao, .5) * 1.05);

  float s = dot(d, hv), g = pow(sqrt(max(0., 1. - s * s)) * clamp(dot(nn, hv), 0., 1.), 22.), nz = clamp(dot(n, SEE), 0., 1.), rim = pow(1. - nz, 2.6) * clamp(dot(n, SUN) + .5, 0., 1.); y += (vec3(1.5, 1.35, 1.1) * g * uWet * smoothstep(.25, .85, big * .7 + tuft * .35) * .9 + vec3(1.5, 1.15, .8) * rim * .16) * (body + leg * .5) * (1. - white) * ao;
  if (part > 1.5 && part < 3.5) { float gl = pow(clamp(dot(n, normalize(vec3(-.45, .05, .9))), 0., 1.), part < 2.5 ? 26. : 9.); y = vec3(.010, .007, .006) + vec3(part < 2.5 ? 2.6 : .30) * gl + vec3(.022, .026, .036) * max(0., n.z); }
  y = y / (1. + max(y.r, max(y.g, y.b)) * .16); o = vec4(sqrt(clamp(y, 0., 1.)), 1.); }`;

function open() {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 16; const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true }); if (!gl) return null;
  const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
  const at = {}, U = n => (n in at ? at[n] : (at[n] = gl.getUniformLocation(p, n))), V = new Float32Array(CORNERS * STEP), vb = [0, 1, 2, 3].map(() => { const a = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, V.byteLength, gl.DYNAMIC_DRAW); let o = 0; [[0, 3], [1, 3], [2, 3], [3, 2], [4, 3]].forEach(([i, n]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, STEP * 4, o); o += n * 4; }); return [a, b]; }), ib = gl.createBuffer(); for (const [a] of vb) { gl.bindVertexArray(a); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); } gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(FACES), gl.STATIC_DRAW); gl.bindVertexArray(null);
  return { canvas, gl, draw(O, dots) {
    const L = O.all.filter(o => !o.hid), lots = [], cells = []; if (!L.length) return cells;
    for (const o of L) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (let i = 0; i < N; i++) { const j = i * 3, x = o.P[j], g = o.P[j + 2] - o.over[i], z = max(0, o.over[i]), y = o.P[j + 1], r = (i === CHEST || i === HIPS ? 2.3 : i < 2 ? 1.9 : 1.2) * o.k; x0 = min(x0, x - r); x1 = max(x1, x + r); y0 = min(y0, y - g - z * TALL - r * 1.3); y1 = max(y1, y - g - z * TALL + r * 1.3); a0 = min(a0, x + SUN[0] * z - r * 1.4); a1 = max(a1, x + SUN[0] * z + r * 1.9); b0 = min(b0, y - g + SUN[1] * z - r * 1.4); b1 = max(b1, y - g + SUN[1] * z + r * 1.7); } let lot = { of: [o], b: [x0, y0, x1, y1], s: [a0, b0, a1, b1] }; for (let i = lots.length - 1; i >= 0; i--) { const q = lots[i]; if (q.b[0] < lot.b[2] && lot.b[0] < q.b[2] && q.b[1] < lot.b[3] && lot.b[1] < q.b[3]) { const u = (a, b) => [min(a[0], b[0]), min(a[1], b[1]), max(a[2], b[2]), max(a[3], b[3])]; lot = { of: [...q.of, ...lot.of], b: u(q.b, lot.b), s: u(q.s, lot.s) }; lots.splice(i, 1); } } lots.push(lot); }
    const D = min(dots * SHOW.fine, SHOW.most), low = D * 0.4;
    for (const q of lots) for (const [b, d, cast] of [[q.b, D, 0], [q.s, low, 1]]) { const w = ceil((b[2] - b[0]) * d), h = ceil((b[3] - b[1]) * d); cells.push({ q, cast, w, h, box: [b[0], b[1], w / d, h / d] }); }
    const W = min(4096, max(canvas.width, 512, ...cells.map(c => c.w + 2 * AIR))); let x = AIR, y = AIR, row = 0; for (const c of cells) { if (x + c.w + AIR > W) { x = AIR; y += row + AIR; row = 0; } c.x = x; c.y = y; x += c.w + AIR; row = max(row, c.h); } const H = y + row + AIR; if (canvas.width < W || canvas.height < H) { canvas.width = W; canvas.height = max(canvas.height, min(4096, H + 40)); }
    gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND); gl.useProgram(p);
    L.forEach(o => { gl.bindBuffer(gl.ARRAY_BUFFER, vb[o.i][1]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, skin(o, V)); });
    const shells = clamp(round(D * 0.35), 2, 6); for (const c of cells) { gl.viewport(c.x, canvas.height - c.y - c.h, c.w, c.h); gl.uniform4f(U('uBox'), ...c.box); gl.uniform4f(U('uCast'), SUN[0], SUN[1], 0.52, c.cast); for (const o of c.q.of) { gl.bindVertexArray(vb[o.i][0]); gl.uniform1f(U('uLong'), (o.id === 'tag' ? 0.17 : 0.11) * o.k); gl.uniform1f(U('uSnow'), o.snow || 0); gl.uniform1f(U('uWet'), o.id === 'tag' ? 0.16 : 0.34); gl.uniform3f(U('uTint'), ...o.q.tint); for (let s = 0; s <= (c.cast ? 0 : shells); s++) { gl.uniform1f(U('uShell'), s / shells); gl.drawElements(gl.TRIANGLES, FACES.length, gl.UNSIGNED_SHORT, 0); } } }
    return cells;
  } };
}

export const SHOW = { most: 20, fine: 2, any: false, off: false, it: null, cells: [], lost: 0, why: null };
resting(() => { const it = SHOW.it; SHOW.it = null; SHOW.cells = []; return it && it.gl; });
export function paint(O, dots) {
  SHOW.cells = []; if (SHOW.off || typeof document === 'undefined') return null; if (SHOW.it && SHOW.it.gl.isContextLost()) { SHOW.it = null; if (SHOW.lost++ > 2) SHOW.off = true; }
  if (!SHOW.it && !SHOW.off) try { SHOW.it = open(); if (!SHOW.it || (!SHOW.any && noChip(SHOW.it.gl))) { SHOW.it = null; SHOW.off = true; } } catch (e) { SHOW.it = null; SHOW.off = true; SHOW.why = String((e && e.message) || e); }
  if (!SHOW.it) return null; SHOW.cells = SHOW.it.draw(O, dots); return SHOW.cells;
}
const cell = (g, c, sx, sy, u) => { if (c.w > 0 && c.h > 0) g.drawImage(SHOW.it.canvas, c.x, c.y, c.w, c.h, sx(c.box[0]), sy(c.box[1]), c.box[2] * u, c.box[3] * u); };
export const shades = (g, sx, sy, u) => { for (const c of SHOW.cells) if (c.cast) cell(g, c, sx, sy, u); };
export const bodies = () => SHOW.cells.filter(c => !c.cast).map(c => ({ x: max(...c.q.of.map(o => o.x)), y: max(...c.q.of.map(o => o.y)), draw: (g, sx, sy, u) => cell(g, c, sx, sy, u) }));

const hash = n => { const v = sin(n * 127.1 + 311.7) * 43758.5453; return v - floor(v); }, wavy = (y, k) => 0.5 * hash(floor(y * 1.7) * 3.1 + k) + 0.5 * hash(y * 5.3 + k);
export function marks(g, O, top, bottom, sx, sy, u) {
  const a0 = g.globalAlpha, fill = (L, col, al) => { g.globalAlpha = a0 * al; g.fillStyle = col; g.beginPath(); L.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](sx(p[0]), sy(p[1]))); g.closePath(); g.fill(); }, ring = (a, b) => [...a, ...b.reverse()];
  const clod = (x, y, r, al = 1) => { g.globalAlpha = a0 * al * 0.5; g.fillStyle = '#93a7d8'; g.beginPath(); g.ellipse(sx(x + r * 0.8), sy(y + r * 0.6), r * 1.1 * u, r * 0.8 * u, 0.6, 0, TAU); g.fill(); g.globalAlpha = a0 * al; g.fillStyle = '#f6f0ea'; g.beginPath(); g.ellipse(sx(x), sy(y), r * u, r * 0.85 * u, x * 7, 0, TAU); g.fill(); };
  g.save(); g.lineCap = g.lineJoin = 'round';
  for (const M of O.marks) {
    if (M.foot) { const y = M.y - (M.g ??= O.ground(M.x, M.y)); if (y < top || y > bottom) continue; const c = cos(M.h), s = sin(M.h); for (const [f, e] of [[0.1 + 0.5 * hash(M.y), -0.8], [0.7 * hash(M.y + 3) - 0.2, 0.8], [-1.75 + 0.5 * hash(M.y + 5), -0.95], [-1.35 - 0.5 * hash(M.y + 7), 0.9]]) for (const [o, col, al, r] of [[0.10, '#ffffff', 0.6, 0.30], [0, '#7f96cb', 0.55, 0.27]]) { g.globalAlpha = a0 * al; g.fillStyle = col; g.beginPath(); g.ellipse(sx(M.x + s * f * M.k + c * e * 0.62 * M.k + o), sy(y + c * f * M.k - s * e * 0.62 * M.k + o), r * M.k * u, r * 1.35 * M.k * u, -M.h, 0, TAU); g.fill(); } continue; }
    const W = M.way; for (let i = (M.n || 0); i < W.length; i++) { const p = W[i], q = W[max(0, i - 1)], r = W[min(W.length - 1, i + 1)], dx = r[0] - q[0], dy = r[1] - q[1], l = hypot(dx, dy) || 1; p[4] = p[1] - O.ground(p[0], p[1]); p[5] = dy / l; p[6] = -dx / l; { const f = min(1, 1.7 / p[2]); p[7] = 1 + f * (0.68 * wavy(p[1], 1) - 0.34); p[8] = 1 + f * (0.68 * wavy(p[1], 7) - 0.34); } } M.n = max(0, W.length - 2);
    if (W.length < 2 || W.at(-1)[4] < top - 5 || W[0][4] > bottom + 5) continue;
    const n = W.length, live = O.all.some(o => o.mark === M), side = (e, k, o = 0, deep = 0) => W.map((p, i) => { const w = 0.40 * p[2] * p[e > 0 ? 7 : 8] * k * min(1, M.ridge ? 0.62 + 0.3 * i : 0.25 + 0.25 * i, M.ridge ? 0.5 + 0.3 * (n - 1 - i) : live ? 1 : 0.35 + 0.3 * (n - 1 - i)) * (M.ridge ? 0.80 + 0.42 * wavy(p[1] * 0.31, 21) : 1) * (deep ? 0.55 + 0.9 * wavy(p[1], 13) : 1); return [p[0] + e * p[5] * w + o, p[4] + e * p[6] * w * 0.9 + o * 0.7]; }), mid = W[n >> 1], lit = mid[5] * 1.15 + mid[6] * 0.8 >= 0 ? 1 : -1;
    if (M.ridge) {
      fill(ring(side(1, 2.0, 0.85), side(-1, 1.5, 0.85)), '#8ea2d3', 0.40); fill(ring(side(1, 2.1), side(-1, 2.1)), '#e9e5e8', 1); fill(ring(side(-lit, 2.0), side(-lit, 0.45, 0, 1)), '#f8f1ea', 1); fill(ring(side(lit, 2.12), side(lit, 0.75, 0, 1)), '#c2cde9', 0.85); fill(ring(side(lit, 2.12), side(lit, 1.45, 0, 1)), '#a7b7df', 0.7);
      g.strokeStyle = '#8b9dcd'; for (let i = 1; i < n; i++) { const p = W[i], q = W[i - 1], h = hash(p[1] * 3.3), e = (hash(p[1] * 8.1) - 0.5) * 0.9, f = (hash(q[1] * 8.1) - 0.5) * 0.9; if (p[4] < top || p[4] > bottom) continue; if (h > 0.55) { g.globalAlpha = a0 * (0.75 * h - 0.2); g.lineWidth = (0.06 + 0.30 * (h - 0.55)) * u; g.beginPath(); g.moveTo(sx(q[0] + f * q[5]), sy(q[4] + f * q[6])); g.quadraticCurveTo(sx(p[0] + f * p[5]), sy((q[4] + p[4]) / 2), sx(p[0] + e * p[5]), sy(p[4] + e * p[6])); g.stroke(); } if (h < 0.55) clod(p[0] + (hash(p[1] * 4.7) < 0.5 ? -1 : 1) * (0.5 + 3.4 * h), p[4] + 0.3, 0.14 + 0.62 * hash(p[1] * 6.1) * (0.7 - h)); }
      continue;
    }
    const lip = (e, d) => { const S = side(e, 1); return S.map((q, i) => { const p = W[i], l = hypot(q[0] - p[0], q[1] - p[4]) || 1, m = max(-0.2, (l - d * (0.7 + 0.6 * wavy(p[1], 13))) / l); return [p[0] + (q[0] - p[0]) * m, p[4] + (q[1] - p[4]) * m]; }); };
    fill(ring(lip(lit, -0.42), lip(lit, 0.05)), '#fffaf4', 0.55); fill(ring(side(1, 1), side(-1, 1)), '#d6dcec', 0.55); fill(ring(lip(-lit, -0.05), lip(-lit, 0.62)), '#aebce0', 0.45); fill(ring(lip(-lit, -0.03), lip(-lit, 0.26)), '#8fa2d2', 0.5); fill(ring(lip(lit, 0), lip(lit, 0.30)), '#fdf6ee', 0.65);
    for (let i = 1; i < n; i++) { const p = W[i], h = hash(p[1] * 7.7), h2 = hash(p[1] * 9.1 + 2); if (h > 0.34 || p[4] < top || p[4] > bottom) continue; const e = h2 < 0.5 ? 1 : -1, w = p[2] * (0.42 + 2.4 * h * h2 + 0.5 * h); clod(p[0] + e * p[5] * w, p[4] + e * p[6] * w, 0.07 + 0.55 * h * h2 + 0.06 * h2, 0.9); }
    if (!live) { const p = W.at(-1); for (let j = 0; j < 5; j++) clod(p[0] + (hash(p[1] + j) - 0.5) * p[2] * 0.9, p[4] + 0.5 + hash(p[1] * 3 + j) * 0.9, 0.12 + 0.2 * hash(p[1] * 7 + j), 0.95); }
  }
  for (const o of O.all) if (o.mode === 'under' && o.plan) { const y = o.y - O.ground(o.x, o.y), k = o.k, b = 0.12 * sin(O.t * 40 + o.i), blob = (R, rx, ry, salt, ox, oy) => Array.from({ length: 18 }, (_, j) => { const a = TAU * j / 18, q = R * (0.86 + 0.28 * hash(j * 1.7 + salt + floor(O.t * 9) * 0.37)); return [o.x + cos(a) * q * rx + ox, y - 0.4 + sin(a) * q * ry + oy]; }); if (y < top - 4 || y > bottom + 4) continue; fill(blob(1.75 * k, 1.05, 1.15, 1, 1.15, 0.85), '#8ea2d3', 0.45); fill(blob(1.8 * k, 1, 1.25 + b, 2, 0, 0), '#c2cde9', 1); fill(blob(1.6 * k, 0.95, 1.15 + b, 3, -0.25, -0.25), '#e9e5e8', 1); fill(blob(1.15 * k, 0.9, 1.05 + b, 4, -0.5, -0.55), '#f9f2eb', 1); for (let j = 0; j < 7; j++) { const a = 0.9 * j + floor(O.t * 12) * 2.1 + o.i, d = (1.0 + 1.1 * hash(j + floor(O.t * 12))) * k; clod(o.x + cos(a) * d, y - 0.2 + sin(a) * d, 0.14 + 0.28 * hash(j * 3 + floor(O.t * 12))); } }
  for (const h of O.holes) {
    const y = h.y - (h.g ??= O.ground(h.x, h.y)); if (y < top - 4 || y > bottom + 4) continue; const den = h.at < 0, r = h.r * (den ? 1 : clamp((O.t - h.at) / 0.10, 0, 1)), c = cos(h.h), s = sin(h.h), blob = (R, rough, salt, ox = 0, oy = 0, long = 1.3) => Array.from({ length: 30 }, (_, j) => { const a = TAU * j / 30, q = R * (1 + rough * (sin(a * 2 + salt + h.x * 3) * 0.4 + sin(a * 3 + salt * 2.3 + h.y * 5) * 0.4 + (hash(j + salt * 9 + h.y) - 0.5) * 1.3)), l = sin(a) * q * long + oy, w = cos(a) * q + ox; return [h.x + s * l + c * w, y + (c * l - s * w) * 0.84]; });
    fill(blob(r * 1.35, 0.26, 1, 0.42 * r, 0.42 * r), '#a3b5de', 0.5); fill(blob(r * 1.22, 0.16, 2, 0.20 * r, 0.16 * r), '#f8f1ea', 0.96); fill(blob(r * 1.02, 0.13, 3, 0.02 * r, 0.05 * r), '#d3d9ea', 0.95); fill(blob(r * 0.90, 0.11, 4), den ? '#4d608f' : '#7f95c9', 1); fill(blob(r * 0.66, 0.11, 5, -0.12 * r, 0.10 * r, 1.15), den ? '#26324f' : '#4f679f', 0.95); fill(blob(r * 0.44, 0.12, 6, -0.18 * r, 0.16 * r, 1.05), den ? '#141b2e' : '#34487a', 0.9);
    for (let j = 0; j < 9; j++) { const q = hash(h.y + j * 3.7), a = -0.4 + 2.6 * hash(h.x + j * 1.9), d = r * (1.35 + 1.5 * q * q); clod(h.x + cos(a) * d, y + sin(a) * d * 0.84, (0.12 + 0.24 * (1 - q)) * (h.r / 1.4) * min(1, r)); }
  }
  g.restore(); g.globalAlpha = a0;
}
