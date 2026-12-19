import { useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import PrintPreview from '../../components/ui/PrintPreview'
import HolidayShell from '../../components/holidays/HolidayShell'
import { Pics, ProblemSheet, ProblemCard } from '../../components/holidays/HolidayMathKit'
import PurimIcon from '../../components/purim/PurimIcon'
import { Choice } from '../../components/printables/PrintableShell'
import { PURIM_H } from '../../holidays/purim'
import { parseAnswer } from '../../utils/parseAnswer'
import { MATH_GRADES, MATH_PROBLEMS, GAME_MODES, gameQuestion } from '../../data/purimMath'

// /holidays/purim/math: Purim problems from kindergarten to grade 6 (solve on screen with feedback, or print
// with a separate answer sheet) and a mishloach-manot game in three levels. Built like /holidays/tu-bishvat/math.
const PATH = '/holidays/purim/math'
const CORNER = <><g transform="translate(11 12)"><PurimIcon id="mask" size={16} /></g><g transform="translate(173 12)"><PurimIcon id="raashan" size={16} /></g></>

// A tray of hamantaschen in rows, so the multiplication can be seen.
function Tray({ rows, cols }) {
  return <div role="img" aria-label={`מגש עם ${rows} שורות ו־${cols} אוזני המן בכל שורה`} className="mx-auto inline-grid gap-1 rounded-2xl border-4 border-amber-700 bg-amber-100 p-2" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
    {Array.from({ length: rows * cols }, (_, i) => <PurimIcon key={i} id="hamantash" size={30} title="" />)}
  </div>
}

function MishloachGame() {
  const [mode, setMode] = useState('trays'), [round, setRound] = useState(null)
  const [value, setValue] = useState(''), [state, setState] = useState(null), [score, setScore] = useState({ right: 0, tries: 0 })
  const info = GAME_MODES.find(m => m.id === mode)
  const next = () => { setRound(gameQuestion(mode)); setState(null); setValue('') }
  const changeMode = m => { setMode(m); setRound(null); setState(null); setValue(''); setScore({ right: 0, tries: 0 }) }
  const check = e => {
    e.preventDefault()
    const v = parseAnswer(value)
    if (v === null || !round || state === 'right') return
    const ok = v === round.a
    setState(ok ? 'right' : 'wrong')
    setScore(s => ({ right: s.right + (ok ? 1 : 0), tries: s.tries + 1 }))
  }
  return <section id="purim-game" className="mb-10 rounded-3xl border-2 border-[var(--border)] bg-[var(--postit)] p-5">
    <h2 className="mb-2 text-center text-3xl font-bold">🎁 משחק המגש של פורים</h2>
    <Choice label="רמת המשחק" value={mode} onChange={changeMode} options={GAME_MODES.map(m => [m.id, `${m.label} (${m.grades})`])} />
    <p className="mx-auto mt-3 max-w-2xl text-center">{info.rule}</p>
    {round?.art && <div className="mx-auto mt-4 max-w-xl rounded-2xl border-2 border-[var(--border)] bg-white p-3 text-center">
      {round.art.rows ? <Tray rows={round.art.rows} cols={round.art.cols} /> : <Pics art={round.art} size={40} />}
    </div>}
    {round && <form onSubmit={check} className="mx-auto mt-4 max-w-xl text-center">
      <p className="mb-3 text-xl font-bold leading-relaxed">{round.q}</p>
      <input inputMode="numeric" value={value} onChange={e => { setValue(e.target.value); if (state === 'wrong') setState(null) }} aria-label="התשובה שלכם" className="w-32 rounded-xl border-2 border-[var(--border)] bg-white px-3 py-2 text-center text-2xl" />
      <button type="submit" className="mr-2 min-h-[48px] rounded-xl bg-purple-700 px-5 text-lg font-bold text-white">בדיקה</button>
      <p aria-live="polite" className="mt-3 min-h-[1.75rem] text-lg font-bold">
        {state === 'right' && <span className="text-green-700">✅ נכון! {round.sol}</span>}
        {state === 'wrong' && <span className="text-red-700">❌ כמעט. בדקו שוב את החשבון.</span>}
      </p>
    </form>}
    <div className="mt-3 text-center">
      <button type="button" onClick={next} className="min-h-[52px] rounded-2xl bg-orange-500 px-8 text-xl font-bold text-slate-900">{round ? 'שאלה חדשה' : 'מתחילים לשחק'}</button>
    </div>
    {score.tries > 0 && <p className="mt-3 text-center font-bold">תשובות נכונות: {score.right} מתוך {score.tries} ניסיונות</p>}
  </section>
}

const FAQ = [
  { q: 'לאילו כיתות מתאימים דפי החשבון לפורים?', a: 'לגן חובה ולכיתות א׳ עד ו׳. לכל שכבה יש 6 בעיות לפי מה שלומדים בה: ספירה עם ציורים בגן, חיבור וחיסור עד 20 בכיתה א׳, כפל וחילוק בכיתה ג׳, שברים וממוצע בכיתה ה׳, אחוזים ויחס בכיתה ו׳.' },
  { q: 'יש דף תשובות?', a: 'כן. בהדפסה יוצאים שני דפים: דף הבעיות עם מקום לתרגיל ולתשובה, ודף פתרונות עם דרך הפתרון של כל בעיה. גם במסך אפשר לבדוק תשובה וללחוץ "איך פותרים?".' },
  { q: 'איך משחקים במשחק המגש?', a: 'בוחרים רמה ולוחצים "מתחילים לשחק". בגן ובכיתות א׳–ב׳ סופרים אוזני המן, רעשנים ומסכות בסל, בכיתות ב׳–ד׳ כופלים שורות של אוזני המן על המגש, ובכיתות ה׳–ו׳ מחשבים שבר או אחוז מהילדים בתהלוכה. בכל לחיצה מופיעה שאלה חדשה.' },
  { q: 'מה הקשר בין פורים לגימטריה?', a: 'השם פורים בא מהמילה "פור", שפירושה גורל. בגימטריה כל אות היא מספר: פ היא 80, ו היא 6 ור היא 200, ולכן פור שווה 286. זו שאלת האתגר בדף של כיתה ו׳.' },
  { q: 'מה ההבדל בין הדף הזה לחוברות פורים לפי כיתה?', a: 'כאן יש רק חשבון, עם בדיקה במסך ומשחק. בחוברות פורים לפי כיתה יש גם קריאה, לשון וכתיבה, והבעיות בהן שונות.' },
  { q: 'צריך להירשם?', a: 'לא. הכול בחינם ובלי הרשמה, ולא שומרים שום פרט על הילדים.' },
]

export default function PurimMath() {
  const [grade, setGrade] = useState('g2'), [print, setPrint] = useState(false)
  const g = MATH_GRADES.find(x => x.id === grade)
  return <HolidayShell h={PURIM_H} crumb="חשבון של פורים">
    <SEO title="חשבון של פורים — דפי עבודה מגן עד כיתה ו׳ עם תשובות" description="דפי עבודה בחשבון לפורים לפי שכבה, מגן חובה עד כיתה ו׳: בעיות מילוליות עם אוזני המן, משלוחי מנות ותחפושות, בדיקה במסך, דף תשובות להדפסה ומשחק של חיבור, כפל ואחוזים. בחינם." path={PATH} structuredData={faqSchema(FAQ)} />
    <h1 className="mb-2 text-center text-4xl sm:text-5xl">🧮 חשבון של פורים</h1>
    <p className="mx-auto mb-6 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">בעיות עם אוזני המן, משלוחי מנות ותחפושות, מגן חובה ועד כיתה ו׳. פותרים במסך עם בדיקה, או מדפיסים דף עבודה ודף פתרונות. ובסוף: משחק המגש.</p>

    <div className="mx-auto mb-6 max-w-3xl wobbly border-2 border-[var(--border)] bg-[var(--postit)] p-4 sketch-shadow-sm">
      <Choice label="בחירת כיתה" value={grade} onChange={setGrade} options={MATH_GRADES.map(x => [x.id, x.label])} />
      <p className="mt-3 text-center font-bold">{g.label}: {g.topic}</p>
    </div>

    <div className="mb-6 text-center">
      <button data-print-main type="button" onClick={() => setPrint(true)} className="min-h-[52px] rounded-2xl bg-purple-700 px-6 text-xl font-bold text-white">🖨️ הדפסת דף העבודה ודף הפתרונות</button>
      <p className="mt-2 text-sm text-[var(--muted-foreground)]">2 דפי A4 · חינם, בלי הרשמה · <a href="#purim-game" className="underline">למשחק המגש ↓</a></p>
    </div>

    <h2 className="mb-3 text-2xl font-bold">✏️ {grade === 'g0' ? 'סופרים ומחשבים' : 'בעיות מילוליות'} לפורים — {g.label}</h2>
    <ol className="mb-10 list-none space-y-4 p-0">
      {MATH_PROBLEMS[grade].map((p, i) => <ProblemCard key={p.id} p={p} n={i + 1} />)}
    </ol>

    <MishloachGame />

    <section className="mb-8 rounded-3xl border-2 border-[var(--border)] bg-purple-50 p-5">
      <h2 className="mb-2 text-2xl font-bold">🎲 פורים ומספרים</h2>
      <p className="text-lg leading-relaxed">השם פורים בא מהמילה <b>פור</b>, שפירושה גורל: המן הפיל פור כדי לבחור את היום שבו יפגע ביהודים, והגורל נפל על י״ג באדר. האותיות י״ג הן 10 ועוד 3, כלומר 13. את פורים חוגגים יום אחר כך, בי״ד באדר, ובירושלים חוגגים שושן פורים בט״ו באדר. שאלה לילדים: כמה זה י״ד, וכמה זה ט״ו?</p>
    </section>

    {print && <PrintPreview title={`חשבון של פורים — ${g.label}`} onClose={() => setPrint(false)}>
      {[false, true].map(answers => <article className="buga-a4" key={String(answers)}><div className="print-art"><ProblemSheet title="חשבון של פורים" ink="#6b21a8" accent="#b45309" corner={CORNER} grade={g} problems={MATH_PROBLEMS[grade]} answers={answers} /></div><footer>עוגה בוגה · ugabuga.co.il</footer></article>)}
    </PrintPreview>}

    <p className="mt-8 text-center text-lg">עוד לפורים: <Link className="font-bold underline" to="/holidays/purim/word-search">תפזורת</Link> · <Link className="font-bold underline" to="/holidays/purim/match-game">מצא את הזהה</Link> · <Link className="font-bold underline" to="/holidays/purim/escape-room">חדר בריחה</Link> · <Link className="font-bold underline" to="/booklets/purim-grade-2">חוברות פורים לפי כיתה</Link></p>
    <div className="mt-10"><SeoBody paragraphs={[
      'דפי החשבון לפורים לוקחים את מה שקורה בבית ובכיתה לפני החג והופכים אותו לתרגול: סופרים אוזני המן על הצלחת, מחלקים סוכריות למשלוחי מנות, מחשבים כמה עולה תחפושת אחרי הנחה וכמה אוטובוסים צריך לתהלוכה. לכל שכבה יש שש בעיות לפי מה שלומדים בה, מספירה עם ציורים בגן ועד אחוזים, יחס ושטח בכיתה ו׳.',
      'כל בעיה אפשר לפתור במסך ולקבל משוב מיד, ואם נתקעים, לראות את דרך הפתרון. להדפסה יוצא דף עבודה עם מקום לתרגיל ולתשובה, ודף פתרונות נפרד למורה או להורה.',
      'משחק המגש מתאים לתחנה במרכז למידה או לסיום שיעור על המקרן. ברמת הכפל רואים את אוזני המן מסודרות בשורות על המגש, וכך קל להבין למה 3 שורות של 5 הן אותו מספר כמו 5 שורות של 3.',
    ]} faq={FAQ} related={[{ label: 'חוברות פורים לפי כיתה', href: '/booklets/purim-grade-3' }, { label: 'תפזורת פורים', href: '/holidays/purim/word-search' }, { label: 'שאלות מילוליות לפי כיתה', href: '/math/word-problems' }, { label: 'חשבון של ט״ו בשבט', href: '/holidays/tu-bishvat/math' }, { label: 'פורים לילדים', href: '/holidays/purim' }]} /></div>
  </HolidayShell>
}
