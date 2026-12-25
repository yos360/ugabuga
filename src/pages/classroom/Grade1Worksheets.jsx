import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'

// One page that gathers the first-grade worksheets and games that already exist on the site.
const PATH = '/printables/grade-1-worksheets'

const GROUPS = [
  { title: 'עברית וקריאה', items: [
    { to: '/printables/hebrew-worksheets-grade-1', title: 'דפי עבודה לעברית', desc: 'חומר תרגול לכיתה א׳ בקריאה וכתיבה, מוכן להדפסה.' },
    { to: '/learn/reading/grade-1', title: 'קריאה לכיתה א׳', desc: 'שיעורים קצרים עם שאלות ותרגול קריאה.' },
    { to: '/letters', title: 'לימוד אותיות', desc: 'עמוד לכל אות: איך כותבים, מילים ודף תרגול.' },
    { to: '/letters/sounds', title: 'צליל פותח וצליל סוגר', desc: 'משחק ודפי עבודה: באיזו אות מתחילה המילה?' },
  ] },
  { title: 'למורה של כיתה א׳', items: [
    { to: '/classroom/warm-up', title: 'חימום לפני השיעור', desc: 'הפסקת תנועה של 2–5 דקות על המקרן, עם טיימר.' },
    { to: '/printables/letter-flashcards', title: 'כרטיסיות אותיות', desc: 'כרטיסיות להדפסה ללוח, למרכזי למידה ולמשחקים.' },
    { to: '/classroom/report-card-comments', title: 'הערכה מילולית בתעודה', desc: 'בנק משפטים מוכנים לתלמיד ולתלמידה.' },
    { to: '/classroom/by-grade', title: 'חומרים למורים לפי כיתה', desc: 'כל הכלים לכיתה, מסודרים לפי שכבת גיל.' },
  ] },
  { title: 'חוברות עבודה', items: [
    { to: '/booklets/hebrew-grade-1', title: 'חוברת עברית לכיתה א׳', desc: 'חוברת שלמה להדפסה או לשמירה כ־PDF.' },
    { to: '/booklets/math-grade-1', title: 'חוברת חשבון לכיתה א׳', desc: 'חוברת שלמה להדפסה או לשמירה כ־PDF.' },
    { to: '/booklets/spelling', title: 'חוברת שגיאות כתיב', desc: '14 עמודים לכיתות א׳–ג׳, עם דף תשובות.' },
  ] },
  { title: 'חשבון', items: [
    { to: '/printables/math-worksheets', title: 'דפי עבודה בחשבון', desc: 'תרגילים חדשים בכל הדפסה, לפי כיתה.' },
    { to: '/math/games/grade-1', title: 'משחקי חשבון לכיתה א׳', desc: 'שלושה משחקי חשבון אונליין לפי תוכנית הלימודים.' },
    { to: '/holidays/hanukkah/math', title: 'חשבון של חנוכה', desc: 'בעיות מילוליות עם נרות וסופגניות, לכיתה א׳ ומעלה.' },
  ] },
  { title: 'דפי עבודה לחגים', items: [
    { to: '/holidays/hanukkah/grade/grade-1', title: 'דפי עבודה לחנוכה לכיתה א׳', desc: 'בעיות מילוליות, קריאה ותפזורת.' },
    { to: '/holidays/tu-bishvat/grade', title: 'דפי עבודה לט״ו בשבט', desc: 'דף עבודה קצר לכל שכבה, כולל כיתה א׳.' },
  ] },
]

export default function Grade1Worksheets() {
  return <main className="mx-auto max-w-4xl px-4 py-8">
    <SEO title="דפי עבודה לכיתה א׳ להדפסה: חומרים למורה ולהורים, בחינם" description="חומרים ודפי עבודה לכיתה א׳ להדפסה: עברית, קריאה, אותיות, חשבון, חוברות וחגים. למורות ולהורים, בחינם ובלי הרשמה, ומותר לצלם לכל הכיתה." path={PATH} />
    <header className="text-center">
      <h1 className="text-4xl font-bold sm:text-5xl">✏️ דפי עבודה לכיתה א׳</h1>
      <p className="mx-auto mt-3 max-w-2xl text-lg text-[var(--muted-foreground)]">
        כל החומר לכיתה א׳ באתר במקום אחד: עברית וקריאה, אותיות, חשבון ודפי עבודה לחגים. בוחרים נושא, פותחים, ומדפיסים או פותרים על המסך.
      </p>
      <p className="mx-auto mt-3 max-w-2xl rounded-2xl bg-green-50 px-4 py-3 text-lg font-bold">👩‍🏫 למורות: מותר להדפיס ולצלם את הדפים לכל התלמידים בכיתה, בחינם ובלי הרשמה.</p>
    </header>
    {GROUPS.map(g => <section key={g.title} className="mt-8">
      <h2 className="mb-3 text-2xl font-bold">{g.title}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {g.items.map(it => <Link key={it.to} to={it.to} className="rounded-2xl border-2 border-slate-200 bg-white p-4 hover:border-green-300">
          <span className="block text-lg font-bold">{it.title}</span>
          <span className="mt-1 block text-[var(--muted-foreground)]">{it.desc}</span>
        </Link>)}
      </div>
    </section>)}
    <p className="mt-10 text-center text-[var(--muted-foreground)]">
      מחפשים משהו אחר לכיתה א׳? <Link to="/request" className="font-bold underline">בקשו דף</Link>.
    </p>
  </main>
}
