import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import PuzzleCard from '../board/PuzzleCard'
import { todaysPuzzle } from '../../data/boardPuzzles'
import { TeamPost, useWaiting, VisitorPost, WaitingPost } from '../board/BoardBits'
import { KINDS, teamPosts } from '../../data/boardPosts'
import { boardDb } from '../../utils/boardDb'

// The board on the home page: the puzzle of the day, today's newest post, and the newest thing a visitor sent (until there is one, an invitation, never a zero).
export default function BoardHome() {
  const [team] = useState(() => teamPosts(Date.now(), 4).slice(0, 3)), [d, setD] = useState({ posts: [], likes: {} })
  useEffect(() => { let live = true; boardDb.list().then(x => live && setD(x)); return () => { live = false } }, [])
  const mine = d.posts.filter(p => p.kind !== 'comment'), kids = k => d.posts.filter(p => p.parent === k).slice(0, 2).reverse()
  const own = useWaiting(d.posts)
  // Always four notes: what people wrote first, then the puzzle and our own news.
  const people = [...own.map(m => <WaitingPost key={m.at} m={m} heading="h3" />), ...mine.map(p => <VisitorPost key={p.id} p={p} likes={d.likes} comments={kids('p' + p.id)} heading="h3" />)].slice(0, 3)
  return <section className="hp-sec" aria-labelledby="hp-board-h">
    <div className="hp-row-head"><h2 id="hp-board-h" className="hp-h2">📌 הלוח שלנו</h2><Link to="/board">ללוח המלא ←</Link></div>
    <div className="cork grid sm:grid-cols-2 lg:grid-cols-4">
      {people}
      <PuzzleCard likes={d.likes} comments={kids(todaysPuzzle().key)} heading="h3" />
      {team.slice(0, people.length ? 3 - people.length : 2).map(p => <TeamPost key={p.to} p={p} likes={d.likes} comments={kids(p.key)} heading="h3" />)}
      {!people.length && <div className="flex flex-col justify-center rounded-3xl bg-amber-100 p-6 text-center text-slate-900">
        <h3 className="text-2xl font-black">🏆 היצירה של החודש</h3><p className="mt-2 text-lg">הכנתם ציור, חוברת או יום הולדת? שלחו תמונה. בכל חודש יצירה אחת זוכה בחמישה קורסים מלאים.</p>
        <Link to="/board?write=made" style={{ color: '#fff' }} className="mx-auto mt-4 inline-flex min-h-12 items-center rounded-xl bg-slate-900 px-6 text-lg font-bold text-white">לשתף יצירה</Link></div>}
    </div>
    <nav aria-label="לכתוב בלוח" className="mt-4 flex flex-wrap justify-center gap-2">{Object.entries(KINDS).map(([k, v]) => <Link key={k} to={`/board?write=${k}`} className="inline-flex min-h-11 items-center rounded-full border-2 border-slate-300 bg-white px-5 font-bold text-slate-800">{v.e} {v.t}</Link>)}</nav>
  </section>
}
