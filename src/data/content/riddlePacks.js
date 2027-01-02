// Riddles on paper: which pages belong to which age, a mixed pack for an age, and how many riddles fit on a sheet.
import { RIDDLE_PAGES } from './riddles.js'

// `pages` are listed on /riddles/topics, every riddle page in exactly one group. `mix` are the pages a printed pack is taken from.
export const RIDDLE_GROUPS = [
  { id: 'gan', label: 'לגן', heading: 'לגן', pages: ['kindergarten'], mix: ['kindergarten'] },
  { id: 'kids', label: 'כיתות א׳–ג׳', heading: 'לכיתות א׳ עד ג׳', pages: ['kids-easy', 'what-am-i', 'animals', 'food', 'nature', 'objects'], mix: ['kids-easy', 'what-am-i', 'animals', 'food', 'nature', 'objects'] },
  { id: 'big', label: 'מכיתה ג׳', heading: 'מכיתה ג׳ ומעלה', pages: ['logic', 'math', 'words', 'lateral'], mix: ['logic', 'math', 'words', 'lateral'] },
  { id: 'family', label: 'לכל המשפחה', heading: 'לכל המשפחה', pages: ['family'], mix: ['family'] },
  { id: 'adults', label: 'נוער ומבוגרים', heading: 'לנוער ולמבוגרים', pages: ['teens', 'adults', 'detective', 'job-interview', 'videos'], mix: ['adults', 'detective'] },
  { id: 'holidays', label: 'חגים', heading: 'לחגים', pages: ['hanukkah', 'purim', 'pesach'], mix: null },
]
export const PACK_SIZE = 12

const page = slug => RIDDLE_PAGES.find(p => p.slug === slug)
// The same old riddle can sit on two pages in other words: the start of the answer tells them apart.
const key = r => r.a.split(/[–(.,:]/)[0].replace(/[^א-ת0-9 ]/g, '').trim()

export function riddlesFor(id) {
  const seen = new Set()
  return RIDDLE_GROUPS.find(g => g.id === id).mix.flatMap(slug => [...page(slug).riddles, ...(page(slug).bonus || [])]).filter(r => { const k = key(r); if (seen.has(k)) return false; seen.add(k); return true })
}
export function mixRiddles(id, n = PACK_SIZE, random = Math.random) {
  const list = riddlesFor(id)
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]] }
  return list.slice(0, n)
}

export const riddleShareText = (r, link) => `🤔 חידה בשבילכם:\n${r.q}\n\nחשבתם? הרמז והתשובה כאן:\n${link}`

// Rows a text takes, so that no riddle is cut at the bottom of a page.
const rows = (text, width) => String(text).split('\n').reduce((n, line) => n + Math.max(1, Math.ceil(line.length / width)), 0)
export const SIZES = { normal: { font: 17, line: 27, width: 76, room: 30 }, big: { font: 25, line: 38, width: 50, room: 21.5 } }
export function riddleSheets(list, { big = false, hints = false } = {}) {
  const s = big ? SIZES.big : SIZES.normal
  return fill(list, r => rows(r.q, s.width) + (hints ? rows(r.hint, s.width) : 0) + 1.55, s.room)
}
export function answerSheets(list, { big = false } = {}) {
  const s = big ? SIZES.big : SIZES.normal
  return fill(list, r => rows(r.a, s.width - 4) + 0.35, s.room)
}
export const CARDS_ON_PAGE = 8
export const cardSheets = list => fill(list, () => 1, CARDS_ON_PAGE)
function fill(list, size, room) {
  const pages = [[]]; let used = 0
  list.forEach((r, i) => { const h = size(r); if (used + h > room + 1e-6 && pages.at(-1).length) { pages.push([]); used = 0 } pages.at(-1).push([r, i + 1]); used += h })
  return pages
}
