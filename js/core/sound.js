
import { store } from './store.js';
import { haptics } from './haptics.js';

let ctx = null;
let stale = false;
let volume = null;
let trouble = '';
const note = e => { trouble = String((e && e.message) || e); };

export const VOL_DEFAULT = 100;
function readVolume() {
  if (volume == null) {
    let v = Number(store.get('opt:volume', NaN));
    if (!Number.isFinite(v)) { const old = store.get('opt:sound', 'on'); v = old === 'off' ? 0 : old === 'quiet' ? 63 : VOL_DEFAULT; }
    volume = Math.max(0, Math.min(100, Math.round(v)));
  }
  return volume;
}
const volGain = () => Math.pow(readVolume() / 100, 2);
function readLevel() { return readVolume() === 0 ? 'off' : 'on'; }
const LIMITER_LIFT = 1.1356;

const RING_OUT = 8;
let touched = 0, played = 0, ticker = null;
const nowS = () => (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
let dead = false, seenWall = 0, seenClock = 0, askedAt = 0;
const FRESH = false;
const IOS = typeof navigator !== 'undefined' && (/iP(hone|ad|od)/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1));
function watch() {
  if (!ctx || gone()) { seenWall = 0; return; }
  const w = nowS(), t = ctx.currentTime;
  if (ctx.state === 'running') {
    if (seenWall && w - seenWall > 0.9 && t - seenClock < 0.05) dead = true;
    if (t - seenClock >= 0.05 || !seenWall) { seenWall = w; seenClock = t; }
  } else seenWall = 0;
}
function hear(ac) {
  const was = ac.onstatechange;
  ac.onstatechange = () => {
    if (ac !== ctx) return;
    if (ac.state === 'running') askedAt = 0;
    else if (ac.state === 'interrupted') stale = true;
    seenWall = 0;
  };
  return was;
}

function tick() {
  watch();
  if (!ctx || ctx.state !== 'running' || gone()) return;
  if (nowS() - Math.max(touched, played) > (readLevel() === 'off' ? 1 : RING_OUT)) { try { const p = ctx.suspend(); if (p && p.catch) p.catch(() => {}); } catch {  } }
}
function wake() {
  played = nowS();
  if (ctx.state === 'suspended' && !stale) { try { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); } catch {  } }
}

function session() {
  try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch {  }
}

const FADE_OUT = 0.6, FADE_IN = 1.5;
let away = false, resumeOnReturn = false, fading = 0, aim = 1;
const gone = () => away || (typeof document !== 'undefined' && document.hidden);
function fadeTo(to, secs, done) {
  if (!ctx || !ctx.fader) { if (done) done(); return; }
  const g = ctx.fader.gain, t = ctx.currentTime, from = g.value;
  clearTimeout(fading);
  aim = to;
  try {
    g.cancelScheduledValues(t);
    g.setValueAtTime(from, t);
    for (let i = 1; i <= 16; i++) { const k = i / 16; g.linearRampToValueAtTime(from + (to - from) * (0.5 - 0.5 * Math.cos(Math.PI * k)), t + k * secs); }
  } catch { g.value = to; }
  fading = setTimeout(() => { fading = 0; if (done) done(); }, (secs + 0.05) * 1000);
}

function mixer(ac) {
  const g = ac.createGain();
  g.gain.value = volGain();
  const limit = ac.createDynamicsCompressor();
  limit.threshold.value = -2; limit.knee.value = 2; limit.ratio.value = 20;
  limit.attack.value = 0.002; limit.release.value = 0.2;
  const trim = ac.createGain();
  trim.gain.value = 1 / LIMITER_LIFT;
  g.connect(limit); limit.connect(trim); trim.connect(ac.fader || ac.destination);
  return g;
}

function build() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  session();
  try {
    ctx = new AC({ latencyHint: 'interactive' });
    ctx.fader = ctx.createGain();
    ctx.fader.connect(ctx.destination);
    ctx.master = mixer(ctx);
    hear(ctx);
    dead = false; askedAt = 0; seenWall = 0;
    aim = 1;
    if (!ticker) ticker = setInterval(tick, 250);
  } catch (e) { note(e); ctx = null; }
}

export const sound = {
  get volume() { return readVolume(); },
  setVolume(v) {
    volume = Math.max(0, Math.min(100, Math.round(Number(v) || 0)));
    store.set('opt:volume', volume);
    if (ctx && ctx.master) { try { ctx.master.gain.setTargetAtTime(volGain(), ctx.currentTime, 0.03); } catch { ctx.master.gain.value = volGain(); } }
  },

  restart() {
    if (ctx) { try { ctx.close(); } catch {  } }
    ctx = null; dead = false; askedAt = 0; stale = false; away = false;
    touched = nowS();
    if (readLevel() === 'off') return;
    build();
    if (ctx && ctx.state !== 'running') { try { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); } catch {  } }
  },

  unlock() {
    touched = nowS();
    if (readLevel() === 'off') return;
    away = false;
    const stuck = ctx && ctx.state !== 'running' && askedAt && nowS() - askedAt > 0.5;
    if (ctx && (dead || ctx.state === 'closed' || ctx.state === 'interrupted' || stuck || (stale && ((IOS && FRESH) || ctx.state !== 'running')))) {
      try { ctx.close(); } catch {  }
      ctx = null; dead = false; askedAt = 0;
    }
    stale = false;
    if (ctx && ctx.fader && aim !== 1) fadeTo(1, FADE_IN);
    if (!ctx) build();
    if (ctx && ctx.state !== 'running') {
      if (!askedAt) askedAt = nowS();
      try { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); } catch {  }
    }
  },

  leave(hidden = true) {
    if (hidden && ctx) stale = true;
    if (away) return;
    away = true;
    if (!ctx || ctx.state !== 'running') { resumeOnReturn = false; return; }
    resumeOnReturn = true;
    fadeTo(0, FADE_OUT, () => { if (away && ctx) { try { const p = ctx.suspend(); if (p && p.catch) p.catch(() => {}); } catch {  } } });
  },
  focus() {
    if (!away) return;
    away = false;
    if (IOS && FRESH && stale) return;
    if (!ctx || !resumeOnReturn || readLevel() === 'off') return;
    const p = (() => { try { return ctx.resume(); } catch { return null; } })();
    const after = () => { if (away || !ctx) return; if (ctx.state === 'running') stale = false; fadeTo(1, FADE_IN); };
    if (p && p.then) p.then(after, () => {}); else after();
  },

  toyOut() {
    if (!ctx || readLevel() === 'off' || gone()) return null;
    wake();
    return { ac: ctx, out: ctx.master || ctx.fader || ctx.destination };
  },
  musicOut() {
    if (!ctx || readLevel() === 'off' || gone()) return null;
    return { ac: ctx, out: ctx.fader || ctx.destination };
  },
  awake() {
    if (!ctx || readLevel() === 'off' || gone()) return;
    wake();
  },
  flow() {
    if (!ctx || readLevel() === 'off' || gone()) return;
    wake();
  },

  noise(make, gain = 0.5) {
    if (!ctx || readLevel() === 'off' || gone()) return;
    try {
      const data = make(ctx.sampleRate), buf = ctx.createBuffer(1, data.length, ctx.sampleRate);
      buf.getChannelData(0).set(data);
      const src = ctx.createBufferSource(), g = ctx.createGain();
      src.buffer = buf; g.gain.value = gain;
      src.connect(g); g.connect(ctx.master || ctx.fader || ctx.destination);
      src.start();
    } catch (e) { note(e); }
  },

  play(name) { haptics.heard(name); },

  get state() { return ctx ? ctx.state : 'not started'; },
  get trouble() { return trouble; },
};
