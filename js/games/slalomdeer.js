import { HEAP } from './slalomglade.js';

export const DEER = {
  fps: 60,
  dots: 9.5,
  soft: 3,
  wide: 1000,
  n: [24,56,36],
  head: 0.16,
  v: 40.28,
  way: [0,0,0,0,0,0,0.02,0.05,0.13,0.25,0.42,0.63,0.91,1.23,1.59,2,2.43,2.87,3.32,3.78,4.23,4.68,5.13,5.58,6.03,6.48,6.93,7.38,7.83,8.28,8.73,9.18,9.63,10.08,10.53,10.98,11.43,11.88,12.33,12.79,13.24,13.69,14.14,14.59,15.04,15.49,15.94,16.4,16.9,17.44,18.03,18.66,19.32,19.99,20.66,21.33,22],
  leave: [0.25,0.262],
  feet: [[-1,-1.34,0.67,0],[-1,-1.07,-0.28,0],[-1,1.55,-0.68,1],[-1,2.27,0.06,1],[0.6,-13.38,2.62,0],[0.645,-14.83,1.94,0],[0.76,-16.38,3.07,1],[0.776,-17.05,2.32,1],[1.2,-34.79,6.07,0],[1.245,-36.86,5.49,0],[1.36,-39.67,6.83,1],[1.376,-40.55,6.11,1],[1.8,-58.65,9.92,0],[1.845,-60.72,9.34,0],[1.96,-63.53,10.68,1],[1.976,-64.4,9.96,1],[2.4,-82.51,13.77,0],[2.445,-84.58,13.19,0],[2.56,-87.39,14.53,1],[2.576,-88.26,13.81,1]],
  f: [64,63,-37,-56,64,63,-37,-56,67,63,-40,-56,71,63,-44,-56,75,63,-48,-56,78,63,-51,-56,79,63,-52,-56,78,70,-51,-63,75,76,-48,-69,71,81,-44,-74,68,83,-41,-76,68,83,-41,-76,68,83,-41,-76,67,83,-40,-76,67,83,-40,-76,67,83,-40,-76,67,83,-40,-76,67,83,-40,-76,68,83,-40,-76,74,83,-40,-76,76,83,-40,-76,72,83,-40,-76,67,83,-40,-76,67,83,-40,-76,67,83,-40,-76,67,83,-40,-76,67,83,-40,-76,68,83,-40,-76,67,83,-39,-76,68,82,-39,-75,70,82,-39,-75,71,82,-38,-75,75,82,-39,-76,78,80,-39,-76,79,79,-39,-78,81,79,-40,-79,80,80,-40,-80,79,80,-41,-81,84,80,-42,-81,88,78,-42,-81,91,76,-43,-82,93,73,-44,-82,95,71,-45,-83,96,69,-46,-84,97,69,-47,-86,98,68,-47,-86,97,68,-47,-86,98,69,-48,-86,98,68,-48,-85,97,67,-48,-84,96,66,-49,-83,93,66,-49,-82,90,68,-49,-82,87,72,-49,-84,83,75,-49,-85,79,78,-48,-85,78,82,-48,-85,78,82,-48,-83,77,84,-48,-81,76,84,-47,-78,75,84,-47,-76,75,81,-47,-74,76,80,-48,-73,76,79,-48,-73,75,77,-48,-72,74,77,-47,-72,73,75,-47,-72,73,72,-47,-71,72,71,-47,-71,71,74,-46,-71,73,76,-46,-70,75,74,-46,-69,76,77,-45,-73,77,79,-45,-75,79,80,-45,-78,80,81,-45,-80,81,81,-45,-81,84,80,-45,-83,92,76,-46,-84,96,71,-46,-85,99,67,-47,-86,99,65,-47,-86,100,65,-47,-86,100,65,-48,-86,99,64,-48,-85,98,64,-48,-85,97,64,-49,-84,94,63,-49,-82,91,65,-49,-82,88,70,-49,-84,85,74,-49,-85,80,77,-48,-85,78,80,-48,-85,78,82,-48,-83,77,83,-48,-81,76,83,-47,-78,75,85,-47,-76,76,82,-47,-74,76,80,-48,-73,76,79,-48,-73,75,77,-48,-72,74,76,-47,-72,73,73,-47,-72,73,70,-47,-71,72,70,-47,-71,71,73,-46,-71,73,76,-46,-70,75,74,-46,-69,76,77,-45,-73,77,78,-45,-75,79,80,-45,-78,80,81,-45,-80,82,80,-45,-81,89,79,-45,-83,94,75,-46,-84,96,71,-46,-85],
  s: [52,16,-10,-4,52,16,-10,-4,52,16,-10,-4,50,16,-8,-4,47,17,-6,-4,47,18,-6,-4,47,20,-6,-4,47,21,-6,-4,47,22,-6,-4,48,22,-7,-4,47,22,-6,-4,47,22,-6,-4,47,22,-6,-4,47,22,-6,-4,47,22,-6,-4,47,22,-6,-4,47,22,-6,-4,47,22,-6,-4,47,22,-6,-4,48,22,-7,-4,48,22,-6,-4,47,22,-6,-4,47,22,-6,-4,47,22,-6,-4,47,22,-6,-4,47,22,-6,-4,48,22,-7,-4,47,22,-6,-4,47,22,-6,-4,47,22,-6,-4,47,22,-6,-4,47,22,-6,-4,47,22,-6,-4,45,22,-3,-4,42,22,1,-4,40,22,4,-4,40,23,5,-4,40,24,6,-5,39,24,7,-5,38,24,8,-5,37,24,10,-5,36,24,11,-5,38,23,11,-4,39,24,12,-4,40,23,12,-3,42,23,12,-3,44,23,11,-3,45,23,11,-3,47,22,10,-2,48,22,10,-2,50,22,9,-2,51,22,8,-2,54,21,6,-2,56,20,4,-1,59,20,1,-1,60,19,-1,-1,63,19,-4,-1,63,19,-5,-1,64,17,-7,0,64,17,-8,0,65,17,-9,0,65,17,-9,-1,65,18,-9,-2,64,18,-9,-2,63,19,-8,-3,61,19,-6,-3,59,18,-5,-3,57,18,-4,-3,54,19,-2,-3,54,19,-3,-3,54,20,-4,-3,54,20,-5,-3,50,21,-3,-3,48,21,-2,-3,46,22,0,-4,44,23,2,-4,43,23,4,-4,41,24,7,-5,39,24,11,-4,37,24,14,-4,38,23,14,-3,40,23,14,-3,42,22,13,-2,43,22,13,-2,44,22,13,-2,46,22,12,-2,49,22,10,-2,50,21,9,-1,52,20,7,-1,55,20,5,-1,58,20,2,-1,59,18,0,0,62,18,-3,0,63,18,-5,0,64,17,-7,0,64,17,-8,0,66,17,-10,0,65,17,-9,-1,67,18,-11,-2,65,18,-10,-2,63,18,-8,-2,61,19,-6,-3,58,18,-4,-3,55,19,-2,-4,53,20,-1,-4,54,19,-3,-3,55,20,-5,-3,54,20,-5,-3,50,21,-3,-3,47,22,-1,-4,45,22,1,-4,43,23,3,-4,42,24,5,-5,40,24,8,-5,39,25,11,-5,36,24,15,-4],
};
export const HERD = [
  { x: 12, y: 1296, k: 0.97, up: 1190, late: 0.09 },
  { x: 24, y: 1304, k: 0.76, up: 1205, late: 0.05 },
  { x: 36, y: 1312, k: 1, up: 1198, late: 0 },
  { x: 13, y: 1316, k: 0.92, up: 1202, late: 0.16 },
  { x: 26, y: 1325, k: 0.95, up: 1194, late: 0.12 },
];
const LIKE = [
  { up: 1176, late: 0.05, every: 5.2, long: 1.7 },
  { up: 1194, late: 0.07, every: 4.6, long: 0.5 },
  { up: 1190, late: 0, every: 7.5, long: 1.1 },
  { up: 1200, late: 0.42, every: 5.5, long: 0.9 },
  { up: 1212, late: 0.2, every: 19, long: 0.6 },
];
const WATCH = 0, YOUNG = 1, MOTHER = 2, GREEDY = 4;
const STANDS = [
  HERD.map(d => [d.x, d.y]),
  [[10, 1309], [21, 1303], [32, 1308], [23, 1320], [37, 1322]],
  [[14, 1301], [26, 1298], [19, 1313], [31, 1311], [13, 1330]],
  [[22, 1297], [11, 1306], [33, 1305], [23, 1318], [36, 1328]],
  [[10, 1297], [22, 1294], [31, 1316], [19, 1323], [40, 1321]],
  [[38, 1316], [28, 1310], [16, 1305], [27, 1324], [14, 1322]],
];
export function herdFor(r) {
  if (!r) return HERD;
  const mood = r.odds([[3, 'even'], [4, 'jumpy'], [5, 'bold']]);
  for (let tries = 0; tries < 40; tries++) {
    const at = r.of(STANDS).map(([x, y]) => [mood === 'bold' ? 2.5 + 0.69 * r.near(x, 1) : r.near(x, 1.6), r.near(y, 1.8)]), left = [0, 1, 2, 3, 4], take = f => left.splice(left.reduce((a, q, i) => (f(at[q]) < f(at[left[a]]) ? i : a), 0), 1)[0], spot = [];
    spot[WATCH] = take(p => p[1] + 9 * r()); spot[MOTHER] = take(() => r()); const m = at[spot[MOTHER]]; spot[YOUNG] = take(p => Math.hypot(p[0] - m[0], p[1] - m[1])); spot[GREEDY] = take(p => -p[1] + 9 * r()); spot[3] = left[0];
    const D = HERD.map((d, n) => ({ x: at[spot[n]][0], y: at[spot[n]][1], k: d.k, up: r.near(LIKE[n].up, 4), late: Math.max(0, r.near(LIKE[n].late, 0.05)) , stays: mood === 'bold', early: mood === 'jumpy' ? 1218 + 40 * LIKE[n].late : undefined, every: LIKE[n].every * r.near(1, 0.25), long: LIKE[n].long, ph: 20 * r() }));
    if (apart(D)) return D;
  }
  return HERD;
}
function apart(D) {
  for (let t = 0; t < 1.6; t += 0.05) {
    const P = D.map((d, n) => { const p = deerPose(d, { up: 0, e: Math.max(0, t - d.late) / Math.sqrt(d.k) }, 9, n); return [d.x + p.x, d.y + p.y, d.k]; });
    for (let a = 1; a < 5; a++) for (let b = 0; b < a; b++) if (Math.abs(P[a][0] - P[b][0]) < 4.6 * (P[a][2] + P[b][2]) && Math.abs(P[a][1] - P[b][1]) < 5) return false;
  }
  return true;
}
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const [UP, GO, RUN] = DEER.n, BOUND = RUN / DEER.fps, OUT = -40;
const COS = Math.cos(DEER.head), SIN = Math.sin(DEER.head);
function rows(L, dots) {
  const out = []; let x = 1, y = 1, row = 0;
  for (let i = 0; i < L.length; i += 4) {
    const w = L[i], h = L[i + 1]; if (x + w + 1 > DEER.wide) { x = 1; y += row + 2; row = 0; }
    out.push([x, y, w, h, L[i + 2] / dots, L[i + 3] / dots]); x += w + 2; row = Math.max(row, h);
  }
  return out;
}
const BODY = rows(DEER.f, DEER.dots), SHADE = rows(DEER.s, DEER.soft);

export function cameDown(S) {
  const e = S.world.ev.find(q => q[1] === 'heap' || (q[1] === 'land' && q[3] > HEAP.y - 14));
  return e ? e[0] : S.y >= HEAP.y - 8 && !(S.world.up > 1) ? S.time : null;
}
export function herdSees(H, t, me, down) {
  const D = H.D || HERD; if (!H.length) { for (const d of D) H.push(me.y > d.y - 40 ? { up: -99, e: 99 } : { up: null, e: -1 }); H.t = t; }
  const dt = clamp(t - H.t, 0, 0.25); H.t = t;
  H.line ||= D.map((d, n) => n).sort((a, b) => D[a].x - D[b].x).map(n => [n, D.flatMap((o, m) => (D !== HERD && o.x < D[n].x && Math.abs(o.y - D[n].y - SIN / COS * (D[n].x - o.x)) < 4.6 ? [m] : []))]);
  for (const [n, ahead] of H.line) {
    const d = D[n], h = H[n], P = deerPose(d, h, t, n, me.now ?? t), gap = Math.hypot(me.x - d.x - P.x, me.y - d.y - P.y);
    if (h.up == null && (me.y >= d.up || down != null)) h.up = t - 2 * P.i / DEER.fps;
    if (d.stays && h.calm == null && h.e < 0 && me.y > d.y + 26 + 40 * d.late) h.calm = t;
    if (h.e >= 0) { h.pace = Math.min(Math.sqrt(d.k) * (1 + 0.45 * Math.max(1 - ss((gap - 12) / 14), me.y < d.y + P.y ? ss((-me.vx - 4) / 14) : 0)), ...ahead.filter(m => H[m].pace).map(m => H[m].pace)); h.e += dt * h.pace / d.k; }
    else if (h.up != null && t >= h.up + 0.4 && !(d.stays && H.off == null && me.y > d.y + 8) && ((down != null && !d.stays && t >= down + d.late) || (d.stays && (gap < 17 || t >= H.off + d.late)) || me.y >= d.early || (Math.abs(me.x - d.x) < (d.stays ? 6 : 16) && d.y - me.y < 0.95 * me.speed) || (me.vx < -14 && d.y - me.y < 1.4 * me.speed))) { h.e = 0; H.off ??= t; for (const m of ahead) if (H[m].e < 0) H[m].e = 0; }
  }
  return H;
}
export function deerPose(d, h, t, n = 0, now = t) {
  const e = h.e;
  if (e >= 0) {
    const k = Math.floor(e * DEER.fps + 1e-4), way = d.k * (k <= GO ? DEER.way[k] : DEER.way[GO] + DEER.v * (k - GO) / DEER.fps);
    return { i: UP + (k < GO ? k : GO + (k - GO) % RUN), x: -way * COS, y: way * SIN, e };
  }
  if (h.up != null && h.calm == null) return { i: clamp(Math.floor((t - h.up) * DEER.fps / 2 + 1e-4), 0, UP - 1), x: 0, y: 0, e };
  if (h.calm != null) return { i: clamp(UP - 1 - Math.floor((t - h.calm) * DEER.fps / 3), 1, UP - 1), x: 0, y: 0, e };
  const about = d.every ? (now + d.ph) % d.every : 99, q = about < d.long + 1.6 ? ss(about / 0.8) * (1 - ss((about - 0.8 - d.long) / 0.8)) : 0;
  return { i: Math.round(Math.max(1.6 + 1.6 * Math.sin(now * 2.3 + n * 2) * Math.sin(now * 0.7 + n), q * (UP - 1))), x: 0, y: 0, e };
}
export function hooves(d, e) {
  const out = [], F = DEER.feet, last = F.slice(-4);
  F.forEach(([at, x, y, hind], j) => { if (at < e) out.push([at, x * d.k, y * d.k, hind, j]); });
  for (let b = 1; b < 9; b++) for (let j = 0; j < 4; j++) { const [at, x, y, hind] = last[j], s = b * DEER.v * BOUND; if (at + b * BOUND < e) out.push([at + b * BOUND, (x - s * COS) * d.k, (y + s * SIN) * d.k, hind, F.length + b * 4 + j]); }
  return out;
}
const gone = (d, P) => d.x + P.x < OUT;

export function deerGround(g, sheet, H, t, now, sx, sy, u) {
  (H.D || HERD).forEach((d, n) => {
    const h = H[n], P = deerPose(d, h, t, n, now), q = SHADE[P.i];
    for (const [at, x, y, hind] of hooves(d, P.e)) {
      if (at < 0 && P.e < (hind ? 0.27 : 0.13)) continue;
      const X = sx(d.x + x), Y = sy(d.y + y), r = d.k * u;
      g.fillStyle = 'rgba(255,246,232,.75)'; g.beginPath(); g.ellipse(X + 0.42 * r, Y + 0.10 * r, 0.62 * r, 0.42 * r, 0, 0, 7); g.fill();
      g.fillStyle = 'rgba(104,108,178,.72)'; g.beginPath(); for (const s of [-1, 1]) { g.moveTo(X + 0.5 * r, Y + s * 0.15 * r); g.ellipse(X, Y + s * 0.15 * r, 0.5 * r, 0.17 * r, -DEER.head + s * 0.12, 0, 7); } g.fill();
    }
    if (!sheet || !q || gone(d, P)) return;
    const k = d.k * u / DEER.soft; g.save(); g.globalCompositeOperation = 'darken'; g.imageSmoothingEnabled = true;
    g.drawImage(sheet, q[0], q[1], q[2], q[3], sx(d.x + P.x + q[4] * d.k), sy(d.y + P.y + q[5] * d.k), q[2] * k, q[3] * k); g.restore();
  });
}
export function deerThings(sheet, puff, H, t, now, sx, sy, u) {
  return (H.D || HERD).flatMap((d, n) => {
    const P = deerPose(d, H[n], t, n, now), q = BODY[P.i], out = [];
    if (P.e > 0 && P.e < 6) for (const [at, x, y, hind, j] of [...hooves(d, P.e).filter(f => f[0] >= 0), ...(P.e > DEER.leave[0] ? hooves(d, 0).filter(f => f[3]).map(f => [DEER.leave[0], ...f.slice(1)]) : [])]) {
      const a = P.e - at - (at > 0.3 && hind ? 0.05 : 0); if (a < 0 || a > 0.8) continue;
      out.push({ y: d.y + y + 0.05, real: g => {
        const c = 1 - Math.exp(-6 * a), X = d.x + x + 2.2 * c * d.k, Y = d.y + y;
        if (puff) { const r = (0.6 + (hind ? 2.4 : 1.3) * c) * d.k * u; g.globalAlpha = 0.75 * (1 - ss(a / 0.65)); g.drawImage(puff, sx(X) - r, sy(Y - 0.6 * c) - r, 2 * r, 2 * r); }
        g.globalAlpha = 1 - ss((a - 0.35) / 0.4); g.fillStyle = '#fffaf2'; g.beginPath();
        for (let i = 0; i < (hind ? 12 : 6); i++) { const b = hash(j * 7 + i * 3.1 + n), c2 = hash(j * 3 + i * 5.7 + n), z = (6 + 11 * c2) * a - 28 * a * a; if (z < -0.1) continue; const px = sx(d.x + x + (4 + 12 * b) * a * d.k), py = sy(Y + (c2 - 0.5) * 6 * a - z * d.k), r = (0.10 + 0.17 * b) * u; g.moveTo(px + r, py); g.arc(px, py, r, 0, 7); }
        g.fill();
      } });
    }
    if (sheet && q && !gone(d, P)) out.push({ y: d.y + P.y, real: g => { const k = d.k * u / DEER.dots; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(sheet, q[0], q[1], q[2], q[3], sx(d.x + P.x + q[4] * d.k), sy(d.y + P.y + q[5] * d.k), q[2] * k, q[3] * k); } });
    return out;
  });
}
