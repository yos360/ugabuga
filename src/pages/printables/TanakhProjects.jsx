import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import PrintableShell, { Sheet, T, Choice, Field } from '../../components/printables/PrintableShell'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import NotFound from '../NotFound'
import { PATH, PROJECTS, PROJECT_BY_SLUG } from '../../data/tanakhProjects'
import { wrap } from './wrapHebrew'

// "עבודות בתנ״ך": for one Bible story, a two-page report, labels for the model, stand-up figures and building steps.
// Every sheet is a 200×270 drawing, so the preview, the print and the PDF are the same.
const INK = '#1f2328'
const C = { yellow: ['#fff1cc', '#e3a81a'], orange: ['#fdecd6', '#d9812e'], green: ['#e2f4df', '#4a9f4d'], blue: ['#e8ebfb', '#6a78c8'], pink: ['#fce6ec', '#d2557c'], sky: ['#e6f3fc', '#4f94c4'], gray: ['#eeeeee', '#8a8a8a'] }

function Box({ x, y, w, h, c, color, dash }) {
  const [fill, line] = C[c]
  return <rect x={x} y={y} width={w} height={h} rx={5} fill={color && !dash ? fill : '#fff'} stroke={color ? line : '#333'} strokeWidth={0.8} strokeDasharray={dash ? '4 2.5' : undefined} />
}
function Lines({ text, x, y, w, size = 6.2, gap = 1.55, fill = INK, weight = 400 }) {
  return wrap(text, w, size).map((l, i) => <T key={i} x={x} y={y + i * size * gap} size={size} anchor="start" fill={fill} weight={weight}>{l}</T>)
}
const Rules = ({ x, y, w, n, gap = 10.5 }) => Array.from({ length: n }, (_, i) => <line key={i} x1={x} x2={x + w} y1={y + i * gap} y2={y + i * gap} stroke="#9aa0a6" strokeWidth={0.35} />)
function Head({ y, c, color, children }) {
  return <g><circle cx={186} cy={y - 2.4} r={2.4} fill={color ? C[c][1] : '#333'} /><T x={181} y={y} size={7} weight={800} anchor="start">{children}</T></g>
}
const R = 189, L = 11, W = R - L
const Foot = ({ p, n }) => <g><T x={R} y={264} size={3.4} fill="#6b7280" anchor="start">{p.title} · {p.book}</T><T x={L} y={264} size={3.4} fill="#6b7280" anchor="end">{`עמוד ${n}`}</T></g>

function WorkOne({ p, name, grade, fill, color }) {
  const boxH = 33
  const sec = p.parts.map(([h, t]) => ({ h, t, n: wrap(t, W, 6.2).length }))
  let y = 0
  return <Sheet label={`עבודה על ${p.title}, עמוד 1`}>
    <Box x={L} y={8} w={W} h={30} c="yellow" color={color} />
    <T x={100} y={25} size={14} weight={800}>{p.title}</T><T x={100} y={33.5} size={5} fill="#5b4a1a">עבודה בתנ״ך</T>
    <T x={R} y={49} size={5.4} weight={700} anchor="start">שם:</T>
    {name ? <T x={176} y={49} size={5.6} anchor="start">{name}</T> : <line x1={78} x2={176} y1={50} y2={50} stroke="#777" strokeWidth={0.4} />}
    <T x={66} y={49} size={5.4} weight={700} anchor="start">כיתה:</T>
    {grade ? <T x={49} y={49} size={5.6} anchor="start">{grade}</T> : <line x1={L} x2={49} y1={50} y2={50} stroke="#777" strokeWidth={0.4} />}
    <Head y={62} c="yellow" color={color}>{p.whoH}</Head>
    {fill ? <Rules x={L} y={72} w={W} n={2} gap={9.5} /> : <Lines text={p.who} x={R} y={70} w={W} />}
    {p.two.map(([h, t], i) => {
      const bx = i ? L : 102, w = 87
      return <g key={h}><Box x={bx} y={fill ? 87 : 84} w={w} h={boxH} c={i ? 'green' : 'orange'} color={color} />
        <T x={bx + w - 4} y={fill ? 95 : 92.5} size={6.4} weight={800} anchor="start">{h}</T>
        {fill ? <Rules x={bx + 4} y={105} w={w - 8} n={2} gap={9} /> : <Lines text={t} x={bx + w - 4} y={101} w={w - 8} size={5.6} />}</g>
    })}
    {sec.map((s, i) => {
      const y0 = y = (i ? y : (fill ? 131 : 128))
      y = y0 + (fill ? 44.4 : 13.5 + s.n * 9.6)
      return <g key={s.h}><Head y={y0} c={i ? 'orange' : 'green'} color={color}>{s.h}</Head>{fill ? <Rules x={L} y={y0 + 10} w={W} n={3} gap={9.5} /> : <Lines text={s.t} x={R} y={y0 + 9.5} w={W} />}</g>
    })}
    <Box x={L} y={218} w={W} h={p.verse.length > 1 ? 36 : 28} c="blue" color={color} />
    {p.verse.map((v, i) => <T key={v} x={100} y={229 + i * 9.5} size={wrap(p.verse[0], 170, 7).length > 1 || v.length > 58 ? 5.6 : 7} weight={700}>{v}</T>)}
    <T x={100} y={229 + p.verse.length * 9.5 + 0.5} size={4.3} fill="#4b5280">{p.src}</T>
    <Foot p={p} n={1} />
  </Sheet>
}

function WorkTwo({ p, fill, color }) {
  const a = fill ? 3 : wrap(p.after, W, 6.2).length
  const b = fill ? 4 : wrap(p.learn, W - 10, 6.2).length
  const say = `״בחרתי בסיפור ${p.title}. ${p.who} ${p.learn}״`
  const s = fill ? 3 : wrap(say, W - 10, 6.2).length
  const g = 9.6
  const y1 = 16, y2 = y1 + 8 + a * g + 6, y3 = y2 + 5 + b * g + 5 + 12, y4 = y3 + 5 + s * g + 5 + 12
  return <Sheet label={`עבודה על ${p.title}, עמוד 2`}>
    <Head y={y1} c="blue" color={color}>מה קרה אחר כך?</Head>
    {fill ? <Rules x={L} y={y1 + 10} w={W} n={a} gap={g} /> : <Lines text={p.after} x={R} y={y1 + 9.5} w={W} />}
    <Head y={y2} c="pink" color={color}>מה למדתי מהסיפור?</Head>
    <Box x={L} y={y2 + 4} w={W} h={b * g + 5} c="pink" color={color} />
    {fill ? <Rules x={L + 5} y={y2 + 13} w={W - 10} n={b} gap={g} /> : <Lines text={p.learn} x={R - 5} y={y2 + 12.5} w={W - 10} />}
    <Head y={y3} c="yellow" color={color}>מה אספר בהצגה בכיתה?</Head>
    <Box x={L} y={y3 + 4} w={W} h={s * g + 5} c="yellow" color={color} dash />
    {fill ? <Rules x={L + 5} y={y3 + 13} w={W - 10} n={s} gap={g} /> : <Lines text={say} x={R - 5} y={y3 + 12.5} w={W - 10} />}
    <Head y={y4} c="green" color={color}>הציור שלי</Head>
    <Box x={L} y={y4 + 4} w={W} h={254 - y4} c="gray" color={color} dash />
    <T x={R - 4} y={254.5} size={4.2} fill="#6b7280" anchor="start">{p.draw}</T>
    <Foot p={p} n={2} />
  </Sheet>
}

function Label({ x, y, w, h, c, color, title, sub = [], size = 7 }) {
  const all = Array.isArray(sub) ? sub : [sub]
  const fit = (t, s) => Math.min(s, (w - 10) / Math.max(1, t.length) / 0.55)
  const total = size + all.length * 6.4, top = y + h / 2 - total / 2
  return <g><rect x={x} y={y} width={w} height={h} fill="none" stroke="#9aa0a6" strokeWidth={0.4} strokeDasharray="3 2" />
    <Box x={x + 2} y={y + 2} w={w - 4} h={h - 4} c={c} color={color} />
    {title && <T x={x + w / 2} y={top + size * 0.82} size={fit(title, size)} weight={800}>{title}</T>}
    {all.map((s, i) => <T key={s} x={x + w / 2} y={top + size + 5 + i * 6.4} size={fit(s, 5)} weight={600}>{s}</T>)}</g>
}
function Labels({ p, name, color }) {
  const half = (W + 2) / 2 - 1.5, third = (W + 2 - 4) / 3
  const col2 = i => i % 2 ? 10 : 10 + half + 3, col3 = i => 10 + (2 - i % 3) * (third + 2)
  const sm = ['orange', 'green', 'gray', 'yellow', 'sky', 'pink']
  return <Sheet label={`שלטים לדגם: ${p.title}`}>
    <T x={100} y={7.5} size={4} fill="#6b7280">גוזרים לפי הקו המקווקו ומדביקים על הדגם</T>
    <Label x={10} y={11} w={W + 2} h={31} c="yellow" color={color} title={p.title} size={14} />
    {p.pairs.map(([t, s], i) => <Label key={t} x={col2(i)} y={45 + Math.floor(i / 2) * 31} w={half} h={28} c={['orange', 'green', 'sky', 'pink'][i]} color={color} title={t} sub={s} size={8} />)}
    {p.small.map((t, i) => <Label key={t} x={col3(i)} y={107 + Math.floor(i / 3) * 24} w={third} h={21} c={sm[i]} color={color} title={t} size={7} />)}
    {p.quotes.map((t, i) => <Label key={t} x={col2(i)} y={156} w={half} h={26} c="blue" color={color} title={t} size={7} />)}
    <Label x={10} y={185} w={W + 2} h={41} c="pink" color={color} title="המסר של הסיפור" sub={p.moral} size={8} />
    <rect x={10} y={229} width={W + 2} height={22} fill="none" stroke="#9aa0a6" strokeWidth={0.4} strokeDasharray="3 2" />
    <Box x={12} y={231} w={W - 2} h={18} c="gray" color={false} />
    <T x={180} y={242} size={6} weight={700} anchor="start">העבודה של</T>
    {name ? <T x={138} y={242} size={6.4} anchor="start">{name}</T> : <line x1={26} x2={138} y1={243} y2={243} stroke="#555" strokeWidth={0.5} />}
  </Sheet>
}

// A person of our own, feet at 0,0, about 60 high.
function Person({ robe, o = {}, color }) {
  const stripes = robe === 'stripes', f = c => color ? c : '#fff', s = { stroke: INK, strokeWidth: 0.9, strokeLinejoin: 'round', strokeLinecap: 'round' }
  const hair = f(o.g ? '#d9d9d9' : o.r ? '#b5532f' : '#4a3324'), skin = f('#e9b98f'), id = `tp-${robe.slice(1)}-${o.y ? 1 : 0}`
  return <g transform={o.y ? 'scale(.82)' : undefined}>
    {o.k && <path d="M19 -1V-44q0 -7 -6 -5" fill="none" {...s} stroke={color ? '#8b5a2b' : INK} strokeWidth={2} />}
    <path d="M-6 -4v4h-6M6 -4v4h6" fill="none" {...s} strokeWidth={2} />
    {(o.l || o.s) && <path d="M-11 -48q-1 -15 11 -15t11 15l2 14h-26z" fill={o.s ? f(robe) : hair} fillOpacity={o.s && color ? 0.65 : 1} {...s} />}
    <clipPath id={id}><path d="M-9 -38Q0 -42 9 -38L15 -4H-15Z" /></clipPath>
    <path d="M-9 -38Q0 -42 9 -38L15 -4H-15Z" fill={stripes ? '#fff' : f(robe)} {...s} />
    {stripes && <g clipPath={`url(#${id})`}>{['#d94f4f', '#f0a13a', '#f3d34a', '#5fae5b', '#4f94c4', '#8a6bbf', '#d2557c'].map((c, i) => <rect key={c} x={-16 + i * 4.6} y={-44} width={4.6} height={42} fill={f(c)} stroke={INK} strokeWidth={0.3} />)}</g>}
    <path d="M-12 -23H12" fill="none" {...s} strokeWidth={1.6} />
    <path d="M-9 -36L-17 -22M9 -36L18 -25" fill="none" {...s} strokeWidth={6} /><path d="M-9 -36L-17 -22M9 -36L18 -25" fill="none" stroke={stripes ? f('#d94f4f') : f(robe)} strokeWidth={4.4} strokeLinecap="round" />
    <circle cx={-18} cy={-20.5} r={2.4} fill={skin} {...s} /><circle cx={19} cy={-23.5} r={2.4} fill={skin} {...s} />
    <circle cx={0} cy={-49} r={9.6} fill={skin} {...s} />
    {!o.s && <path d="M-9.6 -50q0 -11 9.6 -11t9.6 11q-5 -5 -9.6 -5t-9.6 5z" fill={hair} {...s} />}
    {o.b && <path d="M-9 -46q1 13 9 14t9 -14q-4 4 -9 3.4t-9 -3.4z" fill={hair} {...s} />}
    <circle cx={-3.4} cy={-49.5} r={1.1} fill={INK} /><circle cx={3.4} cy={-49.5} r={1.1} fill={INK} /><path d="M-2.6 -44.6q2.6 2 5.2 0" fill="none" {...s} stroke={o.b && color && !o.g ? '#fff' : INK} />
    {o.c && <path d="M-9 -57l-1 -10 5.5 5 4.5 -7 4.5 7 5.5 -5 -1 10z" fill={f('#f3c63a')} {...s} />}
    {o.h && <path d="M-10.4 -52q0 -13 10.4 -13t10.4 13zM0 -65v-6" fill={f('#b9bec6')} {...s} />}
  </g>
}
function Figures({ p, color }) {
  return <Sheet label={`דמויות עומדות לדגם: ${p.title}`}>
    <T x={100} y={12} size={8} weight={800}>{`דמויות לדגם: ${p.title}`}</T><T x={100} y={19} size={4.2} fill="#6b7280">גוזרים לפי הקו המקווקו, מקפלים לאחור לפי הקו הכחול ומדביקים את הרגלית לדגם. עדיף על נייר עבה.</T>
    {p.figures.map(([kind, name, look, o], i) => {
      const x = 10 + (2 - i % 3) * 61, y = 24 + Math.floor(i / 3) * 117
      return <g key={i}><rect x={x} y={y} width={58} height={113} rx={3} fill="#fff" stroke="#9aa0a6" strokeWidth={0.4} strokeDasharray="3 2" />
        {kind === 'p' ? <g transform={`translate(${x + 29} ${y + 82}) scale(1.12)`}><Person robe={look} o={o} color={color} /></g>
          : <text x={x + 29} y={y + 64} fontSize={42} textAnchor="middle" style={color ? undefined : { filter: 'grayscale(1)' }}>{look}</text>}
        <T x={x + 29} y={y + 91} size={6} weight={800}>{name}</T>
        <line x1={x} x2={x + 58} y1={y + 95} y2={y + 95} stroke={C.sky[1]} strokeWidth={0.6} strokeDasharray="2 1.5" /><T x={x + 29} y={y + 105} size={4} fill="#6b7280">רגלית: מקפלים ומדביקים</T></g>
    })}
    <Foot p={p} n={4} />
  </Sheet>
}

const PARTS = [['work', '📄 העבודה (2 דפים)'], ['labels', '🏷️ שלטים לדגם'], ['figures', '🧍 דמויות עומדות']]
export default function TanakhProjectPage() {
  const { slug } = useParams()
  const p = PROJECT_BY_SLUG[slug]
  return p ? <Project key={slug} p={p} /> : <NotFound />
}

function Project({ p }) {
  const [name, setName] = useState(''), [grade, setGrade] = useState('')
  const [mode, setMode] = useState('ready'), [ink, setInk] = useState('color')
  const [off, setOff] = useState([])
  const path = `${PATH}/${p.slug}`, color = ink === 'color', fill = mode === 'fill'
  const has = k => !off.includes(k) || off.length === PARTS.length
  const pages = [
    ...(has('work') ? [{ key: 'w1', svg: <WorkOne p={p} name={name} grade={grade} fill={fill} color={color} /> }, { key: 'w2', svg: <WorkTwo p={p} fill={fill} color={color} /> }] : []),
    ...(has('labels') ? [{ key: 'l', svg: <Labels p={p} name={name} color={color} /> }] : []),
    ...(has('figures') ? [{ key: 'f', svg: <Figures p={p} color={color} /> }] : []),
  ]
  const i = PROJECTS.indexOf(p), near = [1, 2, 3, 4].map(k => PROJECTS[(i + k) % PROJECTS.length])
  return <PrintableShell path={path} emoji={p.emoji} h1={`עבודה על ${p.title}: להדפסה`} previewAll
    seoTitle={`עבודה על ${p.title} להדפסה: עבודה בתנ״ך, שלטים ודמויות לדגם`}
    description={`עבודה מוכנה בתנ״ך על ${p.title}: שני דפים עם הסיפור, הפסוק ומה למדתי, שלטים לדגם ודמויות לגזירה. בצבע או בשחור־לבן, וגם גרסה שהילד כותב לבד. בחינם.`}
    sub={`${p.book} · עבודה, שלטים ודמויות לדגם`}
    crumbs={[{ label: 'עבודות בתנ״ך', href: PATH }]} printTitle={`עבודה בתנ״ך: ${p.title}`}
    controls={<>
      <Choice label="גרסה" value={mode} onChange={setMode} options={[['ready', 'עבודה מוכנה'], ['fill', 'הילד כותב לבד']]} />
      <Choice label="צבע" value={ink} onChange={setInk} options={[['color', 'בצבע'], ['bw', 'שחור־לבן']]} />
      <div role="group" aria-label="מה להדפיס" className="flex flex-wrap justify-center gap-2">{PARTS.map(([k, l]) => <button key={k} type="button" aria-pressed={has(k)} onClick={() => setOff(c => { const n = c.includes(k) ? c.filter(x => x !== k) : [...c, k]; return n.length === PARTS.length ? c : n })}
        className={`min-h-[44px] wobbly-sm border-2 border-[var(--border)] px-4 py-2 font-bold ${has(k) ? 'bg-[var(--yellow)]' : 'bg-[var(--card)]'}`}>{has(k) ? '✓ ' : ''}{l}</button>)}</div>
      <div className="grid gap-3 sm:grid-cols-2"><Field label="שם הילד או הילדה (לא חובה)" value={name} onChange={setName} maxLength={24} /><Field label="כיתה (לא חובה)" value={grade} onChange={setGrade} maxLength={8} /></div>
    </>}
    pages={pages}
    faq={[
      { q: `מה כותבים בעבודה על ${p.title}?`, a: `${p.who} אחר כך מספרים מה קרה, מוסיפים פסוק אחד מ${p.book}, ומסיימים במה למדנו. ${p.learn}` },
      { q: `איך מכינים דגם של ${p.title}?`, a: p.model.join(' ') },
      { q: 'אפשר להדפיס בשחור־לבן?', a: 'כן. בוחרים ״שחור־לבן״, והילדים צובעים בעצמם את השלטים ואת הדמויות.' },
    ]}
    related={[{ label: 'כל העבודות בתנ״ך', href: PATH }, { label: `השיעור והחידון: ${p.title}`, href: `/learn/tanakh/${p.slug}` }]}>
    <section className="mx-auto mt-10 max-w-3xl wobbly border-2 border-[var(--border)] bg-[var(--card)] p-5 sketch-shadow-sm"><h2 className="mb-3 text-2xl font-black">🛠️ איך בונים את הדגם</h2>
      <ol className="list-decimal space-y-2 pr-6 text-lg">{p.model.map(m => <li key={m}>{m}</li>)}</ol>
      <p className="mt-3">מה מכינים מראש: קרטון או קופסת נעליים, צבעים, דבק ומספריים. גזירה בסכין עושים רק מבוגרים.</p></section>
    <section className="mx-auto mt-8 max-w-3xl"><Link to={`/learn/tanakh/${p.slug}`} className="block rounded-2xl border-2 border-[var(--border)] bg-[var(--postit)] p-4 text-center text-lg font-bold">📖 רוצים להכיר את הסיפור לפני שכותבים? השיעור והחידון על {p.title} ←</Link>
      <h2 className="mb-3 mt-8 text-2xl font-black">עוד עבודות בתנ״ך</h2><Cards list={near} /></section>
  </PrintableShell>
}

const Cards = ({ list }) => <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{list.map(p => <Link key={p.slug} to={`${PATH}/${p.slug}`} className="wobbly-sm card-lift border-2 border-[var(--border)] bg-[var(--card)] p-4 text-center"><span className="block text-4xl" aria-hidden="true">{p.emoji}</span><b className="mt-1 block text-lg">{p.title}</b><span className="text-sm text-[var(--muted-foreground)]">{p.book}</span></Link>)}</div>

const FAQ = [
  { q: 'מה יש בכל עבודה?', a: 'שני דפים עם הסיפור, פסוק, מה למדתי ומקום לציור, דף שלטים לדגם ודף עם שש דמויות וחפצים שעומדים. ליד הדפים יש גם הוראות לבניית הדגם.' },
  { q: 'לאיזו כיתה זה מתאים?', a: 'בעיקר לכיתות ב׳ עד ה׳. לכיתות הגדולות מתאימה הגרסה שהילד כותב לבד: הכותרות נשארות, ובמקום הטקסט יש שורות.' },
  { q: 'זה בחינם?', a: 'כן. מדפיסים או שומרים כ־PDF, בלי הרשמה.' },
]
export function TanakhProjectsHub() {
  return <div className="mx-auto max-w-4xl px-4 py-8 buga-fade-in" dir="rtl">
    <SEO title="עבודות בתנ״ך להדפסה: עבודה מוכנה, שלטים ודמויות לדגם" description="עבודות בתנ״ך לבית הספר, מוכנות להדפסה: קין והבל, תיבת נח, אברהם, יוסף, משה, דוד וגוליית ועוד. עבודה בשני דפים, שלטים לדגם ודמויות לגזירה. בחינם." path={PATH} structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'דפים להדפסה', href: '/printables' }, { label: 'עבודות בתנ״ך' }]} />
    <h1 className="mb-2 text-center text-4xl sm:text-5xl"><span aria-hidden="true">📜 </span>עבודות בתנ״ך להדפסה</h1>
    <p className="mb-6 text-center font-hand text-lg text-[var(--muted-foreground)]">בוחרים סיפור, ומקבלים עבודה בשני דפים, שלטים לדגם ודמויות שעומדות</p>
    <Cards list={PROJECTS} />
    <section className="mt-10 wobbly border-2 border-[var(--border)] bg-[var(--card)] p-5"><h2 className="mb-3 text-2xl font-black">איך עושים עבודה טובה בתנ״ך</h2>
      <ol className="list-decimal space-y-2 pr-6 text-lg"><li>קוראים את הסיפור יחד, ומספרים אותו במילים שלנו.</li><li>בוחרים פסוק אחד שמישהו אומר, ומסבירים מי אומר אותו ולמה.</li><li>כותבים מה למדנו. זה החלק שהכי מעניין את המורה, ולכן כדאי שהילד יוסיף משפט משלו.</li><li>בונים דגם, מדביקים שלטים, ומתאמנים פעם אחת על ההצגה בכיתה.</li></ol></section>
    <div className="mt-12"><SeoBody faq={FAQ} related={[{ label: 'תנ״ך לילדים: שיעורים וחידונים', href: '/learn/tanakh' }, { label: 'עבודת שורשים', href: '/printables/roots-project' }]} /></div>
  </div>
}
