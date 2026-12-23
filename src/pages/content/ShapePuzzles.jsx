import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import PrintPreview from '../../components/ui/PrintPreview'
import { LEVELS, daily, generate, levelOf, newSeed, puzzleSvg } from '../../shapes/engine'
import { check, doneToday, gaveUp, load, streak, won } from '../../shapes/state'
import '../../shapes/shapes.css'

// /riddles/shapes — חידת הצורות: a new puzzle without end, the puzzle of the day, a link to a friend and a sheet to print.
const PATH = '/riddles/shapes'
const FAQ = [
  { q: 'איך פותרים חידת צורות?', a: 'כל צורה היא מספר אחד, אותו מספר בכל השורות. מתחילים בשורה שיש בה רק צורה אחת, מגלים את המספר שלה, ומשתמשים בו בשורה הבאה.' },
  { q: 'למה כל אחד מקבל תשובה אחרת?', a: 'יש שתי סיבות. בשורה האחרונה מסתתר לפעמים שינוי קטן, כמו חצי עיגול או שני כוכבים צמודים. והרבה אנשים מחברים לפני שהם כופלים, אבל כפל תמיד בא קודם.' },
  { q: 'כמה חידות יש?', a: 'כמה שרוצים. בכל לחיצה המשחק בונה חידה חדשה ברמה שבחרתם, ולכל חידה יש בדיוק תשובה אחת.' },
  { q: 'לאיזה גיל זה מתאים?', a: 'הרמה הקלה מתאימה לכיתות א׳–ב׳, הבינונית לכיתות ג׳–ד׳, ו״עם טריק״ מכיתה ד׳. הרמה לאלופים מאתגרת גם מבוגרים.' },
  { q: 'אפשר להדפיס?', a: 'כן, בחינם. בוחרים רמה ולוחצים על הדפסה: שש חידות בדף, ודף תשובות עם כל שלבי הפתרון.' },
]
const Pic = ({ p }) => <div className="sh-pic" dir="ltr" dangerouslySetInnerHTML={{ __html: puzzleSvg(p) }} />
const Steps = ({ p }) => <ol>{p.steps.map((s, i) => <li key={i} dangerouslySetInnerHTML={{ __html: s }} />)}</ol>
const today = () => new Intl.DateTimeFormat('he-IL', { timeZone: 'Asia/Jerusalem', day: 'numeric', month: 'long' }).format(new Date())

export default function ShapePuzzles() {
  const [params] = useSearchParams()
  const friend = /^(easy|medium|tricky|expert)-([a-z0-9]{1,12})$/.exec(params.get('p') || '')
  const [tab, setTab] = useState(friend ? friend[1] : 'day')
  const [p, setP] = useState(() => (friend ? generate(friend[1], friend[2]) : daily()))
  const [text, setText] = useState('')
  const [msg, setMsg] = useState(friend ? { msg: 'קיבלת את החידה הזאת מחבר. כמה יוצא לך?' } : null)
  const [over, setOver] = useState(false)
  const [hint, setHint] = useState(0)
  const [score, setScore] = useState(load)
  const [sheet, setSheet] = useState(null)
  const [printLevel, setPrintLevel] = useState('medium')
  const input = useRef(null), next = useRef(null)
  useEffect(() => { if (over) next.current?.focus({ preventScroll: true }) }, [over])

  const open = level => { setTab(level); setP(level === 'day' ? daily() : generate(level, newSeed())); setText(''); setMsg(null); setOver(false); setHint(0); if (matchMedia('(pointer: fine)').matches) setTimeout(() => input.current?.focus({ preventScroll: true })) }
  const again = () => open(tab === 'day' ? p.level : tab)
  const submit = e => {
    e.preventDefault(); const r = check(p, text)
    if (!r.ok) { setMsg(r); input.current?.select(); return }
    const s = won(tab === 'day'); setScore(s); setMsg({ ok: true, msg: s.row > 1 ? `${r.msg} ${s.row} ברצף!` : r.msg }); setOver(true)
  }
  const show = () => { setScore(gaveUp()); setMsg({ msg: `התשובה היא ${p.answer}. ככה מגיעים אליה:` }); setOver(true) }
  const send = async () => {
    const url = `https://ugabuga.co.il${PATH}${tab === 'day' ? '' : `?p=${p.level}-${p.seed}`}`, t = 'כל צורה היא מספר. כמה יוצא לכם בשורה האחרונה?'
    try { if (navigator.share) return await navigator.share({ text: t, url }) } catch { return }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${t} ${url}`)}`, '_blank', 'noopener')
  }
  const L = levelOf(p.level)
  return <div className="mx-auto max-w-4xl px-4 py-8 buga-fade-in" dir="rtl">
    <SEO title="חידת הצורות: כל צורה היא מספר, חידות בלי סוף" description="חידת צורות ומספרים לילדים ולמבוגרים: מגלים כמה שווה כל צורה ופותרים את השורה האחרונה. חידה חדשה בכל לחיצה, 4 רמות, חידה יומית ודף להדפסה עם תשובות." path={PATH} structuredData={[faqSchema(FAQ)]} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'חידות', href: '/riddles' }, { label: 'חידת הצורות' }]} />
    <header className="mt-3 text-center"><h1 className="text-4xl sm:text-5xl">חידת הצורות</h1><p className="mt-2 text-lg">כל צורה היא מספר. כמה יוצא בשורה האחרונה?</p></header>
    <section className="sh no-print" aria-label="חידת הצורות">
      <div className="sh-lv" role="group" aria-label="בחירת חידה">
        {[['day', 'של היום'], ...LEVELS.map(l => [l.k, l.name])].map(([k, n]) => <button key={k} type="button" aria-pressed={tab === k} onClick={() => open(k)}>{n}</button>)}
      </div>
      <h2>{tab === 'day' ? `החידה של היום · ${today()}` : `${L.name} · ${L.grade}`}</h2>
      <Pic p={p} />
      {!over && <form onSubmit={submit} noValidate><label htmlFor="sh-i">התשובה שלך</label><input id="sh-i" ref={input} inputMode="numeric" maxLength={5} autoComplete="off" value={text} onChange={e => setText(e.target.value)} /><button type="submit" className="sh-go">בדיקה</button></form>}
      <p className={`sh-msg${msg?.ok ? ' ok' : msg?.no ? '' : ' calm'}`} role="status">{msg?.msg || (tab === 'day' && doneToday(score) && !over ? 'את זאת כבר פתרת היום. בוחרים רמה וממשיכים.' : '')}</p>
      {over ? <><div className="sh-row"><button type="button" className="sh-go" ref={next} onClick={again}>לחידה הבאה</button><button type="button" onClick={send}>לשלוח לחבר, בלי התשובה</button></div><Steps p={p} /></>
        : <div className="sh-row"><button type="button" onClick={() => { setMsg({ msg: hint % 2 ? p.hint2 : p.hint }); setHint(hint + 1) }}>רמז</button><button type="button" onClick={show}>מה התשובה?</button><button type="button" onClick={again}>חידה אחרת</button></div>}
      <dl className="sh-score">{[['נפתרו', score.n], ['ברצף', score.row], ['שיא', score.best], ['ימים ברצף', streak(score)]].map(([t, v]) => <div key={t}><dt>{t}</dt><dd>{v}</dd></div>)}</dl>
    </section>
    <section className="sh-print no-print"><h2 className="text-2xl font-bold">דף חידות להדפסה</h2><p>שש חידות חדשות בכל לחיצה, ודף תשובות עם שלבי הפתרון.</p>
      <div className="sh-row"><label htmlFor="sh-pl">רמה</label><select id="sh-pl" value={printLevel} onChange={e => setPrintLevel(e.target.value)}>{LEVELS.map(l => <option key={l.k} value={l.k}>{l.name}, {l.grade}</option>)}</select>
        <button type="button" className="sh-go" onClick={() => setSheet(Array.from({ length: 6 }, () => generate(printLevel, newSeed())))}>להכין דף ולהדפיס</button></div></section>
    <div className="mt-8"><SeoBody paragraphs={['חידת צורות היא הצעד הראשון לאלגברה, בלי המילה המפחידה. הצורה שומרת מקום למספר שעוד לא יודעים, בדיוק כמו x במשוואה. הילדים מגלים מספר, משתמשים בו בשורה הבאה, ומתרגלים את סדר פעולות החשבון בלי לשים לב.', 'בכיתה: מציגים את החידה של היום על הלוח ונותנים שתי דקות לעבוד לבד. אוספים את כל התשובות בלי לומר מי צודק, ומבקשים מהילדים להסביר איך הגיעו אליהן. דווקא הטעויות פותחות את השיחה הכי טובה.']} faq={FAQ} related={[{ label: 'החידה היומית', href: '/riddles/daily' }, { label: 'חידות היגיון', href: '/riddles/logic' }, { label: 'סודוקו', href: '/sudoku' }]} /></div>
    <p className="no-print mt-4"><Link to="/riddles" className="font-bold underline">לכל החידות ←</Link></p>
    {sheet && <PrintPreview title={`חידת הצורות: ${levelOf(printLevel).name}`} onClose={() => setSheet(null)}>
      <article className="buga-a4"><h2>חידת הצורות</h2><p className="sh-name">כל צורה היא מספר. שם: ____________________</p><div className="sh-paper">{sheet.map((x, i) => <div key={i}><b>{i + 1}.</b><Pic p={x} /></div>)}</div><footer>עוגה בוגה · חידת הצורות · ugabuga.co.il</footer></article>
      <article className="buga-a4"><h2>חידת הצורות: תשובות</h2><div className="sh-keys">{sheet.map((x, i) => <div key={i}><b>{i + 1}. התשובה: {x.answer}</b><Steps p={x} /></div>)}</div><footer>עוגה בוגה · חידת הצורות · ugabuga.co.il</footer></article>
    </PrintPreview>}
  </div>
}
