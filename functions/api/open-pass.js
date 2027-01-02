// POST /api/open-pass { pack } → { ok, url }: a free pass while "פתוח לכולם" runs (owner 2.1.2027, src/data/openNow.js).
// It is a "paid" order of 0 shekels, like the gift of the board, so the course or the brain room opens exactly as for a buyer;
// reports of income leave sum '0' out. No email, no name. At most 12 passes a day from one address.
import { openPack } from '../../src/data/openNow.js'
import { accessLink, slugForPack } from './course/_access.js'
const json = (o, status = 200) => Response.json(o, { status, headers: { 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } })
const token = () => [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join('')
async function who(env, request) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${env.HASH_SALT || 'ug'}|open|${request.headers.get('cf-connecting-ip') || ''}`))
  return [...new Uint8Array(buf)].slice(0, 3).map(b => b.toString(16).padStart(2, '0')).join('')
}
export const DAILY = 12
export async function onRequestPost({ request, env }) {
  let b = {}
  try { b = await request.json() } catch { return json({ ok: false }, 400) }
  const pack = String(b.pack || '')
  if (!openPack(pack)) return json({ ok: false, error: 'closed' }, 409)
  try {
    const now = Math.floor(Date.now() / 1000), tv = await who(env, request)
    const n = await env.DB.prepare("SELECT COUNT(*) n FROM ug_orders WHERE v = 'open' AND tv = ? AND ts > ?").bind(tv, now - 86400).first()
    if ((n?.n || 0) >= DAILY) return json({ ok: false, error: 'many' }, 429)
    const o = token()
    await env.DB.prepare("INSERT INTO ug_orders (token, ts, pack, sum, meta, v, country, tv, status, paid_ts) VALUES (?, ?, ?, '0', '', 'open', ?, ?, 'paid', ?)").bind(o, now, pack, request.cf?.country || '', tv, now).run()
    const origin = new URL(request.url).origin
    return json({ ok: true, url: pack === 'brain' ? `${origin}/brain/?paid=${o}` : accessLink(origin, slugForPack(pack), o) })
  } catch { return json({ ok: false, error: 'network' }, 503) }
}
