import { useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import PrintPreview from '../../components/ui/PrintPreview'
import { PLAN, TRACK } from '../../data/firstGradePlan'
import './week-box.css'

const FAQ = [
  { q: 'צריך להספיק הכול לפני כיתה א׳?', a: 'לא. את הקריאה, הכתיבה והחשבון לומדים בכיתה א׳. התוכנית נותנת רעיון אחד קטן לשבוע, ואפשר לדלג, לחזור או לעצור.' },
  { q: 'כמה זמן ביום?', a: 'עשר דקות מספיקות, ורק כשנעים. שיחה באוטו או משחק במטבח נחשבים בדיוק כמו דף.' },
  { q: 'מה עושים אם משהו עדיין קשה?', a: 'חוזרים אליו בעוד כמה שבועות דרך משחק. אם משהו מדאיג אתכם לאורך זמן, מדברים עם הגננת או עם רופא הילדים. דף המעקב הוא לא אבחון.' },
]
export default function FirstGradePlan() {
  const [print, setPrint] = useState(false), [name, setName] = useState('')
  return <div className="mx-auto max-w-4xl px-4 py-8" dir="rtl">
    <SEO title="הכנה לכיתה א׳ בקיץ — תוכנית ל־8 שבועות ודף מעקב להורים" description="תוכנית קיץ קלה לקראת כיתה א׳: רעיון אחד לשבוע, דף או משחק מתאים, צעד קטן לעצמאות ודף מעקב להורים להדפסה. בחינם ובלי לחץ." path="/classroom/first-grade/plan" structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'הכנה לכיתה א׳', href: '/classroom/first-grade' }, { label: 'תוכנית לקיץ' }]} />
    <h1 className="text-center text-4xl font-black sm:text-5xl">שמונה שבועות לכיתה א׳</h1>
    <p className="mx-auto mt-2 max-w-xl text-center text-lg text-[var(--muted-foreground)]">רעיון אחד לשבוע, עשר דקות ביום, ורק כשנעים.</p>
    <ol className="wb-lesson">{PLAN.map(([t, play, link, to, self], i) => <li key={t}><span>שבוע <b>{i + 1}</b></span><div><h2>{t}</h2><p>{play}{/[?!.]$/.test(play) ? '' : '.'}</p><p>לבד השבוע: {self}.</p><Link to={to}>{link} ←</Link></div></li>)}</ol>
    <div className="wb-form"><label>שם הילד או הילדה לדף <span>(לא חובה)</span><input value={name} maxLength={24} onChange={e => setName(e.target.value)} /></label></div>
    <button type="button" className="wb-print" onClick={() => setPrint(true)}>🖨️ מדפיסים תוכנית ודף מעקב</button>
    <p className="mt-4 text-center text-lg">רוצים גם דפים לתרגול? <Link to="/booklets/first-grade-readiness" className="font-bold underline">חבילת מוכנות לכיתה א׳, 24 עמודים בקובץ אחד</Link></p>
    <div className="mt-10"><SeoBody paragraphs={['ילדים לא צריכים להגיע לכיתה א׳ כשהם כבר קוראים. עוזר להם יותר להכיר את האותיות של השם, לשמוע צלילים במילים, לגזור, לספור דברים אמיתיים ולהסתדר לבד עם התיק.', 'את דף המעקב ממלאים פעמיים: בתחילת הקיץ ובסופו. מטרתו לראות יחד מה השתפר, ולא לתת ציון.']} faq={FAQ} related={[{ label: 'חוברת הכנה לכיתה א׳', href: '/classroom/first-grade' }, { label: 'רישום לכיתה א׳', href: '/classroom/first-grade/registration' }, { label: 'קורס להורים', href: '/courses/first-grade' }]} /></div>
    {print && <PrintPreview title="שמונה שבועות לכיתה א׳" onClose={() => setPrint(false)}>
      <div className="buga-a4 wb-sheet wb-plan" dir="rtl"><h1>{name ? `הקיץ של ${name}` : 'הקיץ שלפני כיתה א׳'}</h1>{PLAN.map(([t, play, , , self], i) => <section key={t}><h2>☐ שבוע {i + 1}: {t}</h2><p>{play}{/[?!.]$/.test(play) ? '' : '.'}</p><p><b>לבד:</b> {self}</p></section>)}<footer>ugabuga.co.il/classroom/first-grade/plan</footer></div>
      <div className="buga-a4 wb-sheet" dir="rtl"><h1>מה כבר מצליח לי?{name && ` ${name}`}</h1><p>ממלאים בתחילת הקיץ ובסופו. ✓ מצליח, ~ מתאמנים, ריק = עוד לא ניסינו.</p>
        <table><thead><tr><th>מה עושים</th><th>תחילת הקיץ</th><th>סוף הקיץ</th></tr></thead><tbody>{TRACK.map(t => <tr key={t}><td>{t}</td><td /><td /></tr>)}</tbody></table>
        <h2>במה אני הכי גאה?</h2><div className="wb-lines" /><footer>דף אישי למשפחה. הוא לא מבחן ולא אבחון.</footer></div></PrintPreview>}
  </div>
}
