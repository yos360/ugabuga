// עוגה בוגה פרו (owner 16.12.2026): every paid thing on the site is called UGABUGA Pro, and the site says how much
// of it is free. SITE_PAGES = unique URLs in public/sitemap-full.xml + sitemap-static.xml (tests/pro.test.mjs keeps
// it honest); PRO_PAGES = the pages that carry a paid extra. Everything on those pages except the extra stays free.
import {PRICE_LABEL as CAREER_PRICE, TEST_PATH as CAREER_PATH} from '../career/guide.mjs'

export const PRO_ITEMS = [
  { id: 'iq', icon: '🧠', name: 'ציון IQ מדויק + תעודה', price: '9.99', to: '/iq-test', free: 'המבחן, טווח הציון, פרופיל היכולות וההסברים לכל שאלה', paid: 'הציון המדויק, מספר התשובות הנכונות, תעודה אישית להורדה וכניסה ללוח השיאים' },
  { id: 'ocean', icon: '🧩', name: 'דוח האישיות המלא', price: '9.99', to: '/personality-test', free: 'המבחן, חמשת הציונים, סגנון האישיות ומשפט לכל תכונה', paid: 'דוח מפורט לכל תכונה: חוזקות, למה לשים לב, טיפים ללימודים, לעבודה וליחסים, להדפסה' },
  { id: 'career', icon: '🧭', name: 'מבחן תחומי עניין בקריירה', price: CAREER_PRICE.replace(' ₪', ''), to: CAREER_PATH, free: '36 שאלות, שלושה כיוונים לבדיקה ודוגמה לדוח', paid: 'פירוט לפי התוצאה ותוכנית התנסות אישית לארבעה שבועות', checkoutPending: true },
  { id: 'course', icon: '🚀', name: 'קורס: בונים אתר עם Claude', price: '299', to: '/courses/claude-website', free: 'השיעור הראשון: מה זה אתר ואיך מתחילים, מאפס', paid: '28 שיעורים בארבעה שלבים, ספריית פרומפטים, תבניות אתר, צ׳קליסט ופתרון תקלות, ותמיכה בוואטסאפ' },
  { id: 'rsvp', icon: '✅', name: 'אישורי הגעה פרו', price: '19.99', to: '/rsvp', free: 'אירוע עם עד 30 תשובות, כל הכלים, ייצוא לאקסל ושיבוץ לשולחנות', paid: 'תשובות בלי מגבלה לאירוע אחד, תשלום אחד' },
  { id: 'signup', icon: '📝', name: 'רשימת הרשמה פרו', price: '19.99', to: '/tools/sign-up', free: 'רשימה עם עד 30 הרשמות', paid: 'הרשמות בלי מגבלה (עד 150 מקומות) לרשימה אחת, תשלום אחד' },
  { id: 'video', icon: '🎬', name: 'סרטון מתמונות', price: '9.99', to: '/tools/photo-video', free: 'ארבעה עיצובים, כל העריכה, ארבעה שירים מקוריים, הקלטה שלכם ותצוגה מלאה עם סימן מים', paid: 'הורדת הסרטון בלי סימן מים באיכות גבוהה' },
  { id: 'collage', icon: '🖼️', name: 'קולאז׳ באיכות הדפסה', price: '9.99', to: '/tools/collage', free: 'עיצוב הקולאז׳ והורדה באיכות מסך, בלי סימן מים', paid: 'קובץ 300 DPI להדפסה ב־A4, A3 או פוסטר, פתוח ל־48 שעות' },
]
export const PRO_PAGES = ['/iq-test', '/personality-test', '/tools/collage', '/tools/collage/heart', '/tools/collage/name', '/tools/collage/number', '/tools/collage/photo-in-text',
  '/courses/claude-website', '/tools/sign-up', '/tools/photo-video', '/rsvp', ...['adult-birthday', 'bar-mitzvah', 'bat-mitzvah', 'bbq', 'brit', 'class-party', 'class-reunion', 'class-trip', 'company-event', 'end-of-year-party', 'henna', 'parents-meeting', 'shabbat-dinner', 'teacher-gift', 'wedding'].map(t => `/rsvp/${t}`)]
// Report purchases are not counted in PRO_PAGES until Career checkout is enabled.
export const SITE_PAGES = 12848
export const PRO_SHARE = PRO_PAGES.length / SITE_PAGES * 100
// Shown rounded up to one decimal place so it never undersells the paid part.
export const PRO_PCT = Math.ceil(PRO_SHARE * 10) / 10
export const FREE_PCT = Math.round((100 - PRO_PCT) * 10) / 10
