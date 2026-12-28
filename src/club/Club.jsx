import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../components/ui/SEO'
import { faqSchema } from '../components/ui/SeoBody'
import PrintPreview from '../components/ui/PrintPreview'
import { CLUB, MEMORIES, RIDDLES, ROOMS, STREET_GAMES } from './data'
import { KINDS, RECORDS, RECORD_URL } from './records'
import './club.css'

// The club for adults 60 plus. The daily question, riddle and record are chosen after the page loads, because the pages are prerendered.
const SIZE = 'buga-club-text'
const today = () => { const n = new Date(); return Math.floor(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) / 864e5) }
const mmss = s => Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00'

function Frame({ home, children }) {
  const [size, setSize] = useState(0)
  useEffect(() => { try { setSize(Math.min(3, Math.max(0, Number(localStorage.getItem(SIZE)) || 0))) } catch { /* private mode */ } }, [])
  const set = n => { setSize(n); try { localStorage.setItem(SIZE, String(n)) } catch { /* private mode */ } }
  return <div className="club" dir="rtl" data-size={size}>
    <div className="club-bar no-print">
      {home ? <Link to="/adults">→ פנאי למבוגרים</Link> : <Link to={CLUB.path}>→ {CLUB.name}</Link>}
      <div role="group" aria-label="גודל האותיות"><span>גודל האותיות</span>
        <button type="button" aria-label="להקטין את האותיות" disabled={size === 0} onClick={() => set(size - 1)}>א−</button>
        <button type="button" aria-label="להגדיל את האותיות" disabled={size === 3} onClick={() => set(size + 1)}>א+</button></div>
    </div>
    {children}
  </div>
}

const FAQ = [
  { q: 'צריך להירשם או לשלם?', a: 'לא. המועדון בחינם, בלי הרשמה ובלי סיסמה. נכנסים ומתחילים.' },
  { q: 'אפשר להגדיל את האותיות?', a: 'כן. למעלה בכל עמוד של המועדון יש כפתור א+, והדפדפן זוכר את הבחירה שלכם.' },
  { q: 'איזו מוזיקה יש בנגן התקליטים?', a: `${RECORDS.length} קטעים מקוריים בסגנונות של פעם: קובנית, פוקסטרוט, ואלס, טנגו, ג׳אז, סווינג, רוקנרול ועוד. המוזיקה נוצרה בתוכנת בינה מלאכותית, ואלה לא הקלטות של אמנים מוכרים.` },
  { q: 'מתאים גם למועדון או למרכז יום?', a: 'כן. שאלת הבוקר והחידה מתאימות לפתיחת מפגש, ובעמוד המשחקים לקבוצה יש הפעלה מוכנה לשעה.' },
]
function ClubHome() {
  const [day, setDay] = useState(null), [m, setM] = useState(0), [shown, setShown] = useState(false), [open, setOpen] = useState(null), [on, setOn] = useState(false), [bad, setBad] = useState(false)
  const audio = useRef(null)
  useEffect(() => { const d = today(); setDay(d); setM(d % MEMORIES.length) }, [])
  const [riddle, answer] = RIDDLES[(day || 0) % RIDDLES.length], song = RECORDS[(day || 0) % RECORDS.length]
  const play = () => { const a = audio.current; setBad(false); if (!a.getAttribute('src')) a.src = RECORD_URL(song.id); if (a.paused) a.play().catch(() => setBad(true)); else a.pause() }
  return <Frame home>
    <SEO title="החיים הטובים: מועדון למבוגרים 60 פלוס — משחקים, מוזיקה וחידות" description="מועדון חינמי למבוגרים מעל 60, באותיות גדולות: חידה ושאלה חדשות בכל בוקר, תשבץ יומי, סוליטר, תקליטים בסגנונות של פעם ומשחקי השכונה לשחק עם הנכדים." path={CLUB.path} structuredData={faqSchema(FAQ)} />
    <header className="club-hello"><h1>{CLUB.name}</h1><p className="for">{CLUB.sub}</p><p>משחקים, מוזיקה, חידות וסיפורים של המשפחה. בחינם ובלי הרשמה.</p></header>
    <section className="club-coffee" aria-labelledby="club-coffee">
      <h2 id="club-coffee"><span aria-hidden="true">☕</span> הקפה של הבוקר {day !== null && <small>{new Intl.DateTimeFormat('he-IL', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())}</small>}</h2>
      <div className="cups">
        <article><h3>זוכרים?</h3><p className="big">{MEMORIES[m]}</p><div className="row"><button type="button" className="soft" onClick={() => setM((m + 1) % MEMORIES.length)}>שאלה אחרת</button></div></article>
        <article><h3>חידת היום: מה זה?</h3><p className="big">{riddle}</p><p className="answer" role="status">{shown ? answer : ''}</p>{!shown && <div className="row"><button type="button" className="soft" onClick={() => setShown(true)}>לראות את התשובה</button></div>}</article>
        <article><h3>התשבץ של היום</h3><p>תשבץ חדש בכל בוקר, עם רמזים למי שרוצה.</p><div className="row"><Link className="strong" to="/daily-crossword">להתחיל את התשבץ</Link></div></article>
      </div>
      <div className="club-disc"><span className={`disc ${on ? 'on' : ''}`} aria-hidden="true"><i /></span>
        <p><strong>התקליט של היום</strong><span>{bad ? 'התקליט לא התנגן. נסו שוב בעוד רגע.' : `${song.name} · ${song.style}`}</span></p>
        <button type="button" className="strong" aria-pressed={on} onClick={play}>{on ? '❚❚ לעצור' : '▶ לנגן'}</button>
        <Link to="/60-plus/records">לכל {RECORDS.length} התקליטים</Link>
        <audio ref={audio} preload="none" onPlay={() => setOn(true)} onPause={() => setOn(false)} onEnded={() => setOn(false)} /></div>
    </section>
    <section className="club-rooms" aria-labelledby="club-rooms"><h2 id="club-rooms">מה מתחשק לכם?</h2>
      <div className="grid">{ROOMS.map(r => <div key={r.id} className={`room ${open === r.id ? 'open' : ''}`}>
        <h3><button type="button" aria-expanded={open === r.id} aria-controls={`room-${r.id}`} onClick={() => setOpen(open === r.id ? null : r.id)}><span className="ic" aria-hidden="true">{r.icon}</span><span><b>{r.title}</b><em>{r.sub}</em></span><span className="pm" aria-hidden="true">{open === r.id ? '−' : '+'}</span></button></h3>
        <div id={`room-${r.id}`} hidden={open !== r.id} className="inside">{r.groups.map(([name, links]) => <div key={name}><h4>{name}</h4><ul>{links.map(([to, label]) => <li key={to}><Link to={to}>{label}</Link></li>)}</ul></div>)}</div>
      </div>)}</div>
    </section>
    <section className="club-foot">
      <details><summary>איך נשארים בטוחים ברשת?</summary><p>לא מוסרים לאף אחד סיסמה או קוד שהגיע בהודעה, גם אם הוא אומר שהוא מהבנק או מהדואר. ההודעה מלחיצה ודורשת לפעול מיד? עוצרים, ומתקשרים למספר שאתם כבר מכירים.</p></details>
      {FAQ.map(f => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
      <p><Link to="/contact">משהו חסר לכם כאן? ספרו לנו</Link></p>
    </section>
  </Frame>
}

// Our own surface noise, made in the browser and separate from the music file.
function crackle() {
  const Ctx = window.AudioContext || window.webkitAudioContext
  if (!Ctx) return null
  const ctx = new Ctx(), buf = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate), d = buf.getChannelData(0)
  let low = 0, pop = 0
  for (let i = 0; i < d.length; i++) { const r = Math.random() * 2 - 1; low = .85 * low + .15 * r; if (Math.random() < .00085) pop = (Math.random() - .5) * 1.4; d[i] = r * .09 + low * .22 + pop; pop *= .84 }
  const src = ctx.createBufferSource(), gain = ctx.createGain(); src.buffer = buf; src.loop = true; gain.gain.value = 0
  src.connect(gain).connect(ctx.destination); src.start()
  return { ctx, level: v => gain.gain.setTargetAtTime(v, ctx.currentTime, .04) }
}
function RecordPlayer() {
  const [i, setI] = useState(0), [kind, setKind] = useState(''), [on, setOn] = useState(false), [pos, setPos] = useState([0, 0]), [vol, setVol] = useState(70), [noise, setNoise] = useState(true), [msg, setMsg] = useState('')
  const audio = useRef(null), hiss = useRef(null), want = useRef(false)
  const list = RECORDS.map((r, n) => ({ ...r, n })).filter(r => !kind || r.kind === kind), rec = RECORDS[i]
  const start = () => { want.current = true; setMsg(''); if (noise && !hiss.current) { try { hiss.current = crackle() } catch { /* no Web Audio */ } } hiss.current?.ctx.resume?.(); audio.current.play().catch(e => { if (e?.name !== 'AbortError') { want.current = false; setMsg('התקליט לא התנגן. בדקו את החיבור ונסו שוב.') } }) }
  const choose = n => { want.current = true; if (n === i) start(); else setI(n) }
  const step = by => { const at = list.findIndex(r => r.n === i), next = list[(at + by + list.length) % list.length]; choose(next.n) }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { setPos([0, 0]); if (want.current) start() }, [i])
  useEffect(() => { audio.current.volume = vol / 100; hiss.current?.level(noise && on ? vol / 100 * .17 : 0) }, [vol, noise, on])
  useEffect(() => () => { hiss.current?.ctx.close?.() }, [])
  return <Frame>
    <SEO title={`נגן תקליטים אונליין: ${RECORDS.length} תקליטים בסגנונות של פעם`} description="שמים תקליט בלחיצה אחת: מוזיקה מקורית בסגנון קובני, פוקסטרוט, ואלס, טנגו, ג׳אז, סווינג, רוקנרול ודיסקו, עם רשרוש של פטיפון. בחינם ובלי הרשמה." path="/60-plus/records" />
    <header className="club-hello"><h1>נגן התקליטים</h1><p>בוחרים תקליט, נשענים אחורה והמחט עושה את השאר.</p></header>
    <div className="player">
      <section className="deck-card" aria-labelledby="now">
        <div className={`deck ${on ? 'on' : ''}`} aria-hidden="true"><span className="plate" /><span className="disc big-disc"><i /></span><span className="arm" /></div>
        <p id="now" className="now" aria-live="polite"><b>{rec.name}</b><span>{rec.style}</span></p>
        <audio ref={audio} preload="none" src={RECORD_URL(rec.id)} onPlay={() => setOn(true)} onPause={() => setOn(false)} onEnded={() => step(1)}
          onTimeUpdate={e => setPos([e.currentTarget.currentTime, e.currentTarget.duration || 0])} onLoadedMetadata={e => setPos([0, e.currentTarget.duration || 0])} />
        <div className="keys"><button type="button" className="soft" onClick={() => step(-1)}>הקודם</button><button type="button" className="strong" aria-pressed={on} onClick={() => on ? (want.current = false, audio.current.pause()) : start()}>{on ? '❚❚ לעצור' : '▶ לנגן'}</button><button type="button" className="soft" onClick={() => step(1)}>הבא</button></div>
        <label>איפה אנחנו בתקליט<input type="range" min="0" max={pos[1] || 1} step="0.5" value={pos[0]} disabled={!pos[1]} onChange={e => { audio.current.currentTime = Number(e.target.value) }} /></label>
        <p className="time"><span>{mmss(pos[0])}</span><span>{mmss(pos[1])}</span></p>
        <label>עוצמה: {vol}%<input type="range" min="0" max="100" value={vol} onChange={e => setVol(Number(e.target.value))} /></label>
        <label className="check"><input type="checkbox" checked={noise} onChange={e => setNoise(e.target.checked)} /> רשרוש של פטיפון</label>
        {msg && <p role="alert">{msg}</p>}
      </section>
      <section className="shelf" aria-labelledby="shelf"><h2 id="shelf">המדף</h2>
        <div className="kinds" role="group" aria-label="סוג המוזיקה">{['', ...KINDS].map(k => <button key={k || 'all'} type="button" aria-pressed={kind === k} onClick={() => setKind(k)}>{k || 'הכול'}</button>)}</div>
        <ol>{list.map(r => <li key={r.id}><button type="button" aria-current={r.n === i} onClick={() => choose(r.n)}><b>{r.name}</b><em>{r.style}</em></button></li>)}</ol>
      </section>
    </div>
    <p className="note">כל התקליטים הם מוזיקה מקורית שנוצרה בתוכנת בינה מלאכותית. אלה לא הקלטות של אמנים מוכרים.</p>
  </Frame>
}

function StreetGames() {
  const [print, setPrint] = useState(null)
  return <Frame>
    <SEO title="משחקי השכונה של פעם: חמש אבנים, קלאס, גוגואים ועוד" description="שמונה משחקי שכונה של פעם עם הוראות קצרות וכרטיסים להדפסה: חמש אבנים, קלאס, גוגואים, גולות, דג מלוח, גומי, שבע אבנים ומחניים. לכל משחק יש גרסה רגועה." path="/60-plus/street-games" />
    <header className="club-hello"><h1>משחקי השכונה של פעם</h1><p>בלי מסך ובלי סוללות. מלמדים את הנכדים, ומשחקים איתם. בכל שכונה היו חוקים קצת אחרים, אז אם אצלכם שיחקו אחרת, אתם צודקים.</p>
      <p><button type="button" className="strong" data-print-main onClick={() => setPrint(STREET_GAMES)}>🖨️ להדפיס את כל הכרטיסים</button></p></header>
    <div className="street">{STREET_GAMES.map(g => <article key={g.id} id={g.id}><h2><span aria-hidden="true">{g.icon}</span> {g.name}</h2><p><b>מה צריך:</b> {g.need}.</p><ol>{g.how.map(h => <li key={h}>{h}</li>)}</ol><p className="calm"><b>הגרסה הרגועה:</b> {g.calm}</p><button type="button" className="soft no-print" onClick={() => setPrint([g])}>להדפיס את הכרטיס</button></article>)}</div>
    {print && <PrintPreview title="משחקי השכונה של פעם" onClose={() => setPrint(null)}>{print.map(g => <article className="buga-a4 street-sheet" key={g.id}><h2>{g.icon} {g.name}</h2><p><b>מה צריך:</b> {g.need}.</p><ol>{g.how.map(h => <li key={h}>{h}</li>)}</ol><p><b>הגרסה הרגועה:</b> {g.calm}</p><p><b>ככה שיחקו אצלנו:</b></p>{[1, 2, 3, 4, 5].map(n => <div className="line" key={n} />)}<footer>עוגה בוגה · ugabuga.co.il</footer></article>)}</PrintPreview>}
  </Frame>
}

export default function Club({ page }) { return page === 'records' ? <RecordPlayer /> : page === 'street' ? <StreetGames /> : <ClubHome /> }
