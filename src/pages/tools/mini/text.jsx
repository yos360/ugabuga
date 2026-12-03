import { useMemo, useState } from 'react'

export const BOX = 'w-full min-h-[120px] wobbly-sm border-[3px] border-[var(--border)] bg-[var(--card)] p-3 text-lg leading-relaxed'
export const BTN = 'wobbly-md sketch-press min-h-[48px] border-[3px] border-[var(--border)] px-5 py-2 font-display font-bold cursor-pointer'
export const ON = 'bg-[var(--accent)] text-[var(--accent-foreground)]'
export const OFF = 'bg-[var(--card)]'

const graphemes = s => typeof Intl !== 'undefined' && Intl.Segmenter ? [...new Intl.Segmenter('he', { granularity: 'grapheme' }).segment(s)].map(x => x.segment) : Array.from(s)

export function CopyButton({ text }) {
  const [done, setDone] = useState(false)
  const copy = async () => { try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1500) } catch { /* clipboard blocked: the text stays selectable */ } }
  return <button type="button" onClick={copy} disabled={!text} className={`${BTN} ${OFF} disabled:opacity-50`}>{done ? '✓ הועתק' : '📋 העתקה'}</button>
}

export function Choice({ options, value, onChange, label }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2 justify-center my-3">
      {options.map(([id, name]) => <button key={id} type="button" role="radio" aria-checked={value === id} onClick={() => onChange(id)} className={`${BTN} ${value === id ? ON : OFF}`}>{name}</button>)}
    </div>
  )
}

export function Output({ text, dir }) {
  return (
    <div className="mt-4">
      <output aria-live="polite" dir={dir} className={`${BOX} block whitespace-pre-wrap break-words`}>{text || <span className="text-[var(--muted-foreground)]">התוצאה תופיע כאן</span>}</output>
      <div className="mt-3 text-center"><CopyButton text={text} /></div>
    </div>
  )
}

/* ---------- טקסט הפוך ---------- */
function Backwards() {
  const [text, setText] = useState('שלום, אני בוגה!')
  const [mode, setMode] = useState('letters')
  const out = text.split('\n').map(line =>
    mode === 'letters' ? graphemes(line).reverse().join('')
      : mode === 'words' ? line.split(/\s+/).reverse().join(' ')
        : line.split(/(\s+)/).map(w => graphemes(w).reverse().join('')).join('')).join('\n')
  return (
    <div>
      <label className="block font-bold mb-1" htmlFor="bw-in">הטקסט שלכם</label>
      <textarea id="bw-in" className={BOX} value={text} onChange={e => setText(e.target.value)} />
      <Choice label="סוג ההיפוך" value={mode} onChange={setMode} options={[['letters', 'כל האותיות מהסוף'], ['words', 'סדר המילים'], ['each', 'כל מילה בנפרד']]} />
      <Output text={out} />
    </div>
  )
}

/* ---------- ברייל ---------- */
const EN_BRAILLE = Object.fromEntries('abcdefghijklmnopqrstuvwxyz'.split('').map((c, i) => [c, '⠁⠃⠉⠙⠑⠋⠛⠓⠊⠚⠅⠇⠍⠝⠕⠏⠟⠗⠎⠞⠥⠧⠺⠭⠽⠵'[i]]))
const DIGITS = '⠚⠁⠃⠉⠙⠑⠋⠛⠓⠊' // 0–9 written after the number sign ⠼
const HE_BRAILLE = { א: '⠁', ב: '⠧', ג: '⠛', ד: '⠙', ה: '⠓', ו: '⠺', ז: '⠵', ח: '⠭', ט: '⠞', י: '⠚', כ: '⠡', ך: '⠡', ל: '⠇', מ: '⠍', ם: '⠍', נ: '⠝', ן: '⠝', ס: '⠎', ע: '⠫', פ: '⠋', ף: '⠋', צ: '⠮', ץ: '⠮', ק: '⠟', ר: '⠗', ש: '⠩', ת: '⠹' }
const HE_HARD = { ב: '⠃', כ: '⠅', פ: '⠏' } // בּ כּ פּ — used at the start of a word, where they usually take a dagesh
const PUNCT = { ',': '⠂', '.': '⠲', '?': '⠦', '!': '⠖', ';': '⠆', ':': '⠒', '-': '⠤', ' ': ' ', '\n': '\n' }

export function toBraille(text) {
  let out = '', inNumber = false, prev = ' '
  for (const ch of text.replace(/[֑-ׇ]/g, '')) {
    const low = ch.toLowerCase()
    if (/\d/.test(ch)) { out += (inNumber ? '' : '⠼') + DIGITS[+ch]; inNumber = true; prev = ch; continue }
    inNumber = false
    const wordStart = !/[א-ת]/.test(prev)
    out += (wordStart && HE_HARD[ch]) || HE_BRAILLE[ch] || (EN_BRAILLE[low] ? (ch !== low ? '⠠' : '') + EN_BRAILLE[low] : PUNCT[ch] ?? ch)
    prev = ch
  }
  return out
}

function Braille() {
  const [text, setText] = useState('בוגה אוהב לקרוא')
  return (
    <div>
      <label className="block font-bold mb-1" htmlFor="br-in">כתבו מילים בעברית, באנגלית או מספרים</label>
      <textarea id="br-in" className={BOX} value={text} onChange={e => setText(e.target.value)} />
      <div className="mt-4" dir="ltr">
        <output aria-live="polite" className={`${BOX} block whitespace-pre-wrap break-words text-4xl tracking-widest text-center`}>{toBraille(text)}</output>
      </div>
      <p className="mt-2 text-sm text-center text-[var(--muted-foreground)]">כתב ברייל עברי נקרא משמאל לימין, ולכן התוצאה מוצגת בכיוון הזה.</p>
      <div className="mt-3 text-center"><CopyButton text={toBraille(text)} /></div>
    </div>
  )
}

/* ---------- בינארי ---------- */
export const textToBinary = s => Array.from(new TextEncoder().encode(s), b => b.toString(2).padStart(8, '0')).join(' ')
export function binaryToText(s) {
  const bits = s.replace(/[^01]/g, '')
  if (!bits || bits.length % 8) return null
  try { return new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(bits.match(/.{8}/g).map(b => parseInt(b, 2)))) } catch { return null }
}

function Binary() {
  const [mode, setMode] = useState('toBin')
  const [text, setText] = useState('Hi')
  const [num, setNum] = useState('42')
  const out = mode === 'toBin' ? textToBinary(text) : mode === 'toText' ? (binaryToText(text) ?? '') : ''
  const n = /^\d+$/.test(num) ? BigInt(num) : null
  return (
    <div>
      <Choice label="כיוון התרגום" value={mode} onChange={setMode} options={[['toBin', 'טקסט ← בינארי'], ['toText', 'בינארי ← טקסט'], ['number', 'מספר ← בינארי']]} />
      {mode === 'number' ? (
        <div className="text-center">
          <label className="block font-bold mb-1" htmlFor="bn-num">מספר שלם (בסיס 10)</label>
          <input id="bn-num" inputMode="numeric" dir="ltr" className={`${BOX} min-h-0 text-center text-2xl`} value={num} onChange={e => setNum(e.target.value.replace(/\D/g, ''))} />
          <p aria-live="polite" dir="ltr" className="mt-4 font-display text-3xl break-all">{n === null ? '' : n.toString(2)}</p>
          {n !== null && n < 256n && <p className="mt-2 text-[var(--muted-foreground)]">{[...n.toString(2)].reverse().map((b, i) => b === '1' ? 2 ** i : 0).filter(Boolean).reverse().join(' + ') || '0'} = {num}</p>}
        </div>
      ) : (
        <>
          <label className="block font-bold mb-1" htmlFor="bn-in">{mode === 'toBin' ? 'טקסט לתרגום' : 'קוד בינארי (קבוצות של 8 ספרות)'}</label>
          <textarea id="bn-in" dir={mode === 'toBin' ? 'auto' : 'ltr'} className={BOX} value={text} onChange={e => setText(e.target.value)} />
          {mode === 'toText' && text && !out && <p className="mt-2 text-center text-[var(--destructive,#b91c1c)]">צריך רק אפסים ואחדים, בקבוצות של 8.</p>}
          <Output text={out} dir={mode === 'toBin' ? 'ltr' : 'auto'} />
        </>
      )}
    </div>
  )
}

/* ---------- סידור לפי א״ב ---------- */
export function sortWords(text, { desc = false, unique = true } = {}) {
  let items = text.split(/[\n,]+/).map(s => s.trim()).filter(Boolean)
  if (unique) items = [...new Set(items)]
  items.sort(new Intl.Collator('he', { sensitivity: 'base', numeric: true }).compare)
  return desc ? items.reverse() : items
}

function Alphabetical() {
  const [text, setText] = useState('תפוח\nבננה\nאגס\nענבים\nמלון')
  const [desc, setDesc] = useState(false)
  const [unique, setUnique] = useState(true)
  const [numbered, setNumbered] = useState(false)
  const out = sortWords(text, { desc, unique }).map((w, i) => numbered ? `${i + 1}. ${w}` : w).join('\n')
  return (
    <div>
      <label className="block font-bold mb-1" htmlFor="ab-in">מילה בכל שורה, או מופרדות בפסיקים</label>
      <textarea id="ab-in" className={BOX} value={text} onChange={e => setText(e.target.value)} />
      <div className="flex flex-wrap gap-4 justify-center my-3">
        <label className="flex items-center gap-2"><input type="checkbox" checked={desc} onChange={e => setDesc(e.target.checked)} /> מ־ת׳ עד א׳</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={unique} onChange={e => setUnique(e.target.checked)} /> בלי כפילויות</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={numbered} onChange={e => setNumbered(e.target.checked)} /> עם מספרים</label>
      </div>
      <Output text={out} />
    </div>
  )
}

/* ---------- ענן מילים ---------- */
const STOP = new Set('של את על עם זה זו גם כי לא כן אני אתה את הוא היא אנחנו הם הן יש אין מה מי אם או כל עוד רק אבל היה הייתה היו להיות שלי שלו שלה אל לו לה בו בה כמו מאוד יותר the a an and or of to in is it on for'.split(' '))
export function wordCounts(text, minLen = 2) {
  const counts = new Map()
  for (const raw of text.toLowerCase().split(/[^\p{L}\p{N}'״׳"-]+/u)) {
    const w = raw.replace(/^[-'"״׳]+|[-'"״׳]+$/g, '')
    if (w.length < minLen || STOP.has(w)) continue
    counts.set(w, (counts.get(w) || 0) + 1)
  }
  return [...counts].sort((a, b) => b[1] - a[1])
}
const COLORS = ['#e4572e', '#17bebb', '#ffc914', '#2e282a', '#76b041', '#7b5ea7', '#f08a4b', '#3a86ff']

function WordCloud() {
  const [text, setText] = useState('בוגה אוהב ספרים. ספרים על חיות, ספרים על חלל וספרים מצחיקים. בוגה אוהב לקרוא עם חברים, ובוגה אוהב חידות.')
  const [max, setMax] = useState(40)
  const words = useMemo(() => wordCounts(text).slice(0, max), [text, max])
  const top = words[0]?.[1] || 1
  // shuffle once per word list so the biggest words don't all sit at the start
  const shown = useMemo(() => words.map((w, i) => [...w, (i * 7919) % 97]).sort((a, b) => a[2] - b[2]), [words])
  return (
    <div>
      <label className="block font-bold mb-1" htmlFor="wc-in">הדביקו טקסט, סיפור או תשובות של הכיתה</label>
      <textarea id="wc-in" className={BOX} value={text} onChange={e => setText(e.target.value)} />
      <label className="flex items-center justify-center gap-2 my-3">כמה מילים בענן: <input type="range" min="10" max="80" value={max} onChange={e => setMax(+e.target.value)} /> {max}</label>
      <div aria-label="ענן מילים" className="wobbly-md border-[3px] border-[var(--border)] bg-white p-6 min-h-[240px] flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
        {shown.map(([w, c], i) => <span key={w} title={`${c} פעמים`} style={{ fontSize: `${1 + 2.6 * (c / top)}rem`, color: COLORS[i % COLORS.length], fontWeight: c / top > 0.5 ? 800 : 600, lineHeight: 1.1 }}>{w}</span>)}
        {!shown.length && <span className="text-[var(--muted-foreground)]">כתבו קצת טקסט כדי לראות ענן</span>}
      </div>
      {words.length > 0 && <p className="mt-3 text-center text-[var(--muted-foreground)]">המילים הנפוצות: {words.slice(0, 5).map(([w, c]) => `${w} (${c})`).join(' · ')}</p>}
      <div className="mt-3 text-center"><button type="button" onClick={() => window.print()} className={`${BTN} ${OFF}`}>🖨️ הדפסה</button></div>
    </div>
  )
}

const RELATED = [['ספירת מילים ותווים', '/tools/word-count', 'כמה מילים יש בטקסט'], ['קודים סודיים', '/tools/secret-codes', 'צפנים לילדים להדפסה'], ['מקלדת עם ניקוד', '/tools/nikud-keyboard', 'כותבים עברית מנוקדת']]

export default {
  'backwards-text-generator': {
    Component: Backwards,
    h1: '🔁 טקסט הפוך',
    title: 'טקסט הפוך — היפוך אותיות ומילים אונליין בחינם',
    description: 'כותבים משפט ומקבלים אותו הפוך: כל האותיות מהסוף להתחלה, סדר המילים הפוך או כל מילה הפוכה בנפרד. מתאים לחידות, לקודים סודיים ולמשחקים.',
    lead: 'כאן כותבים טקסט בעברית או באנגלית ומקבלים אותו הפוך — אותיות, מילים או כל מילה בנפרד — ומעתיקים בלחיצה.',
    guide: {
      title: 'איך הופכים טקסט ולמה זה כיף',
      intro: [
        'טקסט הפוך הוא אחד הצפנים הפשוטים ביותר: כותבים את המשפט מהסוף להתחלה, ומי שקורא צריך להפוך אותו בחזרה בראש. ילדים אוהבים לשלוח כך הודעות סודיות, ומורים משתמשים בזה בחידות, בחדרי בריחה ובתרגול קריאה — כי כדי לפענח צריך לקרוא לאט, אות אחרי אות.',
        'יש שלוש דרכים להפוך: "כל האותיות מהסוף" הופך את כל השורה (שלום → םולש), "סדר המילים" משאיר כל מילה תקינה ורק מחליף את הסדר שלה, ו"כל מילה בנפרד" הופך כל מילה במקומה. מילים שנקראות אותו דבר גם הפוך, כמו "אבא" או "ילד דלי", נקראות פלינדרום.',
      ],
      steps: ['כותבים או מדביקים טקסט בתיבה.', 'בוחרים את סוג ההיפוך.', 'לוחצים "העתקה" ושולחים לחבר, או מדביקים בדף חידה.'],
      ideasTitle: 'רעיונות למשחקים',
      ideas: [['הודעה סודית', 'שולחים לחבר משפט הפוך — הוא צריך לפענח ולענות גם הוא בטקסט הפוך.'], ['ציד פלינדרומים', 'מחפשים מילים שנקראות אותו דבר משני הכיוונים: אבא, אמא, ילד דלי. בודקים כאן אם צדקתם.'], ['תחנה בחדר בריחה', 'רמז הפוך על הלוח: מי שקורא נכון מגלה איפה מסתתר המפתח.']],
      faq: [
        { q: 'איך כותבים טקסט הפוך בעברית?', a: 'כותבים את המשפט בתיבה ובוחרים "כל האותיות מהסוף". האתר הופך את סדר האותיות, כולל רווחים וסימני פיסוק, ואפשר להעתיק את התוצאה.' },
        { q: 'מה ההבדל בין היפוך אותיות להיפוך מילים?', a: 'בהיפוך אותיות כל השורה נקראת מהסוף (שלום עולם → םלוע םולש). בהיפוך מילים כל מילה נשארת תקינה ורק הסדר מתהפך (עולם שלום).' },
        { q: 'מה זה פלינדרום?', a: 'מילה או משפט שנקראים אותו דבר משני הכיוונים, כמו "אבא" או "ילד דלי". אפשר להפוך כאן מילה ולבדוק אם היא פלינדרום.' },
        { q: 'הניקוד והאימוג׳ים נשמרים?', a: 'כן. האתר הופך אותיות שלמות, כך שניקוד נשאר צמוד לאות שלו ואימוג׳ים לא נשברים.' },
      ],
      related: RELATED,
    },
  },
  'braille-translator': {
    Component: Braille,
    h1: '⠃ מתרגם ברייל',
    title: 'מתרגם ברייל — כתב ברייל בעברית ובאנגלית אונליין',
    description: 'מתרגמים מילים בעברית, באנגלית ומספרים לכתב ברייל — הכתב של אנשים עיוורים. כלי חינמי לשיעור על לואי ברייל, על נגישות ועל חושים.',
    lead: 'כאן כותבים מילה בעברית או באנגלית ורואים איך היא נראית בכתב ברייל, הכתב המישושי של אנשים עיוורים.',
    guide: {
      title: 'מה זה כתב ברייל ואיך הוא עובד',
      intro: [
        'כתב ברייל הוא כתב של נקודות בולטות שקוראים במגע האצבעות. כל אות בנויה מתא של שש נקודות בשני טורים, ובכל אות חלק מהנקודות בולטות. את השיטה המציא לואי ברייל, נער צרפתי שהתעוור בילדותו ופרסם אותה ב־1829, כשהיה בן 20.',
        'בעברית משתמשים באותם תאים כמו באנגלית, וכל אות עברית קיבלה תא משלה. ברייל עברי נקרא משמאל לימין, בניגוד לעברית רגילה. בלי ניקוד אי אפשר לדעת תמיד אם ב׳, כ׳ ופ׳ נהגות עם דגש, ולכן המתרגם כותב אותן בדגש בתחילת מילה ובלי דגש באמצע. מספרים נכתבים עם סימן מספר (⠼) לפני הספרות.',
      ],
      steps: ['כותבים מילה או משפט בתיבה.', 'התרגום לברייל מופיע מיד למטה.', 'אפשר להעתיק, להדפיס בגדול ולהדביק נקודות פלסטלינה או עדשים על כל נקודה כדי להרגיש את הכתב.'],
      ideasTitle: 'פעילויות לשיעור',
      ideas: [['השם שלי בברייל', 'כל ילד מתרגם את שמו, מעתיק לדף ומדביק עדשים או חרוזים במקום הנקודות — ואז מנסה לזהות את השם בעיניים עצומות.'], ['הודעה מישושית', 'מצפינים מילה בברייל ומחליפים עם חבר. הוא צריך לפענח בעזרת טבלת האותיות.'], ['שיעור על נגישות', 'מחפשים בבית הספר ובמעליות שלטים בברייל ומדברים על איך אפשר לקרוא בלי לראות.']],
      faq: [
        { q: 'מי המציא את כתב ברייל?', a: 'לואי ברייל, צרפתי שהתעוור בגיל שלוש בעקבות תאונה. הוא פיתח את הכתב כנער ופרסם אותו ב־1829.' },
        { q: 'כמה נקודות יש באות ברייל?', a: 'כל אות נכתבת בתא של שש נקודות: שלוש שורות ושני טורים. הצירוף של הנקודות הבולטות קובע איזו אות זו.' },
        { q: 'האם ברייל עברי נקרא מימין לשמאל?', a: 'לא. ברייל עברי נקרא משמאל לימין, כמו ברייל באנגלית, ולכן התרגום כאן מוצג בכיוון הזה.' },
        { q: 'האם התרגום מתאים לשלטים רשמיים?', a: 'הכלי נועד ללמידה ולמשחק. לשילוט נגיש רשמי צריך ברייל מקוצר ובדיקה של גורם מוסמך.' },
      ],
      related: [['לואי ברייל — מי הוא היה', '/learn/inventors/concepts/louis-braille', 'הממציא של הכתב'], ...RELATED.slice(1)],
    },
  },
  'binary-translator': {
    Component: Binary,
    h1: '0️⃣ מתרגם בינארי',
    title: 'מתרגם בינארי — טקסט ומספרים לבינארי וחזרה',
    description: 'מתרגמים טקסט לקוד בינארי של אפסים ואחדים, מפענחים בינארי בחזרה לטקסט וממירים מספרים עשרוניים לבינאריים — עם הסבר של חזקות 2.',
    lead: 'כאן מתרגמים מילים ומספרים לקוד בינארי של אפסים ואחדים, ומפענחים קוד בינארי בחזרה — בדיוק כמו שהמחשב שומר אותם.',
    guide: {
      title: 'איך מחשב כותב מילים באפסים ואחדים',
      intro: [
        'מחשב יודע רק שני מצבים: יש חשמל או אין — 1 או 0. כל ספרה כזו נקראת ביט, ושמונה ביטים הם בייט. כל אות שאנחנו מקלידים נשמרת במחשב כמספר, והמספר נשמר בבסיס 2. האות A למשל היא המספר 65, ובבינארי 01000001.',
        'אותיות באנגלית תופסות בייט אחד, ואותיות עבריות תופסות שני בייטים בקידוד UTF-8 — לכן "שלום" בבינארי ארוך פי שניים מ־"Hi!!". במצב "מספר ← בינארי" רואים גם את הפירוק לחזקות של 2: 42 = 32 + 8 + 2, ולכן 42 בבינארי הוא 101010.',
      ],
      steps: ['בוחרים כיוון: טקסט לבינארי, בינארי לטקסט או מספר לבינארי.', 'כותבים בתיבה — התוצאה מתעדכנת מיד.', 'מעתיקים את הקוד ושולחים לחבר שיפענח.'],
      ideasTitle: 'פעילויות',
      ideas: [['צמיד בינארי', 'מתרגמים את האות הראשונה של השם לבינארי ומשחילים חרוזים בשני צבעים: צבע אחד ל־0 ואחד ל־1.'], ['ספירה באצבעות', 'כל אצבע היא ביט. עם חמש אצבעות אפשר לספור בבינארי מ־0 עד 31.'], ['חידה בקוד', 'כותבים על הלוח מילה בבינארי — הראשון שמפענח בעזרת הכלי מנצח.']],
      faq: [
        { q: 'איך ממירים מספר לבינארי?', a: 'מחלקים ב־2 שוב ושוב ורושמים את השארית, ואז קוראים את השאריות מהסוף. דרך אחרת: מפרקים את המספר לחזקות של 2 (1, 2, 4, 8, 16…) ורושמים 1 לכל חזקה שמשתתפת.' },
        { q: 'כמה ביטים יש בבייט?', a: 'שמונה. בייט אחד יכול לייצג 256 ערכים שונים, מ־0 ועד 255.' },
        { q: 'למה אות בעברית יוצאת ארוכה יותר בבינארי?', a: 'בקידוד UTF-8, הנפוץ באינטרנט, אותיות באנגלית תופסות בייט אחד ואותיות עבריות תופסות שני בייטים.' },
        { q: 'מה עושים אם הפענוח לא עובד?', a: 'בודקים שיש רק אפסים ואחדים ושמספר הספרות מתחלק ב־8. רווחים בין הקבוצות לא מפריעים.' },
      ],
      related: [['מספרים בינאריים, ביט ובייט', '/learn/computers/binary-bits-and-bytes', 'השיעור המלא'], ...RELATED.slice(1, 2), ['מחשבון שברים', '/tools/fraction-calculator', 'עוד חשבון בלחיצה']],
    },
  },
  'alphabetical-order': {
    Component: Alphabetical,
    h1: '🔡 סידור לפי א״ב',
    title: 'סידור לפי א״ב — מסדרים רשימת מילים או שמות אונליין',
    description: 'מדביקים רשימה של מילים או שמות ומקבלים אותה מסודרת לפי סדר האלף־בית, בעברית ובאנגלית, עם הסרת כפילויות ומספור. שימושי לרשימות כיתה ולמילונים.',
    lead: 'כאן מדביקים רשימת מילים או שמות ומקבלים אותה מסודרת לפי א״ב, עם אפשרות להסיר כפילויות ולמספר.',
    guide: {
      title: 'איך מסדרים לפי סדר האלף־בית',
      intro: [
        'סידור לפי א״ב משווה את האות הראשונה של כל מילה, ואם היא זהה — עובר לאות השנייה, וכן הלאה. כך "אבא" בא לפני "אגס", כי ב׳ באה לפני ג׳. אותיות סופיות (ך, ם, ן, ף, ץ) נחשבות כמו האות הרגילה, וניקוד לא משנה את הסדר.',
        'הכלי שימושי למורים שמכינים רשימת תלמידים, למילון כיתתי או לרשימת מילים להכתבה, וגם לתרגול: ילדים מסדרים לבד ובודקים כאן אם צדקו. כשיש ברשימה גם עברית וגם אנגלית, המילים באנגלית מופיעות בנפרד, לפי הסדר שלהן.',
      ],
      steps: ['מדביקים רשימה — מילה בכל שורה או מופרדות בפסיקים.', 'בוחרים אם לסדר מ־א׳ ל־ת׳ או הפוך, ואם להסיר כפילויות.', 'מעתיקים את הרשימה המסודרת.'],
      ideasTitle: 'פעילויות',
      ideas: [['מי ראשון בתור?', 'כל ילד כותב את שמו על פתק, הכיתה מסדרת את הפתקים לפי א״ב על הרצפה, ובודקים כאן.'], ['מילון כיתתי', 'אוספים מילים חדשות מהשבוע, מסדרים ומדפיסים כדף מילון.'], ['מירוץ א״ב', 'שתי קבוצות מקבלות אותן עשר מילים. הקבוצה שמסדרת נכון ראשונה מנצחת.']],
      faq: [
        { q: 'איך מסדרים שמות לפי א״ב?', a: 'משווים את האות הראשונה, ואם היא שווה — את השנייה, וכך הלאה. כאן פשוט מדביקים את השמות והרשימה מסתדרת לבד.' },
        { q: 'איפה נכנסות אותיות סופיות?', a: 'במקום של האות הרגילה: ם נחשבת כמו מ, ן כמו נ, וכן הלאה.' },
        { q: 'אפשר לסדר שמות משפחה ופרטיים יחד?', a: 'הכלי מסדר לפי תחילת השורה. אם רוצים לפי שם משפחה, כותבים אותו ראשון בכל שורה.' },
        { q: 'מה קורה עם מספרים?', a: 'מספרים מסודרים לפי הגודל שלהם, כך ש־2 בא לפני 10.' },
      ],
      related: [['מחולל תפזורת', '/tools/word-search-maker', 'דף מהמילים שלכם'], ['מחולל דפי עבודה', '/tools/worksheet-maker', 'מילים הופכות לדף תרגול'], RELATED[0]],
    },
  },
  'word-cloud-generator': {
    Component: WordCloud,
    h1: '☁️ ענן מילים',
    title: 'ענן מילים בעברית — יוצרים ענן מילים אונליין בחינם',
    description: 'מדביקים טקסט ומקבלים ענן מילים בעברית: המילים הנפוצות גדולות יותר. בלי הרשמה, מתאים לכיתה, לסיכום שיעור, לתשובות של תלמידים ולמצגות.',
    lead: 'כאן מדביקים טקסט ומקבלים ענן מילים בעברית, שבו המילים שחוזרות הכי הרבה מופיעות הכי גדולות.',
    guide: {
      title: 'מה זה ענן מילים ואיך משתמשים בו בכיתה',
      intro: [
        'ענן מילים מציג את המילים של טקסט בגדלים שונים: ככל שמילה מופיעה יותר פעמים, היא גדולה יותר. במבט אחד רואים על מה הטקסט — מה הנושא המרכזי של סיפור, אילו מילים חוזרות בשיר, או מה רוב הכיתה ענתה לשאלה.',
        'הכלי מדלג על מילים קטנות ונפוצות כמו "של", "את" ו"גם", כדי שהענן יראה את המילים החשובות. הוא עובד בעברית ובאנגלית, בלי הרשמה, והטקסט לא נשלח לשום מקום — הכול קורה בדפדפן.',
      ],
      steps: ['מדביקים טקסט: סיפור, שיר, או תשובות של תלמידים (כל תשובה בשורה).', 'בוחרים כמה מילים להציג.', 'מצלמים מסך או מדפיסים את הענן.'],
      ideasTitle: 'רעיונות לשיעור',
      ideas: [['פתיחת נושא', 'כל תלמיד כותב מילה אחת שעולה לו על "חורף". מדביקים את כל המילים ורואים מה הכי נפוץ.'], ['מה הסיפור אומר?', 'מדביקים פרק מסיפור. לפי המילים הגדולות, התלמידים מנחשים מי הדמות הראשית ומה הנושא.'], ['סיכום שנה', 'כל ילד כותב שלוש מילים על השנה. הענן נכנס לחוברת הסיום.']],
      faq: [
        { q: 'איך עושים ענן מילים בעברית?', a: 'מדביקים טקסט בעברית בתיבה, והענן נבנה מיד. מילים שחוזרות יותר מופיעות גדולות יותר.' },
        { q: 'למה מילים כמו "של" ו"את" לא מופיעות?', a: 'הן נפוצות מאוד בכל טקסט ולא מספרות על מה הוא. הכלי מסנן אותן כדי שהענן יראה את מה שחשוב.' },
        { q: 'איך שומרים את הענן?', a: 'מצלמים מסך (בטלפון: כפתור הפעלה + עוצמת שמע) או לוחצים "הדפסה" ושומרים כ־PDF.' },
        { q: 'הטקסט שלי נשמר באתר?', a: 'לא. הענן נבנה בדפדפן שלכם, והטקסט לא נשלח לשרת.' },
      ],
      related: RELATED,
    },
  },
}
