// UGABUGA tutorial (16:9): reading cards by vowel (/printables/vowel-reading-cards).
// Facts and labels: src/pages/printables/VowelReadingCards.jsx + src/data/vowelCards.js. Screens: shoot.cjs.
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
  const S = { hook: [0, T(2)], pick: [T(2), T(5)], color: [T(5), T(7)], print: [T(7), T(10)], read: [T(10), T(14)], games: [T(14), T(17)], end: [T(17), DURATION] };
  const { chords, chordAt } = makeChords(clock, {
    C: { notes: ['E3', 'G3', 'C4'], bass: 'C2' }, G: { notes: ['D3', 'G3', 'B3'], bass: 'G1' },
    Am: { notes: ['E3', 'A3', 'C4'], bass: 'A1' }, F: { notes: ['F3', 'A3', 'C4'], bass: 'F1' },
    Dm: { notes: ['D3', 'F3', 'A3'], bass: 'D2' }, Gsus: { notes: ['D3', 'G3', 'C4'], bass: 'G1' }, Cadd9: { notes: ['E3', 'G3', 'C4', 'D4'], bass: 'C2' },
    Em: { notes: ['E3', 'G3', 'B3'], bass: 'E2' }, Fmaj7: { notes: ['E3', 'A3', 'C4'], bass: 'F1' },
  }, [
    [0, 0, 4, 'F'], [1, 0, 4, 'G'], [2, 0, 4, 'C'], [3, 0, 4, 'Am'], [4, 0, 4, 'F'],
    [5, 0, 4, 'Dm'], [6, 0, 2, 'Gsus'], [6, 2, 2, 'G'], [7, 0, 4, 'C'], [8, 0, 4, 'Em'], [9, 0, 4, 'F'],
    [10, 0, 4, 'Am'], [11, 0, 4, 'F'], [12, 0, 4, 'C'], [13, 0, 4, 'G'], [14, 0, 4, 'F'], [15, 0, 4, 'Em'], [16, 0, 2, 'Gsus'], [16, 2, 2, 'G'],
    [17, 0, 4, 'C'], [18, 0, 4, 'F'], [19, 0, 4, 'G'], [20, 0, 4, 'Cadd9'],
  ]);
  const ev = {
    q1: T(0, 0), q2: T(0, 2), title: T(1, 0), free: T(1, 1.75),
    // 1. vowel
    sheetsA: T(2, 0.75), tipDecks: T(2, 1.5), ringI: T(3, 0), tapI: T(3, 1), opened: T(3, 1.5), tipMarks: T(3, 3),
    // 2. colour
    ringColor: T(5, 0.75), sheetC: T(5, 1), tapBw: T(6, 0), sheetB: T(6, 0.5),
    // 3. print and cut
    ringPrint: T(7, 0.5), tapPrint: T(7, 1.5), dialog: T(7, 2.25), swapPr: T(8, 1.25), cut: T(8, 3),
    // 4. practice
    five: T(10, 0.5), three: T(10, 1.75), card1: T(11, 0), done1: T(11, 1.75), ok1: T(11, 2.5), card2: T(11, 3), cover: T(12, 0), reveal: T(12, 3), done2: T(13, 2),
    // 5. games
    g1: T(14, 0.5), flip: T(14, 1.75), g2: T(15, 0), sort: T(15, 0.75), g3: T(15, 3), say: T(16, 0), jump: T(16, 1),
    logo: T(17, 0),
  };
  const steps = [
    { n: 1, sec: 'pick', title: 'בוחרים תנועה', sub: 'למשל חיריק,|והדפים מתחלפים', color: '#e08a00' },
    { n: 2, sec: 'color', title: 'צבע או שחור־לבן', sub: 'בוחרים מה נוח|להדפיס', color: '#226bd7' },
    { n: 3, sec: 'print', title: 'מדפיסים וגוזרים', sub: 'לוחצים על הדפסה,|וגוזרים לפי הקווים', color: '#cf2f56' },
    { n: 4, sec: 'read', title: 'קוראים יחד', sub: 'שמונה כרטיסיות|בכל פעם', color: '#23874d' },
    { n: 5, sec: 'games', title: 'משחקים', sub: 'שלושה משחקים|עם אותן כרטיסיות', color: '#8a4fd8' },
  ].map((f) => ({ ...f, t: S[f.sec][0] }));
  const CHIPS = [['🃏', 'שש חפיסות'], ['🔍', 'אותיות גדולות'], ['🙈', 'בלי תמונות']];
  const endLines = [{ t: T(17, 0.75) }, { t: T(17, 1.5) }, { t: T(17, 2.25) }, { t: T(17, 3) }, { t: T(18, 0.5) }];
  const SCORE = { FPS, FORMAT, W, H, SAFE, DURATION, clock, T, BEAT, BAR, S, m, chords, chordAt, ev, steps, CHIPS, endLines, markers: {} };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
