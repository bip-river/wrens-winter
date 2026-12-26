
import { installPalette } from './games/slalompalette.js';
import { GAME } from './app.js';
import { el } from './core/util.js';
import { haptics } from './core/haptics.js';
import { makeBackup, backupName, readBackup, describe, restoreBackup } from './core/backup.js';
import { sound } from './core/sound.js';
import { music } from './core/music.js';
import { follow as followSong, playing as playingSong, singing, SONG, songFailed } from './games/slalomsong.js';
import './core/sfx.js';
import { SETS } from './core/musicsets.js';
import { openSettings } from './core/settings.js';
import { switches } from './core/switches.js';
import { meter, describe as frameWords } from './core/framemeter.js';
import { followTop } from './core/topcolor.js';
import { lowered, SHARP } from './games/slalomsharp.js';
import { NAME, appName } from './games/slalomhername.js';
import { MENUS, menusOn, startMenus, watchWrap, leave, pull, knob, say, muffled, X_ICON } from './games/slalommenu.js';

installPalette();

export const VERSION = '0.103.0';

const $ = id => document.getElementById(id);
const play = $('play'), overlay = $('overlay');
const statusEl = $('status'), toolsEl = $('tools'), stage = $('stage');

let current = null;
let loadToken = 0;
let toastTimer = 0;
const toolMap = new Map();


function closeNode(node) { leave(node); }

function closeOverlays() { overlay.replaceChildren(); }
function topOverlay() { return [...overlay.children].reverse().find(n => !n.classList.contains('going')) || null; }

function scrim(center, dismissable = true) {
  const s = el('div', { class: 'scrim' + (center ? ' center' : '') });
  if (dismissable) s.addEventListener('click', e => { if (e.target === s) closeNode(s); });
  overlay.append(s);
  return s;
}

let fromMenu = null;
function openMenu() { if (current && current.game.menu) menuSheet(titleText(), current.game.menu()); }
function openMore() { if (current && current.game.menu) menuSheet(titleText(), current.game.menu(), 'more'); }
openMenu.label = 'Menu'; openMore.label = 'More';
function takeBack() { const b = fromMenu; fromMenu = null; return b; }
function navBar(title, { back, close, label = 'Menu' }) {
  const b = back ? el('button', { class: 'page-back', type: 'button', text: '‹ ' + label }) : el('span', { class: 'page-back', 'aria-hidden': 'true' });
  if (back) b.addEventListener('click', back);
  const x = el('button', { class: 'page-x', type: 'button', 'aria-label': 'Close', html: X_ICON });
  x.addEventListener('click', close);
  return el('div', { class: 'page-nav' }, b, el('h2', { class: 'page-title', text: title }), x);
}
function backStep() {
  const top = topOverlay();
  if (top) return { node: top.firstElementChild && top.classList.contains('scrim') ? top.firstElementChild : top, go: top._back || (() => closeNode(top)) };
  const m = current && document.querySelector('.sm-map:not(.going)');
  return m && m._back ? { node: m, go: m._back } : null;
}
{
  let x0 = null, y0 = 0, step = null, dx = 0;
  const reset = () => { if (step) { step.node.style.transition = 'transform .18s ease-out'; step.node.style.transform = ''; } };
  document.addEventListener('touchstart', e => {
    const t = e.touches[0];
    step = e.touches.length === 1 && t.clientX < 22 ? backStep() : null;
    x0 = step ? t.clientX : null; y0 = t.clientY; dx = 0;
  }, { capture: true, passive: true });
  document.addEventListener('touchmove', e => {
    if (x0 == null) return;
    const t = e.touches[0];
    dx = t.clientX - x0;
    if (Math.abs(t.clientY - y0) > Math.max(30, dx)) { reset(); x0 = null; return; }
    if (dx > 8) { step.node.style.transition = 'none'; step.node.style.transform = `translateX(${Math.round(dx * 0.9)}px)`; }
  }, { capture: true, passive: true });
  const end = () => {
    if (x0 == null) return;
    x0 = null;
    if (dx > 70 && menusOn()) step.go();
    else if (dx > 70) { const s = step; s.node.style.transition = 'transform .16s ease-out'; s.node.style.transform = 'translateX(100%)'; setTimeout(() => { s.node.style.transform = ''; s.go(); }, 150); }
    else reset();
  };
  document.addEventListener('touchend', end, { capture: true, passive: true });
  document.addEventListener('touchcancel', () => { reset(); x0 = null; }, { capture: true, passive: true });
}

let titleNow = '';
const titleEl = $('play-title');
function setTitle(text, mark = '') {
  titleNow = text;
  titleEl.replaceChildren(el('button', { class: 'bar-name', type: 'button', 'aria-label': `${text}. Courses` },
    mark ? el('span', { class: 'bar-mark', html: mark }) : null, el('span', { class: 'bar-text', text })));
  document.title = `${text} · ${appName()}`;
}
function titleText() { return titleNow || (current ? current.def.name : ''); }
titleEl.addEventListener('click', e => {
  if (!e.target.closest('.bar-name') || !current || !current.game.onTitle || topOverlay()) return;
  current.game.onTitle();
});

function sheet({ title, items }) {
  const s = scrim(false);
  const box = el('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': title || 'Options' });
  if (title) box.append(el('h2', { class: 'sheet-title', text: title }));
  const isOn = it => String(!!(typeof it.checked === 'function' ? it.checked() : it.checked));
  const marks = [];
  const redraw = () => { for (const [node, attr, item] of marks) node.setAttribute(attr, isOn(item)); };
  for (const it of items) {
    if (it.seg) {
      const row = el('div', { class: 'sheet-seg', role: 'group', 'aria-label': it.label });
      for (const o of it.seg) {
        const b = el('button', { type: 'button', text: o.label, 'aria-pressed': isOn(o) });
        marks.push([b, 'aria-pressed', o]);
        b.addEventListener('click', () => { if (o.onTap) o.onTap(); redraw(); });
        row.append(b);
      }
      box.append(row);
      continue;
    }
    const radio = it.checked != null;
    const b = el('button', {
      class: 'sheet-item' + (it.stay ? ' own-sound' : ''), type: 'button',
      role: radio ? 'menuitemradio' : 'menuitem',
      'aria-checked': radio ? isOn(it) : null,
    }, el('span', { text: it.label }), el('span', { class: 'hint', text: it.hint || '' }));
    if (radio) marks.push([b, 'aria-checked', it]);
    b.addEventListener('click', () => {
      if (!it.stay) closeNode(s);
      if (it.onTap) it.onTap();
      if (it.stay) redraw();
    });
    box.append(b);
  }
  s.append(box);
  return () => closeNode(s);
}

const MENU_ART = {
  again: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4.5v3.4h-3.4"/>',
  restart: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4.5v3.4h3.4"/>',
  stats: '<path d="M6 19v-6M12 19V5M18 19v-9"/>',
  music: '<path d="M9 17.5V6l10-2v11.5"/><circle cx="6.8" cy="17.5" r="2.3"/><circle cx="16.8" cy="15.5" r="2.3"/>',
  sound: '<path d="M4 10v4h3l4 3.5v-11L7 10zM15 9.5a3.5 3.5 0 0 1 0 5M17.5 7a7 7 0 0 1 0 10"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z"/>',
  hint: '<path d="M4 18.5c3-1 4-4 7-6s6-2 9-6"/><circle cx="5.5" cy="17.6" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="18" cy="7.2" r="1" fill="currentColor"/>',
  courses: '<path d="M3.5 19.5l6-12 3.5 6 2-3 5.5 9z"/><path d="M9.5 7.5l1.6-3"/>',
  next: '<path d="M5.5 12h12M13 7l5 5-5 5"/>',
  ski: '<path d="M8.6 4.5v11.2q0 2.6-1.7 3.8M15.4 4.5v11.2q0 2.6 1.7 3.8"/><path d="M7.4 9.4h2.4M14.2 9.4h2.4"/>',
  flag: '<path d="M6.5 20V4.2M6.5 5q3-1.6 5.5 0t5.5 0v7q-3 1.600-5.500 0t-5.500 0"/>',
};
const art = name => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${MENU_ART[name]}</svg>`;
const isNew = it => /^New\b/.test(it.label);
const isRestart = it => /^(Restart\b|Start (this \w+ )?again\b)/.test(it.label);

function menuSheet(title, items, face = 'menu') {
  const s = scrim(false);
  s.classList.add('felt');
  const box = el('div', { class: 'sheet menu', role: 'dialog', 'aria-modal': 'true', 'aria-label': title });
  const close = () => closeNode(s);
  s._back = close;
  const x = el('button', { class: 'page-x', type: 'button', 'aria-label': 'Close', html: X_ICON });
  x.addEventListener('click', close);
  box.append(el('div', { class: 'grab', 'aria-hidden': 'true' }), el('div', { class: 'menu-head' }, el('h2', { class: 'sheet-title', text: title }), x));
  const isOn = it => !!(typeof it.checked === 'function' ? it.checked() : it.checked);
  const text = v => (typeof v === 'function' ? v() : v) || '';
  const marks = [];
  const redraw = () => { for (const m of marks) m(); };
  const tap = it => () => {
    if (!it.stay) close();
    fromMenu = it.stay ? null : face === 'more' ? openMore : openMenu;
    try { if (it.onTap) it.onTap(); } finally { fromMenu = null; }
    if (it.stay) redraw();
  };
  const card = (it, pic, label = it.label) => {
    const b = el('button', { class: 'menu-act', type: 'button', html: art(pic) });
    const small = el('small');
    b.append(el('span', { text: label }), small);
    marks.push(() => { small.textContent = text(it.hint); small.hidden = !small.textContent; });
    if (it.off) { b.disabled = true; b.classList.add('off'); }
    else b.addEventListener('click', tap(it));
    return b;
  };
  const used = new Set();
  const take = test => { const it = items.find(i => !used.has(i) && !i.seg && i.checked == null && test(i)); if (it) used.add(it); return it; };

  const tiered = items.some(i => i.top);
  let hand;
  if (tiered) {
    hand = items.filter(i => i.top).map(it => {
      used.add(it);
      const b = card(it, it.pic);
      if (it.primary) b.classList.add('primary');
      return b;
    });
  } else {
    const fresh = take(isNew), again = take(isRestart);
    const stats = take(i => i.label === 'Statistics');
    hand = [
      fresh && card(fresh, 'again'),
      again && card(again, 'restart', 'Restart'),
      stats && card(stats, 'stats'),
    ].filter(Boolean);
  }
  box.append(el('div', { class: 'menu-hand n' + hand.length }, hand));

  const segCard = (label, opts, note) => {
    const seg = el('div', { class: 'sheet-seg', role: 'group', 'aria-label': label });
    for (const o of opts) {
      const b = el('button', { type: 'button', text: o.label });
      marks.push(() => b.setAttribute('aria-pressed', String(isOn(o))));
      if (o.off) b.disabled = true;
      else b.addEventListener('click', o.close ? tap(o) : () => { const was = isOn(o); if (o.onTap) o.onTap(); redraw(); if (!was) say('knob', opts.indexOf(o)); });
      seg.append(b);
    }
    marks.push(() => knob(seg, opts.findIndex(isOn), opts.length));
    const line = el('small', { class: 'menu-note' });
    marks.push(() => { line.textContent = text(note); line.hidden = !line.textContent; });
    return el('div', { class: 'menu-wide col' }, el('div', { class: 'menu-row' }, el('span', { class: 'menu-name', text: label }), seg), line);
  };
  const rowCard = it => {
    const onOff = it.hint === 'On' || it.hint === 'Off';
    const sw = it.checked != null || onOff;
    const on = () => (it.checked != null ? isOn(it) : it.hint === 'On');
    const b = el('button', { class: 'menu-wide' + (it.stay ? ' own-sound' : ''), type: 'button', role: sw ? 'switch' : 'menuitem' },
      el('span', { class: 'menu-name' }, it.label, sw && it.hint && !onOff ? el('small', { text: it.hint }) : null),
      sw ? el('span', { class: 'set-switch' }) : el('span', { class: 'hint chev', text: it.hint || '' }));
    if (sw) marks.push(() => b.setAttribute('aria-checked', String(on())));
    if (it.off) { b.disabled = true; b.classList.add('off'); return b; }
    b.addEventListener('click', tap(it));
    return b;
  };
  let wide = [];
  const playing = take(i => i.label === 'Playing');
  if (playing) wide.push(rowCard(playing));
  const left = items.filter(it => !used.has(it) && !it.end);
  const shown = wide, more = [];
  for (let i = 0; i < left.length; i++) {
    const it = left[i];
    wide = it.more ? more : shown;
    if (it.seg) { wide.push(segCard(it.label, it.seg, it.note)); continue; }
    const ticked = x => x && !x.seg && x.checked != null && x.hint !== 'On' && x.hint !== 'Off';
    if (ticked(it)) {
      let j = i; while (ticked(left[j + 1])) j++;
      if (j > i) {
        const run = left.slice(i, j + 1); i = j;
        const short = run.reduce((n, r) => n + r.label.length, 0) <= 26;
        const head = run[0].group || '';
        if (short) wide.push(segCard(head, run.map(r => ({ ...r, close: true })), () => text((run.find(isOn) || {}).hint)));
        else wide.push(el('div', { class: 'menu-wide col' }, head ? el('span', { class: 'menu-name', text: head }) : null, run.map(r => {
          const b = el('button', { class: 'menu-tick', type: 'button', role: 'menuitemradio' }, el('span', {}, r.label, r.hint ? el('small', { text: r.hint }) : null));
          marks.push(() => b.setAttribute('aria-checked', String(isOn(r))));
          b.addEventListener('click', tap(r));
          return b;
        })));
        continue;
      }
    }
    wide.push(rowCard(it));
  }
  const sw = (label, pic, isOn, flip) => {
    const b = el('button', { class: 'menu-sw own-sound', type: 'button', role: 'switch', html: art(pic) }, el('span', { class: 'menu-name', text: label }), el('span', { class: 'set-switch' }));
    marks.push(() => b.setAttribute('aria-checked', String(isOn())));
    b.addEventListener('click', () => { flip(); sound.unlock(); redraw(); say('switch', isOn() ? 1 : 0); });
    return b;
  };
  const sws = el('div', { class: 'menu-wide menu-sws' },
    sw('Music', 'music', () => switches.music, () => { switches.setMusic(!switches.music); }),
    sw('Sounds', 'sound', () => switches.sounds, () => { switches.setSounds(!switches.sounds); if (switches.sounds) sound.play('tap'); }));
  if (!tiered) { shown.push(sws); box.append(el('div', { class: 'menu-wides' }, shown)); }
  else {
    const open = () => { try { return localStorage.getItem('slalom:menu:more') === '1'; } catch { return false; } };
    const fold = el('div', { class: 'menu-more' }, more);
    const head = el('button', { class: 'menu-wide menu-more-head', type: 'button', 'aria-expanded': String(open()) }, el('span', { class: 'menu-name', text: 'More' }), el('span', { class: 'hint chev' }));
    fold.hidden = !open();
    head.addEventListener('click', () => {
      fold.hidden = !fold.hidden; head.setAttribute('aria-expanded', String(!fold.hidden));
      try { localStorage.setItem('slalom:menu:more', fold.hidden ? '0' : '1'); } catch {  }
    });
    const end = items.filter(i => i.end).map(rowCard);
    if (menusOn() && MENUS.more === 'face') {
      if (face === 'more') {
        box.classList.add('mn-more');
        box.setAttribute('aria-label', 'More');
        box.replaceChildren(navBar('More', { back: () => { close(); openMenu(); }, close }), el('div', { class: 'menu-wides' }, more));
        redraw(); s.append(box); swipeToClose(box, close);
        s._back = () => { close(); openMenu(); };
        return close;
      }
      const go = el('button', { class: 'menu-wide', type: 'button', role: 'menuitem' }, el('span', { class: 'menu-name', text: 'More' }), el('span', { class: 'hint chev' }));
      go.addEventListener('click', () => { close(); openMore(); });
      box.append(el('div', { class: 'menu-wides' }, shown, sws, go, end));
      redraw(); s.append(box); swipeToClose(box, close);
      return close;
    }
    box.append(el('div', { class: 'menu-wides' }, shown, sws, head, fold, end));
  }
  redraw();
  s.append(box);
  swipeToClose(box, close);
  return close;
}

function swipeToClose(box, close) {
  let y0 = null, dy = 0;
  box.addEventListener('touchstart', e => {
    y0 = box.scrollTop <= 0 && e.touches.length === 1 && !e.target.closest('input') ? e.touches[0].clientY : null;
    dy = 0;
  }, { passive: true });
  box.addEventListener('touchmove', e => {
    if (y0 == null) return;
    dy = e.touches[0].clientY - y0;
    if (dy < 0) { y0 = null; dy = 0; box.style.transform = ''; pull(0); return; }
    if (dy > 6) { e.preventDefault(); box.style.transition = 'none'; box.style.transform = `translateY(${dy}px)`; pull(dy); }
  }, { passive: false });
  box.addEventListener('touchend', () => {
    if (y0 == null) return;
    y0 = null;
    box.style.transition = 'transform .18s ease-out';
    if (dy > 90) { if (menusOn()) close(); else { box.style.transform = 'translateY(100%)'; setTimeout(close, 160); } }
    else { box.style.transform = ''; pull(0, true); }
    if (dy > 6) { const stop = e => { e.stopPropagation(); e.preventDefault(); }; box.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => box.removeEventListener('click', stop, true), 400); }
  });
}

function dialog(opts) {
  const back = opts.back !== undefined ? opts.back : takeBack();
  const page = (!opts.actions || (opts.actions.length === 1 && opts.actions[0].label === 'Close' && !opts.actions[0].onTap));
  const s = scrim(true, opts.dismissable !== false);
  const box = el('div', { class: 'dialog' + (page ? ' page' : ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': opts.title });
  if (page) {
    const shut = () => closeNode(s);
    s._back = back ? () => { shut(); back(); } : shut;
    box.append(navBar(opts.title, { back: back && s._back, close: shut, label: back && back.label }));
  } else box.append(el('h2', { text: opts.title }));
  if (opts.shut && !page) {
    const x = el('button', { class: 'dialog-x', type: 'button', 'aria-label': 'Close', html: X_ICON });
    x.addEventListener('click', () => closeNode(s));
    box.classList.add('has-x');
    box.append(x);
  }
  if (opts.node && opts.nodeFirst) box.append(opts.node);
  if (opts.text && opts.text.includes('\n')) {
    const lines = el('div', { class: 'lines' + (opts.center ? ' c' : '') });
    let gap = false;
    for (const line of opts.text.split('\n')) {
      if (!line.trim()) { gap = true; continue; }
      const m = /^([A-Z][A-Za-z ]{0,20}): (.+)$/.exec(line);
      lines.append(el('p', { class: gap ? 'gap' : '' }, ...(m ? [el('b', { text: m[1] + ':' }), ' ' + m[2]] : [line])));
      gap = false;
    }
    box.append(lines);
  } else if (opts.text) box.append(el('p', { class: opts.center ? 'c' : '', text: opts.text }));
  if (opts.node && !opts.nodeFirst) box.append(opts.node);
  const addRows = rows => {
    const dl = el('dl');
    for (const [k, v] of rows) dl.append(el('dt', { text: k }), el('dd', { text: String(v) }));
    box.append(dl);
  };
  if (opts.rows && opts.rows.length) addRows(opts.rows);
  for (const g of opts.groups || []) { box.append(el('h3', { text: g.name })); if (g.node) box.append(g.node); if (g.rows && g.rows.length) addRows(g.rows); }
  if (opts.fine) box.append(el('p', { class: 'fine', text: opts.fine }));
  const actions = page ? [] : opts.actions || [{ label: 'Close', primary: true }];
  const row = el('div', { class: 'dialog-actions' + (actions.length > 2 ? ' stack' : '') + (opts.stick ? ' stick' : '') });
  let primary = null;
  for (const a of actions) {
    const b = el('button', { class: 'btn' + (a.primary ? ' primary' : ''), type: 'button', text: a.label });
    b.addEventListener('click', () => {
      const keep = a.onTap ? a.onTap() : undefined;
      if (keep !== false) closeNode(s);
    });
    if (a.primary) primary = b;
    row.append(b);
  }
  if (actions.length) box.append(row);
  s.append(box);
  s.onKey = e => {
    if (e.key === 'Enter' && primary) { e.preventDefault(); primary.click(); }
  };
  return () => closeNode(s);
}

function toast(text) {
  clearTimeout(toastTimer);
  document.querySelectorAll('.toast').forEach(n => n.remove());
  const t = el('div', { class: 'toast', role: 'status', text });
  document.body.append(t);
  toastTimer = setTimeout(() => t.remove(), 2200 + Math.max(0, text.length - 30) * 50);
}


function setStatus(items) {
  if (statusEl.children.length !== items.length) {
    statusEl.replaceChildren(...items.map(() => el('span', {}, document.createTextNode(''), el('b'))));
  }
  items.forEach(([k, v, cls], i) => {
    const span = statusEl.children[i], text = String(v);
    if (span.className !== (cls || '')) span.className = cls || '';
    if (span.firstChild.nodeValue !== k) span.firstChild.nodeValue = k;
    if (span.lastChild.textContent !== text) span.lastChild.textContent = text;
  });
}

function setTools(defs) {
  toolsEl.replaceChildren();
  toolMap.clear();
  for (const d of defs) {
    let node;
    if (d.seg) {
      node = el('div', { class: 'seg', role: 'group', 'aria-label': d.label });
      for (const o of d.seg) {
        const b = el('button', { type: 'button', text: o.label, 'aria-pressed': String(o.value === d.value) });
        b.dataset.value = o.value;
        b.addEventListener('click', () => { patchTool(d.id, { value: o.value }); d.onChange(o.value); });
        node.append(b);
      }
    } else {
      node = el('button', { class: 'tool' + (d.primary ? ' primary' : ''), type: 'button' },
        el('span', { class: 'tool-face', html: d.face || '' }), el('span', { class: 'lbl', text: d.label }));
      node.firstChild.hidden = !d.face;
      node.addEventListener('click', () => d.onTap());
    }
    node.hidden = !!d.hidden;
    if (d.disabled) node.disabled = true;
    node.dataset.tool = d.id;
    toolMap.set(d.id, node);
    toolsEl.append(node);
  }
}

function patchTool(id, patch) {
  const node = toolMap.get(id);
  if (!node) return;
  if ('hidden' in patch) node.hidden = !!patch.hidden;
  if ('disabled' in patch) node.disabled = !!patch.disabled;
  if ('label' in patch) node.querySelector('.lbl').textContent = patch.label;
  if ('face' in patch && node._face !== patch.face) { node._face = patch.face; const f = node.querySelector('.tool-face'); f.innerHTML = patch.face || ''; f.hidden = !patch.face; }
  if ('value' in patch) for (const b of node.children) b.setAttribute('aria-pressed', String(b.dataset.value === patch.value));
}

const standalone = navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
const iosTab = (() => {
  const ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
  const ios = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  return ios && !standalone;
})();

const shell = {
  status: setStatus,
  tools: setTools,
  tool: patchTool,
  sheet, dialog, toast, iosTab,
  home: () => closeOverlays(),
  title: setTitle,
  menu: openMenu,
  settings: page => settings(page),
  back: takeBack,
};


function settings(page) {
  const back = takeBack();
  if (current && current.game.pause) current.game.pause();
  return openSettings({
    back,
    game: current ? current.def : null,
    version: VERSION, standalone,
    skier: NAME.name,
    clean: document.documentElement.classList.contains('sl-full'),
    details, saveBackup, pickBackup, songFailed,
    season: () => { if (current && current.game.askSeason) current.game.askSeason(); },
  }, page);
}

function details() {
  const probe = el('div', { style: 'position:fixed;left:0;top:0;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)' });
  document.body.append(probe);
  const cs = getComputedStyle(probe);
  const edges = [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft].map(v => Math.round(parseFloat(v) || 0)).join(' / ');
  probe.remove();
  const d = document.documentElement, vv = window.visualViewport, box = $('app').getBoundingClientRect();
  const size = (w, h) => `${Math.round(w)} × ${Math.round(h)}`;
  dialog({
    title: 'Details',
    rows: [
      ['Version', VERSION],
      ['Sound', `${singing() ? 'Wren’s song' : SETS[music.set].name}${(singing() ? playingSong() : music.playing) ? ' playing' : ''}${songFailed() ? ' (not downloaded)' : music.failed ? ' (' + music.failed + ')' : ''}, volume ${sound.volume} (${sound.state})`],
      ...(sound.trouble ? [['Sound problem', sound.trouble]] : []),
      ['Window', size(window.innerWidth, window.innerHeight)],
      ['Page', size(d.clientWidth, d.clientHeight)],
      ['App area', size(box.width, box.height)],
      ['Visible area', vv ? size(vv.width, vv.height) : '–'],
      ['Screen', size(screen.width, screen.height)],
      ['Edges T / R / B / L', edges],
      ['Pixel ratio', `${window.devicePixelRatio || 1}${lowered() ? `, slope drawn at ${SHARP.low}× (runs came late)` : ''}`],
      ...(meter.on || meter.last ? [['Last run, frames', frameWords(meter.last)]] : []),
    ],
    fine: navigator.userAgent,
    actions: [{ label: 'Close', primary: true }],
  });
}

async function saveBackup() {
  const now = new Date();
  const name = backupName(now);
  const text = JSON.stringify(makeBackup(localStorage, { version: VERSION, now }), null, 1);
  const file = new File([text], name, { type: 'application/json' });
  const touch = navigator.maxTouchPoints > 0;
  if (touch && navigator.canShare && navigator.share) {
    let shareable = false;
    try { shareable = navigator.canShare({ files: [file] }); } catch { shareable = false; }
    if (shareable) {
      try { await navigator.share({ files: [file], title: name }); return; } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
  }
  const url = URL.createObjectURL(file);
  const a = el('a', { href: url, download: name, hidden: '' });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  toast(`Saved ${name}`);
}

function pickBackup() {
  const input = el('input', { type: 'file', hidden: '' });
  input.addEventListener('change', async () => {
    const f = input.files && input.files[0];
    input.remove();
    if (!f) return;
    let text = '';
    try { text = await f.text(); } catch { text = ''; }
    const got = f.size > 5e6 ? { ok: false, why: 'This file is too big to be a Slalom backup.' } : readBackup(text);
    if (!got.ok) { dialog({ title: 'Can’t restore', text: got.why, center: true }); return; }
    const d = describe(got.backup);
    dialog({
      title: 'Restore this backup?',
      text: 'This replaces everything saved here with what’s in the file. You can’t undo this.',
      rows: [
        ['Saved', d.saved],
        ['App version', d.version],
        ['Courses with a best time', d.courses],
        ['Medals', d.medals],
        ['Run part way down', d.run ? 'Yes' : 'No'],
      ],
      actions: [
        { label: 'Cancel' },
        { label: 'Restore', primary: true, onTap: () => {
          if (!restoreBackup(localStorage, got.backup)) {
            dialog({ title: 'Can’t restore', text: 'There isn’t enough room on this phone for the backup. Nothing was changed.', center: true });
            return;
          }
          location.replace(location.pathname + location.search);
        } },
      ],
    });
  });
  document.body.append(input);
  input.click();
}


function closeCurrent() {
  if (current) {
    try { current.game.destroy(); } catch (err) { console.error(err); }
    current = null;
  }
  closeOverlays();
}

function booted() {
  const show = () => document.documentElement.classList.remove('sl-boot');
  if (typeof requestAnimationFrame === 'undefined') return show();
  requestAnimationFrame(() => requestAnimationFrame(show));
}

async function openGame(def) {
  const token = ++loadToken;
  closeCurrent();
  play.hidden = false;
  titleNow = '';
  titleEl.textContent = def.name;
  haptics.setGame(def.id);
  document.title = appName();
  statusEl.replaceChildren();
  toolsEl.replaceChildren();
  toolMap.clear();
  stage.replaceChildren();
  try {
    const mod = await def.load();
    if (token !== loadToken) return;
    const game = new mod.default({ id: def.id, def, stage, shell });
    current = { def, game };
    startMenus();
    game.start();
    watchWrap(document.querySelector('.sl-wrap'));
    booted();
  } catch (err) {
    console.error(err);
    booted();
    if (token !== loadToken) return;
    stage.replaceChildren(el('p', { class: 'stage-msg', text: 'Couldn’t load the game. Check your connection, then close the app and open it again.' }));
  }
}

window.slalom = { get game() { return current ? current.game : null; }, version: VERSION, name: appName(), settings, music, get song() { return playingSong(); } };


$('btn-settings').addEventListener('click', () => settings());
$('btn-menu').addEventListener('click', () => {
  if (!current || !current.game.menu) return;
  openMenu();
});

for (const type of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) {
  document.addEventListener(type, () => sound.unlock(), { capture: true, passive: true });
}
document.addEventListener('click', e => {
  const t = e.target instanceof Element ? e.target.closest('.sheet-item:not(.own-sound), .set-row:not(.own-sound):not(div):not(label), .set-back, .menu-act, .btn, .bar-btn, .seg button') : null;
  if (t) sound.play('tap');
}, true);

window.addEventListener('keydown', e => {
  const top = topOverlay();
  if (top) {
    if (e.key === 'Escape') closeNode(top);
    else if (top.onKey) top.onKey(e);
    return;
  }
  if (current && current.game.onKey) current.game.onKey(e);
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) sound.leave(true);
  else if (!document.hasFocus || document.hasFocus()) sound.focus();
  if (!current) return;
  const g = current.game;
  if (document.hidden) { if (g.pause) g.pause(); } else if (g.resume) g.resume();
});
window.addEventListener('pagehide', () => { sound.leave(true); if (current && current.game.pause) current.game.pause(); });
window.addEventListener('pageshow', () => { if (!document.hidden) sound.focus(); });
window.addEventListener('blur', () => sound.leave(false));
window.addEventListener('focus', () => { if (!document.hidden) sound.focus(); });

document.addEventListener('touchstart', () => {}, { passive: true });

document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('dblclick', e => e.preventDefault());

haptics.start($('stage'));
document.documentElement.classList.toggle('standalone', standalone);
openGame(GAME);
followTop();
document.body.append(el('div', { class: 'sl-statusshade', 'aria-hidden': 'true' }));
try {
  const note = sessionStorage.getItem('slalom:note');
  if (note) { sessionStorage.removeItem('slalom:note'); toast(note); }
} catch {  }

const musicNow = () => {
  const scene = current && current.game.musicScene ? current.game.musicScene() : null;
  if (!scene) return null;
  if ([...overlay.children].some(n => !n.classList.contains('going') && (n.matches('.set') || n.querySelector('.set, .dialog.page, .shelf, .sheet.menu')))) return { ...scene, level: 'duck', moving: false, top: muffled() };
  return scene;
};
music.follow(() => (SONG.on ? { none: true } : musicNow()));
followSong(() => (current ? current.game : null), sound, { allowed: () => switches.music, scene: musicNow, medal: () => (current && current.game.earned ? current.game.earned() : null) });
try { if (!SONG.on) music.prepare(); } catch {  }

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(err => console.warn('Offline support is unavailable:', err));
  });
}
