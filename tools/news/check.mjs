// Checks one kids-news story. Returns a list of problems; an empty list means the story may go up.
export const TOPICS = ['space', 'animals', 'science', 'earth', 'history', 'sports', 'inventions']
const words = a => (Array.isArray(a) ? a.join(' ') : a || '').split(/\s+/).filter(Boolean).length
const BANNED = /(מלחמ|פיגוע|מחבל|רצח|נהרג|בחירות|ראש הממשלה|טיל(?:ים)? (?:על|לעבר)|אסלאם|קאפיברה|קפיברה)/
export function check(s, others = []) {
  const p = [], need = (ok, m) => { if (!ok) p.push(m) }
  need(/^[a-z0-9]+(-[a-z0-9]+){2,9}$/.test(s.slug || ''), 'slug: 3 to 10 lower-case words, no date')
  need(/^\d{4}-\d{2}-\d{2}$/.test(s.date || '') && !Number.isNaN(+new Date(s.date)), 'date: YYYY-MM-DD')
  need(TOPICS.includes(s.topic), 'topic: one of ' + TOPICS.join(', '))
  need(s.emoji, 'emoji is missing')
  need(/\?$/.test(s.title || '') && s.title.length <= 55, 'title: a question people will still ask in two years, up to 55 characters')
  need((s.description || '').length >= 80 && s.description.length <= 158, 'description: 80 to 158 characters')
  need(words(s.quick) >= 8 && words(s.quick) <= 40, 'quick: the answer in one or two sentences, 8 to 40 words')
  need(s.easy?.length >= 3 && words(s.easy) >= 60 && words(s.easy) <= 105, `easy: 3+ paragraphs, 60 to 105 words (now ${words(s.easy)})`)
  need(s.full?.length >= 3 && words(s.full) >= 130 && words(s.full) <= 190, `full: 3+ paragraphs, 130 to 190 words (now ${words(s.full)})`)
  need(s.words?.length >= 3 && s.words.length <= 5 && s.words.every(w => w.w && w.d && words(w.d) <= 16), 'words: 3 to 5, each explained in up to 16 words')
  const text = [...(s.easy || []), ...(s.full || [])].join(' ').toLowerCase()
  for (const w of s.words || []) need(text.includes((w.w || '#').toLowerCase()), `words: "${w.w}" is not in the story`)
  need(s.questions?.length === 4, 'questions: exactly 4')
  const choice = (s.questions || []).filter(q => q.o), open = (s.questions || []).filter(q => !q.o)
  need(choice.length === 3 && open.length === 1, 'questions: 3 with choices and 1 open')
  for (const q of choice) need(q.o.length === 3 && new Set(q.o).size === 3 && Number.isInteger(q.a) && q.a >= 0 && q.a < 3, `question "${q.q}": 3 different choices and a = 0, 1 or 2`)
  need(new Set(choice.map(q => q.a)).size > 1, 'questions: the right answer is always in the same place')
  for (const q of open) need(typeof q.a === 'string' && q.a.length > 10, 'open question: give one good answer')
  need(s.tryIt?.title && s.tryIt.need && s.tryIt.why && s.tryIt.steps?.length >= 3 && s.tryIt.steps.length <= 6, 'tryIt: title, need, 3 to 6 steps, why')
  need(s.riddle?.q && s.riddle?.a, 'riddle: q and a')
  const art = s.art || ''
  need(/^<svg [^>]*viewBox="0 0 640 360"/.test(art) && art.endsWith('</svg>') && art.length > 600 && art.length < 14000, 'art: our own <svg viewBox="0 0 640 360">, 600 to 14,000 characters')
  need(!/<(script|image|foreignObject|text|use|a)\b|\son\w+=|href=|\sid=|url\(/i.test(art), 'art: shapes only (no text, links, ids, gradients or scripts)')
  need((s.artAlt || '').length > 15, 'artAlt: say what the picture shows')
  need(s.sources?.length >= 2 && s.sources.every(x => x.name && /^https:\/\//.test(x.url)) && new Set(s.sources.map(x => new URL(x.url).hostname)).size >= 2, 'sources: at least 2 pages on 2 different sites')
  need(s.index === true, 'index: always true on this site (a story outside the sitemap would answer 404)')
  const all = JSON.stringify({ ...s, art: '', sources: '' })
  const bad = all.match(BANNED); need(!bad, `not for this section: "${bad?.[0]}"`)
  need(!/—/.test(all), 'no em dashes')
  for (const o of others) {
    if (o.slug === s.slug) p.push('this slug exists already')
    if (o.date === s.date) p.push(`there is a story for ${s.date} already: ${o.slug}`)
    if (o.title === s.title) p.push('this title exists already')
  }
  if (s.index) {
    const near = others.filter(o => o.index && Math.abs(new Date(o.date) - new Date(s.date)) < 7 * 864e5)
    need(near.length < 7, 'index: one a day at most')
  }
  return p
}
