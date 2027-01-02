import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import SEO from '../components/ui/SEO'
import PrintPreview from '../components/ui/PrintPreview'
import { faqSchema } from '../components/ui/SeoBody'
import { PLANNER_SUBJECTS } from '../data/planner/schema'
import { DAYS, GRADE_LETTERS, linkHref } from '../data/planner/engine'
import { LEVELS } from '../pages/planner/LessonSheets'
import { useSequences } from '../pages/planner/PlannerPage'
import { Picture, Say } from '../components/home/day/parts'
import { school } from '../components/home/day/scenes'
import { COUNTS, GRADES, STARTS, inStep, indexByDate, lessonOn, openDay, subjectsOf, timetable } from './day'
import HomeSheet from './HomeSheet'
import '../components/home/day/day.css'
import './homeschool.css'

// /homeschool, חינוך ביתי (owner, 2.1.2027 14:51): a whole school day at home for one to three children, with hours, real lessons in the
// order of the curriculum, breaks and worksheets with answers. Progress is the same store as /path ("ugabuga:path"), so both pages agree.
const PATH = 'ugabuga:path', KEY = 'ugabuga:homeday', SIZE = [1000, 880]
const read = k => { try { return JSON.parse(localStorage.getItem(k) || '{}') || {} } catch { return {} } }
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* storage blocked */ } }
const isoToday = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10) }
const nameOf = s => PLANNER_SUBJECTS[s].title
// the sequences were written for a class; at home there is no "the pupils"
const goalOf = step => step.goal.replace(/^(התלמידים|הילדים) /, '')
const and = list => list.length < 2 ? list.join('') : list.slice(0, -1).join(', ') + ' ו' + list.at(-1)

const FAQ = [
  ['מה זה חינוך ביתי (הומסקולינג)?', 'הילדים לומדים בבית במקום בבית הספר, וההורים אחראים על הלימודים. יש משפחות שלומדות לפי מערכת קבועה, ויש משפחות שלומדות בעיקר מתוך פרויקטים ומשחק. העמוד הזה עוזר למי שרוצה מערכת: שעות, מקצועות ודפי עבודה.'],
  ['צריך אישור ממשרד החינוך לחינוך ביתי?', 'כן, כשהחינוך הביתי בא במקום בית הספר. מגישים למשרד החינוך בקשה לפטור מחוק לימוד חובה, דרך פורטל ההורים, ועד שמתקבל אישור הילד ממשיך ללמוד בבית ספר מוכר. האישור ניתן בדרך כלל לשנת לימודים אחת. את הבקשה לשנת תשפ״ח מגישים עד 30.4.2027. כל התנאים נמצאים באתר כל זכות.'],
  ['כמה שעות ביום לומדים בבית?', 'אין מספר אחד שנכון לכולם. כאן יום קצר הוא שני שיעורים ויום מלא הוא חמישה. שיעור נמשך 30 דקות בכיתות א׳–ב׳, 40 דקות בכיתות ג׳–ו׳ ו־45 דקות בכיתות ז׳–ט׳, ובין השיעורים יש הפסקות. כדאי להתחיל קצר ולהוסיף.'],
  ['איך מלמדים שני ילדים בכיתות שונות?', 'בוחרים למעלה שתי כיתות, או שלוש. כשאפשר, כולם לומדים את אותו מקצוע באותה שעה, כל אחד את השיעור של הכיתה שלו. מסבירים קודם לצעיר, והגדול מתחיל בדף העבודה.'],
  ['לפי מה נקבע השיעור של היום?', 'לפי סדר הנושאים של תוכנית הלימודים ולפי השבוע בשנה. התחלתם כבר? הדף זוכר איפה עצרתם בכל מקצוע. אפשר להתחיל מנושא אחר בעמוד "שיעור אחד ביום".'],
  ['יש פתרונות לדפי העבודה?', 'לרוב השיעורים כן: אחרי דף השאלות יוצא דף תשובות להורה. כשאין שאלות לשיעור עצמו, הדף מתרגל את אותו נושא משיעור קרוב, וזה כתוב בכותרת. באמנות, במוזיקה ובחלק משיעורי הלשון והספרות יוצא דף משימה עם מקום לכתוב.'],
  ['ומה אם אין מדפסת?', 'לרוב השיעורים יש תרגול באתר, שנפתח בטלפון או במחשב. את השאר פותרים במחברת.'],
  ['הילד לא רוצה ללמוד. מה עושים?', 'מורידים לשני שיעורים ונותנים לו לבחור עם מה מתחילים. אחרי השיעור הראשון עושים הפסקה בתנועה. אם נושא אחד נתקע שוב ושוב, עוברים לרמה המותאמת או ל"עזרה לילד שמתקשה".'],
  ['איך יודעים שהילד מתקדם?', 'בסוף כל שבוע רשום כאן מה הוא אמור לדעת. מבקשים ממנו להסביר כל דבר במילים שלו או להראות דוגמה. מה שלא יצא, חוזרים אליו בשבוע הבא.'],
  ['זה בחינם?', 'כן. מערכת השעות, השיעורים ודפי העבודה בחינם, בלי הרשמה.'],
]
const TIPS = [
  ['אותה שעה, אותו שולחן', 'מתחילים כל יום באותה שעה ובאותו מקום. אחרי כמה ימים לא צריך להתווכח על ההתחלה.'],
  ['קודם הקשה', 'את המקצוע שפחות אוהבים שמים ראשון, כשעוד יש כוח. אחריו מגיעה הפסקה.'],
  ['הילד מסביר לכם', 'בסוף שיעור הוא המורה לשתי דקות. אם הוא מצליח להסביר, הוא הבין.'],
  ['עוצרים בזמן', 'נגמרה השעה, נגמר השיעור, גם באמצע הדף. מחר ממשיכים.'],
]
const MORE = [['/path', 'שיעור אחד ביום'], ['/tutoring', 'עזרה לילד שמתקשה'], ['/math', 'חשבון לפי כיתה'], ['/learn/reading', 'קריאה'], ['/unseen', 'הבנת הנקרא'], ['/learn/english', 'אנגלית'], ['/learn', 'כל המקצועות'], ['/books', 'הספרייה'], ['/classroom/first-grade', 'הכנה לכיתה א׳'], ['/one-on-one', 'למורה פרטי: אחד על אחד']]
const SCHEMA = [faqSchema(FAQ.map(([q, a]) => ({ q, a }))), { '@context': 'https://schema.org', '@type': 'WebApplication', name: 'יום לימודים בבית', url: 'https://ugabuga.co.il/homeschool', applicationCategory: 'EducationalApplication', operatingSystem: 'Web', inLanguage: 'he', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'ILS' }, audience: { '@type': 'EducationalAudience', educationalRole: 'parent' } }]

const Pick = ({ label, list, on, set, multi }) => <div className="hs-pick" role="group" aria-label={label}><span>{label}</span><div>{list.map(([v, t]) => <button key={v} type="button" aria-pressed={multi ? on.includes(v) : on === v} onClick={() => set(v)}>{t}</button>)}</div></div>

/** One lesson of one child: closed it is a line, open it has everything a parent needs to give it. */
function Lesson({ l, many, done, onDone }) {
  const { step, unit } = l.lesson, links = (step.links || []).map(x => linkHref(x, l.grade)).filter(Boolean)
  return <details className={`hs-lesson${done ? ' hs-done' : ''}`}>
    <summary><b>{nameOf(l.subject)}{many && ' '}{many && <i>כיתה {GRADE_LETTERS[l.grade]}</i>}</b><span><bdi>{step.title}</bdi></span></summary>
    <div className="hs-in">
      <p><strong>בסוף השיעור:</strong> {goalOf(step)}</p>
      <p><strong>איך מסבירים את זה בכיתה:</strong> {step.activity}</p>
      <p><strong>מתרגלים:</strong> {step.practice}</p>
      <p className="hs-acts">{links[0] && <Link to={links[0]}>לתרגול באתר</Link>}<Link to={`/path?subject=${l.subject}&grade=${l.grade}&lesson=${l.index + 1}`}>לשיעור המלא</Link><button type="button" aria-pressed={done} onClick={onDone}>{done ? 'סיימנו ✓' : 'סיימנו את השיעור'}</button></p>
      <small>{unit.title}</small>
    </div>
  </details>
}

/** For the fridge: the week of one child on one page, with the same hours and order as on the screen. */
function WeekSheet({ grade, rows, week }) {
  return <article className="buga-a4 hs-sheet" dir="rtl"><h2>בית ספר בבית, כיתה {GRADE_LETTERS[grade]}</h2>
    <table><thead><tr><th>שעה</th>{DAYS.slice(0, 5).map(d => <th key={d}>יום {d}</th>)}</tr></thead>
      <tbody>{rows.filter(r => r.type === 'lesson').map(r => <tr key={r.at}><th>{r.at}</th>{week.map((list, day) => { const l = list[r.i]; return <td key={day}>{l && <><b>{nameOf(l.subject)}</b><br /><bdi>{l.lesson.step.title}</bdi></>}</td> })}</tr>)}</tbody></table>
    <p>{rows.length > 4 ? 'בין השיעורים הפסקה, ואחרי השיעור השני ארוחת עשר.' : 'בין השיעורים הפסקה.'} בסוף היום 20 דקות קריאה.</p>
    <ul>{['סיימנו את השבוע', 'מה היה הכי מעניין?', 'על מה חוזרים?'].map(t => <li key={t}>☐ {t} ______________________________</li>)}</ul>
  </article>
}

export default function Homeschool() {
  const seqs = useSequences(), [params, setParams] = useSearchParams(), [iso] = useState(isoToday), now = useMemo(() => openDay(iso), [iso])
  const [st, setSt] = useState(null), [paths, setPaths] = useState({}), [print, setPrint] = useState(null), [all, setAll] = useState(false)
  useEffect(() => {
    const s = read(KEY), g = Number(params.get('grade')), week = now.sunday
    setPaths(read(PATH))
    setSt({ grades: GRADES.includes(g) ? [g] : s.grades?.filter(x => GRADES.includes(x)).slice(0, 3) || [], count: 3, start: '9:00', level: 'regular', ...s, ...(GRADES.includes(g) ? { grades: [g] } : {}), ...(s.week === week ? {} : { week, base: {}, done: {} }), day: now.day })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (st) { const { day: _day, ...keep } = st; write(KEY, keep) } }, [st])
  const set = patch => setSt(s => ({ ...s, ...patch }))
  const grades = st?.grades?.length ? st.grades : [3]
  // Where each subject starts this week: the child's own place, and without one, the place of the school year. Kept for the whole week.
  const baseOf = (subject, grade) => { const id = `${subject}-${grade}`; return st?.base?.[id] ?? paths.paths?.[id]?.idx ?? indexByDate(seqs[id], now.sunday) }
  const lessonsOn = (grade, day, count = st?.count || 3) => subjectsOf(seqs, grade, day, count).map(subject => { const l = lessonOn(seqs, grade, subject, day, count, baseOf(subject, grade)); return { subject, grade, index: l.index, lesson: l, id: `${subject}-${grade}-${day}` } })
  const toggleGrade = g => { const has = grades.includes(g) && st.grades.length, next = has ? grades.filter(x => x !== g) : [...(st.grades || []), g].slice(-3); set({ grades: (next.length ? next : [g]).sort((a, b) => a - b) }); if (params.get('grade')) setParams({}, { replace: true }) }
  // "Finished" moves the child's place in /path one lesson on, never back behind a place further ahead; taking it back undoes only that.
  const finish = l => {
    const id = `${l.subject}-${l.grade}`, was = !!st.done?.[l.id], p = read(PATH), mine = p.paths?.[id] || { idx: 0, done: [] }
    const idx = was ? (mine.idx === l.index + 1 ? l.index : mine.idx) : Math.max(mine.idx, l.index + 1)
    const next = { ...p, subject: l.subject, grade: l.grade, paths: { ...p.paths, [id]: { ...mine, idx, done: was ? mine.done || [] : [...(mine.done || []).filter(d => d !== iso), iso].slice(-400) } } }
    write(PATH, next); setPaths(next); setSt(s => ({ ...s, base: { ...s.base, [id]: baseOf(l.subject, l.grade) }, done: { ...s.done, [l.id]: !was } }))
  }
  const ready = seqs && st
  const plan = ready ? timetable(grades, st.count, st.start, st.day) : null
  const together = day => grades.map((g, i) => { const mine = lessonsOn(g, day); return i ? inStep(lessonsOn(grades[0], day).map(l => l.subject), mine.map(l => l.subject)).map(x => mine.find(l => l.subject === x) || null) : mine })
  const kids = ready ? together(st.day) : []
  const today = kids.flat().filter(Boolean), doneN = today.filter(l => st.done?.[l.id]).length, whole = today.length > 0 && doneN === today.length
  const goals = ready ? grades.map(g => [g, [0, 1, 2, 3, 4].flatMap(d => lessonsOn(g, d)).filter((l, i, a) => a.findIndex(x => x.lesson.step === l.lesson.step) === i)]) : []
  const title = `יום ${DAYS[st?.day ?? now.day]}, כיתה ${and(grades.map(g => GRADE_LETTERS[g]))}`
  return <div className="dy hs" dir="rtl" data-keep-colors="" data-past="">
    <SEO title="חינוך ביתי: יום לימודים מוכן בבית לפי כיתה, א׳ עד ט׳" description="הומסקולינג בעברית: בוחרים כיתה ומקבלים יום לימודים עם שעות, שיעורים לפי תוכנית הלימודים, הפסקות ודפי עבודה, ברובם עם תשובות. גם לשני ילדים יחד. בחינם." structuredData={SCHEMA} />
    <section className="dy-hero hs-hero" aria-labelledby="hs-h">
      <div className="dy-hero-t"><h1 id="hs-h"><span>חינוך ביתי:</span> <span>יום לימודים מוכן</span></h1><p className="dy-lead">בוחרים כיתה ומקבלים יום שלם: שיעורים לפי תוכנית הלימודים, הפסקות ודפי עבודה להדפסה, ברובם עם תשובות. בחינם ובלי הרשמה.</p></div>
      <div className="hs-house"><Picture scene={school} size={SIZE} rest={3} /></div>
      <div className="hs-set">
        <Pick label="באיזו כיתה? אפשר עד שלוש יחד" list={GRADES.map(g => [g, GRADE_LETTERS[g]])} on={grades} set={toggleGrade} multi />
      </div>
    </section>
    <section className="hs-day" aria-labelledby="hs-day-h">
      <div className="hs-wrap">
        <h2 id="hs-day-h">{title}</h2>
        {ready && <div className="hs-opts">
          <Pick label="איזה יום" list={DAYS.slice(0, 5).map((d, i) => [i, d])} on={st.day} set={day => set({ day })} />
          <Pick label="כמה שיעורים" list={COUNTS.map(c => [c, c])} on={st.count} set={count => set({ count })} />
          <Pick label="מתחילים בשעה" list={STARTS.map(s => [s, s])} on={st.start} set={start => set({ start })} />
        </div>}
        {!ready ? <p role="status" className="hs-wait">מכינים את היום…</p> : <>
          <ol className="hs-rows">{plan.rows.map(r => <li key={r.at} className={r.type === 'lesson' ? 'hs-l' : 'hs-b'}><time>{r.at}</time>
            {r.type === 'lesson' ? <div>{kids.map((k, i) => k[r.i] && <Lesson key={k[r.i].id + i} l={k[r.i]} many={grades.length > 1} done={!!st.done?.[k[r.i].id]} onDone={() => finish(k[r.i])} />)}</div>
              : <p>{r.name}, {r.mins} דקות: <Link to={r.link[0]}>{r.link[1]}</Link></p>}</li>)}
            <li className="hs-end"><time>{plan.end}</time><Say key={String(whole)} text={whole ? 'צלצול אחרון! כל הכבוד.' : 'צלצול אחרון.'} /></li></ol>
          <div className="hs-print"><button type="button" className="dy-go" onClick={() => setPrint('day')}>להדפיס את דפי העבודה של היום</button><button type="button" className="hs-line" onClick={() => setPrint('week')}>להדפיס מערכת לשבוע, למקרר</button>
            <Pick label="רמת הדפים" list={LEVELS.map(([k, t]) => [k, t.replace(/^\S+\s/, '')])} on={st.level} set={level => set({ level })} /></div>
          <p className="hs-note">מסמנים "סיימנו", ובשבוע הבא ממשיכים מהמקום שבו עצרתם. הכול נשמר רק בדפדפן הזה.</p>
        </>}
      </div>
    </section>
    {ready && <section className="hs-goals"><div className="hs-wrap"><h2>בסוף השבוע יודעים</h2>{goals.map(([g, list]) => <div key={g}>{grades.length > 1 && <h3>כיתה {GRADE_LETTERS[g]}</h3>}<ul>{(all ? list : list.slice(0, 6)).map(l => <li key={l.id}><b>{nameOf(l.subject)}</b> {goalOf(l.lesson.step)}</li>)}</ul></div>)}{!all && goals.some(([, l]) => l.length > 6) && <button type="button" className="hs-line" onClick={() => setAll(true)}>כל השבוע</button>}</div></section>}
    <section className="hs-tips"><div className="hs-wrap"><h2>איך עושים את זה בלי לריב</h2><dl>{TIPS.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl></div></section>
    <section className="hs-law"><div className="hs-wrap"><h2>חינוך ביתי קבוע: מה צריך לדעת</h2><p>לומדים בבית כמה ימים? פשוט בוחרים כיתה ומתחילים. חינוך ביתי שבא במקום בית הספר הוא עניין אחר, וצריך בשבילו פטור מחוק לימוד חובה:</p>
      <ul><li>מגישים בקשה למשרד החינוך דרך פורטל ההורים, עם העתק למחלקת החינוך ברשות המקומית.</li><li>לשנת תשפ״ח מגישים בין 1.12.2026 ל־30.4.2027.</li><li>מצרפים תוכנית לימודים מפורטת וסדר יום, יומי ושבועי.</li><li>עד שמתקבל אישור, הילד ממשיך ללמוד בבית ספר מוכר.</li><li>האישור ניתן בדרך כלל לשנת לימודים אחת, ואפשר לבקש להאריך.</li></ul>
      <p className="dy-more"><a href="https://www.kolzchut.org.il/he/חינוך_ביתי" target="_blank" rel="noopener">כל התנאים, באתר כל זכות</a></p><p className="hs-src">לפי כל זכות, עודכן שם ב־21.12.2026. לפני שמגישים, בודקים את התנאים במקור.</p></div></section>
    <section className="hs-faq"><div className="hs-wrap"><h2>שאלות של הורים</h2>{FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section>
    <section className="hs-more"><div className="hs-wrap"><h2>עוד ללמידה בבית</h2><ul className="dy-pills">{MORE.map(([to, t]) => <li key={to}><Link to={to}><b>{t}</b></Link></li>)}</ul><p className="dy-more"><Link to="/">לדף הבית: יום שלם בבית</Link></p></div></section>
    {print === 'day' && <PrintPreview title={`דפי עבודה: ${title}`} onClose={() => setPrint(null)}>{today.map(l => <HomeSheet key={l.id} l={l} level={st.level} />)}</PrintPreview>}
    {print === 'week' && <PrintPreview title="מערכת לשבוע" onClose={() => setPrint(null)}>{grades.map((g, i) => <WeekSheet key={g} grade={g} rows={plan.rows} week={[0, 1, 2, 3, 4].map(d => together(d)[i])} />)}</PrintPreview>}
  </div>
}
