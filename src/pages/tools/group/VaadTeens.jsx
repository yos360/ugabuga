import { useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../../components/ui/SeoBody'
import Breadcrumbs from '../../../components/ui/Breadcrumbs'

// /vaad/teens: what a high-school class committee can organise for the class (grades 9-12),
// with a budget-per-student calculator. Costs are relative on purpose: no prices we cannot verify.
const IDEAS = [
  { emoji: '🔥', title: 'ערב על האש בפארק', cost: 'בינונית', text: 'קובעים פארק עם פינות מנגל מותרות, וכל קבוצה אחראית על משהו אחד: סלטים, פיתות, שתייה או ניקיון. מוסיפים רמקול קטן וכדור, ולא צריך יותר מזה.' },
  { emoji: '🏊', title: 'בריכה עם פיצות ופירות', cost: 'גבוהה', text: 'מתאים לתחילת השנה או לסופה. בודקים מחיר לקבוצה ומגיעים רק בשעות שיש בהן מציל. מזמינים את הפיצות לשעה קבועה, כדי שכולם יאכלו יחד.' },
  { emoji: '🎬', title: 'לילה לבן בבית הספר', cost: 'נמוכה', text: 'סרט על המקרן, משחקי קופסה, פינת טוסטים ושקי שינה. צריך אישור של ההנהלה ומבוגרים שנשארים כל הלילה.' },
  { emoji: '🧠', title: 'ערב טריוויה בקבוצות', cost: 'נמוכה', text: 'קבוצות של 5–6, שלושה סבבים וסבב אחד על הכיתה עצמה: מי אמר את זה, באיזה טיול זה קרה. פרס סמלי לקבוצה המנצחת.', to: '/trivia/teens', link: 'שאלות טריוויה לנוער' },
  { emoji: '🔐', title: 'חדר בריחה שהכיתה בונה', cost: 'נמוכה', text: 'חצי כיתה בונה חידות לחצי השני, ואז מתחלפים. עולה הרבה פחות מחדר בריחה בתשלום, וכל הכיתה משתתפת ולא רק שישה אנשים.', to: '/tools/escape-rooms/topic/teens', link: 'חדרי בריחה לנוער' },
  { emoji: '🍕', title: 'תחרות בישול', cost: 'בינונית', text: 'לכל קבוצה אותם מצרכים וזמן קצוב, למשל פיצה אישית או קינוח בלי אפייה. צוות שופטים מהמורים, ובסוף אוכלים הכול.' },
  { emoji: '🗺️', title: 'משימות ניווט בעיר', cost: 'נמוכה', text: 'רשימה של משימות צילום ורמזים בשכונה או בעיר, בקבוצות. מסיימים בגלידה או בפלאפל על חשבון הוועד.', to: '/treasure-hunt/teens', link: 'חפש את המטמון לנוער' },
  { emoji: '🤝', title: 'בוקר התנדבות עם ארוחה', cost: 'נמוכה', text: 'אריזת מזון, קטיף או צביעת מועדון, ואחר כך ארוחת צהריים משותפת. כדאי לברר מראש עם בית הספר אם השעות נחשבות למעורבות חברתית.' },
  { emoji: '🏅', title: 'טורניר כיתתי', cost: 'נמוכה', text: 'כדורעף, שש־בש, פינג־פונג או משחקי מחשב. בוחרים שני ענפים שונים, כדי שגם מי שלא אוהב ספורט ימצא את עצמו.' },
  { emoji: '☕', title: 'ערכות לשבוע המבחנים', cost: 'נמוכה', text: 'לכיתה שלא מסתדר לה ערב משותף: שקית קטנה עם חטיף, עט ופתק אישי, או פינת קפה וכריכים בבוקר של מבחן גדול.' },
]
const STEPS = [
  'סופרים כמה כסף יש ולכמה תלמידים, ומשאירים קצת בצד להפתעות. המחשבון כאן עושה את זה.',
  'בוחרים שלושה רעיונות שנכנסים לתקציב. לא עשרה, כי אז אף פעם לא מחליטים.',
  'שולחים לתלמידים סקר קצר, והרוב קובע. בתיכון זה ההבדל בין ערב מלא לערב ריק.',
  'סוגרים תאריך רחוק ממבחנים וממתכונות, ומתאמים עם מחנכת או מחנך הכיתה.',
  'נותנים לשניים או שלושה תלמידים להוביל: מוזיקה, משחקים או קניות. הוועד מלווה ומשלם.',
]
const SURVEY = 'היי כיתה! 👋 יש לנו תקציב לערב כיתה אחד. מה בא לכם?\n1. ______\n2. ______\n3. ______\nעונים עד יום ______, והרוב קובע. יש רעיון אחר? כתבו אותו כאן.'
const FAQ = [
  { q: 'מה מארגנים לכיתה י׳ בתקציב הוועד?', a: 'הרעיונות הפשוטים עובדים הכי טוב: ערב על האש בפארק, בריכה עם פיצות, ערב טריוויה, תחרות בישול או משימות ניווט בעיר. בוחרים שלושה שנכנסים לתקציב ונותנים לתלמידים להצביע.' },
  { q: 'איך גורמים לבני נוער להגיע?', a: 'שואלים אותם לפני שמחליטים, קובעים תאריך שלא נופל על מבחנים, ונותנים לכמה תלמידים להוביל חלק מהערב. פעילות שהכיתה בחרה מקבלת הרבה יותר הגעה.' },
  { q: 'מה עושים כשהתקציב קטן?', a: 'מוותרים על אטרקציה בתשלום ומשקיעים באוכל: טורניר, טריוויה או לילה לבן בבית הספר כמעט לא עולים כסף, וארוחה משותפת הופכת אותם לאירוע.' },
  { q: 'מה צריך לבדוק לפני פעילות מחוץ לבית הספר?', a: 'מתאמים עם המחנכת ועם ההנהלה, שואלים אילו אישורים וליווי נדרשים, בודקים אלרגיות ורגישויות למזון, ומוודאים שיש דרך להגיע ולחזור לכולם. בבריכה מגיעים רק כשיש מציל.' },
]

export default function VaadTeens() {
  const [budget, setBudget] = useState(1500), [kids, setKids] = useState(30), [copied, setCopied] = useState(false)
  const usable = Math.max(0, Number(budget) || 0) * 0.9
  const perKid = Number(kids) > 0 ? Math.floor(usable / Number(kids)) : 0
  const num = 'w-full min-h-[44px] rounded-xl border-2 border-slate-300 bg-white px-2 text-lg font-bold'
  const copy = () => navigator.clipboard?.writeText(SURVEY).then(() => setCopied(true), () => {})
  return <div className="mx-auto max-w-4xl px-4 py-8 buga-fade-in" dir="rtl">
    <SEO title="מה מארגנים לכיתה בתיכון? רעיונות לוועד כיתות ט׳–י״ב" description="10 רעיונות לערב כיתה בתיכון בתקציב הוועד: על האש, בריכה, טריוויה, לילה לבן ועוד. עם מחשבון תקציב לתלמיד וסקר מוכן לשליחה לכיתה." path="/vaad/teens" structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'ועד הורים', href: '/vaad' }, { label: 'פעילות לכיתה בתיכון' }]} />
    <header className="mb-6 text-center">
      <h1 className="text-4xl sm:text-5xl">🎉 מה מארגנים לכיתה בתיכון?</h1>
      <p className="mx-auto mt-3 max-w-2xl text-lg text-[var(--muted-foreground)]">רעיונות לוועד של כיתות ט׳–י״ב: פעילויות שבני נוער באמת מגיעים אליהן, לפי התקציב שיש.</p>
    </header>

    <h2 className="mb-3 text-2xl font-black">🧮 כמה יש לנו לכל תלמיד?</h2>
    <section className="grid grid-cols-2 gap-3 rounded-3xl border-2 border-[var(--border)] bg-amber-50 p-4 sketch-shadow">
      <label className="font-bold">💰 תקציב לפעילות (₪)<input type="number" min="0" inputMode="numeric" className={num} value={budget} onChange={e => setBudget(e.target.value)} /></label>
      <label className="font-bold">🧑‍🎓 תלמידים בכיתה<input type="number" min="1" inputMode="numeric" className={num} value={kids} onChange={e => setKids(e.target.value)} /></label>
    </section>
    <p className="mt-3 rounded-2xl border-2 border-slate-800 bg-white p-4 text-center text-xl" role="status">
      {perKid > 0 ? <>בערך <b>{perKid.toLocaleString('he-IL')} ₪ לתלמיד</b>, אחרי שמשאירים 10% בצד להפתעות.</> : <>כותבים תקציב ומספר תלמידים, והסכום לתלמיד יופיע כאן.</>}
    </p>

    <h2 className="mb-3 mt-8 text-2xl font-black">💡 10 רעיונות לערב כיתה</h2>
    <div className="grid gap-3 sm:grid-cols-2">{IDEAS.map(i => <div key={i.title} className="rounded-2xl border-2 border-[var(--border)] bg-white p-4">
      <h3 className="text-xl font-black">{i.emoji} {i.title}</h3>
      <p className="mt-1 text-sm font-bold text-[var(--muted-foreground)]">💰 עלות: {i.cost}</p>
      <p className="mt-2 text-lg">{i.text}</p>
      {i.to && <Link className="mt-2 inline-block font-bold underline" to={i.to}>{i.link}</Link>}
    </div>)}</div>

    <h2 className="mb-3 mt-8 text-2xl font-black">✅ איך סוגרים את זה בחמישה צעדים</h2>
    <ol className="list-decimal space-y-2 pr-6 text-lg">{STEPS.map(s => <li key={s}>{s}</li>)}</ol>

    <h2 className="mb-3 mt-8 text-2xl font-black">🗳️ סקר מוכן לקבוצת הכיתה</h2>
    <p className="whitespace-pre-line rounded-2xl border-2 border-[var(--border)] bg-white p-4 text-lg">{SURVEY}</p>
    <button type="button" onClick={copy} className="mt-3 min-h-[44px] rounded-xl bg-slate-800 px-5 text-lg font-bold text-white">{copied ? '✓ הועתק' : '📋 העתקת הסקר'}</button>

    <p className="mt-8 text-center text-lg">עוד לוועד: <Link className="font-bold underline" to="/vaad/budget">תקציב ועד לשנה</Link> · <Link className="font-bold underline" to="/tools/bring-list">רשימת מי מביא מה</Link> · <Link className="font-bold underline" to="/vaad">כל הכלים לוועד הורים</Link></p>
    <div className="mt-10"><SeoBody paragraphs={['ועד הורים בתיכון נראה אחרת מוועד ביסודי: פחות מתנות קטנות, ויותר השאלה מה יגרום לכיתה שלמה להגיע לאותו מקום באותו ערב. לכן כדאי להתחיל מהתלמידים, לתת להם שלוש אפשרויות שנכנסות לתקציב, ולתת לרוב לקבוע.', 'הרעיונות כאן מחולקים לפי עלות נמוכה, בינונית וגבוהה. המחירים משתנים בין אזורים ועונות, ולכן לפני שמציעים לכיתה מבררים מחיר לקבוצה ומחלקים במספר התלמידים.']} faq={FAQ} related={[{ label: 'ועד הורים — כל הכלים', href: '/vaad' }, { label: 'ימי מכירה וגיוס כסף', href: '/vaad/fundraising' }, { label: 'שאלות היכרות לנוער', href: '/questions/icebreaker-teens' }]} /></div>
  </div>
}
