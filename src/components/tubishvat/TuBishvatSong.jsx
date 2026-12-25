import { useEffect, useRef, useState } from 'react'
import { SONG, SONG_TITLE, songSchedule } from '../../data/tuBishvatPack'

const BEAT = { slow: 0.75, normal: 0.52 }

// The song on the Tu BiShvat hub: a small music box made in the browser, and each line lights up when it is sung.
export default function TuBishvatSong({ onPrint }) {
  const [now, setNow] = useState(null), [speed, setSpeed] = useState('normal'), [failed, setFailed] = useState(false)
  const run = useRef(null)
  const stop = () => { const r = run.current; run.current = null; if (r) { r.timers.forEach(clearTimeout); r.ctx.close().catch(() => {}) } setNow(null) }
  useEffect(() => () => { const r = run.current; run.current = null; if (r) { r.timers.forEach(clearTimeout); r.ctx.close().catch(() => {}) } }, [])
  function play() {
    stop()
    const Ctx = window.AudioContext || window.webkitAudioContext
    if (!Ctx) { setFailed(true); return }
    const ctx = new Ctx(), beat = BEAT[speed], { notes, cues, beats } = songSchedule(), t0 = ctx.currentTime + 0.15
    ctx.resume?.()
    for (const n of notes) for (const [mul, vol] of [[2, 0.16], [4, 0.04]]) {
      const osc = ctx.createOscillator(), gain = ctx.createGain(), at = t0 + n.at * beat, len = n.beats * beat + 0.35
      osc.type = 'sine'; osc.frequency.value = n.f * mul
      gain.gain.setValueAtTime(0, at); gain.gain.linearRampToValueAtTime(vol, at + 0.012); gain.gain.exponentialRampToValueAtTime(0.0008, at + len)
      osc.connect(gain).connect(ctx.destination); osc.start(at); osc.stop(at + len)
    }
    const timers = cues.map(c => setTimeout(() => setNow(c), 150 + c.at * beat * 1000))
    timers.push(setTimeout(stop, 700 + beats * beat * 1000))
    run.current = { ctx, timers }
    setNow(cues[0])
  }
  return (
    <section id="song" aria-labelledby="tb-song" className="mb-10 scroll-mt-24 rounded-3xl border-2 border-[var(--border)] bg-pink-50 p-5">
      <h2 id="tb-song" className="text-2xl font-bold">🎵 שיר לט״ו בשבט: {SONG_TITLE}</h2>
      <p className="mt-1">שיר קצר שכתבנו למנגינה של ״אחינו יעקב״. שרים כל שורה פעמיים. לחצו על הנגינה, והשורה ששרים עכשיו תואר.</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" onClick={now ? stop : play} className="min-h-[48px] rounded-2xl bg-pink-700 px-6 text-lg font-bold text-white">{now ? '⏹️ עצירה' : '▶️ לנגן ולשיר'}</button>
        <button type="button" aria-pressed={speed === 'slow'} disabled={!!now} onClick={() => setSpeed(s => s === 'slow' ? 'normal' : 'slow')} className={`min-h-[48px] rounded-2xl border-2 border-slate-800 px-4 font-bold disabled:opacity-50 ${speed === 'slow' ? 'bg-pink-200' : 'bg-white'}`}>🐢 לאט</button>
        <button type="button" onClick={onPrint} className="min-h-[48px] rounded-2xl border-2 border-slate-800 bg-white px-4 font-bold">🖨️ דף השיר</button>
      </div>
      {failed && <p role="alert" className="mt-2 font-bold">הדפדפן הזה לא מנגן. אפשר לשיר לפי המילים.</p>}
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {SONG.map((v, i) => <div key={v.move} className="rounded-2xl border-2 border-[var(--border)] bg-white p-4">
          {v.lines.map((l, j) => <p key={l.t} className={`rounded-lg px-2 py-0.5 text-xl leading-relaxed ${now?.verse === i && now?.line === j ? 'bg-yellow-200 font-bold' : ''}`}>{l.t}</p>)}
          <p className="mt-2 border-t border-slate-200 pt-2 text-base text-[var(--muted-foreground)]">🙌 {v.move}</p>
        </div>)}
      </div>
    </section>
  )
}
