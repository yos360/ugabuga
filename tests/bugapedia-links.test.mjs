import test from 'node:test'
import assert from 'node:assert/strict'
import { searchLinks } from '../src/utils/bugapediaLocal.js'
const page = (to, title, score, hits = 1) => ({ to, title, score, hits })
test('a question about something we have gets our pages, the playable one before the term', () => {
  const asked = [], search = (_, q) => { asked.push(q); return [page('/pedia/chess', 'שחמט (מושג בספורט)', 20), page('/chess', 'שחמט אונליין', 15), page('/chess?x=1', 'שחמט', 14), page('/weak', 'לוח', 4)] }
  assert.deepEqual(searchLinks([], search, 'מה זה שחמט?').map(x => x.to), ['/chess', '/pedia/chess']); assert.deepEqual(asked, ['שחמט'])
})
test('a page that holds only part of the question is not offered', () => {
  assert.deepEqual(searchLinks([], () => [page('/a', 'צרפת', 12, 1)], 'בירת צרפת'), []); assert.deepEqual(searchLinks([], () => [page('/a', 'x', 99)], 'מה זה'), [])
})
