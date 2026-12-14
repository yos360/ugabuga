import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

// Every search entry needs a kind the search page knows (an unknown kind crashed /search on 14.12.2026).
test('search entries use only known kinds', () => {
  const idx = readFileSync(new URL('../src/data/searchIndex.js', import.meta.url), 'utf8')
  const known = new Set([...idx.slice(idx.indexOf('export const KINDS'), idx.indexOf('}\n', idx.indexOf('export const KINDS'))).matchAll(/^\s*(\w+):\s*\{/gm)].map(m => m[1]))
  assert.ok(known.has('page') && known.has('printable'))
  const data = readFileSync(new URL('../src/data/searchStatic.js', import.meta.url), 'utf8')
  const bad = [...data.matchAll(/\bkind\s*:\s*'(\w+)'/g)].map(m => m[1]).filter(k => !known.has(k))
  assert.deepEqual([...new Set(bad)], [])
})
