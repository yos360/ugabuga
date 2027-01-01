import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { AFFILIATE_TOPICS } from '../src/data/affiliate.js'
import { RSVP_SPONSORS, SPONSORS } from '../src/data/sponsors.js'
import { FITS, interest, BRAIN_CARDS, CORNER_CARDS, TIMELY_CARDS, cornerQuiet, firstCorner, nextCorner, pickCorner, timelyCards } from '../src/data/cornerCards.js'
import { actionText, adName, ads } from '../functions/api/dash.js'

test('every corner card leads to a real page and has its own id', () => {
  const app = fs.readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8'), map = fs.readFileSync(new URL('../public/sitemap-static.xml', import.meta.url), 'utf8')
  assert.equal(new Set([...CORNER_CARDS, ...TIMELY_CARDS].map(c => c.id)).size, CORNER_CARDS.length + TIMELY_CARDS.length)
  for (const c of [...CORNER_CARDS, ...TIMELY_CARDS]) assert.ok(app.includes(`path="${c.to}"`) || map.includes(`ugabuga.co.il${c.to}<`), c.to)
})
test('another card each time, never one about the page itself or a closed one', () => {
  const seen = []; let i = 0
  for (let k = 0; k < CORNER_CARDS.length; k++) { const [c, at] = nextCorner('/', i, undefined, Date.parse('2026-12-28')); seen.push(c.id); i = at + 1 }
  assert.equal(new Set(seen).size, CORNER_CARDS.length)
  assert.notEqual(nextCorner('/printables/calendar-2027', CORNER_CARDS.findIndex(c => c.id === 'calendar'))[0].id, 'calendar')
  assert.notEqual(nextCorner('/', 0, id => id === 'iq')[0].id, 'iq')
  assert.equal(nextCorner('/', 0, () => true), null)
  assert.notEqual(nextCorner('/', CORNER_CARDS.findIndex(c => c.id === 'calendar'), undefined, Date.parse('2027-03-01'))[0].id, 'calendar')
})
test('a new visitor starts anywhere in the list, so every card is seen', () => {
  assert.equal(firstCorner(() => 0), 0); assert.equal(firstCorner(() => 0.9999), CORNER_CARDS.length - 1)
})
test('the owner never sees a raw code', () => {
  const ids = [...AFFILIATE_TOPICS.map(t => 'ali-' + t.id), ...SPONSORS.map(s => s.id), ...RSVP_SPONSORS.map(s => s.id), 'collage-promo-home', 'rsvp-slot', 'rsvp-iq', 'club-wink', 'something-new']
  for (const id of ids) { assert.match(adName(id), /[א-ת]/, id); assert.ok(!adName(id).includes(id), id) }
  assert.match(adName('ali-school'), /עלי אקספרס: לבית הספר/)
})
test('no pop-up in games, tests, event forms and pages without ads', () => {
  for (const p of ['/online-games', '/online-games/matchsticks', '/adults/my-time', '/kids', '/iq-test', '/rsvp/wedding', '/admin/board', '/tools/memory-movie', '/typing/test']) assert.ok(cornerQuiet(p), p)
  // While "בוגה לעזרת חבר" is the front page (data/atHomeOn.js) nothing pops up on `/`; the regular home page keeps its pop-up.
  for (const p of ['/home-classic', '/printables/coloring', '/learn/reading/grade-3', '/unseen/english/grade-7']) assert.ok(!cornerQuiet(p), p)
})
test('the numbers page says what was seen and pressed in words', () => {
  assert.deepEqual(actionText({ category: 'sponsor:pop-show', action: 'use' }), ['💬 הוצג להם', 'פופ־אפ (בזמן שהיו בדף הזה)'])
  assert.match(actionText({ category: 'sponsor:pop-show-iq', action: 'use' })[1], /^פופ־אפ: .+ \(בזמן שהיו בדף הזה\)$/)
  assert.match(adName('pop-rsvp'), /פופ־אפ: יש אירוע/)
  assert.deepEqual(ads([['pop-show', 9, 7], ['pop-iq', 2, 2]]), { seen: 7, list: [[adName('pop-iq'), 2]] })
  assert.equal(ads(null), null)
})
test('the hour, the week and special days bring their own cards, in Israel time', () => {
  const at = iso => timelyCards(Date.parse(iso)).map(c => c.id)
  assert.deepEqual(at('2027-02-16T19:00:00+02:00'), ['bedtime', 'evening'])
  assert.deepEqual(at('2027-02-16T07:00:00+02:00'), ['morning', 'morning-chart'])
  assert.deepEqual(at('2027-02-17T13:00:00+02:00'), ['shabbat', 'parasha'])
  assert.deepEqual(at('2027-02-19T17:30:00+02:00'), ['bedtime', 'evening'])
  assert.deepEqual(at('2027-02-16T13:00:00+02:00'), [])
  assert.ok(at('2026-12-31T13:00:00+02:00').includes('day-hebrew')); assert.ok(!at('2027-01-01T13:00:00+02:00').includes('day-hebrew'))
  const wed = Date.parse('2027-02-17T13:00:00+02:00')
  assert.equal(pickCorner('/', 0, undefined, wed, () => 0, false)[0].id, 'shabbat'); assert.equal(pickCorner('/', 0, undefined, wed, () => 0.9, false)[0].id, 'iq')
})
test('one pop-up a day for each visitor', () => {
  for (const f of ['ui/CornerCard', 'holidays/HolidayCalendarPop']) assert.match(fs.readFileSync(new URL(`../src/components/${f}.jsx`, import.meta.url), 'utf8'), /popSeenToday\(\)[\s\S]*markPop\(\)/, f)
})

test('nothing pops up over a prayer, a day of mourning or a story, and never a card about the page itself', () => {
  for (const p of ['/blessings', '/blessings/birkat-hamazon', '/holidays/blessings/yom-hazikaron', '/holidays/yom-hazikaron', '/holidays/yom-kippur', '/stories/some-story', '/books/peretz', '/family/bedtime-story', '/contact']) assert.ok(cornerQuiet(p), p)
  for (const p of ['/stories', '/books', '/parasha', '/shabbat-times/tel-aviv', '/holidays/purim']) assert.ok(!cornerQuiet(p), p)
  const wed = Date.parse('2026-12-30T10:00:00+02:00'), got = path => { const out = new Set(); for (let r = 0; r < 1; r += 0.05) for (let i = 0; i < CORNER_CARDS.length; i++) for (const q of [0.1, 0.9]) { let k = 0; const c = pickCorner(path, i, undefined, wed, () => (k++ ? r : q), false); if (c) out.add(c[0].id) } return out }
  assert.ok(got('/').has('parasha')); assert.ok(got('/').has('shabbat'))
  for (const [path, id] of [['/parasha', 'parasha'], ['/parasha/vayigash', 'parasha'], ['/parasha/vayigash', 'shabbat'], ['/shabbat-times/tel-aviv', 'shabbat'], ['/shabbat-activities/x', 'shabbat'], ['/adults/crosswords/1', 'crossword'], ['/tools/riddles', 'riddle'], ['/printables/calendar-2028', 'calendar'], ['/how-to-draw/cat', 'draw'], ['/suppliers/category/cakes', 'suppliers']]) assert.ok(!got(path).has(id), `${id} on ${path}`)
})
test('all kinds of pop-ups are on, and the switch for brain training only still works (off since 30.12.2026)', () => {
  // While "בוגה לעזרת חבר" is the front page (data/atHomeOn.js) nothing pops up on `/`; the regular home page keeps its pop-up.
  for (const p of ['/home-classic', '/printables/coloring', '/holidays/purim', '/adults/crosswords', '/learn/reading/grade-3']) for (const r of [0, 0.3, 0.6, 0.99]) assert.equal(pickCorner(p, 0, undefined, Date.now(), () => r, true)[0].to, '/brain-training', p)
  assert.equal(pickCorner('/', 0, id => id !== 'brain-bell', Date.now(), Math.random, true)[0].id, 'brain-bell'); assert.equal(pickCorner('/', 0, () => true, Date.now(), Math.random, true), null)
  const wed = Date.parse('2027-02-17T13:00:00+02:00'); assert.notEqual(pickCorner('/printables/coloring', 0, undefined, wed)[0].to, '/brain-training')
  for (const c of BRAIN_CARDS) assert.match(adName('pop-' + c.id), /פופ־אפ: /)
  for (const p of ['/online-games', '/kids', '/brain-training']) assert.ok(cornerQuiet(p), p)
})

test('a pop-up that fits what the visitor is busy with, only after two minutes (owner, 1.1.2027)', async () => {
  assert.equal(interest('/online-games/matchsticks'), 'play'); assert.equal(interest('/learn/reading/grade-3'), 'teach'); assert.equal(interest('/printables/coloring'), 'print'); assert.equal(interest('/birthday/ideas'), 'party'); assert.equal(interest('/about'), '')
  const ids = new Set(CORNER_CARDS.map(c => c.id))
  for (const k in FITS) for (const id of FITS[k]) assert.ok(ids.has(id), id)
  for (const r of [0, 0.3, 0.69]) assert.ok(FITS.teach.includes(pickCorner('/', 0, undefined, Date.parse('2027-01-05T13:00:00+02:00'), () => r, false, 'teach')[0].id))
  assert.notEqual(pickCorner('/live', 0, undefined, Date.now(), () => 0, false, 'teach')[0].id, 'live')
  assert.equal(pickCorner('/', 0, undefined, Date.parse('2027-01-05T13:00:00+02:00'), () => 0.9, false, 'play')[0].id, 'iq')
  const { popWait } = await import('../src/utils/onePop.js'), now = Date.now()
  assert.ok(popWait(now) > 110000); assert.equal(popWait(now + 121000), 0)
})
