import { Link } from 'react-router-dom'
import { logInviteCta } from '../../utils/liveActivity'
import { recordHomeKind } from '../../utils/experiments'
import { currentSeason, nextSeasons } from '../../data/holidaySeason'

// The next holiday on the home page, built like the Hanukkah block (HanukkahHome): Tu BiShvat now, then Purim, then
// Pesach (owner 16.12.2026). Tiles with real print previews, a booklet per grade, more pages, and links to the holidays
// that come after it so they get found early. Clicks are logged as invite-cta:home-<holiday>-<tile>.
const DAY = 86400000
function countdown(s, now) {
  if (now >= s.start) return `${s.name} שמח! הכול מוכן להדפסה`
  const days = Math.ceil((s.start - now) / DAY)
  return days <= 1 ? `${s.name} מחר — מדפיסים היום` : `עוד ${days} ימים ל${s.name} — מדפיסים מראש`
}

export default function HolidayHome() {
  const now = new Date(), s = currentSeason(now)
  if (!s) return null
  const hit = (key, to) => () => { recordHomeKind('click'); logInviteCta(`home-${s.id}-${key}`, to) }
  // Every tile has a real print preview in public/previews (scripts/print-previews.mjs; tests/holiday-season.test.mjs).
  const preview = to => `/previews/${to.slice(1).replace(/\//g, '--')}.jpg`
  return <section className="hk-home" aria-labelledby="hd-home-h" dir="rtl">
    <div className="hk-home-head">
      <p className="hk-home-count" suppressHydrationWarning>{countdown(s, now)}</p>
      <h2 id="hd-home-h" className="hk-home-h">{s.icon} הכול ל{s.name} — להדפסה בחינם</h2>
      <p className="hk-home-sub">{s.sub}</p>
    </div>
    <div className="hk-home-tiles">{s.tiles.map(([key, t, d, to], i) => { const img = preview(to); return (
      <Link key={key} to={to} onClick={hit(key, to)} className="hk-home-tile">
        {img ? <img src={img} alt={`תצוגה מקדימה: ${t}`} width="600" height="822" loading={i < 2 ? 'eager' : 'lazy'} decoding="async" />
          : <span aria-hidden="true" className="flex aspect-[600/822] w-full items-center justify-center rounded-xl bg-white text-7xl">{s.icon}</span>}
        <b>{t}</b><small>{d}</small><span className="hk-home-go">🖨️ להדפסה</span>
      </Link>) })}
    </div>
    {s.grades.length > 0 && <nav className="hk-home-grades" aria-label={`חוברת ${s.name} לפי כיתה`}><span>📒 חוברת {s.name} לכיתה:</span>
      {s.grades.map(([g, to]) => <Link key={to} to={to} onClick={hit('booklet', to)}>{g}</Link>)}
    </nav>}
    <div className="hk-home-more">
      {s.more.map(([e, t, to]) => <Link key={to} to={to} onClick={hit('more', to)}><span aria-hidden="true">{e}</span> {t}</Link>)}
      <Link to={s.hub} onClick={hit('all', s.hub)} className="hk-home-all">כל {s.name} ←</Link>
    </div>
    {nextSeasons(now).length > 0 && <p className="mt-2 text-center text-sm">ומתכוננים גם ל: {nextSeasons(now).map((x, i) => <span key={x.id}>{i ? ' · ' : ''}<Link to={x.hub} onClick={hit('next', x.hub)} className="font-bold underline">{x.icon} {x.name}</Link></span>)}</p>}
  </section>
}
