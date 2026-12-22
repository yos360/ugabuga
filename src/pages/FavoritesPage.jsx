import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../components/ui/SEO'
import { cleanFolder, describeSaved, folderLink, foldersOf, keepFolder, readFolder, moveSaved, onSavedChange, removeSaved, renameFolder, savedPages } from '../utils/savedPages'

// /favorites — "המועדפים שלי": every page saved with the ❤️ next to the breadcrumbs, newest first.
// Lives only in this browser; nothing is sent anywhere.
// Popular starting points (the pages that visitors print / play / read most) so the page is never a dead end.
const POPULAR = [
  { to: '/holidays/hanukkah/coloring', icon: '🕎', label: 'דפי צביעה לחנוכה', hint: 'להדפסה' },
  { to: '/learn/reading', icon: '📖', label: 'הבנת הנקרא לפי כיתה', hint: 'א׳–ט׳' },
  { to: '/letters/game', icon: '🔤', label: 'משחק האותיות', hint: 'לגיל הרך' },
  { to: '/printables/hebrew-letters', icon: '🖨️', label: 'דפי אותיות להדפסה', hint: 'א׳–ת׳' },
  { to: '/online-games', icon: '🎮', label: 'משחקים אונליין', hint: 'בלי הורדה' },
  { to: '/rsvp', icon: '💌', label: 'אישורי הגעה בחינם', hint: 'לאירוע' },
]
function PopularTiles({ title }) {
  return <section className="mt-8" aria-label={title}>
    <h2 className="text-center text-2xl">{title}</h2>
    <ul className="mt-3 grid gap-3 sm:grid-cols-2">{POPULAR.map(x => <li key={x.to}>
      <Link to={x.to} className="flex min-h-[56px] items-center gap-3 rounded-2xl border-2 border-[var(--border)] bg-[var(--card)] p-3 hover:border-[var(--primary)]">
        <span className="text-3xl" aria-hidden="true">{x.icon}</span>
        <span className="flex-1"><b>{x.label}</b><small className="block text-[var(--muted-foreground)]">{x.hint}</small></span>
      </Link>
    </li>)}</ul>
  </section>
}
const chip = on => `min-h-[46px] rounded-full border-2 px-4 font-bold ${on ? 'border-slate-800 bg-yellow-200 text-slate-900' : 'border-[var(--border)] bg-[var(--card)]'}`
function Row({ x, folders }) {
  const [naming, setNaming] = useState(false), [name, setName] = useState('')
  const pick = v => (v === '+' ? setNaming(true) : moveSaved(x.path, v))
  return <li className="rounded-2xl border-2 border-[var(--border)] bg-[var(--card)] p-3">
    <div className="flex items-start gap-2"><Link to={x.path} className="flex-1 hover:underline"><b>{x.title}</b>
      {x.desc && x.desc !== x.title && <small className="mt-0.5 block text-[var(--muted-foreground)]">{x.desc}</small>}</Link>
      <button type="button" onClick={() => removeSaved(x.path)} className="min-h-[44px] min-w-[44px] rounded-xl" aria-label={`הסרת ${x.title} מהמועדפים`}>✕</button></div>
    {naming ? <form className="mt-2 flex gap-2" onSubmit={e => { e.preventDefault(); if (cleanFolder(name)) moveSaved(x.path, name); setNaming(false); setName('') }}><input autoFocus value={name} maxLength={30} onChange={e => setName(e.target.value)} placeholder="שם התיקייה" aria-label="שם התיקייה החדשה" className="min-w-0 flex-1 rounded-xl border-2 border-slate-300 bg-white px-3 text-slate-900" /><button className="min-h-[44px] rounded-xl bg-slate-900 px-4 font-bold text-white">שמירה</button></form>
      : <label className="mt-2 flex items-center gap-2 text-base">📁<select value={x.folder || ''} onChange={e => pick(e.target.value)} aria-label={`התיקייה של ${x.title}`} className="min-h-[44px] flex-1 rounded-xl border-2 border-slate-300 bg-white px-2 text-slate-900"><option value="">בלי תיקייה</option>{folders.map(f => <option key={f}>{f}</option>)}<option value="+">＋ תיקייה חדשה</option></select></label>}
  </li>
}
export default function FavoritesPage() {
  const [list, setList] = useState([]), [at, setAt] = useState(''), [edit, setEdit] = useState(''), folders = foldersOf(list), open = folders.includes(at) || at === '-' ? at : '', shown = list.filter(x => !open || (open === '-' ? !x.folder : x.folder === open))
  const [got, setGot] = useState(null), [copied, setCopied] = useState('')
  useEffect(() => { setList(savedPages()); setGot(readFolder(window.location.hash)); return onSavedChange(setList) }, [])
  const send = async () => {
    const url = folderLink(open, shown, window.location.origin), text = `📁 ${open}: ${shown.length === 1 ? "דף אחד" : `${shown.length} דפים`} מעוגה בוגה`
    if (navigator.share && /Android|iPhone|iPad/i.test(navigator.userAgent)) { try { await navigator.share({ title: open, text, url }) } catch { /* closed */ } return }
    try { await navigator.clipboard.writeText(`${text}\n${url}`); setCopied('הקישור הועתק. אפשר להדביק אותו בוואטסאפ או במייל.') } catch { setCopied(url) }
  }
  // Older saves have no full title: read it from each page's prerendered <title>, once.
  useEffect(() => {
    for (const x of savedPages().filter(x => x.desc === undefined).slice(0, 30)) {
      fetch(x.path).then(r => (r.ok ? r.text() : '')).then(html => describeSaved(x.path, /<title>([^<]*)<\/title>/.exec(html)?.[1] || '')).catch(() => {})
    }
  }, [])
  return <div className="mx-auto max-w-3xl px-4 py-8" dir="rtl">
    <SEO title="המועדפים שלי" description="הדפים, המשחקים והשיעורים ששמרתם בעוגה בוגה בלחיצה על הלב." path="/favorites" noindex />
    <h1 className="text-center text-4xl sm:text-5xl"><span aria-hidden="true">❤️ </span>הקלסר שלי</h1>
    <p className="mt-2 text-center text-lg text-[var(--muted-foreground)]">כל דף באתר אפשר לשמור כאן בלחיצה על 🤍 שליד הכותרת למעלה, ולסדר בתיקיות: "כיתה ג׳", "פורים", "לשבת".</p>
    {got && <section className="mt-6 rounded-3xl border-2 border-emerald-700 bg-emerald-50 p-5 text-slate-900"><h2 className="text-2xl font-bold">📁 קיבלתם תיקייה: {got.name}</h2><ul className="mt-3 grid gap-2 sm:grid-cols-2">{got.pages.map(x => <li key={x.path}><Link to={x.path} className="flex min-h-[48px] items-center rounded-xl border-2 border-slate-300 bg-white px-3 font-bold">{x.title}</Link></li>)}</ul><button type="button" className="mt-4 min-h-[50px] rounded-xl bg-emerald-700 px-5 font-bold text-white" onClick={() => { keepFolder(got); setAt(got.name); setGot(null); window.history.replaceState(window.history.state, '', '/favorites') }}>שמירה בקלסר שלי</button></section>}
    {list.length ? <>
      {folders.length > 0 && <div className="mt-6 flex flex-wrap justify-center gap-2" role="group" aria-label="תיקיות"><button type="button" aria-pressed={!open} className={chip(!open)} onClick={() => setAt('')}>הכול ({list.length})</button>{folders.map(f => <button key={f} type="button" aria-pressed={open === f} className={chip(open === f)} onClick={() => { setAt(f); setEdit('') }}>📁 {f} ({list.filter(x => x.folder === f).length})</button>)}{list.some(x => !x.folder) && <button type="button" aria-pressed={open === '-'} className={chip(open === '-')} onClick={() => setAt('-')}>בלי תיקייה</button>}</div>}
      {open && open !== '-' && (edit ? <form className="mx-auto mt-3 flex max-w-sm gap-2" onSubmit={e => { e.preventDefault(); const n = cleanFolder(edit); renameFolder(open, n); setAt(n); setEdit('') }}><input value={edit} maxLength={30} onChange={e => setEdit(e.target.value)} aria-label="שם חדש לתיקייה" className="min-w-0 flex-1 rounded-xl border-2 border-slate-300 bg-white px-3 text-slate-900" /><button className="min-h-[44px] rounded-xl bg-slate-900 px-4 font-bold text-white">שמירה</button></form>
        : <p className="mt-3 text-center"><button type="button" className="min-h-[48px] rounded-xl bg-emerald-700 px-5 font-bold text-white" onClick={send}>🔗 שליחת התיקייה בקישור</button><button type="button" className="min-h-[44px] px-3 font-bold underline" onClick={() => setEdit(open)}>שינוי שם</button><button type="button" className="min-h-[44px] px-3 font-bold underline" onClick={() => { renameFolder(open, ''); setAt('') }}>פירוק התיקייה (הדפים נשארים)</button></p>)}
      {copied && <p role="status" className="mt-2 break-all text-center font-bold">{copied}</p>}
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">{shown.map(x => <Row key={x.path} x={x} folders={folders} />)}</ul></>
      : <div className="mt-8 rounded-3xl border-2 border-dashed border-[var(--border)] p-8 text-center">
        <p className="text-5xl" aria-hidden="true">🤍</p>
        <p className="mt-2 text-lg">עוד לא שמרתם כלום. מצאתם דף, משחק או שיעור שאהבתם? לחצו על הלב שליד הכותרת שלו.</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2"><Link to="/learn" className="ln-chip">📚 לומדים</Link><Link to="/games" className="ln-chip">🎮 משחקים</Link><Link to="/printables" className="ln-chip">🖨️ להדפסה</Link></div>
      </div>}
    <PopularTiles title={list.length ? 'עוד דפים שכדאי לשמור' : 'הכי פופולרי באתר עכשיו'} />
    <p className="mt-6 text-center text-sm text-[var(--muted-foreground)]">המועדפים נשמרים רק בדפדפן הזה. <Link to="/games" className="underline">המשחקים שסימנתם בלב</Link> נמצאים בעמוד המשחקים.</p>
  </div>
}
