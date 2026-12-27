// UGABUGA "כמה תותים צריך?" (9:16 short, picture-sums format, 27.12.2026). The site's daily riddle "pumpkin-scales"
// (src/data/dailyRiddles.js, page /riddles/pumpkin-scales): three balance scales, four answers, a 5 s clock, the answer
// is never shown. One timeline; every sound comes from an event here.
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
  const DURATION = T(9) + 0.6; // 18.6 s

  const S = { q: [T(0), T(6)], end: [T(6), DURATION] };

  // C | Am | F | G (a bright major loop)
  const { chords, chordAt } = makeChords(clock, {
    C: { notes: ['E3', 'G3', 'C4'], bass: 'C2' }, Am: { notes: ['E3', 'A3', 'C4'], bass: 'A1' },
    F: { notes: ['F3', 'A3', 'C4'], bass: 'F1' }, G: { notes: ['D3', 'G3', 'B3'], bass: 'G1' },
    C9: { notes: ['E3', 'G3', 'C4', 'D4'], bass: 'C2' },
  }, [
    [0, 0, 4, 'C'], [1, 0, 4, 'Am'], [2, 0, 4, 'F'], [3, 0, 4, 'G'], [4, 0, 4, 'C'], [5, 0, 4, 'Am'],
    [6, 0, 4, 'F'], [7, 0, 4, 'G'], [8, 0, 4, 'C'], [9, 0, 4, 'C9'],
  ]);

  // the real riddle (src/data/dailyRiddles.js, id pumpkin-scales). Order of the answers is the video's own.
  // 1 pumpkin = 4 apples; 1 apple = 3 strawberries; pumpkin + apple = 5 apples = 15 strawberries (ans index 2, never marked)
  const OPTS = ['16 תותים', '12 תותים', '15 תותים', '7 תותים'];
  const ANS = 2;
  const LETTERS = ['א', 'ב', 'ג', 'ד'];
  const q = { t0: T(0) };
  q.sc = [T(0), T(0, 2), T(1)];                    // scale 1 is there at frame 0; the others pop in
  q.optT = [0, 1, 2, 3].map((i) => T(1, 3) + i * 0.25);
  q.c0 = T(2, 2);                                  // clock starts 5.0 s
  q.len = 5;
  q.c1 = q.c0 + q.len;                             // 10.0 s: time is up, nothing is revealed
  q.midi = [0, 1, 2, 3].map((i) => m(['C6', 'E6', 'G6', 'C7'][i]));
  q.ticks = []; for (let s = 1; s <= q.len; s++) q.ticks.push(q.c0 + s);
  const ev = { lock: q.c1, ask: q.c1 + 0.5, logo: T(6), endLines: [T(6, 1), T(6, 2), T(6, 2.5), T(6, 3)] };
  const markers = { lock: { t: ev.lock, sync: 'av' }, logo: { t: ev.logo, sync: 'av' } };

  const SCORE = { FPS, FORMAT, W, H, SAFE, DURATION, clock, T, BEAT, BAR, S, m, chords, chordAt, ev, markers, q, OPTS, ANS, LETTERS };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
