import test from 'node:test'
import assert from 'node:assert/strict'
import { TB_GRADES, FRUIT_NAMES, tbAnswer, tbCalc } from '../src/data/tuBishvatGrades.js'

const FRUITS = Object.keys(FRUIT_NAMES)

test('tu bishvat grades: unique ids and three sections per grade', () => {
  const ids = new Set()
  const add = id => { assert.ok(!ids.has(id), `duplicate id ${id}`); ids.add(id) }
  assert.deepEqual(TB_GRADES.map(g => g.slug), ['kindergarten', 'grade-1', 'grade-2', 'grade-3', 'grade-4', 'grade-5-6'])
  for (const g of TB_GRADES) {
    add(g.slug)
    assert.equal(g.sections.length, 3, g.slug)
    assert.match(g.booklet, /^\/booklets\/tu-bishvat-/)
    for (const s of g.sections) {
      add(s.id)
      assert.ok(s.items.length >= 3, s.id)
      for (const it of s.items) { add(it.id); assert.ok(tbAnswer(s, it), it.id) }
    }
  }
})

test('tu bishvat grades: fruits exist, letters and picks are consistent', () => {
  for (const g of TB_GRADES) for (const s of g.sections) for (const it of s.items) {
    for (const f of [it.fruit, it.a, ...(it.seq || []), ...(s.type === 'pick' ? it.options : [])].filter(x => typeof x === 'string' && s.type !== 'words' && s.type !== 'fill' && s.type !== 'reading'))
      assert.ok(FRUITS.includes(f), `${it.id}: unknown fruit ${f}`)
    if (s.type === 'sound') {
      assert.ok(it.options.includes(it.letter), it.id)
      assert.equal(it.word.normalize('NFD').replace(/[֑-ׇ]/g, '')[0], it.letter, it.id)
    }
    if (s.type === 'pick') assert.ok(it.options.includes(it.fruit), it.id)
    if (s.type === 'pics') assert.ok(it.op === '+' ? it.a + it.b <= 10 : it.a > it.b, it.id)
    if (s.type === 'fill') assert.ok(s.bank.includes(it.a), it.id)
  }
})

test('tu bishvat grades: word-problem answers are whole numbers (or money) and match known values', () => {
  const expected = { 'g2-math-1': 59, 'g2-math-2': 33, 'g2-math-3': 35, 'g2-math-4': 15, 'g2-math-5': 43, 'g2-math-6': 18,
    'g3-math-1': 42, 'g3-math-2': 40, 'g3-math-3': 9, 'g3-math-4': 9, 'g3-math-5': 54, 'g3-math-6': 7,
    'g4-math-1': 6, 'g4-math-2': 5, 'g4-math-3': 9, 'g4-math-4': 30, 'g4-math-5': 144, 'g4-math-6': 212,
    'g56-math-1': 90, 'g56-math-2': 14, 'g56-math-3': 36, 'g56-math-4': 210, 'g56-math-5': 100, 'g56-math-6': 10 }
  let n = 0
  for (const g of TB_GRADES) for (const s of g.sections) if (s.type === 'math') for (const it of s.items) {
    assert.equal(tbCalc(it.calc), expected[it.id], it.id); n++
  }
  assert.equal(n, Object.keys(expected).length)
  assert.throws(() => tbCalc('alert(1)'))
})
