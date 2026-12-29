import { noChip } from './slalomheadshow.js';
import { RELIEF } from './slalomrelief.js';
import { resting } from './slalomrest.js';

const SPEED = 30, SHARP = 8, LONG = 264, SIDE = 5;
const mod = (a, n) => ((a % n) + n) % n, clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const DEEP = { down: 12.5, speed: 17, wide: 88, long: 176 };
const LAKE = { x: -26, y: 1958, w: 152, h: 140, pace: 0.04, far: 9, turn: 44 };
const HOT = [[0, 0.012, 0.0008, 0.0002], [0.14, 0.045, 0.0018, 0.0003], [0.32, 0.30, 0.014, 0.0012], [0.52, 1.15, 0.105, 0.006], [0.70, 2.5, 0.46, 0.030], [0.86, 4.6, 1.45, 0.13], [1, 7.0, 3.3, 0.55]], STEPS = 24;
const PAL = Float32Array.from({ length: (STEPS + 1) * 3 }, (_, i) => { const h = Math.floor(i / 3) / STEPS, k = Math.max(1, HOT.findIndex(q => q[0] >= h)), a = HOT[k - 1], b = HOT[k], t = (h - a[0]) / (b[0] - a[0]), c = 1 + i % 3; return a[c] + (b[c] - a[c]) * t; });

export function lineOf(P, wide, lake = null) {
  const S = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), raw = [];
  for (let i = 0; i < P.length - 1; i++) { const q = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(P.length - 1, i + 2)]], n = Math.max(2, Math.ceil(Math.hypot(q[2][0] - q[1][0], q[2][1] - q[1][1]) / 2)); for (let j = 0; j < n; j++) raw.push([0, 1].map(k => S(q[0][k], q[1][k], q[2][k], q[3][k], j / n))); }
  if (lake) {
    const mid = q => [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2, q], a = raw.findIndex(p => p[1] > lake[0][1]), b = raw.findLastIndex(p => p[1] < lake.at(-1)[1]); raw.splice(a, b - a + 1, ...lake.map(mid)); let s = 0;
    return raw.map(([x, y, q], i) => { const a = raw[Math.max(0, i - 1)], b = raw[Math.min(raw.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; if (i) s += Math.hypot(x - raw[i - 1][0], y - raw[i - 1][1]); const w = q && Math.hypot(q[0] - q[2], q[1] - q[3]); return q ? { x, y, s, nx: (q[0] - q[2]) / w, ny: (q[1] - q[3]) / w, h: w / 2 + 18 * Math.max(0, Math.min(1, (w / 2 - 9) / 11)) } : { x, y, s, nx: -(b[1] - a[1]) / l, ny: (b[0] - a[0]) / l, h: wide(x, y, s) }; });
  }
  let s = 0; return raw.map(([x, y], i) => { const a = raw[Math.max(0, i - 1)], b = raw[Math.min(raw.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; if (i) s += Math.hypot(x - raw[i - 1][0], y - raw[i - 1][1]); return { x, y, s, nx: -(b[1] - a[1]) / l, ny: (b[0] - a[0]) / l, h: wide(x, y, s) }; });
}

const VERT = `#version 300 es
precision highp float; layout(location=0) in vec4 p; layout(location=1) in float h; uniform vec4 box; uniform vec4 up; uniform vec3 eye; uniform float z; out vec2 at, on, seen; out float half_;
void main(){ at = p.zw; on = p.xy; half_ = h; float w = max(.2, 1. + (up.w * clamp((p.y - up.y) / (up.z - up.y), 0., 1.) + up.x - z) / eye.z); seen = eye.xy + (p.xy - eye.xy) / w; vec2 q = (seen - box.xy) / box.zw * 2. - 1.; gl_Position = vec4(q.x * w, -q.y * w, 0., w); }`;
const HEAD = `#version 300 es
precision highp float; in vec2 at, on, seen; in float half_; uniform sampler2D map; uniform vec3 pal[${STEPS + 1}], sky; uniform vec2 beat; out vec4 o;
vec3 K(float h){ float f = clamp(h, 0., .9999) * ${STEPS}.; int i = int(f); return mix(pal[i], pal[i + 1], f - float(i)); }
vec3 tone(vec3 c){ float l = dot(c, vec3(.2126, .7152, .0722)), a = 1. / (1. + exp(-3.2 * (log(max(l, 1e-4)) / 2.302585 - .25))); c += (l - c) * .55 * a; c = clamp(c * (1. + c / 25.) / (1. + .62 * c) * 1.05, 0., 1.); return mix(c * 12.92, 1.055 * pow(max(c, vec3(1e-6)), vec3(1. / 2.4)) - .055, step(vec3(.0031308), c)); }
vec3 lit(vec3 m){ float g = m.b * m.b * 4.; return K(m.r) + smoothstep(.55, .12, m.r) * m.g * 1.5 * sky + g * vec3(.34, .066, .006); }
`;
const RIVER = HEAD + `uniform float go; uniform vec4 up; uniform vec3 eye; uniform vec2 fall; uniform vec4 lake; uniform float drift, alone; uniform vec3 well[8]; uniform sampler2D sea, who; uniform vec4 raft[128]; uniform vec4 spin[32];
vec2 back(int i, vec2 p, float t){ vec4 r = raft[i]; float a = -spin[i / 4][i % 4] * t, c = cos(a), s = sin(a); vec2 d = p - r.xy - r.zw * t; return r.xy + vec2(c * d.x - s * d.y, s * d.x + c * d.y); }
float part(int i, vec2 p){ vec2 q = (p - lake.xy) / lake.zw * vec2(textureSize(who, 0)) - .5, f = fract(q); ivec2 a = ivec2(floor(q)), m = textureSize(who, 0) - 1; vec4 v; for (int k = 0; k < 4; k++) v[k] = int(texelFetch(who, clamp(a + ivec2(k & 1, k >> 1), ivec2(0), m), 0).r * 255. + .5) == i ? 1. : 0.; return mix(mix(v.x, v.y, f.x), mix(v.z, v.w, f.x), f.y); }
int whose(vec2 p){ return min(127, int(texture(who, (p - lake.xy) / lake.zw).r * 255. + .5)); }
void main(){
  if (fall.y > fall.x && on.y > fall.x + .02 && seen.y < eye.y + (fall.x - eye.y) / max(.2, 1. + up.x / eye.z) - .25) discard; if (alone > .5 && on.y > fall.y + 13.) discard;
  float far_ = max(0., on.y - fall.y), hw = alone > .5 ? min(half_, 5.2 + .22 * far_) : half_, wide = alone > .5 ? 0. : smoothstep(9., 20., half_), ay = at.y, part_ = 0.;
  if (alone > .5) { float d = clamp((on.y - fall.x) / max(1., fall.y - fall.x), 0., 1.), jag = texture(map, vec2(.62, on.y * .037)).g - .45;
    hw *= mix(1.35, .56, smoothstep(.02, .42, d)) + .62 * smoothstep(.50, 1., d) + .22 * jag; ay -= 1.5 * sin(d * 3.5 + .5) - .7 + .7 * jag; part_ = smoothstep(.44, .60, d) * (1. - smoothstep(.72, .92, d)) * (1. - smoothstep(.06, .30, abs(ay / hw + .08 - .4 * jag))); }
  float e = abs(ay) / hw, alpha = 1.; vec3 c = vec3(0.);
  if (wide < .999) {

    float q = fall.y > fall.x ? clamp((on.y - fall.x) / (fall.y - fall.x), 0., 1.) : 0., down = fall.y > fall.x ? smoothstep(fall.x - 2.5, fall.x + 1., on.y) * (1. - smoothstep(fall.y, fall.y + mix(1.5, 5., alone), on.y)) : 0., run = at.x - go + (q > 0. && q < 1. ? 46. * sqrt(q) - (on.y - fall.x) : 0.), x = .5 + .47 * ay / hw;
    vec3 m = texture(map, vec2(x, run / ${LONG}.)).rgb, n = texture(map, vec2(.31 + .06 * at.y, at.x * .0113)).rgb;
    float slow = run + go * .62, torn_ = smoothstep(-.05, .05, e - (.62 + .55 * (texture(map, vec2(.30 + .05 * at.y, (at.x - go * .7) * .0127)).g - .45)) - .4 * step(.0001, down)), breath = texture(map, vec2(.5 + .07 * at.y, (at.x - go * mix(1., .38, torn_)) * .0045 + beat.x * .011)).g - .45; m = mix(m, texture(map, vec2(.06 + .88 * x, slow / ${LONG}. + .43)).rgb, torn_); m.r = max(m.r, 4. * torn_ * (1. - torn_) * (.34 + .55 * n.g)); m.r = clamp(m.r + .55 * breath * smoothstep(.18, .45, m.r), 0., 1.);
    float rub = smoothstep(.70, 1.04, e + .55 * (n.g - .45)); m.r = max(m.r, rub * (.58 + .34 * m.g + .06 * beat.y * sin(beat.x * 3. + at.x * .21))); m.b = max(m.b, .55 * rub);

    float bend = fall.y > fall.x ? smoothstep(fall.x - 10., fall.x, on.y) * step(on.y, fall.y) : 0.; m.r = clamp(m.r + bend * (.16 + .40 * smoothstep(.30, .60, n.g)) * (1. - down), 0., 1.);
    if (down > 0.) { float s = sqrt(q), run2 = s * 58. - go * 1.3; vec3 f = texture(map, vec2(.04 + .92 * x, run2 / ${LONG}. + .37)).rgb, f2 = texture(map, vec2(fract(x * 2.3 + .2), (s * 30. - go * 1.3) / ${LONG}. * 1.7 + .71)).rgb; float rope = .5 + .5 * sin(ay / hw * 9. + 5. * (f2.g - .45) + 3. * (n.g - .45)), skin = smoothstep(.34, .60, .62 * f.g + .38 * f2.g + .10 * s - .12 * rope), heat = mix(.70 - .10 * s + .20 * (rope - .5) + .30 * (f2.g - .4), .26 + .12 * f2.g, skin * (.55 + .45 * s)); m.r = mix(m.r, clamp(heat, 0., .92), down); m.b = mix(m.b, .34, down); m.g = mix(m.g, .35 + .5 * f.g, down) * (1. - .5 * down); float tail = .03 + .10 * s + .62 * abs(f.g - .45) + .16 * (1. - rope) * s; alpha = 1. - smoothstep(.90, 1.0, e + tail * smoothstep(0., .12, q) * down); }

    if (alone > .5 && far_ > 0.) { vec3 f = texture(map, vec2(.10 + .8 * x, (far_ * .8 - go * .45) / ${LONG}. + .37)).rgb; float cool = smoothstep(0., 12., far_); m = mix(vec3(clamp(mix(.62, .40, cool) + .55 * (f.g - .42) + .25 * (n.g - .42), 0., .92), mix(.35 + .5 * f.g, f.g, cool), .3), m, down); alpha *= 1. - smoothstep(.55, 1., far_ / 12. + .9 * (n.g - .42) + .5 * e * e); }
    if (alone > .5) { float rag = texture(map, vec2(.3 + at.y * .045, at.x * .021)).g; alpha = min(alpha, 1. - smoothstep(.93, 1.02, e + .45 * (rag - .42))); alpha *= smoothstep(-6.2, -3.4, on.y - fall.x + 3. * (rag - .42) - 3.4 * smoothstep(.45, 1., e)); } c = lit(m); c = mix(c, c * .12, part_); alpha *= 1. - .55 * part_;
    if (alone < .5) c = mix(c, vec3(.105, .040, .018) * (.35 + 1.3 * smoothstep(.2, .8, texture(map, on * vec2(.021, .013)).g)), smoothstep(1.02, 1.14, e + .22 * (n.g - .45)));
  }
  if (wide > .001) {
    int i = whose(on); float gone = abs(drift), own; vec2 q = back(i, on, drift); vec3 m = texture(sea, (q - lake.xy) / lake.zw).rgb, n = texture(sea, (on - lake.xy) / lake.zw * 2.3 + .2).rgb, n4 = texture(sea, (on - lake.xy) / lake.zw * 2.3 + .2, 3.5).rgb; const float rate = ${(LAKE.pace * 8 / 1.4).toFixed(3)}; own = smoothstep(.28, .72, part(i, q));
    if (own < .999) {
      int j = whose(q); if (j == i) j = whose(q + (q - on) * .2); vec2 r = back(j, on, drift); float too = j == i ? 0. : smoothstep(.28, .72, part(j, r)); vec3 mj = texture(sea, (r - lake.xy) / lake.zw).rgb, new = vec3(0.);
      if (too < .999) {
        float a = 0., b = drift; for (int k = 0; k < 6; k++) { float h = (a + b) * .5; if (part(i, back(i, on, h)) > .5) a = h; else b = h; }
        vec2 v = raft[i].zw - raft[j].zw; float s = max(length(v), .01), mine = clamp(dot(raft[i].zw, v) / s / s, .12, 1.), age = abs(gone - 2. * mine * abs(drift - a)) * rate * 1.6; vec3 f = texture(sea, (q - lake.xy) / lake.zw * 3.1 + .37).rgb;
        new = vec3(.42 * exp(-age / .10) + .66 * exp(-age / .60) * (.40 + 1.2 * f.g) + .30 * exp(-age / 2.6) * (.2 + 1.2 * n.g), .30 + .5 * f.g, .62 * exp(-age / 1.2));
      }
      float old = exp(-gone * rate * 1.6); m.r = min(m.r, .30) + max(0., m.r - .30) * old; mj.r = min(mj.r, .30) + max(0., mj.r - .30) * old; m = mix(mix(new, mj, too), m, own);
    } else m.r = min(m.r, .30) + max(0., m.r - .30) * mix(1., exp(-gone * rate * 1.6), .8);
    for (int k = 0; k < 8; k++) if (well[k].z > .02) { float w = well[k].z * smoothstep(1., .1, length((on - well[k].xy) * vec2(1., 1.2)) / 5.2 + 2.2 * (n4.g - .42) + 1.1 * (n.g - .42) + .3 * (n.r - .2)), f = texture(sea, (on - lake.xy) / lake.zw * 5.3 + vec2(beat.x * .031, -beat.x * .023)).g; m.r = max(m.r, w * (.50 + .30 * n.g + .34 * smoothstep(.36, .60, f))); m.b = max(m.b, .5 * w); }
    m.r = min(1., m.r) - .08 * smoothstep(.75, 1., m.r); m.g *= .7; m.b *= .86;
    m.r *= 1. + beat.y * .05 * sin(beat.x * 1.7 + on.x * .13 + on.y * .09) * smoothstep(.3, .6, m.r); float shore = smoothstep(.80, 1.0, e + .30 * (n4.g - .42)); m.r = max(m.r, shore * (.30 + .45 * smoothstep(.30, .55, n4.g))); c = mix(c, lit(m), wide);
  }
  o = vec4(tone(c) * alpha, alpha); }`;
const HOLES = HEAD + `uniform float go;
void main(){ vec2 p = on + beat.y * .16 * vec2(sin(on.y * .9 + beat.x * 5.), sin(on.x * .7 + beat.x * 4.)); p.x += 5. * sin(p.y * .021); vec3 m = texture(map, vec2(p.x / ${DEEP.wide}., (p.y - go) / ${DEEP.long}.)).rgb; m.r *= 1. + beat.y * .04 * sin(beat.x * 2.3 + on.y * .11); m.r = clamp(m.r + .60 * (texture(map, vec2(p.x / 118. + .3, (p.y - go * .8) / 330. + beat.x * .012)).g - .42) * smoothstep(.12, .45, m.r), 0., 1.); m.r = m.r * 1.10 + .04 * m.g; o = vec4(tone(K(m.r) * 1.25 + m.b * m.b * vec3(1.5, .27, .02) + smoothstep(.5, .1, m.r) * m.g * vec3(.055, .022, .016)), 1.); }`;
const made = (gl, v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p)); return p; };
function greys(im) {
  const w = Math.floor(im.width / 3), h = im.height, c = Object.assign(document.createElement('canvas'), { width: im.width, height: h }), q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(im, 0, 0); const D = q.getImageData(0, 0, im.width, h).data, T = new Uint8Array(w * h * 4), W = im.width;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = (y * w + x) * 4, a = (y * W + x) * 4; T[o] = D[a]; T[o + 1] = D[a + w * 4]; T[o + 2] = D[a + w * 8]; T[o + 3] = 255; } return [w, h, T];
}
function tile(gl, [w, h, T], round = [gl.REPEAT, gl.REPEAT], near = false) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, T); if (!near) gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, near ? gl.NEAREST : gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, near ? gl.NEAREST : gl.LINEAR], [gl.TEXTURE_WRAP_S, round[0]], [gl.TEXTURE_WRAP_T, round[1]]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t;
}

let IT = null;
function open(P, line, drifts, holes, over) {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 16; const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false }); if (!gl || (noChip(gl) && !RELIEF.any)) return null;
  const p = made(gl, VERT, RIVER), d = made(gl, VERT, HOLES), of = q => { const o = {}; for (const n of ['box', 'up', 'eye', 'z', 'go', 'fall', 'lake', 'drift', 'alone', 'well', 'beat', 'sky', 'pal', 'map', 'sea', 'who', 'raft', 'spin']) o[n] = gl.getUniformLocation(q, n); gl.useProgram(q); gl.uniform3fv(o.pal, PAL); gl.uniform1i(o.map, 0); return o; }, B = of(d), A = of(p);
  gl.uniform1i(A.sea, 1); gl.uniform1i(A.who, 2); gl.uniform4f(A.lake, LAKE.x, LAKE.y, LAKE.w, LAKE.h); const R = new Float32Array(512), W = new Float32Array(128); drifts.slice(0, 128).forEach(([x, y, vx, vy, w], i) => { R.set([x, y, vx * LAKE.pace * 8, vy * LAKE.pace * 8], i * 4); W[i] = w * LAKE.pace * 8; }); gl.uniform4fv(A.raft, R); gl.uniform4fv(A.spin, W);
  const skins = [P.stream, P.deep, P.sea].map((im, i) => tile(gl, greys(im), i === 0 ? [gl.CLAMP_TO_EDGE, gl.REPEAT] : i === 1 ? [gl.REPEAT, gl.REPEAT] : [gl.MIRRORED_REPEAT, gl.MIRRORED_REPEAT])), who = (() => { const c = Object.assign(document.createElement('canvas'), { width: P.who.width, height: P.who.height }), q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(P.who, 0, 0); return tile(gl, [c.width, c.height, new Uint8Array(q.getImageData(0, 0, c.width, c.height).data.buffer)], [gl.CLAMP_TO_EDGE, gl.CLAMP_TO_EDGE], true); })();
  const shape = (V, I) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 20, 16); return v; };
  const band = L => { const V = [], I = []; for (const a of L) for (const s of [-1, 0, 1]) { const k = s * (a.h + SIDE); V.push(a.x + a.nx * k, a.y + a.ny * k, a.s, k, a.h); } for (let i = 0; i < L.length - 1; i++) for (const k of [0, 1]) { const a = i * 3 + k; I.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); } return shape(V, I); };
  const drop = line.filter(p => p.y > over - 16 && p.y < over + 8), low = drop.at(-1); if (low) for (let i = 1; i < 40; i++) drop.push({ ...low, y: low.y + 2 * i, s: low.s + 2 * i, nx: -1, ny: 0, h: 12 }); const falls = band(drop);
  const river = band(line), pits = shape(holes.flatMap(([x0, y0, x1, y1]) => [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].flatMap(([x, y]) => [x, y, 0, 0, 1])), holes.flatMap((_, i) => [0, 1, 2, 2, 1, 3].map(k => i * 4 + k))), bind = (t, k) => { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, t); };
  return { canvas, gl, draw(box, f, t, high, calm, here, alone = 0, wells = []) {
    const W = Math.max(2, Math.ceil(box[2] * f)), H = Math.max(2, Math.ceil(box[3] * f)); if (canvas.width < W || canvas.height < H) { canvas.width = Math.max(canvas.width, Math.ceil(W / 64) * 64); canvas.height = Math.max(canvas.height, Math.ceil(H / 64) * 64); } gl.viewport(0, canvas.height - H, W, H);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); const beat = [t % 600, calm ? 0 : 1];
    const set = (q, U, z) => { gl.useProgram(q); gl.uniform4f(U.box, ...box); gl.uniform4f(U.up, ...high ? high.up : [0, 0, 1, 0]); gl.uniform3f(U.eye, ...high ? [...high.eye, high.far] : [0, 0, 1e6]); gl.uniform1f(U.z, high ? z : 0); gl.uniform2f(U.beat, ...beat); gl.uniform3f(U.sky, 0.085, 0.092, 0.128); };
    if (!alone && holes.some(q => q[1] < box[1] + box[3] + 30 && q[3] > box[1] - 30)) { set(d, B, -DEEP.down); gl.uniform1f(B.go, mod(t * DEEP.speed, DEEP.long)); bind(skins[1], 0); gl.bindVertexArray(pits); gl.drawElements(gl.TRIANGLES, holes.length * 6, gl.UNSIGNED_SHORT, 0); }
    set(p, A, 0); gl.uniform1f(A.go, mod(t * SPEED, LONG * 100)); gl.uniform1f(A.alone, alone); gl.uniform3fv(A.well, Float32Array.from({ length: 24 }, (_, i) => (wells[Math.floor(i / 3)] || [0, 0, 0])[i % 3])); gl.uniform1f(A.drift, LAKE.far * Math.sin(here / LAKE.turn * Math.PI * 2)); gl.uniform2f(A.fall, ...high ? [high.up[1], high.up[2]] : [0, 0]); bind(who, 2); bind(skins[2], 1); bind(skins[0], 0); if (alone) { gl.bindVertexArray(falls); gl.drawElements(gl.TRIANGLES, (drop.length - 1) * 12, gl.UNSIGNED_SHORT, 0); return [W, H]; } gl.bindVertexArray(river);
    let a = 0, b = line.length - 1; const reach = q => Math.abs(q.ny) * (q.h + SIDE); while (a < b && Math.max(line[a].y + reach(line[a]), line[Math.min(b, a + 12)].y) < box[1] - 30) a++; while (b > a && line[b].y - reach(line[b]) > box[1] + box[3] * 1.5 + 30) b--; if (b > a) gl.drawElements(gl.TRIANGLES, (b - a) * 12, gl.UNSIGNED_SHORT, a * 24); return [W, H];
  } };
}
const ready = P => P && P.stream && P.deep && P.sea && P.who, SEEN = { at: -1e9, from: 0 };
export function lava(g, P, line, G, box, t, sx, sy, u, dots, high = null, calm = false, wells = []) {
  const y0 = line[0].y, y1 = line.at(-1).y; if (box[1] > y1 + 10 || box[1] + box[3] < y0 - 10 || !ready(P)) return;
  if (!IT || (IT.it && IT.it.gl.isContextLost() && IT.n < 3)) { const n = IT ? IT.n + 1 : 0; try { IT = { n, it: open(P, line, G.rafts, G.pits, G.over) }; } catch (e) { IT = { n: 9, it: null, why: String(e && e.message || e) }; } }
  const a = Math.max(box[1], y0 - 12), b = Math.min(box[1] + box[3], y1 + 12); if (b <= a) return; const own = [box[0], a, box[2], b - a]; if (b > LAKE.y) { if (t - SEEN.at > 3) SEEN.from = t; SEEN.at = t; }
  if (IT.it && !IT.it.gl.isContextLost()) { const q = IT.it.draw(own, Math.min(SHARP, dots), t, high, calm, t - SEEN.from, 0, wells); g.drawImage(IT.it.canvas, 0, 0, ...q, sx(own[0]), sy(a), own[2] * u, own[3] * u); return; }
  plain(g, P, line.filter(p => p.y > a - 20 - p.h && p.y < b + 20 + p.h), G.pits.filter(q => q[1] < b && q[3] > a), t, sx, sy, u);
}
export function again(g, box, t, sx, sy, u, dots, high) { if (!IT || !IT.it || IT.it.gl.isContextLost()) return false; const q = IT.it.draw(box, Math.min(SHARP, dots), t, high, false, t - SEEN.from, 1); g.drawImage(IT.it.canvas, 0, 0, ...q, sx(box[0]), sy(box[1]), box[2] * u, box[3] * u); return true; }
export const why = () => IT && IT.why;

const FLAT = new Map();
resting(() => { const it = IT; IT = null; FLAT.clear(); return it && it.it && it.it.gl; });
function colored(im) {
  let c = FLAT.get(im); if (c) return c; const [w, h, T] = greys(im); c = Object.assign(document.createElement('canvas'), { width: w, height: h }); const q = c.getContext('2d'), I = q.createImageData(w, h), sky = [0.085, 0.092, 0.128], hang = [0.34, 0.066, 0.006];
  const N = 64, L = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const f = i / (N - 1) * STEPS * 0.9999, k = Math.floor(f); for (let j = 0; j < 3; j++) L[i * 3 + j] = PAL[k * 3 + j] + (PAL[k * 3 + 3 + j] - PAL[k * 3 + j]) * (f - k); }
  for (let i = 0; i < w * h; i++) { const m = T[i * 4] / 255, k = Math.round(m * (N - 1)) * 3, gl = (T[i * 4 + 2] / 255) ** 2 * 4, s = 1.5 * T[i * 4 + 1] / 255 * clamp((0.55 - m) / 0.43, 0, 1), C = [0, 1, 2].map(j => L[k + j] + s * sky[j] + gl * hang[j]), l = 0.2126 * C[0] + 0.7152 * C[1] + 0.0722 * C[2], a = 0.55 / (1 + Math.exp(-3.2 * (Math.log10(Math.max(l, 1e-4)) - 0.25))); for (let j = 0; j < 3; j++) { let v = C[j] + (l - C[j]) * a; v = clamp(v * (1 + v / 25) / (1 + 0.62 * v) * 1.05, 0, 1); I.data[i * 4 + j] = 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055); } I.data[i * 4 + 3] = 255; }
  q.putImageData(I, 0, 0); FLAT.set(im, c); return c;
}
export function plunge(g, im, [a, b, c, d], t) {
  if (!im) return; const o = colored(im), n = 14, px = o.height / LONG, at = i => { const k = i / n; return [a[0] + (d[0] - a[0]) * k, a[1] + (d[1] - a[1]) * k, b[0] + (c[0] - b[0]) * k]; }, w = b[0] - a[0], rag = (i, k) => w * (0.02 + 0.12 * (i / n)) * (1 + Math.sin(i * k + 1.3) * 0.7), low = i => (d[1] - a[1]) * 0.22 * Math.abs(Math.sin(i * 2.1 + 0.6));
  g.save(); g.beginPath(); for (let i = 0; i <= n; i++) { const [x, y] = at(i); g[i ? 'lineTo' : 'moveTo'](x + rag(i, 0.9), y); } for (let i = 1; i < 9; i++) g.lineTo(d[0] + (c[0] - d[0]) * (0.1 + 0.8 * i / 9), d[1] - low(i)); for (let i = n; i >= 0; i--) { const [, y, x] = at(i); g.lineTo(x - rag(i, 0.7), y); } g.closePath(); g.clip();
  for (let i = 0; i < n; i++) { const [x, y, x1] = at(i), [, y1] = at(i + 1), s0 = 13 * (i / n) ** 0.7, s1 = 13 * ((i + 1) / n) ** 0.7, from = mod(s0 - t * SPEED * 0.8, LONG - 20); g.drawImage(o, 0, from * px, o.width, (s1 - s0) * px, x, y, x1 - x, y1 - y + 0.6); }
  const q = g.createLinearGradient(0, a[1], 0, d[1]); q.addColorStop(0, '#ff8a34'); q.addColorStop(1, '#a83208'); g.fillStyle = q; for (const [how, a_] of [['multiply', 0.9], ['lighter', 0.34]]) { g.globalCompositeOperation = how; g.globalAlpha = a_; g.fillRect(Math.min(a[0], d[0]), a[1], Math.max(b[0], c[0]) - Math.min(a[0], d[0]), d[1] - a[1]); } g.restore();
}
function plain(g, P, L, pits, t, sx, sy, u) {
  g.save();
  if (pits.length) { const c = colored(P.deep), on = mod(t * DEEP.speed, DEEP.long); for (const [x0, y0, x1, y1] of pits) { g.save(); g.beginPath(); g.rect(sx(x0), sy(y0), (x1 - x0) * u, (y1 - y0) * u); g.clip(); for (let y = Math.floor((y0 - on) / DEEP.long) * DEEP.long + on; y < y1; y += DEEP.long) for (let x = Math.floor(x0 / DEEP.wide) * DEEP.wide; x < x1; x += DEEP.wide) g.drawImage(c, sx(x), sy(y), DEEP.wide * u + 1, DEEP.long * u + 1); g.restore(); } }
  if (L.length > 2) {
    const side = (p, k) => [p.x + k * p.nx * (p.h + SIDE), p.y + k * p.ny * (p.h + SIDE)], c = colored(P.stream), px = c.height / LONG, still = p => p.h > 6.4 && p.y < LAKE.y + LAKE.h - 4, lake = L.filter(still);
    g.fillStyle = '#d8480f'; g.beginPath(); L.forEach((p, i) => { const [x, y] = side(p, 1); g[i ? 'lineTo' : 'moveTo'](sx(x), sy(y)); }); for (let i = L.length - 1; i >= 0; i--) { const [x, y] = side(L[i], -1); g.lineTo(sx(x), sy(y)); } g.closePath(); g.fill();
    if (lake.length > 2) { g.save(); g.beginPath(); lake.forEach((p, i) => { const [x, y] = side(p, 1); g[i ? 'lineTo' : 'moveTo'](sx(x), sy(y)); }); for (let i = lake.length - 1; i >= 0; i--) { const [x, y] = side(lake[i], -1); g.lineTo(sx(x), sy(y)); } g.closePath(); g.clip(); g.drawImage(colored(P.sea), sx(LAKE.x), sy(LAKE.y), LAKE.w * u, LAKE.h * u); g.restore(); }
    for (let i = 0; i < L.length - 1; i++) {
      const a = L[i], b = L[i + 1]; if (still(a) && still(b)) continue; const w = b.s - a.s, over = 0.5, from = mod(a.s - t * SPEED, LONG), run = Math.min(w + over, LONG - from), wide = 2 * a.h * 1.06; g.save(); g.transform(a.nx * u, a.ny * u, (b.x - a.x) / w * u, (b.y - a.y) / w * u, sx(a.x), sy(a.y)); g.drawImage(c, 0, from * px, c.width, Math.max(1, run * px), -wide / 2, 0, wide, run); if (run < w + over) g.drawImage(c, 0, 0, c.width, Math.max(1, (w + over - run) * px), -wide / 2, run, wide, w + over - run); g.restore();
    }
  }
  g.restore();
}
