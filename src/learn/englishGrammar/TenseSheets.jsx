import { useEffect, useMemo, useState } from 'react'
import PrintPreview from '../../components/ui/PrintPreview'
import { TENSES, isRight, makeSheet } from './tenses.js'
import './tense-sheets.css'

// דף עבודה חדש בזמנים באנגלית בכל לחיצה: פותרים על המסך ובודקים, או מדפיסים עם דף תשובות (בעל האתר, 23.12.2026).
export const NAMES = { ps: ['הווה פשוט', 'Present Simple'], pc: ['הווה מתמשך', 'Present Progressive'], pas: ['עבר פשוט', 'Past Simple'], pasc: ['עבר מתמשך', 'Past Progressive'], fut: ['עתיד עם will', 'Future: will'], pp: ['הווה מושלם', 'Present Perfect'], mix: ['כל הזמנים יחד', 'Mixed Tenses'] }
const LEVELS = { easy: 'קל', medium: 'בינוני', hard: 'קשה' }
const TITLE = { fill: 'השלימו את הפועל בצורה הנכונה', choose: 'הקיפו את הצורה הנכונה', negative: 'הפכו כל משפט לשלילה', question: 'הפכו כל משפט לשאלת כן או לא', fix: 'בכל משפט יש טעות אחת. כתבו אותו נכון' }
const code = s => `${s.tense}-${s.level}-${s.number}`

export default function TenseSheets({ tense = 'ps' }) {
  const [s, setS] = useState({ tense, level: 'easy', number: 1 }), [typed, setTyped] = useState({}), [checked, setChecked] = useState(false), [print, setPrint] = useState(false)
  useEffect(() => { const m = /^(ps|pc|pas|pasc|fut|pp|mix)-(easy|medium|hard)-([1-9]\d{0,3})$/.exec(new URLSearchParams(location.search).get('sheet') || ''); if (m) setS({ tense: m[1], level: m[2], number: +m[3] }) }, [])
  const sheet = useMemo(() => makeSheet(s.tense, s.level, s.number), [s]), [he, en] = NAMES[s.tense]
  const go = v => { setS(o => ({ ...o, number: Math.floor(Math.random() * 9998) + 2, ...v })); setTyped({}); setChecked(false) }
  const all = sheet.flatMap((x, i) => x.items.map((it, j) => [it, typed[`${i}-${j}`]])), right = all.filter(([it, v]) => isRight(it, v)).length, done = all.filter(([, v]) => v?.trim()).length
  const put = (k, v) => { setTyped(o => ({ ...o, [k]: v })); setChecked(false) }
  return <section className="ts" dir="rtl" aria-label="דפי עבודה בזמנים באנגלית">
    <div className="ts-set">
      <label>איזה זמן?<select value={s.tense} onChange={e => go({ tense: e.target.value })}>{[...TENSES, 'mix'].map(t => <option key={t} value={t}>{NAMES[t][0]} · {NAMES[t][1]}</option>)}</select></label>
      <div role="group" aria-label="רמה">{Object.keys(LEVELS).map(l => <button key={l} type="button" className="ln-chip ts-lv" aria-pressed={s.level === l} onClick={() => go({ level: l })}>{LEVELS[l]}</button>)}</div>
    </div>
    <div className="ts-go"><button type="button" className="ln-btn" onClick={() => go({})}>דף חדש</button><button type="button" className="ln-btn alt" onClick={() => setPrint(true)}>🖨️ הדפסה עם תשובות</button></div>
    <div className="ln-box ts-sheet">
      <p className="ts-title"><b>{he}</b> <small>{LEVELS[s.level]} · דף <bdi dir="ltr">{code(s)}</bdi></small></p>
      {sheet.map((x, i) => <div key={i}><h3>{'אבגד'[i]}. {x.kind === 'choose' ? 'בחרו את הצורה הנכונה' : TITLE[x.kind]}</h3><ol dir="ltr">{x.items.map((it, j) => {
        const k = `${i}-${j}`, v = typed[k] || '', ok = isRight(it, v), mark = checked && v.trim() ? (ok ? 'ok' : 'no') : '', [a, b] = it.q.split('___')
        return <li key={k} className={mark}>
          {x.kind === 'fill' ? <span>{a}<input value={v} onChange={e => put(k, e.target.value)} aria-label={`משפט ${j + 1}, הפועל ${it.hint}`} autoCapitalize="off" autoComplete="off" spellCheck={false} />{b} <i>({it.hint})</i></span>
            : x.kind === 'choose' ? <><span>{a}<u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u>{b}</span><span className="ts-ops" role="group" aria-label={`משפט ${j + 1}`}>{it.options.map(o => <button key={o} type="button" aria-pressed={v === o} onClick={() => put(k, o)}>{o}</button>)}</span></>
              : <><span>{it.q}</span><input className="ts-long" value={v} onChange={e => put(k, e.target.value)} aria-label={`המשפט שלכם במקום: ${it.q}`} autoComplete="off" spellCheck={false} /></>}
          {mark && <em>{ok ? '✓' : <>✗ {it.a[0]}</>}</em>}
        </li>
      })}</ol></div>)}
      <div className="ts-go"><button type="button" className="ln-btn go" disabled={!done} onClick={() => setChecked(true)}>לבדוק תשובות</button>
        {checked && <b role="status">{right === all.length ? 'הכול נכון! 🌟' : `${right} נכונות מתוך ${all.length}${done < all.length ? `, נשארו ${all.length - done} ריקות` : ''}`}</b>}</div>
    </div>
    {print && <PrintPreview title={`דף עבודה: ${he}`} onClose={() => setPrint(false)}>
      <article className="buga-a4 ts-p"><h2 dir="rtl">{he} · <bdi dir="ltr">{en}</bdi></h2><p className="ts-n" dir="rtl">שם: ____________________ כיתה: ________ תאריך: ____________</p>
        {sheet.map((x, i) => <div key={i}><h3 dir="rtl">{'אבגד'[i]}. {TITLE[x.kind]}</h3><ol dir="ltr" className={x.kind}>{x.items.map((it, j) => { const [a, b] = it.q.split('___'); return <li key={j}>{a}{b !== undefined && <>____________________{b}</>} {it.hint && <i>({it.hint})</i>}{it.options && <span>{it.options.join(' / ')}</span>}{b === undefined && <hr />}</li> })}</ol></div>)}
        <footer dir="rtl">עוגה בוגה · ugabuga.co.il · דף <bdi dir="ltr">{code(s)}</bdi></footer></article>
      <article className="buga-a4 ts-p ts-key"><h2 dir="rtl">תשובות: {he}</h2>{sheet.map((x, i) => <div key={i}><h3 dir="rtl">חלק {'אבגד'[i]}׳</h3><ol dir="ltr" className={x.kind}>{x.items.map((it, j) => <li key={j}>{it.a.join(' / ')}</li>)}</ol></div>)}<footer dir="rtl">עוגה בוגה · דף <bdi dir="ltr">{code(s)}</bdi></footer></article>
    </PrintPreview>}
  </section>
}
