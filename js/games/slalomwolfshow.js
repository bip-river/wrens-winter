import { noChip, pictures } from './slalomheadshow.js';
import { BONES, EYES, FLAT, stout } from './slalomwolfbody.js';
import { resting } from './slalomrest.js';

const SOFT = 4, ROOM = 0.32, AIR = 30;
export const SHOW = { starry: 1, shells: 14, least: 5, fine: 1, off: false, any: false, why: null };
export const COATS = [
  { dark: [0.05, 0.07, 0.17], light: [0.86, 0.93, 1.0], frost: 0.35, big: 1.06, night: [[0.02, 0.1, 0.55], [0.1, 0.5, 1.15]], star: [0.46, 0.78, 1.22], veil: [0.05, 0.7, 0.85] },
  { dark: [0.015, 0.02, 0.055], light: [0.24, 0.30, 0.50], frost: 0.7, big: 1.0, night: [[0.07, 0.05, 0.55], [0.34, 0.3, 1.12]], star: [0.66, 0.7, 1.26], veil: [0.62, 0.22, 0.95] },
  { dark: [0.40, 0.48, 0.70], light: [1.08, 1.1, 1.08], frost: 0.2, big: 0.97, night: [[0.1, 0.2, 0.62], [0.42, 0.7, 1.2]], star: [0.84, 0.98, 1.16], veil: [0.35, 0.75, 1.05] },
  { dark: [0.10, 0.06, 0.14], light: [0.92, 0.82, 0.92], frost: 0.3, big: 0.9, night: [[0.09, 0.05, 0.5], [0.46, 0.28, 1.05]], star: [0.8, 0.7, 1.22], veil: [0.8, 0.26, 0.8] },
  { dark: [0.03, 0.06, 0.13], light: [0.66, 0.84, 1.0], frost: 0.45, big: 1.02, night: [[0.01, 0.12, 0.45], [0.04, 0.58, 0.98]], star: [0.44, 0.94, 1.12], veil: [0.05, 0.95, 0.7] },
  { dark: [0.13, 0.16, 0.30], light: [1.0, 1.0, 1.06], frost: 0.25, big: 0.94, night: [[0.06, 0.1, 0.55], [0.3, 0.48, 1.1]], star: [0.9, 0.94, 1.1], veil: [0.6, 0.5, 0.95] },
  { dark: [0.025, 0.035, 0.09], light: [0.80, 0.90, 1.04], frost: 0.4, big: 1.1, night: [[0.01, 0.07, 0.55], [0.06, 0.36, 1.2]], star: [0.52, 0.76, 1.3], veil: [0.15, 0.45, 1.1] },
  { dark: [0.62, 0.72, 0.9], light: [1.25, 1.28, 1.26], frost: 0.1, big: 1.24, night: [[0.2, 0.42, 0.52], [0.6, 0.86, 0.94]], star: [0.95, 1.12, 1.12], veil: [0.35, 1.05, 0.85] },
];

const HEAD = `#version 300 es
precision highp float; precision highp int;
`, SKIN = `layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aL; layout(location=3) in float aT; layout(location=4) in vec4 aC; layout(location=5) in vec4 aI; layout(location=6) in vec4 aW; layout(location=7) in vec3 aQ;
uniform vec4 uB[96]; uniform vec4 uBox; uniform float uUp;
mat3x4 bones(){ mat3x4 m = mat3x4(0.); for (int i = 0; i < 4; i++) { int k = int(aI[i] + .5) * 3; m[0] += uB[k] * aW[i]; m[1] += uB[k + 1] * aW[i]; m[2] += uB[k + 2] * aW[i]; } return m; }
vec4 seen(vec3 p){ p.z *= uUp; return vec4((p.x - uBox.x) / uBox.z * 2. - 1., 1. - (p.y * ${FLAT} - p.z - uBox.y) / uBox.w * 2., -(p.y + p.z) * .2, 1.); }
`;
const COAT = `${HEAD}${SKIN}uniform vec3 uLag[32]; uniform float uShell, uTime, uWind; out vec3 vP, vN, vB, vD, vK; out vec4 vC; out float vL;
void main(){ mat3x4 m = bones(); vec4 q = vec4(aP * 2., 1.); vec3 P = vec4(aQ, 1.) * m, N = normalize(vec4(aN, 0.) * m), D = normalize(vec4(aL, 0.) * m + vec3(1e-4)); float L = aT * .165, t = uShell;
  vec3 g = vec3(0.); for (int i = 0; i < 4; i++) g += uLag[int(aI[i] + .5)] * aW[i];
  vec3 b = vec3(0., 0., -.2) + g + D * uWind * (.16 + .16 * sin(P.x * 9. + P.y * 7. - uTime * 17.)); b -= N * min(0., dot(b, N)) * .9; float l = length(b); b *= min(1., 1.1 / max(l, 1e-3));
  vec3 d = N * (.60 * t - .27 * t * t) + D * (.26 * t + .52 * t * t) + b * t * t * .75; vP = P + d * L; vN = N; vD = normalize(N * .6 + D * (.3 + t) + b * t); vB = q.xyz; vK = normalize(aL + vec3(1e-4)); vC = aC; vL = L; gl_Position = seen(vP); }`;
const LIT = `${HEAD}in vec3 vP, vN, vB, vD, vK; in vec4 vC; in float vL; out vec4 o; uniform float uShell, uFrost, uDots, uForm, uHot, uNear; uniform vec3 uDark, uLight; uniform vec4 uTorch, uFire[2]; uniform float uUp, uStarry, uTime; uniform vec3 uNight, uDay, uStar, uVeil;
float h1(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(h1(i), h1(i + vec3(1,0,0)), f.x), mix(h1(i + vec3(0,1,0)), h1(i + vec3(1,1,0)), f.x), f.y), mix(mix(h1(i + vec3(0,0,1)), h1(i + vec3(1,0,1)), f.x), mix(h1(i + vec3(0,1,1)), h1(i + vec3(1,1,1)), f.x), f.y), f.z); }
float hair(vec3 p, out float r){ vec3 i = floor(p), f = fract(p) - .5; float h = h1(i + 7.); r = h1(i + 31.); return h * (1.2 - dot(f, f) * 1.1); }
vec3 lamp(vec4 l, vec3 n, vec3 hd, float ao, float edge){ if (l.w <= 0.) return vec3(0.); vec3 d = l.xyz - vP; float q = length(d); d /= q; float f = clamp((dot(n, d) + .25) / 1.25, 0., 1.), s = dot(hd, d), far = l.w / (1. + q * q * .16); return vec3(1., .43, .13) * (f * f * ao + edge * f * .8 + pow(max(0., 1. - s * s), 6.) * f * .35) * far; }
void main(){
  float t = uShell, long_ = smoothstep(.006, .03, vL); vec3 q = vB + 3.;

  vec3 k = normalize(vK), wv = sin(q.yzx * 58. + sin(q.zxy * 37.) * 1.7); q += wv * vL * .16 * t * (1. + t); vec3 qs = q - k * dot(q, k) * .86; float cl = n3(qs * 64. + wv * .2), c2 = n3(q * 13.), r, h = hair(q * uDots, r) * (.5 + .78 * cl + .14 * c2), edge0 = t * t * .55 + t * .45 + .05;
  float a = t > 0. ? clamp((h - edge0) * 5. + .5, 0., 1.) : 1.; a *= smoothstep(0., .12, uForm - .8 * h1(floor(q * 34.)) + .12); if (a < .1 || (t > 0. && length(vec3(vB.x - .5525, vB.y - .8617, abs(vB.z) - .0521)) < .0165)) discard;
  vec3 n = normalize(vN), hd = normalize(vD), see = vec3(0., .7071, .7071); see.z *= uUp; if (dot(n, see) < -.35) n = -n; vec3 nn = normalize(n + hd * .42 * t + (vec3(cl, c2, r) - .5) * mix(.15, .4, long_));
  float ao = vC.a * mix(.95, mix(mix(.55, .34, uNear), 1.08, t), long_), g = dot(vC.rgb, vec3(.34, .4, .26)), nose = smoothstep(.12, .05, g);

  vec3 b = vB; float side = abs(b.z), wob = (c2 - .5) * .09, head = smoothstep(.45, .52, b.x), tail = smoothstep(-.52, -.56, b.x), nape = smoothstep(.12, .46, b.x), under = smoothstep(.70 + .10 * nape, .50 + .14 * nape, b.y + wob) * (1. - head) * (1. - tail), saddle = smoothstep(.60 + .22 * nape, .76 + .16 * nape, b.y + wob + (n3(q * 5.) - .5) * .12) * (1. - head), tip = tail * smoothstep(.46, .38, b.y + wob * .5);
  float muzzle = head * smoothstep(.66, .72, b.x) * smoothstep(.862, .838, b.y - (b.x - .7) * -.32), cheek = head * smoothstep(.030, .062, side) * smoothstep(.88, .83, b.y + wob * .4), brow = head * exp(-pow(length(vec2(b.x - .546, side - .040)) / .013, 2.)), throat = head * smoothstep(.80, .76, b.y), legs = smoothstep(.42, .34, b.y) * (1. - tail);
  float m = smoothstep(.10, .62, g) * .30 + .26; m = mix(m, .92, max(under * .8, max(legs * .62 * (.62 + .38 * smoothstep(.04, .22, b.y)), max(muzzle * .85, max(cheek * .9, max(throat, brow * .8)))))); m *= 1. - .93 * saddle; m = mix(m, .05, max(tip, smoothstep(.07, .02, side) * head * smoothstep(.895, .935, b.y) * .75)); m = clamp(m + (r - .5) * .16 * long_, 0., 1.);
  vec3 c = mix(uDark, uLight, m * m * .5 + m * .4); c *= mix(1., mix(.86 + .28 * cl, .74 + .5 * r, long_ * .6), .35 + .65 * uNear) * (.84 + .32 * c2); c = mix(c, vec3(.74, .84, 1.), uFrost * .5 * uNear * smoothstep(.35, 1., t) * smoothstep(.55, .95, r) * long_ * (1. - m * .7)); c = mix(c, vec3(.012, .014, .025), nose); c *= c;
  float up = nn.z * .5 + .5, key = clamp((dot(nn, vec3(-.46, -.40, .79)) + .25) / 1.25, 0., 1.), nz = clamp(dot(n, see), 0., 1.), rim = pow(1. - nz, 2.3) * clamp(n.z * .8 + .5 - n.y * .4, 0., 1.);
  vec3 L = mix(vec3(.13, .19, .44), vec3(.42, .60, 1.25), up * up) * ao + vec3(.95, 1.2, 1.9) * key * key * mix(ao, 1., .3) * 1.05; vec3 s = c * L + vec3(.42, .62, 1.10) * rim * mix(.35, 1.1, t * long_ + (1. - long_) * .4) * (.35 + .65 * vC.a);
  vec3 w = lamp(uTorch, nn, hd, ao, rim) + lamp(uFire[0], nn, hd, ao, rim) + lamp(uFire[1], nn, hd, ao, rim); s += (c * 1.15 + .012) * w * 5.;
  if (uStarry > 0.) {


    vec3 fl = vB * vec3(3.4, 8., 6.) + vec3(uTime * .16, 0., uTime * .05); fl += (n3(vB * 5. + uTime * .08) - .5) * 2.2; float neb = n3(fl) * .62 + n3(fl * 2.3 + 5.) * .38, veil = smoothstep(.46, .78, n3(vB * vec3(3.1, 6.5, 3.1) + vec3(-uTime * .22, 4., 0.)));
    float off_ = 1. - nz, line_ = pow(off_, 3.) * (.45 + .55 * clamp(n.z + .7, 0., 1.)), soft = pow(off_, 1.4), face = max(head * max(cheek, max(throat, max(muzzle * .7, brow))), max(smoothstep(.13, .05, b.y) * .55 * (1. - tail), max(tip * .8, under * .35)));
    vec3 deep = mix(uNight, uDay, smoothstep(.30, .72, neb) * .85 + .15 * up) + uVeil * veil * .55, glow = uStar * uStar;
    vec3 y = deep * deep * (.30 + .75 * key + .35 * up) * mix(ao, 1., .5) + deep * .06 + glow * (face * (.26 + .42 * key) + soft * .14 * (1. + t) + line_ * 2.1) + (glow + .3) * t * t * t * long_ * step(.70, r) * (.10 + .24 * up * up);
    y += (uStar * .3 + vec3(.5, .22, .07)) * w * 1.3 * (.015 + line_);
    s = mix(s, y, uStarry);
  }
  s += vec3(.55, .75, 1.2) * uHot * (.12 + rim + .5 * smoothstep(.75, 1., t) * step(.7, r)); float eye = max(0., 1. - length(vec3(b.x - .5525, b.y - .8617, side - .0521)) / .0150); s = mix(s, vec3(.02, .012, .01), smoothstep(.0, .12, eye)); s += mix(vec3(2.6, 1.25, .12), vec3(2.4, 2.6, 2.9), uStarry) * smoothstep(.12, .42, eye) * uForm; s = s / (1. + max(s.r, max(s.g, s.b)) * .22); o = vec4(sqrt(clamp(s, 0., 1.)) * a, a); }`;
const SHADE = `${HEAD}${SKIN}uniform vec4 uFrom; out vec2 vG; void main(){ mat3x4 m = bones(); vec3 p = vec4(aQ, 1.) * m; if (uFrom.w > 0.) { float z = min(p.z + uFrom.w - 1., uFrom.z * .74); p.xy = uFrom.xy + (p.xy - uFrom.xy) * (uFrom.z / (uFrom.z - z)); } else p.xy += vec2(.10, .12) * (p.z + uFrom.y); p.z = 0.; vG = p.xy; gl_Position = seen(p); gl_Position.z = 0.; }`, DARK = `${HEAD}in vec2 vG; uniform float uDeep; out vec4 o; void main(){ float d = uDeep / (1. + max(0., dot(vG, vG) - .5) * .22); o = vec4(vec3(.012, .022, .085) * d, d); }`;

const SHARED = SHOW;
export function openWolves(buf, own = {}) {
  const SHOW = own.show || SHARED, CAST = own.cast || [0.10, 0.12], LITS = own.lit ? own.lit(LIT) : LIT;
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 16;
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, powerPreference: 'high-performance' }); if (!gl) return null;
  const make = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p)); const at = {}; return [p, n => (n in at ? at[n] : (at[n] = gl.getUniformLocation(p, n)))]; };
  const coat = make(COAT, LITS), shade = own.cast ? make(SHADE.replace('vec2(.10, .12)', `vec2(${CAST[0].toFixed(3)}, ${CAST[1].toFixed(3)})`), DARK.replace('float d = uDeep / (1. + max(0., dot(vG, vG) - .5) * .22); o = vec4(vec3(.012, .022, .085) * d, d);', 'o = vec4(1.);')) : make(SHADE, DARK), [nv, nt] = new Uint32Array(buf, 0, 2), vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  const V = { p: new Int16Array(buf, 8, nv * 3), n: new Int8Array(buf, 8 + nv * 6 + nt * 6, nv * 3) }, o0 = 8 + nv * 12 + nt * 6 + nv, bi = new Uint8Array(buf, o0 + nv * 4, nv * 4), bw = new Uint8Array(buf, o0 + nv * 8, nv * 4);
  let at = 8; const part = (bytes, t = gl.ARRAY_BUFFER) => { gl.bindBuffer(t, gl.createBuffer()); gl.bufferData(t, new Uint8Array(buf, at, bytes), gl.STATIC_DRAW); at += bytes; }, on = (i, n, type, norm) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, type, norm, 0, 0); };
  part(nv * 6); on(0, 3, gl.SHORT, true); part(nt * 6, gl.ELEMENT_ARRAY_BUFFER); part(nv * 3); on(1, 3, gl.BYTE, true); part(nv * 3); on(2, 3, gl.BYTE, true); part(nv); on(3, 1, gl.UNSIGNED_BYTE, true); part(nv * 4); on(4, 4, gl.UNSIGNED_BYTE, true); part(nv * 4); on(5, 4, gl.UNSIGNED_BYTE, false); part(nv * 4); on(6, 4, gl.UNSIGNED_BYTE, true);
  const held = i => [0, 1, 2, 3].map(e => [bi[i * 4 + e], bw[i * 4 + e] / 255]).filter(q => q[1] > 0.002), Q = new Float32Array(nv * 3); for (let i = 0; i < nv; i++) Q.set(stout([0, 1, 2].map(e => V.p[i * 3 + e] / 16384), held(i)), i * 3); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, Q, gl.STATIC_DRAW); on(7, 3, gl.FLOAT, false);
  const GL = [], spot = i => ({ q: [...Q.subarray(i * 3, i * 3 + 3)], p: [0, 1, 2].map(e => V.p[i * 3 + e] / 16384), n: [0, 1, 2].map(e => V.n[i * 3 + e] / 127), b: held(i) });
  { const far = new Float32Array(nv).fill(9); let i = 0; for (let n = 0; n < 17; n++) { const s = spot(i); if (n) GL.push(s); let best = -1, k = 0; for (let j = 0; j < nv; j++) { const d = Math.hypot(V.p[j * 3] / 16384 - s.p[0], (V.p[j * 3 + 1] / 16384 - s.p[1]) * 1.2, V.p[j * 3 + 2] / 16384 - s.p[2]); far[j] = Math.min(far[j], d); if (V.p[j * 3 + 1] / 16384 > 0.3 && V.n[j * 3 + 1] > -30 && V.p[j * 3] / 16384 < 0.5 && far[j] > best) { best = far[j]; k = j; } } i = k; } }
  const EY = EYES.map(e => ({ q: stout(e, [[5, 1]]), n: [0.55, 0.25, Math.sign(e[2]) * 0.8], b: [[5, 1]] }));
  const hang = (list, B) => list.map((q, n) => { const M = B.M, o = [0, 0, 0], m = [0, 0, 0]; for (const [i, w] of q.b) for (let e = 0; e < 3; e++) { const j = i * 12 + e * 4; o[e] += w * (M[j] * q.q[0] + M[j + 1] * q.q[1] + M[j + 2] * q.q[2] + M[j + 3]); m[e] += w * (M[j] * q.n[0] + M[j + 1] * q.n[1] + M[j + 2] * q.n[2]); } const l = Math.hypot(...m) || 1; return [o[0] + 0.03 * m[0] / l, o[1] + 0.03 * m[1] / l, o[2] + 0.03 * m[2] / l, (m[1] + m[2]) * 0.7071 / l, n]; });
  const air = [0, 1].map(() => document.createElement('canvas').getContext('2d'));
  const it = { canvas, gl, air: air.map((a, i) => [a.canvas, 1 / SOFT ** (i + 1)]), lost: () => gl.isContextLost(), glints: B => hang(GL, B), eyes: B => hang(EY, B),
    draw(wolves, u, time) {
      const deep = 1 - 0.8 * SHOW.starry, cast = 1 - SHOW.starry, cells = [], put = (list, W) => { let x = AIR, y = AIR, row = 0; for (const c of list) { if (!c.w || !c.h) { c.x = c.y = 0; continue; } if (x + c.w + AIR > W) { x = AIR; y += row + 2 * AIR; row = 0; } c.x = x; c.y = y; x += c.w + 2 * AIR; row = Math.max(row, c.h); } return y + row + AIR; };
      for (const w of wolves) {
        const N = w.body.now, p = u * w.k * SHOW.fine, up = w.z || 0; let v0 = 9, v1 = -9, x0 = 9, x1 = -9, y0 = 9, y1 = -9, gx0 = 9, gx1 = -9, gy0 = 9, gy1 = -9; const l = w.lamps[0], low = p * (own.cast ? 0.6 : 0.34);
        for (let i = 0; i < BONES.length; i++) { const x = N[i * 3], y = N[i * 3 + 1], z = N[i * 3 + 2], e = i > 4 && i < 9 ? 0.34 : i > 8 && i < 14 ? 0.17 : 0.2, o = e + ROOM * SHOW.starry; x0 = Math.min(x0, x - o); x1 = Math.max(x1, x + o); y0 = Math.min(y0, y * FLAT - z - o); y1 = Math.max(y1, y * FLAT - z + o); const g = (a, b) => { gx0 = Math.min(gx0, a - e); gx1 = Math.max(gx1, a + e); gy0 = Math.min(gy0, b * FLAT - e); gy1 = Math.max(gy1, b * FLAT + e); }; v0 = Math.min(v0, y * FLAT + z - e); v1 = Math.max(v1, y * FLAT + z + e); g(x + CAST[0] * (z + up), y + CAST[1] * (z + up)); if (cast > 0.02 && l && l[3] > 0.02) { const h = l[2] + up, q = h / (h - Math.min(z + up, h * 0.74)); g(l[0] + (x - l[0]) * q, l[1] + (y - l[1]) * q); } }
        const c = { w: Math.ceil((x1 - x0) * p), h: Math.ceil((y1 - y0) * p) }, d = { w: Math.min(400, Math.ceil((gx1 - gx0) * low)), h: Math.min(400, Math.ceil((gy1 - gy0) * low)) }; c.box = [x0, y0, c.w / p, c.h / p]; d.box = [gx0, gy0, gx1 - gx0, gy1 - gy0]; const m = w.ice ? { w: c.w, h: Math.ceil((v1 - v0) * p) } : { w: 0, h: 0 }; m.box = [x0, v0, m.w / p, m.h / p]; cells.push(c, d, m);
      }
      const W = Math.min(2048, Math.max(canvas.width, 512, ...cells.map(c => c.w + 2 * AIR), Math.min(2048, wolves.length * 300))), H = put(cells, W); if (canvas.width < W || canvas.height < H) { canvas.width = W; canvas.height = Math.max(canvas.height, Math.min(2048, H + 40)); }
      gl.bindVertexArray(vao); gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.depthMask(true); gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.CULL_FACE);
      const set = ([p, U], w, c) => { gl.useProgram(p); gl.uniform4fv(U('uB'), w.body.M); gl.uniform4f(U('uBox'), ...c.box); gl.uniform1f(U('uUp'), 1); gl.viewport(c.x, canvas.height - c.y - c.h, c.w, c.h); };
      gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE);
      wolves.forEach((w, i) => { const c = cells[i * 3 + 1], U = shade[1], l = w.lamps[0], high = w.z || 0; set(shade, w, c); gl.uniform4f(U('uFrom'), 0, high, 1, 0); gl.uniform1f(U('uDeep'), 0.62 * deep * w.form / (1 + high * 0.9)); gl.drawElements(gl.TRIANGLES, nt * 3, gl.UNSIGNED_SHORT, 0); if (cast > 0.02 && l && l[3] > 0.02) { gl.uniform4f(U('uFrom'), l[0], l[1], l[2] + high, 1 + high); gl.uniform1f(U('uDeep'), cast * Math.min(0.62, 1.5 * l[3] / (1 + (l[0] * l[0] + l[1] * l[1]) * 0.16)) * w.form / (1 + high * 0.4)); gl.drawElements(gl.TRIANGLES, nt * 3, gl.UNSIGNED_SHORT, 0); } });
      gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
      wolves.forEach((w, i) => {
        const K = w.coat, U = coat[1], p = u * w.k * SHOW.fine, full = Math.max(SHOW.least, Math.min(SHOW.shells - Math.max(0, wolves.length - 3), Math.round(p * 0.13))), L = j => w.lamps[j] || [0, 0, 1, 0];
        for (const ice of w.ice ? [0, 1] : [0]) {
          const n = ice ? Math.min(6, full) : full; set(coat, w, cells[i * 3 + ice * 2]); gl.uniform1f(U('uUp'), ice ? -1 : 1); gl.uniform3fv(U('uLag'), w.body.lag); gl.uniform1f(U('uTime'), time); gl.uniform1f(U('uWind'), Math.min(1, w.body.v / 9));
          gl.uniform1f(U('uFrost'), K.frost); gl.uniform1f(U('uStarry'), SHOW.starry); gl.uniform3f(U('uNight'), ...K.night[0]); gl.uniform3f(U('uDay'), ...K.night[1]); gl.uniform3f(U('uStar'), ...K.star); gl.uniform3f(U('uVeil'), ...K.veil); gl.uniform1f(U('uNear'), Math.min(1, Math.max(0, (p - 90) / 160))); gl.uniform3f(U('uDark'), ...K.dark); gl.uniform3f(U('uLight'), ...K.light); gl.uniform1f(U('uDots'), Math.max(46, Math.min(130, p * 0.62))); gl.uniform1f(U('uForm'), w.form); gl.uniform1f(U('uHot'), w.hot || 0); gl.uniform4f(U('uTorch'), ...L(0)); gl.uniform4fv(U('uFire'), [...L(1), ...L(2)]);
          for (let s = 0; s <= n; s++) { gl.uniform1f(U('uShell'), s / n); gl.drawElements(gl.TRIANGLES, nt * 3, gl.UNSIGNED_SHORT, 0); }
        }
      });
      gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); if (SHOW.starry) for (const [i, a] of air.entries()) { const from = i ? air[i - 1].canvas : canvas, W2 = Math.ceil(from.width / SOFT), H2 = Math.ceil(from.height / SOFT); if (a.canvas.width !== W2 || a.canvas.height !== H2) { a.canvas.width = W2; a.canvas.height = H2; } a.globalCompositeOperation = 'copy'; a.imageSmoothingEnabled = true; a.imageSmoothingQuality = 'high'; a.drawImage(from, 0, 0, from.width / SOFT, from.height / SOFT); }
      return wolves.map((w, i) => { const [a, b, m] = cells.slice(i * 3, i * 3 + 3); const e = AIR * a.box[2] / a.w; return { it: [a.x, a.y, a.w, a.h], box: a.box, air: [a.x - AIR, a.y - AIR, a.w + 2 * AIR, a.h + 2 * AIR], airbox: [a.box[0] - e, a.box[1] - e, a.box[2] + 2 * e, a.box[3] + 2 * e], dark: [b.x, b.y, b.w, b.h], floor: b.box, ice: w.ice ? [m.x, m.y, m.w, m.h] : null, under: m.box }; });
    } };
  return it;
}

let ONE = null, lost = 0, own = 60; const alone = pictures(), along = pictures();
resting(() => { const it = ONE; ONE = null; return it && it.gl; });
export function theWolves(buf) {
  if (SHOW.off || typeof document === 'undefined') return null;
  if (ONE && ONE.lost()) { ONE = null; if (lost++ > 2) SHOW.off = true; }
  if (!ONE && buf && !SHOW.off) try { ONE = openWolves(buf); if (!ONE) SHOW.off = true; else if (!SHOW.any && noChip(ONE.gl)) { ONE = null; SHOW.off = true; } } catch (e) { ONE = null; SHOW.off = true; SHOW.why = String(e && e.message || e); }
  return ONE;
}
export function ease(q, r, own) {
  if (!(r > 0) || r >= Math.min(40, own * 0.8)) return;
  if (q.shells > 6) q.shells -= 4; else if (q.fine > 0.55) q.fine -= 0.2; else if (r < Math.min(24, own * 0.6)) q.off = true;
}
export const pace = (now, some = true) => { if (!some) own = alone(now) || own; else { const r = along(now); if (ONE && !SHOW.any) ease(SHOW, r, own); } };
