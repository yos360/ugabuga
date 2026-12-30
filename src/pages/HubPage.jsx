import ClassroomHolidays from '../components/holidays/ClassroomHolidays'
import { Link, useLocation } from 'react-router-dom'
import SEO from '../components/ui/SEO'
import SeoBody, { faqSchema } from '../components/ui/SeoBody'
import Breadcrumbs from '../components/ui/Breadcrumbs'
import PrintableCard from '../components/ui/PrintableCard'
import { categories as PRINTABLES } from '../data/printableCategories'
import BuyingGuideLink from '../components/ui/BuyingGuideLink'
import TeacherListCta from '../components/ui/TeacherListCta'

const HUBS = {
  birthday: {
    title: 'מתחם יום הולדת', crumb: 'יום הולדת', subtitle: 'כל מה שצריך למסיבה אחת — משחקים, תכנון, אוכל, הדפסות וספקים.', color: '#fff0ee',
    seoTitle: 'יום הולדת לילדים — משחקים, רעיונות, הזמנות ועוגה',
    h1: 'יום הולדת לילדים — כל מה שצריך למסיבה',
    description: 'כל מה שצריך ליום הולדת לילדים במקום אחד: משחקים לפי גיל, רעיונות ונושאים למסיבה, הזמנה ואישור הגעה בוואטסאפ, מחשבון אוכל, עוגה וברכות. חינם.',
    body: [
      'מתחם יום הולדת מרכז את כל מה שצריך כדי להרים יום הולדת לילדים בלי להתפזר בין עשרות אתרים: משחקים שמתחילים מיד, מחשבון שאומר כמה פיצות ושתייה לקנות, הזמנה וברכה אישית, רשימת "מי מביא מה" שמשתפים בקבוצת ההורים, דפי פעילות להדפסה וספקים שאפשר לפנות אליהם ישירות בוואטסאפ.',
      'הדרך הכי קלה להתחיל היא מהסוף: מחליטים כמה ילדים מגיעים ובאיזה גיל, בודקים במחשבון כמה אוכל צריך, ובוחרים 3–4 משחקים לפי הגיל והמקום — בבית, בפארק או בגן. משחק פתיחה רגוע כשהילדים מגיעים, משחק תנועה באמצע ומשחק שקט לפני העוגה עובדים כמעט בכל מסיבה.',
      'טיפ מעשי: מדפיסים מראש את הצ׳ק־ליסט ואת דפי הפעילות, ושולחים את רשימת "מי מביא מה" להורים שבוע לפני — כך ביום עצמו נשאר רק ליהנות.',
    ],
    faq: [
      { q: 'כמה משחקים צריך למסיבת יום הולדת של שעתיים?', a: 'בדרך כלל 3–4 משחקים מרכזיים מספיקים, יחד עם זמן לאוכל ולעוגה. כדאי להכין עוד 1–2 משחקים ללא ציוד לגיבוי, למקרה שמשהו נגמר מהר.' },
      { q: 'האם כל הכלים במתחם חינמיים?', a: 'כן. המשחקים, המחשבון, מחולל ההזמנות, הרשימה השיתופית ודפי ההדפסה חינמיים ובלי הרשמה.' },
      { q: 'איך פונים לספק מהמאגר?', a: 'בכל כרטיס ספק יש כפתור וואטסאפ וטלפון — פונים ישירות לספק, בלי תיווך ובלי עמלה.' },
    ],
    related: [ { label: 'יום הולדת בבית', href: '/ideas/at-home' }, { label: 'איך מתכננים יום הולדת', href: '/guides/how-to-plan-birthday' }, { label: 'רעיונות למתנות לפי גיל', href: '/gifts' } ],
    featured: ['🧺', 'מארגנים מסיבה? מתחילים מרשימת "מי מביא מה"', 'רושמים מה צריך, שולחים קישור אחד לקבוצת ההורים בוואטסאפ, וכל אחד תופס פריט בלחיצה — בלי הרשמה ובלי בלגן בקבוצה.', '/tools/bring-list?for=birthday', '🧺 ליצירת רשימה'],
    cards: [
      ['🎮', 'משחקים ליום הולדת', 'יותר מ-50 משחקים שמתחילים מיד לפי גיל, זמן וציוד.', '/games/birthday'],
      ['🎪', 'ספקים ליום הולדת', 'מפעילים, קוסמים, עוגות וצילום — פונים ישירות בוואטסאפ.', '/suppliers'],
      ['🧺', 'מי מביא מה?', 'רשימה שיתופית: כל הורה תופס פריט בקישור אחד.', '/tools/bring-list?for=birthday'],
      ['✅', 'אישור הגעה אונליין', 'קישור אחד לקבוצה: מי מגיע, כמה ילדים, אלרגיות ומי עוד לא ענה.', '/rsvp'],
      ['🍕', 'מחשבון אוכל ושתייה', 'כמה פיצות, כוסות, שתייה וחטיפים צריך?', '/calculator'],
      ['✅', 'צ׳ק־ליסט למסיבה', 'בית, פארק או כיתה — עם עריכה ושיתוף.', '/printables/birthday-checklist'],
      ['✉️', 'הזמנה ליום הולדת', 'יוצרים הזמנה אישית למסיבה ושולחים בוואטסאפ.', '/invitation'],
      ['💡', 'רעיונות ליום הולדת', 'לפי גיל, נושא, מקום ותקציב — עם לו״ז ומשחקים מתאימים.', '/ideas'],
      ['🎂', 'עוגת יום הולדת', 'מתכונים בדוקים: שוקולד, עוגת מספר, ללא גלוטן ופרווה.', '/cakes'],
      ['🎁', 'מתנות לפי גיל', 'רעיונות למתנה מגיל שנה ועד 16, בכל תקציב.', '/gifts'],
      ['🧖', 'מסיבת ספא בבית', 'עמדות פינוק, לו״ז לשעתיים, רשימת קניות והזמנה להדפסה.', '/birthday/spa-party'],
      ['🎁', 'מסיבת הפתעה', 'תכנון סודי, סיפור כיסוי, משחקים ורשימת בדיקה להדפסה.', '/birthday/surprise-party'],
      ['🏡', 'מקום ליום הולדת', 'בית, גינה או מתחם? לפי גיל ותקציב, עם שאלות לבעל המקום.', '/birthday/kids-venue'],
      ['🛌', 'מסיבת פיג׳מה', 'לו״ז לערב, משחקים, סרט ורשימת ציוד — מסיבת פיג׳מה בבית.', '/birthday/pajama-party'],
      ['🛍️', 'שקיות הפתעה', 'מה לשים לפי גיל ותקציב, ותוויות "תודה שבאת" להדפסה.', '/birthday/party-bags'],
      ['💌', 'ברכה ליום הולדת', 'ברכות מקוריות לכל גיל ולכל אחד, או ברכה אישית במחולל.', '/birthday-greetings'],
      ['🌟', 'מי נולד ביום שלי?', 'מגלים אילו אנשים מפורסמים נולדו באותו תאריך.', '/tools/birthday-famous'],
      ['🖨️', 'דפי פעילות למסיבה', 'בינגו, דפי צביעה, שלטים ומשימות להדפסה.', '/printables'],
    ],
  },
  classroom: {
    title: 'חדר מורים — כלים למורים ולמורות', crumb: 'חדר מורים', description: 'כלים למורים ולמורות במקום אחד: מבחן אמריקאי אונליין, הכנה לכיתה א׳, תרגילי חשבון והבנת הנקרא, דפי עבודה להדפסה ומשחקים לכיתה. חינם, בלי הרשמה.', subtitle: 'כלים למורים, מדריכים וצהרונים — משחקים, למידה ויצירה במקום אחד.', color: '#eef8ff',
    body: [
      'חדר המורים נבנה בדיוק בשביל מורות ומורים שרוצים כלים מוכנים בלי לבזבז זמן פנוי בחיפוש אחרי רעיונות באינטרנט. הכול נמצא כאן במקום אחד — משחקים לשיעורים ולהפסקות, כלים ליצירת פעילות מותאמת, ותכנים שקשורים ישירות ללימוד.',
      'בתחילת שנה או כשמצטרפים תלמידים חדשים, בינגו היכרות עוזר לבנות אווירה חיובית מהיום הראשון. במעברים בין שיעורים, משחקים ל-5 דקות פנויות כמו חם-קר ממלאים בדיוק את הפער.',
      'טיפ מעשי למורות עמוסות: הכינו מראש "תיק חירום" של 2-3 משחקים בלי ציוד שאפשר לשלוף בכל רגע בלי הכנה.',
    ],
    faq: [
      { q: 'כל הכלים באתר מתאימים לשימוש בכיתה, לא רק בבית?', a: 'כן, רוב הכלים נבנו מלכתחילה גם עבור מורות — מהמדפסות ועד לכלים הדיגיטליים.' },
      { q: 'איך יודעים איזה כלי מתאים לאיזה שלב בשיעור?', a: 'משחקים בלי ציוד וקצרים מתאימים למעברים והפסקות קטנות, וכלים כמו טריוויה או בינגו מתאימים לפעילות מרכזית שדורשת הכנה מראש.' },
    ],
    quick: [['🖨️', 'דפי עבודה להדפסה', '/printables'], ['🧠', 'חידון לכיתה', '/tools/trivia-quiz'], ['📡', 'חידון חי עם הטלפונים', '/live'], ['🧑‍🏫', 'חומרים לפי כיתה', '/classroom/by-grade']],
    printables: ['hebrew-letters', 'abc-letters', 'numbers', 'letters', 'letter-flashcards', 'math-worksheets', 'clock-worksheets', 'fractions-worksheets', 'class-schedule', 'lined-paper', 'calendar-5787'],
    holidays: true,
    grades: [['גן', '/games/kindergarten'], ['כיתה א׳', '/games/kita-a'], ['כיתה ב׳', '/games/kita-b'], ['כיתה ג׳', '/games/kita-g'], ['כיתה ד׳', '/games/kita-d'], ['כיתה ה׳', '/games/kita-h'], ['כיתה ו׳', '/games/kita-v']],
    related: [ { label: 'הכנה לכיתה א׳', href: '/classroom/first-grade' }, { label: 'בינגו היכרות להדפסה', href: '/tools/bingo-maker' }, { label: 'משחקי היכרות ושוברי קרח', href: '/games/icebreaker' } ],
    cards: [
      ['✏️', 'אחד על אחד — למורים פרטיים', 'שיעור פרטי עם לוח משותף ותרגילים מוכנים ליד ה־Google Meet שלכם. תלמיד אחד בחינם.', '/one-on-one'],
      ['🧸', 'לגננת — כל מה שצריך לגן', 'נושאי החודש בגן עם דפים מוכנים, אותיות וצלילים, רגשות, יצירה, משחקים וארגון הגן.', '/gan'],
      ['🧑‍🏫', 'למורה — חומרים לפי כיתה', 'כרטיס לכל כיתה מא׳ עד ח׳: חשבון, הבנת הנקרא, הכתבה, אנגלית ומשחקים.', '/classroom/by-grade'],
      ['🗂️', 'קבצים לרכזות, לכיתה ולגן', 'יומן נוכחות, רשימת תלמידים, מעקב מיומנויות, תכנון שנתי, פרוטוקולים וטפסים — להדפסה.', '/printables/teacher-templates'],
      ['👩‍🏫', 'רשימת הכיתה שלי', 'שומרים פעם אחת את שמות התלמידים ומשתמשים בהם בגלגל השמות, במחלק הקבוצות ובכלים נוספים.', '/classroom/roster'],
      ['🔎', 'בוגה־פדיה — שואלים כל דבר', 'תשובות בזמן אמת ממקורות פתוחים כמו ויקיפדיה, עם ציון המקור וקישור אליו.', '/bugapedia'],
      ['📚', 'כל מקצועות הלימוד', 'מתנ״ך וגאוגרפיה ועד פיזיקה, אזרחות, אמנות ומחשבים — מתחילים משאלה.', '/bugapedia'],
      ['🚀', 'שבוע החלל — ערכה לפי שכבה', 'מערך שיעור, חידון, דף עבודה ויצירה לגן ולכל שכבה ביסודי, ותוכנית לחמישה ימים.', '/classroom/space-week'],
      ['😊', 'פינת רגשות ופינת שקט', 'כרטיסי רגשות, מד רגשות, פינת הרגעה ושגרת בוקר — מוכן להדפסה לגן ולכיתה.', '/classroom/feelings-corner'],
      ['🤝', 'קבלת השונות', 'מפגש, סיפור, משחקים ודפי פעילות על שונות וקבלה — לגן ולכיתות א׳–ג׳.', '/classroom/accepting-differences'],
      ['🧮', 'מרכזי למידה בחשבון', 'תחנות חשבון לכיתה עם כרטיסי משימה, דפי תשובות ומפתח — מדפיסים ומחלקים.', '/classroom/math-centers'],
      ['📅', 'פריסה שנתית בעברית', 'תוכנית שנתית בשפה לפי חודשים ומיומנויות, עם קישורים לדפים מוכנים.', '/classroom/hebrew-yearly-plan'],
      ['🎓', 'פרידה מהגן', 'מסיבת סיום, ברכות, שירים ומזכרות לסוף השנה בגן.', '/classroom/kindergarten-farewell'],
      ['🔤', 'יום השפה העברית', 'סיפור על בן־יהודה, חידון ודפי עבודה לכ״א בטבת.', '/holidays/hebrew-language-day'],
      ['👨‍👩‍👧', 'יום המשפחה בגן', 'פעילויות, יצירה ודפים ליום המשפחה — ל׳ בשבט.', '/holidays/family-day'],
      ['🧘', 'יוגה ומיינדפולנס לילדים', '16 תנוחות חיות, נשימות ודמיון מודרך, הגרלת תנוחה וכרטיסים להדפסה.', '/classroom/kids-yoga'],
      ['👋', 'קליטת ילד עולה', 'מילים ראשונות בעברית עם תרגום לשפת הילד, משפטי הישרדות והדפסות.', '/learn/hebrew-for-olim'],
      ['🎯', 'קשב וריכוז בכיתה', 'טיפים לכיתה ולבית, טיימר ריכוז ומפרק משימות לילד.', '/guides/adhd-kids'],
      ['📖', 'דיסלקציה: איך עוזרים', 'סימנים לפי גיל, התאמות, טקסט נוח לקריאה וסרגל קריאה.', '/guides/dyslexia-kids'],
      ['🚑', 'עזרה ראשונה לילדים', 'חידון "מה עושים אם", תרגול שיחה ל־101 ודף מספרי חירום.', '/guides/first-aid-kids'],
      ['🕌', 'חגי המוסלמים, הנוצרים והדרוזים', 'הסבר לילדים, ברכות בערבית ודפי צביעה לכל חג.', '/holidays/arab-holidays'],
      ['🗣️', 'ערכה לאסיפת הורים', 'דף הערכה עצמית לתלמיד, לוח פגישות, סיכום פגישה עם יעדים ופתקי מחמאה — להדפסה.', '/classroom/parents-meeting-kit'],
      ['📜', 'תעודת הערכה לכל הכיתה', 'ציונים או מילים, ממוצע, הערות של כל המורים, חוזקות ויעדים. מדביקים מאקסל ומדפיסים.', '/classroom/report-card'],
      ['🏅', 'מחולל תעודות', 'סיום שנה, סיום גן, קורס, הצטיינות, הוקרה וספורט. תעודה לכל שם ברשימה.', '/tools/certificates'],
      ['📝', 'הערכה מילולית בתעודה', 'בנק של 70 משפטים לתלמיד ולתלמידה: לוחצים על המשפטים, וההערכה נבנית ומועתקת בלחיצה.', '/classroom/report-card-comments'],
      ['🏃', 'חימום לפני השיעור', '3 דקות של תנועה ליד השולחן על המקרן, עם טיימר: חימום ספורטיבי, חימום חנוכה, חשבון בתנועה ונשימות.', '/classroom/warm-up'],
      ['📝', 'מבחן אמריקאי אונליין', 'יוצרים מבחן, התלמידים עונים מהטלפון והציונים נבדקים לבד.', '/classroom/quiz'],
      ['🧙', 'גמד וענק', 'הגרלת שמות עם קישור אישי לכל ילד, או פתקים מוגרלים להדפסה.', '/secret-friend'],
      ['💌', 'קיר ברכות לגננת ולמורה', 'כל הורה מוסיף ברכה, ובסוף מדפיסים חוברת תודה מכל הכיתה.', '/thank-you-wall'],
      ['🧒', 'דף שם לכל ילד — כל הכיתה בהדפסה אחת', 'מדביקים את שמות הילדים ומקבלים דף A4 לכל אחד: השם למעבר בעיפרון ולצביעה.', '/printables/hebrew-letters#names'],
      ['🖍️', 'דף שם לצביעה ולמידת אותיות', 'השם באותיות בועה בתוך ענן, ציורים לצביעה ופעילות: מקיפים את אותיות השם, סופרים ועוברים על הקו.', '/printables/name-coloring'],
      ['🎒', 'הכנה לכיתה א׳', 'כתיבה, שעון, חשבון, קריאה וחודשים — בתרגול משחקי.', '/classroom/first-grade'],
      ['🎮', 'משחקים לכיתה', 'יותר מ-70 משחקים לפי גיל, זמן, רעש וציוד.', '/games/classroom'],
      ['🧮', 'תרגילי חשבון לפי כיתה', 'הסבר, תרגול בשלוש רמות, מבחן ודף עבודה לכל נושא — מכיתה א׳ עד י״ב.', '/math'],
      ['📖', 'הבנת הנקרא', 'קטעים מקוריים עם שאלות ותשובות לכיתות א׳–ח׳, אונליין ולהדפסה.', '/learn/reading'],
      ['🧸', 'משחקים לגן', 'משחקים קצרים ופשוטים לגננות ולילדי הגן.', '/games/kindergarten'],
      ['🌳', 'עבודת שורשים', 'בונים פרויקט משפחתי עם תמונות, סיפורים וציר זמן.', '/printables/roots-project'],
      ['📰', 'עיתון כיתתי', 'עיתון כיתתי או אישי עם כתבות, ריבועים ותמונות.', '/printables/birthday-newspaper'],
      ['🧩', 'דפי פעילות', 'דפי עבודה, רצפים, התאמות, מבוכים וצביעה.', '/printables'],
      ['🎲', 'כלים להפעלה', 'בינגו, טריוויה, חלוקת קבוצות, טיימר ולוח ניקוד.', '/tools'],
      ['🔬', 'מחולל ניסויים', 'בוחרים ניסוי, ממלאים דף חקר ומדפיסים.', '/tools/experiment-maker'],
      ['🔤', 'תשבצים וחידות', 'יוצרים תשבץ, תפזורת או חידון מותאם לכיתה.', '/tools/crossword-maker'],
    ],
  },
  create: {
    title: 'מתחם יוצרים — כלים ליצירת פעילות', description: 'כלי יצירה חינמיים בעברית: מחולל תשבצים, תפזורות, בינגו, ציד אוצרות וחדרי בריחה, ועיתון יום הולדת — כותבים רעיון ומקבלים פעילות מוכנה להדפסה.', crumb: 'יוצרים', subtitle: 'כלי יצירה שהופכים רעיון למשחק, דף או פעילות מוכנה.', color: '#f6efff',
    body: [
      'מתחם יוצרים הוא המקום שבו רעיון הופך למוצר מוגמר תוך דקות — בלי צורך במיומנות עיצוב, בלי תוכנה חיצונית, ובלי לשלם על מעצב גרפי. כל כלי כאן לוקח משימה ספציפית ומייצר ממנה קובץ מוכן להדפסה או שימוש מיידי.',
      'הכלים האלה עובדים הכי טוב כשמשלבים כמה מהם יחד לאותו אירוע: מסיבת יום הולדת יכולה להתחיל עם הזמנה שנוצרה במחולל, להמשיך עם בינגו היכרות בכניסה, ולכלול ציד אוצרות כפעילות מרכזית.',
      'טיפ מעשי: אם זו הפעם הראשונה שמשתמשים במתחם, הכי כדאי להתחיל בכלי אחד ספציפי לפי צורך מיידי, ולא לנסות "לגלות" את כל הכלים בבת אחת.',
    ],
    faq: [
      { q: 'כל הכלים במתחם היוצרים חינמיים לשימוש?', a: 'כן, כל הכלים באתר, כולל אלה שיוצרים תוכן להדפסה, זמינים לשימוש חינמי.' },
      { q: 'צריך הרשמה כדי להשתמש בכלי היצירה?', a: 'לא, אפשר להשתמש בכל כלי ישירות מהעמוד שלו, בלי חשבון או הרשמה מוקדמת.' },
    ],
    related: [ { label: 'יוצר ציד אוצרות', href: '/tools/scavenger-hunt-maker' }, { label: 'בינגו היכרות להדפסה', href: '/tools/bingo-maker' }, { label: 'חדרי בריחה להדפסה', href: '/tools/escape-rooms' } ],
    cards: [
      ['🖨️', 'דפי פעילות להדפסה', 'ספרייה גדולה לפי נושא: יום הולדת, חשבון, אותיות, צביעה, מוטוריקה וחגים.', '/printables'],
      ['🌈', 'מנדלות ויצירה', '70 דפים: מנדלות לילדים ולגדולים, זנטנגל, סימטריה ופיקסלים.', '/printables/mandalas'],
      ['🧩', 'יוצר תשבצים', 'מכניסים מילים ומקבלים תשבץ שאפשר למלא או להדפיס.', '/tools/crossword-maker'],
      ['🔎', 'יוצר תפזורות', 'יוצרים תפזורת אישית מנושא או מרשימת מילים.', '/tools/word-search-maker'],
      ['🎨', 'דפי עבודה וצביעה', 'פעילויות, צביעה, מבוכים והתאמות לילדים.', '/printables/coloring'],
      ['✏️', 'איך מציירים', 'ציור שלב אחר שלב: חתול, דג, בית ועוד, בשישה שלבים פשוטים.', '/how-to-draw'],
      ['📰', 'עיתון יום הולדת', 'מעצבים עיתון עם טקסט, תמונות ודפים נוספים.', '/printables/birthday-newspaper'],
      ['🎯', 'בינגו אישי', 'בוחרים נושא או כותבים פריטים ויוצרים כרטיסים להדפסה.', '/tools/bingo-maker'],
      ['🗺️', 'ציד אוצרות אישי', 'מכינים רשימת משימות לבית או לחוץ.', '/tools/scavenger-hunt-maker'],
      ['✏️', 'אותיות בעברית למעבר בעיפרון', '22 אותיות א–ת בקווים מקווקווים, עם שורות תרגול.', '/printables/hebrew-letters'],
      ['🔤', 'אותיות באנגלית למעבר בעיפרון', 'A–Z, אות גדולה וקטנה על שורות כתיבה באנגלית.', '/printables/abc-letters'],
      ['📸', 'אביזרי צילום', 'פריט גדול בכל דף A4, בצבע או בשחור־לבן.', '/printables/photo-props'],
    ],
  },
}

// Links that open straight in projection mode (utils/presentMode.js): full screen, no site menus.
const PROJECT = [
  ['📖', 'הבנת הנקרא', 'קטע בגדול, שאלות, ותשובה שנחשפת בלחיצה', '/learn/reading/grade-4'],
  ['⏱️', 'טיימר', 'ספירה לאחור ענקית לעבודה ולהפסקה', '/tools/countdown-timer'],
  ['🎯', 'בורר שמות / גלגל', 'מי עונה עכשיו? הגרלה מול כל הכיתה', '/tools/random-picker'],
  ['👥', 'חלוקה לקבוצות', 'מדביקים שמות ומקבלים קבוצות על המסך', '/tools/team-generator'],
  ['🏆', 'לוח ניקוד', 'ניקוד לקבוצות בתחרות כיתתית', '/tools/scoreboard'],
  ['❓', 'טריוויה', 'שאלה על המסך, ותשובה בלחיצה', '/tools/trivia-quiz'],
  ['🤔', 'חידות', 'חידה, רמז ופתרון', '/tools/riddles'],
  ['🌍', 'ארץ עיר', 'הגרלת אות וטיימר לכל הכיתה', '/tools/eretz-ir'],
  ['✖️', 'לוח הכפל', 'תרגול כפל משותף', '/learn/multiplication-table'],
  ['🎲', 'קובייה', 'קובייה גדולה למשחקים בכיתה', '/tools/dice'],
]
function ProjectInClass() {
  return <section aria-label="להקרנה בכיתה" className="mt-10 rounded-3xl border-[2.5px] border-[#1d2233] bg-[#eef6ff] p-5 shadow-[4px_4px_0_#1d2233]">
    <h2 className="text-center text-3xl font-black">📺 מוכן להקרנה בכיתה</h2>
    <p className="mx-auto mt-2 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">כל קישור נפתח במסך מלא, בלי תפריטים, עם אותיות גדולות (A+ / A− בפינה), והתשובות נחשפות רק כשלוחצים. בכל עמוד לימוד או כלי יש גם כפתור 📺 הקרנה. יוצאים עם Esc.</p>
    <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">{PROJECT.map(([e, t, d, href]) => <Link key={href} to={href + '?present=1'} className="rounded-2xl border-2 border-slate-200 bg-white p-4 text-center transition hover:-translate-y-1 hover:border-slate-500"><div className="text-4xl" aria-hidden="true">{e}</div><b className="mt-1 block text-lg">{t}</b><small className="text-[var(--muted-foreground)]">{d}</small></Link>)}</div>
  </section>
}

export default function HubPage({ type }) {
  const { pathname } = useLocation()
  const hub = HUBS[type] || HUBS.birthday
  // Pages opened from here show this hub in their breadcrumbs (see Breadcrumbs).
  const via = { via: { label: hub.crumb || hub.title, href: pathname } }
  return <div className="mx-auto max-w-6xl px-4 py-8" style={{ '--hub-bg': hub.color }}>
    <SEO title={hub.seoTitle || hub.title} description={hub.description || hub.subtitle} path={pathname} structuredData={faqSchema(hub.faq)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: hub.crumb || hub.title }]} />
    <header className="mx-auto max-w-3xl py-8 text-center"><div className="text-5xl">{type === 'birthday' ? '🎂' : type === 'classroom' ? '🏫' : '✨'}</div><h1 className="mt-3 text-4xl font-black sm:text-6xl">{hub.h1 || hub.title}</h1><p className="mt-3 text-xl text-[var(--muted-foreground)]">{hub.subtitle}</p></header>
    {hub.featured && <Link to={hub.featured[3]} state={via} className="mx-auto mb-8 flex max-w-4xl flex-col items-center gap-4 rounded-3xl border-[2.5px] border-[#1d2233] bg-[#fff4bb] p-6 text-center shadow-[5px_5px_0_#1d2233] transition hover:-translate-y-1 sm:flex-row sm:text-right"><span className="text-6xl" aria-hidden="true">{hub.featured[0]}</span><span className="flex-1"><span className="block text-2xl font-black text-[var(--ink)]">{hub.featured[1]}</span><span className="mt-2 block text-lg leading-8 text-[var(--muted-foreground)]">{hub.featured[2]}</span></span><span className="shrink-0 rounded-2xl border-[2.5px] border-[#1d2233] bg-[#25d366] px-6 py-3 text-xl font-black text-white">{hub.featured[4]}</span></Link>}
    {hub.quick && <nav aria-label="התחלה מהירה" className="mx-auto mb-8 grid max-w-4xl grid-cols-2 gap-3 sm:grid-cols-4">{hub.quick.map(([emoji, label, href]) => <Link key={href} to={href} state={via} className="flex min-h-[88px] flex-col items-center justify-center gap-1 rounded-2xl border-[2.5px] border-[#1d2233] bg-white p-3 text-center text-lg font-black shadow-[4px_4px_0_#1d2233] transition hover:-translate-y-1"><span className="text-3xl" aria-hidden="true">{emoji}</span>{label}</Link>)}</nav>}
    <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label={hub.title}>{hub.cards.map(([emoji, title, desc, href]) => <Link key={href} to={href} state={via} className="group rounded-3xl border-2 border-slate-200 bg-[var(--hub-bg)] p-6 shadow-[0_6px_0_rgba(20,30,60,.12)] transition hover:-translate-y-1 hover:shadow-[0_9px_0_rgba(20,30,60,.14)]"><div className="text-5xl">{emoji}</div><h2 className="mt-4 text-2xl font-black text-[var(--ink)]">{title}</h2><p className="mt-2 text-lg leading-8 text-[var(--muted-foreground)]">{desc}</p><span className="mt-5 inline-flex rounded-full bg-white px-5 py-2 font-bold text-[var(--ink)]">נכנסים ←</span></Link>)}</section>
    {type === 'classroom' && <ProjectInClass />}
    {hub.holidays && <ClassroomHolidays />}
    {hub.printables && <section aria-label="כתיבה ומספרים להדפסה" className="mt-10">
      <h2 className="mb-4 text-center text-3xl font-black">✏️ כתיבה ומספרים — להדפסה</h2>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{hub.printables.map((slug, i) => <PrintableCard key={slug} cat={PRINTABLES.find(c => c.slug === slug)} index={i} state={via} />)}</div>
    </section>}
    {hub.grades && <nav aria-label="משחקים לפי כיתה" className="mt-10 rounded-3xl bg-[var(--hub-bg)] p-5 text-center">
      <h2 className="mb-3 text-2xl font-black">🎯 משחקים לפי כיתה</h2>
      <div className="flex flex-wrap justify-center gap-2">{hub.grades.map(([label, href]) => <Link key={href} to={href} className="rounded-full border-2 border-slate-200 bg-white px-4 py-2 font-bold hover:border-slate-500">{label}</Link>)}</div>
    </nav>}
    {type === 'birthday' && <BuyingGuideLink id="party" />}
    {type === 'classroom' && <BuyingGuideLink id="teacher" />}
    {type === 'classroom' && <TeacherListCta from={pathname} className="mt-8" />}
    {hub.body && <div className="mt-12"><SeoBody paragraphs={hub.body} faq={hub.faq} related={hub.related} /></div>}
  </div>
}
