import {useEffect,useState} from 'react';
import {useSearchParams} from 'react-router-dom';
import SEO from '../components/ui/SEO';
import {analyzeFocus,getPair,makePlan,resolveFocus,roleNotes,sampleTotals} from './report-content.mjs';
import {guide,CAREER_PACK,TEST_PATH,REPORT_PATH} from './guide.mjs';
import './career.css';

function Plan({focus}){
  return <ol className="uga-career-weeks">{makePlan(focus).map(({title,action,output},i)=><li key={title}>
    <h4>שבוע {i+1}: {title}</h4><p>{action}</p><p><b>בסוף השבוע:</b> {output}</p>
  </li>)}</ol>;
}
function RoleCard({role}){
  return <div className="uga-career-role">
    <h5>{role.title}</h5>
    <p><b>מה עושים:</b> {role.day}</p>
    <p><b>איך אפשר להתחיל בישראל:</b> {role.entry}</p>
    <p><a href={role.url} target="_blank" rel="noopener noreferrer">{role.source} <span className="sr-only">(נפתח בחלון חדש)</span></a></p>
  </div>;
}
export function CareerSample(){
  const example=analyzeFocus(sampleTotals).chosen;
  const pair=getPair(example);
  return <details className="uga-career-sample">
    <summary>דוגמה לדוח המלא</summary>
    <p><b>דוגמה בלבד:</b> חקירה וניתוח + יצירה.</p>
    <h3>{pair.title}</h3><p>{pair.meaning}</p>
    <RoleCard role={roleNotes.investigation[1]}/>
    <h3>תוכנית לדוגמה לארבעה שבועות</h3><Plan focus={example}/>
  </details>;
}
function PaidProfile({profile}){
  const [selected,setSelected]=useState([]);
  const focus=resolveFocus(profile,selected);
  const pair=getPair(focus);
  const selectable=profile.mode==='none'||profile.mode==='tie';
  const change=id=>setSelected(previous=>previous.includes(id)?previous.filter(x=>x!==id)
    : previous.length<2?[...previous,id]:previous);
  return <>
    <h2>מפת תחומי העניין שלך</h2>
    <p>הניקוד בכל תחום נע בין 0 ל־24 לפי מה שסימנת. הוא אינו אחוז התאמה, מדד יכולת או השוואה לאחרים. תחומים עם אותו ניקוד משקפים אותה עוצמת עניין בתשובות שלך.</p>
    <ul className="uga-career-score-list">{profile.ranked.map(({id,label,score})=><li key={id}>
      {label} · <bdi>{score}/24</bdi>
    </li>)}</ul>
    {selectable&&<fieldset className="uga-career-focus">
      <legend>{profile.mode==='tie'?'אין זוג יחיד שבולט מעל השאר':'השאלון לא סימן תחום מועדף'}</legend>
      <p>{profile.mode==='tie'?'הניקוד לא מצדיק בחירה אוטומטית בין התחומים הבאים.'
        :'לא סומן עניין בפעילויות שהופיעו כאן. זה לא אומר שמקצוע מסוים לא מתאים לך.'}
        {' '}אפשר לבחור עד שני תחומים לבדיקה. הבחירה לא משנה את התוצאה.</p>
      <div className="uga-career-options">{profile.eligible.map(({id,label})=><label key={id}>
        <input type="checkbox" checked={selected.includes(id)} disabled={selected.length>=2&&!selected.includes(id)}
          onChange={()=>change(id)}/>{label}
      </label>)}</div>
    </fieldset>}
    <section className="uga-career-offer" aria-live="polite">
      <h3>{pair ? pair.title : focus.length===1 ? focus[0].label : 'להתחיל בניסוי קטן'}</h3>
      {pair?<><p><b>{focus.map(({label})=>label).join(' + ')}</b></p><p>{pair.meaning}</p>
        <p><b>ניסוי קצר:</b> {pair.experiment}</p></>
        :<p>{focus.length===1
          ? (profile.mode==='single'?'זהו התחום היחיד שקיבל ניקוד חיובי; אין סיבה להסיק מהשאלון על שילוב נוסף. ':'זה הכיוון שבחרת לבדוק. ') + guide[focus[0].id].try
          :'אפשר לבחור כיוון או שניים כדי לראות פירוש מעשי. גם בלי בחירה אפשר להתחיל בתוכנית הכללית למטה.'}</p>}
    </section>
    {focus.length>0&&<><h3>תפקידים שאפשר לבדוק בישראל</h3>
      <p>אלה דוגמאות להתנסות ובירור, לא המלצה להירשם או הבטחת התאמה. תנאי קבלה, הכרה ורישוי עשויים להשתנות.</p>
      <div className="uga-career-grid">{focus.map(({id,label,score})=><section key={id}>
        <h4>{label}</h4>{score>0&&<p>{guide[id].why}</p>}
        {roleNotes[id].map(role=><RoleCard key={role.title} role={role}/>)}
        <p><b>כדאי לשאול:</b> {guide[id].ask}</p>
      </section>)}</div></>}
    <h3>תוכנית אישית לארבעה שבועות</h3><Plan focus={focus}/>
    <details className="uga-career-sample"><summary>רעיונות גם לכיוונים אחרים</summary>
      {profile.ranked.filter(({id})=>!focus.some(theme=>theme.id===id)).map(({id,label})=><section key={id}>
        <h4>{label}</h4><p>{guide[id].try}</p>
        {roleNotes[id].map(role=><RoleCard key={role.title} role={role}/>)}
      </section>)}
    </details>
  </>;
}
const states={loading:'פותחים את הדוח…',pending:'ממתינים לאישור התשלום',missing:'לא נמצא דוח קריירה עבור הקישור הזה',error:'לא הצלחנו לבדוק את מצב ההזמנה'};
export default function CareerReportPage(){
  const [stored,setStored]=useState({mode:'loading'}),[attempt,setAttempt]=useState(0);
  const [params]=useSearchParams(), order=params.get('o')||params.get('paid')||'';
  const valid=/^[a-f0-9]{24}$/.test(order);
  const status=valid?(stored.order===order?stored:{mode:'loading'}):{mode:'missing'};
  useEffect(()=>{
    if(!valid)return;
    const setStatus=state=>setStored({...state,order});
    let active=true,timer;
    const controller=new AbortController();
    async function get(n=0){
      try{
        const r=await fetch('/api/pay?o='+order,{cache:'no-store',referrerPolicy:'no-referrer',signal:controller.signal});
        if(!active)return;
        if(r.status===404){setStatus({mode:'missing'});return;}
        if(!r.ok)throw Error('status');
        const data=await r.json();
        if(!active)return;
        if(data.pack!==CAREER_PACK){setStatus({mode:'missing'});return;}
        if(data.status==='paid'){
          const profile=analyzeFocus(JSON.parse(data.meta||'null'));
          setStatus(profile?{mode:'ready',profile}:{mode:'missing'});return;
        }
        setStatus({mode:'pending'});if(n<5)timer=setTimeout(()=>get(n+1),3000);
      }catch{if(active)setStatus({mode:'error'});}
    }
    get();return ()=>{active=false;controller.abort();clearTimeout(timer);};
  },[attempt,order,valid]);
  return <main dir="rtl" lang="he" className="uga-career"><SEO title="דוח הקריירה האישי" path={REPORT_PATH} noindex/><h1>דוח הקריירה האישי</h1>
    {status.mode!=='ready'?<section className="uga-career-card"><h2>{states[status.mode]}</h2>{status.mode==='pending'&&<p>הדוח ייפתח רק לאחר אישור התשלום. אין צורך לשלם שוב.</p>}
      {['pending','error'].includes(status.mode)&&<button type="button" onClick={()=>{setStored({mode:'loading',order});setAttempt(n=>n+1);}}>בדיקה חוזרת</button>}
      <p><a href={TEST_PATH}>חזרה למבחן החינמי</a></p></section>:<article className="uga-career-card"><PaidProfile key={order} profile={status.profile}/><p>שמרו את קישור ההזמנה לעצמכם. אפשר לחזור אליו כדי לפתוח את הדוח מחדש.</p>
      <div className="uga-career-actions no-print"><button className="uga-career-primary" type="button" onClick={()=>window.print()}>הדפסה או שמירה כ־PDF</button><a href={TEST_PATH}>חזרה למבחן</a></div>
    </article>}
  </main>;
}
