import { fmtNum } from '../core/util.js';
import { store } from '../core/store.js';
import { TUNE, grade } from './slalomhill.js';

export const M_PER_UNIT = 0.25;
export const CHAIN = { gap: 2.5 };
export const TIGHT = { m: 0.75, room: 2 };

const MILES = ['US', 'LR', 'MM'];
export function regionOf(lang) {
  try {
    const l = lang || (typeof navigator !== 'undefined' && (navigator.languages && navigator.languages[0] || navigator.language)) || Intl.DateTimeFormat().resolvedOptions().locale;
    const L = new Intl.Locale(l);
    return (L.region || (L.maximize && L.maximize().region) || '').toUpperCase();
  } catch { return ''; }
}
export const imperial = (lang) => MILES.includes(regionOf(lang));
const FT = 3.28084, MI = 1609.344;
export const distText = (m, imp = imperial()) => imp ? `${fmtNum(Math.round(m * FT))} ft` : `${fmtNum(Math.round(m))} m`;
export const farText = (m, imp = imperial()) => imp ? (m < MI / 10 ? distText(m, true) : `${(m / MI).toFixed(1)} mi`) : m < 1000 ? distText(m, false) : `${(m / 1000).toFixed(1)} km`;
export const speedText = (ms, imp = imperial()) => imp ? `${Math.round(ms * 2.23694)} mph` : `${Math.round(ms * 3.6)} km/h`;

export const measureOn = S => !!S && !S.practice && !S.free;
const M0 = S => S.meas || (S.meas = { y0: S.y, top: 0, chain: null, longest: 0, kept: 0, bigSkids: 0, knocks: 0 });

export function distOf(S) {
  if (!S) return 0;
  const m = S.meas, y0 = m ? m.y0 : 0;
  return Math.max(0, S.y - y0) * M_PER_UNIT + (S.mode === 'open' ? aboveOf(S) : 0);
}
function aboveOf(S) {
  if (!S.from) return 0;
  if (S.aboveM != null) return S.aboveM;
  let u = 0;
  for (let n = 0; n < S.from; n++) u += grade(S, n).dy;
  return (S.aboveM = u * M_PER_UNIT);
}

export function spareOf(S, gate) {
  const p = TUNE.pole;
  if (gate.kind === 'closed') return null;
  if (gate.kind === 'single') return Math.max(0, (S.x - gate.pole) * gate.pass - p) * M_PER_UNIT;
  const way = [gate, gate.alt, gate.alt2].filter(Boolean).find(a => Math.abs(S.x - a.x) <= a.w / 2) || gate;
  if (way.w / 2 - p < TIGHT.room) return null;
  return Math.max(0, way.w / 2 - Math.abs(S.x - way.x) - p) * M_PER_UNIT;
}

export function measureStep(S, ev) {
  if (!S) return;
  const m = M0(S);
  if (S.speed > m.top && !(S.down > 0)) m.top = S.speed;
  if (!measureOn(S)) return;
  const link = () => {
    const c = m.chain || (m.chain = { n: 0, t: 0 });
    c.n++; c.t = S.time;
  };
  for (const e of ev) {
    if (e.fall || e.pole || (e.gate && !e.made)) { if (m.chain) end(m, true); }
    if (e.gate && e.made && !e.flown && !e.gate.easy) {
      const touched = !!(e.gate.hit && e.gate.hit.at === S.time);
      const sp = touched ? null : spareOf(S, e.gate);
      if (sp != null && sp <= TIGHT.m && !(S.world && S.world.carries)) link();
    }
    if (e.pivot >= SMOOTH.skid) m.bigSkids++;
    if (e.pole && !e.fall && (e.square ?? 1) >= SMOOTH.knock) m.knocks++;
    if (e.bank || ['pond', 'water', 'wave', 'eagle', 'fork', 'bridge', 'zone'].includes(e.tick) || (e.land && !e.hard && !e.zone && !e.soft && !e.deep && !(S.world && S.world.hops != null))) link();
  }
  if (m.chain && S.time - m.chain.t > CHAIN.gap) end(m);
}
function end(m, broken) {
  const c = m.chain; m.chain = null;
  if (c && !broken && c.n > m.longest) m.longest = c.n;
}
export function measureEnd(S) {
  const m = M0(S);
  if (m.chain) end(m);
  return m;
}

export function badgeParts(S, head = '', only = null) {
  const bs = badgesOf(S).filter(b => !only || only.has(b.id)).map(b => ({ text: b.label, miss: !b.got, why: b.why }));
  const news = head ? [{ text: head }] : [];
  return [[...news, ...bs]].filter(l => l.length);
}
const plural = (n, one) => (n > 1 ? `${n} ${one}s` : `a ${one}`);
export function badgesOf(S) {
  const m = S && S.meas;
  if (!m || !measureOn(S) || S.mode === 'open') return [];
  const miss = S.missed || 0, falls = S.falls || 0;
  return [
    { id: 'clean', label: 'Clean', got: !miss && !falls, why: [miss ? (miss > 1 ? `missed ${miss} gates` : 'missed a gate') : '', falls ? (falls > 1 ? `fell ${falls} times` : 'fell') : ''].filter(Boolean).join(', ') },
    { id: 'smooth', label: 'Smooth', ...smoothOf(m) },
    ...(S.kicks ? [{ id: 'style', label: 'Style', got: ((S.tr && S.tr.styled) || 0) >= S.kicks, why: (S.pipes || []).length ? 'three tricks in the halfpipe' : 'a jump without one' }] : []),
    ...(S.collect && S.collect.all ? [{ id: 'ribbons', label: 'Every ribbon', got: S.collect.got >= S.collect.all, why: 'some got away' }] : []),
  ];
}

export const SMOOTH = { knock: 0.5, skid: 0.7 };
export function smoothOf(m) {
  const k = (m && m.bigSkids) || 0, n = (m && m.knocks) || 0;
  return { got: !!m && !k && !n, why: [k ? plural(k, 'big skid') : '', n ? (n > 1 ? `hit ${n} flags` : 'hit a flag') : ''].filter(Boolean).join(', ') };
}

export function measureRows(S, imp = imperial()) {
  const m = S && S.meas;
  if (!m) return [];
  const rows = [];
  if (m.top > 0) rows.push({ id: 'speed', label: 'Top speed', text: speedText(m.top * M_PER_UNIT, imp) });
  if (S.tr && S.tr.best) rows.push({ id: 'trick', label: 'Best trick', text: S.tr.best.word });
  return rows;
}

const OPEN_KEY = 'measure:open:best';
export const openBest = () => store.get(OPEN_KEY, null);
export function keepOpen(m) {
  const was = openBest();
  const best = was == null || m > was;
  if (best) store.set(OPEN_KEY, Math.round(m));
  return { was, best };
}
const SKIED_KEY = 'measure:skied';
export const skiedAll = () => store.get(SKIED_KEY, 0) || 0;
export function skiedAdd(S, final = false) {
  if (!S || !S.started) return 0;
  const m = M0(S), d = Math.max(0, S.y - m.y0) * M_PER_UNIT, add = d - m.kept;
  if (add >= (final ? 0.5 : 25)) { store.set(SKIED_KEY, Math.round((skiedAll() + add) * 10) / 10); m.kept = d; }
  return add;
}
