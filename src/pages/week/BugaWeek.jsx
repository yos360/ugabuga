import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import PrintPreview from '../../components/ui/PrintPreview'
import { GRADES, myGrade, saveGrade } from '../../utils/myBuga'
import { israelToday, parseCivilDate } from '../../utils/parashaCalendar'
import { plusDays, weekStart } from '../../utils/classWeek'
import { FIRST_WEEK, gradePath, liveQuestions, weekTheme } from '../../data/bugaWeek'
import { liveErrorText, liveMemory, liveQuizDb, newLiveToken } from '../../utils/liveQuizDb'
import './buga-week.css'

// "בוגה של השבוע" (owner, 23.12.2026): the same theme for the kindergarten, every grade and the family, new every Sunday.
const FAQ = [
  { q: 'מתי הנושא מתחלף?', a: 'בכל יום ראשון. מיום שישי מוצג כבר הנושא הבא, כדי שגננות ומורות יספיקו להתכונן.' },
  { q: 'איך זה עובד עם ילדים בגילאים שונים?', a: 'כולם באותו נושא, וכל אחד ברמה שלו: פעילות לגן, עמוד לימוד לכל כיתה, אתגר משותף לבית וחידון אחד שכולם עונים עליו יחד.' },
  { q: 'איך פותחים את החידון לכולם?', a: 'לוחצים ״פותחים חידון״, והמסך מציג קוד. הילדים נכנסים מהטלפון או מהמחשב, כותבים כינוי ועונים. אין הרשמה.' },
  { q: 'זה עולה כסף?', a: 'לא. העמוד, הדף להדפסה והחידון בחינם.' },
]
const short = iso => { const d = parseCivilDate(iso); return `${d.getDate()}.${d.getMonth() + 1}` }
const firstShown = () => { const s = weekStart(israelToday()); return s < FIRST_WEEK ? FIRST_WEEK : s }

export default function BugaWeek() {
  const nav = useNavigate(), [start, setStart] = useState(firstShown), [grade, setGrade] = useState('gan'), [print, setPrint] = useState(false), [busy, setBusy] = useState(false), [err, setErr] = useState('')
  useEffect(() => { if (!window.__PRERENDER__ && GRADES[myGrade()]) setGrade(myGrade()) }, [])
  const w = weekTheme(start), pick = g => { setGrade(g); saveGrade(g) }
  const live = async () => {
    setBusy(true); setErr('')
    try { const token = newLiveToken(), title = `בוגה של השבוע: ${w.role}`, code = await liveQuizDb.create(token, title, liveQuestions(w), 20); liveMemory.rememberHost(code, token, title); nav(`/live/${code}/host`) }
    catch (e) { setErr(liveErrorText(e.code) || 'לא הצלחנו לפתוח חדר. נסו שוב.'); setBusy(false) }
  }
  return <div className="mx-auto max-w-5xl px-4 py-8" dir="rtl">
    <SEO title="בוגה של השבוע — נושא אחד לגן, לכיתה ולבית" description="כל יום ראשון נושא חדש: פתיחה לגן ולכיתה, עמוד לימוד לכל גיל, אתגר לשבת, דף משימות להדפסה וחידון חי שכולם משחקים יחד. בחינם." path="/week" structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'בוגה של השבוע' }]} />
    <header className="bw-hero"><span aria-hidden="true">{w.emoji}</span><div><h1>בוגה של השבוע</h1><p suppressHydrationWarning>השבוע אנחנו <b>{w.role}</b></p><small suppressHydrationWarning>{short(start)}–{short(plusDays(start, 6))} · מילת השבוע: {w.word}</small></div></header>
    <div className="bw-grid">
      <section><h2>פותחים יחד</h2><p>{w.open}</p></section>
      <section><h2>בגן</h2><p>{w.gan}</p><Link to="/gan/activities">עוד פעילויות לגן</Link></section>
      <section><h2>בכיתה</h2><p>קוראים, עונים ומדברים, כל כיתה ברמה שלה.</p>
        <div className="bw-pick" role="group" aria-label="באיזו כיתה?">{['gan', '1', '2', '3', '4', '5', '6'].map(g => <button key={g} type="button" aria-pressed={grade === g} onClick={() => pick(g)}>{g === 'gan' ? 'גן' : GRADES[g].replace('כיתה ', '')}</button>)}</div>
        <Link className="bw-go" to={gradePath(w, grade)}>{grade === 'gan' || Number(grade) < w.min ? 'קוראים יחד עם מבוגר' : `העמוד של ${GRADES[grade]}`}</Link></section>
      <section><h2>אתגר לשבת, כל המשפחה</h2><p>{w.home}</p></section>
      <section className="bw-live"><h2>חידון אחד לכולם</h2><p>חמש שאלות קצרות. פותחים במסך, והילדים עונים מהטלפון.</p><button type="button" disabled={busy} onClick={live}>{busy ? 'פותחים…' : 'פותחים חידון'}</button>{err && <p role="alert">{err}</p>}</section>
      <section><h2>עוד בנושא</h2>{w.more.map(([t, to]) => <Link key={to} to={to}>{t}</Link>)}<Link to={`/learn/${w.learn}`}>כל הנושא</Link></section>
    </div>
    <button type="button" className="bw-print" onClick={() => setPrint(true)}>🖨️ דף המשימות של השבוע</button>
    <nav className="bw-nav" aria-label="שבועות"><button type="button" disabled={start <= FIRST_WEEK} onClick={() => setStart(plusDays(start, -7))}>→ השבוע הקודם</button><button type="button" onClick={() => setStart(plusDays(start, 7))}>השבוע הבא ←</button></nav>
    <p className="mt-4 text-center">מחפשים תוכנית לכל יום? <Link className="font-bold underline" to="/classroom/this-week">השבוע בכיתה שלי</Link></p>
    <div className="mt-10"><SeoBody paragraphs={['בבית אחד יש ילדה בגן, ילד בכיתה ג׳ והורה שרוצה לעשות משהו יחד בשבת. בבית ספר אחד יש שש שכבות. בוגה של השבוע נותן לכולם את אותו נושא, כל אחד בגובה העיניים שלו, וכך יש על מה לדבר בארוחת הערב ובהפסקה.', 'מתחילים בשאלה אחת ביום ראשון, ממשיכים לעמוד של הכיתה, תולים את דף המשימות על המקרר או על הלוח, ומסיימים בחידון ביום חמישי או באתגר בשבת. אפשר לקחת רק חלק אחד.']} faq={FAQ} related={[{ label: 'חידון חי', href: '/live' }, { label: 'השבוע בכיתה שלי', href: '/classroom/this-week' }, { label: 'החידה היומית', href: '/riddles/daily' }]} /></div>
    {print && <PrintPreview title={`בוגה של השבוע: ${w.role}`} onClose={() => setPrint(false)}><div className="buga-a4 bw-sheet" dir="rtl">
      <h1>{w.emoji} השבוע אנחנו {w.role}</h1><p>השם שלי: ____________________ &nbsp; מילת השבוע: <b>{w.word}</b></p>
      {w.task.map((t, i) => <section key={t}><h2>☐ {i + 1}. {t}</h2><div /></section>)}
      <section className="bw-home"><h2>☐ אתגר לשבת עם כל המשפחה</h2><p>{w.home}</p></section>
      <footer>נושא חדש בכל יום ראשון: ugabuga.co.il/week</footer></div></PrintPreview>}
  </div>
}
