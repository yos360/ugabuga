import { Link } from 'react-router-dom'
import { CalendarCheck, ChevronLeft, ClipboardList, Gamepad2, Gift, Store } from 'lucide-react'
import { RSVP_SPONSORS } from '../../data/sponsors'
import { logSponsorClick } from '../../utils/liveActivity'

const MAIN_LINKS = [
  { to: '/birthday', label: 'מתכננים יום הולדת', note: 'רעיונות, הזמנות וצ׳ק־ליסט', Icon: Gift, primary: true },
  { to: '/games/birthday', label: 'משחקים למסיבה', note: 'לפי גיל, מקום וזמן', Icon: Gamepad2 },
  { to: '/suppliers', label: 'מצאו ספקים', note: 'צילום, מצגות ועוד', Icon: Store },
]
const TOOLS = [
  { to: '/rsvp', label: 'אישורי הגעה בחינם', Icon: CalendarCheck },
  { to: '/tools/bring-list?for=birthday', label: 'מי מביא מה?', Icon: ClipboardList },
]
const PROFILE_SLUG = { 'aluf-hamatzgot': 's-7ee7cbae', 'profeta-photography': 'profeta-photography' }
const FOUNDERS = RSVP_SPONSORS.filter(s => s.active && PROFILE_SLUG[s.id])
const focus = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--violet)]'

export default function BirthdayHomeTrial() {
  return (
    <section dir="rtl" aria-labelledby="birthday-home-trial-title"
      className="relative isolate mx-auto mb-6 max-w-6xl overflow-hidden rounded-[1.6rem] border border-[color:var(--line)] bg-[color:var(--card)] text-[color:var(--ink)] shadow-[var(--shadow-card)]">
      <div className="bg-[#f4f1ff] px-4 pb-5 pt-5 sm:px-8 sm:pb-7 sm:pt-7">
        <div className="grid grid-cols-[minmax(0,1fr)_64px] items-center gap-2 sm:grid-cols-[minmax(0,1fr)_155px] sm:gap-3 lg:grid-cols-[1fr_185px]">
          <div className="min-w-0">
            <p className="m-0 inline-flex rounded-full bg-[color:var(--card)] px-3 py-1 text-xs font-black text-[color:var(--violet)]">חוגגים עם עוגה בוגה</p>
            <h2 id="birthday-home-trial-title" className="mb-1 mt-2 text-[clamp(1.65rem,4.25vw,3rem)] font-black leading-[1.14] tracking-tight">יום הולדת שמתחיל בחיוך</h2>
            <p className="m-0 text-sm font-medium leading-relaxed text-[color:var(--muted)] sm:text-base">מתכננים מסיבה, מוצאים משחקים וספקים, ושולחים הזמנה. הכול במקום אחד.</p>
          </div>
          <img src="/images/home-mascot-birthday.webp" alt="" width="720" height="720" decoding="async"
            className="aspect-square h-auto w-full object-contain" />
        </div>
        <nav aria-label="מתחילים לתכנן יום הולדת" className="mt-4 grid gap-2.5 sm:grid-cols-3">
          {MAIN_LINKS.map(({ to, label, note, Icon, primary }) => (
            <Link key={to} to={to} className={`flex min-h-[59px] min-w-0 items-center gap-3 rounded-2xl border px-3 py-2 no-underline transition-colors ${focus} ${primary ? 'border-[color:var(--violet)] bg-[color:var(--violet)] text-white hover:brightness-90' : 'border-[color:var(--line)] bg-white text-[color:var(--ink)] hover:bg-[#f4f1ff]'}`}>
              <Icon size={22} aria-hidden="true" className="shrink-0" />
              <span className="min-w-0 flex-1"><strong className="block text-sm font-black sm:text-base">{label}</strong><small className={`block text-xs ${primary ? 'text-white' : 'text-[color:var(--muted)]'}`}>{note}</small></span>
              <ChevronLeft size={17} aria-hidden="true" className="shrink-0" />
            </Link>
          ))}
        </nav>
        <nav aria-label="כלי ארגון למסיבה" className="mt-3 flex flex-wrap gap-2">
          {TOOLS.map(({ to, label, Icon }) => (
            <Link key={to} to={to} className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[color:var(--line)] bg-white px-3 text-sm font-bold text-[color:var(--violet)] no-underline hover:bg-[#f4f1ff] ${focus}`}>
              <Icon size={17} aria-hidden="true" />{label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="border-t border-[color:var(--line)] bg-white px-4 py-5 sm:px-8">
        <h3 className="m-0 text-lg font-black">הספקים הראשונים בלוח</h3>
        <ul className="mt-3 grid list-none gap-2.5 p-0 sm:grid-cols-2">
          {FOUNDERS.map(s => (
            <li key={s.id}>
              <Link to={`/suppliers/${PROFILE_SLUG[s.id]}`} onClick={() => { try { logSponsorClick(s.id) } catch { /* optional analytics */ } }}
                className={`flex min-h-[66px] min-w-0 items-center gap-3 rounded-2xl border border-[color:var(--line)] bg-[color:var(--card)] px-3 py-2 text-[color:var(--ink)] no-underline hover:bg-[#f4f1ff] ${focus}`}>
                <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#f4f1ff]">{s.id === 'aluf-hamatzgot' ? '🎞️' : '📷'}</span>
                <span className="min-w-0 flex-1"><strong className="block text-sm font-black">{s.name}</strong><small className="block text-xs leading-relaxed text-[color:var(--muted)]">{s.tagline}</small></span>
                <ChevronLeft size={17} aria-hidden="true" className="shrink-0" />
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[color:var(--line)] bg-[#f4f1ff] p-2.5">
          <div>
            <p className="m-0 text-sm font-black">יש לכם עסק לאירועים?</p>
            <p className="m-0 text-xs leading-relaxed text-[color:var(--muted)]">כ־18 אלף כניסות בחודש בקצב הנוכחי, לכל אתר עוגה בוגה.</p>
          </div>
          <Link to="/suppliers/join" className={`inline-flex min-h-[44px] items-center gap-1 rounded-xl bg-[color:var(--violet)] px-3 text-sm font-black text-white no-underline hover:brightness-90 ${focus}`}>
            פתחו כרטיס ספק <ChevronLeft size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  )
}
