// Public-domain books (owner, 16.12.2026). Each book's text lives in its own file, loaded only on its page.
export const BOOKS = [
  { slug: 'aluf-betzalot-ve-aluf-shum', title: 'אלוף בצלות ואלוף שום', author: 'חיים נחמן ביאליק', age: 'מגיל 7', emoji: '🧅',
    blurb: 'בן מלך מגיע לארץ שאין בה בצל ושום — הבדיחה המחורזת הכי מפורסמת של ביאליק.', load: () => import('./aluf-betzalot.js') },
]
