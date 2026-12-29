import { noChip, pictures } from './slalomheadshow.js';
import { KINDS, WATER, LAYOUT as G, surgeOf } from './slalombraids.js';
import { FLOW } from './slalombraidswater.js';
import { resting } from './slalomrest.js';

export const VIEW = { across: 150, down: 210, low: 12, any: false, off: false, why: null };
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), TURN = 0.62, STAYS = 7;
const ORDER = Object.keys(KINDS), ROW = {};

const VERT = `#version 300 es
precision highp float; layout(location=0) in vec2 a; uniform vec4 uMap, uPic; out vec2 at;
void main() { at = uPic.xy + a * uPic.zw; gl_Position = vec4(uMap.x * at.x + uMap.y, uMap.z * at.y + uMap.w, 0., 1.); }`;
const FRAG = `#version 300 es
precision highp float; precision highp sampler2D;
in vec2 at; out vec4 o; uniform vec4 uPic; uniform vec2 uBeside, uEye; uniform float uT; uniform vec3 uRise; uniform vec4 uS[4]; uniform sampler2D pic, above, below, tex, flow, slip, bank;
const vec3 SUN = normalize(vec3(-.80, -.36, .72)), HALF = normalize(SUN + vec3(0., .30, 1.));
vec3 dot_(vec2 p) { vec2 q = (p - uPic.xy) / uPic.zw; if (q.y < 0. && uBeside.x > 0.) return textureLod(above, vec2(q.x, q.y + 1.), 0.).rgb; if (q.y > 1. && uBeside.y > 0.) return textureLod(below, vec2(q.x, q.y - 1.), 0.).rgb; return texture(pic, q).rgb; }

vec4 T(vec2 p, float wide) { return texture(tex, p / wide); }
float Sd, Wait;

float uneven(float y, float s) { return 1. + .05 * sin(.13 * y + 2.1 * s) + .035 * sin(.31 * y + 5. * s + 1.) + .045 * sin(.047 * y + 1.3 * s); }
float ragged(float y, float k) { return .055 * (1. + sin(.085 * y + 2.3 * k)) + .03 * (1. + sin(.23 * y + 5.1 * k)); }

void water(vec2 p, float d, float s, out vec4 w, out vec4 c, out float turn) {
  w = vec4(0.); c = vec4(0.); turn = 0.; Wait = 0.; if (p.y > ${G.ends - 3}.) return; float far = d * ${FLOW.side.toFixed(1)} / (Sd * uneven(p.y, s) * max(.001, smoothstep(${G.ends}., ${G.ends - 80}., p.y)));
  for (int k = 0; k < 4; k++) { vec4 q = uS[k]; if (q.w < 1.) continue; float n = floor(q.z / 1024.), t = q.y - (p.y - q.x + ${WATER.above}.) / ${WATER.run}. - ragged(p.y, n); Wait = max(Wait, smoothstep(-1.1, -.9, t) * smoothstep(.17, .08, t)); if (t < 0.) continue;
    float f = min((t + ${FLOW.first} * max(0., 1. - far / ${FLOW.near})) * ${FLOW.fps}., q.w - 1.), gone = max(0., t - (q.w - 1.) / ${FLOW.fps}.); vec2 g = vec2(max(far, ${FLOW.near} * smoothstep(.05, .2, t)) / ${FLOW.dx} / ${FLOW.n}., (mod(q.z, 1024.) + f + .5) / float(textureSize(flow, 0).y)); vec4 v = g.x < 1. ? textureLod(flow, g, 0.) : vec4(0.);
    if (gone > 0.) { v.xyz = vec3(0.); v.w *= exp(-gone / 2.6); } float wet = max(w.w, v.w); if (v.x >= w.x) { w.xyz = v.xyz; c = textureLod(slip, g, 0.); turn = fract(t / ${TURN}); } w.w = wet; }
}
float deepAt(vec2 p, float s, float mid) { vec4 w, c; float t; water(p, abs(p.x - 50. - mid), s, w, c, t); return w.x; }
void main() {
  vec2 p = at; vec4 B = textureLod(bank, vec2(((p.y - ${G.shore.y0}.) / ${G.shore.step}. + .5) / ${G.shore.l.length}., .5), 0.); float mid = B.b * exp(-pow((p.x - 50.) / 9., 2.)), s = p.x < 50. + mid ? -1. : 1.; Sd = s < 0. ? B.r : B.g;
  float d = abs(p.x - 50. - mid), e = Sd - d; vec3 D = dot_(p); vec4 n1 = T(p, 57.), n0 = T(p * vec2(1., .8) + 31., 190.);

  float river = smoothstep(-.8, .8, e + 1.6 * (n1.g - .5)), blue = D.b - D.r, ice = river * smoothstep(.035, .11, blue) * mix(1., smoothstep(.64, .50, (D.b - D.g) / max(blue, .01)), smoothstep(${G.ends - 90}., ${G.ends - 30}., p.y));
  vec4 w, c; float turn; water(p, d + 3.4 * (n0.g - .5) * smoothstep(1., 7., d), s, w, c, turn); float q = w.x, wet = .9 * min(1., w.w);

  float clear = clamp(max(B.a * mix(1., smoothstep(.30, .62, n0.g + .25 * (n1.g - .5)), smoothstep(.9, .6, B.a)), .85 * wet), 0., 1.) * ice; vec3 c0 = D;
  if (clear > .02) {
    vec2 ray = (p - uEye) / vec2(${VIEW.across}., ${VIEW.down}.); float C = 0., b = 0.;
    float jog = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
    for (int i = 0; i < 15; i++) { float z = .1 + .85 * (float(i) + jog); C = max(C, T(p + ray * z, 74.).b * exp(-z * .15)); }
    C = max(C, .55 * T(p.yx * vec2(1., -1.) + ray.yx * vec2(1., -1.) * 21. + 17., 96.).b); for (int i = 0; i < 4; i++) { float z = 2. + 5. * float(i); b = max(b, T(p + ray * z + vec2(.5, .3) * float(i), 50.).a * exp(-z * .055)); }
    vec3 in_ = mix(c0 * vec3(.56, .80, .90), vec3(.075, .27, .36), .42 + .30 * n0.g) ; in_ += (C * vec3(.62, .66, .64) + b * vec3(.48, .52, .52)) * (.55 + .6 * dot(D, vec3(.33)));
    c0 = mix(c0, in_, clear * mix(.86, .60, wet)); }

  c0 *= mix(vec3(1.), mix(vec3(.80, .87, .94), vec3(.74, .86, .90), ice), wet); c0 += wet * ice * .15 * smoothstep(.42, .72, n0.g + .10 * sin(p.y * .21 + p.x * .05 + 4. * n0.r)) * vec3(1., .96, .90);

  float rise = max(Wait, smoothstep(uRise.x - 70., uRise.x + 10., p.y) * smoothstep(uRise.x + 330., uRise.x + 120., p.y) * uRise.y) * smoothstep(${G.ends - 10}., ${G.ends - 60}., p.y);
  if (rise > .01) { float r2 = T(vec2(p.x * 1.3, p.y * .5 - uT * 9.), 31.).g, wide = 2.3 * rise * (.35 + 1.3 * T(vec2(3., p.y - uT * 3.), 44.).g); q = max(q, 1.5 * smoothstep(wide, wide * .25, d) * rise); w.z = max(w.z, .8 * smoothstep(wide * 1.25, wide * .6, d) * smoothstep(wide * .35, wide * .9, d) * smoothstep(.45, .62, r2) * rise); }
  if (q > .004) {

    float k1 = 1. - abs(2. * turn - 1.), k2 = 1. - k1; vec2 g1 = vec2(p.x - s * c.x, p.y - 7. * turn), g2 = vec2(p.x - s * c.y, p.y - 7. * fract(turn + .5) + 19.); const float E = .22; vec4 a1 = T(g1, 57.), a2 = T(g2, 57.); float lace = a1.r * k1 + a2.r * k2, fine = T(g1 * 1.0, 23.).r * k1 + T(g2, 23.).r * k2;
    vec2 rp = (vec2(T(g1 + vec2(E, 0.), 38.).g - T(g1 - vec2(E, 0.), 38.).g, T(g1 + vec2(0., E), 38.).g - T(g1 - vec2(0., E), 38.).g) * k1 + (vec2(T(g2 + vec2(E, 0.), 38.).g - T(g2 - vec2(E, 0.), 38.).g, T(g2 + vec2(0., E), 38.).g - T(g2 - vec2(0., E), 38.).g)) * k2) / (2. * E);

    float mid_ = smoothstep(9.5, 1.5, d + 7. * (n0.g - .5) + 3. * (n1.g - .5)); if (mid_ > 0.) { vec2 g0 = vec2(p.x * 1.1 + 7., p.y - 11. * uT); lace = mix(lace, T(g0, 57.).r, mid_); fine = mix(fine, T(g0, 23.).r, mid_); rp = mix(rp, vec2(T(g0 + vec2(E, 0.), 38.).g - T(g0 - vec2(E, 0.), 38.).g, T(g0 + vec2(0., E), 38.).g - T(g0 - vec2(0., E), 38.).g) / (2. * E), mid_); }
    vec2 gr = vec2(deepAt(p + vec2(.7, 0.), s, mid) - deepAt(p - vec2(.7, 0.), s, mid), deepAt(p + vec2(0., 1.), s, mid) - deepAt(p - vec2(0., 1.), s, mid)) / vec2(1.4, 2.); gr.x *= smoothstep(.4, 5., d);

    float bare = q; q = max(0., q + mix(.30, .16, smoothstep(.1, .5, q)) * (lace - .47) * smoothstep(0., .12, q)); float wt = smoothstep(.045, .11, q), deep = smoothstep(${(FLOW.deep - 0.28).toFixed(2)}, ${(FLOW.deep + 0.12).toFixed(2)}, bare + .60 * (n0.g - .5) * smoothstep(1.6, .6, bare)); vec2 sl = -(gr * .30 + rp * .34 * smoothstep(0., .5, q)); vec3 N = normalize(vec3(sl, 1.)); float lit = dot(N, SUN), sp = pow(max(0., dot(N, HALF)), 190.);
    vec3 under = c0; float bend = min(q, 2.) * 1.1; if (bend > .1) { vec3 D2 = dot_(p + sl * bend); under = c0 * clamp(D2 / max(D, .05), .6, 1.5); }
    vec3 ab = exp(-vec3(.50, .16, .10) * min(q, 1.2)); vec3 body = mix(vec3(.040, .200, .285), vec3(.085, .36, .43), smoothstep(.55, .95, lit)) * (.62 + .62 * lit), glass = under * ab * (.86 + .22 * lit) + vec3(.03, .06, .07) * smoothstep(.0, .4, q); 

    float boil = T(vec2(p.x * .9 + 3., p.y * .62 - uT * 4.6), 118.).r * .6 + T(vec2(p.x * 1.1 - 8., p.y * .7 - uT * 7.4), 71.).r * .4, line = T(vec2(p.x * 1.5 + 1.6 * sin(p.y * .09 + uT * .6), p.y * .16 - uT * 1.9), 60.).r; body *= .74 + .58 * smoothstep(.20, .70, boil); body += vec3(.34, .44, .48) * smoothstep(.62, .86, line) * smoothstep(.40, .62, boil) * .55;
    vec3 wa = mix(glass, body, deep * .93);
    wa += vec3(.80, .89, .97) * (.03 + .15 * max(0., .5 - sl.y * 1.4)) * smoothstep(.05, .5, q); wa += vec3(1., .93, .78) * sp * .75; wa = mix(wa, wa * vec3(.62, .74, .86), smoothstep(.72, .30, lit) * .8);

    float rim = smoothstep(.02, .09, q) * smoothstep(.34, .10, q) * (.30 + .70 * fine); wa = mix(wa, vec3(.93, .97, 1.), rim * mix(.30, .72, smoothstep(-2., 9., w.y))); vec3 v = mix(c0, wa, wt);
    float fm = w.z * mix(.55, 1., deep) * mix(.62, 1., smoothstep(2., 7., d)) * (.62 + .76 * smoothstep(.34, .66, T(vec2(p.x * .35 + 9., p.y), 83.).g)), th = 1.03 - fm * 1.0, a = fm > .02 ? smoothstep(th, th + .20, .38 + .40 * lace + .30 * fine) * (.25 + .75 * wt) * smoothstep(0., .03, w.x) : 0.; v = mix(v, v * .75 + vec3(.12, .17, .18), smoothstep(.1, .7, fm) * .5 * smoothstep(.12, .5, q)); o = vec4(mix(v, (.80 + .24 * lit) * vec3(.955, .985, 1.), a), 1.);
  } else o = vec4(c0, 1.);

  float wave = deepAt(p - vec2(1.5, .7), s, mid) - q; if (wave > .15) o.rgb *= mix(vec3(1.), vec3(.60, .74, .92), smoothstep(.15, 1.1, wave) * .75);
}`;

let C = null;
resting(() => { const q = C; if (q) C = null; return q && q.gl; });
function open() {
  if (C) return C; if (VIEW.off || typeof document === 'undefined') return null;
  try {
    const c = document.createElement('canvas'), gl = c.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }); if (!gl || (!VIEW.any && noChip(gl))) { VIEW.off = true; return null; }
    const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
    const at = {}, u = n => (n in at ? at[n] : (at[n] = gl.getUniformLocation(p, n))), v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
    C = { c, gl, p, u, v, strips: new Map(), tex: null }; C.table = tables(C); c.addEventListener('webglcontextlost', e => { e.preventDefault(); if (C && C.gl === gl) C = null; }); return C;
  } catch (e) { VIEW.off = true; VIEW.why = String((e && e.message) || e); if (typeof console !== 'undefined') console.warn('river view:', VIEW.why.slice(0, 400)); return null; }
}
const texture = (gl, { wrap = gl.CLAMP_TO_EDGE, mips = false } = {}) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap], [gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
function tables({ gl }) {
  const n = FLOW.n, all = ORDER.map(k => surgeOf(k)); let H = 0; ORDER.forEach((k, i) => { ROW[k] = H; H += all[i].frames; }); const A = new Float32Array(n * H * 4), Z = new Float32Array(n * H * 4), dt = 1 / FLOW.fps; let r = 0;
  for (const W of all) {
    let was = [new Float32Array(n), new Float32Array(n)];
    for (let f = 0; f < W.frames; f++, r++) { const now = was.map((L, q) => { const ph = (f * dt / TURN + 0.5 * q) % 1, out = new Float32Array(n); if (ph < dt / TURN * 1.01) return out; for (let i = 0; i < n; i++) { const v = W.fast[f * n + i], x = clamp(i - v * dt / FLOW.dx, 0, n - 1.001), a = Math.floor(x); out[i] = L[a] + (L[a + 1] - L[a]) * (x - a) + v * dt; } return out; }); was = now;
      for (let i = 0; i < n; i++) { const o = (r * n + i) * 4, k = f * n + i; A[o] = W.deep[k]; A[o + 1] = W.fast[k]; A[o + 2] = W.foam[k]; A[o + 3] = W.wet[k]; Z[o] = now[0][i]; Z[o + 1] = now[1][i]; } }
  }
  const put = (w, h, D) => { const t = texture(gl); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.FLOAT, D); return t; }, N = G.shore.l.length, B = new Float32Array(N * 4); for (let i = 0; i < N; i++) B.set([G.shore.l[i], G.shore.r[i], G.shore.mid[i], G.shore.clear[i]], i * 4);
  return { flow: put(n, H, A), slip: put(n, H, Z), bank: put(N, 1, B) };
}
function patterns(gl, im) {
  const N = im.height, c = document.createElement('canvas'); c.width = N * 4; c.height = N; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const D = g.getImageData(0, 0, N * 4, N).data, O = new Uint8Array(N * N * 4); for (let j = 0, o = 0; j < N; j++) for (let i = 0; i < N; i++) for (let k = 0; k < 4; k++) O[o++] = D[(j * N * 4 + k * N + i) * 4];
  const t = texture(gl, { wrap: gl.REPEAT, mips: true }); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, O); gl.generateMipmap(gl.TEXTURE_2D); return t;
}
const has = im => im && im.width > 0;
function strips(Q, F) {
  const { A } = F, M = A.M, { gl } = Q, at = y => clamp(Math.floor((y - M.y0) / M.strip), 0, M.n - 1), a = at(F.top), b = at(F.bottom); let spare = 1;
  for (const [i, q] of [...Q.strips]) if (A.g[i] !== q.im || i < a - 2 || i > b + 2) { gl.deleteTexture(q.t); Q.strips.delete(i); }
  for (let i = a; i <= Math.min(M.n - 1, b + 1); i++) { if (Q.strips.has(i)) continue; if (!has(A.g[i])) { if (i <= b) return null; continue; } if (i > b && !spare--) break; const t = texture(gl); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, A.g[i]); Q.strips.set(i, { im: A.g[i], t }); }
  return [a, b];
}
export function paintRiver(g, F) {
  const Q = open(), s = F.A.s.tex; if (!Q || !s || !has(s.im)) return false; const { gl, c, p, u } = Q; if (!Q.tex) Q.tex = patterns(gl, s.im); const at = strips(Q, F), M = F.A.M; if (!at) return false;
  if (c.width !== F.w || c.height !== F.h) { c.width = F.w; c.height = F.h; } gl.viewport(0, 0, F.w, F.h); gl.useProgram(p); gl.bindVertexArray(Q.v); gl.disable(gl.BLEND);
  const bind = (n, i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u(n), i); }, S = new Float32Array(16); F.surges.slice(-4).forEach(([y, t, kind, k], i) => S.set([y, t, ROW[kind] + 1024 * k, surgeOf(kind).frames], 4 * i));
  gl.uniform4f(u('uMap'), 2 * F.k / F.w, 2 * F.x / F.w - 1, -2 * F.k / F.h, 1 + 2 * F.top * F.k / F.h); gl.uniform2f(u('uEye'), ...F.eye); gl.uniform1f(u('uT'), F.t % 3600); gl.uniform4fv(u('uS'), S); gl.uniform3f(u('uRise'), ...F.rise, 0); bind('tex', 3, Q.tex); bind('flow', 4, Q.table.flow); bind('slip', 5, Q.table.slip); bind('bank', 6, Q.table.bank);
  for (let i = at[0]; i <= at[1]; i++) { const t = n => (Q.strips.get(n) || {}).t; if (!t(i)) continue; bind('pic', 0, t(i)); bind('above', 1, t(i - 1) || t(i)); bind('below', 2, t(i + 1) || t(i)); gl.uniform2f(u('uBeside'), t(i - 1) ? 1 : 0, t(i + 1) ? 1 : 0); gl.uniform4f(u('uPic'), M.x0, M.y0 + i * M.strip, M.x1 - M.x0, M.strip); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE0);
  const y0 = Math.max(0, Math.round((M.y0 - F.top) * F.k)), x0 = Math.max(0, Math.round((M.x0 * F.k) + F.x)), x1 = Math.min(F.w, Math.round(M.x1 * F.k + F.x)), f = F.fine; if (y0 >= F.h) return true; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(c, x0, y0, x1 - x0, F.h - y0, x0 / f, y0 / f, (x1 - x0) / f, (F.h - y0) / f); g.restore(); return true;
}
const FINE = { most: 2.2e6, steps: [1, 0.82, 0.68, 0.55] }; let step = 0; const rate = pictures({ over: 1500 });
export const fineOf = (w, h, now) => { const r = now ? rate(now) : 0; if (!VIEW.any && r > 0 && (r < 26 || (r > 33 && r < 48)) && step < FINE.steps.length - 1) step++; return Math.min(1, Math.sqrt(FINE.most / (w * h))) * FINE.steps[step]; };
export const wetFor = STAYS;
export const letGo = () => { if (!C) return; for (const q of C.strips.values()) C.gl.deleteTexture(q.t); C.strips.clear(); };
