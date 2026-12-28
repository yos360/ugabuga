import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import { faqSchema } from '../../components/ui/SeoBody'
import QuickAnswer from '../../components/ui/QuickAnswer'
import NotFound from '../NotFound'
import { ARCADE, arcadeGame } from '../../arcade/registry'
import { enterFullscreen } from '../../arcade/stage'
import ArcadeStage from '../../arcade/ArcadeStage'
import { shareGameText } from '../../arcade/stage'
import { shareOnFacebook, shareOnWhatsApp } from '../../utils/share'
import { WhatsAppIcon } from '../../components/layout/WhatsAppShare'
import '../../arcade/arcade.css'
import CourtArt from '../../arcade/games/solitaire/CourtArt'
import '../../arcade/games/solitaire/landing.css'

const MatchstickCorner = lazy(() => import('../../arcade/MatchstickCorner'))
const FindBugaDaily = lazy(() => import('../../components/FindBugaDaily'))
// /online-games/:slug — the page explains the game (for parents and for Google);
// "play" opens the full-screen stage on top (#play in the URL, so Back closes it).
export default function OnlineGamePage() {
  const { slug } = useParams()
  const game = arcadeGame(slug)
  const { hash } = useLocation()
  const navigate = useNavigate()
  const pushed = useRef(false)
  const playing = !!game && (hash === '#play' || (['word-wheel-crossword', 'pairs-to-ten', 'kakuro', 'block-puzzle'].includes(slug) && !hash))

  useEffect(() => { if (!playing) pushed.current = false }, [playing])
  // Phones: once the hero's play button scrolls away, a play bar stays at the bottom.
  const playBtn = useRef(null)
  const [heroGone, setHeroGone] = useState(false)
  useEffect(() => {
    const el = playBtn.current
    if (!el || typeof IntersectionObserver === 'undefined') return undefined
    const io = new IntersectionObserver(([e]) => setHeroGone(!e.isIntersecting && e.boundingClientRect.top < 0))
    io.observe(el)
    return () => io.disconnect()
  }, [slug])
  // No automatic full screen: the browser's "swipe to exit" banner covers the game. The ⛶ button is there for whoever wants it.
  const open = () => {
    enterFullscreen()
    pushed.current = true
    navigate({ hash: '#play' })
  }
  const close = useCallback(() => {
    if (pushed.current) navigate(-1)
    else navigate({ hash: ['word-wheel-crossword', 'pairs-to-ten', 'kakuro', 'block-puzzle'].includes(slug) ? '#rules' : '' }, { replace: true })
  }, [navigate, slug])

  if (!game) return <NotFound />
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'VideoGame',
    name: game.name,
    description: game.description,
    url: `https://ugabuga.co.il/online-games/${game.slug}`,
    inLanguage: 'he',
    genre: game.genre || 'Puzzle',
    gamePlatform: ['Web browser', 'Mobile', 'Desktop'],
    applicationCategory: 'Game',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'ILS' },
    publisher: { '@type': 'Organization', name: 'עוגה בוגה' },
  }
  const others = ARCADE.filter(g => g.slug !== game.slug)
  // מחפשים "משחקים ללא פרסומות" (בעל האתר, 27.12.2026). נכון לכל משחק כאן: ראו src/utils/playQuiet.js.
  const title = /פרסומות/.test(game.seoTitle) || game.seoTitle.length > 50 ? game.seoTitle : `${game.seoTitle}, ללא פרסומות`
  return (
    <div className={`arc-page${slug === 'solitaire' ? ' sol-page' : ''}`} dir="rtl" style={{ '--game-color': game.color }}>
      <SEO title={title} description={game.description} path={`/online-games/${game.slug}`} structuredData={game.faq ? [schema, faqSchema(game.faq)] : schema} />
      <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'משחקי אונליין', href: '/online-games' }, { label: game.name }]} />
      <header className="arc-hero">
        <h1>{slug === 'solitaire' ? '♠' : game.emoji} {game.h1 || game.name}</h1>
      </header>
      {slug === 'find-buga' && <><Suspense fallback={<div style={{ minHeight: 700 }} />}><FindBugaDaily /></Suspense><h2 className="mb-2 text-2xl font-black">ועכשיו המשחק הגדול: 12 שלבים</h2></>}
      <section className="arc-play-hero">
        {slug === 'solitaire' ? <div className="sol-hero-art" aria-hidden="true"><div className="sol-hero-card sol-hero-ace"><b>A<br />♠</b><span>♠</span></div><div className="sol-hero-card sol-hero-queen"><b>Q<br />♥</b><CourtArt rank={12} /></div><div className="sol-hero-card sol-hero-king"><b>K<br />♠</b><CourtArt rank={13} /></div></div> : <div className="arc-play-art" aria-hidden="true">{game.emoji}</div>}
        <div>
          {slug === 'solitaire' && <><span className="sol-hero-kicker">הקלפים המוכרים. רגע חדש לעצמכם.</span><h2 className="sol-hero-title">פותחים שולחן.<br />עושים קצת סדר.</h2></>}
          <p>{game.description}</p>
          <button ref={playBtn} type="button" className="arc-play-btn" onClick={open}>▶ שחקו עכשיו</button>
          <div className="arc-meta">
            <span>🎂 גיל {game.ages}</span><span>📱 טלפון ומחשב</span><span>🆓 חינם, בלי הרשמה</span><span>🚫 בלי פרסומות במשחק</span>
          </div>
        </div>
      </section>
      {slug === 'matchsticks'
        ? <Suspense fallback={<div style={{ minHeight: 480 }}><QuickAnswer {...game.quick} /></div>}><MatchstickCorner onPlay={open}><QuickAnswer {...game.quick} /></MatchstickCorner></Suspense>
        : game.quick && <QuickAnswer {...game.quick} />}
      <div className="arc-info">
        <section className="arc-box">
          <h2>איך משחקים?</h2>
          <ol>{game.how.map(s => <li key={s}>{s}</li>)}</ol>
        </section>
        <section className="arc-box">
          <h2>טיפים לאלופים</h2>
          <ul>{game.tips.map(s => <li key={s}>{s}</li>)}</ul>
          <h2 style={{ marginTop: 16 }}>מה זה מפתח?</h2>
          <ul>{game.skills.map(s => <li key={s}>{s}</li>)}</ul>
        </section>
      </div>
      {game.faq && (
        <section className="arc-box arc-faq">
          <h2>שאלות נפוצות</h2>
          {game.faq.map(f => <div key={f.q}><h3>{f.q}</h3><p>{f.a}</p></div>)}
        </section>
      )}
      {game.related && (
        <p className="arc-related">
          <span>עוד באותו נושא:</span>
          {game.related.map(r => <Link key={r.href} to={r.href}>{r.label}</Link>)}
        </p>
      )}
      <p style={{ textAlign: 'center', margin: '0 0 28px' }}>
        <button type="button" className="arc-share" style={{ width: 'auto', maxWidth: '100%', height: 'auto', minHeight: 50, fontSize: 18, padding: '10px 22px', whiteSpace: 'normal' }} onClick={() => shareOnWhatsApp(shareGameText(game))}>
          <WhatsAppIcon size={22} /> שתפו את המשחק בוואטסאפ
        </button>
        <button type="button" className="arc-share" style={{ width: 'auto', maxWidth: '100%', height: 'auto', minHeight: 50, fontSize: 18, padding: '10px 22px', whiteSpace: 'normal', background: '#1877f2' }} onClick={() => shareOnFacebook()}>
          📘 שתפו בפייסבוק
        </button>
      </p>
      {heroGone && !playing && <button type="button" className="arc-sticky-play no-print" onClick={open}>▶ שחקו עכשיו — {game.name}</button>}
      <section className="arc-more">
        <h2>עוד משחקי אונליין</h2>
        <div className="arc-grid">
          {others.map(g => (
            <Link key={g.slug} to={`/online-games/${g.slug}#play`} className="arc-card" style={{ '--game-color': g.color }}>
              <span className="arc-card-art" aria-hidden="true" style={{ height: 100, fontSize: 52 }}>{g.emoji}</span>
              <h2>{g.name}</h2>
              <p>{g.tagline}</p>
            </Link>
          ))}
        </div>
        <p style={{ textAlign: 'center', marginTop: 20 }}><Link to="/online-games" className="underline font-bold">לכל משחקי האונליין ←</Link></p>
      </section>
      {playing && <ArcadeStage game={game} onClose={close} />}
    </div>
  )
}
