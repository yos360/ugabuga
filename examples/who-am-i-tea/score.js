// UGABUGA "מה אני?" (9:16 short, who-am-i format, 31.12.2026). One riddle from the site page /riddles/what-am-i (src/data/content/riddles.js,
// slug "what-am-i"): three clues one after another, four answers, a 5 s clock; the answer is never shown.
// One timeline; every sound comes from an event here.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, makeChords } = MU;

  const FPS = 30;
  const FORMAT = '9:16';
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const clock = makeClock({ bpm: 120, offset: 0 });
  const { T, BEAT, BAR } = clock;
  const LETTERS = ['א', 'ב', 'ג', 'ד'];

  // one riddle ("מה אני?" from /riddles/what-am-i): three clues one after another, then four answers and a 5 s clock
  const CLUES = [0.3, 3.8, 7.3];
  const q0 = { i: 0, t0: 0, t1: 20, len: 5, open: true, ans: 2, opts: ['כפית', 'מטלית', 'שקית תה', 'קוביית סוכר'], word: '' };
  q0.optT = [0, 1, 2, 3].map((k) => 10.9 + k * 0.25);
  q0.c0 = 11.9; q0.c1 = q0.c0 + q0.len; q0.reveal = null;
  q0.ticks = Array.from({ length: q0.len * 2 }, (_, k) => q0.c0 + k * 0.5);
  q0.midi = [0, 1, 2, 3].map((k) => m(['C6', 'E6', 'G6', 'C7'][k]));
  const rounds = [q0];
  const last = q0;
  const endStart = last.t1;
  const DURATION = endStart + 4.4;
  const S = { r1: [0, endStart], end: [endStart, DURATION] };

  const ev = { lock: last.c1, ask: last.c1 + 0.5, logo: endStart, clues: CLUES, endLines: [endStart + 1.2, endStart + 1.7, endStart + 2.2, endStart + 2.7] };
  const markers = { lock: { t: ev.lock, sync: 'av' }, logo: { t: ev.logo, sync: 'av' } };

  // C | Am | F | G (a bright major loop)
  const bars = Math.ceil(DURATION / BAR) + 1;
  const loop = ['C', 'Am', 'F', 'G'];
  const { chords, chordAt } = makeChords(clock, {
    C: { notes: ['E3', 'G3', 'C4'], bass: 'C2' }, Am: { notes: ['E3', 'A3', 'C4'], bass: 'A1' },
    F: { notes: ['F3', 'A3', 'C4'], bass: 'F1' }, G: { notes: ['D3', 'G3', 'B3'], bass: 'G1' },
  }, Array.from({ length: bars }, (_, b) => [b, 0, 4, loop[b % 4]]));

  const SCORE = { FPS, FORMAT, W, H, SAFE, DURATION, clock, T, BEAT, BAR, S, m, chords, chordAt, ev, markers, rounds, LETTERS, endStart };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
