
import { el } from '../core/util.js';
import { courseKey, goalsMet, runOpen } from './slalomscore.js';
import { allRuns, courseLine } from './slalomhill.js';

const NS = 'slalom:';
const read = (st, k, fb = null) => { try { const raw = st.getItem(NS + k); return raw == null ? fb : JSON.parse(raw); } catch { return fb; } };
const write = (st, k, v) => st.setItem(NS + k, JSON.stringify(v));
const keys = st => { const out = []; try { for (let i = 0; i < st.length; i++) { const k = st.key(i); if (k && k.startsWith(NS)) out.push(k.slice(NS.length)); } } catch {  } return out; };
const obj = v => (v && typeof v === 'object' ? v : {});
const dayIso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const shown = () => courseLine();

export const current = st => { const c = obj(read(st, 'season')); return { n: Math.max(1, c.n | 0 || 1), from: typeof c.from === 'string' ? c.from : null, ghostFrom: c.ghostFrom | 0 || null }; };
export const past = st => { const p = read(st, 'seasons', []); return Array.isArray(p) ? p.filter(s => s && typeof s === 'object') : []; };
export const top = st => Math.max(current(st).n, ...past(st).map(s => s.n | 0));
const dataKey = n => 'season:data:' + n;
export const canPlay = (st, n) => n !== current(st).n && !!obj(read(st, dataKey(n))).data;
const gone = (st, k) => { try { st.removeItem(NS + k); } catch {  } };
const OWNED = new Set(['measure:skied', 'measure:ribbons', 'measure:open:best', 'runs:open', 'save:slalom', 'stats:slalom-open', 'opt:slalom:openFrom', 'opt:slalom:course']);
const owned = k => OWNED.has(k) || k.startsWith('stats:slalom-c') || (k.startsWith('slalom:ghost:') && k !== 'slalom:ghost:daily');

export function summary(st, now = new Date()) {
  const c = current(st), medals = [0, 0, 0, 0, 0], courses = {};
  let times = 0, goals = 0, goalsOf = 0;
  for (const n of shown()) {
    const s = obj(read(st, 'stats:' + courseKey(n)));
    const m = Math.min(4, Math.max(0, Number(s.medal) || 0));
    if (m) medals[m]++;
    if (s.bestTime != null) times++;
    const g = goalsMet(s); goals += g.filter(Boolean).length; goalsOf += g.length;
    if (s.bestTime != null || m || s.played) courses[n] = [s.bestTime ?? null, m, s.played | 0];
  }
  const o = obj(read(st, 'stats:slalom-open')), d = obj(read(st, 'stats:slalom-daily'));
  return { n: c.n, from: c.from, to: dayIso(now), medals, times, goals, goalsOf,
    open: Number(o.bestScore) || 0, openPlayed: (o.played | 0) > 0, level: o.goalLevel | 0, days: d.days | 0, courses };
}

const total = s => s.medals.slice(1).reduce((a, b) => a + b, 0);

export function lifetime(st) {
  const all = [...past(st), summary(st)];
  return { seasons: all.length, medals: all.reduce((n, s) => n + total(s), 0), diamonds: all.reduce((n, s) => n + (s.medals[4] || 0), 0),
    open: Math.max(0, ...all.map(s => s.open || 0)) };
}


const openRuns = st => {
  const get = n => obj(read(st, 'stats:' + courseKey(n)));
  const was = n => (courseKey(n) === 'slalom-c' + n ? {} : obj(read(st, 'stats:slalom-c' + n)));
  return allRuns().map((_, r) => r).filter(r => r > 0 && runOpen(r, get, was));
};

export function preview(st) {
  const s = summary(st), shut = openRuns(st).map(r => allRuns()[r]);
  return { n: s.n, next: top(st) + 1, medals: total(s), times: s.times, shut };
}

function leave(st, now) {
  const c = current(st), s = summary(st, now);
  const data = {};
  for (const k of keys(st)) if (owned(k)) data[k] = st.getItem(NS + k);
  try { st.setItem(NS + dataKey(c.n), JSON.stringify({ season: c, data })); } catch { return null; }
  write(st, 'seasons', [...past(st).filter(p => p.n !== c.n), s].sort((a, b) => a.n - b.n));
  return s;
}

export function startSeason(st, now = new Date()) {
  const was = current(st).n, next = top(st) + 1;
  if (!leave(st, now)) return null;
  for (const k of keys(st)) if ((owned(k) && k !== 'measure:open:best') || k === 'slalom:ghost:daily') gone(st, k);
  const d = obj(read(st, 'stats:slalom-daily')); write(st, 'stats:slalom-daily', { days: d.days | 0, medals: d.medals | 0 });
  write(st, 'season', { n: next, from: dayIso(now), ghostFrom: was });
  return next;
}

export function switchSeason(st, n, now = new Date()) {
  if (!canPlay(st, n)) return null;
  const snap = obj(read(st, dataKey(n)));
  if (!leave(st, now)) return null;
  gone(st, dataKey(n));
  for (const k of keys(st)) if (owned(k)) gone(st, k);
  for (const [k, v] of Object.entries(obj(snap.data))) if (typeof v === 'string' && owned(k)) { try { st.setItem(NS + k, v); } catch {  } }
  write(st, 'seasons', past(st).filter(p => p.n !== n));
  const c = obj(snap.season);
  write(st, 'season', { n, from: typeof c.from === 'string' ? c.from : null, ...(c.ghostFrom ? { ghostFrom: c.ghostFrom } : {}) });
  return n;
}

export function lastGhost(st, ghostKey) {
  if (!ghostKey) return null;
  const k = ghostKey.replace(/^slalom:ghost:/, ''), c = current(st);
  let g = null, vs = 'last season';
  if (c.ghostFrom) {
    const raw = obj(obj(read(st, dataKey(c.ghostFrom))).data)['slalom:ghost:' + k];
    try { g = typeof raw === 'string' ? JSON.parse(raw) : null; } catch { g = null; }
    if (c.ghostFrom !== c.n - 1) vs = seasonName({ n: c.ghostFrom });
  }
  return g && Array.isArray(g.x) && Array.isArray(g.y) && g.x.length === g.y.length ? { ...g, vs } : null;
}


const dateOf = iso => { const [y, m, d] = String(iso).split('-').map(Number); return new Date(y, m - 1, d); };
export const seasonName = s => `Season ${s.n}`;
export const seasonSpan = s => { const d = (iso, y) => dateOf(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(y ? { year: 'numeric' } : {}) }); const near = s.from && s.from !== s.to && s.from.slice(0, 7) === s.to.slice(0, 7);
  return s.from ? (s.from === s.to ? d(s.to, true) : `${d(s.from)} – ${near ? `${dateOf(s.to).getDate()}, ${s.to.slice(0, 4)}` : d(s.to, true)}`) : `Until ${d(s.to, true)}`; };
const many = (n, one, more = one + 's') => `${n.toLocaleString('en-US')} ${n === 1 ? one : more}`;

export const question = st => { const n = preview(st).next; return [`Start Season ${n}?`, `Start Season ${n}`]; };

export function questionLines(st) {
  const p = preview(st), open = p.shut.filter(r => r !== 'Green');
  return [
    ['It’s kept.', `Season ${p.n} goes on your shelf, flags and all. Go back any time.`],
    ['It’s fresh.', `Every course starts again${open.length ? ', and runs open as you earn them' : ''}.`],
    ...p.times ? [['It’s a race.', 'On every course, against last season’s you.']] : [],
  ];
}
export function switchLines(st, s) {
  const now = seasonName(summary(st));
  return [['As you left it.', 'Its flags, best times and open runs.'], [`${now} waits.`, 'It goes on your shelf, just as it is.']];
}

export const switchQuestion = s => [`Back to ${seasonName(s)}?`, `Play ${seasonName(s)}`];


export function shelf(st, { onStart, rest = false, pictures }) {
  const box = el('div', { class: 'ss-shelf' });
  const list = past(st).slice().sort((a, b) => b.n - a.n);
  if (list.length) {
    const L = lifetime(st);
    box.append(el('p', { class: 'ss-life' }, el('b', { text: `${L.seasons === 2 ? 'Both' : `All ${L.seasons}`} seasons: ` }), `${many(L.medals, 'medal')}` + (L.diamonds ? `, ${L.diamonds} Diamond` : '') + (L.open ? ` · Open hill best ${L.open.toLocaleString('en-US')} gates` : '')));
  }
  if (list.length) box.append(pictures(list));
  if (list.length && list.some(s => canPlay(st, s.n))) box.append(el('p', { class: 'ss-note', text: 'Touch a season to look closer, or to go back to it.' }));
  if (onStart) {
    const b = el('button', { class: 'btn ss-start', type: 'button', text: `Start Season ${top(st) + 1}` });
    b.addEventListener('click', onStart); b.disabled = rest;
    box.append(b, el('p', { class: 'ss-note', text: `A fresh start: this season goes on your shelf${' to come back to'}, and every course starts again.` }));
  }
  return box;
}
