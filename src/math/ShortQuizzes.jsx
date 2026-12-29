import { useMemo, useState } from 'react'
import PrintableShell, { Sheet, T, Choice } from '../components/printables/PrintableShell'
import QuickAnswer from '../components/ui/QuickAnswer'
import { Item, Money, Blank, Rule } from '../pages/printables/ShoppingMath'
import { clockSvg, groupsSvg } from './svg'
import { QUIZZES, VERSIONS, QUIZ_FAQ, makeQuiz } from '../data/shortQuizzes'

// /math/tests/grade-2/short-quizzes: one-page quizzes for grade 2, two parallel versions and one answer page.
const PATH = '/math/tests/grade-2/short-quizzes'
const INK = '#1f2937', GREY = '#475569'

// Our own generated markup (numbers only), placed and scaled inside the sheet.
const Art = ({ svg, x, y, k }) => <g transform={`translate(${x} ${y}) scale(${k})`} color={INK} dangerouslySetInnerHTML={{ __html: svg }} />
const Ltr = ({ size = 8, ...p }) => <T size={size} weight={700} {...p} direction="ltr" />
const Num = ({ n, x = 188, y }) => <T x={x} y={y} size={5.5} weight={800} anchor="start">{n}.</T>
const Part = ({ y, children }) => <T x={188} y={y} size={5.6} weight={800} anchor="start">{children}</T>

function AddQuiz({ items }) {
  return items.map((it, i) => {
    const x = i % 2 ? 12 : 104, y = 46 + Math.floor(i / 2) * 43
    return <g key={i}>
      <rect x={x} y={y} width="84" height="38" rx="3" fill="none" stroke="#94a3b8" strokeWidth="0.4" />
      <Num n={i + 1} x={x + 80} y={y + 9} />
      <Ltr x={x + 38} y={y + 13} size={8.5}>{it.expr.replace('= ?', '= ____').replace('?', '____')}</Ltr>
    </g>
  })
}

function WordsQuiz({ items }) {
  return items.map((it, i) => {
    const y = 50 + i * 42.5
    return <g key={i}>
      <Num n={i + 1} y={y} />
      <T x={179} y={y} size={5.3} anchor="start">{it.text}</T>
      <T x={179} y={y + 9} size={5.3} weight={700} anchor="start">{it.question}</T>
      <T x={179} y={y + 20} size={5} anchor="start" fill={GREY}>תרגיל:</T><Blank x={30} y={y + 21} w={130} />
      <T x={179} y={y + 30} size={5} anchor="start" fill={GREY}>תשובה:</T><Blank x={110} y={y + 31} w={50} /><T x={107} y={y + 30} size={5} anchor="start">{it.unit}</T>
      {i < 4 && <Rule y={y + 35} />}
    </g>
  })
}

function ClockQuiz({ items }) {
  const clock = (it, i, y) => {
    const x = 145 - (i % 4) * 45
    return <g key={i}>
      <Num n={i + 1} x={x + 42} y={y + 4} />
      <Art svg={it.kind === 'read' ? clockSvg(it.h, it.m) : clockSvg()} x={x} y={y + 5} k={0.25} />
      {it.kind === 'read' ? <Blank x={x + 6} y={y + 55} w={28} /> : <Ltr x={x + 20} y={y + 56}>{it.text}</Ltr>}
    </g>
  }
  return <>
    <Part y={48}>כותבים מה השעה בכל שעון:</Part>
    {items.slice(0, 4).map((it, i) => clock(it, i, 52))}
    <Part y={126}>מציירים מחוג קצר ומחוג ארוך לפי השעה:</Part>
    {items.slice(4, 8).map((it, i) => clock(it, i + 4, 130))}
    <Part y={206}>כותבים איזו שעה תהיה:</Part>
    {items.slice(8).map((it, i) => <g key={i}>
      <Num n={i + 9} y={222 + i * 18} />
      <T x={176} y={222 + i * 18} size={5.6} anchor="start">השעה עכשיו</T><Ltr x={132} y={222 + i * 18} size={6.5}>{it.start}</Ltr>
      <T x={120} y={222 + i * 18} size={5.6} anchor="start">בעוד {it.add} השעה תהיה</T><Blank x={16} y={223 + i * 18} w={36} />
    </g>)}
  </>
}

function MoneyQuiz({ items }) {
  const answer = y => <><Blank x={18} y={y + 1} w={24} /><T x={14} y={y} size={5}>₪</T></>
  return <>
    <Part y={46}>כמה כסף יש בכל שורה?</Part>
    {items.slice(0, 4).map((it, i) => { const y = 60 + i * 21; return <g key={i}><Num n={i + 1} y={y + 2} /><g transform={`translate(26.6 ${y}) scale(0.85)`}><Money list={it.list} right={179} y={0} /></g>{answer(y + 3)}</g> })}
    <Part y={143}>כמה עולים שני הדברים יחד?</Part>
    {items.slice(4, 7).map((it, i) => { const y = 156 + i * 17; return <g key={i}><Num n={i + 5} y={y + 2} />
      {it.pair.map((p, k) => <g key={p.id}><Item id={p.id} x={160 - k * 66} y={y - 7} size={14} /><T x={157 - k * 66} y={y + 2} size={5.3} anchor="start">{p.name}, {p.price} ₪</T></g>)}
      {answer(y + 2)}</g> })}
    <Part y={208}>כמה עודף מקבלים?</Part>
    {items.slice(7).map((it, i) => { const y = 221 + i * 16; return <g key={i}><Num n={i + 8} y={y + 2} />
      <Item id={it.item.id} x={160} y={y - 6} size={13} /><T x={157} y={y + 2} size={5.3} anchor="start">{it.item.name} עולה {it.item.price} ₪. שילמנו {it.paid} ₪.</T>
      {answer(y + 2)}</g> })}
  </>
}

function TimesQuiz({ items }) {
  const line = (x, y) => <Ltr x={x} y={y} size={7}>____ × ____ = ____</Ltr>
  return <>
    <Part y={46}>כותבים תרגיל כפל מתאים לציור ופותרים:</Part>
    {items.slice(0, 2).map((it, i) => {
      // groupsSvg is up to 5 boxes wide: fit it into its half of the page.
      const w = 8 + it.a * (28 + it.b * 16) - 10, k = Math.min(0.42, 82 / w), x = 104 - i * 92
      return <g key={i}><Num n={i + 1} x={x + 84} y={56} /><Art svg={groupsSvg(it.a, it.b)} x={x + 40 - (w * k) / 2} y={60} k={k} />{line(x + 40, 91)}</g>
    })}
    <Rule y={98} />
    <Part y={108}>כותבים את החיבור כתרגיל כפל ופותרים:</Part>
    {items.slice(2, 4).map((it, i) => <g key={i}><Num n={i + 3} y={121 + i * 15} /><Ltr x={138} y={121 + i * 15} size={6.5}>{it.expr}</Ltr>{line(52, 121 + i * 15)}</g>)}
    <Rule y={144} />
    <Part y={154}>פותרים:</Part>
    {items.slice(4, 8).map((it, i) => { const x = i % 2 ? 12 : 104, y = 169 + Math.floor(i / 2) * 16; return <g key={i}><Num n={i + 5} x={x + 84} y={y} /><Ltr x={x + 40} y={y} size={7.5}>{it.expr.replace('?', '____')}</Ltr></g> })}
    <Rule y={194} />
    {items.slice(8).map((it, i) => <g key={i}><Num n={i + 9} y={207 + i * 27} /><T x={176} y={207 + i * 27} size={5.6} anchor="start">{it.text}</T>
      <T x={176} y={219 + i * 27} size={5} anchor="start" fill={GREY}>תרגיל:</T><Blank x={84} y={220 + i * 27} w={72} /><T x={76} y={219 + i * 27} size={5} anchor="start" fill={GREY}>תשובה:</T><Blank x={22} y={220 + i * 27} w={34} /></g>)}
  </>
}

const BODY = { add: AddQuiz, words: WordsQuiz, clock: ClockQuiz, money: MoneyQuiz, times: TimesQuiz }

function QuizSheet({ quiz }) {
  const info = QUIZZES.find(q => q.id === quiz.id), Body = BODY[quiz.id], v = VERSIONS[quiz.version]
  return <Sheet label={`מבדק בחשבון לכיתה ב׳: ${info.title}, גרסה ${v}׳`}>
    <T x={188} y={12} size={5} anchor="start">שם: ____________________</T>
    <T x={98} y={12} size={5} anchor="start">תאריך: __________</T>
    <T x={46} y={12} size={5} anchor="start">ציון: ____ / 100</T>
    <T x={100} y={26} size={10} weight={900}>מבדק: {info.title}</T>
    <T x={100} y={35} size={5} fill={GREY}>כיתה ב׳ · גרסה {v}׳ · {info.points} נקודות לכל שאלה</T>
    <Body items={quiz.items} />
  </Sheet>
}

// One page for everything printed: a band per topic, version א on the right and version ב on the left.
function AnswerSheet({ quizzes }) {
  const topics = QUIZZES.filter(t => quizzes.some(q => q.id === t.id))
  return <Sheet label="דף תשובות">
    <T x={100} y={15} size={9} weight={900}>דף תשובות</T>
    {topics.map((t, row) => {
      const y = 22 + row * 49
      return <g key={t.id}>
        <rect x="8" y={y} width="184" height="46" rx="3" fill="#f8fafc" stroke={INK} strokeWidth="0.4" />
        <T x={100} y={y + 7} size={5.2} weight={800}>{t.title}</T>
        {quizzes.filter(q => q.id === t.id).map(q => {
          const right = q.version ? 97 : 188, per = Math.ceil(q.items.length / 2)
          return <g key={q.version}>
            <T x={q.version ? 12 : 188} y={y + 7} size={4.8} weight={800} anchor={q.version ? 'end' : 'start'}>גרסה {VERSIONS[q.version]}׳</T>
            {q.items.map((it, i) => {
              const x = t.id === 'words' ? right : right - Math.floor(i / per) * 44, line = t.id === 'words' ? i : i % per
              return <g key={i}><T x={x} y={y + 14 + line * 6.8} size={4.4} anchor="start">{i + 1}.</T>
                {t.id === 'words' ? <><T x={x - 7} y={y + 14 + line * 6.8} size={4.4} weight={700} anchor="start">{it.answer}</T><Ltr x={x - 50} y={y + 14 + line * 6.8} size={4.4} fill={GREY}>{it.exercise}</Ltr></>
                  : /[א-ת₪]/.test(it.answer) ? <T x={x - 7} y={y + 14 + line * 6.8} size={4.4} weight={700} anchor="start">{it.answer}</T>
                    : <Ltr x={x - 7} y={y + 14 + line * 6.8} size={4.4} anchor="end">{it.answer}</Ltr>}</g>
            })}
          </g>
        })}
      </g>
    })}
  </Sheet>
}

const RELATED = [
  { label: 'מבחן בחשבון לכיתה ב׳', href: '/math/tests/grade-2' },
  { label: 'מבחן אמצע שנה בחשבון לכיתה ב׳', href: '/math/tests/grade-2/mid-year' },
  { label: 'תרגילי חשבון לכיתה ב׳', href: '/math/grade-2' },
  { label: 'שאלות מילוליות לכיתה ב׳', href: '/math/word-problems/grade-2' },
  { label: 'דפי עבודה בכסף', href: '/printables/money-worksheets' },
]

export default function ShortQuizzes() {
  const [topic, setTopic] = useState('all')
  const [version, setVersion] = useState('both')
  const [seed, setSeed] = useState(1) // fixed first set, so the prerendered page matches the browser
  const refresh = () => setSeed(1 + Math.floor(Math.random() * 1e6))
  const pages = useMemo(() => {
    const quizzes = QUIZZES.filter(q => topic === 'all' || q.id === topic)
      .flatMap(q => (version === 'both' ? [0, 1] : [version]).map(v => makeQuiz(q.id, v, seed)))
    return [...quizzes.map(q => ({ key: `${q.id}-${q.version}`, svg: <QuizSheet quiz={q} /> })), { key: 'answers', svg: <AnswerSheet quizzes={quizzes} /> }]
  }, [topic, version, seed])

  return <PrintableShell path={PATH} emoji="📝" h1="מבדקים קצרים בחשבון לכיתה ב׳" previewAll
    seoTitle="מבדקים בחשבון לכיתה ב׳ להדפסה: עמוד אחד לנושא, עם תשובות"
    description="מבדקים קצרים בחשבון לכיתה ב׳ להדפסה: חיבור וחיסור עד 100, בעיות מילוליות, שעון, כסף וכפל. עמוד אחד לכל נושא, שתי גרסאות ודף תשובות. חינם."
    sub="עמוד אחד לכל נושא, שתי גרסאות ודף תשובות"
    crumbs={[{ label: 'חשבון לכיתה ב׳', href: '/math/grade-2' }]}
    lead={<QuickAnswer q="מה יש במבדקים?" a="חמישה מבדקים בחשבון לכיתה ב׳, כל אחד בעמוד אחד ושווה 100 נקודות. לכל מבדק יש גרסה א׳ וגרסה ב׳ באותה רמה, ודף תשובות. בוחרים נושא ומדפיסים." updated="2026-12-29"
      rows={[['חיבור וחיסור', 'עד 100, כולל מספר חסר'], ['בעיות מילוליות', '5 סיפורים, האחרון בשני שלבים'], ['שעון', 'שעות שלמות וחצאי שעות: קוראים ומציירים מחוגים'], ['כסף', 'סופרים, מחברים מחירים ומחשבים עודף'], ['כפל', 'קבוצות שוות, חיבור חוזר ולוחות 2, 4, 5 ו־10']]} />}
    controls={<>
      <p className="text-center font-bold">נושא</p>
      <Choice label="נושא" value={topic} onChange={setTopic} options={[['all', 'כל הנושאים'], ...QUIZZES.map(q => [q.id, `${q.emoji} ${q.title}`])]} />
      <p className="text-center font-bold">גרסה</p>
      <Choice label="גרסה" value={version} onChange={setVersion} options={[['both', 'שתי הגרסאות'], [0, 'גרסה א׳'], [1, 'גרסה ב׳']]} />
      <div className="text-center"><button type="button" onClick={refresh} className="min-h-[44px] wobbly-sm border-2 border-[var(--border)] bg-white px-5 py-2 font-bold">🎲 מספרים חדשים</button></div>
    </>}
    pages={pages} copies={false} printTitle="מבדקים בחשבון, כיתה ב׳" onRefresh={refresh}
    paragraphs={[
      'מבדק קצר בסוף נושא מראה מהר מה הילד כבר יודע ומה עוד צריך לתרגל. לכן כל מבדק כאן בודק נושא אחד בלבד ונכנס בעמוד אחד. במבדק החיבור והחיסור השאלות הראשונות בלי המרה, ואחריהן באים תרגילים עם המרה ועם פריטה, ובסוף שני תרגילים שבהם חסר מספר.',
      'במבדק הבעיות המילוליות יש חמישה סוגים של סיפורים: מוסיפים, מורידים, משווים, משלימים ופותרים בשני שלבים. ליד כל בעיה יש מקום לתרגיל ומקום לתשובה, וכך רואים אם הילד בחר בפעולה הנכונה וטעה בחישוב, או שלא הבין את הסיפור.',
      'אחרי הבדיקה כדאי להסתכל איפה הטעויות חוזרות ולתרגל רק את החלק הזה. אחרי כמה ימים נותנים את הגרסה השנייה ורואים אם יש שיפור. סדר הנושאים משתנה בין ספרי הלימוד, אז אם הכיתה עוד לא למדה כפל, פשוט מדלגים על המבדק הזה.',
    ]} faq={QUIZ_FAQ} related={RELATED} />
}
