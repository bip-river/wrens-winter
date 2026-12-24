const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), r1 = v => Math.round(v * 10) / 10;
const TOUCH = 4.8;
export function wayBy(painted, flags, keep, cut = 0, free = () => true) {
  const kept = y => keep.some(([a, b]) => y >= a && y <= b), end = painted.at(-1)[1];
  const Q = painted.filter(([, y], i) => !i || y > end - 160 || kept(y)).map(([x, y]) => [x, y, 0]);
  for (const [x, w, y] of flags) if (!kept(y)) Q.push([x, y, cut && free(y) ? Math.max(0, w / 2 - TOUCH) * cut : 0]);
  Q.sort((a, b) => a[1] - b[1]);
  return Q.map(([x, y, room], i) => (room ? [r1(x + clamp((Q[i - 1][0] + Q[i + 1][0]) / 2 - x, -room, room)), y] : [x, y]));
}
