// GET /api/counts?fn=<name> — the public site counters, cached at the edge.
// Every open tab used to call these Supabase RPCs straight, once a minute; some scan the whole
// activity table, and on the Nano plan that burned the disk IO budget and stalled sign-in (9.12.2026).
// Now each data center asks Supabase at most once per TTL, whatever the traffic.
const DB = 'https://efhgyispuwxcplvzipcy.supabase.co'
const KEY = 'sb_publishable_xX1CVQ0baMf_k3EDXAUs0A_-O0Kaql7' // public browser key
export const TTL = {
  public_today_visitors: 60,
  public_today_prints: 60,
  public_download_counts: 600,
  public_total_printed_sheets: 600,
  public_page_popularity: 1800,
  public_site_traffic: 600,
}
const fail = (status, error) => Response.json({ error }, { status, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } })

export async function onRequest({ request, waitUntil }) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return fail(405, 'method')
  const fn = new URL(request.url).searchParams.get('fn')
  if (!Object.hasOwn(TTL, fn)) return fail(400, 'fn')
  const key = new Request(new URL(`/api/counts?fn=${fn}`, request.url).toString(), { method: 'GET' })
  let cache = null
  try { cache = globalThis.caches?.default || null } catch { cache = null }
  if (cache) {
    try { const hit = await cache.match(key); if (hit) return hit } catch { /* cache unavailable */ }
  }
  let body
  try {
    const up = await fetch(`${DB}/rest/v1/rpc/${fn}`, {
      method: 'POST', body: '{}', signal: AbortSignal.timeout(8000),
      headers: { apikey: KEY, 'Content-Type': 'application/json' },
    })
    if (!up.ok) return fail(502, 'upstream')
    body = await up.text()
  } catch { return fail(504, 'upstream') }
  const res = new Response(body, { headers: {
    'Content-Type': 'application/json',
    'Cache-Control': `public, max-age=${TTL[fn]}, s-maxage=${TTL[fn]}`,
    'X-Robots-Tag': 'noindex',
  } })
  if (cache) {
    try { const put = cache.put(key, res.clone()); if (waitUntil) waitUntil(put); else await put } catch { /* not fatal */ }
  }
  return res
}
