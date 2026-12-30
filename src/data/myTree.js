// "העץ שלי" (/holidays/tu-bishvat/my-tree, owner 30.12.2026): choose a tree of the Land of Israel, plant it, and come
// back once a day until Tu Bishvat: a one-minute task earns the water, the tree grows one step, and a small surprise
// arrives. Built after asking the four AIs: one step a day (a reason to come back), a surprise a day, a class forest
// for the kindergarten, a certificate at the end. No sign-up, no coins, no shop, no ranking between children, and a
// tree never dies when a day is missed. Everything stays in this browser; nothing is sent anywhere.

export const HOLIDAY = '2027-01-23' // ט״ו בשבט תשפ״ז
export const KEY = 'buga-my-tree'
export const STAGES = ['זרע', 'נבט', 'שתיל', 'עץ צעיר', 'פריחה', 'פרי']
export const STAGE_LINE = [
  'הזרע נח באדמה ומחכה למים.',
  'יצא נבט קטן עם שני עלים!',
  'הנבט התחזק ונהיה שתיל.',
  'יש כבר גזע וצמרת: עץ צעיר.',
  'העץ מתעורר: מגיעה הפריחה.',
  'העץ נותן פרי. כל הכבוד!',
]

// shape: 'round' | 'palm' | 'cone' | 'umbrella'. bloom = the colour of the flowers (or of the fresh growth, for trees
// whose flowers are too small to see). Three true, simple facts each.
export const TREES = [
  { id: 'almond', name: 'שקדייה', the: 'השקדייה', fruit: 'שקד', fruits: 'שקדים', shape: 'round', leaf: '#86b96a', bloom: '#fbd3e4', fruitColor: '#c9a36b', trunk: '#8a5a3c',
    facts: ['השקדייה פורחת ראשונה, עוד בחורף, סביב ט״ו בשבט.', 'הפרחים שלה לבנים ורודים, והם יוצאים לפני העלים.', 'השקד מסתתר בתוך קליפה קשה.'] },
  { id: 'olive', name: 'עץ זית', the: 'עץ הזית', fruit: 'זית', fruits: 'זיתים', shape: 'round', leaf: '#8fa888', bloom: '#f3efc4', fruitColor: '#4f5d34', trunk: '#7a6a55',
    facts: ['עץ זית יכול לחיות מאות שנים, ויש עצים בני יותר מאלף שנה.', 'מהזיתים מכינים שמן זית.', 'העלים של הזית ירוקים מלמעלה וכסופים מלמטה.'] },
  { id: 'fig', name: 'תאנה', the: 'התאנה', fruit: 'תאנה', fruits: 'תאנים', shape: 'round', leaf: '#5fa052', bloom: '#b9e08f', fruitColor: '#7b4a7a', trunk: '#9a8f86',
    facts: ['לתאנה יש עלים גדולים עם אצבעות, כמו כף יד.', 'הפרחים של התאנה מסתתרים בתוך הפרי.', 'התאנה היא אחד משבעת המינים.'] },
  { id: 'pomegranate', name: 'רימון', the: 'עץ הרימון', fruit: 'רימון', fruits: 'רימונים', shape: 'round', leaf: '#6aa84f', bloom: '#f0643a', fruitColor: '#c0392b', trunk: '#8a5a3c',
    facts: ['בתוך כל רימון יש מאות גרגירים אדומים.', 'לרימון יש כתר קטן בראש.', 'הפרח של הרימון אדום כתום.'] },
  { id: 'date', name: 'דקל תמר', the: 'הדקל', fruit: 'תמר', fruits: 'תמרים', shape: 'palm', leaf: '#4f9a4a', bloom: '#f2e6a0', fruitColor: '#8b4b1f', trunk: '#a0764a',
    facts: ['התמרים גדלים באשכולות גבוה גבוה, בראש הדקל.', 'הדקל אוהב חום ושמש, והוא גדל בערבה ובבקעת הירדן.', 'מתמרים מכינים סילאן, דבש תמרים.'] },
  { id: 'carob', name: 'חרוב', the: 'החרוב', fruit: 'חרוב', fruits: 'חרובים', shape: 'round', leaf: '#3f7d3a', bloom: '#a9d57c', fruitColor: '#5b3a1e', trunk: '#6f5038',
    facts: ['החרובים הם תרמילים חומים ומתוקים.', 'החרוב ירוק כל השנה, גם בחורף.', 'נוהגים לאכול חרובים בט״ו בשבט.'] },
  { id: 'oak', name: 'אלון', the: 'האלון', fruit: 'בלוט', fruits: 'בלוטים', shape: 'round', leaf: '#4f8a3c', bloom: '#bfe08a', fruitColor: '#b07b3a', trunk: '#6b5340',
    facts: ['הפרי של האלון נקרא בלוט, ויש לו כובע קטן.', 'האלון המצוי גדל בהרים, בגליל ובכרמל.', 'ציפור בשם עורבני טומנת בלוטים באדמה, וכך נובטים עצים חדשים.'] },
  { id: 'pine', name: 'אורן', the: 'האורן', fruit: 'אצטרובל', fruits: 'אצטרובלים', shape: 'umbrella', leaf: '#2f7d55', bloom: '#a8dba0', fruitColor: '#8a5a2b', trunk: '#8a5a3c',
    facts: ['לאורן יש מחטים במקום עלים רחבים.', 'הזרעים של האורן מסתתרים באצטרובל.', 'האורן ירוק כל השנה, גם בחורף.'] },
  { id: 'cypress', name: 'ברוש', the: 'הברוש', fruit: 'אצטרובל קטן', fruits: 'אצטרובלים קטנים', shape: 'cone', leaf: '#2d6a45', bloom: '#9ed39a', fruitColor: '#7a5a3a', trunk: '#6f5038',
    facts: ['הברוש גבוה וצר, כמו מכחול ירוק.', 'שותלים ברושים בשורה כדי לעצור את הרוח.', 'הברוש ירוק כל השנה, גם בחורף.'] },
]
export const TREE = Object.fromEntries(TREES.map(t => [t.id, t]))

// One surprise a day, in this order, each drawn at its own place around the tree (x, y in the 200×220 picture).
export const SURPRISES = [
  { id: 'butterfly', icon: '🦋', name: 'פרפר', x: 150, y: 70, line: 'פרפר בא לבקר את העץ.' },
  { id: 'snail', icon: '🐌', name: 'חילזון', x: 46, y: 192, line: 'חילזון זוחל לאט ליד הגזע.' },
  { id: 'bird', icon: '🐦', name: 'ציפור', x: 62, y: 60, line: 'ציפור נחתה על ענף.' },
  { id: 'flower', icon: '🌼', name: 'פרח', x: 156, y: 194, line: 'פרח צהוב פרח ליד העץ.' },
  { id: 'ladybug', icon: '🐞', name: 'פרת משה רבנו', x: 122, y: 150, line: 'פרת משה רבנו מטפסת על הגזע.' },
  { id: 'bee', icon: '🐝', name: 'דבורה', x: 168, y: 104, line: 'דבורה מחפשת צוף.' },
  { id: 'nest', icon: '🪺', name: 'קן', x: 88, y: 84, line: 'הציפור בנתה קן בין הענפים.' },
  { id: 'hedgehog', icon: '🦔', name: 'קיפוד', x: 24, y: 196, line: 'קיפוד מצא מחסה בצל העץ.' },
  { id: 'rainbow', icon: '🌈', name: 'קשת', x: 34, y: 30, line: 'אחרי הגשם יצאה קשת.' },
  { id: 'owl', icon: '🦉', name: 'ינשוף', x: 116, y: 52, line: 'ינשוף ישן על ענף גבוה.' },
  { id: 'mushroom', icon: '🍄', name: 'פטרייה', x: 176, y: 196, line: 'פטרייה צמחה אחרי הגשם.' },
  { id: 'kite', icon: '🪁', name: 'עפיפון', x: 172, y: 30, line: 'עפיפון עף מעל העץ.' },
]
export const NEEDS = [['💧', 'מים'], ['☀️', 'שמש'], ['🌱', 'אדמה'], ['🌬️', 'אוויר']]
export const NOT_NEEDS = [['🍬', 'ממתקים'], ['📺', 'טלוויזיה'], ['👟', 'נעליים'], ['⚽', 'כדור'], ['🎩', 'כובע']]

// Small seeded generator: the same day and tree always give the same task.
export function rng(seed) {
  let x = (seed >>> 0) || 1
  return () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296 }
}
const hash = s => [...String(s)].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7)
const shuffle = (a, r) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1));[b[i], b[j]] = [b[j], b[i]] } return b }

// The one-minute task that earns the water. Four kinds, in turn by day; `n` lets the visitor ask for another one.
// Every task: { kind, q, options: [{ label, icon?, fruit? }], answer (index), count?, fruit? }.
export function dailyTask(treeId, day, n = 0) {
  const tree = TREE[treeId] || TREES[0], r = rng(hash(`${treeId}|${day}|${n}`))
  const dayNo = Math.floor(Date.parse(`${day}T12:00:00Z`) / 86400000)
  const kind = ['fruit', 'count', 'need', 'order'][(((dayNo + n) % 4) + 4) % 4]
  const place = (right, wrong) => { const options = shuffle([right, ...wrong], r); return { options, answer: options.indexOf(right) } }
  if (kind === 'fruit') {
    const others = shuffle(TREES.filter(t => t.id !== tree.id && t.fruit !== tree.fruit && !(tree.id === 'pine' && t.id === 'cypress') && !(tree.id === 'cypress' && t.id === 'pine')), r).slice(0, 2)
    return { kind, q: `מה גדל על ${tree.the}?`, ...place({ label: tree.fruits, fruit: tree.id }, others.map(t => ({ label: t.fruits, fruit: t.id }))) }
  }
  if (kind === 'count') {
    const count = 2 + Math.floor(r() * 8)
    const wrong = shuffle([count - 2, count - 1, count + 1, count + 2].filter(x => x >= 1 && x <= 10), r).slice(0, 2)
    return { kind, q: `כמה ${tree.fruits} יש כאן?`, count, fruit: tree.id, ...place({ label: String(count) }, wrong.map(x => ({ label: String(x) }))) }
  }
  if (kind === 'need') {
    const [icon, label] = NEEDS[Math.floor(r() * NEEDS.length)]
    return { kind, q: 'מה עץ צריך כדי לגדול?', ...place({ label, icon }, shuffle(NOT_NEEDS, r).slice(0, 2).map(([i, l]) => ({ label: l, icon: i }))) }
  }
  const at = Math.floor(r() * (STAGES.length - 1))
  const wrong = shuffle(STAGES.filter((_, i) => i !== at + 1 && i !== at), r).slice(0, 2)
  return { kind, q: `מה בא אחרי ה${STAGES[at]}?`, ...place({ label: STAGES[at + 1] }, wrong.map(label => ({ label }))) }
}

export const fresh = () => ({ v: 1, tree: '', name: '', kids: [], stage: 0, days: 0, last: '', found: [] })
export function read(raw) {
  try {
    const s = JSON.parse(raw || 'null')
    if (!s || s.v !== 1 || (s.tree && !TREE[s.tree])) return fresh()
    return { ...fresh(), ...s, kids: (Array.isArray(s.kids) ? s.kids : []).filter(k => k && typeof k.n === 'string' && TREE[k.t]).slice(0, 40), found: (Array.isArray(s.found) ? s.found : []).filter(id => SURPRISES.some(x => x.id === id)) }
  } catch { return fresh() }
}
export const canWater = (s, today) => !!s.tree && s.last !== today
// Watering: one step a day at most, however many days were missed, and the next surprise in the list.
export function water(s, today) {
  if (!canWater(s, today)) return s
  const next = SURPRISES.find(x => !s.found.includes(x.id))
  return { ...s, stage: Math.min(STAGES.length - 1, s.stage + 1), days: s.days + 1, last: today, found: next ? [...s.found, next.id] : s.found }
}
// How many fruits hang on a grown tree: more with every day of watering after the first fruit.
export const fruitCount = s => (s.stage < 5 ? 0 : Math.min(12, 3 + Math.max(0, s.days - 5)))
export const factOf = (s, treeId = s.tree) => { const t = TREE[treeId]; return t ? t.facts[Math.max(0, s.days - 1) % t.facts.length] : '' }
export const cleanName = v => String(v || '').replace(/[^\p{L}\p{M}'׳״ -]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 12)
export const todayIL = (now = new Date()) => now.toLocaleDateString('en-CA', { timeZone: 'Asia/Jerusalem' })
export const daysLeft = today => Math.round((Date.parse(`${HOLIDAY}T12:00:00Z`) - Date.parse(`${today}T12:00:00Z`)) / 86400000)
