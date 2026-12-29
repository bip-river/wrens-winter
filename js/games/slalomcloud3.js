import { lateness, noChip } from './slalomheadshow.js';
import { resting } from './slalomrest.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const N = 512, HIGH = 24, SPAN = 150;
export const FLOW = 25;

function mapOf(im) {
  const c = Object.assign(document.createElement('canvas'), { width: N, height: N }), q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(im, 0, 0, N, N);
  const D = q.getImageData(0, 0, N, N).data, h = new Float32Array(N * N), out = new Uint8Array(N * N * 4), m = N - 1, d = SPAN / N; for (let i = 0; i < N * N; i++) h[i] = D[i * 4] / 255 * HIGH;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, r = y * N, H = h[i]; let s = 9; for (let k = 3; k < 60; k = k * 1.5 | 0) s = Math.min(s, H + 0.42 * k * d - h[r + ((x - k) & m)]);
    out[i * 4] = clamp(128 + 48 * (h[r + ((x + 2) & m)] - h[r + ((x - 2) & m)]) / (4 * d), 0, 255); out[i * 4 + 1] = clamp(128 + 48 * (h[((y + 2) & m) * N + x] - h[((y - 2) & m) * N + x]) / (4 * d), 0, 255); out[i * 4 + 2] = 255 * H / HIGH; out[i * 4 + 3] = clamp(150 + 80 * s, 0, 255);
  }
  return out;
}

const SEE = `#version 300 es
in vec2 p; out vec2 at; uniform vec4 box; void main(){ at = box.xy + (p * .5 + .5) * box.zw; gl_Position = vec4(p.x, -p.y, 0., 1.); }`;
const LOOK = `#version 300 es
precision highp float; precision highp sampler2D; in vec2 at; out vec4 o; uniform sampler2D map; uniform vec2 band; uniform vec4 her; uniform float t;
const float SPAN = ${SPAN.toFixed(1)}, V = ${FLOW.toFixed(1)};
vec4 top(vec4 a, vec4 b){ return mix(a, b, smoothstep(-.12, .12, b.b - a.b)); }
void main(){

  float x = at.x, mid = (band.x + band.y) * .5 + .0042 * (x - 50.) * (x - 50.) * step(x, 50.) + .10 * max(0., x - 50.), nar = 1. - .16 * exp(-pow((x - 50.) / 30., 2.));
  vec2 q = vec2(.70 * x + .0026 * x * x, mid + (at.y - mid) / nar);
  vec2 a = q + vec2(V * t * .96, 0.), b = q * 1.13 + vec2(V * t * .70 + 37., 51. + 1.2 * t), c = q * 2.9 + vec2(V * t * 2.3, 13.);
  vec4 A = texture(map, a / SPAN, 1.2), B = texture(map, b / SPAN, 1.2), C = texture(map, c / SPAN, .6), F = texture(map, (q * vec2(.42, 2.1) + vec2(V * t * .52, 7.)) / SPAN, 1.5); vec4 m = top(A, B - vec4(0., 0., .06, 0.));
  float h = m.b + .16 * (C.b - .5); vec2 lean = (m.rg - .502) * 5.3 + (C.rg - .502) * 1.3 + (F.rg - .502) * vec2(.3, 1.6);

  float up = at.y - band.x - 5. * sin(x * .061 + .35 * t) - 3. * sin(x * .143 - .5 * t) + 9. * smoothstep(20., -10., x), dn = band.y - at.y - 4. * sin(x * .052 - .3 * t + 2.) - 3. * sin(x * .121 + .4 * t);
  float e = min(up, dn), k = e + 26. * (h - .52), thick = smoothstep(0., 9., k), veil = .34 * smoothstep(-20., 8., e + 24. * (C.b - .5) + 12. * (B.b - .5));

  float day = smoothstep(96., 50., x + 12. * (h - .5)), over = smoothstep(64., 34., x), edge = clamp(1. - e / 26., 0., 1.);
  vec3 n = normalize(vec3(-lean.x - .30 * over + .10, -lean.y + .55 * edge * (up < dn ? 1. : -1.) * -1., 1.35)); float s = dot(n, normalize(vec3(-.86, -.10, .50))), sun = clamp(s * 1.0 + .02, 0., 1.) * mix(.35, 1., smoothstep(.35, .9, m.a)) * (.20 + .80 * day), sky = .5 + .5 * n.z;
  vec3 shade = mix(vec3(.36, .42, .78), vec3(.62, .64, .93), clamp(h * 1.05 + .12 * sky, 0., 1.)), col = mix(shade, vec3(.985, .745, .735), smoothstep(.0, .55, sun)); col = mix(col, vec3(1., .93, .84), smoothstep(.42, .92, sun)); col += vec3(.10, .035, .0) * over * (1. - sun);
  float al = max(thick, veil); col = mix(mix(vec3(.70, .70, .95), vec3(1., .86, .78), day), col, clamp(thick * 1.2, 0., 1.));

  if (her.z > 0.) { vec2 d = (at - her.xy - vec2(0., 16.)) / vec2(27., 47.); float hole = exp(-dot(d, d) * 1.3), thin = smoothstep(58., 30., x); al *= 1. - her.z * max(.95 * hole, .84 * thin * (.8 + .3 * (1. - h))); col = mix(col, mix(col, vec3(1., .84, .58), .55), her.z * max(hole, thin)); }
  al = clamp(al, 0., 1.); o = vec4(clamp(col, 0., 1.) * al, al);
}`;

export function openRiver(im, px = 1024) {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 16;
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'high-performance' }); if (!gl) return null;
  const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, SEE], [gl.FRAGMENT_SHADER, LOOK]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
  gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tex = gl.createTexture(), U = {}; for (const n of ['box', 'map', 'band', 'her', 't']) U[n] = gl.getUniformLocation(p, n);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, mapOf(im)); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  return { canvas, gl, fine: 1, lost: () => gl.isContextLost(),
    draw(box, u, t, band, her) {
      const f = Math.min(u, px / box[2], px / box[3]) * this.fine, w = Math.max(2, Math.ceil(box[2] * f)), h = Math.max(2, Math.ceil(box[3] * f)); if (canvas.width < w) canvas.width = w; if (canvas.height < h) canvas.height = h;
      gl.viewport(0, canvas.height - h, w, h); gl.disable(gl.BLEND); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(p);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(U.map, 1); gl.activeTexture(gl.TEXTURE0);
      gl.uniform4f(U.box, ...box); gl.uniform2f(U.band, ...band); gl.uniform4f(U.her, ...her); gl.uniform1f(U.t, t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); this.from = [0, 0, w, h]; return this;
    } };
}

export function plainRiver(im) {
  const M = mapOf(im), c = document.createElement('canvas'), q = c.getContext('2d'), ss = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, m = N - 1, tap = (x, y) => ((((y / SPAN * N) | 0) & m) * N + (((x / SPAN * N) | 0) & m)) * 4; let D = null;
  return { canvas: c, fine: 1, plain: true, lost: () => false,
    draw(box, u, t, band, her) {
      const f = 1.6, w = Math.ceil(box[2] * f), h = Math.ceil(box[3] * f); if (c.width !== w || c.height !== h || !D) { c.width = w; c.height = h; D = q.createImageData(w, h); } const d = D.data, mid = (band[0] + band[1]) / 2;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const x = box[0] + i / f, y = box[1] + j / f, X = 0.7 * x + 0.0026 * x * x, a = tap(X + FLOW * 0.96 * t + 4096, y), b = tap(X * 1.13 + FLOW * 0.7 * t + 4133, y * 1.13 + 51), v = M[a + 2] > M[b + 2] - 15 ? a : b, H = M[v + 2] / 255, e = Math.min(y - band[0] - 5 * Math.sin(x * 0.061 + 0.35 * t), band[1] - y - 4 * Math.sin(x * 0.052 - 0.3 * t + 2));
        const day = ss(96, 50, x), s = clamp(((128 - M[v]) / 48 + 0.55 * ss(64, 34, x) + 0.3) * 0.62 + 0.2, 0, 1) * (0.35 + 0.65 * M[v + 3] / 255) * (0.2 + 0.8 * day), k = ss(0.02, 0.62, s), o = (j * w + i) * 4; let al = ss(0, 9, e + 26 * (H - 0.52));
        if (her[2] > 0) { const p = ((x - her[0]) / 27) ** 2 + ((y - her[1] - 16) / 47) ** 2; al *= 1 - her[2] * Math.max(0.93 * Math.exp(-1.3 * p), 0.72 * ss(58, 30, x)); }
        d[o] = 255 * (0.36 + 0.26 * H + (0.64 - 0.26 * H) * k); d[o + 1] = 255 * (0.42 + 0.22 * H + (0.4 - 0.22 * H) * k); d[o + 2] = 255 * (0.78 + 0.15 * H + (-0.04 - 0.15 * H) * k); d[o + 3] = 255 * al;
      }
      q.putImageData(D, 0, 0); void mid; this.from = [0, 0, w, h]; return this;
    } };
}

export const RIVER = { it: null, off: false, lost: 0, late: null };
resting(() => { const it = RIVER.it; RIVER.it = null; return it && it.gl; });
export function river(s) {
  if (typeof document === 'undefined' || !s) return null;
  if (RIVER.it && RIVER.it.lost()) { RIVER.it = null; if (RIVER.lost++ > 2) RIVER.off = true; }
  if (!RIVER.it && !RIVER.off) try { RIVER.it = openRiver(s.im); if (RIVER.it) { RIVER.late = lateness({ least: 40 }); if (noChip(RIVER.it.gl)) RIVER.it.fine = 0.5; } else RIVER.off = true; } catch (e) { RIVER.it = null; RIVER.off = true; RIVER.why = String(e && e.message || e); }
  if (!RIVER.it) RIVER.it = plainRiver(s.im);
  return RIVER.it;
}
export const keepUp = now => { const r = RIVER.it; if (r && RIVER.late && !r.plain && RIVER.late(now) && r.fine > 0.4) r.fine -= 0.15; };
