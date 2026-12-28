import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import NotFound from '../NotFound'
import { BOOKS } from '../../data/books'
import { bare, chapterName, pieces, wordsIn } from '../../books/text'
import StoryReader from '../stories/StoryReader'
import BookPrint from './BookPrint'
import { SheetView } from './Sheet'
import { sheetFor, wholeSheet } from './sheets'
import '../../learn/learn.css'
import '../stories/stories.css'
import './books.css'

// Public-domain books (owner, 16.12.2026 and 28.12.2026: "all the books without copyright, with work on every chapter and on the whole book").
// The list and the texts are built by scripts/books/ingest.py; a book enters only when its author and its translator died before 1956.
const HUB = { label: 'ספרייה: ספרים לקריאה חינם', href: '/books' }
const STAGES = [['', 'הכול'], ['y', 'יסודי'], ['h', 'חטיבת ביניים'], ['t', 'תיכון']]
const KINDS = [['', 'כל הסוגים'], ['prose', 'סיפורים ורומנים'], ['poem', 'שירה'], ['play', 'מחזות'], ['fable', 'משלים']]
const STAGE = Object.fromEntries(STAGES)
const SIGN = { prose: 'פרקים', poem: 'שירים', play: 'חלקים', fable: 'משלים' }
const unit = b => (b.set ? (b.kind === 'prose' ? 'סיפורים' : SIGN[b.kind]) : b.kind === 'poem' ? 'שירים' : SIGN[b.kind])
const hours = min => (min < 60 ? `כ־${min} דקות קריאה` : `כ־${Math.round(min / 60)} שעות קריאה`)
const flat = s => bare(s).replace(/["'׳״]/g, '')

export function BooksHub() {
  const [params, setParams] = useSearchParams()
  const stage = params.get('stage') || '', kind = params.get('kind') || '', school = params.get('school') === '1', [q, setQ] = useState('')
  const set = (k, v) => { const next = new URLSearchParams(params); if (v) next.set(k, v); else next.delete(k); setParams(next, { replace: true }) }
  const list = BOOKS.filter(b => (!stage || b.stage === stage) && (!kind || b.kind === kind) && (!school || b.school) && (!q || flat(`${b.title} ${b.author} ${b.tr || ''} ${b.school || ''}`).includes(flat(q.trim()))))
  const chip = (on, label, go) => <button key={label} type="button" className="ln-chip" aria-pressed={on} onClick={go}>{label}</button>
  return <div dir="rtl" className="mx-auto max-w-5xl px-4 py-8">
    <SEO title={`${BOOKS.length} ספרים לקריאה חינם, עם דפי עבודה לכל פרק`} path="/books"
      description="ספרים קלאסיים בעברית בלי זכויות יוצרים: ביאליק, רחל, שלום עליכם, אנדרסן, ז׳ול ורן ועוד. קוראים, מקשיבים, ומדפיסים פרק, ספר או דפי עבודה." />
    <Breadcrumbs items={[{ label: HUB.label }]} />
    <h1 className="text-3xl font-bold">📚 ספרייה: ספרים לקריאה חינם</h1>
    <p className="mt-2 text-lg">{BOOKS.length} ספרים קלאסיים שכבר אין עליהם זכויות יוצרים. קוראים כאן או מקשיבים להקראה, ומדפיסים פרק אחד, ספר שלם או דף עבודה.</p>
    <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="לפי גיל">{STAGES.map(([k, l]) => chip(stage === k, l, () => set('stage', k)))}
      {chip(school, '🎓 בתוכנית הלימודים', () => set('school', school ? '' : '1'))}</div>
    <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="לפי סוג">{KINDS.map(([k, l]) => chip(kind === k, l, () => set('kind', k)))}</div>
    <label className="mt-3 block font-bold">חיפוש ספר או סופר
      <input type="search" value={q} onChange={e => setQ(e.target.value)} className="mt-1 block min-h-[48px] w-full max-w-md rounded-xl border-2 border-[var(--border)] bg-[var(--card)] px-3" /></label>
    <p className="mt-3" role="status">{list.length} ספרים</p>
    <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {list.map(b => <li key={b.slug}>
        <Link to={`/books/${b.slug}`} className="block h-full rounded-2xl border-2 border-[var(--border)] bg-[var(--postit)] p-4 shadow-[4px_4px_0_var(--border)]">
          <span className="text-4xl" aria-hidden="true">{b.emoji}</span>
          <h2 className="mt-2 text-xl font-bold">{b.title}</h2>
          <p className="text-sm">{b.author} · {STAGE[b.stage]}{b.n > 1 ? ` · ${b.n} ${unit(b)}` : ''}</p>
          <p className="mt-2">{b.blurb}</p>
          {b.school && <p className="mt-2 text-sm font-bold">🎓 בתוכנית הלימודים</p>}
        </Link>
      </li>)}
    </ul>
    <section className="mt-8 max-w-3xl"><h2 className="text-2xl font-bold">איך קוראים כאן?</h2>
      <p className="mt-2">בוחרים ספר ופרק וקוראים ישר בדף, בטלפון או במחשב, בלי הרשמה. לכל פרק יש דף עבודה עם תשובות, ויש גם דף עבודה לספר כולו. כפתור ההקראה משתמש בקול של המכשיר.</p>
      <p className="mt-2">„בתוכנית הלימודים” פירושו שהיצירה, או חלק מהאוסף, מופיעה ברשימות של משרד החינוך לספרות. הרשימות מתעדכנות, ולכן כדאי לשאול את המורה מה נלמד השנה.</p>
      <p className="mt-2">הספרים נכתבו לפני עשרות ומאות שנים. השפה גבוהה, ובחלקם יש מילים ודעות של התקופה שהיום לא היינו כותבים. שווה לדבר על זה עם הילדים.</p>
      <p className="mt-2">מחפשים משהו קצר לערב? יש לנו <Link to="/stories" className="font-bold underline">סיפורים לילדים לפני השינה</Link>, לפי גיל ונושא, וגם עם שם הילד.</p></section>
  </div>
}

const texts = {}
const loadText = slug => (texts[slug] ||= fetch(`/books-data/${slug}.json`).then(r => { if (!r.ok) throw new Error(r.status); return r.json() }).catch(e => { delete texts[slug]; throw e }))

export function BookPage() {
  const { slug } = useParams(), b = BOOKS.find(x => x.slug === slug)
  const [text, setText] = useState(null), [failed, setFailed] = useState(false)
  useEffect(() => {
    if (!b) return undefined
    let live = true
    loadText(b.slug).then(t => live && setText(t)).catch(() => live && setFailed(true))
    return () => { live = false }
  }, [b])
  if (!b) return <NotFound />
  return <div dir="rtl" className="mx-auto max-w-3xl px-4 py-8">
    <SEO title={`${b.title} — ${b.author}: לקריאה חינם ודפי עבודה`} path={`/books/${b.slug}`} type="article"
      description={`${b.blurb} הטקסט המלא לקריאה ולהדפסה, הקראה ודפי עבודה עם תשובות.`} />
    <div className="no-print"><Breadcrumbs items={[HUB, { label: b.title }]} /></div>
    <header className="bk-head">
      <h1 className="text-3xl font-bold">{b.emoji} {b.title}</h1>
      <p className="mt-1 text-lg">{b.author}{b.tr ? ` · תרגום: ${b.tr}` : ''}</p>
      <p className="mt-3">{b.blurb}</p>
      <p className="mt-2 text-sm">{STAGE[b.stage]} · {b.n > 1 ? `${b.n} ${unit(b)} · ` : ''}{hours(b.min)}</p>
      {b.school && <p className="mt-2 rounded-xl bg-[var(--postit)] p-3 text-sm"><b>🎓 בתוכנית הלימודים:</b> {b.school}</p>}
    </header>
    {failed ? <p className="mt-6 font-bold" role="alert">הספר לא נטען. <button type="button" className="underline" onClick={() => location.reload()}>לנסות שוב</button></p>
      : text && text.slug === b.slug ? <BookText key={b.slug} b={b} text={text} /> : <p className="mt-6">טוען את הספר…</p>}
  </div>
}

const saved = slug => { try { return Number(localStorage.getItem(`buga-book:${slug}`)) || 0 } catch { return 0 } }
const words = { icon: '🔊', play: 'הקריאו לי את הפרק', done: '✅ סוף הפרק', name: 'הקראת הפרק' }

function BookText({ b, text }) {
  const ch = text.chapters, [params, setParams] = useSearchParams()
  const at = Math.min(ch.length, Math.max(1, Number(params.get('p')) || 1)) - 1, c = ch[at]
  const [big, setBig] = useState(false), [job, setJob] = useState(null), [answers, setAnswers] = useState(false), [now, setNow] = useState(null)
  const [last] = useState(() => (typeof window === 'undefined' || window.__PRERENDER__ ? 0 : saved(b.slug))), [follow, setFollow] = useState(false), [auto, setAuto] = useState(false), top = useRef(null)
  const go = (n, keep = false) => {
    setAuto(keep); setNow(null)
    const next = new URLSearchParams(params); if (n) next.set('p', n + 1); else next.delete('p')
    setParams(next, { replace: true, preventScrollReset: true })
    try { localStorage.setItem(`buga-book:${b.slug}`, String(n)) } catch { /* private mode */ }
    requestAnimationFrame(() => top.current?.scrollIntoView({ block: 'start' }))
  }
  const cut = useMemo(() => c.paras.map(p => pieces(p)), [c]), sheet = useMemo(() => sheetFor(b, ch, at), [b, ch, at])
  const total = useMemo(() => ch.reduce((n, x) => n + wordsIn(x.paras), 0), [ch])
  const pages = Math.max(1, Math.round(total / 380)), one = ch.length === 1, thing = b.set ? (b.kind === 'poem' ? 'השיר' : b.kind === 'fable' ? 'המשל' : 'הסיפור') : 'הפרק'
  const parts = useMemo(() => { const out = []; ch.forEach((x, i) => { const g = out.at(-1); if (g && g.part === x.part) g.items.push(i); else out.push({ part: x.part, items: [i] }) }); return out }, [ch])
  useEffect(() => { if (now) document.querySelector('.bk-text .st-now')?.scrollIntoView({ block: 'center', behavior: 'smooth' }) }, [now])
  const opts = g => g.items.map(i => <option key={i} value={i}>{b.set ? ch[i].title : chapterName({ title: ch[i].title }, i)}</option>)
  const print = what => () => setJob({ what, answers })
  const btn = 'min-h-[48px] rounded-xl border-2 border-[var(--border)] bg-[var(--card)] px-3 py-2 text-right font-bold'
  return <>
    {job && <BookPrint b={b} chapters={ch} at={at} job={job} onDone={() => setJob(null)} />}
    <div className="no-print">
      {!one && <div className="mt-4 flex flex-wrap items-end gap-2">
        <label className="grow font-bold">{b.set ? 'בוחרים' : 'בוחרים פרק'}
          <select value={at} onChange={e => go(Number(e.target.value))} className="mt-1 block min-h-[48px] w-full rounded-xl border-2 border-[var(--border)] bg-[var(--card)] px-3">
            {parts.map((g, i) => (g.part ? <optgroup key={i} label={g.part}>{opts(g)}</optgroup> : opts(g)))}
          </select></label>
        {last > 0 && last < ch.length && last !== at && <button type="button" className="ln-chip" onClick={() => go(last)}>🔖 להמשיך מאיפה שעצרתי</button>}
      </div>}
      <section className="bk-print mt-4" aria-labelledby="bk-print">
        <h2 id="bk-print" className="text-xl font-bold">🖨️ מה מדפיסים?</h2>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {!one && <button type="button" className={btn} onClick={print('chapter')}>📄 {thing} הזה</button>}
          <button type="button" className={btn} onClick={print('book')}>📚 {one ? thing : 'כל הספר'} <small>(כ־{pages} עמודים)</small></button>
          {!one && <button type="button" className={btn} onClick={print('sheet')}>✏️ דף עבודה: {thing} הזה</button>}
          <button type="button" className={btn} onClick={print(one ? 'sheet' : 'bookSheet')}>✏️ {one ? 'דף עבודה' : 'דף עבודה: כל הספר'}</button>
          {!one && <button type="button" className={btn} onClick={print('allSheets')}>🗂️ דפי עבודה לכל {unit(b) === 'חלקים' ? 'החלקים' : `ה${unit(b)}`} <small>(כ־{ch.length * 2} עמודים)</small></button>}
        </div>
        <label className="mt-2 flex min-h-[44px] items-center gap-2"><input type="checkbox" className="h-5 w-5" checked={answers} onChange={e => setAnswers(e.target.checked)} /> להוסיף דף תשובות למורה ולהורים</label>
      </section>
    </div>
    <div ref={top} className="bk-top" />
    <article className={`bk-text bk-${b.kind} ${big ? 'is-big' : ''} mt-6`}>
      {!one && <h2 className="text-2xl font-bold">{chapterName(c, at)}</h2>}
      <div className="no-print mt-3">
        <StoryReader key={`${b.slug}:${at}`} title={bare(one ? b.title : c.title)} paragraphs={c.paras} split={pieces} words={{ ...words, play: `הקריאו לי את ${thing}`, done: `✅ סוף ${thing}` }} first="calm" goodnight={at === ch.length - 1 ? 'סוף.' : `סוף ${thing}.`} onSentence={setNow}
          auto={auto} onDone={() => { if (follow && at < ch.length - 1) go(at + 1, true) }} />
        <div className="mb-3 flex flex-wrap gap-2">
          {!one && <button type="button" className="ln-chip" aria-pressed={follow} onClick={() => setFollow(v => !v)}>⏭️ להקריא ברצף, אחד אחרי השני</button>}
          <button type="button" className="ln-chip" aria-pressed={big} onClick={() => setBig(v => !v)}>🔎 אותיות גדולות</button>
        </div>
      </div>
      {cut.map((list, p) => {
        const raw = c.paras[p], verse = raw.includes('\n'), says = raw.startsWith('§')
        const body = list.map((s, k) => <span key={k} className={`${now?.p === p && now.s === k ? 'st-now ' : ''}${says && k === 0 ? 'bk-who' : ''}` || undefined}>{s}{verse ? (k < list.length - 1 ? <br /> : null) : ' '}</span>)
        return raw.startsWith('## ') ? <h3 key={p} className="mt-6 text-xl font-bold">{body}</h3> : <p key={p}>{body}</p>
      })}
    </article>
    <nav className="no-print mt-8 flex flex-wrap gap-2" aria-label="מעבר בין פרקים">
      {at > 0 && <button type="button" className="ln-btn alt" onClick={() => go(at - 1)}>→ הקודם</button>}
      {at < ch.length - 1 && <button type="button" className="ln-btn" onClick={() => go(at + 1)}>הבא: {bare(ch[at + 1].title).slice(0, 34)} ←</button>}
    </nav>
    <details className="no-print bk-sheet mt-8"><summary>✏️ דף העבודה של {thing}, על המסך</summary><SheetView s={sheet} thing={thing} answers={answers} screen /></details>
    {!one && at === ch.length - 1 && <details className="no-print bk-sheet mt-3"><summary>✏️ דף עבודה לכל הספר</summary><SheetView s={wholeSheet(b, ch)} thing={thing} answers={answers} screen whole /></details>}
    <p className="mt-10 text-sm">הספר בנחלת הכלל: {b.author}{b.died ? ` (שנת פטירה ${b.died})` : ''}{b.tr ? `, תרגום ${b.tr}${b.trDied ? ` (שנת פטירה ${b.trDied})` : ''}` : ''}. הטקסט: מתנדבי <a className="underline" href={text.source} target="_blank" rel="noopener">פרויקט בן־יהודה</a>. דפי העבודה: עוגה בוגה.</p>
  </>
}
