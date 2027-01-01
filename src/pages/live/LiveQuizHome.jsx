import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import SEO from '../../components/ui/SEO'
import Breadcrumbs from '../../components/ui/Breadcrumbs'
import { buildLiveQuiz, getLiveQuizBankStats, LIVE_QUIZ_DIFFICULTIES, LIVE_QUIZ_MODES, LIVE_QUIZ_TOPICS, liveTopicsNow } from '../../data/liveQuizPacks'
import { cleanCode, liveErrorText, liveMemory, liveQuestionProblem, liveQuizDb, newLiveToken } from '../../utils/liveQuizDb'
import { MAX_QUESTIONS, mySets, packQuiz, readQuestions, unpackQuiz } from '../../utils/liveQuizText'
import { faqSchema } from '../../components/ui/SeoBody'
import LiveGuide, { LIVE_FAQ } from './LiveGuide'
import { QuizPrint } from './LivePrint'
import './live-quiz.css'

const COLORS = ['red','blue','gold','green'], MARKS = ['▲','◆','●','■']
const q = (text='', options=['','','',''], correct=null) => ({ id: Math.random().toString(36).slice(2,10), q:text, options, correct })
const readDraft = () => { try { return JSON.parse(localStorage.getItem('buga-live-draft')) } catch { return null } }

const SAMPLE = 'מהי בירת צרפת?\tפריז\tליון\tניס\tמרסיי\nכמה צלעות יש למשושה?\t6\t5\t8'
const FOUND = { table: 'קראנו טבלה: שאלה, תשובה נכונה ואחריה השגויות.', pairs: 'קראנו רשימה של שתי עמודות. התשובות השגויות באות מהשורות האחרות.', text: 'קראנו טקסט: שאלה ומתחתיה התשובות.' }

// Questions a teacher already has: pasted from a spreadsheet, a Word page or a list of words.
function PasteBox({ onUse, onCancel }) {
  const [text,setText]=useState(''),[got,setGot]=useState(null)
  const read=value=>{setText(value);setGot(value.trim()?readQuestions(value):null)}
  const open=got?.questions.filter(x=>x.correct==null).length||0
  return <div className="live-paste">
    <h3>מדביקים שאלות מוכנות</h3>
    <p>מאקסל או מ־Google Sheets: שאלה, תשובה נכונה, ואחריה עד שלוש שגויות. מוורד: שאלה, ומתחתיה תשובות עם כוכבית ליד הנכונה.</p>
    <textarea value={text} onChange={e=>read(e.target.value)} rows={7} aria-label="השאלות להדבקה" placeholder={'מהי בירת צרפת?\nא. ליון\n*ב. פריז\nג. ניס'} autoFocus/>
    {!text&&<button type="button" className="live-paste-sample" onClick={()=>read(SAMPLE)}>להראות דוגמה</button>}
    {got&&<p className={got.questions.length?'live-paste-ok':'live-error'} role="status">{got.questions.length?<><b>{got.questions.length===1?'שאלה אחת מוכנה.':`${got.questions.length} שאלות מוכנות.`}</b> {FOUND[got.kind]}{open>0&&` ב־${open} מהן לא סומנה תשובה נכונה, ותסמנו אותה במסך הבא.`}{got.skipped>0&&` ${got.skipped} לא נכנסו: חסרות תשובות, או שיש יותר מ־${MAX_QUESTIONS} שאלות.`}</>:'לא מצאנו כאן שאלות. בכל שאלה צריך לפחות שתי תשובות.'}</p>}
    <div className="live-paste-go"><button type="button" className="live-create" disabled={!got?.questions.length} onClick={()=>onUse(got.questions)}>להמשיך עם השאלות ←</button><button type="button" className="live-paste-sample" onClick={onCancel}>ביטול</button></div>
  </div>
}

// The host's screen. Default path is one decision deep: pick a topic and a level, press one button,
// and the room opens with ready questions. Question type, count and time sit under "more settings";
// previewing/editing the questions, or writing your own, opens the editor on request.
function LiveEditor({ onCreate, busy }) {
  const [draft]=useState(readDraft)
  const [title,setTitle]=useState(()=>draft?.title||''),[questions,setQuestions]=useState(()=>draft?.questions?.length?draft.questions:[q()]),[seconds,setSeconds]=useState(()=>draft?.seconds||20),[error,setError]=useState('')
  const [topic,setTopic]=useState(()=>{const t=typeof window!=='undefined'?new URLSearchParams(window.location.search).get('topic'):null;return LIVE_QUIZ_TOPICS.some(item=>item.id===t)?t:'mixed'}),[difficulty,setDifficulty]=useState(()=>{const d=typeof window!=='undefined'?new URLSearchParams(window.location.search).get('difficulty'):null;return ['easy','medium','hard'].includes(d)?d:'medium'}),[mode,setMode]=useState('regular'),[questionCount,setQuestionCount]=useState(6)
  const hasDraft=Boolean(draft?.questions?.some(item=>item.q?.trim()))
  const [pasting,setPasting]=useState(false),[sets,setSets]=useState(()=>mySets.all()),[gift,setGift]=useState(false),[printing,setPrinting]=useState(false),[linked,setLinked]=useState(''),ready=useRef('')
  const [editing,setEditing]=useState(false),[allTopics,setAllTopics]=useState(false)
  useEffect(()=>{const t=setTimeout(()=>{try{localStorage.setItem('buga-live-draft',JSON.stringify({title,questions,seconds}))}catch{/* ignore */}},500);return()=>clearTimeout(t)},[title,questions,seconds])
  const load=(set,extra={})=>{setTitle(set.title||'');setQuestions(set.questions.map(x=>({...q(x.q,x.options,x.correct)})));if(set.seconds)setSeconds(set.seconds);setError('');setPasting(false);setLinked('');setGift(Boolean(extra.gift));setEditing(true)}
  // A quiz that a colleague sent: /live#quiz=… opens it in the editor.
  useEffect(()=>{
    const open=()=>{const code=/^#quiz=([\w-]+)/.exec(window.location.hash)?.[1];if(!code)return;window.history.replaceState(window.history.state,'',window.location.pathname+window.location.search);unpackQuiz(code).then(set=>set?load(set,{gift:true}):setError('הקישור לחידון לא שלם. בקשו ממי ששלח להעתיק אותו שוב.'))}
    open();window.addEventListener('hashchange',open);return()=>window.removeEventListener('hashchange',open)
  },[]) // eslint-disable-line react-hooks/exhaustive-deps
  const clean=()=>({title:title.trim()||'משחק חדש',questions:questions.map(item=>({...item,q:item.q.trim(),options:item.options.map(x=>x.trim())})),seconds})
  // What the host wrote stays on this device; questions taken as they are from the ready bank do not.
  const keep=quiz=>{if(JSON.stringify(questions)!==ready.current)setSets(mySets.save({title:quiz.title,seconds,questions:quiz.questions.map(({q,options,correct})=>({q,options,correct}))}))}
  const checked=()=>{const problem=liveQuestionProblem(questions);setError(problem);return problem?null:clean()}
  const shareQuiz=async()=>{const quiz=checked();if(!quiz)return;keep(quiz);const link=`${window.location.origin}/live#quiz=${await packQuiz(quiz)}`;try{await navigator.clipboard.writeText(link);setLinked('ok')}catch{setLinked(link)}}
  const printQuiz=()=>{const quiz=checked();if(quiz){keep(quiz);setPrinting(quiz)}}
  const patch=(i,data)=>setQuestions(all=>all.map((item,n)=>n===i?{...item,...data}:item))
  const option=(i,j,value)=>patch(i,{options:questions[i].options.map((x,n)=>n===j?value:x)})
  const move=(i,d)=>{const all=[...questions],n=i+d;if(n<0||n>=all.length)return;[all[i],all[n]]=[all[n],all[i]];setQuestions(all)}
  // Fresh questions for the chosen topic/level (never repeating ones this device already played).
  const generate=()=>{
    const key=`buga-live-generated-${topic}-${difficulty}`
    let previous=[];try{const raw=localStorage.getItem(key);previous=raw?(raw.startsWith('[')?JSON.parse(raw):raw):[]}catch{/* private mode */}
    const game=buildLiveQuiz(topic,difficulty,questionCount,previous,Math.random,mode)
    try{localStorage.setItem(key,JSON.stringify(game.history))}catch{/* private mode */}
    return game
  }
  const quickStart=()=>{const game=generate();setError('');onCreate({title:game.title,questions:game.questions,seconds})}
  const preview=()=>{const game=generate();setTitle(game.title);setQuestions(game.questions);ready.current=JSON.stringify(game.questions);setError('');setLinked('');setGift(false);setEditing(true)}
  const writeOwn=()=>{if(!hasDraft){setTitle('');setQuestions([q()])}setError('');setLinked('');setGift(false);setEditing(true)}
  const submit=e=>{e.preventDefault();const quiz=checked();if(quiz){keep(quiz);onCreate(quiz)}}
  const shownTopics=liveTopicsNow(topic)
  const current=LIVE_QUIZ_TOPICS.find(item=>item.id===topic)

  if(pasting)return <section className="live-generator live-quick"><PasteBox onUse={list=>load({title:'',questions:list})} onCancel={()=>setPasting(false)}/></section>
  if(!editing)return <section className="live-generator live-quick" aria-labelledby="live-quick-title">
    <h3 id="live-quick-title" className="live-step"><b>1</b> על מה החידון?</h3>
    <div className="live-topic-grid">{(allTopics?shownTopics:shownTopics.filter((item,i)=>i<4||item.id===topic)).map(item=><button type="button" key={item.id} aria-pressed={topic===item.id} style={{'--topic-color':item.color}} onClick={()=>setTopic(item.id)}><i>{item.icon}</i><span>{item.label}</span></button>)}</div>
    {!allTopics&&shownTopics.length>4&&<button type="button" className="live-more-topics" onClick={()=>setAllTopics(true)}>עוד נושאים ({shownTopics.length-4}) ▾</button>}
    <h3 className="live-step"><b>2</b> באיזו רמה?</h3>
    <div className="live-levels" role="group" aria-label="רמת קושי">{LIVE_QUIZ_DIFFICULTIES.map(item=><button type="button" key={item.id} aria-pressed={difficulty===item.id} onClick={()=>setDifficulty(item.id)}><span>{item.icon} {item.label}</span><small>{item.description}</small></button>)}</div>
    <details className="live-more"><summary>⚙️ הגדרות נוספות <small>{LIVE_QUIZ_MODES.find(m=>m.id===mode)?.label} · {questionCount} שאלות · {seconds} שניות לשאלה</small></summary>
      <fieldset className="live-mode-picker"><legend>סוג השאלות</legend>{LIVE_QUIZ_MODES.map(item=><button type="button" key={item.id} aria-pressed={mode===item.id} onClick={()=>setMode(item.id)}><span>{item.label}</span><small>{item.description}</small></button>)}</fieldset>
      <div className="live-more-row"><label>מספר שאלות<select value={questionCount} onChange={e=>setQuestionCount(+e.target.value)}>{[5,6,7,8].map(n=><option value={n} key={n}>{n} שאלות</option>)}</select></label>
        <label>זמן לכל שאלה<select value={seconds} onChange={e=>setSeconds(+e.target.value)}>{[5,10,15,20,30,45,60].map(n=><option key={n} value={n}>{n} שניות</option>)}</select></label></div>
    </details>
    <button type="button" className="live-create live-go" disabled={busy} onClick={quickStart}>{busy?'פותחים את החדר…':<>פותחים חדר ← {current?.icon} {current?.label}, {questionCount} שאלות</>}</button>
    <p className="live-alt-links"><button type="button" onClick={preview}>להציץ בשאלות לפני</button> · <button type="button" onClick={writeOwn}>{hasDraft?'להמשיך את השאלות שלי':'לכתוב שאלות משלי'}</button></p>
    <div className="live-own"><button type="button" className="live-paste-open" onClick={()=>{setError('');setPasting(true)}}>📋 להדביק שאלות מוכנות <small>מאקסל, מוורד או רשימת מילים</small></button>
      {sets.length>0&&<div className="live-sets"><h3>החידונים שכתבתי</h3><ul>{sets.map(set=><li key={set.title}><button type="button" onClick={()=>load(set)}><b>{set.title}</b> <small>{set.questions.length===1?'שאלה אחת':`${set.questions.length} שאלות`}</small></button><button type="button" aria-label={`מחיקת ${set.title}`} onClick={()=>{if(window.confirm(`למחוק את „${set.title}” מהמכשיר הזה?`))setSets(mySets.remove(set.title))}}>×</button></li>)}</ul></div>}
    </div>
    {error&&<p className="live-error" role="alert">{error}</p>}
  </section>

  return <form className="live-editor" onSubmit={submit}>
    <button type="button" className="live-back" onClick={()=>setEditing(false)}>→ חזרה לבחירת נושא</button>
    {gift&&<p className="live-paste-ok">קיבלתם חידון מוכן. אפשר לשנות כל שאלה, ואז לפתוח חדר.</p>}
    <div className="live-editor-top"><label>שם המשחק<input value={title} maxLength={80} onChange={e=>setTitle(e.target.value)} placeholder="למשל: החידון של כיתה ג׳2" /></label>
      <label>זמן לכל שאלה<select value={seconds} onChange={e=>setSeconds(+e.target.value)}>{[5,10,15,20,30,45,60].map(n=><option key={n} value={n}>{n} שניות</option>)}</select></label></div>
    {questions.map((item,i)=><fieldset className="live-question-edit" key={item.id}><legend>שאלה {i+1}</legend>
      <textarea value={item.q} maxLength={240} rows={2} onChange={e=>patch(i,{q:e.target.value})} placeholder="מה תרצו לשאול?" aria-label={`נוסח שאלה ${i+1}`} />
      {item.verified&&item.source&&<a className="live-question-source" href={item.source.url} target="_blank" rel="noopener noreferrer">✓ מקור לבדיקה — {item.source.label} ↗</a>}
      <div className="live-option-edit">{item.options.map((answer,j)=><div className={`live-answer edit ${COLORS[j]}`} key={j}>
        <button type="button" onClick={()=>patch(i,{correct:j})} aria-label={`סימון תשובה ${j+1} כנכונה`} aria-pressed={item.correct===j}>{item.correct===j?'✓':MARKS[j]}</button>
        <input value={answer} maxLength={120} onChange={e=>option(i,j,e.target.value)} placeholder={`תשובה ${j+1}`} />
        {item.options.length>2&&<button type="button" className="live-remove" onClick={()=>patch(i,{options:item.options.filter((_,n)=>n!==j),correct:item.correct===j?null:item.correct>j?item.correct-1:item.correct})} aria-label="מחיקת תשובה">×</button>}
      </div>)}</div>
      <div className="live-edit-actions">{item.options.length<4&&<button type="button" onClick={()=>patch(i,{options:[...item.options,'']})}>+ תשובה</button>}<span />
        <button type="button" onClick={()=>move(i,-1)} disabled={!i}>↑</button><button type="button" onClick={()=>move(i,1)} disabled={i===questions.length-1}>↓</button>
        <button type="button" onClick={()=>setQuestions(all=>[...all.slice(0,i+1),{...item,id:Math.random().toString(36).slice(2,10),options:[...item.options]},...all.slice(i+1)])}>שכפול</button>
        {questions.length>1&&<button type="button" className="danger" onClick={()=>setQuestions(all=>all.filter((_,n)=>n!==i))}>מחיקה</button>}
      </div></fieldset>)}
    <div className="live-editor-buttons">{questions.length<50&&<button type="button" className="live-add-question" onClick={()=>setQuestions(all=>[...all,q()])}>+ שאלה חדשה</button>}</div>
    <p className="live-save-note">הטיוטה נשמרת אוטומטית במכשיר • עד 50 שאלות • לסימון התשובה הנכונה לוחצים על הסימן שלידה</p>
    {error&&<p className="live-error" role="alert">{error}</p>}
    <div className="live-takeaway"><button type="button" onClick={printQuiz}>🖨️ להדפיס כדף שאלות</button><button type="button" onClick={shareQuiz}>{linked==='ok'?'✓ הקישור הועתק':'🔗 קישור למורה אחרת'}</button></div>
    {linked&&<p className="live-save-note">{linked==='ok'?'הדביקו אותו בהודעה. מי שפותח רואה גם את התשובות, אז לא לשלוח לתלמידים.':<>העתיקו את הקישור: <input readOnly dir="ltr" value={linked} onFocus={e=>e.target.select()} aria-label="קישור לחידון"/></>}</p>}
    {printing&&<QuizPrint title={printing.title} questions={printing.questions} onClose={()=>setPrinting(false)}/>}
    <div className="live-create-quick"><div><b>מוכנים?</b><span>{questions.length} שאלות · פותחים חדר ומקבלים קוד ו־QR</span></div><button className="live-create" disabled={busy}>{busy?'פותחים את חדר המשחק…':'🚀 פתיחת חדר המשחק'}</button></div>
  </form>
}

export default function LiveQuizHome(){
 const nav=useNavigate(),[tab,setTab]=useState('start'),[code,setCode]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('')
 const owned=liveMemory.owned()
 const create=async quiz=>{setBusy(true);setError('');try{const token=newLiveToken(),gameCode=await liveQuizDb.create(token,quiz.title,quiz.questions,quiz.seconds);liveMemory.rememberHost(gameCode,token,quiz.title);localStorage.removeItem('buga-live-draft');nav(`/live/${gameCode}/host`)}catch(e){setError(liveErrorText(e.code))}finally{setBusy(false)}}
 const join=e=>{e.preventDefault();const value=cleanCode(code);if(value.length===6)nav(`/play/${value}`);else setError('קוד משחק מכיל 6 אותיות ומספרים.')}
 return <div className="live-home">
  <SEO title="חידון לכיתה אונליין בחינם, בלי הרשמה: בוגה לייב" description="השאלות על המקרן והתלמידים עונים מהטלפון, עד 100 משתתפים. חידונים מוכנים בעברית, או שאלות שמדביקים מאקסל. בלי הרשמה." path="/live" structuredData={faqSchema(LIVE_FAQ)} />
  <div className="live-home-inner"><Breadcrumbs items={[{label:'בית',href:'/'},{label:'משחקים',href:'/games'},{label:'בוגה לייב'}]} />
   <header className="live-hero live-hero-compact"><div className="live-logo-orb">B!</div><h1>בוגה לייב</h1><h2>חידון לכל הכיתה: אתם על המסך, כולם עונים מהטלפון</h2>
    <p className="live-hero-line" dir="rtl">{[['👥','עד 100 משתתפים'],['📱','מצטרפים בסריקת QR'],['✓',`${getLiveQuizBankStats().total.toLocaleString('he-IL')} שאלות בדוקות`],['🆓','בלי חשבון']].map(([icon,t])=><span key={t} dir="rtl"><i aria-hidden="true">{icon}</i> {t}</span>)}</p></header>
   <div className="live-tabbar"><button aria-pressed={tab==='start'} onClick={()=>setTab('start')}>🎤 אני מנחה</button><button aria-pressed={tab==='join'} onClick={()=>setTab('join')}>📱 יש לי קוד</button></div>
   {error&&<p className="live-error" role="alert">{error}</p>}
   {tab==='join'?<section className="live-join-card"><span>🎮</span><h2>יש לכם קוד?</h2><p>הקלידו את קוד המשחק שקיבלתם מהמנחה</p><form onSubmit={join}><input dir="ltr" inputMode="text" autoCapitalize="characters" value={code} onChange={e=>setCode(cleanCode(e.target.value))} maxLength={12} placeholder="ABC123" aria-label="קוד משחק" autoFocus/><button>כניסה</button></form></section>
   :<><section className="live-builder" data-no-again="1"><LiveEditor onCreate={create} busy={busy}/></section>
    {owned.length>0&&<section className="live-owned"><h2>המשחקים שלי</h2><div>{owned.slice(0,6).map(game=><Link key={game.code} to={`/live/${game.code}/host`}><b>{game.title}</b><span dir="ltr">{game.code}</span></Link>)}</div></section>}
    </>}
   <LiveGuide/>
  </div>
 </div>
}
