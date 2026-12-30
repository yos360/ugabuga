// The report card maker: a class with its subjects, the marks, the words, and a page for every student. Everything stays in this
// browser. A subject teacher's link carries the names in the link itself, and the answer comes back the same way; no server is involved.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { COLORS, DESIGNS } from './art.jsx'
import { askFor, average, blankStudent, clean, LIMIT, mergePaste, missing, move, newId, pack, parsePaste, readAsk, readCard, round, setTerms, subjectAverage, subjectMarks, takeAnswer, unpack, value, yearText } from './core.js'
import { bank, DEMO, HABITS, LEVELS, MORE, SCALES, SITE, STAGES, T, TERMS } from './text.js'
import { Copy, Looks, Preview, Printer, save, store, wa } from './kit.jsx'
import { Logo } from './Award.jsx'
import Sheet, { scaleOf, texts } from './Sheet.jsx'
import './fonts.css'
import './certs.css'
const KEY = 'certs-report', stageOf = id => STAGES.find(s => s.id === id) || STAGES[2], subj = names => names.map(name => ({ id: newId(), name, w: '1', teacher: '', count: true }))
const fresh = (id = STAGES[2].id) => ({ key: newId(), title: '', school: '', klass: '', year: T.year(), teacher: '', principal: '', date: T.today(), logo: '', scale: stageOf(id).scale, terms: TERMS[2], termW: ['1', '1', '1', '1'], term: 0, whole: false, design: 'classic', color: '0',
  show: { avg: true, words: true, terms: true, notes: true, teachers: false, strong: true, habits: true, abs: true, home: true, sign: true }, subjects: subj(stageOf(id).subjects), habits: HABITS.map(name => ({ id: newId(), name })), students: [] })
const demo = () => {
  let c = { ...fresh(DEMO.stage), klass: DEMO.klass, school: DEMO.school, teacher: DEMO.teacher, demo: true }
  c.subjects = []; const mark = v => value(scaleOf(c), v) !== null
  c = mergePaste(mergePaste(c, parsePaste(DEMO.paste, mark), 0), parsePaste(DEMO.paste2, mark), 1); c.term = 'year'
  const s = c.students[0], m = c.subjects[DEMO.at ?? 1]; s.g = 'f'; s.note = DEMO.note; s.abs = '3'; s.late = '1'; s.marks[m.id].note = DEMO.math; s.habits = Object.fromEntries(c.habits.map((h, i) => [h.id, LEVELS[i % 3 === 2 ? 1 : 0]]))
  return c
}
const options = scale => scale.kind === 'number' ? null : scale.steps.map(s => s[0])

export default function Report() {
  const [ask, setAsk] = useState(null), [card, setCard] = useState(null), [tab, setTab] = useState('set'), [who, setWho] = useState(''), [printing, setPrinting] = useState(''), [said, setSaid] = useState(''), [full, setFull] = useState(false), saved = useRef(null)
  // #ask= opens a subject teacher's form, #got= brings their answer. Both leave the address at once, so nothing measures or shares them.
  useEffect(() => {
    let on = true
    const read = async () => {
      const [, kind, code] = window.location.hash.match(/^#(ask|got)=([\w-]+)$/) || []
      if (kind) window.history.replaceState(null, '', window.location.pathname + window.location.search)
      if (kind === 'ask') { const a = readAsk(await unpack(code)); if (on) setAsk(a || 'bad'); return }
      const old = saved.current || readCard(store.get(KEY), fresh())
      if (kind === 'got') { const r = old && !old.demo ? takeAnswer(old, await unpack(code)) : { error: 'none' }; if (!on) return; setCard(r.card || old || fresh()); setSaid(r.error ? T.link.e[r.error] : T.link.got(r.n, r.subject)); if (!r.error) setTab('marks'); return }
      if (on && !saved.current) setCard(old || fresh())
    }
    read(); window.addEventListener('hashchange', read); return () => { on = false; window.removeEventListener('hashchange', read) }
  }, [])
  useEffect(() => { saved.current = card; if (!card || card.demo) return; const t = setTimeout(() => setFull(!store.set(KEY, card)), 400); return () => clearTimeout(t) }, [card])
  const set = useCallback(x => setCard(c => ({ ...c, ...(typeof x === 'function' ? x(c) : x) })), [])
  if (ask) return <Ask a={ask} />
  if (!card) return <div className="ct" style={{ minHeight: 500 }} />
  const students = card.students, s = students.find(x => x.id === who) || students[0], student = f => set(c => ({ students: c.students.map(x => x.id === s.id ? { ...x, ...f(x) } : x) }))
  const reset = c => { setCard(c); setWho(''); setSaid('') }
  const open = async e => { const f = e.target.files?.[0]; e.target.value = ''; if (!f) return; const c = await f.text().then(t => readCard(JSON.parse(t), fresh())).catch(() => null); if (c) reset(c); else setSaid(T.file.bad) }
  const lack = printing ? [] : card.subjects.filter(x => missing(card, x)), P = { T, card, set, s, student, setWho }
  return <div className="ct" dir={T.dir}>
    {card.demo ? <p className="ct-note">{T.demoOn} <button type="button" className="ct-go" onClick={() => { reset(readCard(store.get(KEY), fresh()) || fresh()); setTab('set') }}>{T.demoOff}</button></p> : !students.length && <p className="ct-note"><button type="button" onClick={() => { reset(demo()); setTab('card') }}>👀 {T.demo}</button></p>}
    <div className="ct-tabs" role="tablist">{Object.entries(T.tabs).map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>{l}</button>)}</div>
    {said && <p className="ct-note" role="status">{said} <button type="button" onClick={() => setSaid('')}>{T.close}</button></p>}{full && <p className="ct-note" role="alert">{T.file.full}</p>}
    {tab !== 'set' && <Term {...P} />}
    <div className={`ct-body2${tab === 'marks' ? ' wide' : ''}`}><div>
      {tab === 'set' && <Setup {...P} onSaid={setSaid} />}{tab === 'marks' && <Marks {...P} />}{tab === 'notes' && (s ? <Notes key={s.id} {...P} /> : <p>{T.students.none}</p>)}
      {tab === 'card' && <CardLook {...P} lack={lack} onPrint={setPrinting} />}
      {tab !== 'card' && <p className="ct-row"><button type="button" className="ct-go" onClick={() => { setTab({ set: 'marks', marks: 'notes', notes: 'card' }[tab]); document.querySelector('.ct-tabs')?.scrollIntoView({ block: 'start' }) }}>{T.next}: {T.tabs[{ set: 'marks', marks: 'notes', notes: 'card' }[tab]]}</button></p>}
      {!card.demo && <div className="ct-file"><div className="ct-row"><button type="button" onClick={() => save(T.file.name(card.klass), JSON.stringify(card))}>{T.file.save}</button><label className="ct-btn">{T.file.open}<input type="file" accept=".json,application/json" className="sr-only" onChange={open} /></label><button type="button" className="no" onClick={() => { if (window.confirm(T.file.sure)) { store.set(KEY, null); reset(fresh()); setTab('set') } }}>{T.file.wipe}</button></div><p className="ct-small">🔒 {T.file.keep}</p></div>}
    </div>{tab !== 'marks' && <aside><Who {...P} /><SheetView card={card} s={s} /></aside>}</div>
    {printing && <Printer w={SITE.w} h={SITE.h} onDone={() => setPrinting('')}>{(printing === 'all' ? students : printing === 'blank' ? [null] : [s]).map((x, i) => <Sheet key={i} card={card} s={x} />)}</Printer>}
  </div>
}
function SheetView({ card, s }) { const [ok, setOk] = useState(true); return <>{!ok && <p className="ct-err" role="status">{T.card.fits}</p>}<Preview w={SITE.w} h={SITE.h}><Sheet card={card} s={s} onFit={setOk} /></Preview></> }
function Who({ card, s, setWho }) {
  if (!card.students.length) return null
  const i = card.students.indexOf(s), go = d => setWho(card.students[(i + d + card.students.length) % card.students.length].id)
  return <div className="ct-row ct-who2"><button type="button" onClick={() => go(-1)}>{T.notes.prev}</button><select aria-label={T.notes.who} value={s.id} onChange={e => setWho(e.target.value)}>{card.students.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select><button type="button" onClick={() => go(1)}>{T.notes.nextS}</button></div>
}
const Term = ({ card, set }) => card.terms.length > 1 && <div className="ct-chips ct-term" role="group" aria-label={T.term}><b>{T.term}:</b>{[...card.terms.map((t, i) => [i, t]), ['year', T.annual]].map(([k, l]) => <button key={k} type="button" aria-pressed={card.term === k} onClick={() => set({ term: k })}>{l}</button>)}</div>

function Setup({ card, set, onSaid }) {
  const S = T.set, L = T.link, [name, setName] = useState(''), [paste, setPaste] = useState(null), [one, setOne] = useState(''), [links, setLinks] = useState({}), [back, setBack] = useState(''), has = card.students.some(s => Object.keys(s.marks).length), field = (k, l, max = 60) => <label>{l}<input maxLength={max} value={card[k]} onChange={e => set({ [k]: e.target.value })} /></label>
  const sub = (id, x) => set(c => ({ subjects: c.subjects.map(s => s.id === id ? { ...s, ...x } : s) })), add = n => { const v = clean(n, 40); if (v && card.subjects.length < LIMIT.subjects && !card.subjects.some(s => s.name === v)) set(c => ({ subjects: [...c.subjects, ...subj([v])] })) }
  const parsed = useMemo(() => paste === null ? null : parsePaste(paste, v => value(scaleOf(card), v) !== null || options(scaleOf(card))?.includes(v)), [paste, card])
  const link = async s => { const u = `${window.location.origin}${window.location.pathname}#ask=${await pack(askFor(card, s))}`; setLinks(l => ({ ...l, [s.id]: u })) }
  const take = async e => { e.preventDefault(); const code = back.match(/#got=([\w-]+)/)?.[1] || back.trim(), r = takeAnswer(card, await unpack(code)); if (r.card) { set(r.card); setBack('') } onSaid(r.error ? L.e[r.error] : L.got(r.n, r.subject)) }
  return <div className="ct-form">
    <fieldset><legend>{S.stage}</legend><div className="ct-chips">{STAGES.map(x => <button key={x.id} type="button" onClick={() => { if (has && !window.confirm(S.change)) return; set(c => ({ scale: x.scale, subjects: subj(x.subjects), students: c.students.map(s => ({ ...s, marks: {} })) })) }}>{x.label}</button>)}</div></fieldset>
    <div className="ct-two">{field('school', S.school, 80)}{field('klass', S.klass, 40)}{field('teacher', S.teacher)}{field('principal', S.principal)}{field('year', S.year, 20)}<Logo v={card.logo} set={logo => set({ logo })} /></div>
    <div className="ct-two"><label>{S.scale}<select value={card.scale} onChange={e => set({ scale: e.target.value })}>{SCALES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}</select></label>
      <label>{S.terms}<select value={card.terms.length} onChange={e => { const t = TERMS[e.target.value]; if (t.length < card.terms.length && card.students.some(s => Object.values(s.marks).some(m => m.p?.slice(t.length).some(Boolean))) && !window.confirm(S.termLose)) return; set(c => setTerms(c, t)) }}>{Object.entries(S.termN).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label></div>
    {card.terms.length > 1 && scaleOf(card).avg !== false && <details><summary>{S.termW}</summary><div className="ct-two">{card.terms.map((t, i) => <label key={t}>{t}<input inputMode="decimal" maxLength={4} value={card.termW[i]} onChange={e => set(c => ({ termW: c.termW.map((w, k) => k === i ? e.target.value : w) }))} /></label>)}</div>{scaleOf(card).kind === 'number' && <label className="ct-check"><input type="checkbox" checked={card.whole} onChange={e => set({ whole: e.target.checked })} /> {S.whole}</label>}</details>}
    <h2>{T.students.title}{card.students.length > 0 && ` (${card.students.length})`}</h2>
    <div className="ct-row"><button type="button" className="ct-mark" aria-expanded={paste !== null} onClick={() => setPaste(paste === null ? '' : null)}>📋 {T.students.paste}</button><form className="ct-row" onSubmit={e => { e.preventDefault(); const n = clean(one, 60); if (n && card.students.length < LIMIT.students) set(c => ({ students: [...c.students, blankStudent(n)] })); setOne('') }}><input aria-label={T.students.add} placeholder={T.students.add} maxLength={60} value={one} onChange={e => setOne(e.target.value)} /><button>＋ {T.add}</button></form></div>
    {paste !== null && <div className="ct-box"><p>{T.students.pasteHelp}</p><Term card={card} set={set} /><textarea rows="6" autoFocus aria-label={T.students.pasteBox} placeholder={T.students.pasteBox} value={paste} onChange={e => setPaste(e.target.value.slice(0, 60000))} />{parsed?.rows.length > 0 && <button type="button" className="ct-go" onClick={() => { set(c => mergePaste(c, parsed, c.term)); setPaste(null) }}>{T.students.pasteGo(parsed.rows.length, parsed.subjects.filter(Boolean).length)}</button>}</div>}
    {card.students.length > 0 && <ul className="ct-names">{card.students.map(s => <li key={s.id}>{s.name}<button type="button" aria-label={`${T.remove}: ${s.name}`} onClick={() => window.confirm(T.students.del(s.name)) && set(c => ({ students: c.students.filter(x => x.id !== s.id) }))}>✕</button></li>)}</ul>}
    <h2>{S.subjects}</h2>
    <ul className="ct-subjects">{card.subjects.map((x, i) => <li key={x.id}><span className="ct-updown"><button type="button" aria-label={`${T.up}: ${x.name}`} disabled={!i} onClick={() => set(c => ({ subjects: move(c.subjects, i, -1) }))}>▲</button><button type="button" aria-label={`${T.down}: ${x.name}`} disabled={i === card.subjects.length - 1} onClick={() => set(c => ({ subjects: move(c.subjects, i, 1) }))}>▼</button></span>
      <input aria-label={S.subject} maxLength={40} value={x.name} onChange={e => sub(x.id, { name: e.target.value })} /><input aria-label={`${S.sTeacher}: ${x.name}`} placeholder={S.sTeacher} maxLength={40} value={x.teacher} onChange={e => sub(x.id, { teacher: e.target.value })} />
      {scaleOf(card).avg !== false && <label className="ct-w">{S.weight}<input inputMode="decimal" maxLength={4} value={x.w} onChange={e => sub(x.id, { w: e.target.value })} /></label>}
      <button type="button" className="no" aria-label={`${T.remove}: ${x.name}`} onClick={() => { if (card.students.some(s => s.marks[x.id]) && !window.confirm(S.delSubject(x.name))) return; set(c => ({ subjects: c.subjects.filter(s => s.id !== x.id), students: c.students.map(s => { const m = { ...s.marks }; delete m[x.id]; return { ...s, marks: m } }) })) }}>✕</button></li>)}</ul>
    <form className="ct-row" onSubmit={e => { e.preventDefault(); add(name); setName('') }}><input list="ct-more" aria-label={S.newSubject} placeholder={S.newSubject} maxLength={40} value={name} onChange={e => setName(e.target.value)} /><datalist id="ct-more">{[...new Set([...STAGES.flatMap(s => s.subjects), ...MORE])].map(m => <option key={m} value={m} />)}</datalist><button>＋ {T.add}</button></form>{scaleOf(card).avg !== false && <p className="ct-small">{S.weightHelp}</p>}
    {card.students.length > 0 && !card.demo && <><h2>{L.title}</h2><p>{L.text}</p><ul className="ct-subjects links">{card.subjects.map(x => { const n = missing(card, x); return <li key={x.id}><b>{x.name}</b><span className={n ? '' : 'ok'}>{n ? L.miss(n) : `✓ ${L.done}`}</span>{links[x.id] ? <><Copy T={T} text={links[x.id]}>{T.copy}</Copy><a className="ct-btn" target="_blank" rel="noopener noreferrer" href={wa(L.msg(x.name, card.klass, links[x.id]))}>{T.whatsapp}</a></> : <button type="button" onClick={() => link(x)}>🔗 {L.make}</button>}</li> })}</ul>
      <form className="ct-row" onSubmit={take}><label className="grow">{L.back}<input dir="ltr" value={back} onChange={e => setBack(e.target.value)} /></label><button disabled={!back.trim()}>{L.take}</button></form></>}
  </div>
}

// One mark. Words are chosen from the scale; a number is typed, and anything that is not on the scale is allowed but not counted.
function Mark({ scale, v, onChange, label, hint, id }) {
  const o = options(scale)
  if (o) return <select id={id} aria-label={label} value={v} onChange={e => onChange(e.target.value)}><option value="">{hint || ''}</option>{o.map(x => <option key={x} value={x}>{x}</option>)}{v && !o.includes(v) && <option value={v}>{v}</option>}</select>
  return <input id={id} aria-label={label} list="ct-extra" autoComplete="off" maxLength={24} placeholder={hint} value={v} className={v && value(scale, v) === null ? 'off' : ''} title={v && value(scale, v) === null ? T.students.off : undefined} onChange={e => onChange(e.target.value)}
    onKeyDown={e => { if (e.key !== 'Enter') return; e.preventDefault(); const [r, c] = (id || '').split('-').slice(1).map(Number); document.getElementById(`ctm-${r + (e.shiftKey ? -1 : 1)}-${c}`)?.focus() }} />
}
const setMark = (card, x, id, v) => { const m = x.marks[id] || {}; if (card.term === 'year') return { marks: { ...x.marks, [id]: { ...m, y: v } } }; const p = [...(m.p || [])]; p[card.term] = v; return { marks: { ...x.marks, [id]: { ...m, p } } } }
const shown = (scale, n) => n === null ? '' : scale.kind === 'points' ? round(n, 2).toFixed(2) : String(round(n))
function Marks({ card, set }) {
  const scale = scaleOf(card), year = card.term === 'year', avg = scale.avg !== false
  if (!card.students.length) return <p>{T.students.none}</p>
  return <><div className="ct-scroll"><table className="ct-grid"><thead><tr><th>{T.name}</th>{card.subjects.map(x => <th key={x.id}>{x.name}</th>)}{avg && <th>{T.students.avg}</th>}</tr></thead><tbody>
    {card.students.map((s, r) => <tr key={s.id}><th scope="row">{s.name}</th>{card.subjects.map((x, c) => { const m = subjectMarks(card, scale, s, x); return <td key={x.id}><Mark id={`ctm-${r}-${c}`} scale={scale} label={`${s.name}, ${x.name}`} v={year ? m.own : m.text[card.term] || ''} hint={year && !m.own ? yearText(card, scale, s, x) : ''} onChange={v => set(k => ({ students: k.students.map(q => q.id === s.id ? { ...q, ...setMark(k, q, x.id, v) } : q) }))} /></td> })}{avg && <td><b>{shown(scale, average(card, scale, s, card.term))}</b></td>}</tr>)}</tbody>
    {avg && card.students.length > 1 && <tfoot><tr><th>{T.students.classAvg}</th>{card.subjects.map(x => <td key={x.id}>{shown(scale, subjectAverage(card, scale, x, card.term))}</td>)}<td /></tr></tfoot>}</table></div>
    {scale.extra && <datalist id="ct-extra">{scale.extra.map(x => <option key={x} value={x} />)}</datalist>}{year && <p className="ct-small">{T.students.yearHelp}</p>}{avg && <p className="ct-small">{T.students.only}</p>}</>
}
function Notes({ card, set, s, student }) {
  const N = T.notes, t = texts(card, s), [open, setOpen] = useState(false), [tg, setTg] = useState('f'), [edit, setEdit] = useState(false), first = s.name.split(' ')[0], pick = x => student(o => ({ note: `${o.note.trim()} ${x}`.trim().slice(0, 900) }))
  return <div className="ct-form"><h2>{s.name}</h2>
    <div className="ct-chips" role="group" aria-label={N.g}>{[['m', N.gm], ['f', N.gf], ['t', N.gt]].map(([k, l]) => l && <button key={k} type="button" aria-pressed={s.g === k} onClick={() => student(() => ({ g: s.g === k ? '' : k }))}>{l}</button>)}</div>
    {['strong', 'grow'].map(k => <label key={k}>{N[k]}<textarea rows="2" maxLength={LIMIT.note} value={t[k]} onChange={e => student(() => ({ [k]: e.target.value }))} /><small>{s[k] === null ? N.auto : <button type="button" className="ct-link" onClick={() => student(() => ({ [k]: null }))}>{N.reset}</button>}</small></label>)}
    <label>{N.home}<textarea rows="4" maxLength={900} placeholder={N.homeHint} value={s.note} onChange={e => student(() => ({ note: e.target.value }))} /></label>
    <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>📝 {N.bank}</button>
    {open && <div className="ct-box ct-bank"><div className="ct-chips">{[['f', N.tf], ['m', N.tm]].map(([k, l]) => l && <button key={k} type="button" aria-pressed={tg === k} onClick={() => setTg(k)}>{l}</button>)}</div>{bank(s.g, tg).map(g => <details key={g.label}><summary>{g.label}</summary>{g.items(first).map(x => <button key={x} type="button" onClick={() => pick(x)}>＋ {x}</button>)}</details>)}</div>}
    <h3>{N.habits}</h3><ul className="ct-hab">{card.habits.map(h => <li key={h.id}>{edit ? <><input aria-label={N.habits} maxLength={60} value={h.name} onChange={e => set(c => ({ habits: c.habits.map(x => x.id === h.id ? { ...x, name: e.target.value } : x) }))} /><button type="button" className="no" aria-label={`${T.remove}: ${h.name}`} onClick={() => set(c => ({ habits: c.habits.filter(x => x.id !== h.id) }))}>✕</button></> : <><span>{h.name}</span><select aria-label={h.name} value={s.habits[h.id] || ''} onChange={e => student(o => ({ habits: { ...o.habits, [h.id]: e.target.value } }))}><option value="" />{LEVELS.map(l => <option key={l}>{l}</option>)}</select></>}</li>)}</ul>
    <div className="ct-row"><button type="button" aria-pressed={edit} onClick={() => setEdit(!edit)}>{N.edit}</button>{edit && card.habits.length < 12 && <button type="button" onClick={() => set(c => ({ habits: [...c.habits, { id: newId(), name: '' }] }))}>＋ {N.addHabit}</button>}</div>
    <div className="ct-two"><label>{N.abs}<input inputMode="numeric" maxLength={6} value={s.abs} onChange={e => student(() => ({ abs: e.target.value }))} /></label><label>{N.late}<input inputMode="numeric" maxLength={6} value={s.late} onChange={e => student(() => ({ late: e.target.value }))} /></label></div>
    <h3>{N.marks}</h3>{card.subjects.map(x => <label key={x.id}>{x.name}<input maxLength={LIMIT.note} value={s.marks[x.id]?.note || ''} onChange={e => student(o => ({ marks: { ...o.marks, [x.id]: { ...o.marks[x.id], note: e.target.value } } }))} /></label>)}
  </div>
}
function CardLook({ card, set, s, lack, onPrint }) {
  const C = T.card
  return <div className="ct-form">
    <div className="ct-row">{s && <button type="button" className={card.students.length > 1 ? '' : 'ct-go'} onClick={() => onPrint('one')}>🖨️ {C.one}</button>}{card.students.length > 1 && <button type="button" className="ct-go" onClick={() => onPrint('all')}>🖨️ {C.all(card.students.length)}</button>}<button type="button" onClick={() => onPrint('blank')}>{C.blank}</button></div><p className="ct-small">{C.tip}</p>
    {card.students.length > 0 && lack.length > 0 && <p className="ct-note">{C.empty}: {T.list(lack.map(x => x.name))}</p>}
    <Looks T={T} v={card} set={set} designs={DESIGNS} colors={COLORS} />
    <div className="ct-two"><label>{C.what}<input maxLength={60} placeholder={card.term === 'year' ? C.titleY : C.title} value={card.title} onChange={e => set({ title: e.target.value })} /></label><label>{C.date}<input maxLength={40} value={card.date} onChange={e => set({ date: e.target.value })} /></label></div>
    <fieldset><legend>{C.show}</legend><div className="ct-two">{Object.entries(C.shows).map(([k, l]) => <label key={k} className="ct-check"><input type="checkbox" checked={card.show[k]} onChange={e => set(c => ({ show: { ...c.show, [k]: e.target.checked } }))} /> {l}</label>)}</div></fieldset></div>
}

// What a subject teacher sees: the names and their own subject.
function Ask({ a }) {
  const A = T.ask, [v, setV] = useState({}), [by, setBy] = useState(''), [link, setLink] = useState('')
  if (a === 'bad') return <div className="ct" dir={T.dir}><p className="ct-note" role="alert">{A.bad}</p></div>
  const scale = SCALES.find(s => s.id === a.c) || SCALES[0], left = a.st.filter(([id]) => !v[id]?.[0]).length, put = (id, i, x) => { setLink(''); setV(o => { const r = [...(o[id] || ['', ''])]; r[i] = x; return { ...o, [id]: r } }) }
  const done = async e => { e.preventDefault(); setLink(`${window.location.origin}${window.location.pathname}#got=${await pack({ v: 2, k: a.k, s: a.s, t: a.t, by: clean(by, 40), r: a.st.map(([id]) => [id, clean(v[id]?.[0], 24), clean(v[id]?.[1], LIMIT.note)]).filter(r => r[1] || r[2]) })}`) }
  return <div className="ct" dir={T.dir}><form className="ct-form ct-ask" onSubmit={done}><h2>{A.title(a.n)}</h2><p>{[a.sc, a.kl, a.t === 'year' ? T.annual : a.tl].filter(Boolean).join(', ')}</p><p>{A.text}</p>
    <label>{A.by}<input maxLength={40} autoComplete="name" value={by} onChange={e => setBy(e.target.value)} /></label>
    <ol>{a.st.map(([id, name], r) => <li key={id}><b>{name}</b><Mark id={`ctm-${r}-0`} scale={scale} label={`${A.mark}: ${name}`} hint={A.mark} v={v[id]?.[0] || ''} onChange={x => put(id, 0, x)} /><input aria-label={`${A.note}: ${name}`} placeholder={A.note} maxLength={LIMIT.note} value={v[id]?.[1] || ''} onChange={e => put(id, 1, e.target.value)} /></li>)}</ol>
    {scale.extra && <datalist id="ct-extra">{scale.extra.map(x => <option key={x} value={x} />)}</datalist>}<p className="ct-small">{A.left(left)}</p><button className="ct-go">{A.finish}</button></form>
    {link && <div className="ct-box" role="status"><p><b>{A.ready}</b></p><div className="ct-row"><Copy T={T} className="ct-go" text={link}>{T.copy}</Copy><a className="ct-btn" target="_blank" rel="noopener noreferrer" href={wa(A.msg(a.n, link))}>{T.whatsapp}</a></div></div>}</div>
}
