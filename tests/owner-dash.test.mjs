import test from 'node:test'
import assert from 'node:assert/strict'
import { actionText, dayStart, onRequestGet, people } from '../functions/api/dash.js'
test('numbers page: no answer without the key', async () => {
  for (const h of [{}, { 'x-dash-key': 'wrong-key' }]) assert.equal((await onRequestGet({ request: new Request('https://x.co/api/dash', { headers: h }), env: {} })).status, 404)
})
test('numbers page: Israel day start and Hebrew actions', () => {
  assert.equal(dayStart(Date.parse('2026-12-24T11:00:05Z')), Date.parse('2026-12-23T22:00:00Z') / 1000)
  assert.deepEqual(actionText({ category: 'game', action: 'open', path: '/games/snakes' }), ['פתחו', 'משחקים · snakes'])
  assert.deepEqual(actionText({ category: 'page', action: 'open', path: '/' }), ['פתחו', 'עמוד הבית'])
})
test('numbers page: actions are grouped by person, without the visitor code', () => {
  const r = (v, at, x) => ({ v, at, category: 'page', action: 'open', path: '/games', source: 'internal', device: 'mobile', country: 'IL', ...x })
  const out = people([r('aaaaaa', '2026-12-24T11:03:00Z'), r('bbbbbb', '2026-12-24T11:02:00Z', { path: '/admin' }), r('aaaaaa', '2026-12-24T11:01:00Z', { source: 'google' })])
  assert.equal(people([r('aaaaaa', '2026-12-24T11:03:00Z')], { aaaaaa: 95 })[0].secs, 95)
  assert.equal(out[0].secs, 0)
  assert.equal(out.length, 2); assert.equal(out[0].steps.length, 2); assert.equal(out[0].from, 'גוגל'); assert.equal(out[0].country, 'IL'); assert.equal(out[1].steps[0].p, null)
  assert.ok(!JSON.stringify(out).includes('aaaaaa'))
})
