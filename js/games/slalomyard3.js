import { noChip } from './slalomheadshow.js';
import { resting } from './slalomrest.js';

export const SUN = [1.04, 0.5];
export const SHOW = { any: false, off: false, fine: 1, flume: 8.5, why: null };
export const PACE = { s: 1, n: 0, sum: 0, at: 0, was: 0, done: false };
export function pace(t) {
  const d = t - PACE.at; PACE.at = t; if (PACE.done || d > 100 || d < 2) return PACE.s; PACE.sum += d; if (++PACE.n < 60) return PACE.s;
  const ms = PACE.sum / PACE.n; PACE.n = PACE.sum = 0;
  if (PACE.was && ms > PACE.was * 0.95) { PACE.s = Math.min(1, PACE.s / 0.8); PACE.done = true; } else if (ms > 20.5 && PACE.s > 0.55) { PACE.was = ms; PACE.s *= 0.8; } else PACE.was = 0;
  return PACE.s;
}
const BONES = 48, AIR = 3, DEEP = 2048, f = v => v.toFixed(5), unit = v => { const l = Math.hypot(...v); return v.map(a => a / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const under = SUN => { const TO = unit([-SUN[0], -SUN[1], 1]), SIDE = unit(cross([0, 0, 1], TO)); return { SUN, TO, SIDE, OVER: cross(TO, SIDE) }; };
export const YARD = { sun: SUN, warm: [3.60, 2.45, 1.35], sky: [0.30, 0.38, 0.86], snow: [0.95, 0.70, 0.62], sat: 1.12 };

const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DShadow;
`, LEANS = `uniform vec4 uEye; vec2 leaned(vec3 p){ float k = max(0., p.z - uEye.w), r = p.y - p.z; k /= max(40., uEye.y - k); return vec2(p.x + (p.x - uEye.x) * k, r + (r - uEye.z) * k); }
`, BODY = `${HEAD}layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 aC; layout(location=3) in vec4 aI; layout(location=4) in vec4 aW;
uniform vec4 uB[${BONES * 3}]; uniform vec4 uBox, uCast; uniform vec4 uFit; uniform mat3 uSun; uniform vec4 uSee; uniform vec3 uTile; out vec3 vN, vB, vS, vG; out vec4 vC; flat out int vK;
${LEANS}void main(){ mat3x4 m = mat3x4(0.); for (int i = 0; i < 4; i++) { int k = int(aI[i] + .5) * 3; m[0] += uB[k] * aW[i]; m[1] += uB[k + 1] * aW[i]; m[2] += uB[k + 2] * aW[i]; }
  vB = aP * uFit.w; vec3 p = vec4(vB, 1.) * m; vN = normalize(vec4(aN, 0.) * m); vG = p; vC = aC; vK = int(aC.x * 255. + .5); vS = (uSun * (p - uSee.xyz)) / uSee.w * .5 + .5; vS.xy = uTile.xy + vS.xy * uTile.z;
  if (uCast.w > 1.5) { gl_Position = vec4(uSun * (p - uSee.xyz) / uSee.w, 1.); return; }
  float d = -(p.y - uSee.y + p.z - uSee.z) / 400.; if (uCast.w > .5) { p.xy += uCast.xy * max(0., p.z - uCast.z); p.z = uCast.z; d = 0.; }
  vec2 q = uCast.w > .5 ? vec2(p.x, p.y - p.z) : leaned(p); gl_Position = vec4((q.x - uBox.x) / uBox.z * 2. - 1., 1. - (q.y - uBox.y) / uBox.w * 2., d, 1.); }`;
const SHAPE = `${HEAD}layout(location=0) in vec3 aP; layout(location=1) in vec2 aU; uniform vec4 uAt, uBox; uniform float uTurn; out vec2 vU;
${LEANS}void main(){ vec3 p = aP * vec3(uTurn, 1., 1.) * uAt.w + uAt.xyz; vU = aU; vec2 q = leaned(p); gl_Position = vec4((q.x - uBox.x) / uBox.z * 2. - 1., 1. - (q.y - uBox.y) / uBox.w * 2., -(p.y - uAt.y + p.z - uAt.z) / 400., 1.); }`;
const PAINT = `${HEAD}in vec2 vU; uniform sampler2D uPic; out vec4 o; void main(){ vec3 c = texture(uPic, vU).rgb; float l = dot(c, vec3(.3, .59, .11)); c += pow(1. - smoothstep(0., .34, l), 1.5) * vec3(.085, .070, .115); o = vec4(c, 1.); }`;
const lit = (TO, L) => `${HEAD}in vec3 vN, vB, vS, vG; in vec4 vC; flat in int vK; uniform vec4 uCast, uDirt; uniform vec4 uPal[32]; uniform vec4 uHow[32]; uniform sampler2DShadow uDark; uniform sampler2D uCloth; uniform float uDim; uniform vec3 uTile; out vec4 o;
const vec3 SUN = vec3(${TO.map(f).join(',')}), SEE = vec3(0., .70711, .70711), WARM = vec3(${L.warm.map(f)}), SKY = vec3(${L.sky.map(f)}), SNOW = vec3(${L.snow.map(f)}), FALLEN = vec3(${(L.fell || [0.80, 0.83, 0.90]).map(f)});
const mat3 ASK = mat3(.80, .36, -.48, -.60, .48, -.64, 0., .80, .60);
float h1(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(h1(i), h1(i + vec3(1,0,0)), f.x), mix(h1(i + vec3(0,1,0)), h1(i + vec3(1,1,0)), f.x), f.y), mix(mix(h1(i + vec3(0,0,1)), h1(i + vec3(1,0,1)), f.x), mix(h1(i + vec3(0,1,1)), h1(i + vec3(1,1,1)), f.x), f.y), f.z); }
float shade(vec3 q){ float s = 0.; for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) s += texture(uDark, vec3(clamp(q.xy + vec2(i, j) * ${f(1.3 / DEEP)}, uTile.xy, uTile.xy + uTile.z), q.z)); return s / 9.; }
vec3 around(vec3 r){ return mix(SNOW * .95, mix(vec3(.86, .86, .92), SKY * 1.1, smoothstep(.0, .8, r.z)), smoothstep(-.15, .12, r.z)); }
vec3 finish(vec3 c){ c = pow(max(c, 0.), vec3(1. / 2.2)); c = mix(c, .82 + (1. - exp(-(c - .82) / .2)) * .18, step(.82, c)); float l = dot(c, vec3(.3, .59, .11)); c = l + (c - l) * ${f(L.sat)}; return clamp((c - .5) * 1.05 + .5, 0., 1.); }
void main(){
  if (uCast.w > .5) { o = vec4(1.); return; }
  vec3 N = normalize(vN); float inside = gl_FrontFacing ? 1. : .35; if (!gl_FrontFacing) N = -N; if (dot(N, SEE) < 0.) N = normalize(N - SEE * dot(N, SEE) * 1.02); int k = vK & 31, piece = vK >> 5; vec4 P = uPal[k], H = uHow[k]; float line = 0.; if (piece > 0) { vec3 sewn = texture(uCloth, vec2((float(piece) + clamp(vC.z, .02, .98)) / 8., 1. - clamp(vC.w, .01, .99))).rgb; P = mix(P, uPal[k + 1], step(.5, sewn.g)); H = mix(H, uHow[k + 1], step(.5, sewn.g)); P = mix(P, uPal[3], sewn.r); H = mix(H, uHow[3], sewn.r); line = sewn.b; }
  float ao = vC.y * inside, w1 = n3(ASK * vB * uDirt.z), w2 = n3(ASK * vB * uDirt.z * 3.7 + 5.);
  if (H.z > 1.5) { vec2 q = vC.zw; if (H.z > 2.5) { q = (q - .5) * 2.; float r = length(q), a = atan(q.y, q.x), n = n3(vec3(q * 2.5, vB.y * 7.)); float ring = .5 + .5 * sin(r * 34. + n * 5.); P.rgb *= (.80 + .22 * ring) * (.86 + .3 * n) * (1. - .45 * smoothstep(.22, .0, r)) * (1. - .5 * smoothstep(.72, 1., n3(vec3(a * 3.2, r * 1.2, vB.z * 9.))) * smoothstep(.1, .5, r)); P.rgb = mix(P.rgb, uPal[10].rgb * .7, smoothstep(.88, .93, r)); }
    else { float a = q.y * 6.2832; vec3 b = vec3(q.x * 13., cos(a) * 4.5, sin(a) * 4.5) + floor(vB.yzx * 2.) * 0. + vB.yzx * .6; float n = n3(b * vec3(1., 1.6, 1.6)), m = n3(b * vec3(.8, 4.5, 4.5) + 9.), t = n3(b * vec3(.35, .5, .5) + 3.); line = .75 * smoothstep(.48, .30, m); P.rgb *= .55 + .95 * n; P.rgb = mix(P.rgb, uPal[11].rgb * .72, smoothstep(.70, .76, t)); } H.z = 0.; }
  if (H.z > 1.1) { P.rgb *= .50 + .62 * n3(ASK * vB * 9.) + .62 * n3(vB * 31. + 2.); H.z = .45; }
  vec3 c = P.rgb * mix(1., .62 + .76 * (w1 * .6 + w2 * .4), H.z); float rough = P.a, metal = H.x, glow = H.y;
  c *= 1. - .62 * line;

  float low = smoothstep(uDirt.y, 0., vB.z + (w1 - .5) * uDirt.y * .9), dirt = uDirt.x * clamp(low * (.35 + .9 * w2) + (1. - ao) * .55 * w1, 0., .9) * H.w; c = mix(c, vec3(.20, .165, .135), dirt * .8); float much = step(.3, uDirt.w), fell = mix(.8 * smoothstep(.77 - uDirt.w, .92 - uDirt.w, w1 * .65 + w2 * .35) * smoothstep(.6, .95, N.z), min(1., uDirt.w * ${f(L.deep || 1)}) * smoothstep(.74, .92, N.z + (w1 - .5) * .7 + (n3(ASK * vB * .8 + 3.) - .5) * 1.5), much) * smoothstep(.35, .75, ao) * H.w; c = mix(c, FALLEN, fell); rough = mix(rough, 1., max(dirt, fell)); metal *= 1. - max(dirt, fell);
  float l = max(dot(N, SUN), 0.), s = shade(vS + vec3(0., 0., -.0016 - .004 * (1. - l))) * smoothstep(0., .10, dot(N, SUN)) * uDim; vec3 r = reflect(-SEE, N), hv = normalize(SUN + SEE);
  float up = N.z * .5 + .5; vec3 amb = mix(mix(vec3(.085, .085, .20), vec3(.25, .25, .60), up * up) + vec3(.17, .19, .34) * max(dot(N, vec3(-.62, .35, .70)), 0.), mix(SNOW * vec3(.62, .60, .66), SKY * 1.02 + .10, up), uDim) * mix(ao * ao, ao, .55 * uDim);
  vec3 q = c * (amb + WARM * l * s) * (1. - .65 * metal);
  float F = pow(1. - max(dot(N, SEE), 0.), 4.), sh = 1. - rough; vec3 spec = mix(vec3(.04), c * 1.3 + .03, metal); q += around(r) * mix(.45, 1., uDim) * (spec + (1. - spec) * F * .5) * sh * ao; q += vec3(1., .86, .66) * s * step(.001, l) * pow(max(dot(N, hv), 0.), mix(9., 160., sh * sh)) * mix(.10, 4.2, sh * sh) * mix(vec3(1.), c * 1.6 + .2, metal);
  if (P.a < .06) { float b = fract((vB.y + vB.z * 1.15 + vB.x * .3) * .42 + .12); q += mix(vec3(.10, .15, .24), vec3(.62, .70, .84), smoothstep(.0, 1., clamp(vB.z * .35 - .25, 0., 1.))) * (.30 + .55 * smoothstep(.30, .34, b) * smoothstep(.62, .58, b) + .4 * smoothstep(.70, .72, b) * smoothstep(.78, .76, b)) * ao; }
  q += P.rgb * glow; o = vec4(finish(q), 1.);
}`;

export function unpack(buf) {
  const b = new Uint8Array(buf), n = new DataView(b.buffer, b.byteOffset).getUint32(0, true), it = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n))), at0 = 4 + n, A = { i16: Int16Array, i8: Int8Array, u8: Uint8Array, u16: Uint16Array };
  const read = ([type, at, len, wide]) => { const T = A[type], z = T.BYTES_PER_ELEMENT, o = new T(len), raw = b.subarray(at0 + at, at0 + at + len * z), rows = len / wide; for (let e = 0; e < wide; e++) { let v = 0; for (let i = 0; i < rows; i++) { const k = e * rows + i; v += z === 1 ? raw[k] : raw[k] | raw[len + k] << 8; o[i * wide + e] = v; } } return o; };
  for (const m of Object.values(it.meshes || it.solids)) for (const k of ['p', 'n', 'c', 'i', 'w', 't', 'u']) if (m[k]) m[k] = read(m[k]); for (const c of Object.values(it.clips || {})) { c.q = read(c.q); c.h = read(c.h); } if (it.cloth) it.cloth.d = read(it.cloth.d); for (const m of Object.values(it.solids || {})) m.im = b.slice(at0 + m.im[0], at0 + m.im[0] + m.im[1]); return it;
}

export function openYard(it, light = YARD) {
  const { SUN, TO, SIDE, OVER } = under(light.sun);
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 64;
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, powerPreference: 'high-performance' }); if (!gl) return null;
  const made = (V, L) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, V], [gl.FRAGMENT_SHADER, L]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p)); const at = {}; return [p, n => (n in at ? at[n] : (at[n] = gl.getUniformLocation(p, n)))]; };
  const [p, U] = made(BODY, lit(TO, light)), [ps, Us] = made(SHAPE, PAINT), mesh = {};
  for (const [name, m] of Object.entries(it.meshes)) {
    const v = gl.createVertexArray(); gl.bindVertexArray(v); const put = (a, i, n, type, norm) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, type, norm, 0, 0); };
    put(m.p, 0, 3, gl.SHORT, true); put(m.n, 1, 3, gl.BYTE, true); put(m.c, 2, 4, gl.UNSIGNED_BYTE, true); put(m.i, 3, 4, gl.UNSIGNED_BYTE, false); put(m.w, 4, 4, gl.UNSIGNED_BYTE, true); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.t, gl.STATIC_DRAW); mesh[name] = { v, n: m.t.length, fit: m.fit };
  }
  gl.bindVertexArray(null);
  const deep = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, deep); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, DEEP, DEEP); for (const [a, b] of [['MIN_FILTER', 'LINEAR'], ['MAG_FILTER', 'LINEAR'], ['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE'], ['COMPARE_MODE', 'COMPARE_REF_TO_TEXTURE'], ['COMPARE_FUNC', 'LEQUAL']]) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + a], gl[b]);
  const cloth = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, cloth); if (it.cloth) { gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, it.cloth.w, it.cloth.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, it.cloth.d); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, 3); }
  const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, deep, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const sunM = [SIDE[0], OVER[0], -TO[0], SIDE[1], OVER[1], -TO[1], SIDE[2], OVER[2], -TO[2]], fine = gl.getExtension('EXT_texture_filter_anisotropic');
  const SOLID = new Map(), taken = new Set(); let idle = 0;
  const lay = (name, buf) => {
    if (taken.has(name)) return; taken.add(name);
    for (const [k, m] of Object.entries(unpack(buf).solids)) {
      const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, m.p, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.SHORT, true, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, m.u, gl.STATIC_DRAW); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.UNSIGNED_SHORT, true, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.t, gl.STATIC_DRAW);
      SOLID.set(k, { name: k, v, n: m.t.length, at: [...m.at, m.fit], box: m.box, low: /^flume/.test(k) ? 0 : m.box[2] + 0.8, im: m.im, pic: null, busy: false });
    } gl.bindVertexArray(null);
  };
  const paint = q => { q.busy = true; createImageBitmap(new Blob([q.im], { type: 'image/webp' })).then(im => { q.busy = false; if (gl.isContextLost()) return; const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (fine) gl.texParameterf(gl.TEXTURE_2D, fine.TEXTURE_MAX_ANISOTROPY_EXT, 4); q.pic = t; if (im.close) im.close(); }, () => { q.busy = false; }); };
  const nearer = (z, eye) => (z > 0 ? z / Math.max(40, eye.H - z) : 0);
  const spread = ([x0, y0, z0, x1, y1, z1], low, eye) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const x of [x0, x1]) for (const [y, z] of [[y0, z1], [y1, z1], [y1, z0]]) { const k = nearer(z - low, eye), r = y - z, X = x + (x - eye.cx) * k, Y = r + (r - eye.row) * k; a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y); } return [a - 0.4, b - 0.4, c - a + 0.8, d - b + 0.8]; };
  const about = ([mx, my, mz], d, low, eye) => { const h = Math.max(0, mz - low), k = nearer(h, eye), K = nearer(h + d, eye), r = my - mz, w = d * (1 + K) + Math.abs(mx - eye.cx) * (K - k), t = d * (1.02 + K) + Math.abs(r - eye.row) * (K - k); return [mx + (mx - eye.cx) * k - w, r + (r - eye.row) * k - t, 2 * w, 2 * t]; };
  return { it, canvas, gl, lay, lost: () => gl.isContextLost(), solid: k => SOLID.get(k), get lengths() { return [...SOLID.values()].filter(q => /^flume/.test(q.name)); },
    near(y) { for (const q of SOLID.values()) { const d = q.box[1] - y; if (d < 560 && q.box[4] > y - 170) { if (!q.pic && !q.busy) paint(q); } else if (q.pic && (d > 760 || q.box[4] < y - 260)) { gl.deleteTexture(q.pic); q.pic = null; } } },
    draw(all, u, eye, view) { SHOW.all = all; const sharp = SHOW.fine * (SHOW.any ? 1 : pace(performance.now()));
      const cells = [], still = [], want = []; let W = 0, H = 0;
      const seen = b => { const x0 = Math.max(b[0], view[0]), y0 = Math.max(b[1], view[1]), x1 = Math.min(b[0] + b[2], view[2]), y1 = Math.min(b[1] + b[3], view[3]); return x1 - x0 < 0.2 || y1 - y0 < 0.2 ? null : [x0, y0, x1 - x0, y1 - y0]; };
      for (const a of all) {
        const Q = a.solid && SOLID.get(a.solid); a.im = null; if (a.solid && !(Q && Q.pic)) continue;
        const b = seen(Q ? spread(Q.box, Q.low, eye) : about(a.mid, a.far, a.low, eye)); if (!b && (Q || a.flat === false)) continue; const k = Math.min(u * sharp, a.length ? SHOW.flume : 99) * (a.length || (Q ? Q.box[5] : a.mid[2]) > eye.e - 14 ? 1 : 1 - 0.42 * eye.soft);
       
        if (b) { a.im = canvas; want.push([a, 'from', b, k]); } a.box = b; a.sfrom = null; if (Q) { a.Q = Q; still.push(a); continue; }
        if (a.flat !== false) { const [mx, my, mz] = a.mid, d = a.far, h = mz - a.low, s = [mx + SUN[0] * Math.max(0, h - d * 0.9) - d, my + SUN[1] * Math.max(0, h - d * 0.9) - d - a.low, 0, 0], ex = mx + SUN[0] * (h + d * 0.9) + d * 0.75, ey = my + SUN[1] * (h + d * 0.9) + d * 0.75 - a.low; s[2] = ex - s[0]; s[3] = ey - s[1]; const c = seen(s); if (c) { a.sim = canvas; a.sbox = c; want.push([a, 'sfrom', c, k * 0.5]); } }
        if (b || a.sbox) cells.push(a);
      }
      const fill = (z, wide) => { let x = AIR, y = AIR, row = 0; for (const q of want) { const c = q[2], k = Math.min(q[3] * z, (wide - 2 * AIR - 2) / c[2]); q[4] = [Math.ceil(c[2] * k), Math.ceil(c[3] * k), k]; } want.sort((p, q) => q[4][1] - p[4][1]);
        for (const q of want) { const [w, h] = q[4]; if (x + w + AIR > wide) { x = AIR; y += row + AIR; row = 0; } q[5] = [x, y]; x += w + AIR; row = Math.max(row, h); } return y + row + AIR; };
      const most = Math.max(...want.map(q => q[2][2] * q[3])) + 2 * AIR + 2, sizes = [512, 1024, 2048].filter(w => w >= most).map(w => [w, fill(1, w)]).filter(q => q[1] <= 4000).sort((p, q) => p[0] * p[1] - q[0] * q[1]);
      W = sizes.length ? sizes[0][0] : 2048; H = fill(1, W); for (let z = 0.85; H > 4000 && z > 0.2; z *= 0.85) H = fill(z, W);
      for (const [a, to, c, , [w, h, k], [x, y]] of want) { a[to] = [x, y, w, h]; c[2] = w / k; c[3] = h / k; }
      if (!cells.length && !still.length) return all;
      { const { width: w, height: h } = canvas; idle = W * H < 0.6 * w * h ? idle + 1 : 0; if (w < W || h < H || idle > 30) { canvas.width = W; canvas.height = Math.min(4096, Math.ceil((H + 48) / 128) * 128); idle = 0; } } const T = canvas.height;
      for (let z = 1; z > 0.1; z *= 0.75) { let tx = 0, ty = 0, tr = 0, ok = true; for (const a of [...cells].sort((p, q) => q.far - p.far)) { const n = Math.floor((a.far > 14 ? 1020 : 508) * z); if (tx + n + 2 > DEEP) { tx = 0; ty += tr; tr = 0; } if (ty + n + 2 > DEEP) { ok = false; break; } a.tile = [tx, ty, n]; tx += n + 2; tr = Math.max(tr, n + 2); } if (ok) break; }
      gl.useProgram(p); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.SCISSOR_TEST); gl.uniformMatrix3fv(U('uSun'), false, sunM); gl.uniform1i(U('uDark'), 1); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, cloth); gl.uniform1i(U('uCloth'), 2); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, null);
      const go = (a, cast) => { gl.uniform4f(U('uEye'), eye.cx, eye.H, eye.row, a.low); gl.uniform4f(U('uSee'), ...a.mid, a.far * 1.02); gl.uniform3f(U('uTile'), a.tile[0] / DEEP, a.tile[1] / DEEP, a.tile[2] / DEEP); for (const q of a.parts) { const m = mesh[q.mesh]; if (!m || q.off) continue; gl.uniform4fv(U('uB'), q.M); gl.uniform4f(U('uFit'), 0, 0, 0, m.fit); if (!cast) { gl.uniform4fv(U('uPal'), q.look.pal); gl.uniform4fv(U('uHow'), q.look.how); const d = q.look.dirt; gl.uniform4f(U('uDirt'), d[0], d[1], d[2], d[3]); } gl.bindVertexArray(m.v); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0); } };
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, DEEP, DEEP); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2); gl.uniform4f(U('uCast'), 0, 0, 0, 2); for (const a of cells) { gl.viewport(...a.tile, a.tile[2]); go(a, 1); } gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, T); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.bindTexture(gl.TEXTURE_2D, deep); const port = r => gl.viewport(r[0], T - r[1] - r[3], r[2], r[3]);
      for (const a of cells) if (a.sfrom) { port(a.sfrom); gl.uniform4f(U('uBox'), ...a.sbox); gl.uniform4f(U('uCast'), ...SUN, a.low, 1); go(a, 1); }
      for (const a of cells) if (a.im) { port(a.from); gl.uniform4f(U('uBox'), ...a.box); gl.uniform4f(U('uCast'), 0, 0, 0, 0); gl.uniform1f(U('uDim'), a.dim ?? 1); go(a, 0); }
      if (still.length) { gl.useProgram(ps); gl.uniform1i(Us('uPic'), 0); gl.activeTexture(gl.TEXTURE0); for (const { turned, Q, from, box } of still) { port(from); gl.uniform1f(Us('uTurn'), turned ? -1 : 1); gl.uniform4f(Us('uBox'), ...box); gl.uniform4f(Us('uAt'), ...Q.at); gl.uniform4f(Us('uEye'), eye.cx, eye.H, eye.row, Q.low); gl.bindTexture(gl.TEXTURE_2D, Q.pic); gl.bindVertexArray(Q.v); gl.drawElements(gl.TRIANGLES, Q.n, gl.UNSIGNED_SHORT, 0); } gl.bindTexture(gl.TEXTURE_2D, null); }
      gl.bindVertexArray(null); return all;
    } };
}

export const JOINTS = 22; const PAR = [-1, 0, 1, 2, 3, 0, 5, 6, 7, 0, 9, 10, 11, 12, 11, 14, 15, 16, 11, 18, 19, 20];
export const pose = () => ({ q: new Float32Array(JOINTS * 4), h: new Float32Array(3), grip: [0.35, 0.35], p: new Float32Array(JOINTS * 3), M: new Float32Array(BONES * 12) });
export function play(P, c, t, k = 1, once = false, from = 0) {
  const N = c.n, v = once ? Math.max(0, Math.min(N - 1.001, t * c.fps)) : ((t * c.fps) % N + N) % N, i = Math.floor(v), j = once ? Math.min(N - 1, i + 1) : (i + 1) % N, e = v - i, q = c.q, w = JOINTS * 4;
  for (let b = from; b < JOINTS; b++) { const a = i * w + b * 4, d = j * w + b * 4, o = b * 4; let s = 0; for (let n = 0; n < 4; n++) s += q[a + n] * q[d + n]; const g = s < 0 ? -1 : 1, r = [0, 0, 0, 0]; for (let n = 0; n < 4; n++) r[n] = q[a + n] * (1 - e) + g * q[d + n] * e; let l = Math.hypot(...r) || 1, dot = 0; for (let n = 0; n < 4; n++) { r[n] /= l; dot += r[n] * P.q[o + n]; } if (k < 1) { const z = dot < 0 ? -1 : 1; l = 0; for (let n = 0; n < 4; n++) { r[n] = P.q[o + n] * (1 - k) * z + r[n] * k; l += r[n] * r[n]; } l = Math.sqrt(l) || 1; for (let n = 0; n < 4; n++) r[n] /= l; } for (let n = 0; n < 4; n++) P.q[o + n] = r[n]; }
  if (!from) for (let n = 0; n < 3; n++) { const h = (c.h[i * 3 + n] * (1 - e) + c.h[j * 3 + n] * e) / 4096; P.h[n] = k < 1 ? P.h[n] * (1 - k) + h * k : h; } return P;
}
const turnBy = (q, o, x, y, z) => { const a = q[o], b = q[o + 1], c = q[o + 2], w = q[o + 3], X = 2 * (b * z - c * y), Y = 2 * (c * x - a * z), Z = 2 * (a * y - b * x); return [x + w * X + b * Z - c * Y, y + w * Y + c * X - a * Z, z + w * Z + a * Y - b * X]; };
const by = (P, b, x, y, z, w) => { const o = b * 4, q = P.q, a = q[o], c = q[o + 1], d = q[o + 2], e = q[o + 3]; q[o] = w * a + x * e + y * d - z * c; q[o + 1] = w * c - x * d + y * e + z * a; q[o + 2] = w * d + x * c - y * a + z * e; q[o + 3] = w * e - x * a - y * c - z * d; };
export const turnTo = (P, a) => { for (const [b, k] of [[11, 0.15], [12, 0.5], [13, 1]]) by(P, b, 0, 0, Math.sin(-a * k / 2), Math.cos(a * k / 2)); };
export const arms = (P, k) => { for (const [b, s] of [[15, 1], [16, 1], [17, 1], [19, -1], [20, -1], [21, -1]]) by(P, b, Math.sin(s * k / 2), 0, 0, Math.cos(k / 2)); };
export function stand(P, J, x, y, z, a, k, X) {
  const { q, h, p, M } = P, c = Math.cos(a), s = Math.sin(a);
  for (let b = 0; b < JOINTS; b++) {
    const o = b * 4, u = PAR[b]; if (u < 0) { p[0] = h[0]; p[1] = h[1]; p[2] = h[2]; } else { const r = turnBy(q, u * 4, J[b * 3] - J[u * 3], J[b * 3 + 1] - J[u * 3 + 1], J[b * 3 + 2] - J[u * 3 + 2]); for (let n = 0; n < 3; n++) p[b * 3 + n] = p[u * 3 + n] + r[n]; }
    const X = turnBy(q, o, 1, 0, 0), Y = turnBy(q, o, 0, 1, 0), Z = turnBy(q, o, 0, 0, 1), t = [0, 1, 2].map(n => p[b * 3 + n] - X[n] * J[b * 3] - Y[n] * J[b * 3 + 1] - Z[n] * J[b * 3 + 2]);
    const row = (n, f0, f1, f2, add) => { M[n] = k * (f0 * X[0] + f1 * X[1] + f2 * X[2]); M[n + 1] = k * (f0 * Y[0] + f1 * Y[1] + f2 * Y[2]); M[n + 2] = k * (f0 * Z[0] + f1 * Z[1] + f2 * Z[2]); M[n + 3] = k * (f0 * t[0] + f1 * t[1] + f2 * t[2]) + add; }, r = b * 12; row(r, c, s, 0, x); row(r + 4, s, -c, 0, y); row(r + 8, 0, 0, 1, z);
  }
  if (X) for (let i = 0; i < X.length; i++) {
    const [u, jx, jy, jz, ax, ay, az, most] = X[i], g = most * P.grip[i < 3 ? 0 : 1], c = Math.cos(g), s = Math.sin(g), d = 1 - c, r = (22 + i) * 12, o = u * 12, m = [c + d * ax * ax, d * ax * ay - s * az, d * ax * az + s * ay, d * ax * ay + s * az, c + d * ay * ay, d * ay * az - s * ax, d * ax * az - s * ay, d * ay * az + s * ax, c + d * az * az], t = [jx - m[0] * jx - m[1] * jy - m[2] * jz, jy - m[3] * jx - m[4] * jy - m[5] * jz, jz - m[6] * jx - m[7] * jy - m[8] * jz];
    for (let n = 0; n < 12; n += 4) { const A = M[o + n], B = M[o + n + 1], C = M[o + n + 2]; for (let e = 0; e < 3; e++) M[r + n + e] = A * m[e] + B * m[3 + e] + C * m[6 + e]; M[r + n + 3] = A * t[0] + B * t[1] + C * t[2] + M[o + n + 3]; }
  }
  return P;
}

const lin = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2);
export const looks = (list, dirt) => { const pal = new Float32Array(128), how = new Float32Array(128); list.forEach(([c, dull = 0.9, metal = 0, glow = 0, uneven = 0.35, dirty = 1], i) => { pal.set([...lin(c), dull], i * 4); how.set([metal, glow, uneven, dirty], i * 4); }); return { pal, how, dirt }; };

const KEPT = [];
resting(() => KEPT.map(f => f()));
export function keeper(light, soft = false) {
  let one = null, lost = 0, off = false, why = null; KEPT.push(() => { const it = one; one = null; return it && it.gl; });
  const give = buf => {
    if (SHOW.off || off || typeof document === 'undefined') return null;
    if (one && one.lost()) { one = null; if (lost++ > 2) off = true; }
    if (!one && buf && !off) try { one = openYard(unpack(buf), light); if (!one) off = true; else if (!SHOW.any && !soft && noChip(one.gl)) { one = null; off = true; } } catch (e) { one = null; off = true; why = SHOW.why = String(e && e.message || e); }
    return one;
  }; give.off = () => SHOW.off || off; return give;
}
export const theYard = keeper();
