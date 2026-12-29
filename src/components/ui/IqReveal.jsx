import { useEffect, useRef, useState } from 'react'
import { rise, setSound, soundOn } from '../../utils/revealSound'

// The moment before the result (owner, 29.12.2026): five seconds of rising music, with a mute button and a way to skip it, and then the
// free score range. With "reduce motion" on the device nothing moves and it takes two seconds.
const LINES = ['בודקים את התשובות שלכם', 'שאלות קשות שוות יותר', 'מחפשים את התחום החזק שלכם']
export default function IqReveal({ onDone }) {
  const [i, setI] = useState(0), [on, setOn] = useState(soundOn), stop = useRef(() => {}), box = useRef(null), done = useRef(onDone)
  const [secs] = useState(() => (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 2 : 5))
  useEffect(() => {
    if (soundOn()) stop.current = rise(secs)
    box.current?.scrollIntoView({ block: 'center' })
    const a = setInterval(() => setI(n => Math.min(n + 1, 2)), secs * 1000 / 3), b = setTimeout(() => { stop.current = () => {}; done.current() }, secs * 1000)
    return () => { clearInterval(a); clearTimeout(b); stop.current() }
  }, [secs])
  const flip = () => { const n = !on; setSound(n); setOn(n); if (!n) { stop.current(); stop.current = () => {} } }
  return <div ref={box} role="status" className="relative mx-auto max-w-xl rounded-3xl border-2 border-slate-800 bg-[var(--postit)] p-6 text-center text-slate-900 sketch-shadow">
    <button type="button" onClick={flip} aria-pressed={on} aria-label="מוזיקה" className="absolute start-3 top-3 h-11 w-11 rounded-xl border-2 border-slate-800 bg-white text-xl">{on ? '🔊' : '🔇'}</button>
    <p aria-hidden="true" className="text-7xl font-black" style={{ transform: `scale(${1 + i * 0.18})`, transition: secs > 2 ? 'transform 1.4s ease-out' : 'none' }}>?</p>
    <p className="mt-4 text-xl font-black">{LINES[i]}…</p>
    <div aria-hidden="true" className="mx-auto mt-4 h-3 max-w-xs overflow-hidden rounded-full border-2 border-slate-800 bg-white"><div className="h-full bg-orange-600" style={{ width: `${(i + 1) * 33.4}%`, transition: secs > 2 ? 'width 1.6s linear' : 'none' }} /></div>
    <button type="button" onClick={onDone} className="mt-5 rounded-xl border-2 border-slate-800 bg-white px-5 py-2 font-black">להראות עכשיו</button>
  </div>
}
