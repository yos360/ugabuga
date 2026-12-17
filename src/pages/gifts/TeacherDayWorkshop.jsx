import { useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import PrintPreview from '../../components/ui/PrintPreview'
import { WORKSHOPS, OPENERS, amount } from '../../data/staffWorkshops'

// /gifts/teacher-day-workshop: do-it-yourself workshop ideas for a school or kindergarten team on
// Teacher's Day, from a group request. No exact date and no prices here: both change.
const FAQ = [
  { q: 'איזו סדנה מתאימה ל־15 נשות צוות ליום המחנך?', a: 'סדנה שכולן עושות יחד ליד שולחנות, נגמרת בתוך שעה ויוצאים ממנה עם משהו ביד: עציץ סוקולנטים, זר פרחים, תיק בד מצויר או מחזיק מפתחות במקרמה. כותבים בדף את מספר המשתתפות ומקבלים רשימת קניות מוכנה.' },
  { q: 'צריך להזמין מנחה?', a: 'לא חייבים. בסדנאות שבדף מספיק שמישהי אחת תקרא את השלבים ותנסה פעם אחת בבית. מנחה מקצועית מתאימה כשיש תקציב ורוצים טכניקה מורכבת יותר, כמו קדרות או איפור.' },
  { q: 'כמה זמן צריך?', a: 'רוב הסדנאות כאן נמשכות 40 עד 60 דקות. מוסיפים רבע שעה לסידור השולחנות לפני ורבע שעה לניקיון אחרי. אם יש רק חצי שעה, בוחרים באבנים או בתיק הבד.' },
  { q: 'איך מתאימים את הסדנה לצוות מעורב?', a: 'בוחרים סדנת יצירה שאינה סביב אוכל. אם מגישים כיבוד, קונים מוצרים סגורים עם סימון כשרות שמתאים לכולן ושואלים מראש על אלרגיות, גם לפרחים ולריחות.' },
  { q: 'איך מדפיסים את הדף לסדנה?', a: 'כותבים כמה משתתפות, בוחרים סדנה ולוחצים על "הדפסה". בדף יש רשימת קניות לפי הכמות, השלבים ושאלות לפתיחת המפגש.' },
]

export default function TeacherDayWorkshop() {
  const [people, setPeople] = useState(15), [pick, setPick] = useState(WORKSHOPS[0].id), [print, setPrint] = useState(false)
  const n = Math.max(1, Math.min(100, Math.floor(Number(people)) || 1))
  const w = WORKSHOPS.find(x => x.id === pick)
  const choose = id => { setPick(id); document.getElementById('plan')?.scrollIntoView({ behavior: 'smooth' }) }
  return <div className="mx-auto max-w-4xl px-4 py-8 buga-fade-in" dir="rtl">
    <SEO title="סדנה ליום המחנך לצוות: 8 רעיונות שעושים לבד" description="רעיון לסדנה לצוות ליום המחנך וליום המורה: 8 סדנאות יצירה בלי מנחה, רשימת קניות לפי מספר המשתתפות ודף שלבים להדפסה. בחינם." path="/gifts/teacher-day-workshop" structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'מתנה ליום המחנך', href: '/gifts/teacher-day' }, { label: 'סדנה לצוות' }]} />
    <header className="mb-6 text-center">
      <h1 className="text-4xl sm:text-5xl">🌷 סדנה לצוות ליום המחנך</h1>
      <p className="mx-auto mt-3 max-w-2xl text-lg text-[var(--muted-foreground)]">שמונה סדנאות שאפשר להעביר לבד, בלי מנחה. כותבים כמה משתתפות, בוחרים, ומקבלים רשימת קניות ושלבים להדפסה.</p>
    </header>

    <section>
      <h2 className="mb-3 text-2xl font-black">🎨 בוחרים סדנה</h2>
      <div className="grid gap-3 sm:grid-cols-2">{WORKSHOPS.map(x => <button key={x.id} type="button" aria-pressed={pick === x.id} onClick={() => choose(x.id)} className={'rounded-2xl border-2 p-4 text-right sketch-shadow ' + (pick === x.id ? 'border-blue-700 bg-sky-50' : 'border-[var(--border)] bg-white')}>
        <span className="block text-xl font-bold">{x.emoji} {x.title}</span>
        <span className="mt-1 block text-lg">{x.why}</span>
        <span className="mt-2 block font-bold text-slate-600">⏱️ {x.minutes} דקות · {x.level}</span>
      </button>)}</div>
    </section>

    <section id="plan" className="mt-8 scroll-mt-24 rounded-3xl border-2 border-[var(--border)] bg-amber-50 p-4 sketch-shadow">
      <label className="block max-w-xs font-bold">כמה משתתפות?<input type="number" inputMode="numeric" min="1" max="100" className="mt-1 w-full min-h-[44px] rounded-xl border-2 border-slate-300 bg-white px-3 text-lg" value={people} onChange={e => setPeople(e.target.value)} /></label>
      <div className="mt-4 rounded-2xl bg-white p-4"><Plan w={w} n={n} /></div>
      <div className="mt-4 text-center"><button type="button" onClick={() => setPrint(true)} className="min-h-[48px] rounded-xl bg-blue-700 px-6 text-lg font-bold text-white">🖨️ הדפסה של דף הסדנה</button></div>
    </section>

    <section className="mt-8 rounded-3xl border-2 border-[var(--border)] bg-sky-50 p-4 sketch-shadow">
      <h2 className="mb-3 text-2xl font-black">💡 מה הופך סדנה למפגש נעים</h2>
      <ul className="list-disc space-y-2 pr-6 text-lg">
        <li>מחלקים לשולחנות של ארבע או חמש, ושמים את כל החומרים במרכז כל שולחן.</li>
        <li>מכינים דוגמה אחת גמורה מראש. קל יותר להתחיל כשרואים לאן מגיעים.</li>
        <li>קונים ערכה אחת או שתיים יותר, למי שמצטרפת ברגע האחרון.</li>
        <li>מזמינים את כל הצוות: מחנכות, סייעות, מזכירות, אב הבית וצוות הניקיון.</li>
        <li>משאירים עשר דקות בסוף לצילום משותף עם מה שיצא.</li>
      </ul>
    </section>

    {print && <PrintPreview title={`סדנה לצוות: ${w.title}`} onClose={() => setPrint(false)}><article className="buga-flow" dir="rtl" style={{ padding: '10mm', fontFamily: 'Heebo, Arial, sans-serif', color: '#1a202c' }}>
      <Plan w={w} n={n} />
    </article></PrintPreview>}

    <p className="mt-8 text-center text-lg">עוד ליום המחנך: <Link className="font-bold underline" to="/gifts/teacher-day">מתנות לצוות עד 30 ₪ וכרטיס תודה</Link> · <Link className="font-bold underline" to="/greetings/teacher-f">ברכות למורה</Link> · <Link className="font-bold underline" to="/vaad/budget">תקציב ועד הורים</Link></p>
    <div className="mt-10"><SeoBody paragraphs={['סדנה ליום המחנך היא דרך להגיד תודה לצוות בזמן משותף ולא רק בחפץ. הסדנאות כאן פשוטות בכוונה: אין צורך בניסיון, בתנור או בציוד מיוחד, וכל אחת יוצאת עם משהו שהכינה בעצמה.', 'איך מתחילים? כותבים כמה אנשי צוות יהיו, בוחרים סדנה ובודקים מחירים לרשימת הקניות. כדאי לקנות כמה ימים קודם, ופרחים רק יום לפני.']} faq={FAQ} related={[{ label: 'מתנה ליום המחנך', href: '/gifts/teacher-day' }, { label: 'ועד הורים: כל הכלים', href: '/vaad' }]} /></div>
  </div>
}

function Plan({ w, n }) {
  return <div style={{ fontSize: 18, lineHeight: 1.5 }}>
    <h2 style={{ fontSize: 28, fontWeight: 800, margin: 0 }}>{w.emoji} {w.title}</h2>
    <p style={{ margin: '4px 0 0', fontWeight: 700 }}>{n === 1 ? 'משתתפת אחת' : `${n} משתתפות`} · {w.minutes} דקות</p>
    <h3 style={{ fontSize: 21, fontWeight: 800, margin: '14px 0 4px' }}>🛒 רשימת קניות</h3>
    <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>{w.items.map(i => <li key={i.name} style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '2px 0' }}>
      <span aria-hidden="true" style={{ width: 16, height: 16, border: '2px solid #4a5568', borderRadius: 3, flexShrink: 0 }} />
      <span>{i.name}: <b>{amount(i, n)}</b>{i.unit ? ` ${i.unit}` : ''}</span>
    </li>)}</ul>
    <h3 style={{ fontSize: 21, fontWeight: 800, margin: '14px 0 4px' }}>👐 שלבים</h3>
    <ol style={{ listStyle: 'decimal', paddingInlineStart: 26, margin: 0 }}>{w.steps.map(s => <li key={s} style={{ padding: '2px 0' }}>{s}</li>)}</ol>
    <p style={{ margin: '12px 0 0', background: '#fffbeb', borderRadius: 10, padding: 10 }}>⭐ {w.tip}</p>
    <h3 style={{ fontSize: 21, fontWeight: 800, margin: '14px 0 4px' }}>💬 שאלות לפתיחה</h3>
    <ul style={{ listStyle: 'disc', paddingInlineStart: 26, margin: 0 }}>{OPENERS.map(o => <li key={o}>{o}</li>)}</ul>
  </div>
}
