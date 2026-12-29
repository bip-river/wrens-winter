import { noChip, pictures } from './slalomheadshow.js';
import { HEAD, SHOW as HORSES, shapeOf } from './slalomhorseshow.js';
import { FLAT } from './slalomhorsebody.js';
import { TALL } from './slalommoosebody.js';
import { coatOf } from './slalombisonshow.js';
import { resting } from './slalomrest.js';

const AIR = 3, LONG = 0.165, BONES = 44;
export const SHOW = { shells: 11, fine: 1, off: false, why: null }, SUN = [1.3, 0.52];
const LIGHT = `const vec3 SUN = normalize(vec3(${-SUN[0]}, ${-SUN[1]}, 1.)), SEE = vec3(0., .7071, .7071); uniform vec4 uCast; out vec4 o;
vec3 light(vec3 n, float ao, float wrap){ float up = n.z * .5 + .5, k = clamp((dot(n, SUN) + wrap) / (1. + wrap), 0., 1.); return vec3(2.75, 2.16, 1.52) * k * mix(ao, 1., .3) + mix(vec3(.66, .62, .68), vec3(.56, .70, 1.04), up) * mix(ao * ao, ao, .5) * 1.12; }
vec4 done(vec3 c){ c = c / (1. + max(c.r, max(c.g, c.b)) * .16); return vec4(sqrt(clamp(c, 0., 1.)), 1.); }
float h1(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(h1(i), h1(i + vec3(1,0,0)), f.x), mix(h1(i + vec3(0,1,0)), h1(i + vec3(1,1,0)), f.x), f.y), mix(mix(h1(i + vec3(0,0,1)), h1(i + vec3(1,0,1)), f.x), mix(h1(i + vec3(0,1,1)), h1(i + vec3(1,1,1)), f.x), f.y), f.z); }
`;
const COAT = `${HEAD}layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 aC; layout(location=3) in vec4 aI; layout(location=4) in vec4 aW; layout(location=5) in float aT; layout(location=6) in vec3 aL;
uniform vec4 uB[${BONES * 3}]; uniform vec4 uBox, uCast; uniform vec3 uLag[32]; uniform float uShell; out vec3 vN, vB, vD, vK, vR; out vec4 vC; out float vL;
void main(){ mat3x4 m = mat3x4(0.); vec3 g = vec3(0.); for (int i = 0; i < 4; i++) { int b = int(aI[i] + .5), k = b * 3; m[0] += uB[k] * aW[i]; m[1] += uB[k + 1] * aW[i]; m[2] += uB[k + 2] * aW[i]; g += uLag[min(b, 31)] * aW[i]; }
  vec3 b = aP * 2., P = vec4(b * ${TALL.toFixed(2)}, 1.) * m, N = normalize(vec4(aN, 0.) * m), D = normalize(vec4(aL, 0.) * m + vec3(1e-4)); float L = aT * ${LONG}, t = uShell;
  vec3 w = vec3(0., 0., -.25) + g * 1.1; w -= N * min(0., dot(w, N)) * .9; float l = length(w); w *= min(1., 1. / max(l, 1e-3));
  P += (N * (.86 * t - .30 * t * t) + D * (.22 * t + .40 * t * t) + w * t * t * .6) * L; vN = N; vD = normalize(N * .6 + D * (.3 + t) + w * t); vK = aL; vB = b; vR = aN; vC = aC; vL = L;
  float d = -(P.y + P.z) * .2; if (uCast.w > 0.) { P.xy += uCast.xy * max(0., P.z + uCast.z); P.z = 0.; d = 0.; } gl_Position = vec4((P.x - uBox.x) / uBox.z * 2. - 1., 1. - (P.y * ${FLAT} - P.z - uBox.y) / uBox.w * 2., d, 1.); }`;
const LIT = `${HEAD}in vec3 vN, vB, vD, vK, vR; in vec4 vC; in float vL; uniform float uShell, uDots, uSnow; ${LIGHT}
void main(){
  if (uCast.w > 0.) { o = vec4(1.); return; } float t = uShell, wool = smoothstep(.05, .09, vL), some = smoothstep(.006, .02, vL), hard = 1. - step(.3, length(vK)); vec3 k = normalize(vK + vec3(1e-4)), q = vB + 3.;
  bool wet = length(vK) > .3 && vL < .006 && vC.r > vC.g * 1.6;
  vec3 wv = sin(q.yzx * 31. + sin(q.zxy * 19.) * 1.8); vec3 qs = q + wv * .006 * t * wool; qs -= k * dot(qs, k) * mix(.84, .72, wool); float tuft = n3(qs * mix(46., 30., wool)), curl = n3(qs * 52. + 9.), big = n3(vB * 8.), r = h1(floor(qs * uDots) + 31.), h = mix(h1(floor(qs * uDots) + 7.) * .62 + .52 * tuft, h1(floor(qs * uDots) + 7.) * .36 + .76 * tuft + .12 * curl, wool);
  float a = t > 0. ? clamp((h - (t * t * .52 + t * .30 + .10)) * 5. + .5, 0., 1.) * some : 1.; if (a < .5) discard;
  vec3 n = normalize(vN), hd = normalize(vD), c = vC.rgb * vC.rgb; if (dot(n, SEE) < -.3) n = -n; bool eye = max(c.r, c.g) < .0002; float ao = vC.a * mix(1., mix(.50, 1.10, t), some), nz = clamp(dot(n, SEE), 0., 1.); vec3 y;
  if (eye) { float up = clamp(dot(n, normalize(vec3(-.45, .1, .9))), 0., 1.); y = vec3(.016, .009, .007) + vec3(3.2) * pow(up, 20.) + vec3(.10, .15, .24) * pow(clamp(n.z, 0., 1.), 3.); }
  else if (wet) { vec3 hv = normalize(SUN + SEE); y = c * light(n, ao, .30) * (.86 + .3 * big) + vec3(1.5, 1.25, 1.) * pow(clamp(dot(n, hv), 0., 1.), 46.) * .8 + vec3(.40, .52, .85) * pow(1. - nz, 3.) * .16; }
  else {
    vec3 nn = normalize(n + (hd * .30 * t + (vec3(tuft, curl, big) - .5) * mix(.25, .7, wool) * (.4 + t)) * (1. - hard)); c *= mix(.52 + .42 * tuft + .16 * r * some + .5 * (big - .5) + .42 * t * wool, .92 + .16 * big, hard);

    float drift = n3(vB * 5. + 3.) * .6 + big * .4, up = smoothstep(.35, .92, vR.y), white = mix(smoothstep(.06, .30, uSnow * 1.25 * up - drift * .62 + (tuft - .5) * .16) * smoothstep(.15, .7, t) * smoothstep(.012, .02, vL) * smoothstep(.6, .8, vB.y) * smoothstep(.56, .42, vB.x), 0.14 * smoothstep(.10, .30, uSnow * 1.2 * up - drift * .66), hard); c = mix(c, vec3(.42, .50, .68), white * .85);
    vec3 hv = normalize(SUN + SEE); float s = dot(hd, hv), gloss = pow(sqrt(max(0., 1. - s * s)), 14.) * .05 * smoothstep(-.1, .4, dot(n, SUN)) * (1. - hard) + hard * .05 * pow(clamp(dot(n, hv), 0., 1.), 12.), rim = pow(1. - nz, 2.4) * clamp(dot(n, SUN) + .55, 0., 1.);
    y = c * light(nn, ao, .22) + vec3(1.6, 1.3, .95) * (gloss + rim * .42 * (.3 + .7 * t) * ao * (1. - .6 * hard)) * (.03 + c * 3.2) * (1. - white) * (.4 + .6 * some) + vec3(.40, .58, .95) * pow(1. - nz, 4.) * .10 * ao;
  }
  o = done(y); }`;

export function openMoose(buf) {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 16;
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, powerPreference: 'high-performance' }); if (!gl) return null;
  const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, COAT], [gl.FRAGMENT_SHADER, LIT]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
  const at = {}, U = n => (n in at ? at[n] : (at[n] = gl.getUniformLocation(p, n))), A = shapeOf(buf), K = coatOf(buf, A), body = gl.createVertexArray();
  const put = (a, t = gl.ARRAY_BUFFER) => { gl.bindBuffer(t, gl.createBuffer()); gl.bufferData(t, a, gl.STATIC_DRAW); }, on = (i, n, type, norm) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, type, norm, 0, 0); };
  gl.bindVertexArray(body); put(A.p); on(0, 3, gl.SHORT, true); put(A.n); on(1, 3, gl.BYTE, true); put(A.c); on(2, 4, gl.UNSIGNED_BYTE, true); put(A.i); on(3, 4, gl.UNSIGNED_BYTE, false); put(A.w); on(4, 4, gl.UNSIGNED_BYTE, true); put(K.L); on(5, 1, gl.UNSIGNED_BYTE, true); put(K.D); on(6, 3, gl.BYTE, true); put(A.t, gl.ELEMENT_ARRAY_BUFFER);
  const far = Array.from({ length: BONES }, () => null); for (let i = 0; i < A.nv; i++) { let b = 0; for (let e = 1; e < 4; e++) if (A.w[i * 4 + e] > A.w[i * 4 + b]) b = e; const j = A.i[i * 4 + b], q = [0, 1, 2].map(e => A.p[i * 3 + e] / 32767 * 2 * TALL), f = far[j] || (far[j] = [9, 9, 9, -9, -9, -9]); for (let e = 0; e < 3; e++) { f[e] = Math.min(f[e], q[e]); f[e + 3] = Math.max(f[e + 3], q[e]); } }
  return { canvas, gl, lost: () => gl.isContextLost(),
    draw({ M, lag, snow = 0, z = 0 }, d) {
      const p1 = d * SHOW.fine, low = p1 * 0.5; let x0 = 9, x1 = -9, y0 = 9, y1 = -9, gx0 = 9, gx1 = -9, gy0 = 9, gy1 = -9;
      far.forEach((f, j) => { if (!f) return; for (let c = 0; c < 8; c++) { const q = [f[c & 1 ? 3 : 0], f[c & 2 ? 4 : 1], f[c & 4 ? 5 : 2]], [x, y, h] = [0, 4, 8].map(e => M[j * 12 + e] * q[0] + M[j * 12 + e + 1] * q[1] + M[j * 12 + e + 2] * q[2] + M[j * 12 + e + 3]), v = y * FLAT - h, X = x + SUN[0] * Math.max(0, h + z), Y = (y + SUN[1] * Math.max(0, h + z)) * FLAT; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, v); y1 = Math.max(y1, v); gx0 = Math.min(gx0, X); gx1 = Math.max(gx1, X); gy0 = Math.min(gy0, Y); gy1 = Math.max(gy1, Y); } });
      const e = 0.12; x0 -= e; x1 += e; y0 -= e; y1 += e; gx0 -= e; gx1 += e; gy0 -= e; gy1 += e; const a = { x: AIR, y: AIR, w: Math.ceil((x1 - x0) * p1), h: Math.ceil((y1 - y0) * p1) }, b = { x: AIR, y: a.y + a.h + AIR, w: Math.ceil((gx1 - gx0) * low), h: Math.ceil((gy1 - gy0) * low) }; a.box = [x0, y0, a.w / p1, a.h / p1]; b.box = [gx0, gy0, b.w / low, b.h / low];
      const W = Math.max(a.w, b.w) + 2 * AIR, H = b.y + b.h + AIR; if (canvas.width < W || canvas.height < H) { canvas.width = Math.max(canvas.width, Math.min(4096, W + 60)); canvas.height = Math.max(canvas.height, Math.min(4096, H + 60)); }
      gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.depthMask(true); gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND); gl.useProgram(p); gl.bindVertexArray(body);
      gl.uniform4fv(U('uB'), M); gl.uniform3fv(U('uLag'), lag); gl.uniform1f(U('uDots'), Math.max(60, Math.min(120, p1 * 0.9))); gl.uniform1f(U('uSnow'), snow); const n = Math.max(4, Math.min(SHOW.shells, Math.round(p1 * 0.15)));
      for (const c of [b, a]) { const cast = c === b ? 1 : 0; gl.viewport(c.x, canvas.height - c.y - c.h, c.w, c.h); gl.uniform4f(U('uBox'), ...c.box); gl.uniform4f(U('uCast'), ...SUN, z, cast); for (let s = 0; s <= (cast ? 0 : n); s++) { gl.uniform1f(U('uShell'), cast ? 0.6 : s / n); gl.drawElements(gl.TRIANGLES, A.nt * 3, gl.UNSIGNED_SHORT, 0); } }
      return { it: [a.x, a.y, a.w, a.h], box: a.box, dark: [b.x, b.y, b.w, b.h], floor: b.box };
    } };
}

let ONE = null, lost = 0, own = 60, seen = false; const alone = pictures(), along = pictures();
resting(() => { const it = ONE; ONE = null; return it && it.gl; });
export function theMoose(buf) {
  if (SHOW.off || typeof document === 'undefined') return null;
  if (ONE && ONE.lost()) { ONE = null; if (lost++ > 2) SHOW.off = true; }
  if (!ONE && buf && !SHOW.off) try { ONE = openMoose(buf); if (!ONE) SHOW.off = true; else if (!HORSES.any && noChip(ONE.gl)) { ONE = null; SHOW.off = true; } } catch (e) { ONE = null; SHOW.off = true; SHOW.why = String(e && e.message || e); }
  return ONE;
}
export const pace = (now, some = true) => { if (!some) { own = alone(now) || own; seen = true; } else if (seen) { const r = along(now); if (ONE && !HORSES.any && r > 0 && r < Math.min(40, own * 0.8)) { if (SHOW.shells > 5) SHOW.shells -= 3; else if (SHOW.fine > 0.55) SHOW.fine -= 0.2; } } };
