// UGABUGA Pro for one RSVP event or one sign-up sheet (owner 16.12.2026): free up to PRO_FREE answers, Pro
// (PRO_PRICE shekels, once per event or sheet) opens more. The payment itself is checked on the server (/api/pro).
import { useEffect, useState } from 'react'
import { payVisitor } from './payVisitor'

export const PRO_FREE = 30
export const PRO_PRICE = '19.99'
const okTok = t => /^[a-f0-9]{24}$/.test(String(t || ''))

// { pro, waiting } for this code; after a payment the page comes back with ?paid=<order>, and the payment notice can
// take a few seconds, so it checks again for about a minute.
export function useProUnlock(kind, code) {
  const [st, setSt] = useState({ pro: false, waiting: false })
  useEffect(() => {
    if (!code) return
    let live = true, n = 0
    const paid = new URLSearchParams(location.search).get('paid')
    const back = okTok(paid) && new URLSearchParams(location.search).get('r') !== 'fail'
    const check = () => fetch(`/api/pro?k=${kind}&c=${encodeURIComponent(code)}${back && kind === 'rsvp' ? '&sync=1' : ''}`).then(r => r.json()).then(j => {
      if (!live) return
      if (j?.pro && (kind !== 'rsvp' || !back || j.synced === true)) { setSt({ pro: true, waiting: false }); return }
      if (back && ++n < 20) { setSt({ pro: false, waiting: true }); setTimeout(check, 3000) } else setSt({ pro: false, waiting: false })
    }).catch(() => { if (live) setSt(s => ({ ...s, waiting: false })) })
    check()
    return () => { live = false }
  }, [kind, code])
  return st
}

export async function buyPro(kind, code) {
  const r = await fetch('/api/pay', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ vid: payVisitor(), pack: `${kind}_pro`, meta: code }) })
  const j = await r.json().catch(() => null)
  if (j?.url) { location.href = j.url; return true }
  return false
}
