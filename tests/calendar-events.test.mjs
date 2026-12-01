import test from 'node:test'
import assert from 'node:assert/strict'
import { buildIcs, eventsByDay, makeEvent, parseIcs } from '../src/utils/calendarEvents.js'

const year = Array.from({ length: 12 }, (_, m) => [2027, m])
const plain = list => list.map(({ title, y, m, d, yearly }) => ({ title, y, m, d, yearly }))

test('a birthday shows every year, a one-time event only in its own year', () => {
  const list = [makeEvent('יום הולדת למשה', 1990, 3, 14, true, 'a'), makeEvent('חתונה', 2027, 6, 2, false, 'b'), makeEvent('ישן', 2025, 6, 2, false, 'c')]
  const map = eventsByDay(list, year)
  assert.deepEqual(map.get('2027-3-14'), ['יום הולדת למשה'])
  assert.deepEqual(map.get('2027-6-2'), ['חתונה'])
  assert.equal(map.size, 2)
})

test('a 29 February birthday lands on 28 February in a short year', () => {
  assert.deepEqual(eventsByDay([makeEvent('נועה', 2024, 2, 29, true, 'a')], year).get('2027-2-28'), ['נועה'])
})

test('empty names and impossible dates are refused, long names are cut', () => {
  assert.equal(makeEvent('  ', 2027, 1, 1, true), null)
  assert.equal(makeEvent('x', 2027, 2, 30, true), null)
  assert.equal(makeEvent('א'.repeat(80), 2027, 1, 1, true).title.length, 24)
})

test('what we save as a calendar file reads back the same', () => {
  const list = [makeEvent('הולדת לשמחה, 40', 1987, 12, 5, true, 'a'), makeEvent('טיול שנתי', 2027, 5, 31, false, 'b')]
  const ics = buildIcs(list, new Date(Date.UTC(2026, 11, 1)))
  assert.ok(ics.includes('RRULE:FREQ=YEARLY') && ics.includes('DTSTART;VALUE=DATE:19871205') && ics.includes('DTEND;VALUE=DATE:20270601'))
  assert.ok(ics.endsWith('END:VCALENDAR\r\n'))
  assert.deepEqual(plain(parseIcs(ics)), plain(list))
})

test('a Google Calendar export is read: folded lines, timed events, weekly repeats kept once', () => {
  const ics = ['BEGIN:VCALENDAR', 'BEGIN:VEVENT', 'DTSTART;TZID=Asia/Jerusalem:20270310T180000', 'RRULE:FREQ=WEEKLY;BYDAY=WE', 'SUMMARY:חוג', '  שחייה', 'END:VEVENT',
    'BEGIN:VEVENT', 'DTSTART;VALUE=DATE:20100704', 'RRULE:FREQ=YEARLY', 'SUMMARY:יום הולדת\\, דני', 'END:VEVENT', 'BEGIN:VEVENT', 'SUMMARY:בלי תאריך', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
  const got = parseIcs(ics)
  assert.equal(got.length, 2)
  assert.deepEqual(plain(got)[0], { title: 'חוג שחייה', y: 2027, m: 3, d: 10, yearly: false })
  assert.deepEqual(plain(got)[1], { title: 'יום הולדת, דני', y: 2010, m: 7, d: 4, yearly: true })
})
