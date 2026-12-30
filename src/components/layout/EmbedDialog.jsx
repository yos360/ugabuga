import { useEffect, useRef, useState } from 'react'
import { countShare } from '../../utils/share'

// "להטמיע באתר שלי": שורת קוד אחת לכל דף שמותר להטמיע (server/embed-any.js). נפתח מתפריט השיתוף ומהעמוד /embed.
const SITE = 'https://ugabuga.co.il'
export const embedAnyCode = (path, title, h) => { const t = title.replace(/[<>"&]/g, ''); return `<iframe src="${SITE}/embed${path}" title="${t} – עוגה בוגה" width="100%" height="${h}" style="border:0;max-width:100%;border-radius:12px" loading="lazy" allow="fullscreen; clipboard-write; microphone" allowfullscreen></iframe>\n<p dir="rtl" style="font:14px/1.4 sans-serif;margin:4px 0 0"><a href="${SITE}${path}">${t}</a> – בחינם בעוגה בוגה</p>` }

export default function EmbedDialog({ path, onClose }) {
  const box = useRef(null), area = useRef(null), [h, setH] = useState(700), [ok, setOk] = useState(false)
  const [title] = useState(() => (document.querySelector('main h1')?.textContent || document.title).replace(/\s+/g, ' ').trim())
  useEffect(() => { const d = box.current; if (!d.open) d.showModal?.(); area.current?.select() }, [])
  const copy = async () => { try { await navigator.clipboard.writeText(embedAnyCode(path, title, h)) } catch { area.current.select(); document.execCommand('copy') } countShare('embed'); setOk(true); setTimeout(() => setOk(false), 2000) }
  return <dialog ref={box} onClose={onClose} onClick={e => { if (e.target === box.current) onClose() }} dir="rtl" aria-label="הטמעה באתר שלי" className="no-print m-auto w-[min(600px,calc(100%-24px))] rounded-2xl border-0 bg-white p-5 text-right text-[#222] shadow-2xl backdrop:bg-black/40">
    <button type="button" onClick={onClose} aria-label="סגירה" className="absolute end-3 top-2 grid size-10 place-items-center text-3xl leading-none">×</button>
    <h2 className="pe-10 text-2xl font-black">🧩 לשים את זה באתר שלכם</h2>
    <p className="mt-1">לאתר של הכיתה, הגן או הבלוג. בחינם, בלי הרשמה ובלי פרסומות. מעתיקים את הקוד ומדביקים בתיבת HTML.</p>
    <label className="mt-3 block font-bold">גובה <select value={h} onChange={e => setH(+e.target.value)} className="rounded-lg border-2 border-[#ddd] bg-white p-1">{[600, 700, 850, 1100].map(v => <option key={v} value={v}>{v} פיקסלים</option>)}</select></label>
    <textarea ref={area} readOnly dir="ltr" rows={5} value={embedAnyCode(path, title, h)} onFocus={e => e.target.select()} aria-label="קוד להטמעה" className="mt-2 w-full rounded-xl border-2 border-[#ddd] bg-slate-50 p-2 font-mono text-xs" />
    <div className="mt-2 flex flex-wrap gap-2">
      <button type="button" onClick={copy} className="min-h-11 rounded-xl bg-[#222] px-5 font-bold text-white">{ok ? '✓ הועתק' : '📋 העתקת הקוד'}</button>
      <a href={`/embed${path}`} target="_blank" rel="noopener" className="grid min-h-11 place-items-center rounded-xl border-2 border-[#222] px-4 font-bold">👀 איך זה נראה</a>
    </div>
    <p className="mt-2 text-sm text-[#555]">השורה הקטנה מתחת למסגרת היא הקישור אלינו. נשמח שתשאירו אותה.</p>
  </dialog>
}
