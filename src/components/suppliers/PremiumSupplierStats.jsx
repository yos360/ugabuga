import { useEffect, useState } from 'react'
import { suppliersDb } from '../../utils/suppliersDb'
const periods=[7,30,90]
const metrics=[['views','צפיות בדף','bg-violet-600'],['whatsapp','לחיצות וואטסאפ','bg-emerald-600'],['phone','לחיצות לחיוג','bg-sky-600'],['links','לחיצות לאתר ולרשתות','bg-orange-600']]
export default function PremiumSupplierStats({card}){
  const [days,setDays]=useState(30),[metric,setMetric]=useState('views'),[result,setResult]=useState(null),[failed,setFailed]=useState(false)
  useEffect(()=>{if(card.plan!=='page')return;let live=true;suppliersDb.premiumStats(card.id,days).then(data=>{if(live){setResult(data);setFailed(false)}}).catch(()=>{if(live){setFailed(true);setResult(null)}});return()=>{live=false}},[card.id,card.plan,days])
  if(card.plan!=='page'||failed)return null
  const data=result?.days===days?result:null, series=data?.series||[], max=Math.max(1,...series.map(row=>row[metric]||0)), selected=metrics.find(x=>x[0]===metric)
  return <section className="rounded-3xl border-2 border-violet-200 bg-white p-4 sm:p-6" aria-labelledby="premium-stats-title"><div className="flex flex-wrap items-center justify-between gap-3"><h2 id="premium-stats-title" className="text-2xl font-black">📈 ניתוח חשיפה לפרימיום</h2><div className="flex gap-1" aria-label="טווח ימים">{periods.map(n=><button type="button" className={`rounded-xl border px-3 py-2 font-bold ${n===days?'bg-violet-100 border-violet-500':'bg-white border-slate-200'}`} aria-pressed={days===n} onClick={()=>setDays(n)} key={n}>{n} ימים</button>)}</div></div>
    {!data?<p className="mt-3">טוענים את המדדים…</p>:<><div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">{metrics.map(([key,label,color])=><button type="button" key={key} aria-pressed={metric===key} className={`min-w-0 rounded-2xl border p-3 text-start ${metric===key?'border-violet-600 bg-violet-50':'border-slate-200'}`} onClick={()=>setMetric(key)}><span className={`inline-block size-2 rounded-full ${color}`}/><b className="block text-2xl tabular-nums">{data.totals?.[key]||0}</b><span className="text-sm">{label}</span></button>)}</div><h3 className="mt-5 font-bold">{selected?.[1]} לפי יום</h3><div className="mt-1 rounded-xl bg-slate-50 p-3"><div className="flex h-32 items-end gap-px" aria-hidden="true">{series.map(row=><span key={row.day} title={`${row.day}: ${row[metric]||0}`} className={`min-w-0 flex-1 rounded-t ${selected?.[2]}`} style={{height:row[metric]?`${Math.max(3,row[metric]/max*100)}%`:'2px',opacity:row[metric]?1:.18}}/>)}</div><p className="mt-2 flex justify-between text-xs text-slate-600" dir="ltr"><span>{data.from}</span><span>{data.to}</span></p></div><details className="mt-2"><summary className="cursor-pointer text-sm font-bold">הנתונים בטבלה</summary><div className="max-h-64 overflow-auto"><table className="w-full text-sm"><thead><tr><th>תאריך</th><th>{selected?.[1]}</th></tr></thead><tbody>{series.map(row=><tr className="border-b" key={row.day}><td>{row.day}</td><td>{row[metric]||0}</td></tr>)}</tbody></table></div></details></>}
    <p className="mt-3 text-sm text-slate-600">נתוני פעילות מצטברים באתר, לפי שעון ישראל. לחיצה אינה פנייה, שיחה או הזמנה שהושלמה. אין מידע מזהה או הבטחת מספר לקוחות.</p></section>
}


// This summary is available on the free card after expiry, and uses exactly the
// server-stored trial interval instead of a rolling calendar date range.
const localTime = value => new Date(value).toLocaleString('he-IL',{timeZone:'Asia/Jerusalem',dateStyle:'medium',timeStyle:'short'})
export function TrialSummary({card,kind='premium'}) {
  const trial=kind==='basic'?card.basic_access:card.premium_trial
  const started=trial?.started_at, ended=trial?.ends_at
  const [data,setData]=useState(undefined),[failed,setFailed]=useState(false),[retry,setRetry]=useState(0)
  useEffect(()=>{if(!started||!ended)return;let live=true;(kind==='basic'?suppliersDb.basicSummary(card.id):suppliersDb.trialSummary(card.id)).then(v=>{if(live){setData(v);setFailed(false)}}).catch(()=>{if(live){setFailed(true);setData(undefined)}});return()=>{live=false}},[card.id,started,ended,retry,kind])
  if(!started||!ended)return null
  return <section className="rounded-3xl border-2 border-emerald-200 bg-emerald-50 p-4 sm:p-6" aria-labelledby={`trial-summary-${kind}`}><h2 id={`trial-summary-${kind}`} className="text-2xl font-black">{kind==='basic'?'סיכום ניסיון בסיסי':'סיכום תקופת הניסיון'}</h2>
    <p className="mt-1 text-sm">הניסיון התחיל ב־{localTime(started)} ומסתיים ב־{localTime(ended)} (שעון ישראל). הסיכום נשאר נגיש באזור האישי גם אם הדף אינו מוצג.</p>
    {failed?<p role="alert" className="mt-3 text-sm font-bold text-rose-800">לא ניתן לטעון את נתוני הניסיון כרגע. <button type="button" className="underline" onClick={()=>setRetry(v=>v+1)}>נסו שוב</button></p>:data===undefined?<p className="mt-3">טוענים את סיכום הניסיון…</p>:data===null?<p className="mt-3">לא נמצא סיכום ניסיון.</p>:<><p className="mt-2 font-bold">{data.expired?'סיכום סופי':'סיכום עד כה'} · עד {localTime(data.through)}</p><div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">{metrics.map(([key,label,color])=><div className="rounded-2xl bg-white p-3" key={key}><span className={`inline-block size-2 rounded-full ${color}`}/><b className="block text-2xl tabular-nums">{data.totals?.[key]??0}</b><span className="text-sm">{label}</span></div>)}</div></>}
    <p className="mt-3 text-sm text-slate-600">הנתונים כוללים רק פעילות שנמדדה באתר במהלך הניסיון. לחיצות אינן בהכרח פניות שהושלמו, שיחות או הזמנות. אין שיוך למקור כמו אינסטגרם או טיקטוק.</p></section>
}
