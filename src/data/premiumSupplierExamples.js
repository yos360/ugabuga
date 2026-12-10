// Public portfolio links remain on their creators' sites. No client media is copied.
export const premiumExamples = [
  { slug: 's-7ee7cbae', name: 'אלוף המצגות', subtitle: 'מצגות, וידאו וסרטי גדילה' },
  { slug: 'profeta-photography', name: 'פרופטה צילום', subtitle: 'צילום אירועים, וידאו ומגנטים' },
]
const aluf = {
  tone: 'film',
  eyebrow: 'עריכת וידאו בהזמנה אישית',
  tagline: 'מהתמונות המשפחתיות לסרט שאפשר להקרין באירוע',
  about: 'יוסי עורך מצגות וקליפים לבר ובת מצווה, ימי הולדת, חתונות והנצחה. בוחרים יחד אילו רגעים לשלב, איך לספר את הסיפור ואיזה קצב מתאים לאירוע.',
  services: [
    ['מצגת בר ובת מצווה', 'תמונות, סרטונים וברכות משפחתיות בעריכה אישית ומוזיקה מותאמת.'],
    ['מצגות לימי הולדת', 'סיפור החיים בתמונות, עם מקום להומור, לזיכרונות ולברכות.'],
    ['סרטי גדילה ב־AI', 'אנימציה של תמונות לאורך השנים, עם עריכת וידאו וקצב שמתאימים להקרנה.'],
    ['קליפ ראיונות', 'סרטון שמרכיב את הקולות של בני המשפחה והחברים לסיפור אחד.'],
    ['קליפים לחתונות', 'קליפ זוגי מסיפור ההיכרות ועד החופה, עם תמונות וחומרי וידאו מהמשפחה.'],
    ['מצגות הנצחה', 'עריכה רגישה של תמונות וזיכרונות, בתיאום עם המשפחה.'],
  ],
  portfolio: [
    ['בר ובת מצווה', 'ראו איך נראית מצגת לאירוע', 'https://alufamazagot.com/services/bar-mitzvah', 'frame'],
    ['וידאו ו־AI', 'עיבוד ואנימציה של תמונות', 'https://alufamazagot.com/services/ai', 'spark'],
    ['קליפ ראיונות', 'ראו את הפורמט של ״סליחה על השאלה״', 'https://alufamazagot.com/slicha-al-hasheela', 'play'],
  ],
  reviews: { text: 'אפשר לקרוא את חוות הדעת של לקוחות אלוף המצגות ישירות בפרופיל העסק בגוגל.', url: 'https://www.google.com/maps?cid=9308299198833224147' },
  faq: [
    ['מה כדאי לשלוח בהתחלה?', 'ספרו מה סוג האירוע, מתי הוא מתקיים ומה הייתם רוצים לראות על המסך. אחר כך תוכלו לתאם איך להעביר תמונות, סרטונים וברכות.'],
    ['אפשר לשלב ברכות לצד תמונות ישנות?', 'כן. אפשר לשלב תמונות, קטעי וידאו וברכות מוקלטות, ולבדוק התאמה גם לשיפור או להנפשת תמונות ישנות.'],
    ['אפשר להזמין אקספרס?', 'יש אפשרות לאספקה מהירה בכפוף לזמינות. כדאי לציין בפנייה את תאריך האירוע ולוודא מראש את המחיר ואת מועד המסירה.'],
    ['איך מקרינים את זה באולם?', 'מקבלים את המצגת כקובץ וידאו. לפני האירוע כדאי לוודא מול האולם מה פורמט ההקרנה והרזולוציה המתאימים.'],
  ],
}
const profeta = { tone: 'photo', about: 'תמיר פרופטה מצלם חתונות בוטיק, חינות, בר ובת מצווה, בריתות ועליות לתורה בחדרה ובשרון.' }
const bySlug = { 's-7ee7cbae': aluf, 'profeta-photography': profeta }

// Public supplier RPC excludes non-approved rows and omits status from its payload.
// This presentation never overrides the live plan.
export function getPremiumExample(supplier) {
  return supplier && (supplier.status == null || supplier.status === 'approved') && supplier.plan === 'page' && Object.hasOwn(bySlug, supplier.slug)
    ? bySlug[supplier.slug] : null
}
