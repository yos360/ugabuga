import { Link } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import { RSVP_SPONSORS } from '../../data/sponsors'
import { logSponsorClick } from '../../utils/liveActivity'

const MAIN_LINKS = [
  { to: '/birthday', label: 'תכנון יום הולדת', note: 'רעיונות, הזמנות וצ׳ק־ליסט', emoji: '🎂', primary: true },
  { to: '/games/birthday', label: 'משחקים למסיבה', note: 'לפי גיל, מקום וזמן', emoji: '🎮' },
  { to: '/suppliers', label: 'מצאו ספקים', note: 'צילום, מצגות ועוד', emoji: '🎪' },
]
const TOOLS = [
  { to: '/rsvp', label: 'אישורי הגעה', emoji: '💌' },
  { to: '/tools/bring-list?for=birthday', label: 'מי מביא מה?', emoji: '🧺' },
]
const PROFILE_SLUG = { 'aluf-hamatzgot': 's-7ee7cbae', 'profeta-photography': 'profeta-photography' }
const FOUNDERS = [
  ...RSVP_SPONSORS.filter(s => s.active && PROFILE_SLUG[s.id]).map(s => ({
    ...s, slug: PROFILE_SLUG[s.id], emoji: s.id === 'aluf-hamatzgot' ? '🎞️' : '📷',
  })),
  {
    id: 'jordi-bar',
    slug: 's-e425346b',
    name: 'JORDI-BAR – בר קוקטיילים נייד',
    tagline: 'בר קוקטיילים נייד ועמדת שייקים טריים לאירועים',
    emoji: '🍹',
  },
]
const focus = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--violet)]'

export default function BirthdayHomeTrial() {
  return (
    <section dir="rtl" aria-labelledby="birthday-home-trial-title"
      className="relative isolate mx-auto mb-6 max-w-6xl overflow-hidden rounded-[1.6rem] border border-[color:var(--line)] bg-[color:var(--card)] text-[color:var(--ink)] shadow-[var(--shadow-card)]">
      <div className="bg-[linear-gradient(120deg,#efe9ff,#e3f7ff)] px-3 py-3 sm:px-8 sm:pb-7 sm:pt-7">
        <div className="grid grid-cols-[minmax(0,1fr)_52px] items-center gap-2 sm:grid-cols-[minmax(0,1fr)_155px] sm:gap-3 lg:grid-cols-[1fr_185px]">
          <div className="min-w-0">
            <p className="hp-discover-tag m-0 hidden sm:inline-flex">חוגגים עם עוגה בוגה</p>
            <h2 id="birthday-home-trial-title" className="m-0 text-[clamp(1.35rem,4.25vw,3rem)] sm:mb-1 sm:mt-2 font-black leading-[1.14] tracking-tight">יום הולדת שמתחיל בחיוך</h2>
            <p className="m-0 hidden text-sm font-medium sm:block leading-relaxed text-[color:var(--muted)] sm:text-base">מתכננים מסיבה, מוצאים משחקים וספקים, ושולחים הזמנה. הכול במקום אחד.</p>
          </div>
          <img src="/images/home-mascot-birthday.webp" alt="" width="720" height="720" decoding="async"
            className="aspect-square h-auto w-full object-contain" />
        </div>
        <nav aria-label="מתחילים לתכנן יום הולדת" className="mt-2 grid grid-cols-2 gap-1.5 sm:mt-4 sm:grid-cols-3 sm:gap-2.5">
          {MAIN_LINKS.map(({ to, label, note, emoji, primary }) => (
            <Link key={to} to={to} className={`flex min-h-11 min-w-0 items-center gap-1.5 rounded-xl border px-2 py-1 sm:min-h-[59px] sm:gap-3 sm:rounded-2xl sm:px-3 sm:py-2 no-underline transition-colors ${focus} ${primary ? 'hp-exp-cta col-span-2 justify-start! whitespace-normal! px-2! text-white! hover:brightness-90 sm:col-span-1 sm:px-3!' : 'border-[color:var(--line)] bg-white text-[color:var(--ink)] hover:bg-[#f4f1ff]'}`}>
              <span aria-hidden="true" className={`grid size-7 shrink-0 place-items-center rounded-lg text-base sm:size-9 sm:text-xl ${primary ? 'bg-white/20' : 'bg-[#f4f1ff]'}`}>{emoji}</span>
              <span className="min-w-0 flex-1"><strong className="block text-sm font-extrabold leading-tight sm:text-base">{label}</strong><small className={`hidden text-xs sm:block ${primary ? 'text-white' : 'text-[color:var(--muted)]'}`}>{note}</small></span>
              <ChevronLeft size={17} aria-hidden="true" className="hidden shrink-0 sm:block" />
            </Link>
          ))}
        </nav>
        <nav aria-label="כלי ארגון למסיבה" className="mt-1.5 grid grid-cols-2 gap-1.5 sm:mt-3 sm:flex sm:flex-wrap sm:gap-2">
          {TOOLS.map(({ to, label, emoji }) => (
            <Link key={to} to={to} className={`hp-exp-chip min-h-11! justify-center gap-1.5 px-1.5! text-sm! hover:bg-[#f4f1ff] sm:gap-2 sm:px-3! ${focus}`}>
              <span aria-hidden="true" className="shrink-0 text-sm">{emoji}</span>{label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="border-t border-[color:var(--line)] bg-white px-3 py-2 sm:px-8 sm:py-5">
        <h3 className="m-0 text-sm font-black sm:text-lg">הספקים הראשונים בלוח</h3>
        <ul className="mb-0 mt-1 grid list-none grid-cols-2 gap-1.5 p-0 sm:mt-3 sm:grid-cols-3 sm:gap-2.5">
          {FOUNDERS.map(s => (
            <li key={s.id}>
              <Link to={`/suppliers/${s.slug}`} onClick={() => { try { logSponsorClick(s.id) } catch { /* optional analytics */ } }}
                className={`flex min-h-11 min-w-0 items-center gap-1.5 rounded-xl border border-[color:var(--line)] bg-[color:var(--card)] px-2 py-1 sm:min-h-[66px] sm:gap-3 sm:rounded-2xl sm:px-3 sm:py-2 text-[color:var(--ink)] no-underline hover:bg-[#f4f1ff] ${focus}`}>
                <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-md text-xs sm:size-9 sm:rounded-xl sm:text-base bg-[#f4f1ff]">{s.emoji}</span>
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
          <Link to="/suppliers/join" className={`hp-exp-cta min-h-11! w-auto! shrink-0 gap-1 px-2! text-xs! text-white! sm:px-3! sm:text-sm! no-underline hover:brightness-90 ${focus}`}>
            פתחו כרטיס ספק <ChevronLeft size={16} aria-hidden="true" className="hidden sm:block" />
          </Link>
        </div>
      </div>
    </section>
  )
}
