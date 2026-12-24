
const EVERY = 500;
const NEAR = 6;

let scratch = null;
function sample(cv) {
  const r = cv.getBoundingClientRect();
  if (r.top > 2 || r.bottom < 4 || !cv.width || !cv.height || !r.width) return null;
  if (!scratch) {
    scratch = document.createElement('canvas');
    scratch.width = 16; scratch.height = 2;
  }
  const g = scratch.getContext('2d', { willReadFrequently: true });
  const sx = cv.width / r.width, sy = cv.height / r.height;
  const x0 = Math.max(0, (innerWidth * 0.15 - r.left) * sx), x1 = Math.min(cv.width, (innerWidth * 0.85 - r.left) * sx);
  const y0 = Math.max(0, -r.top * sy), h = Math.max(1, 4 * sy);
  if (x1 - x0 < 1) return null;
  try {
    g.clearRect(0, 0, 16, 2);
    g.drawImage(cv, x0, y0, x1 - x0, h, 0, 0, 16, 2);
    const d = g.getImageData(0, 0, 16, 2).data;
    let R = 0, G = 0, B = 0, A = 0;
    for (let i = 0; i < d.length; i += 4) { const a = d[i + 3] / 255; R += d[i] * a; G += d[i + 1] * a; B += d[i + 2] * a; A += a; }
    if (A < 0.01) return [0, 0, 0, 0];
    return [R / A, G / A, B / A, A / (d.length / 4)];
  } catch { return null; }
}

const parse = s => {
  const m = /rgba?\(([^)]+)\)/.exec(s || '');
  if (!m) return null;
  const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
  return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1];
};

function alphaOf(e) {
  let a = 1;
  for (let n = e; n && n.nodeType === 1; n = n.parentElement) a *= +getComputedStyle(n).opacity;
  return a;
}

export function topColor() {
  if (typeof document === 'undefined' || !document.elementsFromPoint) return null;
  const stack = document.elementsFromPoint(innerWidth / 2, 1);
  const layers = [];
  for (const e of stack) {
    if (e === document.body || e === document.documentElement) break;
    const cs = getComputedStyle(e);
    if (cs.visibility === 'hidden') continue;
    const op = alphaOf(e);
    if (op < 0.01) continue;
    if (e.tagName === 'CANVAS') {
      const c = sample(e);
      if (c && c[3] > 0.01) { layers.push([c[0], c[1], c[2], c[3] * op]); if (c[3] * op > 0.98) break; }
    }
    const bg = parse(cs.backgroundColor);
    if (bg && bg[3] > 0.01) { layers.push([bg[0], bg[1], bg[2], bg[3] * op]); if (bg[3] * op > 0.98) break; }
  }
  if (!layers.length) return null;
  let [r, g, b] = layers[layers.length - 1];
  for (let i = layers.length - 2; i >= 0; i--) {
    const [lr, lg, lb, la] = layers[i];
    r = lr * la + r * (1 - la); g = lg * la + g * (1 - la); b = lb * la + b * (1 - la);
  }
  return [r, g, b].map(v => Math.round(Math.min(255, Math.max(0, v))));
}

const hex = c => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');

let last = null, timer = null;
export function paintTop() {
  const c = topColor();
  if (!c) return;
  if (last && Math.abs(c[0] - last[0]) + Math.abs(c[1] - last[1]) + Math.abs(c[2] - last[2]) < NEAR) return;
  last = c;
  const h = hex(c);
  document.documentElement.style.backgroundColor = h;
  document.body.style.backgroundColor = h;
  let m = document.querySelector('meta[name="theme-color"]');
  if (!m) { m = document.createElement('meta'); m.name = 'theme-color'; document.head.appendChild(m); }
  m.content = h;
}

export function followTop() {
  if (timer || typeof document === 'undefined') return;
  const tick = () => { if (!document.hidden) paintTop(); };
  timer = setInterval(tick, EVERY);
  const soon = () => { setTimeout(tick, 60); setTimeout(tick, 320); };
  document.addEventListener('pointerup', soon, { passive: true });
  document.addEventListener('visibilitychange', tick);
  tick();
}
