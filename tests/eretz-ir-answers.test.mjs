import test from 'node:test'
import assert from 'node:assert/strict'
import { ANSWER_CATS, LETTER_ANSWERS, countriesWith, examplesFor } from '../src/data/eretzIrAnswers.js'
import { WORLD_COUNTRIES } from '../src/flags/flagsData.js'

const ALEFBET = [...'אבגדהוזחטיכלמנסעפצקרשת']
const names = new Set(WORLD_COUNTRIES.map(c => c.name))

test('a card for every letter, in order, with every category filled', () => {
  assert.deepEqual(LETTER_ANSWERS.map(x => x.letter), ALEFBET)
  for (const { letter, answers } of LETTER_ANSWERS) for (const c of ANSWER_CATS) {
    const words = answers[c]
    assert.ok(words.length, `${letter} ${c}`)
    assert.equal(new Set(words).size, words.length, `${letter} ${c}: a word twice`)
    for (const w of words) assert.equal(w[0], letter, `${letter} ${c}: ${w}`)
  }
})
test('every country is on the flags pages, and every letter has one', () => {
  for (const { letter, answers } of LETTER_ANSWERS) {
    for (const w of answers['ארץ']) assert.ok(names.has(w), w)
    assert.ok(countriesWith(letter).length, letter)
  }
  assert.deepEqual(countriesWith('ח'), ['חוף השנהב'])
})
test('categories of the easy pack find their examples', () => {
  assert.deepEqual(examplesFor('ג', 'חיה'), examplesFor('ג', 'חי'))
  assert.deepEqual(examplesFor('ג', 'תירוץ'), [])
})
