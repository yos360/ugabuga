import { useState } from 'react'
import PrintPreview from '../ui/PrintPreview'
import SpeciesIcon from './SpeciesIcon'
import TuBishvatSong from './TuBishvatSong'
import { PrintSheets, AnswerSheet } from './GradeSheets'
import { TUBISHVAT_ART, TUBISHVAT_SHEETS } from './TuBishvatPrint'
import { TUBISHVAT_WORD_SEARCH } from './TuBishvatWordSearch'
import { SEVEN_SPECIES } from '../../data/tubishvat'
import { TB_GRADES, tbGrade } from '../../data/tuBishvatGrades'
import { PACK_PARTS, PACK_COLORING, SONG, SONG_TITLE, packSearch, cleanPackName } from '../../data/tuBishvatPack'

const FONT = { fontFamily: 'Heebo, Arial, sans-serif', justifyContent: 'flex-start' }
const Art = ({ C }) => <article className="buga-a4"><div className="print-art"><C /></div></article>

function SongSheet() {
  return <article className="buga-a4" style={FONT}>
    <h2 style={{ fontSize: 30, fontWeight: 900, textAlign: 'center', margin: '0 0 2mm' }}>🌱 {SONG_TITLE}</h2>
    <p style={{ textAlign: 'center', fontSize: 15, margin: '0 0 5mm' }}>שיר לט״ו בשבט, למנגינת ״אחינו יעקב״. שרים כל שורה פעמיים.</p>
    {SONG.map((v, i) => <div key={v.move} style={{ width: '100%', border: '2px solid #3f7d20', borderRadius: 14, padding: '3mm 6mm', marginBottom: '4mm', breakInside: 'avoid' }}>
      {v.lines.map(l => <p key={l.t} style={{ fontSize: 23, lineHeight: 1.5, margin: 0 }}>{l.t}</p>)}
      <p style={{ fontSize: 14, margin: '1.5mm 0 0', color: '#444' }}><b>תנועות לבית {i + 1}:</b> {v.move}</p>
    </div>)}
  </article>
}

function Cover({ name, grade, parts }) {
  return <article className="buga-a4" style={{ ...FONT, textAlign: 'center' }}>
    <h2 style={{ fontSize: 44, fontWeight: 900, margin: '12mm 0 3mm' }}>ט״ו בשבט שמח!</h2>
    <p style={{ fontSize: 24, fontWeight: 700, margin: '0 0 6mm' }}>{name ? `החוברת של ${name}` : 'החוברת של ____________________'}</p>
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '5mm', maxWidth: '150mm', margin: '0 auto 8mm' }}>{SEVEN_SPECIES.map(s => <span key={s.id} style={{ width: '30mm', height: '30mm', flex: 'none' }}><SpeciesIcon id={s.id} line size={110} /></span>)}</div>
    <p style={{ fontSize: 16, margin: '0 0 6mm' }}>צובעים את שבעת המינים, וכותבים ליד כל אחד את השם שלו.</p>
    <div style={{ fontSize: 18, lineHeight: 1.8 }}><b>מה יש בפנים {grade.forLabel}:</b>{parts.map(p => <div key={p}>{p}</div>)}</div>
  </article>
}

// One tap instead of a page at a time: the sheets of the whole area in one print, for the class that was chosen.
function PackSheets({ slug, on, name }) {
  const g = tbGrade(slug), level = packSearch(slug), ws = id => TUBISHVAT_WORD_SEARCH.find(x => x.id === id)
  const match = TUBISHVAT_SHEETS.find(x => x.id === 'match')
  const parts = PACK_PARTS.filter(p => on[p.id] && !['cover', 'answers'].includes(p.id)).map(p => p.id === 'search' && !level ? 'מי אני? שבעת המינים' : p.label)
  return <>
    {on.cover && <Cover name={name} grade={g} parts={parts} />}
    {on.grade && <PrintSheets g={g} answers={false} />}
    {on.coloring && PACK_COLORING.map(id => <Art key={id} C={TUBISHVAT_ART.find(x => x.id === id).C} />)}
    {on.search && <Art C={level ? ws(`ws-${level}`).C : match.C} />}
    {on.song && <SongSheet />}
    {on.answers && on.grade && <AnswerSheet g={g} />}
    {on.answers && on.search && level && <Art C={ws(`ws-${level}-answers`).C} />}
  </>
}

export default function TuBishvatPack() {
  const [slug, setSlug] = useState('grade-1'), [name, setName] = useState(''), [print, setPrint] = useState(null)
  const [on, setOn] = useState(() => Object.fromEntries(PACK_PARTS.map(p => [p.id, true])))
  const some = PACK_PARTS.some(p => p.id !== 'answers' && on[p.id]), clean = cleanPackName(name)
  return <>
    <section id="pack" aria-labelledby="tb-pack" className="mb-10 scroll-mt-24 rounded-3xl border-2 border-slate-800 bg-green-50 p-5 sketch-shadow">
      <h2 id="tb-pack" className="text-3xl font-bold">🎒 חוברת ט״ו בשבט בלחיצה אחת</h2>
      <p className="mb-4 text-lg">בוחרים כיתה, מסמנים מה רוצים ומדפיסים הכול יחד.</p>
      <div role="group" aria-label="בחירת כיתה" className="mb-4 flex flex-wrap gap-2">
        {TB_GRADES.map(x => <button key={x.slug} type="button" onClick={() => setSlug(x.slug)} aria-pressed={x.slug === slug} className={`min-h-[44px] rounded-full border-2 px-4 font-bold ${x.slug === slug ? 'border-slate-800 bg-green-700 text-white' : 'border-[var(--border)] bg-white'}`}>{x.label}</button>)}
      </div>
      <div className="mb-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {PACK_PARTS.map(p => { const swap = p.id === 'search' && !packSearch(slug); return <label key={p.id} className="flex min-h-[56px] cursor-pointer items-center gap-3 rounded-2xl border-2 border-[var(--border)] bg-white px-3 py-2">
          <input type="checkbox" checked={on[p.id]} onChange={e => setOn({ ...on, [p.id]: e.target.checked })} className="h-6 w-6 shrink-0 accent-green-700" />
          <span><b>{p.emoji} {swap ? 'מי אני? שבעת המינים' : p.label}</b><span className="block text-sm text-[var(--muted-foreground)]">{swap ? 'במקום תפזורת, לילדים שעוד לא קוראים' : p.desc}</span></span>
        </label> })}
      </div>
      <label htmlFor="tb-pack-name" className="mb-1 block font-bold">שם על השער: ילד, משפחה או כיתה (לא חובה)</label>
      <div className="flex flex-wrap gap-3">
        <input id="tb-pack-name" value={name} maxLength={30} autoComplete="off" onChange={e => setName(e.target.value)} placeholder="למשל: נועה, או כיתה א׳ 2" className="min-h-[52px] w-full rounded-2xl border-2 border-slate-800 bg-white px-4 text-lg sm:w-72" />
        <button data-print-main type="button" disabled={!some} onClick={() => setPrint('pack')} className="min-h-[52px] w-full rounded-2xl bg-pink-700 px-6 text-xl font-bold text-white disabled:opacity-50 sm:w-auto">🖨️ להדפיס את החוברת</button>
      </div>
    </section>
    <TuBishvatSong onPrint={() => setPrint('song')} />
    {print && <PrintPreview title={print === 'song' ? `שיר לט״ו בשבט: ${SONG_TITLE}` : `חוברת ט״ו בשבט ${tbGrade(slug).forLabel}`} onClose={() => setPrint(null)}>{print === 'song' ? <SongSheet /> : <PackSheets slug={slug} on={on} name={clean} />}</PrintPreview>}
  </>
}
