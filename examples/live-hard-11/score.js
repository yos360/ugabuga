// BUGA LIVE — HARD (בוגה לייב, רמה מאתגרת), 9:16. The live-quiz opening, then four hard questions from the
// site's bank, alternating true/false and four answers, each with a running clock. The first three are
// revealed; the last stays open and the end card asks for the answer in the comments.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, makeChords } = MU;

  const FPS = 30;
  const FORMAT = '9:16';
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const clock = makeClock({ bpm: 124, offset: 0.15 });
  const { T, BEAT, BAR } = clock;
  const DURATION = T(16) + 1.6; // ≈ 32.7s

  const { chords, chordAt } = makeChords(clock, {
    Am: { notes: ['A3', 'C4', 'E4'], bass: 'A1' }, F: { notes: ['A3', 'C4', 'F4'], bass: 'F1' },
    C: { notes: ['G3', 'C4', 'E4'], bass: 'C2' }, G: { notes: ['G3', 'B3', 'D4'], bass: 'G1' },
    Dm: { notes: ['A3', 'D4', 'F4'], bass: 'D2' }, E: { notes: ['G#3', 'B3', 'E4'], bass: 'E2' },
    Cadd9: { notes: ['G3', 'C4', 'D4', 'E4'], bass: 'C2' },
  }, [
    [0, 0, 4, 'Am'], [1, 0, 4, 'F'],
    [2, 0, 4, 'Am'], [3, 0, 4, 'F'], [4, 0, 2, 'Dm'], [4, 2, 2, 'E'],
    [5, 0, 4, 'Am'], [6, 0, 4, 'F'], [7, 0, 2, 'Dm'], [7, 2, 2, 'E'],
    [8, 0, 4, 'Am'], [9, 0, 4, 'F'], [10, 0, 2, 'Dm'], [10, 2, 2, 'E'],
    [11, 0, 4, 'Am'], [12, 0, 4, 'F'], [13, 0, 4, 'E'],
    [14, 0, 4, 'C'], [15, 0, 4, 'F'], [16, 0, 4, 'Cadd9'],
  ]);

  const ev = { orb: T(0, 0), title: T(0, 1), sub: T(0, 2), ask: T(0, 3), logo: T(14, 0) };
  const pills = ['🎮 משחק כזה יש באתר עוגה בוגה', '👥 עד 100 משתתפים', '⚡ מתחברים בשנייה מהטלפון'].map((s, i) => ({ s, i, t: T(1, i), midi: m(['E5', 'A5', 'C6'][i]) }));

  // Hard questions #11, all from the site bank (src/data/liveQuizPacks.js, level "מאתגר"):
  // ah2 (asked as a true true/false claim: chimpanzee and bonobo are our closest living relatives),
  // gh6 (Bi = two; words reordered so the line does not end in Latin, answers shuffled), ph6 (asked as a false true/false claim: modern cricket was born in England, not India),
  // gh7 (1492 was in the 15th century, open). Not reused from #1–#10.
  const BASE = [
    { kind: 'tf', text: 'השימפנזה והבונובו הם קרובי המשפחה החיים הקרובים ביותר של האדם', answers: ['נכון', 'לא נכון'], correct: 0, note: 'נכון! הם הקרובים ביותר לאדם' },
    { kind: 'mc', text: 'מה פירוש התחילית Bi במילה האנגלית Bicycle (אופניים)?', answers: ['שניים', 'אחד', 'ארבעה', 'שלושה'], correct: 0, note: 'שניים, כמו שני הגלגלים של האופניים' },
    { kind: 'tf', text: 'משחק הקריקט המודרני נולד בהודו', answers: ['נכון', 'לא נכון'], correct: 1, note: 'לא נכון! הקריקט המודרני נולד באנגליה' },
    { kind: 'mc', text: 'באיזו מאה הייתה שנת 1492?', answers: ['המאה ה־14', 'המאה ה־15', 'המאה ה־16', 'המאה ה־17'], correct: 1, open: true },
  ];
  const SECONDS = 10;
  const Qs = BASE.map((q, n) => {
    const b = 2 + n * 3, t0 = T(b);
    const nA = q.answers.length;
    const ansIn = q.answers.map((_, i) => T(b, 1 + i * (nA === 2 ? 0.5 : 0.25)));
    // the clock ticks once per beat from beat 2 of the first bar until the reveal: 10 → 2, then 0
    const ticks = []; for (let k = 0; k < 8; k++) ticks.push(T(b, 2) + k * BEAT);
    const reveal = T(b + 2, 2);
    return { ...q, n, b, t0, t1: T(b + 3), qIn: T(b, 0.25), ansIn, ticks, reveal, color: ['#6338e6', '#ff4f91', '#28a9e6', '#e79b13'][n] };
  });

  const endLines = [{ t: T(14, 1) }, { t: T(14, 2) }, { t: T(15, 0) }, { t: T(15, 2) }];

  const markers = {
    hook: { t: ev.orb, sync: 'a' },
    ...Object.fromEntries(Qs.flatMap((q) => [[`q${q.n + 1}`, { t: q.t0, sync: 'av' }], ...(q.open ? [] : [[`reveal${q.n + 1}`, { t: q.reveal, sync: 'av' }]])])),
    logo: { t: ev.logo, sync: 'av' },
  };

  const SCORE = { FPS, FORMAT, W, H, SAFE, DURATION, clock, T, BEAT, BAR, m, chords, chordAt, ev, markers, pills, Qs, SECONDS, endLines };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
