// Video studio (owner, 22.12.2026): a full video maker and editor in the browser, without AI and without a server.
// Upload clips and photos, cut, join, change speed, add text, icons, graphics, music and voice, start from a ready
// template, save a real MP4. Free with a watermark; a clean Full HD download is PACKS.videostudio ($3.99, 30 days;
// a photo-video purchase counts too). All texts go through tr(), so a translated copy only needs a dictionary.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { FORMATS, MAX_SECONDS, at, keepParts, loudParts, newLayer, newProject, newScene, reformat, sceneDur, sceneStarts, splitScene, totalDur, uid } from './model.js'
import { ANIM_IN, ANIM_LOOP, ANIM_OUT, FILTERS, FONTS, TEXT_STYLES, TRANSITIONS, drawProject, layerSize, missingText, needs } from './draw.js'
import { EFFECTS, GRAPHICS, GRAPHIC_GROUPS, LINES, PALETTES, PATTERNS, SHAPES } from './graphics.js'
import { CATEGORIES, TEMPLATES, TEXTS, fromTemplate } from './templates.js'
import { TRACKS } from './tracks.js'
import { EMOJI } from './emoji.js'
import { clipAudio, mixProject } from './audio.js'
import { Preview, addFile, ensure, files, forgetFile, loadProject, restoreFiles, saveProject, stillOf } from './media.js'
const speakLines = async () => { throw new Error('no voices') }
const KOKORO = []
import { DICT, RTL, SITE } from './site.js'
// UGABUGA uses the same files (src/tools/videostudio there); only site.js, he.js and its own templates differ.

const tr = s => DICT[s] || s
missingText.t = tr('Your photo or video')
const VOICES = KOKORO.filter(([id]) => /^(a|b)[fm]_/.test(id))
const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}${s < 60 ? '.' + Math.floor((s % 1) * 10) : ''}`
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const track = e => { try { window.tkTrack?.(e) } catch { /* ignore */ } }
const SWATCH = ['#ffffff', '#1d1d1f', '#e63946', '#ff006e', '#fb8500', '#ffbe0b', '#06d6a0', '#2d6a4f', '#00b4d8', '#3a86ff', '#8338ec', '#ffafcc', '#6f4518', '#adb5bd']
const ICON_SETS = { Popular: 'heart star check x arrow-right arrow-down map-pin phone mail clock calendar camera music play house gift shopping-cart shopping-bag tag badge-check thumbs-up message-circle bell trophy crown flame zap lightbulb rocket sparkles party-popper cake coffee pizza plane car bike dumbbell book-open graduation-cap pencil palette baby dog cat flower tree-pine sun moon cloud umbrella snowflake globe users user smile lock key search settings wifi smartphone laptop' }
const ALIAS = { love: 'heart', party: 'party', birthday: 'cake', money: 'dollar coin wallet banknote', food: 'pizza utensils sandwich apple cook soup', school: 'school graduation book pencil backpack', animal: 'dog cat bird fish rabbit squirrel turtle paw', weather: 'sun cloud snow rain wind umbrella', sport: 'dumbbell trophy volleyball bike medal', travel: 'plane map luggage compass tent', shop: 'shopping store tag', baby: 'baby', nature: 'tree flower leaf sprout mountain', arrow: 'arrow', time: 'clock timer alarm hourglass', home: 'house', phone: 'phone smartphone', work: 'briefcase building laptop', health: 'heart-pulse stethoscope pill hospital', music: 'music mic headphones guitar piano drum', video: 'video camera film clapperboard play', smile: 'face', face: 'face' }

// key → picture for still previews
const stills = p => { const m = new Map(); const add = o => o?.src && m.set(o.id, o.src); p.scenes.forEach(s => { if (s.media?.src) m.set(s.id, s.media.src); s.layers.forEach(add) }); p.layers.forEach(add); return k => stillOf(m.get(k)) }
const srcs = p => [...new Set([...p.scenes.flatMap(s => [s.media?.src, ...s.layers.map(l => l.src)]), ...p.layers.map(l => l.src)].filter(Boolean))]
const loadFonts = p => Promise.all([...new Set([...p.scenes.flatMap(s => s.layers), ...p.layers].filter(l => l.type === 'text').map(l => l.font))].concat('Rubik').map(f => { const w = FONTS.find(x => x[0] === f)?.[2] || 700; return Promise.all([document.fonts.load(`${w} 40px "${f}"`), document.fonts.load(`800 40px "${f}"`)]).catch(() => 0) }))

// A small picture of a project at a moment; moves while the mouse is on it.
function Mini({ p, time, w = 120, icons, ver }) {
  const ref = useRef(null), [seen, setSeen] = useState(false), F = FORMATS[p.format], h = Math.round(w * F.h / F.w)
  useEffect(() => { const o = new IntersectionObserver(e => { if (e[0].isIntersecting) { setSeen(true); o.disconnect() } }, { rootMargin: '200px' }); o.observe(ref.current); return () => o.disconnect() }, [])
  const paint = useCallback(t => { const g = ref.current?.getContext('2d'); if (g) drawProject(g, p, t, { icons, media: stills(p), rtl: RTL }) }, [p, icons])
  useEffect(() => { if (!seen) return; let live = true; Promise.all([loadFonts(p), ...srcs(p).map(ensure)]).then(() => live && paint(time)); return () => { live = false } }, [seen, paint, time, ver])
  const raf = useRef(0)
  const over = () => { const t0 = performance.now(), d = totalDur(p); const go = () => { paint(((performance.now() - t0) / 1000) % d); raf.current = requestAnimationFrame(go) }; cancelAnimationFrame(raf.current); go() }
  const out = () => { cancelAnimationFrame(raf.current); paint(time) }
  useEffect(() => () => cancelAnimationFrame(raf.current), [])
  return <canvas ref={ref} width={w * 2} height={h * 2} style={{ width: w, height: h }} onMouseEnter={over} onMouseLeave={out} aria-hidden="true" />
}
const demoOf = (layer, bg = '#eef1f5', dur = 4) => newProject({ format: '1:1', scenes: [{ dur, bg: { type: 'solid', c: [bg] }, layers: layer ? [layer] : [] }] })

// ── small controls ─────────────
const Range = ({ label, v, min, max, step = 1, on, unit = '', end }) => <label className="vs-f"><span>{label}<b>{Math.round(v * 100) / 100}{unit}</b></span><input type="range" min={min} max={max} step={step} value={v} onChange={e => on(Number(e.target.value))} onPointerUp={end} /></label>
const Pick = ({ label, v, opts, on }) => <label className="vs-f"><span>{label}</span><select value={v} onChange={e => on(e.target.value)}>{opts.map(([k, n]) => <option key={k} value={k}>{tr(n)}</option>)}</select></label>
const Color = ({ label, v, on }) => <div className="vs-f"><span>{label}</span><div className="vs-colors"><input type="color" value={String(v || '#000000').slice(0, 7)} onChange={e => on(e.target.value)} aria-label={label} />{SWATCH.map(c => <button key={c} type="button" style={{ background: c }} onClick={() => on(c)} aria-label={c} className={String(v).slice(0, 7) === c ? 'on' : ''} />)}</div></div>
const Btn = ({ on, active, children, ...r }) => <button type="button" className={'vs-b' + (active ? ' on' : '')} onClick={on} {...r}>{children}</button>
const Ico = ({ d, s = 26 }) => <svg viewBox="0 0 24 24" width={s} height={s} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>

export default function VideoStudio() {
  const [p, setP] = useState(() => fromTemplate(TEMPLATES[0])), pr = useRef(p); pr.current = p
  const hist = useRef({ back: [], fwd: [], key: '', at: 0 }), [, bump] = useState(0)
  const [sel, setSel] = useState(null), [cur, setCur] = useState(0), [t, setT] = useState(1.6), tr0 = useRef(1.6)
  const [tab, setTab] = useState('templates'), [playing, setPlaying] = useState(false), [msg, setMsg] = useState(''), [busy, setBusy] = useState('')
  const [icons, setIcons] = useState(null), [ver, setVer] = useState(0), [paid, setPaid] = useState(false), [out, setOut] = useState(null), [drop, setDrop] = useState(false), [boxTick, setBoxTick] = useState(0), [full, setFull] = useState(false), leftFull = useRef(false)
  const cv = useRef(null), wrap = useRef(null), pv = useRef(null), au = useRef(null), raf = useRef(0), drag = useRef(null), pickFor = useRef(null), fileIn = useRef(null), textRef = useRef(null)
  if (!pv.current && typeof window !== 'undefined') pv.current = new Preview()

  // ── edits with undo ──
  const edit = useCallback((fn, key = '') => {
    const now = Date.now(), h = hist.current, old = pr.current, next = typeof fn === 'function' ? fn(old) : fn; if (!next || next === old) return
    if (!key || key !== h.key || now - h.at > 900) { h.back.push(old); if (h.back.length > 80) h.back.shift() }
    h.key = key; h.at = now; h.fwd = []; pr.current = next; setP(next)
  }, [])
  const undo = d => { const h = hist.current, a = d < 0 ? h.back : h.fwd, b = d < 0 ? h.fwd : h.back; if (!a.length) return; b.push(pr.current); const n = a.pop(); pr.current = n; h.key = ''; setP(n); setSel(null); setCur(c => Math.min(c, n.scenes.length - 1)); bump(x => x + 1) }
  const F = FORMATS[p.format], total = totalDur(p), starts = useMemo(() => sceneStarts(p), [p]), scene = p.scenes[Math.min(cur, p.scenes.length - 1)]
  const findLayer = (q, id) => q.layers.find(l => l.id === id) || q.scenes.flatMap(s => s.layers).find(l => l.id === id)
  const layer = sel ? findLayer(p, sel) : null, isTop = layer && p.layers.some(l => l.id === sel)
  const mapLayers = (q, fn) => ({ ...q, layers: fn(q.layers, -1), scenes: q.scenes.map((s, i) => ({ ...s, layers: fn(s.layers, i) })) })
  const setLayer = (patch, key, id = sel) => edit(q => mapLayers(q, a => a.some(l => l.id === id) ? a.map(l => l.id === id ? { ...l, ...(typeof patch === 'function' ? patch(l) : patch) } : l) : a), key ? key + id : '')
  const setScene = (patch, key, i = cur) => edit(q => ({ ...q, scenes: q.scenes.map((s, k) => k === i ? { ...s, ...(typeof patch === 'function' ? patch(s) : patch) } : s) }), key ? key + i : '')
  const setMedia = (patch, key) => setScene(s => ({ media: { ...s.media, ...patch } }), key)

  // ── drawing ──
  const env = useMemo(() => ({ icons, media: k => pv.current.get(k), rtl: RTL }), [icons])
  const paint = useCallback(() => { const g = cv.current?.getContext('2d'); if (g) drawProject(g, pr.current, tr0.current, env) }, [env])
  const seek = useCallback((x, keepScene) => { const q = pr.current, T = clamp(x, 0, Math.max(0, totalDur(q) - 0.001)); tr0.current = T; setT(T); if (!keepScene) { const n = at(q, T); if (n) setCur(n.i) } }, [])
  const goScene = (i, q = pr.current) => { const s = q.scenes[i]; if (!s) return; setCur(i); setSel(null); seek(sceneStarts(q)[i] + (s.media?.kind === 'video' ? 0.01 : Math.min(sceneDur(s) * 0.75, 2)), true) }
  useEffect(() => { if (playing) return; pv.current.sync(needs(p, tr0.current), false); paint(); setBoxTick(x => x + 1) }, [p, t, playing, paint, ver])
  useEffect(() => { pv.current.onframe = () => { if (!raf.current) paint() } }, [paint])
  useEffect(() => { let live = true; Promise.all([loadFonts(p), ...srcs(p).map(s => files.has(s) ? 0 : ensure(s))]).then(() => { if (live) { pv.current.sync(needs(pr.current, tr0.current), !!raf.current); if (!raf.current) paint(); setBoxTick(x => x + 1) } }); return () => { live = false } }, [p, paint])
  useEffect(() => {
    fetch(SITE.icons).then(r => r.json()).then(setIcons).catch(() => {})
    ;(async () => { await restoreFiles(); const q = await loadProject(); if (q?.scenes?.length) { pr.current = q; setP(q); hist.current = { back: [], fwd: [], key: '', at: 0 }; setTab('uploads'); goScene(0, q) } setVer(v => v + 1); boot.current = true })()
    return () => { cancelAnimationFrame(raf.current); au.current?.ctx.close().catch(() => {}); pv.current.pause() }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const boot = useRef(false)
  useEffect(() => { if (!boot.current || !hist.current.back.length) return; const x = setTimeout(() => saveProject(p), 700); return () => clearTimeout(x) }, [p])

  useEffect(() => { if (!msg) return; const x = setTimeout(() => setMsg(''), 9000); return () => clearTimeout(x) }, [msg])

  // ── play ──
  const stop = useCallback(() => { cancelAnimationFrame(raf.current); raf.current = 0; try { au.current?.node?.stop() } catch { /* not started */ } pv.current.pause(); setPlaying(false) }, [])
  const soundKey = q => JSON.stringify([q.scenes.map(s => [sceneDur(s), s.media?.kind === 'video' ? [s.media.src, s.media.in, s.media.out, s.media.speed, s.media.vol] : 0, s.layers.filter(l => l.type === 'media' && l.kind === 'video').map(l => [l.src, l.in, l.out, l.vol, l.t0])]), q.music, q.voices])
  const play = async () => {
    if (playing) return stop()
    const ctx = au.current?.ctx || new AudioContext(); ctx.resume(); au.current = { ...au.current, ctx }
    const k = soundKey(pr.current)
    if (au.current.key !== k) { setBusy(tr('Preparing the sound…')); try { au.current.buf = await mixProject(pr.current); au.current.key = k } catch (e) { console.warn(e); au.current.buf = null } setBusy('') }
    let from = tr0.current; const dur = totalDur(pr.current); if (from > dur - 0.1) from = 0
    setSel(null); setPlaying(true)
    const b = au.current.buf; let node = null; if (b) { node = ctx.createBufferSource(); node.buffer = b; node.connect(ctx.destination) } au.current.node = node
    const t1 = ctx.currentTime + 0.06; node?.start(t1, from)
    let lastUi = 0
    const loop = () => {
      const T = from + Math.max(0, ctx.currentTime - t1)
      if (T >= dur) { stop(); seek(0); return }
      tr0.current = T; pv.current.sync(needs(pr.current, T), true, needs(pr.current, Math.min(dur - 0.01, T + 1.2))); paint()
      if (performance.now() - lastUi > 90) { lastUi = performance.now(); setT(T); const n = at(pr.current, T); if (n) setCur(n.i) }
      raf.current = requestAnimationFrame(loop)
    }
    raf.current = requestAnimationFrame(loop)
  }
  useEffect(() => { if (playing) stop() }, [p]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── adding things ──
  const visibleAt = l => { const q = pr.current; if (l.type === 'effect') return; const top = q.layers.some(x => x.id === l.id), i = top ? -1 : q.scenes.findIndex(s => s.layers.some(x => x.id === l.id)), s0 = top ? 0 : sceneStarts(q)[i], T = tr0.current - s0, d = top ? totalDur(q) : sceneDur(q.scenes[i]), end = l.t1 ?? d; if (T < l.t0 + 1.6 && T < end - 0.6 || T > end - 0.45) seek(s0 + Math.min(l.t0 + 2, Math.max(l.t0, end - 0.5))) }
  const addLayer = o => { const l = newLayer(structuredClone(o)); if (p.format !== '9:16' && l.type === 'text') l.size = Math.round(l.size * 0.75); edit(q => ({ ...q, scenes: q.scenes.map((s, i) => i === cur ? { ...s, layers: [...s.layers, l] } : s) })); if (l.type !== 'effect') setSel(l.id); else setSel(l.id); setTimeout(() => visibleAt(l), 0) }
  const useTemplate = tp => { stop(); let q = fromTemplate(tp); if (p.format !== '9:16') q = reformat(q, p.format); edit(q); setSel(null); goScene(0, q); track('studio-template'); setMsg(tr('Tap any text or picture on the video to change it.')) }
  const videoMedia = f => ({ src: f.id, kind: f.kind, fit: 'cover', zoom: 1, px: 0, py: 0, filter: 'none', ...(f.kind === 'video' ? { in: 0, out: f.dur, speed: 1, vol: 1 } : { move: 'zoomin' }) })
  const layerMedia = f => ({ src: f.id, kind: f.kind, ...(f.kind === 'video' ? { in: 0, vol: 0 } : {}) })
  // Where a file goes: the chosen picture, then empty places of the template, then a new scene.
  const place = (list, target) => {
    const rest = [...list]; let q = pr.current, go = null, filled = 0
    if (target === 'layer') { const f = rest.shift(), k = Math.min(1, 700 / Math.max(f.w, f.h)); const l = newLayer({ type: 'media', ...layerMedia(f), w: Math.round(f.w * k), h: Math.round(f.h * k), mask: 'rounded', border: 0, fit: 'cover', anim: { in: 'pop' } }); q = { ...q, scenes: q.scenes.map((s, i) => i === cur ? { ...s, layers: [...s.layers, l] } : s) }; edit(q); setSel(l.id); setTimeout(() => visibleAt(l), 0); return }
    if (target?.layer && rest.length) { const f = rest.shift(); q = mapLayers(q, a => a.map(l => l.id === target.layer ? { ...l, in: 0, out: undefined, ...layerMedia(f) } : l)) }
    if (target?.scene != null && rest.length) { const f = rest.shift(); q = { ...q, scenes: q.scenes.map((s, i) => i === target.scene ? { ...s, media: videoMedia(f) } : s) }; go = target.scene }
    if (target !== 'scene') for (let i = 0; i < q.scenes.length && rest.length; i++) {
      if (q.scenes[i].media && !q.scenes[i].media.src) { const f = rest.shift(); filled++; go ??= i; q = { ...q, scenes: q.scenes.map((s, k) => k === i ? { ...s, media: videoMedia(f) } : s) } }
      for (const l of q.scenes[i].layers) if (l.type === 'media' && !l.src && rest.length) { const f = rest.shift(); filled++; go ??= i; q = mapLayers(q, a => a.map(x => x.id === l.id ? { ...x, ...layerMedia(f) } : x)) }
    }
    if (rest.length) {
      const add = rest.map((f, i) => newScene({ dur: 3.5, bg: { type: 'solid', c: ['#000000'] }, media: { ...videoMedia(f), ...(f.kind === 'image' ? { move: ['zoomin', 'zoomout', 'pan'][i % 3] } : { fit: f.w / f.h > 1.05 !== F.w / F.h > 1.05 ? 'contain' : 'cover' }) }, trans: { type: f.kind === 'video' ? 'none' : 'fade', dur: 0.5 } }))
      const empty = q.scenes.length === 1 && !q.scenes[0].media && !q.scenes[0].layers.length, i = empty ? 0 : cur + 1
      q = { ...q, scenes: empty ? add : [...q.scenes.slice(0, i), ...add, ...q.scenes.slice(i)] }; go ??= i
    }
    edit(q); if (go != null) goScene(go, q)
    if (filled) setMsg(tr('Your files are in the empty places of the template.'))
    if (totalDur(q) > MAX_SECONDS) setMsg(tr('The video is longer than 10 minutes. Please cut it before saving.'))
  }
  const upload = async (list, target) => {
    const arr = [...list].slice(0, 60), ok = []; if (!arr.length) return
    let i = 0; for (const f of arr) { setBusy(`${tr('Opening your files…')} ${++i}/${arr.length}`); try { ok.push(await addFile(f, 'f' + uid())) } catch (e) { setMsg(e.message === 'size' ? tr('This file is too big (over 1.5 GB).') : `${tr('This browser cannot open')} “${f.name}”. ${tr('Try Chrome, or save the clip as MP4 (H.264). On an iPhone: Settings → Camera → Formats → Most Compatible.')}`) } }
    setBusy(''); setVer(v => v + 1); track('studio-upload')
    const pics = ok.filter(f => f.kind !== 'audio'), snd = ok.filter(f => f.kind === 'audio'); if (pics.length) place(pics, target)
    if (snd.length) { const f = snd[0]; edit(q => ({ ...q, music: { ...q.music, id: 'own', src: f.id, name: f.name, vol: 0.7 } })); setTab('music') }
  }
  const choose = target => { pickFor.current = target; fileIn.current.value = ''; fileIn.current.click() }

  // ── scenes ──
  const dupScene = i => { const s = structuredClone(pr.current.scenes[i]); s.id = uid(); s.layers.forEach(l => { l.id = uid() }); edit(q => ({ ...q, scenes: [...q.scenes.slice(0, i + 1), s, ...q.scenes.slice(i + 1)] })); goScene(i + 1) }
  const delScene = i => { if (pr.current.scenes.length < 2) { edit(q => ({ ...q, scenes: [newScene({ dur: 4 })] })); return goScene(0) } edit(q => ({ ...q, scenes: q.scenes.filter((_, k) => k !== i) })); goScene(Math.max(0, i - 1)) }
  const moveScene = (i, j) => { if (j < 0 || j >= p.scenes.length || i === j) return; edit(q => { const a = [...q.scenes], [s] = a.splice(i, 1); a.splice(j, 0, s); return { ...q, scenes: a } }); goScene(j) }
  const split = () => { const n = at(pr.current, tr0.current), q = splitScene(pr.current, n.i, n.local); if (q === pr.current) return setMsg(tr('Move the time line to the place where you want to cut, and tap Split again.')); edit(q); goScene(n.i + 1, q); setMsg(tr('Cut in two. Delete the part you do not need.')) }
  const delLayer = () => { const id = sel; setSel(null); edit(q => mapLayers(q, a => a.filter(l => l.id !== id))) }
  const dupLayer = () => { const l = { ...structuredClone(layer), id: uid(), x: clamp(layer.x + 0.05, 0, 1), y: clamp(layer.y + 0.04, 0, 1) }; edit(q => mapLayers(q, a => a.some(x => x.id === sel) ? [...a, l] : a)); setSel(l.id) }
  const order = d => edit(q => mapLayers(q, a => { const i = a.findIndex(l => l.id === sel), j = i + d; if (i < 0 || j < 0 || j >= a.length) return a; const b = [...a];[b[i], b[j]] = [b[j], b[i]]; return b }))
  const toTop = () => edit(q => { const l = findLayer(q, sel), top = q.layers.some(x => x.id === sel), r = mapLayers(q, a => a.filter(x => x.id !== sel)), o = { ...l, t0: 0, t1: null }; return top ? { ...r, scenes: r.scenes.map((s, i) => i === cur ? { ...s, layers: [...s.layers, o] } : s) } : { ...r, layers: [...r.layers, o] } })
  const cutSilence = async () => {
    const m = scene.media; setBusy(tr('Listening for silent parts…'))
    try { const b = await clipAudio(m.src, m.in, m.out); if (!b) { setMsg(tr('This clip has no sound.')); return } const keep = loudParts(b.getChannelData(0), b.sampleRate, m.in, m.out), len = keep.reduce((a, [x, y]) => a + y - x, 0), gone = m.out - m.in - len; if (gone < 0.4 || !keep.length) setMsg(tr('No long silent parts were found.')); else { const q = keepParts(pr.current, cur, keep); edit(q); goScene(cur, q); setMsg(`${tr('Silent parts removed:')} ${gone.toFixed(1)} ${tr('seconds')}. ${tr('Undo brings them back.')}`) } } catch { setMsg(tr('The sound of this clip could not be read.')) } finally { setBusy('') }
  }

  // ── voice ──
  const [rec, setRec] = useState(null), [vText, setVText] = useState(''), [vId, setVId] = useState('af_heart'), [caps, setCaps] = useState(true)
  const capLayers = (lines, t0, durs) => { let a = t0; return lines.map((text, i) => { const l = newLayer({ type: 'text', text, font: 'Rubik', weight: 800, size: F.w > F.h ? 64 : 84, w: Math.round(F.w * 0.84), y: 0.8, color: '#ffffff', hi: '#ffe600', color2: '#000000', style: 'karaoke', align: 'center', cap: true, t0: a, t1: a + durs[i] - 0.02, anim: { in: 'none' } }); a += durs[i]; return l }) }
  const stretchTo = (q, need) => { const d = totalDur(q); if (need <= d + 0.05) return q; const i = q.scenes.map(s => s.media?.kind !== 'video').lastIndexOf(true); return i < 0 ? { ...q, scenes: [...q.scenes, newScene({ dur: need - d, bg: { type: 'solid', c: ['#1d1d1f'] } })] } : { ...q, scenes: q.scenes.map((s, k) => k === i ? { ...s, dur: s.dur + need - d } : s) } }
  const addVoice = async (blob, name, lines, durs) => { const f = await addFile(new File([blob], name, { type: blob.type }), 'v' + uid()), at0 = Math.min(tr0.current, Math.max(0, totalDur(pr.current) - 0.2)) < 0.8 || lines ? 0 : tr0.current; edit(q => stretchTo({ ...q, voices: [...(lines ? q.voices.filter(v => !v.auto) : q.voices), { id: uid(), src: f.id, name, at: at0, vol: 1, dur: f.dur, auto: Boolean(lines) }], layers: lines && caps ? [...q.layers.filter(l => !l.cap), ...capLayers(lines, at0, durs)] : q.layers }, at0 + f.dur + 0.4)); setVer(v => v + 1) }
  const record = async () => {
    if (rec) { rec.stop(); return }
    try { const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }), mr = new MediaRecorder(st), parts = []; mr.ondataavailable = e => parts.push(e.data); mr.onstop = async () => { st.getTracks().forEach(x => x.stop()); setRec(null); setBusy(tr('Saving the recording…')); try { const ac = new OfflineAudioContext(1, 1, 48000), b = await ac.decodeAudioData(await new Blob(parts).arrayBuffer()); await addVoice(wav(b.getChannelData(0), b.sampleRate), tr('My recording')); setMsg(tr('Your voice is in the video.')) } catch { setMsg(tr('The recording could not be saved.')) } setBusy('') }; mr.start(); setRec(mr) } catch { setMsg(tr('No access to the microphone.')) }
  }
  const narrate = async () => {
    const lines = vText.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 40); if (!lines.length) return
    try {
      const parts = await speakLines(lines, vId, s => setBusy(s.phase === 'load' ? `${tr('Loading the voice (first time only)…')} ${Math.round(s.p * 100)}%` : `${tr('Recording the narrator…')} ${s.done}/${s.n}`)), gap = 0.3 * 24000, all = new Float32Array(parts.reduce((a, x) => a + x.length + gap, 0)); let o = 0; const durs = parts.map(x => { all.set(x, o); o += x.length + gap; return (x.length + gap) / 24000 })
      await addVoice(wav(all, 24000), tr('Narrator'), lines, durs); setMsg(tr('The narrator is in the video. Press play.')); track('studio-voice')
    } catch (e) { console.warn(e); setMsg(tr('The voice could not be made in this browser. Please try Chrome or Edge on a computer.')) } setBusy('')
  }
  const justCaptions = () => { const lines = vText.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 80); if (!lines.length) return; const tot = lines.reduce((a, l) => a + l.length + 6, 0), D = totalDur(pr.current); edit(q => ({ ...q, layers: [...q.layers.filter(l => !l.cap), ...capLayers(lines, 0, lines.map(l => (l.length + 6) / tot * D))] })); setMsg(tr('The captions are spread over the whole video. Tap one to change its time.')) }

  // ── pointer on the picture ──
  const pt = e => { const r = cv.current.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * F.w, (e.clientY - r.top) / r.height * F.h] }
  const measure = l => { const g = cv.current.getContext('2d'); g.save(); const s = layerSize(g, l.full ? { ...l, w: l.fw * F.w, h: l.fh * F.h } : l); g.restore(); return s }
  const hit = (x, y) => {
    const n = at(p, tr0.current), ok = (l, T, d) => !l.hidden && l.type !== 'effect' && T >= l.t0 - 0.01 && T <= (l.t1 ?? d) + 0.01
    const all = [...p.layers.filter(l => ok(l, tr0.current, total)).reverse(), ...[...n.scene.layers].filter(l => ok(l, n.local, n.dur)).reverse()]
    let big = null
    for (const l of all) { const [w, h] = measure(l), a = -(l.rot || 0) * Math.PI / 180, dx = x - l.x * F.w, dy = y - l.y * F.h, X = dx * Math.cos(a) - dy * Math.sin(a), Y = dx * Math.sin(a) + dy * Math.cos(a), m = 14; if (Math.abs(X) < w / 2 + m && Math.abs(Y) < h / 2 + m) { if (w * h > F.w * F.h * 0.55) { big ||= l; continue } return l } }
    return big
  }
  const startDrag = (e, mode, l = layer) => { e.preventDefault(); e.stopPropagation(); const [x, y] = pt(e), [w, h] = measure(l); drag.current = { mode, x, y, l, w, h, moved: false }; window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp, { once: true }) }
  const down = e => { if (playing) return stop(); const [x, y] = pt(e), n = at(p, tr0.current); setCur(n.i); const l = hit(x, y); if (!l) { setSel(null); if (scene.media && !scene.media.src) choose({ scene: n.i }); return } if (l.type === 'media' && !l.src) { setSel(l.id); return choose({ layer: l.id }) } setSel(l.id); if (!l.full) startDrag(e, 'move', l) }
  const [guide, setGuide] = useState([0, 0])
  const onMove = useCallback(e => {
    const d = drag.current; if (!d) return; const r = cv.current.getBoundingClientRect(), Fm = FORMATS[pr.current.format], x = (e.clientX - r.left) / r.width * Fm.w, y = (e.clientY - r.top) / r.height * Fm.h, l = d.l
    if (!d.moved && Math.hypot(x - d.x, y - d.y) < 6) return; d.moved = true
    const cx = l.x * Fm.w, cy = l.y * Fm.h, patch = {}
    if (d.mode === 'move') { let nx = l.x + (x - d.x) / Fm.w, ny = l.y + (y - d.y) / Fm.h; const sx = Math.abs(nx - 0.5) < 0.012, sy = Math.abs(ny - 0.5) < 0.008; if (sx) nx = 0.5; if (sy) ny = 0.5; setGuide([sx, sy]); patch.x = clamp(nx, -0.2, 1.2); patch.y = clamp(ny, -0.1, 1.1) }
    if (d.mode === 'size') { const k = clamp(Math.hypot(x - cx, y - cy) / Math.max(20, Math.hypot(d.x - cx, d.y - cy)), 0.05, 20); if (l.size) patch.size = Math.round(clamp(l.size * k, 14, 1600)); if (l.w && !(l.type === 'icon' || l.type === 'emoji')) patch.w = Math.round(clamp(l.w * k, 20, 4000)); if (l.h) patch.h = Math.round(clamp(l.h * k, 6, 4000)); if (l.stroke && l.line) patch.stroke = Math.max(2, l.stroke * k) }
    if (d.mode === 'wide' || d.mode === 'tall') { const a = -(l.rot || 0) * Math.PI / 180, dx = x - cx, dy = y - cy; if (d.mode === 'wide') patch.w = Math.round(clamp(Math.abs(dx * Math.cos(a) - dy * Math.sin(a)) * 2, 40, 4000)); else patch.h = Math.round(clamp(Math.abs(dx * Math.sin(a) + dy * Math.cos(a)) * 2, 10, 4000)) }
    if (d.mode === 'rot') { let a = Math.atan2(y - cy, x - cx) * 180 / Math.PI + 90; if (a > 180) a -= 360; for (const s of [-90, 0, 90, 180]) if (Math.abs(a - s) < 4) a = s; patch.rot = Math.round(a) }
    setLayer(patch, 'drag', l.id)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const onUp = useCallback(() => { window.removeEventListener('pointermove', onMove); drag.current = null; setGuide([0, 0]); hist.current.key = '' }, [onMove])

  // ── keys ──
  useEffect(() => {
    const k = e => {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || out) return
      const c = e.ctrlKey || e.metaKey
      if (c && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(e.shiftKey ? 1 : -1) } else if (c && e.key.toLowerCase() === 'y') { e.preventDefault(); undo(1) } else if (c && e.key.toLowerCase() === 'd' && layer) { e.preventDefault(); dupLayer() } else if (c) return
      else if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); play() } else if ((e.key === 'Delete' || e.key === 'Backspace') && layer) { e.preventDefault(); delLayer() } else if (e.key === 'Escape') { if (layer) setSel(null); else setFull(false) }
      else if (e.key.toLowerCase() === 's') split()
      else if (layer && e.key.startsWith('Arrow')) { e.preventDefault(); const s = e.shiftKey ? 0.03 : 0.004; setLayer(l => ({ x: l.x + (e.key === 'ArrowRight' ? s : e.key === 'ArrowLeft' ? -s : 0), y: l.y + (e.key === 'ArrowDown' ? s : e.key === 'ArrowUp' ? -s : 0) }), 'nudge') }
    }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  })

  // ── payment ──
  useEffect(() => {
    let off = false, timer = 0; const check = () => SITE.isPaid().then(ok => { if (ok && !off) { setPaid(true); clearInterval(timer) } }).catch(() => {})
    check(); timer = setInterval(() => { if (SITE.waiting()) check() }, 4000); return () => { off = true; clearInterval(timer) }
  }, [])

  const boxStyle = useMemo(() => { if (!layer || playing || layer.type === 'effect' || !cv.current) return null; const [w, h] = measure(layer); return { left: `${layer.x * 100}%`, top: `${layer.y * 100}%`, width: `${w / F.w * 100}%`, height: `${h / F.h * 100}%`, transform: `translate(-50%,-50%) rotate(${layer.rot || 0}deg)` } }, [layer, playing, F, boxTick]) // eslint-disable-line react-hooks/exhaustive-deps
  const setFormat = f => { stop(); edit(q => reformat(q, f)); setSel(null) }
  const panel = { p, edit, addLayer, icons, ver, cur, scene, setScene, setMsg }
  const TABS = [['templates', '✨', 'Templates'], ['uploads', '📁', 'My files'], ['text', '🅰️', 'Text'], ['icons', '⭐', 'Icons'], ['graphics', '🎨', 'Graphics'], ['effects', '🎆', 'Effects'], ['bg', '🌈', 'Backgrounds'], ['music', '🎵', 'Music'], ['voice', '🎙️', 'Voice & captions'], ['page', '⚙️', 'This page']]

  useEffect(() => { document.body.classList.toggle('vs-lock', full); return () => document.body.classList.remove('vs-lock') }, [full])

  const small = () => window.innerWidth < 900
  return <div className={'vs' + (full ? ' full' : '') + (layer ? ' has-layer' : '') + (!tab || tab === 'page' ? ' on-page' : '')} onClickCapture={() => { if (small() && !full && !leftFull.current) setFull(true) }} dir={RTL ? 'rtl' : 'ltr'} onDragOver={e => { if ([...e.dataTransfer.types].includes('Files')) { e.preventDefault(); setDrop(true) } }} onDragLeave={e => { if (e.target === e.currentTarget) setDrop(false) }} onDrop={e => { if (e.dataTransfer.files.length) { e.preventDefault(); setDrop(false); upload(e.dataTransfer.files) } }}>
    <input ref={fileIn} type="file" hidden multiple accept="video/*,image/*,audio/*,.mov,.mkv" onChange={e => upload(e.target.files, pickFor.current)} />
    <div className="vs-top">
      <input className="vs-name" value={p.name} maxLength={60} onChange={e => edit(q => ({ ...q, name: e.target.value }), 'name')} aria-label={tr('Video name')} />
      <div className="vs-formats" role="group" aria-label={tr('Format')}>{Object.entries(FORMATS).map(([k, f]) => <button key={k} type="button" title={tr(f.hint)} className={p.format === k ? 'on' : ''} onClick={() => setFormat(k)}><i style={{ aspectRatio: `${f.w}/${f.h}`, height: f.h > f.w ? 20 : f.h === f.w ? 16 : 12 }} />{tr(f.name)}</button>)}</div>
      <div className="vs-hist"><Btn on={() => undo(-1)} disabled={!hist.current.back.length} aria-label={tr('Undo')} title={tr('Undo')}>↩</Btn><Btn on={() => undo(1)} disabled={!hist.current.fwd.length} aria-label={tr('Redo')} title={tr('Redo')}>↪</Btn><Btn on={() => { leftFull.current = full; setFull(!full) }} active={full}>{full ? '✕' : '⛶'} <span className="wide">{tr(full ? 'Exit full screen' : 'Full screen')}</span></Btn></div>
      <button type="button" className="vs-save" onClick={() => { stop(); setOut({ step: 'ask' }) }}>⬇ <span className="wide">{tr('Save video')}</span><span className="thin">{tr('Save')}</span></button>
    </div>

    <nav className="vs-tabs" role="tablist">{TABS.map(([id, e, n]) => <button key={id} type="button" role="tab" aria-selected={tab === id} className={(tab === id ? 'on' : '') + (id === 'page' ? ' only-small' : '')} onClick={() => { if (window.innerWidth < 900) setSel(null); setTab(id) }}><span aria-hidden="true">{e}</span>{tr(n)}</button>)}</nav>
    <div className={'vs-panel' + (tab && tab !== 'page' ? '' : ' shut')}>
      {tab === 'templates' && <Templates {...panel} use={useTemplate} />}
      {tab === 'uploads' && <Uploads ver={ver} choose={choose} place={place} sel={layer?.type === 'media' ? { layer: sel } : null} forget={async id => { if (srcs(pr.current).includes(id) || pr.current.music.src === id || pr.current.voices.some(v => v.src === id)) return setMsg(tr('This file is used in the video. Delete it from the video first.')); await forgetFile(id); setVer(v => v + 1) }} music={f => edit(q => ({ ...q, music: { ...q.music, id: 'own', src: f.id, name: f.name, vol: 0.7 } }))} />}
      {tab === 'text' && <><h3>{tr('Tap a style to add it')}</h3><div className="vs-grid two">{TEXTS.map(x => <button key={x.name} type="button" className="vs-card" onClick={() => { addLayer({ ...x.layer, text: tr(x.name) }); setTimeout(() => textRef.current?.select(), 60) }}><Mini p={demoText(x, tr)} time={2} w={132} icons={icons} /></button>)}</div></>}
      {tab === 'icons' && <Icons {...panel} />}
      {tab === 'graphics' && <Graphics {...panel} />}
      {tab === 'effects' && <><h3>{tr('Moving effects over the picture')}</h3><div className="vs-grid two">{Object.entries(EFFECTS).map(([k, e]) => <button key={k} type="button" className="vs-card" onClick={() => addLayer({ type: 'effect', effect: k, density: 0.7, ...(k === 'emojis' ? { ch: '🎉😀⭐' } : {}) })}><Mini p={demoFx(k)} time={2.2} w={132} icons={icons} /><small>{tr(e[0])}</small></button>)}</div></>}
      {tab === 'bg' && <Backgrounds {...panel} />}
      {tab === 'music' && <Music {...panel} choose={() => choose(null)} stopAll={stop} />}
      {tab === 'voice' && <>
        <h3>{tr('Record yourself')}</h3><p className="vs-note">{tr('The recording starts from the point where the video stands now.')}</p>
        <button type="button" className={'vs-big' + (rec ? ' rec' : '')} onClick={record}>{rec ? `⏹ ${tr('Stop recording')}` : `🎙️ ${tr('Record my voice')}`}</button>
        <h3>{tr('Narrator and captions')}</h3><p className="vs-note">{tr('One sentence in every line.')}</p>
        <textarea rows={6} value={vText} maxLength={4000} onChange={e => setVText(e.target.value)} placeholder={tr('Welcome to our shop!\nToday everything is half price.')} />
        {SITE.voices && <><label className="vs-f"><span>{tr('Voice')}</span><select value={vId} onChange={e => setVId(e.target.value)}>{VOICES.map(([id, n, d]) => <option key={id} value={id}>{n} · {d}</option>)}</select></label>
          <label className="vs-check"><input type="checkbox" checked={caps} onChange={e => setCaps(e.target.checked)} /> {tr('Show the words on the video while they are spoken')}</label>
          <button type="button" className="vs-big" disabled={!vText.trim() || !!busy} onClick={narrate}>🔊 {tr('Make the narrator read it')}</button></>}
        <button type="button" className="vs-big alt" disabled={!vText.trim()} onClick={justCaptions}>💬 {tr('Only captions, without a voice')}</button>
        {p.voices.length > 0 && <><h3>{tr('Voices in the video')}</h3>{p.voices.map(v => <div key={v.id} className="vs-voice"><b>{v.name}</b><button type="button" onClick={() => edit(q => ({ ...q, voices: q.voices.filter(x => x.id !== v.id) }))} aria-label={tr('Delete')}>🗑️</button><Range label={tr('Starts at')} v={v.at} min={0} max={Math.max(1, total)} step={0.1} unit="s" on={x => edit(q => ({ ...q, voices: q.voices.map(y => y.id === v.id ? { ...y, at: x } : y) }), 'vat' + v.id)} /><Range label={tr('Volume')} v={Math.round(v.vol * 100)} min={0} max={200} unit="%" on={x => edit(q => ({ ...q, voices: q.voices.map(y => y.id === v.id ? { ...y, vol: x / 100 } : y) }), 'vvol' + v.id)} /></div>)}</>}
        {p.layers.some(l => l.cap) && <button type="button" className="vs-big alt" onClick={() => edit(q => ({ ...q, layers: q.layers.filter(l => !l.cap) }))}>🗑️ {tr('Delete all captions')}</button>}
      </>}
    </div>

    <div className="vs-mid">
      <div className="vs-stage" ref={wrap} style={{ '--ar': F.w / F.h }} onPointerDown={e => { if (e.target === e.currentTarget) setSel(null) }}>
        <div className="vs-screen" style={{ aspectRatio: `${F.w}/${F.h}` }}>
          <canvas ref={cv} width={Math.round(F.w * 0.6)} height={Math.round(F.h * 0.6)} onPointerDown={down} onDoubleClick={() => { if (layer?.type === 'text') textRef.current?.focus() }} aria-label={tr('Your video')} />
          {guide[0] ? <i className="vs-gx" /> : null}{guide[1] ? <i className="vs-gy" /> : null}
          {boxStyle && <div className="vs-box" style={boxStyle} onPointerDown={e => { if (!layer.full) startDrag(e, 'move') }}>
            {!layer.full && <>{['tl', 'tr', 'bl', 'br'].map(c => <b key={c} className={'h ' + c} onPointerDown={e => startDrag(e, 'size')} />)}
              {['text', 'shape', 'media', 'graphic'].includes(layer.type) && <b className="h w" onPointerDown={e => startDrag(e, 'wide')} />}{['shape', 'media'].includes(layer.type) && <b className="h t" onPointerDown={e => startDrag(e, 'tall')} />}
              <b className="h r" onPointerDown={e => startDrag(e, 'rot')}>↻</b></>}
          </div>}
        </div>
        {(busy || msg) && <p className={'vs-msg' + (busy ? ' busy' : '')} role="status"><span>{busy || msg}</span>{!busy && <button type="button" onClick={() => setMsg('')} aria-label={tr('Close')}>✕</button>}</p>}
      </div>
    </div>

    <aside className={'vs-props' + (layer ? ' open' : '')}>
      {layer ? <LayerProps {...{ layer, isTop, setLayer, delLayer, dupLayer, order, toTop, textRef, choose, icons, total: isTop ? total : sceneDur(p.scenes.find(s => s.layers.some(l => l.id === sel)) || scene), close: () => setSel(null) }} />
        : <SceneProps {...{ scene, cur, setScene, setMedia, edit, choose, cutSilence, split, seekIn: x => seek(starts[cur] + x), setTab, busy }} />}
    </aside>

    <div className="vs-time">
      <div className="vs-bar">
        <button type="button" className="vs-play" onClick={play} aria-label={playing ? tr('Pause') : tr('Play')}>{playing ? '❚❚' : '▶'}</button>
        <span className="vs-clock" dir="ltr">{fmt(t)} / {fmt(total)}</span>
        <input type="range" min={0} max={total} step={0.02} value={t} onChange={e => { if (playing) stop(); seek(Number(e.target.value)) }} aria-label={tr('Time')} dir="ltr" style={{ '--p': `${t / total * 100}%` }} />
        <Btn on={split} title={tr('Cut here')}>✂️ <span>{tr('Split')}</span></Btn>
      </div>
      <div className="vs-scenes" dir="ltr">
        {p.scenes.map((s, i) => <div key={s.id} className={'vs-scene' + (i === cur ? ' on' : '')} draggable onDragStart={e => e.dataTransfer.setData('text/scene', String(i))} onDragOver={e => { if (e.dataTransfer.types.includes('text/scene')) e.preventDefault() }} onDrop={e => { const k = e.dataTransfer.getData('text/scene'); if (k) { e.preventDefault(); e.stopPropagation(); moveScene(Number(k), i) } }}>
          <button type="button" className="pic" onClick={() => { stop(); goScene(i) }} aria-label={`${tr('Scene')} ${i + 1}`}><SceneThumb p={p} s={s} icons={icons} ver={ver} /><em>{i + 1}</em><small>{s.media?.kind === 'video' ? '🎬 ' : ''}{sceneDur(s).toFixed(1)}s</small></button>
          {i === cur && <div className="acts"><button type="button" onClick={() => moveScene(i, i - 1)} disabled={!i} aria-label={tr('Move earlier')}>◀</button><button type="button" onClick={() => dupScene(i)} aria-label={tr('Duplicate')} title={tr('Duplicate')}>⧉</button><button type="button" onClick={() => delScene(i)} aria-label={tr('Delete')} title={tr('Delete')}>🗑️</button><button type="button" onClick={() => moveScene(i, i + 1)} disabled={i === p.scenes.length - 1} aria-label={tr('Move later')}>▶</button></div>}
        </div>)}
        <div className="vs-add"><button type="button" onClick={() => choose('scene')}>➕ {tr('Clip or photo')}</button><button type="button" onClick={() => { const i = cur + 1; edit(q => ({ ...q, scenes: [...q.scenes.slice(0, i), newScene({ dur: 3, bg: structuredClone(scene.bg) }), ...q.scenes.slice(i)] })); goScene(i) }}>➕ {tr('Empty page')}</button></div>
      </div>
    </div>

    {drop && <div className="vs-drop">{tr('Drop your clips, photos or music here')}</div>}
    {out && <Save {...{ out, setOut, p, paid, icons, total, name: p.name }} />}
  </div>
}

const demoText = (x, t) => { const o = x.layer, dark = ['#ffffff'].includes(o.color) && !['box', 'boxes'].includes(o.style); return demoOf({ ...o, text: t(x.name), size: Math.min(o.size * 1.25, 270), w: 1000, y: 0.5, anim: { ...o.anim } }, dark ? '#3b4252' : '#eef1f5') }
const demoFx = k => ({ ...demoOf({ type: 'effect', effect: k, density: 0.8, ch: '🎉😀⭐' }, '#4c5a78') })
function SceneThumb({ p, s, icons, ver }) {
  const q = useMemo(() => ({ ...p, layers: [], music: null, voices: [], scenes: [{ ...s, trans: { type: 'none' }, dur: s.dur || 3 }] }), [p.format, s]) // eslint-disable-line react-hooks/exhaustive-deps
  const h = 70, F = FORMATS[p.format]
  return <Mini p={q} time={Math.min(sceneDur(s) * 0.75, 2.4)} w={Math.round(h * F.w / F.h)} icons={icons} ver={ver} />
}

// ── tabs ─────────────
function Templates({ use, icons, p }) {
  const [cat, setCat] = useState('All'), list = TEMPLATES.filter(x => cat === 'All' || x.cat === cat)
  const made = useMemo(() => new Map(TEMPLATES.map(x => [x.id, fromTemplate(x)])), [])
  return <><div className="vs-chips">{['All', ...CATEGORIES].map(c => <Btn key={c} active={cat === c} on={() => setCat(c)}>{tr(c)}</Btn>)}</div>
    <p className="vs-note">{tr('A template replaces the video on the screen. Undo brings it back.')}</p>
    <div className="vs-grid two">{list.map(x => <button key={x.id} type="button" className="vs-card" onClick={() => use(x)}><Mini p={made.get(x.id)} time={sceneDur(made.get(x.id).scenes[0]) * 0.75} w={132} icons={icons} /><small>{tr(x.name)}</small></button>)}</div></>
}
function Uploads({ ver, choose, place, sel, forget, music }) {
  const list = useMemo(() => [...files.values()].filter(f => !f.sample && !f.id.startsWith('v')), [ver]) // eslint-disable-line react-hooks/exhaustive-deps
  return <><button type="button" className="vs-big" onClick={() => choose(sel)}>📤 {tr('Upload clips, photos or music')}</button>
    <p className="vs-note">{tr('You can also drag files onto the page. They stay on your device and are not sent to us.')}</p>
    <div className="vs-grid two">{list.map(f => <div key={f.id} className="vs-file"><button type="button" className="pic" onClick={() => f.kind === 'audio' ? music(f) : place([f], sel)} title={f.name}>{f.thumb ? <img src={f.thumb} alt="" /> : <span>🎵</span>}<small>{f.kind === 'video' ? `🎬 ${fmt(f.dur)}` : f.kind === 'audio' ? f.name.slice(0, 18) : ''}</small></button>
      <div>{f.kind !== 'audio' && <button type="button" onClick={() => place([f], 'layer')} title={tr('Put it on top of the page')}>🖼️ {tr('On top')}</button>}<button type="button" onClick={() => forget(f.id)} aria-label={tr('Delete')}>🗑️</button></div></div>)}</div></>
}
function Icons({ addLayer, icons }) {
  const [q, setQ] = useState(''), [n, setN] = useState(120), [mode, setMode] = useState('icons'), [eg, setEg] = useState('Faces')
  const list = useMemo(() => { if (!icons) return []; const s = q.trim().toLowerCase(); if (!s) { const pop = ICON_SETS.Popular.split(' ').filter(k => icons[k]); return [...pop, ...Object.keys(icons).filter(k => !pop.includes(k))] } const w = [s, ...(SITE.alias[s] || ALIAS[s] || '').split(' ').filter(Boolean)]; return Object.keys(icons).filter(k => w.some(x => k.includes(x))) }, [icons, q])
  return <><div className="vs-chips"><Btn active={mode === 'icons'} on={() => setMode('icons')}>{tr('Icons')} ({icons ? Object.keys(icons).length.toLocaleString() : '…'})</Btn><Btn active={mode === 'emoji'} on={() => setMode('emoji')}>{tr('Emoji')}</Btn></div>
    {mode === 'icons' ? <><input type="search" value={q} onChange={e => { setQ(e.target.value); setN(120) }} placeholder={tr('Search: heart, car, birthday, arrow…')} aria-label={tr('Search icons')} />
      <div className="vs-icons">{list.slice(0, n).map(k => <button key={k} type="button" title={k} aria-label={k} onClick={() => addLayer({ type: 'icon', icon: k, size: 280, color: '#ffffff', color2: '#ff006e', badge: 'circle', stroke: 2, anim: { in: 'pop' } })}><Ico d={icons[k]} /></button>)}</div>
      {!list.length && icons && <p className="vs-note">{tr('Nothing found. Try another word in English.')}</p>}{list.length > n && <button type="button" className="vs-big alt" onClick={() => setN(n + 240)}>{tr('Show more')}</button>}</>
      : <><div className="vs-chips">{Object.keys(EMOJI).map(k => <Btn key={k} active={eg === k} on={() => setEg(k)}>{EMOJI[k][0]} {tr(k)}</Btn>)}</div><div className="vs-icons emo">{EMOJI[eg].map((ch, i) => <button key={ch + i} type="button" onClick={() => addLayer({ type: 'emoji', ch, size: 300, anim: { in: 'pop' } })}>{ch}</button>)}</div></>}</>
}
function Graphics({ addLayer, icons }) {
  const [g, setG] = useState('All'), groups = ['All', 'Shapes', 'Drawn lines', ...GRAPHIC_GROUPS]
  const gl = Object.entries(GRAPHICS).filter(([, d]) => g === 'All' || d[1] === g)
  return <><div className="vs-chips">{groups.map(c => <Btn key={c} active={g === c} on={() => setG(c)}>{tr(c)}</Btn>)}</div>
    {gl.length > 0 && <div className="vs-grid three">{gl.map(([k, d]) => { const s = Math.min(900 / d[2], 860 / d[3]); return <button key={k} type="button" className="vs-card" title={tr(d[0])} onClick={() => addLayer({ type: 'graphic', graphic: k, w: d[2], h: d[3], c: [...d[4]], anim: { in: ['lower1', 'lower2', 'lower3', 'lower4', 'barchart', 'linechart', 'counter', 'check', 'cross'].includes(k) ? 'none' : 'pop' }, ...(k === 'counter' ? { value: 100 } : k === 'pie' ? { value: 75 } : k === 'stars' ? { value: 5 } : k === 'calendar' ? { value: 14, prefix: 'JUN' } : {}) })}><Mini p={demoOf({ type: 'graphic', graphic: k, w: d[2] * s, h: d[3] * s, value: { pie: 75, calendar: 14, counter: 100 }[k], anim: { in: 'none' } }, ['#ffffff', '#ffffff55'].includes(d[4][0]) || k === 'spinner' ? '#5b6b8c' : '#eef1f5')} time={1.9} w={84} icons={icons} /></button> })}</div>}
    {(g === 'All' || g === 'Shapes') && <><h3>{tr('Shapes')}</h3><div className="vs-grid four">{Object.keys(SHAPES).map(k => <button key={k} type="button" className="vs-card" onClick={() => addLayer({ type: 'shape', shape: k, w: 420, h: ['pill', 'arrow', 'ribbon', 'tagshape', 'para', 'ticket', 'brush', 'chevron', 'wave', 'zigzag'].includes(k) ? 200 : 420, color: '#3a86ff', anim: { in: 'pop' } })}><Mini p={demoOf({ type: 'shape', shape: k, w: 800, h: ['pill', 'arrow', 'tagshape', 'para', 'ticket', 'brush', 'chevron', 'wave', 'zigzag'].includes(k) ? 400 : 800, color: '#3a86ff', anim: { in: 'none' } })} time={1} w={58} icons={icons} /></button>)}</div></>}
    {(g === 'All' || g === 'Drawn lines') && <><h3>{tr('Drawn lines')}</h3><div className="vs-grid three">{Object.keys(LINES).map(k => { const sq = ['circled', 'spiral', 'tick', 'hookarrow', 'looparrow'].includes(k), br = k.startsWith('bracket'); return <button key={k} type="button" className="vs-card" onClick={() => addLayer({ type: 'shape', line: k, w: br ? 110 : sq ? 380 : 620, h: br ? 500 : sq ? 300 : k === 'line' ? 20 : 110, stroke: 16, color: '#ff006e', anim: { in: 'draw' } })}><Mini p={demoOf({ type: 'shape', line: k, w: br ? 220 : 800, h: br ? 800 : sq ? 640 : 220, stroke: 44, color: '#ff006e', anim: { in: 'draw' } }, '#eef1f5', 1.4)} time={1.2} w={84} icons={icons} /></button> })}</div></>}</>
}
function Backgrounds({ scene, setScene, edit, icons }) {
  const bg = scene.bg, set = o => setScene(s => ({ bg: { ...s.bg, ...o } }), 'bg')
  const pal = bg.c.length < 3 ? ['#fff3d6', '#ffbe0b', '#ff006e'] : bg.c
  const demo = (type, c) => newProject({ format: '4:5', scenes: [{ bg: { type, c } }] })
  return <>{scene.media && <p className="vs-note">{tr('This page has a photo or clip, so its background is hidden.')} <button type="button" className="vs-link" onClick={() => setScene({ media: null, dur: Math.min(8, sceneDur(scene)) })}>{tr('Remove the photo or clip')}</button></p>}
    <h3>{tr('Pattern')}</h3><div className="vs-grid four">{Object.entries(PATTERNS).map(([k, n]) => <button key={k} type="button" className={'vs-card' + (bg.type === k ? ' on' : '')} title={tr(n)} onClick={() => set({ type: k, c: pal })}><Mini p={demo(k, pal)} time={1} w={60} icons={icons} /></button>)}</div>
    <h3>{tr('Colors')}</h3><div className="vs-pals">{PALETTES.map(c => <button key={c.join()} type="button" onClick={() => set({ c })} aria-label={c.join(' ')}>{c.map(x => <i key={x} style={{ background: x }} />)}</button>)}</div>
    {[0, 1, 2].map(i => <Color key={i} label={`${tr('Color')} ${i + 1}`} v={bg.c[i] || '#ffffff'} on={x => { const c = [bg.c[0], bg.c[1] || '#ffffff', bg.c[2] || '#ffffff']; c[i] = x; set({ c }) }} />)}
    <button type="button" className="vs-big alt" onClick={() => edit(q => ({ ...q, scenes: q.scenes.map(s => ({ ...s, bg: structuredClone(bg) })) }))}>{tr('Use on all pages')}</button></>
}
function Music({ p, edit, choose, stopAll }) {
  const a = useRef(null), [on, setOn] = useState(''), m = p.music, set = (o, k) => edit(q => ({ ...q, music: { ...q.music, ...o } }), k), stopA = () => { a.current?.close().catch(() => {}); a.current = null; setOn('') }
  useEffect(() => stopA, [])
  const hear = async id => { stopAll(); if (on === id) return stopA(); stopA(); setOn(id); const b = await mixProject(newProject({ scenes: [{ dur: 14 }], music: { id, vol: 0.8 } })), c = new AudioContext(); a.current = c; const s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.onended = () => setOn(''); s.start() }
  const moods = [...new Set(TRACKS.map(t => t.mood))]
  return <><button type="button" className="vs-big" onClick={choose}>📤 {tr('Upload my own music')}</button>{m.id === 'own' && <p className="vs-note">🎵 {m.name}</p>}
    <Btn active={m.id === 'none'} on={() => { stopA(); set({ id: 'none' }) }}>🔇 {tr('No music')}</Btn>
    <Range label={tr('Music volume')} v={Math.round((m.vol ?? 0.5) * 100)} min={0} max={150} unit="%" on={v => set({ vol: v / 100 }, 'mvol')} />
    <label className="vs-check"><input type="checkbox" checked={m.duck !== false} onChange={e => set({ duck: e.target.checked })} /> {tr('Lower the music by itself when somebody speaks')}</label>
    {moods.map(k => <div key={k}><h3>{tr(k)}</h3>{TRACKS.filter(t => t.mood === k).map(t => <div key={t.id} className={'vs-song' + (m.id === t.id ? ' on' : '')}><button type="button" onClick={() => hear(t.id)} aria-label={`${tr('Listen')}: ${tr(t.name)}`}>{on === t.id ? '❚❚' : '▶'}</button><button type="button" className="use" onClick={() => { stopA(); set({ id: t.id, src: undefined }) }}>{tr(t.name)}{m.id === t.id ? ' ✓' : ''}</button></div>)}</div>)}
    <p className="vs-note">{tr('All songs are our own original music, free to use in your videos.')}</p></>
}

// ── properties ─────────────
const pairs = o => Object.entries(o)
function LayerProps({ layer: l, isTop, setLayer: set, delLayer, dupLayer, order, toTop, textRef, choose, icons, total, close }) {
  const an = o => set(x => ({ anim: { ...x.anim, ...o } })), gd = l.type === 'graphic' ? GRAPHICS[l.graphic] : null, badge = pairs({ none: 'None', circle: 'Circle', rounded: 'Rounded', hexagon: 'Hexagon', blob1: 'Blob', seal: 'Seal', star5: 'Star', heart: 'Heart', burst12: 'Burst' })
  return <><div className="vs-ph"><b>{tr({ text: 'Text', icon: 'Icon', emoji: 'Emoji', shape: 'Shape', graphic: 'Graphic', media: 'Photo or clip', effect: 'Effect' }[l.type])}</b><Btn on={dupLayer} title={tr('Duplicate')} aria-label={tr('Duplicate')}>⧉</Btn><Btn on={() => order(1)} title={tr('Bring forward')} aria-label={tr('Bring forward')}>⬆</Btn><Btn on={() => order(-1)} title={tr('Send back')} aria-label={tr('Send back')}>⬇</Btn><Btn on={delLayer} title={tr('Delete')} aria-label={tr('Delete')}>🗑️</Btn><Btn on={close} aria-label={tr('Close')}>✕</Btn></div>
    {l.type === 'text' && <><textarea ref={textRef} rows={3} value={l.text} maxLength={600} onChange={e => set({ text: e.target.value }, 'txt')} aria-label={tr('Text')} />
      <Pick label={tr('Font')} v={l.font} opts={FONTS.map(([f, n]) => [f, `${f.replace(' Variable', '')} · ${tr(n)}`])} on={v => set({ font: v, weight: FONTS.find(f => f[0] === v)[2] })} />
      <Range label={tr('Size')} v={l.size} min={20} max={500} on={v => set({ size: v }, 'size')} />
      <div className="vs-row">{[['left', '⯇'], ['center', '≡'], ['right', '⯈']].map(([k, s]) => <Btn key={k} active={(l.align || 'center') === k} on={() => set({ align: k })} aria-label={tr(k)}>{s}</Btn>)}<Btn active={l.caps} on={() => set({ caps: !l.caps })} title={tr('Capital letters')}>AA</Btn><Btn active={l.italic} on={() => set({ italic: !l.italic })}><i>I</i></Btn><Btn active={l.weight >= 700} on={() => set({ weight: l.weight >= 700 ? 400 : 800 })}><b>B</b></Btn></div>
      <div className="vs-f"><span>{tr('Style')}</span><div className="vs-chips">{pairs(TEXT_STYLES).map(([k, n]) => <Btn key={k} active={(l.style || 'plain') === k} on={() => set({ style: k })}>{tr(n)}</Btn>)}</div></div>
      <Color label={tr('Text color')} v={l.color} on={v => set({ color: v }, 'col')} />{!['plain', 'hollow'].includes(l.style || 'plain') && <Color label={tr({ box: 'Box color', boxes: 'Box color', highlight: 'Marker color', neon: 'Glow color' }[l.style] || 'Second color')} v={l.color2} on={v => set({ color2: v }, 'col2')} />}{l.style === 'karaoke' && <Color label={tr('Color of the spoken word')} v={l.hi || '#ffe600'} on={v => set({ hi: v }, 'hi')} />}
      <Range label={tr('Line spacing')} v={l.lh || 1.15} min={0.8} max={2} step={0.05} on={v => set({ lh: v }, 'lh')} /></>}
    {l.type === 'icon' && <><Pick label={tr('Shape behind')} v={l.badge || 'none'} opts={badge} on={v => set({ badge: v })} /><Color label={tr('Icon color')} v={l.color} on={v => set({ color: v }, 'col')} />{l.badge && l.badge !== 'none' && <Color label={tr('Shape color')} v={l.color2} on={v => set({ color2: v }, 'col2')} />}<Range label={tr('Line thickness')} v={l.stroke || 2} min={0.5} max={4} step={0.25} on={v => set({ stroke: v }, 'str')} /><label className="vs-check"><input type="checkbox" checked={!!l.solid} onChange={e => set({ solid: e.target.checked })} /> {tr('Fill the icon')}</label></>}
    {l.type === 'emoji' && <label className="vs-f"><span>{tr('Emoji')}</span><input value={l.ch} maxLength={12} onChange={e => set({ ch: e.target.value }, 'ch')} /></label>}
    {l.type === 'shape' && <><Color label={tr('Color')} v={l.color} on={v => set({ color: v }, 'col')} />{l.line ? <Range label={tr('Line thickness')} v={l.stroke || 14} min={2} max={80} on={v => set({ stroke: v }, 'str')} /> : <><Pick label={tr('Shape')} v={l.shape} opts={Object.keys(SHAPES).map(k => [k, k])} on={v => set({ shape: v })} /><div className="vs-row"><Btn active={l.hollow} on={() => set({ hollow: !l.hollow })}>{tr('Only outline')}</Btn><Btn active={l.shadow} on={() => set({ shadow: !l.shadow })}>{tr('Shadow')}</Btn><Btn active={l.gradient} on={() => set({ gradient: !l.gradient, color2: l.color2 || '#ffbe0b' })}>{tr('Gradient')}</Btn></div>{l.gradient && <Color label={tr('Second color')} v={l.color2} on={v => set({ color2: v }, 'col2')} />}{l.hollow && <Range label={tr('Line thickness')} v={l.stroke || 14} min={2} max={80} on={v => set({ stroke: v }, 'str')} />}</>}</>}
    {gd && <>{(l.c || gd[4]).map((c, i) => <Color key={i} label={`${tr('Color')} ${i + 1}`} v={c} on={v => set(x => { const k = [...(x.c || gd[4])]; k[i] = v; return { c: k } }, 'gc' + i)} />)}
      {['counter', 'pie', 'stars', 'calendar'].includes(l.graphic) && <label className="vs-f"><span>{tr('Number')}</span><input type="number" value={l.value ?? ''} onChange={e => set({ value: Number(e.target.value) }, 'val')} /></label>}{['counter', 'calendar'].includes(l.graphic) && <label className="vs-f"><span>{tr(l.graphic === 'calendar' ? 'Month' : 'Before the number')}</span><input value={l.prefix || ''} maxLength={8} onChange={e => set({ prefix: e.target.value }, 'pre')} /></label>}{l.graphic === 'counter' && <label className="vs-f"><span>{tr('After the number')}</span><input value={l.suffix || ''} maxLength={8} onChange={e => set({ suffix: e.target.value }, 'suf')} /></label>}</>}
    {l.type === 'media' && <><button type="button" className="vs-big" onClick={() => choose({ layer: l.id })}>🔁 {tr(l.src ? 'Change the photo or clip' : 'Choose a photo or clip')}</button><Pick label={tr('Shape')} v={l.mask || 'rounded'} opts={Object.keys(SHAPES).filter(k => !['ring', 'frame'].includes(k)).map(k => [k, k])} on={v => set({ mask: v })} /><Range label={tr('Frame')} v={l.border || 0} min={0} max={60} on={v => set({ border: v }, 'bor')} />{l.border > 0 && <Color label={tr('Frame color')} v={l.borderColor || '#ffffff'} on={v => set({ borderColor: v }, 'bc')} />}<Range label={tr('Zoom inside')} v={l.zoom || 1} min={1} max={4} step={0.05} on={v => set({ zoom: v }, 'zm')} />{(l.zoom > 1 || l.src) && <><Range label={tr('Move sideways')} v={l.px || 0} min={-1} max={1} step={0.02} on={v => set({ px: v }, 'px')} /><Range label={tr('Move up and down')} v={l.py || 0} min={-1} max={1} step={0.02} on={v => set({ py: v }, 'py')} /></>}<Pick label={tr('Filter')} v={l.filter || 'none'} opts={pairs(FILTERS).map(([k, f]) => [k, f[0]])} on={v => set({ filter: v })} />{l.kind === 'video' && <><Range label={tr('Volume')} v={Math.round((l.vol ?? 0) * 100)} min={0} max={200} unit="%" on={v => set({ vol: v / 100 }, 'vol')} /><Range label={tr('Start the clip at')} v={l.in || 0} min={0} max={Math.max(0.1, (files.get(l.src)?.dur || 1) - 0.2)} step={0.1} unit="s" on={v => set({ in: v }, 'cin')} /></>}</>}
    {l.type === 'effect' && <><Range label={tr('How much')} v={Math.round((l.density ?? 0.7) * 100)} min={10} max={150} unit="%" on={v => set({ density: v / 100 }, 'den')} />{l.effect === 'emojis' && <label className="vs-f"><span>{tr('Emoji')}</span><input value={l.ch} maxLength={24} onChange={e => set({ ch: e.target.value || '⭐' }, 'ch')} /></label>}{l.effect !== 'emojis' && (l.c || EFFECTS[l.effect][1]).map((c, i) => <Color key={i} label={`${tr('Color')} ${i + 1}`} v={c} on={v => set(x => { const k = [...(x.c || EFFECTS[x.effect][1])]; k[i] = v; return { c: k } }, 'ec' + i)} />)}</>}
    {l.type !== 'effect' && <><h3>{tr('Movement')}</h3>{!l.line && <Pick label={tr('Comes in')} v={l.anim.in} opts={pairs(ANIM_IN).filter(([k]) => l.type === 'text' || !['type', 'words', 'letters'].includes(k))} on={v => an({ in: v })} />}<Pick label={tr('Goes out')} v={l.anim.out} opts={pairs(ANIM_OUT)} on={v => an({ out: v })} /><Pick label={tr('Moves all the time')} v={l.anim.loop} opts={pairs(ANIM_LOOP)} on={v => an({ loop: v })} /><Range label={tr('Turn')} v={l.rot || 0} min={-180} max={180} unit="°" on={v => set({ rot: v }, 'rot')} /></>}
    <Range label={tr('See-through')} v={Math.round((1 - (l.op ?? 1)) * 100)} min={0} max={95} unit="%" on={v => set({ op: 1 - v / 100 }, 'op')} />
    <h3>{tr('When it is seen')}</h3><Range label={tr('From')} v={Math.min(l.t0, total)} min={0} max={Math.max(0.1, total - 0.2)} step={0.1} unit="s" on={v => set(x => ({ t0: v, t1: x.t1 != null && x.t1 < v + 0.3 ? v + 0.3 : x.t1 }), 't0')} /><Range label={tr('Until')} v={l.t1 ?? total} min={0.2} max={total} step={0.1} unit="s" on={v => set(x => ({ t1: v >= total - 0.05 ? null : Math.max(v, x.t0 + 0.2) }), 't1')} />
    <label className="vs-check"><input type="checkbox" checked={!!isTop} onChange={toTop} /> {tr('Show it during the whole video')}</label></>
}
function SceneProps({ scene: s, cur, setScene, setMedia, edit, choose, cutSilence, split, seekIn, setTab, busy }) {
  const m = s.media, f = m?.src ? files.get(m.src) : null
  return <><div className="vs-ph"><b>{tr('Page')} {cur + 1}</b></div>
    {m?.kind === 'video' && f && <><Trim f={f} m={m} set={setMedia} seekIn={seekIn} /><Range label={tr('Speed')} v={m.speed || 1} min={0.25} max={4} step={0.05} unit="×" on={v => setMedia({ speed: v }, 'spd')} /><div className="vs-row">{[0.5, 1, 1.5, 2].map(v => <Btn key={v} active={(m.speed || 1) === v} on={() => setMedia({ speed: v })}>{v}×</Btn>)}</div><Range label={tr('Sound of the clip')} v={Math.round((m.vol ?? 1) * 100)} min={0} max={200} unit="%" on={v => setMedia({ vol: v / 100 }, 'mv')} /><button type="button" className="vs-big alt" onClick={split}>✂️ {tr('Split at this moment')}</button>{f.audio && <button type="button" className="vs-big alt" disabled={!!busy} onClick={cutSilence}>🤫 {tr('Cut out silent parts')}</button>}</>}
    {m?.kind !== 'video' && <Range label={tr('Page length')} v={s.dur} min={0.5} max={20} step={0.1} unit="s" on={v => setScene({ dur: v }, 'dur')} />}
    {m ? <><button type="button" className="vs-big" onClick={() => choose({ scene: cur })}>🔁 {tr(m.src ? 'Change the photo or clip' : 'Choose a photo or clip')}</button>
      <div className="vs-row"><Btn active={m.fit !== 'contain'} on={() => setMedia({ fit: 'cover' })}>{tr('Fill the screen')}</Btn><Btn active={m.fit === 'contain'} on={() => setMedia({ fit: 'contain' })}>{tr('Show all of it')}</Btn><Btn active={m.flip} on={() => setMedia({ flip: !m.flip })}>{tr('Mirror')}</Btn></div>
      <Range label={tr('Zoom')} v={m.zoom || 1} min={1} max={4} step={0.02} on={v => setMedia({ zoom: v }, 'mz')} /><Range label={tr('Move sideways')} v={m.px || 0} min={-1} max={1} step={0.02} on={v => setMedia({ px: v }, 'mx')} /><Range label={tr('Move up and down')} v={m.py || 0} min={-1} max={1} step={0.02} on={v => setMedia({ py: v }, 'my')} />
      {m.kind === 'image' && <Pick label={tr('Camera movement')} v={m.move || 'none'} opts={pairs({ none: 'Still', zoomin: 'Slowly closer', zoomout: 'Slowly away', pan: 'From side to side' })} on={v => setMedia({ move: v })} />}
      <div className="vs-f"><span>{tr('Filter')}</span><div className="vs-chips">{pairs(FILTERS).map(([k, x]) => <Btn key={k} active={(m.filter || 'none') === k} on={() => setMedia({ filter: k })}>{tr(x[0])}</Btn>)}</div></div>
      <button type="button" className="vs-link" onClick={() => setScene({ media: null, dur: Math.min(8, sceneDur(s)) })}>{tr('Remove the photo or clip')}</button></>
      : <div className="vs-row"><Btn on={() => choose({ scene: cur })}>🖼️ {tr('Photo or clip on the whole page')}</Btn><Btn on={() => setTab('bg')}>🌈 {tr('Change background')}</Btn></div>}
    {cur > 0 && <><h3>{tr('How this page comes in')}</h3><div className="vs-chips">{pairs(TRANSITIONS).map(([k, n]) => <Btn key={k} active={s.trans.type === k} on={() => { setScene({ trans: { type: k, dur: s.trans.dur || 0.5 } }); seekIn(0.22) }}>{tr(n)}</Btn>)}</div>{s.trans.type !== 'none' && <Range label={tr('Transition length')} v={s.trans.dur || 0.5} min={0.2} max={2} step={0.1} unit="s" on={v => setScene({ trans: { ...s.trans, dur: v } }, 'td')} />}<button type="button" className="vs-link" onClick={() => edit(q => ({ ...q, scenes: q.scenes.map(x => ({ ...x, trans: { ...s.trans } })) }))}>{tr('Use on all pages')}</button></>}</>
}
function Trim({ f, m, set, seekIn }) {
  const bar = useRef(null), d = f.dur, go = side => e => { e.preventDefault(); const r = bar.current.getBoundingClientRect(), mv = ev => { const x = clamp((ev.clientX - r.left) / r.width, 0, 1) * d; if (side === 'in') { set({ in: Math.min(x, m.out - 0.2) }, 'trim'); seekIn(0.001) } else { const o = Math.max(x, m.in + 0.2); set({ out: o }, 'trim'); seekIn((o - m.in) / (m.speed || 1) - 0.03) } }; window.addEventListener('pointermove', mv); window.addEventListener('pointerup', () => window.removeEventListener('pointermove', mv), { once: true }) }
  return <div className="vs-f"><span>{tr('Trim: drag the two ends')}<b dir="ltr">{fmt(m.in)} – {fmt(m.out)}</b></span><div className="vs-trim" ref={bar} dir="ltr" style={{ backgroundImage: `url(${f.thumb})` }}><i style={{ left: 0, width: `${m.in / d * 100}%` }} /><i style={{ right: 0, width: `${(1 - m.out / d) * 100}%` }} /><b style={{ left: `${m.in / d * 100}%` }} onPointerDown={go('in')} role="slider" aria-label={tr('Start')} aria-valuenow={m.in} tabIndex={0} onKeyDown={e => { const k = { ArrowLeft: -0.1, ArrowRight: 0.1 }[e.key]; if (k) set({ in: clamp(m.in + k, 0, m.out - 0.2) }, 'trim') }} /><b style={{ left: `${m.out / d * 100}%` }} onPointerDown={go('out')} role="slider" aria-label={tr('End')} aria-valuenow={m.out} tabIndex={0} onKeyDown={e => { const k = { ArrowLeft: -0.1, ArrowRight: 0.1 }[e.key]; if (k) set({ out: clamp(m.out + k, m.in + 0.2, d) }, 'trim') }} /></div></div>
}

// ── saving ─────────────
function Save({ out, setOut, p, paid, icons, total, name }) {
  const [email, setEmail] = useState(''), [err, setErr] = useState(''), [q, setQ] = useState('1080'), ab = useRef(null), F = FORMATS[p.format], empty = p.scenes.some(s => (s.media && !s.media.src) || s.layers.some(l => l.type === 'media' && !l.src))
  const run = async clean => {
    setErr(''); setOut({ step: 'work', p: 0, clean }); ab.current = new AbortController(); track(clean ? 'studio-save-hd' : 'studio-save-free')
    let lock = null; try { lock = await navigator.wakeLock?.request('screen') } catch { /* fine without */ }
    try {
      await loadFonts(p); const { exportVideo } = await import('./exporter.js')
      const r = await exportVideo(p, { scale: clean && q === '1080' ? 1 : 2 / 3, env: { icons, rtl: RTL, watermark: clean ? null : SITE.mark }, signal: ab.current.signal, onProgress: x => setOut(o => o?.step === 'work' ? { ...o, p: x.p, phase: x.phase } : o) })
      const file = new File([r.blob], `${(name || 'video').replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'video'}.${r.ext}`, { type: r.blob.type }), url = URL.createObjectURL(file)
      setOut({ step: 'done', url, file, clean }); const a = document.createElement('a'); a.href = url; a.download = file.name; a.click()
    } catch (e) { if (e.message === 'stopped') setOut({ step: 'ask' }); else { console.error(e); setOut({ step: 'ask' }); setErr(e.message === 'no-encoder' ? tr('This browser cannot save video files. Please open this page in Chrome or Edge.') : tr('The video could not be saved. Close other tabs and try again, or choose 720p.')) } } finally { lock?.release?.().catch(() => {}) }
  }
  const pay = e => {
    e.preventDefault(); const w = window.open('about:blank', '_blank'); setErr('')
    SITE.pay(email.trim().toLowerCase()).then(url => { track('pack-videostudio'); if (w) w.location.href = url; else location.href = url; setErr(tr('Pay in the tab that just opened and come back here. The clean download opens by itself a few seconds after the payment.')) })
      .catch(e => { w?.close(); setErr(tr(e.message === 'email' ? 'Please check the email address.' : 'Something went wrong. Please try again.')) })
  }
  const canShare = out.file && navigator.canShare?.({ files: [out.file] })
  return <div className="vs-modal" role="dialog" aria-modal="true" aria-label={tr('Save video')}><div>
    {out.step !== 'work' && <button type="button" className="x" onClick={() => { if (out.url) URL.revokeObjectURL(out.url); setOut(null) }} aria-label={tr('Close')}>✕</button>}
    {out.step === 'ask' && <><h2>{tr('Save your video')}</h2><p className="vs-note">{fmt(total)} · {tr(F.name)} · MP4</p>
      {empty && <p className="vs-warn">⚠️ {tr('Some pictures in the template are still empty. Tap them to add your own.')}</p>}
      {total > MAX_SECONDS ? <p className="vs-warn">{tr('The video is longer than 10 minutes. Please cut it before saving.')}</p> : paid ? <><div className="vs-row">{[['1080', 'Full HD 1080p'], ['720', 'HD 720p']].map(([k, n]) => <Btn key={k} active={q === k} on={() => setQ(k)}>{n}</Btn>)}</div><button type="button" className="vs-save wide" onClick={() => run(true)}>⬇ {tr('Save without a watermark')}</button></>
        : <><div className="vs-two"><section><h3>{tr('Free')}</h3><p>{tr('720p with a watermark. As many videos as you like.')}</p><button type="button" className="vs-big alt" onClick={() => run(false)}>⬇ {tr('Save for free')}</button></section>
          <section className="pro"><h3>{tr('Clean Full HD')} · {SITE.price}</h3><p>{tr('No watermark, 1080p, unlimited videos for 30 days. One payment, no subscription.')}</p><form onSubmit={pay}>{SITE.email && <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder={tr('Your email (for the receipt)')} />}<button className="vs-save wide">{tr('Get the clean video')} · {SITE.price}</button></form></section></div></>}
      {err && <p className="vs-warn" role="alert">{err}</p>}</>}
    {out.step === 'work' && <><h2>{tr('Saving your video…')}</h2><progress max={1} value={out.phase === 'video' ? out.p : 0.01} /><p className="vs-note">{out.phase === 'video' ? `${Math.round(out.p * 100)}%` : tr('Preparing the sound…')} · {tr('Please keep this tab open.')}</p><button type="button" className="vs-big alt" onClick={() => ab.current.abort()}>{tr('Stop')}</button></>}
    {out.step === 'done' && <><h2>✅ {tr('Your video is ready')}</h2><video src={out.url} controls playsInline /><div className="vs-row"><a className="vs-save" href={out.url} download={out.file.name}>⬇ {tr('Download again')}</a>{canShare && <Btn on={() => navigator.share({ files: [out.file] }).catch(() => {})}>📲 {tr('Share')}</Btn>}{!out.clean && <Btn on={() => setOut({ step: 'ask' })}>✨ {tr('Remove the watermark')}</Btn>}</div></>}
  </div></div>
}
// Mono samples → WAV blob
function wav(x, rate) { const o = new DataView(new ArrayBuffer(44 + x.length * 2)), s = (a, t) => [...t].forEach((c, i) => o.setUint8(a + i, c.charCodeAt(0))); s(0, 'RIFF'); o.setUint32(4, 36 + x.length * 2, true); s(8, 'WAVEfmt '); o.setUint32(16, 16, true); o.setUint16(20, 1, true); o.setUint16(22, 1, true); o.setUint32(24, rate, true); o.setUint32(28, rate * 2, true); o.setUint16(32, 2, true); o.setUint16(34, 16, true); s(36, 'data'); o.setUint32(40, x.length * 2, true); for (let i = 0; i < x.length; i++) o.setInt16(44 + i * 2, clamp(x[i], -1, 1) * 32767, true); return new Blob([o], { type: 'audio/wav' }) }
