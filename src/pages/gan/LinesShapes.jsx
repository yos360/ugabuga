import { useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import PrintPreview from '../../components/ui/PrintPreview'
import { PATH, STEPS, CARDS, TIPS, FAQ } from '../../data/linesShapes'

// /gan/lines-and-shapes: four circle-time plans for the kindergarten teacher, with a tracing page and
// a sorting page to print. The child's own practice is /math/kindergarten/shapes-kg.

const pts = p => p.map(x => x.join(',')).join(' ')

function Shape({ card }) {
  const line = { fill: 'none', stroke: '#1e293b', strokeWidth: 4, strokeLinejoin: 'round', strokeLinecap: 'round' }
  return <svg viewBox="0 0 100 100" aria-hidden="true">
    {card.r && <circle cx="50" cy="50" r={card.r} {...line} />}
    {card.rx && <ellipse cx="50" cy="50" rx={card.rx} ry={card.ry} {...line} />}
    {card.points && (card.open ? <polyline points={pts(card.points)} {...line} /> : <polygon points={pts(card.points)} {...line} />)}
  </svg>
}

function TraceSheet() {
  const dash = { fill: 'none', stroke: '#475569', strokeWidth: 2, strokeDasharray: '5 5', strokeLinecap: 'round' }
  return <article className="buga-a4" style={{ fontFamily: 'Heebo, Arial, sans-serif' }}>
    <h2>✏️ קו, עיגול, משולש וריבוע</h2>
    <p style={{ fontSize: 15, margin: '0 0 6px', textAlign: 'center' }}>שם: ______________ · עוברים קודם באצבע ואחר כך בעיפרון.</p>
    <div className="print-art"><svg viewBox="0 0 200 250" role="img" aria-label="קווים וצורות מקווקווים למעבר בעיפרון">
      <path d="M10 18H190" {...dash} />
      <path d="M10 45q15 -18 30 0t30 0t30 0t30 0t30 0t30 0" {...dash} />
      <path d="M10 85l18 -20l18 20l18 -20l18 20l18 -20l18 20l18 -20l18 20l18 -20l18 20" {...dash} />
      <circle cx="55" cy="133" r="30" {...dash} /><circle cx="145" cy="133" r="18" {...dash} />
      <polygon points="35,180 62,235 8,235" {...dash} /><polygon points="78,185 118,185 98,230" {...dash} />
      <rect x="135" y="182" width="52" height="52" {...dash} />
    </svg></div>
    <footer>ugabuga.co.il{PATH} · קו וצורות לגן</footer>
  </article>
}

function SortSheet() {
  // Mixed order, so the page itself does not give the groups away
  const mixed = [0, 3, 9, 6, 4, 1, 7, 10, 11, 8, 2, 5].map(i => CARDS[i])
  return <article className="buga-a4" style={{ fontFamily: 'Heebo, Arial, sans-serif' }}>
    <h2>✂️ גוזרים וממיינים צורות</h2>
    <p style={{ fontSize: 15, margin: '0 0 6px', textAlign: 'center' }}>ארבע ערימות: עיגולים, משולשים, ריבועים ו״משהו אחר״. מסבירים לחבר למה.</p>
    <div style={{ flex: 1, minHeight: 0, width: '100%', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gridTemplateRows: 'repeat(4, minmax(0, 1fr))', gap: 6 }}>
      {mixed.map(c => <div key={c.id} style={{ border: '2px dashed #777', borderRadius: 10, padding: 10, minHeight: 0, overflow: 'hidden' }}><Shape card={c} /></div>)}
    </div>
    <footer>ugabuga.co.il{PATH} · כרטיסי מיון צורות</footer>
  </article>
}

export default function LinesShapes() {
  const [print, setPrint] = useState(false)
  return <div className="mx-auto max-w-5xl px-4 py-6" dir="rtl">
    <SEO title="איך מלמדים צורות בגן חובה: קו, עיגול, משולש וריבוע"
      description="מערך לגננת ללימוד קו, עיגול, משולש וריבוע בגן חובה: פתיחה במפגש, עבודה בקבוצה קטנה, שאלה לבדיקה, דף מעבר בעיפרון וכרטיסי מיון להדפסה בחינם."
      path={PATH} structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'לגננת', href: '/gan' }, { label: 'קו וצורות' }]} />
    <h1 className="mb-2 text-center text-4xl sm:text-5xl">🔺 קו, עיגול, משולש וריבוע בגן</h1>
    <p className="mx-auto mb-4 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">ארבעה מפגשים קצרים לגן חובה. בכל אחד: משפט הסבר, פעילות לכל הקבוצה, עבודה בקבוצה קטנה ושאלה שמראה מי הבין.</p>
    <div className="mb-8 text-center"><button type="button" className="ln-btn go" onClick={() => setPrint(true)}>🖨️ דף מעבר בעיפרון וכרטיסי מיון</button></div>

    {STEPS.map((s, i) => <section key={s.id} className="mb-6 rounded-3xl p-5 text-slate-900" style={{ background: s.color }} aria-labelledby={`s-${s.id}`}>
      <h2 id={`s-${s.id}`} className="text-3xl font-black"><span aria-hidden="true">{s.emoji}</span> מפגש {i + 1}: {s.title}</h2>
      <p className="mt-2 text-lg leading-relaxed"><strong>אומרים לילדים:</strong> {s.say}</p>
      <h3 className="mt-3 text-xl font-black">במפגש</h3>
      <ul className="list-disc space-y-1 pr-5 text-lg leading-relaxed">{s.circle.map(t => <li key={t}>{t}</li>)}</ul>
      <h3 className="mt-3 text-xl font-black">בקבוצה קטנה</h3>
      <p className="text-lg leading-relaxed">{s.small}</p>
      <p className="mt-3 rounded-2xl bg-white p-3 text-lg"><strong>שואלים בסוף:</strong> {s.ask}</p>
    </section>)}

    <section className="mb-8 rounded-3xl border-2 border-[var(--border)] bg-white p-5" aria-labelledby="tips-h">
      <h2 id="tips-h" className="text-3xl font-black">🍎 מה עוזר לילדים להבין</h2>
      <ul className="mt-2 list-disc space-y-2 pr-5 text-lg leading-relaxed">{TIPS.map(t => <li key={t}>{t}</li>)}</ul>
    </section>

    {print && <PrintPreview title="קו וצורות לגן — שני דפים" onClose={() => setPrint(false)}><TraceSheet /><SortSheet /></PrintPreview>}

    <p className="mt-8 text-center text-lg">ממשיכים עם: <Link className="font-bold underline" to="/math/kindergarten/shapes-kg">תרגול צורות לילדים</Link> · <Link className="font-bold underline" to="/printables/classroom-decor/shapes">פוסטרים של צורות</Link> · <Link className="font-bold underline" to="/printables/cutting-practice">תרגול גזירה</Link></p>
    <div className="mt-10"><SeoBody paragraphs={[
      'ילדי גן לומדים צורות טוב יותר כשהם הולכים עליהן, בונים אותן וממיינים אותן, לפני שמבקשים מהם לצייר. לכן כל מפגש כאן מתחיל בתנועה, עובר לחומרים פשוטים ומסתיים בדף רק למי שמוכן לו.',
    ]} faq={FAQ} related={[{ label: 'לגננת', href: '/gan' }, { label: 'משחקי מעבר לגן', href: '/gan/transition-games' }, { label: 'חשבון לגן', href: '/math/kindergarten' }]} /></div>
  </div>
}
