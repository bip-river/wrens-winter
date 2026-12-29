import { noChip, pictures } from './slalomheadshow.js';
import { HEAD, HAIR, SHOW as HORSES, ease, shapeOf } from './slalomhorseshow.js';
import { BONES, FLAT } from './slalomhorsebody.js';
import { resting } from './slalomrest.js';

export const RISE = 0.7; const TO = [RISE, FLAT].map(v => (v / Math.hypot(RISE, FLAT)).toFixed(4));

const COATS = 9, FEET = new Set(['lho', 'rho', 'lft', 'rft'].map(b => BONES.indexOf(b))), AIR = 3, LOIN = BONES.indexOf('loin'), CHEST = BONES.indexOf('chest');
export const SHOW = { fine: 1, off: false, why: null }, SUN = [-1.35, 1.75];
const LIGHT = `const vec3 SUN = normalize(vec3(${-SUN[0]}, ${-SUN[1]}, 1.)), SEE = vec3(0., ${TO[0]}, ${TO[1]}); uniform vec4 uCast; uniform float uLit; out vec4 o;
vec3 light(vec3 n, float ao, float wrap){ float up = n.z * .5 + .5, k = clamp((dot(n, SUN) + wrap) / (1. + wrap), 0., 1.);
  vec3 sky = mix(vec3(.80, .74, .76), vec3(.50, .68, 1.06), up) * mix(ao * ao, ao, .5), day = vec3(3.15, 2.42, 1.62) * k * mix(ao, 1., .3) + sky * .98, shade = sky * vec3(.98, 1.02, 1.10) * 1.12; return mix(shade, day, uLit); }
vec4 done(vec3 c, float a){ c = c / (1. + max(c.r, max(c.g, c.b)) * .16); return vec4(sqrt(clamp(c, 0., 1.)) * a, a); }
`;
const high = s => s.replace('float d = -(p.y + p.z) * .2;', `float d = -(p.y * ${TO[0]} + p.z * ${TO[1]}) * .2;`).replace(`(p.y * ${FLAT} - p.z - uBox.y)`, `(p.y * ${FLAT} - p.z * ${RISE.toFixed(2)} - uBox.y)`).replace('vec3(0., .7071, .7071)', `vec3(0., ${TO[0]}, ${TO[1]})`);
const SKIN = high(HAIR.slice(HAIR.indexOf('uniform vec4 uB[96]'), HAIR.indexOf('uniform vec3 uLag')));
const COAT = `${HEAD}layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 aC; layout(location=3) in vec4 aI; layout(location=4) in vec4 aW;
${SKIN}uniform float uTall, uCoats, uFrom; uniform vec3 uLag[32]; out vec3 vN, vB; out vec4 vC; out float vZ, vL, vT;

float ss(float a, float b, float v){ return smoothstep(a, b, v); }
float long_(vec3 b, vec3 n){ float side = abs(b.z), body = ss(.50, .72, b.y) * (1. - ss(.36, .46, b.x)), hump = ss(1.0, 1.16, b.y) * (1. - ss(.16, .26, abs(b.x + .03))), neck = ss(.36, .50, b.x) * (1. - ss(.86, .90, b.x)), throat = neck * ss(.1, .7, n.x * ss(.6, .95, b.y) - n.y), crest = neck * ss(.3, .9, n.y - n.x * ss(.6, .95, b.y));
  float tuft = ss(-.525, -.54, b.x) * ss(.56, .50, b.y); float shoulder = exp(-pow((b.x - .30) / .11, 2.) - pow((b.y - .82) / .15, 2.)), thigh = exp(-pow((b.x + .36) / .13, 2.) - pow((b.y - .74) / .13, 2.)), head = ss(.86, .93, b.x), crown = head * ss(1.19, 1.24, b.y);
  return max(max(max(.0065, .017 * body), max(.050 * hump, .022 * neck)), max(max(.042 * throat, .036 * crest), max(max(.030 * shoulder, .026 * thigh), max(.026 * crown, .034 * tuft)))) * mix(1., .7, head); }
void main(){ mat3x4 m = bones(aI, aW); vec3 b = aP * 2.; float l = long_(b, aN), t = uCoats > 0. ? (float(gl_InstanceID) + uFrom) / uCoats : 0.; vec3 g = vec3(0.); for (int i = 0; i < 4; i++) g += uLag[int(aI[i] + .5)] * aW[i];
  vec3 p = vec4(b * uTall, 1.) * m; vN = normalize(vec4(aN, 0.) * m); p += (vN * (1. - .35 * t) + (vec3(0., 0., -.55) + g * .8) * t) * l * t * uTall; vB = b; vC = aC; vZ = p.z; vL = l; vT = t; gl_Position = seen(p); gl_Position.z -= .0008 * t; }`;
const LIT = `${HEAD}in vec3 vN, vB; in vec4 vC; in float vZ, vL, vT; uniform vec3 uTint, uBand; uniform float uSink, uCoats, uDots; ${LIGHT}
float h1(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(h1(i), h1(i + vec3(1,0,0)), f.x), mix(h1(i + vec3(0,1,0)), h1(i + vec3(1,1,0)), f.x), f.y), mix(mix(h1(i + vec3(0,0,1)), h1(i + vec3(1,0,1)), f.x), mix(h1(i + vec3(0,1,1)), h1(i + vec3(1,1,1)), f.x), f.y), f.z); }
void main(){
  if (vZ < uSink) discard; if (uCast.w > 0.) { o = vec4(1.); return; }
  vec3 n = normalize(vN), c = vC.rgb * vC.rgb, b = vB; float ao = vC.a, wool = smoothstep(.62, .95, b.y) * step(b.x, .72), w = n3(b * mix(vec3(70., 46., 70.), vec3(38., 105., 90.), wool)) - .5, w2 = n3(b * 6.5) - .5; bool eye = max(c.r, c.g) < .0002;

  float F = min(74., uDots * .42), k = h1(floor(b * F)), far = length(fract(b * F) - .5), deep = smoothstep(.012, .034, vL), cover = 1.; if (vT > 0.) { if (eye) discard; cover = clamp((.42 + .58 * k - vT) * 5., 0., 1.) * clamp((.92 - .42 * vT - far) * 5., 0., 1.); if (cover < .1) discard; }
  n = normalize(n + (vec3(w, .5 * w2, w) * mix(.12, .26, wool))); c *= mix(uTint, vec3(1.), .25 * smoothstep(.1, .02, c.r)) * (1. + mix(.16, .30, wool) * w + .20 * w2); c *= mix(1., mix(.60, 1.22, vT), .35 + .65 * deep) * (.92 + .16 * k); n = normalize(n + (vec3(k, h1(floor(b * F) + 7.), h1(floor(b * F) + 13.)) - .5) * .38 * vT);

  if (uBand.r >= 0.) { vec2 q = b.xy - vec2(.900, 1.180), a = vec2(.9722, -.2341); float s = dot(q, a), up = dot(q, vec2(.2341, .9722)), nose = step(.62, b.x) * step(.9, b.y) * smoothstep(.0085, .0055, abs(s - .172 + up * .12)), poll = step(.9, b.y) * smoothstep(.0085, .0055, abs(s - .022 - up * .55)) * step(up, .055), cheek = step(.9, b.y) * step(.022, s) * step(s, .172) * smoothstep(.0068, .0042, abs(up + .036 - .10 * (s - .02))) * step(.018, abs(b.z)); float k = max(nose, max(poll, cheek)); c = mix(c, uBand * (.75 + .5 * step(.5, fract(s * 60. + up * 60.))), k); }
  vec3 hv = normalize(SUN + SEE); float nz = clamp(dot(n, SEE), 0., 1.), sun = smoothstep(-.05, .25, dot(n, SUN)) * uLit, gloss = pow(clamp(dot(n, hv), 0., 1.), 9.) * .035, rim = pow(1. - nz, 2.4) * clamp(dot(n, SUN) + .45, 0., 1.);
  vec3 y = c * light(n, ao, .20) + vec3(1.7, 1.30, .85) * (gloss * sun + rim * .38 * ao * ao * uLit) * ao * (.30 + c * 1.6) + vec3(.42, .60, .95) * pow(1. - nz, 4.) * .12 * ao * ao;
  if (eye) { float up = clamp(dot(n, normalize(vec3(.45, .1, .9))), 0., 1.); y = vec3(.020, .012, .009) + vec3(2.4) * pow(up, 40.) * (.35 + .65 * uLit) + vec3(.10, .15, .24) * pow(clamp(n.z, 0., 1.), 3.); }
  o = done(y, cover); }`;
const LOCK = `${HEAD}in vec3 vT, vN; in vec4 vH; in float vO; uniform vec3 uRoot, uTip, uFlank, uTint; ${LIGHT}
void main(){ float t = vH.x, v = vH.y, r = vH.z, s = sin(v * 5. + r * 50.) * .5 + sin(v * 11. + r * 90.) * .3; float a = clamp((1. - abs(v) * mix(.8, 1.3, t) - smoothstep(.55, 1., t + s * .18) * .9) * 4. + .2, 0., 1.); if (a < .12) discard; if (uCast.w > 0.) { o = vec4(1.); return; }
  vec3 T = normalize(vT), n = normalize(vN); if (dot(n, SEE) < -.2) n = -n; float l = dot(T, SUN); n = normalize(n + SUN * .25 * sqrt(max(0., 1. - l * l)));
  o = done(mix(uFlank, mix(uRoot, uTip, clamp(t * .8 + (r - .5) * .7 + s * .14, 0., 1.)), vH.w) * uTint * (.80 + .34 * s) * mix(.66, 1.08, smoothstep(0., .5, t)) * light(n, vO, .25), a); }`;
const FUR = high(HAIR).replace('out float vO;', 'out float vO; out vec3 vN;').replace('vT = T;', 'vT = T; vN = normalize(vec4(aD + vec3(.42, .30, 0.), 0.) * m);').replace('g += uLag', 'g += .6 * uLag');

const h1 = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }, mix = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
function woolAt(f, u, r, nf, nu) {
  const side = Math.abs(r), hump = ss(1.03, 1.14, u) * ss(0.24, 0.12, Math.abs(f)), neck = ss(0.40, 0.52, f) * ss(1.14, 1.02, u), throat = neck * ss(0.15, 0.75, nf * ss(0.6, 0.95, u) - nu * ss(1.0, 0.7, u)), crest = neck * ss(0.4, 0.9, nu * ss(1.0, 0.7, u) - nf * ss(0.6, 0.95, u));
  const shoulder = Math.exp(-(((f - 0.325) / 0.085) ** 2) - (((u - 0.80) / 0.13) ** 2)) * ss(0.02, 0.07, side), thigh = Math.exp(-(((f + 0.36) / 0.10) ** 2) - (((u - 0.72) / 0.10) ** 2)) * ss(0.03, 0.08, side), crown = ss(1.20, 1.235, u) * ss(0.98, 0.93, f) * ss(0.86, 0.90, f), tuft = f < -0.53 && u < 0.53 ? 1 : 0;
  const dark = [0, 0.082 * throat * ss(0.95, 0.88, f) * mix(0.5, 1, ss(0.74, 0.95, u)), 0, 0, 0], own = [0, 0], L = Math.max(...dark, ...own); return [L, L ? Math.max(...dark) / L * ss(0.1, 0.6, Math.max(hump, throat, crest, crown, tuft)) : 0];
}
function wool(A, tall, many) {
  const V = [], T = [], root = []; let n = 0;
  for (let i = 0; i < A.nv; i++) { const p = [0, 1, 2].map(e => A.p[i * 3 + e] / 32767 * 2), q = [0, 1, 2].map(e => A.n[i * 3 + e] / 127), [L, dark] = woolAt(...p, q[0], q[1]); if (L > 0.018) root.push([h1(i + 3) - L * 6, i, p, q, L, dark]); }
  root.sort((a, b) => a[0] - b[0]);
  for (let j = 0; j < many && root.length; j++) {
    const [, i, p, q, L0, dark] = root[j % root.length], r = h1(j * 1.7 + 5), a = h1(j * 3.1) - 0.5, b = h1(j * 5.3) - 0.5, s = j < root.length ? 0 : 0.022, at = p.map((v, e) => (v + s * (e === 0 ? a : e === 1 ? b : 0) * (1 - Math.abs(q[e])) - q[e] * 0.008) * tall), d = [q[0] * 0.5 - 0.30, q[1] * 0.45 - 0.42, q[2] * 0.62], L = L0 * tall * mix(0.65, 1.2, h1(j + 11)), wide = (0.0095 + 0.010 * r) * tall / 1.5, shade = mix(0.65, 1, A.c[i * 4 + 3] / 255), from = n;
    [0, 0.25, 0.5, 0.75, 1].forEach((t, k) => { for (const e of [-1, 1]) V.push(...at, ...d, L, t, e * wide * (k ? 1 : 0.8), shade, ...[0, 1, 2, 3].map(e => A.i[i * 4 + e]), ...[0, 1, 2, 3].map(e => A.w[i * 4 + e] / 255), r, dark); n += 2; if (k) { const v = from + k * 2 - 2; T.push(v, v + 1, v + 2, v + 1, v + 3, v + 2); } });
  }
  return { V: new Float32Array(V), T: new Uint16Array(T) };
}

export function openCamels(buf, { tall, many = 1500 }) {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 16;
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, powerPreference: 'high-performance' }); if (!gl) return null;
  const make = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p)); const U = {}; return [p, n => (n in U ? U[n] : (U[n] = gl.getUniformLocation(p, n)))]; };
  const coat = make(COAT, LIT), hair = make(FUR, LOCK);
  const put = (a, t = gl.ARRAY_BUFFER) => { gl.bindBuffer(t, gl.createBuffer()); gl.bufferData(t, a, gl.STATIC_DRAW); }, on = (i, n, type, norm, step = 0, from = 0) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, type, norm, step, from); };
  const A = shapeOf(buf), body = gl.createVertexArray(), fur = gl.createVertexArray();
  gl.bindVertexArray(body); put(A.p); on(0, 3, gl.SHORT, true); put(A.n); on(1, 3, gl.BYTE, true); put(A.c); on(2, 4, gl.UNSIGNED_BYTE, true); put(A.i); on(3, 4, gl.UNSIGNED_BYTE, false); put(A.w); on(4, 4, gl.UNSIGNED_BYTE, true); put(A.t, gl.ELEMENT_ARRAY_BUFFER);
  const L = wool(A, tall, many); gl.bindVertexArray(fur); put(L.V); let o = 0; for (const [i, n] of [[0, 3], [1, 3], [2, 4], [3, 4], [4, 4], [5, 2]]) { on(i, n, gl.FLOAT, false, 80, o); o += n * 4; } put(L.T, gl.ELEMENT_ARRAY_BUFFER);
  return { canvas, gl, lost: () => gl.isContextLost(),
    draw(herd, u, time) {
      const cells = [], lay = (list, W) => { let x = AIR, y = AIR, row = 0; for (const c of list) { if (x + c.w + AIR > W) { x = AIR; y += row + AIR; row = 0; } c.x = x; c.y = y; x += c.w + AIR; row = Math.max(row, c.h); } return y + row + AIR; };
      for (const w of herd) {
        const N = w.body.now, p = u * w.k * SHOW.fine, up = w.z || 0, low = p * 0.5, s = w.body.built.S / 1.5; let x0 = 9, x1 = -9, y0 = 9, y1 = -9, gx0 = 9, gx1 = -9, gy0 = 9, gy1 = -9;
        const see = (x, y, z, e, g) => { x0 = Math.min(x0, x - e); x1 = Math.max(x1, x + e); y0 = Math.min(y0, y * FLAT - z * RISE - e); y1 = Math.max(y1, y * FLAT - z * RISE + e); const X = x + SUN[0] * Math.max(0, z + up), Y = y + SUN[1] * Math.max(0, z + up); gx0 = Math.min(gx0, X - g); gx1 = Math.max(gx1, X + g); gy0 = Math.min(gy0, Y * FLAT - g); gy1 = Math.max(gy1, Y * FLAT + g); };
        for (let i = 0; i < 32; i++) { const e = (i > 8 && i < 14 ? 0.14 : i < 5 ? 0.42 : i < 9 ? 0.26 : FEET.has(i) ? 0.26 : 0.22) * s; see(N[i * 3], N[i * 3 + 1], N[i * 3 + 2], e, e * 1.25); }
        for (const [b, q] of [[LOIN, [-0.06, 1.2, 0]], [CHEST, [0.06, 1.2, 0]]]) { const [x, y, z] = w.body.at(b, q.map(v => v * tall)); see(x, y, z, 0.12 * s, 0.16 * s); }
        { const [x, y, z] = w.body.nose(); see(x, y, z, 0.12 * s, 0.14 * s); }
        const c = { w: Math.ceil((x1 - x0) * p), h: Math.ceil((y1 - y0) * p) }, d = { w: Math.ceil((gx1 - gx0) * low), h: Math.ceil((gy1 - gy0) * low) }; c.box = [x0, y0, c.w / p, c.h / p]; d.box = [gx0, gy0, d.w / low, d.h / low]; cells.push(c, d);
      }
      const W = Math.min(2048, Math.max(canvas.width, 1024, ...cells.map(c => c.w + 2 * AIR))), H = lay(cells, W); if (canvas.width < W || canvas.height < H) { canvas.width = W; canvas.height = Math.max(canvas.height, Math.min(4096, H + 60)); }
      gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.depthMask(true); gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND);
      const set = ([p, U], w, c, cast) => { gl.useProgram(p); gl.uniform4fv(U('uB'), w.body.M); gl.uniform4f(U('uBox'), ...c.box); gl.uniform4f(U('uCast'), ...SUN, w.z || 0, cast); gl.uniform1f(U('uLit'), w.lit ?? 1); gl.uniform1f(U('uSink'), cast ? -9 : w.sink || -9); gl.uniform3f(U('uTint'), ...(w.tint || [1, 1, 1])); gl.viewport(c.x, canvas.height - c.y - c.h, c.w, c.h); };
      herd.forEach((w, i) => {
        const p = u * w.k * SHOW.fine; for (const cast of [1, 0]) {
          const c = cells[i * 2 + cast]; if (!cast) { gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); } set(coat, w, c, cast); gl.uniform1f(coat[1]('uTall'), tall); gl.uniform3f(coat[1]('uBand'), ...(w.band || [-1, 0, 0])); gl.uniform3fv(coat[1]('uLag'), w.body.lag); gl.uniform1f(coat[1]('uDots'), p * tall); gl.uniform1f(coat[1]('uCoats'), cast ? 1 : COATS); gl.uniform1f(coat[1]('uFrom'), cast ? 0.7 : 0); gl.bindVertexArray(body); gl.drawElementsInstanced(gl.TRIANGLES, A.nt * 3, gl.UNSIGNED_SHORT, 0, cast ? 1 : COATS + 1);
          if (!cast) { set(hair, w, c, cast); const U = hair[1], a = w.body.a, v = w.body.v; gl.uniform3fv(U('uLag'), w.body.lag); gl.uniform3f(U('uBack'), -Math.sin(a), -Math.cos(a), 0.12); gl.uniform1f(U('uTime'), time); gl.uniform1f(U('uWind'), Math.min(0.5, 0.07 + v / 18)); gl.uniform1f(U('uShort'), w.young ? 0.7 : 0); gl.uniform1f(U('uThick'), Math.max(1, 1.5 / (0.03 * p) * 0.55)); gl.uniform3f(U('uRoot'), ...w.hair[0]); gl.uniform3f(U('uTip'), ...w.hair[1]); gl.uniform3f(U('uFlank'), 0.42, 0.275, 0.155); gl.bindVertexArray(fur); gl.drawElements(gl.TRIANGLES, L.T.length, gl.UNSIGNED_SHORT, 0); }
          gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.disable(gl.BLEND);
        } });
      return herd.map((w, i) => { const [a, b] = cells.slice(i * 2, i * 2 + 2); return { it: [a.x, a.y, a.w, a.h], box: a.box, dark: [b.x, b.y, b.w, b.h], floor: b.box }; });
    } };
}

let ONE = null, lost = 0, own = 60; const alone = pictures(), along = pictures();
resting(() => { const it = ONE; ONE = null; return it && it.gl; });
export function theCamels(buf, built) {
  if (SHOW.off || typeof document === 'undefined') return null;
  if (ONE && ONE.lost()) { ONE = null; if (lost++ > 2) SHOW.off = true; }
  if (!ONE && buf && !SHOW.off) try { ONE = openCamels(buf, built); if (!ONE) SHOW.off = true; else if (!HORSES.any && noChip(ONE.gl)) { ONE = null; SHOW.off = true; } } catch (e) { ONE = null; SHOW.off = true; SHOW.why = String(e && e.message || e); }
  return ONE;
}
export const pace = (now, some = true) => { if (!some) own = alone(now) || own; else { const r = along(now); if (ONE && !HORSES.any) ease(SHOW, r, own); } };
