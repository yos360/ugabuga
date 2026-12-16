// Printable five-senses sheets on /learn/science/senses (SensesSheets.jsx): kindergarten to grade 3 and special education.
// `n` is the vocalised form. Every answer is an id from SENSES.
export const SENSES = [
  { id: 'sight', sense: 'ראייה', n: 'רְאִיָּה', organ: 'עין', organN: 'עַיִן' },
  { id: 'hearing', sense: 'שמיעה', n: 'שְׁמִיעָה', organ: 'אוזן', organN: 'אֹזֶן' },
  { id: 'smell', sense: 'ריח', n: 'רֵיחַ', organ: 'אף', organN: 'אַף' },
  { id: 'taste', sense: 'טעם', n: 'טַעַם', organ: 'לשון', organN: 'לָשׁוֹן' },
  { id: 'touch', sense: 'מגע', n: 'מַגָּע', organ: 'עור (ביד)', organN: 'יָד' },
]
export const senseById = id => SENSES.find(s => s.id === id)

// Matching sheet: three columns, each in its own order so that no line runs straight across.
export const THINGS = {
  sight: { emoji: '🌈', n: 'קֶשֶׁת' },
  hearing: { emoji: '🥁', n: 'תֹּף' },
  smell: { emoji: '🌹', n: 'פֶּרַח' },
  taste: { emoji: '🍦', n: 'גְּלִידָה' },
  touch: { emoji: '🧶', n: 'צֶמֶר' },
}
export const MATCH = {
  things: ['taste', 'sight', 'touch', 'smell', 'hearing'],
  organs: ['hearing', 'smell', 'taste', 'sight', 'touch'],
  words: ['touch', 'hearing', 'smell', 'taste', 'sight'],
}

export const WHICH = [
  ['קוראים שלט ברחוב', 'sight'],
  ['מזהים מי מדבר בטלפון', 'hearing'],
  ['מוצאים מפתח בתיק בלי להציץ', 'touch'],
  ['מגלים מרחוק שהעוגה נשרפת', 'smell'],
  ['בודקים אם חסר מלח במרק', 'taste'],
  ['מחפשים כוכבים בלילה', 'sight'],
  ['בודקים אם המים פושרים', 'touch'],
  ['מגלים שהיה צלצול להפסקה', 'hearing'],
  ['בודקים אם הלימונדה מתוקה', 'taste'],
  ['מזהים קינמון בלי לראות ולטעום', 'smell'],
]

// Grade 3: one popcorn bowl, five senses. The answers are examples.
export const POPCORN = {
  sight: 'הפופקורן לבן ותפוח.',
  hearing: 'הגרעינים מתפוצצים: פופ, פופ!',
  smell: 'יש ריח חם של פופקורן בכל הבית.',
  taste: 'הפופקורן מלוח.',
  touch: 'הפופקורן קל, חם ומחוספס.',
}

export const EXPERIMENTS = [
  { id: 'sight', title: 'עין אחת או שתיים?', need: 'שני טושים סגורים',
    how: 'מחזיקים טוש בכל יד, רחוק מהפנים, ומנסים להפגיש את הקצוות: פעם עם עין אחת עצומה ופעם עם שתי עיניים פקוחות.',
    ask: 'מתי יהיה קל יותר?', found: 'בדרך כלל קל יותר בשתי עיניים: המוח משווה בין שתי התמונות וכך מעריך מרחק.' },
  { id: 'hearing', title: 'מאיפה הקול?', need: 'חבר או חברה שמוחאים כף',
    how: 'עוצמים עיניים ומצביעים 5 פעמים לכיוון המחיאה. מכסים אוזן אחת ביד ומנסים שוב.',
    ask: 'כמה פעמים נצביע נכון?', found: 'בדרך כלל מצליחים יותר בשתי אוזניים: הקול מגיע לאוזן הקרובה קצת קודם וחזק יותר.' },
  { id: 'smell', title: 'מה בכוס?', need: '3 כוסות מכוסות: קליפת לימון, קינמון, נענע',
    how: 'עוצמים עיניים, מריחים כל כוס מקרוב (לא שואפים חזק) ומנחשים מה יש בה.',
    ask: 'כמה ריחות נזהה?', found: 'ריחות מוכרים מזהים מהר, אבל לפעמים קשה להיזכר בשם שלהם.' },
  { id: 'taste', title: 'אפשר לטעום עם אף סתום?', need: 'קוביות קטנות ורכות של תפוח ושל אגס',
    how: 'יושבים, עוצמים עיניים, סותמים את האף וטועמים קובייה. מנחשים: תפוח או אגס? לועסים, בולעים ומנסים שוב באף פתוח.',
    ask: 'מתי יהיה קל יותר לזהות?', found: 'בדרך כלל קל יותר באף פתוח: הרבה ממה שאנחנו קוראים לו "טעם" הוא בעצם ריח.' },
  { id: 'touch', title: 'מה בשקית?', need: 'שקית אטומה ובה כף, אבן, מפתח, צמר גפן ואצטרובל',
    how: 'מכניסים יד בלי להציץ, ממששים חפץ ואומרים מה הוא לפני שמוציאים אותו.',
    ask: 'כמה חפצים נזהה?', found: 'מזהים לפי הצורה, הקושי והמרקם. קצות האצבעות רגישים במיוחד.' },
]

// Simple version: one picture, two organs, circle the right one. [answer, distractor, answer stands first]
export const SIMPLE = [
  ['sight', 'taste', true],
  ['hearing', 'smell', false],
  ['taste', 'hearing', false],
  ['smell', 'hearing', true],
  ['touch', 'taste', false],
]
