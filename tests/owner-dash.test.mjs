import test from 'node:test'
import assert from 'node:assert/strict'
import { actionText, dayStart, onRequestGet } from '../functions/api/dash.js'
test('numbers page: no answer without the key', async () => {
  for (const h of [{}, { 'x-dash-key': 'fef9b61bec' }]) assert.equal((await onRequestGet({ request: new Request('https://x.co/api/dash', { headers: h }), env: {} })).status, 404)
})
test('numbers page: Israel day start and Hebrew actions', () => {
  assert.equal(dayStart(Date.parse('2026-12-24T11:00:05Z')), Date.parse('2026-12-23T22:00:00Z') / 1000)
  assert.deepEqual(actionText({ category: 'game', action: 'open', path: '/games/snakes' }), ['פתחו', 'משחקים · snakes'])
  assert.deepEqual(actionText({ category: 'page', action: 'open', path: '/' }), ['פתחו', 'עמוד הבית'])
})
