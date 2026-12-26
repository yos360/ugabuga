import { useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import PrintPreview from '../../components/ui/PrintPreview'
import { WINTER_ART, WINTER_CRAFT, WINTER_SHEETS } from '../../components/seasons/WinterPrint'

// /printables/winter — winter & rain colouring pages and worksheets for kindergarten and grade 1.
const FAQ = [
  { q: 'אילו דפים לחורף יש כאן?', a: '6 דפי צביעה (מטרייה בגשם, ענן גשום, מגפיים בשלולית, קשת בענן, איש שלג ו"משיב הרוח ומוריד הגשם"), 6 דפי עבודה: ספירת טיפות, "מה לובשים בחורף?", התאמה, מילים של חורף ושני מבוכים, ועוד 2 דפי יצירה לגזירה: משחק זיכרון ו"גוזרים ומדביקים".' },
  { q: 'לאיזה גיל?', a: 'לגן ולכיתה א׳. דפי הצביעה בקווים עבים מתאימים גם לגיל 3. לכיתות ב׳ ו־ג׳ יש חוברות חורף נפרדות, עם קטעי קריאה, חשבון ודף תשובות.' },
  { q: 'איך מכינים את משחק הזיכרון?', a: 'מדפיסים על נייר עבה, או מדביקים את הדף על קרטון. הילדים צובעים, גוזרים 12 קלפים ומשחקים: הופכים שניים בכל תור ומחפשים זוג. כדאי לצבוע את שני הקלפים של כל זוג באותם צבעים.' },
]
function Gallery({ title, list, onPrint }) {
  return <section className="mb-10">
    <h2 className="mb-3 text-2xl font-bold">{title}</h2>
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">{list.map(item => <button key={item.id} type="button" onClick={() => onPrint([item])} aria-label={`הדפיסו: ${item.name}`}
      className="rounded-2xl border-2 border-[var(--border)] bg-white p-2 text-center sketch-shadow-sm transition-transform hover:-translate-y-1">
      <div className="aspect-[600/820]"><item.C /></div>
      <p className="mt-1 font-bold">{item.name}{item.age ? <span className="text-sm font-normal"> · {item.age}</span> : null}</p>
    </button>)}</div>
  </section>
}
export default function WinterPrintables() {
  const [print, setPrint] = useState(null)
  const all = [...WINTER_ART, ...WINTER_SHEETS, ...WINTER_CRAFT]
  return <div className="mx-auto max-w-5xl px-4 py-8" dir="rtl">
    <SEO title="דפי עבודה ויצירה לחורף להדפסה, לגן ולכיתה א׳" description="14 דפים לחורף להדפסה בחינם, לגן ולכיתה א׳: דפי צביעה, ספירת טיפות, התאמת מילים, כתיבה, מבוכים, משחק זיכרון ודף גוזרים ומדביקים. A4, בלי הרשמה." path="/printables/winter" structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'דפים להדפסה', href: '/printables' }, { label: 'חורף וגשם' }]} />
    <h1 className="mb-2 text-center text-4xl font-black sm:text-5xl">🌧️ דפי עבודה ויצירה לחורף, לגן ולכיתה א׳</h1>
    <p className="mb-5 text-center text-lg text-[var(--muted-foreground)]">14 דפי A4 להדפסה בחינם, בלי הרשמה: צביעה, ספירה, התאמה, כתיבה, מבוכים, משחק זיכרון וגזירה</p>
    <div className="mb-8 text-center"><button data-print-main type="button" onClick={() => setPrint(all)} className="min-h-[52px] rounded-2xl bg-pink-600 px-8 text-xl font-bold text-white">🖨️ הדפיסו את כל {all.length} הדפים</button></div>
    <p className="mb-8 text-center"><Link to="/printables/winter-fruits-vegetables" className="inline-block rounded-2xl border-2 border-slate-800 bg-orange-100 px-5 py-3 text-lg font-bold">🍊 פירות וירקות של החורף — בעברית ובאנגלית ←</Link></p>
    <Gallery title="🖍️ דפי צביעה לחורף" list={WINTER_ART} onPrint={setPrint} />
    <Gallery title="✏️ דפי עבודה לחורף" list={WINTER_SHEETS} onPrint={setPrint} />
    <Gallery title="✂️ יצירה: גוזרים, מדביקים ומשחקים" list={WINTER_CRAFT} onPrint={setPrint} />
    <section className="mb-10">
      <h2 className="mb-3 text-2xl font-bold">עוד חומרים לחורף, לפי גיל</h2>
      <ul className="m-0 list-none space-y-2 p-0 text-lg">
        <li><b>גן:</b> <Link className="underline" to="/gan/winter-crafts">8 יצירות חורף ו־3 תבניות להדפסה</Link> · <Link className="underline" to="/gan/winter-circle-time">מפגשי חורף מוכנים</Link></li>
        <li><b>כיתה א׳:</b> <Link className="underline" to="/letters/winter-story-few-letters">סיפור חורף במעט אותיות</Link></li>
        <li><b>כיתה ב׳:</b> <Link className="underline" to="/booklets/winter-grade-2">חוברת חורף, 16 עמודים עם תשובות</Link></li>
        <li><b>כיתה ג׳:</b> <Link className="underline" to="/booklets/winter-grade-3">חוברת חורף לכיתה ג׳</Link></li>
      </ul>
    </section>
    <SeoBody paragraphs={['החורף מגיע לגן עם גשם, מטריות ומגפיים. דפי החורף כאן משלבים את מה שהילדים רואים בחוץ עם ספירה, קריאה וכתיבה: סופרים טיפות, מתאימים תמונה למילה ומקיפים את בגדי החורף. בשני דפי היצירה גוזרים: באחד מכינים משחק זיכרון של שישה זוגות, ובשני מדביקים כל ציור מעל המילה שלו. דף "משיב הרוח ומוריד הגשם" מתאים לפתיחת עונת הגשמים בגן.']} faq={FAQ} related={[{ label: 'פירות וירקות של החורף בעברית ובאנגלית', href: '/printables/winter-fruits-vegetables' }, { label: 'דפי צביעה', href: '/printables/coloring' }, { label: 'מה עושים ביום גשום', href: '/ideas/what-to-do-rainy-day' }, { label: 'חנוכה — יצירה לגזירה', href: '/holidays/hanukkah/crafts' }]} />
    {print && <PrintPreview title="דפי חורף" onClose={() => setPrint(null)}>{print.map(item => <article className="buga-a4" key={item.id}><div className="print-art"><item.C /></div></article>)}</PrintPreview>}
  </div>
}
