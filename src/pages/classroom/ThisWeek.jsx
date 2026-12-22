import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import PrintPreview from '../../components/ui/PrintPreview'
import WeeklySheetSubscribe from '../../components/calendar/WeeklySheetSubscribe'
import { GRADES, myGrade, saveGrade } from '../../utils/myBuga'
import { israelToday, parseCivilDate } from '../../utils/parashaCalendar'
import { plusDays, weekPlan, weekStart } from '../../utils/classWeek'
import './this-week.css'

// "השבוע בכיתה שלי" (owner's plan, 22.12.2026): one page a week per grade, made only of pages that exist on the site.
const FAQ = [
  { q: 'איך נבחר התוכן של כל שבוע?', a: 'נושאי החשבון מתקדמים לאורך השנה לפי הנושאים שבאתר לכל כיתה, והעברית לפי התוכנית השנתית שהצענו לכל חודש. לצידם מתחלפים כל שבוע נושא מהעולם סביבנו, אוצר מילים באנגלית ופרשת השבוע. זו הצעה, לא תוכנית רשמית של משרד החינוך, ואפשר לקחת ממנה רק מה שמתאים.' },
  { q: 'מתי העמוד מתחלף?', a: 'מיום שישי מוצג כבר השבוע הבא, כדי שאפשר יהיה להתכונן בנחת לפני יום ראשון. בכפתורי החצים מדלגים לכל שבוע אחר.' },
  { q: 'זה מתאים גם להורים?', a: 'כן. דף אחד או שניים ביום הם תרגול נעים בבית. בוחרים את הכיתה של הילד, והאתר זוכר אותה במכשיר הזה.' },
  { q: 'צריך להירשם?', a: 'לא. הכיתה שבחרתם נשמרת רק בדפדפן שלכם.' },
]
const short = iso => { const d = parseCivilDate(iso); return `${d.getDate()}.${d.getMonth() + 1}` }
const Board = ({ p, start, grade, print }) => <div className={print ? 'buga-a4 tw-sheet' : 'tw-days'} dir="rtl">
  {print && <><h1>השבוע {grade === 'gan' ? 'בגן' : `ב${GRADES[grade]}`}</h1><p>{short(start)} – {short(plusDays(start, 5))}{p.hebrew ? ` · עברית: ${p.hebrew}` : ''}</p></>}
  {p.days.map(([day, title, items], i) => <section key={day} className="tw-day"><header><b>{day}</b><small>{short(plusDays(start, i))}</small></header><div><h3>{title}</h3>
    {items.map(([e, t, to]) => print ? <p key={t}>☐ {e} {t}</p> : <Link key={to + t} to={to}><span aria-hidden="true">{e}</span>{t}</Link>)}{print && <i />}</div></section>)}
  {print && <p className="tw-foot">כל הדפים בחינם: ugabuga.co.il/classroom/this-week</p>}
</div>

export default function ThisWeek() {
  const [q, setQ] = useSearchParams(), asked = q.get('k'), [grade, setGrade] = useState(GRADES[asked] ? asked : '3'), [start, setStart] = useState(() => weekStart(israelToday())), [print, setPrint] = useState(false)
  useEffect(() => { if (!GRADES[asked] && !window.__PRERENDER__ && myGrade()) setGrade(myGrade()) }, [asked])
  const now = weekStart(israelToday()), p = weekPlan(grade, start)
  const pick = g => { setGrade(g); saveGrade(g); setQ({ k: g }, { replace: true }) }
  const name = grade === 'gan' ? 'בגן' : `ב${GRADES[grade]}`
  return <div className="mx-auto max-w-5xl px-4 py-8" dir="rtl">
    <SEO title="השבוע בכיתה שלי — תוכנית שבועית מוכנה, גן עד כיתה ו׳" description="מה עושים השבוע בכיתה? בוחרים כיתה ומקבלים דף, משחק או פעילות לכל יום: חשבון, עברית, אנגלית, מדעים, החג הקרוב ופרשת השבוע. בחינם ובלי הרשמה." path="/classroom/this-week" structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'לכיתה', href: '/classroom' }, { label: 'השבוע בכיתה שלי' }]} />
    <h1 className="text-center text-4xl font-black sm:text-5xl">🗓️ השבוע בכיתה שלי</h1>
    <p className="mx-auto mt-2 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">בוחרים כיתה, ולכל יום מחכה משהו מוכן. מתחלף כל שבוע.</p>
    <div className="tw-grades" role="group" aria-label="באיזו כיתה?">{['gan', '1', '2', '3', '4', '5', '6'].map(g => <button key={g} type="button" aria-pressed={grade === g} onClick={() => pick(g)}>{g === 'gan' ? 'גן' : GRADES[g].replace('כיתה ', '')}</button>)}</div>
    <div className="tw-nav"><button type="button" aria-label="השבוע הקודם" onClick={() => setStart(plusDays(start, -7))}>→</button><h2 suppressHydrationWarning>{start === now ? 'השבוע ' : ''}{name}, {short(start)}–{short(plusDays(start, 5))}</h2><button type="button" aria-label="השבוע הבא" onClick={() => setStart(plusDays(start, 7))}>←</button></div>
    {p.focus && <p className="tw-focus"><b>{p.focus}</b>{p.idea && <><br />💡 {p.idea}</>}</p>}
    {p.hebrew && <p className="tw-focus">✏️ בעברית החודש: <b>{p.hebrew}</b>. {p.month.reading}. <Link to="/classroom/hebrew-yearly-plan">כל השנה</Link></p>}
    <Board p={p} start={start} grade={grade} />
    {p.holiday && <section className="tw-holiday"><h2>{p.holiday.icon} {p.holiday.days > 0 ? `עוד מעט ${p.holiday.name}` : p.holiday.name}</h2><div>{p.holiday.links.map(([t, to]) => <Link key={to} to={to}>{t}</Link>)}<Link to={p.holiday.hub}>הכול ל{p.holiday.name} ←</Link></div></section>}
    <button type="button" className="tw-print" onClick={() => setPrint(true)}>🖨️ מדפיסים את השבוע ללוח</button>
    <p className="mt-3 text-center">עם הכיתה: <Link className="font-bold underline" to="/classroom/roster">רשימת השמות</Link> · <Link className="font-bold underline" to="/classroom/board">לוח הכיתה</Link> · <Link className="font-bold underline" to="/printables/reading-passport">דרכון קריאה</Link> · <Link className="font-bold underline" to="/printables/star-of-the-week">כוכב השבוע</Link></p>
    <WeeklySheetSubscribe />
    <div className="mt-10"><SeoBody paragraphs={['המורים שואלים אותנו שוב ושוב את אותה שאלה: יש אלפי דפים, אבל במה מתחילים ביום ראשון? העמוד הזה עונה עליה. לכל יום יש כותרת אחת ושני דברים מוכנים: דף לתרגול, טקסט לקריאה, משחק קצר או חידון חי שכל הכיתה עונה עליו מהטלפון.', 'אפשר להדפיס את השבוע כדף אחד ולתלות ליד השולחן, עם משבצות סימון ומקום להערות. כשמתקרב חג מופיעים גם החוברת והדפים שלו, לפי הכיתה.']} faq={FAQ} related={[{ label: 'חומרים לפי כיתה', href: '/classroom/by-grade' }, { label: 'תוכנית שנתית בעברית', href: '/classroom/hebrew-yearly-plan' }, { label: 'השנה בגן לפי חודשים', href: '/classroom/kindergarten-year-plan' }]} /></div>
    {print && <PrintPreview title={`השבוע ${name}`} onClose={() => setPrint(false)}><Board p={p} start={start} grade={grade} print /></PrintPreview>}
  </div>
}
