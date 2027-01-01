// The easy movie maker (owner and four AI reviews, 26.12.2026): opening, design, photos, music, watch. Choose once, and the movie builds itself.
// After that people change photos and words only. All the work is done in MovieMaker.jsx; this file only shows it. The old editor: ?full
import { useEffect, useRef, useState } from 'react'
import { MIXES, PARTS, OCCASIONS, MOST } from './mixes.js'
import { SONGS } from './songs.js'
import { OPENINGS } from './timeline.js'
const STEPS = [['open', 'פתיח'], ['look', 'עיצוב'], ['photos', 'תמונות'], ['music', 'מוזיקה'], ['watch', 'צפייה']]

// (top level on purpose: a component made inside Easy would be a new one at every tick of the movie, and clicks would get lost)
const Add = ({ big, file, children }) => <label className={big ? 'ez-drop' : 'ez-add'}>{file}{children}</label>
const Song = ({ id, name, mood, mic, x }) => { const on = x.p.song === id; return <button type="button" className={on ? 'on' : ''} aria-pressed={on} onClick={() => on && x.playing && !x.quiet ? x.stop() : x.pickSong(id)}><i>{on && x.warming ? <em className="ez-spin" /> : <x.Ico n={on && x.playing && !x.quiet ? 'pause' : 'play'} />}</i><b>{name}</b><span>{mic ? '🎤 ' : ''}{mood}</span></button> }

export default function Easy({ x }) {
  const { p, slides, n, demo, tab, open, Ico, FORMATS, clock, tl, t, playing, quiet, warming, job, done, busy, note } = x, step = Math.max(0, STEPS.findIndex(s => s[0] === (tab === 'finish' || tab === 'story' ? 'watch' : tab)))
  const [mine, setMine] = useState(p.style === 'mine'), [pic, setPic] = useState(null), [sure, setSure] = useState(false), top = useRef(null), first = useRef(true)
  // a new step starts at its top, also on a phone, without moving the page when it is already in view
  useEffect(() => { if (first.current) { first.current = false; return } const y = top.current?.getBoundingClientRect().top; if (y < 0 || y > innerHeight * 0.6) top.current.scrollIntoView({ block: 'start', behavior: 'smooth' }) }, [step])
  const next = ['look', 'photos', 'music', 'watch'][step], go = ['הבא: בוחרים עיצוב', 'הבא: מוסיפים תמונות', 'הבא: בוחרים מוזיקה', 'הבא: רואים את הסרט'][step], num = <p className="ez-num">שלב {step + 1} מתוך 5</p>, drag = useRef(null), sel = slides.find(s => s.id === pic), at = slides.indexOf(sel)
  const saving = tab === 'finish'
  return <div className={'mm ez s-' + STEPS[step][0] + (job ? ' busy' : '')} ref={top} dir="rtl" onDragOver={e => e.preventDefault()} onDrop={x.drop}>
    <nav className="ez-steps" aria-label="שלבים">{STEPS.map(([k, l], j) => <button key={k} type="button" disabled={demo && j > 2} className={j === step ? 'on' : j < step ? 'past' : ''} aria-current={j === step ? 'step' : undefined} onClick={() => open(k)}><i>{j < step ? '✓' : j + 1}</i>{l}</button>)}</nav>
    <div className="ez-body">
      <div className="mm-stage">{x.screen}
        <div className="mm-bar" dir="ltr"><button type="button" className="mm-play" disabled={!!job} onClick={() => (playing && !quiet) || warming ? x.stop() : x.start()} aria-label={playing && !quiet ? 'השהיה' : 'ניגון'}><Ico n={playing && !quiet ? 'pause' : 'play'} /></button>
          <input type="range" min="0" max={tl.end} step="0.05" value={Math.min(t, tl.end)} disabled={!!job} style={{ '--v': `${Math.min(1, t / tl.end) * 100}%` }} onChange={e => x.seek(+e.target.value)} aria-label="מקום בסרט" /><span>{clock(t)} / {clock(tl.end)}</span>
          <button type="button" onClick={x.wide} aria-label="צפייה במסך מלא" title="צפייה במסך מלא"><Ico n="full" /></button></div>
        {(busy || note) && <p className="mm-note" role="status">{busy || note}{!busy && <button type="button" onClick={() => x.setNote('')} aria-label="סגירה">×</button>}</p>}
      </div>
      <div className="ez-side">
        {step === 0 && <section>
          {num}<h3>בוחרים פתיח</h3><p className="ez-tip">לוחצים על אחד ורואים איך הסרט שלכם יתחיל. {demo ? 'השם והתמונות הם רק לדוגמה.' : ''}</p>
          <div className="ez-mixes ez-open">{OPENINGS.map(([k, l]) => <button key={k} type="button" className={p.opening === k ? 'on' : ''} aria-pressed={p.opening === k} onClick={() => x.pickOpening(k)}>{k === 'none' ? <i className="mm-none" /> : <img src={`/tools/movie/o-${k}.webp`} alt="" width="320" height="180" loading="lazy" />}<b>{l}</b></button>)}</div>
        </section>}
        {step === 1 && <section>
          {num}<h3>בוחרים עיצוב</h3><p className="ez-tip">לוחצים על אחד ורואים אותו בסרט. {demo ? 'אלה תמונות לדוגמה. שלכם נכנסות בשלב הבא.' : 'רואים אותו עם התמונות שלכם.'}</p>
          <div className="ez-mixes">{MIXES.map(m => <button key={m.id} type="button" className={p.style === m.id ? 'on' : ''} aria-pressed={p.style === m.id} onClick={() => { setMine(false); x.pickMix(m) }}><img src={`/tools/movie/${m.img}.webp`} alt="" width="320" height="180" /><b>{m.name}</b><span>{m.line}</span></button>)}</div>
          {!mine ? <button type="button" className="mm-link" onClick={() => setMine(true)}>לערבב בעצמי</button> : <><h4>העיצוב שלי: בוחרים 1 עד {MOST}</h4><div className="ez-parts">{PARTS.map(([k, l, img]) => { const on = (p.mix || []).includes(k); return <button key={k} type="button" className={on ? 'on' : ''} aria-pressed={on} disabled={!on && (p.mix || []).length >= MOST} onClick={() => x.myMix(k)}><img src={`/tools/movie/${img}.webp`} alt="" width="320" height="180" loading="lazy" /><b>{on ? '✓ ' : ''}{l}</b></button> })}</div></>}
        </section>}
        {step === 2 && <section>
          {num}<h3>{demo ? 'מוסיפים תמונות' : n === 1 ? 'תמונה אחת בסרט' : `${n} תמונות בסרט`}</h3>
          {demo && <Add big file={x.file}><Ico n="photo" /><b>בחירת תמונות</b><span>כמה שרוצים, בבת אחת. אפשר גם סרטונים.</span></Add>}
          {!demo && <h4 className="ez-for">לכבוד מה הסרט?</h4>}{!demo && <div className="ez-chips">{OCCASIONS.map(o => <button key={o[0]} type="button" className={p.day === o[0] ? 'on' : ''} aria-pressed={p.day === o[0]} onClick={() => x.occasion(o)}>{o[1]}</button>)}</div>}
          {!demo && <label className="mm-f"><span>שם או כותרת</span><input value={p.title} maxLength={60} placeholder="סבא יוסי בן 80" onChange={e => x.change({ title: e.target.value }, false)} /></label>}
          {!demo && <Add file={x.file}>+ עוד תמונות</Add>}
          <p className="ez-tip">🔒 התמונות נשארות במכשיר שלכם. עד {x.FREE} תמונות בחינם. בסרט חינם יש שורה קטנה של עוגה בוגה למטה.{!demo && n > x.FREE && !x.paid ? ` סרט עם ${n} תמונות אפשר להכין כולו בחינם עם סימן מים גדול. בלי סימן המים הוא עולה ${x.tier[1]}, תשלום אחד.` : ''}</p>
        </section>}
        {step === 3 && <section>
          {num}<h3>בוחרים מוזיקה</h3>
          <p className="ez-tip">מוזיקה מקורית שלנו, בלי מילים. לוחצים ושומעים אותה עם הסרט.</p><div className="ez-songs">{SONGS.map(v => <Song key={v.id} id={v.id} name={v.name} mood={v.mood} x={x} />)}</div>
          <div className="ez-own">{x.own ? <><button type="button" className={'ez-mysong' + (p.song === 'own' ? ' on' : '')} onClick={() => x.pickSong('own')}><Ico n="note" /> {x.own.name}</button><button type="button" className="mm-link" onClick={() => x.setSongs([])}>הסרה</button>
            <label className="mm-check"><input type="checkbox" checked={x.rights} onChange={e => x.setRights(e.target.checked)} /> מותר לי להשתמש בשיר הזה בסרט.</label></> : <label className="mm-link">{x.songFile}יש לי שיר משלי</label>}<small>יוטיוב, פייסבוק ואינסטגרם עלולים להשתיק שיר מוכר.</small></div>
        </section>}
        {step === 4 && !saving && <section>
          {num}<h3>הסרט שלכם מוכן</h3>
          <button type="button" className="mm-go ez-save" disabled={!!job} onClick={x.save}>{done && !done.tease ? 'הסרט המוכן שלי' : 'שמירת הסרט'}</button>
          <div className="ez-two"><button type="button" onClick={() => open('open')}>החלפת הפתיח</button><button type="button" onClick={() => open('look')}>החלפת העיצוב</button><button type="button" onClick={() => open('music')}>החלפת המוזיקה</button></div>
          <h4>המילים בסרט</h4>
          <div className="ez-fields">{[['title', 'כותרת', 'סבא יוסי בן 80'], ['subtitle', 'שורה שנייה', 'חיים שלמים בתמונות'], ['end', 'מילים אחרונות', 'אוהבים אותך'], ['endSub', 'ממי', 'מכל המשפחה']].map(([k, l, ph]) => <label key={k} className="mm-f"><span>{l}</span><input value={p[k] || ''} maxLength={60} placeholder={ph} onFocus={() => x.look(k.startsWith('end') ? 'end' : 'start')} onChange={e => x.change({ [k]: e.target.value }, false)} /></label>)}</div>
          <h4>התמונות שלכם <small>לוחצים על תמונה כדי לשנות או לכתוב עליה</small></h4>
          <ol className="ez-grid">{slides.map((s, j) => <li key={s.id} draggable={!job} onDragStart={() => { drag.current = j }} onDragOver={e => e.preventDefault()} onDrop={e => { if (drag.current != null) { e.preventDefault(); e.stopPropagation(); x.move(drag.current, j); drag.current = null } }}><button type="button" onClick={() => { x.stop(); setPic(s.id); x.setSel(j) }} aria-label={`תמונה ${j + 1}${s.text ? ': ' + s.text : ''}`}>{s.p ? <img src={s.p.thumb} alt="" draggable="false" loading="lazy" /> : <i>{s.text}</i>}{s.p && s.text && <u>{s.text}</u>}</button></li>)}<li><Add file={x.file}><Ico n="plus" />הוספה</Add></li></ol>
          <div className="ez-chips ez-end"><span>מיועד ל:</span>{Object.entries(FORMATS).map(([k, v]) => <button key={k} type="button" className={p.format === k ? 'on' : ''} aria-pressed={p.format === k} onClick={() => x.format(k)}>{v[0]}</button>)}</div>
          <details className="mm-more"><summary>עוד</summary><button type="button" className="mm-link" onClick={x.byDate}>סידור התמונות לפי תאריך</button><br /><button type="button" className="mm-link" onClick={x.saveFile}>שמירת הפרויקט, כדי להמשיך במחשב אחר</button><br /><label className="mm-link mm-openfile"><input type="file" accept=".tkmovie" onChange={e => { const f = e.target.files[0]; e.target.value = ''; if (f) x.openFile(f) }} />פתיחת פרויקט שמור</label></details>
          <button type="button" className="mm-link" onClick={() => sure ? x.reset() : setSure(true)}>{sure ? 'למחוק את הסרט ולהתחיל מחדש?' : 'סרט חדש'}</button>
        </section>}
        {saving && <section className="ez-finish">{x.finish}{!job && <button type="button" className="mm-link" onClick={() => { x.setDone(null); open('watch') }}>חזרה לסרט שלי →</button>}</section>}
        {step < 4 && <div className="ez-next"><button type="button" className="mm-go" disabled={demo && step === 2} onClick={() => open(next)}>{go}</button>{demo && step === 2 && <small>מוסיפים תמונות כדי להמשיך</small>}</div>}
      </div>
    </div>
    {sel && <div className="mm-writer ez-pic" role="dialog" aria-modal="true" dir="rtl" aria-label={`תמונה ${at + 1}`} onKeyDown={e => { if (e.key === 'Escape') setPic(null) }}>
      <header><b>{sel.p ? 'תמונה' : 'מילים'} {at + 1} מתוך {slides.length}</b><span /><button type="button" className="go" onClick={() => setPic(null)}>סיימתי</button></header>
      <div className="ez-big">{sel.p && <img src={sel.p.url ||= URL.createObjectURL(sel.p.blob)} alt="" />}</div>
      <footer><label className="mm-f"><span>מילים על התמונה</span><input autoFocus={innerWidth > 900} value={sel.text || ''} maxLength={sel.p ? 70 : 220} placeholder="כותבים כמה מילים, או משאירים ריק" onChange={e => x.edit({ text: e.target.value }, false)} onKeyDown={e => { if (e.key === 'Enter') setPic(null) }} /></label>
        {sel.p?.clip && <div className="ez-clip"><label><span>הסרטון מתחיל ב־{clock(sel.from || 0)}</span><input type="range" min="0" max={Math.max(0, sel.p.dur - 1)} step="0.1" value={sel.from || 0} onChange={e => { const from = +e.target.value; x.edit({ from, len: Math.min(sel.len, sel.p.dur - from) }, false) }} /></label><label><span>ונמשך {Math.round(sel.len)} שניות</span><input type="range" min="1" max={Math.max(1, sel.p.dur - (sel.from || 0))} step="0.1" value={sel.len} onChange={e => x.edit({ len: +e.target.value }, false)} /></label><label className="mm-check"><input type="checkbox" checked={!sel.mute} onChange={e => x.edit({ mute: !e.target.checked })} /> עם הקול שלו</label></div>}
        {sel.p && !sel.p.clip && x.canRecord && (x.rec ? <button type="button" className="mm-wide rec" onClick={x.record}><i /> מקליטים {clock(x.rec.s)}. לחצו לעצירה</button> : sel.voice ? <div className="mm-voice"><span>🎙 הקול שלכם, {clock(sel.voice.dur)}</span><button type="button" onClick={() => x.edit({ voice: undefined })}>הסרה</button></div> : <button type="button" className="mm-link" onClick={x.record}>🎙 הקלטת ברכה על התמונה הזאת</button>)}
        <div className="mm-ops"><button type="button" disabled={!at} onClick={() => x.move(at, at - 1)}><Ico n="right" />מוקדם יותר</button><button type="button" disabled={at >= slides.length - 1} onClick={() => x.move(at, at + 1)}><Ico n="left" />מאוחר יותר</button>{sel.p && !sel.p.clip && <button type="button" onClick={x.turn}><Ico n="turn" />סיבוב</button>}{sel.p && <label className="ez-swap"><input type="file" accept="image/*,video/*,.heic,.heif" onChange={e => { const f = e.target.files[0]; e.target.value = ''; if (f) x.swap(f) }} /><Ico n="photo" />החלפה</label>}<button type="button" disabled={slides.length < 2} onClick={() => { setPic(null); x.remove() }}><Ico n="bin" />מחיקה</button></div></footer>
    </div>}
    {x.helpLine}
  </div>
}
