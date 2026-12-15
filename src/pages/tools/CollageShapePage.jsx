import { Link, useParams } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import NotFound from '../NotFound'
import Studio from '../../studio/Studio'
import { COLLAGE_SHAPES, COLLAGE_SHAPE_ROOT, collageShapeNeighbors, getCollageShape } from '../../data/collageShapes'

const groups = [
  ...Array.from({ length: 5 }, (_, i) => ({ title: 'מספרים ' + (1 + i * 20) + '–' + ((i + 1) * 20), list: COLLAGE_SHAPES.filter(s => s.family === 'number' && Number(s.slug) > i * 20 && Number(s.slug) <= (i + 1) * 20) })),
  { title: 'אותיות בעברית', list: COLLAGE_SHAPES.filter(s => s.family === 'letter') },
  { title: 'מילים וביטויים', list: COLLAGE_SHAPES.filter(s => s.family === 'word') },
]

export function CollageShapeLinks() {
  return <section className="mx-auto my-6 max-w-4xl rounded-2xl border-2 border-slate-200 bg-white p-3 sm:p-4" aria-labelledby="collage-shapes">
    <h2 id="collage-shapes" className="m-0 text-xl font-black">איזו צורה תרצו למלא בתמונות?</h2>
    <p className="mt-1 text-sm text-[var(--muted-foreground)]">הצורה הנבחרת תיפתח ישר בעורך, בלי להקליד אותה מחדש.</p>
    <div className="space-y-2">{groups.map(({ title, list }) => <details key={title} className="rounded-xl border border-slate-200 px-3 py-2">
      <summary className="cursor-pointer py-1 font-bold">{title}</summary>
      <ul className="mt-2 flex list-none flex-wrap gap-2 p-0">{list.map(s => <li key={s.path}><Link to={s.path} aria-label={'קולאז׳ תמונות: ' + s.label} className="inline-flex min-h-11 items-center rounded-lg bg-slate-100 px-3 text-sm font-bold">{s.family === 'number' ? s.text : s.label}</Link></li>)}</ul>
    </details>)}</div>
  </section>
}

export default function CollageShapePage() {
  const { family, slug } = useParams()
  const shape = getCollageShape(family, slug)
  if (!shape) return <NotFound />
  const neighbors = collageShapeNeighbors(shape)
  const app = {
    '@context': 'https://schema.org', '@type': 'WebApplication', name: shape.h1,
    url: 'https://ugabuga.co.il' + shape.path, applicationCategory: 'DesignApplication',
    operatingSystem: 'Any', inLanguage: 'he', offers: { '@type': 'Offer', price: '0', priceCurrency: 'ILS' },
  }
  return <div dir="rtl" className="mx-auto max-w-7xl px-3 py-6 sm:px-4">
    <SEO title={shape.title} description={shape.description} path={shape.path} structuredData={[faqSchema(shape.faq), app]} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'כלים', href: '/tools' }, { label: 'קולאז׳ תמונות', href: COLLAGE_SHAPE_ROOT }, { label: shape.label }]} />
    <h1 className="text-center text-3xl font-black sm:text-4xl">{shape.h1}</h1>
    <p className="mx-auto max-w-3xl text-center text-lg text-[var(--muted-foreground)]">{shape.intro}</p>
    <nav className="my-4 flex flex-wrap justify-center gap-2" aria-label="עוד צורות לקולאז׳">
      {[...neighbors, { label: 'כל צורות הקולאז׳', href: COLLAGE_SHAPE_ROOT }].map(n => <Link key={n.href} to={n.href} className="inline-flex min-h-11 items-center rounded-full border-2 border-slate-300 bg-white px-4 py-1.5 font-bold">{n.label}</Link>)}
    </nav>
    <Studio key={shape.path} product="collage" collage={shape.kind} text={shape.text} storageKey={'collage-shape-' + shape.family + '-' + shape.slug} />
    <section className="mt-12" aria-label={'רעיונות לקולאז׳ ' + shape.label}>
      <SeoBody paragraphs={shape.paragraphs} faq={shape.faq} />
    </section>
  </div>
}
