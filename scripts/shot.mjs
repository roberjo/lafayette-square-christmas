// node scripts/shot.mjs '[["name","day id",hour,x,y,zoom,seconds to run first,"event id"], ...]'   Saves shots/name.png
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';
const root = new URL('..', import.meta.url).pathname; mkdirSync(root + 'shots', { recursive: true });
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--mute-audio'] });
const p = await b.newPage(); await p.setViewport({ width: 1440, height: 810 }); p.on('pageerror', e => console.log('ERROR', (e.stack ?? e.message).slice(0, 600))); p.on('console', m => m.type() === 'error' && console.log('console:', m.text()));
await p.goto('file://' + root + 'dist/index.html');
for (const [name, day, h, x, y, z, s = 0, ev] of JSON.parse(process.argv[2])) {
  try { await p.evaluate((day, h, x, y, z, s, ev) => { square.enter(); document.querySelector('nav').style.display = 'none'; square.open(day, h); if (ev) { square.world.tasks = []; square.moments.play(ev); } square.view(x, y, z); square.step(s); }, day, h, x, y, z, s, ev); } catch (e) { console.log(name, 'FAILED', (e.stack ?? e.message).slice(0, 900)); continue; }
  await new Promise(r => setTimeout(r, 250)); await p.screenshot({ path: `${root}shots/${name}.png` });
}
await b.close();
