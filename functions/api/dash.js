// GET /api/dash — today's totals for the owner's private numbers page (both sites side by side, owner 24.12.2026).
// Server to server only: the caller sends a long random key, and only its hash is kept here. Totals, the last six
// anonymous actions and the last sale (product and sum); never an email, a name or a visitor id.
import { ACTIVITY_LABELS, ACTION_LABELS } from '../../src/utils/liveActivity.js'
import { PRO_ITEMS } from '../../src/data/pro.js'
const HASH = '04d4f42f99170781bc155e154bfc0f992733e55e152f1d1eb4a850c41ae565c6'
const TZ = 'Asia/Jerusalem'
const sha = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('')
export const dayStart = (now = Date.now()) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(now).map(x => [x.type, +x.value]))
  return Math.floor(now / 1000) - p.hour * 3600 - p.minute * 60 - p.second
}
export function actionText(r) {
  const cat = String(r.category || '')
  if (cat.startsWith('sponsor:')) return ['לחצו על', '📣 ' + cat.slice(8)]
  let last = ''
  try { last = decodeURIComponent(String(r.path || '').split('/').filter(Boolean).at(-1) || '') } catch { /* odd address */ }
  const base = ACTIVITY_LABELS[cat] || cat || 'עמוד'
  return [ACTION_LABELS[r.action] || r.action, ['game', 'worksheet', 'tool', 'page'].includes(cat) ? (last ? `${base} · ${last}` : 'עמוד הבית') : base]
}
async function rpc(env, fn, body = {}) {
  const key = env.SUPABASE_SERVICE_ROLE_KEY
  const r = await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: key, ...(key.startsWith('eyJ') ? { Authorization: `Bearer ${key}` } : {}), 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(9000) })
  if (!r.ok) throw new Error(`${fn} ${r.status}`)
  return r.json()
}
// The database is small: whatever asks, each answer is computed at most once per `ttl` seconds.
async function cached(ctx, name, ttl, make) {
  const key = new Request(`https://ugabuga.co.il/__owner-cache/dash/${name}`), hit = await caches.default.match(key)
  if (hit) return hit.json()
  const data = await make()
  ctx.waitUntil(caches.default.put(key, new Response(JSON.stringify(data), { headers: { 'content-type': 'application/json', 'cache-control': `max-age=${ttl}` } })))
  return data
}
export async function onRequestGet(ctx) {
  const { request, env } = ctx
  if (await sha(request.headers.get('x-dash-key') || '') !== HASH) return new Response('Not found', { status: 404 })
  const t0 = dayStart(), from = new Date(t0 * 1000).toISOString(), PAID = "FROM ug_orders WHERE status = 'paid' AND pack != 'test'"
  const safe = p => p.catch(() => null)
  const [today, live, records, all, last, sum] = await Promise.all([
    safe(cached(ctx, `today-${t0}`, 30, () => rpc(env, 'dash_today', { p_from: from }))),
    safe(cached(ctx, 'live', 9, () => rpc(env, 'dash_live'))),
    safe(cached(ctx, `records-${t0}`, 86400, () => rpc(env, 'dash_records', { p_before: from }))),
    safe(env.DB.prepare(`SELECT COUNT(*) n ${PAID}`).first()),
    safe(env.DB.prepare(`SELECT pack, sum, paid_ts ${PAID} ORDER BY paid_ts DESC LIMIT 1`).first()),
    safe(env.DB.prepare(`SELECT COUNT(*) c, SUM(CAST(sum AS REAL)) total ${PAID} AND paid_ts >= ?`).bind(t0).first()),
  ])
  return Response.json({ today, records, now: live?.now ?? null,
    recent: (live?.recent || []).map(r => ({ t: Math.floor(Date.parse(r.at) / 1000), a: actionText(r), qr: r.source === 'qr' })),
    sale: all ? { ring: all.n, paid: all.n, last: last ? { t: last.paid_ts, sum: '₪' + last.sum, name: PRO_ITEMS.find(x => x.id === last.pack)?.name || last.pack } : null, c: sum?.c || 0, total: sum?.total || 0 } : null }, { headers: { 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } })
}
