import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SupplierEditor from '../../components/suppliers/SupplierEditor'
import { PlansCompare, SupplierFAQ, PremiumPrice, PREMIUM, PREMIUM_PITCH, premiumWa, useLaunchOffer, BasicPrice } from '../../components/suppliers/SupplierPlans'
import { suppliersDb, supplierAuth, currentSupplierUser, signInWithGoogle, googleEnabled, signInWithEmail, signOutSupplier, waLink, OWNER_WHATSAPP } from '../../utils/suppliersDb'
import TrafficProof from '../../components/suppliers/TrafficProof'
import FoundingOffer from '../../components/suppliers/FoundingOffer'
import { categoryLabel } from '../../data/supplierOptions'
import { captureSupplierDraft, clearSupplierDraft, draftStorage, stageSupplierDraft, supplierDraftFragment, pauseSupplierAnalytics } from '../../utils/supplierInviteDraft'
import { SupplierClaim } from '../../components/suppliers/SupplierClaim'
import { captureClaim, clearClaim } from '../../utils/supplierClaim'
import { SupplierSocialQueue } from '../../components/suppliers/SupplierSocialQueue'
import { SupplierContentEditor } from '../../components/suppliers/SupplierPageContent'
import PremiumSupplierStats, { TrialSummary } from '../../components/suppliers/PremiumSupplierStats'

const STATUS = {
  pending: ['🎈 ברוכים הבאים למשפחת עוגה בוגה!', 'הכרטיס נשמר ויעלה לאתר אחרי שנבדוק שהפרטים והתמונות מתאימים, בדרך כלל תוך יום. בינתיים אפשר להמשיך לשפר אותו.', 'bg-amber-50 border-amber-300'],
  approved: ['✅ הכרטיס שלך באוויר', 'מופיע באינדקס הספקים של עוגה בוגה.', 'bg-emerald-50 border-emerald-300'],
  hidden: ['🙈 הכרטיס מוסתר', 'הכרטיס לא מוצג כרגע. לשאלות — דברו איתנו בוואטסאפ.', 'bg-slate-50 border-slate-300'],
}

// First sign-in with Google: start the card from the account's name and photo.
function googleFill(user) {
  const m = user?.user_metadata || {}
  const name = (m.full_name || m.name || '').trim()
  const photo = (m.avatar_url || m.picture || '').replace(/=s\d+-c$/, '=s400-c')
  if (!name && !photo) return null
  return { name, logo_url: /^https:\/\//.test(photo) ? photo : '' }
}

function SignIn() {
  const [email, setEmail] = useState(''), [sent, setSent] = useState(false), [err, setErr] = useState('')
  const [google, setGoogle] = useState(false)
  const [sending, setSending] = useState(false)
  const pendingMail = useRef(false)
  useEffect(() => { googleEnabled().then(setGoogle) }, [])
  const googleSignIn = async () => { setErr(''); const { error } = await signInWithGoogle(); if (error) setErr('ההתחברות עם גוגל עוד לא זמינה. נסו עם קישור למייל.') }
  const mail = async e => {
    e.preventDefault(); if (pendingMail.current) return
    pendingMail.current = true; setSending(true); setErr('')
    try {
      const { error } = await signInWithEmail(email.trim())
      if (error) setErr(/rate|limit/i.test(error.message) ? 'נשלחו כבר קישורים לאחרונה. נסו שוב בעוד כמה דקות.' : 'לא הצלחנו לשלוח קישור. בדקו את כתובת המייל.')
      else setSent(true)
    } catch { setErr('לא הצלחנו לשלוח קישור. נסו שוב בעוד רגע.') }
    finally { pendingMail.current = false; setSending(false) }
  }
  return <div className="mx-auto max-w-md space-y-4">
    {google && <><button onClick={googleSignIn} className="flex min-h-[56px] w-full items-center justify-center gap-3 rounded-2xl border-2 border-slate-800 bg-white text-lg font-bold">
      <svg viewBox="0 0 48 48" className="h-6 w-6" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
      המשך עם Google
    </button>
    <div className="flex items-center gap-3 text-sm text-slate-500"><span className="h-px flex-1 bg-slate-200" />או<span className="h-px flex-1 bg-slate-200" /></div></>}
    {!google && <p className="text-center font-bold">מכניסים מייל ומקבלים קישור כניסה — בלי סיסמה:</p>}
    {sent ? <p className="rounded-2xl bg-emerald-50 p-4 text-center font-bold">📬 שלחנו קישור ל-{email}. לחצו עליו כדי להיכנס.</p>
      : <form onSubmit={mail} className="flex gap-2">
        <input type="email" required disabled={sending} value={email} onChange={e => setEmail(e.target.value)} placeholder="המייל שלך" dir="ltr" className="min-w-0 flex-1 rounded-xl border-2 border-slate-200 px-3 py-3 text-lg focus:border-slate-800 focus:outline-none" />
        <button disabled={sending} className="shrink-0 rounded-xl bg-[var(--ink)] px-4 font-bold text-white disabled:opacity-60">{sending ? 'שולחים…' : 'שליחת קישור'}</button>
      </form>}
    {err && <p className="text-center text-sm font-bold text-rose-700">{err}</p>}
  </div>
}

function DraftNotice({ draft, onClear, signedIn }) {
  return <section className="mx-auto my-5 max-w-2xl rounded-3xl border-2 border-emerald-300 bg-emerald-50 p-5" dir="rtl">
    <h2 className="text-2xl font-black">🎈 הכנו לך טיוטת כרטיס</h2>
    <p className="mt-2 text-xl font-bold">{draft.name}</p>
    <p className="mt-1 text-slate-700">{categoryLabel(draft.category)} · {draft.area}</p>
    <p className="mt-3">זו הזמנה למילוי פרטים, לא כרטיס רשום ולא מקום משוריין. עדיין לא נוצר כרטיס ולא פורסם דבר.</p>
    <p className="mt-1">{signedIn ? 'אפשר לתקן את הפרטים בטופס למטה, להוסיף פרטי קשר ותמונות בעצמכם, ולאשר לפני שמירה לבדיקה.' : 'התחברו במייל שלכם. לאחר מכן תראו את הפרטים בטופס ותוכלו לערוך ולאשר אותם. אם קישור הכניסה נפתח במכשיר או בדפדפן אחר, חזרו לקישור ההזמנה המקורי אחרי ההתחברות.'}</p>
    <button type="button" onClick={onClear} className="mt-3 min-h-11 rounded-xl border-2 border-slate-800 bg-white px-4 font-bold">המשך בלי הטיוטה</button>
  </section>
}

function Stats({ stats }) {
  const k = stats?.by_kind || {}
  const cells = [['👀', 'צפיות בדף', k.view || 0], ['💬', 'לחיצות לוואטסאפ', k.whatsapp || 0], ['📞', 'לחיצות לחיוג', k.phone || 0], ['🌐', 'לחיצות לאתר ולרשתות', (k.social || 0) + (k.website || 0)]]
  return <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{cells.map(([i, l, n]) => <div key={l} className="rounded-2xl bg-white p-4 text-center shadow-sm"><b className="block text-3xl">{n}</b><span className="text-sm text-slate-600">{i} {l}</span></div>)}</div>
}

export default function SupplierAccount() {
  const [user, setUser] = useState(undefined)
  const [cards, setCards] = useState(null)
  const [invite, setInvite] = useState(undefined)
  const [incomingDraft, setIncomingDraft] = useState(null), [draftEpoch, setDraftEpoch] = useState(0)
  const inviteCaptured = useRef(false)
  const [claim, setClaim] = useState(undefined)
  // On an SPA visit from a non-account page the existing GA client may already be loaded.
  // Suppress it for this mounted account screen before handling any incoming invitation fragment.
  useLayoutEffect(() => pauseSupplierAnalytics(window), [])
  const dismissInvite = () => { clearSupplierDraft(draftStorage()); setInvite(null); setIncomingDraft(null) }
  useEffect(() => {
    const cleanFragment = () => window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search)
    if (!inviteCaptured.current) {
      inviteCaptured.current = true
      setClaim(captureClaim({ hash: window.location.hash, cleanFragment }))
      setInvite(captureSupplierDraft({ hash: window.location.hash, storage: draftStorage(), cleanFragment }))
    }
    const onIncoming = () => {
      if (/^#supplier-claim(?:=|$)/.test(window.location.hash)) {
        setClaim(captureClaim({ hash: window.location.hash, cleanFragment }))
        return
      }
      const fresh = stageSupplierDraft({ hash: window.location.hash, cleanFragment })
      // A same-document navigation may arrive while a form has unsaved edits. The old
      // draft (including browser cache) and editor consent remain intact until explicit choice.
      if (fresh) setIncomingDraft(fresh)
    }
    window.addEventListener('hashchange', onIncoming)
    window.addEventListener('popstate', onIncoming)
    return () => {
      window.removeEventListener('hashchange', onIncoming)
      window.removeEventListener('popstate', onIncoming)
    }
  }, [])
  const [err, setErr] = useState('')
  const [requested, setRequested] = useState(false)
  const offer = useLaunchOffer(), trialAvailable = !!offer
  const [basicAccepted,setBasicAccepted] = useState(false), [basicBusy,setBasicBusy] = useState(false)
  const [trialAccepted, setTrialAccepted] = useState(false), [trialBusy, setTrialBusy] = useState(false)
  const trialPending = useRef(false)
  const activeAccount = useRef(null)
  const load = useCallback(() => {
    const id = activeAccount.current
    return suppliersDb.mine().then(rows => {
      if (id && activeAccount.current === id) { setCards(rows); return rows }
      return null
    }).catch(e => { if (id && activeAccount.current === id) setErr(e.message); return null })
  }, [])
  const applyUser = useCallback(u => {
    const id = u?.id || null
    if (activeAccount.current !== id) {
      activeAccount.current = id; setCards(null); setErr('')
      // Do not call Supabase RPC while its auth callback holds the auth lock.
      if (id) setTimeout(() => { if (activeAccount.current === id) load() }, 0)
    }
    setUser(u)
  }, [load])
  useEffect(() => {
    let live = true, changed = false
    currentSupplierUser().then(u => { if (live && !changed) applyUser(u) })
    const { data } = supplierAuth.auth.onAuthStateChange((event, session) => {
      if (event === 'INITIAL_SESSION') return
      changed = true; applyUser(session?.user || null)
    })
    return () => { live = false; data.subscription.unsubscribe() }
  }, [applyUser])

  const card = cards?.[0]
  // Drafts never replace or edit an existing supplier card.
  useEffect(() => { if (card && (invite || incomingDraft)) dismissInvite() }, [card, invite, incomingDraft])
  const acceptIncoming = () => {
    if (!incomingDraft || card || (user && cards === null)) return
    const fresh = captureSupplierDraft({ hash: supplierDraftFragment(incomingDraft), storage: draftStorage() })
    setIncomingDraft(null)
    if (!fresh) return
    setInvite(fresh)
    setDraftEpoch(n => n + 1) // remount even when opening the same invitation again: new consent required
    setBasicAccepted(false)
  }
  const trial = card?.premium_trial
  const basic = card?.basic_access
  const publicCard = !!card && (basic?.is_public ?? card.status === 'approved')
  const requestBasic=async()=>{if(!card||basicBusy)return;setBasicBusy(true);setErr('');try{await suppliersDb.requestBasic(card.id);await load()}catch(e){setErr(e.message)}finally{setBasicBusy(false)}}
  const startTrial = async () => {
    if (!card || !trialAccepted || trialPending.current) return
    trialPending.current = true; setTrialBusy(true); setErr('')
    try { await suppliersDb.startTrial(card.id); await load() } catch (e) { setErr(e.message) }
    finally { trialPending.current = false; setTrialBusy(false) }
  }
  const requestPage = async () => {
    const win = window.open(waLink(OWNER_WHATSAPP, `היי! אני ${card.name} מעוגה בוגה, ואשמח לשמוע על בוגה פרימיום 🙂`), '_blank', 'noopener')
    try { await suppliersDb.requestPage(card.id); setRequested(true) } catch { if (!win) setErr('לא הצלחנו לשלוח. נסו שוב.') }
  }

  if (claim === undefined) return <p className="py-10 text-center">טוענים…</p>
  if (claim === false) return <section className="mx-auto max-w-xl space-y-4 rounded-2xl bg-white p-6 text-center">
    <SEO title="הזמנת ספק לא תקינה" path="/suppliers/me" noindex />
    <h1 className="text-2xl font-black">קישור ההזמנה אינו תקין</h1>
    <p>בקשו מעוגה בוגה קישור אישי חדש. אם כבר הוכן עבורך כרטיס, אין צורך לפתוח כרטיס נוסף.</p>
    <button className="underline" onClick={()=>{clearClaim();setClaim(null)}}>חזרה לאזור הספקים</button>
  </section>
  if (claim) return <div className="mx-auto max-w-6xl px-4 py-8">
    <SEO title="קבלת כרטיס ספק" path="/suppliers/me" noindex />
    <SupplierClaim token={claim} user={user} SignIn={SignIn}
      onDismiss={()=>{clearClaim();setClaim(null)}}
      onSignOut={async()=>{await signOutSupplier();applyUser(null)}}
      onClaim={async ()=>{clearClaim();dismissInvite();setCards(null);setClaim(null);await load();}} />
  </div>
  return <div className="mx-auto max-w-6xl px-4 py-8">
    <SEO title="אזור ספקים" description="כרטיס ספק ועמוד עסק מקצועי בעוגה בוגה." path="/suppliers/me" noindex />
    <header className="mb-6 text-center">
      <h1 className="text-4xl sm:text-5xl">🎪 אזור ספקים</h1>
      <p className="mx-auto mt-2 max-w-2xl text-xl font-bold">{offer ? 'כרטיס בסיסי ב־10 ₪ או פרימיום ב־50 ₪ לחודש' : 'פותחים כרטיס ספק בחינם'}</p>
      <p className="mx-auto mt-1 max-w-2xl text-[var(--muted-foreground)]">{offer ? 'תקופת ניסיון לפי הזכאות, בלי כרטיס אשראי ובלי חיוב אוטומטי.' : 'בלי כרטיס אשראי ובלי חיוב אוטומטי. עמוד פרימיום ייפתח בקרוב.'}</p>
    </header>
    {incomingDraft && !card && user !== undefined && (!user || cards !== null) && <section className="mx-auto my-5 max-w-2xl rounded-3xl border-2 border-amber-300 bg-amber-50 p-5" dir="rtl">
      <h2 className="text-2xl font-black">נפתח קישור לטיוטה חדשה</h2>
      <p className="mt-2 text-xl font-bold">{incomingDraft.name}</p>
      <p className="mt-1 text-slate-700">{categoryLabel(incomingDraft.category)} · {incomingDraft.area}</p>
      <p className="mt-3">לא שינינו את הטופס הנוכחי. רק אם תבחרו לפתוח את הטיוטה, הפרטים שמילאתם וההסכמה בטופס הנוכחי יוחלפו.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={acceptIncoming} className="min-h-11 rounded-xl bg-[var(--ink)] px-4 font-bold text-white">פתיחת הטיוטה החדשה</button>
        <button type="button" onClick={() => setIncomingDraft(null)} className="min-h-11 rounded-xl border-2 border-slate-800 bg-white px-4 font-bold">המשך בטופס הנוכחי</button>
      </div>
    </section>}
    {!user && <FoundingOffer cta={false} className="mx-auto mb-6 max-w-3xl" />}
    <div className="mx-auto max-w-4xl"><TrafficProof forSuppliers={false} /></div>

    {user === undefined ? <p className="py-10 text-center">רגע…</p>
      : !user ? <>

        {invite && <DraftNotice draft={invite} onClear={dismissInvite} signedIn={false} />}
        <section className="mx-auto mb-8 max-w-md">
          <h2 className="mb-3 text-center text-2xl font-black">פתחו כרטיס ספק</h2>
          <SignIn />
        </section>
        <section className="mt-12">
          <h2 className="text-center text-3xl font-black">שני מסלולים, בלי אותיות קטנות</h2>
          <p className="mx-auto mb-6 mt-2 max-w-2xl text-center text-lg text-slate-700">כרטיס בסיסי נותן לך נוכחות. פרימיום נותן לך עמוד שמוכר אותך טוב יותר.</p>
          <PlansCompare freeCta={false} offer={offer} />
          <p className="mx-auto mt-6 max-w-2xl text-center leading-relaxed text-slate-700">{PREMIUM_PITCH}</p>
          <p className="mx-auto mt-2 max-w-2xl text-center font-bold">במקום לשלוח ללקוח כמה תמונות בוואטסאפ, שולחים עמוד אחד מסודר.</p>
        </section>
        <section className="mx-auto mt-12 max-w-3xl">
          <h2 className="mb-4 text-center text-3xl font-black">שאלות ששואלים אותנו</h2>
          <SupplierFAQ offer={offer} />
        </section>
      </>
      : <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600"><span>מחובר/ת בתור <b dir="ltr">{user.email}</b></span><button onClick={() => signOutSupplier().then(() => { dismissInvite(); applyUser(null) })} className="underline">יציאה</button></div>
        {err && <p className="rounded-2xl bg-rose-50 p-4 font-bold text-rose-800">{err}</p>}
        {cards === null || invite === undefined ? <p className="py-10 text-center">טוענים…</p> : <>
          {card && <>
            <div className={`rounded-3xl border-2 p-5 ${STATUS[card.status]?.[2]}`}>
              <b className="text-xl">{card.status==='pending'&&publicCard?'השינויים ממתינים לבדיקה':card.status==='approved'&&!publicCard?'הכרטיס אושר, אך אינו מוצג כרגע':STATUS[card.status]?.[0]}</b>
              <p className="mt-1">{card.status==='pending'&&publicCard?'הגרסה המאושרת הקודמת עדיין מוצגת בקישור שלכם כל עוד זכאות המסלול פעילה. השינויים יופיעו רק אחרי אישור.':card.status==='approved'&&!publicCard?'אפשר לבחור מסלול כדי להציג את הכרטיס לציבור. הנתונים נשמרים.':card.status==='pending'&&basic?'הכרטיס נשמר לבדיקה; יוצג לאחר אישור ובהתאם לזכאות למסלול.':STATUS[card.status]?.[1]}</p>
              {publicCard && <Link to={`/suppliers/${card.slug}`} className="mt-3 inline-block rounded-xl bg-white px-4 py-2 font-bold shadow-sm">לצפייה בדף שלי ←</Link>}
            </div>
            {card.founder && (!basic || basic.state==='legacy') && <FoundingOffer isFounder />}
            {basic && <section className="rounded-3xl border border-emerald-200 bg-emerald-50 p-4 sm:p-5"><h2 className="text-xl font-black">מסלול בסיסי</h2>{basic.state==='legacy'?<p>ההטבה שניתנה לכם בעבר נשמרת.</p>:basic.state==='reserved'?<p>שמור לכם מקום בחודש החינם. 30 הימים יתחילו באישור הכרטיס.</p>:basic.state==='active'?<p>חודש הניסיון הבסיסי פעיל עד {new Date(basic.ends_at).toLocaleString('he-IL',{timeZone:'Asia/Jerusalem',dateStyle:'medium',timeStyle:'short'})}. אחר כך 10 ₪ לחודש בבחירה.</p>:basic.state==='paid'?<p>הגישה הבסיסית אושרה עד {new Date(basic.paid_until).toLocaleString('he-IL',{timeZone:'Asia/Jerusalem',dateStyle:'medium',timeStyle:'short'})}.</p>:<><p>מסלול בסיסי 10 ₪ לחודש. {card.plan==='page'?'הפרימיום שלכם פעיל; אין צורך במסלול בסיסי נוסף.':'אין חיוב אוטומטי וניתן לבקש הפעלה.'}</p>{card.plan!=='page'&&(basic.requested?<p className="font-bold">✓ בקשת הפעלה נשמרה.</p>:<button type="button" disabled={basicBusy} onClick={requestBasic} className="mt-3 rounded-xl bg-[var(--ink)] px-4 py-2 font-bold text-white">בקשת הפעלת בסיסי ב־10 ₪</button>)}</>}</section>}
            <SupplierSocialQueue key={card.id} card={card} />
            <SupplierContentEditor key={'content-'+card.id} card={card} />
            <div><h2 className="mb-3 text-2xl font-black">📊 30 הימים האחרונים</h2><Stats stats={card.stats} /><p className="mt-2 text-sm text-slate-600">הנתונים מציגים פעולות שנמדדו באתר, לא מספר לקוחות או פניות שהושלמו בפועל.</p></div>
            <PremiumSupplierStats key={'stats-'+card.id} card={card} />
            <TrialSummary key={'receipt-'+card.id} card={card} />
            <TrialSummary key={'basic-receipt-'+card.id} card={card} kind="basic" />
            {trial?.state === 'paid' && <p className="rounded-xl bg-emerald-50 p-3 font-bold">גישה לפרימיום אושרה עד {new Date(trial.paid_until).toLocaleString('he-IL',{timeZone:'Asia/Jerusalem',dateStyle:'medium',timeStyle:'short'})}.</p>}
            {trial?.state === 'active' && <section className="rounded-3xl border-2 border-emerald-200 bg-emerald-50 p-5"><h2 className="text-2xl font-black">⭐ ניסיון הפרימיום פעיל</h2><p className="mt-1">עד {new Date(trial.ends_at).toLocaleString('he-IL', { timeZone: 'Asia/Jerusalem', dateStyle: 'medium', timeStyle: 'short' })}. אפשר לעצב את דף העסק עכשיו.</p><p className="mt-2 text-sm">אין חיוב אוטומטי. בסיום אפשר לבחור פרימיום ב־50 ₪ או בסיסי ב־10 ₪, או להפסיק. הטבות קיימות נשמרות.</p></section>}
            {card.plan !== 'page' && <div className="wobbly relative border-2 border-[var(--border)] bg-[var(--postit)] p-5 sm:p-6">
              {!trialAvailable && <span className="absolute left-4 top-4 -rotate-3 rounded-full bg-[var(--ink)] px-3 py-1 text-sm font-bold text-white">🚀 בקרוב</span>}
              <h2 className="font-display text-2xl font-bold">⭐ {PREMIUM.name}</h2>
              <p className="mt-1 max-w-2xl">רוצים יותר מהכרטיס הבסיסי? עמוד משלכם באתר: דף נחיתה מרשים ומותאם אישית, שבונים בקלות, עם גלריות תמונות, לינקים לסרטונים, חבילות והמלצות. משתמשים בו גם מחוץ לבוגה: בביו באינסטגרם, בוואטסאפ ובכל מקום.</p>
              <PremiumPrice className="mt-3" trialAvailable={trialAvailable} trialUsed={trial?.state === 'used'} />
              {trialAvailable && trial?.state === 'available' ? <div className="mt-4 space-y-3">
                <label className="flex items-start gap-2 font-bold"><input type="checkbox" checked={trialAccepted} onChange={e => setTrialAccepted(e.target.checked)} disabled={trialBusy} className="mt-1 size-5 shrink-0" />אני בוחר/ת להפעיל 30 ימי ניסיון חינם. אין אמצעי תשלום ואין חיוב בסיום.</label>
                <button type="button" onClick={startTrial} disabled={!trialAccepted || trialBusy} className="rounded-2xl bg-[var(--ink)] px-5 py-3 font-bold text-white disabled:opacity-50">{trialBusy ? 'מפעילים…' : 'הפעלת ניסיון חינם'}</button>
              </div> : trialAvailable && trial?.state === 'pending_approval' ? <p className="mt-3 font-bold">אחרי אישור הכרטיס תוכלו להפעיל את 30 ימי הניסיון, כדי שלא יאבדו ימי חשיפה בזמן ההמתנה.</p> : trialAvailable && trial?.state === 'used' ? <div className="mt-3 space-y-2"><p className="font-bold">הניסיון הסתיים. אפשר לבחור מסלול המשך; לא מתבצע חיוב כאן. הנתונים נשמרים.</p>{card.page_request || requested ? <p className="text-emerald-800 font-bold">✓ בקשת השדרוג נשמרה.</p> : <button type="button" onClick={requestPage} className="rounded-2xl bg-[var(--ink)] px-5 py-3 font-bold text-white">בקשת המשך פרימיום</button>}</div> : card.page_request || requested ? <p className="mt-3 font-bold text-emerald-800">✓ שמרנו לך מקום. נעדכן אותך בוואטסאפ כשהפרימיום נפתח.</p>
                : <div className="mt-4 flex flex-wrap gap-2">
                  <button onClick={requestPage} className="rounded-2xl bg-[var(--ink)] px-5 py-3 font-bold text-white">אני רוצה עמוד פרימיום</button>
                  <a href={premiumWa(card.name, 'example')} target="_blank" rel="noopener" className="rounded-2xl border-2 border-[var(--ink)] bg-white px-5 py-3 font-bold">שלחו לי דוגמה</a>
                </div>}
            </div>}
          </>}
          <h2 className="text-2xl font-black">{card ? '✏️ עריכת הכרטיס' : '✨ יצירת הכרטיס שלך'}</h2>
          {!card && invite && <DraftNotice draft={invite} onClear={dismissInvite} signedIn />}
          {!card && !invite && googleFill(user) && <p className="rounded-2xl bg-emerald-50 p-3 text-sm font-bold text-emerald-800">✓ מילאנו את השם והתמונה מחשבון הגוגל שלך — אפשר לשנות הכול.</p>}
          {!card && offer===undefined && <p className="font-bold text-slate-600">טוענים את תנאי המסלולים…</p>}
          {!card && offer && <div className="rounded-2xl border bg-white p-4"><BasicPrice offer={offer}/><p className="text-sm">קיבלתם מאיתנו הבטחה קודמת לכרטיס חינם? פנו אלינו ונכבד אותה.</p><label className="mt-3 flex items-start gap-2 font-bold"><input type="checkbox" checked={basicAccepted} onChange={e=>setBasicAccepted(e.target.checked)} className="mt-1 size-5 shrink-0"/>אני מאשר/ת: בסיסי 10 ₪ לחודש, חודש חינם רק אם נשאר מקום מתוך 50 ספקים חדשים. פרימיום בנפרד: 30 יום חינם ואז 50 ₪ לחודש בבחירה. אין חיוב אוטומטי, ואם לא ממשיכים בתשלום הדף יוסתר כשנגמרת הזכאות.</label></div>}
          {card?.has_live_snapshot && <p className="rounded-xl bg-slate-50 p-3 text-sm">השינויים נשמרים לבדיקה ולא מחליפים את הגרסה המאושרת שמוצגת לציבור עד אישור. תוקף המסלול אינו משתנה.</p>}
          <SupplierEditor key={card?.id || (invite ? 'draft-'+user.id+'-'+draftEpoch : 'new-'+user.id)} initial={card || invite || googleFill(user) || undefined} requiresDraftConsent={!!invite && !card} canSave={!!card || offer===null || (!!offer&&basicAccepted)} saveLabel={card ? 'שמירת שינויים' : 'שמירת כרטיס ספק לבדיקה'}
            onSave={async (p, consent) => { if (!card && invite && !consent?.draftConsentAccepted) throw new Error('יש לאשר את טיוטת העסק לפני השמירה.'); if(!card && offer && !basicAccepted) throw new Error('יש לאשר את תנאי המסלול לפני השמירה.'); const saved = await suppliersDb.save(card ? { ...p, id: card.id } : {...p,...(offer&&basicAccepted?{basic_terms_version:'supplier-launch-v2'}:{})}); if (!card && invite) clearSupplierDraft(draftStorage()); const rows = await load(); return rows?.find(row => row.id === saved?.id) || saved }} />
        </>}
      </div>}
  </div>
}
