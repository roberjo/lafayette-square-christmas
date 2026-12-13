// The day runs from 6:30 in the morning (6.5) to 6:30 the next (30.5). Busy hours pass slowly and the small hours quickly.
import { rgb, hex, lerp, smooth, clamp } from './util.js';

export const W = 1920, H = 608;
export const DAY0 = 6.5, DAY1 = 30.5, MARCH = 18.5;
/** When today's parade runs. A day without one gets hours that never come. */
export let PARADE = 18, PARADE_END = 20.2, SUN = 17.5;
/** [from hour, to hour, how many real seconds that takes] */
const XMAS = [[6.5, 8, 55], [8, 11, 105], [11, 14, 115], [14, 16.6, 105], [16.6, 18, 110], [18, 20.2, 322], [20.2, 22.8, 125], [22.8, 30.5, 60]];
const BASE = [[6.5, 8, 45], [8, 11, 110], [11, 14, 125], [14, 16.6, 105], [16.6, 20.2, 205], [20.2, 23, 190], [23, 30.5, 60]];
let PACE = XMAS;
export const rate = h => { const p = PACE.find(p => h < p[1]) ?? PACE[PACE.length - 1]; return (p[1] - p[0]) / p[2]; };
export const paradeSeconds = h => (h - PARADE) / rate(PARADE);
export let CHAPTERS = [];
/** Lay out the hours of a day: how fast they go by, when the sun sets, and the buttons along the bottom. `length` is the parade's, in steps. */
export function schedule(d, length) {
  SUN = d.sun; const p = d.parade; if (p) { const s = (length + W + 200) / MARCH; PARADE = p; PARADE_END = d.id === 'christmas' ? 20.2 : p + s * .0068; } else PARADE = PARADE_END = 99;
  if (d.id === 'christmas') PACE = XMAS; else { PACE = []; for (const [a, b, s] of BASE) { const k = s / (b - a), cut = (x, y) => { if (y > x + .001) PACE.push([x, y, (y - x) * k]); }; if (!p || b <= PARADE || a >= PARADE_END) cut(a, b); else { cut(a, Math.max(a, PARADE)); if (PARADE >= a && PARADE < b) PACE.push([PARADE, PARADE_END, (PARADE_END - PARADE) / .0068]); cut(Math.min(b, PARADE_END), b); } } if (d.id === 'eve') PACE = PACE.flatMap(q => q[0] < 23.5 && q[1] > 23.5 ? [[q[0], 22.9, (22.9 - q[0]) * 60], [22.9, 25.2, 190], [25.2, 30.5, 34]] : q).filter(q => q[1] > q[0]); }
  const c = [['Morning', 6.9], ['Lunch', 11.4], ['Afternoon', 14.2], ['Sunset', SUN - .75], ['Night', SUN + (d.id === 'christmas' ? 2.8 : 1.1)]]; if (d.id === 'stpat') c[2] = ['Festival', 14.5]; if (d.id === 'cars') c[1] = ['Car show', 11]; if (d.id === 'prom') c[2] = ['Pictures', 17.4]; if (d.id === 'sweetland') c.splice(4, 1, ['Concert', 21.1]); if (d.id === 'strings') c.splice(4, 1, ['Orchestra', 19.9]); if (d.id === 'july4') c.splice(4, 1, ['Fireworks', d.fire[0] - .06]); if (d.id === 'halloween') c[4][1] = 19.4; if (d.id === 'eve') c.splice(4, 1, ['Candles', 18.3], ['Santa', 22.92]);
  if (p) { const q = [d.id === 'pink' ? 'Walk' : 'Parade', p]; c.push(q); } c.sort((a, b) => a[1] - b[1]); if (d.id === 'halloween') c.splice(c.findIndex(q => q[0] === 'Sunset'), 1);
  CHAPTERS = c.map(([name, h], i) => ({ name, h, to: i < c.length - 1 ? (c[i + 1][0] === 'Parade' || c[i + 1][0] === 'Walk' ? c[i + 1][1] : c[i + 1][1] - .1) : DAY1 }));
}
/** The sky's clock runs on December time; this says which December hour looks like now. */
export function sky(h) { const a = [[6.5, 6.5], [13, 13], [SUN, 17.5], [SUN + .95, 18.6], [24.6, 24.6], [30.5, 30.5]]; let i = 0; while (i < 4 && h >= a[i + 1][0]) i++; const [p, q] = a[i], [r, s] = a[i + 1]; return q + (s - q) * clamp((h - p) / (r - p)); }

// Sky from top to horizon, then the colour of the light falling on everything.
const KEYS = [
  [6.5, '#1c2450', '#3d3f78', '#a8688a', '#5c64a4'],
  [7.3, '#4668a8', '#b890b8', '#ffb888', '#c0a0bc'],
  [8.2, '#5a9ad8', '#a4cce8', '#fbe4c0', '#ffe9d2'],
  [10, '#4a94dc', '#86c0ee', '#cfe8f6', '#ffffff'],
  [15, '#4c90d6', '#8ec2ea', '#dcebee', '#ffffff'],
  [16.4, '#5a88c8', '#b0bcd4', '#ffdca8', '#ffe8c4'],
  [17.2, '#4a5aa0', '#c8849c', '#ffa868', '#f2b894'],
  [17.75, '#2c3478', '#7c4c8c', '#f07c5c', '#a080a4'],
  [18.4, '#141a44', '#2c2e66', '#64487c', '#62609c'],
  [20, '#0a1030', '#141c46', '#282e5e', '#4c5290'],
  [24, '#080d2a', '#10183e', '#1e2650', '#424884'],
  [29.5, '#0a1030', '#141c46', '#2a2c5c', '#424884'],
  [30.5, '#1c2450', '#3d3f78', '#a8688a', '#5c64a4'],
];
export function light(h) {
  h = sky(h);
  let i = 0; while (i < KEYS.length - 2 && h >= KEYS[i + 1][0]) i++;
  const a = KEYS[i], b = KEYS[i + 1], t = clamp((h - a[0]) / (b[0] - a[0]));
  const m = k => { const p = rgb(a[k]), q = rgb(b[k]); return [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)]; };
  return { top: m(1), mid: m(2), low: m(3), air: hex(m(4)) };
}
/** 0 in daylight, 1 once it's properly dark. */
export const dark = t => { const h = sky(t); return Math.max(1 - smooth(h, 6.9, 7.9), smooth(h, 17, 18.1)); };
/** How bright each kind of light is at an hour, from 0 to 1. */
export function switches(t) {
  const h = sky(t);
  const morn = 1 - smooth(h, 7.6, 8), late = smooth(h, 23.2, 23.8);
  return {
    street: Math.max(morn, smooth(h, 17.15, 17.35)),
    deco: Math.max(morn * .8, smooth(h, 16.95, 17.15)) * (1 - late * .55),
    tree: Math.max(morn * .8, h >= 17.66 ? 1 : 0) * (1 - late * .4),
    shop: Math.max(smooth(h, 6.9, 7.1) * .55 * (1 - smooth(h, 8, 9)), smooth(h, 16.6, 17.2)) * (1 - smooth(h, 22.6, 23.1) * .85),
    homeA: Math.max(morn * .7, smooth(h, 17, 17.5)) * (1 - smooth(h, 22, 22.2)),
    homeB: smooth(h, 17.4, 17.6) * (1 - smooth(h, 24.4, 24.6)),
  };
}
export const clockText = h => { const m = Math.floor((h % 24) * 60 / 5) * 5, hh = Math.floor(m / 60) % 24; return `${hh % 12 || 12}:${String(m % 60).padStart(2, '0')} ${hh < 12 ? 'am' : 'pm'}`; };
