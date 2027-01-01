
import { installPalette } from './games/slalompalette.js';
import { GAME } from './app.js';
import { el } from './core/util.js';
import { installCut } from './core/cut.js';
import { haptics } from './core/haptics.js';
import { makeBackup, backupName, readBackup, describe, restoreBackup } from './core/backup.js';
import { sound } from './core/sound.js';
import { follow as followSong, playing as playingSong, songFailed } from './games/slalomsong.js';
import './core/sfx.js';
import { openSettings } from './core/settings.js';
import { switches } from './core/switches.js';
import { meter, describe as frameWords } from './core/framemeter.js';
import { followTop } from './core/topcolor.js';
import { lowered, SHARP } from './games/slalomsharp.js';
import { NAME } from './games/slalomhername.js';
import { startMenus, watchWrap, leave, pull, knob, say, MUFFLED, X_ICON } from './games/slalommenu.js';

installPalette();
installCut();

export const VERSION = '0.182.0';

const $ = id => document.getElementById(id);
const play = $('play'), overlay = $('overlay');
const stage = $('stage');

let current = null;
let loadToken = 0;
let toastTimer = 0;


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
    if (dx > 70) step.go();
    else reset();
  };
  document.addEventListener('touchend', end, { capture: true, passive: true });
  document.addEventListener('touchcancel', () => { reset(); x0 = null; }, { capture: true, passive: true });
}

let titleNow = '';
function setTitle(text) { titleNow = text; document.title = `${text} · ${NAME.title}`; }
function titleText() { return titleNow || (current ? current.def.name : ''); }

const MENU_ART = {
  restart: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4.5v3.4h3.4"/>',
  music: '<path d="M9 17.5V6l10-2v11.5"/><circle cx="6.8" cy="17.5" r="2.3"/><circle cx="16.8" cy="15.5" r="2.3"/>',
  sound: '<path d="M4 10v4h3l4 3.5v-11L7 10zM15 9.5a3.5 3.5 0 0 1 0 5M17.5 7a7 7 0 0 1 0 10"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z"/>',
  courses: '<path d="M3.5 19.5l6-12 3.5 6 2-3 5.5 9z"/><path d="M9.5 7.5l1.6-3"/>',
  next: '<path d="M5.5 12h12M13 7l5 5-5 5"/>',
  ski: '<path d="M8.6 4.5v11.2q0 2.6-1.7 3.8M15.4 4.5v11.2q0 2.6 1.7 3.8"/><path d="M7.4 9.4h2.4M14.2 9.4h2.4"/>',
  flag: '<path d="M6.5 20V4.2M6.5 5q3-1.6 5.5 0t5.5 0v7q-3 1.600-5.500 0t-5.500 0"/>',
};
const art = name => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${MENU_ART[name]}</svg>`;

function menuSheet(title, items, face = 'menu') {
  const more = face === 'more', s = scrim(false);
  s.classList.add('felt');
  const box = el('div', { class: 'sheet menu' + (more ? ' mn-more' : ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': more ? 'More' : title });
  const close = () => closeNode(s);
  s._back = more ? () => { close(); openMenu(); } : close;
  const isOn = it => !!it.checked();
  const marks = [];
  const redraw = () => { for (const m of marks) m(); };
  const tap = it => () => {
    close();
    fromMenu = more ? openMore : openMenu;
    try { it.onTap(); } finally { fromMenu = null; }
  };
  const ready = (b, it) => { if (it.off) { b.disabled = true; b.classList.add('off'); } else b.addEventListener('click', tap(it)); return b; };
  const card = it => el('button', { class: 'menu-act' + (it.primary ? ' primary' : ''), type: 'button', html: art(it.pic) }, el('span', { text: it.label }), el('small', { text: it.hint || '', hidden: !it.hint }));
  const row = it => el('button', { class: 'menu-wide' + (it.note ? ' noted' : '') + (it.way ? ' way' : '') + (it.locked ? ' shut' : ''), type: 'button', role: 'menuitem' }, el('span', { class: 'menu-name', text: it.label }), el('span', { class: 'hint chev' }), it.note ? el('small', { class: 'menu-note', text: it.note }) : null);
  const segCard = ({ label, seg: opts, note, way }) => {
    const seg = el('div', { class: 'sheet-seg', role: 'group', 'aria-label': label });
    for (const o of opts) {
      const b = el('button', { type: 'button', text: o.label });
      marks.push(() => b.setAttribute('aria-pressed', String(isOn(o))));
      if (o.off) b.disabled = true;
      else b.addEventListener('click', () => { const was = isOn(o); o.onTap(); redraw(); if (!was) say('knob', opts.indexOf(o)); });
      seg.append(b);
    }
    marks.push(() => knob(seg, opts.findIndex(isOn), opts.length));
    return el('div', { class: 'menu-wide col' + (way ? ' way' : '') }, el('div', { class: 'menu-row' }, el('span', { class: 'menu-name', text: label }), seg), note ? el('small', { class: 'menu-note', text: note }) : null);
  };
  const wide = it => (it.seg ? segCard(it) : ready(row(it), it));
  if (more) box.append(navBar('More', { back: s._back, close }), el('div', { class: 'menu-wides' }, items.filter(i => i.more).map(wide)));
  else {
    const x = el('button', { class: 'page-x', type: 'button', 'aria-label': 'Close', html: X_ICON });
    x.addEventListener('click', close);
    const hand = items.filter(i => i.top).map(it => ready(card(it), it));
    const sw = (label, pic, on, flip) => {
      const b = el('button', { class: 'menu-sw own-sound', type: 'button', role: 'switch', html: art(pic) }, el('span', { class: 'menu-name', text: label }), el('span', { class: 'set-switch' }));
      marks.push(() => b.setAttribute('aria-checked', String(on())));
      b.addEventListener('click', () => { flip(); sound.unlock(); redraw(); say('switch', on() ? 1 : 0); });
      return b;
    };
    const sws = el('div', { class: 'menu-wide menu-sws' },
      sw('Music', 'music', () => switches.music, () => { switches.setMusic(!switches.music); }),
      sw('Sounds', 'sound', () => switches.sounds, () => { switches.setSounds(!switches.sounds); if (switches.sounds) sound.play('tap'); }));
    const go = row({ label: 'More' });
    go.addEventListener('click', () => { close(); openMore(); });
    box.append(el('div', { class: 'grab', 'aria-hidden': 'true' }), el('div', { class: 'menu-head' }, el('h2', { class: 'sheet-title', text: title.replace(/ remix$/, '') }, ...(/ remix$/.test(title) ? [el('small', { text: 'Remix' })] : [])), x),
      el('div', { class: 'menu-hand n' + hand.length }, hand), el('div', { class: 'menu-wides' }, items.filter(i => i.way).map(wide), sws, go, items.filter(i => i.end).map(wide)));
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
    if (dy > 90) { close(); }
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
    const nav = navBar(opts.title, { back: back && s._back, close: shut, label: back && back.label });
    box.addEventListener('scroll', () => nav.classList.toggle('over', box.scrollTop > 40), { passive: true });
    box.append(nav);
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

const standalone = navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
const iosTab = (() => {
  const ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
  const ios = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  return ios && !standalone;
})();

const shell = {
  dialog, toast, iosTab,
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
    version: VERSION, standalone,
    skier: NAME.name,
    details, saveBackup, pickBackup, songFailed,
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
      ['Sound', `${switches.music ? 'Wren’s song' : 'Music off'}${playingSong() ? ' playing' : ''}${songFailed() ? ' (not downloaded)' : ''}, volume ${sound.volume} (${sound.state})`],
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
    const got = f.size > 5e6 ? { ok: false, why: 'This file is too big to be a Wren’s Winter backup.' } : readBackup(text);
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
  haptics.setGame(def.id);
  document.title = NAME.title;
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

window.slalom = { get game() { return current ? current.game : null; }, version: VERSION, name: NAME.title, settings, get song() { return playingSong(); } };


for (const type of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) {
  document.addEventListener(type, () => sound.unlock(), { capture: true, passive: true });
}
document.addEventListener('click', e => {
  const t = e.target instanceof Element ? e.target.closest('.set-row:not(.own-sound):not(div):not(label), .set-back, .menu-act, .btn') : null;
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
const musicNow = () => {
  const scene = current && current.game.musicScene ? current.game.musicScene() : null;
  if (!scene) return null;
  if ([...overlay.children].some(n => !n.classList.contains('going') && (n.matches('.set') || n.querySelector('.set, .dialog.page, .shelf, .sheet.menu')))) return { ...scene, level: 'duck', moving: false, top: MUFFLED };
  return scene;
};
followSong(() => (current ? current.game : null), sound, { allowed: () => switches.music, scene: musicNow, medal: () => (current && current.game.earned ? current.game.earned() : null) });

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(err => console.warn('Offline support is unavailable:', err));
  });
}
