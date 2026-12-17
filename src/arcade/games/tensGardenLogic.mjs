// Straight lines only. A horizontal step may not wrap into another row.
export function clearPair(grid,w,a,b){
  if(a===b||!grid[a]||!grid[b]||grid[a]!==grid[b]&&grid[a]+grid[b]!==10)return false
  const x=b%w-a%w,y=Math.floor(b/w)-Math.floor(a/w)
  if(x&&y&&Math.abs(x)!==Math.abs(y))return false
  const step=Math.sign(x)+Math.sign(y)*w
  for(let i=a+step;i!==b;i+=step)if(grid[i])return false
  return true
}
function shifted(grid,w,r){
  const copy=grid.slice()
  for(let x=0;x<w;x++)copy[r*w+x]=grid[r*w+(x+1)%w]
  return copy
}
function matched(grid,a,b){
  const copy=grid.slice()
  copy[a]=copy[b]=0
  return copy
}
export function solve(grid,w,shifts,maxNodes=60000){
  const seen=new Set()
  let nodes=0
  function visit(g,budget){
    if(!g.some(Boolean))return []
    if(++nodes>maxNodes)throw Error('Search limit')
    const k=budget+':'+g.join('')
    if(seen.has(k))return null
    seen.add(k)
    for(let a=0;a<g.length;a++)if(g[a]){
      for(let b=a+1;b<g.length;b++)if(clearPair(g,w,a,b)){
        const path=visit(matched(g,a,b),budget)
        if(path)return [[a,b],...path]
      }
    }
    if(budget)for(let r=0;r<g.length/w;r++){
      const next=shifted(g,w,r)
      if(next.every((v,i)=>v===g[i]))continue
      const path=visit(next,budget-1)
      if(path)return [[r],...path]
    }
    return null
  }
  return visit(grid,shifts)
}
export function prepare([w,digits,allowance,witness]){
  const grid=[...digits].map(Number)
  return {w,grid,allowance,witness,max:allowance==null?null:grid.length/2+allowance}
}
export const empty=l=>({grid:l.grid,moves:[],shifts:0})
export const won=(_l,s)=>!s.grid.some(Boolean)
export function play(l,s,move){
  if(!Array.isArray(move)||!move.every(Number.isInteger)||won(l,s))return s
  const [a,b]=move
  const moves=[...s.moves,move]
  if(move.length===1){
    if(a<0||a>=l.grid.length/l.w||l.allowance!=null&&s.shifts>=l.allowance)return s
    const grid=shifted(s.grid,l.w,a)
    if(grid.every((v,i)=>v===s.grid[i]))return s
    return {grid,moves,shifts:s.shifts+1}
  }
  if(move.length!==2||!clearPair(s.grid,l.w,a,b))return s
  return {grid:matched(s.grid,a,b),moves,shifts:s.shifts}
}
export function restore(l,raw){
  let s=empty(l)
  if(!Array.isArray(raw?.moves))return s
  for(const move of raw.moves){
    const next=play(l,s,move)
    if(next===s)return empty(l)
    s=next
  }
  return s
}
export function hintFor(l,s){
  if(s.moves.every((m,i)=>String(m)===String(l.witness[i])))return l.witness[s.moves.length]
  try {
    const left=l.allowance==null?2:l.allowance-s.shifts
    for(let k=0;k<=left;k++){
      const path=solve(s.grid,l.w,k,4000)
      if(path)return path[0]
    }
  } catch { /* Never label a search timeout as impossible. */ }
  return null
}
