import { useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import PrintPreview from '../../components/ui/PrintPreview'

// /gifts/teacher-day: Teacher's Day gifts for kindergarten and school staff on a small budget (up to
// about 30 NIS each), from a group request. No exact date here: check it before adding one.
const GROUPS = [
  { title: '🎨 כמעט בלי כסף, והכי מרגש', ideas: [
    { emoji: '📖', title: 'ספר תודות קטן', text: 'כל ילד מצייר דף אחד ומשלים משפט: "אני אוהב בגן כש…". מחוררים, קושרים בסרט, ומכינים ספר אחד לכל הצוות או עותק מצולם לכל אחת.' },
    { emoji: '🫙', title: 'צנצנת מילים טובות', text: 'כל משפחה שולחת משפט תודה אחד. מדפיסים, מקפלים ושמים בצנצנת עם סרט. שולפים פתק בכל בוקר שקצת קשה.' },
    { emoji: '🖐️', title: 'זר של כפות ידיים', text: 'מציירים את כפות הידיים של הילדים על נייר צבעוני, גוזרים ומדביקים על קשיות או שיפודי עץ בלי חוד. הזר הזה לא נובל.' },
    { emoji: '🎬', title: 'סרטון תודה של חצי דקה', text: 'כל ילד אומר מילה אחת על הגננת או המורה. מחברים בטלפון ושולחים לצוות בבוקר. בודקים קודם שכל ההורים מסכימים לצילום.' },
  ] },
  { title: '🛍️ קונים קטן, מוסיפים נגיעה אישית', ideas: [
    { emoji: '🪴', title: 'עציץ קטן עם תווית', text: 'סוקולנט או צמח תבלין, ותווית: "תודה שעוזרים לנו לצמוח". מתאים לכולם, ולא צריך לדעת מידה או טעם.' },
    { emoji: '📒', title: 'מחברת יפה ועט טוב', text: 'מדביקים בעמוד הראשון ציור או הקדשה של הילדים. שימושי בכל ישיבת צוות.' },
    { emoji: '🧴', title: 'קרם ידיים', text: 'מי ששוטפת ידיים עשרים פעם ביום תשמח בו. עדיף ריח עדין או בלי בושם, ופתק: "לידיים שמחבקות אותנו".' },
    { emoji: '☕', title: 'ערכת הפסקה של חמש דקות', text: 'כמה שקיקי תה או קפה ומשהו מתוק בשקית יפה. אם קונים אוכל, בוחרים מוצר סגור עם סימון כשרות שמתאים לכולם, ושואלים על אלרגיות.' },
    { emoji: '🧣', title: 'גרביים חמים לחורף', text: 'זוג גרביים נעים, מגולגל וקשור בסרט. מידה אחת מתאימה כמעט לכולן.' },
    { emoji: '🛒', title: 'תיק בד עם ציור מהילדים', text: 'קונים תיקי בד חלקים ומציירים עליהם בטושים לבד. כל תיק יוצא אחר, וכולם באותו מחיר.' },
  ] },
]
const MESSAGES = [
  'תודה על כל חיבוק, כל שיר וכל רגע של סבלנות. אנחנו מרגישים כמה לב אתם נותנים.',
  'תודה שאתם רואים כל ילד וילדה, ועוזרים לנו לצמוח קצת בכל יום.',
  'מאחורי כל ילד שמחייך בבוקר יש צוות שמחכה לו. תודה שאתם הצוות שלנו!',
  'לימדתם אותנו לקשור שרוכים, לחכות לתור ולהאמין בעצמנו. תודה מכל הלב!',
]
const FAQ = [
  { q: 'מה נותנים לצוות הגן ביום המחנך בתקציב של עד 30 ₪ לאיש צוות?', a: 'עציץ קטן עם תווית, מחברת ועט, קרם ידיים, גרביים חמים או תיק בד עם ציור מהילדים. המחירים משתנים בין חנויות, ולכן כדאי לבדוק מחיר לכמות שלכם לפני שמחליטים. כרטיס תודה אישי מוסיף יותר מעוד כמה שקלים.' },
  { q: 'איזו מתנה מתאימה לצוות שחלקו דתי וחלקו לא?', a: 'מתנה שאינה אוכל היא הפשוטה ביותר: צמח, מחברת, גרביים או קרם ידיים. אם בוחרים אוכל, קונים מוצר סגור עם סימון כשרות שמתאים לכל הצוות, ונותנים את אותו דבר לכולם.' },
  { q: 'למי נותנים? רק לגננת או למחנכת?', a: 'כדאי לכלול את כל מי שעובד עם הילדים: גננת, סייעות, גננת משלימה, מחנכת, סייעת אישית וצוות הצהרון. עדיף מתנה קטנה לכולם ממתנה גדולה לאחת.' },
  { q: 'מה ההבדל בין יום המחנך ליום המורה?', a: 'בגנים ובבתי ספר משתמשים בשני השמות לימי הוקרה לצוות החינוכי, והתאריך לא תמיד אותו תאריך. יום המורה נהוג בכ״ג בכסלו, יום הגננת בא׳ בשבט (השנה שבת, 9.1.2027), וליום המחנך אין תאריך קבוע. שואלים את הגן או את בית הספר מתי מציינים אצלם, ומכינים הכול כמה ימים קודם.' },
  { q: 'איך מדפיסים את הכרטיס?', a: 'כותבים למי וממי, בוחרים ברכה ולוחצים על "הדפסה". בכל דף A4 יש שני כרטיסים, וחותכים באמצע. אפשר להשאיר מקום לציור או לחתימות של הילדים.' },
]

function Flowers({ size = 170 }) {
  const f = [[50, 46, '#fc8181'], [100, 30, '#f6ad55'], [150, 46, '#b794f4']]
  return <svg viewBox="0 0 200 150" width={size} height={size * 0.75} aria-hidden="true">
    {f.map(([x, y]) => <path key={x} d={`M${x} ${y} Q${(x + 100) / 2} 90 100 128`} fill="none" stroke="#2f855a" strokeWidth="4" />)}
    <path d="M82 96 C66 96 58 88 56 78 C70 78 80 84 82 96Z M118 96 C134 96 142 88 144 78 C130 78 120 84 118 96Z" fill="#68d391" stroke="#2f855a" strokeWidth="2" />
    {f.map(([x, y, c]) => <g key={c}>
      {[0, 72, 144, 216, 288].map(a => <ellipse key={a} cx={x} cy={y - 13} rx="9" ry="12" fill={c} stroke="#2d3748" strokeWidth="1.5" transform={`rotate(${a} ${x} ${y})`} />)}
      <circle cx={x} cy={y} r="8" fill="#f6e05e" stroke="#2d3748" strokeWidth="1.5" />
    </g>)}
    <path d="M80 112 H120 L113 146 H87Z" fill="#63b3ed" stroke="#2b6cb0" strokeWidth="2.5" strokeLinejoin="round" />
  </svg>
}

function Card({ to, msg, from }) {
  return <div style={{ border: '3px dashed #3182ce', borderRadius: 18, padding: '8mm', textAlign: 'center', height: '125mm', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, breakInside: 'avoid', fontFamily: 'Heebo, Arial, sans-serif', color: '#1a202c' }}>
    <Flowers />
    <div style={{ fontSize: 30, fontWeight: 800 }}>{to}</div>
    <div style={{ fontSize: 20, lineHeight: 1.5, maxWidth: '150mm' }}>{msg}</div>
    <div style={{ fontSize: 20, fontWeight: 700 }}>באהבה, {from}</div>
  </div>
}

export default function TeacherDayGift() {
  const [staff, setStaff] = useState(7), [per, setPer] = useState(30), [families, setFamilies] = useState(30)
  const [to, setTo] = useState('לצוות היקר שלנו'), [from, setFrom] = useState('הילדים וההורים')
  const [pick, setPick] = useState(0), [custom, setCustom] = useState(''), [print, setPrint] = useState(false)
  const clamp = (v, max) => Math.max(0, Math.min(max, Number(v) || 0))
  const total = Math.round(Math.floor(clamp(staff, 100)) * clamp(per, 500) * 100) / 100
  const fam = Math.floor(clamp(families, 200))
  const share = fam ? Math.ceil(total / fam * 10) / 10 : 0
  const msg = custom.trim() || MESSAGES[pick]
  const field = 'mt-1 w-full min-h-[44px] rounded-xl border-2 border-slate-300 bg-white px-3 text-lg'
  return <div className="mx-auto max-w-4xl px-4 py-8 buga-fade-in" dir="rtl">
    <SEO title="מתנה ליום המחנך וליום המורה: רעיונות עד 30 ₪ לצוות" description="מתנה ליום המחנך לצוות הגן ולמורים בתקציב קטן: עשרה רעיונות שמתאימים לכולם, מחשבון לוועד הורים וכרטיס תודה להדפסה. בחינם." path="/gifts/teacher-day" structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'ועד הורים', href: '/vaad' }, { label: 'מתנה ליום המחנך' }]} />
    <header className="mb-6 text-center">
      <h1 className="text-4xl sm:text-5xl">💐 מתנה ליום המחנך</h1>
      <p className="mx-auto mt-3 max-w-2xl text-lg text-[var(--muted-foreground)]">עשרה רעיונות לצוות הגן ולמורים, לתקציב של עד 30 ₪ לאיש צוות. ובסוף: כרטיס תודה שמדפיסים בדקה.</p>
    </header>

    {GROUPS.map(g => <section key={g.title} className="mt-8">
      <h2 className="mb-3 text-2xl font-black">{g.title}</h2>
      <div className="grid gap-3 sm:grid-cols-2">{g.ideas.map(i => <div key={i.title} className="rounded-2xl border-2 border-[var(--border)] bg-white p-4 sketch-shadow">
        <h3 className="text-xl font-bold">{i.emoji} {i.title}</h3>
        <p className="mt-1 text-lg">{i.text}</p>
      </div>)}</div>
    </section>)}
    <p className="mt-4 rounded-xl bg-amber-50 p-3 text-lg">⭐ צוות מעורב, דתי וחילוני? בוחרים מתנה שאינה אוכל, ונותנים את אותו דבר לכולם. כך אף אחת לא צריכה להסביר ולא להרגיש בחוץ.</p>

    <section className="mt-8 rounded-3xl border-2 border-[var(--border)] bg-sky-50 p-4 sketch-shadow">
      <h2 className="mb-3 text-2xl font-black">🧮 כמה זה יוצא לכל משפחה?</h2>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="block font-bold">אנשי צוות<input type="number" inputMode="numeric" min="0" max="100" className={field} value={staff} onChange={e => setStaff(e.target.value)} /></label>
        <label className="block font-bold">תקציב לאיש צוות (₪)<input type="number" inputMode="decimal" min="0" max="500" className={field} value={per} onChange={e => setPer(e.target.value)} /></label>
        <label className="block font-bold">מספר משפחות<input type="number" inputMode="numeric" min="0" max="200" className={field} value={families} onChange={e => setFamilies(e.target.value)} /></label>
      </div>
      <p className="mt-3 rounded-xl bg-white p-3 text-center text-xl font-black" aria-live="polite">סך הכול {total.toLocaleString('he-IL')} ₪{fam > 0 && <> · בערך {share.toLocaleString('he-IL')} ₪ למשפחה</>}</p>
    </section>

    <section className="mt-8 rounded-3xl border-2 border-[var(--border)] bg-amber-50 p-4 sketch-shadow">
      <h2 className="mb-3 text-2xl font-black">💌 כרטיס תודה להדפסה</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="font-bold">למי<input className={field} value={to} maxLength={40} onChange={e => setTo(e.target.value)} /></label>
        <label className="font-bold">ממי<input className={field} value={from} maxLength={40} onChange={e => setFrom(e.target.value)} /></label>
      </div>
      <fieldset className="mt-4"><legend className="font-bold">בחרו ברכה</legend>
        <div className="mt-2 space-y-2">{MESSAGES.map((m, i) => <label key={i} className="flex min-h-[44px] cursor-pointer items-start gap-2 rounded-xl bg-white p-3">
          <input type="radio" name="msg" checked={pick === i && !custom.trim()} onChange={() => { setPick(i); setCustom('') }} className="mt-1" />
          <span className="text-lg">{m}</span>
        </label>)}</div>
      </fieldset>
      <label className="mt-3 block font-bold">או כתבו ברכה משלכם<textarea className={field + ' min-h-[88px] py-2'} value={custom} maxLength={200} onChange={e => setCustom(e.target.value)} /></label>
      <div className="mt-4 overflow-hidden rounded-2xl bg-white"><Card to={to} msg={msg} from={from} /></div>
      <div className="mt-4 text-center"><button type="button" onClick={() => setPrint(true)} className="min-h-[48px] rounded-xl bg-blue-700 px-6 text-lg font-bold text-white">🖨️ הדפסה (2 כרטיסים בדף)</button></div>
    </section>

    {print && <PrintPreview title="כרטיס תודה ליום המחנך" onClose={() => setPrint(false)}><article className="buga-flow" dir="rtl" style={{ padding: '8mm', display: 'flex', flexDirection: 'column', gap: '8mm' }}>
      <Card to={to} msg={msg} from={from} />
      <Card to={to} msg={msg} from={from} />
    </article></PrintPreview>}

    <p className="mt-8 text-center text-lg">עוד לוועד: <Link className="font-bold underline" to="/gifts/teacher-day-workshop">סדנה לצוות ליום המחנך</Link> · <Link className="font-bold underline" to="/vaad/budget">תקציב ועד הורים לשנה</Link> · <Link className="font-bold underline" to="/gifts/gananet">מתנה לגננת</Link> · <Link className="font-bold underline" to="/gifts/teacher-end-of-year">מתנה למורה לסוף השנה</Link> · <Link className="font-bold underline" to="/greetings/teacher-f">ברכות למורה</Link></p>
    <div className="mt-10"><SeoBody paragraphs={['מתנה ליום המחנך או ליום המורה היא הזדמנות קטנה להגיד תודה באמצע השנה, ולא צריך להוציא עליה הרבה. ריכזנו רעיונות שמתאימים לצוות שלם: חלקם כמעט בלי עלות, וחלקם קנייה קטנה עם תוספת אישית מהילדים.', 'איך מחליטים? סופרים את כל אנשי הצוות, קובעים סכום לכל אחד ורואים במחשבון כמה זה יוצא למשפחה. אחר כך בוחרים מתנה אחת זהה לכולם, ומוסיפים כרטיס תודה עם ציור או חתימות של הילדים.']} faq={FAQ} related={[{ label: 'ועד הורים: כל הכלים', href: '/vaad' }, { label: 'ברכות למורה', href: '/greetings/teacher-f' }]} /></div>
  </div>
}
