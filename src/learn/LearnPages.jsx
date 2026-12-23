import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import SEO from '../components/ui/SEO'
import SeoBody, { faqSchema } from '../components/ui/SeoBody'
import QuickAnswer from '../components/ui/QuickAnswer'
import Breadcrumbs from '../components/ui/Breadcrumbs'
import PrintPreview from '../components/ui/PrintPreview'
import SpeakButton from '../components/ui/SpeakButton'
import QrAnswers from '../components/ui/QrAnswers'
import NotFound from '../pages/NotFound'
import { speak, hasVoice } from '../utils/speak'
import { usePresentMode } from '../utils/presentMode'
import { useQrLanding } from '../utils/qrLanding'
import { qrOffer } from '../data/printMessages'
import { DICTATION, DICTATION_G4, READING, plainWord } from './learnData'
import { DICTATION_EN } from './dictationEnglish.js'
import { GRADED_READING, GRADE_WORDS, READING_GRADE_PAGES } from './readingGrades'
import { MENU_DOMAINS } from '../data/siteMenu'
import { applySay } from '../utils/sayFixes'
import { vocalizeAll } from '../utils/nikudText'
import { SUBJECTS } from './subjects/subjects'
import './learn.css'

export const LEARN_CRUMB = { label: 'לומדים', href: '/learn' }
const shuffle = a => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[x[i], x[j]] = [x[j], x[i]] } return x }
const Chip = ({ on, onClick, children, ...rest }) => <button type="button" className="ln-chip" aria-pressed={on} onClick={onClick} {...rest}>{children}</button>
const Page = ({ children, wide }) => <div className={`mx-auto ${wide ? 'max-w-6xl' : 'max-w-4xl'} px-4 py-8 buga-fade-in`} dir="rtl">{children}</div>
function Head({ emoji, h1, sub, crumb }) {
  return <>
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, ...(crumb ? [LEARN_CRUMB, { label: crumb }] : [{ label: LEARN_CRUMB.label }])]} />
    <h1 className="text-4xl sm:text-5xl text-center mb-2"><span aria-hidden="true">{emoji} </span>{h1}</h1>
    <p className="text-center font-hand text-lg text-[var(--muted-foreground)] mb-6">{sub}</p>
  </>
}

// ── /learn ───────────────────────────────
// The hub is built from the "לומדים" menu domain (src/data/siteMenu.js), so every page in the menu
// is a card here and the two never drift. LEARN_EXTRA adds hub-only cards whose primary menu home is
// another domain (color-by-answer lives under "להדפסה"); LEARN_DESC gives a card a one-line subtitle.
const LEARN_DOMAIN = MENU_DOMAINS.find(d => d.id === 'learn')
const SECTION_TITLES = { '/math': 'מתמטיקה לפי כיתה', '/english': 'אנגלית ושפות' }
const MATH_GRADES = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ז׳', 'ח׳', 'ט׳', 'י׳', 'י״א', 'י״ב']
const LEARN_EXTRA = {
  '/math': [{ to: '/printables/color-by-answer', label: 'צביעה לפי תשובה', icon: '🎨' }],
  '/letters': [{ to: '/words/synonyms', label: 'מילים נרדפות', icon: '🟰' }],
}
const LEARN_DESC = {
  '/signs': 'מכירים תמרורים, משחקים ומתרגלים לפי גיל',
  '/math': 'תרגול, מבחנים ודפי עבודה לכל כיתה',
  '/learn/multiplication-table': 'טבלה צבעונית ולוח הכפל להדפסה',
  '/learn/times-tables': 'אתגר הדקה: כמה תרגילים תספיקו?',
  '/learn/multiplication-game': 'מסלול שלבים מ-1 עד 10 עם כוכבים',
  '/printables/math-worksheets': 'חיבור, חיסור וכפל — להדפסה עם תשובות',
  '/printables/color-by-answer': 'פותרים תרגיל — וצובעים לפי התשובה',
  '/learn/gifted-test': 'אנלוגיות, סדרות, מטריצות וחשיבה',
  '/learn/psychometric-kids': 'חשיבה מילולית, כמותית וצורנית לפי גיל',
  '/learn/dictation': 'הורה מקריא או הקראה קולית — עם בדיקה',
  '/learn/reading': `${READING.length + GRADED_READING.length} קטעים עם שאלות לכיתות א׳–ח׳`,
  '/learn/flashcards': 'אנגלית, הפכים, לוח הכפל — או משלכם',
  '/typing': 'שיעורים, מבחן מהירות ומשחק הקלדה',
}
export const LEARN_SECTIONS = LEARN_DOMAIN.groups.map(g => ({
  id: g.to.replace(/^\//, ''),
  title: SECTION_TITLES[g.to] || g.title,
  icon: g.icon,
  to: g.to,
  items: [...g.items, ...(LEARN_EXTRA[g.to] || [])],
}))

export function LearnHub() {
  return <Page wide>
    <SEO title="לומדים — חשבון לפי כיתה, אותיות, קריאה ושפות לילדים" description="אזור הלמידה של עוגה בוגה: תרגילי חשבון לפי כיתה א׳–י״ב, לוח הכפל, אותיות וקריאה, הכתבה, אנגלית ושפות, הקלדה, מוזיקה ומדע — אונליין ולהדפסה, בחינם." path="/learn" />
    <Head emoji="🏫" h1="בית ספר: כל המקצועות, למורים ולתלמידים" sub="מערכת שעות למורים, מסלול לימוד אישי, וכל מקצוע לפי כיתה — אונליין ולהדפסה" />
    <nav className="ln-hub-jump" aria-label="קפיצה לנושא">{LEARN_SECTIONS.map(s => <a key={s.id} href={`#${s.id}`} className="ln-chip"><span aria-hidden="true">{s.icon}</span> {s.title}</a>)}</nav>
    <section className="ln-hub-sec" aria-labelledby="subjects-h">
      <div className="ln-hub-head"><h2 id="subjects-h"><span aria-hidden="true">📚 </span>שיעורים לפי מקצוע</h2></div>
      <ul className="ln-hub-grid">{SUBJECTS.map(x => <li key={x.key}><Link to={`/learn/${x.key}`} className="ln-hub-card">
        <span className="ln-hub-ico" aria-hidden="true">{x.emoji}</span>
        <span><b>{x.title}</b><small>{x.desc}</small></span>
      </Link></li>)}</ul>
    </section>
    {LEARN_SECTIONS.map(s => <section key={s.id} id={s.id} className="ln-hub-sec" aria-labelledby={`${s.id}-h`}>
      <div className="ln-hub-head">
        <h2 id={`${s.id}-h`}><span aria-hidden="true">{s.icon} </span>{s.title}</h2>
        <Link to={s.to} className="ln-hub-all">לכל העמוד ←</Link>
      </div>
      {s.to === '/math' && <nav className="ln-hub-grades" aria-label="מתמטיקה לפי כיתה"><Link to="/math/kindergarten" className="ln-chip">גן חובה</Link>{MATH_GRADES.map((l, i) => <Link key={l} to={`/math/grade-${i + 1}`} className="ln-chip">כיתה {l}</Link>)}</nav>}
      <ul className="ln-hub-grid">{s.items.map(it => <li key={it.to}><Link to={it.to} className="ln-hub-card">
        <span className="ln-hub-ico" aria-hidden="true">{it.icon}</span>
        <span><b>{it.label}</b>{LEARN_DESC[it.to] && <small>{LEARN_DESC[it.to]}</small>}</span>
      </Link></li>)}</ul>
    </section>)}
    <div className="mt-12"><SeoBody paragraphs={['כל מה שקשור ללמידה בעוגה בוגה מרוכז כאן: תרגילי חשבון ומתמטיקה לפי כיתה מכיתה א׳ ועד י״ב, לוח הכפל, אותיות בעברית ובאנגלית, הכתבה והבנת הנקרא, שפות, הקלדה עיוורת, מוזיקה ונושאים מעולם המדע והגאוגרפיה.', 'תרגול קצר וקבוע עובד טוב יותר מישיבה ארוכה פעם בשבוע. את רוב הכלים אפשר לפתוח בטלפון או במחשב, ורבים מהם אפשר גם להדפיס. הקטעים והרשימות נכתבו במיוחד לאתר, בכתיב מלא לפי כללי האקדמיה ללשון העברית.']} related={[{ label: 'דפי שורות לכתיבה', href: '/printables/lined-paper' }, { label: 'הכנה לכיתה א׳', href: '/classroom/first-grade' }]} /></div>
  </Page>
}

// ── /learn/dictation ───────────────────────────────
function DictationPrint({ title, words, name, sentence }) {
  return <>
    <article className="buga-flow ln-print" dir="rtl"><h2>הכתבה: {title}</h2>
      <div className="meta"><span>שם: {name || '__________________'}</span><span>תאריך: ____________</span><span>הצלחתי: ____ מתוך {words.length}</span></div>
      <ol className="lines">{words.map((w, i) => <li key={i}>&nbsp;</li>)}</ol>
      {sentence && <><p className="mt-3"><b>משפט הכתבה:</b></p><div className="write" /><div className="write mb-12" /></>}</article>
    <article className="buga-flow ln-print" dir="rtl"><h2>למבוגר שמקריא — {title}</h2>
      <p>מקריאים כל מילה פעמיים, בקצב רגוע. בסוף בודקים יחד ומסמנים ✓ ליד כל מילה נכונה.</p>
      <ol className="key">{words.map((w, i) => <li key={i}>{w}</li>)}</ol>
      {sentence && <p className="mt-3"><b>משפט הכתבה:</b> {sentence}</p>}</article>
  </>
}
// Practice sheets for the grade 4 lists (one per spelling mistake), then one answer page for the adult.
function SpellingSheets({ lists, name }) {
  return <>
    {lists.map(d => <article key={d.id} className="buga-flow ln-print" dir="rtl"><h2>דף תרגול: {d.title}</h2>
      <div className="meta"><span>שם: {name || '__________________'}</span><span>תאריך: ____________</span></div>
      <p><b>כדאי לזכור:</b> {d.tip}</p>
      <h3>1. משלימים במילים: {d.bank.join(' / ')}</h3>
      <ol className="gaps">{d.words.map(w => <li key={w}>{w.replace(d.gap, '___')}</li>)}</ol>
      <h3>2. ממיינים את המילים לטבלה</h3>
      <table className="sort"><thead><tr>{d.bank.map(b => <th key={b}>{b}</th>)}</tr></thead><tbody><tr>{d.bank.map(b => <td key={b} />)}</tr></tbody></table>
      <h3>3. בוחרים שלוש מילים וכותבים משפט עם כל מילה</h3>
      <div className="write" /><div className="write" /><div className="write" />
      <h3>4. משפט הכתבה (מבוגר מקריא)</h3>
      <div className="write" /><div className="write mb-12" /></article>)}
    <article className="buga-flow ln-print" dir="rtl"><h2>תשובות ומשפטי הכתבה — למבוגר</h2>
      {lists.map(d => <div key={d.id} className="qs"><h3>{d.title}</h3>
        <p>{d.bank.map(b => `${b}: ${d.words.filter(w => w.match(d.gap)[0] === b).join(', ')}`).join(' | ')}</p>
        <p><b>משפט:</b> {d.sentence}</p></div>)}</article>
  </>
}
const EN_FAQ = [
  { q: 'איך עושים הכתבה באנגלית בבית?', a: 'בוחרים רשימה לפי הכיתה. במצב ״הקראה קולית״ המכשיר מקריא כל מילה באנגלית, הילד מקליד ובסוף רואים מה נכון. אפשר גם שהורה יקריא, או להדפיס דף הכתבה עם דף תשובות.' },
  { q: 'אפשר להכניס את המילים מהמחברת?', a: 'כן — בוחרים ״רשימה משלי״ וכותבים את המילים באנגלית, כל מילה בשורה או עם פסיק. עד 30 מילים.' },
  { q: 'הבדיקה מבחינה בין אותיות גדולות לקטנות?', a: 'לא. בהכתבה בודקים את האיות, ולכן cat ו־Cat נחשבות אותה תשובה.' },
]
// English spelling lists (/learn/dictation/english) use the same screen, with an English voice,
// left-to-right typing and case-insensitive checking.
export function DictationEnglish() { return <Dictation lang="en" /> }
export function Dictation({ lang = 'he' }) {
  const en = lang === 'en', LISTS = en ? DICTATION_EN : DICTATION, VOICE = en ? 'en-US' : 'he-IL'
  const same = (a, b) => en ? a.trim().toLowerCase() === b.trim().toLowerCase() : plainWord(a) === plainWord(b)
  const [listId, setListId] = useState(LISTS[0].id)
  const [custom, setCustom] = useState('')
  const [mode, setMode] = useState('parent')
  const [mix, setMix] = useState(true)
  const [run, setRun] = useState(null) // { words, i, answers }
  const [typed, setTyped] = useState('')
  const [voiceOk, setVoiceOk] = useState(false)
  const [printing, setPrinting] = useState(null)
  const [sheets, setSheets] = useState(null) // grade 4 lists to print as practice sheets
  const [name, setName] = useState('')
  const inputRef = useRef(null)
  const toolRef = useRef(null)
  useEffect(() => { hasVoice(VOICE).then(setVoiceOk) }, [VOICE])
  const list = LISTS.find(d => d.id === listId)
  const customWords = custom.split(/[\n,،]+/).map(w => w.trim()).filter(Boolean).slice(0, 30)
  const words = listId === 'custom' ? customWords : list.words
  const title = listId === 'custom' ? 'הרשימה שלי' : list.title
  const start = () => { if (!words.length) return; const w = mix ? shuffle(words) : words; setRun({ words: w, i: 0, answers: [] }); setTyped(''); if (mode === 'voice') speak(w[0], VOICE) }
  const cur = run && run.words[run.i]
  const done = run && run.i >= run.words.length
  useEffect(() => { if (run && !done && mode === 'voice') inputRef.current?.focus() }, [run, done, mode])
  const next = () => {
    const answers = mode === 'voice' ? [...run.answers, typed.trim()] : run.answers
    const i = run.i + 1
    setRun({ ...run, i, answers }); setTyped('')
    if (mode === 'voice' && i < run.words.length) setTimeout(() => speak(run.words[i], VOICE, { user: false }), 250)
  }
  const right = done && mode === 'voice' ? run.words.filter((w, i) => same(w, run.answers[i] || '')).length : 0
  const faq = [
    { q: 'איך עושים הכתבה בבית?', a: 'בוחרים רשימה, ההורה מקריא כל מילה פעמיים והילד כותב בדף. בסוף פותחים את רשימת המילים ובודקים יחד. אפשר להדפיס דף הכתבה עם שורות ממוספרות ודף תשובות נפרד להורה.' },
    { q: 'הקול במכשיר מבטא מילה לא נכון — מה עושים?', a: 'הקראה קולית משתמשת בקול של המכשיר, ובעברית בלי ניקוד הוא טועה לפעמים בהגייה. לכן מצב "הורה מקריא" הוא ברירת המחדל, ובמצב הקולי תמיד אפשר לבקש מהורה לעזור.' },
    { q: 'אפשר להכניס את המילים מהמחברת?', a: 'כן — בוחרים "רשימה משלי" וכותבים את המילים, כל מילה בשורה או מופרדות בפסיק. עד 30 מילים.' },
    { q: 'אילו מילים מתאימות להכתבה בכיתה ד׳?', a: 'בוחרים מילים לפי סוג הטעות שחוזרת אצל הילד: ט או ת, כּ או ק, ח או כ, א או ע, ו או וו ואותיות סופיות. בעמוד יש רשימה של 12 מילים לכל סוג טעות, עם משפט הכתבה ודף תרגול להדפסה. עדיף לתרגל סוג אחד בכל שבוע.' },
  ]
  return <Page>
    {en ? <SEO title="הכתבה באנגלית אונליין — מילים לכיתות ג׳–ו׳ עם הקראה ובדיקה" description="הכתבה באנגלית לילדים: 14 רשימות מילים לכיתות ג׳–ו׳ או רשימה משלכם. הקראה באנגלית במכשיר, הקלדה ובדיקה אוטומטית, או דף הכתבה להדפסה עם תשובות." path="/learn/dictation/english" structuredData={faqSchema(EN_FAQ)} />
      : <SEO title="הכתבה אונליין לילדים — תרגול הכתבה עם בדיקה ודף להדפסה" description="תרגול הכתבה לכיתות א׳–ד׳: רשימות מוכנות (ט/ת, כ/ק, א/ע, ח/כ, אותיות סופיות) או רשימה משלכם. לכיתה ד׳: מילים, משפט הכתבה ודף תרגול לכל סוג של שגיאת כתיב. הקראה, בדיקה והדפסה." path="/learn/dictation" structuredData={faqSchema(faq)} />}
    <Head emoji={en ? '🇬🇧' : '✍️'} h1={en ? 'הכתבה באנגלית' : 'הכתבה'} sub={en ? 'Dictation — שומעים מילה באנגלית, כותבים, ובסוף בודקים' : 'בוחרים רשימה — ההורה מקריא, הילד כותב, ובסוף בודקים יחד'} crumb={en ? 'הכתבה באנגלית' : 'הכתבה'} />
    <p className="mb-4 text-center">{en ? <Link to="/learn/dictation" className="underline">להכתבה בעברית ←</Link> : <Link to="/learn/dictation/english" className="underline">🇬🇧 חדש: הכתבה באנגלית ←</Link>}</p>
    {!en && <p className="mb-4 text-center"><a href="#grade-4" className="underline">הכתבה לכיתה ד׳: רשימות לפי סוג הטעות ודפי תרגול ↓</a></p>}
    <div ref={toolRef} className="scroll-mt-24" />
    {!run && <div className="ln-box space-y-4">
      <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="רשימה">
        {LISTS.map(d => <Chip key={d.id} on={listId === d.id} onClick={() => setListId(d.id)}>{d.title} <small className="opacity-70">· {d.grade}</small></Chip>)}
        <Chip on={listId === 'custom'} onClick={() => setListId('custom')}>📝 רשימה משלי</Chip>
      </div>
      {listId === 'custom'
        ? <textarea className="ln-ta" value={custom} onChange={e => setCustom(e.target.value)} placeholder={'כותבים את המילים מהמחברת — כל מילה בשורה או עם פסיק'} aria-label="המילים שלי" />
        : <p className="text-center text-lg">{list.words.join(' · ')}</p>}
      {list?.sentence && <p className="text-center"><b>משפט הכתבה:</b> {list.sentence}</p>}
      <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="איך מקריאים">
        <Chip on={mode === 'parent'} onClick={() => setMode('parent')}>👩 הורה מקריא</Chip>
        <Chip on={mode === 'voice'} onClick={() => setMode('voice')} disabled={!voiceOk} title={voiceOk ? '' : en ? 'אין במכשיר קול באנגלית' : 'אין במכשיר קול בעברית'}>🔊 הקראה קולית והקלדה</Chip>
        <Chip on={mix} onClick={() => setMix(!mix)}>🔀 סדר מעורבב</Chip>
      </div>
      {mode === 'voice' && <p className="text-center text-sm text-[var(--muted-foreground)]">הקול של המכשיר לפעמים מבטא לא מדויק מילים בלי ניקוד. אם משהו נשמע מוזר — עדיף שהורה יקריא.</p>}
      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" className="ln-btn go" onClick={start} disabled={!words.length}>▶ מתחילים ({words.length} מילים)</button>
        <button type="button" className="ln-btn alt" onClick={() => setPrinting(mix ? shuffle(words) : words)} disabled={!words.length}>🖨️ דף הכתבה להדפסה</button>
      </div>
    </div>}
    {run && !done && <div className="ln-box text-center">
      <p className="font-bold">מילה {run.i + 1} מתוך {run.words.length}</p>
      <div className="ln-bar my-3"><i style={{ width: `${(run.i / run.words.length) * 100}%` }} /></div>
      {mode === 'parent'
        ? <><p className="text-[var(--muted-foreground)]">להורה: הקריאו את המילה פעמיים</p><div className="ln-big">{cur}</div>
          <div className="flex flex-wrap justify-center gap-3">{voiceOk && <button type="button" className="ln-btn alt" onClick={() => speak(cur, VOICE)}>🔊 השמעה</button>}<button type="button" className="ln-btn go" onClick={next}>הבאה ◀</button></div></>
        : <form onSubmit={e => { e.preventDefault(); next() }} className="space-y-4">
          <button type="button" className="ln-btn alt" onClick={() => speak(cur, VOICE)}>🔊 שמיעה שוב</button>
          <div><input ref={inputRef} className="ln-input" value={typed} onChange={e => setTyped(e.target.value)} dir={en ? 'ltr' : 'rtl'} lang={en ? 'en' : 'he'} autoComplete="off" autoCorrect="off" spellCheck={false} aria-label="מה שמעתם?" placeholder="מקלידים כאן" /></div>
          <button type="submit" className="ln-btn go">הבאה ◀</button>
        </form>}
      <button type="button" className="mt-4 underline" onClick={() => setRun(null)}>יציאה</button>
    </div>}
    {done && <div className="ln-box text-center space-y-4">
      <h2 className="text-3xl font-black">{mode === 'voice' ? `${right} מתוך ${run.words.length} נכונות` : 'סיימנו! עכשיו בודקים'}</h2>
      {mode === 'voice'
        ? <ol className="text-right inline-block text-lg">{run.words.map((w, i) => { const ok = same(w, run.answers[i] || ''); return <li key={i}>{ok ? '✅' : '❌'} <b>{w}</b>{!ok && <span className="text-[var(--muted-foreground)]"> — כתבת: {run.answers[i] || '(ריק)'}</span>}</li> })}</ol>
        : <ol className="text-right inline-block text-2xl font-bold leading-relaxed">{run.words.map((w, i) => <li key={i}>{w}</li>)}</ol>}
      <div className="flex flex-wrap justify-center gap-3"><button type="button" className="ln-btn go" onClick={start}>🔁 שוב</button><button type="button" className="ln-btn alt" onClick={() => setRun(null)}>רשימה אחרת</button></div>
    </div>}
    {printing && <PrintPreview title={`הכתבה — ${title}`} onClose={() => setPrinting(null)}>
      <DictationPrint title={title} words={printing} name={name} sentence={list?.sentence} />
    </PrintPreview>}
    {sheets && <PrintPreview title={sheets.length > 1 ? 'דפי תרגול כתיב לכיתה ד׳' : `דף תרגול — ${sheets[0].title}`} onClose={() => setSheets(null)}>
      <SpellingSheets lists={sheets} name={name} />
    </PrintPreview>}
    {!run && <div className="mx-auto mt-3 max-w-xs"><input className="ln-input !text-base" value={name} maxLength={16} onChange={e => setName(e.target.value)} placeholder="שם לדף ההדפסה (לא חובה)" aria-label="שם לדף ההדפסה" /></div>}
    {!en && !run && <section id="grade-4" className="mt-12 scroll-mt-24" aria-labelledby="grade-4-h">
      <h2 id="grade-4-h" className="text-center text-3xl">הכתבה לכיתה ד׳ — רשימות מילים לפי סוג הטעות</h2>
      <p className="my-3 text-center">בודקים איזו טעות חוזרת במחברת, ומתרגלים דווקא אותה. לכל סוג טעות יש 12 מילים, משפט הכתבה ודף תרגול עם תשובות.</p>
      <div className="mb-5 text-center"><button type="button" className="ln-btn" onClick={() => setSheets(DICTATION_G4)}>🖨️ כל {DICTATION_G4.length} דפי התרגול</button></div>
      <div className="grid gap-4 sm:grid-cols-2">{DICTATION_G4.map(d => <div key={d.id} className="ln-box space-y-2">
        <h3 className="text-xl font-black">{d.title}</h3>
        <p className="text-lg">{d.words.join(' · ')}</p>
        <p><b>משפט הכתבה:</b> {d.sentence}</p>
        <p className="text-sm"><b>כדאי לזכור:</b> {d.tip}</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="ln-chip" aria-label={`להכתבה: ${d.title}`} onClick={() => { setListId(d.id); toolRef.current?.scrollIntoView({ behavior: 'smooth' }) }}>✍️ להכתבה</button>
          <button type="button" className="ln-chip" aria-label={`דף תרגול להדפסה: ${d.title}`} onClick={() => setSheets([d])}>🖨️ דף תרגול</button>
        </div>
      </div>)}</div>
    </section>}
    <div className="mt-12"><SeoBody paragraphs={['הכתבה היא אחת הדרכים הטובות לחזק כתיב: הילד שומע מילה, חושב איך היא נכתבת וכותב אותה בעצמו. הרשימות כאן בנויות לפי הנושאים שמתרגלים בבית הספר — אותיות שנשמעות דומה (ט/ת, כ/ק, א/ע, ח/כ, ס/שׂ, ו/ב) ואותיות סופיות.', 'כל המילים כתובות בכתיב מלא לפי כללי האקדמיה ללשון העברית. אפשר גם להכניס את רשימת המילים מהמחברת ולתרגל בדיוק את מה שהמורה ביקשה.', 'במצב "הורה מקריא" המילה מופיעה בגדול על המסך, וההורה מקריא אותה. במצב הקולי המכשיר מקריא, הילד מקליד, ובסוף מקבלים תוצאה עם התיקונים.']} faq={faq} related={[{ label: 'הבנת הנקרא', href: '/learn/reading' }, { label: 'חוברת שגיאות כתיב', href: '/booklets/spelling' }, { label: 'דפי שורות להדפסה', href: '/printables/lined-paper' }, { label: 'כרטיסיות לימוד', href: '/learn/flashcards' }]} /></div>
  </Page>
}

// ── /learn/reading ───────────────────────────────
// Short passages (learnData READING) + graded passages for grades 2–6 (readingGrades.js).
const ALL_READING = [...READING, ...GRADED_READING]
const GRADE_LEVELS = Object.keys(READING_GRADE_PAGES).map(Number).sort((a, b) => a - b)
const GRADE_LETTER = { 1: 'א׳', 2: 'ב׳', 3: 'ג׳', 4: 'ד׳', 5: 'ה׳', 6: 'ו׳', 7: 'ז׳', 8: 'ח׳' }
const GRADE_SPAN = `${GRADE_LETTER[GRADE_LEVELS[0]]}–${GRADE_LETTER[GRADE_LEVELS[GRADE_LEVELS.length - 1]]}`
// Passages per grade page, as a range (the grade pages are not all the same size).
const PER_GRADE = (n => `${Math.min(...n)}–${Math.max(...n)}`)(GRADE_LEVELS.map(g => GRADED_READING.filter(r => r.level === g).length))
// Older short passages that fit a grade page as extra practice (by their grade label).
const SHORT_FOR = { 1: ['א׳–ב׳'], 2: ['א׳–ב׳', 'ב׳–ג׳'], 3: ['ב׳–ג׳', 'ג׳–ד׳'], 4: ['ג׳–ד׳'] }
const opensOf = r => Array.isArray(r.open) ? r.open : [[r.open, null]]
// Every string of a passage (text, questions, options, model answers) — what the nikud toggle vocalizes.
const readingStrings = r => [r.title, ...r.text, ...r.q.flatMap(([q, o]) => [q, ...o]), ...opensOf(r).flatMap(([q, a]) => (a ? [q, a] : [q]))]
// Nikud toggle: vocalizes the given passages through the site's nakdan (Dicta) once switched on.
// Returns v(s) → the vocalized string when ready (the original until then) and the load state.
function useNikud(list, on) {
  const [res, setRes] = useState({ key: '', map: null, state: 'idle' })
  const key = list.map(r => r.slug).join('|')
  useEffect(() => {
    if (!on || res.key === key) return undefined
    let alive = true
    vocalizeAll(list.flatMap(readingStrings)).then(map => { if (alive) setRes({ key, map, state: 'ready' }) }).catch(() => { if (alive) setRes({ key, map: null, state: 'error' }) })
    return () => { alive = false }
  }, [on, key]) // eslint-disable-line react-hooks/exhaustive-deps
  const ready = on && res.key === key && res.map
  return { v: s => (ready ? res.map.get(s) || s : s), state: !on ? 'off' : res.key === key ? res.state : 'loading' }
}
const NIKUD_NOTE = 'הניקוד נוסף אוטומטית (באדיבות מפעל דיקטה) ויכול לטעות במילים בודדות.'
const qCount = r => r.q.length + opensOf(r).length
const gradeHref = g => `/learn/reading/grade-${g}`

function ReadingPrint({ r, v = s => s, answers = true, words = null }) {
  const opens = opensOf(r)
  return <>
    <article className="buga-flow ln-print" dir="rtl" {...qrOffer('reading', `/learn/reading/${r.slug}`)}><h2>{v(r.title)}</h2>
      <div className="meta"><span>שם: __________________</span><span>תאריך: ____________</span><span>{r.kind}{r.grade ? ` · כיתה ${r.grade}` : ''}</span><span>ציון: ______</span></div>
      <div className="txt">{r.text.map((p, i) => <p key={i}>{v(p)}</p>)}</div>
      {words?.length > 0 && <p className="mt-2 text-sm"><b>מילון:</b> {words.map(([w, m]) => `${w} — ${m}`).join(' · ')}</p>}
      <h3>שאלות</h3>
      <ol className="qs">{r.q.map(([q, opts]) => <li key={q}><b>{v(q)}</b><ul>{opts.map(o => <li key={o}>☐ {v(o)}</li>)}</ul></li>)}
        {opens.map(([q]) => <li key={q}><b>{v(q)}</b><div className="write" /><div className="write" />{r.level >= 4 && <div className="write" />}</li>)}</ol></article>
    {answers && <article className="buga-flow ln-print" dir="rtl"><h2>תשובות — {r.title}</h2>
      <ol>{r.q.map(([q, opts, c]) => <li key={q}>{q} <b>{opts[c]}</b></li>)}
        {opens.map(([q, a]) => <li key={q}>{q} {a ? <><br /><i>תשובה אפשרית: {a}</i></> : <i>(תשובה פתוחה)</i>}</li>)}</ol></article>}
  </>
}
// Print options shared by a single passage and the grade booklet.
function PrintChoices({ nikud, setNikud, answers, setAnswers, state }) {
  return <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
    <Chip on={nikud} onClick={() => setNikud(!nikud)}>🔤 עם ניקוד</Chip>
    <Chip on={answers} onClick={() => setAnswers(!answers)}>✅ עם דף תשובות</Chip>
    {state === 'loading' && <span role="status">מנקדים…</span>}
    {state === 'error' && <span role="alert">הניקוד לא זמין כרגע — אפשר להדפיס בלי ניקוד.</span>}
  </div>
}

// One passage with its questions, solved on screen. Reset with `key` when the passage changes.
// A passage's own dictionary (r.words: [[word, meaning]]): its words are marked in the text — a tap shows the
// meaning — and listed under it. The visitor can turn it off; the choice is remembered on this device.
const DICT_KEY = 'ugabuga:reading-dictionary'
const readDict = () => { try { return localStorage.getItem(DICT_KEY) !== 'off' } catch { return true } }
const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
function DictText({ text, words, onPick }) {
  if (!words?.length) return text
  // Hebrew words may carry a one- or two-letter prefix (ו, ה, ב, ל, מ, ש, כ).
  const re = new RegExp(`(^|[^\\u0590-\\u05FFA-Za-z])((?:[והבלמשכ]{0,2})(?:${words.map(([w]) => escapeRe(w)).join('|')}))(?=[^\\u0590-\\u05FFA-Za-z]|$)`, 'g')
  const out = []
  let last = 0
  for (const m of text.matchAll(re)) {
    const start = m.index + m[1].length
    out.push(text.slice(last, start))
    const hit = m[2], entry = words.find(([w]) => hit.endsWith(w))
    out.push(<button key={start} type="button" className="ln-dict-word" onClick={() => onPick(entry)}>{hit}</button>)
    last = start + hit.length
  }
  out.push(text.slice(last))
  return out
}
function DictBox({ words, picked, onClose }) {
  return <div className="mt-3 rounded-2xl border-2 border-sky-200 bg-sky-50 p-3">
    {picked && <p className="mb-2 rounded-xl bg-white p-2 text-lg" role="status"><b>{picked[0]}</b> — {picked[1]} <button type="button" className="mr-2 text-sm underline" onClick={onClose}>סגירה</button></p>}
    <b>📖 מילון הקטע</b>
    <ul className="mt-1 grid gap-x-6 sm:grid-cols-2">{words.map(([w, m]) => <li key={w}><b>{w}</b> — {m}</li>)}</ul>
  </div>
}

export function ReadingExercise({ r, headingLevel = 2 }) {
  const [picks, setPicks] = useState({})
  const [checked, setChecked] = useState(false)
  const [big, setBig] = useState(false)
  const [showAns, setShowAns] = useState(false)
  const [printing, setPrinting] = useState(false)
  const [shown, setShown] = useState({}) // projection: answers the teacher revealed, one question at a time
  const [nikud, setNikud] = useState(r.level === 1)
  const [answersOn, setAnswersOn] = useState(true)
  const [dictOn, setDictOn] = useState(true), [picked, setPicked] = useState(null)
  useEffect(() => { setDictOn(readDict()) }, [])
  const toggleDict = () => setDictOn(on => { try { localStorage.setItem(DICT_KEY, on ? 'off' : 'on') } catch { /* storage blocked */ } setPicked(null); return !on })
  const dict = dictOn && r.words?.length ? r.words : null
  const { v, state: nikudState } = useNikud([r], nikud)
  const { on: teacher } = usePresentMode()
  const opens = opensOf(r)
  const score = r.q.filter((q, i) => picks[i] === q[2]).length
  const H = headingLevel === 2 ? 'h2' : 'h3'
  const qr = useQrLanding()
  return <>
    {qr?.get('show') === 'answers' && <QrAnswers title={`✅ התשובות של הדף: ${r.title}`} note="בדקו מול מה שסימנתם על הדף. את הקטע והשאלות אפשר לפתור גם כאן למטה."><ol className="list-decimal space-y-2 pr-6">{r.q.map(([q, opts, c]) => <li key={q}>{q}<br /><b>{opts[c]}</b></li>)}{opens.map(([q, a]) => <li key={q}>{q}<br />{a ? <><b>תשובה אפשרית:</b> {a}</> : <i>תשובה פתוחה, כל נימוק טוב מתקבל</i>}</li>)}</ol></QrAnswers>}
    <div className="mb-3 flex flex-wrap justify-center gap-2"><Chip on={big} onClick={() => setBig(!big)}>🔍 אותיות גדולות</Chip><Chip on={nikud} onClick={() => setNikud(!nikud)}>🔤 עם ניקוד</Chip>{r.words?.length > 0 && <Chip on={dictOn} onClick={toggleDict}>📖 מילון {dictOn ? 'מופעל' : 'כבוי'}</Chip>}<button type="button" className="ln-chip" onClick={() => setPrinting(true)}>🖨️ להדפסה עם דף תשובות</button></div>
    {nikudState === 'loading' && <p className="mb-2 text-center" role="status">מנקדים את הקטע…</p>}
    {nikudState === 'error' && <p className="mb-2 text-center" role="alert">הניקוד לא זמין כרגע. נסו שוב בעוד רגע.</p>}
    {nikudState === 'ready' && <p className="mb-2 text-center text-sm text-[var(--muted-foreground)]">{NIKUD_NOTE}</p>}
    <div className={`ln-box ln-text ${big ? 'is-big' : ''}`}>{r.text.map((p, i) => <p key={i}>{dict && !nikud ? <DictText text={p} words={dict} onPick={setPicked} /> : v(p)} <SpeakButton text={p} say={r.say && applySay(p, r.say)} chain="passage" label={`השמעת פסקה ${i + 1}`} className="!min-h-[30px] !min-w-[30px] !text-base align-middle" /></p>)}</div>
    {dict && <DictBox words={dict} picked={picked} onClose={() => setPicked(null)} />}
    <H className="mt-8 mb-3 text-2xl font-black">שאלות</H>
    <div className="space-y-3">{r.q.map(([q, opts, c], i) => <div key={q} className="ln-q"><b>{i + 1}. {v(q)}</b> <SpeakButton text={q} say={r.say && applySay(q, r.say)} label="השמעת השאלה" className="!min-h-[30px] !min-w-[30px] !text-base align-middle" />
      {opts.map((o, j) => <button key={o} type="button" aria-pressed={picks[i] === j} disabled={checked} onClick={() => setPicks(p => ({ ...p, [i]: j }))}
        className={`ln-opt ${(checked || shown[i]) && j === c ? 'is-right' : ''} ${checked && picks[i] === j && j !== c ? 'is-wrong' : ''}`}>{v(o)}</button>)}
      {teacher && !checked && <button type="button" className="ln-chip mt-2" onClick={() => setShown(s => ({ ...s, [i]: !s[i] }))}>{shown[i] ? '🙈 הסתרת התשובה' : '👁️ חשיפת התשובה'}</button>}</div>)}
      {opens.map(([q, a], k) => <div key={q} className="ln-q"><b>{r.q.length + k + 1}. {v(q)}</b><textarea className="ln-ta mt-2" aria-label={`תשובה פתוחה ${k + 1}`} placeholder="כותבים כאן או בדף" />
        {a && (showAns || teacher) && <p className="mt-2 rounded-xl bg-[#e7f8e4] p-2"><b>תשובה אפשרית:</b> <span data-answer>{a}</span></p>}</div>)}
    </div>
    <div className="mt-5 text-center">{checked
      ? <><p className="text-2xl font-black" role="status">{score} מתוך {r.q.length} בשאלות הסגורות {score === r.q.length ? '🌟' : ''}</p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">{opens.some(o => o[1]) && <button type="button" className="ln-btn go" onClick={() => setShowAns(!showAns)}>{showAns ? 'הסתרת התשובות הפתוחות' : '💡 הצגת תשובות לשאלות הפתוחות'}</button>}
          <button type="button" className="ln-btn alt" onClick={() => { setPicks({}); setChecked(false); setShowAns(false) }}>🔁 לנסות שוב</button></div></>
      : <button type="button" className="ln-btn go" disabled={Object.keys(picks).length < r.q.length} onClick={() => setChecked(true)}>✓ בדיקה</button>}</div>
    {printing && <PrintPreview title={r.title} onClose={() => setPrinting(false)}><div className="no-print"><PrintChoices nikud={nikud} setNikud={setNikud} answers={answersOn} setAnswers={setAnswersOn} state={nikudState} /></div><ReadingPrint r={r} v={v} answers={answersOn} words={dict} /></PrintPreview>}
  </>
}

const READING_FAQ = [
  { q: 'איך יודעים איזה קטע מתאים לילד?', a: 'מתחילים בעמוד של הכיתה שבה הילד לומד. אם הקטע ארוך או קשה מדי — עוברים לכיתה אחת למטה, ואם הוא קל מדי — לכיתה אחת למעלה. העיקר שהילד יצליח לקרוא את הקטע עד הסוף בלי להתייאש.' },
  { q: 'מה ההבדל בין שאלה סגורה לשאלה פתוחה?', a: 'בשאלה סגורה (אמריקאית) בוחרים תשובה מתוך ארבע. בשאלה פתוחה כותבים תשובה במילים שלכם — לפעמים צריך להסיק משהו שלא כתוב במפורש, לנמק או להביע דעה.' },
  { q: 'אפשר להדפיס את הקטעים?', a: 'כן. בכל קטע יש כפתור "להדפסה", ובכל עמוד כיתה אפשר להדפיס את כל הקטעים יחד כחוברת — עם דף תשובות להורה או למורה, כולל תשובות אפשריות לשאלות הפתוחות.' },
  { q: 'הקטעים מתאימים לתוכנית הלימודים?', a: 'הקטעים נכתבו במיוחד לאתר, ואורכם ורמת השפה שלהם מותאמים לכל שכבת גיל. סוגי השאלות — איתור מידע, פירוש מילים, הסקת מסקנות ונימוק — הם סוגי השאלות המקובלים בתרגול הבנת הנקרא בבית הספר.' },
]
export function ReadingIndex() {
  return <Page>
    <SEO title={`הבנת הנקרא — קטעים עם שאלות לכיתות ${GRADE_SPAN}, אונליין ולהדפסה`} description={`הבנת הנקרא לילדים: ${ALL_READING.length} קטעים מקוריים — סיפורים, משלים, קטעי מידע וטקסט טיעון — עם שאלות סגורות ופתוחות ודף תשובות. מחולק לפי כיתות ${GRADE_SPAN}, אונליין ולהדפסה.`} path="/learn/reading" structuredData={faqSchema(READING_FAQ)} />
    <Head emoji="📖" h1="הבנת הנקרא" sub="קוראים קטע ועונים על שאלות — על המסך או על הדף" crumb="הבנת הנקרא" />
    <QuickAnswer q="איפה מוצאים קטעי הבנת הנקרא עם שאלות בחינם?" a={<>כאן: {ALL_READING.length} קטעים מקוריים לכיתות {GRADE_SPAN} — סיפורים, משלים, קטעי מידע וטקסט טיעון — עם שאלות סגורות ופתוחות ודף תשובות. פותרים על המסך עם בדיקה מיידית, או מדפיסים חוברת לכל כיתה. בלי הרשמה ובלי תשלום.</>} rows={[['כיתות', `${GRADE_SPAN} (${PER_GRADE} קטעים לכל כיתה) + קטעים קצרים לכיתות א׳–ד׳`], ['סוגי שאלות', 'איתור מידע, פירוש מילים, הסקת מסקנות, נימוק ודעה'], ['איך עובדים', 'אונליין עם בדיקה, או הדפסה כחוברת עם דף תשובות'], ['מחיר', 'חינם, בלי הרשמה']]} updated="2026-10-21" />
    <p className="text-lg leading-relaxed mb-6">תרגול הבנת הנקרא לפי כיתה: בכל עמוד {PER_GRADE} קטעים באורך ובאוצר המילים שמתאימים לשכבה, עם שאלות סגורות, שאלות פתוחות ושאלות הסקה — ודף תשובות להדפסה.</p>
    <h2 className="mb-3 text-3xl font-black">בוחרים כיתה</h2>
    <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">{GRADE_LEVELS.map(g => <Link key={g} to={gradeHref(g)} className="ln-box card-lift text-center"><div className="text-3xl font-black">כיתה {GRADE_LETTER[g]}</div><small>{GRADED_READING.filter(r => r.level === g).length} קטעים עם שאלות</small></Link>)}</div>
    <p className="ln-box mt-6 text-lg">🪜 ילדים ברמות שונות באותה כיתה? <Link to="/learn/reading/nine-levels" className="font-bold underline">סיפור אחד בתשע רמות קריאה</Link>: רמה לכל ילד, ושיחה אחת לכולם.</p>
    <p className="ln-box mt-4 text-lg">🎓 לכיתות ה׳–י״ב ולבגרות: <Link to="/unseen" className="font-bold underline">אנסין — תרגול באנגלית ובעברית</Link>, עם שאלות אמריקאיות, הסבר לכל תשובה וטיימר.</p>
    <p className="ln-box mt-4 text-lg">🇬🇧 רוצים לתרגל קריאה באנגלית? <Link to="/en/reading-comprehension" className="font-bold underline">הבנת הנקרא באנגלית</Link> — קטעים מקוריים עם שאלות, הסבר לכל תשובה ומילון קטן, מכיתה ג׳ ועד כיתה ט׳.</p>
    <h2 className="mt-10 mb-3 text-3xl font-black">כל הקטעים לפי כיתה</h2>
    {GRADE_LEVELS.map(g => <section key={g} className="mb-6"><h3 className="mb-2 text-xl font-bold"><Link to={gradeHref(g)} className="underline">כיתה {GRADE_LETTER[g]}</Link></h3>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{GRADED_READING.filter(r => r.level === g).map(r => <Link key={r.slug} to={`/learn/reading/${r.slug}`} className="ln-box card-lift text-right"><span aria-hidden="true">{r.emoji} </span><b>{r.title}</b><br /><small>{r.kind} · {qCount(r)} שאלות</small></Link>)}</div></section>)}
    <h2 className="mt-10 mb-3 text-3xl font-black">קטעים קצרים לכיתות א׳–ד׳</h2>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{READING.map(r => <Link key={r.slug} to={`/learn/reading/${r.slug}`} className="ln-box card-lift text-right"><div className="text-4xl" aria-hidden="true">{r.emoji}</div><h3 className="text-xl font-bold">{r.title}</h3><small>{r.kind} · כיתה {r.grade}</small></Link>)}</div>
    <div className="mt-12"><SeoBody paragraphs={['הבנת הנקרא היא היכולת לא רק לקרוא את המילים, אלא להבין מה כתוב — למצוא מידע, להבין מילים חדשות מתוך ההקשר, להסיק מסקנות ולהביע דעה מנומקת. כמו כל מיומנות, היא משתפרת בתרגול קצר וקבוע.', `בכל עמוד כיתה יש ${PER_GRADE} קטעים: סיפורים, משלים, קטעי מידע ובכיתות הגבוהות גם טקסט טיעון. אחרי כל קטע יש שאלות אמריקאיות ושאלות פתוחות, ואפשר לבדוק את התשובות על המסך או להדפיס את כל הקטעים כחוברת עם דף תשובות.`, 'כל הקטעים נכתבו במיוחד לאתר. בקטעי המידע הקפדנו על עובדות פשוטות ומבוססות, והמשלים הם סיפורים חדשים על בסיס משלים עתיקים ומוכרים.']} faq={READING_FAQ} related={[{ label: '10 טיפים לשיפור הבנת הנקרא', href: '/guides/reading-comprehension-tips' }, { label: 'הכתבה אונליין', href: '/learn/dictation' }, { label: 'הכנה למבחן מחוננים', href: '/learn/gifted-test' }, { label: 'סיפורים לפני השינה', href: '/stories' }]} /></div>
  </Page>
}

export function ReadingGrade({ grade }) {
  const g = Number(grade)
  const info = READING_GRADE_PAGES[g]
  const list = useMemo(() => GRADED_READING.filter(r => r.level === g), [g])
  const [cur, setCur] = useState(0)
  const [printAll, setPrintAll] = useState(false)
  const [bookNikud, setBookNikud] = useState(g === 1)
  const [bookAnswers, setBookAnswers] = useState(true)
  const book = useNikud(printAll ? list : [], printAll && bookNikud)
  if (!info) return <NotFound />
  const r = list[cur]
  const short = READING.filter(x => (SHORT_FOR[g] || []).includes(x.grade))
  const [lo, hi] = GRADE_WORDS[g]
  return <Page>
    <SEO title={info.seoTitle} description={info.seoDesc} path={gradeHref(g)} structuredData={faqSchema(info.faq)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, LEARN_CRUMB, { label: 'הבנת הנקרא', href: '/learn/reading' }, { label: `כיתה ${GRADE_LETTER[g]}` }]} />
    <h1 className="text-4xl sm:text-5xl text-center mb-2"><span aria-hidden="true">📖 </span>הבנת הנקרא כיתה {GRADE_LETTER[g]}</h1>
    <p className="text-center font-hand text-lg text-[var(--muted-foreground)] mb-4">{list.length} קטעים · {lo}–{hi} מילים בקטע · {list.reduce((s, x) => s + qCount(x), 0)} שאלות</p>
    <p className="text-lg leading-relaxed mb-5">{info.intro}</p>
    <div className="mb-4 flex flex-wrap justify-center gap-2" role="tablist" aria-label="בחירת קטע">{list.map((x, i) => <button key={x.slug} type="button" role="tab" aria-selected={i === cur} className="ln-chip" aria-pressed={i === cur} onClick={() => setCur(i)}>{x.emoji} {x.title}</button>)}</div>
    <div className="ln-box mb-3 text-center"><h2 className="text-3xl font-black">{r.emoji} {r.title}</h2><small>{r.kind} · {qCount(r)} שאלות · <Link className="underline" to={`/learn/reading/${r.slug}`}>לעמוד של הקטע</Link></small></div>
    <ReadingExercise key={r.slug} r={r} headingLevel={3} />
    <div className="ln-box mt-8 text-center">
      <h2 className="text-2xl font-black mb-2">🖨️ חוברת הבנת הנקרא לכיתה {GRADE_LETTER[g]}</h2>
      <p className="mb-3">כל {list.length} הקטעים עם השאלות, ובסוף כל קטע — דף תשובות להורה או למורה.</p>
      <button type="button" className="ln-btn go" onClick={() => setPrintAll(true)}>הדפסה או הורדה כ־PDF</button>
    </div>
    {printAll && <PrintPreview title={`הבנת הנקרא כיתה ${GRADE_LETTER[g]} — ${list.length} קטעים`} onClose={() => setPrintAll(false)}><div className="no-print"><PrintChoices nikud={bookNikud} setNikud={setBookNikud} answers={bookAnswers} setAnswers={setBookAnswers} state={book.state} /></div>{list.map(x => <ReadingPrint key={x.slug} r={x} v={book.v} answers={bookAnswers} />)}</PrintPreview>}
    {g === 2 && <p className="ln-box mt-6 text-center text-lg">🧭 <Link to="/learn/reading/mapping-grade-2" className="font-bold underline">מיפוי שפה וקריאה לכיתה ב׳</Link> — הברות, טקסטים קצרים מנוקדים, משימות שפה וטבלה כיתתית להדפסה.</p>}
    {(g === 3 || g === 4) && <p className="ln-box mt-6 text-center text-lg">📝 <Link to={`/learn/reading/language-test-grade-${g}`} className="font-bold underline">מבחן אמצע שנה בשפה לכיתה {GRADE_LETTER[g]}</Link> — הבנת הנקרא, לשון, הכתבה והבעה, עם מחוון וטבלת מיפוי כיתתית.</p>}
    {g >= 2 && g <= 6 && <p className="ln-box mt-6 text-center text-lg">📝 <Link to={`/learn/reading/test-grade-${g}`} className="font-bold underline">מבחן בהבנת הנקרא לכיתה {GRADE_LETTER[g]} עם מחוון</Link> — שלושה מבחנים להדפסה, 100 נקודות בכל אחד.</p>}
    {g >= 5 && <p className="ln-box mt-6 text-center text-lg">📝 אנסין לכיתה {GRADE_LETTER[g]}: <Link to={`/unseen/english/grade-${g}`} className="font-bold underline">באנגלית</Link>{g >= 7 && <> · <Link to={`/unseen/hebrew/grade-${g}`} className="font-bold underline">בעברית</Link></>} — עם הסבר לכל תשובה וטיימר.</p>}
    <h2 className="mt-10 mb-3 text-3xl font-black">מה מצופה בכיתה {GRADE_LETTER[g]}?</h2>
    <div className="space-y-3 text-lg leading-relaxed">{info.expect.map(p => <p key={p}>{p}</p>)}</div>
    <h2 className="mt-10 mb-3 text-2xl font-black">טיפים להורים</h2>
    <ul className="list-disc pr-6 space-y-1 text-lg">{info.tips.map(t => <li key={t}>{t}</li>)}</ul>
    {short.length > 0 && <><h2 className="mt-10 mb-3 text-2xl font-black">עוד קטעים קצרים לתרגול</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{short.map(o => <Link key={o.slug} to={`/learn/reading/${o.slug}`} className="ln-box card-lift text-right"><b>{o.emoji} {o.title}</b> <small>· {o.kind} · כיתה {o.grade}</small></Link>)}</div></>}
    <h2 className="mt-10 mb-3 text-2xl font-black">הבנת הנקרא לכיתות אחרות</h2>
    <div className="flex flex-wrap gap-2">{GRADE_LEVELS.filter(x => x !== g).map(x => <Link key={x} to={gradeHref(x)} className="ln-chip">כיתה {GRADE_LETTER[x]}</Link>)}</div>
    <div className="mt-12"><SeoBody paragraphs={info.body} faq={info.faq} related={[{ label: 'הבנת הנקרא — כל הכיתות', href: '/learn/reading' }, ...info.related]} /></div>
  </Page>
}

export function ReadingPage() {
  const { slug } = useParams()
  const r = ALL_READING.find(x => x.slug === slug)
  const others = useMemo(() => {
    if (!r) return []
    // The passages that FOLLOW this one in its level (wrapping around), so every passage points to different
    // neighbours and a reader can keep going passage after passage (it used to be the same first four for all).
    const level = ALL_READING.filter(x => (r.level ? x.level === r.level : !x.level))
    const at = level.findIndex(x => x.slug === slug)
    return [...level.slice(at + 1), ...level.slice(0, Math.max(at, 0))].slice(0, 4)
  }, [slug, r])
  if (!r) return <NotFound />
  const n = qCount(r)
  // Meta description: fixed head + a passage excerpt cut at a word boundary + the call to action (kept whole, ≤ ~155 chars).
  const descHead = `קטע הבנת הנקרא "${r.title}" (${r.kind}) לכיתה ${r.grade}`
  const descTail = `עם ${n} שאלות, דף תשובות ודף להדפסה.`
  const room = 155 - descHead.length - descTail.length - 5
  const cut = r.text[0].slice(0, Math.max(room, 0))
  const excerpt = room >= 25 ? (r.text[0].length > room ? cut.slice(0, cut.lastIndexOf(' ')) : cut).replace(/[\s,;:—–-]+$/, '') : ''
  const readingDesc = excerpt ? `${descHead}: ${excerpt}… ${descTail}` : `${descHead} ${descTail}`
  return <Page>
    <SEO title={`${r.title} — הבנת הנקרא לכיתה ${r.grade} עם שאלות`} description={readingDesc} path={`/learn/reading/${r.slug}`} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, LEARN_CRUMB, { label: 'הבנת הנקרא', href: '/learn/reading' }, ...(r.level ? [{ label: `כיתה ${GRADE_LETTER[r.level]}`, href: gradeHref(r.level) }] : []), { label: r.title }]} />
    <h1 className="text-4xl sm:text-5xl text-center mb-2"><span aria-hidden="true">{r.emoji} </span>{r.title}</h1>
    <p className="text-center font-hand text-lg text-[var(--muted-foreground)] mb-4">{r.kind} · כיתה {r.grade} · {n} שאלות</p>
    {others[0] && <p className="text-center mb-4 no-print"><Link to={`/learn/reading/${others[0].slug}`} className="underline font-bold">קטע הבא: {others[0].title} ←</Link></p>}
    <ReadingExercise key={r.slug} r={r} />
    {others[0] && <p className="mt-10 text-center"><Link to={`/learn/reading/${others[0].slug}`} className="inline-flex min-h-[48px] items-center justify-center rounded-2xl border-2 border-[var(--border)] bg-[var(--card)] px-6 py-3 text-lg font-black sketch-shadow-sm">הקטע הבא: {others[0].emoji} {others[0].title} ←</Link></p>}
    <h2 className="mt-8 mb-3 text-2xl font-black">עוד קטעים</h2>
    <div className="grid gap-3 sm:grid-cols-2">{others.map(o => <Link key={o.slug} to={`/learn/reading/${o.slug}`} className="ln-box text-right"><b>{o.emoji} {o.title}</b> <small>· {o.kind} · כיתה {o.grade}</small></Link>)}</div>
    <p className="mt-6 text-center">{r.level ? <Link className="underline font-bold" to={gradeHref(r.level)}>לכל הקטעים לכיתה {GRADE_LETTER[r.level]} ←</Link> : <Link className="underline font-bold" to="/learn/reading">לכל קטעי הבנת הנקרא ←</Link>}</p>
  </Page>
}
