// English vocabulary matching quiz (/tools/vocab-quiz-maker), the format teachers use for the word bands:
// every group shows six words and three definitions; the pupil writes the number of the matching word
// next to each definition, so three words in each group stay unused. Pure logic, so a test can check it.
export const GROUP_WORDS = 6
export const GROUP_POINTS = [3, 3, 4]

const hash = text => { let h = 2166136261; for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619) } return h >>> 0 }
export const seeded = seed => {
  let a = hash(String(seed))
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}
const shuffle = (list, rng) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }

const tidy = text => String(text || '').replace(/\s+/g, ' ').trim()
export const wordKey = word => tidy(word).toLowerCase()

// The teacher's own list, one item per line: "word - definition", "word = definition", "word: definition",
// a tab between them (pasted from a table), or the word alone (its meaning then comes from the dictionary).
export function parseWordLines(text, limit = 400) {
  const out = [], seen = new Set()
  for (const raw of String(text || '').split(/\r?\n/)) {
    const line = tidy(raw.replace(/^\s*\d+[.)]\s*/, ''))
    if (!line) continue
    const m = /^(.+?)\s*(?:\t|\s[-–—]\s|=|:)\s*(.+)$/.exec(raw.includes('\t') ? raw.replace(/^\s*\d+[.)]\s*/, '') : line)
    const word = tidy(m ? m[1] : line).slice(0, 40), def = tidy(m ? m[2] : '').slice(0, 140)
    if (!/[A-Za-z]/.test(word) || seen.has(wordKey(word))) continue
    seen.add(wordKey(word)); out.push({ word, def })
    if (out.length >= limit) break
  }
  return out
}

// Fills missing definitions from a dictionary (lower-case headword → meaning). Returns the usable entries
// and the words nothing was found for, so the page can ask the teacher to complete them.
export function withMeanings(entries, dictionary = {}) {
  const ready = [], missing = []
  for (const e of entries) {
    const def = e.def || dictionary[wordKey(e.word)] || ''
    if (def) ready.push({ word: e.word, def }); else missing.push(e.word)
  }
  return { ready, missing }
}

export const maxGroups = count => (count >= GROUP_WORDS ? Math.floor(count / 3) : 0)

// Builds the quiz. Every answer is a different word; the three extra words of a group come first from words
// not used as answers anywhere, then (in a short list) from the other groups' words. No word or definition
// repeats inside a group. The same seed always gives the same quiz, so the answer key matches the sheet.
export function buildQuiz(entries, { groups = 10, seed = 'A' } = {}) {
  const pool = [], seenWord = new Set(), seenDef = new Set()
  for (const e of entries) {
    const w = wordKey(e.word), d = tidy(e.def).toLowerCase()
    if (!w || !d || seenWord.has(w) || seenDef.has(d)) continue
    seenWord.add(w); seenDef.add(d); pool.push({ word: tidy(e.word), def: tidy(e.def) })
  }
  const count = Math.max(0, Math.min(groups, maxGroups(pool.length)))
  if (!count) return { groups: [], words: pool.length }
  const rng = seeded(`${seed}|${pool.length}|${count}`)
  const order = shuffle(pool, rng)
  const answers = order.slice(0, count * 3), spare = order.slice(count * 3)
  let next = 0
  const out = []
  for (let g = 0; g < count; g++) {
    const mine = answers.slice(g * 3, g * 3 + 3)
    const extra = []
    while (extra.length < GROUP_WORDS - 3 && next < spare.length) extra.push(spare[next++])
    if (extra.length < GROUP_WORDS - 3) {
      const others = shuffle([...spare, ...answers].filter(x => !mine.includes(x) && !extra.includes(x)), rng)
      extra.push(...others.slice(0, GROUP_WORDS - 3 - extra.length))
    }
    const options = shuffle([...mine, ...extra], rng)
    out.push({ options: options.map(o => o.word), items: shuffle(mine, rng).map((a, i) => ({ def: a.def, answer: options.indexOf(a) + 1, points: GROUP_POINTS[i] })) })
  }
  return { groups: out, words: pool.length }
}

// Breaks a definition into lines of about `width` characters, for the sheet.
export function wrapText(text, width = 46, lines = 2) {
  const words = tidy(text).split(' '), out = ['']
  for (const w of words) {
    const cur = out[out.length - 1]
    if (!cur) out[out.length - 1] = w
    else if ((cur + ' ' + w).length <= width) out[out.length - 1] = cur + ' ' + w
    else if (out.length < lines) out.push(w)
    else { out[out.length - 1] = cur.replace(/.{0,2}$/, '') + '…'; break }
  }
  return out
}
