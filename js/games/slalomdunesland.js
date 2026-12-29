import { LAY as G } from './slalomduneslay.js';
import { highAt } from './slalomdunes.js';
import { SHADOW_GLSL, SNOW_LIGHT, piecesGL, pilAt } from './slalomdunesbreak.js';
import { resting } from './slalomrest.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const LENS = {
  far: 260,
  low: 190,
  soon: 0.34,
  most: [-26, 17],
};
try { Object.assign(LENS, JSON.parse(localStorage.getItem('slalom:dev:lens') || '{}')); } catch {  }

const H = G.high;
const PIL = H && H.pil || [], STANDS = PIL.map(() => 1); let DIPS = null;
export const drifts = f => { PIL.forEach((q, k) => { STANDS[k] = f(k); }); };
export const dipsBy = f => { DIPS = f; };
export function heightAt(x, y) { if (!H) return 0; let z = highAt(x, y); for (let k = 0; k < PIL.length; k++) if (STANDS[k] > 0.01) { const q = PIL[k]; if (y > q.y - q.d && y < q.y + (q.s.length / q.n) * q.d) z += STANDS[k] * pilAt(k, x, y); } return DIPS ? z - DIPS(x, y) : z; }

const FINEST = 10, PACE = { s: 1, n: 0, sum: 0, at: 0, was: 0, done: false };
function pace() {
  const t = performance.now(), d = t - PACE.at; PACE.at = t; if (PACE.done || d > 100 || d < 2) return; PACE.sum += d; if (++PACE.n < 45) return;
  const ms = PACE.sum / PACE.n; PACE.n = PACE.sum = 0;
  if (PACE.was && ms > PACE.was * 0.93) { PACE.s = Math.min(1, PACE.s / 0.75); PACE.done = true; } else if (ms > 20.5 && PACE.s > 0.45) { PACE.was = ms; PACE.s *= 0.75; } else PACE.was = 0;
}

let SMOKE = null;
function smokeAt(x, y) {
  if (!H) return 0; const n = H.n, rows = H.s.length / n; if (!SMOKE) { SMOKE = new Float32Array(n * rows); for (let j = 2; j < rows - 2; j++) for (let i = 1; i < n - 1; i++) { const X = H.x0 + i * H.dx, Y = H.y0 + j * H.dy, turn = (2 * highAt(X, Y) - highAt(X, Y - 7) - highAt(X, Y + 7)) / 7, k = clamp((turn - 0.22) / 0.5, 0, 1); SMOKE[j * n + i] = Math.max(k, 0.80 * (SMOKE[(j - 1) * n + i] * 0.62 + SMOKE[(j - 1) * n + i + 1] * 0.38)); } }
  const u = clamp((x - H.x0) / H.dx, 0, n - 1.001), v = clamp((y - H.y0) / H.dy, 0, rows - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, at = (i, j) => SMOKE[j * n + i]; return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b;
}

export function eyeStep(E, x, y, t) {
  const z = heightAt(x, y), dt = t - E.at; if (E.z == null || !(dt >= 0) || dt > 0.5 || Math.abs(y - E.y) > 60) { E.z = z; E.v = 0; } else if (dt > 0) {
    const w = 2 / LENS.soon; for (let left = dt; left > 0; left -= 1 / 120) { const h = Math.min(left, 1 / 120), a = w * w * (z - E.z) - 2 * w * E.v; E.v += a * h; E.z += E.v * h; } E.z = clamp(E.z, z - LENS.most[1], z - LENS.most[0]);
  }
  E.at = t === t ? t : E.at; E.y = y; return E.z;
}
export const lensOf = (eye, x, y, down = 0) => ({ x: 50, y, z: eye, far: LENS.far + (LENS.low - LENS.far) * down });
export function spotOn(L, x, y, z = 0) { const h = Math.min(heightAt(x, y) + z - L.z, L.far * 0.7), k = L.far / (L.far - h); return { x: L.x + (x - L.x) * k, y: L.y + (y - L.y - h) * k, k, h }; }

const X = -14, W = 128, DOT = 2, TALL = 384; let plan = null;
export function live(y0) {
  if (!plan) { const c = Object.assign(document.createElement('canvas'), { width: W * DOT, height: TALL * DOT }); plan = { c, q: c.getContext('2d', { alpha: false }), y: 0, on: false, was: true }; }
  const { q } = plan; plan.y = Math.floor(y0 / 2) * 2; plan.on = false; q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.fillStyle = '#000'; q.fillRect(0, 0, W * DOT, TALL * DOT); q.setTransform(DOT, 0, 0, DOT, -X * DOT, -plan.y * DOT); q.globalCompositeOperation = 'lighten'; return plan;
}
const P = 36, N = 256;
function rubble() {
  const h = new Float32Array(N * N), k = N / P, D = new Uint8Array(N * N * 4); let z = 7; const r = () => { z = (z * 1103515245 + 12345) & 0x7fffffff; return z / 0x7fffffff; };
  for (let i = 0; i < 1500; i++) {
    const R = Math.min(2.7, 0.42 * (1 - r()) ** (-1 / 1.9)) * k, x = r() * N, y = r() * N, w = 0.8 + 0.4 * r(), t = r() * 3, up = R * (0.25 + 0.5 * r()), c = Math.cos(t), s = Math.sin(t), m = Math.ceil(R * 1.25), cut = [r() * 6.28, r() * 6.28, 0.62 + 0.3 * r(), 0.62 + 0.3 * r()];
    for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) { const u = (a * c + b * s) / R / w, v = (b * c - a * s) / R * w, q = 1 - u * u - v * v; if (q <= 0) continue; let e = Math.sqrt(q); for (const j of [0, 1]) e = Math.min(e, 1.35 * (cut[2 + j] - u * Math.cos(cut[j]) - v * Math.sin(cut[j])) + 0.35); const o = ((Math.floor(y + b) % N) + N) % N * N + ((Math.floor(x + a) % N) + N) % N, g = up + R * 0.8 * e; if (g > h[o]) h[o] = g; }
  }
  const at = (i, j) => h[((j + N) % N) * N + (i + N) % N], most = 3.4 * k;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const o = (j * N + i) * 4; D[o] = clamp(128 + 46 * (at(i + 1, j) - at(i - 1, j)), 0, 255); D[o + 1] = clamp(128 + 46 * (at(i, j + 1) - at(i, j - 1)), 0, 255); D[o + 2] = clamp(255 * at(i, j) / most, 0, 255); D[o + 3] = 255 * r(); }
  return D;
}

const VS = `#version 300 es
precision highp float;
layout(location = 0) in vec4 a;
layout(location = 1) in vec3 b;
uniform vec4 map;
uniform vec4 eye;
uniform vec4 org;
uniform vec4 now;
uniform vec3 burst[16];
uniform vec4 torn[8];
uniform sampler2D live;
out vec2 at, hill, spot; out float smoke, down, below;
void main() {
  float g = textureLod(live, (a.xy - now.xy) * now.zw, 3.4).g;
  int w = int(b.x + .5); down = 0.; float up = a.w, open = burst[w].z <= 0. ? 0. : smoothstep(4., 12., burst[w].z - distance(a.xy, burst[w].xy)); if (w < 8) { down = b.z * open; if (b.z > .01) up *= 1. - open; } else { vec4 r = torn[w - 8]; down = b.z * r.z * max(open, r.w > r.x + .1 ? 1. - smoothstep(r.w - 2., r.w + 1., a.y) : 0.) * smoothstep(r.x - 6., r.x - 4., a.y) * (1. - smoothstep(r.y - 10., r.y, a.y)); }
  float h = a.z + up - down + 1.2 * smoothstep(.05, .9, g) - eye.z, m = (eye.w - h) / eye.w; below = -h; vec2 q = vec2(eye.x + (a.x - eye.x) / m, eye.y + (a.y - eye.y - h) / m);
  gl_Position = vec4((map.x * q.x + map.y) * m, (map.z * q.y + map.w) * m, -(h + .2 * (a.y - eye.y)) / 600. * m, m);
  at = (a.xy - org.xy) * org.zw; hill = a.xy; spot = q; smoke = b.y;
}`;
const FS = `#version 300 es
precision highp float;
uniform sampler2D own, aft, live, lump;
uniform vec4 now, eye, org;
uniform vec4 far[8];
uniform vec3 sun;
uniform float dots, time;
in vec2 at, hill, spot; in float smoke, down, below; out vec4 o;
${SHADOW_GLSL} ${SNOW_LIGHT}
const vec3 GREY = vec3(.3, .59, .11);
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec4 heap(vec2 p) { return texture(lump, p / ${P}.); }
vec4 moved(vec2 q) { return textureLod(live, q, 0.); }
vec4 soft(vec2 p, float m) { return textureLod(lump, p / ${P}., m); }
void main() {
  float deep = smoothstep(9., 46., below); vec3 c = texture(own, at, 1.3 * deep).rgb, w = textureLod(own, at, 5.).rgb; vec2 q = (hill - now.xy) * now.zw; vec3 l = moved(q).rgb; float lum = dot(GREY, w), sandy = smoothstep(.10, .28, w.r - w.b);
  float lit = mix(smoothstep(.62, .84, lum), smoothstep(.36, .52, lum), sandy);
  vec4 n = heap(hill * vec2(.45, .30)); float glaze = 0.;

  if (l.r > .004) { vec4 b = texture(aft, at); float turn = smoothstep(.03, .25, abs(moved(q + vec2(3., 0.) * now.zw).r - moved(q - vec2(3., 0.) * now.zw).r) + abs(moved(q + vec2(0., 3.) * now.zw).r - moved(q - vec2(0., 3.) * now.zw).r)), on = mix(l.r, smoothstep(.34, .66, l.r + .5 * (n.b - .45) * (1. - abs(2. * l.r - 1.))), turn), r = b.a * on; c = c * (1. - r) + b.rgb * on; b.rgb /= max(b.a, .01); float v = dot(GREY, b.rgb); glaze = r * smoothstep(.0, .05, b.b - b.r) * smoothstep(.62, .80, v); }

  vec4 f = texture(lump, hill * .31); vec2 rub = texture(lump, hill * vec2(.34, .21) + .2 * f.rg).rg + .8 * texture(lump, hill.yx * vec2(.47, .83)).rg - .9;
  c *= 1. + .05 * (f.a - .5) + .10 * (f.g - .5) * sandy + (.045 + .055 * lit + .05 * sandy) * clamp(dot(rub, normalize(FALL)), -.7, .7);

  if (glaze > .01) { vec2 d = (spot - eye.xy - vec2(16., -46.)) / vec2(46., 60.); float s = exp(-dot(d, d)) * (.5 + .5 * smoothstep(.2, .8, texture(lump, vec2(hill.x * .021, hill.y * .003)).b)); c += glaze * s * vec3(.17, .145, .11); }

  vec2 g = floor(hill * 1.7), e = fract(hill * 1.7) - .5; float r = hash(g); if (r > .982 && lit > .4) { float r2 = hash(g + 17.3), tw = pow(max(0., sin(6.283 * r2 + (hill.y - eye.y) * (.11 + .12 * r) + (hill.x - eye.x) * .07 + eye.y * .035)), 22.); vec2 z = (e - .5 * (vec2(r2, fract(r2 * 7.)) - .5)) * dots / 1.7; c += tw * exp(-dot(z, z) * .55) * lit * (1. - sandy) * vec3(1.05, 1., .92); }

  float sun = sunAt(vec3(hill, -down), .22); if (sun < .99) c *= mix(vec3(1.), SHADE / DAY, lit * (1. - sun) * .94);

  int who = int(floor(texelFetch(live, ivec2(clamp(q, 0., .999) * vec2(textureSize(live, 0))), 0).b * 255. / 40. + .5)) - 1; vec4 d = far[clamp(who, 0, 7)];
  if (who >= 0 && l.g > .01) {
    float quick = clamp(d.y / 150., 0., 1.), run = hill.y - d.x; vec2 p = vec2(hill.x + 1.2 * sin(hill.y * .06 + 1.3), run); vec4 a1 = heap(p * 1.5), a2 = heap(vec2(p.x * 3.1 + 9., (hill.y - d.x * 1.06) * 3.1)), a3 = heap(vec2(p.x * 1.1, (hill.y - d.x * .94) * .22) + 5.);
    float edge = l.g + .8 * (a1.b - .42) + .35 * (a3.b - .42), cover = smoothstep(.34, .50, edge) * (1. - d.z); vec2 s = (a1.rg - .5) * 1.0 + (a2.rg - .5) * .8 + (a3.rg - .5) * vec2(.9, .1) * quick;
    vec3 bulk = lightOn(normalize(vec3(-s * 1.1, 1.)), lit * sun, .86 + .22 * smoothstep(-.3, .3, a1.b - .42)) * .97; c = mix(c, bulk, cover);
  }

  c = mix(c, vec3(.80, .795, .85), .20 * smoothstep(12., 70., below));

  if (smoke > .02) {
    vec2 w = vec2(-.36, .93), r = vec2(dot(hill, vec2(w.y, -w.x)), dot(hill, w)); r.x += 1.5 * sin(r.y * .07 - time * 1.7); float s = textureLod(lump, vec2(r.x * .045, r.y * .008 - time * .42), 3.6).b + .8 * textureLod(lump, vec2(r.x * .10 + .4, r.y * .017 - time * .80), 3.2).b, gust = .55 + .45 * sin(time * .9 + hill.x * .05 + hill.y * .013);
    c = mix(c, mix(vec3(.74, .80, .94), vec3(1., .985, .96), lit), smoke * gust * smoothstep(.66, 1.02, s) * (.34 + .28 * lit));
  }
  o = vec4(soften(c), 1.);
}`;
const FINE = 2;

let GL = null;
resting(() => { const q = GL; if (q) GL = null; return q && q.gl; });
function open() {
  if (GL !== null) return GL || null; if (typeof document === 'undefined' || !H) { GL = false; return null; }
  let c, gl; try { c = document.createElement('canvas'); gl = c.getContext('webgl2', { alpha: false, antialias: true, depth: true, stencil: false, powerPreference: 'high-performance' }); } catch { gl = null; }
  if (!gl) { GL = false; return null; }
  try {
    const sh = (type, src) => { const q = gl.createShader(type); gl.shaderSource(q, src); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(q)); return q; }, p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const q = gl.getActiveUniform(p, i).name; u[q.replace('[0]', '')] = gl.getUniformLocation(p, q); }
    GL = { c, gl, p, u, strips: new Map(), sharp: gl.getExtension('EXT_texture_filter_anisotropic') };
    const tex = (w, h, d, near) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_WRAP_S, near ? gl.CLAMP_TO_EDGE : gl.REPEAT], [gl.TEXTURE_WRAP_T, near ? gl.CLAMP_TO_EDGE : gl.REPEAT], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
    GL.lump = tex(N, N, rubble()); GL.none = tex(1, 1, new Uint8Array(4), true); GL.live = tex(1, 1, new Uint8Array(4), true); GL.blank = true; GL.pieces = piecesGL(gl, GL.lump);
    c.addEventListener('webglcontextlost', e => { e.preventDefault(); if (GL && GL.gl === gl) GL = null; });
  } catch (e) { if (typeof console !== 'undefined') console.warn('dunes: ' + String(e.message || e).slice(0, 300)); GL = false; }
  return GL || null;
}
export const landReady = () => !!open();
function picture(im, clear = false) {
  const { gl, sharp } = GL, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  if (clear) { const c = Object.assign(document.createElement('canvas'), { width: im.width, height: im.height }); c.getContext('2d').drawImage(im, 0, 0); im = c; } gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, clear); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D);
  for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 4); return t;
}
function strip(M, i, im, aft, beds) {
  const { gl, strips } = GL; let q = strips.get(i); if (q && q.im === im) { if (aft && !q.aft) q.aft = picture(aft, true); return q; } if (q) letGo(i);
  const y0 = M.y0 + i * M.strip, nx = Math.round((M.x1 - M.x0) / FINE), ny = Math.round(M.strip / FINE), V = new Float32Array((nx + 1) * (ny + 1) * 7), T = new Uint16Array(nx * ny * 6); let v = 0, t = 0;
  for (let b = 0; b <= ny; b++) for (let a = 0; a <= nx; a++) { const x = M.x0 + a * FINE, y = y0 + b * FINE + (i === M.n - 1 && b === ny ? 20 : 0); let up = 0, who = 0; PIL.forEach((_, k) => { const z = pilAt(k, x, y); if (z > up) { up = z; who = k; } }); V[v++] = a ? a < nx ? x : x + 14 : x - 14; V[v++] = y; V[v++] = highAt(x, y); let down = 0; for (const [n, f] of beds) { const z = f(x, y); if (z > down) { down = z; who = n; } } V[v++] = up; V[v++] = who; V[v++] = smokeAt(x, y); V[v++] = down; }
  for (let b = 0; b < ny; b++) for (let a = 0; a < nx; a++) { const k = b * (nx + 1) + a; T[t++] = k; T[t++] = k + 1; T[t++] = k + nx + 1; T[t++] = k + 1; T[t++] = k + nx + 2; T[t++] = k + nx + 1; }
  q = { im, tex: picture(im), aft: aft ? picture(aft, true) : null, vao: gl.createVertexArray(), vb: gl.createBuffer(), ib: gl.createBuffer(), n: T.length }; gl.bindVertexArray(q.vao); gl.bindBuffer(gl.ARRAY_BUFFER, q.vb); gl.bufferData(gl.ARRAY_BUFFER, V, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 28, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 16);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, q.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, T, gl.STATIC_DRAW); gl.bindVertexArray(null); strips.set(i, q); return q;
}
function letGo(i) { const q = GL.strips.get(i), { gl } = GL; if (!q) return; gl.deleteTexture(q.tex); if (q.aft) gl.deleteTexture(q.aft); gl.deleteVertexArray(q.vao); gl.deleteBuffer(q.vb); gl.deleteBuffer(q.ib); GL.strips.delete(i); }

export function reach(L, top, bottom) {
  let a = top, b = bottom; const seen = y => { let lo = 1e9, hi = -1e9; for (let x = -10; x <= 110; x += 15) { const s = spotOn(L, x, y).y; lo = Math.min(lo, s); hi = Math.max(hi, s); } return [lo, hi]; };
  for (let n = 0; n < 24 && seen(a)[1] > top; n++) a -= 6; for (let n = 0; n < 24 && seen(b)[0] < bottom; n++) b += 6; for (let n = 0; n < 24 && seen(b - 6)[0] > bottom; n++) b -= 6; return [a, b];
}
export function drawLand(g, L, M, pics, afts, F, N, sun, time, top, bottom, u) {
  if (!open()) return false; const { c, gl, u: U, strips } = GL, m = g.getTransform(), w = g.canvas.width, h = g.canvas.height, k = m.a * u; if (gl.isContextLost()) return false;
  const [y0, y1] = L.reach || reach(L, top, bottom), at = y => clamp(Math.floor((y - M.y0) / M.strip), 0, M.n - 1), a = at(y0 - 2), b = at(y1 + 2);
  for (const i of [...strips.keys()]) if (i < a - 2 || i > b + 2) letGo(i);
  let all = true; for (let i = a; i <= b; i++) if (pics[i]) strip(M, i, pics[i], afts[i], N.beds); else all = false; for (let i = b + 1; i <= Math.min(M.n - 1, b + 2); i++) if (pics[i] && !strips.get(i)) { strip(M, i, pics[i], afts[i], N.beds); break; }
  if (!all && !strips.size) return false; pace(); const less = Math.min(1, FINEST / k) * PACE.s, cw = Math.round(w * less), ch = Math.round(h * less); if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; }
  const map = [2 * k / w, 2 * m.e / w - 1, -2 * k / h, 1 - 2 * (m.f - top * k) / h], E = { map, eye: [L.x, L.y, L.z, L.far], top: y0, bottom: y1, x0: M.x0, y0: M.y0, wide: M.x1 - M.x0, strip: M.strip, tex: i => { const q = strips.get(i); return q ? q.tex : null; }, none: GL.none };
  GL.pieces.soon(N.soon); GL.pieces.shade(N.pieces, E); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, cw, ch); gl.clearColor(0.902, 0.894, 0.941, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND); gl.useProgram(GL.p);
  gl.uniform4fv(U.map, map); gl.uniform4fv(U.eye, E.eye); gl.uniform4fv(U.room, E.room); gl.uniform1i(U.dark, 5); gl.uniform1i(U.own, 0); gl.uniform1i(U.aft, 1); gl.uniform1i(U.live, 2); gl.uniform1i(U.lump, 3); gl.uniform1f(U.dots, k * less); gl.uniform1f(U.time, time % 1000);
  const s = Math.hypot(sun[0], sun[1], 1); gl.uniform3f(U.sun, -sun[0] / s, -sun[1] / s, 1 / s); gl.uniform4f(U.now, X, plan ? plan.y : 0, 1 / W, 1 / TALL); const st = new Float32Array(48), fr = new Float32Array(32), to = new Float32Array(32); N.burst.forEach((v, i) => v && st.set(v, i * 3)); N.torn.forEach((v, i) => v && to.set([v[0], v[1], 1, v[2]], i * 4)); F.forEach((f, i) => fr.set(f, i * 4)); gl.uniform3fv(U.burst, st); gl.uniform4fv(U.torn, to); gl.uniform4fv(U.far, fr);
  gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, GL.pieces.dark);
  gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, GL.lump); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, GL.live);
  if (plan && plan.on) { gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, plan.c); gl.generateMipmap(gl.TEXTURE_2D); GL.blank = false; } else if (!GL.blank) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); gl.generateMipmap(gl.TEXTURE_2D); GL.blank = true; }
  for (let i = a; i <= b; i++) { const q = strips.get(i); if (!q) continue; gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, q.aft || GL.none); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, q.tex); gl.uniform4f(U.org, M.x0, M.y0 + i * M.strip, 1 / (M.x1 - M.x0), M.p / q.im.height); gl.bindVertexArray(q.vao); gl.drawElements(gl.TRIANGLES, q.n, gl.UNSIGNED_SHORT, 0); }
  gl.bindVertexArray(null); GL.pieces.draw(N.pieces, N.dust, E); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'low'; g.drawImage(c, 0, 0, w, h); g.restore(); return true;
}
