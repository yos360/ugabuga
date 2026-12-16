(()=>{'use strict';
const brand=document.body.dataset.brand==='uga'?'uga':'thinkabara';
const date=new Date(),day=[date.getFullYear(),date.getMonth()+1,date.getDate()].map((x,i)=>i?String(x).padStart(2,'0'):x).join('-');
let entropy=Number(day.replaceAll('-',''))^0x45d9f3b;function rnd(n){entropy=(Math.imul(entropy,1664525)+1013904223)>>>0;return (entropy>>>8)%n}
const key='capy-daily-v2:'+brand+':'+day;
function saved(){try{return Math.max(0,Math.min(6,parseInt(localStorage.getItem(key)||'0',10)||0))}catch{return 0}}
function save(n){try{localStorage.setItem(key,String(n))}catch{}}
const classic=[
[['What comes next: 2, 4, 8, 16, …?',['18','24','32','64'],'Each number doubles.'],['מה בא אחר כך: 2, 4, 8, 16, …?',['18','24','32','64'],'כל מספר כפול מהקודם.'],2],
[['Three capybaras each bring two oranges. One orange rolls away. How many are left?',['5','4','6','7'],'Start with three pairs, then subtract one.'],['שלוש קפיברות הביאו שני תפוזים כל אחת. תפוז אחד התגלגל. כמה נשארו?',['5','4','6','7'],'מתחילים בשלושה זוגות ומחסירים תפוז אחד.'],0],
[['Mia is taller than Sol. Sol is taller than Noa. Who is shortest?',['Mia','Sol','Noa','We can’t tell'],'Arrange the names from tallest to shortest.'],['מיה גבוהה מסול. סול גבוה מנועה. מי הכי נמוכה?',['מיה','סול','נועה','אי אפשר לדעת'],'סדרו את השמות מהגבוהה לנמוכה.'],2],
[['If you pass the runner in second place, what place are you in?',['First','Second','Third','Fourth'],'You take the place of the runner you pass.'],['עקפת את הרץ שהיה במקום השני. עכשיו באיזה מקום את או אתה?',['ראשון','שני','שלישי','רביעי'],'אתם תופסים את המקום של הרץ שעקפתם.'],1],
[['A bag contains at least three marbles, all red or blue. How many must you draw without looking to guarantee two of the same color?',['2','3','4','5'],'In the worst case the first two are different colors.'],['בשקית יש לפחות שלוש גולות, כולן אדומות או כחולות. כמה חייבים לשלוף בלי להסתכל כדי להבטיח שתיים באותו צבע?',['2','3','4','5'],'במקרה הגרוע שתי הגולות הראשונות בצבעים שונים.'],1]];
function numeric(q,h,tip,th,correct,others){const arr=[correct,...others];for(let j=arr.length-1;j;j--){const n=rnd(j+1);[arr[n],arr[j]]=[arr[j],arr[n]]}const o=arr.map(String);return [[q,o,tip],[h,o,th],arr.indexOf(correct)]}
function build(){let a=3+rnd(13),b=2+rnd(6),c=2+rnd(5),d=9+rnd(13),p=2+rnd(6),r=2+rnd(6),m=2+rnd(4),j=1+rnd(3);
return [
numeric(`Capy has ${a} oranges and finds ${b} more. How many now?`,`לקפיברה יש ${a} תפוזים והיא מוצאת עוד ${b}. כמה יש עכשיו?`,'Add the two amounts.','חברו את שתי הכמויות.',a+b,[a+b-1,a+b+2,a]),
numeric(`What comes next: ${c}, ${c+2}, ${c+4}, ${c+6}, …?`,`מה בא אחר כך: ${c}, ${c+2}, ${c+4}, ${c+6}, …?`,'Each step adds exactly two.','בכל שלב מוסיפים שתיים.',c+8,[c+7,c+9,c+10]),
numeric(`Capy packs ${p} baskets with ${r} oranges each, then eats one. How many remain?`,`הקפיברה שמה ${r} תפוזים בכל אחד מ־${p} הסלים, ואז אוכלת אחד. כמה נשארו?`,'Multiply first, then subtract one.','קודם מכפילים ואז מחסירים אחד.',p*r-1,[p*r,p*r+1,p*r-2]),
classic[[2,3][rnd(2)]],
numeric(`The jumps between numbers grow by one: ${a}, ${a+j}, ${a+2*j+1}, ${a+3*j+3}, …?`,`הקפיצות בין המספרים גדלות באחת: ${a}, ${a+j}, ${a+2*j+1}, ${a+3*j+3}, …?`,'Find the last difference, then add one to it.','מצאו את ההפרש האחרון, הוסיפו לו אחת ואז חברו.',a+4*j+6,[a+4*j+5,a+4*j+7,a+4*j+8]),
rnd(2)?numeric(`An island ticket costs ${m} points. A ferry ticket costs twice that, plus 1. What does one of each cost?`,`כרטיס לאי עולה ${m} נקודות. כרטיס למעבורת עולה כפול מזה ועוד נקודה אחת. כמה עולים שני הכרטיסים יחד?`,'Add the island ticket to the ferry ticket.','חברו את המחירים של שני הכרטיסים.',3*m+1,[2*m+1,3*m,3*m+2]):classic[4]
]}
const puzzles=build(), total=puzzles.length;
const $=id=>document.getElementById(id); let i=saved(),he=brand==='uga',busy=false,jump;
const locations=[[-7.75,0,3.1],[-5.1,.1,.9],[-2.7,0,2],[-.2,.3,-.4],[2.5,.12,.85],[5.1,.24,-1.15],[7.9,.45,-2.4]];
let advance3d=()=>{}, reset3d=()=>{};
function say(en,h){return he?h:en}
function render(){document.documentElement.lang=he?'he':'en'; document.documentElement.dir=he?'rtl':'ltr';
$('title').textContent=say('Capy Quest Daily','מסע הקפיברה היומי');$('lang').textContent=say('עברית','English');
$('level').textContent=i<total?say('Stage ','שלב ')+'\u2066'+(Math.floor(i/2)+1)+' / 3\u2069 · '+say('Puzzle ','חידה ')+'\u2066'+(i%2+1)+' / 2\u2069':say('Journey complete','המסע הושלם');
$('caption').textContent=say('Islands crossed: ','איים שעברת: ')+'\u2066'+i+' / '+total+'\u2069';
$('footer').textContent=say('Daily trail · ','המסלול היומי · ')+day+say(' · Three stages. Progress stays on this device.',' · שלושה שלבים. ההתקדמות נשמרת במכשיר הזה.');
$('steps').replaceChildren(...puzzles.map((_,n)=>{let el=document.createElement('span');el.textContent=n<i?'✓':n+1;el.className=n<i?'done':n===i?'now':'';if(n===i)el.setAttribute('aria-current','step');return el}));
$('reset').textContent=say('Restart','להתחיל מחדש');$('hint').textContent=say('Hint','רמז');$('hint').hidden=i===total;$('hint').disabled=busy;$('feedback').textContent='';$('choices').replaceChildren();if(i===total){$('question').textContent=say('You found the golden orange!','מצאת את תפוז הזהב!');$('feedback').textContent=say('Six puzzles solved. All three stages complete! A new trail opens tomorrow.','פתרת שש חידות והשלמת שלושה שלבים! מחר ייפתח מסלול חדש.');return}
const [q,opts]=puzzles[i][+he];$('question').textContent=q;opts.forEach((a,n)=>{const b=document.createElement('button');b.type='button';b.textContent=a;b.disabled=busy;b.onclick=()=>answer(n,b);$('choices').append(b)})}
let timer; const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function answer(n,b){if(busy||i>=total)return;if(puzzles[i][2]!==n){b.className='no';b.disabled=true;$('feedback').textContent=say('Not quite. Try another answer.','לא בדיוק. נסו תשובה אחרת.');$('choices').querySelector('button:not([disabled])')?.focus();return}busy=true;b.className='ok';$('choices').querySelectorAll('button').forEach(x=>x.disabled=true);$('hint').disabled=true;$('feedback').textContent=say('Correct! Capy is jumping…','נכון! הקפיברה קופצת…');advance3d(i,i+1);timer=setTimeout(()=>{i++;save(i);busy=false;render();($('choices').querySelector('button')||$('reset')).focus()},reduced.matches?40:760)}
$('hint').onclick=()=>{if(i<total&&!busy)$('feedback').textContent=puzzles[i][+he][2]};
$('reset').onclick=()=>{clearTimeout(timer);i=0;save(0);busy=false;reset3d();render();$('choices').firstChild?.focus()};
$('lang').onclick=()=>{he=!he;render()};render();
function installFallback(){
 const host=$('scene');if(!host.querySelectorAll)return;
 host.querySelectorAll('canvas').forEach(e=>e.remove());
 const scene=document.createElement('div');scene.className='capy-fallback';
 const palette=['#8bce62','#ffc47f','#c6a1eb','#91daa9','#ffdb64','#7dd0e5','#b2df63'];
 const map=[[92,265],[209,224],[326,260],[449,190],[572,229],[690,168],[815,193]], paths=[];
 const clouds=[[30,84],[285,63],[535,101],[806,60]].map(([x,y],k)=>`<g class="cap-cloud" style="--delay:${-k*2}s" opacity=".81" transform="translate(${x} ${y})"><path fill="#fff8dc" d="M-42 10C-53 4-43-10-30-7C-25-20-6-25 3-12C17-21 29-13 30-5C49-9 55 10 42 14H-38Z"/></g>`).join('');
 const islands=map.map(([x,y],n)=>{const pal=palette[n];if(n>0){const [px,py]=map[n-1];for(let s=.28;s<.8;s+=.24)paths.push(`<ellipse cx="${px+s*(x-px)}" cy="${py+s*(y-py)+21}" rx="10" ry="4" fill="#54a4a3" opacity=".65"/>`)}
  return `<g transform="translate(${x} ${y})"><ellipse cy="36" rx="59" ry="13" fill="#136986" opacity=".38"/><path d="M-63 3L-53 26-34 39 24 41 49 29 62 3Z" fill="#9d724a"/><path d="M-59 8-46 26-20 29 12 36 41 29 58 13Z" fill="#e5a763"/><path d="M-63 2-46-13-16-20 25-18 53-10 62 3 44 15 6 20-38 15Z" fill="${pal}" stroke="#39795d" stroke-width="2"/><path d="M-48 5-19 14 24 12 49 6" fill="none" stroke="#fff4b0" opacity=".65" stroke-width="3" stroke-linecap="round"/><circle class="cap-node" cy="1" r="9" fill="#39866d" stroke="#fff3bd" stroke-width="2"/><g transform="translate(-34 -14)"><path d="M0 0v-22" stroke="#895436" stroke-width="5"/>${n%2?`<path d="M0-25 21-17 0-11Z" fill="#fb8967"/>`:`<path d="M-13-19Q-23-31-9-38Q-4-51 7-41Q20-41 18-29Q20-17-13-19Z" fill="#4b9b62"/><circle cx="5" cy="-29" r="4" fill="#ffa549"/>`}</g><g fill="#fff4b8"><circle cx="31" cy="3" r="3"/><circle cx="43" cy="-4" r="3"/><circle cx="21" cy="-10" r="2"/></g>${n===6?`<g transform="translate(34 -35)"><path fill="#fff5ae" d="m0-25 5 16 14 5-14 3-5 19-3-19-16-3 16-5z" opacity=".75"/><circle r="14" fill="#ffae32" stroke="#b46831" stroke-width="2"/><path d="M0-12Q5-23 16-20Q14-11 0-12" fill="#5b9a53"/></g>`:''}</g>`
 }).join('');
 scene.innerHTML=`<svg class="capy-fallback-svg" role="img" aria-label="מפת איים צבעונית" viewBox="0 0 900 375" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="cp-sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="145"><stop stop-color="#6fc8ee"/><stop offset="1" stop-color="#ffdfac"/></linearGradient><linearGradient id="cp-water" gradientUnits="userSpaceOnUse" x1="0" y1="145" x2="0" y2="375"><stop stop-color="#6cd4ca"/><stop offset="1" stop-color="#2b8cae"/></linearGradient></defs><rect x="-1200" y="-1100" width="3300" height="1475" fill="url(#cp-sky)"/><circle cx="712" cy="61" r="33" fill="#ffe09a"/>${clouds}<path d="M0 144Q70 106 145 144T292 142Q391 78 467 144T622 143Q698 117 784 143T900 141V181H0Z" fill="#83adaa" opacity=".67"/><rect x="-1200" y="145" width="3300" height="1310" fill="url(#cp-water)"/><g class="cap-waves" stroke="#caf4e2" opacity=".53" stroke-width="2.3" stroke-linecap="round">${Array.from({length:57},(_,k)=>{const x=(k*71)%920-15,y=151+(k*31)%219;return `<path d="M${x} ${y}h${9+k%13}m11 0h3"/>`}).join('')}</g>${paths.join('')}${islands}<g class="cap-token"><ellipse cx="0" cy="3" rx="23" ry="6" fill="#215643" opacity=".36"/><g stroke="#5b382e" stroke-width="2.4" stroke-linejoin="round"><ellipse cy="-20" rx="22" ry="16" fill="#bd7950"/><ellipse cx="-12" cy="-7" rx="9" ry="5" fill="#ba7648"/><ellipse cx="13" cy="-7" rx="9" ry="5" fill="#ba7648"/><ellipse cx="-14" cy="-52" rx="6" ry="8" fill="#cd8a56"/><ellipse cx="13" cy="-53" rx="6" ry="7" fill="#cd8a56"/><ellipse cy="-39" rx="24" ry="18" fill="#d8965f"/><ellipse cx="5" cy="-35" rx="17" ry="8" fill="#e8ab72" stroke="none"/><path d="M3-35q3 4 7 0m-4 3q4 5 8 1" fill="none" stroke-linecap="round"/><circle cx="-9" cy="-41" r="8" fill="none"/><circle cx="10" cy="-41" r="8" fill="none"/><path d="M-1-42h3m-13 1h2m19 0h2" stroke-linecap="round"/><circle cx="0" cy="-60" r="8" fill="#ffac34"/><path d="M0-67q3-9 13-7q-2 7-13 7" fill="#51945c"/></g></g></svg>`;
 host.prepend(scene);
 const svg=scene.querySelector('svg'), token=scene.querySelector('.cap-token'),nodes=[...scene.querySelectorAll('.cap-node')];let seq=0,anim=0,current=i;
 function position(x,y,lift=0){
  token.setAttribute('transform',`translate(${x} ${y-lift})`);
  const w=host.clientWidth,h=host.clientHeight;const mobile=w<610;
  if(mobile){const vw=435,vh=vw*h/Math.max(1,w);const offset=Math.min(900-vw,Math.max(0,x-vw*.35));svg.setAttribute('viewBox',`${offset} ${(375-vh)/2} ${vw} ${vh}`)}else{const ratio=w/Math.max(1,h),vw=Math.max(900,375*ratio),vh=Math.max(375,900/Math.max(.1,ratio));svg.setAttribute('viewBox',`${(900-vw)/2} ${(375-vh)/2} ${vw} ${vh}`)}
 }
 function place(n){current=n;position(...map[n]);nodes.forEach((node,j)=>node.setAttribute('fill',j<=n?'#ffba5a':'#39866d'))}
 function animate(a,b){cancelAnimationFrame(anim);const id=++seq;if(reduced.matches){place(b);return}const t0=performance.now(),[x,y]=map[a],[X,Y]=map[b];
  function step(t){if(id!==seq)return;const v=Math.max(0,Math.min(1,(t-t0)/710));position(x+(X-x)*v,y+(Y-y)*v,Math.sin(v*Math.PI)*68);if(v<1)anim=requestAnimationFrame(step);else place(b)}anim=requestAnimationFrame(step);
 }
 advance3d=animate;reset3d=()=>{seq++;cancelAnimationFrame(anim);place(0)};
 new ResizeObserver(()=>place(current)).observe(host);place(i);
}

try{
const T=THREE,S=new T.Scene(),R=new T.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,1.6));R.outputColorSpace=T.SRGBColorSpace;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
$('scene').prepend(R.domElement);R.domElement.setAttribute('aria-hidden','true');const C=new T.OrthographicCamera(-8,8,4,-4,.1,100);C.position.set(6,9,16);C.lookAt(0,0,0);
S.add(new T.HemisphereLight(0xfff3d3,0x84b5b8,2.2));let L=new T.DirectionalLight(0xffe1a3,3.2);L.position.set(-6,11,7);L.castShadow=true;L.shadow.mapSize.set(1024,1024);Object.assign(L.shadow.camera,{left:-12,right:12,top:9,bottom:-9});S.add(L);
function mesh(g,c,p,x=0,y=0,z=0){let m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:.84}));m.castShadow=true;m.receiveShadow=true;m.position.set(x,y,z);p.add(m);return m}
function ball(p,c,x,y,z,sx,sy=sx,sz=sx){let m=mesh(new T.SphereGeometry(1,20,14),c,p,x,y,z);m.scale.set(sx,sy,sz);return m}
function cyl(p,c,x,y,z,a,b,h,n=8){return mesh(new T.CylinderGeometry(a,b,h,n),c,p,x,y,z)}
const clouds=[];for(let n=0;n<7;n++){const cloud=new T.Group();cloud.position.set(-17+n*5.8,2.25+(n%3)*.33,-7-(n%2)*2.1);for(let j=0;j<4;j++)ball(cloud,0xfff3da,-.7+j*.43,.1*Math.sin(j),0,.44,.22+.08*(j%2),.18);cloud.scale.setScalar(.9+n%3*.17);cloud.traverse(o=>{o.castShadow=false;o.receiveShadow=false});S.add(cloud);clouds.push([cloud,cloud.position.x])}const ripples=[];
const water=mesh(new T.PlaneGeometry(160,160),0x36aabd,S,0,-.68,0);water.rotation.x=-Math.PI/2;water.castShadow=false;
for(let j=0;j<95;j++){let x=((j*17.3)%34)-17,z=((j*5.71)%23)-11;let v=new T.Mesh(new T.PlaneGeometry(.2+(j%5)*.16,.027),new T.MeshBasicMaterial({color:j%2?0x8ed4d6:0x70c8ce,transparent:true,opacity:.45}));v.rotation.x=-Math.PI/2;v.position.set(x,-.662,z);S.add(v);ripples.push([v,x,z,j*.4])}
function tuft(p,x,z,k){for(let j=0;j<3;j++){let t=ball(p,k?0x9fc85f:0x5da65a,x+j*.10,.09+j*.035,z,.067,.15,.045);t.rotation.z=(j-1)*.31}}
const rings=[];
locations.forEach(([x,y,z],n)=>{const p=new T.Group();p.position.set(x,y,z);S.add(p);cyl(p,0xbe8854,0,-.4,0,1.16,.93,.54,9);cyl(p,0xf0bb78,0,-.13,0,1.22,1.18,.23,9);cyl(p,[0x85d85f,0xf0ae66,0xae8fe0,0x79deae,0xeed057,0x7dbfe6,0x93d654][n],0,-.069,0,1.18,1.20,.14,9);
for(let j=0;j<5;j++){let a=j*1.25;tuft(p,.93*Math.sin(a),.84*Math.cos(a),j%2)}
let ring=mesh(new T.TorusGeometry(.54,.036,10,36),n===0?0xffd275:0x37775a,p,0,.019,.03);ring.rotation.x=-Math.PI/2;rings.push(ring);
for(let f=0;f<4;f++){const ang=f*1.44+n;const fx=.76*Math.cos(ang),fz=.72*Math.sin(ang);cyl(p,0x46a36a,fx,.10,fz,.022,.022,.2,6);for(let v=0;v<5;v++){let aa=v*1.256;ball(p,[0xf7a2ac,0xffdc72,0xdebaef][(n+f)%3],fx+.052*Math.cos(aa),.21,fz+.052*Math.sin(aa),.047,.034,.047)}ball(p,0xff9651,fx,.237,fz,.041,.025,.042)}if(n===6){cyl(p,0xef9c45,-.45,.24,-.47,.25,.38,.48);ball(p,0xffa328,-.45,.85,-.47,.37);let leaf=ball(p,0x4a8b51,-.33,1.14,-.49,.17,.055,.09);leaf.rotation.z=.4}
else if(n%2===0){cyl(p,0x986344,-.57,.32,-.56,.055,.08,.66);for(let k=0;k<4;k++)ball(p,k%2?0x86c263:0x569759,-.62+Math.cos(k*1.57)*.18,.69+.12*(k%2),-.54+Math.sin(k*1.57)*.14,.23,.31,.22)}
else {cyl(p,0xca9d65,-.62,.37,-.52,.043,.051,.73);let f=mesh(new T.BoxGeometry(.27,.16,.035),0xffa45e,p,-.48,.68,-.52);f.rotation.y=.2}});
const P=new T.Group();S.add(P);const fur=0xcb824d,snout=0xe5a461,dark=0x492e28;ball(P,fur,0,.46,0,.40,.43,.34);ball(P,fur,0,.85,.19,.45,.34,.35);ball(P,snout,0,.75,.47,.31,.2,.185);
for(const side of [-1,1]){ball(P,dark,side*.30,1.09,.13,.105,.13,.08);ball(P,fur,side*.30,1.11,.15,.074,.088,.062);ball(P,dark,side*.148,.88,.493,.033);let r=mesh(new T.TorusGeometry(.13,.022,10,28),dark,P,side*.153,.88,.529);r.rotation.y=side*.08;ball(P,fur,side*.25,.20,.27,.127,.11,.17)}
ball(P,dark,0,.89,.53,.065,.018,.027);ball(P,dark,0,.79,.64,.063,.035,.026);ball(P,0xffa11a,0,1.17,.16,.149);let leaf=ball(P,0x588c35,.13,1.29,.16,.12,.043,.066);leaf.rotation.z=.55;
P.rotation.y=.3;const place=(n)=>P.position.set(...locations[n]);place(i);rings.forEach((r,n)=>{if(n<=i)r.material.color.setHex(0xffd275)});
const V=(n)=>new T.Vector3(...locations[n]);advance3d=(a,b)=>{if(reduced.matches){place(b);rings[b].material.color.setHex(0xffd275);return}jump={a:V(a),b:V(b),t:performance.now(),n:b}};reset3d=()=>{jump=null;place(0);rings.forEach((r,n)=>r.material.color.setHex(n===0?0xffd275:0x37775a))};
let mobile=false;const focus=new T.Vector3(),focusGoal=new T.Vector3();function resize(){const e=$('scene'),w=e.clientWidth,h=e.clientHeight,a=w/h; mobile=w<510;const s=mobile?4.45:8.95;C.left=-s;C.right=s;C.top=s/a;C.bottom=-s/a;C.updateProjectionMatrix();R.setSize(w,h,false)}new ResizeObserver(resize).observe($('scene'));resize();
R.setAnimationLoop(now=>{if(jump){const u=Math.min(1,(now-jump.t)/720);P.position.lerpVectors(jump.a,jump.b,u*u*(3-2*u));P.position.y+=Math.sin(u*Math.PI)*1.48;if(u>=1){rings[jump.n].material.color.setHex(0xffd275);jump=null}}if(mobile){focusGoal.set(P.position.x+.8,0,P.position.z-.4);if(reduced.matches)focus.copy(focusGoal);else focus.lerp(focusGoal,.13)}else focus.set(0,0,0);C.position.copy(focus).add(new T.Vector3(6,9,16));C.lookAt(focus);if(!reduced.matches){const t=now*.001;clouds.forEach(([c,x],n)=>c.position.x=x+Math.sin(t*.22+n)*1.25);ripples.forEach(([v,x,z,k])=>{v.position.x=x+Math.sin(t+k)*.27;v.position.z=z+Math.cos(t*.7+k)*.15;v.material.opacity=.25+.24*(.5+.5*Math.sin(t+k))})}R.render(S,C)});$('scene').dataset.renderer='webgl';
}catch(e){$('scene').dataset.renderer='fallback';console.warn('WebGL unavailable; showing illustrated map.',e);try{installFallback()}catch(f){console.warn('Illustrated map unavailable.',f)}}
})();
