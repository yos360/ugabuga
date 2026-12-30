import { englishCounterpart } from '../../en/englishLinks'
import { useEffect, useState } from 'react'
import { daysUntil } from '../../utils/israelDate'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import HolidayShell from '../../components/holidays/HolidayShell'
import SpeciesIcon from '../../components/tubishvat/SpeciesIcon'
import { TUBISHVAT_H } from '../../holidays/tubishvat'
import { TUBISHVAT } from '../../data/tubishvat'
import TuBishvatPack from '../../components/tubishvat/TuBishvatPack'
import HolidayCalendarReminder from '../../components/holidays/HolidayCalendarReminder'

const BLURB = {
  '/my-tree': 'שותלים עץ, משקים פעם ביום והוא גדל עד החג',
  '/seven-species': 'הסבר על כל מין ומשחק זיכרון',
  '/learn': 'מה עושים ולמה: 10 סיכומים, דפי עבודה ומבחן עם מחוון',
  '/circle-time': '6 מערכי מעגל של 20 דקות לשבוע ט״ו בשבט',
  '/kindergarten-stories': '4 סיפורים מקוריים להקראה, עם חוברת להדפסה',
  '/quiz': '3 רמות, הסבר אחרי כל תשובה — גם להדפסה',
  '/coloring': 'עץ, שקדייה, רימון, ענבים ועוד — 6 דפים',
  '/worksheets': 'ספירה, התאמה וכתיבה לגן ולכיתה א׳',
  '/what-to-do': 'שתילה, סדר ט״ו בשבט, טיולים ורעיונות לגן',
  '/match-game': 'משחק קלפים בסגנון דאבל, על המסך ולהדפסה',
  '/math': 'בעיות עם פירות ומטעים מגן עד כיתה ו׳, דף תשובות ומשחק',
  '/word-search': '3 רמות להדפסה, עם דף פתרון לכל אחת',
  '/escape-room': 'לגן ולכיתות ג׳–ו׳: על המקרן, או להדפסה עם מנעול מנייר',
  '/crafts': 'יצירות לפי גיל, מהפעוטון ועד כיתה ו׳',
  '/seder': 'הגדה להדפסה למשפחה ולכיתה, ו־6 יצירות',
}
const HEAD = { חידון: 'חידון ט״ו בשבט', 'חדר בריחה': 'חדר בריחה לט״ו בשבט', 'מפגש בגן': 'מפגש ט״ו בשבט בגן', 'סיפורים לגן': 'סיפורים לט״ו בשבט לגן' }
const COLORS = ['bg-green-100', 'bg-yellow-100', 'bg-pink-100', 'bg-lime-100', 'bg-orange-100', 'bg-rose-100']

const FAQ = [
  { q: 'מתי ט״ו בשבט 2027?', a: 'ט״ו בשבט תשפ״ז חל ביום שבת, 23 בינואר 2027, ומתחיל ביום שישי בערב (22 בינואר). בגנים ובבתי הספר חוגגים בדרך כלל ביום חמישי או שישי שלפני.' },
  { q: 'למה ט״ו בשבט נקרא "ראש השנה לאילנות"?', a: 'במשנה נקבע ט״ו בשבט כתאריך שבו מתחילה "שנה חדשה" לעצים — לעניין חישוב גיל העץ ומצוות הקשורות לפירות. בתקופה הזו מסתיימת עונת הגשמים העיקרית והעצים מתחילים להתעורר.' },
  { q: 'איך מדפיסים חוברת ט״ו בשבט לכל הכיתה?', a: 'בראש העמוד בוחרים כיתה, מסמנים את הדפים שרוצים ולוחצים על ההדפסה. מקבלים יחד שער עם שם, דף עבודה, דפי צביעה, תפזורת, שיר ודפי תשובות. בחלון ההדפסה אפשר לבחור כמה עותקים להדפיס.' },
  { q: 'איזה שיר קל לשיר עם ילדי גן בט״ו בשבט?', a: 'כתבנו שיר קצר בשם ״בואו נשתול״, למנגינה המוכרת של ״אחינו יעקב״. יש בו שלושה בתים: שותלים, השקדייה פורחת וטועמים פרי, ולכל בית יש תנועות. אפשר לנגן אותו בעמוד, לאט או בקצב רגיל, ולהדפיס את המילים מנוקדות.' },
  { q: 'מה נוהגים לעשות בט״ו בשבט?', a: 'שותלים עצים, אוכלים פירות — במיוחד פירות יבשים ופירות משבעת המינים — ויש שעורכים "סדר ט״ו בשבט" עם פירות וברכות.' },
]

function Countdown() {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 60000); return () => clearInterval(t) }, [])
  const start = new Date(TUBISHVAT.start).getTime(), end = new Date(TUBISHVAT.end).getTime()
  const days = daysUntil(start, now)
  return <p className="text-3xl font-bold">{now >= end ? 'ט״ו בשבט עבר — נתראה בשנה הבאה 🌳' : now >= start ? 'ט״ו בשבט שמח! 🌳' : days <= 0 ? 'ט״ו בשבט מתחיל הערב! 🌱' : days === 1 ? 'מחר ט״ו בשבט! 🌱' : `עוד ${days} ימים לט״ו בשבט 🌱`}</p>
}

const BOOKLETS = [
  ['🧸', 'חוברת ט״ו בשבט לגן', '/booklets/tu-bishvat-gan'],
  ['1️⃣', 'חוברת ט״ו בשבט לכיתה א׳', '/booklets/tu-bishvat-grade-1'],
  ['2️⃣', 'חוברת ט״ו בשבט לכיתה ב׳', '/booklets/tu-bishvat-grade-2'],
  ['3️⃣', 'חוברת ט״ו בשבט לכיתה ג׳', '/booklets/tu-bishvat-grade-3'],
  ['4️⃣', 'חוברת ט״ו בשבט לכיתה ד׳', '/booklets/tu-bishvat-grade-4'],
  ['5️⃣', 'חוברת ט״ו בשבט לכיתות ה׳–ו׳', '/booklets/tu-bishvat-grade-5-6'],
  ['🏛️', 'חוברת ט״ו בשבט לחטיבת הביניים', '/booklets/tu-bishvat-middle-school'],
]

export default function TuBishvatHub() {
  const h = TUBISHVAT_H
  return (
    <HolidayShell h={h}>
      <SEO counterpartPath={englishCounterpart('/holidays/tu-bishvat')} title={`מתי ט״ו בשבט ${TUBISHVAT.year}? תאריך, שבעת המינים ודפי צביעה לילדים`} description="ט״ו בשבט 2027 חל בשבת, 23 בינואר (מתחיל ביום שישי בערב). כל מה שצריך לט״ו בשבט עם ילדים: שבעת המינים ומשחק זיכרון, חידון ב־3 רמות, דפי צביעה ודפי עבודה להדפסה וחוברת לפי כיתה בלחיצה אחת ושיר עם תנועות." path={h.base} structuredData={faqSchema(FAQ)} />
      <div className="mb-8 rounded-3xl border-2 border-slate-800 bg-gradient-to-b from-green-600 to-emerald-800 p-6 text-center text-white sketch-shadow">
        <p className="text-6xl mb-2" aria-hidden="true">🌳</p>
        <h1 className="text-4xl sm:text-5xl mb-3 text-white">ט״ו בשבט {TUBISHVAT.year} לילדים</h1>
        <Countdown />
        <p className="mt-2 text-green-100">{TUBISHVAT.datesText}</p>
        <p className="mt-4 flex flex-wrap justify-center gap-2">
          <a href="#pack" className="inline-flex min-h-[48px] items-center rounded-2xl bg-white px-5 text-lg font-bold text-green-900">🖨️ חוברת להדפסה לפי כיתה</a>
          <a href="#song" className="inline-flex min-h-[48px] items-center rounded-2xl border-2 border-white px-5 text-lg font-bold text-white">🎵 שיר עם תנועות</a>
        </p>
      </div>

      <TuBishvatPack />

      <h2 className="mb-4 text-3xl font-bold">כל הפעילויות לט״ו בשבט</h2>

      <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {h.pages.slice(1).map((p, i) => <Link key={p.to} to={p.to} className={`wobbly flex flex-col border-2 border-[var(--border)] ${COLORS[i % COLORS.length]} p-5 sketch-shadow transition-transform hover:-translate-y-1`}>
          <span className="mb-1 text-4xl" aria-hidden="true">{i === 0 ? <SpeciesIcon id="pomegranate" size={44} /> : p.emoji}</span>
          <h3 className="text-2xl font-bold">{HEAD[p.label] || p.label}</h3>
          <p className="flex-1 text-[var(--muted-foreground)]">{BLURB[p.to.replace(h.base, '')]}</p>
          <span className="mt-2 font-bold underline decoration-dashed">כניסה ←</span>
        </Link>)}
        <Link to="/holidays/blessings/tu-bishvat" className="wobbly flex flex-col border-2 border-[var(--border)] bg-purple-100 p-5 sketch-shadow transition-transform hover:-translate-y-1">
          <span className="mb-1 text-4xl" aria-hidden="true">🙏</span>
          <h3 className="text-2xl font-bold">ברכות על הפירות</h3>
          <p className="flex-1 text-[var(--muted-foreground)]">בורא פרי העץ, בורא פרי האדמה ושהחיינו — עם ניקוד והשמעה</p>
          <span className="mt-2 font-bold underline decoration-dashed">כניסה ←</span>
        </Link>
        <Link to="/gifts/tu-bishvat-kids" className="wobbly flex flex-col border-2 border-[var(--border)] bg-green-100 p-5 sketch-shadow transition-transform hover:-translate-y-1">
          <span className="mb-1 text-4xl" aria-hidden="true">🎁</span>
          <h3 className="text-2xl font-bold">מתנות לט״ו בשבט לילדים</h3>
          <p className="flex-1 text-[var(--muted-foreground)]">רעיונות לוועד בתקציב קטן, ותוויות שם להדפסה</p>
          <span className="mt-2 font-bold underline decoration-dashed">כניסה ←</span>
        </Link>
        <Link to="/printables/color-by-number/tree" className="wobbly flex flex-col border-2 border-[var(--border)] bg-lime-100 p-5 sketch-shadow transition-transform hover:-translate-y-1">
          <span className="mb-1 text-4xl" aria-hidden="true">🎨</span>
          <h3 className="text-2xl font-bold">עץ — צביעה לפי מספרים</h3>
          <p className="flex-1 text-[var(--muted-foreground)]">עץ עם תפוחים לצביעה לפי מספר או לפי תרגילי חיבור, עם דף פתרון</p>
          <span className="mt-2 font-bold underline decoration-dashed">כניסה ←</span>
        </Link>
      </div>

      <section aria-labelledby="tb-booklets" className="mb-10 rounded-3xl border-2 border-[var(--border)] bg-green-50 p-5">
        <h2 id="tb-booklets" className="text-2xl font-bold">📒 חוברת ט״ו בשבט לכל כיתה — PDF להדפסה עם תשובות</h2>
        <p className="mt-2"><Link to="/holidays/tu-bishvat/grade" className="inline-flex min-h-[44px] items-center gap-1 rounded-2xl border-2 border-slate-800 bg-white px-4 font-bold hover:bg-green-100"><span aria-hidden="true">✏️</span> דף עבודה קצר לכל כיתה, מגן ועד ו׳ — עם תשובות ←</Link></p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {BOOKLETS.map(([emoji, label, to]) => <li key={to}><Link to={to} className="inline-flex min-h-[44px] items-center gap-1 rounded-full border-2 border-[var(--border)] bg-white px-3 font-bold hover:bg-green-100"><span aria-hidden="true">{emoji}</span> {label}</Link></li>)}
        </ul>
      </section>

      <HolidayCalendarReminder />

      <SeoBody
        paragraphs={[
          'ט״ו בשבט הוא "ראש השנה לאילנות" — החג של העצים. בחורף, כשהגשמים משקים את האדמה והשקדייה מתחילה לפרוח, יוצאים לשתול עצים, אוכלים פירות ולומדים על שבעת המינים של ארץ ישראל.',
          'באזור ט״ו בשבט של עוגה בוגה ריכזנו את כל מה שצריך לחג עם ילדים: משחק ומידע על שבעת המינים, חידון, סיכומים ומבחן על החג, מערכי מפגש וסיפורים לגן, חדר בריחה, תפזורת, חשבון מגן עד כיתה ו׳, דפי צביעה ודפי עבודה להדפסה ורעיונות לפעילויות. הכול בחינם ובלי הרשמה.',
        ]}
        faq={FAQ}
        related={[{ label: 'כל החגים', href: '/holidays' }, { label: 'חנוכה', href: '/holidays/hanukkah' }, { label: 'משחקים לגן', href: '/games/kindergarten' }]}
      />
    </HolidayShell>
  )
}
