import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, Check, ChevronLeft, ChevronRight, Lightbulb, RotateCcw, Shuffle, Undo2, ZoomIn, ZoomOut } from 'lucide-react'
import { fold, layout, shuffle } from './wordWheelLogic.mjs'
import { wheels } from './wheels.mjs'
import './wordWheel.css'

const labels = {
  he: {
    title:'גלגל מילים ותשבץ', level:'שלב', undo:'ביטול', zoom:'הגדלה', mix:'ערבוב', reset:'התחלה מחדש',
    hint:'רמז', start:'גררו בין האותיות או הקישו עליהן לפי הסדר', send:'בדיקה', next:'לשלב הבא',
    missing:'המילה לא בתשבץ הזה', duplicate:'כבר מצאתם את המילה', done:'פתרתם את התשבץ!', words:'מילים',
    last:'פתרתם את כל התשבצים!', prev:'הקודם', later:'הבא', space:'אותיות סופיות מתחלפות אוטומטית',
  },
  en: {
    title:'Word Wheel Crossword', level:'Level', undo:'Undo', zoom:'Zoom', mix:'Shuffle', reset:'Restart',
    hint:'Hint', start:'Swipe through the letters or tap them in order', send:'Check', next:'Next puzzle',
    missing:'Not in this crossword', duplicate:'You already found that word', done:'Crossword complete!', words:'words',
    last:'You solved every crossword!', prev:'Previous', later:'Next', space:'Type letters and press Enter to check',
  },
}
function read(key, rows) {
  try {
    const { index, solved } = JSON.parse(localStorage.getItem(key))
    if (Number.isInteger(index) && rows[index] && Array.isArray(solved)) {
      return { index, solved:rows.map((row,i) => Array.isArray(solved[i])
        ? [...new Set(solved[i].filter(w => row.split(' ').includes(w)))] : []) }
    }
  } catch { /* Storage is optional. */ }
  return { index:0, solved:rows.map(() => []) }
}
const point = (i,n) => [50 + 36*Math.sin(i*2*Math.PI/n),50 - 36*Math.cos(i*2*Math.PI/n)]
export default function WordWheel({lang='en',onReport}) {
  const he = lang === 'he', t = he ? labels.he : labels.en
  const rows = he ? wheels.he : wheels.en
  const key = 'word-wheel:1:' + (he ? 'he' : 'en')
  const [{index,solved}, save] = useState(() => read(key,rows))
  const [turn, setTurn] = useState(0)
  const [path, setPath] = useState([])
  const [note, setNote] = useState('')
  const [zoom, setZoom] = useState(false)
  const [shown, setShown] = useState([])
  const wheel = useRef(null), gesture = useRef(null), root = useRef(null)
  const row = rows[index], found = solved[index], words = row.split(' ')
  const puzzle = useMemo(() => layout(row,he), [row,he])
  const letters = shuffle(fold(words[0]),index + turn)
  const done = found.length === words.length
  const unfinished = solved.findIndex((list,i) => list.length < rows[i].split(' ').length)
  const total = solved.filter((list,i) => list.length === rows[i].split(' ').length).length
  const wordAt = p => p.map(i => letters[i]).join('')
  const selected = wordAt(path)
  const coords = letters.map((_,i) => point(i,letters.length))
  const message = done ? unfinished === -1 ? t.last : t.done : note || t.start

  useEffect(() => {
    try { localStorage.setItem(key,JSON.stringify({index,solved})) } catch { /* Play in memory. */ }
  }, [key,index,solved])
  useEffect(() => { onReport?.({text:t.title + ' · ' + total + '/' + rows.length}) }, [onReport,total,t,rows])
  useEffect(() => { root.current?.focus({preventScroll:true}) }, [index,done])

  function change(i, list) {
    gesture.current = null
    setNote('')
    setShown([])
    setPath([])
    if (i !== index) setTurn(0)
    save({index:i,solved:list ? solved.map((s,j) => j === i ? list : s) : solved})
  }
  function submit(p) {
    if (!p.length || done) return
    root.current?.focus({preventScroll:true})
    const word = words.find(w => fold(w) === wordAt(p))
    setPath([])
    if (!word || found.includes(word)) { setNote(word ? t.duplicate : t.missing); return }
    change(index,[...found,word])
    setNote('✓ ' + word)
  }
  function undo() {
    setNote('')
    if (path.length) setPath(path.slice(0,-1))
    else if (shown.length) setShown(shown.slice(0,-1))
    else if (found.length) change(index,found.slice(0,-1))
  }
  function hint() {
    setPath([])
    const next = puzzle.cells.find(c => !shown.includes(c) && !c.words.some(w => found.includes(w)))
    if (next) { setShown([...shown,next]); setNote(t.hint + ' · ' + next.letter) }
    else setNote(words.find(w => !found.includes(w)))
  }
  function add(i) {
    if (done || i < 0) return
    setNote('')
    if (path.at(-1) === i) setPath(path.slice(0,-1))
    else if (!path.includes(i)) setPath([...path,i])
  }
  function start(e,i) {
    if (done || !e.isPrimary || e.button) return
    e.currentTarget.setPointerCapture(e.pointerId)
    gesture.current = { id:e.pointerId, start:i, trail:[i] }
    setNote('')
  }
  function move(e) {
    const g = gesture.current
    if (!g || g.id !== e.pointerId) return
    const r = wheel.current.getBoundingClientRect()
    const i = coords.findIndex(([x,y]) => Math.hypot((e.clientX-r.left)*100/r.width-x,(e.clientY-r.top)*100/r.height-y)<12)
    if (i < 0 || i === g.trail.at(-1)) return
    if (i === g.trail.at(-2)) g.trail.pop()
    else if (!g.trail.includes(i)) g.trail.push(i)
    g.drag = true
    setPath([...g.trail])
  }
  function release(e) {
    const g = gesture.current
    if (!g || g.id !== e.pointerId) return
    gesture.current = null
    if (g.drag) submit(g.trail)
    else add(g.start)
  }
  function keydown(e) {
    if (e.altKey || e.metaKey || e.ctrlKey || e.repeat) return
    if (e.key === 'Backspace') { e.preventDefault(); undo() }
    else if (e.key === 'Enter' && path.length) { e.preventDefault(); submit(path) }
    else if (/^[a-zA-Zא-ת]$/.test(e.key)) {
      e.preventDefault()
      add(letters.findIndex((c,i) => c === fold(e.key) && !path.includes(i)))
    }
  }
  const next = solved.findIndex((list,i) => i>index && list.length<rows[i].split(' ').length)
  return <section className={'ww-root'+(zoom?' ww-zoom':'')} tabIndex={-1} ref={root} dir={he?'rtl':'ltr'} onKeyDown={keydown} data-done={done}>

    <div className="ww-wrap">
      <header className="ww-strip">
        <button aria-label={t.prev} disabled={!index} onClick={() => change(index-1)}><ChevronLeft /></button>
        <div><b>{t.level} {index+1} / {rows.length}</b><small>{found.length} / {words.length} {t.words}</small></div>
        <button aria-label={t.later} disabled={index === rows.length-1} onClick={() => change(index+1)}><ChevronRight /></button>
      </header>
      <div className="ww-grid" dir="ltr" style={{'--w':puzzle.width,'--h':puzzle.height}}>
        {puzzle.cells.map(c => {
          const filled = c.words.some(w => found.includes(w))
          return <span key={c.x+','+c.y} className={filled ? 'ww-found' : shown.includes(c) ? 'ww-clue' : ''}
            style={{gridColumn:c.x+1,gridRow:c.y+1}}>{filled || shown.includes(c) ? c.letter : ''}</span>
        })}
      </div>
      <div className="ww-note" role="status">{message}</div>
      <div className="ww-play">
        <div className="ww-word" aria-live="polite">{selected || (done ? '★' : '···')}</div>
        <div className="ww-wheel" ref={wheel} dir="ltr" onPointerMove={move} onPointerUp={release}
          onPointerCancel={() => { gesture.current=null; setPath([]) }}>
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="50" r="36" fill="none" stroke="#68b8ae" strokeDasharray="1 3" />
            <polyline points={path.map(i => coords[i].join(',')).join(' ')} fill="none" stroke="#ed9352" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          {letters.map((letter,i) => <button key={i} className="ww-key" aria-pressed={path.includes(i)}
            disabled={done} style={{left:coords[i][0]+'%',top:coords[i][1]+'%'}}
            onPointerDown={e => start(e,i)} onClick={e => { if (!e.detail) add(i) }}>{letter}</button>)}
          <button className="ww-mix" disabled={done} aria-label={t.mix} onClick={() => { setPath([]); setTurn(turn+1) }}><Shuffle /></button>
        </div>
        <div className="ww-tools">
          <button disabled={!path.length && !found.length && !shown.length} aria-label={t.undo} title={t.undo} onClick={undo}><Undo2 /></button>
          <button disabled={done} aria-label={t.hint} title={t.hint} onClick={hint}><Lightbulb /></button>
          {done ? <button className="ww-submit" onClick={() => unfinished<0 ? change(index,[]) : change(next<0?unfinished:next)}>
            {unfinished<0 ? t.reset : t.next}<ArrowRight /></button> :
            <button className="ww-submit" disabled={!path.length} onClick={() => submit(path)}>{t.send}<Check /></button>}
          <button aria-label={t.zoom} aria-pressed={zoom} onClick={() => setZoom(!zoom)}>{zoom?<ZoomOut/>:<ZoomIn/>}</button>
          <button aria-label={t.reset} onClick={() => change(index,[])}><RotateCcw /></button>
        </div>
        <small>{t.space}</small>
      </div>
    </div>
  </section>
}
