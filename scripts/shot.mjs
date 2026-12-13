// node scripts/shot.mjs name hour x y zoom [seconds to run first] [event id]   Saves shots/name.png
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';
const root = new URL('..', import.meta.url).pathname; mkdirSync(root + 'shots', { recursive: true });
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--mute-audio'] });
const p = await b.newPage(); await p.setViewport({ width: 1440, height: 810 }); p.on('pageerror', e => console.log('ERROR', e.stack ?? e.message)); p.on('console', m => m.type() === 'error' && console.log('console:', m.text()));
await p.goto('file://' + root + 'dist/index.html'); const jobs = process.argv[2] === '-' ? JSON.parse(process.argv[3]) : [process.argv.slice(2)];
for (const [name, h, x, y, z, s = 0, ev] of jobs) { await p.evaluate((h, x, y, z, s, ev) => { square.enter(); document.querySelector('nav').style.display = 'none'; square.world.jump(+h); square.moments.reset(); if (ev) { square.world.tasks = []; square.moments.play(ev); } square.view(+x, +y, +z); square.step(+s); }, h, x, y, z, s, ev); await new Promise(r => setTimeout(r, 250)); await p.screenshot({ path: `${root}shots/${name}.png` }); }
await b.close();
