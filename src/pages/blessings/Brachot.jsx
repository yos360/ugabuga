import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import SpeakButton from '../../components/ui/SpeakButton'
import PrintPreview from '../../components/ui/PrintPreview'
import NotFound from '../NotFound'
import { speakText, HOLIDAY_BLESSINGS, blessingsHref } from '../../data/holidayBlessings'
import { BRACHOT_BASE, brachaHref, NUSACH, CONDS, SHORT, FOODS, CARDS, PAGES, GROUPS, MORE, HUB_FAQ, pageBySlug } from '../../data/brachot'
import TEXTS from '../../data/brachotTexts.json'
import '../../learn/learn.css'
import './brachot.css'

// /blessings — the hub (search by what happened or what you eat); /blessings/:slug — one blessing with nusach choice,
// the additions of the day, large letters, audio and print. Hidden additions stay in the page (search engines, "find").
const get = (k, d) => { try { return localStorage.getItem(k) || d } catch { return d } }
const put = (k, v) => { try { localStorage.setItem(k, v) } catch { /* private mode */ } }
const bare = s => String(s).replace(/[\u0591-\u05c7׳״'"]/g, '')

// Which additions belong to today, by the Hebrew calendar (daytime date; after sunset people pick by hand).
async function condsToday() {
  const { HDate } = await import('@hebcal/core')
  const now = new Date(), h = new HDate(now), d = h.getDate(), m = h.getMonthName(), out = []
  if (now.getDay() === 6) out.push('shabbat')
  if (m === 'Tishrei' && d <= 2) out.push('rh')
  else if (d === 1 || d === 30) out.push('rosh')
  if (m === 'Tishrei' && d >= 15 && d <= 21) out.push('sukkot')
  if (m === 'Tishrei' && d === 22) out.push('shmini')
  if (m === 'Nisan' && d >= 15 && d <= 21) out.push('pesach')
  if (m === 'Sivan' && d === 6) out.push('shavuot')
  const chan = Math.round((now - new HDate(25, 'Kislev', h.getFullYear()).greg()) / 864e5 - 0.5)
  if (chan >= 0 && chan < 8) out.push('chanuka')
  if ((m === 'Adar' || m === 'Adar II') && (d === 14 || d === 15)) out.push('purim')
  return out
}

const shown = (b, on) => {
  const c = b[0] === 's' ? b[3] : ['h', 'i', 't'].includes(b[0]) ? b[2] : null
  return !c || c.split('|').some(x => on.includes(x))
}
function Block({ b, on, targum, print }) {
  const hide = !shown(b, on)
  if (print && hide) return null
  const speak = t => !print && t.length > 12 && <SpeakButton text={speakText(t)} lang="he-IL" label="השמעת הקטע" chain="bracha" className="br-say" />
  const [k] = b
  if (k === 'h') return <h2 className="br-h" hidden={hide}>{b[1]}</h2>
  if (k === 'i') return <p className="br-i" hidden={hide}>{b[1]}</p>
  if (k === 's') return <p className="br-t br-s" hidden={hide}><b>{b[1]}:</b> {b[2]}{speak(b[2])}</p>
  if (k === 'd') return print ? null : <details className="br-d"><summary>{b[1]}</summary><p className="br-t">{b[2]}</p></details>
  if (k === 'e') return <div className="br-e"><p className="br-t">{b[1]}{speak(b[1])}</p><p className="br-x">💡 {b[2]}</p></div>
  if (k === 'v') return <div className="br-v"><p className="br-t"><sup>{b[1]}</sup> {b[2]}{targum && <span className="br-twice"> {b[2]}</span>}</p>{b[3] && <p className="br-o" hidden={!targum}><i>תרגום:</i> {b[3]}</p>}</div>
  return <p className="br-t" hidden={hide}>{b[1]}{speak(b[1])}</p>
}

function Cards({ items }) {
  return <ol className="br-cards">{items.map(c => <li key={c.t}>
    <div className="br-card-h"><h3>{c.t}</h3><SpeakButton text={speakText(c.x)} lang="he-IL" label={`השמעה: ${c.t}`} /></div>
    <p className="br-when">🕰️ {c.when}</p><p className="br-t">{c.x}</p>{c.note && <p className="br-note">{c.note}</p>}
  </li>)}</ol>
}

function FoodFinder({ start = '' }) {
  const [q, setQ] = useState(start)
  const key = bare(q.trim())
  const hits = key ? FOODS.filter(f => bare(f.name).includes(key)).slice(0, 12) : []
  return <section className="br-food" aria-label="מה מברכים על המאכל">
    <label className="br-search"><span>מה אוכלים?</span><input value={q} onChange={e => setQ(e.target.value)} placeholder="בננה, אורז, שוקולד…" autoComplete="off" /></label>
    {!key && <div className="br-chips">{['בננה', 'אורז', 'פיצה', 'שוקולד', 'תות שדה', 'במבה'].map(x => <button key={x} type="button" className="ln-chip" onClick={() => setQ(x)}>{x}</button>)}</div>}
    <div aria-live="polite">
      {key && !hits.length && <p className="br-note">לא מצאנו את ״{q}״ ברשימה. פרי עץ: ״בורא פרי העץ״. ירק: ״בורא פרי האדמה״. מאפה: ״בורא מיני מזונות״. כל השאר: ״שהכול״.</p>}
      {hits.map(f => { const s = SHORT[f.key]; return <div key={f.name} className="br-hit"><h3>{f.name}: {s.t}</h3><p className="br-t">{s.x}<SpeakButton text={speakText(s.x)} lang="he-IL" label={`השמעה: ${s.t}`} className="br-say" /></p>
        <p className="m-0"><b>אחרי:</b> <Link className="underline" to={brachaHref(s.after)}>{f.after || s.afterName}</Link></p>{f.note && <p className="br-note">{f.note}</p>}</div> })}
    </div>
  </section>
}

const Related = ({ p }) => <nav className="br-rel no-print" aria-label="ברכות נוספות">{PAGES.filter(x => x.slug !== p.slug).sort((a, b) => (b.g === p.g) - (a.g === p.g)).slice(0, 6).map(x => <Link key={x.slug} to={brachaHref(x.slug)}>{x.e} {x.n}</Link>)}<Link to={BRACHOT_BASE}>כל הברכות</Link></nav>

function Page({ p }) {
  const T = TEXTS[p.slug] || {}, kinds = Object.keys(T)
  const [nus, setNus] = useState(kinds[0])
  const [on, setOn] = useState(p.on || [])
  const [size, setSize] = useState(1), [targum, setTargum] = useState(false), [printing, setPrinting] = useState(false)
  const [today, setToday] = useState([])
  useEffect(() => {
    const saved = get('ug-nusach', ''); if (saved && kinds.includes(saved)) setNus(saved)
    setSize(Math.min(3, Math.max(0, +get('ug-bracha-size', 1) || 0)))
    let off = false
    if (p.auto) condsToday().then(c => { if (off) return; const add = c.filter(x => p.chips.includes(x)); setToday(add); setOn(o => [...new Set([...o, ...add])]) }).catch(() => {})
    return () => { off = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.slug])
  const pick = n => { setNus(n); put('ug-nusach', n) }
  const toggle = c => setOn(o => p.single ? [c] : o.includes(c) ? o.filter(x => x !== c) : [...o, c])
  const resize = d => { const s = Math.min(3, Math.max(0, size + d)); setSize(s); put('ug-bracha-size', String(s)) }
  const blocks = T[nus] || []
  const heads = p.slug === 'shir-hashirim' || p.slug === 'perek-shira' ? blocks.map((b, i) => [b, i]).filter(([b]) => b[0] === 'h') : []
  return <div className="mx-auto max-w-4xl px-4 py-8 buga-fade-in" dir="rtl">
    <SEO title={p.title} description={p.desc} path={brachaHref(p.slug)} structuredData={faqSchema(p.faq)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'ברכות ותפילות', href: BRACHOT_BASE }, { label: p.n }]} />
    <header className="br-hero"><p className="br-emoji" aria-hidden="true">{p.e}</p><h1>{p.h1}</h1><p>{p.lead}</p></header>
    <p className="br-whenbox"><b>מתי?</b> {p.when}</p>
    {p.foods && <FoodFinder />}
    {p.cards ? <Cards items={CARDS[p.cards]} /> : <>
      <div className="br-bar no-print">
        {kinds.length > 1 && <div className="br-chips" role="group" aria-label="נוסח">{kinds.map(n => <button key={n} type="button" className="ln-chip" aria-pressed={nus === n} onClick={() => pick(n)}>{NUSACH[n]}</button>)}</div>}
        {p.chips && <div className="br-chips" role="group" aria-label={p.single ? 'מי מברך' : p.slug === 'meein-shalosh' ? 'מה אכלתם ואיזה יום היום' : 'איזה יום היום'}>{p.chips.map(c => <button key={c} type="button" className="ln-chip" aria-pressed={on.includes(c)} onClick={() => toggle(c)}>{CONDS[c]}</button>)}</div>}
        {p.targum && <div className="br-chips" role="group" aria-label="אופן הקריאה"><button type="button" className="ln-chip" aria-pressed={!targum} onClick={() => setTargum(false)}>קריאה רגילה</button><button type="button" className="ln-chip" aria-pressed={targum} onClick={() => setTargum(true)}>שניים מקרא ואחד תרגום</button></div>}
        {p.auto && <p className="br-note">{today.length ? `היום ${today.map(c => CONDS[c]).join(' ו')}, אז התוספות כבר מסומנות.` : 'התוספות מסומנות לפי התאריך העברי.'} אחרי השקיעה מתחיל היום הבא, ואז מסמנים לבד.</p>}
        <div className="br-chips"><button type="button" className="ln-chip" onClick={() => resize(1)} disabled={size === 3} aria-label="הגדלת האותיות">א+</button><button type="button" className="ln-chip" onClick={() => resize(-1)} disabled={size === 0} aria-label="הקטנת האותיות">א−</button><button type="button" className="ln-chip" onClick={() => setPrinting(true)}>🖨️ הדפסה</button></div>
        {heads.length > 0 && <div className="br-chips" role="group" aria-label="מעבר לפרק">{heads.map(([b, i]) => <button key={i} type="button" className="ln-chip" onClick={() => document.getElementById(`br-${i}`)?.scrollIntoView({ behavior: 'smooth' })}>{b[1].split(':')[0]}</button>)}</div>}
      </div>
      <article className={`br-text br-z${size}`} lang="he">{blocks.map((b, i) => heads.length ? <div key={nus + i} id={b[0] === 'h' ? `br-${i}` : undefined} className="scroll-mt-24"><Block b={b} on={on} targum={targum} /></div> : <Block key={nus + i} b={b} on={on} targum={targum} />)}</article>
      {printing && <PrintPreview title={p.n} onClose={() => setPrinting(false)}><article className="buga-flow br-print" dir="rtl"><h2>{p.h1}</h2><p className="br-i">{kinds.length > 1 ? `נוסח ${NUSACH[nus]}. ` : ''}{p.when}</p>{blocks.map((b, i) => <Block key={i} b={b} on={on} targum={targum} print />)}</article></PrintPreview>}
    </>}
    <Related p={p} />
    <div className="mt-8"><SeoBody faq={p.faq} related={[{ label: 'כל הברכות והתפילות', href: BRACHOT_BASE }, { label: 'ברכות וקריאות לכל החגים', href: '/holidays/blessings' }, { label: 'כניסת שבת וצאת שבת', href: '/shabbat-times' }]} /></div>
    <p className="br-note">מקורות: סידורים פתוחים באתר ספריא (סידור מצודה 1981, סידור אשכנז של ״דעת״ וסידור עדות המזרח), ויקיטקסט ותנ״ך מנוקד. שם ה׳ כתוב ״ה׳״, ובהשמעה הוא נקרא ״השם״. מצאתם טעות? כתבו לנו ונתקן.</p>
  </div>
}

function Hub() {
  const [q, setQ] = useState('')
  const key = bare(q.trim())
  const all = useMemo(() => [
    ...PAGES.map(p => ({ to: brachaHref(p.slug), e: p.e, n: p.n, g: p.g, k: bare(`${p.n} ${p.keys} ${p.h1}`) })),
    ...MORE.map(m => ({ ...m, k: bare(`${m.n} ${m.keys}`) })),
    ...Object.values(CARDS).flatMap((cs, i) => cs.map(c => ({ to: brachaHref(['birkot-hanehenin', 'birkot-hateva', 'birkot-habayit'][i]), e: '🙏', n: c.t, x: c.x, k: bare(`${c.t} ${c.when}`), small: true }))),
    ...HOLIDAY_BLESSINGS.map(h => ({ to: blessingsHref(h.slug), e: h.emoji, n: `ברכות ל${h.name}`, k: bare(`${h.name} חג ${h.blessings.map(b => b.title).join(' ')}`), hol: true })),
  ], [])
  const hits = key ? all.filter(x => key.split(/\s+/).every(w => x.k.includes(w))).slice(0, 14) : [], food = key ? FOODS.filter(f => bare(f.name).includes(key)).slice(0, 4) : []
  return <div className="mx-auto max-w-5xl px-4 py-8 buga-fade-in" dir="rtl">
    <SEO title="כל הברכות והתפילות: מה מברכים, מתי, ובאיזה נוסח" description="כל הברכות של השנה במקום אחד: ברכת המזון, תפילת הדרך, ברכות השחר, ברית, עלייה לתורה, ט״ו בשבט, ברק ורעם. חיפוש, ניקוד מלא, השמעה והדפסה." path={BRACHOT_BASE} structuredData={faqSchema(HUB_FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'ברכות ותפילות' }]} />
    <header className="br-hero"><p className="br-emoji" aria-hidden="true">🙏</p><h1>כל הברכות והתפילות</h1><p>כתבו מה קרה או מה אוכלים, ותמצאו מה מברכים. הכול עם ניקוד, השמעה ודף להדפסה.</p>
      <label className="br-search"><span className="sr-only">חיפוש ברכה</span><input value={q} onChange={e => setQ(e.target.value)} placeholder="בננה, רעם, ברית, טיסה, ט״ו בשבט…" autoComplete="off" /></label>
    </header>
    {key && <section className="br-res" aria-live="polite">
      {food.map(f => <Link key={f.name} to={brachaHref('birkot-hanehenin')} className="br-row"><b>🍽️ {f.name}: {SHORT[f.key].t}</b><span className="br-t">{SHORT[f.key].x}</span></Link>)}
      {hits.map(h => <Link key={h.to + h.n} to={h.to} className="br-row"><b>{h.e} {h.n}</b>{h.x && <span className="br-t">{h.x}</span>}</Link>)}
      {!food.length && !hits.length && <p className="br-note">לא מצאנו ״{q}״. נסו מילה אחת, למשל ״חלה״ או ״ים״.</p>}
    </section>}
    {GROUPS.map(([g, e, name]) => <section key={g} className="br-group"><h2>{e} {name}</h2><div className="br-grid">{all.filter(x => x.g === g).map(x => <Link key={x.to} to={x.to}><span aria-hidden="true">{x.e}</span>{x.n}</Link>)}</div></section>)}
    <section className="br-group"><h2>🎊 ברכות לפי חג</h2><div className="br-grid">{all.filter(x => x.hol).map(x => <Link key={x.to} to={x.to}><span aria-hidden="true">{x.e}</span>{x.n.replace('ברכות ל', '')}</Link>)}</div></section>
    <div className="mt-8"><SeoBody faq={HUB_FAQ} related={[{ label: 'לוח שנה עברי', href: '/hebrew-calendar' }, { label: 'כניסת שבת וצאת שבת', href: '/shabbat-times' }, { label: 'פרשת השבוע לילדים', href: '/parasha' }]} /></div>
  </div>
}

export default function Brachot() {
  const { slug } = useParams()
  if (!slug) return <Hub />
  const p = pageBySlug[slug]
  return p ? <Page key={slug} p={p} /> : <NotFound />
}
