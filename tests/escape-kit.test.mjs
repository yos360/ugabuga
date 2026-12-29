import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { ESCAPE_ROOMS } from '../src/data/escapeRooms.js'
import { easyKit, easyKitPages, kitPages } from '../src/utils/escapeKit.js'

test('the number of pages on the print buttons is what the kit prints', () => {
  const kit = fs.readFileSync(new URL('../src/components/escape/EscapePrintKit.jsx', import.meta.url), 'utf8')
  // facilitator sheet + the card repeated for each stage + certificate
  assert.equal(kit.match(/<article /g).length, 3)
  for (const room of ESCAPE_ROOMS) assert.equal(easyKitPages(room), easyKit(room).steps.length + 2, room.id)
  assert.equal(kitPages(6), 8) // the FAQ on the hub says 8
})
