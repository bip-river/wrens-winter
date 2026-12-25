import { play as sfx } from '../core/sfx.js';
import { keep } from './slalompalette.js';

export const HEAD = { look: 'real', paint: 1, sun: 1, rim: 1, lens: 1, freckle: 1, blush: 1, lash: 1, size: 1, wind: 1, snow: 1, helmet: 'brass', braids: 'one', sound: true, any: false };
export function setHead(o = {}) { for (const k of Object.keys(HEAD)) if (typeof o[k] === typeof HEAD[k]) HEAD[k] = o[k]; if (HER.head) Object.assign(HER.head.look, looks()); return HEAD; }
const looks = () => ({ paint: HEAD.paint, stroke: Math.min(1.4, HEAD.paint), sun: HEAD.sun, rim: HEAD.rim, lens: HEAD.lens, freckle: HEAD.freckle, blush: HEAD.blush, lash: HEAD.lash, helmet: HEAD.helmet, braids: HEAD.braids });
const HER = { head: null, canvas: null, loading: null, failed: false, node: null };
try {
  const h = typeof location !== 'undefined' ? decodeURIComponent('') : '', m = h.match(/[#&]head=(\{[^}]*\})/);
  if (m) setHead(JSON.parse(m[1]));
} catch {  }

const VIEW = [1.6, 0.36, 0];
const can = () => typeof document !== 'undefined' && typeof DecompressionStream !== 'undefined' && typeof WebGL2RenderingContext !== 'undefined';
export const headOn = () => HEAD.look === 'real' && !HER.failed && can();

const LIGHT = {
  low: { sun: [-0.84, 0.28, 0.50], sunC: [1.18, 0.86, 0.80], skyC: [0.40, 0.45, 0.62], gndC: [0.40, 0.40, 0.50], horC: [0.12, 0.08, 0.09], rim: [-0.8, 0.2, -0.6], rimC: [1.8, 1.15, 1.0] },
  day: { sun: [-0.80, 0.37, 0.57], sunC: [1.70, 1.22, 0.84], skyC: [0.31, 0.40, 0.60], gndC: [0.38, 0.39, 0.50], horC: [0.10, 0.07, 0.05], rim: [-0.78, 0.25, -0.62], rimC: [2.6, 1.7, 1.0] },
  glow: { sun: [-0.80, 0.34, 0.57], sunC: [0.66, 0.48, 0.46], skyC: [0.27, 0.29, 0.43], gndC: [0.24, 0.22, 0.31], horC: [0.10, 0.07, 0.09], rim: [-0.8, 0.3, -0.6], rimC: [0.70, 0.44, 0.44] },
  dusk: { sun: [-0.80, 0.40, 0.55], sunC: [0.35, 0.31, 0.42], skyC: [0.18, 0.21, 0.38], gndC: [0.13, 0.16, 0.30], horC: [0.07, 0.06, 0.10], rim: [-0.8, 0.3, -0.6], rimC: [0.32, 0.27, 0.46] },
  moon: { sun: [-0.62, 0.62, 0.52], sunC: [0.30, 0.36, 0.50], skyC: [0.12, 0.17, 0.30], gndC: [0.11, 0.15, 0.24], horC: [0.04, 0.05, 0.08], rim: [-0.7, 0.45, -0.6], rimC: [0.36, 0.48, 0.72] },
  stars: { sun: [-0.45, 0.75, 0.5], sunC: [0.24, 0.31, 0.33], skyC: [0.13, 0.17, 0.24], gndC: [0.09, 0.11, 0.18], horC: [0.03, 0.06, 0.07], rim: [-0.6, 0.5, -0.6], rimC: [0.14, 0.50, 0.40] },
};
const mixed = (a, b, k) => Object.fromEntries(Object.keys(a).map(n => [n, a[n].map((v, i) => v + (b[n][i] - v) * k)]));
export const lightOn = (kind, sun = 1) => { const k = Math.max(0, Math.min(1, (sun - 0.4) / 0.45)); return kind === 'dusk' ? mixed(LIGHT.glow, LIGHT.dusk, k) : kind === 'day' || !LIGHT[kind] || kind === 'glow' || kind === 'low' ? mixed(LIGHT.low, LIGHT.day, k) : LIGHT[kind]; };

export const noChip = gl => { const x = gl.getExtension('WEBGL_debug_renderer_info'); return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER))); };
const GL = { alpha: true, premultipliedAlpha: true, antialias: false };

export function warmHead() {
  if (!headOn() || HER.loading) return HER.loading;
  const idle = () => new Promise(ok => { const c = new MessageChannel(); requestAnimationFrame(() => { c.port1.onmessage = ok; c.port2.postMessage(0); }); setTimeout(ok, 60); });
  return (HER.loading = (async () => {
    const c = Object.assign(document.createElement('canvas'), { className: 'sl-head' }), gl = c.getContext('webgl2', GL); if (!gl || (!HEAD.any && noChip(gl))) throw new Error('no WebGL 2, or none worth having');
    const [{ makeHead }, move, buf] = await Promise.all([import('./slalomhead.js'), import('./slalomheadmove.js'),
      fetch('assets/wren/head.bin').then(r => { if (!r.ok) throw new Error('no head'); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); })]);
    c.setAttribute('aria-hidden', 'true');
    c.width = 468; c.height = 366;
    const head = await makeHead(c, buf, { view: VIEW, look: looks(), breathe: idle });
    if (!head) throw new Error('no WebGL 2');
    c.addEventListener('webglcontextlost', () => { HER.head = null; HER.loading = null; if (HER.lost++ > 2) HER.failed = true; });
    Object.assign(HER, { head, canvas: c, move }); return head;
  })().catch(e => { HER.failed = true; HER.why = String(e && e.message || e); return null; }));
}
HER.lost = 0; HER.ease = 0;
export const herHead = HER;

const EASE = [[1, 0], [0.75, 0], [0.6, 1000 / 20], [0.5, 1000 / 12]]; let ease = 0;
export function pictures({ over = 900 } = {}) {
  let was = 0, sum = 0, n = 0, most = 0; const again = () => { sum = n = most = 0; };
  return now => {
    const d = now - was; was = now; if (d <= 0 || d > 2000) { again(); return 0; }
    sum += d; n++; most = Math.max(most, d); if (sum < over || n < 3) return 0;
    const rate = (n - 1) / (sum - most) * 1000; again(); return rate;
  };
}
export function lateness({ least = 21, over = 900 } = {}) { const rate = pictures({ over }); return now => { const r = rate(now); return r > 0 && r < least; }; }

export function headIn(node, sky = {}) {
  const env = lightOn(sky.kind, sky.sun), it = { state: 'wait', wait: () => EASE[ease][1] }; let follow = null, was = 0, W = 0, H = 0, big = 0, sharp = 0, heard = {};
  const p = HER.head ? Promise.resolve(HER.head) : warmHead() || Promise.resolve(null);
  p.then(async head => {
    if (it.state !== 'wait') return; if (!head || !HER.head) { it.state = 'no'; return; }
    const seen = Promise.resolve(sky.scene).catch(() => null).then(pic => { if (pic && it.state !== 'no' && HER.head === head) head.see(pic); });
    await Promise.race([seen, new Promise(ok => setTimeout(ok, 400))]);
    if (it.state !== 'wait' || !HER.head) return;
    HER.node = node; follow = HER.move.follow(); node.replaceChildren(HER.canvas); node.classList.add('real'); it.state = 'on';
  });
  it.draw = (m, t) => {
    if (HER.node !== node || !HER.head) { it.state = 'no'; return false; }
    const c = HER.canvas, w = node.clientWidth, h = node.clientHeight; if (!w || !h) return true;
    if (w !== W || h !== H || big !== HEAD.size || sharp !== EASE[ease][0]) { W = w; H = h; big = HEAD.size; sharp = EASE[ease][0]; const q = sharp * Math.min(Math.min(3, window.devicePixelRatio || 1) * Math.max(1, HEAD.size), 1500 / (w * VIEW[0])); c.style.setProperty('--her', HEAD.size); c.width = Math.round(w * VIEW[0] * q); c.height = Math.round(h * (1 + VIEW[1]) * q); }
    const s = follow({ ...HER.move.stateOf(m), t, breeze: HEAD.wind, settle: HEAD.snow }, Math.max(0, Math.min(0.1, t - was))); was = t; HER.head.draw(s, env);
    if (HEAD.sound) hear(m, heard);
    return true;
  };
  const isLate = lateness(); it.pace = now => { if (HEAD.any || !isLate(now)) return; if (ease < EASE.length - 1) HER.ease = ++ease; else { HER.failed = true; it.stop(); } };
  it.stop = () => { it.state = 'no'; if (HER.node === node) { HER.node = null; if (HER.head) HER.head.rest(); } };
  return it;
}

function hear(m, h) {
  const once = (k, on, f) => { if (on && !h[k]) { h[k] = 1; f(); } else if (!on) h[k] = 0; };
  const b = m.bird && m.bird.k;
  once('in', b > 0.1 && b < 0.3, () => sfx('alight', { gain: 0.8 })); once('call', b > 0.46 && b < 0.7, () => sfx('tek', { gain: 0.8 })); once('out', b > 0.79, () => sfx('feathers', { gain: 0.8 }));
  once('clump', m.clump > 0.42 && m.clump < 0.7, () => sfx('thud1', { gain: 0.35 }));
  once('mitt', m.mitt && m.mitt.k > 0.7, () => sfx('silk', { gain: 0.3 }));
}

export async function sceneOf(M, sun = 1) {
  if (!M) return null; await M.loading; if (!M.ready) return null;
  const c = Object.assign(document.createElement('canvas'), { width: 512, height: 256 }), g = c.getContext('2d'), s = 512 / 920;
  g.translate(512, 0); g.scale(-1, 1); g.translate(0, -358 * s + 46);
  keep(() => M.draw(g, 512, 1300 * s, 1, 3, 0, sun, 1), null, []);
  return c;
}
