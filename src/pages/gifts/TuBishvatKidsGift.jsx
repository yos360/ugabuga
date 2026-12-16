import { useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import PrintPreview from '../../components/ui/PrintPreview'

// /gifts/tu-bishvat-kids: Tu BiShvat gift ideas from the parents' committee to the kids, from a
// few shekels per child, with a budget calculator and printable tags from a pasted class list.
const GROUPS = [
  { title: '🌱 מכינים לבד, כמה שקלים לילד', ideas: [
    { emoji: '🥤', title: 'כוס שתילה', text: 'כוס קרטון, שקית קטנה של אדמה וכף עדשים או גרגרי חיטה. הילד שותל בבית, ורואה נבטים בדרך כלל תוך כמה ימים. נועצים חור קטן בתחתית הכוס, כדי שהמים לא יעמדו.' },
    { emoji: '😀', title: 'ראש דשא', text: 'גרב ניילון, שתי כפות זרעי דשא או חיטה ומעליהן אדמה או נסורת. קושרים, מדביקים עיניים ומרטיבים. אחרי שבוע או שבועיים צומחות "שערות", ואפשר לספר אותן.' },
    { emoji: '✉️', title: 'מעטפת זרעים', text: 'קונים שקית זרעים גדולה של צנונית, פטרוזיליה או בזיליקום ומחלקים למעטפות קטנות. על כל מעטפה כותבים מה יש בה ואיך שותלים. נכנסת לתיק ולא נשפכת.' },
    { emoji: '🃏', title: 'משחק קלפים שמדפיסים', text: 'מדפיסים, גוזרים ומניילנים חפיסת "מצא את הזהה" עם פירות ועצים. מתנה בלי אדמה ובלי השקיה, שמשחקים בה עם כל המשפחה.', to: '/holidays/tu-bishvat/match-game', link: 'לחפיסה להדפסה' },
  ] },
  { title: '🪴 קונים בכמות', ideas: [
    { emoji: '🌿', title: 'שתיל קטן ממשתלה', text: 'שתילי תבלינים או פרחי עונה במגש. מתקשרים למשתלה קרובה, אומרים כמה ילדים יש ומבקשים מחיר לכל הכמות. נענע מתאימה במיוחד: היא חזקה, ריחנית ואפשר לשים אותה בתה.' },
    { emoji: '🎨', title: 'עציץ לצביעה', text: 'עציץ חרס קטן וכמה טושים או צבעי גואש. צובעים בגן, שותלים, ולוקחים הביתה משהו שהילד הכין בעצמו.' },
    { emoji: '🔎', title: 'זכוכית מגדלת', text: 'זכוכית מגדלת קטנה מפלסטיק וכרטיס עם שלוש משימות: למצוא עלה עם שיניים, גזע מחוספס ונמלה שנושאת משהו.' },
    { emoji: '🧤', title: 'כלי גינה קטנים', text: 'כף שתילה או מגרפה קטנה. מתאים לגן שיש בו גינה: הכלים נשארים בגן, וכל הילדים משתמשים בהם כל השנה.' },
  ] },
  { title: '🌳 מתנה אחת לכל הקבוצה', ideas: [
    { emoji: '🍋', title: 'עץ לגן או לכיתה', text: 'במקום 30 מתנות קטנות קונים שתיל אחד של עץ פרי, שותלים יחד בחצר ותולים עליו שלט עם שמות הילדים. קודם שואלים את הצוות איפה מותר לשתול.' },
    { emoji: '🐦', title: 'פינת האכלה לציפורים', text: 'מאכיל לציפורים ושקית זרעים. תולים מול החלון, והילדים רושמים מי בא לבקר. בחורף זה עובד יפה.' },
  ] },
]
const FAQ = [
  { q: 'מה נותנים לילדי הגן בט״ו בשבט בתקציב קטן?', a: 'כוס שתילה עם עדשים, מעטפת זרעים, ראש דשא תוצרת בית או חפיסת קלפים להדפסה. בכולן החומרים זולים כשקונים לכל הגן יחד, ותווית עם שם הילד הופכת אותן לאישיות.' },
  { q: 'איזו מתנה לט״ו בשבט היא לא עציץ?', a: 'זכוכית מגדלת עם משימות טבע, משחק קלפים עם פירות ועצים, כלי גינה קטנים או מתנה משותפת לגן: עץ לחצר או מאכיל לציפורים.' },
  { q: 'מתי מזמינים או קונים?', a: 'ט״ו בשבט תשפ״ז חל בשבת, 23 בינואר 2027, ולכן בגנים ובבתי ספר רבים יחגגו לפני כן. כדאי לסגור שתילים שבועיים מראש, ולהתחיל ראשי דשא שבועיים לפני החלוקה אם רוצים שיגיעו עם "שיער".' },
  { q: 'אפשר לתת שקית פירות יבשים?', a: 'רק אחרי שבודקים עם הצוות אלרגיות ונהלים. לילדים עד גיל 5 לא נותנים אגוזים, שקדים ופיצוחים, בגלל סכנת חנק. מתנה שאינה אוכל פשוטה יותר.' },
  { q: 'איך מדפיסים תוויות עם שמות הילדים?', a: 'מדביקים את רשימת השמות, שם אחד בכל שורה, ולוחצים על הדפסה. בכל דף A4 יש שמונה תוויות לגזירה. בלי רשימה מודפס דף עם מקום לכתוב את השם ביד.' },
]

function Tag({ name, from }) {
  return <div style={{ border: '2.5px dashed #38a169', borderRadius: 14, padding: '4mm', height: '62mm', boxSizing: 'border-box', breakInside: 'avoid', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, textAlign: 'center', fontFamily: 'Heebo, Arial, sans-serif', color: '#1a202c' }}>
    <svg viewBox="0 0 60 60" width="50" height="50" aria-hidden="true">
      <path d="M30 42 V20" stroke="#2f855a" strokeWidth="3" strokeLinecap="round" />
      <path d="M30 26 C18 26 12 19 12 10 C23 10 30 16 30 26Z" fill="#68d391" stroke="#2f855a" strokeWidth="2" />
      <path d="M30 22 C30 12 37 6 48 6 C48 16 41 22 30 22Z" fill="#9ae6b4" stroke="#2f855a" strokeWidth="2" />
      <path d="M16 42 H44 L40 57 H20Z" fill="#ed8936" stroke="#9c4221" strokeWidth="2" strokeLinejoin="round" />
    </svg>
    <div style={{ fontSize: 18, fontWeight: 700 }}>ט״ו בשבט שמח</div>
    <div style={{ fontSize: 26, fontWeight: 800 }}>{name || '____________'}</div>
    <div style={{ fontSize: 15 }}>באהבה, {from}</div>
  </div>
}

export default function TuBishvatKidsGift() {
  const [names, setNames] = useState(''), [from, setFrom] = useState('ועד ההורים'), [print, setPrint] = useState(false)
  const [kids, setKids] = useState(32), [per, setPer] = useState(4)
  const clamp = (v, max) => Math.max(0, Math.min(max, Number(v) || 0))
  const total = Math.round(Math.floor(clamp(kids, 200)) * clamp(per, 100) * 100) / 100
  const list = names.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 60)
  const tags = list.length ? list : Array(8).fill('')
  const field = 'mt-1 w-full min-h-[44px] rounded-xl border-2 border-slate-300 bg-white px-3 text-lg'
  return <div className="mx-auto max-w-4xl px-4 py-8 buga-fade-in" dir="rtl">
    <SEO title="מתנות לט״ו בשבט לילדים: רעיונות לגן ולכיתה בתקציב קטן" description="מה נותנים לילדי הגן והכיתה בט״ו בשבט: עשרה רעיונות למתנה, מכוס שתילה וראש דשא תוצרת בית ועד שתיל, זכוכית מגדלת ועץ לגן. עם מחשבון תקציב ותוויות שם להדפסה, בחינם." path="/gifts/tu-bishvat-kids" structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'ועד הורים', href: '/vaad' }, { label: 'מתנות לט״ו בשבט' }]} />
    <header className="mb-6 text-center">
      <h1 className="text-4xl sm:text-5xl">🌳 מתנות לט״ו בשבט לילדים</h1>
      <p className="mx-auto mt-3 max-w-2xl text-lg text-[var(--muted-foreground)]">עשרה רעיונות לגן ולכיתה, גם כשיש רק כמה שקלים לילד. ובסוף: תוויות שם להדפסה לכל הילדים.</p>
    </header>

    {GROUPS.map(g => <section key={g.title} className="mt-8">
      <h2 className="mb-3 text-2xl font-black">{g.title}</h2>
      <div className="grid gap-3 sm:grid-cols-2">{g.ideas.map(i => <div key={i.title} className="rounded-2xl border-2 border-[var(--border)] bg-white p-4 sketch-shadow">
        <h3 className="text-xl font-bold">{i.emoji} {i.title}</h3>
        <p className="mt-1 text-lg">{i.text}</p>
        {i.to && <Link className="mt-2 inline-block text-lg font-bold underline" to={i.to}>{i.link}</Link>}
      </div>)}</div>
    </section>)}
    <p className="mt-4 rounded-xl bg-amber-50 p-3 text-lg">⭐ לפני שקונים: זרעים ואדמה הם חלקים קטנים, ולכן פעוטות שותלים רק יחד עם מבוגר. אם יש בקבוצה ילדים עם אלרגיות, שואלים את הצוות.</p>

    <section className="mt-8 rounded-3xl border-2 border-[var(--border)] bg-sky-50 p-4 sketch-shadow">
      <h2 className="mb-3 text-2xl font-black">🧮 כמה זה יוצא לכל הקבוצה?</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block font-bold">מספר ילדים<input type="number" inputMode="numeric" min="0" max="200" className={field} value={kids} onChange={e => setKids(e.target.value)} /></label>
        <label className="block font-bold">תקציב לילד (₪)<input type="number" inputMode="decimal" min="0" max="100" step="0.5" className={field} value={per} onChange={e => setPer(e.target.value)} /></label>
      </div>
      <p className="mt-3 rounded-xl bg-white p-3 text-center text-xl font-black" aria-live="polite">סך הכול: {total.toLocaleString('he-IL')} ₪</p>
      <p className="mt-2 text-center text-base">עם הסכום הזה פונים לספק או למשתלה. משאירים קצת לשקיות ולהדפסה.</p>
    </section>

    <section className="mt-8 rounded-3xl border-2 border-[var(--border)] bg-green-50 p-4 sketch-shadow">
      <h2 className="mb-3 text-2xl font-black">🏷️ תוויות שם להדפסה</h2>
      <label className="block font-bold">שמות הילדים, שם אחד בכל שורה<textarea className={field + ' min-h-[140px] py-2'} value={names} onChange={e => setNames(e.target.value)} placeholder={'נועה\nאיתי\nמאיה'} /></label>
      <label className="mt-3 block font-bold">ממי<input className={field} value={from} maxLength={40} onChange={e => setFrom(e.target.value)} /></label>
      <div className="mt-4 grid max-w-md grid-cols-2 gap-2 rounded-2xl bg-white p-3">{tags.slice(0, 2).map((n, i) => <Tag key={i} name={n} from={from} />)}</div>
      <div className="mt-4 text-center"><button type="button" onClick={() => setPrint(true)} className="min-h-[48px] rounded-xl bg-green-700 px-6 text-lg font-bold text-white">🖨️ הדפסה ({tags.length} תוויות, 8 בדף)</button></div>
    </section>

    {print && <PrintPreview title="תוויות שם למתנות ט״ו בשבט" onClose={() => setPrint(false)}><article className="buga-flow" dir="rtl" style={{ padding: '8mm', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6mm' }}>
      {tags.map((n, i) => <Tag key={i} name={n} from={from} />)}
    </article></PrintPreview>}

    <p className="mt-8 text-center text-lg">עוד לחג: <Link className="font-bold underline" to="/holidays/tu-bishvat/crafts">יצירות לט״ו בשבט</Link> · <Link className="font-bold underline" to="/holidays/tu-bishvat/seder">סדר ט״ו בשבט להדפסה</Link> · <Link className="font-bold underline" to="/holidays/blessings/tu-bishvat">ברכות לט״ו בשבט</Link> · <Link className="font-bold underline" to="/vaad/budget">תקציב ועד הורים</Link></p>
    <div className="mt-10"><SeoBody paragraphs={['מתנה לט״ו בשבט לא חייבת להיות יקרה. ילדים נהנים במיוחד ממתנה שקורה בה משהו: זרע שנובט, ראש דשא שמצמיח שיער או עציץ שצבעו בעצמם. בחרנו רעיונות שוועד הורים יכול להכין בערב אחד, רעיונות שקונים בכמות, ומתנה אחת משותפת לכל הגן.', 'איך בוחרים? קובעים סכום לילד, מכפילים במספר הילדים ומוסיפים קצת לשקיות. אחר כך בודקים עם הצוות מה כבר מתוכנן לחג, כדי לא לתת עציץ ביום שבו כולם שותלים עציץ בגן. מתנה זהה לכל הילדים חוסכת השוואות.']} faq={FAQ} related={[{ label: 'ט״ו בשבט לילדים', href: '/holidays/tu-bishvat' }, { label: 'דפי צביעה לט״ו בשבט', href: '/holidays/tu-bishvat/coloring' }]} /></div>
  </div>
}
