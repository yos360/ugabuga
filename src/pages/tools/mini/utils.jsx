import { useState } from 'react'
import { BOX, BTN, ON, OFF, CopyButton, Choice, Output } from './text.jsx'

const FIELD = 'w-full wobbly-sm border-2 border-[var(--border)] bg-[var(--card)] p-2 text-xl'

/* ---------- ממיר בסיסים ---------- */
const BASES = [[2, 'בינארי (בסיס 2)', /^[01]+$/], [8, 'אוקטלי (בסיס 8)', /^[0-7]+$/], [10, 'עשרוני (בסיס 10)', /^\d+$/], [16, 'הקסדצימלי (בסיס 16)', /^[\da-f]+$/i]]
export function parseBase(text, base) {
  const t = text.trim().replace(/\s+/g, '')
  const re = BASES.find(b => b[0] === base)[2]
  if (!re.test(t)) return null
  return [...t.toLowerCase()].reduce((n, c) => n * BigInt(base) + BigInt(parseInt(c, 36)), 0n)
}

function BaseConverter() {
  const [from, setFrom] = useState(2)
  const [text, setText] = useState('101010')
  const n = parseBase(text, from)
  const steps = n !== null && from === 2 && text.trim().length <= 12 ? [...text.trim()].reverse().map((d, i) => d === '1' ? `${2 ** i}` : null).filter(Boolean).reverse() : null
  return (
    <div>
      <Choice label="מאיזה בסיס" value={String(from)} onChange={v => setFrom(+v)} options={BASES.map(([b, name]) => [String(b), name])} />
      <input aria-label="המספר להמרה" dir="ltr" value={text} onChange={e => setText(e.target.value)} className={`${FIELD} text-center font-mono`} />
      {text && n === null && <p className="mt-2 text-center text-[var(--muted-foreground)]">המספר הזה לא חוקי בבסיס {from}.</p>}
      {n !== null && (
        <div aria-live="polite" className="mt-4 grid gap-2">
          {BASES.map(([b, name]) => <div key={b} className="flex items-center justify-between gap-3 wobbly-sm border-2 border-[var(--border)] bg-[var(--card)] p-3"><span className="font-bold">{name}</span><code dir="ltr" className="text-xl break-all">{n.toString(b).toUpperCase()}</code><CopyButton text={n.toString(b).toUpperCase()} /></div>)}
          {steps && steps.length > 1 && <p className="text-center text-[var(--muted-foreground)]" dir="ltr">{steps.join(' + ')} = {n.toString()}</p>}
        </div>
      )}
    </div>
  )
}

/* ---------- ריבית דריבית ---------- */
export function savings({ start, monthly, rate, years }) {
  const rows = []
  let balance = start, deposited = start
  for (let y = 1; y <= years; y++) {
    for (let m = 0; m < 12; m++) { balance = balance * (1 + rate / 100 / 12) + monthly; deposited += monthly }
    rows.push({ y, balance, deposited })
  }
  return rows
}
const ils = n => `₪${Math.round(n).toLocaleString('he-IL')}`

function CompoundInterest() {
  const [v, setV] = useState({ start: 500, monthly: 50, rate: 4, years: 10 })
  const set = k => e => setV(s => ({ ...s, [k]: Math.max(0, +e.target.value || 0) }))
  const rows = savings({ ...v, years: Math.min(Math.floor(v.years), 60) })
  const last = rows[rows.length - 1] || { balance: v.start, deposited: v.start }
  const max = last.balance || 1
  const fields = [['start', 'סכום התחלתי (₪)'], ['monthly', 'הפקדה בכל חודש (₪)'], ['rate', 'ריבית שנתית (%)'], ['years', 'כמה שנים']]
  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        {fields.map(([k, label]) => <label key={k} className="font-bold">{label}<input type="number" min="0" step={k === 'rate' ? '0.1' : '1'} value={v[k]} onChange={set(k)} onBlur={k === 'years' ? () => setV(o => ({ ...o, years: Math.max(0, Math.floor(+o.years || 0)) })) : undefined} className={`${FIELD} mt-1`} /></label>)}
      </div>
      <div aria-live="polite" className="mt-5 wobbly-md border-[3px] border-[var(--border)] bg-[var(--card)] p-5 text-center">
        <p className="text-lg">אחרי {rows.length} שנים יהיו בקופה</p>
        <p className="font-display text-5xl my-2">{ils(last.balance)}</p>
        <p>מתוכם הפקדתם {ils(last.deposited)}, והריבית הוסיפה <strong>{ils(last.balance - last.deposited)}</strong>.</p>
      </div>
      <div className="mt-5 space-y-1" aria-label="הקופה שנה אחרי שנה">
        {rows.filter((r, i) => rows.length <= 12 || i % Math.ceil(rows.length / 12) === 0 || i === rows.length - 1).map(r => (
          <div key={r.y} className="flex items-center gap-2 text-sm">
            <span className="w-14 shrink-0">שנה {r.y}</span>
            <div className="relative h-6 flex-1 bg-[var(--muted,#eee)] rounded">
              <div className="absolute inset-y-0 right-0 rounded bg-[var(--accent)]" style={{ width: `${(r.balance / max) * 100}%` }} />
              <div className="absolute inset-y-0 right-0 rounded bg-[var(--border)]/40" style={{ width: `${(r.deposited / max) * 100}%` }} />
            </div>
            <span className="w-24 shrink-0 text-left" dir="ltr">{ils(r.balance)}</span>
          </div>
        ))}
        <p className="pt-2 text-xs text-[var(--muted-foreground)]">החלק הכהה הוא הכסף שהפקדתם, והחלק הצבעוני הוא מה שהריבית הוסיפה.</p>
      </div>
      <p className="mt-3 text-sm text-center text-[var(--muted-foreground)]">חישוב להמחשה: ריבית חודשית קבועה, בלי מסים ועמלות. זה לא ייעוץ פיננסי.</p>
    </div>
  )
}

/* ---------- כתב מעוצב ---------- */
const mapRange = (upperStart, lowerStart, digitStart, exceptions = {}) => ch => {
  if (exceptions[ch]) return exceptions[ch]
  const c = ch.codePointAt(0)
  if (c >= 65 && c <= 90 && upperStart) return String.fromCodePoint(upperStart + c - 65)
  if (c >= 97 && c <= 122 && lowerStart) return String.fromCodePoint(lowerStart + c - 97)
  if (c >= 48 && c <= 57 && digitStart) return String.fromCodePoint(digitStart + c - 48)
  return ch
}
const SMALL_CAPS = 'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ'
const STYLES = [
  ['מודגש', mapRange(0x1D400, 0x1D41A, 0x1D7CE)],
  ['נטוי', mapRange(0x1D434, 0x1D44E, 0, { h: 'ℎ' })],
  ['מודגש ונטוי', mapRange(0x1D468, 0x1D482)],
  ['כתב יד', mapRange(0x1D4D0, 0x1D4EA)],
  ['גותי', mapRange(0x1D56C, 0x1D586)],
  ['כפול', mapRange(0x1D538, 0x1D552, 0x1D7D8, { C: 'ℂ', H: 'ℍ', N: 'ℕ', P: 'ℙ', Q: 'ℚ', R: 'ℝ', Z: 'ℤ' })],
  ['מכונת כתיבה', mapRange(0x1D670, 0x1D68A, 0x1D7F6)],
  ['בעיגולים', mapRange(0x24B6, 0x24D0, 0, { 0: '⓪', ...Object.fromEntries([...'123456789'].map((d, i) => [d, String.fromCodePoint(0x2460 + i)])) })],
  ['אותיות קטנות־גדולות', ch => /[a-z]/i.test(ch) ? SMALL_CAPS[ch.toLowerCase().charCodeAt(0) - 97] : ch],
  ['קו חוצה', ch => /\s/.test(ch) ? ch : ch + '̶'],
  ['קו תחתון', ch => /\s/.test(ch) ? ch : ch + '̲'],
]
export const styleText = (fn, text) => Array.from(text, fn).join('')

function FancyText() {
  const [text, setText] = useState('Buga 2026')
  return (
    <div>
      <label className="block font-bold mb-1" htmlFor="ft-in">כתבו באנגלית או במספרים</label>
      <input id="ft-in" dir="ltr" value={text} onChange={e => setText(e.target.value)} className={FIELD} />
      <ul className="mt-4 space-y-2">
        {STYLES.map(([name, fn]) => { const out = styleText(fn, text); return (
          <li key={name} className="flex items-center justify-between gap-3 wobbly-sm border-2 border-[var(--border)] bg-[var(--card)] p-3">
            <span className="text-sm text-[var(--muted-foreground)] shrink-0 w-24">{name}</span>
            <span dir="ltr" className="text-2xl break-all flex-1 text-center">{out}</span>
            <CopyButton text={out} />
          </li>) })}
      </ul>
      <p className="mt-3 text-sm text-center text-[var(--muted-foreground)]">הכתב המעוצב עובד באותיות לטיניות ובמספרים. לאותיות עבריות אין סגנונות כאלה בתקן היוניקוד.</p>
    </div>
  )
}

/* ---------- טקסט דמה ---------- */
const LATIN = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.'.split(/(?<=\.)\s/)
const HEBREW = [
  'בוקר אחד יצא בוגה לטייל בשביל שמוביל אל הגבעה הירוקה.', 'הרוח נשבה בעדינות, והעננים שטו לאט מעל העצים.', 'בדרך פגש תוכי כחול שסיפר לו על מטמון ישן.',
  'השניים החליטו לחפש אותו יחד, צעד אחרי צעד.', 'הם עברו ליד נחל קטן ששמע אותם צוחקים.', 'ליד הסלע הגדול מצאו מפה מקופלת ומכוסה בחול.',
  'על המפה היה ציור של עוגה ענקית וחץ אדום.', 'החץ הצביע אל בית קטן בקצה השדה.', 'בבית חיכו להם חברים עם תה חם ועוגיות.',
  'כולם ישבו במעגל וסיפרו סיפורים עד הערב.', 'כשהשמש שקעה, הכוכבים הופיעו אחד אחרי השני.', 'בוגה חזר הביתה עייף ומאושר, עם לב מלא.',
]
export function dummyText(lang, paragraphs, sentencesEach = 4) {
  const pool = lang === 'he' ? HEBREW : LATIN
  return Array.from({ length: paragraphs }, (_, p) => Array.from({ length: sentencesEach }, (_, s) => pool[(p * sentencesEach + s) % pool.length]).join(' ')).join('\n\n')
}

function LoremIpsum() {
  const [lang, setLang] = useState('he')
  const [count, setCount] = useState(3)
  return (
    <div>
      <Choice label="שפה" value={lang} onChange={setLang} options={[['he', 'עברית'], ['la', 'לטינית (Lorem ipsum)']]} />
      <label className="flex items-center justify-center gap-2 my-3 font-bold">כמה פסקאות: <input type="range" min="1" max="10" value={count} onChange={e => setCount(+e.target.value)} /> {count}</label>
      <Output text={dummyText(lang, count)} dir={lang === 'he' ? 'rtl' : 'ltr'} />
    </div>
  )
}

/* ---------- JSON ---------- */
function JsonFormatter() {
  const [text, setText] = useState('{"name":"Buga","age":7,"friends":["parrot","cake"]}')
  const [indent, setIndent] = useState('2')
  let out = '', error = ''
  // Written back token by token from what was typed, so a long number, 1e400 or a repeated key is never changed (a parsed copy loses them).
  const keep = (src, pad) => { const tok = src.match(/"(?:[^"\\]|\\.)*"|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null|[{}\[\],:]/g) || []; let o = '', d = 0; const nl = () => pad === null ? '' : '\n' + pad.repeat(d); tok.forEach((t, i) => { if (t === '{' || t === '[') { o += t; if (tok[i + 1] !== '}' && tok[i + 1] !== ']') { d++; o += nl() } } else if (t === '}' || t === ']') { if (tok[i - 1] !== '{' && tok[i - 1] !== '[') { d--; o += nl() } o += t } else if (t === ',') o += t + nl(); else if (t === ':') o += pad === null ? ':' : ': '; else o += t }); return o }
  try { JSON.parse(text); out = keep(text, indent === 'min' ? null : ' '.repeat(+indent)) } catch (e) { error = e.message }
  return (
    <div>
      <label className="block font-bold mb-1" htmlFor="js-in">הדביקו JSON</label>
      <textarea id="js-in" dir="ltr" spellCheck="false" className={`${BOX} font-mono text-base`} value={text} onChange={e => setText(e.target.value)} />
      <Choice label="סידור" value={indent} onChange={setIndent} options={[['2', 'הזחה של 2'], ['4', 'הזחה של 4'], ['min', 'מכווץ לשורה אחת']]} />
      {error ? <p aria-live="polite" dir="ltr" className="wobbly-sm border-2 border-[var(--border)] bg-[var(--postit)] p-3 font-mono text-sm">❌ {error}</p> : <p aria-live="polite" className="text-center">✅ JSON תקין</p>}
      {!error && <Output text={out} dir="ltr" />}
    </div>
  )
}

export default {
  'binary-to-decimal': {
    Component: BaseConverter,
    h1: '🔟 ממיר בסיסים: בינארי, עשרוני והקסה',
    title: 'בינארי לעשרוני — ממיר בסיסים 2, 8, 10 ו־16 אונליין',
    description: 'ממירים מספר בינארי לעשרוני ולהפך, וגם לבסיס 8 ולהקסדצימלי, עם פירוק לחזקות של 2. מתאים לשיעורי מדעי המחשב ולבגרות במתמטיקה ובמחשבים.',
    lead: 'כאן כותבים מספר בבסיס 2, 8, 10 או 16 ומקבלים אותו מיד בכל שאר הבסיסים, עם פירוק לחזקות של 2.',
    guide: {
      title: 'איך ממירים בין בסיסים',
      intro: [
        'בבסיס 10, הבסיס הרגיל שלנו, כל ספרה שווה פי 10 מהספרה שמימינה: 345 = 3×100 + 4×10 + 5. בבסיס 2 (בינארי) כל ספרה שווה פי 2: המספר 1011 הוא 8 + 0 + 2 + 1 = 11. כך עובד כל בסיס — רק המכפיל משתנה.',
        'מחשבים עובדים בבינארי, אבל מספרים בינאריים ארוכים קשים לקריאה, ולכן מתכנתים משתמשים בבסיס 16 (הקסדצימלי). בו יש 16 ספרות: 0–9 ואחריהן A עד F (A = 10, F = 15). כל ספרה הקסדצימלית שווה בדיוק לארבע ספרות בינאריות, ולכן קל לעבור ביניהם.',
      ],
      steps: ['בוחרים מאיזה בסיס ממירים.', 'כותבים את המספר.', 'רואים אותו בכל הבסיסים ומעתיקים את מה שצריך.'],
      ideas: [['מספר הכיתה בבינארי', 'כל תלמיד ממיר את מספרו ביומן לבינארי ומכין שלט עם אפסים ואחדים.'], ['צבעים בהקסה', 'קוד צבע כמו FF0000 הוא שלושה מספרים בבסיס 16. ממירים FF לעשרוני ומגלים שזה 255.']],
      faq: [
        { q: 'איך ממירים בינארי לעשרוני?', a: 'כותבים מעל כל ספרה את החזקה של 2 שלה מימין לשמאל: 1, 2, 4, 8, 16… ומחברים את החזקות שמעליהן יש 1. למשל 1101 = 8 + 4 + 1 = 13.' },
        { q: 'איך ממירים עשרוני לבינארי?', a: 'מחלקים ב־2 שוב ושוב ורושמים את השארית (0 או 1) בכל פעם. קוראים את השאריות מהסוף להתחלה.' },
        { q: 'מה זה הקסדצימלי?', a: 'בסיס 16, עם הספרות 0–9 והאותיות A–F. משתמשים בו בקודי צבע, בכתובות זיכרון ובתכנות.' },
        { q: 'יש גבול לגודל המספר?', a: 'כמעט לא. הממיר עובד עם מספרים שלמים ארוכים מאוד, בלי עיגול.' },
      ],
      related: [['מתרגם בינארי', '/tools/binary-translator', 'מילים לאפסים ואחדים'], ['מספרים בינאריים — השיעור', '/learn/computers/binary-bits-and-bytes', 'ביט ובייט'], ['שבר לעשרוני', '/tools/fraction-to-decimal', 'עוד המרה']],
    },
  },
  'compound-interest-calculator': {
    Component: CompoundInterest,
    h1: '🐷 מחשבון ריבית דריבית לחיסכון',
    title: 'מחשבון ריבית דריבית — כמה יצטבר בחיסכון לילד',
    description: 'מחשבון ריבית דריבית פשוט: סכום התחלתי, הפקדה חודשית, ריבית ושנים — ורואים כמה יצטבר וכמה מזה הוסיפה הריבית. נועד ללימוד חינוך פיננסי בבית ובכיתה.',
    lead: 'כאן מכניסים סכום התחלתי, הפקדה חודשית, ריבית ומספר שנים, ורואים כמה כסף יצטבר בחיסכון וכמה מזה הוסיפה הריבית.',
    guide: {
      title: 'מה זה ריבית דריבית',
      intro: [
        'ריבית היא תשלום שמקבלים על כסף שמחזיקים בחיסכון. בריבית דריבית, הריבית שהתקבלה מצטרפת לקופה, ובחודש הבא מקבלים ריבית גם עליה. בהתחלה ההבדל קטן, אבל ככל שעובר זמן הקופה גדלה מהר יותר ויותר — לכן אומרים שהזמן הוא החבר הכי טוב של החוסך.',
        'המחשבון מראה את הקופה שנה אחרי שנה ומפריד בין מה שהפקדתם לבין מה שהריבית הוסיפה. זו דרך טובה להסביר לילדים למה כדאי להתחיל לחסוך מוקדם, גם בסכומים קטנים. החישוב פשוט ולהמחשה בלבד: הוא לא כולל מסים, עמלות או שינויים בריבית.',
      ],
      steps: ['כותבים כמה כסף יש היום בקופה.', 'כותבים כמה מוסיפים כל חודש.', 'בוחרים ריבית שנתית ומספר שנים.', 'רואים כמה יצטבר, ואיך הקופה גדלה בכל שנה.'],
      ideas: [['ניסוי חמש שנים', 'משווים: 50 ₪ בחודש במשך 10 שנים מול 100 ₪ בחודש במשך 5 שנים. ההפקדה זהה — מה יוצא יותר?'], ['דמי כיס', 'הילד מחליט כמה מדמי הכיס נכנס לקופה, ורואה מה יהיה לו בבר המצווה או בגיל 18.']],
      faq: [
        { q: 'מה ההבדל בין ריבית פשוטה לריבית דריבית?', a: 'בריבית פשוטה מקבלים ריבית רק על הסכום שהפקדתם. בריבית דריבית מקבלים ריבית גם על הריבית שכבר הצטברה, ולכן הקופה גדלה מהר יותר.' },
        { q: 'כמה יצטבר אם חוסכים 50 ₪ בחודש?', a: 'תלוי בריבית ובזמן. בריבית של 4% בשנה, 50 ₪ בחודש במשך 10 שנים מצטברים לכ־7,350 ₪, מתוכם כ־1,350 ₪ ריבית. נסו בעצמכם במחשבון.' },
        { q: 'איזו ריבית לבחור?', a: 'זה תלוי בסוג החיסכון ובתקופה. המחשבון נועד להמחשה — כדאי לבדוק את הריבית בפועל בבנק או בתוכנית החיסכון.' },
        { q: 'זה ייעוץ השקעות?', a: 'לא. זה כלי לימוד שמראה איך ריבית דריבית עובדת, בלי מסים ועמלות.' },
      ],
      related: [['דמי כיס', '/family/pocket-money', 'כמה ואיך'], ['קורס כסף לילדים', '/courses/money', 'חינוך פיננסי'], ['ריבית ואינפלציה', '/learn/what-is/bank-interest-inflation', 'הסבר לילדים']],
    },
  },
  'fancy-text-generator': {
    Component: FancyText,
    h1: '✨ כתב מעוצב להעתקה',
    title: 'כתב מעוצב להעתקה — אותיות מיוחדות באנגלית לביו ולשם',
    description: 'כותבים באנגלית ומקבלים אותו בכתב מודגש, נטוי, כתב יד, גותי, בעיגולים ועוד — להעתקה לביו באינסטגרם, לשם במשחק או לכותרת. בחינם, בלי התקנת גופנים.',
    lead: 'כאן כותבים באנגלית ומקבלים את הטקסט ב־11 סגנונות — מודגש, כתב יד, גותי, בעיגולים ועוד — להעתקה לכל מקום, בלי להתקין גופן.',
    guide: {
      title: 'איך כתב מעוצב עובד בלי גופן',
      intro: [
        'הכתב המעוצב הוא לא גופן אלא תווים אחרים: בתקן היוניקוד יש אלפבית שלם של אותיות מתמטיות מודגשות, נטויות, בכתב יד ועוד. הכלי מחליף כל אות בתו המקביל, ולכן אפשר להדביק את התוצאה בכל אפליקציה — והיא נשארת מעוצבת.',
        'יש לזה מחיר: קוראי מסך לעיוורים מתקשים לקרוא תווים כאלה, ומנועי חיפוש לא תמיד מזהים אותם כמילים. לכן כדאי להשתמש בכתב מעוצב רק למילה או שתיים לקישוט, ולא לטקסט חשוב. לאותיות עבריות אין סגנונות כאלה בתקן.',
      ],
      steps: ['כותבים מילה או שם באנגלית.', 'בוחרים סגנון מהרשימה.', 'לוחצים "העתקה" ומדביקים בביו, בשם או בהודעה.'],
      faq: [
        { q: 'איך כותבים באותיות מיוחדות באינסטגרם?', a: 'כותבים כאן את הטקסט באנגלית, מעתיקים את הסגנון שאוהבים ומדביקים בביו או בכיתוב.' },
        { q: 'למה אין כתב מעוצב בעברית?', a: 'בתקן היוניקוד יש סגנונות מיוחדים רק לאותיות לטיניות ולמספרים. בעברית אפשר להשתמש באימוג׳ים ובסימנים לקישוט.' },
        { q: 'למה חלק מהאותיות מופיעות כריבוע?', a: 'המכשיר או הגופן לא תומכים בתו הזה. בדרך כלל במכשירים חדשים הכול מוצג.' },
        { q: 'זה פוגע בנגישות?', a: 'כן, קוראי מסך מתקשים בתווים האלה. משתמשים בהם למילה או שתיים, לא לטקסט שלם.' },
      ],
      related: [['תו בלתי נראה', '/tools/invisible-character', 'רווח ריק להעתקה'], ['אימוג׳ים להעתקה', '/emoji', 'סמיילים לכל הודעה'], ['אותיות גדולות וקטנות', '/tools/case-converter', 'UPPER / lower']],
    },
  },
  'lorem-ipsum-generator': {
    Component: LoremIpsum,
    h1: '📄 טקסט דמה בעברית',
    title: 'טקסט דמה בעברית ו־Lorem Ipsum — מחולל פסקאות',
    description: 'מחולל טקסט דמה בעברית ובלטינית (Lorem ipsum) לעיצוב מצגות, אתרים, הזמנות ודפים: בוחרים כמה פסקאות ומעתיקים. הטקסט העברי קריא ומתאים לילדים.',
    lead: 'כאן מקבלים טקסט דמה בעברית או Lorem ipsum בלטינית, בכמה פסקאות שרוצים, כדי למלא עיצוב לפני שהטקסט האמיתי מוכן.',
    guide: {
      title: 'מה זה טקסט דמה ולמה משתמשים בו',
      intro: [
        'טקסט דמה הוא טקסט שממלא מקום בעיצוב — במצגת, באתר, בהזמנה או בעיתון כיתתי — עד שהטקסט האמיתי מוכן. כך רואים איך העמוד ייראה עם פסקאות באורך אמיתי. הטקסט הלטיני המפורסם, Lorem ipsum, משמש מדפיסים ומעצבים כבר מאות שנים, והוא מבוסס על קטע משובש מכתבי קיקרו.',
        'בעיצוב בעברית עדיף טקסט דמה בעברית: אורך המילים, הכיוון והמראה של האותיות שונים מלטינית, ולטינית לא תראה איך העמוד העברי ייראה באמת. הטקסט העברי כאן הוא סיפור קצר ותמים על בוגה, כך שגם ילדים יכולים להשתמש בו בבטחה.',
      ],
      steps: ['בוחרים עברית או לטינית.', 'בוחרים כמה פסקאות.', 'מעתיקים ומדביקים במצגת, במסמך או בתבנית.'],
      faq: [
        { q: 'מה זה Lorem ipsum?', a: 'טקסט דמה בלטינית משובשת שמבוסס על כתבים של קיקרו. מעצבים משתמשים בו כדי למלא מקום עד שיש טקסט אמיתי.' },
        { q: 'יש Lorem ipsum בעברית?', a: 'כן — כאן. בוחרים "עברית" ומקבלים פסקאות קריאות בעברית תקנית.' },
        { q: 'למה לא להשתמש בטקסט אמיתי?', a: 'אפשר, אבל טקסט דמה עוזר להתמקד בעיצוב בלי שהתוכן יסיח את הדעת, ובלי לחכות לכותבים.' },
        { q: 'מותר להשתמש בטקסט הזה?', a: 'כן, בחינם ובכל מקום. רק לא לשכוח להחליף אותו בטקסט האמיתי לפני שמפרסמים.' },
      ],
      related: [['ספירת מילים', '/tools/word-count', 'כמה מילים יש'], ['וורד אונליין', '/tools/document', 'מסמכים ותבניות'], ['חזרה על טקסט', '/tools/text-repeater', 'שכפול מילים']],
    },
  },
  'json-formatter': {
    Component: JsonFormatter,
    h1: '{} סידור ובדיקת JSON',
    title: 'סידור JSON אונליין — בדיקה, הזחה וכיווץ בחינם',
    description: 'מדביקים JSON ומקבלים אותו מסודר עם הזחה, או מכווץ לשורה אחת, עם בדיקת תקינות והודעת שגיאה מדויקת. הכול רץ בדפדפן, ושום דבר לא נשלח לשרת.',
    lead: 'כאן מדביקים JSON, בודקים אם הוא תקין, ומקבלים אותו מסודר עם הזחה או מכווץ לשורה אחת — הכול בדפדפן.',
    guide: {
      title: 'מה זה JSON',
      intro: [
        'JSON הוא פורמט לכתיבת נתונים שמחשבים ובני אדם יכולים לקרוא. הוא בנוי מאובייקטים בסוגריים מסולסלים {}, שבהם כל שם מופיע במירכאות כפולות ואחריו נקודתיים וערך, ומרשימות בסוגריים מרובעים []. כמעט כל אפליקציה ואתר מעבירים נתונים ב־JSON.',
        'כש־JSON מגיע בשורה אחת ארוכה קשה לקרוא אותו. הכלי מסדר אותו עם הזחה, כך שרואים את המבנה. אם יש שגיאה — פסיק מיותר בסוף רשימה, מירכאות בודדות במקום כפולות, או סוגר חסר — מופיעה הודעה שמסבירה מה נשבר. הטקסט לא נשלח לשום מקום.',
      ],
      steps: ['מדביקים את ה־JSON בתיבה.', 'רואים מיד אם הוא תקין.', 'בוחרים הזחה או כיווץ, ומעתיקים.'],
      faq: [
        { q: 'למה ה־JSON שלי לא תקין?', a: 'הטעויות הנפוצות: פסיק אחרי האיבר האחרון, מירכאות בודדות במקום כפולות, שם בלי מירכאות, או סוגר שחסר. הודעת השגיאה מראה איפה זה קרה.' },
        { q: 'מה ההבדל בין JSON לאובייקט ב־JavaScript?', a: 'ב־JSON כל שם חייב מירכאות כפולות, ואין פונקציות, הערות או פסיק בסוף. אובייקט ב־JavaScript גמיש יותר.' },
        { q: 'הנתונים שלי נשלחים לאתר?', a: 'לא. הבדיקה והסידור נעשים בדפדפן שלכם בלבד.' },
        { q: 'למה לכווץ JSON?', a: 'כדי שיתפוס פחות מקום ויעבור מהר יותר ברשת. לקריאה עדיף מסודר, לשליחה עדיף מכווץ.' },
      ],
      related: [['ממיר בסיסים', '/tools/binary-to-decimal', 'בינארי והקסה'], ['תכנות לילדים', '/learn/coding', 'מתחילים לתכנת']],
    },
  },
}
