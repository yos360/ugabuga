import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { calendarPrintSelection } from '../../utils/calendarPrintSelection'
import PrintableShell, { Sheet, T, Choice, Field } from '../../components/printables/PrintableShell'
import { shrinkPhoto } from '../../utils/shrinkPhoto'
import { FitPhoto, PhotoControls, measurePhoto, photoText, PHOTO_START } from '../../components/printables/PhotoFit'
import { saveFile } from '../../utils/sharedSpaceApi'
import { buildIcs, eventsByDay, loadEvents, makeEvent, parseIcs, saveEvents, MAX_EVENTS, MAX_TITLE } from '../../utils/calendarEvents'
import { gematria, hebrewParts, holidayMap, dayKey, HEB_MONTHS, HEB_DAY_LETTERS, HEB_DAYS } from '../../utils/hebrewCalendar'

const COLORS = ['#ff8fab', '#ffb86b', '#ffd23f', '#9be38b', '#5ed3c6', '#6cb8ff', '#a98bff', '#ff8fab', '#ffb86b', '#ffd23f', '#9be38b', '#6cb8ff']

const PRESETS = {
  'calendar-2027': {
    path: '/printables/calendar-2027', start: [2027, 0], h1: 'לוח שנה 2027 להדפסה', emoji: '📅', year: 2027,
    seoTitle: 'לוח שנה 2027 להדפסה עם חגים ופרשת השבוע, בחינם',
    description: 'לוח שנה 2027 להדפסה בחינם, עברי ולועזי (תשפ״ז–תשפ״ח): כל חגי ישראל, פרשת השבוע בכל שבת ומקום לכתוב. דף לכל חודש או כל השנה בדף אחד, הדפסה או שמירה כ־PDF.',
    tableTitle: 'חגים ומועדים בשנת 2027',
    sub: 'ינואר עד דצמבר 2027, בחינם: תאריך עברי, חגי ישראל, פרשת השבוע ומקום לכתוב. מדפיסים או שומרים כ־PDF',
  },
  'calendar-2028': {
    path: '/printables/calendar-2028', start: [2028, 0], h1: 'לוח שנה 2028 להדפסה', emoji: '🗓️', year: 2028,
    seoTitle: 'לוח שנה 2028 עברי ולועזי — כל החגים, להדפסה בחינם',
    description: 'לוח שנה 2028 עברי ולועזי (תשפ״ח–תשפ״ט): טבלת כל החגים והמועדים עם התאריך והיום בשבוע, ראשי החודשים, ולוח להדפסה בחינם עם ימי ההולדת של המשפחה.',
    tableTitle: 'חגים ומועדים בשנת 2028',
    sub: 'ינואר עד דצמבר 2028 — עם תאריך עברי, חגים וימי ההולדת שלכם',
  },
  'school-year-5787': {
    path: '/printables/calendar-5787', start: [2026, 8], h1: 'לוח שנה תשפ״ז להדפסה', emoji: '🎒',
    seoTitle: 'לוח שנה תשפ״ז להדפסה — שנת הלימודים 2026–2027',
    description: 'לוח שנה עברי תשפ״ז לשנת הלימודים: ספטמבר 2026 עד אוגוסט 2027, עם תאריך עברי, כל החגים וחופשות — דף לכל חודש או דף שנתי. להדפסה בחינם.',
    sub: 'ספטמבר 2026 עד אוגוסט 2027 — שנת הלימודים, עם כל החגים',
    tableTitle: 'חגים ומועדים בשנת הלימודים תשפ״ז',
  },
}
const SIBLINGS = [{ href: '/printables/calendar-2027', label: '📅 לוח שנה 2027' }, { href: '/printables/calendar-2028', label: '🗓️ לוח שנה 2028' }, { href: '/printables/calendar-5787', label: '🎒 שנת הלימודים תשפ״ז' }]

const STICKERS = ['🎂', '🎉', '⭐', '❤️', '😀', '😍', '🥳', '🎈', '🎁', '✈️', '🏖️', '⚽', '🎵', '📚', '✏️', '🦷', '🩺', '🐶', '🌸', '☀️', '🌧️', '❄️', '🕎', '🍩', '🏕️', '👨‍👩‍👧']
const HEAD_ICONS = ['🌸', '☀️', '🍂', '❄️', '🌈', '🎈', '⭐', '❤️', '🦋', '🌻', '🍉', '🎒', '🕎', '🍎', '🐣', '🌊']

const monthDays = (y, m) => new Date(y, m + 1, 0).getDate()

// "טבת–שבט תשפ״ז" for the Hebrew months a Gregorian month spans.
function hebrewSpan(y, m) {
  const a = hebrewParts(new Date(y, m, 1)), b = hebrewParts(new Date(y, m, monthDays(y, m)))
  if (!a || !b) return ''
  const months = a.month === b.month ? a.month : `${a.month}–${b.month}`
  const years = a.year === b.year ? gematria(a.year) : `${gematria(a.year)}–${gematria(b.year)}`
  return `${months} ${years}`
}

// The year's holidays and Hebrew months as plain text under the preview: people who search for a
// Hebrew calendar often just want the date of a holiday, without printing anything.
const longDate = d => `${d.getDate()} ב${HEB_MONTHS[d.getMonth()]} ${d.getFullYear()}`
const hebDate = d => { const h = hebrewParts(d); return h ? `${gematria(h.day)} ב${h.month} ${gematria(h.year)}` : '' }
const toDate = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d) }

function yearFacts(months, holidays) {
  const rows = []
  for (const [k, name] of [...holidays].map(([k, n]) => [toDate(k), n]).sort((a, b) => a[0] - b[0])) {
    if (name === 'חול המועד' || (name.startsWith('חנוכה') && name !== 'חנוכה א׳')) continue
    const label = name === 'חנוכה א׳' ? 'חנוכה (היום הראשון)' : name
    const last = rows[rows.length - 1]
    if (last && last.name === label && k - last.date <= 864e5 * 1.5) { last.days = 2; continue }
    rows.push({ name: label, date: k, days: 1 })
  }
  const heads = []
  const end = new Date(months[11][0], months[11][1] + 1, 0)
  for (let d = new Date(months[0][0], months[0][1], 1); d <= end; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
    const h = hebrewParts(d)
    if (!h) break
    if (h.day === 1) heads.push({ name: `${h.month} ${gematria(h.year)}`, date: d })
  }
  return { rows, heads }
}

const shortDay = d => `${d.getDate()} ב${HEB_MONTHS[d.getMonth()]}`
function yearAnswers(year, months, holidays) {
  const { rows, heads } = yearFacts(months, holidays)
  const pick = ['ט״ו בשבט', 'פורים', 'פסח', 'יום העצמאות', 'שבועות', 'ראש השנה'].map(n => rows.find(r => r.name === n)).filter(Boolean)
  const first = hebrewParts(new Date(year, 0, 1)), rosh = rows.find(r => r.name === 'ראש השנה')
  const next = rosh && hebrewParts(rosh.date)
  const leap = heads.some(h => h.name.startsWith('אדר א׳') && hebrewParts(h.date)?.year === first?.year)
  return {
    holidays: pick.length ? `למשל: ${pick.map(r => `${r.name} ב-${shortDay(r.date)}`).join(', ')}. כל החגים מסומנים בלוח ומופיעים בטבלה שבדף.` : '',
    hebrewYear: first && next ? `עד ראש השנה, ${shortDay(rosh.date)} ${year}, השנה העברית היא ${gematria(first.year)}${leap ? ', שנה מעוברת שיש בה אדר א׳ ואדר ב׳' : ''}. בראש השנה מתחילה שנת ${gematria(next.year)}.` : '',
  }
}

function YearFacts({ months, holidays, title }) {
  const { rows, heads } = useMemo(() => yearFacts(months, holidays), [months, holidays])
  if (!rows.length) return null
  const cell = 'border border-slate-300 px-2 py-1.5'
  return (
    <section className="mt-10 space-y-6">
      <div>
        <h2 className="mb-2 text-2xl font-black">{title}</h2>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse bg-white text-right text-sm sm:text-base">
            <thead><tr className="bg-[var(--yellow)]"><th className={cell}>חג או מועד</th><th className={cell}>תאריך לועזי</th><th className={cell}>יום בשבוע</th><th className={cell}>תאריך עברי</th></tr></thead>
            <tbody>
              {rows.map(r => (
                <tr key={r.name + r.date.getTime()}>
                  <th scope="row" className={`${cell} font-bold`}>{r.name}{r.days === 2 ? ' (יומיים)' : ''}</th>
                  <td className={cell}>{longDate(r.date)}</td><td className={cell}>יום {HEB_DAYS[r.date.getDay()]}</td><td className={cell}>{hebDate(r.date)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-sm text-slate-600">החגים נכנסים בערב שלפני התאריך שבטבלה. יום הזיכרון, יום העצמאות ויום השואה מופיעים בתאריך שבו הם מצוינים בפועל, אחרי ההזזות מסוף השבוע.</p>
      </div>
      {heads.length > 0 && (
        <div>
          <h2 className="mb-2 text-2xl font-black">ראשי החודשים העבריים</h2>
          <ul className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
            {heads.map(h => <li key={h.date.getTime()}><b>{h.name}</b>: מתחיל ביום {HEB_DAYS[h.date.getDay()]}, {longDate(h.date)}</li>)}
          </ul>
        </div>
      )}
    </section>
  )
}

// The month photo: 54 mm tall unless the visitor changed it.
const BAND = [24, 100]
const photoBand = pos => pos?.h ? Math.max(BAND[0], Math.min(BAND[1], pos.h)) : 54

function MonthSheet({ y, m, color, opts, holidays, deco = {}, onDay }) {
  const first = new Date(y, m, 1).getDay(), days = monthDays(y, m)
  const rows = Math.ceil((first + days) / 7)
  // A month photo takes a band at the top; the title and the grid move down under it.
  const band = photoBand(deco.pos), head = deco.photo ? band + 4 : 0, clip = `cal-photo-${y}-${m}`
  const L = 8, W = 184, cw = W / 7, top = 50 + head, gridH = (opts.notes ? 168 : 200) - head, rh = (gridH - 9) / rows
  const accent = opts.color ? color : '#fff'
  const cells = []
  for (let d = 1; d <= days; d++) {
    const i = first + d - 1, col = i % 7, row = Math.floor(i / 7)
    const x = L + (6 - col) * cw, yy = top + 9 + row * rh
    const date = new Date(y, m, d)
    const heb = opts.hebrew ? hebrewParts(date) : null
    const hol = opts.holidays ? holidays.get(dayKey(date)) : null
    const portion = opts.parasha?.get(dayKey(date))
    // Personal dates: as many lines as the cell has room for, then "+N".
    const mine = deco.events?.get(dayKey(date)) || []
    const mineTop = yy + (heb?.day === 1 ? 17.5 : 13)
    const room = Math.max(0, Math.floor((yy + rh - (hol && portion ? 10.5 : hol || portion ? 6.5 : 1.5) - mineTop) / 4) + 1)
    const mineLines = mine.length <= room ? mine : [...mine.slice(0, Math.max(0, room - 1)), ...(room ? [`+${mine.length - Math.max(0, room - 1)} נוספים`] : [])]
    cells.push(
      <g key={d}>
        {(col === 6 || hol) && <rect x={x} y={yy} width={cw} height={rh} fill={hol && opts.color ? '#fff4c2' : '#f2f2f2'} />}
        <T x={x + cw - 2.5} y={yy + 7} size={7} anchor="start" weight={700}>{d}</T>
        {heb && <T x={x + 2.5} y={yy + 6} size={4} anchor="end" fill="#666">{gematria(heb.day)}</T>}
        {heb?.day === 1 && <T x={x + cw / 2} y={yy + 13} size={3.8} weight={700} fill="#555">{heb.month}</T>}
        {hol && <T x={x + cw / 2} y={yy + rh - 3} size={hol.length > 9 ? 3.4 : 4} weight={700} fill="#8a3b00">{hol}</T>}
        {portion && <T x={x + cw / 2} y={yy + rh - (hol ? 7.2 : 3)} size={portion.length > 9 ? 3 : 3.6} weight={700} fill="#444">{portion}</T>}
        {mineLines.map((t, n) => <T key={n} x={x + cw / 2} y={mineTop + n * 4} size={t.length > 12 ? 2.8 : 3.4} weight={700} fill="#1d4ed8">{t.length > 16 ? t.slice(0, 15) + '…' : t}</T>)}
        {deco.stickers?.[dayKey(date)] && <text x={x + cw / 2} y={yy + rh / 2 + Math.min(rh * 0.42, 9) / 2.6} fontSize={Math.min(rh * 0.42, 9)} textAnchor="middle">{deco.stickers[dayKey(date)]}</text>}
        {onDay && <rect x={x} y={yy} width={cw} height={rh} fill="transparent" style={{ cursor: 'pointer' }} onClick={() => onDay(dayKey(date))}><title>{`יום ${d}`}</title></rect>}
      </g>
    )
  }
  return (
    <Sheet label={`לוח חודש ${HEB_MONTHS[m]} ${y}`}>
      {deco.photo && <FitPhoto photo={deco.photo} pos={deco.pos} setPos={deco.setPos} x={L} y={8} w={W} h={band} id={clip} rx={6} line={0.8} label={photoText('he')[0]} />}
      <rect x={L} y={8 + head} width={W} height={34} rx={6} fill={accent} stroke="#111" strokeWidth={0.8} />
      {deco.icon && [24, 176].map(ix => <text key={ix} x={ix} y={31 + head} fontSize={15} textAnchor="middle">{deco.icon}</text>)}
      <T x={100} y={24 + head} size={15} weight={800}>{HEB_MONTHS[m]} {y}</T>
      <T x={100} y={35 + head} size={6} fill="#333">{opts.title || (opts.hebrew ? hebrewSpan(y, m) : '')}</T>
      <rect x={L} y={top} width={W} height={9} fill={opts.color ? '#1d2233' : '#fff'} stroke="#111" strokeWidth={0.6} />
      {HEB_DAYS.map((name, i) => <T key={name} x={L + (6 - i) * cw + cw / 2} y={top + 6.4} size={4.6} weight={700} fill={opts.color ? '#fff' : '#111'}>{name}</T>)}
      {cells}
      {Array.from({ length: rows + 1 }, (_, r) => <line key={'h' + r} x1={L} x2={L + W} y1={top + 9 + r * rh} y2={top + 9 + r * rh} stroke="#111" strokeWidth={0.5} />)}
      {Array.from({ length: 8 }, (_, c) => <line key={'v' + c} x1={L + c * cw} x2={L + c * cw} y1={top} y2={top + 9 + rows * rh} stroke="#111" strokeWidth={0.5} />)}
      {opts.notes && <g>
        <T x={L + W} y={top + gridH + 10} size={6} anchor="start" weight={700}>הערות וחשוב לזכור:</T>
        {[0, 1, 2].map(i => <line key={i} x1={L} x2={L + W} y1={top + gridH + 20 + i * 9} y2={top + gridH + 20 + i * 9} stroke="#bbb" strokeWidth={0.4} />)}
      </g>}
    </Sheet>
  )
}

function YearSheet({ months, opts, holidays, title }) {
  const cw = 60, ch = 58
  return (
    <Sheet label={title}>
      <T x={100} y={15} size={11} weight={800}>{title}</T>
      {months.map(([y, m], idx) => {
        const col = idx % 3, row = Math.floor(idx / 3)
        const X = 190 - (col + 1) * cw - col * 2 + 4, Y = 22 + row * (ch + 2)
        const first = new Date(y, m, 1).getDay(), days = monthDays(y, m), c = (cw - 4) / 7
        return (
          <g key={`${y}-${m}`}>
            <rect x={X} y={Y} width={cw} height={ch} rx={3} fill="#fff" stroke="#111" strokeWidth={0.5} />
            <rect x={X} y={Y} width={cw} height={8} rx={3} fill={opts.color ? COLORS[m] : '#fff'} stroke="#111" strokeWidth={0.5} />
            <T x={X + cw / 2} y={Y + 5.8} size={4.6} weight={800}>{HEB_MONTHS[m]} {y}</T>
            {opts.hebrew && <T x={X + cw / 2} y={Y + 10.9} size={2.65} fill="#444">{hebrewSpan(y, m)}</T>}
            {HEB_DAY_LETTERS.map((l, i) => <T key={l} x={X + 2 + (6 - i) * c + c / 2} y={Y + (opts.hebrew ? 15 : 13)} size={3} weight={700} fill="#555">{l}</T>)}
            {Array.from({ length: days }, (_, k) => {
              const d = k + 1, i = first + k, cx = X + 2 + (6 - (i % 7)) * c + c / 2, cy = Y + (opts.hebrew ? 20 : 19) + Math.floor(i / 7) * 6.3
              const date = new Date(y, m, d), hol = opts.holidays && holidays.get(dayKey(date))
              const heb = opts.hebrew ? hebrewParts(date) : null
              return <g key={d}>
                {hol && <circle cx={cx} cy={cy - 1.2} r={2.35} fill={opts.color ? '#ffd23f' : 'none'} stroke="#8a3b00" strokeWidth={0.35} />}
                <T x={cx} y={cy} size={3.4} weight={i % 7 === 6 ? 800 : 400}>{d}</T>
                {heb && <T x={cx} y={cy + 2.7} size={2.35} weight={heb.day === 1 ? 700 : 400} fill="#555">{gematria(heb.day)}</T>}
              </g>
            })}
          </g>
        )
      })}
      {opts.hebrew && <T x={100} y={266} size={3.4} fill="#555">מספר גדול — תאריך לועזי · מספר באותיות — תאריך עברי · עיגול — חג או מועד</T>}
    </Sheet>
  )
}

export default function CalendarPrint({ preset }) {
  const p = PRESETS[preset]
  const [params] = useSearchParams()
  const months = useMemo(() => Array.from({ length: 12 }, (_, i) => { const d = new Date(p.start[0], p.start[1] + i, 1); return [d.getFullYear(), d.getMonth()] }), [p])
  const choice = calendarPrintSelection(params, months)
  const [view, setView] = useState(choice.view)
  const [color, setColor] = useState('color')
  const [hebrew, setHebrew] = useState('yes')
  const [title, setTitle] = useState('')
  const [portions, setPortions] = useState('yes')
  const [parasha, setParasha] = useState(null)
  const holidays = useMemo(() => holidayMap(new Date(...months[0], 1), new Date(months[11][0], months[11][1] + 1, 0)), [months])
  // Print first, three choices in the open, the rest folded (owner + the four AI advisers, 27.12.2026).
  // Decorating the months: a photo and a header icon per month, and stickers on days (key = dayKey).
  const [edit, setEdit] = useState(choice.edit)
  // Back/forward or a calendar deep link may change the format without remounting the route.
  useEffect(() => {
    const next = calendarPrintSelection(params, months)
    setView(next.view); setEdit(next.edit)
  }, [params, months])
  const [photos, setPhotos] = useState({}) // 'all' = the same photo every month, 0–11 = one month's own; each { photo, pos }
  const allRef = useRef()
  const [icons, setIcons] = useState({})
  const [stickers, setStickers] = useState({})
  const [sticker, setSticker] = useState(STICKERS[0])
  const photoRef = useRef()
  const opts = { color: color === 'color', hebrew: hebrew === 'yes', holidays: hebrew === 'yes', notes: true, title, parasha: hebrew === 'yes' && portions === 'yes' ? parasha : null }
  // Personal dates (birthdays, events): kept on this device, printed inside the days, and can go to / come from the phone's calendar as a file.
  const [events, setEvents] = useState([])
  const [evTitle, setEvTitle] = useState('')
  const [evDate, setEvDate] = useState('')
  const [evYearly, setEvYearly] = useState('yes')
  const [evNote, setEvNote] = useState('')
  const icsRef = useRef()
  useEffect(() => { setEvents(loadEvents()) }, [])
  // The Torah portion of every Shabbat (read in Israel). The Hebrew calendar library is big, so it loads after the page.
  useEffect(() => {
    let on = true
    const [y, m] = months[0]
    import('../../utils/barMitzvah').then(({ shabbatotFrom }) => {
      const list = shabbatotFrom(`${y}-${String(m + 1).padStart(2, '0')}-01`, 54).filter(s => !s.chag)
      if (on) setParasha(new Map(list.map(s => [dayKey(new Date(`${s.iso}T12:00:00`)), s.parasha.replace('פרשת ', '')])))
    }).catch(() => {})
    return () => { on = false }
  }, [months])
  const keep = list => { const next = list.slice(0, MAX_EVENTS); setEvents(next); saveEvents(next) }
  const addEvent = () => {
    const [y, m, d] = evDate.split('-').map(Number)
    const e = makeEvent(evTitle, y, m, d, evYearly === 'yes')
    if (!e) { setEvNote('כותבים שם ובוחרים תאריך, ואז לוחצים על הוספה.'); return }
    keep([...events, e]); setEvTitle(''); setEvNote(`נוסף: ${e.title}`)
  }
  const sameKey = e => `${e.title}|${e.m}|${e.d}|${e.yearly ? '' : e.y}`
  const importIcs = async file => {
    if (!file) return
    if (file.size > 5e6) { setEvNote('הקובץ גדול מדי. אפשר לייצא יומן קטן יותר.'); return }
    const found = parseIcs(await file.text())
    const have = new Set(events.map(sameKey))
    const fresh = found.filter(e => (e.yearly || months.some(([yy, mm]) => yy === e.y && mm === e.m - 1)) && !have.has(sameKey(e))).map((e, i) => ({ ...e, id: `${Date.now().toString(36)}i${i}` }))
    keep([...events, ...fresh])
    setEvNote(found.length ? `נוספו ${fresh.length} תאריכים מהיומן, מתוך ${found.length} שבקובץ. נכנסים רק תאריכים של השנה הזו ואירועים שחוזרים כל שנה.` : 'לא נמצאו אירועים בקובץ. צריך קובץ יומן שמסתיים ב-ics.')
  }
  const dayEvents = useMemo(() => eventsByDay(events, months), [events, months])
  const sorted = useMemo(() => [...events].sort((a, b) => a.m - b.m || a.d - b.d || a.title.localeCompare(b.title, 'he')), [events])
  const setPosOf = k => pos => setPhotos(ph => ph[k] ? { ...ph, [k]: { ...ph[k], pos } } : ph)
  const addPhoto = async (k, f) => { try { const u = f && await shrinkPhoto(f, 1200); if (u) { const photo = await measurePhoto(u); setPhotos(ph => ({ ...ph, [k]: { photo, pos: PHOTO_START } })) } } catch { /* not a picture */ } }
  const dropPhoto = k => setPhotos(ph => { const n = { ...ph }; delete n[k]; return n })
  const photoControls = k => photos[k] && <PhotoControls photo={photos[k].photo} pos={photos[k].pos} setPos={setPosOf(k)} w={184} h={photoBand(photos[k].pos)} minH={BAND[0]} maxH={BAND[1]} lang="he" btn="min-h-[40px] rounded-full border-2 border-[var(--border)] bg-white px-3 py-1 font-bold" />
  const keyOf = i => photos[i] ? i : 'all'
  const decoFor = i => ({ ...(photos[keyOf(i)] || {}), setPos: setPosOf(keyOf(i)), icon: icons[i], stickers, events: dayEvents })
  const putSticker = key => setStickers(s => { const n = { ...s }; if (n[key] === sticker) delete n[key]; else n[key] = sticker; return n })
  const monthPages = months.map(([y, m], i) => ({ key: `${y}-${m}`, svg: <MonthSheet y={y} m={m} color={COLORS[i]} opts={opts} holidays={holidays} deco={decoFor(i)} /> }))
  const pages = view === 'year'
    ? [{ key: 'year', svg: <YearSheet months={months} opts={opts} holidays={holidays} title={title || p.h1.replace(' להדפסה', '')} /> }]
    : view === 'single' ? [monthPages[edit]] : monthPages
  const monthText = `${HEB_MONTHS[months[edit][1]]} ${months[edit][0]}`
  const viewText = view === 'year' ? 'כל השנה בדף אחד' : view === 'single' ? monthText : '12 דפי חודשים'
  const pill = on => `min-h-[40px] rounded-full border-2 border-[var(--border)] px-3 py-1 font-bold ${on ? 'bg-[var(--yellow)]' : 'bg-white'}`
  const decorate = view !== 'year' && (
    <section className="space-y-3 rounded-2xl border-2 border-[var(--border)] bg-white/70 p-3">
      <div role="group" aria-label="בחירת חודש לעיצוב" className="flex flex-wrap justify-center gap-1.5">
        {months.map(([, m], i) => <button key={i} type="button" aria-pressed={edit === i} onClick={() => setEdit(i)} className={pill(edit === i)}>{HEB_MONTHS[m]}{photos[i] ? ' 📷' : ''}</button>)}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button type="button" onClick={() => photoRef.current?.click()} className="min-h-[44px] rounded-xl bg-sky-600 px-4 py-2 font-bold text-white">📷 {photos[edit] ? 'החלפת התמונה' : 'תמונה אחרת'} ל{HEB_MONTHS[months[edit][1]]}</button>
        {photos[edit] && <button type="button" onClick={() => dropPhoto(edit)} className="text-sm font-bold underline">הסרת התמונה</button>}
        <input ref={photoRef} className="sr-only" type="file" accept="image/*" onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; addPhoto(edit, f) }} />
      </div>
      {photoControls(edit)}
      <div className="text-center">
        <p className="font-bold">אייקון ליד שם החודש</p>
        <div role="group" aria-label="אייקון לכותרת החודש" className="mt-1 flex flex-wrap justify-center gap-1">
          <button type="button" aria-pressed={!icons[edit]} onClick={() => setIcons(ic => { const n = { ...ic }; delete n[edit]; return n })} className={pill(!icons[edit])}>בלי</button>
          {HEAD_ICONS.map(ic => <button key={ic} type="button" aria-pressed={icons[edit] === ic} onClick={() => setIcons(x => ({ ...x, [edit]: ic }))} className={`h-11 w-11 rounded-full border-2 text-2xl ${icons[edit] === ic ? 'border-[var(--border)] bg-[var(--yellow)]' : 'border-transparent bg-white'}`}>{ic}</button>)}
        </div>
      </div>
      <div className="text-center">
        <p className="font-bold">מדבקות וסמיילים — בוחרים מדבקה ולוחצים על יום בלוח</p>
        <div role="group" aria-label="בחירת מדבקה" className="mt-1 flex flex-wrap justify-center gap-1">
          {STICKERS.map(s => <button key={s} type="button" aria-pressed={sticker === s} onClick={() => setSticker(s)} className={`h-11 w-11 rounded-full border-2 text-2xl ${sticker === s ? 'border-[var(--border)] bg-[var(--yellow)]' : 'border-transparent bg-white'}`}>{s}</button>)}
        </div>
      </div>
      <div className="mx-auto max-w-[420px] border-2 border-[var(--border)] bg-white p-2">
        <MonthSheet y={months[edit][0]} m={months[edit][1]} color={COLORS[edit]} opts={opts} holidays={holidays} deco={decoFor(edit)} onDay={putSticker} />
      </div>
      <p className="text-center text-sm text-slate-600">לחיצה על יום מדביקה את המדבקה שנבחרה; לחיצה נוספת עם אותה מדבקה מורידה אותה. התמונות נשארות רק במכשיר שלכם.</p>
      {Object.keys(stickers).length > 0 && <button type="button" onClick={() => setStickers({})} className="mx-auto block text-sm font-bold underline">הסרת כל המדבקות</button>}
    </section>
  )
  const myDates = (
    <section className="space-y-3 rounded-2xl border-2 border-[var(--border)] bg-white/70 p-3">
      <p className="mx-auto max-w-xl text-center text-slate-700">כותבים פעם אחת, והתאריך מופיע לבד בלוח של כל שנה. הרשימה נשמרת רק במכשיר הזה.</p>
      <div className="mx-auto grid max-w-xl gap-2 sm:grid-cols-2">
        <Field label="מה קורה ביום הזה?" value={evTitle} onChange={v => setEvTitle(v.slice(0, MAX_TITLE))} placeholder="למשל: יום הולדת למשה" />
        <label className="block text-right font-bold">תאריך
          <input type="date" value={evDate} onChange={e => setEvDate(e.target.value)} className="mt-1 block min-h-[44px] w-full rounded-xl border-2 border-[var(--border)] bg-white px-3 py-2 font-normal" />
        </label>
      </div>
      <Choice label="חוזר?" value={evYearly} onChange={setEvYearly} options={[['yes', '🎂 כל שנה (יום הולדת)'], ['no', '📌 פעם אחת']]} />
      <button type="button" onClick={addEvent} className="mx-auto block min-h-[44px] rounded-xl bg-emerald-600 px-6 py-2 font-bold text-white">➕ הוספה ללוח</button>
      <p role="status" className="min-h-[1.25rem] text-center text-sm font-bold text-emerald-800">{evNote}</p>
      {sorted.length > 0 && (
        <ul className="mx-auto max-w-xl divide-y divide-slate-200 rounded-xl border border-slate-300 bg-white">
          {sorted.map(e => (
            <li key={e.id} className="flex items-center justify-between gap-2 px-3 py-1.5">
              <span><b>{e.d} ב{HEB_MONTHS[e.m - 1]}{e.yearly ? '' : ` ${e.y}`}</b> · {e.title}{e.yearly ? ' · כל שנה' : ''}</span>
              <button type="button" onClick={() => keep(events.filter(x => x.id !== e.id))} aria-label={`מחיקת ${e.title}`} className="min-h-[36px] rounded-lg px-2 font-bold text-red-700 underline">מחיקה</button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap justify-center gap-2">
        {sorted.length > 0 && <button type="button" onClick={() => saveFile(buildIcs(events), 'ugabuga-dates.ics', 'text/calendar;charset=utf-8')} className="min-h-[44px] rounded-xl bg-sky-600 px-4 py-2 font-bold text-white">📲 הוספת התאריכים ליומן בטלפון</button>}
        <button type="button" onClick={() => icsRef.current?.click()} className="min-h-[44px] rounded-xl border-2 border-[var(--border)] bg-white px-4 py-2 font-bold">📥 ייבוא מיומן גוגל או מהטלפון</button>
        <input ref={icsRef} className="sr-only" type="file" accept=".ics,text/calendar" onChange={e => { const file = e.target.files?.[0]; e.target.value = ''; importIcs(file) }} />
      </div>
      <details className="mx-auto max-w-xl rounded-xl bg-white/80 p-2 text-sm">
        <summary className="cursor-pointer font-bold">איך מחברים ליומן?</summary>
        <ul className="mt-2 list-disc space-y-1 pr-5">
          <li><b>מהלוח לטלפון:</b> לוחצים על "הוספת התאריכים ליומן בטלפון", פותחים את הקובץ שירד ומאשרים הוספה ליומן. ימי הולדת יחזרו שם כל שנה.</li>
          <li><b>מיומן גוגל ללוח:</b> במחשב, ביומן גוגל: הגדרות, ייבוא וייצוא, ייצוא. פותחים את קובץ ה-ZIP שירד ובוחרים כאן את קובץ ה-ics שבתוכו.</li>
          <li><b>מאייפון:</b> מייצאים יומן מאפליקציית היומן במחשב מק (קובץ, ייצוא) ובוחרים את הקובץ כאן.</li>
          <li>הקובץ נקרא רק במכשיר שלכם. שום תאריך ושום שם לא נשלחים לאתר.</li>
        </ul>
      </details>
      {sorted.length > 0 && <button type="button" onClick={() => { keep([]); setEvNote('') }} className="mx-auto block text-sm font-bold underline">מחיקת כל התאריכים שלי</button>}
    </section>
  )
  const fold = 'space-y-3 rounded-2xl border-2 border-[var(--border)] bg-white/60 px-3 pb-1', foldTitle = 'min-h-[48px] cursor-pointer py-2.5 text-lg font-black'
  const school = preset === 'school-year-5787'
  const answers = useMemo(() => (p.year ? yearAnswers(p.year, months, holidays) : {}), [p, months, holidays])
  return (
    <PrintableShell
      path={p.path} seoTitle={p.seoTitle} description={p.description} emoji={p.emoji} h1={p.h1} sub={p.sub}
      siblings={SIBLINGS} crumbs={[{ label: 'דפים לבית ולארגון', href: '/printables?topic=home' }]}
      renderLead={openPrint => <section className="mx-auto mb-6 max-w-2xl space-y-3 rounded-2xl border-2 border-violet-300 bg-violet-50 p-3 sm:p-4" aria-labelledby="calendar-format-title">
        <h2 id="calendar-format-title" className="text-center text-xl font-black text-violet-950">בחרו לוח והורידו PDF בחינם</h2>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button type="button" onClick={() => { setView('year'); openPrint() }} className="min-h-12 flex-1 rounded-xl border-2 border-violet-300 bg-white px-3 py-2 font-bold text-violet-950">📄 כל השנה בדף אחד</button>
          <button type="button" onClick={() => { setView('month'); openPrint() }} className="min-h-12 flex-1 rounded-xl border-2 border-violet-300 bg-white px-3 py-2 font-bold text-violet-950">📚 12 דפי חודשים</button>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <label className="flex flex-wrap items-center gap-2 font-bold text-slate-800">חודש:
            <select aria-label="חודש להדפסה" value={edit} onChange={e => { setEdit(Number(e.target.value)); setView('single') }} className="min-h-12 flex-1 rounded-xl border-2 border-violet-300 bg-white px-2">
              {months.map(([y, m], i) => <option key={i} value={i}>{HEB_MONTHS[m]} {y}</option>)}
            </select>
          </label>
          <button type="button" onClick={() => { setView('single'); openPrint() }} className="min-h-12 rounded-xl border-2 border-violet-300 bg-white px-3 py-2 font-bold text-violet-950">🗓️ חודש אחד</button>
        </div>
        <button type="button" onClick={openPrint} className="w-full min-h-[56px] rounded-xl bg-red-600 px-3 py-3 text-lg font-black text-white">⬇️ הורדת PDF / הדפסה · {viewText}</button>
        <p className="text-center text-sm text-slate-700">נפתחת תצוגה מקדימה. אפשר לשמור PDF או להדפיס, בלי הרשמה.</p>
        {view === 'year' && <p className="text-center text-xs text-slate-700">בלוח השנתי מסומנים ימי החג; שמות החגים, פרשות השבוע ומקום לכתיבה מופיעים בדפי החודשים.</p>}
        {p.year && <p className="text-center"><Link to={`/hebrew-calendar/${p.year}`} className="inline-flex min-h-10 items-center font-bold text-violet-800 underline">לוח שנה אינטראקטיבי עם כל החגים והמועדים</Link></p>}
      </section>}
      controls={<>
        <Choice label="כמה דפים?" value={view} onChange={setView} options={[['month', '🗓️ דף לכל חודש'], ['year', '📄 כל השנה בדף אחד'], ['single', '🗓️ חודש אחד']]} />
        <Choice label="איך זה ייראה?" value={color} onChange={setColor} options={[['color', '🌈 צבעוני'], ['bw', '🖍️ שחור-לבן לצביעה']]} />
        {view !== 'year' && <div className="text-center">
          <button type="button" onClick={() => allRef.current?.click()} className="min-h-[44px] rounded-xl bg-sky-600 px-5 py-2 font-bold text-white">📷 {photos.all ? 'החלפת התמונה' : 'הוספת תמונה שלכם'}</button>
          {photos.all && <button type="button" onClick={() => dropPhoto('all')} className="ms-3 min-h-[44px] text-sm font-bold underline">הסרת התמונה</button>}
          <input ref={allRef} className="sr-only" type="file" accept="image/*" onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; addPhoto('all', f) }} />
          <div className="mx-auto max-w-md text-right">{photoControls('all')}</div>
        </div>}
        <details className={fold}><summary className={foldTitle}>🎂 שמות וימי הולדת</summary>
          <div className="mx-auto max-w-sm"><Field label="כותרת אישית (לא חובה)" value={title} onChange={setTitle} placeholder={school ? 'למשל: הלוח של כיתה ב׳2' : 'למשל: לוח המשפחה של נועה'} /></div>
          {myDates}
        </details>
        <details className={fold}><summary className={foldTitle}>⚙️ עוד אפשרויות</summary>
          <Choice label="תאריך עברי" value={hebrew} onChange={setHebrew} options={[['yes', 'עם תאריך עברי וחגים'], ['no', 'לועזי בלבד']]} />
          {hebrew === 'yes' && view !== 'year' && <Choice label="פרשת השבוע" value={portions} onChange={setPortions} options={[['yes', 'עם פרשת השבוע'], ['no', 'בלי']]} />}
        </details>
        {decorate && <details className={fold}><summary className={foldTitle}>🎨 מדבקות ותמונה לכל חודש</summary>{decorate}</details>}
      </>}
      pages={pages} printTitle={view === 'single' ? `לוח חודש ${monthText}` : p.h1}
      after={<YearFacts months={months} holidays={holidays} title={p.tableTitle} />}
      paragraphs={school ? [
        'לוח שנה תשפ״ז בנוי לפי שנת הלימודים: מתחיל בספטמבר 2026, ממש עם ראש השנה, ונגמר באוגוסט 2027. בכל משבצת מופיעים התאריך הלועזי והתאריך העברי, והחגים מסומנים בשמם — ראש השנה, יום כיפור, סוכות, חנוכה, ט״ו בשבט, פורים, פסח, יום העצמאות, ל״ג בעומר ושבועות.',
        'מורות תולות את הלוח החודשי בכיתה כדי לסמן מבחנים, ימי הולדת של תלמידים וטיולים. בבית אפשר להדביק אותו על המקרר ולסמן חוגים, חופשות ותורים. מצב שחור-לבן נותן לילדים לצבוע כל חודש בעצמם ולהפוך את הלוח לפרויקט יצירה.',
        'התאריכים העבריים והחגים מחושבים לפי הלוח העברי, כולל הזזות של יום הזיכרון ויום העצמאות כשהם נופלים סמוך לשבת. מועדי החופשות בבתי הספר נקבעים על ידי משרד החינוך ועשויים להשתנות, ולכן הם לא מסומנים בלוח — כדאי להוסיף אותם ביד לפי לוח החופשות הרשמי.',
      ] : [
        `לוח שנה ${p.year} להדפסה בשני פורמטים: דף לכל חודש עם משבצות גדולות לכתיבה, או כל השנה בדף אחד שנוח לתלות ליד השולחן. בדפי החודשים מוצגים התאריך הלועזי, התאריך העברי ושמות החגים. בדף השנתי ימי החג מסומנים בעיגול, לצפייה מהירה.`,
        'הלוח החודשי מתאים לתכנון המשפחה: חוגים, ימי הולדת, תורים וחופשות. יש מתחת לכל חודש שורות להערות, ושבתות וחגים מסומנים ברקע כדי שיבלטו. אפשר להוסיף כותרת אישית — "הלוח של משפחת כהן" או "החודש של נועה".',
        'במצב שחור-לבן הלוח חוסך דיו ומשאיר לילדים מקום לצבוע ולקשט את כותרות החודשים. התאריכים העבריים מחושבים לפי הלוח העברי של הדפדפן, ולכן הם מדויקים לכל יום בשנה.',
      ]}
      faq={school ? [
        { q: 'מתי מתחילה שנת תשפ״ז?', a: 'ראש השנה תשפ״ז חל ב-12 בספטמבר 2026, ושנת הלימודים מתחילה בתחילת ספטמבר. הלוח כאן מתחיל ב-1 בספטמבר 2026.' },
        { q: 'האם החופשות של משרד החינוך מסומנות?', a: 'החגים מסומנים, אבל ימי החופשה עצמם לא, כי הם נקבעים ומתעדכנים על ידי משרד החינוך. מומלץ לבדוק את לוח החופשות הרשמי ולסמן ביד.' },
        { q: 'אפשר להדפיס רק חודש אחד?', a: 'כן. בחלק העליון של הדף בוחרים את החודש ולוחצים ״חודש אחד״, ומורידים אותו להדפסה כ-PDF.' },
      ] : [
        ...(answers.hebrewYear ? [{ q: `איזו שנה עברית היא ${p.year}?`, a: answers.hebrewYear }] : []),
        { q: 'איך מרכזים את ימי ההולדת של כל המשפחה במקום אחד?', a: 'בחלק של ימי ההולדת מוסיפים כל יום הולדת פעם אחת ובוחרים כל שנה. מאותו רגע הוא מודפס בתוך הלוח בכל שנה, גם בלוח 2028, בלי להקליד שוב. אפשר גם לייבא קובץ יומן מיומן גוגל, ולהוריד את כל התאריכים כקובץ שמוסיף אותם ליומן בטלפון עם חזרה שנתית. הרשימה נשמרת במכשיר שלכם ולא נשלחת לאתר.' },
        { q: 'האם הלוח כולל תאריך עברי?', a: 'כן. בכל משבצת מופיע גם התאריך העברי, ובתחילת כל חודש עברי מופיע שם החודש. אפשר לבטל ולהשאיר לועזי בלבד.' },
        ...(answers.holidays ? [{ q: `מתי חלים החגים ב-${p.year}?`, a: answers.holidays }] : []),
        { q: 'האם פרשת השבוע מופיעה בלוח?', a: 'כן. בדף של כל חודש שם הפרשה כתוב בכל שבת, לפי הקריאה בישראל. בשבת שחלה בחג מופיע שם החג. אפשר גם להדפיס בלי הפרשות.' },
        { q: 'אפשר להדפיס את כל השנה בדף אחד?', a: 'כן. בוחרים "כל השנה בדף אחד" ומקבלים 12 חודשים מוקטנים בדף A4, עם תאריך לועזי, תאריך עברי קטן ועיגול סביב ימי החג. שמות החגים מופיעים בדפי החודשים.' },
      ]}
      related={[{ label: 'טבלת מטלות לילדים', href: '/printables/chore-chart' }, { label: 'מערכת שעות להדפסה', href: '/printables/class-schedule' }, { label: 'טיימר ספירה לאחור', href: '/tools/countdown-timer' }, { label: 'חופשות בית הספר בשנה הקרובה', href: '/school-holidays' }, { label: 'כל החגים', href: '/holidays' }, { label: 'מה היום? התאריך העברי והלועזי', href: '/ma-hayom' }]}
    />
  )
}
