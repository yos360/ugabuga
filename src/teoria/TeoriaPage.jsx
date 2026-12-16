import { useEffect, useMemo, useRef, useState } from 'react';
import SupplementalPractice from './SupplementalPractice';
import { supplemental } from './supplemental-profiles';
import bank from './data/il-b.json';
import { EXAM, makePlan, newExam, secondsLeft, finishExam, selectExam, grade, validExam } from './engine.mjs';
import SEO from '../components/ui/SEO';
import BugaCarRun from '../components/home/BugaCarRun';
import { faqSchema } from '../components/ui/SeoBody';
import './teoria.css';

const questions = Array.isArray(bank) ? bank : bank.questions;
const lookup = new Map(questions.map((q) => [q.id, q]));
const STORAGE = 'ugabuga.teoria-il.b.v1';
const EXAM_SOURCE = 'https://www.gov.il/he/service/apply_for_new_driver_drivers_license';
const THEORY_FAQ = [
  { q: 'כמה שאלות יש במבחן התאוריה לרכב פרטי?', a: '30 שאלות, ארבע אפשרויות בכל שאלה, 26 תשובות נכונות למעבר ו־40 דקות.' },
  { q: 'האם אלה השאלות של משרד התחבורה?', a: 'לא. אלה שאלות תרגול מקוריות, עם מקור והסבר לכל תשובה.' },
  { q: 'האם צריך להירשם?', a: 'לא. התרגול בחינם וההתקדמות נשמרת רק בדפדפן שבו תרגלתם.' },
];
const MODES = [
  ['trip', '🗺️', 'מסע בכבישי ישראל', 'תחנות לפי נושא, כוכבים והסבר אחרי כל תשובה.'],
  ['exam', '⏱️', 'מבחן כמו אמיתי', '30 שאלות ב־40 דקות. צריך לפחות 26 תשובות נכונות.'],
  ['signs', '🚦', 'ספרינט תמרורים', 'סיבוב קצר לזיהוי תמרורים ולתרגול המשמעות שלהם.'],
  ['mistakes', '🔁', 'הטעויות שלי', 'תרגול חוזר של שאלות שעוד לא הצלחתם לפתור.'],
  ['readiness', '📊', 'מד מוכנות', 'התוצאות האחרונות שלכם והנושאים שכדאי לחזק.'],
];
const STATIONS = ['קריית שמונה','צפת','טבריה','חיפה','עפולה','קיסריה','נתניה','תל אביב','אשדוד','ירושלים','באר שבע','מצפה רמון','יטבתה','אילת'];
const LABELS = {
  passing: 'עקיפה בטוחה', vehicle: 'בטיחות ותחזוקת הרכב', distraction: 'הסחות דעת',
  signs: 'תמרורים', 'right-of-way': 'זכות קדימה', speed: 'מהירות', parking: 'חניה ועצירה',
  impairment: 'אלכוהול וסמים', sharing: 'הולכי רגל ורוכבים', licensing: 'רישיון ונהג חדש',
  'safe-driving': 'נהיגה בטוחה', maintenance: 'בטיחות ותחזוקת הרכב', emergencies: 'מצבי חירום',
  'first-aid': 'עזרה ראשונה', lanes: 'נתיבים ועקיפה',
};
const topicName = (key) => LABELS[key] || (/[֐-׿]/.test(key) ? key : 'כללי נהיגה ובטיחות');
const topics = [...new Set(questions.map((q) => q.topic))];
const initial = () => ({ exam: null, mistakes: [], seen: [], stars: {}, history: [] });
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE));
    if (!saved || !Array.isArray(saved.seen) || !Array.isArray(saved.mistakes) || !Array.isArray(saved.history)) return initial();
    const exam = validExam(saved.exam, lookup) ? saved.exam : null;
    const restored = { ...initial(), ...saved, exam };
    return exam && (exam.finished !== null || Date.now() >= exam.deadline)
      ? storeExam(restored, finishExam(exam)) : restored;
  } catch { return initial(); }
}
function remember(data, entries) {
  const mistakes = new Set(data.mistakes);
  const seen = new Set(data.seen);
  entries.forEach(({ id, correct }) => { seen.add(id); if (correct) mistakes.delete(id); else mistakes.add(id); });
  return { ...data, seen: [...seen], mistakes: [...mistakes] };
}
function storeExam(prev, exam) {
  const next = { ...prev, exam };
  if (exam.finished === null || prev.history.some((entry) => entry.deadline === exam.deadline)) return next;
  const scored = grade(exam, lookup);
  const entries = scored.review.map((r) => ({ id: r.question.id, correct: r.correct }));
  const history = [...prev.history, { deadline: exam.deadline, score: scored.score }].slice(-20);
  return remember({ ...next, history }, entries);
}

function Source({ question }) {
  const source = question.source;
  const label = source?.label || source?.title || source?.section;
  const url = typeof source === 'string' ? source.match(/https?:\/\/[^\s)>]+/)?.[0] : source?.url;
  return <small className="il-theory-source">{typeof source === 'string' ? source.split(/https?:\/\//)[0].trim() : label}{' '}
    {url && /^https:\/\//.test(url) && <a href={url} target="_blank" rel="noreferrer">מקור רשמי<span className="il-theory-sr"> (נפתח בחלון חדש)</span></a>}
    {' · '}נבדק בתאריך <bdi>{question.checked}</bdi></small>;
}
function SignPicture({ id, description }) {
  const [failed, setFailed] = useState(false);
  if (!id || !/^[A-Za-z0-9_-]+$/.test(String(id))) return null;
  if (failed) return <p role="status">תמונת התמרור אינה זמינה כרגע.</p>;
  return <div className="il-theory-sign"><img src={'/signs/' + id + '.svg'} alt={description || "תמרור לזיהוי"} onError={() => setFailed(true)} /></div>;
}
function Explanation({ question }) {
  return <div className="il-theory-explain"><strong>התשובה הנכונה: {question.options[question.answer]}</strong>
    <p>{question.explain}</p><Source question={question} /></div>;
}

export default function TeoriaPage() {
  const [licence, setLicence] = useState('B');
  if (licence === 'a') return <MotorcycleUpgrade onBack={() => setLicence('B')} />;
  const profile = supplemental[licence];
  return profile
    ? <SupplementalPractice key={licence} profile={profile} onBack={() => setLicence('B')} />
    : <CarTeoria onLicence={setLicence} />;
}

function MotorcycleUpgrade({ onBack }) {
  const title = useRef(null);
  useEffect(() => { title.current?.focus(); }, []);
  return <main className="il-theory" dir="rtl" lang="he">
    <div className="il-theory-top">
      <span>עוגה בוגה <span aria-hidden="true">·</span> לומדים לרכוב</span>
      <a href="/">✕ יציאה</a>
    </div>
    <div className="il-theory-shell">
      <header className="il-theory-hero">
        <h1 ref={title} tabIndex={-1}>שדרוג לדרגת <bdi>A</bdi></h1>
        <p>המסלול כאן הוא מידע על שדרוג רישיון, לא מבחן תאוריה.</p>
        <button type="button" className="il-theory-primary" onClick={onBack}>חזרה לבחירת דרגת רישיון</button>
      </header>
      <section className="il-theory-card">
        <h2>מה בודקים לפני השדרוג?</h2>
        <ul>
          <li>לקבלת רישיון <bdi>A</bdi> יש להגיע לגיל 21 ולהחזיק ב־<bdi>A1</bdi> לפחות שנה לפני הגשת הבקשה (תקנה 189(ז)).</li>
          <li>הרלב״ד מציינת פטור מתאוריה במסלול השדרוג, לצד שיעורי רכיבה ומבחן מעשי. יש לוודא את הדרישות האישיות מול רשות הרישוי.</li>
        </ul>
        <p><a href="https://ask.ralbad.org.il/what-types-of-motorcycle-license-exist/">סוגי רישיונות אופנוע באתר הרלב״ד</a></p>
        <p><a href="https://www.gov.il/he/pages/theory_learning?chapterIndex=2">הכללים לבחינה עיונית ולפטור באתר הרלב״ד</a></p>
        <p><a href="https://www.gov.il/he/service/apply_for_new_driver_drivers_license">הליך הוצאת רישיון באתר משרד התחבורה</a></p>
      </section>
    </div>
  </main>;
}

function CarTeoria({ onLicence }) {
  const [data, update] = useState(load);
  const [mode, setMode] = useState(null);
  const [run, setRun] = useState(null);
  const [time, setTime] = useState(Date.now);
  const title = useRef(null);
  const moveFocus = useRef(false);
  const exam = data.exam;
  const deadline = exam?.deadline;
  const finished = exam?.finished;
  const practiceResults = run?.results;
  const examIndex = exam?.index;
  const practiceIndex = run?.index;

  useEffect(() => {
    try { localStorage.setItem(STORAGE, JSON.stringify(data)); } catch { /* unavailable in restricted browsing */ }
  }, [data]);
  useEffect(() => {
    if (!deadline || finished !== null) return;
    function tick() {
      const now = Date.now();
      setTime(now);
      if (now >= deadline) update((prev) => prev.exam?.deadline === deadline ? storeExam(prev, finishExam(prev.exam, now)) : prev);
    }
    const initialTick = setTimeout(tick, 0);
    const clock = setInterval(tick, 1000);
    const expiry = setTimeout(tick, Math.max(0, deadline - Date.now()));
    document.addEventListener('visibilitychange', tick);
    window.addEventListener('focus', tick);
    return () => { clearInterval(clock); clearTimeout(expiry); clearTimeout(initialTick); document.removeEventListener('visibilitychange', tick); window.removeEventListener('focus', tick); };
  }, [deadline, finished]);
  useEffect(() => {
    if (!moveFocus.current) return;
    title.current?.focus();
    moveFocus.current = false;
  }, [mode, examIndex, practiceIndex, finished, practiceResults]);

  function go(next) { moveFocus.current = true; setMode(next); setRun(null); }
  function startExam() {
    // PAYWALL: unlimited exam practice is intentionally free; a future entitlement check would belong here.
    const plan = makePlan(questions.filter((q) => q.examEligible !== false), EXAM.count);
    if (plan.length < EXAM.count) return;
    const now = Date.now(); setTime(now);
    update((old) => ({ ...old, exam: newExam(plan, now) }));
    moveFocus.current = true;
  }
  function moveExam(index) {
    moveFocus.current = true;
    update((old) => old.exam.finished !== null || Date.now() >= old.exam.deadline
      ? storeExam(old, finishExam(old.exam)) : { ...old, exam: { ...old.exam, index } });
  }
  function setAnswer(id, option) { update((old) => storeExam(old, selectExam(old.exam, id, option))); }
  function endExam() {
    moveFocus.current = true;
    update((old) => storeExam(old, finishExam(old.exam)));
  }
  function startPractice(pool, limit, topic) {
    moveFocus.current = true;
    setRun({ plan: makePlan(pool, limit), index: 0, correct: 0, streak: 0, best: 0, choice: null, topic, results: false });
  }
  function choosePractice(question, option) {
    if (run.choice !== null) return;
    const correct = option === question.answer;
    const streak = correct ? run.streak + 1 : 0;
    setRun({ ...run, choice: option, correct: run.correct + Number(correct), streak, best: Math.max(streak, run.best) });
    update((old) => remember(old, [{ id: question.id, correct }]));
  }
  function nextPractice() {
    moveFocus.current = true;
    if (run.index + 1 < run.plan.length) {
      setRun({ ...run, index: run.index + 1, choice: null });
    } else {
      setRun({ ...run, results: true });
      if (mode === 'trip') {
        const rate = run.correct / run.plan.length;
        const stars = rate === 1 ? 3 : rate >= .7 ? 2 : rate >= .4 ? 1 : 0;
        update((old) => ({ ...old, stars: { ...old.stars, [run.topic]: Math.max(old.stars[run.topic] || 0, stars) } }));
      }
    }
  }
  const seenTopics = useMemo(() => new Set(data.seen.map((id) => lookup.get(id)?.topic).filter(Boolean)), [data.seen]);
  const signQuestions = questions.filter((q) => q.signId);
  const mistakes = data.mistakes.map((id) => lookup.get(id)).filter(Boolean);
  const practiceRow = run?.plan[run.index];
  const examRow = exam?.plan[exam.index];
  const currentRow = mode === 'exam' && exam && !finished ? examRow : practiceRow;
  const question = currentRow && lookup.get(currentRow.id);
  const currentMode = MODES.find(([key]) => key === mode);
  const lastCheck = questions.map((q) => q.checked).filter(Boolean).sort().at(-1);

  return <main className="il-theory" dir="rtl" lang="he">
    <SEO title="מבחן תאוריה 2026 לרכב פרטי – תרגול חינם עם בוגה" description="תרגול תאוריה בחינם לרישיון B: 30 שאלות ב־40 דקות, מבחן תמרורים, הסברים ומד מוכנות. בלי הרשמה." path="/teoria" structuredData={faqSchema(THEORY_FAQ)} />
    <div className="il-theory-top">
      <span>עוגה בוגה <span aria-hidden="true">·</span> לומדים לנהוג</span>
      {mode ? <button type="button" onClick={() => go(null)}>✕ יציאה</button> : <a href="/">✕ יציאה</a>}
    </div>
    <div className="il-theory-shell">
      <header className="il-theory-hero">
        <span className="il-theory-kicker">תרגול חינם לרישיון B</span>
        <h1 ref={!mode ? title : null} tabIndex={-1}>תאוריה עם בוגה</h1>
        <p>מתרגלים עם בוגה, תחנה אחר תחנה, עד שמרגישים מוכנים למבחן.</p>
      </header>
      {!mode && <BugaCarRun />}
      {!mode && <>
        <nav className="il-theory-card" aria-label="בחירת דרגת רישיון">
          <strong>רכב פרטי (<bdi>B</bdi>)</strong>{' · '}
          <button type="button" className="il-theory-primary" onClick={() => onLicence('tractor')}>תרגול לטרקטור (<bdi>1</bdi>)</button>{' '}
          <button type="button" className="il-theory-primary" onClick={() => onLicence('moto')}>תרגול אופנוע (<bdi>A2 / A1</bdi>)</button>{' '}
          <button type="button" className="il-theory-primary" onClick={() => onLicence('c1')}>תרגול משאית קלה (<bdi>C1</bdi>)</button>{' '}
          <button type="button" className="il-theory-primary" onClick={() => onLicence('c')}>תרגול למשאית כבדה (<bdi>C</bdi>)</button>{' '}
          <button type="button" className="il-theory-primary" onClick={() => onLicence('ce')}>תרגול לגורר־תומך (<bdi>C+E</bdi>)</button>{' '}
          <button type="button" className="il-theory-primary" onClick={() => onLicence('d')}>תרגול לאוטובוס (<bdi>D</bdi>)</button>{' '}
          <button type="button" className="il-theory-primary" onClick={() => onLicence('d1')}>תרגול למונית ולאוטובוס זעיר (<bdi>D1</bdi>)</button>{' '}
          <button type="button" className="il-theory-primary" onClick={() => onLicence('a')}>שדרוג לאופנוע כבד (<bdi>A</bdi>)</button>
        </nav>
        <section className="il-theory-modes" aria-label="מצבי תרגול">
          {MODES.map(([id, icon, name, text]) => <button type="button" key={id} onClick={() => go(id)}>
            <span className="il-theory-mode-icon" aria-hidden="true">{icon}</span><strong>{name}</strong><span>{text}</span>
          </button>)}
        </section>
        <section className="il-theory-card il-theory-faq"><h2>מה חשוב לדעת?</h2>
          <details><summary>כמה שאלות יש במבחן התיאוריה לרכב פרטי?</summary><p>30 שאלות. צריך לפחות 26 תשובות נכונות, וזמן הבחינה הוא 40 דקות. <a href={EXAM_SOURCE}>מידע רשמי על הבחינה באתר משרד התחבורה</a>.</p></details>
          <details><summary>האם אלו השאלות של משרד התחבורה?</summary><p>לא. אלו שאלות תרגול מקוריות, עם מקור והסבר לכל תשובה. השאלות בבחינה עצמה עשויות להיות שונות.</p></details>
          <details><summary>האם צריך להירשם?</summary><p>לא. כל המצבים בחינם, ומידע התרגול נשמר רק בדפדפן שבו שיחקתם.</p></details>
        </section>
      </>}
      {mode && <section className="il-theory-card" aria-label={currentMode[2]}>
        <h2 ref={title} tabIndex={-1}>{currentMode[2]}</h2>
        {mode === 'trip' && !run && <>
          <p>לבחירתכם {topics.length} תחנות. עברו בין נושאים וצברו כוכבים.</p>
          <div className="il-theory-road-banner">
          <svg viewBox="0 0 620 210" width="620" height="210" aria-hidden="true" focusable="false">
            <defs><linearGradient id="teoriaLand"><stop stopColor="#f7df91"/><stop offset="1" stopColor="#b9df9e"/></linearGradient></defs>
            <rect width="620" height="210" rx="22" fill="#cfeeee"/>
            <path d="M218 16 C232 10 237 28 251 32 C258 40 242 45 245 55 C264 66 250 80 254 94 C262 108 275 103 274 121 C266 137 259 147 254 166 L246 192 L235 164 L215 146 L199 117 C203 99 213 82 209 66 C203 53 218 36 218 16Z" fill="url(#teoriaLand)" stroke="#669a8b" strokeWidth="3" />
            <path d="M234 27 Q214 43 228 62 T232 94 Q220 115 245 131 T246 183" fill="none" stroke="#474062" strokeWidth="10" strokeLinecap="round"/>
            <path d="M234 27 Q214 43 228 62 T232 94 Q220 115 245 131 T246 183" fill="none" stroke="#fff4ce" strokeWidth="1.5" strokeDasharray="5 5"/>
            <g fill="#ffe07b" stroke="#8a6040" strokeWidth="2"><circle cx="234" cy="27" r="5"/><circle cx="227" cy="63" r="5"/><circle cx="232" cy="94" r="5"/><circle cx="245" cy="131" r="5"/><circle cx="246" cy="183" r="5"/></g>
            <g transform="translate(392 107)"><ellipse cx="0" cy="43" rx="88" ry="7" fill="#9dcfc7"/><path d="M-67 30V6Q-67-4-50-7L-27-31H24L46-7H62Q73-7 75 7V30Z" fill="#7151b5" stroke="#312448" strokeWidth="3"/><path d="M-22-27H21L38-8H-39Z" fill="#f2f6ee"/><circle cx="-45" cy="31" r="12" fill="#292740"/><circle cx="49" cy="31" r="12" fill="#292740"/><path d="M-16-9Q-28-16-24-30Q-21-47-8-49Q4-56 13-42Q29-45 32-31Q37-11 22-8Z" fill="#b47a42" stroke="#603d27" strokeWidth="2"/><circle cx="-9" cy="-43" r="8" fill="#a8683d"/><circle cx="6" cy="-49" r="7" fill="#e98a36"/><circle cx="10" cy="-31" r="7" fill="none" stroke="#473c46" strokeWidth="2"/><circle cx="26" cy="-30" r="6" fill="none" stroke="#473c46" strokeWidth="2"/><path d="M16-31h4M20-15q6 3 10-2" fill="none" stroke="#473c46" strokeWidth="2"/></g>
            <g fill="#244d5c" fontSize="14" fontFamily="sans-serif" textAnchor="end"><text x="199" y="31">צפון</text><text x="201" y="191">אילת</text></g>
          </svg>
          <span>מפת מסע סכמטית מצפון לדרום</span>
        </div><ol className="il-theory-road" aria-label="מפת תחנות לפי נושא">
            {topics.map((topic, i) => <li key={topic}><button type="button" onClick={() => startPractice(questions.filter((q) => q.topic === topic), 8, topic)}>
              <span className="il-theory-station" aria-hidden="true">{i + 1}</span><strong>{topicName(topic)}<small className="il-theory-town">{STATIONS[i % STATIONS.length]}</small></strong>
              <span className="il-theory-stars" aria-label={(data.stars[topic] || 0) + ' כוכבים מתוך 3'}>
                <span aria-hidden="true">{'★'.repeat(data.stars[topic] || 0) + '☆'.repeat(3 - (data.stars[topic] || 0))}</span></span>
            </button></li>)}
          </ol>
        </>}
        {mode === 'signs' && !run && <>
          <p>עד 10 תמרורים בסיבוב. אחרי כל תשובה מופיע הסבר קצר.</p>
          <button className="il-theory-primary" type="button" disabled={!signQuestions.length} onClick={() => startPractice(signQuestions, 10)}>התחלת ספרינט</button>
        </>}
        {mode === 'mistakes' && !run && <>
          <p>{mistakes.length ? 'שאלות לחזרה: ' + mistakes.length + '. תשובה נכונה מוציאה את השאלה מרשימת החזרה.' : 'אין כרגע שאלות ברשימת החזרה.'}</p>
          {mistakes.length > 0 && <button className="il-theory-primary" type="button" onClick={() => startPractice(mistakes, 15)}>חזרה על טעויות</button>}
        </>}
        {mode === 'readiness' && <>
          <p>תרגלתם {data.seen.filter((id) => lookup.has(id)).length} שאלות שונות ב־{seenTopics.size} מתוך {topics.length} נושאים.</p>
          <p>שאלות לחזרה: {mistakes.length}. המדד משקף את התרגול כאן בלבד ואינו מבטיח מעבר בבחינה.</p>
          {data.history.length ? <>
            <h3>תוצאות הסימולציות האחרונות</h3>
            <ol>{data.history.slice(-5).reverse().map((entry) => <li key={entry.deadline}>
              <bdi>{entry.score}/{EXAM.count}</bdi> {entry.score >= EXAM.passing ? '· עברתם את הסימולציה' : '· עוד קצת תרגול'}
            </li>)}</ol>
          </> : <p>סיימו סימולציה כדי לראות תוצאה ראשונה.</p>}
        </>}
        {mode === 'exam' && !exam && <>
          <p>30 שאלות, 40 דקות, 26 תשובות נכונות למעבר. אפשר לדלג ולחזור לשאלה. את התשובות וההסברים תראו בסוף.</p>
          <p>השעון ממשיך לפעול גם ביציאה ממסך הבחינה או ברענון הדף.</p>
          <button className="il-theory-primary" type="button" disabled={questions.filter((q) => q.examEligible !== false).length < EXAM.count} onClick={startExam}>התחלת מבחן</button>
        </>}
        {mode === 'exam' && exam && finished === null && question && <>
          <div className="il-theory-status"><strong>שאלה {exam.index + 1} מתוך {EXAM.count}</strong><span>נענו {Object.keys(exam.answers).length}</span>
            <span role="timer" aria-label="זמן שנותר"><bdi>{Math.floor(secondsLeft(deadline, time) / 60) + ':' + String(secondsLeft(deadline, time) % 60).padStart(2, '0')}</bdi></span></div>
          <Question key={question.id} question={question} row={examRow} choice={exam.answers[question.id]} onSelect={(i) => setAnswer(question.id, i)} />
          <div className="il-theory-actions">
            <button type="button" disabled={exam.index === 0} onClick={() => moveExam(exam.index - 1)}>הקודמת</button>
            <button type="button" disabled={exam.index === EXAM.count - 1} onClick={() => moveExam(exam.index + 1)}>הבאה</button>
            <button className="il-theory-primary" type="button" onClick={endExam}>הגשת מבחן</button>
          </div>
          <nav className="il-theory-numbers" aria-label="בחירת שאלה">
            {exam.plan.map(({ id }, i) => <button key={id} type="button" aria-current={i === exam.index ? 'step' : undefined}
              aria-label={'שאלה ' + (i + 1) + (id in exam.answers ? ', נענתה' : ', לא נענתה')}
              data-answered={id in exam.answers} onClick={() => moveExam(i)}>{i + 1}</button>)}
          </nav>
        </>}
        {mode === 'exam' && exam && finished !== null && <ExamResults exam={exam} restart={startExam} />}
        {mode !== 'exam' && run && question && !run.results && <>
          <div className="il-theory-status"><strong>שאלה {run.index + 1} מתוך {run.plan.length}</strong><span>רצף תשובות נכונות: {run.streak}</span></div>
          <Question key={question.id} question={question} row={practiceRow} choice={run.choice} locked={run.choice !== null}
            onSelect={(i) => choosePractice(question, i)} />
          {run.choice !== null && <div aria-live="polite">
            <h3>{run.choice === question.answer ? 'תשובה נכונה!' : 'הפעם לא, כדאי לקרוא את ההסבר.'}</h3>
            <Explanation question={question} />
            <button className="il-theory-primary" type="button" onClick={nextPractice}>{run.index + 1 === run.plan.length ? 'סיום סיבוב' : 'לשאלה הבאה'}</button>
          </div>}
        </>}
        {mode !== 'exam' && run?.results && <>
          <h3>סיימתם את הסיבוב</h3><p>תשובות נכונות: <bdi>{run.correct}/{run.plan.length}</bdi>. הרצף הארוך ביותר: {run.best}.</p>
          <button className="il-theory-primary" type="button" onClick={() => go(mode)}>בחזרה למסך התרגול</button>
        </>}
      </section>}
      <footer className="il-theory-disclaimer">תרגול בלבד. לא אתר רשמי של משרד התחבורה.
        {lastCheck && <> מבנה הבחינה נבדק מול <a href={EXAM_SOURCE}>משרד התחבורה</a>. מקורות לשאלות מופיעים בהסברים. תאריך בדיקת תוכן אחרון: <bdi>{lastCheck}</bdi>.</>}
      </footer>
    </div>
  </main>;
}

function Question({ question, row, choice, onSelect, locked = false }) {
  return <fieldset className="il-theory-question">
    <legend>{question.q}</legend>
    <SignPicture key={question.signId || question.id} id={question.signId} description={question.signDescription} />
    <div className="il-theory-options">
      {row.order.map((i) => <label key={i} className={locked && i === question.answer ? 'il-theory-correct' : undefined}>
        <input type="radio" name={'theory-' + question.id} checked={choice === i} disabled={locked} onChange={() => onSelect(i)} />
        <span>{question.options[i]}</span>
      </label>)}
    </div>
  </fieldset>;
}

function ExamResults({ exam, restart }) {
  const { score, passed, review } = grade(exam, lookup);
  return <div>
    <h3>{passed ? 'עברתם את מבחן התרגול!' : 'הפעם לא הגעתם לציון המעבר'}</h3>
    {exam.timedOut && <p>הזמן נגמר. שאלות שלא עניתם עליהן נספרות כשגויות.</p>}
    <p>תוצאה: <bdi>{score}/{EXAM.count}</bdi>. ציון מעבר: {EXAM.passing}. אפשר לפתוח כאן כל שאלה ולראות את ההסבר.</p>
    <ol className="il-theory-review">
      {review.map(({ question, option, correct }) => <li key={question.id}>
        <details><summary>{correct ? 'נכון' : option === undefined ? 'לא נענתה' : 'שגוי'}: {question.q}</summary>
          <SignPicture id={question.signId} description={question.signDescription} />
          <p>התשובה שלכם: {question.options[option] || 'לא נבחרה תשובה'}</p>
          <Explanation question={question} />
        </details></li>)}
    </ol>
    <button className="il-theory-primary" type="button" onClick={restart}>מבחן חדש</button>
  </div>;
}
