import { noChip, pictures } from './slalomheadshow.js';
import { HEAD, HAIR, SHOW as HORSES, shapeOf } from './slalomhorseshow.js';
import { BONES, FLAT } from './slalomhorsebody.js';
import { TALL } from './slalombisonbody.js';
import { resting } from './slalomrest.js';

const AIR = 3, B = n => BONES.indexOf(n), SKULL = B('head'), FEET = new Set(['lho', 'rho', 'lft', 'rft'].map(B)), LONG = 0.165;
export const SHOW = { shells: 11, least: 4, fine: 1, off: false, why: null }, SUN = [1.22, 0.92];

const LIGHT = `const vec3 SUN = normalize(vec3(${-SUN[0]}, ${-SUN[1]}, 1.)), SEE = vec3(0., .7071, .7071); uniform vec4 uCast; out vec4 o;
vec3 light(vec3 n, float ao, float wrap){ float up = n.z * .5 + .5, k = clamp((dot(n, SUN) + wrap) / (1. + wrap), 0., 1.); return vec3(2.7, 2.2, 1.62) * k * mix(ao, 1., .3) + mix(vec3(.52, .54, .62), vec3(.50, .68, 1.02), up) * mix(ao * ao, ao, .5) * 1.05; }
vec4 done(vec3 c, float a){ c = c / (1. + max(c.r, max(c.g, c.b)) * .16); return vec4(sqrt(clamp(c, 0., 1.)) * a, a); }
float h1(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(h1(i), h1(i + vec3(1,0,0)), f.x), mix(h1(i + vec3(0,1,0)), h1(i + vec3(1,1,0)), f.x), f.y), mix(mix(h1(i + vec3(0,0,1)), h1(i + vec3(1,0,1)), f.x), mix(h1(i + vec3(0,1,1)), h1(i + vec3(1,1,1)), f.x), f.y), f.z); }
`;
const SKIN = HAIR.slice(HAIR.indexOf('uniform vec4 uB[96]'), HAIR.indexOf('uniform vec3 uLag'));
const COAT = `${HEAD}layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 aC; layout(location=3) in vec4 aI; layout(location=4) in vec4 aW; layout(location=5) in float aT; layout(location=6) in vec3 aL;
${SKIN}uniform vec3 uLag[32]; uniform float uShell, uTime, uWind, uSize; out vec3 vN, vB, vD, vK; out vec4 vC; out float vL, vZ;
void main(){ mat3x4 m = bones(aI, aW); vec3 b = aP * 2., P = vec4(b * ${TALL.toFixed(2)}, 1.) * m, N = normalize(vec4(aN, 0.) * m), D = normalize(vec4(aL, 0.) * m + vec3(1e-4)), g = vec3(0.); float L = aT * ${LONG} * uSize, t = uShell; for (int i = 0; i < 4; i++) g += uLag[int(aI[i] + .5)] * aW[i];
  vec3 w = vec3(0., 0., -.25) + g * 1.1 + D * uWind * (.14 + .14 * sin(P.x * 7. + P.y * 6. - uTime * 14.)); w -= N * min(0., dot(w, N)) * .9; float l = length(w); w *= min(1., 1. / max(l, 1e-3));
  P += (N * (.86 * t - .30 * t * t) + D * (.22 * t + .40 * t * t) + w * t * t * .6) * L; vN = N; vD = normalize(N * .6 + D * (.3 + t) + w * t); vK = normalize(aL + vec3(1e-4)); vB = b; vC = aC; vL = aT * ${LONG}; vZ = P.z; gl_Position = seen(P); }`;
const LIT = `${HEAD}in vec3 vN, vB, vD, vK; in vec4 vC; in float vL, vZ; uniform float uShell, uDots, uSnow, uFace, uSink; uniform vec3 uTint; ${LIGHT}
void main(){
  if (vZ < uSink) discard; if (uCast.w > 0.) { o = vec4(1.); return; } float t = uShell, wool = smoothstep(.035, .075, vL), some = smoothstep(.006, .02, vL); vec3 k = normalize(vK), q = vB + 3.;

  vec3 wv = sin(q.yzx * 31. + sin(q.zxy * 19.) * 1.8); vec3 qs = q + wv * .012 * t * wool; qs -= k * dot(qs, k) * mix(.82, .55, wool); float tuft = n3(qs * mix(46., 21., wool)), curl = n3(qs * 44. + 9.), big = n3(vB * 8.), r = h1(floor(qs * uDots) + 31.), h = mix(h1(floor(qs * uDots) + 7.) * .62 + .52 * tuft, h1(floor(qs * uDots) + 7.) * .26 + .86 * tuft + .16 * curl, wool);
  float a = t > 0. ? clamp((h - (t * t * .52 + t * .30 + .10)) * 5. + .5, 0., 1.) * some : 1.; if (a < .5) discard;
  vec3 n = normalize(vN), hd = normalize(vD), c = vC.rgb * vC.rgb; if (dot(n, SEE) < -.3) n = -n; bool eye = max(c.r, c.g) < .0002; float ao = vC.a * mix(1., mix(.46, 1.10, t), some);
  vec3 nn = normalize(n + hd * .30 * t + (vec3(tuft, curl, big) - .5) * mix(.25, .85, wool) * (.4 + t)); c *= uTint * (.52 + .42 * tuft + .16 * r * some + .5 * (big - .5) + .42 * t * wool);

  float face = smoothstep(.60, .70, vB.x) * step(.25, vB.y), lies = clamp(uSnow * 1.5 * smoothstep(.35, .95, n.z + (big - .5) * .5) * (1. - face) + uFace * face * smoothstep(-.1, .75, n.z + (tuft - .5) * 1.1 + smoothstep(.72, .84, vB.x) * .5), 0., 1.), white = mix(smoothstep(.62, .95, lies * 1.05 + (r - .5) * .55 + (tuft - .5) * .35) * smoothstep(.25, .8, t), smoothstep(.34, .52, lies * (.86 + .2 * t + .55 * (big - .5) + .3 * (tuft - .5))), face); white *= smoothstep(.012, .02, vL) * smoothstep(.34, .46, vB.y + face) * (1. - .8 * step(.13, abs(vB.z)) * step(.5, vB.x)); if (!eye) c = mix(c, vec3(.80, .85, .93), white * mix(.72, .92, face));
  vec3 hv = normalize(SUN + SEE); float nz = clamp(dot(n, SEE), 0., 1.), s = dot(hd, hv), gloss = pow(sqrt(max(0., 1. - s * s)), 14.) * .05 * smoothstep(-.1, .4, dot(n, SUN)), rim = pow(1. - nz, 2.4) * clamp(dot(n, SUN) + .55, 0., 1.);
  vec3 y = c * light(nn, ao, .22) + vec3(1.6, 1.3, .95) * (gloss + rim * .42 * (.3 + .7 * t) * ao) * (.03 + c * 3.2) * (1. - white) * (.4 + .6 * some) + vec3(.40, .58, .95) * pow(1. - nz, 4.) * .10 * ao;
  if (eye) { float up = clamp(dot(n, normalize(vec3(-.45, .1, .9))), 0., 1.); y = vec3(.016, .009, .007) + vec3(2.4) * pow(up, 36.) + vec3(.10, .15, .24) * pow(clamp(n.z, 0., 1.), 3.); }
  o = done(y, 1.); }`;
const FUR = HAIR.replace('out float vO;', 'out float vO; out vec3 vN;').replace('vT = T;', 'vT = T; vN = normalize(vec4(aD + vec3(.1, .25, 0.), 0.) * m);').replace('g * 1.5', 'g * 1.1');
const LOCK = `${HEAD}in vec3 vT, vN; in vec4 vH; in float vO; uniform vec3 uRoot, uTip; uniform float uFace; ${LIGHT}
void main(){ float t = vH.x, v = vH.y, r = vH.z, s = sin(v * 5. + r * 50.) * .5 + sin(v * 11. + r * 90.) * .3; float a = clamp((1. - abs(v) * mix(.8, 1.35, t) - smoothstep(.62, 1., t + s * .16) * .9) * 4. + .2, 0., 1.); if (a < .5) discard; if (uCast.w > 0.) { o = vec4(1.); return; }
  vec3 T = normalize(vT), n = normalize(vN); if (dot(n, SEE) < -.2) n = -n; float l = dot(T, SUN); n = normalize(n + SUN * .25 * sqrt(max(0., 1. - l * l)));
  o = done(mix(uRoot, uTip, clamp(t * .8 + (r - .5) * .6 + s * .12, 0., 1.)) * (.80 + .34 * s) * mix(.6, 1.1, smoothstep(0., .5, t)) * light(n, vO, .22), 1.); }`;

const h1 = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }, mix = (a, b, t) => a + (b - a) * t;
function locks(A, long) {
  const V = [], T = [], root = [], S = TALL, held = (i, b) => { let w = 0; for (let e = 0; e < 4; e++) if (b.includes(A.i[i * 4 + e])) w += A.w[i * 4 + e] / 255; return w; }, HD = [SKULL, B('jaw')], LEG = ['lhu', 'rhu', 'lra', 'rra'].map(B); let n = 0;
  const lock = (p, d, L, wide, shade, I, W, r, many = 5) => { const at = n; for (let j = 0; j < many; j++) { for (const e of [-1, 1]) V.push(...p, ...d, L, j / (many - 1), e * wide * (j ? 1 : 0.8), shade, ...I, ...W, r, j); n += 2; if (j) { const a = at + j * 2 - 2; T.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } };
  for (let i = 0; i < A.nv; i++) {
    const [f, u, r] = [0, 1, 2].map(e => A.p[i * 3 + e] / 32767 * 2 * S), [nf, nu, nr] = [0, 1, 2].map(e => A.n[i * 3 + e] / 127), hd = held(i, HD), leg = held(i, LEG); if (long[i] < 0.02) continue; let L = 0, many = 1;
    if (hd > 0.5 && u < 0.92 && f < 1.40 && f > 1.02 && nu < 0.15 && nf < 0.45) { L = mix(0.13, 0.34, Math.max(0, 1 - Math.abs(f - 1.22) / 0.2)) * 1; many = 3; if (Math.abs(r) > 0.13) continue; }
    else if (hd > 0.5 && u > 1.08 && f > 1.04 && nu + nf > 0.3) { L = 0.11; many = 2; }
    else if (leg > 0.45 && u > 0.40 && u < 0.86) { L = mix(0.10, 0.20, Math.max(0, 1 - Math.abs(u - 0.66) / 0.2)); many = 2; }
    else if (f > 0.42 && u < 1.0 && u > 0.5 && nu < 0.3) L = 0.17;
    for (let m = 0; m < many; m++) root.push([i, m, L * 1]); if (!L) root.pop();
  }
  for (const [i, m, L] of root) {
    const g = h1(i * 3.1 + m), p = [0, 1, 2].map(e => A.p[i * 3 + e] / 32767 * 2 * S + (h1(i + m * 7.7 + e) - 0.5) * 0.05 * (m ? 1 : 0)), q = [0, 1, 2].map(e => A.n[i * 3 + e] / 127), hd = held(i, HD) > 0.5, d = hd && p[1] > 1.0 ? [q[0] * 0.8 + 0.25, q[1] * 0.4 - 0.2, q[2] * 0.7] : [q[0] * 0.35 - 0.10, q[1] * 0.3 - 0.35, q[2] * 0.40];
    lock(p.map((v, e) => v - q[e] * 0.01), d, L * mix(0.75, 1.2, h1(i + 11 + m)), 0.013 + 0.012 * g, mix(0.55, 1, A.c[i * 4 + 3] / 255), [0, 1, 2, 3].map(e => A.i[i * 4 + e]), [0, 1, 2, 3].map(e => A.w[i * 4 + e] / 255), g);
  }
  for (let k = 0; k < 34; k++) { const g = h1(k + 501), a = g * 40, o = 0.022 * Math.sqrt(h1(k + 77)); lock([mix(-1.155, -1.14, g), mix(0.74, 0.60, h1(k + 31)), Math.cos(a) * o], [Math.sin(a) * 0.25, -0.5, Math.cos(a) * 0.25], mix(0.16, 0.30, h1(k + 5)), 0.014 + 0.008 * g, 0.9, [B('t4'), 0, 0, 0], [1, 0, 0, 0], g); }
  return { V: new Float32Array(V), T: new Uint16Array(T) };
}
export function coatOf(buf, A) { const b = new Uint8Array(buf), at = 8 + A.nv * 6 + A.nt * 6 + A.nv * 15, L = new Uint8Array(A.nv), D = new Int8Array(A.nv * 3); for (let i = 0, v = 0; i < A.nv; i++) { v += b[at + i]; L[i] = v; } for (let e = 0; e < 3; e++) for (let i = 0, v = 0; i < A.nv; i++) { v += b[at + A.nv * (1 + e) + i]; D[i * 3 + e] = v; } return { L, D }; }

export function openBison(buf) {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 16;
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, powerPreference: 'high-performance' }); if (!gl) return null;
  const make = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p)); const at = {}; return [p, n => (n in at ? at[n] : (at[n] = gl.getUniformLocation(p, n)))]; };
  const coat = make(COAT, LIT), hair = make(FUR, LOCK), A = shapeOf(buf), K = coatOf(buf, A), body = gl.createVertexArray(), fur = gl.createVertexArray();
  const put = (a, t = gl.ARRAY_BUFFER) => { gl.bindBuffer(t, gl.createBuffer()); gl.bufferData(t, a, gl.STATIC_DRAW); }, on = (i, n, type, norm, step = 0, from = 0) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, type, norm, step, from); };
  gl.bindVertexArray(body); put(A.p); on(0, 3, gl.SHORT, true); put(A.n); on(1, 3, gl.BYTE, true); put(A.c); on(2, 4, gl.UNSIGNED_BYTE, true); put(A.i); on(3, 4, gl.UNSIGNED_BYTE, false); put(A.w); on(4, 4, gl.UNSIGNED_BYTE, true); put(K.L); on(5, 1, gl.UNSIGNED_BYTE, true); put(K.D); on(6, 3, gl.BYTE, true); put(A.t, gl.ELEMENT_ARRAY_BUFFER);
  const L = locks(A, Array.from(K.L, v => v / 255 * LONG)); gl.bindVertexArray(fur); put(L.V); let o = 0; for (const [i, n] of [[0, 3], [1, 3], [2, 4], [3, 4], [4, 4], [5, 2]]) { on(i, n, gl.FLOAT, false, 80, o); o += n * 4; } put(L.T, gl.ELEMENT_ARRAY_BUFFER);
  return { canvas, gl, locks: L.T.length / 24, lost: () => gl.isContextLost(),
    draw(herd, u, time) {
      const cells = [], lay = (list, W) => { let x = AIR, y = AIR, row = 0; for (const c of list) { if (x + c.w + AIR > W) { x = AIR; y += row + AIR; row = 0; } c.x = x; c.y = y; x += c.w + AIR; row = Math.max(row, c.h); } return y + row + AIR; };
      for (const w of herd) {
        const N = w.body.now, p = u * w.k * SHOW.fine, up = w.z || 0, low = p * 0.5, s = w.body.built.S / TALL; let x0 = 9, x1 = -9, y0 = 9, y1 = -9, gx0 = 9, gx1 = -9, gy0 = 9, gy1 = -9;
        const see = (x, y, z, e, g) => { x0 = Math.min(x0, x - e); x1 = Math.max(x1, x + e); y0 = Math.min(y0, y * FLAT - z - e); y1 = Math.max(y1, y * FLAT - z + e); const X = x + SUN[0] * Math.max(0, z + up), Y = y + SUN[1] * Math.max(0, z + up); gx0 = Math.min(gx0, X - g); gx1 = Math.max(gx1, X + g); gy0 = Math.min(gy0, Y * FLAT - g); gy1 = Math.max(gy1, Y * FLAT + g); };
        for (let i = 0; i < 32; i++) { const e = (i > 8 && i < 14 ? 0.34 : i < 5 ? 0.72 : i < 9 ? 0.52 : FEET.has(i) ? 0.26 : 0.36) * s; see(N[i * 3], N[i * 3 + 1], N[i * 3 + 2], e, e * 1.2); }
        { const [x, y, z] = w.body.nose(); see(x, y, z, 0.2 * s, 0.24 * s); }
        const c = { w: Math.ceil((x1 - x0) * p), h: Math.ceil((y1 - y0) * p) }, d = { w: Math.ceil((gx1 - gx0) * low), h: Math.ceil((gy1 - gy0) * low) }; c.box = [x0, y0, c.w / p, c.h / p]; d.box = [gx0, gy0, d.w / low, d.h / low]; cells.push(c, d);
      }
      const W = Math.min(2048, Math.max(canvas.width, 1024, ...cells.map(c => c.w + 2 * AIR))), H = lay(cells, W); if (canvas.width < W || canvas.height < H) { canvas.width = W; canvas.height = Math.max(canvas.height, Math.min(4096, H + 60)); }
      gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.depthMask(true); gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND);
      const set = ([p, U], w, c, cast) => { gl.useProgram(p); gl.uniform4fv(U('uB'), w.body.M); gl.uniform3fv(U('uLag'), w.body.lag); gl.uniform1f(U('uTime'), time); gl.uniform4f(U('uBox'), ...c.box); gl.uniform4f(U('uCast'), ...SUN, w.z || 0, cast); gl.uniform1f(U('uFace'), w.face || 0); gl.viewport(c.x, canvas.height - c.y - c.h, c.w, c.h); };
      herd.forEach((w, i) => {
        const p = u * w.k * SHOW.fine, v = w.body.v, a = w.body.a, size = w.body.built.S / TALL, full = Math.max(SHOW.least, Math.min(SHOW.shells - Math.max(0, herd.length - 3), Math.round(p * 0.15))); for (const cast of [1, 0]) {
          const c = cells[i * 2 + cast]; set(coat, w, c, cast); const U = coat[1]; gl.uniform1f(U('uWind'), Math.min(1, v / 11)); gl.uniform1f(U('uSize'), size); gl.uniform1f(U('uSink'), cast ? -9 : w.sink || -9); gl.uniform1f(U('uDots'), Math.max(52, Math.min(120, p * size * 0.9))); gl.uniform1f(U('uSnow'), w.snow || 0); gl.uniform3f(U('uTint'), ...(w.tint || [1, 1, 1])); gl.bindVertexArray(body);
          for (let s = 0, n = cast ? 0 : full; s <= n; s++) { gl.uniform1f(U('uShell'), cast ? 0.6 : s / n); gl.drawElements(gl.TRIANGLES, A.nt * 3, gl.UNSIGNED_SHORT, 0); }
          set(hair, w, c, cast); { const U = hair[1]; gl.uniform3f(U('uBack'), -Math.sin(a), -Math.cos(a), 0.12); gl.uniform1f(U('uWind'), Math.min(0.5, 0.05 + v / 20)); gl.uniform1f(U('uShort'), 1 - size > 0.05 ? (1 - size) * 1.2 : 0); gl.uniform1f(U('uThick'), Math.max(1, 1.5 / (0.036 * p) * 0.55)); gl.uniform3f(U('uRoot'), 0.022, 0.013, 0.009); gl.uniform3f(U('uTip'), 0.085, 0.048, 0.027); gl.bindVertexArray(fur); gl.drawElements(gl.TRIANGLES, L.T.length, gl.UNSIGNED_SHORT, 0); }
        } });
      return herd.map((w, i) => { const [a, b] = cells.slice(i * 2, i * 2 + 2); return { it: [a.x, a.y, a.w, a.h], box: a.box, dark: [b.x, b.y, b.w, b.h], floor: b.box }; });
    } };
}

let ONE = null, lost = 0, own = 60; const alone = pictures(), along = pictures();
resting(() => { const it = ONE; ONE = null; return it && it.gl; });
export function theBison(buf) {
  if (SHOW.off || typeof document === 'undefined') return null;
  if (ONE && ONE.lost()) { ONE = null; if (lost++ > 2) SHOW.off = true; }
  if (!ONE && buf && !SHOW.off) try { ONE = openBison(buf); if (!ONE) SHOW.off = true; else if (!HORSES.any && noChip(ONE.gl)) { ONE = null; SHOW.off = true; } } catch (e) { ONE = null; SHOW.off = true; SHOW.why = String(e && e.message || e); }
  return ONE;
}
export function ease(q, r, own) { if (!(r > 0) || r >= Math.min(40, own * 0.8)) return; if (q.shells > 5) q.shells -= 3; else if (q.fine > 0.55) q.fine -= 0.2; else if (r < Math.min(24, own * 0.6)) q.off = true; }
export const pace = (now, some = true) => { if (!some) own = alone(now) || own; else { const r = along(now); if (ONE && !HORSES.any) ease(SHOW, r, own); } };
