import { useEffect, useRef, useState } from 'react'
import { Picture } from '../components/home/day/parts'
import * as scenes from '../components/home/day/scenes'

// On a computer the big section pages have empty space beside their title: one of the front page's characters lives there (owner, 2.1.2027: the whole
// site like the front page). Phones never load this: there the page itself comes first (owner, 28.12.2026).
const AT = [
  [/^\/(?:classroom|tutoring|teachers|planner|vaad)\/?$/, scenes.lesson, [1000, 860], 8],
  [/^\/(?:learn|path|math|unseen)\/?$/, scenes.school, [1000, 880], 3],
  [/^\/(?:riddles|trivia|brain-games|logic-puzzles|jokes|search)\/?$/, scenes.riddle, [1000, 1000], 1],
  [/^\/(?:printables|printables\/coloring|letters|baby-names|blog)\/?$/, scenes.pencil, [1000, 820], 7],
  [/^\/(?:online-games|board-games|games|chess|sudoku)\/?$/, scenes.xo, [900, 900], 3.6],
  [/^\/(?:adults|stories|books)\/?$/, scenes.cup, [1000, 760], 1],
  [/^\/(?:holidays|birthday|start|discover|tools|gifts|food|music|travel)\/?$/, scenes.peek, [1000, 330], 2],
]
export default function HubScene({ pathname }) {
  const hit = AT.find(([re]) => re.test(pathname)), [wide, setWide] = useState(false)
  useEffect(() => { const m = window.matchMedia('(min-width: 1240px)'), f = () => setWide(m.matches); f(); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, [])
  const box = useRef(null)
  // a long title needs the room: then the character stays away
  useEffect(() => {
    const el = box.current; if (!el) return undefined
    const look = () => { const h = document.querySelector('#site-content h1'); if (!h) return; const r = document.createRange(); r.selectNodeContents(h); el.style.visibility = r.getBoundingClientRect().left < el.getBoundingClientRect().right + 14 ? 'hidden' : '' }
    const t = [0, 300, 1200].map(ms => setTimeout(look, ms)); window.addEventListener('resize', look); return () => { t.forEach(clearTimeout); window.removeEventListener('resize', look) }
  }, [pathname, wide])
  if (!hit || !wide) return null
  return <div ref={box} className="hub-pic no-print no-present" aria-hidden="true"><Picture key={pathname} scene={hit[1]} size={hit[2]} rest={hit[3]} /></div>
}
