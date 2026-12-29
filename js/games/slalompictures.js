import { keep } from './slalompalette.js';
import { busy, urgent } from '../core/turn.js';

export const PICTURES = {
  store: 'slalom.courses',
  run: 600,
  see: [70, 140],
  top: 4,
  soon: 260,
  near: [1, 4],
  once: 6,
  fast: 18,
  again: [600, 2500],
  late: 20000,
};
const HERE = new Map(), KEPT = new Set();
const layers = A => (A.P.o ? [[A.P.g, A.g], [A.P.o, A.o]] : [[A.P.g, A.g]]), stripsOf = P => (P.o ? [...P.g, ...P.o.filter(Boolean)] : P.g), filesOf = P => [...stripsOf(P), ...P.spr.map(q => q[1])];
const urlOf = (P, f) => new URL(`../../courses/${P.dir}/${f}`, import.meta.url).href;
const wait = ms => new Promise(ok => setTimeout(ok, ms)), now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const shelf = async () => { try { return typeof caches === 'undefined' ? null : await caches.open(PICTURES.store); } catch { return null; } };

export function openPictures(P) {
  let A = HERE.get(P.dir);
  if (!A) HERE.set(P.dir, A = {
    P, M: { ...P, n: P.g.length }, g: [], o: [], s: {}, blob: new Map(), going: new Set(), up: new Set(), at: 0, asks: [], lost: false, open: false, since: 0, got: 0,
    todo: [...[P.g, P.o || []].flatMap(L => L.map((f, i) => ({ f, i })).filter(t => t.f)).filter((t, k, L) => L.findIndex(q => q.f === t.f) === k), ...P.spr.map(q => ({ f: q[1], q }))],
  });
  return A;
}
const unpack = async (b, f = '') => {
  if (f.endsWith('.bin')) return new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  try { return await createImageBitmap(b); } catch {  }
  const I = new Image(); I.src = URL.createObjectURL(b);
  await new Promise(ok => { I.onload = I.onerror = ok; });
  return I;
};
const close = q => { if (q && q.close) q.close(); };

const LIGHT = new WeakMap(), CAST = new WeakMap();
export function inLight(im, color) {
  if (!color) return im;
  let q = LIGHT.get(im);
  if (!q || q.color !== color) {
    const c = q ? q.c : document.createElement('canvas'), g = c.getContext('2d'); c.width = im.width; c.height = im.height;
    keep(() => { g.drawImage(im, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0); }, null, []);
    LIGHT.set(im, q = { color, c });
  }
  return q.c;
}
export function inShade(im, color) {
  if (!color) return im;
  let q = CAST.get(im);
  if (!q || q.color !== color) {
    const c = q ? q.c : document.createElement('canvas'), g = c.getContext('2d'); c.width = im.width; c.height = im.height;
    keep(() => { g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height); }, null, []);
    CAST.set(im, q = { color, c });
  }
  return q.c;
}

export const takePicture = async (P, f) => unpack(await get(P, f));
export const dropPicture = q => close(q);
async function get(P, f) {
  const url = urlOf(P, f), box = await shelf();
  try { const q = box && await box.match(url); if (q) return await q.blob(); } catch {  }
  for (let k = 0; ; k++) {
    const stop = typeof AbortController === 'undefined' ? null : new AbortController(), late = stop && setTimeout(() => stop.abort(), PICTURES.late);
    try {
      const r = await fetch(url, stop ? { signal: stop.signal } : {});
      if (!r.ok) throw new Error(String(r.status));
      const b = await r.blob();
      if (box) try { await box.put(url, new Response(b, { headers: { 'content-type': 'image/webp' } })); } catch {  }
      return b;
    } catch (e) { if (k >= PICTURES.again.length) throw e; await wait(PICTURES.again[k]); } finally { clearTimeout(late); }
  }
}
const fromOf = (P, q) => (P.from && P.from[q[0]]) ?? -1e9;
const runOf = A => (A.P.run && (!A.got || A.got / Math.max(1, now() - A.since) > PICTURES.fast) ? A.P.run : PICTURES.run);
const packed = (A, i) => layers(A).every(([f]) => !f[i] || A.blob.has(f[i])), unpacked = (A, i) => layers(A).every(([f, im]) => !f[i] || im[i]);
const aheadOf = A => { for (let i = stripAt(A, A.at); i <= stripAt(A, A.at + PICTURES.run); i++) if (!packed(A, i)) return false; return true; };
const wanted = (A, t, y, to) => (t.q ? fromOf(A.P, t.q) < to : t.i >= stripAt(A, y - PICTURES.see[0]) && t.i <= stripAt(A, to));
const rank = (A, t) => { if (t.q) { const f = fromOf(A.P, t.q); return f > -1e9 ? Math.max(2, f - A.at) : A.P.from ? 1 : 260; } const y = A.M.y0 + t.i * A.M.strip - A.at; return y > -PICTURES.see[0] - A.M.strip ? y : 1e6 - y; };
function pump(A) {
  const most = busy(1) && A.open && aheadOf(A) ? 2 : PICTURES.once;
  const first = A.open && A.asks.find(q => !q.all && q.run == null && !readyAt(A, q.y)), soon = first && first.y + runOf(A);
  while (A.going.size < most && A.todo.length) {
    let k = 0; for (let i = 1; i < A.todo.length; i++) if (rank(A, A.todo[i]) < rank(A, A.todo[k])) k = i;
    if (first && A.going.size && !wanted(A, A.todo[k], first.y, soon)) break;
    const [t] = A.todo.splice(k, 1); A.going.add(t); if (!A.since) A.since = now();
    get(A.P, t.f).then(async b => {
      A.blob.set(t.f, b); A.got += b.size;
      if (t.q && A.open) await stand(A, t.q);
    }, () => { A.lost = true; A.todo.push(t); }).then(() => { A.going.delete(t); if (A.lost) { if (!A.going.size) tell(A); } else { pump(A); tell(A); } });
  }
}
const away = (A, name) => { const o = A.P.only && A.P.only[name], w = A.P.when && A.P.when[name]; return !!o && (A.at < o[0] - PICTURES.soon || A.at > o[1] || (!!w && w !== A.sur)); };
async function stand(A, [name, f, x, y, w, h]) { const b = A.blob.get(f); if (!b || A.s[name] || away(A, name) || A.up.has(name)) return; A.up.add(name); const im = await unpack(b, f); A.up.delete(name); if (A.open && !A.s[name]) A.s[name] = { im, x, y, w, h }; else close(im); }
const stripAt = (A, y) => Math.min(A.M.n - 1, Math.max(0, Math.floor((y - A.M.y0) / A.M.strip)));
function strip(A, i) {
  for (const [f, im] of layers(A)) {
    if (!f[i] || im[i] !== undefined) continue;
    const b = A.blob.get(f[i]); if (!b) continue;
    im[i] = null;
    unpack(b).then(q => { if (im[i] === null && A.open && layers(A).some(l => l[1] === im)) im[i] = q; else close(q); tell(A); });
  }
}
const unpackFrom = (A, y) => { for (let i = stripAt(A, y - PICTURES.see[0]); i <= stripAt(A, y + PICTURES.see[1]); i++) strip(A, i); };
const readyAt = (A, y, run = runOf(A)) => {
  if (!A.open || A.P.spr.some(q => (A.P.only && A.P.only[q[0]] ? y > A.P.only[q[0]][0] - PICTURES.soon && y < A.P.only[q[0]][1] && !away(A, q[0]) && !A.s[q[0]] : !A.s[q[0]] && fromOf(A.P, q) < y + run))) return false;
  for (let i = stripAt(A, y - PICTURES.see[0]); i <= stripAt(A, y + run); i++) if (!packed(A, i)) return false;
  for (let i = stripAt(A, y - PICTURES.see[0]); i <= stripAt(A, y + PICTURES.see[1]); i++) if (!unpacked(A, i)) return false;
  return true;
};
function tell(A) {
  if (!A.todo.length && !A.going.size) KEPT.add(A.P.dir);
  if (A.open) for (const { y, all } of A.asks) if (!all) for (let i = stripAt(A, y - PICTURES.see[0]); i <= stripAt(A, y + PICTURES.see[1]); i++) strip(A, i);
  A.asks = A.asks.filter(({ y, run, all, ok }) => {
    if (!all && A.open) unpackFrom(A, y);
    if (all ? !A.todo.length && !A.going.size : readyAt(A, y, run)) { ok(true); return false; }
    if (A.lost && !A.going.size) { ok(false); return false; }
    return true;
  });
}
export function shareHere(P, y = 0) {
  const A = HERE.get(P.dir); if (!A) return 0;
  const run = runOf(A), want = [...P.spr.filter(q => fromOf(P, q) < y + run).map(q => q[1]), ...layers(A).flatMap(([f]) => f.slice(stripAt(A, y - PICTURES.see[0]), stripAt(A, y + run) + 1).filter(Boolean))];
  return want.filter(f => A.blob.has(f)).length / want.length;
}
export const picturesReady = (P, y = 0) => { const A = HERE.get(P.dir); return !!A && readyAt(A, y); };
export function bringPictures(P, y = 0, sur = null) {
  const A = openPictures(P); A.sur = sur;
  A.open = true; A.lost = false; A.at = y;
  for (const q of P.spr) stand(A, q).then(() => tell(A));
  unpackFrom(A, y);
  const here = new Promise(ok => { A.asks.push({ y, ok }); pump(A); tell(A); });
  if (!readyAt(A, y)) urgent(new Promise(ok => A.asks.push({ y, run: PICTURES.run, ok })));
  return here;
}
export function storePictures(P) {
  const A = openPictures(P);
  A.lost = false;
  return new Promise(ok => { A.asks.push({ all: true, ok }); pump(A); tell(A); });
}
export function nearPictures(A, top, bottom, sur = null, aside = false) {
  if (!A.open) return;
  if (!aside) A.sur = sur;
  const a = stripAt(A, top) - PICTURES.near[0], b = stripAt(A, bottom) + (aside ? 1 : PICTURES.near[1]), t = aside || A.also ? now() : 0;
  for (let i = Math.max(0, a); i <= Math.min(A.M.n - 1, b); i++) strip(A, i);
  if (aside) { A.also = [a - 1, b + 2, t]; return; }
  const also = A.also && t - A.also[2] < 1500 ? A.also : null;
  for (const [, im] of layers(A)) for (let i = PICTURES.top; i < im.length; i++) if (im[i] && (i < a - 1 || i > b + 2) && !(also && i >= also[0] && i <= also[1])) { close(im[i]); delete im[i]; }
  A.at = top;
  for (const q of A.P.only ? A.P.spr : []) if (A.P.only[q[0]]) { if (!away(A, q[0])) stand(A, q); else if (A.s[q[0]]) { close(A.s[q[0]].im); delete A.s[q[0]]; } }
  if (A.lost && !A.going.size && Date.now() - (A.tried || 0) > 4000) { A.tried = Date.now(); A.lost = false; pump(A); }
}
export function restPictures(P = null) {
  for (const A of HERE.values()) {
    if ((P && A.P.dir === P.dir) || !A.open) continue;
    A.open = false;
    for (const [, im] of layers(A)) for (const q of im) close(q);
    for (const q of Object.values(A.s)) close(q.im);
    A.g = []; A.o = []; A.s = {};
    A.asks = A.asks.filter(({ run, ok }) => { if (run) ok(false); return !run; });
    if (KEPT.has(A.P.dir) && !A.asks.length) HERE.delete(A.P.dir);
  }
}

export const hasPictures = P => KEPT.has(P.dir);
export async function lookStored(list) {
  const box = await shelf(); if (!box) return;
  try {
    const got = new Set((await box.keys()).map(r => r.url));
    for (const P of list) if (filesOf(P).every(f => got.has(urlOf(P, f)))) KEPT.add(P.dir); else if (!HERE.has(P.dir)) KEPT.delete(P.dir);
  } catch {  }
}
export async function tidyPictures(list) {
  const box = await shelf(); if (!box) return 0;
  const used = new Set(list.flatMap(P => filesOf(P).map(f => urlOf(P, f))));
  let n = 0;
  try { for (const r of await box.keys()) if (!used.has(r.url)) { await box.delete(r); n++; } } catch {  }
  return n;
}
