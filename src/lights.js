// Glows and strings of bulbs. Bulbs are painted in three groups so they can twinkle without redrawing each one.
import { canvas, rgb, px } from './util.js';

const glows = new Map();
/** A round pool of light in a few flat steps, so it stays pixel art. */
export function glow(r, c) {
  r = Math.round(r); const k = r + c; let s = glows.get(k); if (s) return s;
  const [cv, g] = canvas(r * 2, r * 2), [cr, cg, cb] = rgb(c), im = g.createImageData(r * 2, r * 2), N = r < 12 ? 4 : 9, B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (let y = 0; y < r * 2; y++) for (let x = 0; x < r * 2; x++) {
    const d = Math.hypot(x - r + .5, y - r + .5) / r; if (d >= 1) continue;
    const v = (1 - d) ** 1.6 * N, f = v - Math.floor(v), q = (Math.floor(v) + (f > .5 + (B[(y & 3) * 4 + (x & 3)] / 16 - .5) * .7 ? 1 : 0)) / N, i = (y * r * 2 + x) * 4;
    im.data[i] = cr; im.data[i + 1] = cg; im.data[i + 2] = cb; im.data[i + 3] = q * 255;
  }
  g.putImageData(im, 0, 0); glows.set(k, cv); return cv;
}
export const addGlow = (g, x, y, r, c, a = 1) => { if (a <= .01) return; g.globalAlpha = a > 1 ? 1 : a; g.drawImage(glow(r, c), Math.round(x - r), Math.round(y - r)); g.globalAlpha = 1; };

export const FESTIVE = ['#ff4a3c', '#ffd24a', '#4ae07a', '#5aa8ff', '#ff8a3c', '#f07ae0'];
export const WARM = ['#ffe2a0', '#fff0c8', '#ffd480'];

/** A set of bulbs: points are [x, y, colour, group]. `speed` is how fast they twinkle; 0 is steady. */
export class Bulbs {
  constructor(points, { size = 1, r = 5, speed = .5, chase = false, halo = .3 } = {}) {
    this.speed = speed; this.chase = chase; this.halo = halo;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [x, y] of points) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    const m = r + 2; this.x = Math.floor(x0 - m); this.y = Math.floor(y0 - m); this.w = Math.ceil(x1 - x0 + m * 2 + 2); this.h = Math.ceil(y1 - y0 + m * 2 + 2);
    this.bulb = []; this.lit = [];
    for (let k = 0; k < 3; k++) {
      const [b, bg] = canvas(this.w, this.h), [l, lg] = canvas(this.w, this.h);
      lg.globalCompositeOperation = 'lighter';
      points.forEach(([x, y, c, gr], i) => { if ((gr ?? i % 3) !== k) return; px(bg, c, x - this.x, y - this.y, size, size); lg.drawImage(glow(r, c), Math.round(x - this.x - r + size / 2), Math.round(y - this.y - r + size / 2)); });
      this.bulb.push(b); this.lit.push(l);
    }
  }
  level(k, t) { if (!this.speed) return 1; const s = t * this.speed + k / 3; return this.chase ? (Math.floor(s * 3) % 3 === 0 ? 1 : .35) : .62 + .38 * Math.sin(s * Math.PI * 2); }
  off(x, w) { return this.x + this.w < x || this.x > x + w; }
  draw(g, t, on, dx = 0, dy = 0) { for (let k = 0; k < 3; k++) { g.globalAlpha = .25 + .75 * on * this.level(k, t); g.drawImage(this.bulb[k], this.x + dx, this.y + dy); } g.globalAlpha = 1; }
  light(g, t, on, dx = 0, dy = 0, a = 1) { if (on < .02) return; for (let k = 0; k < 3; k++) { g.globalAlpha = on * a * this.level(k, t); g.drawImage(this.lit[k], this.x + dx, this.y + dy); } g.globalAlpha = 1; }
}
/** Points along a wire that sags between two ends. */
export function swag(x0, y0, x1, y1, sag, step, cols, out = []) {
  const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / step));
  for (let i = 0; i <= n; i++) { const u = i / n; out.push([Math.round(x0 + (x1 - x0) * u), Math.round(y0 + (y1 - y0) * u + sag * 4 * u * (1 - u)), cols[(out.length) % cols.length], out.length % 3]); }
  return out;
}
