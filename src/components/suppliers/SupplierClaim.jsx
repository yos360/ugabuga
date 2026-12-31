import { useEffect, useRef, useState } from 'react'
import { suppliersDb } from '../../utils/suppliersDb'
import { categoryLabel } from '../../data/supplierOptions'
import { CLAIM_CONSENT, claimFragment } from '../../utils/supplierClaim'

export function SupplierClaim({ token, user, SignIn, onDismiss, onClaim, onSignOut }) {
  const [result, setResult] = useState(null)
  const [accepted, setAccepted] = useState(false)
  const [busy, setBusy] = useState(false)
  const inFlight = useRef(false)
  const identity = user ? user.id + ':' + user.email : ''
  useEffect(() => {
    let active = true
    setResult(null); setAccepted(false)
    if (identity) suppliersDb.claimPreview(token).then(card => {
      if (active) setResult({ identity, token, card })
    }).catch(e => { if (active) setResult({ identity, token, error: e.message }) })
    return () => { active = false }
  }, [token, identity])
  const current = result?.identity === identity && result?.token === token ? result : null
  const card = current?.card
  const redeem = async () => {
    if (!accepted || !card || inFlight.current) return
    inFlight.current = true; setBusy(true)
    try {
      const id = await suppliersDb.claimRedeem(token, card.review_revision, CLAIM_CONSENT)
      await onClaim(id)
    } catch (e) {
      setAccepted(false)
      setResult({ identity, token, error: e.message })
    } finally { inFlight.current = false; setBusy(false) }
  }
  return <section className="mx-auto max-w-2xl space-y-5 rounded-3xl border-2 border-emerald-200 bg-white p-5 text-right" dir="rtl" data-private>
    <h1 className="text-3xl font-black">🎈 קבלת כרטיס העסק שלך</h1>
    <p>הוכנה עבורך טיוטה פרטית. הכרטיס לא יפורסם בעת קבלתו. כדי לוודא שהכרטיס מגיע לבעל העסק, התחברו באמצעות כתובת המייל שאליה נשלחה ההזמנה.</p>
    {user === undefined ? <p>טוענים…</p> : !user ? <>
      <SignIn />
      <p className="text-sm">אם ההתחברות נפתחה בלשונית חדשה או במכשיר אחר, חזרו לקישור ההזמנה המקורי אחרי ההתחברות.</p>
    </> : <>
      <p>מחובר/ת בתור <b dir="ltr">{user.email}</b> <button type="button" disabled={busy} className="underline" onClick={onSignOut}>החלפת חשבון</button></p>
      {!current ? <p>בודקים את ההזמנה…</p> : current.error ? <p role="alert" className="rounded-xl bg-amber-50 p-3">{current.error} אם ההזמנה אינה זמינה, פנו לעוגה בוגה לקבלת קישור חדש. אין לפתוח כרטיס כפול.</p> : <>
        <section className="space-y-2 rounded-2xl border p-4">
          <h2 className="text-2xl font-black">{card.name}</h2>
          <p>{categoryLabel(card.category)} · {card.area}</p>
          {card.tagline && <p>{card.tagline}</p>}
          {card.about && <p className="whitespace-pre-wrap">{card.about}</p>}
          <p className="text-sm">בכרטיס: {(card.gallery || []).length} תמונות · {(card.videos || []).length} סרטונים. תוכלו לבדוק, לעדכן או להסיר את כל הפרטים והתמונות אחרי קבלת הבעלות, כשהכרטיס עדיין מוסתר.</p>
          <dl className="break-all text-sm">{[['whatsapp','וואטסאפ'],['phone','טלפון'],['website','אתר'],['instagram','אינסטגרם'],['facebook','פייסבוק'],['tiktok','טיקטוק'],['youtube','יוטיוב']].filter(([k])=>card[k]).map(([k,label])=><div key={k}><dt className="inline font-bold">{label}: </dt><dd className="inline" dir="ltr">{card[k]}</dd></div>)}</dl>
        </section>
        <label className="flex items-start gap-2"><input type="checkbox" className="mt-1 size-5" disabled={busy} checked={accepted} onChange={e=>setAccepted(e.target.checked)}/>אני בעל/ת העסק או מוסמך/ת מטעמו ומבקש/ת לקבל בעלות על הכרטיס הקיים. בדקתי את הפרטים ואוכל לערוך אותם. הכרטיס יישאר מוסתר עד אישור נפרד, ללא חיוב אוטומטי.</label>
        <button type="button" disabled={!accepted || busy} onClick={redeem} className="min-h-12 rounded-2xl bg-[var(--ink)] px-5 py-3 font-bold text-white disabled:opacity-50">{busy ? 'מקבלים…' : 'אישור וקבלת הכרטיס'}</button>
      </>}
    </>}
    <button type="button" disabled={busy} onClick={onDismiss} className="block text-sm underline">ביטול וחזרה לאזור הספקים</button>
  </section>
}

export function AdminSupplierClaim({ supplier }) {
  const [status, setStatus] = useState(undefined)
  const [email, setEmail] = useState('')
  const [confirmed, setConfirmed] = useState(false)
  const [link, setLink] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [copied, setCopied] = useState(false)
  const [opened, setOpened] = useState(false)
  const flight = useRef(false)
  const refresh = () => suppliersDb.claimStatus(supplier.id).then(setStatus).catch(e=>setErr(e.message))
  const eligible = supplier.status === 'hidden' && !supplier.has_user && !supplier.has_live_snapshot && !supplier.basic_access?.is_public
  if (!eligible) return null
  const create = async e => {
    e.preventDefault()
    if (!confirmed || flight.current) return
    flight.current = true; setBusy(true); setErr(''); setLink(''); setCopied(false)
    try {
      const response = await suppliersDb.claimCreate(supplier.id,email.trim())
      const fragment = claimFragment(response?.token)
      if (!fragment) throw new Error('לא נוצר קישור תקין; יש לבטל או ליצור חדש.')
      setLink('https://ugabuga.co.il/suppliers/me' + fragment)
      setConfirmed(false); await refresh()
    } catch (e) { setErr(e.message) }
    finally { flight.current=false; setBusy(false) }
  }
  const revoke = async () => {
    if (!status?.id || flight.current || !window.confirm('לבטל את ההזמנה? הקישור הקודם יפסיק לעבוד.')) return
    flight.current=true; setBusy(true);setErr('')
    try { await suppliersDb.claimRevoke(supplier.id,status.id); setLink(''); await refresh() }
    catch(e){setErr(e.message)} finally {flight.current=false;setBusy(false)}
  }
  return <details data-private className="mt-3 rounded-xl border border-emerald-300 bg-emerald-50 p-3" onToggle={e=>{if(e.currentTarget.open&&!opened){setOpened(true);refresh()}}}>
    <summary className="cursor-pointer font-bold">🔐 הזמנת בעלים לכרטיס המוסתר</summary>
    <p className="mt-2 text-sm">רק בעל/ת העסק עם מייל מאומת תואם יוכלו לצפות בכרטיס ולקבל אותו. הקישור תקף ל־7 ימים, חד־פעמי, וניתן לביטול. אין פרסום אוטומטי. יצירת קישור חדש מבטלת את הקודם.</p>
    {status && <div className="mt-2 text-sm">הזמנה: {({open:'פעילה',expired:'פג תוקף',revoked:'בוטלה',claimed:'התקבלה'})[status.state]} · <span dir="ltr">{status.email}</span> · {new Date(status.expires_at).toLocaleString('he-IL')}
      {status.state==='open'&&<button type="button" disabled={busy} className="mr-2 underline text-rose-800" onClick={revoke}>ביטול הקישור</button>}</div>}
    <form onSubmit={create} className="mt-3 space-y-2">
      <label className="block font-bold">מייל עסק מאומת לקבלה<input type="email" required dir="ltr" maxLength={254} value={email} onChange={e=>{setEmail(e.target.value);setConfirmed(false)}} className="w-full rounded-xl border bg-white p-2"/></label>
      <label className="flex items-start gap-2"><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/>בדקתי שזה כרטיס העסק הנכון ושהכתובת שייכת לבעל העסק המיועד.</label>
      <button disabled={!confirmed || busy} className="rounded-xl bg-[var(--ink)] px-4 py-2 text-white font-bold disabled:opacity-50">יצירת קישור אישי</button>
    </form>
    {link && <div className="mt-3 space-y-2"><label className="block font-bold">קישור אישי – מופיע רק כעת<input readOnly dir="ltr" value={link} className="w-full rounded-xl border bg-white p-2"/></label><button type="button" onClick={async()=>{try{await navigator.clipboard.writeText(link);setCopied(true)}catch{setErr('אפשר לסמן ולהעתיק את הקישור ידנית.')}}} className="rounded-xl border bg-white px-4 py-2 font-bold">{copied?'✓ הועתק':'העתקת קישור'}</button></div>}
    {err&&<p role="alert" className="text-rose-800">{err}</p>}
  </details>
}
