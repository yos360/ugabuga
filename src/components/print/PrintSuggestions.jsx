import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { recommendPrintables } from '../../data/printablesCatalog'
import { trackPrintEvent } from '../../utils/printEvents'
import { seasonPrintOffer } from '../../data/seasonPrintOffer'
import { gradeLinks, GRADES, myGrade, saveGrade } from '../../utils/myBuga'
import { logInviteCta } from '../../utils/liveActivity'
import '../../rate-us.js'
import './print-suggest.css'

// "Already printing? Maybe also…" — two small links shown after the print dialog opened or a PDF was
// saved, never before. A small card at the bottom on phones and in the corner on larger screens. It opens as a
// popover so it sits above an open print preview without blocking it, and it is hidden from the printed page.
export default function PrintSuggestions({ detail, onFinish }) {
  const dialog = useRef(null)
  // Until Hanukkah ends, the holiday leads the card on every page that isn't already about it.
  // Owner, 23.12.2026: one tap, once per device — who the page was for. It only changes what is offered here and on the home page.
  const [who, setWho] = useState(() => { try { return localStorage.getItem('buga-who') || (myGrade() ? 'class' : '') } catch { return 'x' } }), [grade, setGrade] = useState(myGrade)
  const pickWho = w => { setWho(w); try { localStorage.setItem('buga-who', w) } catch { /* private mode */ } logInviteCta(`print-who-${w}`, detail.path); if (w === 'gan') pickGrade('gan') }
  const pickGrade = g => { saveGrade(g); setGrade(g); try { window.dispatchEvent(new Event('buga-grade')) } catch { /* old browser */ } }
  const items = useMemo(() => { const season = seasonPrintOffer(detail.path); const rest = recommendPrintables(detail.path, { search: detail.search || '', limit: 2 }).filter(item => item.path !== season?.path); const iq = detail.path.startsWith('/iq-test') ? [] : [{ id: 'iq', path: '/iq-test', emoji: '🧠', title: 'מבחן IQ: חושבים שאתם חכמים?', desc: 'מבחן ה־IQ של עוגה בוגה, בחינם', go: 'למבחן ←' }]; const g = myGrade(), mine = g && !detail.path.includes(`grade-${g}`) ? [{ id: 'grade', emoji: '🎒', path: gradeLinks(g)[0][2], title: `עוד ל${GRADES[g]}`, desc: 'חומר לפי הכיתה ששמרתם', go: 'לכל החומר ←' }] : []; return [...iq, ...mine, ...(season ? [season, ...rest] : rest)].slice(0, 3) }, [detail, grade])
  const done = useRef(false)
  const [host] = useState(() => document.querySelector('dialog.buga-print-dialog[open]'))
  const close = (reason, target) => {
    if (done.current) return
    done.current = true
    if (target === '/iq-test') try { localStorage.setItem('buga-corner-hide:iq', String(Date.now() + 14 * 864e5)) } catch { /* ignore */ }
    if (reason === 'clicked') trackPrintEvent('print_recommendation_clicked', { source_path: detail.path, target_path: target })
    else trackPrintEvent('print_recommendation_dismissed', { source_path: detail.path })
    if (!host) try { dialog.current?.hidePopover() } catch { /* unmounted by onFinish */ }
    onFinish({ shown: true, dismissed: reason !== 'clicked' })
  }
  useEffect(() => {
    if (!items.length) { onFinish({ shown: false }); return }
    const el = dialog.current
    // Never a modal: its invisible backdrop swallowed the next click, so the print preview's own
    // buttons seemed dead. Inside an open preview the card is rendered in it (anything outside a modal
    // is inert); elsewhere a manual popover keeps it on top while the page stays clickable.
    // (Browsers without popovers ignore the attribute and simply show the card.)
    if (!host) try { el?.showPopover() } catch { /* no popover support: already visible */ }
    trackPrintEvent('print_recommendation_shown', { source_path: detail.path, items: items.map(item => item.id).join(',') })
    const onKey = event => { if (event.key === 'Escape') close('dismissed') }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
    // Shown once per print; `close` and `onFinish` are stable for this sheet's lifetime.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  if (!items.length) return null
  const card = <div ref={dialog} popover={host ? undefined : 'manual'} role="dialog" className="buga-suggest no-print" dir="rtl" aria-labelledby="buga-suggest-title">
    <div className="buga-suggest-box">
      <div className="buga-suggest-head">
        <h2 id="buga-suggest-title">כבר מדפיסים? 😊 אולי גם:</h2>
        <button type="button" className="buga-suggest-x" onClick={() => close('dismissed')} aria-label="לא תודה">✕</button>
      </div>
      <ul className="buga-suggest-list">{items.map(item => <li key={item.id} className={item.season ? "is-season" : undefined}>
        <Link to={item.path} onClick={() => close('clicked', item.path)} title={item.desc}>
          <span aria-hidden="true">{item.emoji}</span><b>{item.title}</b><span className="buga-suggest-go">{item.go || 'להדפסה ←'}</span>
        </Link>
      </li>)}</ul>
      {(!who || (who === 'class' && !grade)) && <div className="buga-suggest-who" role="group" aria-label={who ? 'באיזו כיתה?' : 'למי הדפסתם?'}><b>{who ? 'באיזו כיתה?' : 'למי הדפסתם?'}</b>
        {who ? ['1', '2', '3', '4', '5', '6'].map(g => <button key={g} type="button" aria-label={GRADES[g]} onClick={() => pickGrade(g)}>{GRADES[g].replace('כיתה ', '')}</button>)
          : [['gan', 'גן'], ['class', 'כיתה'], ['home', 'בית']].map(([k, t]) => <button key={k} type="button" onClick={() => pickWho(k)}>{t}</button>)}</div>}
      {who && <rate-us kind="page" ask="1" path={detail.path} />}
      <button type="button" className="buga-suggest-no" onClick={() => close('dismissed')}>לא תודה</button>
    </div>
  </div>
  return host ? createPortal(card, host) : card
}
