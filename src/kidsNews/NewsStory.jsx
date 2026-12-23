import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import SEO from '../components/ui/SEO'
import Breadcrumbs from '../components/ui/Breadcrumbs'
import PrintPreview from '../components/ui/PrintPreview'
import { canSpeak, speakAndWait, stopSpeaking } from '../utils/speak'
import ALL from './index.json'
import { NewsCards } from './NewsPages'
import { TOPICS, heDate, pic } from './topics'
import './news.css'

const FILES = import.meta.glob('./stories/*.json')
const load = slug => { const f = FILES[`./stories/${slug}.json`]; return f ? f().then(m => m.default) : Promise.resolve(null) }
const L = 'אבג'
const get = (k, f) => { try { return JSON.parse(localStorage.getItem(k)) || f } catch { return f } }
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* private window */ } }
const Art = ({ svg, className }) => <div className={className} dangerouslySetInnerHTML={{ __html: svg }} />

// One question: try until it is right.
function Question({ q, onRight }) {
  const [tried, setTried] = useState([]), won = tried.includes(q.a)
  if (!q.o) return <li><b>{q.q}</b><details><summary>תשובה טובה אחת</summary><p>{q.a}</p></details></li>
  const pick = k => { if (won || tried.includes(k)) return; setTried([...tried, k]); if (k === q.a) onRight() }
  return <li><b>{q.q}</b><div className="nw-o">{q.o.map((o, k) => <button key={k} type="button" disabled={won} className={tried.includes(k) ? (k === q.a ? 'yes' : 'no') : ''} onClick={() => pick(k)}>{o}</button>)}</div>
    <p className="nw-m" role="status">{won ? 'נכון!' : tried.length ? 'לא זה. חזרו לסיפור וחפשו שוב.' : ''}</p></li>
}

// מסך כיתה: שקופית אחת גדולה בכל פעם. The answer stays hidden until the teacher asks for it.
function ClassView({ s, paras, onClose }) {
  const [at, setAt] = useState(0), [show, setShow] = useState(false), ref = useRef(null)
  const slides = [{ t: s.title, art: true }, ...paras.map(p => ({ p })), ...s.questions.map((q, i) => ({ t: `${i + 1}. ${q.q}`, q })), { t: 'חידה', p: s.riddle.q }]
  const x = slides[at], move = n => { setAt(a => Math.max(0, Math.min(slides.length - 1, a + n))); setShow(false) }
  useEffect(() => { const d = ref.current; if (!d.open) d.showModal(); d.requestFullscreen?.().catch(() => {}); return () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}) } }, [])
  return <dialog ref={ref} className="nwc" dir="rtl" aria-label="מסך כיתה" onClose={onClose} onKeyDown={e => { if (e.key === 'ArrowLeft') move(1); if (e.key === 'ArrowRight') move(-1) }}>
    <div className="nwc-m">{x.t && <h2>{x.t}</h2>}{x.art && <Art svg={s.art} className="nwc-art" />}{x.p && <p>{x.p}</p>}
      {x.q?.o && <ol>{x.q.o.map((o, k) => <li key={k} className={show && k === x.q.a ? 'yes' : ''}>{L[k]}. {o}</li>)}</ol>}
      {x.q && (show ? !x.q.o && <p>{x.q.a}</p> : <button type="button" onClick={() => setShow(true)}>להציג את התשובה</button>)}</div>
    <div className="nwc-nav"><button type="button" disabled={!at} onClick={() => move(-1)}>→ הקודם</button><span>{at + 1} / {slides.length}</span><button type="button" disabled={at === slides.length - 1} onClick={() => move(1)}>הבא ←</button><button type="button" className="nwc-x" onClick={() => ref.current.close()}>סגירה</button></div>
  </dialog>
}

function Sheet({ s, id }) {
  return <article className={`buga-a4 nwp ${id}`}><p className="nwp-n">שם: ____________________ כיתה: ________ תאריך: ____________</p><h2>{s.title}</h2>
    <div className="nwp-t">{id === 'easy' && <Art svg={s.art} className="nwp-art" />}{s[id].map((p, i) => <p key={i}>{p}</p>)}</div>
    <div className="nwp-w">{s.words.map(w => <span key={w.w}><b>{w.w}:</b> {w.d}</span>)}</div>
    <ol>{s.questions.map((q, i) => <li key={i}><b>{q.q}</b>{q.o ? <div className="nwp-o">{q.o.map((o, k) => <span key={k}>{L[k]}. {o}</span>)}</div> : <><hr /><hr /></>}</li>)}</ol>
    <footer>עוגה בוגה · ugabuga.co.il/news</footer></article>
}

export default function NewsStory() {
  const { slug } = useParams(), at = ALL.findIndex(x => x.slug === slug), next = ALL[at - 1], prev = at >= 0 ? ALL[at + 1] : null
  const [got, setGot] = useState(null), [lv, setLv] = useState('full'), [talk, setTalk] = useState(false), [cls, setCls] = useState(false), [print, setPrint] = useState(null), [right, setRight] = useState(0), [days, setDays] = useState(0)
  const run = useRef(0)
  useEffect(() => { let on = true; Promise.all([load(slug), prev ? load(prev.slug) : null]).then(([s, p]) => { if (on) { setGot({ slug, s, p }); setRight(0); setDays(0) } }); return () => { on = false; run.current++; stopSpeaking(); setTalk(false) } }, [slug, prev])
  useEffect(() => { if (get('ub-news-level', 'full') === 'easy') setLv('easy') }, [])
  if (!got || got.slug !== slug) return <div className="nw-page" dir="rtl" aria-busy="true"><p className="nw-lead">הסיפור נטען…</p></div>
  const { s, p } = got
  if (!s) return <div className="nw-page" dir="rtl"><SEO title="הסיפור לא נמצא" description="הסיפור הזה לא קיים. אפשר לקרוא סיפורים אחרים בחדשות לילדים." path="/news" noindex /><h1>הסיפור הזה לא נמצא</h1><NewsCards list={ALL.slice(0, 6)} /></div>
  const [emoji, topic] = TOPICS[s.topic], url = `https://ugabuga.co.il/news/${slug}`
  const org = { '@type': 'Organization', name: 'עוגה בוגה', url: 'https://ugabuga.co.il/' }
  const ld = { '@context': 'https://schema.org', '@type': 'NewsArticle', headline: s.title, description: s.description, datePublished: s.date, dateModified: s.updated || s.date, image: [`https://ugabuga.co.il${pic(slug)}`], author: org, publisher: org, mainEntityOfPage: url, isAccessibleForFree: true, inLanguage: 'he', citation: s.sources.map(x => x.url) }
  const level = v => { run.current++; stopSpeaking(); setTalk(false); setLv(v); put('ub-news-level', v) }
  const say = async () => {
    const me = ++run.current; stopSpeaking()
    if (talk) return setTalk(false)
    setTalk(true)
    for (const line of [s.title, ...s[lv].flatMap(x => x.match(/[^.!?]+[.!?]+/g) || [x])]) { if (me !== run.current) return; if (await speakAndWait(line.trim(), 'he-IL', { rate: lv === 'easy' ? 0.8 : 0.92 }) === false) break }
    if (me === run.current) setTalk(false)
  }
  const onRight = () => { const n = right + 1; setRight(n); if (n < 3) return
    const day = k => { const t = new Date(); t.setDate(t.getDate() - k); return `${t.getFullYear()}-${t.getMonth() + 1}-${t.getDate()}` }
    const d = get('ub-news-days', { last: '', days: 0 }); if (d.last !== day(0)) { d.days = d.last === day(1) ? d.days + 1 : 1; d.last = day(0); put('ub-news-days', d) } setDays(d.days) }
  const more = [...ALL.filter(x => x.slug !== slug && x.topic === s.topic), ...ALL.filter(x => x.topic !== s.topic)].slice(0, 3)
  return <div className="nw-page nw buga-fade-in" dir="rtl">
    <SEO title={`${s.title} חדשות לילדים עם שאלות`} description={s.description} path={`/news/${slug}`} image={pic(slug)} type="article" noindex={!s.index} structuredData={[ld]} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'חדשות לילדים', href: '/news' }, { label: topic, href: `/news/topic/${s.topic}` }, { label: s.title }]} />
    <h1>{s.title}</h1><p className="nw-lead"><b>{s.quick}</b></p>
    <p className="nw-by">{emoji} {topic} · <time dateTime={s.date}>{heDate(s.date)}</time> · מאת צוות עוגה בוגה</p>
    <div role="img" aria-label={s.artAlt}><Art svg={s.art} className="nw-art" /></div>
    <div className="nw-bar"><div className="nw-lv" role="group" aria-label="רמת קריאה"><button type="button" aria-pressed={lv === 'easy'} onClick={() => level('easy')}>קל <small>כיתות ב׳–ג׳</small></button><button type="button" aria-pressed={lv === 'full'} onClick={() => level('full')}>הסיפור המלא <small>כיתות ד׳–ו׳</small></button></div>
      {canSpeak() && <button type="button" onClick={say}>{talk ? '⏹ לעצור' : '🔊 להקריא לי'}</button>}<button type="button" onClick={() => { run.current++; stopSpeaking(); setTalk(false); setCls(true) }}>🖥️ מסך כיתה</button><button type="button" onClick={() => setPrint(lv)}>🖨️ הדפסה</button></div>
    <div className={`nw-text ${lv}`}>{s[lv].map((x, i) => <p key={i}>{x}</p>)}</div>
    <section><h2>מילים חדשות</h2><dl className="nw-words">{s.words.map(w => <div key={w.w}><dt>{w.w}</dt><dd>{w.d}</dd></div>)}</dl></section>
    <section><h2>מה זכרתם?</h2><ol className="nw-q">{s.questions.map((q, i) => <Question key={slug + i} q={q} onRight={onRight} />)}</ol>
      <p className="nw-done" role="status">{days > 1 ? `ידעתם הכול. כבר ${days} ימי חדשות ברצף!` : days ? 'ידעתם הכול. חזרו מחר ומתחילים רצף!' : ''}</p></section>
    <section className="nw-try"><h2>נסו בעצמכם: {s.tryIt.title}</h2><p><b>מה צריך:</b> {s.tryIt.need}</p><ol>{s.tryIt.steps.map((t, i) => <li key={i}>{t}</li>)}</ol><p>{s.tryIt.why}</p></section>
    <section className="nw-r"><h2>{next ? 'החידה' : 'החידה למחר'}</h2><p className="nw-rq">{s.riddle.q}</p>{next ? <p>הפתרון מחכה בסיפור הבא: <Link to={`/news/${next.slug}`}>{next.title}</Link></p> : <p>הפתרון יגיע עם הסיפור הבא. <Link to="/news">חזרו מחר</Link>.</p>}</section>
    {p && <section className="nw-r"><h2>הפתרון לחידה הקודמת</h2><p>{p.riddle.q}</p><details><summary>להציג את הפתרון</summary><p><b>{p.riddle.a}</b></p></details><p>מתוך הסיפור <Link to={`/news/${p.slug}`}>{p.title}</Link></p></section>}
    <section><h2>מאיפה אנחנו יודעים</h2><ul className="nw-src">{s.sources.map(x => <li key={x.url}><a href={x.url} target="_blank" rel="noopener noreferrer">{x.name}</a></li>)}</ul><p>את הסיפור כתבנו בעצמנו, בעזרת AI, ובדקנו את העובדות מול הדפים האלה. הציור שלנו. מצאתם טעות? <Link to="/contact">כתבו לנו</Link>.</p></section>
    {more.length > 0 && <section><h2>לקרוא הלאה</h2><NewsCards list={more} /></section>}
    {cls && <ClassView s={s} paras={s[lv]} onClose={() => setCls(false)} />}
    {print && <PrintPreview title={s.title} onClose={() => setPrint(null)}><Sheet s={s} id={print} />
      <article className="buga-a4 nwp"><h2>תשובות: {s.title}</h2><ol>{s.questions.map((q, i) => <li key={i}><b>{q.q}</b><p>{q.o ? `${L[q.a]}. ${q.o[q.a]}` : `יש כמה תשובות טובות. למשל: ${q.a}`}</p></li>)}</ol><h3>נסו בעצמכם: {s.tryIt.title}</h3><p>מה צריך: {s.tryIt.need}</p><ol>{s.tryIt.steps.map((t, i) => <li key={i}>{t}</li>)}</ol><p>{s.tryIt.why}</p><footer>עוגה בוגה · ugabuga.co.il/news</footer></article></PrintPreview>}
  </div>
}
