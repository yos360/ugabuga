import { useEffect, useRef, useState } from 'react'
import { codeOf, isRight, codeMatches, lockCards } from '../../utils/escapeLock'

// Shared parts of the holiday escape rooms (Hanukkah, Tu BiShvat): the lock, the projector mode with
// teacher controls, and the print kit (host page, station cards, lock sheet, fold-over paper lock).
// theme = { emoji, forHoliday, ink, StationArt, story: { intro, finale }, intro: { title, visual, label }, prize, found, wrong }.

// The lock with one box per station, digits left to right like every number.
export function LockBoxes({ track, digits = [], big }) {
  const size = big ? 'h-20 w-16 text-5xl' : 'h-12 w-10 text-2xl'
  return <div dir="ltr" className="flex flex-wrap items-end justify-center gap-2">
    {track.stations.map((s, i) => <div key={s.id} className="flex flex-col items-center">
      <span className={big ? 'text-3xl' : 'text-xl'} aria-hidden="true">{s.icon}</span>
      <span className={`flex ${size} items-center justify-center rounded-xl border-4 border-yellow-400 bg-white font-black text-slate-900`}>{digits[i] ?? ''}</span>
      <span className="text-xs font-bold opacity-80">{i + 1}</span>
    </div>)}
  </div>
}

// ── Projector mode ──────────────────────────────────────────────────────────
export function Projector({ theme, track, onClose }) {
  const { StationArt } = theme
  const n = track.stations.length
  const [step, setStep] = useState(-1) // -1 intro, 0..n-1 stations, n lock, n+1 done
  const [found, setFound] = useState([])
  const [hints, setHints] = useState(0)
  const [value, setValue] = useState('')
  const [state, setState] = useState(null)
  const [secs, setSecs] = useState(0)
  const box = useRef(null)
  useEffect(() => {
    const t = setInterval(() => setSecs(s => (step > n ? s : s + 1)), 1000)
    return () => clearInterval(t)
  }, [step, n])
  useEffect(() => {
    const el = box.current
    try { el?.requestFullscreen?.()?.catch?.(() => {}) } catch { /* fullscreen is optional */ }
    const onKey = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      try { if (document.fullscreenElement) document.exitFullscreen() } catch { /* ignore */ }
    }
  }, [onClose])
  const go = to => { setStep(to); setHints(0); setValue(''); setState(null) }
  const s = track.stations[step]
  const reveal = () => { setFound(f => { const c = [...f]; c[step] = s.answer; return c }); setState('right') }
  const check = e => {
    e.preventDefault()
    if (step === n) { setState(codeMatches(track, value) ? 'right' : 'wrong'); if (codeMatches(track, value)) go(n + 1); return }
    if (isRight(s, value)) reveal(); else setState('wrong')
  }
  const mm = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`
  const btn = 'min-h-[56px] rounded-2xl px-6 text-xl font-bold'
  return <div ref={box} role="dialog" aria-modal="true" aria-label={`חדר בריחה ${theme.forHoliday} — מצב מקרן`} className="fixed inset-0 z-[1000] overflow-auto bg-slate-900 text-white" dir="rtl">
    <div className="mx-auto flex min-h-full max-w-5xl flex-col gap-4 p-4 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xl font-bold">{theme.emoji} חדר בריחה {theme.forHoliday} · {track.label}</span>
        <span className="rounded-xl bg-white/10 px-3 py-1 font-mono text-2xl" aria-label="זמן שעבר">⏱️ {mm}</span>
        <button type="button" onClick={onClose} className="min-h-[44px] rounded-xl bg-white/15 px-4 font-bold">✕ יציאה</button>
      </div>
      {step >= 0 && step <= n && <LockBoxes track={track} digits={found} big />}

      {step === -1 && <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
        <div className="w-full max-w-xl rounded-3xl bg-white p-4"><StationArt visual={theme.intro.visual} label={theme.intro.label} /></div>
        <h2 className="text-4xl font-black sm:text-5xl">{theme.intro.title}</h2>
        <p className="max-w-3xl text-2xl leading-relaxed sm:text-3xl">{theme.story.intro}</p>
        <p className="text-xl opacity-80">{n} תחנות · כל תחנה נותנת ספרה אחת של הקוד</p>
        <button type="button" onClick={() => go(0)} className={`${btn} bg-yellow-400 text-slate-900`}>מתחילים! ←</button>
      </div>}

      {s && <div className="flex flex-1 flex-col gap-4">
        <h2 className="text-center text-4xl font-black">{s.icon} תחנה {step + 1}: {s.title}</h2>
        <div className="mx-auto h-56 w-full max-w-2xl rounded-3xl bg-white p-3 sm:h-72"><StationArt visual={s.visual} label={s.title} /></div>
        <p className="text-center text-2xl leading-relaxed sm:text-3xl">{s.story}</p>
        <p className="text-center text-3xl font-black text-yellow-300 sm:text-4xl">{s.question}</p>
        {hints > 0 && <ul className="mx-auto max-w-3xl space-y-1 text-center text-xl text-sky-200">{s.hints.slice(0, hints).map(h => <li key={h}>💡 {h}</li>)}</ul>}
        {found[step] === undefined ? <form onSubmit={check} className="flex flex-wrap items-center justify-center gap-3">
          <input value={value} onChange={e => { setValue(e.target.value); setState(null) }} inputMode="numeric" aria-label="התשובה של הכיתה" className="h-16 w-36 rounded-2xl border-4 border-yellow-400 bg-white text-center text-4xl font-black text-slate-900" />
          <button type="submit" className={`${btn} bg-green-500 text-slate-900`}>בדיקה</button>
          {hints < s.hints.length && <button type="button" onClick={() => setHints(h => h + 1)} className={`${btn} bg-sky-500 text-slate-900`}>💡 רמז</button>}
          <button type="button" onClick={reveal} className={`${btn} bg-white/15`}>הצגת התשובה</button>
        </form> : <div className="text-center">
          <p className="text-3xl font-black text-green-300">✅ נכון! הספרה {s.answer} נכנסת למנעול.</p>
          <p className="mt-1 text-xl opacity-90">{s.solution}</p>
          <button type="button" onClick={() => go(step + 1)} className={`${btn} mt-4 bg-yellow-400 text-slate-900`}>{step + 1 < n ? 'לתחנה הבאה ←' : 'אל המנעול ←'}</button>
        </div>}
        <p aria-live="polite" className="min-h-[2rem] text-center text-2xl font-bold text-red-300">{state === 'wrong' && 'עוד לא… נסו שוב או בקשו רמז.'}</p>
      </div>}

      {step === n && <form onSubmit={check} className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
        <h2 className="text-4xl font-black">🔒 המנעול</h2>
        <p className="max-w-3xl text-2xl">כתבו את הספרות לפי סדר התחנות, משמאל לימין — כמו שכותבים מספר.</p>
        <input value={value} onChange={e => { setValue(e.target.value); setState(null) }} inputMode="numeric" dir="ltr" aria-label="הקוד של המנעול" className="h-20 w-72 rounded-2xl border-4 border-yellow-400 bg-white text-center text-5xl font-black tracking-[0.3em] text-slate-900" />
        <button type="submit" className={`${btn} bg-green-500 text-slate-900`}>פותחים את התיבה 🔓</button>
        <p aria-live="polite" className="min-h-[2rem] text-2xl font-bold text-red-300">{state === 'wrong' && 'התיבה עדיין נעולה. בדקו את סדר הספרות.'}</p>
      </form>}

      {step > n && <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
        <div className="text-8xl" aria-hidden="true">🎉{theme.emoji}🎉</div>
        <h2 className="text-5xl font-black text-yellow-300">התיבה נפתחה!</h2>
        <p className="max-w-3xl text-2xl leading-relaxed sm:text-3xl">{theme.story.finale}</p>
        <p className="text-2xl">הקוד: <bdi dir="ltr" className="font-black">{codeOf(track)}</bdi> · הזמן שלכם: <b>{mm}</b></p>
        <div className="flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => { setFound([]); setSecs(0); go(-1) }} className={`${btn} bg-white/15`}>משחקים שוב</button>
          <button type="button" onClick={onClose} className={`${btn} bg-yellow-400 text-slate-900`}>סיום</button>
        </div>
      </div>}

      {step >= 0 && step <= n && <div className="flex justify-between">
        <button type="button" onClick={() => go(step - 1)} className="min-h-[44px] rounded-xl bg-white/10 px-4 font-bold">→ הקודם</button>
        {step < n && found[step] === undefined && <button type="button" onClick={() => go(step + 1)} className="min-h-[44px] rounded-xl bg-white/10 px-4 font-bold">דילוג ←</button>}
      </div>}
    </div>
  </div>
}

// ── Print kit ───────────────────────────────────────────────────────────────
const cardStyle = { fontFamily: 'Heebo, Arial, sans-serif', alignItems: 'stretch', textAlign: 'center' }
export function PrintKit({ theme, track }) {
  const { StationArt } = theme
  const code = codeOf(track), cards = lockCards(track)
  return <>
    <article className="buga-flow" style={{ fontFamily: 'Heebo, Arial, sans-serif' }}>
      <h2 style={{ fontSize: 24, margin: '0 0 4px' }}>{theme.emoji} חדר בריחה {theme.forHoliday} — דף למורה ולמנחה</h2>
      <p style={{ margin: '0 0 8px', fontSize: 14 }}>{track.label} · {track.ages} · {track.duration} · {track.stations.length} תחנות</p>
      <p style={{ margin: '0 0 8px', fontSize: 14 }}><b>מקריאים בפתיחה:</b> {theme.story.intro}</p>
      <h3 style={{ fontSize: 16, margin: '8px 0 2px' }}>הכנה (10 דקות)</h3>
      <ol style={{ margin: '0 0 6px', paddingRight: 20, fontSize: 13.5, listStyle: 'decimal' }}>
        <li>מדפיסים את כרטיסי התחנות ותולים או מחביאים אותם בכיתה, כל אחד במקום אחר.</li>
        <li>מדפיסים דף מנעול לכל קבוצה (שני דפים בעמוד). בכל ריבוע כותבים את הספרה של התחנה.</li>
        <li>מנעול מנייר: גוזרים את 6 כרטיסי הקוד, מקפלים בכל כרטיס את הכנף על ההודעה ומדביקים בסלוטייפ. בכרטיס הנכון (הקוד <bdi dir="ltr"><b>{code}</b></bdi>) כותבים איפה מחכה הפרס.</li>
        <li>הכלל: כל קבוצה פותחת רק כרטיס אחד! קבוצה שפתחה כרטיס לא נכון מחכה דקה, בודקת שוב ומנסה עוד פעם. אפשר גם להשתמש בקופסה עם מנעול קוד אמיתי.</li>
        <li>{theme.prize}</li>
      </ol>
      <h3 style={{ fontSize: 16, margin: '8px 0 4px' }}>תשובות (למורה בלבד) · הקוד: <bdi dir="ltr">{code}</bdi></h3>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
        <thead><tr style={{ borderBottom: '2px solid #111' }}><th style={{ textAlign: 'right', padding: 4 }}>תחנה</th><th style={{ textAlign: 'right', padding: 4, whiteSpace: 'nowrap' }}>ספרה</th><th style={{ textAlign: 'right', padding: 4 }}>פתרון ורמז</th></tr></thead>
        <tbody>{track.stations.map((s, i) => <tr key={s.id} style={{ borderBottom: '1px solid #ccc' }}>
          <td style={{ padding: 4, whiteSpace: 'nowrap', verticalAlign: 'top' }}>{i + 1}. {s.icon} {s.title}</td>
          <td style={{ padding: 4, fontWeight: 800, fontSize: 16, verticalAlign: 'top' }}>{s.answer}</td>
          <td style={{ padding: 4, verticalAlign: 'top' }}>{s.solution} <span style={{ color: '#555' }}>רמז: {s.hints[0]}</span></td>
        </tr>)}</tbody>
      </table>
      <p style={{ marginTop: 8, fontSize: 13.5 }}><b>בסיום מקריאים:</b> {theme.story.finale}</p>
    </article>

    {track.stations.map((s, i) => <article key={s.id} className="buga-a4" style={cardStyle}>
      <h2 style={{ fontSize: 30, color: theme.ink }}>{s.icon} תחנה {i + 1}: {s.title}</h2>
      <div style={{ height: '34%', margin: '6px 0' }}><StationArt visual={s.visual} label={s.title} /></div>
      <p style={{ fontSize: 21, lineHeight: 1.55, margin: '8px 0' }}>{s.story}</p>
      <p style={{ fontSize: 24, fontWeight: 800, margin: '8px 0' }}>{s.question}</p>
      <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, fontSize: 20, fontWeight: 700 }}>
        <span>הספרה של התחנה:</span><span style={{ width: 70, height: 80, border: '4px solid #111', borderRadius: 12, display: 'inline-block' }} />
      </div>
      <p style={{ fontSize: 15, marginTop: 10 }}>כתבו את הספרה בריבוע {i + 1} בדף המנעול {s.icon}</p>
      <footer>עוגה בוגה · ugabuga.co.il</footer>
    </article>)}

    <article className="buga-a4" style={cardStyle}>
      {[0, 1].map(k => <section key={k} style={{ flex: 1, width: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', borderBottom: k ? 'none' : '2px dashed #999', padding: '6px 0' }}>
        <h2 style={{ fontSize: 26 }}>🔒 דף המנעול — {track.label}</h2>
        <p style={{ fontSize: 16, margin: '0 0 10px' }}>שם הקבוצה: ____________________</p>
        <div dir="ltr" style={{ display: 'flex', justifyContent: 'center', gap: 12 }}>
          {track.stations.map((s, i) => <div key={s.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
            <span style={{ fontSize: 30 }}>{s.icon}</span>
            <span style={{ width: 62, height: 74, border: '4px solid #111', borderRadius: 12, display: 'inline-block' }} />
            <span style={{ fontSize: 15, fontWeight: 700 }}>{i + 1}</span>
          </div>)}
        </div>
        <p style={{ fontSize: 15, marginTop: 10 }}>בכל ריבוע כותבים את הספרה מהתחנה עם אותו ציור. הקוד נקרא משמאל לימין, כמו מספר.</p>
      </section>)}
    </article>

    <article className="buga-a4" style={{ ...cardStyle, justifyContent: 'flex-start' }}>
      <h2 style={{ fontSize: 22 }}>🔐 המנעול מנייר — {track.label}</h2>
      <p style={{ fontSize: 12.5, margin: '0 0 6px' }}>גוזרים כל כרטיס בקו החיצוני, מקפלים את הכנף (בצד שמאל) על ההודעה לאורך הקו המקווקו ומדביקים. פותחים רק את הכרטיס עם הקוד שמצאתם!</p>
      {cards.map((c, i) => <div key={c.code} style={{ display: 'flex', flexDirection: 'row', width: '100%', height: '14.2%', border: '2px solid #111', borderRadius: 8, marginTop: i ? 6 : 0, overflow: 'hidden' }}>
        <div style={{ width: '30%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#fef3c7', borderLeft: '2px solid #111' }}>
          <span style={{ fontSize: 12, fontWeight: 700 }}>קוד</span>
          <bdi dir="ltr" style={{ fontSize: 30, fontWeight: 900, letterSpacing: 4 }}>{c.code}</bdi>
        </div>
        <div style={{ width: '40%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 8px', fontSize: 14, lineHeight: 1.35, borderLeft: '2px dashed #555' }}>
          {c.right ? <span><b>🎉 התיבה נפתחה!</b> {theme.found} ________________</span> : <span>{theme.wrong[i % theme.wrong.length]}</span>}
        </div>
        <div style={{ width: '30%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, color: '#777' }}>✂️ כנף: מקפלים על ההודעה ←</div>
      </div>)}
      <footer>עוגה בוגה · ugabuga.co.il</footer>
    </article>
  </>
}
