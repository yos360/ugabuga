import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import { MENU_GROUPS, MENU_DOMAINS, CLASSROOM_MENU } from '../../data/siteMenu'
import { MINI_TOOLS } from './mini/index'

const DOMAINS = [...MENU_DOMAINS, CLASSROOM_MENU]

const DESC = Object.fromEntries([
  { to: '/tools/certificates', emoji: '🏅', title: 'מחולל תעודות', desc: 'סיום, הצטיינות, הוקרה, קורסים וספורט. תעודה לכל שם ברשימה.' },
  { to: '/tools/trivia-quiz', emoji: '🎯', title: 'טריוויה', desc: 'טריוויה עם מצבי משחק, ניקוד ותחרות.' },
  { to: '/tools/truth-or-buga', emoji: '🎭', title: 'אמת או בוגה', desc: 'משחק אמת/שקר עם נושאים, קבוצות וניקוד.' },
  { to: '/tools/buga-town', emoji: '🏙️', title: 'בוגה טאון', desc: 'משחק לוח של עיר ונכסים עם קוביות, ל-2–4 שחקנים.' },
  { to: '/tools/escape-rooms', emoji: '🔐', title: 'חדרי בריחה', desc: 'חדרים דיגיטליים וקיטים להנחיה.' },
  { to: '/tools/secret-codes', desc: 'מצפינים ומפענחים הודעות, עם דפים להדפסה לגן ולכיתות א–ו.' },
  { to: '/tools/riddles', emoji: '🧩', title: 'חידות', desc: 'מאגר חידות לפי נושא, גיל וקושי.' },
  { to: '/tools/emoji-studio', emoji: '😀', title: 'אימוג׳י סטודיו', desc: 'מנחשים שירים וסרטים באימוג׳ים — או בונים משחק משלכם.' },
  { to: '/tools/bingo-maker', emoji: '🎟️', title: 'מחולל בינגו', desc: 'כרטיסיות בינגו מוכנות או מותאמות אישית.' },
  { to: '/tools/word-search-maker', emoji: '🔎', title: 'מחולל תפזורת', desc: 'צרו תפזורות לפי מילים ונושאים.' },
  { to: '/tools/worksheet-maker', emoji: '📝', title: 'מחולל דפי עבודה', desc: 'כותבים מילים ומקבלים דף עבודה: העתקה, אות חסרה, מילה מבולבלת והתאמה.' },
  { to: '/rubiks-cube', emoji: '🧊', title: 'פתרון קובייה הונגרית', desc: '7 שלבים למתחילים עם הדגמה חיה ואלגוריתמים.' },
  { to: '/tools/scavenger-hunt-maker', emoji: '🗺️', title: 'חפש את המטמון', desc: 'רמזים ומשימות מוכנים להפעלה.' },
  { to: '/tools/team-generator', emoji: '🎲', title: 'מחלק קבוצות', desc: 'חלוקה מהירה לקבוצות.' },
  { to: '/tools/random-picker', emoji: '🎡', title: 'גלגל מזל', desc: 'גלגל מזל שמסתובב ובוחר שם, פרס או משימה.' },
  { to: '/tools/countdown-timer', emoji: '⏱️', title: 'טיימר', desc: 'טיימר גדול למשחקים וכיתה.' },
  { to: '/tools/scoreboard', emoji: '📊', title: 'לוח ניקוד', desc: 'ניקוד קבוצות בזמן אמת.' },
  { to: '/tools/dice', emoji: '🎲', title: 'קובייה', desc: 'קובייה וירטואלית למשחקים.' },
  { to: '/tools/coin-flip', emoji: '🪙', title: 'הטלת מטבע', desc: 'בחירה מהירה בין שתי אפשרויות.' },
  { to: '/tools/spin-the-bottle', emoji: '🔄', title: 'סובב את הבקבוק', desc: 'משחק חברתי מהיר.' },
  { to: '/tools/drawing-prompt', emoji: '🎨', title: 'מה לצייר?', desc: 'רעיונות ציור ומשימות יצירה.' },
  { to: '/tools/joke', emoji: '😂', title: 'בדיחה של בוגה', desc: 'בדיחה מהירה לפתיחת פעילות.' },
  { to: '/calculator', desc: 'כמה פיצות, שתייה וחטיפים צריך למסיבה.' },
  { to: '/invitation', desc: 'הזמנה אישית ליום הולדת — להדפסה או לוואטסאפ.' },
  { to: '/greeting', desc: 'ברכה אישית ליום הולדת בכמה קליקים.' },
  { to: '/tools/bring-list', desc: 'רשימה שיתופית: כל הורה תופס פריט בקישור אחד.' },
  { to: '/tools/sign-up', desc: 'שעות, ימים או תפקידים: כל אחד תופס מקום בקישור אחד.' },
  { to: '/rsvp', desc: 'קישור אחד בוואטסאפ: מי מגיע, כמה ילדים, אלרגיות ומי עוד לא ענה.' },
  { to: '/secret-friend', desc: 'הגרלת גמד וענק עם קישור אישי לכל משתתף, גם למשלוח מנות ולחנוכה.' },
  { to: '/thank-you-wall', desc: 'כל הורה כותב ברכה לגננת או למורה, ובסוף מדפיסים חוברת מתנה.' },
  { to: '/tools/birthday-famous', desc: 'אילו מפורסמים נולדו באותו תאריך.' },
  { to: '/gifts', desc: 'רעיונות למתנות לפי גיל ותקציב.' },
  { to: '/suppliers', desc: 'מפעילים, קוסמים, עוגות וצילום — פונים ישירות.' },
  { to: '/classroom/quiz', desc: 'התלמידים עונים מהטלפון, הציונים נבדקים לבד.' },
  { to: '/classroom/first-grade', desc: 'כתיבה, שעון, חשבון וקריאה בתרגול משחקי.' },
  { to: '/tools/eretz-ir', desc: 'ארץ עיר עם אותיות, טיימר וניקוד.' },
  { to: '/tools/experiment-maker', desc: 'בוחרים ניסוי, ממלאים דף חקר ומדפיסים.' },
  { to: '/printables/roots-project', desc: 'פרויקט משפחתי עם תמונות, סיפורים וציר זמן.' },
  { to: '/games/kindergarten', desc: 'משחקים קצרים ופשוטים לגן.' },
  { to: '/printables', desc: 'ספרייה של דפי פעילות לפי גיל ונושא.' },
  { to: '/printables/coloring', desc: 'דפי צביעה להדפסה בחינם.' },
  { to: '/printables/mandalas', desc: '70 מנדלות לילדים ולגדולים.' },
  { to: '/tools/crossword-maker', desc: 'מכניסים מילים ומקבלים תשבץ להדפסה.' },
].map(t => [t.to, t.desc]))

const FAQ = [
  { q: 'הכלים עולים כסף או דורשים הרשמה?', a: 'לא. כל הכלים חינמיים ונפתחים ישר בדפדפן, בטלפון, במחשב או על הלוח החכם בכיתה — בלי הורדה ובלי הרשמה.' },
  { q: 'איזה כלי מתאים להגרלה בכיתה?', a: 'גלגל המזל מסתובב מול כולם ובוחר שם באקראי, ואפשר לסמן בו "בלי חזרות". לחלוקה לקבוצות יש מחלק קבוצות, ולתור מספרי — מחולל מספר אקראי.' },
  { q: 'אפשר להשתמש בכלים במסיבת יום הולדת?', a: 'בהחלט: טיימר לפנטומימה, לוח ניקוד לתחרות, קוביה דיגיטלית למשחקי קופסה, וגלגל מזל להגרלת פרסים ומשימות.' },
]

export default function ToolsIndex() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 buga-fade-in">
      <SEO title="כלים אונליין לילדים ולמורים — גלגל מזל, טיימר, קוביה ועוד" description="כלים אונליין בחינם לכיתה ולמסיבה: גלגל מזל, טיימר, קוביה דיגיטלית, מחלק קבוצות, לוח ניקוד, תפזורת, בינגו, טריוויה וחדרי בריחה — בלי הרשמה." path="/tools" structuredData={faqSchema(FAQ)} />
      <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'כלים' }]} />
      <div className="text-center mb-8">
        <h1 className="text-4xl sm:text-5xl mb-3">🛠️ כל הכלים של עוגה בוגה</h1>
        <p className="mx-auto max-w-2xl text-lg text-[var(--foreground)]/75">כלים אונליין לילדים ולמורים — כל מה שאפשר להפעיל מיד: בכיתה, במסיבה, בבית או עם חברים.</p>
      </div>
      <Link to="/tools/party-slides" className="mb-6 block rounded-xl border-2 border-violet-300 bg-violet-50 p-4 text-center font-black text-violet-950">🎉 ערב מצגות מצחיק עם חברים — בוחרים, עורכים ומורידים PPTX</Link>
      <nav aria-label="תחומי האתר" className="mb-8 flex flex-wrap justify-center gap-2">
        {DOMAINS.map(d => <a key={d.id} href={`#domain-${d.id}`} className="wobbly border-2 border-[var(--border)] bg-[var(--card)] px-4 py-2 font-bold"><span aria-hidden="true">{d.icon}</span> {d.label}</a>)}
      </nav>
      {DOMAINS.map(domain => (
        <section key={domain.id} id={`domain-${domain.id}`} className="mb-12 scroll-mt-24">
          <h2 className="mb-4 text-3xl font-black"><Link to={domain.to} className="hover:underline"><span aria-hidden="true">{domain.icon}</span> {domain.label}</Link></h2>
          {MENU_GROUPS.filter(g => g.domain === domain.id).map(group => (
            <div key={group.title} className="mb-8">
              <h3 className="mb-3 text-xl font-bold"><Link to={group.to} className="hover:underline">{group.title}</Link></h3>
              <div className="grid auto-rows-fr gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {group.items.map((tool, index) => (
                  <Link key={tool.to} to={tool.to} className={`h-full card-lift wobbly-md border-2 border-[var(--border)] bg-[var(--card)] p-5 sketch-shadow-rich ${index % 2 ? 'rotate-1' : '-rotate-1'}`}>
                    <span className="text-4xl">{tool.icon}</span>
                    <h4 className="mt-3 text-2xl font-bold">{tool.label}</h4>
                    {DESC[tool.to] && <p className="mt-2 text-[var(--foreground)]/75">{DESC[tool.to]}</p>}
                    <span className="mt-4 inline-block font-display text-lg font-bold underline decoration-dashed">פתחו ←</span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </section>
      ))}
      <section id="quick-tools" className="mb-12 scroll-mt-24">
        <h2 className="mb-4 text-3xl font-black">⚡ כלים מהירים: משחקים, מחוללים וכלי כיתה</h2>
        <ul className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
          {MINI_TOOLS.map(([slug, , emoji, name]) => <li key={slug}><Link to={`/tools/${slug}`} className="block h-full card-lift wobbly-sm border-2 border-[var(--border)] bg-[var(--card)] p-3 font-bold"><span aria-hidden="true" className="text-2xl">{emoji}</span> {name}</Link></li>)}
        </ul>
      </section>
      <section className="mt-10 wobbly border-2 border-[var(--border)] bg-[var(--postit)] p-6 sketch-shadow-rich">
        <h2 className="text-2xl font-bold">איך לבחור את הכלי הנכון?</h2>
        <div className="mt-4 grid gap-4 text-sm leading-relaxed sm:grid-cols-3">
          <p><strong>ללמידה וידע:</strong> בחרו טריוויה, חידות או אמת או בוגה. מתאימים לחזרה על ידע, לשבירת קרח ולתחרות בין קבוצות.</p>
          <p><strong>להפעלה קבוצתית:</strong> בוגה טאון, חדרי בריחה, בינגו ולוח ניקוד מתאימים לכיתה, למסיבה או למפגש עם חברים.</p>
          <p><strong>למנחה:</strong> אפשר לפתוח טיימר, לחלק קבוצות, להגריל שמות ולהדפיס חומרים. בכל כלי מופיעות הוראות קצרות לפני ההפעלה.</p>
        </div>
        <p className="mt-5 border-t border-[var(--border)]/40 pt-3 text-xs">התוכן העובדתי עובר בדיקה לפני פרסום. תוכן שמשתנה עם הזמן יסומן ככזה וייבדק מחדש לפני שימוש.</p>
      </section>
      <div className="mt-10"><SeoBody paragraphs={[<>הכי שימושיים: <Link to="/tools/random-picker" className="underline font-bold">גלגל מזל</Link> להגרלת שמות ופרסים, <Link to="/tools/countdown-timer" className="underline font-bold">טיימר אונליין</Link> לפנטומימה ולאתגרים, <Link to="/tools/dice" className="underline font-bold">קוביה דיגיטלית</Link> למשחקי קופסה, <Link to="/tools/team-generator" className="underline font-bold">מחלק קבוצות</Link> ו<Link to="/tools/scoreboard" className="underline font-bold">לוח ניקוד</Link> לתחרויות. ליצירת דפים: <Link to="/tools/word-search-maker" className="underline font-bold">תפזורת בעברית</Link>, <Link to="/tools/crossword-maker" className="underline font-bold">תשבץ אישי</Link> ו<Link to="/tools/bingo-maker" className="underline font-bold">מחולל בינגו</Link>.</>]} faq={FAQ} related={[{ label: 'משחקי אונליין', href: '/online-games' }, { label: 'דפים להדפסה', href: '/printables' }, { label: 'משחקים לילדים', href: '/games' }]} /></div>
    </div>
  )
}

