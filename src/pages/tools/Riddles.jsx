import { useEffect, useMemo, useState, useCallback, useRef } from 'react'
import { Link } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import IqWarmup from '../../components/ui/IqWarmup'
import SeoBody, { faqSchema } from '../../components/ui/SeoBody'
import WobblyCard from '../../components/ui/WobblyCard'
import WobblyButton from '../../components/ui/WobblyButton'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import Badge from '../../components/ui/Badge'
import SpeakButton from '../../components/ui/SpeakButton'
import { AUDIENCES, DIFFICULTIES, QUESTION_TOPICS, getQuestions, pickNextQuestion } from '../../data/questionBankExpanded'

const HISTORY_LIMIT = 12

const RIDDLES_FAQ = [
  { q: 'לאיזה גיל מתאימות החידות?', a: 'בוחרים למעלה למי החידה: לילדים, לנוער או למבוגרים, ואז רמת קושי קלה, בינונית או קשה. לגן ולכיתות א׳–ב׳ כדאי להתחיל בחידות הקלות או בדף חידות לגן.' },
  { q: 'איך מקבלים את התשובה?', a: 'קודם מנסים לבד. אם נתקעים לוחצים על "רמז", ורק אחר כך חושפים את התשובה. המונה סופר כמה חידות ידעתם בלי עזרה.' },
  { q: 'אפשר לשחק בחידות בקבוצה?', a: 'כן. מחלקים לשתי קבוצות, קוראים חידה בקול, ותשובה נכונה שווה נקודה — ובלי רמז שתי נקודות. זה עובד טוב בכיתה, במסיבה ובנסיעה.' },
]
const RIDDLES_BODY = [
  'חידות לילדים עם תשובות הן דרך קלה להפעיל את הראש בלי מסך מיותר: קוראים חידה, חושבים ביחד ומנסים לנחש. כאן החידות מגיעות אחת אחרי השנייה לפי הגיל, הנושא ורמת הקושי שבחרתם, ולכל חידה יש רמז ותשובה.',
  'מי שמעדיף רשימה מוכנה ימצא דפי חידות לפי נושא: חידות קלות לילדים, חידות לגן, חידות היגיון, חידות חשבון, חידות "מה אני?" וחידות קשות לנוער — כל אחד עם 12 חידות ותשובות מוסתרות.',
]

// "רמה" is feminine: "ברמה קלה", not "רמה קל".
const LEVEL_TEXT = { easy: 'חידות ברמה קלה', medium: 'חידות ברמה בינונית', hard: 'חידות ברמה קשה' }

export default function Riddles() {
  const [audience, setAudience] = useState('kids')
  const [difficulty, setDifficulty] = useState('easy')
  const [topic, setTopic] = useState('all')
  const [current, setCurrent] = useState(null)
  const seenIds = useRef([])
  const riddleTop = useRef(null)
  const [showAnswer, setShowAnswer] = useState(false)
  const [showHint, setShowHint] = useState(false)
  const [score, setScore] = useState({ correct: 0, total: 0 })

  const [knewIt, setKnewIt] = useState(false)

  // Riddles only (trivia facts such as "מהו התפקיד של ה-DNA?" stay in the trivia game). When the exact
  // filter has fewer than MIN_POOL riddles, widen step by step — nearby difficulty, then nearby audience,
  // then any topic — and tell the player what was added.
  const { questions, widenedWith } = useMemo(() => {
    const MIN_POOL = 6
    const get = (f) => getQuestions({ type: 'riddle', ...f }).filter((item) => item.type === 'riddle')
    const order = (list, id) => {
      const at = list.findIndex((item) => item.id === id)
      return list.filter((item) => item.id !== id).sort((a, b) => Math.abs(list.indexOf(a) - at) - Math.abs(list.indexOf(b) - at))
    }
    let pool = get({ topic, audience, difficulty })
    const added = []
    const add = (items, label) => {
      const ids = new Set(pool.map((q) => q.id))
      const fresh = items.filter((q) => !ids.has(q.id))
      if (fresh.length) { pool = [...pool, ...fresh]; added.push(label) }
    }
    for (const d of order(DIFFICULTIES, difficulty)) if (pool.length < MIN_POOL) add(get({ topic, audience, difficulty: d.id }), LEVEL_TEXT[d.id] || `חידות ברמה ${d.label}`)
    for (const a of order(AUDIENCES, audience)) if (pool.length < MIN_POOL) add(get({ topic, audience: a.id, difficulty: 'all' }), `חידות ל${a.label}`)
    // A chosen topic is never mixed with other topics — other topics only when it has no riddles at all.
    if (!pool.length && topic !== 'all') add(get({ topic: 'all', audience, difficulty: 'all' }), 'נושאים נוספים')
    return { questions: pool, widenedWith: added }
  }, [topic, audience, difficulty])

  const resetReveal = () => {
    setShowAnswer(false)
    setShowHint(false)
    setKnewIt(false)
  }

  // Riddles of exactly the chosen audience + level come first; the widened extras only after them.
  const isExactLevel = useCallback((q) => q.audience === audience && q.difficulty === difficulty && (topic === 'all' || q.topic === topic), [audience, difficulty, topic])

  const chooseQuestion = useCallback((resetHistory = false) => {
    resetReveal()

    const history = resetHistory ? [] : seenIds.current
    const nextQuestion = pickNextQuestion(questions, history, isExactLevel)
    setCurrent(nextQuestion)

    seenIds.current = nextQuestion ? [nextQuestion.id, ...history.filter((id) => id !== nextQuestion.id)].slice(0, HISTORY_LIMIT) : []
  }, [questions, isExactLevel])

  useEffect(() => {
    chooseQuestion(true)
  }, [chooseQuestion])

  const updateFilter = (setter, value) => {
    setter(value)
    setScore({ correct: 0, total: 0 })
  }

  // Topic and level sit under the riddle, so a choice there brings the new riddle back into view.
  const chooseBelow = (setter, value) => {
    updateFilter(setter, value)
    riddleTop.current?.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }

  // "ידעתי!" counts the point and shows the answer, so the kids can check they really knew it.
  const guessedRight = () => {
    setScore((s) => ({ correct: s.correct + 1, total: s.total + 1 }))
    setKnewIt(true)
    setShowAnswer(true)
  }

  const guessedWrong = () => {
    setScore((s) => ({ ...s, total: s.total + 1 }))
    setShowAnswer(true)
  }

  const currentTopic = QUESTION_TOPICS.find((item) => item.id === current?.topic)
  const currentDifficulty = DIFFICULTIES.find((item) => item.id === (current?.difficulty || difficulty))
  const questionAudience = AUDIENCES.find((item) => item.id === (current?.audience || audience))

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <SEO
        title="חידות לילדים עם תשובות — חידות קלות וקשות עם רמזים"
        description="חידות לילדים עם תשובות ורמזים, וגם חידות לנוער ולמבוגרים: בוחרים נושא ורמת קושי, חושפים תשובה וסופרים כמה ידעתם. חינם, בלי הרשמה."
        path="/tools/riddles"
        structuredData={faqSchema(RIDDLES_FAQ)}
      />
      <Breadcrumbs items={[{ label: 'ראשי', href: '/' }, { label: 'משחקים', href: '/games' }, { label: 'חידות' }]} back={{ href: '/games', label: 'חזרה למשחקים' }} />

      <h1 className="text-4xl font-hand font-bold text-center mb-2">🧩 חידות לילדים עם תשובות</h1>
      <p className="text-center text-[var(--ink)]/70 mb-8">
        חידות לילדים ולכל המשפחה, מצחיקות ומאתגרות — חושבים, מנחשים, ואם נתקעים מבקשים רמז
      </p>

      <div className="mb-5 flex flex-wrap items-center justify-center gap-2" role="group" aria-label="למי החידה?">
        {AUDIENCES.map((item) => (
          <button key={item.id} type="button" aria-pressed={audience === item.id} title={item.description} onClick={() => updateFilter(setAudience, item.id)} className={`min-h-[44px] px-4 py-2 border-2 border-[var(--ink)] wobbly-sm font-medium transition-colors ${audience === item.id ? 'bg-[var(--yellow)] font-bold' : 'bg-white hover:bg-[var(--muted)]/30'}`}>{item.label}</button>
        ))}
      </div>

      {score.total > 0 && (
        <div className="text-center mb-4">
          <Badge color="yellow">🏆 {score.correct}/{score.total} תשובות נכונות</Badge>
        </div>
      )}

      <div ref={riddleTop} style={{ scrollMarginTop: 80 }} />
      {current ? (
        <WobblyCard hover={false} padding="p-8" className="text-center mb-6">
          <div className="flex justify-center flex-wrap gap-2 mb-4 text-sm">
            {currentTopic && <Badge color="blue">{currentTopic.emoji} {currentTopic.label}</Badge>}
            <Badge color="yellow">{questionAudience?.label}</Badge>
            <Badge color="green">{currentDifficulty?.label}</Badge>
            <Badge color="pink">{questions.length} חידות</Badge>
          </div>

          {widenedWith.length > 0 && (
            <p className="mb-4 rounded-xl bg-[var(--postit)] px-3 py-2 text-sm" role="note">
              אין עדיין מספיק חידות בדיוק לבחירה שלכם, אז הוספנו גם: {widenedWith.join(', ')}.
            </p>
          )}

          <div className="mb-6 flex items-start justify-center gap-2"><h2 className="text-2xl md:text-3xl font-bold leading-relaxed">{current.question}</h2><SpeakButton text={current.question} label="השמעת החידה" className="mt-1 shrink-0" /></div>

          {!showAnswer && (
            <div className="mb-4">
              {showHint ? (
                <div className="animate-fade-in">
                  <WobblyCard hover={false} padding="p-3" className="bg-[var(--yellow)] inline-block">
                    <p className="text-sm">💡 רמז: {current.hint}</p>
                  </WobblyCard>
                </div>
              ) : (
                <button onClick={() => setShowHint(true)} className="text-[var(--blue)] hover:underline text-sm">
                  💡 רמז?
                </button>
              )}
            </div>
          )}

          {showAnswer ? (
            <div className="animate-fade-in">
              <WobblyCard hover={false} padding="p-4" className="bg-[var(--green)] text-white mb-4">
                {knewIt && <p className="text-lg font-bold mb-1">✅ כל הכבוד! בדקו שזו התשובה שחשבתם:</p>}
                <p className="flex items-center justify-center gap-2 text-xl font-bold">🎯 {current.answer} <SpeakButton text={current.answer} label="השמעת התשובה" className="text-[var(--foreground)]" /></p>
                {current.explanation && <p className="mt-2 text-sm opacity-90">{current.explanation}</p>}
              </WobblyCard>
              <WobblyButton onClick={() => chooseQuestion(false)} variant="primary">חידה חדשה ←</WobblyButton>
            </div>
          ) : (
            <div className="flex flex-wrap justify-center gap-3">
              <WobblyButton onClick={() => setShowAnswer(true)} variant="secondary">🎂 גלו תשובה</WobblyButton>
              <WobblyButton onClick={guessedRight} variant="green">✅ ידעתי!</WobblyButton>
              <WobblyButton onClick={guessedWrong} variant="outline">❌ לא ידעתי</WobblyButton>
            </div>
          )}
        </WobblyCard>
      ) : (
        <WobblyCard hover={false} padding="p-8" className="text-center mb-6">
          <h2 className="text-2xl font-hand font-bold mb-2">עוד אין חידות בסינון הזה</h2>
          <p className="text-[var(--muted-foreground)] mb-4">המאגר החדש גדל בהדרגה. בחרו נושא אחר או רמת קושי אחרת.</p>
          <WobblyButton onClick={() => { setTopic('all'); setDifficulty('easy'); setAudience('kids') }} variant="primary">
            חזרה לחידות זמינות
          </WobblyButton>
        </WobblyCard>
      )}

      {!showAnswer && current && (
        <div className="text-center">
          <button onClick={() => chooseQuestion(false)} className="text-[var(--blue)] hover:underline">
            ⏭ תנו לי חידה חדשה
          </button>
        </div>
      )}

      <WobblyCard hover={false} padding="p-5" className="mt-8">
        <div className="space-y-5">
          <div>
            <h2 className="font-hand font-bold text-xl mb-2">נושא</h2>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => chooseBelow(setTopic, 'all')}
                className={`px-4 py-2 border-2 border-[var(--ink)] wobbly-sm ${topic === 'all' ? 'bg-[var(--blue)] text-white font-bold' : 'bg-white'}`}
              >
                🌈 כל הנושאים
              </button>
              {QUESTION_TOPICS.map((item) => (
                <button
                  key={item.id}
                  onClick={() => chooseBelow(setTopic, item.id)}
                  className={`px-4 py-2 border-2 border-[var(--ink)] wobbly-sm ${topic === item.id ? 'bg-[var(--blue)] text-white font-bold' : 'bg-white'}`}
                >
                  {item.emoji} {item.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h2 className="font-hand font-bold text-xl mb-2">רמת קושי</h2>
            <div className="flex flex-wrap gap-2">
              {DIFFICULTIES.map((item) => (
                <button
                  key={item.id}
                  onClick={() => chooseBelow(setDifficulty, item.id)}
                  className={`px-4 py-2 border-2 border-[var(--ink)] wobbly-sm ${difficulty === item.id ? 'bg-[var(--green)] text-white font-bold' : 'bg-white'}`}
                >
                  {item.emoji} {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </WobblyCard>

      <WobblyCard hover={false} padding="p-6" className="mt-8">
        <h2 className="text-xl font-hand font-bold mb-3">🧩 איך משחקים עם החידות?</h2>
        <p className="leading-relaxed mb-3">
          בוחרים נושא, קהל ורמת קושי, קוראים את החידה בקול ונותנים לכולם רגע לחשוב. מי שנתקע יכול לבקש רמז,
          ורק אחר כך חושפים את התשובה.
        </p>
        <p className="leading-relaxed text-[var(--muted-foreground)]">
          טיפ למסיבה: מחלקים לשתי קבוצות, כל תשובה נכונה שווה נקודה, ותשובה בלי רמז שווה שתיים.
        </p>
      </WobblyCard>

      <IqWarmup surface="riddles" />
      <div className="rounded-3xl border-2 border-dashed border-[var(--border)] bg-white p-5 text-center mt-8">
        <p className="font-display text-xl font-bold mb-2">מעדיפים דף חידות מוכן, או כרטיסיות להדפסה?</p>
        <Link to="/riddles/topics" className="inline-block rounded-xl border-2 border-slate-800 bg-[var(--postit)] px-5 py-2 font-bold">🧩 חידות לפי נושא וגיל ←</Link>
        <Link to="/riddles/daily" className="inline-block rounded-xl border-2 border-slate-800 bg-white px-5 py-2 font-bold mr-2">🧠 החידה היומית ←</Link>
        <Link to="/riddles/one-word" className="inline-block rounded-xl border-2 border-slate-800 bg-white px-5 py-2 font-bold mr-2">🤯 מילה אחת, פתגם שלם ←</Link>
        <nav className="mt-3 flex flex-wrap justify-center gap-2" aria-label="דפי חידות">
          <Link to="/riddles/kids-easy" className="inline-flex min-h-[44px] items-center rounded-full border-2 border-[var(--border)] bg-[var(--card)] px-4 py-2 font-bold">חידות קלות לילדים</Link>
          <Link to="/riddles/kindergarten" className="inline-flex min-h-[44px] items-center rounded-full border-2 border-[var(--border)] bg-[var(--card)] px-4 py-2 font-bold">חידות לגן</Link>
          <Link to="/riddles/logic" className="inline-flex min-h-[44px] items-center rounded-full border-2 border-[var(--border)] bg-[var(--card)] px-4 py-2 font-bold">חידות היגיון</Link>
          <Link to="/riddles/math" className="inline-flex min-h-[44px] items-center rounded-full border-2 border-[var(--border)] bg-[var(--card)] px-4 py-2 font-bold">חידות חשבון</Link>
          <Link to="/riddles/teens" className="inline-flex min-h-[44px] items-center rounded-full border-2 border-[var(--border)] bg-[var(--card)] px-4 py-2 font-bold">חידות קשות לנוער</Link>
          <Link to="/riddles/what-am-i" className="inline-flex min-h-[44px] items-center rounded-full border-2 border-[var(--border)] bg-[var(--card)] px-4 py-2 font-bold">חידות "מה אני?"</Link>
        </nav>
      </div>

      <div className="mt-12">
        <SeoBody paragraphs={RIDDLES_BODY} faq={RIDDLES_FAQ} related={[{ label: 'בדיחות מצחיקות', href: '/tools/joke' }, { label: 'טריוויה לילדים', href: '/tools/trivia-quiz' }, { label: 'שאלות טריוויה עם תשובות', href: '/trivia/with-answers' }]} />
      </div>
    </div>
  )
}
