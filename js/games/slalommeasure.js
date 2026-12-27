import { clamp, fmtNum } from '../core/util.js';
import { store } from '../core/store.js';
import { TUNE, grade } from './slalomhill.js';

export const M_PER_UNIT = 0.25;
export const MEASURE = { units: 'region', chain: true, season: true };
export const setMeasure = o => Object.assign(MEASURE, o);
export const CHAIN = { gap: 2.5, show: 1.6 };
export const TIGHT = { m: 0.75, room: 2 };
const LINK_WORDS = { tight: 'Tight gate', air: 'Clean landing', bank: 'Bank', skim: 'Pond skim', quick: 'Quick line', water: 'Water saved', wave: 'Wave caught', narrow: 'Narrow way', zone: 'Landing zone' };

const MILES = ['US', 'LR', 'MM'];
export function regionOf(lang) {
  try {
    const l = lang || (typeof navigator !== 'undefined' && (navigator.languages && navigator.languages[0] || navigator.language)) || Intl.DateTimeFormat().resolvedOptions().locale;
    const L = new Intl.Locale(l);
    return (L.region || (L.maximize && L.maximize().region) || '').toUpperCase();
  } catch { return ''; }
}
export const imperial = (lang) => MEASURE.units === 'imperial' || (MEASURE.units === 'region' && MILES.includes(regionOf(lang)));
const FT = 3.28084, MI = 1609.344;
export const distText = (m, imp = imperial()) => imp ? `${fmtNum(Math.round(m * FT))} ft` : `${fmtNum(Math.round(m))} m`;
export const farText = (m, imp = imperial()) => imp ? (m < MI / 10 ? distText(m, true) : `${(m / MI).toFixed(1)} mi`) : m < 1000 ? distText(m, false) : `${(m / 1000).toFixed(1)} km`;
export const speedText = (ms, imp = imperial()) => imp ? `${Math.round(ms * 2.23694)} mph` : `${Math.round(ms * 3.6)} km/h`;
export const gapText = (m, imp = imperial()) => imp ? `${Math.max(1, Math.round(m * 39.3701))} in` : `${Math.max(1, Math.round(m * 100))} cm`;

export const measureOn = S => !!S && !S.practice && !S.free;
const M0 = S => S.meas || (S.meas = { y0: S.y, top: 0, close: null, tight: 0, banks: 0, landings: 0, chain: null, flash: null, longest: 0, kept: 0, skids: 0, brushes: 0, bigSkids: 0, knocks: 0 });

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
  const link = k => {
    const c = m.chain || (m.chain = { links: [], t: 0 });
    c.links.push(LINK_WORDS[k]); c.t = S.time;
  };
  for (const e of ev) {
    if (e.fall || e.pole || (e.gate && !e.made)) { if (m.chain) end(m, true, S.time); }
    if (e.gate && e.made && !e.flown) {
      const touched = !!(e.gate.hit && e.gate.hit.at === S.time);
      const sp = touched ? null : spareOf(S, e.gate);
      if (sp != null) {
        if (m.close == null || sp < m.close) m.close = sp;
        if (sp <= TIGHT.m) { m.tight++; if (MEASURE.chain && !(S.world && S.world.carries)) link('tight'); }
      }
    }
    if (e.bank) m.banks++;
    if (e.land && !e.hard) m.landings++;
    if (e.pivot) { m.skids++; if (e.pivot >= SMOOTH.skid) m.bigSkids = (m.bigSkids || 0) + 1; }
    if (e.pole && !e.fall) { m.brushes++; if ((e.square ?? 1) >= SMOOTH.knock) m.knocks = (m.knocks || 0) + 1; }
    const k = e.bank ? 'bank' : e.quick ? 'quick' : e.tick === 'pond' ? 'skim' : e.tick === 'water' ? 'water' : e.tick === 'wave' ? 'wave' : (e.tick === 'fork' || e.tick === 'bridge') ? 'narrow' : e.tick === 'zone' ? 'zone' : e.land && !e.hard && !e.zone && !e.soft && !e.deep && !(S.world && S.world.hops != null) ? 'air' : null;
    if (k && MEASURE.chain) link(k);
  }
  if (m.chain && S.time - m.chain.t > CHAIN.gap) end(m, false, S.time);
}
function end(m, broken, t) {
  const c = m.chain; m.chain = null;
  if (!c) return;
  if (!broken && c.links.length > m.longest) m.longest = c.links.length;
  m.flash = { broken, t, n: c.links.length, links: c.links };
}
export function chainOf(S) {
  const m = S && S.meas;
  if (!m) return null;
  const words = links => { const L = [...new Set(links)], late = [...new Set([...links].reverse())].slice(0, 3); return L.filter(w => late.includes(w)).map((w, i) => (i === 0 && L.length <= 3 ? w : '+ ' + w)); };
  if (m.chain) return { kind: 'grow', lines: words(m.chain.links) };
  if (m.flash && S.time - m.flash.t < CHAIN.show) { const F = m.flash; return F.n > 1 || F.broken ? { kind: F.broken ? 'broken' : 'done', lines: words(F.links) } : null; }
  return null;
}
export function measureEnd(S) {
  const m = M0(S);
  if (m.chain) end(m, false, S.time);
  return m;
}

export const BADGES = { rows: 'speed', look: 'line', miss: 'faint', where: 'line' };
export const setBadges = o => Object.assign(BADGES, o);
export const badgeLine = (S, head = '') => [head, ...(BADGES.look === 'line' ? badgesOf(S).filter(b => b.got).map(b => b.label) : [])].filter(Boolean).join(' · ');
export function badgeParts(S, head = '', only = null) {
  const bs = BADGES.look === 'line' ? badgesOf(S).filter(b => (b.got || BADGES.miss !== 'hide') && (!only || only.has(b.id))).map(b => ({ text: b.label, miss: !b.got, why: b.why })) : [];
  const news = head ? [{ text: head }] : [];
  return (BADGES.where === 'own' ? [news, bs] : [[...news, ...bs]]).filter(l => l.length);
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

export const SMOOTH = { rule: 'knock', knock: 0.5, skid: 0.7 };
export const setSmooth = o => Object.assign(SMOOTH, o);
export function smoothOf(m, rule = SMOOTH.rule) {
  if (!m) return { got: false, why: '' };
  const skids = m.skids || 0, brushes = m.brushes || 0;
  const said = (sk, fl, flagWord) => [sk ? plural(sk, rule === 'knock' ? 'big skid' : 'skid') : '', fl ? (fl > 1 ? `${flagWord} ${fl} flags` : `${flagWord} a flag`) : ''].filter(Boolean).join(', ');
  if (rule === 'knock') { const k = m.bigSkids || 0, n = m.knocks || 0; return { got: !k && !n, why: said(k, n, 'hit') }; }
  if (rule === 'skids') return { got: !skids, why: said(skids, 0) };
  if (rule === 'one') return { got: skids + brushes <= 1, why: said(skids, brushes, 'brushed') };
  return { got: !skids && !brushes, why: said(skids, brushes, 'brushed') };
}
export const smoothAll = m => Object.fromEntries(['knock', 'skids', 'one', 'all'].map(r => [r, smoothOf(m, r).got]));

export function measureRows(S, imp = imperial()) {
  const m = S && S.meas;
  if (!m) return [];
  const rows = [];
  if (m.top > 0) rows.push({ id: 'speed', label: 'Top speed', text: speedText(m.top * M_PER_UNIT, imp) });
  if (S.tr && S.tr.best) rows.push({ id: 'trick', label: 'Best trick', text: S.tr.best.word });
  if (BADGES.rows === 'speed') return rows;
  if (m.close != null) rows.push({ id: 'gates', label: 'Closest pass', text: gapText(m.close, imp), sub: m.tight ? `${fmtNum(m.tight)} tight gate${m.tight > 1 ? 's' : ''}` : '' });
  if (m.banks) rows.push({ id: 'bank', label: 'Banks ridden', text: fmtNum(m.banks) });
  if (m.landings) rows.push({ id: 'air', label: 'Clean landings', text: fmtNum(m.landings) });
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
export const seasonSkied = () => store.get(SKIED_KEY, 0) || 0;
export function skiedAdd(S, final = false) {
  if (!S || !S.started) return 0;
  const m = M0(S), d = Math.max(0, S.y - m.y0) * M_PER_UNIT, add = d - m.kept;
  if (add >= (final ? 0.5 : 25)) { store.set(SKIED_KEY, Math.round((seasonSkied() + add) * 10) / 10); m.kept = d; }
  return add;
}
export const skiedLive = S => seasonSkied() + (S && S.meas ? clamp(Math.max(0, S.y - S.meas.y0) * M_PER_UNIT - S.meas.kept, 0, 1e9) : 0);
