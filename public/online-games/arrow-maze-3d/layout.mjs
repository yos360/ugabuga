import {directions,hash} from './engine.mjs';
export {directions,hash};
export const silhouettes=[
 ['פנס יער','🏮', ['.....####.....','....######....','...########...','..##########..','.############.','##############','##############','##############','##############','##############','##############','.############.','..##########..','...########...','....######....','....######....']],
 ['צדף פנינה','🐚',['......#.......','.....####.....','...########...','..##########..','.############.','##############','##############','##############','##############','.############.','.############.','..##########..','...########...','....######....','.....####.....','......##......']],
 ['שועל לילה','🦊',['##..........##','###........###','####......####','#####....#####','##############','##############','##############','##############','##############','.############.','..##########..','...########...','....######....','.....####.....','......##......']],
 ['אי הקפיברה','🍊',['..............','.....##..##...','....########..','...##########.','..############','..############','..############','.############.','############..','############..','#############.','##############','.#############','..###########.','...###...###..','...##.....##..']],
 ['שמיים מלאים','✦',['......##......','......##......','.....####.....','.....####.....','....######....','##############','##############','.############.','..##########..','...########...','...########...','..##########..','..####..####..','..###....###..','..##......##..']],
 ['עלים ברוח','🍃',['.........#####','.......#######','.....#########','....##########','...###########','..############','.############.','#############.','############..','###########...','##########....','#########.....','#######.......','######........','####..........','##............']]
];
const pos=(p,w)=>p[0]+w*p[1];
function rng(n){return ()=>{n=(n+0x6D2B79F5)|0;let v=Math.imul(n^(n>>>15),1|n);v=(v+Math.imul(v^(v>>>7),61|v))^v;return ((v^(v>>>14))>>>0)/4294967296}}
export function blocked(a,items,w,h){
 const owner=new Map();for(const b of items)if(b.id!==a.id)for(const p of b.cells)owner.set(pos(p,w),b.id);
 const [dx,dy]=directions[a.dir];let [x,y]=a.cells.at(-1);
 for(let distance=1;x+dx>=0&&x+dx<w&&y+dy>=0&&y+dy<h;distance++){x+=dx;y+=dy;const id=owner.get(x+y*w);if(id!==undefined)return {id,distance}}
 return null;
}
export function mapMaze(lines,seed,samples=65){
 const w=Math.max(...lines.map(x=>x.length)),h=lines.length,mask=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(lines[y][x]==='#')mask.push([x,y]);
 const wanted=new Set(mask.map(p=>pos(p,w))),inside=([x,y])=>x>=0&&x<w&&y>=0&&y<h;
 let best,score=-Infinity;
 for(let j=0;j<samples;j++){
  const random=rng(hash(seed+':'+j)),taken=new Set(),items=[];
  const avail=p=>inside(p)&&wanted.has(pos(p,w))&&!taken.has(pos(p,w));
  while(true){
   const options=[];
   for(const p of mask)if(avail(p))for(const [dir,[dx,dy]] of directions.entries()){
     const prev=[p[0]-dx,p[1]-dy];if(!avail(prev))continue;
     let legal=true;const ray=new Set();
     for(let x=p[0]+dx,y=p[1]+dy;inside([x,y]);x+=dx,y+=dy){if(taken.has(x+y*w)){legal=false;break}ray.add(x+y*w)}
     if(legal)options.push([p,prev,dir,ray]);
   }
   if(!options.length)break;
   const [p,q,dir,ray]=options[Math.floor(random()*options.length)],cells=[p,q],len=3+Math.floor(random()*10);
   while(cells.length<len){
    const cur=cells.at(-1),prev=cells.at(-2);
    let opts=directions.map(([dx,dy])=>[cur[0]+dx,cur[1]+dy]).filter(c=>avail(c)&&!ray.has(pos(c,w))&&!cells.some(p=>pos(p,w)===pos(c,w)));
    if(!opts.length)break;
    const same=opts.find(c=>c[0]===2*cur[0]-prev[0]&&c[1]===2*cur[1]-prev[1]);
    if(same&&random()<.33)cells.push(same);else cells.push(opts[Math.floor(random()*opts.length)]);
   }
   for(const c of cells)taken.add(pos(c,w));
   items.push({id:items.length,dir,cells:cells.reverse(),color:Math.floor(random()*6)});
  }
  // Extend a tail into otherwise isolated cells only while the board remains solvable.
  for(let k=0;k<2;k++)for(const p of mask)if(avail(p)) {
   for(const a of items)if(Math.abs(a.cells[0][0]-p[0])+Math.abs(a.cells[0][1]-p[1])===1){
    const [dx,dy]=directions[a.dir],[hx,hy]=a.cells.at(-1);if((dx===0&&p[0]===hx&&(p[1]-hy)*dy>0)||(dy===0&&p[1]===hy&&(p[0]-hx)*dx>0))continue;
    a.cells.unshift(p);
    if(hasSolution(items,w,h)){taken.add(pos(p,w));break}
    a.cells.shift();
   }
  }
  const open=items.filter(a=>!blocked(a,items,w,h)).length;
  const long=items.filter(a=>a.cells.length>=5).length;
  const turns=items.reduce((n,a)=>n+a.cells.slice(2).filter(([x,y],i)=>x!==a.cells[i][0]&&y!==a.cells[i][1]).length,0);
  const value=taken.size*3-open*4+long*1.9+turns*.42;
  if(value>score){score=value;best={w,h,mask,items,open,used:taken.size,long,turns}}
  if(taken.size>=mask.length*.975&&open<=6&&long>=8)break;
 }
 return best;
}
export function hasSolution(items,w,h){
 let current=items.slice();
 while(current.length){
 const removable=current.filter(a=>!blocked(a,current,w,h));
 if(!removable.length)return false;
 const ids=new Set(removable.map(a=>a.id));current=current.filter(a=>!ids.has(a.id));
 }
 return true;
}
export const seeds=['NightGarden:0:52','NightGarden:1:57','NightGarden:2:44','NightGarden:3:14','NightGarden:4:10','NightGarden:5:15'];
export const activeMask=(index,day)=>mapMaze(silhouettes[index][2],day?'day:'+day:seeds[index],day?30:18);
