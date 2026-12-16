// Paid courses: which payment pack opens which course, and the buyer's access link by email.
export const COURSE_PACK = { 'claude-website': 'course_cw' }
export const LOADERS = { 'claude-website': () => import('./_claude-website.js') }
export const accessLink = (origin, slug, token) => `${origin}/courses/${slug}?paid=${token}`
export async function paidOrder(env, slug, token) {
  const r = await env.DB.prepare('SELECT status, pack FROM ug_orders WHERE token = ?').bind(token).first()
  return r && r.status === 'paid' && r.pack === COURSE_PACK[slug]
}
export async function sendAccess(env, email, slug, token, origin = 'https://ugabuga.co.il') {
  if (!env.RESEND_API_KEY || !env.MAIL_FROM || !email) return false
  const link = accessLink(origin, slug, token)
  const text = `תודה שקניתם את הקורס בעוגה בוגה!\n\nזה קישור הגישה האישי שלכם לכל השיעורים. שמרו את המייל הזה: אפשר לפתוח את הקישור בכל מחשב וטלפון.\n\n${link}\n\nנתקעתם? פשוט עונים למייל הזה.\nעוגה בוגה`
  const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': `course-${token}-${new Date().toISOString().slice(0, 13)}` }, body: JSON.stringify({ from: env.MAIL_FROM, to: [email], subject: 'הגישה שלכם לקורס: בונים אתר עם Claude', text }), signal: AbortSignal.timeout(15000) }).catch(() => null)
  return Boolean(r?.ok)
}
