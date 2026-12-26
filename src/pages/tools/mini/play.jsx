import { useEffect, useRef, useState } from 'react'

// ---------- shared helpers ----------
const pick = arr => arr[Math.floor(Math.random() * arr.length)]
const w = s => s.split(' ')
const load = k => { try { return Number(localStorage.getItem(k)) || null } catch { return null } }
const save = (k, v) => { try { localStorage.setItem(k, String(v)) } catch { /* private mode: best score just is not kept */ } }
const copyText = async t => { try { await navigator.clipboard.writeText(t); return true } catch { return false } }

const BTN = 'wobbly-md sketch-press min-h-[48px] border-[3px] border-[var(--border)] bg-[var(--accent)] px-8 py-2 font-display text-xl font-bold text-[var(--accent-foreground)] cursor-pointer'
const CARD = 'wobbly border-[3px] border-[var(--border)] bg-[var(--card)] p-6 text-center'
const INPUT = 'wobbly-sm min-h-[48px] w-full border-2 border-[var(--border)] bg-[var(--card)] px-3 py-2 text-lg'
const chip = on => `wobbly-sm min-h-[48px] border-2 border-[var(--border)] px-4 py-2 font-hand text-lg cursor-pointer ${on ? 'bg-[var(--accent)] text-[var(--accent-foreground)] font-bold' : 'bg-[var(--card)]'}`

function Chips({ options, value, onChange, label }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap justify-center gap-2 mb-4">
      {options.map(([v, text]) => (
        <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)} className={chip(value === v)}>{text}</button>
      ))}
    </div>
  )
}

// ---------- 1. aim trainer ----------
const TOTAL = 30
const rndPos = () => ({ x: 8 + Math.random() * 84, y: 10 + Math.random() * 80 })

function AimTrainer() {
  const [g, setG] = useState({ phase: 'idle', hits: 0, miss: 0, sum: 0, pos: null, avg: 0 })
  const [best, setBest] = useState(() => load('aim-best'))
  const t0 = useRef(0)
  const start = () => { t0.current = performance.now(); setG({ phase: 'play', hits: 0, miss: 0, sum: 0, pos: rndPos(), avg: 0 }) }
  const hit = e => {
    e.stopPropagation()
    const now = performance.now(), sum = g.sum + now - t0.current, hits = g.hits + 1
    if (hits < TOTAL) { t0.current = now; setG({ ...g, hits, sum, pos: rndPos() }); return }
    const avg = Math.round(sum / TOTAL)
    if (!best || avg < best) { setBest(avg); save('aim-best', avg) }
    setG({ ...g, phase: 'done', hits, sum, avg, pos: null })
  }
  const miss = () => { if (g.phase === 'play') setG({ ...g, miss: g.miss + 1 }) }
  return (
    <div>
      <p className="text-center font-hand text-lg mb-3" aria-hidden={g.phase !== 'play'}>
        {g.phase === 'play' ? `מטרה ${g.hits + 1} מתוך ${TOTAL} · החטאות: ${g.miss}` : `30 מטרות, כמה שיותר מהר${best ? ` · השיא שלכם: ${best} מילישניות` : ''}`}
      </p>
      <div onPointerDown={miss} className="relative touch-none select-none overflow-hidden wobbly border-[3px] border-[var(--border)] bg-[var(--card)] h-[340px] md:h-[420px] mb-5">
        {g.phase === 'play' && (
          <button type="button" aria-label="מטרה" onPointerDown={hit}
            style={{ left: `${g.pos.x}%`, top: `${g.pos.y}%` }}
            className="absolute h-14 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-[var(--border)] bg-[var(--accent)] cursor-pointer touch-none" />
        )}
        {g.phase !== 'play' && (
          <div className="absolute inset-0 flex items-center justify-center">
            <button type="button" onClick={start} className={BTN}>{g.phase === 'done' ? '🔁 עוד סיבוב' : '🎯 מתחילים'}</button>
          </div>
        )}
      </div>
      <div aria-live="polite" className={CARD}>
        {g.phase === 'done' ? (
          <>
            <p className="font-display text-4xl font-bold mb-2">{g.avg} מילישניות בממוצע</p>
            <p className="text-lg">✅ פגיעות: {g.hits} · ❌ החטאות: {g.miss}{best === g.avg ? ' · 🏆 שיא חדש!' : ` · 🏆 שיא: ${best}`}</p>
          </>
        ) : <p className="text-lg">התוצאה תופיע כאן בסוף הסיבוב.</p>}
      </div>
    </div>
  )
}

// ---------- 2. number memory ----------
const rndNum = n => String(1 + Math.floor(Math.random() * 9)) + Array.from({ length: n - 1 }, () => Math.floor(Math.random() * 10)).join('')

function NumberMemory() {
  const [s, setS] = useState({ phase: 'idle', num: '', len: 3, ok: 0 })
  const [ans, setAns] = useState('')
  const [best, setBest] = useState(() => load('num-best'))
  const inp = useRef(null)
  const go = (len, ok) => { setAns(''); setS({ phase: 'show', num: rndNum(len), len, ok }) }
  useEffect(() => {
    if (s.phase !== 'show') return
    const t = setTimeout(() => setS(x => ({ ...x, phase: 'ask' })), (s.len + 1) * 1000)
    return () => clearTimeout(t)
  }, [s.phase, s.len, s.num])
  useEffect(() => { if (s.phase === 'ask') inp.current?.focus() }, [s.phase])
  const submit = e => {
    e.preventDefault()
    if (ans.trim() === s.num) { go(s.len + 1, s.len); return }
    if (s.ok && (!best || s.ok > best)) { setBest(s.ok); save('num-best', s.ok) }
    setS({ ...s, phase: 'result' })
  }
  return (
    <div className={`${CARD} min-h-[260px] flex flex-col items-center justify-center gap-4`} aria-live="polite">
      {s.phase === 'idle' && (<>
        <p className="text-lg">נראה לכם מספר למספר שניות. תזכרו אותו ותקלידו בדיוק.{best ? ` השיא שלכם: ${best} ספרות.` : ''}</p>
        <button type="button" onClick={() => go(3, 0)} className={BTN}>🧠 מתחילים</button>
      </>)}
      {s.phase === 'show' && (<>
        <p className="font-hand text-lg">שלב: {s.len} ספרות · תזכרו!</p>
        <p dir="ltr" className="font-display text-5xl md:text-6xl font-bold tracking-widest break-all">{s.num}</p>
      </>)}
      {s.phase === 'ask' && (
        <form onSubmit={submit} className="w-full max-w-xs flex flex-col gap-3">
          <label htmlFor="num-ans" className="font-display text-xl font-bold">איזה מספר היה שם?</label>
          <input id="num-ans" ref={inp} dir="ltr" inputMode="numeric" pattern="[0-9]*" autoComplete="off" value={ans}
            onChange={e => setAns(e.target.value.replace(/\D/g, ''))} className={`${INPUT} text-center text-3xl tracking-widest`} />
          <button type="submit" disabled={!ans} className={`${BTN} disabled:opacity-50`}>בדיקה</button>
        </form>
      )}
      {s.phase === 'result' && (<>
        <p className="font-display text-3xl font-bold">{s.ok ? `הגעתם ל-${s.ok} ספרות!` : 'הפעם לא הצלחתם לזכור 3 ספרות'}</p>
        <p dir="ltr" className="text-lg">המספר היה {s.num} · הקלדתם {ans || '—'}</p>
        <p className="text-lg">🏆 השיא שלכם: {best || 0} ספרות</p>
        <button type="button" onClick={() => go(3, 0)} className={BTN}>🔁 שוב</button>
      </>)}
    </div>
  )
}

// ---------- 3. silly story ----------
// Stories are first person and use only gender-neutral slots, so any word the child types still reads naturally.
const TYPES = {
  noun: ['שם עצם', 'למשל: כיסא'], verb: ['פועל בעבר, בגוף ראשון', 'למשל: קפצתי'], adj: ['תואר בזכר', 'למשל: ענק'], place: ['מקום', 'למשל: מערה'],
  num: ['מספר', 'למשל: 17'], animal: ['חיה', 'למשל: ג׳ירפה'], food: ['אוכל', 'למשל: פיצה'], name: ['שם מצחיק', 'למשל: פלפלון'],
}
const STORIES = [
  ['הטיול המוזר', 'place animal name verb adj food num', 'בבוקר אחד הגעתי למקום שנקרא {0}. שם פגשתי {1} וקראתי לזה {2}. פתאום {3} בלי להתכוון! הכול נראה {4}, אז אכלתי {5} ועשיתי {6} סיבובים מסביב לעצים.'],
  ['מכתב מהחלל', 'name noun adj verb num food place animal', 'שלום, כאן {0}, ואני שולח לך מכתב מהחלל! הנחתי את החללית ליד משהו שנקרא {6}. מצאתי שם {1} והכול היה {2}. מרוב התרגשות {3}. מספר החללית שלי הוא {4}. לארוחה אכלתי {5}, ואפילו פגשתי {7}.'],
  ['המסעדה המשוגעת', 'food adj animal name verb num noun place', 'נכנסתי למסעדה מוזרה וביקשתי {0}. הכול שם היה {1}! על הקיר היה ציור של {2}, והשף היה משהו בשם {3}. פתאום {4}, והמספר שהופיע על התפריט היה {5}. בסוף קיבלתי במתנה {6} ונסעתי הביתה דרך מקום שנקרא {7}.'],
  ['שיעור בבית הספר', 'noun verb place adj name num animal food', 'בבית הספר מצאתי {0} בתוך הילקוט. {1} מרוב הפתעה! המורה אמרה שזה הגיע ממקום שנקרא {2}, והכול בכיתה נראה {3}. מי שישב לידי, משהו בשם {4}, ספר עד {5}. בהפסקה ראיתי {6} ואכלתי {7}.'],
  ['אוצר הפיראטים', 'name place noun adj verb animal food num', 'הצטרפתי לצוות של קפטן {0}. הפלגנו למקום שנקרא {1} כדי לחפש {2}. הים היה {3}, ובאמצע הדרך {4}. ראיתי {5} על הסיפון, ובארוחה אכלנו {6}. מספר המפה הסודית היה {7}.'],
  ['יום הולדת לא רגיל', 'name food adj noun verb num place animal', 'אני רוצה לספר לכם על יום ההולדת של משהו בשם {0}. בתוך העוגה הסתתר: {1}. הכול נראה {2}, וקיבלנו במתנה {3}. פתאום {4}! על העוגה הייתה כתובת: {5}. המסיבה הייתה במקום שנקרא {6}, ושם הופיע {7}.'],
  ['ההמצאה הגדולה', 'noun adj verb name place num food animal', 'המצאתי מכונה חדשה שנקראת {3}. היא עובדת עם {0}, וכשלוחצים עליה הכול נהיה {1}. ביום הניסוי {2}! הבאתי אותה למקום שנקרא {4}, והיא קיבלה ציון {5}. שם היא הכינה {6} ואפילו {7}.'],
  ['הלילה בחצר', 'place animal verb adj noun name food num', 'בלילה אחד התעוררתי ושמעתי רעש. יצאתי למקום שנקרא {0} ופגשתי שם {1}. ממש מולי {2}! הכול היה {3}, ובידי החזקתי {4}. החלטתי לקרוא לזה {5}. הצעתי לזה לאכול {6}, ובסוף זה הראה לי את המספר {7}.'],
]

function SillyStory() {
  const [idx, setIdx] = useState(() => Math.floor(Math.random() * STORIES.length))
  const [vals, setVals] = useState([])
  const [shown, setShown] = useState(false)
  const [title, slotStr, text] = STORIES[idx]
  const slots = slotStr.split(' ')
  const ready = slots.every((_, i) => vals[i]?.trim())
  const another = () => { setIdx(i => (i + 1 + Math.floor(Math.random() * (STORIES.length - 1))) % STORIES.length); setVals([]); setShown(false) }
  return (
    <div>
      {!shown ? (
        <form onSubmit={e => { e.preventDefault(); if (ready) setShown(true) }}>
          <h2 className="font-display text-2xl font-bold text-center mb-1">{title}</h2>
          <p className="text-center font-hand text-lg mb-4">ממלאים {slots.length} מילים, ורק אחר כך רואים את הסיפור</p>
          <div className="grid sm:grid-cols-2 gap-3 mb-5">
            {slots.map((t, i) => (
              <label key={i} className="block text-start">
                <span className="font-hand text-lg font-bold">{i + 1}. {TYPES[t][0]}</span>
                <input value={vals[i] || ''} maxLength={24} placeholder={TYPES[t][1]} className={INPUT}
                  onChange={e => setVals(v => { const n = [...v]; n[i] = e.target.value; return n })} />
              </label>
            ))}
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <button type="submit" disabled={!ready} className={`${BTN} disabled:opacity-50`}>📜 להראות את הסיפור</button>
            <button type="button" onClick={another} className={chip(false)}>🔀 סיפור אחר</button>
          </div>
        </form>
      ) : (
        <div>
          <div aria-live="polite" className={`${CARD} text-start`}>
            <h2 className="font-display text-3xl font-bold text-center mb-3">{title}</h2>
            <p className="text-xl leading-loose">
              {text.split(/(\{\d+\})/).map((p, i) => {
                const m = p.match(/^\{(\d+)\}$/)
                return m ? <mark key={i} className="rounded bg-[var(--accent)] px-1 font-bold text-[var(--accent-foreground)]">{vals[+m[1]].trim()}</mark> : p
              })}
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3 mt-5 print:hidden">
            <button type="button" onClick={another} className={BTN}>🔀 סיפור אחר</button>
            <button type="button" onClick={() => setShown(false)} className={chip(false)}>✏️ לשנות מילים</button>
            <button type="button" onClick={() => window.print()} className={chip(false)}>🖨️ הדפסה</button>
          </div>
        </div>
      )}
    </div>
  )
}

// ---------- 4. random letter ----------
const HE = w('א ב ג ד ה ו ז ח ט י כ ל מ נ ס ע פ צ ק ר ש ת')
const HE_FINAL = w('ך ם ן ף ץ')
const EN = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

function RandomLetter() {
  const [lang, setLang] = useState('he')
  const [finals, setFinals] = useState(false)
  const [noRep, setNoRep] = useState(true)
  const [hist, setHist] = useState([])
  const pool = lang === 'en' ? EN : finals ? [...HE, ...HE_FINAL] : HE
  const reset = () => setHist([])
  const draw = () => {
    let h = hist
    let avail = noRep ? pool.filter(l => !h.includes(l)) : pool
    if (!avail.length) { h = []; avail = pool }
    setHist([...h, pick(avail)].slice(-30))
  }
  const cur = hist.at(-1)
  const left = pool.filter(l => !hist.includes(l)).length
  return (
    <div>
      <Chips label="שפה" value={lang} onChange={l => { setLang(l); reset() }} options={[['he', 'עברית'], ['en', 'English']]} />
      <div className="flex flex-wrap justify-center gap-2 mb-4">
        {lang === 'he' && <button type="button" aria-pressed={finals} onClick={() => { setFinals(f => !f); reset() }} className={chip(finals)}>עם אותיות סופיות (ך ם ן ף ץ)</button>}
        <button type="button" aria-pressed={noRep} onClick={() => { setNoRep(n => !n); reset() }} className={chip(noRep)}>בלי חזרות</button>
      </div>
      <div className={`${CARD} min-h-[220px] flex flex-col items-center justify-center mb-5`} aria-live="polite">
        {cur ? <p className="font-display text-[8rem] md:text-[10rem] leading-none font-bold buga-pop" key={hist.length}>{cur}</p> : <p className="text-lg">לוחצים כדי להגריל אות.</p>}
        {noRep && cur && <p className="font-hand text-lg mt-2">{left ? `נשארו ${left} אותיות` : 'כל האותיות יצאו, ההגרלה הבאה מתחילה סבב חדש'}</p>}
      </div>
      <div className="flex flex-wrap justify-center gap-3 mb-5">
        <button type="button" onClick={draw} className={BTN}>🎲 אות אחרת</button>
        <button type="button" onClick={reset} className={chip(false)}>↩️ מתחילים מחדש</button>
      </div>
      {hist.length > 1 && (
        <p className="text-center font-hand text-xl" dir={lang === 'en' ? 'ltr' : 'rtl'}>
          יצאו עד עכשיו: {hist.slice(0, -1).join(' · ')}
        </p>
      )}
    </div>
  )
}

// ---------- 5. nickname generator ----------
const NM = w('נמר אריה דולפין פיל דוב ינשוף שועל זאב דרקון רובוט נינג׳ה פינגווין קוף תנין צב ארנב סנאי חתול כלב תוכי נשר סוס קיפוד כריש תמנון לוויתן קנגורו פנדה ברק ענן כוכב ירח מלפפון פלפל חומוס פופקורן לימון אבטיח בלון פרפר ברדלס')
const NF = w('ג׳ירפה זברה חיפושית דבורה לטאה נמלה צפרדע ציפור חסידה פיצה בננה עגבנייה עוגייה סופה רוח שמש רקטה ספינה מגלשה גלידה חללית מצנחת טירה קופסה מפה')
const ADJ = w('מהיר חזק אמיץ שמח חכם גדול קטן קסום מבריק מצחיק שקט רועש זריז סקרן נוצץ זהוב כחול אדום ירוק רגוע נחמד נועז עליז זעיר פרוע רך אציל נלהב מרשים גבוה שובב אדיב בהיר נדיב חביב מתוק חד צעיר ותיק גמיש יציב ישר טוב עדין שחור לבן סגול כתום ורוד צהוב חם רענן חמוד נמרץ שלם מופלא פיקח קליל עצום נפלא חרוץ')
const TITLES = w('קפטן גנרל מאסטר אלוף סוכן פרופסור מלך רוזן שף בלש')
const FIN = { ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' }
const fem = a => { const l = a.at(-1); return `${a.slice(0, -1)}${FIN[l] || l}ה` }
const NOUNS = [...NM.map(n => [n, 0]), ...NF.map(n => [n, 1])]

function Nicknames() {
  const [letter, setLetter] = useState('')
  const make = L => {
    const ns = NOUNS.filter(n => !L || n[0][0] === L), as = ADJ.filter(a => !L || a[0] === L)
    const [n, f] = pick(ns.length ? ns : NOUNS)
    if (Math.random() < 0.3) return `${pick(TITLES)} ${n}`
    const a = pick(as.length ? as : ADJ)
    return `ה${n} ה${f ? fem(a) : a}`
  }
  const gen = L => { const s = new Set(); for (let i = 0; i < 60 && s.size < 6; i++) s.add(make(L)); return [...s] }
  const [list, setList] = useState(() => gen(''))
  const [copied, setCopied] = useState('')
  const matches = !letter || NOUNS.some(n => n[0][0] === letter) || ADJ.some(a => a[0] === letter)
  const copy = async x => { if (await copyText(x)) setCopied(x) }
  return (
    <div>
      <div className="max-w-xs mx-auto mb-4 text-start">
        <label htmlFor="nick-letter" className="font-hand text-lg font-bold">אות פותחת (לא שם!) — לא חובה</label>
        <input id="nick-letter" value={letter} maxLength={1} autoComplete="off" className={`${INPUT} text-center text-2xl`}
          onChange={e => { const L = FIN[e.target.value.slice(-1)] || e.target.value.slice(-1); const v = /[א-ת]/.test(L) ? L : ''; setLetter(v); setList(gen(v)); setCopied('') }} />
      </div>
      {!matches && <p className="text-center font-hand text-lg mb-3">אין הרבה כינויים שמתחילים באות הזאת, אז קיבלתם כינויים רגילים.</p>}
      <div className="grid sm:grid-cols-2 gap-3 mb-5" aria-live="polite">
        {list.map(x => (
          <button key={x} type="button" onClick={() => copy(x)} className={`${CARD} min-h-[48px] !p-4 font-display text-2xl font-bold cursor-pointer buga-pop`}>
            {x}{copied === x && <span className="block font-hand text-base">✅ הועתק</span>}
          </button>
        ))}
      </div>
      <div className="text-center">
        <button type="button" onClick={() => { setList(gen(letter)); setCopied('') }} className={BTN}>🎲 כינויים חדשים</button>
        <p className="font-hand text-lg mt-3">לוחצים על כינוי כדי להעתיק אותו</p>
      </div>
    </div>
  )
}

// ---------- 6. username generator ----------
const UA = w('Blue Red Green Swift Brave Cosmic Funny Silent Lucky Mighty Sunny Clever Wild Super Epic Tiny Giant Frosty Fiery Golden Silver Turbo Mega Happy Sleepy Rapid Shiny Crazy Cool Magic Bold Jolly Lively Noble Quick Stormy Wise Zany')
const UN = w('Tiger Panda Rocket Wizard Falcon Dragon Pixel Comet Robot Penguin Fox Wolf Eagle Dolphin Koala Otter Lion Owl Shark Turtle Bunny Cheetah Unicorn Ninja Pirate Knight Galaxy Thunder Cookie Pickle Waffle Muffin Meteor Phoenix Lizard Hamster Mango Cactus Banana Jet Viking')
const STYLE = {
  camel: (a, n) => a + n,
  under: (a, n) => `${a}_${n}`.toLowerCase(),
  lower: (a, n) => (a + n).toLowerCase(),
}

function Usernames() {
  const [num, setNum] = useState(true)
  const [style, setStyle] = useState('camel')
  const [max, setMax] = useState(12)
  const make = (nu, st, mx) => {
    const s = new Set()
    for (let i = 0; i < 300 && s.size < 6; i++) {
      const name = STYLE[st](pick(UA), pick(UN)) + (nu ? 10 + Math.floor(Math.random() * 90) : '')
      if (name.length <= mx) s.add(name)
    }
    return [...s]
  }
  const [list, setList] = useState(() => make(true, 'camel', 12))
  const [copied, setCopied] = useState('')
  const upd = (nu, st, mx) => { setNum(nu); setStyle(st); setMax(mx); setList(make(nu, st, mx)); setCopied('') }
  const copy = async x => { if (await copyText(x)) setCopied(x) }
  return (
    <div>
      <Chips label="סגנון" value={style} onChange={s => upd(num, s, max)} options={[['camel', 'BlueTiger'], ['under', 'blue_tiger'], ['lower', 'bluetiger']]} />
      <Chips label="אורך" value={max} onChange={m => upd(num, style, m)} options={[[8, 'עד 8 תווים'], [12, 'עד 12 תווים'], [99, 'בלי הגבלה']]} />
      <Chips label="מספר בסוף" value={num} onChange={n => upd(n, style, max)} options={[[true, 'עם מספר'], [false, 'בלי מספר']]} />
      <ul className="grid sm:grid-cols-2 gap-3 mb-5" aria-live="polite">
        {list.map(x => (
          <li key={x} className={`${CARD} !p-4 flex items-center justify-between gap-2`}>
            <span dir="ltr" className="font-display text-2xl font-bold break-all">{x}</span>
            <button type="button" onClick={() => copy(x)} className={chip(copied === x)}>{copied === x ? '✅ הועתק' : '📋 העתקה'}</button>
          </li>
        ))}
      </ul>
      <div className="text-center mb-6"><button type="button" onClick={() => upd(num, style, max)} className={BTN}>🎲 שמות חדשים</button></div>
      <div className="wobbly border-2 border-dashed border-[var(--border)] bg-[var(--card)] p-4">
        <h2 className="font-display text-xl font-bold mb-2">🛡️ כללי בטיחות לשם משתמש</h2>
        <ul className="list-disc pr-6 space-y-1 text-lg">
          <li>לא משתמשים בשם האמיתי, בשם המשפחה או בכינוי שכולם מכירים.</li>
          <li>לא כותבים גיל או שנת לידה, ולא את שם בית הספר או העיר.</li>
          <li>המספר בסוף הוא סתם מספר, לא תאריך לידה ולא מספר טלפון.</li>
          <li>הסיסמה היא סוד: לא משתפים אותה, גם לא עם חברים.</li>
          <li>פותחים חשבון במשחק או באתר רק יחד עם הורה.</li>
        </ul>
      </div>
    </div>
  )
}

// ---------- 7. plot generator ----------
const PLOT = [
  ['🦸 גיבור', ['ילדה סקרנית עם מצלמה ישנה', 'ילד שמבין שפה של חיות', 'דרקון קטן שמפחד מאש', 'רובוט שרוצה ללמוד לצחוק', 'חתול בלש', 'פינגווין שחולם לעוף', 'מכשפה מתחילה ששוכחת לחשים', 'פרופסור מפוזר', 'צב שרוצה להיות מהיר', 'נינג׳ה ביישן', 'כוכב ים שהגיע ליבשה', 'שף צעיר מאוד', 'שני אחים תאומים', 'סבתא עם אופנוע', 'ארנב נועז', 'חייזר שמבקר פה בפעם הראשונה', 'קוסם שאיבד את השרביט', 'שומר מגדלור', 'דבורה עצמאית', 'ילד עם נעליים מעופפות', 'ינשוף שלא אוהב את הלילה', 'נסיכה שמעדיפה לתקן מכונות', 'פיראט שמפחד ממים', 'אריה שאיבד את השאגה', 'ג׳ירפה שרוצה להיכנס הביתה']],
  ['📍 מקום', ['מגדלור בקצה העולם', 'יער שהעצים בו מדברים', 'תחנת חלל נטושה', 'מוזיאון בלילה', 'טירה על ענן', 'אי בלי שם', 'בית ספר מתחת לאדמה', 'ספינה בלב הים', 'הר געש ישן', 'עיר של זכוכית', 'מעבדה סודית', 'שוק קסמים', 'ספרייה אינסופית', 'מערה זוהרת', 'גן חיות בלילה', 'כפר בין ההרים', 'חנות צעצועים ישנה', 'מדבר של חול כחול', 'רכבת שלא נעצרת', 'גג של בניין גבוה', 'בריכה בלב היער', 'תחנת רכבת שכוחה', 'חווה בקצה העיר', 'פסגה מושלגת', 'חוף עם צדפים מדברים']],
  ['⚡ בעיה', ['המפה נעלמה', 'כל השעונים עצרו', 'צריך לחצות נהר בלי גשר', 'הצבעים נעלמים מהעולם', 'אף אחד לא זוכר את הדרך הביתה', 'הבלון הגדול נקרע', 'מישהו גנב את כל הצלילים', 'הגשם לא מפסיק', 'נגמר האוכל', 'יש רק שעה לפתור חידה', 'הדלת ננעלה והמפתח נעלם', 'חבר ממש עצוב', 'הרובוט התקלקל', 'החיות לא מוכנות להתעורר', 'ענן ענק חוסם את השמש', 'כל הסיפורים נמחקו מהספרים', 'צריך להחזיר משהו לבעליו עד הערב', 'מזג האוויר משתגע', 'האור כבה בכל העיר', 'איבדו את הקול', 'גשר שבור באמצע הדרך', 'מכונה שמכפילה הכול', 'אף אחד לא מבין את השפה', 'התחרות מתחילה והציוד חסר', 'פיל גדול חוסם את הכביש']],
  ['🌀 תפנית', ['מתברר שהחבר הכי טוב גרם לבעיה', 'מי שנראה כמו אויב מבקש עזרה', 'המפה הייתה הפוכה כל הזמן', 'הגיבור מגלה שיש לו כוח סודי', 'מישהו חדש מצטרף בדיוק בזמן', 'הפתרון היה מאחורי הדלת כל הזמן', 'הזמן חוזר אחורה', 'המקום מתחיל להשתנות', 'מתגלה שהחפץ יודע לדבר', 'פתאום יורד גשם של בלונים', 'הצל של הגיבור בורח', 'מתברר שצריך לעשות את ההפך', 'כולם מחליפים תפקידים', 'מגלים קבוצת חברים סודית', 'קול מסתורי מדבר מהשמיים', 'הגיבור מתכווץ לגודל זעיר', 'מתברר שהמפלצת רק רוצה חבר', 'המפתח פותח משהו אחר לגמרי', 'הקטן נהיה גדול והגדול נהיה קטן', 'יום אחד נוסף נשכח בלוח השנה', 'הדרך חוזרת אל ההתחלה', 'ציפור קטנה יודעת את התשובה', 'מישהו מכין ארוחה לכולם', 'הגיבור מגלה שהוא לא לבד']],
  ['🎒 חפץ', ['מפתח חלוד', 'מטרייה ענקית', 'שעון חול', 'פנס קסום', 'מחברת ריקה', 'כדור שלג', 'שרביט שבור', 'מצפן שמצביע על חברים', 'בלון אדום', 'תיק גב כבד', 'מראה קטנה', 'כובע של קוסם', 'סולם ארוך', 'פעמון כסוף', 'ספר בלי כותרת', 'נעל בודדת', 'שרשרת של צדפים', 'מחשבון שמדבר', 'מגדלור קטן מזכוכית', 'קופסת מוזיקה', 'עט שכותב לבד', 'חבל ארוך', 'משקפת ישנה', 'עוגה גדולה', 'אבן שמחממת']],
]

function PlotGenerator() {
  const roll = (cur, locked) => PLOT.map(([, opts], i) => (locked[i] ? cur[i] : pick(opts.filter(o => o !== cur[i]))))
  const [locked, setLocked] = useState(() => PLOT.map(() => false))
  const [parts, setParts] = useState(() => PLOT.map(([, o]) => pick(o)))
  return (
    <div>
      <ul className="space-y-3 mb-5" aria-live="polite">
        {PLOT.map(([label], i) => (
          <li key={label} className={`${CARD} !p-4 flex items-center justify-between gap-3 text-start`}>
            <div>
              <p className="font-hand text-lg text-[var(--muted-foreground)]">{label}</p>
              <p className="font-display text-2xl font-bold leading-snug">{parts[i]}</p>
            </div>
            <button type="button" aria-pressed={locked[i]} aria-label={`נעילת ${label.split(' ')[1]}`} onClick={() => setLocked(l => l.map((x, j) => (j === i ? !x : x)))} className={`${chip(locked[i])} shrink-0`}>
              {locked[i] ? '🔒 נעול' : '🔓 לנעול'}
            </button>
          </li>
        ))}
      </ul>
      <div className="text-center">
        <button type="button" onClick={() => setParts(p => roll(p, locked))} className={BTN}>🎲 מגרילים מחדש</button>
        <p className="font-hand text-lg mt-3">אהבתם חלק? נעלו אותו, והשאר יוגרלו מחדש</p>
      </div>
    </div>
  )
}

// ---------- page copy ----------
export default {
  'aim-trainer': {
    Component: AimTrainer,
    h1: '🎯 אימון כיוון',
    title: 'אימון כיוון: בדיקת מהירות ודיוק בעכבר ובמסך מגע',
    description: 'אימון כיוון חינם: 30 מטרות שמופיעות באקראי, ובסוף ממוצע תגובה במילישניות, פגיעות והחטאות. עובד בעכבר ובמסך מגע, והשיא נשמר אצלכם בדפדפן.',
    lead: 'כאן לוחצים על 30 מטרות שקופצות במקומות אקראיים, וגם רואים את הממוצע שלכם במילישניות, כמה פגעתם וכמה החטאתם.',
    guide: {
      title: 'אימון כיוון: איך משפרים מהירות ודיוק',
      intro: [
        'אימון כיוון הוא משחק קצר: מופיעות 30 מטרות, אחת אחרי השנייה, במקומות אקראיים על המסך. בכל פגיעה נמדד הזמן מהרגע שהמטרה הופיעה ועד הלחיצה, ובסוף מקבלים ממוצע במילישניות, מספר פגיעות ומספר החטאות. השיא האישי נשמר רק בדפדפן שלכם, ושום מידע לא נשלח לשום מקום.',
        'הזמן שנמדד כולל גם את התגובה למה שהופיע וגם את תנועת היד אל המטרה, ולכן הוא ארוך מזמן תגובה טהור. המספר המדויק פחות חשוב מהמגמה: אפשר להשוות בין עכבר, משטח מגע ומסך מגע, ולראות איך התוצאה משתפרת מסיבוב לסיבוב. לחיצה שפספסה את המטרה נספרת כהחטאה, ולכן כדאי לאזן בין מהירות לדיוק.',
      ],
      steps: ['לוחצים על "מתחילים". המטרה הראשונה מופיעה מיד.', 'לוחצים על כל עיגול מהר ככל האפשר. כל לחיצה מחוץ לעיגול נספרת כהחטאה.', 'אחרי 30 מטרות מופיעים הממוצע, הפגיעות וההחטאות.', 'רוצים לשפר? לוחצים "עוד סיבוב" ומנסים לעבור את השיא.'],
      ideasTitle: 'משחקים ואתגרים עם אימון כיוון',
      ideas: [
        ['תחרות משפחתית', 'כל אחד משחק סיבוב אחד, ומי שהממוצע שלו הנמוך ביותר מקבל את התור הראשון במשחק הבא.'],
        ['מד שיפור בכיתה', 'מודדים בתחילת השבוע ובסופו ורושמים על לוח. הילדים מגלים שתרגול משפר תוצאה.'],
        ['שני מכשירים', 'משווים בין עכבר למסך מגע, ושואלים איפה מהר יותר ואיפה מדויק יותר.'],
        ['חימום של דקה', 'לפני משחק מחשב או שיעור במחשב עושים סיבוב אחד כחימום ליד ולעין.'],
      ],
      faq: [
        { q: 'מהו זמן תגובה ממוצע בבדיקה כזו?', a: 'זמן תגובה פשוט לגירוי חזותי הוא בדרך כלל סביב רבע שנייה, אבל כאן נמדדת גם תנועה אל המטרה, ולכן התוצאות גבוהות יותר. הן תלויות במכשיר, בגודל המסך ובשיטת השליטה.' },
        { q: 'האם אימון כיוון משפר משחקי מחשב?', a: 'תרגול קצר ומונוטוני יכול לשפר דיוק ושליטה בעכבר, אבל משחקים תלויים גם בהחלטות ובהבנה של המשחק. כדאי להשתמש בו כחימום ולא כתחליף לתרגול במשחק עצמו.' },
        { q: 'למה התוצאה משתנה ממכשיר למכשיר?', a: 'גודל המסך, רגישות העכבר, איכות מסך המגע והאצבע שמשתמשים בה משפיעים על הזמן שלוקח להגיע למטרה.' },
        { q: 'האם נשמרים נתונים עליי?', a: 'לא. רק השיא שלכם נשמר, במכשיר שלכם בלבד. אם מוחקים נתוני אתר בדפדפן, השיא נמחק.' },
      ],
      related: [['זיכרון צבעים', '/tools/color-memory-game', 'עוד משחק לראש ולעיניים'], ['משחקים אונליין', '/online-games', 'כל המשחקים באתר'], ['חידות', '/tools/riddles', 'לחימום המוח']],
    },
  },

  'number-memory-test': {
    Component: NumberMemory,
    h1: '🧠 זיכרון מספרים',
    title: 'מבחן זיכרון מספרים: כמה ספרות אתם זוכרים?',
    description: 'מבחן זיכרון מספרים חינם: רואים מספר לכמה שניות, מקלידים מהזיכרון, ובכל הצלחה נוספת ספרה. בודקים עד כמה ספרות אתם מגיעים ושומרים שיא.',
    lead: 'כאן רואים מספר למספר שניות, מקלידים אותו מהזיכרון, ובכל פעם שמצליחים המספר מתארך בספרה אחת.',
    guide: {
      title: 'מבחן זיכרון מספרים: מהו טווח ספרות',
      intro: [
        'במבחן הזה מתחילים משלוש ספרות. המספר מוצג לזמן קצר, שנייה לכל ספרה ועוד שנייה אחת, ואז נעלם ואתם מקלידים אותו. כל הצלחה מוסיפה ספרה, ואחרי טעות אחת המבחן נגמר ומופיע השלב שהגעתם אליו. השיא נשמר בדפדפן שלכם בלבד.',
        'מה שנבדק כאן נקרא טווח ספרות, ומודד את הזיכרון לטווח קצר. אצל מבוגרים הטווח הוא בממוצע בערך שבע ספרות, פלוס מינוס שתיים, והוא משתנה מאדם לאדם ומשעה לשעה. ילדים בדרך כלל זוכרים פחות והטווח גדל עם הגיל. זה משחק ולא מבחן אבחוני, ותוצאה נמוכה בו לא אומרת שום דבר על חוכמה.',
      ],
      steps: ['לוחצים "מתחילים" ומתכוננים. המספר מופיע מיד.', 'מסתכלים ומנסים לזכור, למשל על ידי חלוקה לקבוצות של שתיים או שלוש ספרות.', 'כשהמספר נעלם, מקלידים אותו ולוחצים "בדיקה".', 'נכון? מקבלים מספר ארוך בספרה. טעיתם? רואים את השלב שהגעתם אליו ואת השיא.'],
      ideasTitle: 'משחקי זיכרון',
      ideas: [
        ['חלוקה לקבוצות', 'מנסים לזכור את המספר כשלוש קבוצות קטנות, כמו מספר טלפון. מי מצליח להגיע הכי רחוק?'],
        ['תחרות בכיתה', 'כל ילד משחק פעם אחת וכותב את השלב שלו. מדברים על שיטות שעזרו לזכור.'],
        ['שיטות זיכרון', 'מנסים לדמיין סיפור קצר מהספרות, ובודקים אם זה עוזר לשפר את התוצאה.'],
        ['מרוץ משפחתי', 'כל המשפחה משחקת ומשווה שיאים. אפשר לחזור על המשחק כל כמה ימים ולראות את השינוי.'],
      ],
      faq: [
        { q: 'מהו טווח ספרות?', a: 'כמה ספרות אדם מצליח לשחזר מיד אחרי ששמע או ראה אותן. הוא נחשב מדד פשוט לזיכרון לטווח קצר.' },
        { q: 'כמה ספרות אפשר לזכור בממוצע?', a: 'אצל מבוגרים בממוצע כשבע ספרות, פלוס מינוס שתיים. ילדים זוכרים בדרך כלל פחות, והטווח גדל עם הגיל.' },
        { q: 'איך משפרים זיכרון מספרים?', a: 'מחלקים לקבוצות, מקשרים מספרים לתאריכים או לסיפור קצר, ומתרגלים בשקט. עייפות והסחות דעת פוגעות בתוצאה.' },
        { q: 'האם זה מבחן אבחוני?', a: 'לא. זה משחק לבידור ולהכרת הזיכרון, ולא כלי אבחון. לשאלות על זיכרון או קשב פונים לאיש מקצוע.' },
      ],
      related: [['זיכרון צבעים', '/tools/color-memory-game', 'זיכרון לרצף צבעים'], ['משחקים אונליין', '/online-games', 'עוד משחקי חשיבה'], ['חידות', '/tools/riddles', 'אתגרים לראש']],
    },
  },

  'silly-story-fill-in': {
    Component: SillyStory,
    h1: '📜 סיפור מצחיק להשלמה',
    title: 'סיפור מצחיק להשלמה: משחק מילים לילדים',
    description: 'סיפור מצחיק להשלמה בעברית: ממלאים מילים לפי סוג (שם עצם, פועל, תואר, מקום) ומקבלים סיפור מופרך שאפשר להדפיס. 8 סיפורים מקוריים לילדים.',
    lead: 'כאן ממלאים בלי לראות את הסיפור שם עצם, פועל, תואר ועוד, ואז מגלים סיפור מצחיק שנבנה מהמילים שלכם.',
    guide: {
      title: 'סיפור להשלמה: איך משחקים וכותבים',
      intro: [
        'משחק ההשלמה פשוט: מי שממלא לא רואה את הסיפור, רק את סוג המילה שמבקשים ממנו, ולכן המילים שמתקבלות הן הפתעה גמורה. כשמחברים אותן לסיפור קורה בדיוק מה שהופך את המשחק למצחיק: משפטים הגיוניים נהיים משוגעים. כאן יש שמונה סיפורים מקוריים, וכל אחד מבקש בין שש לשמונה מילים.',
        'הסיפורים כתובים בגוף ראשון, והבקשות מנוסחות כך שכל מילה תתאים: שם עצם, פועל בעבר בגוף ראשון (כמו "קפצתי"), תואר בזכר, מקום, מספר, חיה, אוכל ו"שם מצחיק". כך הסיפור נשאר קריא בעברית גם כשהמילים מוזרות. במקום שמות אמיתיים כדאי להמציא שם מצחיק, כדי לשמור על פרטיות ועל כבוד לכולם.',
      ],
      steps: ['קוראים את סוגי המילים ומשלימים אותן בטופס, בלי להציץ בסיפור.', 'לוחצים "להראות את הסיפור". המילים שלכם מודגשות בצבע.', 'קוראים בקול. הילדים צוחקים והמבוגרים מתפלאים.', 'רוצים עוד? "סיפור אחר", או "הדפסה" כדי לקחת הביתה.'],
      ideasTitle: 'ככה משחקים עם סיפורים להשלמה',
      ideas: [
        ['שני שחקנים', 'אחד ממלא את המילים בלי לראות, והשני מקריא את הסיפור בקול דרמטי.'],
        ['כיתה שלמה', 'כל ילד נותן מילה אחת, והמורה מקלידה. הסיפור המשותף מוקרן על הלוח.'],
        ['כתבו סיפור משלכם', 'אחרי כמה סיפורים, ילדים כותבים סיפור קצר משלהם עם חורים, ונותנים לחברים להשלים.'],
        ['שיעור לשון', 'משתמשים במשחק כדי לתרגל סוגי מילים: מהו שם עצם? מהו פועל בעבר? מהו תואר?'],
      ],
      faq: [
        { q: 'מהו סיפור להשלמה?', a: 'סיפור עם חורים במקום מילים. כל חור מבקש סוג מילה, והמילים שממלאים בו יוצרים בסוף סיפור מצחיק.' },
        { q: 'למה הסיפורים בגוף ראשון?', a: 'בעברית יש התאמה במין ובמספר בין מילים, ולכן בגוף ראשון, עם פועל בגוף ראשון ותואר בזכר, כל מילה מתאימה.' },
        { q: 'אפשר להדפיס את הסיפור?', a: 'כן. אחרי שמתקבל הסיפור לוחצים על "הדפסה" ומדפיסים או שומרים כקובץ.' },
        { q: 'האם המילים נשמרות?', a: 'לא. המילים נשארות במכשיר שלכם ולא נשלחות לשום מקום.' },
      ],
      related: [['מילה אקראית', '/tools/random-word-generator', 'מילים לסיפורים'], ['שוברי לשון', '/tools/tongue-twisters', 'משחקי מילים אחרים'], ['חידות', '/tools/riddles', 'עוד משחקי מילים']],
    },
  },

  'random-letter-generator': {
    Component: RandomLetter,
    h1: '🅰️ מחולל אותיות אקראיות',
    title: 'אות אקראית: מחולל אותיות בעברית ובאנגלית',
    description: 'מחולל אות אקראית בעברית או באנגלית, עם מצב בלי חזרות עד שכל האותיות יוצאות והיסטוריה. מושלם לארץ עיר, למשחקי מילים ולפעילויות בכיתה.',
    lead: 'כאן מגרילים אות אקראית בעברית או באנגלית, בגדול על המסך, ואפשר לבחור בלי חזרות כדי שלא תצא אותה אות פעמיים.',
    guide: {
      title: 'אות אקראית: מחולל לארץ עיר ולמשחקי מילים',
      intro: [
        'המחולל מגריל אות מהאלפבית העברי, 22 האותיות, או מהאלפבית האנגלי, 26 האותיות. אפשר להוסיף גם את האותיות הסופיות ך ם ן ף ץ, אבל הן כבויות כברירת מחדל, כי מילים כמעט אף פעם לא מתחילות בהן. במצב "בלי חזרות" כל אות יוצאת פעם אחת בלבד, עד שכל האותיות יצאו וסבב חדש מתחיל.',
        'ההגרלה מתאימה לארץ עיר, למשחקי מילים, לחימום בשיעור ולכל מצב שבו צריך אות כדי להתחיל. היסטוריית האותיות שיצאו מוצגת מתחת, כדי שאפשר יהיה לזכור מה כבר שיחקתם. אפשר גם להפוך את ההגרלה לשיעור: מי מצליח להגיד חמש מילים באות שיצאה?',
      ],
      steps: ['בוחרים עברית או English.', 'מחליטים אם להפעיל "בלי חזרות" ואם להוסיף אותיות סופיות.', 'לוחצים "אות אחרת". האות מופיעה בגדול על המסך.', 'מתחילים משחק חדש בלחיצה על "מתחילים מחדש".'],
      ideasTitle: 'משחקים עם אות אקראית',
      ideas: [
        ['ארץ עיר', 'מגרילים אות, וכל השחקנים כותבים ארץ, עיר, חיה, צמח ועוד שמתחילים בה. מי שסיים ראשון אומר "עצור".'],
        ['חמש מילים בדקה', 'מגרילים אות, ובדקה אחת כל ילד כותב כמה שיותר מילים שמתחילות בה.'],
        ['סיפור באות אחת', 'מגרילים אות ומנסים לספר סיפור קצר שרוב המילים בו מתחילות בה.'],
        ['אותיות באנגלית', 'מגרילים אות באנגלית ומחפשים חפצים בחדר ששמם באנגלית מתחיל בה.'],
      ],
      faq: [
        { q: 'איך מגרילים אות אקראית בעברית?', a: 'לוחצים על "אות אחרת". המחולל בוחר אות באקראי מ-22 האותיות של האלפבית העברי.' },
        { q: 'מה עושה מצב "בלי חזרות"?', a: 'כל אות יוצאת פעם אחת בלבד, עד שכל האותיות נגמרות, ואז מתחיל סבב חדש.' },
        { q: 'למה האותיות הסופיות כבויות?', a: 'כי ך, ם, ן, ף, ץ מופיעות בסוף מילים בלבד. אפשר להפעיל אותן אם רוצים אתגר מיוחד.' },
        { q: 'אפשר להשתמש בזה למשחק ארץ עיר?', a: 'כן, זה בדיוק מה שהכלי נועד לו. מגרילים אות, ומשחקים את הסבב.' },
      ],
      related: [['ארץ עיר', '/tools/eretz-ir', 'המשחק עצמו, ותשובות לכל אות'], ['מילה אקראית', '/tools/random-word-generator', 'מילים מכל הקבוצות'], ['חידות', '/tools/riddles', 'עוד משחקי מילים']],
    },
  },

  'nickname-generator': {
    Component: Nicknames,
    h1: '😎 מחולל כינויים',
    title: 'מחולל כינויים לילדים: כינוי מצחיק וחביב בלחיצה',
    description: 'מחולל כינויים מצחיקים וחמודים לילדים, כמו הנמר המהיר וקפטן מלפפון. אפשר לבחור אות פותחת. בלי להקליד שם, ובלי כינויים פוגעניים. חינם.',
    lead: 'כאן מקבלים בלחיצה שישה כינויים מצחיקים וחביבים, למשל הנמר המהיר או קפטן מלפפון, ואפשר לבקש שיתחילו באות שבוחרים.',
    guide: {
      title: 'כינויים מצחיקים: איך ממציאים כינוי טוב',
      intro: [
        'המחולל מחבר שם עצם עם תואר, ויוצר כינויים כמו "הדולפין הזריז" או "הפיצה המבריקה", או מוסיף תואר כבוד כמו "קפטן", "גנרל" או "אלוף" לפני שם עצם. התארים מותאמים למין של שם העצם, כך שהכינוי נשמע טבעי בעברית. כל הרשימות נבחרו בקפידה, ואין בהן מילים פוגעות.',
        'אפשר להקליד אות אחת בלבד, לא שם, והמחולל ינסה להתאים כינוי שמתחיל בה. אין צורך לכתוב את השם של הילד, ולא כדאי. כינוי מצחיק משמש כשם במשחקים, בצוותים, בחוגים ובכיתה, בלי לחשוף שם אמיתי. אם מצאתם כינוי שאהבתם, לוחצים עליו כדי להעתיק.',
      ],
      steps: ['רוצים אות פותחת? מקלידים אות אחת בעברית בשדה (לא שם!). אפשר גם לדלג.', 'לוחצים "כינויים חדשים" עד שמוצאים כינוי שמצחיק.', 'לוחצים על הכינוי כדי להעתיק אותו.', 'משתמשים בו במשחק, בקבוצה או בכיתה.'],
      ideasTitle: 'מה עושים עם כינויים',
      ideas: [
        ['כינוי לצוות', 'מחלקים את הכיתה לקבוצות, וכל קבוצה מגרילה לעצמה כינוי קבוצתי.'],
        ['יום הכינויים', 'בפעילות אחת כל ילד נקרא בכינוי שהוגרל לו, ולכל כינוי מציירים דמות.'],
        ['סיפור על הכינוי', 'כל ילד ממציא סיפור קצר על הכינוי שיצא לו: מי הוא ומה הוא אוהב?'],
        ['משחק היכרות', 'כל ילד מציג את עצמו בכינוי שהמציא, ואחרים מנחשים למה הוא מתאים לו.'],
      ],
      faq: [
        { q: 'איך מחוללים כינוי מצחיק?', a: 'לוחצים "כינויים חדשים". המחולל מחבר שם עצם וצירוף כמו תואר או תואר כבוד.' },
        { q: 'האם הכינויים מתאימים לילדים?', a: 'כן. הרשימות נכתבו לילדים, והן מכילות רק מילים חביבות ומצחיקות, בלי מילים פוגעות.' },
        { q: 'צריך להקליד את השם שלי?', a: 'לא, וגם לא מומלץ. אפשר להקליד רק אות אחת, כדי שהכינוי יתחיל בה.' },
        { q: 'אפשר להשתמש בכינוי כשם משתמש?', a: 'כן, אבל כדאי להיעזר במחולל שמות משתמש באנגלית, ולא לכלול פרטים אישיים בשם המשתמש.' },
      ],
      related: [['מילה אקראית', '/tools/random-word-generator', 'עוד מילים לכינויים'], ['מחולל עלילות', '/tools/plot-generator', 'סיפור לכינוי']],
    },
  },

  'username-generator': {
    Component: Usernames,
    h1: '🆔 מחולל שמות משתמש',
    title: 'מחולל שמות משתמש לילדים: BlueTiger42 ועוד',
    description: 'מחולל שמות משתמש באנגלית למשחקים, בלי שם אמיתי ובלי אימוג׳י. בוחרים אורך וסגנון, מעתיקים בלחיצה, וקוראים כללי בטיחות לילדים ברשת.',
    lead: 'כאן מקבלים שמות משתמש באנגלית למשחקים, כמו BlueTiger42, בלי פרטים אישיים, עם בחירת אורך וסגנון והעתקה בלחיצה.',
    guide: {
      title: 'שם משתמש בטוח לילדים: איך בוחרים נכון',
      intro: [
        'המחולל מחבר תואר ושם עצם באנגלית, כמו "BlueTiger", "swift_fox" או "CosmicPanda". אפשר להוסיף בסוף מספר בן שתי ספרות, לבחור כמה תווים מותר לשם, ולבחור סגנון: אותיות גדולות וקטנות, קו תחתון או אותיות קטנות בלבד. השמות אינם כוללים אימוג׳י או תווים מיוחדים, כך שמתאימים כמעט לכל משחק ואתר.',
        'שם משתמש הוא החלק הציבורי של החשבון, ולכן הוא צריך לשמור על הילד. לא כוללים בו את השם האמיתי, את הגיל או שנת הלידה, את שם בית הספר או את העיר. המספר בסוף הוא סתם מספר ולא תאריך. פותחים חשבון חדש יחד עם הורה, ולעולם לא מספרים את הסיסמה לאף אחד.',
      ],
      steps: ['בוחרים סגנון, אורך מקסימלי ואם להוסיף מספר.', 'לוחצים "שמות חדשים" עד שמוצאים שם שאוהבים.', 'לוחצים "העתקה" ומדביקים בטופס ההרשמה.', 'לפני ההרשמה בודקים עם הורה שהשם לא חושף פרטים אישיים.'],
      ideasTitle: 'עוד שימושים לשמות',
      ideas: [
        ['שם לצוות', 'גם צוות משחק או קבוצת חברים יכולים לבחור שם משותף מהרשימה.'],
        ['שיעור בטיחות ברשת', 'מציגים שם טוב ושם שחושף פרטים, וילדים מזהים איזה בטוח ולמה.'],
        ['עוד שם בכיס', 'שומרים כמה שמות שמוצאים, למקרה שהשם שרוצים כבר תפוס.'],
        ['שם לדמות', 'אפשר להשתמש בשם גם כשם לדמות בסיפור או במשחק דמיון.'],
      ],
      faq: [
        { q: 'איך בוחרים שם משתמש בטוח לילד?', a: 'בלי שם אמיתי, גיל, שנת לידה, בית ספר, עיר או מספר טלפון. שם מצחיק או דמיוני הוא הבחירה הטובה ביותר.' },
        { q: 'למה לא להשתמש בשם האמיתי?', a: 'כי שם משתמש נראה לכל מי שנמצא במשחק או באתר, והוא יכול לחשוף את זהות הילד לזרים.' },
        { q: 'האם המחולל שומר את השמות?', a: 'לא. השמות נוצרים אצלכם בדפדפן ולא נשלחים או נשמרים בשום מקום.' },
        { q: 'מה אם השם תפוס?', a: 'מגרילים שם נוסף או מוסיפים מספר אחר. אפשר גם לבחור סגנון אחר.' },
      ],
      related: [['מחולל כינויים', '/tools/nickname-generator', 'כינוי בעברית'], ['מילה אקראית', '/tools/random-word-generator', 'עוד רעיונות לשמות']],
    },
  },

  'plot-generator': {
    Component: PlotGenerator,
    h1: '📚 מחולל עלילות',
    title: 'מחולל עלילות: רעיון לסיפור לילדים בכתיבה יוצרת',
    description: 'מחולל עלילות לכתיבה יוצרת: מגרילים גיבור, מקום, בעיה, תפנית וחפץ, נועלים את מה שאהבתם ומגרילים מחדש את השאר. רעיונות מקוריים לילדים.',
    lead: 'כאן מגרילים גיבור, מקום, בעיה, תפנית וחפץ, ואפשר לנעול חלק שאהבתם ולהגריל מחדש את השאר, כדי לכתוב סיפור משלכם.',
    guide: {
      title: 'מחולל עלילות: איך כותבים סיפור מהחלקים',
      intro: [
        'כל סיפור טוב נבנה מכמה חלקים: מי הגיבור, איפה זה קורה, איזו בעיה צריך לפתור, איזו תפנית מפתיעה וחפץ שמופיע בדרך. המחולל מציע בכל קטגוריה יותר מ-25 אפשרויות מקוריות, ובכל הגרלה משלב ביניהן. אם אחד החלקים מצא חן בעיניכם, נועלים אותו ומגרילים מחדש רק את האחרים.',
        'כדי להפוך את החלקים לסיפור שלם, כדאי להשתמש במבנה פשוט: פתיחה, שבה מכירים את הגיבור ואת המקום; סיבוך, שבו מופיעה הבעיה; שיא, שבו התפנית משנה את הכול; ופתרון, שבו הבעיה נפתרת והגיבור השתנה. החפץ יכול להופיע בכל אחד מהשלבים. אין תשובה אחת נכונה, ואפשר גם לשבור את הכללים.',
      ],
      steps: ['לוחצים "מגרילים מחדש" עד שמוצאים צירוף שמעניין אתכם.', 'נעלו חלק שאהבתם, והגרילו שוב את השאר.', 'כתבו פסקה לכל שלב: פתיחה, סיבוך, שיא ופתרון.', 'קראו את הסיפור בקול למשפחה או לכיתה.'],
      ideasTitle: 'פעילויות כתיבה עם עלילה מוגרלת',
      ideas: [
        ['סיפור בארבע פסקאות', 'כל פסקה היא שלב: פתיחה, סיבוך, שיא ופתרון. אפשר גם לצייר סצנה לכל פסקה.'],
        ['אותה עלילה, סיפורים שונים', 'כל ילד כותב סיפור לפי אותם חמישה חלקים, ובסוף משווים כמה סיפורים שונים יצאו.'],
        ['כתיבה בזוגות', 'כל אחד כותב חצי סיפור, מחליפים ומשלימים אחד לשני.'],
        ['סיפור בעל פה', 'מספרים סיפור לפי החלקים בלי לכתוב, ועוברים לסירוגין משפט אחר משפט.'],
      ],
      faq: [
        { q: 'איך כותבים סיפור לפי מחולל עלילות?', a: 'מגרילים חמישה חלקים וכותבים סיפור קצר שכולל את כולם, לפי פתיחה, סיבוך, שיא ופתרון.' },
        { q: 'מהם חלקי העלילה?', a: 'פתיחה (מכירים את הגיבור והמקום), סיבוך (מופיעה בעיה), שיא (רגע המתח או התפנית) ופתרון (הבעיה נפתרת).' },
        { q: 'מה עושה כפתור הנעילה?', a: 'חלק נעול נשאר במקומו בכל הגרלה חדשה, ורק החלקים האחרים משתנים.' },
        { q: 'האם הרעיונות מתאימים לילדים?', a: 'כן. כל האפשרויות מקוריות ונכתבו לילדים, בלי תכנים מפחידים או בעייתיים.' },
      ],
      related: [['מחולל רעיונות לציור', '/tools/drawing-prompt', 'מציירים סצנה מהסיפור'], ['מילה אקראית', '/tools/random-word-generator', 'עוד מילים לסיפור'], ['חידות', '/tools/riddles', 'משחקי חשיבה']],
    },
  },
}
