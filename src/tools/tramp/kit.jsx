// Small helpers of בוגה טרמפ: calls to /api/group/carpool, what this device remembers, sharing and dialogs.
import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

export async function call(kind, a, args = {}) {
  let res, data = null
  try { res = await fetch(`/api/group/${kind}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ a, ...args }) }) } catch { throw Object.assign(new Error('network'), { code: 'network' }) }
  try { data = await res.json() } catch { /* not JSON */ }
  if (!res.ok || !data || data.error) { const code = data?.error || (res.status === 404 ? 'not_installed' : 'network'); throw Object.assign(new Error(code), { code }) }
  return data
}
export const errorText = code => ({
  not_installed: 'הכלי עוד בהכנה אצלנו. נסו שוב קצת מאוחר יותר.', not_found: 'לא מצאנו את הדף. אולי הקישור נחתך.', not_owner: 'רק מי שיצר את הלוח יכול לשנות אותו.', rate_limited: 'יותר מדי פעולות בזמן קצר. נסו שוב בעוד כמה דקות.', title_required: 'כתבו שם ללוח.', bad_token: 'משהו השתבש במכשיר הזה. רעננו את הדף.',
  no_links: 'אי אפשר להוסיף קישורים. טקסט בלבד, בבקשה.', no_contact: 'אי אפשר לכתוב כאן מספר טלפון.', inappropriate: 'יש כאן מילים שלא מתאימות לאתר משפחתי.', busy: 'כמה משפחות מעדכנות עכשיו יחד. נסו שוב.', too_big: 'יותר מדי טקסט.',
}[code] || 'משהו השתבש בחיבור. נסו שוב בעוד רגע.')
const read = (k, f) => { try { return JSON.parse(localStorage.getItem(k)) ?? f } catch { return f } }
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* private mode */ } }
export const newToken = () => [...crypto.getRandomValues(new Uint8Array(18))].map(x => 'abcdefghijkmnopqrstuvwxyz23456789'[x % 33]).join('')
export const memory = {
  owned: () => read('ug-tramp-owned', []), ownerToken: (_, code) => read('ug-tramp-owned', []).find(x => x.code === code)?.token || null,
  rememberOwned: (_, code, token, title) => write('ug-tramp-owned', [{ code, token, title }, ...read('ug-tramp-owned', []).filter(x => x.code !== code)].slice(0, 30)),
  forgetOwned: (_, code) => write('ug-tramp-owned', read('ug-tramp-owned', []).filter(x => x.code !== code)),
  deviceToken: () => { let t = read('ug-tramp-device', ''); if (!t) { t = newToken(); write('ug-tramp-device', t) } return t },
  get: (k, f) => read('ug-' + k, f), set: (k, v) => write('ug-' + k, v),
}
export function secretFromHash(kind, code) {
  const m = /[#&]k=([\w-]{12,80})/.exec(location.hash)
  if (!m) return null
  memory.rememberOwned(kind, code, m[1], '')
  history.replaceState(history.state, '', location.pathname + location.search)
  return m[1]
}
export const codeFromUrl = () => { const c = new URLSearchParams(location.search).get('c') || ''; return /^[a-z0-9]{6,16}$/.test(c) ? c : null }
export const origin = () => location.origin
export const formatDate = (iso, o = { weekday: 'long', day: 'numeric', month: 'long' }) => new Date(iso + 'T12:00:00Z').toLocaleDateString('he-IL', { ...o, timeZone: 'UTC' })
export const shortDate = iso => { const d = new Date(iso + 'T12:00:00Z'); return `יום ${['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'][d.getUTCDay()]}, ${d.getUTCDate()}.${d.getUTCMonth() + 1}` }

export function useToast() {
  const [toast, setToast] = useState(null), timer = useRef()
  const show = useCallback((text, tone = 'ok') => { clearTimeout(timer.current); setToast({ text, tone }); timer.current = setTimeout(() => setToast(null), 3200) }, [])
  return [toast && createPortal(<div role="status" dir="rtl" className={`fixed inset-x-4 bottom-6 z-[80] mx-auto max-w-md rounded-2xl px-4 py-3 text-center font-bold text-white shadow-lg ${toast.tone === 'err' ? 'bg-rose-600' : 'bg-slate-900'}`}>{toast.text}</div>, document.body), show]
}
export async function copyText(text, show, ok = 'הועתק ✓') { try { await navigator.clipboard.writeText(text); show?.(ok) } catch { show?.(text) } }
export function ShareButtons({ text, link, subject, show }) {
  const full = `${text}\n${link}`, cls = 'inline-flex min-h-[48px] items-center rounded-xl border-2 px-4 font-bold no-underline'
  return <div className="flex flex-wrap gap-2">
    <a href={`https://wa.me/?text=${encodeURIComponent(full)}`} target="_blank" rel="noopener noreferrer" className={`${cls} border-[#1fa855] bg-[#1fa855] text-white`}>וואטסאפ</a>
    <a href={`sms:?&body=${encodeURIComponent(full)}`} className={`${cls} border-slate-800 bg-white text-slate-900`}>הודעת SMS</a>
    <a href={`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(full)}`} className={`${cls} border-slate-300 bg-white text-slate-900`}>מייל</a>
    <button type="button" onClick={() => copyText(link, show, 'הקישור הועתק ✓')} className={`${cls} border-slate-300 bg-white text-slate-900`}>🔗 העתקת הקישור</button></div>
}
export function LinkQr({ link }) {
  const [svg, setSvg] = useState(''), [open, setOpen] = useState(false)
  useEffect(() => { if (open) import('qrcode').then(({ default: Q }) => Q.toString(link, { type: 'svg', margin: 1 })).then(setSvg).catch(() => {}) }, [link, open])
  return <details className="mt-3" onToggle={e => setOpen(e.currentTarget.open)}><summary className="cursor-pointer font-bold">קוד QR של הלוח</summary>{svg && <div className="mx-auto mt-2 w-44" dangerouslySetInnerHTML={{ __html: svg }} />}</details>
}
export function Stepper({ label, value, onChange, min, max }) {
  const b = 'grid h-11 w-11 place-items-center rounded-full border-2 border-slate-800 text-2xl font-bold disabled:opacity-30'
  return <div className="flex items-center justify-between gap-2 rounded-xl border-2 border-slate-200 bg-white px-3 py-1.5"><span className="font-bold">{label}</span><span className="flex items-center gap-1"><button type="button" className={b} disabled={value <= min} aria-label={`פחות: ${label}`} onClick={() => onChange(value - 1)}>−</button><output className="w-8 text-center text-xl font-black">{value}</output><button type="button" className={b} disabled={value >= max} aria-label={`יותר: ${label}`} onClick={() => onChange(value + 1)}>+</button></span></div>
}
export function ConfirmDialog({ title, text, yes, onYes, onClose }) {
  return createPortal(<div className="cp" dir="rtl"><div className="cp-dlg" onClick={onClose}><div role="alertdialog" aria-modal="true" aria-label={title} onClick={e => e.stopPropagation()}><h2>{title}</h2><p>{text}</p><button type="button" className="cp-btn red" onClick={onYes}>{yes}</button><button type="button" autoFocus className="cp-btn" onClick={onClose}>ביטול</button></div></div></div>, document.body)
}
export const ErrorPanel = ({ text, code, home, homeLabel }) => <div className="mx-auto max-w-lg py-10 text-center"><p className="text-5xl">🔍</p><p className="mt-3 text-xl font-bold">{text || errorText(code)}</p><a href={home} className="cp-btn mt-6 no-underline">{homeLabel}</a></div>
export const Loading = ({ text }) => <p className="py-16 text-center text-xl font-bold" aria-live="polite">{text}</p>
export const MyItems = ({ items, href, label }) => items.length ? <section><h2>{label}</h2><ul className="mt-2 grid list-none gap-2 p-0 sm:grid-cols-2">{items.map(x => <li key={x.code}><a href={href(x)} className="flex min-h-[48px] items-center rounded-2xl border-2 border-[#eadccb] bg-white px-4 font-bold text-slate-900 no-underline">{x.title || 'לוח הסעות'}</a></li>)}</ul></section> : null
export const OrganizerTools = ({ manageLink, onDelete, show }) => <div className="mt-4 space-y-2 text-[16px]"><p>רוצים לערוך גם מטלפון אחר? <button type="button" className="font-bold underline" onClick={() => copyText(manageLink, show, 'קישור הניהול הועתק ✓ שמרו אותו לעצמכם')}>🔑 העתקת קישור הניהול הפרטי</button></p><button type="button" onClick={onDelete} className="min-h-[44px] text-rose-700 underline">🗑️ מחיקת הלוח</button></div>
export function usePolling(load, ms, on) {
  useEffect(() => { if (!on) return; const f = () => { if (document.visibilityState === 'visible') load() }, t = setInterval(f, ms); document.addEventListener('visibilitychange', f); return () => { clearInterval(t); document.removeEventListener('visibilitychange', f) } }, [load, ms, on])
}
