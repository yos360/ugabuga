import test from 'node:test'
import assert from 'node:assert/strict'
import { PLAN, TENSES, VERBS, isRight, makeSheet } from '../src/learn/englishGrammar/tenses.js'
test('every sheet has full sections, one right option and answers that are accepted', () => {
  for (const t of [...TENSES, 'mix']) for (const l of Object.keys(PLAN)) for (let n = 1; n <= 60; n++) {
    const s = makeSheet(t, l, n), all = s.flatMap(x => x.items)
    assert.deepEqual(s, makeSheet(t, l, n)); assert.equal(new Set(all.map(x => x.q)).size, all.length)
    for (const i of all) {
      assert.ok(i.a.every(a => isRight(i, a))); assert.ok(!isRight(i, '')); assert.ok(!/undefined|  /.test(i.q + i.a))
      if (i.options) { assert.equal(new Set(i.options).size, 3); assert.equal(i.options.filter(o => isRight(i, o)).length, 1) }
      if (!i.q.includes('___')) assert.ok(!isRight(i, i.q))
    }
  }
})
test('short and long forms are the same answer', () => {
  assert.ok(isRight({ a: ["She doesn't walk."] }, 'she does not walk')); assert.ok(isRight({ a: ["We won't go."] }, 'We will not go.')); assert.ok(isRight({ a: ['is walking'] }, 'Is walking '))
  assert.ok(VERBS.every(v => v.f.length === 5 && v.o.length > 1))
})
