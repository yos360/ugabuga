import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { SPECIAL_DAYS, PATH } from '../src/data/specialDays.js'
import { HOLIDAYS } from '../src/data/schoolHolidays.js'
import { LEVELS, rangeFor } from '../src/data/schoolHolidaysLib.js'

const heb = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long', timeZone: 'UTC' })

test('dates match the Hebrew calendar, this year and next', () => {
  for (const d of SPECIAL_DAYS.filter(x => x.date)) for (const date of [d.date, d.next].filter(Boolean)) {
    assert.equal(heb.format(new Date(date)), d.heb.join(' '), `${d.id} ${date}`)
  }
})

test('unique ids, in date order, and none is a day off', () => {
  assert.equal(new Set(SPECIAL_DAYS.map(d => d.id)).size, SPECIAL_DAYS.length)
  const dates = SPECIAL_DAYS.filter(d => d.date).map(d => d.date)
  assert.deepEqual(dates, [...dates].sort())
  for (const date of dates) for (const b of HOLIDAYS.filter(x => x.kind === 'break')) for (const l of LEVELS) {
    const r = rangeFor(b, l.id)
    assert.ok(date < r.from || date > r.to, `${date} falls in ${b.slug}`)
  }
})

test('the page and every page it links to exist', () => {
  const sitemap = readFileSync('public/sitemap-static.xml', 'utf8')
  for (const p of [PATH, ...SPECIAL_DAYS.flatMap(d => d.links.map(([to]) => to))]) assert.ok(sitemap.includes(`https://ugabuga.co.il${p}</loc>`), p)
})
