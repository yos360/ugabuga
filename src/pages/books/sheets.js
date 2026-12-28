import { BOOK, CHAPTER } from '../../data/books'
import { bare } from '../../books/text'
import { bookSheet, chapterSheet } from '../../books/worksheet'

// A long story is cut into sittings ("(2 מתוך 6)"); its own questions come with the first one.
export const specialFor = (slug, title) => CHAPTER[slug]?.[bare(title).replace(/ \(1 מתוך \d+\)$/, '')]
export const sheetFor = (b, chapters, i) => chapterSheet({ ...b, chapter: chapters[i], index: i, special: specialFor(b.slug, chapters[i].title) || (chapters.length === 1 ? BOOK[b.slug] : undefined) })
export const wholeSheet = (b, chapters) => bookSheet({ ...b, chapters, special: BOOK[b.slug] })
