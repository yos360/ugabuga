import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import Breadcrumbs from '../../components/ui/Breadcrumbs'

// Nikud keyboard: type (or tap) Hebrew, add vowel points after any letter, copy. Everything runs in
// the browser — nothing is sent anywhere.
const MARKS = [
  { c: 'ָ', name: 'קָמָץ', sound: 'a', ex: 'שָׁלוֹם' },
  { c: 'ַ', name: 'פַּתָּח', sound: 'a', ex: 'בַּיִת' },
  { c: 'ֵ', name: 'צֵירֵה', sound: 'e', ex: 'שֵׁם' },
  { c: 'ֶ', name: 'סֶגּוֹל', sound: 'e', ex: 'יֶלֶד' },
  { c: 'ִ', name: 'חִירִיק', sound: 'i', ex: 'אִמָּא' },
  { c: 'ֹ', name: 'חוֹלָם', sound: 'o', ex: 'בֹּקֶר' },
  { c: 'ֻ', name: 'קֻבּוּץ', sound: 'u', ex: 'סֻכָּה' },
  { c: 'ְ', name: 'שְׁוָא', sound: 'שקט או e קצרה', ex: 'שְׁמֹנֶה' },
  { c: 'ֲ', name: 'חֲטַף פַּתָּח', sound: 'a', ex: 'חֲתוּל' },
  { c: 'ֱ', name: 'חֲטַף סֶגּוֹל', sound: 'e', ex: 'אֱמֶת' },
  { c: 'ֳ', name: 'חֲטַף קָמָץ', sound: 'o', ex: 'צָהֳרַיִם' },
  { c: 'ּ', name: 'דָּגֵשׁ', sound: 'ב/כ/פ קשות', ex: 'כַּדּוּר' },
  { c: 'ׁ', name: 'שִׁי״ן יְמָנִית', sound: 'sh', ex: 'שֶׁמֶשׁ' },
  { c: 'ׂ', name: 'שִׂי״ן שְׂמָאלִית', sound: 's', ex: 'שָׂדֶה' },
]
const SPECIAL = [
  { t: 'וּ', label: 'שׁוּרוּק', name: 'שׁוּרוּק', sound: 'u', ex: 'שׁוּק' },
  { t: 'וֹ', label: 'חוֹלָם מָלֵא', name: 'חוֹלָם מָלֵא', sound: 'o', ex: 'שָׁלוֹם' },
  { t: '־', label: 'מַקָּף' }, { t: '״', label: 'גֵּרְשַׁיִם' }, { t: '׳', label: 'גֵּרֵשׁ' },
]
const LETTERS = 'אבגדהוזחטיכךלמםנןסעפףצץקרשת'
const strip = s => s.replace(/[֑-ׇ]/g, m => (m === '־' ? m : ''))
// A letter and the marks attached to it travel together, so a mark can be set on any letter by tapping it.
const IS_MARK = /[֑-ֽֿ-ׇ]/, IS_LETTER = /[א-ת]/
const DAGESH = 'ּ', SHIN = 'ׁ', SIN = 'ׂ'
const VOWELS = 'ְֱֲֳִֵֶַָֹֻ'
const rank = m => (m === SHIN || m === SIN ? 0 : m === DAGESH ? 1 : 2)
const split = text => { const out = []; for (const ch of text) { if (IS_MARK.test(ch) && out.length) out[out.length - 1].marks += ch; else out.push({ base: ch, marks: '' }) } return out }
const join = cs => cs.map(c => c.base + c.marks).join('')
const STEPS = ['כותבים מילה', 'לוחצים על אות', 'בוחרים ניקוד']
const FONT = { fontFamily: '"Noto Sans Hebrew", "Arial Hebrew", Arial, sans-serif' }
const BTN = 'min-h-12 rounded-xl border-2 border-slate-300 bg-white px-5 font-bold disabled:opacity-40'
const KEY = 'flex min-h-[76px] flex-col items-center justify-center rounded-xl border-2 border-slate-300 bg-white p-1 hover:border-violet-500 hover:bg-violet-50 disabled:opacity-35 disabled:hover:border-slate-300 disabled:hover:bg-white'

export default function NikudKeyboard() {
  const [text, setText] = useState('')
  const [picked, setPicked] = useState(null)
  const [copied, setCopied] = useState(false)
  const ta = useRef(null)
  const cs = split(text)
  const lastLetter = cs.findLastIndex(c => IS_LETTER.test(c.base))
  // The letter the next mark goes on: the one tapped, otherwise the last letter typed.
  const sel = picked != null && cs[picked] && IS_LETTER.test(cs[picked].base) ? picked : lastLetter
  const cur = sel >= 0 ? cs[sel] : null
  const update = (next, pick = null) => { setText(next); setPicked(pick); setCopied(false) }
  const mark = m => {
    if (!cur) return
    let ms = [...cur.marks]
    const had = ms.includes(m)
    if (VOWELS.includes(m)) ms = ms.filter(x => !VOWELS.includes(x))
    else if (m === SHIN || m === SIN) ms = ms.filter(x => x !== SHIN && x !== SIN)
    else ms = ms.filter(x => x !== m)
    if (!had) ms.push(m)
    ms.sort((x, y) => rank(x) - rank(y))
    const next = cs.map((c, i) => (i === sel ? { ...c, marks: ms.join('') } : c))
    // After a vowel, move on to the next letter so a whole word is pointed tap after tap.
    const after = !had && VOWELS.includes(m) ? next.findIndex((c, i) => i > sel && IS_LETTER.test(c.base)) : sel
    update(join(next), after >= 0 ? after : sel)
  }
  const add = s => { const at = sel >= 0 ? sel + 1 : cs.length; update(join([...cs.slice(0, at), ...split(s), ...cs.slice(at)]), IS_LETTER.test(s[0]) ? at : sel >= 0 ? sel : null) }
  const append = s => update(text + s)
  const copy = async () => { try { await navigator.clipboard.writeText(text); setCopied(true) } catch { ta.current?.select() } }
  return <div className="mx-auto max-w-4xl px-4 py-8" dir="rtl">
    <SEO title="מקלדת ניקוד אונליין — מוסיפים ניקוד לטקסט ומעתיקים" description="מקלדת ניקוד בחינם: כותבים בעברית, לוחצים על סימן הניקוד (קמץ, פתח, צירה, חיריק, חולם, שורוק, שווא, דגש) ומעתיקים. כולל טבלת סימני הניקוד עם דוגמאות." path="/tools/nikud-keyboard" structuredData={faqSchema(FAQ)} />
    <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'כלים', href: '/tools' }, { label: 'מקלדת ניקוד' }]} />
    <h1 className="text-center text-4xl font-black sm:text-5xl">✍️ מקלדת ניקוד אונליין</h1>
    <ol className="mx-auto mb-5 mt-4 flex max-w-2xl flex-wrap justify-center gap-2">
      {STEPS.map((t, i) => <li key={t} className="flex items-center gap-2 rounded-full bg-violet-50 py-1.5 pe-4 ps-1.5 text-lg font-bold text-slate-800"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-700 text-white">{i + 1}</span>{t}</li>)}
    </ol>

    <label htmlFor="nikud-text" className="mb-1 block text-xl font-black">1. כותבים כאן מילה או משפט</label>
    <textarea id="nikud-text" ref={ta} value={text} onChange={e => update(e.target.value)} dir="rtl" lang="he" rows={2} placeholder="למשל: שלום" className="w-full rounded-2xl border-[3px] border-slate-800 bg-white p-4 text-4xl leading-relaxed" style={FONT} />
    <details className="mt-2">
      <summary className="cursor-pointer font-bold text-violet-800">אין לי מקלדת בעברית</summary>
      <div className="mt-2 flex flex-wrap justify-center gap-1.5">
        {[...LETTERS].map(l => <button key={l} type="button" onClick={() => append(l)} className="h-12 w-12 rounded-lg border-2 border-slate-300 bg-white text-2xl font-bold hover:bg-amber-50">{l}</button>)}
        <button type="button" onClick={() => append(' ')} className="h-12 rounded-lg border-2 border-slate-300 bg-white px-4 font-bold">רווח</button>
        <button type="button" onClick={() => update(join(cs.slice(0, -1)))} disabled={!text} className="h-12 rounded-lg border-2 border-slate-300 bg-white px-4 font-bold disabled:opacity-40">⌫ מחיקה</button>
      </div>
    </details>

    <h2 className="mb-1 mt-6 text-xl font-black">2. לוחצים על האות שרוצים לנקד</h2>
    {cur
      ? <div className="flex flex-wrap items-end gap-1.5 rounded-2xl bg-slate-50 p-3" style={FONT}>
        {cs.map((c, i) => IS_LETTER.test(c.base)
          ? <button key={i} type="button" onClick={() => setPicked(i)} aria-pressed={i === sel} aria-label={'האות ' + c.base} className={'flex h-16 min-w-14 items-center justify-center rounded-xl border-[3px] px-2 text-4xl leading-none ' + (i === sel ? 'border-violet-700 bg-violet-100' : 'border-slate-300 bg-white hover:border-violet-400')}>{c.base + c.marks}</button>
          : <span key={i} className="flex h-16 min-w-4 items-center justify-center text-3xl text-slate-500">{c.base}</span>)}
      </div>
      : <p className="rounded-2xl bg-slate-50 p-4 text-lg text-slate-600">האותיות יופיעו כאן אחרי שתכתבו מילה.</p>}

    <h2 className="mb-1 mt-6 text-xl font-black">3. בוחרים ניקוד{cur ? <span className="font-normal text-slate-600"> לאות {cur.base}</span> : null}</h2>
    <p className="mb-2 text-slate-600">הסימן נכנס לאות המסומנת, והסימון עובר לאות הבאה. לחיצה נוספת על אותו סימן מסירה אותו.</p>
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-7">
      {MARKS.map(m => { const shinDot = m.c === SHIN || m.c === SIN; const on = cur?.marks.includes(m.c); return <button key={m.c} type="button" onClick={() => mark(m.c)} disabled={!cur || (shinDot && cur.base !== 'ש')} aria-pressed={!!on} title={m.name + ' — ' + m.sound} className={KEY + (on ? ' !border-violet-700 !bg-violet-100' : '')} style={FONT}><span className="text-4xl leading-none">{(shinDot ? 'ש' : cur?.base || 'ב') + m.c}</span><small className="font-bold">{m.name}</small></button> })}
      {SPECIAL.map(s => <button key={s.t} type="button" onClick={() => add(s.t)} className={KEY} style={FONT}><span className="text-4xl leading-none">{s.t}</span><small className="font-bold">{s.label}</small></button>)}
    </div>

    <div className="mt-5 flex flex-wrap justify-center gap-2">
      <button type="button" onClick={copy} disabled={!text} className="min-h-14 rounded-xl bg-violet-700 px-8 text-lg font-bold text-white disabled:opacity-40">{copied ? '✅ הועתק — אפשר להדביק' : '📋 העתקת הטקסט'}</button>
      <button type="button" onClick={() => update(strip(text))} disabled={!text} className={BTN}>🧽 הסרת הניקוד</button>
      <button type="button" onClick={() => update('')} disabled={!text} className={BTN}>🗑️ התחלה מחדש</button>
    </div>
    <p className="mt-4 text-center text-slate-700">רוצים לנקד טקסט שלם בלחיצה? <Link to="/tools/nakdan" className="font-bold underline">לנקדן האוטומטי</Link></p>
    <h2 className="mb-3 mt-10 text-2xl font-black">טבלת סימני הניקוד</h2>
    <div className="overflow-x-auto"><table className="w-full text-right text-lg"><thead><tr className="border-b-2"><th className="p-2">הסימן</th><th className="p-2">שם</th><th className="p-2">צליל</th><th className="p-2">דוגמה</th></tr></thead>
      <tbody>{[...MARKS.filter(m => m.c !== 'ׁ' && m.c !== 'ׂ'), ...SPECIAL.filter(s => s.name)].map(m => <tr key={m.name} className="border-b"><td className="p-2 text-3xl">{m.c ? (m.c === 'ּ' ? 'בּ' : 'ב' + m.c) : m.t}</td><td className="p-2 font-bold">{m.name}</td><td className="p-2" dir="ltr">{m.sound}</td><td className="p-2 text-2xl">{m.ex}</td></tr>)}</tbody></table></div>
    <div className="mt-10"><SeoBody paragraphs={['ניקוד הוא סימנים קטנים מתחת לאותיות, מעליהן ובתוכן, שמראים איך הוגים את המילה. בעברית רגילה כותבים בלי ניקוד, אבל בספרי ילדים, בשירה, בתפילה ובלימוד קריאה הניקוד עוזר לקרוא נכון. במקלדת הזאת מוסיפים כל סימן בלחיצה, בלי להתקין שום דבר.', 'איך משתמשים: כותבים מילה, לוחצים על האות שרוצים לנקד, ואז על סימן הניקוד. הסימון עובר לבד לאות הבאה, כך שמנקדים מילה שלמה בלחיצה אחר לחיצה. אפשר להוסיף לאות גם דגש וגם תנועה. בסוף לוחצים ״העתקת הטקסט״ ומדביקים בוורד, בוואטסאפ או בכל מקום אחר. כדי ללמוד לקרוא בניקוד יש באתר עמוד לימוד הניקוד לילדים.']} faq={FAQ} related={[{ label: 'לימוד ניקוד לילדים', href: '/letters/nikud' }, { label: 'אותיות בעברית', href: '/letters' }, { label: 'הכתבה אונליין', href: '/learn/dictation' }]} /></div>
    <p className="mt-6 text-center"><Link to="/letters/nikud" className="underline">לומדים לקרוא בניקוד? לעמוד לימוד הניקוד ←</Link></p>
  </div>
}
const FAQ = [
  { q: 'איך מוסיפים ניקוד לטקסט?', a: 'כותבים מילה, לוחצים על האות שרוצים לנקד ואז על סימן הניקוד. לחיצה נוספת על אותו סימן מסירה אותו, ולחיצה על סימן אחר מחליפה אותו. אפשר להוסיף לאותה אות גם דגש וגם תנועה.' },
  { q: 'יש כאן ניקוד אוטומטי?', a: 'לא — כאן מנקדים ידנית, וכך שולטים בכל סימן. לניקוד אוטומטי של טקסט שלם יש באתר נקדן אוטומטי (/tools/nakdan), ואחריו אפשר לתקן כאן סימן בודד.' },
  { q: 'איך מנקדים במקלדת של המחשב בלי האתר?', a: 'בווינדוס עם מקלדת עברית אפשר להקליד ניקוד בשילוב של Caps Lock ו־Shift עם מקשי המספרים, אבל זה תלוי במקלדת ובהגדרות המחשב וקשה לזכור. כאן פשוט לוחצים על הסימן.' },
  { q: 'הניקוד יישמר כשאעתיק?', a: 'כן. הניקוד הוא חלק מהטקסט (תווים של יוניקוד), ולכן הוא נשמר בהדבקה בוורד, במייל ובוואטסאפ — כל עוד הגופן תומך בניקוד, כמו רוב הגופנים בעברית.' },
]
