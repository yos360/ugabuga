// חידת הצורות (בקשת בעל האתר, 23.12.2026): endless shape puzzles for /riddles/shapes and the daily card on the home page.
// generate(level, seed) always gives the same puzzle for the same pair, so a link can share it and the daily one is the same for everybody.
// Every line adds one new shape, so there is one solution only; tests/shape-puzzles.test.mjs solves hundreds by brute force.
// Tokens: c circle, h half a circle, s star, S two stars, d diamond, t triangle, + - x = and ?.
export const LEVELS = [
  { k: 'easy', name: 'קל', grade: 'כיתות א׳–ב׳' },
  { k: 'medium', name: 'בינוני', grade: 'כיתות ג׳–ד׳' },
  { k: 'tricky', name: 'עם טריק', grade: 'מכיתה ד׳' },
  { k: 'expert', name: 'לאלופים', grade: 'מכיתה ה׳ ולמבוגרים' },
]
export const levelOf = k => LEVELS.find(l => l.k === k) || LEVELS[1]
const NAME = { c: 'עיגול', s: 'כוכב', d: 'מעוין', t: 'משולש' }, MANY = { c: 'עיגולים', s: 'כוכבים', d: 'מעוינים', t: 'משולשים' }
export function rng(text) { // small seeded generator (xmur3 + mulberry32)
  let h = 1779033703 ^ text.length
  for (let i = 0; i < text.length; i++) { h = Math.imul(h ^ text.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19) }
  let a = h >>> 0
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}
const run = (a, op, b) => op === '+' ? a + b : op === '-' ? a - b : a * b
/** nums and ops with multiplying first; `ltr` = the common mistake of going from left to right. */
export function calc(nums, ops, ltr) {
  if (ltr) return ops.reduce((v, o, i) => run(v, o, nums[i + 1]), nums[0])
  const n = [nums[0]], o = []
  ops.forEach((op, i) => { if (op === 'x') n[n.length - 1] *= nums[i + 1]; else { o.push(op); n.push(nums[i + 1]) } })
  return o.reduce((v, op, i) => run(v, op, n[i + 1]), n[0])
}
const m = s => `<bdi dir="ltr">${s}</bdi>`, a = k => NAME[k], b = n => `<b>${n}</b>`, sign = { '+': '+', '-': '−', x: '×' }

function build(level, r) {
  const int = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1)), pick = l => l[Math.floor(r() * l.length)]
  const mix = l => { const x = [...l]; for (let i = x.length - 1; i > 0; i--) { const j = int(0, i);[x[i], x[j]] = [x[j], x[i]] } return x }
  const [p, q, z] = mix(['c', 's', 'd', 't']), max = { easy: 9, medium: 10, tricky: 10, expert: 12 }[level], v = {}
  for (const k of [p, q, z]) v[k] = int(level === 'easy' ? 1 : 2, max)
  if (new Set([v[p], v[q], v[z]]).size < 3) return null
  const lines = [], steps = []
  // Line 1: one kind of shape.
  if (level === 'expert' && r() < 0.6) { lines.push(`${p}x${p}=${v[p] ** 2}`); steps.push(`${a(p)} כפול עצמו הוא ${v[p] ** 2}, אז ${a(p)} שווה ${b(v[p])}.`) }
  else { const n = level === 'easy' ? 2 : pick([2, 3, 3]); lines.push(Array(n).fill(p).join('+') + '=' + n * v[p]); steps.push(`${n === 2 ? 'שני' : 'שלושה'} ${MANY[p]} הם ${n * v[p]}, אז ${a(p)} שווה ${b(v[p])}.`) }
  // Lines 2 and 3: a shape we know and a new one.
  const link = (known, k) => {
    const K = v[known], N = v[k], kinds = level === 'easy' ? ['+', '+', '+2', '-', 'r-'] : level === 'expert' ? ['x', 'x', '+2', '-', 'r-'] : level === 'medium' ? ['+', '+2', '+2', '-', 'r-'] : ['+2', '+2', '-', 'r-', 'x']
    const how = pick(kinds.filter(x => x !== '-' ? x !== 'r-' || N > K : K > N)), so = `אז ${a(k)} שווה ${b(N)}.`
    if (how === '+2') { lines.push(`${known}+${k}+${k}=${K + 2 * N}`); steps.push(`${K} ועוד שני ${MANY[k]} זה ${K + 2 * N}, ${so}`) }
    if (how === '+') { lines.push(r() < .5 ? `${known}+${k}=${K + N}` : `${k}+${known}=${K + N}`); steps.push(`${K} ועוד ${a(k)} זה ${K + N}, ${so}`) }
    if (how === '-') { lines.push(`${known}-${k}=${K - N}`); steps.push(`${K} פחות ${a(k)} זה ${K - N}, ${so}`) }
    if (how === 'r-') { lines.push(`${k}-${known}=${N - K}`); steps.push(`${a(k)} פחות ${K} זה ${N - K}, ${so}`) }
    if (how === 'x') { lines.push(`${known}x${k}=${K * N}`); steps.push(`${K} כפול ${a(k)} זה ${K * N}, ${so}`) }
  }
  link(p, q); link(pick([p, q]), z)
  // Last line.
  const [x, y, w] = mix([p, q, z])
  let left, ops
  if (level === 'easy') { left = [x, y, w]; ops = pick([['+', '+'], ['+', '-'], ['-', '+'], ['+', '+']]) }
  else if (level === 'expert') { left = pick([[x, y, w, x], [x, y, w, y]]); ops = pick([['+', 'x', '-'], ['+', 'x', '+'], ['x', '+', 'x'], ['x', '-', 'x']]) }
  else { left = [x, y, w]; ops = pick([['+', 'x'], ['+', 'x'], ['+', 'x'], ['-', 'x'], ['x', '-']]) }
  const plain = left.map(k => v[k]), nums = [...plain], trick = []
  if (level === 'tricky' || (level === 'expert' && r() < 0.7)) {
    const can = left.map((k, i) => [k, i]).filter(([k]) => k === 's' || (k === 'c' && v.c % 2 === 0))
    if (!can.length) return null
    const [k, i] = pick(can); left[i] = k === 's' ? 'S' : 'h'; nums[i] = k === 's' ? v.s * 2 : v.c / 2
    trick.push(k === 's' ? `בשורה האחרונה יש <b>שני כוכבים צמודים</b>: ${nums[i]}.` : `בשורה האחרונה יש רק <b>חצי עיגול</b>: ${nums[i]}.`)
  }
  let run1 = nums[0]; if (!ops.includes('x')) for (let i = 0; i < ops.length; i++) { run1 = run(run1, ops[i], nums[i + 1]); if (run1 < 0) return null }
  const answer = calc(nums, ops)
  if (answer < 0 || answer > (level === 'easy' ? 20 : 200)) return null
  lines.push(left.map((k, i) => k + (ops[i] || '')).join('') + '=?')
  steps.push(...trick)
  const all = nums.map((n, i) => n + (ops[i] ? ' ' + sign[ops[i]] + ' ' : '')).join('')
  if (ops.includes('x')) {
    const terms = [String(nums[0])], o = [], val = [nums[0]]
    ops.forEach((op, i) => { if (op === 'x') { terms[terms.length - 1] += ' × ' + nums[i + 1]; val[val.length - 1] *= nums[i + 1] } else { o.push(op); terms.push(String(nums[i + 1])); val.push(nums[i + 1]) } })
    steps.push(`קודם כופלים: ${terms.map((t, i) => t.includes('×') ? m(`${t} = ${val[i]}`) : '').filter(Boolean).join(' וגם ')}.`, `ואז: ${m(`${val.map((n, i) => n + (o[i] ? ' ' + sign[o[i]] + ' ' : '')).join('')} = ${b(answer)}`)}.`)
  } else steps.push(`עכשיו שמים את המספרים במקום: ${m(`${all} = ${b(answer)}`)}.`)
  // Common mistakes, so the reply helps without giving the answer.
  const wrong = {}, add = (n, t) => { if (n !== answer && !(n in wrong)) wrong[n] = t }, eye = trick.length ? (left.includes('h') ? 'אחת הצורות בשורה האחרונה לא שלמה.' : 'כמה כוכבים יש בשורה האחרונה? לספור שוב.') : ''
  if (eye) add(calc(plain, ops), `ממש קרוב! ${eye}`)
  add(calc(nums, ops, true), ops.includes('x') ? 'המספרים נכונים. ומה עושים קודם, חיבור או כפל?' : 'מתקדמים משמאל לימין.')
  if (eye) add(calc(plain, ops, true), `שני דברים לבדוק: ${eye} וגם, כפל בא לפני חיבור.`)
  for (const k of [p, q, z]) add(v[k], `זה המספר של ה${a(k)}. עכשיו פותרים את כל השורה האחרונה.`)
  const hint = lines[0].includes('x') ? `מתחילים בשורה הראשונה. איזה מספר כפול עצמו הוא ${v[p] ** 2}?` : `מתחילים בשורה הראשונה. ${lines[0].split('+').length === 2 ? 'שני' : 'שלושה'} מספרים שווים הם ${lines[0].split('=')[1]}.`
  return { lines, values: { [p]: v[p], [q]: v[q], [z]: v[z] }, answer, steps, wrong, hint, hint2: eye || (ops.includes('x') ? 'בשורה האחרונה כופלים לפני שמחברים או מחסרים.' : 'את השורה האחרונה פותרים משמאל לימין.') }
}
export function generate(level, seed) {
  const L = levelOf(level).k, r = rng(`buga:${L}:${seed}`)
  for (let i = 0; i < 500; i++) { const p = build(L, r); if (p) return { ...p, level: L, seed: String(seed) } }
  throw new Error('no puzzle')
}
/** The puzzle of the day, by the date in Israel (day = 'YYYY-MM-DD'). Sunday is easier, Saturday is the family challenge. */
export const dayKey = (t = Date.now()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(t))
export const daily = (day = dayKey()) => generate(['medium', 'medium', 'tricky', 'medium', 'tricky', 'tricky', 'expert'][new Date(day + 'T12:00:00Z').getUTCDay()], day)
export const newSeed = () => Math.random().toString(36).slice(2, 8)

export const tokens = line => line.match(/\d+|[cshSdt+\-x=?]/g)

const star = (cx, cy, R) => Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? R * 0.46 : R, a = i * Math.PI / 5; return `${(cx + r * Math.sin(a)).toFixed(1)},${(cy + 2 - r * Math.cos(a)).toFixed(1)}` }).join(' ')
const starSvg = (cx, cy, R) => `<polygon points="${star(cx, cy, R)}" fill="#e8a317" stroke="#a86f00" stroke-width="1.5" stroke-linejoin="round"/>`
const draw = {
  c: (x, y) => `<circle cx="${x}" cy="${y}" r="21" fill="#2b8fb3"/>`,
  h: (x, y) => `<path d="M${x + 10} ${y - 21}a21 21 0 0 0 0 42z" fill="#2b8fb3"/>`,
  s: (x, y) => starSvg(x, y, 25),
  S: (x, y) => starSvg(x - 9, y - 5, 21) + starSvg(x + 10, y + 7, 21),
  d: (x, y) => `<rect x="${x - 15.5}" y="${y - 15.5}" width="31" height="31" rx="3" fill="#c8506e" transform="rotate(45 ${x} ${y})"/>`,
  t: (x, y) => `<path d="M${x} ${y - 21}L${x + 23} ${y + 18}H${x - 23}z" fill="#4c9a5b" stroke="#4c9a5b" stroke-width="3" stroke-linejoin="round"/>`,
}
const SAY = { c: 'עיגול', h: 'חצי עיגול', s: 'כוכב', S: 'שני כוכבים', d: 'מעוין', t: 'משולש', '+': 'ועוד', '-': 'פחות', x: 'כפול', '=': 'שווה', '?': 'כמה' }
/** Puzzle as one SVG. The equals signs stand under each other. */
export function puzzleSvg(p) {
  const rows = p.lines.map(tokens), W = 58, G = 40, wide = Math.max(...rows.map(r => (r.length - 1) / 2)), eq = wide * W + (wide - 1) * G + G / 2 + 6
  const text = (x, y, t, q) => `<text x="${x}" y="${y + 12}" font-size="34" font-weight="700" text-anchor="middle" fill="${q ? '#c02f23' : '#2b2320'}">${t}</text>`
  let g = ''
  rows.forEach((r, j) => {
    const y = 36 + j * 62, left = r.slice(0, r.indexOf('=')), n = (left.length + 1) / 2
    left.forEach((k, i) => { const slot = wide - n + Math.floor(i / 2), x = slot * (W + G) + W / 2; g += i % 2 ? text(x + (W + G) / 2, y, { '+': '+', '-': '−', x: '×' }[k]) : draw[k](x, y) })
    g += text(eq, y, '=') + text(eq + 52, y, r[r.length - 1], r[r.length - 1] === '?')
  })
  const label = rows.map(r => r.map(k => SAY[k] || k).join(' ')).join('; ')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${eq + 86} ${p.lines.length * 62 + 10}" role="img" aria-label="${label}" font-family="Arial,Liberation Sans,sans-serif">${g}</svg>`
}
