// עוגה בוגה פרו (owner 16.12.2026): every paid thing on the site is called UGABUGA Pro, and the site says how much
// of it is free. SITE_PAGES = unique URLs in public/sitemap-full.xml + sitemap-static.xml (tests/pro.test.mjs keeps
// it honest); PRO_PAGES = the pages that carry a paid extra. Everything on those pages except the extra stays free.
export const PRO_ITEMS = [
  { id: 'iq', icon: '🧠', name: 'ציון IQ + מבחן חוזר', price: '3.90', to: '/iq-test', free: 'המבחן, הערכה כללית והיכולת החזקה ביותר', paid: 'הציון שלכם, כל ארבע היכולות, כל שאלה שטעיתם בה עם הסבר, טיפ לשיפור, תעודה אישית להורדה, כניסה ללוח השיאים ומבחן חוזר עם ציון נוסף' },
  { id: 'ocean', icon: '🧩', name: 'דוח האישיות המלא', price: '9.99', to: '/personality-test', free: 'המבחן, חמשת הציונים, סגנון האישיות ומשפט לכל תכונה', paid: 'דוח מפורט לכל תכונה: חוזקות, למה לשים לב, טיפים ללימודים, לעבודה וליחסים, להדפסה' },
  { id: 'course', icon: '🚀', name: 'קורס: בונים אתר עם Claude', price: '299', to: '/courses/claude-website', free: 'השיעור הראשון: מה זה אתר ואיך מתחילים, מאפס', paid: '28 שיעורים בארבעה שלבים, ספריית פרומפטים, תבניות אתר, צ׳קליסט ופתרון תקלות, ותמיכה בוואטסאפ' },
  { id: 'courses', icon: '🎓', name: 'קורסי מחשב: אקסל, וורד, מצגות, קנבה ופייתון', price: '19.90', to: '/courses', free: 'השיעור הראשון בכל קורס, עם התרגול', paid: 'כל שאר השיעורים בקורס אחד, גישה לתמיד' },
  { id: 'rsvp', icon: '✅', name: 'אישורי הגעה וסידור שולחנות פרו', price: '19.99', to: '/rsvp', free: 'אירוע עם עד 30 תשובות, כל הכלים, ייצוא לאקסל ושיבוץ לשולחנות', paid: 'תשובות בלי מגבלה לאירוע אחד, תשלום אחד' },
  { id: 'signup', icon: '📝', name: 'רשימת הרשמה פרו', price: '19.99', to: '/tools/sign-up', free: 'רשימה עם עד 30 הרשמות', paid: 'הרשמות בלי מגבלה (עד 150 מקומות) לרשימה אחת, תשלום אחד' },
  { id: 'videostudio', icon: '🎞️', name: 'סטודיו וידאו', price: '9.99', to: '/tools/video-maker', free: 'כל התבניות, העריכה, המוזיקה והגרפיקות, וסרטונים ב־720p עם סימן מים', paid: 'סרטונים נקיים באיכות מלאה, בלי הגבלה ל־30 יום' },
  { id: 'video', icon: '🎬', name: 'סרטון מתמונות', price: '9.99', to: '/tools/photo-video', free: 'ארבעה עיצובים, כל העריכה, ארבעה שירים מקוריים, הקלטה שלכם ותצוגה מלאה עם סימן מים', paid: 'הורדת הסרטון בלי סימן מים באיכות גבוהה' },
  { id: 'collage', icon: '🖼️', name: 'קולאז׳ באיכות הדפסה', price: '9.99', to: '/tools/collage', free: 'עיצוב הקולאז׳ והורדה באיכות מסך, בלי סימן מים', paid: 'קובץ 300 DPI להדפסה ב־A4, A3 או פוסטר, פתוח ל־48 שעות' },
]
export const PRO_PAGES = ['/iq-test', '/personality-test', '/tools/collage', '/tools/collage/heart', '/tools/collage/name', '/tools/collage/number', '/tools/collage/photo-in-text',
  '/courses/claude-website', '/courses/word', '/courses/slides', '/courses/canva', '/courses/python', '/excel', '/tools/sign-up', '/tools/photo-video', '/tools/video-maker', '/rsvp', ...['adult-birthday', 'bar-mitzvah', 'bat-mitzvah', 'bbq', 'brit', 'class-party', 'class-reunion', 'class-trip', 'company-event', 'end-of-year-party', 'henna', 'parents-meeting', 'shabbat-dinner', 'teacher-gift', 'wedding'].map(t => `/rsvp/${t}`)]
export const SITE_PAGES = 12847
export const PRO_SHARE = PRO_PAGES.length / SITE_PAGES * 100
// Shown rounded up to one decimal place so it never undersells the paid part.
export const PRO_PCT = Math.ceil(PRO_SHARE * 10) / 10
export const FREE_PCT = Math.round((100 - PRO_PCT) * 10) / 10
