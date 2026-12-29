import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import SEO from '../components/ui/SEO'
import Breadcrumbs from '../components/ui/Breadcrumbs'
import GiftBox from '../components/board/GiftBox'
import PuzzleBox from '../components/board/PuzzleBox'
import { BoardForm, TeamPost, useWaiting, VisitorPost, WaitingPost } from '../components/board/BoardBits'
import { boardNotes, KINDS, teamPosts } from '../data/boardPosts'
import { boardDb } from '../utils/boardDb'

// /board — the site's own board (owner, 24.12.2026): what is new every day, and ideas, requests, thank-yous and pictures from
// parents and teachers. Visitors' posts show only after the owner approves them (/admin/board).
export default function Board() {
  const [params] = useSearchParams(), start = KINDS[params.get('write')] ? params.get('write') : 'request'
  const [d, setD] = useState({ posts: [], likes: {} }), [all, setAll] = useState(false)
  const [team] = useState(() => teamPosts())
  useEffect(() => { let live = true; boardDb.list(true).then(x => live && setD(x)); return () => { live = false } }, [])
  const own = useWaiting(d.posts)
  const { people, notes } = boardNotes(d.posts, team)
  const kids = k => d.posts.filter(p => p.parent === k).reverse()
  const card = n => n.team ? <TeamPost key={'t' + n.p.to} p={n.p} likes={d.likes} comments={kids(n.p.key)} /> : <VisitorPost key={n.p.id} p={n.p} likes={d.likes} comments={kids('p' + n.p.id)} />
  return <div className="mx-auto max-w-5xl px-4 py-8" dir="rtl">
    <SEO title="הלוח של עוגה בוגה: מה חדש, הצעות ויצירות" description="חידה חדשה בכל יום, מה עלה היום לאתר, ומקום להורים ולמורים להגיב, לבקש דף או משחק, להציע רעיון ולשתף תמונה של יצירה שהכינו." path="/board" />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'הלוח' }]} />
    <h1 className="text-4xl font-black">📌 הלוח של עוגה בוגה</h1>
    <p className="mt-2 max-w-2xl text-lg leading-relaxed">מה שהורים ומורים כתבו והכינו, ומה שחדש באתר. הגיבו, בקשו דף או משחק, או שתפו משהו שהכנתם.</p>
    <GiftBox />
    {/* Four notes, and what people wrote always comes first (owner, 29.12.2026). */}
    <div className="cork mt-6 grid sm:grid-cols-2">{all ? <>{own.map(m => <WaitingPost key={m.at} m={m} />)}{people.map(card)}</> : [...own.map(m => <WaitingPost key={m.at} m={m} />), ...notes.map(card)].slice(0, 4)}</div>
    <p className="mt-4 flex flex-wrap items-center gap-3">{!all && own.length + people.length > 4 && <button type="button" onClick={() => setAll(true)} className="min-h-11 rounded-full border-2 border-slate-300 bg-white px-5 font-bold text-slate-800">עוד מהמבקרים</button>}<Link to="/new" className="inline-flex min-h-11 items-center font-bold underline">כל מה שחדש באתר ←</Link></p>
    <section aria-labelledby="bw-h" className="mt-6 rounded-3xl bg-violet-100 p-5 text-slate-900 sm:p-7">
      <h2 id="bw-h" className="mb-3 text-2xl font-black">כתבו לנו</h2>
      <BoardForm key={start} start={start} />
      <p className="text-sm">הלוח מיועד להורים ולמורים. כל הודעה נבדקת לפני שהיא מופיעה. כתבו שם פרטי בלבד, ובלי טלפון או כתובת.</p>
    </section>
    <PuzzleBox likes={d.likes} kids={kids} />
    <section aria-labelledby="bm-h" className="mt-6 rounded-3xl bg-amber-200 p-5 text-slate-900 sm:p-7">
      <h2 id="bm-h" className="text-2xl font-black">🏆 היצירה של החודש</h2>
      <p className="mt-1 max-w-3xl text-lg leading-relaxed">הכנתם חוברת, ציור, יום הולדת או שיעור? שלחו תמונה. בכל חודש אנחנו בוחרים יצירה אחת, ומי שהכין אותה מקבל את <b>חמשת הקורסים המלאים</b>: וורד, מצגות, קנבה, אקסל ופייתון, יותר מ-50 שיעורים. הסיבוב הראשון פתוח עד 31 בינואר.</p>
      <p className="mt-3 flex flex-wrap items-center gap-4"><a href="/board?write=made#bw-h" style={{ color: '#fff' }} className="inline-flex min-h-12 items-center rounded-xl bg-slate-900 px-6 text-lg font-bold">לשלוח יצירה</a><Link to="/board/rules" className="inline-flex min-h-11 items-center font-bold underline">לתקנון</Link></p>
    </section>
  </div>
}
