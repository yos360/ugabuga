import { useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import PrintPreview from '../../components/ui/PrintPreview'
import { PATH, MOMENTS, GAMES, TIPS, FAQ } from '../../data/transitionGames'

// /gan/transition-games: 16 short games for the moments between kindergarten activities, a picker
// for the teacher's phone and pocket cards to print. Nothing is stored.

const cut = { border: '2px dashed #555', borderRadius: 12, padding: 8, textAlign: 'center', minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'center' }

function CardsSheet({ games, n }) {
  return <article className="buga-a4" style={{ fontFamily: 'Heebo, Arial, sans-serif', justifyContent: 'flex-start' }}>
    <h2>🃏 משחקי מעבר לכיס ({n} מתוך 2)</h2>
    <p style={{ fontSize: 14, margin: '0 0 6px', textAlign: 'center' }}>גוזרים לאורך הקו המקווקו, מחוררים פינה ומשחילים על טבעת.</p>
    <div style={{ flex: 1, minHeight: 0, width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gridAutoRows: '1fr', gap: 6 }}>{games.map(g => <div key={g.id} style={{ ...cut, background: MOMENTS.find(m => m.id === g.moment).color }}>
      <div style={{ fontSize: 20, fontWeight: 900 }}>{g.emoji} {g.title}</div>
      <div style={{ fontSize: 13.5, lineHeight: 1.35 }}>{g.how}</div>
      <div style={{ fontSize: 12.5, fontWeight: 700, marginTop: 3 }}>{MOMENTS.find(m => m.id === g.moment).title} · {g.time}</div>
    </div>)}</div>
    <footer>ugabuga.co.il{PATH} · כרטיסי משחקי מעבר</footer>
  </article>
}

export default function TransitionGames() {
  const [moment, setMoment] = useState('all')
  const [pick, setPick] = useState(null)
  const [print, setPrint] = useState(false)
  const pool = GAMES.filter(g => moment === 'all' || g.moment === moment)
  const draw = () => { const rest = pool.filter(g => g !== pick); setPick(rest[Math.floor(Math.random() * rest.length)]) }
  return <div className="mx-auto max-w-5xl px-4 py-6" dir="rtl">
    <SEO title="משחקי מעבר לגן: 16 משחקים קצרים בין פעילות לפעילות"
      description="16 משחקי מעבר לגן חובה ולטרום חובה, דקה עד שלוש דקות וכמעט בלי ציוד: בדרך לחצר, לפני שטיפת ידיים, בהתכנסות למפגש ובהמתנה. עם כרטיסי כיס להדפסה בחינם."
      path={PATH} structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'לגננת', href: '/gan' }, { label: 'משחקי מעבר' }]} />
    <h1 className="mb-2 text-center text-4xl sm:text-5xl">🚂 משחקי מעבר לגן</h1>
    <p className="mx-auto mb-6 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">16 משחקים של דקה עד שלוש דקות, כמעט בלי ציוד, לרגעים שבין פעילות לפעילות. בוחרים את הרגע ביום, או שולפים משחק במזל.</p>

    <section className="mb-8 rounded-3xl border-2 border-[var(--border)] bg-yellow-50 p-5 text-center" aria-labelledby="pick-h">
      <h2 id="pick-h" className="mb-3 text-3xl font-black">מה קורה עכשיו בגן?</h2>
      <div className="flex flex-wrap justify-center gap-2">{[{ id: 'all', emoji: '✨', title: 'כל המשחקים' }, ...MOMENTS].map(m => <button key={m.id} type="button" aria-pressed={moment === m.id} onClick={() => { setMoment(m.id); setPick(null) }}
        className={`min-h-[48px] rounded-2xl border-2 bg-white px-4 py-2 text-lg font-bold ${moment === m.id ? 'border-slate-800' : 'border-[var(--border)]'}`}><span aria-hidden="true">{m.emoji}</span> {m.title}</button>)}</div>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <button type="button" className="ln-btn go" onClick={draw}>🎲 שלפו לי משחק</button>
        <button type="button" className="ln-btn alt" onClick={() => setPrint(true)}>🖨️ 16 כרטיסים להדפסה</button>
      </div>
      <div aria-live="polite">{pick && <div className="mx-auto mt-4 max-w-xl rounded-3xl bg-white p-5"><p className="text-5xl" aria-hidden="true">{pick.emoji}</p><p className="text-2xl font-black">{pick.title}</p><p className="mt-1 text-lg">{pick.how}</p></div>}</div>
    </section>

    {MOMENTS.filter(m => moment === 'all' || m.id === moment).map(m => <section key={m.id} className="mb-8" aria-labelledby={`m-${m.id}`}>
      <h2 id={`m-${m.id}`} className="mb-3 text-3xl font-black"><span aria-hidden="true">{m.emoji}</span> {m.title}</h2>
      <div className="grid gap-4 md:grid-cols-2">{GAMES.filter(g => g.moment === m.id).map(g => <article key={g.id} className="rounded-3xl p-5 text-slate-900" style={{ background: m.color }}>
        <h3 className="text-2xl font-black"><span aria-hidden="true">{g.emoji}</span> {g.title}</h3>
        <p className="mt-1 text-lg leading-relaxed">{g.how}</p>
        <p className="mt-2 text-[15px] font-bold">⏱️ {g.time} · מתרגלים: {g.skill}</p>
      </article>)}</div>
    </section>)}

    <section className="mb-8 rounded-3xl border-2 border-[var(--border)] bg-white p-5" aria-labelledby="tips-h">
      <h2 id="tips-h" className="text-3xl font-black">🍎 איך עושים מעבר רגוע</h2>
      <ul className="mt-2 list-disc space-y-2 pr-5 text-lg leading-relaxed">{TIPS.map(t => <li key={t}>{t}</li>)}</ul>
    </section>

    {print && <PrintPreview title="משחקי מעבר לגן — 16 כרטיסים" onClose={() => setPrint(false)}><CardsSheet games={GAMES.slice(0, 8)} n={1} /><CardsSheet games={GAMES.slice(8)} n={2} /></PrintPreview>}

    <p className="mt-8 text-center text-lg">עוד לגן: <Link className="font-bold underline" to="/learn/literature/bialik">חיים נחמן ביאליק</Link> · <Link className="font-bold underline" to="/games/movement">משחקי תנועה</Link> · <Link className="font-bold underline" to="/printables/rhymes-syllables">חרוזים והברות</Link> · <Link className="font-bold underline" to="/gan/activities">פעילות לגן</Link></p>
    <div className="mt-10"><SeoBody paragraphs={[
      'חלק גדול מהיום בגן עובר בין לבין: מסיימים לשחק, מסדרים, שוטפים ידיים, מתיישבים ומחכים. משחק קצר וקבוע הופך את הרגעים האלה לחלק מהיום, ובדרך מתרגלים צלילים, הברות, ספירה והקשבה.',
    ]} faq={FAQ} related={[{ label: 'לגננת', href: '/gan' }, { label: 'פעילויות על כעס ותסכול', href: '/gan/stop-calm-think' }, { label: 'מערכי מפגש לחורף', href: '/gan/winter-circle-time' }]} /></div>
  </div>
}
