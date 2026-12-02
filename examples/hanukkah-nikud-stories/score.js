// UGABUGA "כמה לביבות אכל יואב?" (9:16 Reel). Hanukkah nikud stories for grade 1 (/booklets/hanukkah-nikud-stories-grade-1, src/booklets/hanukkahNikudStories.jsx).
// The hook is the real story 3 question 2; the answer (שלוש) is never marked in the reel.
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
  const DURATION = T(14) + 1.7; // ≈ 29.9s

  const S = {
    hook: [0, T(2)], aud: [T(2), T(4)], topics: [T(4), T(6)], modes: [T(6), T(8)],
    play: [T(8), T(10)], print: [T(10), T(12)], end: [T(12), DURATION],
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
    pick: T(2, 3.3), // step 1: tap grade 3
    topic: T(5, 0.0), // step 2: tap "בדיקה"
    reasonCard: T(5, 1.2), // step 2: the worked solution
    mode: T(6, 1.2), // step 3: tap "סובבו את הסביבון"
    go: T(8, 0.8), ans: T(9, 0.5), // step 4: tap print, then "pages ready"
    printBtn: T(11, 2.6), // step 5: the closing pill
    logo: T(12, 0),
  };
  const hookOpts = [0, 1, 2].map((i) => ({ i, t: T(0, 1.4 + i * 0.4), midi: m(['F#5', 'A5', 'D6'][i]) }));

  // ---- real data of the page (src/booklets/hanukkahNikudStories.jsx: STORIES, MARKS, HOLIDAY_WORDS; registry.js) ----
  const HOOK_Q = 'כַּמָּה לְבִיבוֹת אָכַל יוֹאָב?'; // story 3 "לְבִיבוֹת חַמּוֹת" question 2, answer (שָׁלוֹשׁ) never shown
  const HOOK_STORY = 'סַבְתָּא טִגְּנָה לְבִיבוֹת. הַלְּבִיבוֹת חַמּוֹת מְאֹד. יוֹאָב אָכַל שָׁלוֹשׁ לְבִיבוֹת. מִיכַל אָכְלָה אַרְבַּע לְבִיבוֹת. יוֹאָב אָמַר: תּוֹדָה, סַבְתָּא! טָעִים מְאֹד!';
  const HOOK_OPTS = ['אַרְבַּע', 'שָׁלוֹשׁ', 'אַחַת'];
  const STORIES = [['🌀', 'הַסְּבִיבוֹן הַכָּחֹל'], ['🕯️', 'נֵר רִאשׁוֹן'], ['🥔', 'לְבִיבוֹת חַמּוֹת'], ['🍩', 'סֻפְגָּנִיָּה עִם רִבָּה'], ['🏺', 'כַּד קָטָן'], ['🎁', 'חַג בַּבַּיִת']];
  const PICK_STORY = 1; // "נֵר רִאשׁוֹן"
  const STORY2 = { title: 'נֵר רִאשׁוֹן', emoji: '🕯️', text: 'הַיּוֹם חֲנֻכָּה. אַבָּא שָׂם חֲנֻכִּיָּה בַּחַלּוֹן. אַבָּא הִדְלִיק שַׁמָּשׁ וְנֵר רִאשׁוֹן. שִׁירָה שָׁרָה שִׁיר. אוֹר קָטָן דָּלַק בַּחַלּוֹן.' };
  const PROBLEM = { q: 'מִי הִדְלִיק נֵר רִאשׁוֹן?', opts: ['אַבָּא', 'אִמָּא', 'שִׁירָה'], pick: 0, open: 'מָה שָׂם אַבָּא בַּחַלּוֹן?' };
  const MARKS = [['ָ', 'קָמָץ', 'בָּ'], ['ַ', 'פַּתַח', 'בַּ'], ['ְ', 'שְׁוָא', 'בְּ'], ['ִ', 'חִירִיק', 'בִּ'], ['ֹ', 'חוֹלָם', 'בּוֹ']];
  const WORDS = [['חֲנֻכָּה', '🕎'], ['חֲנֻכִּיָּה', '🕎'], ['נֵר', '🕯️'], ['נֵרוֹת', '🕯️'], ['סֻפְגָּנִיָּה', '🍩'], ['סֻפְגָּנִיּוֹת', '🍩'], ['שֶׁמֶן', '🫒'], ['נֵס', '✨']];
  const PICTURE_WORDS = [['סְבִיבוֹן', '🌀'], ['חֲנֻכִּיָּה', '🕎'], ['נֵר', '🕯️'], ['סֻפְגָּנִיָּה', '🍩'], ['מַתָּנָה', '🎁'], ['כַּד', '🏺'], ['חַלּוֹן', '🪟']];

  const steps = [
    { n: 1, sec: 'aud', title: 'בוחרים סיפור', sub: 'שישה סיפורי חנוכה קצרים', color: '#226bd7' },
    { n: 2, sec: 'topics', title: 'קוראים בניקוד', sub: 'רק חמישה סימנים, כמו בכיתה א׳', color: '#cf2f56' },
    { n: 3, sec: 'modes', title: 'עונים על שאלות', sub: 'ארבע שאלות אחרי כל סיפור', color: '#8a4fd8' },
    { n: 4, sec: 'play', title: 'מילות החג בתמונות', sub: 'קוראים יחד לפני שמתחילים', color: '#e08a00' },
    { n: 5, sec: 'print', title: 'מדפיסים ומסיימים', sub: 'דף תשובות ותעודת סיום', color: '#23874d' },
  ].map((f) => ({ ...f, t: S[f.sec][0] }));

  // 1. six grade cards, the "6 problems" note
  const AUD = [T(2, 0.3), T(2, 0.7), T(2, 1.1), T(2, 1.5), T(2, 1.9), T(2, 2.3), T(3, 0.5)].map((t, i) => ({ i, t, midi: m(['D5', 'F#5', 'A5', 'B5', 'D6', 'E6', 'F#6'][i]) }));
  // 2. problem card, answer row, typed answer, caption
  const TOPICS = [T(4, 0.3), T(4, 1.0), T(4, 1.9), T(4, 2.6)].map((t, i) => ({ i, t, midi: m(['D5', 'F#5', 'A5', 'B5'][i]) }));
  // 3. level chips, spin button, dreidel, question card
  const MODES = [T(6, 0.2), T(6, 0.7), T(6, 1.6), T(6, 2.4)].map((t, i) => ({ i, t, midi: m(['D5', 'F#5', 'A5', 'B5'][i]) }));
  const explainT = T(7, 1.0);
  // 4. two A4 pages + the chips
  const ROWS = [0, 1, 2].map((i) => ({ i, t: T(8, 1.3 + i * 0.55), midi: m(['D5', 'F#5', 'A5'][i]) }));
  // 5. three problem cards, topic chips, privacy card, teacher card
  const sheetItems = [T(10, 0.3), T(10, 1.2), T(10, 2.1), T(10, 3.0), T(11, 0.4)].map((t, i) => ({ i, t, midi: m(['D5', 'F#5', 'A5', 'B5', 'D6'][i]) }));
  const dotsT = (k) => T(11, 0.35 + k * 0.12);
  const extras = [];

  const endLines = [{ t: T(12, 0.8) }, { t: T(12, 1.6) }, { t: T(12, 2.4) }, { t: T(12, 3.2) }, { t: T(13, 0) }];

  // extra pills: [0] step 1 · [1] step 2 · [2] step 3 · [3] step 4 · [4] step 5
  const pills = [T(3, 1.6), T(5, 2.4), T(7, 2.6), T(9, 2.0), ev.printBtn];

  const markers = {
    hook: { t: ev.q1, sync: 'a' }, aud: { t: T(2), sync: 'av' },
    topics: { t: T(4), sync: 'av' }, modes: { t: T(6), sync: 'av' },
    play: { t: T(8), sync: 'av' }, print: { t: T(10), sync: 'av' },
    logo: { t: ev.logo, sync: 'av' },
  };

  const SCORE = {
    FPS, FORMAT, W, H, SAFE, DURATION, clock, T, BEAT, BAR, S, m, chords, chordAt, ev, markers,
    hookOpts, steps, AUD, TOPICS, MODES, explainT, sheetItems, dotsT, extras, endLines, pills, ROWS,
    HOOK_Q, HOOK_STORY, HOOK_OPTS, STORIES, PICK_STORY, STORY2, PROBLEM, MARKS, WORDS, PICTURE_WORDS,
  };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
