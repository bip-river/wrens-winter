export const WHERE = {
  away: 60 * 60 * 1000,
  beat: 5000,
  fresh: 12000,
  twice: 2,
  well: 45000,
};
const KEY = 'slalom:where', MODES = ['course', 'daily', 'open'];
let here = null, n = 0, timer = 0, on = false, shut = false;
const put = () => { if (shut) return; const s = JSON.stringify({ ...here, n, t: Date.now() }); for (const box of ['sessionStorage', 'localStorage']) try { globalThis[box].setItem(KEY, s); } catch {  } };
const drop = () => { for (const box of ['sessionStorage', 'localStorage']) try { globalThis[box].removeItem(KEY); } catch {  } };
const read = box => { try { const q = JSON.parse(globalThis[box].getItem(KEY)); return q && MODES.includes(q.mode) && Number.isInteger(q.course) ? q : null; } catch { return null; } };

export function whereWas(now = Date.now()) {
  const own = read('sessionStorage'), other = read('localStorage'); drop();
  const q = own && !(own.left && now - own.left >= WHERE.away) ? own : !own && other && !other.left && now - other.t >= 0 && now - other.t < WHERE.fresh ? other : null;
  if (!q || (q.n || 0) >= WHERE.twice) return null;
  n = (q.n || 0) + 1; setTimeout(() => { n = 0; if (here) put(); }, WHERE.well).unref?.();
  return { mode: q.mode, course: q.course, remix: !!q.remix, hill: !!q.hill, ended: !!q.ended, left: !!q.left };
}
export function whereIs(q) {
  here = q.ended ? { ...here, ended: true } : { mode: q.mode, course: q.course, remix: !!q.remix, hill: !!q.hill };
  if (!here.mode) return;
  put(); listen();
}
function listen() {
  if (on || typeof document === 'undefined' || typeof window === 'undefined') return; on = true;
  const beat = () => { clearInterval(timer); timer = document.hidden ? 0 : setInterval(put, WHERE.beat); };
  document.addEventListener('visibilitychange', () => { if (!here) return; if (!document.hidden) shut = false; if (document.hidden) here.left = Date.now(); else delete here.left; put(); beat(); });
  window.addEventListener('pagehide', () => { shut = true; clearInterval(timer); drop(); });
  window.addEventListener('pageshow', e => { if (e.persisted && here) { shut = false; put(); beat(); } });
  beat();
}
