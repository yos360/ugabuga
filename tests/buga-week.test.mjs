import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { WEEKS, FIRST_WEEK, gradePath, liveQuestions, weekTheme } from '../src/data/bugaWeek.js'
const all = readFileSync('src/data/searchStatic.js', 'utf8'), has = p => all.includes(`to: '${p}'`)
test('every theme has real pages for each grade, a family challenge and a five-question quiz', () => {
  for (const w of WEEKS) {
    for (const g of ['gan', '1', '2', '3', '4', '5', '6']) assert.ok(has(gradePath(w, g)), gradePath(w, g))
    for (const [t, to] of w.more) assert.ok(t && has(to), to)
    assert.ok(w.open && w.gan && w.home && w.task.length === 3)
    const q = liveQuestions(w); assert.equal(q.length, 5)
    q.forEach((x, i) => { assert.equal(x.options.length, 4); assert.equal(x.options[x.correct], w.quiz[i][1]); assert.equal(new Set(x.options).size, 4) })
    assert.ok(new Set(q.map(x => x.correct)).size > 2)
  }
})
test('a new theme every Sunday, and round again at the end', () => {
  assert.equal(new Date(FIRST_WEEK + 'T00:00Z').getUTCDay(), 0)
  assert.equal(weekTheme('2026-12-27'), WEEKS[0]); assert.equal(weekTheme('2027-01-17').id, 'trees'); assert.equal(weekTheme('2027-02-21'), WEEKS[0]); assert.equal(weekTheme('2026-12-20'), WEEKS.at(-1))
})
