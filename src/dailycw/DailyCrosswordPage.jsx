// /daily-crossword: a new crossword every day, or one from the topics the visitor picked. Made in the browser from the date.
import { Link } from 'react-router-dom'
import SEO from '../components/ui/SEO'
import SeoBody, { faqSchema } from '../components/ui/SeoBody'
import Breadcrumbs from '../components/ui/Breadcrumbs'
import Game from './Game.jsx'
import { BANK } from './bank.js'
import { TEXT } from './text.js'

const FAQ = [
  { q: 'מתי מתחלף התשבץ היומי?', a: 'בכל יום בחצות. מי שנכנס באותו יום מקבל את אותו תשבץ, כך שאפשר להשוות זמנים עם המשפחה.' },
  { q: 'אפשר לבחור נושאים?', a: 'כן. לוחצים על ״הנושאים שלי״ ומסמנים לפחות שלושה: אוכל, חיות, ארץ ועולם, מוזיקה וסרטים, ספורט, חגים ותנ״ך ועוד. מאותו רגע מחכה לכם בכל יום תשבץ מהנושאים שבחרתם.' },
  { q: 'צריך לכתוב אותיות סופיות?', a: 'לא. כותבים אות רגילה, והיא הופכת לסופית לבד בסוף המילה.' },
  { q: 'נתקעתי, מה עושים?', a: '״בדיקה״ מסמנת באדום אותיות לא נכונות, ו״גלו אות״ ממלאת את המשבצת שעומדים עליה. האותיות שגיליתם נספרות ליד הזמן.' },
  { q: 'אפשר להדפיס?', a: 'כן. יוצא דף עם התשבץ וההגדרות באותיות גדולות, ודף שני עם הפתרון.' },
]
export default function DailyCrosswordPage() {
  const description = 'תשבץ יומי חדש בכל יום, בחינם: כעשר הגדרות, בערך חמש דקות. פותרים את התשבץ של כולם או בוחרים נושאים שאוהבים ומקבלים תשבץ אישי. אפשר גם להדפיס.'
  return <div className="mx-auto max-w-6xl px-4 py-8" dir="rtl">
    <SEO title="תשבץ יומי בחינם – תשבץ חדש בכל יום, מהנושאים שאתם אוהבים" description={description} path="/daily-crossword" structuredData={[{ '@context': 'https://schema.org', '@type': 'WebApplication', name: 'התשבץ היומי', description, url: TEXT.url, applicationCategory: 'GameApplication', operatingSystem: 'Any', inLanguage: 'he', offers: { '@type': 'Offer', price: '0', priceCurrency: 'ILS' } }, faqSchema(FAQ)]} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'פנאי למבוגרים', href: '/adults' }, { label: 'התשבץ היומי' }]} />
    <h1 className="text-center text-4xl font-black sm:text-5xl"><span aria-hidden="true">✏️ </span>התשבץ היומי</h1>
    <p className="mx-auto mb-5 mt-3 max-w-2xl text-center text-lg">תשבץ חדש בכל יום, בערך חמש דקות עם הקפה. אפשר לפתור את התשבץ של כולם, או לבחור נושאים שאוהבים ולקבל תשבץ משלכם.</p>
    <Game bank={BANK} t={TEXT} />
    <p className="text-center text-lg">רוצים תשבץ גדול כמו בעיתון? <Link className="underline" to="/adults/crosswords">תשחצים להדפסה עם פתרונות</Link></p>
    <div className="mt-10"><SeoBody faq={FAQ} related={[{ label: 'תשחצים להדפסה', href: '/adults/crosswords' }, { label: 'סודוקו יומי', href: '/sudoku/daily' }, { label: 'מחולל תשבצים', href: '/tools/crossword-maker' }]} /></div>
  </div>
}
