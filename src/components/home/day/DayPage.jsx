import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AT_HOME_HEAD, AT_HOME_LEAD, AT_HOME_GROUPS, AT_HOME_MORE, AT_HOME_CLOCK } from '../../../data/atHome'
import { mount, setStill, isCalm, DAY, NIGHT } from './engine'
import * as scenes from './scenes'
import './day.css'

// The front page as one day at home (owner, 2.1.2027 13:20: "שיהיה מחולק לפי אזורים ושעות… על בסיס הפרסומת הצהוב שחור", "דף בית ממש
// מיוחד ויפה עם תנועות כמו בסרטון"). The film's clock opens it; every hour has its picture, what you hear at home, and real pages.
const dark = () => typeof document !== 'undefined' && document.documentElement.dataset.theme === 'dark'
function useDark() {
  const [d, set] = useState(false)
  useEffect(() => { set(dark()); const o = new MutationObserver(() => set(dark())); o.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); return () => o.disconnect() }, [])
  return d
}

/** A canvas that plays one scene. size is its own units [w, h]; without it the scene draws in real pixels. */
function Picture({ scene, size, night, rest, className = '', canvas }) {
  const own = useRef(null), ref = canvas || own, isDark = useDark()
  useEffect(() => { const p = night || isDark ? NIGHT : DAY; return mount(ref.current, (g, t, env) => scene(g, t, env, p), size?.[0], size?.[1], rest) }, [scene, size, night, rest, ref, isDark])
  return <canvas ref={ref} aria-hidden="true" className={'dy-pic ' + className} style={size && { aspectRatio: `${size[0]} / ${size[1]}` }} />
}

/** A line whose letters rise one after another, each time the line changes. Screen readers and search get the plain words. */
function Say({ text, className = '', as: T = 'p' }) {
  const [go, set] = useState(false), ref = useRef(null)
  useEffect(() => { if (window.__PRERENDER__ || isCalm()) return undefined; const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { set(true); o.disconnect() } }, { threshold: .6 }); o.observe(ref.current); return () => o.disconnect() }, [])
  let n = 0
  return <T ref={ref} className={'dy-say ' + className}>{go ? <><span className="dy-sr">{text}</span><span key={text} aria-hidden="true">{text.split(' ').map((w, i) => <span key={i} className="dy-w">{(w.match(/[\d:]+|./gu) || []).map((c, j) => <i key={j} style={{ animationDelay: `${n++ * 38}ms` }}>{c}</i>)}</span>)}</span></> : text}</T>
}

const Pills = ({ cards }) => <ul className="dy-pills">{cards.map(([to, , t, d]) => <li key={to}><Link to={to}><b>{t}</b><small>{d}</small></Link></li>)}</ul>

/** Noughts and crosses against the page: the visitor is the X and starts. It misses on purpose now and then, so a child can win. */
function Board({ say }) {
  const canvas = useRef(null), timer = useRef(0), [cells, setCells] = useState(null)
  const show = useCallback(c => { const end = scenes.wonBy(c) ? performance.now() / 1000 + .3 : 0; canvas.current._board = { cells: c, end }; setCells(c) }, [])
  const over = c => scenes.wonBy(c) || c.every(Boolean)
  useEffect(() => () => clearTimeout(timer.current), [])
  // a finished game stays for a moment, and then the board is empty again
  const end = word => { say(word); timer.current = setTimeout(() => { show(Array(9).fill(null)); say('תורך!') }, 3800) }
  const play = i => {
    const now = () => performance.now() / 1000, b = cells && !over(cells) ? [...cells] : Array(9).fill(null)
    if (b.filter(Boolean).length % 2 || b[i]) return
    clearTimeout(timer.current); b[i] = { m: 'x', at: now() }; show(b); if (scenes.wonBy(b)) return end('ניצחת!'); if (b.every(Boolean)) return end('תיקו!')
    say('תורי!')
    timer.current = setTimeout(() => {
      const free = b.map((c, j) => c ? -1 : j).filter(j => j >= 0), makes = m => free.find(j => { const q = [...b]; q[j] = { m }; return scenes.wonBy(q) })
      const win = makes('o'), stop = Math.random() < .7 ? makes('x') : undefined, o = [...b]; o[win ?? stop ?? free[Math.floor(Math.random() * free.length)]] = { m: 'o', at: now() }; show(o); if (scenes.wonBy(o)) end('ניצחתי!'); else say('תורך!')
    }, 650)
  }
  return <div className="dy-xo"><Picture scene={scenes.xo} size={S.xo} canvas={canvas} rest={3.6} />
    <div className="dy-xo-g no-even" data-uneven="">{Array.from({ length: 9 }, (_, i) => <button key={i} type="button" onClick={() => play(i)} aria-label={`משבצת ${i + 1}${cells?.[i] ? (cells[i].m === 'x' ? ', איקס' : ', עיגול') : ', ריקה'}`} />)}</div>
  </div>
}

const S = { hero: [1080, 1130], any: [1000, 760], breath: [1000, 1000], xo: [900, 900], riddle: [1000, 1000], pencil: [1000, 820], night: [1080, 910], cup: [1000, 760], sun: [1000, 620], peek: [1000, 330] }
const PIC = { any: [scenes.phone, 5], breath: [scenes.breath, 4.2], riddle: [scenes.riddle, 1], pencil: [scenes.pencil, 7], night: [scenes.night, 6], cup: [scenes.cup, 1], sun: [scenes.sun, 3] }
const TAP = { any: 'להעיר את הטלפון', night: 'להציץ' }

function Hour({ group: [name, cards, { key, at, say }], i }) {
  const [line, setLine] = useState(say), wide = key === 'lava', night = key === 'night' || key === 'cup', [title, rest] = name.split(/, (.*)/)
  // the words under the picture follow what the picture does
  useEffect(() => {
    if (!['breath', 'riddle', 'xo'].includes(key)) return undefined
    const el = document.querySelector(`#dy-${key} canvas`); let seen = false; const o = new IntersectionObserver(([e]) => { seen = e.isIntersecting }); o.observe(el)
    const t = setInterval(() => { if (!seen || isCalm() || el._t == null || el._board) return; if (key === 'xo') setLine(scenes.demoWon(el._t) ? 'ניצחתי!' : say); else if (key === 'riddle') setLine(scenes.knows(el._t) ? 'אני יודע!' : say); else setLine(el._t < 9 ? say : scenes.breathIn(el._t) ? 'לאט פנימה…' : 'לאט החוצה…') }, 120)
    return () => { clearInterval(t); o.disconnect() }
  }, [key, say])
  const canvas = useRef(null), back = useRef(0), tap = () => { canvas.current?._tap?.(); if (key === 'any' && !isCalm()) { setLine('אופס, הערתם אותו.'); clearTimeout(back.current); back.current = setTimeout(() => setLine(say), 2600) } }
  const head = <header><span className="dy-at">{at}</span><h2 id={`dy-h-${key}`}>{title}{rest && <em>{rest}</em>}</h2></header>
  return <section id={`dy-${key}`} className={`dy-hour dy-${key}${night ? ' dy-dark' : ''}${i % 2 ? ' dy-flip' : ''}`} aria-labelledby={`dy-h-${key}`}>
    {key === 'night' && <svg className="dy-dusk" viewBox="0 0 1000 220" preserveAspectRatio="none" aria-hidden="true">{['#F58A63', '#C25C7C', '#6B3F80', '#262250'].map((c, j) => <path key={c} fill={c} d={`M0 ${92 + j * 40} Q500 ${-82 + j * 40} 1000 ${92 + j * 40} V221 H0Z`} />)}</svg>}
    {key === 'sun' && <svg className="dy-dawn" viewBox="0 0 1000 220" preserveAspectRatio="none" aria-hidden="true">{['#6B3F80', '#C25C7C', '#F58A63', '#FFD54D'].map((c, j) => <path key={c} fill={c} d={`M0 ${96 + j * 40} Q500 ${-86 + j * 46} 1000 ${96 + j * 40} V221 H0Z`} />)}</svg>}
    {wide ? <>{head}<div className="dy-tap" onClick={tap}><Picture scene={scenes.lava} canvas={canvas} className="dy-wide" rest={.62} /></div><div className="dy-lava-in"><Pills cards={cards} /></div><svg className="dy-shore" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true"><path fill="#FF6B2C" d="M0 0H1200V22C1130 52 1060 8 980 26S830 58 740 30 590 6 500 28 340 56 250 30 90 8 0 32Z" /></svg></>
      : <div className="dy-in"><div className="dy-scene">{key === 'xo' ? <Board say={setLine} /> : TAP[key] ? <button type="button" className="dy-tap" aria-label={TAP[key]} onClick={tap}><Picture scene={PIC[key][0]} size={S[key]} canvas={canvas} night={night} rest={PIC[key][1]} /></button> : <Picture scene={PIC[key][0]} size={S[key]} night={night} rest={PIC[key][1]} />}<Say text={line} /></div>
        <div className="dy-text">{head}<Pills cards={cards} /></div></div>}
  </section>
}

const hm = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`
const go = key => document.getElementById(`dy-${key}`)?.scrollIntoView({ block: 'start', behavior: isCalm() ? 'auto' : 'smooth' })

export default function DayPage() {
  const clock = useRef(null), off = useRef(0), hold = useRef(false), [k, setK] = useState(0), [now, setNow] = useState(null), [here, setHere] = useState(''), [stop, setStop] = useState(false), strip = useRef(null)
  // the film's clock. It waits while a finger or the keyboard is on its button, so the link never changes under it.
  const [hero] = useState(() => (g, t, env, p) => { if (env.calm) return scenes.hero(g, 4 * 3.55 + 1.5, env, p); if (hold.current !== false) { off.current -= t - hold.current; hold.current = t } const v = t + off.current; setK(scenes.heroAt(v).k); env.canvas._v = v; scenes.hero(g, v, env, p) })
  const keep = on => { hold.current = on ? (clock.current?._t ?? false) : false }
  useEffect(() => { off.current = .3; if (isCalm()) setK(4); const f = () => { const d = new Date(); setNow(d.getHours() * 60 + d.getMinutes()) }; if (!window.__PRERENDER__) f(); const t = setInterval(f, 20000); return () => { clearInterval(t); setStill(false) } }, [])
  useEffect(() => {
    const o = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setHere(e.target.id.slice(3))), { rootMargin: '-45% 0px -50% 0px' }); document.querySelectorAll('.dy-hour').forEach(s => o.observe(s))
    // the floating chat button waits until the opening screen has passed
    const h = new IntersectionObserver(([e]) => { e.target.parentElement.toggleAttribute('data-past', !e.isIntersecting); if (e.isIntersecting) setHere('') }, { threshold: .35 }); h.observe(document.querySelector('.dy-hero')); return () => { o.disconnect(); h.disconnect() }
  }, [])
  useEffect(() => { const s = strip.current, a = here && s?.querySelector(`[data-k="${here}"]`); if (a) s.scrollTo({ left: a.offsetLeft - s.clientWidth / 2 + a.offsetWidth / 2, behavior: 'smooth' }) }, [here])
  const timed = AT_HOME_GROUPS.filter(g => g[2].from), cur = now == null ? null : (timed.filter(g => g[2].from <= now).at(-1) || timed.at(-1))
  const [first, ...more] = AT_HOME_HEAD.split(' ')
  return <div className="dy" dir="rtl" data-keep-colors="">
    <section className="dy-hero" aria-labelledby="ath-h">
      <div className="dy-hero-t"><h1 id="ath-h"><span>{first}</span> <span>{more.join(' ')}</span></h1><p className="dy-lead">{AT_HOME_LEAD}</p></div>
      <button type="button" className="dy-tap dy-clock" aria-label="לדקה הבאה" onClick={() => { const v = clock.current._v; if (v != null) off.current += scenes.heroNext(v) - v }}><Picture scene={hero} size={S.hero} canvas={clock} /></button>
      <div className="dy-hear" onPointerEnter={() => keep(true)} onPointerLeave={() => keep(false)} onFocus={() => keep(true)} onBlur={() => keep(false)}><Say text={AT_HOME_CLOCK[k][0]} /><Link className="dy-go" to={AT_HOME_CLOCK[k][2]}>{AT_HOME_CLOCK[k][1]}</Link></div>
    </section>
    <nav className="dy-strip" aria-label="היום לפי שעות"><div ref={strip}>
      {cur && <button type="button" className="dy-now" onClick={() => go(cur[2].key)}><b>{hm(now)}</b><span>עכשיו</span></button>}
      {AT_HOME_GROUPS.map(([, , m]) => <a key={m.key} data-k={m.key} href={`#dy-${m.key}`} aria-current={here === m.key || undefined} onClick={e => { e.preventDefault(); go(m.key) }}><b>{m.at}</b><span>{m.nav}</span></a>)}
    </div></nav>
    {AT_HOME_GROUPS.map((g, i) => <Hour key={g[2].key} group={g} i={i} />)}
    <section className="dy-end" aria-label="עוד באתר"><p className="dy-more">{AT_HOME_MORE.map(([to, t]) => <Link key={to} to={to}>{t}</Link>)}</p><button type="button" className="dy-stop" aria-pressed={stop} onClick={() => { setStill(!stop); setStop(!stop) }}>{stop ? 'להחזיר את התנועה' : 'לעצור את התנועה'}</button><Picture scene={scenes.peek} size={S.peek} rest={3} /></section>
  </div>
}
