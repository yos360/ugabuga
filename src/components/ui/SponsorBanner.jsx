import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { sponsorForPath, SPONSOR_LABEL } from '../../data/sponsors'
import { pickCard } from '../../data/ownBanners'
import { logSponsorClick } from '../../utils/liveActivity'

// A small, clearly marked sponsored card ("פרסומת") for topic pages. Place it once per page,
// below the main content (never above the H1). It picks the active sponsor whose placements
// match the current path and renders nothing when there is none, in the kids zone, or after
// the visitor closed it (hidden for 14 days). Hidden in print.
const HIDE_DAYS = 14
const hideKey = id => `buga-sponsor-hidden:${id}`

function isHidden(id) {
  try {
    const until = Number(localStorage.getItem(hideKey(id)) || 0)
    return until > Date.now()
  } catch { return false }
}
function hide(id) {
  try { localStorage.setItem(hideKey(id), String(Date.now() + HIDE_DAYS * 864e5)) } catch { /* ignore */ }
}
// Counted twice: Google Analytics (event `sponsor_click`) and the owner's own report
// (/admin/activity → "לחיצות על באנרים"). Neither ever blocks the link.
function trackClick(sponsor) {
  try { if (typeof window.gtag === 'function') window.gtag('event', 'sponsor_click', { sponsor_id: sponsor.id, page_path: window.location.pathname, link_url: sponsor.url }) } catch { /* ignore */ }
  try { logSponsorClick(sponsor.id) } catch { /* ignore */ }
}

const TURN_KEY = 'buga-card-turn'
// Each page view is the next turn, kept on this device, so the same person sees another tool every time.
function nextTurn() {
  try {
    const n = Number(localStorage.getItem(TURN_KEY))
    const turn = localStorage.getItem(TURN_KEY) !== null && Number.isInteger(n) && n >= 0 ? n : 0
    localStorage.setItem(TURN_KEY, String((turn + 1) % 90))
    return turn
  } catch { return Math.floor(Math.random() * 90) }
}

function Advertise() {
  return <p className="m-0 mt-2 text-center text-sm sm:text-base">
    <Link to="/advertise" className="font-bold text-[var(--ink)] underline decoration-dashed underline-offset-4">📣 עסקים שמעוניינים לפרסם בעוגה בוגה — דברו איתנו ←</Link>
  </p>
}

function OwnCard({ card, onClose, className }) {
  const click = () => trackClick({ id: card.id, url: card.to })
  return <div className={`sponsor-banner no-print buga-ad mx-auto my-10 w-full max-w-3xl ${className}`} dir="rtl">
    <aside aria-label={`חדש בעוגה בוגה: ${card.title}`} data-sponsor={card.id} className="relative border-2 border-slate-800 px-4 pb-4 pt-3 text-slate-900 wobbly sketch-shadow" style={{ background: card.bg }}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="rounded-full bg-slate-900 px-3 py-1 text-sm font-black text-amber-300">✨ חדש בעוגה בוגה</span>
        <button type="button" onClick={onClose} aria-label="סגירה" className="-m-2 flex h-11 w-11 items-center justify-center rounded-full text-xl leading-none text-slate-700 hover:bg-white/60">×</button>
      </div>
      <div className="flex items-center gap-3 sm:gap-6">
        <span className="relative shrink-0" aria-hidden="true">
          <img src="/sponsors/buga-new.webp" width="268" height="300" alt="" loading="lazy" decoding="async" className="block h-auto w-[84px] sm:w-[118px]" />
          <span className="absolute -bottom-1 -left-2 grid h-11 w-11 place-items-center rounded-full border-2 border-slate-800 bg-white text-2xl">{card.icon}</span>
        </span>
        <div className="min-w-0 flex-1">
          <p className="m-0 text-2xl font-black leading-tight sm:text-3xl">{card.title}</p>
          <p className="m-0 mt-1 text-base leading-relaxed">{card.text}</p>
          <Link to={card.to} onClick={click} className="mt-3 inline-flex min-h-[44px] items-center rounded-xl border-2 border-slate-800 bg-orange-500 px-5 py-2 text-lg font-black text-slate-950 hover:bg-orange-400">{card.cta}</Link>
        </div>
      </div>
    </aside>
    <Advertise />
  </div>
}

export default function SponsorBanner({ className = '' }) {
  const { pathname } = useLocation()
  const [pick, setPick] = useState(null)
  useEffect(() => { setPick({ path: pathname, card: pickCard(pathname, nextTurn(), isHidden) }) }, [pathname])
  if (!pick?.card || pick.path !== pathname) return null
  if (pick.card.own) return <OwnCard card={pick.card.own} className={className} onClose={() => { hide(pick.card.own.id); setPick(null) }} />
  return <SponsorCard className={className} />
}

function SponsorCard({ className }) {
  const { pathname } = useLocation()
  const sponsor = /^\/kids(\/|$)/.test(pathname) ? null : sponsorForPath(pathname)
  const [closedId, setClosedId] = useState(null)
  if (!sponsor || closedId === sponsor.id || isHidden(sponsor.id)) return null

  const close = () => { hide(sponsor.id); setClosedId(sponsor.id) }
  const img = sponsor.image
  return (
    <div className={`sponsor-banner no-print buga-ad mx-auto my-10 w-full max-w-3xl ${className}`} dir="rtl">
      <style>{'@media print{.sponsor-banner{display:none!important}}'}</style>
      <aside aria-label={`${SPONSOR_LABEL}: ${sponsor.name}`} data-sponsor={sponsor.id}
        className="relative border-2 border-[var(--border)] bg-[var(--card)] px-4 pb-4 pt-3 wobbly sketch-shadow">
        <div className="mb-2 flex items-center justify-between gap-2 text-xs">
          <span className="rounded-full border border-[var(--border)] bg-[var(--postit)] px-2 py-0.5 font-bold text-[var(--ink)]">{sponsor.label || SPONSOR_LABEL} · בשיתוף {sponsor.name}</span>
          <button type="button" onClick={close} aria-label="סגירת הפרסומת"
            className="-m-2 flex h-9 w-9 items-center justify-center rounded-full text-xl leading-none text-[var(--muted-foreground)] hover:bg-[var(--postit)]">×</button>
        </div>
        <div className="flex items-center gap-3 sm:gap-5">
          {img && <a href={sponsor.url} target="_blank" rel="sponsored noopener" onClick={() => trackClick(sponsor)} tabIndex={-1}
            className="shrink-0 -rotate-2 overflow-hidden rounded-xl border-2 border-[var(--border)] bg-white p-1 transition-transform hover:rotate-0">
            <img src={img.src} width={img.width} height={img.height} alt={img.alt} loading="lazy" decoding="async"
              className="block h-[88px] w-[88px] object-contain sm:h-[120px] sm:w-[120px]" />
          </a>}
          <div className="min-w-0 flex-1">
            <p className="m-0 font-hand text-2xl font-bold leading-tight sm:text-3xl">{sponsor.title}</p>
            <p className="m-0 mt-1 text-sm leading-relaxed text-[var(--foreground)]/80 sm:text-base">{sponsor.text}</p>
            <a href={sponsor.url} target="_blank" rel="sponsored noopener" onClick={() => trackClick(sponsor)}
              className="wobbly-sm sketch-shadow sketch-press mt-3 inline-flex min-h-[44px] items-center border-2 border-[var(--ink)] bg-[var(--postit)] px-4 py-2 font-bold text-[var(--ink)]">
              {sponsor.cta}
            </a>
          </div>
        </div>
      </aside>
      <Advertise />
    </div>
  )
}
