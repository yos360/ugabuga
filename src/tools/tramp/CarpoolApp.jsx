// בוגה טרמפ: לוח הסעות על קישור אחד (owner, 22.12.2026; thinkabara's CapyPool with this site's own Hebrew). mode "create" = the maker, "week" = the shared page,
// The rules live in plan.js, the server side in functions/api/group/carpool.js.
import { useCallback, useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { call, codeFromUrl, ConfirmDialog, copyText, ErrorPanel, errorText, formatDate, LinkQr, Loading, memory, MyItems, newToken, OrganizerTools, origin, secretFromHash, ShareButtons, shortDate, Stepper, usePolling, useToast } from './kit'
import PrintPreview from '../../components/ui/PrintPreview'
import CarpoolArt from './CarpoolArt.jsx'
import { TYPES, DAY_NAMES, DAY_SHORT, COLORS, MAX_FAMILIES, addDays, assign, canDrive, clock, countDrives, dateOf, drivesOf, icsOf, kidName, kidsCount, legOf, localToday, weekday, weekStart } from './plan.js'
import './carpool.css'

const saveIcs = text => { const u = URL.createObjectURL(new Blob([text], { type: 'text/calendar' })), a = Object.assign(document.createElement('a'), { href: u, download: 'ההסעות שלי.ics' }); document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000) }
const KIND = 'carpool', href = c => `/tools/hasaot/week?c=${c}`
const ERR = { bad_dates: 'בדקו את היום הראשון ואת משך הלוח.', no_days: 'בחרו לפחות יום אחד ושעה אחת.', two_families: 'צריך לפחות שתי משפחות.', no_address: 'כדי לשמור על הילדים לא כותבים כאן כתובת. שם המקום מספיק.', pick_family: 'קודם בחרו איזו משפחה אתם.', slot_full: 'מישהו כבר לקח את ההסעה הזאת. תודה בכל זאת!', not_yours: 'ההסעה הזאת כבר של משפחה אחרת.' }
const err = e => ERR[e.code] || errorText(e.code)
const color = (sh, id) => COLORS[Math.max(0, sh.fams.findIndex(f => f.id === id)) % COLORS.length]
const nameOf = (sh, id) => sh.fams.find(f => f.id === id)?.name || ''
const T = sh => TYPES[sh.type] || TYPES.other
const legName = (sh, k) => (legOf(k) === 't' ? T(sh).there : T(sh).home)
const legTime = (sh, k) => clock(legOf(k) === 't' ? sh.to : sh.back)
const LENGTHS = [[1, 'שבוע אחד'], [2, 'שבועיים'], [4, '4 שבועות'], [8, 'חודשיים'], [13, 'שלושה חודשים'], [20, 'מחצית (20 שבועות)'], [40, 'שנת לימודים (40 שבועות)']]
const blankFam = () => ({ id: newToken().replace(/[^a-z0-9]/g, '').slice(0, 6), name: '', kids: '', seats: 4, cant: [], drives: true })
const firstDay = days => { let d = addDays(localToday(), 1); for (let i = 0; i < 7 && !days.includes(weekday(d)); i++) d = addDays(d, 1); return d }

function toSheet(f) {
  return { ...f, title: f.title.trim() || T(f).title, to: f.useTo ? f.to : '', back: f.useBack ? f.back : '', same: f.same && f.useTo && f.useBack,
    fams: f.fams.filter(x => x.name.trim()).map(x => ({ ...x, name: x.name.trim(), kids: x.kids.split(/[,;\n]+/).map(kidName).filter(Boolean) })) }
}
const fromType = type => { const t = TYPES[type], start = firstDay(t.days); return { type, days: t.days, to: t.to, back: t.back, useTo: true, useBack: true, same: t.same, start, end: addDays(start, 27) } }

// ---------- the form (new schedule and edit) ----------
function Form({ initial, onSubmit, busy, error, editing }) {
  const [f, setF] = useState(initial)
  const set = p => setF(x => ({ ...x, ...p }))
  const setFam = (i, p) => setF(x => ({ ...x, fams: x.fams.map((y, j) => (j === i ? { ...y, ...p } : y)) }))
  useEffect(() => { if (!editing) memory.set('carpool-draft', f) }, [f, editing])
  const sh = useMemo(() => { const s = toSheet(f); return { ...s, d: s.fams.length > 1 && s.days.length && (s.to || s.back) ? assign(s, editing ? f.keep : {}) : {} } }, [f, editing])
  const weeks = Math.round((Date.parse(f.end) - Date.parse(f.start) + 86400000) / 604800000), known = LENGTHS.some(([n]) => addDays(f.start, n * 7 - 1) === f.end)
  const kids = kidsCount(sh), small = sh.fams.filter(x => x.drives !== false && x.seats < kids && x.seats > 0), stuck = Object.values(sh.d).filter(v => !v).length
  return <form className="cp-make" onSubmit={e => { e.preventDefault(); onSubmit(sh) }}>
    <div>
      <section className="cp-box"><div className="cp-step"><b>1</b><h2>לאן ומתי</h2></div>
        <div className="cp-chips" role="group" aria-label="לאן מסיעים?">{Object.entries(TYPES).map(([k, t]) => <button key={k} type="button" className="cp-chip" aria-pressed={f.type === k} onClick={() => set(editing ? { type: k } : fromType(k))}>{t.icon} {t.label}</button>)}</div>
        <div className="cp-row" style={{ marginTop: 14 }}>
          <label className="f">שם הלוח<input id="cp-title" value={f.title} maxLength={60} placeholder={T(f).title} onChange={e => set({ title: e.target.value })} /></label>
          <label className="f">לאן נוסעים <span>(בלי כתובת)</span><input id="cp-place" value={f.place} maxLength={60} placeholder="בית ספר רבין" onChange={e => set({ place: e.target.value })} /></label>
        </div>
        <p style={{ fontWeight: 700, margin: '14px 0 6px' }}>באילו ימים?</p>
        <div className="cp-chips">{DAY_NAMES.map((d, i) => <button key={d} type="button" className="cp-chip sm" aria-pressed={f.days.includes(i)} onClick={() => set({ days: f.days.includes(i) ? f.days.filter(x => x !== i) : [...f.days, i].sort() })}>{DAY_SHORT[i]}</button>)}</div>
        <div className="cp-row" style={{ marginTop: 14 }}>
          {[['useTo', 'to', 'הסעה ' + T(f).there], ['useBack', 'back', 'הסעה ' + T(f).home]].map(([u, k, l]) => <div key={k}><label className="flex min-h-[44px] items-center gap-2 font-bold"><input type="checkbox" className="h-6 w-6" checked={f[u]} onChange={e => set({ [u]: e.target.checked })} />{l}</label>{f[u] && <input type="time" aria-label={'שעה: ' + l} value={f[k]} onChange={e => set({ [k]: e.target.value })} />}</div>)}
        </div>
        {f.useTo && f.useBack && <label className="mt-2 flex min-h-[44px] items-center gap-2"><input type="checkbox" className="h-6 w-6" checked={f.same} onChange={e => set({ same: e.target.checked })} />אותה משפחה מסיעה הלוך וחזור</label>}
        <div className="cp-row" style={{ marginTop: 10 }}>
          <label className="f">היום הראשון<input type="date" required value={f.start} onChange={e => e.target.value && set({ start: e.target.value, end: addDays(e.target.value, Math.max(1, weeks) * 7 - 1) })} /></label>
          <label className="f">לכמה זמן?<select value={known ? weeks : 'x'} onChange={e => set({ end: addDays(f.start, +e.target.value * 7 - 1) })}>{!known && <option value="x">עד {shortDate(f.end)}</option>}{LENGTHS.map(([n, l]) => <option key={n} value={n}>{l}</option>)}</select></label>
        </div>
        <details style={{ marginTop: 12 }}><summary className="min-h-[36px] font-bold text-[#11806b]">ימי חופש והערה</summary>
          <DaysOff off={f.off} onChange={off => set({ off })} />
          <label className="f" style={{ marginTop: 10 }}>הערה לכולם<textarea value={f.note} maxLength={300} rows={2} placeholder="להיות מוכנים חמש דקות לפני. לנועה צריך בוסטר." onChange={e => set({ note: e.target.value })} /></label></details>
      </section>
      <section className="cp-box"><div className="cp-step"><b>2</b><h2>המשפחות</h2></div>
        <p style={{ color: '#6e5a48' }}>{editing ? '' : 'מתחילים מהמשפחה שלכם. '}רק שמות פרטיים של הילדים. לא מבקשים כתובת, טלפון או מייל.</p>
        {f.fams.map((x, i) => <div key={x.id} className="cp-fam" style={{ '--c': COLORS[i % COLORS.length] }}>
          <div className="cp-row"><label className="f">{i === 0 && !editing ? 'המשפחה שלכם' : `משפחה ${i + 1}`}<input id={`cp-fam-${i}`} value={x.name} maxLength={30} placeholder={['כהן', 'לוי', 'אמא של נועה', 'מזרחי'][i % 4]} onChange={e => setFam(i, { name: e.target.value })} /></label>
            <label className="f">הילדים שנוסעים <span>(שם פרטי)</span><input value={x.kids} maxLength={90} placeholder={['איתי, מאיה', 'יונתן', 'נועה', 'אורי'][i % 4]} onChange={e => setFam(i, { kids: e.target.value })} /></label></div>
          <details><summary>מקומות ברכב, וימים שלא יכולים{x.drives === false ? ' · לא מסיעים' : x.cant.length ? ` · ${x.cant.length} חסומים` : ''}</summary>
            <label className="flex min-h-[44px] items-center gap-2"><input type="checkbox" className="h-6 w-6" checked={x.drives !== false} onChange={e => setFam(i, { drives: e.target.checked })} />המשפחה הזאת יכולה להסיע</label>
            {x.drives !== false && <><Stepper label="כמה ילדים נכנסים לרכב" value={x.seats} min={1} max={12} onChange={seats => setFam(i, { seats })} />
              <p style={{ margin: '10px 0 6px', fontWeight: 700 }}>לחצו על מה שלא מתאים להם:</p>
              <div className="cp-chips">{f.days.flatMap(d => [['t', f.useTo, T(f).there], ['b', f.useBack, T(f).home]].filter(l => l[1]).map(([l, , n]) => { const k = d + l, on = x.cant.includes(k); return <button key={k} type="button" className="cp-chip sm" aria-pressed={on} style={on ? { background: '#c92a2a', borderColor: '#c92a2a' } : null} onClick={() => setFam(i, { cant: on ? x.cant.filter(c => c !== k) : [...x.cant, k] })}>{on ? '✕ ' : ''}{DAY_SHORT[d]} {n}</button> }))}</div></>}
            {f.fams.length > 2 && <button type="button" className="mt-3 min-h-[44px] font-bold text-rose-700 underline" onClick={() => set({ fams: f.fams.filter((_, j) => j !== i) })}>הסרת המשפחה</button>}
          </details></div>)}
        {f.fams.length < MAX_FAMILIES && <button type="button" className="cp-btn" style={{ marginTop: 12 }} onClick={() => set({ fams: [...f.fams, blankFam()] })}>＋ עוד משפחה</button>}
      </section>
    </div>
    <aside className="cp-side cp-box"><div className="cp-step"><b>3</b><h2>{editing ? 'שמירת השינויים' : 'הלוח שלכם'}</h2></div>
      {sh.fams.length > 1 ? <><Mini sh={sh} /><Turns sh={sh} /></> : <p>כתבו שתי משפחות, והתורות יופיעו כאן בחלוקה הוגנת.</p>}
      {small.length > 0 && kids > 0 && <p className="cp-warn">🚗 יש {kids} ילדים בהסעה, ואין מקום לכולם אצל {small.map(x => x.name).join(', ')}. אולי עדיף שני רכבים, או שני לוחות קטנים.</p>}
      {stuck > 0 && <p className="cp-warn">{stuck === 1 ? 'להסעה אחת' : `ל־${stuck} הסעות`} אין עדיין נהג. בלוח יופיע שם ״צריך נהג״.</p>}
      {error && <p className="cp-err" role="alert">{error}</p>}
      <button className="cp-main" style={{ marginTop: 14 }} disabled={busy || sh.fams.length < 2}>{busy ? 'שומרים…' : editing ? 'שמירת השינויים' : 'יוצרים את הלוח ומקבלים קישור'}</button>
      {!editing && <p style={{ marginTop: 8, fontSize: 15, color: '#6e5a48' }}>בחינם, בלי אפליקציה ובלי הרשמה לאף אחד. אפשר לשנות הכול גם אחר כך.</p>}
    </aside>
  </form>
}
function DaysOff({ off, onChange }) {
  const [d, setD] = useState('')
  return <div style={{ marginTop: 8 }}><p style={{ fontWeight: 700 }}>אין לימודים, אין חוג:</p><div className="flex gap-2"><input type="date" aria-label="יום חופש" value={d} onChange={e => setD(e.target.value)} /><button type="button" className="cp-btn" style={{ marginTop: 4 }} disabled={!d} onClick={() => { onChange([...new Set([...off, d])].sort()); setD('') }}>הוספה</button></div>
    <div className="cp-chips" style={{ marginTop: 8 }}>{off.map(x => <button key={x} type="button" className="cp-chip sm" aria-label={`הסרת ${shortDate(x)}`} onClick={() => onChange(off.filter(y => y !== x))}>{shortDate(x)} ✕</button>)}</div></div>
}
function Mini({ sh }) {
  const keys = drivesOf(sh), dates = [...new Set(keys.map(dateOf))].slice(0, 6)
  return <div>{dates.map(d => <div key={d} className="flex items-center gap-2 border-b border-[#f1e7da] py-2 text-[16px]"><b className="w-24 flex-none">{shortDate(d)}</b><span className="flex flex-1 flex-wrap gap-2">{keys.filter(k => dateOf(k) === d).map(k => <span key={k} className="rounded-lg px-2 py-0.5 font-bold text-white" style={{ background: sh.d[k] ? color(sh, sh.d[k]) : '#c92a2a' }}>{legOf(k) === 't' ? 'הלוך:' : 'חזור:'} {nameOf(sh, sh.d[k]) || 'פנוי'}</span>)}</span></div>)}
    <p style={{ fontSize: 15, marginTop: 6, color: '#6e5a48' }}>בסך הכול {keys.length} הסעות.</p></div>
}
function Turns({ sh }) {
  const n = countDrives(sh), top = Math.max(1, ...Object.values(n))
  return <div style={{ marginTop: 14 }}><h3 className="text-lg font-black">חלוקה הוגנת</h3>{sh.fams.map(f => <div key={f.id} className="cp-turn" style={{ '--c': color(sh, f.id) }}><span>{f.name}</span><i style={{ width: `${100 * n[f.id] / top}%` }} /><span>{f.drives === false && !n[f.id] ? 'רק נוסעים' : n[f.id]}</span></div>)}</div>
}

function Create({ start = 'school' }) {
  const [busy, setBusy] = useState(false), [error, setError] = useState('')
  const [initial] = useState(() => { const d = memory.get('carpool-draft', null), base = { title: '', place: '', note: '', off: [], ...fromType(TYPES[start] ? start : 'school'), fams: [blankFam(), blankFam(), blankFam()] }; return d?.fams?.length > 1 && d.start >= localToday() ? { ...base, ...d } : base })
  const submit = async sh => {
    setBusy(true); setError('')
    try {
      const owner = newToken(), { code } = await call(KIND, 'create', { owner, device: memory.deviceToken(KIND), sheet: sh })
      memory.rememberOwned(KIND, code, owner, sh.title); memory.set('carpool-draft', null)
      location.href = href(code)
    } catch (e) { setError(err(e)); setBusy(false) }
  }
  return <div className="cp" dir="rtl"><CarpoolArt /><MyItems items={memory.owned(KIND)} href={x => href(x.code)} label="הלוחות שלכם במכשיר הזה" /><div style={{ height: 16 }} /><Form initial={initial} onSubmit={submit} busy={busy} error={error} /></div>
}

// ---------- the shared week ----------
function Dialog({ title, onClose, children }) {
  useEffect(() => { const k = e => e.key === 'Escape' && onClose(); document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k) }, [onClose])
  return createPortal(<div className="cp" dir="rtl"><div className="cp-dlg" onClick={onClose}><div role="dialog" aria-modal="true" aria-label={title} onClick={e => e.stopPropagation()}><div className="flex items-start justify-between gap-3"><h2>{title}</h2><button type="button" autoFocus onClick={onClose} aria-label="סגירה" className="grid h-11 w-11 flex-none place-items-center rounded-full border-2 border-slate-300 text-xl font-bold">✕</button></div>{children}</div></div></div>, document.body)
}
function Drive({ sh, k, me, owner, act, link, show, onClose }) {
  const [step, setStep] = useState(''), [note, setNote] = useState(sh.notes[k] || ''), [busy, setBusy] = useState(false)
  const who = sh.d[k], mine = who && who === me, today = localToday(), past = dateOf(k) < today
  const run = async (a, args, done) => { setBusy(true); const ok = await act(a, { key: k, ...args }); setBusy(false); if (ok) (done || onClose)() }
  const when = `${shortDate(dateOf(k))}, ${legName(sh, k)}, בשעה ${legTime(sh, k)}`, ask = `🚗 צריך נהג: ${sh.title}, ${when}. מי יכול?`
  const riders = sh.fams.filter(f => f.kids.length && !(sh.out[k] || []).includes(f.id)), others = drivesOf(sh).filter(x => dateOf(x) >= today && x !== k && sh.d[x] && sh.d[x] !== me && canDrive(sh.fams.find(f => f.id === me) || {}, x)).slice(0, 24)
  return <Dialog title={`${shortDate(dateOf(k))} · ${legName(sh, k)}`} onClose={onClose}>
    <p style={{ fontSize: 20, marginTop: 4 }}>{legTime(sh, k)} · {who ? <b style={{ color: color(sh, who) }}>מסיעים: {nameOf(sh, who)}{mine ? ' (אתם)' : ''}</b> : <b style={{ color: '#c92a2a' }}>צריך נהג</b>}</p>
    {sh.notes[k] && <p className="cp-warn">💬 {sh.notes[k]}</p>}
    {riders.length > 0 && <p style={{ marginTop: 8 }}><b>ברכב:</b> {riders.flatMap(f => f.kids).join(', ')}</p>}
    {past ? <p style={{ marginTop: 10 }}>ההסעה הזאת כבר הייתה.</p> : step === 'ask' ? <><p style={{ margin: '12px 0 8px' }}>ההסעה פנויה עכשיו. ספרו לקבוצה, כדי שמישהו ייקח אותה:</p><ShareButtons text={ask} link={link} subject="צריך נהג" show={show} /></>
      : step === 'swap' ? <><p style={{ marginTop: 12, fontWeight: 700 }}>עם איזו הסעה להחליף?</p>{others.length ? others.map(x => <button key={x} type="button" className="cp-btn" disabled={busy} onClick={() => run('swap', { other: x })}>{shortDate(dateOf(x))} · {legName(sh, x)} · {nameOf(sh, sh.d[x])}</button>) : <p>אין כרגע הסעה אחרת להחליף איתה.</p>}</>
        : <>
          {!me && <p className="cp-warn">בחרו למעלה איזו משפחה אתם, ואז אפשר לקחת הסעה, לוותר או להחליף.</p>}
          {me && !who && <button type="button" className="cp-btn go" disabled={busy} onClick={() => run('take')}>🙌 אנחנו ניקח</button>}
          {mine && <><button type="button" className="cp-btn red" disabled={busy} onClick={() => run('drop', {}, () => setStep('ask'))}>אנחנו לא יכולים</button><button type="button" className="cp-btn" onClick={() => setStep('swap')}>🔁 להציע החלפה</button>
            <form onSubmit={e => { e.preventDefault(); run('note', { text: note }) }} style={{ marginTop: 14 }}><label className="f">הודעה להסעה הזאת<input value={note} maxLength={80} placeholder="מאחרים בעשר דקות" onChange={e => setNote(e.target.value)} /></label>{note !== (sh.notes[k] || '') && <button className="cp-btn go" disabled={busy}>שמירת ההודעה</button>}</form></>}
          {me && sh.fams.find(f => f.id === me)?.kids.length > 0 && ((sh.out[k] || []).includes(me) ? <button type="button" className="cp-btn" disabled={busy} onClick={() => run('ride', { on: true })}>הילדים שלנו בכל זאת נוסעים</button> : <button type="button" className="cp-btn" disabled={busy} onClick={() => run('ride', { on: false })}>הילדים שלנו לא נוסעים הפעם</button>)}
          {!who && <><p style={{ margin: '14px 0 8px', fontWeight: 700 }}>לשאול את הקבוצה:</p><ShareButtons text={ask} link={link} subject="צריך נהג" show={show} /></>}
          {owner && <label className="f" style={{ marginTop: 14 }}>למארגנים: לתת את ההסעה ל<select value={who || ''} disabled={busy} onChange={e => run('set', { fam: e.target.value })}><option value="">אף אחד עדיין (פנוי)</option>{sh.fams.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}</select></label>}
        </>}
  </Dialog>
}
function PrintSheets({ sh, weeks, big }) {
  const pages = []; for (let i = 0; i < weeks.length; i += big ? 1 : 6) pages.push(weeks.slice(i, i + (big ? 1 : 6)))
  const legs = ['t', 'b'].filter(l => (l === 't' ? sh.to : sh.back)), off = new Set(sh.off)
  return pages.map((ws, p) => <div key={p} className="buga-a4 cp-print"><h1>🚗 {sh.title}</h1><p>{[sh.place, sh.to && `${T(sh).there} ${clock(sh.to)}`, sh.back && `${T(sh).home} ${clock(sh.back)}`].filter(Boolean).join(' · ')}</p>
    {big ? <table className="big"><thead><tr><th>יום</th>{legs.map(l => <th key={l}>{l === 't' ? T(sh).there : T(sh).home}</th>)}</tr></thead><tbody>{sh.days.map(d => addDays(ws[0], d)).filter(d => d >= sh.start && d <= sh.end).map(d => <tr key={d}><th>{formatDate(d, { weekday: 'long', day: 'numeric', month: 'numeric' })}</th>{legs.map(l => <td key={l}>{off.has(d) ? 'חופש' : <><b>{nameOf(sh, sh.d[d + l]) || '________'}</b>{sh.notes[d + l]}</>}</td>)}</tr>)}</tbody></table>
      : <table><thead><tr>{sh.days.map(d => <th key={d}>{DAY_NAMES[d]}</th>)}</tr></thead><tbody>{ws.map(w => <tr key={w}>{sh.days.map(n => { const d = addDays(w, n); return <td key={n}>{d < sh.start || d > sh.end ? '' : <>{shortDate(d).split(', ')[1]}{off.has(d) ? <b>חופש</b> : legs.map(l => <span key={l}><b>{nameOf(sh, sh.d[d + l]) || '______'}</b>{legs.length > 1 ? (l === 't' ? T(sh).there : T(sh).home) : ''}</span>)}</>}</td> })}</tr>)}</tbody></table>}
    {sh.note && <p style={{ marginTop: 14 }}><b>הערה:</b> {sh.note}</p>}<p style={{ marginTop: 14 }}>הוכן בחינם בבוגה טרמפ · ugabuga.co.il/tools/hasaot</p></div>)
}
function Week() {
  const [code] = useState(codeFromUrl), [sh, setSh] = useState(null), [bad, setBad] = useState(''), [toast, show] = useToast()
  const [open, setOpen] = useState(''), [week, setWeek] = useState(''), [edit, setEdit] = useState(false), [print, setPrint] = useState(''), [del, setDel] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState(''), [pick, setPick] = useState(false), [redo, setRedo] = useState(false)
  const [owner] = useState(() => { if (!code) return null; const s = secretFromHash(KIND, code); return s || memory.ownerToken(KIND, code) }), device = useMemo(() => memory.deviceToken(KIND), [])
  const load = useCallback(async () => { if (!code) { setBad('not_found'); return } try { const r = await call(KIND, 'get', { code, owner, device }); setSh(r.sheet); setBad('') } catch (e) { setBad(b => b || e.code) } }, [code, owner, device])
  useEffect(() => { load() }, [load])
  usePolling(load, 20000, Boolean(sh) && !edit && !open)
  useEffect(() => { if (sh && !week) { const t = localToday(); setWeek(weekStart(t < sh.start ? sh.start : t > sh.end ? sh.end : t)) } }, [sh, week])
  const act = useCallback(async (a, args) => { try { const r = await call(KIND, a, { code, owner, device, ...args }); setSh(r.sheet); return true } catch (e) { show(err(e), 'err'); if (e.code !== 'network') load(); return false } }, [code, owner, device, show, load])
  if (!sh) return <div className="cp" dir="rtl">{bad ? <ErrorPanel code={bad} text={bad === 'not_found' ? 'לא מצאנו את הלוח. אולי הקישור נחתך, או שהלוח הסתיים ונמחק.' : ''} home="/tools/hasaot" homeLabel="ליצירת לוח הסעות" /> : <Loading text="פותחים את הלוח…" />}</div>
  if (!week) return null
  const link = origin() + href(code), today = localToday(), me = sh.me, keys = drivesOf(sh), legsOf = d => keys.filter(k => dateOf(k) === d)
  if (edit) {
    const initial = { ...sh, useTo: Boolean(sh.to), useBack: Boolean(sh.back), to: sh.to || T(sh).to, back: sh.back || T(sh).back, fams: sh.fams.map(f => ({ ...f, kids: f.kids.join(', '), drives: f.drives !== false })), keep: sh.d }
    const save = async s => { setBusy(true); setError(''); try { const r = await call(KIND, 'update', { code, owner, device, sheet: s, redo, from: today }); setSh(r.sheet); setEdit(false); setRedo(false); setWeek(''); show('נשמר ✓') } catch (e) { setError(err(e)) } setBusy(false) }
    return <div className="cp" dir="rtl">{toast}<button type="button" className="cp-btn" onClick={() => setEdit(false)}>חזרה בלי לשמור</button><h1 className="my-4 text-3xl font-black">שינוי הלוח</h1>
      <label className="mb-4 flex min-h-[48px] items-center gap-3 rounded-xl bg-[#fff3bf] px-4 py-2"><input type="checkbox" className="h-6 w-6 flex-none" checked={redo} onChange={e => setRedo(e.target.checked)} /><span><b>לחלק מחדש את כל התורות מהיום.</b> בלי הסימון, מה שכבר נקבע נשאר.</span></label>
      <Form initial={initial} onSubmit={save} busy={busy} error={error} editing /></div>
  }
  const nextDate = [...new Set(keys.map(dateOf))].find(d => d >= today), need = keys.filter(k => dateOf(k) >= today && !sh.d[k]), asks = sh.swaps.filter(s => s.to === me && dateOf(s.a) >= today && dateOf(s.b) >= today), sent = sh.swaps.filter(s => s.from === me), days = sh.days.map(d => addDays(week, d)).filter(d => d >= sh.start && d <= sh.end), minW = weekStart(sh.start), maxW = weekStart(sh.end), myNext = me ? keys.filter(k => dateOf(k) >= today && sh.d[k] === me) : []
  const allWeeks = []; for (let w = minW; w <= maxW; w = addDays(w, 7)) allWeeks.push(w)
  const Leg = ({ k }) => { const w = sh.d[k], out = (sh.out[k] || []).flatMap(id => sh.fams.find(f => f.id === id)?.kids || []); return <button type="button" className={`cp-leg ${w ? '' : 'open'} ${w && w === me ? 'mine' : ''}`} style={{ '--c': w ? color(sh, w) : '#c92a2a' }} onClick={() => setOpen(k)}><small>{legName(sh, k)} · {legTime(sh, k)}</small><b>{w ? nameOf(sh, w) : 'צריך נהג'}</b>{sh.notes[k] && <small>💬 {sh.notes[k]}</small>}{out.length > 0 && <small>לא נוסעים: {out.join(', ')}</small>}</button> }
  return <div className="cp" dir="rtl">{toast}
    <h1 className="text-3xl font-black" style={{ textAlign: 'center' }}>{T(sh).icon} {sh.title}</h1>
    {(sh.place || sh.note) && <p style={{ textAlign: 'center', margin: '4px 0 0' }}>{sh.place}{sh.place && sh.note ? ' · ' : ''}{sh.note}</p>}
    {(!me || pick) ? <section className="cp-box" style={{ margin: '16px 0' }}><h2>איזו משפחה אתם?</h2><p>לוחצים פעם אחת, והטלפון זוכר.</p><div className="cp-chips" style={{ marginTop: 10 }}>{sh.fams.map(f => <button key={f.id} type="button" className="cp-chip" style={{ background: color(sh, f.id), borderColor: color(sh, f.id), color: '#fff' }} onClick={async () => { if (await act('me', { fam: f.id })) setPick(false) }}>{f.name}</button>)}</div></section>
      : <p style={{ textAlign: 'center', margin: '8px 0 16px' }}>אתם <b style={{ color: color(sh, me) }}>{nameOf(sh, me)}</b>. <button type="button" className="underline" onClick={() => setPick(true)}>לא אתם?</button></p>}
    {asks.map(s => <section key={s.id} className="cp-box" style={{ marginBottom: 14, borderColor: '#f28c28' }}><h2>🔁 {nameOf(sh, s.from)} מבקשים להחליף</h2><p style={{ margin: '6px 0 10px' }}>אתם תסיעו ב<b>{shortDate(dateOf(s.a))}, {legName(sh, s.a)}</b>, והם יסיעו ב<b>{shortDate(dateOf(s.b))}, {legName(sh, s.b)}</b>.</p><div className="cp-chips"><button type="button" className="cp-btn go" onClick={() => act('answer', { swap: s.id, yes: true })}>כן, מחליפים</button><button type="button" className="cp-btn" onClick={() => act('answer', { swap: s.id })}>לא מתאים</button></div></section>)}
    {nextDate ? <section className="cp-now"><h2>{nextDate === today ? 'היום' : nextDate === addDays(today, 1) ? 'מחר' : 'ההסעה הבאה'} · {formatDate(nextDate)}</h2><div className="legs">{legsOf(nextDate).map(k => <button key={k} type="button" className={`leg ${sh.d[k] ? '' : 'open'}`} style={{ '--c': sh.d[k] ? color(sh, sh.d[k]) : '#c92a2a' }} onClick={() => setOpen(k)}>{legName(sh, k)} · {legTime(sh, k)}<b>{sh.d[k] ? `${nameOf(sh, sh.d[k])}${sh.d[k] === me ? ' (אתם)' : ''}` : 'צריך נהג'}</b>{sh.notes[k] && <span>💬 {sh.notes[k]}</span>}</button>)}</div></section> : <p className="cp-warn">הלוח הסתיים. {sh.owner ? 'לחצו על ״שינוי הלוח״ כדי להוסיף שבועות.' : 'בקשו מהמארגנים להוסיף שבועות.'}</p>}
    {need.length > 0 && <section className="cp-box" style={{ marginTop: 14, borderColor: '#c92a2a' }}><h2 style={{ color: '#c92a2a' }}>{need.length === 1 ? 'להסעה אחת צריך נהג' : `ל־${need.length} הסעות צריך נהג`}</h2><div className="cp-chips" style={{ marginTop: 10 }}>{need.slice(0, 4).map(k => <button key={k} type="button" className="cp-btn red" onClick={() => setOpen(k)}>{shortDate(dateOf(k))} · {legName(sh, k)}</button>)}</div></section>}
    <div className="cp-nav"><button type="button" className="cp-btn" disabled={week <= minW} style={week <= minW ? { opacity: .35 } : null} onClick={() => setWeek(addDays(week, -7))} aria-label="השבוע הקודם">›</button><h2>{week === weekStart(today) ? 'השבוע' : week === weekStart(addDays(today, 7)) ? 'השבוע הבא' : `השבוע של ${formatDate(days[0] || week, { month: 'long', day: 'numeric' })}`}</h2><button type="button" className="cp-btn" disabled={week >= maxW} style={week >= maxW ? { opacity: .35 } : null} onClick={() => setWeek(addDays(week, 7))} aria-label="השבוע הבא">‹</button></div>
    <div className="cp-week" style={{ '--n': Math.max(1, days.length) }}>{days.map(d => <div key={d} className={`cp-day ${d === today ? 'today' : d < today ? 'past' : ''}`}><h3>{formatDate(d, { weekday: 'long', day: 'numeric', month: 'numeric' })}</h3>{legsOf(d).length ? legsOf(d).map(k => <Leg key={k} k={k} />) : <p style={{ padding: 6 }}>חופש 🎉</p>}</div>)}</div>
    <div className="cp-chips" style={{ marginTop: 16 }}><button type="button" className="cp-btn" onClick={() => setPrint('week')}>🖨️ הדפסת השבוע</button><button type="button" className="cp-btn" onClick={() => setPrint('all')}>🖨️ הדפסת כל השבועות</button>{myNext.length > 0 && <button type="button" className="cp-btn" onClick={() => saveIcs(icsOf(sh, me, code, link))}>📅 ההסעות שלי ליומן</button>}</div>
    {sent.length > 0 && <p className="cp-warn">מחכים לתשובה: {sent.map(s => <span key={s.id}>{shortDate(dateOf(s.a))} במקום {shortDate(dateOf(s.b))}, עם {nameOf(sh, s.to)} <button type="button" className="underline" onClick={() => act('answer', { swap: s.id })}>ביטול ההצעה</button> </span>)}</p>}
    <div className="cp-make" style={{ marginTop: 20 }}><section className="cp-box"><Turns sh={sh} /><p style={{ marginTop: 10, fontSize: 15, color: '#6e5a48' }}>סופרים את כל ההסעות בלוח. מי שלוקח הסעה פנויה, הפס שלו גדל.</p></section>
      <section className="cp-box"><h2>שולחים למשפחות</h2><p style={{ margin: '6px 0 12px' }}>פותחים את הקישור, בוחרים את המשפחה, וזהו.</p><ShareButtons text={`🚗 ${sh.title}: מי מסיע ומתי. נכנסים ובוחרים את המשפחה שלכם:`} link={link} subject={sh.title} show={show} /><LinkQr link={link} /></section></div>
    {sh.owner && <section className="cp-box" style={{ marginTop: 18 }}><h2>למארגנים</h2><div className="cp-chips" style={{ marginTop: 10 }}><button type="button" className="cp-btn go" onClick={() => { setError(''); setEdit(true) }}>✏️ שינוי הלוח</button><a className="cp-btn no-underline" style={{ color: '#2a1d12' }} href="/tools/google-review-qr">⭐ הדפסת QR להמלצות בגוגל</a></div><OrganizerTools manageLink={`${link}#k=${owner}`} onDelete={() => setDel(true)} show={show} /></section>}
    <p style={{ marginTop: 18, fontSize: 15, color: '#6e5a48' }}>🔒 רק מי שקיבל את הקישור רואה את הדף, והוא לא מופיע בגוגל. נשמרים רק שמות פרטיים, והלוח נמחק אחרי שהוא מסתיים.</p>
    {open && <Drive key={open} sh={sh} k={open} me={me} owner={sh.owner} act={act} link={link} show={show} onClose={() => setOpen('')} />}
    {print && <PrintPreview title={sh.title} onClose={() => setPrint('')} copies={false}><PrintSheets sh={sh} big={print === 'week'} weeks={print === 'week' ? [week] : allWeeks} /></PrintPreview>}
    {del && <ConfirmDialog title="למחוק את הלוח?" text="הלוח ייעלם אצל כל המשפחות, ואי אפשר להחזיר אותו." yes="מחיקה" onClose={() => setDel(false)} onYes={async () => { try { await call(KIND, 'remove', { code, owner }); memory.forgetOwned(KIND, code); location.href = '/tools/hasaot' } catch (e) { show(err(e), 'err'); setDel(false) } }} />}
  </div>
}

export default function CarpoolApp({ mode = 'create', start }) { return mode === 'week' ? <Week /> : <Create start={start} /> }
