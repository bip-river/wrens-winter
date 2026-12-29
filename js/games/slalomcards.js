
const METAL = {
  1: ['#ffe1c2', '#d08a52', '#8a4e24', '#5e3215'],
  2: ['#ffffff', '#d3d9de', '#8d969e', '#5c646b'],
  3: ['#fff6cf', '#ecc45a', '#a8781a', '#6e4c0a'],
  4: ['#ffffff', '#cdeffa', '#6fb9d6', '#2f7f9f'],
};
let medalN = 0;
export function medalSvg(m, size = 96) {
  const [hi, mid, lo, deep] = METAL[m] || METAL[1], id = 'slm' + (++medalN), r = 46;
  const flake = Array.from({ length: 6 }, (_, i) => {
    const a = i * Math.PI / 3, c = Math.cos(a), sn = Math.sin(a), p = (d, w) => `${(50 + c * d - sn * w).toFixed(1)},${(50 + sn * d + c * w).toFixed(1)}`;
    return `M50,50 L${p(24, 0)} M${p(13, 0)} L${p(19, 6)} M${p(13, 0)} L${p(19, -6)}`;
  }).join(' ');
  const facets = m === 4 ? `<g opacity=".55" stroke="#ffffff" stroke-width=".8" fill="none">${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4, b = a + Math.PI / 4; return `<path d="M50,50 L${(50 + 38 * Math.cos(a)).toFixed(1)},${(50 + 38 * Math.sin(a)).toFixed(1)} L${(50 + 38 * Math.cos(b)).toFixed(1)},${(50 + 38 * Math.sin(b)).toFixed(1)} Z" fill="${i % 2 ? '#ffffff22' : '#2f7f9f18'}"/>`; }).join('')}</g>` : '';
  return `<svg class="sl-msvg" viewBox="0 -38 100 140" width="${size}" height="${(size * 1.4).toFixed(0)}" aria-hidden="true">
<defs>
<radialGradient id="${id}f" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="${hi}"/><stop offset=".45" stop-color="${mid}"/><stop offset="1" stop-color="${lo}"/></radialGradient>
<linearGradient id="${id}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${hi}"/><stop offset=".5" stop-color="${lo}"/><stop offset="1" stop-color="${mid}"/></linearGradient>
<clipPath id="${id}c"><circle cx="50" cy="50" r="${r - 5}"/></clipPath>
</defs>
<g class="sl-ribbon">
<path d="M26,-38 L46,-38 L58,10 L40,14 Z" fill="#b8322a"/><path d="M32,-38 L39,-38 L50,12 L44,13 Z" fill="#fff" opacity=".9"/>
<path d="M74,-38 L54,-38 L42,10 L60,14 Z" fill="#1f3a64"/><path d="M68,-38 L61,-38 L50,12 L56,13 Z" fill="#fff" opacity=".9"/>
<rect x="38" y="0" width="24" height="9" rx="2" fill="url(#${id}r)"/>
</g>
<circle cx="50" cy="52" r="${r}" fill="#00000030"/>
<circle cx="50" cy="50" r="${r}" fill="url(#${id}r)"/>
<circle cx="50" cy="50" r="${r - 5}" fill="url(#${id}f)"/>
<circle cx="50" cy="50" r="${r - 5}" fill="none" stroke="${deep}" stroke-opacity=".35" stroke-width="1"/>
${facets}
<path d="${flake}" stroke="${hi}" stroke-width="4" stroke-linecap="round" fill="none" transform="translate(-.8,-.8)" opacity=".9"/>
<path d="${flake}" stroke="${deep}" stroke-width="4" stroke-linecap="round" fill="none" transform="translate(.9,.9)" opacity=".45"/>
<path d="${flake}" stroke="${mid}" stroke-width="3.2" stroke-linecap="round" fill="none"/>
<g clip-path="url(#${id}c)"><rect class="sl-shine" x="-40" y="-10" width="26" height="120" fill="#ffffff" opacity=".55" transform="rotate(20 50 50)"/></g>
</svg>`;
}

const pt = (r, a) => [50 + r * Math.cos(a), 50 + r * Math.sin(a)];
const P = ps => ps.map(([x, y]) => x.toFixed(2) + ',' + y.toFixed(2)).join(' ');
export function diamondSvg(size = 112) {
  const id = 'sld' + (++medalN), R = 29, T = 15.5, S = 22.5, k8 = i => (i * Math.PI) / 4 - Math.PI / 2, mid = i => k8(i) + Math.PI / 8;
  const star = ['#ffffff', '#9fb2c2'], kite = ['#6f8496', '#eaf1f6'], gird = [['#f7fbfd', '#4f6476'], ['#40515f', '#dce7ee']];
  const fire = ['#ff8fc4', '#ffd84d', '#6fd6ff', '#b08cff', '#7dffb9', '#ffa860', '#7fa8ff', '#ff86e0'];
  let facets = '', fires = '';
  for (let i = 0; i < 8; i++) {
    const t0 = pt(T, k8(i)), t1 = pt(T, k8(i + 1)), s0 = pt(S, mid(i)), sp = pt(S, mid(i - 1)), g0 = pt(R, k8(i)), g1 = pt(R, k8(i + 1)), gm = pt(R, mid(i));
    facets += `<polygon points="${P([t0, t1, s0])}" fill="${star[i % 2]}"/>`;
    facets += `<polygon points="${P([t0, s0, g0, sp])}" fill="${kite[i % 2]}"/>`;
    facets += `<polygon points="${P([s0, g0, gm])}" fill="${gird[i % 2][0]}"/><polygon points="${P([s0, gm, g1])}" fill="${gird[i % 2][1]}"/>`;
    fires += `<polygon class="sl-fire" style="animation-delay:${((i * 0.37) % 2.6).toFixed(2)}s" points="${P(i % 2 ? [t0, s0, g0, sp] : [s0, gm, g1])}" fill="${fire[i]}"/>`;
  }
  const table = P(Array.from({ length: 8 }, (_, i) => pt(T, k8(i))));
  const beads = Array.from({ length: 56 }, (_, i) => { const [x, y] = pt(41.2, (i / 56) * 2 * Math.PI); return `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="1.05"/>`; }).join('');
  return `<svg class="sl-msvg sl-dsvg" viewBox="0 -38 100 140" width="${size}" height="${(size * 1.4).toFixed(0)}" aria-hidden="true">
<defs>
<linearGradient id="${id}p" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".22" stop-color="#c3cad1"/><stop offset=".4" stop-color="#f4f6f8"/><stop offset=".62" stop-color="#8d969f"/><stop offset=".8" stop-color="#e6eaee"/><stop offset="1" stop-color="#a4adb6"/></linearGradient>
<linearGradient id="${id}q" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef1f4"/><stop offset=".5" stop-color="#9aa3ac"/><stop offset="1" stop-color="#dfe4e9"/></linearGradient>
<radialGradient id="${id}s" cx="42%" cy="38%" r="70%"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#dde7ee"/><stop offset="1" stop-color="#9eb0be"/></radialGradient>
<linearGradient id="${id}t" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f8fb"/><stop offset=".45" stop-color="#d3dfe7"/><stop offset=".55" stop-color="#ffffff"/><stop offset="1" stop-color="#b4c4d0"/></linearGradient>
<clipPath id="${id}c"><circle cx="50" cy="50" r="45"/></clipPath>
<linearGradient id="${id}r" x1="0" x2="1"><stop offset="0" stop-color="#0b1424"/><stop offset=".5" stop-color="#1d2b48"/><stop offset="1" stop-color="#0b1424"/></linearGradient>
</defs>
<g class="sl-ribbon">
<path d="M26,-38 L46,-38 L58,10 L40,14 Z" fill="url(#${id}r)"/><path d="M74,-38 L54,-38 L42,10 L60,14 Z" fill="url(#${id}r)"/>
<path d="M33,-38 L34.6,-38 L46.4,11.6 L44.9,12 Z M38.4,-38 L40,-38 L51.4,10.6 L50,11 Z" fill="#dfe5ea" opacity=".85"/>
<path d="M67,-38 L65.4,-38 L53.6,11.6 L55.1,12 Z M61.6,-38 L60,-38 L48.6,10.6 L50,11 Z" fill="#dfe5ea" opacity=".85"/>
<rect x="38" y="0" width="24" height="9" rx="2" fill="url(#${id}p)"/>
</g>
<circle cx="50" cy="52.5" r="46" fill="#00000038"/>
<circle cx="50" cy="50" r="46" fill="url(#${id}p)"/>
<circle cx="50" cy="50" r="43.4" fill="url(#${id}q)"/>
<g fill="#ffffff" opacity=".9">${beads}</g>
<circle cx="50" cy="50" r="38.5" fill="url(#${id}p)" stroke="#6f7881" stroke-opacity=".5" stroke-width=".6"/>
<circle cx="50" cy="50" r="32" fill="#4c555e"/>
<circle cx="50" cy="50" r="30.4" fill="#2b3640"/>

<g class="sl-stone">
<circle cx="50" cy="50" r="${R}" fill="url(#${id}s)"/>
<g stroke="#ffffff" stroke-opacity=".75" stroke-width=".35" stroke-linejoin="round">${facets}
<polygon points="${table}" fill="url(#${id}t)"/></g>
<g>${fires}</g>
<circle cx="50" cy="50" r="${R}" fill="none" stroke="#ffffff" stroke-width=".7"/>
</g>
${Array.from({ length: 6 }, (_, i) => { const a = i * Math.PI / 3 - Math.PI / 2 + Math.PI / 6, [x1, y1] = pt(32.2, a - 0.09), [x2, y2] = pt(32.2, a + 0.09), [xt, yt] = pt(26.6, a); return `<path d="M${x1.toFixed(2)},${y1.toFixed(2)} Q${pt(29, a - 0.12).map(v => v.toFixed(2)).join(',')} ${xt.toFixed(2)},${yt.toFixed(2)} Q${pt(29, a + 0.12).map(v => v.toFixed(2)).join(',')} ${x2.toFixed(2)},${y2.toFixed(2)} Z" fill="url(#${id}p)" stroke="#59626b" stroke-width=".35"/>`; }).join('')}
<g clip-path="url(#${id}c)"><rect class="sl-shine sl-dshine" x="-40" y="-10" width="18" height="120" fill="#ffffff" opacity=".6" transform="rotate(24 50 50)"/></g>
</svg>`;
}
