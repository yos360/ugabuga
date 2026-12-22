// /tools/hasaot — בוגה טרמפ, לוח הסעות (owner, 22.12.2026). The tool: src/tools/tramp. The shared page: /tools/hasaot/week?c=…
import { lazy, Suspense, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import Breadcrumbs from '../../components/ui/Breadcrumbs'

const App = lazy(() => import('../../tools/tramp/CarpoolApp'))
const Q = {
  app: ['ההורים האחרים צריכים להוריד משהו?', 'לא. הם פותחים את הקישור בטלפון, בוחרים את המשפחה שלהם, וזהו. בלי אפליקציה, בלי סיסמה ובלי הרשמה.'],
  free: ['זה עולה כסף?', 'לא. הלוח, הקישור, ההחלפות, ההדפסה והקובץ ליומן בחינם. בלוח אחד יש מקום לעד 12 משפחות.'],
  cant: ['מה עושים כשמישהו לא יכול להסיע?', 'לוחצים על ההסעה ואז על ״אנחנו לא יכולים״. היא נצבעת באדום אצל כולם, ומופיעה הודעה מוכנה לקבוצת הוואטסאפ. המשפחה הראשונה שלוחצת ״אנחנו ניקח״ מקבלת אותה.'],
  fair: ['איך מחלקים את התורות?', 'כל הסעה הולכת למשפחה שהסיעה הכי מעט עד עכשיו ופנויה באותו יום. בלוח יש פס לכל משפחה, כך שרואים שהחלוקה הוגנת.'],
  safe: ['אילו פרטים נשמרים?', 'שמות פרטיים, מספר המקומות ברכב והלוח עצמו. אי אפשר לכתוב כתובת או טלפון, הדף לא מופיע בגוגל, והלוח נמחק לבד אחרי שהוא מסתיים.'],
  off: ['ומה עם חגים וחופשות?', 'פותחים את ״ימי חופש והערה״ ומוסיפים את התאריכים. הימים האלה יוצאים מהלוח, ואף אחד לא מפסיד תור.'],
  same: ['אפשר שהורה אחד ייקח ואחר יחזיר?', 'כן. בחוגים ברירת המחדל היא אותה משפחה הלוך וחזור, ואפשר לבטל את הסימון. אפשר גם לחסום רק הלוך או רק חזור למשפחה מסוימת.'],
}
const PAGES = {
  main: { path: '/tools/hasaot', type: 'school', crumb: 'בוגה טרמפ', h1: '🚗 בוגה טרמפ: לוח הסעות להורים', title: 'לוח הסעות להורים — תורנות הוגנת בקישור אחד, בחינם', desc: 'יוצרים לוח הסעות לבית הספר, לחוג או לאימון: חלוקה הוגנת בין המשפחות, קישור אחד לכולם, החלפות, הדפסה ויומן. בחינם ובלי אפליקציה.', lead: 'מוסיפים את המשפחות ואת הימים, והלוח מחלק את ההסעות בצורה הוגנת. שולחים קישור אחד, וכולם יודעים מי מסיע היום.', q: ['app', 'free', 'cant', 'fair', 'safe', 'off'],
    body: [['כשילד מתעורר עם חום בשבע בבוקר', 'בקבוצת הוואטסאפ השאלה ״מי יכול להחליף אותי?״ נעלמת מהר בין ההודעות. כאן ההסעה הפנויה מופיעה באדום אצל כל המשפחות, ומי שיכול לוקח אותה בלחיצה.'], ['לפני שיוצאים לדרך', 'כדאי לסכם מראש איפה הילדים מחכים, כמה דקות ממתינים, ולמי צריך בוסטר. כתבו את זה בהערה של הלוח, כדי שכל המשפחות יראו.']] },
  school: { path: '/tools/hasaot/school', type: 'school', crumb: 'לבית הספר', h1: '🏫 לוח הסעות לבית הספר', title: 'לוח הסעות לבית הספר: תורנות הורים הלוך וחזור', desc: 'לוח הסעות לבית הספר עם תורנות הורים בבוקר ובצהריים, ימי חופש וחלוקה הוגנת. שולחים קישור או מדפיסים למקרר. בחינם.', lead: 'בבוקר משפחה אחת, בצהריים אחרת. מסדרים פעם אחת לכל המחצית, ולא מתחילים כל ערב מחדש.', q: ['off', 'same', 'app', 'safe', 'free'],
    body: [['כמה משפחות כדאי לצרף?', 'שלוש או ארבע משפחות זה נוח: כל אחת מסיעה בערך פעם או פעמיים בשבוע, והילדים עדיין נכנסים לרכב אחד. אם יש יותר ילדים ממקומות, הלוח מזהיר לפני ששולחים אותו.'], ['ביום שישי מסיימים מוקדם?', 'פתחו לוח נוסף רק ליום שישי, עם שעת החזרה שלו. שני הלוחות יישמרו ברשימה שלכם.']] },
  club: { path: '/tools/hasaot/hugim', type: 'club', crumb: 'לחוגים ולאימונים', h1: '⚽ לוח הסעות לחוגים ולאימונים', title: 'לוח הסעות לחוגים ולאימונים — מי מסיע השבוע?', desc: 'תורנות הסעות לחוג, לאימון או לתנועת הנוער: משפחה אחת הלוך וחזור או שתיים, חלוקה הוגנת, החלפות והודעה מוכנה לוואטסאפ. בחינם.', lead: 'שלוש משפחות וחוג פעמיים בשבוע? כל אחת מסיעה פעם בשלוש. מסדרים פעם אחת לכל העונה.', q: ['same', 'cant', 'app', 'free'],
    body: [['גם ציוד תופס מקום', 'צ׳לו, תיק הוקי או קורקינט יכולים לתפוס מושב. אם נוסעים עם ציוד, הורידו מקום אחד ברכב של אותה משפחה.'], ['החוג התבטל השבוע', 'מי שיצר את הלוח מוסיף את התאריך לימי החופש, וההסעה נעלמת אצל כולם.']] },
}
const Loading = () => <p className="py-24 text-center text-xl font-bold">טוענים את הלוח…</p>
const Tool = p => { const [on, setOn] = useState(false); useEffect(() => setOn(true), []); return on ? <Suspense fallback={<Loading />}><App {...p} /></Suspense> : <Loading /> }
export default function HasaotPage({ id = 'main' }) {
  const p = PAGES[id], faq = p.q.map(k => Q[k])
  return <div dir="rtl" className="mx-auto max-w-6xl px-4 py-6">
    <SEO title={p.title} description={p.desc} path={p.path} structuredData={{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'כלים', href: '/tools' }, ...(id === 'main' ? [] : [{ label: 'בוגה טרמפ', href: '/tools/hasaot' }]), { label: p.crumb }]} />
    <h1 className="text-center text-4xl font-black">{p.h1}</h1><p className="mx-auto mb-5 mt-2 max-w-3xl text-center text-lg">{p.lead}</p>
    <Tool key={id} start={p.type} />
    <div className="mx-auto max-w-3xl text-lg">
      {p.body.map(([h, t]) => <section key={h}><h2 className="mt-8 text-2xl font-black">{h}</h2><p className="mt-2">{t}</p></section>)}
      <h2 className="mt-8 text-2xl font-black">שאלות נפוצות</h2>{faq.map(([q, a]) => <details key={q} className="mt-2 rounded-2xl border-2 border-slate-200 bg-white p-3 text-slate-900"><summary className="cursor-pointer font-bold">{q}</summary><p className="mt-2">{a}</p></details>)}
      <nav className="mt-8 flex flex-wrap gap-3 font-bold" aria-label="עוד כלים">{Object.entries(PAGES).filter(([k]) => k !== id).map(([k, x]) => <Link key={k} to={x.path} className="underline">{k === 'main' ? 'לוח הסעות לכל מקום' : `הסעות ${x.crumb}`}</Link>)}<Link to="/tools/sign-up" className="underline">רשימת הרשמה</Link><Link to="/tools/google-review-qr" className="underline">QR להמלצות בגוגל</Link></nav>
    </div></div>
}
export function HasaotWeek() {
  return <div dir="rtl" className="mx-auto max-w-6xl px-4 py-6"><SEO title="לוח ההסעות שלנו" description="רואים מי מסיע היום." path="/tools/hasaot/week" noindex /><Tool mode="week" /><p className="mt-8 text-center"><Link to="/tools/hasaot" className="underline">ליצירת לוח הסעות משלכם, בחינם</Link></p></div>
}
