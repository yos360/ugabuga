// Paid courses: which payment pack opens which course, and the buyer's access link by email.
export const COURSE_PACK = { 'claude-website': 'course_cw', word: 'course_word', slides: 'course_slides', canva: 'course_canva', python: 'course_python', excel: 'course_excel' }
export const LOADERS = { 'claude-website': () => import('./_claude-website.js'), word: () => import('./_word.js'), slides: () => import('./_slides.js'), canva: () => import('./_canva.js'), python: () => import('./_python.js'), excel: () => import('./_excel.js') }
export const accessLink = (origin, slug, token) => `${origin}${slug === 'excel' ? '/excel' : `/courses/${slug}`}?paid=${token}`
export const slugForPack = pack => Object.keys(COURSE_PACK).find(s => COURSE_PACK[s] === pack) || ''
const NAMES = { 'claude-website': 'בונים אתר עם Claude', word: 'וורד למתחילים', slides: 'מצגות למתחילים', canva: 'קנבה', python: 'פייתון', excel: 'אקסל' }
export async function paidOrder(env, slug, token) {
  const r = await env.DB.prepare('SELECT status, pack FROM ug_orders WHERE token = ?').bind(token).first()
  return r && r.status === 'paid' && r.pack === COURSE_PACK[slug]
}
export async function sendAccess(env, email, slug, token, origin = 'https://ugabuga.co.il') {
  if (!env.RESEND_API_KEY || !env.MAIL_FROM || !email) return false
  const link = accessLink(origin, slug, token)
  const text = `תודה שקניתם את הקורס בעוגה בוגה!\n\nזה קישור הגישה האישי שלכם לכל השיעורים. שמרו את המייל הזה: אפשר לפתוח את הקישור בכל מחשב וטלפון.\n\n${link}\n\nנתקעתם? פשוט עונים למייל הזה.\nעוגה בוגה`
  const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': `course-${token}-${new Date().toISOString().slice(0, 13)}` }, body: JSON.stringify({ from: env.MAIL_FROM, to: [email], subject: `הגישה שלכם לקורס: ${NAMES[slug] || 'עוגה בוגה'}`, text }), signal: AbortSignal.timeout(15000) }).catch(() => null)
  return Boolean(r?.ok)
}
