import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import PrintPreview from '../../components/ui/PrintPreview'
import NotFound from '../NotFound'
import { SHEETS, sheetNodes } from '../../components/printables/NovyGodSheets'
import { PATH, GREETINGS_PATH, NEXT, COMPARE, WORDS } from '../../data/novyGod'
import { TOPICS, SHEET_PAGES, topicPath, sheetPath } from '../../data/novyGodTopics'

// /holidays/novy-god/<slug>: one focused page per search question (when, Ded Moroz, the tree, food,
// a kindergarten plan, Novy God in Israel, Novy God vs Christmas), and
// /holidays/novy-god/print/<id>: one page per printable sheet. All content lives in data/novyGodTopics.js.

const ORG = { '@type': 'Organization', name: 'עוגה בוגה', url: 'https://ugabuga.co.il' }
const DATE = '2026-12-03'
const card = 'rounded-2xl border-2 border-[var(--border)] bg-white p-4'
const SOURCES = [
  ['ויקיפדיה: נובי גוד', 'https://he.wikipedia.org/wiki/נובי_גוד'],
  ['כל זכות: ראש השנה האזרחית (נובי גוד, סילבסטר)', 'https://www.kolzchut.org.il/he/ראש_השנה_האזרחית_(נובי_גוד,_סילבסטר)'],
]

// Links to the rest of the cluster, shown at the bottom of every Novy God page.
export function NovyGodMore({ skip }) {
  return <nav aria-label="עוד על נובי גוד" className="mt-10 rounded-3xl border-2 border-[var(--border)] bg-[var(--postit)] p-5">
    <h2 className="mb-3 text-2xl font-bold">🎄 עוד על נובי גוד</h2>
    <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {[{ to: PATH, label: '🎄 נובי גוד: ההסבר המלא' }, { to: GREETINGS_PATH, label: '💬 ברכות לנובי גוד' }, ...TOPICS.map(t => ({ to: topicPath(t.slug), label: `${t.emoji} ${t.nav}` }))]
        .filter(l => l.to !== skip).map(l => <li key={l.to}><Link to={l.to} className="block rounded-xl border-2 border-[var(--border)] bg-white px-3 py-2 text-lg font-bold">{l.label}</Link></li>)}
    </ul>
    <h3 className="mb-2 mt-4 text-xl font-bold">🖨️ דפים להדפסה</h3>
    <ul className="flex flex-wrap gap-2">{SHEETS.map(s => <li key={s.id}><Link to={sheetPath(s.id)} className="block rounded-full border-2 border-[var(--border)] bg-white px-3 py-1 font-bold">{s.emoji} {s.he}</Link></li>)}</ul>
  </nav>
}

function Byline({ updated = '3 בדצמבר 2026' }) {
  return <p className="mb-6 text-center text-sm text-[var(--muted-foreground)]">נכתב על ידי צוות עוגה בוגה · עודכן ב־{updated}</p>
}
function Sources() {
  return <p className="mt-6 text-sm text-[var(--muted-foreground)]">מקורות להרחבה: {SOURCES.map(([l, h], i) => <span key={h}>{i > 0 && ' · '}<a className="underline" href={h} target="_blank" rel="noopener noreferrer">{l}</a></span>)}</p>
}

function Sheets({ ids, onPrint, nodes }) {
  return <section className="mb-8 rounded-3xl border-2 border-[var(--border)] bg-amber-50 p-5" aria-labelledby="sheets-h">
    <h2 id="sheets-h" className="mb-3 text-2xl font-bold sm:text-3xl">🖨️ דפים להדפסה בנושא</h2>
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{ids.map(id => { const s = SHEETS.find(x => x.id === id); return <li key={id} className="text-center">
      <button type="button" onClick={() => onPrint(id)} aria-label={'הדפסה: ' + s.he} className="w-full rounded-2xl border-2 border-[var(--border)] bg-white p-2">{nodes[id]}</button>
      <Link to={sheetPath(id)} className="mt-1 inline-block font-bold underline">{s.emoji} {s.he}</Link>
    </li> })}</ul>
  </section>
}

export default function NovyGodTopic() {
  const { slug } = useParams()
  const t = TOPICS.find(x => x.slug === slug)
  const [print, setPrint] = useState(null)
  if (!t) return <NotFound />
  const path = topicPath(t.slug), url = 'https://ugabuga.co.il' + path
  const nodes = sheetNodes({ lang: 'he', words: WORDS, year: NEXT.year })
  const howTo = t.sections.find(s => s.steps)
  const schema = [
    { '@context': 'https://schema.org', '@type': 'Article', headline: t.title, description: t.description, inLanguage: 'he', datePublished: t.date || DATE, dateModified: t.date || DATE, mainEntityOfPage: url, author: ORG, publisher: ORG, about: { '@type': 'Thing', name: 'נובי גוד', alternateName: ['Novy God', 'Новый год'] } },
    faqSchema(t.faq),
    howTo && !t.recipe ? { '@context': 'https://schema.org', '@type': 'HowTo', name: howTo.h, inLanguage: 'he', step: howTo.steps.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, text: s })) } : null,
    t.recipe ? { '@context': 'https://schema.org', '@type': 'Recipe', name: t.recipe.name, description: t.recipe.description, inLanguage: 'he', recipeCuisine: 'רוסי', recipeCategory: 'סלט', keywords: 'נובי גוד, סלט אוליבייה, סלט רוסי', recipeYield: t.recipe.yield, prepTime: t.recipe.prep, cookTime: t.recipe.cook, totalTime: t.recipe.total, author: ORG, datePublished: DATE, recipeIngredient: t.recipe.ingredients, recipeInstructions: t.recipe.steps.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, text: s })) } : null,
  ].filter(Boolean)
  return <div className="mx-auto max-w-4xl px-4 py-8 buga-fade-in" dir="rtl">
    <SEO title={t.seoTitle} description={t.description} path={path} type="article" structuredData={schema} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'חגים', href: '/holidays' }, { label: 'נובי גוד', href: PATH }, { label: t.nav }]} />
    <h1 className="mb-3 text-center text-4xl sm:text-5xl"><span aria-hidden="true">{t.emoji} </span>{t.title}</h1>
    <Byline updated={t.updated} />
    <p className="mx-auto mb-8 max-w-3xl rounded-2xl border-2 border-[var(--border)] bg-sky-50 p-4 text-lg leading-relaxed" data-quick-answer><b>בקצרה: </b>{t.quick}</p>

    {t.compare && <section className="mb-8" aria-labelledby="cmp-h">
      <h2 id="cmp-h" className="mb-3 text-2xl font-bold sm:text-3xl">נובי גוד, סילבסטר וחג המולד בטבלה אחת</h2>
      <div className="overflow-x-auto rounded-2xl border-2 border-[var(--border)] bg-white"><table className="w-full text-right text-base">
        <thead className="bg-amber-100"><tr>{COMPARE.head.map((h, i) => <th key={i} className="p-3">{h}</th>)}</tr></thead>
        <tbody>{COMPARE.rows.map(r => <tr key={r[0]} className="border-t border-[var(--border)]">{r.map((c, i) => i ? <td key={i} className="p-3">{c}</td> : <th key={i} scope="row" className="p-3">{c}</th>)}</tr>)}</tbody>
      </table></div>
    </section>}

    {/* article: text people come to read, so phones never shorten it (utils/shortIntro.js) */}
    <article>{t.sections.map(s => <section key={s.h} className="mb-8">
      <h2 className="mb-3 text-2xl font-bold sm:text-3xl">{s.h}</h2>
      {s.p?.map(p => <p key={p} className="mb-3 text-lg leading-relaxed">{p}</p>)}
      {s.list && <ul className="list-disc space-y-2 pr-6 text-lg leading-relaxed">{s.list.map(l => <li key={l}>{l}</li>)}</ul>}
      {s.steps && <ol className="list-decimal space-y-2 pr-6 text-lg leading-relaxed">{s.steps.map(l => <li key={l}>{l}</li>)}</ol>}
    </section>)}</article>

    {t.recipe && <section className="mb-8 rounded-3xl border-2 border-[var(--border)] bg-white p-5" aria-labelledby="recipe-h">
      <h2 id="recipe-h" className="mb-1 text-2xl font-bold sm:text-3xl">🥣 מתכון: {t.recipe.name}</h2>
      <p className="mb-4 text-base text-[var(--muted-foreground)]">{t.recipe.yield} · זמן כולל: {t.recipe.totalLabel}</p>
      <div className="grid gap-6 md:grid-cols-[1fr_1.4fr]">
        <div><h3 className="mb-2 text-xl font-bold">מצרכים</h3><ul className="list-disc space-y-1 pr-6 text-lg">{t.recipe.ingredients.map(i => <li key={i}>{i}</li>)}</ul></div>
        <div><h3 className="mb-2 text-xl font-bold">אופן ההכנה</h3><ol className="list-decimal space-y-2 pr-6 text-lg leading-relaxed">{t.recipe.steps.map(i => <li key={i}>{i}</li>)}</ol></div>
      </div>
      <p className="mt-4 rounded-xl bg-[var(--postit)] p-3 text-base">👧 {t.recipe.kids}</p>
    </section>}

    {t.sheets && <Sheets ids={t.sheets} nodes={nodes} onPrint={setPrint} />}
    {print && <PrintPreview title={'נובי גוד: ' + SHEETS.find(s => s.id === print).he} onClose={() => setPrint(null)}>
      <article className="buga-a4"><div className="print-art">{nodes[print]}</div><footer>עוגה בוגה · ugabuga.co.il</footer></article>
    </PrintPreview>}

    <SeoBody faq={t.faq} />
    <Sources />
    <NovyGodMore skip={path} />
  </div>
}

export function NovyGodSheetPage() {
  const { id } = useParams()
  const s = SHEETS.find(x => x.id === id), d = SHEET_PAGES[id]
  const [print, setPrint] = useState(false), [name, setName] = useState('')
  if (!s || !d) return <NotFound />
  const path = sheetPath(id)
  const nodes = sheetNodes({ lang: 'he', name: name.trim(), words: WORDS, year: NEXT.year })
  const schema = { '@context': 'https://schema.org', '@type': 'LearningResource', name: d.title, description: d.text, inLanguage: 'he', learningResourceType: ['yolka', 'ded', 'sneg'].includes(id) ? 'דף צביעה' : 'דף פעילות להדפסה', typicalAgeRange: d.age.replace('–', '-'), isAccessibleForFree: true, educationalUse: 'פעילות לחג', about: { '@type': 'Thing', name: 'נובי גוד' }, url: 'https://ugabuga.co.il' + path, author: ORG, datePublished: DATE }
  return <div className="mx-auto max-w-4xl px-4 py-8 buga-fade-in" dir="rtl">
    <SEO title={d.title} description={d.text} path={path} structuredData={schema} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'חגים', href: '/holidays' }, { label: 'נובי גוד', href: PATH }, { label: s.he }]} />
    <h1 className="mb-3 text-center text-3xl sm:text-4xl"><span aria-hidden="true">{s.emoji} </span>{d.title}</h1>
    <p className="mx-auto mb-6 max-w-3xl rounded-2xl border-2 border-[var(--border)] bg-sky-50 p-4 text-lg leading-relaxed" data-quick-answer>{d.text} <b>גילאי {d.age} · A4 · בחינם.</b></p>
    <div className="grid items-start gap-6 md:grid-cols-2">
      <div className="space-y-4">
        {['yolka', 'ded', 'sneg', 'letter', 'clock'].includes(id) && <label className="block text-center font-bold">שם הילד או הילדה (לא חובה)
          <input value={name} maxLength={24} onChange={e => setName(e.target.value)} placeholder="אפשר להשאיר ריק" className="mt-1 w-full rounded-xl border-2 border-[var(--border)] bg-white px-3 py-2 text-center font-normal" /></label>}
        <div className="text-center"><button data-print-main type="button" onClick={() => setPrint(true)} className="min-h-[52px] rounded-2xl bg-amber-600 px-6 text-xl font-bold text-white">🖨️ הדפסה או שמירה כ־PDF</button></div>
        <div className={card}><h2 className="mb-2 text-xl font-bold">איך משתמשים בדף</h2><ol className="list-decimal space-y-1 pr-6 text-lg">{d.how.map(h => <li key={h}>{h}</li>)}</ol></div>
        {id === 'talk' && <p className="text-center text-lg"><Link className="font-bold underline" to={topicPath('class-talk')}>הטקסט המלא של ההרצאה</Link></p>}
        {s.ru && <p className="text-center text-lg"><Link className="font-bold underline" to="/ru/novyj-god">אותו דף ברוסית (на русском)</Link></p>}
      </div>
      <button type="button" onClick={() => setPrint(true)} aria-label="הדפסת הדף" className="mx-auto w-full max-w-sm rounded-2xl border-2 border-[var(--border)] bg-white p-2 sketch-shadow-sm">{nodes[id]}</button>
    </div>
    {print && <PrintPreview title={d.title} onClose={() => setPrint(false)}>
      <article className="buga-a4"><div className="print-art">{nodes[id]}</div><footer>עוגה בוגה · ugabuga.co.il</footer></article>
    </PrintPreview>}
    <NovyGodMore skip={path} />
  </div>
}
