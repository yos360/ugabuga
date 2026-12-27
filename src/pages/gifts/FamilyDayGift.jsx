import { useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import PrintPreview from '../../components/ui/PrintPreview'

// /gifts/family-day: Family Day gifts for every child in the kindergarten or class on a small budget
// (up to about 15 NIS each), from a parents' committee request. No exact date here: check it first.
const GROUPS = [
  { title: '🎲 מתנות שמזמינות לשחק יחד', ideas: [
    { emoji: '🃏', title: 'חפיסת קלפים ודף משחקים', text: 'חפיסה רגילה בשקית, ודף קטן עם שלושה משחקים משפחתיים שאפשר לשחק מגיל 4. מתנה שמגיעה לשולחן כבר באותו ערב.' },
    { emoji: '🧩', title: 'פאזל עם ציור של הילד', text: 'הילדים מציירים בגן "המשפחה שלי" על פאזל ריק מקרטון, ובבית מפרקים ומרכיבים יחד. אפשר גם להדפיס ציור על מדבקה ולהדביק על פאזל ריק.' },
    { emoji: '🎯', title: 'דומינו או משחק זיכרון קטן', text: 'משחקים קטנים מעץ או מקרטון, שכל המשפחה יכולה לשחק בהם. בודקים שהם מתאימים לגיל, בלי חלקים קטנים לאחים הקטנים.' },
    { emoji: '💬', title: 'קלפי שיחה לארוחת שישי', text: 'מדפיסים קלפי שאלות משפחתיות על בריסטול, גוזרים וקושרים בגומייה. עולה כמעט כלום, ומחזיק הרבה ארוחות.' },
  ] },
  { title: '🌱 מתנות שעושים איתן משהו', ideas: [
    { emoji: '🪴', title: 'ערכת שתילה משפחתית', text: 'עציץ קטן, אדמה וזרעים של צמח תבלין. שותלים יחד בבית ומשקים בתורות. מתאים גם לקראת ט״ו בשבט.' },
    { emoji: '🍪', title: 'ערכת אפייה קטנה', text: 'קוצץ עוגיות בצורת לב או בית, ופתק עם מתכון פשוט לעוגיות. כל המשפחה אופה, וכולם טועמים.' },
    { emoji: '🖍️', title: 'גירי מדרכה או בועות סבון', text: 'מתנה לשבת בחוץ: ציור על המדרכה, משחק קלאס או בועות בגינה. זול, צבעוני ומתאים לכל גיל.' },
    { emoji: '🖼️', title: 'מסגרת עץ לקישוט', text: 'הילדים מקשטים בגן מסגרת חלקה, והמשפחה מכניסה תמונה משותפת. כדאי לבקש מראש תמונה מכל משפחה, או להשאיר את זה לבית.' },
    { emoji: '🫙', title: 'צנצנת רגעים משפחתיים', text: 'צנצנת קטנה עם פתקים ריקים. כל ערב מישהו כותב רגע טוב מהיום, ובסוף החודש קוראים יחד.' },
    { emoji: '🎟️', title: 'שוברי משפחה מודפסים', text: 'חוברת קטנה של שוברים: ערב משחקים, פיקניק בסלון, סיפור נוסף לפני השינה. מדפיסים בדף הזה בחינם, ומצרפים לכל מתנה.' },
  ] },
]
const COUPONS = [
  { emoji: '🎲', text: 'שובר לערב משחקים משפחתי' },
  { emoji: '🧺', text: 'שובר לפיקניק בסלון' },
  { emoji: '📚', text: 'שובר לעוד סיפור לפני השינה' },
  { emoji: '🍪', text: 'שובר לאפייה משותפת' },
  { emoji: '🚶', text: 'שובר לטיול רגלי של כל המשפחה' },
  { emoji: '🎵', text: 'שובר למסיבת ריקודים במטבח' },
  { emoji: '🤗', text: 'שובר לחיבוק גדול, מתי שרוצים' },
  { emoji: '🎨', text: 'שובר לציור משותף על דף ענק' },
]
const FAQ = [
  { q: 'מה קונים לילדי הגן ליום המשפחה בתקציב של עד 15 ₪ לילד?', a: 'חפיסת קלפים עם דף משחקים, ערכת שתילה קטנה, קוצץ עוגיות עם מתכון, גירי מדרכה, פאזל לציור או מסגרת עץ לקישוט. המחירים משתנים בין חנויות, ולכן בודקים מחיר לכמות שלכם לפני שמחליטים. שוברי משפחה מודפסים מוסיפים הרבה ולא עולים כמעט כלום.' },
  { q: 'איזו מתנה מתאימה לכל סוגי המשפחות?', a: 'מתנה שעושים יחד, בלי לשאול מי בבית: משחק, שתילה או אפייה. כותבים "למשפחה של…" ולא "לאבא ולאמא", כדי שכל ילד ירגיש שזה מדבר עליו.' },
  { q: 'מתי יום המשפחה?', a: 'יום המשפחה בישראל חל בל׳ בשבט. בשנת תשפ״ז זה יום ראשון, 7 בפברואר 2027. בודקים בגן באיזה יום חוגגים, ומזמינים מתנות לפחות שבועיים קודם.' },
  { q: 'איך מדפיסים את שוברי המשפחה?', a: 'כותבים את שם המשפחה או את שם הילד ולוחצים על "הדפסה". בכל דף A4 יש שמונה שוברים. גוזרים, מחוררים בפינה וקושרים בסרט או בגומייה.' },
]

function Coupon({ emoji, text, name }) {
  return <div style={{ border: '3px dashed #dd6b20', borderRadius: 14, padding: '5mm', height: '58mm', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, textAlign: 'center', breakInside: 'avoid', fontFamily: 'Heebo, Arial, sans-serif', color: '#1a202c', background: '#fffaf0' }}>
    <div style={{ fontSize: 40, lineHeight: 1 }}>{emoji}</div>
    <div style={{ fontSize: 20, fontWeight: 800, lineHeight: 1.3 }}>{text}</div>
    <div style={{ fontSize: 15 }}>{name ? `למשפחה של ${name}` : 'למשפחה שלי'} · יום המשפחה</div>
  </div>
}

export default function FamilyDayGift() {
  const [kids, setKids] = useState(30), [per, setPer] = useState(15), [families, setFamilies] = useState(30)
  const [name, setName] = useState(''), [print, setPrint] = useState(false)
  const clamp = (v, max) => Math.max(0, Math.min(max, Number(v) || 0))
  const total = Math.round(Math.floor(clamp(kids, 200)) * clamp(per, 200) * 100) / 100
  const fam = Math.floor(clamp(families, 200))
  const share = fam ? Math.ceil(total / fam * 10) / 10 : 0
  const field = 'mt-1 w-full min-h-[44px] rounded-xl border-2 border-slate-300 bg-white px-3 text-lg'
  const grid = items => <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5mm' }}>{items}</div>
  return <div className="mx-auto max-w-4xl px-4 py-8 buga-fade-in" dir="rtl">
    <SEO title="מתנה ליום המשפחה לילדי הגן והכיתה: רעיונות עד 15 ₪" description="מתנות ליום המשפחה לילדי הגן ולכיתה בתקציב קטן: עשרה רעיונות שעושים יחד בבית, מחשבון לוועד הורים ושוברי משפחה להדפסה. בחינם." path="/gifts/family-day" structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'ועד הורים', href: '/vaad' }, { label: 'מתנה ליום המשפחה' }]} />
    <header className="mb-6 text-center">
      <h1 className="text-4xl sm:text-5xl">👨‍👩‍👧 מתנה ליום המשפחה</h1>
      <p className="mx-auto mt-3 max-w-2xl text-lg text-[var(--muted-foreground)]">עשרה רעיונות למתנה לכל ילד בגן או בכיתה, עד 15 ₪ לילד. מתנות שהמשפחה עושה איתן משהו יחד, ובסוף: שוברי משפחה שמדפיסים בחינם.</p>
    </header>

    {GROUPS.map(g => <section key={g.title} className="mt-8">
      <h2 className="mb-3 text-2xl font-black">{g.title}</h2>
      <div className="grid gap-3 sm:grid-cols-2">{g.ideas.map(i => <div key={i.title} className="rounded-2xl border-2 border-[var(--border)] bg-white p-4 sketch-shadow">
        <h3 className="text-xl font-bold">{i.emoji} {i.title}</h3>
        <p className="mt-1 text-lg">{i.text}</p>
      </div>)}</div>
    </section>)}
    <p className="mt-4 rounded-xl bg-amber-50 p-3 text-lg">⭐ בגן יש כל מיני משפחות. כותבים "למשפחה של…", בוחרים מתנה שעושים יחד, ונותנים את אותו דבר לכל הילדים.</p>

    <section className="mt-8 rounded-3xl border-2 border-[var(--border)] bg-sky-50 p-4 sketch-shadow">
      <h2 className="mb-3 text-2xl font-black">🧮 כמה זה יוצא לכל משפחה?</h2>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="block font-bold">מספר ילדים<input type="number" inputMode="numeric" min="0" max="200" className={field} value={kids} onChange={e => setKids(e.target.value)} /></label>
        <label className="block font-bold">תקציב לילד (₪)<input type="number" inputMode="decimal" min="0" max="200" className={field} value={per} onChange={e => setPer(e.target.value)} /></label>
        <label className="block font-bold">מספר משפחות<input type="number" inputMode="numeric" min="0" max="200" className={field} value={families} onChange={e => setFamilies(e.target.value)} /></label>
      </div>
      <p className="mt-3 rounded-xl bg-white p-3 text-center text-xl font-black" aria-live="polite">סך הכול {total.toLocaleString('he-IL')} ₪{fam > 0 && <> · בערך {share.toLocaleString('he-IL')} ₪ למשפחה</>}</p>
    </section>

    <section className="mt-8 rounded-3xl border-2 border-[var(--border)] bg-amber-50 p-4 sketch-shadow">
      <h2 className="mb-3 text-2xl font-black">🎟️ שוברי משפחה להדפסה</h2>
      <label className="block font-bold">שם המשפחה או שם הילד (לא חובה)<input className={field} value={name} maxLength={30} placeholder="למשל: כהן" onChange={e => setName(e.target.value)} /></label>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">{COUPONS.slice(0, 4).map(c => <Coupon key={c.text} {...c} name={name.trim()} />)}</div>
      <div className="mt-4 text-center"><button type="button" onClick={() => setPrint(true)} className="min-h-[48px] rounded-xl bg-blue-700 px-6 text-lg font-bold text-white">🖨️ הדפסה (8 שוברים בדף)</button></div>
    </section>

    {print && <PrintPreview title="שוברי משפחה ליום המשפחה" onClose={() => setPrint(false)}><article className="buga-flow" dir="rtl" style={{ padding: '8mm' }}>
      {grid(COUPONS.map(c => <Coupon key={c.text} {...c} name={name.trim()} />))}
    </article></PrintPreview>}

    <p className="mt-8 text-center text-lg">עוד למשפחה: <Link className="font-bold underline" to="/questions/family-dinner">שאלות לארוחה משפחתית</Link> · <Link className="font-bold underline" to="/blog/family-game-night">ערב משחקים משפחתי</Link> · <Link className="font-bold underline" to="/gifts/tu-bishvat-kids">מתנה לט״ו בשבט לילדים</Link> · <Link className="font-bold underline" to="/vaad/budget">תקציב ועד הורים לשנה</Link></p>
    <div className="mt-10"><SeoBody paragraphs={['יום המשפחה הוא הזדמנות לתת לכל ילד בגן או בכיתה מתנה קטנה שמזמינה את כל הבית לבלות יחד. לא צריך תקציב גדול: משחק, ערכת שתילה או אפייה, ופתק אישי מהגן, מספיקים כדי שהמתנה תגיע לשולחן כבר באותו ערב.', 'איך מחליטים? סופרים את הילדים, קובעים סכום לילד ורואים במחשבון כמה זה יוצא לכל משפחה. בוחרים מתנה אחת זהה לכולם, ומצרפים את שוברי המשפחה שמדפיסים כאן בחינם.']} faq={FAQ} related={[{ label: 'ועד הורים: כל הכלים', href: '/vaad' }, { label: 'מתנות לילדים לפי גיל', href: '/gifts' }]} /></div>
  </div>
}
