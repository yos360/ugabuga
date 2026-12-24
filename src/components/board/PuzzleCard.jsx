import { useEffect, useState } from 'react'
import { todaysPuzzle } from '../../data/boardPuzzles'
import { isLocalHost } from '../../utils/liveActivity'
import { pollCall, pollCounts } from '../../utils/pollDb'
import { dayKey, streak } from '../../skill/skill'
import { BoardForm, Comments, LikeButton } from './BoardBits'

// חידת היום: four answers, one tap. Then the right answer, what others chose, and a place to say how you solved it (owner, 24.12.2026).
// Votes use the poll functions of the home page's daily question; one vote per browser.
const STORE = 'buga-puzzles', DAYS = 'buga-puzzle-days'
const read = k => { try { return JSON.parse(localStorage.getItem(k) || '{}') || {} } catch { return {} } }
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* private mode */ } }

export default function PuzzleCard({ comments = [], likes = {}, heading: H = 'h2', puzzle = null }) {
  const [today] = useState(() => todaysPuzzle()), p = puzzle || today, [mine, setMine] = useState(null), [counts, setCounts] = useState(null), [open, setOpen] = useState(false)
  const local = typeof location !== 'undefined' && isLocalHost(location.hostname)
  useEffect(() => { const had = read(STORE)[p.id]; if (had != null) setMine(had) }, [p])
  useEffect(() => {
    if (mine === null || local) return
    let live = true
    pollCall('poll_results', { p_poll: p.id }).then(d => { if (live && d) setCounts(c => c || pollCounts(d, 4)) })
    return () => { live = false }
  }, [mine, p, local])
  const vote = i => {
    if (mine !== null) return
    write(STORE, { ...read(STORE), [p.id]: i }); write(DAYS, { ...read(DAYS), [dayKey()]: i }); setMine(i)
    if (local) { setCounts([0, 1, 2, 3].map(k => (k === i ? 1 : 0))); return }
    pollCall('poll_vote', { p_poll: p.id, p_choice: i, p_visitor: crypto.randomUUID() }).then(d => { if (d) setCounts(pollCounts(d, 4)) })
    try { window.gtag?.('event', 'board_puzzle', { right: i === p.ok ? 1 : 0 }) } catch { /* ignore */ }
  }
  const total = counts ? counts.reduce((a, b) => a + b, 0) : 0, run = mine === null ? 0 : streak(read(DAYS))
  const text = `🧠 ${p.text}\n${p.opts.map((o, i) => `${i + 1}\uFE0F\u20E3 ${o}`).join('   ')}\nמה התשובה שלכם?\nhttps://ugabuga.co.il/board?z=${p.no}`
  return <article id="puzzle" className="flex h-full flex-col rounded-3xl border-2 border-violet-700 bg-white p-5 text-slate-900">
    <p className="text-sm font-bold text-violet-800">🧠 {p === today ? 'חידת היום, ' : 'חידה '}מספר {p.no}{/, \?$/.test(p.text) ? ': מה בא אחר כך?' : ''}</p>
    <H className="mt-2 text-2xl font-black leading-snug">{p.text}</H>
    <div role="group" aria-label="בחרו תשובה" className={`mt-3 grid gap-2 ${mine === null ? 'grid-cols-2' : ''}`}>{p.opts.map((o, i) => mine === null
      ? <button key={i} type="button" onClick={() => vote(i)} className="min-h-14 rounded-xl border-2 border-slate-300 bg-slate-50 px-3 text-lg font-bold hover:border-violet-500 hover:bg-violet-50">{o}</button>
      : <div key={i} className={`relative overflow-hidden rounded-xl border-2 px-3 py-2 ${i === p.ok ? 'border-emerald-700 font-bold' : 'border-slate-200'}`}>
          <span aria-hidden="true" className={`absolute inset-y-0 right-0 ${i === p.ok ? 'bg-emerald-100' : 'bg-slate-100'}`} style={{ width: `${total ? Math.round(counts[i] / total * 100) : 0}%` }} />
          <span className="relative flex justify-between gap-2"><span>{o}{i === p.ok ? ' ✓' : i === mine ? ' (התשובה שלכם)' : ''}</span>{total > 0 && <b>{Math.round(counts[i] / total * 100)}%</b>}</span></div>)}</div>
    {mine !== null && <div role="status">
      <p className="mt-3 rounded-xl bg-amber-100 px-3 py-2 leading-relaxed"><b>{mine === p.ok ? '✅ נכון! ' : `התשובה היא ${p.opts[p.ok]}. `}</b>{p.why}</p>
      <p className="mt-2 text-sm">{total > 1 ? `ענו עד עכשיו ${total} · ` : total === 1 ? 'אתם הראשונים שענו · ' : ''}{run > 1 ? `🔥 ${run} ימים ברצף · ` : ''}חידה חדשה מחר</p>
    </div>}
    {mine !== null && <Comments list={comments} />}
    {mine !== null && <div className="mt-auto flex flex-wrap gap-2 pt-3">
      <LikeButton k={p.key} n={likes[p.key]} />
      {!open && <button type="button" onClick={() => setOpen(true)} className="min-h-11 rounded-full border-2 border-slate-300 bg-white px-4 font-bold">💬 איך פתרתם?</button>}
      <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center rounded-full border-2 border-slate-300 bg-white px-4 font-bold">📣 לשאול חבר</a></div>}
    {open && <div className="mt-3"><BoardForm parent={p.key} ask="איך הגעתם לתשובה?" /></div>}
  </article>
}
