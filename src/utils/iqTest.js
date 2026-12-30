// The hard IQ-style test (/iq-test). Every attempt is generated from a seed, so two visitors never get the same
// paper and answers cannot be copied: number series, shape matrices, grid logic (XOR and friends), mental
// rotation, ordering logic, hidden operators, hidden functions and letter series. Pure logic, tested in
// tests/iq-test.test.mjs: every question has exactly one right option and no repeated options.
import { seeded } from './vocabQuiz.js'
import { ANALOGIES, ODD_ONES } from '../data/iqWords.js'

export const TEST_SECONDS = 17 * 60
export const LETTERS = 'אבגדהוזחטיכלמנסעפצקרשת'

const ri = (rng, a, b) => a + Math.floor(rng() * (b - a + 1))
const pick = (rng, list) => list[Math.floor(rng() * list.length)]
const shuffle = (rng, list) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
const key = v => (typeof v === 'object' ? JSON.stringify(v) : String(v))

// Puts the right answer among wrong ones (no repeats) and shuffles; numbers get near misses when short.
function withOptions(rng, answer, wrongs, n = 6) {
  const seen = new Set([key(answer)]), out = []
  for (const w of wrongs) { if (out.length >= n - 1) break; if (!seen.has(key(w))) { seen.add(key(w)); out.push(w) } }
  for (let d = 1; out.length < n - 1 && typeof answer === 'number' && d < 60; d++) for (const w of [answer + d, answer - d]) {
    if (out.length < n - 1 && !seen.has(key(w))) { seen.add(key(w)); out.push(w) }
  }
  const options = shuffle(rng, [answer, ...out])
  return { options, answer: options.findIndex(o => key(o) === key(answer)) }
}

// ── 1. Number series ──
function seriesTerms(rng, level) {
  const t = []
  let why = ''
  if (level === 1) {
    if (rng() < 0.7) { let a = ri(rng, 2, 20); const k = ri(rng, 3, 9); for (let i = 0; i < 7; i++) { t.push(a); a += k }; why = `מוסיפים ${k} בכל צעד.` }
    else { let a = ri(rng, 2, 5); for (let i = 0; i < 7; i++) { t.push(a); a *= 2 }; why = 'מכפילים ב־2 בכל צעד.' }
  }
  else if (level === 2) {
    if (rng() < 0.5) { let a = ri(rng, 1, 9), d = ri(rng, 2, 5); const dd = ri(rng, 2, 4); why = `ההפרש בין מספר למספר גדל בכל צעד ב־${dd}: מתחילים ב־+${d}, ואז +${d + dd}, +${d + 2 * dd} וכן הלאה.`; for (let i = 0; i < 7; i++) { t.push(a); a += d; d += dd } }
    else { let a = ri(rng, 1, 4); const c = ri(rng, 1, 3); for (let i = 0; i < 7; i++) { t.push(a); a = a * 2 + c }; why = `כל מספר הוא המספר הקודם כפול 2 ועוד ${c}.` }
  } else if (level === 3) {
    if (rng() < 0.5) { let a = ri(rng, 3, 20), b = ri(rng, 2, 5); const p = ri(rng, 3, 9); why = `שתי סדרות משולבות: במקומות האי־זוגיים מוסיפים ${p} בכל פעם, ובמקומות הזוגיים מכפילים ב־2. המספר החסר שייך לסדרה הראשונה.`; for (let i = 0; i < 9; i++) { if (i % 2 === 0) { t.push(a); a += p } else { t.push(b); b *= 2 } } }
    else { let a = ri(rng, 1, 5), b = ri(rng, 2, 7); for (let i = 0; i < 8; i++) { t.push(a); [a, b] = [b, a + b] }; why = 'כל מספר הוא סכום שני המספרים שלפניו.' }
  } else if (level === 4) {
    const kind = ri(rng, 0, 2)
    if (kind === 0) { let a = ri(rng, 3, 7); const k = ri(rng, 1, 5); for (let i = 0; i < 8; i++) { t.push(a); a = i % 2 === 0 ? a * 2 : a - k }; why = `לסירוגין: מכפילים ב־2, ואז מחסירים ${k}.` }
    else if (kind === 1) { const c = ri(rng, 2, 6); for (let n = 1; n <= 8; n++) t.push(n * n + (n % 2 ? -c : c)); why = `אלה המספרים הריבועיים 1, 4, 9, 16… כשלסירוגין מחסירים ${c} ומוסיפים ${c}.` }
    else { let a = ri(rng, 1, 9), d = ri(rng, 1, 3); why = `ההפרש בין מספר למספר מוכפל ב־2 בכל צעד: +${d}, +${d * 2}, +${d * 4} וכן הלאה.`; for (let i = 0; i < 8; i++) { t.push(a); a += d; d *= 2 } }
  } else {
    const kind = ri(rng, 0, 3)
    if (kind === 0) { let a = ri(rng, 1, 3), b = ri(rng, 1, 4), c = ri(rng, 2, 5); for (let i = 0; i < 8; i++) { t.push(a); [a, b, c] = [b, c, a + b + c] }; why = 'כל מספר הוא סכום שלושת המספרים שלפניו.' }
    else if (kind === 1) { const c = ri(rng, 1, 9); for (let n = 1; n <= 7; n++) t.push(n * n * n - n + c); why = `המספר במקום n הוא n בחזקת 3, פחות n, ועוד ${c}. במקום השביעי: 343 − 7 + ${c}.` }
    else if (kind === 2) { let a = ri(rng, 1, 9); for (const p of [2, 3, 5, 7, 11, 13, 17, 19]) { t.push(a); a += p }; why = 'ההפרשים הם המספרים הראשוניים לפי הסדר: 2, 3, 5, 7, 11, 13, 17.' }
    else { let a = ri(rng, 1, 2); const c = ri(rng, 1, 2); for (let n = 2; n <= 8; n++) { t.push(a); a = a * n + c }; why = `מכפילים במספר שגדל בכל צעד (כפול 2, כפול 3, כפול 4…) ומוסיפים ${c} בכל פעם.` }
  }
  return { t, why }
}
function seriesQ(rng, level) {
  const { t, why } = seriesTerms(rng, level), answer = t[t.length - 1], shown = t.slice(0, -1)
  const last = shown[shown.length - 1], prev = shown[shown.length - 2]
  const wrongs = shuffle(rng, [last + (last - prev), answer + (last - prev), answer - 1, answer + 1, answer + 2, answer - 2, last * 2, answer + 10, answer - 10, last + 1])
  return { kind: 'series', prompt: 'מה המספר הבא בסדרה?', data: { terms: shown }, why, ...withOptions(rng, answer, wrongs) }
}

// ── 2. Shape matrix (3×3, the last cell is missing) ──
// Each cell: shape, fill, count, size. Every attribute follows its own rule along the rows.
function matrixQ(rng, level) {
  const latin = [1, 2, 3, 3, 4][level - 1], rowConst = [1, 0, 0, 1, 0][level - 1]
  const attrs = shuffle(rng, ['shape', 'fill', 'count', 'size'])
  const values = { shape: shuffle(rng, [0, 1, 2, 3, 4]).slice(0, 3), fill: shuffle(rng, [0, 1, 2]), count: shuffle(rng, [1, 2, 3]), size: shuffle(rng, [0, 1, 2]) }
  const rule = {}
  attrs.forEach((a, i) => { rule[a] = i < latin ? { mode: 'latin', shift: ri(rng, 1, 2) } : i < latin + rowConst ? { mode: 'row' } : { mode: 'const' } })
  const cell = (r, c) => Object.fromEntries(Object.keys(values).map(a => {
    const v = values[a], m = rule[a]
    return [a, m.mode === 'latin' ? v[(c + r * m.shift) % 3] : m.mode === 'row' ? v[r] : v[0]]
  }))
  const cells = []
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) cells.push(cell(r, c))
  const answer = cells.pop()
  const full = { shape: [0, 1, 2, 3, 4], fill: [0, 1, 2], count: [1, 2, 3], size: [0, 1, 2] }
  const wrongs = []
  for (let i = 0; i < 40; i++) {
    const w = { ...answer }
    for (const a of shuffle(rng, attrs).slice(0, ri(rng, 1, 2))) w[a] = pick(rng, (rule[a].mode === 'const' ? full[a] : values[a]).filter(v => v !== answer[a]))
    wrongs.push(w)
  }
  const NAMES = { shape: ['שלוש צורות שונות', 'אותה צורה'], fill: ['שלושה מילויים שונים (לבן, אפור, שחור)', 'אותו מילוי'], count: ['צורה אחת, שתיים ושלוש', 'אותו מספר צורות'], size: ['שלושה גדלים שונים', 'אותו גודל'] }
  const why = 'בודקים כל תכונה לבד. ' + attrs.filter(a => rule[a].mode !== 'const').map(a => `בכל שורה יש ${NAMES[a][rule[a].mode === 'latin' ? 0 : 1]}`).join('; ') + '. משלימים את מה שחסר בשורה האחרונה.'
  return { kind: 'matrix', prompt: 'איזו צורה משלימה את הטבלה?', data: { cells }, why, ...withOptions(rng, answer, wrongs) }
}

// ── 3. Grid logic: in every row the third grid is made from the first two (XOR, AND, OR or minus) ──
const GRID_RULES = [(a, b) => a ^ b, (a, b) => a & b, (a, b) => a | b, (a, b) => a & ~b]
function gridQ(rng, level) {
  const bits = level >= 4 ? 16 : 9, all = (1 << bits) - 1
  const rule = level <= 2 ? 2 : pick(rng, [0, 0, 1, 3])
  const pair = () => { for (;;) { const a = ri(rng, 1, all), b = ri(rng, 1, all); if ((a & b) && (a & ~b) && (b & ~a)) return [a, b] } }
  const rows = [pair(), pair(), pair()].map(([a, b]) => [a, b, GRID_RULES[rule](a, b) & all])
  const [a, b, answer] = rows[2]
  const wrongs = GRID_RULES.map(f => f(a, b) & all).concat(GRID_RULES[3](b, a) & all)
  for (let i = 0; i < 12; i++) wrongs.push(answer ^ (1 << ri(rng, 0, bits - 1)))
  const why = 'הכלל: ' + ['משבצת שחורה בלוח השלישי רק אם היא שחורה בדיוק באחד משני הלוחות. משבצת ששחורה בשניהם נמחקת.', 'משבצת שחורה בלוח השלישי רק אם היא שחורה בשני הלוחות.', 'משבצת שחורה בלוח השלישי אם היא שחורה לפחות באחד משני הלוחות.', 'לוקחים את הלוח הראשון ומוחקים ממנו כל משבצת ששחורה גם בלוח השני.'][rule]
  return { kind: 'grid', why, prompt: 'בכל שורה, הלוח השלישי נוצר מהשניים שלפניו לפי אותו כלל. איזה לוח חסר?', data: { side: Math.sqrt(bits), rows: [rows[0], rows[1], [a, b]] }, ...withOptions(rng, answer, shuffle(rng, wrongs.slice(0, 5)).concat(wrongs.slice(5))) }
}

// ── 4. Mental rotation: which option is the original turned (not flipped like in a mirror)? ──
export const rotate = (g, side) => g.map((_, i) => { const r = Math.floor(i / side), c = i % side; return g[(side - 1 - c) * side + r] })
export const mirror = (g, side) => g.map((_, i) => { const r = Math.floor(i / side), c = i % side; return g[r * side + (side - 1 - c)] })
const turns = (g, side) => { const out = [g]; for (let i = 0; i < 3; i++) out.push(rotate(out[out.length - 1], side)); return out }
function rotationQ(rng, level) {
  const side = level <= 2 ? 3 : level <= 4 ? 4 : 5, fill = Math.round(side * side * 0.45)
  for (;;) {
    const g = shuffle(rng, Array.from({ length: side * side }, (_, i) => (i < fill ? 1 : 0)))
    const mine = turns(g, side), keys = new Set(mine.map(key))
    const flipped = turns(mirror(g, side), side)
    if (keys.size < 4 || flipped.some(f => keys.has(key(f)))) continue
    const turn = ri(rng, 1, 3), answer = mine[turn], wrongs = shuffle(rng, flipped).slice(0, 3)
    const why = `התשובה היא הצורה המקורית אחרי ${['רבע סיבוב', 'חצי סיבוב', 'שלושה רבעי סיבוב'][turn - 1]} עם כיוון השעון. שאר האפשרויות הן תמונות ראי של הצורה, או צורות שמשבצת אחת זזה בהן.`
    for (let i = 0; i < 30 && wrongs.length < 9; i++) {
      const m = [...g], on = pick(rng, m.map((v, k) => (v ? k : -1)).filter(k => k >= 0)), off = pick(rng, m.map((v, k) => (v ? -1 : k)).filter(k => k >= 0))
      m[on] = 0; m[off] = 1
      if (!turns(m, side).some(x => keys.has(key(x)))) wrongs.push(pick(rng, turns(m, side)))
    }
    return { kind: 'rotation', prompt: 'איזו צורה היא הצורה המקורית אחרי סיבוב? (מסובבים בלבד, לא הופכים כמו במראה)', data: { side, grid: g }, why, ...withOptions(rng, answer, wrongs) }
  }
}

// ── 5. Ordering logic ──
function orderQ(rng, level) {
  const n = Math.min(7, 3 + level), names = shuffle(rng, [...LETTERS.slice(0, n)])
  const facts = shuffle(rng, names.slice(0, -1).map((x, i) => (rng() < 0.5 ? `קופסה ${x} כבדה מקופסה ${names[i + 1]}` : `קופסה ${names[i + 1]} קלה מקופסה ${x}`)))
  const place = ri(rng, 2, n - 1)
  const options = [...names].sort()
  return { kind: 'order', prompt: `מסדרים את הקופסאות מהכבדה ביותר לקלה ביותר. איזו קופסה נמצאת במקום ${place}?`, data: { facts }, why: `מחברים את המשפטים לשרשרת אחת. הסדר מהכבדה לקלה: ${names.join(', ')}.`, options, answer: options.indexOf(names[place - 1]) }
}

// ── 6. Hidden operator and 7. hidden function ──
export const OPERATORS = [(a, b) => a * b + 1, (a, b) => 2 * a + b, (a, b) => a * b - 1, (a, b) => a * b + a, (a, b) => a * b + b, (a, b) => 2 * a + 3 * b, (a, b) => a * a + b, (a, b) => a + b * b, (a, b) => (a + b) * a, (a, b) => (a + b) * b, (a, b) => a * b - a, (a, b) => a * b + a + b, (a, b) => a * a + b * b, (a, b) => a * a - b * b, (a, b) => 2 * a * b - b, (a, b) => a * a * b, (a, b) => (a + b) * (a + b) - a, (a, b) => a * a + a * b + b]
export const OPERATOR_RULES = ['א × ב + 1', '2 × א + ב', 'א × ב − 1', 'א × ב + א', 'א × ב + ב', '2 × א + 3 × ב', 'א × א + ב', 'א + ב × ב', '(א + ב) × א', '(א + ב) × ב', 'א × ב − א', 'א × ב + א + ב', 'א × א + ב × ב', 'א × א − ב × ב', '2 × א × ב − ב', 'א × א × ב', '(א + ב) × (א + ב) − א', 'א × א + א × ב + ב']
export const FUNCTION_RULES = ['2 × נ + 1', 'נ + 7', '4 × נ', '3 × נ + 2', '5 × נ − 3', 'נ × נ + 1', 'נ × נ − 1', 'נ × נ − נ', 'נ × נ + נ', 'נ × נ + 2 × נ', '2 × נ × נ + 1', '2 × נ × נ − נ', '(נ + 1) × (נ + 2)', 'נ × (נ + 1) ÷ 2', 'נ × נ × נ + 1', 'נ × נ × נ − נ', 'נ × נ × נ − נ × נ', 'נ × נ × נ + נ × נ']
export const FUNCTIONS = [n => 2 * n + 1, n => n + 7, n => 4 * n, n => 3 * n + 2, n => 5 * n - 3, n => n * n + 1, n => n * n - 1, n => n * n - n, n => n * n + n, n => n * n + 2 * n, n => 2 * n * n + 1, n => 2 * n * n - n, n => (n + 1) * (n + 2), n => n * (n + 1) / 2, n => n * n * n + 1, n => n * n * n - n, n => n * n * n - n * n, n => n * n * n + n * n]
function hiddenQ(rng, level, list, binary) {
  const rules = binary ? OPERATOR_RULES : FUNCTION_RULES
  const from = Math.floor((level - 1) * (list.length - 5) / 4)
  for (;;) {
    const f = list[ri(rng, from, Math.min(list.length - 1, from + 4))]
    const args = () => (binary ? [ri(rng, 2, 9), ri(rng, 2, 9)] : [ri(rng, 2, 12)])
    const examples = [args(), args(), args()], ask = args()
    if (new Set([...examples, ask].map(key)).size < 4) continue
    const fits = list.filter(g => examples.every(e => g(...e) === f(...e)))
    if (fits.some(g => g(...ask) !== f(...ask))) continue
    const answer = f(...ask), wrongs = shuffle(rng, list.map(g => g(...ask)).filter(v => v > 0)).slice(0, 4)
    const show = a => (binary ? `${a[0]} ◆ ${a[1]}` : `${a[0]}`)
    return {
      kind: binary ? 'operator' : 'function',
      prompt: binary ? 'הסימן ◆ מסתיר חישוב סודי בין שני המספרים (למשל: הראשון כפול השני ועוד הראשון). גלו את החישוב משלוש הדוגמאות, וחשבו את השורה האחרונה.' : 'מכונה סודית מקבלת מספר ומוציאה מספר אחר, תמיד לפי אותו חישוב. גלו את החישוב משלוש הדוגמאות. מה יוצא בשורה האחרונה?',
      why: binary ? `החישוב הסודי (א הוא המספר הראשון, ב השני): ${rules[list.indexOf(f)]}. לכן ${show(ask)} = ${answer}.` : `החישוב הסודי (נ הוא המספר שנכנס): ${rules[list.indexOf(f)]}. לכן ${ask[0]} הופך ל־${answer}.`,
      data: { examples: examples.map(e => [show(e), f(...e)]), ask: show(ask), arrow: !binary }, ...withOptions(rng, answer, wrongs),
    }
  }
}

// ── 8. Letter series ──
function lettersQ(rng, level) {
  for (;;) {
    let i = ri(rng, 0, 6), j = ri(rng, 12, 21), step = ri(rng, 1, 2)
    const why = level === 1 ? `בכל צעד מתקדמים ${step + 1} אותיות קדימה.` : level <= 2 ? `הקפיצה גדלה באות אחת בכל צעד: קודם ${step === 1 ? "אות אחת" : "שתי אותיות"} קדימה, אחר כך ${step + 1}, ${step + 2} וכן הלאה.` : level <= 4 ? 'שתי סדרות משולבות: במקומות האי־זוגיים מתקדמים 3 אותיות בכל פעם, ובמקומות הזוגיים חוזרים 2 אותיות אחורה. האות החסרה שייכת לסדרה הראשונה.' : 'לסירוגין: 5 אותיות קדימה, ואז 2 אותיות אחורה.'
    const idx = []
    for (let n = 0; n < 7; n++) {
      if (level === 1) { idx.push(i); i += step + 1 }
      else if (level <= 2) { idx.push(i); i += step; step += 1 }
      else if (level <= 4) { if (n % 2 === 0) { idx.push(i); i += 3 } else { idx.push(j); j -= 2 } }
      else { idx.push(i); i += n % 2 === 0 ? 5 : -2 }
    }
    if (idx.some(x => x < 0 || x > 21) || new Set(idx).size < 7) continue
    const answer = LETTERS[idx[6]], near = shuffle(rng, [-3, -2, -1, 1, 2, 3].map(d => LETTERS[idx[6] + d]).filter(Boolean))
    return { kind: 'letters', prompt: 'מה האות הבאה בסדרה? (לפי סדר האלף־בית, בלי אותיות סופיות)', data: { terms: idx.slice(0, 6).map(x => LETTERS[x]) }, why, ...withOptions(rng, answer, near) }
  }
}

// ── 9. Number grid: in every row the third number is made from the first two ──
export const GRID_NUM = [[(a, b) => a + b, 'א + ב'], [(a, b) => a * b, 'א × ב'], [(a, b) => 2 * (a + b), '(א + ב) × 2'], [(a, b) => a * b - (a + b), 'א × ב − (א + ב)'], [(a, b) => a * a - b, 'א × א − ב'], [(a, b) => a * b + a, 'א × ב + א'], [(a, b) => a * a + b * b, 'א × א + ב × ב']]
function numgridQ(rng, level) {
  const pool = level <= 2 ? [0, 1, 2] : [3, 4, 5, 6]
  for (;;) {
    const [f, text] = GRID_NUM[pick(rng, pool)]
    const rows = [0, 1, 2].map(() => [ri(rng, 2, 9), ri(rng, 2, 9)])
    if (new Set(rows.map(key)).size < 3) continue
    const [a, b] = rows[2], answer = f(a, b)
    const fits = GRID_NUM.filter(([g]) => rows.slice(0, 2).every(r => g(...r) === f(...r)))
    if (answer <= 0 || rows.some(r => f(...r) <= 0) || fits.some(([g]) => g(a, b) !== answer)) continue
    return {
      kind: 'numgrid', prompt: 'בכל שורה, המספר השלישי מחושב משני המספרים שלפניו, תמיד באותו חישוב. מה המספר החסר?',
      data: { rows: rows.map((r, i) => (i < 2 ? [...r, f(...r)] : r)) }, why: `בכל שורה (א הוא המספר הראשון, ב השני): ${text}. לכן ${a} ו־${b} נותנים ${answer}.`,
      ...withOptions(rng, answer, shuffle(rng, GRID_NUM.map(([g]) => g(a, b)).filter(v => v > 0))),
    }
  }
}

// ── 10. Shapes that stand for numbers ──
function scalesQ(rng, level) {
  const [A, B, C] = shuffle(rng, [2, 3, 4, 5, 6, 7, 8, 9, 11, 12]).slice(0, 3)
  let lines, ask, answer, why
  if (level <= 2) { lines = [`▲ + ▲ = ${2 * A}`, `▲ + ● = ${A + B}`]; ask = '●'; answer = B; why = `שני משולשים שווים ${2 * A}, לכן ▲ = ${A}. מכאן ● = ${A + B} − ${A} = ${B}.` }
  else if (level <= 4) { lines = [`▲ + ● = ${A + B}`, `▲ + ▲ + ● = ${2 * A + B}`, `● + ■ = ${B + C}`]; ask = '■'; answer = C; why = `ההבדל בין שתי השורות הראשונות הוא משולש אחד, לכן ▲ = ${A}. מכאן ● = ${B}, ו־■ = ${B + C} − ${B} = ${C}.` }
  else { lines = [`▲ + ● = ${A + B}`, `● + ■ = ${B + C}`, `▲ + ■ = ${A + C}`]; ask = '▲ + ● + ■'; answer = A + B + C; why = `מחברים את שלוש השורות: כל צורה מופיעה פעמיים, והסכום הוא ${2 * (A + B + C)}. חצי מזה: ${A + B + C}.` }
  return { kind: 'scales', prompt: 'כל צורה שווה מספר קבוע. מה שווה השורה האחרונה?', data: { lines, ask }, why, ...withOptions(rng, answer, shuffle(rng, [A, B, C, A + B, B + C, A + C, answer + 1, answer - 1, answer + 2])) }
}

// ── 11. Picture series: black squares travel along the board, each at its own pace ──
function shapeseqQ(rng, level) {
  const side = level <= 2 ? 3 : 4, n = side * side, dots = level === 1 ? 1 : level <= 3 ? 2 : 3
  for (;;) {
    const start = shuffle(rng, Array.from({ length: n }, (_, i) => i)).slice(0, dots)
    const steps = start.map((_, d) => (d % 2 ? -1 : 1) * ri(rng, 1, level <= 2 ? 2 : 3))
    if (new Set(steps).size < dots) continue
    const frame = k => { const g = Array(n).fill(0); start.forEach((p, d) => { g[(((p + k * steps[d]) % n) + n) % n] = 1 }); return g }
    const frames = [0, 1, 2, 3, 4].map(frame)
    if (frames.some(f => f.reduce((x, y) => x + y, 0) < dots)) continue
    const answer = frames.pop(), wrongs = [frames[3]]
    for (let i = 0; i < 14; i++) {
      const m = [...answer], on = pick(rng, m.map((v, k) => (v ? k : -1)).filter(k => k >= 0)), off = pick(rng, m.map((v, k) => (v ? -1 : k)).filter(k => k >= 0))
      m[on] = 0; m[off] = 1; wrongs.push(m)
    }
    const pace = x => `${Math.abs(x) === 1 ? 'משבצת אחת' : Math.abs(x) + ' משבצות'} ${x > 0 ? 'קדימה' : 'אחורה'}`
    const why = 'סופרים את המשבצות בסדר קריאה: משמאל לימין, שורה אחרי שורה, ובסוף הלוח חוזרים להתחלה. ' + (dots === 1 ? `המשבצת השחורה זזה ${pace(steps[0])} בכל צעד.` : `כל משבצת שחורה זזה בקצב משלה: ${steps.map(pace).join(', ')}.`)
    return { kind: 'shapeseq', prompt: 'הלוחות מסודרים בסדרה, משמאל לימין. איזה לוח בא אחריהם?', data: { side, frames }, why, ...withOptions(rng, answer, [wrongs[0], ...shuffle(rng, wrongs.slice(1))]) }
  }
}

// ── 12. Word analogies and 13. odd one out (hand-written, src/data/iqWords.js) ──
const nearest = (list, level) => { const levels = [...new Set(list.map(x => x[0]))]; const best = levels.reduce((a, b) => (Math.abs(b - level) < Math.abs(a - level) ? b : a)); return list.filter(x => x[0] === best) }
function analogyQ(rng, level) {
  const [, a, b, c, answer, wrong, why] = pick(rng, nearest(ANALOGIES, level))
  return { kind: 'analogy', prompt: 'איזו מילה משלימה את היחס?', data: { a, b, c }, why, ...withOptions(rng, answer, wrong.split('|')) }
}
function oddQ(rng, level) {
  const [, words, odd, why] = pick(rng, nearest(ODD_ONES, level))
  const list = words.split('|'), options = shuffle(rng, list)
  return { kind: 'oddone', prompt: 'איזו מילה יוצאת דופן?', data: {}, why, options, answer: options.indexOf(list[odd]) }
}

const MAKERS = {
  series: seriesQ, matrix: matrixQ, grid: gridQ, rotation: rotationQ, order: orderQ, letters: lettersQ,
  numgrid: numgridQ, scales: scalesQ, shapeseq: shapeseqQ, analogy: analogyQ, oddone: oddQ,
  operator: (rng, level) => hiddenQ(rng, level, OPERATORS, true), function: (rng, level) => hiddenQ(rng, level, FUNCTIONS, false),
}
export const KIND_NAMES = { series: 'סדרות מספרים', matrix: 'מטריצות צורות', grid: 'לוגיקה של לוחות', rotation: 'סיבוב בדמיון', order: 'הסקה וסדר', operator: 'פעולה סודית', function: 'מכונת מספרים', letters: 'סדרות אותיות', numgrid: 'טבלת מספרים', scales: 'צורות ומספרים', shapeseq: 'סדרת לוחות', analogy: 'יחסי מילים', oddone: 'יוצא דופן' }
// Four abilities for the profile shown with the result.
export const KIND_DOMAIN = { series: 'numbers', operator: 'numbers', function: 'numbers', numgrid: 'numbers', scales: 'numbers', matrix: 'visual', rotation: 'visual', shapeseq: 'visual', grid: 'logic', order: 'logic', letters: 'logic', analogy: 'words', oddone: 'words' }
export const DOMAIN_NAMES = { numbers: 'חשיבה כמותית', visual: 'תפיסה חזותית', logic: 'היגיון וסדר', words: 'חשיבה מילולית' }
// 25 questions, the same count as Thinkabara's test (owner 16.12.2026; it was 30 before).
const PLAN = { series: [1, 3, 5], matrix: [1, 3, 5], grid: [2, 5], rotation: [1, 4], order: [1], operator: [3, 5], function: [1], letters: [1], numgrid: [2, 4], scales: [1, 3], shapeseq: [2, 4], analogy: [1, 4], oddone: [1, 3] }

export function buildTest(seed) {
  const rng = seeded(`iq|${seed}`)
  const slots = shuffle(rng, Object.entries(PLAN).flatMap(([kind, levels]) => levels.map(level => ({ kind, level })))).sort((a, b) => a.level - b.level)
  for (let i = 1; i < slots.length; i++) {
    if (slots[i].kind !== slots[i - 1].kind) continue
    const j = slots.findIndex((x, k) => k > i && x.level === slots[i].level && x.kind !== slots[i].kind && x.kind !== slots[i + 1]?.kind)
    if (j > 0) [slots[i], slots[j]] = [slots[j], slots[i]]
  }
  return slots.map(s => ({ ...MAKERS[s.kind](rng, s.level), level: s.level }))
}

// Adaptive test (owner 16.12.2026: "like Thinkabara"). The order of question TYPES is fixed per seed (the same mix
// as PLAN, 25 questions); the LEVEL of each question follows the running ability estimate, so a strong test-taker
// quickly gets hard questions and a weaker one is not buried. Scoring is an item-response model (3-parameter
// logistic, like Thinkabara's score.js): each level has a difficulty on the IQ scale and a guessing floor of
// 1 ÷ options. Difficulties are set by design, not by a norming study, so the score is an estimate.
export const N_QUESTIONS = 25
const bOf = level => 46 + 19 * level // level 1 → 65 … level 5 → 141
const SLOPE = 0.09
const pCorrect = (theta, level, n) => { const c = 1 / n; return c + (1 - c) / (1 + Math.exp(-SLOPE * (theta - bOf(level)))) }
export function estimate(responses, mu = 100, sd = 18) {
  let sw = 0, sx = 0, sxx = 0
  for (let th = 20; th <= 200; th += 0.5) {
    let lw = -((th - mu) ** 2) / (2 * sd * sd)
    for (const x of responses) { const p = pCorrect(th, x.level, x.n); lw += Math.log(x.ok ? p : 1 - p) }
    const w = Math.exp(lw); sw += w; sx += w * th; sxx += w * th * th
  }
  const theta = sx / sw
  return { theta, se: Math.sqrt(Math.max(0, sxx / sw - theta * theta)) }
}
export const levelFor = theta => Math.max(1, Math.min(5, Math.round((theta - 46) / 19)))
const responsesOf = (questions, answers) => questions.map((q, i) => ({ level: q.level, n: q.options.length, ok: answers[i] === q.answer }))

// The 25 question types for a seed: PLAN's mix, shuffled, never the same type twice in a row.
export function kindOrder(seed) {
  const rng = seeded(`iqkinds|${seed}`)
  const kinds = shuffle(rng, Object.entries(PLAN).flatMap(([kind, levels]) => levels.map(() => kind)))
  for (let i = 1; i < kinds.length; i++) {
    if (kinds[i] !== kinds[i - 1]) continue
    const j = kinds.findIndex((x, k) => k > i && x !== kinds[i] && x !== kinds[i - 1] && x !== kinds[i + 1])
    if (j > 0) [kinds[i], kinds[j]] = [kinds[j], kinds[i]]
  }
  return kinds
}
// Question k, given the questions already asked and the answers to them. Deterministic: the same seed and the same
// answers always give the same paper (the paid-score page and a friend's challenge rebuild it this way).
export function nextQuestion(seed, k, asked = [], answers = []) {
  const kind = kindOrder(seed)[k]
  const theta = k ? estimate(responsesOf(asked, answers)).theta : 95
  // A gentle start (30.12.2026): after three right answers question 4 was already at the top level. Papers whose seed begins with "l"
  // (newSeed below; older seeds never do) climb slowly for five questions; older papers stay exactly as they were, because a paid
  // result rebuilds its paper from the seed.
  const free = levelFor(theta) + (k % 4 === 3 ? 1 : 0), gentle = String(seed)[0] === 'l' && k < 5
  const level = k === 0 ? 2 : Math.max(1, Math.min(5, gentle ? Math.min([2, 2, 3, 3, 4][k], free) : free))
  return { ...MAKERS[kind](seeded(`iq|${seed}|${k}`), level), level }
}
export function replayTest(seed, answers) {
  const qs = []
  for (let k = 0; k < N_QUESTIONS; k++) qs.push(nextQuestion(seed, k, qs, answers))
  return qs
}

// Score 60–160 from the ability estimate; `points` (0–100) is what the leaderboard stores (score = 60 + points).
export function scoreTest(questions, answers) {
  let correct = 0
  const kinds = {}, domains = {}
  questions.forEach((q, i) => {
    const ok = answers[i] === q.answer
    if (ok) correct++
    const k = kinds[q.kind] || (kinds[q.kind] = { right: 0, total: 0 }); k.total++; if (ok) k.right++
    const d = domains[KIND_DOMAIN[q.kind]] || (domains[KIND_DOMAIN[q.kind]] = { got: 0, all: 0 }); d.all += q.level + 1; if (ok) d.got += q.level + 1
  })
  const { theta, se } = estimate(responsesOf(questions, answers))
  const iq = Math.max(60, Math.min(160, Math.round(theta)))
  return { correct, total: questions.length, points: iq - 60, iq, se: Math.round(se), kinds, domains }
}
export const iqTitle = iq => (iq >= 150 ? 'אגדה' : iq >= 135 ? 'גאון' : iq >= 120 ? 'מבריק' : iq >= 105 ? 'חד כתער' : iq >= 90 ? 'בדרך הנכונה' : 'מתחמם')

// Leaderboard nicknames are drawn, never typed (a children's site: no names, no free text). The same two
// lists live in the database function iq_nick; keep them in the same order.
export const NICK_ANIMALS = ['ינשוף', 'שועל', 'דולפין', 'נמר', 'אריה', 'דוב', 'זאב', 'צבי', 'נשר', 'עורב', 'תמנון', 'קיפוד', 'סנאי', 'לוויתן', 'פיל', 'קוף', 'תוכי', 'צב', 'ברדלס', 'פנדה', 'קואלה', 'בז', 'חתול', 'גמל']
export const NICK_TRAITS = ['חכם', 'נועז', 'זריז', 'שקט', 'חד', 'מהיר', 'אמיץ', 'ערמומי', 'סקרן', 'נבון', 'שנון', 'רגוע', 'עקשן', 'זוהר', 'נחוש', 'קליל', 'מסתורי', 'ממוקד', 'חרוץ', 'מבריק', 'ערני', 'יצירתי', 'צנוע', 'שובב']
export const randomNick = (rand = Math.random) => ({ a: Math.floor(rand() * NICK_ANIMALS.length), b: Math.floor(rand() * NICK_TRAITS.length), n: 10 + Math.floor(rand() * 90) })
export const nickText = ({ a, b, n }) => `${NICK_ANIMALS[a]} ${NICK_TRAITS[b]} ${n}`
export const newSeed = (rand = Math.random) => 'l' + Array.from({ length: 9 }, () => 'abcdefghijkmnpqrstuvwxyz23456789'[Math.floor(rand() * 32)]).join('')
export const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
