import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import SEO from '../components/ui/SEO'
import Breadcrumbs from '../components/ui/Breadcrumbs'
import { DONE_PATH } from '../components/ui/DoneRequests'
import { myRequests, requestStatus } from '../utils/pageRequests'

// /request/status?c=<code>: where a visitor's own request stands (owner, 23.12.2026). The code is random; the page never
// shows what was asked, by whom, or an email. Without a code it lists the requests sent from this device.
const TEXT = {
  new: ['📥', 'הבקשה הגיעה', 'היא מחכה בתור. בדרך כלל דף מוכן תוך כמה שעות, וחוברת ארוכה תוך יום או יומיים.'],
  planned: ['✏️', 'הבקשה ברשימת העבודה', 'נכין אותה בהמשך. אפשר לשמור את הקישור ולחזור לכאן.'],
  soon: ['🖨️', 'הדף מוכן ועולה לאתר', 'זה לוקח בערך שעה. רעננו את העמוד בעוד זמן קצר.'],
  live: ['🎁', 'הדף שלכם מוכן', ''],
  declined: ['💬', 'את הבקשה הזאת לא נוכל להכין', 'לפעמים זה בגלל זכויות יוצרים, או בקשה שמתאימה רק לאדם אחד. אפשר לנסח אותה אחרת ולשלוח שוב.'],
}
function Status({ code }) {
  const [r, setR] = useState(undefined)
  useEffect(() => { let on = true; requestStatus(code).then(x => { if (on) setR(x) }); return () => { on = false } }, [code])
  if (r === undefined) return <p className="rounded-3xl bg-white p-6 text-center">בודקים…</p>
  if (!r) return <p className="rounded-3xl border-2 border-slate-200 bg-white p-6 text-center">לא מצאנו בקשה עם הקישור הזה. בדקו שהעתקתם את כולו.</p>
  const [e, t, d] = TEXT[r.state] || TEXT.new
  return <section className="rounded-3xl border-2 border-violet-200 bg-white p-6 text-center">
    <p className="text-5xl" aria-hidden="true">{e}</p>
    <h2 className="mt-2 text-2xl font-black">{t}</h2>
    {r.at && <p className="mt-1 text-slate-600">נשלחה ב־{r.at.split('-').reverse().join('.')}</p>}
    {d && <p className="mx-auto mt-3 max-w-xl text-lg">{d}</p>}
    {r.state === 'live' && r.path && <Link to={r.path} className="mt-4 inline-flex min-h-[52px] items-center rounded-2xl bg-violet-700 px-6 text-lg font-black text-white">{r.title} ←</Link>}
  </section>
}
export default function RequestStatus() {
  const [q] = useSearchParams(), code = q.get('c') || '', [mine, setMine] = useState([])
  useEffect(() => { if (!window.__PRERENDER__) setMine(myRequests().map(x => x.c)) }, [])
  const codes = /^[a-f0-9]{20}$/.test(code) ? [code] : mine
  return <div className="mx-auto max-w-3xl px-4 py-8" dir="rtl">
    <SEO title="מעקב אחרי הבקשה שלי" description="איפה עומדת הבקשה ששלחתם לעוגה בוגה: בתור, בהכנה או מוכנה עם קישור לדף." path="/request/status" noindex />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'מבקשים דף', href: '/request' }, { label: 'מעקב' }]} />
    <h1 className="text-center text-4xl sm:text-5xl">הבקשה שלי</h1>
    <div className="mt-6 grid gap-4">{codes.length ? codes.map(c => <Status key={c} code={c} />) : <p className="rounded-3xl border-2 border-slate-200 bg-white p-6 text-center text-lg">במכשיר הזה אין בקשות ששמרנו. שלחתם ממכשיר אחר? פתחו את קישור המעקב שקיבלתם שם.</p>}</div>
    <p className="mt-6 flex flex-wrap justify-center gap-3"><Link to="/request" className="inline-flex min-h-[48px] items-center rounded-2xl border-2 border-violet-300 bg-white px-5 font-bold">בקשה חדשה</Link><Link to={DONE_PATH} className="inline-flex min-h-[48px] items-center rounded-2xl border-2 border-violet-300 bg-white px-5 font-bold">כל מה שהכנו לפי בקשות</Link></p>
  </div>
}
