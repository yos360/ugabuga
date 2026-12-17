import assert from 'node:assert/strict';
import {activeMask,blocked,hash} from '../public/online-games/arrow-maze-3d/layout.mjs';
import {choosePillars,livePillars,obstacle,pathSolution} from '../public/online-games/arrow-maze-3d/pillars.mjs';
let verified=0, gatedMoves=0;
for (const [shape,day,round] of [...Array.from({length:6},(_,i)=>[i,null,'chapter'+i]),...Array.from({length:30},(_,i)=>{const d='2027-01-'+String(i+1).padStart(2,'0');return [hash(d)%6,d,d]})]){
 for(let l=1;l<3;l++){
  const b=activeMask((shape+l*2)%6,day?day+':'+l:null);
  const gs=choosePillars(b,l,'stack:'+round+':'+l);
  assert.equal(gs.length,l);assert.equal(new Set(gs.map(g=>g.key)).size,l);
  const original=b.items.flatMap(a=>a.cells.map(String));
  const plan=pathSolution(b,gs);assert(plan);assert.equal(plan.length,b.items.length);
  for(const g of gs){
   assert(!original.includes(String(g.cell)));assert(g.targets.length);assert(g.targets.every(id=>plan.indexOf(id)>plan.indexOf(g.key)));
   assert(livePillars(gs,b.items).includes(g));assert(!livePillars(gs,b.items.filter(a=>a.id!==g.key)).includes(g));gatedMoves+=g.targets.length;
  }
  let a=b.items.slice();for(const id of plan){const arc=a.find(x=>x.id===id);assert.equal(obstacle(arc,a,b,gs),null);a=a.filter(x=>x!==arc)}
  verified++;
 }
}
console.log({verified,gatedMoves});
