import SpeciesIcon from './SpeciesIcon'
import { FRUIT_NAMES, tbAnswer } from '../../data/tuBishvatGrades'

// The printed Tu BiShvat worksheet of one grade. Used by /holidays/tu-bishvat/grade and by the pack on the hub.
const PATH = '/holidays/tu-bishvat/grade'
const PAGE = { fontFamily: 'Heebo, Arial, sans-serif', justifyContent: 'flex-start' }

const Fruits = ({ id, n, faded = 0, size = 34 }) => <span className="inline-flex flex-wrap gap-0.5 align-middle" aria-label={`${n} ${FRUIT_NAMES[id]}`}>
  {Array.from({ length: n }, (_, i) => <span key={i} style={i >= n - faded ? { opacity: 0.3 } : undefined}><SpeciesIcon id={id} size={size} /></span>)}
</span>

// What the child sees for one item (screen and print share it).
export function Prompt({ s, it, print }) {
  const size = print ? 30 : 38
  switch (s.type) {
    case 'count': return <span className="inline-flex items-center gap-2"><Fruits id={it.fruit} n={it.n} size={size} /> <span>= ____</span></span>
    case 'sound': return <span className="inline-flex items-center gap-3"><span className="inline-block shrink-0" style={{ width: size + 6, height: size + 6 }}><SpeciesIcon id={it.fruit} size={size + 6} /></span><b className="text-2xl">{it.word}</b><span className="whitespace-nowrap text-2xl tracking-[0.6em]">{it.options.join(' ')}</span></span>
    case 'pics': return <span className="inline-flex flex-wrap items-center gap-2">
      {it.op === '+' ? <><Fruits id={it.fruit} n={it.a} size={size - 6} /> <b>+</b> <Fruits id={it.fruit} n={it.b} size={size - 6} /></> : <Fruits id={it.fruit} n={it.a} faded={it.b} size={size - 6} />}
      <b dir="ltr" className="text-xl">{it.a} {it.op === '+' ? '+' : '−'} {it.b} = ___</b>
    </span>
    case 'pick': return <span className="inline-flex items-center gap-4"><b className="text-2xl">{it.word}</b>{it.options.map(o => <SpeciesIcon key={o} id={o} size={size + 6} />)}</span>
    case 'pattern': return <span className="inline-flex items-center gap-1">{it.seq.map((f, i) => <SpeciesIcon key={i} id={f} size={size} />)}<span className="mr-2 inline-block rounded-lg border-2 border-dashed border-slate-400 px-3 py-1 text-xl">?</span></span>
    case 'fill': return <span>{it.q}</span>
    case 'words': return <span><b>{it.q}</b> ← ______________</span>
    default: return <span>{it.q}</span>
  }
}

export function PrintSheets({ g, answers = true }) {
  const box = { width: '100%', marginBottom: '3mm', fontSize: 15, lineHeight: 1.6 }
  const roomy = s => ['math', 'reading'].includes(s.type)
  // Reading passages get their own page so nothing is squeezed.
  const pages = g.sections.reduce((acc, s) => {
    const last = acc[acc.length - 1]
    if (s.type === 'reading' || !last || last.some(x => x.type === 'reading') || last.length >= 2) acc.push([s]); else last.push(s)
    return acc
  }, [])
  return <>
    {pages.map((secs, p) => <article key={p} className="buga-a4" style={PAGE}>
      <h2>🌳 ט״ו בשבט · דף עבודה {g.forLabel}{p ? ' (המשך)' : ''}</h2>
      {!p && <p style={{ fontSize: 13, margin: '0 0 6px', textAlign: 'center' }}>שם: ________________ · תאריך: __________</p>}
      {secs.map(s => <div key={s.id} style={box}>
        <h3 style={{ fontSize: 17, margin: '2mm 0 1mm' }}>{s.emoji} {g.sections.indexOf(s) + 1}. {s.title}</h3>
        <p style={{ fontSize: 13, margin: '0 0 2mm', color: '#444' }}>{s.instructions}</p>
        {s.type === 'reading' && <div style={{ border: '1px solid #ccc', borderRadius: 8, padding: '3mm', marginBottom: '3mm', fontSize: 14.5, lineHeight: 1.7 }}><b>{s.title}</b>{s.text.map(t => <p key={t} style={{ margin: '1.5mm 0' }}>{t}</p>)}</div>}
        {s.bank && <p style={{ border: '1px dashed #4a8', borderRadius: 8, padding: '1.5mm', textAlign: 'center', fontWeight: 700, margin: '0 0 2mm' }}>מחסן מילים: {s.bank.join(' · ')}</p>}
        {s.items.map((it, i) => <div key={it.id} style={{ marginBottom: roomy(s) ? '2mm' : '1.5mm', display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
          <b>{i + 1}.</b> <Prompt s={s} it={it} print />
          {roomy(s) && <div style={{ width: '100%', minHeight: s.type === 'math' ? '12mm' : '9mm', borderBottom: '1px dashed #bbb' }} />}
        </div>)}
      </div>)}
      <footer>ugabuga.co.il{PATH} · ט״ו בשבט {g.forLabel}</footer>
    </article>)}
    {answers && <AnswerSheet g={g} />}
  </>
}

export function AnswerSheet({ g }) {
  return <article className="buga-a4" style={PAGE}>
    <h2>✅ תשובות · ט״ו בשבט {g.forLabel}</h2>
    {g.sections.map((s, n) => <div key={s.id} style={{ width: '100%', fontSize: 14, lineHeight: 1.6, marginBottom: '3mm' }}>
      <b>{n + 1}. {s.title}</b>
      <ol style={{ margin: '1mm 0 0', paddingInlineStart: 22 }}>{s.items.map(it => <li key={it.id}>{s.type === 'words' || s.type === 'fill' ? `${it.q} — ` : ''}<b>{tbAnswer(s, it)}</b></li>)}</ol>
    </div>)}
    <footer>ugabuga.co.il{PATH} · דף תשובות</footer>
  </article>
}
