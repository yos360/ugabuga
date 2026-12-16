import { englishCounterpart } from '../../en/englishLinks'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import SpeakButton from '../../components/ui/SpeakButton'
import { HEBREW } from '../../data/letterLearning'

const faq = [
  { q: 'באיזה סדר כדאי ללמד אותיות בעברית?', a: 'אין חובה ללמד לפי סדר הא״ב. הרבה גננות ומורות מתחילות מאותיות שבשם של הילד ובמילים שהוא אוהב, ואז מוסיפות אות־שתיים בשבוע. מה שחשוב הוא לחזור הרבה ובקצרה.' },
  { q: 'מתי ילדים לומדים את כל האותיות?', a: 'רוב הילדים מכירים חלק מהאותיות כבר בגן חובה, ולומדים את כולן — כולל הצליל והכתיבה — במהלך כיתה א׳. הכנה משחקית בקיץ שלפני כיתה א׳ עוזרת מאוד.' },
  { q: 'מה זה כתב דפוס?', a: 'כתב דפוס הוא צורת האותיות המודפסת — כמו בספרים. בכיתה א׳ לומדים קודם לקרוא ולכתוב בדפוס, ורק אחר כך עוברים לכתב יד. כל דפי התרגול כאן בכתב דפוס.' },
  { q: 'איך מתרגלים כתיבת אותיות בבית?', a: 'מתחילים באצבע על השולחן או בחול, עוברים לעיפרון על קווים מקווקווים, ורק בסוף כותבים לבד על השורה. בכל עמוד אות יש דף תרגול להדפסה והדגמה של סדר הכתיבה.' },
]

const WORKSHEET_PACKS = [
  ['/printables/kindergarten-worksheets', '🧸', 'דפי עבודה לגן חובה', 'אותיות, צלילים, חרוזים והכנה לכיתה א׳.'],
  ['/printables/hebrew-worksheets-grade-1', '✏️', 'דפי עבודה בעברית לכיתה א׳', 'קריאה, כתיבה, צליל פותח וסוגר ומשפטים.'],
  ['/printables/opening-ending-sounds', '👂', 'צליל פותח וצליל סוגר', 'תרגול שמיעה של האות הראשונה והאחרונה במילה.'],
  ['/printables/rhymes-syllables', '🎵', 'חרוזים והברות', 'חלוקת מילים, ספירת הברות ומילים מתחרזות.'],
  ['/printables/reading-writing-words', '📖', 'קריאה וכתיבת מילים', 'בניית מילים, אותיות סופיות ומשפטים קצרים.'],
  ['/printables/hebrew-worksheets-grades-2-3', '📚', 'דפי עבודה בעברית לכיתות ב׳–ג׳', 'אוצר מילים, כתיבה והבנת שפה.'],
]

export default function LettersHub() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 buga-fade-in" dir="rtl">
      <SEO counterpartPath={englishCounterpart('/letters')} title="לימוד אותיות בעברית — משחקים, דפי עבודה וכרטיסיות" description="לימוד אותיות בעברית לגן ולכיתה א׳ בחינם: עמוד לכל אות עם איך כותבים אותה בכתב דפוס, מילים ומשחק, משחק אותיות לגן, כרטיסיות ודפי תרגול כתיבה להדפסה." path="/letters" structuredData={faqSchema(faq)} />
      <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'לימוד אותיות' }]} />
      <h1 className="text-4xl sm:text-5xl text-center mb-3">🔤 לימוד אותיות בעברית</h1>
      <p className="text-center font-hand text-lg text-[var(--muted-foreground)] mb-8">בחרו אות — ותמצאו איך כותבים אותה, מילים, משחק ודף תרגול להדפסה</p>

      <div className="grid grid-cols-4 gap-3 sm:grid-cols-6 lg:grid-cols-11 mb-10">
        {HEBREW.map((x, i) => <div key={x.slug} className="relative"><Link to={`/letters/${x.slug}`} aria-label={`לימוד האות ${x.l}`}
          className={`wobbly-sm flex aspect-square flex-col items-center justify-center border-2 border-slate-800 bg-white sketch-shadow-sm transition-transform hover:-translate-y-1 ${i % 2 ? 'rotate-1' : '-rotate-1'}`}>
          <span className="text-5xl font-bold leading-none font-display">{x.l}</span>
          <span className="text-xl" aria-hidden="true">{x.words[0][1]}</span>
        </Link><SpeakButton text={x.name} label={`השמעת שם האות ${x.l}`} className="absolute -top-2 -left-2 !min-h-[30px] !min-w-[30px] !px-1 !text-sm" /></div>)}
      </div>

      <div className="grid gap-5 md:grid-cols-3 mb-12">
        <Link to="/letters/game" className="wobbly border-2 border-[var(--border)] bg-yellow-100 p-5 sketch-shadow hover:-translate-y-1 transition-transform">
          <p className="text-4xl mb-1">🎮</p><h2 className="text-2xl font-bold">משחק אותיות לגן</h2>
          <p className="text-[var(--muted-foreground)]">מצאו את האות, באיזו אות זה מתחיל, ואיך קוראים לאות — חינם, בלי הרשמה.</p>
        </Link>
        <Link to="/printables/letter-flashcards" className="wobbly border-2 border-[var(--border)] bg-pink-100 p-5 sketch-shadow hover:-translate-y-1 transition-transform">
          <p className="text-4xl mb-1">🃏</p><h2 className="text-2xl font-bold">כרטיסיות אותיות להדפסה</h2>
          <p className="text-[var(--muted-foreground)]">א׳–ת׳ עם תמונה ומילה, 8 בדף, בצבע או לצביעה.</p>
        </Link>
        <Link to="/printables/hebrew-letters" className="wobbly border-2 border-[var(--border)] bg-cyan-100 p-5 sketch-shadow hover:-translate-y-1 transition-transform">
          <p className="text-4xl mb-1">✏️</p><h2 className="text-2xl font-bold">תרגול כתיבת אותיות</h2>
          <p className="text-[var(--muted-foreground)]">אותיות דפוס בקווים מקווקווים למעבר בעיפרון — דף לכל אות.</p>
        </Link>
      </div>

      <section className="mb-12" aria-labelledby="worksheet-packs">
        <h2 id="worksheet-packs" className="text-3xl font-bold text-center mb-2">📚 דפי עבודה בעברית לפי גיל וכיתה</h2>
        <p className="mx-auto mb-5 max-w-2xl text-center text-[var(--muted-foreground)]">חבילות מוכנות להדפסה בחינם, בשלוש רמות ועם דפי פתרונות נפרדים להורה או למורה.</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {WORKSHEET_PACKS.map(([to, emoji, title, description]) => <Link key={to} to={to} className="wobbly-sm border-2 border-[var(--border)] bg-sky-50 p-4 transition-transform hover:-translate-y-1">
            <p className="mb-1 text-3xl">{emoji}</p><h3 className="text-xl font-bold">{title}</h3><p className="m-0 text-[var(--muted-foreground)]">{description}</p>
          </Link>)}
        </div>
      </section>

      <h2 className="text-3xl font-bold text-center mb-4">עוד דרכים ללמוד אותיות</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mb-12">
        {[['/letters/song', '🎵', 'שיר האותיות', 'שרים את א׳–ת׳ על מנגינה מוכרת — כל אות נדלקת ונשמעת.', 'bg-yellow-50'],
          ['/letters/sounds', '👂', 'צליל פותח וצליל סוגר', 'שומעים מילה ובוחרים באיזו אות היא מתחילה או נגמרת.', 'bg-green-50'],
          ['/letters/nikud', '🔡', 'קמץ ופתח', 'הברות ומילים ראשונות עם ניקוד, משחק ודפי עבודה.', 'bg-cyan-50'],
          ['/letters/cursive', '✍️', 'אותיות בכתב יד', 'כל אות בדפוס ובכתב, מדפוס לכתב ודפי תרגול.', 'bg-pink-50'],
          ['/letters/dagesh', '🛑', 'אותיות דגושות ורפות', 'ב, כ, פ עם נקודה ובלי — תומכי זיכרון, פוסטר ודף עבודה.', 'bg-rose-50'],
          ['/letters/final', '🔚', 'אותיות סופיות', 'ך ם ן ף ץ — מתי כותבים אות סופית? משחק ודף עבודה.', 'bg-purple-50'],
          ['/printables/letter-strip', '📏', 'סרגל אותיות להדפסה', 'דפוס, כתב או שניהם — לגזור ולהדביק על השולחן.', 'bg-orange-50'],
        ].map(([to, e, t, d, bg]) => <Link key={to} to={to} className={`wobbly-sm border-2 border-[var(--border)] p-4 hover:-translate-y-1 transition-transform ${bg}`}>
          <p className="text-3xl mb-1">{e}</p><h3 className="text-xl font-bold">{t}</h3><p className="text-[var(--muted-foreground)] m-0">{d}</p>
        </Link>)}
      </div>

      <div className="rounded-3xl border-2 border-dashed border-[var(--border)] bg-white p-5 text-center mb-10">
        <p className="font-display text-xl font-bold mb-2">לומדים גם אנגלית?</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link to="/abc" className="inline-block rounded-xl border-2 border-slate-800 bg-[var(--postit)] px-5 py-2 font-bold">🔠 אותיות באנגלית A–Z — עמוד לכל אות ←</Link>
          <Link to="/abc/game" className="inline-block rounded-xl border-2 border-slate-800 bg-cyan-100 px-5 py-2 font-bold">🔤 משחק חזרה על אותיות באנגלית ←</Link>
        </div>
      </div>


      <SeoBody
        paragraphs={[
          'לימוד אותיות בעברית מצליח הכי טוב כשהוא קצר, משחקי וחוזר על עצמו. במקום לשבת שעה מול דף עבודה, עדיף 10 דקות ביום: משחק זיהוי קצר, כמה מילים שמתחילות באות, ודף כתיבה אחד.',
          'לכל אחת מ־22 האותיות יש כאן עמוד משלה: איך כותבים אותה בכתב דפוס צעד אחר צעד, מילים עם תמונות, טיפ להבדיל בינה לבין אותיות דומות (ד׳ ור׳, ה׳ וח׳, ב׳ וכ׳), משחק קצר ודף תרגול להדפסה.',
          'העמודים מתאימים לגן חובה, להכנה לכיתה א׳ ולכיתה א׳ עצמה — להורים, לגננות ולמורות. הכול בחינם ובלי הרשמה.',
        ]}
        faq={faq}
        related={[{ label: 'הכנה לכיתה א׳', href: '/classroom/first-grade' }, { label: 'דפי עבודה בחשבון לכיתה א׳', href: '/printables/math-worksheets' }, { label: 'כרטיסיות אותיות להדפסה', href: '/printables/letter-flashcards' }]}
      />
    </div>
  )
}
