// דפי עבודה בלי סוף בזמנים באנגלית (בעל האתר, 23.12.2026). Own sentences, separate from Thinkabara's.
// f: base, he/she form, -ing, past, past participle. o: endings that make sense with any person and any time.
export const VERBS = [
  { f: ['play', 'plays', 'playing', 'played', 'played'], o: ['basketball at school', 'the guitar', 'cards'] },
  { f: ['cook', 'cooks', 'cooking', 'cooked', 'cooked'], o: ['pasta', 'dinner for the family'] },
  { f: ['walk', 'walks', 'walking', 'walked', 'walked'], o: ['on the beach', 'home from school'] },
  { f: ['watch', 'watches', 'watching', 'watched', 'watched'], o: ['a funny film', 'the football match'] },
  { f: ['brush', 'brushes', 'brushing', 'brushed', 'brushed'], o: ['the cat', 'the horse'] },
  { f: ['study', 'studies', 'studying', 'studied', 'studied'], o: ['English', 'for the history test'] },
  { f: ['tidy', 'tidies', 'tidying', 'tidied', 'tidied'], o: ['the living room', 'the bookshelf'] },
  { f: ['mix', 'mixes', 'mixing', 'mixed', 'mixed'], o: ['the salad', 'the colours'] },
  { f: ['open', 'opens', 'opening', 'opened', 'opened'], o: ['the shop', 'the windows'] },
  { f: ['help', 'helps', 'helping', 'helped', 'helped'], o: ['in the kitchen', 'a new pupil'] },
  { f: ['shop', 'shops', 'shopping', 'shopped', 'shopped'], o: ['at the market', 'for vegetables'] },
  { f: ['dance', 'dances', 'dancing', 'danced', 'danced'], o: ['in the living room', 'on the stage'] },
  { f: ['water', 'waters', 'watering', 'watered', 'watered'], o: ['the plants', 'the garden'] },
  { f: ['climb', 'climbs', 'climbing', 'climbed', 'climbed'], o: ['a hill', 'the wall at the gym'] },
  { f: ['go', 'goes', 'going', 'went', 'gone'], o: ['to the library', 'to the swimming pool'] },
  { f: ['make', 'makes', 'making', 'made', 'made'], o: ['a chocolate cake', 'sandwiches'] },
  { f: ['write', 'writes', 'writing', 'wrote', 'written'], o: ['a story', 'an email'] },
  { f: ['ride', 'rides', 'riding', 'rode', 'ridden'], o: ['a bike in the park', 'a donkey'] },
  { f: ['swim', 'swims', 'swimming', 'swam', 'swum'], o: ['in the sea', 'at the club'] },
  { f: ['buy', 'buys', 'buying', 'bought', 'bought'], o: ['ice cream', 'a comic book'] },
  { f: ['take', 'takes', 'taking', 'took', 'taken'], o: ['the bus to town', 'pictures of flowers'] },
  { f: ['speak', 'speaks', 'speaking', 'spoke', 'spoken'], o: ['English with a tourist', 'to the teacher'] },
  { f: ['sing', 'sings', 'singing', 'sang', 'sung'], o: ['a song', 'in the shower'] },
  { f: ['build', 'builds', 'building', 'built', 'built'], o: ['a sandcastle', 'a robot'] },
  { f: ['draw', 'draws', 'drawing', 'drew', 'drawn'], o: ['animals', 'a picture'] },
  { f: ['eat', 'eats', 'eating', 'ate', 'eaten'], o: ['fruit', 'pizza with friends'] },
]
const SUBJECTS = {
  s: ['he', 'she', 'Noa', 'Tom', 'the teacher', 'Dana', 'Uncle Ron'],
  p: ['you', 'we', 'they', 'Dana and Tom', 'the children', 'the neighbours'],
}

function rng(seed) { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
const cap = s => s[0].toUpperCase() + s.slice(1)
// p: 'I', 's' (he, she, one person), 'p' (you, we, they, more than one)
const BE = { I: 'am', s: 'is', p: 'are' }, WAS = { I: 'was', s: 'was', p: 'were' }
const NOT = { am: 'am not', is: "isn't", are: "aren't", was: "wasn't", were: "weren't", has: "hasn't", have: "haven't", will: "won't", do: "don't", does: "doesn't", did: "didn't" }
// Every form comes from the verb table, so a sentence and its answer can never disagree.
export function forms(tense, p, v) {
  const [base, s, ing, past, pp] = v.f, has = p === 's' ? 'has' : 'have', haveBad = p === 's' ? 'have' : 'has'
  const beBad = p === 's' ? 'are' : 'is'
  if (tense === 'ps') return { yes: p === 's' ? s : base, aux: p === 's' ? 'does' : 'do', rest: base, bad: [p === 's' ? base : s, ing] }
  if (tense === 'pc') return { yes: `${BE[p]} ${ing}`, aux: BE[p], rest: ing, bad: [`${beBad} ${ing}`, `${BE[p]} ${base}`] }
  if (tense === 'pas') return { yes: past, aux: 'did', rest: base, bad: [s, ing] }
  if (tense === 'pasc') return { yes: `${WAS[p]} ${ing}`, aux: WAS[p], rest: ing, bad: [`${p === 'p' ? 'was' : 'were'} ${ing}`, `${WAS[p]} ${base}`] }
  if (tense === 'fut') return { yes: `will ${base}`, aux: 'will', rest: base, bad: [`will ${s}`, `will ${ing}`] }
  return { yes: `${has} ${pp}`, aux: has, rest: pp, bad: [`${haveBad} ${pp}`, `${has} ${ing}`] }
}
const TIMES = {
  ps: ['every day', 'every week', 'on Sundays', 'twice a week', 'every Friday'],
  pc: ['right now', 'at the moment', 'now'],
  pas: ['yesterday', 'last week', 'last Sunday', 'two days ago', 'last month'],
  pasc: ['when the lights went out', "at eight o'clock last night", 'when the phone rang', "at five o'clock yesterday"],
  fut: ['tomorrow', 'next week', 'next Sunday', 'soon'],
  pp: ['twice so far this week', 'three times so far this month', 'twice so far this year'],
}
const PP_NOT = ['this week', 'this month', 'today']
export const TENSES = ['ps', 'pc', 'pas', 'pasc', 'fut', 'pp']
export const PLAN = { easy: [['fill', 8], ['choose', 8]], medium: [['fill', 8], ['choose', 6], ['negative', 5]], hard: [['fill', 8], ['negative', 4], ['question', 4], ['fix', 4]] }

// One worksheet: the same tense, level and number always give the same sheet, so a printed sheet can be opened again.
export function makeSheet(tense, level, number) {
  const r = rng(number * 97 + (TENSES.indexOf(tense) + 2) * 7919 + Object.keys(PLAN).indexOf(level) * 104729)
  const pick = a => a[Math.floor(r() * a.length)], shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }
  const verbs = shuffle(VERBS.flatMap(v => v.o.map(o => ({ ...v, o }))))
  const seen = {}; let k = 0
  // Spread the verbs: no verb twice before the others were used.
  const order = verbs.map((v, i) => ({ v, n: (seen[v.f[0]] = (seen[v.f[0]] || 0) + 1), i })).sort((a, b) => a.n - b.n || a.i - b.i).map(x => x.v)
  let persons = [], tenses = []
  const nextTense = () => { if (tense !== 'mix') return tense; if (!tenses.length) tenses = shuffle(TENSES); return tenses.pop() }
  const nextPerson = q => { if (!persons.length) persons = shuffle(['s', 's', 'p', 'p', 'I', 's', 'p']); const p = persons.pop(); return q && p === 'I' ? 's' : p }
  return PLAN[level].map(([kind, n]) => ({ kind, items: Array.from({ length: n }, () => {
    const t = nextTense(), p = nextPerson(kind === 'question'), v = order[k++ % order.length], F = forms(t, p, v)
    const S = p === 'I' ? 'I' : pick(SUBJECTS[p]), time = pick(kind === 'negative' && t === 'pp' ? PP_NOT : TIMES[t]), end = `${v.o} ${time}`
    const yes = `${cap(S)} ${F.yes} ${end}.`
    if (kind === 'fill') return { q: `${cap(S)} ___ ${end}.`, hint: v.f[0], a: t === 'fut' ? [F.yes, `${BE[p]} going to ${v.f[0]}`] : [F.yes], t }
    if (kind === 'choose') return { q: `${cap(S)} ___ ${end}.`, options: shuffle([F.yes, ...F.bad]), a: [F.yes], t }
    if (kind === 'negative') return { q: yes, a: [`${cap(S)} ${NOT[F.aux]} ${F.rest} ${end}.`], t }
    if (kind === 'question') return { q: yes, a: [`${cap(F.aux)} ${S} ${F.rest} ${end}?`], t }
    // Only mistakes with one possible correction ("She baking … yesterday" could also become "was baking").
    return { q: `${cap(S)} ${t === 'pc' || t === 'pasc' ? pick(F.bad) : F.bad[0]} ${end}.`, a: [yes], t }
  }) }))
}
const LONG = [["won't", 'will not'], ["can't", 'can not'], ["n't", ' not'], ["'m ", ' am '], ["'re ", ' are '], ["'ll ", ' will '], ["'ve ", ' have ']]
export function norm(s) {
  let x = ` ${String(s).toLowerCase().replace(/[’‘`´]/g, "'").replace(/[.!?,]/g, ' ').replace(/\s+/g, ' ').trim()} `
  for (const [a, b] of LONG) x = x.split(a).join(b)
  return x.replace(/\s+/g, ' ').trim()
}
export const isRight = (item, typed) => !!norm(typed) && item.a.some(a => norm(a) === norm(typed))
