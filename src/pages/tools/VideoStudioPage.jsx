// /tools/video-maker — סטודיו וידאו (owner 22.12.2026): ready templates and a full video editor in the browser.
// The editor is the same engine as thinkabara.com/tools/video-maker (src/tools/videostudio), with Hebrew texts and templates.
import { lazy, Suspense, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import FreePaid from '../../components/ui/FreePaid'
import '../../studio/studio-fonts.css'
import '../../tools/videostudio/studio.css'
import '../../tools/videostudio/he-fonts.css'

const VideoStudio = lazy(() => import('../../tools/videostudio/VideoStudio'))
const FAQ = [
  ['העורך באמת בחינם?', 'כן. כל התבניות, העריכה, המוזיקה והגרפיקות בחינם, ואפשר להוריד כמה סרטונים שרוצים באיכות 720p עם סימן מים. מי שרוצה סרטון נקי באיכות מלאה משלם 9.99 ₪ פעם אחת, ומוריד בלי הגבלה במשך 30 יום. אין מנוי.'],
  ['איך חותכים סרטון?', 'מעלים את הסרטון ולוחצים עליו בפס למטה. גוררים את שני הקצוות כדי לקצר. כדי להוציא קטע מהאמצע, לוחצים ״חיתוך״ לפניו ואחריו, ומוחקים את החלק המיותר.'],
  ['הסרטונים שלי עולים לאינטרנט?', 'לא. העריכה נעשית בדפדפן שלכם. הסרטונים והתמונות נשארים במכשיר, וגם הקובץ המוכן נוצר אצלכם.'],
  ['אפשר להוסיף כתוביות בעברית?', 'כן. כותבים משפט בכל שורה, והכתוביות נפרסות לאורך הסרטון, עם צביעה של מילה אחר מילה. אפשר לשנות את הזמן של כל כתובית.'],
  ['זה עובד בטלפון?', 'כן, בכרום ובדפדפנים חדשים. סרטונים קצרים, עד חמש דקות, הם הכי נוחים. במחשב העבודה מהירה יותר.'],
  ['מותר להשתמש במוזיקה בסרטון לעסק?', 'כן. השירים הם מוזיקה מקורית שלנו, והגרפיקות צוירו אצלנו. האייקונים מגיעים מאוסף Lucide הפתוח, שמותר גם לשימוש עסקי.'],
]
export default function VideoStudioPage() {
  const [on, setOn] = useState(false)
  useEffect(() => setOn(true), [])
  return <div dir="rtl" className="px-4 py-6">
    <SEO title="עורך סרטונים בעברית בחינם — תבניות, חיתוך, כתוביות ומוזיקה" description="סטודיו וידאו בדפדפן: יותר מ־60 תבניות מוכנות, חיתוך וחיבור סרטונים, כתוביות בעברית, אייקונים ומוזיקה. בחינם ובלי הרשמה." path="/tools/video-maker"
      structuredData={{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }} />
    <div className="mx-auto max-w-6xl">
      <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'כלים', href: '/tools' }, { label: 'סטודיו וידאו' }]} />
      <h1 className="text-4xl font-black">🎞️ סטודיו וידאו: עורכים סרטונים בעברית</h1>
      <p className="mt-2 mb-4 text-lg">בוחרים תבנית מוכנה או מעלים סרטונים שלכם. חותכים, מחברים, מוסיפים כיתוב, אייקונים ומוזיקה, ומורידים סרטון לוואטסאפ, לרילס או לטיקטוק.</p>
    </div>
    <div className="mx-auto max-w-[1560px]">
      {on ? <Suspense fallback={<p className="grid min-h-[60vh] place-items-center rounded-3xl bg-slate-100 text-xl font-bold">טוענים את הסטודיו…</p>}><VideoStudio /></Suspense> : <p className="grid min-h-[60vh] place-items-center rounded-3xl bg-slate-100 text-xl font-bold">טוענים את הסטודיו…</p>}
    </div>
    <div className="mx-auto max-w-3xl text-lg">
      <FreePaid id="videostudio" className="my-6" />
      <h2 className="mt-8 text-2xl font-black">איך מכינים סרטון בארבעה צעדים</h2>
      <ol className="mt-2 list-decimal space-y-2 ps-6">
        <li><b>בוחרים תבנית:</b> עסקים, יום הולדת, חתונה, בר ובת מצווה, חגי ישראל, בית ספר, מתכונים ועוד. או מתחילים מהקבצים שלכם.</li>
        <li><b>משנים הכול:</b> לוחצים על טקסט כדי לכתוב, על תמונה כדי להחליף, וגוררים כל דבר למקום אחר.</li>
        <li><b>חותכים ומחברים:</b> מקצרים מהקצוות, מוציאים קטע מהאמצע, ומורידים קטעים שקטים בלחיצה.</li>
        <li><b>מוסיפים מוזיקה או הקלטה</b> ולוחצים ״שמירת הסרטון״. מקבלים קובץ MP4 שמתנגן בכל טלפון.</li>
      </ol>
      <h2 className="mt-8 text-2xl font-black">רעיונות לסרטון</h2>
      <p className="mt-2">ברכה ליום הולדת, הזמנה לבר מצווה, תודה למורה, מבצע בחנות, מתכון, סיכום טיול או תזכורת לשיעורי בית. לסרטון מהיר מתמונות בלבד יש גם <Link to="/tools/photo-video" className="font-bold underline">סרטון מתמונות לפי הקצב</Link>, ולהדפסה יש <Link to="/tools/collage" className="font-bold underline">קולאז׳ תמונות</Link>.</p>
      <h2 className="mt-8 text-2xl font-black">שאלות נפוצות</h2>
      {FAQ.map(([q, a]) => <details key={q} className="mt-2 rounded-2xl border-2 border-slate-200 bg-white p-3"><summary className="cursor-pointer font-bold">{q}</summary><p className="mt-2">{a}</p></details>)}
    </div>
  </div>
}
