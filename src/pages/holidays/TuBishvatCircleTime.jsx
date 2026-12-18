import { useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import PrintPreview from '../../components/ui/PrintPreview'
import HolidayShell from '../../components/holidays/HolidayShell'
import LearnArt from '../../components/tubishvat/LearnArt'
import { PlanSheet, PlanCard } from './HanukkahCircleTime'
import { TUBISHVAT_H } from '../../holidays/tubishvat'
import { TUBISHVAT_PLANS } from '../../data/tuBishvatCircleTime'

// /holidays/tu-bishvat/circle-time: ready 20-minute Tu BiShvat circle-time plans for kindergarten, on the same
// plan card and one-page A4 sheet as the Hanukkah plans.
const PATH = '/holidays/tu-bishvat/circle-time'
const OF = 'לט״ו בשבט'

const FAQ = [
  { q: 'מה עושים במפגש ט״ו בשבט בגן?', a: 'מפגש טוב לט״ו בשבט מתחיל ממשהו שאפשר לגעת בו: זרע, ענף, פרי או פרוסת גזע. כאן יש שישה מערכים של 20 דקות: מזרע לעץ, שבעת המינים בחושים, השקדייה מתעוררת, מה העץ נותן לנו, פרי טרי ופרי יבש, והעיגולים בגזע. כל אחד מהם מתאים ליום אחר בשבוע של ט״ו בשבט.' },
  { q: 'איך בונים שבוע ט״ו בשבט בגן?', a: 'אפשר להעביר מערך אחד בכל יום: ביום ראשון שותלים זרעים, ביום שני מכירים את שבעת המינים, ביום שלישי השקדייה, ביום רביעי מה העץ נותן לנו, ביום חמישי פרי טרי ויבש, ובחג עצמו מסיבה עם סיפור מעמוד הסיפורים. את הזרעים ואת התפוחים המיובשים בודקים כל בוקר.' },
  { q: 'איך מתאימים את המערך לגן תלת־גילי?', a: 'בכל מערך כתוב מה עושים עם הקטנים (3–4) ומה עם הגדולים (5–6): הקטנים ממששים, מזהים ומצביעים, והגדולים מתארים, משווים, סופרים ומנבאים. כך כל הגן עובד על אותו נושא ברמה שמתאימה לו.' },
  { q: 'מה עם טעימות ואלרגיות?', a: 'לפני כל טעימה בודקים עם הצוות ועם ההורים אלרגיות. לילדים עד גיל 5 לא מגישים אגוזים ושקדים שלמים, חותכים ענבים לרבעים ופירות יבשים גדולים לחתיכות קטנות, בגלל סכנת חנק. מי שלא רוצה לטעום יכול רק להריח ולמשש.' },
  { q: 'יש טיפים לסטודנטית בתצפית?', a: 'כן. בכל מערך יש פסקה בשביל זה: מה להכין מראש, על מה לשים לב בבטיחות, ואיך להראות למדריכה שהקשבתם לילדים. בדף המודפס יש מקום להערות אחרי המפגש.' },
]

export default function TuBishvatCircleTime() {
  const [print, setPrint] = useState(null)
  const plan = TUBISHVAT_PLANS.find(p => p.id === print)
  const chip = 'rounded-full border-2 border-[var(--border)] bg-white px-4 py-2 font-bold'
  return <HolidayShell h={TUBISHVAT_H} crumb="מפגש ט״ו בשבט בגן">
    <SEO title="מערך מפגש לט״ו בשבט בגן — 6 מערכי מעגל מוכנים ל־20 דקות להדפסה" description="מערכי מפגש מוכנים לט״ו בשבט בגן: מזרע לעץ, שבעת המינים בחושים, השקדייה מתעוררת, מה העץ נותן לנו, פרי טרי ויבש והעיגולים בגזע. לכל מערך מטרה, חומרים, פתיחה, שאלה מרכזית, שלבים עם זמנים, התאמה לגן תלת־גילי ופינה לסטודנטית. הדפסה בדף אחד. בחינם." path={PATH} structuredData={faqSchema(FAQ)} />
    <LearnArt kind="planting" />
    <h1 className="mb-2 text-center text-4xl sm:text-5xl">⭕ מפגש ט״ו בשבט בגן</h1>
    <p className="mx-auto mb-5 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">{TUBISHVAT_PLANS.length} מערכי מעגל מוכנים לשבוע של ט״ו בשבט, כל אחד 20 דקות. לכל מערך מטרה, חומרים, פתיחה, שאלה מרכזית, פעילות בשלבים, סיום, התאמה לגן תלת־גילי ופסקה לסטודנטית בתצפית. מדפיסים מערך בדף אחד.</p>
    <nav aria-label="קפיצה למערך" className="mb-8 flex flex-wrap justify-center gap-2">
      {TUBISHVAT_PLANS.map(p => <a key={p.id} href={`#p-${p.id}`} className={chip}>{p.emoji} {p.title}</a>)}
    </nav>

    {TUBISHVAT_PLANS.map(p => <PlanCard key={p.id} p={p} onPrint={setPrint} />)}

    <section className="mb-8 rounded-3xl border-2 border-dashed border-[var(--border)] bg-[var(--postit)] p-5">
      <h2 className="mb-3 text-2xl font-bold">🗓️ שבוע ט״ו בשבט בגן — הצעה</h2>
      <ol className="list-decimal space-y-2 pr-6 text-lg">
        <li><b>יום ראשון:</b> מזרע לעץ — שותלים שעועית בכוסות, ובודקים כל בוקר.</li>
        <li><b>יום שני:</b> שבעת המינים בחושים — ממששים, מריחים וטועמים.</li>
        <li><b>יום שלישי:</b> השקדייה מתעוררת — ענף פורח ומשחק תנועה.</li>
        <li><b>יום רביעי:</b> מה העץ נותן לנו — יוצאים להשקות את העץ של הגן.</li>
        <li><b>יום חמישי:</b> פרי טרי ופרי יבש, או העיגולים בגזע — ובסוף מסיבה עם סיפור.</li>
      </ol>
    </section>

    {plan && <PrintPreview title={`מערך מפגש: ${plan.title}`} onClose={() => setPrint(null)}>
      <PlanSheet p={plan} of={OF} path={PATH} />
    </PrintPreview>}

    <p className="mt-8 text-center text-lg">עוד לגן: <Link className="font-bold underline" to="/holidays/tu-bishvat/kindergarten-stories">סיפורים לט״ו בשבט לגן</Link> · <Link className="font-bold underline" to="/holidays/tu-bishvat/what-to-do">פעילויות לט״ו בשבט</Link> · <Link className="font-bold underline" to="/holidays/tu-bishvat/crafts">יצירה לט״ו בשבט</Link> · <Link className="font-bold underline" to="/booklets/tu-bishvat-gan">חוברת ט״ו בשבט לגן</Link></p>
    <div className="mt-10"><SeoBody paragraphs={[
      'מערך מפגש לט״ו בשבט הוא מה שגננות, סייעות וסטודנטיות להוראה מחפשות בשבועות שלפני החג: משהו מוכן, קצר ומעשי, שאפשר לקחת למעגל מחר בבוקר. כאן יש שישה מערכים של 20 דקות, כל אחד סביב נושא אחר של החג: זרעים ושתילה, שבעת המינים, השקדייה, העץ כבית ומקור לטובות, פירות יבשים, והטבעות שמספרות את גיל העץ.',
      'כל מערך בנוי באותה צורה: מטרה, חומרים, פתיחה, שאלה מרכזית, שלבים עם דקות, סיום, התאמה לגן תלת־גילי וטיפ לסטודנטית בתצפית. שניים מהמערכים פותחים ניסוי שנמשך כל השבוע, נביטה וייבוש פירות, וכך הילדים חוזרים לנושא בכל בוקר עד החג.',
    ]} faq={FAQ} related={[{ label: 'סיפורים לט״ו בשבט לגן', href: '/holidays/tu-bishvat/kindergarten-stories' }, { label: 'לומדים על ט״ו בשבט', href: '/holidays/tu-bishvat/learn' }, { label: 'שבעת המינים לילדים', href: '/holidays/tu-bishvat/seven-species' }, { label: 'מערכי מפגש לחנוכה', href: '/holidays/hanukkah/circle-time' }]} /></div>
  </HolidayShell>
}
