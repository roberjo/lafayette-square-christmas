// People, about twenty pixels tall. A "look" says what someone wears; sprites are painted on demand and kept.
import { canvas, px, ell, line, poly, text, outline, shade, pick, chance } from './util.js';
import { weather } from './year.js';

const SKIN = ['#f6d3b3', '#eab98f', '#d39a6a', '#a86e45', '#7d4c30', '#5a3524'];
const HAIR = ['#2a1c1a', '#4a2c1c', '#7a4a28', '#a8703a', '#d8a850', '#8c3a22', '#1c1820'];
const GREY = ['#c8c4c0', '#e8e4dc', '#98949a'];
const COAT = ['#b8332e', '#2f6b4a', '#2f4f8c', '#d8a03a', '#7a3a6a', '#3a7a84', '#c8643a', '#5a5a6a', '#e8dcc4', '#8a5a36', '#d86a7a', '#39406a', '#5a7a3a', '#f0ece4'];
const PANT = ['#2c3350', '#3a3a44', '#4a3a30', '#5a5548', '#26344a', '#6a5a44'];
const SCARF = ['#d8372f', '#f0ece4', '#e8b83a', '#3f8a5a', '#4a7ac0', null, null, null];
const SIZE = { adult: [8, 7], old: [8, 6], teen: [7, 6], kid: [5, 4], tot: [4, 2] };
let ids = 0;

export function look(o = {}) {
  const size = o.size ?? 'adult', woman = o.woman ?? chance(.5), skin = o.skin ?? pick(SKIN);
  const darkSkin = SKIN.indexOf(skin) > 2;
  const L = {
    id: ++ids, size, woman, skin,
    hair: size === 'old' ? pick(GREY) : pick(darkSkin ? ['#2a1c1a', '#1c1820', '#3a241c'] : HAIR),
    style: woman ? pick(darkSkin ? ['afro', 'bun', 'long', 'braid'] : ['long', 'long', 'bun', 'pony', 'bob']) : pick(['short', 'short', 'short', size === 'old' ? 'bald' : 'short', darkSkin ? 'short' : 'shag']),
    hat: pick(['beanie', null, null, null, size === 'old' ? 'cap' : 'beanie', chance(.35) ? 'santa' : null]), hatC: pick(COAT),
    coat: pick(COAT), pants: pick(PANT), shoe: pick(['#2a2024', '#5a3a28', '#e8e4dc', '#3a2c34']),
    scarf: pick(SCARF), skirt: woman && chance(.25), long: chance(.22), glasses: chance(.15), beard: !woman && size !== 'kid' && size !== 'tot' && size !== 'teen' && chance(.25),
    ...o, cache: new Map(),
  };
  if (!o.uniform) weather(L, o); return L;
}

const CW = 34, CH = 46, CX = 17, FY = 44;
export const anchor = { x: CX, y: FY };

function hat(g, L, x, y, view) {
  const c = L.hatC;
  switch (L.hat) {
    case 'beanie': px(g, c, x, y - 1, 6, 3); px(g, shade(c, .25), x, y + 1, 6, 1); px(g, '#f4efe4', x + 2, y - 3, 2, 2); break;
    case 'santa': px(g, '#c8302a', x, y - 2, 6, 3); px(g, '#c8302a', x - 1, y - 1, 2, 2); px(g, '#f8f4ea', x - 1, y + 1, 8, 1); px(g, '#f8f4ea', x - 2, y, 2, 2); break;
    case 'cap': px(g, c, x, y - 1, 6, 2); if (view === 'side') px(g, shade(c, -.2), x + 5, y + 1, 4, 1); else if (view === 'front') px(g, shade(c, -.2), x, y + 1, 6, 1); break;
    case 'cowboy': px(g, c, x + 1, y - 3, 4, 4); px(g, c, x - 2, y + 1, 10, 1); px(g, '#2a1c1a', x + 1, y, 4, 1); break;
    case 'top': px(g, '#1c1824', x, y - 5, 6, 6); px(g, '#b8332e', x, y, 6, 1); px(g, '#1c1824', x - 1, y + 1, 8, 1); break;
    case 'shako': px(g, L.trim ?? '#fff', x, y - 5, 6, 6); px(g, c, x, y - 4, 6, 4); px(g, '#e8b83a', x + 2, y - 3, 2, 2); px(g, '#1c1824', x, y + 1, 7, 1); px(g, L.plume ?? '#fff', x + 2, y - 9, 2, 4); px(g, L.plume ?? '#fff', x + 1, y - 8, 1, 2); break;
    case 'helmet': px(g, c, x - 1, y - 2, 8, 3); px(g, c, x + 1, y - 3, 4, 1); px(g, shade(c, -.3), x - 2, y + 1, 10, 1); px(g, '#f4e8c0', x + 2, y - 1, 2, 2); break;
    case 'antler': px(g, '#8a5a36', x, y - 4, 1, 4); px(g, '#8a5a36', x + 5, y - 4, 1, 4); px(g, '#8a5a36', x - 1, y - 4, 1, 2); px(g, '#8a5a36', x + 6, y - 4, 1, 2); break;
    case 'elf': px(g, '#2f8a4a', x, y - 2, 6, 3); px(g, '#2f8a4a', x - 2, y - 3, 3, 2); px(g, '#e8b83a', x - 3, y - 3, 1, 2); px(g, '#c8302a', x, y + 1, 6, 1); break;
    case 'crown': px(g, '#f2c53d', x, y - 1, 6, 2); for (const i of [0, 2, 5]) px(g, '#f2c53d', x + i, y - 3, 1, 2); break;
    case 'halo': px(g, '#fff0a0', x - 1, y - 4, 8, 1); break;
    case 'veil': px(g, c, x - 1, y - 1, 8, 2); px(g, c, x - 1, y, 2, 8); if (view !== 'side') px(g, c, x + 5, y, 2, 8); break;
    case 'derby': px(g, c, x, y - 4, 6, 5); px(g, shade(c, .2), x + 1, y - 4, 2, 4); px(g, '#1c2a1c', x, y - 1, 6, 1); px(g, '#f2c53d', x + 2, y - 1, 2, 1); px(g, c, x - 1, y + 1, 8, 1); break;
    case 'sun': px(g, '#e8d4a0', x, y - 2, 6, 3); px(g, '#c8323a', x, y, 6, 1); px(g, '#e8d4a0', x - 2, y + 1, 10, 1); break;
    case 'witch': px(g, c, x + 2, y - 7, 2, 3); px(g, c, x + 1, y - 4, 4, 2); px(g, c, x, y - 2, 6, 2); px(g, '#e8741a', x, y, 6, 1); px(g, c, x - 2, y + 1, 10, 1); break;
    case 'ghost': px(g, c, x, y - 2, 6, 9); px(g, c, x - 1, y, 8, 8); if (view !== 'back') { px(g, '#1c1420', x + (view === 'side' ? 3 : 1), y + 2, 1, 2); px(g, '#1c1420', x + (view === 'side' ? 5 : 4), y + 2, 1, 2); } break;
    case 'stem': px(g, c, x + 2, y - 3, 2, 3); px(g, c, x + 1, y - 1, 4, 1); break;
    case 'mask': if (view !== 'back') { px(g, c, x, y + 2, 6, 2); px(g, '#fff', x + (view === 'side' ? 4 : 1), y + 2, 1, 1); px(g, '#fff', x + 4, y + 2, 1, 1); } break;
    case 'dino': px(g, c, x - 1, y - 1, 7, 3); px(g, c, x - 1, y, 1, 6); for (const i of [0, 2, 4]) px(g, '#f2c53d', x + i, y - 3, 1, 2); break;
    case 'bee': px(g, c, x, y - 3, 1, 3); px(g, c, x + 5, y - 3, 1, 3); px(g, '#f2c53d', x - 1, y - 4, 2, 1); px(g, '#f2c53d', x + 5, y - 4, 2, 1); break;
    case 'cat': px(g, c, x - 1, y - 2, 2, 3); px(g, c, x + 5, y - 2, 2, 3); break;
    case 'beret': px(g, c, x - 1, y - 1, 7, 2); px(g, c, x, y - 2, 4, 1); break;
  }
}
function head(g, L, x, y, view) {
  const s = L.skin, sd = shade(s, -.18), h = L.hair, st = L.style;
  px(g, s, x, y, 6, 6);
  if (view === 'back') {
    if (st === 'bald') { px(g, h, x, y + 3, 6, 2); } else px(g, h, x, y - 1, 6, 6);
    px(g, shade(h, .15), x + 1, y, 3, 1);
    if (st === 'long') px(g, h, x, y + 4, 6, 5); if (st === 'braid') px(g, h, x + 2, y + 4, 2, 7); if (st === 'pony') px(g, h, x + 2, y + 3, 2, 6); if (st === 'bun') px(g, h, x + 1, y - 3, 4, 3);
    if (st === 'afro') ell(g, h, x + 3, y + 1, 4, 4);
  } else if (view === 'side') {
    px(g, sd, x, y + 5, 4, 1); px(g, s, x + 6, y + 3, 1, 1);
    if (st !== 'bald') { px(g, h, x, y - 1, 6, 2); px(g, h, x - 1, y, 3, 4); px(g, shade(h, .18), x + 2, y - 1, 3, 1); } else px(g, h, x - 1, y + 3, 2, 2);
    if (st === 'long') px(g, h, x - 1, y + 3, 3, 6); if (st === 'bob') px(g, h, x - 1, y + 3, 3, 3); if (st === 'pony') { px(g, h, x - 3, y + 1, 2, 5); } if (st === 'bun') px(g, h, x - 3, y - 1, 3, 3); if (st === 'braid') px(g, h, x - 2, y + 3, 2, 7);
    if (st === 'afro') { ell(g, h, x + 2, y, 4, 3); px(g, h, x - 2, y, 3, 4); px(g, s, x + 3, y + 1, 3, 4); } if (st === 'shag') px(g, h, x + 4, y, 2, 2);
    px(g, '#1c1420', x + 4, y + 2, 1, 2); if (L.glasses) px(g, '#1c1420', x + 2, y + 2, 4, 1); if (L.beard) px(g, h, x + 2, y + 4, 4, 3);
    px(g, '#e08a78', x + 3, y + 4, 1, 1);
  } else {
    px(g, sd, x + 1, y + 5, 4, 1);
    if (st !== 'bald') { px(g, h, x, y - 1, 6, 2); px(g, h, x - 1, y, 1, 4); px(g, h, x + 6, y, 1, 4); px(g, shade(h, .18), x + 1, y - 1, 3, 1); } else { px(g, h, x - 1, y + 2, 1, 2); px(g, h, x + 6, y + 2, 1, 2); }
    if (st === 'long') { px(g, h, x - 1, y + 3, 2, 6); px(g, h, x + 5, y + 3, 2, 6); } if (st === 'bob') { px(g, h, x - 1, y + 3, 1, 3); px(g, h, x + 6, y + 3, 1, 3); } if (st === 'bun') px(g, h, x + 1, y - 3, 4, 2);
    if (st === 'afro') { ell(g, h, x + 2, y, 5, 4); px(g, s, x, y + 1, 6, 5); } if (st === 'braid') px(g, h, x + 5, y + 3, 2, 7); if (st === 'pony') px(g, h, x + 6, y + 1, 2, 5);
    px(g, '#1c1420', x + 1, y + 2, 1, 2); px(g, '#1c1420', x + 4, y + 2, 1, 2); px(g, '#e89a88', x, y + 4, 1, 1); px(g, '#e89a88', x + 5, y + 4, 1, 1);
    if (L.glasses) px(g, '#1c1420', x, y + 2, 6, 1); if (L.beard) { px(g, h, x, y + 4, 6, 2); px(g, h, x + 1, y + 6, 4, 2); }
  }
  if (L.ball) { if (view === 'side') px(g, '#e83a30', x + 6, y + 3, 2, 2); if (view === 'front') px(g, '#e83a30', x + 2, y + 3, 2, 2); }
  if (L.hat) hat(g, L, x, y, view);
}

/** view: side, front or back. legs: stand, 0-3 walking, sit, curb, kneel. arms: down, hold, up, wave0/1, hug, horn, drum0/1, clap0/1. */
function paint(g, L, view, legs, arms) {
  let [bh, lh] = SIZE[L.size]; const small = L.size === 'kid' || L.size === 'tot';
  if (legs === 'sit') lh = Math.min(lh, 4); if (legs === 'curb') lh = 2; if (legs === 'kneel') lh = 3;
  const hip = FY - lh, top = hip - bh, hy = top - 6, c = L.coat, cd = shade(c, -.22), cl = shade(c, .16), p = L.pants, pd = shade(p, -.25), sh = L.shoe;
  const leg = (col, x, dx, lift, side) => { const n = lh - lift; for (let i = 0; i < n; i++) px(g, L.shorts && i >= lh / 2 - .5 ? L.skin : col, x + Math.round(dx * i / Math.max(1, lh - 1)), hip + i, 3, 1); px(g, sh, x + dx, FY - 1 - lift, side ? 4 : 3, 1); };
  const f = typeof legs === 'number' ? legs : -1, st = small ? 2 : 3;
  if (view === 'side') {
    const bx = CX - 3;
    if (legs === 'sit' || legs === 'curb') { px(g, p, bx + 1, hip - 1, 8, 3); px(g, pd, bx + 6, hip + 1, 3, lh - 1); px(g, sh, bx + 6, FY - 1, 4, 1); }
    else if (legs === 'kneel') { px(g, pd, bx - 2, FY - 2, 6, 2); px(g, p, bx + 2, hip, 6, 2); px(g, p, bx + 6, hip, 2, 3); px(g, sh, bx + 6, FY - 1, 4, 1); }
    else if (f < 0) { leg(pd, bx + 1, 0, 0, 1); leg(p, bx + 2, 0, 0, 1); }
    else { const a = [st, 0, -st, 0][f], b = -a, la = f === 3 ? 1 : 0, lb = f === 1 ? 1 : 0; leg(pd, bx + 1, b, lb, 1); leg(p, bx + 2, a, la, 1); }
    if (L.skirt && f !== -2) { const sk = Math.min(lh - 2, 4); for (let i = 0; i < sk; i++) px(g, L.skirtC ?? cd, bx - (i >> 1), hip + i, 6 + (i >> 1) * 2, 1); }
    if (L.long || L.robe) px(g, cd, bx, hip, 6, L.robe ? lh - 1 : Math.min(3, lh - 1));
    px(g, c, bx, top, 6, bh); px(g, cd, bx, top, 2, bh); px(g, cl, bx + 4, top + 1, 1, bh - 2);
    if (L.gown) for (let i = 0; i < lh; i++) { const k = 1 + i * .45 | 0; px(g, i % 3 === 1 ? cl : c, bx - k, hip + i, 6 + k * 2, 1); px(g, cd, bx - k, hip + i, 2, 1); }
    if (L.cape) { px(g, L.cape, bx - 2, top + 1, 3, bh + 2); px(g, L.cape, bx - 3, top + 4, 2, bh); } if (L.tux) { px(g, '#f8f8fc', bx + 4, top + 1, 2, 4); px(g, L.tux, bx + 5, top + 1, 1, 1); } if (L.bones) for (let i = 1; i < bh; i += 2) px(g, '#f4f2ea', bx + 3, top + i, 3, 1);
    if (L.sash) { line(g, L.sash, bx, top + 1, bx + 5, top + bh - 2); } if (L.belt) px(g, L.belt, bx, hip - 2, 6, 1);
    if (L.scarf) { px(g, L.scarf, bx, top, 6, 1); px(g, L.scarf, bx - 1, top, 2, 3); } if (L.apron) px(g, '#f4efe4', bx + 3, top + 3, 3, bh);
    head(g, L, bx, hy, view);
    const ax = bx + 2, ay = top + 1, al = Math.max(3, bh - 3), sl = cd, hand = L.glove ?? L.skin, fo = L.bare ? shade(L.skin, -.08) : cd;
    if (arms === 'down') { const s = f < 0 ? 0 : [-2, 0, 2, 0][f]; for (let i = 0; i < al; i++) px(g, i < 2 ? sl : fo, ax + Math.round(s * i / al), ay + i, 2, 1); px(g, hand, ax + s, ay + al, 2, 1); }
    else if (arms === 'hold') { px(g, sl, ax, ay, 2, 3); px(g, fo, ax + 1, ay + 2, 4, 2); px(g, hand, ax + 5, ay + 2, 2, 2); }
    else if (arms === 'horn') { px(g, fo, ax + 1, ay, 4, 2); px(g, sl, ax + 1, ay, 2, 2); px(g, hand, ax + 5, ay - 1, 2, 2); }
    else if (arms === 'hug') { px(g, sl, ax, ay + 1, 7, 2); px(g, hand, ax + 6, ay + 1, 2, 2); }
    else if (arms.startsWith('drum')) { px(g, sl, ax, ay, 2, 3); px(g, sl, ax + 1, ay + 2, 3, 2); px(g, '#e8d8b0', ax + 4, ay + (arms === 'drum0' ? 1 : 3), 4, 1); }
    else if (arms.startsWith('clap')) { px(g, sl, ax, ay, 2, 2); px(g, sl, ax + 1, ay + 1, 4, 2); px(g, hand, ax + (arms === 'clap0' ? 5 : 4), ay, 2, 3); }
    else { const w = arms === 'wave1' ? 2 : 0; px(g, fo, ax + 1, ay - 4, 2, 4); px(g, sl, ax + 1, ay, 2, 2); px(g, hand, ax + 1 + w, ay - 6, 2, 2); }
  } else {
    const bx = CX - 4, back = view === 'back';
    if (legs === 'sit' || legs === 'curb') { if (!back) { px(g, p, bx + 1, hip, 3, lh); px(g, p, bx + 5, hip, 3, lh); px(g, shade(p, .15), bx + 1, hip, 3, 1); px(g, shade(p, .15), bx + 5, hip, 3, 1); px(g, sh, bx + 1, FY - 1, 3, 1); px(g, sh, bx + 5, FY - 1, 3, 1); } else px(g, pd, bx, hip, 8, lh); }
    else { const la = f === 1 ? 1 : f === 0 ? 1 : 0, lb = f === 3 || f === 2 ? 1 : 0; if (lh > 1) { leg(p, bx + 1, 0, la); leg(pd, bx + 4, 0, lb); } }
    if (L.skirt) { const sk = Math.min(lh - 2, 4); for (let i = 0; i < sk; i++) px(g, L.skirtC ?? cd, bx - (i >> 1), hip + i, 8 + (i >> 1) * 2, 1); }
    if (L.long || L.robe) px(g, cd, bx, hip, 8, L.robe ? lh - 1 : Math.min(3, lh - 1));
    px(g, c, bx, top, 8, bh); px(g, cd, bx + 6, top, 2, bh); px(g, cl, bx + 1, top + 1, 1, bh - 2);
    if (!back) { px(g, cd, bx + 4, top + 1, 1, bh - 1); if (L.buttons) for (let i = 1; i < bh - 1; i += 2) px(g, L.buttons, bx + 3, top + i, 1, 1); if (L.apron) px(g, '#f4efe4', bx + 1, top + 3, 6, bh); }
    if (L.gown) for (let i = 0; i < lh; i++) { const k = i * .45 | 0; px(g, i % 3 === 1 ? cl : c, bx - k, hip + i, 8 + k * 2, 1); px(g, cd, bx + 6 + k, hip + i, 2, 1); }
    if (L.cape && back) { px(g, L.cape, bx - 1, top + 1, 10, bh + 3); } if (L.tux && !back) { px(g, '#f8f8fc', bx + 3, top + 1, 2, 5); px(g, L.tux, bx + 2, top, 4, 1); px(g, L.tux, bx + 6, top + 3, 1, 1); } if (L.bones && !back) { for (let i = 1; i < bh; i += 2) px(g, '#f4f2ea', bx + 2, top + i, 4, 1); px(g, '#f4f2ea', bx + 2, hip + 1, 1, lh - 2); px(g, '#f4f2ea', bx + 5, hip + 1, 1, lh - 2); } if (L.corsage && !back) px(g, '#f8f4ea', bx - 2, top + bh - 3, 2, 2);
    if (L.sash) line(g, L.sash, bx, top + 1, bx + 7, top + bh - 2); if (L.belt) px(g, L.belt, bx, hip - 2, 8, 1);
    if (L.scarf) { px(g, L.scarf, bx + 1, top, 6, 1); if (!back) px(g, L.scarf, bx + 5, top, 2, 4); }
    const al = Math.max(3, bh - 2), hand = L.glove ?? L.skin, fo = L.bare ? shade(L.skin, -.08) : cd, sw = f < 0 ? 0 : f < 2 ? 1 : -1;
    const arm = (x, s) => { px(g, fo, x, top + 1, 2, al - 1 + s); px(g, cd, x, top + 1, 2, 2); px(g, hand, x, top + al + s, 2, 1); };
    const lift = (x, w = 0) => { px(g, fo, x, top - 3, 2, 3); px(g, cd, x, top, 2, 2); px(g, hand, x + w, top - 5, 2, 2); };
    const behind = back; if (behind) head(g, L, bx + 1, hy, view);
    if (arms === 'down') { arm(bx - 2, sw); arm(bx + 8, -sw); }
    else if (arms === 'hold' || arms === 'hug') { if (!back) { px(g, cd, bx - 1, top + 1, 2, 3); px(g, cd, bx + 7, top + 1, 2, 3); px(g, cd, bx, top + 3, 8, 2); px(g, hand, bx + 3, top + 3, 2, 2); } else { arm(bx - 1, -2); arm(bx + 7, -2); } }
    else if (arms.startsWith('wave')) { arm(bx - 2, 0); lift(bx + 8, arms === 'wave1' ? 2 : 0); }
    else if (arms.startsWith('clap')) { const k = arms === 'clap0' ? 0 : 1; if (!back) { px(g, cd, bx - 1, top + 1, 2, 2); px(g, cd, bx + 7, top + 1, 2, 2); px(g, hand, bx + 2 - k, top + 2, 2, 2); px(g, hand, bx + 4 + k, top + 2, 2, 2); } else { arm(bx - 1, -2 - k); arm(bx + 7, -2 - k); } }
    else if (arms === 'sing') { if (!back) { px(g, cd, bx - 1, top + 1, 2, 3); px(g, cd, bx + 7, top + 1, 2, 3); px(g, '#8c2a2a', bx, top + 2, 4, 3); px(g, '#f4efe4', bx + 1, top + 2, 2, 2); px(g, '#8c2a2a', bx + 4, top + 2, 4, 3); px(g, '#f4efe4', bx + 5, top + 2, 2, 2); } }
    else { lift(bx - 2); lift(bx + 8); }
    if (!behind) head(g, L, bx + 1, hy, view);
    if (arms === 'sing' && !back) px(g, '#5a2020', bx + 3, hy + 4, 2, 1);
  }
}
export function sprite(L, view, legs, arms) {
  const k = view + legs + arms; let c = L.cache.get(k);
  if (!c) { let g;[c, g] = canvas(CW, CH); paint(g, L, view, legs, arms); outline(c); L.cache.set(k, c); }
  return c;
}
export const heightOf = L => { const [b, l] = SIZE[L.size]; return b + l + 7; };
/** Draws someone with their feet at x, y. */
export function person(g, L, x, y, { view = 'front', dir = 1, legs = 'stand', arms = 'down', tilt = 0 } = {}) {
  const s = sprite(L, view, legs, arms); x = Math.round(x); y = Math.round(y);
  if (tilt) { g.save(); g.translate(x, y - 3); g.rotate(tilt * Math.PI / 2); g.drawImage(s, -CX, -FY + 4); g.restore(); }
  else if (dir < 0) { g.save(); g.translate(x, y); g.scale(-1, 1); g.drawImage(s, -CX, -FY); g.restore(); }
  else g.drawImage(s, x - CX, y - FY);
}

/** Things people carry. x, y are the feet; h is how high the hands are. */
export function carry(g, item, a, t) {
  if (a.view === 'back' && (item === 'camera' || item === 'phone') && a.arms === 'up') { const Y = Math.round(a.y - heightOf(a.look)) - 3; px(g, '#1c1824', a.x - 3, Y, 6, 4); px(g, '#9ad0f0', a.x - 2, Y + 1, 4, 2); return; }
  const x = Math.round(a.x), d = a.view === 'side' ? a.dir : 1, kid = a.look.size === 'kid' || a.look.size === 'tot', y = Math.round(a.y - (a.z || 0)), h = y - (kid ? 7 : 11) + (a.legs === 'sit' ? 2 : 0), hx = x + d * (a.view === 'side' ? 6 : 4);
  if (a.view === 'back' && !['balloon', 'bags', 'bag', 'flag', 'sign', 'glow', 'pinkballoon', 'pail'].includes(item)) return;
  switch (item) {
    case 'bag': px(g, a.look.bagC ??= pick(['#d8372f', '#3f8a5a', '#e8dcc4', '#d86a9a', '#4a7ac0']), x - d * 6 - 2, h + 3, 5, 6); px(g, '#f8f4ea', x - d * 6 - 2, h + 5, 5, 1); px(g, '#4a3a30', x - d * 6 - 1, h + 1, 3, 1); break;
    case 'bags': for (const k of [-7, 6]) { px(g, k < 0 ? '#d8372f' : '#3f8a5a', x + k - 2, h + 3, 5, 6); px(g, '#f2c53d', x + k, h + 3, 1, 6); px(g, '#4a3a30', x + k - 1, h + 1, 3, 1); } break;
    case 'cup': px(g, '#f8f4ea', hx - 1, h - 2, 3, 4); px(g, '#c8302a', hx - 1, h, 3, 1); if ((t * 2 + a.look.id) % 2 < 1) px(g, '#ffffff88', hx, h - 5 - (t * 3 % 2), 1, 2); break;
    case 'cone': px(g, '#d8a050', hx, h - 1, 2, 3); ell(g, a.look.iceC ??= pick(['#f8c8d4', '#fff4dc', '#a8e0c0', '#8a5a3c']), hx, h - 3, 2, 2); break;
    case 'cone2': px(g, '#d8a050', hx, h - 1, 2, 3); ell(g, '#f8c8d4', hx, h - 3, 2, 2); ell(g, '#fff4dc', hx, h - 6, 2, 2); px(g, '#d8372f', hx, h - 9, 1, 1); break;
    case 'treat': px(g, '#e8c890', hx - 1, h - 1, 4, 2); px(g, '#b87a40', hx - 1, h, 4, 1); break;
    case 'book': px(g, '#f8f4ea', hx - 2, h - 2, 5, 4); px(g, '#3a5a8a', hx - 2, h + 1, 5, 1); break;
    case 'phone': px(g, '#1c1824', hx, h - 3, 2, 3); px(g, '#9ad0f0', hx, h - 3, 1, 2); break;
    case 'cane': candyCane(g, hx, h - 3); break;
    case 'gift': gift(g, hx - 3, h - 2, '#d8372f', '#f8f4ea'); break;
    case 'gifts': gift(g, hx - 4, h - 1, '#d8372f', '#f2c53d'); gift(g, hx - 3, h - 7, '#3f8a5a', '#f8f4ea'); gift(g, hx - 4, h - 13, '#4a7ac0', '#f8f4ea'); break;
    case 'mitten': px(g, '#d8372f', hx, h - 1, 3, 4); px(g, '#f8f4ea', hx, h + 2, 3, 1); break;
    case 'duffel': px(g, '#5a6a44', x - d * 5 - 4, h + 2, 8, 5); px(g, '#7a8a5c', x - d * 5 - 4, h + 2, 8, 1); break;
    case 'broom': line(g, '#a8784a', hx - d * 3, h - 6, hx + d * 4, y - 3); px(g, '#e0b860', hx + d * 4 - 2, y - 4, 5, 3); break;
    case 'paper': px(g, '#f4f0e4', hx - 3, h - 3, 7, 5); px(g, '#8a8890', hx - 2, h - 2, 5, 1); px(g, '#8a8890', hx - 2, h, 4, 1); break;
    case 'flag': { const hy = a.arms === 'down' ? h : h - 8; line(g, '#e8d8b0', hx, hy + 3, hx, hy - 7); for (let k = 0; k < 8; k++) for (let j = 0; j < 5; j++) px(g, k < 4 && j < 3 ? ((j + k) % 2 ? '#f4efe4' : '#2a3a8a') : j % 2 ? '#f4efe4' : '#d02a30', hx + d * (k + 1), hy - 7 + j + Math.round(Math.sin(t * 5 - k * .7 + a.look.id) * .7)); break; }
    case 'sign': { const s = a.look.sign ??= pick(['LOVE', 'PEACE', 'UNITY', 'HOPE', 'VOTE', 'JUSTICE']), w = s.length * 4 + 5; line(g, '#a8784a', hx, h + 2, hx, h - 12); px(g, '#2a2038', hx - (w >> 1) - 1, h - 24, w + 2, 12); px(g, a.look.signC ??= pick(['#f8f4ea', '#f2d060', '#f8c8b8', '#b8e0c8']), hx - (w >> 1), h - 23, w, 10); text(g, s, hx + 1, h - 20, '#3a1c4a', 1, true); break; }
    case 'pail': px(g, '#e8741a', hx - 2, h + 1, 5, 4); px(g, '#1c1420', hx - 1, h + 2); px(g, '#1c1420', hx + 1, h + 2); px(g, '#1c1420', hx - 1, h - 1, 3, 1); break;
    case 'glow': { const c = a.look.glowC ??= pick(['#4affb0', '#ff5ac8', '#5ac8ff', '#f8ff5a']), k = a.arms === 'cheer' || a.arms.startsWith('wave') ? -12 : -3; px(g, c, hx, h + k, 1, 6); px(g, '#ffffff', hx, h + k + 1, 1, 3); break; }
    case 'camera': px(g, '#1c1824', hx - 2, h - 5, 6, 4); px(g, '#9ad0f0', hx, h - 4, 2, 2); px(g, '#f4f0e4', hx + 3, h - 6, 1, 1); break;
    case 'plate': px(g, '#f8f4ea', hx - 2, h, 6, 1); px(g, a.look.foodC ??= pick(['#e8942a', '#d85a2a', '#e8c050']), hx - 1, h - 2, 4, 2); px(g, '#f4f0e0', hx + 1, h - 2, 2, 1); px(g, '#4a9a4a', hx, h - 2); break;
    case 'taco': px(g, '#e8c060', hx - 1, h - 1, 5, 2); px(g, '#4a9a4a', hx, h - 2, 3, 1); break;
    case 'melon': px(g, '#e84a4a', hx - 2, h - 2, 6, 2); px(g, '#3a8a3a', hx - 2, h, 6, 1); px(g, '#1c1420', hx, h - 1); break;
    case 'candle': px(g, '#f8f0dc', hx, h - 2, 1, 4); px(g, '#ffd060', hx, h - 4 - (Math.floor(t * 6 + a.look.id) & 1), 1, 2); px(g, '#f4f0e8', hx - 1, h, 3, 1); break;
    case 'pinkballoon': { const bx = hx + Math.round(Math.sin(t * 1.3 + a.look.id) * 1.5), by = h - 21; line(g, '#d8d4e0', hx, h, bx, by + 4); ell(g, '#d04a88', bx, by, 4, 5); ell(g, '#f88ab8', bx, by, 3, 4); px(g, '#ffffffcc', bx - 2, by - 2, 1, 2); break; }
    case 'ribbon': px(g, '#ff70b0', hx, h - 4, 3, 3); px(g, '#ff70b0', hx, h, 1, 2); px(g, '#ff70b0', hx + 2, h, 1, 2); break;
    case 'balloon': case 'balloons': {
      const list = item === 'balloon' ? [[0, a.look.balC ??= pick(['#e8483e', '#f2c53d', '#5aa8e0', '#e87ab0'])]] : [[-7, '#e8483e'], [0, '#f2c53d'], [6, '#5aa8e0'], [-3, '#6ac080'], [4, '#e87ab0']];
      for (const [i, [k, c]] of list.entries()) { const bx = hx + k + Math.round(Math.sin(t * 1.3 + i + a.look.id) * 1.5), by = h - 20 - (i % 2) * 5; line(g, '#d8d4e0', hx, h, bx, by + 4); ell(g, shade(c, -.3), bx, by, 4, 5); ell(g, c, bx, by, 3, 4); px(g, '#ffffffcc', bx - 2, by - 2, 1, 2); }
    }
  }
}
export function candyCane(g, x, y) { px(g, '#f8f4ea', x, y, 1, 5); px(g, '#f8f4ea', x, y - 1, 3, 1); px(g, '#f8f4ea', x + 2, y, 1, 1); px(g, '#d8302a', x, y + 1); px(g, '#d8302a', x, y + 3); px(g, '#d8302a', x + 1, y - 1); }
export function gift(g, x, y, c, r) { px(g, shade(c, -.45), x - 1, y - 1, 9, 8); px(g, c, x, y, 7, 6); px(g, r, x + 3, y, 1, 6); px(g, r, x + 2, y - 1, 3, 1); }

const ICON = {
  heart: ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'], note: ['..##', '..#.', '..#.', '###.', '###.'], '!': ['##', '##', '##', '..', '##'], '?': ['###.', '..##', '.##.', '....', '.##.'],
  star: ['...#...', '..###..', '#######', '.#####.', '.##.##.'], tear: ['.#.', '###', '###', '.#.'], zz: ['###.', '.#..', '###.'], dots: ['#.#.#'],
};
const ICOL = { heart: '#f0506a', note: '#f8f4ea', '!': '#ffd040', '?': '#ffd040', star: '#ffe070', tear: '#7ac8f0', zz: '#c8d0f0', dots: '#f8f4ea' };
export function icon(g, k, x, y, c = ICOL[k]) {
  const r = ICON[k]; x = Math.round(x - r[0].length / 2); y = Math.round(y);
  for (const [o, col] of [[1, '#241a30'], [0, c]]) r.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '#') o ? px(g, col, x + i - 1, y + j - 1, 3, 3) : px(g, col, x + i, y + j); });
}
