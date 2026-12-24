import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { buildTest, KIND_NAMES } from '../../utils/iqTest'
import { SCORE_ROWS, percentBelow, oneIn, percentText } from '../../utils/iqScale'

// Under the test on /iq-test: solved examples, what a score means, a small calculator and which test fits whom.
// The questions and their explanations come from the test's own generator; the shares come from the normal curve.
const PICKS = [['series', 3], ['matrix', 3], ['rotation', 1], ['analogy', 4], ['order', 1]] // type and level
const PAPER = buildTest('ug-examples')
export const SAMPLES = PICKS.map(([kind, level]) => PAPER.find(q => q.kind === kind && q.level === level))
const card = 'rounded-2xl border-2 border-slate-800 bg-white p-4 text-slate-900'
const cell = 'border border-slate-300 px-3 py-2'

function Sample({ q, n, Stem, Option }) {
  const [choice, setChoice] = useState(null)
  const done = choice !== null, ok = choice === q.answer
  return <li className={card}>
    <h3 className="text-lg font-black">{n}. {KIND_NAMES[q.kind]}</h3>
    <p className="mb-3 mt-1">{q.prompt}</p>
    <Stem q={q} />
    <div className="mt-4 flex flex-wrap justify-center gap-2" role="group" aria-label={`תשובות לדוגמה ${n}`}>
      {q.options.map((o, i) => <button key={i} type="button" onClick={() => setChoice(i)} aria-pressed={choice === i} aria-label={`דוגמה ${n}, תשובה ${i + 1}`}
        className={`flex min-h-14 min-w-14 items-center justify-center rounded-xl border-2 p-1 ${done && i === q.answer ? 'border-green-700 bg-green-50' : choice === i ? 'border-red-600 bg-red-50' : 'border-slate-800 bg-white hover:bg-amber-100'}`}><Option q={q} value={o} /></button>)}
    </div>
    <p role="status" className="mt-2 min-h-6 text-center font-bold">{done ? (ok ? '✅ נכון!' : '❌ לא הפעם. התשובה הנכונה מסומנת בירוק.') : ''}</p>
    <details open={done || undefined} className="mt-1 rounded-xl bg-amber-50 px-3 py-2"><summary className="cursor-pointer font-bold">איך פותרים?</summary><p className="mt-1">{q.why}</p><p className="mt-2 flex items-center gap-2 font-bold">התשובה הנכונה: <span className="inline-flex min-h-12 items-center rounded-xl border-2 border-green-700 bg-white p-1"><Option q={q} value={q.options[q.answer]} /></span></p></details>
  </li>
}

function ScoreCalculator() {
  const id = useId()
  const [text, setText] = useState('115')
  const iq = Number(text), valid = text !== '' && iq >= 55 && iq <= 145
  return <div className={`${card} mt-4`}>
    <label htmlFor={id} className="font-black">רוצים לבדוק ציון מסוים?</label>
    <p className="mt-2 flex flex-wrap items-center gap-3">
      <input id={id} type="number" inputMode="numeric" min="55" max="145" value={text} onChange={e => setText(e.target.value)} className="w-24 rounded-xl border-2 border-slate-800 bg-white px-3 py-2 text-center text-2xl font-black" />
      <span role="status" className="min-w-0 flex-1 font-bold">{!valid ? 'כתבו מספר בין 55 ל־145.'
        : `ציון ${iq} גבוה מהציון של ${percentText(percentBelow(iq))} מהאנשים.${iq > 100 ? ` בערך אחד מכל ${oneIn(iq).toLocaleString('he-IL')} מגיע אליו או עובר אותו.` : ''}`}</span>
    </p>
  </div>
}

export default function IqGuide({ Stem, Option }) {
  return <div className="mx-auto mt-10 max-w-xl leading-relaxed">
    <section aria-labelledby="iq-samples-h">
      <h2 id="iq-samples-h" className="text-2xl font-black">דוגמאות לשאלות ממבחן IQ, עם פתרון</h2>
      <p className="mb-4 mt-1">חמש שאלות מחמישה סוגים, בלי שעון ובלי ציון. לוחצים על תשובה ורואים מיד אם צדקתם ומה הכלל.</p>
      <ol className="list-none space-y-4 p-0">{SAMPLES.map((q, i) => <Sample key={q.kind} q={q} n={i + 1} Stem={Stem} Option={Option} />)}</ol>
    </section>

    <section aria-labelledby="iq-scale-h" className="mt-10">
      <h2 id="iq-scale-h" className="text-2xl font-black">מה נחשב ציון IQ טוב? טבלת ציונים</h2>
      <p className="mb-3 mt-1">הממוצע הוא 100. בערך שני אנשים מכל שלושה מקבלים בין 85 ל־115, ולכן רוב מי שמסביבכם נמצא שם.</p>
      <table className="w-full border-collapse bg-white text-right text-slate-900">
        <thead><tr className="bg-amber-100"><th scope="col" className={cell}>ציון</th><th scope="col" className={cell}>מה זה אומר</th><th scope="col" className={cell}>כמה אנשים</th></tr></thead>
        <tbody>{SCORE_ROWS.map(r => <tr key={r.range}><th scope="row" className={cell}>{/^\d+–/.test(r.range) ? <bdi dir="ltr">{r.range}</bdi> : r.range}</th><td className={cell}>{r.label}</td><td className={cell}>{percentText(r.share)}</td></tr>)}</tbody>
      </table>
      <p className="mt-2 text-sm">האחוזים מחושבים לפי עקומת הפעמון, עם ממוצע 100 וסטיית תקן 15, הסולם המקובל ברוב המבחנים. יש מבחנים עם סולם אחר, ולכן לא משווים מספרים בין מבחנים שונים בלי לבדוק את הסולם.</p>
      <ScoreCalculator />
    </section>

    <section aria-labelledby="iq-how-h" className="mt-10">
      <h2 id="iq-how-h" className="text-2xl font-black">שלושה דברים שכדאי לדעת לפני שמתחילים</h2>
      <ul className="mt-2 list-disc space-y-2 ps-6">
        <li><b>יש בערך 40 שניות לשאלה.</b> 25 שאלות ב־17 דקות. נתקעתם יותר מדקה? בחרו את התשובה הסבירה ביותר והמשיכו.</li>
        <li><b>עדיף לנחש מאשר לדלג.</b> דילוג נחשב טעות. קודם פוסלים את מה שבטוח לא מתאים, ואז מנחשים בין מה שנשאר.</li>
        <li><b>השאלות נעשות קשות? זה סימן טוב.</b> אחרי תשובה נכונה השאלה הבאה בדרך כלל קשה יותר, ושאלות קשות מעלות את הציון יותר.</li>
      </ul>
    </section>

    <section aria-labelledby="iq-which-h" className="mt-10">
      <h2 id="iq-which-h" className="text-2xl font-black">איזה מבחן מתאים לכם?</h2>
      <ul className="mt-2 space-y-2">
        <li>🧠 <b>נוער ומבוגרים:</b> המבחן שבעמוד הזה, עם שעון.</li>
        <li>✨ <b>לא אוהבים לחץ של זמן:</b> <Link to="/iq-test/quest" className="font-bold underline">מסע ה־IQ של בוגה</Link>, אותו סוג של שאלות בלי שעון.</li>
        <li>💡 <b>ילדים בבית הספר היסודי:</b> <Link to="/learn/gifted-test" className="font-bold underline">תרגול למבחן מחוננים לפי כיתה</Link>, עם פתרונות.</li>
        <li>☕ <b>רק רוצים חידה טובה:</b> <Link to="/riddles/adults" className="font-bold underline">חידות למבוגרים</Link> או <Link to="/logic-puzzles" className="font-bold underline">תשבצי היגיון</Link>.</li>
      </ul>
    </section>
  </div>
}
