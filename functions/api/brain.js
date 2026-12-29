// "שכל חד", the Hebrew brain room at /brain/ (owner, 29.12.2026: 30 shekels for 30 days, one payment, day 1 free).
// GET /api/brain?o=<order> → { ok, room, until, gift } for a paid order; { ok: false, why: 'none' | 'wait' | 'over' } otherwise.
// GET /api/brain?a=<id>[&o=<order>] → one narration (mp3, with ranges); the first day needs no order.
// This repo is public, so the paid text is not here: it comes from our private server, which checks the same order again.
import { tokenOk } from './pay/_packs.js'
import { giftToken } from './pay/index.js'
const HOME = 'https://thinkabara.com/api/brain-he', FREE = /^(trick-1|case-1|m1-he|y1-he|bayit-male-tmunot)$/
export const DAYS = 37 // thirty days, and one week more for days that were missed
const json = (b, status = 200) => Response.json(b, { status, headers: { 'cache-control': 'no-store' } })
export async function access(env, o, now = Math.floor(Date.now() / 1000)) {
  if (!tokenOk(o)) return { why: 'none' }
  const r = await env.DB.prepare("SELECT status, ts FROM ug_orders WHERE token = ? AND pack = 'brain'").bind(o).first()
  if (!r) return { why: 'none' }
  if (r.status !== 'paid') return { why: 'wait' }
  const until = r.ts + DAYS * 86400
  return now > until ? { why: 'over' } : { until, ts: r.ts }
}
export async function onRequestGet({ request, env }) {
  const q = new URL(request.url).searchParams, o = q.get('o') || '', a = q.get('a')
  if (a !== null) {
    if (!/^[a-z0-9-]{2,60}$/.test(a)) return new Response('Not found', { status: 404 })
    if (!FREE.test(a) && !(await access(env, o)).until) return new Response('Not open', { status: 403, headers: { 'cache-control': 'no-store' } })
    const range = request.headers.get('range'), r = await fetch(`${HOME}?a=${a}&o=${FREE.test(a) ? '' : o}`, { headers: range ? { range } : {} })
    const h = new Headers({ 'x-robots-tag': 'noindex' }); for (const k of ['content-type', 'content-length', 'content-range', 'accept-ranges', 'cache-control']) if (r.headers.get(k)) h.set(k, r.headers.get(k))
    return new Response(r.body, { status: r.status, headers: h })
  }
  const g = await access(env, o)
  if (!g.until) return json({ ok: false, why: g.why })
  const room = await fetch(HOME + '?o=' + o, { signal: AbortSignal.timeout(20000) }).then(r => (r.ok ? r.json() : null)).catch(() => null)
  if (!room?.cs) return json({ ok: false, why: 'wait' }, 503)
  // The gift: IQ tests with the score behind one link, the same kind of code as in the pack of ten.
  let gift = ''
  try { const code = await giftToken(o); await env.DB.prepare("INSERT OR IGNORE INTO ug_orders (token, ts, pack, sum, meta, v, country, tv, status, paid_ts) VALUES (?, ?, 'iqg', '0', '', 'gift', '', '', 'paid', ?)").bind(code, g.ts, g.ts).run(); gift = code } catch { /* the room opens without it */ }
  return json({ ok: true, until: g.until, gift, room })
}
// The buyer's personal link by email, the same way as in the courses (course/_access.js).
export async function sendBrain(env, email, token, origin = 'https://ugabuga.co.il') {
  if (!env.RESEND_API_KEY || !env.MAIL_FROM || !email) return false
  const text = `תודה שקניתם את "שכל חד" בעוגה בוגה!\n\nזה הקישור האישי שלכם לכל שלושים הימים. שמרו את המייל הזה: אפשר לפתוח את הקישור בכל טלפון ומחשב.\n\n${origin}/brain/?paid=${token}\n\nנתקעתם? פשוט עונים למייל הזה.\nעוגה בוגה`
  const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': `brain-${token}` }, body: JSON.stringify({ from: env.MAIL_FROM, to: [email], subject: 'שכל חד: הקישור האישי שלכם', text }) }).catch(() => null)
  return Boolean(r?.ok)
}
