import { useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import PrintPreview from '../../components/ui/PrintPreview'
import FlashcardSheet, { PER_SHEET } from '../../components/letters/FlashcardSheet'
import { HEBREW, ENGLISH } from '../../data/letterLearning'

const heCards = () => HEBREW.map(x => ({ l: x.l, sub: x.final || '', emoji: x.words[0][1], word: x.words[0][0] }))
const enCards = () => ENGLISH.map(x => ({ l: x.l, sub: x.lower, emoji: x.emoji, word: x.word, dir: 'ltr' }))
const chunk = (arr, n) => Array.from({ length: Math.ceil(arr.length / n) }, (_, i) => arr.slice(i * n, i * n + n))

const faq = [
  { q: 'איך מדפיסים את כרטיסיות האותיות?', a: 'בוחרים עברית או אנגלית, סגנון וצבע, ולוחצים "הדפיסו". בכל דף A4 יש 8 כרטיסיות עם קווי גזירה. 22 אותיות בעברית יוצאות ב־3 דפים, ו־26 אותיות באנגלית ב־4 דפים.' },
  { q: 'מה אפשר לשחק עם כרטיסיות אותיות?', a: 'זיכרון (מדפיסים פעמיים והופכים), "מי מוצא ראשון" — קוראים אות והילדים מחפשים, סידור לפי סדר הא״ב, ו"מה מתחיל באות הזאת" — כל אחד אומר מילה שמתחילה באות שעלתה.' },
  { q: 'לאיזה גיל מתאימות הכרטיסיות?', a: 'לגן חובה ולכיתה א׳ — לזיהוי אותיות ולקשר בין אות לצליל. הכרטיסיות באנגלית מתאימות גם לכיתות ג׳–ד׳ לחזרה על ה־ABC.' },
  { q: 'הכרטיסיות באמת בחינם?', a: 'כן. בלי הרשמה, בלי מייל ובלי תשלום — פותחים, מדפיסים ומשחקים.' },
  { q: 'באיזה סדר כדאי ללמד את האותיות?', a: 'לא חייבים לפי הא״ב. הרבה גננות מתחילות באותיות מהשם של הילד ומהמילים שהוא אוהב (אמא, אבא, שם פרטי), ורק אחר כך מתקדמות. מוסיפים 2–3 אותיות חדשות בכל פעם ומשאירים את הישנות בחפיסה לחזרה.' },
  { q: 'איך מכינים מהכרטיסיות משחק זיכרון?', a: 'מדפיסים את אותו סט פעמיים, גוזרים, הופכים ומערבבים. בזוגות אפשר להתאים אות לאות, ובמשחק מתקדם — אות אחת מהסט הצבעוני מול תמונה מהסט השני.' },
  { q: 'איך שומרים את הכרטיסיות כדי שיחזיקו מעמד?', a: 'מדביקים על קרטון דק או מנילים (למינציה). בלי למינציה: שקית זיפלוק או קופסת גפרורים ריקה לכל סט. מומלץ לשמור כל סט בנפרד עם גומייה, כדי שלא יתערבבו עם משחקים אחרים.' },
  { q: 'מה ההבדל בין הסגנון הצבעוני לשחור־לבן?', a: 'הצבעוני מושך ילדים צעירים ומתאים לתליה בגן. השחור־לבן חוסך דיו, והילדים יכולים לצבוע בעצמם לפני הגזירה — וזו כבר פעילות מוטורית טובה.' },
]

const Pill = ({ on, onClick, children }) => <button type="button" role="radio" aria-checked={on} onClick={onClick} className={`min-h-[44px] rounded-xl border-2 px-4 font-bold ${on ? 'border-slate-800 bg-yellow-200' : 'border-[var(--border)] bg-white'}`}>{children}</button>

export default function LetterFlashcards() {
  const [lang, setLang] = useState('he')
  const [style, setStyle] = useState('full')
  const [color, setColor] = useState(true)
  const [print, setPrint] = useState(null)
  const [picked, setPicked] = useState([])
  const all = lang === 'he' ? heCards() : enCards()
  // An empty choice means the whole alphabet.
  const cards = picked.length ? all.filter(c => picked.includes(c.l)) : all
  const pages = chunk(cards, PER_SHEET)
  const title = lang === 'he' ? 'כרטיסיות אותיות בעברית' : 'כרטיסיות אותיות באנגלית – ABC'

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 buga-fade-in" dir="rtl">
      <SEO title="כרטיסיות אותיות להדפסה חינם — עברית ואנגלית" description="כרטיסיות אותיות להדפסה בחינם: א׳–ת׳ ו־A–Z עם תמונה ומילה, 8 כרטיסיות בדף A4 עם קווי גזירה. בצבע או בשחור־לבן, לגן ולכיתה א׳." path="/printables/letter-flashcards" structuredData={faqSchema(faq)} />
      <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'דפים להדפסה', href: '/printables' }, { label: 'כרטיסיות אותיות' }]} />
      <h1 className="text-4xl sm:text-5xl text-center mb-3">🃏 כרטיסיות אותיות להדפסה חינם</h1>
      <p className="text-center font-hand text-lg text-[var(--muted-foreground)] mb-6">כל אות עם תמונה ומילה · 8 כרטיסיות בדף A4 · מדפיסים או שומרים כ־PDF, את כל האותיות או רק את אלה שבחרתם</p>

      <div className="rounded-3xl border-2 border-[var(--border)] bg-[var(--postit)] p-5 sketch-shadow mb-8">
        <div className="flex flex-wrap items-center justify-center gap-2 mb-3" role="radiogroup" aria-label="שפה">
          <Pill on={lang === 'he'} onClick={() => { setLang('he'); setPicked([]) }}>🇮🇱 עברית א–ת</Pill>
          <Pill on={lang === 'en'} onClick={() => { setLang('en'); setPicked([]) }}>🔤 אנגלית A–Z</Pill>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2 mb-3" role="radiogroup" aria-label="סגנון">
          <Pill on={style === 'full'} onClick={() => setStyle('full')}>אות + תמונה + מילה</Pill>
          <Pill on={style === 'letter'} onClick={() => setStyle('letter')}>אות בלבד (גדולה)</Pill>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2 mb-4" role="radiogroup" aria-label="צבע">
          <Pill on={color} onClick={() => setColor(true)}>🎨 צבעוני</Pill>
          <Pill on={!color} onClick={() => setColor(false)}>🖍️ שחור־לבן לצביעה</Pill>
        </div>
        <details className="mb-4 rounded-2xl border-2 border-slate-300 bg-white p-3">
          <summary className="min-h-[44px] cursor-pointer py-2 text-center text-lg font-bold">רק חלק מהאותיות? בחרו אותן כאן{picked.length > 0 && ` (${picked.length} נבחרו)`}</summary>
          <div role="group" aria-label="בחירת אותיות" className="mt-2 flex flex-wrap justify-center gap-2">
            {all.map(c => <button key={c.l} type="button" aria-pressed={picked.includes(c.l)} onClick={() => setPicked(p => p.includes(c.l) ? p.filter(l => l !== c.l) : [...p, c.l])} className={`h-12 w-12 rounded-xl border-2 text-xl font-bold ${picked.includes(c.l) ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-400 bg-white text-slate-900'}`}>{c.l}</button>)}
          </div>
          {picked.length > 0 && <p className="mb-0 mt-3 text-center"><button type="button" onClick={() => setPicked([])} className="min-h-[44px] px-3 font-bold underline">חזרה לכל האותיות</button></p>}
        </details>
        <div className="text-center">
          <button data-print-main type="button" onClick={() => setPrint(pages)} className="min-h-[52px] rounded-2xl bg-pink-600 px-8 text-xl font-bold text-white">🖨️ הדפיסו {cards.length === 1 ? 'כרטיסייה אחת' : `${cards.length} כרטיסיות`} ({pages.length === 1 ? 'דף אחד' : `${pages.length} דפים`})</button>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 mb-10">
        {pages.slice(0, 2).map((p, i) => <button key={i} type="button" onClick={() => setPrint([p])} className="rounded-2xl border-2 border-[var(--border)] bg-white p-2 sketch-shadow-sm hover:-translate-y-1 transition-transform" aria-label={`פתחו את דף ${i + 1}`}>
          <div className="aspect-[600/820]"><FlashcardSheet cards={p} title={`${title} · דף ${i + 1}`} style={style} color={color} /></div>
        </button>)}
      </div>

      <div className="rounded-3xl border-2 border-dashed border-[var(--border)] bg-white p-5 text-center mb-10">
        <p className="font-display text-xl font-bold mb-3">רוצים לתרגל גם על המסך?</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link to="/letters/game" className="rounded-xl border-2 border-slate-800 bg-yellow-100 px-4 py-2 font-bold">🎮 משחק אותיות בעברית</Link>
          <Link to="/abc/game" className="rounded-xl border-2 border-slate-800 bg-cyan-100 px-4 py-2 font-bold">🔤 חזרה על אותיות באנגלית</Link>
          <Link to="/letters" className="rounded-xl border-2 border-slate-800 bg-pink-100 px-4 py-2 font-bold">📚 לימוד האותיות אחת־אחת</Link>
        </div>
      </div>

      <SeoBody
        paragraphs={[
          'כרטיסיות אותיות הן אחד הכלים הפשוטים והיעילים ביותר ללימוד אותיות בגן ובכיתה א׳. כל כרטיסייה כאן מחברת בין צורת האות, תמונה ומילה שמתחילה בה — כך הילד לומד לא רק לזהות את האות, אלא גם לשמוע את הצליל שלה.',
          'בכרטיסיות בעברית מופיעה ליד אותיות כ, מ, נ, פ, צ גם האות הסופית שלהן, כדי שהילדים יכירו אותן מההתחלה. בכרטיסיות באנגלית מופיעות האות הגדולה והקטנה יחד — Aa, Bb — כמו שלומדים בבית הספר.',
          'טיפ: הדפיסו על נייר עבה או הדביקו על קרטון, ואז הכרטיסיות יחזיקו מעמד הרבה משחקים. בגרסה בשחור־לבן הילדים יכולים לצבוע את האותיות לפני הגזירה.',
          'חמישה משחקים של 5 דקות עם סט אחד: (1) "מי מוצא ראשון" — פורשים 6 אותיות על השולחן, קוראים אות בקול והילדים מצביעים. (2) "גלגל אות" — כל ילד שולף כרטיסייה ואומר מילה שמתחילה בה. (3) "אות חסרה" — מסתירים כרטיסייה אחת מרצף של כמה אותיות ושואלים מי נעלמה. (4) "ציד אותיות" — מתלים כרטיסיות בחדר, והילדים מחפשים אותן ומחזירים לסל. (5) "מי עוד מתחיל כמוני" — מחלקים כרטיסיות ומחפשים חברים שהמילה שלהם מתחילה באותו צליל.',
          'טיפ להורים: הילד מזהה אות קודם כול לפי הצליל והתמונה ורק אחר כך לפי הצורה. לכן עדיף סט קטן של 4–6 אותיות שחוזרים עליו כמה ימים מאשר כל האלף־בית בבת אחת. כשהילד מכיר את האותיות בקלות, עוברים לכתיבה בעמודי המעקב באתר ולמשחק האותיות על המסך.',
          'לכיתה א׳ ולגן חובה מומלץ לשלב: כרטיסיות לזיהוי, עמוד מעקב לכתיבה, ומשחק קצר על המסך לסיום — כך כל אחד מהילדים מתרגל באופן שמתאים לו.',
        ]}
        faq={faq}
        related={[{ label: 'אותיות בעברית למעבר בעיפרון', href: '/printables/hebrew-letters' }, { label: 'אותיות באנגלית למעבר בעיפרון', href: '/printables/abc-letters' }, { label: 'לימוד אותיות בעברית', href: '/letters' }, { label: 'משחק אותיות על המסך', href: '/letters/game' }, { label: 'משחק זיכרון באנגלית להדפסה', href: '/printables/memory-english' }, { label: 'דפי עבודה לגן', href: '/printables/kindergarten-worksheets' }]}
      />

      {print && <PrintPreview title={title} onClose={() => setPrint(null)}>
        {print.map((p, i) => <article className="buga-a4" key={i}><div className="print-art"><FlashcardSheet cards={p} title={title} style={style} color={color} /></div></article>)}
      </PrintPreview>}
    </div>
  )
}
