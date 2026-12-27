import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
test('the crazy letter game shows a letter, and never a final letter', () => {
  const s = readFileSync('src/components/games/CrazyLetter.jsx', 'utf8')
  for (const [, l] of s.matchAll(/\[\.\.\.'([^']+)'\]/g)) assert.ok(!/[ךםןףץ]/.test(l) && new Set(l).size === l.length, l)
  assert.match(readFileSync('src/components/games/GamePlayer.jsx', 'utf8'), /haot-hameshugaat' && <CrazyLetter/)
})
