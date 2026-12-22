// "Going shopping" money worksheets for grades 1-3 (/printables/money-worksheets).
// Every sheet is built from a seed, and every answer is computed from the same data the child sees.
import { createRng } from '../math/rng.js'

export const LEVELS = {
  1: { label: 'כיתה א׳', title: 'חנות הפירות והירקות', range: 'עד 20', items: 'produce' },
  2: { label: 'כיתה ב׳', title: 'חנות כלי הכתיבה', range: 'עד 100', items: 'stationery' },
  3: { label: 'כיתה ג׳', title: 'קונים לכל הכיתה', range: 'עד 250, עם כפל', items: 'stationery' },
}

// `many` is the plural used after a number; `price` is a sensible range in whole shekels.
export const ITEMS = {
  produce: [
    { id: 'orange', name: 'תפוז' }, { id: 'lemon', name: 'לימון' }, { id: 'carrot', name: 'גזר' }, { id: 'kiwi', name: 'קיווי' },
    { id: 'cabbage', name: 'כרוב' }, { id: 'cauliflower', name: 'כרובית' }, { id: 'broccoli', name: 'ברוקולי' }, { id: 'grapefruit', name: 'אשכולית' },
  ],
  stationery: [
    { id: 'pencil', name: 'עיפרון', many: 'עפרונות', price: [2, 4] },
    { id: 'eraser', name: 'מחק', many: 'מחקים', price: [3, 5] },
    { id: 'ruler', name: 'סרגל', many: 'סרגלים', price: [4, 7] },
    { id: 'notebook', name: 'מחברת', many: 'מחברות', price: [6, 9] },
    { id: 'glue', name: 'דבק', many: 'דבקים', price: [7, 9] },
    { id: 'case', name: 'קלמר', many: 'קלמרים', price: [18, 29] },
    { id: 'ball', name: 'כדור', many: 'כדורים', price: [25, 38] },
    { id: 'book', name: 'ספר', many: 'ספרים', price: [32, 45] },
  ],
}

export const sum = list => list.reduce((a, b) => a + b, 0)
export const lineTotal = lines => sum(lines.map(l => l.n * l.item.price))
// 7.5 -> "7 ₪ ו־50 אג׳" (half shekels are the only fraction used on the sheets)
export const shekels = v => (Number.isInteger(v) ? `${v} ₪` : `${Math.floor(v)} ₪ ו־50 אג׳`)
export const lineText = ({ n, item }) => (n === 1 ? item.name : `${n} ${item.many}`)

function wallet(level, r) {
  const coins = k => Array.from({ length: k }, () => r.pick([1, 2, 5, 10]))
  let list
  do {
    if (level === 1) list = coins(r.int(3, 5))
    else {
      const notes = r.pick(level === 2 ? [[20], [50], [20, 20], [50, 20]] : [[100], [200], [100, 50], [100, 20], [50, 50]])
      list = [...notes, ...coins(notes.length === 2 ? 2 : 3)]
      if (level === 3 && r.bool()) list[list.length - 1] = 0.5
    }
  } while (level < 3 && sum(list) > (level === 1 ? 20 : 100))
  return list.sort((a, b) => b - a)
}

function shoppingList(level, shop, r) {
  if (level < 3) {
    let lines
    do lines = r.shuffle(shop).slice(0, level === 1 ? 2 : 3).map(item => ({ n: 1, item }))
    while (lineTotal(lines) > (level === 1 ? 20 : 100))
    return lines
  }
  const small = r.shuffle(shop.filter(i => i.price < 10)).slice(0, 2).map(item => ({ n: r.int(2, 6), item }))
  return [...small, { n: 1, item: r.pick(shop.filter(i => i.price >= 10)) }]
}

function changeRow(level, shop, item, r) {
  const n = level === 3 && item.price < 10 ? r.int(3, 9) : 1
  const total = n * item.price
  const paid = r.pick({ 1: [10, 20], 2: [20, 50, 100], 3: [50, 100, 200] }[level].filter(b => b > total))
  return { n, item, total, paid, change: paid - total }
}

// One full set for a grade: the shop's price list and four sheets.
export function shoppingSet(level, seed) {
  const r = createRng(seed * 10 + level)
  const base = ITEMS[LEVELS[level].items]
  const prices = level === 1 ? r.shuffle([2, 3, 4, 5, 6, 7, 8, 9]) : base.map(i => r.int(...i.price))
  const shop = base.map((i, k) => ({ ...i, price: prices[k] }))
  const signs = r.shuffle([1, 1, 1, -1, -1, -1])
  return {
    level, shop,
    wallets: Array.from({ length: 6 }, () => wallet(level, r)),
    lists: Array.from({ length: 4 }, () => shoppingList(level, shop, r)),
    change: r.shuffle(shop).slice(0, 6).map(item => changeRow(level, shop, item, r)),
    enough: signs.map(sign => {
      const lines = shoppingList(level, shop, r).slice(0, 2)
      const total = lineTotal(lines)
      const gap = r.int(1, Math.min(total - 1, { 1: 4, 2: 12, 3: 20 }[level]))
      return { lines, total, have: total + sign * gap, ok: sign > 0, gap }
    }),
  }
}

export const MONEY_FAQ = [
  { q: 'לאיזו כיתה מתאימים דפי העבודה בכסף?', a: 'לכיתות א׳, ב׳ ו־ג׳. בכיתה א׳ עובדים עד 20 ₪ עם מטבעות, בכיתה ב׳ עד 100 ₪ עם שטרות, ובכיתה ג׳ קונים כמה יחידות מאותו מוצר, אז צריך גם כפל, ומופיע גם חצי שקל.' },
  { q: 'איך מחשבים עודף?', a: 'עודף הוא מה ששילמנו פחות המחיר. הדרך הנוחה לילדים היא לספור קדימה מהמחיר עד הסכום ששולם: אם המחיר 37 ₪ ושילמנו 50 ₪, מ־37 עד 40 יש 3, ומ־40 עד 50 יש 10, אז העודף הוא 13 ₪.' },
  { q: 'אילו מטבעות ושטרות יש בערכה לגזירה?', a: 'מטבעות של 10 אגורות, חצי שקל, 1, 2, 5 ו־10 שקלים, ושטרות של 20, 50, 100 ו־200 שקלים. אלה ציורים מקוריים שכתוב עליהם "כסף משחק", והם לא נראים כמו כסף אמיתי.' },
  { q: 'איך פותחים חנות בכיתה?', a: 'מחלקים את הילדים לזוגות: מוכר וקונה. הקונה ממלא רשימת קניות ומשלם בכסף המשחק, והמוכר כותב קבלה ומחזיר עודף. אחרי חמש דקות מתחלפים.' },
  { q: 'יש דף תשובות?', a: 'כן. אחרי דפי העבודה יוצא דף תשובות אחד לכל הסט. בכל לחיצה על "תרגילים חדשים" המחירים והתרגילים מתחלפים, והתשובות מתעדכנות איתם.' },
]
