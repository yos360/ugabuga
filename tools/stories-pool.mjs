// What UGABUGA's stories show (engine: stories.mjs). Hebrew, our own texts. Every address was live on 27.12.2026; check a new one first.
import { heroSvg as hero } from '../src/find/find.js'
const D = new URL('../docs/img/', import.meta.url).pathname, P = new URL('../public/previews/printables--', import.meta.url).pathname
export const heroSvg = hero('buga')
export const SITE = { dir: 'rtl', font: 'Rubik,Heebo,Arial,sans-serif', foot: 'בחינם, בלי הרשמה', or: 'או' }
// Israel time. Friday only until 14:00, nothing on Shabbat.
export const SLOTS = wd => wd === 6 ? [] : wd === 5 ? ['00', '08', '12'] : ['00', '08', '12', '16', '20']
const R = [
  ['מה אני?', ['אני טס בלי כנפיים', 'ובוכה בלי עיניים.']],
  ['באיזה מקום אתם עכשיו?', ['בריצה עקפתם את הרץ', 'שהיה במקום השני.']],
  ['מה זה?', ['ככל שיש ממני יותר,', 'רואים פחות.']],
  ['איך קוראים לילד הרביעי?', ['לאמא של דני יש ארבעה ילדים:', 'אביב, קיץ, סתיו...']],
  ['מה אני?', ['אני מוביל אתכם מהבית לבית הספר,', 'אבל אני עצמי אף פעם לא זז.']],
  ['איך זה יכול להיות?', ['שני אבות ושני בנים יצאו לדוג.', 'כל אחד תפס דג אחד,', 'ובסך הכול תפסו שלושה דגים.']],
  ['מה זה?', ['יש לו ראש וזנב,', 'אבל אין לו גוף', 'ואין לו רגליים.']],
  ['איזו אות מוסיפים?', ['אות אחת לפני המילה ״כבר״', 'והיא הופכת לחיה קטנה', 'שאוהבת גבינה.']],
  ['מה מדליקים קודם?', ['נכנסתם לחדר חשוך.', 'יש בו נר, מנורת נפט ואח עם עצים,', 'ויש לכם גפרור אחד.']],
  ['מה זה?', ['ככל שמוציאים ממנו יותר,', 'הוא נעשה גדול יותר.']],
  ['מי זה?', ['הוא נמצא בכל אירוע משפחתי,', 'אבל כמעט אף פעם', 'לא מופיע בתמונות.']],
  ['איזו חיה מסתתרת כאן?', ['דובדבן']],
  ['כמה תפוחים יש לכם?', ['על השולחן יש שלושה תפוחים.', 'לקחתם שניים.']],
  ['מה זה?', ['עובר מסבא לאבא ומאבא לבן,', 'ואף פעם לא נשבר.']],
]
const C = [
  ['מה לוקחים לטיול בשבת?', ['🥪', 'כריכים מהבית'], ['🍕', 'עוצרים בדרך']],
  ['ערב משפחתי. מה בוחרים?', ['🎲', 'משחק קופסה'], ['🎬', 'סרט ביחד']],
  ['אילו היה לכם כוח־על', ['🕊️', 'לעוף'], ['🫥', 'להיות בלתי נראים']],
  ['מה עדיף בגשם?', ['☕', 'שוקו ושמיכה'], ['🌧️', 'לקפוץ בשלוליות']],
  ['מי אתם בבוקר?', ['🐓', 'קמים לבד'], ['🐻', 'עוד חמש דקות']],
  ['איפה הייתם גרים?', ['🌳', 'בית על עץ'], ['⛵', 'בית על סירה']],
  ['מה הייתם מוותרים עליו לשבוע?', ['📱', 'הטלפון'], ['🍫', 'השוקולד']],
]
const PIC = [
  ['כמה מלבנים יש כאן?', D + 'riddles/how-many-rectangles-post.png', 'ugabuga.co.il/riddles/daily', 'התשובה באתר'],
  ['מה תצבעו היום?', P + 'coloring--dragon.jpg', 'ugabuga.co.il/printables/coloring', 'דפי צביעה בחינם'],
  ['תמצאו אותו בעשר שניות?', D + 'riddles/one-number-is-different-post.png', 'ugabuga.co.il/riddles/daily', 'התשובה באתר'],
  ['כבר יש לכם לוח ל־2027?', P + 'calendar-2027.jpg', 'ugabuga.co.il/printables/calendar-2027', 'להדפסה בחינם'],
  ['איזו ספרה מתחבאת?', D + 'riddles/hidden-digit-post.png', 'ugabuga.co.il/riddles/daily', 'התשובה באתר'],
  ['גם גדולים צובעים', P + 'coloring--mandala-adults.jpg', 'ugabuga.co.il/printables/coloring', 'מנדלות להדפסה בחינם'],
  ['כמה תותים צריך?', D + 'riddles/pumpkin-scales-post.png', 'ugabuga.co.il/riddles/daily', 'התשובה באתר'],
  ['מה תצבעו היום?', P + 'coloring--unicorn.jpg', 'ugabuga.co.il/printables/coloring', 'דפי צביעה בחינם'],
]
const T = [
  ['מה המספר הבא?', { kind: 'seq', boxes: ['31', '31', '28', '31', '30', '?'] }, 'ugabuga.co.il/riddles/daily', 'רמז: מתחילים בדצמבר'],
  ['ארץ עיר: איזו ארץ מתחילה באות הזאת?', { kind: 'seq', boxes: ['ז׳'] }, 'ugabuga.co.il/tools/eretz-ir', 'הדוגמאות לכל אות באתר'],
  ['מה מסתתר מאחורי סימן השאלה?', { kind: 'seq', dir: 'rtl', boxes: ['ח', 'י', 'ע', 'כ', 'ג', '?'] }, 'ugabuga.co.il/riddles/daily', 'התשובה באתר'],
  ['ארץ עיר: איזו עיר מתחילה באות הזאת?', { kind: 'seq', boxes: ['ש׳'] }, 'ugabuga.co.il/tools/eretz-ir', 'הדוגמאות לכל אות באתר'],
  ['איזה מספר חסר?', { kind: 'seq', boxes: ['1', '4', '9', '61', '52', '63', '?'] }, 'ugabuga.co.il/riddles/daily', 'התשובה באתר'],
]
const riddle = k => { const [ask, lines] = R[k % R.length]; return { kind: 'text', ask, lines, link: 'ugabuga.co.il/riddles', foot: 'חושבים שאתם יודעים? התשובות באתר' } }
export const item = (n, hour) => {
  if (hour === '08') return riddle(2 * n)
  if (hour === '20') return riddle(2 * n + 1)
  if (hour === '12' && n <= 31) return { kind: 'pic', ask: 'כמה מהר תמצאו את בוגה?', img: `${D}find/buga-${String(n).padStart(3, '0')}.png`, link: 'ugabuga.co.il/find-buga', foot: 'תמונה חדשה בכל יום' }
  if (hour === '00') { const k = n % (C.length + T.length); if (k < C.length) { const [ask, a, b] = C[k]; return { kind: 'choice', ask, two: [a, b], link: 'ugabuga.co.il/questions', foot: 'עוד שאלות לערב משפחתי' } } const [ask, x, link, foot] = T[k - C.length]; return { ...x, ask, link, foot } }
  const [ask, img, link, foot] = PIC[n % PIC.length]; return { kind: 'pic', ask, img, link, foot }
}
