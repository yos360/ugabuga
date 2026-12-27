// /tools/photo-video — סרטון מתמונות (owner 16.12.2026): pick one of four ready designs, add photos, and they change
// on the beat of one of four original songs. Design like Canva (backgrounds, photo shapes, cut-paper letters,
// stickers, looping decorations), drag things on the screen, add narration (your own recording; ten ElevenLabs
// voices are built but hidden until the owner turns them on). The full preview is free with a watermark; the clean HD video costs 9.99 shekels.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import FreePaid from '../../components/ui/FreePaid'
import SEO from '../../components/ui/SEO'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import { W, H, BACKGROUNDS, SHAPES, DECOR, PALETTES, EMOJI, drawFrame, loadPhoto, hitTest, startCaptions, captionsFromText } from '../../tools/photovideo/engine'
import { TRACKS, trackById, renderTrack } from '../../tools/photovideo/music'
import { saveProject, loadProject, recordVideo, mixVoice } from '../../tools/photovideo/store'
import { VOICES } from '../../tools/photovideo/voices'
import { payVisitor } from '../../utils/payVisitor'

const PRICE = '9.99'
const DESIGNS = [
  { id: 'party', name: 'מסיבה צבעונית', emoji: '🎉', music: 'happy', beats: 2, design: { bg: 'emoji', palette: 'candy', shape: 'rounded', decor: 'stars', title: 'מזל טוב!', titleStyle: 'paper', transition: 'pop' }, demo: 'birthday' },
  { id: 'love', name: 'באהבה', emoji: '💖', music: 'love', beats: 4, design: { bg: 'split4', palette: 'love', shape: 'circle', decor: 'hearts', title: 'אוהבים אותך', titleStyle: 'paper', transition: 'fade' }, demo: 'bat-mitzvah' },
  { id: 'vintage', name: 'וינטג׳ וזיכרונות', emoji: '📼', music: 'vintage', beats: 4, design: { bg: 'mosaic', palette: 'vintage', shape: 'polaroid', decor: 'film', title: 'זוכרים?', titleStyle: 'paper', transition: 'slide', sepia: true }, demo: 'wedding' },
  { id: 'celebrate', name: 'חגיגה גדולה', emoji: '🥳', music: 'party', beats: 2, design: { bg: 'diagonal', palette: 'party', shape: 'full', decor: 'ring', title: 'חוגגים!', titleStyle: 'plain', transition: 'zoom' }, demo: 'bar-mitzvah' },
]
const DEMO_COUNT = { wedding: 8, 'bar-mitzvah': 8, 'bat-mitzvah': 6, birthday: 5 }
const NAMES = {
  bg: { solid: 'חלק', diagonal: 'באלכסון', split4: 'ארבעה ריבועים', stripes: 'פסים', mosaic: 'קוביות קטנות', emoji: 'אימוג׳ים', letters: 'אותיות מנייר' },
  shape: { full: 'מסך מלא', rounded: 'מלבן מעוגל', circle: 'עיגול', polaroid: 'פולרויד' },
  decor: { none: 'בלי', hearts: 'לבבות פועמים', ring: 'עיגול מסתובב', arrows: 'חצים', stars: 'נצנצים', film: 'סרט ישן' },
  music: { happy: 'שמח וקופצני', love: 'רגש ואהבה', party: 'מסיבה', vintage: 'וינטג׳ רגוע' },
  transition: { fade: 'דהייה', slide: 'החלקה', zoom: 'זום', pop: 'קפיצה' },
  palette: { candy: 'סוכריות', love: 'ורוד', vintage: 'וינטג׳', party: 'מסיבה', sea: 'ים', mono: 'לבן נקי' },
}
const okTok = t => /^[a-f0-9]{24}$/.test(String(t || ''))
const newId = () => Math.random().toString(36).slice(2, 12)
const chip = on => `min-h-[44px] rounded-xl border-2 px-3 py-1.5 font-bold ${on ? 'border-slate-800 bg-amber-200' : 'border-slate-200 bg-white'}`

export default function PhotoVideo() {
  const canvas = useRef(null), raf = useRef(0), audioEl = useRef(null)
  const [pick, setPick] = useState(DESIGNS[0])
  const [design, setDesign] = useState({ ...DESIGNS[0].design, stickers: [] })
  const [music, setMusic] = useState(DESIGNS[0].music), [beats, setBeats] = useState(DESIGNS[0].beats)
  const [blobs, setBlobs] = useState([]), [photos, setPhotos] = useState([]), [demo, setDemo] = useState([])
  const [tab, setTab] = useState('photos'), [playing, setPlaying] = useState(false), [t, setT] = useState(0)
  const [project, setProject] = useState(newId)
  const [order, setOrder] = useState(''), [paid, setPaid] = useState(false), [msg, setMsg] = useState(''), [busy, setBusy] = useState('')
  const [voiceBuf, setVoiceBuf] = useState(null), [voiceOn, setVoiceOn] = useState(false), [recording, setRecording] = useState(null)
  const [vText, setVText] = useState(''), [vId, setVId] = useState('liam')
  const drag = useRef(null)

  const shown = photos.length ? photos : demo
  const beat = 60 / trackById(music).bpm, slide = beat * beats
  // the video lasts for all the photos, and at least as long as the narration
  const dur = Math.max(6, shown.length * slide + 0.6, voiceBuf ? voiceBuf.duration + 1.6 : 0)
  const timing = useMemo(() => ({ slide, beat, dur }), [slide, beat, dur])

  // demo photos of the chosen design, until the visitor adds their own
  useEffect(() => {
    let live = true
    const n = DEMO_COUNT[pick.demo] || 5
    Promise.all(Array.from({ length: n }, (_, i) => fetch(`/studio-demo/${pick.demo}-${i + 1}.webp`).then(r => r.blob()).then(loadPhoto).catch(() => null)))
      .then(list => { if (live) setDemo(list.filter(Boolean)) })
    return () => { live = false }
  }, [pick])

  // back from the payment page: restore the project and check the payment
  useEffect(() => {
    fetch('/api/voice').then(r => r.json()).then(j => setVoiceOn(Boolean(j?.enabled))).catch(() => {})
    const o = new URLSearchParams(location.search).get('paid')
    loadProject().then(async p => {
      if (!p) return
      setProject(p.project); setDesign(p.design); setMusic(p.music); setBeats(p.beats); setPick(DESIGNS.find(d => d.id === p.pick) || DESIGNS[0])
      setBlobs(p.blobs || []); setPhotos(await Promise.all((p.blobs || []).map(loadPhoto)))
      if (p.order) setOrder(p.order)
      if (p.paid) setPaid(true)
    })
    if (okTok(o)) {
      setOrder(o); setMsg('⏳ מאשרים את התשלום…')
      let n = 0
      const check = () => fetch(`/api/pay?o=${o}`).then(r => r.json()).then(j => {
        if (j?.status === 'paid' && j.pack === 'video') { setPaid(true); setMsg('✅ שולם! עכשיו אפשר להוריד את הסרטון בלי סימן מים, ולהוסיף קריינות.'); return }
        if (++n < 20) setTimeout(check, 3000); else setMsg('התשלום עוד לא אושר. אם חויבתם, כתבו לנו ונפתח לכם מיד.')
      }).catch(() => {})
      check()
    }
  }, [])
  useEffect(() => { if (order || paid) loadProject().then(p => p && saveProject({ ...p, order, paid })) }, [order, paid])

  // drawing loop
  const paint = useCallback((time, clean) => {
    const g = canvas.current?.getContext('2d'); if (!g) return
    drawFrame(g, time, design, shown, timing, { rtl: true, watermark: clean ? null : 'עוגה בוגה · תצוגה מקדימה' })
  }, [design, shown, timing])
  useEffect(() => {
    if (!playing) { paint(t, paid); return }
    const a = audioEl.current, start = performance.now() - t * 1000
    const loop = () => {
      const now = a && !a.paused ? a.currentTime : (performance.now() - start) / 1000
      if (now >= dur) { setPlaying(false); setT(0); a?.pause(); return }
      paint(now, paid); setT(now); raf.current = requestAnimationFrame(loop)
    }
    raf.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf.current)
  }, [playing, paint, dur]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!playing) paint(t, paid) }, [paint, paid]) // eslint-disable-line react-hooks/exhaustive-deps

  // the soundtrack for the preview
  const audioFor = useCallback(async () => mixVoice(await renderTrack(music, dur), voiceBuf), [music, dur, voiceBuf])
  const play = async () => {
    if (playing) { setPlaying(false); audioEl.current?.pause(); return }
    setBusy('מכינים את המוזיקה…')
    const buf = await audioFor(); setBusy('')
    const url = URL.createObjectURL(wav(buf))
    if (audioEl.current) audioEl.current.pause()
    audioEl.current = new Audio(url); audioEl.current.currentTime = t; audioEl.current.play().catch(() => {})
    setPlaying(true)
  }

  const choose = d => { setPick(d); setDesign({ ...d.design, stickers: design.stickers }); setMusic(d.music); setBeats(d.beats); setT(0); setPlaying(false); audioEl.current?.pause() }
  const set = (k, v) => setDesign(x => ({ ...x, [k]: v }))
  const addFiles = async files => {
    const list = [...files].filter(f => f.type.startsWith('image/')).slice(0, 60 - blobs.length)
    setBusy('טוענים תמונות…')
    const bm = await Promise.all(list.map(loadPhoto)); setBusy('')
    setBlobs(b => [...b, ...list]); setPhotos(p => [...p, ...bm])
  }
  const move = (i, d) => { const j = i + d; if (j < 0 || j >= photos.length) return; const sw = a => { const n = [...a];[n[i], n[j]] = [n[j], n[i]]; return n }; setPhotos(sw); setBlobs(sw) }
  const remove = i => { setPhotos(p => p.filter((_, k) => k !== i)); setBlobs(b => b.filter((_, k) => k !== i)) }

  // dragging stickers and the title on the preview
  const point = e => { const r = canvas.current.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height } }
  const down = e => { const p = point(e), h = hitTest(design, p.x, p.y); if (h) { drag.current = h; e.currentTarget.setPointerCapture(e.pointerId) } }
  const moveP = e => {
    if (!drag.current) return
    const p = point(e)
    if (drag.current.kind === 'title') set('titleY', Math.max(0.05, Math.min(0.95, p.y)))
    else setDesign(x => ({ ...x, stickers: x.stickers.map((s, i) => i === drag.current.i ? { ...s, x: p.x, y: p.y } : s) }))
  }
  const up = () => { drag.current = null }

  // narration: own recording (free) or a voice after paying
  const record = async () => {
    if (recording) { recording.stop(); return }
    try {
      const st = await navigator.mediaDevices.getUserMedia({ audio: true }), mr = new MediaRecorder(st), parts = []
      const live = startCaptions('he-IL')
      mr.ondataavailable = e => parts.push(e.data)
      mr.onstop = async () => {
        st.getTracks().forEach(x => x.stop()); setRecording(null); setVoiceBuf(await decode(new Blob(parts)))
        const caps = live ? await live.stop() : []
        set('captions', caps)
        setMsg(caps.length ? '🎙️ ההקלטה והכתוביות נוספו לסרטון. אפשר לתקן כל משפט למטה.' : live ? '🎙️ ההקלטה נוספה. לא זיהינו מילים לכתוביות, אפשר להוסיף אותן ידנית.' : '🎙️ ההקלטה נוספה. כתוביות אוטומטיות עובדות בכרום.')
      }
      mr.start(); setRecording(mr)
    } catch { setMsg('לא קיבלנו גישה למיקרופון.') }
  }
  const makeVoice = async () => {
    setBusy('מייצרים קריינות…'); setMsg('')
    const r = await fetch('/api/voice', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ o: order, text: vText, voice: vId }) }).catch(() => null)
    setBusy('')
    if (!r?.ok) { setMsg(r?.status === 429 ? 'הגעתם למספר הקריינויות לסרטון הזה.' : 'הקריינות לא הצליחה. נסו שוב בעוד רגע.'); return }
    const vb = await decode(await r.blob()); setVoiceBuf(vb); set('captions', captionsFromText(vText, vb.duration)); setMsg(`🎙️ הקריינות והכתוביות נוספו. נשארו ${r.headers.get('x-takes-left')} ניסיונות.`)
  }

  const pay = async () => {
    if (!photos.length) { setMsg('קודם מוסיפים את התמונות שלכם 🙂'); setTab('photos'); return }
    setBusy('שומרים את הסרטון ופותחים את התשלום…')
    await saveProject({ project, pick: pick.id, design, music, beats, blobs })
    const j = await fetch('/api/pay', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ vid: payVisitor(), pack: 'video', meta: project }) }).then(r => r.json()).catch(() => null)
    if (j?.url) { location.href = j.url; return }
    setBusy(''); setMsg('משהו לא עבד. נסו שוב בעוד רגע.')
  }
  const download = async () => {
    setPlaying(false); audioEl.current?.pause()
    setBusy('מכינים את המוזיקה…')
    const buf = await audioFor()
    const off = document.createElement('canvas'); off.width = W; off.height = H
    const g = off.getContext('2d')
    try {
      const { blob, ext } = await recordVideo(off, time => drawFrame(g, time, design, photos, timing, { rtl: true }), buf, dur, p => setBusy(`מקליטים את הסרטון… ${Math.round(p * 100)}%`))
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `סרטון-עוגה-בוגה.${ext}`; a.click()
      setMsg('✅ הסרטון ירד. אפשר לשלוח אותו בוואטסאפ.')
    } catch { setMsg('הדפדפן הזה לא מצליח לשמור סרטון. נסו בכרום.') }
    setBusy('')
  }

  const tabs = [['photos', '🖼️ תמונות'], ['design', '🎨 עיצוב'], ['music', '🎵 מוזיקה'], ['decor', '✨ קישוטים'], ['voice', '🎙️ קריינות']]
  return <div dir="rtl" className="mx-auto max-w-5xl px-4 py-6">
    <SEO title="סרטון מתמונות עם מוזיקה — מכינים בטלפון בדקה" description="מכינים סרטון מתמונות עם מוזיקה מקורית: ארבעה עיצובים מוכנים, התמונות מתחלפות לפי הקצב, רקעים, מדבקות, אותיות מנייר וקריינות. תצוגה מלאה בחינם, הורדה ב־9.99 ₪." path="/tools/photo-video" />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'כלים', href: '/tools' }, { label: 'סרטון מתמונות' }]} />
    <h1 className="text-4xl font-black">🎬 סרטון מתמונות עם מוזיקה</h1>
    <p className="mt-2 text-lg">בוחרים עיצוב, מוסיפים תמונות, והן מתחלפות בדיוק לפי הקצב. התמונות נשארות אצלכם בטלפון.</p>
    <p className="mt-2 font-bold">רוצים סרט ארוך לאירוע, עם פתיח ותלת־ממד? <Link to="/tools/memory-movie" className="underline">מכינים מונטאז׳ או מצגת לאירוע</Link>.</p>
    <p className="mt-2 font-bold">רוצים לערוך גם סרטונים, או להתחיל מתבנית מוכנה? <Link to="/tools/video-maker" className="underline">פותחים את סטודיו הווידאו</Link></p>
    <FreePaid id="video" />
    <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">{DESIGNS.map(d => <button key={d.id} type="button" onClick={() => choose(d)} className={chip(pick.id === d.id)}><span className="text-2xl">{d.emoji}</span> {d.name}</button>)}</div>
    <div className="mt-5 grid gap-5 md:grid-cols-[minmax(0,340px)_1fr]">
      <div className="md:sticky md:top-20 md:self-start">
        <canvas ref={canvas} width={W} height={H} onPointerDown={down} onPointerMove={moveP} onPointerUp={up} className="mx-auto block w-full max-w-[340px] touch-none rounded-3xl bg-black shadow-xl" style={{ aspectRatio: '9 / 16' }} aria-label="תצוגה מקדימה של הסרטון" />
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={play} className={chip(false)}>{playing ? '⏸ עצירה' : '▶ ניגון'}</button>
          {paid ? <button type="button" onClick={download} disabled={Boolean(busy)} className="min-h-[44px] rounded-xl border-2 border-slate-800 bg-emerald-500 px-4 font-black text-white disabled:opacity-60">⬇️ הורדת הסרטון</button>
            : <button type="button" onClick={pay} disabled={Boolean(busy)} className="min-h-[44px] rounded-xl border-2 border-slate-800 bg-orange-500 px-4 font-black text-white disabled:opacity-60">⬇️ להוריד בלי סימן מים · {PRICE} ₪</button>}
        </div>
        <p className="mt-2 text-center text-sm text-slate-600">{Math.round(dur)} שניות · גוררים את הכותרת והמדבקות עם האצבע</p>
        {(busy || msg) && <p role="status" className="mt-2 rounded-xl bg-amber-50 p-2 text-center font-bold">{busy || msg}</p>}
      </div>
      <div>
        <div className="flex flex-wrap gap-2" role="tablist">{tabs.map(([id, l]) => <button key={id} role="tab" aria-selected={tab === id} type="button" onClick={() => setTab(id)} className={chip(tab === id)}>{l}</button>)}</div>
        <div className="mt-4 rounded-2xl border-2 border-slate-200 bg-white p-4">
          {tab === 'photos' && <>
            <label className="block cursor-pointer rounded-2xl border-2 border-dashed border-slate-400 p-6 text-center font-bold">➕ להוסיף תמונות (עד 60)<input type="file" accept="image/*" multiple className="sr-only" onChange={e => addFiles(e.target.files)} /></label>
            {!photos.length && <p className="mt-2 text-sm text-slate-600">עד שתוסיפו תמונות, רואים תמונות לדוגמה.</p>}
            <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">{blobs.map((b, i) => <Thumb key={i} blob={b} n={i + 1} onLeft={() => move(i, 1)} onRight={() => move(i, -1)} onDel={() => remove(i)} />)}</div>
          </>}
          {tab === 'design' && <>
            <Row label="כותרת"><input value={design.title} maxLength={24} onChange={e => set('title', e.target.value)} className="w-full rounded-xl border-2 border-slate-300 p-2 text-lg" /></Row>
            <Row label="סגנון הכותרת">{[['paper', 'אותיות מנייר'], ['plain', 'כתב רגיל']].map(([k, l]) => <button key={k} type="button" onClick={() => set('titleStyle', k)} className={chip(design.titleStyle === k)}>{l}</button>)}</Row>
            <Row label="רקע">{BACKGROUNDS.map(k => <button key={k} type="button" onClick={() => set('bg', k)} className={chip(design.bg === k)}>{NAMES.bg[k]}</button>)}</Row>
            <Row label="צבעים">{Object.keys(PALETTES).map(k => <button key={k} type="button" onClick={() => set('palette', k)} className={chip(design.palette === k)}><span className="inline-flex align-middle">{PALETTES[k].slice(0, 4).map(c => <i key={c} className="inline-block h-4 w-4 rounded-full border" style={{ background: c }} />)}</span> {NAMES.palette[k]}</button>)}</Row>
            <Row label="צורת התמונה">{SHAPES.map(k => <button key={k} type="button" onClick={() => set('shape', k)} className={chip(design.shape === k)}>{NAMES.shape[k]}</button>)}</Row>
            <Row label="מעבר בין תמונות">{Object.keys(NAMES.transition).map(k => <button key={k} type="button" onClick={() => set('transition', k)} className={chip(design.transition === k)}>{NAMES.transition[k]}</button>)}</Row>
            <Row label="גוון"><button type="button" onClick={() => set('sepia', !design.sepia)} className={chip(design.sepia)}>📼 גוון ישן</button></Row>
          </>}
          {tab === 'music' && <>
            <Row label="שיר (מוזיקה מקורית שלנו)">{TRACKS.map(tr => <button key={tr.id} type="button" onClick={() => { setMusic(tr.id); setPlaying(false); audioEl.current?.pause() }} className={chip(music === tr.id)}>{NAMES.music[tr.id]}</button>)}</Row>
            <Row label="כמה מהר מתחלפות התמונות">{[[1, 'כל פעימה'], [2, 'כל שתי פעימות'], [4, 'כל תיבה']].map(([k, l]) => <button key={k} type="button" onClick={() => setBeats(k)} className={chip(beats === k)}>{l}</button>)}</Row>
          </>}
          {tab === 'decor' && <>
            <Row label="אנימציה לאורך כל הסרטון">{DECOR.map(k => <button key={k} type="button" onClick={() => set('decor', k)} className={chip(design.decor === k)}>{NAMES.decor[k]}</button>)}</Row>
            <Row label="מדבקות (לוחצים כדי להוסיף, גוררים על המסך)"><div className="flex flex-wrap gap-1">{EMOJI.map(ch => <button key={ch} type="button" onClick={() => set('stickers', [...design.stickers, { ch, x: 0.2 + Math.random() * 0.6, y: 0.75 + Math.random() * 0.15, s: 1 }])} className="h-12 w-12 rounded-xl border-2 border-slate-200 text-2xl">{ch}</button>)}</div></Row>
            {design.stickers.length > 0 && <button type="button" onClick={() => set('stickers', design.stickers.slice(0, -1))} className="mt-2 text-sm underline">להסיר את המדבקה האחרונה</button>}
          </>}
          {tab === 'voice' && <>
            <Row label="מקליטים ברכה בקול שלכם"><button type="button" onClick={record} className={chip(Boolean(recording))}>{recording ? '⏹️ לעצור הקלטה' : '🎙️ להקליט ברכה'}</button>{voiceBuf && <button type="button" onClick={() => { setVoiceBuf(null); set('captions', []) }} className="text-sm underline">להסיר קריינות</button>}</Row>
            <p className="-mt-2 mb-4 text-sm text-slate-600">מדברים לטלפון, והמילים נכתבות לבד ככתוביות על הסרטון (בכרום).</p>
            {(design.captions || []).length > 0 && <Row label="כתוביות (אפשר לתקן)"><div className="grid w-full gap-2">{design.captions.map((c, i) => <div key={i} className="flex gap-2">
              <input value={c.text} onChange={e => set('captions', design.captions.map((x, k) => k === i ? { ...x, text: e.target.value } : x))} className="min-w-0 flex-1 rounded-xl border-2 border-slate-300 p-2" aria-label={`כתובית ${i + 1}`} />
              <button type="button" onClick={() => set('captions', design.captions.filter((_, k) => k !== i))} aria-label="למחוק כתובית">🗑️</button>
            </div>)}</div></Row>}
            {/* Owner 17.12.2026: no Hebrew narrator voices for now. The ElevenLabs path (voiceOn + /api/voice) stays ready. */}
            {voiceOn && paid && <Row label="קריין מקצועי">
              <textarea value={vText} onChange={e => setVText(e.target.value)} maxLength={600} rows={3} placeholder="מה הקריין יגיד?" className="w-full rounded-xl border-2 border-slate-300 p-2" />
              <select value={vId} onChange={e => setVId(e.target.value)} className="mt-2 w-full rounded-xl border-2 border-slate-300 p-2">{VOICES.map(v => <option key={v.id} value={v.id}>{v.g === 'm' ? '👨' : '👩'} {v.he}</option>)}</select>
              <button type="button" onClick={makeVoice} disabled={!vText.trim() || Boolean(busy)} className="mt-2 min-h-[44px] rounded-xl border-2 border-slate-800 bg-amber-300 px-4 font-black disabled:opacity-50">🎙️ ליצור קריינות</button>
            </Row>}
          </>}
        </div>
        <section className="mt-6 text-slate-700">
          <h2 className="text-2xl font-black">איך זה עובד</h2>
          <ol className="mt-2 list-decimal space-y-1 ps-6">
            <li>בוחרים אחד מארבעת העיצובים המוכנים.</li>
            <li>מוסיפים תמונות מהטלפון. הן לא עולות לשום מקום.</li>
            <li>משנים מה שרוצים: רקע, צבעים, צורת תמונה, מדבקות, שיר וקריינות.</li>
            <li>רואים את כל הסרטון בחינם, עם סימן מים.</li>
            <li>מורידים סרטון נקי באיכות גבוהה ב־{PRICE} ₪, תשלום אחד.</li>
          </ol>
        </section>
      </div>
    </div>
  </div>
}

function Row({ label, children }) { return <div className="mb-4"><p className="mb-2 font-bold">{label}</p><div className="flex flex-wrap items-center gap-2">{children}</div></div> }
function Thumb({ blob, n, onLeft, onRight, onDel }) {
  const url = useMemo(() => URL.createObjectURL(blob), [blob])
  useEffect(() => () => URL.revokeObjectURL(url), [url])
  return <div className="relative overflow-hidden rounded-xl border-2 border-slate-200">
    <img src={url} alt={`תמונה ${n}`} className="aspect-square w-full object-cover" />
    <span className="absolute right-1 top-1 rounded-full bg-white/90 px-2 text-xs font-bold">{n}</span>
    <div className="absolute inset-x-0 bottom-0 flex justify-between bg-white/90 text-lg">
      <button type="button" onClick={onRight} aria-label="להקדים">→</button><button type="button" onClick={onDel} aria-label="למחוק">🗑️</button><button type="button" onClick={onLeft} aria-label="לאחר">←</button>
    </div>
  </div>
}
async function decode(blob) { const ac = new AudioContext(); try { return await ac.decodeAudioData(await blob.arrayBuffer()) } finally { ac.close() } }
// AudioBuffer → WAV blob, for the preview player
function wav(buf) {
  const ch = 2, sr = buf.sampleRate, len = buf.length, out = new DataView(new ArrayBuffer(44 + len * ch * 2))
  const s = (o, t) => [...t].forEach((c, i) => out.setUint8(o + i, c.charCodeAt(0)))
  s(0, 'RIFF'); out.setUint32(4, 36 + len * ch * 2, true); s(8, 'WAVEfmt '); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, ch, true)
  out.setUint32(24, sr, true); out.setUint32(28, sr * ch * 2, true); out.setUint16(32, ch * 2, true); out.setUint16(34, 16, true); s(36, 'data'); out.setUint32(40, len * ch * 2, true)
  const L = buf.getChannelData(0), R = buf.getChannelData(Math.min(1, buf.numberOfChannels - 1))
  for (let i = 0, o = 44; i < len; i++) for (const d of [L, R]) { out.setInt16(o, Math.max(-1, Math.min(1, d[i])) * 32767, true); o += 2 }
  return new Blob([out], { type: 'audio/wav' })
}
