import { noChip, lateness } from './slalomheadshow.js';
import { resting } from './slalomrest.js';

export const LENS = { x: 50, low: 12, a: 140, d: 330 };
export const SUN = { az: 150, el: 11.5 };
const RAD = Math.PI / 180, S = [Math.cos(SUN.el * RAD) * Math.cos(SUN.az * RAD), Math.cos(SUN.el * RAD) * Math.sin(SUN.az * RAD), Math.sin(SUN.el * RAD)], SH = Math.hypot(S[0], S[1]);
export const FALL = [-S[0] / S[2], -S[1] / S[2]];
export const FREE = 1.55;
export const MAP = { x0: -12, w: 124, y0: -64, strip: 96, n: 5, pad: 8 }, TALL = MAP.strip * MAP.n;
const CASTS = 96, SHB = { w: 1024, h: 1024 };
const f = v => (Number.isInteger(v) ? v + '.' : String(v)), vec = (...a) => `vec${a.length}(${a.map(f).join(',')})`;

const HEAD = '#version 300 es\nprecision highp float; precision highp int; precision highp sampler2D;\n';
const FULL = `${HEAD}out vec2 q; void main(){ vec2 a = vec2(gl_VertexID & 1, gl_VertexID >> 1); q = a; gl_Position = vec4(a * 2. - 1., 0., 1.); }`;
const GRAIN = `${HEAD}in vec2 q; out vec4 o;
float h2(vec2 p, float s){ vec3 a = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973) + s * .137); a += dot(a, a.yzx + 33.33); return fract((a.x + a.y) * a.z); }
float n2(vec2 p, float n, float s){ p *= n; vec2 i = floor(p), f = p - i; f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(h2(mod(i, n), s), h2(mod(i + vec2(1., 0.), n), s), f.x), mix(h2(mod(i + vec2(0., 1.), n), s), h2(mod(i + 1., n), s), f.x), f.y); }
float fb(vec2 p, float n, float s){ float v = 0., a = 1., w = 0.; for (int i = 0; i < 6; i++) { v += a * n2(p, n, s + float(i) * 7.); w += a; a *= .56; n *= 2.; } return clamp((v / w - .5) * 1.75 + .5, 0., 1.); }
void main(){ o = vec4(fb(q, 6., 1.), fb(q, 20., 2.), clamp((n2(q, 256., 3.) - .5) * .9 + (n2(q, 97., 5.) - .5) * .5 + .5, 0., 1.), fb(q, 7., 4.)); }`;
const LAY_A = `${HEAD}uniform sampler2D im; uniform int skip; uniform float none; out vec4 o; void main(){ ivec2 p = ivec2(gl_FragCoord.xy); p.y -= skip; o = none > .5 ? vec4(.5) : vec4(texelFetch(im, p + ivec2(0, ${MAP.pad}), 0).r); }`;
const LAY_B = `${HEAD}uniform sampler2D im; uniform int skip; uniform float none; out vec4 o; void main(){ ivec2 p = ivec2(gl_FragCoord.xy); p.y -= skip; p.y += ${MAP.strip * 8 + 3 * MAP.pad}; int w = ${MAP.w * 4}, h = ${MAP.strip * 4 + 2 * MAP.pad}; o = none > .5 ? vec4(.306, .95, 1., 0.) : vec4(texelFetch(im, p, 0).r, texelFetch(im, p + ivec2(w, 0), 0).r, texelFetch(im, p + ivec2(0, h), 0).r, texelFetch(im, p + ivec2(w, h), 0).r); }`;
const TRACK_V = `${HEAD}layout(location=0) in vec4 p; layout(location=1) in vec2 k; uniform float up; out vec2 d; void main(){ d = vec2(p.z, p.w); gl_Position = vec4((p.x - ${f(MAP.x0)}) / ${f(MAP.w)} * 2. - 1., (p.y - ${f(MAP.y0)} - up) / ${f(TALL)} * 2. - 1., 0., 1.); }`;
const TRACK_F = `${HEAD}in vec2 d; out vec4 o; void main(){ float a = abs(d.x), e = (a - 1.45) / .3; o = vec4(d.y * exp(-a * a * a * a), d.y * .28 * exp(-e * e), 0., 1.); }`;
const CAST_V = `${HEAD}layout(location=0) in vec4 p; layout(location=1) in vec4 k; uniform vec4 sbox; out vec4 e; void main(){ e = k; gl_Position = vec4((p.xy - sbox.xy) / sbox.zw * 2. - 1., 0., 1.); }`;
const CAST_F = `${HEAD}in vec4 e; out vec4 o; void main(){ vec2 s = clamp((e.zw - abs(e.xy)) + .5, 0., 1.); s = s * s * (3. - 2. * s); o = vec4(s.x * s.y); }`;

const EVEN = `${HEAD}uniform sampler2D pic; uniform vec4 one; in vec2 q; out vec4 o; float lu(vec3 c){ return dot(c, vec3(.3, .59, .11)); }
void main(){ vec2 p = q * one.zw, e = one.xy; vec3 m = texture(pic, p).rgb; float M = lu(m), a = lu(texture(pic, p + vec2(-1., -1.) * e).rgb), b = lu(texture(pic, p + vec2(1., -1.) * e).rgb), c = lu(texture(pic, p + vec2(-1., 1.) * e).rgb), d = lu(texture(pic, p + vec2(1., 1.) * e).rgb);
  float lo = min(M, min(min(a, b), min(c, d))), hi = max(M, max(max(a, b), max(c, d))); if (hi - lo < max(.045, hi * .11)) { o = vec4(m, 1.); return; }
  vec2 g = vec2(-((a + b) - (c + d)), (a + c) - (b + d)); float k = max((a + b + c + d) * .03, .008), f = 1. / (min(abs(g.x), abs(g.y)) + k); g = clamp(g * f, -6., 6.) * e;
  vec3 A = .5 * (texture(pic, p + g * (1. / 3. - .5)).rgb + texture(pic, p + g * (2. / 3. - .5)).rgb), B = A * .5 + .25 * (texture(pic, p - g * .5).rgb + texture(pic, p + g * .5).rgb); float l = lu(B); o = vec4(l < lo || l > hi ? A : B, 1.); }`;
const LOOK = { snow: '#fbfaf7', ice: '#8fb9c4' }, lin = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2);
const ICE = `${HEAD}
uniform vec4 box, sbox; uniform vec2 eye; uniform float t, hi, gone; uniform vec4 sw[9]; uniform vec2 swy;
uniform sampler2D he, sl, id, st, nz, tr, sh; in vec2 q; out vec4 o;
const vec3 SUN = ${vec(...S)}, sunc = ${vec(5.2, 3.328, 1.924)}, sky = ${vec(0.192, 0.26, 0.48)}, bounce = vec3(.10, .07, .06), ink = vec3(.0090, .0290, .0430), foot = vec3(.17, .52, .49), icew = ${vec(...lin(LOOK.ice))}, snow = ${vec(...lin(LOOK.snow))};
const vec2 U = ${vec(S[0] / SH, S[1] / SH)}; const float TZ = ${f(S[2] / SH)}, FREE = ${f(FREE)}, DEEP = 7.5;
vec2 uv(vec2 p){ return vec2((p.x - ${f(MAP.x0)}) / ${f(MAP.w)}, (p.y - ${f(MAP.y0)}) / ${f(TALL)}); }

vec3 sea(vec2 p){ float k = clamp((p.y - swy.x) * swy.y, 0., 7.999); int i = int(k); vec4 s = mix(sw[i], sw[i + 1], fract(k)); if (s.y < .001) return vec3(0.); float a = s.x - s.z * (p.x - 50.) * s.w; return vec3(s.y * cos(a), s.y * sin(a) * s.z * s.w, -s.y * sin(a) * s.w); }
struct Lie { vec4 a, b; };
int which(vec2 p){ vec2 u = uv(p); ivec2 z = ivec2(${MAP.w * 4}, ${TALL * 4}); ivec2 i = ivec2(floor(u * vec2(z))); i.x = clamp(i.x, 0, z.x - 1); i.y = ((i.y % z.y) + z.y) % z.y; return int(texelFetch(id, i, 0).r * 255. + .5); }

vec2 was(vec2 p, out bool up){ up = false; if (gone <= 0.) return p; float x = clamp((p.x - ${f(MAP.x0)}) / ${f(MAP.w)}, 0., .9999) * 124., c = mix(texelFetch(st, ivec2(int(x), 2), 0).r, texelFetch(st, ivec2(int(x) + 1, 2), 0).r, fract(x)); if (p.y >= c) return p; p.y += gone; up = p.y >= c; return p; }
float edge(float g){ return g * g * 12. - 2.; }
float tall(float r){ return r * 7.2 - 2.2; }

float top(vec2 p, out float e, out int k){ bool up; p = was(p, up); if (up) { e = -2.; k = -1; return -DEEP; } vec4 m = texture(he, uv(p)); e = edge(m.g); k = -1; if (e <= -.12) return -DEEP; k = which(p); vec4 a = texelFetch(st, ivec2(k, 0), 0), b = texelFetch(st, ivec2(k, 1), 0); float z = a.z + b.x * (p.x - a.x) + b.y * (p.y - a.y) + tall(m.r) - .45 * exp(-max(e, 0.) * 3.6); return e < 0. ? mix(z, -DEEP, -e / .12) : z; }
vec2 ray(vec2 g, float z){ return g + vec2((eye.x - g.x) / ${f(LENS.a)}, 1. - (g.y - eye.y) / ${f(LENS.d)}) * z; }

float past(vec3 p, float n, float far){ float l = 1., j = fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711, .00584)))) * .36 - .18; for (float i = 1.; i <= n; i++) { float d = far * (i + j) * (i + j) / (n * n) + .25, z = p.z + TZ * d, e; int k; float g = top(p.xy + U * d, e, k); l = min(l, (z - g) / (d * .055 + .12)); } l = clamp(l * .5 + .5, 0., 1.); return l * l * (3. - 2. * l); }
float shade(vec3 p){ vec2 a = p.xy - SUN.xy / SUN.z * p.z; a = (a - sbox.xy) / sbox.zw; if (a.x < 0. || a.y < 0. || a.x > 1. || a.y > 1.) return 1.; return 1. - texture(sh, a).r; }
void main(){
  vec2 g = box.xy + q * box.zw; float e, e0; int k, k0; vec3 w0 = sea(g); if (sw[0].y + sw[4].y + sw[8].y > .001) { vec2 p = ray(g, w0.x); w0 = sea(p); p = ray(g, w0.x); w0 = sea(p); p = ray(g, w0.x); w0 = sea(p); }

  float z = w0.x; vec2 p = ray(g, z); float h = top(p, e, k); int hit = 0; float far = max(abs(h - z), abs(hi)) + 1.6;
  if (e > far && h > w0.x - FREE + .3) { for (int i = 0; i < 4; i++) { z = h; p = ray(g, z); h = top(p, e, k); } if (abs(h - z) < .2) { hit = 1; z = h; } }
  if (hit == 0) {
    float up = w0.x + hi, dn = w0.x - FREE, dz = max((up - dn) / 26., .16), pz = up; z = up;
    for (int i = 0; i < 28; i++) { p = ray(g, z); h = top(p, e, k); if (h >= z) { hit = 1; break; } float w = sea(p).x - FREE; if (z <= w) { hit = 2; break; } pz = z; z -= dz; }
    float a = z, b = pz; for (int i = 0; i < 5; i++) { float m = (a + b) * .5; p = ray(g, m); h = top(p, e, k); float w = sea(p).x - FREE; if (max(h, w) >= m) { a = m; hit = h >= w ? 1 : 2; } else b = m; }
    z = a; p = ray(g, z); h = top(p, e, k);
  }
  bool wet = hit == 2; vec3 c = ink, wn = vec3(0.); float deep = 0., below = 0., wz = z; vec2 wp = p; vec4 n1 = vec4(.5), n2 = n1;
  if (wet) {

    vec3 s = sea(p); n1 = texture(nz, p * .0094 + t * vec2(.0070, .0027)); n2 = texture(nz, p * .0211 + vec2(.3, .7) - t * vec2(.0094, -.0063)); wn.xy = -s.yz + vec2(.11, -.08) * (n1.r - .5) * 1.2 + vec2(.07, .10) * (n2.a - .5) * 1.2;
    vec2 d = vec2((eye.x - g.x) / ${f(LENS.a)}, 1. - (g.y - eye.y) / ${f(LENS.d)}) * .62 + wn.xy * .5; hit = 0; float zz = z, pz = z;
    for (int i = 0; i < 9; i++) { pz = zz; zz -= .10 + .08 * float(i); vec2 r = p + d * (zz - z); h = top(r, e, k); if (h >= zz) { hit = 1; break; } }
    if (hit == 1) { float a = zz, b = pz; for (int i = 0; i < 4; i++) { float m = (a + b) * .5; h = top(p + d * (m - z), e, k); if (h >= m) a = m; else b = m; } zz = a; deep = z - zz; p += d * (zz - z); z = zz; h = top(p, e, k); }
  }
  bool open, w1; vec2 w = was(p, open);
  if (hit == 1 && k >= 0) {
    vec4 A = texelFetch(st, ivec2(k, 0), 0), B = texelFetch(st, ivec2(k, 1), 0), m = texture(he, uv(w)); bool wall = h - z > .24 || e < .02; float along = B.x * U.x + B.y * U.y, sun = shade(vec3(p, z)), lit = 1.;
    if (!wall) {
      float r = (texture(sl, uv(w)).r * 255. - 128.) / 127., gs = .35 * r / max(1. - abs(r), .12); vec4 f1 = texture(nz, w * .043), f2 = texture(nz, w * .019 + .37);

      vec2 T = texture(tr, uv(w)).rg; if (texture(tr, uv(w + U * .3)).r + T.r + texture(tr, uv(w - U * .3)).r > .01) { vec2 a = texture(tr, uv(w + U * .13)).rg, b = texture(tr, uv(w - U * .13)).rg; gs += ((a.g - a.r) - (b.g - b.r)) / .26 * .8; }
      gs += (texture(nz, w * .043 + U * .004).g - f1.g) * .16; float full = gs + along, L = inversesqrt(1. + 1.25 * full * full), nl = (SUN.z - ${f(SH)} * full) * L; nl = nl > .06 ? nl : nl > -.06 ? (nl + .06) * (nl + .06) / .24 : 0.;

      lit = clamp((m.b * 5. - 2. - along * 9.) * .5 + .5, 0., 1.); lit *= lit * (3. - 2. * lit); if (e < 9. && lit > 0.) lit *= past(vec3(p, z + .1), sw[4].y > .5 ? 15. : 7., 11.); if (wet) lit = mix(.42, 1., lit); nl *= lit * sun;
      float side = clamp(1. - .85 * full * L, .45, 1.7), ib = m.a > .56 ? .10 + .40 * f1.g + (m.a - .5) : m.a; vec3 al = mix(snow, icew, min(ib, 1.)); if (m.a > .88) al = mix(al, vec3(.020, .023, .030) * (.4 + 1.6 * f1.g), smoothstep(.90, .98, m.a)); float tk = clamp(T.r * 1.6, 0., 1.); al *= 1. - vec3(.16, .11, .03) * tk;

      float wl = z - (sea(p).x - FREE) - .3 * (f1.r - .5), wv = B.w == 0. ? 0. : smoothstep(.22, -.16, wl + min(B.w * (w.x - A.x), texelFetch(st, ivec2(k, 2), 0).g * (w.x - A.x))); if (wet) wv = max(wv, min(1., deep * 2.)); al *= 1. - vec3(.52, .36, .29) * wv; float jade = B.z > 1.5 ? smoothstep(1.7, .15, e + .8 * (f1.r - .5)) : 0.; al = mix(al, vec3(.36, .76, .70), .62 * jade);
      float sp = 0.; if (!wet) { float gr = texture(nz, w * .115).b; sp = .10 * smoothstep(.80, .97, gr) * lit * sun; }
      c = al * (sunc * nl + (sky * (.62 + .38 * L) * side + bounce * (1. - L))) + sp * sunc;
    } else {
      vec2 d = vec2(1.1, 0.); float gx = edge(texture(he, uv(w + d)).g) - edge(texture(he, uv(w - d)).g), gy = edge(texture(he, uv(w + d.yx)).g) - edge(texture(he, uv(w - d.yx)).g); vec2 n = -vec2(gx, gy) / (length(vec2(gx, gy)) + 1e-4); float loc = z - (A.z + B.x * (w.x - A.x) + B.y * (w.y - A.y)); below = max(h - z, -loc);
      float rough = texture(nz, vec2(dot(w, vec2(n.y, -n.x)) * .012, loc * .055)).g - .5, r2 = texture(nz, w * .02 + loc * .035).g - .5; vec3 N = normalize(vec3(n + .30 * r2, .22 + .16 * rough)); float nl = max(dot(N, SUN), 0.); nl = .68 * smoothstep(0., .5, nl); nl *= (.35 + .65 * past(vec3(p + n * .4, z + .1), 7., 9.)) * sun;
      float lay = texture(nz, vec2((w.x + w.y) * .0031, loc * .086)).g, sn = clamp((.95 + .5 * lay - below) / .35, 0., 1.), low = clamp(1. - (z - (sea(p).x - FREE)) / 1.1, 0., 1.), qq = .50 + .95 * lay; vec3 ic = icew * qq * (1. - vec3(.45, .28, .22) * low), al = mix(ic, snow, sn); float tl = (1. - sn) * (.12 + .30 * lay); c = al * (sunc * nl * .8 + sky * .62) + tl * foot * (B.z > 1.5 ? 1.7 : 1.);
    }
  } else hit = 0;
  if (wet) {

    float pth = deep * 1.25; vec3 a = exp(-pth * vec3(1.25, .50, .52)); if (hit == 1 && below > 0.) a *= 1. - clamp((below - 3.6) / 1.6, 0., 1.);
    c = hit == 1 ? c * a * vec3(1., .82, .80) + ink * (1. - a) + vec3(.05, .10, .10) * foot * a : ink;
    float fr = clamp(.035 + .55 * max(0., -wn.y + .02) + .10 * abs(wn.x), .01, .35); float rip = texture(nz, wp * vec2(.030, .085) + t * vec2(.012, .030)).g + texture(nz, wp * vec2(.06, .21) - t * vec2(.02, .045)).r - 1.; c += fr * sky * (.55 + .9 * (n1.r - .5)) * 1.3 + sky * max(0., rip + .06) * .22 * (hit == 1 ? .4 : 1.); float ws = shade(vec3(wp, wz)) * past(vec3(wp, wz + .1), 5., 11.);

    float ni = 0.; if (hit == 0 || deep > 2.4 || below > .5) { vec4 a = textureLod(nz, wp * .034 + .2, 1.5), b = textureLod(nz, wp * .048 + .4, 1.8); vec2 wq = was(wp, w1); bool cr = !w1 && texelFetch(st, ivec2(which(wq), 1), 0).z > 1.5; ni = w1 || cr ? 0. : clamp((a.r - .55) / .06, 0., 1.) * clamp((abs(b.g - .5) - .012) / .012, 0., 1.); float ff = max(0., textureLod(nz, wp * .05, 1.).b - .58) * 1.8; vec3 s = (sky * vec3(.20, .26, .26) + sunc * vec3(.020, .030, .052) * ws) * (.75 + .5 * b.g) + ff * (sunc * .2 * ws + sky * .5); c = mix(c, s, ni * .86);
      if (sw[4].y > .01 && !w1) { float ge = edge(texture(he, uv(wq)).g), up = max(0., w0.x / 8.5), g1 = texture(nz, wp * .071 + .1).g, g2 = texture(nz, wp * .19).g, br = smoothstep(.50, .62, g1 * .55 + g2 * .5 + .10 * up); br *= smoothstep(-1.9, -.5, ge + .6 * (g1 - .5)); c = mix(c, (sky * .95 + sunc * .20 * ws) * (.62 + .7 * g2), br * .85);
        float wh = smoothstep(.55, 1., up) * sw[4].y / 8.5 * smoothstep(.40, .62, texture(nz, wp * .052 + vec2(.02, -.05) * t).g * .6 + g2 * .45); c = mix(c, sky * 1.2 + sunc * .34 * ws, wh * .9); } }
    float gl = clamp(((n1.r - .5) * .5 + (n2.a - .5) * .7 + (texture(nz, wp * vec2(.05, .12) + t * vec2(-.03, .07)).b - .5) - .20) * 4., 0., 1.) * smoothstep(.55, .72, texture(nz, wp * vec2(.13, .34) + t * vec2(.05, -.09)).b); if (hit == 0 && ni < .1) c += gl * ws * sunc * .24;

    if (hit == 1 && deep < 2.6) { float busy = k < 0 ? .3 : min(texelFetch(st, ivec2(k, 1), 0).z, .4), a = textureLod(nz, wp * .034 + vec2(.03 * sin(t * 1.1 + wp.y * .13), t * .024), 2.).g, b = textureLod(nz, wp * .085 + vec2(-t * .038, t * .018), 2.).g, web = max(0., 1. - abs(a - .5) * 11.) * .5 + max(0., 1. - abs(b - .5) * 6.) * .4, ed = max(0., 1. - abs(deep - .10 - .16 * (a - .5)) / .085) * min(1., .25 + 1.5 * b) * (below < .5 ? 1. : .30 + .5 * (n1.r - .5)), fo = min(ed + busy * .34 * web * max(0., 1. - deep / 1.7) + web * .14 * max(0., 1. - deep / .8), 1.) * (.55 + .45 * ws), s = .06 + .94 * ws; c = mix(c, sunc * vec3(.30, .34, .42) * s + sky * 1.05, fo); }
  }
  c = max(c * .53, 0.); c = clamp((c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14), 0., 1.); c = pow(c, vec3(1. / 2.2)); float l = dot(c, vec3(.3, .59, .11)); c = l + (c - l) * 1.08; c = (c - .5) * 1.06 + .5; o = vec4(clamp(c, 0., 1.), 1.);
}`;

export function openIce({ any = false } = {}) {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 16; const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' }); if (!gl || (!any && noChip(gl))) return null;
  const make = (vs, fs) => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p)); const L = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const u = gl.getActiveUniform(p, i).name; L[u.replace('[0]', '')] = gl.getUniformLocation(p, u); } return { p, L }; };
  const P = { grain: make(FULL, GRAIN), a: make(FULL, LAY_A), b: make(FULL, LAY_B), track: make(TRACK_V, TRACK_F), cast: make(CAST_V, CAST_F), ice: make(FULL, ICE), even: make(FULL, EVEN) };
  const UNIT = { he: 1, sl: 2, id: 3, st: 4, nz: 5, tr: 6, sh: 7, im: 8, pic: 9 }, tex = {}, fbo = {}, G = gl;
  const texture = (n, w, h, F, wrapY, filter, mips = 0) => { const x = (tex[n] = G.createTexture()); G.activeTexture(G.TEXTURE0 + UNIT[n]); G.bindTexture(G.TEXTURE_2D, x); G.texStorage2D(G.TEXTURE_2D, mips || 1, F, w, h); for (const [k, v] of [[G.TEXTURE_WRAP_S, n === 'nz' ? G.REPEAT : G.CLAMP_TO_EDGE], [G.TEXTURE_WRAP_T, wrapY ? G.REPEAT : G.CLAMP_TO_EDGE], [G.TEXTURE_MAG_FILTER, filter], [G.TEXTURE_MIN_FILTER, mips ? G.LINEAR_MIPMAP_LINEAR : filter]]) G.texParameteri(G.TEXTURE_2D, k, v); fbo[n] = [w, h, null]; return x; };
  const into = n => { const q = fbo[n]; if (!q[2]) { q[2] = G.createFramebuffer(); G.bindFramebuffer(G.FRAMEBUFFER, q[2]); G.framebufferTexture2D(G.FRAMEBUFFER, G.COLOR_ATTACHMENT0, G.TEXTURE_2D, tex[n], 0); } else G.bindFramebuffer(G.FRAMEBUFFER, q[2]); G.viewport(0, 0, q[0], q[1]); };
  const bare = G.createVertexArray(), tri = () => { G.bindVertexArray(bare); G.drawArrays(G.TRIANGLE_STRIP, 0, 4); };
  texture('nz', 512, 512, G.RGBA8, true, G.LINEAR, 10); into('nz'); G.useProgram(P.grain.p); tri(); G.activeTexture(G.TEXTURE0 + UNIT.nz); G.generateMipmap(G.TEXTURE_2D);
  texture('sl', MAP.w * 8, TALL * 8, G.R8, true, G.LINEAR); texture('he', MAP.w * 4, TALL * 4, G.RGBA8, true, G.LINEAR); texture('id', MAP.w * 4, TALL * 4, G.R8, true, G.NEAREST); texture('tr', MAP.w * 8, TALL * 8, G.RG8, true, G.LINEAR); texture('sh', SHB.w, SHB.h, G.R8, false, G.LINEAR); texture('st', 256, 3, G.RGBA32F, false, G.NEAREST);
  const sheet = (w, h) => { if (fbo.pic && fbo.pic[0] >= w && fbo.pic[1] >= h && fbo.pic[0] <= w * 1.4 && fbo.pic[1] <= h * 1.4) return; if (tex.pic) { G.deleteTexture(tex.pic); if (fbo.pic[2]) G.deleteFramebuffer(fbo.pic[2]); } texture('pic', w, h, G.RGBA8, false, G.LINEAR); };
  const mesh = (most, sizes) => { const v = G.createVertexArray(), b = G.createBuffer(), n = sizes.reduce((a, c) => a + c, 0); G.bindVertexArray(v); G.bindBuffer(G.ARRAY_BUFFER, b); G.bufferData(G.ARRAY_BUFFER, most * 6 * n * 4, G.DYNAMIC_DRAW); let o = 0; sizes.forEach((s, i) => { G.enableVertexAttribArray(i); G.vertexAttribPointer(i, s, G.FLOAT, false, n * 4, o * 4); o += s; }); G.bindVertexArray(null); return { v, b, d: new Float32Array(most * 6 * n), n: 0, size: n, most }; };
  const TR = mesh(64, [4, 2]), CA = mesh(CASTS, [4, 4]), ST = new Float32Array(256 * 12), laid = Array(MAP.n).fill(null);
  const send = m => { G.bindBuffer(G.ARRAY_BUFFER, m.b); G.bufferSubData(G.ARRAY_BUFFER, 0, m.d, 0, m.n * m.size); G.bindVertexArray(m.v); G.drawArrays(G.TRIANGLES, 0, m.n); m.n = 0; };
  const put = (m, ...v) => { m.d.set(v, m.n++ * m.size); };
  const slotOf = i => ((i % MAP.n) + MAP.n) % MAP.n;
  const lay = (i, im, ids) => {
    const s = slotOf(i); G.disable(G.BLEND); let x = null; const up = pic => { x = G.createTexture(); G.activeTexture(G.TEXTURE0 + UNIT.im); G.bindTexture(G.TEXTURE_2D, x); G.pixelStorei(G.UNPACK_FLIP_Y_WEBGL, false); G.pixelStorei(G.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); G.pixelStorei(G.UNPACK_COLORSPACE_CONVERSION_WEBGL, G.NONE); G.texImage2D(G.TEXTURE_2D, 0, G.R8, G.RED, G.UNSIGNED_BYTE, pic); for (const k of [G.TEXTURE_MIN_FILTER, G.TEXTURE_MAG_FILTER]) G.texParameteri(G.TEXTURE_2D, k, G.NEAREST); for (const k of [G.TEXTURE_WRAP_S, G.TEXTURE_WRAP_T]) G.texParameteri(G.TEXTURE_2D, k, G.CLAMP_TO_EDGE); };
    const go = (p, n, k) => { into(n); const q = fbo[n], h = q[1] / MAP.n; G.viewport(0, s * h, q[0], h); G.useProgram(p.p); G.uniform1i(p.L.im, UNIT.im); G.uniform1i(p.L.skip, s * h - (k || 0)); G.uniform1f(p.L.none, im ? 0 : 1); tri(); };
    if (im) up(im); go(P.a, 'sl'); go(P.b, 'he'); if (x) G.deleteTexture(x); x = null; if (ids) up(ids); go(P.a, 'id', -MAP.pad); if (x) G.deleteTexture(x);
    into('tr'); G.enable(G.SCISSOR_TEST); G.scissor(0, s * MAP.strip * 8, MAP.w * 8, MAP.strip * 8); G.clearColor(0, 0, 0, 0); G.clear(G.COLOR_BUFFER_BIT); G.disable(G.SCISSOR_TEST); laid[s] = im ? i : ~i; G.bindFramebuffer(G.FRAMEBUFFER, null);
  };
  const it = { canvas, gl, fine: 1, gone: 0, lost: () => gl.isContextLost(),
    strips(i0, i1, get) { let n = 0; for (let i = i0; i <= i1; i++) { const s = slotOf(i), q = get(i); if (laid[s] === i || (!q && laid[s] === ~i)) continue; if (q && n && laid[s] !== i - MAP.n && i > i0 + 3) continue; lay(i, q && q[0], q && q[1]); n++; } return n; },
    piece(k, x, y, z, a, b, busy, was, also = 0) { const o = k * 4; ST[2049 + o] = also; ST[o] = x; ST[o + 1] = y; ST[o + 2] = z; ST[1024 + o] = a; ST[1025 + o] = b; ST[1026 + o] = busy; ST[1027 + o] = was; },
    shore(line) { for (let i = 0; i < 256; i++) ST[2048 + i * 4] = line[Math.min(i, line.length - 1)]; },
    track(x0, y0, x1, y1, w, d) { const l = Math.hypot(x1 - x0, y1 - y0) || 1, n = [-(y1 - y0) / l * w * 2, (x1 - x0) / l * w * 2], q = [(x1 - x0) / l * w * 0.4, (y1 - y0) / l * w * 0.4]; if (TR.n > TR.most * 6 - 12) return; const A = [x0 - n[0] - q[0], y0 - n[1] - q[1], -2, d], B = [x0 + n[0] - q[0], y0 + n[1] - q[1], 2, d], C = [x1 - n[0] + q[0], y1 - n[1] + q[1], -2, d], D = [x1 + n[0] + q[0], y1 + n[1] + q[1], 2, d]; for (const v of [A, B, C, B, D, C]) put(TR, ...v, 0, 0); },
    wipe() { into('tr'); G.clearColor(0, 0, 0, 0); G.clear(G.COLOR_BUFFER_BIT); G.bindFramebuffer(G.FRAMEBUFFER, null); TR.n = 0; },
    cast(x0, y0, z0, x1, y1, z1, r, at = 0) {
      if (CA.n > CA.most * 6 - 6) return; const fx = FALL[0], fy = FALL[1], a = [x0 + fx * z0, y0 + fy * z0], b = [x1 + fx * z1, y1 + fy * z1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1e-3, ux = l > 0.01 ? dx / l : 1, uy = l > 0.01 ? dy / l : 0, soft = z => 0.22 + 0.05 * Math.max(0, z - at) / S[2] * 0.9;
      const s0 = soft(z0), s1 = soft(z1), end = (p, s, k) => [-1, 1].map(c => { const w = r + s / 2; return [p[0] + ux * k * (r + s) - uy * c * (w + s / 2), p[1] + uy * k * (r + s) + ux * c * (w + s / 2), 0, 0, c * (w + s / 2) / s, k * ((l / 2 + r + s) / s), r / s, (l / 2 + r) / s]; });
      const [A, B] = end(a, s0, -1), [C, D] = end(b, s1, 1); for (const v of [A, B, C, B, D, C]) put(CA, ...v);
    },
    cloth(x0, x1, y, z0, z1, at = 0) { if (CA.n > CA.most * 6 - 6) return; const fx = FALL[0], fy = FALL[1], s = 0.22 + 0.045 * Math.max(0, (z0 + z1) / 2 - at) / S[2], hx = (x1 - x0) / 2, hz = (z1 - z0) / 2, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, X = hx + s / 2, Z = hz + s / 2 / Math.abs(fy), p = (i, j) => [mx + i * X + fx * (mz + j * Z), y + fy * (mz + j * Z), 0, 0, i * X / s, j * Z * Math.abs(fy) / s, hx / s, hz * Math.abs(fy) / s]; const A = p(-1, -1), B = p(1, -1), C = p(-1, 1), D = p(1, 1); for (const v of [A, B, C, B, D, C]) put(CA, ...v); },
    pass() { CA.n = 0; this.press(); },
    press() { if (TR.n) { into('tr'); G.enable(G.BLEND); G.blendEquation(G.MAX); G.blendFunc(G.ONE, G.ONE); G.useProgram(P.track.p); const n = TR.n, y = TR.d[1] - MAP.y0, u = Math.floor(y / TALL) * TALL; G.uniform1f(P.track.L.up, u); send(TR); if (y - u > TALL - 12) { G.uniform1f(P.track.L.up, u + TALL); G.bindVertexArray(TR.v); G.drawArrays(G.TRIANGLES, 0, n); } G.blendEquation(G.FUNC_ADD); } G.bindFramebuffer(G.FRAMEBUFFER, null); G.disable(G.BLEND); },
    draw(box, eye, f0, t, hi, sw, sbox) {
      const F = f0 * this.fine, w = Math.max(2, Math.ceil(box[2] * F)), h = Math.max(2, Math.ceil(box[3] * F)); if (canvas.width < w || canvas.width > w * 1.4) canvas.width = w; if (canvas.height < h || canvas.height > h * 1.4) canvas.height = h;
      this.press();
      into('sh'); G.clearColor(0, 0, 0, 0); G.clear(G.COLOR_BUFFER_BIT); if (CA.n) { G.enable(G.BLEND); G.blendFunc(G.ONE_MINUS_DST_COLOR, G.ONE); G.useProgram(P.cast.p); G.uniform4f(P.cast.L.sbox, ...sbox); send(CA); } G.disable(G.BLEND);
      G.activeTexture(G.TEXTURE0 + UNIT.st); G.pixelStorei(G.UNPACK_ALIGNMENT, 4); G.texSubImage2D(G.TEXTURE_2D, 0, 0, 0, 256, 3, G.RGBA, G.FLOAT, ST);
      sheet(w, h); into('pic'); G.viewport(0, 0, w, h); const p = P.ice, L = p.L; G.useProgram(p.p); for (const n of Object.keys(UNIT)) if (L[n]) G.uniform1i(L[n], UNIT[n]);
      G.uniform4f(L.box, box[0], box[1] + box[3], box[2], -box[3]); G.uniform4f(L.sbox, ...sbox); G.uniform2f(L.eye, ...eye); G.uniform1f(L.t, t % 1000); G.uniform1f(L.hi, hi); G.uniform1f(L.gone, this.gone); G.uniform4fv(L.sw, sw); G.uniform2f(L.swy, box[1] - 12, 8 / (box[3] + 24)); tri();
      G.bindFramebuffer(G.FRAMEBUFFER, null); G.viewport(0, canvas.height - h, w, h); G.useProgram(P.even.p); G.uniform1i(P.even.L.pic, UNIT.pic); G.uniform4f(P.even.L.one, 1 / fbo.pic[0], 1 / fbo.pic[1], w / fbo.pic[0], h / fbo.pic[1]); tri(); G.bindVertexArray(null); G.activeTexture(G.TEXTURE0);
      this.from = [0, 0, w, h]; return this;
    } };
  return it;
}
export const ICED = { it: null, off: false, any: false, skip: false, lost: 0, late: null, why: '' };
resting(() => { const it = ICED.it; ICED.it = null; return it && it.gl; });
export function ice() {
  if (typeof document === 'undefined' || ICED.off) return null; if (ICED.it && ICED.it.lost()) { ICED.it = null; if (ICED.lost++ > 2) ICED.off = true; }
  if (!ICED.it && !ICED.off) try { ICED.it = openIce({ any: ICED.any }); if (!ICED.it) ICED.off = true; else ICED.late = lateness({ least: 40 }); } catch (e) { ICED.it = null; ICED.off = true; ICED.why = String((e && e.message) || e); }
  return ICED.it;
}
export const keepUp = now => { const r = ICED.it; if (r && ICED.late && ICED.late(now) && r.fine > 0.55) r.fine -= 0.12; };
