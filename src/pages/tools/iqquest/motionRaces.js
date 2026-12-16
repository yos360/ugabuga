// מירוצי תנועה (owner 16.12.2026, ported from Thinkabara's Motion IQ races with Hebrew texts): free animated speed-and-time
// challenges. Each racer goes to its own target, part of the way is hidden, and the player predicts who arrives first.
import * as THREE from 'three'
export function startMotion(){
const C={brown:0x5b3416,orange:0xf28c28,teal:0x11806b,blue:0x3a6fd8,sand:0xf3dcc0};
const COL3=[C.orange,C.teal,C.blue],NAME3=['א (כתום)','ב (טורקיז)','ג (כחול)'];
let seed=(Date.now()%1000003)|0;
const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));
const shuf=a=>a.map(x=>[rnd(),x]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);
const $=id=>document.getElementById('mq-'+id);
const stage=$('stage');
const R=new THREE.WebGLRenderer({antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,1.75));R.shadowMap.enabled=true;R.domElement.setAttribute('role','img');R.domElement.setAttribute('aria-label','מירוץ מונפש. צפו במתחרים וענו על השאלה שמתחת.');stage.appendChild(R.domElement);
let scene,cam,upd,t0=0,Q,answered,cur=0;
function size(){const w=stage.clientWidth,h=stage.clientHeight;R.setSize(w,h,false);if(cam){cam.aspect=w/h;cam.updateProjectionMatrix()}}
addEventListener('resize',size);
const M=c=>new THREE.MeshStandardMaterial({color:c,roughness:.6});
function base(p,l,bg=0xfdeedd){
  $('ov').innerHTML='';if(scene)scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)[].concat(o.material).forEach(m=>{if(m.map)m.map.dispose();m.dispose()})});scene=new THREE.Scene();scene.background=new THREE.Color(bg);
  cam=new THREE.PerspectiveCamera(40,16/9,.1,200);cam.position.set(...p);cam.lookAt(...l);
  scene.add(new THREE.HemisphereLight(0xffffff,0xe8c9a6,2.2));
  const d=new THREE.DirectionalLight(0xffffff,2.6);d.position.set(5,12,8);d.castShadow=true;
  d.shadow.mapSize.set(1024,1024);const s=d.shadow.camera;s.left=s.bottom=-16;s.right=s.top=16;scene.add(d);size();
}
const ease=x=>{x=Math.min(1,Math.max(0,x));return x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function box(w,h,d,c,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),typeof c==='number'?M(c):c);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;scene.add(m);return m}
function label(txt,bg,fg='#fff'){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
  g.fillStyle=bg;g.beginPath();g.arc(64,64,60,0,7);g.fill();g.fillStyle=fg;g.font='bold 76px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,64,70);
  const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;return new THREE.Sprite(new THREE.SpriteMaterial({map:tx,depthTest:false}))}
function sign(txt,x,y,z,s=.9,bg='#5b3416'){const l=label(txt,bg);l.scale.set(s,s,1);l.position.set(x,y,z);scene.add(l);return l}
const hex=n=>'#'+n.toString(16).padStart(6,'0');
const sw=n=>`<span class="sw" style="background:${hex(n)}"></span>`;
const L4=['א','ב','ג','ד'],lets=n=>L4.slice(0,n).map(c=>`<b style="font-size:32px">${c}</b>`);
const big=t=>`<b style="font-size:30px">${t}</b>`;
const carSvg=c=>`<svg width="78" height="44" viewBox="0 0 78 44"><rect x="4" y="16" width="70" height="16" rx="6" fill="${c}"/><rect x="20" y="4" width="30" height="16" rx="5" fill="${c}"/><circle cx="20" cy="34" r="7" fill="#333"/><circle cx="58" cy="34" r="7" fill="#333"/></svg>`;
function car(c){const g=new THREE.Group();
  const b=new THREE.Mesh(new THREE.BoxGeometry(1.4,.45,.8),M(c));b.position.y=.42;g.add(b);
  const t=new THREE.Mesh(new THREE.BoxGeometry(.7,.35,.7),M(c));t.position.set(-.1,.8,0);g.add(t);
  for(const[x,z]of[[.45,.42],[-.45,.42],[.45,-.42],[-.45,-.42]]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.15,16),M(0x333333));w.rotation.x=Math.PI/2;w.position.set(x,.2,z);g.add(w)}
  g.traverse(m=>m.castShadow=true);scene.add(g);return g}
function person(c){const g=new THREE.Group();
  const b=new THREE.Mesh(new THREE.CylinderGeometry(.22,.28,.9,16),M(c));b.position.y=.45;g.add(b);
  const h=new THREE.Mesh(new THREE.SphereGeometry(.22,16,12),M(0xf1c9a5));h.position.y=1.1;g.add(h);
  g.traverse(m=>m.castShadow=true);scene.add(g);return g}
function flag(x,z,c,h=3.2){box(.08,h,.08,0x444444,x,h/2,z);box(.9,.55,.05,c,x+.45,h-.3,z)}
function road(w,d,x=0){box(w,.2,d,0x9a8b7d,x,-.1,0)}
// pick a winner index among times that is not trivially guessable
function goodRace(ts,avoid){const s=[...ts].sort((a,b)=>a-b);if(s[1]/s[0]<1.12)return-1;const w=ts.indexOf(s[0]);return avoid.length>1&&avoid.every(a=>a===w)?-1:w}
function tag(o,i,y=1.9){const l=label(L4[i],'#2b2040');l.scale.set(.7,.7,1);l.position.y=y;o.add(l)}
const lopt=(c,i)=>`<span class="sw" style="background:${hex(c)}"></span><b style="font-size:26px;margin-inline-start:8px">${L4[i]}</b>`;
const argmax=a=>a.indexOf(Math.max(...a)),argmin=a=>a.indexOf(Math.min(...a));

const QS=[];

/* 1. Cars into a tunnel (the original) */
QS.push(()=>{let L,ts,win;
  for(let n=0;;n++){L=COL3.map((c,i)=>({c,z:(i-1)*1.7,v:1.2+rnd()*2,f:ri(0,8)}));ts=L.map(l=>(l.f+8)/l.v);
    win=goodRace(ts,n<3000?[argmax(L.map(l=>l.v)),argmin(L.map(l=>l.f))]:[]);if(win>=0)break}
  return{title:'מירוץ במנהרה',text:'כל המכוניות שומרות על המהירות שלהן בתוך המנהרה. איזו מכונית תגיע ראשונה לדגל שלה?',
    opts:COL3.map(lopt),ans:win,why:'זמן = מרחק ÷ מהירות. '+ts.map((t,i)=>NAME3[i]+' '+t.toFixed(1)+' שנ׳').join(', ')+'.',
    build(){base([0,8,16],[0,.5,0]);road(20,6);
      for(let x=-8;x<=9;x++)box(.08,.03,x%2?.25:.5,0xffffff,x,.02,2.85);box(.15,.03,6,0xffffff,-8,.02,0);
      const tun=box(12.4,1.8,6.2,C.brown,3.2,.9,0);
      const cars=L.map((l,i)=>{const k=car(l.c);tag(k,i,1.6);k.position.set(-8,0,l.z);flag(l.f,l.z,l.c);return k});
      this.reveal=()=>{tun.visible=false;t0=performance.now()};
      upd=t=>cars.forEach((k,i)=>{k.position.x=Math.min(L[i].f,-8+L[i].v*Math.max(0,t-.6))})}}});

/* ---------- generic race: each one goes to ITS OWN target, part of the way is hidden ---------- */
const COL4=[C.orange,C.teal,C.blue,0xd9452b],NAME4=['א (כתום)','ב (טורקיז)','ג (כחול)','ד (אדום)'];
function horse(c){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(1.2,.5,.45),M(c));b.position.y=.9;g.add(b);
  const n=new THREE.Mesh(new THREE.BoxGeometry(.3,.6,.3),M(c));n.position.set(.6,1.25,0);n.rotation.z=-.4;g.add(n);const h=new THREE.Mesh(new THREE.BoxGeometry(.45,.25,.28),M(c));h.position.set(.85,1.5,0);g.add(h);
  for(const[x,z]of[[.45,.15],[.45,-.15],[-.45,.15],[-.45,-.15]]){const l=new THREE.Mesh(new THREE.BoxGeometry(.12,.65,.12),M(C.brown));l.position.set(x,.33,z);g.add(l)}
  g.traverse(m=>m.castShadow=true);scene.add(g);return g}
function rocket(c){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,1.6,16),M(0xffffff));b.position.y=.8;g.add(b);
  const n=new THREE.Mesh(new THREE.ConeGeometry(.35,.7,16),M(c));n.position.y=1.95;g.add(n);for(let k=0;k<3;k++){const f=new THREE.Mesh(new THREE.BoxGeometry(.06,.5,.4),M(c));const a=k*2.09;f.position.set(Math.cos(a)*.35,.25,Math.sin(a)*.35);f.rotation.y=-a;g.add(f)}
  const fl=new THREE.Mesh(new THREE.ConeGeometry(.25,.6,12),new THREE.MeshBasicMaterial({color:0xffb030}));fl.rotation.x=Math.PI;fl.position.y=-.3;fl.name='fire';g.add(fl);
  scene.add(g);return g}
function swimmer(c){const g=new THREE.Group();const h=new THREE.Mesh(new THREE.SphereGeometry(.25,16,12),M(c));h.position.set(.3,.1,0);g.add(h);const b=new THREE.Mesh(new THREE.BoxGeometry(1,.15,.35),M(0xf1c9a5));b.position.set(-.3,0,0);g.add(b);scene.add(g);return g}
function boat2(c){const g=new THREE.Group();const h=new THREE.Mesh(new THREE.BoxGeometry(1.3,.35,.6),M(c));h.position.y=.15;g.add(h);const sl=new THREE.Mesh(new THREE.ConeGeometry(.35,1,3),M(0xffffff));sl.position.y=.8;g.add(sl);g.traverse(m=>m.castShadow=true);scene.add(g);return g}
function snail(c){const g=new THREE.Group();const s=new THREE.Mesh(new THREE.SphereGeometry(.35,16,12),M(c));s.position.set(-.1,.4,0);g.add(s);const b=new THREE.Mesh(new THREE.BoxGeometry(1,.2,.3),M(0x9bbf6a));b.position.set(0,.1,0);g.add(b);const e=new THREE.Mesh(new THREE.BoxGeometry(.06,.35,.06),M(0x9bbf6a));e.position.set(.45,.35,0);g.add(e);g.traverse(m=>m.castShadow=true);scene.add(g);return g}
function plane(c){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.CylinderGeometry(.22,.18,1.6,12),M(0xffffff));b.rotation.z=Math.PI/2;g.add(b);const w=new THREE.Mesh(new THREE.BoxGeometry(.45,.06,1.8),M(c));g.add(w);const t=new THREE.Mesh(new THREE.BoxGeometry(.3,.5,.06),M(c));t.position.set(-.7,.25,0);g.add(t);g.traverse(m=>m.castShadow=true);scene.add(g);return g}

/* cfg: n, model, vertical, twist ('start'|'delay'|'both'), cover color, ground, text, title */
function race(cfg){return()=>{const n=cfg.n,cols=COL4.slice(0,n);let L,ts,win;
  for(let k=0;;k++){L=cols.map(c=>({c,s:(cfg.twist==='start'||cfg.twist==='both')?+(rnd()*3).toFixed(1):0,d:(cfg.twist==='delay'||cfg.twist==='both')?ri(0,4)*.5:0,v:1+rnd()*2.2,f:ri(8,16)}));
    ts=L.map(l=>l.d+(l.f-l.s)/l.v);win=goodRace(ts,k<4000?[argmax(L.map(l=>l.v)),argmin(L.map(l=>l.f-l.s))].concat(/delay|both/.test(cfg.twist)?[argmin(L.map(l=>l.d))]:[]):[]);if(win>=0)break}
  const why='זמן = '+(cfg.twist==='delay'||cfg.twist==='both'?'המתנה + ':'')+'המרחק שנשאר ÷ מהירות. '+ts.map((t,i)=>NAME4[i]+' '+t.toFixed(1)+' שנ׳').join(', ')+'.';
  return{title:cfg.title,text:cfg.text,opts:cols.map(lopt),ans:win,why,build(){
    const V=cfg.vertical,P=p=>V?p*.75:p-8,gap=n===4?1.5:1.8;
    if(V)base([0,7.5,22],[0,6.6,0],cfg.bg||0xbfe3ff);else base([0,9,17],[0,.5,0],cfg.bg||0xfdeedd);
    cfg.ground(n*gap+2);
    const objs=L.map((l,i)=>{const z=(i-(n-1)/2)*gap,o=cfg.model(l.c);o.userData.z=z;tag(o,i,V?2.9:(cfg.y||0)+1.8);
      if(V){o.position.set(z,P(l.s),0);box(1,.1,.1,l.c,z,P(l.f),.9);sign('★',z,P(l.f)+.4,1,.7,hex(l.c))}
      else{o.position.set(P(l.s),cfg.y||0,z);cfg.flag?cfg.flag(P(l.f),z,l.c):flag(P(l.f),z,l.c);box(.1,.03,.9,0xffffff,P(l.s),.03,z)}
      return o});
    const cov=V?box(n*gap+1.5,(16-5)*.75+1,.4,cfg.cover,0,5*.75+(16-5)*.75/2+.5,.5):box(12.4,cfg.coverH||1.8,n*gap+.6,cfg.cover,3.2,(cfg.coverH||1.8)/2,0);
    const clk=document.createElement('div');clk.style.cssText='position:absolute;top:10px;left:10px;background:#fff;border-radius:10px;padding:6px 12px;font:800 20px system-ui;color:#5b3416';$('ov').appendChild(clk);
    this.reveal=()=>{cov.visible=false;t0=performance.now()};
    upd=t=>{const u=Math.max(0,t-.6);clk.textContent='⏱ '+u.toFixed(1)+' s';
      objs.forEach((o,i)=>{const l=L[i],p=Math.min(l.f,l.s+l.v*Math.max(0,u-l.d));if(V){o.position.y=P(p);const fi=o.getObjectByName('fire');if(fi)fi.visible=u>=l.d&&p<l.f}else{o.position.x=P(p);if(cfg.bob)o.position.y=(cfg.y||0)+Math.sin(t*8+i)*.06}})}}}}}
const grass=w=>{box(22,.2,w+2,0x8cc56b,0,-.1,0)},water=w=>{box(22,.2,w+2,0x4f9fd6,0,-.1,0)};
QS.push(race({title:'מירוץ סוסים: קווי זינוק שונים',n:3,model:horse,twist:'start',cover:0x3f7d3a,coverH:2.4,ground:w=>{grass(w);box(22,.02,w,0xc9a26a,0,.01,0)},
  text:'הסוסים יוצאים מקווים שונים ושומרים על המהירות שלהם מאחורי השיחים. איזה סוס יגיע ראשון לדגל שלו?'}));
QS.push(race({title:'שיגור טילים: ספירות לאחור שונות',n:3,model:rocket,vertical:true,twist:'delay',cover:0xffffff,ground:w=>{box(w+6,.2,4,0x9a8b7d,0,-.1,0)},
  text:'כל טיל ממריא כשהוא מוכן וטס במהירות קבועה אל תוך העננים. איזה טיל יגיע ראשון לכוכב שלו?'}));
QS.push(race({title:'מירוץ שחייה: 4 מסלולים',n:4,model:swimmer,twist:'',cover:0xe9f6ff,coverH:.9,y:.12,bob:true,ground:w=>{water(w);for(let k=0;k<5;k++)box(22,.05,.06,0xffffff,0,.06,(k-2)*1.5+.75*(k===2?0:0)-.0)},
  text:'ארבעה שחיינים, ולכל אחד מצוף עם דגל משלו. הם שומרים על המהירות שלהם מתחת לקצף. מי יגיע ראשון לדגל שלו?'}));
QS.push(race({title:'שיט: יציאה מאוחרת וגם קווי זינוק שונים',n:3,model:boat2,twist:'both',cover:0x8cc56b,coverH:1.6,bob:true,ground:water,
  text:'חלק מהסירות יוצאות מלפנים, וחלק יוצאות באיחור. הן שטות במהירות קבועה מאחורי האי. איזו תגיע ראשונה לדגל שלה?'}));
QS.push(race({title:'מירוץ חלזונות: 4 חלזונות',n:4,model:snail,twist:'start',cover:0x4f8a3a,coverH:1.2,ground:grass,
  text:'ארבעה חלזונות שומרים על המהירות שלהם מתחת לעלים הגדולים. איזה חילזון יגיע ראשון לדגל שלו?'}));
QS.push(race({title:'מירוץ מטוסים: 4 מטוסים, המראות מאוחרות',n:4,model:plane,twist:'delay',cover:0xffffff,coverH:3,y:1.4,ground:grass,
  text:'המטוסים ממריאים בזמנים שונים וטסים במהירות קבועה דרך הענן. איזה מטוס יגיע ראשון לדגל שלו?'}));

/* 10. Elevators */
QS.push(()=>{let E,ts,win;
  for(let n=0;;n++){E=COL3.map(c=>({c,f:ri(0,1),T:ri(5,12),v:.6+rnd()*1.2}));ts=E.map(e=>(e.T-e.f)/e.v);
    win=goodRace(ts,n<3000?[argmax(E.map(e=>e.v)),argmin(E.map(e=>e.T-e.f))]:[]);if(win>=0)break}
  return{title:'מירוץ מעליות',text:'כל מעלית עולה לקומה בצבע שלה, במהירות קבועה. איזו מעלית תגיע ראשונה?',
    opts:COL3.map(lopt),ans:win,why:'זמן = קומות לעלות ÷ מהירות. '+ts.map((t,i)=>NAME3[i]+' '+t.toFixed(1)+' שנ׳').join(', ')+'.',
    build(){base([0,6.5,21],[0,6.3,0]);box(14,.2,4,0x8cc56b,0,-.1,0);box(10,13.2,.4,0xe9d2b4,0,6.6,-.8);
      for(let k=0;k<=13;k++)box(10,.05,.1,0xc9a27a,0,k,-.55);
      const cover=box(10,10.6,.3,0xd9b892,0,2.5+5.3,.9);
      const cabs=E.map((e,i)=>{const x=(i-1)*3;box(1.6,13,.1,0x9a8b7d,x,6.5,-.5);box(1.8,.9,.1,e.c,x,e.T+.5,1.1);sign(L4[i],x,e.T+.5,1.3,.7,'#2b2040');const cb=box(1.3,.9,.8,e.c,x,e.f+.45,0);tag(cb,i,1);return cb});
      let all=false;this.reveal=()=>{all=true;t0=performance.now()};
      upd=t=>{cover.visible=!all;cabs.forEach((c,i)=>{const e=E[i];c.position.y=Math.min(e.T,e.f+e.v*Math.max(0,t-.6))+.45})}}}});

/* ---------- flow ---------- */
function msg(s){$('msg').textContent=s}
function show(i){cur=i;Q=QS[i]();answered=false;msg('');
  [...$('nav').children].forEach((b,j)=>b.classList.toggle('on',j===i));
  $('ttl').textContent=(i+1)+'. '+Q.title;$('prog').textContent='';
  Q.reveal=null;Q.build();t0=performance.now();
  $('q').textContent=Q.text;const o=$('opts');o.innerHTML='';
  Q.opts.forEach((h,k)=>{const b=document.createElement('button');b.className='opt';b.innerHTML=h;b.onclick=()=>pick(k,b);o.appendChild(b)})}
function pick(i,b){if(answered)return;answered=true;const ok=i===Q.ans;
  b.classList.add(ok?'ok':'bad');$('opts').children[Q.ans].classList.add('ok');
  msg((ok?'✅ נכון! ':'❌ לא בדיוק. ')+Q.why);if(Q.reveal)Q.reveal()}
QS.forEach((_,i)=>{const b=document.createElement('button');b.className='nb';b.textContent=['🚗 מכוניות','🐎 סוסים','🚀 טילים','🏊 שחיינים','⛵ סירות','🐌 חלזונות','✈️ מטוסים','🛗 מעליות'][i]||String(i+1);b.onclick=()=>show(i);$('nav').appendChild(b)});
$('replay').onclick=()=>{t0=performance.now()};
$('again').onclick=()=>show(cur);
let raf=0;(function loop(now){raf=requestAnimationFrame(loop);if(document.hidden)return;if(scene&&upd){upd((now-t0)/1000);R.render(scene,cam)}})(0);
show(0);
return()=>{cancelAnimationFrame(raf);removeEventListener('resize',size);R.dispose();R.domElement.remove()}

}
