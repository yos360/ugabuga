import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
// 25.12.2026: the page went live before its database part, and no new supplier could save a card.
test('a new supplier can save a card also when the paid terms are not in the database', () => {
  const s = readFileSync(new URL('../src/pages/suppliers/SupplierAccount.jsx', import.meta.url), 'utf8')
  assert.match(s, /canSave=\{!!card \|\| offer===null \|\|/)
})
