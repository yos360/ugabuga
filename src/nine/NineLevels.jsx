import { useEffect, useState } from 'react'
import './nine.css'

// One story, nine reading levels. t: texts of the site, story: src/nine/stories.js, PrintPreview: the site's print window,
// names: function that returns the saved class list. A student link (?r=<shape number>) shows only that level, with a
// shape instead of a grade, so nobody in class sees who reads what.
export const SHAPES = ['●', '▲', '■', '◆', '★', '✚', '⬟', '♥', '⬢']
const KEY = 'nine-levels'
const words = l => l.p.join(' ').split(/\s+/).length
function Page({ t, story, i, name, talk, q = true }) {
  const l = story.levels[i], n = words(l), size = n > 440 ? 'xs' : n > 300 ? 's' : n < 60 ? 'xl' : n < 140 ? 'l' : ''
  return <div className={`buga-a4 nl-page ${size}`} dir={t.dir}><header><b>{story.emoji} {story.title}</b><span>{t.name} {name || <u />}</span><i>{SHAPES[i]}</i></header>{l.p.map((x, k) => <p key={k}>{x}</p>)}{q && <section>{l.q.map((x, k) => <div key={x}><b>{k + 1}. {x}</b><u />{n < 440 && <u />}</div>)}</section>}{talk && <footer><b>{t.talk}</b>{story.talk.slice(0, 2).map(x => <span key={x}>{x}</span>)}</footer>}</div>
}
export default function NineLevels({ t, story, PrintPreview, names, path }) {
  const [i, setI] = useState(2), [student, setStudent] = useState(false), [list, setList] = useState([]), [who, setWho] = useState({}), [adding, setAdding] = useState(''), [print, setPrint] = useState(''), [said, setSaid] = useState(''), [big, setBig] = useState(false), [ready, setReady] = useState(false)
  useEffect(() => {
    const r = +new URLSearchParams(location.search).get('r')
    if (r >= 1 && r <= 9) { setI(r - 1); setStudent(true) }
    try { const s = JSON.parse(localStorage.getItem(KEY)) || {}; setWho(s.who || {}); setList([...new Set([...names(), ...(s.list || [])])]) } catch { setList(names()) }
    setReady(true)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const keep = (w, l = list) => { setWho(w); try { localStorage.setItem(KEY, JSON.stringify({ who: w, list: l })) } catch { /* private mode */ } }
  const link = k => `${location.origin}${path}?r=${k + 1}`, copy = async (x, k) => { try { await navigator.clipboard.writeText(x) } catch { window.prompt('', x) } setSaid(k); setTimeout(() => setSaid(''), 1600) }
  const l = story.levels[i], set = list.filter(n => who[n] !== undefined && who[n] >= 0)
  if (!ready) return null
  const pages = print === 'one' ? [<Page key="1" t={t} story={story} i={i} talk={words(l) < 300} />] : print === 'all' ? story.levels.map((_, k) => <Page key={k} t={t} story={story} i={k} />) : set.map(n => <Page key={n} t={t} story={story} i={who[n]} name={n} />)
  return <div className={`nl ${student ? 'student' : ''}`} dir={t.dir}>
    {!student && <div className="nl-levels" role="group" aria-label={t.level}>{t.grades.map((g, k) => <button key={g} type="button" aria-pressed={k === i} onClick={() => setI(k)}><i aria-hidden="true">{SHAPES[k]}</i>{g}</button>)}</div>}
    <article className={big ? 'big' : ''}><div className="nl-tools">{student ? <b>{SHAPES[i]}</b> : <small>{t.words(words(l))}</small>}<button type="button" aria-pressed={big} onClick={() => setBig(!big)}>{t.big}</button></div><h2>{story.title}</h2>{l.p.map((x, k) => <p key={`${i}-${k}`}>{x}</p>)}<h3>{t.think}</h3><ol>{l.q.map(x => <li key={x}>{x}</li>)}</ol></article>
    {student ? <p className="nl-c"><button type="button" onClick={() => setPrint('one')}>{t.printOne}</button></p> : <>
      <div className="nl-c"><button type="button" className="main" data-track="nine-print" onClick={() => setPrint('one')}>{t.printOne}</button><button type="button" onClick={() => setPrint('all')}>{t.printAll}</button><button type="button" onClick={() => copy(link(i), 'one')}>{said === 'one' ? t.copied : t.copy}</button></div>
      <section className="nl-talk"><h2>{t.talkH}</h2><p>{t.talkP}</p><ol>{story.talk.map(x => <li key={x}>{x}</li>)}</ol></section>
      <section className="nl-class"><h2>{t.classH}</h2><p>{t.classP}</p><form onSubmit={e => { e.preventDefault(); const add = adding.split(/[,\n،]/).map(x => x.trim()).filter(Boolean); if (!add.length) return; const next = [...new Set([...list, ...add])].slice(0, 60); setList(next); keep(who, next); setAdding('') }}><input value={adding} aria-label={t.add} placeholder={t.addP} onChange={e => setAdding(e.target.value)} /><button type="submit">{t.add}</button></form>
        {list.length > 0 && <ul>{list.map(n => <li key={n}><b>{n}</b><select aria-label={`${t.level}: ${n}`} value={who[n] ?? -1} onChange={e => keep({ ...who, [n]: +e.target.value })}><option value={-1}>{t.none}</option>{t.grades.map((g, k) => <option key={g} value={k}>{SHAPES[k]} {g}</option>)}</select><button type="button" disabled={!(who[n] >= 0)} onClick={() => copy(link(who[n]), n)}>{said === n ? t.copied : t.link}</button></li>)}</ul>}
        <p className="nl-c"><button type="button" className="main" disabled={!set.length} data-track="nine-class-print" onClick={() => setPrint('class')}>{t.printClass(set.length)}</button></p><small>{t.saved}</small></section></>}
    {print && <PrintPreview title={story.title} onClose={() => setPrint('')}>{pages}</PrintPreview>}
  </div>
}
