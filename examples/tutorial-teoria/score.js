// UGABUGA tutorial (16:9) — "תאוריה עם בוגה" (/teoria). Labels from src/teoria/TeoriaPage.jsx and engine.mjs
// (EXAM 30 questions / 40 minutes / 26 to pass, 13 topic stations of 8 questions, sign sprint of up to 10).
// Real captures of the live page (shoot.js).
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
  const S = { hook: [0, T(2)], pick: [T(2), T(5)], trip: [T(5), T(8)], exam: [T(8), T(11)], signs: [T(11), T(14)], review: [T(14), T(17)], end: [T(17), DURATION] };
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
    q1: T(0, 0), q2: T(0, 2), title: T(1, 0), free: T(1, 2.5), logo: T(17, 0),
    // 1. licence + mode
    ringB: T(2, 0.6), ringLic: T(3, 0), ringModes: T(3, 2.5), tipA1: T(2, 2.5), tipA2: T(4, 0),
    // 2. trip by topic: tap a station, answer, explanation
    stTap: T(5, 2), tq: T(5, 2.5), ansTap: T(6, 2.5), ta: T(6, 3), tipB1: T(5, 3), tipB2: T(7, 0),
    // 3. exam: start, timer + numbers, result
    startTap: T(8, 1.5), e1: T(8, 2), pickTap: T(9, 0.5), e3: T(9, 1), submitTap: T(10, 0), eres: T(10, 0.5), tipC1: T(8, 2.5), tipC2: T(10, 0.5),
    // 4. sign sprint
    sStart: T(11, 1.5), s1: T(11, 2), sTap: T(12, 2), s2: T(12, 2.5), tipD1: T(11, 2.5), tipD2: T(13, 0),
    // 5. my mistakes + readiness
    mRing: T(14, 1), rTap: T(15, 1.5), r0: T(15, 2), tipE1: T(14, 1.5), tipE2: T(15, 2.5),
  };
  const taps = [ev.stTap, ev.ansTap, ev.startTap, ev.pickTap, ev.submitTap, ev.sStart, ev.sTap, ev.rTap];
  const tips = [ev.tipA1, ev.tipA2, ev.tipB1, ev.tipB2, ev.tipC1, ev.tipC2, ev.tipD1, ev.tipD2, ev.tipE1, ev.tipE2];
  const wins = [ev.ringModes, ev.ta, ev.eres, ev.s2, ev.r0]; // each finished step
  const swaps = [ev.tq, ev.e1, ev.e3, ev.s1, ev.r0];
  const steps = [
    { n: 1, icon: '🚗', sec: 'pick', title: 'בוחרים רישיון', sub: 'רכב פרטי, אופנוע,|משאית או אוטובוס', color: '#e08a00' },
    { n: 2, icon: '🗺️', sec: 'trip', title: 'מסע בכבישי ישראל', sub: 'בוחרים תחנה|ועונים על 8 שאלות', color: '#226bd7' },
    { n: 3, icon: '⏱️', sec: 'exam', title: 'מבחן כמו אמיתי', sub: '30 שאלות, 40 דקות.|צריך לפחות 26 נכונות', color: '#cf2f56' },
    { n: 4, icon: '🚦', sec: 'signs', title: 'ספרינט תמרורים', sub: 'עד 10 תמרורים בסיבוב,|עם הסבר אחרי כל תשובה', color: '#23874d' },
    { n: 5, icon: '🔁', sec: 'review', title: 'חוזרים על הטעויות', sub: 'ו„מד מוכנות” מראה|מה כבר תרגלתם', color: '#8a4fd8' },
  ].map((f) => ({ ...f, t: S[f.sec][0] }));
  const CHIPS = [['⏱️', 'מבחן כמו אמיתי'], ['🚦', 'תמרורים'], ['🗺️', 'מסע בנושאים']];
  const endLines = [{ t: T(17, 0.75) }, { t: T(17, 1.5) }, { t: T(17, 2.25) }, { t: T(17, 3) }, { t: T(18, 0.5) }];
  const SCORE = { FPS, FORMAT, W, H, SAFE, DURATION, clock, T, BEAT, BAR, S, m, chords, chordAt, ev, taps, tips, wins, swaps, steps, CHIPS, endLines, markers: {} };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
