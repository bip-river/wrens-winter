import { lateness, noChip } from './slalomheadshow.js';
import { DEEP, SHAPES, ROWS, W, X0, fbm, noise, dice } from './slalommeltice.js';
import { STEP, heightAt } from './slalommeltlens.js';
import { resting } from './slalomrest.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const SUN = [2.05, 1.05];

const LIGHT = [[-64, 2.50, 2.16, 1.72, .36, .52, .82], [700, 2.65, 2.20, 1.50, .35, .50, .80], [1230, 2.80, 2.12, 1.08, .34, .48, .74], [1750, 2.82, 2.04, .94, .33, .47, .73], [2300, 2.82, 1.94, .82, .33, .47, .74], [2800, 2.74, 1.80, .76, .33, .46, .76], [3200, 2.40, 1.52, .68, .33, .44, .78]];
const under = L => [0, 1, 2].map(i => ((L[i] * 0.4 + L[i + 3]) / (LIGHT[0][i + 1] * 0.4 + LIGHT[0][i + 4])) ** 0.8);
export const lightAt = y => { let i = 1; while (i < LIGHT.length - 1 && y > LIGHT[i][0]) i++; const a = LIGHT[i - 1], b = LIGHT[i], t = clamp((y - a[0]) / (b[0] - a[0]), 0, 1), L = a.map((v, j) => lerp(v, b[j], t)).slice(1); return [L.slice(0, 3), L.slice(3), under(L)]; };

const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DArray; precision highp sampler2DShadow;
const float DEEP = ${DEEP.toFixed(2)}; const vec2 SUN = vec2(${SUN.join(',')}); const vec3 L = normalize(vec3(-SUN, 1.)), V = vec3(0., .70711, .70711);
`;
const NOISE = `
float hs(vec2 i, vec2 p, float s){ i = mod(i, p); vec3 q = fract(vec3(i.xyx) * vec3(.1031, .1030, .0973) + s * .137); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 x, vec2 p, float s){ vec2 i = floor(x), f = x - i; f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(hs(i, p, s), hs(i + vec2(1, 0), p, s), f.x), mix(hs(i + vec2(0, 1), p, s), hs(i + 1., p, s), f.x), f.y); }
float fb(vec2 x, vec2 p, float s, int n){ float v = 0., a = .5, m = 0.; for (int k = 0; k < n; k++) { v += a * vn(x, p, s + float(k)); m += a; a *= .5; x *= 2.; p *= 2.; } return v / m; }
vec3 cell(vec2 x, vec2 p, float s){ vec2 i = floor(x), f = x - i; float a = 9., b = 9., id = 0.; for (int v = -1; v <= 1; v++) for (int u = -1; u <= 1; u++) { vec2 g = vec2(u, v), o = vec2(hs(i + g, p, s), hs(i + g, p, s + 5.)); float d = length(g + .08 + .84 * o - f); if (d < a) { b = a; a = d; id = hs(i + g, p, s + 9.); } else if (d < b) b = d; } return vec3(a, b, id); }
`;
const FULL = `in vec2 p; out vec2 uv; void main(){ uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
const MAKE_RIP = `in vec2 uv; out vec4 o;
void wave(float f, float from, float to, out vec2 n, out float am, out float ph){ float q = fract(f * .7548777), k = mix(from, to, q * q), a = .80 + 1.25 * (fract(f * .5698403) - .5) * (1. + 1.4 * step(.84, fract(f * .317))); n = floor(k * vec2(cos(a), sin(a)) + .5); float l = max(1., length(n)); am = pow(l, -1.9) * (.45 + .9 * fract(f * 7.31)); ph = 6.2832 * fract(f * 3.77); }
void main(){ vec2 g = vec2(0.), n; float h = 0., am, ph; for (int i = 0; i < 64; i++) { wave(float(i) + 1., 2., 30., n, am, ph); float a = 6.2832 * dot(n, uv) + ph; h += am * sin(a); g += am * n * cos(a); }

  vec2 s = uv; mat2 J; for (int k = 0; k < 6; k++) { vec2 e = vec2(0.); J = mat2(1.); for (int i = 0; i < 26; i++) { wave(float(i) + 101., 2., 9., n, am, ph); n = vec2(n.x * (i % 2 == 0 ? 1. : -1.), n.y); float a = 6.2832 * dot(n, s) + ph; vec2 m = n * am * .0105; e += m * cos(a); float c = 6.2832 * sin(a); J += mat2(m * n.x * c, m * n.y * c); } s = mix(s, uv + e, k == 0 ? 1. : .7); }
  o = vec4(.5 + g * .19, .5 + h * .55, clamp(.22 / max(.06, abs(determinant(J))), 0., 1.)); }`;
const MAKE_ICE = `${NOISE} in vec2 uv; out vec4 o;
float hill(vec2 x){ vec2 w = x + .05 * vec2(fb(x * 5., vec2(5.), 21., 4), fb(x * 5., vec2(5.), 25., 4)); float h = .95 * fb(w * 4., vec2(4.), 1., 6), r = smoothstep(.40, .66, fb(x * 3., vec2(3.), 81., 3)); vec3 c = cell(w * 17., vec2(17.), 3.); h += (.05 + .13 * r) * smoothstep(.0, .5, c.y - c.x) * (.4 + .6 * c.z); h += (.05 + .09 * r) * fb(w * vec2(22., 34.), vec2(22., 34.), 7., 4); h += .03 * fb(x * 90., vec2(90.), 11., 2);
  vec3 d = cell(x * 19., vec2(19.), 31.); h -= .16 * smoothstep(.20, .07, d.x) * step(.90, d.z) * step(.5, fb(x * 3., vec2(3.), 91., 2)); return h; }
void main(){ float e = 1. / 1024.; float h = hill(uv), hx = hill(uv + vec2(e, 0.)) - h, hy = hill(uv + vec2(0., e)) - h; vec2 w = uv + .06 * vec2(fb(uv * 4., vec2(4.), 41., 4), fb(uv * 4., vec2(4.), 45., 4));
  vec3 c = cell(w * vec2(3., 3.), vec2(3.), 51.), c2 = cell(w * vec2(7., 7.), vec2(7.), 57.); float k = max(smoothstep(.030, .0, c.y - c.x) * smoothstep(.42, .62, fb(uv * 5., vec2(5.), 61., 3)), .5 * smoothstep(.030, .0, c2.y - c2.x) * smoothstep(.55, .72, fb(uv * 6., vec2(6.), 65., 3)));
  float s = smoothstep(.34, .64, .62 * fb(w * 3., vec2(3.), 71., 7) + .38 * fb(w * vec2(5., 19.), vec2(5., 19.), 75., 4)); vec3 d = cell(uv * 19., vec2(19.), 31.); float pit = smoothstep(.17, .06, d.x) * step(.90, d.z) * step(.5, fb(uv * 3., vec2(3.), 91., 2));
  o = vec4(.5 + vec2(hx, hy) / e * .012, s, max(k, pit)); }`;
const BED = [`uniform vec4 box, at, cut; in vec2 p; out vec2 uv; void main(){ vec2 q = p * .5 + .5; uv = cut.xy + q * cut.zw; vec2 w = at.xy + q * at.zw; gl_Position = vec4((w.x - box.x) / box.z * 2. - 1., 1. - (w.y - box.y) / box.w * 2., 0., 1.); }`,
  `uniform sampler2D im; in vec2 uv; out vec4 o; void main(){ o = vec4(textureLod(im, uv, .7).rgb, 1.); }`];
const LENS_ = `uniform vec4 eye; vec3 seen(vec2 p, float h){ float m = (eye.z - h) / eye.z; return vec3(eye.xy + (p - eye.xy - vec2(0., h)) / m, m); }
`;
const LAND_VS = `${LENS_} uniform vec4 box, org, cut; in vec3 p; out vec2 at, hill; out float high; void main(){ vec3 q = seen(p.xy, p.z); at = cut.xy + (p.xy - org.xy) * org.zw * cut.zw; hill = p.xy; high = p.z; gl_Position = vec4(((q.x - box.x) / box.z * 2. - 1.) * q.z, (1. - (q.y - box.y) / box.w * 2.) * q.z, -p.z * .02 * q.z, q.z); }`;
const LAND_FS = `uniform sampler2D im, ice; uniform int part; uniform float px, t, low; uniform vec4 eye; in vec2 at, hill; in float high; out vec4 o;
float hash(vec2 p){ uvec2 q = uvec2(ivec2(floor(p)) + 32768) * uvec2(1597334677u, 3812015801u); uint n = (q.x ^ q.y) * 1597334677u; n ^= n >> 15; n *= 2246822519u; n ^= n >> 13; return float(n >> 8) / 16777216.; }
void main(){
  vec4 c = texture(im, vec2(at.x, max(at.y, low))); if (part == 0) { o = vec4(c.rgb, 1.); return; }

  vec4 f = texture(ice, hill / 4.7), e = texture(ice, hill / 1.9 + .3); float lum = dot(c.rgb, vec3(.3, .59, .11)) / max(c.a, .01), lit = smoothstep(.62, .86, lum); c.rgb *= 1. + (.16 * dot(f.rg - .5, vec2(-.89, -.46)) + .12 * dot(e.rg - .5, vec2(-.89, -.46))) * smoothstep(.35, .7, lum);
  vec2 g = floor(hill * 1.6), d = fract(hill * 1.6) - .5; float r = hash(g); if (r > .985 && lit > .3) { float r2 = hash(g + 517.), tw = pow(max(0., sin(6.283 * r2 + (hill.y - eye.y) * (.10 + .12 * r) + eye.y * .035)), 20.); vec2 z = (d - .5 * (vec2(r2, fract(r2 * 71.)) - .5)) / px / 1.6; c.rgb += tw * exp(-dot(z, z) * .5) * lit * c.a * vec3(.85, .80, .72); }
  o = c;
}`;
const ICE_VS = `uniform vec4 box; uniform int from; in vec3 p, n; in vec2 rim; in vec4 i0, i1, i2; out vec3 w, N; out vec2 q; out vec2 r; flat out vec2 rot; flat out vec4 own; out float up;
void main(){ float c = cos(i0.w), s = sin(i0.w); vec2 a = p.xy * i1.z; vec2 b = vec2(a.x * c - a.y * s, a.x * s + a.y * c); up = p.z; float z = p.z + i0.z + dot(i1.xy, b); w = vec3(i0.xy + b, z - DEEP); N = normalize(vec3(n.x * c - n.y * s, n.x * s + n.y * c, n.z) - vec3(i1.xy, 0.) * step(.4, n.z)); q = a; r = rim; rot = vec2(c, s); own = vec4(i1.w, i2.xyz);
  vec2 at = from == 0 ? vec2(w.x, w.y - w.z) : w.xy + SUN * w.z; gl_Position = vec4((at.x - box.x) / box.z * 2. - 1., 1. - (at.y - box.y) / box.w * 2., -w.z * (from == 0 ? .02 : .04) + (from == 0 ? .00012 * i2.y : 0.), 1.); }`;
const NOTHING = `out vec4 o; void main(){ o = vec4(1.); }`;
const SHADOW = `uniform sampler2DShadow dark; uniform vec4 dbox;
float lit1(vec3 w, float soft){ vec2 s = w.xy + SUN * w.z; vec2 u = vec2((s.x - dbox.x) / dbox.z, 1. - (s.y - dbox.y) / dbox.w); float z = -w.z * .02 + .5 - .004, v = 0.; vec2 e = soft / dbox.zw; v += texture(dark, vec3(u + e * vec2(-.7, -.3), z)) + texture(dark, vec3(u + e * vec2(.3, -.7), z)) + texture(dark, vec3(u + e * vec2(.7, .3), z)) + texture(dark, vec3(u + e * vec2(-.3, .7), z)); return v * .25; }
`;
const DAY = `uniform vec3 sunA, sunB, skyA, skyB, undA, undB; uniform vec4 box; float down_(float y){ return clamp((y - box.y) / box.w, 0., 1.); }
vec3 out_(vec3 c){ c = max(c, 0.); c = c * (1. + c * .12) / (1. + c * .42); return pow(clamp(c, 0., 1.), vec3(1. / 2.2)); }
`;
const SHORE = `uniform sampler2D lay; vec4 layAt(vec2 w){ return texture(lay, vec2((w.x - ${X0.toFixed(1)}) / ${W.toFixed(1)}, w.y / ${ROWS.toFixed(1)})); }
`;
const SKY = `vec3 sky(vec3 r){ float e = clamp(r.z, 0., 1.); vec3 c = mix(vec3(.62, .76, .90), vec3(.13, .30, .66), pow(e, .55)); float s = max(dot(normalize(r.xy + 1e-4), normalize(L.xy)), 0.); c += vec3(1.1, .72, .38) * pow(s, 5.) * exp(-e * 3.2); return c; }
`;
const ICE_FS = `${SHADOW}${DAY}${SHORE}${SKY} uniform sampler2D ice, rip; uniform float t; uniform int foot; in vec3 w, N; in vec2 q, r; in float up; flat in vec2 rot; flat in vec4 own; out vec4 o;
vec2 rotb(vec2 v, vec2 r){ return vec2(v.x * r.x + v.y * r.y, -v.x * r.y + v.y * r.x); }
void main(){

  vec2 ro = rot, qi = q; if (own.z >= 0.) { float th = own.z * 2.4 + .7; ro = vec2(cos(th), sin(th)); qi = rotb(q, ro) * (.78 + .5 * fract(own.z * .37)); }
  if (foot == 0 && up < -.02) discard; vec2 sd = vec2(own.x * 37.7, own.x * 91.3); vec4 a = texture(ice, qi / 44. + sd), b = texture(ice, qi / 15. + sd.yx + .37), c = texture(ice, qi / 5.3 + sd * 1.7);
  float blue = own.y, top = smoothstep(.35, .75, N.z);
  if (foot == 1) {
    float d = clamp(-up / 6., 0., 1.), k = r.y; vec3 g = mix(vec3(.56, .93, .97), vec3(.13, .66, .90), smoothstep(.0, .5, d + .20 * (b.b - .5))); g = mix(g, vec3(.04, .36, .72), smoothstep(.30, .9, d)); g *= .82 + .22 * clamp(dot(N, normalize(vec3(-.6, -.35, .7))), 0., 1.) + .16 * (c.b - .5); float al = (1. - smoothstep(.22, 1., d)) * k; g = pow(g, vec3(2.2)) * mix(undA, undB, down_(w.y - w.z)); o = vec4(pow(g, vec3(1. / 2.2)) * al, al); return; }

  vec2 g = ((a.rg - .5) * 1.3 + (b.rg - .5) * .60 + (c.rg - .5) * .30) * 1.15; g = vec2(g.x * ro.x - g.y * ro.y, g.x * ro.y + g.y * ro.x);
  float edge = r.x, worn = smoothstep(2.2, .1, edge); vec3 n = normalize(vec3(N.xy - g * mix(.55, 1., top), N.z)); if (top < .5) n = normalize(N + vec3((b.rg - .5) * 2.4, (c.b - .5) * .9));
  float sun = max(dot(n, L), 0.), sh = lit1(w + vec3(0., 0., .05), .5) , bank = smoothstep(-.35, .35, layAt(w.xy + SUN * w.z).z); if (w.z > -.3) bank = 1.; sh *= bank;
  float snow = a.b * .62 + b.b * .38, crack = max(a.a * .8, b.a * .5) * top; snow = clamp(smoothstep(.12, .80, snow) * 1.15 - blue * 1.05 - .35 * worn, 0., 1.);
  vec3 al = mix(vec3(.40, .66, .80), vec3(.92, .945, .955), snow); al = mix(al, vec3(.13, .43, .66), crack * .55); al = mix(al, vec3(.20, .55, .74), blue * .62 * (1. - .7 * snow)); al = mix(al, vec3(.62, .86, .94), .45 * worn * top); al *= .93 + .14 * c.b;
  float ao = mix(.55, 1., smoothstep(-.4, 1.8, up)) * (1. - .10 * crack);
  float dn = down_(w.y - w.z); vec3 sunC = mix(sunA, sunB, dn), skyC = mix(skyA, skyB, dn), und = mix(undA, undB, dn); vec3 col = al * (sunC * sun * sh + skyC * (.55 + .45 * n.z) * ao);

  vec3 hv = normalize(L + V); col += sunC * .6 * pow(max(dot(n, hv), 0.), 60.) * (1. - snow) * sh * top * .5;

  float deepIn = (1. - top), tall = clamp(up / 2.6, 0., 1.); vec3 body = mix(vec3(.045, .34, .60), vec3(.34, .76, .90), clamp(tall * .9 + .7 * (b.b - .5) + .3 * (c.b - .5), 0., 1.)); body = mix(body, vec3(.01, .22, .52), blue * .5);
  vec2 along_ = vec2(dot(q, vec2(-N.y, N.x)), up); float lines = texture(ice, vec2(along_.x / 9. + own.x, along_.y * .035)).b, chips = texture(ice, along_ / 8. + own.x * 3.).b; body *= .70 + .55 * lines; body = mix(body, vec3(.74, .88, .94), smoothstep(.56, .82, chips) * .55 * smoothstep(.25, .7, tall));
  vec3 side = body * (skyC * (.60 + .35 * n.z) * ao + sunC * sun * sh * .85 + vec3(.05, .20, .30) * (.35 + .65 * bank)); side *= mix(vec3(.42, .60, .74), vec3(1.), smoothstep(.10, .60, up)); col = mix(col, side, deepIn);
  col += vec3(.01, .06, .09) * worn * top * (.3 + .7 * sh);

  float gz = c.a * 0. + fract(sin(dot(floor(q * 5.) + own.x * 91., vec2(12.99, 78.23))) * 43758.5); if (gz > .985 && top > .5) { vec2 f = fract(q * 5.) - .5; float tw = pow(max(0., sin(t * 2.2 + gz * 9000.)), 14.); col += vec3(1.6, 1.4, 1.1) * tw * smoothstep(.22, .0, length(f)) * sh; }
  if (w.z < -DEEP - .6) { if (layAt(vec2(w.x, w.y - w.z - DEEP)).w < 0.) discard; float d = clamp(-(w.z + DEEP) / 34., 0., 1.); col = mix(col * mix(vec3(.66, .88, 1.), vec3(.07, .30, .56), smoothstep(0., .36, d)), vec3(.004, .030, .095), smoothstep(.10, .80, d)); }
  o = vec4(out_(col), 1.);
}`;
const WATER_VS = `uniform vec4 box; in vec2 p; out vec2 at; void main(){ vec2 q = p * .5 + .5; at = box.xy + q * box.zw; gl_Position = vec4(p.x, -p.y, .999, 1.); }`;
const WATER_FS = `${SHADOW}${DAY}${SHORE}${SKY} uniform sampler2D under, rip, ice, wav; uniform vec4 ubox, eye; uniform float t, px; uniform vec3 glow; uniform vec4 pitA, pitB, pitC; in vec2 at; out vec4 o;
float pit(vec2 w, vec4 p){ return p.z > 0. ? 1. - length((w - p.xy) / p.zw) : -1.; }
vec2 wv(vec2 w){ return texture(wav, vec2((w.x - ${X0.toFixed(1)}) / ${W.toFixed(1)}, w.y / ${ROWS.toFixed(1)})).rg; }
vec2 T(sampler2D s, vec2 u){ return texture(s, u).rg - .5; }
const mat2 R1 = mat2(.8, .6, -.6, .8), R2 = mat2(.6, -.8, .8, .6);
float LACE(vec2 u){ return texture(rip, u / 9.7).a * .55 + texture(rip, u * R1 / 4.6 + .3).a * .45; }
void main(){
  vec2 w = vec2(at.x, at.y - DEEP); vec4 l = layAt(w); float in_ = smoothstep(-.7 * px, .7 * px, l.z - .02 + .12 * (texture(ice, w / 6.).b - .5)); in_ *= smoothstep(.12, -.12, l.w); if (in_ <= 0.) { o = vec4(0.); return; }
  vec2 v = l.xy * mix(1., .25, smoothstep(-5.8, -3., l.w)); float sp = length(l.xy), run = smoothstep(2., 22., sp), sh1 = smoothstep(0., 4., l.z), gust = smoothstep(.36, .66, texture(ice, (w + vec2(5., 2.) * t) / 190.).b * .7 + .3 * texture(rip, (w + vec2(7., 3.) * t) / 120.).b);

  float calm = mix(.34, 1., run), push_ = mix(.40, 1.1, gust) * mix(.35, 1., sh1) * calm; vec2 g = (T(rip, (w - vec2(2.6, 1.9) * t) / 52.) * .50 + T(rip, (w * R1 - vec2(2.2, .5) * t) / 31.) * .42) * push_, f = (T(rip, (w * R1 - vec2(1.7, .4) * t) / 13.) * .62 + T(rip, (w * R2 - vec2(1.0, 1.2) * t) / 5.7) * .46) * push_;
  if (run > 0.) { float a = fract(t / 1.3), b = fract(t / 1.3 + .5), m = abs(1. - 2. * a); vec2 wa = w - v * (a - .5) * 1.3, wb = w - v * (b - .5) * 1.3; g = g * .5 + mix(T(rip, wa / 27.), T(rip, wb / 27. + .41), m) * .75 * run; f = f * .5 + mix(T(rip, wa * R1 / 10. + .3), T(rip, wb * R1 / 10. + .7), m) * .55 * run * (.6 + .8 * (1. - smoothstep(0., 7., l.z))); }
  vec2 q0 = wv(w), rg_ = vec2(wv(w + vec2(.9, 0.)).r - wv(w - vec2(.9, 0.)).r, wv(w + vec2(0., .9)).r - wv(w - vec2(0., .9)).r) / 1.8; g += rg_ * .9; vec2 low = g; g += f;
  vec3 n = normalize(vec3(-g, 1.));

  vec2 off = (low + f * .22) * vec2(4.0, 3.0) * (.2 + .8 * sh1), s0 = at + off;

  float down1 = 22. * smoothstep(1., 24., l.z) * smoothstep(20., 6., sp), soft = 2.4 * smoothstep(45., 130., eye.y - at.y) * smoothstep(3., 18., down1); vec2 par = (at - eye.xy) * down1 / eye.z, uv = (s0 - ubox.xy) / ubox.zw, u1 = (s0 + par - ubox.xy) / ubox.zw; uv.y = 1. - uv.y; u1.y = 1. - u1.y; vec4 un = textureLod(under, uv, 0.), ub = textureLod(under, u1, soft); vec3 c = pow(mix(un.rgb, ub.rgb, min(un.a, ub.a)), vec3(2.2)); float shallow = smoothstep(.10, .62, c.g);
  vec2 wo = w + off * 1.5 + par; float ca = texture(rip, (wo - vec2(1.3, .9) * t) / 27.).a, cb = texture(rip, (wo * R1 + vec2(.8, -.9) * t) / 33.).a, web = min(ca, cb) * 1.5 + ca * cb * 1.4;
  vec3 und = mix(undA, undB, down_(at.y)); float bank = smoothstep(-.4, .4, layAt(w - SUN * DEEP).z), sh = lit1(vec3(w, -DEEP), .7) * bank, dk = lit1(vec3(w, -DEEP - 3.), 1.8); c *= mix(vec3(.45, .58, .74), vec3(1.), min(1., .3 + .7 * dk) * mix(.46, 1., sh)); c *= mix(1., .80 + .62 * web, mix(.22, .85, shallow) * dk * mix(1., .45, run));

  float pool_ = max(pit(w, pitA), max(pit(w, pitB), pit(w, pitC))); if (pool_ > -.4) { vec2 wf = w + (at - eye.xy) * 3. / eye.z + off * .5; float fl = texture(ice, wf / 9.).b * .6 + texture(ice, wf / 3.7).b * .4; c = mix(vec3(.17, .60, .74), vec3(.035, .36, .60), smoothstep(-.05, .75, pool_)) * (.72 + .52 * fl) * und * mix(vec3(.52, .66, .80), vec3(1.), sh) * (.84 + .5 * web); }

  float fr = .028 + .97 * pow(1. - max(dot(n, V), 0.), 4.6), side = dot(g, vec2(.89, .46)); vec3 rf = reflect(-V, n); rf.z = abs(rf.z); c *= 1. + clamp(side * 1.15, -.32, .5) * mix(.5, 1., sh); c = mix(c, sky(rf) * und, clamp(fr, 0., .8) * mix(.6, 1., sh) * calm);
  vec2 gs = g / mix(1., calm, .6) * .8 + T(rip, (w * R2 - vec2(2., 3.) * t) / 3.3) * .34 + T(rip, (w * R1 + vec2(1., -1.6) * t) / 1.5) * .30 - vec2(.33, -.11); float spark = exp(-dot(gs, gs) / .0009) * (.12 + 1.3 * gust); c += glow * spark * 2.6 * sh;

  float fo = min(q0.g, mix(.80, .46, run)); if (fo > .02) { vec2 wa = w, wb = w; float m = 0.; if (run > 0.) { float a = fract(t / 1.6), b = fract(t / 1.6 + .5); m = abs(1. - 2. * a); wa = w - v * (a - .5) * 1.6; wb = w - v * (b - .5) * 1.6; } float nn = mix(LACE(wa), LACE(wb), m), k = smoothstep(.46 - fo * .50, .76 - fo * .70, nn * (.65 + .5 * texture(rip, wa / 21.).b)); c = mix(c, mix(vec3(.94, .98, 1.), vec3(.60, .82, .92), run) * mix(vec3(.46, .66, .80), vec3(1.04), sh) * (.80 + .34 * smoothstep(.15, .6, nn)) * und, clamp(k * 1.05, 0., .90) * smoothstep(.02, .12, fo)); }

  c *= mix(1., .80, smoothstep(.55, .0, l.z)); o = vec4(pow(clamp(c, 0., 1.), vec3(1. / 2.2)) * in_, in_);
}`;

const RUN_VS = `${LENS_} uniform vec4 box; in vec3 p; in vec4 i0; in vec3 n; in float rim; out vec3 w; out vec4 a; out vec3 k; void main(){ w = p; a = i0; k = n; float h = max(p.z, -2.); vec2 q = seen(p.xy, h + rim).xy - vec2(0., p.z - h); gl_Position = vec4((q.x - box.x) / box.z * 2. - 1., 1. - (q.y - box.y) / box.w * 2., n.z < .49 ? -.95 : -p.z * .02 - .001, 1.); }`;
const RUN_FS = `${DAY}${SKY} uniform sampler2D rip, ice; uniform float t; uniform vec3 glow; in vec3 w; in vec4 a; in vec3 k; out vec4 o; vec2 T(vec2 u){ return texture(rip, u).rg - .5; }
void main(){
  float al = length(k.xy); vec2 dir = k.xy / max(al, 1e-3), nor = vec2(-dir.y, dir.x); float s = a.x, d = a.y, hw = max(a.z, .2), x = clamp(abs(d) / hw, 0., 1.), f = k.z, v = 12.; vec3 und = mix(undA, undB, down_(w.y - w.z));
  vec2 u1 = vec2(s * .55 - v * t * .55, d + .35 * sin(s * .4)), u2 = vec2(s * .8 - v * t * .74, d * 1.3 - 4.); vec2 g = (T(u1 / 9.) + T(u2 / 4.3) * .7) * .42; g = dir * g.x + nor * g.y;

  float bed = texture(ice, (vec2(s, d) + g * 1.4) / 17. + .3).b, much = smoothstep(.55, 1.45, hw), deep = (1. - x * x * x) * much; vec3 c = mix(vec3(.36, .74, .84), vec3(.045, .42, .74), .25 * much + .75 * deep); c *= .88 + .24 * bed;

  float bank = smoothstep(-.12, .30, hw + d * sign(dot(SUN, nor)) - .8 * a.w * abs(dot(SUN, nor))); c *= mix(vec3(.50, .66, .82), vec3(1.10), bank); c *= 1. + clamp(dot(g, vec2(.89, .46)) * 1.3, -.2, .4); c *= und;
  vec2 gs = g * 1.6 - vec2(.27, -.09); c += glow * exp(-dot(gs, gs) / .0011) * bank * 1.1;
  float nz = texture(ice, vec2(s * .20 - v * t * .20, d * 1.3) / 3.4).b * .6 + texture(ice, vec2(s * .34 - v * t * .34, d * 2.1 + 7.) / 2.3).b * .4, white = smoothstep(.93 - .62 * f, 1.25 - .48 * f, nz + .12 * smoothstep(.6, 1., x)); c = mix(c, mix(vec3(.40, .66, .84), vec3(.94, 1., 1.03), mix(smoothstep(.6, 1., f), 1., bank)) * mix(und, vec3(1.), .35), clamp(white, 0., .92)); float fall = smoothstep(.62, 1., f), th = texture(ice, vec2(s * .14 - t * 1.7, d * 1.7 + 3.) / 3.1).b * .6 + .4 * texture(ice, vec2(s * .2 - t * 2.4, d * 3.9 + 1.) / 3.1).b; al *= mix(1., smoothstep(1.02, .62, x + .9 * (nz - .5)) * smoothstep(.20, .50, th + .16), fall);

  al *= smoothstep(.40, .78, hw + .25 * (bed - .5)); o = vec4(pow(clamp(c, 0., 1.), vec3(1. / 2.2)) * al, al);
}`;
const FALL_FS = `${DAY}${SHORE} uniform sampler2D ice; uniform float t; in vec3 w; in vec4 a; in vec3 k; out vec4 o;
void main(){
  if (layAt(vec2(w.x, w.y - w.z - DEEP)).w < .05) discard; float e = a.y, deep = -w.z - DEEP; vec2 u = vec2(a.x, e - t); float n = texture(ice, vec2(a.x / 5.1, (e - t) * .42)).b * .5 + texture(ice, vec2(a.x / 3.7 + .3, (e - t) * .75 + .2)).b * .5, m = texture(ice, vec2(a.x / 13. + .6, (e - t) * .21)).b;
  float thick = mix(1.25, .18, smoothstep(0., 1.05, e)) + .5 * (m - .5), al = mix(.80 - .74 * smoothstep(.1, 1., e), 1., smoothstep(1. - thick, 1.45 - thick, n + .12)) * smoothstep(0., .05, e + .02) * (1. - smoothstep(14., 40., deep)) * smoothstep(.12, .80, k.z + .26 * (n - .5)); vec3 und = mix(undA, undB, down_(w.y - w.z));
  vec3 c = mix(vec3(.08, .48, .82), vec3(.66, .84, .97), smoothstep(.0, .32, e) * (.42 + .56 * n)); c = mix(c, vec3(.02, .13, .34), smoothstep(3., 34., deep)); o = vec4(pow(clamp(c * und, 0., 1.), vec3(1. / 2.2)) * al, al);
}`;

export function solid(O, h, high, seed, foot = 1) {
  const n = O.length, r = Math.max(...O.map(p => Math.hypot(...p))), P = [], R = [], F = [], wob = (i, a, k) => noise(O[i % n][0] * k + 31 * seed, O[i % n][1] * k, a);
  const nor = O.map((p, i) => { const a = O[(i + n - 1) % n], b = O[(i + 1) % n], x = b[1] - a[1], y = a[0] - b[0], l = Math.hypot(x, y) || 1; return [x / l, y / l]; }), dep = O.map((p, i) => Math.max(0.5, Math.hypot(...p) * Math.abs((p[0] * nor[i][0] + p[1] * nor[i][1]) / Math.hypot(...p))));
  for (let q = 0; q < Math.round(n / 14); q++) { const a = [...dep]; for (let i = 0; i < n; i++) dep[i] = 0.5 * a[i] + 0.25 * (a[(i + n - 1) % n] + a[(i + 1) % n]); }
  const from = (x, y) => { let b = 1e9; for (let i = 0, j = n - 1; i < n; j = i++) { const [a, c] = O[j], u = O[i][0] - a, v = O[i][1] - c, t = clamp(((x - a) * u + (y - c) * v) / (u * u + v * v || 1), 0, 1), q = (x - a - t * u) ** 2 + (y - c - t * v) ** 2; if (q < b) b = q; } return Math.sqrt(b); };
  const ring = (f, zf, rim, kf) => { const b = P.length; for (let i = 0; i < n; i++) { const [x, y] = f(i), z = zf(i, x, y); P.push([x, y, z]); R.push([rim(i), kf ? kf(i) : 1]); } return b; }, join = (a, b) => { for (let i = 0; i < n; i++) { const j = (i + 1) % n; F.push([a + i, a + j, b + i], [a + j, b + j, b + i]); } };
  const fine = r > 6 ? 2 : r > 3 ? 1 : 0, steps = [[0.62, 0.92, 1], [0.40, 0.70, 0.90, 0.97, 1], [0.22, 0.42, 0.60, 0.75, 0.86, 0.935, 0.978, 1]][fine], mid = P.length; P.push([0, 0, high(0, 0, r)]); R.push([r, 1]); let last = -1;
  for (const s of steps) { const far = n > 120 ? O.map(p => from(p[0] * s, p[1] * s)) : dep.map(d => d * (1 - s)), b = ring(i => [O[i][0] * s, O[i][1] * s], (i, x, y) => high(x, y, far[i]), i => far[i]); if (last < 0) for (let i = 0; i < n; i++) F.push([mid, b + i, b + (i + 1) % n]); else join(b, last); last = b; }
  const topEnd = P.length, split = P.length;
  const zt = i => P[last + i][2], down = [[0, 0.0, 0], [0.28, 0.12, 0.14], [0.62, -0.05, 0.22], [0.86, -0.26, 0.2], [1, -0.18, 0.12]].filter((q, i) => fine || i % 2 === 0); let up = -1;
  for (const [d, o, j] of down) { const b = ring(i => { const e = Math.min(1, r / 6) * (o + j * 2 * wob(i, 3 + d * 10, 0.9)); return [O[i][0] + nor[i][0] * e, O[i][1] + nor[i][1] * e]; }, i => lerp(zt(i), 0, d), () => 0); if (up >= 0) join(b, up); up = b; }
  const fs = F.length;
  const big = Math.min(1, r / 9) * foot; let low = -1; for (const [z, o, k] of [[0.05, -0.2, 1], [-0.25, 0.4, 1], [-0.7, 0.95, 1], [-1.7, 1.4, 0.85], [-3.0, 1.5, 0.45], [-4.8, 1.0, 0]].filter((q, i) => fine || i % 2 === 1)) { const b = ring(i => { const e = o * big * (0.35 + 1.0 * clamp(0.5 + 0.9 * wob(i, 5, 0.16) + 0.25 * wob(i, 6, 0.6), 0, 1.3)); return [O[i][0] + nor[i][0] * e, O[i][1] + nor[i][1] * e]; }, () => z * (0.4 + 0.6 * big), () => 0, () => k); if (low >= 0) join(b, low); low = b; }
  const N = P.map(() => [0, 0, 0]); for (const [a, b, c] of F) { const p = P[a], q = P[b], s = P[c], ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = s[0] - p[0], vy = s[1] - p[1], vz = s[2] - p[2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const i of [a, b, c]) { N[i][0] += x; N[i][1] += y; N[i][2] += z; } }
  const D = new Float32Array(P.length * 8); P.forEach((p, i) => { let [x, y, z] = N[i]; const l = Math.hypot(x, y, z) || 1, s = i < topEnd ? (z < 0 ? -1 : 1) : x * nor[(i - split) % n][0] + y * nor[(i - split) % n][1] < 0 ? -1 : 1; D.set([p[0], p[1], p[2], s * x / l, s * y / l, s * z / l, R[i][0], R[i][1]], i * 8); }); 
  return { D, I: new Uint16Array(F.flat()), above: fs * 3, all: F.length * 3 };
}
const topOf = (s, r) => (x, y, e) => s.h + 0.34 * fbm(x * 0.16 + 31 * s.seed, y * 0.16, 3, 3) + 0.10 * Math.min(1, r / 8) * fbm(x * 0.5, y * 0.5 + 17 * s.seed, 7, 2) - (0.10 + 0.24 * Math.min(1, r / 6)) * Math.exp(-e / (0.3 + 0.05 * r));
export function raftLine(r, k) {
  const m = (r.y0 + r.y1) / 2, n = r.l.length - 1, P = [], h = (r.y1 - r.y0) / n; for (let i = 0; i <= n; i++) P.push([r.r[i], r.y0 + i * h - m]); const T = 7; for (let i = 1; i < T; i++) P.push([lerp(r.r[n], -r.l[n], i / T), r.y1 - m]); for (let i = n; i >= 0; i--) P.push([-r.l[i], r.y0 + i * h - m]); for (let i = 1; i < T; i++) P.push([lerp(-r.l[0], r.r[0], i / T), r.y0 - m]);
  const L = [0]; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; L.push(L[i] + Math.hypot(q[0] - p[0], q[1] - p[1])); }); const N = 168, A = L.at(-1), O = []; let j = 0; for (let i = 0; i < N; i++) { const d = i / N * A; while (L[j + 1] < d) j++; const p = P[j], q = P[(j + 1) % P.length], t = (d - L[j]) / (L[j + 1] - L[j] || 1); O.push([lerp(p[0], q[0], t), lerp(p[1], q[1], t)]); }
  const Q = O.map(([x, y]) => { const l = Math.hypot(x, y), step = Math.round(3.2 * fbm(x * 0.075 + 9 * k, y * 0.075, 21, 2)) * 0.62, e = 1.5 * fbm(x * 0.11 + 5 * k, y * 0.11, 23, 2) + step + 0.75 * noise(x * 0.42 + k, y * 0.42, 25) + 0.35 * noise(x * 1.1, y * 1.1 + k, 27); return [x * (1 + e / l), y * (1 + e / l)]; });
  return Q.map((p, i) => { const a = Q[(i + N - 1) % N], b = Q[(i + 1) % N]; return [0.6 * p[0] + 0.2 * (a[0] + b[0]), 0.6 * p[1] + 0.2 * (a[1] + b[1])]; });
}

const HALF = w => 0.42 + 1.05 * w, REACH = w => (0.55 + 1.05 * w) * 0.62;
export function ribbon(P, shore, inHole) {
  const D = [], F = [], N = 9; let s = 0, last = null, n = 0; const row = (x, y, z, dx, dy, w, f, al = 1, over = 0.8) => { for (let i = 0; i < N; i++) { const d = (i / (N - 1) * 2 - 1) * (HALF(w) + over); D.push(x - dy * d, y + dx * d, z, s, d, HALF(w) + (over < 0.8 ? over : 0), REACH(w), dx * al, dy * al, f); } if (n) for (let i = 0; i < N - 1; i++) { const a = (n - 1) * N + i, b = n * N + i; F.push(a, a + 1, b, a + 1, b + 1, b); } n++; };
  const open = shore(...P.at(-1)) > -1.5;
  for (let i = 0; i < P.length; i++) {
    const p = P[i], a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, dx = (b[0] - a[0]) / l, dy = (b[1] - a[1]) / l, left = P.length - 1 - i; if (last) s += Math.hypot(p[0] - last[0], p[1] - last[1]); last = p; const e = shore(p[0], p[1]);
    if (e > -0.2 && i > 2) { const pit = inHole(p[0] + dx, p[1] + dy) > -1, far = pit ? 2.6 : 2.0; for (let q = 0; q <= 8; q++) { const t = q / 8; s += pit ? 1.5 * t : 0.42; row(p[0] + dx * (0.1 + far * t), p[1] + dy * (0.1 + far * t), lerp(p[3], pit ? -15 : -DEEP - 0.15, t * t), dx, dy, p[2] * (pit ? 1 - 0.18 * t : 0.94 + 0.34 * t), pit ? Math.min(1, 0.45 + 1.1 * t) : 0.42 + 0.16 * t, 1.001 - t ** (pit ? 3 : 1.4), pit ? lerp(0.7, -0.05, Math.min(1, t * 3)) : 0.02); } break; }
    row(p[0], p[1], p[3], dx, dy, p[2], 0.08 + (open ? 0.4 * Math.exp(-Math.max(0, -e) / 1.2) * (left < 8 ? 1 : 0) : 0), open ? 1 : Math.min(1, left / 3));
  }
  return { D: new Float32Array(D), I: new Uint16Array(F), y0: Math.min(...P.map(p => p[1])), y1: Math.max(...P.map(p => p[1])), big: P.at(-1)[2] + (open ? 1 : 0) };
}
export function overLip(H, shore, flow) {
  const R = H.rim, n = R.length, D = [], F = [], M = 22, on = R.map(([x, y]) => { const l = Math.hypot(x - H.x, y - H.y); return shore(x + (x - H.x) / l * 3, y + (y - H.y) / l * 3) > 0.6 ? 1 : 0; }); let s = 0, k = 0;
  for (let i = 0; i <= n; i++) { const [x, y] = R[i % n], [a, b] = R[(i + 1) % n]; s += Math.hypot(a - x, b - y); let near = 1; for (let q = -3; q <= 3; q++) near = Math.min(near, on[(i + q + n) % n] + (q ? Math.abs(q) / 3.5 : 0)); const v = on[i % n] ? near : 0, l = Math.hypot(H.x - x, H.y - y), [fx, fy] = flow(x + (x - H.x) / l * 3, y + (y - H.y) / l * 3), vx = 5 * (H.x - x) / l + fx * 0.28, vy = 5 * (H.y - y) / l + fy * 0.28; for (let j = 0; j < M; j++) { const e = (j / (M - 1)) ** 1.25 * 1.5 - 0.02; D.push(x + vx * e, y + vy * e, -DEEP - 2 * e - 19 * e * e, s, e, 0, 0, 1, 0, v); } if (k && (v || D.at(-M * 10 - 1))) for (let j = 0; j < M - 1; j++) { const a = (k - 1) * M + j, b = k * M + j; F.push(a, a + 1, b, a + 1, b + 1, b); } k++; }
  return { D: new Float32Array(D), I: new Uint16Array(F) };
}
export function openSea({ lines: LINES, pits = [], isles, streams, hole, inHole, shore, flow }) {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 16; const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, powerPreference: 'high-performance' }); if (!gl) return null;
  if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) {  }
  gl.getExtension('OES_texture_float_linear');
  const make = (vs, fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, HEAD + vs], [gl.FRAGMENT_SHADER, HEAD + fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } ['p', 'n', 'rim', 'i0', 'i1', 'i2'].forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p)); const U = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const u = gl.getActiveUniform(p, i); U[u.name] = gl.getUniformLocation(p, u.name); } return { p, U }; };
  const P = { rip: make(FULL, MAKE_RIP), ice: make(FULL, MAKE_ICE), bed: make(...BED), cast: make(ICE_VS, NOTHING), solid: make(ICE_VS, ICE_FS), water: make(WATER_VS, WATER_FS), run: make(RUN_VS, RUN_FS), land: make(LAND_VS, LAND_FS), fall: make(RUN_VS.replace('n.z < .49', 'false'), FALL_FS) };
  const UNIT = { rip: 1, ice: 2, under: 3, wav: 4, lay: 5, dark: 6, im: 8 }, tex = {};
  const on = (n, kind = gl.TEXTURE_2D) => { gl.activeTexture(gl.TEXTURE0 + UNIT[n]); gl.bindTexture(kind, tex[n]); }, off = () => gl.activeTexture(gl.TEXTURE0);
  const texture = (n, w, h, f, F, T, wrap, filter, mips) => { tex[n] = gl.createTexture(); on(n); gl.texStorage2D(gl.TEXTURE_2D, mips ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1, f, w, h); for (const [k, v] of [[gl.TEXTURE_WRAP_S, wrap[0]], [gl.TEXTURE_WRAP_T, wrap[1]], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : filter]]) gl.texParameteri(gl.TEXTURE_2D, k, v); void F; void T; };
  const quad = gl.createVertexArray(); gl.bindVertexArray(quad); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const RP = [gl.REPEAT, gl.REPEAT], CL = [gl.CLAMP_TO_EDGE, gl.CLAMP_TO_EDGE], fbo = gl.createFramebuffer(), into = (t, w, h) => { gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.viewport(0, 0, w, h); };
  gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
  for (const [n, s] of [['rip', 512], ['ice', 1024]]) { texture(n, s, s, gl.RGBA8, 0, 0, RP, gl.LINEAR, true); into(tex[n], s, s); gl.useProgram(P[n].p); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); on(n); gl.generateMipmap(gl.TEXTURE_2D); const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 2); }
  texture('wav', W, ROWS, gl.RG16F, 0, 0, [gl.CLAMP_TO_EDGE, gl.REPEAT], gl.LINEAR); texture('lay', W, ROWS, gl.RGBA16F, 0, 0, [gl.CLAMP_TO_EDGE, gl.REPEAT], gl.LINEAR);
  const UW = 660, UH = 1240, ufbo = gl.createFramebuffer(); texture('under', UW, UH, gl.RGBA8, 0, 0, CL, gl.LINEAR, true); gl.bindFramebuffer(gl.FRAMEBUFFER, ufbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex.under, 0);
  const DN = 1024, dfbo = gl.createFramebuffer(); tex.dark = gl.createTexture(); on('dark'); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, DN, DN); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindFramebuffer(gl.FRAMEBUFFER, dfbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex.dark, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
  const mesh = (m, most) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, m.D, gl.STATIC_DRAW); for (const [i, n, o] of [[0, 3, 0], [1, 3, 12], [2, 2, 24]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, o); } gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.I, gl.STATIC_DRAW); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, most * 48, gl.DYNAMIC_DRAW); for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(3 + i); gl.vertexAttribPointer(3 + i, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(3 + i, 1); } gl.bindVertexArray(null); return { v, b, above: m.above, all: m.all, d: new Float32Array(most * 12), n: 0, most }; };
  const ICES = SHAPES.map(s => mesh(solid(s.O, s.h, topOf(s, s.r), s.seed), 64));
  const RAFTS = LINES.map((O, k) => mesh(solid(O, DEEP, (x, y, e) => DEEP + 0.42 * fbm(x * 0.055 + 9 * k, y * 0.055, 31, 3) + 0.16 * fbm(x * 0.2, y * 0.2 + 5 * k, 35, 2) - 0.55 * Math.exp(-e / 1.3), 0.13 + 0.061 * k, 1.35), 1));
  const ISLES = isles.map(([x, y, O], k) => ({ x, y, m: mesh(solid(O, DEEP, (a, b, e) => DEEP + 0.95 - 1.15 * Math.exp(-e / 1.7) + 0.5 * fbm(a * 0.09 + 5 * k, b * 0.09, 81, 3) + 0.16 * fbm(a * 0.3, b * 0.3 + 5 * k, 85, 2), 0.31 + 0.087 * k, 2.2), 1) }));
  const plain = m => { const v = gl.createVertexArray(), H = new Float32Array(m.D.length / 10).map((_, i) => heightAt(m.D[i * 10], m.D[i * 10 + 1])); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, H, gl.STATIC_DRAW); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 4, 0); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, m.D, gl.STATIC_DRAW); for (const [i, n, o] of [[0, 3, 0], [3, 4, 12], [1, 3, 28]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, o); } gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.I, gl.STATIC_DRAW); gl.bindVertexArray(null); return { v, n: m.I.length, y0: m.y0, y1: m.y1 }; };
  const RUNS = streams.filter(P => P.length > 3).map(P => ribbon(P, shore, inHole)).sort((a, b) => a.big - b.big).map(plain), FALL = hole ? plain(overLip(hole, shore, flow)) : null;
  off();
  const BEDS = new Map(), scrap = document.createElement('canvas'), sg = scrap.getContext('2d'), sharp = gl.getExtension('EXT_texture_filter_anisotropic');
  const bedOf = ([im, rows, p, y0, x0, x1]) => {
    let b = BEDS.get(im); if (b) { b.used = 2; return b; } if (scrap.width !== im.width) scrap.width = im.width; if (scrap.height !== im.height) scrap.height = im.height; sg.globalCompositeOperation = 'copy'; sg.drawImage(im, 0, 0);
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + UNIT.im); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, scrap); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 2);
    const tall = rows / p, nx = Math.round((x1 - x0) / STEP), ny = Math.ceil(tall / STEP), V = new Float32Array((nx + 1) * (ny + 1) * 3), T = new Uint16Array(nx * ny * 6); let v = 0, n = 0; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = x0 + i * STEP, y = y0 + Math.min(tall, j * STEP); V[v++] = x; V[v++] = y; V[v++] = heightAt(x, y); } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = j * (nx + 1) + i; T[n++] = k; T[n++] = k + 1; T[n++] = k + nx + 1; T[n++] = k + 1; T[n++] = k + nx + 2; T[n++] = k + nx + 1; }
    const o = gl.createVertexArray(), vb = gl.createBuffer(), ib = gl.createBuffer(); gl.bindVertexArray(o); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, V, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, T, gl.STATIC_DRAW); gl.bindVertexArray(null); BEDS.set(im, b = { t, o, vb, ib, n, used: 2 }); return b;
  };
  const letGo = (k, b) => { gl.deleteTexture(b.t); gl.deleteVertexArray(b.o); gl.deleteBuffer(b.vb); gl.deleteBuffer(b.ib); BEDS.delete(k); };
  let NOW = null;
  let laid = false;
  const it = { canvas, gl, fine: 1, isles: ISLES, runs: RUNS, lost: () => gl.isContextLost(), afresh() { laid = false; },
    put(m, x, y, z, a, tx, ty, s, seed, blue, raft) { if (m.n >= m.most) return; const o = m.n++ * 12, d = m.d; d[o] = x; d[o + 1] = y; d[o + 2] = z; d[o + 3] = a; d[o + 4] = tx; d[o + 5] = ty; d[o + 6] = s; d[o + 7] = seed; d[o + 8] = blue; d[o + 9] = raft; },
    ices: ICES, rafts: RAFTS,
    draw(box, eye, f0, t, beds, next, gap, water, day, glow) {
      const f = f0 * this.fine, w = Math.max(2, Math.ceil(box[2] * f)), h = Math.max(2, Math.ceil(box[3] * f)), w0 = Math.max(2, Math.ceil(box[2] * f0)), h0 = Math.max(2, Math.ceil(box[3] * f0)), ubox = [box[0] - 5, box[1] - 14, box[2] + 10, box[3] + 20]; if (canvas.width < w0 || canvas.width > w0 * 1.3) canvas.width = w0; if (canvas.height < h0 || canvas.height > h0 * 1.5) canvas.height = h0;
      const all = [...ICES, ...RAFTS, ...ISLES.map(q => q.m)].filter(m => m.n); for (const m of all) { gl.bindBuffer(gl.ARRAY_BUFFER, m.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, m.d, 0, m.n * 12); }
      const u4 = (p, n, v) => p.U[n] && gl.uniform4f(p.U[n], ...v), u3 = (p, n, v) => p.U[n] && gl.uniform3f(p.U[n], ...v), u1 = (p, n, v) => p.U[n] && gl.uniform1f(p.U[n], v), i1 = (p, n, v) => p.U[n] && gl.uniform1i(p.U[n], v), dbox = [box[0] - 14, box[1] - 8, box[2] + 22, box[3] + 14];
      const use = p => { gl.useProgram(p.p); for (const n of Object.keys(UNIT)) i1(p, n, UNIT[n]); u4(p, 'box', box); u4(p, 'ubox', ubox); u4(p, 'eye', [eye.x, eye.y, eye.far, 0]); u4(p, 'dbox', dbox); u1(p, 't', t % 600); for (const [i, c] of ['sun', 'sky', 'und'].entries()) { u3(p, c + 'A', day[0][i]); u3(p, c + 'B', day[1][i]); } u3(p, 'glow', glow); u1(p, 'px', 1 / f); };
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); on('wav'); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, W, ROWS, gl.RG, gl.FLOAT, water.pack()); on('lay');
      if (!laid) { gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, W, ROWS, gl.RGBA, gl.FLOAT, water.lay); laid = true; } else for (const j of water.fresh) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, j, W, 1, gl.RGBA, gl.FLOAT, water.lay, j * W * 4); water.fresh.length = 0;
      const pieces = (part, p) => { for (const m of all) { gl.bindVertexArray(m.v); if (part === 'foot') gl.drawElementsInstanced(gl.TRIANGLES, m.all - m.above, gl.UNSIGNED_SHORT, m.above * 2, m.n); else gl.drawElementsInstanced(gl.TRIANGLES, m.above, gl.UNSIGNED_SHORT, 0, m.n); } void p; };
      off(); gl.bindFramebuffer(gl.FRAMEBUFFER, dfbo); gl.viewport(0, 0, DN, DN); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND); use(P.cast); u4(P.cast, 'box', dbox); i1(P.cast, 'from', 1); pieces('above');
      gl.bindFramebuffer(gl.FRAMEBUFFER, ufbo); gl.viewport(0, 0, UW, UH); gl.disable(gl.DEPTH_TEST); gl.clearColor(0.03, 0.20, 0.45, 1); gl.clear(gl.COLOR_BUFFER_BIT); for (const b of BEDS.values()) b.used--; const L = beds.map(q => [bedOf(q), q]); if (next) bedOf(next); use(P.bed); u4(P.bed, 'box', ubox); gl.bindVertexArray(quad);
      for (const [b, [im, rows, p, y, x0, x1]] of L) { gl.activeTexture(gl.TEXTURE0 + UNIT.im); gl.bindTexture(gl.TEXTURE_2D, b.t); u4(P.bed, 'at', [x0, y + 2 / p, x1 - x0, (rows - 2) / p]); u4(P.bed, 'cut', [0, (rows + gap + 2) / im.height, 1, (rows - 2) / im.height]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      for (const [k, b] of BEDS) if (b.used < -30) letGo(k, b);
      const land = part => { use(P.land); i1(P.land, 'part', part); for (const [b, [im, rows, p, y, x0, x1]] of L) { gl.activeTexture(gl.TEXTURE0 + UNIT.im); gl.bindTexture(gl.TEXTURE_2D, b.t); u4(P.land, 'org', [x0, y, 1 / (x1 - x0), p / rows]); u4(P.land, 'cut', part ? [0, 0, 1, rows / im.height] : [0, (rows + gap) / im.height, 1, rows / im.height]); u1(P.land, 'low', part ? 0 : (rows + gap + 3) / im.height); gl.bindVertexArray(b.o); gl.drawElements(gl.TRIANGLES, b.n, gl.UNSIGNED_SHORT, 0); } };
      on('dark'); on('lay'); on('rip'); on('ice'); off(); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE_MINUS_SRC_ALPHA); use(P.solid); u4(P.solid, 'box', ubox); i1(P.solid, 'from', 0); i1(P.solid, 'foot', 1); pieces('foot'); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); on('under'); gl.generateMipmap(gl.TEXTURE_2D); off();
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, canvas.height - h, w, h); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); land(0); gl.enable(gl.DEPTH_TEST); use(P.solid); i1(P.solid, 'from', 0); i1(P.solid, 'foot', 0); pieces('above');
      use(P.water); { const L = pits.filter(q => q[1] + q[3] > box[1] && q[1] - q[3] < box[1] + box[3]); for (const [i, n] of ['pitA', 'pitB', 'pitC'].entries()) u4(P.water, n, L[i] || [0, 0, 0, 0]); } on('under'); on('wav'); off(); gl.enable(gl.BLEND); gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.BLEND);
      const Y0 = box[1] - 4, Y1 = box[1] + box[3] + 4; let on_ = false; for (const r of RUNS) if (r.y1 > Y0 && r.y0 < Y1) { if (!on_) { on_ = true; use(P.run); gl.enable(gl.BLEND); gl.depthFunc(gl.LEQUAL); gl.depthMask(false); } gl.bindVertexArray(r.v); gl.drawElements(gl.TRIANGLES, r.n, gl.UNSIGNED_SHORT, 0); } gl.depthMask(true); gl.disable(gl.BLEND);
      if (FALL && hole.y + 40 > Y0 && hole.y - 40 < Y1) { gl.enable(gl.BLEND); gl.depthMask(false); use(P.fall); gl.bindVertexArray(FALL.v); gl.drawElements(gl.TRIANGLES, FALL.n, gl.UNSIGNED_SHORT, 0); gl.depthMask(true); gl.disable(gl.BLEND); }
      gl.bindVertexArray(null); for (const m of all) m.n = 0;
      NOW = () => { gl.viewport(0, canvas.height - h0, w0, h0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); on('ice'); land(1); gl.disable(gl.BLEND); gl.bindVertexArray(null); off(); this.from = [0, 0, w0, h0]; };
      this.from = [0, 0, w, h]; return this;
    },
    top() { if (NOW) NOW(); NOW = null; return this; } };
  return it;
}

export const SEA = { it: null, off: false, any: false, lost: 0, late: null, why: '' };
resting(() => { const it = SEA.it; SEA.it = null; return it && it.gl; });
export function sea(all) {
  if (typeof document === 'undefined' || SEA.off) return null;
  if (SEA.it && SEA.it.lost()) { SEA.it = null; if (SEA.lost++ > 2) SEA.off = true; }
  if (!SEA.it && !SEA.off) try { SEA.it = openSea(all()); if (!SEA.it || (!SEA.any && noChip(SEA.it.gl))) { SEA.it = null; SEA.off = true; } else SEA.late = lateness({ least: 40 }); } catch (e) { SEA.it = null; SEA.off = true; SEA.why = String((e && e.message) || e); }
  return SEA.it;
}
export const keepUp = now => { const r = SEA.it; if (r && SEA.late && SEA.late(now) && r.fine > 0.5) r.fine -= 0.12; };
