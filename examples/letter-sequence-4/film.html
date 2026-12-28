<!doctype html><meta charset=utf-8><style>@font-face{font-family:F;src:url(Fredoka.ttf);font-weight:300 700}body{margin:0;background:#000}</style><canvas id=c width=1080 height=1920></canvas><script>
// Clock puzzle film: every frame is a pure function of t. ?s=ug|tk. The answer is never in the film.
const q=new URLSearchParams(location.search).get('s')||'ug';
fetch('films.json').then(r=>r.json()).then(async all=>{
const C=all[q],c=document.getElementById('c'),x=c.getContext('2d'),W=1080,H=1920,rtl=C.dir==='rtl';
const load=s=>new Promise(r=>{const i=new Image;i.onload=()=>r(i);i.src=s});
const bg=await load(q+'-bg.png'),ch=await load(q+'-char.png');await document.fonts.load('700 80px F','אa');
const rnd=n=>{const v=Math.sin(n*127.1+3.7)*43758.5453;return v-Math.floor(v)},cl=(a,b=0,d=1)=>Math.max(b,Math.min(d,a));
const pop=(t,a)=>{const p=cl((t-a)/.35);return p<=0?0:1+2.2*Math.pow(p-1,3)+1.2*Math.pow(p-1,2)};
const px=(X,Y,s,col,a=1)=>{x.globalAlpha=a;x.fillStyle=col;x.fillRect(Math.floor(X)*6,Math.floor(Y)*6,s*6,s*6);x.globalAlpha=1};
function txt(s,X,Y,size,col,o={}){x.save();x.font=`${o.w||700} ${size}px F`;x.direction=o.dir||C.dir;x.textAlign='center';x.textBaseline='middle';
 if(o.max){const m=x.measureText(s).width;if(m>o.max){size*=o.max/m;x.font=`${o.w||700} ${size}px F`}}
 if(o.st!==0){x.lineJoin='round';x.lineWidth=o.st||size*.26;x.strokeStyle=o.sc||'#1a1034';x.strokeText(s,X,Y+size*.05);}
 x.fillStyle=col;x.fillText(s,X,Y);x.restore()}
function box(X,Y,w,h,f,st='#1a1034',r=30){x.fillStyle=st;x.beginPath();x.roundRect(X+4,Y+12,w,h,r);x.fill();x.fillStyle=f;x.strokeStyle=st;x.lineWidth=8;x.beginPath();x.roundRect(X,Y,w,h,r);x.fill();x.stroke()}
const at=(X,Y,s,f)=>{if(s<=0)return;x.save();x.translate(X,Y);x.scale(s,s);f();x.restore()};
window.DUR=16;const T0=4.6,T1=9.6,END=12;
window.draw=t=>{
 x.imageSmoothingEnabled=false;x.drawImage(bg,0,0,W,H);
 for(let i=0;i<34;i++){const X=22+rnd(i)*136,Y=4+rnd(i+50)*120,b=Math.sin(t*(1+rnd(i+9)*2)+i);px(X,Y,1,'#fff',.35+.35*b)}
 for(let i=0;i<3;i++){const X=((rnd(i+70)*260+t*(3+i*1.5))%260)-50,Y=34+i*24;for(const[a,b,w]of[[0,3,26],[5,1,14],[9,-1,7]]){x.globalAlpha=.2;x.fillStyle=C.cloud;x.fillRect(Math.floor(X+a)*6,(Y+b)*6,w*6,(b==3?3:3)*6)}x.globalAlpha=1}
 const sh=(t%8-5)/.7;if(sh>0&&sh<1)for(let k=0;k<8;k++)px(40+sh*90-k*2,20+sh*36-k,1,'#fff',1-k/8);
 if(q==='ug'){for(let i=0;i<22;i++){const X=20+rnd(i+200)*140+Math.sin(t*.9+i)*6,Y=150+rnd(i+300)*130+Math.cos(t*.7+i*2)*5,b=Math.max(0,Math.sin(t*2+i*1.7));px(X,Y,2,'#ffe66a',b*.35);px(X,Y,1,'#fffbd0',b)}
  for(const[X,Y,k]of[[36,262,'#66e0ea'],[153,262,'#ffb84a']]){const r=x.createRadialGradient(X*6,Y*6,0,X*6,Y*6,230);r.addColorStop(0,k);r.addColorStop(1,k+'00');x.globalAlpha=.22+.14*Math.sin(t*2.4+X);x.fillStyle=r;x.fillRect(X*6-240,Y*6-240,480,480);x.globalAlpha=1}}
 else{for(const X of[22.5,159]){const r=x.createRadialGradient(X*6,234*6,0,X*6,234*6,240);r.addColorStop(0,'#ffcf6a');r.addColorStop(1,'#ffcf6a00');x.globalAlpha=.28+.1*Math.sin(t*5+X)+.05*Math.sin(t*13);x.fillStyle=r;x.fillRect(X*6-250,234*6-250,500,500);x.globalAlpha=1}}
 // character: breathing, a hop on each clock second
 const tick=t>T0&&t<T1?(t-T0)%1:1,hop=(tick<.3?Math.sin(tick/.3*Math.PI)*26:0)+(t>T1&&t<T1+1?Math.abs(Math.sin((t-T1)*Math.PI*2))*20:0),br=1+.012*Math.sin(t*3);
 const h=C.ch,w=ch.width*h/ch.height,by=C.cb;x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';
 x.fillStyle='#0006';x.beginPath();x.ellipse(W/2,by-6,w*.42,26,0,0,7);x.fill();
 x.save();x.translate(W/2,by-hop);x.rotate(.012*Math.sin(t*1.7));x.scale(2-br,br);x.drawImage(ch,-w/2,-h,w,h);x.restore();
 if(q==='tk'){x.fillStyle='#e9eef8';for(let i=0;i<180;i++){const y=Math.round(3*Math.sin(i*.09)+2*Math.sin(i*.31));x.fillRect(i*6,by-60+y*6,6,H)}x.fillStyle='#c9d6ea';for(let i=0;i<180;i++){const y=Math.round(3*Math.sin(i*.07+2)+2*Math.sin(i*.23));x.fillRect(i*6,by+36+y*6,6,H)}
  for(let i=0;i<70;i++){const v=9+rnd(i)*16,Y=(rnd(i+20)*330+t*v)%326-3,X=rnd(i+40)*180+Math.sin(t+i)*4;px(X,Y,rnd(i+5)>.75?2:1,'#fff',.85)}}
 // challenge title, on screen from the first frame
 const e=cl((t-END)/.01);
 txt(C.title[0],W/2,250,C.ts,'#fff',{max:900});txt(C.title[1],W/2,250+C.ts*1.18,C.ts,'#ffe14d',{max:900});
 const n=C.seq.length+1,g=14,tw=(900-g*(n-1))/n;
 if(!e){
  (C.rev?['?'].concat([...C.seq].reverse()):C.seq.concat('?')).forEach((s,i)=>{const X=90+i*(tw+g),Q=s==='?',z=Q?1+.06*Math.sin(t*6):1;at(X+tw/2,610,z,()=>{box(-tw/2,-78,tw,156,Q?'#ffe14d':'#fff');txt(s,0,4,C.rev?96:82,'#1a1034',{st:0,dir:'ltr'})})});
  C.opts.forEach((o,i)=>{const col=rtl?1-i%2:i%2,X=310+col*460,Y=790+Math.floor(i/2)*150;at(X,Y,pop(t,1.6+i*.35),()=>{box(-205,-58,410,116,C.oc[i]);const lx=rtl?140:-140;const L=C.letters[i];if(L){x.fillStyle='#fff';x.beginPath();x.arc(lx,0,40,0,7);x.fill();txt(L,lx,4,54,'#1a1034',{st:0})}txt(o,!L?0:rtl?-40:40,4,74,'#fff',{st:14,dir:'ltr'})})});
  if(t>T0-.4&&t<T1){const L=cl((T1-t)/5),s=Math.max(1,Math.ceil(T1-Math.max(t,T0)));at(C.clk[0],C.clk[1],pop(t,T0-.4)*(1+.08*(1-cl(tick/.25))),()=>{x.fillStyle='#1a1034';x.beginPath();x.arc(0,0,104,0,7);x.fill();x.lineWidth=20;x.strokeStyle='#ffffff55';x.beginPath();x.arc(0,0,84,0,7);x.stroke();x.strokeStyle=s<=2?'#ff5a5a':'#5ce08a';x.beginPath();x.arc(0,0,84,-Math.PI/2,-Math.PI/2+Math.PI*2*L);x.stroke();txt(String(s),0,6,108,'#fff',{st:0})})}
  if(t>=T1)at(W/2,1100,pop(t,T1),()=>{box(-430,-66,860,132,'#ff5a5a');txt(C.ask,0,4,68,'#fff',{st:0,max:800})});
 }else at(W/2,770,pop(t,END),()=>{box(-450,-250,900,500,'#fff');txt(C.end[0],0,-160,62,'#1a1034',{st:0,max:820});x.fillStyle='#ffe14d';x.beginPath();x.roundRect(-410,-95,820,140,30);x.fill();txt(C.end[1],0,-20,84,'#1a1034',{st:0,dir:'ltr',max:760});txt(C.end[2],0,110,70,'#c2255c',{st:0,max:820});txt(C.end[3],0,196,46,'#4a4468',{st:0,max:820,w:600})});
};
window.READY=1});
</script>
