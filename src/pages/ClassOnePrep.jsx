import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import SEO from '../components/ui/SEO'
import SeoBody, { faqSchema } from '../components/ui/SeoBody'
import Breadcrumbs from '../components/ui/Breadcrumbs'
import { speak } from '../utils/speak'
import PrintPreview from '../components/ui/PrintPreview'
import FirstGradeSheet, { TraceText, SHEET_TITLES } from '../components/classroom/FirstGradeSheets'
import { newSeed } from '../utils/mathSheets'
import { additionExercise } from '../utils/difficultyLevels'
import { Link } from 'react-router-dom'
import FirstGradeBooklet from '../components/classroom/FirstGradeBooklet'
import { BOOKLET_PAGES } from '../components/classroom/firstGradeBookletData'
import { STEPS } from '../data/firstGradePlan'

const firstGradeFaq = [
  { q: 'כמה זמן לפני תחילת כיתה א׳ כדאי להתחיל להכין את הילד?', a: 'חודש-חודשיים לפני מספיקים בהחלט, בתנאי שההכנה נשארת קלה ומשחקית ולא הופכת ללחץ נוסף.' },
  { q: 'מה חשוב יותר, מיומנויות כתיבה או ביטחון עצמי?', a: 'שילוב של שניהם עובד הכי טוב, אבל ילד בטוח בעצמו שמגיע עם פחות מיומנות מסתגל בדרך כלל מהר יותר מילד מיומן אבל לחוץ.' },
  { q: 'איפה מורידים חוברת הכנה לכיתה א׳ ב-PDF?', a: 'כאן בעמוד: לוחצים על "לחוברת ההכנה", ובחלון שנפתח בוחרים "הורדה כ-PDF" או "הדפסה". החוברת כוללת 15 עמודים — כתיבה, מציאת אותיות, מספרים, ספירה, חשבון עד 10, קריאה ראשונה, מבוכים, עקיבה אחרי קווים, שעון, צביעה ותעודת סיום. היא חינמית לגמרי.' },
  { q: 'האם הילד צריך לדעת לקרוא לפני כיתה א׳?', a: 'לא. לומדים לקרוא בכיתה א׳. ההכנה לקריאה לפני כן היא בעיקר היכרות עם האותיות ועם הצלילים שלהן, משחקי מילים בעל פה (כמו "באיזה צליל מתחילה המילה?") והרבה הקראה של ספרים בבית.' },
  { q: 'כמה זמן ביום כדאי לתרגל?', a: '10–15 דקות ביום מספיקות — עמוד אחד מהחוברת או משחק קצר אחד. עדיף לעצור כשעוד נהנים, כך הילד ירצה לחזור מחר.' },
]
const READING_PREP = [
  ['🔤', 'להכיר את האותיות', 'לא צריך ללמד לקרוא — מספיק שהילד יזהה חלק מהאותיות ויידע מה הצליל שלהן. מתחילים מהאותיות של השם שלו.', '/letters', 'לימוד אותיות בעברית'],
  ['👂', 'לשמוע צלילים', 'משחקים בעל פה: "באיזה צליל מתחילה המילה בננה?", "מה מתחרז עם חתול?". זו מיומנות חשובה מאוד לקראת קריאה.', '/letters/game', 'משחק אותיות'],
  ['📚', 'לקרוא יחד כל ערב', 'הקראה של ספר לפני השינה מעשירה את אוצר המילים ומלמדת שקוראים מימין לשמאל ושהאותיות מספרות סיפור.', '/stories', 'סיפורים לפני השינה'],
  ['✏️', 'לאחוז נכון בעיפרון', 'עקיבה אחרי קווים, מבוכים וצביעה מחזקים את שרירי היד — וכך הכתיבה בכיתה תהיה קלה יותר.', '/printables/fine-motor', 'דפי מוטוריקה עדינה'],
]
const PREP_GAMES = [
  ['/letters/game', '🎮', 'משחק אותיות', 'מזהים אותיות וצלילים בעברית'],
  ['/abc/game', '🔠', 'משחק אותיות באנגלית', 'אותיות A–Z עם שמע'],
  ['/online-games/memory', '🧠', 'משחק הזיכרון', 'מוצאים זוגות — מאמן ריכוז וזיכרון'],
  ['/sudoku/kids', '🔢', 'סודוקו לילדים', 'לוח 4×4 עם צורות ומספרים'],
  ['/math', '➕', 'משחקי חשבון', 'תרגול חשבון לפי כיתה, עם בדיקה'],
  ['/games/kita-a', '🎲', 'משחקים לכיתה א׳', 'משחקי תנועה וחברה לבית ולכיתה'],
]
const firstGradeBody = [
  'המעבר לכיתה א׳ מלחיץ הרבה הורים יותר מהילדים עצמם. הדרך היעילה ביותר להכין ילד היא דרך משחק, לא דרך תרגול פורמלי — פעילות עם מטרה ברורה עובדת הרבה יותר טוב מדף עבודה סתמי.',
  'חשוב לזכור שילד שמגיע לכיתה א׳ עם ביטחון עצמי גבוה לרוב מסתגל מהר יותר מילד שמגיע מלא ידע אבל לחוץ. שילוב של משחק כיפי לצד תרגול ממוקד עדיף על תרגול בלבד.',
  'טיפ להורים בקיץ שלפני כיתה א׳: הקדישו 10-15 דקות ביום, לא יותר, לפעילות ממוקדת, ותנו לשאר היום להיות משחק חופשי לגמרי.',
]
const firstGradeRelated = [ { label: 'למורות: דפי עבודה וחומרים לכיתה א׳', href: '/printables/grade-1-worksheets' }, { label: 'רישום לכיתה א׳ — מדריך להורים', href: '/classroom/first-grade/registration' }, { label: 'מוכנות לכיתה א׳ — פתרון בעיות', href: '/classroom/first-grade/problem-solving' }, { label: 'לימוד אותיות בעברית', href: '/letters' }, { label: 'שיר האותיות', href: '/letters/song' }, { label: 'צליל פותח וסוגר', href: '/letters/sounds' }, { label: 'קמץ ופתח', href: '/letters/nikud' }, { label: 'אותיות בכתב יד', href: '/letters/cursive' }, { label: 'סרגל אותיות להדפסה', href: '/printables/letter-strip' }, { label: 'אותיות בעברית להדפסה', href: '/printables/hebrew-letters' }, { label: 'כרטיסיות אותיות', href: '/printables/letter-flashcards' }, { label: 'דפי עבודה בחשבון לכיתה א׳', href: '/printables/math-worksheets' }, { label: 'מספרים למעבר בעיפרון', href: '/printables/numbers' }, { label: 'שבילים בחשבון', href: '/printables/math-paths' }, { label: 'מילים מקווקוות', href: '/printables/activity/word-tracing' }, { label: 'מחברים נקודות', href: '/printables/activity/dot-to-dot' }, { label: 'מבוכים להדפסה', href: '/printables/mazes' }, { label: 'מוטוריקה עדינה', href: '/printables/fine-motor' }, { label: 'אותיות באנגלית', href: '/abc' }, { label: 'מתחם לכיתה', href: '/classroom' }, { label: 'משחקים לכיתה א׳', href: '/games/kita-a' }, { label: 'משחקים ל-5 דקות פנויות', href: '/games/5-minutes' } ]

const MODULES=[['letters','✏️','אותיות וכתיבה','עוברים על קו מקווקו וכותבים מילה'],['reading','📖','קריאה ראשונה','מוצאים מילה ומתאימים לתמונה'],['english','🔤','אנגלית ראשונה','מילים ראשונות ואותיות A–Z עם שמע'],['math','🔢','משחקי חשבון','חיבור עד 10, 15 ו-20 עם חפצים לספירה'],['clock','🕐','מעבדת שעונים','מזיזים מחוגים ולומדים לקרוא שעה'],['months','📅','חודשים ועונות','12 חודשי השנה העברית והעונות']]
const MONTHS=[['תשרי','🍎','סתיו',30],['חשוון','🍂','סתיו','29 או 30'],['כסלו','🕎','חורף','29 או 30'],['טבת','🧣','חורף',29],['שבט','🌳','חורף',30],['אדר','🎭','חורף',29],['ניסן','🌸','אביב',30],['אייר','🌼','אביב',29],['סיוון','📚','אביב',30],['תמוז','☀️','קיץ',29],['אב','🍉','קיץ',30],['אלול','🎒','קיץ',29]]
const WORDS=[['חתול','🐱'],['כלב','🐶'],['בית','🏠'],['שמש','☀️'],['ספר','📚'],['פרח','🌸']]
// The printed matching sheet needs 8 words.
const PRINT_WORDS=[...WORDS,['דג','🐟'],['עץ','🌳']]
const ENGLISH_WORDS=[['CAT','חתול','🐱'],['DOG','כלב','🐶'],['HOUSE','בית','🏠'],['SUN','שמש','☀️'],['BOOK','ספר','📚'],['BALL','כדור','⚽'],['APPLE','תפוח','🍎'],['STAR','כוכב','⭐']]
const MATH_EMOJIS=['⚽','🧸','🚗','⭐','🍎','🐶','🦄','🎈']
const fmt=n=>String(n).padStart(2,'0')

export default function ClassOnePrep(){
  const [module,setModule]=useState('letters'),[size,setSize]=useState('large'),[trace,setTrace]=useState('אבא'),[clock,setClock]=useState(3),[answer,setAnswer]=useState(null),[mathLevel,setMathLevel]=useState('easy'),[score,setScore]=useState(0),[round,setRound]=useState(0),[month,setMonth]=useState(null),[printSeed,setPrintSeed]=useState(null)
  const activityRef=useRef(null)
  const [selectionCount,setSelectionCount]=useState(0)
  const [booklet,setBooklet]=useState(null)
  useLayoutEffect(()=>{
    if (!selectionCount) return
    activityRef.current?.focus({preventScroll:true})
    activityRef.current?.scrollIntoView({behavior:'instant',block:'start'})
  },[selectionCount])
  const active=MODULES.find(x=>x[0]===module)
  const equation=useMemo(()=>additionExercise(mathLevel,round),[round,mathLevel])
  const options=useMemo(()=>{const o=[equation.correct,equation.correct+1,equation.correct+2,equation.correct-1],k=(round*3+equation.a)%4;return [...o.slice(k),...o.slice(0,k)]},[equation,round])
  const selectModule=(id)=>{setModule(id);setAnswer(null);setMonth(null);setSelectionCount(count=>count+1)}
  return <div className="mx-auto max-w-6xl px-4 py-6 sm:py-8" dir="rtl"><SEO title="הכנה לכיתה א׳ — חוברת הכנה להדפסה (PDF) ומשחקים לקראת כיתה א׳" description="הכנה לכיתה א׳ בחינם: חוברת הכנה לכיתה א׳ של 15 עמודים להורדה כ-PDF, הכנה לקריאה, ומשחקים לקראת כיתה א׳ — כתיבה, אותיות, חשבון, שעון ומבוכים." path="/classroom/first-grade" structuredData={faqSchema(firstGradeFaq)}/><Breadcrumbs items={[{label:'ראשי',href:'/'},{label:'לכיתה',href:'/classroom'},{label:'הכנה לכיתה א׳'}]}/><header className="no-print rounded-[32px] border-2 border-slate-200 bg-gradient-to-l from-violet-50 via-white to-pink-50 p-6 text-center shadow-[0_6px_0_#e5e7eb] sm:p-10"><div className="mb-2 text-5xl">🎒</div><h1 className="text-4xl font-black text-slate-900 sm:text-6xl">הכנה לכיתה א׳</h1><p className="mx-auto mt-3 max-w-2xl text-lg text-slate-600">הכנה לכיתה א׳ בבית, בלי לחץ: חוברת הכנה להדפסה, משחקי אותיות וחשבון, ותרגול צבעוני של כתיבה, קריאה ראשונה ושעון — בוחרים לשונית ומתחילים.</p><button type="button" onClick={()=>setBooklet(newSeed())} className="mt-5 rounded-2xl bg-violet-600 px-6 py-3 text-lg font-black text-white shadow-[0_4px_0_#5b21b6]">📘 לחוברת ההכנה (PDF)</button></header><section className="no-print mt-6" aria-labelledby="ready-h"><h2 id="ready-h" className="text-center text-2xl font-black sm:text-3xl">מאיפה מתחילים?</h2><div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">{STEPS.map(([e,t,d,to])=><Link key={to} to={to} className="rounded-2xl border-2 border-slate-200 bg-white p-4 text-slate-900 hover:border-violet-400"><b className="block text-lg">{e} {t}</b><span className="text-slate-600">{d}</span></Link>)}</div><Link to="/classroom/first-grade/plan" className="mt-3 flex min-h-[56px] items-center justify-center rounded-2xl bg-[#ffd43b] px-5 text-center text-lg font-black text-slate-900">תוכנית לקיץ: 8 שבועות ודף מעקב להורים ←</Link></section><nav aria-label="מודולי תרגול" className="no-print my-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">{MODULES.map(([id,emoji,title,desc])=><button key={id} onClick={()=>selectModule(id)} aria-controls="first-grade-activity" aria-pressed={module===id} className={`rounded-3xl border-2 p-4 text-right transition hover:-translate-y-1 ${module===id?'border-violet-500 bg-violet-50 shadow-[0_4px_0_#8b5cf6]':'border-slate-200 bg-white'}`}><span className="text-3xl">{emoji}</span><b className="mt-2 block text-base sm:text-lg">{title}</b><small className="mt-1 block text-slate-500">{desc}</small></button>)}</nav><section id="first-grade-activity" ref={activityRef} tabIndex={-1} aria-label={active[2]} style={{scrollMarginTop: 16}} className="mx-auto max-w-5xl outline-none rounded-[32px] border-2 border-slate-200 bg-white p-5 shadow-[0_7px_0_#dce1ee] sm:p-8 print:[zoom:0.85] print:shadow-none"><div className="mb-6 flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm font-bold text-violet-600">מודול נבחר</p><h2 className="text-3xl font-black">{active[1]} {active[2]}</h2></div><button data-print-main onClick={()=>setPrintSeed(newSeed())} className="no-print rounded-2xl bg-slate-900 px-5 py-3 font-bold text-white">🖨️ הדפסת {SHEET_TITLES[module]}</button></div>{module==='letters'&&<Letters size={size} setSize={setSize} trace={trace} setTrace={setTrace}/>} {module==='clock'&&<Clock hour={clock} setHour={setClock}/>} {module==='math'&&<MathGame equation={equation} options={options} answer={answer} setAnswer={setAnswer} level={mathLevel} setLevel={setMathLevel} score={score} setScore={setScore} next={()=>{setRound(r=>r+1);setAnswer(null)}}/>} {module==='reading'&&<Reading/>} {module==='english'&&<English/>} {module==='months'&&<Months month={month} setMonth={setMonth}/>}</section>{printSeed&&<PrintPreview title={`${SHEET_TITLES[module]} — הכנה לכיתה א׳`} onClose={()=>setPrintSeed(null)} onRefresh={module==='math'?()=>setPrintSeed(newSeed()):undefined}><FirstGradeSheet module={module} seed={printSeed} word={trace.trim()||'אבא'} words={PRINT_WORDS} englishWords={ENGLISH_WORDS} months={MONTHS}/></PrintPreview>}<BookletSection open={()=>setBooklet(newSeed())}/>{booklet&&<PrintPreview title="חוברת הכנה לכיתה א׳ — 15 עמודים" onClose={()=>setBooklet(null)} onRefresh={()=>setBooklet(newSeed())}><FirstGradeBooklet seed={booklet} words={PRINT_WORDS}/></PrintPreview>}<ReadingPrepSection/><RegistrationSection/><ProblemSolvingSection/><ParentCourseSection/><GamesSection/><div className="no-print mt-10"><SeoBody paragraphs={firstGradeBody} faq={firstGradeFaq} related={firstGradeRelated} /></div></div>
}

function BookletSection({open}){
  return <section className="no-print mx-auto mt-10 max-w-5xl rounded-[32px] border-2 border-violet-200 bg-violet-50 p-5 sm:p-8" aria-labelledby="booklet-h">
    <h2 id="booklet-h" className="text-3xl font-black">📘 חוברת הכנה לכיתה א׳ — להדפסה וכ-PDF</h2>
    <p className="mt-2 text-lg text-slate-700">15 עמודים שמשלבים את כל מה שכדאי לתרגל לפני כיתה א׳. מדפיסים בבית, או מורידים כקובץ PDF ושולחים לסבתא, לגננת או לחברים.</p>
    <ol className="mt-4 grid list-decimal gap-x-8 gap-y-1 pr-6 text-base sm:grid-cols-2 lg:grid-cols-3">{BOOKLET_PAGES.map(t=><li key={t}>{t}</li>)}</ol>
    <div className="mt-5 flex flex-wrap items-center gap-3"><button type="button" onClick={open} className="rounded-2xl bg-slate-900 px-6 py-3 text-lg font-black text-white">🖨️ פתיחת החוברת — הדפסה או PDF</button><span className="text-slate-600">בכל פתיחה מקבלים תרגילי חשבון חדשים.</span></div>
    <p className="mt-4 text-lg">עוד לא שם? <Link to="/booklets/first-grade-readiness" className="font-bold text-violet-700 underline">חבילת מוכנות לכיתה א׳</Link>: 24 עמודים של צלילים, חרוזים, הקשבה, קווים וגזירה, עם דף להורים.</p>
  </section>
}
function ReadingPrepSection(){
  return <section className="no-print mx-auto mt-10 max-w-5xl" aria-labelledby="reading-prep-h">
    <h2 id="reading-prep-h" className="text-3xl font-black">📖 הכנה לקריאה לכיתה א׳</h2>
    <p className="mt-2 text-lg text-slate-700">את הקריאה עצמה לומדים בכיתה א׳. מה שאפשר לעשות בבית לפני כן הוא להכין את הקרקע — בעיקר דרך משחק ושיחה:</p>
    <div className="mt-4 grid gap-4 sm:grid-cols-2">{READING_PREP.map(([e,t,d,href,label])=><div key={t} className="rounded-3xl border-2 border-slate-200 bg-white p-5"><h3 className="text-xl font-black"><span aria-hidden="true">{e} </span>{t}</h3><p className="mt-1 text-slate-700">{d}</p><Link to={href} className="mt-2 inline-block font-bold text-violet-700 underline">{label} ←</Link></div>)}</div>
  </section>
}
function ParentCourseSection(){
  return <section className="no-print mx-auto mt-10 max-w-5xl rounded-[32px] border-2 border-sky-200 bg-sky-50 p-5 sm:p-8" aria-labelledby="parent-course-h">
    <h2 id="parent-course-h" className="text-3xl font-black">🎓 קורס להורים: הכנה לכיתה א׳</h2>
    <p className="mt-2 text-lg text-slate-700">7 שיעורים קצרים להורים בגן חובה: מה זו באמת מוכנות, צלילים ואותיות, מספרים, מוטוריקה עדינה, עצמאות, הצד הרגשי ותוכנית פשוטה לקיץ.</p>
    <Link to="/courses/first-grade" className="mt-4 inline-block rounded-2xl bg-sky-600 px-6 py-3 text-lg font-black text-white">לקורס ההורים ←</Link>
  </section>
}
function RegistrationSection(){
  return <section className="no-print mx-auto mt-10 max-w-5xl rounded-[32px] border-2 border-sky-200 bg-sky-50 p-5 sm:p-8" aria-labelledby="registration-h">
    <h2 id="registration-h" className="text-3xl font-black">📋 רישום לכיתה א׳ — מדריך להורים</h2>
    <p className="mt-2 text-lg text-slate-700">איך נרשמים ומה מכינים, איך משבצים לבית ספר, מה באמת בודקים במוכנות, רשימת בדיקה להדפסה ודף "אני הולך לכיתה א׳" לילד.</p>
    <Link to="/classroom/first-grade/registration" className="mt-4 inline-block rounded-2xl bg-sky-600 px-6 py-3 text-lg font-black text-white">למדריך הרישום ←</Link>
  </section>
}
function ProblemSolvingSection(){
  return <section className="no-print mx-auto mt-10 max-w-5xl rounded-[32px] border-2 border-amber-200 bg-amber-50 p-5 sm:p-8" aria-labelledby="problem-solving-h">
    <h2 id="problem-solving-h" className="text-3xl font-black">🧠 מוכנות לכיתה א׳ — פתרון בעיות</h2>
    <p className="mt-2 text-lg text-slate-700">מה עושים כששני ילדים רוצים את אותו צעצוע? כרטיסי מצבים לשיחה, שאלות סיפור בציורים עד 10, דפי מיון לפי צבע, צורה ושימוש, וטיפים להורים להעשרת אוצר המילים — אונליין ולהדפסה.</p>
    <Link to="/classroom/first-grade/problem-solving" className="mt-4 inline-block rounded-2xl bg-amber-500 px-6 py-3 text-lg font-black text-slate-900">לפעילויות פתרון בעיות ←</Link>
  </section>
}
function GamesSection(){
  return <section className="no-print mx-auto mt-10 max-w-5xl" aria-labelledby="prep-games-h">
    <h2 id="prep-games-h" className="text-3xl font-black">🎮 משחקים לקראת כיתה א׳</h2>
    <p className="mt-2 text-lg text-slate-700">משחקים אונליין שמתרגלים אותיות, מספרים, זיכרון וריכוז — בחינם, בטלפון או במחשב:</p>
    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">{PREP_GAMES.map(([to,e,t,d])=><Link key={to} to={to} className="rounded-3xl border-2 border-slate-200 bg-white p-4 text-right transition hover:-translate-y-1 hover:border-violet-400"><span className="text-3xl" aria-hidden="true">{e}</span><b className="mt-1 block text-lg">{t}</b><small className="text-slate-500">{d}</small></Link>)}</div>
  </section>
}

// Hollow letters to colour in — white fill over the stroke leaves only the outer contour.
function ColorWord({value}){
  const fs=Math.min(130,900/Math.max([...value].length*0.62,1))
  return <svg viewBox="0 0 1000 170" className="block h-full w-full" role="img" aria-label={`צביעה: ${value}`}>
    <text x="500" y="130" textAnchor="middle" direction="rtl" fontFamily="Heebo, Arial, sans-serif" fontWeight="800" fontSize={fs} fill="white" stroke="#111" strokeWidth="6" strokeLinejoin="round" paintOrder="stroke">{value}</text>
  </svg>
}
function Letters({size,setSize,trace,setTrace}){
  const [color,setColor]=useState('#64748b'),value=trace||'אבא',repeatCount=size==='large'?3:size==='medium'?4:5
  return <section className="rounded-3xl bg-pink-50 p-5 text-center">
    <div className="no-print flex flex-wrap items-center justify-center gap-3"><label className="font-bold">כתבו אות או מילה<input value={trace} onChange={e=>setTrace(e.target.value.slice(0,12))} placeholder="למשל: אבא" className="mr-2 rounded-xl border-2 p-3"/></label><label className="font-bold">גודל<select value={size} onChange={e=>setSize(e.target.value)} className="mr-2 rounded-xl border-2 p-3"><option value="small">קטן</option><option value="medium">בינוני</option><option value="large">גדול</option></select></label><button onClick={()=>speak(value,'he-IL')} className="rounded-xl border-2 border-slate-200 bg-white px-4 py-3 font-bold" aria-label={`השמיעו: ${value}`}>🔊 השמיעו</button></div>
    <p className="mt-5 print:mt-1 text-slate-600">עוברים בעיפרון על הקו המקווקו, כותבים לבד בשורות, ובסוף צובעים.</p>
    <div className="mx-auto my-5 print:my-2 max-w-3xl bg-white p-4 sm:p-6 print:py-2">
      <div className="h-32 print:h-24"><TraceText value={value} stroke={color}/></div>
      <div className="h-32 print:h-24"><TraceText value={value} stroke={color}/></div>
      <div className="mt-3 grid gap-1">{[1,2,3,4].map(i=><div key={i} className={`h-20 print:h-14 ${i===4?'print:hidden':''}`}><TraceText value={value} repeats={repeatCount} stroke="#b6c0ce" height={80}/></div>)}</div>
      <p className="mt-6 text-lg font-bold print:mt-2">צובעים את {[...value].length>1?'המילה':'האות'}</p>
      <div className="h-40 print:h-28"><ColorWord value={value}/></div>
    </div>
    <div className="no-print flex justify-center gap-2 text-3xl" aria-label="צבע קו המתאר">{['#64748b','#ef4444','#f59e0b','#16a34a','#2563eb','#9333ea'].map(c=><button key={c} onClick={()=>setColor(c)} style={{color:c}} aria-label={`צבע ${c}`} className={color===c?'rounded-full ring-2 ring-slate-700':''}>●</button>)}</div>
  </section>
}
function Clock({hour,setHour}){const [minute,setMinute]=useState(0);const presets=['07:00','08:30','10:15','12:00','13:45','16:20','18:30','20:00'];const setTime=value=>{const [h,m]=value.split(':').map(Number);setHour(h);setMinute(m)};const hourDeg=(hour%12)*30+minute*.5,minuteDeg=minute*6;return <section className="rounded-3xl bg-emerald-50 p-4 text-center sm:p-6"><div className="mb-5 rounded-2xl bg-slate-900 p-4 text-white"><p className="text-sm text-sky-200">השעון הדיגיטלי שלי</p><div className="text-4xl font-black tracking-wider text-sky-300" dir="ltr">{fmt(hour)}:{fmt(minute)}</div></div><div className="mb-5 rounded-2xl bg-white p-4"><p className="mb-3 font-bold">🕐 שעות מוכנות לבחירה</p><div className="flex flex-wrap justify-center gap-2">{presets.map(value=><button key={value} onClick={()=>setTime(value)} className={`rounded-full px-4 py-2 font-bold ${value===`${fmt(hour)}:${fmt(minute)}`?'bg-orange-500 text-white':'bg-amber-100'}`} dir="ltr">{value}</button>)}</div><div className="mt-3 flex flex-wrap justify-center gap-2"><span className="px-2 py-2 font-bold">דקות:</span>{[0,5,10,15,20,30,45].map(m=><button key={m} onClick={()=>setMinute(m)} className={`rounded-full border-2 px-3 py-1 font-bold ${minute===m?'border-sky-500 bg-sky-100':'bg-white'}`} dir="ltr">{fmt(m)}</button>)}</div></div><div className="relative mx-auto size-72 rounded-full border-8 border-orange-400 bg-white shadow-inner sm:size-96"><div className="absolute inset-5 rounded-full border-2 border-dashed border-orange-200"/>{Array.from({length:12},(_,i)=><span key={i} className="absolute -translate-x-1/2 -translate-y-1/2 font-black sm:text-xl" style={{left:`${50+40*Math.sin(i*Math.PI/6)}%`,top:`${50-40*Math.cos(i*Math.PI/6)}%`}}>{i||12}</span>)}<span className="absolute left-1/2 top-1/2 h-28 w-2 origin-bottom -translate-x-1/2 -translate-y-full rounded-full bg-blue-500" style={{transform:`translateX(-50%) rotate(${minuteDeg}deg)`,transformOrigin:'bottom'}}/><span className="absolute left-1/2 top-1/2 h-20 w-3 origin-bottom -translate-x-1/2 -translate-y-full rounded-full bg-orange-500" style={{transform:`translateX(-50%) rotate(${hourDeg}deg)`,transformOrigin:'bottom'}}/><span className="absolute left-1/2 top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-slate-900"/></div><p className="mt-4 text-slate-600">בחרו שעה ודקות ולמדו לקרוא את המחוגים.</p></section>}
function MathGame({equation,options,answer,setAnswer,level,setLevel,score,setScore,next}){const emoji=MATH_EMOJIS[(equation.a+equation.b)%MATH_EMOJIS.length];function choose(v){setAnswer(v);if(v===equation.correct)setScore(s=>s+1)}return <section className="rounded-3xl bg-amber-50 p-5 text-center"><div className="mb-4 flex flex-wrap justify-center gap-2">{[['easy','קל · עד 10'],['medium','בינוני · 11–15'],['hard','קשה · 16–20']].map(([id,label])=><button key={id} onClick={()=>{setLevel(id);setAnswer(null)}} className={`rounded-xl border-2 px-4 py-2 font-bold ${level===id?'border-pink-500 bg-pink-100':'bg-white'}`}>{label}</button>)}</div><p className="text-sm text-slate-600">ניקוד: {score}</p><div className="my-4 flex items-center justify-center gap-3"><span className="text-5xl font-black" dir="ltr">{equation.a} + {equation.b} = ?</span><button onClick={()=>speak(`${equation.a} ועוד ${equation.b}`,'he-IL')} className="no-print rounded-xl border-2 border-slate-200 bg-white px-3 py-2 text-xl" aria-label="השמיעו את התרגיל">🔊</button></div><div className="mx-auto mb-6 max-w-xl rounded-2xl border-2 border-slate-200 bg-white p-4"><p className="mb-2 text-sm font-bold text-slate-600">אפשר לספור את החפצים</p><div className="flex flex-wrap justify-center gap-1 text-3xl" aria-label={`${equation.a} ${emoji}`}>‎{Array.from({length:equation.a},(_,i)=><span key={`a-${i}`}>{emoji}</span>)}<b className="px-2 text-2xl">+</b>{Array.from({length:equation.b},(_,i)=><span key={`b-${i}`}>{emoji}</span>)}</div></div><div className="grid grid-cols-2 gap-3 sm:grid-cols-4" dir="ltr">{options.map(v=><button key={v} onClick={()=>choose(v)} className={`print-keep rounded-2xl border-2 p-4 text-2xl font-black ${answer!==null?(v===equation.correct?'border-green-500 bg-green-100':'border-slate-200 bg-white'):'border-slate-200 bg-white hover:bg-violet-50'}`}>{v}</button>)}</div>{answer!==null&&<div className="mt-5 text-xl font-bold">{answer===equation.correct?'✅ תשובה נכונה!':'❌ נסו שוב'}</div>}<button onClick={next} className="mt-5 rounded-xl bg-violet-600 px-5 py-3 font-bold text-white">תרגיל חדש ↻</button></section>}
function Reading(){const [target,setTarget]=useState(WORDS[0][0]),[chosen,setChosen]=useState(null);const item=WORDS.find(x=>x[0]===target);function say(){speak(`מצאו את המילה ${target}`,'he-IL')}return <section className="rounded-3xl bg-blue-50 p-5 text-center"><div className="flex flex-wrap items-center justify-center gap-3"><p className="text-lg">מצאו את המילה שנבחרה:</p><button onClick={say} className="rounded-xl bg-violet-600 px-4 py-2 font-bold text-white">🔊 השמיעו</button></div><div className="my-3 text-3xl font-black">{item[1]} {target}</div><div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{WORDS.map(([word,emoji])=><button key={word} onClick={()=>{setChosen(word);speak(word,'he-IL')}} className={`print-keep rounded-2xl border-2 bg-white p-5 text-xl font-bold ${chosen===word?(word===target?'border-green-500 bg-green-100':'border-red-400 bg-red-50'):''}`}>{emoji}<br/>{word}</button>)}</div>{chosen&&<p className="mt-4 text-xl font-bold">{chosen===target?'✅ מצוין!':'❌ נסו שוב'}</p>}<button onClick={()=>{setTarget(WORDS[(WORDS.findIndex(x=>x[0]===target)+1)%WORDS.length][0]);setChosen(null)}} className="mt-5 rounded-xl bg-violet-600 px-5 py-3 font-bold text-white">מילה חדשה ↻</button></section>}
function English(){
  const [index,setIndex]=useState(0),[chosen,setChosen]=useState(null),[mode,setMode]=useState('words')
  const current=ENGLISH_WORDS[index]
  const choicePool=[current,...ENGLISH_WORDS.filter((_,i)=>i!==index)].slice(0,4)
  const choices=choicePool.map((_,i)=>choicePool[(i+index%4)%4])
  const letters=['A','B','C','D','E','F','G','H','I','J','K','L','M','N','O','P','Q','R','S','T','U','V','W','X','Y','Z']
  function say(text){speak(text,'en-US',{rate:.75})}
  function next(){setIndex(i=>(i+1)%ENGLISH_WORDS.length);setChosen(null)}
  return <section className="rounded-3xl bg-cyan-50 p-4 text-center sm:p-6" dir="rtl">
    <div className="no-print mb-5 flex justify-center gap-2"><button onClick={()=>setMode('words')} className={`rounded-xl border-2 px-4 py-2 font-bold ${mode==='words'?'border-cyan-500 bg-cyan-100':'bg-white'}`}>🖼️ מילים ראשונות</button><button onClick={()=>setMode('letters')} className={`rounded-xl border-2 px-4 py-2 font-bold ${mode==='letters'?'border-cyan-500 bg-cyan-100':'bg-white'}`}>🔤 אותיות A–Z</button></div>
    {mode==='words'?<><p className="text-lg font-bold">איזו מילה מתאימה לתמונה?</p><div className="my-4 text-7xl">{current[2]}</div><button onClick={()=>say(current[0])} className="no-print mb-5 rounded-xl bg-cyan-600 px-5 py-3 font-bold text-white">🔊 הקשיבו למילה</button><div className="grid grid-cols-2 gap-3 sm:grid-cols-4" dir="ltr">{choices.map(([word,hebrew])=><button key={word} onClick={()=>setChosen(word)} className={`print-keep rounded-2xl border-2 bg-white p-4 text-xl font-black ${chosen===word?(word===current[0]?'border-green-500 bg-green-100':'border-red-400 bg-red-50'):''}`}><span>{word}</span><small className="mt-1 block font-normal text-slate-500" dir="rtl">{hebrew}</small></button>)}</div>{chosen&&<p className="mt-4 text-xl font-bold" aria-live="polite">{chosen===current[0]?'✅ Excellent! כל הכבוד':'❌ נסו שוב'}</p>}<button onClick={next} className="no-print mt-5 rounded-xl bg-violet-600 px-5 py-3 font-bold text-white">מילה חדשה ↻</button></>:<><p className="mb-4 text-lg font-bold">לחצו על אות כדי לשמוע אותה</p><div className="grid grid-cols-5 gap-2 sm:grid-cols-9" dir="ltr">{letters.map(letter=><button key={letter} onClick={()=>say(letter)} className="aspect-square rounded-2xl border-2 border-cyan-200 bg-white text-2xl font-black text-slate-900 shadow-[0_3px_0_#bae6fd] hover:-translate-y-1 hover:bg-yellow-50">{letter}</button>)}</div></>}
  </section>
}
function Months({month,setMonth}){const selected=MONTHS.find(x=>x[0]===month);function say(name){speak(name,'he-IL')}return <section className="rounded-3xl bg-violet-50 p-4 sm:p-6"><div className="mb-5 flex flex-wrap items-center justify-between gap-2"><div><p className="text-sm font-bold text-violet-700">לוח השנה שלי</p><h3 className="text-2xl font-black">בחרו חודש ולמדו עליו</h3></div><span className="rounded-full bg-white px-4 py-2 font-bold text-violet-700">12 חודשים · 4 עונות</span></div><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 print:grid-cols-4">{MONTHS.map(([name,emoji,season,days])=><article key={name} className={`rounded-2xl border-2 bg-white p-4 text-center shadow-[0_3px_0_#e4ddf7] transition hover:-translate-y-1 ${month===name?'border-pink-500 bg-pink-50 shadow-[0_3px_0_#ec4899]':'border-slate-200'}`}><button onClick={()=>setMonth(name)} className="print-keep w-full font-bold"><span className="text-4xl">{emoji}</span><strong className="mt-2 block text-2xl">{name}</strong><span className="mt-1 inline-block rounded-full bg-slate-100 px-3 py-1 text-sm">{season} · {days} ימים</span></button><button onClick={()=>say(name)} className="mt-3 rounded-xl border border-slate-200 px-3 py-1 text-sm font-bold" aria-label={`השמיעו את ${name}`}>🔊 השמיעו</button></article>)}</div>{selected&&<div className="mt-6 rounded-2xl border-2 border-pink-200 bg-white p-4 text-center" aria-live="polite"><p className="text-xl font-black">📅 בחרתם בחודש {selected[0]}</p><p className="mt-1 text-slate-600">הוא בחודשי {selected[2]} ויש בו {typeof selected[3]==='number'?`בדרך כלל ${selected[3]}`:selected[3]} ימים.</p><button onClick={()=>say(`חודש ${selected[0]}, עונת ${selected[2]}`)} className="mt-3 rounded-xl bg-violet-600 px-5 py-2 font-bold text-white">🔊 הקשיבו לחודש</button></div>}</section>}
