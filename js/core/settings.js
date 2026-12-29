
import { say } from '../games/slalomtidy.js';
import { el } from './util.js';
import * as S from './sound.js';
import { haptics } from './haptics.js';
import { switches } from './switches.js';
import { store } from './store.js';
import { meter } from './framemeter.js';
import { music } from './music.js';
import { FALLING, setFalling } from '../games/slalomlife.js';
import { courseName, hintLine, setSlower, slowerOn } from '../games/slalomscore.js';
import { SEASON, current as seasonNow } from '../games/slalomseason.js';
import { MENUS, menusOn, leave, knob, say as hearIt } from '../games/slalommenu.js';
import { settingsShow } from '../games/slalomshow.js';

const { sound } = S;

const ART = {
  sound: '<path d="M4 10v4h3l4 3.5v-11L7 10zM15 9.5a3.5 3.5 0 0 1 0 5M17.5 7a7 7 0 0 1 0 10"/>',
  music: '<path d="M9 17.5V6l10-2v11.5"/><circle cx="6.8" cy="17.5" r="2.3"/><circle cx="16.8" cy="15.5" r="2.3"/>',
  bell: '<path d="M6.5 16.5c1-1.2 1.2-3 1.2-5a4.3 4.3 0 0 1 8.6 0c0 2 .2 3.8 1.2 5zM10.5 19h3"/>',
  buzz: '<rect x="9" y="5" width="6" height="14" rx="1.5"/><path d="M5.5 9v6M18.5 9v6"/>',
  save: '<path d="M12 4v10M8 10.5l4 4 4-4M5 19h14"/>',
  open: '<path d="M12 15V5M8 8.5l4-4 4 4M5 19h14"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.6v.2"/>',
  tilt: '<rect x="8" y="4" width="8" height="16" rx="2" transform="rotate(18 12 12)"/>',
  fix: '<path d="M14.5 6.5a4 4 0 0 0-5 5L4.5 16.5l3 3 5-5a4 4 0 0 0 5-5l-2.5 2.5-2.5-.5-.5-2.500z"/>',
  calm: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="M4 15.5l4.6-4.4 3.4 3 3-2.6 5 4"/>',
  flake: '<path d="M12 4v16M5.1 8l13.8 8M5.1 16l13.8-8"/><path d="M10 5.5 12 7.3l2-1.8M10 18.5l2-1.8 2 1.8"/>',
  gauge: '<path d="M4.5 16.5a7.5 7.5 0 1 1 15 0"/><path d="M12 16.5l4-5"/>',
  snowpop: '<path d="M12 3.5v17M4.6 7.75l14.8 8.5M4.6 16.25l14.8-8.5M9.6 5 12 7.4 14.4 5M9.6 19 12 16.6 14.4 19M4.9 11.1l3.3.9-.9 3.3M19.1 12.9l-3.3-.9.9-3.3"/>',
};
const pic = name => { const i = el('i', { class: 'set-art' }); i.innerHTML = `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ART[name]}</svg>`; return i; };

export function openSettings(ctx, page = 'home') {
  const overlay = document.getElementById('overlay');
  const box = el('div', { class: 'set', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Settings' });
  const back = el('button', { class: 'set-back', type: 'button' });
  const title = el('h2', { class: 'set-title' });
  const body = el('div', { class: 'set-body' });
  const x = el('button', { class: 'set-x', type: 'button', 'aria-label': 'Close', html: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>' });
  box.append(el('div', { class: 'set-nav' }, back, title, x), body);
  let show0 = null;
  const close = () => { stop(); if (show0) show0.stop(); leave(box); };
  x.addEventListener('click', () => close());
  box._back = () => back.click();
  const home = ctx.back ? ctx.back.label || 'Menu' : ctx.game ? ctx.game.name : 'Games';

  let marks = [];
  const redraw = () => {
    for (const m of marks) m();
    if (show0 && show0.node.redraw) show0.node.redraw();
    if (ctx.onChange) ctx.onChange();
  };
  const hear = fn => () => { fn(); sound.unlock(); redraw(); };
  const stop = music.watch(() => { if (!box.isConnected) { stop(); return; } redraw(); });

  const group = (label, ...rows) => {
    const g = el('div', { class: 'set-group' }, rows.filter(Boolean));
    return label ? [el('h3', { class: 'set-label', text: label }), g] : [g];
  };
  const note = text => el('p', { class: 'set-note', text });
  const row = (label, hint, onTap, { chev = true, art = '' } = {}) => {
    const h = el('span', { class: 'set-hint' });
    const b = el('button', { class: 'set-row' + (chev ? ' chev' : ''), type: 'button' }, art ? pic(art) : null, el('span', { class: 'set-what', text: label }), h);
    if (typeof hint === 'function') marks.push(() => { h.textContent = hint(); }); else h.textContent = hint || '';
    b.addEventListener('click', onTap);
    return b;
  };
  const fact = (label, value) => el('div', { class: 'set-row' }, el('span', { text: label }), el('span', { class: 'set-hint', text: value }));
  const toggle = (label, small, isOn, onTap, art = '') => {
    const b = el('button', { class: 'set-row own-sound', type: 'button', role: 'switch' },
      art ? pic(art) : null, el('span', { class: 'set-what' }, label, small ? el('small', { text: small }) : null), el('span', { class: 'set-switch' }));
    marks.push(() => b.setAttribute('aria-checked', String(!!isOn())));
    b.addEventListener('click', () => { onTap(); hearIt('switch', isOn() ? 1 : 0); });
    return b;
  };

  const snowRow = () => toggle('Falling snow', menusOn() ? 'Comes and goes on some courses' : 'Snow that comes and goes on some courses', () => FALLING.on, () => { setFalling(!FALLING.on); store.set('opt:slalom:snowfall', FALLING.on); redraw(); }, 'flake');
  const vibeRow = () => { const b = toggle('Vibration', 'Light ticks as you steer and pass gates', () => haptics.on, () => { haptics.setOn(!haptics.on); haptics.tick(); redraw(); }, 'buzz'); haptics.cover(b); return b; };
  const calmRow = () => toggle('Calm motion', 'The view keeps still as you ski', () => switches.calm, () => { switches.setCalm(!switches.calm); redraw(); }, 'calm');
  const segRow = (label, note, KEY, now, opts, cls) => {
    const seg = el('span', { class: 'set-speed' + (cls ? ' ' + cls : ''), role: 'radiogroup', 'aria-label': label }, opts.map(([v, text]) => {
      const b = el('button', { type: 'button', role: 'radio', text });
      marks.push(() => b.setAttribute('aria-checked', String(now() === v)));
      b.addEventListener('click', () => { const was = now(); if (KEY === 'opt:slalom:speed' && slow()) setSlower(here(), 0); store.set(KEY, v); redraw(); if (was !== v) hearIt('knob', opts.findIndex(o => o[0] === v)); });
      return b;
    }));
    marks.push(() => knob(seg, opts.findIndex(([v]) => now() === v), opts.length));
    return el('div', { class: 'set-row sl-col' }, el('span', { class: 'set-what' }, label, el('small', { text: note })), seg);
  };
  const here = () => (store.get('opt:slalom:mode', 'course') === 'course' ? store.get('opt:slalom:course', 1) | 0 : 0), slow = () => (here() ? slowerOn(here()) : 0);
  const speedRow = () => segRow('Game speed', slow() ? `${courseName(here())} alone is slower, until you win a medal there.` : menusOn() ? 'From your next run. Diamond needs 100%.' : say('speedNote'), 'opt:slalom:speed', () => { if (slow()) return slow(); const v = +store.get('opt:slalom:speed', 1); return [1, 0.9, 0.8, 0.7].includes(v) ? v : 1; }, [1, 0.9, 0.8, 0.7].map(v => [v, Math.round(v * 100) + '%']));
  const hintRow = (note = say('hintNote')) => segRow('Hint line', note, 'opt:slalom:hint', () => hintLine(), [['off', 'Off'], ['slip', 'After a slip'], ['always', 'Always']], 'set-hint');
  const pages = {
    home() {
      const state = el('p', { class: 'set-note', 'aria-live': 'polite' });
      marks.push(() => {
        state.textContent = music.failed || (ctx.songFailed && ctx.songFailed()) ? (navigator.onLine === false ? 'Connect to the internet to download the music. You only need to do this once.' : 'Couldn’t download the music. It tries again by itself.') : '';
        state.hidden = !state.textContent;
      });
      if (ctx.clean) return ['Settings', [
        menusOn() && MENUS.show ? (show0 = show0 || settingsShow()).node : null,
        ...group('Play', speedRow(), hintRow('The way through the next gates, drawn on the snow.')),
        ...group('Look and feel',
          snowRow(),
          calmRow(),
          haptics.available ? vibeRow() : null),
        state,
        ...group('Your progress',
          row('Backup', 'Save or restore', () => go('backup'), { art: 'save' }),
          SEASON.where !== 'stats' && ctx.season ? row('New season', `Now: Season ${seasonNow(localStorage).n}`, () => { close(); ctx.season(); }, { art: 'flake' }) : null),
        ...group('', row('About', ctx.version, () => go('about'), { art: 'info' })),
      ]];
      return ['Settings', [
        ...group('Sound',
          toggle('Music', 'Your skiing makes it', () => switches.music, () => { switches.setMusic(!switches.music); sound.unlock(); redraw(); }, 'music'),
          toggle('Sounds', 'Skis, gates, falls and taps', () => switches.sounds, () => { switches.setSounds(!switches.sounds); sound.unlock(); if (switches.sounds) sound.play('tap'); redraw(); }, 'sound')),
        state,
        note('How loud: the volume buttons on your iPhone or iPad.'),
        ...(haptics.available ? group('Feel', (() => {
          const b = toggle('Vibration', 'Light ticks as you steer and pass gates', () => haptics.on, () => { haptics.setOn(!haptics.on); haptics.tick(); redraw(); }, 'buzz');
          haptics.cover(b);
          return b;
        })()) : []),
        ...group('Look',
          toggle('Falling snow', 'Snow that comes and goes on some courses', () => FALLING.on, () => { setFalling(!FALLING.on); store.set('opt:slalom:snowfall', FALLING.on); redraw(); }, 'flake')),
        ...group('Play', (() => {
          const KEY = 'opt:slalom:speed', now = () => { const v = +store.get(KEY, 1); return [1, 0.9, 0.8, 0.7].includes(v) ? v : 1; };
          const seg = el('span', { class: 'set-speed', role: 'radiogroup', 'aria-label': 'Game speed' }, [1, 0.9, 0.8, 0.7].map(v => {
            const b = el('button', { type: 'button', role: 'radio', text: Math.round(v * 100) + '%' });
            marks.push(() => b.setAttribute('aria-checked', String(now() === v)));
            b.addEventListener('click', () => { store.set(KEY, v); redraw(); });
            return b;
          }));
          return el('div', { class: 'set-row sl-col' }, el('span', { class: 'set-what' }, 'Game speed', el('small', { text: say('speedNote') })), seg);
        })(), (() => {
          const KEY = 'opt:slalom:hint', now = () => hintLine();
          const seg = el('span', { class: 'set-speed set-hint', role: 'radiogroup', 'aria-label': 'Hint line' }, [['off', 'Off'], ['slip', 'After a slip'], ['always', 'Always']].map(([v, label]) => {
            const b = el('button', { type: 'button', role: 'radio', text: label });
            marks.push(() => b.setAttribute('aria-checked', String(now() === v)));
            b.addEventListener('click', () => { store.set(KEY, v); redraw(); });
            return b;
          }));
          return el('div', { class: 'set-row sl-col' }, el('span', { class: 'set-what' }, 'Hint line', el('small', { text: say('hintNote') })), seg);
        })()),
        ...group('More',
          row('Backup', 'Save or restore', () => go('backup'), { art: 'save' }),
          SEASON.where !== 'stats' && ctx.season ? row('New season', `Now: Season ${seasonNow(localStorage).n}`, () => { close(); ctx.season(); }, { art: 'flake' }) : null,
          row('About', ctx.version, () => go('about'), { art: 'info' })),
      ]];
    },

    backup() {
      return ['Backup', [
        note('Your best times, medals, ghosts and settings are saved only in this copy of the app. A backup keeps them safe, or moves them to another phone or to Safari.'),
        ...group('',
          row('Save a backup', '', () => ctx.saveBackup(), { chev: false, art: 'save' }),
          row('Restore a backup', '', () => ctx.pickBackup(), { chev: false, art: 'open' })),
      ]];
    },

    about() {
      return ['About', [
        ...group('',
          ctx.skier ? fact('Skier', ctx.skier) : null,
          fact('Version', ctx.version),
          fact('Works offline', navigator.serviceWorker && navigator.serviceWorker.controller ? 'Ready' : 'Not yet'),
          fact('On your Home Screen', ctx.standalone ? 'Yes' : 'No'),
          sound.trouble ? fact('Sound problem', sound.trouble) : null),
        ...group('Fixing problems',
          row('Restart sound', 'If you hear nothing', hear(() => sound.restart()), { chev: false, art: 'sound' }),
          toggle('Frame meter', 'Shows how smoothly the slope draws', () => meter.on, () => { meter.setOn(!meter.on); redraw(); }, 'gauge'),
          row('Details', 'To send along', () => ctx.details(), { art: 'fix' })),
        ...group('Credits',
          fact('Music', 'Your skiing plays it'),
          fact('Type', 'Jost, Libre Caslon Text'),
          row('All credits', '', () => go('credits'))),
        note('Music: written for Wren’s Winter, and played on recorded instruments from Versilian Studios.'),
        note('Choir: singers of VocalSet by Wilkins, Seetharaman, Wahl and Pardo, in epic-choir by thepok. Elk call: “Elk 7.wav” by Hyperionn, from Freesound. Both were changed for the game and are used under CC BY 4.0.'),
        note('Type: Jost by Owen Earl and Libre Caslon Text by Impallari Type, both under the SIL Open Font License.'),
      ]];
    },

    credits() {
      const all = el('div', { class: 'set-credits' }, el('p', { text: 'Loading…' }));
      fetch('credits.html').then(r => { if (!r.ok) throw new Error(r.status); return r.text(); }).then(html => {
        const main = new DOMParser().parseFromString(html, 'text/html').querySelector('main');
        main.querySelector('h1').remove();
        for (const a of main.querySelectorAll('a')) { a.target = '_blank'; a.rel = 'noopener'; }
        all.replaceChildren(...main.children);
      }).catch(() => { all.replaceChildren(el('p', { text: 'Couldn’t load the credits. Check your internet connection and try again.' })); });
      return ['Credits', [all]];
    },
  };

  const stack = [];
  let turns = 0;
  function show(how = '') {
    const name = stack[stack.length - 1];
    marks = [];
    const [heading, nodes] = pages[name]();
    title.textContent = heading;
    back.textContent = '‹ ' + (stack.length > 1 ? pages[stack[stack.length - 2]].label : home);
    if (menusOn() && how) { body.classList.remove('mn-page-a', 'mn-page-b', 'back'); body.classList.add(++turns % 2 ? 'mn-page-a' : 'mn-page-b'); body.classList.toggle('back', how === 'back'); hearIt(how); }
    if (show0) show0.on(name === 'home');
    body.replaceChildren(...nodes.filter(Boolean));
    body.scrollTop = 0;
    for (const m of marks) m();
  }
  pages.home.label = 'Settings'; pages.about.label = 'About'; pages.backup.label = 'Backup'; pages.credits.label = 'Credits';
  function go(name) { stack.push(name); show(stack.length > 1 ? 'on' : ''); }
  back.addEventListener('click', () => { stack.pop(); if (stack.length) show('back'); else { close(); if (ctx.back) ctx.back(); } });

  if (page !== 'home' && pages[page]) stack.push('home');
  overlay.append(box);
  go(pages[page] ? page : 'home');
  return close;
}
