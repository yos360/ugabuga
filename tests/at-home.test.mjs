// "בבית עם הילדים" (src/data/atHome.js): every card opens a real page, nothing is sold, and nothing pops up there.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { AT_HOME_GROUPS, AT_HOME_MORE, AT_HOME_HEAD, AT_HOME_LEAD, AT_HOME_OPEN, AT_HOME_CLOCK } from '../src/data/atHome.js'
import { OPEN_UNTIL, OPEN_DAY } from '../src/data/openNow.js'
import { solemn } from '../src/utils/solemn.js'
const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8')
const cards = AT_HOME_GROUPS.flatMap(([, c]) => c)
test('every address in the zone is a route of the site', () => {
  for (const to of [...cards.map(c => c[0]), ...AT_HOME_MORE.map(m => m[0]), ...AT_HOME_CLOCK.map(c => c[2]), '/at-home', '/home-classic']) assert.ok(app.includes(`path="${to}"`), to)
})
// Owner 2.1.2027 13:20: "שיהיה מחולק לפי אזורים ושעות". The page is one day: the hours only go forward, and every hour has its picture.
test('the day runs by hours, the no-screen area opens it, each address once, no price and no alarm words', () => {
  assert.ok(AT_HOME_GROUPS.length >= 10 && AT_HOME_GROUPS.length <= 11)
  assert.equal(AT_HOME_GROUPS[0][0], 'במרחב המוגן, בלי מסך ובלי אינטרנט')
  const hours = AT_HOME_GROUPS.map(g => g[2].from).filter(Boolean); assert.deepEqual(hours, [...hours].sort((a, b) => a - b))
  const page = readFileSync(new URL('../src/components/home/day/DayPage.jsx', import.meta.url), 'utf8')
  for (const [, , { key, at, nav, say }] of AT_HOME_GROUPS) { assert.ok(at && nav && say, key); assert.ok(key === 'xo' || key === 'lava' || page.includes(`${key}: [scenes.`), key) }
  for (const name of ['להרגיע את הילדים', 'משחקים עם הילדים', 'פעילויות עם הילדים', 'לומדים מהבית', 'חדש כל יום', 'בית ספר בבית, חינוך ביתי לפי כיתה', 'מורים ומורות, מלמדים מהבית']) assert.ok(AT_HOME_GROUPS.some(g => g[0] === name), name)
  assert.equal(new Set(cards.map(c => c[0])).size, cards.length)
  assert.ok(cards.length >= 40 && cards.length <= 60)
  assert.equal(AT_HOME_CLOCK.length, 5)
  // owner 2.1.2027 14:51: teachers start with a real one-on-one lesson, without signing up
  const teach = AT_HOME_GROUPS.find(g => g[2].key === 'lesson'); assert.equal(teach[2].go[0], '/one-on-one/desk?try'); assert.equal(teach[1][0][0], '/one-on-one')
  const text = AT_HOME_HEAD + AT_HOME_LEAD + cards.map(c => c[2] + c[3]).join(' ') + AT_HOME_GROUPS.map(g => g[0] + g[2].say).join(' ') + AT_HOME_CLOCK.map(c => c[0] + c[1]).join(' ')
  assert.doesNotMatch(text, /₪|\$|מלחמה|אזעק|טיל|ממ"ד|בלי קליטה|אופליין/)
})
test('no pop-up on the page, also while it is the front page', () => { assert.ok(solemn('/at-home')); assert.ok(solemn('/')); assert.ok(!solemn('/at-homework')); assert.ok(!solemn('/home-classic')) })
test('one switch puts the regular home page back', () => {
  assert.match(app, /path="\/" element=\{AT_HOME_ON \? <AtHome \/> : <Home \/>\}/)
  assert.match(app, /path="\/home-classic" element=\{<Home \/>\}/)
})
test('the free group ends on the same date as data/openNow.js', () => { assert.deepEqual(AT_HOME_OPEN, [OPEN_UNTIL, OPEN_DAY]) })
