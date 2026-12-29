import { lateness, noChip } from './slalomheadshow.js';
import { resting } from './slalomrest.js';

const { min, max, ceil, floor, sin } = Math;
export const N = 256;

let NOISE = null;
export function noise() {
  if (NOISE) return NOISE; const D = new Uint8Array(N * N * 4), rnd = (i, j, k) => { const s = sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - floor(s); }, F = {};
  const heads = (n, k) => { const o = new Float32Array(N * N), c = N / n; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = floor(x / c), j = floor(y / c); let d = 9; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const a = (i + p + n) % n, b = (j + q + n) % n, X = i + p + rnd(a, b, k) - x / c, Y = j + q + rnd(a, b, k + 1) - y / c; d = min(d, X * X + Y * Y); } o[y * N + x] = max(0, 1 - d * 0.95); } return o; };
  const soft = (n, k) => { const o = new Float32Array(N * N), c = N / n; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / c, v = y / c, i = floor(u), j = floor(v), f = u - i, g = v - j, p = f * f * (3 - 2 * f), q = g * g * (3 - 2 * g), a = (i + 1) % n, b = (j + 1) % n; o[y * N + x] = (rnd(i, j, k) * (1 - p) + rnd(a, j, k) * p) * (1 - q) + (rnd(i, b, k) * (1 - p) + rnd(a, b, k) * p) * q; } return o; };
  const sum = (L) => { const o = new Float32Array(N * N); for (const [a, w] of L) for (let i = 0; i < o.length; i++) o[i] += a[i] * w; return o; };
  F.a = sum([[heads(5, 1), 0.5], [heads(11, 4), 0.28], [heads(23, 7), 0.15], [heads(47, 9), 0.07]]); F.b = sum([[soft(4, 11), 0.55], [soft(9, 13), 0.3], [soft(19, 15), 0.15]]); F.c = sum([[soft(32, 17), 0.35], [soft(64, 19), 0.35], [soft(128, 21), 0.3]]); F.d = sum([[heads(6, 31), 0.5], [heads(13, 34), 0.28], [heads(26, 37), 0.15], [heads(52, 39), 0.07]]);
  for (let i = 0; i < N * N; i++) { D[i * 4] = 255 * F.a[i]; D[i * 4 + 1] = 255 * F.b[i]; D[i * 4 + 2] = 255 * F.c[i]; D[i * 4 + 3] = 255 * F.d[i]; }
  return (NOISE = D);
}

export function programOf(gl, vs, fs) {
  const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
  const U = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name; U[a] = gl.getUniformLocation(p, a); } return { p, U };
}

export function reelOf(bytes) {
  const n = new DataView(bytes).getUint32(0, true), M = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 4, n))); let at = 4 + n; M.at = M.sizes.map(s => { const a = at; at += s; return [a, s]; }); M.bytes = bytes; return M;
}
const AHEAD = 7;
function reader(M) {
  const here = new Map(), going = new Set(), shut = im => im && im.close && im.close();
  return { here, busy: () => going.size > 0,
    want(k) {
      for (const [i, im] of here) if ((i - k + M.n) % M.n > AHEAD) { shut(im); here.delete(i); }
      for (let j = 0; j < AHEAD && going.size < 3; j++) { const i = (k + j) % M.n; if (here.has(i) || going.has(i)) continue; going.add(i); createImageBitmap(new Blob([new Uint8Array(M.bytes, ...M.at[i])], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).then(im => { going.delete(i); here.set(i, im); }, () => going.delete(i)); }
    } };
}

const FLAT = `#version 300 es
layout(location=0) in vec2 c; uniform vec4 box; out vec2 at; void main(){ at = box.xy + (c * .5 + .5) * box.zw; gl_Position = vec4(c.x, -c.y, 0., 1.); }`;
const SHOW = `#version 300 es
precision highp float; in vec2 at; uniform sampler2D one, two, map, run1, run2; uniform vec4 field, her, hole; uniform float mixed, thin, born, tail, clock, much, open, grow, slid, lap, between, left; uniform vec2 dot_; out vec4 o;
vec4 of(vec2 v){
  v = clamp(v, vec2(.001), vec2(.999)); vec2 c = vec2(v.x, clamp(v.y * .5, dot_.y, .5 - dot_.y)), a = vec2(v.x, clamp(.5 + v.y * .5, .5 + dot_.y, 1. - dot_.y));
  vec4 p = vec4(texture(one, c).rgb, texture(one, a).g), q = vec4(texture(two, c).rgb, texture(two, a).g); float w = mix(p.a, q.a, mixed); return vec4(w > .003 ? mix(p.rgb * p.a, q.rgb * q.a, mixed) / w : q.rgb, w);
}
void main(){

  float slow = clock * .37, big = grow * (1. + .07 * sin(slow * .61)); vec2 p = vec2(50. + (at.x - 50.) / (1. + .10 * sin(slow * .43 + 1.)) + 6. * sin(slow * .29) , at.y / big); p += (vec2(texture(map, at / 900. + vec2(slow * .009, 0.)).g, texture(map, at / 760. + vec2(.37, slow * .007)).g) - .5) * vec2(40., 24.) * smoothstep(-6., -50., at.y);
  if (born < 1.) p = vec2(50. + (p.x - 50.) / mix(.66, 1., born), p.y / mix(.22, 1., born)); if (thin > 0.) p.x -= 16. * thin;
  vec2 size = field.yw - field.xz, v = (p - field.xz) / size; float over = max(0., abs(v.x - .5) - .44); v.y -= over * .7 * smoothstep(1., .85, v.y); v.x = v.x > .94 ? 1.88 - v.x : v.x < .06 ? .12 - v.x : v.x; bool past = v.y > 1.; if (past && much <= 0.) discard;

  float far = field.z + 52. - p.y, other = smoothstep(-22., 22., far + 60. * (texture(map, at / 83.).g - .5) + 22. * (texture(map, at / 27.).r - .4)); vec2 v2 = vec2(fract(v.x + .43), fract(far / 44.)); v2.x = 1. - abs(1. - 2. * v2.x);
  vec4 f = of(v); if (other > 0.) { vec4 h = mix(of(vec2(v2.x, (104. - 50. * v2.y) / size.y)), of(vec2(1. - v2.x, (104. - 50. * fract(v2.y + .5)) / size.y)), smoothstep(.2, .8, abs(2. * v2.y - 1.))); h.rgb = mix(h.rgb, vec3(.76, .80, .92) * (.90 + .2 * texture(map, at / 97. + slow * .01).g), .5 + .42 * smoothstep(0., 48., far)); f = vec4(mix(f.rgb, h.rgb, other), mix(f.a, max(h.a, .94), other)); } vec2 e = dot_ * vec2(1., 2.) * 1.7; vec3 soft = (of(v + vec2(e.x, 0.)).rgb + of(v - vec2(e.x, 0.)).rgb + of(v + vec2(0., e.y)).rgb + of(v - vec2(0., e.y)).rgb) * .25;

  float g = texture(map, at / 9. + vec2(0., clock * .9)).b + texture(map, at / 23. - vec2(clock * .3, clock * .5)).r - 1.; f.rgb = clamp(f.rgb + (f.rgb - soft) * .55 * (1. - other) + g * .035 * f.a, 0., 1.);

  { float in_ = smoothstep(.06, .20, f.b - f.r) * smoothstep(-24., -46., at.y / grow); if (in_ > 0.) { vec2 q = vec2(.5 + (at.x - 50. - 14. * sin(slow * .21)) / 175. + .11, (14. + abs(size.y - 40. + (at.y / big + 24.) * .92)) / size.y); vec4 h = of(q); float dull = smoothstep(.05, .22, h.b - h.r); vec3 c = mix(h.rgb, vec3(.70, .75, .90) * (.86 + .3 * texture(map, at / 90. + slow * .01).r), dull * .75); f.rgb = mix(f.rgb, mix(vec3(.72, .77, .91), c * vec3(.90, .93, 1.), .72), .82 * in_ * smoothstep(.2, .7, h.a)); } }

  float cool = smoothstep(.16, .34, f.b - f.r) * smoothstep(-46., -30., at.y), a = f.a; if (cool > 0.) { vec2 w = vec2(texture(map, at / 31. + vec2(clock * .05, 0.)).g, texture(map, at / 13. + vec2(0., clock * .16)).b * .55 + texture(map, at / 41. - vec2(0., clock * .07)).r * .45) - .5; a = mix(a, min(a + .5, of(v + w * vec2(.05, .11)).a), cool); f.rgb = mix(f.rgb, vec3(.41, .50, .83), cool * .7); }
  a = clamp(a + g * .22 * a * (1. - a) * 4., 0., 1.);
  if (past) a = 0.; if (left > 0.) a *= 1. - left * smoothstep(-48., 6., far - 30. + 40. * (texture(map, at / 53.).g - .5));
  if (born < 1.) { float n = texture(map, at / 57. + vec2(clock * .02, clock * .05)).g * .62 + texture(map, at / 21. - vec2(clock * .04, 0.)).r * .5; a *= smoothstep(-.07, .11, born * 1.75 - .12 - n - .30 * smoothstep(30., 52., abs(at.x - 50.)) * (1. - born)); }
  float reach = 1.; if (tail < 900.) { float n = texture(map, at / 61. + vec2(0., clock * .03)).g * .6 + texture(map, at / 19. - vec2(clock * .05, 0.)).r * .4; reach = smoothstep(-tail - 14., -tail + 14., at.y + 34. * (n - .5)); a *= reach; }
  if (thin > 0.) { float n = texture(map, at / 71. + vec2(clock * .012, clock * .02)).g * .6 + texture(map, at / 29. - vec2(clock * .03, 0.)).r * .5; a *= 1. - smoothstep(-.10, .12, thin * 1.5 - .25 - n); }
  if (her.w > 0.) { vec2 d = (at - her.xy) / vec2(her.z, her.z * 1.2); a *= 1. - her.w * exp(-dot(d, d)); }
  if (much > 0.) {
    vec2 d = (at - hole.xy) / hole.zw; float n = texture(map, at / 47. + vec2(clock * .03, clock * .06)).g * .55 + texture(map, at / 23. - vec2(clock * .05, clock * .08)).r * .45, r = length(d) + 1.1 * (n - .5), gap = (1. - smoothstep(.55, 1.12, r)) * open;

    float rag = (texture(map, vec2(at.x / 83., clock * .028)).g - .5) * 24. + (texture(map, vec2(at.x / 29., clock * .06)).r - .5) * 7. + (texture(map, at / 13. - vec2(0., clock * .3)).r - .5) * 3.4, lip = mix(rag * .42 + 1.5, rag - 5., open) - at.y;
    vec2 q = (at + vec2(0., slid)) / 64.; float bank = texture(map, vec2(at.x / 260., (at.y + slid + lap) / 88.)).g * .6 + texture(map, vec2(at.x / 90., (at.y + slid + lap) / 31.)).r * .4; vec3 s = mix(texture(run1, q).rgb, texture(run2, q).rgb, between); lip += (s.r - .72) * 9.; s *= mix(vec3(1.), mix(vec3(.80, .86, 1.), vec3(1.05, 1.035, 1.01), smoothstep(.34, .64, bank)), .3); float b = smoothstep(-.3, .7, lip);

    s = mix(s, s * vec3(.70, .79, .98), (1. - left) * .85 * smoothstep(.30, 1., r) * smoothstep(.25, -.7, d.x)); s *= mix(vec3(1.), vec3(.66, .75, .97), .9 * smoothstep(5.5, .4, lip)); s = mix(s, vec3(1., .985, .97), .45 * smoothstep(4., 6.5, lip) * smoothstep(12., 7.5, lip));
    float fine = texture(map, vec2(at.x / 26., (at.y - clock * 24.) / 74.)).g * .6 + texture(map, vec2(at.x / 11., (at.y - clock * 37.) / 47.)).r * .4; s = mix(s, vec3(.955, .96, .995), (1. - left) * .75 * smoothstep(.44, .72, fine));
    if (born < 1.) reach *= mix(1. - smoothstep(1., 1.9, r), 1., born);
    b *= smoothstep(0., .4, much) * (1. - left) * reach; a *= 1. - gap;
    float under_ = reach * (1. - b) * smoothstep(-5.5, -.2, lip) * .8 * much * (1. - left); o = vec4(vec3(.41, .50, .83) * under_ * (1. - a) + f.rgb * a + s * b * (1. - a), a + (1. - a) * max(b, under_)); return;
  }
  o = vec4(f.rgb * a, a);
}`;
export function openWall(M) {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 16; const R = reader(M);
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'high-performance' }); if (!gl) return null;
  const P = programOf(gl, FLAT, SHOW), U = P.U, V = gl.createVertexArray(); gl.bindVertexArray(V); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  const tex = (unit, set) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); set(); return t; }, plain = () => { for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); };
  tex(1, () => { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, noise()); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); });
  const held = [2, 3].map(u => ({ u, k: -1, t: tex(u, () => { gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, M.w, M.h * 2); plain(); }) }));
  const load = (h, k) => { const im = R.here.get(k); if (!im) return false; gl.activeTexture(gl.TEXTURE0 + h.u); gl.bindTexture(gl.TEXTURE_2D, h.t); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, im); h.k = k; return true; };
  let F = null; const flow = { set(bytes) { if (F || !bytes) return; const M = reelOf(bytes); F = { M, R: reader(M), held: [4, 5].map(u => ({ u, k: -1, t: tex(u, () => { gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, M.w, M.h); plain(); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.REPEAT); }) })) }; },
    warm(t) { if (F) F.R.want(floor(t * F.M.fps) % F.M.n); },
    at(t) {
      if (!F) return null; const f = t * F.M.fps, k = floor(f) % F.M.n, n = (k + 1) % F.M.n, put = (h, k) => { const im = F.R.here.get(k); if (!im) return false; gl.activeTexture(gl.TEXTURE0 + h.u); gl.bindTexture(gl.TEXTURE_2D, h.t); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, im); h.k = k; return true; };
      F.R.want(k); let m = f - floor(f); if (F.held[0].k !== k && F.held[1].k === k) F.held.reverse(); const [A, B] = F.held; if (A.k !== k && !put(A, k)) { if (A.k < 0) return null; m = 0; } if (B.k !== n && !put(B, n)) m = 0; return [A.u, B.u, m];
    } };
  return { canvas, gl, M, flow, fine: 1, late: 0, lost: () => gl.isContextLost(), warm(t) { R.want(floor(t * M.fps) % M.n); }, reading: () => R.busy() || (!!F && F.R.busy()), ready: t => [0, 1].every(j => { const k = (floor(t * M.fps) + j) % M.n; return R.here.has(k) || held.some(h => h.k === k); }),
    draw(t, box, u, her, thin = 0, run = null, born = 1, tail = 1e3) {
      const f = t * M.fps, k = floor(f) % M.n, n = (k + 1) % M.n; R.want(k); let [A, B] = held; let m = f - floor(f);
      if (A.k !== k && B.k === k) { held.reverse(); [A, B] = held; } if (A.k !== k && !load(A, k)) { if (A.k < 0) return null; m = 0; this.late++; } if (B.k !== n && !load(B, n)) m = 0;
      const s = min(u, 7) * this.fine, w = max(8, ceil(box[2] * s)), h = max(8, ceil(box[3] * s)); if (canvas.width < w) canvas.width = w; if (canvas.height < h) canvas.height = h;
      gl.viewport(0, canvas.height - h, w, h); gl.disable(gl.BLEND); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(P.p); gl.uniform1i(U.one, A.u); gl.uniform1i(U.two, B.u); gl.uniform1i(U.map, 1); gl.uniform4f(U.box, ...box); gl.uniform4f(U.field, M.x0, M.x1, M.r0, M.r1); gl.uniform4f(U.her, ...her); gl.uniform1f(U.mixed, m); gl.uniform1f(U.thin, thin); gl.uniform1f(U.born, born); gl.uniform1f(U.tail, tail); gl.uniform1f(U.clock, t); gl.uniform2f(U.dot_, 1 / M.w, 0.5 / M.h);
      const Q = run && run.much > 0 ? flow.at(run.t) : null; if (Q) gl.useProgram(P.p); gl.uniform1i(U.run1, Q ? Q[0] : 1); gl.uniform1i(U.run2, Q ? Q[1] : 1); gl.uniform1f(U.much, Q ? run.much : 0); gl.uniform1f(U.open, run ? run.open : 0); gl.uniform1f(U.grow, run ? run.grow : 1); if (Q) { gl.uniform1f(U.between, Q[2]); gl.uniform4f(U.hole, ...run.hole); gl.uniform1f(U.slid, ((run.slid % 64) + 64) % 64); gl.uniform1f(U.lap, 64 * (((floor(run.slid / 64) % 1024) + 1024) % 1024)); gl.uniform1f(U.left, run.left); } gl.bindVertexArray(V); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      this.from = [0, 0, w, h]; this.box = box; return this;
    } };
}
export function plainWall(M) {
  let F = null, last = null; const flow = { set(b) { if (!F && b) { F = reelOf(b); F.R = reader(F); } }, warm() { if (F) F.R.want(0); } }, cut = document.createElement('canvas'), cg = cut.getContext('2d');
  const R = reader(M), canvas = document.createElement('canvas'), two = document.createElement('canvas'), g = canvas.getContext('2d'), q = two.getContext('2d', { willReadFrequently: true }), MORE = 400, BAND = 260, FADE = 60, band = document.createElement('canvas'), bg = band.getContext('2d'), mid = document.createElement('canvas'), mg = mid.getContext('2d'); band.height = mid.height = BAND; band.width = mid.width = canvas.width = two.width = M.w; canvas.height = M.h + MORE; two.height = M.h * 2; let shown = -1;
  return { canvas, M, flow, plain: true, lost: () => false, warm(t) { R.want(floor(t * M.fps) % M.n); }, reading: R.busy, ready: t => shown >= 0 || R.here.has(floor(t * M.fps) % M.n),
    draw(t, box, u, her, thin = 0, run = null, born = 1) {
      const k = floor(t * M.fps) % M.n; R.want(k); if (k !== shown && R.here.has(k)) { q.drawImage(R.here.get(k), 0, 0); const D = q.getImageData(0, 0, M.w, M.h * 2), d = D.data, o = M.w * M.h * 4; for (let i = 0; i < o; i += 4) d[i + 3] = d[o + i + 1];
        bg.globalCompositeOperation = 'copy'; bg.putImageData(D, -(M.w >> 1), -FADE, M.w >> 1, FADE, M.w - (M.w >> 1), BAND); bg.putImageData(D, M.w - (M.w >> 1), -FADE, 0, FADE, M.w >> 1, BAND);
        { const f = mg.createLinearGradient(0, 0, M.w, 0); for (const [t, a] of [[0.24, 0], [0.42, 1], [0.58, 1], [0.76, 0]]) f.addColorStop(t, `rgba(0,0,0,${a})`); mg.globalCompositeOperation = 'copy'; mg.putImageData(D, 0, -FADE, 0, FADE, M.w, BAND); mg.globalCompositeOperation = 'destination-in'; mg.fillStyle = f; mg.fillRect(0, 0, M.w, BAND); bg.globalCompositeOperation = 'source-over'; bg.drawImage(mid, 0, 0); }
        { const f = bg.createLinearGradient(0, 0, 0, FADE); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, '#000'); bg.globalCompositeOperation = 'destination-in'; bg.fillStyle = f; bg.fillRect(0, 0, M.w, BAND); }
        for (let y = 0; y < FADE; y++) for (let i = y * M.w * 4 + 3, e = i + M.w * 4; i < e; i += 4) d[i] = d[i] * y / FADE | 0; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, M.w, MORE); g.putImageData(D, 0, MORE); g.globalCompositeOperation = 'destination-over'; for (let y = MORE + FADE - BAND; y > -BAND; y -= BAND - FADE) g.drawImage(band, 0, y); g.globalCompositeOperation = 'source-over'; shown = k; }
      if (shown < 0) return null; const each = (M.r1 - M.r0) / M.h; this.from = [0, 0, M.w, M.h + MORE]; this.box = [M.x0 - 14, M.r0 - MORE * each, M.x1 - M.x0 + 28, (M.h + MORE) * each]; this.see = (1 - thin) * born; if (born < 1) { const z = 0.34 + 0.66 * born; this.box = [this.box[0], this.box[1] * z, this.box[2], this.box[3] * z]; }
      this.over = null; if (run && run.much > 0 && F) { F.R.want(0); last = F.R.here.get(0) || last; if (last) { const [x, y, a, b] = run.hole, k = 4, w = cut.width = ceil(2 * a * k), h = cut.height = ceil(2 * b * k), m = cg.createRadialGradient(0, 0, 0, 0, 0, 1); cg.setTransform(k * 64 / F.w, 0, 0, k * 64 / F.h, (-(x - a) % 64) * k, (-(y - b + run.slid) % 64) * k); cg.fillStyle = cg.createPattern(last, 'repeat'); cg.fillRect(-2 * F.w, -2 * F.h, 12 * F.w, 12 * F.h); m.addColorStop(0.55, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)'); cg.globalCompositeOperation = 'destination-in'; cg.setTransform(w / 2, 0, 0, h / 2, w / 2, h / 2); cg.fillStyle = m; cg.fillRect(-1, -1, 2, 2); cg.globalCompositeOperation = 'source-over'; this.over = { im: cut, box: [x - a, y - b, 2 * a, 2 * b], a: run.much }; } }
      return this;
    } };
}

export const SNOW3 = { any: false, hold: false, it: null, off: false, lost: 0, late: null };
resting(() => { const it = SNOW3.it; SNOW3.it = null; return it && it.gl; });
export function realWall(bytes) {
  if (!bytes || SNOW3.hold || typeof document === 'undefined') return null; if (SNOW3.it && SNOW3.it.lost()) { SNOW3.it = null; if (SNOW3.lost++ > 2) SNOW3.off = true; }
  if (SNOW3.it) return SNOW3.it; const M = reelOf(bytes); if (!SNOW3.off) try { SNOW3.it = openWall(M); if (!SNOW3.it || (!SNOW3.any && noChip(SNOW3.it.gl))) { SNOW3.it = null; SNOW3.off = true; } else SNOW3.late = lateness({ least: 40 }); } catch (e) { SNOW3.it = null; SNOW3.off = true; SNOW3.why = String((e && e.message) || e); }
  return (SNOW3.it ||= plainWall(M));
}
export const pace = now => { const s = SNOW3.it; if (s && !s.plain && !SNOW3.any && SNOW3.late(now) && s.fine > 0.5) s.fine -= 0.15; };
