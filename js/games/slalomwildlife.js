
const hash = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = t => t * t * (3 - 2 * t);
export const vn = (t, seed) => { const i = Math.floor(t), f = t - i, a = hash(i * 1.31 + seed), b = hash((i + 1) * 1.31 + seed); return (a + (b - a) * smooth(f)) * 2 - 1; };

export const WILDLIFE_READ = { wander: 0.32, slope: 0.22, pace: 0.3, stops: 0.3, trot: 0.12, loose: 1, stare: 0.55, look: 1, prints: true };
export const WILDLIFE = { ...WILDLIFE_READ };
export const setWildlife = o => Object.assign(WILDLIFE, o);

export const GATES_A_MINUTE = 50;
export const RARE_READ = { birds: 7, moose: 22, elk: 38, band: 30, fox: 45, hare: 9, caribou: 12, owl: 14, foxFree: 45 };
export const RARE = { ...RARE_READ };


const DT = 0.1;
export const ACT = { walk: 0, stop: 1, look: 2, graze: 3, browse: 4, trot: 5 };
const tracks = new WeakMap();
export function trackOf(it) {
  let tr = tracks.get(it);
  if (!tr) { tr = buildTrack(it); tracks.set(it, tr); }
  return tr;
}
function buildTrack(it) {
  const W = WILDLIFE, seed = (it.seed || 1) * 7.31 + (it.elk ? 3.3 : 0) + (it.dir > 0 ? 0.7 : 0), H = k => hash(seed + k * 1.37);
  const dur = it.dur || 70, N = Math.ceil(dur / DT) + 1, walk = it.walk, elk = !!it.elk;
  const segs = [];
  let t = 0, k = 0;
  while (t < dur + 5) {
    const r = H(k++);
    let seg;
    if (!segs.length) seg = { act: ACT.walk, d: 1.5 + 2.5 * H(k++), v: walk * (1 + W.pace * (H(k++) - 0.5)) };
    else if (segs[segs.length - 1].v > 0 && r < W.stops) {
      const q = H(k++), act = elk ? (q < 0.65 ? ACT.graze : ACT.look) : (q < 0.45 ? ACT.browse : ACT.look);
      seg = { act, d: (act === ACT.graze ? 2 : 1.2) + 2.4 * H(k++), v: 0 };
    } else if (r > 1 - W.trot) seg = { act: ACT.trot, d: 1.2 + 1.3 * H(k++), v: walk * 1.9 };
    else seg = { act: ACT.walk, d: 2.2 + 3.8 * H(k++), v: walk * (1 + W.pace * (H(k++) * 2 - 1)) };
    seg.t0 = t; t += seg.d; segs.push(seg);
  }
  const T = it.T, stare = T != null && H(99) < W.stare ? [T - 0.6 - 0.8 * H(98), T + 1.2 + 1.6 * H(97)] : null;
  const segAt = t => { let lo = 0; while (lo < segs.length - 1 && segs[lo + 1].t0 <= t) lo++; return segs[lo]; };
  const bias = (H(50) * 2 - 1) * W.slope, wseed = seed * 0.37;
  const lx = new Float32Array(N), ly = new Float32Array(N), ls = new Float32Array(N), la = new Uint8Array(N);
  let x = 0, y = 0, s = 0, v = segs[0].v, phi = bias;
  for (let i = 0; i < N; i++) {
    const tt = i * DT;
    let seg = segAt(tt), vt = seg.v, act = seg.act;
    if (stare && tt > stare[0] && tt < stare[1]) { vt = 0; act = ACT.look; }
    v += (vt - v) * Math.min(1, DT * 2.4);
    if (v < 0.15 && vt === 0) v = 0;
    const want = clamp(bias + W.wander * vn(tt / 5, wseed) - y * 0.045, -0.9, 0.9);
    if (v > 0.3) phi += clamp(want - phi, -0.7 * DT, 0.7 * DT);
    x += it.dir * Math.cos(phi) * v * DT; y += Math.sin(phi) * v * DT; s += v * DT;
    lx[i] = x; ly[i] = y; ls[i] = s; la[i] = act;
  }
  const lead = { x: lx, y: ly, s: ls, a: la, h0: Math.atan2(Math.sin(bias), it.dir * Math.cos(bias)) };
  const tr = { N, lead, members: [] };
  tr.members.push({ s: ls, o: new Float32Array(N), a: la });
  for (let m = 1; m < it.n; m++) {
    const ms = new Float32Array(N), mo = new Float32Array(N), ma = new Uint8Array(N), mH = q => hash(seed + m * 17.3 + q * 2.11);
    const calf = !elk, side = mH(1) < 0.5 ? -1 : 1;
    const gap0 = calf ? 9.5 : it.sp * m, spread = calf ? 4.4 : 1.6 + 4.4 * W.loose * mH(2);
    let sm = -gap0, vm = v, stopT = 0, stopAct = ACT.walk, nextStop = 2 + 6 * mH(3);
    for (let i = 0; i < N; i++) {
      const tt = i * DT, lead_s = ls[i], la_i = la[i];
      const gap = gap0 * (1 + (W.loose * 0.3 + (calf ? 0.25 : 0)) * vn(tt / 6, seed + m * 3.7));
      if (stopT <= 0 && tt > nextStop && W.stops > 0 && !calf) { stopT = 1 + 2.2 * mH(10 + Math.floor(tt)); stopAct = mH(20 + Math.floor(tt)) < (elk ? 0.65 : 0.4) ? ACT.graze : ACT.look; nextStop = tt + stopT + (4 + 8 * mH(30 + Math.floor(tt))) / Math.max(0.2, W.stops * 3); }
      let vt, act;
      const behind = lead_s - gap - sm;
      if (la_i === ACT.look || la_i === ACT.graze || la_i === ACT.browse) {
        vt = behind > 1 ? walk * 0.6 : 0; act = vt > 0 ? ACT.walk : (la_i === ACT.look ? ACT.look : ACT.graze);
      } else if (stopT > 0 && behind < it.sp * 2) { stopT -= DT; vt = 0; act = stopAct; }
      else {
        if (stopT > 0) stopT = 0;
        vt = clamp(behind * 0.9 + (la_i === ACT.trot ? walk * 1.9 : walk) * 0.75, 0, walk * 2.1);
        act = vt > walk * 1.45 ? ACT.trot : ACT.walk;
      }
      vm += (vt - vm) * Math.min(1, DT * 2.6);
      if (vm < 0.15 && vt === 0) vm = 0;
      const o = side * spread * ((calf ? 0.78 : 0.6) + (calf ? 0.22 : 0.4) * vn(tt / 7, seed + m * 9.1));
      let cap = lead_s - (calf ? 7 : it.sp * (Math.abs(o) < 4.4 ? 1 : 0.6));
      for (let q = 1; q < m; q++) { const Q = tr.members[q]; if (Math.abs(o - Q.o[i]) < 4.4) cap = Math.min(cap, Q.s[i] - it.sp * 0.95); }
      sm = Math.min(sm + vm * DT, cap);
      ms[i] = sm; ma[i] = act; mo[i] = o;
    }
    tr.members.push({ s: ms, o: mo, a: ma });
  }
  return tr;
}
function pointAt(tr, s) {
  const L = tr.lead, N = tr.N;
  if (s <= 0) { const c = Math.cos(L.h0), d = Math.sin(L.h0); return { x: c * s, y: d * s, h: L.h0 }; }
  let lo = 0, hi = N - 1;
  if (s >= L.s[hi]) {
    let j = hi - 1; while (j > 0 && L.s[j] >= L.s[hi] - 0.5) j--;
    const h = Math.atan2(L.y[hi] - L.y[j], L.x[hi] - L.x[j]) || L.h0, e = s - L.s[hi];
    return { x: L.x[hi] + Math.cos(h) * e, y: L.y[hi] + Math.sin(h) * e, h };
  }
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (L.s[mid] < s) lo = mid; else hi = mid; }
  const ds = L.s[hi] - L.s[lo] || 1, f = (s - L.s[lo]) / ds;
  return { x: L.x[lo] + (L.x[hi] - L.x[lo]) * f, y: L.y[lo] + (L.y[hi] - L.y[lo]) * f, h: Math.atan2(L.y[hi] - L.y[lo], L.x[hi] - L.x[lo]) };
}
function headingAt(tr, s, span = 2) {
  const a = pointAt(tr, s - span), b = pointAt(tr, s + span);
  return Math.atan2(b.y - a.y, b.x - a.x);
}
const sample = (arr, f) => { const i = Math.floor(f), j = Math.min(arr.length - 1, i + 1), q = f - i; return arr[Math.min(arr.length - 1, i)] * (1 - q) + arr[j] * q; };
export function memberAt(it, m, t) {
  const tr = trackOf(it), M = tr.members[m] || tr.members[0];
  const f = clamp(t / DT, 0, tr.N - 1), late = Math.max(0, t - (tr.N - 1) * DT);
  let s = sample(M.s, f), o = sample(M.o, f);
  const act = M.a[Math.round(f)];
  if (late > 0) s += it.walk * late;
  const v = (sample(M.s, Math.min(tr.N - 1, f + 1)) - sample(M.s, Math.max(0, f - 1))) / (2 * DT) || (late > 0 ? it.walk : 0);
  const mid = s, p = pointAt(tr, mid), h = headingAt(tr, mid);
  return { x: p.x - Math.sin(h) * o, y: p.y + Math.cos(h) * o, h, s, act, v, o };
}
export function spineAt(it, m, t, ahead, seg, n, tailSeg, tailN) {
  const tr = trackOf(it), M = tr.members[m] || tr.members[0];
  const f = clamp(t / DT, 0, tr.N - 1), late = Math.max(0, t - (tr.N - 1) * DT);
  const s = sample(M.s, f) + (late > 0 ? it.walk * late : 0), o = sample(M.o, f);
  const at = q => { const p = pointAt(tr, q), h = headingAt(tr, q, 1); return { x: p.x - Math.sin(h) * o, y: p.y + Math.cos(h) * o }; };
  const spine = [], tail = [];
  const s0 = s + ahead;
  for (let i = 0; i < n; i++) spine.push(at(s0 - seg * i));
  for (let i = 1; i <= tailN; i++) tail.push(at(s0 - seg * (n - 1) - tailSeg * i));
  return { spine, tail };
}
export function printsOf(it, m, t, stride) {
  const tr = trackOf(it), M = tr.members[m] || tr.members[0], out = [];
  const end = Math.min(tr.N - 1, Math.floor(t / DT));
  let next = 0, side = 1;
  for (let i = 0; i <= end; i++) {
    if (M.s[i] < next) continue;
    next = M.s[i] + stride / 2; side = -side;
    const p = pointAt(tr, M.s[i]), h = headingAt(tr, M.s[i], 1), o = M.o[i];
    out.push({ x: p.x - Math.sin(h) * o, y: p.y + Math.cos(h) * o, h, side });
  }
  return out;
}

export function setRare(o, visits, company) {
  if (o) Object.assign(RARE, o);
  const G = m => Math.max(4, Math.round(m * GATES_A_MINUTE / 1.5));
  if (visits) {
    visits.birds.gap = G(RARE.birds); visits.birds.chance = 1;
    const both = 1 / (1 / RARE.moose + 1 / RARE.elk);
    visits.moose.gap = G(both); visits.moose.chance = 1; visits.moose.herd = both / RARE.elk;
    if (visits.band) { visits.band.gap = G(RARE.band); visits.band.chance = 1; }
    visits.fox.gap = G(RARE.fox); visits.fox.chance = 1;
  }
  if (company) {
    company.every = { hare: RARE.hare * 60, caribou: RARE.caribou * 60, owl: RARE.owl * 60 };
    company.foxEvery = RARE.foxFree * 60;
  }
  return RARE;
}
