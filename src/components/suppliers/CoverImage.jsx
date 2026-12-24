import { useRef } from 'react'
import { coverPos, coverSrc, coverStyle, dragCover, withCoverPos } from '../../utils/coverImage'

export default function CoverImage({ url, className = '' }) {
  return <div className={`overflow-hidden ${/\babsolute\b/.test(className) ? '' : 'relative'} ${className}`}>
    <img src={coverSrc(url)} alt="" className="absolute inset-0 h-full w-full object-cover" style={coverStyle(url)} />
  </div>
}

// The same frame as on the supplier's page: drag the photo to choose what is seen.
export function CoverAdjust({ url, onChange }) {
  const frame = useRef(), img = useRef(), last = useRef(null)
  const pos = coverPos(url)
  const move = (dx, dy) => {
    const r = frame.current.getBoundingClientRect(), i = img.current
    if (i.naturalWidth) onChange(withCoverPos(url, dragCover(last.current?.pos || pos, dx, dy, { w: r.width, h: r.height, nw: i.naturalWidth, nh: i.naturalHeight })))
  }
  const down = e => { e.currentTarget.setPointerCapture(e.pointerId); last.current = { x: e.clientX, y: e.clientY, pos } }
  const drag = e => { if (last.current) move(e.clientX - last.current.x, e.clientY - last.current.y) }
  const up = () => { last.current = null }
  const key = e => {
    const d = { ArrowUp: [0, -10], ArrowDown: [0, 10], ArrowLeft: [-10, 0], ArrowRight: [10, 0] }[e.key]
    if (d) { e.preventDefault(); move(...d) }
  }
  return <div>
    <span className="mb-1 block font-bold">✋ גררו את התמונה עד שהיא יושבת טוב <span className="text-sm font-normal text-slate-500">(ככה היא תיראה בדף)</span></span>
    <div ref={frame} role="application" tabIndex={0} aria-label="כיוון התמונה הראשית: גרירה או מקשי החצים" onPointerDown={down} onPointerMove={drag} onPointerUp={up} onPointerCancel={up} onKeyDown={key}
      className="relative aspect-[16/9] w-full cursor-grab touch-none select-none overflow-hidden rounded-2xl border-2 border-slate-300 bg-slate-50 active:cursor-grabbing">
      <img ref={img} src={coverSrc(url)} alt="" draggable={false} className="pointer-events-none absolute inset-0 h-full w-full object-cover" style={coverStyle(url)} />
    </div>
    <label className="mt-2 flex items-center gap-3 font-bold">🔍 הגדלה
      <input type="range" min="1" max="3" step="0.05" value={pos.z} onChange={e => onChange(withCoverPos(url, { ...pos, z: +e.target.value }))} className="min-w-0 flex-1 accent-slate-800" />
    </label>
    <p className="mt-1 text-sm text-slate-500">בסיום לוחצים על כפתור השמירה למטה.</p>
  </div>
}
