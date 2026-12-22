import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { rsvpDb, groupMemory } from '../../utils/groupDb'
import { rsvpTotals, missingInvitees } from '../../utils/groupTools'
import { arrivedPeople } from '../../pages/tools/group/RsvpEntrance'

// The couple's own RSVP events, live, on top of the wedding planner: replies, tables and arrivals in one place.
// Reads only events made (or opened with the organizer code) in this browser.
export default function RsvpLive() {
  const [rows, setRows] = useState([])
  useEffect(() => {
    let live = true
    const read = async () => {
      const own = groupMemory.owned('rsvp').slice(0, 5)
      const got = await Promise.all(own.map(async o => {
        try {
          const ev = await rsvpDb.host(o.code, o.token)
          const more = await rsvpDb.extrasGet(o.code, null, o.token)
          return ev.kind === 'kids' ? null : { ...ev, extras: more?.extras || {}, marks: more?.marks || {} }
        } catch { return null }
      }))
      if (live) setRows(got.filter(Boolean))
    }
    read()
    const t = setInterval(() => { if (document.visibilityState === 'visible' && groupMemory.owned('rsvp').length) read() }, 30000)
    return () => { live = false; clearInterval(t) }
  }, [])
  if (!rows.length) return null
  return <section className="mt-8 rounded-3xl border-2 border-[var(--border)] bg-emerald-50 p-5" aria-labelledby="live-title">
    <h2 id="live-title" className="m-0 text-center text-2xl font-bold">📊 מצב האישורים עכשיו</h2>
    {rows.map(ev => {
      const t = rsvpTotals(ev.responses), coming = ev.responses.filter(r => r.status !== 'no')
      const missing = missingInvitees(ev.invitees || [], ev.responses).length, seated = coming.filter(r => ev.marks[r.id]?.table).length
      const cells = [[t.people, 'אנשים מגיעים'], [t.maybe, 'תשובות אולי'], [t.no, 'תשובות לא'], [ev.invitees?.length ? missing : '—', 'עוד לא ענו'], [`${seated}/${coming.length}`, 'תשובות עם שולחן'], [arrivedPeople(coming, ev.marks), 'כבר הגיעו']]
      return <div key={ev.code} className="mt-4 rounded-2xl bg-white p-4">
        <h3 className="m-0 text-xl font-bold">{ev.title}</h3>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center sm:grid-cols-6">{cells.map(([n, label]) => <div key={label} className="rounded-xl bg-slate-50 p-2"><b className="block text-2xl">{n}</b><span className="text-xs">{label}</span></div>)}</div>
        <p className="mt-3 mb-0 flex flex-wrap justify-center gap-x-5 gap-y-1 font-bold"><Link className="underline" to={`/r/${ev.code}`}>לניהול האישורים והשולחנות</Link><Link className="underline" to={`/r/${ev.code}#entrance`}>📲 קוד QR לכניסה</Link></p>
      </div>
    })}
  </section>
}
