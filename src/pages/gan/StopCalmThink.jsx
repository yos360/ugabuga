import '../../learn/learn.css'
// These two pages share this chunk to keep the main entry under its size budget.
export { default as GanDay } from './GanDay'
export { default as TransitionGames } from './TransitionGames'
export { default as LinesShapes } from './LinesShapes'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import PrintPreview from '../../components/ui/PrintPreview'
import { PATH, STEPS, ACTIVITIES, SITUATIONS, PEACE, TIPS, FAQ } from '../../data/stopCalmThink'

// /gan/stop-calm-think: kindergarten activities about anger and frustration, an on-screen
// "what do we do?" game for the circle, and four A4 printables. Nothing is stored.

function Game() {
  const [i, setI] = useState(0)
  const [step, setStep] = useState(0) // 0 stop, 1 calm, 2 think
  const [pick, setPick] = useState(null)
  const s = SITUATIONS[i]
  // The hurtful option moves between positions so it can't be guessed by place.
  const options = [...s.good]
  options.splice(i % 3, 0, s.hurt)
  const next = () => { setI((i + 1) % SITUATIONS.length); setStep(0); setPick(null) }
  return <div>
    <div className="rounded-3xl border-2 border-[var(--border)] bg-white p-5 text-center">
      <p className="text-6xl" aria-hidden="true">{s.emoji}</p>
      <p className="mt-2 text-2xl font-black">{s.text}</p>
    </div>
    <div className="mt-4 grid grid-cols-3 gap-2">{STEPS.map((x, n) => <div key={x.id} className={`rounded-2xl border-2 p-3 text-center ${n === step ? 'border-slate-800' : 'border-transparent'}`} style={{ background: x.color, opacity: n > step ? 0.45 : 1 }}>
      <span className="block text-4xl" aria-hidden="true">{x.emoji}</span><b className="text-lg">{x.title}</b></div>)}</div>
    <div className="mt-4 text-center" aria-live="polite">
      {step < 2 && <><p className="text-xl">{STEPS[step].kid}</p>
        <button type="button" className="ln-btn go mt-3" onClick={() => setStep(step + 1)}>{step === 0 ? 'עצרנו!' : 'נשמנו שלוש נשימות'}</button></>}
      {step === 2 && <><p className="text-xl">{STEPS[2].kid}</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">{options.map(o => <button key={o} type="button" aria-pressed={pick === o} onClick={() => setPick(o)}
          className={`min-h-[72px] rounded-2xl border-2 bg-white p-3 text-lg font-bold ${pick === o ? 'border-slate-800' : 'border-[var(--border)]'}`}>{o}</button>)}</div>
        {pick && <p className="mt-4 rounded-2xl bg-white p-3 text-lg font-bold">{pick === s.hurt ? '🤔 זה יכול להכאיב למישהו. עוצרים, נושמים וחושבים על רעיון אחר.' : '🌟 רעיון טוב! יש לכם עוד רעיון?'}</p>}
        <button type="button" className="ln-btn alt mt-4" onClick={next}>מצב אחר ←</button></>}
    </div>
  </div>
}

// ---- printable sheets ----
const page = { fontFamily: 'Heebo, Arial, sans-serif', justifyContent: 'flex-start' }
const sub = { fontSize: 14, margin: '0 0 6px', textAlign: 'center' }
const foot = txt => <footer>ugabuga.co.il{PATH} · {txt}</footer>
const grid = { flex: 1, minHeight: 0, width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gridAutoRows: '1fr', gap: 6 }
const cut = { border: '2px dashed #555', borderRadius: 12, padding: 8, textAlign: 'center', minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'center' }

function PosterSheet() {
  return <article className="buga-a4" style={page}>
    <h2>כועסים? שלושה צעדים</h2>
    <div style={{ flex: 1, minHeight: 0, width: '100%', display: 'flex', flexDirection: 'column', gap: '3mm' }}>
      {STEPS.map(s => <div key={s.id} style={{ flex: 1, minHeight: 0, background: s.color, border: '3px solid #333', borderRadius: 20, display: 'flex', alignItems: 'center', gap: 18, padding: '0 20px' }}>
        <span style={{ fontSize: 88 }}>{s.emoji}</span>
        <span style={{ flex: 1 }}>
          <span style={{ display: 'block', fontSize: 44, fontWeight: 900 }}>{s.n}. {s.title}</span>
          <span style={{ display: 'block', fontSize: 20 }}>{s.kid}</span>
          <span style={{ display: 'block', fontSize: 15, marginTop: 4 }}>התנועה שלנו: {s.sign}</span>
        </span>
      </div>)}
    </div>
    <p style={{ ...sub, margin: '6px 0 0', fontSize: 17, fontWeight: 800 }}>מותר לכעוס. אסור להכאיב.</p>
    {foot('פוסטר לקיר')}
  </article>
}

function SituationsSheet() {
  return <article className="buga-a4" style={page}>
    <h2>🃏 מה עושים? כרטיסי מצבים</h2>
    <p style={sub}>גוזרים לאורך הקו המקווקו. שולפים כרטיס, עוצרים, נושמים וחושבים יחד.</p>
    <div style={grid}>{SITUATIONS.map(s => <div key={s.id} style={cut}>
      <div style={{ fontSize: 48 }}>{s.emoji}</div><div style={{ fontSize: 19, fontWeight: 900, lineHeight: 1.25 }}>{s.text}</div>
    </div>)}</div>
    {foot('כרטיסי מצבים')}
  </article>
}

function PeaceSheet() {
  return <article className="buga-a4" style={page}>
    <h2>🤝 איך משלימים? שמונה דרכים</h2>
    <p style={sub}>גוזרים ומניחים על שביל ההשלמה, או נותנים לכל ילד לבחור כרטיס.</p>
    <div style={grid}>{PEACE.map(([e, t, d]) => <div key={t} style={cut}>
      <div style={{ fontSize: 44 }}>{e}</div><div style={{ fontSize: 21, fontWeight: 900 }}>{t}</div><div style={{ fontSize: 15 }}>{d}</div>
    </div>)}</div>
    {foot('כרטיסי השלמה')}
  </article>
}

function DrawSheet() {
  const asks = ['מה הכעיס אותי?', 'מה עזר לי להירגע?', 'מה אפשר לעשות בפעם הבאה?']
  return <article className="buga-a4" style={page}>
    <h2>🖍️ הסיפור שלי: עוצר, נרגע, חושב</h2>
    <p style={{ ...sub, width: '100%', textAlign: 'right' }}>שם: ______________ · הילד מצייר, והמבוגר כותב את המילים שלו.</p>
    <div style={{ flex: 1, minHeight: 0, width: '100%', display: 'flex', flexDirection: 'column', gap: '3mm' }}>
      {STEPS.map((s, i) => <div key={s.id} style={{ flex: 1, minHeight: 0, border: '2px solid #333', borderRadius: 14, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ background: s.color, padding: '4px 12px', fontSize: 18, fontWeight: 900 }}>{s.emoji} {asks[i]}</div>
        <div style={{ flex: 1 }} /><div style={{ borderTop: '1px solid #999', margin: '0 12px', height: 26 }} />
      </div>)}
    </div>
    {foot('דף ציור')}
  </article>
}

const SHEETS = [
  { id: 'poster', emoji: '🚦', label: 'פוסטר שלושת הצעדים', C: PosterSheet },
  { id: 'situations', emoji: '🃏', label: 'שמונה כרטיסי מצבים', C: SituationsSheet },
  { id: 'peace', emoji: '🤝', label: 'שמונה כרטיסי השלמה', C: PeaceSheet },
  { id: 'draw', emoji: '🖍️', label: 'דף ציור: הסיפור שלי', C: DrawSheet },
]

export default function StopCalmThink() {
  const [print, setPrint] = useState(null)
  const sheet = SHEETS.find(s => s.id === print)
  return <div className="mx-auto max-w-5xl px-4 py-6" dir="rtl">
    <SEO title="פעילויות לגן על כעס ותסכול: עוצרים, נרגעים, חושבים"
      description="שבע פעילויות לגן על כעס, תסכול והשלמה אחרי ריב, לגילי 4–6: מוזיקה ועצירה, בקבוק סערה, הצגת בובות, כרטיסי מצבים, פוסטר ודף ציור להדפסה. מתאים ללוות ספר ילדים על כעס. בחינם."
      path={PATH} structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'לגננת', href: '/gan' }, { label: 'פעילויות על כעס' }]} />
    <h1 className="mb-2 text-center text-4xl sm:text-5xl">✋🎈💡 פעילויות לגן על כעס: עוצרים, נרגעים, חושבים</h1>
    <p className="mx-auto mb-6 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">שבע פעילויות קצרות לגילי 4–6, משחק למפגש וארבעה דפים להדפסה. אפשר ללוות בהן כל ספר ילדים על כעס ועל ויסות רגשי, למשל ״שיטת כוח המוח של צביקי״ מאת יואל אליצור.</p>

    <nav className="mb-8 flex flex-wrap justify-center gap-2" aria-label="ניווט בעמוד">
      {[['print', 'דפים להדפסה'], ['activities', 'שבע פעילויות'], ['game', 'משחק למפגש'], ['tips', 'טיפים לצוות']].map(([h, t]) => <a key={h} href={`#${h}`} className="ln-btn alt">{t}</a>)}
    </nav>

    <section className="mb-8 grid gap-3 sm:grid-cols-3" aria-label="שלושת הצעדים">{STEPS.map(s => <div key={s.id} className="rounded-3xl p-5 text-center text-slate-900" style={{ background: s.color }}>
      <p className="text-5xl" aria-hidden="true">{s.emoji}</p><h2 className="text-2xl font-black">{s.n}. {s.title}</h2><p className="mt-1 text-lg">{s.kid}</p><p className="mt-1 text-[15px]">התנועה: {s.sign}</p></div>)}
    </section>

    <section id="print" className="mb-8 scroll-mt-24" aria-labelledby="print-h">
      <h2 id="print-h" className="mb-3 text-3xl font-black">🖨️ דפים להדפסה</h2>
      <div className="grid gap-3 sm:grid-cols-2">{SHEETS.map(s => <button key={s.id} type="button" onClick={() => setPrint(s.id)}
        className="ln-box card-lift min-h-[64px] text-right text-xl font-bold"><span aria-hidden="true">{s.emoji}</span> {s.label} · הדפסה ←</button>)}</div>
    </section>

    <section id="activities" className="mb-8 scroll-mt-24" aria-labelledby="act-h">
      <h2 id="act-h" className="mb-3 text-3xl font-black">🧺 שבע פעילויות לגן</h2>
      <div className="grid gap-4 md:grid-cols-2">{ACTIVITIES.map((a, i) => <article key={a.id} className="rounded-3xl border-2 border-[var(--border)] bg-white p-5">
        <h3 className="text-2xl font-black"><span aria-hidden="true">{a.emoji}</span> {i + 1}. {a.title}</h3>
        <p className="mt-1 text-[15px] text-[var(--muted-foreground)]">⏱️ {a.time} · צריך: {a.need}</p>
        <ol className="mt-2 list-decimal space-y-1 pr-5 leading-relaxed">{a.steps.map(t => <li key={t}>{t}</li>)}</ol>
        <p className="mt-3 rounded-2xl bg-sky-50 p-3 font-bold">💬 {a.ask}</p>
      </article>)}</div>
    </section>

    <section id="game" className="mb-8 scroll-mt-24 rounded-3xl border-2 border-[var(--border)] bg-yellow-50 p-5" aria-labelledby="game-h">
      <h2 id="game-h" className="mb-1 text-3xl font-black">🎮 מה עושים? משחק למפגש</h2>
      <p className="mb-4 text-lg">מקרינים על המסך, קוראים בקול ועושים יחד את שלושת הצעדים.</p>
      <Game />
    </section>

    <section id="tips" className="mb-8 scroll-mt-24 rounded-3xl border-2 border-[var(--border)] bg-white p-5" aria-labelledby="tips-h">
      <h2 id="tips-h" className="text-3xl font-black">🍎 טיפים לצוות ולהורים</h2>
      <ul className="mt-2 list-disc space-y-2 pr-5 text-lg leading-relaxed">{TIPS.map(t => <li key={t}>{t}</li>)}</ul>
    </section>

    {sheet && <PrintPreview title={`עוצרים, נרגעים, חושבים — ${sheet.label}`} onClose={() => setPrint(null)}><sheet.C /></PrintPreview>}

    <p className="mt-8 text-center text-lg">עוד לגן: <Link className="font-bold underline" to="/classroom/feelings-corner">פינת רגשות ופינת שקט</Link> · <Link className="font-bold underline" to="/printables/emotion-cards">כרטיסיות רגשות</Link> · <Link className="font-bold underline" to="/gan">כל הדפים לגננת</Link></p>
    <div className="mt-10"><SeoBody paragraphs={[
      'ילדים בגן כועסים כשלוקחים להם צעצוע, כשמגדל נופל או כשלא משתפים אותם. כדי לדעת מה לעשות ברגע כזה הם צריכים תרגול קצר וחוזר, כשהם רגועים: לעצור את הגוף, להירגע בנשימה, ורק אז לחשוב על פתרון.',
      'הפעילויות, הכרטיסים והדפים כאן הם תוכן מקורי של עוגה בוגה. הם לא לקוחים מספר מסוים ואינם קשורים לסופרים או להוצאות, ואפשר לשלב אותם אחרי קריאה של כל ספר על כעס. העמוד הוא כלי חינוכי כללי ולא תחליף לייעוץ מקצועי.',
    ]} faq={FAQ} related={[{ label: 'לגננת', href: '/gan' }, { label: 'פינת רגשות בגן', href: '/classroom/feelings-corner' }, { label: 'כרטיסיות רגשות להדפסה', href: '/printables/emotion-cards' }]} /></div>
  </div>
}
