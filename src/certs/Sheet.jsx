// One report card on one page. It measures itself and uses smaller spacing when a class has many subjects or long comments.
import { useLayoutEffect, useRef, useState } from 'react'
import { Frame, COLORS } from './art.jsx'
import { average, reading, round, subjectMarks, word, yearText } from './core.js'
import { LEVELS, SCALES, SITE, T } from './text.js'
export const scaleOf = card => SCALES.find(s => s.id === card.scale) || SCALES[0]
const C = T.card
export function texts(card, s) { const r = reading(card, scaleOf(card), s, card.term); return { strong: s.strong ?? T.strong(r.strong, r.better), grow: s.grow ?? (r.strong.length + r.grow.length ? T.grow(r.grow) : ''), auto: { strong: T.strong(r.strong, r.better), grow: r.strong.length + r.grow.length ? T.grow(r.grow) : '' } } }
export default function Sheet({ card, s, onFit }) {
  const ref = useRef(null), [size, setSize] = useState({ sig: '', n: 0 }), scale = scaleOf(card), [a, b] = COLORS[card.color] || COLORS[0], show = card.show, blank = !s, st = s || { name: '', marks: {}, habits: {}, strong: '', grow: '', note: '' }
  const sig = JSON.stringify([card.subjects, card.show, card.terms, card.term, card.habits, card.design, card.logo.length, st]), fit = size.sig === sig ? size.n : 0
  useLayoutEffect(() => { const e = ref.current; if (!e) return; const over = e.scrollHeight > e.clientHeight + 1; if (over && fit < 4) setSize({ sig, n: fit + 1 }); else onFit?.(!over) })
  const year = card.term === 'year', cols = show.terms && card.terms.length > 1 ? card.terms.map((t, i) => [t, i]).filter(([, i]) => year || i <= card.term) : year ? [] : [[card.terms[card.term], card.term]]
  if (year) cols.push([T.annual, 'year'])
  const text = texts(card, st), words = show.words && scale.kind === 'number', avg = scale.avg !== false && show.avg, half = x => scale.kind === 'points' ? round(x, 2).toFixed(2) : String(round(x))
  const cell = (sub, t) => { const x = subjectMarks(card, scale, st, sub); return t === 'year' ? yearText(card, scale, st, sub) : x.text[t] }, num = (sub, t) => { const x = subjectMarks(card, scale, st, sub); return t === 'year' ? x.year : x.terms[t] }
  const notes = show.notes && (blank || card.subjects.some(x => st.marks[x.id]?.note)), teachers = show.teachers && card.subjects.some(x => x.teacher), habits = show.habits && card.habits.length > 0 && (blank || card.habits.some(h => st.habits[h.id]))
  return <article className={`ct-page ct-card d-${card.design} fit-${fit}`} dir={T.dir} lang={T.lang} style={{ '--a': a, '--b': b, width: `${SITE.w}mm`, height: `${SITE.h}mm` }}><Frame design={card.design} w={SITE.w} h={SITE.h} a={a} b={b} />
    <div className="ct-in" ref={ref}>
      <header>{card.logo && <img src={card.logo} alt="" />}<div>{card.school && <p className="ct-org">{card.school}</p>}<h2>{card.title || (year ? C.titleY : C.title)}</h2><p className="ct-sub">{[year ? T.annual : card.terms[card.term], card.year].filter(Boolean).join(', ')}</p></div></header>
      <p className="ct-who"><span>{T.name}: <b className={blank ? 'gap' : ''}>{st.name}</b></span><span>{C.klass}: <b className={card.klass ? '' : 'gap'}>{card.klass}</b></span></p>
      <table><thead><tr><th>{T.set.subject}</th>{cols.map(([l, t]) => <th key={t} className="m">{l}</th>)}{notes && <th className="n">{C.note}</th>}</tr></thead><tbody>
        {card.subjects.map(x => <tr key={x.id}><th scope="row">{x.name}{teachers && x.teacher && <small>{x.teacher}</small>}</th>{cols.map(([, t], i) => <td key={t} className={`m${i === cols.length - 1 ? ' last' : ''}`}><bdi>{cell(x, t)}</bdi>{words && i === cols.length - 1 && <small>{word(scale, num(x, t))}</small>}</td>)}{notes && <td className="n">{st.marks[x.id]?.note}</td>}</tr>)}
        {avg && <tr className="avg"><th scope="row">{year ? C.yearAvg : C.avg}</th>{cols.map(([, t]) => { const v = average(card, scale, st, t); return <td key={t} className="m"><bdi>{v === null ? '' : half(v)}</bdi></td> })}{notes && <td />}</tr>}</tbody></table>
      {habits && <section><h3>{T.notes.habits}</h3><ul className="ct-habits">{card.habits.map(h => <li key={h.id}><span>{h.name}</span>{blank ? <i>{LEVELS.join(' / ')}</i> : <b>{st.habits[h.id]}</b>}</li>)}</ul></section>}
      {show.strong && (blank || text.strong || text.grow) && <div className="ct-pair">{['strong', 'grow'].map(k => (blank || text[k]) && <section key={k}><h3>{T.notes[k]}</h3><p className={blank ? 'lines' : ''}>{text[k]}</p></section>)}</div>}
      {show.home && (blank || st.note) && <section className="ct-home"><h3>{!card.teacher ? T.notes.home : T.notes.homeBy ? T.notes.homeBy(card.teacher) : `${T.notes.home} ${card.teacher}`}</h3><p className={blank ? 'lines tall' : ''}>{st.note}</p></section>}
      {show.abs && (blank || st.abs || st.late) && <p className="ct-abs">{(blank || st.abs) && <span>{T.notes.abs}: <b className={blank ? 'gap' : ''}>{st.abs}</b></span>}{(blank || st.late) && <span>{T.notes.late}: <b className={blank ? 'gap' : ''}>{st.late}</b></span>}</p>}
      {show.sign && <div className="ct-base">{[card.teacher, card.principal, ''].map((n, i) => <div key={i} className="ct-sign line"><b>&nbsp;</b><span>{C.sign[i]}{n && `: ${n}`}</span></div>)}{card.date && <div className="ct-sign"><b>{card.date}</b><span>{C.date}</span></div>}</div>}
    </div><p className="ct-foot">{C.foot}</p></article>
}
