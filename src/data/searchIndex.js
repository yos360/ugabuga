// Lightweight search helpers (matching, suggestions). The heavy static catalog
// lives in ./searchStatic.js and is loaded on demand.
import { gameHref } from './gameHref'

export const KINDS = {
  game: { label: 'משחקים', order: 1 },
  tool: { label: 'כלים ומחוללים', order: 2 },
  printable: { label: 'דפים להדפסה', order: 3 },
  page: { label: 'אזורים ועמודים', order: 4 },
  idea: { label: 'רעיונות, מדריכים ומתנות', order: 5 },
}


export const gameItem = g => ({
  to: gameHref(g.slug), title: g.name, emoji: '🎮', kind: 'game', desc: g.short_description || '',
  keys: [g.category, ...(g.tags || []), ...(g.goals || []), ...(g.contexts || []), ...(g.locations || []),
    !g.equipment_needed && 'בלי ציוד', g.noise_level === 'low' && 'שקט'].filter(Boolean).join(' '),
  ages: g.min_age ? [Number(g.min_age), g.max_age ? Number(g.max_age) : 120] : undefined,
})

// --- matching -------------------------------------------------------------
const norm = s => String(s || '').toLowerCase().replace(/[֑-ׇ]/g, '').replace(/[׳'"״`’”“\-–—_.,!?():;+/]/g, ' ').replace(/\s+/g, ' ').trim()
const FINALS = { ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' }
const unfinal = s => s.replace(/[ךםןףץ]/g, c => FINALS[c])

const PREFIX = 'והבלמשכ' // one-letter Hebrew prefixes; up to two may be stacked ("וה", "של", "מה")
const SUFFIXES = ['ימ', 'ות', 'יות', 'ית', 'ה', 'ת', 'י', 'תי', 'תית', 'תיימ'] // in unfinal form ("ים" → "ימ"); "משפחה" → "משפחתי"
const isNum = w => /^\d+$/.test(w)
// Words that say little about what is searched ("משחק לגיל 7"): they never decide whether an item
// matches, they only add a small bonus when they appear.
const QUERY_STOP = new Set(['משחק', 'משחקים', 'משחקי', 'ל', 'של', 'עם', 'לילדים', 'ילדים', 'לילד', 'דף', 'דפי', 'דפים', 'את', 'על', 'או', 'גם', 'רוצה', 'מחפש', 'מחפשת', 'צריך', 'איזה', 'משהו', 'בשביל', 'עבור'].map(unfinal))
// "גיל 7", "לגיל 7", "בן 7", "לבת 6" — the number is an age.
const AGE_WORDS = new Set(['גיל', 'לגיל', 'בגיל', 'גילאי', 'לגילאי', 'בגילאי', 'בן', 'בת', 'לבן', 'לבת', 'בני', 'בנות', 'לבני', 'לבנות'])
// Words people type that the site writes differently. Each group is one meaning.
const SYNONYMS = [
  ['אוטו', 'רכב', 'מכונית', 'נסיעה', 'נסיעות', 'בדרכים'],
  ['משועמם', 'משועממת', 'משועממים', 'משעמם', 'שעמום', 'לבד', 'סולו'],
  ['חשבון', 'מתמטיקה'],
  ['יומולדת', 'יומהולדת'],
  ['ניקוד', 'נקודות', 'תנועות', 'vowels', 'niqqud', 'nikud', 'nikkud'],
  ['צביעה', 'צבעים', 'colouring', 'coloring'],
].map(g => g.map(unfinal))

// Does one search word match one word of the item? 3 = same word, 2.5 = same word + ending, 2 = word start.
function wordScore(word, tok, allowStart) {
  if (word === tok) return 3
  if (SUFFIXES.some(s => word === tok + s)) return 2.5
  if (allowStart && tok.length >= 3 && word.startsWith(tok)) return 2
  return 0
}
function matchWord(word, tok, allowStart) {
  let best = wordScore(word, tok, allowStart)
  // the item's word with a 1–2 letter prefix stripped: "לפורים", "והחנוכייה", "שלהולדת"
  for (let p = 1; p <= 2 && best < 3; p++) {
    if (word.length - p < 2 || !PREFIX.includes(word[p - 1])) break
    best = Math.max(best, wordScore(word.slice(p), tok, allowStart))
  }
  return best
}

// Ways to read one search word: as typed (weight 1), without a plural/feminine ending, without a prefix, and synonyms.
function variants(word) {
  const u = unfinal(word)
  const out = [{ t: u, w: 1, start: true }]
  const add = (t, w, start) => { if (t.length >= 2 && !out.some(v => v.t === t)) out.push({ t, w, start }) }
  for (const s of SUFFIXES) if (u.length - s.length >= 3 && u.endsWith(s)) add(u.slice(0, -s.length), 0.9, false)
  for (let p = 1; p <= 2; p++) {
    if (u.length - p < 3 || !PREFIX.includes(u[p - 1])) break
    const r = u.slice(p)
    // Stripping two possible prefixes is a weaker guess (שברים → רים must
    // never rank an unrelated הורים tool above the exact worksheet title).
    add(r, p === 1 ? 0.85 : 0.7, true)
    for (const s of SUFFIXES) if (r.length - s.length >= 4 && r.endsWith(s)) add(r.slice(0, -s.length), 0.8, false)
  }
  for (const g of SYNONYMS) if (out.some(v => g.includes(v.t))) for (const s of g) add(s, 0.6, false)
  return out
}

// Query → tokens. A Hebrew one-letter word stays glued to the word before it ("כיתה א"); digits never do.
export function parseQuery(query) {
  const raw = norm(query).split(' ').filter(Boolean)
  const tokens = []
  for (let i = 0; i < raw.length; i++) {
    const w = raw[i]
    if (isNum(w)) {
      const prev = tokens[tokens.length - 1]
      if (prev && prev.kind === 'word' && AGE_WORDS.has(prev.text)) tokens.pop() // "לגיל 7" → age 7
      tokens.push({ kind: 'num', text: w, n: Number(w), age: !!prev && prev.kind === 'word' && AGE_WORDS.has(prev.text) })
      continue
    }
    if (w.length < 2) { const prev = tokens[tokens.length - 1]; if (prev && prev.kind !== 'num') { prev.kind = 'phrase'; prev.text += ' ' + w } continue }
    tokens.push({ kind: 'word', text: w })
  }
  for (const t of tokens) {
    t.stop = t.kind === 'word' && QUERY_STOP.has(unfinal(t.text))
    if (t.kind === 'word') t.vs = variants(t.text)
    if (t.kind === 'phrase') t.parts = t.text.split(' ').map(unfinal)
  }
  // only stopwords ("משחקים")? then they are what's searched
  if (tokens.length && tokens.every(t => t.stop)) tokens.forEach(t => { t.stop = false })
  return tokens
}

const prepared = new WeakMap()
function prep(it) {
  let p = prepared.get(it)
  if (!p) {
    p = { title: unfinal(norm(it.title)).split(' ').filter(Boolean), best: unfinal(norm(it.best)).split(' ').filter(Boolean), rest: unfinal(norm(`${it.desc || ''} ${it.keys || ''}`)).split(' ').filter(Boolean) }
    prepared.set(it, p)
  }
  return p
}

// best match quality of a token inside a list of words → { q (0–3, weighted), first (matched the first word) }
function tokenIn(words, t) {
  let best = 0, first = false
  for (let i = 0; i < words.length; i++) {
    let q = 0
    if (t.kind === 'num') q = words[i] === t.text ? 3 : 0
    else if (t.kind === 'phrase') {
      if (i + t.parts.length <= words.length && matchWord(words[i], t.parts[0], false) >= 2.5 && t.parts.slice(1).every((p, k) => words[i + 1 + k] === p)) q = 3
    } else for (const v of t.vs) q = Math.max(q, matchWord(words[i], v.t, v.start) * v.w)
    if (q > best) { best = q; first = i === 0 }
  }
  return { q: best, first }
}

function scoreToken(p, it, t) {
  if (t.kind === 'num' && t.age) {
    // an age ("לגיל 7"): pages made for exactly that age, then games whose age range covers it.
    // A plain number in a title ("7 טעויות נפוצות") is only a weak hint.
    const a = it.ages
    if (a && t.n >= a[0] && t.n <= a[1]) return a[0] === a[1] ? 12 : 5
    if (it.low) return 0 // "מה קרה ב-12 ב..." is a date, not an age
    return tokenIn(p.title, t).q ? 4 : tokenIn(p.rest, t).q ? 2 : 0
  }
  const inTitle = tokenIn(p.title, t)
  if (p.best.length && tokenIn(p.best, t).q >= 2.5) return Math.max(12, inTitle.q * 4) + 3 + (inTitle.q ? 1 : 0) // a "best bet" word of this page
  if (inTitle.q) return inTitle.q * 4 + (inTitle.first ? 2 : 0) // 8–14
  const inRest = tokenIn(p.rest, t)
  if (inRest.q) return inRest.q * 1.2 // 2.4–3.6
  if (t.kind === 'num' && it.ages && t.n >= it.ages[0] && t.n <= it.ages[1]) return 2.5 // a bare number may still be an age
  return 0
}

export function searchItems(items, query) {
  const tokens = parseQuery(query)
  const req = tokens.filter(t => !t.stop), stops = tokens.filter(t => t.stop)
  if (!req.length) return []
  const whole = unfinal(norm(query))
  const scored = []
  let maxHit = 0
  for (const it of items) {
    const p = prep(it)
    let score = 0, hits = 0
    for (const t of req) { const s = scoreToken(p, it, t); if (s) { hits++; score += s } }
    if (!hits) continue
    for (const t of stops) { const s = scoreToken(p, it, t); if (s) score += s >= 8 ? 2 : 1 }
    if (p.title.join(' ') === whole) score += 20
    score += it.kind === 'tool' ? 2 : it.kind === 'game' ? 1 : 0
    if (it.low) score -= 6 // 366 date pages shouldn't crowd out games and tools
    maxHit = Math.max(maxHit, hits)
    scored.push({ ...it, score: Math.round(score * 10) / 10, hits })
  }
  // Items with every searched word first. If none has them all, the items that have the most of them
  // (and the next tier too when that leaves very few), so a long query never ends in "no results".
  const tiers = maxHit === req.length ? [maxHit] : [maxHit, maxHit - 1]
  let out = scored.filter(x => x.hits === tiers[0])
  if (tiers.length > 1 && out.length < 6 && tiers[1] > 0) out = out.concat(scored.filter(x => x.hits === tiers[1]))
  return out.sort((a, b) => b.hits - a.hits || b.score - a.score || (a.low && b.low ? a.to.localeCompare(b.to) : a.title.length - b.title.length))
}

// "Did you mean": when a search finds nothing, look for site words one letter away from each typed word
// ("דפי צהיעה" → "דפי צביעה"). Only words of 4+ letters, only when a vocabulary word is clearly closer.
const near = (a, b) => { // true when a and b differ by one substitution, insertion, deletion or swap
  if (a === b) return false
  const la = a.length, lb = b.length
  if (Math.abs(la - lb) > 1) return false
  let i = 0
  while (i < la && i < lb && a[i] === b[i]) i++
  if (la === lb) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2))
  return la > lb ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1)
}
export function suggestCorrection(items, query) {
  const words = norm(query).split(' ').filter(Boolean)
  if (!words.length) return ''
  const count = new Map()
  for (const it of items) {
    const p = prep(it)
    for (const w of [...p.title, ...p.best, ...p.rest]) if (w.length >= 3 && !isNum(w)) count.set(w, (count.get(w) || 0) + 1)
  }
  let changed = false
  const fixed = words.map(w => {
    const u = unfinal(w)
    if (u.length < 4 || isNum(u) || count.has(u)) return w
    let best = '', n = 0
    for (const [c, k] of count) if (k > n && near(u, c)) { best = c; n = k }
    // Spelled with a missing or extra yod/vav ("מישחק" → "משחק", "תיאטרון" ↔ "תאטרון"): same letters without them.
    if (!best) {
      const sk = skeleton(u)
      if (sk.length >= 3) for (const [c, k] of count) if (k > n && c !== u && skeleton(c) === sk) { best = c; n = k }
    }
    // Words typed with no spaces ("מבנהכדורהארץ" → "מבנה כדור הארץ"): split into words that exist on the site.
    if (!best && u.length >= 7) best = splitJoined(u, count)
    if (!best) return w
    changed = true
    return best.split(' ').map(refinal).join(' ')
  })
  if (!changed) return ''
  const out = fixed.join(' ')
  return searchItems(items, out).length ? out : ''
}
const skeleton = s => s.replace(/[יו]/g, '')
// Final letter forms back at the end of a word (the index keeps them without: "ימ" → "ים").
const UNFINALS = { כ: 'ך', מ: 'ם', נ: 'ן', פ: 'ף', צ: 'ץ' }
const refinal = w => (w ? w.slice(0, -1) + (UNFINALS[w.slice(-1)] || w.slice(-1)) : w)
// Best split of one long run of letters into 2–3 known words of 3+ letters (the most common words win).
function splitJoined(u, count) {
  let best = '', bestScore = 0
  const known = x => x.length >= 3 && count.has(x)
  for (let i = 3; i <= u.length - 3; i++) {
    const a = u.slice(0, i), rest = u.slice(i)
    if (!known(a)) continue
    if (known(rest)) { const sc = count.get(a) + count.get(rest); if (sc > bestScore) { best = a + ' ' + rest; bestScore = sc } }
    for (let j = 3; j <= rest.length - 3; j++) {
      const b = rest.slice(0, j), c = rest.slice(j)
      if (known(b) && known(c)) { const sc = (count.get(a) + count.get(b) + count.get(c)) / 2; if (sc > bestScore) { best = a + ' ' + b + ' ' + c; bestScore = sc } }
    }
  }
  return best
}

// Autocomplete: phrases that really appear on the site (titles, 1–4 words; keywords, single words) that
// continue what's being typed, plus the best direct hits — both with the most visited pages first.
let vocab = null, vocabFor = null, vocabPop = null

// Popularity: how many visitors opened the item's page lately (Map path → visitors, see utils/pagePopularity.js).
const popPath = to => String(to || '').toLowerCase().split(/[?#]/)[0].replace(/\/+$/, '') || '/'
export const popularityOf = (pop, it) => (pop && pop.get(popPath(it.to))) || 0
// Among results, strong (title-level) matches first, each group with the most visited pages first.
export function byPopularity(results, pop) {
  if (!pop || !pop.size) return results
  return results.map((r, i) => ({ r, i, strong: r.score >= 8, n: popularityOf(pop, r) }))
    .sort((a, b) => (b.r.hits || 0) - (a.r.hits || 0) || b.strong - a.strong || b.n - a.n || a.i - b.i)
    .map(x => x.r)
}
// Search words ordered by how many visitors the pages they find got (ties keep the given order).
export function rankWords(words, items, pop) {
  if (!pop || !pop.size || !items.length) return words
  const total = w => searchItems(items, w).reduce((sum, it) => sum + popularityOf(pop, it), 0)
  return words.map((w, i) => ({ w, i, n: total(w) })).sort((a, b) => b.n - a.n || a.i - b.i).map(x => x.w)
}
const STOP = new Set(['של', 'או', 'את', 'עם', 'לפי', 'על', 'עד', 'גם', 'כל', 'זה', 'לא', 'בלי', 'אל', 'מן', 'כמו', 'יותר', 'הכי', 'איך', 'מה', 'ל', 'ב', 'ו', 'ה'])
function buildVocab(items, pop) {
  const count = new Map(), visits = new Map()
  let mine = null, n = 0
  const add = w => {
    if (w.length < 2 || /^\d+$/.test(w)) return
    count.set(w, (count.get(w) || 0) + 1)
    if (n && !mine.has(w)) { mine.add(w); visits.set(w, (visits.get(w) || 0) + n) } // each page counts once per phrase
  }
  for (const it of items) {
    if (it.low) continue
    mine = new Set(); n = popularityOf(pop, it)
    // phrases never cross a dash/colon/comma ("מנהרת הזמן של בוגה – משחק יומי" ≠ "בוגה משחק")
    for (const seg of String(it.title).split(/\s[–—-]\s|[:,|?!()]/)) {
      const t = norm(seg).split(' ').filter(Boolean)
      for (let i = 0; i < t.length; i++) for (let n = 1; n <= 4 && i + n <= t.length; n++) {
        const ph = t.slice(i, i + n)
        if (STOP.has(ph[0]) || STOP.has(ph[ph.length - 1])) continue // no "צבעו לפי", "של בוגה"
        add(ph.join(' '))
      }
    }
    for (const w of norm(it.keys || '').split(' ')) if (!STOP.has(w)) add(w)
  }
  // phrases leading to the most visited pages first, then the most common ones
  return [...count].sort((a, b) => (visits.get(b[0]) || 0) - (visits.get(a[0]) || 0) || b[1] - a[1] || a[0].length - b[0].length).map(([w]) => ({ w, u: unfinal(w) }))
}
export function suggest(items, input, { words = 6, hits = 6, pop = null } = {}) {
  const raw = String(input || '')
  const n = unfinal(norm(raw))
  if (!n) return { words: [], hits: [] }
  if (vocabFor !== items || vocabPop !== pop) { vocab = buildVocab(items, pop); vocabFor = items; vocabPop = pop }
  const seen = new Set()
  const completions = raw.endsWith(' ') && !n.includes(' ') ? [] : vocab
    .filter(({ u }) => u.startsWith(n) && u !== n)
    .filter(({ u }) => !seen.has(u) && seen.add(u))
    .slice(0, words).map(({ w }) => w)
  return { words: completions, hits: n.length >= 2 ? byPopularity(searchItems(items, raw), pop).slice(0, hits) : [] }
}
