import { Link } from 'react-router-dom'
import { CalendarCheck, ChevronLeft, ClipboardList, Gamepad2, Gift, Store } from 'lucide-react'
import { RSVP_SPONSORS } from '../../data/sponsors'
import { logSponsorClick } from '../../utils/liveActivity'

const MAIN_LINKS = [
  { to: '/birthday', label: 'תכנון יום הולדת', note: 'רעיונות, הזמנות וצ׳ק־ליסט', Icon: Gift, primary: true },
  { to: '/games/birthday', label: 'משחקים למסיבה', note: 'לפי גיל, מקום וזמן', Icon: Gamepad2 },
  { to: '/suppliers', label: 'מצאו ספקים', note: 'צילום, מצגות ועוד', Icon: Store },
]
const TOOLS = [
  { to: '/rsvp', label: 'אישורי הגעה', Icon: CalendarCheck },
  { to: '/tools/bring-list?for=birthday', label: 'מי מביא מה?', Icon: ClipboardList },
]
const PROFILE_SLUG = { 'aluf-hamatzgot': 's-7ee7cbae', 'profeta-photography': 'profeta-photography' }
const FOUNDERS = RSVP_SPONSORS.filter(s => s.active && PROFILE_SLUG[s.id])
const focus = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--violet)]'

export default function BirthdayHomeTrial() {
  return (
    <section dir="rtl" aria-labelledby="birthday-home-trial-title"
      className="relative isolate mx-auto mb-6 max-w-6xl overflow-hidden rounded-[1.6rem] border border-[color:var(--line)] bg-[color:var(--card)] text-[color:var(--ink)] shadow-[var(--shadow-card)]">
      <div className="bg-[#f4f1ff] px-3 py-3 sm:px-8 sm:pb-7 sm:pt-7">
        <div className="grid grid-cols-[minmax(0,1fr)_52px] items-center gap-2 sm:grid-cols-[minmax(0,1fr)_155px] sm:gap-3 lg:grid-cols-[1fr_185px]">
          <div className="min-w-0">
            <p className="m-0 hidden rounded-full sm:inline-flex bg-[color:var(--card)] px-3 py-1 text-xs font-black text-[color:var(--violet)]">חוגגים עם עוגה בוגה</p>
            <h2 id="birthday-home-trial-title" className="m-0 text-[clamp(1.35rem,4.25vw,3rem)] sm:mb-1 sm:mt-2 font-black leading-[1.14] tracking-tight">יום הולדת שמתחיל בחיוך</h2>
            <p className="m-0 hidden text-sm font-medium sm:block leading-relaxed text-[color:var(--muted)] sm:text-base">מתכננים מסיבה, מוצאים משחקים וספקים, ושולחים הזמנה. הכול במקום אחד.</p>
          </div>
          <img src="/images/home-mascot-birthday.webp" alt="" width="720" height="720" decoding="async"
            className="aspect-square h-auto w-full object-contain" />
        </div>
        <nav aria-label="מתחילים לתכנן יום הולדת" className="mt-2 grid grid-cols-2 gap-1.5 sm:mt-4 sm:grid-cols-3 sm:gap-2.5">
          {MAIN_LINKS.map(({ to, label, note, Icon, primary }) => (
            <Link key={to} to={to} className={`flex min-h-11 min-w-0 items-center gap-1.5 rounded-xl border px-2 py-1 sm:min-h-[59px] sm:gap-3 sm:rounded-2xl sm:px-3 sm:py-2 no-underline transition-colors ${focus} ${primary ? 'col-span-2 border-[color:var(--violet)] bg-[color:var(--violet)] text-white! hover:brightness-90 sm:col-span-1' : 'border-[color:var(--line)] bg-white text-[color:var(--ink)] hover:bg-[#f4f1ff]'}`}>
              <Icon size={22} aria-hidden="true" className="size-4 shrink-0 sm:size-[22px]" />
              <span className="min-w-0 flex-1"><strong className="block text-xs font-black leading-tight sm:text-base">{label}</strong><small className={`hidden text-xs sm:block ${primary ? 'text-white' : 'text-[color:var(--muted)]'}`}>{note}</small></span>
              <ChevronLeft size={17} aria-hidden="true" className="hidden shrink-0 sm:block" />
            </Link>
          ))}
        </nav>
        <nav aria-label="כלי ארגון למסיבה" className="mt-1.5 grid grid-cols-2 gap-1.5 sm:mt-3 sm:flex sm:flex-wrap sm:gap-2">
          {TOOLS.map(({ to, label, Icon }) => (
            <Link key={to} to={to} className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-[color:var(--line)] bg-white px-1.5 text-xs font-bold text-[color:var(--violet)]! sm:gap-2 sm:px-3 sm:text-sm no-underline hover:bg-[#f4f1ff] ${focus}`}>
              <Icon size={17} aria-hidden="true" className="shrink-0" />{label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="border-t border-[color:var(--line)] bg-white px-3 py-2 sm:px-8 sm:py-5">
        <h3 className="m-0 text-sm font-black sm:text-lg">הספקים הראשונים בלוח</h3>
        <ul className="mb-0 mt-1 grid list-none grid-cols-2 gap-1.5 p-0 sm:mt-3 sm:gap-2.5">
          {FOUNDERS.map(s => (
            <li key={s.id}>
              <Link to={`/suppliers/${PROFILE_SLUG[s.id]}`} onClick={() => { try { logSponsorClick(s.id) } catch { /* optional analytics */ } }}
                className={`flex min-h-11 min-w-0 items-center gap-1.5 rounded-xl border border-[color:var(--line)] bg-[color:var(--card)] px-2 py-1 sm:min-h-[66px] sm:gap-3 sm:rounded-2xl sm:px-3 sm:py-2 text-[color:var(--ink)] no-underline hover:bg-[#f4f1ff] ${focus}`}>
                <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-md text-xs sm:size-9 sm:rounded-xl sm:text-base bg-[#f4f1ff]">{s.id === 'aluf-hamatzgot' ? '🎞️' : '📷'}</span>
                <span className="min-w-0 flex-1"><strong className="block text-xs font-black leading-tight sm:text-sm">{s.name}</strong><small className="hidden text-xs leading-relaxed text-[color:var(--muted)] sm:block">{s.tagline}</small></span>
                <ChevronLeft size={17} aria-hidden="true" className="hidden shrink-0 sm:block" />
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-1.5 flex items-center justify-between gap-1.5 rounded-xl border border-[color:var(--line)] bg-[#f4f1ff] px-2 py-1 sm:mt-3 sm:gap-2 sm:p-2.5">
          <div className="min-w-0">
            <p className="m-0 text-xs font-black sm:text-sm">יש לכם עסק לאירועים?</p>
            <p className="m-0 text-[11px] leading-tight text-[color:var(--muted)] sm:text-xs sm:leading-relaxed">כ־18 אלף כניסות בחודש בקצב הנוכחי, לכל אתר עוגה בוגה.</p>
          </div>
          <Link to="/suppliers/join" className={`inline-flex min-h-11 shrink-0 items-center gap-1 rounded-xl bg-[color:var(--violet)] px-2 text-xs font-black text-white! sm:px-3 sm:text-sm no-underline hover:brightness-90 ${focus}`}>
            פתחו כרטיס ספק <ChevronLeft size={16} aria-hidden="true" className="hidden sm:block" />
          </Link>
        </div>
      </div>
    </section>
  )
}
