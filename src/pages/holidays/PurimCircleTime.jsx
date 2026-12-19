import { useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import PrintPreview from '../../components/ui/PrintPreview'
import HolidayShell from '../../components/holidays/HolidayShell'
import LearnArt from '../../components/purim/LearnArt'
import { PlanSheet, PlanCard } from './HanukkahCircleTime'
import { PURIM_H } from '../../holidays/purim'
import { PURIM_PLANS } from '../../data/purimCircleTime'

// /holidays/purim/circle-time: ready 20-minute Purim circle-time plans for kindergarten, on the same
// plan card and one-page A4 sheet as the Hanukkah and Tu BiShvat plans.
const PATH = '/holidays/purim/circle-time'
const OF = 'לפורים'

const FAQ = [
  { q: 'מה עושים במפגש פורים בגן?', a: 'מפגש טוב לפורים מתחיל ממשהו שאפשר לראות ולשמוע: מגילה, רעשן, מסכה או סל של משלוח מנות. כאן יש שישה מערכים של 20 דקות: סיפור המגילה בבובות, מכינים רעשן, מי מסתתר מאחורי המסכה, ונהפוך הוא, משלוח מנות ואוזני המן ומשולשים.' },
  { q: 'איך בונים שבוע פורים בגן?', a: 'אפשר להעביר מערך אחד בכל יום: ביום ראשון סיפור המגילה, ביום שני מכינים רעשנים, ביום שלישי מסכות ותחפושות, ביום רביעי ונהפוך הוא, ביום חמישי משלוח מנות או אוזני המן, ובמסיבה עצמה מקריאים סיפור מעמוד הסיפורים ומשתמשים ברעשנים שהכנתם.' },
  { q: 'איך מתאימים את המערך לגן תלת־גילי?', a: 'בכל מערך כתוב מה עושים עם הקטנים (3–4) ומה עם הגדולים (5–6): הקטנים מזהים, מרעישים, ממיינים ומקשטים, והגדולים מספרים, מסדרים לפי הסדר, משווים ומסבירים. כך כל הגן עובד על אותו נושא ברמה שמתאימה לו.' },
  { q: 'מה עם ילדים שמפחדים ממסכות או מרעש?', a: 'זה נפוץ מאוד בגיל הגן. לא מכריחים ילד לשים מסכה או להרעיש: מותר להחזיק את המסכה ביד, לכסות אוזניים או להכין רעשן שקט עם מעט אורז. במערך "מי מסתתר מאחורי המסכה" יש שיחה על פחד, וגם הסיפור "הרעשן השקט של נועה" עוסק בזה.' },
  { q: 'מה עם טעימות ובטיחות?', a: 'לפני כל טעימה בודקים אלרגיות עם הצוות ועם ההורים, כולל גלוטן, אגוזים ופרג באוזני המן. אורז, עדשים ופסטה קטנה ברעשנים הם סכנת חנק לקטנים, ולכן עובדים ליד שולחן ומבוגר סוגר כל פקק בסלוטייפ.' },
]

export default function PurimCircleTime() {
  const [print, setPrint] = useState(null)
  const plan = PURIM_PLANS.find(p => p.id === print)
  const chip = 'rounded-full border-2 border-[var(--border)] bg-white px-4 py-2 font-bold'
  return <HolidayShell h={PURIM_H} crumb="מפגש פורים בגן">
    <SEO title="מערך מפגש לפורים בגן — 6 מערכי מעגל מוכנים ל־20 דקות להדפסה" description="מערכי מפגש מוכנים לפורים בגן: סיפור המגילה בבובות, מכינים רעשן, מי מסתתר מאחורי המסכה, ונהפוך הוא, משלוח מנות ואוזני המן. לכל מערך מטרה, חומרים, פתיחה, שאלה מרכזית, שלבים עם זמנים, התאמה לגן תלת־גילי ופינה לסטודנטית. הדפסה בדף אחד. בחינם." path={PATH} structuredData={faqSchema(FAQ)} />
    <LearnArt kind="megillah" />
    <h1 className="mb-2 text-center text-4xl sm:text-5xl">⭕ מפגש פורים בגן</h1>
    <p className="mx-auto mb-5 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">{PURIM_PLANS.length} מערכי מעגל מוכנים לשבוע של פורים, כל אחד 20 דקות. לכל מערך מטרה, חומרים, פתיחה, שאלה מרכזית, פעילות בשלבים, סיום, התאמה לגן תלת־גילי ופסקה לסטודנטית בתצפית. מדפיסים מערך בדף אחד.</p>
    <nav aria-label="קפיצה למערך" className="mb-8 flex flex-wrap justify-center gap-2">
      {PURIM_PLANS.map(p => <a key={p.id} href={`#p-${p.id}`} className={chip}>{p.emoji} {p.title}</a>)}
    </nav>

    {PURIM_PLANS.map(p => <PlanCard key={p.id} p={p} onPrint={setPrint} />)}

    <section className="mb-8 rounded-3xl border-2 border-dashed border-[var(--border)] bg-[var(--postit)] p-5">
      <h2 className="mb-3 text-2xl font-bold">🗓️ שבוע פורים בגן — הצעה</h2>
      <ol className="list-decimal space-y-2 pr-6 text-lg">
        <li><b>יום ראשון:</b> סיפור המגילה בבובות — מכירים את הדמויות.</li>
        <li><b>יום שני:</b> מכינים רעשן — ומתרגלים רעש ושקט.</li>
        <li><b>יום שלישי:</b> מי מסתתר מאחורי המסכה — מקשטים מסכות ומדברים על פחד.</li>
        <li><b>יום רביעי:</b> ונהפוך הוא — יום הפוך ומשחק הפכים.</li>
        <li><b>יום חמישי:</b> משלוח מנות או אוזני המן — ובמסיבה מקריאים סיפור ומרעישים ברעשנים שהכנו.</li>
      </ol>
    </section>

    {plan && <PrintPreview title={`מערך מפגש: ${plan.title}`} onClose={() => setPrint(null)}>
      <PlanSheet p={plan} of={OF} path={PATH} />
    </PrintPreview>}

    <p className="mt-8 text-center text-lg">עוד לגן: <Link className="font-bold underline" to="/holidays/purim/kindergarten-stories">סיפורים לפורים לגן</Link> · <Link className="font-bold underline" to="/holidays/purim/greetings">ברכות ופתקים למשלוח מנות</Link> · <Link className="font-bold underline" to="/holidays/purim/what-to-do">פעילויות לפורים</Link> · <Link className="font-bold underline" to="/booklets/purim-gan">חוברת פורים לגן</Link></p>
    <div className="mt-10"><SeoBody paragraphs={[
      'מערך מפגש לפורים הוא מה שגננות, סייעות וסטודנטיות להוראה מחפשות בשבועות שלפני החג: משהו מוכן, קצר ומעשי, שאפשר לקחת למעגל מחר בבוקר. כאן יש שישה מערכים של 20 דקות, כל אחד סביב נושא אחר של החג: סיפור המגילה, הרעשן, המסכה והתחפושת, "ונהפוך הוא", משלוח מנות ואוזני המן.',
      'כל מערך בנוי באותה צורה: מטרה, חומרים, פתיחה, שאלה מרכזית, שלבים עם דקות, סיום, התאמה לגן תלת־גילי וטיפ לסטודנטית בתצפית. הרעשנים שמכינים במערך השני משמשים אחר כך בקריאת המגילה ובמסיבה, ושקיות משלוח המנות יוצאות מהגן לשכנים, לשומר או לצוות המטבח.',
    ]} faq={FAQ} related={[{ label: 'סיפורים לפורים לגן', href: '/holidays/purim/kindergarten-stories' }, { label: 'לומדים על פורים', href: '/holidays/purim/learn' }, { label: 'רעיונות לתחפושות', href: '/holidays/purim/costumes' }, { label: 'מפגש ט״ו בשבט בגן', href: '/holidays/tu-bishvat/circle-time' }]} /></div>
  </HolidayShell>
}
