// "קופסה מוכנה" (owner, 23.12.2026): a two-minute form that gives one matched kit for Shabbat, a holiday or a class.
// Links are existing pages (tests/week-box.test.mjs). Quiz: [question, answer] — `young` for gan–2nd grade, `big` for 3rd–6th.
export const AGES = [['gan', 'גן'], ['ab', 'א׳–ב׳'], ['gd', 'ג׳–ד׳'], ['hv', 'ה׳–ו׳']]
export const BOXES = {
  shabbat: { icon: '🕯️', name: 'שבת', word: 'שבת שלום', hub: '/shabbat-activities',
    game: ['משחקים לשבת', '/games/shabbat'], extra: [['חבילת שבת להדפסה', '/shabbat-activities/pack'], ['מתכונים לשבת', '/recipes/shabbat'], ['פרשת השבוע לילדים', '/parasha']],
    page: { gan: ['מצאו את ההבדלים: שבת', '/printables/activity/find-differences/shabbat'], ab: ['מצאו את ההבדלים: שבת', '/printables/activity/find-differences/shabbat'], gd: ['השבת, יום המנוחה', '/learn/judaism/shabbat'], hv: ['השבת, יום המנוחה', '/learn/judaism/shabbat'] },
    young: [['איזה יום בא אחרי יום שישי?', 'שבת'], ['כמה ימים יש בשבוע?', 'שבעה'], ['מה מדליקים לפני שבת?', 'נרות'], ['איך קוראים ללחם הקלוע של שבת?', 'חלה'], ['מה מברכים זה את זה בשבת?', 'שבת שלום']],
    big: [['באיזה טקס נפרדים מהשבת?', 'הבדלה'], ['מה מריחים בהבדלה?', 'בשמים'], ['על מה עושים קידוש?', 'על כוס יין או מיץ ענבים'], ['מה מספרת התורה על היום השביעי של הבריאה?', 'שאלוהים נח בו'], ['לפי מה קובעים בכל עיר מתי נכנסת שבת?', 'לפי שעת השקיעה']],
    talk: ['מה היה הרגע הכי טוב בשבוע שלך?', 'על מי בשולחן אפשר להגיד עכשיו מילה טובה?', 'מה היית רוצה שנעשה יחד בשבת הבאה?'] },
  'tu-bishvat': { icon: '🌳', name: 'ט״ו בשבט', word: 'טו בשבט', hub: '/holidays/tu-bishvat',
    game: ['תפזורת ט״ו בשבט', '/holidays/tu-bishvat/word-search'], extra: [['סדר ט״ו בשבט להדפסה', '/holidays/tu-bishvat/seder'], ['יצירות מחומרים שיש בבית', '/holidays/tu-bishvat/crafts'], ['דפי צביעה', '/holidays/tu-bishvat/coloring']],
    page: { gan: ['חוברת ט״ו בשבט לגן', '/booklets/tu-bishvat-gan'], ab: ['חוברת ט״ו בשבט לכיתה א׳', '/booklets/tu-bishvat-grade-1'], gd: ['חוברת ט״ו בשבט לכיתה ג׳', '/booklets/tu-bishvat-grade-3'], hv: ['חוברת ט״ו בשבט לכיתות ה׳–ו׳', '/booklets/tu-bishvat-grade-5-6'] },
    young: [['למי יש ראש השנה בט״ו בשבט?', 'לאילנות'], ['איך קוראים לעץ שפורח בלבן־ורוד בחורף?', 'שקדייה'], ['מה צריך עץ כדי לגדול?', 'מים, אור ואדמה'], ['איזה פרי מתוק גדל על הדקל?', 'תמר'], ['איך קוראים לחלק של העץ שמתחת לאדמה?', 'שורשים']],
    big: [['כמה מינים יש בשבעת המינים?', 'שבעה: חיטה, שעורה, גפן, תאנה, רימון, זית ותמר'], ['מה המספר של ט״ו?', '15'], ['מאיזה פרי עושים שמן שהדליקו בו את המנורה?', 'מזית'], ['איך קוראים לעץ שמשיר עלים בסתיו?', 'עץ נשיר'], ['איזה פרי נוצר מהגפן ומייבשים אותו?', 'ענבים, שהופכים לצימוקים']],
    talk: ['אם היית עץ, איזה עץ היית?', 'איפה היית שותל עץ חדש?', 'מה הפרי שהכי קשה לך לוותר עליו?'] },
  purim: { icon: '🎭', name: 'פורים', word: 'פורים שמח', hub: '/holidays/purim',
    game: ['תפזורת פורים', '/holidays/purim/word-search'], extra: [['רעיונות לתחפושות', '/holidays/purim/costumes'], ['משלוח מנות ופתקים', '/holidays/purim/mishloach-manot'], ['דפי צביעה', '/holidays/purim/coloring']],
    page: { gan: ['חוברת פורים לגן', '/booklets/purim-gan'], ab: ['חוברת פורים לכיתה א׳', '/booklets/purim-grade-1'], gd: ['חוברת פורים לכיתה ג׳', '/booklets/purim-grade-3'], hv: ['חוברת פורים לכיתות ה׳–ו׳', '/booklets/purim-grade-5-6'] },
    young: [['איזו מגילה קוראים בפורים?', 'מגילת אסתר'], ['במה מרעישים כששומעים את השם המן?', 'ברעשן'], ['מה לובשים בפורים?', 'תחפושת'], ['איך קוראים לעוגיות המשולשות?', 'אוזני המן'], ['מה שולחים לחברים?', 'משלוח מנות']],
    big: [['מה היה הקשר בין מרדכי לאסתר?', 'הם היו בני דודים, והוא גידל אותה'], ['באיזו עיר מתרחשת המגילה?', 'בשושן הבירה'], ['למה קוראים לחג פורים?', 'על שם הפור, הגורל שהפיל המן'], ['איך קראו למלך?', 'אחשוורוש'], ['באיזה חודש חל פורים?', 'אדר']],
    talk: ['לאיזו דמות היית רוצה להפוך ליום אחד?', 'מתי היית אמיץ או אמיצה כמו אסתר?', 'איזו בדיחה מצחיקה את כל המשפחה?'] },
  pesach: { icon: '🍷', name: 'פסח', word: 'פסח שמח', hub: '/holidays/pesach',
    game: ['חיפוש אפיקומן', '/holidays/pesach/afikoman'], extra: [['סדר פסח לילדים', '/holidays/pesach/seder'], ['חידון פסח', '/holidays/pesach/quiz'], ['דפי צביעה', '/holidays/pesach/coloring']],
    page: { gan: ['חוברת פסח לגן', '/booklets/pesach-gan'], ab: ['חוברת פסח לכיתה א׳', '/booklets/pesach-grade-1'], gd: ['חוברת פסח לכיתה ג׳', '/booklets/pesach-grade-3'], hv: ['חוברת פסח לכיתות ה׳–ו׳', '/booklets/pesach-grade-5-6'] },
    young: [['מה אוכלים בפסח במקום לחם?', 'מצה'], ['איך קוראים לשיר עם ארבע השאלות?', 'מה נשתנה'], ['מה מחביאים ומחפשים בליל הסדר?', 'אפיקומן'], ['מאיזו ארץ יצאו בני ישראל?', 'ממצרים'], ['איך קוראים לספר שקוראים בסדר?', 'הגדה']],
    big: [['כמה מכות היו במצרים?', 'עשר'], ['מה מסמלת החרוסת?', 'את הטיט שממנו עשו לבנים'], ['כמה כוסות שותים בליל הסדר?', 'ארבע'], ['איזה ים נחצה לפי התורה?', 'ים סוף'], ['איך קוראים לחג שבסוף הפסח אצל יוצאי מרוקו?', 'מימונה']],
    talk: ['מה פירוש חופש בשבילך?', 'מה היית לוקח בתיק אם היה צריך לצאת מהר?', 'איזה סיפור משפחתי צריך לספר הערב?'] },
  class: { icon: '🏫', name: 'הכיתה', word: 'ברוכים הבאים', hub: '/classroom',
    game: ['חימום של 3 דקות', '/classroom/warm-up'], extra: [['חידון חי לכל הכיתה', '/live'], ['קישוט לכיתה ולגן', '/printables/classroom-decor'], ['השבוע בכיתה שלי', '/classroom/this-week']],
    page: { gan: ['מספרים למעבר בעיפרון', '/printables/numbers'], ab: ['טקסט קצר לכיתה ב׳', '/learn/reading/grade-2'], gd: ['טקסט להבנת הנקרא לכיתה ד׳', '/learn/reading/grade-4'], hv: ['טקסט להבנת הנקרא לכיתה ו׳', '/learn/reading/grade-6'] },
    young: [['כמה אצבעות יש בשתי ידיים?', 'עשר'], ['איזה צבע מקבלים מכחול וצהוב?', 'ירוק'], ['איזו אות באה אחרי ב׳?', 'ג׳'], ['מה עושים לפני שחוצים כביש?', 'עוצרים ומסתכלים לכל הצדדים'], ['כמה רגליים יש לעכביש?', 'שמונה']],
    big: [['כמה דקות יש בשעה וחצי?', '90'], ['מהי בירת ישראל?', 'ירושלים'], ['איזה כוכב לכת הכי קרוב לשמש?', 'כוכב חמה'], ['כמה צלעות יש למשושה?', 'שש'], ['מה ההפך מהמילה ״נדיר״?', 'נפוץ']],
    talk: ['מה היית רוצה שחברים בכיתה ידעו עליך?', 'במה אפשר לעזור למישהו השבוע?', 'מה למדת לאחרונה שהפתיע אותך?'] },
}
export const cleanNames = raw => String(raw || '').split(/[\n,]+/).map(s => s.trim().replace(/\s+/g, ' ').slice(0, 24)).filter(Boolean).slice(0, 40)
export const bannerLetters = word => [...word].filter(c => c !== ' ')
export const chunk = (list, n) => Array.from({ length: Math.ceil(list.length / n) }, (_, i) => list.slice(i * n, i * n + n))
// The pages of the kit for these ages, without doubles
export function boxPages(box, ages) { const seen = new Set(); return ages.map(a => [a, ...box.page[a]]).filter(p => !seen.has(p[2]) && seen.add(p[2])) }
export const boxQuiz = (box, ages) => [...(ages.some(a => a === 'gan' || a === 'ab') ? box.young : []), ...(ages.some(a => a === 'gd' || a === 'hv') ? box.big : [])]
