import { WordSearchSheet, wordSearchList } from '../holidays/HolidayWordSearch'

// Ready Hanukkah word searches in 3 levels, each followed by its answer page.
const LABEL = { ביתהמקדש: 'בית המקדש', פךהשמן: 'פך השמן', נסגדול: 'נס גדול' } // in the grid without the space
const LEVELS = [
  { id: 'easy', name: 'קלה', age: 'א׳–ב׳', size: 8, words: ['חנוכה', 'סביבון', 'נרות', 'שמן', 'נס', 'אור'], seed: 7 },
  { id: 'medium', name: 'בינונית', age: 'ב׳–ד׳', size: 10, words: ['חנוכייה', 'סופגניה', 'מכבים', 'סביבון', 'לביבה', 'שמש', 'פך', 'מתנה'], seed: 11 },
  { id: 'hard', name: 'קשה', age: 'ד׳–ו׳', size: 12, words: ['חנוכייה', 'סופגניות', 'המכבים', 'ביתהמקדש', 'יהודה', 'אנטיוכוס', 'לביבות', 'פךהשמן', 'נסגדול', 'מודיעין'], seed: 23 },
]

// Also used by the by-grade pages with their own words: level = { name, size, words, seed, labels? }.
export const HanukkahWordSearchSheet = ({ level, answers }) => <WordSearchSheet holiday="חנוכה" level={level} labels={LABEL} answers={answers} />

export const HANUKKAH_WORD_SEARCH = wordSearchList('חנוכה', LEVELS, LABEL)
