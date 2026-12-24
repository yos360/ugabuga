// UGABUGA tutorial (16:9) — "לוח הסעות" (/tools/hasaot, בוגה טרמפ).
// Facts and labels: src/pages/tools/HasaotPage.jsx + src/tools/tramp. Screens: shoot.mjs captures.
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
  const S = { hook: [0, T(2)], pick: [T(2), T(4)], answer: [T(4), T(7)], check: [T(7), T(10)], fresh: [T(10), T(13)], print: [T(13), T(17)], end: [T(17), DURATION] };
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
    // 1. where and when
    ringChips: T(2, 0.75), tipSix: T(2, 1.5), ringSix: T(2, 2.5), swapG3: T(3, 0), tipTen: T(3, 0.5),
    // 2. three families, then a blocked drive
    ringGrid: T(4, 0.75), tipMix: T(4, 1.5), type1: T(4, 2.5), item2: T(5, 0.25), item3: T(5, 2), tipPhone: T(5, 3), type2: T(6, 0.5),
    // 3. the board and the fair turns, then the link button
    ringCheck: T(7, 0.75), tapCheck: T(7, 2.5), swap: T(8, 0), ringRed: T(8, 0.75), ringScore: T(9, 0), tipNote: T(9, 0.75),
    // 4. send the link, pick a family
    ringFresh: T(10, 0.5), tapFresh: T(10, 1.75), swapFresh: T(10, 2.5), tipFresh: T(10, 3.5), pickFam: T(11, 2), tipTeach: T(11, 3),
    // 5. can't drive today: Cohen drops, Mizrahi takes
    ringPrint: T(13, 0.75), swapPr: T(13, 2.25), tapPrint: T(14, 0), dropped: T(14, 0.75), tipPages: T(14, 1.5), openRed: T(15, 0), swapAns: T(15, 0.75), ringPdf: T(15, 2), taken: T(15, 3), tipAns: T(15, 3.5),
    logo: T(17, 0),
  };
  const steps = [
    { n: 1, sec: 'pick', title: 'לאן ומתי?', sub: 'בוחרים יעד, ימים ושעות', color: '#e08a00' },
    { n: 2, sec: 'answer', title: 'מוסיפים משפחות', sub: 'שם המשפחה,|ומי מהילדים נוסע', color: '#226bd7' },
    { n: 3, sec: 'check', title: 'חלוקה אוטומטית', sub: 'רואים מי מסיע בכל יום,|הלוך וחזור', color: '#8a4fd8' },
    { n: 4, sec: 'fresh', title: 'שולחים קישור', sub: 'קישור אחד|לכל המשפחות', color: '#23874d' },
    { n: 5, sec: 'print', title: 'לא יכולים היום?', sub: 'מפנים את ההסעה,|ומי שיכול לוקח אותה', color: '#cf2f56' },
  ].map((f) => ({ ...f, t: S[f.sec][0] }));
  const CHIPS = [['⚖️', 'חלוקה הוגנת'], ['🔗', 'קישור אחד'], ['🔁', 'החלפות בקלות']];
  const endLines = [{ t: T(17, 0.75) }, { t: T(17, 1.5) }, { t: T(17, 2.25) }, { t: T(17, 3) }, { t: T(18, 0.5) }];
  const SCORE = { FPS, FORMAT, W, H, SAFE, DURATION, clock, T, BEAT, BAR, S, m, chords, chordAt, ev, steps, CHIPS, endLines, markers: {} };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
