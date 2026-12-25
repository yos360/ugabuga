import { useCallback, useEffect, useRef, useState } from 'react'
import { currentSupplierUser, signInToSupplierContent, supplierAuth, suppliersDb } from '../../utils/suppliersDb'
const style='w-full rounded-xl border-2 border-slate-200 bg-white p-3 text-slate-900'
const btn='rounded-xl bg-[var(--ink)] px-4 py-2.5 font-bold text-white disabled:opacity-50'
const labels={post:'עדכון מהעסק',comment:'תגובה',review:'ביקורת'}
const statusLabel={pending:'ממתין לאישור',approved:'פורסם',rejected:'לא אושר',hidden:'הוסתר'}
function useContentEnabled(){const [yes,setYes]=useState(false);useEffect(()=>{let live=true;suppliersDb.contentOffer().then(v=>{if(live)setYes(v===true)}).catch(()=>{});return()=>{live=false}},[]);return yes}
function useAccount(enabled){const [user,setUser]=useState(undefined);useEffect(()=>{if(!enabled)return;let live=true;currentSupplierUser().then(u=>{if(live)setUser(u)});const {data}=supplierAuth.auth.onAuthStateChange((event,session)=>{if(event!=='INITIAL_SESSION'&&live)setUser(session?.user||null)});return()=>{live=false;data.subscription.unsubscribe()}},[enabled]);return user}
function ContentForm({supplierId,kind,parent=null,onSaved}){
 const [body,setBody]=useState(''),[rating,setRating]=useState(5),[adult,setAdult]=useState(false),[err,setErr]=useState(''),[sent,setSent]=useState(false),[busy,setBusy]=useState(false),pending=useRef(false)
 const submit=async e=>{e.preventDefault();if(pending.current||!adult)return;pending.current=true;setBusy(true);setErr('');setSent(false);try{await suppliersDb.contentSubmit(supplierId,{kind,body,rating:kind==='review'?rating:null,parent,adult});setBody('');setAdult(false);setSent(true);await onSaved?.()}catch(e){setErr(e.message)}finally{pending.current=false;setBusy(false)}}
 return <form className="mt-3 space-y-3 rounded-2xl border bg-white p-4" onSubmit={submit}>
   <h3 className="font-black">{labels[kind]} חדש/ה</h3>
   {kind==='review'&&<label className="block font-bold">דירוג<select className={style} value={rating} onChange={e=>setRating(Number(e.target.value))}>{[5,4,3,2,1].map(n=><option key={n} value={n}>{n} מתוך 5</option>)}</select></label>}
   <label className="block font-bold">טקסט<textarea className={style} value={body} onChange={e=>setBody(e.target.value)} minLength={10} maxLength={1200} rows={3} required placeholder={kind==='post'?'עדכון על השירות או הפעילות שלכם':'שתפו חוויה או תגובה עניינית, בלי מידע אישי'}/></label>
   <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1 size-5 shrink-0" checked={adult} onChange={e=>setAdult(e.target.checked)}/>אני בן/בת 18 ומעלה, כתבתי תוכן מקורי ואמיתי, ללא פרטים אישיים של ילדים. {kind==='review'?'הביקורת משקפת את החוויה שלי. ':''}התוכן נשלח לבדיקה לפני שיופיע באתר.</label>
   <button className={btn} disabled={busy||!adult||body.trim().length<10}>{busy?'שולחים…':'שליחה לבדיקה'}</button>{sent&&<p role="status" className="font-bold text-emerald-800">נשלח לבדיקה. עדיין לא פורסם.</p>}{err&&<p role="alert" className="font-bold text-rose-800">{err}</p>}
 </form>
}
function MyContent({ supplierId, refresh=0, onlyPosts=false }){
 const [items,setItems]=useState(null),[err,setErr]=useState(''),[busy,setBusy]=useState(false),pending=useRef(false)
 const load=useCallback(()=>suppliersDb.contentMine(supplierId).then(setItems).catch(e=>setErr(e.message)),[supplierId])
 useEffect(()=>{load()},[load,refresh])
 const withdraw=async id=>{if(pending.current)return;pending.current=true;setBusy(true);setErr('');try{await suppliersDb.contentWithdraw(id);await load()}catch(e){setErr(e.message)}finally{pending.current=false;setBusy(false)}}
 const shown=(items||[]).filter(x=>!onlyPosts||x.kind==='post')
 return <div className="mt-3">{err&&<p role="alert" className="text-rose-800">{err}</p>}{shown.length>0&&<ul className="space-y-2">{shown.map(c=><li key={c.id} className="rounded-xl border bg-white p-3"><b>{labels[c.kind]} · {statusLabel[c.status]}</b><p className="whitespace-pre-wrap break-words">{c.body}</p>{['pending','approved'].includes(c.status)&&<button type="button" disabled={busy} onClick={()=>withdraw(c.id)} className="text-sm font-bold text-rose-800 underline">הסרת התוכן שלי</button>}</li>)}</ul>}</div>
}
function AdultSignIn({slug}){
 const [email,setEmail]=useState(''),[adult,setAdult]=useState(false),[busy,setBusy]=useState(false),[sent,setSent]=useState(false),[err,setErr]=useState(''),pending=useRef(false)
 const submit=async e=>{e.preventDefault();if(!adult||pending.current)return;pending.current=true;setBusy(true);setErr('');try{const {error}=await signInToSupplierContent(email.trim(),slug);if(error)throw Error('לא הצלחנו לשלוח קישור. נסו שוב מאוחר יותר.');setSent(true)}catch(e){setErr(e.message)}finally{pending.current=false;setBusy(false)}}
 return sent?<p role="status" className="rounded-xl bg-emerald-50 p-3">נשלח קישור אימות למייל. חזרו לעמוד לאחר לחיצה עליו.</p>:<details className="mt-3 rounded-2xl border bg-white p-4"><summary className="cursor-pointer font-bold">כתיבת ביקורת או תגובה (למבוגרים בלבד)</summary><form onSubmit={submit} className="mt-3 space-y-3"><p className="text-sm">כדי למנוע תגובות מזויפות נדרש אימות במייל. המייל לא יפורסם. לא מיועד לילדים.</p><label className="flex items-center gap-2"><input type="checkbox" checked={adult} onChange={e=>setAdult(e.target.checked)} disabled={busy}/>אני בן/בת 18 ומעלה</label><label className="block font-bold">כתובת מייל מבוגר<input type="email" className={style} value={email} onChange={e=>setEmail(e.target.value)} required disabled={busy} dir="ltr"/></label><button className={btn} disabled={!adult||busy}>{busy?'שולחים…':'קבלת קישור אימות'}</button>{err&&<p role="alert" className="text-rose-800">{err}</p>}</form></details>
}
export function SupplierContentEditor({card}){
 const enabled=useContentEnabled(),[refresh,setRefresh]=useState(0)
 if(!enabled||card.plan!=='page')return null
 return <section className="rounded-3xl border-2 border-violet-200 bg-violet-50 p-4 sm:p-6"><h2 className="text-2xl font-black">✍️ פוסטים ועדכונים לעמוד העסק</h2><p>עדכונים יופיעו רק אחרי אישור צוות האתר. כרטיס בסיסי נשאר חינם גם אם הניסיון נגמר.</p>{card.status==='approved'?<ContentForm supplierId={card.id} kind="post" onSaved={()=>setRefresh(v=>v+1)}/>:<p className="mt-2 font-bold">כתיבת פוסטים זמינה לאחר אישור הכרטיס.</p>}<MyContent supplierId={card.id} refresh={refresh} onlyPosts/></section>
}
export function PublicSupplierContent({card}){
 const enabled=useContentEnabled(),user=useAccount(enabled),[items,setItems]=useState(null),[err,setErr]=useState(''),[refresh,setRefresh]=useState(0),[comment,setComment]=useState(null)
 useEffect(()=>{if(!enabled||card.plan!=='page')return;let live=true;suppliersDb.contentPublic(card.id).then(v=>{if(live)setItems(v)}).catch(e=>{if(live)setErr(e.message)});return()=>{live=false}},[enabled,card.id,card.plan,refresh])
 if(!enabled||card.plan!=='page')return null
 const list=items||[],posts=list.filter(x=>x.kind==='post'),reviews=list.filter(x=>x.kind==='review')
 const update=()=>setRefresh(v=>v+1)
 return <section className="mx-auto mt-8 max-w-4xl space-y-4 rounded-3xl border-2 border-slate-200 bg-white p-4 sm:p-6" aria-labelledby="supplier-content-title"><h2 id="supplier-content-title" className="text-2xl font-black">עדכונים וביקורות</h2>{err&&<p role="alert" className="text-rose-800">{err}</p>}
  {items===null&&!err&&<p>טוענים…</p>}
  {posts.map(p=><article key={p.id} className="rounded-2xl border bg-slate-50 p-4"><b>עדכון מהעסק</b><p className="mt-2 whitespace-pre-wrap break-words">{p.body}</p><time className="text-xs text-slate-600">{new Date(p.created_at).toLocaleDateString('he-IL')}</time><div className="mt-3 space-y-2">{list.filter(c=>c.kind==='comment'&&c.parent_id===p.id).map(c=><div className="rounded-xl bg-white p-3" key={c.id}><b className="text-sm">תגובה</b><p className="whitespace-pre-wrap break-words">{c.body}</p></div>)}</div>{user&&<button className="mt-2 font-bold text-blue-800 underline" onClick={()=>setComment(v=>v===p.id?null:p.id)}>הוספת תגובה</button>}{user&&comment===p.id&&<ContentForm supplierId={card.id} kind="comment" parent={p.id} onSaved={update}/>}</article>)}
  <h3 className="text-xl font-black">ביקורות</h3><p className="text-sm text-slate-600">הביקורות עוברות בדיקת תוכן. לא מאומת שהכותבים הזמינו שירות.</p>{reviews.length===0&&items!==null&&<p>עדיין אין ביקורות שפורסמו.</p>}{reviews.map(r=><article className="rounded-xl border p-3" key={r.id}><b aria-label={`${r.rating} מתוך 5`}>{'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}</b> <span className="text-sm">{r.rating}/5</span><p className="mt-1 whitespace-pre-wrap break-words">{r.body}</p></article>)}
  {user===null?<AdultSignIn slug={card.slug}/>:user&&<><ContentForm supplierId={card.id} kind="review" onSaved={update}/><MyContent supplierId={card.id} refresh={refresh}/></>}
 </section>
}
export function AdminSupplierContent(){
 const enabled=useContentEnabled(),[items,setItems]=useState(null),[err,setErr]=useState(''),[busy,setBusy]=useState(false),pending=useRef(false)
 const load=useCallback(()=>suppliersDb.contentAdminList().then(setItems).catch(e=>setErr(e.message)),[])
 useEffect(()=>{if(enabled)load()},[enabled,load]);if(!enabled)return null
 const decide=async(id,status)=>{if(pending.current)return;pending.current=true;setBusy(true);setErr('');try{await suppliersDb.contentDecide(id,status);await load()}catch(e){setErr(e.message)}finally{pending.current=false;setBusy(false)}}
 return <section className="my-8 rounded-3xl border-2 border-violet-200 bg-violet-50 p-4"><h2 className="text-2xl font-black">בדיקת פוסטים, תגובות וביקורות ספקים</h2><p className="mb-3">בדקו זכויות, תוכן לא מתאים ומידע אישי. אין לפרסם ביקורות מזויפות או פרטי ילדים.</p>{err&&<p role="alert" className="text-rose-800">{err}</p>}{items===null?<p>טוענים…</p>:!items.length?<p>אין תוכן לבדיקה.</p>:<ul className="space-y-3">{items.map(c=><li className="rounded-2xl border bg-white p-3" key={c.id}><p className="font-bold">{c.supplier_name} · {labels[c.kind]} · {statusLabel[c.status]}{c.rating?` · ${c.rating}/5`:''}</p><p className="whitespace-pre-wrap break-words">{c.body}</p><div className="mt-2 flex gap-2">{c.status==='pending'&&<><button className={btn} disabled={busy} onClick={()=>decide(c.id,'approved')}>אישור</button><button className="rounded-xl border px-4 py-2 font-bold" disabled={busy} onClick={()=>decide(c.id,'rejected')}>דחייה</button></>}{c.status==='approved'&&<button className="font-bold text-rose-800 underline" disabled={busy} onClick={()=>decide(c.id,'hidden')}>הסתרה</button>}</div></li>)}</ul>}</section>
}
