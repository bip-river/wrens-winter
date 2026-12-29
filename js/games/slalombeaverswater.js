const { sin, cos, min, max, abs, sqrt, PI } = Math;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

const NOISE = `
float h1(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float ns(vec2 x){ vec2 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1,0)), f.x), mix(h1(i + vec2(0,1)), h1(i + vec2(1,1)), f.x), f.y); }
float fb(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * ns(p); a *= .5; p = mat2(1.6, 1.2, -1.2, 1.6) * p + 5.3; } return s; }
float f2(vec2 p){ return .67 * ns(p) + .33 * ns(p * 2.1 + 7.7); }

float gd(vec2 i, vec2 f){ return dot(vec2(h1(i), h1(i + 57.3)) - .5, f); }
float gn(vec2 x){ vec2 i = floor(x), f = x - i, w = f * f * f * (f * (f * 6. - 15.) + 10.); return .5 + 1.1 * mix(mix(gd(i, f), gd(i + vec2(1,0), f - vec2(1,0)), w.x), mix(gd(i + vec2(0,1), f - vec2(0,1)), gd(i + vec2(1,1), f - vec2(1,1)), w.x), w.y); }
`;
const LOOK = `
const vec3 DEEP = vec3(.055,.155,.195), MID = vec3(.105,.275,.325), LIGHT = vec3(.32,.53,.57), SKY = vec3(.70,.78,.86), FOAM = vec3(.965,.985,1.), SHADE = vec3(.56,.69,.79);

vec3 white(vec2 p, float l){ float e = .35, a = fb(p), b = fb(p + vec2(-e, -e)); return mix(SHADE, FOAM, clamp(.62 + (a - b) * 2.6 + l * .35, 0., 1.)); }

float puff(vec2 p){ vec2 c = floor(p), f = p - c; float m = 0.; for (int j = -1; j < 2; j++) for (int i = -1; i < 2; i++) { vec2 g = vec2(i, j), h = vec2(h1(c + g), h1(c + g + 37.3)), d = g + .15 + .7 * h - f; float q = 1. - dot(d, d) * (1.05 + .5 * h.x); m = max(m, q) + .10 * max(0., min(m, q)); } return sqrt(clamp(m, 0., 1.2)); }
vec3 heaps(vec2 p, float l){ vec2 e = vec2(-.20, -.26); p += 1.5 * (vec2(f2(p * .55), f2(p * .55 + 9.)) - .5) + .55 * (vec2(f2(p * 1.9 + 3.), f2(p * 1.9 + 21.)) - .5); float big = puff(p * .34 + 2.), bb = puff((p + e * 1.6) * .34 + 2.), A = puff(p * .80), B = puff((p + e) * .80), a = puff(p * 1.9 + 4.), b = puff((p + e * .5) * 1.9 + 4.);
  float v = .52 + (big - bb) * 1.25 + (A - B) * .62 + (a - b) * .30 + (A - .8) * .25 + l * .4, deep = smoothstep(.62, .30, big * .72 + A * .28); vec3 c = mix(vec3(.60,.69,.78), vec3(.86,.91,.95), smoothstep(-.02, .52, v)); c = mix(c, vec3(.995,1.,1.), smoothstep(.40, .82, v)); return mix(c, vec3(.36,.55,.60), deep * .7); }
`;
const HEAD = `#version 300 es
precision highp float; uniform vec4 box; uniform float t;`;
const PUT = `vec4 put(float x, float q){ return vec4((x - box.x) / box.y * 2. - 1., 1. - (q - box.z) / box.w * 2., 0., 1.); }`;

const SUN = `
const vec3 L = normalize(vec3(-1.15, -.80, 1.)), EYE = normalize(vec3(0., 1., 1.)), WARM = vec3(1., .90, .74), COOL = vec3(.42, .54, .74);
vec3 sky(vec3 n){ vec3 r = reflect(-EYE, n); return mix(vec3(.74, .755, .78), vec3(.33, .46, .65), smoothstep(-.1, .9, r.z)); }
float gleam(vec3 n, float k){ return pow(max(dot(n, normalize(L + EYE)), 0.), k); }
float lit(vec3 n){ return max(dot(n, L), 0.) / L.z; }
vec3 muddy(float deep, vec3 n){ vec3 c = mix(mix(vec3(.50, .505, .51), vec3(.250, .245, .220), smoothstep(-.1, 1.3, deep)), vec3(.275, .226, .163), smoothstep(1.6, 4.4, deep)); c *= .46 + .56 * lit(n); return mix(c, sky(n), clamp(.13 + 1.0 * pow(1. - max(dot(n, EYE), 0.), 2.6), 0., .58)); }
vec3 froth(float up, vec3 n){ float l = lit(n); return mix(vec3(.50, .575, .69), vec3(.985, .955, .905), clamp(.50 * l + .42 * up, 0., 1.)); }
`;
const OPEN = `const mat2 QA = mat2(.819, .574, -.574, .819), QB = mat2(.755, -.656, .656, .755), QC = mat2(.391, .921, -.921, .391);
float heave(vec2 q){ q += 1.6 * (vec2(ns(q * .11 + 3.), ns(q * .11 + 31.)) - .5); return .80 * gn(QA * q * vec2(.15, .22) + vec2(t * .16, -t * .22)) + .42 * gn(QB * q * vec2(.36, .47) - vec2(t * .31, t * .24)) + .20 * gn(QC * q * vec2(.80, .98) + vec2(-t * .7, t * .5)) + .08 * gn(QA * q * vec2(1.7, 2.1) + vec2(t * .9, t * .6)); }

vec3 open_(vec2 p, float d, float stir, vec2 run){
  float e = .4, h = heave(p); vec2 g = vec2(heave(p + vec2(e, 0.)) - h, heave(p + vec2(0., e)) - h) / e * (.34 + .96 * stir), k = p * vec2(1.3, .7) - run * t; g += length(run) * .035 * vec2(ns(k + vec2(e, 0.)) - ns(k), ns(k + vec2(0., e)) - ns(k)) / e; vec3 N = normalize(vec3(-g, 1.));
  vec3 clear = mix(vec3(.225, .205, .165), vec3(.060, .082, .088), smoothstep(.1, 3.2, d)) * (.70 + .32 * lit(N)), c = mix(mix(clear, sky(N), clamp(.16 + 1.1 * pow(1. - max(dot(N, EYE), 0.), 2.4), 0., .6)), muddy(d, N), min(1., stir * 1.1)); return c + WARM * (gleam(N, 90.) * .35 + gleam(N, 420.) * .8); }`;
const POND = [`${HEAD} ${PUT} layout(location=0) in vec2 c; uniform vec4 at; out vec2 uv, p; void main(){ uv = c; p = at.xy + c * at.zw; gl_Position = put(p.x, p.y); }`,
`${HEAD} ${NOISE} ${SUN} in vec2 uv, p; uniform sampler2D pic; uniform vec4 at; uniform float level, deep, stir, come; out vec4 o; ${OPEN}
void main(){
  vec4 m = texture(pic, uv), n = texture(pic, uv - vec2(0., level / at.w)); float d = n.g * deep - level + .22 * (ns(p * .45) - .5) + .10 * (ns(p * 1.7) - .5), in_ = smoothstep(.35, .65, m.r), a = in_ * smoothstep(.0, .16, d) * step(level / at.w, uv.y), soak = 0., e = 9.;

  if (come >= 0.) { e = come - m.b - .022 * (ns(p * .8) - .5) - .012 * (ns(p * 2.6) - .5); d = min(max(n.g * deep - level, .3) + .25 * (ns(p * .45) - .5), .03 + e * 11.); a = in_ * smoothstep(0., .008, e); soak = in_ * smoothstep(-.045, -.004, e) * (1. - a) * .5; }
  if (a + soak < .01) discard;
  vec3 c = open_(p, d, stir, vec2(0.)); c = mix(c, vec3(.88, .88, .86), smoothstep(.34, .06, d) * smoothstep(.45, .62, ns(p * .8 + t * .3)) * (.25 + .55 * stir));
  if (come >= 0.) {
    c = mix(mix(vec3(.150, .112, .080), vec3(.190, .160, .118), .5 + .5 * sin(p.x * .3 + ns(p * .3) * 6.)), mix(c * vec3(.86, .80, .70), c, 1. - stir), smoothstep(.2, 3.4, d) * .8); a *= mix(.66, 1., smoothstep(.02, .7, d)); c *= mix(.45, 1., smoothstep(.62, .97, m.r));

    vec2 w = vec2(gn(QA * p * vec2(.40, .62) + vec2(t * .5, -t * .7)) - .5, gn(QB * p * vec2(.31, .52) - vec2(t * .4, t * .6)) - .5); float dark = texture(pic, uv + w * vec2(.018, .010)).a, still_ = smoothstep(.015, .30, e); vec3 up = mix(vec3(.40, .52, .68), vec3(.80, .79, .77), smoothstep(.15, .85, gn(QC * p * vec2(.018, .030) + 3.) + .5 * (uv.y - .5) + .28 * w.x));
    c = mix(c, up, (.40 - .34 * dark) * still_); c *= 1. - .30 * dark * still_; float torn = fb(QA * p * .9 + 5. + .3 * t), edge = smoothstep(.028, .004, e + .03 * (torn - .5)), drift = smoothstep(.14, .02, e) * smoothstep(.56, .70, fb(QB * p * .55 + vec2(0., t * .25))); c *= 1. - .35 * smoothstep(.05, .012, e); c = mix(c, vec3(.77, .74, .67), max(edge * smoothstep(.36, .56, torn) * .72, drift * .55)); }
  a *= mix(.80, 1., smoothstep(0., .7, d)); o = vec4(c * a, a); o += vec4(vec3(.075, .058, .045) * soak, soak) * (1. - a); }`];
const CELL = `
vec4 cell(vec2 p){ vec2 n = floor(p), f = p - n, mr = vec2(0.), mg = vec2(0.); float md = 9.; for (int j = -1; j < 2; j++) for (int i = -1; i < 2; i++) { vec2 g = vec2(i, j), r = g + .12 + .76 * vec2(h1(n + g), h1(n + g + 17.7)) - f; float d = dot(r, r); if (d < md) { md = d; mr = r; mg = g; } }
  float bd = 9.; vec2 bn = vec2(0., 1.); for (int j = -2; j < 3; j++) for (int i = -2; i < 3; i++) { vec2 g = mg + vec2(i, j), r = g + .12 + .76 * vec2(h1(n + g), h1(n + g + 17.7)) - f, e = r - mr; if (dot(e, e) > 1e-4) { vec2 k = normalize(e); float d = dot(.5 * (mr + r), k); if (d < bd) { bd = d; bn = k; } } } return vec4(bd, bn, h1(n + mg + 3.3)); }
`;
const ICEBOX = 10, PASTE = [`${HEAD} ${PUT} layout(location=0) in vec2 c; uniform vec4 at; out vec2 uv; void main(){ uv = c; vec2 p = at.xy + c * at.zw; gl_Position = put(p.x, p.y); }`, `${HEAD} in vec2 uv; uniform sampler2D pic; out vec4 o; void main(){ o = vec4(texture(pic, uv).rgb, 1.); }`];
const LAID = 'uniform sampler2D laid; vec3 sheet(vec2 q){ vec2 u = (q - at.xy) / at.zw; return texture(laid, vec2(u.x, 1. - u.y)).rgb; }';
const ICE = [POND[0], `${HEAD} ${NOISE} ${SUN} ${CELL} in vec2 uv, p; uniform sampler2D pic; uniform vec4 at, hole[3], swell; uniform vec2 head; uniform float cut[53]; uniform vec4 line; out vec4 o;
${LAID} ${OPEN}
float cutAt(float x){ float a = clamp(x + 1., 0., 103.9) * .5; int i = int(a); return mix(cut[i], cut[i + 1], a - float(i)) + 1.5 * (ns(vec2(x * .33, 3.)) - .5) + .9 * (ns(vec2(x * 1.1, 8.)) - .5) + .4 * (ns(vec2(x * 3.1, 5.)) - .5); }
float lift(vec2 q){ vec2 d = q - swell.xy; float r = length(vec2(dot(d, vec2(head.y, -head.x)) * .62, dot(d, head))), side = dot(d, vec2(head.y, -head.x)), a = smoothstep(-.1, .55, dot(d, head) / (r + .01)) * exp(-pow(side / 27., 2.)) * (.86 + .28 * ns(q * .13)); return swell.w * a * (exp(-pow((r - swell.z) / 5.2, 2.)) + .42 * exp(-pow((r - swell.z - 13.) / 3.6, 2.)) - .38 * exp(-pow((r - swell.z + 9.) / 5., 2.)) - .22 * exp(-pow((r - swell.z - 7.) / 3., 2.))); }
void main(){
  float m = texture(pic, uv).r; if (m < .3) discard; float lit = 0.; vec2 q = p; if (swell.w > 0.) { float a = clamp(p.x + 1., 0., 103.9) * .5; int j = int(a); float near = smoothstep(2., 15., mix(cut[j], cut[j + 1], a - float(j)) - p.y), L0 = lift(p) * near, e = .9, gx = lift(p + vec2(e, 0.)) * near - L0, gy = lift(p + vec2(0., e)) * near - L0;
    lit = -(gx * .55 + gy * 1.15) / e * .27; lit = lit > 0. ? .34 * lit / (.34 + lit) : .20 * lit / (.20 - lit); q.y += L0 * .85; }
  float slid = line.z, gap = 0., rim = 0., C = 0.; bool on = line.w > 0. && (q.x - line.x) * line.y > 0., low = false; vec2 g = q; if (on) { C = cutAt(q.x); low = q.y - slid > C; if (slid > 0.) { if (low) g.y -= slid; else if (q.y > C) { gap = 1.; rim = 1. - smoothstep(1.38, 1.62, q.y - C); } } }
  for (int i = 0; i < 3; i++) if (hole[i].z > 0. && !(i < 2 && on && !low)) { vec2 h = (g - hole[i].xy) / hole[i].zw; float r = length(h) + .30 * (fb(g * .30 + 5.) - .5) + .10 * (ns(g * 1.3) - .5); if (r < 1.) { gap = 1.; if (r > .90) rim = smoothstep(.90, .97, r) * step(0., -h.y + .25); } }
  float edge = smoothstep(.35, .6, m);

  if (gap > .5) { float f0 = on ? q.y - C : 0.; vec3 f = mix(vec3(.84,.90,.93), vec3(.36,.52,.60), clamp(f0 / 1.5, 0., 1.)) * (.86 + .28 * ns(vec2(q.x * 2.3, q.y * .8))); float al = rim * smoothstep(.3, .6, m);
    vec3 w = open_(q, 3.4, 0., on ? vec2(0., .6) : vec2(.8, 2.2)); if (on) w *= 1. - .45 * smoothstep(4.2, 0., q.y - C - 1.5) * step(C, q.y); w = mix(w, f, al); float a = max(edge * .94, al); o = vec4(w * a, a); return; }
  vec3 c = sheet(g) * (1. + lit);

  if (on) { float d = q.y - C - (low ? slid : 0.), since = abs(q.x - line.x), w = .16 + .34 * smoothstep(0., 16., since), n = ns(vec2(q.x * 1.6, 2.)); if (slid < .15) { c = mix(c, vec3(.94,.985,1.), .85 * (1. - smoothstep(w, w + .55 + 1.1 * n, abs(d))) * smoothstep(0., 3., since)); c = mix(c, vec3(.03,.075,.10), (1. - smoothstep(w * .55, w * 1.1, abs(d))) * smoothstep(1., 6., since)); } else c = mix(c, vec3(.96,.99,1.), .8 * (1. - smoothstep(.12, .45 + .6 * n, abs(d))));
    float near = smoothstep(9., 0., abs(d)) * smoothstep(2., 12., since); if (near > .02) { vec4 k = cell((g + 1.6 * (vec2(f2(g * .35), f2(g * .35 + 9.)) - .5)) * vec2(.24, .13) + 31.); c = mix(c, vec3(.88,.96,.98), (1. - smoothstep(.0, .022, k.x)) * step(.35, near + .5 * k.w - .2) * near * .8); } }
  o = vec4(clamp(c, 0., 1.) * edge, edge); }`];
const FLOE = [`${HEAD} ${PUT} layout(location=0) in vec4 a; layout(location=1) in vec3 b; layout(location=2) in vec3 c; out vec2 h; out vec3 en; out vec3 v; void main(){ h = a.zw; en = b; v = c; gl_Position = put(a.x, a.y); }`,
`${HEAD} ${NOISE} in vec2 h; in vec3 en; in vec3 v; uniform sampler2D pic; uniform vec4 at; uniform float shade; out vec4 o;
${LAID}
void main(){
  float m = texture(pic, (h - at.xy) / at.zw).r, own = smoothstep(.35, .6, m); if (m < .3) discard; float apart = 1. + min(v.z, 0.), under = max(v.z, 0.);
  if (shade > 0.) { float a = shade * own * v.y * apart * smoothstep(-.1, .9, en.x); o = vec4(vec3(.010,.022,.040) * a, a); return; }
  if (en.y > .5) {
    float e = en.y - 1., n = ns(h * vec2(1.4, 1.4)), n2 = ns(h * 3.1 + 4.); vec3 c = mix(vec3(.90,.94,.96), vec3(.50,.655,.735), smoothstep(.02, .42, e + .30 * (n - .5))); c = mix(c, vec3(.215,.345,.415), smoothstep(.45, 1.0, e + .25 * (n2 - .5))); c += .07 * sin(e * 21. + n * 4.) * (1. - e); c *= en.z * (.86 + .26 * n2); c = mix(c, vec3(.10,.145,.165), under * .6);
    float a = own * v.y * smoothstep(1.04, .86, e + .14 * (n - .5)); o = vec4(clamp(c, 0., 1.) * a, a); return;
  }
  float d = en.x + .20 * (ns(h * 1.3) - .5) + .12 * (ns(h * 3.7 + 7.) - .5); vec3 c = sheet(h); c *= mix(1., 1. + v.x, apart); c += vec3(.10, .08, .05) * max(v.x, 0.) * apart;

  float crush = (1. - smoothstep(.05, .30 + .9 * smoothstep(.55, .85, ns(h * .42 + 3.)), d)) * apart; c = mix(c, vec3(.93,.95,.965) * (1. + .5 * v.x), crush * .72); c = mix(c, c * vec3(.60,.68,.72), apart * smoothstep(.52, .70, ns(h * .20 + 11.)) * smoothstep(2.6, .4, d) * .8); c = mix(c, c * vec3(.42,.50,.54), under * .6);
  float a = own * v.y * mix(1., smoothstep(-.06, .07, d), apart); o = vec4(clamp(c, 0., 1.) * a, a); }`];
const ROAD = [`${HEAD} ${PUT} layout(location=0) in vec2 pq; layout(location=1) in vec4 v; layout(location=2) in vec2 go; out vec4 k; out vec2 p, g; void main(){ k = v; p = pq; g = go; gl_Position = vec4((pq.x - box.x) / box.y * 2. - 1., (pq.y - box.z) / box.w * 2. - 1., 0., 1.); }`,
`${HEAD} ${NOISE} in vec4 k; in vec2 p, g; out vec4 o; uniform float end, melt, wide;
void main(){
  float s = k.x, w = k.z, a, d, nose = 0.;
  if (wide > .5) {
    a = k.y * (w + 1.6); float r = w - 9. * abs(f2(vec2(s * .055, sign(a) * 4. + 9.)) - .5) - 1.8 * f2(vec2(s * .31 - t * .35, sign(a) * 7.)); d = min(min(r - abs(a), end - s - .4 - 4. * f2(vec2(p.x * .16, 3.)) - .008 * a * a), s * 1.6 - 1. - 5. * f2(vec2(p.x * .22, 5.)));

    if (melt > .5) { float f = 17. * smoothstep(.2, .85, f2(vec2(p.x * .062, 2. + end * .012))) + 2.6 * ns(vec2(p.x * .24, end * .03 + 7.)) + 1.1 * ns(vec2(p.x * .8, end * .06 + 7.)), e = end - .4 - min(1., w * .06) * f, R = min(max(r, .1), 13.), c = s - e + R; if (c > 0.) d = min(d, R - length(vec2(max(abs(a) - r + R, 0.), c))); nose = 1. - smoothstep(.5, 7., e - s); }
    d = d > 0. ? d * 2.6 : d;
  } else { a = k.y * (w * 1.35 + 1.6) + (ns(vec2(s * .17, 2.)) - .5) * w * .7; float r = w * (.60 + .85 * f2(vec2(s * .23, sign(a) * 3. + 5.))), cap = s - end + r + .4; d = r - abs(a); if (cap > 0.) d = r - length(vec2(a, cap)); d = min(d, d * .5 + .8) * smoothstep(0., melt + .01, end - s + .01); }
  float soak = clamp(-k.w, 0., 1.); d -= soak * (1.2 + 2.4 * f2(vec2(a * .5, s * .22) + 40.)); if (d < -1.95) discard;
  o = vec4(clamp(g / 128. + .5, 0., 1.), clamp((d + 2.) / 8., 0., 1.), clamp(max(k.w, nose * .95), .12, 1.) * (wide > .5 ? smoothstep(-1., 9., s - 5. * f2(vec2(p.x * .22, 5.))) : 1.));
}`];
const DRIFT = [`#version 300 es
layout(location=0) in vec2 c; uniform vec4 win; out vec2 p; void main(){ p = win.xy + c * win.zw; gl_Position = vec4(c * 2. - 1., 0., 1.); }`,
`${HEAD} ${NOISE} in vec2 p; out vec4 o; uniform sampler2D way, was; uniform vec4 win, old; uniform float dt;
float eddy(vec2 q){ return ns(q * .085 - vec2(0., t * .9)) * 9. + ns(q * .21 + vec2(7., -t * 2.6)) * 3.6 + ns(q * .47 + vec2(17., -t * 6.)) * 1.1; }
void main(){
  vec4 w = texture(way, (p - win.xy) / win.zw); vec2 u0 = (p - old.xy) / old.zw; bool kept = u0.y >= 0. && u0.y <= 1.; vec4 h = kept ? texture(was, u0) : vec4(0., 0., .5, 1.); float d = w.b * 8. - 2., wet = smoothstep(0., .4, d);
  if (wet < .01 && h.r + h.g < .01) { o = vec4(0., 0., .5, 1.); return; }
  vec2 v = (w.rg - .5) * 128. * wet; float sp = length(v); if (sp > .5) { float e = .6, c = eddy(p); v += vec2(eddy(p + vec2(0., e)) - c, c - eddy(p + vec2(e, 0.))) / e * sp * .34 * smoothstep(0., 2.5, d); }
  vec2 u = (p - v * dt - old.xy) / old.zw; vec4 m = u.y >= 0. && u.y <= 1. ? texture(was, u) : vec4(0., 0., .5, 1.);
  float f = m.r, r = h1(floor(p * 7.) + floor(t * 60.) * 1.37), torn = fb(p * vec2(.42, .30) + vec2(3., -t * 5.));

  float much = smoothstep(.42, 1., w.a); f += dt * 11. * max(much * smoothstep(.72 - .55 * much, .86 - .40 * much, torn + .10) - f, 0.) * wet; f += dt * 3.2 * wet * smoothstep(5., 22., sp) * (1. - smoothstep(.1, 1.3, d)) * smoothstep(.50, .75, ns(p * vec2(.6, .3) + vec2(0., -t * 1.4))) * (1. - f);
  f += dt * 7. * smoothstep(.76, .86, ns(p * vec2(.13, .10) + vec2(1.7, -t * .8))) * smoothstep(.45, .7, ns(p * vec2(.9, .5) + vec2(4., -t * 3.))) * smoothstep(9., 30., sp) * wet * (1. - f); f *= exp(-dt * (wet > .5 ? 1.15 : 2.2)); f += dt * 5. * f * (.9 - f) * (f - .42);
  float rough = mix(m.b, .5 + 2.3 * (fb(p * vec2(.34, .20) + vec2(3., -t * 2.2)) - .47), clamp(dt * 1.7, 0., 1.)), damp = max(h.g - dt * .05, wet);
  o = vec4(clamp(f + (r - .5) / 255., 0., 1.), clamp(damp + (r - .5) / 255., 0., 1.), clamp(rough + (r - .5) / 255., 0., 1.), 1.); }`];
const SEEN = [`${HEAD} ${PUT} layout(location=0) in vec2 c; uniform vec4 win; out vec2 p; void main(){ p = win.xy + c * win.zw; gl_Position = put(p.x, p.y); }`,
`${HEAD} ${NOISE} ${SUN} in vec2 p; out vec4 o; uniform sampler2D way, drift; uniform vec4 win;
float deepAt(vec2 q){ return texture(way, (q - win.xy) / win.zw).b * 8. - 2.; }
void main(){
  vec4 w = texture(way, (p - win.xy) / win.zw), m = texture(drift, (p - win.xy) / win.zw); if (w.b <= 0. && m.g < .02) discard;
  float rag = .62 * (ns(p * .95) - .5) + .34 * (ns(p * 2.9 + 5.) - .5), d = w.b * 8. - 2. + rag, in_ = smoothstep(-.05, .13, d); vec2 v = (w.rg - .5) * 128.; float sp = length(v);

  float big = smoothstep(2.4, 4.2, w.b * 8. - 2.), damp = max(smoothstep(-1.1, -.05, d) * mix(.46, .72, big), m.g * smoothstep(.02, .3, m.g) * (.50 + .34 * smoothstep(.40, .62, fb(p * .36)))); vec4 c = vec4(mix(vec3(.62, .68, .79), vec3(.41, .41, .42), .55 * m.g * smoothstep(.42, .70, fb(p * .23 + 9.)) + .25 * smoothstep(-.6, -.05, d)), damp * .92);

  { float lip = smoothstep(-1.15, -.55, d) * smoothstep(.05, .9, deepAt(p + vec2(-1.15, -.80)) + rag) * (1. - in_); c = mix(c, vec4(1., .985, .955, .95), lip * .9); } c.rgb *= c.a;
  if (in_ > .003) {
    float e = .36; vec2 q = (p - win.xy) / win.zw, ex = vec2(e / win.z, 0.), ey = vec2(0., e / win.w); vec4 mx = texture(drift, q + ex), my = texture(drift, q + ey);

    float quick = smoothstep(6., 34., sp), pat = smoothstep(.40, .74, ns(p * vec2(.050, .030) + vec2(3., -t * .05))); vec2 k = p + 7. * (vec2(f2(p * .07), f2(p * .07 + 7.)) - .5) + 1.6 * (vec2(ns(p * .31), ns(p * .31 + 7.)) - .5); float ph = k.y * .62 + .9 * sin(k.x * .16) + t * 1.6, ph2 = k.y * .33 - k.x * .47 + t * 1.1, ph3 = k.y * .36 + k.x * .41 + t * 1.3;
    vec2 g = vec2(0., cos(ph)) * (.75 + .5 * sin(ph)) * .20 * pat + vec2(-.8, .6) * cos(ph2) * .15 + vec2(.75, .66) * cos(ph3) * .13; g *= .35 + .85 * quick;
    g += vec2(mx.b - m.b, my.b - m.b) / e * (1.0 + 1.5 * quick) + vec2(mx.r - m.r, my.r - m.r) / e * .40;

    const vec2 LONG = vec2(1.15, .50); float T = .46, a1 = fract(t / T), a2 = fract(t / T + .5); vec2 q1 = p - v * T * (a1 - .5), q2 = p - v * T * (a2 - .5) + 31.; float b = abs(a1 * 2. - 1.), f0 = .5, n1 = ns(q1 * LONG), n2 = ns(q2 * LONG); vec2 fine = mix(vec2(ns((q1 + vec2(f0, 0.)) * LONG), ns((q1 + vec2(0., f0)) * LONG)) - n1, vec2(ns((q2 + vec2(f0, 0.)) * LONG), ns((q2 + vec2(0., f0)) * LONG)) - n2, b) / f0, wisp = vec2(mix(f2(q1 * vec2(1.5, .7) + 3.), f2(q2 * vec2(1.5, .7) + 3.), b), mix(n1, n2, b)); g += fine * (.08 + .20 * quick);
    vec3 n = normalize(vec3(-g, 1.)); float depth = min(d, 5.) + .5 * (m.b - .5), shade = 1. - .42 * (1. - smoothstep(-.25, .55, deepAt(p + vec2(-1.25, -.85)) + rag * .6)); vec2 bed = p + g * 1.3; float peb = .55 * ns(bed * 1.7) + .45 * ns(bed * 4.1 + 3.), mud = smoothstep(1.7, 3.6, depth);
    vec3 clear = mix(mix(vec3(.62, .67, .72), mix(vec3(.225, .200, .160), vec3(.110, .128, .128), smoothstep(.35, .75, ns(bed * .42 + 7.))), smoothstep(-.1, .9, depth)) * (.50 + .95 * peb) * (.62 + .42 * lit(n)), sky(n), clamp(.12 + 1.05 * pow(1. - max(dot(n, EYE), 0.), 2.4), 0., .58)), col = mix(clear, muddy(depth, n) * (.86 + .28 * m.b), mud); col += WARM * (gleam(n, 46.) * mix(.16, .30, mud) + gleam(n, 240.) * .75) * shade; col = mix(col, vec3(.90, .92, .95), (1. - mud) * smoothstep(.80, .98, .5 + .5 * sin(ph * 1.7) + .5 * (n1 - .5)) * smoothstep(4., 16., sp) * smoothstep(.3, .55, ns(p * .5 + 3.)) * .55);

    float fo = m.r * 1.15 - .06 + (m.b - .5) * 1.5 + (wisp.x - .5) * .42 * smoothstep(0., .25, m.r) + .13 * (1. - mud) * quick, f = smoothstep(.34, .58, fo) * smoothstep(.02, .16, m.r), thin = smoothstep(.08, .42, fo) * .34 * smoothstep(.0, .12, m.r); vec3 fr = froth(.12 + .30 * wisp.x + .75 * smoothstep(.34, 1.0, fo), normalize(vec3(-g * 1.0 - fine * .25, 1.))); col = mix(col, fr, max(f * .97, thin)); col *= mix(vec3(1.), COOL * 1.25, 1. - shade);

    float face = (1. - smoothstep(-.1, .35, deepAt(p - vec2(0., .95)) + rag)) * smoothstep(1.3, .5, d); col = mix(col, mix(vec3(.55, .63, .77), vec3(.80, .86, .94), ns(p * vec2(1.6, .5))), face * .85); c = mix(c, vec4(col, 1.), in_); }
  o = c * (w.b > .01 ? smoothstep(.01, .11, w.a) : 1.); }`];
const JET = [`${HEAD} ${PUT} layout(location=0) in vec2 pq; layout(location=1) in vec4 v; out vec4 k; void main(){ k = v; gl_Position = put(pq.x, pq.y); }`,
`${HEAD} ${NOISE} ${SUN} in vec4 k; out vec4 o;
void main(){
  float a = k.x, e = k.y, w = k.z, run = e * 9. - t * 5.2, edge = 1. - abs(a), th = fb(vec2(a * w * .9 + e * .7, run * .42)), fine = ns(vec2(a * w * 3.4 + 5., run * 1.15)) * .6 + ns(vec2(a * w * 7. + 9., run * 2.3)) * .4, air = smoothstep(.0, .42, e + (th - .5) * .55);
  vec3 n = normalize(vec3(a * .9, .35, .75)), c = mix(mix(vec3(.10, .125, .125), vec3(.55, .62, .70), smoothstep(.45, .8, fine) * .7 + .25 * smoothstep(.0, -.8, a)), froth(.02 + .62 * fine + .35 * th, n), .25 + .75 * air);
  float al = smoothstep(.0, .42, edge + (th - .5) * (.5 + 1.3 * e)) * mix(1., smoothstep(.26, .52, .62 * fine + .45 * th + .22 * edge - .12 * e), .35 + .65 * air) * (1. - .25 * e) * smoothstep(0., .05, e + .02) * k.w; o = vec4(c * al, al); }`];
const WAVE = [`${HEAD} ${PUT} layout(location=0) in vec4 a; layout(location=1) in vec4 b; layout(location=2) in vec3 n_; out vec3 p, n; out vec4 k; void main(){ p = vec3(a.xy, a.z); n = n_; k = b; gl_Position = put(a.x, a.y - a.z); }`,
`${HEAD} ${NOISE} ${SUN} in vec3 p, n; in vec4 k; out vec4 o; uniform float foot, size, to;

float glass(vec2 f){ return .85 * f2(f * vec2(.40, .085)) + .30 * ns(f * vec2(1.25, .15) + 9.) + .9 * ns(f * vec2(.12, .075) + 4.); }
float heap(vec2 q){ const mat2 R = mat2(.80, .60, -.60, .80); float a = 0., k = .46, v = t * 1.1; for (int i = 0; i < 5; i++) { a += k * abs(2. * ns(q) - 1.); q = R * q * 2.07 + vec2(3.1, 7.7 + v); v *= 1.5; k *= .56; } return a; }
void main(){
  float e = k.x, wh = k.y, on = k.z, high = max(k.w, .01); vec3 N = normalize(n), X = vec3(1., 0., 0.), S = normalize(cross(X, N)); vec2 w = vec2(p.x, p.y - foot);
  float s = p.z * 1.1 - w.y * .62, up = clamp(p.z / high, 0., 1.), tall = smoothstep(1.5, 5., high), back = smoothstep(1.0, 1.10, e);

  { float band = clamp(4. * wh * (1. - wh), 0., 1.), v = up - .42; wh = clamp(wh + band * (1.15 * v * v - .16 + .62 * (f2(vec2(p.x * .11 + 21., s * .16 + t * 1.1)) - .5) + .22 * (ns(vec2(p.x * .5 + 3., s * .5 + t * 3.)) - .5)), 0., 1.); }

  vec2 f = vec2(p.x + to * (.10 * s + .055 * s * s) + .9 * sin(s * .35 + p.x * .21), s - t * 15.); float d = .3, h0 = glass(f); vec2 g = vec2(glass(f + vec2(d, 0.)) - h0, glass(f + vec2(0., d)) - h0) / d * 1.15; vec3 G = normalize(N - g.x * X - g.y * S);
  float st = f2(f * vec2(.55, .10)), fine = ns(f * vec2(1.7, .16) + 9.), thin = exp(-2.7 * (1. - up)) * tall, silt = f2(vec2(p.x * .10 + 4., s * .07 - t * .9));
  vec3 c = mix(vec3(.122, .118, .092), vec3(.262, .246, .168), smoothstep(.0, .7, up)) * (.70 + .34 * st + .34 * silt); c += vec3(.56, .50, .25) * thin * (.42 + .7 * st) * (1. - back);
  c = mix(c, sky(G), clamp(.05 + 1.15 * pow(1. - max(dot(G, EYE), 0.), 2.2), 0., .62)); c += WARM * (gleam(G, 22.) * .30 + gleam(G, 150.) * .30);

  float web = abs(f2(f * vec2(.42, .085) + 2.) - .5) + .30 * abs(ns(f * vec2(1.1, .20) + 31.) - .5), net = smoothstep(.085, .02, web) * smoothstep(.40, .62, f2(f * vec2(.16, .05) + 17.) + .30 * wh + .10 * up); c = mix(c, froth(.42 + .3 * fine, G), net * (.45 + .30 * up) * tall);

  c = mix(c, muddy(1.6, G) * (.8 + .4 * st), back);

  vec2 q = vec2(p.x * .26, (s + t * 13.) * .22) + 1.1 * (vec2(f2(vec2(p.x * .13, s * .12 + t * 1.6)), f2(vec2(p.x * .13 + 9., s * .12 + t * 1.6))) - .5); float m = heap(q), r = .07, run = ns(vec2(p.x * 1.5 + s * .1, (s + t * 19.) * .26)); vec2 gw = vec2(heap(q + vec2(r, 0.)) - m, heap(q + vec2(0., r)) - m) / r * .24; vec3 W = normalize(N * .8 + vec3(0., 0., .7) - gw.x * X - gw.y * S);
  float big = f2(vec2(p.x * .10 + 3., (s + t * 9.) * .085)), lip = smoothstep(.86, 1., up) * (1. - smoothstep(1.04, 1.5, e)), toe = (1. - smoothstep(.0, .13 + .22 * big, e)) * smoothstep(-.15, -.01, e + (m - .36) * .16), wide = clamp(wh + (big - .5) * 5.2 * wh * (1. - wh) + (big - .5) * .5 * wh, 0., 1.), much = max(max(wide * 1.3, smoothstep(.5, .14, on)), max(lip * .92, toe * .8)) * (1. - .8 * smoothstep(1.2, 1.9, e));
  float thick = much + (m - .36) * 1.5 * (1. - .4 * wide) + (run - .5) * .35, fo = smoothstep(.30, .66, thick), bright = clamp(.5 * smoothstep(.06, .62, m) + .26 * lit(W) + .24 * up + .24 * (run - .5) + .9 * (big - .5) - .10, 0., 1.); vec3 fr = mix(vec3(.47, .50, .54), vec3(.76, .80, .86), smoothstep(.05, .42, bright)); fr = mix(fr, vec3(1., .985, .955), smoothstep(.40, .82, bright));
  float over = smoothstep(.01, .16, wh) * smoothstep(.75, .30, wh) * tall, hang = 1. - .10 - over * (.34 + .55 * (ns(vec2(p.x * .55, t * 1.7)) - .5) + .30 * (ns(vec2(p.x * 1.7 + 5., t * 3.1)) - .5)); c *= 1. - .30 * over * smoothstep(hang - .42, hang - .02, up) * (1. - back);
  fo = max(fo, over * smoothstep(hang - .03, hang + .05, up) * (1. - back)); c = mix(c, fr, fo);
  float rag = (m - .36) * .7, side = smoothstep(.12, .22, on + rag * 1.5), a = side * smoothstep(1.9, 1.15, e + rag) * smoothstep(-.02, .06, e + rag * .5) * mix(fo, 1., smoothstep(.05, .16, e)); o = vec4(c * a, a);
  if (e < .08) { float sh = .46 * side * smoothstep(-.34, -.02, e) * (1. - a); o += vec4(vec3(.36, .44, .62) * sh, sh); }
}`];

function program(gl, [v, f], names) {
  const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
  const U = { p }; for (const n of ['box', 't', ...names]) U[n] = gl.getUniformLocation(p, n); return U;
}
export const ACROSS = [-12, 124];
const NX = 58, ROWS = [-0.34, -0.12, 0, 0.12, 0.25, 0.38, 0.5, 0.61, 0.71, 0.8, 0.88, 0.94, 0.98, 1, 1.03, 1.08, 1.16, 1.28, 1.45, 1.65, 1.9], NR = ROWS.length;

export function openWater() {
  const canvas = document.createElement('canvas'), gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: false, powerPreference: 'high-performance' }); if (!gl) return null;
  const pond = program(gl, POND, ['at', 'pic', 'level', 'deep', 'stir', 'come']), road = program(gl, ROAD, ['end', 'melt', 'wide']), drift = program(gl, DRIFT, ['win', 'old', 'way', 'was', 'dt']), seen = program(gl, SEEN, ['win', 'way', 'drift']), jet = program(gl, JET, []), wave = program(gl, WAVE, ['foot', 'size', 'to']), paste = program(gl, PASTE, ['at', 'pic']), ice = program(gl, ICE, ['at', 'pic', 'laid', 'hole', 'swell', 'head', 'cut', 'line']), floe = program(gl, FLOE, ['at', 'pic', 'laid', 'shade']);
  const smooth = T => { gl.bindTexture(gl.TEXTURE_2D, T); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); };
  const tex = im => { let T = pics.get(im); if (!T) { pics.set(im, T = gl.createTexture()); smooth(T); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); } return T; };
  const laid = new Map(), lay = (im, rows, at) => {
    let q = laid.get(im); if (q && (q.n >= rows.length || !rows.length)) { q.at = ++turn; return q.T; } if (!q && laid.size > 2) { const old = [...laid].sort((a, b) => a[1].at - b[1].at)[0]; gl.deleteTexture(old[1].T); laid.delete(old[0]); }
    const w = Math.round(at[2] * ICEBOX), h = Math.round(at[3] * ICEBOX), T = q ? q.T : gl.createTexture(), F = gl.createFramebuffer(), S = gl.createTexture(), was = box; smooth(T); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, F); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, T, 0);
    gl.viewport(0, 0, w, h); gl.disable(gl.BLEND); gl.clearColor(0.86, 0.89, 0.94, 1); gl.clear(gl.COLOR_BUFFER_BIT); box = [at[0], at[2], at[1], at[3]]; use(paste); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(paste.pic, 0); gl.bindVertexArray(quad.a); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    for (const [pic, ...p] of rows) { smooth(S); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic); gl.uniform4f(paste.at, ...p); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    gl.deleteTexture(S); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(F); gl.enable(gl.BLEND); gl.viewport(0, 0, canvas.width, canvas.height); box = was; laid.set(im, { T, n: rows.length, at: ++turn }); return T;
  }, two = (U, im, rows, at) => { const L = lay(im, rows, at); use(U); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, L); gl.uniform1i(U.laid, 1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex(im)); gl.uniform1i(U.pic, 0); gl.uniform4f(U.at, ...at); };
  const vao = f => { const a = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, b); f(); return { a, b }; }, attr = (i, n, stride, at) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride * 4, at * 4); };
  const quad = vao(() => { gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); attr(0, 2, 2, 0); });
  const strip = vao(() => { attr(0, 2, 6, 0); attr(1, 4, 6, 2); }), lane = vao(() => { attr(0, 2, 8, 0); attr(1, 4, 8, 2); attr(2, 2, 8, 6); });
  const FINE = 4, sheetOf = (w, h) => { const T = gl.createTexture(), F = gl.createFramebuffer(); smooth(T); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, F); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, T, 0); return { T, F }; };
  let K = null, some = false;
  const onto = (q, f) => { const was = box; gl.bindFramebuffer(gl.FRAMEBUFFER, q.F); gl.viewport(0, 0, K.w, K.h); box = K.win; f(); box = was; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); };
  const rests = () => { for (const q of [K.way, K.a, K.b]) onto(q, () => { gl.clearColor(0, 0, q === K.way ? 0 : 0.5, 0); gl.clear(gl.COLOR_BUFFER_BIT); }); };
  const bits = vao(() => { attr(0, 4, 10, 0); attr(1, 3, 10, 4); attr(2, 3, 10, 7); });
  const mesh = vao(() => { attr(0, 4, 11, 0); attr(1, 4, 11, 4); attr(2, 3, 11, 8); }), idx = gl.createBuffer(), I = [];
  for (let j = NR - 2; j >= 0; j--) for (let i = 0; i < NX - 1; i++) { const q = j * NX + i; I.push(q, q + 1, q + NX, q + 1, q + NX + 1, q + NX); }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idx); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW); gl.bindVertexArray(null);
  const V = new Float32Array(NX * NR * 11), pics = new Map(); let box = [0, 1, 0, 1], time = 0, turn = 0;
  const use = U => { gl.useProgram(U.p); gl.uniform4f(U.box, ...box); gl.uniform1f(U.t, time); };
  const strips = (U, data) => { gl.bindVertexArray(strip.a); gl.bindBuffer(gl.ARRAY_BUFFER, strip.b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STREAM_DRAW); gl.drawArrays(gl.TRIANGLE_STRIP, 0, data.length / 6); };
  const it = { canvas, gl, fine: 1, lost: () => gl.isContextLost(),
    begin(top, tall, dots, t) {
      const p = max(1.5, dots * it.fine), w = Math.round(ACROSS[1] * p), h = Math.ceil(tall * p); if (canvas.width !== w || canvas.height < h || canvas.height > h + 64) { canvas.width = w; canvas.height = h + 16; }
      box = [ACROSS[0], ACROSS[1], top, canvas.height / p]; const gone = t - (it.at ?? t); it.at = t; it.dt = gone > 0 && gone < 0.3 ? min(gone, 0.05) : 0; time = t % 1000;
      { const h = Math.ceil((box[3] + 4) * FINE), w = ACROSS[1] * FINE; if (!K || K.h < h) { if (K) for (const q of [K.way, K.a, K.b]) { gl.deleteTexture(q.T); gl.deleteFramebuffer(q.F); } K = { w, h: h + 24, way: sheetOf(w, h + 24), a: sheetOf(w, h + 24), b: sheetOf(w, h + 24), win: [0, 1, 0, 1], old: null, wet: 0 }; rests(); } else if (gone < 0 || gone > 2) { rests(); K.wet = 0; }
        K.old = K.win; K.win = [ACROSS[0], ACROSS[1], Math.floor(top) - 2, K.h / FINE]; some = false; } gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST); return box;
    },
    pond(im, at, level, deep, stir = 0, come = -1) {
      use(pond); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex(im)); gl.uniform1i(pond.pic, 0); gl.uniform4f(pond.at, ...at); gl.uniform1f(pond.level, level); gl.uniform1f(pond.deep, deep); gl.uniform1f(pond.stir, stir); gl.uniform1f(pond.come, come); gl.bindVertexArray(quad.a); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    ice(im, rows, at, q) {
      two(ice, im, rows, at); gl.uniform4fv(ice.hole, new Float32Array(q.hole)); gl.uniform4f(ice.swell, ...q.swell); gl.uniform2f(ice.head, ...q.head); gl.uniform4f(ice.line, ...q.line); gl.uniform1fv(ice.cut, new Float32Array(q.cut)); gl.bindVertexArray(quad.a); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    floes(im, rows, at, D, shade = 0) { two(floe, im, rows, at); gl.uniform1f(floe.shade, shade); gl.bindVertexArray(bits.a); gl.bindBuffer(gl.ARRAY_BUFFER, bits.b); gl.bufferData(gl.ARRAY_BUFFER, D, gl.STREAM_DRAW); gl.drawArrays(gl.TRIANGLES, 0, D.length / 10); },
    run(P, pace = 9, wide = false, melt = 0) {
      if (P.length < 2) return; const D = new Float32Array(P.length * 16), E = [[], []]; let o = 0;
      P.forEach(([x, y, w], i) => { const a = P[max(0, i - 1)], b = P[min(P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, e = wide ? w + 1.6 : w * 1.35 + 1.6; for (const q of [0, 1]) E[q].push([x + (q * 2 - 1) * dy / l * e, y - (q * 2 - 1) * dx / l * e]); });
      P.forEach(([, , w, k, s], i) => { for (const q of [0, 1]) { const L = E[q], a = L[max(0, i - 1)], b = L[min(L.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; D.set([L[i][0], L[i][1], s, q * 2 - 1, w, k, dx / l * pace, dy / l * pace], o); o += 8; } });
      onto(K.way, () => { if (!some) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); some = true; } gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE); use(road); gl.uniform1f(road.end, P.at(-1)[4]); gl.uniform1f(road.melt, melt); gl.uniform1f(road.wide, wide ? 1 : 0); gl.bindVertexArray(lane.a); gl.bindBuffer(gl.ARRAY_BUFFER, lane.b); gl.bufferData(gl.ARRAY_BUFFER, D, gl.STREAM_DRAW); gl.drawArrays(gl.TRIANGLE_STRIP, 0, D.length / 8); gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); });
    },
    settle() {
      if (some) K.wet = 30; else { if (K.wet <= 0) return; K.wet -= it.dt; onto(K.way, () => { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }); }
      const at = (U, n, k, T) => { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, T); gl.uniform1i(U[n], k); }, box4 = b => [b[0], b[2], b[1], b[3]];
      onto(K.b, () => { gl.disable(gl.BLEND); use(drift); at(drift, 'way', 0, K.way.T); at(drift, 'was', 1, K.a.T); gl.uniform4f(drift.win, ...box4(K.win)); gl.uniform4f(drift.old, ...box4(K.old)); gl.uniform1f(drift.dt, it.dt); gl.bindVertexArray(quad.a); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.enable(gl.BLEND); }); [K.a, K.b] = [K.b, K.a];
      use(seen); at(seen, 'way', 0, K.way.T); at(seen, 'drift', 1, K.a.T); gl.uniform4f(seen.win, ...box4(K.win)); gl.bindVertexArray(quad.a); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.activeTexture(gl.TEXTURE0);
    },
    jet(x, y, z, vx, vy, z1, fall, w, k, top = 0) {
      const N = 14, D = new Float32Array(N * 12); let o = 0; const at = e => { const s = e * fall; return [x + vx * s, y + vy * s - (z + (z1 - z) * e * e)]; };
      for (let i = 0; i < N; i++) { const e = top + (1 - top) * i / (N - 1), p = at(e), b = at(min(1, e + 0.05)), a = at(max(0, e - 0.05)), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, wide = (w[0] + (w[1] - w[0]) * e ** 1.3); for (const q of [-1, 1]) { D.set([p[0] + q * dy / l * wide, p[1] - q * dx / l * wide, q, e, wide, k], o); o += 6; } }
      use(jet); strips(jet, D);
    },
    wave(F, foot, T, size, x0, x1, to = 0) {
      const W = NX * 11;
      for (let i = 0; i < NX; i++) {
        const x = x0 + (x1 - x0) * i / (NX - 1), q = F(x), rough = q.white, lump = 0.55 * sin(x * 0.55 + time * 5.1) + 0.45 * sin(x * 0.93 - time * 6.3 + 1.7), high = q.high * (1 + 0.10 * rough * lump) + 0.25 * sin(x * 0.4 + time * 2.4) * q.on, long = q.high * 1.15 + 1.5, y0 = foot + q.back + rough * 0.9 * sin(x * 0.7 - time * 4.4) + q.on * (0.7 * sin(x * 0.23 + time * 2.1) + 0.4 * sin(x * 0.61 - time * 3.7 + 1));
        for (let j = 0; j < NR; j++) {
          const e = ROWS[j], o = (j * NX + i) * 11; let y, z, on = q.on, wh = q.white;
          if (e <= 0) { y = y0 - e * (6 + 3 * rough) * min(1, q.high / 4); z = 0; }
          else if (e <= 1) { const a = e * PI / 2, st = 1 - rough * 0.55; y = y0 - long * sin(a); z = high * ((1 - cos(a)) * st + (1 - st) * sin(a) ** 0.8); if (rough) z += rough * 0.6 * sin(x * 1.1 + e * 9 - time * 9) * sin(a * 2); }
          else { const d = (e - 1) * 12; y = y0 - long - d; const low = 1.6; z = low * T(x, y) + max(0, high - low) * Math.exp(-d / 7); on = max(T(x, y), q.on * Math.exp(-d / 5)); wh *= Math.exp(-d / 12); }
          V[o] = x; V[o + 1] = y; V[o + 2] = z; V[o + 3] = 0; V[o + 4] = e; V[o + 5] = wh; V[o + 6] = on; V[o + 7] = high;
        }
      }
      for (let j = 0; j < NR; j++) for (let i = 0; i < NX; i++) {
        const o = (j * NX + i) * 11, l = (j * NX + max(0, i - 1)) * 11, r = (j * NX + min(NX - 1, i + 1)) * 11, a = max(0, j - 1) * W + i * 11, b = min(NR - 1, j + 1) * W + i * 11;
        const ux = V[r] - V[l], uy = V[r + 1] - V[l + 1], uz = V[r + 2] - V[l + 2], vx = V[a] - V[b], vy = V[a + 1] - V[b + 1], vz = V[a + 2] - V[b + 2], X = uy * vz - uz * vy, Y = uz * vx - ux * vz, Z = ux * vy - uy * vx, m = sqrt(X * X + Y * Y + Z * Z) || 1; V[o + 8] = X / m; V[o + 9] = Y / m; V[o + 10] = Z / m;
      }
      use(wave); gl.uniform1f(wave.foot, foot); gl.uniform1f(wave.size, size); gl.uniform1f(wave.to, to); gl.bindVertexArray(mesh.a); gl.bindBuffer(gl.ARRAY_BUFFER, mesh.b); gl.bufferData(gl.ARRAY_BUFFER, V, gl.STREAM_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idx); gl.drawElements(gl.TRIANGLES, I.length, gl.UNSIGNED_SHORT, 0);
    } };
  return it;
}
export function plainWater() {
  const canvas = document.createElement('canvas'), g = canvas.getContext('2d'), seen = new Map(); if (!g) return null; let k = 1, x0 = 0, y0 = 0, time = 0; const X = x => (x - x0) * k, Y = q => (q - y0) * k;
  const shape = (L, R) => { g.beginPath(); L.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); for (let i = R.length - 1; i >= 0; i--) g.lineTo(X(R[i][0]), Y(R[i][1])); g.closePath(); };
  const wet = (im, level, deep) => {
    const n = Math.round(clamp(level / deep, 0, 1) * 12); let L = seen.get(im); if (!L) seen.set(im, L = []); if (L[n]) return L[n]; const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const q = c.getContext('2d'); q.drawImage(im, 0, 0);
    const D = q.getImageData(0, 0, c.width, c.height), d = D.data; for (let i = 0; i < d.length; i += 4) { const a = d[i] * ss((d[i + 1] / 255 - n / 12) * 9 + (n ? 0 : 1)); d[i] = 46; d[i + 1] = 50; d[i + 2] = 50; d[i + 3] = a; } q.putImageData(D, 0, 0); return (L[n] = c);
  };
  const iced = (im, rows, at) => { let c = seen.get('ice' + at); if (c && c.n >= rows.length) return c.c; c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const q = c.getContext('2d'), e = c.width / at[2]; q.drawImage(im, 0, 0); { const D = q.getImageData(0, 0, c.width, c.height), d = D.data; for (let i = 0; i < d.length; i += 4) d[i + 3] = d[i]; q.putImageData(D, 0, 0); } q.globalCompositeOperation = 'source-atop'; for (const [p, x, y, w, h] of rows) q.drawImage(p, (x - at[0]) * e, (y - at[1]) * e, w * e, h * e); seen.set('ice' + at, { c, n: rows.length }); return c; };
  return { canvas, gl: null, fine: 1, lost: () => false,
    begin(top, tall, dots, t) { k = min(4, dots); const w = Math.round(ACROSS[1] * k), h = Math.ceil(tall * k); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } g.clearRect(0, 0, w, h); x0 = ACROSS[0]; y0 = top; time = t; },
    pond(im, at, level, deep) { g.drawImage(wet(im, level, deep), X(at[0]), Y(at[1]), at[2] * k, at[3] * k); },
    ice(im, rows, at, q) {
      const I = iced(im, rows, at), put = dy => g.drawImage(I, X(at[0]), Y(at[1] + dy), at[2] * k, at[3] * k), [tip, from, slid, on] = q.line, C = []; if (on) for (let j = 0; j < 53; j++) { const x = j * 2 - 1; if ((x - tip) * from > 0) C.push([x, q.cut[j]]); }
      if (on && slid > 0.1 && C.length > 1) { const half = (y, dy) => { g.save(); g.beginPath(); g.moveTo(X(-20), Y(y)); C.forEach(p => g.lineTo(X(p[0]), Y(p[1] + dy))); g.lineTo(X(130), Y(C.at(-1)[1] + dy)); g.lineTo(X(130), Y(y)); g.closePath(); g.clip(); put(dy); g.restore(); }; g.drawImage(wet(im, 0, 7), X(at[0]), Y(at[1]), at[2] * k, at[3] * k); half(at[1] - 40, 0); g.save(); g.beginPath(); g.rect(0, 0, canvas.width, Y(at[1] + at[3] - 1)); g.clip(); half(at[1] + at[3] + 40, slid); g.restore(); }
      else { put(0); if (C.length > 1) {
        const w = Math.ceil(at[2] * k), h = Math.ceil(at[3] * k), c = seen.get('cut') || document.createElement('canvas'), q2 = c.getContext('2d'); seen.set('cut', c); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } else q2.clearRect(0, 0, w, h);
        for (const [wide, color] of [[1.6, '#eefaff'], [0.6, '#0d2c36']]) { q2.strokeStyle = color; q2.lineWidth = wide * k; q2.lineJoin = 'round'; q2.beginPath(); C.forEach((p, i) => (i ? q2.lineTo((p[0] - at[0]) * k, (p[1] - at[1]) * k) : q2.moveTo((p[0] - at[0]) * k, (p[1] - at[1]) * k))); q2.stroke(); }
        q2.globalCompositeOperation = 'destination-in'; q2.drawImage(wet(im, 0, 7), 0, 0, w, h); q2.globalCompositeOperation = 'source-over'; g.drawImage(c, X(at[0]), Y(at[1])); } }
      if (slid < 5) for (let i = 0; i < 12; i += 4) if (q.hole[i + 2] > 0) { g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#1d2c31'; g.beginPath(); g.ellipse(X(q.hole[i]), Y(q.hole[i + 1]), q.hole[i + 2] * 0.9 * k, q.hole[i + 3] * 0.9 * k, 0, 0, 2 * PI); g.fill(); g.restore(); }
    },
    floes(im, rows, at, D, shade = 0) {
      const I = iced(im, rows, at), e = I.width / at[2]; let paint = null; try { paint = g.createPattern(I, 'no-repeat'); } catch {  } g.save();
      const go = (i, j) => { g.beginPath(); for (; i < j; i += 30) { g.moveTo(X(D[i]), Y(D[i + 1])); g.lineTo(X(D[i + 10]), Y(D[i + 11])); g.lineTo(X(D[i + 20]), Y(D[i + 21])); g.closePath(); } g.fill(); };
      for (let i = 0; i < D.length;) {
        let j = i + 30; const top = D[i + 5] < 0.5; while (j < D.length && (D[j + 5] < 0.5) === top && (!top || (D[j] === D[i] && D[j + 1] === D[i + 1]))) j += 30; g.globalAlpha = clamp(D[i + 8], 0, 1);
        if (shade) { g.fillStyle = `rgba(8,30,38,${shade * 0.7})`; if (top) go(i, j); } else if (!top) { g.fillStyle = '#7d9db0'; go(i, j); } else if (paint) {
          const [px, py, u, v] = [D[i], D[i + 1], D[i + 2] - at[0], D[i + 3] - at[1]], a = D[i + 12] - at[0] - u, b = D[i + 13] - at[1] - v, c = D[i + 22] - at[0] - u, d = D[i + 23] - at[1] - v, z = a * d - b * c; if (Math.abs(z) > 1e-4) { const A = D[i + 10] - px, B = D[i + 11] - py, C = D[i + 20] - px, E = D[i + 21] - py, m = [(A * d - C * b) / z, (B * d - E * b) / z, (C * a - A * c) / z, (E * a - B * c) / z]; paint.setTransform(new DOMMatrix([m[0] * k / e, m[1] * k / e, m[2] * k / e, m[3] * k / e, X(px - m[0] * u - m[2] * v), Y(py - m[1] * u - m[3] * v)])); g.fillStyle = paint; go(i, j); }
        }
        i = j;
      } g.restore(); },
    run(P, pace = 9, wide = false) {
      if (P.length < 2) return; const side = (e, m) => P.map(([x, y, w], i) => { const a = P[max(0, i - 1)], b = P[min(P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [x + e * dy / l * (w + m), y - e * dx / l * (w + m)]; });
      g.fillStyle = 'rgba(128,150,196,.45)'; shape(side(1, 0.7), side(-1, 0.7)); g.fill(); g.fillStyle = '#343c39'; shape(side(1, 0), side(-1, 0)); g.fill();
      if (!wide) { const q = P.at(-1); g.beginPath(); g.arc(X(q[0]), Y(q[1]), q[2] * k, 0, 2 * PI); g.fill(); }
      g.strokeStyle = 'rgba(226,240,246,.75)'; g.lineCap = 'round'; const bit = n => { const h = sin(n * 127.1) * 43758.5453; return h - Math.floor(h); }; for (let i = 0; i < P.length - 1; i++) { const [x, y, w, white] = P[i], b = P[i + 1], n = wide ? 9 : 3; for (let j = 0; j < n + (white > 0.4 ? n : 0); j++) { const t = (time * pace * 0.09 + bit(i * 31 + j)) % 1, e = 1.7 * (bit(i * 17 + j * 5) - 0.5), t2 = min(1, t + 0.12 + 0.2 * bit(j + i * 3)); g.lineWidth = (0.2 + 0.45 * bit(i + j * 11)) * (1 + max(0, white)) * k; g.beginPath(); g.moveTo(X(x + (b[0] - x) * t + e * w), Y(y + (b[1] - y) * t)); g.lineTo(X(x + (b[0] - x) * t2 + (e + 0.12 * (bit(j) - 0.5)) * w), Y(y + (b[1] - y) * t2)); g.stroke(); } }
    },
    settle() {},
    jet(x, y, z, vx, vy, z1, fall, w, much) { g.save(); g.globalAlpha = 0.8 * much; g.strokeStyle = '#d5edf4'; g.lineCap = 'round'; for (let i = 0; i < 10; i++) { const at = e => [x + vx * e * fall, y + vy * e * fall - (z + (z1 - z) * e * e)], a = at(i / 10), b = at((i + 1) / 10); g.lineWidth = 2 * (w[0] + (w[1] - w[0]) * (i / 10) ** 1.3) * k; g.beginPath(); g.moveTo(X(a[0]), Y(a[1])); g.lineTo(X(b[0]), Y(b[1])); g.stroke(); } g.restore(); },
    wave(F, foot, T, size, from, to) {
      const N = 44; let was = null; for (let i = 0; i <= N; i++) { const x = from + (to - from) * i / N, q = F(x), y = foot + q.back, now = { x, y, top: y - q.high * 1.15 - 1.5 - q.high, on: q.on, white: q.white };
        if (was && now.on > 0.05) { const f = g.createLinearGradient(0, Y(now.y), 0, Y(now.top)), w = now.white > 0.5; f.addColorStop(0, w ? '#cfdfea' : '#0f3a42'); f.addColorStop(w ? 0.5 : 0.75, w ? '#f4f9fc' : '#3a9a92'); f.addColorStop(1, w ? '#ffffff' : '#a9e4d4'); g.fillStyle = f; shape([[was.x - 0.1, was.y], [now.x + 0.1, now.y]], [[was.x - 0.1, was.top], [now.x + 0.1, now.top]]); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 0.9 * k; g.lineCap = 'round'; for (const at of ['y', 'top']) { g.beginPath(); g.moveTo(X(was.x), Y(was[at])); g.lineTo(X(now.x), Y(now[at])); g.stroke(); } } was = now; }
    } };
}
import { lateness, noChip } from './slalomheadshow.js';
import { resting } from './slalomrest.js';
export const WATER = { any: false, it: null, plain: null, off: false, lost: 0, late: null };
resting(() => { const it = WATER.it; WATER.it = null; return it && it.gl; });
export function theWater() {
  if (typeof document === 'undefined') return null; if (WATER.off) return (WATER.plain ||= plainWater());
  if (WATER.it && WATER.it.lost()) { WATER.it = null; if (WATER.lost++ > 2) WATER.off = true; }
  if (!WATER.it && !WATER.off) try { WATER.it = openWater(); if (!WATER.it || (!WATER.any && noChip(WATER.it.gl))) { WATER.it = null; WATER.off = true; } else WATER.late = lateness({ least: 40 }); } catch (e) { WATER.it = null; WATER.off = true; WATER.why = String((e && e.message) || e); }
  return WATER.it || (WATER.off ? (WATER.plain ||= plainWater()) : null);
}
export const pace = now => { const b = WATER.it; if (b && !WATER.any && WATER.late(now) && b.fine > 0.5) b.fine -= 0.15; };
