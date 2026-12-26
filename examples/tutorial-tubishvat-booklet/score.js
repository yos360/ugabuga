// UGABUGA tutorial (16:9): Tu BiShvat booklet by class (/holidays/tu-bishvat).
// Facts and labels: src/components/tubishvat/TuBishvatPack.jsx, TuBishvatSong.jsx + data/tuBishvatPack.js. Screens: shoot.cjs, shoot2.cjs.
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
  const S = { hook: [0, T(2)], pick: [T(2), T(5)], mark: [T(5), T(8)], name: [T(8), T(10)], print: [T(10), T(13)], song: [T(13), T(17)], end: [T(17), DURATION] };
  const lines = [T(13, 2), T(14, 2), T(15, 2), T(16, 2)]; // the song on the page, one line a bar
  const { chords, chordAt } = makeChords(clock, {
    C: { notes: ['E3', 'G3', 'C4'], bass: 'C2' }, G: { notes: ['D3', 'G3', 'B3'], bass: 'G1' },
    Am: { notes: ['E3', 'A3', 'C4'], bass: 'A1' }, F: { notes: ['F3', 'A3', 'C4'], bass: 'F1' },
    Dm: { notes: ['D3', 'F3', 'A3'], bass: 'D2' }, Gsus: { notes: ['D3', 'G3', 'C4'], bass: 'G1' }, Cadd9: { notes: ['E3', 'G3', 'C4', 'D4'], bass: 'C2' },
    Em: { notes: ['E3', 'G3', 'B3'], bass: 'E2' }, Fmaj7: { notes: ['E3', 'A3', 'C4'], bass: 'F1' },
  }, [
    [0, 0, 4, 'C'], [1, 0, 4, 'G'], [2, 0, 4, 'Am'], [3, 0, 4, 'F'], [4, 0, 4, 'C'],
    [5, 0, 4, 'G'], [6, 0, 4, 'Am'], [7, 0, 4, 'F'], [8, 0, 4, 'Fmaj7'], [9, 0, 4, 'Em'], [10, 0, 2, 'Gsus'], [10, 2, 2, 'G'],
    [11, 0, 4, 'F'], [12, 0, 2, 'Gsus'], [12, 2, 2, 'G'], [13, 0, 4, 'C'], [14, 0, 4, 'C'], [15, 0, 4, 'C'], [16, 0, 4, 'C'],
    [17, 0, 4, 'C'], [18, 0, 4, 'F'], [19, 0, 4, 'G'], [20, 0, 4, 'Cadd9'],
  ]);
  const ev = {
    q1: T(0, 0), q2: T(0, 2), title: T(1, 0), free: T(1, 1.75),
    // 1. class
    ringGrades: T(2, 1), tapGan: T(2, 2.75), sheet1: T(2, 3.25), tipGrades: T(2, 1.75), tapG1: T(3, 1), sheet2: T(3, 1.5), sheet3: T(3, 3), tipSheet: T(3, 3.5),
    // 2. parts
    pages: T(5, 0.75), tipParts: T(5, 2), ringSearch: T(6, 0), tapOff: T(6, 1), tapOn: T(7, 0.5),
    // 3. name
    ringName: T(8, 0.75), type1: T(8, 1.25), cover: T(8, 2.5),
    // 4. print
    ringPrint: T(10, 0.5), tapPrint: T(10, 1.5), swapPr: T(10, 2.25), tipPages: T(11, 0.5), dialog: T(11, 2), ringPdf: T(12, 0),
    // 5. song
    tapPlay: T(13, 1.6),
    logo: T(17, 0),
  };
  const steps = [
    { n: 1, sec: 'pick', title: 'בוחרים כיתה', sub: 'והחוברת מתאימה|את עצמה', color: '#e08a00' },
    { n: 2, sec: 'mark', title: 'מסמנים דפים', sub: 'מה שמסומן ב־✓|נכנס לחוברת', color: '#226bd7' },
    { n: 3, sec: 'name', title: 'כותבים שם', sub: 'והוא מופיע על|שער החוברת', color: '#8a4fd8' },
    { n: 4, sec: 'print', title: 'מדפיסים', sub: 'לחיצה אחת,|וכל הדפים יחד', color: '#cf2f56' },
    { n: 5, sec: 'song', title: 'שרים יחד', sub: 'לוחצים ״לנגן ולשיר״,|והשורה ששרים מוארת', color: '#23874d' },
  ].map((f) => ({ ...f, t: S[f.sec][0] }));
  const CHIPS = [['🖍️', 'צביעה'], ['🔎', 'תפזורת'], ['🎵', 'שיר']];
  const endLines = [{ t: T(17, 0.75) }, { t: T(17, 1.5) }, { t: T(17, 2.25) }, { t: T(17, 3) }, { t: T(18, 0.5) }];
  const SCORE = { FPS, FORMAT, W, H, SAFE, DURATION, clock, T, BEAT, BAR, S, m, chords, chordAt, ev, steps, lines, CHIPS, endLines, markers: {} };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
