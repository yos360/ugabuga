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
  { title: 'חשבון', items: [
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
    <SEO title="דפי עבודה לכיתה א׳ — להדפסה ולתרגול" description="כל דפי העבודה, המשחקים והתרגולים לכיתה א׳ במקום אחד: עברית, קריאה, אותיות, חשבון ודפי חגים. חינם ובלי הרשמה." path={PATH} />
    <header className="text-center">
      <h1 className="text-4xl font-bold sm:text-5xl">✏️ דפי עבודה לכיתה א׳</h1>
      <p className="mx-auto mt-3 max-w-2xl text-lg text-[var(--muted-foreground)]">
        כל החומר לכיתה א׳ באתר במקום אחד: עברית וקריאה, אותיות, חשבון ודפי עבודה לחגים. בוחרים נושא, פותחים, ומדפיסים או פותרים על המסך.
      </p>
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
