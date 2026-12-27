// UGABUGA tutorial (16:9): the daily crossword (/daily-crossword).
// Facts and labels: src/dailycw/{Game.jsx,text.js,core.js,DailyCrosswordPage.jsx}. Screens: shoot.cjs (puzzle no. 1, already over).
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
  const S = { hook: [0, T(2)], open: [T(2), T(4)], write: [T(4), T(7)], stuck: [T(7), T(10)], won: [T(10), T(12)], topics: [T(12), T(15)], print: [T(15), T(17)], end: [T(17), DURATION] };
  const typing = [0, 1, 2, 3, 4].map((i) => T(4, 3 + i * 0.5)); // ח מ ס י נ, one key every half beat
  const { chords, chordAt } = makeChords(clock, {
    C: { notes: ['E3', 'G3', 'C4'], bass: 'C2' }, G: { notes: ['D3', 'G3', 'B3'], bass: 'G1' },
    Am: { notes: ['E3', 'A3', 'C4'], bass: 'A1' }, F: { notes: ['F3', 'A3', 'C4'], bass: 'F1' },
    Dm: { notes: ['D3', 'F3', 'A3'], bass: 'D2' }, Gsus: { notes: ['D3', 'G3', 'C4'], bass: 'G1' }, Cadd9: { notes: ['E3', 'G3', 'C4', 'D4'], bass: 'C2' },
    Em: { notes: ['E3', 'G3', 'B3'], bass: 'E2' }, Fmaj7: { notes: ['E3', 'A3', 'C4'], bass: 'F1' },
  }, [
    [0, 0, 4, 'C'], [1, 0, 4, 'G'], [2, 0, 4, 'Am'], [3, 0, 4, 'F'], [4, 0, 4, 'C'],
    [5, 0, 4, 'G'], [6, 0, 4, 'Am'], [7, 0, 4, 'F'], [8, 0, 4, 'Fmaj7'], [9, 0, 4, 'Em'], [10, 0, 2, 'Gsus'], [10, 2, 2, 'G'],
    [11, 0, 4, 'F'], [12, 0, 2, 'Gsus'], [12, 2, 2, 'G'], [13, 0, 4, 'Am'], [14, 0, 4, 'F'], [15, 0, 4, 'Dm'], [16, 0, 2, 'Gsus'], [16, 2, 2, 'G'],
    [17, 0, 4, 'C'], [18, 0, 4, 'F'], [19, 0, 4, 'G'], [20, 0, 4, 'Cadd9'],
  ]);
  const ev = {
    q1: T(0, 0), q2: T(0, 2), title: T(1, 0), free: T(1, 1.75),
    // 1. open
    ringToday: T(2, 1), tipNew: T(2, 0.75), tipSame: T(2, 3),
    // 2. write
    ringClue: T(4, 1), tapClue: T(4, 2), tipKeys: T(4, 2.75), ringFinal: T(5, 2),
    // 3. stuck
    ringCheck: T(7, 1), tapCheck: T(7, 1.75), ringNote: T(7, 2.75), ringHint: T(8, 1), tapHint: T(8, 2),
    // 4. solved
    won: T(10, 0.75), ringTime: T(10, 1.5), ringWa: T(10, 3.5),
    // 5. topics
    ringMine: T(12, 0.5), pick1: T(12, 1.5), pick2: T(12, 2.25), pick3: T(12, 3), tapGo: T(13, 0.5), swap: T(13, 1.25), ringLine: T(13, 2.5),
    // 6. print
    ringPrint: T(15, 0.25), tapPrint: T(15, 0.75), page1: T(15, 1.25), page2: T(15, 2.75),
    logo: T(17, 0),
  };
  const steps = [
    { n: 1, sec: 'open', title: 'פותחים תשבץ', sub: 'כעשר הגדרות,|בערך חמש דקות', color: '#e08a00' },
    { n: 2, sec: 'write', title: 'כותבים תשובה', sub: 'לוחצים על הגדרה|ומקלידים אות אחרי אות', color: '#226bd7' },
    { n: 3, sec: 'stuck', title: 'נתקעתם?', sub: 'שני כפתורים|שמצילים את המצב', color: '#8a4fd8' },
    { n: 4, sec: 'won', title: 'פתרתם!', sub: 'עכשיו התור|של החברים', color: '#cf2f56' },
    { n: 5, sec: 'topics', title: 'הנושאים שלי', sub: 'בוחרים מה אוהבים|ומקבלים תשבץ אישי', color: '#23874d' },
    { n: 6, sec: 'print', title: 'מדפיסים', sub: 'למי שאוהב עט ונייר,|וגם לסבא ולסבתא', color: '#e08a00' },
  ].map((f) => ({ ...f, t: S[f.sec][0] }));
  const CHIPS = [['⏱️', 'חמש דקות'], ['🎯', 'לפי נושאים'], ['🖨️', 'גם להדפסה']];
  const endLines = [{ t: T(17, 0.75) }, { t: T(17, 1.5) }, { t: T(17, 2.25) }, { t: T(17, 3) }, { t: T(18, 0.5) }];
  const SCORE = { FPS, FORMAT, W, H, SAFE, DURATION, clock, T, BEAT, BAR, S, m, chords, chordAt, ev, steps, typing, CHIPS, endLines, markers: {} };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
