// UGABUGA tutorial (16:9) — "הכתבה לכיתה ד׳" (/learn/dictation). Labels from src/learn/LearnPages.jsx (Dictation, SpellingSheets)
// + learnData.js DICTATION_G4 (6 lists of 12 words). Real captures (shoot.js).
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
    q1: T(0, 0), q2: T(0, 2), title: T(1, 0), free: T(1, 2.5),
    // 1. ring a mistake card, tap "להכתבה", the list is selected
    ringChips: T(2, 2), ringSix: T(3, 1), swap1: T(3, 2.5), tipSix: T(2, 2), tipTen: T(3, 2.5),
    // 2. parent reads: three words, then the check list
    ringGrid: T(5, 0.5), n2: T(5, 3), n3: T(6, 0.5), write: [T(5, 1.5), T(5, 3.3), T(6, 0.8)], checkT: T(6, 2.5), type1: T(5, 3), type2: T(6, 0.5), tipMix: T(5, 1), tipPhone: T(6, 2.5),
    // 3. voice mode: start, type, result
    ringCheck: T(8, 0.5), tapCheck: T(8, 1.8), swap: T(8, 2.5), ringRed: T(8, 3.5), resT: T(9, 1), ringScore: T(9, 2.5), tipNote: T(9, 2.5),
    // 4. practice sheet: gaps, scroll to the table, back up to print
    ringFresh: T(11, 1), scrollDn: T(12, 0.5), scrollUp: T(13, 0.5), tapFresh: T(12, 0.5), swapFresh: T(13, 0.5), tipFresh: T(11, 1.5), tipTeach: T(12, 2.5),
    // 5. own list
    ringPrint: T(14, 0.5), tapPrint: T(14, 1.5), swapPr: T(14, 2), tipPages: T(14, 2), swapAns: T(15, 1), tipAns: T(15, 2.5), ringPdf: T(15, 2.5),
    logo: T(17, 0),
  };
  const steps = [
    { n: 1, icon: '🔎', sec: 'pick', title: 'בוחרים סוג טעות', sub: 'איזו טעות חוזרת במחברת?|מתרגלים דווקא אותה', color: '#e08a00' },
    { n: 2, icon: '👩', sec: 'answer', title: 'הורה מקריא', sub: 'הילד כותב בדף,|ואתם לוחצים על „הבאה”', color: '#226bd7' },
    { n: 3, icon: '🔊', sec: 'check', title: 'או שהמכשיר מקריא', sub: 'הילד מקליד,|והבדיקה אוטומטית', color: '#8a4fd8' },
    { n: 4, icon: '🖨️', sec: 'fresh', title: 'מדפיסים דף תרגול', sub: 'בכרטיס של כל סוג טעות|לוחצים על „דף תרגול”', color: '#23874d' },
    { n: 5, icon: '📝', sec: 'print', title: 'רשימה משלכם', sub: 'כותבים את המילים|שהמורה נתנה', color: '#cf2f56' },
  ].map((f) => ({ ...f, t: S[f.sec][0] }));
  const CHIPS = [['🔎', '6 סוגי טעויות'], ['✅', 'בדיקה בסוף'], ['🖨️', 'דפי תרגול']];
  const endLines = [{ t: T(17, 0.75) }, { t: T(17, 1.5) }, { t: T(17, 2.25) }, { t: T(17, 3) }, { t: T(18, 0.5) }];
  const SCORE = { FPS, FORMAT, W, H, SAFE, DURATION, clock, T, BEAT, BAR, S, m, chords, chordAt, ev, steps, CHIPS, endLines, markers: {} };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
