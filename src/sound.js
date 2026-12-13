// All the sound is made here, live: the songs, the bands, bells, hooves and the murmur of the square.
// Every tune is in the public domain, or (the blues, the boogie, the soul tune and the spooky one) was written for this.
import { R, pick, chance, clamp } from './util.js';
import { unitX, running } from './parade.js';
import { FX, FY } from './town.js';
import { day, xmas } from './year.js';

const S = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** "G1.5 A.5 | E3": note, beats. ' is an octave up, , an octave down, # a sharp, R a rest. */
const tune = s => s.split(/[\s|]+/).filter(Boolean).map(n => { const m = n.match(/^([A-GR])(#?)(['|,]*)([\d.]+)$/); return [m[1] === 'R' ? null : 60 + S[m[1]] + (m[2] ? 1 : 0) + (m[3].split("'").length - 1) * 12 - (m[3].split(',').length - 1) * 12, +m[4]]; });
const song = (name, bpm, bar, notes, chords, pickup = 0) => ({ name, bpm, bar, notes: tune(notes), chords: chords.split(' '), pickup });
const JB = "E1 E1 E2|E1 E1 E2|E1 G1 C1.5 D.5|E4|F1 F1 F1.5 F.5|F1 E1 E1 E.5 E.5|";
const TREE = "G.5|C'.75 C'.25 C'1.5 D'.5|E'.75 E'.25 E'1.5 E'.5|D'.5 E'.5 F'1 B1|D'1 C'1.5|", GS = "C'2 D'1|E'1.5 F'.5 E'1|D'2 B1|G1.5 A.5 B1|", NO = "E.5 D.5|C1.5 D.5 E.5 F.5|G2 A.5 B.5|C'1 B1 A1|G2 A.5 B.5|C'1 B1 A1|G1 A1 B1|C'1 G1 F1|E2 ";
export const SONGS = {
  silent: song('Silent Night', 76, 3, "G1.5 A.5 G1|E3|G1.5 A.5 G1|E3|D'2 D'1|B3|C'2 C'1|G3|A2 A1|C'1.5 B.5 A1|G1.5 A.5 G1|E3|A2 A1|C'1.5 B.5 A1|G1.5 A.5 G1|E3|D'2 D'1|F'1.5 D'.5 B1|C'3|E'3|C'1.5 G.5 E1|G1.5 F.5 D1|C3|C3", 'C C C C G G C C F F C C F F C C G G C C C G C C'),
  tannen: song('O Christmas Tree', 84, 3, TREE + TREE + "G'.5|G'.5 E'.5 A'1.5 G'.5|G'.5 F'.5 F'1.5 F'.5|F'.5 D'.5 G'1.5 F'.5|F'.5 E'.5 E'1.5|" + TREE, 'C C G C C C G C C F G C C C G C', .5),
  green: song('What Child Is This', 92, 3, 'A1|' + GS + "C'2 A1|A1.5 G#.5 A1|B2 G#1|E2 A1|" + GS + "C'1.5 B.5 A1|G#1.5 F#.5 G#1|A3|A3|G'3|G'1.5 F#'.5 E'1|D'2 B1|G1.5 A.5 B1|C'2 A1|A1.5 G#.5 A1|B2 G#1|E3|G'3|G'1.5 F#'.5 E'1|D'2 B1|G1.5 A.5 B1|C'1.5 B.5 A1|G#1.5 F#.5 G#1|A3|A3", 'Am Am G G Am Am E E Am Am G G Am E Am Am C C G G Am Am E E C C G G Am E Am Am', 1),
  noel: song('The First Noel', 88, 3, NO + NO + "E.5 D.5|C1.5 D.5 E.5 F.5|G2 C'.5 B.5|A2 A1|G3|C'1 B1 A1|G1 A1 B1|C'1 G1 F1|E3", 'C C F C F G C C C C F C F G C C C C F C F G C C', 1),
  jingle: song('Jingle Bells', 104, 4, JB + "E1 D1 D1 E1|D2 G2|" + JB + "G1 G1 F1 D1|C4", 'C C C C F C G G C C C C F C G C'),
  joy: song('Joy to the World', 92, 2, "C'1 B.75 A.25|G1.5 F.5|E1 D1|C1.5 G.5|A1.5 A.5|B1.5 B.5|C'1.5 C'.5|C'.5 B.5 A.5 G.5|G.75 F.25 E.5 C'.5|C'.5 B.5 A.5 G.5|G.75 F.25 E.5 E.5|E.5 E.5 E.5 E.25 F.25|G1.5 F.25 E.25|D.5 D.5 D.5 D.25 E.25|F1.5 E.25 D.25|C.5 C'1 A.5|G.75 F.25 E.5 F.5|E1 D1|C2", 'C C G C F G C C C C C C C G G C C G C'),
  halls: song('Deck the Halls', 108, 4, "G1.5 F.5 E1 D1|C1 D1 E1 C1|D.5 E.5 F.5 D.5 E1.5 D.5|C1 B,1 C2|G1.5 F.5 E1 D1|C1 D1 E1 C1|D.5 E.5 F.5 D.5 E1.5 D.5|C1 B,1 C2|D1.5 E.5 F1 D1|E1.5 F.5 G1 D1|E.5 F#.5 G1 A.5 B.5 C'1|B1 A1 G2|G1.5 F.5 E1 D1|C1 D1 E1 C1|A.5 A.5 A.5 A.5 G1.5 F.5|E1 D1 C2", 'C C G C C C G C G C G G C C F C'),
};
const add = (k, ...a) => { SONGS[k] = song(...a); };
const BH = "C1 E1 F1 ", WASH = "E.5 C.5 C.5 G,.5 C.5 C.5|E.5 C.5 E.5 G.5 F.5 E.5|F.5 D.5 D.5 A,.5 D.5 D.5|F.5 D.5 F.5 A.5 G.5 F.5|E.5 C.5 C.5 G,.5 C.5 C.5|E.5 C.5 E.5 G.5 F.5 E.5|F.5 E.5 F.5 D.5 G.5 F.5|E.5 C.5 C.5 C1 ";
add('saints', 'When the Saints Go Marching In', 112, 4, "R1 C1 E1 F1|G4|R1 C1 E1 F1|G4|R1 C1 E1 F1|G2 E2|C2 E2|D4|R1 E1 E1 D1|C3 E1|G2 G2|F4|R2 E1 F1|G2 E2|C2 D2|C4", 'C C C C C C C G C C C F F C G C');
add('yankee', 'Yankee Doodle', 116, 4, "C1 C1 D1 E1|C1 E1 D1 G,1|C1 C1 D1 E1|C2 B,2|C1 C1 D1 E1|F1 E1 D1 C1|B,1 G,1 A,1 B,1|C2 C2|A,1.5 B,.5 A,1 G,1|A,1 B,1 C2|G,1.5 A,.5 G,1 F,1|E,2 G,2|A,1.5 B,.5 A,1 G,1|A,1 B,1 C1 A,1|G,1 C1 B,1 D1|C2 C2", 'C G C G C F G C F F C C F F G C');
add('america', 'America the Beautiful', 88, 4, "G1|G1.5 E.5 E1 G1|G1.5 D.5 D1 E1|F1 G1 A1 B1|G3 G1|G1.5 E.5 E1 G1|G1.5 D.5 D1 D'1|C#'1 D'1 E'1 A1|D'3 G1|E'1.5 E'.5 D'1 C'1|C'1.5 B.5 B1 C'1|D'1 B1 A1 G1|C'3 C'1|C'1.5 A.5 A1 C'1|C'1.5 G.5 G1 G1|A1 C'1 G1 D'1|C'3", 'C G G C C G D G C G G C F C F C', 1);
add('grace', 'Amazing Grace', 80, 3, "G1|C'2 E'.5 C'.5|E'2 D'1|C'2 A1|G2 G1|C'2 E'.5 C'.5|E'2 D'1|G'3|G'2 E'1|G'2 E'.5 C'.5|E'2 D'1|C'2 A1|G2 G1|C'2 E'.5 C'.5|E'2 D'1|C'3|C'3", 'C C F C C C G G C C F C C G C C', 1);
const BATTLE = "C'.75 D'.25|E'.75 E'.25 E'.75 D'.25 C'1 C'.75 B.25|A.75 A.25 A.75 B.25 C'.75 B.25 C'.75 A.25|G.75 A.25 G.75 E.25 G1 G.75 F.25|E.75 G.25 C'.75 D'.25 E'.75 E'.25 D'.75 C'.25|", CHO = "G1.5 F.5 E.75 G.25 C'.75 D'.25|E'2 C'2|A1.5 B.5 C'.75 B.25 C'.75 A.25|G2 E2|G1.5 F.5 E.75 G.25 C'.75 D'.25|E'2 C'2|C'1 D'1 C'1 B1|C'4";
add('battle', 'Battle Hymn of the Republic', 100, 4, CHO + '|' + CHO, 'C C F C C Am G C C C F C C Am G C');
add('washer', 'The Irish Washerwoman', 168, 3, "G.5 F.5|" + WASH + "G.5 F.5|" + WASH, 'C C Dm G C C G C C C Dm G C C G C', 1);
add('derry', 'Londonderry Air', 72, 4, "R.5 B,.5 C.5 D.5|E1.5 D.5 E.5 A.5 G.5 E.5|D.5 C.5 A,1.5 C.5 E.5 F.5|G1.5 A.5 G.5 E.5 C.5 E.5|D2.5 B,.5 C.5 D.5|E1.5 D.5 E.5 A.5 G.5 E.5|D.5 C.5 A,1.5 B,.5 C.5 D.5|E1.5 F.5 E.5 D.5 C.5 D.5|C2.5 G.5 A.5 B.5|C'1.5 B.5 B.5 A.5 G.5 A.5|G.5 E.5 C1.5 G.5 A.5 B.5|C'1.5 B.5 B.5 A.5 G.5 E.5|D2.5 G.5 G.5 G.5|E'1.5 D'.5 D'.5 C'.5 A.5 C'.5|G.5 E.5 C1.5 B,.5 C.5 D.5|E.5 A.5 G.5 E.5 D.5 C.5 A,.5 B,.5|C4", 'C F C G C F G C F C Am G C C G C', 2);
add('ode', 'Ode to Joy', 100, 4, "E1 E1 F1 G1|G1 F1 E1 D1|C1 C1 D1 E1|E1.5 D.5 D2|E1 E1 F1 G1|G1 F1 E1 D1|C1 C1 D1 E1|D1.5 C.5 C2|D1 D1 E1 C1|D1 E.5 F.5 E1 C1|D1 E.5 F.5 E1 D1|C1 D1 G,2|E1 E1 F1 G1|G1 F1 E1 D1|C1 C1 D1 E1|D1.5 C.5 C2", 'C G C G C G C C G C G G C G C C');
add('canon', 'Canon, after Pachelbel', 84, 4, "E'2 C'2|D'2 B2|C'2 A2|B2 G2|A2 F2|G2 E2|A2 F2|B2 G2|C'1 E'1 G'1 E'1|D'1 F'1 E'1 D'1|C'1 E'1 D'1 C'1|B1 D'1 C'1 B1|A1 C'1 B1 A1|G1 C'1 B1 C'1|A1 C'1 B1 A1|B2 D'2", 'C G Am Em F C F G C G Am Em F C F G');
add('spring', 'Spring, after Vivaldi', 104, 4, "C1|E1 E1 E1 D.5 C.5|G3 G.5 F.5|E1 E1 E1 D.5 C.5|G3 G.5 F.5|E1 F.5 G.5 F1 E1|D3 C1|E1 E1 E1 D.5 C.5|G3 G.5 F.5|E1 E1 E1 D.5 C.5|G3 G.5 F.5|E1 F.5 G.5 F1 E1|D2 B,1 G,1|C4", 'C C C C C G C C C C C G C', 1);
add('king', 'In the Hall of the Mountain King', 108, 4, "A,.5 B,.5 C.5 D.5 E.5 C.5 E1|D#.5 B,.5 D#1 D.5 A#,.5 D1|A,.5 B,.5 C.5 D.5 E.5 C.5 E.5 A.5|G.5 E.5 C.5 E.5 G2|A,.5 B,.5 C.5 D.5 E.5 C.5 E1|D#.5 B,.5 D#1 D.5 A#,.5 D1|A,.5 B,.5 C.5 D.5 E.5 C.5 E.5 A.5|G.5 E.5 C.5 E.5 A2", 'Am Am Am C Am Am Am Am');
add('light', 'This Little Light of Mine', 96, 4, "G.5 G1 E.5 G1 A1|C'1 C'1 A1 G1|G.5 G1 E.5 G1 A1|C'4|A.5 A1 G.5 A1 C'1|D'1 C'1 A1 G1|G.5 G1 E.5 G1 A1|C'1 A1 G2|G.5 G1 E.5 G1 A1|C'1 C'1 A1 G1|E1 E1 G1 A1|C'1 A1 G1 E1|C'1 C'1 A1 C'1|G1 G1 E1 D1|C4", 'C C C C F F C C C C C Am F G C');
add('blues', 'Twelve Bars on Main Street', 116, 4, "C.5 E.5 G.5 A.5 A#.5 A.5 G.5 E.5|C1 R1 G.5 A.5 C'1|A#.5 A.5 G.5 E.5 G1 R1|C'.5 A.5 G.5 E.5 C1 R1|F.5 A.5 C'.5 D'.5 D#'.5 D'.5 C'.5 A.5|F1 R1 C'.5 D'.5 C'1|C.5 E.5 G.5 A.5 A#.5 A.5 G.5 E.5|G1 E1 C1 R1|G.5 B.5 D'.5 E'.5 F'.5 E'.5 D'.5 B.5|F.5 A.5 C'.5 D'.5 C'.5 A.5 F1|E.5 G.5 A.5 G.5 E.5 D.5 C1|G1 A.5 B.5 C'1 R1", 'C C C C F F C C G F C G');
add('boogie', 'Courthouse Boogie', 144, 4, "E.5 G.5 E.5 G.5 A.5 G.5 E.5 C.5|E.5 G.5 A.5 G.5 C'1 R1|E.5 G.5 E.5 G.5 A.5 G.5 E.5 C.5|D#.5 E.5 C1 R2|A.5 C'.5 A.5 C'.5 D'.5 C'.5 A.5 F.5|A1 C'1 F1 R1|E.5 G.5 E.5 G.5 A.5 G.5 E.5 C.5|C'1 A1 G1 E1|D'.5 B.5 D'.5 B.5 G1 B1|C'.5 A.5 C'.5 A.5 F1 A1|G.5 E.5 D#.5 E.5 C1 E1|C'1 G1 C'2", 'C C C C F F C C G F C C');
add('soul', 'Porch Light', 84, 4, "E1.5 G.5 A1 G1|E.5 D.5 C1 R2|C1.5 D.5 E1 G1|D3 R1|E1.5 G.5 A1 C'1|A.5 G.5 E1 R1 G1|A1 G.5 E.5 D1 E1|C3 R1|C'1.5 A.5 G1 A1|C'.5 A.5 G1 E2|A1.5 G.5 E1 D1|G3 R1|E1.5 G.5 A1 C'1|D'.5 C'.5 A1 G1 E1|F1 E1 D1 B,1|C4", 'C Am F G C Am F C F C F G C Am G C');
add('minor', 'Somebody’s in the Attic', 100, 4, "A1 E.5 A.5 C'1 B1|A.5 G#.5 A.5 B.5 E2|F1 D.5 F.5 A1 G#1|B2 E2|A1 E.5 A.5 C'1 E'1|D'.5 C'.5 B.5 A.5 G#2|F.5 A.5 D'.5 C'.5 B.5 A.5 G#.5 B.5|A3 R1", 'Am Am Dm E Am E Dm Am');
/** What each kind of act plays, and how it sounds. */
const SETS = { carol: [['silent', 'green', 'noel', 'tannen', 'joy', 'halls'], 'choir', .9], gospel: [['light', 'grace', 'saints', 'battle'], 'gospel', .95], irish: [['washer', 'washer', 'derry'], 'fiddle', 1], pipes: [['grace', 'battle', 'saints'], 'pipes', .95], folk: [['saints', 'light', 'boogie', 'soul'], 'fiddle', .95], rock: [['blues', 'boogie', 'soul'], 'rock', 1], screen: [['soul', 'blues', 'boogie'], 'rock', 1], brass: [['saints', 'yankee', 'america', 'battle'], 'brassy', 1], school: [['saints', 'ode', 'yankee'], 'brassy', .86], quartet: [['canon', 'spring', 'ode'], 'bowed', .95], strings: [['canon', 'spring', 'ode', 'derry'], 'bowed', .9], spooky: [['minor', 'king', 'blues'], 'spook', 1] };
const MARCH = { christmas: ['joy', 'halls', 'jingle'], mlk: ['battle', 'saints', 'light'], july4: ['yankee', 'battle', 'saints'], pink: ['light', 'saints', 'ode'], halloween: ['king', 'minor', 'saints'] };
const ROOT = { C: 48, G: 43, F: 41, Am: 45, E: 40, D: 50, Dm: 50, Em: 40 }, CH = { C: [0, 4, 7], G: [0, 4, 7], F: [0, 4, 7], Am: [0, 3, 7], E: [0, 4, 7], D: [0, 4, 7], Dm: [0, 3, 7], Em: [0, 3, 7] };
const LIVE = new Set(['bowed', 'fiddle', 'pipes', 'gospel', 'rock', 'brassy', 'spook']);
const hz = m => 440 * 2 ** ((m - 69) / 12);

export class Sound {
  constructor() { this.on = true; this.ctx = null; this.cam = { x: 960, y: 400, w: 900 }; this.recent = []; }
  begin() {
    if (this.ctx) return this.ctx.resume(); const C = this.ctx = new (window.AudioContext || window.webkitAudioContext)(), g = (v, to) => { const n = C.createGain(); n.gain.value = v; if (to) n.connect(to); return n; };
    const comp = C.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; comp.connect(C.destination); this.master = g(0, comp); this.master.gain.linearRampToValueAtTime(this.on ? 1.25 : 0, C.currentTime + 3);
    const len = C.sampleRate * 2.6, ir = C.createBuffer(2, len, C.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let l = 0; for (let i = 0; i < len; i++) { l += ((Math.random() * 2 - 1) - l) * .45; d[i] = l * (1 - i / len) ** 2.6; } } const rv = C.createConvolver(); rv.buffer = ir; rv.connect(g(.55, this.master)); this.wet = rv;
    const bus = (v, wet) => { const n = g(v, this.master); n.connect(g(wet, rv)); return n; }; this.music = bus(.5, .7); this.choirPan = C.createStereoPanner(); this.choirBus = bus(0, .9); this.choirPan.connect(this.choirBus); this.bandPan = C.createStereoPanner(); this.band = bus(0, .3); this.bandPan.connect(this.band); this.fxBus = bus(.6, .35);
    const nb = C.createBuffer(1, C.sampleRate * 4, C.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.noise = nb;
    const bed = (type, f, q) => { const s = C.createBufferSource(); s.buffer = nb; s.loop = true; s.playbackRate.value = R(.8, 1.1); const b = C.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const a = g(0, this.master); s.connect(b); b.connect(a); s.start(0, R(0, 3)); return a; };
    this.water = bed('bandpass', 2100, .5); this.water2 = bed('bandpass', 620, .6); this.crowd = bed('bandpass', 430, 1.1); this.crowd2 = bed('bandpass', 760, 1.6); this.wind = bed('lowpass', 260, .4);
    this.tunes = { bus: this.music, next: C.currentTime + 2, style: 'box' }; this.march = { bus: this.bandPan, next: 0, style: 'band' }; this.gig = { bus: this.choirPan, next: 0 };
  }
  toggle(v) { this.on = v; if (this.ctx) { this.master.gain.cancelScheduledValues(0); this.master.gain.setTargetAtTime(v ? 1.25 : 0, this.ctx.currentTime, .3); } }
  // ---------- Instruments ----------
  tone(type, f, t, dur, v, to, { a = .005, r = .1, lp, slide, vib } = {}) { const C = this.ctx, o = C.createOscillator(), g = C.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); if (r < 0) g.gain.exponentialRampToValueAtTime(.0001, t + dur); else { g.gain.setValueAtTime(v, t + Math.max(a, dur - r)); g.gain.linearRampToValueAtTime(.0001, t + dur); } let end = g; if (lp) { const b = C.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = lp; g.connect(b); end = b; } if (vib) { const l = C.createOscillator(), lg = C.createGain(); l.frequency.value = 5.2; lg.gain.value = f * vib; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur + .05); } o.connect(g); end.connect(to); o.start(t); o.stop(t + dur + .05); }
  hiss(t, dur, v, to, f, q = 1, type = 'bandpass') { const C = this.ctx, s = C.createBufferSource(), b = C.createBiquadFilter(), g = C.createGain(); s.buffer = this.noise; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(b); b.connect(g); g.connect(to); s.start(t, R(0, 3), dur + .05); }
  box(m, t, v, to) { const f = hz(m); this.tone('sine', f, t, 2.2, v, to, { r: -1 }); this.tone('sine', f * 3.01, t, .7, v * .22, to, { r: -1 }); this.tone('sine', f * 5.4, t, .25, v * .1, to, { r: -1 }); }
  keys(m, t, d, v, to) { const f = hz(m); this.tone('triangle', f, t, Math.max(1, d * 1.4), v, to, { r: -1, lp: 1500 }); this.tone('sine', f * 2, t, .6, v * .2, to, { r: -1 }); }
  strings(m, t, d, v, to) { const f = hz(m); for (const k of [.997, 1.003]) this.tone('sawtooth', f * k, t, d + .5, v * .5, to, { a: .5, r: .6, lp: 760 }); }
  ah(m, t, d, v, to) { const f = hz(m); for (const k of [.996, 1, 1.005]) this.tone('sawtooth', f * k, t, d * .97, v * .34, to, { a: .09, r: .14, lp: 980, vib: .004 }); this.tone('sine', f, t, d * .97, v * .6, to, { a: .07, r: .14 }); }
  brass(m, t, d, v, to) { const f = hz(m); for (const k of [.997, 1.004]) this.tone('sawtooth', f * k, t, d * .82, v * .5, to, { a: .025, r: .05, lp: 1700 }); }
  bow(m, t, d, v, to, lp = 1900) { const f = hz(m); for (const k of [.998, 1.003]) this.tone('sawtooth', f * k, t, d * .98, v * .5, to, { a: .05, r: .08, lp, vib: .006 }); }
  pluck(m, t, v, to, lp = 1800, d = .7) { const f = hz(m); this.tone('sawtooth', f, t, d, v, to, { r: -1, lp }); this.tone('triangle', f, t, d * 1.3, v * .8, to, { r: -1 }); }
  lead(m, t, d, v, to) { const f = hz(m); for (const [q, k] of [['sawtooth', 1], ['square', 1.004]]) this.tone(q, f * k, t, d * .95, v * .4, to, { a: .008, r: .06, lp: 1500, vib: d > .7 ? .006 : 0 }); }
  kick(t, v, to) { this.tone('sine', 110, t, .2, v, to, { r: -1, slide: 42 }); }
  snare(t, v, to) { this.hiss(t, .13, v, to, 1900, .6); this.tone('triangle', 190, t, .08, v * .5, to, { r: -1, slide: 120 }); }
  /** Melody for the year-round acts. */
  voice(style, m, at, d, to) { if (style === 'bowed') { this.bow(m + 12, at, d, .085, to); this.bow(m, at, d, .05, to, 1200); } else if (style === 'fiddle') { this.bow(m + 12, at, d, .1, to, 2600); this.pluck(m, at, .03, to); } else if (style === 'pipes') { const f = hz(m + 12); this.tone('sawtooth', f, at, d, .06, to, { a: .01, r: .02, lp: 2600 }); this.tone('square', f * 1.003, at, d, .025, to, { a: .01, r: .02, lp: 2000 }); } else if (style === 'gospel') { this.ah(m, at, d, .12, to); this.ah(m - 5, at, d, .03, to); } else if (style === 'rock') this.lead(m + 12, at, d, .12, to); else if (style === 'brassy') { this.brass(m + 12, at, d, .1, to); this.brass(m, at, d, .06, to); } else { this.tone('sine', hz(m + 12), at, d, .1, to, { a: .06, r: .1, vib: .022 }); this.tone('square', hz(m), at, d * .8, .02, to, { lp: 900 }); } }
  /** And what goes on underneath it. */
  under(style, r, n, T, b, bar, i, to) {
    const D = b * bar; if (style === 'bowed') { this.bow(r, T, D, .06, to, 700); n.forEach((x, k) => this.bow(r + 12 + x, T, D, .022, to, 1000)); return; }
    if (style === 'pipes') { for (const x of [0, 7, 12]) this.tone('sawtooth', hz(36 + x), T, D + .05, .028, to, { a: .03, r: .03, lp: 800 }); for (let k = 0; k < bar * 2; k++) this.snare(T + k * b / 2, k % 2 ? .02 : .05, to); this.kick(T, .2, to); return; }
    if (style === 'fiddle') { for (let k = 0; k < bar; k++) { this.pluck(k % 2 ? r + 7 - 12 : r - 0, T + k * b, .09, to, 700); n.forEach(x => this.pluck(r + 12 + x, T + (k + .5) * b, .022, to, 2200, .25)); } this.kick(T, .14, to); this.hiss(T + D / 2, .06, .03, to, 900, 1); return; }
    if (style === 'gospel') { n.forEach(x => this.tone('sine', hz(r + 12 + x), T, D, .035, to, { a: .03, r: .1, vib: .005 })); this.tone('triangle', hz(r), T, D, .1, to); for (let k = 1; k < bar; k += 2) for (let q = 0; q < 4; q++) this.hiss(T + k * b + R(0, .02), .05, .04, to, R(1300, 2200), .9); return; }
    if (style === 'spook') { this.tone('triangle', hz(r - 12), T, D, .12, to); n.forEach((x, k) => this.pluck(r + 12 + x, T + (k + 1) * b * .75, .04, to, 1200)); for (let k = 0; k < bar; k++) this.hiss(T + k * b, .05, .03, to, 4200, 2); return; }
    if (style === 'brassy') { for (let k = 0; k < bar; k++) { this.brass(k % 2 ? r + 7 - 12 : r - 12, T + k * b, b * .5, .09, to); if (k % 2) { n.forEach(x => this.brass(r + 12 + x, T + k * b, b * .35, .025, to)); this.snare(T + k * b, .05, to); } else this.kick(T + k * b, .22, to); } return; }
    const w = [0, 4, 7, 9, 10, 9, 7, 4]; for (let k = 0; k < bar * 2; k++) this.tone('triangle', hz(r - 12 + w[k % 8]), T + k * b / 2, b * .46, .16, to, { r: .04 }); for (let k = 0; k < bar; k++) { k % 2 ? this.snare(T + k * b, .1, to) : this.kick(T + k * b, .36, to); for (const q of [0, .5]) this.hiss(T + (k + q) * b, .04, .03, to, 7000, .6, 'highpass'); n.forEach(x => this.pluck(r + 12 + x, T + (k + .5) * b, .018, to, 1600, .2)); }
  }
  bell(f, t, v, to, d = 4) { for (const [k, a, l] of [[.5, .5, 1], [1, 1, 1], [1.19, .5, .7], [1.5, .3, .6], [2, .5, .5], [2.66, .2, .3]]) this.tone('sine', f * k, t, d * l, v * a, to, { r: -1 }); }
  /** Queue up a whole song on a player. */
  /** Notes are made just before they sound, so starting a song never stalls the picture. */
  later(at, fn) { (this.queue ??= []).push([at, fn]); }
  play(p, s, style, t, vol = 1) {
    const b = 60 / s.bpm, bars = s.chords.length, total = (s.pickup + bars * s.bar) * b; let at = t; s.notes.forEach(([m, n]) => { const d = n * b, T0 = at; if (m !== null) this.later(T0, () => { const at = T0; if (LIVE.has(style)) this.voice(style, m, at, d, p.bus); else if (style === 'box') this.box(m + 12, at, .13 * vol, p.bus); else if (style === 'keys') { this.keys(m, at, d, .2 * vol, p.bus); } else if (style === 'choir') { this.ah(m, at, d, .1 * vol, this.choirPan); this.box(m + 12, at, .025, this.music); } else if (style === 'band') { this.brass(m, at, d, .12, p.bus); this.brass(m - 12, at, d, .09, p.bus); this.tone('sine', hz(m + 24), at, d * .7, .025, p.bus, { a: .03 }); } }); at += d; });
    s.chords.forEach((c, i) => {
      const T = t + (s.pickup + i * s.bar) * b, r = ROOT[c], n = CH[c], D = s.bar * b; this.later(T, () => {
      if (LIVE.has(style)) return this.under(style, r, n, T, b, s.bar, i, p.bus); if (style === 'band') { for (let k = 0; k < s.bar; k++) { this.tone('triangle', hz(k % 2 ? r + 7 : r), T + k * b, b * .6, .2, p.bus, { r: .1 }); this.tone('sine', 62, T + k * b, .2, k % 2 ? .12 : .4, p.bus, { r: -1, slide: 40 }); for (const [q, v] of [[0, .1], [.5, .07], [.75, .05]]) this.hiss(T + (k + q) * b, .09, v, p.bus, 2600, .6); if (k % 2) n.forEach(x => this.brass(r + 12 + x, T + k * b, b * .4, .035, p.bus)); } if (i % 4 === 0) this.hiss(T, .9, .07, p.bus, 6500, .4, 'highpass'); return; }
      if (style === 'choir') { n.forEach((x, k) => this.ah(r + (k ? 12 : 0) + x, T, D, .05, this.choirPan)); return; }
      const soft = style === 'box' ? .75 : 1; this.keys(r, T, D, .13 * soft * vol, p.bus); const arp = [...n.map(x => r + 12 + x), r + 24 + n[0]], st = s.bar === 3 ? [1, 2] : s.bar === 2 ? [1, 1.5] : [1, 2, 3]; st.forEach((q, k) => this.keys(arp[(k + 1) % 4], T + q * b, b, .065 * vol, p.bus)); if (style === 'box') n.forEach((x, k) => this.strings(r + 12 + x, T, D, .02 * vol, p.bus)); }); });
    p.next = t + total; return total;
  }
  // ---------- Sounds that belong to a place ----------
  at(x) { const d = Math.abs(x - this.cam.x) / Math.max(300, this.cam.w); return { pan: clamp((x - this.cam.x) / this.cam.w * 1.5, -.9, .9), v: clamp(1.15 - d * 1.1, 0, 1) }; }
  fx(k, x = this.cam.x, v = 1) {
    if (!this.ctx || !this.on) return; const C = this.ctx, t = C.currentTime + .01, q = this.at(x); if (q.v < .05) return; const o = C.createGain(), p = C.createStereoPanner(); o.gain.value = q.v * v; p.pan.value = q.pan; o.connect(p); p.connect(this.fxBus); setTimeout(() => p.disconnect(), 7000);
    switch (k) {
      case 'clop': this.tone('sine', R(620, 760), t, .06, .16, o, { r: -1, slide: 300 }); this.hiss(t, .03, .07, o, 1700, 2); break;
      case 'bark': for (const d of [0, .22]) { this.tone('sawtooth', 420, t + d, .11, .14, o, { r: -1, slide: 190, lp: 1300 }); this.hiss(t + d, .07, .08, o, 900, 1); } break;
      case 'coin': this.tone('sine', 1900, t, .3, .06, o, { r: -1 }); this.hiss(t + .04, .22, .06, o, 1500, 1); break;
      case 'plop': this.tone('sine', 300, t, .16, .25, o, { r: -1, slide: 90 }); this.hiss(t, .1, .1, o, 600, 1); break;
      case 'chime': [72, 76, 79, 84].forEach((m, i) => this.box(m, t + i * .09, .09, o)); break;
      case 'sparkle': for (let i = 0; i < 16; i++) this.box(72 + [0, 2, 4, 7, 9][i % 5] + 12 * (i / 5 | 0), t + i * .06, .07, o); break;
      case 'tumble': for (let i = 0; i < 5; i++) this.hiss(t + i * .11 + R(0, .04), .09, .18, o, R(250, 700), 1.5); break;
      case 'rustle': this.hiss(t, .5, .2, o, 3200, .5); this.hiss(t + .12, .4, .14, o, 1800, .6); break;
      case 'bump': this.tone('sine', 120, t, .15, .4, o, { r: -1, slide: 50 }); this.hiss(t, .06, .12, o, 1100, 1); break;
      case 'wings': for (let i = 0; i < 9; i++) this.hiss(t + i * .07, .06, .07 * (1 - i / 10), o, 1300, .8); break;
      case 'wind': this.hiss(t, 1.6, .12, o, 480, .7); break;
      case 'quack': for (const d of [0, .17]) this.tone('sawtooth', 330, t + d, .1, .07, o, { r: -1, slide: 260, lp: 1500 }); break;
      case 'click': this.hiss(t, .03, .2, o, 3400, 2); this.hiss(t + .07, .03, .15, o, 2600, 2); break;
      case 'cheer': for (let i = 0; i < 26; i++) this.hiss(t + R(0, 1.8), .05, .07, o, R(1300, 2600), .8); for (let i = 0; i < 6; i++) { const f = R(300, 560); this.tone('sawtooth', f, t + R(0, .5), R(.6, 1.2), .02, o, { a: .15, r: .4, lp: 1200, slide: f * 1.25 }); } break;
      case 'horn': [60, 64, 67, 72].forEach((m, i) => [0, 7].forEach(z => this.tone('sawtooth', hz(m - 12 + z), t + i * .28, i === 3 ? 1 : .24, .06, o, { lp: 900, a: .03 }))); break;
      case 'siren': this.tone('sine', 380, t, 1.3, .07, o, { a: .3, r: .2, slide: 720 }); this.tone('sine', 720, t + 1.3, 1.5, .07, o, { a: .02, r: .5, slide: 360 }); break;
      case 'rev': this.tone('sawtooth', 48, t, .9, .22, o, { a: .1, r: .3, lp: 420, slide: 92 }); this.tone('square', 32, t, .9, .1, o, { a: .1, r: .3, lp: 300, slide: 60 }); break;
      case 'boom': this.tone('sine', 78, t, 1.1, .42, o, { r: -1, slide: 30 }); this.hiss(t, .9, .16, o, 260, .5, 'lowpass'); this.hiss(t + .05, .5, .05, o, 1600, .5); break;
      case 'whoosh': this.tone('sine', 420, t, 1.1, .022, o, { a: .1, r: .3, slide: 1500 }); this.hiss(t, 1, .03, o, 2400, 2); break;
      case 'crackle': for (let i = 0; i < 22; i++) this.hiss(t + .5 + R(0, 1.3), .03, R(.03, .09), o, R(2500, 5200), 1.5); break;
      case 'handbell': this.bell(1046, t, .2, o, 3.2); break;
      case 'bells': for (let i = 0; i < 26; i++) this.tone('sine', [2093, 2637, 3136][i % 3], t + i * .16, .16, .02, o, { r: -1 }); break;
      case 'jing': this.tone('sine', pick([2637, 3136, 2349]), t, .14, .018, o, { r: -1 }); break;
    }
  }
  /** The steeple bells: the old Westminster phrase on the hour. */
  hourBell() { if (!this.ctx || !this.on) return; const C = this.ctx, o = C.createGain(), q = this.at(419); o.gain.value = .25 + q.v * .4; o.connect(this.fxBus); setTimeout(() => o.disconnect(), 14000); const t = C.currentTime + .1; [[329.6, 0], [261.6, .85], [293.7, 1.7], [196, 2.55], [196, 4.25], [293.7, 5.1], [329.6, 5.95], [261.6, 6.8]].forEach(([f, d]) => this.bell(f, t + d, .09, o)); }
  tick(w, view, dt) {
    this.cam = view; if (!this.ctx || this.ctx.state !== 'running') return; const C = this.ctx, t = C.currentTime; if (this.queue?.length) this.queue = this.queue.filter(([at, fn]) => { if (at > t + .7) return true; fn(); return false; }); const set = (p, v, k = .5) => p.setTargetAtTime(v, t, k), h = w.h, zoom = clamp(900 / view.w, .7, 1.8);
    const fd = Math.hypot(view.x - FX, (view.y - FY) * .6) / view.w, fv = clamp(1 - fd * 1.2, 0, 1) * zoom; set(this.water.gain, .022 * fv); set(this.water2.gain, .03 * fv); const n = w.people.filter(a => !a.hidden && Math.abs(a.x - view.x) < view.w * .6).length; set(this.crowd.gain, Math.min(.06, n * .0007) * (1 + .4 * Math.sin(t * 1.7) * Math.sin(t * .61))); set(this.crowd2.gain, Math.min(.03, n * .00036) * (1 + .6 * Math.sin(t * 2.3) * Math.sin(t * .9))); set(this.wind.gain, .012 + .008 * Math.sin(t * .21));
    // the nearest band
    let bd = null, bv = 0, bx = 0; if (running(h)) for (const u of w.parade.list) if (u.band) { const x = unitX(u, h) - u.len / 2, v = clamp(1.25 - Math.abs(x - view.x) / (view.w * .75 + 120), 0, 1); if (v > bv) { bv = v; bd = u; bx = x; } } set(this.band.gain, bv * .42, .4); set(this.bandPan.pan, clamp((bx - view.x) / view.w * 1.4, -.8, .8), .3); if (bd && t > this.march.next - .05) { const bands = w.parade.list.filter(u => u.band), M = MARCH[day.id] ?? MARCH.july4; this.play(this.march, SONGS[M[bands.indexOf(bd) % M.length]], 'band', t + .1); this.march.next += .01; }
    // the carols, or the carolers
    const q = this.at(1186), gig = w.show, loud = { strings: 1.1, quartet: 1.1, screen: .9, pipes: .8 }[gig] ?? 1; set(this.music.gain, gig || w.fire ? 0 : .5 * (1 - bv * .95), .6); set(this.choirBus.gain, gig ? (.16 + q.v * .62) * loud : 0, gig ? .8 : .3); set(this.choirPan.pan, q.pan, .3);
    if (gig !== this.was) { this.was = gig; this.queue = []; this.gig.next = t + 1.2; this.tunes.next = t + (gig ? 1 : 4); this.march.next = Math.min(this.march.next, t + .1); } const choose = pool => { const l = pool.filter(k => !this.recent.includes(k)), k = pick(l.length ? l : pool); this.recent.push(k); if (this.recent.length > 2) this.recent.shift(); return k; };
    if (gig && t > this.gig.next) { const [pool, style, sp] = SETS[gig], k = choose(pool), S1 = { ...SONGS[k], bpm: SONGS[k].bpm * sp * (gig === 'carol' && h > 20 ? .93 : 1) }; this.now = S1.name; this.play(this.gig, S1, style, t + .2); this.gig.next += R(3, 6); if (chance(.6)) this.later(this.gig.next - 3, () => this.fx('cheer', 1186, .6)); }
    if (!gig && !w.fire && t > this.tunes.next) { if (running(h) && bv > .3) this.tunes.next = t + 3; else { const pool = xmas() ? running(h) ? ['silent', 'noel'] : h > 20 || h < 7.6 || day.candles ? ['silent', 'green', 'noel', 'tannen'] : ['tannen', 'noel', 'green', 'joy', 'jingle', 'halls'] : day.songs, k = choose(pool), slow = { ...SONGS[k], bpm: SONGS[k].bpm * (h > 20 || !xmas() ? .84 : .92) }; this.now = slow.name; this.play(this.tunes, slow, h > 16.6 || h < 8 ? 'box' : 'keys', t + .2); this.tunes.next += R(5, 10); } }
    if (h > 7 && h < 16.8 && chance(dt * .22)) { const x = view.x + R(-.5, .5) * view.w, f = R(2400, 3600), o = C.createStereoPanner(); o.pan.value = clamp((x - view.x) / view.w * 1.6, -1, 1); o.connect(this.fxBus); setTimeout(() => o.disconnect(), 2500); for (let i = 0, k = 2 + Math.random() * 4; i < k; i++) this.tone('sine', f * R(.94, 1.06), t + i * R(.1, .16), .08, .016, o, { r: -1, slide: f * R(.8, 1.25) }); }
    // hooves
    const c = w.coach; if (c?.moving) { this.hoof = (this.hoof ?? 0) + c.v * dt; if (this.hoof > 5.2) { this.hoof = 0; this.fx('clop', c.x + c.dir * 40, .8); if (chance(.5)) this.fx('jing', c.x, .8); } } const hu = running(h) && w.parade.list.find(u => u.hooves); if (hu && chance(dt * 7)) this.fx('clop', unitX(hu, h) - 50, .7);
    const H = Math.floor(h); if (this.lastH !== undefined && H !== this.lastH && H > 7 && H < 24 && !(H > 17 && H < 21) && !w.show && !running(h)) this.hourBell(); this.lastH = H;
  }
}
