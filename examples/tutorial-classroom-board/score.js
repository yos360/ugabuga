// UGABUGA tutorial (16:9) — "לוח כיתה למקרן" (/classroom/board). Labels from src/pages/classroom/ClassBoard.jsx and
// src/classroom/board/* (42 tools in W, 10 GAMES, 10 TEMPLATES). Real captures of the live page (shoot.js).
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
  const S = { hook: [0, T(2)], add: [T(2), T(5)], drag: [T(5), T(8)], name: [T(8), T(11)], voice: [T(11), T(14)], play: [T(14), T(17)], end: [T(17), DURATION] };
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
    // 1. add: open the menu, pick the voice level, it joins the board
    addTap: T(2, 2), menu: T(2, 2.5), voiceTap: T(3, 2), added: T(3, 2.5), tipA1: T(2, 2.5), tipA2: T(4, 0),
    // 2. drag by the top bar, the others move aside, tidy
    dragT: T(5, 1), drop: T(6, 0), tidyTap: T(6, 3), tidy: T(7, 0), tipB1: T(5, 1), tipB2: T(6, 2.5),
    // 3. draw a name
    pickTap: T(8, 2), picked: T(9, 0.5), count: T(9, 2), cls: T(10, 0), tipC1: T(9, 0.5), tipC2: T(10, 0),
    // 4. the board listens
    allow: T(11, 1), listen: T(11, 3), on: T(12, 0), loud: T(12, 2), calm: T(13, 2), tipD1: T(12, 2), tipD2: T(13, 1),
    // 5. templates and games
    tplTap: T(14, 1.5), game: T(14, 2), cell: T(15, 0), quest: T(15, 0.5), answer: T(15, 3), win: T(16, 0.5), score: T(16, 1), tipE1: T(14, 1), tipE2: T(15, 2),
  };
  const taps = [ev.addTap, ev.voiceTap, ev.dragT, ev.drop, ev.tidyTap, ev.pickTap, ev.count, ev.cls, ev.allow, ev.listen, ev.tplTap, ev.cell, ev.answer, ev.win];
  const tips = [ev.tipA1, ev.tipA2, ev.tipB1, ev.tipB2, ev.tipC1, ev.tipC2, ev.tipD1, ev.tipD2, ev.tipE1, ev.tipE2];
  const wins = [ev.added, ev.tidy, ev.picked, ev.calm, ev.score]; // each finished step
  const swaps = [ev.menu, ev.added, ev.tidy, ev.game];
  const steps = [
    { n: 1, icon: '➕', sec: 'add', title: 'מוסיפים כלי ללוח', sub: 'לוחצים על „הוספה”|ובוחרים מהרשימה', color: '#e08a00' },
    { n: 2, icon: '🖐️', sec: 'drag', title: 'גוררים למקום', sub: 'גוררים מהפס העליון,|ומשנים גודל מהפינה', color: '#226bd7' },
    { n: 3, icon: '🎯', sec: 'name', title: 'מגרילים שם', sub: 'לוחצים על „בחירה”,|והלוח בוחר תלמיד', color: '#cf2f56' },
    { n: 4, icon: '🔊', sec: 'voice', title: 'הלוח מקשיב לכיתה', sub: 'קובעים עוצמה מותרת,|ואז „להקשיב לכיתה”', color: '#23874d' },
    { n: 5, icon: '✨', sec: 'play', title: 'לוחות מוכנים', sub: 'לוחצים על „תבניות”,|ובוחרים לוח מוכן', color: '#8a4fd8' },
  ].map((f) => ({ ...f, t: S[f.sec][0] }));
  const CHIPS = [['⏱️', 'טיימר'], ['🎯', 'בוחר שמות'], ['🔊', 'עוצמת קול']];
  const endLines = [{ t: T(17, 0.75) }, { t: T(17, 1.5) }, { t: T(17, 2.25) }, { t: T(17, 3) }, { t: T(18, 0.5) }];
  const SCORE = { FPS, FORMAT, W, H, SAFE, DURATION, clock, T, BEAT, BAR, S, m, chords, chordAt, ev, taps, tips, wins, swaps, steps, CHIPS, endLines, markers: {} };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
