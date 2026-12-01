// UGABUGA "כמה כלי שחמט יש לכל שחקן?" (9:16 Reel). The Buga Duel page of the site (/duel): src/pages/games/BugaDuel.jsx
// (avatar + topic + level pickers, invite link, same questions at the same moment, lifelines, stars, time bank,
// golden last question) and src/utils/duelLogic.js (RULES: 8 rounds, 15 s, 100 + 50 points, star within 5 s,
// 50:50 = 2 stars, reveal = 1 star, +5 s from the bank, double points on the last question).
// The hook is the real question gm8 from src/data/liveQuizPacks.js (general, medium). The answer is never shown.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, makeChords } = MU;

  const FPS = 30;
  const FORMAT = '9:16';
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const clock = makeClock({ bpm: 120, offset: 0.15 });
  const { T, BEAT, BAR } = clock;
  const DURATION = T(14) + 1.7;

  const S = {
    hook: [0, T(2)], levels: [T(2), T(4)], themes: [T(4), T(6)], solve: [T(6), T(8)],
    fresh: [T(8), T(10)], print: [T(10), T(12)], end: [T(12), DURATION],
  };
  const { chords, chordAt } = makeChords(clock, {
    D: { notes: ['F#3', 'A3', 'D4'], bass: 'D2' }, A: { notes: ['E3', 'A3', 'C#4'], bass: 'A1' },
    Bm: { notes: ['F#3', 'B3', 'D4'], bass: 'B1' }, G: { notes: ['G3', 'B3', 'D4'], bass: 'G1' },
    Em7: { notes: ['G3', 'B3', 'D4'], bass: 'E2' }, Asus: { notes: ['E3', 'A3', 'D4'], bass: 'A1' },
    Dadd9: { notes: ['F#3', 'A3', 'D4', 'E4'], bass: 'D2' },
  }, [
    [0, 0, 4, 'D'], [1, 0, 4, 'A'], [2, 0, 4, 'G'], [3, 0, 4, 'D'], [4, 0, 4, 'Bm'], [5, 0, 4, 'G'],
    [6, 0, 4, 'D'], [7, 0, 4, 'A'], [8, 0, 4, 'G'], [9, 0, 2, 'Asus'], [9, 2, 2, 'A'],
    [10, 0, 4, 'Em7'], [11, 0, 4, 'A'], [12, 0, 4, 'D'], [13, 0, 4, 'G'], [14, 0, 4, 'Dadd9'],
  ]);

  const ev = {
    q1: T(0, 0), q2: T(0, 2), title: T(0, 3.2), free: T(1, 3),
    solveStart: T(6, 1.4), solveEnd: T(7, 1.4), // step 3: three candles are lit one by one
    newTap: [T(8, 0.7), T(8, 1.6), T(9, 0.2)], // step 4: the three blessings pop in
    chip: T(10, 1.4), tick: T(11, 0.3), printBtn: T(10, 0.6), // step 5: print button, then the sheet, then a tick
    logo: T(12, 0),
  };
  const hookDots = [0, 1, 2, 3].map((i) => ({ i, t: T(0, 1.1 + i * 0.3), midi: m(['D5', 'F#5', 'A5', 'D6'][i]) }));

  // ---- real data (BugaDuel.jsx PLAYERS / TOPICS, liveQuizPacks.js LIVE_QUIZ_DIFFICULTIES, duelLogic.js RULES) ----
  const PLAYERS = [['🦁', 'אריה'], ['🐯', 'נמר'], ['🦉', 'ינשוף'], ['🐬', 'דולפין'], ['🦊', 'שועל'], ['🐼', 'פנדה'], ['🦅', 'נשר'], ['🦔', 'קיפוד']];
  const TOPICS = [['🎲', 'ערבוב נושאים'], ['🕎', 'חנוכה'], ['🧠', 'ידע כללי'], ['🐾', 'חיות וטבע']];
  const DIFFS = [['🌱', 'קל'], ['🎯', 'בינוני'], ['🔥', 'מאתגר']];
  const HOOK_OPTS = ['8', '12', '14', '16']; // gm8, in the site's own order
  const NIGHTS = [], CITIES = [];

  const steps = [
    { n: 1, sec: 'levels', title: 'בוחרים דמות ונושא', sub: 'מי אתם, על מה השאלות ובאיזו רמה', color: '#226bd7' },
    { n: 2, sec: 'themes', title: 'מזמינים חבר בקישור', sub: 'שולחים בוואטסאפ והמשחק מתחיל לבד', color: '#23874d' },
    { n: 3, sec: 'solve', title: 'אותן שאלות באותו רגע', sub: 'שתי דקות של חידון, אחד על אחד', color: '#cf2f56' },
    { n: 4, sec: 'fresh', title: 'מהר ונכון משתלם', sub: 'נקודות, כוכבים ושניות מהיריב', color: '#8a4fd8' },
    { n: 5, sec: 'print', title: 'שאלת הזהב', sub: 'בשאלה האחרונה הנקודות כפולות', color: '#e08a00' },
  ].map((f) => ({ ...f, t: S[f.sec][0] }));

  const LEVELS = [0, 1, 2, 3].map((i) => ({ i, label: '', color: '#226bd7', t: T(2, 0.5 + i * 0.7), midi: m(['D5', 'F#5', 'A5', 'B5'][i]) }));
  const levelPills = [T(3, 3.0)];
  const THEMES = [0, 1, 2, 3, 4].map((i) => ({ i, t: T(4, 0.2 + i * 0.5), midi: m(['D5', 'F#5', 'A5', 'B5', 'D6'][i]) }));
  const themePills = [T(5, 2.9), T(5, 3.5)];
  const solveT = [T(6, 0.3), T(6, 0.8)].map((t, i) => ({ i, t, midi: m(['D5', 'A5'][i]) }));
  const solvePills = [T(7, 2.8), T(7, 3.4)];
  const freshT = [T(8, 0.2)].map((t, i) => ({ i, t, midi: m('D5') }));
  const freshPills = [T(9, 1.4), T(9, 2.6)];
  const printT = [T(10, 0.3), T(10, 3.0), T(11, 1.2), T(11, 2.2)].map((t, i) => ({ i, t, midi: m(['D5', 'A5', 'B5', 'D6'][i]) }));

  const endLines = [{ t: T(12, 0.8) }, { t: T(12, 1.6) }, { t: T(12, 2.4) }, { t: T(12, 3.2) }, { t: T(13, 0) }];

  const markers = {
    hook: { t: ev.q1, sync: 'a' }, levels: { t: T(2), sync: 'av' }, themes: { t: T(4), sync: 'av' },
    solve: { t: T(6), sync: 'av' }, fresh: { t: T(8), sync: 'av' }, print: { t: T(10), sync: 'av' },
    logo: { t: ev.logo, sync: 'av' },
  };

  const SCORE = {
    FPS, FORMAT, W, H, SAFE, DURATION, clock, T, BEAT, BAR, S, m, chords, chordAt, ev, markers,
    hookDots, steps, PLAYERS, TOPICS, DIFFS, HOOK_OPTS, NIGHTS, CITIES, LEVELS, levelPills, THEMES, themePills, solveT, solvePills, freshT, freshPills, printT, endLines,
  };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
