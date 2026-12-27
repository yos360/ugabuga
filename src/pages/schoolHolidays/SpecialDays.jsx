import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import { shareOnWhatsApp, shareLink } from '../../utils/share'
import { PATH, SPECIAL_DAYS, FAQ } from '../../data/specialDays'
import { daysBetween, formatLong, formatShort, weekday } from '../../data/schoolHolidaysLib'
import useToday from './useToday'
import '../../learn/learn.css'
import './school-holidays.css'

const untilText = (date, today) => {
  const n = daysBetween(today, date)
  return n < 0 ? 'השנה כבר עבר' : n === 0 ? 'היום!' : n === 1 ? 'מחר' : n === 2 ? 'עוד יומיים' : `עוד ${n} ימים`
}
const Links = ({ items }) => items.map(([to, label], i) => <span key={to}>{i > 0 && ' · '}<Link to={to} className="font-bold underline">{label}</Link></span>)

const shareText = () => `📅 מתי זה השנה? ימים מיוחדים בגן ובבית הספר\n${SPECIAL_DAYS.map(d => `${d.emoji} ${d.name}: ${d.date ? `יום ${weekday(d.date)} ${formatShort(d.date, true)}` : 'הצוות קובע'}`).join('\n')}\n\nכל הפרטים:\n${shareLink(PATH, 'special_days')}`

// /school-holidays/special-days: "when is it this year?" for the school days that are not days off.
export default function SpecialDays() {
  const today = useToday()
  return <div className="mx-auto max-w-4xl px-4 py-8 buga-fade-in" dir="rtl">
    <SEO title="מתי יום המשפחה, יום הגננת ויום המחנך 2027? כל התאריכים" description="יום המשפחה 2027 חל ביום ראשון 7.2, ויום הגננת בשבת 9.1. מתי יום המחנך ויום המורה, מתי מתחפשים לפורים, וכמה ימים נשארו לכל יום מיוחד בגן ובבית הספר." path={PATH} structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'לוח חופשות', href: '/school-holidays' }, { label: 'ימים מיוחדים' }]} />
    <header className="text-center">
      <h1 className="text-4xl sm:text-5xl"><span aria-hidden="true">📅 </span>מתי זה השנה? ימים מיוחדים בגן ובבית הספר</h1>
      <p className="mx-auto mt-2 max-w-2xl text-lg text-[var(--muted-foreground)]">יום המשפחה, יום הגננת, יום המחנך ועוד ימים מיוחדים שלומדים בהם כרגיל, בשנת הלימודים תשפ״ז (2026–2027).</p>
    </header>
    <div className="mt-6 grid gap-4 sm:grid-cols-3">{SPECIAL_DAYS.filter(d => d.main).map(d => <section key={d.id} className="ln-box text-center">
      <h2 className="m-0 text-2xl font-black"><span aria-hidden="true">{d.emoji} </span>{d.name}</h2>
      <p className="m-0 mt-2 text-lg font-bold">{d.date ? formatLong(d.date) : 'אין תאריך קבוע'}</p>
      {d.hebrew && <p className="m-0 text-[var(--muted-foreground)]">{d.hebrew}</p>}
      {d.date && <p className="sh-count-text">{today ? untilText(d.date, today) : <>&nbsp;</>}</p>}
      <p className="mt-2 mb-2">{d.note}</p>
      <p className="m-0"><Links items={d.links} /></p>
    </section>)}</div>
    <h2 className="mt-8 mb-3 text-2xl font-black text-center">כל הימים המיוחדים של תשפ״ז</h2>
    <div className="sh-table-wrap"><table className="sh-table">
      <thead><tr><th scope="col">מה</th><th scope="col">מתי</th><th scope="col">כמה נשאר</th></tr></thead>
      <tbody>{SPECIAL_DAYS.map(d => <tr key={d.id} className={today && d.date && d.date < today ? 'is-past' : ''}>
        <th scope="row">{d.emoji} {d.name}{d.hebrew && <small>{d.hebrew}</small>}</th>
        <td>{d.date ? `יום ${weekday(d.date)} ${formatShort(d.date, true)}` : 'הצוות קובע'}<small>{d.note}</small>{d.next && <small>בשנה הבאה: יום {weekday(d.next)} {formatShort(d.next, true)}</small>}{d.links.length > 0 && <Links items={d.links} />}</td>
        <td>{d.date && today ? untilText(d.date, today) : '—'}</td>
      </tr>)}</tbody>
    </table></div>
    <div className="mt-4 flex flex-wrap justify-center gap-2">
      <button type="button" className="ln-btn" onClick={() => shareOnWhatsApp(shareText())}>💬 שליחה לקבוצת ההורים</button>
      <Link className="ln-btn alt" to="/school-holidays">🏖️ מתי יש חופש?</Link>
    </div>
    <p className="sh-verified">✅ התאריכים העבריים נבדקו מול הלוח העברי. יום הגננת מופיע כך באתר ארגון הגננות, ויום המורה לפי המועד שנהוג בישראל. משרד החינוך, הגן או בית הספר יכולים להזיז חגיגה, ולכן כדאי לשאול לפני שמזמינים מתנה או הפעלה.</p>
    <div className="mt-10"><SeoBody paragraphs={[
      'בגן ובבית הספר יש ימים מיוחדים שאין בהם חופש, ולכן הם לא מופיעים בלוח החופשות. רובם נקבעים לפי הלוח העברי, והתאריך הלועזי שלהם זז בכל שנה.',
      'למה קשה למצוא את התאריך של יום המחנך? כי משתמשים בכמה שמות: יום המורה, יום המחנך ויום הגננת. ליום המורה וליום הגננת יש תאריך עברי, אבל יום המחנך צוין בכל פעם במועד אחר, ויש מקומות שמאחדים אותו עם אחד הימים האחרים.',
      'אתם בוועד ההורים? שלחו לצוות שאלה קצרה: "באיזה יום מציינים אצלנו, ומי מהצוות עובד באותו יום?" כך לא מפספסים סייעת או מורה שעובדת רק בחלק מהשבוע. אחר כך סוגרים תקציב, ומזמינים שבועיים מראש.',
    ]} faq={FAQ} related={[{ label: 'לוח החופשות המלא', href: '/school-holidays' }, { label: 'כמה ימים עד החג?', href: '/days-until' }, { label: 'תקציב לוועד ההורים', href: '/vaad/budget' }]} /></div>
  </div>
}
