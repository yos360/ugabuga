// Listening to several stories in a row on /stories, and the lengths shown next to the choices.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const { BEDTIME_STORIES, STORY_AGES } = await import('../src/data/bedtimeStories.js')
const { STORY_SECONDS, listenMinutes } = await import('../src/data/storyAudio.js')
const { nightPlaylist } = await import('../src/pages/stories/storyReading.js')
const index = JSON.parse(readFileSync(new URL('../public/audio/stories/index.json', import.meta.url), 'utf8'))

test('every story has a recording that fits its text, and a measured length', () => {
  assert.deepEqual(Object.keys(STORY_SECONDS).sort(), BEDTIME_STORIES.map(s => s.slug).sort())
  for (const s of BEDTIME_STORIES) {
    assert.equal(index[s.slug], s.body.length + 2, s.slug)
    assert.ok(STORY_SECONDS[s.slug] > 120 && STORY_SECONDS[s.slug] < 420, s.slug)
  }
})

test('stories in a row: all paragraphs in order, one good night at the end', () => {
  const three = BEDTIME_STORIES.slice(0, 3).map(s => ({ slug: s.slug, count: index[s.slug], paragraphs: s.body.length }))
  const list = nightPlaylist(three)
  assert.equal(list.length, three.reduce((n, e) => n + e.count, 0) - 2)
  assert.equal(list.filter(i => i.p === -2).length, 1)
  assert.equal(list.at(-1).p, -2)
  assert.deepEqual([...new Set(list.map(i => i.slug))], three.map(e => e.slug))
  // A story whose recording is missing is left out, and the good night stays.
  assert.equal(nightPlaylist([three[0], { ...three[1], count: 0 }]).at(-1).p, -2)
  assert.deepEqual(nightPlaylist([]), [])
})

test('every age has enough stories for five in a row', () => {
  for (const a of STORY_AGES) assert.ok(BEDTIME_STORIES.filter(s => s.age === a.id).length >= 5, a.id)
  assert.equal(listenMinutes(['snail-and-sparrow']), 4)
})
