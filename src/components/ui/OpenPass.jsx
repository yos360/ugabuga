import { useState } from 'react'
import { OPEN_DAY } from '../../data/openNow'

// The button of "פתוח לכולם" (owner 2.1.2027, src/data/openNow.js): one press opens the whole thing, free, with no email.
export default function OpenPass({ pack, label, className = 'cr-btn' }) {
  const [msg, setMsg] = useState('')
  const go = async () => {
    setMsg('פותחים…')
    try {
      const j = await (await fetch('/api/open-pass', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ pack }) })).json()
      if (j?.url) { location.href = j.url; return }
    } catch { /* below */ }
    setMsg('משהו לא עבד. נסו שוב בעוד רגע.')
  }
  return <>
    <button type="button" className={className} onClick={go}>🏡 {label}</button>
    {msg && <p role="status">{msg}</p>}
    <p className="text-sm">פתוח לכולם בחינם עד {OPEN_DAY}. בלי תשלום, בלי כרטיס ובלי מייל. מה שפתחתם נשאר שלכם גם אחר כך.</p>
  </>
}
