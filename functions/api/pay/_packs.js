// UGABUGA paid products (owner 16.12.2026): Tranzila terminal "alufugabuga", shekels, one-time payments.
import { IQ_TIERS, BRAIN_FULL, FIVE_SUM, PASS_SUM } from '../../../src/utils/iqReport.js'
import { TUTOR_PRICE } from '../../../src/tutor/ug.js'
export const TERMINAL = 'alufugabuga'
export const PACKS = {
  // Owner 27.12.2026: one test 3 shekels, two tests 5 (the second one with new questions), ten tests 10 (nine to give away with one link).
  iq: { sum: '3', name: 'ציון IQ ותעודה', page: '/iq-test', meta: s => s.length <= 2400 },
  iq2: { sum: '5', name: 'שני מבחני IQ עם הציונים', page: '/iq-test', meta: s => s.length <= 2400 },
  iq10: { sum: '10', name: 'עשרה מבחני IQ עם הציונים', page: '/iq-test', meta: s => s.length <= 2400 },
  // Owner 29.12.2026: the two choices of the result page. Prices in src/utils/iqReport.js; iq, iq2 and iq10 stay for older pages and links.
  iqb: { sum: IQ_TIERS.iqb.sum, name: 'ציון IQ משוער', page: '/iq-test', meta: s => s.length <= 2400 },
  iqr: { sum: IQ_TIERS.iqr.sum, name: 'ציון IQ משוער ודוח מורחב', page: '/iq-test', meta: s => s.length <= 2400 },
  ocean: { sum: '9.99', name: 'דוח האישיות המלא', page: '/personality-test', meta: s => s.length <= 400 },
  collage: { sum: '9.99', name: 'הורדת הקולאז׳ באיכות גבוהה', page: '/tools/collage', meta: s => /^[\w-]{0,40}$/.test(s) },
  // Owner 16.12.2026: the Hebrew Claude website course, 299 shekels, one time, access for good.
  course_cw: { sum: '299', name: 'קורס: בונים אתר עם Claude מא׳ עד ת׳', page: '/courses/claude-website', meta: s => s === '' },
  // Owner 18.12.2026: the grown-up courses, lesson 1 free and the rest 19.90 shekels each, one time.
  course_word: { sum: '19.90', name: 'קורס וורד למתחילים', page: '/courses/word', meta: s => s === '' },
  course_slides: { sum: '19.90', name: 'קורס מצגות למתחילים', page: '/courses/slides', meta: s => s === '' },
  course_canva: { sum: '19.90', name: 'קורס קנבה', page: '/courses/canva', meta: s => s === '' },
  course_python: { sum: '19.90', name: 'קורס פייתון', page: '/courses/python', meta: s => s === '' },
  course_excel: { sum: '19.90', name: 'קורס אקסל', page: '/excel', meta: s => s === '' },
  // Owner 16.12.2026: RSVP and sign-up sheets are free up to 30 answers; Pro (19.99 shekels, per event or sheet) opens more.
  rsvp_pro: { sum: '19.99', name: 'אישורי הגעה וסידור שולחנות פרו', page: '/rsvp', pageFor: m => `/r/${m}`, meta: s => /^[A-Za-z0-9_-]{3,40}$/.test(s) },
  signup_pro: { sum: '19.99', name: 'רשימת הרשמה פרו', page: '/tools/sign-up', pageFor: m => `/hr/${m}`, meta: s => /^[A-Za-z0-9_-]{3,40}$/.test(s) },
  // Owner 16.12.2026: the photo video maker, clean HD download (and ten narrator voices) for 9.99 shekels.
  video: { sum: '9.99', name: 'סרטון מתמונות באיכות גבוהה', page: '/tools/photo-video', meta: s => /^[a-z0-9]{6,20}$/.test(s) },
  // Owner 22.12.2026: the video studio, clean Full HD downloads for 30 days on the buyer's device.
  videostudio: { sum: '9.99', name: 'סטודיו וידאו בלי סימן מים ל-30 יום', page: '/tools/video-maker', meta: s => s === 'studio' },
  // Owner 27.12.2026: the memory movie maker, the same numbers as on Thinkabara in dollars, rounded, in shekels. Free up to 10 photos.
  // One payment opens clean movies of that size for 30 days on the buyer's device.
  movie30: { sum: '10', name: 'סרט מתמונות, עד 30 תמונות', page: '/tools/memory-movie', meta: s => s === '' },
  movie100: { sum: '30', name: 'סרט מתמונות, עד 100 תמונות', page: '/tools/memory-movie', meta: s => s === '' },
  movie200: { sum: '50', name: 'סרט מתמונות, עד 200 תמונות', page: '/tools/memory-movie', meta: s => s === '' },
  // Owner 29.12.2026: "שכל חד", the brain room at /brain/, 30 days with one payment (functions/api/brain.js).
  brain: { sum: BRAIN_FULL, name: 'שכל חד: אימון מוח ל-30 יום', page: '/brain/', meta: s => s === '' },
  iq5: { sum: FIVE_SUM, name: 'חמישה מבחני IQ עם הציונים', page: '/iq-test', meta: s => s === '' },
  brainpass: { sum: PASS_SUM, name: 'שכל חד ל-30 יום וחמישה מבחני IQ', page: '/iq-test', meta: s => s === '' },
  // Owner 30.12.2026: אחד על אחד for private tutors, 30 days without a limit of students. meta = the teacher's id (src/tutor/server.js).
  tutor: { sum: TUTOR_PRICE, name: 'אחד על אחד, 30 יום', page: '/one-on-one/desk', meta: s => /^[a-f0-9]{20}$/.test(s) },
  test: { sum: '1', name: 'תשלום בדיקה', page: '/', meta: () => true },
}
export const tokenOk = t => /^[a-f0-9]{24}$/.test(String(t || ''))
