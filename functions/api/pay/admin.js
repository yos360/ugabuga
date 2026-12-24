// Owner only. GET /api/pay/admin?from=<unix>&to=<unix> — every UGABUGA payment attempt (ug_orders), like Thinkabara's
// payments table (owner 16.12.2026). Auth: the owner's Supabase session token, checked like /api/mail.
import { KACHING } from './_kaching.js'
const OWNER_HASH = 'd42cc7d2d976d54fa6d766d61033e18a27177a09e690039e1439dee73b0a47d6'
const hash = async text => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))].map(b => b.toString(16).padStart(2, '0')).join('')
async function owner(env, request) {
  const authorization = request.headers.get('Authorization') || ''
  if (!/^Bearer [\w.-]+$/.test(authorization) || !env.SUPABASE_URL) return false
  const r = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, { headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: authorization }, signal: AbortSignal.timeout(10000) })
  if (!r.ok) return false
  const user = await r.json()
  return Boolean(user.email_confirmed_at && await hash(String(user.email || '').trim().toLowerCase()) === OWNER_HASH)
}
export async function onRequestGet({ request, env }) {
  if (!await owner(env, request)) return Response.json({ ok: false }, { status: 403 })
  const u = new URL(request.url), now = Math.floor(Date.now() / 1000)
  // ?sound=1: the owner's cash-register recording. ?n=1&from=: the sales line of the report and the mini window.
  if (u.searchParams.get('sound')) return new Response(Uint8Array.from(atob(KACHING), c => c.charCodeAt(0)), { headers: { 'content-type': 'audio/mpeg', 'cache-control': 'private, max-age=86400' } })
  if (u.searchParams.get('n')) {
    const t0 = Math.max(0, parseInt(u.searchParams.get('from'), 10) || now - 86400)
    const [all, last, today] = await Promise.all([
      env.DB.prepare("SELECT COUNT(*) n FROM ug_orders WHERE status = 'paid' AND pack != 'test' AND sum != '0'").first(),
      env.DB.prepare("SELECT pack, sum, paid_ts FROM ug_orders WHERE status = 'paid' AND pack != 'test' AND sum != '0' ORDER BY paid_ts DESC LIMIT 1").first(),
      env.DB.prepare("SELECT COUNT(*) c, SUM(CAST(sum AS REAL)) total FROM ug_orders WHERE status = 'paid' AND pack != 'test' AND sum != '0' AND paid_ts >= ?").bind(t0).first(),
    ])
    return Response.json({ ok: true, paid: all?.n || 0, last: last || null, today: { c: today?.c || 0, total: today?.total || 0 } }, { headers: { 'cache-control': 'no-store' } })
  }
  const from = Math.max(0, parseInt(u.searchParams.get('from'), 10) || now - 86400), to = parseInt(u.searchParams.get('to'), 10) || now
  // The owner's own test payments (pack test) are shown and marked, never counted as income.
  const [rows, sums] = await Promise.all([
    env.DB.prepare("SELECT substr(token, 1, 6) id, ts, pack, sum, status, email, country, paid_ts, tz_code, tv, substr(v, 1, 6) ipv, pack = 'test' test FROM ug_orders WHERE ts BETWEEN ? AND ? ORDER BY ts DESC LIMIT 200").bind(from, to).all(),
    env.DB.prepare("SELECT status, COUNT(*) c, SUM(CAST(sum AS REAL)) total FROM ug_orders WHERE pack != 'test' AND sum != '0' AND ts BETWEEN ? AND ? GROUP BY status").bind(from, to).all(),
  ])
  return Response.json({ ok: true, rows: rows.results || [], sums: sums.results || [] }, { headers: { 'cache-control': 'no-store' } })
}
