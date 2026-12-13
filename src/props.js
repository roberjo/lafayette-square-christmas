// Trees, lamps, benches, carts, animals and vehicles.
import P from '../vendor/codixel-pixel.cjs';
import { canvas, px, ell, line, poly, text, shade, outline, seeded, mix } from './util.js';
import { Bulbs, FESTIVE, WARM, swag, addGlow } from './lights.js';
import { person, gift } from './people.js';
import { day, xmas, cold, hot } from './year.js';

// ---------- Trees (grown by the Codixel pixel art library, MIT) ----------
const toCanvas = b => { const [c, g] = canvas(b.w, b.h); P.blit(b, g); return c; };
const BARK = P.hueRamp(5, { hue: 22, sat: .28, light: [.14, .5] }), PALE = P.hueRamp(5, { hue: 26, sat: .22, light: [.26, .74] });
const OAKS = P.hueRamp(6, { hue: 100, sat: .36, light: [.13, .5], shift: 50 }), FIRS = P.hueRamp(6, { hue: 138, sat: .42, light: [.1, .42], shift: 40 });
export function oak(seed) { const b = new P.Buf(150, 130); P.branchTree(b, { x: 75, base: 126, trunk: 26, width: 5, depth: 4, spread: .55, up: .12, decay: .78, clumpR: [8, 13], cols: OAKS, bark: BARK, seed }); return { img: toCanvas(b), ax: 75, ay: 126 }; }
const BLOOM = { spring: { hue: 330, sat: .4, light: [.3, .86], shift: 30 }, summer: { hue: 338, sat: .62, light: [.26, .72], shift: 40 }, fall: { hue: 22, sat: .68, light: [.2, .6], shift: 34 } };
/** A crepe myrtle: in flower or in leaf for most of the year, and bare with every branch wrapped in lights in the cold months. */
export function myrtle(seed) {
  if (!cold()) { const b = new P.Buf(90, 90); P.branchTree(b, { x: 45, base: 87, trunk: 18, width: 2.4, depth: 4, spread: .42, up: .22, decay: .8, clumpR: [5, 8], cols: P.hueRamp(6, BLOOM[day.season]), bark: PALE, seed }); return { img: toCanvas(b), ax: 45, ay: 87 }; }
  const b = new P.Buf(90, 90); P.branchTree(b, { x: 45, base: 87, trunk: 18, width: 2.4, depth: 4, spread: .42, up: .22, decay: .8, clumpR: [0, 0], tipClumps: 0, midLeaves: -1, cols: OAKS, bark: PALE, seed });
  const pts = [], r = seeded(seed); for (let y = 2; y < 86; y++) for (let x = 2; x < 88; x++) if (b.get(x, y) >>> 24 && r() < .17) pts.push([x - 45, y - 87, WARM[r() * 3 | 0], r() * 3 | 0]);
  return { img: toCanvas(b), ax: 45, ay: 87, bulbs: new Bulbs(pts, { speed: .22, r: 5 }) };
}
/** The big city tree. */
export function cityTree() {
  const w = 118, h = 164, b = new P.Buf(w, h), m = w / 2, base = h - 12; P.conifer(b, { x: m, base, h: 136, rx: 47, width: 4, bare: 7, cols: FIRS, bark: BARK, seed: 12 });
  const c = toCanvas(b), g = c.getContext('2d'), r = seeded(25), pts = [];
  for (let k = 0; k < 8; k++) { const y0 = base - 120 + k * 15, hw = 4 + k * 5.6; for (let i = -hw; i <= hw; i += 2) { const y = y0 + (i / hw * 6) + (1 - (i / hw) ** 2) * 5; px(g, k % 2 ? '#d8b04a' : '#c83a38', m + i, y, 2, 1); } }
  for (let y = 14; y < base - 8; y += 4) { const hw = (y - 12) / (base - 12) * 43; for (let x = -hw; x <= hw; x += 5 + r() * 3) { const X = Math.round(m + x + r() * 2), Y = Math.round(y + r() * 3); if (!(b.get(X, Y) >>> 24)) continue; if (r() < .2) { const q = ['#d8302a', '#e8b83a', '#4a7ac0', '#f4efe4', '#b84a8a'][r() * 5 | 0]; ell(g, shade(q, -.4), X, Y, 2, 2); ell(g, q, X, Y, 1, 1); px(g, '#fff', X - 1, Y - 1); } else pts.push([X - m, Y - base, FESTIVE[r() * 6 | 0], r() * 3 | 0]); } }
  px(g, '#8a2a2c', m - 13, base - 4, 27, 9); px(g, '#b03a38', m - 13, base - 4, 20, 9); px(g, '#e8c060', m - 13, base - 2, 27, 1);
  gift(g, m - 30, base + 1, '#3f8a5a', '#f2c53d'); gift(g, m - 21, base + 3, '#4a7ac0', '#f8f4ea'); gift(g, m + 16, base + 2, '#d8372f', '#f8f4ea'); gift(g, m + 25, base + 1, '#b86ab0', '#f2c53d');
  return { img: c, ax: m, ay: base + 6, bulbs: new Bulbs(pts.map(([x, y, q, k]) => [x, y - 6, q, k]), { speed: .3, r: 7, size: 1 }), top: -142 };
}
export function star(g, x, y, on) { const c = on > .5 ? '#fff0a0' : '#d8b04a'; for (const [w, j] of [[1, -5], [1, -4], [3, -3], [11, -2], [9, -1], [7, 0], [5, 1], [7, 2], [3, 3]]) px(g, c, x - (w >> 1), y + j, w, 1); px(g, on > .5 ? '#ffffff' : '#f0d080', x - 1, y - 2, 2, 3); }
/** The little trees along the square, each dressed by a different local group. */
const THEMES = [
  { leaf: 138, ball: ['#d8302a', '#f2c53d'], top: 'star', skirt: '#b8332e' }, { leaf: 138, ball: ['#f4efe4', '#c8d8f0'], top: 'angel', skirt: '#f4efe4' }, { leaf: 4, ball: ['#f2c53d', '#f4efe4'], top: 'helmet', skirt: '#3a3a42' },
  { leaf: 138, ball: ['#b87a48', '#f4efe4'], top: 'paw', skirt: '#7a4a28' }, { leaf: 205, ball: ['#f4efe4', '#5aa8e0'], top: 'star', skirt: '#4a6a9a' }, { leaf: 138, ball: ['#e87ab0', '#f2c53d', '#5aa8e0'], top: 'mitten', skirt: '#d86a7a' },
  { leaf: 138, ball: ['#d8302a', '#f4efe4', '#3a5aa0'], top: 'star', skirt: '#3a5aa0' }, { leaf: 138, ball: ['#e89a3a', '#d8b04a'], top: 'mug', skirt: '#8a5a36' }, { leaf: 235, ball: ['#d8d4d0', '#f2c53d'], top: 'note', skirt: '#2a2440' }, { leaf: 138, ball: ['#f4efe4', '#d8302a'], top: 'cane', skirt: '#f4efe4' },
];
export function smallTree(i) {
  const T = THEMES[i % THEMES.length], b = new P.Buf(36, 54), cols = P.hueRamp(6, { hue: T.leaf, sat: .4, light: T.leaf === 205 ? [.28, .72] : [.12, .46], shift: 36 });
  P.conifer(b, { x: 18, base: 49, h: 41, rx: 13, width: 2, bare: 5, cols, bark: BARK, seed: 30 + i }); const c = toCanvas(b), g = c.getContext('2d'), r = seeded(i + 3), pts = [];
  for (let y = 15; y < 44; y += 4) { const hw = (y - 8) / 41 * 11; for (let x = -hw; x <= hw; x += 4) { const X = Math.round(18 + x + r()), Y = Math.round(y + r() * 3 + Math.abs(x) * .3); if (!(b.get(X, Y) >>> 24)) continue; if (r() < .45) px(g, T.ball[r() * T.ball.length | 0], X, Y, 2, 2); else pts.push([X - 18, Y - 50, i % 3 ? WARM[r() * 3 | 0] : FESTIVE[r() * 6 | 0], r() * 3 | 0]); } }
  px(g, shade(T.skirt, -.3), 12, 45, 13, 6); px(g, T.skirt, 12, 45, 10, 6);
  const t = T.top; if (t === 'star') { px(g, '#ffe070', 17, 5, 3, 5); px(g, '#ffe070', 15, 7, 7, 1); px(g, '#ffe070', 16, 8, 5, 1); } else if (t === 'angel') { px(g, '#f8f4ea', 16, 6, 4, 4); px(g, '#eab98f', 17, 4, 2, 2); px(g, '#ffe070', 16, 2, 4, 1); px(g, '#fff', 13, 6, 3, 2); px(g, '#fff', 20, 6, 3, 2); } else if (t === 'helmet') { px(g, '#f2c53d', 15, 5, 6, 3); px(g, '#d8a02a', 13, 8, 10, 1); } else if (t === 'paw') { px(g, '#7a4a28', 16, 7, 4, 3); for (const k of [14, 17, 20]) px(g, '#7a4a28', k, 5, 2, 2); } else if (t === 'mitten') { px(g, '#d8372f', 16, 4, 4, 5); px(g, '#d8372f', 20, 6, 2, 2); px(g, '#f8f4ea', 16, 8, 4, 2); } else if (t === 'mug') { px(g, '#e0a030', 16, 4, 5, 6); px(g, '#fffaf0', 15, 3, 7, 2); px(g, '#f4efe4', 21, 6, 2, 3); } else if (t === 'note') { px(g, '#f2c53d', 19, 2, 1, 7); px(g, '#f2c53d', 16, 7, 4, 3); px(g, '#f2c53d', 19, 2, 3, 2); } else { px(g, '#f8f4ea', 17, 3, 2, 8); px(g, '#f8f4ea', 17, 2, 5, 2); px(g, '#d8302a', 17, 5, 2, 1); px(g, '#d8302a', 17, 8, 2, 1); }
  return { img: outline(c, .3), ax: 18, ay: 50, bulbs: new Bulbs(pts, { speed: .4, r: 5 }) };
}

// ---------- Street furniture ----------
export function lamp(wreathy = true) {
  const [c, g] = canvas(24, 62), b = '#2c3a38', l = '#47605a'; px(g, b, 11, 16, 2, 42); px(g, l, 11, 16, 1, 42); px(g, b, 9, 54, 6, 6); px(g, l, 9, 54, 2, 6); px(g, b, 8, 59, 8, 2); px(g, b, 10, 24, 4, 1); px(g, b, 10, 46, 4, 1);
  poly(g, '#f4ecd0', [[8, 6], [16, 6], [15, 16], [9, 16]]); px(g, '#fffbe8', 10, 7, 2, 8); px(g, b, 7, 5, 10, 1); px(g, b, 9, 3, 6, 2); px(g, b, 11, 1, 2, 2); px(g, b, 9, 16, 6, 1);
  if (!xmas() && day.id !== 'plain') { const [p, q, o] = day.trim; px(g, b, 13, 20, 8, 1); px(g, p, 14, 21, 7, 15); px(g, q, 14, 25, 7, 3); px(g, o, 14, 31, 7, 2); px(g, shade(p, -.3), 20, 21, 1, 15); wreathy = false; } else if (!xmas()) { ell(g, '#4a7a40', 12, 27, 4, 2); for (let i = 0; i < 5; i++) px(g, ['#e86a9a', '#f4e4ea', '#e0a82a'][i % 3], 8 + i * 2, 26 + i % 2, 1, 1); wreathy = false; }
  if (wreathy) { for (let a = 0; a < 14; a++) { const q = a / 14 * 6.283; px(g, a % 3 ? '#2f6b3c' : '#56a058', 11 + Math.cos(q) * 4.5, 28 + Math.sin(q) * 4.5, 2, 2); } px(g, '#d8302a', 9, 32, 6, 2); px(g, '#d8302a', 9, 34, 2, 4); px(g, '#d8302a', 13, 34, 2, 4); px(g, '#f2c53d', 8, 26); px(g, '#f2c53d', 15, 29); }
  return { img: outline(c), ax: 12, ay: 60, ly: -49 };
}
export function bench() { const [c, g] = canvas(40, 20), b = '#8a5a3a', l = '#a8744c'; for (const y of [3, 6]) { px(g, b, 3, y, 34, 2); px(g, l, 3, y, 34, 1); } px(g, l, 2, 10, 36, 2); px(g, b, 2, 12, 36, 1); for (const x of [4, 34]) { px(g, '#2c3a38', x, 2, 2, 16); } return { img: outline(c), ax: 20, ay: 17 }; }
export function table() { const [c, g] = canvas(20, 16); ell(g, '#d8d4cc', 10, 5, 7, 2); px(g, '#f4f0e8', 5, 4, 10, 1); px(g, '#3a3a44', 9, 7, 2, 6); px(g, '#3a3a44', 6, 13, 8, 1); px(g, '#f4efe4', 5, 3, 3, 2); px(g, '#c83a30', 12, 1, 2, 3); px(g, '#ffd870', 12, 0, 1, 1); return { img: outline(c), ax: 10, ay: 14 }; }
export function chair() { const [c, g] = canvas(12, 18); px(g, '#3a5a50', 2, 2, 2, 14); px(g, '#4c7466', 2, 9, 7, 2); px(g, '#3a5a50', 8, 10, 1, 6); return { img: outline(c), ax: 5, ay: 16 }; }
export function cart(kind) {
  const [c, g] = canvas(58, 56), cols = { cocoa: xmas() || cold() ? ['#b8332e', '#f8f0e0'] : ['#e0a82a', '#fffbe8'], pecan: ['#2f6b4a', '#f8e8c0'], balloon: ['#3a6ab0', '#f8f0e0'] }[kind];
  for (const x of [8, 48]) px(g, '#d8c8a8', x, 12, 2, 30); px(g, shade(cols[0], -.25), 5, 32, 48, 16); px(g, cols[0], 5, 32, 40, 16); px(g, '#e8d8b8', 3, 29, 52, 3); px(g, '#c8b48c', 3, 32, 52, 1);
  for (let i = 0; i < 52; i++) { const col = (i / 6 | 0) % 2 ? cols[1] : cols[0]; px(g, col, 3 + i, 6 + (Math.abs(i - 26) > 22 ? 1 : 0), 1, 8); if (i % 6 < 5) px(g, shade(col, -.12), 3 + i, 14, 1, 2); }
  text(g, { cocoa: cold() ? 'HOT COCOA' : 'LEMONADE', pecan: 'PECANS', balloon: 'BALLOONS' }[kind], 29, 37, cols[1], 1, true);
  for (const x of [14, 44]) { ell(g, '#2a2024', x, 48, 5, 5); ell(g, '#c8a050', x, 48, 4, 4); ell(g, '#2a2024', x, 48, 1, 1); px(g, '#2a2024', x, 44, 1, 9); px(g, '#2a2024', x - 4, 48, 9, 1); }
  if (kind === 'cocoa') { px(g, '#b87a40', 12, 19, 10, 10); px(g, '#d89a58', 13, 19, 3, 10); px(g, '#b87a40', 14, 17, 6, 2); px(g, '#2a2024', 21, 26, 3, 1); for (let i = 0; i < 3; i++) { px(g, '#f8f4ea', 34 + i * 5, 25, 3, 4); } } else { px(g, '#8a8890', 12, 21, 14, 8); ell(g, '#7a4a28', 19, 21, 6, 2); for (let i = 0; i < 3; i++) poly(g, '#f8f0e0', [[34 + i * 5, 23], [38 + i * 5, 23], [37 + i * 5, 29], [35 + i * 5, 29]]); for (let i = 0; i < 3; i++) px(g, '#7a4a28', 35 + i * 5, 22, 2, 1); }
  return { img: outline(c), ax: 29, ay: 53, bulbs: new Bulbs(swag(-26, -38, 26, -38, 2, 4, xmas() ? FESTIVE : WARM), { speed: .5, r: 5 }) };
}
export function stage() { // the carolers' risers
  const [c, g] = canvas(116, 80); px(g, '#6a4632', 6, 64, 104, 12); px(g, '#8a6044', 6, 62, 104, 4); for (let x = 12; x < 110; x += 12) px(g, '#5a3a2a', x, 66, 1, 10); px(g, '#8a6044', 20, 52, 76, 4); px(g, '#6a4632', 20, 56, 76, 6);
  for (const x of [8, 106]) px(g, '#e8dcc8', x, 12, 3, 50); for (let i = 0; i < 100; i++) { const y = 12 - Math.sin(i / 99 * Math.PI) * 9; px(g, xmas() ? '#2f6b3c' : day.trim[(i >> 3) % 3], 8 + i, y, 2, 3); if (xmas()) px(g, '#417f4a', 8 + i, y, 1, 1); } const bow = xmas() ? '#d8302a' : day.trim[0]; px(g, bow, 53, 1, 4, 3); px(g, bow, 60, 1, 4, 3); px(g, shade(bow, -.25), 57, 1, 3, 4);
  for (const x of [2, 108]) { px(g, '#1c1a24', x - 1, 40, 8, 22); ell(g, '#4a4856', x + 2, 46, 2, 2); ell(g, '#4a4856', x + 2, 55, 3, 3); }
  const p = []; for (let i = 0; i < 100; i += 3) p.push([i - 49, Math.round(12 - Math.sin(i / 99 * Math.PI) * 9) - 73, WARM[i % 3], (i / 3 | 0) % 3]); for (let y = 16; y < 60; y += 4) p.push([-49, y - 75, WARM[0], y % 3], [50, y - 75, WARM[1], y % 3]);
  return { img: outline(c), ax: 58, ay: 75, bulbs: new Bulbs(p, { speed: .3, r: 6 }) };
}
export function mailbox() { if (!xmas()) { const [c, g] = canvas(20, 30), b = '#2a4a8a'; px(g, b, 4, 9, 12, 16); ell(g, b, 9, 9, 5, 4); px(g, '#4a6ab0', 5, 9, 2, 15); px(g, '#16264a', 6, 12, 8, 2); px(g, '#e8ecf4', 7, 17, 6, 3); px(g, '#16264a', 5, 25, 3, 3); px(g, '#16264a', 12, 25, 3, 3); return { img: outline(c), ax: 10, ay: 28 }; } const [c, g] = canvas(20, 30); px(g, '#c8302a', 4, 8, 12, 17); ell(g, '#c8302a', 9, 8, 5, 4); px(g, '#e0524a', 5, 8, 2, 16); px(g, '#2a1418', 6, 11, 8, 2); px(g, '#f8f4ea', 5, 4, 10, 2); text(g, 'N.P.', 10, 16, '#f8f4ea', 1, true); px(g, '#5a2420', 5, 25, 3, 3); px(g, '#5a2420', 12, 25, 3, 3); return { img: outline(c), ax: 10, ay: 28 }; }

// ---------- Animals ----------
const DOGS = { gold: ['#d8a050', '#f0cc88'], brown: ['#7a4a2c', '#a87048'], black: ['#2c2830', '#54505c'], white: ['#ece4d4', '#ffffff'], spot: ['#f0e8dc', '#8a5a36'] };
const dogs = new Map();
export function dog(g, x, y, kind, dir, run, t, o = {}) {
  const f = run ? Math.floor(t * (run > 1 ? 11 : 6)) % 4 : o.sit ? 'sit' : Math.floor(t * 5) % 2 ? 's1' : 's0', k = kind + f + (run > 1) + (o.antler ? 'a' : ''); let c = dogs.get(k);
  if (!c) {
    let h;[c, h] = canvas(26, 22); const [a, b] = DOGS[kind], d = shade(a, -.2), B = 19;
    if (f === 'sit') { px(h, a, 8, B - 8, 5, 8); px(h, a, 6, B - 4, 6, 4); px(h, b, 11, B - 7, 2, 6); px(h, d, 4, B - 2, 3, 1); px(h, a, 9, B - 13, 6, 6); px(h, b, 13, B - 10, 4, 3); px(h, '#1c1420', 16, B - 10); px(h, '#1c1420', 13, B - 12); px(h, d, 8, B - 12, 2, 5); }
    else { const L = typeof f === 'number' ? (run > 1 ? [[-3, -2, 3, 4], [-1, 0, 0, 1], [3, 2, -3, -2], [1, 0, 1, 0]] : [[-2, 1, -1, 2], [0, 0, 0, 0], [2, -1, 1, -2], [0, 0, 0, 0]])[f] : [0, 0, 0, 0], up = run > 1 && f % 2 ? 1 : 0; [[6, d], [8, a], [14, d], [16, a]].forEach(([lx, c2], i) => line(h, c2, lx, B - 5 - up, lx + L[i], B - 1, 1)); [[7, a], [15, a]].forEach(([lx]) => px(h, a, lx, B - 5 - up, 2, 3)); px(h, a, 5, B - 9 - up, 13, 5); px(h, b, 8, B - 5 - up, 8, 1); if (kind === 'spot') { px(h, b, 8, B - 9 - up, 4, 3); } px(h, a, 16, B - 13 - up, 6, 5); px(h, b, 20, B - 11 - up, 4, 3); px(h, '#1c1420', 23, B - 11 - up); px(h, '#1c1420', 19, B - 12 - up); px(h, d, 16, B - 13 - up, 2, 5); const w = f === 's1' || f === 1 || f === 3; line(h, a, 4, B - 9 - up, w ? 1 : 2, B - 12 - up - (w ? 0 : 1)); }
    px(h, '#d8302a', f === 'sit' ? 10 : 16, f === 'sit' ? B - 7 : B - 8, 4, 1); if (o.antler) { px(h, '#8a5a36', 16, B - 17, 1, 4); px(h, '#8a5a36', 19, B - 17, 1, 4); px(h, '#8a5a36', 15, B - 17, 1, 2); px(h, '#8a5a36', 20, B - 17, 1, 2); } outline(c); dogs.set(k, c);
  }
  blit(g, c, x, y, 12, 20, dir);
}
export function blit(g, c, x, y, ax, ay, dir = 1) { x = Math.round(x); y = Math.round(y); if (dir < 0) { g.save(); g.translate(x, y); g.scale(-1, 1); g.drawImage(c, -ax, -ay); g.restore(); } else g.drawImage(c, x - ax, y - ay); }

// The walk: left hind, left front, right hind, right front, each foot down for about 60% of the stride.
const horses = new Map();
export function horse(g, x, y, dir, phase, coat = '#8a5a3c', view = 'side') {
  const f = phase === null ? 'st' : Math.floor(((phase % 1) + 1) % 1 * 12), k = coat + f + view; let c = horses.get(k);
  if (!c) {
    let h; const d = shade(coat, -.25), l = shade(coat, .16), mane = shade(coat, -.6);
    if (view === 'side') {
      [c, h] = canvas(62, 48); const B = 44, foot = off => { if (f === 'st') return [0, 0]; const p = (f / 12 + off) % 1; return p < .6 ? [4.5 - p / .6 * 9, 0] : [-4.5 + (p - .6) / .4 * 9, Math.sin((p - .6) / .4 * Math.PI) * 4]; };
      const leg = (hx, hy, off, hind, col, sock) => { const [fx, up] = foot(off), X = hx + fx, Y = B - 1 - up, kx = (hx + X) / 2 + (hind ? -1.6 : up ? 2.2 : .4), ky = (hy + Y) / 2 + (hind ? 0 : 1); line(h, col, hx, hy, kx, ky, 3); line(h, col, kx + .5, ky, X, Y - 3, 2); px(h, sock, X, Y - 3, 2, 2); px(h, '#2a2024', X, Y - 1, 3, 2); };
      leg(15, B - 17, .5, true, d, '#d8d0c4'); leg(36, B - 17, .75, false, d, '#d8d0c4');
      ell(h, coat, 25, B - 21, 13, 6); ell(h, coat, 15, B - 21, 6, 7); ell(h, coat, 36, B - 21, 6, 7); ell(h, l, 24, B - 25, 12, 1); px(h, d, 16, B - 16, 18, 1);
      const nod = f === 'st' ? 0 : Math.round(Math.sin(f / 12 * 12.56) * .8); poly(h, coat, [[33, B - 25], [42, B - 37 + nod], [47, B - 34 + nod], [42, B - 18]]); poly(h, coat, [[41, B - 39 + nod], [46, B - 38 + nod], [53, B - 30 + nod], [50, B - 27 + nod], [43, B - 32 + nod]]); px(h, coat, 42, B - 41 + nod, 2, 3); px(h, '#1c1420', 46, B - 36 + nod); px(h, d, 51, B - 29 + nod, 2, 2); px(h, '#f4efe4', 47, B - 35 + nod, 1, 3);
      line(h, mane, 40, B - 38 + nod, 33, B - 27, 3); line(h, mane, 9, B - 24, 6, B - 12, 2); px(h, mane, 6, B - 14, 3, 4);
      leg(13, B - 17, 0, true, coat, '#f4efe4'); leg(38, B - 17, .25, false, coat, '#f4efe4');
      px(h, '#2a2024', 37, B - 28, 2, 12); px(h, '#2a2024', 14, B - 23, 24, 1); line(h, '#2a2024', 45, B - 32 + nod, 50, B - 33 + nod); px(h, '#d8302a', 37, B - 29, 3, 2); px(h, '#f2c53d', 37, B - 24, 1, 1); px(h, '#f2c53d', 37, B - 20, 1, 1); px(h, '#d8302a', 41, B - 43 + nod, 2, 3);
    } else {
      [c, h] = canvas(62, 48); const B = 44, s = f === 'st' ? 0 : f < 6 ? 1 : 0, s2 = f === 'st' ? 0 : 1 - s, m = 26; for (const [lx, u] of [[m - 6, s], [m + 3, s2]]) { px(h, d, lx, B - 16, 3, 13 - u); px(h, '#f4efe4', lx, B - 4 - u, 3, 2); px(h, '#2a2024', lx - 1, B - 2 - u, 4, 2); } ell(h, coat, m - 1, B - 21, 7, 8); px(h, l, m - 5, B - 25, 2, 8);
      if (view === 'front') { px(h, coat, m - 4, B - 36, 7, 12); px(h, coat, m - 4, B - 40, 7, 13); px(h, coat, m - 4, B - 43, 2, 4); px(h, coat, m + 1, B - 43, 2, 4); px(h, '#f4efe4', m - 1, B - 38, 1, 8); px(h, d, m - 4, B - 30, 7, 3); px(h, '#1c1420', m - 4, B - 36, 1, 2); px(h, '#1c1420', m + 2, B - 36, 1, 2); px(h, mane, m - 2, B - 42, 3, 4); px(h, '#d8302a', m - 6, B - 24, 11, 2); } else { px(h, mane, m - 2, B - 24, 3, 15); px(h, coat, m - 3, B - 38, 5, 10); px(h, mane, m - 2, B - 38, 3, 10); }
    }
    outline(c); horses.set(k, c);
  }
  if (view === 'side') blit(g, c, x, y, 26, 44, dir); else blit(g, c, x, y, 25, 44, 1);
}
export function pigeon(g, x, y, dir, t, fly) { const c = '#8a90a4', d = '#5a6074'; if (fly) { const u = Math.floor(t * 12) % 2; px(g, c, x - 2, y, 5, 2); px(g, d, x - 2, y + (u ? -3 : 1), 4, 3); px(g, '#4a7a6a', x + dir * 3, y - 1, 2, 2); } else { const pk = Math.floor(t * 1.7) % 5 === 0; px(g, c, x - 2, y - 4, 5, 3); px(g, d, x - dir * 3, y - 3, 3, 1); px(g, '#4a7a6a', x + dir * 2, y - (pk ? 3 : 6), 2, 3); px(g, '#e8a060', x + dir * 4, y - (pk ? 1 : 5)); px(g, '#c86a5a', x - 1, y - 1); px(g, '#c86a5a', x + 1, y - 1); } }
export function squirrel(g, x, y, dir, t, run) { const c = '#8a6a50', u = run && Math.floor(t * 10) % 2; px(g, c, x - 3, y - 4 - u, 6, 3); px(g, '#a88a6c', x - dir * 5 - 1, y - 8 - u, 3, 7); px(g, c, x + dir * 3 - 1, y - 6 - u, 3, 3); px(g, '#1c1420', x + dir * 4, y - 5 - u); px(g, c, x - 3, y - 1, 1, 1); px(g, c, x + 2, y - 1, 1, 1); }
export function duck(g, x, y, dir, t, baby) { const b = Math.floor(t * 6) % 2; if (baby) { px(g, '#f2d060', x - 2, y - 4 - b, 4, 3); px(g, '#f2d060', x + dir * 2 - 1, y - 6 - b, 2, 2); px(g, '#e08030', x + dir * 3, y - 5 - b); px(g, '#e08030', x - 1 + b, y - 1); } else { px(g, '#8a6a4c', x - 4, y - 6, 8, 4); px(g, '#a88860', x - 3, y - 6, 5, 1); px(g, '#7a5a40', x + dir * 4 - 1, y - 10, 3, 5); px(g, '#e0a030', x + dir * 6, y - 8, 2, 1); px(g, '#e08030', x - 1 + b, y - 2, 1, 2); px(g, '#e08030', x + 1 - b, y - 2, 1, 2); } }
export function cat(g, x, y, dir, t, sit) { const c = '#e0904a', d = '#b86a30'; if (sit) { px(g, c, x - 2, y - 7, 5, 7); px(g, c, x - 2, y - 11, 5, 4); px(g, c, x - 2, y - 12); px(g, c, x + 2, y - 12); px(g, '#1c1420', x - 1, y - 9); px(g, '#1c1420', x + 1, y - 9); px(g, d, x + 3, y - 2 - (Math.floor(t * 2) % 2), 3, 1); } else { const u = Math.floor(t * 5) % 2; px(g, c, x - 5, y - 6, 10, 4); px(g, d, x - 2, y - 6, 1, 3); px(g, d, x + 1, y - 6, 1, 3); px(g, c, x + dir * 5 - 2, y - 9, 4, 4); px(g, c, x + dir * 5 - 2, y - 10); px(g, c, x + dir * 5 + 1, y - 10); for (const [l, k] of [[-4, u], [-2, 1 - u], [2, u], [4, 1 - u]]) px(g, d, x + l, y - 2, 1, 2 - k * 0); line(g, c, x - dir * 6, y - 6, x - dir * 8, y - 11); } }

// ---------- Cars (drawn facing right) ----------
const wheel = (g, x, y, r = 4, hub = '#c8ccd4') => { ell(g, '#1e1a24', x, y, r, r); ell(g, '#3a3642', x, y, r - 1, r - 1); ell(g, hub, x, y, Math.max(1, r - 2), Math.max(1, r - 2)); px(g, '#6a6a74', x, y); };
const CARS = {
  sedan: { w: 56, r: 4, wh: [12, 43], body: [[2, 12], [4, 9], [13, 8], [19, 2], [35, 2], [42, 8], [52, 9], [54, 12], [54, 17], [2, 17]], glass: [[[16, 8], [20, 3], [26, 3], [26, 8]], [[28, 8], [28, 3], [34, 3], [39, 8]]] },
  suv: { w: 56, r: 5, wh: [12, 43], body: [[2, 8], [4, 2], [38, 0], [44, 7], [53, 9], [54, 17], [2, 17]], glass: [[[6, 8], [8, 3], [16, 2], [16, 8]], [[18, 8], [18, 2], [27, 2], [27, 8]], [[29, 8], [29, 2], [37, 2], [41, 8]]] },
  pickup: { w: 62, r: 5, wh: [12, 48], body: [[2, 8], [27, 8], [28, 1], [41, 1], [47, 8], [58, 9], [60, 12], [60, 17], [2, 17]], glass: [[[30, 8], [30, 3], [40, 3], [44, 8]]] },
  chevy: { w: 64, r: 4, wh: [13, 49], body: [[1, 5], [8, 8], [17, 8], [23, 2], [38, 2], [43, 8], [58, 8], [62, 10], [62, 16], [2, 16]], glass: [[[20, 8], [24, 3], [30, 3], [30, 8]], [[32, 8], [32, 3], [37, 3], [41, 8]]], fin: 1 },
  rod: { w: 56, r: 6, wh: [11, 46], body: [[3, 9], [6, 2], [8, 0], [27, 0], [30, 8], [44, 8], [45, 15], [6, 15]], glass: [[[10, 7], [11, 2], [17, 2], [17, 7]], [[19, 7], [19, 2], [26, 2], [28, 7]]], rod: 1 },
  bug: { w: 48, r: 4, wh: [11, 36], body: [[2, 13], [4, 8], [10, 6], [15, 1], [27, 1], [33, 6], [41, 8], [45, 13], [45, 16], [2, 16]], glass: [[[13, 7], [17, 2], [21, 2], [21, 7]], [[23, 7], [23, 2], [27, 2], [31, 7]]] },
};
const cars = new Map();
export function carSprite(kind, col, o = {}) {
  const key = kind + col + JSON.stringify(o); let s = cars.get(key); if (s) return s; const K = CARS[kind], [c, g] = canvas(K.w + 14, 46), ox = 5, oy = 22, m = p => p.map(([x, y]) => [x + ox, y + oy]);
  poly(g, col, m(K.body)); g.globalCompositeOperation = 'source-atop'; px(g, shade(col, -.25), 0, oy + 13, 99, 9); px(g, shade(col, .28), 0, oy + 9, 99, 1); px(g, shade(col, .2), 0, oy + (K.rod ? 0 : 2), 99, 1); g.globalCompositeOperation = 'source-over';
  for (const p of K.glass) { poly(g, '#7aa0b8', m(p)); } for (const p of K.glass) px(g, '#b8dcec', p[1][0] + ox + 1, p[1][1] + oy + 1, 2, 2);
  const dr = o.driver ?? '#eab98f'; const gp = K.glass[K.glass.length - 1]; px(g, dr, gp[1][0] + ox + 3, gp[1][1] + oy + 1, 4, 4); px(g, '#2a1c1a', gp[1][0] + ox + 3, gp[1][1] + oy, 4, 1);
  if (K.rod) { for (let i = 0; i < 4; i++) poly(g, i % 2 ? '#ffb030' : '#ff7a20', m([[44 - i, 9 + i], [44 - i, 12 + i * .5], [22 + i * 4, 13 - i]])); px(g, '#d8dce4', ox + 33, oy + 4, 8, 4); px(g, '#8a8e9a', ox + 34, oy + 2, 2, 2); px(g, '#8a8e9a', ox + 38, oy + 2, 2, 2); line(g, '#d8dce4', ox + 38, oy + 13, ox + 14, oy + 15); px(g, '#d8dce4', ox + 44, oy + 8, 2, 7); }
  if (K.fin) { px(g, '#f4efe4', ox + 2, oy + 9, 46, 2); px(g, '#e8ecf0', ox + 60, oy + 13, 4, 3); px(g, '#e8ecf0', ox, oy + 14, 3, 2); }
  if (kind === 'pickup') px(g, shade(col, -.45), ox + 4, oy + 8, 22, 1);
  for (const wx of K.wh) wheel(g, wx + ox, oy + 17, kind === 'rod' ? (wx < 20 ? 6 : 4) : K.r, K.fin ? '#f4efe4' : undefined);
  px(g, '#fff4c0', K.w + ox - 5, oy + 10, 3, 3); px(g, '#e03028', ox + 2, oy + 11, 2, 3);
  if (o.tree) { poly(g, '#2c5a3a', m([[8, -1], [10, -6], [30, -5], [46, -2], [30, 0], [10, 1]])); for (let i = 0; i < 12; i++) px(g, i % 2 ? '#4a8050' : '#224a30', ox + 10 + i * 2.6, oy - 4 + i % 3, 2, 1); }
  if (o.bed) { gift(g, ox + 5, oy + 3, '#d8372f', '#f8f4ea'); gift(g, ox + 14, oy + 2, '#3f8a5a', '#f2c53d'); }
  if (o.wreath && xmas()) { for (let a = 0; a < 10; a++) px(g, '#2f6b3c', ox + K.w - 3 + Math.cos(a) * 2, oy + 11 + Math.sin(a) * 3); px(g, '#d8302a', ox + K.w - 4, oy + 14, 2, 2); }
  s = { img: outline(c, .28), ax: (K.w >> 1) + ox, ay: oy + 22, w: K.w, K }; cars.set(key, s); return s;
}
export function drawCar(g, c) { const s = carSprite(c.kind, c.col, c.o); blit(g, s.img, c.x, c.y, s.ax, s.ay, c.dir); }

// ---------- The carriage ----------
const spin = (g, x, y, r, a, c = '#e8c060') => { for (let i = 0; i < 24; i++) { const q = i / 24 * 6.283; px(g, '#3a2024', x + Math.cos(q) * r, y + Math.sin(q) * r, 2, 2); px(g, c, x + Math.cos(q) * (r - 1), y + Math.sin(q) * (r - 1)); } for (let i = 0; i < 4; i++) { const q = a + i * Math.PI / 4; line(g, c, x - Math.cos(q) * (r - 1), y - Math.sin(q) * (r - 1), x + Math.cos(q) * (r - 1), y + Math.sin(q) * (r - 1)); } px(g, '#3a2024', x - 1, y - 1, 3, 3); };
export function carriage(g, v, t) {
  const { x, y, dir, view } = v, M = '#7a1e2c', M2 = '#9c2c3a', N = '#541420';
  if (view === 'side') {
    horse(g, x + dir * 46, y, dir, v.moving ? v.roll / 18 : null, '#a89484'); g.save(); g.translate(Math.round(x), Math.round(y)); if (dir < 0) g.scale(-1, 1);
    line(g, '#3a2024', 16, -14, 58, -20); const a = v.roll / 8;
    spin(g, 18, -7, 6, a * 1.4); if (v.riders[0]) person(g, v.riders[0], -12, -14, { view: 'side', legs: 'sit', arms: v.wave ? 'wave' + (Math.floor(t * 4) % 2) : 'down' }); if (v.riders[1]) person(g, v.riders[1], -3, -14, { view: 'side', legs: 'sit', arms: 'hug' });
    poly(g, N, [[-28, -24], [-24, -24], [-19, -13], [8, -13], [12, -20], [16, -20], [12, -8], [-18, -7]]); poly(g, M, [[-27, -23], [-24, -23], [-18, -14], [8, -14], [13, -19], [12, -10], [-18, -9]]); px(g, M2, -17, -14, 24, 1); px(g, '#e8c060', -17, -11, 26, 1);
    poly(g, '#2a2030', [[-32, -38], [-22, -44], [-6, -42], [-16, -36], [-24, -22], [-28, -23]]); poly(g, '#3e3246', [[-31, -37], [-22, -43], [-10, -41], [-20, -37]]); px(g, N, 14, -24, 9, 12); person(g, v.driver, 18, -20, { view: 'side', legs: 'sit', arms: 'hold' }); line(g, '#2a2024', 25, -27, 58, -28);
    spin(g, -15, -8, 8, a); for (let i = 0; i < 28; i += 3) px(g, i % 2 ? '#2f6b3c' : '#4a9050', -17 + i, -14 + (i % 6 ? 1 : 0), 3, 2); px(g, '#d8302a', -4, -14, 4, 3); px(g, '#f4e4a0', 11, -27, 3, 5); px(g, '#3a2024', 11, -28, 3, 1); g.restore();
  } else {
    const back = view === 'back'; if (back) horse(g, x, y - 24, 1, v.moving ? v.roll / 18 : null, '#a89484', 'back');
    g.save(); g.translate(Math.round(x), Math.round(y)); for (const k of [-14, 12]) { px(g, '#3a2024', k, -15, 3, 15); px(g, '#e8c060', k + 1, -13, 1, 11); } if (back) { person(g, v.driver, 0, -22, { view: 'back', legs: 'sit' }); }
    if (!back) person(g, v.driver, 0, -16, { view: 'front', legs: 'sit', arms: 'hold' });
    px(g, N, -11, -20, 23, 14); px(g, M, -10, -19, 21, 12); px(g, '#e8c060', -10, -10, 21, 1);
    if (back) { px(g, '#2a2030', -12, -38, 25, 20); px(g, '#3e3246', -10, -37, 21, 3); for (let i = 0; i < 20; i += 2) px(g, i % 4 ? '#2f6b3c' : '#4a9050', -10 + i, -19 + (i % 3), 2, 2); px(g, '#d8302a', -1, -19, 4, 4); } g.restore(); if (!back) horse(g, x, y + 14, 1, v.moving ? v.roll / 18 : null, '#a89484', 'front');
  }
}
