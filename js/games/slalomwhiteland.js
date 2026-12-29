import { high } from './slalomwhite.js';
import { resting } from './slalomrest.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const LENS = { far: 260, soon: 0.34, most: [-26, 17] };
const STEP = 2, TOP = 40, COLS = 4;

let HILLS = null, M0 = null;
function hills(im, M) {
  if (HILLS && HILLS.im === im) return HILLS; const c = Object.assign(document.createElement('canvas'), { width: im.width, height: im.height }), q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(im, 0, 0);
  const D = q.getImageData(0, 0, im.width, im.height).data, w = im.width / COLS, R = im.height - 1, rows = R * COLS + 1, H = new Float32Array(w * rows); for (let y = 0; y < rows; y++) { const k = Math.min(COLS - 1, Math.floor(y / R)), r = y - k * R; for (let x = 0; x < w; x++) H[y * w + x] = Math.max(0, D[(r * im.width + k * w + x) * 4] / 255 * TOP - 1.3); }
  M0 = M; return HILLS = { im, H, w, rows };
}
export function heightAt(x, y) {
  const z = high(x, y); if (!HILLS) return z; const { H, w, rows } = HILLS, u = clamp((x - M0.x0) / STEP, 0, w - 1.001), v = clamp((y - M0.y0) / STEP, 0, rows - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, o = j * w + i;
  return z + (H[o] * (1 - a) + H[o + 1] * a) * (1 - b) + (H[o + w] * (1 - a) + H[o + w + 1] * a) * b;
}

const FINEST = 9, PACE = { s: 1, n: 0, sum: 0, at: 0, was: 0, done: false };
function pace() {
  const t = performance.now(), d = t - PACE.at; PACE.at = t; if (PACE.done || d > 100 || d < 2) return; PACE.sum += d; if (++PACE.n < 45) return;
  const ms = PACE.sum / PACE.n; PACE.n = PACE.sum = 0; if (PACE.was && ms > PACE.was * 0.93) { PACE.s = Math.min(1, PACE.s / 0.75); PACE.done = true; } else if (ms > 20.5 && PACE.s > 0.45) { PACE.was = ms; PACE.s *= 0.75; } else PACE.was = 0;
}

export function eyeStep(E, x, y, t) {
  const z = high(x, y), dt = t - E.at; if (E.z == null || !(dt >= 0) || dt > 0.5 || Math.abs(y - E.y) > 60) { E.z = z; E.v = 0; } else if (dt > 0) {
    const w = 2 / LENS.soon; for (let left = dt; left > 0; left -= 1 / 120) { const h = Math.min(left, 1 / 120), a = w * w * (z - E.z) - 2 * w * E.v; E.v += a * h; E.z += E.v * h; } E.z = clamp(E.z, z - LENS.most[1], z - LENS.most[0]);
  }
  E.at = t === t ? t : E.at; E.y = y; return E.z;
}
export const lensOf = (eye, x, y) => ({ x: 50, y, z: eye, far: LENS.far });
export function spotOn(L, x, y, z = 0) { const h = Math.min(heightAt(x, y) + z - L.z, L.far * 0.7), k = L.far / (L.far - h); return { x: L.x + (x - L.x) * k, y: L.y + (y - L.y - h) * k, k, h }; }

const VS = `#version 300 es
precision highp float; layout(location = 0) in vec3 a; uniform vec4 map, eye, org; out vec2 at, hill; out float below;
void main() { float h = a.z - eye.z, m = (eye.w - h) / eye.w; below = -h; vec2 q = vec2(eye.x + (a.x - eye.x) / m, eye.y + (a.y - eye.y - h) / m); gl_Position = vec4((map.x * q.x + map.y) * m, (map.z * q.y + map.w) * m, -(h + .2 * (a.y - eye.y)) / 600. * m, m); at = (a.xy - org.xy) * org.zw; hill = a.xy; }`;
const FS = `#version 300 es
precision highp float; uniform sampler2D own, grit; uniform vec4 eye; uniform float dots; in vec2 at, hill; in float below; out vec4 o;
float hash(vec2 p) { vec3 q = fract(p.xyx * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main() {
  float deep = smoothstep(9., 46., below); vec3 c = texture(own, at, 1.2 * deep - .35).rgb; float lum = dot(c, vec3(.3, .59, .11)), gray = 1. - min(c.r, min(c.g, c.b)) / max(.01, max(c.r, max(c.g, c.b))), snow = smoothstep(.30, .17, gray) * smoothstep(.45, .62, lum), lit = smoothstep(.74, .88, lum) * snow;

  vec4 a = texture(grit, hill * .17), b = texture(grit, hill.yx * .43 + .3); float n = a.r + b.g - 1.; c *= 1. + n * mix(.30, .045, snow);

  vec2 g = floor(hill * 1.7), e = fract(hill * 1.7) - .5; float r = hash(g); if (r > .982 && lit > .3) { float r2 = hash(g + 17.3), tw = pow(max(0., sin(6.283 * r2 + (hill.y - eye.y) * (.11 + .12 * r) + (hill.x - eye.x) * .07 + eye.y * .035)), 22.); vec2 z = (e - .5 * (vec2(r2, fract(r2 * 7.)) - .5)) * dots / 1.7; c += tw * exp(-dot(z, z) * .55) * lit * vec3(1.05, 1., .92); }
  o = vec4(mix(c, vec3(.80, .83, .90), .20 * smoothstep(12., 70., below)), 1.);
}`;
let GL = null;
resting(() => { const q = GL; if (q) GL = null; HILLS = null; return q && q.gl; });
function grit(N = 256) {
  const D = new Uint8Array(N * N * 4), F = [0, 1].map(k => { const f = new Float32Array(N * N); for (const [n, w] of [[16, 0.35], [32, 0.3], [64, 0.25], [128, 0.2]]) { const V = Array.from({ length: n * n }, (_, i) => { const s = Math.sin((i + 1) * 12.9898 + n * 7.1 + k * 3.3) * 43758.5453; return s - Math.floor(s); }); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x * n / N, v = y * n / N, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, at = (i, j) => V[(j % n) * n + i % n]; f[y * N + x] += w * ((at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b); } } return f; });
  for (let i = 0; i < N * N; i++) D.set([255 * F[0][i], 255 * F[1][i], 0, 255], i * 4); return D;
}
function open() {
  if (GL !== null) return GL || null; if (typeof document === 'undefined') { GL = false; return null; }
  let c, gl; try { c = document.createElement('canvas'); gl = c.getContext('webgl2', { alpha: false, antialias: true, depth: true, stencil: false, powerPreference: 'high-performance' }); } catch { gl = null; }
  if (!gl) { GL = false; return null; }
  try {
    const sh = (type, src) => { const q = gl.createShader(type); gl.shaderSource(q, src); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(q)); return q; }, p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (const n of ['map', 'eye', 'org', 'own', 'grit', 'dots']) u[n] = gl.getUniformLocation(p, n); GL = { c, gl, p, u, strips: new Map(), sharp: gl.getExtension('EXT_texture_filter_anisotropic') };
    GL.grit = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, GL.grit); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, grit()); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    c.addEventListener('webglcontextlost', e => { e.preventDefault(); if (GL && GL.gl === gl) GL = null; });
  } catch (e) { if (typeof console !== 'undefined') console.warn('ground: ' + String(e.message || e).slice(0, 300)); GL = false; }
  return GL || null;
}
export const landReady = A => { const s = A && A.M && A.s && A.s.high; if (!s || !s.im || !open()) return false; hills(s.im, A.M); return true; };
function picture(im) {
  const { gl, sharp } = GL, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
  for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 4); return t;
}
const FINE = 2;
function strip(M, i, im) {
  const { gl, strips } = GL; let q = strips.get(i); if (q && q.im === im) return q; if (q) letGo(i);
  const y0 = M.y0 + i * M.strip, nx = Math.round((M.x1 - M.x0) / FINE), ny = Math.round(M.strip / FINE), V = new Float32Array((nx + 1) * (ny + 1) * 3), T = new Uint16Array(nx * ny * 6); let v = 0, t = 0;
  for (let b = 0; b <= ny; b++) for (let a = 0; a <= nx; a++) { const x = M.x0 + a * FINE, y = y0 + b * FINE; V[v++] = a ? a < nx ? x : x + 14 : x - 14; V[v++] = y + (i === M.n - 1 && b === ny ? 24 : i === 0 && b === 0 ? -60 : 0); V[v++] = heightAt(x, y); }
  for (let b = 0; b < ny; b++) for (let a = 0; a < nx; a++) { const k = b * (nx + 1) + a; T[t++] = k; T[t++] = k + 1; T[t++] = k + nx + 1; T[t++] = k + 1; T[t++] = k + nx + 2; T[t++] = k + nx + 1; }
  q = { im, tex: picture(im), vao: gl.createVertexArray(), vb: gl.createBuffer(), ib: gl.createBuffer(), n: T.length }; gl.bindVertexArray(q.vao); gl.bindBuffer(gl.ARRAY_BUFFER, q.vb); gl.bufferData(gl.ARRAY_BUFFER, V, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 12, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, q.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, T, gl.STATIC_DRAW); gl.bindVertexArray(null); strips.set(i, q); return q;
}
function letGo(i) { const q = GL.strips.get(i), { gl } = GL; if (!q) return; gl.deleteTexture(q.tex); gl.deleteVertexArray(q.vao); gl.deleteBuffer(q.vb); gl.deleteBuffer(q.ib); GL.strips.delete(i); }
export function reach(L, top, bottom) {
  let a = top, b = bottom; const seen = y => { let lo = 1e9, hi = -1e9; for (let x = -10; x <= 110; x += 15) { const s = spotOn(L, x, y).y; lo = Math.min(lo, s); hi = Math.max(hi, s); } return [lo, hi]; };
  for (let n = 0; n < 24 && seen(a)[1] > top; n++) a -= 6; for (let n = 0; n < 24 && seen(b)[0] < bottom; n++) b += 6; for (let n = 0; n < 24 && seen(b - 6)[0] > bottom; n++) b -= 6; return [a, b];
}
export function drawLand(g, L, M, pics, top, bottom, u) {
  if (!open()) return false; const { c, gl, u: U, strips } = GL, m = g.getTransform(), w = g.canvas.width, h = g.canvas.height, k = m.a * u; if (gl.isContextLost()) return false;
  const [y0, y1] = L.reach || reach(L, top, bottom), at = y => clamp(Math.floor((y - M.y0) / M.strip), 0, M.n - 1), a = at(y0 - 2), b = at(y1 + 2);
  for (const i of [...strips.keys()]) if (i < a - 2 || i > b + 2) letGo(i); for (let i = a; i <= b; i++) if (pics[i]) strip(M, i, pics[i]); for (let i = b + 1; i <= Math.min(M.n - 1, b + 2); i++) if (pics[i] && !strips.get(i)) { strip(M, i, pics[i]); break; }
  if (!strips.size) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#edf0f7'; g.fillRect(0, 0, w, h); g.restore(); return true; }
  pace(); const less = Math.min(1, FINEST / k) * PACE.s, cw = Math.round(w * less), ch = Math.round(h * less); if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cw, ch); gl.clearColor(0.93, 0.94, 0.97, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND); gl.useProgram(GL.p);
  gl.uniform4f(U.map, 2 * k / w, 2 * m.e / w - 1, -2 * k / h, 1 - 2 * (m.f - top * k) / h); gl.uniform4f(U.eye, L.x, L.y, L.z, L.far); gl.uniform1i(U.own, 0); gl.uniform1i(U.grit, 1); gl.uniform1f(U.dots, k * less); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, GL.grit); gl.activeTexture(gl.TEXTURE0);
  for (let i = a; i <= b; i++) { const q = strips.get(i); if (!q) continue; gl.bindTexture(gl.TEXTURE_2D, q.tex); gl.uniform4f(U.org, M.x0, M.y0 + i * M.strip, 1 / (M.x1 - M.x0), M.p / q.im.height); gl.bindVertexArray(q.vao); gl.drawElements(gl.TRIANGLES, q.n, gl.UNSIGNED_SHORT, 0); }
  gl.bindVertexArray(null); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'low'; g.drawImage(c, 0, 0, w, h); g.restore(); return true;
}
