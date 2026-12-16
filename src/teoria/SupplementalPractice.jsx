import TheoryVisual from './TheoryVisual';
import { useEffect, useRef, useState } from 'react';
import { makeMotoPlan, restoreMotoProgress, saveMotoAnswer } from './moto-practice.mjs';

function readProgress(storageKey, lookup) {
  try { return restoreMotoProgress(JSON.parse(localStorage.getItem(storageKey)), lookup); }
  catch { return restoreMotoProgress(null, lookup); }
}

export default function SupplementalPractice({ profile, onBack }) {
  const { bank, storageKey, labels, name, code, introduction, officialHeading, officialBlurb, eligibility, url, authority } = profile;
  const lookup = new Map(bank.map(q => [q.id, q]));
  const topics = [...new Set(bank.map(q => q.topic))];
  const [progress, setProgress] = useState(() => readProgress(storageKey, lookup));
  const [plan, setPlan] = useState(null);
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState(null);
  const [score, setScore] = useState(0);
  const title = useRef(null);
  const row = plan?.[index];
  const q = row && lookup.get(row.id);
  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(progress)); } catch { /* optional storage */ }
  }, [progress, storageKey]);
  useEffect(() => { title.current?.focus(); }, [plan, index]);
  function begin(pool, topic) {
    setScore(0); setIndex(0); setChoice(null); setPlan(makeMotoPlan(pool, topic));
  }
  function choose(i) {
    if (choice !== null) return;
    setChoice(i);
    if (q.answer === i) setScore(value => value + 1);
    setProgress(value => saveMotoAnswer(value, q, i));
  }
  function next() { setIndex(i => i + 1); setChoice(null); }
  return <main className="il-theory" dir="rtl" lang="he">
    <div className="il-theory-top">
      <span>עוגה בוגה · {name} עם בוגה</span>
      {plan ? <button type="button" onClick={() => setPlan(null)}>✕ יציאה</button> : <a href="/">✕ יציאה</a>}
    </div>
    <div className="il-theory-shell">
      <header className="il-theory-hero">
        <span className="il-theory-kicker">תרגול משלים ל־<bdi>{code}</bdi></span>
        <h1 ref={!plan ? title : null} tabIndex={-1}>{name}</h1>
        <p>{introduction}</p>
        <button type="button" className="il-theory-primary" onClick={onBack}>מעבר לתרגול רכב פרטי (<bdi>B</bdi>)</button>
      </header>
      {!plan && <>
        <section className="il-theory-card">
          <h2>תרגול לפי נושא</h2>
          <button className="il-theory-primary" type="button" onClick={() => begin(bank)}>סיבוב מעורב: 10 שאלות</button>
          <ol className="il-theory-road" aria-label="נושאי תרגול">
            {topics.map((topic, i) => <li key={topic}><button type="button" onClick={() => begin(bank, topic)}>
              <span className="il-theory-station" aria-hidden="true">{i + 1}</span><strong>{labels[topic]}</strong>
            </button></li>)}
          </ol>
        </section>
        <section className="il-theory-card">
          <h2>ההתקדמות שלי</h2>
          <p>תרגלתם {progress.seen.length} מתוך {bank.length} שאלות. שאלות לחזרה: {progress.mistakes.length}.</p>
          <button type="button" className="il-theory-primary" disabled={!progress.mistakes.length}
            onClick={() => begin(progress.mistakes.map(id => lookup.get(id)))}>חזרה על טעויות</button>
          <p>רוצים לרענן תמרורים? <a href="/signs">לוח התמרורים</a>.</p>
        </section>
        <section className="il-theory-card">
          <h2>{officialHeading}</h2>
          <p>{officialBlurb}</p>
          {eligibility && <p>{eligibility}</p>}
          <a href={url}>{authority}</a>
        </section>
      </>}
      {plan && <section className="il-theory-card">
        <h2 ref={title} tabIndex={-1}>{q ? 'שאלה ' + (index + 1) + ' מתוך ' + plan.length : 'סיימתם את הסיבוב'}</h2>
        {q ? <>
          <fieldset className="il-theory-question">
            <legend>{q.q}</legend>
            <TheoryVisual question={q} answered={choice !== null} />
            <div className="il-theory-options">
              {row.order.map(i => <label key={i} className={choice !== null && i === q.answer ? 'il-theory-correct' : undefined}>
                <input type="radio" name={q.id} checked={choice === i} disabled={choice !== null} onChange={() => choose(i)} />
                <span>{q.options[i]}</span>
              </label>)}
            </div>
          </fieldset>
          {choice !== null && <div className="il-theory-explain" aria-live="polite">
            <strong>{choice === q.answer ? 'תשובה נכונה!' : 'התשובה הנכונה: ' + q.options[q.answer]}</strong>
            <p>{q.explain}</p>
            <small className="il-theory-source">
              {q.kind === 'law' ? 'כלל מחייב' : q.kind === 'administrative' ? 'מידע רישוי' : q.kind === 'safe-riding' ? 'המלצת רכיבה בטוחה' : 'הסבר לתרגול'}
              {' · '}<a href={q.source.url} target="_blank" rel="noreferrer">מקור רשמי: {q.source.section}</a>
              {' · '}נבדק ב־<bdi>{q.checked}</bdi>
            </small>
            <button type="button" className="il-theory-primary" onClick={next}>{index + 1 === plan.length ? 'סיום סיבוב' : 'לשאלה הבאה'}</button>
          </div>}
        </> : <>
          <p>תשובות נכונות: <bdi>{score}/{plan.length}</bdi>.</p>
          <button type="button" className="il-theory-primary" onClick={() => setPlan(null)}>בחזרה לתרגול</button>
        </>}
      </section>}
      <footer className="il-theory-disclaimer">תרגול בלבד. לא אתר רשמי של משרד התחבורה. ההתקדמות נשמרת בדפדפן בלבד.</footer>
    </div>
  </main>;
}
