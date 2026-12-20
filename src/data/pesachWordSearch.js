// /holidays/pesach/word-search: three levels. Joined words (no space in the grid) get their space back from LABELS.
// The seeds were picked so that every word appears in its grid exactly once (tests/pesach-holiday-pages.test.mjs).
export const LABELS = { לילהסדר: 'ליל הסדר', קערתהסדר: 'קערת הסדר', ימסוף: 'ים סוף', מהנשתנה: 'מה נשתנה', עשרהמכות: 'עשר המכות', כוסאליהו: 'כוס אליהו', ביעורחמץ: 'ביעור חמץ' }
export const LEVELS = [
  { id: 'easy', name: 'קלה', age: 'א׳–ב׳', size: 8, words: ['מצה', 'משה', 'יין', 'מרור', 'אביב', 'חמץ'], seed: 1 },
  { id: 'medium', name: 'בינונית', age: 'ב׳–ד׳', size: 10, words: ['אפיקומן', 'הגדה', 'פרעה', 'מצרים', 'חרוסת', 'כרפס', 'צפרדע', 'לילהסדר'], seed: 1 },
  { id: 'hard', name: 'קשה', age: 'ד׳–ו׳', size: 12, words: ['קערתהסדר', 'ימסוף', 'מהנשתנה', 'עשרהמכות', 'כוסאליהו', 'חירות', 'ביעורחמץ', 'זרוע', 'אהרון', 'מימונה'], seed: 1 },
]
