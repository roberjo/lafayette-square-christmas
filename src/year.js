// The square's calendar: what each occasion looks like, and which colours the fountain wears on any date.
import { pick, chance } from './util.js';

// ---------- Dates ----------
const d = (y, m, day) => new Date(y, m - 1, day);
/** The nth weekday of a month (0 is Sunday); n = -1 for the last. */
export const nth = (y, m, wd, n) => { if (n < 0) { const l = new Date(y, m, 0); l.setDate(l.getDate() - (l.getDay() - wd + 7) % 7); return l; } const f = d(y, m, 1); f.setDate(1 + (wd - f.getDay() + 7) % 7 + (n - 1) * 7); return f; };
export function easter(y) { const a = y % 19, b = y / 100 | 0, c = y % 100, e = (b - (b >> 2) - ((8 * b + 13) / 25 | 0) + 19 * a + 15) % 30, f = e - (e / 28 | 0) * (1 - (29 / (e + 1) | 0) * ((21 - a) / 11 | 0)), g = (y + (y >> 2) + f + 2 - b + (b >> 2)) % 7, l = f - g, m = 3 + ((l + 40) / 44 | 0); return d(y, m, l + 28 - 31 * (m / 4 | 0)); }
const plus = (a, n) => { const b = new Date(a); b.setDate(b.getDate() + n); return b; };
const same = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const within = (x, a, b) => { const t = d(x.getFullYear(), x.getMonth() + 1, x.getDate()); return t >= a && t <= b; };
let heb; const hebrew = x => { try { heb ??= new Intl.DateTimeFormat('en-u-ca-hebrew', { month: 'long', day: 'numeric' }); const p = Object.fromEntries(heb.formatToParts(x).map(p => [p.type, p.value])); return [p.month, +p.day]; } catch { return ['', 0]; } };
const hanukkah = x => { for (let i = 0; i < 8; i++) { const [m, n] = hebrew(plus(x, -i)); if (m === 'Kislev' && n === 25) return true; } return false; };

// ---------- The fountain's lights ----------
const RWB = ['#ff2a2a', '#ffffff', '#2a5aff'];
/** [name, colours] for a date. The first match wins, so single days come before whole months. */
export function fountainFor(x) {
  const y = x.getFullYear(), m = x.getMonth() + 1, n = x.getDate(), on = t => same(x, t);
  if (m === 1 && n === 1 || m === 12 && n === 31) return ['New Year’s gold', ['#ffc83a', '#ffffff', '#ffe8a0']];
  if (on(nth(y, 1, 1, 3))) return ['Martin Luther King Jr. Day red, gold and green', ['#ff2a2a', '#ffb81e', '#1ee05a']];
  if (m === 2 && n >= 12 && n <= 14) return ['Valentine’s pink and red', ['#ff2a4a', '#ff7ac0', '#ffd0e4']];
  if (on(nth(y, 2, 1, 3))) return ['Presidents’ Day red, white and blue', RWB];
  if (on(plus(easter(y), -47))) return ['Mardi Gras purple, green and gold', ['#a03aff', '#1ee05a', '#ffc81e']];
  if (m === 3 && n >= 14 && n <= 17) return ['St. Patrick’s green', ['#14e04a', '#7aff5a', '#ffffff']];
  if (within(x, plus(easter(y), -2), easter(y))) return ['Easter pastels', ['#ffb0e0', '#fff08a', '#9ae8ff', '#c8a0ff']];
  if (m === 4 && n === 22) return ['Earth Day green and blue', ['#1ee05a', '#2a8aff']];
  if (on(nth(y, 5, 0, 2))) return ['Mother’s Day rose', ['#ff6aa8', '#ffd0e4']];
  if (on(nth(y, 5, 1, -1))) return ['Memorial Day red, white and blue', RWB];
  if (m === 6 && n === 14) return ['Flag Day red, white and blue', RWB];
  if (m === 6 && n === 19) return ['Juneteenth red, gold and green', ['#ff2a2a', '#ffb81e', '#1ee05a']];
  if (m === 7 && n <= 5) return ['Fourth of July red, white and blue', RWB];
  if (on(nth(y, 9, 1, 1)) || m === 9 && n === 11 || m === 11 && n === 11) return ['red, white and blue', RWB];
  if (m === 10 && n >= 25) return ['Halloween orange', ['#ff7a14', '#ff4800', '#ffa81e']];
  if (m === 10) return ['Breast Cancer Awareness pink', ['#ff4aa0', '#ffa0d0', '#ff7ac0']];
  if (within(x, plus(nth(y, 11, 4, 4), -3), nth(y, 11, 4, 4))) return ['Thanksgiving amber', ['#ffa01e', '#ff6a1e', '#ffd05a']];
  if (m === 12 && n < 24 && hanukkah(x)) return ['Christmas red and green, with Hanukkah blue', ['#ff2020', '#14d84a', '#3a7aff']];
  if (m === 12 || m === 11 && x > nth(y, 11, 4, 4)) return ['Christmas red and green', ['#ff2020', '#14d84a']];
  if (m <= 2) return ['winter blue', ['#3a8aff', '#8ad0ff', '#5a5aff']];
  if (m <= 5) return ['spring violet and teal', ['#b06aff', '#2ae0c0', '#ff8ad0']];
  if (m <= 8) return ['summer aqua', ['#14d8e8', '#3a7aff', '#2ae08a']];
  return ['autumn gold', ['#ffb02a', '#ff7a3a', '#d84aff']];
}

// ---------- Occasions ----------
const G = { green: ['#2f9a4a', '#3fb45a', '#1f7a3a', '#5ab85a', '#2a8a5a'], pink: ['#f070a8', '#f8a0c8', '#e84a90', '#f8c8dc', '#ff8ab8'], rwb: ['#c8302a', '#f4f0e8', '#2a4a9a', '#3a5ab0', '#d8403a'], band: ['#1c1c28', '#2a2a3a', '#7a2a3a', '#3a4a6a', '#e8e4dc'], dress: ['#f4f0e8', '#2a2c44', '#6a2a4a', '#3a5a50', '#8a6a4a'] };
const pals = ['Third one this week. Not sorry.', 'Came for ten minutes, two hours ago.', 'Took the long way around, just to walk past the fountain.', 'Moved away for ten years. Came back for this.', 'Left the phone in the car on purpose.', 'Humming something and can’t think what.'];
/** sun: the hour it sets. crowd: [hour, people]. shows: [from, to, who's on stage]. shut: hours the front street is closed. trucks: hours the food trucks are open. */
export const DAYS = [
  { id: 'mlk', name: 'Martin Luther King Jr. Day', at: y => nth(y, 1, 1, 3), before: 3, after: 0, season: 'winter', sun: 17.8, trim: ['#c8302a', '#e8b83a', '#2f8a4a'], banner: ['LOVE', '#7a2a6a'], marquee: ['UNITY PROGRAM', 'TODAY AT 2:00'], piece: 'mural', shut: [9, 13.4], trucks: [12.9, 17],
    parade: 10.4, crowd: [[9, 40], [10, 130], [12, 130], [12.8, 80], [15.5, 84], [17, 46], [20, 30], [22, 12]], shows: [[13.7, 15.8, 'gospel']], songs: ['grace', 'battle', 'saints'], scenes: ['elder'], line: 'A cold, bright Monday in January. The march steps off at half past ten.',
    thoughts: ['old:Marched in 1966. Brought the grandchildren today.', 'Painted that sign at the kitchen table last night.', 'kid:Is learning all the verses.', 'Day off from school. Came anyway.', 'Holding a hand that used to be bigger.'] },
  { id: 'stpat', name: 'St. Patrick’s Day', at: y => d(y, 3, 17), before: 4, after: 0, season: 'spring', sun: 19.75, trim: ['#1f8a3a', '#f4f0e8', '#e8b83a'], banner: ['LUCK', '#1f7a3a'], marquee: ['THE QUIET MAN', 'TONIGHT 8:00'], piece: 'shamrock', wear: G.green, wearP: .9, hats: ['derby', 'derby', 'cap'], hatC: ['#1f8a3a', '#2f9a4a'], shut: [8, 24], trucks: [10.8, 21.6], tables: true, tents: '#2a9a4a',
    crowd: [[8, 16], [11, 74], [13, 120], [17, 124], [20, 130], [21.8, 70], [23, 8]], shows: [[11.3, 13.6, 'irish'], [14.4, 16.4, 'pipes'], [17.2, 19.2, 'irish'], [19.8, 22, 'rock']], songs: ['washer', 'derry', 'washer'], scenes: ['leprechaun', 'jig'], line: 'The whole of downtown has found something green to wear.',
    thoughts: ['One-eighth Irish. Telling everyone.', 'Wore green socks, to be safe.', 'Has been pinched twice. Learned nothing.', 'Looking for a clover with four leaves. Has found nine with three.', 'The corned beef ran out. Came back with curry. No complaints.'] },
  { id: 'cars', name: 'The Car Show', at: y => nth(y, 4, 6, 2), before: 3, after: 1, season: 'spring', sun: 20, trim: ['#c8302a', '#f4f0e8', '#1c1c28'], banner: ['CARS', '#2a3a6a'], marquee: ['AMERICAN GRAFFITI', 'TONIGHT 8:30'], piece: 'magnolia', shut: [7, 21], trucks: [10.6, 18.5], exhibit: [7.5, 18.8],
    crowd: [[7.5, 18], [10, 80], [13, 112], [16, 104], [18, 60], [20, 46], [22.4, 12]], shows: [[12, 14.2, 'rock'], [18.6, 20.6, 'rock']], songs: ['boogie', 'blues'], scenes: ['pedalcar', 'stall'], line: 'Every hot rod in three counties, waxed twice and parked in a row.',
    thoughts: ['old:Had one exactly like that. Sold it in 1979. Still talks about it.', 'kid:Is allowed to look with eyes. Is looking with fingertips.', 'Spent six years on that engine and one afternoon on the brakes.', 'Just asked what kind of mileage it gets. Wrong question.', 'Nineteen coats of paint. Can name them.'] },
  { id: 'prom', name: 'Prom Night', at: y => nth(y, 4, 6, -1), before: 4, after: 1, season: 'spring', sun: 20.2, trim: ['#d8a0c8', '#f4f0e8', '#e8c860'], banner: ['PROM', '#6a3a7a'], marquee: ['HAVE FUN TONIGHT', 'HOME BY MIDNIGHT'], piece: 'arch', crowd: [[9, 26], [12, 52], [15, 44], [17, 40], [19, 46], [21, 34], [22.4, 12]], prom: [17.1, 20.3], shows: [[18, 20.4, 'strings']], songs: ['derry', 'canon', 'spring'], scenes: ['bowtie', 'corsage'], line: 'By six o’clock the fountain belongs to the prom.',
    thoughts: ['Has taken two hundred pictures. Two are in focus.', 'Cried in the car so as not to cry here. Cried here.', 'Taught somebody to drive last year. Can’t look.', 'teen:The shoes were a mistake. The dress was not.', 'old:Wore that same bow tie in 1994.'] },
  { id: 'friday', name: 'Friday Night on the Square', at: y => nth(y, 5, 5, 3), before: 5, after: 2, season: 'summer', sun: 20.5, trim: ['#e8843a', '#f4f0e8', '#3a8a9a'], banner: ['JAM', '#b8502a'], marquee: ['SUMMER MATINEES', 'ALL SEATS $5'], piece: 'magnolia', shut: [10.6, 23], trucks: [11, 22], crowd: [[9, 26], [12, 76], [15, 50], [17, 80], [19, 124], [21.5, 110], [22.8, 12]], shows: [[12, 13.6, 'school'], [17, 18.6, 'school'], [19, 20.2, 'folk'], [20.6, 22.4, 'rock']], songs: ['blues', 'soul', 'boogie'], scenes: ['airguitar', 'dance2'], line: 'School’s nearly out, the trucks are parked, and there are four bands tonight.', thoughts: ['teen:Plays clarinet in the first band. Pretends not to see Mom waving.', 'Brought a chair, a blanket and no plans.', ...pals] },
  { id: 'sweetland', name: 'Concert Night at Sweetland', at: y => nth(y, 6, 6, 3), before: 4, after: 2, season: 'summer', sun: 20.85, trim: ['#8a3ac8', '#e8843a', '#2ab0c0'], banner: ['LIVE', '#4a2a7a'], marquee: ['SWEETLAND TONIGHT', 'GATES AT 6:30'], piece: 'magnolia', wear: G.band, wearP: .5, shut: [15.5, 24.5], trucks: [16, 23.6], sweetland: [20.6, 22.9], screen: true,
    crowd: [[9, 24], [12, 48], [15, 46], [17, 90], [19, 136], [22.6, 150], [23.3, 60], [24.5, 4]], shows: [[17.6, 19.8, 'folk'], [20.6, 22.9, 'screen']], songs: ['soul', 'blues'], scenes: ['encore', 'dance2'], line: 'Sold out at Sweetland. The square is showing it live on the big screen.',
    thoughts: ['old:Saw this band in 1983. Still has the shirt. It still fits, mostly.', 'Knows every word. Is proving it.', 'First concert ever. Has decided to learn the drums.', 'Lost the group an hour ago. Found a better one.', 'Can’t feel these feet. Would do it again tomorrow.'] },
  { id: 'july4', name: 'The Fourth of July', at: y => d(y, 7, 4), before: 5, after: 2, season: 'summer', sun: 20.9, trim: ['#c8302a', '#f4f0e8', '#2a4a9a'], banner: ['USA', '#2a4a9a'], marquee: ['HAPPY FOURTH', 'FIREWORKS AT DARK'], piece: 'flagpole', wear: G.rwb, wearP: .8, item: ['flag', .4], shut: [8.5, 24], trucks: [12.4, 22], parade: 10, fire: [21.5, 22.6],
    crowd: [[8, 30], [9.4, 110], [10, 150], [11.7, 140], [13, 90], [16, 84], [19, 110], [21.2, 152], [22.6, 120], [23.2, 10]], shows: [[13, 14.8, 'brass'], [18, 20.2, 'brass']], songs: ['yankee', 'america', 'battle', 'saints'], scenes: ['melon', 'salute'], line: 'Flags up, sprinklers on. The scouts march at ten and the sky goes off at dark.',
    thoughts: ['Guarding a good spot for the fireworks since noon.', 'kid:Has sunscreen on the nose and nowhere else.', 'old:Served twenty-two years. Likes the part with the bicycles best.', 'kid:On the third slice of watermelon.', 'Every year says it’s too hot. Every year comes.'] },
  { id: 'strings', name: 'Strings on the Square', at: y => nth(y, 9, 0, 3), before: 8, after: 5, season: 'fall', sun: 19.6, trim: ['#8a2a3a', '#e8d8b0', '#c8963a'], banner: ['SING', '#7a2a3a'], marquee: ['YOUTH ORCHESTRA', 'SUNDAY AT SEVEN'], piece: 'magnolia', wear: G.dress, wearP: .35, crowd: [[9, 26], [12, 54], [15, 50], [17.4, 76], [19, 116], [21, 112], [21.8, 30], [22.8, 8]], shows: [[12.2, 13.8, 'quartet'], [16, 17.4, 'quartet'], [18.4, 21.3, 'strings']], songs: ['spring', 'canon', 'ode'], scenes: ['maestro', 'page'], line: 'A Sunday in September. Chairs on the grass, and the orchestra at seven.',
    thoughts: ['Second violin’s grandmother. First in line for a seat.', 'Thought this would be stuffy. Is crying at a cello.', 'Nobody has clapped in the wrong place yet. Is about to.', ...pals] },
  { id: 'pink', name: 'Paint the Square Pink', at: y => nth(y, 10, 6, 2), before: 9, after: 10, season: 'fall', sun: 19.1, trim: ['#f070a8', '#ffffff', '#f8a0c8'], banner: ['HOPE', '#e0508a'], marquee: ['WE WALK', 'FOR THEM ALL'], piece: 'ribbon', wear: G.pink, wearP: .97, item: ['pinkballoon', .12], shut: [8, 18], trucks: [11.6, 17.6], tents: '#f070a8', parade: 10, crowd: [[8, 40], [9.4, 120], [11.4, 130], [13, 104], [16, 80], [18, 60], [20, 44], [22.4, 10]], shows: [[12, 13.8, 'gospel'], [15, 16.6, 'folk']], songs: ['grace', 'light', 'ode'], scenes: ['bell', 'shave'], line: 'Breast Cancer Awareness Month. Everyone on the square is in pink.',
    thoughts: ['Nine years clear. Walks every lap.', 'Walking for Mama.', 'Dyed the beard. The grandkids picked the shade.', 'Last treatment was Tuesday. Is here on Saturday.', 'Baked two hundred pink cupcakes. Has eaten four.'] },
  { id: 'halloween', name: 'Halloween', at: y => d(y, 10, 31), before: 6, after: 0, season: 'fall', sun: 18.8, trim: ['#e8741a', '#2a1c3a', '#8a4ac8'], banner: ['BOO', '#3a2054'], marquee: ['THE FRIENDLY GHOST', 'TONIGHT 7:00'], piece: 'pumpkins', costumes: true, shut: [15.6, 21.4], trucks: [18.6, 21.3], parade: 17, crowd: [[9, 24], [12, 50], [15, 56], [16.4, 120], [18.4, 140], [20.4, 96], [21.6, 30], [23, 6]], shows: [[18.8, 20.6, 'spooky']], songs: ['king', 'minor'], scenes: ['ghosttrip', 'swap'], line: 'Every shop has a bowl of candy by the door, and it’s nearly dark.',
    thoughts: ['kid:Is a dinosaur. Has been a dinosaur since Tuesday.', 'kid:Has a system: start at the bakery, finish at the toy shop.', 'kid:Not scared. Just checking where everyone is.', 'kid:Traded two lollipops for one chocolate. Feels great about it.', 'Wore this costume to work. Nobody else did.'] },
  { id: 'christmas', name: 'The Christmas Parade', at: y => nth(y, 12, 4, 1), after: 23, before: 8, season: 'xmas', sun: 17.5, trim: ['#d8302a', '#2f6b3c', '#f2c53d'], banner: ['JOY', '#a8282c'], marquee: ['A CHRISTMAS CAROL', 'TONIGHT 8:30'], piece: 'tree', coach: [10.8, 17.4, 20.25, 22.6], parade: 18, shows: [[14.3, 16.9, 'carol'], [20.25, 22.2, 'carol']], line: 'A December day. The tree lights at twenty to six, and the parade is right behind it.' },
  { id: 'eve', name: 'Christmas Eve', at: y => d(y, 12, 24), before: 0, after: 1, season: 'xmas', sun: 17.6, trim: ['#d8302a', '#2f6b3c', '#f2c53d'], banner: ['NOEL', '#a8282c'], marquee: ['CLOSED TONIGHT', 'MERRY CHRISTMAS'], piece: 'tree', coach: [9.8, 22.4], crowd: [[8, 20], [11, 70], [14, 74], [16.6, 66], [18, 88], [19.4, 80], [21, 30], [22.3, 9], [23, 3]], shows: [[12, 14, 'carol'], [17.6, 20, 'carol']], candles: true, scenes: ['flight'], line: 'Last-minute shopping, then candles. Stay up late and watch the rooftops.', thoughts: ['Finished shopping at 4:58. The shop closed at five.', 'Is leaving out two cookies. And a carrot, for the team.', 'kid:Has checked the sky eleven times.', 'Assembling a bicycle tonight. Pray for this household.', 'Holding the candle very, very still.'] },
];
/** Any other day of the year. */
const PLAIN = { id: 'plain', banner: ['ART', '#3a6a8a'], marquee: ['NOW SHOWING', 'MATINEE AT 2:00'], piece: 'magnolia', trucks: [11.2, 14], shut: [10.8, 14.6], crowd: [[8, 16], [10, 34], [12, 72], [14, 48], [17, 50], [19, 54], [21.5, 30], [23, 6]], shows: [[12, 13.6, 'folk'], [18.4, 20.2, 'quartet']], songs: ['ode', 'spring', 'derry', 'soul'], scenes: [], thoughts: pals };
const SEASON = [['winter', 18, ['#4a6a9a', '#f4f0e8', '#8ab0d0']], ['winter', 18.4, ['#4a6a9a', '#f4f0e8', '#8ab0d0']], ['spring', 19.7, ['#b87ad0', '#f4f0e8', '#5ab8a0']], ['spring', 20.1, ['#b87ad0', '#f4f0e8', '#5ab8a0']], ['summer', 20.5, ['#2a9ab0', '#f4f0e8', '#e8b83a']], ['summer', 20.85, ['#2a9ab0', '#f4f0e8', '#e8b83a']], ['summer', 20.85, ['#2a9ab0', '#f4f0e8', '#e8b83a']], ['summer', 20.3, ['#2a9ab0', '#f4f0e8', '#e8b83a']], ['fall', 19.6, ['#c8702a', '#f4e8c8', '#8a3a2a']], ['fall', 18.9, ['#c8702a', '#f4e8c8', '#8a3a2a']], ['fall', 17.7, ['#c8702a', '#f4e8c8', '#8a3a2a']], ['xmas', 17.5, ['#d8302a', '#2f6b3c', '#f2c53d']]];
const dress = (day, date) => ({ ...day, date, led: fountainFor(date) });
/** What's on the square on a given date. */
export function dayFor(x) {
  for (const y of [x.getFullYear(), x.getFullYear() + 1]) for (const id of ['eve', ...DAYS.map(q => q.id)]) { const q = DAYS.find(q => q.id === id), a = q.at(y); if (within(x, plus(a, -q.before), plus(a, q.after))) return dress(q, x); }
  const [season, sun, trim] = SEASON[x.getMonth()], wd = x.toLocaleDateString('en-US', { weekday: 'long' }); return dress({ ...PLAIN, season, sun, trim, name: `An ordinary ${wd}`, line: `An ordinary ${wd} in ${x.toLocaleDateString('en-US', { month: 'long' })}. Those are good too.` }, x);
}
/** One visit to each occasion, in order, starting from a date. */
export function calendar(from) { const y = from.getFullYear(), t = d(y, from.getMonth() + 1, from.getDate()); return DAYS.map(q => { const a = q.at(y); return dress(q, a >= t || within(from, plus(a, -q.before), plus(a, q.after)) ? a : q.at(y + 1)); }).sort((a, b) => a.date - b.date); }
export function nextDay(now) { return calendar(plus(now.date, 1)).filter(q => q.id !== now.id)[0]; }

// ---------- Today ----------
export let day = dayFor(new Date()); export const setDay = q => { day = q; };
export const xmas = () => day.season === 'xmas', cold = () => day.season === 'xmas' || day.season === 'winter', hot = () => day.season === 'summer';
export const between = (h, r) => { if (!r) return false; for (let i = 0; i < r.length; i += 2) if (h >= r[i] && h < r[i + 1]) return true; return false; };
export const showAt = h => day.shows?.find(s => h >= s[0] && h < s[1])?.[2] ?? null;
/** What the weather and the occasion do to someone's clothes. */
export function weather(L, o) {
  const set = (k, v) => { if (!(k in o)) L[k] = v; }, small = L.size === 'kid' || L.size === 'tot';
  if (!xmas() && L.hat === 'santa') set('hat', null);
  if (!cold()) { set('scarf', null); set('long', false); if (L.hat === 'beanie') set('hat', chance(hot() ? .35 : .25) ? pick(['cap', 'cap', 'sun']) : null); }
  if (hot()) { L.bare = o.bare ?? true; if (!('pants' in o) && chance(small ? .9 : .6)) L.shorts = true; set('pants', pick(['#c8b490', '#3a5a8a', '#5a6a4a', '#8a8a94', '#e8dcc4'])); } else if (day.season !== 'winter' && day.season !== 'xmas' && chance(.4)) L.bare = o.bare ?? true;
  if (day.wear && !('coat' in o) && chance(day.wearP)) { L.coat = pick(day.wear); if (L.scarf) set('scarf', null); }
  if (day.hats && !('hat' in o) && chance(.4)) { L.hat = pick(day.hats); L.hatC = pick(day.hatC); }
  if (day.costumes && !('hat' in o) && !('coat' in o) && (small || chance(.4))) costume(L, small);
}
export function costume(L, small) {
  const k = pick(small ? ['ghost', 'witch', 'pumpkin', 'bones', 'hero', 'crown', 'dino', 'bee', 'astro'] : ['witch', 'bones', 'hero', 'cat', 'top']); Object.assign(L, { long: false, skirt: false, scarf: null, shorts: false, bare: false, beard: false });
  Object.assign(L, { ghost: { coat: '#f4f2fa', robe: 1, hat: 'ghost', hatC: '#f4f2fa', glove: '#f4f2fa' }, witch: { coat: '#3a2a54', robe: 1, hat: 'witch', hatC: '#241a3a' }, pumpkin: { coat: '#e8741a', pants: '#2a1c3a', hat: 'stem', hatC: '#3a7a3a', belt: '#b8500e' }, bones: { coat: '#1c1a24', pants: '#1c1a24', buttons: '#f4f2ea', bones: 1, hat: null }, hero: { coat: '#2a5ac0', pants: '#2a5ac0', belt: '#f2c53d', cape: '#d8302a', hat: 'mask', hatC: '#d8302a' }, crown: { coat: '#c070d0', skirt: true, skirtC: '#e0a0e8', hat: 'crown' }, dino: { coat: '#4a9a4a', pants: '#4a9a4a', glove: '#4a9a4a', hat: 'dino', hatC: '#4a9a4a' }, bee: { coat: '#f2c53d', belt: '#1c1824', pants: '#1c1824', hat: 'bee', hatC: '#1c1824' }, astro: { coat: '#e8ecf4', pants: '#e8ecf4', glove: '#c8ccd8', hat: 'helmet', hatC: '#e8ecf4' }, cat: { coat: '#1c1a24', pants: '#1c1a24', hat: 'cat', hatC: '#1c1a24' }, top: { coat: '#5a1a2a', pants: '#1c1a24', cape: '#1c1a24', hat: 'top' } }[k]);
}
