// ב כ פ with and without dagesh (/letters/dagesh). `word` is fully vowelled; `letter` is the one being asked about.
export const DAGESH_PAIRS = [
  { hard: { letter: 'בּ', emoji: '🏠', word: 'בַּיִת' }, soft: { letter: 'ב', emoji: '🐺', word: 'זְאֵב' } },
  { hard: { letter: 'כּ', emoji: '🐕', word: 'כֶּלֶב' }, soft: { letter: 'כ', emoji: '🚗', word: 'מְכוֹנִית' } },
  { hard: { letter: 'פּ', emoji: '🐘', word: 'פִּיל' }, soft: { letter: 'פ', emoji: '📖', word: 'סֵפֶר' } },
]

export const DAGESH_WORDS = [
  { emoji: '🏠', word: 'בַּיִת', letter: 'ב', dot: true },
  { emoji: '🚗', word: 'מְכוֹנִית', letter: 'כ', dot: false },
  { emoji: '🍎', word: 'תַּפּוּחַ', letter: 'פ', dot: true },
  { emoji: '🍇', word: 'עֲנָבִים', letter: 'ב', dot: false },
  { emoji: '⚽', word: 'כַּדּוּר', letter: 'כ', dot: true },
  { emoji: '🐸', word: 'צְפַרְדֵּעַ', letter: 'פ', dot: false },
  { emoji: '🍌', word: 'בָּנָנָה', letter: 'ב', dot: true },
  { emoji: '🐕', word: 'כֶּלֶב', letter: 'כ', dot: true },
  { emoji: '📖', word: 'סֵפֶר', letter: 'פ', dot: false },
  { emoji: '🐺', word: 'זְאֵב', letter: 'ב', dot: false },
  { emoji: '🐘', word: 'פִּיל', letter: 'פ', dot: true },
  { emoji: '🍽️', word: 'אֹכֶל', letter: 'כ', dot: false },
]

// The word with the dagesh of the asked letter removed (other dots stay).
export const withoutDot = ({ word, letter }) => word.replace(new RegExp(letter + '[\\u05B0-\\u05C7]*'), m => m.replace('ּ', ''))
