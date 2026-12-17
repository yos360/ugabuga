// POST /api/pay { pack, meta } → creates an order and returns { url } (our checkout page with Tranzila's form inside).
// GET  /api/pay?o=<token> → { status, pack, meta } — the product page unlocks only when status is 'paid'.
// The card is typed in Tranzila's frame only; the site never sees it. Tranzila then calls /api/pay/notify.
import { PACKS, TERMINAL, tokenOk, CAREER_REPORT, careerCheckoutUnavailable } from './_packs.js'
const token = () => [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join('')
async function hash(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(buf)].slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('')
}
export async function onRequestPost({ request, env }) {
  let b = {}
  try { b = await request.json() } catch { return Response.json({ ok: false }, { status: 400 }) }
  const p = PACKS[b.pack]
  if (!p || (b.pack === 'test' && b.k !== 'owner-check')) return Response.json({ ok: false, error: 'pack' }, { status: 400 })
  const meta = typeof b.meta === 'string' ? b.meta : ''
  if (!p.meta(meta)) return Response.json({ ok: false, error: 'meta' }, { status: 400 })
  // A new Career order must not be created until provider-authenticated confirmation is configured.
  if (b.pack === CAREER_REPORT) return careerCheckoutUnavailable()
  const now = Math.floor(Date.now() / 1000), t = token()
  const v = await hash(`ug|${request.headers.get('cf-connecting-ip') || ''}`)
  const many = await env.DB.prepare('SELECT COUNT(*) n FROM ug_orders WHERE v = ? AND ts > ?').bind(v, now - 3600).first()
  if ((many?.n || 0) >= 12) return Response.json({ ok: false, error: 'slow' }, { status: 429 })
  // tv = the visitor code the owner report shows (first 6 of the browser's daily id), so a payment has a visitor name.
  const tv = /^[0-9a-f]{6}$/.test(String(b.vid || '')) ? b.vid : ''
  await env.DB.prepare('INSERT INTO ug_orders (token, ts, pack, sum, meta, v, country, tv) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').bind(t, now, b.pack, p.sum, meta, v, request.cf?.country || '', tv).run()
  return Response.json({ ok: true, order: t, url: `${new URL(request.url).origin}/api/pay/go?o=${t}` })
}
export function payUrl(origin, t, p) {
  const q = new URLSearchParams({
    sum: p.sum, currency: '1', cred_type: '1', tranmode: 'A', lang: 'il', nologo: '1', google_pay: '1', apple_pay: '1',
    trBgColor: 'fffaf0', trTextColor: '1f2937', trButtonColor: 'f97316',
    pdesc: `עוגה בוגה - ${p.name}`, order: t,
    success_url_address: `${origin}/api/pay/back?o=${t}&r=ok`,
    fail_url_address: `${origin}/api/pay/back?o=${t}&r=fail`,
    notify_url_address: `${origin}/api/pay/notify?o=${t}`,
  })
  return `https://directng.tranzila.com/${TERMINAL}/iframenew.php?${q}`
}
export async function onRequestGet({ request, env }) {
  const o = new URL(request.url).searchParams.get('o') || ''
  if (!tokenOk(o)) return Response.json({ ok: false }, { status: 400 })
  const r = await env.DB.prepare('SELECT status, pack, meta, ts FROM ug_orders WHERE token = ?').bind(o).first()
  if (!r) return Response.json({ ok: false }, { status: 404 })
  if (r.pack === CAREER_REPORT) return careerCheckoutUnavailable()
  const paid = r.status === 'paid'
  return Response.json({ ok: true, status: r.status, pack: r.pack, page: PACKS[r.pack]?.page || '/', meta: paid ? r.meta : '' }, { headers: { 'cache-control': 'no-store' } })
}
