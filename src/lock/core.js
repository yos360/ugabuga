// "The lock": find the code from the clues. The same file on both sites (src/lock/core.js); each site has its own locks (locks.js) and words.
// A clue is the guess and two digits: how many are right and in place, and how many are right but out of place. Every lock was checked over all the
// possible codes and has exactly one answer, so the page never holds the answer: a code that fits every clue is the one that opens.
export const read = line => line.split(' ').map(c => ({ g: [...c.slice(0, -2)].map(Number), in: +c.at(-2), out: +c.at(-1) }))
export const mark = (code, g) => {
  const inPlace = g.filter((d, i) => d === code[i]).length
  const both = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].reduce((n, d) => n + Math.min(code.filter(x => x === d).length, g.filter(x => x === d).length), 0)
  return [inPlace, both - inPlace]
}
/** The first clue this code does not fit, or -1 when the lock opens. */
export const misses = (clues, code) => clues.findIndex(c => { const [a, b] = mark(code, c.g); return a !== c.in || b !== c.out })
/** Solved only when the player asks for a hint. */
export function solve(clues) {
  const n = clues[0].g.length
  for (let k = 0; k < 10 ** n; k++) { const code = [...String(k).padStart(n, '0')].map(Number); if (misses(clues, code) < 0) return code }
  return null
}
/** Digits that a "nothing is right" clue rules out. */
export const ruledOut = clues => [...new Set(clues.filter(c => !c.in && !c.out).flatMap(c => c.g))]
// one new lock a day at each level, from 2.1.2027; after the last one the list starts again
const DAY = 864e5, START = Date.UTC(2027, 0, 2)
export const dayNo = (now = Date.now(), zone = 'Asia/Jerusalem') => { const [y, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now).split('-').map(Number); return Math.max(0, Math.round((Date.UTC(y, m - 1, d) - START) / DAY)) + 1 }
export const lockOf = (locks, level, no) => read(locks[level][(no - 1) % locks[level].length])
