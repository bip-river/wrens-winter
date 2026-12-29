import { noChip, pictures } from './slalomheadshow.js';
import { SHOW as HORSES } from './slalomhorseshow.js';
import { resting } from './slalomrest.js';

const AIR = 3, LONG = 0.075, N = 33;
export const SHOW = { shells: 14, least: 6, fine: 1.8, off: false, why: null };
export const LIGHT = { x0: -22, y0: 1440 };

const HEAD = `#version 300 es
precision highp float; precision highp int;
`, SKIN = `layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aD; layout(location=3) in vec4 aI; layout(location=4) in vec4 aW; layout(location=5) in vec2 aT; layout(location=6) in vec2 aM;
uniform vec4 uB[${N * 3}]; uniform vec4 uBox, uCast; uniform vec3 uFall; uniform vec2 uView;
mat3x4 bones(){ mat3x4 m = mat3x4(0.); for (int i = 0; i < 4; i++) { int k = int(aI[i] + .5) * 3; m[0] += uB[k] * aW[i]; m[1] += uB[k + 1] * aW[i]; m[2] += uB[k + 2] * aW[i]; } return m; }
vec4 seen(vec3 p){ return vec4((p.x - uBox.x) / uBox.z * 2. - 1., 1. - (p.y * uView.x - p.z * uView.y - uBox.y) / uBox.w * 2., -(p.y * uView.y + p.z * uView.x) * .25, 1.); }
`;
const COAT = `${HEAD}${SKIN}uniform vec3 uLag[${N}]; uniform float uShell, uTime, uWind; out vec3 vN, vB, vD, vK, vP; out vec2 vT, vM; out float vL;
void main(){ mat3x4 m = bones(); vec3 b = aP * 2., P = vec4(b, 1.) * m, N = normalize(vec4(aN, 0.) * m), D = normalize(vec4(aD, 0.) * m + vec3(1e-4)), g = vec3(0.); float L = aM.x * ${LONG}, t = uShell; for (int i = 0; i < 4; i++) g += uLag[int(aI[i] + .5)] * aW[i];
  vec3 w = vec3(0., 0., -.10) + g + D * uWind * (.10 + .16 * sin(b.x * 34. + b.y * 21. - uTime * 23.)); w -= N * min(0., dot(w, N)) * .9; float l = length(w); w *= min(1., 1. / max(l, 1e-3));
  P += (N * (.74 * t - .26 * t * t) + D * (.30 * t + .46 * t * t) + w * t * t * .7) * L; vP = P; if (uCast.w > 0.) P -= uFall * ((dot(P, uCast.xyz) + uCast.w - 1.) / dot(uFall, uCast.xyz));
  vN = N; vD = normalize(N * .6 + D * (.3 + t) + w * t); vK = normalize(aD + vec3(1e-4)); vB = b; vT = aT; vM = aM; vL = L; gl_Position = seen(P); }`;
const LIT = `${HEAD}in vec3 vN, vB, vD, vK, vP; in vec2 vT, vM; in float vL; uniform float uShell, uDots, uK, uSlope, uEye, uStone; uniform vec4 uCast; uniform vec3 uAt, uSun, uGaze, uSide, uEdge; uniform vec2 uView; uniform sampler2D uCoat, uBeam; out vec4 o;
float h1(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(h1(i), h1(i + vec3(1,0,0)), f.x), mix(h1(i + vec3(0,1,0)), h1(i + vec3(1,1,0)), f.x), f.y), mix(mix(h1(i + vec3(0,0,1)), h1(i + vec3(1,0,1)), f.x), mix(h1(i + vec3(0,1,1)), h1(i + vec3(1,1,1)), f.x), f.y), f.z); }
void main(){
  float t = uShell, some = smoothstep(.0015, .0045, vL), fluff = smoothstep(.018, .050, vL); bool eye = vM.x < .0005 && vT.x < .0005; if (uCast.w > 0.) { o = vec4(1.); return; }
  if (eye && t > 0.) discard; vec3 k = normalize(vK), q = vB + 3.;

  vec3 wv = sin(q.yzx * 67. + sin(q.zxy * 41.) * 1.7); vec3 qs = q + wv * .006 * t * (.5 + fluff); qs -= k * dot(qs, k) * .84; float tuft = n3(qs * 74.), fine_ = n3(qs * 150. + 9.), big = n3(vB * 11.), r = h1(floor(qs * uDots) + 31.), h = h1(floor(qs * uDots) + 7.) * .50 + .44 * tuft + .22 * fine_;
  float a = t > 0. ? clamp((h - (t * t * .60 + t * .26 + .07)) * 3.2 + .5, 0., 1.) * some : 1.; if (a < .12) discard;
  vec3 see = normalize(vec3(0., uView.y, uView.x)), n = normalize(vN), hd = normalize(vD); if (dot(n, see) < -.3) n = -n;

  vec3 c = texture(uCoat, vT).rgb; c *= c; float ao = vM.y * mix(1.04, mix(mix(.84, .60, smoothstep(.004, .02, vL)), 1.08, t), some);
  vec3 nn = normalize(n + hd * .34 * t + (vec3(tuft, fine_, big) - .5) * mix(.20, .62, fluff) * (.35 + t)); c *= .74 + .34 * tuft + .16 * (r - .5) * some + .16 * t;

  vec2 at = uAt.xy + vec2(vP.x, vP.y * uView.x - vP.z * uView.y) * uK; vec3 bm = texture(uBeam, (at - vec2(${LIGHT.x0}., ${LIGHT.y0}.)) / vec2(144., 1440.)).rgb; float beam = smoothstep(.72, 1.25, bm.r / max(bm.b, .004)) * (1. - uSlope), sun = max(beam, smoothstep(-.10, .10, dot(vP.xz, uEdge.xy) + uEdge.z));
  float up = nn.z * .5 + .5, key = clamp((dot(nn, uSun) + .16) / 1.16, 0., 1.), nz = clamp(dot(n, see), 0., 1.), fr = 1. - nz, l = dot(hd, uSun);

  float top = clamp(dot(nn, normalize(vec3(-.30, .42, .86))) * .5 + .5, 0., 1.); vec3 sky = mix(vec3(.060, .092, .245), vec3(.74, .92, 1.44), top * top * top) * mix(ao * ao, ao, .4) * 1.12 + vec3(.46, .66, 1.22) * pow(fr, 2.2) * clamp(n.z * .9 + .45, 0., 1.) * .70 * (.3 + .7 * t);
  if (uSlope < .5) { vec2 q = (at - vec2(${LIGHT.x0}., ${LIGHT.y0}.)) / vec2(144., 1440.); vec3 a = texture(uBeam, q + vec2(0., 13. / 1440.)).rgb, b = texture(uBeam, q - vec2(0., 13. / 1440.)).rgb; vec2 wm = smoothstep(vec2(.72), vec2(1.3), vec2(a.r / max(a.b, .004), b.r / max(b.b, .004))); sky += vec3(1.05, .66, .30) * (wm.x * clamp(.35 - nn.z * .6 + nn.y * .6, 0., 1.) + wm.y * clamp(nn.z * .8 - .1, 0., 1.)) * (.25 + .75 * fr) * ao * .8; }
  vec3 bounce = mix(vec3(.52, .44, .66), vec3(.56, .60, .98), up) * mix(ao * ao, ao, .5) * .82; vec3 gold = vec3(2.80, 2.26, 1.62) * key * mix(ao, 1., .35);
  vec3 y = c * mix(sky, gold + bounce, sun) + vec3(2.3, 1.55, .80) * sun * (pow(fr, 2.2) * clamp(dot(n, uSun) + .62, 0., 1.) * .42 * (.25 + .75 * t) + pow(sqrt(max(0., 1. - l * l)), 18.) * .035 * key) * (.15 + c);
  if (eye) {

    vec3 gz = normalize(uGaze + uSide * sign(vB.z) * .40); float d = dot(n, gz), lid = smoothstep(.30, .44, n.z - gz.z); vec3 ir = mix(vec3(.42, .52, .40), vec3(.72, .80, .62), smoothstep(.45, .92, d)); ir = mix(vec3(.02), ir, smoothstep(.10, .34, d)); ir = mix(ir, vec3(.008), smoothstep(.925, .955, d)); ir = mix(ir, vec3(.012), lid); vec3 hv = normalize(uSun + see); y = ir * mix(vec3(.62, .78, 1.15), vec3(2.2, 1.9, 1.5), sun) * (1. + uEye) + vec3(2.6, 2.6, 2.5) * pow(clamp(dot(n, hv), 0., 1.), 60.) * (1. - lid);
  }

  if (uStone > 0.) { float sn = smoothstep(.40, .62, n.z + .55 * (n3(vB * 13.) - .5) + .25 * (n3(vB * 41.) - .5)); vec3 rk = mix(vec3(.026, .036, .085), vec3(.062, .082, .175), up) * (.55 + .5 * dot(c, vec3(.33)) + .5 * big) * (.5 + .5 * ao); y = mix(y, mix(rk, vec3(.13, .21, .50) * (.62 + .5 * up) + .05 * (big - .5), sn * (1. - .7 * step(.5, float(eye)))), uStone); }
  y = y / (1. + max(y.r, max(y.g, y.b)) * .20); o = vec4(sqrt(clamp(y, 0., 1.)), a); }`;
const WHOLE = [`${HEAD}void main(){ gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 1., 1.); }`, `${HEAD}out vec4 o; void main(){ o = vec4(1.); }`];

export function shapeOf(buf) {
  const [nv, nt] = new Uint32Array(buf, 0, 2), b = new Uint8Array(buf); let at = 8;
  const two = n => { const a = new Uint16Array(n); for (let i = 0; i < n; i++) a[i] = b[at + i] | b[at + n + i] << 8; at += n * 2; return a; }, bytes = n => { const a = b.subarray(at, at + nv * n); at += nv * n; return a; };
  const rows = (a, n, A) => { const o = new A(nv * n); for (let e = 0; e < n; e++) for (let i = 0, v = 0; i < nv; i++) { v += a[e * nv + i]; o[i * n + e] = v; } return o; }, flip = (a, n) => { const o = new Uint8Array(nv * n); for (let e = 0; e < n; e++) for (let i = 0; i < nv; i++) o[i * n + e] = a[e * nv + i]; return o; };
  const p = rows(two(nv * 3), 3, Int16Array), t = two(nt * 3); for (let i = 0, top = 0; i < t.length; i++) { t[i] = top - t[i]; if (t[i] === top) top++; }
  const uv = rows(two(nv * 2), 2, Uint16Array), n = rows(bytes(3), 3, Int8Array), d = rows(bytes(3), 3, Int8Array), l = rows(bytes(1), 1, Uint8Array), ao = rows(bytes(1), 1, Uint8Array), m = new Uint8Array(nv * 2); for (let i = 0; i < nv; i++) { m[i * 2] = l[i]; m[i * 2 + 1] = ao[i]; }
  return { nv, nt, p, t, uv, n, d, m, i: flip(bytes(4), 4), w: flip(bytes(4), 4) };
}

export function openLeopard(buf, coat, beams) {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 16;
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, powerPreference: 'high-performance' }); if (!gl) return null;
  const make = (...two) => { const prog = gl.createProgram(); two.forEach((s, i) => { const h = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(prog, h); }); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(prog)); return prog; }, prog = make(COAT, LIT), whole = make(...WHOLE);
  const at = {}, U = n => (n in at ? at[n] : (at[n] = gl.getUniformLocation(prog, n))), A = shapeOf(buf);
  gl.bindVertexArray(gl.createVertexArray()); const put = (a, t = gl.ARRAY_BUFFER) => { gl.bindBuffer(t, gl.createBuffer()); gl.bufferData(t, a, gl.STATIC_DRAW); }, on = (i, n, type, norm) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, type, norm, 0, 0); };
  put(A.p); on(0, 3, gl.SHORT, true); put(A.n); on(1, 3, gl.BYTE, true); put(A.d); on(2, 3, gl.BYTE, true); put(A.i); on(3, 4, gl.UNSIGNED_BYTE, false); put(A.w); on(4, 4, gl.UNSIGNED_BYTE, true); put(A.uv); on(5, 2, gl.UNSIGNED_SHORT, true); put(A.m); on(6, 2, gl.UNSIGNED_BYTE, true); put(A.t, gl.ELEMENT_ARRAY_BUFFER);
  const pic = (im, unit) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); if (im) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255])); if (im && !unit) gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, im && !unit ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); };
  pic(coat, 0); pic(beams, 1);
  return { canvas, gl, lost: () => gl.isContextLost(),
    draw(w, u, time) {
      const B = w.body, now = B.now, p = u * w.k * SHOW.fine, low = p * (w.cast && w.cast.fine || 0.4), [va, vb] = w.view, F = w.sun, fall = (w.cast && w.cast.sun || F).map(v => -v); let x0 = 99, x1 = -99, y0 = 99, y1 = -99, gx0 = 99, gx1 = -99, gy0 = 99, gy1 = -99;
      for (let i = 0; i < B.rim.length; i++) { const e = B.rim[i][1]; let x = now[i * 3], y = now[i * 3 + 1], z = now[i * 3 + 2], v = y * va - z * vb; x0 = Math.min(x0, x - e); x1 = Math.max(x1, x + e); y0 = Math.min(y0, v - e); y1 = Math.max(y1, v + e); if (w.cast) { const o = w.cast.out, s = (x * o[0] + y * o[1] + z * o[2] + w.cast.off) / (fall[0] * o[0] + fall[1] * o[1] + fall[2] * o[2]); x -= fall[0] * s; y -= fall[1] * s; z -= fall[2] * s; v = y * va - z * vb; gx0 = Math.min(gx0, x - e * 1.2); gx1 = Math.max(gx1, x + e * 1.2); gy0 = Math.min(gy0, v - e * 1.2); gy1 = Math.max(gy1, v + e * 1.2); } }
      const c = { x: AIR, y: AIR, w: Math.ceil((x1 - x0) * p), h: Math.ceil((y1 - y0) * p) }, d = w.cast ? { x: AIR, y: c.h + 2 * AIR, w: Math.min(900, Math.ceil((gx1 - gx0) * low)), h: Math.min(900, Math.ceil((gy1 - gy0) * low)) } : null; c.box = [x0, y0, c.w / p, c.h / p]; if (d) d.box = [gx0, gy0, gx1 - gx0, gy1 - gy0];
      const W = Math.min(2048, Math.max(c.w, d ? d.w : 0) + 2 * AIR), H = Math.min(2048, c.h + (d ? d.h + AIR : 0) + 2 * AIR); if (canvas.width < W || canvas.height < H) { canvas.width = Math.max(canvas.width, Math.ceil(W / 64) * 64); canvas.height = Math.max(canvas.height, Math.ceil(H / 64) * 64); }
      gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.depthMask(true); gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND); gl.useProgram(prog); gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
      gl.uniform4fv(U('uB'), B.M); gl.uniform3fv(U('uLag'), B.lag); gl.uniform1f(U('uTime'), time); gl.uniform1f(U('uWind'), w.wind || 0); gl.uniform2f(U('uView'), va, vb); gl.uniform3f(U('uFall'), ...fall); gl.uniform1f(U('uDots'), Math.max(70, Math.min(230, p * 0.42))); gl.uniform1f(U('uK'), w.k); gl.uniform1f(U('uSlope'), w.slope || 0); gl.uniform1f(U('uEye'), w.eye || 0); gl.uniform1f(U('uStone'), w.stone || 0);
      gl.uniform3f(U('uAt'), w.at[0], w.at[1], 0); gl.uniform3f(U('uSun'), ...F); gl.uniform3f(U('uGaze'), ...(B.gaze || [1, 0.2, 0])); gl.uniform3f(U('uSide'), ...(B.side || [0, 1, 0])); gl.uniform3f(U('uEdge'), ...(w.edge || [0, 0, -9])); gl.uniform1i(U('uCoat'), 0); gl.uniform1i(U('uBeam'), 1);
      const go = (c, s) => { gl.uniform4f(U('uBox'), ...c.box); gl.viewport(c.x, canvas.height - c.y - c.h, c.w, c.h); gl.uniform1f(U('uShell'), s); gl.drawElements(gl.TRIANGLES, A.nt * 3, gl.UNSIGNED_SHORT, 0); };
      if (d) { gl.uniform4f(U('uCast'), ...w.cast.out, 1 + w.cast.off); go(d, 0.45); }
      gl.uniform4f(U('uCast'), 0, 0, 1, 0); const n = Math.max(SHOW.least, Math.min(SHOW.shells, Math.round(p * 0.07))); for (let s = 0; s <= n; s++) go(c, s / n);
      gl.useProgram(whole); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.colorMask(false, false, false, true); gl.depthFunc(gl.GREATER); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.colorMask(true, true, true, true);
      return { it: [c.x, c.y, c.w, c.h], box: c.box, dark: d && [d.x, d.y, d.w, d.h], floor: d && d.box };
    } };
}

let ONE = null, lost = 0, own = 60; const alone = pictures(), along = pictures();
resting(() => { const it = ONE; ONE = null; return it && it.gl; });
export function theLeopard(buf, coat, beams) {
  if (SHOW.off || typeof document === 'undefined') return null;
  if (ONE && ONE.lost()) { ONE = null; if (lost++ > 2) SHOW.off = true; }
  if (!ONE && buf && coat && !SHOW.off) try { ONE = openLeopard(buf, coat, beams); if (!ONE) SHOW.off = true; else if (!HORSES.any && noChip(ONE.gl)) { ONE = null; SHOW.off = true; } } catch (e) { ONE = null; SHOW.off = true; SHOW.why = String(e && e.message || e); }
  return ONE;
}
export function ease(q, r, own) { if (!(r > 0) || r >= Math.min(40, own * 0.8)) return; if (q.shells > 6) q.shells -= 4; else if (q.fine > 0.7) q.fine -= 0.5; }
export const pace = (now, some = true) => { if (!some) own = alone(now) || own; else { const r = along(now); if (ONE && !HORSES.any) ease(SHOW, r, own); } };
