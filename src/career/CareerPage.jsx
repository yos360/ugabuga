import {useEffect,useRef,useState} from 'react';
import SEO from '../components/ui/SEO';
import {ITEMS,THEMES,scoreResponses,rankThemes} from './model.mjs';
import {guide,PRICE_LABEL,CAREER_PACK,TEST_PATH} from './guide.mjs';
import {CareerSample} from './CareerReportPage';
import './career.css';

const scale=['בכלל לא','קצת','במידה מסוימת','די הרבה','מאוד'];
const storageKey='uga-career-interest-result-v1';
export default function CareerPage(){
  const [step,setStep]=useState(-1),[answers,setAnswers]=useState([]),[saved,setSaved]=useState(null);
  const [busy,setBusy]=useState(false),[notice,setNotice]=useState('');
  const h=useRef(null), buying=useRef(false);
  useEffect(()=>{let active=true;queueMicrotask(()=>{if(!active)return;try{const value=JSON.parse(sessionStorage.getItem(storageKey)||'null');if(rankThemes(value))setSaved(value);}catch{/* storage unavailable */}});return ()=>{active=false;};},[]);
  useEffect(()=>{if(step>=0)h.current?.focus();},[step]);
  function start(){
    setSaved(null);setNotice('');setAnswers(Array(ITEMS.length).fill(null));setStep(0);
    try{sessionStorage.removeItem(storageKey);}catch{/* storage unavailable */}
  }
  function next(event){
    event.preventDefault();if(answers[step]==null)return;
    if(step+1===ITEMS.length){try{sessionStorage.setItem(storageKey,JSON.stringify(scoreResponses(answers)));}catch{/* storage unavailable */}}
    setStep(step+1);
  }
  async function buy(totals){
    if(!totals||buying.current)return;
    buying.current=true;setBusy(true);setNotice('');
    try{
      const response=await fetch('/api/pay',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({pack:CAREER_PACK,meta:JSON.stringify(totals)})});
      const data=await response.json();
      if(response.status===503){setNotice('התשלום עדיין לא זמין. לא בוצע חיוב, והתוצאה החינמית נשארת כאן.');return;}
      if(!response.ok||!data.ok||typeof data.url!=='string')throw Error('order');
      const target=new URL(data.url,location.origin);
      if(target.origin!==location.origin||target.pathname!=='/api/pay/go'||!/^[a-f0-9]{24}$/.test(target.searchParams.get('o')||''))throw Error('checkout');
      location.assign(target.href);
    }catch{setNotice('לא הצלחנו לפתוח את דף התשלום. התוצאה החינמית נשארה כאן. לא בוצע חיוב.');}
    finally{buying.current=false;setBusy(false);}
  }
  let body;
  if(step<0)body=<section className="uga-career-card"><p className="uga-career-tag">למבוגרים · 36 שאלות · כ־5 דקות</p><h2>איזה סוג עבודה מעניין אותך?</h2><p>מדרגים פעילויות לפי כמה הן מעניינות, לא לפי ניסיון קודם. אין תשובות נכונות או לא נכונות.</p><p><b>בחינם:</b> שלושה כיוונים לבדיקה ופעילות אחת להתחלה בכל כיוון. <b>דוח מלא לבחירה:</b> {PRICE_LABEL} בתשלום חד־פעמי, בלי מנוי.</p><div className="uga-career-actions"><button type="button" className="uga-career-primary" onClick={start}>התחלת המבחן בחינם</button>{saved&&<button type="button" onClick={()=>setStep(ITEMS.length)}>הצגת התוצאה האחרונה</button>}</div><CareerSample/></section>;
  else if(step<ITEMS.length)body=<form className="uga-career-card" onSubmit={next}>
    <p>שאלה <bdi>{step+1} / {ITEMS.length}</bdi></p><progress aria-label="התקדמות במבחן" value={step+1} max={ITEMS.length}/>
    <fieldset><legend ref={h} tabIndex={-1}>{ITEMS[step].text}</legend><p>עד כמה הפעילות הזאת מעניינת אותך?</p>
      <div className="uga-career-options">{scale.map((label,value)=><label key={label}><input type="radio" name={ITEMS[step].id} checked={answers[step]===value} onChange={()=>setAnswers(old=>old.map((v,i)=>i===step?value:v))}/>{label}</label>)}</div>
    </fieldset><div className="uga-career-actions"><button type="button" disabled={step===0} onClick={()=>setStep(step-1)}>לשאלה הקודמת</button><button type="submit" className="uga-career-primary" disabled={answers[step]==null}>{step===ITEMS.length-1?'לתוצאה החינמית':'לשאלה הבאה'}</button></div>
  </form>;
  else {
    const totals=scoreResponses(answers)||saved,ranked=rankThemes(totals);
    if(!ranked) body=<section className="uga-career-card"><h2 ref={h} tabIndex={-1}>לא נמצאה תוצאה מלאה</h2><button onClick={start}>התחלה מחדש</button></section>;
    else {
      const tied=ranked[0].score===ranked.at(-1).score;
      body=<section className="uga-career-card"><p className="uga-career-tag">התוצאה החינמית</p><h2 ref={h} tabIndex={-1}>{tied?'אין תחום אחד שבולט בתוצאה':'שלושה כיוונים שכדאי לבדוק'}</h2>
      <p>{tied?'כל התחומים קיבלו אותו ניקוד. אלה דוגמאות להתחלה, לא דירוג של התאמה.':'אלה כיוונים ראשונים לפי הפעילויות שסימנת. התוצאה לא מודדת יכולת ולא קובעת איזה מקצוע מתאים לך.'} בשוויון, התחומים מוצגים לפי סדר קבוע, בלי לתת לאחד עדיפות.</p>
      <div className="uga-career-grid">{ranked.slice(0,3).map(({id,label,score})=><article key={id}><h3>{label}</h3>{!tied&&score>0&&<p>{guide[id].why}</p>}<p><b>רעיונות לבדיקה:</b> {guide[id].roles.slice(0,2).join(' או ')}.</p><p><b>צעד קטן:</b> {guide[id].try}</p></article>)}</div>
      <section className="uga-career-offer"><h3>דוח הקריירה המלא · {PRICE_LABEL}</h3><p>השוואה בין ששת התחומים, דרכים לבדוק שילובים ותוכנית התנסות לארבעה שבועות.</p><CareerSample/><p>תשלום חד־פעמי ללא מנוי. בהזמנה נשלחים רק ששת ציוני התחומים, לא התשובות לשאלות.</p><button className="uga-career-primary" type="button" disabled={busy} onClick={()=>buy(totals)}>{busy?'בודק זמינות…':'בדיקת זמינות לדוח המלא'}</button>{notice&&<p role="alert">{notice}</p>}</section>
      <button className="uga-career-again" type="button" disabled={busy} onClick={start}>לעשות את המבחן שוב</button></section>;
    }
  }
  return <main dir="rtl" lang="he" className="uga-career"><SEO title="מבחן תחומי עניין בקריירה למבוגרים" description="מבחן קריירה בעברית עם 36 שאלות, שלושה כיוונים בחינם ודוח הרחבה אופציונלי. כלי למחשבה ולבדיקה עצמית, לא אבחון מקצועי." path={TEST_PATH}/><h1>מבחן תחומי עניין בקריירה</h1>{body}
    <section className="uga-career-card"><h2>איך המבחן עובד?</h2><p>שש שאלות בכל תחום: {THEMES.map(t=>t.label).join(', ')}. אין הגבלת זמן, ואפשר לחזור לשאלה קודמת לפני שסוגרים את המבחן.</p><p>זהו שאלון להתנסות ולבחינת תחומי עניין. הוא לא מבחן כישורים, לא אבחון, ולא תחליף לייעוץ מקצועי.</p></section>
  </main>;
}
