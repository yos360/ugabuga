import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../components/ui/SEO'
import { faqSchema } from '../components/ui/SeoBody'
import CodeLock from './CodeLock'
import { LOCKS } from './locks'
import { dayNo } from './core'

// /lock (owner, 2.1.2027: "חידה חדשה… עם העיצוב החדש… אבל חידה קשה"): the hard riddle of the film, and a new lock every day at three levels.
// ?n=1 opens the lock of the film. The answer is never written here, in the film or in a caption: a code that fits every line opens it.
const NUM = { 1: 'ספרה אחת', 2: 'שתי ספרות', 3: 'שלוש ספרות' }
const right = n => (n === 1 ? 'נכונה' : 'נכונות')
const T = {
  rtl: true, code: 'הקוד', place: 'מקום', empty: 'ריק', levels: 'רמת קושי', clues: 'הרמזים', level: { 3: 'קל, 3 ספרות', 4: 'קשה, 4 ספרות', 5: 'לאלופים, 5 ספרות' },
  clue: (a, b) => (!a && !b ? 'אף ספרה לא נכונה' : a && b ? `${NUM[a]} ${right(a)} ובמקום, ו${b === 1 ? 'עוד אחת' : 'עוד שתיים'} ${right(b)} לא במקום` : a ? `${NUM[a]} ${right(a)}, והיא במקום הנכון`.replace('והיא', a === 1 ? 'והיא' : 'והן') : `${NUM[b]} ${right(b)}, אבל לא במקום`),
  cross: d => `לסמן שהספרה ${d} לא בקוד`, start: 'מה הקוד?', fill: 'חסרות עוד ספרות.', miss: n => `לא נפתח. הקוד הזה לא מסתדר עם שורה ${n}.`, won: (n, h) => `נפתח! ${n === 1 ? 'בניסיון הראשון' : `אחרי ${n} ניסיונות`}${h ? '' : ', בלי רמזים'}`,
  open: 'לפתוח', back: 'למחוק', hint: 'רמז', hintOut: 'הספרות שנמחקו לא נמצאות בקוד.', hintPlace: n => `גילינו את הספרה במקום ${n} משמאל.`, share: 'לשלוח את החידה לחבר', harder: 'מנעול קשה יותר',
  tip: 'לחיצה על ספרה ברמזים מוחקת אותה בכל השורות. ככה קל לראות מה נשאר.',
}
const FAQ = [
  { q: 'איך פותרים חידת קוד?', a: 'מתחילים מהשורה שבה אף ספרה לא נכונה ומוחקים את הספרות שלה מכל השורות. אחר כך משווים בין שתי שורות שיש בהן אותה ספרה, ובודקים באיזה מקום היא יכולה לעמוד.' },
  { q: 'יש רק תשובה אחת?', a: 'כן. כל מנעול נבדק מול כל הקודים האפשריים, ורק קוד אחד מתאים לכל השורות.' },
  { q: 'לאיזה גיל זה מתאים?', a: 'מנעול של 3 ספרות מתאים בערך מכיתה ג׳. ארבע וחמש ספרות הן אתגר גם למבוגרים.' },
  { q: 'מתי מתחלף המנעול?', a: 'כל יום בחצות יש מנעול חדש בכל אחת משלוש הרמות, בחינם ובלי הרשמה.' },
]
const MORE = [['/riddles', 'עוד חידות'], ['/board', 'חידת היום בלוח'], ['/escape-rooms', 'חדרי בריחה'], ['/logic-puzzles', 'חידות היגיון'], ['/online-games/matchsticks', 'חידות גפרורים']]

export default function LockPage() {
  const [no, setNo] = useState(1), [today, setToday] = useState(null)
  useEffect(() => { const d = dayNo(Date.now(), 'Asia/Jerusalem'), n = +new URLSearchParams(location.search).get('n'); setToday(d); setNo(Number.isInteger(n) && n > 0 && n <= d ? n : d) }, [])
  const share = async () => {
    const url = `https://ugabuga.co.il/lock${no === 1 ? '?n=1' : `?n=${no}`}`, text = 'חידה קשה: מה הקוד שפותח את המנעול?'
    try { if (navigator.share) await navigator.share({ text, url }); else window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, '_blank', 'noopener') } catch { /* closed */ }
  }
  return <div className="mx-auto max-w-6xl px-4 py-8">
    <SEO title="חידה קשה: מצאו את הקוד ופתחו את המנעול" description="חידת קוד קשה עם תשובה אחת: חמישה רמזים, ארבע ספרות ומנעול שנפתח. מנעול חדש כל יום בשלוש רמות, בחינם ובלי הרשמה." path="/lock" structuredData={faqSchema(FAQ)} />
    <header className="mb-6 text-center">
      <h1 className="text-4xl">חידה קשה: מה הקוד?</h1>
      <p className="mx-auto mt-2 max-w-xl text-lg">קוראים את הרמזים, מוצאים את הקוד ופותחים את המנעול. רק קוד אחד מתאים לכולם.</p>
    </header>
    <CodeLock key={no} locks={LOCKS} no={no} today={today} t={T} share={share} />
    {today > 1 && <p className="mt-6 text-center font-bold"><button type="button" className="min-h-11 underline underline-offset-4" onClick={() => setNo(no === 1 ? today : 1)}>{no === 1 ? 'למנעול של היום' : 'למנעול מהסרטון'}</button></p>}
    <section className="mx-auto mt-14 max-w-3xl">
      <h2 className="text-3xl">שאלות על המנעול</h2>
      <dl className="mt-4 grid gap-5">{FAQ.map(f => <div key={f.q}><dt className="text-xl font-bold">{f.q}</dt><dd className="mt-1 text-lg">{f.a}</dd></div>)}</dl>
      <nav aria-label="עוד חידות" className="mt-8 flex flex-wrap gap-3">{MORE.map(([to, l]) => <Link key={to} to={to} className="inline-flex min-h-12 items-center rounded-full bg-[var(--ink)] px-6 text-lg font-bold text-white">{l}</Link>)}</nav>
    </section>
  </div>
}
