// "Want something changed?" (owner, 27.12.2026): people help to build the maker. Every note is read; an email is optional and only for an answer.
import { useState } from 'react'
import { submitPageRequest } from '../../utils/pageRequests'
import { logMovie } from './log.js'
const sendNote = async ({ kind, text, mail, step }) => { const t = `${kind ? kind + ': ' : ''}${text}`, ok = await submitPageRequest({ request: `[סרט זיכרונות, שלב ${step}] ${t}`, audience: 'סרט זיכרונות', email: mail, fromPath: '/tools/memory-movie' }); if (ok) logMovie('movie-note', { t }); return ok }
const KINDS = ['חסר לי משהו', 'משהו לא עבד', 'לא הבנתי איך', 'המחיר', 'יש לי רעיון']
export default function Tell({ step, onSent }) {
  const [on, setOn] = useState(false), [kind, setKind] = useState(''), [text, setText] = useState(''), [mail, setMail] = useState(''), [state, setState] = useState('')
  if (state === 'ok') return <p className="mm-tell-ok" role="status">✓ תודה, קיבלנו! מה שכתבתם עוזר לנו להחליט מה לבנות עכשיו.</p>
  if (!on) return <button type="button" className="mm-tell-open" onClick={() => setOn(true)}>💡 רוצים לשנות משהו? כתבו לנו</button>
  const send = async e => {
    e.preventDefault(); if (text.trim().length < 3) { setState('short'); return } setState('wait')
    const ok = await sendNote({ kind, text: text.trim(), mail: mail.trim(), step }).catch(() => false); setState(ok ? 'ok' : 'no'); if (ok) onSent?.()
  }
  return <form className="mm-tell" onSubmit={send}>
    <b>בונים את התוכנה יחד</b><p>מה היה הופך אותה לטובה יותר בשבילכם? אנחנו קוראים כל הודעה, ורעיונות טובים נכנסים לתוכנה.</p>
    <div className="ez-chips" role="group" aria-label="במה מדובר?">{KINDS.map(k => <button key={k} type="button" className={kind === k ? 'on' : ''} aria-pressed={kind === k} onClick={() => setKind(kind === k ? '' : k)}>{k}</button>)}</div>
    <label className="mm-f"><span>מה לשנות או להוסיף?</span><textarea rows="3" maxLength={350} value={text} onChange={e => setText(e.target.value)} placeholder="למשל: פתיח איטי יותר" /></label>
    <label className="mm-f"><span>מייל, רק אם רוצים תשובה (לא חובה)</span><input type="email" autoComplete="email" maxLength={120} value={mail} onChange={e => setMail(e.target.value)} /></label>
    {state === 'short' && <p role="alert">כתבו לנו כמה מילים.</p>}{state === 'no' && <p role="alert">ההודעה לא נשלחה. נסו שוב בעוד רגע.</p>}
    <div className="mm-tell-go"><button type="submit" className="mm-go" disabled={state === 'wait'}>{state === 'wait' ? "שולחים…" : "שליחה"}</button><button type="button" className="mm-link" onClick={() => setOn(false)}>סגירה</button></div>
  </form>
}
