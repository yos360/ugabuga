// UGABUGA tutorial (16:9) — "חשבון בכסף" (/printables/money-worksheets).
// Facts and labels: src/pages/printables/ShoppingMath.jsx + data/shoppingMath.js. Screens: shoot.js captures.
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
    // 1. grade buttons: a, then c
    ringChips: T(2, 1), tipSix: T(2, 2.5), ringSix: T(2, 3), tipTen: T(3, 3), swapG3: T(4, 0),
    // 2. shelf + list 1: ball, notebook, eraser, total
    ringGrid: T(5, 0.75), tipMix: T(5, 1.5), type1: T(5, 3), item2: T(6, 0.5), item3: T(6, 2), tipPhone: T(6, 3), type2: T(7, 0),
    // 3. change: 24 -> 30 -> 50
    ringCheck: T(8, 0.75), tapCheck: T(8, 2.5), swap: T(9, 0), ringRed: T(9, 2), ringScore: T(10, 0), tipNote: T(9, 0.25),
    // 4. new exercises, then the answer page
    ringFresh: T(11, 0.5), tapFresh: T(11, 2), swapFresh: T(11, 2.6), tipFresh: T(11, 3.5), tipTeach: T(12, 3),
    // 5. shop kit, its pages, print
    ringPrint: T(14, 0.5), tapPrint: T(14, 1.5), swapPr: T(14, 2.25), tipPages: T(14, 3), swapAns: T(15, 3), tipAns: T(16, 0), ringPdf: T(16, 0.75),
    logo: T(17, 0),
  };
  const steps = [
    { n: 1, sec: 'pick', title: 'בוחרים כיתה', sub: 'א׳, ב׳ או ג׳,|והתרגילים מותאמים לרמה', color: '#e08a00' },
    { n: 2, sec: 'answer', title: 'יוצאים לקניות', sub: 'מוצאים את המחירים על המדף|ומחברים', color: '#226bd7' },
    { n: 3, sec: 'check', title: 'מחשבים עודף', sub: 'סופרים קדימה מהמחיר|עד הסכום ששילמנו', color: '#8a4fd8' },
    { n: 4, sec: 'fresh', title: 'עוד תרגילים', sub: 'לחיצה אחת, ויש דפים חדשים|עם מחירים אחרים', color: '#23874d' },
    { n: 5, sec: 'print', title: 'פותחים חנות', sub: 'מדפיסים כסף משחק,|גוזרים ומשחקים', color: '#cf2f56' },
  ].map((f) => ({ ...f, t: S[f.sec][0] }));
  const CHIPS = [['🛒', 'רשימות קניות'], ['💰', 'חישוב עודף'], ['✂️', 'כסף לגזירה']];
  const endLines = [{ t: T(17, 0.75) }, { t: T(17, 1.5) }, { t: T(17, 2.25) }, { t: T(17, 3) }, { t: T(18, 0.5) }];
  const SCORE = { FPS, FORMAT, W, H, SAFE, DURATION, clock, T, BEAT, BAR, S, m, chords, chordAt, ev, steps, CHIPS, endLines, markers: {} };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
