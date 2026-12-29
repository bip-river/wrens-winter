const LEFT = [];
let here = null;
export const resting = f => { LEFT.push(f); };

const kinds = () => ['HTMLCanvasElement', 'OffscreenCanvas', 'ImageBitmap', 'HTMLImageElement'].map(n => globalThis[n]).filter(Boolean);
export function restPics(M) {
  const K = kinds(), pic = q => !!q && typeof q === 'object' && K.some(k => q instanceof k);
  const holds = (q, deep = 3) => pic(q) || (deep > 0 && !!q && typeof q === 'object' && !ArrayBuffer.isView(q) && (Array.isArray(q) ? q : Object.values(q)).some(v => holds(v, deep - 1)));
  if (!(M instanceof Map)) { for (const k of Object.keys(M)) if (holds(M[k])) delete M[k]; return; }
  for (const [k, v] of M) if (pic(k) || holds(v)) M.delete(k);
}

export function shut(gl) {
  if (!gl) return;
  const e = gl.isContextLost() ? null : gl.getExtension('WEBGL_lose_context'), c = gl.canvas;
  if (e) e.loseContext();
  if (c) c.width = c.height = 1;
}
export function restBut(place) {
  if (place === here) return false;
  here = place;
  for (const f of LEFT) try { [f()].flat().forEach(shut); } catch (e) { console.error(e); }
  return true;
}
