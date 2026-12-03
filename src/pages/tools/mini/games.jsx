import { useState, useRef, useEffect } from 'react'

const BTN = 'wobbly-md sketch-press min-h-[48px] border-[3px] border-[var(--border)] bg-[var(--accent)] px-6 py-2 font-display text-lg font-bold text-[var(--accent-foreground)] cursor-pointer disabled:opacity-50'
const BTN2 = 'wobbly-sm sketch-press min-h-[48px] border-2 border-[var(--border)] bg-[var(--card)] px-4 py-2 font-hand text-base cursor-pointer disabled:opacity-50'
const CARD = 'wobbly border-2 border-dashed border-[var(--border)] bg-[var(--card)] p-4'
const rnd = n => Math.floor(Math.random() * n)

/* ───────── 1. אבן נייר ומספריים ───────── */
const RPS = [['✊', 'אבן'], ['✋', 'נייר'], ['✌️', 'מספריים']]

function RockPaperScissors() {
  const [pick, setPick] = useState(null)
  const [score, setScore] = useState({ you: 0, pc: 0, draw: 0 })
  const [best, setBest] = useState(0)
  const [busy, setBusy] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  const need = best ? Math.ceil(best / 2) : 0
  const over = need && (score.you >= need || score.pc >= need)
  const play = i => {
    if (busy || over) return
    const c = rnd(3)
    setBusy(true)
    setPick({ you: i, pc: c, shown: false })
    timer.current = setTimeout(() => {
      const d = (i - c + 3) % 3 // 0 draw, 1 you win, 2 computer wins
      setScore(s => ({ you: s.you + (d === 1), pc: s.pc + (d === 2), draw: s.draw + (d === 0) }))
      setPick({ you: i, pc: c, shown: true, d })
      setBusy(false)
    }, 700)
  }
  const reset = () => { setScore({ you: 0, pc: 0, draw: 0 }); setPick(null) }
  const msg = !pick?.shown ? '' : pick.d === 1 ? '🎉 ניצחתם את הסיבוב!' : pick.d === 2 ? '🤖 המחשב ניצח בסיבוב הזה' : '🤝 תיקו!'
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-center gap-2" role="group" aria-label="אורך המשחק">
        {[[0, 'חופשי'], [3, 'הטוב משלוש'], [5, 'הטוב מחמש']].map(([n, l]) => (
          <button key={n} onClick={() => { setBest(n); reset() }} aria-pressed={best === n} className={`${BTN2} ${best === n ? 'bg-[var(--accent)] font-bold' : ''}`}>{l}</button>
        ))}
      </div>
      <div className="flex justify-center gap-6 py-4 text-7xl" aria-hidden="true">
        <span className={busy ? 'buga-pop' : ''}>{pick ? RPS[pick.you][0] : '❔'}</span>
        <span className="self-center text-3xl">נגד</span>
        <span className={busy ? 'animate-pulse' : ''}>{pick?.shown ? RPS[pick.pc][0] : '❔'}</span>
      </div>
      <p aria-live="polite" className="min-h-[2.5rem] text-center font-display text-2xl font-bold">
        {over ? (score.you > score.pc ? '🏆 ניצחתם במשחק כולו!' : '🤖 המחשב לקח את המשחק. רוצים נקמה?') : msg}
      </p>
      <div className="flex justify-center gap-3">
        {RPS.map(([e, n], i) => (
          <button key={n} onClick={() => play(i)} disabled={busy || over} aria-label={n}
            className="wobbly-md sketch-press min-h-[72px] min-w-[84px] border-[3px] border-[var(--border)] bg-[var(--accent)] text-5xl cursor-pointer disabled:opacity-50">{e}</button>
        ))}
      </div>
      <p className="text-center font-hand text-lg">אתם: {score.you} | המחשב: {score.pc} | תיקו: {score.draw}</p>
      <div className="text-center"><button onClick={reset} className={BTN2}>🔄 איפוס</button></div>
      <p className="text-center font-hand text-sm text-[var(--muted-foreground)]">✊ מנצחת ✌️ · ✌️ גוברת על ✋ · ✋ עוטפת ✊</p>
    </div>
  )
}

/* ───────── 2. מגדלי האנוי ───────── */
const fresh = n => [Array.from({ length: n }, (_, i) => n - i), [], []]

function TowerOfHanoi() {
  const [n, setN] = useState(3)
  const [pegs, setPegs] = useState(() => fresh(3))
  const [sel, setSel] = useState(null)
  const [moves, setMoves] = useState(0)
  const [msg, setMsg] = useState('')
  const min = 2 ** n - 1
  const won = pegs[2].length === n
  const start = k => { setN(k); setPegs(fresh(k)); setSel(null); setMoves(0); setMsg('') }
  const click = p => {
    if (won) return
    if (sel === null) {
      if (!pegs[p].length) return setMsg('במוט הזה אין דיסקים. בחרו מוט עם דיסק.')
      setSel(p); return setMsg('')
    }
    if (sel === p) { setSel(null); return setMsg('') }
    const d = pegs[sel].at(-1), top = pegs[p].at(-1)
    if (top && top < d) { setSel(null); return setMsg('אי אפשר להניח דיסק גדול על דיסק קטן ממנו. נסו מוט אחר.') }
    setPegs(pegs.map((x, i) => i === sel ? x.slice(0, -1) : i === p ? [...x, d] : x))
    setSel(null); setMoves(m => m + 1); setMsg('')
  }
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <label htmlFor="hanoi-n" className="font-hand text-lg">מספר דיסקים:</label>
        <select id="hanoi-n" value={n} onChange={e => start(+e.target.value)} className="wobbly-sm min-h-[48px] border-2 border-[var(--border)] bg-white px-3">
          {[3, 4, 5, 6, 7].map(k => <option key={k} value={k}>{k}</option>)}
        </select>
        <button onClick={() => start(n)} className={BTN2}>🔄 מההתחלה</button>
      </div>
      <p className="text-center font-hand text-lg">מהלכים: {moves} | המינימום האפשרי: {min}</p>
      <div className="grid grid-cols-3 gap-2" dir="ltr">
        {pegs.map((disks, p) => (
          <button key={p} onClick={() => click(p)} aria-label={`מוט ${'אבג'[p]}, ${disks.length} דיסקים${sel === p ? ', נבחר' : ''}`}
            className={`wobbly-sm flex min-h-[260px] cursor-pointer flex-col-reverse items-center gap-1 border-2 bg-[var(--card)] px-1 pb-2 pt-3 ${sel === p ? 'border-[var(--accent)] border-4' : 'border-[var(--border)]'}`}>
            <span className="font-display text-lg">{'אבג'[p]}</span>
            {disks.map((d, i) => (
              <span key={d} className={`h-5 rounded-full border-2 border-[var(--border)] ${sel === p && i === disks.length - 1 ? '-translate-y-2' : ''}`}
                style={{ width: `${20 + d * 11}%`, background: `hsl(${d * 45} 75% 65%)` }} />
            ))}
          </button>
        ))}
      </div>
      <p aria-live="polite" className="min-h-[3rem] text-center font-hand text-lg">
        {won ? `🎉 הצלחתם ב־${moves} מהלכים!${moves === min ? ' זה המינימום המושלם!' : ` אפשר גם ב־${min}, רוצים לנסות לשפר?`}` : msg || (sel === null ? 'לחצו על מוט כדי להרים את הדיסק העליון, ואז על מוט היעד.' : 'עכשיו לחצו על מוט היעד.')}
      </p>
      <p className="text-center font-hand text-sm text-[var(--muted-foreground)]">המטרה: להעביר את כל הדיסקים למוט ג׳, בלי להניח גדול על קטן.</p>
    </div>
  )
}

/* ───────── 3. בול פגיעה ───────── */
const secretOf = len => { const d = [...'0123456789']; return Array.from({ length: len }, () => d.splice(rnd(d.length), 1)[0]).join('') }

function CodeBreaker() {
  const [len, setLen] = useState(4)
  const [secret, setSecret] = useState(() => secretOf(4))
  const [hist, setHist] = useState([])
  const [val, setVal] = useState('')
  const [err, setErr] = useState('')
  const [shown, setShown] = useState(false)
  const won = hist.some(h => h[1] === len)
  const done = won || shown
  const restart = l => { setLen(l); setSecret(secretOf(l)); setHist([]); setVal(''); setErr(''); setShown(false) }
  const submit = e => {
    e.preventDefault()
    if (!new RegExp(`^\\d{${len}}$`).test(val) || new Set(val).size < len) return setErr(`צריך לכתוב בדיוק ${len} ספרות שונות זו מזו, למשל ${secretOf(len)}.`)
    const bulls = [...val].filter((c, i) => c === secret[i]).length
    const cows = [...val].filter(c => secret.includes(c)).length - bulls
    setHist(h => [[val, bulls, cows], ...h]); setVal(''); setErr('')
  }
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-center gap-2" role="group" aria-label="רמת קושי">
        {[[3, 'קל: 3 ספרות'], [4, 'רגיל: 4 ספרות']].map(([l, t]) => (
          <button key={l} onClick={() => restart(l)} aria-pressed={len === l} className={`${BTN2} ${len === l ? 'bg-[var(--accent)] font-bold' : ''}`}>{t}</button>
        ))}
      </div>
      <p className="text-center font-hand text-lg">המחשב בחר קוד של {len} ספרות שונות. נסו לפצח אותו!</p>
      <form onSubmit={submit} className="flex flex-wrap items-center justify-center gap-2">
        <input value={val} onChange={e => setVal(e.target.value.replace(/\D/g, '').slice(0, len))} disabled={done} inputMode="numeric" autoComplete="off" maxLength={len} dir="ltr"
          aria-label="הניחוש שלכם" placeholder={'0'.repeat(len).replace(/0/g, '_ ').trim()} className="wobbly-sm min-h-[48px] w-40 border-2 border-[var(--border)] bg-white px-3 text-center font-display text-2xl tracking-widest" />
        <button type="submit" disabled={done} className={BTN}>🔍 נחשו</button>
      </form>
      <p aria-live="polite" className="min-h-[2.5rem] text-center font-hand text-lg">
        {err || (won ? `🎉 פיצחתם את ${secret} אחרי ${hist.length} ניחושים!` : shown ? `הקוד היה ${secret}. בפעם הבאה!` : '')}
      </p>
      {hist.length > 0 && (
        <table className={`${CARD} w-full text-center`}>
          <thead><tr className="font-display"><th className="p-1">#</th><th>ניחוש</th><th>🎯 בול</th><th>🔄 פגיעה</th></tr></thead>
          <tbody>{hist.map(([g, b, c], i) => <tr key={hist.length - i} className="border-t border-[var(--border)]"><td className="p-1">{hist.length - i}</td><td dir="ltr" className="font-display text-xl tracking-widest">{g}</td><td>{b}</td><td>{c}</td></tr>)}</tbody>
        </table>
      )}
      <p className="text-center font-hand text-sm text-[var(--muted-foreground)]">בול = ספרה נכונה במקום הנכון. פגיעה = ספרה נכונה במקום אחר.</p>
      <div className="flex justify-center gap-2">
        <button onClick={() => restart(len)} className={BTN2}>🔄 משחק חדש</button>
        <button onClick={() => setShown(true)} disabled={done} className={BTN2}>👀 גלו את הקוד</button>
      </div>
    </div>
  )
}

/* ───────── 4. זיכרון צבעים ───────── */
const PADS = [['#ef4444', 'אדום', 262], ['#3b82f6', 'כחול', 330], ['#22c55e', 'ירוק', 392], ['#eab308', 'צהוב', 523]]
const loadBest = () => { try { return +localStorage.getItem('colorMemoryBest') || 0 } catch { return 0 } }

function ColorMemory() {
  const [seq, setSeq] = useState([])
  const [step, setStep] = useState(0)
  const [lit, setLit] = useState(-1)
  const [phase, setPhase] = useState('idle') // idle | show | play | over
  const [best, setBest] = useState(loadBest)
  const ac = useRef(null)
  const timers = useRef([])
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms))
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const flash = c => {
    setLit(c); later(() => setLit(-1), 380)
    try {
      ac.current ||= new (window.AudioContext || window.webkitAudioContext)()
      const o = ac.current.createOscillator(), g = ac.current.createGain()
      o.frequency.value = PADS[c][2]; g.gain.value = 0.15
      o.connect(g); g.connect(ac.current.destination); o.start(); o.stop(ac.current.currentTime + 0.3)
    } catch { /* audio is optional */ }
  }
  const show = s => {
    setPhase('show'); setStep(0)
    s.forEach((c, i) => later(() => flash(c), 700 + i * 700))
    later(() => setPhase('play'), 700 + s.length * 700)
  }
  const add = s => { const next = [...s, rnd(4)]; setSeq(next); show(next) }
  const press = c => {
    if (phase !== 'play') return
    flash(c)
    if (c !== seq[step]) {
      const score = seq.length - 1
      if (score > best) { setBest(score); try { localStorage.setItem('colorMemoryBest', score) } catch { /* private mode */ } }
      return setPhase('over')
    }
    if (step + 1 === seq.length) { setPhase('show'); later(() => add(seq), 500) } else setStep(step + 1)
  }
  const begin = () => { timers.current.forEach(clearTimeout); add([]) }
  return (
    <div className="space-y-5">
      <p aria-live="polite" className="text-center font-display text-xl font-bold">
        {phase === 'idle' && 'לחצו על "התחילו" ותזכרו את הרצף'}
        {phase === 'show' && `🎵 סיבוב ${seq.length}: צפו והקשיבו…`}
        {phase === 'play' && `👆 סיבוב ${seq.length}: עכשיו אתם!`}
        {phase === 'over' && `😮 טעות! הגעתם לסיבוב ${seq.length}. תוצאה: ${seq.length - 1}`}
      </p>
      <div className="mx-auto grid max-w-sm grid-cols-2 gap-3">
        {PADS.map(([col, name], i) => (
          <button key={i} onClick={() => press(i)} disabled={phase !== 'play'} aria-label={name}
            className="wobbly-md min-h-[110px] border-[3px] border-[var(--border)] transition-all duration-150 cursor-pointer disabled:cursor-default"
            style={{ background: col, opacity: lit === i ? 1 : 0.5, transform: lit === i ? 'scale(1.06)' : 'none', boxShadow: lit === i ? `0 0 24px ${col}` : 'none' }} />
        ))}
      </div>
      <p className="text-center font-hand text-lg">התוצאה הכי טובה שלכם: {best}</p>
      <div className="text-center"><button onClick={begin} disabled={phase === 'show'} className={BTN}>{phase === 'idle' ? '▶️ התחילו' : '🔄 מחדש'}</button></div>
    </div>
  )
}

/* ───────── 5. כדור קסם ───────── */
const ANSWERS = [
  ['כן, בהחלט!', 'g'], ['בטח שכן', 'g'], ['הכוכבים אומרים כן', 'g'], ['נראה לי שכן', 'g'], ['אין ספק', 'g'], ['כל הסימנים מצביעים על כן', 'g'], ['זה נשמע כמו רעיון מצוין', 'g'],
  ['אולי, תשאלו שוב אחר כך', 'n'], ['קשה לדעת עכשיו', 'n'], ['הכדור מתבלבל, נסו שוב', 'n'], ['תחשבו על זה עוד קצת', 'n'], ['זה תלוי רק בכם', 'n'], ['הכל פתוח, אפשר לכאן ולכאן', 'n'], ['עוד מוקדם להגיד', 'n'],
  ['לא נראה לי', 'b'], ['כנראה שלא', 'b'], ['התשובה שלי היא לא', 'b'], ['לא הפעם', 'b'], ['לא הייתי סומך על זה', 'b'], ['הכוכבים אומרים שלא', 'b'],
]
const TONE = { g: 'bg-green-100', n: 'bg-yellow-100', b: 'bg-rose-100' }

function MagicBall() {
  const [q, setQ] = useState('')
  const [ans, setAns] = useState(null)
  const [shake, setShake] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  const go = () => {
    if (shake) return
    setShake(true); setAns(null)
    timer.current = setTimeout(() => { setAns(ANSWERS[rnd(ANSWERS.length)]); setShake(false) }, 900)
  }
  return (
    <div className="space-y-5 text-center">
      <input value={q} onChange={e => setQ(e.target.value)} maxLength={80} aria-label="שאלה של כן או לא" placeholder="שאלה של כן או לא (לא חובה)" className="wobbly-sm min-h-[48px] w-full max-w-md border-2 border-[var(--border)] bg-white px-3 text-center" />
      <div className={`mx-auto flex h-44 w-44 items-center justify-center rounded-full border-[4px] border-[var(--border)] bg-slate-800 shadow-[4px_4px_0_var(--border)] ${shake ? 'animate-bounce' : ''}`} aria-hidden="true">
        <span className="text-6xl">🎱</span>
      </div>
      <div aria-live="polite" className="min-h-[4.5rem]">
        {shake && <p className="font-hand text-lg">הכדור חושב…</p>}
        {ans && <p className={`wobbly buga-pop mx-auto inline-block border-2 border-[var(--border)] px-5 py-3 font-display text-2xl font-bold ${TONE[ans[1]]}`}>{ans[0]}</p>}
      </div>
      <button onClick={go} disabled={shake} className={BTN}>🎱 נערו את הכדור</button>
      <p className="font-hand text-sm text-[var(--muted-foreground)]">זה משחק לשעשוע בלבד. הכדור לא באמת יודע מה יקרה.</p>
    </div>
  )
}

/* ───────── עמודים ───────── */
export default {
  'rock-paper-scissors': {
    Component: RockPaperScissors,
    h1: '✊ אבן נייר ומספריים',
    title: 'אבן נייר ומספריים אונליין — משחק נגד המחשב בחינם',
    description: 'משחקים אבן נייר ומספריים נגד המחשב בלחיצה אחת: סופרים ניצחונות ותיקו, בוחרים הטוב משלוש או מחמש, בלי הרשמה ובלי הורדה. מתאים לילדים ולכל המשפחה.',
    lead: 'אבן נייר ומספריים אונליין הוא משחק מהיר נגד המחשב: בוחרים אבן, נייר או מספריים, רואים מי ניצח, ומנסים לנצח בהטוב משלוש או הטוב מחמש.',
    guide: {
      title: 'אבן נייר ומספריים: החוקים, ההיסטוריה ומה אפשר ללמוד מזה',
      intro: [
        'החוקים פשוטים: אבן שוברת מספריים, מספריים גוזרות נייר, ונייר עוטף אבן. אם שני השחקנים בחרו אותו דבר, זה תיקו וחוזרים על הסיבוב. המשחק הגיע ממזרח אסיה, שם הוא מוכר מאות שנים, ומשם התפשט לכל העולם. בישראל משחקים בו כדי להכריע מי מתחיל, מי יושב ליד החלון ומי מוריד את הזבל.',
        'המחשב כאן בוחר באקראי ובלי לראות את הבחירה שלכם, אז אי אפשר לרמות אותו וגם הוא לא מרמה. אחרי הרבה סיבובים התוצאה מתקרבת לשליש ניצחונות, שליש הפסדים ושליש תיקו, וזו דוגמה טובה להסתברות. בין בני אדם יש גם קצת פסיכולוגיה: אנשים נוטים לחזור על אותה בחירה, ומי שמבחין בזה יכול לנצח יותר.',
      ],
      steps: [
        'בוחרים אורך משחק: חופשי בלי סוף, הטוב משלוש או הטוב מחמש.',
        'לוחצים על אחד משלושת הכפתורים: ✊ אבן, ✋ נייר או ✌️ מספריים.',
        'המחשב חושף את הבחירה שלו, ומתחת מופיע מי ניצח בסיבוב.',
        'בהטוב משלוש או מחמש המשחק נגמר כשמישהו מגיע לרוב הניצחונות. לוחצים "איפוס" כדי להתחיל מחדש.',
      ],
      ideasTitle: 'רעיונות למשחק בבית ובכיתה',
      ideas: [
        ['טורניר כיתתי', 'כל הילדים מתחלקים לזוגות, והמנצח בכל זוג ממשיך לזוג הבא עד שנשאר אלוף אחד. הילדים המודחים עומדים מאחורי המנצח ומעודדים אותו.'],
        ['ניחוש הסתברות', 'לפני שמתחילים, הילדים מנחשים כמה מתוך 30 סיבובים יסתיימו בתיקו. אחר כך משחקים וסופרים, ומשווים את התוצאה לניחוש.'],
        ['הגרלה הוגנת', 'צריך להחליט בין שני ילדים? אבן נייר ומספריים היא דרך מוסכמת ומכובדת להכריע, ובלי ויכוח אחרי זה.'],
        ['גרסה מורחבת בחצר', 'מוסיפים תנועה: מי שמפסיד עושה חמש קפיצות, והמנצח בוחר את המשחק הבא.'],
      ],
      faq: [
        { q: 'מי מנצח באבן נייר ומספריים?', a: 'אבן מנצחת מספריים, מספריים מנצחות נייר, ונייר מנצח אבן. אם שני השחקנים בחרו אותו דבר, זה תיקו.' },
        { q: 'האם יש אסטרטגיה שתמיד מנצחת?', a: 'לא. אם הבחירה אקראית לגמרי, אף אסטרטגיה לא מנצחת בטווח הארוך. מול בני אדם אפשר לנצח קצת יותר כי הם חוזרים על דפוסים.' },
        { q: 'מה זה הטוב משלוש?', a: 'משחק שבו מי שמגיע ראשון לשני ניצחונות זוכה. בהטוב מחמש צריך שלושה ניצחונות. תיקו לא נספר לאף אחד.' },
        { q: 'אפשר לשחק אבן נייר ומספריים בלי להירשם?', a: 'כן. המשחק חינמי, עובד בטלפון ובמחשב, ולא צריך להירשם או להוריד כלום.' },
      ],
      related: [
        ['הטלת מטבע', '/tools/coin-flip', 'כשצריך להכריע בין שניים'],
        ['קובייה אונליין', '/tools/dice', 'משחק בקובייה במקום ביד'],
        ['לוח תוצאות', '/tools/scoreboard', 'לספור נקודות בטורניר'],
        ['משחקים אונליין', '/online-games', 'עוד משחקים לילדים'],
      ],
    },
  },
  'tower-of-hanoi': {
    Component: TowerOfHanoi,
    h1: '🗼 מגדלי האנוי',
    title: 'מגדלי האנוי אונליין — משחק חשיבה לילדים בחינם',
    description: 'משחקים מגדלי האנוי אונליין: מעבירים 3 עד 7 דיסקים בין שלושה מוטות, סופרים מהלכים ומנסים להגיע למינימום האפשרי. משחק חשיבה חינמי לילדים ולמבוגרים.',
    lead: 'מגדלי האנוי הוא משחק חשיבה קלאסי: מעבירים מגדל של 3 עד 7 דיסקים ממוט אחד לאחר, דיסק אחד בכל פעם, בלי להניח דיסק גדול על קטן, ומנסים לעשות את זה במינימום מהלכים.',
    guide: {
      title: 'מגדלי האנוי: החוקים, הנוסחה והאגדה',
      intro: [
        'יש שלושה מוטות ועליהם ערימת דיסקים בגדלים שונים, הגדול למטה והקטן למעלה. צריך להעביר את כל הערימה למוט השלישי. מותר להזיז רק דיסק אחד בכל פעם, רק את העליון, ואסור להניח דיסק גדול על דיסק קטן ממנו. המשחק הומצא ב־1883 על ידי המתמטיקאי הצרפתי אדואר לוקא, והוא מלמד חשיבה רקורסיבית: כדי להזיז n דיסקים, קודם מזיזים את n−1 העליונים הצידה.',
        'מספר המהלכים המינימלי הוא 2 בחזקת n פחות 1. לשלושה דיסקים זה 7 מהלכים, לחמישה 31, לשבעה 127. כל דיסק נוסף מכפיל את העבודה. לפי האגדה, נזירים במקדש מרוחק מזיזים 64 דיסקים מזהב, ובסוף ההעברה העולם ייגמר. גם אם מזיזים דיסק בכל שנייה, זה ייקח כ־585 מיליארד שנים, אז אפשר להישאר רגועים.',
      ],
      steps: [
        'בוחרים כמה דיסקים לשחק איתם. שלושה זה להתחלה, שבעה זה אתגר אמיתי.',
        'לוחצים על מוט כדי להרים את הדיסק העליון שלו. הוא מתרומם קצת כדי שתדעו שנבחר.',
        'לוחצים על מוט היעד כדי להניח שם את הדיסק. אם המהלך אסור, תופיע הודעה והדיסק יחזור למקומו.',
        'המטרה: כל הדיסקים על מוט ג׳. המונה מראה כמה מהלכים עשיתם ומה המינימום האפשרי.',
      ],
      ideasTitle: 'רעיונות לשחק ולהבין',
      ideas: [
        ['מגדל של קופסאות', 'בונים מגדל אמיתי מכוסות או מקופסאות בגדלים שונים ומשחקים על שלושה צלחות. התחושה ביד עוזרת להבין את הכלל.'],
        ['מחפשים את הדפוס', 'משחקים עם 1, 2, 3 ו־4 דיסקים ורושמים כמה מהלכים נדרשו. הילדים מגלים בעצמם שהמספרים הם 1, 3, 7, 15.'],
        ['תחרות מינימום', 'מי מצליח להגיע לשבעה מהלכים בשלושה דיסקים בלי טעות? אחר כך עוברים לארבעה דיסקים וחמישה עשר מהלכים.'],
        ['עבודה בזוגות', 'אחד מכוון מילולית והשני לוחץ. מי שמכוון חייב להסביר למה הוא בוחר כל מהלך, וזה מחזק חשיבה בקול.'],
      ],
      faq: [
        { q: 'מה המספר המינימלי של מהלכים במגדלי האנוי?', a: 'המספר הוא 2 בחזקת n פחות 1, כש־n הוא מספר הדיסקים. לשלושה דיסקים 7, לארבעה 15, לחמישה 31 ולשבעה 127.' },
        { q: 'איך פותרים מגדלי האנוי?', a: 'כדי להעביר n דיסקים: מעבירים את n−1 העליונים למוט הפנוי, מעבירים את הגדול ליעד, ואז מעבירים את n−1 מעליו. אותו כלל חוזר על עצמו בכל רמה.' },
        { q: 'מה אגדת מגדלי האנוי?', a: 'האגדה מספרת על נזירים שמעבירים 64 דיסקים מזהב בין שלושה מוטות, ובסיום העולם ייגמר. החישוב מראה שזה ייקח כ־585 מיליארד שנים בקצב של מהלך בשנייה.' },
        { q: 'לאיזה גיל מתאים המשחק?', a: 'משלוש דיסקים אפשר מגיל 6 בערך. עם חמישה דיסקים ומעלה זה אתגר גם למבוגרים.' },
      ],
      related: [
        ['חידות', '/tools/riddles', 'עוד חשיבה לוגית'],
        ['משחקים אונליין', '/online-games', 'עוד משחקים לילדים'],
        ['שעון עצר וטיימר', '/tools/countdown-timer', 'מי פותר הכי מהר?'],
        ['משחקי קופסה', '/boardgames', 'משחקי חשיבה לשולחן'],
      ],
    },
  },
  'code-breaker': {
    Component: CodeBreaker,
    h1: '🔢 בול פגיעה',
    title: 'בול פגיעה אונליין — משחק פיצוח קוד נגד המחשב',
    description: 'משחקים בול פגיעה אונליין: המחשב בוחר קוד של 3 או 4 ספרות שונות ואתם מנחשים לפי רמזי בול ופגיעה. משחק חשיבה לוגית חינמי לילדים ולמבוגרים.',
    lead: 'בול פגיעה הוא משחק פיצוח קוד: המחשב בוחר קוד של 3 או 4 ספרות שונות, ואתם מנחשים ומקבלים רמזים של בול ופגיעה עד שמגלים אותו.',
    guide: {
      title: 'בול פגיעה: איך משחקים ואיך מנחשים חכם',
      intro: [
        'המחשב בוחר קוד סודי של ארבע ספרות שונות זו מזו, למשל 4073. אתם מנחשים קוד באותו אורך, והמחשב עונה בשני מספרים. בול אומר כמה ספרות נכונות ועומדות במקום הנכון. פגיעה אומר כמה ספרות קיימות בקוד אבל במקום אחר. כשמקבלים ארבעה בולים, פיצחתם את הקוד.',
        'המשחק מוכר בעולם בשם Bulls and Cows, והוא הקדים את המשחק מאסטרמיינד. יש 5,040 קודים אפשריים של ארבע ספרות שונות, ובשיטה טובה אפשר לפצח כל אחד מהם בשבעה ניחושים בערך. בגרסה הקלה של שלוש ספרות יש רק 720 אפשרויות, והיא מתאימה לילדים בכיתות ב׳ עד ד׳. המשחק מתרגל הסקה לוגית: כל רמז שולל אפשרויות, ומי שרושם הכול מתקדם מהר יותר.',
      ],
      steps: [
        'בוחרים רמה: שלוש ספרות לקל או ארבע לרגיל.',
        'מקלידים ניחוש עם ספרות שונות זו מזו. אם הכתיבה לא תקינה, תופיע הודעה שתעזור לתקן.',
        'לוחצים "נחשו" וקוראים את הרמז בטבלה: כמה בולים וכמה פגיעות.',
        'חוזרים על זה עד שמקבלים בולים על כל הספרות. תקועים? כפתור "גלו את הקוד" חושף את התשובה.',
      ],
      ideasTitle: 'רעיונות לשחק עם הקוד',
      ideas: [
        ['זוגות מול המחשב', 'שני ילדים מתייעצים ומנחשים ביחד. לפני כל ניחוש הם צריכים להסביר מה למדו מהרמז הקודם.'],
        ['תחרות מספר ניחושים', 'כולם משחקים את אותה רמה, ומי שפיצח בפחות ניחושים מנצח. אפשר לרשום את התוצאות על הלוח.'],
        ['טבלת רמזים על דף', 'הילדים בונים טבלה של ספרות 0 עד 9 ומסמנים כל ספרה: קיימת, לא קיימת או לא בטוח. זה מלמד לארגן מידע.'],
        ['בול פגיעה בלי מחשב', 'שני שחקנים בוחרים קוד אחד לשני בסתר על דף, ומנחשים לסירוגין. המחשב כאן מתאים לתרגול לפני כן.'],
      ],
      faq: [
        { q: 'מה ההבדל בין בול לפגיעה?', a: 'בול הוא ספרה נכונה במקום הנכון. פגיעה היא ספרה שנמצאת בקוד אבל לא במקום שבו ניחשתם.' },
        { q: 'האם הקוד יכול להתחיל באפס?', a: 'כן. הקוד נבחר מכל הספרות 0 עד 9, ולכן גם 0123 הוא קוד חוקי.' },
        { q: 'למה אי אפשר לחזור על אותה ספרה בניחוש?', a: 'בקוד של המחשב כל ספרה מופיעה פעם אחת בלבד, וכך קל יותר לקרוא את הרמזים. כדי לשמור על הכללים, גם הניחוש צריך ספרות שונות.' },
        { q: 'כמה ניחושים צריך כדי לפצח קוד?', a: 'בקוד של ארבע ספרות, שחקן מנוסה מצליח בשישה עד שבעה ניחושים. מתחילים בדרך כלל במספר ניחושים גדול יותר, וזה בסדר.' },
      ],
      related: [
        ['חידות', '/tools/riddles', 'עוד חידות ללב ולראש'],
        ['משחקים אונליין', '/online-games', 'עוד משחקי חשיבה'],
        ['קובייה אונליין', '/tools/dice', 'משחקי מזל ומספרים'],
        ['משחקי קופסה', '/boardgames', 'מאסטרמיינד ועוד'],
      ],
    },
  },
  'color-memory-game': {
    Component: ColorMemory,
    h1: '🟢 זיכרון צבעים',
    title: 'משחק זיכרון צבעים אונליין — חזרו על הרצף בחינם',
    description: 'משחק זיכרון צבעים בסגנון סיימון: ארבעה כפתורים צבעוניים, רצף שמתארך בכל סיבוב וצלילים קצרים. מתרגלים זיכרון וריכוז, ושומרים את התוצאה הטובה ביותר.',
    lead: 'זיכרון צבעים הוא משחק בסגנון סיימון: רואים רצף של צבעים שמהבהבים, חוזרים עליו בדיוק באותו סדר, וכל סיבוב מוסיף צבע אחד.',
    guide: {
      title: 'זיכרון צבעים: איך משחקים ואיך משפרים זיכרון',
      intro: [
        'ארבעה כפתורים צבעוניים מהבהבים בסדר מסוים, ולכל צבע יש צליל משלו. אתם צריכים ללחוץ על אותם כפתורים באותו סדר. אם צדקתם, הרצף מתארך בצבע אחד ומתחיל סיבוב חדש. טעות אחת וזה נגמר, והמספר הגבוה ביותר שהגעתם אליו נשמר במכשיר שלכם.',
        'המשחק מתרגל זיכרון עבודה, היכולת להחזיק כמה פרטים בראש בו זמנית. רוב האנשים זוכרים בנוחות בין חמישה לתשעה פריטים. הטריק הוא לא לזכור כל צבע בנפרד אלא לחלק לקבוצות, למשל אדום־כחול ואז ירוק־ירוק־צהוב, או לתת לרצף מנגינה. הצליל מופעל רק אחרי הלחיצה הראשונה, וכדאי להפעיל אותו כדי שיהיה קל יותר לזכור.',
      ],
      steps: [
        'לוחצים "התחילו" וממתינים. המחשב מציג את הרצף בהבהובים ובצלילים.',
        'כשהכפתורים נדלקים לאור מלא, זה תורכם: לוחצים על הצבעים באותו סדר.',
        'אם צדקתם, מתחיל סיבוב חדש עם צבע אחד נוסף.',
        'אם טעיתם, רואים את מספר הסיבוב ואת התוצאה. לוחצים "מחדש" כדי לנסות לשבור שיא.',
      ],
      ideasTitle: 'רעיונות לשחק עם הזיכרון',
      ideas: [
        ['שבירת שיא משפחתי', 'כל בני המשפחה משחקים בתורות, ורושמים את התוצאה על דף במקרר. מי שמגיע לתוצאה הגבוהה מקבל את השיא עד השבוע הבא.'],
        ['מנגינה במקום צבעים', 'מנסים לזכור את הרצף דרך הצלילים, בלי להסתכל. זה מאמן זיכרון שמיעתי ולא רק חזותי.'],
        ['משחק בעיניים עצומות', 'ילד אחד סוגר עיניים ומאזין בלבד, וחבר מסתכל ולוחץ לפי מה שהוא אומר. מלמד תקשורת מדויקת.'],
        ['תחרות כיתתית', 'כל ילד מקבל דקה אחת על המחשב או הטלפון. בסוף כותבים על הלוח את מספר הסיבובים של כל אחד, בלי להשוות שמות.'],
      ],
      faq: [
        { q: 'איך משחקים זיכרון צבעים?', a: 'מסתכלים ברצף הצבעים שמהבהבים, ואז לוחצים על אותם צבעים באותו סדר. כל סיבוב מוסיף צבע אחד לרצף.' },
        { q: 'למה אין צליל בהתחלה?', a: 'הדפדפן מאפשר להשמיע צליל רק אחרי שהמשתמש לוחץ על משהו. אחרי הלחיצה על "התחילו" הצלילים יתנגנו.' },
        { q: 'איפה נשמרת התוצאה הטובה ביותר?', a: 'התוצאה נשמרת רק בדפדפן שלכם, במכשיר הזה. היא לא נשלחת לשום מקום, ואם תנקו נתוני אתרים היא תימחק.' },
        { q: 'האם המשחק מתאים לילדים קטנים?', a: 'כן, מגיל 5 בערך. ילדים קטנים בדרך כלל מגיעים לשלושה או ארבעה סיבובים, ומשתפרים בהדרגה עם תרגול.' },
      ],
      related: [
        ['חידות', '/tools/riddles', 'חידות לתרגול חשיבה'],
        ['משחקים אונליין', '/online-games', 'עוד משחקים לילדים'],
        ['טיימר', '/tools/countdown-timer', 'להגביל זמן משחק'],
        ['לוח תוצאות', '/tools/scoreboard', 'לעקוב אחרי שיאים'],
      ],
    },
  },
  'magic-answer-ball': {
    Component: MagicBall,
    h1: '🎱 כדור קסם',
    title: 'כדור קסם אונליין — שאלו שאלה וקבלו תשובה',
    description: 'כדור קסם אונליין: כותבים שאלה של כן או לא, מנערים את הכדור וקוראים את התשובה. 20 תשובות בעברית, חיוביות, ניטרליות ושליליות. משחק לשעשוע בחינם.',
    lead: 'כדור קסם הוא משחק שעשוע: חושבים על שאלה של כן או לא, מנערים את הכדור וקוראים אחת מ־20 תשובות בעברית. אין כאן חיזוי אמיתי, רק כיף.',
    guide: {
      title: 'כדור קסם: איך משחקים ומאיפה זה בא',
      intro: [
        'צעצוע הכדור המנבא קיים בעולם מאז שנות החמישים. בגרסה המקורית, כדור שחור ובתוכו קוביה עם 20 תשובות צפות במים, ובכל ניעור מופיעה תשובה אחרת. הגרסה הזו עובדת באותו עיקרון: 20 תשובות, חלקן חיוביות, חלקן ניטרליות וחלקן שליליות.',
        'חשוב לזכור שזה משחק. התשובות נבחרות באקראי, והכדור לא יודע שום דבר על העתיד, על שיעורי הבית או על מבחן מחר. הוא מצחיק במיוחד כששואלים שאלות שעושות חיוך, כמו "האם היום יהיה גלידה?". אין צורך לכתוב שאלה בכלל, אפשר פשוט לחשוב עליה בראש. ובמיוחד אסור לכתוב כאן פרטים אישיים כמו שם מלא, כתובת או טלפון.',
      ],
      steps: [
        'חושבים על שאלה שאפשר לענות עליה בכן או לא. אפשר גם לכתוב אותה בשדה.',
        'לוחצים "נערו את הכדור" וממתינים רגע, הכדור חושב.',
        'קוראים את התשובה שהופיעה. היא יכולה להיות חיובית, ניטרלית או שלילית.',
        'רוצים לשאול עוד? לוחצים שוב, ומקבלים תשובה חדשה.',
      ],
      ideasTitle: 'רעיונות לשחק עם הכדור',
      ideas: [
        ['מסיבת שאלות מצחיקות', 'כל אחד שואל שאלה מטופשת, כמו "האם הכלב שלי מבין עברית?", והקבוצה מנחשת איזו תשובה תצא.'],
        ['כתיבה יוצרת', 'כל ילד כותב סיפור קצר שמתחיל מתשובת הכדור, למשל "הכוכבים אומרים כן, ולכן יצאתי לדרך".'],
        ['שיחה על הסתברות', 'מנערים 20 פעמים וסופרים כמה תשובות חיוביות, ניטרליות ושליליות יצאו. האם זה בדיוק שליש מכל סוג?'],
        ['לפני שמכריעים בקבוצה', 'מי שרוצה, שואל את הכדור אם לשחק כדורגל או מחבואים. אבל ההחלטה הסופית היא של כולם.'],
      ],
      faq: [
        { q: 'האם כדור הקסם באמת מנבא את העתיד?', a: 'לא. זה משחק. התשובות נבחרות באקראי מתוך רשימה של 20 משפטים, בלי קשר לשאלה.' },
        { q: 'כמה תשובות יש בכדור?', a: 'יש 20 תשובות: שבע חיוביות, שבע ניטרליות ושש שליליות.' },
        { q: 'חייבים לכתוב שאלה?', a: 'לא. אפשר פשוט לחשוב על שאלה בראש וללחוץ. השדה קיים רק כדי שיהיה כיף לראות את השאלה לצד התשובה.' },
        { q: 'האם המשחק שומר את השאלות שלי?', a: 'לא. מה שנכתב בשדה נשאר בדף שלכם ולא נשלח לשום מקום. בכל זאת, לא כותבים פרטים אישיים.' },
      ],
      related: [
        ['הטלת מטבע', '/tools/coin-flip', 'כן או לא בהטלה אחת'],
        ['בוחר אקראי', '/tools/random-picker', 'להגריל מתוך רשימה'],
        ['קובייה אונליין', '/tools/dice', 'עוד כיף של מזל'],
        ['חידות', '/tools/riddles', 'חידות לילדים'],
      ],
    },
  },
}
