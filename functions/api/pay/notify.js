// Tranzila's server-to-server notice after a payment. Marks the order paid only when: the order exists and is unpaid,
// Response is 000, the sum matches the order, and the currency is shekels (1). Card details are never stored.
import { tokenOk } from './_packs.js'
import { sendAccess, slugForPack } from '../course/_access.js'
import { rsvpProSync } from '../pro.js'
import { sendBrain } from '../brain.js'
import { passPaid } from '../../../src/tutor/server.js'
import { tutorSite } from '../../../src/tutor/ug.js'
const run = async ({ request, env }) => {
  const u = new URL(request.url), f = Object.fromEntries(u.searchParams)
  try {
    const ct = request.headers.get('content-type') || ''
    if (request.method === 'POST' && ct.includes('json')) Object.assign(f, await request.json())
    else if (request.method === 'POST') for (const [k, v] of (await request.formData()).entries()) f[k] = String(v)
  } catch { return new Response('bad', { status: 400 }) }
  const o = String(f.order || f.o || '')
  if (!tokenOk(o)) return new Response('no order', { status: 400 })
  const r = await env.DB.prepare('SELECT sum, status, pack, meta, email FROM ug_orders WHERE token = ?').bind(o).first()
  if (!r) return new Response('unknown', { status: 404 })
  if (r.status === 'paid') return new Response('ok')
  const now = Math.floor(Date.now() / 1000), asn = Number(request.cf?.asn) || 0
  const good = String(f.Response) === '000' && Number(f.sum) === Number(r.sum) && String(f.currency || '1') === '1'
  if (!good) { await env.DB.prepare("UPDATE ug_orders SET status = ?, asn = ?, tz_code = ? WHERE token = ? AND status != 'paid'").bind(String(f.Response) === '000' ? 'check' : 'failed', asn, String(f.Response || '').slice(0, 8), o).run(); return new Response('ok') }
  const email = /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(String(f.email || '')) ? String(f.email).trim().toLowerCase().slice(0, 120) : ''
  const room = r.pack === 'brain' || r.pack === 'brainpass', to = room && r.email ? r.email : email // the address typed before paying wins
  await env.DB.prepare("UPDATE ug_orders SET status = 'paid', paid_ts = ?, tz_index = ?, tz_code = ?, asn = ?, email = ? WHERE token = ? AND status != 'paid'").bind(now, String(f.index || '').slice(0, 20), String(f.ConfirmationCode || '').slice(0, 20), asn, to, o).run()
  // A course buyer gets the personal access link by email too, so access survives a new browser or phone.
  const courseSlug = slugForPack(r.pack)
  if (courseSlug && email) await sendAccess(env, email, courseSlug, o, u.origin)
  // "שכל חד": the personal link by email, so the thirty days survive a new phone.
  if (room && to) await sendBrain(env, to, o, u.origin, r.pack === 'brainpass')
  // אחד על אחד: thirty more days for this teacher.
  if (r.pack === 'tutor') await passPaid(env, tutorSite(env), r.meta, o)
  // RSVP Pro: the answer limit lives in Supabase, so the paid event is marked there too.
  if (r.pack === 'rsvp_pro') await rsvpProSync(env, r.meta)
  return new Response('ok')
}
export const onRequestGet = run
export const onRequestPost = run
