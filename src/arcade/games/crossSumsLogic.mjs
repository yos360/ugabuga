import { boards } from './kakuroBoards.mjs'

const bins=Array.from({length:10},()=>Array.from({length:46},()=>[]))
for(let bits=1;bits<512;bits++){
  let sum=0,count=0
  for(let k=1;k<=9;k++)if(bits&(1<<(k-1))){sum+=k;count++}
  bins[count][sum].push(bits)
}
export function layout(n,answer){
  const cells=[],runs=[],links=[],clues=[]
  for(let i=0;i<n*n;i++){
    if(!answer[i])continue
    cells.push(i)
    links[i]=[]
    for(const step of [1,n]){
      let start=i
      while(answer[start-step])start-=step
      const at=start-step
      clues[at]??={}
      if(!clues[at][step]){
        const group=[]
        for(let j=start;answer[j];j+=step)group.push(j)
        const sum=group.reduce((s,j)=>s+answer[j],0)
        const run={group,sum,options:bins[group.length][sum]}
        clues[at][step]=run
        runs.push(run)
      }
      links[i].push(clues[at][step])
    }
  }
  return {n,cells,runs,links,clues,answer}
}
export function makeLevel(i){return layout(...boards[i])}
export function empty({n}){return Array(n*n).fill(0)}
export function restore(level,data){
  const state=empty(level)
  if(Array.isArray(data))for(const i of level.cells)if(Number.isInteger(data[i])&&data[i]>=1&&data[i]<=9)state[i]=data[i]
  return state
}
export function won({cells,runs},state){
  return cells.every(i=>state[i]>0)&&runs.every(({group,sum})=>
    new Set(group.map(i=>state[i])).size===group.length&&group.reduce((s,i)=>s+state[i],0)===sum)
}
export function update({links},state,i,v){
  if(!links[i]||!Number.isInteger(v)||v<0||v>9||v===state[i])return state
  const copy=state.slice()
  copy[i]=v
  return copy
}
function available({group,options},state){
  let used=0,mask=0
  for(const j of group)if(state[j]){
    const bit=1<<(state[j]-1)
    if(used&bit)return 0
    used|=bit
  }
  for(const m of options)if((m&used)===used)mask|=m
  return mask&~used
}
function choose({cells,links},state){
  let i=null,digits=null
  for(const j of cells)if(!state[j]){
    const [across,down]=links[j],bits=available(across,state)&available(down,state)
    const values=[]
    for(let v=1;v<=9;v++)if(bits&(1<<(v-1)))values.push(v)
    if(!digits||values.length<digits.length){i=j;digits=values}
    if(!values.length)break
  }
  return {i,digits}
}
export function verify(level,limit=50000){
  let nodes=0,count=0
  const state=empty(level)
  function search(){
    if(count>=2||++nodes>limit)return
    const {i,digits}=choose(level,state)
    if(i===null){if(won(level,state))count++;return}
    for(const v of digits){state[i]=v;search();state[i]=0}
  }
  search()
  return {count:nodes>limit?-1:count,nodes}
}
export function explain(level,state){
  const bad=level.cells.find(i=>state[i]&&level.answer[i]!==state[i])
  if(bad!=null)return {i:bad,value:level.answer[bad],reason:'correction'}
  const {i,digits}=choose(level,state)
  if(i===null)return null
  const value=level.answer[i]
  const last=level.links[i].find(r=>r.group.every(j=>i===j||state[j]))
  if(last)return {i,value,reason:'sum',sum:last.sum,subtotal:last.sum-value}
  return {i,value,reason:digits.length===1?'single':'branch',sums:level.links[i].map(r=>r.sum)}
}
