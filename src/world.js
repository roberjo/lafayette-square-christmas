// Everyone on the square: where they can walk, what they feel like doing, and the traffic.
// Each person is run by a generator: `yield 2` waits two seconds, `yield () => test` waits until something is true.
import { R, RI, pick, chance, clamp, smooth } from './util.js';
import { look, person, carry, icon, heightOf } from './people.js';
import { pigeon, squirrel, dog, drawCar, carSprite, carriage } from './props.js';
import { W, DAY0, DAY1, PARADE, PARADE_END, rate, switches, dark } from './clock.js';
import { FX, FY, ring } from './town.js';
import { day, xmas, cold, hot, between, showAt } from './year.js';
import { TRUCKS, BANDS, DRESS, POSE, gear, lawnChair, shell } from './festival.js';
import { buildParade, unitX, running, ROAD, BUCKET, SPEED } from './parade.js';

let w; // the world, for people to look around
// ---------- Where feet can go ----------
const N = [], E = [];
const node = (x, y) => { N.push({ x, y }); E.push([]); return N.length - 1; };
const join = (...ids) => { for (let i = 1; i < ids.length; i++) { const a = ids[i - 1], b = ids[i], d = Math.hypot(N[a].x - N[b].x, (N[a].y - N[b].y) * 1.4); E[a].push([b, d]); E[b].push([a, d]); } };
const row = (xs, y) => { const r = xs.map(x => node(x, y)); join(...r); return r; };
const back = row([-14, 130, 276, 344, 420, 500, 600, 680, 770, 860, 960, 1050, 1130, 1230, 1320, 1400, 1490, 1570, 1644, 1780, W + 14], 311);
const top = row([343, 460, 600, 780, 960, 1140, 1320, 1460, 1577], 368), mid = row([343, 420, 520, 600, 735, 850], 425), mid2 = row([1070, 1185, 1320, 1400, 1500, 1577], 425);
const bot = row([343, 460, 600, 700, 830, 960, 1090, 1220, 1320, 1460, 1577], 478), near = row([-14, 130, 300, 450, 600, 780, 960, 1140, 1320, 1470, 1620, 1790, W + 14], 562);
const west = row([-14, 60, 140, 210, 258], 470), east = row([1662, 1720, 1790, 1860, W + 14], 472);
const street = row([350, 460, 600, 740, 960, 1180, 1320, 1460, 1570], 526); const STREET = new Set(street);
const ringN = Array.from({ length: 12 }, (_, i) => node(FX + Math.cos(i / 12 * 6.2832) * 98, FY + 1 + Math.sin(i / 12 * 6.2832) * 41)); join(...ringN, ringN[0]);
join(back[6], top[2]); join(back[10], top[4]); join(back[14], top[6]); join(top[0], mid[0], bot[0]); join(top[8], mid2[5], bot[10]); join(top[2], mid[3], bot[2]); join(top[6], mid2[2], bot[8]);
join(mid[5], ringN[6]); join(mid2[0], ringN[0]); join(top[4], ringN[9]); join(bot[5], ringN[3]); join(bot[2], near[4]); join(bot[5], near[6]); join(bot[8], near[8]); join(bot[2], street[2], near[4]); join(bot[5], street[4], near[6]); join(bot[8], street[6], near[8]); join(west[4], bot[0]); join(east[0], bot[10]); join(back[2], back[3]);
const closest = (x, y) => { let b = 0, d = Infinity; N.forEach((n, i) => { if (STREET.has(i) && !w?.closed) return; const q = Math.hypot(n.x - x, (n.y - y) * 2.2); if (q < d) { d = q; b = i; } }); return b; };
function route(x0, y0, x1, y1) {
  if (Math.hypot(x1 - x0, (y1 - y0) * 2) < 46) return [{ x: x1, y: y1 }];
  const a = closest(x0, y0), b = closest(x1, y1), D = N.map(() => Infinity), prev = [], open = new Set([a]); D[a] = 0;
  while (open.size) { let u = -1; for (const i of open) if (u < 0 || D[i] < D[u]) u = i; open.delete(u); if (u === b) break; for (const [v, c] of E[u]) if ((!STREET.has(v) || w.closed) && D[u] + c < D[v]) { D[v] = D[u] + c; prev[v] = u; open.add(v); } }
  const p = []; for (let i = b; i !== undefined; i = prev[i]) p.unshift({ x: N[i].x, y: N[i].y });
  const back = (p, x, y) => p.length > 1 && (p[0].x - x) * (p[1].x - p[0].x) < 0 && Math.abs(p[0].y - p[1].y) < 3 && Math.abs(y - p[0].y) < 14; // don't double back to reach the first or last corner
  if (back(p, x0, y0)) p.shift(); p.reverse(); if (back(p, x1, y1)) p.shift(); p.reverse(); p.push({ x: x1, y: y1 }); return p;
}

// ---------- Tasks ----------
class Task {
  constructor(gen) { this.gen = gen; this.wait = 0; this.until = null; this.done = false; }
  tick(dt) { if (this.done) return; if (this.wait > 0) { this.wait -= dt; return; } if (this.until) { if (!this.until()) return; this.until = null; } const r = this.gen.next(); if (r.done) { this.done = true; return; } if (typeof r.value === 'number') this.wait = r.value; else if (typeof r.value === 'function') this.until = r.value; }
}

const CHAIRS = {}, SEATS = ['#3a6ab0', '#c8443a', '#3a8a5a', '#8a5ab0', '#d88a2a'];
export class Actor {
  constructor(l, x, y, o = {}) { Object.assign(this, { look: l, x, y, z: 0, view: 'front', dir: 1, legs: 'stand', arms: 'down', tilt: 0, item: null, sp: l.size === 'old' ? R(10, 13) : l.size === 'kid' ? R(15, 19) : R(14, 18), step: R(0, 9), ox: R(-4, 4), oy: R(-4, 4), task: null, hidden: false, gone: false, icon: null, iconT: 0 }, o); }
  think(gen) { this.task = new Task(gen); return this; }
  say(k, s = 2) { this.icon = k; this.iconT = s; this.iconS = s; return this; }
  face(x, y = this.y) { const dx = x - this.x, dy = y - this.y; if (Math.abs(dx) > Math.abs(dy) * 1.2) { this.view = 'side'; this.dir = dx < 0 ? -1 : 1; } else this.view = dy > 0 ? 'front' : 'back'; return this; }
  pose(view, legs = 'stand', arms = 'down') { this.view = view; this.legs = legs; this.arms = arms; return this; }
  *walk(x, y, pace = 1) {
    for (;;) {
      const dx = x - this.x, dy = y - this.y, d = Math.hypot(dx, dy * 1.3), s = this.sp * pace * w.dt; if (d <= s || d < .5) { this.x = x; this.y = y; break; }
      this.x += dx / d * s; this.y += dy / d * s; this.step += s; if (Math.abs(dx) > Math.abs(dy) * .7) { this.view = 'side'; this.dir = dx < 0 ? -1 : 1; } else this.view = dy > 0 ? 'front' : 'back';
      this.legs = Math.floor(this.step / (pace > 1.6 ? 5 : 3.6)) & 3; yield 0;
    }
    this.legs = 'stand';
  }
  *go(x, y, pace = 1) { const p = route(this.x, this.y, x, y); for (let i = 0; i < p.length; i++) { const last = i === p.length - 1; yield* this.walk(p[i].x + (last ? 0 : this.ox), p[i].y + (last ? 0 : this.oy), pace); } }
  draw(g, t) {
    if (this.hidden) return; const y = this.y - this.z; let arms = this.arms; if (arms === 'wave' || arms === 'clap') arms += Math.floor(t * (arms === 'wave' ? 4 : 6) + this.look.id) & 1; if (this.item && arms === 'down' && !['pail', 'bag', 'bags', 'duffel'].includes(this.item)) arms = 'hold'; if (arms === 'cheer') { arms = 'up'; }
    if (this.seat) { const c = CHAIRS[this.seat] ??= lawnChair(this.seat); g.drawImage(c.img, Math.round(this.x) - c.ax, Math.round(this.y) + 1 - c.ay); }
    person(g, this.look, this.x, y + (this.arms === 'cheer' ? -Math.abs(Math.sin(t * 5 + this.look.id)) * 2.5 : 0), { view: this.view, dir: this.dir, legs: this.legs, arms, tilt: this.tilt });
    if (this.play) gear(g, this.play, this.x, y, t, this); if (this.item && !this.tilt) carry(g, this.item, this, t);
  }
}

// ---------- Places to do things ----------
const spotsFresh = () => ({
  bench: [[700, 440], [520, 418], [420, 446], [1240, 446], [1400, 418], [1500, 446], [884, 383], [1036, 383]].map(([x, y]) => ({ x, y })),
  rim: Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * Math.PI + .35; return { x: FX + Math.cos(a) * 90, y: FY + 3 + Math.sin(a) * 37 }; }),
  tree: [[700, 434], [722, 440], [748, 440], [772, 434]].map(([x, y]) => ({ x, y })), sing: [[1150, 436], [1172, 441], [1196, 441], [1222, 436]].map(([x, y]) => ({ x, y })),
  cocoa: [[784, 466], [768, 468], [752, 467]].map(([x, y]) => ({ x, y })), pecan: [[1124, 466], [1140, 468], [1156, 467]].map(([x, y]) => ({ x, y })),
  table: [[52, 474], [104, 474], [156, 474], [1786, 476], [1836, 476], [1888, 476], [598, 317], [650, 317], [520, 316]].map(([x, y]) => ({ x, y })),
  small: [], lawn: LAWN.map(p => ({ ...p })), stand: STAND.map(p => ({ ...p })), fest: FEST.flatMap(x => [-14, 0, 14].map(k => ({ x: x + k, y: 538 }))),
  ...Object.fromEntries(trucksToday().map(([k, x]) => ['q' + k, [0, 1, 2, 3].map(i => ({ x: x - 14 + i * 11, y: 521 + (i % 2) * 3 }))])),
});
const LAWN = []; for (let j = 0; j < 5; j++) for (let i = 0; i < 13; i++) { const x = 1152 + i * 13 + (j % 2) * 6, y = 442 + j * 9; if (Math.abs(x - 1240) < 24 && y < 452 || x < 1164 && y < 462) continue; LAWN.push({ x, y }); }
const STAND = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 27; i++) STAND.push({ x: 1052 + i * 14 + (j % 2) * 7, y: 494 + j * 10 });
export const FEST = [700, 780, 1140, 1220];
/** Which trucks are parked where. */
export const trucksToday = () => !day.trucks ? [] : day.sweetland ? [['curry', 410], ['taco', 530], ['bbq', 660], ['snow', 790]] : day.id === 'plain' ? [['curry', 440], ['taco', 1440]] : [['curry', 410], ['taco', 530], ['bbq', 1390], ['snow', 1510]];
export const SMALL = [[378, 0], [432, 1], [486, 2], [546, 3], [660, 4], [890, 8], [1030, 9], [1258, 5], [1374, 6], [1434, 7], [1488, 1], [1542, 0]];
const SHOPS = [['boutique', 'bags', 5], ['coffee', 'cup', 5], ['toys', 'bag', 6], ['ice', 'cone', 5], ['books', 'bag', 5], ['bakery', 'treat', 5], ['antiques', 'bags', 3], ['museum', null, 3], ['brewery', null, 2], ['barber', null, 1], ['diner', null, 3], ['dinner', null, 2], ['hotel', null, 2], ['theatre', null, 1], ['church', null, 1]];
const open = { boutique: [10, 20], coffee: [6.8, 21], toys: [9, 22], ice: [11, 22.5], books: [9, 21.5], bakery: [6.8, 20], antiques: [10, 18], museum: [10, 17], brewery: [12, 23.5], barber: [9, 17], diner: [7, 22], dinner: [11, 23], hotel: [0, 31], theatre: [17, 23.2], church: [9, 20.6] };
const isOpen = id => w.h >= open[id][0] && w.h < open[id][1];

// Thoughts you get by tapping someone
const THOUGHTS = {
  kid: ['Has eaten three candy canes. Is about to ask for a fourth.', 'Wrote “a horse” on the list. Just that.', 'Counting every red car. Nineteen so far.', 'Not cold. Has said so four times.', 'Is nearly sure that was an elf.', 'Saving one mint for Grandmama.'],
  tot: ['Would like to be carried now.', 'Has just discovered pigeons.', 'Lost a shoe. Doesn’t mind.'],
  old: ['Married on this square in 1968. It rained.', 'Walks one lap for the heart and one for the gossip.', 'Remembers when the Kress store had a lunch counter.', 'Has a peppermint for every child who says hello.', 'Came to hear the bells.', 'Still has the same coat from that first winter.'],
  teen: ['Told everyone this would be boring. Is having a lovely time.', 'Waiting to see if a certain clarinet player walks by.', 'Has thirty-one dollars and six people to shop for.'],
  adult: ['Bought one gift for somebody else and two to keep.', 'Left the phone in the car on purpose.', 'Moved away for ten years. Came back for this.', 'Promised to be quick. That was two hours ago.', 'Humming something and can’t think what.', 'Took the long way around, just to walk past the tree.', 'Deciding between pecan pie and pecan pie.', 'Parked a mile away and isn’t even mad.', 'Hiding a bicycle at a neighbor’s house until Christmas.', 'Has the good scissors and the bad tape.'],
};

const ANYDAY = {
  kid: ['Counting every red car. Nineteen so far.', 'Is nearly sure that statue moved.', 'Has eaten a hot dog. Is about to ask for another.', 'Wants to know how deep the fountain is.', 'Not tired. Has said so four times.'],
  tot: ['Would like to be carried now.', 'Has just discovered pigeons.', 'Lost a shoe. Doesn’t mind.'],
  old: ['Married on this square in 1968. It rained.', 'Walks one lap for the heart and one for the gossip.', 'Has a peppermint for every child who says hello.', 'Remembers when the Kress store had a lunch counter.', 'Came to hear the bells.'],
  teen: ['Told everyone this would be boring. Is having a lovely time.', 'Waiting to see if a certain clarinet player walks by.', 'Has eleven dollars and a plan.'],
  adult: ['Left the phone in the car on purpose.', 'Moved away for ten years. Came back for this.', 'Humming something and can’t think what.', 'Parked a mile away and isn’t even mad.', 'Promised to be quick. That was two hours ago.', 'Took the long way around, just to walk past the fountain.'],
};
function thoughtFor(a) { const k = a.look.size, own = (day.thoughts ?? []).filter(l => { const m = l.match(/^(old|kid|teen):/); return m ? m[1] === k : k !== 'kid' && k !== 'tot'; }).map(l => l.replace(/^(old|kid|teen):/, '')); if (a.gala === 'teen') return pick(['Practiced the dance in the kitchen all week.', 'Was told to smile naturally. Has forgotten how.', 'Can’t believe it’s actually tonight.', 'The shoes were a mistake. The outfit was not.']); if (a.gala) return pick(['Has taken two hundred pictures. Two are in focus.', 'Cried in the car so as not to cry here. Cried here.', 'Taught somebody to drive last year. Can’t look.']); return own.length && chance(.6) ? pick(own) : pick((xmas() ? THOUGHTS : ANYDAY)[k]); }

// ---------- What people do ----------
function* take(a, kind) { const free = w.spots[kind].filter(s => !s.by || s.by.gone); if (!free.length) return null; const s = pick(free); s.by = a; a.spot = s; return s; }
const free = a => { if (a.spot) { a.spot.by = null; a.spot = null; } };
const ACTS = {
  *shop(a) {
    const list = SHOPS.filter(([id]) => isOpen(id)); let n = R(0, list.reduce((s, x) => s + x[2], 0)), s = list[0]; for (const x of list) { n -= x[2]; if (n <= 0) { s = x; break; } }
    const d = w.doors[s[0]]; if (!d) return; yield* a.go(d.x - R(12, 20), d.y + 4); if (chance(.6)) { a.pose('back'); yield R(2, 5); if (chance(.3)) a.say('star', 1.5); }
    yield* a.walk(d.x, d.y - 3); a.hidden = true; a.inside = true; yield R(5, 16); a.hidden = false; a.inside = false; if (s[1]) { a.item = s[1]; for (const f of a.pals ?? []) if (chance(.6) && s[1] !== 'bags') f.item = s[1]; } yield* a.walk(d.x, d.y + 6);
  },
  *bench(a) { const s = yield* take(a, 'bench'); if (!s) return; yield* a.go(s.x - 8, s.y + 6); a.x = s.x - 8; a.y = s.y + 1; a.pose('front', 'sit'); if (!a.item && chance(.6)) a.item = pick(['book', 'phone', 'paper']); yield R(10, 26); if (['book', 'phone', 'paper'].includes(a.item)) a.item = null; a.pose('front'); a.y = s.y + 7; free(a); },
  *rim(a) { const s = yield* take(a, 'rim'); if (!s) return; yield* a.go(s.x, s.y); a.face(FX, FY - 30); if (a.y > FY + 8) a.view = 'back'; yield R(3, 7); if (chance(.4)) { a.arms = 'up'; w.coin(a); yield .6; a.arms = 'down'; yield 2; a.say(chance(.5) ? 'heart' : 'star'); } yield R(2, 5); free(a); },
  *tree(a) { const s = yield* take(a, 'tree'); if (!s) return; yield* a.go(s.x, s.y); a.pose('back'); yield R(4, 10); if (chance(.35)) { a.pose('front', 'stand', 'wave'); a.say('heart', 2); yield 2.5; } a.arms = 'down'; free(a); },
  *small(a) { const s = pick(SMALL); yield* a.go(s[0] + R(-8, 8), 479); a.pose('back'); yield R(3, 6); if (chance(.25)) a.say('star', 1.5); },
  *cocoa(a, kind = 'cocoa') { const s = yield* take(a, kind); if (!s) return; yield* a.go(s.x, s.y); a.pose('side'); a.dir = kind === 'cocoa' ? 1 : -1; yield R(3, 7); a.item = kind === 'cocoa' ? 'cup' : 'treat'; for (const f of a.pals ?? []) f.item = a.item; yield 1; free(a); },
  *pecan(a) { yield* ACTS.cocoa(a, 'pecan'); },
  *sing(a) { const s = yield* take(a, 'sing'); if (!s) return; yield* a.go(s.x, s.y); a.pose('back'); yield R(8, 16); a.arms = 'clap'; yield 2; a.arms = 'down'; free(a); },
  *table(a) { const s = yield* take(a, 'table'); if (!s) return; yield* a.go(s.x - 14, s.y + 4); a.x = s.x - 13; a.y = s.y; a.pose('side', 'sit'); a.dir = 1; a.table = s; for (let i = RI(3, 6); i--;) { yield R(3, 6); a.arms = 'hold'; yield 1; a.arms = 'down'; if (chance(.2)) a.say(pick(['heart', 'note', 'dots']), 1.6); } a.table = null; a.pose('front'); a.y = s.y + 5; free(a); },
  *ride(a) { if (!w.coach || w.coach.riders.length || w.coach.want || w.h > 22.3) return; const c = w.coach; c.want = a; yield* a.go(1078, 481); a.pose('front'); for (let i = 0; i < 90 && !(c.state === 'stop' && c.atStop); i++) yield 1; if (c.state !== 'stop') { c.want = null; return; } const f = (a.pals ?? []).find(p => !p.hidden); c.riders = [a.look, ...(f ? [f.look] : [])]; c.wave = true; a.hidden = true; a.inside = true; yield 1; c.go = true; yield () => c.atStop && c.lap; c.lap = false; a.x = 1078; a.y = 481; a.hidden = false; a.inside = false; c.riders = []; c.want = null; a.say('heart', 2.5); yield 1; },
  *lawn(a) { // a chair, a blanket's worth of grass, and whatever's on stage
    const s = yield* take(a, 'lawn'); if (!s) return yield* ACTS.stand(a); yield* a.go(s.x, s.y); const sit = chance(.6) && day.id !== 'sweetland'; if (sit) a.seat = pick(SEATS); a.pose('back', sit ? 'sit' : 'stand'); const until = w.t + R(26, 70);
    while (w.t < until && w.show) { yield R(2, 5); const q = Math.random(); if (q < .16) { a.arms = 'clap'; yield R(1.5, 3); } else if (q < .28 && !sit) { a.arms = 'cheer'; yield R(1.5, 3); } else if (q < .36) a.say(pick(['note', 'note', 'heart']), 1.6); a.arms = 'down'; } a.seat = null; a.legs = 'stand'; a.arms = 'down'; free(a);
  },
  *stand(a) { const s = yield* take(a, 'stand'); if (!s) return; yield* a.go(s.x, s.y); a.pose('back'); const until = w.t + R(30, 80); while (w.t < until && (w.show || w.fire)) { a.view = 'back'; a.arms = chance(w.fire ? .3 : .55) ? pick(['cheer', 'cheer', 'wave', 'clap']) : 'down'; if (chance(.1)) a.say(pick(['note', 'star', 'heart']), 1.5); yield R(1.5, 4.5); } a.arms = 'down'; free(a); },
  *bop(a) { const x = R(1140, 1232), y = R(426, 434); yield* a.go(x, y, 1.1); const f = (a.pals ?? []).find(p => !p.hidden), until = w.t + R(10, 22); while (w.t < until && w.show) { a.view = pick(['front', 'side', 'side', 'back']); a.dir *= -1; a.legs = RI(0, 3); a.arms = pick(['up', 'down', 'wave', 'hold', 'clap']); yield .42; } a.pose('front'); a.say(pick(['heart', 'star', 'note']), 1.8); if (f) f.say('heart', 1.5); },
  *truck(a) { const T = w.trucks.filter(t => t.open); if (!T.length) return; const v = pick([...T, ...T.filter(t => t.kind === 'curry')]), s = yield* take(a, 'q' + v.kind); if (!s) return; yield* a.go(s.x, s.y); a.pose('back'); yield R(4, 10); if (!v.open) { free(a); return; } const it = TRUCKS[v.kind].item; a.item = it; a.look.foodC = TRUCKS[v.kind].food; for (const f of a.pals ?? []) if (f.look.size !== 'tot') { f.item = it; f.look.foodC = a.look.foodC; } a.pose('front'); a.say(pick(['heart', 'star', 'heart']), 1.8); w.served = (w.served ?? 0) + 1; yield 1; free(a); if (chance(.5)) yield* (w.tables && chance(.7) ? ACTS.fest(a) : ACTS.bench(a)); },
  *fest(a) { const s = yield* take(a, 'fest'); if (!s) return; yield* a.go(s.x, 526); a.x = s.x; a.y = s.y; a.pose('front', 'sit'); for (let i = RI(4, 8); i-- && w.tables;) { yield R(2, 5); a.arms = pick(['up', 'hold', 'clap', 'down']); if (chance(.25)) a.say(pick(['heart', 'note', 'star', 'dots']), 1.6); } a.pose('front'); a.y = 527; free(a); },
  *admire(a) { const c = pick(w.exhibit.filter(c => c.here)); if (!c) return; yield* a.go(c.x + R(-24, 24), 526); a.view = c.y < 520 ? 'back' : 'front'; yield R(3, 7); if (chance(.3)) { a.item ??= 'phone'; yield 1.5; } if (chance(.4)) a.say(pick(['star', 'heart', '!']), 1.8); if (chance(.3)) { a.pose('side', 'kneel'); yield R(1.5, 3); a.legs = 'stand'; } },
  *treat(a) { const ids = ['bakery', 'antiques', 'books', 'toys', 'ice', 'coffee', 'dinner', 'museum', 'hotel']; let i = RI(0, ids.length - 1); const way = chance(.5) ? 1 : -1; for (let n = RI(2, 4); n--;) { const d = w.doors[ids[(i + ids.length) % ids.length]]; i += way; yield* a.go(d.x + R(-6, 6), d.y + 3, 1.2); a.pose('back', 'stand', 'up'); yield R(1, 2); a.arms = 'down'; a.say(pick(['star', 'heart', 'star']), 1.4); w.treats = (w.treats ?? 0) + 1; yield .8; } },
  *mail(a) { yield* a.go(846, 480); a.pose('back', 'stand', 'up'); yield 1.2; a.arms = 'down'; a.say('star', 2); yield 1.5; },
};
function* hungry(a, then) { yield* ACTS.truck(a); yield* then(a); }
function* leave(a) { free(a); if (w.h > (day.crowd ? 23 : 22) && w.h < 29.5) { const d = Object.values(w.doors).sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))[0]; yield* a.go(d.x, d.y, w.h > 23.2 ? 2.2 : 1.5); a.gone = true; return; } const ways = [[-16, 311], [W + 16, 311], [-16, 470], [W + 16, 472], [-16, 562], [W + 16, 562]]; let best = pick(ways); if (chance(.6)) best = ways.slice().sort((p, q) => Math.abs(p[0] - a.x) + Math.abs(p[1] - a.y) * 2 - Math.abs(q[0] - a.x) - Math.abs(q[1] - a.y) * 2)[0]; if (a.y > 544 && chance(.7)) { yield* a.walk(a.x + R(-30, 30), 624); } else yield* a.go(...best); a.gone = true; }
export function* visit(a, n = RI(2, 5)) {
  const late = day.id === 'sweetland' ? 24 : 23.2; for (let i = 0; i < n && !(w.h > late && w.h < 29.5); i++) {
    if (w.h > PARADE - .75 && w.h < PARADE && chance(.8)) { yield* spectate(a); continue; }
    const h = w.h, meal = (h > 11.3 && h < 13.8) || h > 18.5, kid = a.look.size === 'kid' || (a.pals ?? []).some(p => p.look.size === 'kid'), gig = w.show && w.show !== 'carol', big = w.want(h) > 90, o = [['lawn', gig ? big ? 16 : 8 : 0], ['stand', w.closed && (gig && big || w.fire) ? day.sweetland || w.fire ? 26 : 5 : 0], ['bop', gig && !['strings', 'quartet'].includes(w.show) ? 1.6 : 0], ['truck', w.trucks.some(t => t.open) ? (day.id === 'plain' ? 18 : 10) : 0], ['fest', w.tables ? 5 : 0], ['admire', w.exhibit.some(c => c.here) ? 15 : 0], ['treat', day.costumes && h > 15 && h < 21.3 ? 12 : 0], ['shop', 5], ['bench', h > 9 && h < 17 ? 3 : 1], ['rim', 2], ['tree', h > 17.6 ? 4 : 1.5], ['small', xmas() ? 2 : 0], ['cocoa', 1.6], ['pecan', 1.2], ['table', meal ? 4 : .8], ['sing', w.show === 'carol' ? day.candles ? 14 : 4 : 0], ['ride', (a.pals ?? []).length && w.coach ? 2.5 : 0], ['mail', xmas() && kid ? 2 : 0]];
    let s = R(0, o.reduce((q, x) => q + x[1], 0)); for (const [k, v] of o) { s -= v; if (s <= 0) { yield* ACTS[k](a); break; } } yield R(.5, 2);
  } yield* leave(a);
}
/** Find a place on the kerb and watch the whole parade go by. */
function* spectate(a) {
  const s = w.slot(a.look.size); if (!s) return; s.by = a; a.spot = s; yield* a.go(s.x, s.y); const kerb = a.look.size === 'kid' && s.row === 0 && chance(.5);
  if (chance(.2)) a.item ??= 'cup'; a.watch = s;
  while (w.h < PARADE_END - .02 && (w.h < PARADE || w.paradeLeft(s.x))) {
    const near = running(w.h) && w.parade.list.find(u => Math.abs(unitX(u, w.h) - u.len / 2 - s.x) < u.len / 2 + 30); a.pose(s.view, kerb ? 'curb' : 'stand', 'down');
    if (near?.santa) a.arms = a.look.size === 'kid' || chance(.5) ? 'cheer' : 'wave'; else if (near && chance(.55)) a.arms = pick(['wave', 'clap', 'clap', 'down']); if (near && chance(.06)) a.say(pick(['heart', 'star', 'note']), 1.6); if (a.arms === 'cheer' && kerb) a.legs = 'stand';
    yield R(1.5, 4); if (a.fetch) yield* grab(a, s.x, s.y);
  } a.watch = null; a.arms = 'down'; free(a); yield R(1, 8);
}
/** Run out for a candy cane and hurry back. */
function* grab(a, x, y) { const f = a.fetch; a.arms = 'down'; yield* a.walk(f.x, clamp(f.y, 484, 552), 2.2); if (!f.got) { f.got = true; a.pose('side', 'kneel'); yield .4; a.item = 'cane'; w.caught = (w.caught ?? 0) + 1; a.say('heart', 1.5); } a.legs = 'stand'; yield* a.walk(x, y, 1.5); a.fetch = null; }
function* follow(a, b, dx, dy) {
  for (;;) {
    if (a.fetch) yield* grab(a, a.x, a.y);
    if (b.gone) { a.gone = true; return; } if (b.inside) { if (!a.hidden && Math.hypot(b.x - a.x, b.y - a.y) < 30) a.hidden = true; } else if (a.hidden) { a.hidden = false; a.x = b.x + dx * .4; a.y = b.y + 2; }
    const side = b.view === 'side' ? -b.dir : 1, sit = b.legs === 'sit'; let tx = b.x + (b.view === 'side' && !sit ? dx * side : Math.abs(dx) < 8 ? dx * 1.6 : dx), ty = b.y + dy; if (b.watch) { tx = b.x + dx; ty = b.y + (a.look.size === 'kid' ? (b.watch.view === 'back' ? -5 : 4) : 1); } if (b.table && a.n === 0) { tx = b.table.x + 13; ty = b.y; } else if (sit && a.n === 0) { tx = b.x + 14; ty = b.y; }
    const d = Math.hypot(tx - a.x, ty - a.y); if (d > 3.5) { a.arms = 'down'; yield* stepTo(a, tx, ty, d > 34 ? 1.9 : d > 16 ? 1.35 : b.sp / a.sp * 1.02); } else {
      if (a.n === 0 && sit) { a.x = tx; a.y = ty; a.pose(b.table ? 'side' : 'front', 'sit', b.table ? b.arms : 'down'); a.dir = -1; } else if (typeof a.legs === 'number') { if (!(typeof b.legs === 'number')) a.pose(b.view === 'side' ? 'side' : b.view, 'stand'); else a.legs = 'stand'; a.dir = b.dir; }
      if (typeof b.legs !== 'number' && !sit) { a.view = b.view; a.dir = b.dir; a.arms = b.arms === 'down' || b.arms === 'hold' ? (b.arms === 'down' ? a.arms : 'down') : b.arms; if (b.arms === 'down') a.arms = 'down'; } yield R(.05, .25);
    }
  }
}
function* stepTo(a, x, y, pace) { const dx = x - a.x, dy = y - a.y, d = Math.hypot(dx, dy * 1.2), s = Math.min(d, a.sp * pace * w.dt); a.x += dx / d * s; a.y += dy / d * s; a.step += s; if (Math.abs(dx) > Math.abs(dy) * .7 && Math.abs(dx) > 1.5) { a.view = 'side'; a.dir = dx < 0 ? -1 : 1; } else if (Math.abs(dy) > 2) a.view = dy > 0 ? 'front' : 'back'; a.legs = Math.floor(a.step / 3.4) & 3; yield 0; }
function* jog(a) { const r = chance(.5) ? [[350, 368], [1570, 368], [1570, 478], [350, 478]] : [[1570, 478], [1570, 368], [350, 368], [350, 478]]; for (let i = 0; i < 2; i++) for (const p of r) yield* a.go(p[0], p[1], 2.1); yield* leave(a); }
function* dogwalk(a) { for (let i = 0; i < RI(2, 4); i++) { const s = pick([[460, 368], [780, 368], [1460, 368], [420, 425], [1500, 425], [1220, 478], [700, 478], [1140, 368]]); yield* a.go(...s); a.pose('front'); yield R(2, 5); } yield* leave(a); }
function* deliver(a) { const d = w.doors[pick(['bakery', 'coffee', 'toys', 'books', 'hotel'])]; a.item = 'gifts'; yield* a.go(d.x, d.y + 2); yield* a.walk(d.x, d.y - 3); a.hidden = true; yield 5; a.hidden = false; a.item = null; yield* leave(a); }
function* sweep(a) { a.item = 'broom'; for (let i = 0; i < 6; i++) { yield* a.go(R(400, 1500), pick([311, 478])); for (let j = 0; j < 6; j++) { a.view = 'side'; a.dir *= -1; yield .7; } } yield* leave(a); }

// ---------- Traffic ----------
const CARC = ['#b8332e', '#2f4f8c', '#e8e4dc', '#4a5058', '#3f7a5a', '#8a9aa8', '#d8a03a', '#1f2430', '#7a2a3a', '#5a8aa8'];
const newCar = (dir, o = {}) => { const kind = pick(['sedan', 'sedan', 'suv', 'suv', 'pickup', 'bug', 'chevy']); return { kind, col: pick(CARC), o: { driver: pick(['#eab98f', '#a86e45', '#f6d3b3', '#5a3524']), tree: xmas() && kind !== 'chevy' && chance(.16), bed: xmas() && kind === 'pickup' && chance(.4), wreath: xmas() && chance(.2) }, dir, x: dir > 0 ? -50 : W + 50, y: dir > 0 ? 533 : 358, v: 0, max: R(30, 40), car: true, ...o }; };
class Coach { // horse and carriage, round and round the square, anticlockwise
  constructor() { Object.assign(this, { x: 1010, y: 501, view: 'side', dir: 1, roll: 0, v: 0, leg: 0, state: 'stop', atStop: true, lap: false, riders: [], moving: false, timer: 8, driver: look({ size: 'old', woman: false, hat: 'top', coat: '#2a2c44', beard: true, scarf: '#b8332e' }) }); }
  update(dt) {
    const P = [[1618, 501], [1618, 355], [304, 355], [304, 501], [1010, 501]]; if (this.state === 'stop') { this.moving = false; this.v = 0; if (this.go || (this.timer -= dt) < 0 && !this.want) { if (w.h > PARADE - .6 && w.h < PARADE_END + .05) return; this.go = false; this.state = 'go'; this.atStop = false; this.leg = 0; } return; }
    const [tx, ty] = P[this.leg], dx = tx - this.x, dy = ty - this.y, d = Math.hypot(dx, dy); this.view = Math.abs(dx) > Math.abs(dy) ? 'side' : dy < 0 ? 'back' : 'front'; if (this.view === 'side') this.dir = dx < 0 ? -1 : 1;
    const ahead = w.blocked(this.x + (this.view === 'side' ? this.dir * 46 : 0), this.y + (this.view === 'front' ? 10 : 0), this.dir, this.view === 'side' ? 34 : 0, this); this.v += ((ahead ? 0 : 23) - this.v) * Math.min(1, dt * 3); const s = this.v * dt; this.moving = this.v > 2; this.roll += s; if (d <= s + .3) { this.x = tx; this.y = ty; if (++this.leg >= P.length) { this.state = 'stop'; this.atStop = true; this.timer = 12; this.lap = this.riders.length > 0; } } else { this.x += dx / d * s; this.y += dy / d * s; }
  }
}

/** Two rows of hot rods with the street between them. */
const CARS_ON_SHOW = () => [668, 752, 836, 1084, 1168, 1252].flatMap((x, i) => [[508, 1], [545, -1]].map(([y, dir], j) => { const k = i * 2 + j; return { kind: ['rod', 'chevy', 'rod', 'bug', 'pickup', 'rod', 'chevy', 'rod', 'sedan', 'chevy', 'rod', 'pickup'][k], col: ['#c8282a', '#4ab8b8', '#1c1c2a', '#f0c23a', '#2a5a9a', '#e87a1e', '#f0b0c0', '#3a8a4a', '#6a2a8a', '#1e2a4a', '#f0ece0', '#b8282e'][k], o: { driver: '#7aa0b8' }, dir, x: -200 - k * 70, home: x, y, hood: k % 3 === 0, no: k + 1, lag: k, car: true }; }));

// ---------- The world ----------
export class World {
  constructor(doors, sound) { w = this; this.doors = doors; this.snd = sound; this.t = 0; this.dt = 0; this.smallAt = SMALL; this.trucks = []; this.exhibit = []; this.open(); }
  /** Start a new day on the calendar. */
  open(doors = this.doors) { this.doors = doors; this.caught = this.served = this.treats = this.photos = 0; this.parade = buildParade(); this.show = null; this.trucks = trucksToday().map(([kind, x], i) => ({ kind, x: -200, home: x, y: 508, lag: i * 4 })); this.exhibit = day.exhibit ? CARS_ON_SHOW() : []; return this; }
  /** Move to another time of day and fill the square with whoever would be there. */
  jump(h) {
    this.h = h; this.people = []; this.tasks = []; this.bits = []; this.cars = []; this.dogs = []; this.canes = []; this.spots = spotsFresh(); this.kerb = this.makeKerb(); this.props = []; this.flurry = 0; this.lead = null; this.coach = null; this.show = null; this.singers = []; this.shells = []; this.fire = false; this.promT = 0; this.stations = [876, 932, 988, 1044].map(x => ({ x })); this.seasonT = 0; this.caption = null; this.lastUnit = null; this.litTree = h > 17.67 || h < 7.5; this.quiet = true; this.spawnT = 0; this.carT = 2; this.nextEvent = 14;
    this.birds = Array.from({ length: 16 }, (_, i) => ({ x: FX + R(-150, 150), y: 0, dir: 1, fly: 0, k: i })); for (const b of this.birds) this.land(b);
    this.vendors = [new Actor(look({ woman: true, apron: 1, hat: xmas() ? 'santa' : hot() ? 'sun' : 'cap', hatC: '#8a2a34', coat: xmas() ? '#8a2a34' : '#e8b83a' }), 800, 441), new Actor(look({ size: 'old', woman: false, apron: 1, hat: 'cap', hatC: '#2f6b4a', coat: '#b8642a' }), 1112, 441)];
    this.parked = [380, 452, 520, 700, 772, 1060, 1130, 1200, 1400, 1470, 1540].filter(() => chance(.75)).map(x => ({ ...newCar(-1), x, y: 337, still: true }));
    const keep = this.h; this.warm = true; for (let i = 0; i < (this.want(h) > 90 ? 300 : 170); i++) { this.h = keep; this.update(.4, true); } this.h = keep; this.warm = false; this.quiet = false; this.nextEvent = 9; this.caption = null;
  }
  makeKerb() { const s = []; for (const [y, view, r, st] of [[553, 'back', 0, 15], [566, 'back', 1, 17], [580, 'back', 2, 19], [482, 'front', 0, 17], [470, 'front', 1, 19]]) for (let x = y > 500 ? 150 : 352; x < (y > 500 ? 1780 : 1570); x += st) { if (y < 500 && r === 1 && ((xmas() && SMALL.some(q => Math.abs(q[0] - x) < 14)) || Math.abs(x - 800) < 50 || Math.abs(x - 1126) < 50)) continue; s.push({ x: x + R(-3, 3), y: y + R(-2, 2), view, row: r }); } return s; }
  slot(size) { const f = this.kerb.filter(s => (!s.by || s.by.gone) && (size === 'kid' || size === 'tot' ? s.row === 0 : s.row > 0 || chance(.25))); if (!f.length) return null; let best = null, bs = -1e9; for (let i = 0; i < 6; i++) { const s = pick(f), v = -Math.abs(s.x - 960) * .5 + R(0, 500); if (v > bs) { bs = v; best = s; } } return best; }
  paradeLeft(x) { const last = this.parade.list[this.parade.list.length - 1]; return unitX(last, this.h) - last.len < x + 90; }
  add(a) { this.people.push(a); return a; }
  cast(o, x, y, p) { return this.add(new Actor(look(o), x, y, p)); }
  start(gen) { const t = new Task(gen); this.tasks.push(t); return t; }
  *both(...gens) { const ts = gens.map(g => this.start(g)); yield () => ts.every(t => t.done); }
  tell(text, x, y, secs = 7) { if (this.warm) return; this.caption = { text, x, y, until: this.t + secs, secs, at: this.t }; this.onTell?.(this.caption); }
  send(a) { a.think(visit(a, RI(1, 2))); }
  bit(x, y, z, vx, vy, vz, c, life, o = {}) { if (this.bits.length < 420) this.bits.push({ x, y, z, vx, vy, vz, c, life, full: life, g: 60, s: 1, ...o }); }
  hearts(x, y, n = 5) { for (let i = 0; i < n; i++) this.bit(x + R(-8, 8), y, R(14, 24), R(-4, 4), 0, R(9, 16), '#f0506a', R(1.2, 2.2), { g: 0, heart: true }); }
  splash(x, y, n = 8) { for (let i = 0; i < n; i++) this.bit(x, y, 1, R(-14, 14), R(-6, 6), R(16, 34), '#c8ecf8', .9); }
  coin(a) { const tx = FX + (a.x - FX) * .55, ty = FY + (a.y - FY) * .55; this.bit(a.x, a.y, 16, (tx - a.x) / .9, (ty - a.y) / .9, 22, '#ffe070', .9, { then: b => { this.splash(b.x, b.y, 6); this.snd?.fx('coin', b.x); } }); }
  land(b) { const p = pick([[880, 452], [1040, 452], [960, 466], [860, 395], [1060, 395], [640, 425], [1280, 425]]); b.x = p[0] + R(-34, 34); b.y = p[1] + R(-7, 7); b.z = 0; b.fly = 0; }
  scatter(x, y, r = 40) { let n = 0; for (const b of this.birds) if (!b.fly && Math.hypot(b.x - x, (b.y - y) * 2) < r) { b.fly = R(5, 11); b.vx = R(-50, 50); b.dir = b.vx < 0 ? -1 : 1; n++; } if (n > 2) this.snd?.fx('wings', x); }
  blocked(x, y, dir, len, me) { if (!len) return false; const hit = o => { const d = (o.x - x) * dir; return d > 0 && d < len && Math.abs(o.y - y) < 12; }; for (const a of this.people) if (!a.hidden && !a.watch && hit(a)) return true; for (const p of this.props) if (p.stop && hit(p)) return true; for (const c of this.cars) if (c !== me && !c.still) { const d = (c.x - x) * dir; if (d > 0 && d < len + 20 && Math.abs(c.y - y) < 8) return true; } if (this.coach && this.coach !== me && this.coach.view === 'side') { const d = (this.coach.x - x) * dir; if (d > -10 && d < len + 46 && Math.abs(this.coach.y - y) < 8) return true; } return false; }

  want(h) { const K = day.crowd ? [[6.5, 5], ...day.crowd, [Math.max(24.4, day.crowd.at(-1)[0] + .4), 2], [29, 1], [30.5, 5]] : [[6.5, 5], [7.5, 15], [9, 32], [11, 46], [12, 72], [13.5, 64], [15, 54], [16.5, 60], [17.1, 74], [17.9, 150], [19.9, 150], [20.15, 60], [21, 62], [22.3, 24], [23, 7], [24, 2], [29, 1], [30.5, 5]]; let i = 0; while (i < K.length - 2 && h > K[i + 1][0]) i++; const [a, x] = K[i], [b, y] = K[i + 1]; return x + (y - x) * clamp((h - a) / (b - a)); }
  party() {
    const h = this.h, ev = h > PARADE - .9 && h < PARADE_END - .3; let x, y, item = day.item && chance(day.item[1]) ? day.item[0] : day.id === 'sweetland' && h > 20 ? 'glow' : null; if (this.warm) { [x, y] = pick([[R(350, 1570), 311], [R(350, 1570), 478], [R(350, 600), 425], [R(350, 1570), 368], [R(100, 1800), 562]]); } else if (ev || chance(.25)) { x = R(60, W - 60); y = 620; } else[x, y] = pick([[-14, 311], [W + 14, 311], [-14, 470], [W + 14, 472], [-14, 562], [W + 14, 562]]);
    const brain = a => ev ? (function* () { yield* spectate(a); if (chance(.35)) yield* visit(a, RI(1, 3)); else yield* leave(a); })() : visit(a);
    const r = Math.random(); if (h < 8.6 && r < .3 && !ev) { const a = this.cast({ size: 'adult', hat: pick(['beanie', null]), long: false, skirt: false, pants: '#2a2c38' }, x, y); a.think(jog(a)); return; }
    if (h < 10 && r < .42 && !ev) { const a = this.cast({}, x, y); a.think(chance(.6) ? deliver(a) : sweep(a)); return; }
    if (!ev && h < 22 && r < .52 && r > .4) { const a = this.cast({}, x, y); a.think(dogwalk(a)); this.dogs.push({ of: a, x: x - 10, y, kind: pick(['gold', 'brown', 'black', 'white', 'spot']), dir: 1, run: 0, antler: xmas() && chance(.3) }); return; }
    if (h > 23.2 && h < 29.5) { const a = this.cast({ hat: 'cap', hatC: '#26344a', coat: '#26344a', size: 'adult' }, x, y); a.think(dogwalk(a)); return; }
    const kind = h > 20.3 ? pick(['pair', 'pair', 'pair', 'family', 'one']) : pick(['family', 'family', 'pair', 'one', 'one', 'teens', 'old']), L = kind === 'old' ? { size: 'old' } : kind === 'teens' ? { size: 'teen' } : {}; const a = this.cast(L, x, y); a.pals = []; const pal = (o, dx, dy) => { const f = this.cast(o, x + dx, y + dy, { n: a.pals.length }); a.pals.push(f); f.boss = a; f.think(follow(f, a, dx, dy)); };
    if (kind === 'family') { if (chance(.7)) pal({ woman: !a.look.woman }, 10, 2); pal({ size: 'kid' }, a.pals.length ? 19 : 9, 3); if (chance(.5)) pal({ size: chance(.4) ? 'tot' : 'kid' }, -9, 4); } else if (kind === 'pair') pal({ woman: chance(.9) ? !a.look.woman : a.look.woman }, 9, 1); else if (kind === 'old') { if (chance(.7)) pal({ size: 'old', woman: !a.look.woman }, 9, 1); } else if (kind === 'teens') { pal({ size: 'teen' }, 11, 2); pal({ size: 'teen' }, -11, 3); }
    if (day.costumes && h > 15) for (const p of [a, ...a.pals]) if (p.look.size === 'kid') p.item = 'pail'; if (item) for (const p of [a, ...a.pals]) if (p.look.size !== 'tot' && (p === a || chance(.5))) p.item = item; if (day.candles && h > 17.2 && h < 20.2) for (const p of [a, ...a.pals]) p.item = 'candle'; if (xmas() && !day.candles && h > 20.3 && chance(.3)) a.item = 'bags'; a.think(this.trucks.some(t => t.open) && chance(.3) ? hungry(a, brain) : brain(a));
  }
  /** Put a band on the stage, or clear it. */
  stage(kind) {
    if (kind === this.show) return; if (this.show && !this.warm && kind === null) this.snd?.fx('cheer', 1186); this.show = kind; this.singers = [];
    if (kind === 'carol') { const C = ['#a8282c', '#2f6b4a', '#a8282c', '#2f6b4a', '#a8282c', '#2f6b4a', '#a8282c']; this.singers = C.map((c, i) => new Actor(look({ coat: c, scarf: '#f4efe4', hat: i % 3 === 1 ? 'top' : i % 3 === 2 ? 'beret' : null, hatC: c, long: true, size: i === 0 || i === 6 ? 'teen' : 'adult' }), i < 4 ? 1155 + i * 20 : 1165 + (i - 4) * 20, i < 4 ? 417 : 416.5, { arms: 'sing', z: i < 4 ? 13 : 24 })); return; }
    const B = BANDS[kind]; if (!B) return; const D = DRESS[kind];
    this.singers = B.map(([x, row, play, sit], i) => new Actor(look({ uniform: 1, scarf: null, skirt: false, long: false, coat: pick(['#3a4a6a', '#7a2a3a', '#4a6a4a', '#8a5a2a', '#2a2a3a']), hat: chance(.3) ? 'cap' : null, size: i % 4 === 3 ? 'old' : 'adult', bare: hot(), ...D, ...(play === 'baton' ? { coat: '#1c1a24', size: 'adult' } : {}) }), 1186 + x, [417, 416.5, 432, 443][row], { z: [13, 24, 0, 0][row], play: ['sing', 'baton'].includes(play) ? null : play, view: play === 'baton' ? 'back' : 'front', legs: sit ? 'sit' : 'stand', seat: sit ? '#3a3848' : null, arms: POSE[play] ?? 'hold' }));
  }
  get singing() { return this.show === 'carol'; }

  update(dt) {
    this.dt = dt; this.t += dt; const h = this.h, warm = this.warm;
    // who should be here
    if (h > 20 && this.people.length > this.want(h) * 1.15 + 8 && chance(dt * (this.people.length - this.want(h)) * .2)) { const a = pick(this.people); if (!a.boss && !a.busy && !a.hidden && !a.home && this.people.includes(a)) { a.home = true; a.seat = null; a.play = null; a.pose(a.view); if (a.y > 533 && a.y < 539 && a.legs !== 'sit') a.y = 527; a.think(leave(a)); } }
    if (h > 24.2 && h < 29) for (const a of this.people) if (a.home && Math.abs(a.x - (this.camX ?? 960)) > (this.camW ?? 480) + 30) { a.gone = true; for (const p of a.pals ?? []) p.gone = true; }
    this.spawnT -= dt; const rush = h > PARADE - 1 && h < PARADE + .4; if (this.spawnT <= 0 && this.people.length < this.want(h)) { this.spawnT = warm ? .1 : rush ? .22 : R(.8, 2.2); this.party(); }
    this.closed = between(h, day.shut) || (h > PARADE - .7 && h < PARADE_END + .02); this.stage(showAt(h)); this.tables = !!day.tables && between(h, day.trucks); this.tents = !!day.tents && between(h, day.trucks); const on = between(h, day.trucks), ex = between(h, day.exhibit); this.fire = between(h, day.fire);
    for (const t of this.trucks) this.roll(t, on, 44, warm); for (const c of this.exhibit) { this.roll(c, ex, 40, warm); c.here = c.open; }
    if (between(h, day.prom)) this.promNight(dt); if (this.fire && !warm) this.fireworks(dt); if (this.shells.length) { for (const f of this.shells) { const was = f.age; f.age += dt; if (was < 0 && f.age >= 0) { this.snd?.fx('boom', this.camX); if (f.kind === 'crackle') this.snd?.fx('crackle', this.camX); } } this.shells = this.shells.filter(f => f.age < 3.7); }
    for (const a of this.singers) if (a.play === null && a.arms === 'wave' && chance(dt)) a.arms = 'wave';
    const ride = between(h, day.coach); if (ride && !this.coach) this.coach = new Coach(); if (!ride && this.coach && this.coach.atStop && !this.coach.riders.length) this.coach = null;
    this.vendors.forEach(v => v.hidden = h < 9.5 || h > 22.6);
    for (const t of this.tasks) t.tick(dt); this.tasks = this.tasks.filter(t => !t.done);
    for (const a of this.people) { a.task?.tick(dt); if (a.iconT > 0) a.iconT -= dt; } if (this.people.some(a => a.gone)) this.people = this.people.filter(a => !a.gone);
    for (const v of this.vendors) if (v.iconT > 0) v.iconT -= dt;
    // dogs trot along by their people
    for (const d of this.dogs) { const a = d.of; if (!a) { d.task?.tick(dt); continue; } const tx = a.x + (a.view === 'side' ? a.dir * 13 : 12), ty = a.y + 2, dx = tx - d.x, dy = ty - d.y, q = Math.hypot(dx, dy); if (q > 4) { const s = Math.min(q, a.sp * 1.5 * dt); d.x += dx / q * s; d.y += dy / q * s; d.run = 1; if (Math.abs(dx) > 2) d.dir = dx < 0 ? -1 : 1; d.idle = 0; } else { d.run = 0; d.idle = (d.idle ?? 0) + dt; } d.sit = d.idle > 1.5; } this.dogs = this.dogs.filter(d => !(d.of?.gone) && !d.gone);
    // traffic: closed on the front street for the parade
    const shut = this.closed; this.carT -= dt; if (this.carT <= 0) { const busy = h > 23 || h < 6.9 ? 5 : h > 20.2 ? 1.6 : 1; this.carT = R(5, 11) * busy; const d = chance(.5) && !shut ? 1 : -1; if (!this.cars.some(c => c.dir === d && Math.abs(c.x - (d > 0 ? -50 : W + 50)) < 90)) this.cars.push(newCar(d)); }
    for (const c of this.cars) { if (c.held) continue; const stop = this.blocked(c.x + c.dir * 24, c.y, c.dir, 22 + c.v * .7, c); c.v += ((stop ? 0 : c.max) - c.v) * Math.min(1, dt * (stop ? 5 : 1.2)); c.x += c.v * c.dir * dt; } this.cars = this.cars.filter(c => c.x > -80 && c.x < W + 80); this.coach?.update(dt);
    for (const b of this.birds) { if (b.fly) { b.fly -= dt; b.x += b.vx * dt; b.z = Math.min(160, b.z + (b.fly > 2 ? 42 : -80) * dt); if (b.fly < 0) this.land(b); } else if (chance(dt * .25)) { b.dir = chance(.5) ? 1 : -1; b.x += b.dir * 2; } } if (!warm) for (const a of this.people) if (a.legs !== 'stand' && chance(dt * 1.5) && !a.hidden) { const b = this.birds.find(b => !b.fly && Math.abs(b.x - a.x) < 9 && Math.abs(b.y - a.y) < 6); if (b) { b.x += b.x < a.x ? -7 : 7; if (chance(.25)) this.scatter(a.x, a.y, 34); } }
    for (const b of this.bits) { b.life -= dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.vz -= b.g * dt; if (b.z < 0 && b.g) { b.z = 0; b.vz *= -.3; b.vx *= .5; b.vy *= .5; } if (b.life <= 0) b.then?.(b); } if (this.bits.length) this.bits = this.bits.filter(b => b.life > 0);
    if (warm) return;
    // the fountain never quite holds still
    if (this.flurry > 0) { this.flurry -= dt; }
    if (!this.litTree && h >= 17.66) this.litTree = true;
    if (running(h)) this.paradeTick(dt); else this.canes = this.canes.filter(c => !c.got);
  }
  /** Park something at its place when its hours start, and drive it off when they end. */
  roll(v, on, sp, warm) { const x = on ? v.home : v.x < v.home - 1 ? -200 : W + 260; if (warm) { v.x = on ? v.home : -200; v.open = on; return; } if (on && v.x > v.home + 1) v.x = -200 - (v.lag ?? 0) * 12; if (!on && v.x > W + 200) return; v.open = on && Math.abs(v.x - v.home) < 1; if (v.open || (!on && v.x <= -200)) return; const d = x - v.x; v.x += Math.sign(d) * Math.min(Math.abs(d), sp * this.dt * clamp(Math.abs(d) / 30, .15, 1)); }
  fireworks(dt) { const end = this.h > day.fire[1] - .16; this.shellT = (this.shellT ?? 0) - dt; if (this.shellT > 0) return; this.shellT = end ? R(.1, .3) : R(.4, 1.5); const px = ((this.camX ?? 960) - 480) * .35; this.shells.push(shell(px + R(60, 900))); if (!end && chance(.45)) this.shells.push(shell(px + R(60, 900))); this.snd?.fx('whoosh', this.camX); }
  /** Families, cameras, and the dressed-up, four groups at a time along the front of the fountain. */
  promNight(dt) {
    this.promT -= dt; const st = this.stations.filter(s => !s.by || s.by.gone); if (this.promT > 0 || !st.length) return; this.promT = this.warm ? 4 : R(5, 11); const s = pick(st), D = ['#c8305a', '#2a6ab0', '#1f8a6a', '#8a3ab0', '#e8b83a', '#e070a0', '#f4f0f8', '#b82a2a', '#3a3a8a', '#e88a5a'], n = RI(1, 2), T = [], F = [], from = this.warm ? [s.x + R(-60, 60), 480] : pick([[960, 620], [-14, 562], [W + 14, 562], [600, 620], [1320, 620]]);
    const add = (l, x, y, o) => { const a = this.cast(l, from[0] + x, from[1] + y, o); a.busy = true; return a; };
    for (let i = 0; i < n; i++) { const c = pick(D); T.push(add({ uniform: 1, size: 'teen', woman: true, coat: c, gown: 1, corsage: 1, bare: true, hat: null, scarf: null, long: false, skirt: false, style: pick(['bun', 'long', 'braid', 'afro']), beard: false }, i * 18, 0, { gala: 'teen', sp: 13 }), add({ uniform: 1, size: 'teen', woman: false, coat: pick(['#1c1a24', '#1c1a24', '#2a3a6a', '#f0ece4']), pants: '#1c1a24', tux: c, hat: null, scarf: null, long: false, skirt: false, style: 'short', beard: false }, i * 18 + 9, 0, { gala: 'teen', sp: 13 })); }
    for (let i = 0; i < n + RI(1, 2); i++) F.push(add(i === 2 ? { size: 'old', woman: true } : i === 3 ? { size: 'kid' } : { size: 'adult', woman: i % 2 === 0 }, i * 10, 14, { item: i % 3 === 0 ? 'camera' : 'phone', gala: 'family', sp: 13 })); s.by = T[0]; const me = this;
    const places = (k, x) => x + (k - (T.length - 1) / 2) * 9.5;
    F.forEach((f, i) => f.think((function* () { yield* f.go(s.x + (i - (F.length - 1) / 2) * 13, 482 + (i % 2) * 3); f.pose('back'); yield () => T[0].ready || T[0].gone; while (!T[0].gone && !T[0].done) { f.pose('back', i % 2 && chance(.4) ? 'kneel' : 'stand', chance(.7) ? 'up' : 'down'); yield R(1, 2.5); if (chance(.6)) { me.snd?.fx('click', f.x, .5); me.flash = { x: f.x, y: f.y - 18, t: .12 }; me.bit(f.x, f.y, 22, 0, 0, 0, '#ffffff', .18, { g: 0, s: 3 }); } if (chance(.16)) f.say(pick(['heart', 'tear', 'heart', 'star']), 2); } f.arms = 'down'; f.legs = 'stand'; yield R(0, 2); if (i === 0) { yield* f.walk(T[0].x + 8, T[0].y + 5); f.pose('side', 'stand', 'hug'); f.dir = -1; f.say('heart', 2.5); yield 2.5; } yield* visit(f, RI(0, 1)); })()));
    T.forEach((a, k) => a.think((function* () { yield* a.go(places(k, s.x), 466 + (k % 2)); a.pose('front'); a.ready = true; yield () => T.every(q => q.ready || q.gone); yield 1.5; for (let i = 0; i < 4; i++) { const p = (i + s.x) % 4; if (p === 0) a.pose('front'); else if (p === 1) { a.pose('side', 'stand', 'hug'); a.dir = k % 2 ? -1 : 1; } else if (p === 2) a.pose('front', 'stand', k % 2 ? 'hold' : 'wave'); else a.pose('front', 'stand', 'up'); if (chance(.25)) a.say(pick(['heart', 'star', 'note']), 1.8); yield R(4, 6.5); } me.photos = (me.photos ?? 0) + 1; a.done = true; a.pose('front', 'stand', 'wave'); yield 3; a.arms = 'down'; s.by = null; yield* a.go(...(s.x < 960 ? [-16, 470] : [W + 16, 472]), 1.1); a.gone = true; })()));
  }
  paradeTick(dt) {
    for (const u of this.parade.list) { const x = unitX(u, this.h); if (u.caption && this.camX !== undefined && x > this.camX && x < this.camX + 60 && this.lastUnit !== u) { this.lastUnit = u; this.tell(u.caption, x - 30, ROAD, 8); if (u.horn) this.snd?.fx('horn', x); if (u.santa || u.siren) this.snd?.fx('siren', x); }
      if (u.rumble && x > 0 && x < W && chance(dt * .16)) this.snd?.fx('rev', x);
      if (u.santa && x > 120 && x < W + 60) { this.caneT = (this.caneT ?? 0) - dt; if (this.caneT < 0) { this.caneT = R(.18, .5); const up = chance(.45), tx = x - 22 + R(-110, 120), ty = up ? R(484, 492) : R(542, 552), T = R(1.5, 2), z0 = 130, bx = x - 20, by = ROAD + 13; const c = { x: bx, y: by, z: z0, vx: (tx - bx) / T, vy: (ty - by) / T, vz: (.5 * 90 * T * T - z0) / T, t: T, spin: R(0, 9) }; this.canes.push(c); if (this.canes.length > 70) this.canes.shift(); } } }
    for (const c of this.canes) if (c.t > 0) { c.t -= dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; c.vz -= 90 * dt; if (c.t <= 0) { c.z = 0; let best = null, bd = 60; for (const a of this.people) if ((a.watch || a.boss?.watch) && !a.fetch && !a.hidden && a.look.size === 'kid') { const d = Math.hypot(a.x - c.x, a.y - c.y); if (d < bd) { bd = d; best = a; } } if (best) { best.fetch = c; best.task.wait = Math.min(best.task.wait, .2); } } } this.canes = this.canes.filter(c => !c.got);
  }
  /** Whoever is under a point, for tapping. */
  pick(x, y) { let b = null, bd = 14; for (const a of this.people) { if (a.hidden) continue; const d = Math.hypot(a.x - x, (a.y - heightOf(a.look) / 2 - y) * .7); if (d < bd) { bd = d; b = a; } } return b; }
  thought(a) { return a.thought ??= thoughtFor(a); }
}
