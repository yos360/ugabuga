import { useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import PrintPreview from '../../components/ui/PrintPreview'
import { PlanCard, PlanSheet } from '../holidays/HanukkahCircleTime'
import { WINTER_PLANS } from '../../data/winterCircleTime'

// /gan/winter-circle-time: six ready 20-minute winter circle-time plans, same cards and A4 sheet as Hanukkah.
const PATH = '/gan/winter-circle-time'

const FAQ = [
  { q: 'אילו מערכי חורף יש כאן?', a: 'שישה מערכי מפגש של 20 דקות: סימני החורף, בעלי חיים בחורף, המסע של טיפת הגשם, מה לובשים לפי מזג האוויר, ניסוי אדים על מראה קרה, ושיר ותנועה עם צלילי גשם. אפשר להעביר אחד בשבוע לאורך טבת ושבט.' },
  { q: 'לאיזה גיל מתאימים המערכים?', a: 'המערכים כתובים לגילי 4–6, ובכל אחד יש פסקת התאמה לגן תלת־גילי: מה עושים הקטנים (3–4) ומה עושים הגדולים (5–6) באותה פעילות.' },
  { q: 'הניסוי עם האדים בטוח לגן?', a: 'כן. משתמשים רק בנשימה של הילדים ובמראות פלסטיק או פרספקס שהיו במקרר, בלי מים חמים, בלי קומקום ובלי זכוכית שבירה.' },
  { q: 'מה עושים כשאי אפשר לצאת לחצר בגשם?', a: 'מערך "סימני החורף" עובד גם מהחלון, ומערך "שיר ותנועה" נבנה בדיוק ליום שבו כולם בפנים. אפשר לצרף את משחקי החורף ואת דפי הצביעה לחורף מהעמודים המקושרים.' },
  { q: 'אפשר להדפיס את המערך?', a: 'כן. בכל מערך יש כפתור הדפסה, והמערך כולו נכנס לדף A4 אחד, עם מקום להערות אחרי המפגש.' },
]

export default function WinterCircleTime() {
  const [print, setPrint] = useState(null)
  const plan = WINTER_PLANS.find(p => p.id === print)
  const chip = 'rounded-full border-2 border-[var(--border)] bg-white px-4 py-2 font-bold'
  return <div className="mx-auto max-w-5xl px-4 py-8" dir="rtl">
    <SEO title="מערכי מפגש לחורף בגן — 6 מערכי מעגל מוכנים ל־20 דקות להדפסה" description="מערך חורף לגן מוכן: סימני החורף, בעלי חיים בחורף, המסע של טיפת הגשם, בגדים לפי מזג האוויר, ניסוי אדים ושיר ותנועה. לכל מערך מטרה, חומרים, פתיחה, שאלה מרכזית, שלבים עם זמנים, התאמה לגן תלת־גילי ופינה לסטודנטית. בחינם." path={PATH} structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'לגננת', href: '/gan' }, { label: 'מערכי מפגש לחורף' }]} />
    <h1 className="mb-2 text-center text-4xl sm:text-5xl">❄️ מערכי מפגש לחורף בגן</h1>
    <p className="mx-auto mb-5 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">{WINTER_PLANS.length} מערכי מעגל מוכנים לחורף, כל אחד 20 דקות. לכל מערך מטרה, חומרים, פתיחה, שאלה מרכזית, פעילות בשלבים, סיום, התאמה לגן תלת־גילי ופסקה לסטודנטית בתצפית. מדפיסים מערך בדף אחד.</p>
    <nav aria-label="קפיצה למערך" className="mb-8 flex flex-wrap justify-center gap-2">
      {WINTER_PLANS.map(p => <a key={p.id} href={`#p-${p.id}`} className={chip}>{p.emoji} {p.title}</a>)}
    </nav>

    {WINTER_PLANS.map(p => <PlanCard key={p.id} p={p} onPrint={setPrint} />)}

    {plan && <PrintPreview title={`מערך מפגש: ${plan.title}`} onClose={() => setPrint(null)}>
      <PlanSheet p={plan} of="לחורף" path={PATH} />
    </PrintPreview>}

    <p className="mt-8 text-center text-lg">עוד לחורף: <Link className="font-bold underline" to="/gan/winter-songs-toddlers">שירי חורף לפעוטות</Link> · <Link className="font-bold underline" to="/winter">משחקי חורף</Link> · <Link className="font-bold underline" to="/printables/winter">דפי צביעה לחורף</Link> · <Link className="font-bold underline" to="/printables/winter-fruits-vegetables">פירות וירקות של החורף</Link> · <Link className="font-bold underline" to="/learn/reading/rainy-day-puddles">שלוליות של יום גשום</Link></p>
    <div className="mt-10"><SeoBody paragraphs={[
      'מערך חורף לגן הוא אחד הדברים שגננות וסטודנטיות מחפשות בטבת ובשבט, כשהגשם מתחיל והנושא בגן עובר לעונה. כאן יש שישה מערכים של 20 דקות, כל אחד סביב היבט אחר של החורף: הסימנים שרואים בחוץ, בעלי החיים, הגשם, הבגדים, ניסוי קטן ותנועה עם צלילים.',
      'כל מערך בנוי בצורה קבועה: מטרה, חומרים, פתיחה, שאלה מרכזית, שלבים עם דקות, סיום, התאמה לגן תלת־גילי וטיפ לסטודנטית בתצפית. אפשר להעביר מערך אחד בשבוע, או לבנות מהם שבוע חורף שלם בגן.',
    ]} faq={FAQ} related={[{ label: 'לגננת', href: '/gan' }, { label: 'פעילויות לגן', href: '/gan/activities' }, { label: 'משחקי חורף', href: '/winter' }, { label: 'מערכי מפגש לחנוכה', href: '/holidays/hanukkah/circle-time' }]} /></div>
  </div>
}
