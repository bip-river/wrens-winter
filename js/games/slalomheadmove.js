const cl = (v, a, b) => Math.max(a, Math.min(b, v)), pos = v => Math.max(0, v);
export function stateOf(m) {
  const f = m.face, w = {}, ms = f.ms, mo = f.mo + (m.yawn || 0) * 1.05, jaw = cl(mo, 0, 1.25), glad = cl(f.es, 0, 1);
  const sm = Math.max(ms, ms < 0 ? 0 : .14 + ms * .86), side = f.mx, na = pos(-f.mw);
  w.smileL = cl(sm * .80 + side * .30, 0, 1.25); w.smileR = cl(sm * .80 - side * .30, 0, 1.25); w.side = side * .42; w.frown = pos(-ms) * .75;
  w.open = jaw * .60; w.wide = pos(f.mw) * .22; w.pucker = cl(na * .20 + f.mp * .42, 0, 1.15); w.round = cl(jaw * na * .16, 0, .55);
  w.teeth = cl(f.mt * sm * (.22 + .3 * jaw), 0, .6); w.lower = f.lt * .22 * (.4 + jaw); w.press = cl(f.pr * .75, 0, 1); w.part = f.mt && jaw < .3 ? .22 * f.mt : 0;
  w.nose = f.ns * .8; w.nose2 = f.ns * .5; w.puff = f.cp; w.cheek = cl(glad * .85 + sm * .30, 0, 1.2);
  const br = (v, t, k) => { w[k + 'up'] = pos(v) * .42; w[k + 'dn'] = pos(-v) * .75 + pos(-t) * .55; w[k + 'in'] = pos(t) * .75; w[k + 'out'] = pos(v) * .12; }; br(f.bl, f.bt, 'br'); br(f.br, f.bt, 'bl');
  const lx = f.lx == null ? 0 : f.lx, ly = f.ly || 0, blink = m.blink || 0;
  const lid = shut => { const open = f.eo * (1 - .30 * glad) * (1 - shut) * (1 - blink) * (1 - (m.squint || 0) * .6); return cl(1 - open + (open > .2 ? ly * .13 * open : 0), -.42, 1); };
  const lids = [lid(f.er), lid(f.el)], g0 = [lx * .27, -ly * .25], cr = (f.cross || 0) * .32;
  return { w, lids, glad: [cl(glad + (f.er > .5 ? .5 : 0), 0, 1), cl(glad + (f.el > .5 ? .5 : 0), 0, 1)], low: [glad * .62, glad * .62], gaze: [[g0[0] - cr, g0[1] - cr * .5], [g0[0] + cr, g0[1] - cr * .5]],
    tm: { tip: cl(f.tt, 0, 1) * .8, out: m.tongue || 0 }, teeth: jaw > .02 || w.part > 0 || w.teeth > .05 ? 1 : 0, rosy: f.ch * .7, white: cl(Math.max(f.mt, f.lt * .8, (m.yawn || 0) * .5, (ms > .6 ? jaw : 0)), 0, 1),
    yaw: (m.yaw || 0) * .60, pitch: -(m.nod || 0) * .30, roll: -(((m.head || [0])[0] || 0) + 8) * Math.PI / 180, shrug: (m.shrug || 0) * .018 + (m.breath || 0) * .012, move: [0, (m.breath || 0) * .008 - (m.drop || 0) * .004, (m.drop || 0) * .05], snow: m.snow || 0,
    mitt: m.mitt, bird: m.bird, clump: m.clump, puff: m.puff || 0, puffAge: m.puffAge || 0, blow: m.blow || 0, snowPuff: m.snowPuff || 0, flake: m.flake, noseFlake: m.noseFlake || 0, strand: m.strand || 0, wind: m.wind || 0, gust: m.gust || 0, wt: m.wt || 0, calm: m.calm || 0, t: m.t || 0 };
}

export function follow() {
  const x = [0, 0], v = [0, 0], at = {}; let last = null, len = 0, lay = 0, dust = null, had = 0;
  const soft = (k, to, w) => {
    let q = at[k]; if (!q) q = at[k] = [to, 0];
    for (let l = len; l > 1e-6; l -= 1 / 240) { const h = Math.min(l, 1 / 240); q[1] += (w * w * (to - q[0]) - 2 * w * q[1]) * h; q[0] += q[1] * h; }
    return q[0];
  };
  const pair = (k, a, w) => [soft(k + 0, a[0], w), soft(k + 1, a[1], w)];
  return (s, dt) => {
    len = Math.min(dt, 0.1);
    for (const k in s.w) s.w[k] = soft(k, s.w[k], 36);
    s.lids = pair('lid', s.lids, 95).map(q => (q > 0.5 ? Math.min(1, q * 1.045) : q)); s.glad = pair('glad', s.glad, 36); s.low = pair('low', s.low, 36);
    s.gaze = s.gaze.map((g, i) => pair('gaze' + i, g, 70)); s.white = soft('white', s.white, 40); s.blow = soft('blow', s.blow, 30); s.rosy = soft('rosy', s.rosy, 12);
    s.tm = { tip: soft('tip', s.tm.tip, 34), out: soft('out', s.tm.out, 34) }; s.yaw = soft('yaw', s.yaw, 60); s.pitch = soft('pitch', s.pitch, 60); s.roll = soft('roll', s.roll, 60);
    if (s.clump >= 0.42) { lay += dt; const k = q => q * q * (3 - 2 * q); s.snow = Math.max(s.snow, 0.8 * k(cl(lay / 0.10, 0, 1)) * (1 - k(cl((lay - 1.35) / 0.85, 0, 1)))); } else lay = 0;
    const most = 0.42 * (s.settle == null ? 1 : s.settle); if (dust == null) dust = most; if (s.snow > 0.55) had = 1; else if (s.snow < 0.02) had = 0; { const off = had && s.snow <= 0.55; dust += ((off ? most * 0.3 : most) - dust) * (1 - Math.exp(-dt / (off ? 0.3 : 8))); } s.dust = dust; s.ledge = cl(Math.max(dust / 0.42, s.snow * 1.6), 0, 1.25);
    s.blows = (s.wind || 0) * (s.breeze == null ? 1 : s.breeze);
    if (s.mitt) { if (at.mk == null || s.mitt.k < 0.05) { delete at.mitt0; delete at.mitt1; } s.mitt = { ...s.mitt, at: pair('mitt', s.mitt.at, 34) }; at.mk = 1; } else { delete at.mk; delete at.mitt0; delete at.mitt1; }
    const to0 = s.yaw * 0.55 - s.roll * 0.35; if (last == null) last = to0; const go = (to0 - last) / Math.max(dt, 1e-3); last = to0;
    const to = [cl(-go * 0.10, -.22, .22) + s.blows * .40 + .012 * Math.sin((s.t || 0) * 1.3), -s.pitch * .12 + .02 * Math.sin((s.t || 0) * .9 + 1)];
    for (let l = len; l > 1e-6; l -= 1 / 120) { const h = Math.min(l, 1 / 120); for (const i of [0, 1]) { v[i] += (52 * (to[i] - x[i]) - 5.2 * v[i]) * h; x[i] += v[i] * h; } }
    s.sway = [x[0], Math.abs(x[0]) * -.05, x[1]]; return s;
  };
}
