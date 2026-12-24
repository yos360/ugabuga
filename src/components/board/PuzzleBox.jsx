import { useEffect, useState } from 'react'
import { puzzleNo, todaysPuzzle } from '../../data/boardPuzzles'
import PuzzleCard from './PuzzleCard'

// The board page: today's puzzle, or the one a visitor saw in a video (/board?z=4, or typed by number).
export default function PuzzleBox({ likes, kids }) {
  const [p, setP] = useState(() => todaysPuzzle()), [n, setN] = useState(''), [msg, setMsg] = useState('')
  useEffect(() => { const q = puzzleNo(new URLSearchParams(window.location.search).get('z')); if (q) setP(q) }, [])
  const find = e => {
    e.preventDefault()
    const q = puzzleNo(n.trim()); setMsg(q ? '' : 'עוד אין חידה במספר הזה.')
    if (q) { setP(q); try { window.gtag?.('event', 'board_puzzle_video') } catch { /* ignore */ } }
  }
  return <div className="mt-6">
    <PuzzleCard key={p.id} puzzle={p} likes={likes} comments={kids(p.key)} />
    <form onSubmit={find} className="mt-3 flex flex-wrap items-center gap-2">
      <label htmlFor="pb-n" className="font-bold">🎬 ראיתם חידה בסרטון? כתבו את המספר שלה:</label>
      <input id="pb-n" inputMode="numeric" maxLength={2} value={n} onChange={e => setN(e.target.value)} className="min-h-11 w-16 rounded-xl border-2 border-slate-300 bg-white px-2 text-center text-slate-900" />
      <button className="min-h-11 rounded-full border-2 border-slate-300 bg-white px-5 font-bold text-slate-900">להציג</button>
      <span role="status">{msg}</span>
    </form>
  </div>
}
