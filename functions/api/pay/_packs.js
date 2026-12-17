// UGABUGA paid products (owner 16.12.2026): Tranzila terminal "alufugabuga", shekels, one-time payments.
export const TERMINAL = 'alufugabuga'
export const CAREER_REPORT = 'career-report'
export const careerCheckoutUnavailable = () => Response.json(
  { ok: false, error: 'career_checkout_unavailable' },
  { status: 503, headers: { 'cache-control': 'no-store' } },
)
function validCareerTotals(s) {
  if (s.length > 96) return false
  try {
    const totals = JSON.parse(s)
    return Array.isArray(totals) && totals.length === 6 &&
      totals.every(n => Number.isInteger(n) && n >= 0 && n <= 24)
  } catch { return false }
}
export const PACKS = {
  [CAREER_REPORT]: { sum: '19.90', name: 'דוח כיווני קריירה מלא', page: '/career-interests-test/report', meta: validCareerTotals },
  iq: { sum: '9.99', name: 'ציון IQ מדויק ותעודה', page: '/iq-test', meta: s => s.length <= 2400 },
  ocean: { sum: '9.99', name: 'דוח האישיות המלא', page: '/personality-test', meta: s => s.length <= 400 },
  collage: { sum: '9.99', name: 'הורדת הקולאז׳ באיכות גבוהה', page: '/tools/collage', meta: s => /^[\w-]{0,40}$/.test(s) },
  // Owner 16.12.2026: the Hebrew Claude website course, 299 shekels, one time, access for good.
  course_cw: { sum: '299', name: 'קורס: בונים אתר עם Claude מא׳ עד ת׳', page: '/courses/claude-website', meta: s => s === '' },
  // Owner 16.12.2026: RSVP and sign-up sheets are free up to 30 answers; Pro (19.99 shekels, per event or sheet) opens more.
  rsvp_pro: { sum: '19.99', name: 'אישורי הגעה פרו', page: '/rsvp', pageFor: m => `/r/${m}`, meta: s => /^[A-Za-z0-9_-]{3,40}$/.test(s) },
  signup_pro: { sum: '19.99', name: 'רשימת הרשמה פרו', page: '/tools/sign-up', pageFor: m => `/hr/${m}`, meta: s => /^[A-Za-z0-9_-]{3,40}$/.test(s) },
  // Owner 16.12.2026: the photo video maker, clean HD download (and ten narrator voices) for 9.99 shekels.
  video: { sum: '9.99', name: 'סרטון מתמונות באיכות גבוהה', page: '/tools/photo-video', meta: s => /^[a-z0-9]{6,20}$/.test(s) },
  test: { sum: '1', name: 'תשלום בדיקה', page: '/', meta: () => true },
}
export const tokenOk = t => /^[a-f0-9]{24}$/.test(String(t || ''))
