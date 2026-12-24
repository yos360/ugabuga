// POST /api/board-gift { t, big, email, adult } → the gift of an approved post on the board (owner, 24.12.2026; rules: /board/rules).
// small: the video studio without a watermark for 30 days. big: the creation of the month, five full courses.
// A gift is a "paid" order of 0 shekels, so every page that opens for a buyer opens for it too; reports of income leave sum '0' out.
import { PACKS } from './pay/_packs.js'
import { accessLink, slugForPack } from './course/_access.js'
export const PRIZE = ['course_word', 'course_slides', 'course_canva', 'course_excel', 'course_python']
const json = (o, status = 200) => Response.json(o, { status, headers: { 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } })
const token = () => [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join('')
async function take(env, t, big, undo = false) {
  const key = env.SUPABASE_SERVICE_ROLE_KEY
  const r = await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/board_gift_take`, { method: 'POST', headers: { apikey: key, ...(key.startsWith('eyJ') ? { Authorization: `Bearer ${key}` } : {}), 'Content-Type': 'application/json' }, body: JSON.stringify({ p_token: t, p_big: big, p_undo: undo }), signal: AbortSignal.timeout(9000) })
  if (!r.ok) throw new Error('service')
  return (await r.json()) === true
}
export async function onRequestPost({ request, env }) {
  let b = {}
  try { b = await request.json() } catch { return json({ ok: false }, 400) }
  const big = b.big === true, email = String(b.email || '').trim().toLowerCase()
  if (!/^[a-f0-9]{24}$/.test(b.t || '') || b.adult !== true) return json({ ok: false, error: 'bad_request' }, 400)
  if (big && !(email.length <= 120 && /^[^@\s<>]+@[^@\s<>]+\.[^@\s<>]{2,}$/.test(email))) return json({ ok: false, error: 'email' }, 400)
  try { if (!await take(env, b.t, big)) return json({ ok: false, error: 'no_gift' }, 409) } catch { return json({ ok: false, error: 'network' }, 503) }
  const now = Math.floor(Date.now() / 1000), orders = (big ? PRIZE : ['videostudio']).map(pack => ({ pack, o: token() }))
  try {
    await env.DB.batch(orders.map(({ pack, o }) => env.DB.prepare("INSERT INTO ug_orders (token, ts, pack, sum, meta, v, country, tv, status, paid_ts, email) VALUES (?, ?, ?, '0', ?, 'gift', ?, '', 'paid', ?, ?)").bind(o, now, pack, pack === 'videostudio' ? 'studio' : '', request.cf?.country || '', now, big ? email : '')))
  } catch { await take(env, b.t, big, true).catch(() => {}); return json({ ok: false, error: 'network' }, 503) }
  const origin = new URL(request.url).origin
  return json(big ? { ok: true, courses: orders.map(({ pack, o }) => ({ name: PACKS[pack].name, url: accessLink(origin, slugForPack(pack), o) })) } : { ok: true, order: orders[0].o })
}
