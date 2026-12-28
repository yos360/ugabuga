import { DIGITS, bits, matchMove, solveMatches } from './matchsticks.js'
import { range } from './core.js'
import { rng, shuffle } from '../rng.js'

// Matchstick puzzles of the page and of the printed sheets (the 200 levels of the game itself are in matchsticks.js).
// Here every puzzle starts from three real digits and has exactly one answer, like the classic puzzles people know.
const count = mask => { let n = 0; for (let m = mask; m; m &= m - 1) n++; return n }
const board = (a, b, c) => DIGITS[a] | (DIGITS[b] << 7) | (DIGITS[c] << 14)
const result = (operator, a, b) => operator === '+' ? a + b : a - b
const memo = {}
export function classicPuzzles(mode, budget) {
  const key = mode + budget
  if (memo[key]) return memo[key]
  const out = []
  for (const operator of ['+', '-']) {
    const truths = range(100).flatMap(i => { const a = Math.floor(i / 10), b = i % 10, c = result(operator, a, b); return c >= 0 && c < 10 ? [board(a, b, c)] : [] })
    for (const i of range(1000)) {
      const a = Math.floor(i / 100), b = Math.floor(i / 10) % 10, c = i % 10
      if (result(operator, a, b) === c) continue
      const mask = board(a, b, c), diff = truths.map(t => [count(mask & ~t), count(t & ~mask)])
      if (mode === 'move' && diff.some(([lost, got]) => lost === got && lost < budget)) continue
      if (diff.filter(([lost, got]) => lost === budget && got === (mode === 'move' ? budget : 0)).length !== 1) continue
      const p = { kind: 'matches', mode, budget, operator, initial: { mask, used: 0 }, id: `${operator === '+' ? 'p' : 'm'}${a}${b}${c}${mode === 'remove' ? `-r${budget}` : budget > 1 ? `-${budget}` : ''}` }
      out.push({ ...p, solution: solveMatches(p) })
    }
  }
  return memo[key] = shuffle(rng(2027 + budget), out)
}
// The id in a shared link: p519 is 5 + 1 = 9, m635 is 6 - 3 = 5; "-2" moves two matches, "-r1" removes one.
export function puzzleById(id) {
  const m = /^[pm]\d{3}(?:-(r?)([1-3]))?$/.exec(id || '')
  return m ? classicPuzzles(m[1] ? 'remove' : 'move', Number(m[2] || 1)).find(p => p.id === id) || null : null
}

export const solvedMask = p => p.solution.reduce((s, a) => matchMove(p, s, a), p.initial).mask
export function equationText(mask, operator) {
  const [a, b, c] = [0, 7, 14].map(shift => DIGITS.indexOf((mask >> shift) & 127))
  return `${a} ${operator === '+' ? '+' : '−'} ${b} = ${c}`
}

export const SHEET_PAGES = 10
// 12 puzzles. level 0 = four of each difficulty, 1 to 3 = one difficulty. Different pages of the same level never share a puzzle.
export function sheetPuzzles(level = 0, page = 0) {
  const per = level ? 6 : 2, budgets = level ? [level] : [1, 2, 3]
  return budgets.flatMap(budget => range(per * 2).map(k => classicPuzzles(k % 2 ? 'remove' : 'move', budget)[page * per + (k >> 1)]))
}

// For every digit: what it becomes when one match moves inside it, leaves it, or joins it.
export function digitChanges() {
  return DIGITS.map((mask, digit) => {
    const to = test => DIGITS.flatMap((other, i) => i !== digit && test(bits(mask & ~other).length, bits(other & ~mask).length) ? [i] : [])
    return { digit, inside: to((lost, got) => lost === 1 && got === 1), less: to((lost, got) => lost === 1 && got === 0), more: to((lost, got) => lost === 0 && got === 1) }
  })
}
