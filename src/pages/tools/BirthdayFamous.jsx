import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import ToolGuide from './ToolGuide'
import { TOOL_GUIDES } from './toolGuides'
import { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import { DEAD, extraPeople, nameKey, parseBorn } from '../../utils/birthdayFamous'

// Kid-safe "who was born on my day": the first people shown come from the hand-curated,
// source-checked births in src/data/today-game/MM.json (items with type "born"). On top of
// those, the Hebrew-Wikipedia date page adds MORE people — but only through a strict
// profession allowlist (singers, athletes, scientists, authors, musicians…) plus a blocklist
// (politicians, military, royals, criminals…), so a raw "births" list (dictators, war
// figures…) can never reach a child. Wikipedia also enriches everyone with a photo, an
// article link and the alive check.

const today = new Date()
const pad = n => String(n).padStart(2, '0')
const MONTHS = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר']
const DAYS = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
const MONTH_FILES = import.meta.glob('../../data/today-game/*.json')
const API = 'https://he.wikipedia.org/w/api.php'

const wikiUrl = title => `https://he.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`

async function curatedPeople(month, day) {
  const loader = MONTH_FILES[`../../data/today-game/${pad(month)}.json`]
  if (!loader) return []
  const mod = await loader()
  const items = (mod.default || mod)[`${pad(month)}-${pad(day)}`] || []
  return items
    .filter(q => q.type === 'born' && q.person)
    .map(q => {
      const label = q.options[q.answer] || ''
      const cut = label.indexOf(', ')
      const name = cut > 0 ? label.slice(0, cut) : label
      return { name, role: cut > 0 ? label.slice(cut + 2) : '', year: q.year, desc: q.explain, emoji: q.emoji, image: null, url: null, alive: false }
    })
    .sort((a, b) => a.year - b.year)
}

async function api(params, signal) {
  const res = await fetch(`${API}?${new URLSearchParams({ format: 'json', formatversion: '2', origin: '*', ...params })}`, { signal })
  if (!res.ok) throw new Error(`Wikipedia ${res.status}`)
  return res.json()
}

// Births list of the date page (helpers and filters in src/utils/birthdayFamous.js).
async function bornOnDatePage(month, day, signal) {
  const parsed = await api({ action: 'parse', page: `${day} ב${MONTHS[month - 1]}`, prop: 'wikitext' }, signal)
  return parseBorn(parsed.parse?.wikitext || '')
}

// Adds photo + article link (skipping missing and disambiguation pages).
async function enrich(people, signal) {
  const data = await api({
    action: 'query',
    titles: people.map(p => p.title || p.name).join('|'),
    prop: 'pageimages|pageprops',
    piprop: 'thumbnail',
    // Only freely licensed images (never Hebrew Wikipedia's fair-use files), credited on the card (16.12.2026 audit).
    pilicense: 'free',
    pithumbsize: '400',
    ppprop: 'disambiguation',
    redirects: '1',
  }, signal)
  const pages = {}
  for (const pg of data.query?.pages || []) {
    if (pg.missing || pg.pageprops?.disambiguation !== undefined) continue
    pages[pg.title] = { image: pg.thumbnail?.source || null, url: wikiUrl(pg.title) }
  }
  for (const rd of data.query?.redirects || []) if (pages[rd.to]) pages[rd.from] = pages[rd.to]
  for (const n of data.query?.normalized || []) if (pages[n.to]) pages[n.from] = pages[n.to]

  return people.map(p => ({ ...p, ...(pages[p.title || p.name] || {}) }))
}

// Age on today's date: one less if this year's birthday hasn't arrived yet
function ageToday(year, month, day) {
  const m = today.getMonth() + 1, d = today.getDate()
  const passed = m > month || (m === month && d >= day)
  return today.getFullYear() - year - (passed ? 0 : 1)
}

// Next steps for a visitor who found their date (most arrive from Google on a phone and stop at the list)
const NEXT_STEPS = [
  ['💌', 'הזמנה ליום הולדת להדפסה ולשליחה', '/invitation'],
  ['✉️', 'ברכת יום הולדת אישית', '/greeting'],
  ['🕍', 'מתי יום ההולדת העברי שלי?', '/tools/hebrew-birthday'],
  ['🎈', 'בן כמה אני בדיוק? מחשבון גיל', '/tools/age-calculator'],
]

const yearLabel = y => (y < 0 ? `${-y} לפנה״ס` : String(y))

export default function BirthdayFamous() {
  const [date, setDate] = useState(`2000-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`)
  const [people, setPeople] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const [, month, day] = date.split('-').map(Number)
    if (!day || !month) return
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 12000)
    let alive = true
    setLoading(true)

    curatedPeople(month, day)
      .then(async curated => {
        if (!alive) return
        setPeople(curated)
        if (curated.length) setLoading(false)
        try {
          const born = await bornOnDatePage(month, day, controller.signal)
          // Alive check for curated people: the date page lists them that year with no death mention.
          const living = new Set()
          for (const p of born) if (!DEAD.test(p.rest)) { living.add(`${p.year}|${nameKey(p.title)}`); living.add(`${p.year}|${nameKey(p.display)}`) }
          const extras = extraPeople(born, curated, Math.max(0, 12 - curated.length))
          const all = [
            ...curated.map(p => ({ ...p, alive: p.year > 1930 && living.has(`${p.year}|${nameKey(p.name)}`) })),
            ...extras,
          ].sort((a, b) => a.year - b.year)
          if (alive) { setPeople(all); setLoading(false) }
          if (all.length) {
            const rich = await enrich(all, controller.signal)
            if (alive) setPeople(rich)
          }
        } catch { /* offline: keep the curated list without photos */ }
        finally { if (alive) setLoading(false); clearTimeout(timeout) }
      })
      .catch(() => { if (alive) { setPeople([]); setLoading(false) } })

    return () => { alive = false; clearTimeout(timeout); controller.abort() }
  }, [date])

  const [, m, d] = date.split('-').map(Number)
  // Only day and month matter; the year in `date` is a fixed leap year so that 29.2 exists.
  const pickDate = (month, day) => setDate(`2000-${pad(month)}-${pad(Math.min(day, DAYS[month - 1]))}`)
  const prettyDate = d && m ? `${d} ב${MONTHS[m - 1]}` : ''
  const tunnelHref = d && m ? `/time-tunnel/${pad(m)}-${pad(d)}` : '/time-tunnel'

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <SEO
        title="מי נולד בתאריך שלי? מפורסמים שנולדו ביום ההולדת שלכם"
        description="מי נולד בתאריך שלי? בוחרים יום וחודש ורואים אילו ממציאים, סופרים, ספורטאים ואמנים מישראל ומהעולם נולדו באותו תאריך. בחינם, בלי הרשמה."
        structuredData={faqSchema(TOOL_GUIDES.birthdayFamous.faq)}
        path="/tools/birthday-famous"
      />
      <Breadcrumbs
        items={[
          { label: 'ראשי', href: '/' },
          { label: 'יום הולדת', href: '/birthday' },
          { label: 'מי נולד ביום שלי?' }
        ]}
      />
      <header className="mx-auto max-w-3xl text-center">
        <div className="text-6xl">🎂✨</div>
        <h1 className="mt-3 text-4xl font-black sm:text-6xl">מי נולד ביום ההולדת שלי?</h1>
        <p className="mt-3 text-xl text-[var(--muted-foreground)]">בחרו יום וחודש, בלי שנה, ותראו מי מהמפורסמים מישראל ומהעולם נולד בתאריך שלכם.</p>
        <div className="mx-auto mt-6 flex max-w-md gap-2">
          <select aria-label="יום" value={d} onChange={e => pickDate(m, Number(e.target.value))} className="min-h-[52px] w-1/3 rounded-2xl border-2 border-slate-400 bg-white px-4 text-xl font-bold">
            {Array.from({ length: DAYS[m - 1] }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}</option>)}
          </select>
          <select aria-label="חודש" value={m} onChange={e => pickDate(Number(e.target.value), d)} className="min-h-[52px] w-2/3 rounded-2xl border-2 border-slate-400 bg-white px-4 text-xl font-bold">
            {MONTHS.map((name, i) => <option key={name} value={i + 1}>{name}</option>)}
          </select>
        </div>
      </header>

      {loading && (
        <div className="py-16 text-center text-xl" role="status">
          🔎 מחפשים מי נולד ב-{prettyDate}...
        </div>
      )}

      {!loading && people.length === 0 && (
        <div className="mx-auto mt-10 max-w-xl rounded-3xl border-2 border-slate-200 bg-white p-8 text-center">
          <div className="text-5xl">🔭</div>
          <p className="mt-3 text-xl font-bold">עוד לא הוספנו מפורסמים שנולדו ב-{prettyDate}.</p>
          <p className="mt-2 text-[var(--muted-foreground)]">אבל קרו בתאריך הזה דברים מעניינים אחרים!</p>
          <Link to={tunnelHref} className="mt-4 inline-block font-bold text-[var(--accent)]">⏳ למנהרת הזמן של {prettyDate} ←</Link>
        </div>
      )}

      {!loading && people.length > 0 && (
        <>
          <h2 className="mt-10 text-center text-2xl font-black">אנשים שנולדו ב-{prettyDate}</h2>
          <section className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {people.map(person => {
              const Card = person.url ? 'a' : 'div'
              const linkProps = person.url ? { href: person.url, target: '_blank', rel: 'noreferrer' } : {}
              return (
                <Card
                  key={person.name}
                  {...linkProps}
                  className="group overflow-hidden rounded-3xl border-2 border-slate-200 bg-white shadow-[0_5px_0_rgba(20,30,60,.1)] transition hover:-translate-y-1"
                >
                  {person.image ? (
                    <img
                      src={person.image}
                      alt={person.name}
                      width="400"
                      height="224"
                      className="h-56 w-full object-cover object-top"
                      loading="lazy"
                    />
                  ) : null}
                  {person.image ? (
                    <p className="px-5 pt-1 text-xs text-[var(--muted-foreground)]">📷 תמונה מוויקיפדיה, ברישיון חופשי (פרטי הרישיון בערך בוויקיפדיה)</p>
                  ) : (
                    <div className="flex h-56 items-center justify-center bg-violet-100 text-6xl">{person.emoji || '🌟'}</div>
                  )}
                  <div className="p-5">
                    <h3 className="text-2xl font-black">{person.name}</h3>
                    <p className="mt-1 font-bold text-[var(--accent)]">
                      {person.role && `${person.role} · `}
                      נולד/ה ב-<bdi>{yearLabel(person.year)}</bdi>
                      {person.alive && ` · בן/בת ${ageToday(person.year, m, d)}`}
                    </p>
                    {person.desc && <p className="mt-2 line-clamp-3 text-[var(--muted-foreground)]">{person.desc}</p>}
                    {person.url && <span className="mt-4 inline-block font-bold text-[var(--accent)]">לקריאה בוויקיפדיה ←</span>}
                  </div>
                </Card>
              )
            })}
          </section>
          <p className="mt-8 text-center">
            <Link to={tunnelHref} className="font-bold text-[var(--accent)]">⏳ מה עוד קרה ב-{prettyDate}? למנהרת הזמן ←</Link>
          </p>
        </>
      )}
      {!loading && (
        <nav aria-label="עוד לקראת יום ההולדת" className="mx-auto mt-10 max-w-3xl rounded-3xl border-2 border-violet-200 bg-violet-50 p-5">
          <h2 className="text-center text-xl font-black">🎉 ומה עוד אפשר לעשות ליום ההולדת?</h2>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {NEXT_STEPS.map(([icon, label, href]) => (
              <Link key={href} to={href} className="flex items-center gap-3 rounded-2xl border-2 border-violet-200 bg-white px-4 py-3 text-lg font-bold hover:border-violet-400">
                <span className="text-2xl" aria-hidden="true">{icon}</span>{label}
              </Link>
            ))}
          </div>
        </nav>
      )}
      <div className="mx-auto max-w-3xl"><ToolGuide {...TOOL_GUIDES.birthdayFamous} /></div>
    </div>
  )
}
