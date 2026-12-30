// UGABUGA tutorial (16:9): short maths quizzes for grade 2 (/math/tests/grade-2/short-quizzes).
// Facts and labels: src/math/ShortQuizzes.jsx + src/data/shortQuizzes.js. Screens: shoot.cjs.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, makeChords } = MU;
  const FPS = 30, FORMAT = '16:9';
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const clock = makeClock({ bpm: 124, offset: 0.15 });
  const { T, BEAT, BAR } = clock;
  const DURATION = T(20) + 1.0;
  const S = { hook: [0, T(2)], pick: [T(2), T(5)], version: [T(5), T(8)], fresh: [T(8), T(10)], print: [T(10), T(12, 2)], check: [T(12, 2), T(17)], end: [T(17), DURATION] };
  const { chords, chordAt } = makeChords(clock, {
    C: { notes: ['E3', 'G3', 'C4'], bass: 'C2' }, G: { notes: ['D3', 'G3', 'B3'], bass: 'G1' },
    Am: { notes: ['E3', 'A3', 'C4'], bass: 'A1' }, F: { notes: ['F3', 'A3', 'C4'], bass: 'F1' },
    Dm: { notes: ['D3', 'F3', 'A3'], bass: 'D2' }, Gsus: { notes: ['D3', 'G3', 'C4'], bass: 'G1' }, Cadd9: { notes: ['E3', 'G3', 'C4', 'D4'], bass: 'C2' },
    Em: { notes: ['E3', 'G3', 'B3'], bass: 'E2' }, Fmaj7: { notes: ['E3', 'A3', 'C4'], bass: 'F1' },
  }, [
    [0, 0, 4, 'C'], [1, 0, 4, 'G'], [2, 0, 4, 'Am'], [3, 0, 4, 'F'], [4, 0, 4, 'C'],
    [5, 0, 4, 'Am'], [6, 0, 4, 'Em'], [7, 0, 2, 'Fmaj7'], [7, 2, 2, 'G'], [8, 0, 4, 'C'], [9, 0, 4, 'Dm'],
    [10, 0, 4, 'F'], [11, 0, 4, 'G'], [12, 0, 4, 'Am'], [13, 0, 4, 'F'], [14, 0, 4, 'C'], [15, 0, 4, 'Dm'], [16, 0, 2, 'Gsus'], [16, 2, 2, 'G'],
    [17, 0, 4, 'C'], [18, 0, 4, 'Am'], [19, 0, 2, 'F'], [19, 2, 2, 'G'], [20, 0, 4, 'Cadd9'],
  ]);
  const ev = {
    q1: T(0, 0), q2: T(0, 2), title: T(1, 0), free: T(1, 1.75),
    // 1. topic
    sheets: T(2, 0.5), tipFive: T(2, 2), ringAdd: T(3, 0.5), tapAdd: T(3, 1.5), opened: T(3, 2), tip100: T(3, 3.5),
    // 2. version
    ringBoth: T(5, 0.5), verA: T(5, 1.25), verB: T(5, 2), same: T(6, 0), same2: T(6, 3),
    // 3. new numbers
    newA: T(8, 0.4), newB: T(8, 0.8), ringNew: T(8, 1.25), tapNew: T(8, 2.25),
    // 4. print
    ringPrint: T(10, 0.5), tapPrint: T(10, 1.5), dialog: T(10, 2.25), swapPr: T(11, 0.75),
    // 5. check
    sheetC: T(12, 2.5), write: T(12, 3.5), key: T(13, 1.5), marks: T(13, 2.5), score: T(14, 3), tipWords: T(14, 3.5), again: T(15, 2),
    logo: T(17, 0),
  };
  const steps = [
    { n: 1, sec: 'pick', title: 'בוחרים נושא', sub: 'עמוד אחד|לכל נושא', color: '#e08a00' },
    { n: 2, sec: 'version', title: 'בוחרים גרסה', sub: 'גרסה א׳, גרסה ב׳|או שתיהן', color: '#226bd7' },
    { n: 3, sec: 'fresh', title: 'מספרים חדשים', sub: 'לוחצים, והתרגילים|מתחלפים', color: '#8a4fd8' },
    { n: 4, sec: 'print', title: 'מדפיסים', sub: 'הכול יוצא|בהדפסה אחת', color: '#cf2f56' },
    { n: 5, sec: 'check', title: 'בודקים', sub: 'משווים לדף התשובות|ונותנים ציון', color: '#23874d' },
  ].map((f) => ({ ...f, t: S[f.sec][0] }));
  const CHIPS = [['📝', 'חמישה נושאים'], ['👥', 'שתי גרסאות'], ['✅', 'דף תשובות']];
  const endLines = [{ t: T(17, 0.75) }, { t: T(17, 1.5) }, { t: T(17, 2.25) }, { t: T(17, 3) }, { t: T(18, 0.5) }];
  const SCORE = { FPS, FORMAT, W, H, SAFE, DURATION, clock, T, BEAT, BAR, S, m, chords, chordAt, ev, steps, CHIPS, endLines, markers: {} };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
