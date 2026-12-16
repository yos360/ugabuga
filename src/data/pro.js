// עוגה בוגה פרו (owner 16.12.2026): every paid thing on the site is called UGABUGA Pro, and the site says how much
// of it is free. SITE_PAGES = unique URLs in public/sitemap-full.xml + sitemap-static.xml (tests/pro.test.mjs keeps
// it honest); PRO_PAGES = the pages that carry a paid extra. Everything on those pages except the extra stays free.
export const PRO_ITEMS = [
  { id: 'iq', icon: '🧠', name: 'ציון IQ מדויק + תעודה', price: '9.99', to: '/iq-test', free: 'המבחן, טווח הציון, פרופיל היכולות וההסברים לכל שאלה', paid: 'הציון המדויק, מספר התשובות הנכונות, תעודה אישית להורדה וכניסה ללוח השיאים' },
  { id: 'ocean', icon: '🧩', name: 'דוח האישיות המלא', price: '9.99', to: '/personality-test', free: 'המבחן, חמשת הציונים, סגנון האישיות ומשפט לכל תכונה', paid: 'דוח מפורט לכל תכונה: חוזקות, למה לשים לב, טיפים ללימודים, לעבודה וליחסים, להדפסה' },
  { id: 'collage', icon: '🖼️', name: 'קולאז׳ באיכות הדפסה', price: '9.99', to: '/tools/collage', free: 'עיצוב הקולאז׳ והורדה באיכות מסך, בלי סימן מים', paid: 'קובץ 300 DPI להדפסה ב־A4, A3 או פוסטר, פתוח ל־48 שעות' },
]
export const PRO_PAGES = ['/iq-test', '/personality-test', '/tools/collage', '/tools/collage/heart', '/tools/collage/name', '/tools/collage/number', '/tools/collage/photo-in-text']
export const SITE_PAGES = 12847
export const PRO_SHARE = PRO_PAGES.length / SITE_PAGES * 100
// 7 / 12,847 = 0.054%, shown rounded up to one decimal place so it never undersells the paid part.
export const PRO_PCT = Math.ceil(PRO_SHARE * 10) / 10
export const FREE_PCT = Math.round((100 - PRO_PCT) * 10) / 10
