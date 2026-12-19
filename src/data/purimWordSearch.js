// /holidays/purim/word-search: three levels. Joined words (no space in the grid) get their space back from LABELS.
// The seeds were picked so that every word appears in its grid exactly once (tests/purim-holiday-pages.test.mjs).
export const LABELS = { משלוחמנות: 'משלוח מנות', אוזניהמן: 'אוזני המן', ונהפוךהוא: 'ונהפוך הוא', שושןפורים: 'שושן פורים', מגילתאסתר: 'מגילת אסתר' }
export const LEVELS = [
  { id: 'easy', name: 'קלה', age: 'א׳–ב׳', size: 8, words: ['מסכה', 'רעשן', 'כתר', 'אסתר', 'המן', 'מגילה'], seed: 1 },
  { id: 'medium', name: 'בינונית', age: 'ב׳–ד׳', size: 10, words: ['מרדכי', 'אסתר', 'אחשוורוש', 'שושן', 'ושתי', 'תחפושת', 'רעשן', 'מגילה'], seed: 1 },
  { id: 'hard', name: 'קשה', age: 'ד׳–ו׳', size: 12, words: ['משלוחמנות', 'אוזניהמן', 'ונהפוךהוא', 'שושןפורים', 'מגילתאסתר', 'עדלאידע', 'אחשוורוש', 'סעודה', 'תענית', 'גורל'], seed: 2 },
]
