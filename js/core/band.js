
import { turn } from './turn.js';

const HERE = (() => { try { return new URL('../../audio/notes/', import.meta.url).href; } catch { return 'audio/notes/'; } })();
export const hzOf = m => 440 * 2 ** ((m - 69) / 12);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

let list = null;
const BUFS = new Map();
const decode = (ac, data) => new Promise((ok, no) => { const p = ac.decodeAudioData(data, ok, no); if (p && p.then) p.then(ok, no); });
const AHEAD = 6;
const get = async f => { await turn(1); const r = await fetch(HERE + f, { priority: 'low' }); if (!r.ok) throw new Error(f + ' ' + r.status); return r.arrayBuffer(); };
export async function loadNotes(ac, banks, rest = () => 0) {
  list = list || await (await fetch(HERE + 'notes.json')).json();
  const files = [...new Set(banks.flatMap(b => list[b].map(r => r[0])))].filter(f => !BUFS.has(f)), asked = [];
  const ask = () => { if (asked.length < files.length) { const p = get(files[asked.length]); p.catch(() => {}); asked.push(p); } };
  for (let i = 0; i < AHEAD; i++) ask();
  for (let i = 0; i < files.length; i++) {
    const data = await asked[i]; ask();
    BUFS.set(files[i], await decode(ac, data));
    const ms = rest(); if (ms) await new Promise(ok => setTimeout(ok, ms));
  }
}
export const notesReady = banks => !!list && banks.every(b => list[b].every(r => BUFS.has(r[0])));

const ROOMS = new Map();
function room(ac, secs = 3.4) {
  const was = ROOMS.get(ac.sampleRate); if (was) return was;
  const sr = ac.sampleRate, n = Math.floor(sr * secs), ir = ac.createBuffer(2, n, sr);
  let seed = 7; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2147483648 - 1; };
  const BIT = 64, m = Math.ceil(n / BIT) + 1, K = new Float64Array(m), E = new Float64Array(m), h = 6.283 * 170 / sr;
  for (let j = 0; j < m; j++) {
    const t = j * BIT / sr, w = Math.exp(-t * 1.5);
    K[j] = 1 - Math.exp(-6.283 * (5200 * w + 500) / sr);
    E[j] = Math.exp(-t * 2.15) * Math.min(1, t / 0.018) * (1 + 1.4 * w) * clamp((secs - t) / 0.4, 0, 1);
  }
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c); let a = 0, b = 0, hp = 0;
    for (let i = 0; i < n;) {
      const j = i / BIT, dk = (K[j + 1] - K[j]) / BIT, de = (E[j + 1] - E[j]) / BIT; let k = K[j], g = E[j];
      for (const end = Math.min(n, i + BIT); i < end; i++, k += dk, g += de) { a += (rnd() - a) * k; b += (a - b) * k; hp += (b - hp) * h; d[i] = (b - hp) * g; }
    }
  }
  let e = 0; for (const c of [0, 1]) for (const v of ir.getChannelData(c)) e += v * v;
  const g = 1 / Math.sqrt(e / 2); for (const c of [0, 1]) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] *= g; }
  ROOMS.set(sr, ir);
  return ir;
}

export function createBand(ac, out, parts, key = 0) {
  const offline = typeof OfflineAudioContext !== 'undefined' && ac instanceof OfflineAudioContext;
  const mix = ac.createGain(), comp = ac.createDynamicsCompressor(), verb = ac.createConvolver(), wet = ac.createGain(), master = ac.createGain();
  comp.threshold.value = -14; comp.knee.value = 10; comp.ratio.value = 3; comp.attack.value = 0.015; comp.release.value = 0.3;
  wet.gain.value = 1; verb.normalize = false;
  const hall = () => { verb.buffer = room(ac); }; if (offline) hall(); else setTimeout(hall, 200);
  verb.connect(wet); wet.connect(mix); mix.connect(comp); comp.connect(master); master.connect(out);
  const P = {};
  for (const [name, p] of Object.entries(parts)) {
    const g = ac.createGain(), dry = ac.createGain(), send = ac.createGain();
    g.gain.value = p.start ?? 1; dry.gain.value = 10 ** ((p.level || 0) / 20); send.gain.value = (p.send ?? 0.3);
    let last = dry;
    if (ac.createStereoPanner && p.pan) { const s = ac.createStereoPanner(); s.pan.value = p.pan; dry.connect(s); last = s; }
    g.connect(dry); last.connect(mix); dry.connect(send); send.connect(verb);
    P[name] = { ...p, g, held: new Map() };
  }
  let live = 0; const MOST = offline ? 1e9 : 110;
  const near = (bank, m) => { let b = null, d = 99; for (const r of list[bank] || []) { const e = Math.abs(69 + 12 * Math.log2(r[1] / 440) - m); if (e < d) { d = e; b = r; } } return b; };
  function voice(p, m, t, { vel = 0.7, attack = 0.004, lp, dur, rel = 0.5, pan, hold, must, swell = 0 }) {
    m += key; t = Math.max(0, t); const r = near(p.bank, m), buf = r && BUFS.get(r[0]);
    if (!buf || (live > MOST && !hold && !must)) return null;
    const src = ac.createBufferSource(), g = ac.createGain(), r2 = ac.createGain(), f = ac.createBiquadFilter(), rate = hzOf(m) / r[1], lvl = vel * r[2];
    src.buffer = buf; src.playbackRate.value = rate;
    f.type = 'lowpass'; f.Q.value = 0.3; f.frequency.value = Math.min(18000, lp ?? p.lp ?? 18000);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(lvl * (1 - swell), t + attack); if (swell) g.gain.linearRampToValueAtTime(lvl, t + attack + 0.45);
    const loop = r.length > 4 && (hold || dur != null);
    if (loop) { src.loop = true; src.loopStart = r[4]; src.loopEnd = r[5]; }
    r2.gain.setValueAtTime(1, t);
    src.connect(f); f.connect(g); g.connect(r2);
    if (pan && ac.createStereoPanner) { const s = ac.createStereoPanner(); s.pan.value = clamp(pan, -1, 1); r2.connect(s); s.connect(p.g); } else r2.connect(p.g);
    src.start(t);
    const v = { src, g, f, lvl, t, end(at, over) { try { r2.gain.setTargetAtTime(0, at, over / 3); src.stop(at + over * 1.9); } catch {  } } };
    if (!hold) { if (dur != null) { const e = Math.max(t + attack, t + dur); v.end(e, rel); } }
    live++; src.onended = () => { live--; try { r2.disconnect(); g.disconnect(); f.disconnect(); } catch {  } };
    return v;
  }
  return {
    ac, parts: P, comp, get live() { return live; },
    note(part, m, t, o = {}) { const p = P[part]; return p ? voice(p, m, t, o) : null; },
    hold(part, ms, t, { attack = 0.5, rel = 0.7, vel = 0.6, lp } = {}) {
      const p = P[part]; if (!p) return;
      for (const [m, v] of p.held) if (!ms.includes(m)) { v.end(t, rel); p.held.delete(m); }
      ms.forEach((m, i) => { if (!p.held.has(m)) { const v = voice(p, m, t + i * 0.012, { vel, attack, lp, hold: true, pan: p.wide ? ((i % 2 ? 1 : -1) * p.wide * (i + 1)) / ms.length : 0 }); if (v) p.held.set(m, v); } });
    },
    level(part, v, t, over = 0.6) { const p = P[part]; if (!p || Math.abs((p.now ?? p.start ?? 1) - v) < 0.004) return; p.now = v; p.g.gain.setTargetAtTime(v, t, over / 3); },
    master(v, t, over = 0.3) { if (Math.abs((master.now ?? 1) - v) < 0.004) return; master.now = v; master.gain.setTargetAtTime(v, t, over / 3); },
    hush(t, over = 1.2) { for (const p of Object.values(P)) { for (const v of p.held.values()) v.end(t, over); p.held.clear(); } },
    close(over = 1.2) { this.hush(ac.currentTime, over); master.gain.setTargetAtTime(0, ac.currentTime, over / 3); setTimeout(() => { try { master.disconnect(); } catch {  } }, over * 3000); },
  };
}
