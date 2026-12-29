import { keep } from './slalompalette.js';
import { resting } from './slalomrest.js';

export const METALS = { 1: 'bronze', 2: 'silver', 3: 'gold', 4: 'diamond' };
const N = 960;
const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function blur(a, n, r) {
  let s = a, d = new Float32Array(n * n);
  for (let k = 0; k < 3; k++) for (const across of [true, false]) {
    for (let j = 0; j < n; j++) {
      let sum = 0; const at = across ? i => j * n + i : i => i * n + j;
      for (let i = -r; i <= r; i++) sum += s[at(clamp(i, 0, n - 1))];
      for (let i = 0; i < n; i++) { d[at(i)] = sum / (2 * r + 1); sum += s[at(Math.min(n - 1, i + r + 1))] - s[at(Math.max(0, i - r))]; }
    }
    [s, d] = [d, s === a ? new Float32Array(n * n) : s];
  }
  return s;
}
function grey(draw) { const c = sheet(N, N), g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, N, N); keep(draw, null, [g]); const p = g.getImageData(0, 0, N, N).data, o = new Float32Array(N * N); for (let i = 0; i < o.length; i++) o[i] = p[i * 4] / 255; return o; }
function round(g, text, r, size, low = false, gap = 0.12) {
  g.font = `600 ${size}px Jost, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
  const T = [...text.toUpperCase()], w = T.map(c => g.measureText(c).width + size * gap), all = w.reduce((a, b) => a + b, 0), k = Math.min(1, 2.5 * r / all); let at = -all * k / r / 2;
  T.forEach((c, i) => { const a = at + w[i] * k / r / 2; at += w[i] * k / r; g.save(); g.translate(N / 2, N / 2); g.rotate(low ? -a : a); g.translate(0, low ? r : -r); g.scale(k, 1); g.fillText(c, 0, 0); g.restore(); });
}
function face(o) {
  let H = new Float32Array(N * N), SX = null, SY = null;
  if (o.relief) {
    const part = k => grey(g => { const s = N * 0.80, w = o.relief.width / 3; g.save(); g.fillStyle = k ? '#808080' : '#000'; g.fillRect(0, 0, N, N); g.beginPath(); g.arc(N / 2, N / 2, s / 2, 0, 7); g.clip(); g.imageSmoothingQuality = 'high'; g.drawImage(o.relief, w * k, 0, w, o.relief.height, (N - s) / 2, (N - s) / 2, s, s); g.restore(); });
    const open_ = a => { for (let i = 0; i < a.length; i++) { const v = (a[i] * 255 - 128) / 127; a[i] = 3 * v * Math.abs(v); } return a; }; H = part(0); for (let i = 0; i < H.length; i++) H[i] *= 0.62; SX = open_(part(1)); SY = open_(part(2));
  } else if (o.flake) { const v = blur(grey(g => flake(g, N * 0.27)), N, 2); for (let i = 0; i < H.length; i++) H[i] = v[i] * 0.5; }
  const w = blur(grey(g => {
    if (o.big) {
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
      const line = (t, y, size, weight = 500, sp = 0) => { if (!t) return; g.font = `${weight} ${size}px Jost, system-ui, sans-serif`; if ('letterSpacing' in g) g.letterSpacing = sp + 'px'; const m = g.measureText(t).width; if (m > N * 0.66) g.font = `${weight} ${size * N * 0.66 / m}px Jost, system-ui, sans-serif`; g.fillText(t, N / 2, y); if ('letterSpacing' in g) g.letterSpacing = '0px'; };
      line(o.big, N * 0.485, N * 0.185, 500); line(o.small, N * 0.63, N * 0.058, 500, 1); line(o.word, N * 0.335, N * 0.052, 600, 6);
      g.strokeStyle = '#fff'; g.lineWidth = N * 0.0038; for (const y of [0.385, 0.578]) { g.beginPath(); g.moveTo(N * 0.36, N * y); g.lineTo(N * 0.64, N * y); g.stroke(); }
      g.save(); g.translate(N / 2, N * 0.742); g.scale(0.17, 0.17); g.translate(-N / 2, -N / 2); flake(g, N * 0.27); g.restore();
    }
    if (o.name) round(g, o.name, N * 0.4385, N * 0.047);
    if (o.foot) round(g, o.foot, N * 0.4385, N * (o.name ? 0.036 : 0.047), true, o.name ? 0.22 : 0.12);
    g.strokeStyle = '#fff'; g.lineWidth = N * 0.0036; g.beginPath(); g.arc(N / 2, N / 2, N * 0.402, 0, 7); g.stroke();
  }), N, 1);
  const V = SX ? H.slice() : null; for (let i = 0; i < H.length; i++) H[i] = Math.max(H[i], w[i] * 0.55);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const r = Math.hypot(x + 0.5 - N / 2, y + 0.5 - N / 2) / (N / 2), t = clamp((r - 0.925) / 0.022, 0, 1), e = clamp((r - 0.972) / 0.028, 0, 1); if (r > 0.92) H[y * N + x] = Math.max(H[y * N + x], t * t * (3 - 2 * t) * 0.9) * (1 - 0.75 * e * e); }
  const px = new Float32Array(N * N * 4), K = 19 * N / 640;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x; let dx = (H[i + (x < N - 1 ? 1 : 0)] - H[i - (x ? 1 : 0)]) * K, dy = (H[i + (y < N - 1 ? N : 0)] - H[i - (y ? N : 0)]) * K;
    if (V && Math.hypot(x - N / 2, y - N / 2) < N * 0.394) { dx = SX[i]; dy = SY[i]; }
    px[i * 4] = clamp(dx, -3, 3); px[i * 4 + 1] = clamp(dy, -3, 3); px[i * 4 + 2] = H[i]; px[i * 4 + 3] = 1;
  }
  return px;
}
function flake(g, r) {
  g.save(); g.translate(N / 2, N / 2); g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineJoin = 'round';
  for (let k = 0; k < 6; k++) {
    g.rotate(Math.PI / 3); g.lineWidth = r * 0.085; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r); g.stroke();
    for (const [a, l] of [[0.36, 0.20], [0.60, 0.27], [0.82, 0.16]]) { g.beginPath(); g.moveTo(-l * r * 0.87, -a * r - l * r * 0.5); g.lineTo(0, -a * r); g.lineTo(l * r * 0.87, -a * r - l * r * 0.5); g.stroke(); }
  }
  g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6; g.lineTo(Math.cos(a) * r * 0.16, Math.sin(a) * r * 0.16); } g.closePath(); g.lineWidth = r * 0.05; g.stroke(); g.restore();
}

const VS = 'attribute vec2 p; varying vec2 q; void main(){ q = p; gl_Position = vec4(p, 0., 1.); }';
const FS = `precision highp float; varying vec2 q; uniform sampler2D A, B, E; uniform mat3 R; uniform float m, px, dim, lit, gl; uniform vec3 L, Lc;
const float T = .062, O = 1.06;

vec3 env(vec3 r, float b){
  vec2 u = vec2(.5 + r.x * .46, .5 - r.y * .46); vec3 e = texture2D(E, u, b).rgb; float w = .10 + b * .055;
  float k = .46 + .26 * smoothstep(-.7, .7, r.y) + 1.05 * smoothstep(.40 + w, .40 - w, abs(r.y - .52 + r.x * .34)) * smoothstep(-1.1, -.1, -r.x + .5) + .42 * smoothstep(.22 + w, .22 - w, abs(r.y + .55 - r.x * .2)) - .26 * smoothstep(.16 + w, .16 - w, abs(r.y + .30));
  return mix(vec3(k), e * 1.2, .30);
}
float h1(float n){ return fract(sin(n * 91.7) * 43758.5); }

const float FIT = .87, SET = 46.;
vec3 stones(vec3 under, vec2 at, float s, float dim){
  float cell = floor(atan(at.y, at.x) / 6.2831853 * SET + .5), a0 = cell / SET * 6.2831853;
  vec2 p = (at - vec2(cos(a0), sin(a0)) * (FIT + 1.) * .5) / ((1. - FIT) * .5); float d = length(p);
  if (d > 1.) return under * .82;
  float ring = d < .46 ? 0. : d < .74 ? 1. : 2., turn = atan(p.y, p.x) / 6.2831853 + (ring > .5 && ring < 1.5 ? 0. : .0625), sec = floor(fract(turn) * 8.);
  float id = mod(cell, SET) * 29. + ring * 11. + sec + (s > 0. ? 0. : 500.), h = h1(id);
  float fa = (sec + .5) / 8. * 6.2831853 - (ring > .5 && ring < 1.5 ? 0. : .3927), tilt = ring < .5 ? .14 : ring < 1.5 ? .5 : .85;
  vec3 fn = R * normalize(vec3(cos(fa) * tilt * s, sin(fa) * tilt, s));
  float v = fract(h + fn.x * 1.7 + fn.y * 1.2);
  vec3 c = mix(vec3(.34, .43, .60), vec3(.99, .995, 1.), smoothstep(.08, .70, v));
  if (ring < .5) c = mix(c, vec3(.80, .87, .98), .45);
  if (h1(id + 3.) > .9) c = mix(c, .72 + .28 * cos(6.2831853 * (v + vec3(0., .33, .67))), .5);
  float flash = pow(max(0., sin(3.14159 * (h1(mod(cell, SET) + (s > 0. ? 7. : 77.)) * 5. + (R * vec3(0., 0., s)).x * 4. + fn.y * .6))), 14.);
  c += flash * (.45 * exp(-d * d * 5.) + .8 * exp(-abs(p.x) * 9. - abs(p.y) * 1.8) + .8 * exp(-abs(p.y) * 9. - abs(p.x) * 1.8));
  c = mix(c, vec3(.80, .85, .94), smoothstep(.84, .95, d));
  c = clamp(c, 0., 1.);
  return mix(c, vec3(dot(c, vec3(.33))) * .8 + .1, dim);
}
void main(){
  vec3 o = vec3(q * O, 3.), d = vec3(0., 0., -1.); vec3 ro = o * R, rd = d * R;
  float s = rd.z < 0. ? 1. : -1., t = (s * T - ro.z) / rd.z; vec3 P = ro + rd * t, n; float r = length(P.xy), side = 0., H = 0., cov = 1.; vec2 g = vec2(0.);
  float pw = px * O;
  float di = step(3.5, m), fit = mix(1., FIT, di);
  if (r < 1.) {
    vec2 uv = clamp(vec2(P.x * s, -P.y) / fit, -1., 1.) * .5 + .5; vec4 c = s > 0. ? texture2D(A, uv) : texture2D(B, uv); g = c.rg; H = c.b; n = normalize(vec3(-g.x * s, g.y, s));
  } else {
    float a = dot(rd.xy, rd.xy), b = dot(ro.xy, rd.xy), c = dot(ro.xy, ro.xy) - 1., D = b * b - a * c; side = 1.;
    if (D <= 0. || a < 1e-5) { gl_FragColor = vec4(0.); return; }
    t = (-b - sqrt(D)) / a; P = ro + rd * t; if (abs(P.z) > T) { gl_FragColor = vec4(0.); return; }
    float an = atan(P.y, P.x) * 150.; n = normalize(vec3(P.xy, 0.) + .22 * sin(an) * vec3(-P.y, P.x, 0.)); H = .7;
  }
  if (di > .5 && side < .5 && r > fit) { g = vec2(0.); H = .5; n = vec3(0., 0., s); }
  vec3 k = m < 1.5 ? vec3(.86, .43, .22) : m < 2.5 ? vec3(.74, .77, .82) : m < 3.5 ? vec3(1.05, .72, .25) : vec3(.94, .98, 1.06);
  vec3 W = R * n, V = vec3(0., 0., 1.); float nv = max(0., W.z);
  vec3 rf = reflect(-V, W); float rough = mix(.10, .42, smoothstep(.02, .30, H)) + side * .2;
  vec3 e = env(rf, rough * 9.); float el = dot(e, vec3(.3, .59, .11)); e = mix(vec3(el), e, m < 1.5 || (m > 2.5 && m < 3.5) ? .35 : .60); e = pow(e, vec3(1.25)) * 1.62;
  vec3 hv = normalize(L + V); float nl = max(0., dot(W, L)), nh = max(0., dot(W, hv)); float a2 = pow(rough + .06, 4.), dn = nh * nh * (a2 - 1.) + 1., D2 = a2 / (3.1416 * dn * dn);
  float ao = side > .5 ? .8 : mix(.62, 1., smoothstep(0., .40, H)) * (1. - .34 * smoothstep(.5, 2.4, length(g)));
  vec3 F = k + (1. - k) * pow(1. - nv, 5.);
  vec3 col = F * e * ao + F * Lc * (D2 * .22 * nl + .34 * nl * smoothstep(.05, .4, H)) * ao;

  float gw = P.x * .82 + P.y * .57 - gl; col += F * Lc * .55 * exp(-gw * gw * 60.) * (.35 + .65 * smoothstep(.0, .5, H)) * step(side, .5);

  if (di > .5 && side < .5 && r < .91 * fit) {
    vec3 en = vec3(.012, .035, .14) + e * vec3(.02, .05, .16) + vec3(.9, .95, 1.) * pow(nh, 160.) * .9 + vec3(.05, .09, .25) * smoothstep(-.6, .8, P.y);
    col = mix(col, en, 1. - smoothstep(.20, .30, H));
  }
  col = 1. - exp(-col * 1.35 * lit);
  col = pow(mix(col, vec3(dot(col, vec3(.33))) * .8 + .1, dim), vec3(.86));
  if (di > .5 && side < .5 && r > fit) col = stones(col, vec2(P.x * s, P.y), s, dim);
  gl_FragColor = vec4(col, 1.);
}`;
const live = new Set();
resting(() => { const a = [...live]; live.clear(); return a; });
let broken = false;
export class Coin {
  constructor(o, size = 480) {
    this.o = o; this.c = sheet(size, size); this.ok = false; if (broken) return;
    try {
      const gl = this.gl = this.c.getContext('webgl2', { alpha: true, premultipliedAlpha: false, antialias: false, preserveDrawingBuffer: true }); if (!gl) throw 0;
      const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
      const p = this.p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      this.u = n => gl.getUniformLocation(p, n); ['A', 'B', 'E'].forEach((n, i) => gl.uniform1i(this.u(n), i));
      const tex = (i, put) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); put(); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); };
      const lay = (i, f) => tex(i, () => {
        let n = N, a = f; for (let k = 0; ; k++) {
          gl.texImage2D(gl.TEXTURE_2D, k, gl.RGBA16F, n, n, 0, gl.RGBA, gl.FLOAT, a); if (n % 2 || n < 10) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, k); break; }
          const h = n / 2, b = new Float32Array(h * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < h; x++) for (let c = 0; c < 4; c++) { const p = (y * 2 * n + x * 2) * 4 + c; b[(y * h + x) * 4 + c] = (a[p] + a[p + 4] + a[p + n * 4] + a[p + n * 4 + 4]) / 4; } a = b; n = h;
        }
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      });
      lay(0, face(o.front || { flake: true })); lay(1, o.back ? face(o.back) : face({ flake: true }));
      this.see(o.env, tex); live.add(gl); this.ok = true;
    } catch (e) { broken = !this.gl; if (typeof console !== 'undefined' && e && e.message) console.warn('coin', e.message); }
  }
  see(env, tex) {
    const gl = this.gl, c = sheet(128, 128), g = c.getContext('2d');
    if (env) { try { g.drawImage(env, 0, 0, 128, 128); } catch { env = null; } }
    if (!env) { const l = g.createLinearGradient(0, 0, 0, 128); l.addColorStop(0, '#5f86c4'); l.addColorStop(0.42, '#dfe8f4'); l.addColorStop(0.5, '#4d5568'); l.addColorStop(0.56, '#e9eef8'); l.addColorStop(1, '#a9bbdc'); keep(() => { g.fillStyle = l; g.fillRect(0, 0, 128, 128); }, null, []); }
    const v = g.createRadialGradient(64, 58, 26, 64, 64, 92); v.addColorStop(0, 'rgba(10,14,30,0)'); v.addColorStop(1, 'rgba(10,14,30,.5)'); g.fillStyle = v; g.fillRect(0, 0, 128, 128);
    tex(2, () => { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); });
  }
  draw(yaw = 0, nod = 0, roll = 0, m = this.o.m || 3, dim = 0) {
    const gl = this.gl, o = this.o; if (!this.ok || gl.isContextLost()) return this.c;
    const a = Math.cos(yaw), b = Math.sin(yaw), c = Math.cos(nod), d = Math.sin(nod), e = Math.cos(roll), f = Math.sin(roll);
    const Y = [a, 0, -b, 0, 1, 0, b, 0, a], X = [1, 0, 0, 0, c, d, 0, -d, c], Z = [e, f, 0, -f, e, 0, 0, 0, 1], mul = (p, q) => { const r = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r[i * 3 + j] = p[j] * q[i * 3] + p[3 + j] * q[i * 3 + 1] + p[6 + j] * q[i * 3 + 2]; return r; };
    gl.viewport(0, 0, this.c.width, this.c.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniformMatrix3fv(this.u('R'), false, mul(Z, mul(X, Y))); gl.uniform1f(this.u('m'), m); gl.uniform1f(this.u('px'), 2 / this.c.width); gl.uniform1f(this.u('dim'), dim); gl.uniform1f(this.u('lit'), o.lit || 1);
    const s = o.sun || [-0.55, 0.62, 0.56], l = Math.hypot(...s); gl.uniform3f(this.u('L'), s[0] / l, s[1] / l, s[2] / l); gl.uniform3f(this.u('Lc'), ...(o.sunColor || [1.9, 1.7, 1.4])); gl.uniform1f(this.u('gl'), this.glint == null ? 9 : this.glint); gl.drawArrays(gl.TRIANGLES, 0, 3); return this.c;
  }
  still(size, m, dim = 0, yaw = -0.16, nod = 0.10, lit = 0) { const was = this.o.lit; if (lit) this.o.lit = lit; const c = sheet(size, size), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(this.draw(yaw, nod, 0, m, dim), 0, 0, size, size); this.o.lit = was; return c; }
  drop() { live.delete(this.gl); const x = this.gl && this.gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); this.ok = false; }
}
