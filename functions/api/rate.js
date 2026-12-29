// POST /api/rate { c, p, k, v, t?, ok? }: one tap from a visitor (src/rate-us.js), and later the same `c` with a line to us. For the owner's private
// numbers page only; nothing is published from here. `ok` = the writer allows us to show it without a name. No IP and no visitor code; emails
// and phone numbers are taken out of the text. The same file in Thinkabara and UGABUGA.
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|python|curl|wget|phantom|selenium|puppeteer|playwright|facebookexternalhit|gptbot|chatgpt|claude|perplexity|monitor/i
// Both sites write to one database, so the row says which site it was, inside `kind` ("page.ug"). Rows from before 29.12.2026 evening have no site: Israel = UGABUGA.
export const siteOf = host => /ugabuga/i.test(host || '') ? 'ug' : 'tk'
const MINE = "(kind LIKE '%.' || ?2 OR ((kind IS NULL OR kind NOT LIKE '%.%') AND (country = 'IL') = (?2 = 'ug')))"
const WHY = { '#print': 'לא הצליחו להדפיס או לשמור', '#other': 'לא מה שחיפשו', '#hard': 'קשה מדי', '#easy': 'קל מדי', '#broken': 'משהו לא עבד' }
export const RATED = 'CREATE TABLE IF NOT EXISTS rated (c TEXT PRIMARY KEY, ts INTEGER NOT NULL, path TEXT NOT NULL, kind TEXT, vote TEXT NOT NULL, note TEXT, ok INTEGER DEFAULT 0, country TEXT)'
export const redact = s => String(s || '').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[email]').replace(/\+?\d[\d\s().-]{7,}\d/g, '[number]').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 400)
const none = () => new Response(null, { status: 204 })
export async function onRequestPost({ request, env }) {
  const ua = request.headers.get('user-agent') || '', from = request.headers.get('origin')
  if (!env.DB || !ua || BOT.test(ua) || (from && from !== new URL(request.url).origin)) return none()
  let b = {}; try { b = JSON.parse((await request.text()).slice(0, 3000)) } catch { return none() }
  if (!b || !/^[a-f0-9]{16}$/.test(b.c || '') || !['yes', 'no'].includes(b.v) || !/^\/[a-z0-9/_.-]{0,160}$/i.test(b.p || '')) return none()
  const now = Math.floor(Date.now() / 1000), note = redact(b.t) || null
  // The tap makes the row; the text joins it within the hour. At most 2,000 rows a day.
  const put = () => env.DB.prepare('INSERT INTO rated (c, ts, path, kind, vote, note, ok, country) SELECT ?, ?, ?, ?, ?, ?, ?, ? WHERE (SELECT COUNT(*) FROM rated WHERE ts > ?) < 2000 ON CONFLICT(c) DO UPDATE SET note = excluded.note, ok = excluded.ok WHERE excluded.note IS NOT NULL AND rated.note IS NULL AND rated.ts > excluded.ts - 3600')
    .bind(b.c, now, b.p, (/^[a-z]{1,10}$/.test(b.k || '') ? b.k : 'page') + '.' + siteOf(new URL(request.url).hostname), b.v, note, note && b.ok ? 1 : 0, request.cf?.country || '', now - 86400).run()
  try { await put() } catch { try { await env.DB.prepare(RATED).run(); await put() } catch { return none() } }
  return none()
}
// For the numbers page: today's taps, the last 30 days, the last lines people wrote, and what exactly they liked (owner, 29.12.2026: "so that we know
// what they were excited about"): one line for each page. `name(path)` gives the page a name.
const ASKED = { game: ['היה להם כיף במשחק', 'לא היה כיף במשחק'], story: ['אהבו את הסיפור', 'לא אהבו את הסיפור'], movie: ['אהבו את הסרט שלהם', 'לא אהבו את הסרט שלהם'], page: ['הדף עזר להם', 'הדף לא עזר'] }
export async function rated(db, t0, name = p => p, site = 'tk') {
  const month = t0 - 30 * 86400
  const [n, notes, pages] = await db.batch([
    db.prepare('SELECT COUNT(CASE WHEN vote = \'yes\' AND ts >= ?1 THEN 1 END) yes, COUNT(CASE WHEN vote = \'no\' AND ts >= ?1 THEN 1 END) no, COUNT(CASE WHEN vote = \'yes\' THEN 1 END) yes30, COUNT(*) all30 FROM rated WHERE ts >= ?3 AND ' + MINE).bind(t0, site, month),
    db.prepare('SELECT ts t, path p, vote v, note x, ok, country FROM rated WHERE note IS NOT NULL AND ts >= ?1 AND ' + MINE + ' ORDER BY ts DESC LIMIT 30').bind(month, site),
    db.prepare('SELECT MAX(ts) t, path p, vote v, kind k, COUNT(*) n FROM rated WHERE note IS NULL AND ts >= ?1 AND ' + MINE + ' GROUP BY path, vote, kind ORDER BY n DESC, t DESC LIMIT 15').bind(month, site),
  ])
  return { ...n.results[0], notes: [...await Promise.all(notes.results.map(async r => WHY[r.x] ? { ...r, x: `${WHY[r.x]}: ${await name(r.p)}` } : r)), ...await Promise.all(pages.results.map(async r => ({ t: r.t, p: r.p, v: r.v, x: `${(ASKED[String(r.k || '').split('.')[0]] || ASKED.page)[r.v === 'yes' ? 0 : 1]}: ${await name(r.p)}${r.n > 1 ? ` (${r.n} לחיצות)` : ''}` })))] }
}
