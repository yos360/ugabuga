import { useEffect, useState } from 'react'
import { BOX, BTN, ON, OFF, CopyButton, Choice, Output } from './text.jsx'
import { fractionToDecimal, formatDecimal, decimalToFraction } from './fractionMath.js'

const INPUT = `${BOX} min-h-0 text-center text-2xl`

/* ---------- חזרה על טקסט ---------- */
function Repeater() {
  const [text, setText] = useState('בוגה ')
  const [times, setTimes] = useState(10)
  const [sep, setSep] = useState('none')
  const n = Math.min(Math.max(+times || 0, 0), 1000)
  const out = Array(n).fill(text).join({ none: '', space: ' ', line: '\n' }[sep])
  return (
    <div>
      <label className="block font-bold mb-1" htmlFor="rp-in">מה לחזור?</label>
      <textarea id="rp-in" className={BOX} value={text} onChange={e => setText(e.target.value)} />
      <label className="flex items-center justify-center gap-2 my-3 font-bold">כמה פעמים (עד 1,000): <input type="number" min="1" max="1000" value={times} onChange={e => setTimes(e.target.value)} className="w-24 wobbly-sm border-2 border-[var(--border)] bg-[var(--card)] p-2 text-center" /></label>
      <Choice label="מה בין החזרות" value={sep} onChange={setSep} options={[['none', 'צמוד'], ['space', 'רווח'], ['line', 'שורה חדשה']]} />
      <p className="text-center text-sm text-[var(--muted-foreground)]">{out.length.toLocaleString('he-IL')} תווים</p>
      <Output text={out} />
    </div>
  )
}

/* ---------- אותיות גדולות וקטנות ---------- */
const title = s => s.toLowerCase().replace(/(^|[\s\-"'(])(\p{L})/gu, (m, a, b) => a + b.toUpperCase())
const sentence = s => s.toLowerCase().replace(/(^\s*|[.!?]\s+)(\p{L})/gu, (m, a, b) => a + b.toUpperCase())
const CASES = { upper: s => s.toUpperCase(), lower: s => s.toLowerCase(), title, sentence, toggle: s => [...s].map(c => c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()).join('') }

function CaseConverter() {
  const [text, setText] = useState('my name is buga. i love english!')
  const [mode, setMode] = useState('sentence')
  return (
    <div>
      <label className="block font-bold mb-1" htmlFor="cc-in">טקסט באנגלית</label>
      <textarea id="cc-in" dir="ltr" className={BOX} value={text} onChange={e => setText(e.target.value)} />
      <Choice label="סוג ההמרה" value={mode} onChange={setMode} options={[['upper', 'UPPER — הכול גדולות'], ['lower', 'lower — הכול קטנות'], ['sentence', 'Sentence — תחילת משפט'], ['title', 'Title — כל מילה'], ['toggle', 'הפוך גדול/קטן']]} />
      <Output text={CASES[mode](text)} dir="ltr" />
    </div>
  )
}

/* ---------- תו בלתי נראה ---------- */
const INVISIBLE = [
  ['ㅤ', 'U+3164', 'מילוי האנגול', 'נראה כמו רווח ריק. נפוץ לשם ריק במשחקים ובקבוצות, ולהודעה "ריקה" בוואטסאפ.'],
  ['⠀', 'U+2800', 'תא ברייל ריק', 'תו ברייל בלי נקודות. נשמר כמעט בכל אפליקציה ולא נמחק כמו רווח רגיל.'],
  ['​', 'U+200B', 'רווח ברוחב אפס', 'לא תופס מקום בכלל. שימושי כדי לשבור מילה ארוכה או למנוע קישור אוטומטי.'],
  ['‏', 'U+200F', 'סימן מימין לשמאל (RLM)', 'מתקן טקסט עברי שמסתיים במספר או בסימן ומתהפך. מדביקים אותו בסוף השורה.'],
  ['‎', 'U+200E', 'סימן משמאל לימין (LRM)', 'ההפך: מכריח מספר או מילה באנגלית להישאר בכיוון שלהם בתוך משפט בעברית.'],
]
function Invisible() {
  return (
    <div className="space-y-3">
      {INVISIBLE.map(([ch, code, name, use]) => (
        <div key={code} className="wobbly-sm border-2 border-[var(--border)] bg-[var(--card)] p-4 flex flex-wrap items-center gap-3 justify-between">
          <div className="min-w-0 flex-1"><strong>{name}</strong> <code dir="ltr" className="text-sm text-[var(--muted-foreground)]">{code}</code><p className="text-sm leading-relaxed">{use}</p></div>
          <CopyButton text={ch} />
        </div>
      ))}
      <p className="text-sm text-center text-[var(--muted-foreground)]">אחרי ההעתקה מדביקים כרגיל. לא רואים כלום — וזה בדיוק העניין.</p>
    </div>
  )
}

/* ---------- שבר לעשרוני ---------- */
function FractionDecimal() {
  const [mode, setMode] = useState('toDec')
  const [num, setNum] = useState('3')
  const [den, setDen] = useState('8')
  const [dec, setDec] = useState('0.(3)')
  const d = /^-?\d+$/.test(num) && /^-?\d+$/.test(den) ? fractionToDecimal(num, den) : null
  const f = decimalToFraction(dec)
  const pct = d && Number(num) / Number(den) * 100
  return (
    <div>
      <Choice label="כיוון" value={mode} onChange={setMode} options={[['toDec', 'שבר ← עשרוני'], ['toFrac', 'עשרוני ← שבר']]} />
      {mode === 'toDec' ? (
        <div className="text-center">
          <div className="inline-flex flex-col items-center gap-1">
            <input aria-label="מונה" inputMode="numeric" dir="ltr" value={num} onChange={e => setNum(e.target.value)} className={`${INPUT} w-32`} />
            <span aria-hidden="true" className="block w-32 border-t-4 border-[var(--border)]" />
            <input aria-label="מכנה" inputMode="numeric" dir="ltr" value={den} onChange={e => setDen(e.target.value)} className={`${INPUT} w-32`} />
          </div>
          <div aria-live="polite" className="mt-5">
            {d ? <>
              <p dir="ltr" className="font-display text-4xl break-all">{formatDecimal(d)}{d.truncated ? '…' : ''}</p>
              {d.period && <p className="mt-2">החלק שבסוגריים חוזר על עצמו בלי סוף: {d.period} (מחזור של {d.period.length === 1 ? 'ספרה אחת' : `${d.period.length} ספרות`}).</p>}
              <p className="mt-1 text-[var(--muted-foreground)]">באחוזים: {+pct.toFixed(4)}%</p>
            </> : <p className="text-[var(--muted-foreground)]">{den.trim() === '0' ? 'אי אפשר לחלק באפס.' : 'כתבו מספרים שלמים במונה ובמכנה.'}</p>}
          </div>
        </div>
      ) : (
        <div className="text-center">
          <label className="block font-bold mb-1" htmlFor="fd-dec">מספר עשרוני (מחזור בסוגריים, למשל 0.(3))</label>
          <input id="fd-dec" dir="ltr" value={dec} onChange={e => setDec(e.target.value)} className={INPUT} />
          <p aria-live="polite" dir="ltr" className="mt-5 font-display text-4xl">{f ? (f[1] === 1n ? f[0].toString() : `${f[0]}/${f[1]}`) : ''}</p>
          {!f && dec && <p className="text-[var(--muted-foreground)]">כתבו מספר כמו 0.75 או 1.2(36)</p>}
        </div>
      )}
    </div>
  )
}

/* ---------- צבעים ---------- */
const hexToRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
const rgbToHsl = ([r, g, b]) => {
  r /= 255; g /= 255; b /= 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0
  const h = !d ? 0 : max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [Math.round((h * 60 + 360) % 360), Math.round(s * 100), Math.round(l * 100)]
}
const hslToHex = (h, s, l) => {
  s /= 100; l /= 100
  const f = n => { const k = (n + h / 30) % 12, c = l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); return Math.round(c * 255).toString(16).padStart(2, '0') }
  return `#${f(0)}${f(8)}${f(4)}`
}
const textOn = hex => { const [r, g, b] = hexToRgb(hex); return r * 0.299 + g * 0.587 + b * 0.114 > 150 ? '#1f1a17' : '#ffffff' }

function ColorPicker() {
  const [hex, setHex] = useState('#ffc914')
  const rgb = hexToRgb(hex), hsl = rgbToHsl(rgb)
  const canDrop = typeof window !== 'undefined' && 'EyeDropper' in window
  const drop = async () => { try { const r = await new window.EyeDropper().open(); setHex(r.sRGBHex.slice(0, 7)) } catch { /* cancelled */ } }
  const rows = [['HEX', hex.toUpperCase()], ['RGB', `rgb(${rgb.join(', ')})`], ['HSL', `hsl(${hsl[0]}, ${hsl[1]}%, ${hsl[2]}%)`]]
  return (
    <div className="text-center">
      <label className="inline-block cursor-pointer">
        <span className="sr-only">בחירת צבע</span>
        <input type="color" value={hex} onChange={e => setHex(e.target.value)} className="h-40 w-40 cursor-pointer rounded-full border-[3px] border-[var(--border)]" />
      </label>
      {canDrop && <div className="mt-3"><button type="button" onClick={drop} className={`${BTN} ${OFF}`}>💧 לקחת צבע מהמסך</button></div>}
      <div className="mt-5 grid gap-2 max-w-md mx-auto">
        {rows.map(([k, v]) => <div key={k} className="flex items-center justify-between gap-3 wobbly-sm border-2 border-[var(--border)] bg-[var(--card)] p-2"><strong>{k}</strong><code dir="ltr" className="text-lg">{v}</code><CopyButton text={v} /></div>)}
      </div>
      <div className="mt-5 flex justify-center gap-1" aria-label="גוונים בהירים וכהים">
        {[90, 75, 60, 45, 30, 15].map(l => { const c = hslToHex(hsl[0], hsl[1], l); return <button key={l} type="button" onClick={() => setHex(c)} title={c} aria-label={`גוון ${c}`} className="h-12 w-12 border-2 border-[var(--border)]" style={{ background: c }} /> })}
      </div>
    </div>
  )
}

const HARMONIES = { analog: [0, 30, 60, -30, -60], complement: [0, 180, 30, 210, 0], triad: [0, 120, 240, 0, 120], mono: [0, 0, 0, 0, 0] }
function makePalette(kind, base = Math.random() * 360) {
  return HARMONIES[kind].map((off, i) => hslToHex((base + off + 360) % 360, kind === 'mono' ? 60 : 55 + (i * 9) % 30, kind === 'mono' ? 20 + i * 15 : 35 + (i * 13) % 35))
}
function Palette() {
  const [kind, setKind] = useState('analog')
  const [colors, setColors] = useState(() => makePalette('analog', 40))
  const [locked, setLocked] = useState([false, false, false, false, false])
  const roll = (k = kind) => { const next = makePalette(k); setColors(c => c.map((x, i) => locked[i] ? x : next[i])) }
  useEffect(() => {
    const onKey = e => { if (e.code === 'Space' && e.target === document.body) { e.preventDefault(); roll() } }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
  return (
    <div>
      <Choice label="סוג הפלטה" value={kind} onChange={k => { setKind(k); roll(k) }} options={[['analog', 'שכנים'], ['complement', 'משלימים'], ['triad', 'משולש'], ['mono', 'גוון אחד']]} />
      <div className="grid grid-cols-5 overflow-hidden wobbly-md border-[3px] border-[var(--border)]" aria-live="polite">
        {colors.map((c, i) => (
          <div key={i} className="flex flex-col items-center justify-end gap-2 p-2 min-h-[220px]" style={{ background: c, color: textOn(c) }}>
            <button type="button" onClick={() => setLocked(l => l.map((x, j) => j === i ? !x : x))} aria-pressed={locked[i]} aria-label={locked[i] ? 'שחרור הצבע' : 'נעילת הצבע'} className="text-2xl min-h-[48px]">{locked[i] ? '🔒' : '🔓'}</button>
            <button type="button" onClick={() => navigator.clipboard?.writeText(c).catch(() => {})} className="font-mono text-sm font-bold min-h-[48px]" dir="ltr">{c.toUpperCase()}</button>
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <button type="button" onClick={() => roll()} className={`${BTN} ${ON}`}>🎲 פלטה חדשה</button>
        <CopyButton text={colors.join(', ')} />
      </div>
      <p className="mt-2 text-center text-sm text-[var(--muted-foreground)]">במחשב אפשר ללחוץ על מקש הרווח. לחיצה על קוד צבע מעתיקה אותו.</p>
    </div>
  )
}

/* ---------- מחשבון שינה ---------- */
// Recommended total sleep per 24h (incl. naps) — American Academy of Sleep Medicine consensus, 2016; adults: 7+ hours.
const AGES = [['baby', 'תינוק (⁦4–12⁩ חודשים)', 12, 16], ['toddler', 'פעוט (⁦1–2⁩)', 11, 14], ['pre', 'גן (⁦3–5⁩)', 10, 13], ['school', 'יסודי (⁦6–12⁩)', 9, 12], ['teen', 'נוער (⁦13–18⁩)', 8, 10], ['adult', 'מבוגר', 7, 9]]
const fmt = m => { m = ((m % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}` }

function SleepCalc() {
  const [age, setAge] = useState('school')
  const [wake, setWake] = useState('06:45')
  const [, label, min, max] = AGES.find(a => a[0] === age)
  const [h, m] = wake.split(':').map(Number), w = h * 60 + m
  const cycles = [6, 5, 4].map(c => [c, fmt(w - c * 90 - 15)])
  return (
    <div className="text-center">
      <Choice label="גיל" value={age} onChange={setAge} options={AGES.map(([id, name]) => [id, name])} />
      <label className="flex items-center justify-center gap-2 my-3 font-bold">שעת השכמה: <input type="time" value={wake} onChange={e => e.target.value && setWake(e.target.value)} className="wobbly-sm border-2 border-[var(--border)] bg-[var(--card)] p-2 text-xl" /></label>
      <div aria-live="polite" className="wobbly-md border-[3px] border-[var(--border)] bg-[var(--card)] p-5">
        <p className="text-lg"><strong>{label}:</strong> ממליצים על ⁦{min}–{max}⁩ שעות שינה{age === 'baby' || age === 'toddler' ? ' ביממה, כולל שנת צהריים' : ' בלילה'}.</p>
        {age !== 'adult' ? (
          <p className="mt-3 font-display text-3xl">כדאי להיות במיטה בין {fmt(w - max * 60)} ל־{fmt(w - min * 60)}</p>
        ) : (
          <>
            <p className="mt-3">השינה עוברת במחזורים של כשעה וחצי. כדי להתעורר בסוף מחזור, נסו להירדם באחת השעות האלה:</p>
            <ul className="mt-2 flex flex-wrap justify-center gap-3">{cycles.map(([c, t]) => <li key={c} className="font-display text-2xl wobbly-sm border-2 border-[var(--border)] px-4 py-2">{t}<span className="block text-sm">{c} מחזורים</span></li>)}</ul>
            <p className="mt-2 text-sm text-[var(--muted-foreground)]">החישוב מניח כרבע שעה עד שנרדמים.</p>
          </>
        )}
      </div>
      <p className="mt-3 text-sm text-[var(--muted-foreground)]">אלה טווחים כלליים, וכל ילד שונה. בשאלות על שינה של ילד, פנו לרופא הילדים.</p>
    </div>
  )
}

const MORE = [['טקסט הפוך', '/tools/backwards-text-generator', 'היפוך אותיות ומילים'], ['ספירת מילים', '/tools/word-count', 'כמה מילים ותווים'], ['מקלדת עם ניקוד', '/tools/nikud-keyboard', 'כותבים עברית מנוקדת']]

export default {
  'text-repeater': {
    Component: Repeater,
    h1: '🔂 חזרה על טקסט',
    title: 'חזרה על טקסט — משכפלים מילה או משפט עד 1,000 פעם',
    description: 'כותבים מילה, אימוג׳י או משפט, בוחרים כמה פעמים לחזור — צמוד, עם רווח או בשורות — ומעתיקים בלחיצה. מתאים להודעות מצחיקות ולתרגול כתיבה.',
    lead: 'כאן כותבים מילה, אימוג׳י או משפט ומקבלים אותו משוכפל כמה פעמים שרוצים, עד 1,000, מוכן להעתקה.',
    guide: {
      title: 'למה זה שימושי',
      intro: [
        'כלי חזרה על טקסט משכפל כל מה שכותבים: מילה, אימוג׳י, משפט שלם או אפילו כמה שורות. בוחרים כמה פעמים, ואם בין החזרות יהיה רווח, שורה חדשה או כלום — והתוצאה מוכנה להעתקה.',
        'ילדים אוהבים לשלוח כך "אני אוהב אותך" מאה פעמים או שורה של לבבות, ומורים משתמשים בזה כדי להכין דף העתקה עם אותה מילה בכל שורה. כדאי לזכור שהודעות ארוכות מאוד עלולות להציף קבוצה, אז שולחים בטוב טעם.',
      ],
      steps: ['כותבים את הטקסט שרוצים לשכפל.', 'בוחרים כמה פעמים לחזור עליו.', 'בוחרים מה יהיה בין החזרות, ולוחצים "העתקה".'],
      ideas: [['דף העתקה', 'חוזרים על מילה אחת עם שורה חדשה, מדביקים במסמך ומדפיסים לתרגול כתיבה.'], ['קיר אימוג׳י', '🎂 חמישים פעם — ברכת יום הולדת שאי אפשר לפספס.'], ['תרגול הקלדה', 'משפט אחד שחוזר עשר פעמים: מקלידים אותו שוב ושוב ובודקים מהירות.']],
      faq: [
        { q: 'כמה פעמים אפשר לחזור על טקסט?', a: 'עד 1,000 פעמים. מעבר לזה הטקסט נעשה ארוך מדי לרוב האפליקציות.' },
        { q: 'אפשר לחזור על אימוג׳ים?', a: 'כן. כל תו או אימוג׳י משתכפל בדיוק כמו שהוא.' },
        { q: 'איך מוסיפים רווח בין החזרות?', a: 'בוחרים "רווח" או "שורה חדשה" בכפתורים שמתחת לתיבה. ב"צמוד" החזרות נדבקות זו לזו.' },
        { q: 'וואטסאפ יחסום הודעה ארוכה?', a: 'לפעמים הודעה ארוכה מאוד נחתכת או נטענת לאט. כדאי לשלוח עד כמה אלפי תווים.' },
      ],
      related: MORE,
    },
  },
  'case-converter': {
    Component: CaseConverter,
    h1: '🔠 אותיות גדולות וקטנות באנגלית',
    title: 'המרת אותיות גדולות וקטנות באנגלית — Upper / Lower Case',
    description: 'ממירים טקסט באנגלית לאותיות גדולות, קטנות, אות גדולה בתחילת משפט או בתחילת כל מילה. בחינם, עם הסבר מתי כותבים אות גדולה באנגלית.',
    lead: 'כאן מדביקים טקסט באנגלית וממירים אותו בלחיצה לאותיות גדולות (UPPER), קטנות (lower), תחילת משפט או תחילת כל מילה.',
    guide: {
      title: 'מתי כותבים אות גדולה באנגלית',
      intro: [
        'באנגלית יש לכל אות שתי צורות: גדולה (Capital) וקטנה (small). כותבים אות גדולה בתחילת משפט, בשמות של אנשים, מקומות, ימים וחודשים (Monday, May), במילה I ("אני") ובשמות של שפות ועמים (English, Hebrew). בכותרות נהוג לפעמים לכתוב כל מילה חשובה באות גדולה.',
        'בעברית אין אותיות גדולות, ולכן ילדים דוברי עברית שוכחים אותן הרבה. הכלי עוזר לתקן טקסט שנכתב כולו בקטנות או כולו בגדולות (למשל כשה־Caps Lock נשאר דלוק), ולהבין את ההבדל בין סוגי ההמרה.',
      ],
      steps: ['מדביקים או כותבים טקסט באנגלית.', 'בוחרים סוג המרה: גדולות, קטנות, תחילת משפט או תחילת כל מילה.', 'מעתיקים את התוצאה.'],
      ideas: [['מצא את הטעות', 'כותבים משפט בלי אף אות גדולה, הילדים מתקנים במחברת, ובודקים כאן עם "Sentence".'], ['שמות ומקומות', 'רשימה של מילים — הילדים מסמנים אילו צריכות אות גדולה (London, monday, apple) ומסבירים למה.']],
      faq: [
        { q: 'איך הופכים טקסט לאותיות גדולות?', a: 'מדביקים את הטקסט ובוחרים "UPPER". כל האותיות באנגלית הופכות לגדולות, ומספרים ועברית לא משתנים.' },
        { q: 'מה ההבדל בין Sentence case ל־Title Case?', a: 'ב־Sentence רק האות הראשונה בכל משפט גדולה. ב־Title האות הראשונה בכל מילה גדולה, כמו בכותרות.' },
        { q: 'למה I כותבים תמיד באות גדולה?', a: 'זה כלל של השפה האנגלית: המילה I, "אני", נכתבת תמיד גדולה, גם באמצע משפט.' },
        { q: 'הכלי מתקן גם שמות פרטיים?', a: 'לא. הוא לא יודע שמילה היא שם, אז את London או Dana באמצע משפט צריך לתקן לבד.' },
      ],
      related: [['מילון אנגלי־עברי', '/dictionary', 'מה פירוש המילה'], ...MORE.slice(1)],
    },
  },
  'invisible-character': {
    Component: Invisible,
    h1: '👻 תו בלתי נראה להעתקה',
    title: 'תו בלתי נראה להעתקה — רווח ריק לוואטסאפ, שם ריק ו־RLM',
    description: 'מעתיקים תו בלתי נראה בלחיצה: רווח ריק לשם במשחק או להודעה ריקה בוואטסאפ, רווח ברוחב אפס, וסימני RLM ו־LRM שמתקנים טקסט עברי שמתהפך.',
    lead: 'כאן מעתיקים בלחיצה תו בלתי נראה — רווח ריק לשם או להודעה, רווח ברוחב אפס, וסימני RLM ו־LRM שמתקנים עברית ומספרים שמתהפכים.',
    guide: {
      title: 'מה זה תו בלתי נראה ולמה הוא עובד',
      intro: [
        'הרבה אפליקציות לא מאפשרות שם ריק או הודעה ריקה, ומוחקות רווחים רגילים. תו בלתי נראה הוא תו אמיתי שהמחשב סופר, אבל אין לו צורה על המסך — ולכן הוא עובר את הבדיקה ונראה ריק. הנפוצים הם "מילוי האנגול" מהכתב הקוריאני ותא ברייל בלי נקודות.',
        'בעברית יש לתווים הבלתי נראים גם שימוש רציני: סימן RLM (מימין לשמאל) מתקן משפט שמסתיים במספר, בנקודה או בסוגריים ומופיע הפוך. מדביקים אותו מיד אחרי הסימן הבעייתי, והשורה מסתדרת. סימן LRM עושה את ההפך ומשאיר מילה באנגלית בכיוון שלה.',
      ],
      steps: ['בוחרים את התו המתאים.', 'לוחצים "העתקה".', 'מדביקים בשדה השם, בהודעה או בסוף השורה שמתהפכת.'],
      tips: ['אם אפליקציה מוחקת תו אחד, נסו תו אחר מהרשימה.', 'כדי לראות שהתו שם, הזיזו את הסמן עם החצים — הוא "יקפוץ" במקום התו.'],
      faq: [
        { q: 'איך שולחים הודעה ריקה בוואטסאפ?', a: 'מעתיקים את "מילוי האנגול" או את "תא ברייל ריק", מדביקים בשדה ההודעה ושולחים. ההודעה תיראה ריקה.' },
        { q: 'איך עושים שם ריק במשחק?', a: 'מדביקים תו בלתי נראה בשדה השם. יש משחקים שחוסמים חלק מהתווים, ואז מנסים תו אחר מהרשימה.' },
        { q: 'למה המספר או הנקודה עוברים לצד הלא נכון בעברית?', a: 'בגלל שילוב של כיווני כתיבה. מדביקים RLM מיד אחרי המספר או הסימן, והטקסט יסתדר.' },
        { q: 'זה מזיק למחשב?', a: 'לא. אלה תווים רגילים מתקן היוניקוד, כמו כל אות אחרת.' },
      ],
      related: MORE,
    },
  },
  'fraction-to-decimal': {
    Component: FractionDecimal,
    h1: '½ שבר לעשרוני',
    title: 'המרת שבר לעשרוני ועשרוני לשבר — מחשבון עם מחזור',
    description: 'ממירים שבר פשוט למספר עשרוני ולאחוזים, כולל שברים מחזוריים כמו 1/3 = 0.(3), וממירים מספר עשרוני חזרה לשבר מצומצם. מתאים לכיתות ה׳–ח׳.',
    lead: 'כאן ממירים שבר למספר עשרוני ולאחוזים — כולל זיהוי של החלק המחזורי — ומספר עשרוני חזרה לשבר מצומצם.',
    guide: {
      title: 'איך הופכים שבר למספר עשרוני',
      intro: [
        'שבר הוא תרגיל חילוק: 3/8 פירושו 3 חלקי 8. כדי להפוך אותו לעשרוני מחלקים את המונה במכנה בחילוק ארוך, ומקבלים 0.375. שבר שהמכנה שלו (אחרי צמצום) בנוי רק מ־2 ומ־5 — כמו 2, 4, 5, 8, 10 או 20 — נותן מספר עשרוני סופי.',
        'בכל מכנה אחר החילוק לא נגמר, וספרות חוזרות שוב ושוב: 1/3 = 0.333…, ו־1/7 = 0.142857142857…. החלק שחוזר נקרא מחזור, וכאן הוא מסומן בסוגריים, למשל 0.(3). בכיוון ההפוך: 0.75 = 75/100, ואחרי צמצום 3/4.',
      ],
      steps: ['כותבים מונה (למעלה) ומכנה (למטה).', 'רואים את המספר העשרוני, את המחזור (אם יש) ואת האחוזים.', 'רוצים לבדוק הפוך? עוברים ל"עשרוני ← שבר" וכותבים מספר כמו 0.125.'],
      ideas: [['מי סופי ומי מחזורי?', 'הילדים מנחשים לגבי 1/2, 1/3, 1/4, 1/6, 1/8 ו־1/9 אם החילוק ייגמר, ובודקים כאן.'], ['המחזור של שביעיות', 'בודקים את 1/7, 2/7 ו־3/7 — אותן שש ספרות בסדר אחר!']],
      faq: [
        { q: 'איך הופכים שבר לעשרוני?', a: 'מחלקים את המונה במכנה. למשל 3/4 = 3 ÷ 4 = 0.75. אפשר גם להרחיב את השבר למכנה 10, 100 או 1000: 3/4 = 75/100 = 0.75.' },
        { q: 'כמה זה 1/3 במספר עשרוני?', a: '0.333… — השלוש חוזרת בלי סוף. כותבים 0.(3) או 0.3 עם קו מעל השלוש.' },
        { q: 'איך הופכים מספר עשרוני לשבר?', a: 'כותבים את הספרות שאחרי הנקודה מעל 10, 100 או 1000 לפי מספר הספרות, ומצמצמים. למשל 0.25 = 25/100 = 1/4.' },
        { q: 'איך יודעים אם שבר יהיה עשרוני סופי?', a: 'מצמצמים את השבר ומפרקים את המכנה לגורמים. אם יש בו רק 2 ו־5, המספר העשרוני סופי. אחרת הוא מחזורי.' },
      ],
      related: [['מחשבון שברים', '/tools/fraction-calculator', 'חיבור, חיסור, כפל וחילוק'], ['שברים — השיעור', '/math/fractions', 'הסבר ותרגול'], ['מחשבון אחוזים', '/tools/percent-calculator', 'כמה אחוז זה']],
    },
  },
  'color-picker': {
    Component: ColorPicker,
    h1: '🎨 בוחר צבעים',
    title: 'בוחר צבעים אונליין — קוד צבע HEX, RGB ו־HSL',
    description: 'בוחרים צבע ומקבלים את הקוד שלו ב־HEX, RGB ו־HSL להעתקה, עם גוונים בהירים וכהים של אותו צבע. במחשב אפשר גם לקחת צבע מכל מקום במסך.',
    lead: 'כאן בוחרים צבע ומקבלים את הקוד שלו ב־HEX, RGB ו־HSL להעתקה, עם שישה גוונים בהירים וכהים של אותו צבע.',
    guide: {
      title: 'מה אומרים קודי הצבע',
      intro: [
        'מסך מחשב מרכיב כל צבע משלושה אורות: אדום, ירוק וכחול (RGB). כל אחד מקבל ערך מ־0 עד 255, כך ש־rgb(255, 0, 0) הוא אדום נקי ו־rgb(255, 255, 255) לבן. קוד HEX כמו #FFC914 הוא אותם שלושה מספרים בכתיב של בסיס 16 — שתי ספרות לכל צבע.',
        'HSL מתאר צבע בצורה שקל יותר לדמיין: גוון (0–360 מעלות על גלגל הצבעים), רוויה (כמה הצבע חי) ובהירות. משנים רק את הבהירות ומקבלים גוונים כהים ובהירים של אותו צבע — בדיוק מה שמופיע בשורת הגוונים למטה.',
      ],
      steps: ['לוחצים על העיגול ובוחרים צבע.', 'מעתיקים את הקוד בפורמט שצריך.', 'רוצים גוון אחר? לוחצים על אחד הריבועים בשורת הגוונים.'],
      ideas: [['צבע מהטבע', 'מצלמים פרח או ציפור, פותחים את התמונה במחשב ולוקחים ממנה צבע עם "לקחת צבע מהמסך".'], ['שיעור על אור', 'משנים רק אדום, רק ירוק או רק כחול ורואים איך אור מתערבב אחרת מצבעי גואש.']],
      faq: [
        { q: 'מה זה קוד צבע HEX?', a: 'כתיב של הצבע בשש ספרות בבסיס 16, שתיים לאדום, שתיים לירוק ושתיים לכחול. #000000 שחור ו־#FFFFFF לבן.' },
        { q: 'איך לוקחים צבע מתמונה?', a: 'בכרום ובאדג׳ במחשב מופיע כפתור "לקחת צבע מהמסך". לוחצים עליו ואז על כל נקודה במסך.' },
        { q: 'מה ההבדל בין RGB ל־HEX?', a: 'אין הבדל בצבע עצמו. אלה שתי דרכים לכתוב אותם שלושה מספרים, אחת בבסיס 10 ואחת בבסיס 16.' },
        { q: 'למה צבע נראה אחרת בהדפסה?', a: 'מסך מאיר באור (RGB) ומדפסת משתמשת בדיו (CMYK). חלק מהצבעים הזוהרים במסך לא יוצאים אותו דבר על נייר.' },
      ],
      related: [['ציור פיקסלים', '/tools/pixel-art-maker', 'מציירים עם צבעים'], ['דפי צביעה', '/printables/coloring', 'להדפסה בחינם']],
    },
  },
  'color-palette-generator': {
    Component: Palette,
    h1: '🌈 מחולל פלטת צבעים',
    title: 'מחולל פלטת צבעים — 5 צבעים שמתאימים, בלחיצה',
    description: 'מחולל פלטות צבעים בחינם: חמישה צבעים שמתאימים זה לזה, לפי שכנים, משלימים, משולש או גוון אחד. נועלים צבע שאהבתם, מגרילים את השאר ומעתיקים קודים.',
    lead: 'כאן מגרילים פלטה של חמישה צבעים שמתאימים זה לזה, נועלים את מה שאהבתם, ומעתיקים את קודי הצבע לעבודה, למצגת או לציור.',
    guide: {
      title: 'איך בוחרים צבעים שמתאימים',
      intro: [
        'צבעים שמתאימים זה לזה מסודרים בדרך כלל לפי גלגל הצבעים. "שכנים" הם צבעים קרובים בגלגל, כמו צהוב, כתום ואדום — הם נראים רגועים והרמוניים. "משלימים" הם צבעים מנוגדים, כמו כחול וכתום — הם בולטים ומלאי אנרגיה.',
        '"משולש" לוקח שלושה צבעים במרחקים שווים בגלגל, כמו אדום, צהוב וכחול. "גוון אחד" משתמש באותו צבע בבהירויות שונות, וזה מתאים לעבודה שצריכה להיראות מסודרת. נועלים צבע שאוהבים, וכל הגרלה חדשה מחליפה רק את השאר.',
      ],
      steps: ['בוחרים סוג פלטה.', 'לוחצים "פלטה חדשה" עד שמשהו מוצא חן בעיניכם.', 'נועלים את הצבעים הטובים וממשיכים להגריל את השאר.', 'לוחצים על קוד הצבע כדי להעתיק אותו.'],
      ideas: [['עבודה מעוצבת', 'בוחרים פלטה אחת ומשתמשים רק בה לכותרות, רקעים ותמונות במצגת או בעבודה.'], ['ציור בחמישה צבעים', 'מגרילים פלטה ומציירים ציור שלם רק בצבעים האלה.']],
      faq: [
        { q: 'מה זה פלטת צבעים?', a: 'קבוצה קטנה של צבעים שבוחרים מראש לעבודה אחת, כדי שהכול ייראה מתאים ואחיד.' },
        { q: 'אילו צבעים מתאימים זה לזה?', a: 'צבעים קרובים בגלגל הצבעים נראים הרמוניים, וצבעים מנוגדים בגלגל יוצרים ניגוד חזק. שתי הדרכים טובות — תלוי מה רוצים להרגיש.' },
        { q: 'איך שומרים את הפלטה?', a: 'לוחצים "העתקה" ומקבלים את חמשת הקודים, או מצלמים מסך.' },
        { q: 'אפשר להשתמש בקודים בקנבה או בוורד?', a: 'כן. רוב התוכנות מקבלות קוד HEX כמו #3A86FF בבחירת צבע מותאם אישית.' },
      ],
      related: [['בוחר צבעים', '/tools/color-picker', 'קוד לכל צבע'], ['ציור פיקסלים', '/tools/pixel-art-maker', 'מציירים בריבועים']],
    },
  },
  'sleep-calculator': {
    Component: SleepCalc,
    h1: '😴 מחשבון שינה לילדים',
    title: 'מחשבון שינה לילדים — כמה שעות ומתי ללכת לישון',
    description: 'כמה שעות שינה ילד צריך לפי גיל, ומתי ללכת לישון לפי שעת ההשכמה. למבוגרים — שעות הירדמות לפי מחזורי שינה של כשעה וחצי. מבוסס על המלצות מקובלות.',
    lead: 'כאן בוחרים גיל ושעת השכמה ומקבלים כמה שעות שינה מומלצות ובאיזו שעה כדאי להיות במיטה, ולמבוגרים — שעות הירדמות לפי מחזורי שינה.',
    guide: {
      title: 'כמה שעות ילדים צריכים לישון',
      intro: [
        'לפי ההמלצות של האקדמיה האמריקאית לרפואת שינה (2016), תינוקות בני ⁦4–12⁩ חודשים צריכים ⁦12–16⁩ שעות ביממה כולל שנות היום, פעוטות בני ⁦1–2⁩ צריכים ⁦11–14⁩ שעות, ילדי גן בני ⁦3–5⁩ צריכים ⁦10–13⁩, ילדים בגילי בית הספר היסודי ⁦9–12⁩ שעות, ובני נוער ⁦8–10⁩ שעות. מבוגרים צריכים 7 שעות ומעלה.',
        'המחשבון לוקח את שעת ההשכמה ומחסיר ממנה את טווח השעות המומלץ, כך שרואים חלון שבו כדאי להיות במיטה. למבוגרים הוא מחשב לפי מחזורי שינה של כ־90 דקות, כדי להתעורר בסוף מחזור ולא באמצע שינה עמוקה. אלה טווחים כלליים — כל ילד שונה.',
      ],
      steps: ['בוחרים גיל.', 'בוחרים באיזו שעה צריך לקום.', 'רואים כמה שעות שינה מומלצות ומתי כדאי להיות במיטה.'],
      tips: ['שגרה קבועה לפני השינה — מקלחת, סיפור, כיבוי מסכים — עוזרת להירדם.', 'כדאי לכבות מסכים כשעה לפני השינה.'],
      faq: [
        { q: 'כמה שעות צריך לישון ילד בן 8?', a: 'ילדים בגילי ⁦6–12⁩ צריכים ⁦9–12⁩ שעות שינה בלילה. אם ילד קם ב־7:00, כדאי שיהיה במיטה בין 19:00 ל־22:00, ולרוב מוקדם יותר בחלון הזה.' },
        { q: 'כמה שעות צריך לישון נער?', a: 'בני ⁦13–18⁩ צריכים ⁦8–10⁩ שעות בלילה. הרבה בני נוער ישנים פחות, וזה משפיע על הריכוז והמצב רוח.' },
        { q: 'מה זה מחזור שינה?', a: 'במהלך הלילה עוברים כמה פעמים בין שינה קלה, שינה עמוקה ושנת חלומות. סבב כזה נמשך בממוצע כשעה וחצי.' },
        { q: 'המחשבון מחליף ייעוץ רפואי?', a: 'לא. הוא נותן טווחים כלליים. אם יש קושי בשינה, נחירות או עייפות מתמשכת, פנו לרופא הילדים.' },
      ],
      related: [['שיר ערש', '/music/songs/lullabies', 'שירים להירדמות'], ['רעש לבן', '/tools/white-noise', 'צליל רגוע לשינה'], ['תרגיל נשימה', '/tools/breathing-exercise', 'להירגע לפני השינה']],
    },
  },
}
