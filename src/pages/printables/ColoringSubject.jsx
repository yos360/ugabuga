import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import PrintPreview from '../../components/ui/PrintPreview'
import NotFound from '../NotFound'
import { COLORING_SUBJECTS, coloringSrc, coloringFmt, coloringDrawingPath } from '../../data/coloringSubjects'
import { coloringSubjectSummary } from '../../data/coloringDrawings'
import { COLORING_EXPANSION_2027 } from '../../data/coloringExpansion2027.js'

// Subject grid for the coloring hub: one card per subject, linking to its own page.
export function ColoringSubjectsGrid({ exclude, title = 'דפי צביעה לפי נושא' }) {
  const list = COLORING_SUBJECTS.filter(s => s.slug !== exclude)
  return <section className="no-print my-8">
    <h2 className="mb-4 text-center text-3xl font-black">{title}</h2>
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">{list.map(s =>
      <Link key={s.slug} to={`/printables/coloring/${s.slug}`} className="group rounded-3xl border-2 border-slate-200 bg-white p-2 text-center shadow-sm transition hover:-translate-y-1 hover:border-pink-300">
        <img src={coloringSrc(s.slug, 1, 'webp')} alt={`דף צביעה ${s.name}`} loading="lazy" width="400" height="400" className="aspect-square w-full rounded-2xl object-contain" />
        <b className="mt-1 block text-lg">{s.emoji} {s.name}</b><small className="text-slate-500">{s.items.length} דפים</small>
      </Link>)}</div>
  </section>
}

export default function ColoringSubject() {
  const { subject } = useParams()
  const s = COLORING_SUBJECTS.find(x => x.slug === subject)
  const [printing, setPrinting] = useState(null) // array of 1-based numbers
  if (!s) return <NotFound />
  const all = s.items.map((_, i) => i + 1)
  const fresh = COLORING_EXPANSION_2027[s.slug] || []
  const freshNums = new Set(fresh.map(row => row.n))
  const visible = [...fresh.map(row => row.n), ...all.filter(n => !freshNums.has(n))]
  const summary = coloringSubjectSummary(s.slug)
  const faq = [
    ...summary.faq,
    { q: `איך מדפיסים את דפי הצביעה של ${s.name}?`, a: 'לוחצים על ציור כדי לפתוח את הדף שלו, או על כפתור "הדפסה" שמתחתיו להדפסה מהירה. "הדפסת כל הדפים" פותחת את כולם — כל ציור על דף A4. בתצוגת ההדפסה אפשר גם להוריד PDF.' },
    { q: 'הדפים בחינם?', a: 'כן, כל דפי הצביעה באתר חינמיים לשימוש אישי, בבית, בגן ובכיתה — בלי הרשמה.' },
    { q: 'הציור יוצא חד בהדפסה?', a: 'כן. הקווים שחורים ונקיים, בלי טשטוש ובלי רקע אפור, והציור ממלא דף A4 שלם.' },
  ]
  return <div className="mx-auto max-w-6xl px-4 py-8 buga-fade-in" dir="rtl">
    <SEO title={s.seoTitle ? s.seoTitle.replace('{n}', s.items.length) : s.h1} description={s.seoDesc ? s.seoDesc.replace('{n}', s.items.length) : s.desc} path={`/printables/coloring/${s.slug}`} image={coloringSrc(s.slug, 1, 'webp')} structuredData={faqSchema(faq)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'דפים להדפסה', href: '/printables' }, { label: 'דפי צביעה', href: '/printables/coloring' }, { label: s.name }]} />
    <header className="text-center">
      <span className="inline-flex rounded-full bg-pink-100 px-4 py-2 font-bold">{s.items.length} דפי צביעה · חינם</span>
      <h1 className="mt-3 text-4xl sm:text-5xl"><span aria-hidden="true">{s.emoji} </span>{s.h1}</h1>
      <p className="mx-auto mt-2 max-w-2xl text-lg text-slate-600">{s.intro}</p>
      {fresh.length > 0 && <p className="mx-auto mt-2 text-base font-bold text-pink-700">✨ {fresh.length} ציורים חדשים — מופיעים ראשונים בגלריה</p>}
      <button type="button" data-print-main onClick={() => setPrinting(all)} className="mt-5 min-h-[52px] rounded-xl bg-red-500 px-6 py-3 text-lg font-bold text-white">🖨️ הדפסת כל {s.items.length} הדפים</button>
    </header>
    <section className="no-print mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">{visible.map(n => {
      const alt = s.items[n - 1]
      return (
      <figure key={n} className="group relative rounded-3xl border-2 border-slate-200 bg-white p-3 shadow-sm">
        {freshNums.has(n) && <span className="absolute start-3 top-3 rounded-full bg-pink-100 px-2 py-1 text-xs font-bold text-pink-800">חדש</span>}
        <Link to={coloringDrawingPath(s.slug, n)} className="block w-full" aria-label={`דף צביעה: ${alt}`}>
          <img src={coloringSrc(s.slug, n, 'webp')} alt={`דף צביעה: ${alt}`} loading={visible.slice(0, 3).includes(n) ? 'eager' : 'lazy'} width="400" height="400" className="aspect-square w-full object-contain" />
        </Link>
        <figcaption className="mt-2 flex flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:justify-between"><Link to={coloringDrawingPath(s.slug, n)} className="text-right font-bold leading-snug hover:underline">{alt}</Link>
          <button type="button" onClick={() => setPrinting([n])} className="shrink-0 rounded-xl bg-pink-100 px-3 py-2 text-sm font-bold">🖨️ הדפסה</button></figcaption>
      </figure>)})}</section>
    {printing && <PrintPreview title={printing.length === 1 ? s.items[printing[0] - 1] : `${s.h1} — ${printing.length} דפים`} onClose={() => setPrinting(null)}>
      {printing.map(n => <article className="buga-a4" key={n}><div className="print-art"><img src={coloringSrc(s.slug, n, coloringFmt(s))} alt={s.items[n - 1]} width="1408" height="1408" /></div></article>)}
    </PrintPreview>}
    <ColoringSubjectsGrid exclude={s.slug} title="עוד דפי צביעה לפי נושא" />
    <div className="mt-6"><SeoBody paragraphs={[s.desc, summary.spread.replace(/(\d+)–(\d+)/g, '⁦$1–$2⁩'), s.fmt ? 'כל הציורים בעמוד הזה מקוריים ומצוירים במיוחד לצביעה: קווים דקים ומדויקים עם הרבה פרטים, שמתאימים לטושים דקים או לצבעי עיפרון מחודדים, ורקע לבן נקי שלא מבזבז דיו. כל ציור מודפס על דף A4 שלם.' : `כל הציורים בעמוד הזה מקוריים ומצוירים במיוחד לצביעה: קווי מתאר שחורים ועבים, שטחים גדולים שנוח למלא בטושים או בצבעי עיפרון, ורקע לבן נקי שלא מבזבז דיו. כל ציור מודפס על דף A4 שלם.`, 'אפשר להדפיס ציור אחד או את כולם יחד, להוריד כ-PDF מהטלפון, ולשלוח לחברים או לקבוצת הגן בוואטסאפ. בתחתית כל דף יש קוד QR שמחזיר בדיוק לעמוד הזה — למי שירצה עוד.']} faq={faq} related={[...(s.holiday ? [s.holiday] : []), ...(['sufganiyah', 'dreidel', 'hanukkiah'].includes(s.slug) ? [{ label: 'הכול לחנוכה', href: '/holidays/hanukkah' }] : []), ...(s.related || []), { label: 'כל דפי הצביעה', href: '/printables/coloring' }, ...(s.related ? [] : [{ label: 'מנדלות להדפסה', href: '/printables/mandalas' }]), { label: 'דפים להדפסה', href: '/printables' }]} /></div>
  </div>
}
