import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import { ARCADE } from '../../arcade/registry'
import { MY_TIME_SLUGS, MY_TIME_GAMES } from '../../arcade/myTimeCatalog.js'
import { useDailyChallenge } from '../../arcade/useDailyChallenge'
import './my-time.css'

// /adults/my-time: calm games for grown-ups (owner, 25.12.2026). Four AI advisers agreed not to put "for women" in the
// headline; those words are in the description and the questions. The last game stays on this device only.
const KEY = 'buga-my-time'
const GROUPS = [
  ['המשחקים שכולם מכירים', 'לוחצים ומתחילים, בלי הסברים ארוכים.', ['solitaire', 'sudoku', 'merge-2048', 'minesweeper', 'spider-solitaire', 'memory'], 'known', '⭐ מוכרים'],
  ['חדשים: משחקי חשיבה והרפתקאות', 'שבעה משחקים מקוריים בעברית: פינוי מסלולים וחיצים, התאמת סמלים, מיון טבעות, קוביות תלת־ממד והרפתקאות. חינם, עם ניקוד ושמירת התקדמות.', MY_TIME_SLUGS, 'new', '🆕 חדשים'],
  ['להירגע', 'בלי שעון ובלי לחץ. עוצרים באמצע? לא קרה כלום.', ['ball-sort', 'freecell', 'find-buga'], 'calm', '🌿 להירגע'],
  ['להעיר את הראש', 'לקפה של הבוקר, או לרגע שסוף סוף שקט בבית.', ['word-guess', 'find-differences', 'block-puzzle'], 'brain', '🧠 חשיבה ומילים'],
  ['משחקי קלפים', 'שותפים שתמיד פנויים למשחק.', ['hearts', 'gin-rummy', 'crazy-eights'], 'cards', '🃏 קלפים'],
]
const COUNT = new Set(GROUPS.flatMap(g => g[2])).size
const FAQ = [
  { q: 'איפה אפשר לשחק במשחקים ללא פרסומות?', a: 'כאן. מהמהלך הראשון ועד סוף המשחק לא קופצת שום פרסומת, אין סרטון שחייבים לראות כדי לעבור שלב, ולא משלמים כדי להסיר פרסומות. מחוץ למשחק אפשר לראות הצעות של האתר עצמו.' },
  { q: 'צריך להירשם או להוריד משהו?', a: 'לא. לוחצים והמשחק נפתח בדפדפן, בטלפון או במחשב. המשחק האחרון נשמר רק במכשיר שלכם.' },
  { q: 'איזה משחק מתאים להפסקה של חמש דקות?', a: 'ניחוש מילים, מיון כדורים או סיבוב אחד של 2048. לסוליטר ולסודוקו קחו כוס קפה מלאה.' },
  { q: 'אלה משחקים לנשים בלבד?', a: 'ממש לא. הרבה מי שמחפשות משחקים לנשים מתכוונות למשחקי קלפים, מילים וחשיבה רגועים. את זה אספנו כאן, לכל מי שרוצה כמה דקות של שקט.' },
]
const gameList = { '@context': 'https://schema.org', '@type': 'ItemList', name: 'משחקים חינמיים ללא פרסומות בזמן המשחק', itemListElement: MY_TIME_GAMES.map((g, i) => ({ '@type': 'ListItem', position: i + 1, name: g.name, url: `https://ugabuga.co.il/online-games/${g.slug}` })) }
const bySlug = Object.fromEntries(ARCADE.map(g => [g.slug, g]))
const url = slug => `/online-games/${slug}#play`

export default function MyTime() {
  const daily = useDailyChallenge()
  const [last, setLast] = useState(null)
  useEffect(() => { try { const s = localStorage.getItem(KEY); if (bySlug[s]) setLast(bySlug[s]) } catch { /* private mode */ } }, [])
  const keep = slug => () => { try { localStorage.setItem(KEY, slug) } catch { /* private mode */ } }
  return <div className="mytime" dir="rtl">
    <SEO title="משחקים ללא פרסומות בזמן המשחק, בחינם אונליין" description="משחקים ללא פרסומות, ישר בדפדפן: סוליטר, סודוקו, 2048, שולה מוקשים, משחקי חשיבה, חיצים, מיון טבעות וקוביות בתלת־ממד. בחינם, בלי הרשמה ובלי הורדה."
      structuredData={[gameList, faqSchema(FAQ)]} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'פנאי למבוגרים', href: '/adults' }, { label: 'הזמן שלי' }]} />
    <h1>משחקים ללא פרסומות בזמן המשחק</h1>
    <p className="mytime-lead">☕ הזמן שלי: {COUNT} משחקי חשיבה, קלפים, מילים ופאזלים בעברית, <b>בחינם, בלי הרשמה ובלי הורדה.</b> משחקים בטלפון או במחשב.</p>
    <ul className="mytime-promise"><li>בלי סרטון לפני שלב</li><li>בלי חלונות קופצים באמצע</li><li>בלי תשלום להסרת פרסומות</li></ul>
    <nav className="mytime-jump" aria-label="קפיצה לסוג משחק">{GROUPS.map(([title, , , id, chip]) => <a key={id} href={`#${id}`}>{chip}</a>)}</nav>
    {last && <Link to={url(last.slug)} className="mytime-last"><span aria-hidden="true">{last.emoji}</span><span><small>חוזרים אל</small><b>{last.name}</b></span><em>▶ לשחק</em></Link>}
    <div className="mytime-today">
      <Link to="/online-games/today"><i aria-hidden="true">{daily.emoji}</i><b>אתגר היום: {daily.name}</b><small>אותו אתגר לכולם, ומחר יש חדש</small></Link>
      <Link to="/adults/crosswords"><i aria-hidden="true">✏️</i><b>תשחץ</b><small>פותרים על המסך או מדפיסים</small></Link>
      <Link to="/riddles/adults"><i aria-hidden="true">💡</i><b>חידה חדשה בכל יום</b><small>היגיון ומכשילות, עם תשובות</small></Link>
      <Link to="/adults/mandalas"><i aria-hidden="true">🌸</i><b>מנדלה לצביעה</b><small>אחרת בכל לחיצה</small></Link>
    </div>
    {GROUPS.map(([title, sub, slugs, id]) => <section key={id} id={id}>
      <h2>{title}</h2><p className="mytime-sub">{sub}</p>
      <div className="mytime-grid">{slugs.map(s => bySlug[s]).filter(Boolean).map(g => <Link key={g.slug} to={url(g.slug)} onClick={keep(g.slug)}>
        <i aria-hidden="true">{g.emoji}</i><span><b>{g.name}</b><small>{g.tagline}</small></span></Link>)}</div>
    </section>)}
    <SeoBody faq={FAQ} />
  </div>
}
