import { useEffect, useRef, useState } from 'react'
import { mount, isCalm, DAY, NIGHT } from './engine'

// The pieces that every yellow and black page shares: the front page (DayPage.jsx) and home schooling (src/homeschool/).
const dark = () => typeof document !== 'undefined' && document.documentElement.dataset.theme === 'dark'
function useDark() {
  const [d, set] = useState(false)
  useEffect(() => { set(dark()); const o = new MutationObserver(() => set(dark())); o.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); return () => o.disconnect() }, [])
  return d
}

/** A canvas that plays one scene. size is its own units [w, h]; without it the scene draws in real pixels. */
export function Picture({ scene, size, night, rest, className = '', canvas }) {
  const own = useRef(null), ref = canvas || own, isDark = useDark()
  useEffect(() => { const p = night || isDark ? NIGHT : DAY; return mount(ref.current, (g, t, env) => scene(g, t, env, p), size?.[0], size?.[1], rest) }, [scene, size, night, rest, ref, isDark])
  return <canvas ref={ref} aria-hidden="true" className={'dy-pic ' + className} style={size && { aspectRatio: `${size[0]} / ${size[1]}` }} />
}

/** A line whose letters rise one after another, each time the line changes. Screen readers and search get the plain words. */
export function Say({ text, className = '', as: T = 'p' }) {
  const [go, set] = useState(false), ref = useRef(null)
  useEffect(() => { if (window.__PRERENDER__ || isCalm()) return undefined; const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { set(true); o.disconnect() } }, { threshold: .6 }); o.observe(ref.current); return () => o.disconnect() }, [])
  let n = 0
  return <T ref={ref} className={'dy-say ' + className}>{go ? <><span className="dy-sr">{text}</span><span key={text} aria-hidden="true">{text.split(' ').map((w, i) => <span key={i} className="dy-w">{(w.match(/[\d:]+|./gu) || []).map((c, j) => <i key={j} style={{ animationDelay: `${n++ * 38}ms` }}>{c}</i>)}</span>)}</span></> : text}</T>
}
