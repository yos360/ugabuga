// One-page maths quizzes for grade 2 (/math/tests/grade-2/short-quizzes): five topics, versions א and ב.
// Both versions of a quiz have the same structure and difficulty, with different numbers and stories.
// Everything is built from a seed, and every answer is computed from the data the child sees.
import { createRng } from '../math/rng.js'
import { findTopic, makeWorksheet } from '../math/registry.js'
import { shoppingSet, sum } from './shoppingMath.js'

export const QUIZZES = [
  { id: 'add', emoji: '➕', title: 'חיבור וחיסור עד 100', points: 10 },
  { id: 'words', emoji: '📖', title: 'בעיות מילוליות', points: 20 },
  { id: 'clock', emoji: '🕒', title: 'קריאת שעון', points: 10 },
  { id: 'money', emoji: '🪙', title: 'חשבון בכסף', points: 10 },
  { id: 'times', emoji: '✖️', title: 'כפל ראשון', points: 10 },
]
export const VERSIONS = ['א', 'ב']

// Two stories per problem type; each version gets one of the two. `make` returns { lines, question, exercise, answer, unit }.
const TYPES = [
  { numbers: r => { const a = r.int(24, 48), b = r.int(17, 39); return [a, b] }, solve: (a, b) => [`${a} + ${b}`, a + b],
    stories: [
      (a, b) => [`בספריית הכיתה היו ${a} ספרים. ההורים הביאו עוד ${b} ספרים.`, 'כמה ספרים יש עכשיו בספרייה?', 'ספרים'],
      (a, b) => [`בגינה שתלו ${a} פרחים בבוקר ועוד ${b} פרחים אחר הצהריים.`, 'כמה פרחים שתלו בסך הכול?', 'פרחים'],
    ] },
  { numbers: r => { const a = r.int(5, 9) * 10 + r.int(0, 4), b = r.int(1, 3) * 10 + r.int(5, 9); return [a, b] }, solve: (a, b) => [`${a} − ${b}`, a - b],
    stories: [
      (a, b) => [`על העץ היו ${a} תפוזים. קטפו ${b} תפוזים.`, 'כמה תפוזים נשארו על העץ?', 'תפוזים'],
      (a, b) => [`במאפייה היו ${a} לחמניות. עד הצהריים נמכרו ${b} לחמניות.`, 'כמה לחמניות נשארו?', 'לחמניות'],
    ] },
  { numbers: r => { const b = r.int(18, 45); return [b + r.int(12, 38), b] }, solve: (a, b) => [`${a} − ${b}`, a - b],
    stories: [
      (a, b) => [`הקבוצה הכחולה אספה ${a} נקודות, והקבוצה הירוקה אספה ${b} נקודות.`, 'בכמה נקודות אספה הקבוצה הכחולה יותר?', 'נקודות'],
      (a, b) => [`בקופסה האדומה יש ${a} חרוזים, ובקופסה הצהובה יש ${b} חרוזים.`, 'בכמה חרוזים יש יותר בקופסה האדומה?', 'חרוזים'],
    ] },
  { numbers: r => { const b = r.int(23, 58); return [b + r.int(13, 38), b] }, solve: (a, b) => [`${a} − ${b}`, a - b],
    stories: [
      (a, b) => [`באלבום יש מקום ל־${a} מדבקות. כבר הדביקו בו ${b} מדבקות.`, 'כמה מדבקות חסרות כדי למלא את האלבום?', 'מדבקות'],
      (a, b) => [`בספר יש ${a} עמודים. כבר קראנו ${b} עמודים.`, 'כמה עמודים נשאר לנו לקרוא?', 'עמודים'],
    ] },
  { numbers: r => [r.int(35, 55), r.int(11, 19), r.int(21, 35)], solve: (a, b, c) => [`${a} − ${b} + ${c}`, a - b + c],
    stories: [
      (a, b, c) => [`ברכבת נסעו ${a} נוסעים. בתחנה ירדו ${b} נוסעים ועלו ${c} נוסעים.`, 'כמה נוסעים יש עכשיו ברכבת?', 'נוסעים'],
      (a, b, c) => [`בקופסה היו ${a} קוביות. הוציאו ${b} קוביות, ואחר כך הכניסו ${c} קוביות.`, 'כמה קוביות יש עכשיו בקופסה?', 'קוביות'],
    ] },
]

const time = ({ h, m }) => `${h}:${m ? '30' : '00'}`
const later = ({ h, m }, mins) => { const t = (h * 60 + m + mins) % 720; return { h: Math.floor(t / 60) || 12, m: t % 60 } }
const facts = (slug, level, n, seed) => makeWorksheet(findTopic(2, slug), level, n, seed).map(({ expr, answer }) => ({ expr, answer }))

const BUILD = {
  add(seed, version, setSeed) {
    const r = createRng(seed)
    // One pool per level for both versions, so they never share an exercise and always match in difficulty.
    const easy = facts('add-sub-100', 1, 40, setSeed), deal = (list, n) => list.slice(version * n, (version + 1) * n)
    const start = r.int(21, 49), add = r.int(12, 38), whole = r.int(61, 95), part = r.int(14, 48)
    return { items: [
      ...deal(easy.filter(x => x.expr.includes('+')), 2), ...deal(easy.filter(x => x.expr.includes('−')), 1),
      ...deal(facts('add-sub-100', 2, 4, setSeed), 2), ...deal(facts('add-sub-100', 3, 6, setSeed), 3),
      { expr: `${start} + ? = ${start + add}`, answer: add }, { expr: `${whole} − ? = ${whole - part}`, answer: part },
    ].map(x => ({ expr: x.expr, answer: String(x.answer) })) }
  },
  words(seed, version, setSeed) {
    const r = createRng(seed), order = createRng(setSeed)
    return { items: TYPES.map(t => {
      const flip = order.int(0, 1), n = t.numbers(r)
      const [text, question, unit] = t.stories[(flip + version) % 2](...n)
      const [exercise, value] = t.solve(...n)
      return { text, question, unit, exercise, answer: `${value} ${unit}` }
    }) }
  },
  clock(seed) {
    const r = createRng(seed)
    const hours = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])
    const at = r.shuffle([0, 30, 0, 30]).concat(r.shuffle([0, 30, 0, 30])).map((m, i) => ({ h: hours[i], m }))
    const half = { h: hours[8], m: 30 }, hour = { h: hours[9], m: 30 }
    const items = [
      ...at.slice(0, 4).map(t => ({ kind: 'read', ...t, answer: time(t) })),
      ...at.slice(4).map(t => ({ kind: 'draw', ...t, text: time(t), answer: time(t) })),
      { kind: 'text', start: time(half), add: 'חצי שעה', answer: time(later(half, 30)) },
      { kind: 'text', start: time(hour), add: 'שעה', answer: time(later(hour, 60)) },
    ]
    return { items }
  },
  money(seed) {
    const set = shoppingSet(2, seed), r = createRng(seed)
    const cheap = r.shuffle(set.shop.filter(i => i.price < 10)), [a, b, c] = r.shuffle(set.shop.filter(i => i.price >= 10))
    // Two sets of wallets, so four different ones are always left.
    const wallets = [...new Map([...set.wallets, ...shoppingSet(2, seed + 1).wallets].map(w => [w.join(), w])).values()]
    const items = [
      ...wallets.slice(0, 4).map(list => ({ kind: 'wallet', list, answer: `${sum(list)} ₪` })),
      ...[[a, cheap[0]], [b, cheap[1]], [a, c]].map(pair => ({ kind: 'buy', pair, answer: `${pair[0].price + pair[1].price} ₪` })),
      ...set.change.slice(0, 3).map(c => ({ kind: 'change', item: c.item, paid: c.paid, answer: `${c.change} ₪` })),
    ]
    return { items }
  },
  times(seed, version, setSeed) {
    const r = createRng(setSeed), deal = list => r.shuffle(list).slice(version * 2, version * 2 + 2)
    const [g1, g2] = deal([[3, 4], [4, 3], [2, 5], [5, 2], [3, 5], [4, 2]])
    const [s1, s2] = deal([[4, 5], [5, 4], [3, 10], [6, 2], [4, 10], [5, 5]])
    const others = r.shuffle([3, 6, 7, 8, 9])
    const b1 = r.shuffle([3, 4, 5, 6])[version], b2 = r.shuffle([6, 7, 8, 9])[version]
    const items = [
      ...[g1, g2].map(([a, b]) => ({ kind: 'groups', a, b, answer: `${a} × ${b} = ${a * b}` })),
      ...[s1, s2].map(([a, b]) => ({ kind: 'sum', expr: Array(a).fill(b).join(' + '), a, b, answer: `${a} × ${b} = ${a * b}` })),
      ...[2, 5, 10, 4].map((t, i) => { const [x, y] = r.bool() ? [t, others[(i + version) % 5]] : [others[(i + version) % 5], t]; return { kind: 'fact', expr: `${x} × ${y} = ?`, answer: String(x * y) } }),
      { kind: 'text', text: `ב־${b1} אגרטלים יש 5 פרחים בכל אגרטל. כמה פרחים יש?`, answer: String(b1 * 5) },
      { kind: 'text', text: `${b2} ילדים הרימו שתי ידיים כל אחד. כמה ידיים הורמו?`, answer: String(b2 * 2) },
    ]
    return { items }
  },
}

export const versionSeed = (seed, version) => seed * 100 + version * 37 + 1
export const makeQuiz = (id, version, seed) => ({ id, version, ...BUILD[id](versionSeed(seed, version), version, seed) })

export const QUIZ_FAQ = [
  { q: 'אילו נושאים יש במבדקים?', a: 'חיבור וחיסור עד 100, בעיות מילוליות, קריאת שעון בשעות שלמות ובחצאי שעות, חשבון בכסף וכפל ראשון. כל נושא הוא מבדק נפרד של עמוד אחד, כך שאפשר לבחור רק את מה שכבר נלמד.' },
  { q: 'מה ההבדל בין גרסה א׳ לגרסה ב׳?', a: 'אותו מבנה ואותם סוגי שאלות, עם מספרים אחרים. אפשר לחלק שתי גרסאות לילדים שיושבים זה ליד זה, או לתת את גרסה ב׳ כמבדק חוזר אחרי תרגול.' },
  { q: 'איך מחשבים את הציון?', a: 'כל מבדק שווה 100 נקודות. בארבעה מהמבדקים יש 10 שאלות של 10 נקודות. בבעיות המילוליות יש 5 שאלות של 20 נקודות: מומלץ לתת 10 על התרגיל המתאים ו־10 על התשובה.' },
  { q: 'כמה זמן נותנים לילדים?', a: 'אין זמן קבוע. ברוב הכיתות 15 עד 20 דקות מספיקות, ולבעיות מילוליות כדאי להשאיר יותר. אם המטרה היא לדעת מה הילד יודע, עדיף לתת לו לסיים בלי לחץ.' },
  { q: 'יש דף תשובות?', a: 'כן. בסוף ההדפסה יוצא דף אחד עם התשובות של כל המבדקים שבחרתם, גרסה א׳ וגרסה ב׳ זו ליד זו. כשלוחצים על "מספרים חדשים" גם התשובות מתחלפות.' },
]
