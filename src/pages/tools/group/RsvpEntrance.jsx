import { useEffect, useState } from 'react'
import PrintPreview from '../../../components/ui/PrintPreview'
import { rsvpDb, groupMemory } from '../../../utils/groupDb'
import { partySize } from '../../../utils/seating'
import { card, input, btn, btnMain } from './GroupUi'

// The entrance of an RSVP event (owner 22.12.2026): one QR on a sign at the door. A guest scans it, sees the table and is
// marked as arrived; the organizer sees how many are inside. The link holds a key that only the organizer gets.
const TEXT = {
  he: {
    title: '📲 קוד QR לכניסה', help: 'מדפיסים שלט ושמים בכניסה. אורח סורק בטלפון, רואה את השולחן שלו, ואתם רואים כאן מי כבר הגיע.',
    arrived: (n, all) => `הגיעו ${n} מתוך ${all} אנשים`, none: 'כאן יופיע כמה אורחים כבר הגיעו.', print: '🖨️ שלט לכניסה', printTitle: t => `שלט לכניסה: ${t}`,
    tryIt: '👀 כך האורח יראה את זה', noTables: 'עוד לא קבעתם שולחנות. בלי שולחנות האורח רק יסומן שהגיע.',
    here: '✓ הגיע/ה', notHere: 'עוד לא הגיע/ה', still: n => `עוד לא הגיעו (${n}):`,
    signHead: 'ברוכים הבאים!', signText: 'סרקו עם מצלמת הטלפון ומצאו את השולחן שלכם', signHelp: 'אין לכם טלפון ביד? אפשר לשאול בכניסה.',
    wait: 'רגע, מחפשים אתכם…', welcome: n => `ברוכים הבאים, ${n}!`, table: 'השולחן שלכם', people: n => n === 1 ? 'מקום אחד שמור לכם' : `${n} מקומות שמורים לכם`,
    noTable: 'רשמנו שהגעתם. את מספר השולחן יגידו לכם בכניסה.', enjoy: 'תיהנו! 🎉', ask: 'מצאו את השולחן שלכם', nameLabel: 'השם שאישרתם איתו הגעה', namePh: 'למשל: משפחת כהן',
    find: 'חיפוש', notFound: 'לא מצאנו את השם הזה. נסו כמו שכתבתם באישור ההגעה, או שאלו בכניסה.', many: 'יש כמה תשובות שמתחילות כך. כתבו את השם המלא.', other: 'חיפוש שם אחר', bad: 'הקוד הזה לא תקף יותר. שאלו בכניסה.',
  },
  en: {
    title: '📲 Entrance QR code', help: 'Print the sign and put it at the door. Guests scan it with their phone and see their table, and you see here who has arrived.',
    arrived: (n, all) => `${n} of ${all} people have arrived`, none: 'You will see here how many guests have arrived.', print: '🖨️ Entrance sign', printTitle: t => `Entrance sign: ${t}`,
    tryIt: '👀 What guests see', noTables: 'You have not set up tables yet. Without tables, guests are only marked as arrived.',
    here: '✓ Arrived', notHere: 'Not here yet', still: n => `Not here yet (${n}):`,
    signHead: 'Welcome!', signText: 'Scan with your phone camera to find your table', signHelp: 'No phone? Just ask at the door.',
    wait: 'One moment, looking for you…', welcome: n => `Welcome, ${n}!`, table: 'Your table', people: n => n === 1 ? 'One seat is saved for you' : `${n} seats are saved for you`,
    noTable: 'You are marked as arrived. Ask at the door for your table.', enjoy: 'Enjoy! 🎉', ask: 'Find your table', nameLabel: 'The name you replied with', namePh: 'e.g. The Miller family',
    find: 'Search', notFound: 'We could not find that name. Try it the way you wrote it in your reply, or ask at the door.', many: 'Several replies start like that. Please write the full name.', other: 'Search another name', bad: 'This code is no longer valid. Please ask at the door.',
  },
}

const useQr = (link, on) => {
  const [svg, setSvg] = useState('')
  useEffect(() => { if (!on) return; let live = true; import('qrcode').then(({ default: Q }) => Q.toString(link, { type: 'svg', margin: 1, color: { dark: '#111633', light: '#ffffff' } })).then(s => { if (live) setSvg(s) }).catch(() => {}); return () => { live = false } }, [link, on])
  return svg
}

export const arrivedPeople = (coming, marks) => coming.reduce((s, r) => s + (marks[r.id]?.arrived ? partySize(r) : 0), 0)

export function ArrivedButton({ on, onClick, site }) {
  const T = TEXT[site]
  return <button type="button" onClick={onClick} aria-pressed={on} className={`min-h-[40px] rounded-xl border-2 px-3 text-sm font-bold ${on ? 'border-sky-500 bg-sky-100 text-sky-900' : 'border-slate-200 bg-white text-slate-600'}`}>{on ? T.here : T.notHere}</button>
}

export function EntranceSection({ ev, coming, marks, link, site }) {
  const T = TEXT[site]
  const [printing, setPrinting] = useState(false)
  const doorLink = `${link}?door=${ev.door}`
  const svg = useQr(doorLink, printing)
  if (!ev.door) return null
  const all = coming.reduce((s, r) => s + partySize(r), 0), here = arrivedPeople(coming, marks)
  const still = coming.filter(r => !marks[r.id]?.arrived)
  return <section className={card} id="entrance">
    <h2 className="text-2xl font-bold">{T.title}</h2>
    <p className="mt-1 text-sm text-slate-600">{T.help}</p>
    {here > 0 ? <>
      <p className="mt-3 text-center text-xl font-black" role="status">{T.arrived(here, all)}</p>
      <div className="mt-2 h-3 overflow-hidden rounded-full bg-slate-100"><div className="h-full bg-sky-500" style={{ width: `${Math.round(here / Math.max(1, all) * 100)}%` }} /></div>
      {still.length > 0 && <details className="mt-2 text-sm"><summary className="cursor-pointer font-bold">{T.still(still.length)}</summary>{still.map(r => r.name).join(' · ')}</details>}
    </> : <p className="mt-3 text-sm font-bold">{T.none}</p>}
    {!(ev.extras?.tables > 0) && <p className="mt-2 text-sm text-slate-600">{T.noTables}</p>}
    <div className="mt-3 flex flex-wrap gap-2">
      <button type="button" onClick={() => setPrinting(true)} className={btnMain}>{T.print}</button>
      <a href={`${doorLink}&preview=1`} target="_blank" rel="noopener" className={btn}>{T.tryIt}</a>
    </div>
    {printing && <PrintPreview lang={site} title={T.printTitle(ev.title)} copies={false} onClose={() => setPrinting(false)}>
      <div className="buga-flow" data-own-qr="1" dir={site === 'en' ? 'ltr' : 'rtl'} style={{ textAlign: 'center' }}>
        <p style={{ fontSize: 24, margin: '24px 0 0' }}>{ev.title}</p>
        <h2 style={{ fontSize: 58, margin: '8px 0', fontWeight: 900 }}>{T.signHead}</h2>
        <p style={{ fontSize: 28, margin: '0 0 20px', fontWeight: 700 }}>{T.signText}</p>
        <div data-door-qr="1" style={{ width: 380, height: 380, margin: '0 auto' }} dangerouslySetInnerHTML={{ __html: svg }} />
        <p style={{ fontSize: 18, margin: '18px 0 0' }}>{T.signHelp}</p>
      </div>
    </PrintPreview>}
  </section>
}

// What a guest sees after the scan. `preview` (the organizer trying it) never looks anyone up by itself.
export function DoorPage({ ev, code, doorKey, site, preview }) {
  const T = TEXT[site]
  const [r, setR] = useState(null), [state, setState] = useState(preview ? 'ask' : 'wait'), [name, setName] = useState(''), [msg, setMsg] = useState('')
  const look = async who => {
    setMsg('')
    try {
      const found = await rsvpDb.door(code, doorKey, groupMemory.deviceToken('rsvp'), who)
      if (found?.found) { setR(found); setState('found') } else { setState('ask'); if (who) setMsg(found?.many ? T.many : T.notFound) }
    } catch (e) { setState('ask'); setMsg(e.code === 'not_owner' ? T.bad : T.notFound) }
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (!preview) look(null) }, [])
  return <div className="mx-auto max-w-md" dir={site === 'en' ? 'ltr' : 'rtl'}>
    <section className={`${card} text-center`}>
      <p className="font-bold text-slate-600">{ev.title}</p>
      {state === 'wait' && <p className="py-8 text-xl" role="status">{T.wait}</p>}
      {state === 'found' && <div role="status">
        <h1 className="mt-2 text-3xl font-black">{T.welcome(r.name)}</h1>
        {r.table ? <><p className="mt-5 text-lg font-bold">{T.table}</p><p className="text-8xl font-black text-rose-600">{r.table}</p><p className="mt-2 text-lg">{T.people(r.people)}</p></> : <p className="mt-5 text-xl font-bold">{T.noTable}</p>}
        <p className="mt-3 text-lg">{T.enjoy}</p>
        <button type="button" onClick={() => { setR(null); setState('ask') }} className="mt-6 text-sm font-bold text-slate-500 underline">{T.other}</button>
      </div>}
      {state === 'ask' && <form onSubmit={e => { e.preventDefault(); if (name.trim().length > 1) look(name) }}>
        <h1 className="mt-2 text-3xl font-black">🪑 {T.ask}</h1>
        <label className="mt-5 block font-bold">{T.nameLabel}<input className={`${input} mt-1 text-center text-xl`} value={name} maxLength={40} autoComplete="name" placeholder={T.namePh} onChange={e => setName(e.target.value)} /></label>
        {msg && <p className="mt-3 rounded-xl bg-amber-50 p-3 font-bold" role="alert">{msg}</p>}
        <button disabled={name.trim().length < 2} className={`${btnMain} mt-4 w-full`}>{T.find}</button>
      </form>}
    </section>
  </div>
}
