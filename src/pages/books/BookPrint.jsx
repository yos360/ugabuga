import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { chapterName, isVerse } from '../../books/text'
import { SheetView, Answers } from './Sheet'
import { sheetFor, wholeSheet } from './sheets'

// What goes to paper: a chapter, the whole book, one worksheet, all of them, or the sheet about the whole book. It lives outside the page
// (body.bk-printing hides everything else), so a long book is laid out only when somebody asked to print it.
const Text = ({ c, title }) => <section className="bk-pch"><h2>{title}</h2>{c.paras.map((p, i) => p.startsWith('## ') ? <h3 key={i}>{p.slice(3)}</h3>
  : <p key={i} className={isVerse(p) ? 'is-verse' : undefined}>{isVerse(p) ? p.split('\n').map((l, k) => <span key={k}>{k > 0 && <br />}{l.startsWith('§') ? <b>{l.slice(1)}</b> : l}</span>) : p}</p>)}</section>

export default function BookPrint({ b, chapters, at, job, onDone }) {
  useEffect(() => {
    let done = false
    const finish = () => { if (!done) { done = true; document.body.classList.remove('bk-printing'); onDone() } }
    document.body.classList.add('bk-printing')
    const t = setTimeout(() => { window.addEventListener('afterprint', finish, { once: true }); window.print() }, 350)
    return () => { clearTimeout(t); window.removeEventListener('afterprint', finish); document.body.classList.remove('bk-printing') }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const { what, answers } = job, one = chapters.length === 1, thing = b.set ? (b.kind === 'poem' ? 'השיר' : b.kind === 'fable' ? 'המשל' : 'הסיפור') : 'הפרק'
  const name = i => (one ? b.title : chapterName(chapters[i], i))
  const head = t => <header className="bk-phead"><p>{b.title} · {b.author}</p><h2>{t}</h2></header>
  const sheet = i => <SheetView key={i} s={sheetFor(b, chapters, i)} thing={thing} head={head(`דף עבודה${one ? '' : `: ${name(i)}`}`)} />
  const all = chapters.map((_, i) => i)
  return createPortal(<div className="bk-paper" dir="rtl" lang="he">
    {what === 'chapter' && <>{head('')}<Text c={chapters[at]} title={name(at)} /></>}
    {what === 'book' && <><div className="bk-cover"><span>{b.emoji}</span><h1>{b.title}</h1><p>{b.author}</p>{b.tr && <p>תרגום: {b.tr}</p>}</div>{all.map(i => <Text key={i} c={chapters[i]} title={name(i)} />)}</>}
    {what === 'sheet' && <>{sheet(at)}{answers && <Answers s={sheetFor(b, chapters, at)} />}</>}
    {what === 'allSheets' && <>{all.map(sheet)}{answers && <div className="bk-allans">{all.map(i => <Answers key={i} s={sheetFor(b, chapters, i)} title={name(i)} />)}</div>}</>}
    {what === 'bookSheet' && <SheetView s={wholeSheet(b, chapters)} thing={thing} whole answers={answers} head={head('דף עבודה: כל הספר')} />}
    <footer>עוגה בוגה · ugabuga.co.il/books/{b.slug} · הטקסט בנחלת הכלל, מתוך פרויקט בן־יהודה</footer>
  </div>, document.body)
}
