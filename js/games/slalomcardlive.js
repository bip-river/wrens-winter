export const ZOOM = 0.92;
import { resting } from './slalomrest.js';
const live = new Set();
resting(() => { const a = [...live]; live.clear(); return a; });
const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

const VS = `attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}`;
const FS = `precision highp float;varying vec2 v;uniform sampler2D B,P,D;uniform vec2 tip;uniform float t,mid,deep;uniform vec4 bird,her,fire,sky;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float dn(vec2 q){return texture2D(D,vec2(clamp(q.x,.004,.996)*.5,q.y)).r;}
float df(vec2 q){return texture2D(D,vec2(.5+clamp(q.x,.004,.996)*.5,q.y)).r;}
void main(){
  vec2 s=tip*deep,uv=.5+(v-.5)*${ZOOM};

  vec2 q=uv-s*(1.-mid);float z=1.;
  for(int i=0;i<40;i++){if(dn(q)>=z)break;z-=.025;q+=s*.025;}
  q=uv+s*(mid-max(dn(q),z));

  if(bird.z>0.){vec2 b=(q-bird.xy)/bird.z;float in_=smoothstep(1.,.7,abs(b.x))*smoothstep(1.6,1.2,-b.y)*smoothstep(.12,-.05,b.y),c=mod(t,5.3),k=exp(-pow((c-1.2)*7.,2.))+exp(-pow((c-1.62)*7.,2.))+.8*exp(-pow((c-4.1)*6.,2.));q.y+=in_*b.y*bird.z*.17*k;q.x+=in_*smoothstep(0.,1.,-b.y)*sin(t*.9)*.03*bird.z*bird.w;}

  if(her.z>0.){vec2 b=(q-her.xy)/her.z;q-=exp(-dot(b,b)*1.8)*b*her.z*her.w*(.5+.5*sin(t*1.45));}
  vec4 near=texture2D(P,q);

  vec2 o=uv;for(int i=0;i<4;i++)o=uv+s*(mid-df(o));q=o;
  float glow=0.;

  if(fire.z>0.){vec2 b=vec2((q.x-fire.x)/fire.z,(fire.y-q.y)/fire.w);float in_=smoothstep(.95,.5,abs(b.x))*smoothstep(-.05,.25,b.y)*smoothstep(1.,.62,b.y);vec3 lit=texture2D(B,q).rgb;in_*=smoothstep(.30,.62,max(lit.g*1.25,(texture2D(B,q+vec2(0.,fire.w*.06)).g)*1.25));vec2 f=vec2(b.x*3.5,b.y*2.4-t*1.5);q+=in_*vec2(n(f)-.5,(n(f+7.3)-.5)*1.4)*vec2(fire.z*.36,fire.w*.30)*(.3+b.y);glow=in_*(n(vec2(t*4.1,1.))*.22-.08);}
  vec3 c=texture2D(B,q).rgb;

  if(sky.w>0.){float up=smoothstep(sky.y,sky.x,o.y)*smoothstep(.16,.04,df(o));if(up>0.){float a=n(vec2(o.x*3.2-t*.16,o.y*1.1+t*.05)),b=n(vec2(o.x*7.5+t*.22,o.y*.8));vec2 w=q+up*sky.z*vec2((a-.5)*1.5+(b-.5)*.5,(n(vec2(o.x*2.3-t*.11,3.7))-.5)*1.1);vec3 e=texture2D(B,w).rgb;e*=1.+up*sky.w*((b-.5)*.9+(n(vec2(o.x*22.-t*.6,o.y*.6))-.5)*.5);c=mix(c,e,up);}}
  gl_FragColor=vec4(c*(1.+glow)*(1.-near.a)+near.rgb,1.);
}`;

export class Live {
  constructor({ back, near, depth }, what = {}) {
    this.ok = false; const c = this.c = sheet(8, 8), g = this.g = depth && c.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: true, premultipliedAlpha: false }); if (!g) return;
    try {
      const mk = (k, s) => { const q = g.createShader(k); g.shaderSource(q, s); g.compileShader(q); if (!g.getShaderParameter(q, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(q)); return q; };
      const p = g.createProgram(); g.attachShader(p, mk(g.VERTEX_SHADER, VS)); g.attachShader(p, mk(g.FRAGMENT_SHADER, FS)); g.bindAttribLocation(p, 0, 'a'); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p)); g.useProgram(p);
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
      [back, near, depth].forEach((q, i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, i === 1); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, q); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); });
      const at = n => g.getUniformLocation(p, n); g.uniform1i(at('B'), 0); g.uniform1i(at('P'), 1); g.uniform1i(at('D'), 2); for (const k of ['bird', 'her', 'fire', 'sky']) g.uniform4fv(at(k), what[k] || [0, 0, 0, 0]);
      g.uniform1f(at('mid'), what.mid ?? 0.5); g.uniform1f(at('deep'), what.deep ?? 0.05); this.at = { tip: at('tip'), t: at('t') }; live.add(g); this.ok = true;
    } catch { this.ok = false; }
  }
  draw(t, tip, w, h) {
    const g = this.g, c = this.c; w = Math.round(w); h = Math.round(h); if (!this.ok || g.isContextLost()) return null;
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; g.viewport(0, 0, w, h); }
    g.uniform2f(this.at.tip, tip.x, tip.y); g.uniform1f(this.at.t, t); g.drawArrays(g.TRIANGLES, 0, 3); return c;
  }
  drop() { if (this.g) { live.delete(this.g); const x = this.g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } this.ok = false; }
}
