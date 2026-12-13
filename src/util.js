// Small helpers: random numbers, colours, and drawing whole pixels on a canvas.
export const R = (a, b) => a + Math.random() * (b - a);
export const RI = (a, b) => Math.floor(R(a, b + 1));
export const pick = a => a[Math.random() * a.length | 0];
export const chance = p => Math.random() < p;
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (v, a, b) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
/** Repeatable random numbers, so the buildings look the same on every visit. */
export function seeded(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const hexes = new Map();
export function rgb(h) { let v = hexes.get(h); if (!v) { const n = parseInt(h.length === 4 ? h.replace(/\w/g, '$&$&').slice(1) : h.slice(1, 7), 16); hexes.set(h, v = [n >> 16, n >> 8 & 255, n & 255]); } return v; }
export const hex = ([r, g, b]) => '#' + ((1 << 24) + (clamp(Math.round(r), 0, 255) << 16) + (clamp(Math.round(g), 0, 255) << 8) + clamp(Math.round(b), 0, 255)).toString(16).slice(1);
export const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return hex([lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)]); };
/** Darker steps lean toward blue and lighter ones toward warm yellow, so ramps don't go flat. */
export const shade = (c, k) => k < 0 ? mix(c, '#1a1638', -k) : mix(c, '#fff0c0', k);

export function canvas(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g];
}
export const px = (g, c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
export function ell(g, c, x, y, rx, ry) {
  g.fillStyle = c; x = Math.round(x); y = Math.round(y);
  const n = Math.ceil(ry);
  for (let j = -n; j <= n; j++) { const q = 1 - (j / (ry + .4)) ** 2; if (q <= 0) continue; const k = Math.round(rx * Math.sqrt(q)); g.fillRect(x - k, y + j, k * 2 + 1, 1); }
}
export function line(g, c, x0, y0, x1, y1, w = 1) {
  g.fillStyle = c; const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), w, w);
}
/** A filled polygon with hard edges (the canvas's own fill would blur them). */
export function poly(g, c, pts) {
  g.fillStyle = c; let y0 = Infinity, y1 = -Infinity;
  for (const [, y] of pts) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  for (let y = Math.floor(y0); y < y1; y++) {
    const s = y + .5, xs = [];
    for (let i = 0; i < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length]; if ((ay <= s) !== (by <= s)) xs.push(ax + (s - ay) / (by - ay) * (bx - ax)); }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) { const a = Math.round(xs[i]), b = Math.round(xs[i + 1]); if (b > a) g.fillRect(a, y, b - a, 1); }
  }
}
/** A one pixel outline that takes its colour from the pixels it hugs, much darker. */
export function outline(c, k = .3) {
  const g = c.getContext('2d'), { width: w, height: h } = c, im = g.getImageData(0, 0, w, h), d = im.data, s = new Uint8ClampedArray(d);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4; if (s[i + 3] > 40) continue;
    let r = 0, gr = 0, b = 0, n = 0;
    for (const [a, e] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + e; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const j = (Y * w + X) * 4; if (s[j + 3] > 200) { r += s[j]; gr += s[j + 1]; b += s[j + 2]; n++; } }
    if (n) { d[i] = r / n * k + 12; d[i + 1] = gr / n * k + 8; d[i + 2] = b / n * k + 22; d[i + 3] = 255; }
  }
  g.putImageData(im, 0, 0); return c;
}

const F = {
  A: '.#.|#.#|###|#.#|#.#', B: '##.|#.#|##.|#.#|##.', C: '.##|#..|#..|#..|.##', D: '##.|#.#|#.#|#.#|##.', E: '###|#..|##.|#..|###', F: '###|#..|##.|#..|#..', G: '.##|#..|#.#|#.#|.##', H: '#.#|#.#|###|#.#|#.#',
  I: '#|#|#|#|#', J: '..#|..#|..#|#.#|.#.', K: '#.#|#.#|##.|#.#|#.#', L: '#..|#..|#..|#..|###', M: '#...#|##.##|#.#.#|#...#|#...#', N: '#..#|##.#|#.##|#..#|#..#', O: '.#.|#.#|#.#|#.#|.#.', P: '##.|#.#|##.|#..|#..',
  Q: '.##.|#..#|#..#|#.#.|.#.#', R: '##.|#.#|##.|#.#|#.#', S: '.##|#..|.#.|..#|##.', T: '###|.#.|.#.|.#.|.#.', U: '#.#|#.#|#.#|#.#|###', V: '#.#|#.#|#.#|#.#|.#.', W: '#...#|#...#|#.#.#|##.##|#...#', X: '#.#|#.#|.#.|#.#|#.#', Y: '#.#|#.#|.#.|.#.|.#.', Z: '###|..#|.#.|#..|###',
  0: '###|#.#|#.#|#.#|###', 1: '.#|##|.#|.#|.#', 2: '##.|..#|.#.|#..|###', 3: '##.|..#|.#.|..#|##.', 4: '#.#|#.#|###|..#|..#', 5: '###|#..|##.|..#|##.', 6: '.##|#..|###|#.#|###', 7: '###|..#|.#.|.#.|.#.', 8: '###|#.#|###|#.#|###', 9: '###|#.#|###|..#|##.',
  '&': '.#..|#.#.|.#..|#.##|.##.', "'": '#|#|.|.|.', '.': '.|.|.|.|#', ',': '..|..|..|.#|#.', '-': '..|..|##|..|..', '!': '#|#|#|.|#', ' ': '..|..|..|..|..', '$': '.#.|###|##.|.##|###', ':': '.|#|.|#|.', '*': '...|#.#|.#.|#.#|...',
};
const G = Object.fromEntries(Object.entries(F).map(([k, v]) => [k, v.split('|')]));
export const textW = (s, k = 1) => [...s].reduce((n, c) => n + (G[c]?.[0].length ?? 2) + 1, -1) * k;
/** Writes in the tiny sign-painter's font. `x` is the left edge, or the middle when `mid` is set. */
export function text(g, s, x, y, c, k = 1, mid = false) {
  if (mid) x -= Math.round(textW(s, k) / 2);
  g.fillStyle = c;
  for (const ch of s) { const r = G[ch] ?? G[' ']; r.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '#') g.fillRect(x + i * k, y + j * k, k, k); }); x += (r[0].length + 1) * k; }
}
