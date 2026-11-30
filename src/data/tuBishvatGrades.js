// Tu BiShvat worksheets by grade (/holidays/tu-bishvat/grade).
// One short sheet per grade, different from the full booklets (/booklets/tu-bishvat-*).
// Section types:
//   count   — {fruit, n}: draw n fruits, child writes the number
//   sound   — {word, letter, options}: first letter of a pointed word
//   pics    — {fruit, a, b, op}: add / subtract with pictures (answer computed)
//   pick    — {word, fruit, options}: circle the picture that matches the word
//   pattern — {seq, a}: what comes next
//   math    — {q, calc, unit}: word problem; calc is a plain arithmetic expression
//   words   — {q, a}: short language task with a model answer
//   fill    — bank + {q, a}: complete the sentence from the word bank
//   reading — title, text[], items {q, a}
// Fruit ids are the SpeciesIcon ids: wheat, barley, grape, fig, pomegranate, olive, date.

export const FRUIT_NAMES = { wheat: 'חיטה', barley: 'שעורה', grape: 'ענבים', fig: 'תאנה', pomegranate: 'רימון', olive: 'זית', date: 'תמר' }

export const TB_GRADES = [
  {
    slug: 'kindergarten', label: 'גן', forLabel: 'לגן', emoji: '🧸',
    focus: 'ספירה, צליל פותח ודגם',
    booklet: '/booklets/tu-bishvat-gan',
    sections: [
      { id: 'k-count', type: 'count', emoji: '🔢', title: 'כמה פירות יש?', instructions: 'סופרים את הפירות בכל שורה ומקיפים או כותבים את המספר.', items: [
        { id: 'k-count-1', fruit: 'pomegranate', n: 3 },
        { id: 'k-count-2', fruit: 'date', n: 5 },
        { id: 'k-count-3', fruit: 'olive', n: 4 },
        { id: 'k-count-4', fruit: 'fig', n: 2 },
        { id: 'k-count-5', fruit: 'grape', n: 6 },
      ] },
      { id: 'k-sound', type: 'sound', emoji: '🔤', title: 'באיזו אות מתחילה המילה?', instructions: 'המבוגר מקריא את המילה, והילד מקיף את האות שבה היא מתחילה.', items: [
        { id: 'k-sound-1', fruit: 'pomegranate', word: 'רִמּוֹן', letter: 'ר', options: ['ר', 'ת', 'ז'] },
        { id: 'k-sound-2', fruit: 'date', word: 'תָּמָר', letter: 'ת', options: ['ג', 'ת', 'ח'] },
        { id: 'k-sound-3', fruit: 'olive', word: 'זַיִת', letter: 'ז', options: ['ז', 'ר', 'ת'] },
        { id: 'k-sound-4', fruit: 'grape', word: 'גֶּפֶן', letter: 'ג', options: ['ח', 'ז', 'ג'] },
      ] },
      { id: 'k-pattern', type: 'pattern', emoji: '🧩', title: 'מה בא אחר כך?', instructions: 'מסתכלים על השורה ומציירים או מצביעים על הפרי שמגיע עכשיו.', items: [
        { id: 'k-pattern-1', seq: ['pomegranate', 'date', 'pomegranate', 'date', 'pomegranate'], a: 'date' },
        { id: 'k-pattern-2', seq: ['olive', 'olive', 'fig', 'olive', 'olive'], a: 'fig' },
        { id: 'k-pattern-3', seq: ['grape', 'wheat', 'fig', 'grape', 'wheat'], a: 'fig' },
      ] },
    ],
  },
  {
    slug: 'grade-1', label: 'כיתה א׳', forLabel: 'לכיתה א׳', emoji: '1️⃣',
    focus: 'צליל פותח, קריאת מילים מנוקדות וחיבור וחיסור עד 10',
    booklet: '/booklets/tu-bishvat-grade-1',
    sections: [
      { id: 'g1-sound', type: 'sound', emoji: '🔤', title: 'צליל פותח', instructions: 'קוראים את המילה ומקיפים את האות הראשונה שלה.', items: [
        { id: 'g1-sound-1', fruit: 'fig', word: 'תְּאֵנָה', letter: 'ת', options: ['ת', 'ט', 'א'] },
        { id: 'g1-sound-2', fruit: 'wheat', word: 'חִטָּה', letter: 'ח', options: ['כ', 'ח', 'ה'] },
        { id: 'g1-sound-3', fruit: 'pomegranate', word: 'רִמּוֹן', letter: 'ר', options: ['ד', 'ו', 'ר'] },
        { id: 'g1-sound-4', fruit: 'grape', word: 'עֲנָבִים', letter: 'ע', options: ['א', 'ע', 'נ'] },
      ] },
      { id: 'g1-pick', type: 'pick', emoji: '👀', title: 'קוראים ומקיפים', instructions: 'קוראים את המילה ומקיפים את הציור המתאים.', items: [
        { id: 'g1-pick-1', word: 'זַיִת', fruit: 'olive', options: ['date', 'olive', 'fig'] },
        { id: 'g1-pick-2', word: 'רִמּוֹן', fruit: 'pomegranate', options: ['pomegranate', 'grape', 'wheat'] },
        { id: 'g1-pick-3', word: 'תָּמָר', fruit: 'date', options: ['fig', 'barley', 'date'] },
      ] },
      { id: 'g1-pics', type: 'pics', emoji: '➕', title: 'חשבון בפירות', instructions: 'סופרים את הפירות ומשלימים את התרגיל. בחיסור — הפירות החיוורים נאכלו.', items: [
        { id: 'g1-pics-1', fruit: 'date', a: 3, b: 4, op: '+' },
        { id: 'g1-pics-2', fruit: 'pomegranate', a: 2, b: 6, op: '+' },
        { id: 'g1-pics-3', fruit: 'fig', a: 9, b: 3, op: '-' },
        { id: 'g1-pics-4', fruit: 'olive', a: 7, b: 5, op: '-' },
      ] },
    ],
  },
  {
    slug: 'grade-2', label: 'כיתה ב׳', forLabel: 'לכיתה ב׳', emoji: '2️⃣',
    focus: 'שאלות מילוליות עד 100, יחיד ורבים והשלמת משפטים',
    booklet: '/booklets/tu-bishvat-grade-2',
    sections: [
      { id: 'g2-math', type: 'math', emoji: '🧮', title: 'שאלות מילוליות עד 100', instructions: 'כותבים תרגיל ותשובה במשפט.', items: [
        { id: 'g2-math-1', q: 'בפרדס יש 24 עצי רימון ו־35 עצי זית. כמה עצים יש בפרדס?', calc: '24+35', unit: 'עצים' },
        { id: 'g2-math-2', q: 'בקערה היו 60 תמרים. אכלו 27 תמרים. כמה תמרים נשארו בקערה?', calc: '60-27', unit: 'תמרים' },
        { id: 'g2-math-3', q: 'ילדי הכיתה שתלו 48 שתילים. 13 שתילים נשתלו בחצר, וכל השאר בגינה. כמה שתילים נשתלו בגינה?', calc: '48-13', unit: 'שתילים' },
        { id: 'g2-math-4', q: 'לסבא 3 שקיות, ובכל שקית 5 תאנים מיובשות. כמה תאנים יש לסבא?', calc: '3*5', unit: 'תאנים' },
        { id: 'g2-math-5', q: 'על עץ השקד פרחו 17 פרחים בבוקר ועוד 26 פרחים בצהריים. כמה פרחים פרחו?', calc: '17+26', unit: 'פרחים' },
        { id: 'g2-math-6', q: 'לסדר ט״ו בשבט צריך 50 כוסות. יש 32 כוסות. כמה כוסות חסרות?', calc: '50-32', unit: 'כוסות' },
      ] },
      { id: 'g2-plural', type: 'words', emoji: '🔁', title: 'יחיד ורבים', instructions: 'כותבים את המילה ברבים.', items: [
        { id: 'g2-plural-1', q: 'רימון', a: 'רימונים' },
        { id: 'g2-plural-2', q: 'תאנה', a: 'תאנים' },
        { id: 'g2-plural-3', q: 'עץ', a: 'עצים' },
        { id: 'g2-plural-4', q: 'זית', a: 'זיתים' },
        { id: 'g2-plural-5', q: 'שקד', a: 'שקדים' },
        { id: 'g2-plural-6', q: 'פרח', a: 'פרחים' },
      ] },
      { id: 'g2-fill', type: 'fill', emoji: '✏️', title: 'משלימים משפטים', instructions: 'בוחרים מילה ממחסן המילים ומשלימים את המשפט.', bank: ['שותלים', 'פורחת', 'גשם', 'שבעת'], items: [
        { id: 'g2-fill-1', q: 'בט״ו בשבט ___ עצים.', a: 'שותלים' },
        { id: 'g2-fill-2', q: 'בסוף החורף השקדייה ___.', a: 'פורחת' },
        { id: 'g2-fill-3', q: 'העצים צריכים ___ כדי לגדול.', a: 'גשם' },
        { id: 'g2-fill-4', q: 'רימון ותמר הם מ___ המינים.', a: 'שבעת' },
      ] },
    ],
  },
  {
    slug: 'grade-3', label: 'כיתה ג׳', forLabel: 'לכיתה ג׳', emoji: '3️⃣',
    focus: 'כפל וחילוק בפירות, קטע קריאה על השקדייה ומשפחות מילים',
    booklet: '/booklets/tu-bishvat-grade-3',
    sections: [
      { id: 'g3-math', type: 'math', emoji: '✖️', title: 'כפל וחילוק בפירות', instructions: 'כותבים תרגיל ותשובה במשפט.', items: [
        { id: 'g3-math-1', q: 'בכל שורה יש 6 עצי זית. במטע יש 7 שורות. כמה עצי זית יש במטע?', calc: '6*7', unit: 'עצים' },
        { id: 'g3-math-2', q: 'על כל עץ רימון גדלו 8 רימונים. כמה רימונים גדלו על 5 עצים?', calc: '8*5', unit: 'רימונים' },
        { id: 'g3-math-3', q: '36 תמרים חולקו שווה בשווה ל־4 צלחות. כמה תמרים יש בכל צלחת?', calc: '36/4', unit: 'תמרים' },
        { id: 'g3-math-4', q: 'בסל יש 45 שקדים. כל ילד מקבל 5 שקדים. לכמה ילדים יספיקו השקדים?', calc: '45/5', unit: 'ילדים' },
        { id: 'g3-math-5', q: 'קופסת תאנים מיובשות עולה 9 ₪. כמה עולות 6 קופסאות?', calc: '9*6', unit: '₪' },
        { id: 'g3-math-6', q: '28 ילדים יצאו לשתול, בקבוצות של 4 ילדים. כמה קבוצות היו?', calc: '28/4', unit: 'קבוצות' },
      ] },
      { id: 'g3-read', type: 'reading', emoji: '🌸', title: 'השקדייה הממהרת', instructions: 'קוראים את הקטע ועונים על השאלות.',
        text: [
          'רוב העצים עוד ישנים בחורף, אבל השקדייה ממהרת. כבר בסוף החורף, סביב ט״ו בשבט, היא מתכסה בפרחים לבנים וורודים. העלים הירוקים שלה מגיעים רק אחר כך.',
          'הדבורים מגיעות אל הפרחים כדי לאסוף צוף. בזמן שהן עוברות מפרח לפרח, הן מעבירות אבקה, וכך מהפרחים מתפתחים פירות. בקיץ השקדים מבשילים, ואז קוטפים אותם.',
          'בגלל שהיא פורחת ראשונה, הרבה אנשים אומרים שהשקדייה מבשרת שהאביב בדרך.',
        ],
        items: [
          { id: 'g3-read-1', q: 'מתי פורחת השקדייה?', a: 'בסוף החורף, סביב ט״ו בשבט.' },
          { id: 'g3-read-2', q: 'מה מופיע קודם על השקדייה: הפרחים או העלים?', a: 'הפרחים. העלים מגיעים רק אחר כך.' },
          { id: 'g3-read-3', q: 'איך עוזרות הדבורים לשקדייה?', a: 'הן מעבירות אבקה מפרח לפרח, וכך מתפתחים פירות.' },
          { id: 'g3-read-4', q: 'למה אומרים שהשקדייה "מבשרת שהאביב בדרך"?', a: 'כי היא פורחת לפני רוב העצים, עוד בסוף החורף.' },
        ] },
      { id: 'g3-root', type: 'words', emoji: '🌱', title: 'משפחות מילים', instructions: 'כותבים שתי מילים מאותו שורש.', items: [
        { id: 'g3-root-1', q: 'ש־ת־ל', a: 'שתיל, שתילה, שתלנו, משתלה' },
        { id: 'g3-root-2', q: 'נ־ט־ע', a: 'נטיעה, נוטעים, נטענו, מטע' },
        { id: 'g3-root-3', q: 'פ־ר־ח', a: 'פרח, פריחה, פורחת, פרחים' },
        { id: 'g3-root-4', q: 'ג־ד־ל', a: 'גדל, גדולה, גידול, מגדלים' },
      ] },
    ],
  },
  {
    slug: 'grade-4', label: 'כיתה ד׳', forLabel: 'לכיתה ד׳', emoji: '4️⃣',
    focus: 'שבר מכמות, מספרים גדולים, הבנת הנקרא על שבעת המינים וסמיכות',
    booklet: '/booklets/tu-bishvat-grade-4',
    sections: [
      { id: 'g4-math', type: 'math', emoji: '🧮', title: 'שברים ומספרים גדולים', instructions: 'כותבים תרגיל ותשובה במשפט.', items: [
        { id: 'g4-math-1', q: 'בקערה 12 תמרים. חצי מהם נאכלו. כמה תמרים נאכלו?', calc: '12/2', unit: 'תמרים' },
        { id: 'g4-math-2', q: 'בסל 20 תאנים. רבע מהן מיובשות. כמה תאנים מיובשות?', calc: '20/4', unit: 'תאנים' },
        { id: 'g4-math-3', q: 'שליש מ־27 הרימונים בסל אדומים כהים. כמה רימונים אדומים כהים?', calc: '27/3', unit: 'רימונים' },
        { id: 'g4-math-4', q: 'במטע 240 עצי זית ב־8 שורות שוות. כמה עצים יש בכל שורה?', calc: '240/8', unit: 'עצים' },
        { id: 'g4-math-5', q: 'קילו שקדים עולה 48 ₪. כמה עולים 3 קילו?', calc: '48*3', unit: '₪' },
        { id: 'g4-math-6', q: 'ביום הראשון שתלו 125 עצים וביום השני 87 עצים. כמה עצים שתלו בשני הימים?', calc: '125+87', unit: 'עצים' },
      ] },
      { id: 'g4-read', type: 'reading', emoji: '🍇', title: 'שבעת המינים', instructions: 'קוראים את הקטע ועונים על השאלות.',
        text: [
          'בספר דברים מתוארת ארץ ישראל כ"ארץ חיטה ושעורה וגפן ותאנה ורימון, ארץ זית שמן ודבש". שבעת הגידולים האלה נקראים שבעת המינים.',
          'שניים מהם הם דגנים: החיטה והשעורה. מהם טוחנים קמח ואופים לחם. מהגפן קוטפים ענבים, ומהם מכינים צימוקים ומיץ. מהזיתים סוחטים שמן. לפי הפירוש המקובל, ה"דבש" שבפסוק הוא דבש תמרים, שהיום נקרא סילאן.',
          'בט״ו בשבט נוהגים לאכול פירות משבעת המינים, וכך נזכרים בגידולים שליוו את הארץ כבר לפני אלפי שנים.',
        ],
        items: [
          { id: 'g4-read-1', q: 'באיזה ספר מופיע הפסוק על שבעת המינים?', a: 'בספר דברים.' },
          { id: 'g4-read-2', q: 'אילו שניים משבעת המינים הם דגנים?', a: 'החיטה והשעורה.' },
          { id: 'g4-read-3', q: 'מה הוא ה"דבש" שבפסוק, לפי הפירוש המקובל?', a: 'דבש תמרים — סילאן.' },
          { id: 'g4-read-4', q: 'כתבו מוצר אחד שמכינים מגפן ומוצר אחד שמכינים מזית.', a: 'מגפן: ענבים, צימוקים או מיץ ענבים. מזית: שמן זית.' },
          { id: 'g4-read-5', q: 'למה, לדעתכם, אוכלים בט״ו בשבט דווקא פירות משבעת המינים?', a: 'תשובה אפשרית: כדי להיזכר בגידולים שליוו את הארץ מימי קדם ולהודות על הפירות.' },
        ] },
      { id: 'g4-smichut', type: 'words', emoji: '🔗', title: 'צירופי סמיכות', instructions: 'הופכים כל צירוף לצירוף סמיכות.', items: [
        { id: 'g4-smichut-1', q: 'עץ של זית', a: 'עץ זית' },
        { id: 'g4-smichut-2', q: 'פרחים של שקד', a: 'פרחי שקד' },
        { id: 'g4-smichut-3', q: 'גרגרים של רימון', a: 'גרגרי רימון' },
        { id: 'g4-smichut-4', q: 'דבש של תמרים', a: 'דבש תמרים' },
        { id: 'g4-smichut-5', q: 'עלה של תאנה', a: 'עלה תאנה' },
      ] },
    ],
  },
  {
    slug: 'grade-5-6', label: 'כיתות ה׳–ו׳', forLabel: 'לכיתות ה׳–ו׳', emoji: '5️⃣',
    focus: 'אחוזים, ממוצע ויחס, קטע מידע על ראש השנה לאילנות וניבים',
    booklet: '/booklets/tu-bishvat-grade-5-6',
    sections: [
      { id: 'g56-math', type: 'math', emoji: '📊', title: 'אחוזים, ממוצע ויחס', instructions: 'כותבים דרך פתרון ותשובה במשפט.', items: [
        { id: 'g56-math-1', q: 'בחורשה 360 עצים, ו־25% מהם אורנים. כמה אורנים יש בחורשה?', calc: '360*25/100', unit: 'אורנים' },
        { id: 'g56-math-2', q: 'גובה חמישה שתילים בסנטימטרים: 12, 15, 9, 18, 16. מה הגובה הממוצע?', calc: '(12+15+9+18+16)/5', unit: 'ס״מ' },
        { id: 'g56-math-3', q: '3/4 מ־48 השתילים נקלטו. כמה שתילים נקלטו?', calc: '48*3/4', unit: 'שתילים' },
        { id: 'g56-math-4', q: 'עץ צעיר גדל 35 ס״מ בשנה. בכמה סנטימטרים יגדל ב־6 שנים? כמה מטרים זה?', calc: '35*6', unit: 'ס״מ (2.1 מטר)' },
        { id: 'g56-math-5', q: 'שתיל עולה 12.5 ₪. כמה עולים 8 שתילים?', calc: '12.5*8', unit: '₪' },
        { id: 'g56-math-6', q: 'על כל 2 עצי תאנה שותלים 3 עצי רימון. שתלו 15 עצי רימון. כמה עצי תאנה שתלו?', calc: '15/3*2', unit: 'עצי תאנה' },
      ] },
      { id: 'g56-read', type: 'reading', emoji: '📜', title: 'ראש השנה לאילנות — מהמשנה ועד היום', instructions: 'קוראים את הקטע ועונים על השאלות.',
        text: [
          'במשנה, במסכת ראש השנה, נכתב שיש כמה "ראשי שנים". אחד מהם הוא ראש השנה לאילן — כלומר לעצים. בית שמאי אמרו שהוא חל באחד בשבט, ובית הלל אמרו שבחמישה עשר בו. נהוג לפסוק כבית הלל, ולכן אנחנו חוגגים בט״ו בשבט.',
          'בימי המשנה התאריך הזה לא היה חג עם מנהגים מיוחדים. הוא שימש כמו "יום הולדת" משותף לכל העצים: לפיו חישבו את גיל העץ ואת השנה של הפירות, לעניין מצוות התלויות בארץ.',
          'במשך הדורות נוספו לתאריך מנהגים. לפני כמה מאות שנים התחילו מקובלים לערוך סדר ט״ו בשבט עם פירות וברכות. בסוף המאה ה־19, בתקופת העלייה הראשונה, התחילו מורים לצאת עם תלמידיהם לנטוע עצים, וכך נולד מנהג הנטיעות שמוכר לנו היום.',
        ],
        items: [
          { id: 'g56-read-1', q: 'מה אמרו בית שמאי ומה אמרו בית הלל על ראש השנה לאילן?', a: 'בית שמאי — באחד בשבט; בית הלל — בחמישה עשר בשבט.' },
          { id: 'g56-read-2', q: 'למה היה צריך תאריך של "ראש השנה" לעצים בימי המשנה?', a: 'כדי לחשב את גיל העץ ואת שנת הפירות לעניין מצוות התלויות בארץ.' },
          { id: 'g56-read-3', q: 'הקטע משווה את התאריך ל"יום הולדת" משותף. הסבירו את ההשוואה.', a: 'כמו שביום הולדת מוסיפים שנה לגיל, בט״ו בשבט כל העצים "מוסיפים שנה" לחישוב גילם.' },
          { id: 'g56-read-4', q: 'סדרו לפי הזמן: מנהג הנטיעות, המשנה, סדר ט״ו בשבט.', a: 'המשנה ← סדר ט״ו בשבט ← מנהג הנטיעות.' },
          { id: 'g56-read-5', q: 'איזה מנהג של ט״ו בשבט הכי חשוב בעיניכם היום? נמקו.', a: 'תשובה פתוחה. למשל: נטיעות, כי עצים נותנים צל ומשפרים את הסביבה.' },
        ] },
      { id: 'g56-idioms', type: 'words', emoji: '💬', title: 'ניבים מעולם העצים', instructions: 'מסבירים במילים שלכם מה פירוש הניב.', items: [
        { id: 'g56-idioms-1', q: 'לא רואה את היער מרוב עצים', a: 'מתעסק בפרטים הקטנים ומפספס את התמונה הכללית.' },
        { id: 'g56-idioms-2', q: 'הכה שורשים', a: 'התבסס במקום והרגיש בו בבית.' },
        { id: 'g56-idioms-3', q: 'עלה תאנה', a: 'כיסוי או תירוץ דל שמנסה להסתיר משהו.' },
        { id: 'g56-idioms-4', q: 'כעלה נידף', a: 'פוחד ונבהל מכל דבר, חסר יציבות.' },
      ] },
    ],
  },
]

export const tbGrade = slug => TB_GRADES.find(g => g.slug === slug)

// Answer for any item, as text.
export function tbAnswer(section, item) {
  switch (section.type) {
    case 'count': return String(item.n)
    case 'sound': return item.letter
    case 'pics': return String(item.op === '+' ? item.a + item.b : item.a - item.b)
    case 'pick': return FRUIT_NAMES[item.fruit]
    case 'pattern': return FRUIT_NAMES[item.a]
    case 'math': return `${tbCalc(item.calc)} ${item.unit}`
    default: return item.a
  }
}

// Evaluates the small arithmetic expressions in `calc` (digits, + - * / . and brackets only).
export function tbCalc(expr) {
  if (!/^[\d+\-*/.() ]+$/.test(expr)) throw new Error('bad calc: ' + expr)
  let i = 0
  const s = expr.replace(/\s+/g, '')
  const num = () => { if (s[i] === '(') { i++; const v = sum(); i++; return v } let j = i; while (/[\d.]/.test(s[j] || '')) j++; const v = Number(s.slice(i, j)); i = j; return v }
  const prod = () => { let v = num(); while (s[i] === '*' || s[i] === '/') { const op = s[i++]; const r = num(); v = op === '*' ? v * r : v / r } return v }
  const sum = () => { let v = prod(); while (s[i] === '+' || s[i] === '-') { const op = s[i++]; const r = prod(); v = op === '+' ? v + r : v - r } return v }
  return Math.round(sum() * 1000) / 1000
}
