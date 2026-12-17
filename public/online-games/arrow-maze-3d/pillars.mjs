import {blocked,directions,hash} from './layout.mjs';
export const designs=[
 {mark:'◆',name:'יהלום',tint:'#744c9c',dark:'#483265',light:'#e6d5f7'},
 {mark:'●',name:'עיגול',tint:'#b96430',dark:'#7b3b18',light:'#ffd9a1'},
 {mark:'▲',name:'משולש',tint:'#197e70',dark:'#07564c',light:'#b3eddc'}
];
const ray=(arrow,w,h)=>{
 const out=[],[dx,dy]=directions[arrow.dir];let [x,y]=arrow.cells.at(-1);
 for(x+=dx,y+=dy;x>=0&&x<w&&y>=0&&y<h;x+=dx,y+=dy)out.push([x,y]);return out;
};
export function livePillars(gates,items){
 const ids=new Set(items.map(a=>a.id));return gates.filter(g=>ids.has(g.key));
}
export function obstacle(arrow,items,board,gates=[]){
 const hit=blocked(arrow,items,board.w,board.h);if(!gates.length)return hit;
 const byCell=new Map(livePillars(gates,items).map(g=>[String(g.cell),g]));
 for(const [i,cell] of ray(arrow,board.w,board.h).entries()){
  const d=i+1;if(hit&&hit.distance<d)break;
  const g=byCell.get(String(cell));if(g)return {distance:d,gate:g};
 }
 return hit;
}
export function pathSolution(board,gates=[]){
 let items=board.items.slice(),seq=[];
 while(items.length){
  const a=items.find(p=>!obstacle(p,items,board,gates));
  if(!a)return null;
  seq.push(a.id);items=items.filter(p=>p!==a);
 }
 return seq;
}
export function choosePillars(board,count,salt=''){
 if(count<1)return [];
 const seq=pathSolution(board),byId=new Map(board.items.map(a=>[a.id,a])),order=new Map(seq.map((id,i)=>[id,i]));
 const allCells=new Set(board.items.flatMap(a=>a.cells.map(String))),mask=new Set(board.mask.map(String));
 const rayIDs=new Map(),candidateCells=new Map(),owners=new Map(board.items.flatMap(a=>a.cells.map(cell=>[String(cell),a.id])));
 for(const a of board.items){
   const cells=ray(a,board.w,board.h);rayIDs.set(a.id,new Set(cells.map(c=>owners.get(String(c))).filter(id=>id!==undefined&&id!==a.id)));
   for(const [i,cell] of cells.entries()){
    const p=String(cell);if(allCells.has(p))continue;
    const v=candidateCells.get(p)??{cell,targets:[]};v.targets.push({id:a.id,distance:i+1});candidateCells.set(p,v);
   }
 }
 const prereq=new Map();
 for(const id of seq){
  const deps=new Set();for(const a of rayIDs.get(id)){deps.add(a);for(const indirect of prereq.get(a)??[])deps.add(indirect)}
  prereq.set(id,deps);
 }
 const options=[];
 for(const {cell,targets} of candidateCells.values()){
  const first=Math.min(...targets.map(t=>order.get(t.id)));
  for(let j=0;j<first;j++){
   const key=seq[j],newTargets=targets.filter(t=>!prereq.get(t.id)?.has(key));
   if(!newTargets.length)continue;
   const near=Math.max(...newTargets.map(t=>6-Math.min(6,t.distance)));
   const keyIsBlocked=rayIDs.get(key).size>0;
   const score=16*newTargets.length+near*2+(keyIsBlocked?8:0)+(mask.has(String(cell))?12:0)+Math.min(6,j)*.7+((hash(salt+':'+cell+':'+key)%791)/791)*2;
   options.push({key,cell,targets:targets.map(x=>x.id),score});
  }
 }
 options.sort((a,b)=>b.score-a.score);const result=[];
 for(const o of options){
  if(result.some(g=>g.key===o.key||Math.abs(g.cell[0]-o.cell[0])+Math.abs(g.cell[1]-o.cell[1])<2))continue;
  result.push({...o,kind:result.length});if(result.length===count)break;
 }
 // Every key precedes every path obstructed by its pillar in this certified solution.
 return result;
}
