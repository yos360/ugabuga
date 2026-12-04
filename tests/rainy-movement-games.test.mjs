import test from 'node:test'
import assert from 'node:assert/strict'
import { RAINY_AGES, RAINY_MOVEMENT_GAMES } from '../src/data/rainyMovementGames.js'

test('rainy-day movement games: 15 games, unique ids, 5 per age group', () => {
  assert.equal(RAINY_MOVEMENT_GAMES.length, 15)
  assert.equal(new Set(RAINY_MOVEMENT_GAMES.map(g => g.id)).size, 15)
  for (const a of RAINY_AGES) assert.equal(RAINY_MOVEMENT_GAMES.filter(g => g.age === a.id).length, 5, a.id)
  for (const g of RAINY_MOVEMENT_GAMES) for (const k of ['title', 'emoji', 'time', 'players', 'needs', 'how']) assert.ok(g[k], `${g.id}.${k}`)
})
