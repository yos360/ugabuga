// First-word cards (/printables/word-cards): 80 everyday nouns in 10 topics, each with a pointed
// spelling, a plain (full) spelling and a picture every child recognises.
// w(pointed, emoji, plain?) — plain defaults to the pointed word without its marks.
const strip = t => t.replace(/[֑-ׇ]/g, '')
const w = (n, emoji, p) => ({ n, p: p || strip(n), emoji })

export const WORD_TOPICS = [
  { id: 'animals', label: 'חיות', emoji: '🐶', words: [w('כֶּלֶב', '🐶'), w('חָתוּל', '🐱'), w('פָּרָה', '🐄'), w('סוּס', '🐴'), w('דָּג', '🐟'), w('צִפּוֹר', '🐦', 'ציפור'), w('אַרְיֵה', '🦁'), w('פִּיל', '🐘')] },
  { id: 'food', label: 'אוכל', emoji: '🍞', words: [w('לֶחֶם', '🍞'), w('חָלָב', '🥛'), w('בֵּיצָה', '🥚'), w('גְּבִינָה', '🧀'), w('תַּפּוּחַ', '🍎'), w('בָּנָנָה', '🍌'), w('עוּגָה', '🍰'), w('מַיִם', '💧')] },
  { id: 'produce', label: 'פירות וירקות', emoji: '🍊', words: [w('תַּפּוּז', '🍊'), w('עֲנָבִים', '🍇'), w('אֲבַטִּיחַ', '🍉'), w('תּוּת', '🍓'), w('גֶּזֶר', '🥕'), w('עַגְבָנִיָּה', '🍅', 'עגבנייה'), w('מְלָפְפוֹן', '🥒'), w('לִימוֹן', '🍋')] },
  { id: 'home', label: 'בבית', emoji: '🏠', words: [w('בַּיִת', '🏠'), w('דֶּלֶת', '🚪'), w('חַלּוֹן', '🪟'), w('מִטָּה', '🛏️', 'מיטה'), w('כִּסֵּא', '🪑', 'כיסא'), w('מַפְתֵּחַ', '🔑'), w('שָׁעוֹן', '⏰'), w('סַפָּה', '🛋️')] },
  { id: 'body', label: 'הגוף', emoji: '✋', words: [w('יָד', '✋'), w('רֶגֶל', '🦵'), w('עַיִן', '👁️'), w('אֹזֶן', '👂', 'אוזן'), w('אַף', '👃'), w('פֶּה', '👄'), w('שֵׁן', '🦷'), w('לֵב', '❤️')] },
  { id: 'family', label: 'משפחה', emoji: '👨‍👩‍👧', words: [w('אִמָּא', '👩', 'אימא'), w('אַבָּא', '👨'), w('תִּינוֹק', '👶'), w('יֶלֶד', '👦'), w('יַלְדָּה', '👧'), w('סַבָּא', '👴'), w('סָבְתָא', '👵'), w('מִשְׁפָּחָה', '👨‍👩‍👧')] },
  { id: 'clothes', label: 'בגדים', emoji: '👕', words: [w('חֻלְצָה', '👕', 'חולצה'), w('מִכְנָסַיִם', '👖', 'מכנסיים'), w('שִׂמְלָה', '👗'), w('נַעַל', '👟'), w('גֶּרֶב', '🧦'), w('כּוֹבַע', '🧢'), w('מְעִיל', '🧥'), w('כְּפָפָה', '🧤')] },
  { id: 'nature', label: 'טבע ומזג אוויר', emoji: '☀️', words: [w('שֶׁמֶשׁ', '☀️'), w('יָרֵחַ', '🌙'), w('כּוֹכָב', '⭐'), w('עָנָן', '☁️'), w('גֶּשֶׁם', '🌧️'), w('עֵץ', '🌳'), w('פֶּרַח', '🌸'), w('יָם', '🌊')] },
  { id: 'transport', label: 'תחבורה', emoji: '🚗', words: [w('מְכוֹנִית', '🚗'), w('אוֹטוֹבּוּס', '🚌'), w('רַכֶּבֶת', '🚆'), w('מָטוֹס', '✈️'), w('אֳנִיָּה', '🚢', 'אונייה'), w('אוֹפַנַּיִם', '🚲', 'אופניים'), w('מַשָּׂאִית', '🚚'), w('טְרַקְטוֹר', '🚜')] },
  { id: 'school', label: 'בגן ובכיתה', emoji: '🎒', words: [w('סֵפֶר', '📖'), w('עִפָּרוֹן', '✏️', 'עיפרון'), w('תִּיק', '🎒'), w('מִסְפָּרַיִם', '✂️', 'מספריים'), w('כַּדּוּר', '⚽'), w('דֻּבִּי', '🧸', 'דובי'), w('מַחְבֶּרֶת', '📓'), w('בָּלוֹן', '🎈')] },
]

export const WORD_COUNT = WORD_TOPICS.reduce((sum, t) => sum + t.words.length, 0)
export const wordText = (word, nikud) => nikud ? word.n : word.p

// Order of the pictures on the matching worksheet: fixed, different for every topic, and never
// leaves a picture directly across from its own word.
const ORDER = [3, 6, 0, 5, 1, 7, 2, 4]
export function matchOrder(topicIndex) {
  const k = topicIndex % ORDER.length
  const order = ORDER.map((_, i) => ORDER[(i + k) % ORDER.length])
  for (let i = 0; i < order.length; i++) if (order[i] === i) { const j = (i + 1) % order.length; [order[i], order[j]] = [order[j], order[i]] }
  return order
}
