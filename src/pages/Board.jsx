import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import SEO from '../components/ui/SEO'
import Breadcrumbs from '../components/ui/Breadcrumbs'
import PuzzleCard from '../components/board/PuzzleCard'
import { BoardForm, TeamPost, VisitorPost } from '../components/board/BoardBits'
import { KINDS, teamPosts } from '../data/boardPosts'
import { todaysPuzzle } from '../data/boardPuzzles'
import { boardDb } from '../utils/boardDb'

// /board — the site's own board (owner, 24.12.2026): what is new every day, and ideas, requests, thank-yous and pictures from
// parents and teachers. Visitors' posts show only after the owner approves them (/admin/board).
export default function Board() {
  const [params] = useSearchParams(), start = KINDS[params.get('write')] ? params.get('write') : 'request'
  const [d, setD] = useState({ posts: [], likes: {} }), [show, setShow] = useState('all')
  const [team] = useState(() => teamPosts())
  useEffect(() => { let live = true; boardDb.list(true).then(x => live && setD(x)); return () => { live = false } }, [])
  const kids = k => d.posts.filter(p => p.parent === k).reverse()
  const mine = d.posts.filter(p => p.kind !== 'comment')
  const cards = [
    ...(show === 'all' || show === 'new' ? team.map(p => [p.date + 'T00', <TeamPost key={'t' + p.to} p={p} likes={d.likes} comments={kids(p.key)} />]) : []),
    ...mine.filter(p => show === 'all' || p.kind === show).map(p => [p.at, <VisitorPost key={p.id} p={p} likes={d.likes} comments={kids('p' + p.id)} />]),
  ].sort((a, b) => (a[0] < b[0] ? 1 : a[0] > b[0] ? -1 : 0))
  const have = ['idea', 'request', 'thanks', 'made'].filter(k => mine.some(p => p.kind === k))
  const chip = (k, t) => <button key={k} type="button" aria-pressed={show === k} onClick={() => setShow(k)} className={`min-h-11 rounded-full border-2 px-4 font-bold ${show === k ? 'border-slate-900 bg-[var(--postit)] text-slate-900' : 'border-slate-300 bg-white text-slate-800'}`}>{t}</button>
  return <div className="mx-auto max-w-5xl px-4 py-8" dir="rtl">
    <SEO title="הלוח של עוגה בוגה: מה חדש, הצעות ויצירות" description="חידה חדשה בכל יום, מה עלה היום לאתר, ומקום להורים ולמורים להגיב, לבקש דף או משחק, להציע רעיון ולשתף תמונה של יצירה שהכינו." path="/board" />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'הלוח' }]} />
    <h1 className="text-4xl font-black">📌 הלוח של עוגה בוגה</h1>
    <p className="mt-2 max-w-2xl text-lg leading-relaxed">כל יום חידה חדשה, וכל מה שהוספנו לאתר. הגיבו, בקשו דף או משחק, או שתפו משהו שהכנתם.</p>
    <div className="mt-6"><PuzzleCard likes={d.likes} comments={kids(todaysPuzzle().key)} /></div>
    <section aria-labelledby="bw-h" className="mt-6 rounded-3xl bg-violet-100 p-5 text-slate-900 sm:p-7">
      <h2 id="bw-h" className="mb-3 text-2xl font-black">כתבו לנו</h2>
      <BoardForm key={start} start={start} />
      <p className="text-sm">הלוח מיועד להורים ולמורים. כל הודעה נבדקת לפני שהיא מופיעה. כתבו שם פרטי בלבד, ובלי טלפון או כתובת.</p>
    </section>
    {have.length > 0 && <div role="group" aria-label="מה להציג" className="mt-7 flex flex-wrap gap-2">{chip('all', 'הכול')}{chip('new', '✨ מה חדש')}{have.map(k => chip(k, `${KINDS[k].e} ${KINDS[k].t}`))}</div>}
    <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{cards.map(c => c[1])}</div>
  </div>
}
