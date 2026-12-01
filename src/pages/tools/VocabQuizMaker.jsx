import { useEffect, useMemo, useState } from 'react'
import PrintableShell, { Sheet, Choice, Field } from '../../components/printables/PrintableShell'
import { VOCAB_BANDS, VOCAB_GRADES, bandOfGrade, vocabGrade } from '../../data/englishVocab'
import { GROUP_WORDS, buildQuiz, maxGroups, parseWordLines, withMeanings, wrapText } from '../../utils/vocabQuiz'

// /tools/vocab-quiz-maker — an English vocabulary matching quiz for the class, in the format teachers use
// for the word bands: groups of six words and three definitions (3 + 3 + 4 points). The words come from the
// site's own grade lists (English word, Hebrew meaning) or from the teacher's list; a bare word gets its
// meaning from the site's English–Hebrew dictionary. Versions A/B/C shuffle the same words differently.
const DICT_FILES = import.meta.glob('../../data/dictionary/en-he-*.js')
const GRADE_NAMES = ['', 'א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ז׳', 'ח׳', 'ט׳', 'י׳', 'י״א', 'י״ב']
const HEBREW = /[֐-׿]/
const L = 14, R = 186, MID = 80, GROUP_H = 61, ROW = 7

// Left-to-right text for the sheet (the shared helper is right-to-left).
const E = ({ x, y, size = 4, weight = 400, anchor = 'start', fill = '#111', children }) =>
  <text x={x} y={y} fontSize={size} fontWeight={weight} textAnchor={anchor} fill={fill} direction="ltr" style={{ unicodeBidi: 'plaintext' }}>{children}</text>

function Group({ g, n, y }) {
  const top = y + 8, bodyTop = top + ROW, bodyH = ROW * GROUP_WORDS, cell = bodyH / 3
  return <g>
    <E x={L} y={y + 5} size={5.2} weight={800}>{`Group ${n} - 10 points`}</E>
    <rect x={L} y={top} width={R - L} height={ROW + bodyH} fill="none" stroke="#444" strokeWidth={0.4} />
    <rect x={L} y={top} width={R - L} height={ROW} fill="#eee" stroke="#444" strokeWidth={0.4} />
    <line x1={MID} x2={MID} y1={top} y2={bodyTop + bodyH} stroke="#444" strokeWidth={0.4} />
    <E x={L + 3} y={top + 4.8} size={3.8} weight={700}>Words / phrases</E>
    <E x={MID + 3} y={top + 4.8} size={3.8} weight={700}>Definitions</E>
    {g.options.map((w, i) => <E key={i} x={L + 4} y={bodyTop + i * ROW + 5} size={4.2}>{`${i + 1}. ${w}`}</E>)}
    {g.items.map((it, i) => {
      const cy = bodyTop + i * cell, heb = HEBREW.test(it.def), lines = wrapText(it.def, heb ? 40 : 36, 2), first = cy + (lines.length > 1 ? 5.6 : 8)
      return <g key={i}>
        {i > 0 && <line x1={MID} x2={R} y1={cy} y2={cy} stroke="#bbb" strokeWidth={0.3} />}
        <line x1={MID + 4} x2={MID + 16} y1={cy + 9} y2={cy + 9} stroke="#111" strokeWidth={0.4} />
        {lines.map((t, k) => heb
          ? <text key={k} x={R - 22} y={first + k * 4.8} fontSize={4} textAnchor="start" direction="rtl" fill="#111">{t}</text>
          : <E key={k} x={MID + 19} y={first + k * 4.8} size={3.8}>{t}</E>)}
        <E x={R - 3} y={cy + 8} size={3.3} weight={700} anchor="end">{`(${it.points} points)`}</E>
      </g>
    })}
  </g>
}

function QuizPage({ groups, from, first, head, total }) {
  const start = first ? 62 : 14
  return <Sheet label={`${head.title} — page`}>
    {first && <g>
      <E x={L} y={18} size={8} weight={800}>{head.title}</E>
      {head.sub && <E x={L} y={25} size={4.4} weight={700} fill="#333">{head.sub}</E>}
      <E x={L} y={34} size={4.2} weight={700}>Name: ____________________    Class: ________    Date: ____________</E>
      <E x={L} y={41} size={4.2} weight={700}>{`Score: ______ / ${total}`}</E>
      <E x={L} y={49} size={3.6}>Match the THREE definitions in each group with the correct words or phrases on the left.</E>
      <E x={L} y={54} size={3.6}>Write the number (1-6) on each line. Use each word at most once per group. Three words are not used.</E>
    </g>}
    {groups.map((g, i) => <Group key={i} g={g} n={from + i + 1} y={start + i * GROUP_H} />)}
  </Sheet>
}

function KeyPage({ quiz, head }) {
  return <Sheet label="Answer key">
    <E x={L} y={18} size={7} weight={800}>{`Answer Key — ${head.title}`}</E>
    {head.sub && <E x={L} y={25} size={4.2} fill="#333">{head.sub}</E>}
    {quiz.groups.map((g, i) => <g key={i}>
      <E x={L} y={38 + i * 11} size={4.4} weight={800}>{`Group ${i + 1}:`}</E>
      <E x={L + 24} y={38 + i * 11} size={4.2}>{g.items.map(it => `${it.answer} (${g.options[it.answer - 1]})`).join('   ·   ')}</E>
    </g>)}
  </Sheet>
}

export default function VocabQuizMaker() {
  const [source, setSource] = useState('site')
  const [grade, setGrade] = useState(10), [units, setUnits] = useState([])
  const [mine, setMine] = useState('')
  const [count, setCount] = useState(10), [version, setVersion] = useState('A'), [key, setKey] = useState('yes')
  const [title, setTitle] = useState(''), [sub, setSub] = useState('')
  const [dict, setDict] = useState(null)

  const g = vocabGrade(grade) || VOCAB_GRADES[0]
  const parsed = useMemo(() => parseWordLines(mine), [mine])
  const needDict = source === 'mine' && parsed.some(e => !e.def)
  useEffect(() => {
    if (!needDict || dict) return
    let live = true
    Promise.all(Object.values(DICT_FILES).map(f => f().then(m => m.default || {}).catch(() => ({}))))
      .then(all => { if (live) setDict(Object.assign({}, ...all)) })
    return () => { live = false }
  }, [needDict, dict])

  const { entries, missing } = useMemo(() => {
    if (source === 'site') return { entries: g.units.filter(u => !units.length || units.includes(u.slug)).flatMap(u => u.words.map(([word, def]) => ({ word, def }))), missing: [] }
    const { ready, missing } = withMeanings(parsed, dict || {})
    return { entries: ready, missing: needDict && !dict ? [] : missing }
  }, [source, g, units, parsed, dict, needDict])

  const quiz = useMemo(() => buildQuiz(entries, { groups: count, seed: version }), [entries, count, version])
  const band = VOCAB_BANDS[bandOfGrade(g.n)]
  const head = {
    title: title.trim() || `English Vocabulary Quiz - Version ${version}`,
    sub: sub.trim() || (source === 'site' ? `Grade ${g.n} | ${band.en}` : ''),
  }
  const total = quiz.groups.length * 10
  const pages = []
  if (quiz.groups.length) {
    for (let from = 0, first = true; from < quiz.groups.length; first = false) {
      const take = first ? 3 : 4
      pages.push({ key: `p${from}`, svg: <QuizPage groups={quiz.groups.slice(from, from + take)} from={from} first={first} head={head} total={total} /> })
      from += take
    }
    if (key === 'yes') pages.push({ key: 'key', svg: <KeyPage quiz={quiz} head={head} /> })
  } else pages.push({ key: 'empty', svg: <Sheet label="מבחן ריק"><text x={100} y={120} fontSize={7} textAnchor="middle" direction="rtl">צריך לפחות 6 מילים עם פירוש כדי לבנות מבחן</text></Sheet> })

  const toggleUnit = slug => setUnits(u => (u.includes(slug) ? u.filter(x => x !== slug) : [...u, slug]))
  const chip = on => `min-h-[40px] rounded-full border-2 border-[var(--border)] px-3 py-1 font-bold ${on ? 'bg-[var(--yellow)]' : 'bg-white'}`
  const possible = maxGroups(quiz.words)

  return (
    <PrintableShell
      path="/tools/vocab-quiz-maker" emoji="🔤" h1="מחולל מבחן אוצר מילים באנגלית"
      seoTitle="מחולל מבחן אוצר מילים באנגלית — התאמת מילים להגדרות, להדפסה"
      description="בונים מבחן אוצר מילים באנגלית בדקה: קבוצות של 6 מילים ו-3 הגדרות, ניקוד מוכן ומפתח תשובות. מרשימות המילים לפי כיתה או מהרשימה של המורה, בגרסאות א׳, ב׳ ו-ג׳. להדפסה בחינם."
      sub="6 מילים, 3 הגדרות בכל קבוצה — כמו במבחני הרשימות, עם מפתח תשובות"
      crumbs={[{ label: 'מחוללים', href: '/create' }]}
      controls={<>
        <Choice label="מאיפה המילים" value={source} onChange={setSource} options={[['site', '📚 רשימות לפי כיתה'], ['mine', '✍️ הרשימה שלי']]} />
        {source === 'site' ? <>
          <label className="mx-auto block max-w-xs text-center font-bold">כיתה
            <select value={grade} onChange={e => { setGrade(Number(e.target.value)); setUnits([]) }} className="mt-1 block min-h-[44px] w-full rounded-xl border-2 border-[var(--border)] bg-white px-3 font-normal">
              {VOCAB_GRADES.map(x => <option key={x.n} value={x.n}>כיתה {GRADE_NAMES[x.n]} · {VOCAB_BANDS[bandOfGrade(x.n)].en}</option>)}
            </select>
          </label>
          <div role="group" aria-label="נושאים" className="flex flex-wrap justify-center gap-1.5">
            <button type="button" aria-pressed={!units.length} onClick={() => setUnits([])} className={chip(!units.length)}>כל הנושאים</button>
            {g.units.map(u => <button key={u.slug} type="button" aria-pressed={units.includes(u.slug)} onClick={() => toggleUnit(u.slug)} className={chip(units.includes(u.slug))}><span aria-hidden="true">{u.emoji} </span>{u.title}</button>)}
          </div>
          <p className="text-center text-sm text-slate-600">ההגדרות במבחן הן הפירוש בעברית של כל מילה. רוצים הגדרות באנגלית? עברו ל"הרשימה שלי" וכתבו אותן.</p>
        </> : <>
          <label className="mx-auto block max-w-xl text-right font-bold">מילה בכל שורה. אפשר להוסיף הגדרה אחרי מקף
            <textarea value={mine} onChange={e => setMine(e.target.value)} rows={8} dir="ltr" maxLength={20000}
              placeholder={'seldom - not often\nfocus on - to give your attention to something\nfeedback\npurpose'}
              className="mt-1 block w-full rounded-xl border-2 border-[var(--border)] bg-white p-3 font-normal" />
          </label>
          <p className="mx-auto max-w-xl text-center text-sm text-slate-600">מילה בלי הגדרה מקבלת את הפירוש בעברית מהמילון של האתר. אפשר להדביק רשימה מוורד או מאקסל (מילה והגדרה בשתי עמודות).</p>
          {missing.length > 0 && <p role="status" className="mx-auto max-w-xl rounded-xl bg-amber-50 p-2 text-center text-sm font-bold text-amber-900">לא מצאנו פירוש ל-{missing.length} מילים, והן לא נכנסו למבחן: <bdi dir="ltr">{missing.slice(0, 12).join(', ')}{missing.length > 12 ? '…' : ''}</bdi>. הוסיפו להן הגדרה אחרי מקף.</p>}
        </>}
        <Choice label="כמה קבוצות" value={count} onChange={setCount} options={[[5, '5 קבוצות (50 נקודות)'], [10, '10 קבוצות (100 נקודות)']]} />
        {quiz.groups.length < count && <p role="status" className="text-center text-sm font-bold text-amber-900">{possible ? `יש ${quiz.words} מילים, וזה מספיק ל-${quiz.groups.length} קבוצות. למבחן של ${count} קבוצות צריך לפחות ${count * 3} מילים.` : 'צריך לפחות 6 מילים עם פירוש.'}</p>}
        <Choice label="גרסה" value={version} onChange={setVersion} options={[['A', 'גרסה A'], ['B', 'גרסה B'], ['C', 'גרסה C']]} />
        <Choice label="מפתח תשובות" value={key} onChange={setKey} options={[['yes', '✅ עם דף תשובות'], ['no', 'בלי']]} />
        <div className="mx-auto grid max-w-xl gap-2 sm:grid-cols-2">
          <Field label="כותרת (לא חובה)" value={title} onChange={setTitle} maxLength={48} placeholder="English Vocabulary Quiz - List A" />
          <Field label="שורה שנייה (לא חובה)" value={sub} onChange={setSub} maxLength={60} placeholder="Grade 10 | 5-Unit English | Band 3" />
        </div>
      </>}
      pages={pages} printTitle={head.title}
      paragraphs={[
        'מחולל מבחן אוצר מילים באנגלית בפורמט ההתאמה שמורים מכירים מרשימות המילים: בכל קבוצה שש מילים או צירופים ושלוש הגדרות. התלמיד כותב ליד כל הגדרה את מספר המילה המתאימה, ושלוש מילים נשארות בלי שימוש. הניקוד בכל קבוצה הוא 3, 3 ו-4 נקודות, כך שעשר קבוצות הן מבחן של 100.',
        'המילים מגיעות מרשימות אוצר המילים של האתר לפי כיתה, מכיתה א׳ ועד י״ב, או מרשימה שהמורה מדביקה. ברשימה אישית אפשר לכתוב הגדרה באנגלית לכל מילה, ואם משאירים מילה בלי הגדרה היא מקבלת פירוש בעברית מהמילון של האתר.',
        'גרסאות A, B ו-C משתמשות באותן מילים בסדר אחר ובקבוצות אחרות, כך שאפשר לחלק שתי גרסאות לשכנים בשולחן. דף התשובות מודפס כעמוד אחרון, עם מספר התשובה והמילה עצמה לכל הגדרה.',
      ]}
      faq={[
        { q: 'כמה מילים צריך כדי לבנות מבחן?', a: 'לקבוצה אחת צריך 6 מילים. למבחן מלא של 10 קבוצות צריך לפחות 30 מילים, ועדיף 60 כדי שאף מילה לא תחזור בין הקבוצות.' },
        { q: 'ההגדרות בעברית או באנגלית?', a: 'ברשימות לפי כיתה ההגדרה היא הפירוש בעברית. כדי לקבל הגדרות באנגלית בוחרים "הרשימה שלי" וכותבים בכל שורה מילה, מקף והגדרה באנגלית.' },
        { q: 'אפשר להכין שתי גרסאות לאותה כיתה?', a: 'כן. בוחרים גרסה A ומדפיסים, ואז גרסה B ומדפיסים שוב. המילים זהות, אבל הקבוצות והסדר שונים, ולכל גרסה יש דף תשובות משלה.' },
        { q: 'האם המבחן מבוסס על הרשימות הרשמיות של משרד החינוך?', a: 'הרשימות לפי כיתה הן רשימות אוצר המילים של האתר, שמסודרות לפי רמות תוכנית הלימודים. כדי להיבחן על רשימה מסוימת של בית הספר, מדביקים אותה ב"הרשימה שלי".' },
      ]}
      related={[{ label: 'אוצר מילים באנגלית לפי כיתה', href: '/learn/english' }, { label: 'אנסין לכל כיתה', href: '/unseen' }, { label: 'מילון אנגלי־עברי לתלמידים', href: '/dictionary' }, { label: 'מחולל תשבצים', href: '/tools/crossword-maker' }]}
    />
  )
}
