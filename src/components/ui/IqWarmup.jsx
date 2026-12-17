
import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { getConsent } from '../../utils/consentBanner'

const sample = [[0, 1, 'למעלה'], [90, 2, 'ימינה'], [180, 3, 'למטה']]
const options = [[0, 4, 'למעלה'], [270, 3, 'שמאלה'], [270, 4, 'שמאלה'], [90, 4, 'ימינה']]
const correct = 2
const describe = ([, dots, direction]) => 'חץ ' + direction + ', ' + ['','נקודה אחת','שתי נקודות','שלוש נקודות','ארבע נקודות'][dots]

export function trackIqEntry(stage, surface) {
  try { if (getConsent() === 'yes') window.gtag?.('event', stage, { surface }) } catch { /* Analytics is optional. */ }
}
function Tile({ tile: [angle, dots] }) {
  return <svg viewBox="0 0 54 54" width="54" height="54" aria-hidden="true" className="block h-12 w-12 max-w-full">
    <path d="M27 29V9m-7 7 7-7 7 7" transform={'rotate(' + angle + ' 27 19)'} fill="none" stroke="#1e3a8a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    {Array.from({ length: dots }, (_, i) => <circle key={i} cx={27+(i-(dots-1)/2)*8} cy="43" r="2.6" fill="#9a3412" />)}
  </svg>
}

export default function IqWarmup({ surface, onStart, onFollow }) {
  const [choice, setChoice] = useState(null)
  const heading = useId()
  const card = useRef(null), reported = useRef(false), answered = useRef(false)
  useEffect(() => {
    const target = card.current
    if (!target || !('IntersectionObserver' in window)) return undefined
    let visible = false
    const report = () => {
      if (!visible || reported.current || getConsent() !== 'yes') return
      reported.current = true
      trackIqEntry('iq_warmup_view', surface)
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting && entry.intersectionRatio >= 0.4)
      report()
    }, { threshold: 0.4 })
    observer.observe(target)
    window.addEventListener('buga:consent', report)
    return () => { observer.disconnect(); window.removeEventListener('buga:consent', report) }
  }, [surface])
  function pick(i) {
    if (answered.current) return
    answered.current = true
    setChoice(i)
    trackIqEntry('iq_warmup_answer', surface)
  }
  const action = choice === null ? 'אפשר גם לדלג למבחן המלא ←' : 'למבחן החשיבה המלא ←'
  return <section ref={card} aria-labelledby={heading} dir="rtl" data-iq-warmup={surface}
    className="no-print mx-auto my-4 w-full max-w-xl rounded-3xl border-2 border-blue-900 bg-blue-50 p-4 text-slate-950 sm:p-5">
    <p className="m-0 text-sm font-bold text-blue-800">חידה אחת · בלי שעון · בלי הרשמה</p>
    <h2 id={heading} className="mb-1 mt-1 text-xl font-black sm:text-2xl">איזה ציור ממשיך את הסדרה?</h2>
    <p className="m-0 text-sm">קוראים את הסדרה משמאל לימין.</p>
    <ol dir="ltr" aria-label="הסדרה משמאל לימין" className="mx-auto my-3 grid max-w-xs list-none grid-cols-4 gap-2 p-0">
      {sample.map(tile => <li key={tile[0]} className="grid min-w-0 place-items-center rounded-xl border border-blue-200 bg-white">
        <span className="sr-only">{describe(tile)}</span><Tile tile={tile} />
      </li>)}
      <li className="grid min-w-0 place-items-center rounded-xl border-2 border-dashed border-blue-400 text-2xl font-black"><span aria-hidden="true">?</span><span className="sr-only">הציור החסר</span></li>
    </ol>
    <div dir="ltr" role="group" aria-label="אפשרויות לתשובה" className="mx-auto grid max-w-xs grid-cols-4 gap-2">
      {options.map((tile, i) => <button key={i} type="button" dir="rtl" onClick={() => pick(i)}
        aria-label={'אפשרות ' + (i+1) + ': ' + describe(tile)} aria-pressed={choice === i} aria-disabled={choice !== null}
        className={'grid min-h-14 min-w-0 place-items-center rounded-xl border-2 bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ' + (choice !== null && i === correct ? 'border-green-700' : choice === i ? 'border-rose-700' : 'border-blue-200 hover:border-blue-700')}>
        <Tile tile={tile} />
      </button>)}
    </div>
    <div role="status" aria-live="polite" className="mt-3 text-sm leading-relaxed">
      {choice !== null && <><strong>{choice === correct ? 'בדיוק!' : 'התשובה היא חץ שמאלה וארבע נקודות.'}</strong>{' '}בכל ציור החץ מסתובב רבע סיבוב בכיוון השעון, ונוספת נקודה אחת.</>}
    </div>
    {onStart ? <button type="button" onClick={onStart} className="mt-2 min-h-11 rounded-lg px-2 font-bold text-blue-900 underline">{action}</button>
      : <Link to="/iq-test" state={{ iqWarmupSource: surface }} onClick={onFollow} className="mt-2 inline-flex min-h-11 items-center rounded-lg px-2 font-bold text-blue-900 underline">{action}</Link>}
  </section>
}
