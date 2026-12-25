// THE SONG — game-show chiptune in A minor, 120 BPM. Every sound comes from an event in score.js.
const path = require('path');
const { SR, Bus, reverb } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const { mtof } = require('./engine/music');
const sc = require('./score');
const { T, BEAT, DURATION, m, ev, clock, QS } = sc;
const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), pad = bus(), keys = bus(), lead = bus(), fx = bus(), verb = bus();
const END = T(12);
const note = (n) => (typeof n === 'number' ? n : m(n));
// own square-wave voice (chiptune)
function sq(midi, dur, duty = 0.5, vol = 1) {
  const f = mtof(midi), n = Math.floor(dur * SR), b = new Float32Array(n);
  for (let i = 0; i < n; i++) { const ph = (i * f / SR) % 1, e = Math.min(1, i / 60) * Math.exp(-3.2 * i / n); b[i] = (ph < duty ? 1 : -1) * 0.22 * e * vol; }
  return b;
}
const K = I.kick({ tail: 0.2 }), SN = I.snare(), HC = [I.hat(false, 11), I.hat(false, 12)], CR = I.crash(18);
const kicks = [];
clock.eachStep(0, 10, 16, (t, b, s) => {
  if (s % 4 === 0) { drums.addMono(K, t, 0.8); kicks.push(t); }
  if (s % 8 === 4) drums.addMono(SN, t, 0.4);
  if (s % 2 === 0) drums.addMono(HC[(s / 2) % 2], t, 0.1);
});
drums.addMono(CR, T(0), 0.3); drums.addMono(CR, ev.logo, 0.4);
clock.eachStep(0, 12, 8, (t, b, s) => {
  const c = sc.chordAt(t); if (!c) return;
  const R = c.bass + 12;
  if (s % 2 === 0) bass.addMono(I.bass(s % 4 === 2 ? R + 12 : R, BEAT * 0.45), t, 0.5);
});
for (const c of sc.chords) for (const n of c.notes) { const { L, R } = I.padNote(n, c.t1 - c.t0 + 0.1, { cutoff: 1300, attack: 0.2, release: 0.8 }); pad.addStereo(L, R, c.t0, 0.06); }
// arpeggio lead: 16ths over the chord
clock.eachStep(0, 10, 16, (t, b, s) => {
  const c = sc.chordAt(t); if (!c) return;
  const seq = [0, 1, 2, 1], nn = c.notes[seq[s % 4] % c.notes.length];
  if (s % 2 === 0) lead.addMono(sq(note(nn) + 24, 0.09, 0.25), t, 0.5, 0.45 + (b >= 6 ? 0.1 : 0));
});
// per question: option pops, ticking clock, reveal / lock
for (const q of QS) {
  for (let i = 0; i < 4; i++) { keys.addMono(I.marimba(q.midi[i]), q.optT[i], 0.26, -0.3 + i * 0.2); fx.addMono(I.pop(1300 + i * 120, 10 + i), q.optT[i], 0.14); }
  for (const [k, t] of q.ticks.entries()) { fx.addMono(I.pop(2400, 30 + k), t - q.len + q.len, 0.2); }
  for (let s = 0; s < q.len * 2; s++) fx.addMono(I.pop(s % 2 ? 1800 : 2200, 40 + s), q.c0 + s * 0.5, 0.1);
}
for (const t of [ev.rev1, ev.rev2]) {
  fx.addMono(I.thud(110, 0.08), t, 0.5);
  [['A5', 0], ['C6', 0.08], ['E6', 0.16], ['A6', 0.24]].forEach(([n, d]) => { const b = I.bell(mtof(m(n)), 0.9, 1.2, 3.5); keys.addMono(b, t + d, 0.14); verb.addMono(b, t + d, 0.1); });
}
fx.addMono(I.noiseSweep(BEAT * 2, 300, 2500, { q: 0.8, pink: true }), T(5, 2), 0.1, 0.4);
// time up: low buzz + thud, then the ask
fx.addMono(I.subBoom(1.2), ev.lock, 0.5); fx.addMono(I.thud(80, 0.1), ev.lock, 0.55);
lead.addMono(sq(m('A3'), 0.5, 0.5, 1), ev.lock, 0.45); lead.addMono(sq(m('Ab3'), 0.5, 0.5, 1), ev.lock + 0.02, 0.3);
keys.addMono(I.marimba(m('E6')), ev.ask, 0.3); fx.addMono(I.pop(1500, 60), ev.ask, 0.25);
// end card
fx.addMono(I.subBoom(1.5), ev.logo, 0.45);
for (const [i, f] of ['A4', 'C5', 'E5', 'A5'].entries()) { const b = I.bell(mtof(m(f)), 1.4, 1.6, 3.5); keys.addMono(b, ev.logo + i * 0.06, 0.1, -0.3 + i * 0.2); verb.addMono(b, ev.logo, 0.08); }
for (const [i, t] of ev.endLines.entries()) { keys.addMono(I.marimba(m(['C6', 'E6', 'A6', 'C7'][i])), t, 0.26); fx.addMono(I.pop(1300 + i * 100, 100 + i), t, 0.12); }
{ const mb = I.musicBox(m('A5'), { decay: 2.4 }); keys.addMono(mb, END, 0.2); verb.addMono(mb, END, 0.2); }
MIX.sidechain([pad, bass], kicks);
const stems = { drums, bass, pad, keys, lead, fx, verb: reverb(verb, { room: 0.8, damp: 0.35 }) };
const GAIN = { drums: 0.32, bass: 0.7, pad: 2.2, keys: 1.3, lead: 1.6, fx: 0.85, verb: 1 };
const out = path.join(__dirname, 'out');
const mix = MIX.mixdown(stems, GAIN, { stemDir: null });
MIX.highpass(mix, 22); MIX.fadeOut(mix, DURATION - 1.0, DURATION);
const M = MIX.master(mix, 0.8, undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : null });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s${M.lufs !== undefined ? `, ${M.lufs.toFixed(1)} LUFS` : ''})`);
