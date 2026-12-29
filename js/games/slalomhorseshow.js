import { noChip, pictures } from './slalomheadshow.js';
import { BONES, REST, RUN, FLAT, TALL } from './slalomhorsebody.js';
import { resting } from './slalomrest.js';

const FEET = new Set(['lho', 'rho', 'lft', 'rft'].map(b => BONES.indexOf(b)));
const AIR = 3;
export const SUN = [1.5, 0.42];
export const SHOW = { fine: 1, off: false, any: false, why: null };
export const COATS = [
  { coat: [0.150, 0.052, 0.021], low: [0.014, 0.011, 0.012], hair: [[0.012, 0.010, 0.011], [0.040, 0.022, 0.016]], socks: [0, 0, 0.17, 0], blaze: [0.030, 0.12, 0.34], nose: 0.9, big: 1.05 },
  { coat: [0.245, 0.078, 0.025], low: [0.19, 0.058, 0.022], hair: [[0.22, 0.095, 0.035], [0.46, 0.24, 0.10]], socks: [0.19, 0.24, 0.26, 0.21], blaze: [0.036, 0.06, 0.95], nose: 0.35, big: 1.0 },
  { coat: [0.42, 0.24, 0.098], low: [0.38, 0.23, 0.11], hair: [[0.50, 0.40, 0.26], [0.74, 0.66, 0.50]], socks: [0, 0.15, 0.2, 0], blaze: [0.020, 0.10, 0.70], nose: 0.6, big: 0.95 },
];
export const FOAL_COAT = { coat: [0.315, 0.128, 0.050], low: [0.40, 0.235, 0.135], hair: [[0.26, 0.13, 0.06], [0.52, 0.31, 0.16]], socks: [0, 0.13, 0.20, 0.17], blaze: [0.027, 0.06, 0.62], nose: 0.3, big: 1.0 };

export const YOUNG_COAT = { coat: [0.225, 0.066, 0.022], low: [0.125, 0.036, 0.016], hair: [[0.13, 0.045, 0.020], [0.40, 0.19, 0.08]], socks: [0, 0.14, 0.22, 0.18], blaze: [0.027, 0.06, 0.62], nose: 0.5, big: 1.0 };
export const coatAt = k => { const A = FOAL_COAT, B = YOUNG_COAT, m = (a, b) => (Array.isArray(a) ? a.map((v, i) => m(v, b[i])) : a + (b - a) * k); return Object.fromEntries(Object.keys(A).map(n => [n, m(A[n], B[n])])); };

export const HEAD = `#version 300 es
precision highp float; precision highp int;
`, SKIN = `uniform vec4 uB[96]; uniform vec4 uBox, uCast;
mat3x4 bones(vec4 I, vec4 W){ mat3x4 m = mat3x4(0.); for (int i = 0; i < 4; i++) { int k = int(I[i] + .5) * 3; m[0] += uB[k] * W[i]; m[1] += uB[k + 1] * W[i]; m[2] += uB[k + 2] * W[i]; } return m; }
vec4 seen(vec3 p){ float d = -(p.y + p.z) * .2; if (uCast.w > 0.) { p.xy += uCast.xy * max(0., p.z + uCast.z); p.z = 0.; d = 0.; } return vec4((p.x - uBox.x) / uBox.z * 2. - 1., 1. - (p.y * ${FLAT} - p.z - uBox.y) / uBox.w * 2., d, 1.); }
`, LIGHT = `const vec3 SUN = normalize(vec3(${-SUN[0]}, ${-SUN[1]}, 1.)), SEE = vec3(0., .7071, .7071); uniform vec4 uCast; uniform float uSoft; out vec4 o;
vec3 light(vec3 n, float ao, float wrap){ float up = n.z * .5 + .5, k = clamp((dot(n, SUN) + wrap) / (1. + wrap), 0., 1.), g = clamp((dot(n, normalize(vec3(-.3, .1, 1.))) + .75) / 1.75, 0., 1.);
  vec3 day = vec3(2.55, 2.18, 1.72) * k * mix(ao, 1., .25) + mix(vec3(.72, .78, .92), vec3(.50, .70, 1.12), up) * mix(ao * ao, ao, .5) * 1.02, cloud = (vec3(1.42, 1.44, 1.50) * g * g + vec3(.50, .51, .55)) * mix(ao * ao, ao, .4); return mix(day, cloud, uSoft); }
vec4 done(vec3 c, float a){ c = c / (1. + max(c.r, max(c.g, c.b)) * .16); return vec4(sqrt(clamp(c, 0., 1.)) * a, a); }
`;
const COAT = `${HEAD}layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 aC; layout(location=3) in vec4 aI; layout(location=4) in vec4 aW;
${SKIN}uniform float uStout; out vec3 vN, vB, vM; out vec4 vC;
void main(){ mat3x4 m = bones(aI, aW); vec3 b = aP * 2., g = b * ${TALL}; float trunk = smoothstep(.5, .62, b.y) * smoothstep(.55, .3, abs(b.x)); g += aN * uStout * trunk; vN = normalize(vec4(aN, 0.) * m); vB = b; vM = aN; vC = aC; gl_Position = seen(vec4(g, 1.) * m); }`;
const LIT = `${HEAD}in vec3 vN, vB, vM; in vec4 vC; uniform vec3 uCoat, uLow, uBlaze; uniform vec4 uSock; uniform float uNose, uDots, uWhite; ${LIGHT}
float h1(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(h1(i), h1(i + vec3(1,0,0)), f.x), mix(h1(i + vec3(0,1,0)), h1(i + vec3(1,1,0)), f.x), f.y), mix(mix(h1(i + vec3(0,0,1)), h1(i + vec3(1,0,1)), f.x), mix(h1(i + vec3(0,1,1)), h1(i + vec3(1,1,1)), f.x), f.y), f.z); }
void main(){
  if (uCast.w > 0.) { o = vec4(1.); return; }
  vec3 n = normalize(vN), b = vB; if (dot(n, SEE) < -.3) n = -n; float ao = vC.g * mix(.72, 1.06, vC.a), w1 = n3(b * 21.) - .5, w2 = n3(b * 7.) - .5;

  float leg = smoothstep(.46, .26, b.y + w1 * .05), sock = b.x > 0. ? (b.z > 0. ? uSock.x : uSock.y) : (b.z > 0. ? uSock.z : uSock.w), white = sock > 0. ? smoothstep(.012, -.012, b.y - sock + w1 * .05) : 0., hoof = smoothstep(.066, .056, b.y);
  vec2 q = b.xy - vec2(.7605, 1.018); float s = dot(q, vec2(.5746, -.8184)) / .344, front = dot(q, vec2(.8184, .5746)), head = step(.62, b.x) * step(.0, s + .25), side = abs(b.z);
  float bl = head * smoothstep(.0, .3, dot(normalize(vM.xy), vec2(.8184, .5746))) * smoothstep(uBlaze.x + .006, uBlaze.x - .004, side * (1. + .5 * s) + w1 * .014) * smoothstep(uBlaze.y - .05, uBlaze.y + .03, s + w1 * .08) * smoothstep(uBlaze.z + .06, uBlaze.z - .03, s + w1 * .08);
  float muzzle = head * smoothstep(.74, .96, s + w1 * .06), nostril = head * smoothstep(.030, .014, length(vec3(q - vec2(.1935, -.222), (side - .043) * .8)));
  vec3 c = uCoat * (.74 + .42 * vC.r + .26 * w2 + .16 * w1) * mix(.62, 1.38, vC.a); c *= mix(1.14, .78, smoothstep(.55, .95, b.y)) ; c = mix(c, uLow, leg); c = mix(c, vec3(.030, .024, .024), muzzle * uNose * .85); c = mix(c, vec3(.66, .63, .58), max(white, bl)); c = mix(c, mix(vec3(.045, .036, .031), vec3(.17, .135, .10), white), hoof); c *= 1. - .85 * nostril;
  float inner = smoothstep(1.045, 1.075, b.y) * step(.7, b.x) * smoothstep(-.1, .6, dot(normalize(vM), normalize(vec3(.75, -.1, sign(b.z) * .25)))); c *= 1. - .55 * inner;
  float fell = uWhite * smoothstep(.62, .92, n.z + w1 * .5 + w2 * .3) * smoothstep(.5, .66, b.y) * step(b.x, .74); c = mix(c, vec3(.74, .77, .82), fell);
  vec3 hv = normalize(SUN + SEE); float nz = clamp(dot(n, SEE), 0., 1.), gloss = pow(clamp(dot(n, hv), 0., 1.), 26.) * .20 + pow(clamp(dot(n, hv), 0., 1.), 7.) * .055, rim = pow(1. - nz, 3.) * clamp(dot(n, SUN) + .45, 0., 1.);
  vec3 y = c * light(n, ao, .16) + vec3(1.5, 1.32, 1.05) * (gloss * smoothstep(-.05, .25, dot(n, SUN)) * (1. - .6 * white) + rim * .5 * ao * ao) * ao * (1. - .82 * uSoft) + vec3(.42, .60, .95) * pow(1. - nz, 4.) * .2 * ao * ao;
  if (vC.b > .5) { float up = clamp(dot(n, normalize(vec3(-.45, .1, .9))), 0., 1.); y = vec3(.018, .010, .008) + vec3(2.4) * pow(up, 40.) + vec3(.10, .15, .24) * pow(clamp(n.z, 0., 1.), 3.); }
  o = done(y, 1.); }`;
export const HAIR = `${HEAD}layout(location=0) in vec3 aP; layout(location=1) in vec3 aD; layout(location=2) in vec4 aL; layout(location=3) in vec4 aI; layout(location=4) in vec4 aW; layout(location=5) in vec2 aR;
${SKIN}uniform vec3 uLag[32], uBack; uniform float uTime, uWind, uThick, uShort; out vec3 vT; out vec4 vH; out float vO;
void main(){ mat3x4 m = bones(aI, aW); vec3 R = vec4(aP, 1.) * m, D = vec4(aD.xy, aD.z * (1. - .55 * uWind), 0.) * m, g = vec3(0.); for (int i = 0; i < 4; i++) g += uLag[int(aI[i] + .5)] * aW[i]; float t = aL.y, L = aL.x * (1. - .62 * uShort), r = aR.x, wave = sin(uTime * (9. + 5. * r) + r * 40. - t * 3.5) * uWind; vec3 T = D;
  if (L > 0.) { vec3 f = vec3(0., 0., -1. + 1.1 * uShort) + g * 1.5 + uBack * uWind * (1.5 + .5 * r) + vec3(0., 0., 1.) * wave * .35 + D * .22; float l = length(f); f *= min(1., 1.25 / l); R += L * (D * (t - .42 * t * t) + f * t * t * .74); T = D * (1. - .84 * t) + f * t * 1.48; }
  else R += (g * .22 + uBack * wave * .05 + vec3(1., 0., 0.) * wave * .035) * t * t;
  T = normalize(T + vec3(1e-4)); vec3 w = normalize(cross(T, vec3(0., .7071, .7071)) + vec3(1e-4)); R += w * aL.z * uThick; vT = T; vH = vec4(t, sign(aL.z), r, aR.y); vO = aL.w; gl_Position = seen(R); if (uCast.w <= 0.) gl_Position.z -= .004; }`;
const LOCK = `${HEAD}in vec3 vT; in vec4 vH; in float vO; uniform vec3 uRoot, uTip; ${LIGHT}
void main(){ float t = vH.x, v = vH.y, r = vH.z, s = sin(v * 5. + r * 50.) * .5 + sin(v * 11. + r * 90.) * .3; float a = clamp((1. - abs(v) * mix(.75, 1.25, t) - smoothstep(.72, 1., t + s * .12) * .9) * 4. + .2, 0., 1.); if (a < .12) discard; if (uCast.w > 0.) { o = vec4(1.); return; }
  vec3 T = normalize(vT); float l = dot(T, SUN), d = sqrt(max(0., 1. - l * l)), hl = dot(T, normalize(SUN + SEE)), sp = pow(sqrt(max(0., 1. - hl * hl)), 40.); vec3 c = mix(uRoot, uTip, clamp(t * .75 + (r - .5) * .5 + s * .10, 0., 1.));
  float ao = mix(.45, 1., smoothstep(0., .35, t)) * vO; vec3 day = vec3(2.3, 1.98, 1.56) * (.25 + .75 * d * d) * (.45 + .55 * vO) + vec3(.62, .74, 1.02), cloud = vec3(1.5, 1.52, 1.58) * (.6 + .4 * d); o = done(c * (.82 + .30 * s) * mix(day, cloud, uSoft) * ao + vec3(1.4, 1.25, 1.) * sp * .16 * ao * (1. - .8 * uSoft), a); }`;

const h1 = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }, mix = (a, b, t) => a + (b - a) * t;
function locks() {
  const I = Object.fromEntries(BONES.map((b, i) => [b, i])), V = [], T = [], S = TALL; let n = 0;
  const lock = (pts, wide, r, shade) => { const at = n; pts.forEach((q, i) => { for (const e of [-1, 1]) V.push(...q.p, ...q.d, q.long, q.t, e * wide * (i ? 1 : 0.7), shade, ...q.i, ...q.w, r, i); n += 2; if (i) { const a = at + i * 2 - 2; T.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }); };
  const crest = [[0.36, 0.955, 'chest', 'neck'], [0.47, 1.0, 'neck', 'neck'], [0.59, 1.055, 'neck', 'neck2'], [0.69, 1.09, 'neck2', 'neck2'], [0.775, 1.098, 'neck2', 'head']];
  for (let k = 0; k < 190; k++) {
    const q = k / 190 * 3.999, i = Math.floor(q), e = q - i, a = crest[i], b = crest[i + 1], r = h1(k + 1), side = h1(k + 9) < 0.86 ? 1 : -1, W = [0, 0], J = [I[a[2]], I[b[2]]]; W[1] = e; W[0] = 1 - e; if (J[0] === J[1]) { W[0] = 1; W[1] = 0; }
    const root = [mix(a[0], b[0], e) * S, (mix(a[1], b[1], e) - 0.012) * S, (h1(k + 3) - 0.5) * 0.02 * S], out = [-0.25 + 0.3 * (r - 0.5), 0.52, side * (0.72 + 0.35 * h1(k + 5))], long = mix(0.30, 0.44, h1(k + 7)) * (0.7 + 0.5 * Math.sin((k / 190 * 0.8 + 0.12) * Math.PI));
    lock([0, 0.17, 0.36, 0.56, 0.78, 1].map(t => ({ p: root, d: out, long, t, i: [...J, 0, 0], w: [...W, 0, 0] })), 0.010 + 0.010 * r, r, 0.7 + 0.3 * h1(k + 13));
  }
  for (let k = 0; k < 16; k++) { const r = h1(k + 201), z = (k / 15 - 0.5) * 0.062; lock([0, 0.2, 0.4, 0.6, 0.8, 1].map(t => ({ p: [0.785 * S, 1.088 * S, z * S * 0.6], d: [0.72, 0.42, z * 7], long: mix(0.2, 0.3, r), t, i: [I.head, 0, 0, 0], w: [1, 0, 0, 0] })), 0.013, r, 0.95); }
  const chain = [9, 10, 11, 12, 13].map(i => REST[i]); chain.push(REST[13].map((v, e) => v + RUN[13][e])); chain.push(chain[5].map((v, e) => v + RUN[13][e] * 0.9));
  for (let k = 0; k < 92; k++) {
    const r = h1(k + 301), a = h1(k + 307) * Math.PI * 2, o = Math.sqrt(h1(k + 311)), start = 0.9 * h1(k + 317) ** 1.5, len = mix(4.4, 6, h1(k + 331)), pts = [];
    for (let j = 0; j < 9; j++) { const t = j / 8, q = Math.min(5.999, start + (len - start) * t), i = Math.floor(q), e = q - i, c = chain[i], d = chain[i + 1], wide = (0.018 + 0.066 * Math.sin(Math.min(1, q / 3.4) * Math.PI / 2) * (1 - 0.35 * t)) * o * S; const b = Math.min(4, i), f = i < 5 ? e : 1, b2 = Math.min(4, b + 1), w2 = i < 4 ? Math.max(0, f - 0.5) : 0, b0 = Math.max(0, b - 1), w0 = i > 0 && i < 5 ? Math.max(0, 0.5 - f) : 0;
      pts.push({ p: [mix(c[0], d[0], e) + Math.cos(a) * wide * 0.8, mix(c[1], d[1], e), Math.sin(a) * wide], d: d.map((v, n1) => v - c[n1]), long: 0, t, i: [9 + b, 9 + b2, 9 + b0, 0], w: [1 - w2 - w0, w2, w0, 0] }); }
    lock(pts, 0.018 + 0.013 * r, r, 0.55 + 0.45 * o);
  }
  return { V: new Float32Array(V), T: new Uint16Array(T), n };
}
export function shapeOf(buf) {
  const [nv, nt] = new Uint32Array(buf, 0, 2), b = new Uint8Array(buf); let at = 8;
  const two = n => { const a = new Uint16Array(n); for (let i = 0; i < n; i++) a[i] = b[at + i] | b[at + n + i] << 8; at += n * 2; return a; }, rows = (a, n, A) => { const o = new A(nv * n); for (let e = 0; e < n; e++) for (let i = 0, v = 0; i < nv; i++) { v += a[e * nv + i]; o[i * n + e] = v; } return o; }, bytes = n => { const a = b.subarray(at, at + nv * n); at += nv * n; return a; }, flip = (a, n) => { const o = new Uint8Array(nv * n); for (let e = 0; e < n; e++) for (let i = 0; i < nv; i++) o[i * n + e] = a[e * nv + i]; return o; };
  const p = rows(two(nv * 3), 3, Int16Array), t = two(nt * 3); for (let i = 0, top = 0; i < t.length; i++) { t[i] = top - t[i]; if (t[i] === top) top++; }
  return { nv, nt, p, t, n: rows(bytes(3), 3, Int8Array), c: rows(bytes(4), 4, Uint8Array), i: flip(bytes(4), 4), w: flip(bytes(4), 4) };
}

export function openHorses(buf) {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 16;
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, powerPreference: 'high-performance' }); if (!gl) return null;
  const make = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p)); const at = {}; return [p, n => (n in at ? at[n] : (at[n] = gl.getUniformLocation(p, n)))]; };
  const coat = make(COAT, LIT), hair = make(HAIR, LOCK), A = shapeOf(buf), body = gl.createVertexArray(), mane = gl.createVertexArray();
  const put = (a, t = gl.ARRAY_BUFFER) => { gl.bindBuffer(t, gl.createBuffer()); gl.bufferData(t, a, gl.STATIC_DRAW); }, on = (i, n, type, norm, step = 0, from = 0) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, type, norm, step, from); };
  gl.bindVertexArray(body); put(A.p); on(0, 3, gl.SHORT, true); put(A.n); on(1, 3, gl.BYTE, true); put(A.c); on(2, 4, gl.UNSIGNED_BYTE, true); put(A.i); on(3, 4, gl.UNSIGNED_BYTE, false); put(A.w); on(4, 4, gl.UNSIGNED_BYTE, true); put(A.t, gl.ELEMENT_ARRAY_BUFFER);
  const L = locks(); gl.bindVertexArray(mane); put(L.V); let o = 0; for (const [i, n] of [[0, 3], [1, 3], [2, 4], [3, 4], [4, 4], [5, 2]]) { on(i, n, gl.FLOAT, false, 80, o); o += n * 4; } put(L.T, gl.ELEMENT_ARRAY_BUFFER);
  return { canvas, gl, lost: () => gl.isContextLost(),
    draw(herd, u, time, soft = 0) {
      const cells = [], lay = (list, W) => { let x = AIR, y = AIR, row = 0; for (const c of list) { if (x + c.w + AIR > W) { x = AIR; y += row + AIR; row = 0; } c.x = x; c.y = y; x += c.w + AIR; row = Math.max(row, c.h); } return y + row + AIR; };
      for (const w of herd) {
        const N = w.body.now, p = u * w.k * SHOW.fine, up = w.z || 0, low = p * 0.5; let x0 = 9, x1 = -9, y0 = 9, y1 = -9, gx0 = 9, gx1 = -9, gy0 = 9, gy1 = -9;
        for (let i = 0; i < 32; i++) { const x = N[i * 3], y = N[i * 3 + 1], z = N[i * 3 + 2], e = i > 8 && i < 14 ? 0.34 : i < 5 ? 0.46 : i < 9 ? 0.36 : FEET.has(i) ? 0.36 : 0.26; x0 = Math.min(x0, x - e); x1 = Math.max(x1, x + e); y0 = Math.min(y0, y * FLAT - z - e); y1 = Math.max(y1, y * FLAT - z + e); const X = x + SUN[0] * Math.max(0, z + up), Y = y + SUN[1] * Math.max(0, z + up), g = FEET.has(i) ? 0.62 : e * 1.25; gx0 = Math.min(gx0, X - g); gx1 = Math.max(gx1, X + g); gy0 = Math.min(gy0, Y * FLAT - g); gy1 = Math.max(gy1, Y * FLAT + g); }
        const c = { w: Math.ceil((x1 - x0) * p), h: Math.ceil((y1 - y0) * p) }, d = { w: Math.ceil((gx1 - gx0) * low), h: Math.ceil((gy1 - gy0) * low) }; c.box = [x0, y0, c.w / p, c.h / p]; d.box = [gx0, gy0, d.w / low, d.h / low]; cells.push(c, d);
      }
      const W = Math.min(2048, Math.max(canvas.width, 512, ...cells.map(c => c.w + 2 * AIR))), H = lay(cells, W); if (canvas.width < W || canvas.height < H) { canvas.width = W; canvas.height = Math.max(canvas.height, Math.min(2048, H + 40)); }
      gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.depthMask(true); gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND);
      const set = ([p, U], w, c, cast) => { gl.useProgram(p); gl.uniform4fv(U('uB'), w.body.M); gl.uniform4f(U('uBox'), ...c.box); gl.uniform4f(U('uCast'), ...SUN, w.z || 0, cast); gl.uniform1f(U('uSoft'), w.soft ?? soft); gl.viewport(c.x, canvas.height - c.y - c.h, c.w, c.h); };
      herd.forEach((w, i) => {
        const K = w.coat, p = u * w.k * SHOW.fine; for (const cast of [1, 0]) {
          const c = cells[i * 2 + cast]; if (!cast) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); set(coat, w, c, cast); let U = coat[1]; gl.uniform1f(U('uStout'), w.stout || 0); gl.uniform3f(U('uCoat'), ...K.coat); gl.uniform3f(U('uLow'), ...K.low); gl.uniform4f(U('uSock'), ...K.socks); gl.uniform3f(U('uBlaze'), ...K.blaze); gl.uniform1f(U('uNose'), K.nose); gl.uniform1f(U('uDots'), p); gl.uniform1f(U('uWhite'), w.white || 0); gl.bindVertexArray(body); gl.drawElements(gl.TRIANGLES, A.nt * 3, gl.UNSIGNED_SHORT, 0);
          set(hair, w, c, cast); U = hair[1]; gl.uniform3fv(U('uLag'), w.body.lag); const a = w.body.a, v = w.body.v; gl.uniform3f(U('uBack'), -Math.sin(a), -Math.cos(a), 0.12); gl.uniform1f(U('uTime'), time); gl.uniform1f(U('uWind'), Math.min(1, 0.05 + v / 10)); gl.uniform1f(U('uShort'), w.body.built.short); gl.uniform1f(U('uThick'), Math.max(1, 1.5 / (0.02 * p) * 0.55)); gl.uniform3f(U('uRoot'), ...K.hair[0]); gl.uniform3f(U('uTip'), ...K.hair[1]); gl.bindVertexArray(mane); gl.drawElements(gl.TRIANGLES, L.T.length, gl.UNSIGNED_SHORT, 0); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
        } });
      return herd.map((w, i) => { const [a, b] = cells.slice(i * 2, i * 2 + 2); return { it: [a.x, a.y, a.w, a.h], box: a.box, dark: [b.x, b.y, b.w, b.h], floor: b.box }; });
    } };
}

let ONE = null, lost = 0, own = 60; const alone = pictures(), along = pictures();
resting(() => { const it = ONE; ONE = null; return it && it.gl; });
export function theHorses(buf) {
  if (SHOW.off || typeof document === 'undefined') return null;
  if (ONE && ONE.lost()) { ONE = null; if (lost++ > 2) SHOW.off = true; }
  if (!ONE && buf && !SHOW.off) try { ONE = openHorses(buf); if (!ONE) SHOW.off = true; else if (!SHOW.any && noChip(ONE.gl)) { ONE = null; SHOW.off = true; } } catch (e) { ONE = null; SHOW.off = true; SHOW.why = String(e && e.message || e); }
  return ONE;
}
export function ease(q, r, own) {
  if (!(r > 0) || r >= Math.min(40, own * 0.8)) return;
  if (q.fine > 0.55) q.fine -= 0.15; else if (r < Math.min(24, own * 0.6)) q.off = true;
}
export const pace = (now, some = true) => { if (!some) own = alone(now) || own; else { const r = along(now); if (ONE && !SHOW.any) ease(SHOW, r, own); } };
