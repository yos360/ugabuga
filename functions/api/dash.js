// GET /api/dash — today's totals for the owner's private numbers page (both sites side by side, owner 24.12.2026).
// Server to server only: the caller sends a long random key, and only its hash is kept here. Totals, the last
// anonymous visitors' actions and the last sale (product and sum); never an email, a name or a visitor id.
import { ACTIVITY_LABELS, ACTION_LABELS } from '../../src/utils/liveActivity.js'
import { visitorName } from '../../src/utils/visitorNames.js'
import { PRO_ITEMS } from '../../src/data/proItems.js'
import { funnel } from '../_movie-funnel.js'
import { promoName as adName } from '../../src/data/promoNames.js'
const HASH = '04d4f42f99170781bc155e154bfc0f992733e55e152f1d1eb4a850c41ae565c6'
const TZ = 'Asia/Jerusalem'
const sha = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('')
export const dayStart = (now = Date.now()) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(now).map(x => [x.type, +x.value]))
  return Math.floor(now / 1000) - p.hour * 3600 - p.minute * 60 - p.second
}
import { rated } from './rate.js'
// Our own pop-ups and banners by their code, in words. The old corner card of the IQ test was "iq-nudge".
export { adName }
// { seen: people who saw a pop-up, list: [[name, clicks]] } from the rows of dash_ads: [code, times, people].
export const ads = rows => rows && ({ seen: rows.find(r => r[0] === 'pop-show')?.[2] || 0, list: rows.filter(r => r[0] !== 'pop-show').map(r => [adName(r[0]), r[1]]).sort((a, b) => b[1] - a[1]) })
export function actionText(r) {
  const cat = String(r.category || '')
  if (cat.startsWith('sponsor:pop-show')) return ['💬 הוצג להם', `${cat === 'sponsor:pop-show' ? 'פופ־אפ' : adName(cat.slice(8)).replace(/^💬 /, '')} (בזמן שהיו בדף הזה)`]
  if (cat.startsWith('sponsor:')) return ['לחצו על', adName(cat.slice(8))]
  let last = ''
  try { last = decodeURIComponent(String(r.path || '').split('/').filter(Boolean).at(-1) || '') } catch { /* odd address */ }
  const base = ACTIVITY_LABELS[cat] || cat || 'עמוד'
  return [ACTION_LABELS[r.action] || r.action, ['game', 'worksheet', 'tool', 'page'].includes(cat) ? (last ? `${base} · ${last}` : 'עמוד הבית') : base]
}
const SOURCES = { google: 'גוגל', bing: 'בינג', facebook: 'פייסבוק', instagram: 'אינסטגרם', whatsapp: 'וואטסאפ', tiktok: 'טיקטוק', youtube: 'יוטיוב', email: 'מייל', qr: 'סריקת QR', classroom: 'גוגל קלאסרום', direct: 'כניסה ישירה' }
// The last people on the site, newest first, each with what they did. The daily random code becomes a made-up animal name.
// `secs`: how many seconds each visitor was on the site (owner, 29.12.2026).
export function people(rows, secs = {}, max = 8, steps = 15) {
  const by = new Map()
  for (const r of rows) {
    if (!by.has(r.v)) { if (by.size >= max) continue; by.set(r.v, []) }
    by.get(r.v).push(r)
  }
  return [...by].map(([v, list]) => {
    const who = visitorName(v), first = list.at(-1), from = [...list].reverse().find(r => SOURCES[r.source])
    return { who: who ? `${who.emoji} ${who.name}` : '🙂 מבקר', country: list.find(r => r.country)?.country || null, device: first.device || null, from: from ? SOURCES[from.source] : null,
      last: Math.floor(Date.parse(list[0].at) / 1000), secs: Number(secs[v]) || 0, n: list.length, steps: list.slice(0, steps).map(r => ({ t: Math.floor(Date.parse(r.at) / 1000), a: actionText(r), p: /^\/(?!api|admin)/.test(r.path || '') ? r.path : null })) }
  })
}
async function rpc(env, fn, body = {}) {
  const key = env.SUPABASE_SERVICE_ROLE_KEY
  const r = await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: key, ...(key.startsWith('eyJ') ? { Authorization: `Bearer ${key}` } : {}), 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(9000) })
  if (!r.ok) throw new Error(`${fn} ${r.status}`)
  return r.json()
}
// The Hebrew title of a page, out of the page itself; its address when there is none.
const titleOf = env => async path => { try {
  const h = await (await env.ASSETS.fetch(new Request('https://ugabuga.co.il' + path))).text()
  return (h.match(/<title>([^<]{2,200})/)?.[1] || path).split(/ [|–—] /)[0].replace(/&#x27;|&#39;/g, '’').replace(/&quot;/g, '"').replace(/&amp;/g, '&').trim()
} catch { return path } }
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
  // ?day=1: yesterday, for the owner's daily report. Kept for the whole day; visitor codes are replaced by numbers.
  if (new URL(request.url).searchParams.has('day')) {
    const a = dayStart(), y = dayStart((a - 3600) * 1000)
    const d = await cached(ctx, `day-${a}`, 43200, async () => {
      const r = await rpc(env, 'dash_day', { p_from: new Date(y * 1000).toISOString(), p_to: new Date(a * 1000).toISOString() })
      return { ...r, top: (r.top || []).slice(0, 60), time_by_path: (r.time_by_path || []).slice(0, 25), by_visitor: (r.by_visitor || []).slice(0, 60).map((v, i) => ({ n: i + 1, source: v.source, device: v.device, secs: v.secs, events: v.events, steps: (v.steps || []).slice(0, 12).map(x => [x.a, x.p || x.c]) })) }
    }).catch(() => null)
    return d ? Response.json(d, { headers: { 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } }) : new Response('unavailable', { status: 503 })
  }
  // ?top=1: pages of the last 14 days (path, visitors, prints, shares), computed at most every 6 hours.
  if (new URL(request.url).searchParams.has('top')) return Response.json(await cached(ctx, 'top14', 21600, () => rpc(env, 'dash_top', { p_days: 14 })).catch(() => []), { headers: { 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } })
  // ?say=1: what visitors liked, with the titles of the pages. A request of its own, because every title is one more lookup.
  if (new URL(request.url).searchParams.has('say')) { const a = dayStart(); return Response.json(await cached(ctx, `say-names3-${a}`, 60, () => rated(env.DB, a, titleOf(env), 'ug')).catch(() => null), { headers: { 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } }) }
  const t0 = dayStart(), from = new Date(t0 * 1000).toISOString(), PAID = "FROM ug_orders WHERE status = 'paid' AND pack != 'test' AND sum != '0'" // '0' = a gift from the board (board-gift.js)
  const safe = p => p.catch(() => null)
  const [today, live, records, yesterday, all, last, sum, wait, sources, prev, steps, bought, peak, adsNow, adsPrev, peakBest, say] = await Promise.all([
    safe(cached(ctx, `today-${t0}`, 30, () => rpc(env, 'dash_today', { p_from: from }))),
    safe(cached(ctx, 'live', 9, () => rpc(env, 'dash_live'))),
    safe(cached(ctx, `records2-${t0}`, 86400, () => rpc(env, 'dash_records', { p_before: from }))),
    safe(cached(ctx, `yesterday-${t0}`, 60, () => rpc(env, 'dash_yesterday', { p_from: from }))),
    safe(env.DB.prepare(`SELECT COUNT(*) n ${PAID}`).first()),
    safe(env.DB.prepare(`SELECT pack, sum, paid_ts ${PAID} ORDER BY paid_ts DESC LIMIT 1`).first()),
    safe(env.DB.prepare(`SELECT COUNT(*) c, SUM(CAST(sum AS REAL)) total ${PAID} AND paid_ts >= ?`).bind(t0).first()),
    safe(cached(ctx, 'board', 60, () => rpc(env, 'dash_board_wait'))), // posts on the board that wait for the owner
    safe(cached(ctx, `sources-${t0}`, 180, () => rpc(env, 'dash_day', { p_from: from, p_to: new Date().toISOString() }).then(r => r?.sources || {}))), // where today's visitors came from
    // Yesterday until this very time, so every number can say how much it changed (owner, 27.12.2026).
    safe(cached(ctx, `prev-${t0}`, 300, () => { const y = dayStart((t0 - 3600) * 1000), end = Math.min(t0, Math.floor(Date.now() / 1000) - 86400); return rpc(env, 'dash_day', { p_from: new Date(y * 1000).toISOString(), p_to: new Date(end * 1000).toISOString() }).then(r => ({ visitors: r.visitors, pageviews: r.pageviews, by_action: r.by_action, pages_by_action: r.pages_by_action, time_total: r.time_total, time_visitors: r.time_visitors, sources: r.sources })) })),
    safe(env.DB.prepare('SELECT ts, v, kind, val, n, country, device, note FROM ug_movie_log WHERE ts >= ? ORDER BY id LIMIT 5000').bind(t0).all()),
    safe(env.DB.prepare(`SELECT COUNT(*) n ${PAID} AND pack LIKE 'movie%' AND paid_ts >= ?`).bind(t0).first()),
    // The most people at once: today, and the record of all the days before (owner, 27.12.2026).
    safe(cached(ctx, `peak-${t0}`, 60, () => rpc(env, 'dash_peak', { p_from: from, p_to: new Date().toISOString() }))),
    // Our own pop-ups and banners: today, and yesterday until this very time (owner, 28.12.2026).
    safe(cached(ctx, `ads-${t0}`, 60, () => rpc(env, 'dash_ads', { p_from: from, p_to: new Date().toISOString() }))),
    safe(cached(ctx, `ads-prev-${t0}`, 300, () => rpc(env, 'dash_ads', { p_from: new Date(dayStart((t0 - 3600) * 1000) * 1000).toISOString(), p_to: new Date(Math.min(t0, Math.floor(Date.now() / 1000) - 86400) * 1000).toISOString() }))),
    safe(cached(ctx, `peak-best-${t0}`, 86400, () => rpc(env, 'dash_peak', { p_from: '2020-01-01T00:00:00Z', p_to: from }))),
    safe(cached(ctx, `say3-${t0}`, 30, () => rated(env.DB, t0, undefined, 'ug'))), // what visitors said about our pages (rate.js)
  ])
  const log = steps?.results || [], movie = funnel(log, { paid: bought?.n || 0, name: v => { const w = visitorName(v); return w && `${w.emoji} ${w.name}` }, notes: log.filter(r => r.note).reverse().map(r => ({ t: r.ts, x: r.note, country: r.country })) })
  return Response.json({ say, ads: ads(adsNow), adsPrev: ads(adsPrev), prev, movie, today, records, yesterday, now: live?.now ?? null, peak: { today: peak, best: peakBest }, board: wait ?? null, sources: sources ?? null,
    people: people(live?.rows || [], live?.secs || {}),
    sale: all ? { ring: all.n, paid: all.n, last: last ? { t: last.paid_ts, sum: '₪' + last.sum, name: PRO_ITEMS.find(x => x.id === last.pack)?.name || last.pack } : null, c: sum?.c || 0, total: sum?.total || 0 } : null }, { headers: { 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } })
}
