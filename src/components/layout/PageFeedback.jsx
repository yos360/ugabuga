import { useEffect, useRef } from 'react'
import { recordHelpful } from './RecentActivity'
import '../../rate-us.js'

// The quiet "did it help?" row at the end of a page: one tap, then an optional line to us (src/rate-us.js, owner 29.12.2026).
// The tap is also counted per page in the owner's report, as before. Hidden when printing and in classroom mode.
const kindOf = p => /^\/(?:online-games|games|brain-games|logic-puzzles|sudoku)\//.test(p) ? 'game' : /^\/(?:stories|books)\//.test(p) ? 'story' : 'page'
export default function PageFeedback({ pathname }) {
  const row = useRef(null)
  useEffect(() => {
    const el = row.current, onRated = e => recordHelpful(e.detail.vote, pathname)
    el?.addEventListener('rated', onRated)
    return () => el?.removeEventListener('rated', onRated)
  }, [pathname])
  return <div ref={row} className="no-print no-present px-4 pb-5 pt-2" dir="rtl"><rate-us kind={kindOf(pathname)} path={pathname} /></div>
}
