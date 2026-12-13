// Draws one frame. The scene is painted small, lit, then scaled up in whole pixels.
import P from '../vendor/codixel-pixel.cjs';
import { canvas, px, ell, line, poly, text, rgb, hex, lerp, clamp, seeded, mix, smooth, outline } from './util.js';
import { W, H, light, dark, switches, sky } from './clock.js';
import { day, xmas, between } from './year.js';
import { truck, drawTruck, tent, longTable, showCar, centrepiece, bigFlag, pumpkin, screen, realSleigh, santaLook, drawShell } from './festival.js';
import { backRow, westBlock, eastBlock, ground, statue, menorah, FX, FY, SIDE } from './town.js';
import { addGlow, Bulbs } from './lights.js';
import { oak, myrtle, cityTree, smallTree, star, lamp, bench, table, chair, cart, stage, mailbox, dog, pigeon, squirrel, duck, cat, drawCar, carSprite, carriage, blit } from './props.js';
import { person, icon, gift, candyCane, heightOf } from './people.js';
import { pushParade, ROAD } from './parade.js';
import { SMALL, FEST } from './world.js';

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], SKY = 300;
// ---------- The lights under the water ----------
const LEDS = [...Array.from({ length: 32 }, (_, i) => { const a = i / 32 * 6.2832; return [FX + Math.cos(a) * 66, FY + 2 + Math.sin(a) * 22.5, i / 32, 0]; }), ...Array.from({ length: 16 }, (_, i) => { const a = (i + .5) / 16 * 6.2832; return [FX + Math.cos(a) * 45, FY + 2 + Math.sin(a) * 14.5, (i + .5) / 16, 1]; })];
const step8 = (a, b, u) => mix(a, b, Math.round(clamp(u) * 6) / 6);
/** Each pattern gives a lamp's colour (a position along the palette) and brightness, from where it sits and the time. */
export const PATTERNS = {
  chase: (u, ring, t, n) => [Math.floor((u + t * .07 * (ring ? -1 : 1)) * n * 2), 1],
  breathe: (u, ring, t, n) => [t / 5 + ring * .5, .55 + .45 * Math.sin(t * 1.26)],
  wave: (u, ring, t, n) => [u * n + t * .35, .7 + .3 * Math.sin(u * 12.566 - t * 2)],
  halves: (u, ring, t, n) => [Math.floor(((u + t * .04) % 1) * n) + ring, 1],
  twinkle: (u, ring, t, n) => [Math.floor(u * 32) + ring, .35 + .65 * Math.max(0, Math.sin(t * 2.2 + u * 173)) ** 2],
  sweep: (u, ring, t, n) => [Math.floor(t * .25) + ring, .25 + .75 * (1 - ((u - t * .22 * (ring ? -1 : 1)) % 1 + 1) % 1) ** 2],
  ripple: (u, ring, t, n) => [Math.floor(t * .8 - ring * .5), .45 + .55 * Math.max(0, Math.cos(t * 5 - ring * 2.4))],
};
const ORDER = ['wave', 'chase', 'breathe', 'halves', 'sweep', 'twinkle'];
/** Which pattern is running: a new one every quarter hour, the ripple on the hour and whenever there's music or fireworks. */
export const patternAt = (h, lively) => lively || h % 1 < .05 ? 'ripple' : ORDER[Math.floor(h * 4) % ORDER.length];
export function fountainLights(h, t, lively) { const cols = day.led[1], n = cols.length, p = PATTERNS[patternAt(h, lively)]; return LEDS.map(([x, y, u, ring]) => { const [q, b] = p(u, ring, t, n), i = Math.floor(q), f = smooth(q - i, .35, 1), at = k => cols[((k % n) + n) % n]; return [x, y, step8(at(i), at(i + 1), f), b]; }); }

export class Renderer {
  constructor() {
    this.back = backRow(); this.west = westBlock(); this.east = eastBlock(); this.land = ground(); this.statue = statue(); this.doors = { ...this.back.doors, ...this.west.doors, ...this.east.doors };
    const r = seeded(49); this.stars = Array.from({ length: 150 }, () => [r() * 1500, r() * 190, r() * 6, r() < .12]); this.sky = canvas(16, SKY); this.skyT = -9;
    this.clouds = [0, 1, 2, 3, 4].map(i => { const [c, g] = canvas(170, 46), n = 5 + i, pts = Array.from({ length: n }, (_, k) => [26 + k * (118 / n) + r() * 8, 34 - Math.sin((k + .5) / n * Math.PI) * 13 - r() * 4, 9 + Math.sin((k + .5) / n * Math.PI) * 9]); for (const [x, y, q] of pts) ell(g, '#b4bcd8', x, y + 1, q * 1.25, q * .8); for (const [x, y, q] of pts) ell(g, '#dfe4f2', x - 1, y - 1, q * 1.15, q * .66); for (const [x, y, q] of pts) ell(g, '#ffffff', x - 2, y - 3, q * .9, q * .42); g.clearRect(0, 37, 170, 12); return { c, tint: canvas(170, 46), x: r() * 1500, y: 18 + r() * 84, v: .8 + r() * 1.1 }; });
    this.build(); this.ripples = Array.from({ length: 90 }, () => { const a = r() * 6.28, q = Math.sqrt(r()); return [Math.cos(a) * q * 70, Math.sin(a) * q * 24, r() * 6, 2 + r() * 5 | 0]; });
  }
  build() {
    this.trucks = {}; this.tent = day.tents ? tent(day.tents) : null; this.table = day.tables ? longTable(day.trim[0]) : null;
    const fix = this.fixed = [], lamps = this.lamps = [], strings = this.strings = [], put = (s, x, y, o = {}) => fix.push({ s, x, y: y + (o.dy ?? 0), at: y, x0: x - s.ax, x1: x - s.ax + s.img.width }), lit = (s, x, y, k) => { put(s, x, y); if (s.bulbs) strings.push([s.bulbs, x, y, k]); };
    const L = lamp(true), B = bench(), T = table(), C = chair(); for (const x of [344, 495, 677, 877, 1043, 1251, 1420, 1580]) lamps.push([x, 319]); for (const x of [355, 568, 632, 925, 995, 1288, 1352, 1565]) lamps.push([x, 486]); for (const x of [120, 330, 540, 750, 1170, 1380, 1590, 1800]) lamps.push([x, 596]); for (const x of [30, 250, 1655, 1905]) lamps.push([x, 482]);
    for (const [x, y] of lamps) put(L, x, y); for (const [x, y] of [[700, 440], [520, 418], [420, 446], [1240, 446], [1400, 418], [1500, 446], [884, 383], [1036, 383]]) put(B, x, y); for (const [x, y] of [[52, 474], [104, 474], [156, 474], [1786, 476], [1836, 476], [1888, 476], [598, 317], [650, 317], [520, 316]]) { put(T, x, y, { dy: 1 }); fix.push({ s: C, x: x - 13, y: y - .5, at: y, x0: x - 20, x1: x }); fix.push({ s: C, x: x + 13, y: y - .5, at: y, flip: true, x0: x, x1: x + 20 }); }
    const oaks = [3, 9, 14].map(oak), my = [5, 8, 21].map(myrtle); [[440, 402, 0], [1480, 402, 1], [545, 462, 2], [1375, 462, 0]].forEach(([x, y, i]) => put(oaks[i], x, y)); [[372, 460, 0], [655, 396, 1], [858, 396, 2], [1062, 396, 0], [1270, 396, 1], [1548, 460, 2], [395, 330 + 62, 2], [1530, 392, 1]].forEach(([x, y, i]) => lit(my[i], x, y, 'deco'));
    this.big = xmas() ? cityTree() : centrepiece(day.piece); lit(this.big, 735, 418, xmas() ? 'tree' : 'deco'); if (xmas()) SMALL.forEach(([x, i]) => lit(smallTree(i), x, 472, 'deco')); lit(cart('cocoa'), 800, 455, 'deco'); lit(cart('pecan'), 1126, 455, 'deco'); lit(stage(), 1186, 416, 'deco'); put(mailbox(), 846, 474);
    for (const b of [this.west, this.east]) fix.push({ block: b, y: SIDE, x0: b.x, x1: b.x + b.img.width });
  }
  size(w, h) { if (this.scene && this.bw >= w && this.bh >= h) return; this.bw = w; this.bh = h; this.scene = canvas(w, h); this.lit = canvas(w, h); this.out = canvas(w, h); }
  paintSky(h, t) {
    if (Math.abs(t - this.skyT) < .4) return; this.skyT = t; const L = light(h), N = 17, [c, g] = this.sky, im = g.createImageData(16, SKY), q = u => { const k = u < .6 ? u / .6 : (u - .6) / .4, a = u < .6 ? L.top : L.mid, b = u < .6 ? L.mid : L.low; return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; }, cols = Array.from({ length: N + 1 }, (_, i) => q(i / N));
    for (let y = 0; y < SKY; y++) for (let x = 0; x < 16; x++) { const v = Math.min(1, y / 245) * (N - .01), i = Math.floor(v), f = clamp((v - i - .5) / .34 + .5), k = cols[f > BAYER[(y & 3) * 4 + (x & 3)] / 16 + .03 ? i + 1 : i], j = (y * 16 + x) * 4; im.data[j] = k[0]; im.data[j + 1] = k[1]; im.data[j + 2] = k[2]; im.data[j + 3] = 255; } g.putImageData(im, 0, 0);
    const warm = hex(L.low), dk = dark(h); for (const k of this.clouds) { const g2 = k.tint[1]; g2.globalCompositeOperation = 'copy'; g2.drawImage(k.c, 0, 0); g2.globalCompositeOperation = 'source-atop'; g2.globalAlpha = .2 + .62 * dk + (sky(h) > 16 && sky(h) < 18 ? .2 * (1 - dk) : 0); px(g2, dk > .75 ? hex(L.mid) : warm, 0, 0, 170, 46); g2.globalAlpha = 1; }
  }
  drawSky(g, w, x0, y0, vw, t) {
    const h = sky(w.h), px0 = x0 * .35, dk = dark(w.h); this.paintSky(w.h, t); for (let x = 0; x < vw; x += 16) g.drawImage(this.sky[0], x, -y0); if (dk > .3) for (const [sx, sy, p, big] of this.stars) { const x = sx - px0; if (x < 0 || x > vw) continue; const a = (dk - .3) / .7 * (.45 + .55 * Math.sin(t * .8 + p)); if (a < .1) continue; g.globalAlpha = a; px(g, '#fff6e0', x, sy - y0, 1, 1); if (big) { g.globalAlpha = a * .4; px(g, '#cfe0ff', x - 1, sy - y0, 3, 1); px(g, '#cfe0ff', x, sy - y0 - 1, 1, 3); } } g.globalAlpha = 1;
    g.globalCompositeOperation = 'lighter'; const su = (h - 7.4) / 10.1; if (su > -.04 && su < 1.04) { const x = 90 + su * 1150 - px0, y = 214 - Math.sin(clamp(su) * Math.PI) * 190 - y0, low = su < .12 || su > .86; addGlow(g, x, y, low ? 120 : 70, low ? '#ff9a50' : '#fff0c0', low ? .55 : .4); g.globalCompositeOperation = 'source-over'; ell(g, low ? '#ffd890' : '#fffbe4', x, y, 8, 8); ell(g, '#fffdf0', x, y, 6, 6); }
    const mh = w.h < 8 ? w.h + 24 : w.h, mu = (mh - 17.6) / 13.6; if (mu > 0 && mu < 1) { const x = 120 + mu * 1100 - px0, y = 170 - Math.sin(mu * Math.PI) * 128 - y0; g.globalCompositeOperation = 'lighter'; addGlow(g, x, y, 46, '#8aa0e0', .35 * dk); g.globalCompositeOperation = 'source-over'; g.globalAlpha = clamp(dk * 1.4); ell(g, '#f4f0dc', x, y, 8, 8); ell(g, '#dcd8c8', x + 2, y - 2, 2, 1); ell(g, '#dcd8c8', x - 3, y + 2, 2, 2); ell(g, '#dcd8c8', x + 3, y + 4, 1, 1); g.globalAlpha = 1; } g.globalCompositeOperation = 'source-over';
    for (const c of this.clouds) { const x = ((c.x + t * c.v) % 1700 + 1700) % 1700 - 180 - px0 * .7; g.globalAlpha = .88 - dk * .5; g.drawImage(c.tint[0], Math.round(x), c.y - y0); } g.globalAlpha = 1;
    if (between(w.h, day.sweetland)) { g.globalCompositeOperation = 'lighter'; const X = 1617 - x0, Y = 306 - y0; addGlow(g, X, Y - 10, 110, ['#8a3aff', '#ff3a8a', '#3a8aff', '#ffa03a'][Math.floor(t * .5) % 4], .5); for (let i = 0; i < 5; i++) { const a = -1.57 + Math.sin(t * (.3 + i * .07) + i * 1.7) * .62; g.globalAlpha = .16; poly(g, ['#c88aff', '#ffd080', '#8ac8ff', '#ff8ac0', '#ffffff'][i], [[X - 4 + i * 2, Y], [X + Math.cos(a - .035) * 420, Y + Math.sin(a - .035) * 420], [X + Math.cos(a + .035) * 420, Y + Math.sin(a + .035) * 420], [X + 2 + i * 2, Y]]); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    for (const f of w.shells) drawShell(g, f, px0, y0);
    for (const p of w.props) if (p.kind === 'sleigh') { const x = p.x - x0, y = p.sky - y0, b = (i) => Math.round(Math.sin(t * 7 + i) * 1.2), d = '#0a0c20'; px(g, d, x - 16, y - 3, 11, 4); px(g, d, x - 18, y - 6, 3, 5); px(g, d, x - 12, y - 7, 4, 4); for (let i = 0; i < 4; i++) { const X = x + 2 + i * 10, Y = y - 2 - i + b(i); px(g, d, X, Y, 6, 2); px(g, d, X + 5, Y - 3, 2, 3); px(g, d, X, Y + 2 + (b(i) > 0 ? 1 : 0), 1, 2); px(g, d, X + 5, Y + 2, 1, 2); } px(g, d, x - 5, y - 2, 40, 1); px(g, '#ff4030', x + 40, y - 8 + b(3), 2, 2); g.globalAlpha = .7; for (let i = 0; i < 12; i++) px(g, '#ffe8a0', x - 20 - i * 6 - (t * 20 % 6), y + Math.sin(i * 2 + t * 3) * 3 + i * .4, 1, 1); g.globalAlpha = 1; }
  }
  jets(g, front, t, dk = 0) { const tint = (a, c) => dk > .05 && this.led ? step8(c, this.led[Math.round(a / 6.2832 * 32) % 32][2], dk * .62) : c;
    const n = 18; for (let j = 0; j < n; j++) { const a = (j + .5) / n * 6.2832, s = Math.sin(a), c = Math.cos(a); if ((s > 0) !== front) continue; for (const [r0, q0, r1, q1, hh, y1] of [[66, 23, 30, 8, 24, -9], [26, 6, 44, 15, 9, 0]]) { const m = r0 > 50 ? 13 : 7; for (let k = 0; k < m; k++) { const u = (k / m + t * (r0 > 50 ? .85 : 1.1) + j * .37) % 1, x = FX + c * lerp(r0, r1, u), y = FY + 1 + s * lerp(q0, q1, u) + lerp(r0 > 50 ? 0 : -9, y1, u) - hh * 4 * u * (1 - u); g.globalAlpha = .5 + .4 * (k % 2); px(g, tint(a, k % 3 ? '#e4f8ff' : '#a8e0f4'), x, y, 1, 2); } } }
    // the curtain of water off the inner basin
    if (front) for (let i = 0; i < 24; i++) { const a = i / 23 * Math.PI, x = FX + Math.cos(a) * 31, y = FY - 9 + Math.sin(a) * 9, d = (t * 16 + i * 5) % 10; g.globalAlpha = .55; px(g, '#d4f2fc', x, y + d, 1, 3); } g.globalAlpha = 1;
  }
  /** Lamps glowing up through the pool, behind the ripples. Faint by day, vivid after dark. */
pool(g, dk) {
    const k = .34 + dk * .66; g.save(); g.beginPath(); g.ellipse(FX, FY + 1, 74.5, 27, 0, 0, 7); g.clip();
    // the colour lies on darkened water, so a red lamp makes red water and not pink
    g.globalAlpha = dk * .86; px(g, '#071426', FX - 80, FY - 32, 160, 66); g.globalAlpha = 1; for (const [x, y, c, b] of this.led) addGlow(g, x, y, 17, c, b * (.16 + dk * .8)); g.restore();
    for (const [x, y, c, b] of this.led) { g.globalAlpha = (.4 + .6 * b) * k; px(g, '#1c4a64', x - 1, y - 1, 4, 3); px(g, c, x, y - 1, 2, 2); if (b > .7 && dk > .3) px(g, mix(c, '#ffffff', .6), x, y - 1, 1, 1); } g.globalAlpha = 1;
  }
  water(g, t, sw) { for (const [x, y, p, n] of this.ripples) { const a = Math.sin(t * 1.1 + p); if (a < .1) continue; g.globalAlpha = a * (.6 - .38 * this.dk); px(g, a > .75 ? '#e8fbff' : '#9adcec', FX + x + Math.sin(t * .5 + p) * 2, FY + 2 + y, n, 1); } for (let i = 0; i < 3; i++) { const u = (t * .32 + i / 3) % 1; g.globalAlpha = (.4 - .2 * this.dk) * (1 - u); g.fillStyle = '#dff6ff'; for (let k = 0; k < 60; k++) { const a = k / 60 * 6.283; g.fillRect(Math.round(FX + Math.cos(a) * (34 + u * 34)), Math.round(FY + 2 + Math.sin(a) * (11 + u * 13)), 1, 1); } } g.globalAlpha = 1; }
  prop(g, p, t) {
    const x = Math.round(p.x), y = Math.round(p.y - (p.z ?? 0)); switch (p.kind) {
      case 'melt': ell(g, '#f8c8d4', x, y, 4, 1); ell(g, '#fce0e6', x - 1, y - 1, 2, 1); line(g, '#d8a050', x + 2, y - 1, x + 5, y - 3, 2); break;
      case 'squirrel': squirrel(g, x, y, p.dir, t, p.run); if (p.nut) px(g, '#7a4a28', x + p.dir * 5, y - 4, 2, 2); break; case 'gift': gift(g, x - 3, y - 6, p.c[0], p.c[1]); if (p.chute) { ell(g, '#f4f0e8', x, y - 24, 8, 5); ell(g, p.c[0], x, y - 24, 4, 5); line(g, '#d8d4e0', x - 7, y - 21, x - 2, y - 8); line(g, '#d8d4e0', x + 7, y - 21, x + 2, y - 8); } break;
      case 'bike': { if (p.down) { ell(g, '#2a2430', x - 8, y, 5, 2); ell(g, '#2a2430', x + 6, y - 1, 5, 2); line(g, '#d8302a', x - 7, y - 1, x + 5, y - 2); break; } const w = k => { for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; px(g, '#2a2430', x + k + Math.cos(a) * 4, y - 4 + Math.sin(a) * 4); } const a = p.roll / 4; line(g, '#b8bcc8', x + k - Math.cos(a) * 3, y - 4 - Math.sin(a) * 3, x + k + Math.cos(a) * 3, y - 4 + Math.sin(a) * 3); }; w(-7); w(7); line(g, '#d8302a', x - 7, y - 4, x - 2, y - 8); line(g, '#d8302a', x - 2, y - 8, x + 5, y - 8); line(g, '#d8302a', x + 5, y - 10, x + 7, y - 4); px(g, '#2a2430', x + 4, y - 11, 3, 1); break; }
      case 'coin': ell(g, '#a8781a', x, y - 1, 2, 2); px(g, '#ffd84a', x - 1, y - 2, 3, 2); if (Math.sin(t * 5 + x) > .6) px(g, '#fff', x, y - 3); break;
      case 'candy': px(g, p.c, x - 1, y - 2, 3, 2); px(g, '#f8f4ea', x - 2, y - 1); px(g, '#f8f4ea', x + 2, y - 2); break;
      case 'corsage': ell(g, '#f8e8f0', x, y + Math.round(Math.sin(t * 2)), 3, 2); px(g, '#f090b8', x, y - 1 + Math.round(Math.sin(t * 2)), 1, 1); px(g, '#4a9a4a', x + 3, y, 2, 1); break;
      case 'sheet': { const f = Math.round(Math.sin(t * 6)); px(g, '#f8f6ee', x - 3, y - 6 + f, 7, 5); px(g, '#8a8890', x - 2, y - 5 + f, 5, 1); px(g, '#8a8890', x - 2, y - 3 + f, 4, 1); break; }
      case 'trophy': px(g, '#f2c53d', x - 3, y - 12, 7, 5); px(g, '#fff0a0', x - 2, y - 12, 1, 4); px(g, '#f2c53d', x - 5, y - 11, 2, 2); px(g, '#f2c53d', x + 4, y - 11, 2, 2); px(g, '#c8963a', x, y - 7, 1, 3); px(g, '#4a2c20', x - 2, y - 4, 5, 3); break;
      case 'bell': { const a = p.ring ? Math.sin((t - p.ring) * 16) * Math.max(0, 1 - (t - p.ring)) * 3 : 0; for (const k of [-11, 10]) px(g, '#f4f0f4', x + k, y - 30, 2, 30); px(g, '#f070a8', x - 12, y - 32, 25, 3); poly(g, '#c8963a', [[x - 2 + a, y - 28], [x + 3 + a, y - 28], [x + 7 + a * 2, y - 15], [x - 6 + a * 2, y - 15]]); px(g, '#ffe08a', x - 2 + a, y - 26, 2, 9); px(g, '#8a5a20', x - 6 + a * 2, y - 15, 13, 1); px(g, '#5a3a18', x + a * 3, y - 14, 2, 3); break; }
      case 'pedal': px(g, '#7a1418', x - 12, y - 9, 25, 7); px(g, '#d8302a', x - 11, y - 8, 23, 5); px(g, '#ff7a6a', x - 11, y - 8, 23, 1); px(g, '#ffb030', x + 2, y - 6, 8, 1); px(g, '#ffb030', x + 4, y - 5, 4, 1); px(g, '#fff4c0', x + 11, y - 7, 2, 2); for (const k of [-7, 7]) { ell(g, '#1e1a24', x + k, y - 2, 3, 3); ell(g, '#f4efe4', x + k, y - 2, 1, 1); } text(g, '13', x - 4, y - 8, '#fff8e4', 1, true); break;
      case 'leaves': ell(g, '#8a4a2a', x, y - 2, 15, 5); ell(g, '#b86a34', x - 1, y - 3, 12, 4); for (let i = 0; i < 26; i++) px(g, ['#d8a04a', '#c87a3a', '#a04a2c'][i % 3], x - 13 + (i * 11) % 26, y - 6 + (i * 5) % 7, 2, 1); break;
      case 'balloon': line(g, '#d8d4e0', x, y + 12, x + Math.sin(t * 2) * 2, y + 4); ell(g, mix(p.c, '#1a1638', .3), x, y, 4, 5); ell(g, p.c, x, y, 3, 4); px(g, '#ffffffcc', x - 2, y - 2, 1, 2); break;
      case 'hat': { const a = Math.floor(p.roll / 9) & 3; if (a % 2) { px(g, '#1c1824', x - 3, y - 6, 6, 6); px(g, '#b8332e', a === 1 ? x + 1 : x - 2, y - 6, 1, 6); px(g, '#1c1824', a === 1 ? x + 3 : x - 4, y - 7, 1, 8); } else { px(g, '#1c1824', x - 3, y - 6, 6, 6); px(g, '#b8332e', x - 3, y - 1, 6, 1); px(g, '#1c1824', x - 4, y, 8, 1); } break; }
      case 'duck': duck(g, x, y, p.dir, t + p.x, p.baby); break; case 'duffel': px(g, '#4a5636', x - 5, y - 6, 11, 6); px(g, '#6a7a50', x - 5, y - 6, 11, 2); break; case 'mitten': px(g, '#8a1c1c', x - 2, y - 4, 4, 5); px(g, '#e03a34', x - 1, y - 4, 3, 4); px(g, '#f8f4ea', x - 1, y, 3, 1); break; case 'cat': cat(g, x, y, p.dir, t, p.sit); break;
    }
  }
  /** Whatever the calendar has put on the square today. */
  seasonal(w, q, seen, shadow, t, dk) {
    for (const v of w.trucks) if (seen(v.x, 70)) { const s = this.trucks[v.kind] ??= truck(v.kind); shadow(v.x, v.y - 1, 46); q.push({ y: v.y, draw: g => drawTruck(g, s, v, t) }); if (v.open) q.lights.push([v.x - 18, v.y - 20, 46, '#ffd890', 1], [v.x - 18, v.y + 10, 50, '#f0b468', .6]); q.bulbs.push([s.bulbs, Math.round(v.x), v.y, t]); }
    for (const c of w.exhibit) if (seen(c.x, 60)) { shadow(c.x, c.y - 1, 26); q.push({ y: c.y, draw: g => showCar(g, c) }); }
    if (w.tents && this.tent) for (const x of [700, 780, 1140, 1220]) if (seen(x, 40)) { q.push({ y: 506, draw: g => blit(g, this.tent.img, x, 506, this.tent.ax, this.tent.ay) }); q.lights.push([x, 486, 40, '#ffe0a8', .9]); }
    if (w.tables && this.table) for (const x of FEST) if (seen(x, 40)) { shadow(x, 541, 20); q.push({ y: 541, draw: g => blit(g, this.table.img, x, 542, this.table.ax, this.table.ay) }); q.lights.push([x, 536, 30, '#ffd890', .8]); }
    if (day.piece === 'flagpole' && seen(735, 80)) { q.push({ y: 418.5, draw: g => bigFlag(g, 735, 418, t) }); q.lights.push([764, 290, 60, '#fff0d8', 1]); }
    if (!xmas() && this.big.bulbs) q.lights.push([735, 340, 80, '#ffe0b8', .6]); else if (day.piece === 'mural') q.lights.push([735, 390, 80, '#ffe8c8', 1]);
    if (day.costumes) for (const x of [355, 520, 632, 690, 800, 925, 995, 1120, 1288, 1352, 1460, 1565]) if (seen(x, 20)) { q.push({ y: 489, draw: g => pumpkin(g, x + 9, 489, 4 + x % 3) }); q.lights.push([x + 9, 484, 20, '#ff9a30', .9]); }
    if (day.costumes) for (const d of Object.values(this.doors)) if (seen(d.x, 20)) { q.push({ y: d.y - 2, draw: g => pumpkin(g, d.x + 13, d.y - 1, 4) }); q.lights.push([d.x + 13, d.y - 6, 18, '#ff9a30', .9]); }
    if (w.show === 'screen' && seen(1186, 60)) { q.push({ y: 415.5, draw: g => { this.glowC = screen(g, 1186, 416, t); } }); q.lights.push([1186, 400, 100, this.glowC ?? '#8a3aff', 1], [1186, 470, 130, this.glowC ?? '#8a3aff', .8]); } else if (w.show) q.lights.push([1186, 398, 70, '#ffe8c0', .8]);
    for (const a of w.people) if (!a.hidden && (a.item === 'candle' || a.item === 'glow') && seen(a.x, 20)) q.lights.push([a.x + (a.view === 'side' ? a.dir * 6 : 4), a.y - 12, a.item === 'candle' ? 18 : 10, a.item === 'candle' ? '#ffc868' : a.look.glowC ?? '#4affb0', .9]);
  }
  /** x0, y0: the top left corner of the view in the world. */
  frame(w, x0, y0, vw, vh, t) {
    this.size(vw, vh); const S = this.scene[1], L = this.lit[1], O = this.out[1], h = w.h, sw = switches(h), dk = dark(h), air = light(h).air, x1 = x0 + vw; if (!xmas() || !w.litTree) sw.tree = 0; else if (h > 17.6 && h < 18) sw.tree = 1; if (day.id === 'eve' && h > 17.6 && w.litTree) sw.tree = Math.max(sw.tree, .8); sw.none = 0;
    S.setTransform(1, 0, 0, 1, 0, 0); S.globalCompositeOperation = 'source-over'; S.globalAlpha = 1; S.clearRect(0, 0, vw, vh); S.translate(-x0, -y0);
    const seen0 = (x, m) => x > x0 - m && x < x1 + m; const block = b => { S.drawImage(b.img, b.x, b.y); for (const k in b.glass) if (sw[k] > .01) { S.globalAlpha = sw[k]; S.drawImage(b.glass[k], b.x, b.y); S.globalAlpha = 1; } b.strings?.draw(S, t, sw.deco); b.runner?.draw(S, t, sw.shop); };
    block(this.back); const hh = (h % 12) / 12 * 6.283, mm = h % 1 * 6.283, ck = this.back.clock; px(S, '#2a2c48', ck[0], ck[1]); line(S, '#2a2c48', ck[0], ck[1], ck[0] + Math.sin(hh) * 2.6, ck[1] - Math.cos(hh) * 2.6); line(S, '#2a2c48', ck[0], ck[1], ck[0] + Math.sin(mm) * 4.5, ck[1] - Math.cos(mm) * 4.5);
    S.drawImage(this.land, 0, 0); this.dk = dk; this.led = fountainLights(h, t, w.fire || (w.show && !['carol', 'quartet', 'strings'].includes(w.show))); if (seen0(FX, 100)) this.pool(S, dk); this.water(S, t, sw);
    // everything that stands up, sorted back to front
    const q = []; q.x0 = x0; q.x1 = x1; q.lights = []; q.bulbs = []; const sun = clamp((sky(h) - 12.4) / 5.2, -1, 1), sl = 1 - dk, seen = (x, m) => x > x0 - m && x < x1 + m;
    const shadow = (x, y, n) => { S.fillStyle = `rgba(24,14,50,${.2 + .08 * sl})`; const o = Math.round(sun * 5 * sl), e = Math.round(Math.abs(sun) * 8 * sl); S.fillRect(Math.round(x - n + (o < 0 ? o - e : 0)), Math.round(y) - 1, n * 2 + e + Math.abs(o), 2); S.fillRect(Math.round(x - n + 1), Math.round(y) + 1, n * 2 - 2, 1); };
    for (const f of this.fixed) { if (f.x1 < x0 || f.x0 > x1) continue; if (!f.block) shadow(f.x, f.at, Math.min(10, f.s.ax * .5)); }
    for (const f of this.fixed) if (f.x1 > x0 && f.x0 < x1) q.push(f);
    for (const a of w.people) if (!a.hidden && seen(a.x, 40)) { if (!a.z) shadow(a.x, a.y, 4); q.push(a); } for (const a of w.vendors) if (!a.hidden && seen(a.x, 40)) q.push(a); for (const a of w.singers) if (seen(a.x, 40)) q.push(a);
    for (const d of w.dogs) if (seen(d.x, 30)) { shadow(d.x, d.y, 5); q.push({ y: d.y, draw(g) { if (d.of && Math.hypot(d.of.x - d.x, d.of.y - d.y) < 36) line(g, '#5a3a28', d.of.x + (d.of.view === 'side' ? d.of.dir * 2 : 4), d.of.y - 9, d.x + d.dir * 4, d.y - 7); dog(g, d.x, d.y, d.kind, d.dir, d.run, t, d); } }); }
    for (const c of [...w.parked, ...w.cars]) if (seen(c.x, 60)) { shadow(c.x, c.y - 1, 26); q.push({ y: c.y - (c.still ? 4 : 0), draw: g => drawCar(g, c) }); if (!c.still) q.lights.push([c.x + c.dir * 34, c.y - 6, 26, '#fff0c0', .9], [c.x - c.dir * 28, c.y - 8, 10, '#ff5040', .7]); }
    if (w.coach && seen(w.coach.x, 90)) { const c = w.coach; if (c.view === 'side') shadow(c.x + c.dir * 12, c.y - 1, 34); q.push({ y: c.y + (c.view === 'front' ? 8 : 0), draw: g => carriage(g, c, t) }); q.lights.push([c.x + c.dir * 10, c.y - 24, 34, '#ffc870', 1]); }
    for (const p of w.props) if (p.kind !== 'sleigh' && seen(p.x, 40)) { if (p.vz !== undefined && p.kind === 'gift') { p.z += p.vz * .016; p.vz -= 1.8; if (p.z < 0) { p.z = 0; p.vz = 0; } } if (p.kind !== 'balloon') q.push({ y: p.y, draw: g => this.prop(g, p, t) }); }
    for (const b of w.birds) if (!b.fly && seen(b.x, 10)) q.push({ y: b.y, draw: g => pigeon(g, b.x, b.y, b.dir, t + b.k, false) });
    for (const c of w.canes) if (seen(c.x, 10)) { if (c.t <= 0) q.push({ y: c.y, draw: g => candyCane(g, Math.round(c.x), Math.round(c.y) - 4) }); }
    q.push({ y: FY - 12, draw: g => this.jets(g, false, t, dk) }, { y: FY + 9, draw: g => { g.drawImage(this.statue.img, FX - this.statue.ax, FY + 9 - this.statue.ay); this.jets(g, true, t, dk); } }); this.seasonal(w, q, seen, shadow, t, dk); const M = this.east.menorah; if (xmas() && seen(M.x, 30)) q.push({ y: M.y, draw: g => menorah(g, M.x, M.y, dk, t) }); if (xmas() && dk > .2) q.lights.push([M.x, M.y - 26, 40, '#ffd070', dk]);
    pushParade(w.parade, q, h, t); q.sort((a, b) => a.y - b.y);
    for (const i of q) { if (i.draw) i.draw(S, t); else if (i.block) block(i.block); else { blit(S, i.s.img, i.x, i.at, i.s.ax, i.s.ay, i.flip ? -1 : 1); if (i.s.bulbs) i.s.bulbs.draw(S, t, i.s === this.big ? sw.tree : sw.deco, i.x, i.at); if (i.s === this.big && xmas()) star(S, i.x, i.at + this.big.top, sw.tree); } }
    for (const p of w.props) if (p.kind === 'balloon') this.prop(S, p, t); for (const b of w.birds) if (b.fly) pigeon(S, b.x, b.y - b.z, b.dir, t + b.k, true); for (const c of w.canes) if (c.t > 0) candyCane(S, Math.round(c.x), Math.round(c.y - c.z));
    for (const b of w.bits) if (!b.heart) { S.globalAlpha = clamp(b.life / b.full * 2); px(S, b.c, b.x, b.y - b.z, b.s, b.s); } S.globalAlpha = 1;
    for (const [x, y, a, r] of [[1296, 206, .5, 1], [632, 170, .35, 2]]) if (seen(x, 40)) for (let i = 0; i < 6; i++) { const u = (t * .09 * r + i / 6) % 1; S.globalAlpha = a * (1 - u) * .6; ell(S, '#e8e6f0', x + Math.sin(u * 5 + i) * 3 + u * 16, y - u * 42, 2 + u * 5, 2 + u * 4); } S.globalAlpha = 1;

    // light: start with the colour of the air, then add every lamp, window and bulb
    const bright = dk > .02; if (bright || air !== '#ffffff') {
      L.setTransform(1, 0, 0, 1, 0, 0); L.globalCompositeOperation = 'source-over'; L.globalAlpha = 1; L.fillStyle = air; L.fillRect(0, 0, vw, vh); L.translate(-x0, -y0); L.globalCompositeOperation = 'lighter';
      if (bright) {
        for (const b of [this.back, this.west, this.east]) { for (const k in b.glass) if (sw[k] > .01) { L.globalAlpha = sw[k] * dk; L.drawImage(b.glass[k], b.x, b.y); } L.globalAlpha = 1; b.strings?.light(L, t, sw.deco * dk); b.runner?.light(L, t, sw.shop * dk); for (const [x, y, r, c, k] of b.pools) if (seen(x, r)) addGlow(L, x, y, r, c, sw[k] * dk * .75); }
        for (const [x, y] of this.lamps) if (seen(x, 70)) { addGlow(L, x, y - 48, 30, '#ffe0a0', sw.street * dk); addGlow(L, x, y - 8, 66, '#f0b468', sw.street * dk * .72); }
        for (const [b, x, y, k] of this.strings) if (!(b.x + b.w + x < x0 || b.x + x > x1)) b.light(L, t, sw[k] * dk, x, y);
        if (w.shells.length) for (const f of w.shells) if (f.age > 0 && f.age < 1) { L.globalAlpha = .34 * (1 - f.age); px(L, f.c[0], x0, y0, vw, vh); L.globalAlpha = 1; } if (w.show === 'screen') { px(L, '#ffffff', 1186 - 46, 350, 92, 45); }
        if (sw.tree) { addGlow(L, 735, 345, 130, '#e8a060', sw.tree * dk * .75); addGlow(L, 735, 424, 90, '#f0b070', sw.tree * dk * .55); addGlow(L, 735, 276, 34, '#fff0a0', sw.tree * dk); }
        for (const x of [800, 1126]) addGlow(L, x, 436, 48, '#ffc880', sw.deco * dk * .8); addGlow(L, 1186, 400, 70, '#ffd090', sw.deco * dk * (w.singing ? .8 : .4));
if (seen(FX, 130)) { for (const [x, y, c, b, ] of this.led.slice(0, 32)) addGlow(L, FX + (x - FX) * 1.22, FY + (y - FY) * 1.28, 22, c, b * dk * .42); addGlow(L, FX, FY - 46, 62, '#ffe8c0', dk * .55); addGlow(L, FX, FY - 72, 34, '#ffe8c0', dk * .8); L.globalCompositeOperation = 'source-over'; L.globalAlpha = dk; ell(L, '#ffffff', FX, FY + 1, 75, 27.5); L.globalAlpha = 1; L.globalCompositeOperation = 'lighter'; }
        for (const [x, y, r, c, k] of q.lights) if (seen(x, r)) addGlow(L, x, y, r, c, k * dk); for (const [b, x, y, bt] of q.bulbs) b.light(L, bt, dk, x, y);
      }
      if (w.flash && w.flash.t > 0) addGlow(L, w.flash.x, w.flash.y, w.flash.big ? 220 : 90, '#ffffff', Math.min(1, w.flash.t * 3));
      L.globalAlpha = 1; L.setTransform(1, 0, 0, 1, 0, 0); L.globalCompositeOperation = 'destination-in'; L.drawImage(this.scene[0], 0, 0); S.setTransform(1, 0, 0, 1, 0, 0); S.globalCompositeOperation = 'multiply'; S.drawImage(this.lit[0], 0, 0); S.globalCompositeOperation = 'source-over';
    }
    O.setTransform(1, 0, 0, 1, 0, 0); O.globalAlpha = 1; O.globalCompositeOperation = 'source-over'; if (y0 < SKY) this.drawSky(O, w, x0, y0, vw, t); O.drawImage(this.scene[0], 0, 0); O.translate(-x0, -y0);
    if (bright) { // a little bloom around the bulbs
      O.globalCompositeOperation = 'lighter'; for (const b of [this.back, this.west, this.east]) { b.strings?.light(O, t, sw.deco * dk, 0, 0, .26); b.runner?.light(O, t, sw.shop * dk, 0, 0, .3); } for (const [b, x, y, k] of this.strings) if (!(b.x + b.w + x < x0 || b.x + x > x1)) b.light(O, t, sw[k] * dk, x, y, .3); for (const [b, x, y, bt] of q.bulbs) b.light(O, bt, dk, x, y, .3); for (const [x, y] of this.lamps) if (seen(x, 30)) addGlow(O, x, y - 48, 18, '#ffd890', sw.street * dk * .55); if (seen(FX, 100)) for (const [x, y, c, b] of this.led) addGlow(O, x, y, 8, c, b * dk * .3); if (sw.tree) addGlow(O, 735, 276, 26, '#ffe890', sw.tree * dk * (.5 + .12 * Math.sin(t * 2))); O.globalCompositeOperation = 'source-over';
    }
    for (const p of w.props) if (p.kind === 'realsleigh') { O.globalCompositeOperation = 'lighter'; addGlow(O, p.x + 14, p.y - 14, 60, '#ffd890', .35); O.globalCompositeOperation = 'source-over'; realSleigh(O, p, t); } else if (p.kind === 'roofsanta') { person(O, santaLook(), p.x, p.y, { view: p.view ?? 'side', dir: p.dir, legs: p.legs ?? 'stand', arms: p.arms ?? 'down' }); if (p.sack) { ell(O, '#7a3a24', p.x - p.dir * 7, p.y - 13, 6, 7); ell(O, '#9a5030', p.x - p.dir * 7 - 1, p.y - 14, 4, 5); } }
    if (day.costumes && dk > .3) { for (let i = 0; i < 6; i++) { O.globalAlpha = .07 * dk; px(O, i % 2 ? '#d8b0ff' : '#ffd0a0', x0, 372 + i * 30 + Math.sin(t * .15 + i * 2) * 8, vw, 12); } O.globalAlpha = 1; for (let i = 0; i < 7; i++) { const u = (t * (14 + i * 3) + i * 311) % 2100 - 90, y = 120 + i * 17 + Math.sin(t * .9 + i * 2) * 22, f = Math.floor(t * 9 + i) % 2; px(O, '#0e0a1c', u - 1, y, 3, 2); for (const s of [-1, 1]) { px(O, '#0e0a1c', u + s * 3 - 1, y - (f ? 2 : 0), 3, 2); px(O, '#0e0a1c', u + s * 6 - 1, y - (f ? 1 : -1), 2, 2); } } }
    if (dk < .6 && h < 9) { O.globalAlpha = .16 * smooth(h, 6.6, 7.4) * (1 - smooth(h, 8, 9)); for (let i = 0; i < 5; i++) px(O, '#ffe8d8', x0, 300 + i * 22 + Math.sin(t * .1 + i) * 4, vw, 9); O.globalAlpha = 1; } // ground mist
    for (const b of w.bits) if (b.heart) { O.globalAlpha = clamp(b.life / b.full * 2); const x = Math.round(b.x + Math.sin(b.life * 4) * 2), y = Math.round(b.y - b.z); px(O, b.c, x - 2, y, 2, 2); px(O, b.c, x + 1, y, 2, 2); px(O, b.c, x - 2, y + 1, 5, 1); px(O, b.c, x - 1, y + 2, 3, 1); px(O, b.c, x, y + 3); } O.globalAlpha = 1;
    for (const a of [...w.people, ...w.vendors]) if (a.iconT > 0 && !a.hidden) { const u = a.iconS - a.iconT; O.globalAlpha = clamp(a.iconT * 3); icon(O, a.icon, a.x, a.y - heightOf(a.look) - 11 - Math.min(3, u * 12) - (a.z || 0) - Math.sin(u * 3)); } O.globalAlpha = 1;
    if (w.follow && !w.follow.hidden && !w.follow.gone) { const f = w.follow, y = f.y - heightOf(f.look) - 8 + Math.round(Math.sin(t * 3)); px(O, '#241a30', f.x - 3, y - 1, 7, 2); px(O, '#ffe070', f.x - 2, y - 1, 5, 1); px(O, '#ffe070', f.x - 1, y, 3, 1); px(O, '#ffe070', f.x, y + 1, 1, 1); }
    if (w.flurry > 0) { O.setTransform(1, 0, 0, 1, 0, 0); const a = Math.min(1, w.flurry / 6, (46 - w.flurry) / 5); for (let i = 0; i < 260; i++) { const s = .5 + (i % 7) / 9, x = ((i * 97.31 - x0 + Math.sin(t * .6 + i) * 8 + t * 5 * s) % vw + vw) % vw, y = ((i * 61.7 - y0 + t * 19 * s) % vh + vh) % vh; O.globalAlpha = a * (.5 + s * .4); px(O, '#ffffff', x, y, i % 9 ? 1 : 2, i % 9 ? 1 : 2); } O.globalAlpha = 1; }
    return this.out[0];
  }
}
