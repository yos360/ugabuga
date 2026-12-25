// UGABUGA "הורים נגד ילדים" (9:16 short, family-duel format, 25.12.2026). Three real questions of the site's
// "מנהרת הזמן של בוגה" game for 25.12 (src/data/today-game/12.json). Q1 and Q2 are revealed, Q3 stays open:
// its answer is on ugabuga.co.il/time-tunnel/12-25. One timeline; every sound comes from an event here.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, makeChords } = MU;

  const FPS = 30;
  const FORMAT = '9:16';
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const clock = makeClock({ bpm: 120, offset: 0 });
  const { T, BEAT, BAR } = clock;
  const DURATION = T(12) + 0.6; // 24.6 s

  const S = { q1: [T(0), T(3)], q2: [T(3), T(6)], q3: [T(6), T(10)], end: [T(10), DURATION] };

  // Am | F | C | G, two bars each cycle
  const { chords, chordAt } = makeChords(clock, {
    Am: { notes: ['E3', 'A3', 'C4'], bass: 'A1' }, F: { notes: ['F3', 'A3', 'C4'], bass: 'F1' },
    C: { notes: ['E3', 'G3', 'C4'], bass: 'C2' }, G: { notes: ['D3', 'G3', 'B3'], bass: 'G1' },
    Am9: { notes: ['E3', 'A3', 'C4', 'B4'], bass: 'A1' },
  }, [
    [0, 0, 4, 'Am'], [1, 0, 4, 'F'], [2, 0, 4, 'C'], [3, 0, 4, 'G'], [4, 0, 4, 'Am'], [5, 0, 4, 'F'],
    [6, 0, 4, 'C'], [7, 0, 4, 'G'], [8, 0, 4, 'Am'], [9, 0, 4, 'F'], [10, 0, 4, 'C'], [11, 0, 4, 'G'], [12, 0, 4, 'Am9'],
  ]);

  // ---- the three real questions (src/data/today-game/12.json, 12-25). `ans` = index in the order shown here. ----
  // Q1 and Q2 are revealed; Q3's answer is never marked anywhere in the video.
  const QS = [
    { n: 1, lead: '🎂 מי נולד היום, לפני 384 שנים?', clue: 'נולד מדען אנגלי שלפי הסיפור הבין משהו חשוב כשראה תפוח נופל',
      opts: ['יוהאנס קפלר, אסטרונום', 'אייזק ניוטון, פיזיקאי ומתמטיקאי', 'טיכו ברהה, אסטרונום', 'ג׳יימס פרסקוט ג׳ול, פיזיקאי'], ans: 1, reveal: true, t0: T(0) },
    { n: 2, lead: '⏳ היום, לפני 5 שנים – מה קרה?', clue: 'שוגר לחלל טלסקופ ענק עם מראה זהובה, כדי לראות את הגלקסיות הרחוקות ביותר',
      opts: ['שוגרה החללית גאיה של סוכנות החלל האירופית', 'שוגר ״ריליי 1״, לוויין תקשורת שמעביר שידורים', 'מעבורת החלל דיסקברי יצאה לטפל בטלסקופ האבל', 'שוגר טלסקופ החלל ג׳יימס ווב'], ans: 3, reveal: true, t0: T(3) },
    { n: 3, lead: '⏳ היום, לפני 22 שנים – מה קרה?', clue: 'חללית גדולה ששטה סביב שבתאי שחררה חללית קטנה בדרך לנחות על הירח הגדול שלו',
      opts: ['החללית גלילאו הגיעה לכוכב הלכת צדק', 'ונרה 7 נחתה בשלום על כוכב הלכת נוגה', 'הגשושית הויגנס נפרדה מקאסיני בדרך לטיטאן', 'פיוניר 10 שלחה תמונות מקרוב של צדק'], ans: 2, reveal: false, t0: T(6) },
  ];
  const LETTERS = ['א', 'ב', 'ג', 'ד'];
  // per question: options pop in, the clock runs, then the reveal (Q1, Q2) or the lock (Q3)
  for (const q of QS) {
    q.optT = [0, 1, 2, 3].map((i) => q.t0 + 0.4 + i * 0.22);
    q.c0 = q.t0 + (q.reveal ? 1.3 : 1.8);
    q.len = q.reveal ? 3 : 5;
    q.c1 = q.c0 + q.len; // reveal / lock moment
    q.ticks = []; for (let s = 1; s <= q.len; s++) q.ticks.push(q.c0 + s);
    q.midi = [0, 1, 2, 3].map((i) => m(['A5', 'C6', 'E6', 'A6'][i]));
  }
  const ev = {
    rev1: QS[0].c1, rev2: QS[1].c1, lock: QS[2].c1, ask: QS[2].c1 + 0.5,
    logo: T(10), endLines: [T(10, 2), T(10, 3.5), T(11, 1), T(11, 2.5)],
  };

  const markers = {
    rev1: { t: ev.rev1, sync: 'av' }, rev2: { t: ev.rev2, sync: 'av' }, lock: { t: ev.lock, sync: 'av' },
    logo: { t: ev.logo, sync: 'av' },
  };

  const SCORE = { FPS, FORMAT, W, H, SAFE, DURATION, clock, T, BEAT, BAR, S, m, chords, chordAt, ev, markers, QS, LETTERS };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
