import test from 'node:test'
import assert from 'node:assert/strict'
import { buildQuiz, maxGroups, parseWordLines, withMeanings, wrapText } from '../src/utils/vocabQuiz.js'
import { VOCAB_GRADES } from '../src/data/englishVocab.js'

const list = n => Array.from({ length: n }, (_, i) => ({ word: `word${i}`, def: `meaning number ${i}` }))

test('a full quiz: ten groups, six words each, three definitions, every answer right and unique', () => {
  const entries = list(60)
  const quiz = buildQuiz(entries, { groups: 10, seed: 'A' })
  assert.equal(quiz.groups.length, 10)
  const answers = new Set()
  for (const g of quiz.groups) {
    assert.equal(g.options.length, 6); assert.equal(new Set(g.options).size, 6)
    assert.deepEqual(g.items.map(i => i.points), [3, 3, 4])
    for (const it of g.items) {
      const word = g.options[it.answer - 1]
      assert.equal(entries.find(e => e.word === word).def, it.def)
      assert.ok(!answers.has(word), `${word} is an answer twice`); answers.add(word)
    }
  }
  assert.equal(quiz.groups.reduce((s, g) => s + g.items.reduce((a, i) => a + i.points, 0), 0), 100)
})

test('the same version gives the same quiz, another version a different one', () => {
  const entries = list(60)
  assert.deepEqual(buildQuiz(entries, { seed: 'A' }), buildQuiz(entries, { seed: 'A' }))
  assert.notDeepEqual(buildQuiz(entries, { seed: 'A' }).groups, buildQuiz(entries, { seed: 'B' }).groups)
})

test('a short list still gives whole groups, and too few words give none', () => {
  assert.equal(maxGroups(5), 0); assert.equal(maxGroups(6), 2); assert.equal(maxGroups(20), 6)
  const quiz = buildQuiz(list(12), { groups: 10 })
  assert.equal(quiz.groups.length, 4)
  for (const g of quiz.groups) assert.equal(new Set(g.options).size, 6)
  assert.equal(buildQuiz(list(5)).groups.length, 0)
})

test('repeated words and repeated meanings are used once', () => {
  const quiz = buildQuiz([...list(8), { word: 'WORD1', def: 'x' }, { word: 'other', def: 'Meaning Number 2' }], { groups: 2 })
  assert.equal(quiz.words, 8)
})

test('the teacher\'s own lines: separators, numbering, tabs and bare words', () => {
  const got = parseWordLines('1. seldom - not often\nfocus on = to give your attention\nfeedback: information about work\npurpose\tthe reason for something\nlack\n\nlack - again\nעברית בלבד')
  assert.deepEqual(got, [{ word: 'seldom', def: 'not often' }, { word: 'focus on', def: 'to give your attention' }, { word: 'feedback', def: 'information about work' }, { word: 'purpose', def: 'the reason for something' }, { word: 'lack', def: '' }])
  const { ready, missing } = withMeanings([...got, { word: 'Rely on', def: '' }, { word: 'zzzz', def: '' }], { lack: 'מחסור', 'rely on': 'לסמוך על' })
  assert.equal(ready.length, 6); assert.deepEqual(missing, ['zzzz'])
  assert.equal(ready.find(e => e.word === 'lack').def, 'מחסור')
})

test('long definitions wrap to two lines', () => {
  assert.deepEqual(wrapText('short one'), ['short one'])
  const lines = wrapText('a plan or drawing that shows how something will look or work when it is finally built by the people who ordered it', 46, 2)
  assert.equal(lines.length, 2); assert.ok(lines.every(l => l.length <= 47)); assert.ok(lines[1].endsWith('…'))
})

test('every grade on the site has enough words for a full ten-group quiz', () => {
  for (const g of VOCAB_GRADES) {
    const entries = g.units.flatMap(u => u.words.map(([word, def]) => ({ word, def })))
    assert.equal(buildQuiz(entries, { groups: 10 }).groups.length, 10, `grade ${g.n}`)
  }
})
