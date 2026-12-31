import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import SEO from '../../components/ui/SEO'
import SupplierEditor from '../../components/suppliers/SupplierEditor'
import { Logo } from '../../components/suppliers/SupplierBits'
import { suppliersDb } from '../../utils/suppliersDb'
import { categoryLabel, SUPPLIER_CATEGORIES, SUPPLIER_AREAS } from '../../data/supplierOptions'
import { AdminSupplierClaim } from '../../components/suppliers/SupplierClaim'
import { pauseSupplierAnalytics, supplierDraftFragment } from '../../utils/supplierInviteDraft'
import { categoryPageBySlug } from '../../data/supplierCategoryPages'
import TrafficProof from '../../components/suppliers/TrafficProof'
import { AdminSocialQueue } from '../../components/suppliers/SupplierSocialQueue'
import { AdminSupplierContent } from '../../components/suppliers/SupplierPageContent'
import { useLaunchOffer } from '../../components/suppliers/SupplierPlans'
import useModalDialog from '../../hooks/useModalDialog'

const FILTERS = [['all', 'הכול'], ['pending', '⏳ ממתינים'], ['request', '⭐ ביקשו דף'], ['approved', '✅ מפורסמים'], ['hidden', '🙈 מוסתרים']]
const BADGE = { pending: 'bg-amber-100 text-amber-900', approved: 'bg-emerald-100 text-emerald-900', hidden: 'bg-slate-200 text-slate-700' }
const LABEL = { pending: '⏳ ממתין', approved: '✅ מפורסם', hidden: '🙈 מוסתר' }

const JOIN_URL = 'https://ugabuga.co.il/suppliers/me'
const INVITE_TEXT = `היי! 🎈
אני מעוגה בוגה, האתר של משחקים ופעילויות לימי הולדת, ופתחנו אזור ספקים להורים שמתכננים מסיבה.

🎁 כרטיס ספק:
✅ לוגו, תמונה וקצת עליך
✅ פנייה ישירה אליך בוואטסאפ, בלי עמלות ובלי תיווך
✅ רואים צפיות ולחיצות ליצירת קשר

⭐ ובקרוב בוגה פרימיום: עמוד ספק מקצועי עם גלריה, חבילות והמלצות, שאפשר לשלוח ללקוחות ולשים בביו באינסטגרם.

ההרשמה לוקחת 2 דקות, אפשר גם עם חשבון גוגל:
${JOIN_URL}`

const LAUNCH_INVITE=`היי! 🎈
אנחנו מזמינים ספקי ימי הולדת לעוגה בוגה. כרטיס בסיסי עם פנייה ישירה ונתוני לחיצות ב־10 ₪ לחודש; 50 הספקים החדשים הראשונים מקבלים 30 יום חינם מהאישור.
פרימיום: דף עסק אישי עם גלריה ועיצוב, 30 יום ניסיון חינם ואז 50 ₪ לחודש אם בוחרים להמשיך. אין חיוב אוטומטי.
ההרשמה קלה: ${JOIN_URL}`
function InviteBox({offer}) {
  const defaultText=offer?LAUNCH_INVITE:INVITE_TEXT
  const [text, setText] = useState(defaultText), [copied, setCopied] = useState(false)
  const copy = async () => { try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { /* ignore */ } }
  return <details className="mb-6 rounded-3xl border-2 border-emerald-200 bg-emerald-50 p-4">
    <summary className="cursor-pointer text-lg font-black">📨 הזמנה לספקים: טקסט ולינק להרשמה</summary>
    <textarea value={text} onChange={e => setText(e.target.value)} rows={11} className="mt-3 w-full rounded-2xl border-2 border-emerald-200 bg-white p-3 text-[16px] leading-relaxed focus:border-emerald-600 focus:outline-none" />
    <div className="mt-2 flex flex-wrap gap-2">
      <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener" className="rounded-xl bg-[#25D366] px-4 py-2 font-bold text-white">💬 שליחה בוואטסאפ</a>
      <button type="button" onClick={copy} className="rounded-xl border-2 border-slate-800 bg-white px-4 py-2 font-bold">{copied ? '✓ הועתק' : '📋 העתקת הטקסט'}</button>
      <button type="button" onClick={() => navigator.clipboard?.writeText(JOIN_URL)} className="rounded-xl border-2 border-slate-200 bg-white px-4 py-2 font-bold">🔗 העתקת הלינק בלבד</button>
      <button type="button" onClick={() => setText(defaultText)} className="px-2 text-sm text-slate-500 underline">איפוס הטקסט</button>
    </div>
  </details>
}

// Convenience-only: no DB operation, contact lookup, account or supplier creation.
function DraftInviteBox() {
  const [fields, setFields] = useState({ name: '', category: '', area: '' })
  const [copyState, setCopyState] = useState('')
  const set = (key, value) => { setFields(prev => ({ ...prev, [key]: value })); setCopyState('') }
  const fragment = supplierDraftFragment(fields)
  const link = fragment ? JOIN_URL + fragment : ''
  const message = link ? `היי! 🎈 הכנו לך טיוטת כרטיס ספק בעוגה בוגה עם שם העסק, תחום הפעילות והאזור. שום דבר לא פורסם. אפשר לפתוח, לבדוק, לערוך ולאשר אם רוצים להצטרף: ${link}` : ''
  const copy = async value => {
    if (!value) return
    try { await navigator.clipboard.writeText(value); setCopyState('✓ הועתק') }
    catch { setCopyState('לא הצלחנו להעתיק אוטומטית, אפשר לסמן ולהעתיק מהשדה.') }
  }
  return <details className="mb-6 rounded-3xl border-2 border-emerald-200 bg-white p-4">
    <summary className="cursor-pointer text-lg font-black">✨ הכנת הזמנת טיוטה לספק</summary>
    <p className="mt-3 text-sm">מכניסים פרטים עסקיים ציבוריים בלבד, ללא טלפון, מייל, תמונות או מידע פרטי. לא נוצר כרטיס ולא משוריין מקום. הקישור ניתן להעברה ולכן אינו חד־פעמי או מאובטח; שולחים רק באופן אישי לספק הרלוונטי.</p>
    <div className="mt-3 grid gap-3 sm:grid-cols-3">
      <label className="block font-bold">שם העסק<input type="text" value={fields.name} onChange={e => set('name', e.target.value)} maxLength={60} className="mt-1 w-full rounded-xl border-2 border-slate-200 bg-white p-2" /></label>
      <label className="block font-bold">תחום<select value={fields.category} onChange={e => set('category', e.target.value)} className="mt-1 w-full rounded-xl border-2 border-slate-200 bg-white p-2"><option value="">בחרו…</option>{SUPPLIER_CATEGORIES.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></label>
      <label className="block font-bold">אזור<select value={fields.area} onChange={e => set('area', e.target.value)} className="mt-1 w-full rounded-xl border-2 border-slate-200 bg-white p-2"><option value="">בחרו…</option>{SUPPLIER_AREAS.map(area => <option key={area} value={area}>{area}</option>)}</select></label>
    </div>
    {link ? <div className="mt-3 space-y-2">
      <label className="block text-sm font-bold">הקישור שנוצר<input aria-label="קישור טיוטה" readOnly dir="ltr" value={link} className="mt-1 w-full rounded-xl border-2 border-slate-200 p-2" /></label>
      <label className="block text-sm font-bold">הודעה אישית להעתקה<textarea readOnly value={message} rows={4} className="mt-1 w-full rounded-xl border-2 border-slate-200 p-2" /></label>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => copy(link)} className="rounded-xl bg-[var(--ink)] px-4 py-2 font-bold text-white">העתקת קישור טיוטה</button>
        <button type="button" onClick={() => copy(message)} className="rounded-xl border-2 border-slate-800 px-4 py-2 font-bold">העתקת ההודעה</button>
      </div>
    </div> : <p className="mt-2 text-sm text-slate-600">כדי ליצור קישור נדרש שם עסק תקין ותחום ואזור מתוך הרשימות.</p>}
    <p role="status" className="mt-2 text-sm">{copyState}</p>
  </details>
}

// What visitors searched in the suppliers area: free text, supplier type pages and areas.
// Searches that found nothing are the clearest sign of which suppliers to recruit next.
const typeName = slug => categoryPageBySlug(slug)?.name || slug
const when = at => new Date(at).toLocaleString('he-IL', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' })
// A compact row of "name · count" chips; the first 8, the rest behind "עוד".
function Chips({ title, items }) {
  const [all, setAll] = useState(false)
  const shown = all ? items : items.slice(0, 8)
  return <div><h3 className="mb-1 font-bold">{title}</h3>
    <div className="flex flex-wrap gap-1.5 text-sm">{shown.map(([name, n, zero]) => <span key={name} className="rounded-full bg-slate-100 px-2.5 py-0.5">{name} · <b>{n}</b>{zero ? <span className="text-rose-700"> ({zero} בלי תוצאות)</span> : ''}</span>)}
      {items.length > 8 && <button onClick={() => setAll(v => !v)} className="rounded-full border-2 border-slate-200 px-2.5 py-0.5 font-bold">{all ? 'פחות' : `עוד ${items.length - 8}`}</button>}</div>
  </div>
}
function SearchReport() {
  const [days, setDays] = useState(30)
  const [data, setData] = useState(null), [err, setErr] = useState(''), [showAll, setShowAll] = useState(false)
  useEffect(() => {
    setData(null); setErr('')
    const to = new Date(), from = new Date(to.getTime() - days * 86400000)
    suppliersDb.adminSearches(from.toISOString(), to.toISOString()).then(setData).catch(e => setErr(e.message))
  }, [days])
  const sorted = obj => Object.entries(obj || {}).sort((a, b) => b[1] - a[1])
  return <section className="mb-8 rounded-3xl border-2 border-slate-200 bg-white p-4" aria-labelledby="searches-h">
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <h2 id="searches-h" className="text-2xl font-black">🔎 מה חיפשו באזור הספקים</h2>
      <div className="flex gap-2">{[[1, 'היום'], [7, '7 ימים'], [30, '30 יום']].map(([d, l]) => <button key={d} onClick={() => setDays(d)} aria-pressed={days === d} className={`rounded-full border-2 px-3 py-1 text-sm font-bold ${days === d ? 'border-slate-800 bg-slate-100' : 'border-slate-200'}`}>{l}</button>)}</div>
    </div>
    {err ? <p className="rounded-2xl bg-amber-50 p-3">{err} (אם זה הפעם הראשונה — צריך להריץ את קובץ ה-SQL ‎202610100001 ב-Supabase.)</p>
      : !data ? <p>טוענים…</p>
      : !data.total ? <p className="text-slate-600">עוד אין חיפושים בטווח הזה.</p>
      : <div className="space-y-4">
        <p className="font-bold">{data.total} חיפושים וכניסות לקטגוריות · {data.searchers} מבקרים שונים</p>
        {data.top_queries.length > 0 && <Chips title="מילים שחיפשו" items={data.top_queries.map(x => [`“${x.query}”`, x.n, x.zero])} />}
        {sorted(data.by_type).length > 0 && <Chips title="סוגי ספקים" items={sorted(data.by_type).map(([k, n]) => [typeName(k), n])} />}
        {sorted(data.by_area).length > 0 && <Chips title="אזורים" items={sorted(data.by_area).map(([k, n]) => [k, n])} />}
        <div><h3 className="mb-1 font-bold">אחרונים</h3>
          <ul className="space-y-1 text-sm">{(showAll ? data.recent : data.recent.slice(0, 3)).map((r, i) => <li key={i} className="border-b border-slate-100 py-1">{when(r.at)} · {[r.query && `“${r.query}”`, r.type && typeName(r.type), r.area].filter(Boolean).join(' · ')}{r.results === 0 ? <b className="text-rose-700"> · לא נמצא ספק</b> : r.results != null ? ` · ${r.results} תוצאות` : ''}</li>)}</ul>
          {data.recent.length > 3 && <button onClick={() => setShowAll(v => !v)} className="mt-1 text-sm font-bold text-blue-700 underline">{showAll ? 'להציג פחות' : `להציג את כל ${data.recent.length}`}</button>}
        </div>
      </div>}
  </section>
}

function ManualAccess({supplier,onDone}) {
  const [plan,setPlan]=useState('basic'),[ref,setRef]=useState(''),[confirmed,setConfirmed]=useState(false),[busy,setBusy]=useState(false),[err,setErr]=useState('')
  const run=async e=>{e.preventDefault();if(!confirmed||busy)return;setBusy(true);setErr('');try{await suppliersDb.grantAccess(supplier.id,plan,ref.trim());setRef('');setConfirmed(false);onDone()}catch(x){setErr(x.message)}finally{setBusy(false)}}
  if(!supplier.basic_access||!(supplier.status==='approved'||(supplier.status==='pending'&&supplier.has_live_snapshot)))return null
  return <details className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3"><summary className="cursor-pointer font-bold">תיעוד תשלום ידני שהתקבל (לא סליקה)</summary><form className="mt-2 space-y-2" onSubmit={run}><select className="w-full rounded-xl border p-2" value={plan} onChange={e=>{setPlan(e.target.value);setConfirmed(false)}}><option value="basic">בסיסי – 10 ₪</option><option value="premium">פרימיום – 50 ₪</option></select><label className="block">מזהה אסמכתה, ללא מידע אישי<input className="w-full rounded-xl border p-2" value={ref} onChange={e=>{setRef(e.target.value);setConfirmed(false)}} required minLength={4} maxLength={80} pattern="[A-Za-z0-9_-]+" dir="ltr"/></label><label className="flex items-start gap-2"><input type="checkbox" className="mt-1" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/>בדקתי שהתקבל בפועל תשלום מתאים לספק ולמסלול שבחר. התיעוד מפעיל 30 יום ואינו מחייב את הספק.</label><button className="rounded-xl bg-[var(--ink)] px-4 py-2 font-bold text-white disabled:opacity-50" disabled={busy||!confirmed||ref.trim().length<4}>תיעוד והפעלת גישה</button>{err&&<p role="alert" className="text-rose-800">{err}</p>}</form></details>
}
export default function AdminSuppliers() {
  useLayoutEffect(() => pauseSupplierAnalytics(window), [])
  const offer=useLaunchOffer()
  const [list, setList] = useState(null), [err, setErr] = useState('')
  const [filter, setFilter] = useState('all')
  const [editing, setEditing] = useState(null) // supplier object, or {} for new
  const [confirmDel, setConfirmDel] = useState(null)
  const confirmDelRef = useModalDialog(() => setConfirmDel(null), !!confirmDel)
  const load = useCallback(() => suppliersDb.adminList().then(setList).catch(e => setErr(e.message)), [])
  useEffect(() => { load() }, [load])

  const counts = useMemo(() => ({ pending: (list || []).filter(s => s.status === 'pending').length, request: (list || []).filter(s => s.page_request).length }), [list])
  const shown = (list || []).filter(s => filter === 'all' || (filter === 'request' ? s.page_request : s.status === filter))
  const quick = async (s, patch) => { try { if(s.review_revision && patch.status) await suppliersDb.adminSetStatus(s.id,patch.status,s.review_revision); else await suppliersDb.adminSave({ ...s, ...patch }); await load() } catch (e) { setErr(e.message); await load() } }

  return <div className="mx-auto max-w-5xl px-4 py-8" dir="rtl">
    <SEO title="ניהול ספקים" path="/admin/suppliers" noindex />
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div><p className="font-bold text-violet-600">אזור בעלים · פרטי</p><h1 className="text-3xl font-black sm:text-4xl">ניהול ספקים</h1>
        <p className="mt-1 text-slate-600">{list ? `${list.length} ספקים` : '…'}{counts.pending ? ` · ${counts.pending} ממתינים לאישור` : ''}{counts.request ? ` · ${counts.request} ביקשו דף נחיתה` : ''}</p></div>
      <div className="flex gap-2"><a href="/admin/activity" className="rounded-xl border-2 border-slate-200 bg-white px-4 py-2 font-bold">📊 דוח פעילות</a>
        <button onClick={() => setEditing({})} className="rounded-xl bg-[var(--ink)] px-4 py-2 font-bold text-white">＋ ספק חדש</button></div>
    </div>
    <DraftInviteBox />
    {offer!==undefined && <InviteBox key={offer?.basic_version||'legacy'} offer={offer} />}
    <TrafficProof forSuppliers={false} />
    <SearchReport />
    <AdminSocialQueue />
    <AdminSupplierContent />
    {err && <p className="mb-4 rounded-2xl bg-rose-50 p-4 font-bold text-rose-800">{err}</p>}
    <div className="mb-4 flex flex-wrap gap-2">{FILTERS.map(([id, l]) => <button key={id} onClick={() => setFilter(id)} className={`rounded-full border-2 px-3 py-1.5 text-sm font-bold ${filter === id ? 'border-violet-600 bg-violet-600 text-white' : 'border-slate-200 bg-white'}`}>{l}</button>)}</div>

    {!list ? <p>טוענים…</p> : shown.length === 0 ? <p className="rounded-2xl bg-slate-50 p-6 text-center">אין ספקים כאן עדיין.</p>
      : <ul className="space-y-3">{shown.map(s => { const k = s.stats?.by_kind || {}; return <li key={s.id} className="rounded-3xl border-2 border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-3">
          <Logo s={s} size="h-14 w-14" className="border-slate-100" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2"><b className="text-lg">{s.name}</b>
              <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${BADGE[s.status]}`}>{LABEL[s.status]}</span>
              {s.plan === 'page' && <span className="rounded-full bg-violet-100 px-2 py-0.5 text-xs font-bold text-violet-900">⭐ דף נחיתה · תבנית {s.template}</span>}
              {s.basic_access && <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold">{s.basic_access.state==='legacy'?'הטבה קיימת':s.basic_access.is_public?'מוצג באתר':'ממתין לזכאות'}{s.basic_access.requested?' · ביקש בסיסי':''}</span>}
              {s.page_request && <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs font-bold text-orange-900">🔔 ביקש/ה דף נחיתה</span>}
            </div>
            <p className="truncate text-sm text-slate-600">{[categoryLabel(s.category), s.area, s.has_user ? 'נרשם/ה בעצמו/ה' : 'נוצר על ידך'].filter(Boolean).join(' · ')}</p>
            <p className="text-sm text-slate-600">30 יום: 👀 {k.view || 0} צפיות · 💬 {k.whatsapp || 0} וואטסאפ · 📞 {k.phone || 0} חיוגים · 🌐 {(k.social || 0) + (k.website || 0)} רשתות</p>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          {s.status !== 'approved' && <button onClick={() => quick(s, { status: 'approved' })} className="rounded-xl bg-emerald-600 px-3 py-2 font-bold text-white">✅ אישור כרטיס</button>}
          {(s.status === 'approved' || s.basic_access?.is_public) && <button onClick={() => quick(s, { status: 'hidden' })} className="rounded-xl border-2 border-slate-300 px-3 py-2 font-bold">🙈 הסתרה</button>}
          {s.plan !== 'page' && (!s.basic_access || s.basic_access.state==='legacy') ? <button onClick={() => quick(s, { plan: 'page' })} className="rounded-xl border-2 border-violet-300 px-3 py-2 font-bold text-violet-800">⭐ הרשאת דף נחיתה ידנית</button>
            : s.plan==='page' ? <button onClick={() => quick(s, { plan: 'card' })} className="rounded-xl border-2 border-slate-300 px-3 py-2 font-bold">חזרה לכרטיס</button> : null}
          <button onClick={() => setEditing(s)} className="rounded-xl border-2 border-slate-800 px-3 py-2 font-bold">✏️ עריכה</button>
          {(s.basic_access?.is_public ?? s.status==='approved') && <a href={`/suppliers/${s.slug}`} target="_blank" rel="noopener" className="rounded-xl border-2 border-slate-200 px-3 py-2 font-bold">👀 צפייה</a>}
          <button onClick={() => setConfirmDel(s)} className="rounded-xl px-3 py-2 text-rose-700 underline">מחיקה</button>
        </div>
        {s.basic_access && s.basic_access.state!=='legacy' && <button className="mt-3 text-sm font-bold text-blue-800 underline" onClick={async()=>{if(!window.confirm('האם ניתנה לספק הזה הבטחה לכרטיס בסיסי חינם לפני השקת התמחור?'))return;try{await suppliersDb.preserveBasic(s.id);await load()}catch(e){setErr(e.message)}}}>כיבוד הבטחה קודמת לכרטיס חינם</button>}
        <AdminSupplierClaim supplier={s} />
        <ManualAccess supplier={s} onDone={load}/>
      </li> })}</ul>}

    {editing && createPortal(<div className="fixed inset-0 z-50 overflow-y-auto bg-[var(--background)]" role="dialog" aria-modal="true" aria-label="עריכת ספק">
      <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white/95 px-4 py-3 backdrop-blur"><b>{editing.id ? `עריכה: ${editing.name}` : 'ספק חדש'}</b><button onClick={() => { setEditing(null); load() }} className="rounded-xl bg-[var(--ink)] px-4 py-2 font-bold text-white">סגירה</button></div>
      <div className="mx-auto max-w-6xl px-4 py-6">
        <SupplierEditor key={editing.id || 'new'} mode="owner" initial={editing.id ? editing : { status: 'approved', plan: 'card' }} saveLabel={editing.id ? 'שמירת שינויים' : 'יצירת ספק'}
          onSave={async p => { const saved = await suppliersDb.adminSave(editing.id ? { ...p, id: editing.id } : p); if (!editing.id) setEditing(saved); return saved }} />
      </div>
    </div>, document.body)}

    {confirmDel && createPortal(<div className="fixed inset-0 z-50 grid items-end bg-black/40 sm:items-center" onClick={() => setConfirmDel(null)}>
      <div ref={confirmDelRef} tabIndex={-1} onClick={e => e.stopPropagation()} className="mx-auto w-full max-w-md overscroll-contain rounded-t-3xl bg-white p-5 shadow-xl sm:rounded-3xl" role="alertdialog" aria-modal="true" aria-labelledby="del-q">
        <h2 id="del-q" className="text-xl font-bold">למחוק את {confirmDel.name}?</h2>
        <p className="mt-1 text-slate-600">הכרטיס והסטטיסטיקות שלו יימחקו. אי אפשר לשחזר. (אפשר גם רק להסתיר.)</p>
        <div className="mt-4 flex gap-2">
          <button onClick={async () => { try { await suppliersDb.adminDelete(confirmDel.id); setConfirmDel(null); load() } catch (e) { setErr(e.message); setConfirmDel(null) } }} className="min-h-[52px] flex-1 rounded-2xl bg-rose-600 text-lg font-bold text-white">כן, למחוק</button>
          <button onClick={() => setConfirmDel(null)} className="min-h-[52px] rounded-2xl border-2 border-slate-300 px-4 font-bold">ביטול</button>
        </div>
      </div>
    </div>, document.body)}
  </div>
}
