import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, ChevronRight, CircleHelp, Lightbulb, LockKeyhole, Map, ZoomIn, ZoomOut, RotateCcw, Undo2, X } from 'lucide-react'
import { musicPref } from '../music'
import { N, lines, occupied, play, replay, restore, solve, status } from './tideEngine.mjs'
import { levels, samples } from './tideLevels.mjs'
import { text } from './tideText'
import './tideglass.css'

const stages = [...levels, ...samples]
const KEY = 'tideglass:v1'
const squares = Array.from({ length: N * N }, (_, i) => i)
const clamp = (n, max) => Math.min(max, Math.max(0, n))
function load() {
  try { return restore(stages, localStorage.getItem(KEY)) } catch { return restore(stages) }
}

function chime(audio, notes) {
  if (!musicPref() || !window.AudioContext) return
  try {
    const ctx = audio.current ||= new AudioContext()
    ctx.resume().catch(() => {})
    notes.forEach((hz, i) => {
      const tone = ctx.createOscillator(), gain = ctx.createGain()
      const t = ctx.currentTime + i * 0.085
      tone.frequency.value = hz
      gain.gain.setValueAtTime(0, t)
      gain.gain.linearRampToValueAtTime(0.075, t + 0.014)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.38)
      tone.connect(gain).connect(ctx.destination)
      tone.start(t)
      tone.stop(t + 0.4)
    })
  } catch { /* Sound is optional. */ }
}

function Coast() {
  return <svg className="tg-coast" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <circle cx="995" cy="278" r="87" fill="#ffd797" opacity=".14"/>
    <circle cx="995" cy="278" r="64" fill="#ffe4b6"/>
    <path d="M0 347 Q180 292 380 346T760 343T1200 339V600H0" fill="#217d91"/>
    <path d="M0 367Q160 324 350 374T760 370T1200 355V600H0" fill="#165b7b"/>
    <g stroke="#ffeabd" strokeWidth="3" strokeLinecap="round" opacity=".7"><path d="M940 327h113m-108 9h40m10 0h21m-54 11h72m-57 9h25m-10 12h26"/></g>
    <path d="M0 393Q145 370 284 399T680 420T1200 388V600H0" fill="#103e60"/>
    <g fill="#102d4a"><path d="M0 325l89-19 35 12 50 7 86 47 49 15-309 12M1200 320l-41 10-49 30-35 11-39 36 164 9"/></g>
    <path d="M135 323l11-94h20l12 101" fill="#ffe5c2"/><path fill="#ed7069" d="M143 255h27l3 20h-33zm-6 42h39l2 23h-43zm1-62v-6h36v6zm2-23 16-13 16 13z"/>
    <path fill="#fff1a7" d="M146 214h20v14h-20z"/><path d="M165 214l204-62v83l-204-10" fill="#ffefbe" opacity=".16"/>
    <path d="M0 470q170-61 359 0t422 5 419-6v131H0" fill="#0b2949"/>
    <path d="M0 521q172-27 327 21t426 0 447-44v102H0" fill="#091f39"/>
    <path d="M892 169q9-5 15 4 3-11 13-10m-49 19q5-3 11 2 2-7 9-7M215 152q7-3 14 5 3-10 12-8" fill="none" stroke="#fff4d4" strokeWidth="3" strokeLinecap="round"/>
  </svg>
}

function Piece({ shape, id }) {
  return <span className="tg-mini" aria-hidden="true" style={{ gridTemplateColumns: 'repeat(' + shape.w + ',1fr)' }}>
    {[...shape.pattern.replaceAll('/', '')].map((c, i) => <i key={i} className={c === '1' ? 'tg-gem tg-p' + id : ''} />)}
  </span>
}

export default function Tideglass({ lang = 'en', onReport }) {
  const t = text[lang] || text.en
  const [save, setSave] = useState(load)
  const [panel, setPanel] = useState(null)
  const [piece, setPiece] = useState(null)
  const [at, setAt] = useState(null)
  const [hint, setHint] = useState(false)
  const [flash, setFlash] = useState(null)
  const board = useRef(null), gesture = useRef(null), audio = useRef(null)
  const root = useRef(null), page = useRef(null)
  const advance = useRef(null)
  useEffect(() => () => clearTimeout(advance.current), [lang])
  const { index, paths } = save
  const moves = paths[index]
  const state = useMemo(() => replay(stages[index], moves), [index, moves])
  const mode = useMemo(() => status(state), [state])
  const solved = useMemo(() => paths.map((path, i) => path.length === 3 && !replay(stages[i], path).board), [paths])
  const total = solved.slice(0, levels.length).filter(Boolean).length
  const expert = index >= levels.length
  const [zoom, setZoom] = useState(false)
  const selected = state.hand[piece]
  const target = at == null ? null : play(state, piece, at)
  const shadow = selected?.placements[at] || 0n
  const chapter = Math.floor(index / 8)
  const playing = mode === 'playing'
  const clears = target?.cleared ? lines.flatMap((line, i) =>
    (line & target.cleared) === line ? [(i < N ? t.row : t.column) + ' ' + (i % N + 1)] : []) : []
  const why = clears.length ? t.clears + ' · ' + clears.join(' + ') : t.setup
  const message = mode === 'stuck' ? t.stuck : mode === 'won' ? !expert && total === levels.length ? t.all : t.won
    : shadow && !target ? t.invalid : hint ? why : t.goal

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(save)) } catch { /* Keep playing in memory. */ }
  }, [save])
  useEffect(() => { onReport?.({ text: t.name + ' · ' + t.solved + ' ' + total + '/' + levels.length }) }, [onReport, total, t])
  useEffect(() => () => { audio.current?.close().catch(() => {}) }, [])
  useEffect(() => {
    if (!flash) return
    const timer = setTimeout(() => setFlash(null), 430)
    return () => clearTimeout(timer)
  }, [flash])
  useEffect(() => {
    if (panel) page.current?.focus()
    else root.current?.focus({ preventScroll: true })
  }, [panel, index, mode])

  function openPanel(name) {
    clearTimeout(advance.current)
    setPanel(name)
  }
  function clearSelection() {
    clearTimeout(advance.current)
    setAt(null)
    setPiece(null)
    setHint(false)
    setFlash(null)
    gesture.current = null
  }
  function update(path) {
    clearSelection()
    setSave({ index, paths: paths.map((p, i) => i === index ? path : p) })
  }
  function go(i) {
    clearSelection()
    setPanel(null)
    setSave({ index: i, paths })
  }
  function commit(id, square) {
    if (!playing || square == null) return
    const next = play(state, id, square)
    if (!next) return
    update([...moves, [id, square]])
    // Schedule only after a real campaign move. Restoring a won board must never advance it.
    if (index + 1 < levels.length && next.used === 7 && status(next) === 'won') {
      advance.current = setTimeout(() => {
        setSave(current => current.index === index && current.paths[index].length === 3
          ? { ...current, index: index + 1 } : current)
      }, 1150)
    }
    if (next.cleared) setFlash({ mask: next.cleared })
    chime(audio, next.used === 7 && !next.board ? [440, 554, 659, 880] : next.cleared ? [493, 740] : [330])
  }
  function choose(i, keyboard = false) {
    if (!playing || (state.used & (1 << i))) return
    setHint(false)
    setPiece(i)
    setAt(keyboard ? Math.max(0, state.hand[i].placements.findIndex(m => m && !(m & state.board))) : null)
    if (keyboard) board.current?.focus()
  }
  function suggest() {
    const [id, square] = solve(state)[0]
    setPiece(id)
    setAt(square)
    setHint(true)
    board.current?.focus()
  }
  function keys(e) {
    if (e.ctrlKey || e.altKey || e.metaKey || panel) return
    if (e.key.toLowerCase() === 'z' && moves.length) { e.preventDefault(); update(moves.slice(0, -1)); return }
    if (!playing) return
    if (/^[123]$/.test(e.key)) { e.preventDefault(); choose(+e.key - 1, true); return }
    if (!selected) return
    const { w, h } = selected
    const x = (at ?? 0) % N, y = Math.floor((at ?? 0) / N)
    const delta = { ArrowDown: [0, 1], ArrowUp: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]
    if (delta) {
      e.preventDefault()
      board.current.focus()
      setHint(false)
      setAt(clamp(y + delta[1], N - h) * N + clamp(x + delta[0], N - w))
    } else if ((e.key === 'Enter' || e.key === ' ') && e.target === board.current) {
      e.preventDefault()
      if (!e.repeat) commit(piece, at)
    }
  }

  // Use the same snapped footprint on move and release, even on a scaled board.
  function squareAt(e, id, lift) {
    const r = board.current.getBoundingClientRect()
    const x = (e.clientX - r.left) * N / r.width
    const y = (e.clientY - r.top) * N / r.height - lift
    if (x < 0 || x >= N || y < 0 || y >= N) return null
    const { w, h } = state.hand[id]
    const center = clamp(Math.round(y - h / 2), N - h) * N + clamp(Math.round(x - w / 2), N - w)
    if (play(state, id, center)) return center
    // A tap near an edge of an irregular piece can still specify its intended gap.
    const cell = Math.floor(y) * N + Math.floor(x)
    const fit = state.hand[id].placements.findIndex(m => m && occupied(m, cell) && !(m & state.board))
    return fit < 0 ? center : fit
  }
  function down(e, id, tray) {
    if (!e.isPrimary || e.button || !playing || id == null) return
    e.currentTarget.setPointerCapture(e.pointerId)
    gesture.current = { id, pointer: e.pointerId, tray, x: e.clientX, y: e.clientY, lift: tray && e.pointerType === 'touch' ? 0.7 : 0 }
    if (tray) choose(id)
    else if (!(hint && occupied(shadow, hit(e)))) {
      setHint(false)
      setAt(squareAt(e, id, 0))
    }
  }
  function hit(e) {
    const r = board.current.getBoundingClientRect()
    return Math.floor((e.clientY - r.top) * N / r.height) * N + Math.floor((e.clientX - r.left) * N / r.width)
  }
  function move(e) {
    const g = gesture.current
    if (!g) {
      if (!hint && selected && e.pointerType === 'mouse' && e.currentTarget === board.current) setAt(squareAt(e, piece, 0))
      return
    }
    if (e.pointerId !== g.pointer || Math.hypot(e.clientX - g.x, e.clientY - g.y) < 5 && !g.moved) return
    g.moved = true
    setHint(false)
    setAt(squareAt(e, g.id, g.lift))
  }
  function release(e) {
    const g = gesture.current
    if (!g || e.pointerId !== g.pointer) return
    gesture.current = null
    if (g.tray && !g.moved) return
    const square = g.moved ? squareAt(e, g.id, g.lift) : at
    setAt(square)
    commit(g.id, square)
  }
  const events = { onPointerMove: move, onPointerUp: release, onPointerCancel: clearSelection }
  const samePack = (_, i) => (i >= levels.length) === expert && !solved[i]
  const nextIndex = solved.findIndex((done, i) => samePack(done, i) && i > index)
  const next = nextIndex >= 0 ? nextIndex : solved.findIndex(samePack)
  return <section className={'tg' + (zoom ? ' tg-zoom' : '')} ref={root} tabIndex={-1} dir={lang === 'he' ? 'rtl' : 'ltr'} onKeyDown={keys} data-status={mode} data-stage={index+1}
    aria-label={(expert ? t.deep : t.level) + ' ' + (expert ? index+1-levels.length : index+1)}>
    <Coast />

    {panel ? <div className="tg-panel" ref={page} tabIndex={-1}>
      <div className="tg-head"><strong>{panel === 'map' ? t.map : t.help}</strong><button aria-label={t.back} onClick={() => go(index)}><X /></button></div>
      {panel === 'map' ? <>
        <p>{t.solved} · {total} / {levels.length}</p>
        <div className="tg-deep"><LockKeyhole /><strong>{t.deep}</strong><span>{t.paid}</span><small>{t.locked}</small>
          <b>{t.samples}</b><div>{samples.map((level, i) => <button key={level[0]} onClick={() => go(levels.length + i)}>{i + 1}{solved[levels.length + i] && <Check />}</button>)}</div>
        </div>
        {t.chapters.map((name, c) => <div className="tg-chapter" key={name}>
          <strong>{name}</strong>
          <div dir="ltr">{levels.slice(c * 8, c * 8 + 8).map((level, i) => {
            const n = c * 8 + i
            return <button key={level[0]} aria-current={n === index ? 'step' : undefined} className={solved[n] ? 'tg-solved' : ''} onClick={() => go(n)}>
              {n + 1}{solved[n] && <Check size={14} aria-label={t.solved} />}
            </button>
          })}</div>
        </div>)}
      </> : <><p>{t.goal}</p><p>{t.rules}</p><p>{t.keys}</p><p>{t.tip}</p></>}
      <button onClick={() => go(index)}>{t.back}</button>
    </div> : <div className="tg-game">
      <div className="tg-hud">
        <button aria-label={t.map} title={t.map} onClick={() => openPanel('map')}><Map /></button>
        <div><strong>{expert ? t.deep : t.level} {expert ? index + 1 - levels.length : index + 1} <small>/ {expert ? samples.length : levels.length}</small></strong><span>{expert ? t.samples : t.chapters[chapter]}</span></div>
        <button aria-label={t.help} title={t.help} onClick={() => openPanel('help')}><CircleHelp /></button>
      </div>
      <div className="tg-frame">
        <div ref={board} className="tg-board" dir="ltr" role="group" tabIndex={0}
          aria-label={t.board + ' 6 × 6' + (at == null ? '' : ' · ' + t.preview + ' ' + (at % N + 1) + ', ' + (Math.floor(at / N) + 1))}
          onPointerDown={e => down(e, piece, false)} {...events} onPointerLeave={() => { if (!gesture.current && !hint) setAt(null) }}>
          {squares.map(i => {
            const filled = occupied(state.board, i), ghost = occupied(shadow, i)
            const color = filled ? (state.mask && occupied(state.mask, i) ? ' tg-p' + state.piece : '') : ''
            return <span key={i} className={'tg-cell' + (target && occupied(target.cleared, i) ? ' tg-line' : '')}>
              {filled && <i className={'tg-gem' + color} />}
              {ghost && <i className={'tg-gem tg-ghost ' + (target ? 'tg-p' + piece : 'tg-bad')} />}
              {flash && occupied(flash.mask, i) && <i className="tg-spark" />}
            </span>
          })}
        </div>
      </div>
      <div className="tg-message" role="status" aria-atomic="true">{message}</div>
      <div className="tg-hand" dir="ltr">
        {state.hand.map((shape, i) => <button key={i} disabled={!playing || !!(state.used & (1 << i))} aria-pressed={piece === i}
          aria-label={t.piece + ' ' + (i + 1) + ' · ' + shape.w + ' × ' + shape.h}
          onPointerDown={e => down(e, i, true)} onClick={e => { if (!e.detail) choose(i, true) }} {...events}>
          {state.used & (1 << i) ? <Check /> : <Piece shape={shape} id={i} />}
          <small>{i + 1}</small>
        </button>)}
      </div>
      <div className="tg-tools">
        <button disabled={!moves.length} onClick={() => update(moves.slice(0, -1))}><Undo2 />{t.undo}</button>
        {mode === 'won' ? <button className="tg-next" onClick={() => next < 0 ? openPanel('map') : go(next)}>{next < 0 ? t.map : t.next}<ChevronRight /></button> :
          <button disabled={!playing} onClick={suggest}><Lightbulb />{t.hint}</button>}
        <button aria-label={t.zoom} title={t.zoom} aria-pressed={zoom} onClick={() => setZoom(!zoom)}>{zoom ? <ZoomOut /> : <ZoomIn />}</button>
        <button disabled={!moves.length} aria-label={t.reset} title={t.reset} onClick={() => update([])}><RotateCcw /></button>
      </div>
    </div>}
  </section>
}
