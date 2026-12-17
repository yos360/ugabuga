export const directions=[[1,0],[0,1],[-1,0],[0,-1]];
export const chapters=[
 ['ניצוץ ראשון',5,7,7],['זריחה',6,8,11],['גן הקריסטלים',7,8,14],
 ['גלי ניאון',7,9,16],['מעמקי הטורקיז',8,9,19],['ליבת הסערה',8,10,22],
 ['טבעת שבתאי',8,10,24],['שער האור',9,10,26],['הקצה האחרון',9,11,30]
];
export function hash(s){let n=2166136261;for(const c of s)n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0}
function rng(n){return ()=>{n=(n+0x6D2B79F5)|0;let v=Math.imul(n^(n>>>15),1|n);v=(v+Math.imul(v^(v>>>7),61|v))^v;return ((v^(v>>>14))>>>0)/4294967296}}
const inside=([x,y],w,h)=>x>=0&&y>=0&&x<w&&y<h;
const key=([x,y])=>x+','+y;
export function blockers(a,active,w,h){
 const [dx,dy]=directions[a.dir]; let [x,y]=a.cells.at(-1);
 const seen=new Map(); for(const b of active)if(b.id!==a.id)for(const p of b.cells)seen.set(key(p),b.id);
 for(x+=dx,y+=dy;inside([x,y],w,h);x+=dx,y+=dy){const b=seen.get(key([x,y]));if(b!==undefined)return b}
 return null;
}
export function generate(w,h,target,seed){
 let best=[];
 for(let attempt=0;attempt<240;attempt++){
 const random=rng((seed+Math.imul(0x9e3779b9,attempt))>>>0), arrows=[], used=new Set();
 for(let trial=0;trial<1100&&arrows.length<target;trial++){
  const x=Math.floor(random()*w),y=Math.floor(random()*h),dir=Math.floor(random()*4),[dx,dy]=directions[dir];
  const head=[x,y],prev=[x-dx,y-dy]; if(!inside(prev,w,h)||used.has(key(head))||used.has(key(prev)))continue;
  const path=[head,prev],len=2+Math.floor(random()*(target/(w*h)>.26?2:target>12?4:3)),ray=new Set();let clear=true;
  for(let i=1;inside([x+dx*i,y+dy*i],w,h);i++){const k=key([x+dx*i,y+dy*i]);ray.add(k);if(used.has(k)){clear=false;break}}
  if(!clear)continue;
  for(let i=2;i<len;i++){const [px,py]=path.at(-1),[ox,oy]=path.at(-2);const opts=[[px+px-ox,py+py-oy],...directions.map(([ax,ay])=>[px+ax,py+ay])].filter(p=>inside(p,w,h)&&!used.has(key(p))&&!ray.has(key(p))&&!path.some(q=>key(q)===key(p)));if(!opts.length)break;path.push(opts[Math.floor(random()*opts.length)])}
  const cells=path.reverse();arrows.push({id:arrows.length,cells,dir,color:Math.floor(random()*7)});for(const p of cells)used.add(key(p));
 }
 if(arrows.length>best.length)best=arrows;if(arrows.length===target)return arrows;
 }
 return best;
}
export function localDay(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
