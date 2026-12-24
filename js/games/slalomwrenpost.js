import { wrenSvg, KIT } from './slalomwrenart.js';

const inner = (svg, x, y, w, h) => svg.replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${h}" `);
let n = 0;
const frame = (body, defs = '') => { const c = 'pc' + (n++); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 380"><defs>${defs}<clipPath id="${c}"><rect x="14" y="14" width="272" height="300" rx="4"/></clipPath></defs><rect width="300" height="380" rx="8" fill="#fbfaf6"/><g clip-path="url(#${c})">${body}</g><rect x="14" y="14" width="272" height="300" rx="4" fill="none" stroke="#16263a" stroke-opacity=".08"/></svg>`; };
const frameOld = (body, defs = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 380"><defs>${defs}<clipPath id="pc"><rect x="14" y="14" width="272" height="300" rx="4"/></clipPath></defs><rect width="300" height="380" rx="8" fill="#fbfaf6"/><g clip-path="url(#pc)">${body}</g><rect x="14" y="14" width="272" height="300" rx="4" fill="none" stroke="#16263a" stroke-opacity=".08"/></svg>`;
const stars = (n, seed = 3, top = 14, h = 150) => { let s = '', r = seed; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280; for (let i = 0; i < n; i++) s += `<circle cx="${(14 + rnd() * 272).toFixed(1)}" cy="${(top + rnd() * h).toFixed(1)}" r="${(0.4 + rnd() * 0.9).toFixed(2)}" fill="#fff" opacity="${(0.4 + rnd() * 0.6).toFixed(2)}"/>`; return s; };

export const POSTCARDS = {
  cocoa(o = {}) {
    const look = o.look || {};
    const her = wrenSvg({ ...look, wear: { ...KIT, helmet: false, goggles: false, gloves: false, poles: false }, mood: 'calm', crop: 'bust', id: 'pc1' });
    return frame(`
      <rect x="0" y="0" width="300" height="320" fill="#5a3f33"/>
      <rect x="40" y="34" width="220" height="170" rx="6" fill="#9fb6cf"/>
      <path d="M40 150 Q110 112 170 140 T260 118 V204 H40Z" fill="#eef2f6"/>
      <path d="M40 172 Q130 150 260 168 V204 H40Z" fill="#fbfaf5"/>
      ${[70, 96, 210, 236].map((x, i) => `<path d="M${x} ${150 - i % 2 * 6} l-9 22 h18z M${x} ${140 - i % 2 * 6} l-7 16 h14z" fill="#2f5446"/>`).join('')}
      <path d="M40 92 L260 64" stroke="#3a4250" stroke-width="1"/><rect x="150" y="72" width="10" height="8" rx="2" fill="#3a4250"/>
      ${stars(10, 5, 38, 40)}
      <rect x="146" y="34" width="8" height="170" fill="#6b4c3d"/><rect x="40" y="114" width="220" height="7" fill="#6b4c3d"/>
      <rect x="30" y="200" width="240" height="14" rx="3" fill="#7a5644"/>
      <rect x="40" y="34" width="220" height="170" rx="6" fill="none" stroke="#7a5644" stroke-width="8"/>
      ${inner(her, 64, 128, 172, 172)}
      <rect x="128" y="262" width="44" height="40" rx="8" fill="#e9e1d2" stroke="#c9bfae"/><path d="M172 272 q16 4 0 20" fill="none" stroke="#e9e1d2" stroke-width="6"/>
      <ellipse cx="150" cy="264" rx="20" ry="5" fill="#7b4a33"/>
      <path d="M142 256 q-6 -8 2 -14 q6 -6 -2 -12 M156 256 q-6 -8 2 -14 q6 -6 -2 -12" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"/>
      ${[0, 1].map(s => `<ellipse cx="${s ? 176 : 124}" cy="284" rx="9" ry="11" fill="#d8a27f"/>`).join('')}
      <rect x="0" y="296" width="300" height="30" fill="#4a332a"/>`);
  },
  snowwren(o = {}) {
    const look = o.look || {};
    const her = wrenSvg({ ...look, wear: o.wear || KIT, mood: 'grin', pose: 'wave', id: 'pc2' });
    return frame(`
      <rect x="0" y="0" width="300" height="320" fill="#cfe0ef"/>
      <path d="M0 120 L60 70 L110 110 L170 50 L240 105 L300 80 V320 H0Z" fill="#e9f0f6"/>
      <path d="M0 150 L80 120 L150 150 L230 118 L300 140 V320 H0Z" fill="#dfe8f0"/>
      <path d="M0 200 Q150 176 300 196 V320 H0Z" fill="#fbfaf5"/>
      ${[30, 52, 262].map((x, i) => `<path d="M${x} ${196 - i * 4} l-14 34 h28z M${x} ${180 - i * 4} l-11 26 h22z M${x} ${168 - i * 4} l-8 18 h16z" fill="#355a4b"/>`).join('')}
      <ellipse cx="190" cy="282" rx="58" ry="10" fill="#c6d3e2"/>
      <ellipse cx="185" cy="250" rx="46" ry="34" fill="#ffffff" stroke="#d6e0ea"/>
      <ellipse cx="148" cy="226" rx="22" ry="20" fill="#ffffff" stroke="#d6e0ea"/>
      <path d="M222 236 L262 186 L250 240Z" fill="#ffffff" stroke="#d6e0ea"/>
      <path d="M128 224 L114 228 L128 232Z" fill="#b89a6a"/><circle cx="142" cy="220" r="2.4" fill="#2a2c33"/>
      <path d="M178 244 q14 -12 30 0" fill="none" stroke="#d6e0ea" stroke-width="2"/>
      <g transform="translate(150 200)"><ellipse cx="0" cy="0" rx="7" ry="5.5" fill="#7a5638"/><path d="M5 -2 L12 -10 L9 1Z" fill="#6a4a30"/><circle cx="-6" cy="-3" r="3.6" fill="#7a5638"/><path d="M-9 -3.5 l-4 1 l4 1z" fill="#3a2a1e"/><circle cx="-6.6" cy="-4" r=".9" fill="#111"/><path d="M-1 5 v4 M2 5 v4" stroke="#3a2a1e" stroke-width=".9"/></g>
      ${inner(her, 8, 96, 120, 210)}`);
  },
  lights(o = {}) {
    const look = o.look || {};
    const her = wrenSvg({ ...look, wear: o.wear || { ...KIT, lamp: true }, mood: 'calm', pose: 'lean', id: 'pc3' });
    return frame(`
      <defs><linearGradient id="au" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7bf0c2" stop-opacity="0"/><stop offset=".55" stop-color="#7bf0c2" stop-opacity=".55"/><stop offset="1" stop-color="#4fb6a0" stop-opacity="0"/></linearGradient>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#081322"/><stop offset="1" stop-color="#1b3350"/></linearGradient></defs>
      <rect x="0" y="0" width="300" height="320" fill="url(#sky)"/>
      ${stars(60, 11, 14, 170)}
      <path d="M-10 120 C60 40 120 150 180 70 S290 90 320 40 L320 110 C260 140 220 100 180 140 S70 110 -10 180Z" fill="url(#au)"/>
      <path d="M30 150 C90 90 160 170 230 100 S300 120 320 100 L320 140 C250 160 200 130 150 170 S60 150 20 190Z" fill="url(#au)" opacity=".6"/>
      <path d="M0 230 L70 180 L120 210 L190 160 L250 205 L300 185 V320 H0Z" fill="#20354f"/>
      <path d="M0 262 Q150 236 300 258 V320 H0Z" fill="#d7e2ef"/>
      <path d="M0 262 Q150 236 300 258" fill="none" stroke="#9fe6cf" stroke-opacity=".35" stroke-width="2"/>
      <g opacity=".92">${inner(her, 156, 150, 96, 168)}</g>
      <rect x="0" y="0" width="300" height="320" fill="#0b1730" opacity=".12"/>`);
  },
  photo(o = {}) {
    const look = o.look || {};
    const gran = wrenSvg({ style: look.style || 'paint', age: 'grown', wear: KIT, mood: 'proud', pose: 'shoulder', id: 'pc4' });
    return frame(`
      <rect x="0" y="0" width="300" height="320" fill="#e8dcc6"/>
      <g transform="rotate(-4 150 160)">
        <rect x="58" y="40" width="184" height="226" fill="#f6efe2" stroke="#d9ccb4"/>
        <g filter="url(#sep)"><rect x="70" y="52" width="160" height="170" fill="#cbbda3"/>
        <path d="M70 160 L120 120 L170 150 L230 110 V222 H70Z" fill="#ddd2bd"/>
        ${inner(gran, 98, 56, 104, 166)}</g>
        <rect x="128" y="30" width="44" height="18" fill="#efe6cf" opacity=".85" transform="rotate(6 150 39)"/>
        <path d="M84 240 q30 -6 60 0 t60 0" fill="none" stroke="#8a7a62" stroke-width="1.2"/>
      </g>`, `<filter id="sep"><feColorMatrix type="matrix" values=".39 .76 .19 0 0  .35 .68 .17 0 0  .27 .53 .13 0 0  0 0 0 1 0"/></filter>`);
  },
};
export const POSTCARD_LIST = [
  { id: 'cocoa', name: 'Cocoa at the lodge', when: 'after course 3', at: 3 },
  { id: 'snowwren', name: 'A snow wren', when: 'after course 8', at: 8 },
  { id: 'lights', name: 'Northern lights', when: 'after Moonless', at: 22 },
  { id: 'photo', name: 'An old photo', when: 'at the end of the season', at: 24 },
];
