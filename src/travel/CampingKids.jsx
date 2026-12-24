import '../learn/learn.css'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../components/ui/SEO'
import SeoBody, { faqSchema } from '../components/ui/SeoBody'
import Breadcrumbs from '../components/ui/Breadcrumbs'
import PrintPreview from '../components/ui/PrintPreview'
import { PATH, PACK, CHECKS, EVENING, GAMES, SAFETY, FAQ } from '../data/campingKids'

// /travel/camping-with-kids: planning a first camping night: where, what to pack (A4 checklist),
// the evening step by step, games and safety. Nothing is stored.

function PackSheet() {
  return <article className="buga-a4" style={{ fontFamily: 'Heebo, Arial, sans-serif', justifyContent: 'flex-start' }}>
    <h2>⛺ רשימת ציוד לקמפינג עם ילדים</h2>
    <div style={{ flex: 1, minHeight: 0, width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gridAutoRows: '1fr', gap: 8 }}>
      {PACK.map(g => <div key={g.title} style={{ border: '2px solid #333', borderRadius: 14, padding: '8px 12px', textAlign: 'right' }}>
        <div style={{ fontSize: 20, fontWeight: 900 }}>{g.emoji} {g.title}</div>
        {g.items.map(t => <div key={t} style={{ fontSize: 15, lineHeight: 1.3, marginTop: 7 }}>☐ {t}</div>)}
      </div>)}
      <div style={{ border: '2px dashed #333', borderRadius: 14, padding: '8px 12px', textAlign: 'right' }}>
        <div style={{ fontSize: 20, fontWeight: 900 }}>✏️ שלנו</div>
        {[1, 2, 3, 4, 5].map(n => <div key={n} style={{ marginTop: 10 }}>☐ ____________________</div>)}
      </div>
    </div>
    <footer>ugabuga.co.il{PATH} · רשימת ציוד</footer>
  </article>
}

const H = 'mb-3 text-3xl font-black'
export function CampingKids() {
  const [print, setPrint] = useState(false)
  return <div className="mx-auto max-w-5xl px-4 py-6" dir="rtl">
    <SEO title="קמפינג עם ילדים בפעם הראשונה: מה לקחת ואיך מתכוננים"
      description="קמפינג ראשון עם ילדים: איך בוחרים מקום, מה בודקים לפני שמזמינים, רשימת ציוד להדפסה, סדר הערב שלב אחרי שלב, משחקים באוהל וכללי בטיחות. בחינם."
      path={PATH} structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'בדרכים', href: '/travel' }, { label: 'קמפינג עם ילדים' }]} />
    <h1 className="mb-2 text-center text-4xl sm:text-5xl">⛺ קמפינג ראשון עם ילדים</h1>
    <p className="mx-auto mb-4 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">לילה אחד, מקום מסודר וקרוב לבית, ובגדים חמים ללילה. זה כל מה שצריך להתחלה טובה. כאן יש רשימת ציוד, סדר ערב ומשחקים לאוהל.</p>
    <p className="mb-8 text-center"><button type="button" className="ln-btn go" onClick={() => setPrint(true)}>🖨️ רשימת ציוד להדפסה</button></p>

    <section className="mb-8" aria-labelledby="where-h">
      <h2 id="where-h" className={H}>איפה ומה מארגנים מראש</h2>
      <div className="grid gap-4 md:grid-cols-2">{CHECKS.map(([e, t, d]) => <article key={t} className="rounded-3xl border-2 border-[var(--border)] bg-white p-5">
        <h3 className="text-2xl font-black"><span aria-hidden="true">{e}</span> {t}</h3><p className="mt-1 text-lg leading-relaxed">{d}</p></article>)}</div>
    </section>

    <section className="mb-8" aria-labelledby="pack-h">
      <h2 id="pack-h" className={H}>מה לקחת לקמפינג עם ילדים</h2>
      <div className="grid gap-4 md:grid-cols-2">{PACK.map(g => <article key={g.title} className="rounded-3xl bg-green-50 p-5 text-slate-900">
        <h3 className="text-2xl font-black"><span aria-hidden="true">{g.emoji}</span> {g.title}</h3>
        <ul className="mt-2 list-disc space-y-1 pr-5 text-lg">{g.items.map(t => <li key={t}>{t}</li>)}</ul></article>)}</div>
    </section>

    <section className="mb-8 rounded-3xl border-2 border-[var(--border)] bg-white p-5" aria-labelledby="eve-h">
      <h2 id="eve-h" className={H}>🌙 הערב, שלב אחרי שלב</h2>
      <ol className="space-y-2 text-lg leading-relaxed">{EVENING.map(([t, d]) => <li key={t}><b>{t}:</b> {d}</li>)}</ol>
    </section>

    <section className="mb-8" aria-labelledby="games-h">
      <h2 id="games-h" className={H}>משחקים לאוהל ולשטח</h2>
      <div className="grid gap-4 sm:grid-cols-2">{GAMES.map(([e, t, d]) => <article key={t} className="rounded-3xl bg-yellow-50 p-5 text-slate-900">
        <h3 className="text-2xl font-black"><span aria-hidden="true">{e}</span> {t}</h3><p className="mt-1 text-lg">{d}</p></article>)}</div>
    </section>

    <section className="mb-8 rounded-3xl border-2 border-red-300 bg-red-50 p-5 text-slate-900" aria-labelledby="safe-h">
      <h2 id="safe-h" className={H}>⚠️ בטיחות</h2>
      <ul className="list-disc space-y-2 pr-5 text-lg leading-relaxed">{SAFETY.map(t => <li key={t}>{t}</li>)}</ul>
    </section>

    {print && <PrintPreview title="רשימת ציוד לקמפינג עם ילדים" onClose={() => setPrint(false)}><PackSheet /></PrintPreview>}

    <p className="mt-8 text-center text-lg">עוד לדרך: <Link className="font-bold underline" to="/travel/bingo">בינגו דרכים</Link> · <Link className="font-bold underline" to="/travel/talk-games">משחקי דיבור</Link> · <Link className="font-bold underline" to="/travel/guides/long-car-ride">משחקים לנסיעה ארוכה</Link></p>
    <div className="mt-10"><SeoBody paragraphs={[
      'בלילה הראשון באוהל המטרה היא שיהיה נעים ושירצו לצאת שוב. לכן מתחילים בלילה אחד, במקום מסודר, עם אוכל שהילדים מכירים ועם הרבה זמן עד החושך.',
      'שעות הפתיחה, המחירים וכללי האש משתנים ממקום למקום ומעונה לעונה, ולכן אין כאן רשימת אתרים. בודקים באתר הרשמי של המקום לפני שיוצאים.',
    ]} faq={FAQ} related={[{ label: 'כל הפעילויות לדרך', href: '/travel' }, { label: 'מה לוקחים לנסיעה', href: '/travel/packing-list' }]} /></div>
  </div>
}
