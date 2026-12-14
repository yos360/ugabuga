import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import SiteInvite from '../../components/ui/SiteInvite'
import { partyDb, partyMemory, newId } from '../../utils/partyDb'
import useModalDialog from '../../hooks/useModalDialog'
import { groupSlots, slotsToItems, SIGNUP_FREE_MAX, SIGNUP_SLOT_MAX, TEMPLATES, signupLink } from '../../utils/signupSheet'

// רשימת הרשמה (owner, 14.12.2026: "like the sign-up sheet in Thinkabara"). It runs on the live "מי מביא מה"
// lists (party_lists): every place in a slot is one list item, grouped by `cat` = "s:<slot id>". A slot with
// 3 places is 3 items with the same text; signing up claims the first free one. No new database objects.
const POLL_MS = 10000
const newToken = () => crypto.randomUUID?.() || newId() + newId()
const errorText = code => ({
  item_already_taken: 'אופס — המקום נתפס רגע לפניכם. נסו משבצת אחרת 🙂',
  list_not_found: 'לא מצאנו את הרשימה. אולי הקישור נחתך?',
  not_owner: 'רק מי שיצר/ה את הרשימה יכול/ה לשנות אותה.',
  not_your_claim: 'אפשר לבטל רק הרשמה שנעשתה מהמכשיר הזה.',
  no_links: 'אי אפשר להוסיף קישורים, כתובות או שמות משתמש ברשתות חברתיות. כתבו טקסט בלבד.',
  inappropriate: 'הטקסט כולל מילים שלא מתאימות לאתר. נסחו אחרת, בבקשה.',
  no_contact: 'אי אפשר לכתוב מספר טלפון. כתבו טקסט בלבד.',
  full: 'המשבצת מלאה. בחרו משבצת אחרת.',
}[code] || 'משהו השתבש בחיבור. נסו שוב בעוד רגע.')
function tokenFromHash(code) {
  const m = code && /[#&]k=([\w-]{8,64})/.exec(location.hash)
  if (!m) return null
  partyMemory.rememberOwned(code, m[1], 'רשימת הרשמה')
  window.history.replaceState(window.history.state, '', location.pathname + location.search)
  return m[1]
}
const inviteText = (title, code) => `📋 ${title || 'רשימת הרשמה'}\nבוחרים משבצת ונרשמים בלחיצה — בלי אפליקציה ובלי סיסמה 👇\n${signupLink(code)}?wa\nנוצר בחינם בעוגה בוגה 🎂`

function useToast() {
  const [toast, setToast] = useState(null)
  const timer = useRef()
  const show = useCallback((text, tone = 'ok') => {
    clearTimeout(timer.current); setToast({ text, tone })
    timer.current = setTimeout(() => setToast(null), 3200)
  }, [])
  const node = toast && createPortal(<div role="status" aria-live="polite" className={`fixed inset-x-4 bottom-6 z-50 mx-auto max-w-md rounded-2xl px-4 py-3 text-center font-bold text-white shadow-lg ${toast.tone === 'err' ? 'bg-rose-600' : 'bg-slate-900'}`}>{toast.text}</div>, document.body)
  return [node, show]
}

const input = 'w-full rounded-xl border-2 border-slate-200 bg-white px-3 py-2.5 text-[17px] focus:border-slate-800 focus:outline-none'
const card = 'wobbly border-2 border-[var(--border)] bg-white p-4 sketch-shadow sm:p-5'

// One slot as guests see it: who is signed up, how many places are left, and a sign-up button.
function SlotRow({ slot, mine, busy, asking, isOwner, onStart, onConfirm, onCancel, onUnclaim, onRelease }) {
  const [name, setName] = useState(() => partyMemory.guestName() || '')
  const free = slot.places.length - slot.taken.length
  const submit = e => { e.preventDefault(); if (name.trim()) onConfirm(name.trim()) }
  return <li className={`rounded-2xl border-2 p-3 ${free === 0 ? 'border-emerald-200 bg-emerald-50' : 'border-slate-200 bg-slate-50'}`}>
    <div className="flex flex-wrap items-center gap-2">
      <span className="min-w-0 flex-1 text-[17px] font-bold">{slot.label}</span>
      <span className={`rounded-full px-2.5 py-1 text-sm font-bold ${free === 0 ? 'bg-emerald-200 text-emerald-900' : 'bg-white text-slate-700'}`}>{free === 0 ? 'מלא ✓' : `${free} מתוך ${slot.places.length} פנויים`}</span>
      {free > 0 && !asking && <button onClick={onStart} disabled={busy} className="min-h-[44px] shrink-0 rounded-xl border-2 border-slate-800 bg-white px-3 font-bold disabled:opacity-40">{busy ? 'רושמים…' : isOwner ? 'רישום מישהו' : '✋ להירשם'}</button>}
    </div>
    {asking && <form onSubmit={submit} className="mt-2 flex gap-2">
      <input autoFocus value={name} onChange={e => setName(e.target.value)} maxLength={40} enterKeyHint="done" placeholder={isOwner ? 'שם מי שנרשם/ת' : 'השם שלך'} aria-label={`הרשמה ל${slot.label}`} className="min-w-0 flex-1 rounded-lg border-2 border-slate-800 bg-white px-3 py-2.5 text-[17px] focus:outline-none" />
      <button disabled={!name.trim() || busy} className="shrink-0 rounded-lg bg-emerald-600 px-4 font-bold text-white disabled:opacity-40">{busy ? '…' : '✓ אישור'}</button>
      <button type="button" onClick={onCancel} className="shrink-0 px-1 text-sm text-slate-500 underline">ביטול</button>
    </form>}
    {slot.taken.length > 0 && <ul className="mt-2 flex flex-wrap gap-2 text-sm">
      {slot.taken.map(p => <li key={p.id} className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1 font-bold text-emerald-800 shadow-sm">
        ✅ {p.takenBy}
        {mine[p.id] ? <button onClick={() => onUnclaim(p)} disabled={busy} className="font-normal text-slate-500 underline">ביטול</button>
          : isOwner && <button onClick={() => onRelease(p)} className="font-normal text-slate-500 underline" aria-label={`הסרת ${p.takenBy}`}>הסרה</button>}
      </li>)}
    </ul>}
  </li>
}

// The organizer's editor for the slots: text and number of places. Places already taken can't be removed here.
function SlotEditor({ slots, onChange }) {
  const [label, setLabel] = useState(''), [places, setPlaces] = useState(1)
  const size = s => s.want ?? s.places.length
  const total = slots.reduce((n, s) => n + size(s), 0)
  const room = SIGNUP_FREE_MAX - total
  const setCount = (s, n) => onChange(slots.map(x => x.id === s.id ? { ...x, want: Math.max(x.taken.length, 1, Math.min(SIGNUP_SLOT_MAX, n, size(x) + room)) } : x))
  const add = e => {
    e.preventDefault()
    const t = label.trim(); if (!t || room < 1) return
    onChange([...slots, { id: newId().slice(0, 8), label: t, places: [], taken: [], want: Math.max(1, Math.min(places, room, SIGNUP_SLOT_MAX)) }]); setLabel('')
  }
  return <div className="mt-4 space-y-3">
    {slots.map(s => <div key={s.id} className="flex flex-wrap items-center gap-2 rounded-2xl border-2 border-slate-200 bg-slate-50 p-3">
      <input value={s.label} onChange={e => onChange(slots.map(x => x.id === s.id ? { ...x, label: e.target.value } : x))} maxLength={80} aria-label="משבצת" className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-[17px] font-bold focus:border-slate-800 focus:outline-none" />
      <label className="flex items-center gap-1 text-sm">מקומות
        <input type="number" inputMode="numeric" min={Math.max(1, s.taken.length)} max={SIGNUP_SLOT_MAX} value={size(s)} onChange={e => setCount(s, Number(e.target.value) || 1)} className="w-16 rounded-lg border border-slate-200 bg-white px-2 py-2 text-center text-[17px]" />
      </label>
      <button onClick={() => s.taken.length ? null : onChange(slots.filter(x => x.id !== s.id))} disabled={s.taken.length > 0} title={s.taken.length ? 'יש כאן נרשמים. הסירו אותם קודם.' : ''} className="grid h-10 w-9 place-items-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-30" aria-label={`מחיקת ${s.label}`}>✕</button>
    </div>)}
    <form onSubmit={add} className="flex flex-wrap gap-2">
      <input value={label} onChange={e => setLabel(e.target.value)} maxLength={80} placeholder="משבצת חדשה, למשל: יום ב' 16:30" aria-label="משבצת חדשה" className="min-w-0 flex-1 rounded-xl border-2 border-dashed border-slate-300 px-3 py-2.5 text-[17px] focus:border-slate-800 focus:outline-none" />
      <input type="number" inputMode="numeric" min={1} max={SIGNUP_SLOT_MAX} value={places} onChange={e => setPlaces(Number(e.target.value) || 1)} aria-label="מספר מקומות" className="w-16 rounded-xl border-2 border-dashed border-slate-300 px-2 text-center text-[17px]" />
      <button disabled={room < 1} className="shrink-0 rounded-xl border-2 border-slate-800 bg-white px-4 font-bold disabled:opacity-40">＋ הוספה</button>
    </form>
    <p className="text-sm text-slate-500">{total} מתוך {SIGNUP_FREE_MAX} מקומות ברשימה חינמית.{room < 1 && ' הגעתם למקסימום.'}</p>
  </div>
}

export default function SignupSheet() {
  const { code: code0 } = useParams()
  const [params] = useSearchParams()
  const [code, setCode] = useState(code0 || null)
  const [token0] = useState(() => code0 ? tokenFromHash(code0) || partyMemory.ownerToken(code0) : null)
  const ownerToken = useRef(token0)
  const [owner, setOwner] = useState(!code0 || Boolean(token0))
  const tpl = TEMPLATES.find(t => t.id === params.get('t')) || null
  const [title, setTitle] = useState(() => code0 ? '' : tpl?.title || '')
  const [details, setDetails] = useState({})
  const [slots, setSlots] = useState(() => code0 ? [] : (tpl?.slots || []).map(([label, n]) => ({ id: newId().slice(0, 8), label, places: [], taken: [], want: n })))
  const [loading, setLoading] = useState(Boolean(code0))
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(!code0)
  const [mine, setMine] = useState(() => code0 ? partyMemory.claims(code0) : {})
  const [asking, setAsking] = useState(null), [pending, setPending] = useState(null)
  const [status, setStatus] = useState(''), [sharing, setSharing] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const confirmRef = useModalDialog(() => setConfirmDelete(false), !!confirmDelete)
  const [deleted, setDeleted] = useState(false)
  const [toast, showToast] = useToast()
  const dirty = useRef(false), saveTimer = useRef(), saveSeq = useRef(0), releases = useRef([])

  const applyRow = useCallback(row => {
    setTitle(row.title); if (row.details) setDetails(row.details)
    setSlots(old => groupSlots(row.items, old))
  }, [])
  const load = useCallback(() => code ? partyDb.get(code).then(row => { if (!dirty.current) applyRow(row); return row })
    .catch(e => setError(errorText(e.code))) : Promise.resolve(), [code, applyRow])
  useEffect(() => {
    if (!code0) return
    load().then(row => { if (row && ownerToken.current) partyMemory.rememberOwned(code0, ownerToken.current, row.title) }).finally(() => setLoading(false))
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!code) return
    const t = setInterval(() => { if (!dirty.current && document.visibilityState === 'visible') load() }, POLL_MS)
    return () => clearInterval(t)
  }, [code, load])

  // Organizer edits save automatically once the sheet exists.
  const schedule = (nextTitle, nextSlots, nextDetails) => {
    if (!code || !ownerToken.current) return
    dirty.current = true; setStatus('שומרים…')
    clearTimeout(saveTimer.current)
    const mySeq = ++saveSeq.current
    saveTimer.current = setTimeout(async () => {
      const release = releases.current; releases.current = []
      try {
        const row = await partyDb.update(code, ownerToken.current, nextTitle.trim() || 'רשימת הרשמה', slotsToItems(nextSlots), release, nextDetails)
        if (mySeq !== saveSeq.current) return
        dirty.current = false; setStatus('✓ נשמר'); applyRow({ ...row, details: row.details || nextDetails })
      } catch (e) {
        releases.current = [...release, ...releases.current]
        if (mySeq === saveSeq.current) { setStatus('⚠️ לא נשמר'); showToast(errorText(e.code), 'err') }
      }
    }, 800)
  }
  const changeTitle = v => { setTitle(v); schedule(v, slots, details) }
  const changeSlots = next => { setSlots(next); schedule(title, next, details) }
  const changeDetail = (k, v) => { const next = { ...details, [k]: v }; setDetails(next); schedule(title, slots, next) }

  const ensureCreated = async () => {
    if (code) return code
    const token = newToken()
    const row = await partyDb.create(token, title.trim() || 'רשימת הרשמה', slotsToItems(slots), details)
    ownerToken.current = token; setOwner(true)
    partyMemory.rememberOwned(row.share_code, token, row.title)
    setCode(row.share_code); applyRow(row)
    window.history.replaceState(window.history.state, '', `/hr/${row.share_code}`)
    return row.share_code
  }
  const ready = title.trim() && slots.some(s => s.label.trim())
  const shareWhatsApp = async () => {
    const win = code ? null : window.open('', '_blank')
    setSharing(true)
    try {
      const c = await ensureCreated()
      const url = `https://wa.me/?text=${encodeURIComponent(inviteText(title.trim(), c))}`
      if (win) win.location.href = url; else window.open(url, '_blank', 'noopener')
      setEditing(false)
    } catch (e) { win?.close(); showToast(errorText(e.code), 'err') } finally { setSharing(false) }
  }
  const copyLink = async () => {
    setSharing(true)
    try {
      const c = await ensureCreated()
      try { await navigator.clipboard.writeText(signupLink(c)); showToast('הקישור הועתק ✓ הדביקו אותו בוואטסאפ') } catch { showToast(signupLink(c)) }
      setEditing(false)
    } catch (e) { showToast(errorText(e.code), 'err') } finally { setSharing(false) }
  }
  const copyOrganizerLink = async () => {
    const link = `${signupLink(code)}#k=${ownerToken.current}`
    try { await navigator.clipboard.writeText(link); showToast('קישור הניהול הועתק ✓ שמרו אותו לעצמכם בלבד') } catch { showToast(link) }
  }

  // Sign up: take the first free place of the slot; if someone took it a moment earlier, try the next one.
  const claim = async (slot, who) => {
    setPending(slot.id)
    try {
      const c = await ensureCreated()
      const fresh = groupSlots((await partyDb.get(c)).items).find(s => s.id === slot.id)
      const free = (fresh?.places || []).filter(p => !p.takenBy)
      if (!free.length) throw Object.assign(new Error('full'), { code: 'full' })
      let row = null, lastErr = null
      for (const place of free.slice(0, 4)) {
        const token = newToken()
        try { row = await partyDb.claim(c, place.id, who, token); partyMemory.setClaim(c, place.id, token); break }
        catch (e) { lastErr = e; if (e.code !== 'item_already_taken') throw e }
      }
      if (!row) throw lastErr
      setMine(partyMemory.claims(c))
      if (!owner) partyMemory.setGuestName(who)
      setSlots(old => groupSlots(row.items, old)); setAsking(null)
      showToast(`✓ ${who} נרשם/ה ל${slot.label}`)
    } catch (e) { showToast(errorText(e.code), 'err'); load() } finally { setPending(null) }
  }
  const unclaim = async (slot, place) => {
    setPending(slot.id)
    try {
      const row = await partyDb.unclaim(code, place.id, mine[place.id])
      partyMemory.setClaim(code, place.id, null); setMine(partyMemory.claims(code))
      setSlots(old => groupSlots(row.items, old)); showToast('ההרשמה בוטלה')
    } catch (e) { showToast(errorText(e.code), 'err'); load() } finally { setPending(null) }
  }
  const release = place => {
    releases.current.push(place.id)
    changeSlots(slots.map(s => ({ ...s, places: s.places.map(p => p.id === place.id ? { ...p, takenBy: '' } : p), taken: s.taken.filter(p => p.id !== place.id) })))
  }
  const deleteSheet = async () => {
    try { await partyDb.remove(code, ownerToken.current); partyMemory.forgetOwned(code); setConfirmDelete(false); setDeleted(true) }
    catch (e) { showToast(errorText(e.code), 'err') }
  }

  const taken = slots.reduce((n, s) => n + s.taken.length, 0), total = slots.reduce((n, s) => n + s.places.length, 0)
  const myLists = useMemo(() => partyMemory.myLists().filter(l => l.code !== code).slice(0, 5), [code])
  const where = [details.date, details.time, details.place].filter(Boolean).join(' · ')

  let body
  if (deleted) body = <div className="py-10 text-center"><p className="text-xl font-bold">🗑️ הרשימה נמחקה</p><a href="/tools/sign-up" className="mt-6 inline-block rounded-xl border-2 border-slate-800 bg-white px-5 py-3 font-bold">פתחו רשימה חדשה</a></div>
  else if (error) body = <div className="py-10 text-center"><p className="text-xl font-bold">{error}</p><Link to="/tools/sign-up" className="mt-6 inline-block rounded-xl border-2 border-slate-800 bg-white px-5 py-3 font-bold">פתחו רשימה חדשה</Link></div>
  else if (loading) body = <p className="py-16 text-center text-lg">טוענים את הרשימה…</p>
  else body = <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
    <section className={card}>
      {owner && editing ? <>
        {!code && <div className="mb-4 flex flex-wrap gap-2">{TEMPLATES.map(t => <a key={t.id} href={`/tools/sign-up?t=${t.id}`} className={`rounded-full border-2 px-3 py-1.5 text-sm font-bold ${tpl?.id === t.id ? 'border-slate-800 bg-[var(--postit)]' : 'border-slate-200 bg-white'}`}>{t.emoji} {t.name}</a>)}</div>}
        <label className="block font-bold">שם הרשימה<input value={title} onChange={e => changeTitle(e.target.value)} maxLength={80} placeholder="למשל: שיחות הורים כיתה ג'2" className={`${input} mt-1 text-lg`} /></label>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <label className="text-sm font-bold">תאריך<input value={details.date || ''} onChange={e => changeDetail('date', e.target.value)} maxLength={20} placeholder="למשל: 22.12" className={`${input} mt-1`} /></label>
          <label className="text-sm font-bold">שעה<input value={details.time || ''} onChange={e => changeDetail('time', e.target.value)} maxLength={10} placeholder="16:00" className={`${input} mt-1`} /></label>
          <label className="text-sm font-bold">מקום<input value={details.place || ''} onChange={e => changeDetail('place', e.target.value)} maxLength={80} placeholder="למשל: כיתה ג'2" className={`${input} mt-1`} /></label>
        </div>
        <label className="mt-3 block text-sm font-bold">הערה לנרשמים<textarea value={details.note || ''} onChange={e => changeDetail('note', e.target.value)} maxLength={300} placeholder="למשל: כל שיחה 10 דקות. מי שלא יכול להגיע — בטלו כאן כדי לפנות מקום." className={`${input} mt-1 min-h-[70px]`} /></label>
        <h2 className="mt-5 text-xl font-bold">המשבצות</h2>
        <SlotEditor slots={slots} onChange={changeSlots} />
        {code && <button onClick={() => setEditing(false)} className="mt-5 w-full rounded-xl bg-slate-900 px-4 py-3 font-bold text-white">✓ סיימתי לערוך</button>}
      </> : <>
        <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-dashed pb-4">
          <div className="min-w-0 flex-1">
            <h2 className="text-2xl font-bold">{title}</h2>
            {where && <p className="mt-1 text-slate-600">📍 {where}</p>}
          </div>
          <span className="rounded-full bg-emerald-100 px-3 py-2 font-bold text-emerald-800">{taken}/{total} נרשמו</span>
        </div>
        {details.note && <p className="mt-3 whitespace-pre-line rounded-xl bg-[var(--postit)] px-3 py-2">{details.note}</p>}
        <ul className="mt-4 space-y-3">
          {slots.filter(s => s.places.length).map(s => <SlotRow key={s.id} slot={s} mine={mine} isOwner={owner} busy={pending === s.id} asking={asking === s.id}
            onStart={() => setAsking(s.id)} onConfirm={who => claim(s, who)} onCancel={() => setAsking(null)}
            onUnclaim={p => unclaim(s, p)} onRelease={release} />)}
        </ul>
        {owner && <button onClick={() => setEditing(true)} className="mt-4 text-sm font-bold underline">✏️ עריכת הרשימה והמשבצות</button>}
      </>}
      {owner && code && status && <p className="mt-3 text-center text-sm text-slate-500" aria-live="polite">{status}</p>}
    </section>

    <aside className="wobbly border-2 border-[var(--border)] bg-[var(--postit)] p-5">
      <h2 className="font-display text-2xl font-bold">איך זה עובד?</h2>
      {owner
        ? <ol className="mt-3 list-decimal space-y-2 pr-5"><li>כותבים שם לרשימה ומוסיפים משבצות: שעות, ימים או תפקידים.</li><li>קובעים כמה מקומות יש בכל משבצת.</li><li>שולחים בוואטסאפ.</li><li>כל אחד נרשם בלחיצה, ורואים כאן מי נרשם לאן.</li></ol>
        : <ol className="mt-3 list-decimal space-y-2 pr-5"><li>בוחרים משבצת עם מקום פנוי.</li><li>לוחצים „להירשם” וכותבים שם.</li><li>זהו. אפשר לבטל מאותו טלפון בכל רגע.</li></ol>}
      {owner && <>
        <button onClick={shareWhatsApp} disabled={sharing || !ready} className="mt-5 w-full rounded-xl bg-[#25D366] px-4 py-3 text-lg font-bold text-white disabled:opacity-60">📱 {sharing ? 'רגע…' : 'שליחה בוואטסאפ'}</button>
        <button onClick={copyLink} disabled={sharing || !ready} className="mt-2 w-full rounded-xl border-2 border-slate-800 bg-white px-4 py-3 font-bold disabled:opacity-60">🔗 העתקת קישור</button>
        {!ready && <p className="mt-2 text-sm text-slate-600">כתבו שם לרשימה והוסיפו לפחות משבצת אחת.</p>}
        {code && <p className="mt-3 rounded-lg bg-white/70 px-3 py-2 text-center text-sm">הקישור: <bdi dir="ltr" className="font-bold">{signupLink(code).replace(/^https?:\/\//, '')}</bdi></p>}
      </>}
      <button onClick={() => window.print()} className="no-print mt-2 w-full rounded-xl border-2 border-slate-800 bg-white px-4 py-3 font-bold">🖨️ הדפסה</button>
      {owner
        ? <p className="mt-4 text-sm text-slate-600">מי שמקבל את הקישור יכול רק להירשם ולבטל את ההרשמה של עצמו — לא לשנות את הרשימה.</p>
        : <p className="mt-4 text-sm text-slate-600">צריכים רשימה כזאת בעצמכם? <Link to="/tools/sign-up" className="font-bold underline">פתחו רשימת הרשמה בחינם</Link></p>}
      {owner && code && <p className="mt-3 text-sm text-slate-600">פותחים מטלפון אחר? <button onClick={copyOrganizerLink} className="font-bold underline">🔑 העתקת קישור ניהול</button> — רק לכם, לא לשלוח לקבוצה.</p>}
      {owner && code && <button onClick={() => setConfirmDelete(true)} className="mt-3 text-sm text-rose-700 underline">🗑️ מחיקת הרשימה</button>}
      {owner && !code && myLists.length > 0 && <p className="mt-4 text-sm"><b>הרשימות שלי:</b> {myLists.map((l, n) => <span key={l.code}>{n > 0 && ' · '}<a className="underline" href={`/hr/${l.code}`}>{l.title}</a></span>)}</p>}
    </aside>
  </div>

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 print:py-0">
      <SEO title="רשימת הרשמה אונליין — שיחות הורים, תורנויות ומתנדבים" description="רשימת הרשמה אונליין בחינם: יוצרים משבצות (שעות, ימים או תפקידים), שולחים קישור בוואטסאפ וכל אחד נרשם בלחיצה — לשיחות הורים, תורנויות, מתנדבים וארוחות." path="/tools/sign-up" noindex={Boolean(code0)} />
      <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'כלים', href: '/tools' }, { label: 'רשימת הרשמה' }]} />
      <header className="mb-7 text-center">
        <h1 className="text-4xl sm:text-5xl">📋 רשימת הרשמה</h1>
        <p className="mt-2 text-lg text-[var(--muted-foreground)]">משבצות לשיחות הורים, תורנויות ומתנדבים — כל אחד נרשם בקישור אחד, בלי אפליקציה.</p>
      </header>
      {body}
      {!owner && code && !deleted && !error && !loading && <SiteInvite context="bring" className="no-print mt-8" />}
      {confirmDelete && createPortal(<div className="fixed inset-0 z-50 grid items-end bg-black/40 sm:items-center" onClick={() => setConfirmDelete(false)}>
        <div ref={confirmRef} tabIndex={-1} onClick={e => e.stopPropagation()} className="mx-auto w-full max-w-md rounded-t-3xl bg-white p-5 shadow-xl sm:rounded-3xl" role="alertdialog" aria-modal="true" aria-labelledby="su-del-q">
          <h2 id="su-del-q" className="text-xl font-bold">למחוק את הרשימה?</h2>
          <p className="mt-1 text-slate-600">„{title}” תימחק לכל מי שקיבל את הקישור. אי אפשר לשחזר.</p>
          <div className="mt-4 flex gap-2">
            <button onClick={deleteSheet} className="min-h-[52px] flex-1 rounded-2xl bg-rose-600 text-lg font-bold text-white">כן, למחוק</button>
            <button onClick={() => setConfirmDelete(false)} className="min-h-[52px] rounded-2xl border-2 border-slate-300 px-4 font-bold">ביטול</button>
          </div>
        </div>
      </div>, document.body)}
      {toast}
    </div>
  )
}
