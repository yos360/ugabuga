// Shared pieces of the two makers: a page that fits any width on the screen, printing exact pages, copying, and saving on this device.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
export const store = { get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null') } catch { return null } }, set(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); return true } catch { return false } } }
export function Copy({ T, text, children, className = '' }) { const [ok, setOk] = useState(false); return <button type="button" className={className} onClick={async () => { try { await navigator.clipboard.writeText(text); setOk(true); setTimeout(() => setOk(false), 1800) } catch { window.prompt('', text) } }}>{ok ? T.copied : children}</button> }
export const wa = text => `https://wa.me/?text=${encodeURIComponent(text)}`
export function save(name, data) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.download = `${name.replace(/[^\p{L}\p{N} ._-]+/gu, ' ').trim()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000) }
export async function smallPicture(file, max = 320) {
  const b = await createImageBitmap(file, { imageOrientation: 'from-image' }), k = Math.min(1, max / Math.max(b.width, b.height)), c = document.createElement('canvas')
  c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); return c.toDataURL('image/png')
}
const MM = 96 / 25.4
// The page at its real size, scaled to the space there is.
export function Preview({ w, h, children }) {
  const ref = useRef(null), [k, setK] = useState(0.4)
  useLayoutEffect(() => { const f = () => ref.current && setK(Math.min(1, ref.current.clientWidth / (w * MM))); f(); const o = new ResizeObserver(f); o.observe(ref.current); return () => o.disconnect() }, [w])
  return <div ref={ref} className="ct-view" dir="ltr"><div style={{ width: w * MM * k, height: h * MM * k }}><div style={{ transform: `scale(${k})`, transformOrigin: '0 0', width: `${w}mm`, height: `${h}mm` }} dir="ltr">{children}</div></div></div>
}
// Pages that go to the printer. They are laid out off the screen first, so that each one can fit itself, and only then printed.
export function Printer({ w, h, onDone, children }) {
  const done = useRef(onDone); done.current = onDone
  useEffect(() => {
    const st = document.createElement('style'); st.textContent = `@page{size:${w}mm ${h}mm;margin:0}`; document.head.append(st); document.documentElement.classList.add('ct-printing')
    let over = false
    const end = () => { if (over) return; over = true; window.removeEventListener('afterprint', end); document.documentElement.classList.remove('ct-printing'); st.remove(); done.current() }
    const t = setTimeout(async () => { await document.fonts?.ready; await Promise.all([...document.querySelectorAll('.ct-out img')].map(i => i.decode?.().catch(() => {}))); if (over) return; window.addEventListener('afterprint', end); window.print(); setTimeout(end, 60000) }, 350)
    return () => { clearTimeout(t); over = true; window.removeEventListener('afterprint', end); document.documentElement.classList.remove('ct-printing'); st.remove() }
  }, [w, h])
  return createPortal(<div className="ct-out" dir="ltr">{children}</div>, document.body)
}
export function Looks({ T, v, set, designs, colors }) {
  return <><fieldset><legend>{T.card.design}</legend><div className="ct-chips">{designs.map(d => <button key={d} type="button" aria-pressed={v.design === d} onClick={() => set({ design: d })}>{T.designs[d]}</button>)}</div></fieldset>
    <fieldset><legend>{T.card.color}</legend><div className="ct-chips">{colors.map(([a, b], i) => <button key={a} type="button" className="ct-color" style={{ '--a': a, '--b': b }} aria-pressed={Number(v.color) === i} aria-label={T.colors[i]} title={T.colors[i]} onClick={() => set({ color: String(i) })} />)}</div></fieldset></>
}
