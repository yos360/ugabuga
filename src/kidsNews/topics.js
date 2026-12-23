// חדשות לילדים (בעל האתר, 23.12.2026): סיפור אמיתי אחד ביום. Stories are added only through tools/news/add.mjs (rules: tools/news/README.md).
export const TOPICS = {
  animals: ['🐢', 'חיות', 'חיות בר, מי שמטפל בהן והדברים המפתיעים שהן עושות.'],
  space: ['🚀', 'חלל', 'רכבי חלל, טילים, כוכבים וכל מה שמגלים שם למעלה.'],
  science: ['🔬', 'מדע', 'ניסויים ותגליות חדשות, במילים פשוטות.'],
  earth: ['🌍', 'כדור הארץ', 'ים, יער, מזג אוויר ומה שקורה מתחת לרגליים.'],
  history: ['🏺', 'ארכאולוגיה', 'מה מוצאים באדמה, ומה זה מספר על מי שחי כאן פעם.'],
  sports: ['🏅', 'ספורט', 'שיאים, קבוצות והמדע שמאחורי מהלכים יפים.'],
  inventions: ['💡', 'המצאות', 'מכונות חדשות ורעיונות חכמים, ומי שעומד מאחוריהם.'],
}
export const heDate = d => new Date(d + 'T12:00:00').toLocaleDateString('he-IL', { day: 'numeric', month: 'long', year: 'numeric' })
export const pic = slug => `/images/news/${slug}.jpg`
