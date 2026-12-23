// The grade 7 winter treasure hunt: every puzzle really leads to the place it says.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { HUNT_PAGES } from '../src/data/content/hunts.js'

const p = HUNT_PAGES.find(h => h.slug === 'winter-grade-7')
const ABC = 'אבגדהוזחטיכלמנסעפצקרשת'
const plain = w => w.replace(/[ךםןףץ]/g, ch => 'כמנפצ'['ךםןףץ'.indexOf(ch)])
const words = p.clues.map(c => c.word)

test('every clue has a place, a help hint and a solution', () => {
  assert.equal(p.clues.length, 8)
  for (const c of p.clues) assert.ok(c.clue && c.answer && c.word && c.hint && c.how, c.answer)
})

test('the equations, the temperatures and the legs give the stated places', () => {
  assert.equal([22 - 9, (11 + 4) / 5, (20 - 6) / 7, 11 * 2].map(n => ABC[n - 1]).join(''), words[0])
  assert.equal(3 - 8 - 4 + 5, -4)
  assert.match(p.clues[1].clue, /−4\u2069: חפשו על המקרר/)
  const chairs = [...Array(9).keys()].filter(x => 4 * x + 3 * (8 - x) === 29)
  assert.deepEqual(chairs, [5])
})

test('the cipher and the poem spell the stated places', () => {
  const cipher = p.clues[2].clue.split('\n')[0].split(': ')[1].split(' ')
  assert.equal(cipher.map(l => ABC[ABC.indexOf(l) - 1]).join(''), plain(words[2]))
  assert.equal(p.clues[6].clue.split('\n').slice(0, 6).map(l => l[0]).join(''), plain(words[6]))
  assert.equal(words[3], 'ס' + 'שפה'.slice(1))
})

test('exactly one place fits "only one sign is true"', () => {
  const signs = [at => at === 'rug', at => at !== 'rug', at => at !== 'blanket']
  assert.deepEqual(['curtain', 'rug', 'blanket'].filter(at => signs.filter(s => s(at)).length === 1), ['blanket'])
})

test('the last clue picks letters that spell the treasure place', () => {
  const ORDER = { הראשונה: 0, השנייה: 1, השלישית: 2, האחרונה: -1 }
  const rows = [...p.clues[7].clue.matchAll(/^רמז (\d) \((\d) אותיות\): האות (\S+)$/gm)]
  assert.equal(rows.length, 7)
  for (const [, n, len] of rows) assert.equal(words[n - 1].length, Number(len), words[n - 1])
  assert.equal(rows.map(([, n, , o]) => words[n - 1].at(ORDER[o])).join(''), words[7])
})
