import { englishCounterpart } from '../../en/englishLinks'
import { useEffect, useState } from 'react'
import { daysUntil } from '../../utils/israelDate'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import HanukkahShell, { HANUKKAH_PAGES } from '../../components/hanukkah/HanukkahShell'
import { HANUKKAH } from '../../data/hanukkah'
import HanukkahOrganize from '../../components/hanukkah/HanukkahOrganize'
import HanukkahPlan from '../../components/hanukkah/HanukkahPlan'
import HanukkahGradeChooser from '../../components/hanukkah/HanukkahGradeChooser'
import HolidayCalendarReminder from '../../components/holidays/HolidayCalendarReminder'
import HanukkahZone from '../../components/hanukkah/HanukkahZone'
import BuyingGuideLink from '../../components/ui/BuyingGuideLink'

const BLURB = {
  '/holidays/hanukkah/candle-times': 'מתי מדליקים בכל אחד משמונת הלילות — לפי עיר, עם לוח למקרר',
  '/holidays/hanukkah/math': 'בעיות מילוליות לכיתות א׳–ו׳ עם פתרונות, ומשחק סביבון של חשבון',
  '/holidays/hanukkah/escape-room': 'לגן ולכיתות ב׳–ד׳: על המקרן לכל הכיתה, או להדפסה עם מנעול מנייר',
  '/holidays/hanukkah/candle-lighting':'כרטיס להדפסה עם הברכות ומעוז צור, ומקום לתמונת הילדים',
  '/holidays/hanukkah/songs': 'סביבון, כד קטן, מעוז צור וברכות ההדלקה',
  '/holidays/hanukkah/sevivon': 'מסובבים בלחיצה, עם ניקוד אוטומטי לכל המשפחה',
  '/holidays/hanukkah/quiz': '3 רמות, הסבר אחרי כל תשובה — גם להדפסה',
  '/holidays/hanukkah/coloring': 'חנוכייה, סביבון, סופגניות ועוד — 6 דפים',
  '/holidays/hanukkah/cut-out-hanukkiah': 'מדפיסים, גוזרים 9 נרות ומדביקים נר בכל ערב — גם בגרסה לצביעה',
  '/holidays/hanukkah/toddler-story': 'דובי חוגג חנוכה: משפט וציור גדול בכל עמוד, לגיל 2–3 — גם לצביעה',
  '/holidays/hanukkah/hanukkiah-tour': 'יוצאים בערב, סופרים חנוכיות בחלונות ומקבלים תעודת סייר',
  '/holidays/hanukkah/worksheets':'ספירה, חשבון וכתיבה לגן ולכיתה א׳',
  '/holidays/hanukkah/what-to-do': 'רעיונות לחופשה — בבית, בחוץ ובדרך',
}
const COLORS = ['bg-blue-100', 'bg-yellow-100', 'bg-pink-100', 'bg-green-100', 'bg-orange-100', 'bg-purple-100']

const FAQ = [
  { q: 'מתי חנוכה 2026?', a: 'את הנר הראשון מדליקים ביום שישי, 4 בדצמבר 2026 בערב (כ״ד בכסלו תשפ״ז). את הנר השמיני מדליקים ב־11 בדצמבר, והחג מסתיים ב־12 בדצמבר.' },
  { q: 'כמה נרות מדליקים בכל ערב?', a: 'בערב הראשון נר אחד, ובכל ערב מוסיפים נר — עד שמונה בערב האחרון. בנוסף יש תמיד את השמש, שבעזרתו מדליקים את כולם.' },
  { q: 'אילו ברכות מברכים בהדלקת נרות חנוכה?', a: 'בכל ערב: "ברוך אתה ה׳ אלוהינו מלך העולם אשר קידשנו במצוותיו וציוונו להדליק נר של חנוכה" ו"ברוך אתה ה׳ אלוהינו מלך העולם שעשה ניסים לאבותינו בימים ההם בזמן הזה". בערב הראשון מוסיפים גם "שהחיינו".' },
  { q: 'למה חנוכה נמשך שמונה ימים?', a: 'לפי המסורת שבתלמוד, כשהמכבים חנכו מחדש את בית המקדש הם מצאו פך שמן קטן שהספיק ליום אחד בלבד, והוא דלק שמונה ימים. לזכר הנס מדליקים שמונה ימים.' },
  { q: 'מה כתוב על הסביבון?', a: 'ארבע אותיות: נ, ג, ה, פ — ראשי תיבות של "נס גדול היה פה". מחוץ לישראל נהוג "נס גדול היה שם" והאות האחרונה היא ש.' },
  { q: 'למה אוכלים סופגניות ולביבות?', a: 'כי הן מטוגנות בשמן, וכך נזכרים בנס פך השמן. זה מנהג, לא מצווה, ומי שמעדיף יכול להכין גם מאכלים אפויים.' },
  { q: 'אילו ילדים יכולים להדליק נרות?', a: 'ילדים אוהבים להדליק, ומתאים לתת להם לעשות זאת בליווי מבוגר, עם גפרור ארוך ובמרחק מווילונות ומנייר. את השמש עדיף שיחזיק מבוגר.' },
  { q: 'מה עושים אם הערב הראשון חל ביום שישי?', a: 'מדליקים את נרות החנוכה לפני נרות השבת, כמו בחנוכה 2026. את הנר השני מדליקים במוצאי שבת, אחרי צאת השבת.' },
]

function Countdown() {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 60000); return () => clearInterval(t) }, [])
  const start = new Date(HANUKKAH.firstCandle).getTime(), end = new Date(HANUKKAH.end).getTime()
  const days = daysUntil(start, now)
  const candle = Math.min(8, 1 - days) // tonight's candle, by Israeli calendar date
  const text = now >= end ? 'חנוכה הסתיים — נתראה בשנה הבאה 🕎' : now >= start ? `חג שמח! הערב מדליקים נר ${candle} של חנוכה 🕎` : days <= 0 ? 'הערב מדליקים נר ראשון! 🕯️' : days === 1 ? 'מחר מדליקים נר ראשון! 🕯️' : `עוד ${days} ימים לנר הראשון 🕯️`
  return <p className="text-3xl font-bold">{text}</p>
}

export default function HanukkahHub() {
  return (
    <HanukkahShell>
      <SEO counterpartPath={englishCounterpart('/holidays/hanukkah')} title={`מתי חנוכה ${HANUKKAH.year}? תאריכים, הדלקת נרות, סביבון ודפי צביעה`} description="חנוכה 2026: נר ראשון ביום שישי 4.12 בערב, נר שמיני ב־11.12. כל מה שצריך לחנוכה עם ילדים: סביבון וירטואלי, חידון חנוכה, דפי צביעה ודפי עבודה להדפסה, ורעיונות מה עושים בחופשת חנוכה. תאריכי חנוכה 2026 וספירה לאחור." path="/holidays/hanukkah" structuredData={faqSchema(FAQ)} />
      <div className="mb-8 rounded-3xl border-2 border-slate-800 bg-gradient-to-b from-blue-700 to-indigo-900 p-6 text-center text-white sketch-shadow">
        <p className="text-6xl mb-2" aria-hidden="true">🕎</p>
        <h1 className="text-4xl sm:text-5xl mb-3 text-white">חנוכה {HANUKKAH.year} לילדים</h1>
        <Countdown />
        <p className="mt-2 text-blue-100">{HANUKKAH.datesText}</p>
      </div>

      <nav aria-label="להדפסה עכשיו" className="mb-8 grid gap-3 sm:grid-cols-3">
        {[['🎨', 'דפי צביעה לחנוכה', 'חנוכייה, סביבון, סופגניות', '/holidays/hanukkah/coloring', 'bg-pink-100'], ['📒', 'חוברת לפי כיתה', 'PDF עם תשובות, מגן עד חטיבה', '/holidays/hanukkah/grade', 'bg-yellow-100'], ['✏️', 'דפי עבודה לחנוכה', 'ספירה, חשבון וכתיבה', '/holidays/hanukkah/worksheets', 'bg-blue-100']].map(([emoji, label, sub, to, bg]) => <Link key={to} to={to} className={`flex min-h-[72px] items-center gap-3 rounded-2xl border-2 border-slate-800 ${bg} p-4 sketch-shadow transition-transform hover:-translate-y-0.5`}>
          <span className="text-4xl" aria-hidden="true">{emoji}</span>
          <span className="leading-tight"><b className="block text-xl">🖨️ {label}</b><span className="text-sm text-[var(--muted-foreground)]">{sub}</span></span>
        </Link>)}
      </nav>

      <HanukkahZone />

      <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {HANUKKAH_PAGES.slice(1).map((p, i) => <Link key={p.to} to={p.to} className={`wobbly flex flex-col border-2 border-[var(--border)] ${COLORS[i % COLORS.length]} p-5 sketch-shadow transition-transform hover:-translate-y-1`}>
          <span className="text-4xl mb-1" aria-hidden="true">{p.emoji}</span>
          <h2 className="text-2xl font-bold">{p.label}</h2>
          <p className="flex-1 text-[var(--muted-foreground)]">{BLURB[p.to]}</p>
          <span className="mt-2 font-bold underline decoration-dashed">כניסה ←</span>
        </Link>)}
        <Link to="/ideas/hanukkah-party" className="wobbly flex flex-col border-2 border-[var(--border)] bg-purple-100 p-5 sketch-shadow transition-transform hover:-translate-y-1">
          <span className="text-4xl mb-1" aria-hidden="true">🎉</span>
          <h2 className="text-2xl font-bold">מסיבת חנוכה</h2>
          <p className="flex-1 text-[var(--muted-foreground)]">איך מארגנים מסיבת חנוכה לילדים — משחקים, אוכל ותוכנית</p>
          <span className="mt-2 font-bold underline decoration-dashed">כניסה ←</span>
        </Link>
        <Link to="/printables/class-photo/hanukkah" className="wobbly flex flex-col border-2 border-[var(--border)] bg-sky-100 p-5 sketch-shadow transition-transform hover:-translate-y-1">
          <span className="text-4xl mb-1" aria-hidden="true">📸</span>
          <h2 className="text-2xl font-bold">תמונת מחזור לחנוכה</h2>
          <p className="flex-1 text-[var(--muted-foreground)]">כל ילדי הגן בדף אחד, עם חנוכייה, סביבונים וסופגניות — תמונה ושם לכל ילד</p>
          <span className="mt-2 font-bold underline decoration-dashed">כניסה ←</span>
        </Link>
        <Link to="/holidays/blessings/hanukkah" className="wobbly flex flex-col border-2 border-[var(--border)] bg-yellow-100 p-5 sketch-shadow transition-transform hover:-translate-y-1">
          <span className="text-4xl mb-1" aria-hidden="true">📜</span>
          <h2 className="text-2xl font-bold">ברכות וקריאות לחנוכה</h2>
          <p className="flex-1 text-[var(--muted-foreground)]">ברכות ההדלקה, על הניסים, הלל ומה קוראים בתורה בכל יום</p>
          <span className="mt-2 font-bold underline decoration-dashed">כניסה ←</span>
        </Link>
        <div className="wobbly flex flex-col border-2 border-[var(--border)] bg-blue-100 p-5 sketch-shadow">
          <span className="text-4xl mb-1" aria-hidden="true">🎨</span>
          <h2 className="text-2xl font-bold">צביעה לפי מספרים לחנוכה</h2>
          <p className="flex-1 text-[var(--muted-foreground)]">
            <span className="block">דפים להדפסה עם פתרון, גם בגרסת תרגילי חשבון:</span>
            {[['dreidel', 'סביבון'], ['hanukkiah', 'חנוכייה'], ['sufganiyah', 'סופגנייה'], ['oil-jug', 'כד שמן']].map(([slug, name], i) => <span key={slug}>{i > 0 && ' · '}<Link to={`/printables/color-by-number/${slug}`} className="font-bold underline">{name}</Link></span>)}
          </p>
          <Link to="/printables/color-by-number?theme=holidays" className="mt-2 font-bold underline decoration-dashed">לכל דפי החגים ←</Link>
        </div>
      </div>

      <HanukkahGradeChooser />
      <HanukkahPlan />
      <HanukkahOrganize className="mb-10" />
      <HolidayCalendarReminder />
      <Link to="/holidays/countdown" className="mb-10 flex items-center gap-3 rounded-2xl border-2 border-[var(--border)] bg-white p-4 font-bold hover:bg-[var(--muted)]"><span className="text-3xl" aria-hidden="true">⏳</span><span className="flex-1">ספירה לאחור לחג — תמונה לסטטוס בוואטסאפ, מתעדכנת כל יום</span><span className="underline decoration-dashed">לתמונה ←</span></Link>

      <section className="mb-10 rounded-3xl border-2 border-dashed border-[var(--border)] bg-[var(--postit)] p-5">
        <h2 className="text-2xl font-bold mb-3">🕯️ איך מדליקים נרות חנוכה?</h2>
        <ol className="list-decimal space-y-2 pr-6">
          <li>מעמידים את החנוכייה ליד החלון או ליד הפתח — כדי שיראו אותה מבחוץ.</li>
          <li>מניחים את הנרות מימין לשמאל: בערב הראשון נר אחד בצד ימין, ובכל ערב מוסיפים נר אחד משמאל.</li>
          <li>מדליקים את השמש, מברכים, ומדליקים בעזרתו — מתחילים מהנר החדש (השמאלי ביותר).</li>
          <li>שרים "מעוז צור", ונהנים מהאור. הנרות צריכים לדלוק לפחות חצי שעה.</li>
        </ol>
        <p className="mt-3 text-sm text-[var(--muted-foreground)]">חשוב: לא משאירים נרות דולקים בלי השגחה של מבוגר, ומרחיקים אותם מווילונות.</p>
      </section>

      <BuyingGuideLink id="hanukkah" />
      <SeoBody
        paragraphs={[
          'חנוכה הוא חג האורים: שמונה ימים שבהם מדליקים נרות, אוכלים סופגניות ולביבות ומשחקים בסביבון — לזכר ניצחון המכבים ונס פך השמן שדלק שמונה ימים בבית המקדש.',
          'באזור החנוכה של עוגה בוגה ריכזנו את כל מה שצריך לחג עם ילדים: משחקים על המסך, דפים להדפסה לגן ולבית הספר, ורעיונות לימי החופשה. הכול בחינם ובלי הרשמה.',
        ]}
        faq={FAQ}
        related={[{ label: 'כל החגים', href: '/holidays' }, { label: 'משחקים לגן', href: '/games/kindergarten' }, { label: 'חדרי בריחה להדפסה', href: '/tools/escape-rooms' }]}
      />
    </HanukkahShell>
  )
}
