import { Link, useLocation, useParams } from 'react-router-dom'
import SEO from '../components/ui/SEO'
import SeoBody, { faqSchema } from '../components/ui/SeoBody'
import Breadcrumbs from '../components/ui/Breadcrumbs'
import PrintPreview from '../components/ui/PrintPreview'
import { loadClassRoster } from '../utils/classRoster'
import NotFound from '../pages/NotFound'
import NineLevels from './NineLevels'
import { STORIES } from './stories'

const ROOT = '/learn/reading/nine-levels'
const T = { dir: 'rtl', name: 'שם:', grades: ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ז׳', 'ח׳', 'ט׳'], level: 'רמת קריאה', words: n => `${n} מילים`, big: 'א+ להגדיל', think: 'חושבים על הסיפור', printOne: '🖨️ להדפיס את הרמה הזו', printAll: 'להדפיס את כל התשע', copy: '🔗 להעתיק קישור לתלמיד', copied: '✓ הועתק', link: 'העתקת קישור', talk: 'מדברים על זה יחד', talkH: 'כל הכיתה מדברת על אותו סיפור', talkP: 'השאלות האלה מתאימות לכל הרמות, כי הדמויות, האירועים והסוף זהים בכולן.', classH: 'רמה לכל ילד', classP: 'בוחרים רמה ליד כל שם. כל דף מודפס עם שם הילד ועם צורה קטנה. הכיתה לא מופיעה על הדף ולא בקישור, כך שאיש לא רואה מי קורא איזו רמה.', add: 'הוספה', addP: 'שמות, עם פסיק ביניהם', none: 'עוד לא נבחרה', printClass: n => (n ? `🖨️ להדפיס ל־${n} תלמידים` : '🖨️ להדפיס לכל הכיתה'), saved: 'השמות והרמות נשמרים רק בדפדפן הזה.' }
const FAQ = [
  { q: 'במה הרמות שונות זו מזו?', a: 'רק בכתיבה: אורך המשפטים, אוצר המילים וכמה נאמר בין השורות. הדמויות, האירועים, הסדר שלהם והסוף זהים. לכן ילד שקרא 60 מילים וילד שקרא 300 יכולים לדבר על אותו סיפור.' },
  { q: 'איך בוחרים רמה לילד?', a: 'מבקשים ממנו לקרוא בקול את הפסקה הראשונה. אם יותר ממילה אחת מעשרים קשה לו, יורדים רמה. אם הכול קל, עולים אחת. הכיתה הרשומה היא נקודת התחלה בלבד.' },
  { q: 'הילדים יראו באיזו רמה הם?', a: 'בקישור לתלמיד ובדף המודפס מופיעה רק צורה קטנה, למשל משולש. רק בעמוד של המורה כתוב לאיזו כיתה היא מתאימה.' },
  { q: 'יש ניקוד?', a: 'לא. לילדים שקוראים רק טקסט מנוקד מתאימים יותר דפי הקריאה המנוקדים לכיתות א׳ ו־ב׳, ואת הסיפור כדאי להקריא להם.' },
]
export default function NinePages() {
  const { slug } = useParams(), { search } = useLocation(), s = STORIES.find(x => x.slug === slug)
  if (slug && !s) return <NotFound />
  const student = /[?&]r=[1-9]\b/.test(search), crumbs = [{ label: 'ראשי', href: '/' }, { label: 'קריאה', href: '/learn/reading' }, { label: 'סיפור בתשע רמות', ...(s ? { href: ROOT } : {}) }, ...(s ? [{ label: s.title }] : [])]
  if (!s) return <div className="mx-auto max-w-5xl px-4 py-8" dir="rtl">
    <SEO title="סיפור אחד בתשע רמות קריאה, כיתות א׳–ט׳ — הבנת הנקרא דיפרנציאלית" description="אותו סיפור כתוב בתשע רמות קריאה, מכיתה א׳ עד ט׳. בוחרים רמה לכל ילד, מדפיסים עם שמות, וכל הכיתה מדברת על אותו סיפור. חינם." path={ROOT} schema={faqSchema(FAQ)} />
    <Breadcrumbs items={crumbs} />
    <h1 className="text-center text-4xl font-black sm:text-5xl">🪜 סיפור אחד, תשע רמות קריאה</h1>
    <p className="mx-auto mb-8 mt-2 max-w-2xl text-center text-xl text-[var(--muted-foreground)]">כולם קוראים אותו סיפור, כל אחד ברמה שלו.</p>
    <div className="grid gap-5 md:grid-cols-3">{STORIES.map(x => <Link key={x.slug} to={`${ROOT}/${x.slug}`} className="rounded-3xl border-2 border-[var(--border)] bg-[var(--card)] p-6 transition hover:-translate-y-1"><span className="text-6xl">{x.emoji}</span><h2 className="mb-1 mt-3 text-2xl font-black">{x.title}</h2><p><b>{x.kind}.</b> {x.about}</p></Link>)}</div>
    <div className="mt-10"><SeoBody paragraphs={['בכל כיתה יש ילדים שקוראים ברמות שונות מאוד. כשכל אחד מקבל טקסט אחר, קשה לנהל שיחה. כשכולם מקבלים אותו טקסט, לחלק הוא קשה מדי ולחלק קל מדי. כאן הסיפור אחד, והכתיבה משתנה.', 'אפשר להתחיל בהקראה של הרמה הקלה לכל הכיתה, לתת לכל ילד את הדף שלו, ולסיים בשאלות המשותפות. בכיתות הגבוהות מעניין להשוות בין שתי רמות של אותה פסקה: מה נוסף, ומה נשאר לא כתוב.']} faq={FAQ} /></div>
  </div>
  return <div className="mx-auto max-w-5xl px-4 py-8" dir="rtl">
    <SEO title={`${s.title}: סיפור בתשע רמות קריאה, כיתות א׳–ט׳, עם שאלות`} description={`${s.about} אותו סיפור בתשע רמות, מכיתה א׳ עד ט׳, עם שאלות, קישור לתלמיד והדפסה עם שמות.`} path={`${ROOT}/${s.slug}`} schema={faqSchema(FAQ)} />
    {!student && <><Breadcrumbs items={crumbs} /><h1 className="text-center text-4xl font-black sm:text-5xl">{s.emoji} {s.title}</h1><p className="mx-auto mb-7 mt-2 max-w-2xl text-center text-xl text-[var(--muted-foreground)]">{s.about}</p></>}
    <NineLevels key={s.slug} t={T} story={s} PrintPreview={PrintPreview} names={() => loadClassRoster().names} path={`${ROOT}/${s.slug}`} />
    {!student && <><section className="mt-10"><h2 className="mb-3 text-2xl font-black">עוד סיפורים בתשע רמות</h2><div className="flex flex-wrap gap-3">{STORIES.filter(x => x !== s).map(x => <Link key={x.slug} to={`${ROOT}/${x.slug}`} className="rounded-2xl border-2 border-[var(--border)] bg-[var(--card)] px-5 py-3 text-lg font-bold">{x.emoji} {x.title}</Link>)}</div></section><div className="mt-8"><SeoBody faq={FAQ} paragraphs={[]} /></div></>}
  </div>
}
