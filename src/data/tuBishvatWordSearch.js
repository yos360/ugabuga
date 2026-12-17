// /holidays/tu-bishvat/word-search: three levels. Joined words (no space in the grid) get their space back from LABELS.
// The seeds were picked so that every word appears in its grid exactly once (tests/tu-bishvat-word-search.test.mjs).
export const LABELS = { שבעתהמינים: 'שבעת המינים', ראשהשנה: 'ראש השנה' }
export const LEVELS = [
  { id: 'easy', name: 'קלה', age: 'א׳–ב׳', size: 8, words: ['עץ', 'זית', 'תמר', 'רימון', 'תאנה', 'שתיל'], seed: 3 },
  { id: 'medium', name: 'בינונית', age: 'ב׳–ד׳', size: 10, words: ['חיטה', 'שעורה', 'גפן', 'תאנה', 'רימון', 'זית', 'תמר', 'שקדייה'], seed: 1 },
  { id: 'hard', name: 'קשה', age: 'ד׳–ו׳', size: 12, words: ['שבעתהמינים', 'ראשהשנה', 'אילנות', 'שקדייה', 'נטיעות', 'צימוקים', 'שורשים', 'פריחה', 'חרובים', 'סילאן'], seed: 3 },
]
