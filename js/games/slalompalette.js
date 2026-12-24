
export const PALETTE = {
  light: { hue: 255, amount: 0.2 },
  cmax: 0.05,
  contrast: 1,

  accent: '#e0452c',
  accentNight: '#ff6a4d',

  gateRed: '#99635c',
  gateBlue: '#3e4c63',

  state: '#51657a',
  gold: '#b8a987',

  snow: '#f7f9fb', snowLo: '#e3eaf0', slope: '#e6ecf1', ink: '#16263a', inkSoft: '#5a6878',
  felt: '#16263a', feltHi: '#24384f', night: '#0f1a2b', navy: '#2d5f86',
};

const FAMILIES = {
  gateRed: ['a52a21'],
  gateBlue: ['213a5c'],
  state: ['c8322a', 'b3271f', 'a8271f', 'a3261e', 'a92820', 'b8322a', 'ff7a6e', 'ff8a7c', 'ff5a4e', 'ff9a90', 'ff8a80', 'ff7a6b', 'd8322a', 'b3302a'],
  gold: ['d9a63a', 'e8c23a', 'ffd54a', 'e7b84a', 'c9962e', 'f2c230', 'd6a417', 'ffd84a', 'ffd84d', 'e1ad32', 'f2c84b', 'd8a93a', 'e6b94a', 'f3c623', 'f6c62e', 'd99a1a', 'ecc45a', 'f3cf63', 'b88a1f', 'a8781a', 'c39a3e'],
};
export const NEXT = '#fe01fe';
const ACT = 'fe02fe';

const lin = c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const gam = c => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
export function toLab(r, g, b) {
  r = lin(r / 255); g = lin(g / 255); b = lin(b / 255);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
function toRgb(L, a, b) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const R = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, G = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, B = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;
  return [R, G, B].map(v => Math.round(Math.max(0, Math.min(1, gam(Math.max(0, v)))) * 255));
}
const hexRgb = s => { s = s.replace('#', ''); if (s.length <= 4) s = [...s].map(c => c + c).join(''); return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16), s.length >= 8 ? parseInt(s.slice(6, 8), 16) / 255 : 1]; };
const key = (r, g, b) => (((r & 255) << 16) | ((g & 255) << 8) | (b & 255)).toString(16).padStart(6, '0');
const NAMED = { white: [255, 255, 255, 1], black: [0, 0, 0, 1] };
function hsl(h, s, l) { s /= 100; l /= 100; const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = n => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)); return [f(0), f(8), f(4)].map(v => Math.round(v * 255)); }
const alpha = v => (v == null ? 1 : v.endsWith('%') ? parseFloat(v) / 100 : +v);
export function parse(s) {
  s = s.trim();
  if (s[0] === '#') return /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(s) ? hexRgb(s) : null;
  let m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)$/i.exec(s);
  if (m) return [+m[1], +m[2], +m[3], alpha(m[4])];
  m = /^hsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%(?:[\s,/]+([\d.]+%?))?\s*\)$/i.exec(s);
  if (m) return [...hsl(+m[1], +m[2], +m[3]), alpha(m[4])];
  const n = NAMED[s.toLowerCase()];
  return n ? n.slice() : null;
}
const out = (r, g, b, a) => (a >= 0.999 ? '#' + key(r, g, b) : `rgba(${r},${g},${b},${+a.toFixed(3)})`);

let FAMILY_OF = null, BASE = null, TARGET = null, PASS = null;
function prepare() {
  FAMILY_OF = new Map(); BASE = {}; TARGET = {}; PASS = new Set();
  for (const [f, list] of Object.entries(FAMILIES)) { list.forEach(k => FAMILY_OF.set(k, f)); BASE[f] = toLab(...hexRgb(list[0]).slice(0, 3)); }
  for (const k of ['accent', 'accentNight', 'gateRed', 'gateBlue', 'state', 'gold']) {
    const c = hexRgb(PALETTE[k]); TARGET[k] = toLab(...c.slice(0, 3)); PASS.add(key(...c.slice(0, 3)));
  }
  for (const k of ['snow', 'snowLo', 'slope', 'ink', 'inkSoft', 'felt', 'feltHi', 'night', 'navy']) PASS.add(key(...hexRgb(PALETTE[k]).slice(0, 3)));
}
function offset(fam, to, L) { const T = TARGET[to], dL = L - BASE[fam][0]; return toRgb(Math.max(0, Math.min(1, T[0] + dL)), T[1], T[2]); }
function calm(L, A, B) {
  let C = Math.hypot(A, B), h = Math.atan2(B, A);
  const cmax = PALETTE.cmax, k = cmax * 0.55;
  if (C > k) C = k + (cmax - k) * (1 - Math.exp(-(C - k) / Math.max(1e-4, cmax - k)));
  const lh = PALETTE.light.hue * Math.PI / 180, amt = PALETTE.light.amount;
  if (C > 0.002) h += Math.atan2(Math.sin(lh - h), Math.cos(lh - h)) * amt * 0.6;
  let a = C * Math.cos(h), b = C * Math.sin(h);
  const cast = amt * 0.022 * Math.min(1, L * 1.1);
  a += Math.cos(lh) * cast; b += Math.sin(lh) * cast;
  L = 0.72 + (L - 0.72) * PALETTE.contrast;
  return toRgb(Math.max(0, Math.min(1, L)), a, b);
}
export function paint(s, how = '') {
  if (typeof s !== 'string') return s;
  const c = parse(s);
  if (!c) return s;
  if (!FAMILY_OF) prepare();
  const [r, g, b, a] = c, k = key(r, g, b);
  if (PASS.has(k)) return s;
  const memo = how + k, done = RGB.get(memo);
  if (done) return out(done[0], done[1], done[2], a);
  const o = paintRgb(r, g, b, k, how);
  if (RGB.size > 20000) RGB.clear();
  RGB.set(memo, o);
  return out(o[0], o[1], o[2], a);
}
const RGB = new Map();
const rgbOf = s => { const c = hexRgb(s); return [c[0], c[1], c[2]]; };
function paintRgb(r, g, b, k, how) {
  const [L, A, B] = toLab(r, g, b);
  if (k === NEXT.slice(1) || k === ACT) return rgbOf(how.includes('night') ? PALETTE.accentNight : PALETTE.accent);
  const fam = FAMILY_OF.get(k);
  if (fam === 'state' && how.includes('act')) return how.includes('night') ? rgbOf(PALETTE.accentNight) : offset(fam, 'accent', L);
  if (fam) return offset(fam, fam, L);
  return calm(L, A, B);
}

let RAW = 0;
export function keep(fn, self, args) { RAW++; try { return fn.apply(self, args); } finally { RAW--; } }

const cache = new Map();
function cached(v) {
  if (RAW || typeof v !== 'string') return v;
  let o = cache.get(v);
  if (o === undefined) { o = paint(v); if (cache.size > 30000) cache.clear(); cache.set(v, o); }
  return o;
}
export const mapped = cached;

const ACT_SEL = /primary|sl-go|pick-go|prac-go|ss-now|ss-band|ss-strip/;
const KEEP_SEL = /medal|sm-new|ldisc|sl-hero|sl-halo|sl-rays|sl-hang|dv-velvet/;
const COLOR_RE = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b|rgba?\([^)]*\)|hsla?\([^)]*\)/g;
const RED_VAR = /var\(--(?:race|red)(?:,[^)]*)?\)/g;
function restyleRules(rules, dark) {
  for (const rule of rules) {
    if (rule.cssRules && rule.media) { restyleRules(rule.cssRules, dark || /prefers-color-scheme:\s*dark/.test(rule.media.mediaText)); continue; }
    if (rule.cssRules && !rule.style) { restyleRules(rule.cssRules, dark); continue; }
    const st = rule.style, sel = rule.selectorText || '';
    if (!st || KEEP_SEL.test(sel)) continue;
    const act = ACT_SEL.test(sel), night = dark || /sl-night|sl-dark/.test(sel);
    const how = (act ? 'act ' : '') + (night ? 'night' : '');
    for (let i = 0; i < st.length; i++) {
      const p = st[i], v = st.getPropertyValue(p);
      if (!v) continue;
      let nv = v;
      if (act) nv = nv.replace(RED_VAR, '#' + ACT);
      nv = nv.replace(COLOR_RE, m => paint(m, how));
      if (nv !== v) st.setProperty(p, nv, st.getPropertyPriority(p));
    }
  }
}
const done = new WeakSet();
function restyle(doc) {
  for (const sh of doc.styleSheets) { if (done.has(sh)) continue; try { restyleRules(sh.cssRules, false); done.add(sh); } catch {  } }
}
const ATTRS = ['fill', 'stroke', 'stop-color', 'flood-color', 'color'];
function fix(el) {
  if (!(el instanceof Element) || el.closest('[class*="medal"],[class*="ldisc"],.sl-hero,.sl-truemark,.sl-calmed')) return;
  for (const a of ATTRS) { const v = el.getAttribute(a); if (v && /^#|^rgb|^hsl/.test(v)) el.setAttribute(a, cached(v)); }
  const st = el.getAttribute('style');
  if (st && /#|rgb|hsl/.test(st)) { const nv = st.replace(COLOR_RE, m => cached(m)); if (nv !== st) el.setAttribute('style', nv); }
}
let installed = false;
export function installPalette(win = globalThis) {
  if (installed || !win || !win.document) return;
  installed = true;
  for (const C of [win.CanvasRenderingContext2D, win.OffscreenCanvasRenderingContext2D]) {
    if (!C) continue;
    for (const prop of ['fillStyle', 'strokeStyle', 'shadowColor']) {
      const d = Object.getOwnPropertyDescriptor(C.prototype, prop);
      if (d && d.set) Object.defineProperty(C.prototype, prop, { configurable: true, get: d.get, set(v) { d.set.call(this, cached(v)); } });
    }
  }
  if (win.CanvasGradient) { const add = win.CanvasGradient.prototype.addColorStop; win.CanvasGradient.prototype.addColorStop = function (o, c) { return add.call(this, o, cached(c)); }; }
  const doc = win.document;
  const go = () => {
    restyle(doc);
    doc.querySelectorAll('[fill],[stroke],[stop-color],[style]').forEach(fix);
    new win.MutationObserver(list => {
      for (const r of list) for (const n of r.addedNodes) { if (n.nodeType !== 1) continue; fix(n); if (n.querySelectorAll) n.querySelectorAll('[fill],[stroke],[stop-color],[style]').forEach(fix); }
    }).observe(doc.documentElement, { childList: true, subtree: true });
  };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', go, { once: true }); else go();
  win.addEventListener('load', () => restyle(doc), { once: true });
}
