import {activeMask,silhouettes,directions,hash} from './layout.mjs';
import {choosePillars,livePillars,obstacle,designs} from './pillars.mjs';
import {localDay} from './engine.mjs';
const $=x=>document.getElementById(x),ns='http://www.w3.org/2000/svg',unit=34, colors=['#173d56','#a84d37','#28654d','#6b5391','#935424','#276c77'],halo=['#d6e5ef','#ecc8b6','#c5dfc9','#e2d7f1','#f1d69f','#c4e4e5'],dirs=['ימינה','למטה','שמאלה','למעלה'];const calm=matchMedia('(prefers-reduced-motion: reduce)');
const io={get(k,d){try{return JSON.parse(localStorage.getItem('ugabuga-light-maze-v1:'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('ugabuga-light-maze-v1:'+k,JSON.stringify(v))}catch{}}};
let chapter=Math.min(silhouettes.length-1,Math.max(0,+io.get('chapter',0)||0)),mode='levels',date='',board,gates=[],active=[],full=0,misses=0,hints=0,zoom=false,layer=0,shapeStart=0,sound=io.get('sound',false),playing=false,serial=0,shape,ac;
function tone(note=0){if(!sound)return;try{ac??=new AudioContext();if(ac.state==='suspended')ac.resume().catch(()=>{});const t=ac.currentTime;for(const [i,f] of (note===2?[440,550,659,880]:note===1?[412,550]:[143]).entries()){const o=ac.createOscillator(),g=ac.createGain(),s=t+i*.065;o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.001,s);g.gain.exponentialRampToValueAtTime(.07,s+.015);g.gain.exponentialRampToValueAtTime(.001,s+.23);o.connect(g);g.connect(ac.destination);o.start(s);o.stop(s+.25)}}catch{}}
function mk(name,attrs={},parent){const e=document.createElementNS(ns,name);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));parent?.append(e);return e}
function prefs(){
 $('sound').textContent=sound?'צליל פעיל':'צליל כבוי';$('sound').setAttribute('aria-pressed',sound);
 $('zoom').setAttribute('aria-pressed',zoom);$('zoom').textContent=zoom?'− התאמה למסך':'＋ הגדלה';$('viewport').classList.toggle('zoomed',zoom);
}
function setupArt(){
 const s=$('art'),gs=mk('g',{class:'texture'},s),g=mk('g',{class:'glow'},s);
 for(const [x,y] of board.mask){
  const fill=halo[(Math.floor((x+y*.64)/3)+shape)%halo.length];
  mk('circle',{cx:(x+.5)*unit,cy:(y+.5)*unit,r:1.45,fill:'#406859'},gs);
  mk('rect',{x:x*unit+2,y:y*unit+2,width:unit-4,height:unit-4,rx:8,fill,stroke:'#fffef7','stroke-width':1.2},g);
 }
}
function draw(a,offset=0){
 const coords=a.cells.map(([x,y])=>[(x+.5)*unit,(y+.5)*unit]),[dx,dy]=directions[a.dir];
 const [x0,y0]=coords.at(-1),x=x0+dx*offset,y=y0+dy*offset;
 const route=[[x,y],...coords.slice().reverse()],pts=[route[0]];let rem=(coords.length-1)*unit;
 for(let i=1;i<route.length&&rem>0;i++){const [ax,ay]=route[i-1],[bx,by]=route[i],d=Math.hypot(bx-ax,by-ay);if(d<=.001)continue;const p=Math.min(1,rem/d);pts.push([ax+(bx-ax)*p,ay+(by-ay)*p]);rem-=d}
 const d='M'+pts.reverse().map(p=>p.join(',')).join('L');
 const tip=[[x+dx*10,y+dy*10],[x-dx*5-dy*8,y-dy*5+dx*8],[x-dx*5+dy*8,y-dy*5-dx*8]].map(p=>p.join(',')).join(' ');
 for(const p of a.els.lines)p.setAttribute('d',d);for(const p of a.els.tips)p.setAttribute('points',tip);
}
function keyMark(a){
 const key=gates.find(g=>g.key===a.id);if(!key)return;
 const c=designs[key.kind], tail=a.cells[0],x=(tail[0]+.5)*unit,y=(tail[1]+.5)*unit;
 a.els.p.setAttribute('aria-label',a.els.p.getAttribute('aria-label')+' · מפתח '+c.name);
 mk('circle',{class:'keymark',cx:x,cy:y,r:8.8,fill:'#fffdf4',stroke:c.tint,'stroke-width':1.65},a.els.p);
 const t=mk('text',{class:'keymark',x,y:y+.35,fill:c.dark,'font-size':9,'font-weight':850,'text-anchor':'middle','dominant-baseline':'middle'},a.els.p);t.textContent=c.mark;
}
function pillarNode(g){
 const c=designs[g.kind],x=(g.cell[0]+.5)*unit,y=(g.cell[1]+.5)*unit;
 const node=mk('g',{class:'pillar',transform:'translate('+x+' '+y+')',tabindex:0,role:'button','aria-label':'עמוד '+c.name+' · חפשו חץ עם סמל תואם','data-pillar':g.kind},$('maze'));
 mk('ellipse',{cx:1,cy:9,rx:12,ry:5.8,fill:'#32342d',opacity:.22},node);
 mk('path',{d:'M-10 -4 L-10 6 Q0 14 10 6 L10 -4 Z',fill:c.dark,stroke:c.dark,'stroke-width':1},node);
 mk('ellipse',{cy:-4,rx:10,ry:6,fill:c.light,stroke:c.tint,'stroke-width':1.35},node);
 mk('path',{d:'M-7 1 L-7 6 M7 1 L7 6',fill:'none',stroke:c.tint,'stroke-width':1.4},node);
 const t=mk('text',{x:0,y:-3.5,fill:c.dark,'font-size':10,'font-weight':900,'text-anchor':'middle','dominant-baseline':'middle','pointer-events':'none'},node);t.textContent=c.mark;
 const explain=()=>status('עמוד '+c.name+' יורד רק אחרי שמוציאים חץ עם אותו סמל '+c.mark+'.');
 node.addEventListener('click',explain);node.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();explain()}});
}
function syncPillars(animate=false){
 const enabled=new Set(livePillars(gates,active).map(g=>g.kind));
 for(const g of gates){
  const e=$('maze').querySelector('[data-pillar="'+g.kind+'"]');
  if(enabled.has(g.kind)){if(!e)pillarNode(g);continue}
  if(!e||e.hasAttribute('aria-hidden'))continue;
  e.setAttribute('aria-hidden','true');e.setAttribute('tabindex','-1');e.style.pointerEvents='none';
  if(!animate||calm.matches){e.remove();continue}
  const a=e.animate([{opacity:1,translate:'0 0'},{opacity:0,translate:'0 14px'}],{duration:260,easing:'ease-in',fill:'forwards'});a.onfinish=()=>e.remove();
 }
}
function attach(a){
 const id=a.id,ink=colors[(a.color+shape)%colors.length],p=mk('g',{class:'segment',role:'button',tabindex:0,'aria-label':'חץ '+dirs[a.dir]+' · '+(id+1),'data-line':id},$('maze'));
 let lines=[],tips=[];
 const line=(stroke,sw,cl,extra={})=>lines.push(mk('path',{class:'stroke '+cl,stroke,'stroke-width':sw,...extra},p));
 const arrow=(fill,cl,extra={})=>tips.push(mk('polygon',{class:cl,fill,stroke:fill,'stroke-width':1.4,'stroke-linejoin':'round',...extra},p));
 line('#1d3d371c',10,'depth',{transform:'translate(0 4)'});
 line('#49655c',7.6,'depth',{transform:'translate(0 2.8)'});
 arrow('#50665d','depth',{transform:'translate(0 2.8)'});
 line('#ecae39',13,'ring');
 line(ink,6.5,'ink');arrow(ink,'arrow');
 line('white',1.05,'highlight',{opacity:.37,transform:'translate(0 -1.25)','pointer-events':'none'});
 line('transparent',32,'hit');
 a.els={lines,tips,p};draw(a);keyMark(a);
 p.addEventListener('click',()=>tap(a));
 p.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();tap(a)}});
}
function status(t){$('feedback').textContent=t}
const layerNames=['עליונה','אמצעית','תחתונה'];
const roundKey=()=> 'stack:'+(mode==='daily'?date:'chapter'+chapter);
function progress(){
 const done=full-active.length;
 $('count').textContent=active.length;
 $('progress').style.width=(layer+done/full)*100/3+'%';
 $('scene').style.setProperty('--reveal',.64*(done/full)**1.4);
}
function renderLabels(){
 $('layers').replaceChildren(...layerNames.map((text,i)=>{
   const e=document.createElement('li');e.className=i===layer?'current':i<layer?'cleared':'locked';
   if(i===layer)e.setAttribute('aria-current','step');
   const dot=document.createElement('span');dot.setAttribute('aria-hidden','true');dot.textContent=i<layer?'✓':String(i+1);
   e.append(dot,' '+text);return e;
 }));
}
function currentBoard(){
 shape=(shapeStart+layer*2)%silhouettes.length;
 const b=activeMask(shape,mode==='daily'?date+':'+layer:null);
 gates=choosePillars(b,layer,roundKey()+':'+layer);return b;
}
function render(faded=false){
 serial++;playing=false;$('win').hidden=true;
 const scene=$('scene'),stage=$('viewport');stage.dataset.layer=String(layer+1);
 $('chapter').textContent=mode==='levels'?'חידה '+(chapter+1)+' מתוך '+silhouettes.length:'החידה של '+date;
 $('name').textContent=silhouettes[shape][0];
 const box='0 0 '+board.w*unit+' '+board.h*unit;
 scene.style.setProperty('--ratio',board.w/board.h);
 for(const k of ['art','maze']){$(k).replaceChildren();$(k).setAttribute('viewBox',box)}
 setupArt();active.forEach(attach);syncPillars();renderLabels();progress();prefs();
 if(faded&&!calm.matches)scene.animate([{opacity:.22,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:350,easing:'ease-out'});
}
function load(fresh=false){
 date=localDay();shapeStart=mode==='levels'?chapter:hash(date)%silhouettes.length;
 const restore=fresh?null:io.get(roundKey(),null);
 layer=Number.isInteger(restore?.layer)?Math.min(2,Math.max(0,restore.layer)):0;
 misses=restore?.misses??0;hints=restore?.hints??0;
 board=currentBoard();full=board.items.length;
 const removed=Array.isArray(restore?.removed)?restore.removed:[];
 active=board.items.filter(a=>!removed.includes(a.id));
 if(!active.length&&layer<2){layer++;board=currentBoard();full=board.items.length;active=board.items.slice();save();}
 render();
 if(!active.length){win();return}
 if(fresh)save();
 const best=mode==='daily'?io.get('pillar-best:'+date,null):null;
 status(best===null?'פנו את השכבה העליונה כדי לפתוח את זו שמתחתיה.':'השיא שלך בשלוש השכבות היום: '+best+' טעויות.');
}
function save(){
 const removed=board.items.filter(a=>!active.includes(a)).map(a=>a.id);
 io.set(roundKey(),{layer,removed,misses,hints});
}
function advance(keyboard){
 if(layer===2){win();return}
 layer++;board=currentBoard();full=board.items.length;active=board.items.slice();save();render(true);tone(2);
 status(layer===1?'השכבה האמצעית נפתחה. חץ עם סמל משחרר את העמוד התואם.':'השכבה התחתונה נפתחה. יש שני עמודים לשחרר.');
 if(keyboard)active[0]?.els.p.focus();
}
function animation(a,problem,callback){
 const ray=problem?Math.max(4,(problem.distance-.54)*unit):Math.max(board.w,board.h)*unit+unit;
 const {p}=a.els,s=performance.now(),id=serial,d=calm.matches?0:problem?285:410;
 if(problem)p.classList.add('warning');
 function f(t){
   if(id!==serial)return;const k=d?Math.min(1,(t-s)/d):1;
   draw(a,ray*(problem?Math.sin(Math.PI*k)**1.25:(k*.2+k*k*.8)));
   if(!problem)p.style.opacity=String(Math.min(1,2.7*(1-k)));
   if(k<1)requestAnimationFrame(f);
   else {if(problem){draw(a);setTimeout(()=>p.classList.remove('warning'),210)}else p.remove();callback?.()}
 }
 requestAnimationFrame(f)
}
function tap(a){
 if(playing||!active.includes(a))return;
 playing=true;const problem=obstacle(a,active,board,gates);
 if(problem){misses++;tone(0);if(problem.gate){const c=designs[problem.gate.kind];status('עמוד '+c.name+' '+c.mark+' חוסם את החץ. חפשו את המפתח התואם.');const e=$('maze').querySelector('[data-pillar="'+problem.gate.kind+'"]');e?.classList.add('pillar-hit');setTimeout(()=>e?.classList.remove('pillar-hit'),460)} else status('המסלול חסום. החץ חוזר למקומו.');save();animation(a,problem,()=>{playing=false});return}
 const keyboard=document.activeElement===a.els.p;active=active.filter(t=>t!==a);
 a.els.p.setAttribute('tabindex','-1');a.els.p.style.pointerEvents='none';
 const key=gates.find(g=>g.key===a.id);tone(1);progress();save();status('הדרך נפתחה.');
 animation(a,null,()=>{playing=false;if(key){syncPillars(true);tone(2);status('עמוד '+designs[key.kind].name+' ירד ופתח את הדרך!')}if(!active.length)advance(keyboard);else if(keyboard)active[0].els.p.focus()});
}
function win(){
 $('prize').textContent=silhouettes[shapeStart][1];$('winTitle').textContent='כל שלוש השכבות נפתרו!';
 const record=mode==='daily'?io.get('pillar-best:'+date,null):null;let extra='';
 if(mode==='daily'&&(record===null||misses<record)){io.set('pillar-best:'+date,misses);extra=' · שיא אישי'}
 $('summary').textContent=(misses?'טעויות: '+misses:'פתרון נקי')+(hints?' · רמזים: '+hints:'')+extra;
 if(mode==='levels'&&chapter+1<silhouettes.length)io.set('chapter',chapter+1);
 $('next').textContent=mode==='levels'&&chapter+1<silhouettes.length?'לחידה הבאה':'לשחק שוב';
 $('win').hidden=false;$('next').focus();tone(2);
}
$('hint').onclick=()=>{if(playing)return;const a=active.find(p=>!obstacle(p,active,board,gates));if(!a)return;hints++;save();a.els.p.classList.add('hinted');a.els.p.focus();setTimeout(()=>a.els.p.classList.remove('hinted'),1700);status('אפשר לשחרר את החץ המסומן.')};
$('reset').onclick=()=>load(true);
$('next').onclick=()=>{if(mode==='levels')chapter=(chapter+1)%silhouettes.length;load(true)};
$('sound').onclick=()=>{sound=!sound;io.set('sound',sound);prefs();if(sound)tone(1)};
$('zoom').onclick=()=>{zoom=!zoom;prefs();const v=$('viewport');v.scrollTo({left:zoom?(v.scrollWidth-v.clientWidth)/2:0,top:zoom?(v.scrollHeight-v.clientHeight)/2:0,behavior:calm.matches?'instant':'smooth'})};
for(const id of ['levels','daily'])$(id).onclick=()=>{if(mode===id)return;mode=id;for(const k of ['levels','daily'])$(k).setAttribute('aria-pressed',k===id);load()}
load();
