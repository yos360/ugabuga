import {useEffect,useState} from 'react';
import {useSearchParams} from 'react-router-dom';
import SEO from '../components/ui/SEO';
import {rankThemes} from './model.mjs';
import {guide,CAREER_PACK,TEST_PATH,REPORT_PATH} from './guide.mjs';
import './career.css';

const activity={
 'hands-on+investigation':'בחרו חפץ שלא עובד כמו שציפיתם. תעדו מתי הבעיה מופיעה, בדקו הסבר אחד ונסו תיקון קטן ובטוח.',
 'creativity+hands-on':'שרטטו שתי גרסאות של חפץ פשוט והכינו דגם אחד. בדקו אם נהניתם יותר מהרעיון או מההכנה.',
 'hands-on+helping':'הדגימו פעולה מעשית פשוטה למתחיל, ואז תנו לו להתנסות. שימו לב אם תרצו להמשיך לבנות או להדריך.',
 'hands-on+leadership':'חלקו משימות בפרויקט בנייה קטן ובצעו גם משימה אחת בעצמכם. בסיום השוו את התיאום לעשייה.',
 'hands-on+organization':'הכינו כמה יחידות של אותו פריט. ארגנו את החומרים ונסו לפשט את רצף העבודה.',
 'creativity+investigation':'בדקו איפה שני אנשים נתקעים בשימוש בכלי מוכר, ושרטטו שני פתרונות שונים. השוו בין ההנאה מהבדיקה להנאה מהעיצוב.',
 'helping+investigation':'שאלו מישהו מה מקשה עליו במשימה, צפו בה בלי להתערב, ואז בדקו איתו אם שינוי אחד עוזר.',
 'investigation+leadership':'אספו עובדות על החלטה קבוצתית קטנה והציגו שתי אפשרויות. שימו לב אם נהניתם יותר מהבדיקה או מהדיון.',
 'investigation+organization':'מצאו פער קטן בין שתי רשימות. נסו להבין מה גרם לו והציעו בדיקה חוזרת שתזהה אותו מוקדם.',
 'creativity+helping':'עצבו דף הסבר למי שלומד מיומנות חדשה. צפו איך משתמשים בו ושפרו שלב אחד.',
 'creativity+leadership':'הכינו שני רעיונות לאירוע קטן והציגו אותם לשני אנשים. גלו איזו תגובה שינתה את הבחירה שלכם.',
 'creativity+organization':'הפכו יצירה חד־פעמית לתבנית שאפשר להשתמש בה שוב. בדקו אם המסגרת עזרה לכם ליצור.',
 'helping+leadership':'הנחו מפגש תרגול קצר. הקדישו חלק להדרכה אישית וחלק לבחירת הצעד הבא של הקבוצה.',
 'helping+organization':'הפכו תהליך הרשמה מבלבל לרשימת פעולות ברורה. תנו למישהו לנסות אותה והקשיבו לשאלות שלו.',
 'leadership+organization':'נהלו עדכון קצר על משימה קבוצתית. סיימו בהחלטה אחת וברשימה של אחריות, מועד ותוצאה רצויה.',
};
export function CareerSample(){
  return <details className="uga-career-sample"><summary>דוגמה לדוח המלא</summary><p><b>דוגמה בלבד:</b> חקירה וניתוח + יצירה.</p><p>{activity['creativity+investigation']}</p><p>בשבוע הראשון בדוח נציע לבדוק שני תיאורי תפקיד מכל כיוון ולסמן אילו משימות באמת מושכות אותך.</p></details>;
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
          const ranked=rankThemes(JSON.parse(data.meta||'null'));
          setStatus(ranked?{mode:'ready',ranked}:{mode:'missing'});return;
        }
        setStatus({mode:'pending'});if(n<5)timer=setTimeout(()=>get(n+1),3000);
      }catch{if(active)setStatus({mode:'error'});}
    }
    get();return ()=>{active=false;controller.abort();clearTimeout(timer);};
  },[attempt,order,valid]);
  const ranked=status.ranked,standout=ranked&&ranked[1].score>0&&ranked[1].score>ranked[2].score,combo=standout?activity[[ranked[0].id,ranked[1].id].sort().join('+')]:null;
  return <main dir="rtl" lang="he" className="uga-career"><SEO title="דוח הקריירה האישי" path={REPORT_PATH} noindex/><h1>דוח הקריירה האישי</h1>
    {status.mode!=='ready'?<section className="uga-career-card"><h2>{states[status.mode]}</h2>{status.mode==='pending'&&<p>הדוח ייפתח רק לאחר אישור התשלום. אין צורך לשלם שוב.</p>}
      {['pending','error'].includes(status.mode)&&<button type="button" onClick={()=>{setStored({mode:'loading',order});setAttempt(n=>n+1);}}>בדיקה חוזרת</button>}
      <p><a href={TEST_PATH}>חזרה למבחן החינמי</a></p></section>:<article className="uga-career-card"><h2>מפת תחומי העניין שלך</h2>
      <p>הניקוד בכל תחום נע בין 0 ל־24 לפי מה שסימנת. הוא אינו אחוז התאמה, מדד יכולת או השוואה לאחרים. תחומים בשוויון שווים בעוצמת העניין שסימנת.</p>
      <section className="uga-career-offer"><h3>{combo?ranked.slice(0,2).map(r=>r.label).join(' + '):'שילוב תחומים לבדיקה'}</h3><p>{combo||'אין בתוצאה זוג אחד שמובחן בבירור. אפשר לבחור שני תחומים מסקרנים ולנסות פעילות קצרה מכל אחד, בלי להסיק שאחד מתאים יותר.'}</p></section>
      <h3>שלושה כיוונים בפירוט</h3><div className="uga-career-grid">{ranked.slice(0,3).map(({id,label,score})=><section key={id}><h4>{label} · <bdi>{score}/24</bdi></h4>{score>0&&<p>{guide[id].why}</p>}<p><b>רעיונות לתפקידים:</b> {guide[id].roles.join(', ')}.</p><p><b>מה כדאי לנסות:</b> {guide[id].try}</p><p><b>שאלה לאדם מהתחום:</b> {guide[id].ask}</p></section>)}</div>
      <h3>שלושת התחומים הנוספים</h3><ul>{ranked.slice(3).map(({id,label,score})=><li key={id}><b>{label} · <bdi>{score}/24</bdi>.</b> {guide[id].try}</li>)}</ul>
      <h3>תוכנית לארבעה שבועות</h3><ol>
        <li><b>שבוע 1:</b> קראו שני תיאורי תפקיד לכל כיוון שבחרתם. סמנו אילו משימות נראות מעניינות ואילו פחות.</li>
        <li><b>שבוע 2:</b> {combo||'נסו פעילות קצרה אחת בכל כיוון ועקבו אחר מה שנתן לכם אנרגיה.'}</li>
        <li><b>שבוע 3:</b> שאלו שני אנשים שעובדים בתחומים האלה מה הם עושים ביום רגיל ואילו דרכי כניסה הם מכירים.</li>
        <li><b>שבוע 4:</b> השוו את מה שלמדתם לזמן, לתקציב ולאילוצים שלכם. בחרו צעד אחד שאפשר לנסות בלי להתחייב להכשרה יקרה.</li>
      </ol><p>שמרו את קישור ההזמנה לעצמכם. אפשר לחזור אליו כדי לפתוח את הדוח מחדש.</p>
      <div className="uga-career-actions no-print"><button className="uga-career-primary" type="button" onClick={()=>window.print()}>הדפסה או שמירה כ־PDF</button><a href={TEST_PATH}>חזרה למבחן</a></div>
    </article>}
  </main>;
}
