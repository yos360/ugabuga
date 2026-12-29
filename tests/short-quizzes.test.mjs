// /math/tests/grade-2/short-quizzes: generated quizzes stay in the grade 2 range and their answers are right.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { QUIZZES, makeQuiz } from '../src/data/shortQuizzes.js'

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8')
const PATH = '/math/tests/grade-2/short-quizzes'
const calc = e => Function(`return ${e.replaceAll('−', '-').replaceAll('×', '*')}`)()
// "45 + ? = 78" and "7 × 5 = ?" both become a true equation once the answer is filled in.
const holds = (expr, answer) => { const [a, b] = expr.replace('?', answer).split('=').map(calc); return a === b }

test('answers are right, in range and never repeated within a quiz', () => {
  for (let seed = 1; seed <= 400; seed++) for (const version of [0, 1]) for (const { id, points } of QUIZZES) {
    const { items } = makeQuiz(id, version, seed), at = `${id} v${version} seed ${seed}`
    assert.equal(items.length * points, 100, at)
    for (const it of items) {
      const n = parseInt(it.answer.split('=').pop())
      assert.ok(n > 0, `${at}: ${it.answer}`)
      assert.ok(n <= 100, `${at}: ${it.answer}`)
      if (it.kind === 'sum') assert.equal(calc(it.expr), it.a * it.b, at)
      else if (it.expr) assert.ok(holds(it.expr, it.answer), `${at}: ${it.expr} ${it.answer}`)
      if (it.exercise) assert.equal(calc(it.exercise), n, at)
      if (it.kind === 'buy') assert.equal(it.pair[0].price + it.pair[1].price, n, at)
      if (it.kind === 'change') assert.equal(it.item.price + n, it.paid, at)
      if (it.kind === 'wallet') assert.equal(it.list.reduce((a, b) => a + b, 0), n, at)
      if (it.start) {
        const mins = s => { const [h, m] = s.split(':').map(Number); return (h % 12) * 60 + m }
        assert.equal((mins(it.start) + (it.add === 'שעה' ? 60 : 30)) % 720, mins(it.answer), `${at}: ${it.start} ${it.answer}`)
      }
    }
    const keys = items.map(it => it.expr || it.text || it.start || JSON.stringify([it.kind, it.h, it.m, it.list, it.item?.id, it.pair?.map(p => p.id).sort(), it.a, it.b]))
    assert.equal(new Set(keys).size, keys.length, `${at}: repeated question`)
  }
})

test('versions א and ב never share a word problem story or the same page', () => {
  for (let seed = 1; seed <= 400; seed++) {
    const story = v => makeQuiz('words', v, seed).items.map(i => i.question)
    const [a, b] = [story(0), story(1)]
    assert.ok(a.every((q, i) => q !== b[i]), `seed ${seed}`)
    for (const id of ['add', 'times']) {
      const exprs = v => makeQuiz(id, v, seed).items.slice(0, 8).map(i => i.expr || `${i.a}x${i.b}`)
      assert.equal(new Set([...exprs(0), ...exprs(1)]).size, 16, `${id} seed ${seed}: shared exercise`)
    }
    for (const id of ['clock', 'money']) assert.notDeepEqual(makeQuiz(id, 0, seed).items, makeQuiz(id, 1, seed).items, `${id} seed ${seed}`)
  }
})

test('the page is routed, listed and linked', () => {
  assert.ok(read('src/App.jsx').includes(`path="${PATH}"`))
  assert.ok(read('public/sitemap-static.xml').includes(`${PATH}</loc>`))
  for (const f of ['src/data/searchStatic.js', 'src/data/whatsNew.js', 'src/math/MathPages.jsx']) assert.ok(read(f).includes(PATH), f)
})
