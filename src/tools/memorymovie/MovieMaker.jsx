// Memory Movie maker (owner, 25-26.12.2026): a private cinema. Five steps, live preview, words on any slide, finished on the spot.
import { useEffect, useMemo, useRef, useState } from 'react'
import { DESIGNS, OPENINGS, ENDINGS, PACES, FORMATS, LAYOUTS, MAX_SLIDES, buildTimeline, designById, at, surprise } from './timeline.js'
import { readPhoto, revive, takenAt, COLORS } from './prints.js'
import { TRACKS, trackOf, loopOf, decodeSong, joinSongs, play, mix } from './sound.js'
import { Reel, readClip, clipSound, isVideo, isAudio } from './clips.js'
import { payVisitor } from '../../utils/payVisitor'
import { logMovie } from './log.js'
import * as store from './store.js'
import { SONGS as VOCALS } from './songs.js'
import { mixById, OCCASIONS, MOST } from './mixes.js'
import Easy from './Easy.jsx'
import Tell from './Tell.jsx'
import { beatsFor, findBeats } from './beats.js'
import { TEMPLATES, MOVES, BACKS, template, readLines, guess, plan } from './lyrics-time.js'

const FONTS = ['KtavYad', 'KtavYad', 'Suez One', 'Suez One', 'Secular One', 'Amatic SC', 'Frank Ruhl Libre', 'Bellefair', 'Secular One', 'Karantina', 'Karantina', 'Suez One', 'Rubik', 'Fredoka Variable']
const BGS = [['', 'Blurred photo'], ['night', 'Night'], ['rose', 'Rose'], ['forest', 'Forest'], ['gold', 'Gold'], ['paper', 'Paper']]
const FREE = 0 // owner, 1.1.2027: no free 10 photos any more. Every movie is made and watched free with the big watermark, and one payment takes it off. Before: photos and videos in a movie that is free for good, Full HD, with the UGABUGA line and ending (owner, 26.12.2026)
const TIERS = [[30, '10 ₪', 'movie30'], [100, '30 ₪', 'movie100'], [200, '50 ₪', 'movie200']] // the same prices as PACKS in functions/api/pay/_packs.js
const orders = () => ls('ug-movie-orders').split(',').filter(x => /^[a-f0-9]{24}$/.test(x))
const DEMO = ['1988', '1994', '1997', '2010', '2016', '2022', '2024', '2026'], DEMO_WORDS = ['היום שבו נולדתי', 'לא לעזוב!', '', 'כמה גאווה', 'הריקוד שלנו', '', 'הסבא הכי טוב בעולם', '']
// The day of the movie: one tap sets the look, the opening, the song and the first words. Everything can be changed later.
const DAYS = [['birthday', 'Birthday', 'gala', 'Happy Birthday', '', 'We love you', ''], ['wedding', 'Wedding', 'garden', 'Our Wedding', '', 'Happily ever after', ''], ['anniversary', 'Anniversary', 'black', 'Happy Anniversary', '', "Here's to many more", ''], ['memory', 'In loving memory', 'memory', 'In Loving Memory', '', 'Forever in our hearts', ''], ['class', 'End of the school year', 'chalk', 'Our Class', 'What a year!', 'See you next year', ''], ['preschool', 'Preschool', 'crayon', 'Our Preschool Year', '', 'We will miss you', ''], ['graduation', 'Graduation', 'carousel', 'Congratulations!', '', 'We are so proud of you', ''], ['baby', 'Baby', 'white', 'Our Little One', '', 'With all our love', ''], ['family', 'Family', 'table', 'הזיכרונות שלנו', '', 'With love', '']]
const uid = () => Math.random().toString(36).slice(2, 9)
const ls = k => { try { return localStorage.getItem(k) || '' } catch { return '' } }
const track = (n, d) => { logMovie(n, d); try { window.gtag?.('event', n.replace(/-/g, '_'), { c: d?.c, n: d?.n }) } catch { /* counting is optional */ } }
const fresh = () => { const d = DESIGNS[0]; return { design: d.id, format: 'wide', title: 'אבא בן 70', subtitle: 'חיים שלמים בתמונות', end: 'אוהבים אותך', endSub: 'כל המשפחה', font: d.font, pace: d.pace, song: d.song, opening: d.opening, ending: d.ending, songStart: 0, slides: [] } }
const first4 = k => { const d = DAYS.find(x => x[0] === k) || DAYS[8]; return { title: d[3], subtitle: d[4], end: d[5], endSub: d[6] } }
const joined = async list => { const buf = await joinSongs(list); let found = null; try { found = findBeats(buf) } catch { /* the movie keeps its own pace */ } return { buf, found } }
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
const STEPS = [['photos', 'Photos'], ['look', 'Look'], ['story', 'Story'], ['music', 'Music'], ['finish', 'Finish']]
const PATHS = { dice: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8 6.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM16 6.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM12 10.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM8 14.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM16 14.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z', play: 'M8 5v14l11-7z', pause: 'M7 5h4v14H7zM13 5h4v14h-4z', undo: 'M9 7 4 12l5 5v-3.5h5.5a3.5 3.5 0 0 0 0-7H12v-2h2.5a5.5 5.5 0 0 1 0 11H9z', full: 'M4 4h6v2H6v4H4zM14 4h6v6h-2V6h-4zM4 14h2v4h4v2H4zM18 14h2v6h-6v-2h4z', left: 'M15 5 8 12l7 7 1.5-1.5L11 12l5.5-5.5z', right: 'm9 5 7 7-7 7-1.5-1.5L13 12 7.5 6.5z', plus: 'M11 4h2v7h7v2h-7v7h-2v-7H4v-2h7z', text: 'M5 5h14v4h-2V7h-4v10h2v2H9v-2h2V7H7v2H5z', photo: 'M4 5h16v14H4zm2 2v8l4-4 3 3 2-2 3 3V7zm9.5 1.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z', pen: 'm4 16.5 10-10 3.5 3.5-10 10H4zM15.5 5 17 3.5 20.5 7 19 8.5z', note: 'M9 4l10-2v13.5a3 3 0 1 1-2-2.800V7l-6 1.200v9.300a3 3 0 1 1-2-2.800z', turn: 'M12 5V2l5 4-5 4V7a5 5 0 1 0 5 5h2a7 7 0 1 1-7-7z', bin: 'M9 3h6l1 2h4v2H4V5h4zM6 8h12l-1 13H7z' }
const Ico = ({ n }) => <svg className="mm-i" viewBox="0 0 24 24" aria-hidden="true"><path d={PATHS[n]} fill="currentColor" fillRule="evenodd" /></svg>
const Seg = ({ list, value, set, label }) => <div className="mm-seg" role="group" aria-label={label}>{list.map(([v, n]) => <button key={String(v)} type="button" className={value === v ? 'on' : ''} aria-pressed={value === v} onClick={() => set(v)}>{n}</button>)}</div>
// A real picture of the choice; on a computer it moves when the mouse is over it.
const CLIPS = /^(d-|o-(stardust|book|tunnel|planet))/
const Card = ({ id, on, name, title, go }) => { const v = useRef(null); return <button type="button" className={'mm-card' + (on ? ' on' : '')} aria-pressed={on} title={title} onClick={go} onMouseEnter={() => v.current?.play().catch(() => {})} onMouseLeave={() => { if (v.current) { v.current.pause(); v.current.currentTime = 0 } }}>{/none$/.test(id) ? <i className="mm-none" /> : <img src={`/tools/movie/${id}.webp`} alt="" width="320" height="180" loading="lazy" />}{CLIPS.test(id) && <video ref={v} src={`/tools/movie/${id}.mp4`} muted loop playsInline preload="none" />}<b>{name}</b></button> }

const startWith = k => { const d = DAYS.find(x => x[0] === k); if (!d) return fresh(); const x = designById(d[2]), quiet = k === 'memory'; return { ...fresh(), day: k, design: x.id, opening: x.opening, ending: x.ending, font: x.font, pace: x.pace, song: x.song, title: quiet ? 'לזכר סבתא רחל' : d[3], subtitle: quiet ? '1938 – 2026' : d[4], end: d[5], endSub: quiet ? 'כל המשפחה' : d[6] } }

// The easy maker starts from an occasion: its style, opening, letters and song, and the words of the sample.
const styled = m => ({ style: m.id, design: m.design, mix: m.mix, opening: m.opening, ending: m.ending, font: m.font, pace: m.pace, song: m.song })
const easyStart = k => { const o = OCCASIONS.find(x => x[0] === (k === 'memory' ? 'memory' : k)), quiet = k === 'memory', x = { ...fresh(), ...styled(mixById(o ? o[2] : 'warm')) }; return !o ? x : { ...x, song: o[5] || x.song, day: o[0], title: quiet ? 'לזכר סבתא רחל' : o[3], subtitle: quiet ? '1938 – 2026' : '', end: o[4], endSub: quiet ? 'כל המשפחה' : '' } }

const firstWords = o => { const q = OCCASIONS.find(x => x[0] === o.day) || OCCASIONS.find(x => x[0] === 'family'); return { title: o.title && !/^(אבא בן 70|לזכר סבתא רחל)$/.test(o.title) ? o.title : q[3], subtitle: '', end: q[4], endSub: '' } }

export default function MovieMaker({ day: first = '', full = false }) {
  const easy = true, [p, setP] = useState(() => easy ? easyStart(first) : startWith(first)), [photos, setPhotos] = useState(() => new Map()), [demo, setDemo] = useState(true), [tab, setTab] = useState(easy ? 'open' : 'photos'), [quiet, setQuiet] = useState(false), [sel, setSel] = useState(0), [t, setT] = useState(2.6), [playing, setPlaying] = useState(false)
  const [busy, setBusy] = useState(''), [note, setNote] = useState(''), [own, setOwn] = useState(null), [rights, setRights] = useState(false), [job, setJob] = useState(null), [done, setDone] = useState(null), [ready, setReady] = useState(false), [past, setPast] = useState([]), [played, setPlayed] = useState(false), [sure, setSure] = useState(false), [writing, setWriting] = useState(false), [more, setMore] = useState(false), [est, setEst] = useState(0)
  const box = useRef(null), movie = useRef(null), R = useRef({}), ac = useRef(null), src = useRef(null), drag = useRef(null), strip = useRef(null), reel = useRef(null), capt = useRef(null), wrap = useRef(null), confirmOpen = useRef(null), [voices, setVoices] = useState(() => new Map()), [rec, setRec] = useState(null), [spot, setSpot] = useState(null), [grid, setGrid] = useState(false), [film, setFilm] = useState(() => !easy), [kept, setKept] = useState(''), [blind, setBlind] = useState(false), [tapping, setTapping] = useState(false), [warming, setWarming] = useState(false), [showDays, setShowDays] = useState(false)
  const [cover, setCover] = useState(() => ls('tk-owner') === '1' ? 1e6 : FREE), [hd, setHd] = useState(true), [size, setSize] = useState(0), [email, setEmail] = useState(''), [wait, setWait] = useState(false)

  const change = (f, keep = true) => setP(o => { const n = typeof f === 'function' ? f(o) : { ...o, ...f }; if (keep) setPast(h => [...h.slice(-40), o]); return n })
  const undo = () => setPast(h => { if (!h.length) return h; setP(h[h.length - 1]); return h.slice(0, -1) })
  const slides = useMemo(() => p.slides.map(s => ({ ...s, p: photos.get(s.pid), voice: voices.get(s.voice), vid: s.voice })).filter(s => s.kind === 'text' || s.p), [p.slides, photos, voices])
  const vocal = VOCALS.find(v => v.id === p.song), [vocs, setVocs] = useState(() => new Map()), tune = p.song === 'own' ? own : vocal ? vocs.get(p.song) : null, songFrom = p.song === 'own' ? p.songStart || 0 : 0
  const beats = useMemo(() => tune?.found && p.onBeat !== false ? beatsFor(tune.found, songFrom, tune.buf.duration, slides.reduce((a, s) => a + (s.len || 5 * (s.hold || 1)), 40)) : null, [tune, songFrom, p.onBeat, slides])
  const tl = useMemo(() => buildTimeline({ slides, design: p.design, pace: p.pace, bpm: p.song === 'own' || vocal ? 0 : trackOf(p.song).bpm, opening: p.opening, ending: p.ending, title: p.title, mix: p.mix, beats }), [slides, beats, p.mix, p.design, p.pace, p.song, p.opening, p.ending, Boolean(p.title)])
  // the words of the song, for the visitor's own song: who pasted them, when each line is sung, and how they look
  const lyr = p.lyrics || null, read = useMemo(() => readLines(lyr?.text), [lyr?.text]), sing = lyr?.show === false || !tune || vocal ? null : read.lines.length ? read.lines : null
  const lyrTimes = useMemo(() => sing ? (vocal ? vocal.times : lyr.times?.length === sing.length ? lyr.times : read.times || guess(sing, tune.buf.duration, tune.found?.list)) : null, [sing, lyr?.times, read, tune, vocal])
  const onSong = useMemo(() => sing ? { ...template(p.style ? mixById(p.style).words : 'ball'), ...lyr?.look, plan: plan(sing, lyrTimes, tune.buf.duration, vocal ? 0 : lyr?.shift || 0), from: songFrom, dur: tune.buf.duration } : null, [sing, lyrTimes, lyr?.look, lyr?.shift, tune, songFrom, p.style])
  const words2 = (d, keep = true) => change(o => ({ ...o, lyrics: { ...o.lyrics, ...d } }), keep), look2 = d => words2({ look: { ...template('ball'), ...lyr?.look, ...d } })
  const n = slides.filter(s => s.p).length, cur = typeof sel === 'number' ? slides[Math.min(sel, slides.length - 1)] : null, fits = TIERS.filter(x => n <= x[0]), tier = fits.find(x => x[0] === size) || fits[0] || TIERS[2], paid = n <= cover, bought = cover > FREE, [clean, setClean] = useState(false), unlocked = paid && (!clean || bought)
  Object.assign(R.current, { t, tl, playing, job, slot: sel })

  // first visit: sample photos, so the movie plays before anything is uploaded; later visits: the saved movie
  useEffect(() => { let off = false; (async () => {
    const [saved, list] = [await store.loadProject(), await store.allPhotos()]
    if (saved?.slides?.length && list?.length) { const m = new Map(); for (const x of list) { const q = await revive(x).catch(() => null); if (q) m.set(x.id, q) } if (off) return; setPhotos(m); setP({ ...fresh(), ...saved }); setDemo(false); if (easy) setTab('watch'); setNote('הסרט האחרון שלכם כאן.'); setReady(true)
      const vs = new Map(); for (const x of saved.slides) if (x.voice) try { const b = await store.loadVoice(x.voice); if (b) { const buf = await decodeSong(b); vs.set(x.voice, { buf, dur: buf.duration }) } } catch { /* without it */ } if (off) return; if (vs.size) setVoices(vs)
      const kept = await store.loadSongs(), back = []; if (kept?.list?.length) { setBusy('פותחים את המוזיקה…'); for (const x of kept.list) try { back.push({ ...x, buf: await decodeSong(x.blob) }) } catch { /* reported below */ } }
      if (off) return; if (back.length) { setRights(Boolean(kept.rights)); setOwn({ name: back.length > 1 ? `${back.length} שירים` : back[0].name, list: back, ...await joined(back) }) } else if (saved.song === 'own') { setP(o => ({ ...o, song: 'love' })); setNote('הסרט האחרון שלכם כאן. הוסיפו שוב את השיר שלכם.') }
      setBusy(''); return }
    const m = new Map(), s = []; await Promise.all(DEMO.map(async (u, i) => { const b = await fetch(`/tools/movie/demo/${u}.webp`).then(r => r.blob()), q = await readPhoto(b); m.set(q.id, q); s[i] = { id: uid(), kind: 'photo', pid: q.id, text: DEMO_WORDS[i], layout: 'auto', hold: 1 } }))
    if (off) return; s.splice(5, 0, { id: uid(), kind: 'text', text: 'ואז הבית\nהתמלא רעש', font: '', hold: 1 }); setPhotos(m); setP(o => ({ ...o, slides: s })); setReady(true)
  })().catch(() => { setReady(true); setNote('מוסיפים תמונות כדי להתחיל.') }); return () => { off = true } }, [])

  // the engine
  const [wPx, hPx] = p.format === 'tall' ? [9, 16] : p.format === 'square' ? [1, 1] : [16, 9]
  const dims = full => { const k = full ? 1080 : 720; return p.format === 'tall' ? [k, k * 16 / 9] : p.format === 'square' ? [k, k] : [k * 16 / 9, k] }
  const still = x => { reel.current ||= new Reel(() => { if (!R.current.playing && !R.current.job) movie.current?.draw(R.current.t) }); reel.current.sync(x, false) }
  const look = m => { const i = R.current.slot; setSpot(typeof i === 'number' ? m.spot(i, R.current.t) : null) }
  const paint = () => { const m = movie.current; if (!m || R.current.job) return; still(R.current.t); m.draw(R.current.t); look(m); m.ready(R.current.t).then(() => { if (!R.current.playing && !R.current.job && movie.current === m) { m.draw(R.current.t); look(m) } }) }
  useEffect(() => { let off = false, m; (async () => {
    try { const { Movie } = await import('./engine.js'); if (off) return; const c = document.createElement('canvas'), small = innerWidth < 760 ? 0.55 : 0.8, [w, h] = dims(false); m = new Movie(c, { width: Math.round(w * small), height: Math.round(h * small) }); m.watermark = !bought; m.soft = true; m.view = [Math.round(w * small), Math.round(h * small)]; box.current.replaceChildren(c); movie.current = m; setBusy('') ; R.current.sync?.() } catch { setBlind(true) }
  })(); return () => { off = true; m?.dispose(); movie.current = null } }, [p.format])
  const sync = async () => { const m = movie.current; if (!m || R.current.job || !slides.some(s => s.p)) return; await Promise.all([p.font, 'Frank Ruhl Libre', 'Rubik', 'Fredoka Variable', 'Secular One', ...slides.map(s => s.font), onSong?.font].filter((x, i, a) => x && a.indexOf(x) === i).map(f => document.fonts.load(`700 40px "${f}"`, 'אבג ABC 1').catch(() => null))); if (movie.current !== m || R.current.job) return; m.setLyrics(onSong); m.set(slides, tl, { title: p.title, subtitle: p.subtitle, end: p.end, endSub: p.endSub, font: p.font, bw: p.bw }); reel.current ||= new Reel(() => { if (!R.current.playing && !R.current.job) movie.current?.draw(R.current.t) }); reel.current.set(slides, tl); m.frameOf = i => reel.current.frameOf(i); if (R.current.t > tl.end) { R.current.t = 0; setT(0) } paint() }
  R.current.sync = sync
  useEffect(() => { const x = setTimeout(sync, 160); return () => clearTimeout(x) }, [slides, tl, p.title, p.subtitle, p.end, p.endSub, p.font, p.bw, ready, onSong])
  useEffect(() => { if (demo || !ready) return; const x = setTimeout(() => store.saveProject(p), 600); return () => clearTimeout(x) }, [p, demo, ready])
  useEffect(() => { if (!demo && ready && own) store.saveSongs(own.list.map(x => ({ name: x.name, blob: x.blob })), rights) }, [own, rights, demo, ready])

  // play
  const sungBy = async id => { if (vocs.has(id)) return vocs.get(id); const w = R.current.vocs ||= new Map(); if (!w.has(id)) w.set(id, (async () => { const r = await fetch(`/tools/movie/songs/${id}.mp3`); if (!r.ok) throw new Error('song'); return joined([{ buf: await decodeSong(await r.blob()) }]) })().catch(e => { w.delete(id); throw e })); const x = await w.get(id); setVocs(m => m.has(id) ? m : new Map(m).set(id, x)); return x }
  useEffect(() => { if (vocal && !vocs.has(p.song)) sungBy(p.song).catch(() => { setNote('השיר לא נטען. מתנגן שיר אחר.'); change({ song: 'love' }, false) }) }, [p.song])
  const buffer = () => p.song === 'own' && own ? Promise.resolve(own.buf) : vocal ? sungBy(p.song).then(x => x.buf) : loopOf(p.song === 'own' ? 'love' : p.song)
  const heard = async () => (await Promise.all(slides.map(async (s, i) => { if (!s.p?.clip || s.mute) return null; const buf = await clipSound(s.p, s.from || 0, s.len); return buf && { buf, at: tl.times[i], len: s.len, vol: 1 } }))).filter(Boolean).concat(slides.map((s, i) => s.voice && { buf: s.voice.buf, at: tl.times[i] + 0.45, len: s.voice.dur, vol: 1 }).filter(Boolean))
  const stop = () => { R.current.run = (R.current.run || 0) + 1; src.current?.stop(); reel.current?.pause(); src.current = null; setPlaying(false); setWarming(false); R.current.playing = false }
  // One movie at a time: a second tap, or a change while the song is still loading, takes the place of the first one (run).
  // silent: moves without sound, for the sample and for trying looks. Pictures and song are ready before the first frame moves.
  const wake = () => { try { ac.current ||= new AudioContext(); ac.current.resume() } catch { /* silent then */ } }
  const start = async (from = R.current.t, { silent = false, until = 0 } = {}) => {
    stop(); const run = R.current.run, here = () => run === R.current.run && movie.current; setPlayed(true); setDone(null); R.current.quiet = silent; setQuiet(silent); if (from >= tl.end - 0.1) from = 0; let C = null
    if (!silent) { ac.current ||= new AudioContext(); C = ac.current; C.resume() }
    setWarming(true); const m0 = movie.current; let buf = null, clips = []
    try { [buf, clips] = await Promise.all([silent ? null : buffer(), silent ? [] : heard(), m0?.ready(from).then(() => m0.ready(Math.min(from + 4, R.current.tl.end)))]) } catch { if (here()) { stop(); setNote('אי אפשר לנגן את השיר. בחרו שיר אחר.') } return }
    if (!here()) return; const TL = R.current.tl; if (C && C.state !== 'running') await Promise.race([C.resume(), new Promise(r => setTimeout(r, 400))]); if (!here()) return
    movie.current.draw(from); R.current.t = from; if (C) src.current = play(C, C.destination, buf, songFrom, from, TL.end, clips)
    const clockNow = () => C ? C.currentTime - (C.outputLatency || 0) : performance.now() / 1000, t0 = C ? C.currentTime : performance.now() / 1000; R.current.playing = true; setWarming(false); setPlaying(true); let last = 0, prev = 0, slow = 0
    const tick = now => {
      if (run !== R.current.run || !R.current.playing) return; const x = Math.max(from, from + clockNow() - t0); if (x >= (until || TL.end)) { stop(); R.current.t = until ? from : 0; setT(R.current.t); if (R.current.loop) R.current.loop(); else paint(); return }
      const m = movie.current; if (!m) return; R.current.t = x; reel.current?.sync(x, true); m.draw(x)
      // a device that cannot keep up gets a smaller preview, so the movie stays smooth; the finished file is always full size
      if (prev && now - prev > 48) slow++; else slow = Math.max(0, slow - 0.34); prev = now; if (slow > 14 && m.view[0] > 700) { slow = 0; m.view = m.view.map(v => Math.round(v * 0.75 / 2) * 2); m.size(...m.view); m.post.light = true; m.post.w = 0 }
      if (now - last > 200) { last = now; setT(x) } requestAnimationFrame(tick)
    }; requestAnimationFrame(tick)
  }
  useEffect(() => { if (R.current.playing && !R.current.quiet) start(R.current.t) }, [p.song, own]) // a new song is heard at once
  useEffect(() => { if (!playing && movie.current && !job) paint() }, [playing, sel])
  useEffect(() => () => { stop(); reel.current?.dispose() }, [])
  R.current.play = x => start(x)
  const seek = x => { const was = R.current.playing, mute = R.current.quiet; if (was) stop(); setDone(null); R.current.t = x; setT(x); paint(); if (was) start(x, { silent: mute }) }
  const go = i => {
    if (i === 'start' || i === 'end') { setSel(i); if (R.current.playing) stop(); seek(i === 'start' ? tl.start * 0.66 : tl.body + (tl.end - tl.body) * 0.66); return }
    i = Math.max(0, Math.min(slides.length - 1, i)); setSel(i); if (tl.times[i] != null) { if (R.current.playing) stop(); seek(tl.times[i] + Math.min(1.9, (tl.times[i + 1] - tl.times[i]) * 0.72)) } strip.current?.children[i]?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }) }
  const active = playing ? (() => { const s = at(tl, t); return s.part === 'scene' ? s.i : s.part === 'intro' ? 'start' : 'end' })() : sel

  // photos
  const add = async files => {
    const all = [...files], music = all.filter(isAudio); if (music.length) await songs(music); const list = all.filter(f => !isAudio(f) && (isVideo(f) || f.type.startsWith('image/') || /\.(jpe?g|png|webp|heic|heif|avif|gif|bmp)$/i.test(f.name))); if (!list.length) { if (!music.length) setNote('הקובץ הזה לא מתאים לסרט. תמונות, סרטונים ושירים כן.'); return }
    stop(); setDone(null); const m = demo ? new Map() : new Map(photos), s = demo ? [] : [...p.slides]; let bad = 0; if (demo) await store.clearAll()
    for (let i = 0; i < list.length && s.length < MAX_SLIDES; i++) { const f = list[i]; setBusy(`מוסיפים ${i + 1} מתוך ${list.length}…`); try { let q, more = {}; if (isVideo(f)) { const c = await readClip(f); q = await readPhoto(c.blob); q.name = f.name; q.clip = f; q.dur = c.dur; more = { from: 0, len: Math.min(c.dur, 20) } } else q = await readPhoto(f).catch(async e => { if (!/\.hei[cf]$/i.test(f.name) && !/hei[cf]/.test(f.type)) throw e; const { heicTo } = await import('heic-to'); return readPhoto(new File([await heicTo({ blob: f, type: 'image/jpeg', quality: 0.92 })], f.name)) }); q.taken = await takenAt(list[i]); q.camera = list[i].camera; m.set(q.id, q); store.putPhoto(q); s.push({ id: uid(), kind: 'photo', pid: q.id, text: '', layout: 'auto', hold: 1, ...more }) } catch { bad++ } await new Promise(r => setTimeout(r)) }
    setBusy(''); setPlayed(true); if (!s.length) { setNote('לא הצלחנו לפתוח את הקבצים. נסו תמונות JPG וסרטוני MP4.'); return }
    const first = demo ? 0 : p.slides.length; setPhotos(m); change(o => ({ ...o, slides: s, ...(demo ? easy ? firstWords(o) : first4(o.day) : {}) })); setDemo(false); setSel(first); if (easy) { if (tab === 'photos') R.current.preview = true } else { R.current.goto = first; setTab('story') } track('movie-photos', { n: list.length })
    setNote(bad ? `${bad === 1 ? 'קובץ אחד לא נפתח' : `${bad} קבצים לא נפתחו`}. הכי טוב: תמונות JPG, PNG ו־HEIC וסרטוני MP4 או MOV.` : s.length >= MAX_SLIDES ? `בסרט יש מקום לעד ${MAX_SLIDES} תמונות.` : easy ? '' : 'Everything is in. Write a few words where you like, or just press play.')
  }
  const edit = (d, keep = true) => cur && change(o => ({ ...o, slides: o.slides.map(s => s.id === cur.id ? { ...s, ...d } : s) }), keep)
  const move = (from, to) => { if (to < 0 || to >= slides.length || from === to) return; change(o => { const a = [...o.slides], [x] = a.splice(from, 1); a.splice(to, 0, x); return { ...o, slides: a } }); setSel(to); R.current.goto = to }
  const remove = () => { if (slides.length < 2) return; change(o => ({ ...o, slides: o.slides.filter(s => s.id !== cur.id) })); setSel(Math.max(0, sel - 1)); R.current.goto = Math.max(0, sel - 1) }
  const addText = () => { const at0 = sel === 'start' ? -1 : typeof sel === 'number' ? sel : slides.length - 1; if (slides.length >= MAX_SLIDES) return; change(o => { const a = [...o.slides]; a.splice(at0 + 1, 0, { id: uid(), kind: 'text', text: 'Your words here', hold: 1, bg: '' }); return { ...o, slides: a } }); setSel(at0 + 1); R.current.goto = at0 + 1; setTab('story') }
  const turn = async () => { const q = await readPhoto(cur.p.blob, 1); q.taken = cur.p.taken; q.name = cur.p.name; setPhotos(m => new Map(m).set(q.id, q)); store.putPhoto(q); edit({ pid: q.id }) }
  const sort = how => { change(o => ({ ...o, slides: [...o.slides].sort((a, b) => { const x = photos.get(a.pid), y = photos.get(b.pid); if (!x || !y) return 0; return how === 'date' ? x.taken - y.taken : x.name.localeCompare(y.name, undefined, { numeric: true }) }) })); setSel(0) }
  // "Surprise me": another good-looking movie from the same photos on every press. Undo brings the last one back.
  const shake = () => { const quiet = Boolean(designById(p.design).quiet), r = surprise({ quiet, last: p.mix ? `${p.mix[0]}${p.opening}` : '' }), { song, ...x } = r; change({ design: quiet ? 'memory' : 'gala', ...x, ...(p.song === 'own' ? {} : { song }) }); setTab('look'); setDone(null); track('movie-design', { c: 'surprise' }); R.current.jump = true }
  const design = d => { change({ design: d.id, mix: null, font: d.font, pace: d.pace, opening: d.opening, ending: d.ending, ...(demo ? d.quiet ? { title: 'לזכר סבתא רחל', subtitle: '1938 – 2026', end: 'Forever in our hearts', endSub: 'כל המשפחה' } : p.title === 'לזכר סבתא רחל' ? { title: 'אבא בן 70', subtitle: 'חיים שלמים בתמונות', end: 'אוהבים אותך', endSub: 'כל המשפחה' } : {} : {}), ...(p.song === 'own' ? {} : { song: d.song }) }); track('movie-design', { c: d.id }); R.current.jump = true }
  useEffect(() => { if (R.current.goto != null && slides.length) { const i = R.current.goto; R.current.goto = null; const x = setTimeout(() => go(i), 220); return () => clearTimeout(x) } }, [tl])
  useEffect(() => { if (R.current.words && onSong) { R.current.words = false; if (R.current.playing) return; const x = setTimeout(() => start(Math.max(0, Math.min(tl.end - 3, onSong.plan[0].t0 - onSong.from - 1.2))), 300); return () => clearTimeout(x) } }, [onSong])
  useEffect(() => { if (R.current.jump) { R.current.jump = false; const go2 = setTimeout(() => start(0), 260); return () => clearTimeout(go2) } }, [tl])
  const setSongs = async list => { if (!list.length) { setOwn(null); store.saveSongs([], false); change({ song: designById(p.design).song }); return } setOwn({ name: list.length > 1 ? `${list.length} שירים` : list[0].name, list, ...await joined(list) }); change({ song: 'own', songStart: 0 }) }
  const songs = async files => { setBusy('פותחים את המוזיקה…'); const list = [...(own?.list || [])]; let bad = 0; for (const f of files) try { list.push({ name: f.name.replace(/\.[^.]+$/, ''), blob: f, buf: await decodeSong(f) }) } catch { bad++ } if (list.length) await setSongs(list); setBusy(''); setTab('music'); setNote(bad ? 'אחד השירים לא נפתח. קבצי MP3, M4A ו־WAV עובדים.' : 'המוזיקה שלכם בפנים, והסרט הולך לפי הקצב שלה.') }

  // the whole movie in one file: words, photos, clips and songs
  const saveFile = async () => { try { const f = await store.pack(p, own ? own.list.map(x => ({ name: x.name, blob: x.blob })) : [], rights), a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = `${(p.title || 'my-movie').replace(/[^\p{L}\p{N}]+/gu, '-').toLowerCase()}.tkmovie`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000) } catch { setNote('לא הצלחנו לשמור את קובץ הפרויקט.') } }
  const openFile = async f => { if (!demo && !confirmOpen.current) { confirmOpen.current = f; setNote('פתיחת קובץ פרויקט מחליפה את הסרט שיש כאן. בחרו את הקובץ שוב כדי להמשיך.'); return } setBusy('פותחים את הפרויקט…'); try { await store.unpack(f); location.reload() } catch { setBusy(''); setNote('הקובץ הזה אינו פרויקט של סרט מהעמוד הזה.') } }
  const day = d => { const x = designById(d[2]); stop(); setDone(null); change(o => { const old = DAYS.find(y => y[0] === o.day), mine = (k, i) => o[k] && o[k] !== (old || DAYS[8])[i] && o[k] !== fresh()[k]; return { ...o, day: d[0], design: x.id, mix: null, opening: x.opening, ending: x.ending, font: x.font, pace: x.pace, ...(o.song === 'own' ? {} : { song: x.song }), title: mine('title', 3) ? o.title : d[3], end: mine('end', 5) ? o.end : d[5], ...(demo ? { subtitle: d[4], endSub: d[6] } : {}) } }); R.current.jump = true }

  // a greeting recorded on this photo
  const record = async () => {
    if (rec) { rec.stop(); return }
    try {
      stop(); const id = cur.id, st = await navigator.mediaDevices.getUserMedia({ audio: true }), m = new MediaRecorder(st), parts = [], t0 = Date.now(); m.ondataavailable = e => parts.push(e.data)
      const tick = setInterval(() => { const x = Math.round((Date.now() - t0) / 1000); setRec(o => o && { ...o, s: x }); if (x >= 60 && m.state === 'recording') m.stop() }, 250)
      m.onstop = async () => { clearInterval(tick); st.getTracks().forEach(x => x.stop()); setRec(null); try { const blob = new Blob(parts, { type: m.mimeType }), buf = await decodeSong(blob), v = uid(); if (buf.duration < 0.4) return; await store.saveVoice(v, blob); setVoices(o => new Map(o).set(v, { buf, dur: buf.duration })); change(o => ({ ...o, slides: o.slides.map(s => s.id === id ? { ...s, voice: v } : s) })); setNote('Your voice is on this photo. Press play to hear it.') } catch { setNote('The recording did not work. Please try again.') } }
      m.start(); setRec({ s: 0, stop: () => m.state === 'recording' && m.stop() })
    } catch { setNote('To record, please allow the microphone for this page.') }
  }
  // the names of the files as words: one photo per child, and the class is ready
  const nameOf = q => { const x = (q?.name || '').replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').replace(/^\d+[ .)]*/, '').trim(); return x && /\p{L}{2}/u.test(x) && !/^(img|dsc|dscn|pxl|photo|image|screenshot|whatsapp|received|fb|mvimg)\b/i.test(x) && !/\d{5}/.test(x) ? x.slice(0, 60) : '' }
  const named = slides.filter(x => !x.text && nameOf(x.p)).length, names = () => change(o => ({ ...o, slides: o.slides.map(x => { const y = !x.text && nameOf(photos.get(x.pid)); return y ? { ...x, text: y } : x }) }))
  // send a file with the phone's own share window
  const canSend = done && (() => { try { return navigator.canShare?.({ files: [new File([done.blob.slice(0, 10)], done.name, { type: done.blob.type })] }) } catch { return false } })()
  const send = async () => { try { track('movie-send', {}); await navigator.share({ files: [new File([done.blob], done.name, { type: done.blob.type })], title: p.title, text: bought && !done.tease ? '' : 'נוצר בחינם במחולל הסרטים של עוגה בוגה: https://ugabuga.co.il/movie' }) } catch { /* closed */ } }
  // render on the spot
  // The buyer pays in a new tab, so the photos stay here; this page opens by itself when the order is paid.
  const checkPaid = async () => { let c = 0; for (const o of orders()) { const j = await fetch('/api/pay?o=' + o).then(r => r.json()).catch(() => null), x = j?.ok && j.status === 'paid' && j.ts > Date.now() / 1000 - 31 * 86400 && TIERS.find(y => y[2] === j.pack); if (x) { c = Math.max(c, x[0]); R.current.order ||= o } } if (c) setCover(v => Math.max(v, c)); return c }
  // The link in the email: ?o=order. The order is remembered here, and on another computer the project comes back too.
  useEffect(() => { const o = new URLSearchParams(location.search).get('paid') || ''; if (/^[a-f0-9]{24}$/.test(o)) { try { localStorage.setItem('ug-movie-orders', [o, ...orders().filter(x => x !== o)].slice(0, 6).join()) } catch { /* private mode */ } history.replaceState(null, '', location.pathname) } checkPaid() }, [])
  useEffect(() => { if (!wait || unlocked) return; const x = setInterval(checkPaid, 4000); return () => clearInterval(x) }, [wait, unlocked])
  useEffect(() => { const m = movie.current; if (m && !R.current.job && m.watermark === bought) { m.watermark = !bought; m.draw?.(R.current.t) } }, [bought, ready])
  useEffect(() => { if (wait && unlocked) { setWait(false); setDone(null); setNote('שולם, תודה! עכשיו לוחצים על "סיום הסרט".') } }, [wait, unlocked])
  const pay = async e => {
    e.preventDefault(); const w = window.open('about:blank', '_blank'); setNote('פותחים את דף התשלום המאובטח…')
    try {
      const j = await fetch('/api/pay', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ vid: payVisitor(), pack: tier[2], meta: '' }) }).then(r => r.json()); if (!j.ok || !j.url) throw new Error(j.error)
      try { localStorage.setItem('ug-movie-orders', [j.order, ...orders()].slice(0, 6).join()) } catch { /* private mode */ } track('pack-' + tier[2], {}); setWait(true); setNote('')
      if (w) w.location.href = j.url; else { await store.saveProject(p); location.href = j.url }
    } catch (x) { w?.close(); setNote('לא הצלחנו לפתוח את דף התשלום. נסו שוב בעוד רגע.') }
  }
  const render = async (full, tease) => {
    if (p.song === 'own' && !rights && !tease) { setTab('music'); setNote('אשרו שמותר לכם להשתמש בשיר הזה.'); return }
    const began = performance.now(); stop(); setDone(null); setTab('finish'); const ctl = new AbortController(), m = movie.current; await R.current.bench; setJob({ p: 0, left: 0, stop: () => ctl.abort() }); R.current.job = true; track('movie-render', { c: tease ? 'tease' : !paid ? 'marked' : full ? 'full' : 'free' })
    try {
      const { renderMovie } = await import('./render.js'), { outro, withOutro, OUTRO } = await import('./outro.js'), ad = tease || !bought, heavy = !paid && !tease, [width, height] = tease ? dims(false).map(x => x * 0.667) : dims(full && !heavy), end = tease ? Math.min(tl.end, 30) : tl.end, audio = await mix(await buffer(), songFrom, end, (await heard()).filter(x => x.at < end))
      const W = Math.round(width / 2) * 2, H = Math.round(height / 2) * 2, last = ad ? { ...await outro(W, H), len: OUTRO } : null; m.watermark = ad; m.heavy = heavy; m.soft = false; m.shutter = film && full && !tease && !m.post.light ? 7 : 0; const out = await renderMovie(m, tl, ad ? withOutro(audio) : audio, { last, width: W, height: H, signal: ctl.signal, reel: reel.current, end, onProgress: (x, left) => setJob(j => j && { ...j, p: x, left }) })
      const phone = /Mobi|Android/i.test(navigator.userAgent) ? 'phone' : 'computer'; track('movie-time', { c: `${phone}-${full ? 1080 : 720}`, n: Math.round((performance.now() - began) / 1000), x: Math.round(tl.end) }); setKept(''); setDone({ tease, blob: out.blob, ext: out.ext, url: URL.createObjectURL(out.blob), name: `${(p.title || 'my-movie').replace(/[^\p{L}\p{N}]+/gu, '-').toLowerCase()}.${out.ext}`, mb: (out.blob.size / 1e6).toFixed(0), full, marked: heavy }); setNote('')
    } catch (e) { if (e.message !== 'stopped') track('movie-fail', { c: e.message === 'no-encoder' ? 'no-encoder' : 'render', n }); setNote(e.message === 'stopped' ? 'עצרנו. שום דבר לא אבד.' : e.message === 'no-encoder' ? 'הדפדפן הזה לא יודע ליצור קובצי וידאו. פתחו את העמוד בכרום, אדג׳ או ספארי מעודכנים.' : 'לא הצלחנו לסיים את הסרט. סגרו כרטיסיות אחרות ונסו שוב. אם זה קורה פעמיים, כתבו לנו ונעזור.') }
    m.watermark = !bought; m.heavy = false; m.soft = true; m.shutter = 0; m.size(...m.view); R.current.job = false; setJob(null); sync()
  }

  // How far people get (counts only, no names or files): over the free size, saw the price, finished, failed.
  const seen = useRef(new Set()), once = (k, c) => { if (!seen.current.has(k)) { seen.current.add(k); track(k, { c, n }) } }
  useEffect(() => { if (demo) return; if (n > 10) once('movie-ten', 'big'); if (tab === 'finish' && !paid) once('movie-price', tier[2]) }, [n, tab, demo, paid])
  useEffect(() => { if (done && !done.tease) once('movie-done', done.marked ? 'marked' : n > FREE ? 'paid' : 'free') }, [done])
  // Every step people reach, for the owner's numbers (27.12.2026).
  useEffect(() => { track('movie-step', { c: 'enter' }) }, [])
  const was = useRef(tab); useEffect(() => { if (was.current === tab) return; was.current = tab; track('movie-step', { c: tab }) }, [tab])

  // Before the last step: how long will it take on this very device?
  useEffect(() => { if (tab !== 'finish' || job || done || !n) return; let off = false; const x = setTimeout(() => { R.current.bench = (async () => { const m = movie.current; if (!m || R.current.playing || R.current.job) return; R.current.job = true; try { const [w, h] = dims(hd); m.shutter = film && hd ? 7 : 0; const ms = await m.measure(w, h); m.shutter = 0; if (!off) setEst(Math.max(4, tl.end * 30 * (ms + 7) / 1000)) } catch { /* no estimate */ } R.current.job = false; if (!off) sync() })() }, 500); return () => { off = true; clearTimeout(x) } }, [tab, tl, Boolean(job), Boolean(done), p.format, film, hd])
  const dated = slides.filter(x => x.p?.camera && !x.text).length, words = slides.filter(x => x.text).length
  const dates = how => change(o => ({ ...o, slides: o.slides.map(x => { const q = photos.get(x.pid); return q?.camera && !x.text ? { ...x, text: new Date(q.taken).toLocaleDateString('en-US', how === 'year' ? { year: 'numeric' } : { month: 'long', year: 'numeric' }) } : x }) }))
  const drop = e => { e.preventDefault(); if (!job && e.dataTransfer.files?.length) add(e.dataTransfer.files) }
  // The whole editor on the whole screen. Phones that cannot hide the browser bars still get the full page.
  const root = useRef(null), [big, setBig] = useState(false)
  const grow = on => { setBig(on); if (on) root.current?.requestFullscreen?.({ navigationUI: 'hide' })?.catch(() => {}); else if (document.fullscreenElement) document.exitFullscreen?.()?.catch(() => {}) }
  useEffect(() => { let own = false; const f = () => { if (document.fullscreenElement === root.current) own = true; else if (own && !document.fullscreenElement) { own = false; setBig(false) } }; document.addEventListener('fullscreenchange', f); return () => document.removeEventListener('fullscreenchange', f) }, [])
  useEffect(() => { if (!big) return; const o = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden'; const k = e => { if (e.key === 'Escape' && !document.fullscreenElement && !document.querySelector('.mm-writer')) setBig(false) }; addEventListener('keydown', k); return () => { document.documentElement.style.overflow = o; removeEventListener('keydown', k) } }, [big])
  const field = (k, label, ph) => <label className="mm-f"><span>{label}</span><input value={p[k]} maxLength={60} placeholder={ph} onChange={e => change({ [k]: e.target.value }, false)} /></label>
  const fontPick = (value, set, all) => <select value={value || ''} onChange={e => set(e.target.value)} aria-label="Font" style={{ fontFamily: `"${value || p.font}"` }}>{all && <option value="">Same as the movie</option>}{FONTS.map(f => <option key={f} value={f} style={{ fontFamily: f }}>{f.replace(' Variable', '')}</option>)}</select>
  const file = <input type="file" accept="image/*,video/*,audio/*,.heic,.heif,.mov,.mkv" multiple onChange={e => { add(e.target.files); e.target.value = '' }} />
  const open = k => { setTab(k); if (k === 'story' && slides.length) go(typeof sel === 'number' ? sel : 0) }
  const i = STEPS.findIndex(x => x[0] === tab)

  // ---- the easy maker: a few whole choices in place of many small ones ----
  const flat = o => o.slides.map(s => s.kind === 'text' ? s : { ...s, layout: 'auto' }), keepSong = o => o.song === 'own' || o.picked
  const pickMix = m => { wake(); R.current.preview = true; if (m.id === p.style) start(Math.max(0, tl.start - 0.6)); change(o => ({ ...o, ...styled(m), myStyle: true, slides: flat(o), ...(keepSong(o) ? { song: o.song } : {}), ...(o.myOpening ? { opening: o.opening } : {}) })); track('movie-design', { c: 'mix-' + m.id }) }
  const myMix = k => { wake(); R.current.preview = true; change(o => { const a = o.style === 'mine' ? [...(o.mix || [])] : [], b = a.includes(k) ? a.filter(x => x !== k) : [...a, k].slice(0, MOST); return { ...o, style: 'mine', design: 'gala', mix: b.length ? b : [k], slides: flat(o) } }) }
  const occasion = o => { wake(); const m = mixById(o[2]), known = v => !v || v === 'אבא בן 70' || v === 'לזכר סבתא רחל' || OCCASIONS.some(q => q[3] === v || q[4] === v) || /^(חיים שלמים בתמונות|1938 – 2026|כל המשפחה)$/.test(v); R.current.preview = true; change(q => ({ ...q, ...(q.myStyle || q.style === 'mine' ? {} : styled(m)), ...(q.myOpening ? { opening: q.opening } : {}), slides: flat(q), day: o[0], song: keepSong(q) ? q.song : o[5] || m.song, title: known(q.title) ? o[3] : q.title, end: known(q.end) ? o[4] : q.end, ...(known(q.subtitle) ? { subtitle: '' } : {}), ...(known(q.endSub) ? { endSub: '' } : {}) })) }
  const pickOpening = k => { wake(); stop(); if (k !== p.opening) { R.current.preview = true; R.current.preview2 = 'open' } else start(0, { until: tl.start ? tl.start + 3.2 : 0 }); change({ opening: k, myOpening: true }); track('movie-design', { c: 'open-' + k }) }
  const pickSong = id => { setRights(r => r); if (id === p.song) { start(playing ? t : Math.max(0, tl.start - 0.4)); return } R.current.hear = true; stop(); change({ song: id, picked: true }) }
  const swap = async f => { try { setBusy('פותחים…'); let q, more = { from: undefined, len: undefined, mute: undefined }; if (isVideo(f)) { const c = await readClip(f); q = await readPhoto(c.blob); q.clip = f; q.dur = c.dur; more = { from: 0, len: Math.min(c.dur, 20) } } else q = await readPhoto(f).catch(async e => { if (!/\.hei[cf]$/i.test(f.name) && !/hei[cf]/.test(f.type)) throw e; const { heicTo } = await import('heic-to'); return readPhoto(new File([await heicTo({ blob: f, type: 'image/jpeg', quality: 0.92 })], f.name)) }); q.name = f.name; q.taken = await takenAt(f); setPhotos(m => new Map(m).set(q.id, q)); store.putPhoto(q); edit({ pid: q.id, ...more }) } catch { setNote('הקובץ לא נפתח. הכי טוב תמונות JPG, PNG ו־HEIC.') } setBusy('') }
  // after a new style: a silent look at it with the visitor's own photos; after a new song: with sound; at the last step: from the start
  useEffect(() => { if (!easy || !ready || !slides.length) return; const x = setTimeout(async () => { if (R.current.job) return; if (R.current.preview) { R.current.preview = false; await R.current.sync?.(); const w = R.current.preview2; R.current.preview2 = 0; const S = R.current.tl.start; start(w === 'open' ? 0 : Math.max(0, S - 0.6), { silent: !ac.current, until: w === 'open' && S ? S + 3.2 : 0 }) } }, 200); return () => clearTimeout(x) }, [tl])
  useEffect(() => { if (!easy || !R.current.hear) return; if (vocal && !vocs.has(p.song)) { setWarming(true); return } R.current.hear = false; const x = setTimeout(async () => { await R.current.sync?.(); start(Math.max(0, R.current.tl.start - 0.4)) }, 180); return () => clearTimeout(x) }, [p.song, tl, vocs])
  useEffect(() => { if (!easy || !ready || !demo || matchMedia('(prefers-reduced-motion: reduce)').matches) return; let k = 0; const x = setInterval(() => { if (movie.current?.pics.length) { clearInterval(x); if (!R.current.playing && !R.current.run2) { R.current.run2 = true; start(0, { silent: true }) } } else if (++k > 60) clearInterval(x) }, 250); return () => clearInterval(x) }, [ready, demo])
  // the song is made ready ahead of time, so play answers at once
  useEffect(() => { if (!easy || !ready || demo || p.song === 'own') return; const x = setTimeout(() => (vocal ? sungBy(p.song) : loopOf(p.song)).catch(() => {}), 500); return () => clearTimeout(x) }, [p.song, ready, demo])
  const openEasy = k => { if (k === tab) return; stop(); setTab(k); if (k === 'watch') setTimeout(() => R.current.play?.(0), 120) }

  const screen = <div className={'mm-screen f-' + p.format} ref={wrap} style={{ aspectRatio: `${wPx} / ${hPx}` }}>
          <div ref={box} className="mm-canvas" onClick={() => !job && (playing || warming ? stop() : start())} />
          {done && <video src={done.url} controls autoPlay playsInline />}
          {blind ? <div className="mm-wait blind"><p><b>הדפדפן הזה לא מציג תלת־ממד.</b><br />פתחו את העמוד בכרום, אדג׳ או ספארי, או הפעילו "האצת גרפיקה" בהגדרות הדפדפן.</p></div> : !ready && <p className="mm-wait">מכבים את האורות…</p>}
          {!easy && !playing && !job && !done && ready && !demo && spot && cur && <input className={'mm-onpic ' + spot.on} style={{ left: spot.x * 100 + '%', top: spot.y * 100 + '%', width: spot.w * 100 + '%', height: spot.h * 100 + '%', rotate: spot.r + 'deg', fontFamily: `"${cur.font || p.font}"` }} value={(cur.text || '').replace(/\n/g, ' ')} maxLength={cur.p ? 70 : 220} placeholder="Tap to write here" aria-label="Words on the picture" onChange={e => edit({ text: e.target.value }, false)} onKeyDown={e => { if (e.key === 'Enter') e.target.blur() }} />}
          {warming && !job && !done && <div className="mm-warm" role="status" aria-label="מתכוננים"><i className="ez-spin" /></div>}
          {!playing && !warming && !job && !done && ready && (!played || easy) && <button type="button" className="mm-big" aria-label="ניגון הסרט" onClick={() => start(easy && t < tl.end - 1 && played ? t : 0)}><Ico n="play" /></button>}
          {playing && quiet && !job && !done && <button type="button" className="mm-sound" onClick={() => start(R.current.t)}>🔊 ניגון עם מוזיקה</button>}
          {job && <div className="mm-job"><b>מכינים את הסרט</b><strong>{Math.round(job.p * 100)}%</strong><progress value={job.p} max="1" /><span>{job.left ? `נשארו בערך ${clock(job.left)}. השאירו את העמוד פתוח.` : 'מתחילים…'}</span><button type="button" onClick={job.stop}>עצירה</button></div>}
        </div>
  const finishPanel = <>
            <h3>{done ? 'הסרט שלכם מוכן' : 'מוכנים לבכורה?'}</h3>
            {!done && <dl className="mm-sum"><div><dt>תמונות וסרטונים</dt><dd>{n}</dd></div><div><dt>אורך</dt><dd>{clock(tl.end)}</dd></div><div><dt>עיצוב</dt><dd>{p.style && p.style !== 'mine' ? mixById(p.style).name : p.mix ? 'העיצוב שלי' : designById(p.design).name}</dd></div><div><dt>מוזיקה</dt><dd>{p.song === 'own' ? own?.name || 'השיר שלי' : vocal ? vocal.name : trackOf(p.song).name.replace(/^\p{Extended_Pictographic}\uFE0F?\s*/u, '')}</dd></div></dl>}
            {!easy && !done && !words && !demo && <p className="mm-small">No photo has words yet. That is fine, or <button type="button" className="mm-link in" onClick={() => setWriting(true)}>write a few</button>.</p>}
            {done ? <><a className="mm-go" href={done.url} download={done.name} onClick={() => track('movie-save', { c: done.tease ? 'tease' : done.marked ? 'marked' : 'full' })}>{done.tease ? 'שמירת הטעימה' : done.marked ? 'שמירה עם סימן המים' : 'שמירת הסרט'} <small>{done.mb} MB</small></a>{canSend && <button type="button" className="mm-wide" onClick={send}>שליחה למשפחה</button>}<p className="mm-small">{done.tease ? '30 השניות הראשונות, להראות למשפחה.' : done.marked ? 'זה כל הסרט שלכם, והוא מתנגן כאן עכשיו עם סימן מים על התמונה. אהבתם? תשלום אחד למטה מוריד את סימן המים, ב־Full HD.' : 'הוא מתנגן כאן עכשיו. שומרים אותו, ואז שולחים למשפחה או מקרינים בטלוויזיה.'}</p></>
              : !paid ? !job && !demo && n > 0 && <><button type="button" className="mm-go" disabled={!ready} onClick={() => render(false)}>להכין את כל הסרט בחינם, עם סימן מים</button><p className="mm-small">כל {n} התמונות, מהשנייה הראשונה ועד האחרונה, עם הכתובת של עוגה בוגה על התמונה. רואים את כולו, ואז מחליטים. תשלום אחד מוריד את סימן המים.</p></> : <><button type="button" className="mm-go" disabled={!!job || !n || !ready} onClick={() => render(hd)}>סיום הסרט</button><p className="mm-small">{!bought ? 'בחינם, בלי הרשמה. בסרט חינם יש שורה קטנה של עוגה בוגה למטה וסיום של 5 שניות.' : 'בלי השורה שלנו ובלי הסיום שלנו. אפשר לשנות ולשמור שוב במשך 30 יום.'} {est ? <b>זה ייקח בערך {est < 75 ? `${Math.ceil(est / 10) * 10} שניות` : `${Math.round(est / 60) || 1} דקות`} במכשיר הזה.</b> : 'הסרט נוצר במכשיר שלכם.'}{est > 480 && ' במחשב זה מהיר בהרבה: בשלב הצפייה, תחת "עוד", אפשר לשמור את הפרויקט ולפתוח אותו שם.'}</p></>}
            {paid && !done && <><details className="mm-more"><summary>איכות וזמן</summary><Seg label="איכות" list={[['film', 'הכי טוב: תנועה של סרט'], ['hd', 'Full HD'], ['quick', 'HD, הכי מהיר']]} value={hd ? film ? 'film' : 'hd' : 'quick'} set={v => { setEst(0); setHd(v !== 'quick'); setFilm(v === 'film') }} /><p className="mm-small">"תנועה של סרט" מוסיפה טשטוש עדין כמו במצלמה אמיתית. זה לוקח יותר זמן.</p></details></>}
            {!done && !job && !demo && n > 0 && <button type="button" className="mm-link" onClick={() => render(false, true)}>טעימה של 30 שניות להראות למשפחה (בחינם)</button>}
            {paid && !bought && !job && !demo && n > 0 && !clean && <button type="button" className="mm-link" onClick={() => { setClean(true); track('movie-clean', {}) }}>שמירה בלי השורה של עוגה בוגה ({TIERS[0][1]})</button>}
            {!unlocked && !job && (!done || clean || done.marked) && <form className="mm-hd" onSubmit={pay}>
              {paid ? <><b>הסרט שלכם בלי השורה והסיום של עוגה בוגה</b><span><b>תשלום אחד, בלי מנוי.</b> במשך 30 יום כל סרט שתשמרו כאן יהיה נקי.</span></> : <><b>בסרט שלכם {n} תמונות</b><span>להכין ולראות את הסרט זה בחינם, עם סימן מים. בלי סימן המים יש <b>תשלום אחד, בלי מנוי.</b></span></>}
              <div className="mm-tiers" role="group" aria-label="גודל הסרט">{fits.map(x => <button key={x[0]} type="button" className={x === tier ? 'on' : ''} aria-pressed={x === tier} onClick={() => setSize(x[0])}><strong>{x[1]}</strong>עד {x[0]}</button>)}</div>
              <button type="submit" className="mm-go">{wait ? 'פתיחת דף התשלום שוב' : `לסרט שלי ב־${tier[1]}`}</button>
              <small>{wait ? 'משלמים בכרטיסייה שנפתחה ומשאירים את העמוד הזה פתוח. הסרט ייפתח כאן כמה שניות אחרי התשלום.' : 'Full HD, בלי השורה והסיום שלנו. אפשר לשנות ולשמור שוב במשך 30 יום.'}</small>
            </form>}
            {!easy && done && <button type="button" className="mm-link" onClick={() => setDone(null)}>Keep editing</button>}
            {!easy && !demo && !job && <button type="button" className="mm-link" onClick={async () => { if (!sure) { setSure(true); return } stop(); await store.clearAll(); location.reload() }}>{sure ? 'Delete this movie and start again?' : 'Start a new movie'}</button>}
          </>
  const helpLine = <><p className="mm-help"><b>נתקעתם?</b> <a href="/contact" target="_blank">כתבו לנו</a>, ואדם אמיתי עונה.</p><Tell step={tab} /></>
  if (easy) return <><Easy x={{ p, slides, n, demo, tab, open: openEasy, Ico, FORMATS, clock, tl, t, playing, quiet, warming, job, done, busy, note, setNote, FREE, paid, tier, file, drop, own, rights, setRights, setSongs, onSong, TRACKS, screen, finish: finishPanel, helpLine, start, stop, seek, change, edit, move, remove, turn, swap, setSel, setDone, pickMix, myMix, pickOpening, occasion, pickSong, record, rec, canRecord: typeof MediaRecorder !== 'undefined', saveFile, openFile, byDate: () => sort('date'),
    songFile: <input type="file" multiple accept="audio/*,.mp3,.m4a,.wav" onChange={e => { const f = [...e.target.files]; e.target.value = ''; stop(); R.current.hear = true; songs(f) }} />, lyrics: d => words2(d), look: k => go(k), wide: () => (wrap.current?.requestFullscreen || wrap.current?.webkitRequestFullscreen)?.call(wrap.current), format: k => { stop(); setDone(null); change({ format: k }) },
    save: () => { stop(); setTab('finish'); if (paid && !(done && !done.tease)) render(hd) }, reset: async () => { stop(); await store.clearAll(); location.reload() } }} />
    {tapping && own && <Tapper lines={read.lines} buf={own.buf} from={p.songStart || 0} ctx={() => (ac.current ||= new AudioContext())} close={() => setTapping(false)} />}</>

  return null
}

// The song plays, and one tap at the start of every line says when it is sung.
function Tapper({ lines, buf, from, ctx, close }) {
  const [k, setK] = useState(-1), [now, setNow] = useState(0), S = useRef({ times: [], src: null, zero: 0 }), box = useRef(null), big = useRef(null)
  const halt = () => { try { S.current.src?.stop() } catch { /* already over */ } S.current.src = null }, clockOf = () => ctx().currentTime - S.current.zero
  const run = async at => { const c = ctx(); await c.resume(); halt(); const s = c.createBufferSource(); s.buffer = buf; s.connect(c.destination); s.start(0, Math.max(0, at)); S.current.src = s; S.current.zero = c.currentTime - Math.max(0, at) }
  const begin = () => { S.current.times = []; setK(0); run(from) }
  const finish = () => { const T = [...S.current.times]; halt(); if (!T.length) { close(); return } const step = T.length > 1 ? Math.min(8, (T[T.length - 1] - T[0]) / (T.length - 1)) : 4; while (T.length < lines.length) T.push(Math.min(buf.duration - 0.5, T[T.length - 1] + step)); close(T) }
  const tap = () => { if (k < 0) { begin(); return } if (k >= lines.length) { finish(); return } S.current.times[k] = Math.max(0, Math.round((clockOf() - 0.12) * 100) / 100); setK(k + 1) }
  const back = () => { if (k < 1) return; const j = k - 1; S.current.times.length = j; setK(j); run((S.current.times[j - 1] ?? from) - (j ? 0.6 : 0)) }
  const now2 = useRef({}); now2.current = { tap, back, close: () => { halt(); close() } }
  useEffect(() => { const f = e => { if (e.key === 'Escape') now2.current.close(); else if (e.key === 'Backspace' || e.key === 'ArrowLeft') { e.preventDefault(); now2.current.back() } else if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && !(e.target.closest?.('button') && e.target !== big.current)) { e.preventDefault(); now2.current.tap() } }; addEventListener('keydown', f); big.current?.focus(); const q = setInterval(() => S.current.src && setNow(clockOf()), 200); return () => { removeEventListener('keydown', f); clearInterval(q); halt() } }, [])
  return <div className="mm-writer mm-tapper" role="dialog" aria-modal="true" aria-label="Time the words" ref={box}>
    <header><b>Tap when each line starts</b><progress value={Math.max(0, k)} max={lines.length} /><span>{clock(now)}</span><button type="button" onClick={() => now2.current.close()}>Close</button></header>
    <div className="mm-tl"><p>{lines[k - 1] || ''}</p><p className="on">{k < 0 ? 'Turn the sound on and get ready.' : lines[k] || 'That was the last line. Well done!'}</p><p>{k < 0 ? lines[0] : lines[k + 1] || ''}</p></div>
    <footer><button type="button" onClick={back} disabled={k < 1}>One line back</button><button type="button" className="mm-tap" ref={big} onPointerDown={e => { e.preventDefault(); tap() }} onClick={e => { if (e.detail === 0) tap() }}>{k < 0 ? 'Play the song' : k >= lines.length ? 'Done' : 'Tap'}</button><button type="button" onClick={finish} disabled={k < 1}>Finish here</button></footer>
  </div>
}

// Words for many photos: one big photo, one big line, Enter for the next one.
function Writer({ slides, from, font, dated, dates, save, close }) {
  const list = slides.map((x, j) => [x, j]).filter(([x]) => x.p), [k, setK] = useState(Math.max(0, list.findIndex(([, j]) => j >= from))), box = useRef(null), [s, j] = list[Math.min(k, list.length - 1)], step = d => { if (k + d >= list.length) close(j); else setK(Math.max(0, k + d)) }, [url, setUrl] = useState('')
  useEffect(() => { const u = URL.createObjectURL(s.p.blob); setUrl(u); box.current?.focus({ preventScroll: true }); return () => URL.revokeObjectURL(u) }, [s.p.blob])
  useEffect(() => { const f = e => { if (e.key === 'Escape') close(j) }; addEventListener('keydown', f); const o = document.body.style.overflow; document.body.style.overflow = 'hidden'; return () => { removeEventListener('keydown', f); document.body.style.overflow = o } })
  return <div className="mm-writer" role="dialog" aria-modal="true" aria-label="Words on your photos">
    <header><b>Photo {k + 1} <small>of {list.length}</small></b><progress value={k + 1} max={list.length} />{dated > 0 && <button type="button" onClick={() => dates('month')}>Fill {dated} dates for me</button>}<button type="button" onClick={() => close(j)}>Done</button></header>
    <div className="mm-print"><img src={url || s.p.thumb} alt="" /><p style={{ fontFamily: `"${s.font || font}"` }}>{s.text || '\u00a0'}</p></div>
    <footer><button type="button" onClick={() => step(-1)} disabled={!k} aria-label="Previous photo"><Ico n="left" /></button><input ref={box} value={s.text || ''} maxLength={70} placeholder="Write a few words, or skip" aria-label="Words on this photo" onChange={e => save(s.id, e.target.value)} onKeyDown={e => { if (e.key === 'Enter') step(1) }} /><button type="button" className="go" onClick={() => step(1)}>{s.text ? 'Next' : 'Skip'} <Ico n="right" /></button></footer>
  </div>
}

// All the photos on one page: tap the ones you mean, then move or remove them together.
function Arrange({ slides, named, names, set, close }) {
  const [on, setOn] = useState([]), pick = id => setOn(o => o.includes(id) ? o.filter(x => x !== id) : [...o, id]), drag = useRef(null)
  const put = first => { const s = new Set(on); set(l => { const a = on.map(id => l.find(x => x.id === id)).filter(Boolean), b = l.filter(x => !s.has(x.id)); return first ? [...a, ...b] : [...b, ...a] }); setOn([]) }
  useEffect(() => { const f = e => { if (e.key === 'Escape') close() }; addEventListener('keydown', f); const o = document.body.style.overflow; document.body.style.overflow = 'hidden'; return () => { removeEventListener('keydown', f); document.body.style.overflow = o } })
  return <div className="mm-writer mm-all" role="dialog" aria-modal="true" aria-label="All photos">
    <header><b>{on.length ? `${on.length} chosen` : 'All photos'}</b><small>{on.length ? 'They keep the order in which you tapped them.' : 'Tap photos to choose them, or drag one to a new place.'}</small>{named > 1 && !on.length && <button type="button" onClick={names}>Write the {named} file names on the photos</button>}<button type="button" className="end" onClick={close}>Done</button></header>
    <ol>{slides.map((x, j) => <li key={x.id} draggable onDragStart={() => { drag.current = x.id }} onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); const id = drag.current; if (id && id !== x.id) set(l => { const a = [...l], i = a.findIndex(y => y.id === id), k = a.findIndex(y => y.id === x.id), [m] = a.splice(i, 1); a.splice(k, 0, m); return a }) }}><button type="button" className={on.includes(x.id) ? 'on' : ''} aria-pressed={on.includes(x.id)} onClick={() => pick(x.id)}>{x.p ? <img src={x.p.thumb} alt="" draggable="false" loading="lazy" /> : <i>{x.text}</i>}<em>{on.includes(x.id) ? '✓ ' + (on.indexOf(x.id) + 1) : j + 1}</em>{x.p && x.text && <u>{x.text}</u>}</button></li>)}</ol>
    <footer>{on.length > 0 && <><button type="button" onClick={() => put(true)}>Move to the start</button><button type="button" onClick={() => put(false)}>Move to the end</button><button type="button" disabled={on.length >= slides.length} onClick={() => { const s = new Set(on); set(l => l.filter(x => !s.has(x.id))); setOn([]) }}>Remove {on.length}</button><button type="button" onClick={() => setOn([])}>Clear</button></>}</footer>
  </div>
}
