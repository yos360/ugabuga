// /courses (all courses), /courses/:course (course home) and /courses/:course/:lesson (one lesson).
// A lesson is short reading, a "try it yourself" list and a 4-question quiz; passing the quiz marks it done.
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import FreePaid from '../components/ui/FreePaid'
import OpenPass from '../components/ui/OpenPass'
import { OPEN_DAY, openPack } from '../data/openNow'
import SEO from '../components/ui/SEO'
import SeoBody, { faqSchema } from '../components/ui/SeoBody'
import Breadcrumbs from '../components/ui/Breadcrumbs'
import NotFound from '../pages/NotFound'
import { COURSES, COURSES_BASE, LOAD, courseMeta } from './catalog'
import { payVisitor } from '../utils/payVisitor'
import './courses.css'

const STORE = 'ugabuga-courses'
const loadDone = () => { try { return JSON.parse(localStorage.getItem(STORE) || '{}').done || {} } catch { return {} } }
const saveDone = done => { try { localStorage.setItem(STORE, JSON.stringify({ done })) } catch { /* private mode */ } }
function useDone() {
  const [done, setDone] = useState({})
  useEffect(() => { setDone(loadDone()) }, [])
  const mark = id => setDone(d => { const n = { ...d, [id]: 1 }; saveDone(n); return n })
  return [done, mark]
}

function useCourse(slug) {
  const [course, setCourse] = useState(null)
  useEffect(() => {
    let live = true
    setCourse(null)
    LOAD[slug]?.().then(m => { if (live) setCourse(m.default) })
    return () => { live = false }
  }, [slug])
  return course
}

// ── Paid courses (owner 16.12.2026) ─────────────────────
// The buyer's order token is the key. It is kept in this browser and sent by email; /api/course returns the paid
// lessons' content only for a paid token, so nothing paid is in the site's JavaScript.
const okTok = t => /^[a-f0-9]{24}$/.test(String(t || ''))
const accessKey = slug => `ugabuga-course-${slug}`
const readTok = slug => { try { return localStorage.getItem(accessKey(slug)) || '' } catch { return '' } }
export function useAccess(course) {
  const slug = course?.slug, paidCourse = Boolean(course?.price)
  const [st, setSt] = useState({ token: '', lessons: null, state: 'idle' })
  useEffect(() => {
    if (!paidCourse) return
    let live = true
    const fromUrl = new URLSearchParams(location.search).get('paid')
    const failed = new URLSearchParams(location.search).get('r') === 'fail'
    const load = t => fetch(`/api/course?c=${slug}&o=${t}`).then(r => r.ok ? r.json() : null).then(j => {
      if (!live) return
      if (j?.ok) { try { localStorage.setItem(accessKey(slug), t) } catch { /* private mode */ } setSt({ token: t, lessons: j.lessons, state: 'open' }) }
      else setSt(s => ({ ...s, state: s.state === 'waiting' ? 'waiting' : 'locked' }))
      return Boolean(j?.ok)
    }).catch(() => false)
    if (okTok(fromUrl) && !failed) {
      // Back from the payment page: the payment notice can take a few seconds, so check again for about a minute.
      setSt({ token: '', lessons: null, state: 'waiting' })
      let n = 0
      const tick = async () => { if (!live) return; if (await load(fromUrl)) return; if (++n < 20) setTimeout(tick, 3000); else setSt(s => ({ ...s, state: 'late' })) }
      tick()
    } else {
      const t = readTok(slug)
      if (okTok(t)) load(t); else setSt({ token: '', lessons: null, state: failed ? 'failed' : 'locked' })
    }
    return () => { live = false }
  }, [slug, paidCourse])
  return paidCourse ? st : { token: '', lessons: {}, state: 'free' }
}
async function buyCourse(course, setMsg) {
  setMsg('פותחים את דף התשלום…')
  try {
    const j = await (await fetch('/api/pay', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ vid: payVisitor(), pack: course.pack, meta: '' }) })).json()
    if (j?.url) { location.href = j.url; return }
  } catch { /* below */ }
  setMsg('משהו לא עבד. נסו שוב בעוד רגע, או כתבו לנו בוואטסאפ.')
}
function Recover({ course }) {
  const [email, setEmail] = useState(''), [sent, setSent] = useState(false)
  const send = async e => {
    e.preventDefault()
    await fetch('/api/course/recover', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ c: course.slug, email }) }).catch(() => {})
    setSent(true)
  }
  return <details className="cr-recover"><summary>כבר קניתם ממכשיר אחר? שולחים לכם את קישור הגישה במייל</summary>
    {sent ? <p role="status">אם המייל הזה קנה את הקורס, הקישור בדרך אליו. בדקו גם בתיקיית הספאם.</p>
      : <form onSubmit={send}><label>המייל שאיתו קניתם <input type="email" required dir="ltr" value={email} onChange={e => setEmail(e.target.value)} /></label> <button type="submit" className="cr-btn cr-btn2">שלחו לי</button></form>}
  </details>
}
export function BuyBox({ course, access }) {
  const [msg, setMsg] = useState('')
  if (access.state === 'open') return <div className="cr-buy cr-owned" role="status">
    <b>✅ יש לכם גישה מלאה לכל השיעורים{course.slug === 'claude-website' ? ' והבונוסים' : ''}</b>
    <p>שמרו את קישור הגישה האישי שלכם, כדי לפתוח את הקורס בכל מחשב וטלפון (שלחנו אותו גם למייל, אם מסרתם מייל בתשלום):</p>
    <input readOnly dir="ltr" className="cr-link" value={`${location.origin}${course.slug === 'excel' ? '/excel' : `${COURSES_BASE}/${course.slug}`}?paid=${access.token}`} onFocus={e => e.target.select()} />
  </div>
  if (access.state === 'waiting') return <div className="cr-buy" role="status"><b>⏳ מאשרים את התשלום… זה לוקח כמה שניות.</b></div>
  // Owner 2.1.2027: while "פתוח לכולם" runs, the computer courses open free with one press (src/data/openNow.js).
  if (openPack(course.pack)) return <div className="cr-buy"><b className="cr-price">בזמן שכולנו בבית, הקורס פתוח לכולם</b><OpenPass pack={course.pack} label="לפתוח את כל הקורס בחינם" /></div>
  return <div className="cr-buy">
    {access.state === 'late' && <p role="status">התשלום עוד לא אושר אצלנו. אם חויבתם, כתבו לנו בוואטסאפ ונפתח לכם מיד.</p>}
    {access.state === 'failed' && <p role="status">התשלום לא עבר. אפשר לנסות שוב.</p>}
    <b className="cr-price">{course.price} ₪ · תשלום אחד, גישה לתמיד</b>
    <p>{course.slug === 'claude-website' ? 'השיעור הראשון פתוח בחינם. התשלום פותח את כל השיעורים והבונוסים: ספריית פרומפטים, תבניות אתר מוכנות, צ׳קליסט לפני העלאה, פתרון 10 התקלות הנפוצות, ותמיכה בוואטסאפ ובמייל.' : 'השיעור הראשון פתוח בחינם. התשלום פותח את כל שאר השיעורים, עם התרגול שבכל שיעור, לתמיד ובלי מנוי.'}</p>
    <button type="button" className="cr-btn" onClick={() => buyCourse(course, setMsg)}>🔓 לפתוח את כל הקורס ב־{course.price} ₪</button>
    {msg && <p role="status">{msg}</p>}
    <p className="cr-small">תשלום מאובטח בכרטיס אשראי, Google Pay או Apple Pay. פרטי הכרטיס לא עוברים דרכנו.</p>
    <Recover course={course} />
  </div>
}

const Page = ({ children }) => <div className="mx-auto max-w-4xl px-4 py-8 buga-fade-in" dir="rtl">{children}</div>
const hrefOf = c => c.href || `${COURSES_BASE}/${c.slug}`
// The practice tool is a page of ours, or an outside editor (Scratch) opened in a new tab.
const Tool = ({ t }) => t.external ? <a href={t.href} target="_blank" rel="noopener noreferrer">✏️ {t.label} ↗</a> : <Link to={t.href}>✏️ {t.label}</Link>
const crumbs = (...rest) => [{ label: 'ראשי', href: '/' }, { label: 'לומדים', href: '/learn' }, ...rest]

// Owner, 14.12.2026: courses with `support` show WhatsApp (number not printed) and email help on every page.
const SUPPORT_WA = '972507772930', SUPPORT_MAIL = 'hellohugabuga@gmail.com'
function Support({ course, lesson }) {
  if (!course.support) return null
  const about = lesson ? `${course.title}, שיעור: ${lesson.title}` : course.title
  return <section className="cr-sec cr-support">
    <h2>🙋 נתקעתם? יש תמיכה</h2>
    <p>כתבו לנו מה ניסיתם ומה ראיתם, ונעזור.</p>
    <div className="cr-support-btns">
      <a className="cr-btn" href={`https://wa.me/${SUPPORT_WA}?text=${encodeURIComponent(`היי, אני לומד/ת בקורס ${about} ונתקעתי: `)}`} target="_blank" rel="noopener noreferrer">💬 תמיכה בוואטסאפ</a>
      <a className="cr-btn cr-btn2" href={`mailto:${SUPPORT_MAIL}?subject=${encodeURIComponent('תמיכה: ' + about)}`}>✉️ תמיכה במייל</a>
    </div>
  </section>
}

function Body({ items }) {
  return items.map(([title, body]) => <section key={title} className="cr-sec">
    <h2>{title}</h2>
    {Array.isArray(body) ? body.map(p => <p key={p}>{p}</p>)
      : body.steps ? <ol className="cr-steps">{body.steps.map(s => <li key={s}>{s}</li>)}</ol>
        : body.code ? <><pre className="cr-code" dir="ltr"><code>{body.code}</code></pre>{body.note && <p>{body.note}</p>}</>
        : body.keys ? <table className="cr-keys"><tbody>{body.keys.map(([k, w]) => <tr key={k}><th><kbd dir="ltr">{k}</kbd></th><td>{w}</td></tr>)}</tbody></table>
          : <p className="cr-tip">💡 {body.tip}</p>}
  </section>)
}

function Quiz({ quiz, onPass }) {
  const [picked, setPicked] = useState({})
  const right = quiz.filter((q, i) => picked[i] === q[2]).length
  useEffect(() => { if (right === quiz.length) onPass() }, [right, quiz.length, onPass])
  return <div className="cr-quiz">
    {quiz.map(([q, opts, ok, why], i) => <fieldset key={q}>
      <legend>{i + 1}. {q}</legend>
      <div className="cr-opts">{opts.map((o, j) => {
        const state = picked[i] === j ? (j === ok ? ' ok' : ' no') : ''
        return <button key={o} type="button" className={'cr-opt' + state} aria-pressed={picked[i] === j} onClick={() => setPicked(p => ({ ...p, [i]: j }))}>{o}</button>
      })}</div>
      {picked[i] != null && <p className={picked[i] === ok ? 'cr-why ok' : 'cr-why'} role="status">{picked[i] === ok ? '✅ נכון! ' + why : '❌ לא בדיוק. נסו תשובה אחרת.'}</p>}
    </fieldset>)}
    <p className="cr-score" aria-live="polite">{right} מתוך {quiz.length} נכונות</p>
  </div>
}

function LessonList({ course, done, current, open = true }) {
  // A course may group its lessons into stages: [title, slug of the stage's first lesson].
  const starts = Object.fromEntries((course.stages || []).map(([t, from], k) => [from, `${k + 1 < course.stages.length || !/בונוס/.test(t) ? `שלב ${k + 1}: ` : ''}${t}`]))
  return <ol className="cr-lessons">
    {course.lessons.map((l, i) => {
      const id = `${course.slug}/${l.slug}`
      return [starts[l.slug] && <li key={`s-${l.slug}`} className="cr-stage">{starts[l.slug]}</li>, <li key={l.slug}><Link to={`${COURSES_BASE}/${course.slug}/${l.slug}`} className={done[id] ? 'done' : ''} aria-current={l.slug === current ? 'page' : undefined}>
        <b>{done[id] ? '✅' : l.paid && !open ? '🔒' : l.emoji} {i + 1}. {l.title}</b><span>{l.short}</span>
      </Link></li>]
    })}
  </ol>
}

// ── /courses ───────────────────────────────
// The first answer says 14 of 20 and six paid courses: tests/courses.test.mjs fails when the catalog no longer fits it.
const HUB_FAQ = [
  { q: 'הקורסים באמת בחינם?', a: 'רובם. 14 מתוך 20 הקורסים חינמיים לגמרי, בלי הרשמה ובלי כרטיס אשראי. שישה קורסים (אקסל, וורד, מצגות, קנבה ופייתון, 19.90 ₪ כל אחד, ובניית אתר עם Claude, 299 ₪) הם בתשלום חד־פעמי, והשיעור הראשון בכל אחד פתוח לכולם.' },
  { q: 'צריך להירשם כדי לשמור התקדמות?', a: 'לא. ההתקדמות נשמרת בדפדפן שבו למדתם, ושיעור שעברתם מסומן ב־✅.' },
  { q: 'למי מתאימים הקורסים?', a: 'לילדים, להורים, למורים ולמבוגרים שמתחילים מאפס. אנגלית מתאימה מגיל 5 יחד עם ההורים, שחמט מגיל 6, סקראץ׳ ובטיחות ברשת מכיתה ב׳, ורוב קורסי המחשב מכיתה ד׳ או ה׳. ליד כל קורס כתוב למי הוא מיועד.' },
  { q: 'יש קורס אקסל או וורד בחינם?', a: 'השיעור הראשון בכל אחד מהם פתוח בחינם, עם התרגול. הקורס המלא עולה 19.90 ₪ בתשלום אחד: 10 שיעורים באקסל, 9 בוורד. קורס גוגל לתלמידים חינם כולו, ולומדים בו גם Docs למסמכים וגם Sheets לטבלאות.' },
  { q: 'מקבלים תעודה בסוף?', a: 'לא. אלה קורסים ללימוד עצמי, בלי תעודה רשמית. בסוף שיעור יש תרגול או חידון קצר, כדי לדעת שהבנתם.' },
]
const FREE_COURSES = COURSES.filter(c => !c.price), PAID_COURSES = COURSES.filter(c => c.price)
const HUB_FILTERS = [
  ['all', 'הכול', () => true],
  ['free', 'בחינם', c => !c.price],
  ['computers', 'מחשבים', c => c.topics.includes('computers')],
  ['kids', 'לילדים ולנוער', c => c.topics.includes('kids')],
  ['family', 'להורים ולמורים', c => c.topics.includes('family')],
  ['adults', 'למבוגרים', c => c.topics.includes('adults')],
]
export function CoursesHub() {
  const [filter, setFilter] = useState('all')
  const list = COURSES.filter(HUB_FILTERS.find(([id]) => id === filter)[2])
  return <Page>
    <SEO title={`קורסים בחינם בעברית: ${FREE_COURSES.length} קורסים אונליין בלי הרשמה`} description={`${FREE_COURSES.length} קורסים אונליין בחינם בעברית, לילדים, להורים ולמבוגרים: גוגל, סקראץ׳, הקלדה עיוורת, אנגלית, שחמט ועוד. באקסל ובוורד השיעור הראשון חינם. בלי הרשמה.`} path={COURSES_BASE} structuredData={faqSchema(HUB_FAQ)} />
    <Breadcrumbs items={crumbs({ label: 'קורסים' })} />
    <h1 className="text-4xl sm:text-5xl text-center mb-2"><span aria-hidden="true">🎓 </span>קורסים אונליין בעברית</h1>
    <p className="text-center text-lg mb-2">{FREE_COURSES.length} קורסים חינם מההתחלה ועד הסוף, בלי הרשמה ובלי כרטיס אשראי: גוגל, הקלדה עיוורת, סקראץ׳, אנגלית, שחמט, פסנתר ועוד.</p>
    {openPack('course_word') ? <p className="text-center mb-6 font-bold">🏡 בזמן שכולנו בבית: גם אקסל, וורד, מצגות, קנבה ופייתון פתוחים לכולם בחינם עד {OPEN_DAY}.</p> : <p className="text-center mb-6">באקסל, וורד, מצגות, קנבה ופייתון השיעור הראשון חינם, וכל קורס מלא עולה 19.90 ₪ פעם אחת.</p>}
    <div className="cr-filter" role="group" aria-label="סינון קורסים">{HUB_FILTERS.map(([id, label, fits]) =>
      <button key={id} type="button" className="cr-opt" aria-pressed={filter === id} onClick={() => setFilter(id)}>{label} ({COURSES.filter(fits).length})</button>)}</div>
    <div className="cr-grid">{list.map(c => <Link key={c.slug} to={hrefOf(c)} className="cr-card">
      <span aria-hidden="true" className="cr-ic">{c.emoji}</span><b>{c.title}</b><span>{c.short}</span><small>{c.who}</small><small className="cr-badge">{c.lessons} שיעורים · {c.price ? (openPack(`course_${c.slug}`) ? `חינם עד ${OPEN_DAY}` : `${c.price} ₪, שיעור ראשון חינם`) : 'חינם'}</small>
    </Link>)}</div>
    <h2 className="text-2xl font-bold mt-12 mb-3">מה חינם ומה בתשלום</h2>
    <table className="cr-table">
      <thead><tr><th scope="col">קורס</th><th scope="col">שיעורים</th><th scope="col">מחיר</th></tr></thead>
      <tbody>{[...FREE_COURSES, ...PAID_COURSES].map(c => <tr key={c.slug}><th scope="row"><Link to={hrefOf(c)}>{c.title}</Link></th><td>{c.lessons}</td><td>{c.price ? openPack(`course_${c.slug}`) ? `חינם עד ${OPEN_DAY}` : `${c.price} ₪, הראשון חינם` : 'חינם'}</td></tr>)}</tbody>
    </table>
    <div className="mt-12"><SeoBody paragraphs={['כל קורס בנוי משיעורים קצרים, רובם של 5 עד 15 דקות: הסבר פשוט ותרגול שעושים לבד, וברוב הקורסים גם חידון קצר. אפשר ללמוד לפי הסדר, או לקפוץ ישר לשיעור שצריך. רשימת כל השיעורים פתוחה בעמוד של כל קורס.']} faq={HUB_FAQ} related={[{ label: 'בינה מלאכותית', href: '/learn/ai' }, { label: 'תכנות לילדים', href: '/learn/coding' }, { label: 'מחשבים', href: '/learn/computers' }]} /></div>
  </Page>
}

// ── /courses/:course ───────────────────────────────
export function CourseHome() {
  const { course: slug } = useParams()
  const course = useCourse(slug)
  const [done] = useDone()
  const access = useAccess(course)
  if (!courseMeta(slug)) return <NotFound />
  if (!course) return <Page><p className="text-center py-20">טוענים את הקורס…</p></Page>
  const first = course.lessons.find(l => !done[`${slug}/${l.slug}`]) || course.lessons[0]
  const count = course.lessons.filter(l => done[`${slug}/${l.slug}`]).length
  return <Page>
    <SEO title={course.seoTitle} description={course.description} path={`${COURSES_BASE}/${slug}`} structuredData={faqSchema(course.faq)} />
    <Breadcrumbs items={crumbs({ label: 'קורסים', href: COURSES_BASE }, { label: course.title })} />
    <h1 className="text-4xl sm:text-5xl text-center mb-2"><span aria-hidden="true">{course.emoji} </span>{course.title}</h1>
    <p className="text-center text-lg mb-5">{course.intro}</p>
    <div className="cr-start">
      <Link className="cr-btn" to={`${COURSES_BASE}/${slug}/${first.slug}`}>{count ? 'להמשיך' : 'להתחיל'}: {first.title} ←</Link>
      {count > 0 && <span>סיימתם {count} מתוך {course.lessons.length} שיעורים</span>}
    </div>
    {course.price && access.state !== 'open' && <FreePaid id={slug === 'claude-website' ? 'course' : 'courses'} />}
    {course.price && <BuyBox course={course} access={access} />}
    <h2 className="text-2xl font-bold mt-8 mb-3">כל השיעורים</h2>
    <LessonList course={course} done={done} open={access.state === 'open' || access.state === 'free'} />
    {course.practiceTool && <p className="mt-4"><Tool t={course.practiceTool} /></p>}
    <Support course={course} />
    <div className="mt-12"><SeoBody paragraphs={course.about} faq={course.faq} related={course.related} /></div>
  </Page>
}

// ── /courses/:course/:lesson ───────────────────────────────
export function CourseLesson() {
  const { course: slug, lesson: ls } = useParams()
  const course = useCourse(slug)
  const [done, mark] = useDone()
  const access = useAccess(course)
  if (!courseMeta(slug)) return <NotFound />
  if (!course) return <Page><p className="text-center py-20">טוענים את השיעור…</p></Page>
  const i = course.lessons.findIndex(l => l.slug === ls)
  if (i < 0) return <NotFound />
  const meta = course.lessons[i], lesson = meta.paid ? { ...meta, ...(access.lessons?.[meta.slug] || {}) } : meta, prev = course.lessons[i - 1], next = course.lessons[i + 1]
  const id = `${slug}/${lesson.slug}`
  const base = `${COURSES_BASE}/${slug}`
  return <Page>
    <SEO title={`${lesson.title} — שיעור ${i + 1} ב${course.title}`} description={`${lesson.seo}. ${course.price ? `שיעור ${i + 1} מתוך ${course.lessons.length} בקורס בעברית, עם פרומפטים מוכנים ותרגול.` : 'שיעור קצר בעברית עם תרגול וחידון, בחינם.'}`} path={`${base}/${lesson.slug}`} noindex={Boolean(lesson.paid)} />
    <Breadcrumbs items={crumbs({ label: 'קורסים', href: COURSES_BASE }, { label: course.title, href: base }, { label: lesson.title })} />
    <p className="cr-kicker">{course.title} · שיעור {i + 1} מתוך {course.lessons.length}</p>
    <h1 className="text-3xl sm:text-4xl mb-4"><span aria-hidden="true">{lesson.emoji} </span>{lesson.title}</h1>
    {lesson.body ? <>
    <Body items={lesson.body} />
    <section className="cr-sec cr-practice">
      <h2>✏️ תרגול: עכשיו אתם</h2>
      <ol className="cr-steps">{lesson.practice.map(s => <li key={s}>{s}</li>)}</ol>
      {course.practiceTool && <p><Tool t={course.practiceTool} /></p>}
    </section>
    {lesson.quiz && <section className="cr-sec">
      <h2>🧠 חידון קצר</h2>
      <Quiz key={id} quiz={lesson.quiz} onPass={() => { if (!done[id]) mark(id) }} />
      {done[id] && <div className="cr-done" role="status"><b>🎉 עברתם את השיעור!</b>
        {next ? <Link className="cr-btn" to={`${base}/${next.slug}`}>לשיעור {i + 2}: {next.title} ←</Link> : <b>🏆 סיימתם את כל הקורס!</b>}
      </div>}
    </section>}
    {!lesson.quiz && next && <p className="mt-4"><Link className="cr-btn" to={`${base}/${next.slug}`}>הבא: {next.title} ←</Link></p>}
    </> : <>
      <p className="text-lg mb-4">{lesson.short}.</p>
      {access.state === 'open' ? <p>טוענים את השיעור…</p> : <><p className="cr-locked">🔒 השיעור הזה חלק מהקורס המלא.</p><BuyBox course={course} access={access} /></>}
    </>}
    <Support course={course} lesson={lesson} />
    <nav className="flex flex-wrap justify-between gap-2 mt-6" aria-label="שיעורים">
      {prev ? <Link to={`${base}/${prev.slug}`}>→ שיעור {i}: {prev.title}</Link> : <Link to={base}>→ לעמוד הקורס</Link>}
      {next && <Link to={`${base}/${next.slug}`}>שיעור {i + 2}: {next.title} ←</Link>}
    </nav>
    <h2 className="text-2xl font-bold mt-10 mb-3">כל השיעורים</h2>
    <LessonList course={course} done={done} current={lesson.slug} open={access.state === 'open' || access.state === 'free'} />
    <div className="mt-12"><SeoBody paragraphs={[`${lesson.seo}. ${lesson.short}.`]} related={[{ label: `${course.title}: כל השיעורים`, href: base }, ...(next ? [{ label: next.title, href: `${base}/${next.slug}` }] : []), { label: 'כל הקורסים', href: COURSES_BASE }]} /></div>
  </Page>
}
