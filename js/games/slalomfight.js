import { surpriseOn } from './slalomsurprise.js';
import { FOLK } from './slalomfightlay.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const isFight = S => surpriseOn(S, 'fight');
export const FIGHTERS = FOLK.who.map(([x, y, dy, hx, hy, hz], n) => ({ x, y, dy, hand: [hx, hy, hz], n, side: x < 50 ? 1 : -1 }));
export const DOES = { ready: { a: 0, n: 18, T: 2.3 }, throw: { a: 18, n: 42, T: 1.75 }, hit: { a: 60, n: 20, T: 1.05 }, laugh: { a: 86, n: 14, T: 0.8, into: [80, 6, 0.3] }, cheer: { a: 108, n: 14, T: 0.95, into: [100, 8, 0.42] } };
export const BALL = { r: 0.95, big: 1.75, goes: 0.58, held: [0.44, 0.475], fast: 66, high: 6, from: 1190, near: 3.1 };
export const AIM = [[4, 6, 1398]], SHOT = { ahead: 2, flies: 0.8, high: 0.6, ends: 0.42 };
export const ALL = { from: 1456, to: 1524, behind: [8, 17], aside: 7, home: 1540 };
export const WALLS_ = [[20.5, 1451, 0], [21, 1466.5, 1], [20, 1481, 2], [21, 1511, 1], [20, 1527, 0], [79.5, 1448, 4], [79, 1463.5, 3], [80, 1478, 5], [79, 1512, 3], [80, 1529, 5]];
const low = (y, z) => y - z + 3;
const chest = p => [p.x + 0.6 * p.side, p.y, 0.62 * -p.dy];

export function fight(S, W, dt, way, struck, say) {
  if (!isFight(S)) return; if (S.y < BALL.from && !W.fight) return;
  const F = W.fight || (W.fight = { n: 7, P: FIGHTERS.map((p, i) => ({ m: 'ready', t: DOES.ready.T * hash(i * 3.1), wait: hash(i * 1.7) < 0.5 ? 0 : 1 })), B: [], aim: 0 }), t = S.time, H = () => hash(F.n++), v = Math.max(38, S.speed || 0), R = DOES.ready.T;
  const go = (i, m, o = {}) => { F.P[i] = { m, t: 0, wait: 0, did: F.P[i].did || 0, glad: F.P[i].glad || 0, ...o }; };
  const then = (i, m) => { const q = F.P[i]; if (m === 'hit') return go(i, 'hit'); if (q.m !== 'hit') { q.next = m; if (q.m === 'ready') q.due = t + 0.15; } };
  const next = AIM[F.aim], flying = F.B.some(b => b.her === 1), down = S.down > 0, mercy = t - (W.pelted ?? -9) < 1.2, all = S.y > ALL.from && S.y < ALL.to && !down && !flying && !mercy;
  const glad = (i, n) => { const p = FIGHTERS[i]; FIGHTERS.forEach((o, j) => { if (o.side === p.side && Math.abs(o.y - p.y) < n) then(j, 'cheer'); }); };
  const quiet = flying || (next && S.y > next[2] - 70), partOf = i => AIM.some((a, n) => ((n >= F.aim && S.y > a[2] - 170) || (flying && n === F.aim - 1)) && (a[0] === i || a[1] === i) && S.y < a[2] + 110);
  F.P.forEach((q, i) => {
    const p = FIGHTERS[i], D = DOES[q.m], T = D.T, mine = next && next[0] === i;
    if (q.m === 'ready') {
      if (mine && S.y > next[2] - 170) q.due = t + Math.max(0.1, (next[2] - 40 - S.y) / v); else if (all && !q.did && !q.due) q.due = t + 0.1 + 0.7 * H(); else if (S.y > ALL.home && !q.glad && !q.next) then(i, 'cheer');
      let rate = 1; if (q.due > t) { const left = R - q.t, by = q.due - t; rate = clamp((left / by < 0.6 ? left + R : left) / by, 0.6, 2.2); } else if (q.due) rate = 2.2;
      q.t += dt * rate; if (q.t < R) return; q.t -= R; if (q.due && q.due < t + 0.2) q.due = 0; q.wait--;
      if (q.next) { const m = q.next; go(i, m, { n: m === 'cheer' ? (S.y > ALL.home ? 5 : 2) : 2, glad: m === 'cheer' && S.y > ALL.home ? 1 : q.glad }); return; }
      if (mine && !down && S.y > next[2] - 75) { go(i, 'throw', { her: 1 }); return; }
      if (partOf(i) || q.due > t || q.glad || (quiet && !all && Math.abs(p.y - S.y) < 62)) return;
      if (q.wait < 0 || all) go(i, 'throw'); return;
    }
    q.t += dt;
    if (q.m === 'throw' && q.her === 1 && !q.gone && !q.now && q.t > T * BALL.held[1]) {
      if (!q.up) q.up = t; q.t = T * lerp(...BALL.held, 0.5 + 0.5 * Math.cos((t - q.up) * 4.5));
      const o = chest(FIGHTERS[next ? next[1] : 0]), x0 = p.x + p.hand[0], y0 = p.y + p.hand[1], left = T * BALL.goes - q.t, at = k => left + SHOT.flies * k; let k = 0.7; for (let n = 0; n < 3; n++) k = clamp((clamp(S.x + S.vx * at(k), 24, 76) - x0) / (o[0] - x0), 0.1, 0.9);
      if (down) { F.aim++; q.now = 1; q.her = 0; } else if (S.y + v * at(k) > low(lerp(y0, o[1], k), lerp(p.hand[2], SHOT.ends * -FIGHTERS[next ? next[1] : 0].dy, k) + 4 * SHOT.high * k * (1 - k)) - SHOT.ahead) { q.now = 1; F.aim++; q.at = next[1]; } else return;
    }
    if (q.m === 'throw' && !q.gone && q.t >= T * BALL.goes) {
      q.gone = 1; if (all && !q.her && Math.abs(p.y - S.y) < 75) { q.her = 2; q.did = 1; } const x0 = p.x + p.hand[0], y0 = p.y + p.hand[1], z0 = p.hand[2]; let to, who = -1, high = 5;
      const clearBy = b => { let near = 99; for (let s = 0; s <= b.T; s += 0.04) { const [bx, by, bz] = ballAt(b, s), x = S.x + clamp(S.vx, -34, 34) * s, y = S.y + (S.speed || 0) * s; for (const X of [x, lerp(S.x, way(y), Math.min(1, s * 3))]) near = Math.min(near, Math.max(Math.abs(bx - X) / BALL.near, Math.abs(low(by, bz) - y) / (BALL.near + 1))); } return near; };
      const flight = (to, k) => Math.hypot(to[0] - x0, to[1] - y0) / (BALL.fast * k);
      if (q.her === 2) {
        q.next = 'laugh'; const e = (H() - 0.5) * 2 * ALL.aside, h = H(); let best = -1;
        for (let k = 0; k < 24; k++) {
          const d = lerp(...ALL.behind, h) + 1.2 * (k >> 2), up = 5 + 5 * (k & 3); let A = 0.7, c; for (let i = 0; i < 4; i++) { const x = S.x + clamp(S.vx, -34, 34) * A, y = S.y + (S.speed || 0) * A; c = [clamp(lerp(x, way(y), 0.5) + e, 26, 74), y - d, 0]; A = flight(c, 1.05); }
          const near = clearBy({ a: [x0, y0, z0], b: c, T: A, high: up }); if (near > best) { best = near; to = c; high = up; } if (near > 2.8) break;
        }
        if (best < 2) { to = [clamp(S.x + e, 26, 74), S.y - 6, 0]; high = 6; }
      }
      else if (q.her) { who = q.at; to = chest(FIGHTERS[who]); to[2] = SHOT.ends * -FIGHTERS[who].dy; high = SHOT.high; }
      else {
        const them = FIGHTERS.filter(o => o.side !== p.side && F.P[o.n].m === 'ready' && !F.P[o.n].due && !partOf(o.n)).sort((a, b) => Math.abs(a.y - p.y) - Math.abs(b.y - p.y)).slice(0, 3), any = FIGHTERS.filter(o => o.side !== p.side && Math.abs(o.y - p.y) < 40); let best = -1;
        for (let k = 0; k < 10; k++) {
          const at = k < 4 && them.length && H() < 0.6, o = at ? them[k % them.length] : any[Math.floor(H() * any.length)], over = H() < 0.5, c = at ? chest(o) : over ? [o.x - 8 * o.side, o.y + 6 * (H() - 0.5), 0] : [o.x + 6 * o.side, o.y + 4 * H(), 3.4], up = (at ? BALL.high : over ? 9 : 5) + 3 * (k & 1), near = clearBy({ a: [x0, y0, z0], b: c, T: flight(c, 1), high: up });
          if (near > best) { best = near; to = c; high = up; who = at ? o.n : -1; } if (near > 2.2) break;
        }
      }
      const b = { a: [x0, y0, z0], b: to, t: 0, T: q.her === 1 ? SHOT.flies : flight(to, q.her ? 1.05 : 1), high, who, her: q.her || 0, by: i }; F.B.push(b); if (who >= 0) F.P[who].due = t + b.T; say('thrown', i, q.her === 1 ? 1 : 0);
    }
    const [, , I] = D.into || [0, 0, 0]; if (q.t < T * (q.n || 1) + 2 * I) return;
    if (q.m === 'throw' && q.next) go(i, q.next, { n: 2 }); else go(i, 'ready', { wait: H() < 0.6 ? 0 : 1 });
  });
  F.B = F.B.filter(b => {
    b.t += dt; const [x, y, z] = ballAt(b, b.t), o = b.who >= 0 ? F.P[b.who] : null, off = () => { if (o && o.m === 'ready') o.due = 0; };
    if (!down && Math.abs(x - S.x) < BALL.near && Math.abs(low(y, z) - S.y) < BALL.near + 1 && z - (W.up || 0) < 9.5 && z > 0.5) { off(); if (!struck(Math.sign(x - b.a[0]) || 1, x, y, z)) say('splat', x, y, z, b.her); else if (b.her === 1) glad(b.by, 40); else then(b.by, 'laugh'); return false; }
    if (b.t < b.T && z > 0) return true;
    if (o && (b.her === 1 || o.m === 'ready')) { then(b.who, 'hit'); say('smack', x, y, z, b.her === 1 ? 2 : 0); if (b.her === 1) glad(b.by, 40); else then(b.by, 'laugh'); }
    else say('splat', x, y, Math.max(0, z), b.her); return false;
  });
  if (S.y > 1392 && S.y < 1538) { const k = ss((S.y - 1392) / 46), x = clamp(S.x, lerp(4, 25.5, k), lerp(96, 74, k)) - S.x; if (x) { const m = clamp(x, -60 * dt, 60 * dt); S.x += m; S.tx = clamp(S.tx, lerp(4, 25.5, k), lerp(96, 74, k)); if (S.vx * m < 0) S.vx = 0; } }
}
export function ballAt(b, t) { const q = t / b.T; return [lerp(b.a[0], b.b[0], q), lerp(b.a[1], b.b[1], q), lerp(b.a[2], b.b[2], q) + 4 * b.high * q * (1 - q)]; }

function pictureOf(q) {
  const { a, n, T, into } = DOES[q.m], round = at => { const i = Math.floor(at) % n; return [a + i, a + (i + 1) % n, ss(((at % 1) - 0.25) / 0.5)]; };
  if (q.m === 'ready') return round(q.t / T * n); if (!into) return [a + clamp(Math.floor(q.t / T * n), 0, n - 1), 0, 0];
  const [b, m, I] = into, k = q.t < I ? q.t / I : (T * (q.n || 1) + 2 * I - q.t) / I; if (k < 1) return [b + clamp(Math.floor(k * m), 0, m - 1), 0, 0]; return round((q.t - I) / T * n);
}
const RUN = FOLK.runs.flatMap(([a, n], k) => Array.from({ length: n }, (_, d) => [k, d])), pic = (i, j) => { const [k, d] = RUN[j], [x, y, w, h, dx, dy] = FOLK.rows[i][k]; return [x + d * (w + 1), y, w, h, dx, dy]; };
const REST = { m: 'ready', t: 0 };
export function fightThings(S, R, A, out, u, sx, sy, top, bottom, { seenAt, level, soft }) {
  if (!isFight(S)) return; const F = S.world.fight, im = A.s.fight && A.s.fight.im, B = soft('shade');
  for (const [x, y, n] of WALLS_) { const s = A.s['wall' + n]; if (!s || y < top - 14 || y > bottom + 16) continue; out.push({ y: y + 1.5, real: g => level(g, 1.5, sx, sy, () => { g.translate(sx(x), sy(y)); g.imageSmoothingQuality = 'high'; g.drawImage(s.im, s.x * u, s.y * u, s.w * u, s.h * u); }) }); }
  if (im) FIGHTERS.forEach((p, i) => { if (p.y < top - 3 || p.y > bottom + 16) return; const q = F ? F.P[i] : REST, [f, next, k] = pictureOf(q); out.push({ y: p.y, real: g => level(g, 0, sx, sy, () => {
    g.imageSmoothingQuality = 'high'; if (B) { g.globalAlpha = 0.75; g.globalCompositeOperation = 'multiply'; g.drawImage(B, sx(p.x - 3.4), sy(p.y - 1.5), 6.8 * u, 3.4 * u); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    const one = (j, a) => { const [x, y, w, h, dx, dy] = pic(i, j); g.globalAlpha = a; g.drawImage(im, x, y, w, h, sx(p.x + dx), sy(p.y + dy), w / FOLK.dots * u, h / FOLK.dots * u); }; one(f, 1); if (k > 0.04) one(next, k); g.globalAlpha = 1;
  }) }); });
  if (F) for (const b of F.B) { const [x, y, z] = ballAt(b, b.t); if (y < top - 20 || y > bottom + 20) continue; out.push({ y: y + 1, real: g => {
    const big = b.her === 1 ? 2.1 : 1, tail = b.her === 1 ? 14 : 8; for (let k = 1; k <= tail; k++) { const [a, c, d] = ballAt(b, Math.max(0, b.t - 0.02 * k)), p = seenAt(a + 1.1 * (hash(b.by + k * 3.7) - 0.5), c, Math.max(0, d - 0.12 * k * k)); g.globalAlpha = 0.85 * (1 - k / (tail + 1)); g.fillStyle = '#fffafc'; g.beginPath(); g.arc(sx(p[0]), sy(p[1]), 0.3 * (1 - 0.9 * k / tail) * big * u, 0, 7); g.fill(); } g.globalAlpha = 1;
    ball(g, u, sx, sy, seenAt(x, y, z), b.her === 1 ? BALL.big : BALL.r, b.by, b.t * 7);
  } }); }
}
const LUMPS = []; function lump(n) {
  n %= 5; if (LUMPS[n]) return LUMPS[n]; const N = 96, c = LUMPS[n] = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = N; g.translate(N / 2, N / 2); const R_ = a => N * 0.4 * (1 + 0.035 * Math.sin(2 * a + n * 1.9) + 0.03 * Math.sin(3 * a + n * 4.1));
  g.beginPath(); for (let i = 0; i < 60; i++) { const a = i / 60 * 6.2832, r = R_(a); g.lineTo(r * Math.cos(a), r * Math.sin(a)); } g.closePath();
  const f = g.createRadialGradient(-N * 0.13, -N * 0.16, N * 0.03, -N * 0.03, -N * 0.04, N * 0.47); f.addColorStop(0, '#ffffff'); f.addColorStop(0.5, '#fdfaff'); f.addColorStop(0.75, '#dcd6f5'); f.addColorStop(1, '#958dcb'); g.fillStyle = f; g.fill(); g.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 7; i++) { const a = 6.28 * hash(n * 9 + i), r = N * 0.3 * Math.sqrt(hash(n * 5 + i * 2.3)), d = N * (0.07 + 0.07 * hash(i * 7.7 + n)), x = r * Math.cos(a), y = r * Math.sin(a), h = g.createRadialGradient(x, y, 0, x, y, d); h.addColorStop(0, i % 2 ? '#ffffff' : '#c9c2ea'); h.addColorStop(1, i % 2 ? '#ffffff00' : '#c9c2ea00'); g.globalAlpha = 0.4; g.fillStyle = h; g.fillRect(x - d, y - d, 2 * d, 2 * d); } return c;
}
function ball(g, u, sx, sy, [X, Y, k], r, n = 0, turn = 0) { const q = r * k * u / 0.8, d = 0.25 * Math.sin(turn); g.save(); g.translate(sx(X), sy(Y)); g.rotate(d); g.drawImage(lump(n), -q, -q, 2 * q, 2 * q); g.restore(); }
export function fightGround(g, S, u, sx, sy, top, bottom, { seenAt, soft }) {
  if (!isFight(S)) return; const F = S.world.fight, B = soft('shade'); if (!B) return; g.save(); g.globalCompositeOperation = 'multiply';
  if (F) for (const b of F.B) { const [x, y, z] = ballAt(b, b.t), [X, Y, k] = seenAt(x, y, 0), r = ((b.her === 1 ? 2.0 : 1.1) + 0.03 * z) * k * u; g.globalAlpha = clamp((b.her === 1 ? 1 : 0.6) - 0.025 * z, 0.25, 1); g.drawImage(B, sx(X) - r, sy(Y) - 0.7 * r, 2 * r, 1.4 * r); }
  g.restore(); g.globalAlpha = 1;
  FIGHTERS.forEach((p, i) => { if (p.y < top - 5 || p.y > bottom + 5) return; const n = 3 + Math.floor(5 * hash(i * 2.7)), L = Array.from({ length: n }, (_, j) => { const a = 6.28 * hash(i * 11 + j * 3.3), r = 1.7 * Math.sqrt(hash(i * 5 + j * 7.9)), up = j > 3 ? 0.7 : 0; return [r * Math.cos(a) * (up ? 0.4 : 1), 0.7 * r * Math.sin(a) * (up ? 0.4 : 1), up, 0.62 + 0.2 * hash(i + j * 1.7), i + j]; }).sort((a, b) => a[2] - b[2] || a[1] - b[1]);
    for (const [dx, dy, up, r, k] of L) { const s = seenAt(p.x + 2.6 * p.side + dx, p.y + 2.4 + dy, 0.4 + up); g.globalAlpha = 0.45; g.drawImage(B, sx(s[0]) - 1.0 * u, sy(s[1]) - 0.35 * u, 2 * u, 1.3 * u); g.globalAlpha = 1; ball(g, u, sx, sy, s, r, k); } });
}
