// UGABUGA tutorial (16:9): Bible story projects (/printables/tanakh-projects).
// Facts and labels: src/pages/printables/TanakhProjects.jsx + data/tanakhProjects.js. Screens: shoot.cjs, shoot2.cjs, shoot3.cjs.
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
  const S = { hook: [0, T(2)], pick: [T(2), T(5)], mode: [T(5), T(8)], name: [T(8), T(11)], model: [T(11), T(14)], print: [T(14), T(17)], end: [T(17), DURATION] };
  const { chords, chordAt } = makeChords(clock, {
    C: { notes: ['E3', 'G3', 'C4'], bass: 'C2' }, G: { notes: ['D3', 'G3', 'B3'], bass: 'G1' },
    Am: { notes: ['E3', 'A3', 'C4'], bass: 'A1' }, F: { notes: ['F3', 'A3', 'C4'], bass: 'F1' },
    Dm: { notes: ['D3', 'F3', 'A3'], bass: 'D2' }, Gsus: { notes: ['D3', 'G3', 'C4'], bass: 'G1' }, Cadd9: { notes: ['E3', 'G3', 'C4', 'D4'], bass: 'C2' },
    Em: { notes: ['E3', 'G3', 'B3'], bass: 'E2' }, Fmaj7: { notes: ['E3', 'A3', 'C4'], bass: 'F1' },
  }, [
    [0, 0, 4, 'C'], [1, 0, 4, 'G'], [2, 0, 4, 'Am'], [3, 0, 4, 'F'], [4, 0, 4, 'C'],
    [5, 0, 4, 'G'], [6, 0, 4, 'Am'], [7, 0, 4, 'F'], [8, 0, 4, 'Fmaj7'], [9, 0, 4, 'Em'], [10, 0, 2, 'Gsus'], [10, 2, 2, 'G'],
    [11, 0, 4, 'F'], [12, 0, 2, 'Gsus'], [12, 2, 2, 'G'], [13, 0, 4, 'Am'], [14, 0, 4, 'C'], [15, 0, 4, 'F'], [16, 0, 2, 'Gsus'], [16, 2, 2, 'G'],
    [17, 0, 4, 'C'], [18, 0, 4, 'F'], [19, 0, 4, 'G'], [20, 0, 4, 'Cadd9'],
  ]);
  const ev = {
    q1: T(0, 0), q2: T(0, 2), title: T(1, 0), free: T(1, 1.75),
    // 1. story
    tipStories: T(2, 1.5), ringNoah: T(3, 0), tapNoah: T(3, 1), opened: T(3, 1.75), tipGrades: T(3, 2),
    // 2. ready or write
    ringReady: T(5, 0.75), sheetReady: T(5, 1.25), tipReady: T(5, 2.25), tapFill: T(6, 1), sheetFill: T(6, 1.5), tipFill: T(6, 1.5),
    // 3. name, class, colour
    ringName: T(8, 0.5), type1: T(8, 1), grade: T(8, 2.5), cover: T(8, 3.25), tapBw: T(9, 2.5), colA: T(9, 1.5), colB: T(9, 3),
    // 4. model
    labels: T(11, 0.5), sheetFig: T(11, 1), tipCut: T(11, 2), model: T(12, 0.5), box: T(12, 1.25), figs: T(12, 2), rainbow: T(12, 1.75),
    // 5. print
    ringPrint: T(14, 0.5), tapPrint: T(14, 1.75), swapPr: T(14, 2.5), tipPages: T(15, 0), dialog: T(15, 1), ringPdf: T(15, 2),
    logo: T(17, 0),
  };
  const steps = [
    { n: 1, sec: 'pick', title: 'בוחרים סיפור', sub: 'לוחצים עליו,|והעבודה נפתחת', color: '#e08a00' },
    { n: 2, sec: 'mode', title: 'בוחרים גרסה', sub: 'עבודה מוכנה,|או שורות לכתיבה', color: '#226bd7' },
    { n: 3, sec: 'name', title: 'שם וצבע', sub: 'השם מופיע בעבודה|ועל אחד השלטים', color: '#8a4fd8' },
    { n: 4, sec: 'model', title: 'בונים דגם', sub: 'עם השלטים והדמויות|שמודפסים עם העבודה', color: '#23874d' },
    { n: 5, sec: 'print', title: 'מדפיסים', sub: 'לחיצה אחת,|וכל הדפים יחד', color: '#cf2f56' },
  ].map((f) => ({ ...f, t: S[f.sec][0] }));
  const CHIPS = [['📄', 'עבודה'], ['🏷️', 'שלטים'], ['🧍', 'דמויות']];
  const endLines = [{ t: T(17, 0.75) }, { t: T(17, 1.5) }, { t: T(17, 2.25) }, { t: T(17, 3) }, { t: T(18, 0.5) }];
  const SCORE = { FPS, FORMAT, W, H, SAFE, DURATION, clock, T, BEAT, BAR, S, m, chords, chordAt, ev, steps, CHIPS, endLines, markers: {} };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
