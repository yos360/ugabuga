import { useCallback, useEffect, useRef, useState } from 'react'
import './full-screen-game.css'

// ⛶ "מסך מלא" for a game that sits inside an article page (owner 22.12.2026): only the board, none of the text around it.
// The game is laid over the whole window and enlarged to fit; the browser's own full screen is added where it exists
// (iPhone has none, there the overlay alone does the job). Esc and ✕ leave it. The game keeps its state.
export default function FullScreenGame({ children, className = '' }) {
  const box = useRef(null), inner = useRef(null)
  const [on, setOn] = useState(false)
  const leave = useCallback(() => {
    setOn(false)
    try { if (document.fullscreenElement) void document.exitFullscreen().catch(() => {}) } catch { /* already out */ }
  }, [])
  const enter = () => {
    setOn(true)
    try { void document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {}) } catch { /* the overlay is enough */ }
  }
  useEffect(() => {
    if (!on) return undefined
    const html = document.documentElement, el = inner.current
    let timer = 0, seen = 0
    const fit = () => {
      el.style.zoom = ''
      const w = window.innerWidth - 16, h = window.innerHeight - 60
      let z = Math.min(w / el.scrollWidth, h / el.scrollHeight, 2.2)
      if (z < 0.88) z = Math.min(1, w / el.scrollWidth) // a much taller game scrolls, its buttons stay big
      seen = el.scrollHeight
      el.style.zoom = Math.abs(z - 1) > 0.03 ? z.toFixed(3) : ''
    }
    const again = () => { clearTimeout(timer); timer = setTimeout(() => { if (Math.abs(el.scrollHeight - seen) > 40) fit() }, 260) }
    const onKey = e => { if (e.key === 'Escape') leave() }
    const onFs = () => { if (document.fullscreenElement) setTimeout(fit, 120); else leave() }
    html.classList.add('fsg-open')
    fit()
    const late = setTimeout(fit, 350)
    const watch = new MutationObserver(again)
    watch.observe(el, { childList: true, subtree: true })
    window.addEventListener('resize', fit); window.addEventListener('keydown', onKey); document.addEventListener('fullscreenchange', onFs)
    return () => {
      clearTimeout(late); clearTimeout(timer); watch.disconnect(); html.classList.remove('fsg-open'); el.style.zoom = ''
      window.removeEventListener('resize', fit); window.removeEventListener('keydown', onKey); document.removeEventListener('fullscreenchange', onFs)
    }
  }, [on, leave])
  return <div ref={box} className={`fsg ${on ? 'is-on' : ''} ${className}`}>
    <div className="fsg-bar no-print">{on
      ? <button type="button" className="fsg-exit" onClick={leave}>✕ יציאה ממסך מלא</button>
      : <button type="button" className="fsg-btn" onClick={enter}>⛶ מסך מלא</button>}</div>
    <div ref={inner} className="fsg-in">{children}</div>
  </div>
}
