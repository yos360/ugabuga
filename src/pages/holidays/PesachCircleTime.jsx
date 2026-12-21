import { useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import PrintPreview from '../../components/ui/PrintPreview'
import HolidayShell from '../../components/holidays/HolidayShell'
import LearnArt from '../../components/pesach/LearnArt'
import { PlanSheet, PlanCard } from './HanukkahCircleTime'
import { PESACH_H } from '../../holidays/pesach'
import { PESACH_PLANS } from '../../data/pesachCircleTime'

// /holidays/pesach/circle-time: ready 20-minute Pesach circle-time plans for kindergarten, on the same
// plan card and one-page A4 sheet as the Hanukkah, Tu BiShvat and Purim plans.
const PATH = '/holidays/pesach/circle-time'

const FAQ = [
  { q: 'מה עושים במפגש פסח בגן?', a: 'בוחרים רעיון אחד מהחג ומתחילים ממשהו שאפשר לראות או לגעת בו: תרמיל, תיבה, קערת סדר או מצה. כאן יש שישה מערכים של 20 דקות: יוצאים ממצרים, משה בתיבה, קערת הסדר, מה נשתנה, למה המצה שטוחה ומחפשים את האפיקומן.' },
  { q: 'איך מספרים לילדי גן על יציאת מצרים?', a: 'מספרים בקצרה ובמשפטים פשוטים: בני ישראל היו עבדים, משה ביקש מפרעה לשחרר אותם, פרעה סירב שוב ושוב, ובסוף הם יצאו לחופשי. את המכות הקשות אפשר לדלג, ולהתמקד בצפרדעים, בים שנפתח ובשמחה שביציאה.' },
  { q: 'מתי מתחילים ללמד על פסח בגן?', a: 'בדרך כלל כשבועיים או שלושה לפני החג, אחרי פורים. ליל הסדר ב־2027 חל ביום רביעי בערב, 21 באפריל, וחופשת הגנים מתחילה לפניו, ולכן כדאי לתכנן את המערכים לתחילת אפריל. את מערך המצה עושים לפני שהגן מתנקה מחמץ.' },
  { q: 'איך מתאימים את המערך לגן תלת־גילי?', a: 'בכל מערך כתוב מה עושים עם הקטנים (3–4) ומה עם הגדולים (5–6). הקטנים מזהים, מעבירים, טועמים ומצטרפים לשיר, והגדולים מספרים לפי הסדר, מנחשים, מסבירים ומנסחים שאלות.' },
  { q: 'על מה צריך להקפיד בבטיחות?', a: 'בודקים אלרגיות לפני כל טעימה, בעיקר לאגוזים בחרוסת, לביצה ולגלוטן. לא משאירים ילדים בלי מבוגר ליד קערת מים, גם כשהמים רדודים, ומרוקנים אותה מיד בסוף. בחיפוש האפיקומן קובעים מראש איפה מותר לחפש, בלי לטפס.' },
]

export default function PesachCircleTime() {
  const [print, setPrint] = useState(null)
  const plan = PESACH_PLANS.find(p => p.id === print)
  const chip = 'rounded-full border-2 border-[var(--border)] bg-white px-4 py-2 font-bold'
  return <HolidayShell h={PESACH_H} crumb="מפגש פסח בגן">
    <SEO title="מערך מפגש לפסח בגן — 6 מערכי מעגל מוכנים ל־20 דקות להדפסה" description="מערכי מפגש מוכנים לפסח בגן: יוצאים ממצרים, משה בתיבה, קערת הסדר, מה נשתנה, למה המצה שטוחה ומחפשים את האפיקומן. לכל מערך מטרה, חומרים, פתיחה, שאלה מרכזית, שלבים עם זמנים, התאמה לגן תלת־גילי ופינה לסטודנטית. בחינם." path={PATH} structuredData={faqSchema(FAQ)} />
    <LearnArt kind="sea" />
    <h1 className="mb-2 text-center text-4xl sm:text-5xl">⭕ מפגש פסח בגן</h1>
    <p className="mx-auto mb-5 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">{PESACH_PLANS.length} מערכי מעגל מוכנים לימים שלפני פסח, כל אחד 20 דקות. לכל מערך מטרה, חומרים, פתיחה, שאלה מרכזית, פעילות בשלבים, סיום, התאמה לגן תלת־גילי ופסקה לסטודנטית בתצפית. מדפיסים מערך בדף אחד.</p>
    <nav aria-label="קפיצה למערך" className="mb-8 flex flex-wrap justify-center gap-2">
      {PESACH_PLANS.map(p => <a key={p.id} href={`#p-${p.id}`} className={chip}>{p.emoji} {p.title}</a>)}
    </nav>

    {PESACH_PLANS.map(p => <PlanCard key={p.id} p={p} onPrint={setPrint} />)}

    <section className="mb-8 rounded-3xl border-2 border-dashed border-[var(--border)] bg-[var(--postit)] p-5">
      <h2 className="mb-3 text-2xl font-bold">🗓️ שבועיים לפני פסח בגן — הצעה</h2>
      <ol className="list-decimal space-y-2 pr-6 text-lg">
        <li><b>תחילת השבוע הראשון:</b> משה בתיבה — הסיפור מתחיל בתינוק ביאור.</li>
        <li><b>אמצע השבוע הראשון:</b> יוצאים ממצרים — בונים, יוצאים ועוברים בים.</li>
        <li><b>סוף השבוע הראשון:</b> למה המצה שטוחה — לפני שהגן מתנקה מחמץ.</li>
        <li><b>תחילת השבוע השני:</b> קערת הסדר — מחברים כל מאכל לסיפור.</li>
        <li><b>אמצע השבוע השני:</b> מה נשתנה — שרים ושואלים.</li>
        <li><b>יום הסדר של הגן:</b> מחפשים את האפיקומן — ומקריאים סיפור.</li>
      </ol>
    </section>

    {plan && <PrintPreview title={`מערך מפגש: ${plan.title}`} onClose={() => setPrint(null)}>
      <PlanSheet p={plan} of="לפסח" path={PATH} />
    </PrintPreview>}

    <p className="mt-8 text-center text-lg">עוד לגן: <Link className="font-bold underline" to="/holidays/pesach/kindergarten-stories">סיפורים לפסח לגן</Link> · <Link className="font-bold underline" to="/booklets/pesach-gan">חוברת פסח לגן</Link> · <Link className="font-bold underline" to="/holidays/pesach/afikoman">כרטיסי רמזים לאפיקומן</Link> · <Link className="font-bold underline" to="/holidays/pesach/greetings">ברכות לפסח</Link></p>
    <div className="mt-10"><SeoBody paragraphs={[
      'מערך מפגש לפסח הוא מה שגננות, סייעות וסטודנטיות להוראה מחפשות בשבועות שבין פורים לחופשת פסח. יש הרבה מה לספר ומעט זמן, ולכן כל אחד מששת המערכים כאן לוקח רעיון אחד בלבד מהחג ובונה סביבו מעגל של 20 דקות: תנועה, ניסוי, טעימה, שיר או משחק.',
      'שניים מהמערכים הם גם ניסוי קטן במדע: במערך "משה בתיבה" בודקים מה צף ומה שוקע ובונים תיבה מנייר כסף, ובמערך "למה המצה שטוחה" רואים בצנצנת מה שמרים עושים. את שאר הסיפור, משה, עשר המכות וההגדה, אפשר לקרוא בהרחבה בדף "לומדים על פסח".',
    ]} faq={FAQ} related={[{ label: 'סיפורים לפסח לגן', href: '/holidays/pesach/kindergarten-stories' }, { label: 'לומדים על פסח', href: '/holidays/pesach/learn' }, { label: 'ליל הסדר לילדים', href: '/holidays/pesach/seder' }, { label: 'מפגש פורים בגן', href: '/holidays/purim/circle-time' }]} /></div>
  </HolidayShell>
}
