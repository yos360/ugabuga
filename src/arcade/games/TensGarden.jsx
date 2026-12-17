import {boards} from './pairBoards.mjs'
import {prepare,play,restore,empty,won,hintFor,clearPair} from './tensGardenLogic.mjs'
const makeLevel=i=>prepare(boards[i])
import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Lightbulb, RotateCcw, Undo2, ZoomIn, ZoomOut, CircleHelp } from 'lucide-react'
import './tensGarden.css'

const labels = {
  he:{level:'שלב',undo:'ביטול',reset:'איפוס',hint:'רמז',zoom:'הגדלה',next:'הבא',prev:'הקודם',win:'פתרתם!',done:'כל השלבים הושלמו!',help:'איך משחקים?',back:'חזרה',"left":"זוגות נותרו","samples":"דוגמאות","moves":"מהלכים","shifts":"הזזות","shift":"הזיזו שמאלה את שורה","invalid":"אין קו מתאים. נסו זוג אחר.","goal":"בחרו זוג שווה או שסכומו עשר","retry":"נסו ביטול מהלך לקבלת רמז חדש","choose":"בחרו","or":"או","blocked":"אין עוד זוגות פנויים. בטלו מהלך.","name":"זוגות לעשר","rules":["בחרו מספר ואחריו מספר שווה לו או משלים לעשר. למשל 4 עם 6, או 4 עם 4.","אפשר לחבר בשורה, בטור או באלכסון ישר. בין המספרים מותרות רק משבצות ריקות.","הכפתור בקצה השורה מזיז אותה צעד שמאלה. המשבצת הראשונה עוברת לקצה השני. פנו את הלוח כולו.","בחידות המומחים גם הזזת שורה וגם הסרת זוג עולות מהלך אחד."]},
  en:{level:'Level',undo:'Undo',reset:'Restart',hint:'Hint',zoom:'Zoom',next:'Next',prev:'Previous',win:'Solved!',done:'All levels complete!',help:'How to play',back:'Back',"left":"pairs left","samples":"Samples","moves":"moves","shifts":"shifts","shift":"Shift left on row","invalid":"No clear match. Try another pair.","goal":"Match equal numbers or make ten","retry":"Undo a move for another hint","choose":"Choose","or":"or","blocked":"No open pairs. Undo a move.","name":"Pairs to Ten","rules":["Pick two equal numbers or two numbers totaling ten, such as 4 and 6 or 4 and 4.","Use a straight row, column or diagonal with only empty squares between the digits.","The button beside a row shifts it left by one. The first square wraps to the other end. Empty the entire grid.","In expert challenges a row shift and a cleared pair each cost one move."]},
}
const size=32
const storageKey='tensGarden:1'
const stages=Array.from({length:size},(_,i)=>i)
function read(){
  try {
    const data=JSON.parse(localStorage.getItem(storageKey))
    if(Number.isInteger(data.index)&&stages.includes(data.index)&&Array.isArray(data.boards))return data
  }catch{ /* The game also works offline without storage. */ }
  return {index:0,boards:[]}
}
export default function TensGarden({lang='en',onReport}){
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
    if(!history.length){change(restore(level,{moves:state.moves.slice(0,-1)}),false);setActive(null);return}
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
  const {grid,moves,shifts}=state
  const {w,allowance,max}=level
  const [invalid,setInvalid]=useState(false)
  const tip=useMemo(()=>hint?hintFor(level,state):null,[hint,state,level])
  const left=grid.filter(Boolean).length/2
  const limit=allowance!=null&&shifts>=allowance
  const blocked=limit&&left&&!grid.some((v,i)=>v&&grid.some((_,j)=>clearPair(grid,w,i,j)))
  const subtitle=max==null ? left+' '+t.left+' · ★ '+t.samples : (max-moves.length)+' '+t.moves+' · '+(allowance-shifts)+' '+t.shifts
  const message=blocked?t.blocked:hint ? !tip?t.retry:tip.length===1?t.shift+' '+(tip[0]+1):
    grid[tip[0]]+(grid[tip[0]]===grid[tip[1]]?' = ':' + ')+grid[tip[1]]+(grid[tip[0]]===grid[tip[1]]?'':' = 10'):
    invalid&&active!=null?t.invalid:active==null?t.goal:t.choose+' '+grid[active]+' '+t.or+' '+(10-grid[active])
  function select(i){
    setInvalid(false)
    if(active==null||active===i){setActive(active===i?null:i);return}
    const result=play(level,state,[active,i])
    if(result===state){setInvalid(true);setActive(i);return}
    setActive(null)
    change(result)
  }
  function rotate(row){
    setActive(null)
    change(play(level,state,[row]))
  }
  function gameKeys(e){
    if(e.key==='Backspace'){e.preventDefault();undo()}
  }
  const board=<div className="ptg-panel">
    <div className="ptg-label">{max==null?'=   ·   10':moves.length+' / '+max}</div>
    <div className="ptg-grid" style={{'--w':w}}>
      {Array.from({length:grid.length/w},(_,r)=><div className="ptg-row" key={r}>
        {grid.slice(r*w,(r+1)*w).map((v,col)=>{
          const i=r*w+col
          return <button key={i} disabled={!v} data-cell={i} data-match={active!=null&&clearPair(grid,w,active,i)}
            data-tip={tip?.length===2&&tip.includes(i)} aria-pressed={active===i}
            aria-label={(r+1)+', '+(col+1)+' · '+v} onClick={()=>select(i)}>{v||''}</button>
        })}
        <button className="ptg-shift" data-shift={r} aria-label={t.shift+' '+(r+1)} disabled={limit||!grid.slice(r*w,(r+1)*w).some(Boolean)}
          data-tip={tip?.length===1&&tip[0]===r} onClick={()=>rotate(r)}>↶</button>
      </div>)}
    </div>
  </div>
  return <section className={'pzpair tensGarden'+(zoom?' pzpair-large':'')} ref={root} dir={he?'rtl':'ltr'} tabIndex={-1} onKeyDown={keys} data-won={complete}>

    <div className="pzpair-wrap">
      <header className="pzpair-level">
        <button aria-label={t.prev} onClick={()=>go(index-1)} disabled={!index}><ChevronLeft/></button>
        <div><b>{index<30?t.level:(he?'דוגמה':'Sample')} {index<30?index+1:index-29} / {index<30?30:2}</b><small>{subtitle}</small></div>
        <button aria-label={t.next} onClick={()=>go(index+1)} disabled={index===size-1}><ChevronRight/></button>
      </header>
      {pack ? <div className="pzpair-info"><strong>{he?"12 אתגרי מומחים ב־10 או 11 מהלכים":"12 expert puzzles in 10 or 11 moves"}</strong><p>{he?"חבילה בתשלום · נעולה עד להפעלת רכישה מאומתת":"Paid pack · Locked until verified purchases are available"}</p><p>{he?"שתי חידות לדוגמה בחינם":"Two free sample puzzles"}</p><div className="pzpair-samples">{[30,31].map(i=><button key={i} onClick={()=>go(i)}>{i-29}</button>)}</div><p><button onClick={()=>setPack(false)}>{t.back}</button></p></div> : help ? <div className="pzpair-info"><strong>{t.help}</strong>{t.rules.map(rule=><p key={rule}>{rule}</p>)}<button onClick={()=>setHelp(false)}>{t.back}</button></div> :
        <div className="pzpair-board" key={index} dir="ltr">{board}</div>}
      <div className="pzpair-note" role="status">{complete ? total===size?t.done:t.win : message}</div>
      <div className="pzpair-actions">
        <button disabled={!history.length&&!state.moves.length} title={t.undo} aria-label={t.undo} onClick={undo}><Undo2/></button>
        {complete && total<size ? <button className="pzpair-next" onClick={next}>{t.next}</button> :
          <button disabled={complete||pack||help} aria-pressed={hint} aria-label={t.hint} onClick={()=>setHint(!hint)}><Lightbulb/>{t.hint}</button>}
        <button aria-label={t.zoom} title={t.zoom} aria-pressed={zoom} onClick={()=>setZoom(!zoom)}>{zoom?<ZoomOut/>:<ZoomIn/>}</button>
        <button aria-label={t.reset} title={t.reset} onClick={()=>{change(empty(level));setActive(null)}}><RotateCcw/></button>
        <button aria-label={he?"חבילת מומחים":"Expert pack"} aria-pressed={pack} onClick={()=>{setPack(!pack);setHelp(false)}}>★</button>
        <button aria-label={t.help} aria-pressed={help} onClick={()=>{setPack(false);setHelp(!help)}}><CircleHelp/></button>
      </div>
    </div>
  </section>
}
