import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import { ARCADE } from '../../arcade/registry'
import { MY_TIME_SLUGS } from '../../arcade/myTimeCatalog.js'
import { useDailyChallenge } from '../../arcade/useDailyChallenge'
import './my-time.css'

// /adults/my-time: calm games for grown-ups (owner, 25.12.2026). Four AI advisers agreed not to put "for women" in the
// headline; those words are in the description and the questions. The last game stays on this device only.
const KEY = 'buga-my-time'
const GROUPS = [
  ['חדשים: משחקי חשיבה והרפתקאות', 'שבעה משחקים חדשים בעברית, תלת־ממד, ניקוד ושמירת התקדמות. חינם וללא פרסומות.', MY_TIME_SLUGS],
  ['להירגע', 'בלי שעון ובלי לחץ. עוצרים באמצע? לא קרה כלום.', ['solitaire', 'ball-sort', 'spider-solitaire', 'freecell', 'find-buga', 'memory']],
  ['להעיר את הראש', 'לקפה של הבוקר, או לרגע שסוף סוף שקט בבית.', ['sudoku', 'word-guess', 'find-differences', 'merge-2048', 'block-puzzle', 'minesweeper']],
  ['משחקי קלפים', 'שותפים שתמיד פנויים למשחק.', ['hearts', 'gin-rummy', 'crazy-eights']],
]
const FAQ = [
  { q: 'יש פרסומות באמצע המשחק?', a: 'לא. מהמהלך הראשון ועד סוף המשחק לא קופצת שום פרסומת.' },
  { q: 'צריך להירשם או להוריד משהו?', a: 'לא. לוחצים והמשחק נפתח בדפדפן, בטלפון או במחשב. המשחק האחרון נשמר רק במכשיר שלכם.' },
  { q: 'איזה משחק מתאים להפסקה של חמש דקות?', a: 'ניחוש מילים, מיון כדורים או סיבוב אחד של 2048. לסוליטר ולסודוקו קחו כוס קפה מלאה.' },
  { q: 'אלה משחקים לנשים בלבד?', a: 'ממש לא. הרבה מי שמחפשות משחקים לנשים מתכוונות למשחקי קלפים, מילים וחשיבה רגועים. את זה אספנו כאן, לכל מי שרוצה כמה דקות של שקט.' },
]
const bySlug = Object.fromEntries(ARCADE.map(g => [g.slug, g]))
const url = slug => `/online-games/${slug}#play`

export default function MyTime() {
  const daily = useDailyChallenge()
  const [last, setLast] = useState(null)
  useEffect(() => { try { const s = localStorage.getItem(KEY); if (bySlug[s]) setLast(bySlug[s]) } catch { /* private mode */ } }, [])
  const keep = slug => () => { try { localStorage.setItem(KEY, slug) } catch { /* private mode */ } }
  return <div className="mytime" dir="rtl">
    <SEO title="משחקים מרגיעים למבוגרים בחינם: סוליטר, סודוקו ומילים" description="משחקים לנשים, לאימהות ולכל מי שרוצה עשר דקות של שקט: סוליטר, סודוקו, מילים, קלפים ומשחקי חשיבה בתלת־ממד. בחינם, בלי הרשמה ובלי פרסומות באמצע המשחק."
      structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'פנאי למבוגרים', href: '/adults' }, { label: 'הזמן שלי' }]} />
    <h1>☕ הזמן שלי: משחקים מרגיעים למבוגרים</h1>
    <p className="mytime-lead">מכינים קפה ובוחרים משחק. <b>בלי פרסומות באמצע</b>, ואפשר לעצור ברגע שקוראים לכם מהחדר השני.</p>
    {last && <Link to={url(last.slug)} className="mytime-last"><span aria-hidden="true">{last.emoji}</span><span><small>חוזרים אל</small><b>{last.name}</b></span><em>▶ לשחק</em></Link>}
    <div className="mytime-today">
      <Link to="/online-games/today"><i aria-hidden="true">{daily.emoji}</i><b>אתגר היום: {daily.name}</b><small>אותו אתגר לכולם, ומחר יש חדש</small></Link>
      <Link to="/adults/crosswords"><i aria-hidden="true">✏️</i><b>תשחץ</b><small>פותרים על המסך או מדפיסים</small></Link>
      <Link to="/riddles/adults"><i aria-hidden="true">💡</i><b>חידה חדשה בכל יום</b><small>היגיון ומכשילות, עם תשובות</small></Link>
      <Link to="/adults/mandalas"><i aria-hidden="true">🌸</i><b>מנדלה לצביעה</b><small>אחרת בכל לחיצה</small></Link>
    </div>
    {GROUPS.map(([title, sub, slugs]) => <section key={title}>
      <h2>{title}</h2><p className="mytime-sub">{sub}</p>
      <div className="mytime-grid">{slugs.map(s => bySlug[s]).filter(Boolean).map(g => <Link key={g.slug} to={url(g.slug)} onClick={keep(g.slug)}>
        <i aria-hidden="true">{g.emoji}</i><span><b>{g.name}</b><small>{g.tagline}</small></span></Link>)}</div>
    </section>)}
    <SeoBody faq={FAQ} />
  </div>
}
