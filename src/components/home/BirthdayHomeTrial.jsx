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
      <div className="relative bg-[linear-gradient(120deg,#efe9ff,#e3f7ff)] px-3 py-3 sm:px-8 sm:pb-7 sm:pt-7">
        <BalloonBackdrop />
        <div className="relative grid grid-cols-[minmax(0,1fr)_52px] items-center gap-2 sm:grid-cols-[minmax(0,1fr)_155px] sm:gap-3 lg:grid-cols-[1fr_185px]">
          <div className="min-w-0">
            <p className="hp-discover-tag m-0 hidden sm:inline-flex">חוגגים עם עוגה בוגה</p>
            <h2 id="birthday-home-trial-title" className="m-0 text-[clamp(1.35rem,4.25vw,3rem)] sm:mb-1 sm:mt-2 font-black leading-[1.14] tracking-tight">יום הולדת שמתחיל בחיוך</h2>
            <p className="m-0 hidden text-sm font-medium sm:block leading-relaxed text-[color:var(--muted)] sm:text-base">מתכננים מסיבה, מוצאים משחקים וספקים, ושולחים הזמנה. הכול במקום אחד.</p>
          </div>
          <img src="/images/home-mascot-birthday.webp" alt="" width="720" height="720" decoding="async"
            className="aspect-square h-auto w-full object-contain" />
        </div>
        <nav aria-label="מתחילים לתכנן יום הולדת" className="relative mt-2 grid grid-cols-2 gap-1.5 sm:mt-4 sm:grid-cols-3 sm:gap-2.5">
          {MAIN_LINKS.map(({ to, label, note, emoji, primary }) => (
            <Link key={to} to={to} className={`flex min-h-11 min-w-0 items-center gap-1.5 rounded-xl border px-2 py-1 sm:min-h-[59px] sm:gap-3 sm:rounded-2xl sm:px-3 sm:py-2 no-underline transition-colors ${focus} ${primary ? 'hp-exp-cta col-span-2 justify-start! whitespace-normal! px-2! text-white! hover:brightness-90 sm:col-span-1 sm:px-3!' : 'border-[color:var(--line)] bg-white text-[color:var(--ink)] hover:bg-[#f4f1ff]'}`}>
              <span aria-hidden="true" className={`grid size-7 shrink-0 place-items-center rounded-lg text-base sm:size-9 sm:text-xl ${primary ? 'bg-white/20' : 'bg-[#f4f1ff]'}`}>{emoji}</span>
              <span className="min-w-0 flex-1"><strong className="block text-sm font-extrabold leading-tight sm:text-base">{label}</strong><small className={`hidden text-xs sm:block ${primary ? 'text-white' : 'text-[color:var(--muted)]'}`}>{note}</small></span>
              <ChevronLeft size={17} aria-hidden="true" className="hidden shrink-0 sm:block" />
            </Link>
          ))}
        </nav>
        <nav aria-label="כלי ארגון למסיבה" className="relative mt-1.5 grid grid-cols-2 gap-1.5 sm:mt-3 sm:flex sm:flex-wrap sm:gap-2">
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

// Soft party balloons behind the birthday hero, in the UGABUGA logo colours (purple, yellow, orange, blue, pink, green).
const BALLOONS = [
  { x: 4, y: 52, s: 1.15, c: '#6d3ff0', d: 0 }, { x: 13, y: 8, s: 0.8, c: '#ffc93c', d: 1.2 },
  { x: 22, y: 62, s: 0.7, c: '#29a8ff', d: 2.1 }, { x: 34, y: 2, s: 0.65, c: '#ff4f8b', d: 0.7 },
  { x: 47, y: 58, s: 0.6, c: '#3ccf6e', d: 1.6 }, { x: 58, y: 4, s: 0.72, c: '#ff8a1e', d: 2.6 },
  { x: 70, y: 60, s: 0.85, c: '#ffc93c', d: 0.4 }, { x: 80, y: 0, s: 0.62, c: '#29a8ff', d: 1.9 },
  { x: 91, y: 44, s: 1, c: '#ff4f8b', d: 1.1 },
]
function BalloonBackdrop() {
  return (
    <div aria-hidden="true" className="ug-balloons pointer-events-none absolute inset-0 overflow-hidden">
      <style>{`.ug-balloons svg{position:absolute;opacity:.32;animation:ugFloat 7s ease-in-out infinite alternate}
@keyframes ugFloat{from{transform:translateY(0) rotate(-3deg)}to{transform:translateY(-14px) rotate(3deg)}}
@media (max-width:640px){.ug-balloons svg{opacity:.22}}
@media (prefers-reduced-motion:reduce){.ug-balloons svg{animation:none}}`}</style>
      {BALLOONS.map((b, i) => (
        <svg key={i} viewBox="0 0 60 120" width={60 * b.s} height={120 * b.s}
          style={{ left: `${b.x}%`, top: `${b.y}%`, animationDelay: `-${b.d}s` }}>
          <path d="M30 76 Q26 92 32 104 Q37 114 30 120" fill="none" stroke={b.c} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M30 4 C48 4 56 20 56 36 C56 56 40 72 30 74 C20 72 4 56 4 36 C4 20 12 4 30 4 Z" fill={b.c} />
          <path d="M27 74 L33 74 L31 79 L29 79 Z" fill={b.c} />
          <ellipse cx="20" cy="24" rx="5" ry="9" fill="#fff" opacity=".45" transform="rotate(-25 20 24)" />
        </svg>
      ))}
    </div>
  )
}
