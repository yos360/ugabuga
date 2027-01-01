import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { rememberPage, worthKeeping } from '../../utils/myBuga'
import { WELCOME_KEY, welcomeBackDue } from '../../utils/welcomeBack'
import { markPop, popSeenToday, popWait } from '../../utils/onePop'

// A small toast at the bottom for visitors who came back on another day — once a day, gone after 7 s.
// quiet: only the page memory works, without the toast (owner, 29.12.2026: every pop-up is the brain training).
export default function WelcomeBack({ quiet }) {
  // The last pages this device used, for "continue" on the home page. After 8 seconds: a real visit.
  const { pathname } = useLocation()
  useEffect(() => {
    if (!worthKeeping(pathname, location.search)) return undefined
    const t = setTimeout(() => { if (!document.querySelector('meta[name=robots][content*=noindex]')) rememberPage(pathname, document.title) }, 8000)
    return () => clearTimeout(t)
  }, [pathname])
  const [show, setShow] = useState(() => {
    try {
      // One pop-up a day in all: this greeting comes only on days without the corner card's turn (one day in five).
      // Owner, 1.1.2027: no pop-up in the first two minutes on the site, so this greeting on arrival rests.
      if (quiet || popWait() > 0 || popSeenToday() || new Date().getDate() % 5) return false
      if (!welcomeBackDue(JSON.parse(localStorage.getItem('buga-visit-days') || 'null'), localStorage.getItem(WELCOME_KEY))) return false
      localStorage.setItem(WELCOME_KEY, new Date().toDateString()); markPop()
      return true
    } catch { return false }
  })
  useEffect(() => {
    if (!show) return undefined
    const t = setTimeout(() => setShow(false), 7000)
    return () => clearTimeout(t)
  }, [show])
  if (!show) return null
  return <div role="status" dir="rtl" className="no-print buga-ad no-present fixed inset-x-0 bottom-20 z-50 mx-auto flex w-fit max-w-[92vw] items-center gap-2 rounded-2xl border-2 border-slate-800 bg-[var(--postit,#fff3a8)] px-4 py-2 text-slate-900 shadow-[0_4px_0_#1e293b] buga-fade-in">
    <span className="text-lg font-bold">👋 ברוכים השבים לעוגה בוגה!</span>
    <Link to="/new" onClick={() => setShow(false)} className="text-sm font-bold underline">מה חדש?</Link>
    <button type="button" onClick={() => setShow(false)} aria-label="סגירת הברכה" className="grid h-8 w-8 place-items-center rounded-full text-lg hover:bg-black/10">×</button>
  </div>
}
