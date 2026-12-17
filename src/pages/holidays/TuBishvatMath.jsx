import { useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import PrintPreview from '../../components/ui/PrintPreview'
import HolidayShell from '../../components/holidays/HolidayShell'
import { Pics, ProblemSheet, ProblemCard } from '../../components/holidays/HolidayMathKit'
import { EscapeArt } from '../../components/tubishvat/EscapeArt'
import SpeciesIcon from '../../components/tubishvat/SpeciesIcon'
import { Choice } from '../../components/printables/PrintableShell'
import { TUBISHVAT_H } from '../../holidays/tubishvat'
import { parseAnswer } from '../../utils/parseAnswer'
import { MATH_GRADES, MATH_PROBLEMS, GAME_MODES, gameQuestion } from '../../data/tuBishvatMath'

// /holidays/tu-bishvat/math: fruit and orchard problems from kindergarten to grade 6 (solve on screen with feedback,
// or print with a separate answer sheet) and an orchard game in three levels. Built like /holidays/hanukkah/math.
const PATH = '/holidays/tu-bishvat/math'
const CORNER = <><g transform="translate(11 12)"><SpeciesIcon id="pomegranate" size={16} /></g><g transform="translate(173 12)"><SpeciesIcon id="grape" size={16} /></g></>

function OrchardGame() {
  const [mode, setMode] = useState('orchard'), [round, setRound] = useState(null)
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
  return <section id="orchard-game" className="mb-10 rounded-3xl border-2 border-[var(--border)] bg-[var(--postit)] p-5">
    <h2 className="mb-2 text-center text-3xl font-bold">🌳 משחק המטע</h2>
    <Choice label="רמת המשחק" value={mode} onChange={changeMode} options={GAME_MODES.map(m => [m.id, `${m.label} (${m.grades})`])} />
    <p className="mx-auto mt-3 max-w-2xl text-center">{info.rule}</p>
    {round?.art && <div className="mx-auto mt-4 max-w-xl rounded-2xl border-2 border-[var(--border)] bg-white p-3 text-center">
      {round.art.rows ? <div className="h-56"><EscapeArt visual={{ kind: 'orchard', ...round.art }} label={`מטע עם ${round.art.rows} שורות ו־${round.art.cols} עצים בכל שורה`} /></div> : <Pics art={round.art} size={40} />}
    </div>}
    {round && <form onSubmit={check} className="mx-auto mt-4 max-w-xl text-center">
      <p className="mb-3 text-xl font-bold leading-relaxed">{round.q}</p>
      <input inputMode="numeric" value={value} onChange={e => { setValue(e.target.value); if (state === 'wrong') setState(null) }} aria-label="התשובה שלכם" className="w-32 rounded-xl border-2 border-[var(--border)] bg-white px-3 py-2 text-center text-2xl" />
      <button type="submit" className="mr-2 min-h-[48px] rounded-xl bg-green-700 px-5 text-lg font-bold text-white">בדיקה</button>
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
  { q: 'לאילו כיתות מתאימים דפי החשבון לט״ו בשבט?', a: 'לגן חובה ולכיתות א׳ עד ו׳. לכל שכבה יש 6 בעיות לפי מה שלומדים בה: ספירה עם ציורים בגן, חיבור וחיסור עד 20 בכיתה א׳, כפל וחילוק בכיתה ג׳, שברים וממוצע בכיתה ה׳, אחוזים ויחס בכיתה ו׳.' },
  { q: 'יש דף תשובות?', a: 'כן. בהדפסה יוצאים שני דפים: דף הבעיות עם מקום לתרגיל ולתשובה, ודף פתרונות עם דרך הפתרון של כל בעיה. גם במסך אפשר לבדוק תשובה וללחוץ "איך פותרים?".' },
  { q: 'איך משחקים במשחק המטע?', a: 'בוחרים רמה ולוחצים "מתחילים לשחק". בגן ובכיתות א׳–ב׳ סופרים פירות בסלסלה, בכיתות ב׳–ד׳ כופלים שורות ועצים במטע, ובכיתות ה׳–ו׳ מחשבים שבר או אחוז מהעצים בחורשה. בכל לחיצה מופיעה שאלה חדשה.' },
  { q: 'למה כותבים ט״ו ולא י״ה?', a: 'ט״ו הם 9 ועוד 6, כלומר 15. גם י״ה הם 15 (10 ועוד 5), אבל אלה אותיות משמו של אלוהים, ולכן נהוג לכתוב ט״ו. מאותה סיבה כותבים ט״ז ולא י״ו.' },
  { q: 'מה ההבדל בין הדף הזה לדפי העבודה לפי כיתה?', a: 'כאן יש רק חשבון, עם בדיקה במסך ומשחק. בדפי העבודה לפי כיתה יש גם שפה והבנת הנקרא, והבעיות בשני העמודים שונות.' },
  { q: 'צריך להירשם?', a: 'לא. הכול בחינם ובלי הרשמה, ולא שומרים שום פרט על הילדים.' },
]

export default function TuBishvatMath() {
  const [grade, setGrade] = useState('g2'), [print, setPrint] = useState(false)
  const g = MATH_GRADES.find(x => x.id === grade)
  return <HolidayShell h={TUBISHVAT_H} crumb="חשבון של ט״ו בשבט">
    <SEO title="חשבון של ט״ו בשבט — דפי עבודה מגן עד כיתה ו׳ עם תשובות" description="דפי עבודה בחשבון לט״ו בשבט לפי שכבה, מגן חובה עד כיתה ו׳: בעיות מילוליות עם פירות, שתילים ומטעים, בדיקה במסך, דף תשובות להדפסה ומשחק מטע של כפל, חיבור ואחוזים. בחינם." path={PATH} structuredData={faqSchema(FAQ)} />
    <h1 className="mb-2 text-center text-4xl sm:text-5xl">🧮 חשבון של ט״ו בשבט</h1>
    <p className="mx-auto mb-6 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">בעיות עם פירות, שתילים ומטעים, מגן חובה ועד כיתה ו׳. פותרים במסך עם בדיקה, או מדפיסים דף עבודה ודף פתרונות. ובסוף: משחק המטע.</p>

    <div className="mx-auto mb-6 max-w-3xl wobbly border-2 border-[var(--border)] bg-[var(--postit)] p-4 sketch-shadow-sm">
      <Choice label="בחירת כיתה" value={grade} onChange={setGrade} options={MATH_GRADES.map(x => [x.id, x.label])} />
      <p className="mt-3 text-center font-bold">{g.label}: {g.topic}</p>
    </div>

    <div className="mb-6 text-center">
      <button data-print-main type="button" onClick={() => setPrint(true)} className="min-h-[52px] rounded-2xl bg-green-700 px-6 text-xl font-bold text-white">🖨️ הדפסת דף העבודה ודף הפתרונות</button>
      <p className="mt-2 text-sm text-[var(--muted-foreground)]">2 דפי A4 · חינם, בלי הרשמה · <a href="#orchard-game" className="underline">למשחק המטע ↓</a></p>
    </div>

    <h2 className="mb-3 text-2xl font-bold">✏️ {grade === 'g0' ? 'סופרים ומחשבים' : 'בעיות מילוליות'} לט״ו בשבט — {g.label}</h2>
    <ol className="mb-10 list-none space-y-4 p-0">
      {MATH_PROBLEMS[grade].map((p, i) => <ProblemCard key={p.id} p={p} n={i + 1} />)}
    </ol>

    <OrchardGame />

    <section className="mb-8 rounded-3xl border-2 border-[var(--border)] bg-green-50 p-5">
      <h2 className="mb-2 text-2xl font-bold">🔢 כמה זה ט״ו?</h2>
      <p className="text-lg leading-relaxed">כל אות בעברית היא גם מספר. האות ט היא 9 והאות ו היא 6, וביחד <b>15</b>. לכן ט״ו בשבט הוא היום החמישה־עשר בחודש שבט. באמצע החודש העברי הירח מלא, אז בערב ט״ו בשבט שווה לצאת עם הילדים ולחפש אותו בשמיים.</p>
    </section>

    {print && <PrintPreview title={`חשבון של ט״ו בשבט — ${g.label}`} onClose={() => setPrint(false)}>
      {[false, true].map(answers => <article className="buga-a4" key={String(answers)}><div className="print-art"><ProblemSheet title="חשבון של ט״ו בשבט" ink="#166534" accent="#b45309" corner={CORNER} grade={g} problems={MATH_PROBLEMS[grade]} answers={answers} /></div><footer>עוגה בוגה · ugabuga.co.il</footer></article>)}
    </PrintPreview>}

    <p className="mt-8 text-center text-lg">עוד לט״ו בשבט: <Link className="font-bold underline" to="/holidays/tu-bishvat/grade">דפי עבודה לפי כיתה</Link> · <Link className="font-bold underline" to="/holidays/tu-bishvat/word-search">תפזורת</Link> · <Link className="font-bold underline" to="/holidays/tu-bishvat/escape-room">חדר בריחה</Link></p>
    <div className="mt-10"><SeoBody paragraphs={[
      'דפי החשבון לט״ו בשבט לוקחים את מה שיש על השולחן ובגינה והופכים אותו לתרגול: סופרים רימונים, מחלקים תמרים לצלחות, מחשבים כמה עצים יש במטע וכמה מים צריכים השתילים. לכל שכבה יש שש בעיות לפי מה שלומדים בה, מספירה עם ציורים בגן ועד אחוזים, יחס ושטח בכיתה ו׳.',
      'כל בעיה אפשר לפתור במסך ולקבל משוב מיד, ואם נתקעים, לראות את דרך הפתרון. להדפסה יוצא דף עבודה עם מקום לתרגיל ולתשובה, ודף פתרונות נפרד למורה או להורה.',
      'משחק המטע מתאים לתחנה במרכז למידה או לסיום שיעור על המקרן. ברמת הכפל רואים את העצים מסודרים בשורות, וכך קל להבין למה 4 שורות של 6 הן אותו מספר עצים כמו 6 שורות של 4.',
    ]} faq={FAQ} related={[{ label: 'דפי עבודה לט״ו בשבט לפי כיתה', href: '/holidays/tu-bishvat/grade' }, { label: 'תפזורת ט״ו בשבט', href: '/holidays/tu-bishvat/word-search' }, { label: 'שאלות מילוליות לפי כיתה', href: '/math/word-problems' }, { label: 'משחק לוח הכפל', href: '/learn/multiplication-game' }, { label: 'ט״ו בשבט לילדים', href: '/holidays/tu-bishvat' }]} /></div>
  </HolidayShell>
}
