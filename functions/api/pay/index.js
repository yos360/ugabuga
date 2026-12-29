// POST /api/pay { pack, meta } → creates an order and returns { url } (our checkout page with Tranzila's form inside).
// GET  /api/pay?o=<token> → { status, pack, meta } — the product page unlocks only when status is 'paid'.
// The card is typed in Tranzila's frame only; the site never sees it. Tranzila then calls /api/pay/notify.
import { BRAIN_IQ, IQ_UPGRADE } from '../../../src/utils/iqReport.js'
import { PACKS, TERMINAL, tokenOk } from './_packs.js'
const token = () => [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join('')
async function hash(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(buf)].slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('')
}
// The second test (owner 27.12.2026): it comes with the 5-shekel choice, iq2, and with every score that was sold for 3.90. The second order's
// code comes from the first one and is the table's key, so it can exist only once. It is a "paid" order of 0 shekels, like
// the board's gifts, so it never counts as income, and it brings no third test.
const derived = async text => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join('')
export const retestToken = o => derived('iq-retest|' + o)
const IQ = ['iq', 'iq2', 'iq10'], HAS_RETEST = "(pack = 'iq2' OR (pack = 'iq' AND sum = '3.90'))", hasRetest = r => r.pack === 'iq2' || (r.pack === 'iq' && r.sum === '3.90')
// Ten tests: the buyer's own score and nine more behind one link, /iq-test?gift=<code>. The code is an order of 0 shekels
// (pack 'iqg') that never tells whose it is; each test taken with it is one more 0-shekel order with a fixed key, 1 to 9.
export const GIFTS = 9
export const giftToken = o => derived('iq-gift|' + o)
// How many tests a code holds is kept in its own row (meta); the packs of ten came before that and hold nine.
const sizeOf = r => { const n = Number(r?.meta); return n >= 1 && n <= GIFTS ? n : GIFTS }
export async function makeGift(env, o, n, ts) {
  const code = await giftToken(o)
  await env.DB.prepare("INSERT OR IGNORE INTO ug_orders (token, ts, pack, sum, meta, v, country, tv, status, paid_ts) VALUES (?, ?, 'iqg', '0', ?, 'gift', '', '', 'paid', ?)").bind(code, ts, String(n), ts).run()
  return code
}
const giftUsed = async (env, code, n) => { const k = await Promise.all(Array.from({ length: n }, (_, i) => derived(`iq-gift|${code}|${i + 1}`))), r = await env.DB.prepare(`SELECT COUNT(*) n FROM ug_orders WHERE token IN (${k.map(() => '?').join(',')})`).bind(...k).first(); return { k, used: r?.n || 0 } }
const goodMeta = s => { try { const m = JSON.parse(s); return m && typeof m === 'object' && Number.isFinite(m.iq) && typeof m.seed === 'string' && PACKS.iq.meta(s) ? m : null } catch { return null } }
async function gift(b, env, request) {
  if (!tokenOk(b.gt)) return json({ ok: false, error: 'order' }, 400)
  const code = await env.DB.prepare("SELECT meta FROM ug_orders WHERE token = ? AND pack = 'iqg'").bind(b.gt).first()
  if (!code) return json({ ok: false, error: 'order' }, 404)
  if (!goodMeta(b.meta)) return json({ ok: false, error: 'meta' }, 400)
  const { k } = await giftUsed(env, b.gt, sizeOf(code)), now = Math.floor(Date.now() / 1000)
  for (const t of k) {
    const r = await env.DB.prepare("INSERT OR IGNORE INTO ug_orders (token, ts, pack, sum, meta, v, country, tv, status, paid_ts) VALUES (?, ?, 'iq', '0', ?, 'gift', ?, '', 'paid', ?)").bind(t, now, b.meta, request.cf?.country || '', now).run()
    if (r.meta?.changes > 0) return json({ ok: true, order: t })
  }
  return json({ ok: false, error: 'used' }, 409)
}
const json = (b, status = 200) => Response.json(b, { status, headers: { 'cache-control': 'no-store' } })
async function retest(b, env, request) {
  if (!tokenOk(b.rt)) return json({ ok: false, error: 'order' }, 400)
  const first = await env.DB.prepare("SELECT 1 x FROM ug_orders WHERE token = ? AND status = 'paid' AND " + HAS_RETEST).bind(b.rt).first()
  if (!first) return json({ ok: false, error: 'order' }, 404)
  let m = null
  try { m = JSON.parse(b.meta) } catch { /* refused below */ }
  if (!m || typeof m !== 'object' || !Number.isFinite(m.iq) || typeof m.seed !== 'string' || !PACKS.iq.meta(b.meta)) return json({ ok: false, error: 'meta' }, 400)
  const t = await retestToken(b.rt), now = Math.floor(Date.now() / 1000)
  const r = await env.DB.prepare("INSERT OR IGNORE INTO ug_orders (token, ts, pack, sum, meta, v, country, tv, status, paid_ts) VALUES (?, ?, 'iq', '0', ?, 'retest', ?, '', 'paid', ?)")
    .bind(t, now, JSON.stringify({ ...m, rt: b.rt }), request.cf?.country || '', now).run()
  return r.meta?.changes > 0 ? json({ ok: true, order: t }) : json({ ok: false, error: 'used', order: t }, 409)
}
// Two prices that need a paid IQ order behind them: the report for the difference (the same test), and the brain training for IQ customers.
const ROOM = ['brain', 'brainpass']
const seedOf = m => { try { return String(JSON.parse(m).seed || '') } catch { return '' } }
async function priceFor(env, b, meta, sum) {
  const o = b.pack === 'iqr' ? b.iqb : ROOM.includes(b.pack) ? b.iqo : '', pass = b.pack === 'brainpass'
  if (typeof o !== 'string' || !tokenOk(o)) return pass ? null : sum
  const r = await env.DB.prepare("SELECT pack, meta FROM ug_orders WHERE token = ? AND status = 'paid' AND pack IN ('iq', 'iq2', 'iq10', 'iqb', 'iqr')").bind(o).first()
  if (!r) return pass ? null : sum // the pass is only for IQ customers
  if (pass) return sum
  if (b.pack === 'brain') return BRAIN_IQ
  return r.pack === 'iqb' && seedOf(meta) && seedOf(r.meta) === seedOf(meta) ? IQ_UPGRADE : sum
}
export async function onRequestPost({ request, env }) {
  let b = {}
  try { b = await request.json() } catch { return Response.json({ ok: false }, { status: 400 }) }
  if (b?.rt !== undefined) return retest(b, env, request)
  if (b?.gt !== undefined) return gift(b, env, request)
  // Free since 27.12.2026 (owner): nobody can pay for an RSVP event or a sign-up sheet any more.
  if (['rsvp_pro', 'signup_pro'].includes(b.pack)) return json({ ok: false, error: 'free' }, 400)
  let p = PACKS[b.pack]
  if (!p || (b.pack === 'test' && b.k !== 'owner-check')) return Response.json({ ok: false, error: 'pack' }, { status: 400 })
  const meta = typeof b.meta === 'string' ? b.meta : ''
  if (!p.meta(meta)) return Response.json({ ok: false, error: 'meta' }, { status: 400 })
  // The brain training lasts 30 days, so its personal link goes to an email that the buyer types before paying (owner, 29.12.2026).
  const email = ROOM.includes(b.pack) ? String(b.email || '').trim().toLowerCase().slice(0, 120) : ''
  if (ROOM.includes(b.pack) && !/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email)) return json({ ok: false, error: 'email' }, 400)
  const sum = await priceFor(env, b, meta, p.sum)
  if (!sum) return json({ ok: false, error: 'offer' }, 400)
  p = { ...p, sum }
  const now = Math.floor(Date.now() / 1000), t = token()
  const v = await hash(`ug|${request.headers.get('cf-connecting-ip') || ''}`)
  const many = await env.DB.prepare('SELECT COUNT(*) n FROM ug_orders WHERE v = ? AND ts > ?').bind(v, now - 3600).first()
  if ((many?.n || 0) >= 12) return Response.json({ ok: false, error: 'slow' }, { status: 429 })
  // tv = the visitor code the owner report shows (first 6 of the browser's daily id), so a payment has a visitor name.
  const tv = /^[0-9a-f]{6}$/.test(String(b.vid || '')) ? b.vid : ''
  await env.DB.prepare('INSERT INTO ug_orders (token, ts, pack, sum, meta, v, country, tv) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').bind(t, now, b.pack, p.sum, meta, v, request.cf?.country || '', tv).run()
  if (email) await env.DB.prepare('UPDATE ug_orders SET email = ? WHERE token = ?').bind(email, t).run()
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
  if (r.pack === 'iqg') return json({ ok: true, pack: 'iqg', status: r.status, left: sizeOf(r) - (await giftUsed(env, o, sizeOf(r))).used })
  // The IQ score: is the second test still waiting, or the other test's result, for the comparison.
  let again = {}
  if (paid && (r.pack === 'iq5' || r.pack === 'brainpass')) {
    const code = await makeGift(env, o, 5, r.ts)
    again = { gift: code, total: 5, used: (await giftUsed(env, code, 5)).used }
  } else if (paid && r.pack === 'iq10') {
    const code = await giftToken(o)
    await env.DB.prepare("INSERT OR IGNORE INTO ug_orders (token, ts, pack, sum, meta, v, country, tv, status, paid_ts) VALUES (?, ?, 'iqg', '0', '', 'gift', '', '', 'paid', ?)").bind(code, r.ts, r.ts).run()
    again = { gift: code, used: (await giftUsed(env, code, GIFTS)).used }
  } else if (paid && IQ.includes(r.pack)) {
    const metaOf = async t => (await env.DB.prepare("SELECT meta FROM ug_orders WHERE token = ? AND pack IN ('iq', 'iq2') AND status = 'paid'").bind(t).first())?.meta || ''
    let rt = ''
    try { rt = JSON.parse(r.meta).rt } catch { /* an old order */ }
    if (hasRetest(r)) { const t = await retestToken(o), m = await metaOf(t); again = { retest: m ? { order: t, meta: m } : 'open' } }
    else if (tokenOk(rt)) again = { first: await metaOf(rt) }
  }
  return Response.json({ ok: true, ...again, status: r.status, pack: r.pack, ts: r.ts, page: PACKS[r.pack]?.page || '/', meta: paid ? r.meta : '' }, { headers: { 'cache-control': 'no-store' } })
}
