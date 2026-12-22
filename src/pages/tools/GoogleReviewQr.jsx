// /tools/google-review-qr — שלט עם קוד QR להמלצות בגוגל (owner, 22.12.2026). The maker: src/tools/reviewqr. No Google logo is used.
import { lazy, Suspense, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import Breadcrumbs from '../../components/ui/Breadcrumbs'

const ReviewQr = lazy(() => import('../../tools/reviewqr/ReviewQr'))
const T = {
  title: 'שלט להמלצות בגוגל', link: 'קישור ההמלצות שלכם בגוגל', badLink: 'זה לא נראה כמו קישור. העתיקו אותו שוב מהפרופיל העסקי.', notGoogle: 'הקישור הזה לא של גוגל. הקוד יעבוד, אבל בדקו שהוא פותח את דף ההמלצות שלכם.',
  where: 'איפה מוצאים את הקישור?', steps: ['במחשב, נכנסים לחשבון גוגל של העסק ומחפשים בגוגל את שם העסק.', 'בפרופיל העסקי פותחים את הביקורות, ובוחרים באפשרות לקבל עוד ביקורות.', 'מעתיקים את הקישור ומדביקים אותו כאן.'],
  name: 'שם העסק', nameEx: 'מאפיית הפינה', head: 'הכותרת', heads: ['נהניתם? כתבו עלינו בגוגל', 'איך היה?', 'המלצה שלכם עוזרת לנו', 'ספרו עלינו בגוגל'], small: 'שורה קטנה', line: 'מכוונים את מצלמת הטלפון לקוד. לוקח דקה.',
  logo: 'לוגו (נשאר במכשיר שלכם)', noLogo: 'הסרת הלוגו', look: 'עיצוב', looks: { sunny: 'שמש', clean: 'נקי', teal: 'ירוק', night: 'לילה', rose: 'ורוד', sky: 'שמיים' },
  kind: 'מה מדפיסים?', kinds: { sign: 'שלט לקיר', tent: 'שלט לשולחן', cards: '10 כרטיסים', round: '12 מדבקות עגולות' }, print: 'להדפסה', need: 'קודם מדביקים את קישור ההמלצות.', test: 'לפני שמדפיסים הרבה:', testLink: 'פתחו את הקישור ובדקו אותו', sample: 'זו דוגמה. הקוד שלכם יופיע אחרי שתדביקו קישור.',
}
const FAQ = [
  ['זה בחינם?', 'כן. בלי הרשמה, בלי סימן מים ובלי הגבלה. הקישור נמצא בתוך הקוד עצמו, ולכן הקוד לא פג אצלנו.'],
  ['מותר לתת הנחה על המלצה?', 'לא. גוגל מבקשת מבעלי עסקים לא להציע תמורה על ביקורות. בקשו מכל הלקוחות באותה צורה, ולא רק ממי שמרוצה.'],
  ['איפה כדאי לשים את השלט?', 'במקום שבו מחכים ממילא: ליד הקופה, על המראה במספרה או בכניסה לסטודיו. כרטיס עובד הכי טוב כשנותנים אותו ביד.'],
  ['הלוגו או הקישור נשלחים לאתר?', 'לא. השלט נוצר בדפדפן שלכם, והפרטים נשארים במכשיר.'],
]
const Loading = () => <p className="py-24 text-center text-xl font-bold">טוענים…</p>
export default function GoogleReviewQr() {
  const [on, setOn] = useState(false); useEffect(() => setOn(true), [])
  return <div dir="rtl" className="mx-auto max-w-6xl px-4 py-6">
    <SEO title="קוד QR להמלצות בגוגל — שלט לעסק להדפסה בחינם" description="מדביקים את קישור ההמלצות של העסק, בוחרים עיצוב ומדפיסים שלט לקיר, שלט לשולחן, כרטיסים או מדבקות עם קוד QR. בחינם ובלי הרשמה." path="/tools/google-review-qr" structuredData={{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'כלים', href: '/tools' }, { label: 'QR להמלצות בגוגל' }]} />
    <h1 className="text-center text-4xl font-black">⭐ קוד QR להמלצות בגוגל</h1><p className="mx-auto mb-5 mt-2 max-w-3xl text-center text-lg">מדביקים קישור, בוחרים עיצוב ומדפיסים. הלקוחות סורקים ומגיעים ישר לדף ההמלצות שלכם.</p>
    {on ? <Suspense fallback={<Loading />}><ReviewQr t={T} rtl /></Suspense> : <Loading />}
    <div className="mx-auto max-w-3xl text-lg"><h2 className="mt-8 text-2xl font-black">שאלות נפוצות</h2>{FAQ.map(([q, a]) => <details key={q} className="mt-2 rounded-2xl border-2 border-slate-200 bg-white p-3 text-slate-900"><summary className="cursor-pointer font-bold">{q}</summary><p className="mt-2">{a}</p></details>)}
      <p className="mt-6">לעוד כלים: <Link to="/tools/hasaot" className="underline">לוח הסעות להורים</Link>, <Link to="/tools/sign-up" className="underline">רשימת הרשמה</Link>.</p><p className="mt-3 text-base">עוגה בוגה לא קשורה לחברת Google. השם Google הוא סימן מסחרי של Google LLC.</p></div></div>
}
