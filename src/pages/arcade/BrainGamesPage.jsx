import { Suspense, lazy, useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import QuickAnswer from '../../components/ui/QuickAnswer'
import { faqSchema } from '../../components/ui/SeoBody'
import { BRAIN_PAGES } from '../../data/brainPages.js'
import { BRAIN_GAMES } from '../../arcade/brainRegistry.js'
import { ARCADE } from '../../arcade/registry.js'
import '../../arcade/arcade.css'

// Lazy: keeps the main entry under its size limit (tests/entry-budget.mjs).
const MatchstickDigits = lazy(() => import('../../arcade/MatchstickDigits.jsx'))
const minAge = game => parseInt(game.ages, 10)
// Filters of the hub: the age written on each game, and one main kind of thinking per game.
const AGES = [['all', 'כל הגילאים'], ['5', 'גיל 3 עד 5'], ['6', 'גיל 6 ו־7'], ['8', 'מגיל 8']]
const KINDS = {
  'זיכרון והתבוננות': ['memory', 'find-differences'],
  'היגיון והסקה': ['cut-the-wire', 'sudoku', 'minesweeper', 'kakuro', 'buga-iq', 'tic-tac-toe'],
  'תכנון צעדים': ['water-jugs', 'river-crossing', 'ball-sort', 'traffic-jam', 'arrow-escape', 'four-in-a-row', 'lights-out'],
  'צורות ומרחב': ['matchsticks', 'one-move', 'sliding-puzzle'],
}

const GameCard = ({ game, showAge }) => <Link to={`/online-games/${game.slug}#play`} className="arc-card" style={{ '--game-color': game.color }}><span className="arc-card-art" aria-hidden="true">{game.emoji}</span><h2>{game.name}</h2><p>{game.tagline}</p><span className="arc-play-chip">למשחק{showAge ? ` · גיל ${game.ages}` : ''}</span></Link>

function GameFinder({ games }) {
  const [age, setAge] = useState('all'), [kind, setKind] = useState('all')
  const shown = games.filter(g => (age === 'all' || (age === '8' ? minAge(g) >= 6 : age === '6' ? minAge(g) >= 4 && minAge(g) <= 6 : minAge(g) <= 5)) && (kind === 'all' || KINDS[kind].includes(g.slug)))
  return <>
    <div className="arc-related" role="group" aria-label="בחירה לפי גיל">{AGES.map(([id, label]) => <button key={id} type="button" className="arc-band" aria-pressed={age === id} onClick={() => setAge(id)}>{label}</button>)}</div>
    <div className="arc-related" role="group" aria-label="בחירה לפי סוג חשיבה"><button type="button" className="arc-band" aria-pressed={kind === 'all'} onClick={() => setKind('all')}>כל הסוגים</button>{Object.keys(KINDS).map(k => <button key={k} type="button" className="arc-band" aria-pressed={kind === k} onClick={() => setKind(k)}>{k}</button>)}</div>
    <p aria-live="polite" style={{ textAlign: 'center', fontWeight: 800, margin: '14px 0 10px' }}>{shown.length ? `${shown.length} משחקים` : 'אין משחק כזה לגיל הזה. נסו סוג אחר.'}</p>
    <div className="arc-grid">{shown.map(game => <GameCard key={game.slug} game={game} showAge />)}</div>
  </>
}

export default function BrainGamesPage({ topic = 'home' }) {
  const content = BRAIN_PAGES[topic]
  const home = topic === 'home'
  const own = content.games.map(slug => BRAIN_GAMES.find(game => game.slug === slug))
  // The hub starts with the games for the youngest and goes up by age.
  const games = home ? [...own, ...content.more.map(slug => ARCADE.find(game => game.slug === slug))].sort((a, b) => minAge(a) - minAge(b)) : own
  const from = age => games.filter(g => minAge(g) === age).map(g => g.name).join(', ')
  const list = { '@context': 'https://schema.org', '@type': 'ItemList', name: content.title, itemListElement: games.map((game, i) => ({ '@type': 'ListItem', position: i + 1, name: game.name, url: `https://ugabuga.co.il/online-games/${game.slug}` })) }
  return <article className="arc-page" dir="rtl">
    <SEO title={content.title} description={content.description} path={content.path} structuredData={[list, faqSchema(content.faq)]} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, ...(home ? [] : [{ label: 'משחקי חשיבה', href: '/brain-games' }]), { label: content.title }]} />
    <header className="arc-hero"><h1>🧠 {content.title}</h1><p>{content.intro}</p></header>
    {home ? <GameFinder games={games} /> : <div className="arc-grid">{games.map(game => <GameCard key={game.slug} game={game} />)}</div>}
    {home && <QuickAnswer q="איזה משחק חשיבה מתאים לאיזה גיל?" a="מתחילים במשחק שהגיל שלו מתאים, ועולים ברמה לפי מה שהילד נהנה ממנו. הגיל הוא המלצה, לא גבול." rows={[3, 4, 5, 6, 8].map(n => [`מגיל ${n}`, from(n)])} updated="2026-12-27" />}
    {content.sections.map(([title, text]) => <section className="arc-box" key={title} style={{ maxWidth: 880, margin: '24px auto', lineHeight: 1.85 }}><h2>{title}</h2><p>{text}</p></section>)}
    {topic === 'matchsticks' && <Suspense fallback={<div style={{ minHeight: 700 }} />}><MatchstickDigits example /></Suspense>}
    <section className="arc-box arc-faq" style={{ maxWidth: 880, margin: '24px auto' }}><h2>שאלות נפוצות</h2>{content.faq.map(({ q, a }) => <div key={q}><h3>{q}</h3><p>{a}</p></div>)}</section>
    <nav className="arc-related" aria-label="מדריכי חשיבה נוספים">{Object.entries(BRAIN_PAGES).filter(([key]) => key !== topic).map(([key, page]) => <Link key={key} to={page.path}>{page.title}</Link>)}{home && <Link to="/riddles/topics">חידות עם תשובות להדפסה</Link>}<Link to="/online-games">כל משחקי האונליין</Link></nav>
  </article>
}
