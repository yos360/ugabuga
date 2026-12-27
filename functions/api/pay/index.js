// POST /api/pay { pack, meta } → creates an order and returns { url } (our checkout page with Tranzila's form inside).
// GET  /api/pay?o=<token> → { status, pack, meta } — the product page unlocks only when status is 'paid'.
// The card is typed in Tranzila's frame only; the site never sees it. Tranzila then calls /api/pay/notify.
import { PACKS, TERMINAL, tokenOk } from './_packs.js'
const token = () => [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join('')
async function hash(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(buf)].slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('')
}
// "שני דברים באותו מחיר" (owner 27.12.2026): a paid IQ score carries one more test with its own score. The second order's
// code comes from the first one and is the table's key, so it can exist only once. It is a "paid" order of 0 shekels, like
// the board's gifts, so it never counts as income, and it brings no third test.
export async function retestToken(o) {
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('iq-retest|' + o)))
  return [...h].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join('')
}
const json = (b, status = 200) => Response.json(b, { status, headers: { 'cache-control': 'no-store' } })
async function retest(b, env, request) {
  if (!tokenOk(b.rt)) return json({ ok: false, error: 'order' }, 400)
  const first = await env.DB.prepare("SELECT 1 x FROM ug_orders WHERE token = ? AND pack = 'iq' AND status = 'paid' AND sum != '0'").bind(b.rt).first()
  if (!first) return json({ ok: false, error: 'order' }, 404)
  let m = null
  try { m = JSON.parse(b.meta) } catch { /* refused below */ }
  if (!m || typeof m !== 'object' || !Number.isFinite(m.iq) || typeof m.seed !== 'string' || !PACKS.iq.meta(b.meta)) return json({ ok: false, error: 'meta' }, 400)
  const t = await retestToken(b.rt), now = Math.floor(Date.now() / 1000)
  const r = await env.DB.prepare("INSERT OR IGNORE INTO ug_orders (token, ts, pack, sum, meta, v, country, tv, status, paid_ts) VALUES (?, ?, 'iq', '0', ?, 'retest', ?, '', 'paid', ?)")
    .bind(t, now, JSON.stringify({ ...m, rt: b.rt }), request.cf?.country || '', now).run()
  return r.meta?.changes > 0 ? json({ ok: true, order: t }) : json({ ok: false, error: 'used', order: t }, 409)
}
export async function onRequestPost({ request, env }) {
  let b = {}
  try { b = await request.json() } catch { return Response.json({ ok: false }, { status: 400 }) }
  if (b?.rt !== undefined) return retest(b, env, request)
  const p = PACKS[b.pack]
  if (!p || (b.pack === 'test' && b.k !== 'owner-check')) return Response.json({ ok: false, error: 'pack' }, { status: 400 })
  const meta = typeof b.meta === 'string' ? b.meta : ''
  if (!p.meta(meta)) return Response.json({ ok: false, error: 'meta' }, { status: 400 })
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
  const r = await env.DB.prepare('SELECT status, pack, meta, ts, sum FROM ug_orders WHERE token = ?').bind(o).first()
  if (!r) return Response.json({ ok: false }, { status: 404 })
  const paid = r.status === 'paid'
  // The IQ score: is the second test still waiting, or the other test's result, for the comparison.
  let again = {}
  if (paid && r.pack === 'iq') {
    const metaOf = async t => (await env.DB.prepare("SELECT meta FROM ug_orders WHERE token = ? AND pack = 'iq' AND status = 'paid'").bind(t).first())?.meta || ''
    let rt = ''
    try { rt = JSON.parse(r.meta).rt } catch { /* an old order */ }
    if (r.sum !== '0') { const t = await retestToken(o), m = await metaOf(t); again = { retest: m ? { order: t, meta: m } : 'open' } }
    else if (tokenOk(rt)) again = { first: await metaOf(rt) }
  }
  return Response.json({ ok: true, ...again, status: r.status, pack: r.pack, ts: r.ts, page: PACKS[r.pack]?.page || '/', meta: paid ? r.meta : '' }, { headers: { 'cache-control': 'no-store' } })
}
