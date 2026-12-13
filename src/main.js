// Opens the square: the clock, the camera, and the few controls.
import { clamp, lerp, pick, R } from './util.js';
import { W, H, DAY0, DAY1, PARADE, PARADE_END, rate, CHAPTERS, clockText, schedule } from './clock.js';
import { day, setDay, dayFor, calendar, nextDay, fountainFor, between, DAYS } from './year.js';
import { Renderer, patternAt } from './render.js';
import { World } from './world.js';
import { Moments, EVENTS } from './events.js';
import { Sound, SONGS } from './sound.js';
import { unitX, running, ROAD } from './parade.js';

const $ = id => document.getElementById(id), cv = $('view'), g = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const when = d => d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }), short = d => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
/** The first day: whatever today is, or one named in the address, like #july4 or #2027-03-17. */
const asked = () => { const q = decodeURIComponent(location.hash.slice(1)), m = q.match(/^(\d{4})-(\d\d?)-(\d\d?)$/); return m ? dayFor(new Date(+m[1], m[2] - 1, +m[3])) : calendar(new Date()).find(x => x.id === q) ?? dayFor(new Date()); };
setDay(asked());
const snd = new Sound(); let ren = new Renderer(); const world = new World(ren.doors, snd), moments = new Moments(world); schedule(day, world.parade.length);
const cam = { x: 960, y: 380, z: 3, tz: 3, vx: 0, vy: 0, auto: true, idle: 0, tx: 960, ty: 380, shot: 0, want: 0 };
let cw = 0, ch = 0, dpr = 1, minZ = 2, inside = false, paused = false, fade = 0, uiT = 0;

function resize() { dpr = Math.min(3, window.devicePixelRatio || 1); cw = cv.width = Math.round(innerWidth * dpr); ch = cv.height = Math.round(innerHeight * dpr); minZ = Math.max(1, Math.ceil(Math.max(cw / W, ch / H) - .02)); cam.tz = clamp(cam.tz, minZ, maxZ()); cam.z = cam.tz; hold(); }
const maxZ = () => Math.max(minZ + 2, Math.round(6 * dpr)), vw = () => cw / cam.z, vh = () => ch / cam.z;
const hold = () => { cam.x = clamp(cam.x, vw() / 2, W - vw() / 2); cam.y = clamp(cam.y, vh() / 2, H - vh() / 2); };

// ---------- The camera's own wandering ----------
const TOUR = [[735, 350, 1], [960, 400, 1], [1186, 400, 2], [620, 330, 1], [420, 250, 0], [820, 340, 2], [1190, 320, 1], [130, 420, 1], [1790, 420, 1], [1300, 340, 1], [960, 330, 0], [1500, 330, 1], [800, 440, 2]];
function direct(dt) {
  cam.shot -= dt; const h = world.h, s = moments.star && world.t < moments.star.until ? moments.star : null, e = moments.now, step = k => Math.round(k * Math.max(1, dpr * .75)); let sp = 26;
  if (!inside) { cam.tx = 900; cam.ty = 330; cam.want = minZ; return 12; }
  if (s) { cam.tx = s.x; cam.ty = s.y - (s.z === undefined ? 60 : 0); cam.want = minZ + (s.z !== undefined ? step(s.z * .8) : s.y < 200 ? 0 : step(.8)); sp = s.z === undefined ? 120 : 170; } else if (e) { const c = world.caption; cam.tx = c && world.t < c.until + 4 ? c.x : e.x; cam.ty = (c ? c.y : e.y) - 22; cam.want = minZ + step(2); sp = 90; }
  else if (world.fire) { cam.tx = 960; cam.ty = 210; cam.want = minZ; } else if (running(h)) { const santa = world.parade.list.find(u => u.santa) ?? world.parade.list.at(-1), x = unitX(santa, h) - 60; if (santa.santa && x > 100 && x < W + 40) { cam.tx = x; cam.ty = ROAD - 70; cam.want = minZ + step(.8); sp = 60; } else { if (cam.shot < 0) { cam.shot = R(22, 34); cam.tx = pick([620, 820, 960, 1150, 1320]); cam.want = minZ + step(pick([.8, 1, 2])); } cam.ty = ROAD - 46; sp = 22; } }
  else if (day.id === 'christmas' && h > 23.85 && h < 24.5) { cam.tx = 960; cam.ty = 150; cam.want = minZ; } else if (cam.shot < 0) { cam.shot = R(15, 24); const c = world.coach, T = [...TOUR, ...(world.show ? [[1186, 412, 1], [1186, 420, 2], [1200, 430, 1]] : []), ...(between(h, day.prom) ? [[960, 440, 2], [910, 445, 2], [1010, 445, 2]] : []), ...(world.exhibit.some(c => c.here) ? [[760, 480, 1], [1160, 480, 1], [960, 480, 0]] : []), ...(world.trucks.some(t => t.open) ? [[480, 470, 1], [world.trucks.at(-1).home, 470, 1]] : [])], o = T.filter(p => Math.abs(p[0] - cam.x) > 120 && Math.abs(p[0] - cam.x) < 900); const p = c?.moving && Math.random() < .25 ? [c.x + c.dir * 160, c.y - 40, 1] : pick(o.length ? o : T);[cam.tx, cam.ty] = p; cam.want = minZ + step(p[2]); }
  return sp;
}
function moveCam(dt) {
  if (world.follow) { const f = world.follow; if (f.gone) world.follow = null; else { cam.tx = f.x; cam.ty = f.y - 24; spring(dt, 90); } } else if (cam.auto) { const sp = direct(dt); spring(dt, sp); cam.tz = clamp(cam.want, minZ, maxZ()); } else if (inside && (cam.idle += dt) > 45) setAuto(true);
  const k = cam.auto ? .55 : 9; cam.z = Math.abs(cam.tz - cam.z) < .012 ? cam.tz : cam.z * (cam.tz / cam.z) ** Math.min(1, dt * k); hold();
}
function spring(dt, max) { const tx = clamp(cam.tx, vw() / 2, W - vw() / 2), ty = clamp(cam.ty, vh() / 2, H - vh() / 2), dx = tx - cam.x, dy = ty - cam.y, d = Math.hypot(dx, dy); if (d < .2) { cam.vx = cam.vy = 0; return; } const v = Math.min(max, d * .8); cam.vx = lerp(cam.vx, dx / d * v, Math.min(1, dt * 1.6)); cam.vy = lerp(cam.vy, dy / d * v, Math.min(1, dt * 1.6)); cam.x += cam.vx * dt; cam.y += cam.vy * dt; }
function setAuto(v) { cam.auto = v; cam.idle = 0; cam.vx = cam.vy = 0; if (v) { world.follow = null; cam.shot = 4; cam.want = Math.round(cam.tz); cam.tx = cam.x; cam.ty = cam.y; } $('drift').setAttribute('aria-pressed', v); }
function zoom(d, px = cw / 2, py = ch / 2) { const z0 = cam.z, z = clamp(Math.round(cam.tz) + d, minZ, maxZ()); if (z === cam.tz) return; const wx = cam.x + (px - cw / 2) / z0, wy = cam.y + (py - ch / 2) / z0; cam.tz = z; if (!world.follow) { cam.x = wx - (px - cw / 2) / z; cam.y = wy - (py - ch / 2) / z; cam.z = z; } else cam.z = z; hold(); }

// ---------- Hands ----------
const ptr = new Map(); let moved = 0, pinch = 0; const take = () => { if (cam.auto) setAuto(false); cam.idle = 0; };
cv.addEventListener('pointerdown', e => { if (!inside) return; cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); if (ptr.size === 1) moved = 0; pinch = 0; });
cv.addEventListener('pointermove', e => { wake(); const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
  if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch && Math.abs(Math.log(d / pinch)) > .16) { take(); zoom(d > pinch ? 1 : -1, (a[0] + b[0]) / 2 * dpr, (a[1] + b[1]) / 2 * dpr); pinch = d; } pinch ||= d; } else if (moved > 5) { take(); world.follow = null; cam.x -= dx * dpr / cam.z; cam.y -= dy * dpr / cam.z; hold(); } });
const up = e => { if (!ptr.delete(e.pointerId) || e.type === 'pointercancel') return; if (moved <= 5 && inside) { const x = cam.x + (e.clientX * dpr - cw / 2) / cam.z, y = cam.y + (e.clientY * dpr - ch / 2) / cam.z, a = world.pick(x, y); if (a) { setAuto(false); world.follow = a; world.tell(world.thought(a), a.x, a.y, 8); } else world.follow = null; } }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
let wheel = 0; cv.addEventListener('wheel', e => { e.preventDefault(); if (!inside) return; wake(); take(); wheel += e.deltaY * (e.ctrlKey ? 4 : 1); if (Math.abs(wheel) > 60) { zoom(wheel < 0 ? 1 : -1, e.clientX * dpr, e.clientY * dpr); wheel = 0; } }, { passive: false });
const keys = new Set(); addEventListener('keydown', e => { if (!inside || $('book').open) return; wake(); const k = e.key.toLowerCase(); if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown'].includes(k)) { if (e.target.closest?.('#day')) return; keys.add(k); take(); world.follow = null; e.preventDefault(); } else if (k === '+' || k === '=') { take(); zoom(1); } else if (k === '-') { take(); zoom(-1); } else if (k === 'm') $('sound').click(); else if (k === 'd') $('cal').click(); else if (k === 'c') $('drift').click(); else if (k === ' ' && e.target === document.body) { $('pause').click(); e.preventDefault(); } else if (k === 'escape') world.follow = null; }); addEventListener('keyup', e => keys.delete(e.key.toLowerCase())); addEventListener('blur', () => keys.clear());

// ---------- Controls ----------
const bar = $('day'); let cal = [];
function buttons() { bar.replaceChildren(...CHAPTERS.map(c => { const b = document.createElement('button'); b.textContent = c.name; b.onclick = () => go(c.h); return b; })); bar.style.setProperty('--n', CHAPTERS.length); secs = -1; $('cal').textContent = short(day.date); $('cal').title = `${day.name}, ${when(day.date)}. Open the calendar.`; $('view').setAttribute('aria-label', `A pixel art view of LaFayette Square on ${day.name}: the fountain and statue, the shops, and people out for the day`); }
/** Turn the calendar to another day. */
function visit(d, h = 6.75) { fade = 1; setTimeout(() => { open(d, h); world.tell(day.line, cam.x, cam.y, 10); cam.shot = 8; cam.want = minZ; if (cam.auto) { cam.x = 900; cam.y = 380; } }, 380); wake(); }
function open(d, h) { setDay(d); ren = new Renderer(); world.open(ren.doors); schedule(d, world.parade.length); world.follow = null; world.caption = null; world.jump(h); moments.reset(); moments.seen = []; cam.shot = 0; buttons(); }
function listDays() { const now = new Date(), today = dayFor(now), list = $('days'); cal = [today, ...calendar(now).filter(d => d.id !== today.id)]; list.replaceChildren(...cal.map((d, i) => { const b = document.createElement('button'), s = document.createElement('span'), n = document.createElement('b'), t = document.createElement('small'); s.className = 'sw'; s.append(...d.led[1].slice(0, 3).map(c => { const k = document.createElement('i'); k.style.background = c; return k; })); n.textContent = d.name; t.textContent = i ? d.date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : `Today, ${short(d.date)}`; b.append(s, n, t); if (d.id === day.id) b.setAttribute('aria-current', 'date'); b.onclick = () => { $('book').close(); visit(d); }; return b; })); }
$('cal').onclick = () => { listDays(); $('date').value = new Date(day.date.getTime() - day.date.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); $('book').showModal(); }; $('shut').onclick = () => $('book').close(); $('book').onclick = e => { if (e.target === $('book')) $('book').close(); };
$('goto').onsubmit = e => { e.preventDefault(); const [y, mo, d] = $('date').value.split('-').map(Number); if (!y || y < 1000) return; $('book').close(); visit(dayFor(new Date(y, mo - 1, d))); };
function go(h) { fade = 1; setTimeout(() => { world.jump(h); moments.reset(); cam.shot = 0; if (cam.auto) { cam.x = h >= PARADE && h < PARADE_END ? 560 : 900; cam.y = 400; } if (world.show && cam.auto) { cam.x = 1100; } }, 380); wake(); }
$('sound').onclick = e => { const v = !snd.on; snd.toggle(v); e.currentTarget.setAttribute('aria-pressed', v); $('sound').textContent = v ? 'Sound on' : 'Sound off'; }; $('drift').onclick = () => setAuto(!cam.auto); $('in').onclick = () => { take(); zoom(1); }; $('out').onclick = () => { take(); zoom(-1); }; $('pause').onclick = () => { paused = !paused; $('pause').textContent = paused ? 'Resume' : 'Pause'; if (snd.ctx) paused ? snd.ctx.suspend() : snd.ctx.resume(); };
$('enter').onclick = () => { try { snd.begin(); } catch (e) { console.warn('No sound here:', e); } document.body.classList.add('in'); $('enter').blur(); go(6.75); setTimeout(() => { inside = true; $('title').hidden = true; setAuto(true); cam.shot = 12; cam.tx = 900; cam.ty = 360; cam.want = minZ; world.tell(day.line, 900, 360, 10); }, 900); };
function wake() { uiT = 5; document.body.classList.remove('quiet'); } addEventListener('pointerdown', wake); addEventListener('focusin', wake);
let saidT = 0; function caption() { const c = world.caption, on = inside && c && world.t < c.until && world.t - c.at > .05; $('say').classList.toggle('on', !!on); if (on && saidT !== c.at) { saidT = c.at; $('say').textContent = c.text; } }

// ---------- The loop ----------
let last = performance.now(), secs = -1;
function loop(now) {
  requestAnimationFrame(loop); const real = Math.min(.1, (now - last) / 1000); last = now; const dt = paused ? 0 : Math.min(.05, real);
  if (dt) { if (inside) { const before = world.h; world.h += rate(world.h) * dt; if (world.h >= DAY1 - .02 && fade <= 0) visit(nextDay(day), DAY0 + .1); if (world.h >= DAY1) world.h = DAY1 - .001; if (before < PARADE_END && world.h >= PARADE_END) world.lastUnit = null; moments.update(dt); } if (world.flash) { world.flash.t -= dt; if (world.flash.t <= 0) world.flash = null; } world.camX = cam.x; world.camW = cw / 2 / cam.z; world.update(dt); }
  if (keys.size) { const v = 340 / Math.sqrt(cam.z) * 2 * real; cam.idle = 0; if (keys.has('arrowleft')) cam.x -= v; if (keys.has('arrowright')) cam.x += v; if (keys.has('arrowup')) cam.y -= v; if (keys.has('arrowdown')) cam.y += v; } moveCam(real);
  const x = cam.x - vw() / 2, y = cam.y - vh() / 2, x0 = Math.max(0, Math.floor(x)), y0 = Math.max(0, Math.floor(y)), bw = Math.ceil(vw()) + 2, bh = Math.ceil(vh()) + 2; const c = ren.frame(world, x0, y0, bw, bh, world.t); g.imageSmoothingEnabled = false; const z = cam.z; g.drawImage(c, 0, 0, bw, bh, Math.round((x0 - x) * z), Math.round((y0 - y) * z), Math.round(bw * z), Math.round(bh * z));
  if (fade > 0) { fade -= real * .75; const a = clamp(fade > .72 ? (1 - fade) / .28 : fade / .5); g.globalAlpha = a; g.fillStyle = '#10121f'; g.fillRect(0, 0, cw, ch); g.globalAlpha = 1; }
  snd.tick(world, { x: cam.x, y: cam.y, w: vw() }, dt); caption(); if ((uiT -= real) < 0 && inside && !ptr.size && !document.querySelector('nav :focus-visible')) document.body.classList.add('quiet');
  const s = Math.floor(world.h * 12); if (s !== secs) { secs = s; $('clock').textContent = clockText(world.h); [...bar.children].forEach((b, i) => { const n = CHAPTERS[i], on = world.h >= (i ? CHAPTERS[i - 1].to : 0) && world.h < n.to; b.toggleAttribute('aria-current', on); b.style.setProperty('--p', on ? clamp((world.h - (i ? CHAPTERS[i - 1].to : DAY0)) / (n.to - (i ? CHAPTERS[i - 1].to : DAY0))) : world.h >= n.to ? 1 : 0); }); }
}
document.addEventListener('visibilitychange', () => { last = performance.now(); if (snd.ctx && !paused) document.hidden ? snd.ctx.suspend() : snd.ctx.resume(); });
addEventListener('resize', resize); resize(); cam.x = 900; cam.y = 330; buttons(); world.jump(20.6); hold(); $('today').textContent = `${when(day.date)}. ${day.line}`; if (calm) $('drift').click(); requestAnimationFrame(loop);
// For the checks in scripts/check.mjs, and for anyone curious in the console
window.square = { SONGS, EVENTS, DAYS, world, moments, cam, get ren() { return ren; }, get day() { return day; }, get chapters() { return CHAPTERS; }, snd, go, dayFor, calendar, fountainFor, patternAt, open(id, h = 7) { open(calendar(new Date(2027, 0, 1)).find(d => d.id === id) ?? dayFor(new Date(id)), h); }, setAuto, view(x, y, z) { setAuto(false); cam.x = x; cam.y = y; cam.z = cam.tz = z; hold(); }, enter() { document.body.classList.add('in'); $('title').hidden = true; inside = true; }, step(s, dt = .05) { for (let i = 0; i < s / dt; i++) { world.h = Math.min(DAY1 - .001, world.h + rate(world.h) * dt); moments.update(dt); world.camX = cam.x; world.camW = cw / 2 / cam.z; world.update(dt); } } };
