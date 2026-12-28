// Worksheets for every chapter and every whole book of the library (owner, 28.12.2026). The closed exercises are taken from the text
// itself, so their answers are always right; the open questions come from src/data/books/questions.js, or from the general ones here.
import { bare, isVerse, chapterName } from './text.js'
import { splitSentences } from '../pages/stories/storyReading.js'

function rng(seed) {
  let h = 2166136261
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296 }
}
const shuffle = (a, r) => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]] } return o }
const count = s => s.split(/\s+/).length

// Sentences (or lines of a poem) that can stand alone on a page, in the order of the text.
export function sentences(paras, kind) {
  const verse = kind === 'poem' || kind === 'play', out = [], seen = new Set()
  for (const p of paras) {
    if (p.startsWith('## ')) continue
    const list = isVerse(p) ? p.split('\n').filter(l => !l.startsWith('§')) : splitSentences(p)
    for (const raw of list) {
      const s = raw.trim(), n = count(s), key = bare(s)
      if (n < (verse ? 4 : 6) || n > (verse ? 14 : 20) || s.length > 150 || /[A-Za-z0-9[\](){}*…]/.test(s) || seen.has(key)) continue
      // An opening quotation mark without its closing one looks like a mistake on paper.
      if ((s.match(/["“”„]/g) || []).length % 2) continue
      seen.add(key); out.push(s)
    }
  }
  return out
}
// n items spread over the whole list, so the exercise covers the chapter from its beginning to its end.
function spread(list, n, r, used = new Set()) {
  const out = []
  for (let k = 0; k < n; k++) {
    const a = Math.floor(k * list.length / n), b = Math.max(a + 1, Math.floor((k + 1) * list.length / n))
    const part = list.slice(a, b).filter(s => !used.has(s))
    if (part.length) { const s = part[Math.floor(r() * part.length)]; used.add(s); out.push(s) }
  }
  return out
}
const STOP = new Set('אשר אותו אותה אותם אליו אליה אליהם עליו עליה כאשר לאמר ויאמר ותאמר אמרה והוא והיא היתה הייתה היו הזאת האלה הזה מאוד מאד גם אבל הנה ועתה עתה תמיד אולי פתאום בתוך מתוך לפני אחרי אצל בלי כדי ואני אנחנו אנכי אתם אתה להם להן שלהם שלו שלה שלי שלך כולם כלם ככה כמו'.split(' '))
export function cloze(list, all, n, r, used) {
  const freq = {}
  for (const s of all) for (const w of bare(s).split(/[^א-ת]+/)) freq[w] = (freq[w] || 0) + 1
  const items = [], taken = new Set()
  for (const s of spread(list, n + 3, r, used)) {
    if (items.length >= n) { used.delete(s); continue }
    const words = s.split(' '), ok = words.map((w, i) => [w.replace(/^[^א-ת]+|[^א-ת\u0591-\u05c7]+$/g, ''), i])
      .filter(([w, i]) => { const b = bare(w); return i > 0 && /^[א-ת]{4,9}$/.test(b) && !STOP.has(b) && (freq[b] || 0) <= 3 && !taken.has(b) })
    if (!ok.length) { used.delete(s); continue }
    const [w, i] = ok[Math.floor(r() * ok.length)]
    taken.add(bare(w)); items.push({ text: words.map((x, k) => (k === i ? x.replace(w, '__________') : x)).join(' '), answer: w })
  }
  const pool = [...new Set(all.flatMap(s => s.split(/[^א-ת\u0591-\u05c7]+/)))].filter(w => { const b = bare(w); return /^[א-ת]{4,8}$/.test(b) && !STOP.has(b) && !taken.has(b) && !items.some(x => bare(x.text).includes(b)) })
  const extra = items.length >= 3 ? shuffle(pool, r).slice(0, 2) : []
  return { items, bank: shuffle([...items.map(x => x.answer), ...extra], r) }
}

export const GENERAL = {
  prose: ['מה קורה בפרק? ספרו אותו בשלושה או ארבעה משפטים שלכם.', 'מי הדמות החשובה ביותר בפרק? מה היא רוצה, ומה מפריע לה?', 'בחרו רגע אחד בפרק. מה הדמות מרגישה בו, ואיך יודעים את זה מהטקסט?', 'מה הפתיע אתכם בפרק, ולמה?', 'כתבו שאלה אחת שהייתם שואלים את אחת הדמויות, ואת התשובה שלה.'],
  poem: ['על מה השיר? כתבו במשפט אחד.', 'מי מדבר בשיר, ואל מי הוא פונה?', 'העתיקו דימוי או תמונה אחת מהשיר והסבירו אותם במילים שלכם.', 'איזו הרגשה יש בשיר? באילו מילים מרגישים אותה?', 'איזו שורה הכי אהבתם, ולמה?'],
  play: ['מי נמצא על הבמה, ומה כל אחד מהם רוצה?', 'מה המחלוקת או המתח המרכזי בקטע?', 'בחרו שורה אחת. באיזה טון הייתם אומרים אותה על הבמה, ולמה?', 'איך הייתם מביימים את הקטע? תארו תפאורה, תאורה ותנועה.', 'מה לדעתכם יקרה בהמשך?'],
  fable: ['ספרו את המשל במילים שלכם.', 'אילו תכונות יש לכל אחת מהדמויות?', 'מה הנמשל? מה המשל רוצה ללמד?', 'תארו מקרה מהחיים שהמשל מתאים לו.', 'האם אתם מסכימים עם המסר? הסבירו.'],
}
export const GENERAL_BOOK = {
  prose: ['תארו את הדמות הראשית בתחילת הספר ובסופו. מה השתנה בה, ומה גרם לזה?', 'מה הבעיה המרכזית בספר, ואיך היא נפתרת?', 'בחרו החלטה חשובה של אחת הדמויות. מה הייתם עושים במקומה?', 'מה הספר מספר על התקופה שבה נכתב? תנו שתי דוגמאות.', 'למי הייתם ממליצים על הספר, ולמה?'],
  poem: ['אילו נושאים חוזרים ביותר משיר אחד?', 'השוו בין שני שירים: מה דומה ומה שונה?', 'איך הטבע מופיע בשירים, ומה הוא מביע?', 'איזה שיר הייתם בוחרים להקריא בטקס, ולמה?', 'כתבו בית נוסף לאחד השירים, באותו סגנון.'],
  play: ['מי הדמות הראשית, ומה היא רוצה להשיג?', 'איזו החלטה משנה את מהלך המחזה?', 'אילו דמויות עוזרות לגיבור ואילו מפריעות לו?', 'מה גרם לסוף: הגורל, האופי או האנשים שמסביב? נמקו.', 'איך הייתם מעלים את המחזה היום? איפה ומתי הוא היה מתרחש?'],
  fable: ['איזו חיה מופיעה הכי הרבה, ואיזה אופי יש לה?', 'בחרו שני משלים עם מסר דומה והשוו ביניהם.', 'איזה משל הכי מתאים לכיתה שלכם, ולמה?', 'למה לדעתכם מספרים על חיות ולא על אנשים?', 'כתבו משל משלכם, עם נמשל בסוף.'],
}
const GENERAL_SET = ['אילו נושאים חוזרים ביותר מסיפור אחד?', 'השוו בין שתי דמויות משני סיפורים שונים.', 'איזה סיפור אהבתם יותר מכולם, ולמה?', 'מה הסיפורים מספרים על התקופה שבה נכתבו? תנו שתי דוגמאות.', 'כתבו סוף אחר לאחד הסיפורים.']
const LANGUAGE = { y: 2, h: 3, t: 3 }

// kind: prose | poem | play | fable. special: the questions written for this chapter, or nothing.
export function chapterSheet({ slug, kind = 'prose', stage = 'h', chapter, index, special }) {
  const r = rng(`${slug}:${index}`), all = sentences(chapter.paras, kind), used = new Set(), young = stage === 'y'
  const n = Math.min(young ? 5 : 6, Math.floor(all.length / 3))
  const fill = n >= 2 ? cloze(all, all, n, r, used) : { items: [], bank: [] }
  const short = all.filter(s => count(s) <= 14 && !used.has(s))
  const right = kind === 'poem' ? [] : spread(short, Math.min(5, Math.floor(short.length / 2)), r, used)
  const mixed = right.length >= 4 ? shuffle(right, r) : []
  const rewrite = kind === 'poem' ? [] : spread(all.filter(s => !used.has(s)), Math.min(2, all.length), r, used)
  const open = [...(special || []), ...GENERAL[kind].slice(special ? 3 : 0)].slice(0, special ? Math.max(special.length + 1, 5) : 5)
  return { title: chapterName(chapter, index), open, fill, order: mixed.length ? { items: mixed, answer: mixed.map(s => right.indexOf(s) + 1) } : null, rewrite, words: LANGUAGE[stage] + 2,
    create: kind === 'poem' ? 'ציירו את התמונה שהשיר מצייר, או כתבו שיר קצר שמתחיל באותה שורה.' : kind === 'play' ? 'כתבו את הקטע כהודעות קצרות בין הדמויות, בשפה של היום.' : young ? 'ציירו את הרגע הכי חשוב, וכתבו מתחתיו משפט אחד.' : 'כתבו קטע יומן של אחת הדמויות בסוף היום הזה (6–8 שורות).' }
}
export function bookSheet({ slug, kind = 'prose', chapters, special, set }) {
  const r = rng(`${slug}:book`), many = chapters.length > 1, works = Boolean(set) || kind === 'poem' || kind === 'fable'
  const big = chapters.map((c, i) => ({ i, list: sentences(c.paras, kind).filter(s => count(s) >= 7 || kind === 'poem') })).filter(c => c.list.length > 3)
  const quotes = many ? spread(big, Math.min(6, big.length), r).map(c => ({ text: c.list[Math.floor(r() * c.list.length)], i: c.i })) : []
  const all = big.flatMap(c => c.list), fill = cloze(all, all, 6, r, new Set(quotes.map(q => q.text)))
  const picked = shuffle(quotes, r)
  return { open: [...(special || []), ...(set && kind === 'prose' ? GENERAL_SET : GENERAL_BOOK[kind]).slice(special ? 2 : 0)].slice(0, 7), fill, works,
    quotes: picked.map(q => ({ text: q.text, answer: chapterName(chapters[q.i], q.i) })), options: quotes.map(q => chapterName(chapters[q.i], q.i)),
    timeline: many && !works ? Math.min(8, Math.max(4, chapters.length)) : 0, cast: kind === 'poem' || kind === 'fable' ? 0 : 5 }
}
