import { test } from 'node:test'
import assert from 'node:assert/strict'
import { calendarPrintPath, calendarPrintSelection } from '../src/utils/calendarPrintSelection.js'
const months = y => Array.from({length: 12}, (_, m) => [y, m])

test('existing canonical calendar pages get explicit format links; unsupported years have no link', () => {
  assert.equal(calendarPrintPath(2027, 'year'), '/printables/calendar-2027?layout=year')
  assert.equal(calendarPrintPath(2027, 'month'), '/printables/calendar-2027?layout=month')
  assert.equal(calendarPrintPath(2027, 'single', 12), '/printables/calendar-2027?layout=single&month=12')
  assert.equal(calendarPrintPath(2028, 'single', 2), '/printables/calendar-2028?layout=single&month=2')
  assert.equal(calendarPrintPath(2027, 'single', 13), '/printables/calendar-2027?layout=month')
  assert.equal(calendarPrintPath(2026, 'year'), null)
})
test('print choice supports default, annual, full months, and one month safely', () => {
  assert.deepEqual(calendarPrintSelection(new URLSearchParams(), months(2027)), {view: 'month', edit: 0})
  assert.deepEqual(calendarPrintSelection(new URLSearchParams('layout=year'), months(2027)), {view: 'year', edit: 0})
  assert.deepEqual(calendarPrintSelection(new URLSearchParams('layout=single&month=12'), months(2027)), {view: 'single', edit: 11})
  assert.deepEqual(calendarPrintSelection(new URLSearchParams('layout=single&month=-1'), months(2027)), {view: 'single', edit: 0})
  assert.deepEqual(calendarPrintSelection(new URLSearchParams('layout=garbage&month=NaN'), months(2027)), {view: 'month', edit: 0})
  const school = [...months(2026).slice(8), ...months(2027).slice(0, 8)]
  assert.deepEqual(calendarPrintSelection(new URLSearchParams('layout=single&month=1'), school), {view: 'single', edit: 4})
})
