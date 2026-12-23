import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import TenseSheets from './TenseSheets'
import '../learn.css'
import './grammar.css'

// /learn/english-grammar/worksheets — דף עבודה חדש בכל לחיצה, בשישה זמנים
const PATH = '/learn/english-grammar/worksheets'
const ROWS = [
  ['present-simple', 'הווה פשוט', 'הרגל או עובדה', 'He cooks pasta every day.', 'every day, on Sundays'],
  ['present-progressive', 'הווה מתמשך', 'קורה ממש עכשיו', 'He is cooking pasta now.', 'now, at the moment'],
  ['past-simple', 'עבר פשוט', 'נגמר, ויודעים מתי', 'He cooked pasta yesterday.', 'yesterday, last week'],
  ['past-progressive', 'עבר מתמשך', 'היה באמצע לקרות', 'He was cooking pasta when the phone rang.', "when…, at eight o'clock"],
  ['future-will-going-to', 'עתיד', 'עוד לא קרה', 'He will cook pasta tomorrow.', 'tomorrow, next week'],
  ['present-perfect', 'הווה מושלם', 'עד עכשיו, והתקופה עוד לא נגמרה', 'He has cooked pasta twice so far this week.', 'so far, this week'],
]
const FAQ = [
  { q: 'איך מקבלים דף עבודה חדש?', a: 'לוחצים על "דף חדש" והמשפטים מתחלפים. לכל דף יש קוד קטן למטה, כך שאפשר לתת לכל קבוצה בכיתה דף אחר ולדעת איזה דף תשובות שייך לו.' },
  { q: 'מה יש בכל רמה?', a: 'בקל משלימים פועל ובוחרים את הצורה הנכונה. בבינוני מוסיפים משפטי שלילה. בקשה יש שלילה, שאלות ותיקון טעויות.' },
  { q: 'איך יודעים איזה זמן צריך כשהכול מעורבב?', a: 'מחפשים את מילת הזמן במשפט: every day רומז על הווה פשוט, right now על הווה מתמשך, ו-yesterday על עבר פשוט.' },
  { q: "מותר לכתוב doesn't במקום does not?", a: 'כן. האתר מקבל את שתי הצורות, וגם אותיות גדולות או קטנות לא משנות.' },
]
export default function TenseSheetsPage() {
  const title = 'דפי עבודה באנגלית בזמנים: Present Simple, Past Simple ועוד, עם תשובות'
  const desc = 'דף עבודה חדש בכל לחיצה: Present Simple, Present Progressive, Past Simple, עתיד ו-Present Perfect. שלוש רמות, בדיקה על המסך, הדפסה ודף תשובות. בחינם.'
  return <div className="mx-auto max-w-4xl px-4 py-8 buga-fade-in" dir="rtl">
    <SEO title={title} description={desc} path={PATH} structuredData={[{ '@context': 'https://schema.org', '@type': 'LearningResource', name: title, description: desc, inLanguage: ['he', 'en'], learningResourceType: 'דף עבודה', isAccessibleForFree: true }, faqSchema(FAQ)]} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'לומדים', href: '/learn' }, { label: 'דקדוק באנגלית', href: '/learn/english-grammar' }, { label: 'דפי עבודה בזמנים' }]} />
    <h1 className="text-4xl sm:text-5xl text-center mb-2">דפי עבודה בזמנים באנגלית</h1>
    <p className="text-center text-lg mb-4">בוחרים זמן ורמה, פותרים כאן או מדפיסים. נגמר הדף? לוחצים ומקבלים חדש.</p>
    <TenseSheets />
    <h2 className="mt-10 mb-3 text-2xl font-black">משפט אחד בשישה זמנים</h2>
    <div className="eg-table-wrap"><table className="eg-table"><thead><tr><th>הזמן</th><th>מתי משתמשים</th><th>דוגמה</th><th>מילים שרומזות</th></tr></thead><tbody>{ROWS.map(([slug, n, when, ex, hint]) => <tr key={slug}><td><Link className="font-bold underline" to={`/learn/english-grammar/${slug}`}>{n}</Link></td><td>{when}</td><td dir="ltr">{ex}</td><td dir="ltr">{hint}</td></tr>)}</tbody></table></div>
    <div className="mt-12"><SeoBody faq={FAQ} related={[{ label: 'דקדוק באנגלית', href: '/learn/english-grammar' }, { label: 'אנסין באנגלית', href: '/unseen/english' }, { label: 'מילים באנגלית', href: '/english' }]} /></div>
  </div>
}
