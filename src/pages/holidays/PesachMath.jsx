import { useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import PrintPreview from '../../components/ui/PrintPreview'
import HolidayShell from '../../components/holidays/HolidayShell'
import { Pics, ProblemSheet, ProblemCard } from '../../components/holidays/HolidayMathKit'
import PesachIcon from '../../components/pesach/PesachIcon'
import { Choice } from '../../components/printables/PrintableShell'
import { PESACH_H } from '../../holidays/pesach'
import { parseAnswer } from '../../utils/parseAnswer'
import { MATH_GRADES, MATH_PROBLEMS, GAME_MODES, gameQuestion } from '../../data/pesachMath'

// /holidays/pesach/math: Pesach problems from kindergarten to grade 6 (solve on screen with feedback, or print
// with a separate answer sheet) and a seder-table game in three levels. Built like /holidays/purim/math.
const PATH = '/holidays/pesach/math'
const CORNER = <><g transform="translate(11 12)"><PesachIcon id="matza" size={16} /></g><g transform="translate(173 12)"><PesachIcon id="cup" size={16} /></g></>

// A tray of matzot in rows, so the multiplication can be seen.
function Tray({ rows, cols }) {
  return <div role="img" aria-label={`מגש עם ${rows} שורות ו־${cols} מצות בכל שורה`} className="mx-auto inline-grid gap-1 rounded-2xl border-4 border-amber-700 bg-amber-100 p-2" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
    {Array.from({ length: rows * cols }, (_, i) => <PesachIcon key={i} id="matza" size={30} title="" />)}
  </div>
}

function SederGame() {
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
  return <section id="pesach-game" className="mb-10 rounded-3xl border-2 border-[var(--border)] bg-[var(--postit)] p-5">
    <h2 className="mb-2 text-center text-3xl font-bold">🫓 משחק המגש של פסח</h2>
    <Choice label="רמת המשחק" value={mode} onChange={changeMode} options={GAME_MODES.map(m => [m.id, `${m.label} (${m.grades})`])} />
    <p className="mx-auto mt-3 max-w-2xl text-center">{info.rule}</p>
    {round?.art && <div className="mx-auto mt-4 max-w-xl rounded-2xl border-2 border-[var(--border)] bg-white p-3 text-center">
      {round.art.rows ? <Tray rows={round.art.rows} cols={round.art.cols} /> : <Pics art={round.art} size={40} />}
    </div>}
    {round && <form onSubmit={check} className="mx-auto mt-4 max-w-xl text-center">
      <p className="mb-3 text-xl font-bold leading-relaxed">{round.q}</p>
      <input inputMode="numeric" value={value} onChange={e => { setValue(e.target.value); if (state === 'wrong') setState(null) }} aria-label="התשובה שלכם" className="w-32 rounded-xl border-2 border-[var(--border)] bg-white px-3 py-2 text-center text-2xl" />
      <button type="submit" className="mr-2 min-h-[48px] rounded-xl bg-amber-700 px-5 text-lg font-bold text-white">בדיקה</button>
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
  { q: 'לאילו כיתות מתאימים דפי החשבון לפסח?', a: 'לגן חובה ולכיתות א׳ עד ו׳. לכל שכבה יש 6 בעיות לפי מה שלומדים בה: ספירה עם ציורים בגן, חיבור וחיסור עד 20 בכיתה א׳, כפל וחילוק בכיתה ג׳, זמן וכסף בכיתה ד׳, שברים וממוצע בכיתה ה׳, אחוזים ויחס בכיתה ו׳.' },
  { q: 'יש דף תשובות?', a: 'כן. בהדפסה יוצאים שני דפים: דף הבעיות עם מקום לתרגיל ולתשובה, ודף פתרונות עם דרך הפתרון של כל בעיה. גם במסך אפשר לבדוק תשובה וללחוץ "איך פותרים?".' },
  { q: 'איך משחקים במשחק המגש?', a: 'בוחרים רמה ולוחצים "מתחילים לשחק". בגן ובכיתות א׳–ב׳ סופרים מצות, כוסות וצפרדעים בשקית האפיקומן, בכיתות ב׳–ד׳ כופלים שורות של מצות על המגש, ובכיתות ה׳–ו׳ מחשבים שבר או אחוז מהאורחים בסדר. בכל לחיצה מופיעה שאלה חדשה.' },
  { q: 'מתי פסח 2027?', a: 'ליל הסדר של פסח תשפ״ז חל ביום רביעי בערב, 21 באפריל 2027. יום החג הראשון הוא יום חמישי, 22 באפריל, ושביעי של פסח חל ביום רביעי, 28 באפריל.' },
  { q: 'מה ההבדל בין הדף הזה לחוברות פסח לפי כיתה?', a: 'כאן יש רק חשבון, עם בדיקה במסך ומשחק. בחוברות פסח לפי כיתה יש גם קריאה, לשון וכתיבה, והבעיות בהן שונות.' },
  { q: 'צריך להירשם?', a: 'לא. הכול בחינם ובלי הרשמה, ולא שומרים שום פרט על הילדים.' },
]

export default function PesachMath() {
  const [grade, setGrade] = useState('g2'), [print, setPrint] = useState(false)
  const g = MATH_GRADES.find(x => x.id === grade)
  return <HolidayShell h={PESACH_H} crumb="חשבון של פסח">
    <SEO title="חשבון של פסח — דפי עבודה מגן עד כיתה ו׳ עם תשובות" description="דפי עבודה בחשבון לפסח לפי שכבה, מגן חובה עד כיתה ו׳: בעיות מילוליות עם מצות, ארבע כוסות וקערת הסדר, בדיקה במסך, דף תשובות להדפסה ומשחק של חיבור, כפל ואחוזים. בחינם." path={PATH} structuredData={faqSchema(FAQ)} />
    <h1 className="mb-2 text-center text-4xl sm:text-5xl">🧮 חשבון של פסח</h1>
    <p className="mx-auto mb-6 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">בעיות עם מצות, ארבע כוסות, חרוסת והאפיקומן, מגן חובה ועד כיתה ו׳. פותרים במסך עם בדיקה, או מדפיסים דף עבודה ודף פתרונות. ובסוף: משחק המגש.</p>

    <div className="mx-auto mb-6 max-w-3xl wobbly border-2 border-[var(--border)] bg-[var(--postit)] p-4 sketch-shadow-sm">
      <Choice label="בחירת כיתה" value={grade} onChange={setGrade} options={MATH_GRADES.map(x => [x.id, x.label])} />
      <p className="mt-3 text-center font-bold">{g.label}: {g.topic}</p>
    </div>

    <div className="mb-6 text-center">
      <button data-print-main type="button" onClick={() => setPrint(true)} className="min-h-[52px] rounded-2xl bg-amber-700 px-6 text-xl font-bold text-white">🖨️ הדפסת דף העבודה ודף הפתרונות</button>
      <p className="mt-2 text-sm text-[var(--muted-foreground)]">2 דפי A4 · חינם, בלי הרשמה · <a href="#pesach-game" className="underline">למשחק המגש ↓</a></p>
    </div>

    <h2 className="mb-3 text-2xl font-bold">✏️ {grade === 'g0' ? 'סופרים ומחשבים' : 'בעיות מילוליות'} לפסח — {g.label}</h2>
    <ol className="mb-10 list-none space-y-4 p-0">
      {MATH_PROBLEMS[grade].map((p, i) => <ProblemCard key={p.id} p={p} n={i + 1} />)}
    </ol>

    <SederGame />

    <section className="mb-8 rounded-3xl border-2 border-[var(--border)] bg-amber-50 p-5">
      <h2 className="mb-2 text-2xl font-bold">🔢 פסח ומספרים</h2>
      <p className="text-lg leading-relaxed">בליל הסדר יש הרבה מספרים: <b>3</b> מצות, <b>4</b> קושיות, <b>4</b> כוסות, <b>4</b> בנים, <b>10</b> מכות ו־<b>15</b> סימני סדר. ובשיר "אחד מי יודע" בסוף ההגדה סופרים מ־1 עד 13. שאלה לילדים: אם מחברים את מספר הכוסות, הקושיות והבנים, כמה יוצא? ואחרי פסח מתחילים לספור את העומר: 49 ימים, שהם 7 שבועות, עד חג שבועות.</p>
    </section>

    {print && <PrintPreview title={`חשבון של פסח — ${g.label}`} onClose={() => setPrint(false)}>
      {[false, true].map(answers => <article className="buga-a4" key={String(answers)}><div className="print-art"><ProblemSheet title="חשבון של פסח" ink="#92400e" accent="#1d4ed8" corner={CORNER} grade={g} problems={MATH_PROBLEMS[grade]} answers={answers} /></div><footer>עוגה בוגה · ugabuga.co.il</footer></article>)}
    </PrintPreview>}

    <p className="mt-8 text-center text-lg">עוד לפסח: <Link className="font-bold underline" to="/holidays/pesach/word-search">תפזורת</Link> · <Link className="font-bold underline" to="/holidays/pesach/match-game">מצא את הזהה</Link> · <Link className="font-bold underline" to="/holidays/pesach/afikoman">חיפוש אפיקומן</Link> · <Link className="font-bold underline" to="/booklets/pesach-grade-2">חוברות פסח לפי כיתה</Link></p>
    <div className="mt-10"><SeoBody paragraphs={[
      'דפי החשבון לפסח לוקחים את מה שקורה בבית לפני החג ובליל הסדר והופכים אותו לתרגול: סופרים מצות וצפרדעים בגן, מחשבים כמה כוסות שותים סביב השולחן, כמה עודף מקבלים בקניות לחג וכמה זמן נמשך הסדר. לכל שכבה יש שש בעיות לפי מה שלומדים בה, מספירה עם ציורים בגן ועד אחוזים, יחס ושטח בכיתה ו׳.',
      'כל בעיה אפשר לפתור במסך ולקבל משוב מיד, ואם נתקעים, לראות את דרך הפתרון. להדפסה יוצא דף עבודה עם מקום לתרגיל ולתשובה, ודף פתרונות נפרד למורה או להורה. זה מתאים לשיעור האחרון לפני החופשה ולימים של חופשת פסח.',
      'משחק המגש מתאים לתחנה במרכז למידה או לסיום שיעור על המקרן. ברמת הכפל רואים את המצות מסודרות בשורות על המגש, וכך קל להבין למה 3 שורות של 5 הן אותו מספר כמו 5 שורות של 3.',
    ]} faq={FAQ} related={[{ label: 'חוברות פסח לפי כיתה', href: '/booklets/pesach-grade-3' }, { label: 'תפזורת פסח', href: '/holidays/pesach/word-search' }, { label: 'שאלות מילוליות לפי כיתה', href: '/math/word-problems' }, { label: 'חשבון של פורים', href: '/holidays/purim/math' }, { label: 'פסח לילדים', href: '/holidays/pesach' }]} /></div>
  </HolidayShell>
}
