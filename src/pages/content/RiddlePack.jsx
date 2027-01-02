import { useState } from 'react'
import PrintPreview from '../../components/ui/PrintPreview'
import { PACK_SIZE, RIDDLE_GROUPS, SIZES, answerSheets, cardSheets, mixRiddles, riddleSheets } from '../../data/content/riddlePacks'

const Title = ({ children }) => <h2 style={{ fontSize: 24, fontWeight: 800, margin: '0 0 6px', textAlign: 'center' }}>{children}</h2>

// Riddles on paper: a sheet with a line for the answer or cards to cut out, and the answers on their own page at the end.
function RiddlePrint({ title, riddles, cards, onClose, onOther }) {
  const [big, setBig] = useState(false), [hints, setHints] = useState(false)
  const s = big && !cards ? SIZES.big : SIZES.normal
  const text = { width: '100%', textAlign: 'right', fontSize: s.font, lineHeight: `${s.line}px` }
  const sheets = riddleSheets(riddles, { big, hints }), answers = answerSheets(riddles, { big: big && !cards })
  const check = (on, set, label) => <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, minHeight: 44, fontWeight: 700 }}><input type="checkbox" checked={on} onChange={e => set(e.target.checked)} style={{ width: 20, height: 20 }} />{label}</label>
  const options = <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0 18px', padding: '4px 18px' }}>
    {!cards && check(big, setBig, 'אותיות גדולות')}
    {check(hints, setHints, 'עם רמזים')}
    {onOther && <button type="button" className="btn-secondary text-sm" onClick={onOther}>🎲 חידות אחרות</button>}
  </div>
  return <PrintPreview title={title} onClose={onClose} options={options}>
    {cards
      ? cardSheets(riddles).map((list, n) => <article className="buga-a4" key={`c${n}`} dir="rtl">
        <div style={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gridAutoRows: 208 }}>{list.map(([r, i]) => {
          const long = r.q.length > 130
          return <div key={i} style={{ border: '1px dashed #64748b', padding: '8px 14px', textAlign: 'right', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <b style={{ fontSize: 14, color: '#475569' }}>חידה {i}</b>
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', fontWeight: 600, whiteSpace: 'pre-line', fontSize: long ? 14 : 18, lineHeight: long ? '19px' : '25px' }}>{r.q}</div>
            {hints && <div style={{ fontSize: 13, lineHeight: '17px', color: '#334155' }}>רמז: {r.hint}</div>}
          </div>
        })}</div>
      </article>)
      : sheets.map((list, n) => <article className="buga-a4" key={`s${n}`} dir="rtl">
        <Title>{title}{sheets.length > 1 ? ` (${n + 1}/${sheets.length})` : ''}</Title>
        <div style={text}>{list.map(([r, i]) => <div key={i} style={{ marginBottom: s.line * 0.5 }}>
          <div style={{ whiteSpace: 'pre-line', fontWeight: 600 }}>{i}. {r.q}</div>
          {hints && <div style={{ color: '#475569', fontSize: '0.88em' }}>רמז: {r.hint}</div>}
          <div style={{ borderBottom: '1px solid #94a3b8', height: s.line }} />
        </div>)}</div>
      </article>)}
    {answers.map((list, n) => <article className="buga-a4" key={`a${n}`} dir="rtl">
      <Title>תשובות: {title}</Title>
      <div style={text}>{list.map(([r, i]) => <div key={i} style={{ marginBottom: s.line * 0.3 }}><b>{i}.</b> {r.a}</div>)}</div>
    </article>)}
  </PrintPreview>
}

export function RiddlePrintBar({ title, riddles }) {
  const [open, setOpen] = useState(null)
  return <div className="no-print mb-5 flex flex-wrap justify-center gap-2">
    <button type="button" className="btn-secondary text-sm" onClick={() => setOpen('sheet')}>🖨️ להדפיס עם תשובות</button>
    <button type="button" className="btn-secondary text-sm" onClick={() => setOpen('cards')}>✂️ כרטיסיות לגזירה</button>
    {open && <RiddlePrint title={title.replace(/ עם (תשובות|פתרונות|פתרונות מלאים)$/, '')} riddles={riddles} cards={open === 'cards'} onClose={() => setOpen(null)} />}
  </div>
}

const MIX_TITLES = { gan: 'חידות לגן', kids: 'חידות לילדים', big: 'חידות חשיבה לילדים', family: 'חידות לכל המשפחה', adults: 'חידות למבוגרים' }
// /riddles/topics: choose an age, get a fresh mix of twelve.
export function RiddleMixer() {
  const [age, setAge] = useState('kids'), [pack, setPack] = useState(null)
  const make = cards => setPack({ cards, riddles: mixRiddles(age) })
  return <section className="no-print wobbly border-2 border-[var(--border)] bg-[var(--card)] p-4 text-center" aria-labelledby="riddle-mix">
    <h2 id="riddle-mix" className="text-2xl font-hand font-bold mb-3">חבילת חידות מוכנה להדפסה</h2>
    <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="למי החידות?">{RIDDLE_GROUPS.filter(g => g.mix).map(g => <button key={g.id} type="button" aria-pressed={age === g.id} onClick={() => setAge(g.id)} className={`min-h-[44px] rounded-full border-2 border-[var(--border)] px-4 font-bold ${age === g.id ? 'bg-[var(--postit)]' : 'bg-white'}`}>{g.label}</button>)}</div>
    <div className="mt-4 flex flex-wrap justify-center gap-2">
      <button type="button" className="btn-primary" onClick={() => make(false)}>🖨️ {PACK_SIZE} חידות עם תשובות</button>
      <button type="button" className="btn-secondary" onClick={() => make(true)}>✂️ כרטיסיות לגזירה</button>
    </div>
    {pack && <RiddlePrint title={MIX_TITLES[age]} riddles={pack.riddles} cards={pack.cards} onClose={() => setPack(null)} onOther={() => make(pack.cards)} />}
  </section>
}
