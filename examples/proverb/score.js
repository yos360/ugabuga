// UGABUGA "השלימו את הפתגם" (9:16 short, proverb format, 30.12.2026). Three proverbs from the site page
// /learn/lashon/proverbs (src/learn/subjects/data/lashon.js, slug "proverbs"): the last word is missing, four answers,
// a clock. Rounds 1-2 are solved on screen; round 3 stays open. One timeline; every sound comes from an event here.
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

  // round = [start, end, clock length]; the third one has the full 5 s clock and never reveals
  const SPEC = [
    { t0: 0, t1: 5.5, len: 3, lines: ['כל ההתחלות'], word: 'קשות', opts: ['יפות', 'קשות', 'ארוכות', 'מהירות'], ans: 1 },
    { t0: 5.5, t1: 11, len: 3, lines: ['תפסת מרובה,', 'לא'], word: 'תפסת', opts: ['אכלת', 'ראית', 'קנית', 'תפסת'], ans: 3 },
    { t0: 11, t1: 19, len: 5, lines: ['איזהו חכם?', 'הלומד מכל'], word: 'אדם', opts: ['ספר', 'יום', 'אדם', 'מקום'], ans: 2, open: true },
  ];
  const rounds = SPEC.map((s, i) => {
    const optT = [0, 1, 2, 3].map((k) => s.t0 + 0.2 + k * 0.25);
    const c0 = s.t0 + 1.2 + (s.open ? 0.3 : 0), c1 = c0 + s.len;
    return { ...s, i, optT, c0, c1, reveal: s.open ? null : c1 + 0.1,
      ticks: Array.from({ length: s.len * 2 }, (_, k) => c0 + k * 0.5), midi: [0, 1, 2, 3].map((k) => m(['C6', 'E6', 'G6', 'C7'][k])) };
  });
  const last = rounds[2];
  const endStart = last.t1;
  const DURATION = endStart + 4.4;
  const S = { r1: [0, 5.5], r2: [5.5, 11], r3: [11, endStart], end: [endStart, DURATION] };

  const ev = { lock: last.c1, ask: last.c1 + 0.5, logo: endStart, endLines: [endStart + 1.2, endStart + 1.7, endStart + 2.2, endStart + 2.7] };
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
