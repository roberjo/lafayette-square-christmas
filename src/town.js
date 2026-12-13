// The ground and the buildings: painted once when the page opens.
import { canvas, px, ell, line, poly, text, textW, shade, mix, seeded, hex } from './util.js';
import { W, H } from './clock.js';
import { Bulbs, swag, WARM } from './lights.js';
import { day, xmas, hot, cold } from './year.js';

export const BASE = 300, SIDE = 455, FX = 960, FY = 418;
let rnd = seeded(1828); // the year LaGrange was founded
const fresh0 = n => { rnd = seeded(1828 + n); };
const FESTIVE = ['#ff4a3c', '#ffd24a', '#4ae07a', '#5aa8ff', '#ff8a3c', '#f07ae0'];

// ---------- Walls ----------
function wall(g, c, x, y, w, h, kind = 'brick') {
  px(g, c, x, y, w, h);
  if (kind === 'brick') {
    const a = shade(c, -.12), b = shade(c, .08), m = shade(c, -.2);
    for (let j = 0; j < h; j += 3) { px(g, shade(c, -.06), x, y + j, w, 1); for (let i = (j / 3 % 2) * 3; i < w - 2; i += 6) { const r = rnd(); if (r < .28) px(g, r < .12 ? b : a, x + i, y + j + 1, 5, 2); else if (r > .96) px(g, m, x + i, y + j + 1, 5, 2); } }
  } else if (kind === 'stone') {
    for (let j = 0; j < h; j += 8) { px(g, shade(c, -.1), x, y + j, w, 1); for (let i = (j / 8 % 2) * 8; i < w; i += 16) px(g, shade(c, -.1), x + i, y + j, 1, Math.min(8, h - j)); }
  } else if (kind === 'board') for (let j = 0; j < h; j += 3) px(g, shade(c, -.1), x, y + j, w, 1);
  px(g, shade(c, .12), x, y, 1, h); px(g, shade(c, -.28), x + w - 2, y, 2, h);
}
const GLASS = '#5a7890', GLASS2 = '#86a8bc';
function wreath(g, x, y, r = 3) { if (!xmas()) return; for (let a = 0; a < 12; a++) { const q = a / 12 * 6.283; px(g, a % 3 ? '#2f6b3c' : '#4a9050', x + Math.cos(q) * r, y + Math.sin(q) * r, 2, 2); } px(g, '#d8302a', x - 1, y + r, 3, 2); px(g, '#d8302a', x - 1, y + r + 2, 1, 2); px(g, '#d8302a', x + 1, y + r + 2, 1, 2); }
/** A sash window. Records where the glass is so it can glow at night. */
function win(g, wins, x, y, w, h, trim, o = {}) {
  px(g, shade(trim, -.35), x - 2, y - 1, w + 4, h + 3); px(g, trim, x - 1, y - 1, w + 2, h + 2);
  if (o.arch) { ell(g, trim, x + w / 2 - .5, y, w / 2 + 1, w / 2); ell(g, GLASS, x + w / 2 - .5, y, w / 2 - 1, w / 2 - 1); }
  px(g, GLASS, x, y, w, h); for (let i = 0; i < w; i++) if (i < 3) px(g, GLASS2, x + w - 2 - i, y + 1 + i * 2, 1, 3);
  px(g, trim, x, y + (h >> 1), w, 1); if (w > 6) px(g, trim, x + (w >> 1), y, 1, h);
  px(g, shade(trim, .1), x - 3, y + h + 1, w + 6, 2); px(g, shade(trim, -.3), x - 3, y + h + 3, w + 6, 1);
  if (o.curtain) { px(g, o.curtain, x, y, 2, h); px(g, o.curtain, x + w - 2, y, 2, h); }
  if (o.wreath) wreath(g, x + (w >> 1) - 1, y + 4, 2);
  wins.push([x, y, w, h, o.group ?? (rnd() < .5 ? 'homeA' : rnd() < .6 ? 'homeB' : 'none')]);
}
// What's in each shop window
const GOODS = {
  coffee: (g, x, y, w) => { for (let i = 4; i < w - 4; i += 7) { px(g, '#f4efe4', x + i, y - 4, 4, 4); px(g, '#8a5a3c', x + i, y - 4, 4, 1); } px(g, '#8a8890', x + w - 11, y - 9, 8, 9); px(g, '#d8d4d0', x + w - 10, y - 8, 6, 3); },
  toys: (g, x, y, w) => { ell(g, '#b87a48', x + 6, y - 4, 3, 3); ell(g, '#b87a48', x + 6, y - 8, 2, 2); px(g, '#1c1420', x + 5, y - 9); px(g, '#1c1420', x + 7, y - 9); px(g, '#d8372f', x + 12, y - 5, 8, 4); px(g, '#2a2024', x + 13, y - 1, 2, 1); px(g, '#2a2024', x + 17, y - 1, 2, 1); px(g, '#f2c53d', x + 17, y - 7, 2, 2); if (w > 28) { for (let i = 0; i < 3; i++) px(g, FESTIVE[i], x + 24, y - 4 - i * 4, 4, 4); } },
  ice: (g, x, y, w) => { for (let i = 4; i < w - 3; i += 8) { px(g, '#d8a050', x + i, y - 4, 2, 4); ell(g, ['#f8c8d4', '#fff4dc', '#a8e0c0', '#8a5a3c'][(i >> 3) % 4], x + i, y - 6, 2, 2); } },
  books: (g, x, y, w) => { for (let s = 0; s < 2; s++) { for (let i = 2; i < w - 4; i += 3) { const h = 5 + (i * 7 + s * 3) % 3; px(g, ['#a8342f', '#3f7d5a', '#4a6fa8', '#c98a2a', '#7a4a9a'][(i + s) % 5], x + i, y - h - s * 10, 2, h); } px(g, '#7a5236', x + 1, y - s * 10, w - 2, 1); } },
  cakes: (g, x, y, w) => { for (let i = 3; i < w - 8; i += 12) { px(g, '#f4efe4', x + i, y - 5, 9, 5); px(g, '#f8c8d4', x + i, y - 6, 9, 2); px(g, '#d8302a', x + i + 4, y - 8, 2, 2); px(g, '#d8d4d0', x + i - 1, y, 11, 1); } },
  antiques: (g, x, y, w) => { px(g, '#7a4a28', x + 4, y - 14, 7, 14); ell(g, '#f4e8c8', x + 7, y - 10, 2, 2); px(g, '#e8b83a', x + 7, y - 5, 1, 3); px(g, '#8a5a36', x + 15, y - 6, 8, 2); px(g, '#8a5a36', x + 15, y - 4, 1, 4); px(g, '#8a5a36', x + 22, y - 4, 1, 4); ell(g, '#4a7ac0', x + 18, y - 9, 2, 2); },
  clothes: (g, x, y, w) => { for (let i = 5; i < w - 5; i += 12) { const c = ['#b8332e', '#2f6b4a', '#e8dcc4', '#39406a'][(i / 12 | 0) % 4]; ell(g, '#e8d8c4', x + i + 2, y - 15, 1, 1); px(g, c, x + i, y - 13, 5, 7); poly(g, c, [[x + i, y - 7], [x + i + 5, y - 7], [x + i + 7, y - 1], [x + i - 2, y - 1]]); } },
  diner: (g, x, y, w) => { for (let i = 6; i < w - 6; i += 15) { px(g, '#f4efe4', x + i - 3, y - 6, 9, 2); px(g, '#f2c53d', x + i + 1, y - 9, 1, 3); for (const k of [-5, 8]) { px(g, k < 0 ? '#b8332e' : '#39406a', x + i + k, y - 8, 4, 6); px(g, k < 0 ? '#eab98f' : '#7d4c30', x + i + k, y - 12, 4, 4); px(g, '#2a1c1a', x + i + k, y - 13, 4, 2); } } },
  beer: (g, x, y, w) => { px(g, '#c88a3a', x + 3, y - 18, 12, 17); px(g, '#e8b860', x + 5, y - 17, 3, 15); px(g, '#d8d4d0', x + 18, y - 18, 10, 17); px(g, '#f4f4f0', x + 20, y - 17, 2, 15); if (w > 40) GOODS.diner(g, x + 30, y, w - 30); },
  barber: (g, x, y, w) => { px(g, '#b8332e', x + 6, y - 9, 8, 5); px(g, '#b8332e', x + 12, y - 14, 3, 8); px(g, '#d8d4d0', x + 9, y - 4, 2, 4); },
};
const strung = () => day.id === 'plain' || day.id === 'prom' || day.id === 'strings' ? WARM : day.led[1];
/** A storefront with living quarters above: most of downtown. */
function shop(g, out, x, base, w, h, o) {
  const y = base - h, wins = out.wins, trim = o.trim;
  wall(g, o.wall, x, y, w, h, o.kind);
  // cornice
  px(g, trim, x - 1, y, w + 2, 5); px(g, shade(trim, -.25), x - 1, y + 5, w + 2, 1); px(g, shade(trim, .2), x - 1, y, w + 2, 1);
  for (let i = 2; i < w - 2; i += 5) px(g, shade(trim, -.2), x + i, y + 6, 3, 2);
  if (o.peak) { poly(g, trim, [[x + w / 2 - 16, y], [x + w / 2 - 9, y - 8], [x + w / 2 + 9, y - 8], [x + w / 2 + 16, y]]); text(g, o.peak, x + (w >> 1) + 1, y - 6, shade(trim, -.5), 1, true); }
  const floors = o.floors ?? 1, shopH = 37, fh = (h - shopH - 12) / floors, n = o.cols ?? Math.floor(w / 22);
  for (let f = 0; f < floors; f++) for (let i = 0; i < n; i++) {
    const wx = Math.round(x + (i + .5) * w / n - 5), wy = Math.round(y + 14 + f * fh);
    win(g, wins, wx, wy, 10, Math.round(Math.min(19, fh - 10)), trim, { arch: o.arch, curtain: rnd() < .5 ? '#e8dcc4' : null, wreath: o.wreaths && (i + f) % 2 === 0 });
  }
  // shopfront
  const sy = base - shopH; px(g, shade(o.front, -.3), x + 2, sy + 10, w - 4, shopH - 10); px(g, o.front, x + 3, sy + 11, w - 6, shopH - 11);
  const dw = 12, dx = o.door === 'left' ? x + 7 : o.door === 'right' ? x + w - 7 - dw : x + (w >> 1) - 6;
  const panes = o.door === 'left' ? [[dx + dw + 4, x + w - 7]] : o.door === 'right' ? [[x + 7, dx - 4]] : [[x + 6, dx - 4], [dx + dw + 4, x + w - 6]];
  for (const [a, b] of panes) {
    px(g, shade(o.front, .25), a - 1, sy + 13, b - a + 2, 20); px(g, '#4c5a6c', a, sy + 14, b - a, 18); px(g, '#5f7286', a, sy + 14, b - a, 8);
    g.save(); g.beginPath(); g.rect(a, sy + 14, b - a, 18); g.clip(); GOODS[o.goods]?.(g, a, sy + 32, b - a); g.restore();
    px(g, '#ffffff30', a + 2, sy + 15, 3, 16); wins.push([a, sy + 14, b - a, 18, 'shop', .55]);
    for (let i = 0; i < b - a; i += 1) { const s = Math.round(Math.abs(Math.sin(i / 8 * Math.PI)) * 2); if (xmas()) px(g, i % 4 === 0 ? '#d8302a' : '#2f6b3c', a + i, sy + 14 + s, 1, 2); else if (day.id !== 'plain') px(g, day.trim[(i >> 3) % 3], a + i, sy + 14, 1, 3 - Math.abs(i % 8 - 4) / 2 | 0); }
  }
  px(g, shade(o.front, -.35), dx - 1, sy + 12, dw + 2, shopH - 12); px(g, o.doorC ?? shade(o.front, .2), dx, sy + 13, dw, shopH - 13); px(g, '#4c5a6c', dx + 2, sy + 15, dw - 4, 12); wins.push([dx + 2, sy + 15, dw - 4, 12, 'shop', .7]); px(g, '#f2c53d', dx + dw - 3, sy + 28, 1, 2); wreath(g, dx + 5, sy + 18, 2);
  px(g, '#8a8478', dx - 2, base - 1, dw + 4, 1);
  // awning, then the sign above it
  if (o.awning) { const [a, b] = o.awning; for (let j = 0; j < 8; j++) for (let i = -2; i < w + 2; i++) px(g, (Math.floor((i + 2) / 5) % 2 ? b : a), x + i, sy + 6 + j, 1, 1); px(g, 'rgba(20,10,40,.22)', x - 2, sy + 12, w + 4, 2); for (let i = -2; i < w + 2; i += 5) px(g, Math.floor((i + 2) / 5) % 2 ? b : a, x + i + 1, sy + 14, 3, 1); }
  const sw = Math.min(w - 4, textW(o.sign) + 10), sx = x + (w - sw >> 1); px(g, shade(o.signC, -.4), sx - 1, sy - 5, sw + 2, 11); px(g, o.signC, sx, sy - 4, sw, 9); text(g, o.sign, x + (w >> 1), sy - 2, o.signT ?? '#f8f0dc', 1, true);
  out.doors[o.id] = { x: dx + 6, y: base + 5, name: o.sign };
  out.pools.push([x + (w >> 1), base + 6, Math.max(34, w * .5), '#ffcf80', 'shop']);
  const B = xmas() ? o.bulbs ?? WARM : strung(); swag(x + 1, y + 8, x + (w >> 1), y + 8, 5, 4, B, out.bulbs); swag(x + (w >> 1), y + 8, x + w - 2, y + 8, 5, 4, B, out.bulbs);
  if (o.outline) for (let j = y + 10; j < sy - 6; j += 5) { out.bulbs.push([x + 1, j, o.outline, j % 3], [x + w - 3, j, o.outline, j % 3]); }
}
const column = (g, c, x, y, h, w = 6) => { px(g, shade(c, -.3), x, y, w, h); px(g, c, x, y, w - 1, h); px(g, shade(c, .25), x + 1, y, 2, h); px(g, shade(c, -.14), x + w - 3, y, 1, h); px(g, c, x - 1, y, w + 2, 2); px(g, c, x - 1, y + h - 2, w + 2, 2); };

/** Pennants on a string, in the day's colours. */
export function bunting(g, x, y, w, sag = 4) { if (day.id === 'plain') return; for (let i = 0; i < w; i++) { const Y = Math.round(y + sag * 4 * (i / w) * (1 - i / w)); px(g, '#e8e4dc', x + i, Y); const k = i % 8; if (k < 6) px(g, day.trim[(i >> 3) % 3], x + i, Y + 1, 1, 5 - Math.round(Math.abs(k - 2.5) * 1.8)); } }
function church(g, out, x, base) { // the white-columned Baptist church, with its tall steeple
  const c = '#ece6da', w = 150; wall(g, c, x, base - 92, w, 92, 'board'); px(g, '#fffaf0', x - 3, base - 94, w + 6, 4); px(g, '#c4bcae', x - 3, base - 90, w + 6, 1); for (let i = 0; i < w; i += 5) px(g, '#d4ccbe', x + i, base - 88, 3, 2); for (const k of [0, 32, w - 37, w - 5]) { px(g, '#faf6ee', x + k, base - 89, 5, 89); px(g, '#cac2b4', x + k + 4, base - 89, 1, 89); } px(g, '#c4bcae', x, base - 6, w, 6);
  for (let i = 0; i < 3; i++) { for (const s of [0, 1]) { const wx = s ? x + w - 14 - i * 13 : x + 6 + i * 13; if (i < 2) { for (const [a, k] of [['#b8483c', 0], ['#4a7ac0', 1], ['#e0b040', 2], ['#4a9a6a', 3]]) px(g, a, wx + (k % 2) * 4, base - 62 + (k >> 1) * 14, 4, 14); px(g, '#fff', wx - 1, base - 63, 1, 30); px(g, '#fff', wx + 8, base - 63, 1, 30); ell(g, '#e0b040', wx + 3, base - 63, 4, 4); px(g, '#8a6a50', wx + 4, base - 64, 1, 30); out.wins.push([wx, base - 66, 8, 33, 'homeB', .5, 1]); } } }
  // portico
  const px0 = x + 36, pw = 78; px(g, '#d8d0c0', px0, base - 78, pw, 78); px(g, '#b8b0a4', px0 + 4, base - 70, pw - 8, 62);
  px(g, '#7a2e28', px0 + pw / 2 - 9, base - 40, 18, 36); px(g, '#5c201c', px0 + pw / 2, base - 40, 1, 36); ell(g, '#f4e4b0', px0 + pw / 2, base - 41, 9, 8); wreath(g, px0 + pw / 2 - 5, base - 30, 3); wreath(g, px0 + pw / 2 + 4, base - 30, 3); out.wins.push([px0 + pw / 2 - 9, base - 49, 19, 8, 'homeB', .8]);
  for (let i = 0; i < 6; i++) column(g, '#faf6ee', px0 + 2 + i * 13.6, base - 70, 64, 6);
  poly(g, '#f4eee2', [[px0 - 4, base - 70], [px0 + pw / 2, base - 96], [px0 + pw + 4, base - 70]]); poly(g, '#ddd4c4', [[px0 + 8, base - 73], [px0 + pw / 2, base - 91], [px0 + pw - 8, base - 73]]); px(g, '#faf6ee', px0 - 4, base - 73, pw + 8, 4);
  for (let i = 0; i < 3; i++) px(g, shade('#d8d0c0', -i * .07), px0 - 2 - i * 2, base - 6 + i * 2, pw + 4 + i * 4, 2);
  // steeple
  const m = px0 + pw / 2; px(g, '#e4dccc', m - 15, base - 122, 30, 28); px(g, '#faf6ee', m - 15, base - 122, 24, 28); px(g, '#fff', m - 17, base - 124, 34, 3); ell(g, '#2a2c48', m - 1, base - 108, 7, 7); ell(g, '#f8f0d8', m - 1, base - 108, 6, 6); out.clock = [m - 1, base - 108]; out.wins.push([m - 7, base - 114, 13, 13, 'street', .8, 1]);
  px(g, '#e4dccc', m - 11, base - 150, 22, 26); px(g, '#faf6ee', m - 11, base - 150, 17, 26); px(g, '#fff', m - 13, base - 152, 26, 3); for (const k of [-7, 1]) { px(g, '#4a4860', m + k, base - 144, 6, 16); ell(g, '#4a4860', m + k + 2.5, base - 144, 2.5, 3); px(g, '#c8963a', m + k + 1, base - 138, 4, 4); out.wins.push([m + k, base - 146, 6, 18, 'homeB', .6]); }
  px(g, '#e4dccc', m - 8, base - 168, 16, 17); px(g, '#faf6ee', m - 8, base - 168, 12, 17); px(g, '#fff', m - 9, base - 169, 18, 2);
  poly(g, '#d4ccbc', [[m - 7, base - 168], [m, base - 226], [m + 7, base - 168]]); poly(g, '#f4eee2', [[m - 7, base - 168], [m, base - 226], [m + 2, base - 168]]); px(g, '#f2c53d', m - 1, base - 236, 1, 11); px(g, '#f2c53d', m - 3, base - 233, 5, 1);
  out.doors.church = { x: m, y: base + 5, name: 'the church' }; out.pools.push([m, base - 4, 60, '#ffe0a8', 'deco']); out.bells = { x: m, y: base - 138 };
  for (let i = 0; i < 6; i++) for (let k = 0; k < 12; k++) out.bulbs.push([Math.round(px0 + 3 + i * 13.6 + (k * 2) % 5), base - 12 - k * 5, WARM[k % 3], k % 3]);
  swag(px0 - 3, base - 69, m, base - 69, 3, 4, WARM, out.bulbs); swag(m, base - 69, px0 + pw + 2, base - 69, 3, 4, WARM, out.bulbs);
}
function museum(g, out, x, base) { // the 1917 bank, now the museum
  const c = '#dccfb4', w = 160, h = 112, y = base - h; wall(g, c, x, y, w, h, 'stone');
  px(g, '#efe4cc', x - 3, y, w + 6, 8); px(g, '#b8aa90', x - 3, y + 8, w + 6, 2); for (let i = 0; i < w; i += 6) px(g, '#c8ba9e', x + i, y + 10, 4, 3); px(g, '#efe4cc', x - 1, y + 14, w + 2, 15); text(g, 'LEGACY MUSEUM', x + w / 2, y + 17, '#7a6a50', 2, true);
  px(g, '#e8dcc4', x + 6, y - 8, w - 12, 8); px(g, '#b8aa90', x + 6, y - 1, w - 12, 1);
  for (let i = 0; i < 5; i++) { const wx = x + 14 + i * 29; px(g, '#b0a284', wx - 2, y + 35, 19, h - 35); if (i !== 2) { win(g, i % 4 ? out.wins : [], wx + 1, y + 38, 13, 26, '#efe4cc', { group: 'shop', wreath: true }); /* the end two hang behind banners */ win(g, out.wins, wx + 1, y + 76, 13, 22, '#efe4cc', { group: 'shop' }); } }
  px(g, '#5a3a2c', x + 71, y + 64, 18, 48); px(g, '#7a4a34', x + 72, y + 65, 8, 47); px(g, '#7a4a34', x + 81, y + 65, 7, 47); px(g, GLASS, x + 72, y + 52, 16, 11); out.wins.push([x + 72, y + 52, 16, 11, 'shop', .8]); wreath(g, x + 75, y + 78, 2); wreath(g, x + 84, y + 78, 2);
  for (let i = 0; i < 6; i++) column(g, '#f0e6d0', x + 3 + i * 29, y + 31, h - 35, 8);
  for (const i of [0, 4]) { const bx = x + 16 + i * 29; const [B, C] = day.banner; px(g, C, bx, y + 36, 11, 38); px(g, shade(C, .14), bx, y + 36, 8, 38); [...B].forEach((s, k) => text(g, s, bx + 5, y + (B.length > 3 ? 39 : 43) + k * 9, '#f8f0d8', 1, true)); }
  for (let i = 0; i < 2; i++) px(g, shade('#d4c6aa', -i * .1), x - 2 - i * 2, base - 4 + i * 2, w + 4 + i * 4, 2);
  out.doors.museum = { x: x + 80, y: base + 5, name: 'the museum' }; out.pools.push([x + 80, base, 76, '#ffd890', 'shop']);
  for (let i = 0; i < 5; i++) swag(x + 7 + i * 29, y + 32, x + 36 + i * 29, y + 32, 6, 4, WARM, out.bulbs);
}
function theatre(g, out, x, base) {
  const w = 116, h = 112, y = base - h; wall(g, '#8a4a42', x, y, w, h); px(g, '#e8d4a8', x - 1, y, w + 2, 6); px(g, '#b89a68', x - 1, y + 6, w + 2, 2);
  for (let i = 0; i < 3; i++) if (i !== 1) win(g, out.wins, x + 14 + i * 38, y + 18, 12, 18, '#e8d4a8', { arch: true, group: 'homeA' });
  // the upright sign, then the marquee
  px(g, '#1e2a4a', x + w / 2 - 8, y - 22, 16, 66); px(g, '#2c4474', x + w / 2 - 6, y - 20, 12, 62); 'PLAZA'.split('').forEach((s, i) => text(g, s, x + w / 2 + 1, y - 16 + i * 12, '#ffe8a0', 2, true)); out.wins.push([x + w / 2 - 6, y - 20, 12, 62, 'shop', 1, 1]);
  px(g, '#5a1e24', x + 4, base - 58, w - 8, 22); px(g, '#f8f0dc', x + 8, base - 54, w - 16, 14); text(g, day.marquee[0], x + w / 2, base - 52, '#8a1e24', 1, true); text(g, day.marquee[1], x + w / 2, base - 46, '#2a2440', 1, true); out.wins.push([x + 8, base - 54, w - 16, 14, 'shop', .45]);
  px(g, '#3a2430', x + 6, base - 36, w - 12, 36); for (let i = 0; i < 4; i++) { const dx = x + 22 + i * 19; px(g, '#b8863a', dx, base - 32, 15, 32); px(g, '#6a7c90', dx + 2, base - 30, 11, 22); px(g, '#f2c53d', dx + 2, base - 7, 11, 1); out.wins.push([dx + 2, base - 30, 11, 22, 'shop', .8]); }
  for (const s of [0, 1]) { const ax = s ? x + w - 18 : x + 8; px(g, '#e8d4a8', ax, base - 32, 10, 20); px(g, s ? '#3a6a4a' : '#8a2a3a', ax + 1, base - 31, 8, 18); px(g, '#f8e8c8', ax + 3, base - 27, 4, 5); }
  out.doors.theatre = { x: x + w / 2, y: base + 5, name: 'the Plaza' }; out.pools.push([x + w / 2, base + 4, 80, '#ffcf70', 'shop']);
  for (let i = 0; i < w - 8; i += 4) out.chase.push([x + 5 + i, base - 58, '#ffe8a0', (i / 4) % 3], [x + 5 + i, base - 37, '#ffe8a0', (i / 4) % 3]);
  for (let i = 0; i < 66; i += 4) out.chase.push([x + w / 2 - 8, y - 22 + i, '#ff8a5a', (i / 4) % 3], [x + w / 2 + 7, y - 22 + i, '#ff8a5a', (i / 4) % 3]);
}
function hotel(g, out, x, base) { // the cream hotel with its arcade
  const w = 176, h = 132, y = base - h, c = '#e8dcc0'; wall(g, c, x, y, w, h, 'none'); px(g, '#f8f0dc', x - 2, y, w + 4, 6); px(g, '#b8a888', x - 2, y + 6, w + 4, 2);
  for (let f = 0; f < 3; f++) for (let i = 0; i < 8; i++) win(g, out.wins, x + 9 + i * 21, y + 14 + f * 26, 10, 15, '#faf4e4', { curtain: (i + f) % 3 ? '#d8c8a8' : '#a8585a', wreath: f === 0 });
  px(g, '#8a5444', x + 4, y - 14, 13, 14); px(g, '#a86a54', x + 4, y - 14, 9, 14); px(g, '#d8c8a8', x + 2, y - 16, 17, 3);
  px(g, '#f8f0dc', x, base - 44, w, 4); for (let i = 0; i < 6; i++) { const ax = x + 6 + i * 28.4; px(g, '#8a7a68', ax, base - 28, 22, 28); ell(g, '#8a7a68', ax + 10.5, base - 28, 11, 9); px(g, '#5a6c80', ax + 3, base - 26, 16, 24); out.wins.push([ax + 3, base - 26, 16, 24, 'shop', .75]); }
  const tw = textW('COLONIAL HOTEL') + 12; px(g, '#2a4438', x + w / 2 - tw / 2, base - 51, tw, 10); text(g, 'COLONIAL HOTEL', x + w / 2, base - 48, '#f2d88a', 1, true);
  if (!xmas()) bunting(g, x + 2, base - 43, w - 4); else px(g, '#2f6b4a', x + w / 2 - 20, base - 38, 40, 4); if (xmas()) for (let i = 0; i < 40; i += 4) px(g, '#2f6b4a', x + w / 2 - 20 + i, base - 34, 2, 2);
  out.doors.hotel = { x: x + w / 2, y: base + 5, name: 'the hotel' }; out.pools.push([x + w / 2, base + 2, 84, '#ffd890', 'shop']);
  for (let i = 0; i < 8; i++) swag(x + 2 + i * 21.6, y + 9, x + 23 + i * 21.6, y + 9, 5, 4, WARM, out.bulbs); swag(x + 2, base - 42, x + w / 2, base - 42, 4, 4, FESTIVE, out.bulbs); swag(x + w / 2, base - 42, x + w - 3, base - 42, 4, 4, FESTIVE, out.bulbs);
}
function courthouse(g, out, x, base) { // white Georgia marble
  const w = 200, h = 118, y = base - h; wall(g, '#dfe2e4', x, y, w, h, 'stone'); px(g, '#eef0f2', x + 40, y - 14, w - 80, 14); px(g, '#f8fafa', x - 1, y, w + 2, 4);
  for (let i = 0; i < 9; i++) { const wx = x + 12 + i * 21; px(g, '#b8bec6', wx - 2, y + 18, 13, 84); px(g, '#6a7c90', wx, y + 20, 9, 32); px(g, '#8a94a0', wx, y + 52, 9, 8); px(g, '#6a7c90', wx, y + 62, 9, 32); if (i % 3 === 0) out.wins.push([wx, y + 20, 9, 32, 'homeA', .8]); }
  text(g, 'TROUP COUNTY', x + w / 2, y - 10, '#8a94a0', 1, true);
  swag(x, y + 5, x + w, y + 5, 2, 4, ['#ffffff', '#cfe4ff'], out.bulbs);
}
function temple(g, out, x, base) { // the white 1893 chapel that became Temple Beth-El
  const c = '#f4f0e6', w = 92; wall(g, c, x, base - 46, w, 46, 'board'); poly(g, '#5a5660', [[x - 5, base - 44], [x + w / 2 - 8, base - 88], [x + w / 2 + 8, base - 88], [x + w + 5, base - 44]]);
  poly(g, c, [[x + 8, base - 40], [x + w / 2, base - 84], [x + w - 8, base - 40]]); for (let j = 0; j < 40; j += 3) px(g, shade(c, -.1), x + w / 2 - j * .85 + 2, base - 80 + j, j * 1.7 - 4, 1);
  ell(g, '#8a4a3a', x + w / 2, base - 58, 8, 8); ell(g, '#5a88c0', x + w / 2, base - 58, 6, 6);
  for (const s of [1, -1]) for (let i = 0; i < 6; i++) { const r = Math.abs(i < 5 ? i : 4); px(g, '#f8f0c8', x + w / 2 - r, base - 58 + s * (4 - i) - (s > 0 ? 1 : -1), 1, 1); px(g, '#f8f0c8', x + w / 2 + r, base - 58 + s * (4 - i) - (s > 0 ? 1 : -1), 1, 1); } for (const k of [-2, 2]) px(g, '#f8f0c8', x + w / 2 - 4, base - 58 + k, 9, 1);
  out.wins.push([x + w / 2 - 6, base - 64, 13, 13, 'homeB', .5, 1]); for (const k of [10, w - 20]) win(g, out.wins, x + k, base - 32, 10, 19, '#fff', { arch: true, group: 'homeB' });
  px(g, '#6a4030', x + w / 2 - 8, base - 28, 17, 28); px(g, '#8a5a40', x + w / 2 - 7, base - 27, 15, 27); px(g, '#5a3628', x + w / 2, base - 27, 1, 27); for (let i = 0; i < 3; i++) px(g, '#c8c0b4', x + w / 2 - 11 - i, base - 2 + i, 23 + i * 2, 1);
  px(g, '#f8f4ea', x - 34, base - 14, 28, 10); px(g, '#8a8478', x - 32, base - 4, 2, 5); px(g, '#8a8478', x - 10, base - 4, 2, 5); text(g, 'BETH-EL', x - 20, base - 12, '#39507a', 1, true);
  out.menorah = { x: x + w + 14, y: base + 2 }; out.pools.push([x + w / 2, base, 50, '#ffdca0', 'homeB']);
}
/** Nine lights on the lawn; they all stay lit through the evening. */
export function menorah(g, x, y, lit, t) { const c = '#c8a040'; px(g, c, x, y - 26, 2, 26); px(g, c, x - 6, y - 1, 14, 2); for (const r of [4, 8, 12, 16]) { const yy = y - 22 + r * .7 | 0; line(g, c, x - r + 1, y - 22, x - r + 2, yy - 3); line(g, c, x + r, y - 22, x + r - 1, yy - 3); line(g, c, x - r + 2, yy - 2, x, yy); line(g, c, x + r - 1, yy - 2, x + 1, yy); px(g, c, x - r, y - 23, 2, 2); px(g, c, x + r, y - 23, 2, 2); } for (const r of [-16, -12, -8, -4, 0, 4, 8, 12, 16]) { const k = r === 0 ? 4 : 0; px(g, '#f4f0e6', x + r, y - 26 - k, 2, 3); if (lit > .2) { px(g, '#ffd060', x + r, y - 29 - k - ((t * 5 + r) % 2 < 1 ? 1 : 0), 2, 3); px(g, '#fff4c0', x + r, y - 28 - k); } } }

const fresh = () => ({ wins: [], bulbs: [], chase: [], pools: [], doors: {} });
function finish(c, out, dx = 0, dy = 0) { // glowing glass, one picture per light switch
  out.img = c; out.x = dx; out.y = dy; out.glass = {};
  for (const [x, y, w, h, k, a = .9, own] of out.wins) { if (k === 'none') continue; const s = out.glass[k] ??= canvas(c.width, c.height); const g = s[1]; g.globalAlpha = a; if (own) { g.drawImage(c, x, y, w, h, x, y, w, h); g.globalAlpha = .25; px(g, '#ffe0a0', x, y, w, h); } else { px(g, '#ffc860', x, y, w, h); px(g, '#ffe4a0', x, y, w, Math.max(1, h >> 1)); if (k === 'shop') px(g, '#fff0c0', x + 1, y + 1, w - 2, 2); } g.globalAlpha = 1; }
  for (const k in out.glass) out.glass[k] = out.glass[k][0];
  const off = b => b.map(([x, y, col, gr]) => [x + dx, y + dy, col, gr]);
  out.strings = out.bulbs.length ? new Bulbs(off(out.bulbs), { speed: .35 }) : null; out.runner = out.chase.length ? new Bulbs(off(out.chase), { speed: .8, chase: true, r: 6 }) : null;
  out.pools = out.pools.map(([x, y, r, col, k]) => [x + dx, y + dy, r, col, k]);
  for (const d of Object.values(out.doors)) { d.x += dx; d.y += dy; } return out;
}

export function backRow() {
  fresh0(0);
  const [c, g] = canvas(W, BASE + 2), o = fresh(), B = BASE;
  // hills and a far line of trees, seen where the streets leave town
  for (const [col, y0, a, f] of [['#9ab0c0', 196, 12, .011], ['#7c9a98', 214, 9, .019], [{ fall: '#a8703c', spring: '#6c9a58', summer: '#4f8050' }[day.season] ?? '#5c8068', 232, 6, .04]]) for (let x = 0; x < W; x++) { const y = y0 + Math.sin(x * f) * a + Math.sin(x * f * 2.7 + 2) * a * .4 + (f > .03 ? rnd() * 5 : rnd() * 1.5); px(g, col, x, y, 1, B - y); }
  for (const m of [303, 1617]) { poly(g, '#7a7888', [[m - 33, B + 2], [m - 5, 252], [m + 5, 252], [m + 33, B + 2]]); for (let i = 0; i < 6; i++) px(g, '#e0c060', m - 1, 256 + i * i * 1.6, 1 + (i >> 2), 2 + i); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const u = i / 4, x = m + s * (34 - u * 24), y = B - u * 42; px(g, '#4a3c38', x, y - 6, 2, 6); ell(g, '#3f6448', x, y - 12 + i, 8 - i * 1.5, 8 - i * 1.5); ell(g, '#547c54', x - 1, y - 14 + i, 5 - i, 4 - i * .7); } }
  shop(g, o, -20, B, 150, 138, { id: 'boutique', sign: 'SIMON & PINE BOUTIQUE', wall: '#b8806c', trim: '#f4e8d4', front: '#3a5a4c', signC: '#2c4a3e', signT: '#f4e0b0', awning: ['#3f6b58', '#f8f0e0'], goods: 'clothes', floors: 2, cols: 5, wreaths: true }); shop(g, o, 130, B, 136, 124, { id: 'x2', sign: 'FURNITURE', wall: '#b89a74', trim: '#efe2c4', front: '#6a4a3a', signC: '#5a3a30', goods: 'antiques', floors: 2 });
  church(g, o, 344, B);
  shop(g, o, 496, B, 78, 92, { id: 'coffee', sign: 'MAGNOLIA COFFEE', wall: '#a8604a', trim: '#f0e0c0', front: '#3a5a50', signC: '#2a443c', awning: ['#2f6b52', '#f0ead8'], goods: 'coffee', cols: 3, arch: true, wreaths: true });
  shop(g, o, 574, B, 104, 126, { id: 'dinner', sign: 'THE LANTERN', wall: '#d8c498', trim: '#8a5a48', front: '#5a2c34', signC: '#4a2028', signT: '#f2c860', goods: 'diner', floors: 2, cols: 4, peak: '1913', outline: '#ffd480', door: 'left' });
  shop(g, o, 678, B, 92, 98, { id: 'toys', sign: 'PEACHTREE TOYS', wall: '#7c94a8', trim: '#f4ecd8', front: '#b8403a', signC: '#b02e2c', awning: ['#d84038', '#f8f0e0'], goods: 'toys', bulbs: FESTIVE, wreaths: true });
  shop(g, o, 770, B, 106, 88, { id: 'ice', sign: 'THE SCOOP SHOP', wall: '#e8c4b8', trim: '#fdf4ea', front: '#5aa094', signC: '#d86a88', awning: ['#f08aa4', '#fff4ec'], goods: 'ice', kind: 'none', cols: 4 });
  museum(g, o, 880, B);
  shop(g, o, 1044, B, 88, 96, { id: 'books', sign: 'DOG EARED BOOKS', wall: '#6a7a5c', trim: '#ece2c8', front: '#4a3428', signC: '#3a5a4a', awning: ['#3a5a8a', '#e8e0cc'], goods: 'books', cols: 3, arch: true });
  theatre(g, o, 1134, B);
  shop(g, o, 1252, B, 94, 90, { id: 'bakery', sign: 'SUGAR & PINE BAKERY', wall: '#c88a5c', trim: '#f8ead0', front: '#7a4a5a', signC: '#6a3a4a', awning: ['#e8a860', '#fff4e0'], goods: 'cakes', cols: 3, wreaths: true });
  shop(g, o, 1346, B, 74, 108, { id: 'antiques', sign: 'BLUE DOOR', wall: '#94503e', trim: '#d8c8a8', front: '#54483c', doorC: '#3a6ab0', signC: '#2a4a80', goods: 'antiques', floors: 2, cols: 3, door: 'right' });
  hotel(g, o, 1420, B);
  courthouse(g, o, 1652, B); wall(g, '#b08868', 1852, B - 100, 70, 100);
  const out = finish(c, o); return out;
}
export function westBlock() {
  fresh0(1);
  const [c, g] = canvas(280, 170), o = fresh(), B = 165;
  shop(g, o, 4, B, 160, 112, { id: 'brewery', sign: 'BOLD HOP BREWING', wall: '#8c4a36', trim: '#d8b070', front: '#3c3430', signC: '#c88a2c', signT: '#2a1c14', awning: ['#d8982e', '#f4e4b8'], goods: 'beer', cols: 6, arch: true, peak: 'EST 2015', bulbs: WARM, outline: '#ffd480' });
  shop(g, o, 164, B, 88, 92, { id: 'barber', sign: 'SQUARE CUTS', wall: '#c4b498', trim: '#f4ecd8', front: '#39506a', signC: '#2c4058', awning: ['#c8342e', '#f8f4ea'], goods: 'barber', cols: 3, wreaths: true, bulbs: FESTIVE });
  for (let i = 0; i < 18; i++) px(g, ['#d8302a', '#f8f4ea', '#3a5aa0'][(i >> 1) % 3], 248, B - 34 + i, 4, 1);
  return finish(c, o, -4, SIDE - B);
}
export function eastBlock() {
  fresh0(2);
  const [c, g] = canvas(280, 180), o = fresh(), B = 175;
  temple(g, o, 42, B); shop(g, o, 164, B, 112, 100, { id: 'diner', sign: 'MISS OPALS KITCHEN', wall: '#5a7a80', trim: '#f4ecd8', front: '#8a3a30', signC: '#f4ecd8', signT: '#8a2a24', awning: ['#e8c050', '#fff8e4'], goods: 'diner', cols: 4, wreaths: true, bulbs: FESTIVE });
  const out = finish(c, o, 1652, SIDE - B); out.menorah.x += 1652; out.menorah.y += SIDE - B; return out;
}

// ---------- Ground ----------
export const ring = (x, y, rx, ry) => ((x - FX) / rx) ** 2 + ((y - FY) / ry) ** 2;
export const onPath = (x, y) => ring(x, y, 106, 46) < 1 || Math.abs(y - 425) < 7 || [600, 1320].some(p => Math.abs(x - p) < 10) || Math.abs(x - FX) < 13;
export function ground() {
  fresh0(3);
  const [c, g] = canvas(W, H), T = BASE;
  const im = g.createImageData(W, H - T), d = im.data;
  const C = { walk: [186, 176, 166], road: [88, 88, 102], grass: { summer: [88, 140, 62], spring: [100, 146, 70], fall: [122, 124, 66] }[day.season] ?? [96, 124, 70], brick: [172, 102, 82], curb: [206, 200, 188] };
  const inPark = (x, y) => x >= 336 && x < 1584 && y >= 362 && y < 486;
  for (let y = T; y < H; y++) for (let x = 0; x < W; x++) {
    let k, v = 0; const n = rnd();
    const side = x < 270 || x >= 1650;
    if (y < 324) { k = 'walk'; if (y >= 321) k = 'curb'; }
    else if (y < 362) k = 'road';
    else if (inPark(x, y)) { const e = Math.min(x - 336, 1583 - x, y - 362, 485 - y); if (e < 2) k = 'curb'; else if (e < 13 || onPath(x, y)) k = 'brick'; else k = 'grass'; }
    else if (side && y < 486) k = y < 365 || y > 482 || (x < 270 ? x > 266 : x < 1654) ? 'curb' : y > 452 && (x < 1652 || x > 1812) && !(x >= 1650 && x < 1812) ? 'walk' : x >= 1650 && x < 1812 ? (y > 468 ? 'walk' : 'grass') : 'walk';
    else if (y < 546) k = 'road'; else if (y < 549) k = 'curb'; else k = y < 598 ? 'brick' : 'walk';
    if (k === 'walk') { v = n * 10 - 5; if ((y - T) % 11 === 0 || (x + ((y / 11 | 0) % 2) * 0) % 16 === 0) v = -22; }
    else if (k === 'road') { v = n < .08 ? 14 : n > .93 ? -12 : n * 5; }
    else if (k === 'grass') { const p = Math.sin(x * .05) * Math.sin(y * .11 + x * .02); v = (p > .3 ? 7 : p < -.35 ? -8 : 0) + (n < .12 ? -15 : n > .9 ? 16 : 0); }
    else if (k === 'brick') { const row = y / 3 | 0, off = (row % 2) * 4, h = Math.sin((((x + off) / 8 | 0) * 91.7 + row * 47.3)) * 43758.5; v = y % 3 === 0 || (x + off) % 8 === 0 ? -20 : (h - Math.floor(h)) * 26 - 12; }
    else v = x % 24 === 0 ? -24 : 0;
    const b = C[k], i = ((y - T) * W + x) * 4; d[i] = b[0] + v; d[i + 1] = b[1] + v; d[i + 2] = b[2] + v * .8; d[i + 3] = 255;
  }
  g.putImageData(im, 0, T);
  // soft shade where walls and kerbs meet the ground
  g.fillStyle = 'rgba(30,20,60,.22)'; g.fillRect(0, T, W, 2); g.fillRect(0, 324, W, 2); g.fillRect(0, SIDE, 262, 2); g.fillRect(1692, SIDE, 260, 2); g.fillRect(336, 486, 1248, 2);
  // edge of the paths
  for (let y = 374; y < 474; y++) for (let x = 348; x < 1572; x++) if (!onPath(x, y) && (onPath(x + 1, y) || onPath(x - 1, y) || onPath(x, y + 1) || onPath(x, y - 1))) px(g, '#7c4a44', x, y);
  // road paint
  for (let x = 0; x < W; x += 22) if (!(x > 255 && x < 345) && !(x > 1570 && x < 1660)) px(g, '#e0c060', x, 515, 11, 1);
  for (const cx of [600, 960, 1320]) for (let i = -14; i < 15; i += 6) { px(g, '#dcd8d4', cx + i, 327, 3, 33); px(g, '#dcd8d4', cx + i, 489, 3, 55); }
  for (const x0 of [272, 1586]) for (let i = 0; i < 26; i += 6) px(g, '#dcd8d4', x0, 457 + i, 62, 3);
  for (let x = 350; x < 1570; x += 60) if (![600, 960, 1320].some(p => Math.abs(x - p) < 50)) px(g, '#b8b4b8', x, 325, 1, 12);
  // clipped hedges and winter pansies
  const hedge = (x, y, w) => { px(g, '#2c4c34', x, y, w, 6); px(g, '#416a40', x, y - 1, w, 4); for (let i = 0; i < w; i += 3) px(g, rnd() < .5 ? '#5a8850' : '#355a3a', x + i, y - 1 + (rnd() * 3 | 0), 2, 1); };
  const bed = (x, y, w) => { px(g, '#4a3630', x - 1, y - 1, w + 2, 9); px(g, '#2f5634', x, y, w, 7); const C = day.id === 'plain' || xmas() ? hot() ? ['#f2c53d', '#e8582a', '#f6f0e4', '#e84a8a', '#f2c53d'] : ['#9a6ad8', '#f2c53d', '#f6f0e4', '#d8466a', '#7a88e0'] : [0, 1, 2, 0, 1].map(i => day.trim[i]), k0 = rnd() * 5 | 0; for (let i = 0; i < w - 1; i += 3) for (let j = 0; j < 6; j += 3) { if (rnd() < .12) continue; const q = C[(k0 + (i / 9 | 0)) % 5], o = rnd() * 2 | 0; px(g, shade(q, -.25), x + i, y + j + o, 2, 2); px(g, q, x + i, y + j + o, 2, 1); } };
  for (const s of [-1, 1]) { for (const [a, w] of [[176, 60], [250, 70], [410, 80], [500, 70]]) { const x = FX + s * a - w / 2; hedge(x, 377, w); } bed(FX + s * 128 - 12, 405, 24); bed(FX + s * 128 - 12, 440, 24); bed(FX + s * 30 - 8, 466, 16); bed(FX + s * 345 - 14, 408, 28); bed(FX + s * 345 - 14, 438, 28); }
  // the pool: pale rim, then the painted blue floor
  ell(g, '#6a4a50', FX, FY + 4, 82, 33); ell(g, '#b8b2ac', FX, FY + 2, 80, 32); ell(g, '#e8e2d8', FX, FY, 80, 31); ell(g, '#c4d4d8', FX, FY, 76, 28.5); ell(g, '#3a94b8', FX, FY + 1, 75, 27.5); ell(g, '#54b4d0', FX, FY + 3, 70, 24);
  return c;
}

// ---------- Fountain ----------
export function statue() {
  const [c, g] = canvas(80, 118), m = 40, B = 112, st = '#b4aca0', s2 = '#cfc7b8', s3 = '#8c8490';
  // round inner basin
  ell(g, s3, m, B - 6, 31, 10); px(g, s3, m - 31, B - 17, 63, 11); for (let i = 0; i < 63; i++) { const u = i / 62; px(g, u < .2 ? s3 : u < .55 ? s2 : u < .8 ? st : s3, m - 31 + i, B - 18 + Math.sqrt(1 - (u * 2 - 1) ** 2) * 9, 1, 11); } for (let i = 0; i < 63; i += 9) px(g, '#9a928c', m - 31 + i, B - 12 + Math.sqrt(1 - (i / 31 - 1) ** 2) * 6, 1, 8);
  ell(g, '#e0dacc', m, B - 18, 32, 9); ell(g, '#3a88a8', m, B - 18, 28, 7); ell(g, '#5cb4cc', m, B - 17, 24, 5);
  // eight-sided pedestal
  const ped = (y, h, w) => { px(g, s3, m - w, y, w * 2, h); px(g, st, m - w, y, w * 2 - 4, h); px(g, s2, m - w + 4, y, w, h); px(g, '#e4dccc', m - w + 5, y, 2, h); };
  ped(B - 26, 10, 13); ped(B - 54, 28, 9); ped(B - 58, 5, 12); ped(B - 61, 3, 10); for (let i = 0; i < 3; i++) px(g, '#9a928c', m - 6 + i * 5, B - 50, 1, 20);
  if (xmas()) for (let a = 0; a < 16; a++) { const q = a / 16 * 6.283; px(g, a % 3 ? '#2f6b3c' : '#4a9050', m - 1 + Math.cos(q) * 5, B - 41 + Math.sin(q) * 5, 2, 2); } if (xmas()) { px(g, '#d8302a', m - 2, B - 37, 5, 2); px(g, '#d8302a', m - 2, B - 35, 2, 4); px(g, '#d8302a', m + 1, B - 35, 2, 4); } else if (day.id !== 'plain') { px(g, day.trim[0], m - 8, B - 46, 15, 4); px(g, day.trim[1], m - 8, B - 45, 15, 1); px(g, day.trim[0], m - 2, B - 44, 4, 8); px(g, day.trim[1], m - 1, B - 43, 1, 7); }
  // the Marquis, in bronze, arm raised
  const [f, h] = canvas(80, 118), b = '#4a5a50', b2 = '#6c8070', b3 = '#333f40', y = B - 61;
  px(h, b3, m - 3, y - 14, 3, 14); px(h, b, m + 1, y - 13, 3, 13); px(h, b3, m - 4, y - 1, 4, 1); px(h, b, m + 1, y - 1, 5, 1);
  poly(h, b3, [[m - 6, y - 28], [m + 4, y - 28], [m + 6, y - 8], [m + 3, y - 14], [m - 2, y - 14], [m - 8, y - 6]]); px(h, b, m - 4, y - 29, 8, 15); px(h, b2, m - 2, y - 28, 2, 12); px(h, b2, m + 1, y - 26, 1, 9); px(h, b3, m - 4, y - 18, 8, 1);
  px(h, b, m - 2, y - 36, 5, 6); px(h, '#93a893', m - 1, y - 35, 4, 5); px(h, b3, m, y - 34); px(h, b3, m + 2, y - 34); px(h, b2, m - 1, y - 31, 4, 1); px(h, b3, m - 3, y - 37, 5, 2); px(h, b3, m - 4, y - 35, 2, 6);
  line(h, b, m - 4, y - 27, m - 10, y - 36, 2); line(h, b2, m - 10, y - 36, m - 11, y - 43, 2); px(h, b3, m - 14, y - 46, 8, 2); px(h, b, m - 12, y - 48, 4, 2); line(h, b, m + 4, y - 27, m + 8, y - 19, 2); line(h, b3, m + 8, y - 18, m + 11, y - 5);
  outline(f); g.drawImage(f, 0, 0); return { img: c, ax: m, ay: B };
}
import { outline } from './util.js';
