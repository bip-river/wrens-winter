
const jobs = new Map();
let timer = 0, lastFrame = -1e9;
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const browser = () => typeof document !== 'undefined' && typeof setTimeout === 'function';

export const WORK = { held: 10, share: 0.7, most: 8, least: 1, urgent: 4, idle: 120, on: true };
export const setWork = o => Object.assign(WORK, o);

export function job(key, make, pri = 0) {
  if (!WORK.on) return;
  const j = jobs.get(key);
  if (j) { if (pri < j.pri) j.pri = pri; return; }
  jobs.set(key, { pri, make, it: null });
  pump();
}
export const pending = key => jobs.has(key);
export const count = () => jobs.size;
export function drop(prefix) { for (const [k, j] of jobs) if (k.startsWith(prefix) && !j.it) jobs.delete(k); }

export function need(key) {
  const j = jobs.get(key);
  if (!j) return;
  jobs.delete(key);
  run(j, Infinity);
}

function run(j, until) {
  if (!j.it) { const it = j.make(); if (!it || typeof it.next !== 'function') return true; j.it = it; }
  while (true) {
    if (j.it.next().done) return true;
    if (now() >= until) return false;
  }
}

export function work(ms) {
  const until = now() + ms;
  while (jobs.size && now() < until) {
    let best = null, bk = null;
    for (const [k, j] of jobs) if (!best || j.pri < best.pri) { best = j; bk = k; }
    if (run(best, until)) jobs.delete(bk);
  }
}

let near = -Infinity, nearer = -Infinity;
export const nearTo = (y, y2 = -Infinity) => { near = y; nearer = y2; };
let every = 16.7;
export function afterFrame(drawMs) {
  const t = now(), gap = t - lastFrame;
  if (gap > 4 && gap < 40) every += (gap - every) * (gap < every ? 0.3 : 0.01);
  lastFrame = t;
  if (!jobs.size) return;
  let soon = 0;
  for (const j of jobs.values()) if (j.pri < nearer) { soon = 2; break; } else if (j.pri < near) soon = 1;
  work(Math.max(soon === 2 ? WORK.most : soon ? WORK.urgent : WORK.least, Math.min(WORK.most, every * WORK.share - drawMs)));
}

function pump() {
  if (timer || !browser()) return;
  timer = setTimeout(() => {
    timer = 0;
    if (!jobs.size) return;
    if (now() - lastFrame > WORK.idle) work(WORK.held);
    pump();
  }, now() - lastFrame > WORK.idle ? 0 : 50);
}
