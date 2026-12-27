// Special days in schools and kindergartens that are NOT days off, 5787 (2026–2027): /school-holidays/special-days.
// `heb` is the Hebrew date the day is tied to; tests/special-days.test.mjs checks it against `date` and `next`.
// Sources (Dec 2026): Family Day 30 Shevat – hebcal; Kindergarten Teacher's Day 1 Shevat – gananot.net (union);
// Teacher's Day 23 Kislev – itu.org.il + Ministry notice of 2023. "Yom HaMechanech" has no fixed date: it was marked
// on 20.1.2010 (ynet), 7.5.2025 (nws.report, moved from December) and in January and May 2026 (be106.net).
export const PATH = '/school-holidays/special-days'

export const SPECIAL_DAYS = [
  {
    id: 'teacher', emoji: '🍎', name: 'יום המורה', heb: ['23', 'Kislev'], hebrew: 'כ״ג בכסלו', date: '2026-12-03', next: '2027-12-23',
    note: 'צמוד לחנוכה. יש שנים שבהן הוא נדחה.', links: [['/gifts/teacher-day', 'מתנה וכרטיס תודה']],
  },
  {
    id: 'hebrew-language', emoji: '🔤', name: 'יום השפה העברית', heb: ['21', 'Tevet'], hebrew: 'כ״א בטבת', date: '2026-12-31',
    note: 'יום ההולדת של אליעזר בן־יהודה.', links: [['/holidays/hebrew-language-day', 'פעילויות לכיתה']],
  },
  {
    id: 'gananet', emoji: '🌷', name: 'יום הגננת', heb: ['1', 'Shevat'], hebrew: 'א׳ בשבט', date: '2027-01-09', next: '2028-01-29', main: true,
    note: 'השנה התאריך יוצא בשבת, כשאין גן. הצוות או ועד ההורים קובעים באיזה יום סמוך חוגגים.',
    links: [['/gan/teacher-day-activities', 'פעילויות לילדים ולצוות'], ['/gifts/gananet', 'מתנה לגננת']],
  },
  {
    id: 'tu-bishvat', emoji: '🌳', name: 'ט״ו בשבט', heb: ['15', 'Shevat'], hebrew: 'ט״ו בשבט', date: '2027-01-23',
    note: 'השנה בשבת. בגן ובבית הספר חוגגים ביום לימודים סמוך.', links: [['/holidays/tu-bishvat', 'משחקים ודפי עבודה']],
  },
  {
    id: 'family', emoji: '👨‍👩‍👧', name: 'יום המשפחה', heb: ['30', 'Shevat'], hebrew: 'ל׳ בשבט', date: '2027-02-07', next: '2028-02-27', main: true,
    note: 'יום לימודים רגיל. יש מוסדות שחוגגים ביום אחר באותו שבוע.',
    links: [['/holidays/family-day', 'פעילויות ועץ משפחה'], ['/gifts/family-day', 'מתנה עד 15 ₪']],
  },
  {
    id: 'mechanech', emoji: '💐', name: 'יום המחנך', main: true,
    note: 'אין תאריך אחד שחוזר בכל שנה. בשנים שונות הוא צוין בינואר, בדצמבר וגם במאי, ולכן שואלים את בית הספר או את הגן.',
    links: [['/gifts/teacher-day', 'מתנה עד 30 ₪'], ['/gifts/teacher-day-workshop', 'סדנה לצוות']],
  },
  {
    id: 'purim-costumes', emoji: '🎭', name: 'מתחפשים לפורים',
    note: 'פורים חל ביום שלישי 23.3.2027, וזה כבר יום חופש. היום שבו באים בתחפושת הוא לפני החג, והצוות קובע אותו.',
    links: [['/holidays/purim/costumes', 'רעיונות לתחפושות'], ['/school-holidays/purim', 'חופשת פורים']],
  },
  {
    id: 'yom-hashoah', emoji: '🕯️', name: 'יום הזיכרון לשואה ולגבורה', heb: ['27', 'Nisan'], hebrew: 'כ״ז בניסן', date: '2027-05-04',
    note: 'יום לימודים, עם טקס בבתי הספר.', links: [],
  },
  {
    id: 'yom-hazikaron', emoji: '🕯️', name: 'יום הזיכרון לחללי מערכות ישראל', heb: ['4', 'Iyar'], hebrew: 'ד׳ באייר', date: '2027-05-11',
    note: 'יום לימודים, ולמחרת יום העצמאות: יום חופש.', links: [['/holidays/blessings/yom-hazikaron', 'נוסח וקריאה'], ['/school-holidays/yom-haatzmaut', 'יום העצמאות']],
  },
  {
    id: 'jerusalem', emoji: '🏛️', name: 'יום ירושלים', heb: ['28', 'Iyar'], hebrew: 'כ״ח באייר', date: '2027-06-04',
    note: 'יום לימודים לפי לוח החופשות.', links: [['/travel/jerusalem-with-kids', 'ירושלים עם ילדים']],
  },
]

export const FAQ = [
  { q: 'מתי יום המשפחה 2027?', a: 'ביום ראשון, 7 בפברואר 2027, ל׳ בשבט תשפ״ז. זה יום לימודים רגיל ולא יום חופש. בשנה הבאה יום המשפחה יחול ב־27 בפברואר 2028.' },
  { q: 'מתי יום הגננת 2027?', a: 'יום הגננת חל בא׳ בשבט. השנה זה יום שבת, 9 בינואר 2027, ולכן כל גן בוחר יום סמוך. שואלים את הצוות או את ועד ההורים לפני שמזמינים משהו.' },
  { q: 'מתי יום המחנך?', a: 'אין ליום המחנך תאריך אחד שחוזר בכל שנה. ב־2010 הוא צוין ב־20 בינואר, ב־2025 הוא נדחה מדצמבר ל־7 במאי, ובשנת 2026 בתי ספר ציינו אותו בינואר ובמאי. מי שיודע את התאריך אצלכם הוא בית הספר או הגן.' },
  { q: 'מתי יום המורה?', a: 'בישראל נהוג לציין את יום המורה בכ״ג בכסלו, סמוך לחנוכה. השנה זה היה יום חמישי, 3 בדצמבר 2026, ובשנה הבאה זה יום חמישי, 23 בדצמבר 2027. יום המורים העולמי הוא יום אחר: 5 באוקטובר.' },
  { q: 'האם יש חופש מהגן או מבית הספר בימים האלה?', a: 'לא. לפי לוח החופשות של תשפ״ז, אף אחד מהימים בעמוד הזה אינו יום חופש. יום הגננת וט״ו בשבט יוצאים השנה בשבת.' },
  { q: 'מתי באים מחופשים בפורים 2027?', a: 'פורים חל ביום שלישי 23.3.2027, ובו כבר אין לימודים. לכן באים בתחפושת ביום שלפני החופשה או קודם לכן. אין יום אחד לכולם, והצוות מודיע להורים.' },
]
