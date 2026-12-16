import { useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import PrintPreview from '../../components/ui/PrintPreview'

// /gan/winter-songs-toddlers: original winter movement rhymes for ages 1.5–3 and one 10-minute circle time.
const PATH = '/gan/winter-songs-toddlers'

const SONGS = [
  { emoji: '💧', title: 'טיף טף', lines: ['טיפה אחת ירדה מענן,', 'טיף טף, היא נופלת כאן!', 'עוד טיפה ועוד אחת,', 'טיף טף, טיף טף, בנחת.'], move: 'מתופפים באצבע אחת על כף היד. ב"עוד טיפה" מוסיפים עוד אצבעות, ובסוף לאט לאט.' },
  { emoji: '🌬️', title: 'רוח באה', lines: ['רוח באה, שששש,', 'העץ זז ולוחש.', 'רוח חזקה, לכאן ולשם!', 'רוח הלכה, והעץ נרדם.'], move: 'ידיים למעלה כמו ענפים. מתנדנדים קצת, אחר כך הרבה, ובסוף מורידים ידיים ו"נרדמים".' },
  { emoji: '⛈️', title: 'בום של רעם', lines: ['בום בום בום, מי דופק בשמיים?', 'זה רק הרעם, עם שתי רגליים!', 'בום חזק ובום חלש,', 'ואחריו שקט... ששש.'], move: 'רוקעים ברגליים בישיבה: חזק, חלש, ואצבע על הפה. עוזר גם לפעוטות שנבהלים מרעמים.' },
  { emoji: '🧣', title: 'מתלבשים לחורף', lines: ['כובע על הראש,', 'כפפות על הידיים,', 'צעיף על הצוואר', 'ומגפיים ברגליים!'], move: 'נוגעים בכל איבר ששרים עליו. מתאים גם לרגע שבו באמת מתלבשים לפני שיוצאים לחצר.' },
  { emoji: '🦆', title: 'ברווזים בשלולית', lines: ['שלושה ברווזים קפצו בשלולית,', 'אחד יצא להתנגב במפית.', 'כמה נשארו? נספור שוב,', 'ברווז ליד ברווז, קרוב קרוב.'], move: 'מרימים שלוש אצבעות ומקפלים אחת. שרים שוב עם שני ברווזים, ואז עם אחד.' },
  { emoji: '☀️', title: 'השמש מציצה', lines: ['הגשם נגמר, הענן הלך,', 'השמש מציצה ואומרת לך:', 'שלום לידיים, שלום לאף,', 'שלום לכל מי שמחא כף!'], move: 'מסתירים פנים בידיים ומציצים. מנופפים, נוגעים באף ומוחאים כף. שיר סיום למפגש.' },
]

const PLAN = [
  { min: 2, title: 'ענן הפתעה', text: 'מביאים כרית לבנה או אפורה, "הענן", ומעבירים אותה במעגל. כל ילד נוגע ואומר שלום לענן.' },
  { min: 3, title: 'טיפות יורדות', text: 'מתחת לענן מסתתרות טיפות גדולות מלבד כחול (בגודל כף יד). בכל פעם ששרים "טיף טף", טיפה אחת נופלת וילד אחד מרים אותה.' },
  { min: 3, title: 'סערה קטנה', text: 'עומדים. שרים "רוח באה" עם צעיף קל ביד, ואחריו "בום של רעם" ברקיעות. אחרי כל "בום" חוזרים לשקט.' },
  { min: 2, title: 'השמש מציצה', text: 'הטיפות חוזרות לענן, כל ילד מחזיר אחת. יושבים, שרים את שיר הסיום ונפרדים מהענן עד מחר.' },
]

const FAQ = [
  { q: 'אילו שירי חורף מתאימים לפעוטות?', a: 'שירים קצרים של ארבע שורות, עם מילים שחוזרות ועם תנועה אחת ברורה: טפטוף באצבעות, נדנוד כמו עץ ברוח, רקיעה כמו רעם. כאן יש שישה כאלה, לגיל שנה וחצי עד שלוש.' },
  { q: 'כמה זמן נמשך מפגש חורף לפעוטות?', a: 'עשר דקות מספיקות, ולקבוצה של בני שנה וחצי גם חמש. עדיף לסיים כשעוד כיף ולחזור על אותו מפגש כל יום במשך שבוע, כי פעוטות נהנים ממה שהם כבר מכירים.' },
  { q: 'לאיזה לחן שרים את השירים?', a: 'אפשר לדקלם אותם בקצב עם מחיאות כף, או לשיר אותם בלחן פשוט שתמציאו. לפעוטות הקצב והתנועה חשובים יותר מהמנגינה.' },
  { q: 'מה עושים עם פעוט שמפחד מרעמים?', a: 'שרים את "בום של רעם" בקול שקט ומתחילים ב"בום" חלש. כשהילד עושה את הרעש בעצמו ויודע שאחריו בא שקט, קל לו יותר. לא מכריחים: אפשר גם רק להסתכל.' },
]

const a4Card = { border: '1.5px solid #999', borderRadius: 8, padding: '3mm', fontSize: 14, lineHeight: 1.5 }

export default function WinterSongsToddlers() {
  const [print, setPrint] = useState(false)
  const total = PLAN.reduce((n, s) => n + s.min, 0)
  return <div className="mx-auto max-w-5xl px-4 py-8" dir="rtl">
    <SEO title="שירי חורף לפעוטות — 6 שירי תנועה ומפגש חורף מוכן" description="שירי חורף לפעוטות בגיל שנה וחצי עד שלוש: שישה שירי תנועה קצרים על גשם, רוח, רעם ובגדים חמים, ומפגש חורף מוכן של 10 דקות עם ענן וטיפות. להדפסה בחינם." path={PATH} structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'לגננת', href: '/gan' }, { label: 'שירי חורף לפעוטות' }]} />
    <h1 className="mb-2 text-center text-4xl sm:text-5xl">🌧️ שירי חורף לפעוטות</h1>
    <p className="mx-auto mb-5 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">שישה שירי תנועה קצרים שכתבנו לגיל שנה וחצי עד שלוש, ומפגש חורף מוכן של {total} דקות. מתאים למעון, לפעוטון ולבית.</p>
    <div className="mb-8 text-center"><button type="button" onClick={() => setPrint(true)} className="min-h-[48px] rounded-xl border-2 border-[var(--border)] bg-white px-5 font-bold">🖨️ הדפסה: השירים והמפגש, 2 דפים</button></div>

    <div className="mb-10 grid gap-4 md:grid-cols-2">{SONGS.map(s => <article key={s.title} className="rounded-3xl border-2 border-[var(--border)] bg-white p-5 sketch-shadow-sm">
      <h2 className="mb-2 text-2xl font-bold">{s.emoji} {s.title}</h2>
      <p className="mb-3 text-xl leading-relaxed">{s.lines.map(l => <span key={l} className="block">{l}</span>)}</p>
      <p className="rounded-2xl bg-blue-50 p-3"><b>👐 התנועה:</b> {s.move}</p>
    </article>)}</div>

    <section className="mb-8 rounded-3xl border-2 border-[var(--border)] bg-white p-5 sketch-shadow-sm">
      <h2 className="mb-2 text-2xl font-bold">☁️ מפגש חורף לפעוטות: הענן בא לבקר ({total} דקות)</h2>
      <p className="mb-3 text-lg"><b>🧰 חומרים:</b> כרית לבנה או אפורה · טיפות גדולות מלבד כחול, אחת לכל ילד · צעיפים קלים</p>
      <ol className="space-y-2">{PLAN.map(s => <li key={s.title} className="flex gap-3 rounded-xl border border-[var(--border)] p-3">
        <span className="h-fit shrink-0 rounded-full bg-slate-800 px-2 py-0.5 text-sm font-bold text-white">{s.min} דק׳</span><span><b>{s.title}:</b> {s.text}</span></li>)}</ol>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <p className="rounded-2xl bg-amber-50 p-4"><b>👶 גיל שנה וחצי עד שנתיים:</b> בוחרים רק שני שירים, "טיף טף" ו"השמש מציצה", ומסיימים אחרי חמש דקות.</p>
        <p className="rounded-2xl bg-emerald-50 p-4"><b>🧒 גיל שנתיים עד שלוש:</b> מוסיפים את "ברווזים בשלולית" וסופרים יחד את הטיפות שנפלו.</p>
      </div>
      <p className="mt-3"><b>בטיחות:</b> בלי צמר גפן, חוטים או טיפות קטנות בהישג יד, כי בגיל הזה הכול נכנס לפה. צעיפים רק ביד ובהשגחה, לא סביב הצוואר.</p>
    </section>

    <section className="mb-8 rounded-3xl border-2 border-[var(--border)] bg-white p-5 sketch-shadow-sm">
      <h2 className="mb-2 text-2xl font-bold">🎶 איך מלמדים פעוטות שיר חדש בשלושה ימים</h2>
      <ol className="mb-4 list-decimal space-y-1 pr-6 text-lg">
        <li><b>יום ראשון:</b> רק התנועה, בלי מילים. מראים את הידיים ושרים בשקט לצד התנועה.</li>
        <li><b>יום שני:</b> אותה תנועה עם המילים. עוצרים לפני המילה האחרונה בשורה, ומחכים שהפעוטות ישלימו.</li>
        <li><b>יום שלישי:</b> הילדים מובילים. מי שרוצה מראה תנועה, וכולם חוזרים עליה.</li>
      </ol>
      <p className="mb-4 text-lg">שיר אחד ליום מספיק. כשהפעוטות מבקשים "עוד פעם", זה סימן שהשיר נקלט.</p>
      <div className="text-center"><button type="button" onClick={() => setPrint(true)} className="min-h-[48px] rounded-xl border-2 border-[var(--border)] bg-white px-5 font-bold">🖨️ מדפיסים את השירים והמפגש (2 דפים) לתלות בגן</button></div>
    </section>

    {print && <PrintPreview title="שירי חורף לפעוטות" onClose={() => setPrint(false)}>
      <article className="buga-a4">
        <h2 style={{ fontSize: 24, margin: '0 0 4mm' }}>🌧️ שירי חורף לפעוטות</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4mm', width: '100%' }}>{SONGS.map(s => <div key={s.title} style={a4Card}>
          <b style={{ fontSize: 17 }}>{s.emoji} {s.title}</b>
          {s.lines.map(l => <div key={l}>{l}</div>)}
          <div style={{ fontSize: 12, marginTop: '2mm', color: '#444' }}><b>התנועה:</b> {s.move}</div>
        </div>)}</div>
        <footer>ugabuga.co.il{PATH}</footer>
      </article>
      <article className="buga-a4">
        <h2 style={{ fontSize: 24, margin: '0 0 4mm' }}>☁️ מפגש חורף לפעוטות: הענן בא לבקר</h2>
        <div style={{ display: 'grid', gap: '4mm', width: '100%' }}>
          <div style={a4Card}><b>חומרים:</b> כרית לבנה או אפורה · טיפות גדולות מלבד כחול, אחת לכל ילד · צעיפים קלים</div>
          {PLAN.map(s => <div key={s.title} style={a4Card}><b>{s.title} ({s.min} דקות):</b> {s.text}</div>)}
          <div style={a4Card}><b>בטיחות:</b> בלי צמר גפן, חוטים או חלקים קטנים. צעיפים רק ביד ובהשגחה.</div>
        </div>
        <footer>ugabuga.co.il{PATH}</footer>
      </article>
    </PrintPreview>}

    <p className="mt-8 text-center text-lg">עוד לחורף ולפעוטות: <Link className="font-bold underline" to="/gan/winter-circle-time">מערכי מפגש לחורף, גילי 4–6</Link> · <Link className="font-bold underline" to="/toddlers/age-2">פעילויות לגיל שנתיים</Link> · <Link className="font-bold underline" to="/printables/coloring/winter">דפי צביעה לחורף</Link></p>
    <div className="mt-10"><SeoBody paragraphs={[
      'שירי חורף לפעוטות צריכים להיות קצרים, עם מילים שחוזרות על עצמן ועם תנועה שהגוף זוכר. בגיל שנה וחצי עד שלוש הילדים מצטרפים קודם בידיים ורק אחר כך במילים, ולכן לכל שיר כאן מצורפת תנועה אחת פשוטה.',
      'אפשר לשיר שיר אחד ביום בזמן שהגשם יורד בחוץ, או לחבר את השירים למפגש קצר עם ענן וטיפות. כדאי לחזור על אותו מפגש כמה ימים ברצף: ביום השלישי הפעוטות כבר יודעים מה בא אחרי ה"בום".',
    ]} faq={FAQ} related={[{ label: 'לגננת', href: '/gan' }, { label: 'פעילויות לפעוטות', href: '/toddlers' }, { label: 'מערכי מפגש לחורף', href: '/gan/winter-circle-time' }, { label: 'פעילויות לגיל 3', href: '/toddlers/age-3' }]} /></div>
  </div>
}
