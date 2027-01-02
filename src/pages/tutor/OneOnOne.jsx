import { lazy } from 'react'
import { useLocation } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import { OPEN_DAY, openNow } from '../../data/openNow'

// /one-on-one, אחד על אחד: a private lesson with a shared board and the site's exercises, for private tutors (owner, 30.12.2026).
// Everything written here must be something that works today; the questions are the ones tutors ask an AI assistant or Google.
const FAQ = [
  ['מה זה אחד על אחד?', 'מערכת למורים פרטיים שיש בה שני דברים יחד: חדר שיעור חי עם לוח משותף ותרגילים מוכנים, וניהול של התלמידים, השיעורים, הכרטיסיות ושיעורי הבית. היא חלק מחדר המורים של עוגה בוגה.'],
  // While everything is open (data/openNow.js) the answer starts with that; it drops out by itself on the date.
  ['כמה זה עולה?', (openNow() ? `עד ${OPEN_DAY} פתוח לכולם בחינם, בלי הגבלת תלמידים. אחר כך: ` : '') + 'התלמיד הראשון בחינם, בלי הגבלת זמן ועם כל האפשרויות. מהתלמיד השני: 39 ש״ח ל־30 יום, בלי הגבלה של תלמידים או שיעורים. התשלום לא מתחדש לבד.'],
  ['התלמיד צריך להירשם או להתקין משהו?', 'לא. התלמיד לוחץ על הקישור שהגיע במייל או בוואטסאפ, כותב שם פרטי ונכנס. זה עובד בדפדפן, במחשב, בטאבלט ובטלפון.'],
  ['איך זה עובד עם Google Meet?', 'השיחה עצמה היא ב־Google Meet שלכם. מדביקים את הקישור פעם אחת, והוא נכנס לכל הזמנה ותזכורת וגם לכפתור בתוך השיעור. אפשר גם זום או Teams. ליד השיחה פותחים את חדר השיעור, ושם הלוח והתרגילים.'],
  ['אילו חומרים מוכנים יש?', 'תרגילי חשבון מכיתה א׳ עד ט׳ בשלוש רמות, 139 קטעי הבנת הנקרא עם שאלות לכיתות א׳–ח׳, אנגלית, לשון, תנ״ך, מדעים, היסטוריה, גאוגרפיה ואזרחות, ומשחק קצר לסיום. בוחרים כיתה ונושא, והפעילות נפתחת אצל כולם.'],
  ['אני רואה מה התלמיד עונה?', 'כן, תוך כדי הקלדה. בתרגילים ובשאלות רואים כל תשובה, ומה היה נכון בניסיון הראשון. במשחקים כל תלמיד משחק במסך שלו, והמורה רואה את המשחק אבל לא את המהלכים.'],
  ['אפשר ללמד קבוצה?', 'כן, עד 10 תלמידים בשיעור. כל תלמיד רואה רק את התשובות שלו, ולא את השמות או את התשובות של האחרים.'],
  ['איך גובים מהתלמידים?', 'התלמידים משלמים ישר לכם, בדרך שנוחה לכם, ואנחנו לא לוקחים עמלה. במערכת רושמים כרטיסייה, מסמנים שהתקבל תשלום, ושיעור אחד יורד בסוף כל שיעור. אנחנו לא מחוברים לביט, ולכן את הסימון "שולם" עושים ביד.'],
  ['נשלחות תזכורות?', 'כן. הזמנה עם קובץ ליומן יוצאת כשקובעים שיעור, ותזכורת יוצאת לפני שהוא מתחיל. גם שינוי וביטול נשלחים. בוואטסאפ אפשר לשלוח הודעה מוכנה בלחיצה.'],
  ['מה נשמר על הילדים?', 'רק מה שהמורה כותב: שם, מייל להזמנות וכיתה, ואיתם השיעורים, הכרטיסיות ושיעורי הבית. הלוח והתשובות של השיעור עצמו נמחקים כשהוא נגמר. אנחנו לא מקליטים, אין פרסומות בחדר, ואפשר למחוק תלמיד עם כל מה שנשמר עליו.'],
]
const HAVE = [
  ['השיעור מוכן לפני שהתחלתם להכין', 'בוחרים כיתה, נושא ורמה, ושמונה תרגילים נפתחים על המסך של התלמיד. קל לו? עוברים לאתגר. קשה? חוזרים לקל.'],
  ['אותו לוח, בשני המסכים', 'אתם כותבים והתלמיד רואה באותו רגע, וגם להפך. כל שאלה עוברת ללוח בלחיצה אחת, כדי לפתור אותה יחד.'],
  ['ההורים יודעים מה היה', 'בסוף השיעור הסיכום כבר מלא: מה עשיתם וכמה יצא נכון. מוסיפים משפט ושיעורי בית, ושולחים.'],
  ['הכסף אצלכם', 'התלמידים משלמים ישר לכם. כאן רואים כמה שיעורים נשארו לכל אחד ומי עוד לא שילם.'],
]
const SCHEMA = [
  { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  { '@context': 'https://schema.org', '@type': 'WebApplication', name: 'אחד על אחד', url: 'https://ugabuga.co.il/one-on-one', applicationCategory: 'EducationalApplication', operatingSystem: 'Web', inLanguage: 'he', audience: { '@type': 'EducationalAudience', educationalRole: 'teacher' }, description: 'מערכת למורים פרטיים: לוח משותף בזמן אמת, תרגילים מוכנים לפי כיתה ונושא, הזמנות ותזכורות במייל, כרטיסיות שיעורים ושיעורי בית.', offers: [{ '@type': 'Offer', price: '0', priceCurrency: 'ILS', name: 'תלמיד אחד' }, { '@type': 'Offer', price: '39', priceCurrency: 'ILS', name: 'בלי הגבלת תלמידים, 30 יום' }] },
]
const btn = 'inline-flex min-h-[56px] items-center justify-center rounded-xl px-7 text-xl font-bold'
const Start = () => <p className="my-6 flex flex-wrap gap-3"><a href="/one-on-one/desk?try" className={`${btn} bg-[#1f4bd8] text-white`}>לנסות שיעור עכשיו, בלי הרשמה</a><a href="/one-on-one/desk" className={`${btn} border-2 border-[#1d2a44] text-[#1d2a44]`}>כניסה למורים</a></p>

const Open = () => openNow() && <p className="mt-4 rounded-xl bg-[#ffd54d] px-5 py-3 text-xl font-bold text-[#1e1b2e]">עד {OPEN_DAY} פתוח לכולם: כל האפשרויות, בלי הגבלת תלמידים ובלי תשלום.</p>

// The desk is a page of its own; it is reached through here so that the site's main file stays small.
const TutorDesk = lazy(() => import('./TutorDesk'))
export default function OneOnOne() {
  return useLocation().pathname.startsWith('/one-on-one/desk') ? <TutorDesk /> : <Landing />
}

function Landing() {
  return <div dir="rtl" className="mx-auto max-w-4xl px-4 py-4 text-lg text-[#1d2a44]">
    <SEO title="אחד על אחד: מערכת למורים פרטיים עם לוח משותף ותרגילים מוכנים" description="שיעור פרטי אונליין בלי הכנה: לוח משותף בזמן אמת, תרגילים מוכנים לפי כיתה ונושא, ליד ה־Google Meet שלכם. הזמנות, כרטיסיות ושיעורי בית. תלמיד אחד בחינם." path="/one-on-one" structuredData={SCHEMA} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'חדר מורים', href: '/classroom' }, { label: 'אחד על אחד' }]} />
    <h1 className="text-3xl font-black sm:text-5xl">אחד על אחד: השיעור הפרטי שלכם, מוכן תוך דקה</h1>
    <p className="mt-3 text-xl">לוח משותף ותרגילים מוכנים לפי כיתה ונושא, ליד ה־Google Meet שלכם. ההזמנות, הכרטיסיות ושיעורי הבית באותו מקום.</p>
    <Open />
    <Start />
    <img src="/images/one-on-one/lesson.jpg" width="1280" height="720" alt="חדר השיעור: המורה רואה את תרגילי הכפל, את התשובות של נועה תוך כדי הקלדה ואת כפתור שיחת הווידאו" className="w-full rounded-xl border-2 border-[#1d2a44]" />
    <h2 className="mt-10 text-2xl font-black sm:text-3xl">תוכנה לניהול שיעורים יש הרבה. זו גם עוזרת ללמד.</h2>
    <dl className="mt-4 grid gap-x-8 gap-y-6 sm:grid-cols-2">{HAVE.map(([t, d]) => <div key={t}><dt className="text-xl font-bold">{t}</dt><dd className="mt-1">{d}</dd></div>)}</dl>
    <h2 className="mt-10 text-2xl font-black sm:text-3xl">איך נראה שיעור</h2>
    <ol className="mt-3 list-decimal space-y-3 pr-6">
      <li><b>לפני.</b> מוסיפים תלמיד עם שם ומייל, וקובעים שעה. ההזמנה יוצאת במייל עם הקישור לשיעור, עם הקישור ל־Meet ועם קובץ ליומן.</li>
      <li><b>בזמן השיעור.</b> התלמיד לוחץ על הקישור, אתם מכניסים אותו, ופותחים לוח, תרגילים, קטע קריאה או משחק.</li>
      <li><b>אחרי.</b> סיכום להורים, שיעורי בית שנבדקים לבד, ושיעור אחד יורד מהכרטיסייה.</li>
    </ol>
    <h2 className="mt-10 text-2xl font-black sm:text-3xl">כמה זה עולה</h2>
    <Open />
    <div className="mt-3 overflow-x-auto"><table className="w-full border-collapse text-right [&_td]:border-t [&_td]:border-slate-300 [&_td]:p-3 [&_th]:p-3"><thead><tr><th></th><th>בחינם</th><th>מנוי</th></tr></thead><tbody>
      <tr><td>מחיר</td><td>0 ש״ח, בלי הגבלת זמן</td><td><b>39 ש״ח ל־30 יום</b></td></tr><tr><td>תלמידים</td><td>אחד</td><td>בלי הגבלה, וקבוצות של עד 10</td></tr><tr><td>שיעורים, לוח, תרגילים, כרטיסיות ושיעורי בית</td><td>הכול</td><td>הכול</td></tr><tr><td>עמלה על התשלום של התלמידים</td><td>אין</td><td>אין</td></tr><tr><td>חידוש אוטומטי</td><td>אין</td><td>אין. מחדשים רק אם רוצים</td></tr></tbody></table></div>
    <h2 className="mt-10 text-2xl font-black sm:text-3xl">מה אין כאן</h2>
    <p className="mt-2">אין שיחת וידאו משלנו, ולכן משתמשים ב־Meet, בזום או ב־Teams. אין סליקה, חשבוניות או חיבור לביט. אין הקלטות.</p>
    <h2 className="mt-10 text-2xl font-black sm:text-3xl">שאלות של מורים פרטיים</h2>
    {FAQ.map(([q, a]) => <div key={q} className="mt-5"><h3 className="text-xl font-bold">{q}</h3><p className="mt-1">{a}</p></div>)}
    <Start />
    <p className="text-base">יש שאלה או משהו שחסר לכם? <a className="underline" href="/contact">כתבו לנו</a>. הורים שמחפשים תרגול בבית: <a className="underline" href="/tutoring">תוכנית שיעורי עזר</a>.</p>
  </div>
}
