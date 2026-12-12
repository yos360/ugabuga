import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { LETTERS, QUESTIONS, SENTENCES, SEQUENCE, STORY, TITLE, WORDS, plain } from '../src/data/winterLettersStory.js'

const FINAL = { ם: 'מ', ן: 'נ', ץ: 'צ', ף: 'פ', ך: 'כ' }
const lettersOf = t => [...new Set([...plain(t)].filter(c => /[א-ת]/.test(c)).map(c => FINAL[c] || c))]
const readable = [TITLE, ...STORY.map(([, s]) => s), ...SENTENCES, ...WORDS.map(([, w]) => w), ...SEQUENCE.map(([, s]) => s)]

test('story, sentences, word cards and sequence use only the six letters', () => {
  assert.deepEqual([...LETTERS].sort(), ['א', 'ב', 'ת', 'ר', 'ק', 'מ'].sort())
  for (const t of readable) {
    const bad = lettersOf(t).filter(l => !LETTERS.includes(l))
    assert.deepEqual(bad, [], t)
  }
  for (const l of LETTERS) assert.ok(STORY.some(([, s]) => lettersOf(s).includes(l)), `story uses ${l}`)
})

test('every readable text is pointed and unique', () => {
  for (const t of readable) assert.notEqual(plain(t), t, t)
  assert.equal(new Set(SENTENCES).size, SENTENCES.length)
  assert.equal(new Set(WORDS.map(([, w]) => w)).size, WORDS.length)
})

test('questions: three distinct picture options and a valid answer', () => {
  assert.ok(QUESTIONS.length >= 5)
  const answers = QUESTIONS.map(([, , a]) => a)
  assert.ok(new Set(answers).size > 1, 'answers are not always in the same place')
  for (const [q, opts, a] of QUESTIONS) {
    assert.equal(opts.length, 3, q)
    assert.equal(new Set(opts.map(([, w]) => w)).size, 3, q)
    for (const [pic, w] of opts) assert.ok(pic && w, q)
    assert.ok(Number.isInteger(a) && a >= 0 && a < 3, q)
  }
})

test('sequence follows the story order', () => {
  const at = s => STORY.findIndex(([, line]) => plain(line).includes(plain(s).replace(/[!.]/g, '')))
  const idx = SEQUENCE.map(([, s]) => at(s))
  assert.ok(idx.every(i => i >= 0), JSON.stringify(idx))
  assert.deepEqual([...idx].sort((a, b) => a - b), idx)
})

test('page is routed, searchable and in the sitemap', () => {
  const path = '/letters/winter-story-few-letters'
  assert.ok(readFileSync('src/App.jsx', 'utf8').includes(`path="${path}"`))
  assert.ok(readFileSync('src/data/searchStatic.js', 'utf8').includes(`to: '${path}'`))
  assert.ok(readFileSync('public/sitemap-static.xml', 'utf8').includes(`https://ugabuga.co.il${path}<`))
})
