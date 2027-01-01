import { useEffect, useState } from 'react'
import { CALENDAR_HOST, calendarPath } from '../../utils/holidayCalendar'
import { logInviteCta } from '../../utils/liveActivity'
import CornerCard from '../ui/CornerCard'
import { markPop, popSeenToday, popWait } from '../../utils/onePop'
import { solemn } from '../../utils/solemn'

// The corner card of every holiday page (owner 22.12.2026): offers the holiday reminders calendar a few seconds after
// the visitor arrives. Once per visit, and never again after it was added; then the usual corner cards take the place.
// Clicks are counted as invite-cta:calendar-week-<app>-pop on the page they came from.
const DONE = 'buga-holiday-calendar'
const NAMES = [[/hanuk|dreidel/, 'חנוכה'], [/tu-?bishvat/, 'ט״ו בשבט'], [/purim/, 'פורים'], [/pesach|passover/, 'פסח'], [/haatzmaut/, 'יום העצמאות'], [/lag-?baomer/, 'ל״ג בעומר'],
  [/shavuot/, 'שבועות'], [/rosh-?hashana/, 'ראש השנה'], [/yom-?kippur/, 'יום כיפור'], [/sukkot/, 'סוכות'], [/sigd/, 'חג הסיגד']]
const offered = () => { try { return popSeenToday() || !!(localStorage.getItem(DONE) || sessionStorage.getItem(DONE)) } catch { return true } }
const mark = store => { try { store().setItem(DONE, '1') } catch { /* private mode */ } }

export default function HolidayCalendarPop({ pathname }) {
  const [skip] = useState(offered), [open, setOpen] = useState(false)
  useEffect(() => {
    if (skip) return
    let t
    const tryOpen = () => {
      if (document.hidden || document.querySelector('.buga-suggest')) { t = setTimeout(tryOpen, 4000); return }
      if (popSeenToday() || solemn(window.location.pathname)) return
      mark(() => sessionStorage); markPop(); setOpen(true)
    }
    t = setTimeout(tryOpen, Math.max(popWait(), 6000)) // only after two minutes on the site (owner, 1.1.2027)
    return () => clearTimeout(t)
  }, [skip])
  if (skip) return <CornerCard pathname={pathname} />
  if (!open) return null
  const name = NAMES.find(([re]) => re.test(pathname))?.[1]
  const webcal = `webcal://${CALENDAR_HOST}${calendarPath('week')}`
  const google = `https://calendar.google.com/calendar/render?cid=${encodeURIComponent(webcal)}`
  const add = app => { mark(() => localStorage); logInviteCta(`calendar-week-${app}-pop`, pathname); setTimeout(() => setOpen(false), 300) }
  const btn = 'flex min-h-[44px] flex-1 items-center justify-center rounded-xl px-3 text-center font-bold'
  return <aside role="complementary" aria-label="תזכורת ביומן לחגים" dir="rtl"
    className="no-print buga-ad no-present fixed bottom-20 left-4 z-40 w-[min(21rem,calc(100vw-2rem))] rounded-2xl border-2 border-[var(--border)] bg-sky-50 p-4 text-slate-900 shadow-[4px_4px_0_var(--border)] buga-fade-in">
    <button type="button" onClick={() => setOpen(false)} aria-label="סגירה" className="absolute left-1 top-1 flex h-11 w-11 items-center justify-center text-xl font-bold">✕</button>
    <p className="pl-8 text-lg font-bold leading-snug"><span aria-hidden="true">📅 </span>{name ? `להזכיר לכם לפני ${name} ולפני כל חג?` : 'להזכיר לכם לפני כל חג?'}</p>
    <p className="mt-1 text-sm">היומן שלכם יזכיר שבוע מראש, עם קישור לדפים להדפסה. בלי הרשמה ובלי מייל.</p>
    <div className="mt-3 flex gap-2">
      <a href={google} target="_blank" rel="noopener" onClick={() => add('google')} className={`${btn} bg-slate-900 text-white`}>יומן גוגל</a>
      <a href={webcal} onClick={() => add('apple')} className={`${btn} border-2 border-slate-800 bg-white`}>אייפון / אאוטלוק</a>
    </div>
  </aside>
}
