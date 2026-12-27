import { useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import PrintPreview from '../../components/ui/PrintPreview'
import { PATH, ACTIVITIES, QUIZ, BINGO, FAQ } from '../../data/ganTeacherDay'

// /gan/teacher-day-activities: shared activities and games for children and staff on Teacher's Day,
// plus three A4 printables (quiz cards, good-deeds bingo, station stamp cards). Nothing is stored.

const page = { fontFamily: 'Heebo, Arial, sans-serif', justifyContent: 'flex-start' }
const sub = { fontSize: 14, margin: '0 0 6px', textAlign: 'center' }
const foot = txt => <footer>ugabuga.co.il{PATH} · {txt}</footer>
const cut = { border: '2px dashed #555', borderRadius: 12, padding: 8, textAlign: 'center', minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'center' }

function QuizSheet() {
  return <article className="buga-a4" style={page}>
    <h2>❓ כמה אנחנו מכירים את הצוות?</h2>
    <p style={sub}>גוזרים לאורך הקו המקווקו. שולפים כרטיס, הקבוצות מנחשות, ואיש הצוות עונה.</p>
    <div style={{ flex: 1, minHeight: 0, width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gridAutoRows: '1fr', gap: 6 }}>
      {QUIZ.map((q, i) => <div key={q} style={cut}><div style={{ fontSize: 30, fontWeight: 900 }}>{i + 1}</div><div style={{ fontSize: 19, fontWeight: 800, lineHeight: 1.3 }}>{q}</div></div>)}
    </div>
    {foot('כרטיסי חידון')}
  </article>
}

function BingoSheet() {
  return <article className="buga-a4" style={page}>
    <h2>✅ בינגו של מעשים טובים</h2>
    <p style={sub}>שם: ____________________ · על כל משימה שעשיתי מקבלים מדבקה. שורה מלאה = בינגו!</p>
    <div style={{ flex: 1, minHeight: 0, width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gridAutoRows: '1fr', gap: 0, border: '3px solid #333' }}>
      {BINGO.map(b => <div key={b} style={{ border: '2px solid #333', padding: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 22, fontWeight: 800, lineHeight: 1.3 }}>{b}</div>)}
    </div>
    {foot('לוח בינגו')}
  </article>
}

function StampSheet() {
  const stations = Array.from({ length: 5 }, (_, i) => i + 1)
  return <article className="buga-a4" style={page}>
    <h2>🗺️ כרטיס מסלול התחנות</h2>
    <p style={sub}>ארבעה כרטיסים בדף. בכל תחנה איש הצוות מוסיף חותמת או מדבקה.</p>
    <div style={{ flex: 1, minHeight: 0, width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gridAutoRows: '1fr', gap: 8 }}>
      {[0, 1, 2, 3].map(k => <div key={k} style={{ ...cut, justifyContent: 'space-around' }}>
        <div style={{ fontSize: 20, fontWeight: 900 }}>המסלול של: ______________</div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 6, flexWrap: 'wrap' }}>{stations.map(n => <div key={n} style={{ width: 52, height: 52, border: '2px solid #333', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 800 }}>{n}</div>)}</div>
        <div style={{ fontSize: 15 }}>התחנה שהכי אהבתי: ______</div>
      </div>)}
    </div>
    {foot('כרטיסי חותמות')}
  </article>
}

const SHEETS = [
  { id: 'quiz', emoji: '❓', label: '12 כרטיסי חידון על הצוות', C: QuizSheet },
  { id: 'bingo', emoji: '✅', label: 'בינגו של מעשים טובים', C: BingoSheet },
  { id: 'stamps', emoji: '🗺️', label: 'כרטיסי חותמות לתחנות', C: StampSheet },
]

export default function GanDay() {
  const [print, setPrint] = useState(null)
  const sheet = SHEETS.find(s => s.id === print)
  const chip = 'rounded-full border-2 border-[var(--border)] bg-white px-4 py-2 font-bold'
  return <div className="mx-auto max-w-5xl px-4 py-8" dir="rtl">
    <SEO title="פעילות ליום הגננת — 8 משחקים משותפים לילדים ולצוות, בלי מתנות"
      description="פעילות ומשחק ליום הגננת וליום המחנך בגן: רשת של תודה, חידון על הצוות, מסלול תחנות, ציור קיר משותף, ריקוד מראה, גננת לרבע שעה ובינגו של מעשים טובים. בלי קניות, עם דפים להדפסה. בחינם."
      path={PATH} structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'לגננת', href: '/gan' }, { label: 'פעילות ליום הגננת' }]} />
    <h1 className="mb-2 text-center text-4xl sm:text-5xl">🌷 פעילות ליום הגננת: משחקים לילדים ולצוות יחד</h1>
    <p className="mx-auto mb-5 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">{ACTIVITIES.length} פעילויות משותפות בלי מתנות ובלי קניות, בין 10 ל־30 דקות. לכל פעילות מה צריך ושלבים, ושלושה דפים להדפסה: חידון על הצוות, בינגו של מעשים טובים וכרטיסי חותמות.</p>
    <nav aria-label="קפיצה לפעילות" className="mb-8 flex flex-wrap justify-center gap-2">
      {ACTIVITIES.map(a => <a key={a.id} href={`#a-${a.id}`} className={chip}>{a.emoji} {a.title}</a>)}
      <a href="#print" className={chip}>🖨️ דפים להדפסה</a>
    </nav>

    <div className="grid gap-4 sm:grid-cols-2">
      {ACTIVITIES.map(a => <section key={a.id} id={`a-${a.id}`} className="scroll-mt-24 rounded-3xl border-2 border-[var(--border)] bg-white p-5">
        <h2 className="text-2xl font-black"><span aria-hidden="true">{a.emoji}</span> {a.title}</h2>
        <p className="mt-1 text-[15px] text-[var(--muted-foreground)]">⏱️ {typeof a.min === 'number' ? `${a.min} דקות` : a.min} · 👥 {a.who}</p>
        <p className="mt-2"><b>מה צריך:</b> {a.need}</p>
        <ol className="mt-2 list-decimal space-y-1 pr-5">{a.steps.map(s => <li key={s}>{s}</li>)}</ol>
      </section>)}
    </div>

    <section id="print" className="mt-10 scroll-mt-24" aria-labelledby="print-h">
      <h2 id="print-h" className="mb-3 text-center text-3xl font-black">🖨️ דפים להדפסה</h2>
      <div className="flex flex-wrap justify-center gap-3">{SHEETS.map(s => <button key={s.id} type="button" onClick={() => setPrint(s.id)} className="rounded-2xl border-2 border-[var(--border)] bg-white px-5 py-3 text-lg font-bold">{s.emoji} {s.label}</button>)}</div>
    </section>

    {sheet && <PrintPreview title={`יום הגננת — ${sheet.label}`} onClose={() => setPrint(null)}><sheet.C /></PrintPreview>}

    <p className="mt-8 text-center text-lg">עוד ליום המחנך: <Link className="font-bold underline" to="/gifts/teacher-day">מתנה לצוות וכרטיס תודה</Link> · <Link className="font-bold underline" to="/gifts/teacher-day-workshop">סדנה לצוות</Link> · <Link className="font-bold underline" to="/gifts/gananet">מתנה לגננת ולסייעת</Link> · <Link className="font-bold underline" to="/gan">כל הדפים לגננת</Link></p>
    <div className="mt-10"><SeoBody paragraphs={[
      'פעילות ליום הגננת לא חייבת להיות מתנה. הרבה ועדי הורים וגננות מחפשים משהו שהילדים והצוות עושים יחד: משחק, מפגש חגיגי או רגע של תודה. כאן יש שמונה פעילויות כאלה, כולן בלי קניות, עם חומרים שכבר יש בגן.',
      'אפשר לבחור פעילות אחת לבוקר, או לבנות שעה חגיגית משלוש: ריקוד מראה לפתיחה, חידון "כמה אנחנו מכירים את הצוות" באמצע, ורשת של תודה בכדור צמר לסיום. ההורים יכולים להדפיס את הדפים ולהכין את הכתר מראש, כדי שהצוות לא יצטרך להכין כלום ליום שלו.',
    ]} faq={FAQ} related={[{ label: 'מתי יום הגננת השנה?', href: '/school-holidays/special-days' }, { label: 'לגננת', href: '/gan' }, { label: 'פעילויות לגן', href: '/gan/activities' }, { label: 'מתנה ליום המחנך', href: '/gifts/teacher-day' }, { label: 'סדנה לצוות', href: '/gifts/teacher-day-workshop' }]} /></div>
  </div>
}
