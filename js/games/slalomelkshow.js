import { noChip, pictures } from './slalomheadshow.js';
import { HEAD, HAIR, SHOW as HORSES, ease, shapeOf } from './slalomhorseshow.js';
import { BONES, FLAT } from './slalomhorsebody.js';
import { BULL } from './slalomelkbody.js';
import { resting } from './slalomrest.js';

const FEET = new Set(['lho', 'rho', 'lft', 'rft'].map(b => BONES.indexOf(b))), AIR = 3, SKULL = BONES.indexOf('head');
export const SHOW = { fine: 1, off: false, why: null }, SUN = [1.75, 0.5];
const TIPS = [[0.93, 1.35, 0.11], [0.72, 1.62, 0.24], [0.52, 1.83, 0.28], [0.30, 1.95, 0.29], [0.01, 1.90, 0.27], [0.2, 1.6, 0.3]].flatMap(([f, u, r]) => [[f, u, r], [f, u, -r]]).map(p => p.map(v => v * BULL.tall));

const LIGHT = `const vec3 SUN = normalize(vec3(${-SUN[0]}, ${-SUN[1]}, .92)), SEE = vec3(0., .7071, .7071); uniform vec4 uCast; out vec4 o;
vec3 light(vec3 n, float ao, float wrap, float lit){ float up = n.z * .5 + .5, k = clamp((dot(n, SUN) + wrap) / (1. + wrap), 0., 1.), g = clamp((dot(n, normalize(vec3(-.35, -.1, 1.))) + .7) / 1.7, 0., 1.);
  vec3 day = vec3(3.05, 2.28, 1.42) * k * mix(ao, 1., .25) + mix(vec3(1.18, 1.02, .98), vec3(.56, .72, 1.10), up) * mix(ao * ao, ao, .6) * 1.06, dark = (vec3(1.10, 1.12, 1.18) * g * g + vec3(.40, .42, .47)) * mix(ao * ao, ao, .4); return mix(dark, day, lit); }
vec4 done(vec3 c, float a){ c = c / (1. + max(c.r, max(c.g, c.b)) * .16); return vec4(sqrt(clamp(c, 0., 1.)) * a, a); }
`, DAWN = `uniform vec4 uDawn; float dawn(vec3 p){ return smoothstep(-1., 1., (uDawn.x - p.y - p.x * uDawn.y + p.z * uDawn.z) * uDawn.w); }
`;
const SKIN = HAIR.slice(HAIR.indexOf('uniform vec4 uB[96]'), HAIR.indexOf('uniform vec3 uLag'));
const COAT = `${HEAD}layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 aC; layout(location=3) in vec4 aI; layout(location=4) in vec4 aW;
${SKIN}${DAWN}uniform float uTall; out vec3 vN, vB; out vec4 vC; out float vL, vZ;
void main(){ mat3x4 m = bones(aI, aW); vec3 b = aP * 2., p = vec4(b * uTall, 1.) * m; vN = normalize(vec4(aN, 0.) * m); vB = b; vC = aC; vL = dawn(p); vZ = p.z; gl_Position = seen(p); }`;
const LIT = `${HEAD}in vec3 vN, vB; in vec4 vC; in float vL, vZ; uniform vec3 uTint; uniform float uSink; ${LIGHT}
float h1(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(h1(i), h1(i + vec3(1,0,0)), f.x), mix(h1(i + vec3(0,1,0)), h1(i + vec3(1,1,0)), f.x), f.y), mix(mix(h1(i + vec3(0,0,1)), h1(i + vec3(1,0,1)), f.x), mix(h1(i + vec3(0,1,1)), h1(i + vec3(1,1,1)), f.x), f.y), f.z); }
void main(){
  if (vZ < uSink) discard; if (uCast.w > 0.) { o = vec4(1.); return; }
  vec3 n = normalize(vN), c = vC.rgb * vC.rgb; if (dot(n, SEE) < -.3) n = -n; float ao = vC.a, w = n3(vB * vec3(34., 60., 60.)) - .5, w2 = n3(vB * 15.) - .5; bool eye = max(c.r, c.g) < .0002;
  n = normalize(n + (vec3(w, w2, w) * .30)); c *= uTint * (1. + .42 * w + .30 * w2);
  vec3 hv = normalize(SUN + SEE); float nz = clamp(dot(n, SEE), 0., 1.), sun = smoothstep(-.05, .25, dot(n, SUN)) * vL, gloss = pow(clamp(dot(n, hv), 0., 1.), 9.) * .045, rim = pow(1. - nz, 2.6) * clamp(dot(n, SUN) + .5, 0., 1.);
  vec3 y = c * light(n, ao, .18, vL) + vec3(1.7, 1.25, .78) * (gloss * sun + rim * .62 * ao * ao * vL) * ao * (.35 + c * 2.2) + vec3(.42, .60, .95) * pow(1. - nz, 4.) * .16 * ao * ao;
  if (eye) { float up = clamp(dot(n, normalize(vec3(-.45, .1, .9))), 0., 1.); y = vec3(.018, .010, .008) + vec3(2.4) * pow(up, 40.) * (.35 + .65 * vL) + vec3(.10, .15, .24) * pow(clamp(n.z, 0., 1.), 3.); }
  o = done(y, 1.); }`;
const LOCK = `${HEAD}in vec3 vT, vN; in vec4 vH; in float vO, vL; uniform vec3 uRoot, uTip, uTint; ${LIGHT}
void main(){ float t = vH.x, v = vH.y, r = vH.z, s = sin(v * 5. + r * 50.) * .5 + sin(v * 11. + r * 90.) * .3; float a = clamp((1. - abs(v) * mix(.8, 1.3, t) - smoothstep(.6, 1., t + s * .16) * .9) * 4. + .2, 0., 1.); if (a < .12) discard; if (uCast.w > 0.) { o = vec4(1.); return; }

  vec3 T = normalize(vT), n = normalize(vN); if (dot(n, SEE) < -.2) n = -n; float l = dot(T, SUN); n = normalize(n + SUN * .25 * sqrt(max(0., 1. - l * l)));
  o = done(mix(uRoot, uTip, clamp(t * .8 + (r - .5) * .6 + s * .12, 0., 1.)) * uTint * (.80 + .34 * s) * mix(.62, 1.05, smoothstep(0., .5, t)) * light(n, vO, .22, vL), a); }`;
const FUR = HAIR.replace('out float vO;', `out float vO, vL; out vec3 vN; ${DAWN}`).replace('vT = T;', 'vT = T; vL = dawn(R); vN = normalize(vec4(aD + vec3(.42, .30, 0.), 0.) * m);').replace('g += uLag', 'g += .6 * uLag');

const h1 = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }, mix = (a, b, t) => a + (b - a) * t;
function mane(A, tall, many, long, pale) {
  const V = [], T = [], root = []; let n = 0;
  for (let i = 0; i < A.nv; i++) {
    let w = 0; for (let e = 0; e < 4; e++) { const b = A.i[i * 4 + e]; if (b === 3 || b === 4) w += A.w[i * 4 + e] / 255; else if (b === 2) w += 0.35 * A.w[i * 4 + e] / 255; else if (b === SKULL) w += 0.2 * A.w[i * 4 + e] / 255; }
    const c = i * 4; if (w > 0.4 && (pale ? A.c[c] > 150 : A.c[c] < 105) && A.c[c + 3] > 90) root.push([h1(i + 3), i, w]);
  }
  root.sort((a, b) => a[0] - b[0]);
  for (const [r, i, w] of root.slice(0, many)) {
    const p = [0, 1, 2].map(e => A.p[i * 3 + e] / 32767 * 2 * tall), q = [0, 1, 2].map(e => A.n[i * 3 + e] / 127), under = Math.max(0, -q[1] * 0.8 + q[0] * 0.75), d = [q[0] * 0.55 - 0.42, q[1] * 0.55 - 0.30, q[2] * 0.62], L = long * (0.55 + 0.75 * under) * mix(0.75, 1.2, h1(i + 11)) * w, at = n, wide = (0.010 + 0.009 * r) * tall / 1.5, shade = mix(0.6, 1, A.c[i * 4 + 3] / 255);
    [0, 0.25, 0.5, 0.75, 1].forEach((t, j) => { for (const e of [-1, 1]) V.push(p[0] - q[0] * 0.012, p[1] - q[1] * 0.012, p[2] - q[2] * 0.012, ...d, L, t, e * wide * (j ? 1 : 0.8), shade, ...[0, 1, 2, 3].map(e => A.i[i * 4 + e]), ...[0, 1, 2, 3].map(e => A.w[i * 4 + e] / 255), r, j); n += 2; if (j) { const a = at + j * 2 - 2; T.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } });
  }
  return { V: new Float32Array(V), T: new Uint16Array(T) };
}

export function openElk(bufs) {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 16;
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, powerPreference: 'high-performance' }); if (!gl) return null;
  const make = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p)); const at = {}; return [p, n => (n in at ? at[n] : (at[n] = gl.getUniformLocation(p, n)))]; };
  const coat = make(COAT, LIT), hair = make(FUR, LOCK);
  const put = (a, t = gl.ARRAY_BUFFER) => { gl.bindBuffer(t, gl.createBuffer()); gl.bufferData(t, a, gl.STATIC_DRAW); }, on = (i, n, type, norm, step = 0, from = 0) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, type, norm, step, from); };
  const kinds = Object.fromEntries(Object.entries(bufs).map(([name, { buf, tall, many, long, pale, tips }]) => {
    const A = shapeOf(buf), body = gl.createVertexArray(), fur = gl.createVertexArray();
    gl.bindVertexArray(body); put(A.p); on(0, 3, gl.SHORT, true); put(A.n); on(1, 3, gl.BYTE, true); put(A.c); on(2, 4, gl.UNSIGNED_BYTE, true); put(A.i); on(3, 4, gl.UNSIGNED_BYTE, false); put(A.w); on(4, 4, gl.UNSIGNED_BYTE, true); put(A.t, gl.ELEMENT_ARRAY_BUFFER);
    const L = mane(A, tall, many, long, pale); gl.bindVertexArray(fur); put(L.V); let o = 0; for (const [i, n] of [[0, 3], [1, 3], [2, 4], [3, 4], [4, 4], [5, 2]]) { on(i, n, gl.FLOAT, false, 80, o); o += n * 4; } put(L.T, gl.ELEMENT_ARRAY_BUFFER);
    return [name, { body, fur, n: A.nt * 3, m: L.T.length, tall, tips: tips || (name === 'bull' ? TIPS : null), under: pale ? 0.12 : 0 }];
  }));
  return { canvas, gl, lost: () => gl.isContextLost(),
    draw(herd, u, time) {
      const cells = [], lay = (list, W) => { let x = AIR, y = AIR, row = 0; for (const c of list) { if (x + c.w + AIR > W) { x = AIR; y += row + AIR; row = 0; } c.x = x; c.y = y; x += c.w + AIR; row = Math.max(row, c.h); } return y + row + AIR; };
      for (const w of herd) {
        const N = w.body.now, p = u * w.k * SHOW.fine, up = w.z || 0, low = p * 0.5, s = w.body.built.S / 1.5, sun = w.cast || SUN; let x0 = 9, x1 = -9, y0 = 9, y1 = -9, gx0 = 9, gx1 = -9, gy0 = 9, gy1 = -9;
        const see = (x, y, z, e, g) => { x0 = Math.min(x0, x - e); x1 = Math.max(x1, x + e); y0 = Math.min(y0, y * FLAT - z - e); y1 = Math.max(y1, y * FLAT - z + e); const X = x + sun[0] * Math.max(0, z + up), Y = y + sun[1] * Math.max(0, z + up); gx0 = Math.min(gx0, X - g); gx1 = Math.max(gx1, X + g); gy0 = Math.min(gy0, Y * FLAT - g); gy1 = Math.max(gy1, Y * FLAT + g); };
        for (let i = 0; i < 32; i++) { const e = (i > 8 && i < 14 ? 0.12 : i < 5 ? 0.46 : i < 9 ? 0.30 : FEET.has(i) ? 0.26 : 0.24) * s; see(N[i * 3], N[i * 3 + 1], N[i * 3 + 2], e, e * 1.25); }
        if (kinds[w.kind].tips) for (const t of kinds[w.kind].tips) { const [x, y, z] = w.body.at(SKULL, t); see(x, y, z, 0.05, 0.06); }
        { const [x, y, z] = w.body.nose(); see(x, y, z, 0.12 * s, 0.14 * s); }
        y1 += kinds[w.kind].under;
        const c = { w: Math.ceil((x1 - x0) * p), h: Math.ceil((y1 - y0) * p) }, d = { w: Math.ceil((gx1 - gx0) * low), h: Math.ceil((gy1 - gy0) * low) }; c.box = [x0, y0, c.w / p, c.h / p]; d.box = [gx0, gy0, d.w / low, d.h / low]; cells.push(c, d);
      }
      const W = Math.min(2048, Math.max(canvas.width, 1024, ...cells.map(c => c.w + 2 * AIR))), H = lay(cells, W); if (canvas.width < W || canvas.height < H) { canvas.width = W; canvas.height = Math.max(canvas.height, Math.min(4096, H + 60)); }
      gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.depthMask(true); gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND);
      const set = ([p, U], w, c, cast) => { gl.useProgram(p); gl.uniform4fv(U('uB'), w.body.M); gl.uniform4f(U('uBox'), ...c.box); gl.uniform4f(U('uCast'), ...(w.cast || SUN), w.z || 0, cast); gl.uniform4f(U('uDawn'), ...(w.dawn || [1e4, 0]), 1.6, 0.55); gl.uniform1f(U('uSink'), cast ? -9 : w.sink || -9); gl.uniform3f(U('uTint'), ...(w.tint || [1, 1, 1])); gl.viewport(c.x, canvas.height - c.y - c.h, c.w, c.h); };
      herd.forEach((w, i) => {
        const p = u * w.k * SHOW.fine, K = kinds[w.kind]; for (const cast of [1, 0]) {
          const c = cells[i * 2 + cast]; if (!cast) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); set(coat, w, c, cast); gl.uniform1f(coat[1]('uTall'), K.tall); gl.bindVertexArray(K.body); gl.drawElements(gl.TRIANGLES, K.n, gl.UNSIGNED_SHORT, 0);
          if (!cast && !w.bare) { set(hair, w, c, cast); const U = hair[1], a = w.body.a, v = w.body.v; gl.uniform3fv(U('uLag'), w.body.lag); gl.uniform3f(U('uBack'), -Math.sin(a), -Math.cos(a), 0.12); gl.uniform1f(U('uTime'), time); gl.uniform1f(U('uWind'), Math.min(0.55, 0.04 + v / 18)); gl.uniform1f(U('uThick'), Math.max(1, 1.5 / (0.03 * p) * 0.55)); gl.uniform3f(U('uRoot'), ...w.hair[0]); gl.uniform3f(U('uTip'), ...w.hair[1]); gl.bindVertexArray(K.fur); gl.drawElements(gl.TRIANGLES, K.m, gl.UNSIGNED_SHORT, 0); }
          gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
        } });
      return herd.map((w, i) => { const [a, b] = cells.slice(i * 2, i * 2 + 2); return { it: [a.x, a.y, a.w, a.h], box: a.box, dark: [b.x, b.y, b.w, b.h], floor: b.box }; });
    } };
}

let ONE = null, lost = 0, own = 60, whose = 'elk'; const alone = pictures(), along = pictures();
resting(() => { const it = ONE; ONE = null; return it && it.gl; });
export function theElk(bufs, who = 'elk') {
  if (SHOW.off || typeof document === 'undefined') return null;
  if (ONE && ONE.lost()) { ONE = null; if (lost++ > 2) SHOW.off = true; }
  if (ONE && whose !== who) { const e = ONE.gl.getExtension('WEBGL_lose_context'); ONE = null; if (e) e.loseContext(); } whose = who;
  if (!ONE && bufs && !SHOW.off) try { ONE = openElk(bufs); if (!ONE) SHOW.off = true; else if (!HORSES.any && noChip(ONE.gl)) { ONE = null; SHOW.off = true; } } catch (e) { ONE = null; SHOW.off = true; SHOW.why = String(e && e.message || e); }
  return ONE;
}
export const pace = (now, some = true) => { if (!some) own = alone(now) || own; else { const r = along(now); if (ONE && !HORSES.any) ease(SHOW, r, own); } };
