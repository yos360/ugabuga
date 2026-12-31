import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import KingdomChessBanner from '../../components/games/KingdomChessBanner'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import QuickAnswer from '../../components/ui/QuickAnswer'
import { faqSchema } from '../../components/ui/SeoBody'
import { ARCADE } from '../../arcade/registry'
import { BOARD_GAMES } from '../../boardgames/registry'
import { useDailyChallenge } from '../../arcade/useDailyChallenge'
import '../../arcade/arcade.css'

// /online-games — quick puzzle games that open full screen on phone and computer.
const FAQ = [
  { q: 'איפה יש משחקים ללא פרסומות?', a: 'כאן. בכל המשחקים בעמוד הזה לא קופצת פרסומת מהמהלך הראשון ועד סוף המשחק: לא צריך לצפות בסרטון כדי לעבור שלב, ולא משלמים כדי להסיר פרסומות. בין משחק למשחק אפשר לראות הצעות של האתר עצמו.' },
  { q: 'המשחקים באמת בחינם?', a: 'כן. כל משחקי האונליין חינמיים, בלי הורדה, בלי הרשמה ובלי פרסומות בתוך המשחק. הם נפתחים ישר בדפדפן, בטלפון ובמחשב.' },
  { q: 'אילו משחקי חשיבה מתאימים לילדים צעירים?', a: 'מגיל 5–6: משחק זיכרון, מיון כדורים וסודוקו 4×4. מגיל 8: פקק תנועה, 2048, פאזל 15 ושולה מוקשים. לכל משחק כתוב הגיל המומלץ. בחלק מהמשחקים זמינים גם רמזים או ביטול מהלך.' },
  { q: 'אפשר לשחק שניים על אותו מסך?', a: 'כן. ארבע בשורה, איקס עיגול ושחמט אפשר לשחק שניים על אותו טלפון או מחשב — או נגד המחשב. צוללות הוא משחק לשחקן אחד נגד המחשב.' },
  { q: 'המשחקים עובדים בטלפון ובטאבלט?', a: 'כן. כל משחק מותאם למסך מגע: לוחצים „שחקו” והמשחק נפתח על כל המסך. אין צורך להתקין דבר, וההתקדמות באתגר היומי נשמרת בדפדפן של אותו מכשיר.' },
  { q: 'אפשר לשחק בכיתה על הלוח החכם?', a: 'כן. המשחקים נפתחים על כל המסך ומתאימים להפסקה פעילה או לפתיחת שיעור: האתגר היומי זהה לכל הכיתה, ובמרתון המשחקים אפשר להתחרות מי מסיים מהר יותר. לחידון לכל הכיתה מהטלפונים יש את בוגה לייב.' },
]
// "Which game for which age" guide under the grid (slugs from the arcade registry)
const BY_AGE = [
  { age: 'גיל 4–6', text: 'משחקים קצרים בלי קריאה: זיכרון, מצאו את בוגה, הכו בחפרפרת, מרוץ מכוניות ומשחק הלבשה.', games: ['memory', 'find-buga', 'whack-a-mole', 'car-race', 'dress-up'] },
  { age: 'גיל 7–9', text: 'כאן מתחילים לתכנן כמה צעדים קדימה: פקק תנועה, מצאו את ההבדלים, פאזל 15 וצוללות.', games: ['traffic-jam', 'find-differences', 'sliding-puzzle', 'battleship'] },
  { age: 'גיל 10 ומעלה ומבוגרים', text: 'אתגרים ארוכים יותר של היגיון וחשבון: 2048, סודוקו, שולה מוקשים ובוגה 24.', games: ['merge-2048', 'sudoku', 'minesweeper', 'buga-24'] },
]
// Age buttons at the top: a game belongs to the band of the age it starts at.
const BANDS = [
  { id: 'all', label: 'כל הגילאים', fits: () => true },
  { id: 'gan', label: 'גן, גיל 3 עד 5', fits: a => a <= 5 },
  { id: 'ab', label: 'כיתות א׳–ב׳', fits: a => a === 6 || a === 7 },
  { id: 'cd', label: 'כיתות ג׳–ד׳', fits: a => a === 8 || a === 9 },
  { id: 'big', label: 'גיל 10 ומעלה', fits: a => a >= 10 },
].map(b => ({ ...b, games: ARCADE.filter(g => b.fits(parseInt(g.ages, 10))) }))
const TWO_PLAYER_BOARD = ['checkers', 'backgammon', 'chess', 'reversi', 'mancala', 'dots-and-boxes']

export default function OnlineGamesHub() {
  const daily = useDailyChallenge()
  const { hash } = useLocation()
  const [band, setBand] = useState('all')
  const grid = useRef(null)
  const shown = BANDS.find(b => b.id === band)
  const pickBand = id => { setBand(id); setTimeout(() => grid.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60) }
  // footer/board-games links point at #two-players; scroll there after the page's scroll-to-top
  useEffect(() => {
    if (hash !== '#two-players') return undefined
    const t = setTimeout(() => document.getElementById('two-players')?.scrollIntoView({ behavior: 'smooth' }), 80)
    return () => clearTimeout(t)
  }, [hash])
  const twoPlayer = ARCADE.filter(g => g.twoPlayer)
  const boardTwo = TWO_PLAYER_BOARD.map(s => BOARD_GAMES.find(g => g.slug === s)).filter(Boolean)
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'משחקי אונליין לילדים – עוגה בוגה',
    itemListElement: ARCADE.map((g, i) => ({ '@type': 'ListItem', position: i + 1, url: `https://ugabuga.co.il/online-games/${g.slug}`, name: g.name })),
  }
  return (
    <div className="arc-page" dir="rtl">
      <SEO title="משחקים אונליין לילדים בחינם, ללא פרסומות במשחק" description="משחקים אונליין לילדים בחינם, ללא פרסומות באמצע המשחק, בלי הרשמה ובלי הורדה: אתגר יומי חדש, משחקים לשניים (ארבע בשורה, איקס עיגול), צוללות, סוליטר, ספיידר סוליטר, שולה מוקשים, סודוקו, משחק זיכרון, נחש, 2048, קוביות מעופפות בתלת־ממד ועוד. ישר מהדפדפן, על כל המסך, עם מוזיקה נעימה — במחשב ובטלפון." path="/online-games" structuredData={[schema, faqSchema(FAQ)]} />
      <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'משחקי אונליין' }]} />
      <header className="arc-hero">
        <h1>🕹️ משחקים אונליין לילדים, ללא פרסומות במשחק</h1>
        <p>משחקי אונליין בחינם לילדים ולמבוגרים: הקלאסיקות שכולם אוהבים — צוללות, ארבע בשורה, איקס עיגול, סוליטר, שולה מוקשים, סודוקו, נחש ועוד — לצד משחקי חשיבה ופאזלים מקוריים. בלי הורדה, בלי הרשמה ובלי פרסומות בתוך המשחק. כל משחק נפתח על כל המסך, עם מוזיקת רקע נעימה (אפשר להשתיק ב־🎵).</p>
      </header>
      <KingdomChessBanner />
      <QuickAnswer q="איפה משחקים משחקי חשיבה אונליין בחינם בלי הורדה?" a="כאן: צוללות, ארבע בשורה, איקס עיגול, סוליטר, שולה מוקשים, סודוקו, נחש, 2048 ועוד משחקי חשיבה — ישר מהדפדפן, על כל המסך, בטלפון ובמחשב. בלי הורדה, בלי הרשמה ובלי פרסומות בתוך המשחק, וכל יום יש אתגר יומי חדש." rows={[['מספר משחקים', `${ARCADE.length} משחקים`], ['משחקים לשניים', 'ארבע בשורה, איקס עיגול, צוללות'], ['מתאים ל', 'ילדים ומבוגרים, בבית ובכיתה'], ['מחיר', 'חינם, בלי הורדה ובלי הרשמה']]} updated="2026-12-26" />
      <div className="arc-related" role="group" aria-label="בחירת משחקים לפי גיל" style={{ marginBottom: 18 }}>
        <span>משחקים לפי גיל:</span>
        {BANDS.map(b => <button key={b.id} type="button" className="arc-band" aria-pressed={band === b.id} onClick={() => pickBand(b.id)}>{b.label} ({b.games.length})</button>)}
      </div>
      <Link to="/online-games/today" className="dl-banner" style={{ '--game-color': ARCADE.find(g => g.slug === daily.slug)?.color }}>
        <span className="dl-banner-art" aria-hidden="true">{daily.emoji}</span>
        <span><b>🌟 אתגר היום: {daily.name}</b><small>{daily.goal} · אותו אתגר לכולם, מתחלף כל יום</small></span>
        <span className="arc-play-chip">▶ לאתגר</span>
      </Link>
      <Link to="/adults/my-time" className="dl-banner" style={{ '--game-color': '#c9e4dc' }}>
        <span className="dl-banner-art" aria-hidden="true">☕</span>
        <span><b>הזמן שלי: משחקים מרגיעים למבוגרים</b><small>סוליטר, סודוקו, מילים וקלפים · בלי פרסומות באמצע</small></span>
        <span className="arc-play-chip">לקחת הפסקה</span>
      </Link>
      <Link to="/online-games/marathon" className="dl-banner" style={{ '--game-color': '#ffd23f' }}>
        <span className="dl-banner-art" aria-hidden="true">🏃</span>
        <span><b>🏃 מרתון משחקים: 8 משחקים ברצף</b><small>כל שלב ממשחק אחר · שעון אחד · מי מסיים הכי מהר?</small></span>
        <span className="arc-play-chip">▶ למרתון</span>
      </Link>
      <Link to="/brain-games" className="dl-banner" style={{ '--game-color': '#a5dac9' }}>
        <span className="dl-banner-art" aria-hidden="true">🧠</span>
        <span><b>מעבדת החשיבה: גפרורים, מים, נהר ובוגה IQ</b><small>שבעה משחקים · מדריכים · חידה יומית בתוך בוגה IQ</small></span>
        <span className="arc-play-chip">לבחירת אתגר</span>
      </Link>
      <Link to="/start" className="dl-banner" style={{ '--game-color': '#ffb3c7' }}>
        <span className="dl-banner-art" aria-hidden="true">👇</span>
        <span><b>לא יודעים במה להתחיל?</b><small>עמוד ניסיוני: להדפיס, לשחק, ללמוד או לחגוג — בלחיצה אחת</small></span>
        <span className="arc-play-chip">לעמוד</span>
      </Link>
      <div ref={grid} style={{ scrollMarginTop: 90 }}>
        <p aria-live="polite" style={{ textAlign: 'center', fontWeight: 800, margin: '18px 0 10px' }}>{band === 'all' ? 'כל המשחקים' : `${shown.label}: ${shown.games.length} משחקים שמתחילים בגיל הזה`}</p>
      </div>
      <div className="arc-grid">
        {band === 'all' && <a href="/online-games/arrow-maze-3d/" data-full-page className="arc-card" style={{ '--game-color': '#77c4aa' }}>
          <span className="arc-card-art" aria-hidden="true">✦</span>
          <h2>מבוך האור בתלת־ממד</h2>
          <p>פנו שלוש שכבות של חצים, שחררו את עמודי האבן וחשפו את התמונה.</p>
          <span className="arc-play-chip">▶ שחקו</span>
        </a>}
        {shown.games.map(g => (
          <Link key={g.slug} to={`/online-games/${g.slug}#play`} className="arc-card" style={{ '--game-color': g.color }}>
            <span className="arc-card-art" aria-hidden="true">{g.emoji}</span>
            <h2>{g.name}</h2>
            <p>{g.tagline}</p>
            <span className="arc-play-chip">▶ שחקו · גיל {g.ages}</span>
          </Link>
        ))}
      </div>
      <section className="arc-two" id="two-players" aria-labelledby="two-players-title">
        <h2 id="two-players-title">👥 משחקים לשניים</h2>
        <p>שניים על אותו טלפון או מחשב — כל אחד בתורו — או אחד נגד המחשב. מושלם להמתנה אצל הרופא, לנסיעה או לערב משחקים עם אחים וחברים.</p>
        <div className="arc-grid">
          <Link to="/chess" className="arc-card" style={{ '--game-color': '#d9b38c' }}>
            <span className="arc-card-art" aria-hidden="true">♟️</span>
            <h3>שחמט אונליין</h3>
            <p>שניים על אותו מסך, או נגד המחשב ברמת מתחיל, בינוני או מתקדם</p>
            <span className="arc-play-chip">▶ שחקו · גיל 6+</span>
          </Link>
          {twoPlayer.map(g => (
            <Link key={g.slug} to={`/online-games/${g.slug}#play`} className="arc-card" style={{ '--game-color': g.color }}>
              <span className="arc-card-art" aria-hidden="true">{g.emoji}</span>
              <h3>{g.name} לשניים</h3>
              <p>{g.tagline}</p>
              <span className="arc-play-chip">▶ שחקו · גיל {g.ages}</span>
            </Link>
          ))}
        </div>
        <p className="arc-related" style={{ marginTop: 16 }}>
          <span>ועוד משחקי לוח לשניים:</span>
          {boardTwo.map(g => <Link key={g.slug} to={`/board-games/${g.slug}`}>{g.emoji} {g.name}</Link>)}
        </p>
      </section>
      <section className="arc-box" style={{ maxWidth: 860, margin: '30px auto 0' }}>
        <h2>למה משחקי חשיבה טובים לילדים?</h2>
        <p style={{ lineHeight: 1.75, fontSize: 17, margin: 0 }}>
          פאזלים קצרים מאמנים תכנון, חשיבה מרחבית וסבלנות — ומרגישים כמו משחק ולא כמו שיעורי בית. בחלק מהמשחקים אפשר לקבל רמז או לבטל מהלך; האפשרויות מופיעות בתוך כל משחק.
          רוצים עוד? יש לנו גם <Link to="/board-games" className="underline font-bold">משחקי לוח קלאסיים</Link>, <Link to="/games" className="underline font-bold">מאגר משחקים לקבוצה ולכיתה</Link> ו<Link to="/letters/game" className="underline font-bold">משחק אותיות לגן</Link>.
        </p>
      </section>
      <section className="arc-box" style={{ maxWidth: 860, margin: '30px auto 0' }}>
        <h2>איזה משחק מתאים לאיזה גיל?</h2>
        {BY_AGE.map(b => (
          <div key={b.age} style={{ marginTop: 12 }}>
            <p style={{ fontWeight: 800, margin: 0 }}>{b.age}</p>
            <p style={{ lineHeight: 1.7, margin: 0 }}>{b.text}</p>
            <p className="arc-related" style={{ marginTop: 6 }}>
              {b.games.map(s => ARCADE.find(g => g.slug === s)).filter(Boolean).map(g => <Link key={g.slug} to={`/online-games/${g.slug}#play`}>{g.emoji} {g.name}</Link>)}
            </p>
          </div>
        ))}
        <p style={{ lineHeight: 1.75, marginTop: 16 }}>
          משחקים לנסיעה, להמתנה ולטיסה? ב<Link to="/travel" className="underline font-bold">בוגה במצב טיסה</Link> יש משחקים שעובדים גם בלי אינטרנט. אוהבים ריצה ותגובה מהירה? נסו את <Link to="/buga-run" className="underline font-bold">בוגה בורח — משחק ריצה בתלת־ממד</Link>. לילדים בגן יש <Link to="/kids" className="underline font-bold">אזור ילדים</Link> עם משחקים פשוטים עוד יותר.
        </p>
      </section>
      <section className="arc-box" style={{ maxWidth: 860, margin: '30px auto 0' }}>
        <h2>שאלות נפוצות</h2>
        {FAQ.map(f => <div key={f.q} style={{ marginTop: 12 }}><p style={{ fontWeight: 800, margin: 0 }}>{f.q}</p><p style={{ lineHeight: 1.7, margin: 0 }}>{f.a}</p></div>)}
        <p style={{ lineHeight: 1.75, marginTop: 16 }}>עוד משחקי חשיבה באתר: <Link to="/sudoku" className="underline font-bold">סודוקו אונליין</Link>, <Link to="/logic-puzzles" className="underline font-bold">תשבצי היגיון</Link>, <Link to="/chess" className="underline font-bold">שחמט נגד המחשב</Link> ו<Link to="/printables/mazes" className="underline font-bold">מבוכים להדפסה</Link>.</p>
      </section>
    </div>
  )
}
