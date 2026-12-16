import { useState } from 'react'
import PrintPreview from '../../components/ui/PrintPreview'
import { SENSES, THINGS, MATCH, WHICH, POPCORN, EXPERIMENTS, SIMPLE, senseById } from '../../data/sensesSheets'

// Five-senses worksheets inside the lesson /learn/science/senses: matching, "which sense?", experiments with
// a guess/found table, a simple version for special education, and an answer key.
const ink = { fill: '#fff', stroke: '#111', strokeWidth: 4, strokeLinecap: 'round', strokeLinejoin: 'round' }
const FINGERS = 'M34 58 V26 M47 54 V15 M60 54 V18 M73 58 V28 M30 72 L14 54'
const ORGANS = {
  sight: <><path d="M6 52 Q50 12 94 52 Q50 88 6 52 Z" /><circle cx="50" cy="51" r="17" /><circle cx="50" cy="51" r="7" fill="#111" /><path d="M22 30 L15 20 M38 22 L34 11 M62 22 L66 11 M78 30 L85 20" /></>,
  hearing: <><path d="M30 42 C26 4 80 4 77 42 C75 62 60 62 58 78 C55 98 32 94 34 76" /><path d="M42 44 C40 20 66 20 64 42 C63 52 54 52 52 62" fill="none" /></>,
  smell: <><path d="M42 10 C42 38 22 56 22 70 C22 84 36 84 42 78 Q50 88 58 78 C64 84 78 84 78 70 C78 56 58 38 58 10" /><path d="M33 73 q5 -5 9 0 M58 73 q5 -5 9 0" fill="none" /></>,
  taste: <><path d="M8 34 Q28 14 50 24 Q72 14 92 34 Q50 62 8 34 Z" /><path d="M30 38 V66 Q30 92 50 92 Q70 92 70 66 V38 Q50 46 30 38 Z" /><path d="M50 46 V74" /></>,
  // Thick black strokes under thinner white ones: the hand comes out as one outline.
  touch: <><path d={FINGERS} strokeWidth="15" fill="none" /><rect x="26" y="50" width="55" height="42" rx="16" /><path d={FINGERS} strokeWidth="7.5" stroke="#fff" fill="none" /></>,
}
const Organ = ({ id, size = 78 }) => <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={senseById(id).organ} style={{ display: 'block', margin: '0 auto' }} {...ink}>{ORGANS[id]}</svg>

const flow = { fontSize: '14pt', lineHeight: 1.45, color: '#111' }
const box = { border: '2px solid #111', borderRadius: 12, padding: '8px 10px' }
const cell = { border: '1.5px solid #111', padding: '6px 8px', textAlign: 'center', verticalAlign: 'middle' }
const Head = ({ title, note }) => <>
  <h2 style={{ textAlign: 'center', margin: 0, fontSize: '21pt' }}>{title}</h2>
  <p style={{ textAlign: 'center', margin: '4px 0 10px' }}>שם: ________________ · תאריך: ____________</p>
  <p style={{ margin: '0 0 10px', ...box, borderStyle: 'dashed' }}>{note}</p>
</>
const Dot = () => <span aria-hidden="true" style={{ width: 10, height: 10, borderRadius: 9, background: '#111', flex: 'none' }} />

function PaperMatch() {
  return <article className="buga-flow" dir="rtl" style={flow}>
    <Head title="מתאימים: תמונה, איבר וחוש" note="מותחים קו מכל איבר אל התמונה שמתאימה לו, ואז קו אל שם החוש. אפשר גם לצבוע את האיברים." />
    {MATCH.organs.map((o, i) => <div key={o} className="paper-block" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: '36mm' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, width: '27%', justifyContent: 'space-between' }}>
        <span style={{ textAlign: 'center', flex: 1 }}><span style={{ fontSize: '38pt', lineHeight: 1.1, display: 'block' }}>{THINGS[MATCH.things[i]].emoji}</span>{THINGS[MATCH.things[i]].n}</span><Dot />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Dot /><span style={{ textAlign: 'center' }}><Organ id={o} size={88} />{senseById(o).organN}</span><Dot /></div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, width: '27%' }}><Dot /><b style={{ ...box, flex: 1, textAlign: 'center', fontSize: '18pt' }}>{senseById(MATCH.words[i]).n}</b></div>
    </div>)}
  </article>
}

function PaperWhich() {
  return <article className="buga-flow" dir="rtl" style={flow}>
    <Head title="באיזה חוש משתמשים?" note="קוראים כל משפט ומסמנים ✓ מתחת לחוש שהכי עוזר לנו." />
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5pt' }}>
      <thead><tr><th style={cell}>מה עושים?</th>{SENSES.map(s => <th key={s.id} style={{ ...cell, width: '11%' }}><Organ id={s.id} size={40} />{s.sense}</th>)}</tr></thead>
      <tbody>{WHICH.map(([text], i) => <tr key={text}><td style={{ ...cell, textAlign: 'right' }}>{i + 1}. {text}</td>{SENSES.map(s => <td key={s.id} style={cell} />)}</tr>)}</tbody>
    </table>
    <div className="paper-block">
      <h3 style={{ margin: '14px 0 4px' }}>אתגר לכיתה ג׳: קערת פופקורן</h3>
      <p style={{ margin: '0 0 6px' }}>כותבים מה כל חוש מספר לנו על הפופקורן.</p>
      {SENSES.map(s => <p key={s.id} style={{ margin: '0 0 8px', display: 'flex', alignItems: 'flex-end', gap: 6 }}><b>{s.sense}:</b><span style={{ flex: 1, borderBottom: '1.5px solid #111' }} /></p>)}
    </div>
  </article>
}

function PaperExperiments() {
  return <article className="buga-flow" dir="rtl" style={{ ...flow, fontSize: '12pt', lineHeight: 1.35 }}>
    <Head title="חמישה ניסויים בחושים" note="קודם מנחשים וכותבים, אחר כך מנסים. עושים עם מבוגר, ובודקים מראש שאין אלרגיה." />
    {EXPERIMENTS.map(e => <div key={e.id} className="paper-block" style={{ ...box, marginBottom: 8, breakInside: 'avoid', padding: '6px 10px' }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <Organ id={e.id} size={54} />
        <div style={{ flex: 1 }}><b style={{ fontSize: '14pt' }}>{e.title}</b> — צריך: {e.need}.<br />{e.how}</div>
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 6 }}><tbody><tr>
        <td style={{ ...cell, width: '50%', height: '13mm', textAlign: 'right', verticalAlign: 'top' }}><b>ניחשתי:</b> {e.ask}</td>
        <td style={{ ...cell, textAlign: 'right', verticalAlign: 'top' }}><b>גיליתי:</b></td>
      </tr></tbody></table>
    </div>)}
  </article>
}

function PaperSimple() {
  return <article className="buga-flow" dir="rtl" style={{ ...flow, fontSize: '17pt' }}>
    <Head title="החושים שלי" note="מסתכלים על התמונה ומקיפים בעיגול את האיבר שמתאים לה. המבוגר מקריא, ואפשר גם להצביע." />
    {SIMPLE.map(([a, b, first]) => <div key={a} className="paper-block" style={{ ...box, display: 'flex', alignItems: 'center', justifyContent: 'space-around', marginBottom: 8, height: '36mm' }}>
      <span style={{ textAlign: 'center' }}><span style={{ fontSize: '46pt', lineHeight: 1.1, display: 'block' }}>{THINGS[a].emoji}</span>{THINGS[a].n}</span>
      <span aria-hidden="true" style={{ fontSize: '26pt' }}>←</span>
      {(first ? [a, b] : [b, a]).map(o => <span key={o} style={{ textAlign: 'center' }}><Organ id={o} size={96} />{senseById(o).organN}</span>)}
    </div>)}
  </article>
}

function PaperKey() {
  return <article className="buga-flow" dir="rtl" style={{ ...flow, fontSize: '12.5pt' }}>
    <h2 style={{ textAlign: 'center', margin: '0 0 8px', fontSize: '20pt' }}>דף תשובות — חמשת החושים</h2>
    <h3 style={{ margin: '0 0 4px' }}>התאמה, והגרסה הפשוטה</h3>
    <p style={{ margin: 0 }}>{SENSES.map(s => `${THINGS[s.id].emoji} ${s.organ} — ${s.sense}`).join(' · ')}</p>
    <p style={{ margin: '4px 0 0' }}>פרח אפשר גם לראות, וצמר אפשר גם למשש וגם לראות. אם הילד הסביר בחירה אחרת בהיגיון — זו תשובה טובה, ומדברים עליה.</p>
    <h3 style={{ margin: '10px 0 4px' }}>באיזה חוש משתמשים?</h3>
    <p style={{ margin: 0 }}>{WHICH.map(([, a], i) => `${i + 1}. ${senseById(a).sense}`).join(' · ')}</p>
    <h3 style={{ margin: '10px 0 4px' }}>קערת פופקורן (דוגמאות)</h3>
    <ul style={{ margin: 0, paddingRight: 20 }}>{SENSES.map(s => <li key={s.id}><b>{s.sense}:</b> {POPCORN[s.id]}</li>)}</ul>
    <h3 style={{ margin: '10px 0 4px' }}>מה מגלים בניסויים?</h3>
    <ul style={{ margin: 0, paddingRight: 20 }}>{EXPERIMENTS.map(e => <li key={e.id}><b>{e.title}</b> {e.found}</li>)}</ul>
    <p style={{ margin: '8px 0 14px' }}>התוצאות משתנות מילד לילד. אין ניחוש "לא נכון": משווים בין מה שחשבנו למה שקרה.</p>
  </article>
}

const PRINTS = [
  { id: 'match', label: '👁️ התאמת איבר לחוש (גן–א׳)', Paper: PaperMatch },
  { id: 'which', label: '✅ באיזה חוש משתמשים? (א׳–ג׳)', Paper: PaperWhich },
  { id: 'experiments', label: '🧪 ניסויים: ניחשתי וגיליתי', Paper: PaperExperiments },
  { id: 'simple', label: '🧩 גרסה פשוטה (חינוך מיוחד)', Paper: PaperSimple },
  { id: 'key', label: '🔑 דף תשובות', Paper: PaperKey },
]
const ALL = { id: 'all', label: '🖨️ כל הדפים עם התשובות', Paper: () => PRINTS.map(p => <p.Paper key={p.id} />) }

export default function SensesSheets() {
  const [printing, setPrinting] = useState(null)
  return <section id="sheets" className="ln-box mt-6 scroll-mt-24 text-center" aria-labelledby="sheets-h">
    <h2 id="sheets-h" className="text-2xl font-black">🖨️ חמשת החושים: דפי עבודה לגן ולכיתות א׳–ג׳</h2>
    <ul className="mx-auto my-4 flex max-w-xl flex-wrap justify-center gap-4">{SENSES.map(s => <li key={s.id} className="text-center"><Organ id={s.id} size={64} /><b className="block">{s.sense}</b></li>)}</ul>
    <p className="mb-4">התאמה בין איבר לחוש, "באיזה חוש משתמשים?", חמישה ניסויים קצרים עם טבלת "ניחשתי / גיליתי", וגרסה פשוטה עם תמונות גדולות לחינוך המיוחד — עם דף תשובות.</p>
    <div className="flex flex-wrap justify-center gap-3">
      <button type="button" onClick={() => setPrinting(ALL)} className="min-h-[48px] rounded-2xl bg-emerald-700 px-5 font-bold text-white">{ALL.label}</button>
      {PRINTS.map(p => <button key={p.id} type="button" onClick={() => setPrinting(p)} className="min-h-[48px] rounded-2xl border-2 border-emerald-700 bg-white px-5 font-bold text-emerald-900">{p.label}</button>)}
    </div>
    {printing && <PrintPreview title={printing === ALL ? 'חמשת החושים — דפי עבודה' : `חמשת החושים — ${printing.label.replace(/^\S+ /, '')}`} onClose={() => setPrinting(null)}><printing.Paper /></PrintPreview>}
  </section>
}
