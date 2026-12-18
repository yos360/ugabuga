// GET /api/course?c=<course>&o=<paid order token> → the paid lessons' content, only when that order is paid for
// this course. The content never ships in the site's JavaScript; the client keeps titles only.
import { tokenOk } from '../pay/_packs.js'
import { LOADERS, paidOrder } from './_access.js'
const no = (error, status) => Response.json({ ok: false, error }, { status, headers: { 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } })
export async function onRequestGet({ request, env }) {
  const u = new URL(request.url), c = u.searchParams.get('c') || '', o = u.searchParams.get('o') || ''
  if (!LOADERS[c]) return no('course', 404)
  if (!tokenOk(o)) return no('token', 400)
  if (!(await paidOrder(env, c, o))) return no('unpaid', 403)
  const { default: course } = await LOADERS[c]()
  const lessons = {}
  course.lessons.slice(course.free || 1).forEach(l => { lessons[l.slug] = c === 'excel' ? l : { body: l.body, practice: l.practice, quiz: l.quiz } })
  return Response.json({ ok: true, lessons }, { headers: { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex' } })
}
