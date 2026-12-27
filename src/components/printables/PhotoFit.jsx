// The calendar photo: drag it, zoom in and out, choose how tall the strip is (owner, 27.12.2026: "play with the position, crop included").
// Used by src/pages/printables/CalendarPrint.jsx. The same file as Thinkabara src/calendar/PhotoFit.jsx: change one, copy to the other.
// pos: fx, fy = where the photo sits (0 = left/top, .5 = middle, 1 = right/bottom), z = 1 fills the strip, below 1 shows more of the photo.
import { useRef } from 'react'

export const PHOTO_START = { fx: .5, fy: .5, z: 1, h: 0 }
export const Z_MAX = 4
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

export const measurePhoto = src => new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok({ src, iw: i.width, ih: i.height }); i.onerror = bad; i.src = src })
// The smallest useful zoom: the whole photo is inside the strip.
export const wholeZoom = (p, w, h) => Math.min(w / p.iw, h / p.ih) / Math.max(w / p.iw, h / p.ih)
export function photoBox(p, pos, x, y, w, h) {
  const s = Math.max(w / p.iw, h / p.ih) * pos.z, dw = p.iw * s, dh = p.ih * s
  return { x: x + (w - dw) * pos.fx, y: y + (h - dh) * pos.fy, dw, dh }
}
// Moving the photo by dx, dy (in sheet units) under a fixed strip.
export function movePhoto(p, pos, w, h, dx, dy) {
  const b = photoBox(p, pos, 0, 0, w, h), gx = w - b.dw, gy = h - b.dh
  return { ...pos, fx: Math.abs(gx) < .5 ? pos.fx : clamp(pos.fx + dx / gx, 0, 1), fy: Math.abs(gy) < .5 ? pos.fy : clamp(pos.fy + dy / gy, 0, 1) }
}

export function FitPhoto({ photo, pos, setPos, x, y, w, h, id, rx = 16, line = 2, label }) {
  const b = photoBox(photo, pos, x, y, w, h), pts = useRef(new Map()), min = wholeZoom(photo, w, h)
  const now = useRef(pos); now.current = pos
  const down = e => { e.currentTarget.setPointerCapture?.(e.pointerId); pts.current.set(e.pointerId, [e.clientX, e.clientY]) }
  const up = e => pts.current.delete(e.pointerId)
  const move = e => {
    const was = pts.current.get(e.pointerId)
    if (!was) return
    const k = 1 / (e.currentTarget.getScreenCTM()?.a || 1), others = [...pts.current].filter(([i]) => i !== e.pointerId).map(([, v]) => v)
    pts.current.set(e.pointerId, [e.clientX, e.clientY])
    let next = now.current
    if (others.length) { // two fingers: zoom
      const d = (a, c) => Math.hypot(a[0] - c[0], a[1] - c[1]) || 1
      next = { ...next, z: clamp(next.z * d([e.clientX, e.clientY], others[0]) / d(was, others[0]), min, Z_MAX) }
    } else next = movePhoto(photo, next, w, h, (e.clientX - was[0]) * k, (e.clientY - was[1]) * k)
    now.current = next; setPos(next)
  }
  const key = e => {
    const d = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key]
    if (d) { e.preventDefault(); setPos(movePhoto(photo, pos, w, h, d[0], d[1])) }
  }
  const live = setPos ? { onPointerDown: down, onPointerMove: move, onPointerUp: up, onPointerCancel: up, onKeyDown: key, tabIndex: 0, role: 'img', 'aria-label': label, style: { cursor: 'grab', touchAction: 'none' } } : {}
  return <g>
    <clipPath id={id}><rect x={x} y={y} width={w} height={h} rx={rx} /></clipPath>
    <image href={photo.src} x={b.x} y={b.y} width={b.dw} height={b.dh} preserveAspectRatio="none" clipPath={`url(#${id})`} />
    <rect x={x} y={y} width={w} height={h} rx={rx} fill="none" stroke="#222" strokeWidth={line} />
    {setPos && <rect x={x} y={y} width={w} height={h} rx={rx} fill="transparent" {...live} />}
  </g>
}

const T = {
  en: ['Drag the photo to move it.', 'Zoom', 'Photo height', 'Fill', 'Whole photo', 'Start over'],
  es: ['Arrastra la foto para moverla.', 'Zoom', 'Altura de la foto', 'Llenar', 'Foto entera', 'Restablecer'],
  pt: ['Arraste a foto para movê-la.', 'Zoom', 'Altura da foto', 'Preencher', 'Foto inteira', 'Recomeçar'],
  fr: ['Faites glisser la photo pour la déplacer.', 'Zoom', 'Hauteur de la photo', 'Remplir', 'Photo entière', 'Réinitialiser'],
  de: ['Zieh das Foto, um es zu verschieben.', 'Zoom', 'Höhe des Fotos', 'Füllen', 'Ganzes Foto', 'Zurücksetzen'],
  it: ['Trascina la foto per spostarla.', 'Zoom', 'Altezza della foto', 'Riempi', 'Foto intera', 'Ripristina'],
  he: ['גוררים את התמונה כדי להזיז אותה.', 'הגדלה והקטנה', 'גובה התמונה', 'למלא', 'כל התמונה', 'מההתחלה'],
}
export const photoText = lang => T[lang] || T.en

export function PhotoControls({ photo, pos, setPos, w, h, minH, maxH, lang = 'en', btn = 'btn secondary' }) {
  const t = photoText(lang), min = wholeZoom(photo, w, h), set = k => e => setPos({ ...pos, [k]: +e.target.value })
  const row = (label, k, lo, hi, step, value, off) => <label style={{ display: 'grid', gap: 2, fontWeight: 700, opacity: off ? .45 : 1 }}><span>{label}</span><input type="range" min={lo} max={hi} step={step} value={value} disabled={off} onChange={set(k)} style={{ direction: 'ltr', width: '100%', minHeight: 32, padding: 0 }} /></label>
  return <div role="group" aria-label={t[0]} style={{ display: 'grid', gap: 8, margin: '6px 0 12px' }}>
    <small>✋ {t[0]}</small>
    {/* The strip itself, next to the sliders: what is seen here is what gets printed. */}
    <svg viewBox={`-2 -2 ${w + 4} ${h + 4}`} style={{ width: '100%', display: 'block', background: '#fff', borderRadius: 10 }}><FitPhoto photo={photo} pos={pos} setPos={setPos} x={0} y={0} w={w} h={h} id="photo-fit-strip" rx={w / 45} line={w / 350} label={t[0]} /></svg>
    {row(t[1], 'z', min, Z_MAX, 'any', clamp(pos.z, min, Z_MAX), false)}
    {row(t[2], 'h', minH, maxH, 1, h, false)}
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
      <button type="button" className={btn} onClick={() => setPos({ ...pos, z: 1 })}>{t[3]}</button>
      <button type="button" className={btn} onClick={() => setPos({ ...pos, z: min, fx: .5, fy: .5 })}>{t[4]}</button>
      <button type="button" className={btn} onClick={() => setPos(PHOTO_START)}>{t[5]}</button>
    </div>
  </div>
}
