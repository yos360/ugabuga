import test from 'node:test'
import assert from 'node:assert/strict'
import { RARE_QUESTIONS } from '../src/data/rareAnswers.js'
import { PER_DAY, answersOf, matchAnswer, skeleton, dayNumber, questionsOfDay, shareText } from '../src/utils/rareAnswer.js'

test('rare answer: the pool is big enough and every question is playable', () => {
  assert.ok(RARE_QUESTIONS.length >= 50, `only ${RARE_QUESTIONS.length} questions`)
  assert.equal(RARE_QUESTIONS.length % PER_DAY, 0, 'whole days only, so no day mixes the end and the start of the list')
  for (const q of RARE_QUESTIONS) {
    assert.ok(q.a.length >= 12, `${q.q}: ${q.a.length} answers`)
    const answers = answersOf(q)
    const points = answers.map(a => a.points)
    assert.equal(Math.min(...points), 10, q.q)
    assert.equal(Math.max(...points), 100, q.q)
    // no spelling may lead to two different answers
    const keys = answers.flatMap(a => a.full)
    assert.equal(new Set(keys).size, keys.length, `${q.q}: two answers share a spelling`)
    // every listed spelling finds its own answer
    q.a.forEach(([name, , ...aliases], i) => { for (const w of [name, ...aliases]) assert.equal(matchAnswer(answers, w), i, `${q.q}: ${w}`) })
  }
})

test('rare answer: a letter question only lists answers that start with that letter', () => {
  for (const q of RARE_QUESTIONS) {
    const letter = (q.q.match(/באות ([א-ת])(?:['׳]|\s|$)/) || [])[1]
    if (letter) for (const row of q.a) for (const w of [row[0], ...row.slice(2)]) assert.equal(w[0], letter, `${q.q}: ${w}`)
  }
})

test('rare answer: matching forgives spelling but not a different word', () => {
  const answers = answersOf({ q: 'חיה', a: [['קוף', 60], ['קנגורו', 12], ['קיפוד', 20], ['קרנף', 5], ['היפופוטם', 3]] })
  assert.equal(matchAnswer(answers, 'קנגרו'), 1)       // כתיב חסר
  assert.equal(matchAnswer(answers, ' קִיפּוֹד! '), 2)   // niqqud, spaces, punctuation
  assert.equal(matchAnswer(answers, 'קיפודד'), 2)      // one typo
  assert.equal(matchAnswer(answers, 'הקרנף'), 3)       // leading ה
  assert.equal(matchAnswer(answers, 'היפופוטם'), 4)    // a real leading ה stays
  assert.equal(matchAnswer(answers, 'קו'), -1)
  assert.equal(matchAnswer(answers, 'כלב'), -1)
  assert.equal(skeleton('שלום'), skeleton('שלם'))
  assert.deepEqual(answers.map(a => a.points), [10, 60, 30, 80, 100])
})

test('rare answer: the same day gives everyone the same five questions', () => {
  const day = dayNumber(new Date('2026-12-05T10:00:00Z'))
  assert.equal(day, 3)
  assert.equal(dayNumber(new Date('2026-12-05T21:59:00Z')), 3) // 23:59 in Israel
  assert.equal(dayNumber(new Date('2026-12-05T22:01:00Z')), 4) // just after midnight in Israel
  const a = questionsOfDay(RARE_QUESTIONS, day), b = questionsOfDay(RARE_QUESTIONS, day + 1)
  assert.equal(a.length, PER_DAY)
  assert.deepEqual(a.map(x => x.id), [15, 16, 17, 18, 19])
  assert.ok(!a.some(x => b.some(y => y.id === x.id)))
  assert.match(shareText(0, [{ points: 100 }, { points: 50 }, { points: 10 }, { points: 0 }, { points: 80 }]), /#1\n🟩🟨🟧⬜🟩 240\/500/)
})
