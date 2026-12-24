import { lazy, Suspense, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import NotFound from '../NotFound'
import { BOOKS } from '../../data/books'
import '../../learn/learn.css'

// Public-domain books to read online (owner, 16.12.2026): a hub and one page per book,
// read chapter by chapter, with print / PDF. Each book's text is its own chunk.
const HUB = { label: 'ספרייה: ספרים לקריאה חינם', href: '/books' }

export function BooksHub() {
  return <div dir="rtl" className="mx-auto max-w-3xl px-4 py-8">
    <SEO title="ספרים לקריאה אונליין בחינם: ביאליק, משלים ואגדות" path="/books"
      description="ספרים קלאסיים בעברית לקריאה חינם באתר: ביאליק, משלים, אגדות וקלאסיקות. קוראים פרק אחרי פרק, מדפיסים או שומרים כ־PDF." />
    <Breadcrumbs items={[{ label: HUB.label }]} />
    <h1 className="text-3xl font-bold">📚 ספרייה: ספרים לקריאה חינם</h1>
    <p className="mt-2 text-lg">ספרים קלאסיים שכבר אין עליהם זכויות יוצרים. קוראים כאן, פרק אחרי פרק, ואפשר להדפיס או לשמור כ־PDF.</p>
    <ul className="mt-6 grid gap-4 sm:grid-cols-2">
      {BOOKS.map(b => <li key={b.slug}>
        <Link to={`/books/${b.slug}`} className="block h-full rounded-2xl border-2 border-[var(--border)] bg-[var(--postit)] p-4 shadow-[4px_4px_0_var(--border)]">
          <span className="text-4xl" aria-hidden="true">{b.emoji}</span>
          <h2 className="mt-2 text-xl font-bold">{b.title}</h2>
          <p className="text-sm text-[var(--muted-foreground)]">{b.author} · {b.age}</p>
          <p className="mt-2">{b.blurb}</p>
        </Link>
      </li>)}
    </ul>
    <section className="mt-8"><h2 className="text-2xl font-bold">איך קוראים כאן?</h2>
      <p className="mt-2">בוחרים ספר ופרק וקוראים ישר בדף, בטלפון או במחשב, בלי הרשמה. אפשר להדפיס פרק או את כל הספר, או לשמור אותו כ־PDF ולקרוא בלי מסך.</p>
      <p className="mt-2">מחפשים משהו קצר לערב? יש לנו <Link to="/stories" className="font-bold underline">סיפורים לילדים לפני השינה</Link>, לפי גיל ונושא, וגם עם שם הילד.</p></section>
  </div>
}

const readers = {}
const readerFor = b => (readers[b.slug] ||= lazy(() => b.load().then(m => ({ default: () => <BookText book={m.default} /> }))))

export function BookPage() {
  const { slug } = useParams()
  const b = BOOKS.find(x => x.slug === slug)
  if (!b) return <NotFound />
  const Reader = readerFor(b)
  return <div dir="rtl" className="mx-auto max-w-3xl px-4 py-8">
    <SEO title={`${b.title} — ${b.author}, לקריאה חינם`} path={`/books/${b.slug}`}
      description={`${b.blurb} הספר המלא לקריאה חינם, פרק אחרי פרק, עם הדפסה ו־PDF.`} type="article" />
    <Breadcrumbs items={[HUB, { label: b.title }]} />
    <Suspense fallback={<p className="mt-6">טוען את הספר…</p>}><Reader /></Suspense>
  </div>
}

function BookText({ book }) {
  const [big, setBig] = useState(false)
  const [only, setOnly] = useState(-1) // -1 = the whole book
  const shown = useMemo(() => (only < 0 ? book.chapters : [book.chapters[only]]), [book, only])
  return <article className={big ? 'text-2xl leading-loose' : 'text-xl leading-relaxed'}>
    <header>
      <h1 className="text-3xl font-bold">{book.title}</h1>
      <p className="mt-1 text-lg">{book.author}{book.sub ? ` · ${book.sub}` : ''}</p>
      <p className="mt-3 text-base">{book.about}</p>
    </header>
    <nav className="no-print mt-4 flex flex-wrap gap-2" aria-label="פרקים">
      <button type="button" className="ln-chip" aria-pressed={only < 0} onClick={() => setOnly(-1)}>כל הספר</button>
      {book.chapters.map((c, i) => <button key={i} type="button" className="ln-chip" aria-pressed={only === i} onClick={() => setOnly(i)}>פרק {c.title}</button>)}
    </nav>
    <div className="no-print mt-3 flex flex-wrap gap-2">
      <button type="button" onClick={() => window.print()} className="min-h-[44px] rounded-xl bg-[var(--ink)] px-4 font-bold text-white">🖨️ הדפסה / PDF</button>
      <button type="button" onClick={() => setBig(v => !v)} aria-pressed={big} className="min-h-[44px] rounded-xl border-2 border-[var(--border)] px-4 font-bold">🔎 אותיות גדולות</button>
    </div>
    {shown.map(c => <section key={c.title} className="mt-8">
      <h2 className="text-2xl font-bold">פרק {c.title}</h2>
      {c.paras.map((p, j) => <p key={j} className="mt-4">{p.split(' / ').map((line, k, a) => <span key={k}>{line}{k < a.length - 1 && <br />}</span>)}</p>)}
    </section>)}
    {only >= 0 && only < book.chapters.length - 1 && <button type="button" className="no-print mt-8 min-h-[44px] rounded-xl bg-[var(--ink)] px-4 font-bold text-white" onClick={() => { setOnly(only + 1); window.scrollTo(0, 0) }}>לפרק הבא ←</button>}
    <p className="mt-10 text-sm text-[var(--muted-foreground)]">הספר בנחלת הכלל. הטקסט מתוך <a className="underline" href={book.source} target="_blank" rel="noopener">פרויקט בן־יהודה</a>.</p>
  </article>
}
