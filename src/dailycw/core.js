// The daily crossword (thinkabara.com and ugabuga.co.il). core.js, Game.jsx and game.css are the same file on both sites:
// change one, copy it to the other. Each site has its own bank.js (words and clues) and text.js.
// Nothing is stored on a server: the date (and the chosen topics) decide the puzzle, so everyone gets the same one.
const FINAL = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' }
const LAST = { 'כ': 'ך', 'מ': 'ם', 'נ': 'ן', 'פ': 'ף', 'צ': 'ץ' }
export const norm = w => [...w].map(c => FINAL[c] || c).join('').toUpperCase()

export function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
const shuffle = (list, r) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
const hash = s => [...s].reduce((h, c) => Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0, 2166136261)

// Puzzle no. 1 is 26 December 2026; the day changes at midnight where the visitor is.
export const dayNumber = (d = new Date()) => Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 11, 26)) / 864e5) + 1

const WINDOW = 18, TARGET = 10, W = 9, H = 10
export const MIN_TOPICS = 3

// bank: { topicId: [[answer, clue], …] }. Every answer appears once in a pool. The pool is shuffled once per round and
// read 18 words a day, so a word comes back only after the whole pool was offered.
export function pool(bank, topics) {
  const ids = topics?.length ? [...topics].sort() : Object.keys(bank).sort()
  const seen = new Set(), out = []
  for (const id of ids) for (const [answer, clue] of bank[id] || []) {
    const w = norm(answer)
    if (w.length < 3 || w.length > W || seen.has(w)) continue
    seen.add(w); out.push({ w, clue })
  }
  return out
}
export function wordsFor(bank, topics, day) {
  const p = pool(bank, topics), days = Math.max(1, Math.floor(p.length / WINDOW)), n = day - 1
  const round = Math.floor(n / days), i = ((n % days) + days) % days
  const key = topics?.length ? [...topics].sort().join() : 'all'
  return shuffle(p, rng(hash(key) + round * 7919)).slice(i * WINDOW, (i + 1) * WINDOW)
}

function layout(entries) {
  const cells = new Map(), placed = [], at = (r, c) => cells.get(r + ',' + c)
  let box = null, crossings = 0
  const put = (e, r, c, dir) => {
    for (let i = 0; i < e.w.length; i++) { const y = r + (dir === 'down' ? i : 0), x = c + (dir === 'across' ? i : 0), k = y + ',' + x, o = cells.get(k); if (o) { o[dir] = true; crossings++ } else cells.set(k, { ch: e.w[i], [dir]: true }) }
    const b = { t: r, l: c, b: r + (dir === 'down' ? e.w.length - 1 : 0), r: c + (dir === 'across' ? e.w.length - 1 : 0) }
    box = box ? { t: Math.min(box.t, b.t), l: Math.min(box.l, b.l), b: Math.max(box.b, b.b), r: Math.max(box.r, b.r) } : b
    placed.push({ ...e, r, c, dir })
  }
  const fits = (w, r, c, dir) => {
    const dy = dir === 'down' ? 1 : 0, dx = 1 - dy
    if (at(r - dy, c - dx) || at(r + dy * w.length, c + dx * w.length)) return -1
    const h = Math.max(box.b, r + dy * (w.length - 1)) - Math.min(box.t, r) + 1, wd = Math.max(box.r, c + dx * (w.length - 1)) - Math.min(box.l, c) + 1
    if (h > H || wd > W) return -1
    let cross = 0
    for (let i = 0; i < w.length; i++) {
      const y = r + dy * i, x = c + dx * i, o = at(y, x)
      if (o) { if (o.ch !== w[i] || o[dir]) return -1; cross++ }
      else if (at(y + dx, x + dy) || at(y - dx, x - dy)) return -1
    }
    return cross ? cross * 40 - h * wd : -1e9
  }
  put(entries[0], 0, 0, entries[0].w.length % 2 ? 'across' : 'down')
  let left = entries.slice(1)
  for (let pass = 0; pass < 2; pass++) for (const e of [...left]) {
    if (placed.length >= TARGET) break
    let best = null
    for (const [k, o] of cells) for (let i = 0; i < e.w.length; i++) if (o.ch === e.w[i]) {
      const [y, x] = k.split(',').map(Number)
      for (const dir of ['across', 'down']) { if (o[dir]) continue; const r = dir === 'down' ? y - i : y, c = dir === 'across' ? x - i : x, s = fits(e.w, r, c, dir); if (s > -1e8 && s !== -1 && (!best || s > best.s)) best = { s, r, c, dir } }
    }
    if (best) { put(e, best.r, best.c, best.dir); left = left.filter(x => x !== e) }
  }
  return { cells, placed, box, crossings }
}

export function build(entries, seed) {
  const r = rng(seed); let best = null
  for (let t = 0; t < 60; t++) {
    const l = layout(shuffle(entries, r)), area = (l.box.b - l.box.t + 1) * (l.box.r - l.box.l + 1), score = l.placed.length * 100 + l.crossings * 12 - area
    if (!best || score > best.score) best = { ...l, score }
  }
  const { box, cells } = best, R = box.b - box.t + 1, C = box.r - box.l + 1
  const grid = Array.from({ length: R }, (_, y) => Array.from({ length: C }, (_, x) => cells.get((y + box.t) + ',' + (x + box.l))?.ch || null))
  const words = best.placed.map(p => ({ w: p.w, clue: p.clue, r: p.r - box.t, c: p.c - box.l, dir: p.dir })).sort((a, b) => a.r - b.r || a.c - b.c)
  let n = 0, at = ''
  for (const w of words) { const k = w.r + ',' + w.c; if (k !== at) { n++; at = k } w.n = n }
  return { grid, words }
}
export const dailyPuzzle = (bank, topics, day) => build(wordsFor(bank, topics, day), hash([...(topics || [])].sort().join() + day))

export const cellsOf = w => Array.from({ length: w.w.length }, (_, i) => w.dir === 'across' ? [w.r, w.c + i] : [w.r + i, w.c])
// Hebrew: a letter that ends its word is drawn in its final form.
export function face(ch, words, r, c) {
  if (!LAST[ch]) return ch
  const inn = words.filter(w => cellsOf(w).some(([y, x]) => y === r && x === c)), a = inn.find(w => w.dir === 'across') || inn[0], z = cellsOf(a).at(-1)
  return z[0] === r && z[1] === c ? LAST[ch] : ch
}
export const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
