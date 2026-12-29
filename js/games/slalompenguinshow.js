import { noChip } from './slalomheadshow.js';
import { SHOW as HORSES } from './slalomhorseshow.js';
import { resting } from './slalomrest.js';
import { PenguinBody } from './slalompenguinbody.js';

export const SHOW = { fine: 1.7, off: false, why: null };
export const VIEW = [0.56, 0.83];
const SUN = [-0.72, 0.18, 0.67], AIR = 3, f3 = v => v.map(q => q.toFixed(4)).join(', ');

const HEAD = `#version 300 es
precision highp float; precision highp int;
`, VERT = `${HEAD}layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 aC; layout(location=3) in vec3 aL; layout(location=4) in float aO;
uniform vec4 uBox; uniform vec2 uView, uTurn, uFall; uniform float uPass, uLift; out vec3 vN, vL, vP; out vec4 vC; out float vO;
void main(){

  vec3 p = vec3(uTurn.x * aP.x - uTurn.y * aP.y, uTurn.y * aP.x + uTurn.x * aP.y, aP.z), n = vec3(uTurn.x * aN.x - uTurn.y * aN.y, uTurn.y * aN.x + uTurn.x * aN.y, aN.z);
  vP = p; vN = n; vL = aL; vC = aC; vO = aO;
  if (uPass > 1.5) p.z = -p.z - 2. * uLift / uView.y;
  else if (uPass > .5) p = vec3(p.xy + uFall * (p.z + uLift), -uLift / uView.y);
  gl_Position = vec4((p.x - uBox.x) / uBox.z * 2. - 1., 1. - (p.y * uView.x - p.z * uView.y - uBox.y) / uBox.w * 2., -(p.y * uView.y + p.z * uView.x) * .2, 1.);
}`, FRAG = `${HEAD}in vec3 vN, vL, vP; in vec4 vC; in float vO; uniform float uPass, uBlink, uRim; uniform vec2 uView; out vec4 o;
float h(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float noise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y), mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y), f.z); }
float to(float a, float b, float x){ return clamp((x - a) / (b - a), 0., 1.); }

float bib(float z){ float w = mix(2.45, 1.85, to(.06, .12, z)); w = mix(w, 1.56, to(.12, .22, z)); w = mix(w, 1.46, to(.22, .34, z)); w = mix(w, 1.20, to(.34, .42, z)); w = mix(w, 1.08, to(.42, .48, z)); w = mix(w, .66, to(.455, .495, z)); return mix(w, 0., to(.495, .522, z)); }
void main(){
  if (uPass > .5 && uPass < 1.5) { o = vec4(1.); return; }
  int part = int(vC.x + .5); vec3 N = normalize(vN), V = vec3(0., uView.y, uView.x), L = normalize(vec3(${f3(SUN)}));
  if (dot(N, V) < -.25) N = -N;
  float grain = noise(vL * 190.), fine = noise(vL * 75.), feather = noise(vL * vec3(240., 240., 62.)), tuft = noise(vL * vec3(95., 95., 34.));

  vec3 ink = vec3(.0048, .0066, .0145), snow = vec3(.84, .83, .80), c = ink; float gloss = .30, sheen = 1.;
  if (part == 0) {
    float z = vC.y, a = atan(abs(vC.w), vC.z), w = bib(z) + (grain - .5) * .10 + (fine - .5) * .07 + (feather - .5) * .09, white = smoothstep(w + .05, w - .05, a) * smoothstep(.528, .516, z + (grain - .5) * .012);
    vec3 belly = snow * (1. - .06 * smoothstep(.5, 1., noise(vL * 34.)) - .05 * smoothstep(1., 1.5, a));
    vec3 back = mix(ink, vec3(.016, .024, .050), smoothstep(.62, .92, tuft) * .7) * (.55 + .9 * feather);
    c = mix(back, belly * (.84 + .20 * feather + .08 * tuft), white); gloss = mix(mix(.22, .09, smoothstep(.54, .60, z)), .04, white); sheen = 1. - white;

    vec3 e = vL - vec3(${f3([0.047, 0, 0.012])}); e.y = abs(vL.y) - .069; float d = length(e * vec3(1., .7, 1.));
    if (z > .56) {
      float ring = smoothstep(.0208, .0186, d), iris = smoothstep(.0164, .0142, d);
      c = mix(c, vec3(.74, .75, .76), ring); c = mix(c, vec3(.026, .010, .005), iris * (1. - uBlink)); c = mix(c, vec3(.30, .30, .33), iris * uBlink); gloss = mix(gloss, .05, ring);
      vec3 s = e - vec3(.005, 0., .0055); c += vec3(1.1) * smoothstep(.0050, .0022, length(s * vec3(1., .7, 1.))) * (1. - uBlink);
    }
  } else if (part == 1) {
    float t = vC.y, across = vC.z, face = vC.w;
    vec3 under = mix(snow * .93, ink * 2., smoothstep(.80, .92, t + (grain - .5) * .1)); under = mix(under, ink * 2., smoothstep(.55, .85, across));
    vec3 over = mix(ink * (.9 + .4 * grain), snow * .85, smoothstep(-.80, -.93, across) * smoothstep(.06, .2, t));
    c = mix(under, over, smoothstep(-.25, .25, face)) * (.72 + .56 * grain); gloss = .17;
  } else if (part == 2) {
    c = vec3(.47, .23, .24) * (.80 + .40 * fine); if (vC.w < -.5) c *= .55; c = mix(c, vec3(.020, .014, .016), smoothstep(.070, .081, vC.y)); gloss = .10; sheen = 0.;
  } else if (part == 3) {
    float t = vC.y; c = mix(vec3(.125, .030, .018), ink, smoothstep(.62, .80, t + (grain - .5) * .12)); if (vC.z > .5) c = mix(c, vec3(.17, .052, .040), .4); c = mix(ink * (.7 + .6 * feather), c, smoothstep(.34, .50, t + (feather - .5) * .2)); gloss = .24; sheen = 0.;
  } else if (part == 4) { c = ink * (1. + .7 * grain); gloss = .22; }
  else { c = vec3(.60, .46, .45) * (.9 + .2 * grain); c = mix(c, snow, smoothstep(.45, .8, vC.y)); gloss = .03; sheen = 0.; }

  float nv = clamp(dot(N, V), 0., 1.), key = clamp((dot(N, L) + .22) / 1.22, 0., 1.);
  vec3 sun = vec3(1.34, 1.20, .98), amb = mix(vec3(.40, .50, .78), vec3(.34, .50, .86), N.z * .5 + .5) * .92;
  vec3 y = c * (sun * key * key * .95 + c * .10 + amb * (.62 + .38 * clamp(N.y * .5 + .6, 0., 1.))) * vO;
  vec3 H = normalize(L + V); y += sun * pow(clamp(dot(N, H), 0., 1.), 22.) * gloss * key * vO;
  float edge = pow(1. - nv, 2.6); y += vec3(.20, .34, .66) * edge * (.24 + .62 * sheen + uRim) * clamp(N.z + .75, 0., 1.) * vO; y += vec3(.030, .060, .135) * sheen * clamp(N.z, 0., 1.) * (.7 + .6 * fine);
  y += vec3(1.0, .82, .55) * edge * smoothstep(.05, .75, dot(N, L)) * .62;
  y = y / (1. + max(y.r, max(y.g, y.b)) * .14);
  float a = uPass > 1.5 ? clamp(1. - vP.z / .42, 0., 1.) : 1.;
  o = vec4(sqrt(clamp(y, 0., 1.)) * a, a);
}`;

function open() {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 256;
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true }); if (!gl) return null;
  const prog = gl.createProgram(); [VERT, FRAG].forEach((s, i) => { const h = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(prog, h); });
  gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(prog));
  const at = {}, U = n => (n in at ? at[n] : (at[n] = gl.getUniformLocation(prog, n))), body = new PenguinBody();
  gl.bindVertexArray(gl.createVertexArray());
  const put = (i, a, n, use) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, a, use); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 0, 0); return b; };
  const bp = put(0, body.pos, 3, gl.DYNAMIC_DRAW), bn = put(1, body.nor, 3, gl.DYNAMIC_DRAW); put(2, body.col, 4, gl.STATIC_DRAW); put(3, body.loc, 3, gl.STATIC_DRAW); put(4, body.ao, 1, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, body.tri, gl.STATIC_DRAW);
  return {
    canvas, gl, body, lost: () => gl.isContextLost(),
    draw(s, u) {
      body.pose(s.pose, s.ground); const P = body.pos, p = Math.min(u * SHOW.fine, 520), [va, vb] = VIEW, c = Math.cos(s.head), sn = Math.sin(s.head), lift = s.lift, [fx, fy] = s.fall;
      const E = [[9, -9, 9, -9], [9, -9, 9, -9], [9, -9, 9, -9]], grow = (e, x, y) => { if (x < e[0]) e[0] = x; if (x > e[1]) e[1] = x; if (y < e[2]) e[2] = y; if (y > e[3]) e[3] = y; };
      for (let i = 0; i < P.length; i += 3) {
        const x = c * P[i] - sn * P[i + 1], y = sn * P[i] + c * P[i + 1], z = P[i + 2];
        grow(E[0], x, y * va - z * vb); grow(E[1], x + fx * (z + lift), (y + fy * (z + lift)) * va + lift); grow(E[2], x, y * va + z * vb + 2 * lift);
      }
      let top = AIR, W = 0; const R = E.map(([x0, x1, y0, y1], k) => { const q = k ? p * 0.6 : p, w = Math.min(1000, Math.ceil((x1 - x0) * q) + 4), h = Math.min(1000, Math.ceil((y1 - y0) * q) + 4), r = { src: [AIR, top, w, h], box: [x0 - 2 / q, y0 - 2 / q, w / q, h / q] }; top += h + AIR; W = Math.max(W, w); return r; });
      if (canvas.width < W + 2 * AIR || canvas.height < top) { canvas.width = Math.max(canvas.width, Math.ceil((W + 2 * AIR) / 128) * 128); canvas.height = Math.max(canvas.height, Math.ceil(top / 128) * 128); }
      gl.viewport(0, 0, canvas.width, canvas.height); gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(prog); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND);
      gl.bindBuffer(gl.ARRAY_BUFFER, bp); gl.bufferSubData(gl.ARRAY_BUFFER, 0, P); gl.bindBuffer(gl.ARRAY_BUFFER, bn); gl.bufferSubData(gl.ARRAY_BUFFER, 0, body.nor);
      gl.uniform2f(U('uView'), va, vb); gl.uniform2f(U('uTurn'), c, sn); gl.uniform2f(U('uFall'), fx, fy); gl.uniform1f(U('uLift'), lift); gl.uniform1f(U('uBlink'), s.blink || 0); gl.uniform1f(U('uRim'), s.rim || 0);
      R.forEach((r, k) => { const [x, y, w, h] = r.src; gl.viewport(x, canvas.height - y - h, w, h); gl.uniform4f(U('uBox'), ...r.box); gl.uniform1f(U('uPass'), k); gl.drawElements(gl.TRIANGLES, body.tri.length, gl.UNSIGNED_SHORT, 0); });
      return { it: R[0], dark: R[1], back: R[2] };
    },
  };
}

let ONE = null, lost = 0;
resting(() => { const it = ONE; ONE = null; return it && it.gl; });
export function thePenguin() {
  if (SHOW.off || typeof document === 'undefined') return null;
  if (ONE && ONE.lost()) { ONE = null; if (lost++ > 2) SHOW.off = true; }
  if (!ONE && !SHOW.off) try { ONE = open(); if (!ONE) SHOW.off = true; else if (!HORSES.any && noChip(ONE.gl)) { ONE = null; SHOW.off = true; } } catch (e) { ONE = null; SHOW.off = true; SHOW.why = String(e && e.message || e); }
  return ONE;
}
