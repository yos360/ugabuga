// POST /api/tutor { act, … }: the private-lesson desk. All the rules are in src/tutor/server.js (the same file as on Thinkabara).
import { handle } from '../../src/tutor/server.js'
import { tutorSite } from '../../src/tutor/ug.js'
import { OPEN_UNTIL, openNow } from '../../src/data/openNow.js'
// Owner 2.1.2027, "פתוח לכולם": until the date every teacher's pass is open, with no limit of students. A pass that
// was paid for and ends later is not touched. `warned` moves with it, so nobody gets the "your pass is ending" mail for a free pass. After the date nothing is written and the free passes end by themselves.
export const onRequest = async ({ request, env }) => {
  if (openNow()) { const until = Math.floor(OPEN_UNTIL / 1000); await env.DB.prepare("UPDATE tut_teachers SET until = ?, warned = ? WHERE site = 'ug' AND until < ?").bind(until, until, until).run().catch(() => {}) }
  return handle(env, tutorSite(env), request)
}
