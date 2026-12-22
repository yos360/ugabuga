import { useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import PrintPreview from '../../components/ui/PrintPreview'
import UseClassRoster from '../../components/ui/UseClassRoster'
import { cleanName, parseNames, MAX_NAME } from '../../data/schoolSeason'
import './reading-passport.css'

// Reading passport (owner's plan, 22.12.2026): a cover with the child's name, a stamp box for every book, twelve reading
// journeys and a certificate. For one child or for the whole class list. Nothing leaves the browser.
const COLORS = [['כחול', '#1d3f91', '#ffd43b'], ['ירוק', '#146b43', '#ffe08a'], ['בורדו', '#8a1c3a', '#ffd6a5'], ['סגול', '#4c2a85', '#ffd43b'], ['חוסך דיו', '#ffffff', '#1e293b']]
const TRIPS = [['🐾', 'ספר שיש בו חיה'], ['😂', 'ספר שהצחיק אותי'], ['🔬', 'ספר על מדע או טבע'], ['🎭', 'ספר שירים או חרוזים'], ['👵', 'ספר שסבא או סבתא ממליצים עליו'], ['🏰', 'אגדה'], ['🌍', 'סיפור מארץ אחרת'], ['🕵️', 'ספר עם תעלומה'], ['🎨', 'ספר שבחרתי לפי הכריכה'], ['📚', 'ספר מהספרייה'], ['🔦', 'ספר שקראתי במקום מיוחד'], ['🤝', 'ספר שקראתי למישהו בקול']]
const FAQ = [
  { q: 'איך משתמשים בדרכון הקריאה?', a: 'על כל ספר שסיימו כותבים שם, צובעים כוכבים וציור קטן, ומקבלים חותמת או חתימה של מבוגר. כשכל המשבצות מלאות, ממלאים את התעודה שבסוף וחוגגים.' },
  { q: 'כמה ספרים לבחור?', a: 'לכיתה א׳ ולקוראים מתחילים 10 ספרים קצרים הם יעד טוב. מכיתה ב׳ ומעלה אפשר 20 או 30 לאורך כמה חודשים. עדיף יעד קטן שמסיימים מיעד גדול שנשאר במגירה.' },
  { q: 'אפשר להדפיס לכל הכיתה?', a: 'כן. מדביקים את השמות או טוענים את רשימת הכיתה, ולכל ילד מודפס דרכון עם השם שלו. השמות נשארים בדפדפן ולא נשלחים אלינו.' },
  { q: 'גם ספר שמקריאים לי נחשב?', a: 'ודאי. הקשבה לסיפור היא חלק מהקריאה, ובגן זו כל הדרך. אפשר לסכם מראש מה נחשב, כדי שיהיה ברור לכולם.' },
]
const Stars = () => <span className="rp-stars">☆☆☆☆☆</span>
function Passport({ name, goal, color, line, sign, parts }) {
  const [, bg, ink] = COLORS[color], pages = []
  for (let i = 0; i < goal; i += 10) pages.push(i)
  const vars = { '--rp': bg, '--rk': ink, '--rl': bg === '#ffffff' ? '#1e293b' : bg }
  return <>
    {parts.cover && <div className="buga-a4 rp rp-cover" style={vars} dir="rtl"><div className="rp-frame"><p className="rp-top">{line || 'ממלכת הספרים'}</p><svg viewBox="0 0 200 170" aria-hidden="true"><circle cx="100" cy="66" r="56" fill="none" stroke="currentColor" strokeWidth="5" /><path d="M44 66h112M100 10c-34 30-34 82 0 112M100 10c34 30 34 82 0 112M55 34c28 14 62 14 90 0M55 98c28-14 62-14 90 0" fill="none" stroke="currentColor" strokeWidth="4" /><path d="M20 128c28-10 58-8 80 8 22-16 52-18 80-8v30c-28-10-58-8-80 8-22-16-52-18-80-8z" fill="var(--rp)" stroke="currentColor" strokeWidth="6" strokeLinejoin="round" /><path d="M100 136v30" stroke="currentColor" strokeWidth="5" /></svg><strong className="rp-h1">דרכון קריאה</strong><p className="rp-name">{name || '\u00a0'}</p><p>היעד: {goal} ספרים</p></div></div>}
    {parts.books && pages.map(from => <div key={from} className="buga-a4 rp" style={vars} dir="rtl"><h2>הספרים שלי {name ? `· ${name}` : ''}</h2><div className="rp-books">{Array.from({ length: Math.min(10, goal - from) }, (_, i) => <div key={i}><b>{from + i + 1}</b><div><p>שם הספר: <i /></p><p>מי כתב: <i /></p><p>כמה אהבתי: <Stars /></p></div><span>חותמת</span></div>)}</div></div>)}
    {parts.trips && <div className="buga-a4 rp" style={vars} dir="rtl"><h2>12 מסעות קריאה</h2><p className="rp-sub">בוחרים ספר לכל מסע, לפי כל סדר. צובעים את העיגול כשחוזרים.</p><div className="rp-trips">{TRIPS.map(([e, t]) => <div key={t}><span>{e}</span><b>{t}</b><i /></div>)}</div></div>}
    {parts.cert && <div className="buga-a4 rp rp-cert" style={vars} dir="rtl"><div className="rp-frame"><p className="rp-top">🏅 תעודה 🏅</p><strong className="rp-h1">קוראים אלופים</strong><p>התעודה מוענקת ל</p><p className="rp-name">{name || '\u00a0'}</p><p>על מסע של <b>{goal} ספרים</b>, מהראשון ועד האחרון</p><p>הספר שאהבתי הכי הרבה:</p><i /><div className="rp-signs"><span><i />תאריך</span><span><i />{sign || 'חתימה'}</span></div></div></div>}
  </>
}
export default function ReadingPassport() {
  const [names, setNames] = useState(''), [goal, setGoal] = useState(20), [color, setColor] = useState(0), [line, setLine] = useState(''), [sign, setSign] = useState(''), [parts, setParts] = useState({ cover: true, books: true, trips: true, cert: true }), [print, setPrint] = useState(false)
  const list = parseNames(names), all = list.length ? list : [''], each = Object.entries(parts).reduce((n, [k, on]) => n + (on ? (k === 'books' ? goal / 10 : 1) : 0), 0), props = { goal, color, line: cleanName(line), sign: cleanName(sign), parts }
  const chip = (on, f, label) => <button key={label} type="button" aria-pressed={on} onClick={f} className={`min-h-11 rounded-xl border-2 px-3 font-bold ${on ? 'border-violet-600 bg-violet-100 text-slate-900' : 'border-slate-300 bg-white text-slate-900'}`}>{label}</button>
  const field = 'mt-1 w-full rounded-xl border-2 border-slate-300 bg-white p-2 text-lg font-normal text-slate-900'
  return <div className="mx-auto max-w-5xl px-4 py-8" dir="rtl">
    <SEO title="דרכון קריאה להדפסה עם שם הילד, חותמות ותעודה — חינם" description="דרכון קריאה להדפסה: כריכה עם שם הילד, משבצת חותמת לכל ספר, 12 מסעות קריאה ותעודת סיום. לילד אחד או לכל הכיתה, 10, 20 או 30 ספרים. בחינם." path="/printables/reading-passport" structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'להדפסה', href: '/printables' }, { label: 'דרכון קריאה' }]} />
    <h1 className="text-center text-4xl font-black sm:text-5xl">🛂 דרכון קריאה</h1>
    <p className="mx-auto mb-6 mt-2 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">כל ספר הוא יעד, וכל יעד מקבל חותמת. לילד אחד או לכל הכיתה, עם שם על הכריכה ותעודה בסוף.</p>
    <div className="grid gap-5 lg:grid-cols-[1fr_300px]"><div className="space-y-4 rounded-2xl border-2 border-slate-200 bg-white p-4 text-slate-900">
      <label className="block font-bold">שם הילד/ה, או כל השמות: שם בכל שורה<textarea rows={3} value={names} onChange={e => setNames(e.target.value)} placeholder={'נועה כהן\nאורי לוי'} className={field} /></label>
      <UseClassRoster onUse={l => setNames(l.join('\n'))} />
      <div><p className="mb-1 font-bold">כמה ספרים?</p><div className="flex flex-wrap gap-2">{[10, 20, 30].map(n => chip(goal === n, () => setGoal(n), String(n)))}</div></div>
      <div><p className="mb-1 font-bold">צבע הכריכה</p><div className="flex flex-wrap gap-2">{COLORS.map(([n], i) => chip(color === i, () => setColor(i), n))}</div></div>
      <div><p className="mb-1 font-bold">מה מדפיסים?</p><div className="flex flex-wrap gap-2">{[['cover', 'כריכה'], ['books', 'דפי ספרים'], ['trips', '12 מסעות קריאה'], ['cert', 'תעודה']].map(([k, t]) => chip(parts[k], () => setParts({ ...parts, [k]: !parts[k] }), (parts[k] ? '✓ ' : '') + t))}</div></div>
      <div className="grid gap-3 sm:grid-cols-2"><label className="block font-bold">שורה עליונה בכריכה<input value={line} maxLength={MAX_NAME} placeholder="כיתה ב׳2, או משפחת כהן" onChange={e => setLine(e.target.value)} className={field} /></label><label className="block font-bold">מי חותם על התעודה?<input value={sign} maxLength={MAX_NAME} placeholder="המורה, הספרנית, אמא" onChange={e => setSign(e.target.value)} className={field} /></label></div>
      <button type="button" disabled={!each} onClick={() => setPrint(true)} className="min-h-14 w-full rounded-xl bg-violet-700 px-5 text-lg font-black text-white disabled:opacity-50">🖨️ {list.length > 1 ? `${list.length} דרכונים` : 'הדפסת הדרכון'} · {each * all.length} דפים</button>
    </div><div className="rp-mini" aria-hidden="true"><Passport name={all[0]} {...props} parts={{ cover: true }} /></div></div>
    <p className="mt-4 text-center">רוצים מעקב לפי דקות? יש גם <Link to="/printables/reading-log" className="font-bold underline">יומן קריאה</Link>. מחפשים מה לקרוא? <Link to="/stories" className="font-bold underline">סיפורים לילדים</Link>.</p>
    <div className="mt-10"><SeoBody paragraphs={['ילדים אוהבים לאסוף. דרכון הקריאה הופך את הספרים לאוסף: בכל משבצת כותבים את שם הספר ואת שם הסופר, מסמנים כמה אהבו, ומקבלים חותמת. אפשר להשתמש בחותמת של הכיתה, במדבקה או בחתימה של ההורים.', 'עמוד המסעות עוזר לצאת מאותה סדרה קבועה: אגדה, ספר מידע, ספר שירים או ספר שמישהו מהמשפחה ממליץ עליו. בכיתה כדאי לתלות את הדרכונים בגובה העיניים ולהקדיש כמה דקות בשבוע להמלצות של הילדים זה לזה.']} faq={FAQ} related={[{ label: 'יומן קריאה', href: '/printables/reading-log' }, { label: 'השבוע בכיתה שלי', href: '/classroom/this-week' }, { label: 'תעודות להדפסה', href: '/printables/certificates' }]} /></div>
    {print && <PrintPreview title="דרכון קריאה" onClose={() => setPrint(false)}>{all.map((n, i) => <Passport key={i} name={n} {...props} />)}</PrintPreview>}
  </div>
}
