// POST /api/course/recover { c, email } → if that email paid for the course, the access link is emailed to it.
// The answer is the same either way, so nobody learns who bought; nothing unlocks just because an email was typed.
import { COURSE_PACK, sendAccess } from './_access.js'
export async function onRequestPost({ request, env }) {
  let b = {}
  try { b = await request.json() } catch { /* empty */ }
  const email = String(b.email || '').trim().toLowerCase().slice(0, 120), pack = COURSE_PACK[b.c]
  if (pack && /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email)) {
    const r = await env.DB.prepare("SELECT token FROM ug_orders WHERE pack = ? AND email = ? AND status = 'paid' ORDER BY paid_ts DESC LIMIT 1").bind(pack, email).first()
    if (r) await sendAccess(env, email, b.c, r.token, new URL(request.url).origin)
  }
  return Response.json({ ok: true }, { headers: { 'cache-control': 'no-store' } })
}
