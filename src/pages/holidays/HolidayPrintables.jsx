import { useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import PrintPreview from '../../components/ui/PrintPreview'
import QrAnswers from '../../components/ui/QrAnswers'
import { useQrLanding } from '../../utils/qrLanding'
import { qrOffer } from '../../data/printMessages'
import HolidayShell from '../../components/holidays/HolidayShell'
import PrintNextHolidayQr from '../../components/holidays/PrintNextHolidayQr'

// "What next" strip under the print grid: most visits to these pages ended right after the print (the tab row is
// at the top, far from the print button). Shows up to 4 other pages of the same holiday, never the current one.
function NextSteps({ h, current }) {
  const next = (h.pages || []).filter(p => p.to !== current && p.to !== h.base).slice(0, 4)
  if (!next.length) return null
  return (
    <section className="mb-10 rounded-2xl border-2 border-[var(--border)] bg-white p-4 text-center" aria-label={`עוד ל${h.name}`}>
      <h2 className="mb-3 text-2xl font-black">והלאה? עוד ל{h.name} 👇</h2>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {next.map(p => <Link key={p.to} to={p.to} className="flex min-h-[56px] items-center justify-center rounded-xl border-2 border-[var(--border)] px-2 py-2 text-base font-bold hover:bg-[var(--muted)]">{p.emoji} {p.label}</Link>)}
      </div>
      <p className="mt-3"><Link to={h.base} className="font-bold underline">לכל מה שיש ל{h.name} ←</Link></p>
    </section>
  )
}

// Coloring pages / worksheets for any holiday: a grid of A4 previews, print one or all.
// Content comes from h.printables[kind] = { list, crumb, title, h1, desc, sub, body, faq, related }.
export default function HolidayPrintables({ h, kind }) {
  const c = h.printables[kind]
  const [print, setPrint] = useState(null)
  const qr = useQrLanding()
  const nextUp = qr && c.list.find(item => item.id === qr.get('next'))
  // Each printed sheet points at the one after it; the last leads back to the first.
  const seriesOf = item => { const next = c.list[(c.list.indexOf(item) + 1) % c.list.length]; return c.list.length > 1 && /^[a-z0-9_-]+$/i.test(next.id) ? qrOffer('series', `${h.base}/${kind}`, `next=${next.id}`) : {} }
  return (
    <HolidayShell h={h} crumb={c.crumb}>
      <SEO title={c.title} description={c.desc} path={`${h.base}/${kind}`} structuredData={faqSchema(c.faq)} />
      {nextUp && <QrAnswers title={`🖍️ הדף הבא בסדרה: ${nextUp.name}`}><div className="mx-auto mb-3 aspect-[600/820] w-48 rounded-xl border-2 border-[var(--border)] bg-white p-2"><nextUp.C /></div><p className="text-center"><button type="button" onClick={() => setPrint([nextUp])} className="min-h-[52px] rounded-2xl bg-pink-600 px-8 text-xl font-bold text-white">🖨️ להדפיס את הדף הזה</button></p></QrAnswers>}
      <h1 className="text-4xl sm:text-5xl text-center mb-2">{c.h1}</h1>
      <p className="text-center font-hand text-lg text-[var(--muted-foreground)] mb-5">{c.sub}</p>
      <div className="mb-6 text-center">
        <button data-print-main type="button" onClick={() => setPrint(c.list)} className="min-h-[52px] rounded-2xl bg-pink-600 px-8 text-xl font-bold text-white">🖨️ הדפיסו את כל {c.list.length} הדפים</button>
      </div>
      <div className="mb-10 grid grid-cols-2 gap-4 sm:grid-cols-3">
        {c.list.map(item => <button key={item.id} type="button" onClick={() => setPrint([item])} aria-label={`הדפיסו: ${item.name}`}
          className="rounded-2xl border-2 border-[var(--border)] bg-white p-2 text-center sketch-shadow-sm transition-transform hover:-translate-y-1">
          <div className="aspect-[600/820]"><item.C /></div>
          <p className="mt-1 font-bold">{item.name}{item.age ? <span className="font-normal text-sm"> · {item.age}</span> : null}</p>
        </button>)}
      </div>
      {c.gallery && <section className="mb-10" aria-label="עוד ציורים">
        <h2 className="mb-1 text-center text-3xl font-black">ועוד {c.gallery.names.length} ציורים חדשים ✨</h2>
        <p className="mb-4 text-center text-lg text-[var(--muted-foreground)]">ציורים מפורטים יותר, לילדים שאוהבים לצבוע לאט. לוחצים על ציור ומדפיסים.</p>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {c.gallery.names.map((name, i) => <Link key={name} to={`/printables/coloring/${c.gallery.slug}/${c.gallery.from + i}`}
            className="rounded-2xl border-2 border-[var(--border)] bg-white p-2 text-center sketch-shadow-sm transition-transform hover:-translate-y-1">
            <img src={`/coloring/${c.gallery.slug}/${c.gallery.slug}-${c.gallery.from + i}.webp`} alt={`דף צביעה: ${name}`} width="400" height="560" loading="lazy" className="aspect-[5/7] w-full object-contain" />
            <p className="mt-1 font-bold leading-tight">{name}</p>
          </Link>)}
        </div>
        <p className="mt-4 text-center"><Link to={`/printables/coloring/${c.gallery.slug}`} className="font-bold underline">לכל {c.gallery.total} הציורים ←</Link></p>
      </section>}
      <NextSteps h={h} current={`${h.base}/${kind}`} />
      <SeoBody paragraphs={c.body} faq={c.faq} related={c.related} />
      {print && <PrintPreview title={c.crumb + ' ל' + h.name} onClose={() => setPrint(null)}>{print.map(item => <article className="buga-a4" key={item.id} {...seriesOf(item)}><div className="print-art"><item.C /></div><PrintNextHolidayQr /></article>)}</PrintPreview>}
    </HolidayShell>
  )
}
