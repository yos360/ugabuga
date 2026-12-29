// POST /api/movie-log { v, e, c, n, t } — what people do in the movie maker (owner, 27.12.2026), for his private numbers page (dash.js).
// Since 29.12.2026 also the IQ test, counted apart by kind: iq-done (finished), iq-pay and iq-ask (val: score or report).
// v is a random code the browser makes for one day. No IP, no email; a note to us is kept without emails and phone numbers, and everything is deleted after 60 days.
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|python|curl|wget|phantom|selenium|puppeteer|playwright|facebookexternalhit|gptbot|chatgpt|claude|perplexity|monitor/i
const KIND = /^(movie-(step|design|render|photos|ten|price|done|fail|time|clean|save|send|email|note)|pack-movie(30|100|200)|iq-(done|pay|ask))$/
export const TABLE = 'CREATE TABLE IF NOT EXISTS ug_movie_log (id INTEGER PRIMARY KEY, ts INTEGER NOT NULL, v TEXT NOT NULL, kind TEXT NOT NULL, val TEXT, n INTEGER, country TEXT, device TEXT, note TEXT)'
export const redact = s => String(s || '').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[מייל]').replace(/\+?\d[\d\s().-]{7,}\d/g, '[מספר]').replace(/\s+/g, ' ').trim().slice(0, 400)
const none = () => new Response(null, { status: 204 })
export async function onRequestPost({ request, env, waitUntil }) {
  const ua = request.headers.get('user-agent') || '', from = request.headers.get('origin')
  if (!env.DB || !ua || BOT.test(ua) || (from && from !== new URL(request.url).origin) || /(?:^|;\s*)buga-owner=1/.test(request.headers.get('cookie') || '')) return none()
  let b = {}; try { b = JSON.parse((await request.text()).slice(0, 3000)) } catch { return none() }
  if (!b || !/^[a-f0-9]{16}$/.test(b.v || '') || !KIND.test(b.e || '')) return none()
  const now = Math.floor(Date.now() / 1000), n = Number.isFinite(b.n) ? Math.max(0, Math.min(14400, Math.round(b.n))) : null, note = b.e === 'movie-note' ? redact(b.t) : null
  const put = () => env.DB.prepare('INSERT INTO ug_movie_log (ts, v, kind, val, n, country, device, note) SELECT ?, ?, ?, ?, ?, ?, ?, ? WHERE (SELECT COUNT(*) FROM ug_movie_log WHERE v = ? AND ts > ?) < 400')
    .bind(now, b.v, b.e, /^[a-z0-9-]{1,24}$/.test(b.c || '') ? b.c : null, n, request.cf?.country || '', /ipad|tablet/i.test(ua) ? 'tablet' : /mobi|android|iphone/i.test(ua) ? 'mobile' : 'desktop', note, b.v, now - 86400).run()
  try { await put() } catch { // the first time ever: the table is made here
    try { await env.DB.prepare(TABLE).run(); await env.DB.prepare('CREATE INDEX IF NOT EXISTS ug_movie_log_ts ON ug_movie_log (ts)').run(); await put() } catch { return none() }
  }
  if (now % 50 === 0) waitUntil(env.DB.prepare('DELETE FROM ug_movie_log WHERE ts < ?').bind(now - 60 * 86400).run().catch(() => {}))
  return none()
}
