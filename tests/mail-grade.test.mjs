import test from 'node:test'
import assert from 'node:assert/strict'
import { gradeItems } from '../functions/api/mail.js'
import { normalizeMail } from '../src/utils/mailPreferences.js'
test('weekly mail by class', () => {
  const g = gradeItems('3', '2026-12-24')
  assert.equal(g.name, 'כיתה ג׳'); assert.equal(g.items.length, 8); assert.equal(g.items[0].path, '/classroom/this-week?k=3'); assert.match(g.items[1].path, /^\/math\/grade-3\//); assert.equal(g.items.at(-1).path, '/booklets/tu-bishvat-grade-3'); assert.equal(g.items.at(-2).path, '/games/kita-g')
  assert.equal(gradeItems('gan', '2026-12-24').items.length, 8); assert.equal(gradeItems('', '2026-12-24'), null); assert.equal(gradeItems(null, '2026-12-24'), null)
  assert.equal(normalizeMail({ email: 'a@b.co', weekly: true, grade: '2' }).grade, '2'); assert.equal(normalizeMail({ email: 'a@b.co', weekly: true, grade: '99' }).grade, '')
})
