// Opens the built page in Chrome, plays every small story to its end, lives through every occasion on the calendar, then tries the controls.
import puppeteer from 'puppeteer-core';
const root = new URL('..', import.meta.url).pathname, fails = [], wait = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, protocolTimeout: 600000, args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
const p = await b.newPage(); await p.setViewport({ width: 1440, height: 810 }); p.on('pageerror', e => fails.push('page error: ' + (e.stack ?? e.message).slice(0, 400)));
await p.goto('file://' + root + 'dist/index.html#christmas'); await p.click('#enter'); await wait(1800);
console.log('entered at', await p.$eval('#clock', e => e.textContent), 'on', await p.$eval('#cal', e => e.title));

// every story, on a day it can happen
const stories = await p.evaluate(() => Object.entries(square.EVENTS)), only = process.argv[2];
for (const [id, e] of only === 'days' ? [] : stories) {
  const r = await p.evaluate((id, e) => {
    const { world: w, moments: m } = square, winter = ['gifts', 'soldier', 'mitten', 'flurry', 'photo', 'bicycle', 'dance'].includes(id), d = e.on ? e.on.split(' ')[0] : winter ? 'christmas' : '2027-06-09T12:00';
    square.open(d, (e.from + e.to) / 2); const day = square.day, S = day.shows?.filter(s => s[1] > e.from && s[0] < e.to && (!['airguitar'].includes(id) || s[2] === 'rock') && !(id === 'jig' && s[2] === 'pipes')); if (['dance', 'jig', 'airguitar', 'dance2', 'encore', 'maestro', 'page'].includes(id) && S?.length) w.jump(Math.max(S[0][0], e.from) + .1);
    m.reset(); m.play(id); let s = 0; const lines = new Set(), t = m.task; while (!t.done && s < 160) { w.camX = 960; w.nextEvent = 999; w.update(.05); s += .05; if (w.caption) lines.add(w.caption.text); }
    return { day: day.id, done: t.done, s: Math.round(s), lines: lines.size, bad: w.people.filter(a => !(Number.isFinite(a.x) && Number.isFinite(a.y))).length, left: w.props.filter(p => !['leaves', 'mitten'].includes(p.kind)).length };
  }, id, e);
  console.log(id.padEnd(11), JSON.stringify(r)); if (!r.done) fails.push(id + ' never finished'); if (!r.lines) fails.push(id + ' said nothing'); if (r.bad) fails.push(id + ' lost someone');
}

const songs = await p.evaluate(() => Object.values(square.SONGS).map(s => [s.name, s.notes.reduce((n, x) => n + x[1], 0), s.pickup + s.chords.length * s.bar, s.notes.filter(n => n[0] !== null && !Number.isFinite(n[0])).length]));
for (const [n, got, want, bad] of songs) { if (Math.abs(got - want) > 1.01) fails.push(`${n}: ${got} beats of tune over ${want} beats of chords`); if (bad) fails.push(`${n}: ${bad} unreadable notes`); } console.log(songs.length, 'songs');

// every occasion, morning to morning
const ids = ['2027-02-03T12:00', '2027-06-09T12:00', ...await p.evaluate(() => square.DAYS.map(d => d.id))];
for (const id of ids) {
  const r = await p.evaluate(id => {
    const { world: w, moments: m } = square; square.open(id, 6.6); const seen = new Set(), caps = new Set(), shows = new Set(), log = []; let most = 0, rides = 0, hats = 0, last = 6, tail = null; const n0 = performance.now();
    while (w.h < 30.4) { square.step(1); most = Math.max(most, w.people.length); if (m.now) seen.add(m.now.id); for (const q of m.did) seen.add(q); if (w.caption) caps.add(w.caption.text); if (w.show) shows.add(w.show); if (w.coach?.riders.length) rides++; if (Math.floor(w.h) !== last) { last = Math.floor(w.h); log.push(w.people.length); } }
    return { day: square.day.name, hourly: log.join(' '), most, stories: [...seen].join(' '), lines: caps.size, shows: [...shows].join(' '), parade: w.parade.list.length, canes: w.caught ?? 0, rides, served: w.served ?? 0, treats: w.treats ?? 0, photos: w.photos ?? 0, plan: new Set((square.day.shows ?? []).map(x => x[2])).size, trucks: !!square.day.trucks, ms: Math.round(performance.now() - n0) };
  }, id); console.log(JSON.stringify(r)); const bad = m => fails.push(`${r.day}: ${m}`), n = r.stories.split(' ').length; const late = +r.hourly.split(' ')[19]; if (late > 34) bad(late + ' people still up at 2 am'); if (n < 5) bad('a quiet day, ' + r.stories);
  if (['mlk', 'july4', 'pink', 'halloween', 'christmas'].includes(id) !== r.parade > 0) bad('parade of ' + r.parade); if (id === 'christmas' && (r.canes < 12 || !r.rides || !/lighting/.test(r.stories) || !/midnight/.test(r.stories))) bad('something missing'); if (id === 'eve' && !/flight/.test(r.stories)) bad('no Santa'); if (id === 'july4' && !/marshal/.test(r.stories)) bad('no fireworks'); if (id === 'prom' && r.photos < 5) bad('only ' + r.photos + ' prom photos'); if (id === 'halloween' && r.treats < 10) bad('only ' + r.treats + ' treats');
  if (r.plan !== r.shows.split(' ').filter(Boolean).length) bad('missed a show'); if (r.trucks && r.served < 3) bad(`food trucks served only ${r.served}`);
}

// the lights, and the calendar, date by date
const lights = await p.evaluate(() => ({ jul: square.fountainFor(new Date(2027, 6, 4)), oct: square.fountainFor(new Date(2027, 9, 31)), dec: square.fountainFor(new Date(2027, 11, 25)), all: Array.from({ length: 366 }, (_, i) => { const d = new Date(2027, 0, 1 + i), q = square.dayFor(d); return q.led[1].length > 1 && q.name && q.line ? 0 : d.toDateString(); }).filter(Boolean), patterns: [...new Set(Array.from({ length: 96 }, (_, i) => square.patternAt(i / 4 + .1)))] })); console.log(JSON.stringify(lights)); if (lights.all.length) fails.push('dates with nothing on them: ' + lights.all.slice(0, 5)); if (lights.patterns.length < 5) fails.push('too few fountain patterns');

// the controls at three sizes
for (const [w, h, d] of [[390, 844, 3], [820, 1180, 2], [2560, 1440, 1]]) for (const id of ['christmas', 'sweetland', 'july4']) {
  await p.setViewport({ width: w, height: h, deviceScaleFactor: d }); await p.evaluate(id => square.open(id, 12), id); await wait(150); const o = await p.evaluate(() => ({ wide: document.documentElement.scrollWidth > innerWidth, nav: document.querySelector('nav').getBoundingClientRect().toJSON(), cut: [...document.querySelectorAll('nav button')].filter(b => b.offsetParent && b.scrollWidth > b.clientWidth + 1).map(b => b.textContent) })); if (o.wide || o.nav.left < 0 || o.nav.right > w + .5) fails.push(`controls overflow at ${w}px on ${id}`); if (o.cut.length) fails.push(`clipped at ${w}px on ${id}: ${o.cut}`);
}
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 }); await p.click('#cal'); await wait(200); await p.screenshot({ path: root + 'shots/calendar.png' }); const list = await p.$$eval('#days button', l => l.map(x => x.innerText.replace(/\n/g, ' · '))); console.log(list.join('\n')); if (list.length < 12) fails.push('calendar is short'); await p.evaluate(() => [...document.querySelectorAll('#days button')].find(b => /Halloween/.test(b.textContent)).click()); await wait(900); if (await p.evaluate(() => square.day.id) !== 'halloween') fails.push('the calendar did not turn to Halloween');
await p.evaluate(() => { square.world.h = 30.49; }); await wait(1500); const nx = await p.evaluate(() => [square.day.name, square.day.date.toDateString(), square.world.h]); console.log('the day after Halloween:', nx.join(', ')); if (nx[2] > 8) fails.push('the day never turned over');
await p.click('#cal'); await p.$eval('#date', e => { e.value = '2028-03-17'; }); await p.click('#goto button'); await wait(900); if (await p.evaluate(() => square.day.id) !== 'stpat') fails.push('typing a date did not work');

await p.setViewport({ width: 1440, height: 810, deviceScaleFactor: 2 }); for (const [id, h] of [['christmas', 12], ['christmas', 18.9], ['july4', 22], ['sweetland', 21.5], ['halloween', 17.4]]) { const f = await p.evaluate(async (id, h) => { square.open(id, h); square.view(960, 400, 3); await new Promise(r => setTimeout(r, 400)); const l = []; for (let i = 0; i < 40; i++) { const t = performance.now(); square.ren.frame(square.world, 400, 60, 962, 542, i * .05); l.push(performance.now() - t); } return l.sort((a, b) => a - b)[20]; }, id, h); console.log(`a frame on ${id}: ${f.toFixed(1)} ms`); if (f > 14) fails.push(`slow frames on ${id}`); }
await b.close(); if (fails.length) { console.log('\nFAILED\n' + [...new Set(fails)].join('\n')); process.exit(1); } console.log('\nAll good.');
