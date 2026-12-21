// THE SONG — tense quiz-show pop at 124 BPM. Every sound comes from an event in score.js.
const path = require('path');
const { SR, Bus, reverb, pingpong } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const { mtof } = require('./engine/music');
const sc = require('./score');
const { T, BEAT, DURATION, m, ev, clock } = sc;

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), pad = bus(), keys = bus(), lead = bus(), fx = bus();
const verb = bus(), dly = bus();
const pan = (x) => Math.max(-1, Math.min(1, x));
const END = T(16);
const note = (n) => (typeof n === 'number' ? n : m(n));
// while a question's clock runs the beat thins out to kick + ticks, so the clock is the loudest thing
const thinking = (t) => sc.Qs.some((q) => t >= q.ticks[0] && t < q.reveal);

// ---------- drums ----------
const K = I.kick({ tail: 0.24 }), CL = I.clap(), SN = I.snare(), HC = [I.hat(false, 11), I.hat(false, 12)], CR = I.crash(18);
const SH = [I.shaker(1, 15), I.shaker(0.6, 16)];
const kicks = [];
clock.eachStep(0, 16, 16, (t, b, s) => {
  const hook = b < 2, think = thinking(t);
  if (hook || think ? s % 8 === 0 : s % 4 === 0 || s === 10) { drums.addMono(K, t, hook ? 0.6 : think ? 0.55 : 0.8); kicks.push(t); }
  if (s % 8 === 4 && b >= 1 && !think) { drums.addMono(CL, t, hook ? 0.35 : 0.48); verb.addMono(CL, t, 0.18); }
  if (!hook && !think) drums.addMono(HC[s % 2], t, s % 2 ? 0.16 : 0.09, -0.3);
  if (s % 2 === 0 && !think) drums.addMono(SH[s % 4 === 0 ? 1 : 0], t, 0.1, 0.35);
});
// section downbeats: crash + thud + a snare roll in
const downs = sc.Qs.map((q) => q.t0).concat([ev.logo]);
for (const t of downs) { drums.addMono(CR, t, 0.3, -0.2); fx.addMono(I.thud(120, 0.06), t, 0.35); for (let i = 0; i < 3; i++) drums.addMono(SN, t - BEAT + i * BEAT / 6, 0.08 + i * 0.03, 0.1); fx.addMono(I.noiseSweep(0.3, 600, 5000, { q: 0.9, pink: true }), t - 0.5, 0.2); }

// ---------- bass ----------
clock.eachStep(0, 16, 8, (t, b, s) => {
  const c = sc.chordAt(t);
  if (!c) return;
  const R = c.bass + 12;
  if (b < 2 || thinking(t)) { if (s === 0 || s === 3) bass.addMono(I.bass(R, BEAT * 0.9), t, 0.45); return; }
  if (s === 0 || s === 3 || s === 4 || s === 6) bass.addMono(I.bass(s === 6 ? R + 7 : R, BEAT / 2 * (s === 0 ? 1.4 : 0.8)), t, 0.52);
});
bass.addMono(I.bass(m('C2') + 12, 2.2, { bright: 0.3, sub: 1 }), END, 0.5);

// ---------- pads ----------
for (const c of sc.chords) for (const n of c.notes) { const { L, R } = I.padNote(n, c.t1 - c.t0 + (c.t0 >= END ? 1.6 : 0.1), { cutoff: 1500, attack: 0.25, release: 1.1 }); pad.addStereo(L, R, c.t0, 0.07); }
clock.eachStep(14, 16, 8, (t, b, s) => {
  if (s % 2 !== 1) return;
  const c = sc.chordAt(t); if (!c) return;
  c.notes.forEach((n, i) => lead.addMono(I.guitar(note(n) + 12, 0.18, { bright: 0.5, seed: 50 + i + s }), t + i * 0.008, 0.07, 0.25));
});

// ---------- HOOK ----------
fx.addMono(I.thud(90, 0.08), ev.orb, 0.5); fx.addMono(I.boing(), ev.orb, 0.18, 0.2);
for (const [i, f] of ['A4', 'C5', 'E5', 'A5'].entries()) keys.addMono(I.marimba(m(f)), ev.title + i * BEAT / 4, 0.26, -0.3 + i * 0.2);
fx.addMono(I.pop(1600, 3), ev.sub, 0.22); fx.addMono(I.subBoom(0.8), ev.ask, 0.25);
for (const p of sc.pills) { keys.addMono(I.marimba(p.midi), p.t, 0.28); fx.addMono(I.pop(1800 + p.i * 200, 5 + p.i), p.t, 0.14); }

// ---------- QUESTIONS ----------
for (const q of sc.Qs) {
  fx.addMono(I.thud(110, 0.06), q.qIn, 0.3);
  q.ansIn.forEach((t, i) => keys.addMono(I.marimba(m(['A4', 'C5', 'E5', 'A5'][i])), t, 0.24, pan(-0.3 + i * 0.2)));
  q.ticks.forEach((t, i) => { const late = i >= 5; drums.addMono(I.woodTick(1.3 + i * 0.08), t, late ? 0.42 : 0.32, 0.1); drums.addMono(I.woodTick(1.9), t + BEAT / 2, late ? 0.24 : 0.16, -0.1); });
  if (q.open) {
    // no answer: a buzzer-ish low hit and a question-mark rise
    fx.addMono(I.subBoom(1.4), q.reveal, 0.45); fx.addMono(I.thud(80, 0.1), q.reveal, 0.5);
    for (const [i, f] of ['E5', 'G#5', 'B5'].entries()) keys.addMono(I.marimba(m(f)), q.reveal + BEAT + i * BEAT / 4, 0.24);
  } else {
    fx.addMono(I.subBoom(1.2), q.reveal, 0.4); fx.addMono(I.thud(100, 0.08), q.reveal, 0.5);
    for (const [i, f] of ['A5', 'C#6', 'E6', 'A6'].entries()) { const b = I.bell(mtof(m(f)), 1.0, 1.6, 3.5); keys.addMono(b, q.reveal + i * 0.045, 0.1, pan(-0.3 + i * 0.2)); verb.addMono(b, q.reveal, 0.08); }
  }
}

// ---------- END ----------
fx.addMono(I.subBoom(1.5), ev.logo, 0.45); drums.addMono(CR, ev.logo, 0.4, 0.2);
for (const [i, f] of ['C5', 'E5', 'G5', 'C6'].entries()) { const b = I.bell(mtof(m(f)), 1.4, 1.6, 3.5); keys.addMono(b, ev.logo + i * 0.06, 0.09, pan(-0.3 + i * 0.2)); verb.addMono(b, ev.logo, 0.08); }
for (const [i, l] of sc.endLines.entries()) { keys.addMono(I.marimba(m(['E5', 'G5', 'C6', 'E6'][i])), l.t, 0.26); fx.addMono(I.pop(1300 + i * 150, 100 + i), l.t, 0.12); }
{ const mb = I.musicBox(m('C6'), { decay: 2.4 }); keys.addMono(mb, END, 0.2); verb.addMono(mb, END, 0.2); }
for (const f of ['C4', 'E4', 'G4', 'C5']) keys.addMono(I.epiano(m(f), 1.8), END, 0.12);

// ---------- mix ----------
MIX.sidechain([pad, bass], kicks.filter((t) => t >= T(2) && t < END));
const stems = { drums, bass, pad, keys, lead, fx, verb: reverb(verb, { room: 0.8, damp: 0.35 }), dly: pingpong(dly, BEAT * 0.75, 0.3, 3500) };
const GAIN = { drums: 0.32, bass: 0.7, pad: 2.2, keys: 1.3, lead: 3.4, fx: 0.85, verb: 1, dly: 1 };
const out = path.join(__dirname, 'out');
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 22);
MIX.fadeOut(mix, DURATION - 1.2, DURATION);
const M = MIX.master(mix, parseFloat(process.env.DRIVE || '0.8'), undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : null });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s${M.lufs !== undefined ? `, ${M.lufs.toFixed(1)} LUFS at drive ${M.drive.toFixed(2)}` : ''})`);
