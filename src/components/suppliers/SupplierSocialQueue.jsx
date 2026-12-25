import { useCallback, useEffect, useRef, useState } from 'react'
import { suppliersDb } from '../../utils/suppliersDb'

const STATUS = { requested:'ממתין לבדיקה', approved:'אושר לפרסום (טרם פורסם בכל הערוצים)', rejected:'לא אושר', withdrawn:'ההסכמה בוטלה', published:'פורסם – לפי הקישורים שתועדו' }
const input = 'w-full rounded-xl border-2 border-slate-200 bg-white p-3'
const button = 'rounded-xl bg-[var(--ink)] px-4 py-3 font-bold text-white disabled:opacity-50'
function useSocialEnabled() {
  const [ready,setReady]=useState(false)
  useEffect(()=>{ let live=true; suppliersDb.socialOffer().then(v=>{if(live)setReady(v===true)}).catch(()=>{}); return ()=>{live=false} },[])
  return ready
}
function PostedLinks({ item }) {
  return <div className="flex flex-wrap gap-2">{[['instagram_url','אינסטגרם'],['tiktok_url','טיקטוק']].map(([key,label])=>item[key] && <a key={key} href={item[key]} target="_blank" rel="noopener noreferrer" className="text-blue-700 underline">לפרסום ב{label}</a>)}</div>
}
export function SupplierSocialQueue({ card }) {
  const enabled=useSocialEnabled(), [items,setItems]=useState(null), [err,setErr]=useState(''), [busy,setBusy]=useState(false)
  const [caption,setCaption]=useState(''), [media,setMedia]=useState(''), [instagram,setInstagram]=useState(false), [tiktok,setTiktok]=useState(false), [consent,setConsent]=useState(false), pending=useRef(false)
  const load=useCallback(()=>suppliersDb.socialMine(card.id).then(setItems).catch(e=>setErr(e.message)),[card.id])
  useEffect(()=>{ if(enabled) load() },[enabled,load])
  if(!enabled) return null
  const wasPublished=(items||[]).some(q=>q.instagram_url||q.tiktok_url)
  const open=(items||[]).some(q=>['requested','approved'].includes(q.status))
  const mediaChoices=[...new Set([card.logo_url,card.cover_url,...(card.gallery||[]).map(x=>x.url),...(card.videos||[]).map(x=>x.url)].filter(Boolean))]
  const submit=async e=>{ e.preventDefault(); if(pending.current||!consent||!(instagram||tiktok))return; pending.current=true;setBusy(true);setErr('');try{await suppliersDb.socialSubmit(card.id,{caption,media,instagram,tiktok});setCaption('');setMedia('');setInstagram(false);setTiktok(false);setConsent(false);await load()}catch(x){setErr(x.message)}finally{pending.current=false;setBusy(false)} }
  const withdraw=async id=>{if(pending.current)return;pending.current=true;setBusy(true);setErr('');try{await suppliersDb.socialWithdraw(id);await load()}catch(x){setErr(x.message)}finally{pending.current=false;setBusy(false)}}
  return <section className="rounded-3xl border-2 border-orange-200 bg-orange-50 p-4 sm:p-6" aria-labelledby="social-queue-title">
    <h2 id="social-queue-title" className="text-2xl font-black">📣 היכרות ברשתות של עוגה בוגה</h2>
    <p className="mt-2">בקשו שנציג את העסק שלכם באינסטגרם או בטיקטוק שלנו. אנחנו בודקים את החומר לפני פרסום, ולא מבטיחים כמות צפיות או פניות.</p>
    {!items ? <p className="mt-3">טוענים בקשות…</p> : <>
      {items.length>0&&<ul className="my-3 space-y-2">{items.map(q=><li key={q.id} className="rounded-2xl bg-white p-3"><b>{q.kind==='intro'?'היכרות':'פרסום חוזר'} · {STATUS[q.status]}</b><p className="whitespace-pre-wrap break-words">{q.caption}</p><PostedLinks item={q}/>{['requested','approved','published'].includes(q.status)&&<button type="button" disabled={busy} className="mt-2 text-sm font-bold text-rose-800 underline" onClick={()=>withdraw(q.id)}>ביטול הסכמה לפרסום נוסף</button>}{q.status==='withdrawn'&&(q.instagram_url||q.tiktok_url)&&<p className="text-xs">ביטול ההסכמה אינו מוחק פרסום שכבר עלה; צוות האתר יוכל לטפל בבקשה.</p>}</li>)}</ul>}
      {(card.status!=='approved'||card.basic_access?.is_public===false)?<p className="mt-3 font-bold">אפשר להגיש בקשה לאחר אישור ופרסום הכרטיס.</p>:open?<p className="mt-3 font-bold">בקשה אחת כבר בטיפול.</p>:wasPublished&&card.plan!=='page'?<p className="mt-3 font-bold">אפשרות לחשיפה חוזרת מוצעת לפרימיום פעיל.</p>:<form onSubmit={submit} className="mt-4 space-y-3">
        <label className="block font-bold">מה כדאי לספר על העסק?<textarea value={caption} onChange={e=>setCaption(e.target.value)} required minLength={10} maxLength={600} rows={4} className={input} placeholder="כמה משפטים על השירות, האזור ומה מיוחד בכם"/></label>
        <label className="block font-bold">חומר קיים מתוך הכרטיס (לא חובה)<select value={media} onChange={e=>setMedia(e.target.value)} className={input}><option value="">טקסט בלבד</option>{mediaChoices.map((url,i)=><option key={url} value={url}>חומר {i+1} – {url.slice(0,72)}</option>)}</select></label>
        {media&&<p className="break-all text-xs text-slate-600">נבחר: {media}</p>}
        <fieldset className="flex flex-wrap gap-4"><legend className="font-bold">ערוצים שאישרתם</legend><label className="flex items-center gap-2"><input type="checkbox" checked={instagram} onChange={e=>setInstagram(e.target.checked)} />Instagram</label><label className="flex items-center gap-2"><input type="checkbox" checked={tiktok} onChange={e=>setTiktok(e.target.checked)} />TikTok</label></fieldset>
        <div className="rounded-xl border bg-white p-3"><p className="text-sm">תצוגה מקדימה: {caption||'הטקסט שלכם יופיע כאן'}</p><p className="mt-1 text-xs text-slate-600">החומר המדויק ייבדק ויוכן לפרסום על ידי הצוות. אין הפצה לפני האישור.</p></div>
        <label className="flex items-start gap-2"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} className="mt-1 size-5 shrink-0"/>אני בעל/ת הזכויות וההסכמות הנדרשות לחומר שבחרתי, והוא אינו מציג פרטים אישיים של ילדים. אני מסכים/ה שעוגה בוגה תפרסם את החומר והטקסט בערוצים שסימנתי בלבד.</label>
        <button disabled={busy||!consent||!(instagram||tiktok)||caption.trim().length<10} className={button}>{busy?'שומרים…':'שליחה לאישור פרסום'}</button>
      </form>}
    </>}
    {err&&<p role="alert" className="mt-3 font-bold text-rose-800">{err}</p>}
  </section>
}
function AdminSocialItem({ item, action, busy }) {
  const [platform,setPlatform]=useState(''),[url,setUrl]=useState('')
  const options=[['instagram','אינסטגרם'],['tiktok','טיקטוק']].filter(([k])=>item[k]&&!item[k+'_url'])
  return <li className="space-y-2 rounded-2xl border bg-white p-3"><div className="flex flex-wrap justify-between gap-2"><b>{item.supplier_name} · {item.kind==='intro'?'היכרות':'חוזר'}</b><span>{STATUS[item.status]}</span></div><p className="whitespace-pre-wrap break-words">{item.caption}</p>{item.media_url&&<a className="break-all text-sm text-blue-700 underline" href={item.media_url} rel="noopener noreferrer" target="_blank">קישור לחומר שאושר על ידי הספק</a>}<p className="text-xs text-slate-600">הסכמה לערוצים: {[item.instagram&&'Instagram',item.tiktok&&'TikTok'].filter(Boolean).join(' · ')} · {new Date(item.consent_at).toLocaleString('he-IL')}</p><PostedLinks item={item}/>
    {item.status==='requested'&&<div className="flex gap-2"><button className={button} disabled={busy} onClick={()=>action(()=>suppliersDb.socialDecide(item.id,'approved'))}>אישור לתור</button><button className="rounded-xl border px-4 py-3 font-bold" disabled={busy} onClick={()=>action(()=>suppliersDb.socialDecide(item.id,'rejected'))}>דחייה</button></div>}
    {item.status==='approved'&&options.length>0&&<form className="space-y-2" onSubmit={e=>{e.preventDefault();action(()=>suppliersDb.socialRecordLink(item.id,platform,url.trim()))}}><p className="text-sm font-bold">תיעוד ידני של פרסום שכבר בוצע ואומת, לא כפתור פרסום:</p><select className={input} required value={platform} onChange={e=>setPlatform(e.target.value)}><option value="">בחרו ערוץ</option>{options.map(([key,l])=><option value={key} key={key}>{l}</option>)}</select><input className={input} type="url" value={url} onChange={e=>setUrl(e.target.value)} required placeholder="https://…"/><button className={button} disabled={busy||!platform}>שמירת קישור מאומת</button></form>}
  </li>
}
export function AdminSocialQueue(){
  const enabled=useSocialEnabled(),[items,setItems]=useState(null),[err,setErr]=useState(''),[busy,setBusy]=useState(false),pending=useRef(false)
  const load=useCallback(()=>suppliersDb.socialAdminList().then(setItems).catch(e=>setErr(e.message)),[])
  useEffect(()=>{if(enabled)load()},[enabled,load])
  const action=async cb=>{if(pending.current)return;pending.current=true;setBusy(true);setErr('');try{await cb();await load()}catch(e){setErr(e.message)}finally{pending.current=false;setBusy(false)}}
  if(!enabled)return null
  return <section className="my-8 rounded-3xl border-2 border-orange-200 bg-orange-50 p-4"><h2 className="text-2xl font-black">תור פרסום ספקים ברשתות</h2><p className="mb-3">לאישור תוכן וזכויות, ולתיעוד פרסום לאחר ביצועו. התור אינו שולח דבר לרשתות.</p>{err&&<p role="alert" className="font-bold text-rose-800">{err}</p>}{items===null?<p>טוענים…</p>:items.length===0?<p>אין בקשות.</p>:<ul className="space-y-3">{items.map(item=><AdminSocialItem key={item.id} item={item} action={action} busy={busy}/>)}</ul>}</section>
}
