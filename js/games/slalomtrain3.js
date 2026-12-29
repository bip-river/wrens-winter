import { buildTrain, shadowShapes, RIG } from './slalomtrainmesh.js';
import { lateness, noChip } from './slalomheadshow.js';
import { resting } from './slalomrest.js';

const unit = v => { const l = Math.hypot(...v); return v.map(a => a / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const RUN = [1.12, 0.8], SUN = unit([-RUN[0], -RUN[1], 1]), DEEPEST = 1024, REACH = 37, SOFT = 10;
const f1 = v => v.toFixed(4);

const HEAD = `#version 300 es
precision highp float; precision highp int;`;
const BODY = `
layout(location=0) in vec4 a0; layout(location=1) in vec4 a1; layout(location=2) in vec4 a2; layout(location=3) in vec4 a3;
uniform vec4 car; uniform vec4 go; out vec3 at, nn; out vec4 tx;
void place(){
  vec3 p = a0.xyz, n = a1.xyz; float k = a0.w; vec3 v = a3.xyz; tx = a2;
  if (k == ${f1(RIG.wheel)}) { float a = go.x / v.y, c = cos(a), s = sin(a); vec2 o = vec2(p.x - v.x, p.z - v.z); p.x = v.x + o.x * c + o.y * s; p.z = v.z - o.x * s + o.y * c; n = vec3(n.x * c + n.z * s, n.y, -n.x * s + n.z * c); }
  else if (k == ${f1(RIG.rod)}) { float a = go.x / v.z + v.y * 6.28319; p.x += v.x * sin(a); p.z += v.x * cos(a); }
  else if (k == ${f1(RIG.main)}) { float a = go.x / 3.15 + v.y * 6.28319; p.x += v.x * sin(a); p.z += v.x * cos(a) * v.z; }
  float r = go.z * smoothstep(2.6, 3.4, p.z); p.y += r * (p.z - 3.); p.z -= r * p.y * .6;
  at = vec3(p.x * car.z + p.y * car.w, p.x * car.w - p.y * car.z, p.z); nn = vec3(n.x * car.z + n.y * car.w, n.x * car.w - n.y * car.z, n.z);
}`;
const SEEN = `uniform highp vec4 eye; uniform highp vec2 lies; vec3 seen(vec2 p, float z){ float f = 1.; if (eye.z > 0.) { f = max(.2, 1. - (z - eye.w) / eye.z); p = eye.xy + (p - eye.xy) / f; } return vec3(p, f); }`;
const LOOK = `${HEAD}${BODY}${SEEN}
uniform vec4 box; uniform mat3 sunM; out vec3 sh;
void main(){ place(); sh = sunM * (at - vec3(0., 0., 8.)) / ${f1(REACH)} * .5 + .5; vec3 w = at + vec3(car.xy, 0.), q = seen(vec2(w.x, w.y - w.z), w.z + lies.x + lies.y * dot(at.xy, car.zw)); gl_Position = vec4((q.x - box.x) / box.z * 2. - 1., 1. - (q.y - box.y) / box.w * 2., -(at.y + at.z) / 160., 1.) * q.z; }`;
const LIT = `${HEAD} precision highp sampler2DShadow;
in vec3 at, nn, sh; in vec4 tx; uniform sampler2D skin, light; uniform sampler2DShadow dark; uniform vec3 sun; uniform vec4 go; uniform float pane, bright; uniform vec3 tone; out vec4 o;
const vec3 WARM = 1.178 * vec3(1., .658, .352), SKY = vec3(.27, .43, .80), SNOW = vec3(.88, .77, .74);
float shade(vec3 q){ float s = 0.; for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) s += texture(dark, vec3(q.xy + vec2(i, j) * ${f1(1.2 / DEEPEST)}, q.z)); return s / 9.; }
float high(vec2 q){ vec3 c = texture(skin, q).rgb; return dot(c, vec3(.35, .5, .15)); }
vec3 around(vec3 r){ return mix(SNOW * .72, mix(vec3(.80, .74, .80), SKY, smoothstep(.0, .75, r.z)), smoothstep(-.12, .10, r.z)); }

vec3 finish(vec3 c){ c = pow(max(c, 0.), vec3(1. / 2.2)) * 1.04 * bright; c = mix(c, .82 + (1. - exp(-(c - .82) / .2)) * .18, step(.82, c)); float l = dot(c, vec3(.3, .59, .11)); c = l + (c - l) * 1.13; c = (c - .5) * 1.06 + .5 + .3 * vec3(.05, .012, -.05); return clamp(c, 0., 1.); }
void main(){
  vec3 N = normalize(nn), see = vec3(0., .70711, .70711); if (dot(N, see) < 0.) N = -N;
  if (pane > .5) {
    float ice = texture(skin, tx.xy).r, f = .04 + .7 * pow(1. - abs(dot(N, see)), 3.); vec3 r = reflect(-see, N); float s = shade(sh + vec3(0., 0., -.002)) * (1. - go.w), g = pow(max(dot(r, sun), 0.), 90.) * s * 1.2 + pow(max(dot(r, sun), 0.), 7.) * s * .12, a = clamp(f + g, 0., .85) * (1. - ice), b = ice * .94;
    o = vec4(finish(around(r) * f * 1.5 + vec3(1., .86, .62) * g) * a + finish(vec3(.80, .83, .90) * (vec3(.26, .32, .48) * tone + WARM * max(dot(N, sun), 0.) * s * .62) + vec3(.55, .25, .07) * (1.1 - ice)) * b, a + b); return;
  }
  vec2 uv = tx.xy; vec3 c = texture(skin, uv).rgb; c = pow(c, vec3(2.2)); vec3 L = texture(light, uv).rgb; L *= L * 4.;
  float metal = step(.95, tx.z);
  vec2 ux = dFdx(uv), uy = dFdy(uv); if (dot(ux, ux) + dot(uy, uy) < .0004) { vec3 X = dFdx(at), Y = dFdy(at), a = cross(Y, N), b = cross(N, X); float D = dot(X, a), hx = high(uv + ux * .6) - high(uv - ux * .6), hy = high(uv + uy * .6) - high(uv - uy * .6); N = normalize(abs(D) * N - sign(D) * (hx * a + hy * b) * .22); }
  float l = max(dot(N, sun), 0.), s = shade(sh + vec3(0., 0., -.0022)) * (1. - go.w); vec3 r = reflect(-see, N);
  float open = clamp(dot(L, vec3(.4)), 0., 1.);
  vec3 q = c * (L * tone + WARM * l * s) * mix(1., .45, metal);
  float f = pow(1. - max(dot(N, see), 0.), 4.); vec3 env = around(r) * open;
  q += env * tx.z * mix(vec3(.035 + .35 * f), c * 1.15 + .25 * f, metal);
  q += vec3(1., .82, .56) * s * step(.001, l) * (pow(max(dot(r, sun), 0.), mix(18., 40., tx.z)) * tx.z * mix(.55, 2.2, metal));
  q += c * tx.w * (1. + .05 * sin(go.y * 9.) + .04 * sin(go.y * 23.));
  o = vec4(finish(q), 1.);
}`;
const FAR = `${HEAD}${BODY} uniform mat3 sunM; void main(){ place(); gl_Position = vec4(sunM * (at - vec3(0., 0., 8.)) / ${f1(REACH)}, 1.); }`, FARF = `${HEAD} void main(){}`;
const FLAT = `${HEAD}${SEEN} layout(location=0) in vec3 p; uniform vec4 car, box; uniform vec2 run; uniform float low; out vec2 on; void main(){ vec3 a = vec3(p.x * car.z + p.y * car.w, p.x * car.w - p.y * car.z, p.z); vec2 w = a.xy + car.xy + run * max(a.z - low, 0.) - vec2(0., low); on = w; vec3 q = seen(w, low + lies.x); gl_Position = vec4((q.x - box.x) / box.z * 2. - 1., 1. - (q.y - box.y) / box.w * 2., 0., 1.) * q.z; }`, FLATF = `${HEAD} in vec2 on; uniform vec3 ink; out vec4 o;
float spot(vec2 p){ p = fract(p * vec2(.1031, .1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.y * 7.13); }
float soft(vec2 p){ vec2 i = floor(p), f = p - i; f *= f * (3. - 2. * f); return mix(mix(spot(i), spot(i + vec2(1., 0.)), f.x), mix(spot(i + vec2(0., 1.)), spot(i + 1.), f.x), f.y); }
void main(){ float n = soft(on * vec2(.16, .07) + 9.) * .6 + soft(on * vec2(.5, .19)) * .4 - .5; o = vec4(ink * (1. - vec3(.30, .24, .10) * n), 0.); }`;

export function openTrain(skin, light, stacks, px = 1600) {
  const canvas = document.createElement('canvas'), DEEP = Math.min(DEEPEST, px); canvas.width = canvas.height = px;
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, stencil: true, powerPreference: 'high-performance' }); if (!gl) return null;
  const make = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p)); const at = {}; return [p, n => (n in at ? at[n] : (at[n] = gl.getUniformLocation(p, n)))]; };
  const look = make(LOOK, LIT), far = make(FAR, FARF), flat = make(FLAT, FLATF), M = buildTrain(stacks), H = shadowShapes(stacks);
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, M.v, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, M.i, gl.STATIC_DRAW); for (let i = 0; i < 4; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 64, i * 16); }
  const low = gl.createVertexArray(); gl.bindVertexArray(low); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, H.v, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, H.i, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 12, 0); gl.bindVertexArray(null);
  M.v = M.i = null;
  const an = gl.getExtension('EXT_texture_filter_anisotropic'), pic = im => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LOD, 2); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4); return t; }, T = [pic(skin), pic(light)];
  const deep = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, deep); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, DEEP, DEEP); for (const [a, b] of [['MIN_FILTER', 'LINEAR'], ['MAG_FILTER', 'LINEAR'], ['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE'], ['COMPARE_MODE', 'COMPARE_REF_TO_TEXTURE'], ['COMPARE_FUNC', 'LEQUAL']]) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + a], gl[b]);
  const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, deep, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
  const a = unit(cross([0, 0, 1], SUN)), b = cross(SUN, a), sunM = [a[0], b[0], -SUN[0], a[1], b[1], -SUN[1], a[2], b[2], -SUN[2]];
  let row = null, scale = 1; const room = (w, h) => { if (row.x + w > px) { row.y += row.h + 2; row.x = 0; row.h = 0; } if (row.y + h > px || w > px) return null; const r = [row.x, row.y, w, h]; row.x += w + 2; row.h = Math.max(row.h, h); return r; };
  const port = r => { gl.viewport(r[0], px - r[1] - r[3], r[2], r[3]); gl.scissor(r[0], px - r[1] - r[3], r[2], r[3]); };
  const set = ([p, u], c) => { gl.uniform4f(u('car'), c.x, c.y, Math.sin(c.h), Math.cos(c.h)); gl.uniform4f(u('go'), c.go, c.t, c.rock || 0, c.shade || 0); void p; };
  const it = { canvas, gl, fine: 1, eye: null, tone: [1, 1, 1], bright: 1, lost: () => gl.isContextLost(),
    draw(cars, u, shade, ink = [0.44, 0.53, 0.83]) {
      const boxOf = c => { const s = Math.sin(c.h), k = Math.cos(c.h), L = c.name === 'engine' ? 25 : c.name === 'tender' ? 14 : 31, W = 8.6, z = 24, X = L * Math.abs(s) + W * Math.abs(k), Y = L * Math.abs(k) + W * Math.abs(s); if (!it.eye) return [c.x - X - 0.5, c.y - Y - z, 2 * X + 1, 2 * Y + z + 1.5];
        const [ex, ey, up, nought] = it.eye, [l0, l1] = c.lies || [0, 0], a = l0 - Math.abs(l1) * L - nought, b = l0 + Math.abs(l1) * L + z - nought, f = h => 1 / Math.max(0.2, 1 - h / up), at = (o, d, end) => o + Math[end]((d - o) * f(a), (d - o) * f(b));
        const x0 = at(ex, c.x - X - 0.5, 'min'), y0 = at(ey, c.y - Y - z, 'min'); return [x0, y0, at(ex, c.x + X + 0.5, 'max') - x0, at(ey, c.y + Y + 1.5, 'max') - y0]; };
      for (scale = Math.min(1, it.fine); ; scale *= 0.85) {
        row = { x: 0, y: 0, h: 0 }; let ok = true; for (const c of [...cars].sort((p, q) => boxOf(q)[3] - boxOf(p)[3])) { c.box = boxOf(c); const f = u * scale; c.from = room(Math.ceil(c.box[2] * f), Math.ceil(c.box[3] * f)); if (!c.from) { ok = false; break; } c.box[2] = c.from[2] / f; c.box[3] = c.from[3] / f; }
        const f = Math.min(4, u * 0.4); it.shade = ok && shade ? { box: shade, from: room(Math.ceil(shade[2] * f), Math.ceil(shade[3] * f)) } : null; if (ok && (!shade || it.shade.from) || scale < 0.3) break;
      }
      gl.disable(gl.CULL_FACE); gl.disable(gl.SCISSOR_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, px, px); gl.clearColor(0, 0, 0, 0); gl.clearStencil(0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); gl.enable(gl.SCISSOR_TEST);
      if (it.shade && it.shade.from) {
        const [p, U] = flat, q = it.shade; gl.useProgram(p); gl.bindVertexArray(low); port(q.from); gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.enable(gl.STENCIL_TEST); gl.enable(gl.BLEND); gl.blendEquation(gl.FUNC_REVERSE_SUBTRACT); gl.blendFunc(gl.ONE, gl.ONE); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE);
        gl.uniform4f(U('box'), ...q.box); gl.uniform4f(U('eye'), ...it.eye || [0, 0, 0, 0]); gl.uniform3f(U('ink'), ...ink.map(v => (1 - v) / SOFT));
        for (let j = 0; j < SOFT; j++) { const r = 0.075 * Math.sqrt((j + 0.5) / SOFT), g = j * 2.39996; gl.stencilFunc(gl.NOTEQUAL, j + 1, 255); gl.uniform2f(U('run'), RUN[0] + r * Math.cos(g), RUN[1] + r * Math.sin(g)); for (const c of cars) { gl.uniform4f(U('car'), c.x, c.y, Math.sin(c.h), Math.cos(c.h)); gl.uniform1f(U('low'), c.low || 0); gl.uniform2f(U('lies'), (c.lies || [0])[0], 0); const [from, n] = H.cars[c.name]; gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, from * 2); } }
        gl.disable(gl.STENCIL_TEST); gl.disable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD);
      }
      gl.bindVertexArray(vao); gl.enable(gl.DEPTH_TEST);
      for (const c of cars) {
        if (!c.from) continue; const { solid, glass } = M.cars[c.name];
        gl.disable(gl.SCISSOR_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, DEEP, DEEP); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.6, 3); gl.useProgram(far[0]); set(far, c); gl.uniformMatrix3fv(far[1]('sunM'), false, sunM); gl.drawElements(gl.TRIANGLES, solid[1], gl.UNSIGNED_INT, solid[0] * 4); gl.disable(gl.POLYGON_OFFSET_FILL);
        gl.enable(gl.SCISSOR_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, null); port(c.from); const [p, U] = look; gl.useProgram(p); set(look, c); gl.uniformMatrix3fv(U('sunM'), false, sunM); gl.uniform4f(U('box'), ...c.box); gl.uniform4f(U('eye'), ...it.eye || [0, 0, 0, 0]); gl.uniform2f(U('lies'), ...c.lies || [0, 0]); gl.uniform3f(U('sun'), ...SUN); gl.uniform3f(U('tone'), ...it.tone.map(v => v * (c.open || 1))); gl.uniform1f(U('bright'), it.bright);
        [T[0], T[1], deep].forEach((t, i) => { gl.activeTexture(gl.TEXTURE1 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(U(['skin', 'light', 'dark'][i]), 1 + i); }); gl.activeTexture(gl.TEXTURE0);
        gl.uniform1f(U('pane'), 0); gl.drawElements(gl.TRIANGLES, solid[1], gl.UNSIGNED_INT, solid[0] * 4);
        if (glass[1]) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.uniform1f(U('pane'), 1); gl.drawElements(gl.TRIANGLES, glass[1], gl.UNSIGNED_INT, glass[0] * 4); gl.depthMask(true); gl.disable(gl.BLEND); }
      }
      gl.disable(gl.SCISSOR_TEST); return it.shade;
    } };
  return it;
}

export const REAL = { any: false, train: null, off: false, lost: 0, late: null };
resting(() => { const it = REAL.train; REAL.train = null; return it && it.gl; });
export function realTrain(skin, light, stacks) {
  if (REAL.off || typeof document === 'undefined') return null;
  if (REAL.train && REAL.train.lost()) { REAL.train = null; if (REAL.lost++ > 2) REAL.off = true; }
  if (!REAL.train && skin && light && !REAL.off) try {
    REAL.train = openTrain(skin.im, light.im, stacks); if (!REAL.train) REAL.off = true; else { if (!REAL.any && noChip(REAL.train.gl)) { REAL.train = openTrain(skin.im, light.im, stacks, 640); REAL.train.slow = true; } REAL.late = lateness({ least: 40 }); }
  } catch (e) { REAL.train = null; REAL.off = true; REAL.why = String(e && e.message || e); }
  return REAL.train;
}
export const pace = now => { const b = REAL.train; if (b && !b.slow && !REAL.any && REAL.late(now) && b.fine > 0.5) b.fine -= 0.15; };
