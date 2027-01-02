// "בבית עם הילדים" (src/data/atHome.js): every card opens a real page, nothing is sold, and nothing pops up there.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { AT_HOME_GROUPS, AT_HOME_MORE, AT_HOME_HEAD, AT_HOME_LEAD, AT_HOME_OPEN } from '../src/data/atHome.js'
import { OPEN_UNTIL, OPEN_DAY } from '../src/data/openNow.js'
import { solemn } from '../src/utils/solemn.js'
const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8')
const cards = AT_HOME_GROUPS.flatMap(([, c]) => c)
test('every address in the zone is a route of the site', () => {
  for (const to of [...cards.map(c => c[0]), ...AT_HOME_MORE.map(m => m[0]), '/at-home', '/home-classic']) assert.ok(app.includes(`path="${to}"`), to)
})
// Owner 2.1.2027 11:26: shelter games, calming, games and activities come first; the free things are a group while they are open.
test('the four groups the owner asked for come first, each address once, no price and no alarm words', () => {
  assert.ok(AT_HOME_GROUPS.length >= 7 && AT_HOME_GROUPS.length <= 8)
  assert.deepEqual(AT_HOME_GROUPS.slice(0, 4).map(g => g[0]), ['במרחב המוגן, בלי מסך ובלי אינטרנט', 'להרגיע את הילדים', 'משחקים עם הילדים', 'פעילויות עם הילדים'])
  assert.equal(new Set(cards.map(c => c[0])).size, cards.length)
  assert.ok(cards.length >= 30 && cards.length <= 42)
  const text = AT_HOME_HEAD + AT_HOME_LEAD + cards.map(c => c[2] + c[3]).join(' ')
  assert.doesNotMatch(text, /₪|\$|מלחמה|אזעק|טיל|ממ"ד|בלי קליטה|אופליין/)
})
test('no pop-up on the page, also while it is the front page', () => { assert.ok(solemn('/at-home')); assert.ok(solemn('/')); assert.ok(!solemn('/at-homework')); assert.ok(!solemn('/home-classic')) })
test('one switch puts the regular home page back', () => {
  assert.match(app, /path="\/" element=\{AT_HOME_ON \? <AtHome \/> : <Home \/>\}/)
  assert.match(app, /path="\/home-classic" element=\{<Home \/>\}/)
})
test('the free group ends on the same date as data/openNow.js', () => { assert.deepEqual(AT_HOME_OPEN, [OPEN_UNTIL, OPEN_DAY]) })
