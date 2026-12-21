// GET /api/pro?k=rsvp|signup&c=<event or sheet code> → { pro } — whether that event or sheet was paid for (owner
// 16.12.2026: free up to 30 answers, Pro 19.99 shekels opens more). Payments live in D1 (ug_orders); for RSVP the
// limit is enforced in Supabase, so a paid event is marked there as well (and re-marked here if that ever failed).
const PACK = { rsvp: 'rsvp_pro', signup: 'signup_pro' }
export async function rsvpProSync(env, code) {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY || !code) return false
  const key = env.SUPABASE_SERVICE_ROLE_KEY
  const r = await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/rsvp_set_pro`, { method: 'POST', headers: { apikey: key, ...(key.startsWith('eyJ') ? { Authorization: `Bearer ${key}` } : {}), 'Content-Type': 'application/json' }, body: JSON.stringify({ p_code: code }), signal: AbortSignal.timeout(10000) }).catch(() => null)
  return Boolean(r?.ok && await r.json().catch(() => false) === true)
}
export async function onRequestGet({ request, env }) {
  const u = new URL(request.url), k = u.searchParams.get('k'), c = u.searchParams.get('c') || ''
  if (!PACK[k] || !/^[A-Za-z0-9_-]{3,40}$/.test(c)) return Response.json({ ok: false }, { status: 400 })
  const row = await env.DB.prepare("SELECT token FROM ug_orders WHERE pack = ? AND meta = ? AND status = 'paid' LIMIT 1").bind(PACK[k], c).first()
  let synced = null
  if (row && k === 'rsvp' && u.searchParams.get('sync') === '1') synced = await rsvpProSync(env, c)
  return Response.json({ ok: true, pro: Boolean(row), synced, cfg: Boolean(env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY) }, { headers: { 'cache-control': 'no-store' } })
}
