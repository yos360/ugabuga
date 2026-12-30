// Ten color-by-answer sheets that all share ONE color key (/printables/color-by-answer/one-key):
// the same answer is the same color on every sheet, so a class learns the key once.
// Every sheet mixes addition and subtraction up to 10. Pictures come from colorByNumber.js.
import { cbnBySlug, cbnGrid, exerciseFor, seededRandom, CBN_COLORS } from './colorByNumber.js'

export const ONE_KEY_PATH = '/printables/color-by-answer/one-key'
// Light to dark, answers 2 to 10. Never reorder: sheets already printed use this key.
export const ONE_KEY_COLORS = 'EpYORGbWK'
export const ONE_KEY = [...ONE_KEY_COLORS].map((ch, i) => ({ num: i + 1, answer: i + 2, ...CBN_COLORS[ch] }))
export const ONE_KEY_TAGS = Object.fromEntries(ONE_KEY.map(k => [k.num, k.answer]))

// Small and simple first. Every picture keeps its drawing and gets the shared key as its legend.
export const ONE_KEY_PICTURES = ['sun', 'umbrella', 'flower', 'heart', 'apple', 'chick', 'ladybug', 'fish', 'star', 'house']
  .map(slug => ({ ...cbnBySlug(slug), colors: ONE_KEY_COLORS }))

// 2D grid of exercises (null for blank cells), the same on screen and in print.
export function oneKeyExercises(p) {
  const r = seededRandom(`${p.slug}:one-key`)
  return cbnGrid(p).map(row => row.map(n => {
    if (!n) return null
    const answer = ONE_KEY_TAGS[n]
    // 10 has no subtraction without a zero; 2 has only 1+1, so it leans on subtraction
    const add = answer === 10 || r() < (answer === 2 ? 0.2 : 0.5)
    return exerciseFor(add ? 'add10' : 'sub10', answer, r)
  }))
}
