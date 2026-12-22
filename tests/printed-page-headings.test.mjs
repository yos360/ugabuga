import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { execSync } from 'node:child_process'
// The pre-render waits for exactly one <h1> on a page: a second one inside a printed page (.buga-a4) fails the whole deploy.
test('printed pages shown on the screen do not use h1', () => {
  const files = execSync("grep -rlE 'buga-a4' src --include=*.jsx", { encoding: 'utf8' }).trim().split('\n').filter(f => /kidstable|nine\/|ReadingPassport/.test(f))
  assert.ok(files.length >= 3)
  for (const f of files) for (const line of readFileSync(f, 'utf8').split('\n')) if (/buga-a4|<Page /.test(line)) assert.ok(!/<h1/.test(line), f)
})
