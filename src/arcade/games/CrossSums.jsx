import {makeLevel,empty,restore,won,update,explain} from './crossSumsLogic.mjs'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Lightbulb, RotateCcw, Undo2, ZoomIn, ZoomOut, CircleHelp } from 'lucide-react'
import './crossSums.css'

const labels = {
  he:{level:'שלב',undo:'ביטול',reset:'איפוס',hint:'רמז',zoom:'הגדלה',next:'הבא',prev:'הקודם',win:'פתרתם!',done:'כל השלבים הושלמו!',help:'איך משחקים?',back:'חזרה',"cage":"סכום הקבוצה","start":"בחרו תא וספרה. התאימו את שני הסכומים.","single":"לשני הסכומים מתאימה רק הספרה","branch":"רק הספרה הזו מאפשרת פתרון מלא","correction":"תקנו את התא המסומן לספרה","erase":"מחיקה","across":"ימינה","down":"למטה","name":"קאקורו","rules":["בחרו משבצת בהירה וספרה מ־1 עד 9. הספרות בכל רצף חייבות להיות שונות.","הסכום בפינה הימנית העליונה של משבצת כהה שייך לרצף שמימינה. הסכום בפינה השמאלית התחתונה שייך לרצף שמתחתיה.","לדוגמה, בשתי משבצות שסכומן 4 אפשר להציב רק 1 ו־3. אם בטור החוצה כבר יש 3, במשבצת המשותפת נכתוב 1."]},
  en:{level:'Level',undo:'Undo',reset:'Restart',hint:'Hint',zoom:'Zoom',next:'Next',prev:'Previous',win:'Solved!',done:'All levels complete!',help:'How to play',back:'Back',"cage":"Cage total","start":"Pick a cell and a digit. Match both sums.","single":"Both sums allow only","branch":"Only this digit permits a complete solution","correction":"Correct the highlighted cell to","erase":"Erase","across":"Across","down":"Down","name":"Kakuro","rules":["Select a light cell, then a digit from 1 to 9. Use a digit at most once per run.","The upper right clue on a dark square totals the run to the right. The lower left clue totals the run below.","For example, two cells totaling 4 must use 1 and 3. If the crossing run already has a 3, put 1 in the shared square."]},
}
const size=32
const storageKey='crossSums:1'
const stages=Array.from({length:size},(_,i)=>i)
function read(){
  try {
    const data=JSON.parse(localStorage.getItem(storageKey))
    if(Number.isInteger(data.index)&&stages.includes(data.index)&&Array.isArray(data.boards))return data
  }catch{ /* The game also works offline without storage. */ }
  return {index:0,boards:[]}
}
export default function CrossSums({lang='en',onReport}){
  const he=lang==='he',t=he?labels.he:labels.en
  const [save,setSave]=useState(read)
  const [zoom,setZoom]=useState(false)
  const [pack,setPack]=useState(false)
  const [help,setHelp]=useState(false)
  const [history,setHistory]=useState([])
  const [hint,setHint]=useState(false)
  const [active,setActive]=useState(null)
  const root=useRef(null)
  const index=save.index
  const level=useMemo(()=>makeLevel(index),[index])
  const state=useMemo(()=>restore(level,save.boards[index]),[level,save,index])
  const complete=won(level,state)
  const solved=useMemo(()=>stages.map(i=>{
    if(!save.boards[i])return false
    const l=makeLevel(i)
    return won(l,restore(l,save.boards[i]))
  }),[save])
  const total=solved.filter(Boolean).length
  useEffect(()=>{try{localStorage.setItem(storageKey,JSON.stringify(save))}catch{ /* Session only. */ }},[save])
  useEffect(()=>{onReport?.({text:t.name+' · '+total+'/'+size})},[onReport,total,t])
  useEffect(()=>{root.current?.focus({preventScroll:true})},[index,complete,help])
  function go(i){
    setSave({...save,index:i})
    setActive(null)
    setHistory([])
    setHint(false)
    setHelp(false)
    setPack(false)
  }
  function change(next,record=true){
    if(next===state)return
    if(record)setHistory(h=>[...h.slice(-79),state])
    const boards=save.boards.slice()
    boards[index]=next
    setSave({index,boards})
    setHint(false)
  }
  function undo(){
    if(!history.length)return
    change(history.at(-1),false)
    setHistory(history.slice(0,-1))
    setActive(null)
  }
  function next(){
    const n=solved.findIndex((ok,i)=>!ok&&i>index)
    go(n>=0?n:solved.indexOf(false))
  }
  function keys(e){
    if(e.ctrlKey||e.metaKey||e.altKey||help||pack)return
    if(e.key.toLowerCase()==='z'){e.preventDefault();undo();return}
    if(!complete)gameKeys(e)
  }
  const {n,links,clues,answer,cells}=level
  const h=hint?explain(level,state):null
  const picked=h?.i??active
  const subtitle=he?'ללא חזרות · ספרות 1–9':'Digits 1–9 · No repeats'
  const message=h ? h.reason==='sum'?<bdi dir="ltr">{h.sum} − {h.subtotal} = {h.value}</bdi> :
    t[h.reason]+' '+h.value : picked!=null ? <bdi dir="ltr">→ {links[picked][0].sum}　↓ {links[picked][1].sum}</bdi> : t.start
  function enter(v){
    if(picked==null||complete)return
    change(update(level,state,picked,v))
    setActive(null)
  }
  function gameKeys(e){
    const step={ArrowRight:1,ArrowLeft:-1,ArrowDown:n,ArrowUp:-n}[e.key]
    if(step){
      e.preventDefault()
      let j=picked==null?cells[0]:picked+step
      while(j>=0&&j<n*n&&!links[j])j+=step
      if(!links[j])return
      setHint(false)
      setActive(j)
      root.current.querySelector('[data-slot="'+j+'"]')?.focus()
    }else if(/^[0-9]$/.test(e.key)){e.preventDefault();enter(+e.key)}
    else if(e.key==='Backspace'||e.key==='Delete'){e.preventDefault();enter(0)}
  }
  const board=<div className="kk-surface" style={{'--n':n}}>
    <div className="kk-grid">
      {answer.map((v,i)=>{
        const a=clues[i]?.[1],b=clues[i]?.[n]
        const lit=run=>!!run&&run.group.includes(picked)
        if(!v)return <div key={i} className={'kk-clue'+(a||b?' kk-slash':'')}>
          {a&&<span data-highlight={lit(a)}>{a.sum}</span>}
          {b&&<small data-highlight={lit(b)}>{b.sum}</small>}
        </div>
        const [row,col]=links[i]
        return <button key={i} data-slot={i} data-wrong={!!state[i]&&state[i]!==v}
          style={{backgroundColor:picked===i?'#ffd975':lit(row)||lit(col)?'#ccf3ec':'#f9faf8'}}
          aria-label={t.across+' '+row.sum+' '+t.down+' '+col.sum+' · '+(state[i]||'–')}
          onClick={()=>{setHint(false);setActive(i)}}>{state[i]||''}</button>
      })}
    </div>
    <div className="kk-pad">
      {Array.from({length:9},(_,i)=><button key={i} data-number={i+1} disabled={complete||picked==null}
        className={h?.value===i+1?'kk-hint':''} onClick={()=>enter(i+1)}>{i+1}</button>)}
      <button aria-label={t.erase} disabled={complete||picked==null} onClick={()=>enter(0)}>⌫</button>
    </div>
  </div>
  return <section className={'pzkak crossSums'+(zoom?' pzkak-large':'')} ref={root} dir={he?'rtl':'ltr'} tabIndex={-1} onKeyDown={keys} data-won={complete}>

    <div className="pzkak-wrap">
      <header className="pzkak-level">
        <button aria-label={t.prev} onClick={()=>go(index-1)} disabled={!index}><ChevronLeft/></button>
        <div><b>{index<30?t.level:(he?'דוגמה':'Sample')} {index<30?index+1:index-29} / {index<30?30:2}</b><small>{subtitle}</small></div>
        <button aria-label={t.next} onClick={()=>go(index+1)} disabled={index===size-1}><ChevronRight/></button>
      </header>
      {pack ? <div className="pzkak-info"><strong>{he?"12 תשבצי סכומים קשים עם הסברי פתרון":"12 hard cross sums with explained solutions"}</strong><p>{he?"חבילה בתשלום · נעולה עד להפעלת רכישה מאומתת":"Paid pack · Locked until verified purchases are available"}</p><p>{he?"שתי חידות לדוגמה בחינם":"Two free sample puzzles"}</p><div className="pzkak-samples">{[30,31].map(i=><button key={i} onClick={()=>go(i)}>{i-29}</button>)}</div><p><button onClick={()=>setPack(false)}>{t.back}</button></p></div> : help ? <div className="pzkak-info"><strong>{t.help}</strong>{t.rules.map(rule=><p key={rule}>{rule}</p>)}<button onClick={()=>setHelp(false)}>{t.back}</button></div> :
        <div className="pzkak-board" key={index} dir="ltr">{board}</div>}
      <div className="pzkak-note" role="status">{complete ? total===size?t.done:t.win : message}</div>
      <div className="pzkak-actions">
        <button disabled={!history.length} title={t.undo} aria-label={t.undo} onClick={undo}><Undo2/></button>
        {complete && total<size ? <button className="pzkak-next" onClick={next}>{t.next}</button> :
          <button disabled={complete||pack||help} aria-pressed={hint} aria-label={t.hint} onClick={()=>setHint(!hint)}><Lightbulb/>{t.hint}</button>}
        <button aria-label={t.zoom} title={t.zoom} aria-pressed={zoom} onClick={()=>setZoom(!zoom)}>{zoom?<ZoomOut/>:<ZoomIn/>}</button>
        <button aria-label={t.reset} title={t.reset} onClick={()=>{change(empty(level));setActive(null)}}><RotateCcw/></button>
        <button aria-label={he?"חבילת מומחים":"Expert pack"} aria-pressed={pack} onClick={()=>{setPack(!pack);setHelp(false)}}>★</button>
        <button aria-label={t.help} aria-pressed={help} onClick={()=>{setPack(false);setHelp(!help)}}><CircleHelp/></button>
      </div>
    </div>
  </section>
}
