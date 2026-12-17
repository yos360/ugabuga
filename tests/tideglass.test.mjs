import test from 'node:test'
import assert from 'node:assert/strict'
import { full, play, replay, restore, solve, start, status } from '../src/arcade/games/tideEngine.mjs'
import { levels, samples } from '../src/arcade/games/tideLevels.mjs'

const stages = [...levels, ...samples]
function countSolutions(state) {
  if (state.used === 7) return state.board ? 0 : 1
  let count = 0
  for (let p = 0; p < 3; p++) {
    for (let square = 0; square < 36; square++) {
      const next = play(state, p, square)
      if (next) count += countSolutions(next)
    }
  }
  return count
}

test('Tideglass has 48 distinct open stages and two independent expert samples', () => {
  assert.equal(levels.length, 48)
  assert.equal(samples.length, 2)
  assert.equal(new Set(stages.map(level => level[0])).size, 50)
  for (const [i, level] of stages.entries()) {
    const initial = start(level)
    assert.equal(full(initial.board), 0n)
    const solution = solve(initial)
    assert.equal(solution?.length, 3, 'stage ' + (i + 1))
    assert.equal(status(replay(level, solution)), 'won')
    assert.equal(status(replay(level, solution.slice(0, -1))), 'playing')
    if (i >= 40) assert.equal(countSolutions(initial), 1)
  }
})

test('Tideglass safely restores moves, including undo after a dead end', () => {
  const index = 48
  const level = stages[index]
  const initial = start(level)
  const [piece, at] = solve(initial)[0]
  const wrong = initial.hand[piece].placements.findIndex((mask, i) => mask && i !== at && !(mask & initial.board))
  assert.ok(wrong >= 0)
  const paths = stages.map(() => [])
  paths[index] = [[piece, wrong]]
  paths[0] = solve(start(stages[0]))
  const saved = restore(stages, JSON.stringify({ index, paths }))
  assert.deepEqual(saved, { index, paths })
  assert.equal(status(replay(level, saved.paths[index])), 'stuck')
  assert.equal(status(replay(level, saved.paths[index].slice(0, -1))), 'playing')
  assert.equal(status(replay(stages[0], saved.paths[0])), 'won')
  assert.equal(restore(stages, 'invalid').index, 0)
  assert.deepEqual(restore(stages, JSON.stringify({ index, paths: [[[1, 99]]] })).paths[0], [])
  assert.equal(play(play(initial, piece, at), piece, at), null)
})
