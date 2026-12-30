import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import PrintPreview from '../../components/ui/PrintPreview'
import HolidayShell from '../../components/holidays/HolidayShell'
import TreeArt, { FruitPic } from '../../components/tubishvat/TreeArt'
import { TUBISHVAT_H } from '../../holidays/tubishvat'
import { KEY, TREES, TREE, STAGES, STAGE_LINE, SURPRISES, dailyTask, read, fresh, canWater, water, fruitCount, factOf, cleanName, todayIL, daysLeft } from '../../data/myTree'
import './my-tree.css'

// /holidays/tu-bishvat/my-tree — see src/data/myTree.js for the rules of the game.
const PATH = '/holidays/tu-bishvat/my-tree'
const FAQ = [
  { q: 'איך משחקים ב"העץ שלי"?', a: 'בוחרים עץ מעצי ארץ ישראל ושותלים אותו. בכל יום פותרים חידה קצרה, מקבלים מים ומשקים. העץ גדל שלב אחד ביום: זרע, נבט, שתיל, עץ צעיר, פריחה ופרי, ובכל יום מגיעה גם הפתעה קטנה.' },
  { q: 'מה קורה אם שכחנו להשקות יום אחד?', a: 'שום דבר רע. העץ מחכה לכם בדיוק כמו שהשארתם אותו, וממשיך לגדול ביום שתחזרו.' },
  { q: 'איך משחקים עם כל הגן?', a: 'פותחים את "היער של הגן", מוסיפים את שמות הילדים ובוחרים עץ לכל אחד. בכל בוקר פותרים יחד חידה אחת על המקרן ומשקים, וכל היער גדל. בסוף מדפיסים תעודה לכל ילד.' },
  { q: 'צריך להירשם? שומרים את שמות הילדים?', a: 'לא צריך להירשם, והכול בחינם. השמות והעץ נשמרים רק בדפדפן שבו שיחקתם ולא נשלחים לשום מקום. לכן כדאי לשחק תמיד מאותו מחשב או טלפון.' },
  { q: 'אילו עצים יש במשחק?', a: 'שקדייה, עץ זית, תאנה, רימון, דקל תמר, חרוב, אלון, אורן וברוש. על כל עץ לומדים במהלך המשחק שלוש עובדות קצרות.' },
]

function Task({ tree, today, onDone }) {
  const [n, setN] = useState(0), [wrong, setWrong] = useState([]), [ok, setOk] = useState(false)
  const task = useMemo(() => dailyTask(tree, today, n), [tree, today, n])
  const pick = i => {
    if (ok) return
    if (i === task.answer) { setOk(true); onDone?.() } else if (!wrong.includes(i)) setWrong(w => [...w, i])
  }
  return <div className="rounded-3xl border-2 border-[var(--border)] bg-white p-4 text-center">
    <p className="mb-3 text-2xl font-bold">{task.q}</p>
    {task.kind === 'count' && <div className="mx-auto mb-3 flex max-w-sm flex-wrap justify-center gap-1" aria-hidden="true">{Array.from({ length: task.count }, (_, i) => <FruitPic key={i} id={task.fruit} size={44} />)}</div>}
    <div className="flex flex-wrap justify-center gap-3" role="group" aria-label="התשובות">
      {task.options.map((o, i) => <button key={`${n}-${i}`} type="button" onClick={() => pick(i)} disabled={ok && i !== task.answer}
        className={`mt-opt ${wrong.includes(i) ? 'is-wrong' : ''} ${ok && i === task.answer ? 'is-right' : ''}`}>
        {o.fruit ? <FruitPic id={o.fruit} size={42} /> : o.icon ? <span className="ic" aria-hidden="true">{o.icon}</span> : null}<span>{o.label}</span></button>)}
    </div>
    <p className="mt-3 min-h-[1.75rem] text-lg font-bold" aria-live="polite">{ok ? '✅ נכון!' : wrong.length ? 'כמעט. נסו שוב.' : ''}</p>
    {!onDone && ok && <button type="button" className="mt-1 min-h-[48px] rounded-2xl bg-orange-400 px-6 text-lg font-bold text-slate-900" onClick={() => { setN(x => x + 1); setWrong([]); setOk(false) }}>עוד חידה</button>}
  </div>
}

function Certificate({ name, tree, days }) {
  const t = TREE[tree]
  return <article className="buga-a4"><div className="print-art"><div className="mt-cert">
    <h2>תעודת שומרי העצים</h2>
    <p>מוענקת באהבה ל־</p>
    <div className="who">{name}</div>
    <TreeArt tree={tree} stage={5} fruits={9} small />
    <p>על ששתל/ה {t.name}, השקה/תה אותו {days} ימים וראה/תה אותו גדל.</p>
    <p>ט״ו בשבט תשפ״ז</p>
  </div></div><footer>עוגה בוגה · ugabuga.co.il</footer></article>
}

export default function TuBishvatMyTree() {
  const [s, setS] = useState(() => { try { return read(localStorage.getItem(KEY)) } catch { return fresh() } })
  const [today, setToday] = useState(todayIL), [earned, setEarned] = useState(false), [watering, setWatering] = useState(false)
  const [just, setJust] = useState(null), [ask, setAsk] = useState(false), [print, setPrint] = useState(false)
  const [kid, setKid] = useState(''), [kidTree, setKidTree] = useState(TREES[0].id)
  const forest = useRef(null), timer = useRef(0)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* private mode */ } }, [s])
  useEffect(() => { const f = () => setToday(todayIL()); window.addEventListener('focus', f); document.addEventListener('visibilitychange', f); return () => { window.removeEventListener('focus', f); document.removeEventListener('visibilitychange', f); clearTimeout(timer.current) } }, [])
  const t = TREE[s.tree], left = daysLeft(today), can = canWater(s, today)
  const plant = id => { setS({ ...fresh(), tree: id, name: s.name, kids: s.kids }); setEarned(false); setJust(null) }
  const pour = () => {
    if (!can || watering) return
    setWatering(true)
    timer.current = setTimeout(() => {
      const next = water(s, today), gift = SURPRISES.find(x => next.found.includes(x.id) && !s.found.includes(x.id))
      setS(next); setJust({ grew: next.stage > s.stage, gift }); setWatering(false); setEarned(false)
    }, 1700)
  }
  const addKid = e => { e.preventDefault(); const n = cleanName(kid); if (!n || s.kids.length >= 40) return; setS({ ...s, kids: [...s.kids, { n, t: kidTree }] }); setKid('') }
  const when = left > 1 ? `עוד ${left} ימים לט״ו בשבט` : left === 1 ? 'מחר ט״ו בשבט!' : left === 0 ? 'היום ט״ו בשבט! חג שמח' : 'ט״ו בשבט כבר עבר, והעץ ממשיך לגדול'
  const certs = [...(s.name || !s.kids.length ? [{ n: s.name, t: s.tree }] : []), ...s.kids]

  return <HolidayShell h={TUBISHVAT_H} crumb="העץ שלי">
    <SEO title="העץ שלי — משחק ט״ו בשבט: שותלים, משקים והעץ גדל כל יום" description="משחק לט״ו בשבט לילדים ולגן: בוחרים עץ מעצי ארץ ישראל, שותלים, פותרים חידה קצרה ומשקים. העץ גדל שלב אחד ביום עד החג, עם הפתעה יומית, יער לכל הגן ותעודה להדפסה. בחינם, בלי הרשמה." path={PATH} structuredData={faqSchema(FAQ)} />
    <h1 className="mb-2 text-center text-4xl sm:text-5xl">🌳 העץ שלי</h1>
    <p className="mx-auto mb-5 max-w-2xl text-center text-lg text-[var(--muted-foreground)]">שותלים עץ, משקים אותו פעם ביום, והוא גדל עד ט״ו בשבט.</p>

    <section data-game="my-tree" className="mx-auto mb-8 max-w-3xl rounded-3xl border-2 border-[var(--border)] bg-green-50 p-4 sm:p-6">
      {!t ? <>
        <h2 className="mb-1 text-center text-2xl font-bold">איזה עץ שותלים?</h2>
        <p className="mb-4 text-center">בוחרים עץ אחד מעצי ארץ ישראל.</p>
        <div className="grid grid-cols-3 gap-3">
          {TREES.map(x => <button key={x.id} type="button" onClick={() => plant(x.id)} className="rounded-2xl border-2 border-[var(--border)] bg-white p-2 text-center hover:bg-yellow-50">
            <TreeArt tree={x.id} stage={5} fruits={6} small label={x.name} /><span className="block text-lg font-bold">{x.name}</span></button>)}
        </div>
      </> : <>
        <p className="mb-2 text-center text-lg font-bold">{t.name} · {s.days ? `${s.days} ימי השקיה` : 'נשתל היום'} · {when}</p>
        <div className={`mt-stagebox ${just?.grew ? 'mt-pop' : ''}`}><TreeArt tree={s.tree} stage={s.stage} fruits={fruitCount(s)} found={s.found} watering={watering} label={`${t.name}, שלב ${STAGES[s.stage]}`} /></div>
        <p className="mt-1 text-center text-xl font-bold" aria-live="polite">{STAGE_LINE[s.stage]}</p>
        <ol className="my-3 flex list-none flex-wrap justify-center gap-1.5 p-0" aria-label="שלבי הגדילה">{STAGES.map((name, i) => <li key={name} className="text-center text-xs font-bold"><span className={`mt-step ${i <= s.stage ? 'on' : ''}`} aria-hidden="true">{i + 1}</span><span className="block">{name}</span></li>)}</ol>

        {can && !watering && <><p className="mb-2 text-center text-lg font-bold">💧 חידה אחת, ומקבלים מים להשקיה:</p><Task key={today} tree={s.tree} today={today} onDone={() => setEarned(true)} /></>}
        {can && (earned || watering) && <div className="mt-4 text-center"><button type="button" onClick={pour} disabled={watering} className="min-h-[64px] rounded-3xl bg-sky-500 px-10 text-2xl font-black text-white disabled:opacity-70">{watering ? 'משקים…' : '💧 להשקות את העץ'}</button></div>}
        {!can && <div className="rounded-3xl border-2 border-[var(--border)] bg-white p-4 text-center" role="status">
          {just ? <>
            <p className="text-2xl font-bold">{just.grew ? '🎉 העץ גדל!' : '💧 העץ שתה ונהנה.'}</p>
            {just.gift && <p className="mt-1 text-xl">הפתעת היום: <span aria-hidden="true">{just.gift.icon}</span> {just.gift.line}</p>}
          </> : <p className="text-xl font-bold">💧 השקיתם היום.</p>}
          <p className="mt-2 text-lg"><b>ידעתם?</b> {factOf(s)}</p>
          <p className="mt-2 text-lg font-bold text-green-800">חוזרים מחר, והעץ יגדל עוד קצת.</p>
        </div>}
        {!can && <div className="mt-4"><p className="mb-2 text-center font-bold">רוצים לשחק עוד? חידות בלי סוף:</p><Task key={`more-${today}`} tree={s.tree} today={`${today}+`} /></div>}

        <h2 className="mb-2 mt-6 text-center text-xl font-bold">מי בא לבקר את העץ? {s.found.length} מתוך {SURPRISES.length}</h2>
        <div className="flex flex-wrap justify-center gap-1.5">{SURPRISES.map(x => { const on = s.found.includes(x.id); return <span key={x.id} className={`mt-find ${on ? 'on' : ''}`} title={on ? x.name : 'הפתעה שעוד לא הגיעה'} role="img" aria-label={on ? x.name : 'הפתעה שעוד לא הגיעה'}>{on ? x.icon : '?'}</span> })}</div>
        <p className="mt-3 text-center text-sm text-[var(--muted-foreground)]">במשחק העץ גדל מהר. עץ אמיתי גדל לאט, במשך שנים.</p>
      </>}
    </section>

    {t && <section className="mx-auto mb-8 max-w-3xl rounded-3xl border-2 border-[var(--border)] bg-[var(--postit)] p-4 sm:p-6">
      <h2 className="mb-2 text-2xl font-bold">🏅 תעודת שומרי העצים</h2>
      <label className="block font-bold">של מי העץ? (לא חובה)
        <input value={s.name} onChange={e => setS({ ...s, name: cleanName(e.target.value) })} maxLength={12} placeholder="שם פרטי" className="mt-1 block w-56 max-w-full rounded-xl border-2 border-[var(--border)] bg-white px-3 py-2 text-lg" /></label>
      {s.days >= 3 ? <button data-print-main type="button" onClick={() => setPrint(true)} className="mt-3 min-h-[52px] rounded-2xl bg-green-700 px-6 text-xl font-bold text-white">🖨️ הדפסת התעודה{s.kids.length ? ` (${certs.length} תעודות)` : ''}</button>
        : <p className="mt-3 font-bold">התעודה נפתחת אחרי 3 ימי השקיה. עד עכשיו: {s.days}.</p>}
    </section>}

    {t && <section className="mx-auto mb-8 max-w-5xl rounded-3xl border-2 border-[var(--border)] bg-white p-4 sm:p-6">
      <h2 className="mb-1 text-2xl font-bold">🌲 היער של הגן</h2>
      <p className="mb-3">לגננות ולמורות: מוסיפים את הילדים, כל ילד בוחר עץ, ובכל בוקר פותרים יחד חידה אחת ומשקים. כל היער גדל יחד. השמות נשמרים רק במחשב הזה.</p>
      <form onSubmit={addKid} className="mb-4 flex flex-wrap items-end gap-2">
        <label className="font-bold">שם פרטי<input value={kid} onChange={e => setKid(e.target.value)} maxLength={12} className="mt-1 block w-40 rounded-xl border-2 border-[var(--border)] px-3 py-2 text-lg" /></label>
        <label className="font-bold">העץ<select value={kidTree} onChange={e => setKidTree(e.target.value)} className="mt-1 block rounded-xl border-2 border-[var(--border)] bg-white px-3 py-2 text-lg">{TREES.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
        <button type="submit" disabled={!cleanName(kid) || s.kids.length >= 40} className="min-h-[48px] rounded-2xl bg-green-700 px-5 text-lg font-bold text-white disabled:opacity-40">להוסיף ליער</button>
        {s.kids.length > 0 && <button type="button" onClick={() => forest.current?.requestFullscreen?.()} className="min-h-[48px] rounded-2xl border-2 border-[var(--border)] bg-yellow-100 px-5 text-lg font-bold">📽️ מסך מלא למקרן</button>}
      </form>
      {s.kids.length > 0 ? <div ref={forest} className="mt-forest-wrap"><div className="mt-forest">{s.kids.map((k, i) => <figure key={`${k.n}-${i}`}>
        <TreeArt tree={k.t} stage={s.stage} fruits={fruitCount(s)} small label={`${TREE[k.t].name} של ${k.n}`} /><figcaption>{k.n}</figcaption>
        <button type="button" onClick={() => setS({ ...s, kids: s.kids.filter((_, j) => j !== i) })} aria-label={`להוציא את ${k.n} מהיער`} className="no-print absolute left-1 top-1 h-8 w-8 rounded-full border border-slate-300 bg-white text-sm">✕</button>
      </figure>)}</div></div> : <p className="font-bold text-[var(--muted-foreground)]">עוד אין ילדים ביער. אפשר להוסיף עד 40.</p>}
    </section>}

    {t && <div className="mb-8 text-center">
      {!ask ? <button type="button" onClick={() => setAsk(true)} className="min-h-[44px] font-bold underline">לשתול עץ אחר ולהתחיל מההתחלה</button>
        : <p className="font-bold">העץ יתחיל שוב מזרע (הילדים ביער נשארים). בטוחים? <button type="button" onClick={() => { setS({ ...fresh(), name: s.name, kids: s.kids }); setAsk(false); setJust(null); setEarned(false) }} className="mx-2 min-h-[44px] rounded-xl bg-red-600 px-4 text-white">כן, מתחילים מחדש</button><button type="button" onClick={() => setAsk(false)} className="min-h-[44px] rounded-xl border-2 border-[var(--border)] bg-white px-4">לא, נשארים</button></p>}
    </div>}

    {print && <PrintPreview title="תעודת שומרי העצים" onClose={() => setPrint(false)}>{certs.map((c, i) => <Certificate key={i} name={c.n} tree={c.t} days={s.days} />)}</PrintPreview>}

    <p className="mt-8 text-center text-lg">עוד לט״ו בשבט: <Link className="font-bold underline" to="/holidays/tu-bishvat/coloring">דפי צביעה</Link> · <Link className="font-bold underline" to="/holidays/tu-bishvat/seven-species">שבעת המינים</Link> · <Link className="font-bold underline" to="/holidays/tu-bishvat/circle-time">מפגש בגן</Link> · <Link className="font-bold underline" to="/holidays/tu-bishvat/match-game">מצא את הזהה</Link></p>
    <div className="mt-10"><SeoBody paragraphs={[
      '"העץ שלי" הוא משחק ט״ו בשבט שנמשך כמה דקות ביום, מהיום ועד החג. בוחרים עץ מעצי ארץ ישראל, שותלים אותו, ובכל יום פותרים חידה קצרה, מקבלים מים ומשקים. העץ גדל שלב אחד בכל יום: זרע, נבט, שתיל, עץ צעיר, פריחה ופרי.',
      'בכל יום של השקיה מגיעה גם הפתעה קטנה: פרפר, חילזון, ציפור שבונה קן ועוד. הילדים אוספים את המבקרים של העץ, ולומדים בדרך שלוש עובדות על העץ שבחרו.',
      'בגן ובכיתה אפשר לפתוח את "היער של הגן": מוסיפים את שמות הילדים, כל אחד בוחר עץ, ומקרינים את היער על הלוח. חידה אחת בבוקר והשקיה אחת, וכל העצים גדלים יחד. בסוף מדפיסים תעודת שומרי העצים לכל ילד.',
    ]} faq={FAQ} related={[{ label: 'כל הפעילויות לט״ו בשבט', href: '/holidays/tu-bishvat' }, { label: 'דפי צביעה לט״ו בשבט', href: '/holidays/tu-bishvat/coloring' }, { label: 'מפגש ט״ו בשבט בגן', href: '/holidays/tu-bishvat/circle-time' }, { label: 'חשבון של ט״ו בשבט', href: '/holidays/tu-bishvat/math' }]} /></div>
  </HolidayShell>
}
