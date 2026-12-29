
export function within(iw, ih, x, y, w, h, X, Y, W, H) {
  const a = Math.max(0, x), b = Math.max(0, y), w1 = Math.min(iw, x + w) - a, h1 = Math.min(ih, y + h) - b; if (!(w1 > 0 && h1 > 0)) return null;
  return [a, b, w1, h1, X + (a - x) / w * W, Y + (b - y) / h * H, w1 / w * W, h1 / h * H];
}

export function installCut(win = window) {
  const C = win.CanvasRenderingContext2D; if (!C || C.prototype.drawImage.cut) return; const draw = C.prototype.drawImage;
  C.prototype.drawImage = function (im, x, y, w, h, X, Y, W, H) {
    if (arguments.length !== 9) return draw.apply(this, arguments);
    const iw = im.naturalWidth || im.videoWidth || im.width, ih = im.naturalHeight || im.videoHeight || im.height;
    if ((x >= 0 && y >= 0 && x + w <= iw && y + h <= ih) || !(iw > 0 && ih > 0 && w > 0 && h > 0)) return draw.call(this, im, x, y, w, h, X, Y, W, H);
    const q = within(iw, ih, x, y, w, h, X, Y, W, H); if (q) draw.call(this, im, ...q);
  };
  C.prototype.drawImage.cut = true;
}
