// The next holiday season on UGABUGA (owner 16.12.2026: "make Tu BiShvat, Purim and Pesach big, like Hanukkah, so they
// start ranking organically"). One place decides which holiday leads the home page and the "already printing?" card:
// each season runs from the end of the one before until the day after its holiday. Dates checked with the Hebrew
// calendar: Tu BiShvat 5787 = 23.1.2027, Purim = 23.3.2027 (Adar II, leap year), first Seder = 21.4.2027 evening.
export const SEASONS = [
  {
    id: 'tu-bishvat', icon: '🌳', name: 'ט״ו בשבט', hub: '/holidays/tu-bishvat',
    start: new Date('2027-01-22T17:00:00+02:00'), ends: new Date('2027-01-24T00:00:00+02:00'),
    match: /tu-bishvat|tubishvat|seven-species|trees?(\/|$)/,
    sub: 'דפי צביעה, דפי עבודה, סדר ט״ו בשבט, יצירות וחוברת לכל כיתה. בלי הרשמה, ישר למדפסת או ל־PDF.',
    tiles: [
      ['coloring', 'דפי צביעה לט״ו בשבט', 'עצים, פירות ושבעת המינים', '/holidays/tu-bishvat/coloring'],
      ['worksheets', 'דפי עבודה לט״ו בשבט', 'ספירה, חשבון ומילים — גן וכיתה א׳', '/holidays/tu-bishvat/worksheets'],
      ['seder', 'סדר ט״ו בשבט להדפסה', 'למשפחה ולכיתה, עם קטעי קריאה', '/holidays/tu-bishvat/seder'],
      ['crafts', 'יצירות לט״ו בשבט', 'לפי גיל, מחומרים שיש בבית', '/holidays/tu-bishvat/crafts'],
    ],
    grades: [['גן', '/booklets/tu-bishvat-gan'], ['א׳', '/booklets/tu-bishvat-grade-1'], ['ב׳', '/booklets/tu-bishvat-grade-2'], ['ג׳', '/booklets/tu-bishvat-grade-3'], ['ד׳', '/booklets/tu-bishvat-grade-4'], ['ה׳–ו׳', '/booklets/tu-bishvat-grade-5-6'], ['חט״ב', '/booklets/tu-bishvat-middle-school']],
    more: [['📖', 'לומדים על ט״ו בשבט', '/holidays/tu-bishvat/learn'], ['⭕', 'מפגש ט״ו בשבט בגן', '/holidays/tu-bishvat/circle-time'], ['📚', 'סיפורים לגן', '/holidays/tu-bishvat/kindergarten-stories'], ['🧮', 'חשבון של ט״ו בשבט', '/holidays/tu-bishvat/math'], ['🔎', 'תפזורת ט״ו בשבט', '/holidays/tu-bishvat/word-search'], ['🔐', 'חדר בריחה', '/holidays/tu-bishvat/escape-room'], ['🌰', 'שבעת המינים', '/holidays/tu-bishvat/seven-species'], ['🃏', 'משחק התאמה', '/holidays/tu-bishvat/match-game'], ['❓', 'חידון ט״ו בשבט', '/holidays/tu-bishvat/quiz'], ['🗓️', 'מה עושים בט״ו בשבט', '/holidays/tu-bishvat/what-to-do']],
    coloring: { path: '/holidays/tu-bishvat/coloring', title: 'דפי צביעה לט״ו בשבט', desc: 'עצים, פירות ושבעת המינים להדפסה' },
    school: { path: '/holidays/tu-bishvat/grade', title: 'דף עבודה לט״ו בשבט לכיתה שלכם', desc: 'מהגן ועד כיתה ו׳, עם דף תשובות' },
  },
  {
    id: 'purim', icon: '🎭', name: 'פורים', hub: '/holidays/purim',
    start: new Date('2027-03-22T18:00:00+02:00'), ends: new Date('2027-03-25T00:00:00+02:00'),
    match: /purim|mishloach|masks?(\/|$)|costume/,
    sub: 'דפי צביעה, דפי עבודה, תחפושות, משלוח מנות וחוברת לכל כיתה. בלי הרשמה, ישר למדפסת או ל־PDF.',
    tiles: [
      ['coloring', 'דפי צביעה לפורים', 'מסכות, רעשנים ותחפושות', '/holidays/purim/coloring'],
      ['worksheets', 'דפי עבודה לפורים', 'ספירה, חשבון ומילים — גן וכיתה א׳', '/holidays/purim/worksheets'],
      ['costumes', 'רעיונות לתחפושות', 'לפי גיל, זמן ותקציב', '/holidays/purim/costumes'],
      ['mishloach', 'משלוח מנות', 'רעיונות ופתקים להדפסה', '/holidays/purim/mishloach-manot'],
    ],
    grades: [['גן', '/booklets/purim-gan'], ['א׳', '/booklets/purim-grade-1'], ['ב׳', '/booklets/purim-grade-2'], ['ג׳', '/booklets/purim-grade-3'], ['ד׳', '/booklets/purim-grade-4'], ['ה׳–ו׳', '/booklets/purim-grade-5-6']],
    more: [['📖', 'לומדים על פורים', '/holidays/purim/learn'], ['⭕', 'מפגש פורים בגן', '/holidays/purim/circle-time'], ['📚', 'סיפורים לגן', '/holidays/purim/kindergarten-stories'], ['💌', 'ברכות ופתקים', '/holidays/purim/greetings'], ['🧮', 'חשבון של פורים', '/holidays/purim/math'], ['🔎', 'תפזורת פורים', '/holidays/purim/word-search'], ['🔐', 'חדר בריחה', '/holidays/purim/escape-room'], ['🃏', 'משחק התאמה', '/holidays/purim/match-game'], ['🎲', 'הגרלת משלוח מנות', '/holidays/purim/mishloach-manot-draw'], ['❓', 'חידון פורים', '/holidays/purim/quiz'], ['🗓️', 'מה עושים בפורים', '/holidays/purim/what-to-do'], ['👶', 'תחפושות לתינוקות', '/holidays/purim/costumes/babies']],
    coloring: { path: '/holidays/purim/coloring', title: 'דפי צביעה לפורים', desc: 'מסכות, רעשנים ותחפושות להדפסה' },
    school: { path: '/holidays/purim/worksheets', title: 'דפי עבודה לפורים', desc: 'חשבון, מילים ותפזורת לגן ולבית הספר' },
  },
  {
    id: 'pesach', icon: '🍷', name: 'פסח', hub: '/holidays/pesach',
    start: new Date('2027-04-21T18:00:00+03:00'), ends: new Date('2027-04-29T00:00:00+03:00'),
    match: /pesach|passover|seder|matza|haggadah/,
    sub: 'דפי צביעה, דפי עבודה, סדר פסח לילדים, חיפוש אפיקומן וחוברת לכל כיתה. בלי הרשמה, ישר למדפסת או ל־PDF.',
    tiles: [
      ['coloring', 'דפי צביעה לפסח', 'מצות, קערת הסדר ויציאת מצרים', '/holidays/pesach/coloring'],
      ['worksheets', 'דפי עבודה לפסח', 'ספירה, חשבון ומילים — גן וכיתה א׳', '/holidays/pesach/worksheets'],
      ['seder', 'סדר פסח לילדים', 'הסימנים, השאלות והמשחקים לליל הסדר', '/holidays/pesach/seder'],
      ['quiz', 'חידון פסח', 'למשפחה ולכיתה', '/holidays/pesach/quiz'],
    ],
    grades: [['גן', '/booklets/pesach-gan'], ['א׳', '/booklets/pesach-grade-1'], ['ב׳', '/booklets/pesach-grade-2'], ['ג׳', '/booklets/pesach-grade-3'], ['ד׳', '/booklets/pesach-grade-4'], ['ה׳–ו׳', '/booklets/pesach-grade-5-6'], ['חט״ב', '/booklets/pesach-middle-school']],
    more: [['📖', 'לומדים על פסח', '/holidays/pesach/learn'], ['⭕', 'מפגש פסח בגן', '/holidays/pesach/circle-time'], ['📚', 'סיפורים לגן', '/holidays/pesach/kindergarten-stories'], ['💌', 'ברכות לפסח', '/holidays/pesach/greetings'], ['🔐', 'חדר בריחה', '/holidays/pesach/escape-room'], ['🔍', 'חיפוש אפיקומן', '/holidays/pesach/afikoman'], ['🧮', 'חשבון של פסח', '/holidays/pesach/math'], ['🔎', 'תפזורת פסח', '/holidays/pesach/word-search'], ['🃏', 'משחק התאמה', '/holidays/pesach/match-game'], ['🗓️', 'מה עושים בפסח', '/holidays/pesach/what-to-do'], ['⏳', 'כמה ימים לפסח', '/days-until/pesach'], ['🎨', 'דפי צביעה לפסח', '/holidays/pesach/coloring']],
    coloring: { path: '/holidays/pesach/coloring', title: 'דפי צביעה לפסח', desc: 'מצות, קערת הסדר ויציאת מצרים להדפסה' },
    school: { path: '/holidays/pesach/worksheets', title: 'דפי עבודה לפסח', desc: 'חשבון, מילים ותפזורת לגן ולבית הספר' },
  },
]

// The season that leads now: the first holiday that has not ended yet (null after Pesach 2027 until the list grows).
export const currentSeason = (now = new Date()) => SEASONS.find(s => now < s.ends) || null
// The holidays after it, for small "coming up" links (they help Google find and rank those hubs early).
export const nextSeasons = (now = new Date()) => { const i = SEASONS.findIndex(s => now < s.ends); return i < 0 ? [] : SEASONS.slice(i + 1) }
