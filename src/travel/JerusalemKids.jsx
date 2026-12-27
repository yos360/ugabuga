import '../learn/learn.css'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../components/ui/SEO'
import SeoBody, { faqSchema } from '../components/ui/SeoBody'
import Breadcrumbs from '../components/ui/Breadcrumbs'
import PrintPreview from '../components/ui/PrintPreview'
import { PATH, CHECKED, PLACES, DAY_ONE, DAY_TWO, TIPS, MISSIONS, FAQ } from '../data/jerusalemKids'

// /travel/jerusalem-with-kids: a two-day route, places by weather and a printable "find it" sheet (A4).

function MissionSheet() {
  return <article className="buga-a4" style={{ fontFamily: 'Heebo, Arial, sans-serif', justifyContent: 'flex-start' }}>
    <h2>🔎 בלשים בירושלים</h2>
    <p style={{ fontSize: 17 }}>מצאתם? סמנו ✓ בריבוע. השם שלי: ______________</p>
    <div style={{ flex: 1, minHeight: 0, width: '100%', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gridAutoRows: '1fr', gap: 8 }}>
      {MISSIONS.map(([e, t]) => <div key={t} style={{ border: '2px solid #333', borderRadius: 14, padding: 8, textAlign: 'center' }}>
        <div style={{ textAlign: 'right', fontSize: 24, lineHeight: 1 }}>☐</div>
        <div style={{ fontSize: 52, lineHeight: 1.1 }}>{e}</div>
        <div style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.25, marginTop: 6 }}>{t}</div>
      </div>)}
    </div>
    <footer>ugabuga.co.il{PATH} · דף משימות לטיול</footer>
  </article>
}

const H = 'mb-3 text-3xl font-black'
const Places = ({ rain }) => <div className="grid gap-4 md:grid-cols-2">{PLACES.filter(p => p.rain === rain).map(p => <article key={p.name} className="rounded-3xl border-2 border-[var(--border)] bg-white p-5 text-slate-900">
  <h3 className="text-2xl font-black"><span aria-hidden="true">{p.emoji}</span> {p.name}</h3>
  <p className="mt-1 text-lg leading-relaxed">{p.text}</p>
  <p className="mt-2 text-lg"><b>לפני שיוצאים:</b> {p.check}</p>
  {p.url && <a className="mt-2 inline-block font-bold underline" href={p.url} target="_blank" rel="noopener noreferrer">לאתר הרשמי של {p.name}</a>}
</article>)}</div>
const Steps = ({ items }) => <ol className="space-y-2 text-lg leading-relaxed">{items.map(([t, d]) => <li key={t}><b>{t}:</b> {d}</li>)}</ol>

export function JerusalemKids() {
  const [print, setPrint] = useState(false)
  return <div className="mx-auto max-w-5xl px-4 py-6" dir="rtl">
    <SEO title="ירושלים עם ילדים: מסלול ליום או יומיים, גם בגשם"
      description="טיול בירושלים עם ילדים: מסלול ליומיים, מקומות מקורים ליום גשום, מה מזמינים מראש, טיפים לעיר העתיקה ודף משימות לילדים להדפסה. בחינם."
      path={PATH} structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'בדרכים', href: '/travel' }, { label: 'ירושלים עם ילדים' }]} />
    <h1 className="mb-2 text-center text-4xl sm:text-5xl">🏰 ירושלים עם ילדים</h1>
    <p className="mx-auto mb-4 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">יום אחד לעיר העתיקה ולשוק, ויום שני לפי מזג האוויר. בחורף מתכננים מראש מקום מקורה אחד, ומזמינים אליו כרטיסים.</p>
    <p className="mb-8 text-center"><button type="button" className="ln-btn go" onClick={() => setPrint(true)}>🖨️ דף משימות לילדים להדפסה</button></p>

    <section className="mb-8 grid gap-4 md:grid-cols-2" aria-label="מסלול ליומיים">
      <article className="rounded-3xl bg-yellow-50 p-5 text-slate-900"><h2 className={H}>היום הראשון</h2><Steps items={DAY_ONE} /></article>
      <article className="rounded-3xl bg-green-50 p-5 text-slate-900"><h2 className={H}>היום השני</h2><Steps items={DAY_TWO} /></article>
    </section>

    <section className="mb-8" aria-labelledby="rain-h">
      <h2 id="rain-h" className={H}>☔ מקומות ליום גשום</h2><Places rain={true} />
    </section>
    <section className="mb-8" aria-labelledby="sun-h">
      <h2 id="sun-h" className={H}>☀️ מקומות ליום יפה</h2><Places rain={false} />
    </section>
    <p className="mb-8 rounded-3xl bg-sky-50 p-5 text-lg text-slate-900">כללי הכניסה למוזיאון המדע, לאקווריום, למוזיאון המוזיקה ולמנהרות הכותל נבדקו באתרים הרשמיים ב־{CHECKED}. שעות ומחירים משתנים, ולכן בודקים שוב באתר של המקום לפני שיוצאים.</p>

    <section className="mb-8 rounded-3xl border-2 border-[var(--border)] bg-white p-5 text-slate-900" aria-labelledby="tips-h">
      <h2 id="tips-h" className={H}>טיפים שחוסכים עצבים</h2>
      <ul className="list-disc space-y-2 pr-5 text-lg leading-relaxed">{TIPS.map(t => <li key={t}>{t}</li>)}</ul>
    </section>

    <section className="mb-8" aria-labelledby="find-h">
      <h2 id="find-h" className={H}>🔎 בלשים בירושלים: מה מוצאים בדרך</h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">{MISSIONS.map(([e, t]) => <li key={t} className="rounded-2xl bg-orange-50 p-3 text-center text-lg text-slate-900"><span className="block text-4xl" aria-hidden="true">{e}</span>{t}</li>)}</ul>
    </section>

    {print && <PrintPreview title="בלשים בירושלים: דף משימות לטיול" onClose={() => setPrint(false)}><MissionSheet /></PrintPreview>}

    <p className="mt-8 text-center text-lg">לפני הטיול: <Link className="font-bold underline" to="/learn/history/ancient-jerusalem-for-kids">ירושלים העתיקה לילדים</Link> · <Link className="font-bold underline" to="/weather">מה התחזית?</Link> · <Link className="font-bold underline" to="/travel/bingo">בינגו לדרך</Link></p>
    <div className="mt-10"><SeoBody paragraphs={[
      'טיול בירושלים עם ילדים מצליח כשיש בו מעט תחנות והרבה זמן ביניהן. בוחרים אזור אחד לכל חצי יום, אוכלים מוקדם, ומשאירים מקום לעצירות שלא תכננתם.',
      'דף המשימות מתאים גם לילדים שעוד לא קוראים, כי ליד כל משימה יש ציור. אפשר לשחק יחד כמשפחה, בלי מנצחים.',
    ]} faq={FAQ} related={[{ label: 'כל הפעילויות לדרך', href: '/travel' }, { label: 'קמפינג ראשון עם ילדים', href: '/travel/camping-with-kids' }]} /></div>
  </div>
}
