import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { BOOKS, BOOK, CHAPTER } from '../src/data/books/index.js'
import { bare, pieces } from '../src/books/text.js'
import { bookSheet, chapterSheet } from '../src/books/worksheet.js'

const text = Object.fromEntries(BOOKS.map(b => [b.slug, JSON.parse(readFileSync(new URL(`../public/books-data/${b.slug}.json`, import.meta.url), 'utf8'))]))
const squash = s => s.replace(/§/g, '').replace(/\s+/g, ' ')

test('only books whose author and translator died before 1956', () => {
  for (const b of BOOKS) { assert.ok(!b.died || b.died < 1956, b.slug); if (b.tr) assert.ok(b.trDied && b.trDied < 1956, b.slug) }
})
test('every book has its text, chapters with names, and a page in the sitemap', () => {
  const map = readFileSync(new URL('../public/sitemap-static.xml', import.meta.url), 'utf8')
  for (const b of BOOKS) {
    assert.equal(text[b.slug].chapters.length, b.n || 1, b.slug); assert.ok(map.includes(`/books/${b.slug}<`), b.slug)
    for (const c of text[b.slug].chapters) { assert.ok(c.title && c.paras.length, b.slug); assert.ok(!c.paras.some(p => /<\w+|&\w+;|\.jpg/.test(p)), `${b.slug} ${c.title}`) }
  }
})
test('worksheets: answers come from the text and match the exercise', () => {
  for (const b of BOOKS) {
    const ch = text[b.slug].chapters
    ch.forEach((chapter, index) => {
      const s = chapterSheet({ ...b, chapter, index }), all = squash(chapter.paras.join(' '))
      assert.ok(s.open.length >= 4)
      for (const x of s.fill.items) { assert.ok(all.includes(squash(x.text.replace('__________', x.answer))), `${b.slug} ${index}: ${x.text}`); assert.ok(s.fill.bank.includes(x.answer)) }
      if (s.order) { const at = s.order.items.map(x => all.indexOf(squash(x))); const right = [...at].sort((a, c) => a - c); assert.deepEqual(at.map(x => right.indexOf(x) + 1), s.order.answer, `${b.slug} ${index}`) }
    })
    const w = bookSheet({ ...b, chapters: ch })
    for (const x of w.quotes) assert.ok(w.options.includes(x.answer))
  }
})
test('our own questions belong to books and chapters that exist', () => {
  for (const slug of Object.keys(BOOK)) assert.ok(text[slug], slug)
  for (const [slug, list] of Object.entries(CHAPTER)) for (const t of Object.keys(list)) assert.ok(text[slug].chapters.some(c => bare(c.title).replace(/ \(1 מתוך \d+\)$/, '') === t), `${slug}: ${t}`)
})
test('the reading voice gets the whole text, in short pieces', () => {
  for (const s of ['tom-sawyer', 'macbeth', 'rachel']) for (const c of text[s].chapters) for (const p of c.paras) { const l = pieces(p); assert.equal(squash(l.join(' ')).trim(), squash(p.replace(/^## /, '')).trim()); if (!p.includes('\n')) assert.ok(l.every(x => x.length < 260)) }
})
