import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ENGLISH_TOPICS } from '../../../data/englishWords'
import { BABY_NAMES, LETTERS } from '../../../data/babyNames'
import { BOX, BTN, ON, OFF, CopyButton, Choice } from './text.jsx'

// ---------- shared helpers ----------
const pick = a => a[Math.floor(Math.random() * a.length)]
const shuffle = a => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]] } return r }
const INPUT = 'wobbly-sm min-h-[48px] w-full border-2 border-[var(--border)] bg-[var(--card)] px-3 py-2 text-lg'
const CARD = 'wobbly border-[3px] border-[var(--border)] bg-[var(--card)] p-5 text-center'
const OPT = `${BTN} w-full text-lg`

// ---------- 1. quiz board ----------
const KEY = 'quiz-board-v1'
const POINTS = [100, 200, 300, 400, 500]
const emptyCat = () => ({ name: '', qs: POINTS.map(() => ({ q: '', a: '' })) })
const cleanBoard = d => {
  if (!d || !Array.isArray(d.cats)) throw new Error('bad board')
  const cats = d.cats.slice(0, 5).map(c => ({
    name: String(c?.name || '').slice(0, 40),
    qs: POINTS.map((_, i) => ({ q: String(c?.qs?.[i]?.q || '').slice(0, 300), a: String(c?.qs?.[i]?.a || '').slice(0, 200) })),
  }))
  while (cats.length < 5) cats.push(emptyCat())
  return cats
}
const mk = (name, rows) => ({ name, qs: rows.map(([q, a]) => ({ q, a })) })
const DEMO = [
  mk('חיות', [['כמה רגליים יש לעכביש?', '8'], ['מהי החיה היבשתית הגדולה ביותר?', 'הפיל האפריקאי'], ['איך קוראים לצעיר של צפרדע?', 'ראשן'], ['איזו חיה ישנה כשהיא תלויה הפוכה?', 'עטלף'], ['איזה יונק מטיל ביצים?', 'ברווזן (פלטיפוס) או קיפוד נמלים']]),
  mk('גאוגרפיה', [['מהי בירת ישראל?', 'ירושלים'], ['איזה נהר זורם מהכנרת אל ים המלח?', 'הירדן'], ['מהו האוקיינוס הגדול בעולם?', 'האוקיינוס השקט'], ['באיזו יבשת נמצאת מצרים?', 'אפריקה'], ['מהו ההר הגבוה בעולם?', 'האוורסט']]),
  mk('מדע', [['איזה כוכב לכת קרוב ביותר לשמש?', 'חמה'], ['איזה גז אנחנו נושמים כדי לחיות?', 'חמצן'], ['איך קוראים לתהליך שבו צמחים מייצרים מזון מאור שמש?', 'פוטוסינתזה'], ['כמה כוכבי לכת יש במערכת השמש?', '8'], ['מהו הסימן הכימי של מים?', 'H2O']]),
  mk('חגים', [['איזה חג אוכלים בו סופגניות?', 'חנוכה'], ['באיזה חג קוראים במגילה?', 'פורים'], ['כמה נרות מדליקים ביום האחרון של חנוכה, כולל השמש?', '9'], ['באיזה חג יושבים בסוכה?', 'סוכות'], ['כמה שבטים היו לעם ישראל?', '12']]),
  mk('חשבון', [['כמה זה 7 כפול 8?', '56'], ['מה חצי מ־90?', '45'], ['כמה צלעות יש למשושה?', '6'], ['כמה דקות יש בשלוש שעות?', '180'], ['מה סכום הזוויות במשולש?', '180 מעלות']]),
]

function QuizBoard() {
  const [cats, setCats] = useState(() => { try { return cleanBoard(JSON.parse(localStorage.getItem(KEY))) } catch { return Array.from({ length: 5 }, emptyCat) } })
  const [mode, setMode] = useState('edit')
  const [io, setIo] = useState('')
  const [msg, setMsg] = useState('')
  const [teamN, setTeamN] = useState(2)
  const [names, setNames] = useState(['קבוצה 1', 'קבוצה 2', 'קבוצה 3', 'קבוצה 4'])
  const [scores, setScores] = useState([0, 0, 0, 0])
  const [used, setUsed] = useState([])
  const [cur, setCur] = useState(null)
  const [shown, setShown] = useState(false)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify({ cats })) } catch { /* private mode: the board is just not remembered */ } }, [cats])

  const setCat = (ci, f) => setCats(cs => cs.map((c, i) => i === ci ? f(c) : c))
  const active = cats.map((c, ci) => ({ ...c, ci })).filter(c => c.qs.some(x => x.q.trim()))
  const start = () => { setScores([0, 0, 0, 0]); setUsed([]); setCur(null); setMode('play') }
  const doImport = () => { try { setCats(cleanBoard(JSON.parse(io))); setMsg('הלוח נטען.') } catch { setMsg('לא הצלחנו לקרוא את הטקסט. מעתיקים בדיוק את מה שיוצא מכפתור הייצוא.') } }
  const award = t => { if (t !== null) setScores(s => s.map((v, i) => i === t ? v + POINTS[cur.r] : v)); setUsed(u => [...u, `${cur.ci}-${cur.r}`]); setCur(null); setShown(false) }

  if (mode === 'play') {
    const q = cur && cats[cur.ci]
    return (
      <div>
        <div className="grid gap-2 mb-4" style={{ gridTemplateColumns: `repeat(${teamN}, minmax(0, 1fr))` }} aria-live="polite">
          {names.slice(0, teamN).map((n, i) => <div key={i} className={CARD + ' !p-2'}><p className="font-hand text-base truncate">{n}</p><p className="font-display text-3xl font-bold">{scores[i]}</p></div>)}
        </div>
        <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${active.length || 1}, minmax(0, 1fr))` }}>
          {active.map(c => <div key={c.ci} className="font-display font-bold text-center text-sm md:text-lg py-2 break-words">{c.name || `נושא ${c.ci + 1}`}</div>)}
          {POINTS.map((p, r) => active.map(c => {
            const key = `${c.ci}-${r}`, off = used.includes(key) || !c.qs[r].q.trim()
            return <button key={key} type="button" disabled={off} onClick={() => { setCur({ ci: c.ci, r }); setShown(false) }} aria-label={`${c.name || 'נושא'} ${p} נקודות`}
              className={`${BTN} !px-1 text-2xl md:text-4xl ${off ? 'opacity-30' : ON}`}>{p}</button>
          }))}
        </div>
        <div className="mt-5 text-center"><button type="button" onClick={() => setMode('edit')} className={`${BTN} ${OFF}`}>✏️ חזרה לעריכה</button></div>
        {cur && (
          <div role="dialog" aria-modal="true" aria-label="שאלה" className="fixed inset-0 z-50 overflow-auto bg-[var(--background)] p-4 flex flex-col items-center justify-center gap-6 text-center">
            <p className="font-hand text-xl">{q.name} · {POINTS[cur.r]} נקודות</p>
            <p className="font-display text-3xl md:text-5xl font-bold leading-snug max-w-3xl break-words">{q.qs[cur.r].q}</p>
            <div aria-live="polite" className="min-h-[3rem]">{shown && <p className="font-display text-2xl md:text-4xl text-[var(--accent)] font-bold break-words">{q.qs[cur.r].a || '—'}</p>}</div>
            {!shown ? <button type="button" onClick={() => setShown(true)} className={`${BTN} ${ON} text-xl`}>הצג תשובה</button> : (
              <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="למי הנקודות?">
                {names.slice(0, teamN).map((n, i) => <button key={i} type="button" onClick={() => award(i)} className={`${BTN} ${ON}`}>✔ {n}</button>)}
                <button type="button" onClick={() => award(null)} className={`${BTN} ${OFF}`}>אף קבוצה</button>
              </div>
            )}
            <button type="button" onClick={() => { setCur(null); setShown(false) }} className="underline min-h-[48px]">חזרה ללוח בלי לסמן</button>
          </div>
        )}
      </div>
    )
  }

  return (
    <div>
      <div className="flex flex-wrap justify-center gap-2 mb-4">
        <button type="button" onClick={() => setCats(DEMO.map(d => ({ ...d })))} className={`${BTN} ${OFF}`}>📚 טעינת לוח לדוגמה</button>
        <button type="button" onClick={() => setCats(Array.from({ length: 5 }, emptyCat))} className={`${BTN} ${OFF}`}>🧹 לוח ריק</button>
      </div>
      <p className="text-center mb-2">עד 5 נושאים, ובכל נושא 5 שאלות: מ־100 עד 500 נקודות. נושא או שאלה ריקים פשוט לא יופיעו. הלוח נשמר בדפדפן הזה.</p>
      {cats.map((c, ci) => (
        <details key={ci} className="mb-2 wobbly-sm border-2 border-[var(--border)] bg-[var(--card)] p-3">
          <summary className="cursor-pointer min-h-[48px] flex items-center font-display font-bold text-lg">נושא {ci + 1}: {c.name || '(ריק)'}</summary>
          <input aria-label={`שם נושא ${ci + 1}`} placeholder="שם הנושא" maxLength={40} value={c.name} onChange={e => setCat(ci, x => ({ ...x, name: e.target.value }))} className={`${INPUT} mb-3`} />
          {c.qs.map((x, r) => (
            <div key={r} className="grid gap-2 md:grid-cols-2 mb-3">
              <input aria-label={`שאלה ל־${POINTS[r]} נקודות`} placeholder={`שאלה ל־${POINTS[r]}`} maxLength={300} value={x.q} onChange={e => setCat(ci, k => ({ ...k, qs: k.qs.map((y, j) => j === r ? { ...y, q: e.target.value } : y) }))} className={INPUT} />
              <input aria-label={`תשובה ל־${POINTS[r]} נקודות`} placeholder="תשובה" maxLength={200} value={x.a} onChange={e => setCat(ci, k => ({ ...k, qs: k.qs.map((y, j) => j === r ? { ...y, a: e.target.value } : y) }))} className={INPUT} />
            </div>
          ))}
        </details>
      ))}
      <h2 className="font-display text-xl font-bold text-center mt-5">קבוצות</h2>
      <Choice label="מספר קבוצות" value={teamN} onChange={setTeamN} options={[[2, '2 קבוצות'], [3, '3 קבוצות'], [4, '4 קבוצות']]} />
      <div className="grid gap-2 sm:grid-cols-2 mb-4">
        {names.slice(0, teamN).map((n, i) => <input key={i} aria-label={`שם קבוצה ${i + 1}`} maxLength={20} value={n} onChange={e => setNames(a => a.map((v, j) => j === i ? e.target.value : v))} className={INPUT} />)}
      </div>
      <div className="text-center mb-6"><button type="button" disabled={!active.length} onClick={start} className={`${BTN} ${ON} text-xl disabled:opacity-50`}>▶️ מתחילים לשחק</button></div>
      <h2 className="font-display text-xl font-bold text-center">שיתוף והעברה</h2>
      <p className="text-center mb-2">מייצאים את הלוח לטקסט כדי לשמור או לשלוח למורה אחרת, ומדביקים טקסט כדי לטעון לוח.</p>
      <textarea aria-label="טקסט הלוח" dir="ltr" value={io} onChange={e => setIo(e.target.value)} className={BOX} />
      <div className="flex flex-wrap justify-center gap-2 mt-3">
        <button type="button" onClick={() => { setIo(JSON.stringify({ cats })); setMsg('הלוח יצא לתיבה, אפשר להעתיק.') }} className={`${BTN} ${OFF}`}>📤 ייצוא</button>
        <CopyButton text={io} />
        <button type="button" disabled={!io.trim()} onClick={doImport} className={`${BTN} ${OFF} disabled:opacity-50`}>📥 ייבוא</button>
      </div>
      <p aria-live="polite" className="text-center mt-2 min-h-[1.5rem]">{msg}</p>
    </div>
  )
}

// ---------- 2. friendship test ----------
const FQ = [
  ['מה הצבע האהוב עליי?', ['אדום', 'כחול', 'ירוק', 'צהוב', 'סגול', 'ורוד']],
  ['מה האוכל האהוב עליי?', ['פיצה', 'פסטה', 'שניצל', 'פלאפל', 'סושי', 'המבורגר']],
  ['איזו חיה אני הכי אוהב/ת?', ['כלב', 'חתול', 'סוס', 'דולפין', 'אריה', 'ארנב']],
  ['מה העונה האהובה עליי?', ['קיץ', 'חורף', 'אביב', 'סתיו']],
  ['איזה טעם גלידה אני בוחר/ת?', ['שוקולד', 'וניל', 'תות', 'פיסטוק', 'לימון', 'קרמל']],
  ['מה התחביב האהוב עליי?', ['ספורט', 'ציור ויצירה', 'משחקי מחשב', 'קריאה', 'מוזיקה', 'בישול']],
  ['איזה סוג סרט אני אוהב/ת?', ['קומדיה', 'הרפתקאות', 'אנימציה', 'מתח', 'מדע בדיוני']],
  ['לאן הכי כיף לי לטייל?', ['לים', 'להר', 'לעיר', 'ליער', 'למדבר']],
  ['איזה כוח על הייתי רוצה?', ['לעוף', 'להיעלם', 'לקרוא מחשבות', 'לרוץ במהירות', 'לדבר עם חיות']],
  ['מה אני יותר?', ['טיפוס של בוקר', 'טיפוס של ערב']],
]
const pctMsg = p => p >= 90 ? '🏆 חברים בנשמה! אתם מכירים אחד את השנייה מצוין.' : p >= 70 ? '🌟 חברות חזקה, הכרתם כמעט הכול.' : p >= 40 ? '😄 לא רע! יש עוד כמה דברים לגלות אחד על השני.' : '🔍 הזדמנות מצוינת להכיר יותר. שחקו שוב בתפקידים הפוכים.'

function FriendshipTest() {
  const [s, setS] = useState({ phase: 'intro', i: 0, a: [], b: [] })
  const { phase, i, a, b } = s
  const answer = o => {
    const key = phase === 'a' ? 'a' : 'b', arr = [...s[key], o]
    if (i + 1 < FQ.length) setS({ ...s, [key]: arr, i: i + 1 })
    else setS({ ...s, [key]: arr, i: 0, phase: phase === 'a' ? 'hand' : 'done' })
  }
  const score = a.reduce((n, x, k) => n + (x === b[k] ? 1 : 0), 0)
  return (
    <div className={CARD} aria-live="polite">
      {phase === 'intro' && (<>
        <p className="text-lg mb-4">שחקן א׳ עונה על 10 שאלות על עצמו, ואז מעביר את המכשיר לחבר או חברה שמנסים לנחש. שום דבר לא נשמר ולא נשלח, והתשובות נמחקות כשסוגרים את הדף.</p>
        <button type="button" onClick={() => setS({ phase: 'a', i: 0, a: [], b: [] })} className={`${BTN} ${ON} text-xl`}>🤝 מתחילים</button>
      </>)}
      {(phase === 'a' || phase === 'b') && (<>
        <p className="font-hand text-lg mb-1">{phase === 'a' ? 'שחקן א׳: עונים על עצמכם' : 'שחקן ב׳: מנחשים מה ענה א׳'} · שאלה {i + 1} מתוך {FQ.length}</p>
        <h2 className="font-display text-2xl font-bold mb-4">{phase === 'a' ? FQ[i][0] : FQ[i][0].replace('אני', 'הוא/היא').replace('עליי', 'עליו/עליה')}</h2>
        <div className="grid gap-2 sm:grid-cols-2">{FQ[i][1].map(o => <button key={o} type="button" onClick={() => answer(o)} className={`${OPT} ${OFF}`}>{o}</button>)}</div>
      </>)}
      {phase === 'hand' && (<>
        <p className="text-5xl mb-3" aria-hidden="true">📱➡️🧑‍🤝‍🧑</p>
        <p className="font-display text-2xl font-bold mb-4">מעבירים את המכשיר לשחקן ב׳!</p>
        <button type="button" onClick={() => setS({ ...s, phase: 'b' })} className={`${BTN} ${ON} text-xl`}>אני שחקן ב׳, מוכן/ה</button>
      </>)}
      {phase === 'done' && (<>
        <p className="font-display text-5xl font-bold mb-2">{Math.round(score / FQ.length * 100)}%</p>
        <p className="text-xl mb-3">ניחשתם נכון {score} מתוך {FQ.length}</p>
        <p className="text-lg mb-4">{pctMsg(score / FQ.length * 100)}</p>
        {score < FQ.length && <ul className="text-start mx-auto max-w-md mb-4 list-disc ps-6">{a.map((x, k) => x !== b[k] && <li key={k}>{FQ[k][0].replace('?', '')}: התשובה הייתה <strong>{x}</strong>, נוחש {b[k]}</li>)}</ul>}
        <button type="button" onClick={() => setS({ phase: 'a', i: 0, a: [], b: [] })} className={`${BTN} ${ON}`}>🔁 עוד סיבוב</button>
      </>)}
    </div>
  )
}

// ---------- 3. vocabulary test ----------
function buildQs(topic) {
  const topics = topic === 'all' ? ENGLISH_TOPICS : ENGLISH_TOPICS.filter(t => t.slug === topic)
  const pool = topics.flatMap(t => t.words.map(w => ({ ...w, t })))
  return shuffle(pool).slice(0, 10).map(w => ({ w, opts: shuffle([w, ...shuffle(w.t.words.filter(x => x.he !== w.he && x.en !== w.en)).slice(0, 3)]) }))
}

function VocabTest() {
  const [topic, setTopic] = useState('all')
  const [rev, setRev] = useState(false)
  const [g, setG] = useState(null)
  const start = () => setG({ qs: buildQs(topic), i: 0, picked: null, miss: [], ok: 0 })
  const choose = o => { if (g.picked) return; const q = g.qs[g.i], right = o === q.w; setG({ ...g, picked: o, ok: g.ok + (right ? 1 : 0), miss: right ? g.miss : [...g.miss, q.w] }) }
  const next = () => setG({ ...g, i: g.i + 1, picked: null })
  const label = w => w.emoji || w.text || ''
  if (!g) return (
    <div className={CARD}>
      <label htmlFor="vt-topic" className="font-display text-lg font-bold block mb-2">נושא</label>
      <select id="vt-topic" value={topic} onChange={e => setTopic(e.target.value)} className={`${INPUT} max-w-xs mb-2`}>
        <option value="all">מכל הנושאים</option>
        {ENGLISH_TOPICS.map(t => <option key={t.slug} value={t.slug}>{t.emoji} {t.title}</option>)}
      </select>
      <Choice label="כיוון" value={rev} onChange={setRev} options={[[false, 'אנגלית ← עברית'], [true, 'עברית ← אנגלית']]} />
      <button type="button" onClick={start} className={`${BTN} ${ON} text-xl mt-2`}>📝 מתחילים, 10 שאלות</button>
    </div>
  )
  if (g.i >= g.qs.length) return (
    <div className={CARD} aria-live="polite">
      <p className="font-display text-5xl font-bold mb-2">{g.ok} מתוך {g.qs.length}</p>
      <p className="text-lg mb-3">{g.ok === g.qs.length ? '🏆 מושלם!' : g.ok >= g.qs.length * 0.7 ? '🌟 כל הכבוד!' : '💪 ממשיכים לתרגל, זה עובד.'}</p>
      {g.miss.length > 0 && (<>
        <h2 className="font-display text-xl font-bold mb-2">המילים שטעיתם בהן</h2>
        <ul className="mx-auto max-w-sm mb-4 text-lg">{g.miss.map(w => <li key={w.en}>{label(w)} <span dir="ltr" className="font-bold">{w.en}</span> = {w.he}</li>)}</ul>
      </>)}
      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" onClick={start} className={`${BTN} ${ON}`}>🔁 שוב, מילים חדשות</button>
        <button type="button" onClick={() => setG(null)} className={`${BTN} ${OFF}`}>⚙️ שינוי נושא</button>
      </div>
    </div>
  )
  const q = g.qs[g.i]
  return (
    <div className={CARD} aria-live="polite">
      <p className="font-hand text-lg">שאלה {g.i + 1} מתוך {g.qs.length}</p>
      <p className="text-6xl my-2" aria-hidden="true">{label(q.w)}</p>
      <h2 dir={rev ? 'rtl' : 'ltr'} className="font-display text-4xl font-bold mb-4">{rev ? q.w.he : q.w.en}</h2>
      <div className="grid gap-2 sm:grid-cols-2">
        {q.opts.map(o => (
          <button key={o.en} type="button" onClick={() => choose(o)} dir={rev ? 'ltr' : 'rtl'}
            className={`${OPT} ${g.picked ? (o === q.w ? 'bg-green-300 text-black' : o === g.picked ? 'bg-red-300 text-black' : OFF) : OFF}`}>{rev ? o.en : o.he}</button>
        ))}
      </div>
      {g.picked && <div className="mt-4"><p className="text-lg mb-2">{g.picked === q.w ? '✅ נכון!' : `❌ התשובה: ${rev ? q.w.en : q.w.he}`}</p><button type="button" onClick={next} className={`${BTN} ${ON}`}>{g.i + 1 < g.qs.length ? 'הבאה ←' : 'לתוצאה'}</button></div>}
    </div>
  )
}

// ---------- 4. random name ----------
function RandomName() {
  const [gender, setGender] = useState('')
  const [letter, setLetter] = useState('')
  const list = (gender, letter) => BABY_NAMES.filter(n => (!gender || n.gender === gender) && (!letter || n.letter === letter))
  const [cur, setCur] = useState(() => pick(BABY_NAMES))
  const roll = (gd = gender, lt = letter, prev = cur) => { const l = list(gd, lt), o = l.filter(n => n !== prev); setCur(o.length ? pick(o) : l[0] || null) }
  const setG = v => { setGender(v); roll(v, letter, null) }
  const setL = v => { setLetter(v); roll(gender, v, null) }
  return (
    <div>
      <Choice label="סוג שם" value={gender} onChange={setG} options={[['', 'הכול'], ['m', 'בן'], ['f', 'בת'], ['u', 'יוניסקס']]} />
      <div className="text-center mb-4">
        <label htmlFor="rn-letter" className="me-2 font-display font-bold">אות ראשונה:</label>
        <select id="rn-letter" value={letter} onChange={e => setL(e.target.value)} className={`${INPUT} !w-auto inline-block`}>
          <option value="">כל אות</option>
          {LETTERS.map(l => <option key={l} value={l}>{l}</option>)}
        </select>
      </div>
      <div className={CARD} aria-live="polite">
        {cur ? (<>
          <p className="font-display text-6xl font-bold mb-2">{cur.name}</p>
          <p className="text-lg mb-1">{cur.meaning}</p>
          <p className="font-hand text-lg mb-4">מקור: {cur.origin}</p>
        </>) : <p className="text-lg mb-4">אין שם שמתאים לבחירה. נסו אות אחרת.</p>}
        <button type="button" onClick={() => roll()} className={`${BTN} ${ON} text-xl`}>🎲 עוד שם</button>
      </div>
      <p className="text-center mt-4"><Link to="/baby-names" className="underline">לכל שמות התינוקות, עם סינון וחיפוש</Link></p>
    </div>
  )
}

// ---------- 5. business name ----------
const BIZ = {
  lemonade: ['דוכן לימונדה', ['לימונדה', 'לימונים'], ['שמש', 'קרח', 'קיץ', 'בועות', 'צביטה', 'פרצוף מחייך']],
  cookies: ['מכירת עוגיות', ['עוגיות', 'עוגיה'], ['חמאה', 'שוקולד', 'תנור', 'פירור', 'נשיקה', 'ממתקים']],
  babysit: ['שמרטפות', ['שמרטפים', 'ילדים'], ['משחקים', 'חיוך', 'כוכבים', 'אגדות', 'צחוק', 'ג׳ולי']],
  dogs: ['הוצאת כלבים', ['כלבים', 'טיולים'], ['זנב', 'כפות', 'חבל', 'נביחה', 'עצם', 'רוח']],
  bracelets: ['צמידים', ['צמידים', 'חרוזים'], ['צבעים', 'קשת', 'חוט', 'ניצוץ', 'גלים', 'כוכב']],
  other: ['אחר', [], ['כיף', 'ברק', 'קפיצה', 'כוכב', 'רוח', 'חיוך']],
}
const FUN = ['כיף', 'ברק', 'קפיצה', 'כוכב', 'חיוך', 'רקטה']
const SUF = ['אקספרס', 'פלוס', 'בכיף', 'מהלב', 'לכל המשפחה', 'בקטנה', 'בשכונה', 'בלי סוף']
const PRE = ['סופר', 'מגה', 'צ׳יק צ׳ק']
const TPL = [
  (c, f) => `${c} ${f}`, (c, f) => `${f} ${c}`, (c, f) => `${c} של ${f}`, (c, f) => `${c} ${f}!`,
  c => `אלופי ה${c}`, c => `חבורת ה${c}`, c => `מועדון ה${c}`, c => `${pick(PRE)} ${c}`, c => `${c} ${pick(SUF)}`,
]
function bizNames(type, custom) {
  const [, cores, funs] = BIZ[type]
  const cs = type === 'other' ? [custom.trim().split(/\s+/)[0] || 'עסק'] : cores
  const out = new Set()
  for (let k = 0; k < 300 && out.size < 10; k++) out.add(pick(TPL)(pick(cs), pick([...funs, ...FUN])))
  return [...out]
}

function BusinessName() {
  const [type, setType] = useState('lemonade')
  const [custom, setCustom] = useState('')
  const [names, setNames] = useState(() => bizNames('lemonade', ''))
  const gen = (t = type, c = custom) => setNames(bizNames(t, c))
  const text = names.join('\n')
  return (
    <div>
      <Choice label="סוג העסק" value={type} onChange={t => { setType(t); gen(t) }} options={Object.entries(BIZ).map(([k, v]) => [k, v[0]])} />
      {type === 'other' && <input aria-label="מילה אחת על העסק" placeholder="מילה אחת על מה שמוכרים או עושים" maxLength={20} value={custom} onChange={e => setCustom(e.target.value)} className={`${INPUT} max-w-sm mx-auto block mb-3`} />}
      <div className="text-center my-3"><button type="button" onClick={() => gen()} className={`${BTN} ${ON} text-xl`}>🎲 10 שמות חדשים</button></div>
      <ol aria-live="polite" className={`${BOX} list-decimal ps-10 font-display text-xl font-bold`}>{names.map(n => <li key={n}>{n}</li>)}</ol>
      <div className="mt-3 text-center"><CopyButton text={text} /></div>
    </div>
  )
}

// ---------- 6. chinese zodiac ----------
const ANIMALS = [['עכברוש', '🐭'], ['שור', '🐮'], ['נמר', '🐯'], ['ארנב', '🐰'], ['דרקון', '🐲'], ['נחש', '🐍'], ['סוס', '🐴'], ['עז', '🐐'], ['קוף', '🐵'], ['תרנגול', '🐓'], ['כלב', '🐶'], ['חזיר', '🐷']]
const ELEMENTS = ['מתכת', 'מתכת', 'מים', 'מים', 'עץ', 'עץ', 'אש', 'אש', 'אדמה', 'אדמה']
const animalOf = y => ((y - 4) % 12 + 12) % 12
const MONTHS = ['לא יודעים', 'ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר']

function ChineseZodiac() {
  const [year, setYear] = useState('')
  const [month, setMonth] = useState(0)
  const y = Number(year), ok = Number.isInteger(y) && y >= 1900 && y <= 2100
  const [name, emoji] = ok ? ANIMALS[animalOf(y)] : []
  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2 mb-4">
        <div><label htmlFor="cz-year" className="font-display font-bold block mb-1">שנת לידה</label>
          <input id="cz-year" dir="ltr" inputMode="numeric" placeholder="למשל 2014" maxLength={4} value={year} onChange={e => setYear(e.target.value.replace(/\D/g, ''))} className={INPUT} /></div>
        <div><label htmlFor="cz-month" className="font-display font-bold block mb-1">חודש לידה (לא חובה)</label>
          <select id="cz-month" value={month} onChange={e => setMonth(Number(e.target.value))} className={INPUT}>{MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}</select></div>
      </div>
      <div className={CARD} aria-live="polite">
        {ok ? (<>
          <p className="text-7xl" aria-hidden="true">{emoji}</p>
          <p className="font-display text-4xl font-bold my-2">שנת ה{name}</p>
          <p className="text-lg">היסוד בלוח הסיני: {ELEMENTS[y % 10]} · {name} {ELEMENTS[y % 10]}</p>
          {(month === 1 || month === 2) && <p className="mt-3 text-base">בלוח הסיני השנה מתחילה בראש השנה הסיני, שנופל בין 21 בינואר ל־20 בפברואר. מי שנולד בינואר או בתחילת פברואר שייך לפעמים לחיה של השנה הקודמת ({ANIMALS[animalOf(y - 1)][1]} {ANIMALS[animalOf(y - 1)][0]}). כאן החישוב לפי השנה בלבד.</p>}
        </>) : <p className="text-lg">מקלידים שנה בין 1900 ל־2100 ורואים את החיה שלה.</p>}
      </div>
      <h2 className="font-display text-2xl font-bold text-center mt-6 mb-3">12 החיות ושנים אחרונות</h2>
      <div className="overflow-x-auto"><table className="w-full text-center border-collapse">
        <thead><tr className="bg-[var(--card)]"><th className="border-2 border-[var(--border)] p-2">חיה</th><th className="border-2 border-[var(--border)] p-2">שנים</th></tr></thead>
        <tbody>{ANIMALS.map(([n, e], i) => <tr key={n}><td className="border-2 border-[var(--border)] p-2 font-bold">{e} {n}</td><td dir="ltr" className="border-2 border-[var(--border)] p-2">{[1984, 1996, 2008, 2020].map(b => b + i).join(' · ')}</td></tr>)}</tbody>
      </table></div>
    </div>
  )
}

// ---------- page copy ----------
const faq = (...a) => a.map(([q, a]) => ({ q, a }))

export default {
  'quiz-board-maker': {
    Component: QuizBoard,
    h1: '🏆 לוח חידון',
    title: 'לוח חידון אונליין — יוצרים משחק חידון לכיתה בחינם',
    description: 'יוצרים לוח חידון בסגנון תוכניות טלוויזיה: נושאים, שאלות ונקודות מ־100 עד 500, משחקים בקבוצות על המסך בכיתה. אפשר לשמור ולשתף את הלוח. בחינם.',
    lead: 'כאן בונים לוח חידון משלכם עם נושאים, שאלות ונקודות, או טוענים לוח מוכן, ומשחקים עד 4 קבוצות על המסך.',
    guide: {
      title: 'איך מפעילים לוח חידון בכיתה או במסיבה',
      intro: [
        'לוח חידון הוא משחק שבו כל נושא הוא עמודה, וכל משבצת מסתירה שאלה שערכה בין 100 ל־500 נקודות. קבוצה בוחרת משבצת, כולם רואים את השאלה במסך מלא, ומי שעונה נכון מקבלת את הנקודות. ככל שהנקודות גבוהות, השאלה קשה יותר.',
        'הלוח נשמר בדפדפן שלכם, כך שאפשר לחזור אליו מחר. כדי להעביר אותו למורה אחרת או למכשיר אחר, מייצאים אותו לטקסט ומדביקים שם. שום דבר לא נשלח לשרת.',
      ],
      steps: ['ממלאים נושאים ושאלות, או לוחצים על לוח לדוגמה.', 'בוחרים 2 עד 4 קבוצות ונותנים להן שמות.', 'לוחצים על "מתחילים לשחק" ומקרינים את המסך.', 'אחרי כל שאלה לוחצים על הקבוצה שענתה נכון.'],
      ideasTitle: 'רעיונות לשימוש',
      ideas: [['חזרה לפני מבחן', 'כל נושא בלוח הוא פרק בחומר. התלמידים מתחרים וחוזרים על החומר בלי לשים לב.'], ['תלמידים כותבים שאלות', 'כל קבוצה מכינה נושא אחד ללוח של כל הכיתה.'], ['חידון משפחתי', 'נושאים כמו סרטים, אוכל ומשפחה, למסיבת יום הולדת או לליל חג.']],
      faq: faq(['איך עושים משחק חידון לכיתה?', 'ממלאים כאן נושאים ושאלות, מקרינים את המסך ומחלקים את הכיתה לקבוצות. אחרי כל שאלה לוחצים על הקבוצה שהצליחה והנקודות מתעדכנות.'], ['כמה שאלות אפשר להכניס ללוח?', 'עד 5 נושאים, ובכל נושא 5 שאלות. הנושאים והשאלות הריקים פשוט לא מופיעים בלוח.'], ['איך שומרים את הלוח ומעבירים אותו?', 'הלוח נשמר אוטומטית בדפדפן. לשיתוף לוחצים על ייצוא, מעתיקים את הטקסט ומדביקים אותו בתיבת הייבוא במכשיר אחר.'], ['צריך הרשמה כדי להשתמש?', 'לא. הכלי חינמי, ושום מידע לא נשלח לשרת.']),
      related: [['לוח תוצאות', '/tools/scoreboard', 'לספירת נקודות בכל משחק'], ['טיימר ספירה לאחור', '/tools/countdown-timer', 'להגביל זמן לתשובה'], ['חידון טריוויה', '/tools/trivia-quiz', 'שאלות מוכנות'], ['בורר אקראי', '/tools/random-picker', 'לבחור מי מתחיל']],
    },
  },
  'friendship-test': {
    Component: FriendshipTest,
    h1: '🤝 מבחן חברות',
    title: 'מבחן חברות לשניים — כמה אתם מכירים אחד את השנייה?',
    description: 'מבחן חברות למשחק בשניים על מכשיר אחד: האחד עונה על 10 שאלות על עצמו, השני מנחש. מקבלים אחוזי הצלחה והודעה משעשעת. בלי הרשמה, בלי שמירת מידע.',
    lead: 'מבחן חברות לשניים: שחקן אחד עונה על עצמו, השני מנחש את התשובות, ובסוף רואים כמה אתם באמת מכירים.',
    guide: {
      title: 'איך משחקים במבחן חברות',
      intro: [
        'מבחן החברות משחקים על מכשיר אחד. שחקן א׳ עונה על 10 שאלות קלילות על עצמו: צבע, אוכל, חיה, עונה ועוד. אחר כך המכשיר עובר לשחקן ב׳, שרואה את אותן שאלות ומנסה לנחש מה ענה א׳. בסוף מקבלים ציון באחוזים.',
        'השאלות נשארות כיפיות ולא אישיות: אין שאלות על כתובת, בית ספר או טלפון, וגם התשובות לא נשמרות. הן קיימות רק בזמן המשחק, ונעלמות כשסוגרים את הדף.',
      ],
      steps: ['שחקן א׳ עונה על 10 השאלות, ושחקן ב׳ לא מציץ.', 'מעבירים את המכשיר לשחקן ב׳.', 'שחקן ב׳ מנחש את התשובות של א׳.', 'רואים את האחוזים ולאילו שאלות טעיתם, ומחליפים תפקידים.'],
      faq: faq(['איך משחקים מבחן חברות?', 'אחד עונה על עצמו ל־10 שאלות, השני מנחש את התשובות על אותו מכשיר. מי שמנחש נכון יותר מקבל ציון גבוה יותר.'], ['האם התשובות שלי נשמרות או נשלחות?', 'לא. התשובות נשמרות רק בזיכרון הדף בזמן המשחק, ונמחקות כשסוגרים או מרעננים אותו.'], ['אפשר לשחק בקבוצה?', 'כן. אחד עונה על עצמו והשאר מתייעצים וממליצים על ניחוש משותף. אפשר גם להחליף תפקידים בכל סיבוב.'], ['מה נחשב ציון טוב?', 'מ־70 אחוז ומעלה זו חברות חזקה. גם ציון נמוך הוא סיבה טובה לספר אחד לשנייה עוד דברים.']),
      related: [['חידון טריוויה', '/tools/trivia-quiz', 'משחק שאלות לכל המשפחה'], ['בורר אקראי', '/tools/random-picker', 'מי עונה ראשון?'], ['מחולל כינויים', '/tools/nickname-generator', 'כינוי מצחיק לחבר'], ['לוח תוצאות', '/tools/scoreboard', 'לספור נקודות בסיבובים']],
    },
  },
  'vocabulary-test': {
    Component: VocabTest,
    h1: '📝 מבחן מילים באנגלית',
    title: 'מבחן מילים באנגלית לילדים — תרגול אוצר מילים אונליין',
    description: 'מבחן מילים באנגלית לילדים: 10 שאלות אמריקאיות לפי נושא, מאנגלית לעברית או להפך, ובסוף רשימת המילים שטעיתם בהן. בחינם ובלי הרשמה.',
    lead: 'כאן מתרגלים אוצר מילים באנגלית: בוחרים נושא, עונים על 10 שאלות ובסוף רואים אילו מילים כדאי לחזור עליהן.',
    guide: {
      title: 'איך מתרגלים מילים באנגלית עם מבחן קצר',
      intro: [
        'הדרך הטובה ביותר לזכור מילים היא לבדוק את עצמך, לא רק לקרוא אותן שוב. במבחן הזה רואים מילה באנגלית ובוחרים את המשמעות בעברית מבין ארבע אפשרויות, או הפוך. הטעויות מרוכזות בסוף, ואפשר לחזור עליהן.',
        'המילים לקוחות מרשימות הנושאים של האתר: צבעים, מספרים, חיות, אוכל ועוד. כך הילדים מתרגלים אוצר מילים של כיתות נמוכות, ואפשר לבחור נושא אחד כדי להתמקד במה שנלמד השבוע.',
      ],
      steps: ['בוחרים נושא או "מכל הנושאים".', 'בוחרים כיוון: אנגלית לעברית או עברית לאנגלית.', 'עונים על 10 שאלות, ובכל אחת רואים מיד אם צדקתם.', 'בסוף חוזרים על המילים שטעיתם בהן.'],
      faq: faq(['איך מתרגלים מילים באנגלית עם ילדים?', 'עדיף תרגול קצר כל יום על שעה פעם בשבוע. מבחן של 10 שאלות לוקח כמה דקות, ושאלות שטעו בהן חוזרות בסוף.'], ['אפשר לתרגל גם מעברית לאנגלית?', 'כן. עוברים לכיוון "עברית ← אנגלית", וצריך לבחור את המילה באנגלית. זה קשה יותר, כי צריך לזכור את המילה ולא רק לזהות אותה.'], ['לאיזה גיל המבחן מתאים?', 'המילים הן של מתחילים, בערך כיתות א׳ עד ד׳. אפשר גם למבוגרים שמתחילים ללמוד.'], ['המילים משתנות בכל פעם?', 'כן. בכל סיבוב נבחרות 10 מילים אחרות באופן אקראי מהנושא.']),
      related: [['אנגלית לילדים', '/learn/english', 'כל הנושאים והדפים להדפסה'], ['חידון טריוויה', '/tools/trivia-quiz', 'שאלות בנושאים נוספים'], ['בורר אקראי', '/tools/random-picker', 'בוחר מי עונה בכיתה'], ['טיימר ספירה לאחור', '/tools/countdown-timer', 'להפוך את המבחן למירוץ']],
    },
  },
  'random-name-generator': {
    Component: RandomName,
    h1: '👶 שם אקראי',
    title: 'שם אקראי בעברית — מחולל שמות לבנים, לבנות ויוניסקס',
    description: 'מחולל שם אקראי בעברית: בוחרים בן, בת או יוניסקס ואות ראשונה, ומקבלים שם עם משמעות ומקור. לדמויות בסיפור, לבובה או לרעיון לשם לתינוק.',
    lead: 'לוחצים ומקבלים שם עברי אקראי עם המשמעות והמקור שלו, לבן, לבת או ליוניסקס, ואפשר לבחור אות ראשונה.',
    guide: {
      title: 'למה משתמשים בשם אקראי',
      intro: [
        'שם אקראי עוזר כשצריך שם מהר: לדמות בסיפור שילד כותב, לבובה או לדמות במשחק דמיון, ולפעמים גם כהשראה לשם של תינוק. כל שם מגיע עם המשמעות והמקור שלו, כך שאפשר לבחור לפי הסיפור שמאחוריו.',
        'השמות לקוחים מרשימת שמות שנפוצים בישראל, חלקם קלאסיים וחלקם מודרניים. אם מצאתם שם שמעניין אתכם, בעמוד שמות התינוקות אפשר לראות עוד פרטים, לסנן לפי אות ולשמור מועדפים.',
      ],
      steps: ['בוחרים בן, בת, יוניסקס או הכול.', 'אם רוצים, בוחרים אות ראשונה.', 'לוחצים על "עוד שם" עד שמוצאים שם שמתאים.'],
      ideasTitle: 'שימושים',
      ideas: [['דמויות בסיפור', 'מגרלים שם לגיבור, ואז כותבים לו סיפור שמבוסס על המשמעות של השם.'], ['שם לבובה', 'ילדים שנותנים שם לבובה או לחיית מחמד מקבלים רעיונות חדשים.'], ['רעיון לשם לתינוק', 'נקודת פתיחה לשיחה, ומשם ממשיכים לרשימה המלאה.']],
      faq: faq(['איך בוחרים שם בעברית באופן אקראי?', 'בוחרים סוג שם ולוחצים על "עוד שם". כל לחיצה מגרילה שם אחר מהרשימה, עם משמעות ומקור.'], ['אפשר לקבל רק שמות לבנים או לבנות?', 'כן. אפשר לבחור בן, בת או יוניסקס, ואפשר גם להגביל לאות ראשונה מסוימת.'], ['מה זה שם יוניסקס?', 'שם שמתאים גם לבנים וגם לבנות, כמו שם שקשור לטבע.'], ['איפה מוצאים עוד שמות?', 'בעמוד שמות התינוקות באתר יש רשימות לפי אות, מין ומקור, עם משמעות לכל שם.']),
      related: [['שמות לתינוקות', '/baby-names', 'כל הרשימה עם סינון וחיפוש'], ['מחולל כינויים', '/tools/nickname-generator', 'כינוי מצחיק'], ['מחולל שמות משתמש', '/tools/username-generator', 'שם למשחקים'], ['בורר אקראי', '/tools/random-picker', 'להגריל בין כמה אפשרויות']],
    },
  },
  'business-name-generator': {
    Component: BusinessName,
    h1: '🍋 שם לעסק',
    title: 'שם לעסק לילדים ונוער — רעיונות לשם קליט בעברית',
    description: 'מחולל שמות לעסק קטן של ילדים ונוער: דוכן לימונדה, מכירת עוגיות, שמרטפות, הוצאת כלבים וצמידים. 10 רעיונות קליטים בכל לחיצה, ואפשר להעתיק.',
    lead: 'בוחרים סוג עסק קטן, ומקבלים 10 רעיונות קליטים לשם בעברית, שאפשר להעתיק ולהדביק על שלט או על כרזה.',
    guide: {
      title: 'מה הופך שם של עסק קטן לטוב',
      intro: [
        'שם טוב לדוכן או לעסק קטן הוא קצר, קל להגייה וברור על מה העסק. מי שעובר ליד הדוכן צריך להבין תוך שנייה מה מוכרים. שם עם נגיעה של הומור או של חריזה נשאר בראש, ואפשר לצייר עליו לוגו פשוט.',
        'כדאי לבדוק כמה דברים לפני שמדפיסים שלט: שהשם לא דומה מדי לשם של חברה מפורסמת או למותג קיים, שהוא לא כולל פרטים אישיים כמו שם משפחה, כתובת או טלפון, ושההורים מכירים את הרעיון. עסק של ילדים מתחיל תמיד עם הסכמה של ההורים.',
      ],
      steps: ['בוחרים את סוג העסק, או "אחר" וכותבים מילה אחת.', 'לוחצים על "10 שמות חדשים" עד שמוצאים כמה שאוהבים.', 'מעתיקים את הרשימה ושואלים חברים ומשפחה איזה שם הכי מדבר אליהם.'],
      ideasTitle: 'טיפים לשם שמחזיק',
      ideas: [['לבדוק בקול', 'אומרים את השם בקול. אם קשה להגיד אותו מהר, מחפשים אחר.'], ['לחשוב על הלקוחות', 'שם צבעוני ושמח מתאים לדוכן, ושם רגוע ואחראי מתאים לשמרטפות.'], ['להשאיר מקום לצמיחה', 'כדאי שהשם לא יהיה צמוד למוצר אחד, כדי שאפשר יהיה להוסיף מוצרים.']],
      faq: faq(['איך בוחרים שם לעסק קטן?', 'מחפשים שם קצר, ברור ושקל לזכור, בודקים שהוא לא תפוס על ידי מותג מוכר, ושואלים כמה אנשים מה הם מבינים ממנו.'], ['אפשר להשתמש בשם שהמחולל נתן?', 'כן, השמות נבנים מתבניות ומילים כלליות. בכל זאת כדאי לחפש בגוגל שאין עסק אחר עם אותו שם בדיוק.'], ['מה כדאי לשים בשם של עסק של ילדים?', 'את מה שמוכרים או עושים, ומילה כיפית. לא כותבים שם משפחה, כתובת או טלפון על שלט פתוח.'], ['צריך אישור כדי לפתוח דוכן?', 'לפני שמוכרים בפומבי כדאי להתייעץ עם ההורים ועם הרשות המקומית, בעיקר כשמדובר במזון.']),
      related: [['בורר אקראי', '/tools/random-picker', 'להגריל בין השמות שאהבתם'], ['מחולל כינויים', '/tools/nickname-generator', 'עוד רעיונות לשמות'], ['מחולל שמות משתמש', '/tools/username-generator', 'שם לחשבונות ומשחקים'], ['לוח תוצאות', '/tools/scoreboard', 'לספור מכירות והתחרות בין חברים']],
    },
  },
  'chinese-zodiac': {
    Component: ChineseZodiac,
    h1: '🐉 המזל הסיני',
    title: 'המזל הסיני לפי שנת לידה — איזו חיה אתם בלוח הסיני?',
    description: 'מקלידים שנת לידה ומגלים איזו חיה ואיזה יסוד שייכים לה בלוח הסיני, כולל טבלה של 12 החיות. הסבר על ראש השנה הסיני ועל לידה בינואר ופברואר.',
    lead: 'מקלידים שנת לידה ורואים לאיזו חיה ולאיזה יסוד היא שייכת במחזור של 12 שנים בלוח הסיני.',
    guide: {
      title: 'מהם 12 החיות והיסודות בלוח הסיני',
      intro: [
        'הלוח הסיני מונה שנים במחזור של 12 חיות: עכברוש, שור, נמר, ארנב, דרקון, נחש, סוס, עז, קוף, תרנגול, כלב וחזיר. כל שנה שייכת לחיה אחת, ואחרי 12 שנים הסדר חוזר. אל החיות מצטרפים חמישה יסודות (מתכת, מים, עץ, אש ואדמה), כך שכל שילוב חוזר אחרי 60 שנה. זו מסורת תרבותית עתיקה, ולא ניבוי של העתיד.',
        'השנה הסינית לא מתחילה ב־1 בינואר אלא בראש השנה הסיני, שנופל בכל שנה בין 21 בינואר ל־20 בפברואר. לכן מי שנולד בינואר או בתחילת פברואר שייך לפעמים לחיה של השנה הקודמת. הכלי מחשב לפי שנה בלבד, ולכן מי שנולד בתקופה הזו צריך לבדוק את תאריך ראש השנה הסיני באותה שנה.',
      ],
      steps: ['מקלידים שנת לידה.', 'אם רוצים, בוחרים חודש לידה, כדי לראות הערה על ינואר ופברואר.', 'מסתכלים בטבלה על שנים נוספות של אותה חיה.'],
      ideasTitle: 'פעילויות',
      ideas: [['ציור חיות', 'כל ילד מצייר את החיה של שנת הלידה שלו, ובכיתה מכינים קיר של 12 חיות.'], ['סיפורי החיות', 'קוראים את האגדה הסינית על המרוץ של החיות ומשווים לסיפורים מהתרבות שלנו.'], ['אוצרות משפחה', 'מחשבים את החיות של כל המשפחה ומשווים איזו חיה הכי נפוצה.']],
      faq: faq(['איך יודעים מה החיה הסינית שלי?', 'לוקחים את שנת הלידה, מחסירים 4 וחולקים ב־12. השארית קובעת את החיה לפי הסדר: עכברוש, שור, נמר, ארנב, דרקון, נחש, סוס, עז, קוף, תרנגול, כלב וחזיר.'], ['מתי ראש השנה הסיני?', 'בכל שנה הוא נופל בין 21 בינואר ל־20 בפברואר, לפי הירח. תאריך מדויק משתנה משנה לשנה.'], ['מה היסוד של שנת הלידה שלי?', 'לפי הספרה האחרונה: 0 ו־1 מתכת, 2 ו־3 מים, 4 ו־5 עץ, 6 ו־7 אש, 8 ו־9 אדמה.'], ['האם הכלי מנבא את העתיד?', 'לא. זו מסורת תרבותית של הלוח הסיני, כמו לוח השנה העברי או הלועזי, ולא תחזית לאופי או לגורל.']),
      related: [['שמות לתינוקות', '/baby-names', 'משמעות ומקור של שמות'], ['אנגלית לילדים', '/learn/english', 'מילים על חיות באנגלית'], ['בורר אקראי', '/tools/random-picker', 'להגריל חיה לציור'], ['טיימר ספירה לאחור', '/tools/countdown-timer', 'ספירה לאחור לראש השנה הסיני']],
    },
  },
}
