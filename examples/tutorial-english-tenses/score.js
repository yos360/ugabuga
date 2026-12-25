// UGABUGA tutorial (16:9) — "זמנים באנגלית" (/learn/english-grammar/worksheets).
// Facts and labels: src/learn/englishGrammar/TenseSheets.jsx + tenses.js. Screens: shoot.cjs, shoot-print.cjs captures.
// Event names kept from earlier tutorials so song.js stays in sync.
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
  const S = { hook: [0, T(2)], pick: [T(2), T(5)], answer: [T(5), T(8)], check: [T(8), T(11)], fresh: [T(11), T(14)], print: [T(14), T(17)], end: [T(17), DURATION] };
  const { chords, chordAt } = makeChords(clock, {
    C: { notes: ['E3', 'G3', 'C4'], bass: 'C2' }, G: { notes: ['D3', 'G3', 'B3'], bass: 'G1' },
    Am: { notes: ['E3', 'A3', 'C4'], bass: 'A1' }, F: { notes: ['F3', 'A3', 'C4'], bass: 'F1' },
    Dm: { notes: ['D3', 'F3', 'A3'], bass: 'D2' }, Gsus: { notes: ['D3', 'G3', 'C4'], bass: 'G1' }, Cadd9: { notes: ['E3', 'G3', 'C4', 'D4'], bass: 'C2' },
    Em: { notes: ['E3', 'G3', 'B3'], bass: 'E2' }, Fmaj7: { notes: ['E3', 'A3', 'C4'], bass: 'F1' },
  }, [
    [0, 0, 4, 'C'], [1, 0, 4, 'G'], [2, 0, 4, 'Am'], [3, 0, 4, 'F'], [4, 0, 4, 'C'],
    [5, 0, 4, 'G'], [6, 0, 4, 'Am'], [7, 0, 4, 'F'], [8, 0, 4, 'Fmaj7'], [9, 0, 4, 'Em'], [10, 0, 2, 'Gsus'], [10, 2, 2, 'G'],
    [11, 0, 4, 'Am'], [12, 0, 4, 'F'], [13, 0, 4, 'Dm'], [14, 0, 4, 'G'], [15, 0, 4, 'C'], [16, 0, 2, 'Gsus'], [16, 2, 2, 'G'],
    [17, 0, 4, 'C'], [18, 0, 4, 'F'], [19, 0, 4, 'G'], [20, 0, 4, 'Cadd9'],
  ]);
  const ev = {
    q1: T(0, 0), q2: T(0, 2), title: T(1, 0), free: T(1, 1.75),
    // 1. tense list, then levels
    ringChips: T(2, 1), tipSix: T(2, 2.5), ringSix: T(2, 3), tipTen: T(3, 3), swapG3: T(4, 0),
    // 2. type the verbs, then pick a form
    ringGrid: T(5, 0.75), tipMix: T(5, 1.5), type1: T(5, 3), item2: T(6, 0.5), item3: T(6, 2), tipPhone: T(6, 3), type2: T(7, 0),
    // 3. check: one mistake, the score
    ringCheck: T(8, 0.75), tapCheck: T(8, 2.5), swap: T(9, 0), ringRed: T(9, 2), ringScore: T(10, 0), tipNote: T(9, 0.25),
    // 4. new sheet, hard level, its three extra parts
    ringFresh: T(11, 0.5), tapFresh: T(11, 2), swapFresh: T(11, 2.6), tipFresh: T(11, 3.5), tipTeach: T(12, 2), parts: T(12, 3.75),
    // 5. print: pupil page, answer page, PDF
    ringPrint: T(14, 0.5), tapPrint: T(14, 1.5), swapPr: T(14, 2.25), tipPages: T(14, 3), swapAns: T(15, 3), tipAns: T(16, 0), ringPdf: T(16, 0.75),
    logo: T(17, 0),
  };
  const steps = [
    { n: 1, sec: 'pick', title: 'בוחרים זמן ורמה', sub: 'הווה, עבר או עתיד,|והדף מוכן מיד', color: '#e08a00' },
    { n: 2, sec: 'answer', title: 'פותרים על המסך', sub: 'משלימים את הפועל|בצורה הנכונה', color: '#226bd7' },
    { n: 3, sec: 'check', title: 'בודקים תשובות', sub: 'לחיצה אחת, ורואים|מה נכון ומה לתקן', color: '#8a4fd8' },
    { n: 4, sec: 'fresh', title: 'מקבלים דף חדש', sub: 'לוחצים על ״דף חדש״,|והמשפטים מתחלפים', color: '#23874d' },
    { n: 5, sec: 'print', title: 'מדפיסים', sub: 'לוחצים על ״הדפסה|עם תשובות״', color: '#cf2f56' },
  ].map((f) => ({ ...f, t: S[f.sec][0] }));
  const CHIPS = [['✍️', 'פותרים'], ['✅', 'בודקים'], ['🖨️', 'מדפיסים']];
  const endLines = [{ t: T(17, 0.75) }, { t: T(17, 1.5) }, { t: T(17, 2.25) }, { t: T(17, 3) }, { t: T(18, 0.5) }];
  const SCORE = { FPS, FORMAT, W, H, SAFE, DURATION, clock, T, BEAT, BAR, S, m, chords, chordAt, ev, steps, CHIPS, endLines, markers: {} };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
