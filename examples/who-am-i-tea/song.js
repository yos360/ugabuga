// THE SONG — sunny marimba pop in C major, 120 BPM. Every sound comes from an event in score.js.
const path = require('path');
const { SR, Bus, reverb } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const { mtof } = require('./engine/music');
const sc = require('./score');
const { T, BEAT, DURATION, m, ev, clock, rounds, endStart } = sc;
const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), pad = bus(), keys = bus(), lead = bus(), fx = bus(), verb = bus();
const note = (n) => (typeof n === 'number' ? n : m(n));
const K = I.kick({ tail: 0.2 }), CL = I.clap(), SH = [I.shaker(1, 8), I.shaker(0.6, 9)];
const kicks = [];
const nBars = Math.ceil(endStart / (BEAT * 4));
clock.eachStep(0, nBars, 16, (t, b, s) => {
  if (s % 8 === 0 || s % 8 === 6) { drums.addMono(K, t, 0.7); kicks.push(t); }
  if (s % 8 === 4) drums.addMono(CL, t, 0.32);
  drums.addMono(SH[s % 2], t, s % 4 === 2 ? 0.2 : 0.12);
});
clock.eachStep(0, nBars + 1, 8, (t, b, s) => {
  const c = sc.chordAt(t); if (!c) return;
  const R = c.bass + 12;
  bass.addMono(I.pluck(s % 4 === 3 ? R + 7 : R, { decay: 0.2, cutoff: 1500 }), t, 0.55);
});
for (const c of sc.chords) { if (c.t0 > DURATION) continue; for (const n of c.notes) { const { L, R } = I.padNote(n, c.t1 - c.t0 + 0.1, { cutoff: 1500, attack: 0.15, release: 0.7 }); pad.addStereo(L, R, c.t0, 0.05); } }
clock.eachStep(0, nBars, 8, (t, b, s) => {
  const c = sc.chordAt(t); if (!c) return;
  const seq = [0, 1, 2, 1, 2, 1, 0, 1], nn = c.notes[seq[s % 8] % c.notes.length];
  lead.addMono(I.marimba(note(nn) + 24, { decay: 0.3 }), t, 0.3 + (s % 4 === 0 ? 0.08 : 0));
});
for (const q of rounds) {
  // four answers, rising
  for (let i = 0; i < 4; i++) { keys.addMono(I.marimba(q.midi[i], { decay: 0.5 }), q.optT[i], 0.3, -0.3 + i * 0.2); fx.addMono(I.pop(1500 + i * 150, 10 + i + q.i * 10), q.optT[i], 0.14); }
  // the clock
  q.ticks.forEach((t, s) => fx.addMono(I.woodTick(s % 2 ? 0.9 : 1.2), t, s % 2 ? 0.28 : 0.45));
  if (q.reveal != null) { // solved on screen: a bright rising chime
    for (const [i, f] of ['C6', 'E6', 'G6', 'C7'].entries()) keys.addMono(I.marimba(m(f), { decay: 0.6 }), q.reveal + i * 0.06, 0.32);
    fx.addMono(I.pop(1800, 70 + q.i), q.reveal, 0.2);
  }
}
// time is up, nothing is revealed: low buzz, then the ask
fx.addMono(I.subBoom(1.2), ev.lock, 0.5); fx.addMono(I.thud(80, 0.1), ev.lock, 0.55); fx.addMono(I.bwomp(), ev.lock, 0.25);
keys.addMono(I.marimba(m('G6')), ev.ask, 0.3); fx.addMono(I.pop(1500, 60), ev.ask, 0.25);
// a chime for each clue
for (const [i, t] of ev.clues.entries()) { keys.addMono(I.marimba(m(['E6', 'G6', 'C7'][i]), { decay: 0.5 }), t, 0.3); fx.addMono(I.pop(900 + i * 150, 200 + i), t, 0.22); }
// end card
fx.addMono(I.subBoom(1.5), ev.logo, 0.4);
for (const [i, f] of ['C5', 'E5', 'G5', 'C6'].entries()) { const b = I.bell(mtof(m(f)), 1.4, 1.6, 3.5); keys.addMono(b, ev.logo + i * 0.06, 0.1, -0.3 + i * 0.2); verb.addMono(b, ev.logo, 0.08); }
for (const [i, t] of ev.endLines.entries()) { keys.addMono(I.marimba(m(['E6', 'G6', 'C7', 'E7'][i])), t, 0.26); fx.addMono(I.pop(1300 + i * 100, 100 + i), t, 0.12); }
{ const mb = I.musicBox(m('C6'), { decay: 2.4 }); const tEnd = endStart + 3.2; keys.addMono(mb, tEnd, 0.2); verb.addMono(mb, tEnd, 0.2); }
MIX.sidechain([pad, bass], kicks);
const stems = { drums, bass, pad, keys, lead, fx, verb: reverb(verb, { room: 0.8, damp: 0.35 }) };
const GAIN = { drums: 0.32, bass: 0.7, pad: 2.2, keys: 1.3, lead: 1.5, fx: 0.85, verb: 1 };
const out = path.join(__dirname, 'out');
require('fs').mkdirSync(out, { recursive: true });
const mix = MIX.mixdown(stems, GAIN, { stemDir: null });
MIX.highpass(mix, 22); MIX.fadeOut(mix, DURATION - 1.0, DURATION);
const M = MIX.master(mix, 0.8, undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : null });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s${M.lufs !== undefined ? `, ${M.lufs.toFixed(1)} LUFS` : ''})`);
