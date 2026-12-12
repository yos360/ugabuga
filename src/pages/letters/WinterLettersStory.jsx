import { useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import PrintPreview from '../../components/ui/PrintPreview'
import { speak } from '../../utils/speak'
import { LETTERS, QUESTIONS, SENTENCES, SEQUENCE, STORY, TITLE, WORDS, plain } from '../../data/winterLettersStory'

// /letters/winter-story-few-letters — a winter story for grade 1 made only of six letters (א ב מ ק ר ת),
// adapted for pupils on the autism spectrum: one short sentence per line with a picture, a "one sentence at
// a time" mode, a fixed routine (read → words → sentences → questions → order the pictures) and printable
// sheets incl. a little book to colour. Made on a teacher's request.
const PATH = '/letters/winter-story-few-letters'
const READ = { fontFamily: '"Frank Ruhl Libre", "David Libre", Heebo, serif' }
// Syllable grid: each letter with kamatz, chirik, tsere, holam and kubutz (ב and ת with dagesh).
const VOWELS = [['ָ', 'אָ'], ['ִ', 'אִ'], ['ֵ', 'אֵ'], ['ֹ', 'אֹ'], ['ֻ', 'אֻ']]
const base = l => (l === 'ב' || l === 'ת' ? `${l}ּ` : l)
const SYLLABLES = LETTERS.map(l => VOWELS.map(([m]) => base(l) + m))
// Fixed mixed order of the four sequencing cards (never the story order).
const SEQ_ORDER = [2, 0, 3, 1]
const STEPS = ['📖 קוראים', '🔤 מילים', '🧩 שאלות', '🔢 מה קודם?']
const FAQ = [
  { q: 'למה רק שש אותיות?', a: 'הסיפור נכתב לתלמיד בכיתה א׳ שלמד עד עכשיו את האותיות א, ב, מ, ק, ר ו־ת. כל מילה בסיפור, במשפטים ובכרטיסי המילים בנויה רק מהן (ם סופית היא מ׳), עם ניקוד — בלי ה׳, ו׳ או י׳. כך הילד יכול לקרוא לבד מההתחלה ועד הסוף, בלי לנחש.' },
  { q: 'מה מותאם כאן לילדים על הרצף האוטיסטי?', a: 'משפט קצר אחד בכל שורה עם תמונה קבועה, הרבה חזרות ("קַר! קַר! קַר!"), עלילה צפויה עם פתרון מרגיע ("רַק בָּרָק"), מצב "משפט אחד בכל פעם" שמסתיר את השאר, סדר פעילויות קבוע שמופיע למעלה, ותשובות עם תמונה ליד כל מילה. אין צלילים פתאומיים — ההקראה רק בלחיצה.' },
  { q: 'השאלות לא כתובות רק בשש האותיות. למה?', a: 'את השאלות קורא המבוגר בקול. התשובות מלוות בתמונה, כך שהילד יכול להצביע או להקיף גם לפני שהוא קורא אותן. רוב התשובות הנכונות הן מילים מהסיפור.' },
  { q: 'מה יוצא בהדפסה?', a: 'הסיפור בדף אחד באותיות גדולות, ספרון קטן לגזירה ולצביעה (משפט ומקום לציור בכל ריבוע), דף הברות ומילים, דף שאלות עם תמונות, דף "מה קודם?" לגזירה ולהדבקה ודף תשובות למורה.' },
]

function SayButton({ text, label = '🔊' }) {
  return <button type="button" onClick={() => speak(text)} aria-label={`הקראה: ${plain(text)}`} className="min-h-[44px] min-w-[44px] shrink-0 rounded-xl border-2 border-sky-300 bg-white px-2 text-xl">{label}</button>
}

function StoryLines({ v, big }) {
  return <ol className="space-y-2">{STORY.map(([e, s]) => <li key={s} className="flex items-center gap-3 rounded-2xl bg-white p-2 text-slate-900">
    <span aria-hidden="true" className="text-4xl">{e}</span>
    <span className={big ? 'flex-1 text-[2.2rem] leading-[1.7]' : 'flex-1 text-[1.9rem] leading-[1.7]'} style={READ}>{v(s)}</span>
    <SayButton text={s} />
  </li>)}</ol>
}

function OneByOne({ v }) {
  const [i, setI] = useState(0)
  const [e, s] = STORY[i]
  return <div className="rounded-2xl bg-white p-5 text-center text-slate-900">
    <p className="text-sm font-bold text-slate-500">משפט {i + 1} מתוך {STORY.length}</p>
    <div aria-hidden="true" className="my-2 text-7xl">{e}</div>
    <p className="text-[2.8rem] font-bold leading-[1.6]" style={READ} aria-live="polite">{v(s)}</p>
    <div className="mt-4 flex justify-center gap-3">
      <button type="button" disabled={i === 0} onClick={() => setI(i - 1)} className="min-h-[56px] rounded-2xl border-2 border-slate-400 bg-white px-5 text-xl font-bold disabled:opacity-40">→ הקודם</button>
      <SayButton text={s} label="🔊 הקראה" />
      {i < STORY.length - 1
        ? <button type="button" onClick={() => setI(i + 1)} className="min-h-[56px] rounded-2xl bg-sky-700 px-5 text-xl font-bold text-white">הבא ←</button>
        : <button type="button" onClick={() => setI(0)} className="min-h-[56px] rounded-2xl bg-green-700 px-5 text-xl font-bold text-white">⭐ סיימנו! שוב</button>}
    </div>
  </div>
}

function Questions({ v }) {
  const [picks, setPicks] = useState({})
  const right = QUESTIONS.filter(([, , a], i) => picks[i] === a).length
  return <div className="space-y-4">
    {QUESTIONS.map(([q, opts, a], i) => <div key={q} className="rounded-2xl border-2 border-[var(--border)] bg-white p-4 text-slate-900">
      <div className="flex items-center gap-2"><p className="flex-1 text-2xl font-bold" style={READ}>{i + 1}. {v(q)}</p><SayButton text={q} /></div>
      <div className="mt-3 grid grid-cols-3 gap-2" role="group" aria-label={`תשובות לשאלה ${i + 1}`}>{opts.map(([pic, word], k) => {
        const shown = picks[i] !== undefined, chosen = picks[i] === k
        return <button key={word} type="button" disabled={shown && picks[i] === a} onClick={() => setPicks(p => ({ ...p, [i]: k }))}
          className={`min-h-[96px] rounded-2xl border-2 p-2 text-2xl font-bold ${shown && chosen && k === a ? 'border-green-600 bg-green-100' : chosen ? 'border-red-500 bg-red-50' : 'border-slate-400 bg-white'}`} style={READ}>
          <span aria-hidden="true" className="block text-5xl">{pic}</span>{v(word)}</button>
      })}</div>
      {picks[i] !== undefined && <p className="mt-2 text-xl font-bold" aria-live="polite">{picks[i] === a ? '✅ נָכוֹן!' : '💡 נְנַסֶּה שׁוּב — מַה כָּתוּב בַּסִּפּוּר?'}</p>}
    </div>)}
    {right === QUESTIONS.length && <p className="text-center text-3xl font-black text-green-700" role="status">🌟 כל התשובות נכונות!</p>}
  </div>
}

function Sequence() {
  const [order, setOrder] = useState([])
  const next = order.length
  const done = next === SEQUENCE.length
  const tap = k => { if (k === next) setOrder(o => [...o, k]) }
  return <div className="rounded-2xl bg-white p-4 text-slate-900">
    <p className="text-xl font-bold">לוחצים על התמונות לפי הסדר בסיפור: מה קרה קודם?</p>
    <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">{SEQ_ORDER.map(k => {
      const placed = order.indexOf(k)
      return <button key={k} type="button" disabled={placed >= 0} onClick={() => tap(k)} className={`relative min-h-[120px] rounded-2xl border-2 p-2 text-2xl font-bold ${placed >= 0 ? 'border-green-600 bg-green-100' : 'border-slate-400 bg-white'}`} style={READ}>
        {placed >= 0 && <span className="absolute right-2 top-1 rounded-full bg-green-700 px-2 text-base text-white">{placed + 1}</span>}
        <span aria-hidden="true" className="block text-5xl">{SEQUENCE[k][0]}</span>{SEQUENCE[k][1]}</button>
    })}</div>
    <p className="mt-3 text-xl font-bold" aria-live="polite">{done ? '⭐ כל הכבוד! זה הסדר של הסיפור.' : `עכשיו מחפשים את תמונה מספר ${next + 1}.`}</p>
    {done && <button type="button" onClick={() => setOrder([])} className="mt-2 underline">שוב</button>}
  </div>
}

// ---------- print ----------
const A4 = { alignItems: 'stretch', gap: 8 }
const Name = () => <p style={{ textAlign: 'center', margin: 0, fontSize: '12pt' }}>שֵׁם: ______________ · תַּאֲרִיךְ: ________</p>

function PrintStory({ v }) {
  return <article className="buga-a4" style={A4} dir="rtl">
    <h2 style={{ fontSize: '30pt', ...READ }}>❄️ {v(TITLE)}</h2>
    <Name />
    <p style={{ textAlign: 'center', margin: 0, fontSize: '13pt' }}>הָאוֹתִיּוֹת שֶׁל הַסִּפּוּר: <b style={{ fontSize: '18pt', letterSpacing: 6 }}>{LETTERS.join(' ')}</b></p>
    <div style={{ border: '2px solid #111', borderRadius: 14, padding: '6px 18px' }}>
      {STORY.map(([e, s]) => <p key={s} style={{ margin: 0, fontSize: '24pt', lineHeight: 1.75, fontWeight: 600, ...READ }}><span style={{ display: 'inline-block', width: '14mm' }}>{e}</span>{v(s)}</p>)}
    </div>
    <p style={{ fontSize: '14pt', margin: 'auto 0 0', textAlign: 'center' }}>קָרָאתִי: ◯ &nbsp; ◯ &nbsp; ◯ &nbsp;&nbsp; ⭐ כָּל הַכָּבוֹד!</p>
  </article>
}

function PrintBooklet({ v, part }) {
  const cells = part === 0 ? [['❄️', TITLE, true], ...STORY.slice(0, 5)] : [...STORY.slice(5), ['⭐', 'הַסּוֹף', true]]
  return <article className="buga-a4" style={A4} dir="rtl">
    <h2 style={{ fontSize: '16pt' }}>✂️ סִפְרוֹן „{plain(TITLE)}" — {part === 0 ? 'חֵלֶק א׳' : 'חֵלֶק ב׳'}: גּוֹזְרִים, צוֹבְעִים וּמְצַיְּרִים</h2>
    <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: 'repeat(3, 1fr)', gap: 0 }}>
      {cells.map(([e, s, cover], i) => <div key={s} style={{ border: '1.5px dashed #555', padding: '4mm', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2mm' }}>
        <span style={{ fontSize: '9pt', alignSelf: 'flex-start' }}>{part === 0 ? i : i + 6}</span>
        <div style={{ flex: 1, width: '100%', border: '1.5px solid #bbb', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: cover ? '34pt' : '13pt', color: cover ? '#111' : '#999' }}>{cover ? e : 'מְצַיְּרִים כָּאן'}</div>
        <p style={{ margin: 0, fontSize: cover ? '24pt' : '17pt', fontWeight: 700, textAlign: 'center', ...READ }}>{cover ? '' : `${e} `}{v(s)}</p>
      </div>)}
    </div>
  </article>
}

function PrintWords({ v }) {
  return <article className="buga-a4" style={A4} dir="rtl">
    <h2 style={{ fontSize: '20pt' }}>🔤 קוֹרְאִים הֲבָרוֹת וּמִלִּים</h2>
    <Name />
    <table style={{ borderCollapse: 'collapse', margin: '0 auto', ...READ }}><tbody>{SYLLABLES.map(row => <tr key={row[0]}>{row.map(s => <td key={s} style={{ border: '2px solid #111', width: '24mm', height: '13mm', textAlign: 'center', fontSize: '24pt' }}>{s}</td>)}</tr>)}</tbody></table>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '3mm', marginTop: '4mm' }}>{WORDS.map(([e, w]) => <div key={w} style={{ border: '2px solid #9aa5b5', borderRadius: 12, textAlign: 'center', padding: '3mm 1mm' }}><div style={{ fontSize: '26pt' }}>{e}</div><div style={{ fontSize: '20pt', fontWeight: 700, ...READ }}>{v(w)}</div></div>)}</div>
    <h3 style={{ margin: '4mm 0 0', fontSize: '14pt' }}>קוֹרְאִים מִשְׁפָּטִים:</h3>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1mm 8mm', fontSize: '19pt', lineHeight: 1.6, ...READ }}>{SENTENCES.map(s => <span key={s}>◯ {v(s)}</span>)}</div>
  </article>
}

function PrintQuestions({ v }) {
  return <article className="buga-a4" style={A4} dir="rtl">
    <h2 style={{ fontSize: '20pt' }}>🧩 מַקִּיפִים אֶת הַתְּשׁוּבָה</h2>
    <Name />
    {QUESTIONS.map(([q, opts], i) => <div key={q} style={{ breakInside: 'avoid', ...READ }}>
      <div style={{ fontSize: '16pt', fontWeight: 700 }}>{i + 1}. {v(q)}</div>
      <div style={{ display: 'flex', gap: '6mm', marginTop: '1.5mm' }}>{opts.map(([pic, w]) => <span key={w} style={{ flex: 1, textAlign: 'center', border: '2px solid #9aa5b5', borderRadius: 12, padding: '1mm', fontSize: '17pt', fontWeight: 600 }}><span style={{ fontSize: '24pt' }}>{pic}</span> {v(w)}</span>)}</div>
    </div>)}
  </article>
}

function PrintSequence({ v }) {
  return <article className="buga-a4" style={A4} dir="rtl">
    <h2 style={{ fontSize: '20pt' }}>🔢 מָה קֹדֶם? גּוֹזְרִים וּמַדְבִּיקִים לְפִי הַסֵּדֶר</h2>
    <Name />
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '4mm' }}>{[1, 2, 3, 4].map(n => <div key={n} style={{ border: '2.5px solid #111', borderRadius: 12, height: '48mm', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', fontSize: '22pt', fontWeight: 800, paddingTop: '2mm' }}>{n}</div>)}</div>
    <p style={{ fontSize: '13pt', margin: '6mm 0 2mm', textAlign: 'center' }}>✂️ - - - - - - - - - גּוֹזְרִים - - - - - - - - - ✂️</p>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '4mm' }}>{SEQ_ORDER.map(k => <div key={k} style={{ border: '2px dashed #555', borderRadius: 12, height: '44mm', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}><span style={{ fontSize: '40pt' }}>{SEQUENCE[k][0]}</span><span style={{ fontSize: '20pt', fontWeight: 700, ...READ }}>{v(SEQUENCE[k][1])}</span></div>)}</div>
    <h3 style={{ margin: '8mm 0 2mm', fontSize: '15pt' }}>✏️ מַעְתִּיקִים:</h3>
    {['קַר!', 'בָּרָק!', 'מָרָק!'].map(w => <div key={w} style={{ display: 'flex', alignItems: 'flex-end', gap: '6mm', margin: '3mm 0', fontSize: '22pt', ...READ }}><span style={{ minWidth: '30mm' }}>{v(w)}</span><span style={{ flex: 1, borderBottom: '1.5px solid #111', height: '11mm' }} /></div>)}
    <h3 style={{ margin: '6mm 0 2mm', fontSize: '15pt' }}>🎨 מְצַיְּרִים: מָה רָם אוֹהֵב לַעֲשׂוֹת כְּשֶׁקַּר?</h3>
    <div style={{ flex: 1, border: '2px solid #bbb', borderRadius: 12 }} />
  </article>
}

function PrintKey() {
  return <article className="buga-a4" style={A4} dir="rtl">
    <h2 style={{ fontSize: '20pt' }}>✅ תשובות ודגשים למורה — „{plain(TITLE)}"</h2>
    <ol style={{ fontSize: '14pt', margin: 0 }}>{QUESTIONS.map(([q, opts, a]) => <li key={q}>{plain(q)} — <b>{opts[a][0]} {plain(opts[a][1])}</b></li>)}</ol>
    <p style={{ fontSize: '14pt', margin: '4mm 0 0' }}><b>מה קודם?</b> {SEQUENCE.map(([e, s], i) => `${i + 1}. ${e} ${plain(s)}`).join(' · ')}</p>
    <ul style={{ fontSize: '13pt', margin: '4mm 0 0', lineHeight: 1.6 }}>
      <li>כל מילה בסיפור, בכרטיסים ובמשפטים כתובה רק באותיות {LETTERS.join(', ')} (ם סופית = מ׳).</li>
      <li>לפני הקריאה: מראים את סדר הפעילויות (קוראים → מילים → שאלות → מה קודם?) ומסמנים כל שלב שהסתיים.</li>
      <li>קוראים משפט אחד בכל פעם; אפשר לכסות את שאר הדף בדף ריק.</li>
      <li>„בָּרָק" — מסבירים לפני הקריאה: אור חזק בשמיים בחורף. „רַק בָּרָק" הוא משפט מרגיע שאפשר להשתמש בו גם בסערה אמיתית.</li>
      <li>את השאלות קורא המבוגר; הילד יכול להצביע על התמונה במקום לקרוא.</li>
    </ul>
  </article>
}

export default function WinterLettersStory() {
  const [nikud, setNikud] = useState(true)
  const [oneByOne, setOneByOne] = useState(false)
  const [printing, setPrinting] = useState(false)
  const v = s => (nikud ? s : plain(s))
  return <div className="mx-auto max-w-3xl px-4 py-8" dir="rtl">
    <SEO title="סיפור חורף לכיתה א׳ רק באותיות א, ב, מ, ק, ר, ת — חינוך מיוחד ורצף האוטיסטי" description="סיפור קצר על החורף לכיתה א׳ שכתוב רק בשש אותיות: ת, מ, ר, ב, ק, א, עם ניקוד ותמונה בכל משפט. מותאם לתלמידים על הרצף האוטיסטי: משפט אחד בכל פעם, שאלות עם תמונות, סידור רצף, ספרון לצביעה ודפים להדפסה בחינם." path={PATH} structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'לימוד אותיות', href: '/letters' }, { label: 'סיפור חורף בשש אותיות' }]} />
    <h1 className="text-center text-4xl font-black sm:text-5xl">❄️ סיפור חורף בשש אותיות</h1>
    <p className="mx-auto mt-3 max-w-2xl text-center text-lg">לכיתה א׳ ולחינוך המיוחד, גם לתלמידים על הרצף האוטיסטי: כל מילה בסיפור כתובה רק באותיות שלמדנו —</p>
    <p className="my-3 text-center text-4xl font-black tracking-[0.4em]" style={READ} aria-label="האותיות: א, ב, מ, ק, ר, ת">{LETTERS.join(' ')}</p>
    <ol className="mx-auto mb-5 flex max-w-xl flex-wrap justify-center gap-2" aria-label="סדר הפעילויות">{STEPS.map((s, i) => <li key={s} className="rounded-full bg-sky-100 px-3 py-1 font-bold text-slate-900"><a href={`#step-${i + 1}`}>{i + 1}. {s}</a></li>)}</ol>
    <div className="mb-4 flex flex-wrap justify-center gap-2">
      <button type="button" aria-pressed={oneByOne} onClick={() => setOneByOne(!oneByOne)} className="min-h-[44px] rounded-full border-2 border-slate-800 bg-white px-4 font-bold text-slate-900">{oneByOne ? '📄 כל הסיפור' : '👆 משפט אחד בכל פעם'}</button>
      <button type="button" aria-pressed={nikud} onClick={() => setNikud(!nikud)} className="min-h-[44px] rounded-full border-2 border-slate-800 bg-white px-4 font-bold text-slate-900">{nikud ? '🔤 עם ניקוד' : '🔤 בלי ניקוד'}</button>
      <button type="button" onClick={() => setPrinting(true)} className="min-h-[44px] rounded-full bg-sky-700 px-5 font-bold text-white">🖨️ הדפסה: סיפור, ספרון ודפי עבודה</button>
    </div>

    <section id="step-1" className="scroll-mt-20 rounded-3xl border-2 border-[var(--border)] bg-sky-50 p-4 sm:p-6">
      <h2 className="mb-3 text-center text-4xl font-black text-slate-900" style={READ}>{v(TITLE)}</h2>
      {oneByOne ? <OneByOne v={v} /> : <StoryLines v={v} />}
    </section>

    <section id="step-2" className="mt-8 scroll-mt-20">
      <h2 className="mb-3 text-3xl font-black">2. 🔤 המילים של הסיפור</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">{WORDS.map(([e, w, m]) => <button key={w} type="button" onClick={() => speak(w)} title={m || undefined} className="min-h-[110px] rounded-2xl border-2 border-[var(--border)] bg-white p-2 text-slate-900">
        <span aria-hidden="true" className="block text-5xl">{e}</span><span className="text-3xl font-bold" style={READ}>{v(w)}</span></button>)}</div>
      <h3 className="mb-2 mt-6 text-2xl font-black">הברות: אות ותנועה</h3>
      <div className="overflow-x-auto"><table className="mx-auto border-collapse text-slate-900" style={READ}><tbody>{SYLLABLES.map(row => <tr key={row[0]}>{row.map(s => <td key={s} className="border-2 border-slate-700 bg-white p-0"><button type="button" onClick={() => speak(s)} className="h-14 w-14 text-3xl sm:w-16">{s}</button></td>)}</tr>)}</tbody></table></div>
      <h3 className="mb-2 mt-6 text-2xl font-black">עוד משפטים לקריאה — באותן אותיות</h3>
      <ul className="grid gap-2 sm:grid-cols-2">{SENTENCES.map(s => <li key={s} className="flex items-center gap-2 rounded-xl bg-white p-2 text-slate-900"><span className="flex-1 text-2xl" style={READ}>{v(s)}</span><SayButton text={s} /></li>)}</ul>
    </section>

    <section id="step-3" className="mt-8 scroll-mt-20">
      <h2 className="mb-1 text-3xl font-black">3. 🧩 שאלות עם תמונות</h2>
      <p className="mb-3 text-lg">המבוגר קורא את השאלה, והילד בוחר תמונה. אפשר לנסות שוב עד שמצליחים.</p>
      <Questions v={v} />
    </section>

    <section id="step-4" className="mt-8 scroll-mt-20">
      <h2 className="mb-3 text-3xl font-black">4. 🔢 מה קודם?</h2>
      <Sequence />
    </section>

    {printing && <PrintPreview title="סיפור חורף בשש אותיות" onClose={() => setPrinting(false)}>
      <PrintStory v={v} />
      <PrintBooklet v={v} part={0} />
      <PrintBooklet v={v} part={1} />
      <PrintWords v={v} />
      <PrintQuestions v={v} />
      <PrintSequence v={v} />
      <PrintKey />
    </PrintPreview>}

    <p className="mt-8 text-center text-lg">רוצים עוד? <Link to="/letters/reading-practice" className="font-bold underline">דף קריאה רק מהאותיות שלמדנו</Link> · <Link to="/letters/first-reading-stories" className="font-bold underline">סיפורים לראשית קריאה לפי תנועות</Link> · <Link to="/printables/coloring/winter" className="font-bold underline">דפי צביעה חורף</Link></p>
    <div className="mt-10"><SeoBody paragraphs={[
      'סיפור החורף „קַר!" נכתב לתלמיד בכיתה א׳ שלמד עד עכשיו שש אותיות: ת, מ, ר, ב, ק ו־א. כל מילה בו בנויה רק מהן, עם ניקוד מלא — רָם, תָּמָר, אַבָּא, אִמָּא, קַר, בָּרָק ומָרָק — ולכן אפשר לקרוא אותו לבד, בלי אף אות שעוד לא נלמדה. הסיפור פשוט: לרם קר, יש ברק, אבא מרגיע ואמא מגישה מרק חם לכל המשפחה.',
      'הדף מותאם לתלמידים על הרצף האוטיסטי ולחינוך המיוחד: משפט קצר בכל שורה עם תמונה, הרבה חזרות, מצב של משפט אחד בכל פעם, סדר פעילויות קבוע שמופיע בראש הדף, ושאלות שבהן כל תשובה היא תמונה ומילה. בהדפסה יש גם ספרון לגזירה ולציור, דף הברות ומילים, דף „מה קודם?" לגזירה ולהדבקה ודף תשובות עם דגשים למורה.',
    ]} faq={FAQ} related={[{ label: 'קוראים רק מה שלמדנו', href: '/letters/reading-practice' }, { label: 'סיפורים לראשית קריאה', href: '/letters/first-reading-stories' }, { label: 'שפה חברתית לילדים', href: '/speech/language/social' }, { label: 'סיפור ברצף — כרטיסי רצף', href: '/speech/language/sequencing' }]} /></div>
  </div>
}
