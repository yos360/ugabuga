<!doctype html><meta charset=utf-8><style>@font-face{font-family:H;src:url(Heebo.ttf);font-weight:100 900}@font-face{font-family:F;src:url(Fredoka.ttf);font-weight:300 700}body{margin:0;background:#000}</style><canvas id=c width=1080 height=1920></canvas><script src=score.js></script><script>
// Every frame is a pure function of t. The answer (46,305) is never on screen.
const S=SCORE,c=document.getElementById('c'),x=c.getContext('2d'),W=1080,H=1920;
const cl=(a,b=0,d=1)=>Math.max(b,Math.min(d,a));
const pop=(t,a)=>{const p=cl((t-a)/.35);return p<=0?0:1+2.2*Math.pow(p-1,3)+1.2*Math.pow(p-1,2)};
const ease=p=>1-Math.pow(1-cl(p),3);
const INK='#0e2a47',PAPER='#f3efe2',RED='#d8432f',GRN='#1f8a5b',YEL='#ffd23f',BLU='#2b6cd9';
const he=s=>s;
function txt(s,X,Y,size,col,o={}){x.save();x.font=`${o.w||800} ${size}px ${o.f||'H'}`;x.direction=o.dir||'rtl';x.textAlign='center';x.textBaseline='middle';
 if(o.max){const m=x.measureText(s).width;if(m>o.max){size*=o.max/m;x.font=`${o.w||800} ${size}px ${o.f||'H'}`}}
 if(o.st){x.lineJoin='round';x.lineWidth=o.st;x.strokeStyle=o.sc||INK;x.strokeText(s,X,Y)}
 x.fillStyle=col;x.fillText(s,X,Y);x.restore()}
function box(X,Y,w,h,f,r=26,sh=INK){x.fillStyle=sh;x.beginPath();x.roundRect(X+8,Y+12,w,h,r);x.fill();x.fillStyle=f;x.strokeStyle=INK;x.lineWidth=7;x.beginPath();x.roundRect(X,Y,w,h,r);x.fill();x.stroke()}
const at=(X,Y,s,f,rot=0)=>{if(s<=0)return;x.save();x.translate(X,Y);x.rotate(rot);x.scale(s,s);f();x.restore()};
function bg(t){x.fillStyle=PAPER;x.fillRect(0,0,W,H);
 x.strokeStyle='#bcd3e8';x.lineWidth=2;for(let y=120;y<H;y+=72){x.beginPath();x.moveTo(0,y);x.lineTo(W,y);x.stroke()}
 x.strokeStyle='#e58a8a';x.lineWidth=4;x.beginPath();x.moveTo(960,0);x.lineTo(960,H);x.stroke();
 // moving pencil-dust dots for rhythm
 x.fillStyle='#0e2a4718';for(let i=0;i<26;i++){const X=(i*173+t*30*(1+i%3))%W,Y=(i*307+t*18)%H;x.fillRect(X,Y,8,8)}}
// scribble underline
function scrib(X,Y,w,col,p,wd=10){x.save();x.strokeStyle=col;x.lineWidth=wd;x.lineCap='round';x.beginPath();const n=Math.floor(24*cl(p));for(let i=0;i<=n;i++){const u=i/24;const px=X+u*w,py=Y+Math.sin(i*1.3)*7;i?x.lineTo(px,py):x.moveTo(px,py)}x.stroke();x.restore()}
window.DUR=S.DUR;
window.draw=t=>{
 bg(t);
 const sec=t<S.MISTAKE?0:t<S.TRICK?1:t<S.ASK?2:t<S.END?3:4;
 // ---- question strip: big at first, shrinks to a header afterwards
 const sh=ease((t-S.MISTAKE+.2)/.5),qy=360-sh*170,qs=1-sh*.42;
 if(t<S.END){
  at(W/2,qy,qs,()=>{
   const a=pop(t,0.0),b=pop(t,.2),d=pop(t,.5);
   at(0,-190,a||0.001,()=>{box(-420,-95,840,190,YEL);txt(S.q[0],0,6,128,INK,{max:780,f:'H',w:900})});
   at(0,10,b||0.001,()=>{txt(S.q[1],0,0,92,INK,{max:900})});
   at(0,175,d||0.001,()=>{box(-470,-80,940,160,'#fff',26);txt(S.q[2],0,4,92,RED,{max:880,w:900})});
  });
 }
 // ---- the common mistake
 if(sec===1){const u=t-S.MISTAKE;
  at(W/2,860,pop(t,S.MISTAKE+.1),()=>{box(-300,-48,600,96,RED);txt(S.wrongTag,0,3,64,'#fff',{max:560})});
  at(W/2,1040,pop(t,S.MISTAKE+.6),()=>{txt(S.wrong,0,0,100,INK,{dir:'ltr',max:900})});
  at(W/2,1220,pop(t,S.MISTAKE+1.4),()=>{box(-290,-100,580,200,'#fff');txt(S.wrongRes,0,6,150,INK,{dir:'ltr',f:'F',w:700,max:520})});
  // red cross over it
  const p=cl((u-2.4)/.4);x.save();x.strokeStyle=RED;x.lineWidth=26;x.lineCap='round';x.beginPath();x.moveTo(W/2-270,1130);x.lineTo(W/2-270+540*cl(p*2),1130+180*cl(p*2));x.stroke();if(p>.5){x.beginPath();x.moveTo(W/2+270,1130);x.lineTo(W/2+270-540*cl((p-.5)*2),1130+180*cl((p-.5)*2));x.stroke()}x.restore();
  if(u>2.9)at(W/2,1500,pop(t,S.MISTAKE+2.9),()=>{txt('לא עובד',0,0,110,RED,{max:800,w:900})},-.04)}
 // ---- the trick
 if(sec===2){const u=t-S.TRICK;
  at(W/2,760,pop(t,S.TRICK),()=>{txt(S.trick[0],0,-60,96,BLU,{max:800});txt(S.trick[1],0,70,120,INK,{max:900,w:900})});
  scrib(W/2-330,880,660,YEL,(u-.5)/.5,18);
  const n=S.chain.length;S.chain.forEach((s,i)=>{const Y=1010+i*120,tt=S.TRICK+.9+i*.8,k=pop(t,tt);
   if(i===0)at(W/2,1010,k,()=>{box(-250,-56,500,112,'#fff');txt(s,0,4,86,INK,{dir:'ltr',f:'F',w:700})});
   else at(W/2,1010+i*130,k,()=>{box(-250,-56,500,112,i%2?'#d9f2e6':'#dbe8ff');txt(s,0,4,86,i%2?GRN:BLU,{dir:'ltr',f:'F',w:700})})});
  // question mark at the end of the chain
  const qk=pop(t,S.TRICK+3.5)*(1+.06*Math.sin(t*7));at(W/2,1010+n*130+10,qk,()=>{box(-250,-56,500,112,YEL);txt('= ?',0,4,96,INK,{dir:'ltr',f:'F',w:700})})}
 // ---- ask
 if(sec===3){const u=t-S.ASK;
  at(W/2,1000,pop(t,S.ASK),()=>{box(-460,-130,920,260,RED);txt(S.ask,0,0,92,'#fff',{max:840,w:900})});
  at(W/2,1330,pop(t,S.ASK+.4)*(1+.05*Math.sin(t*7)),()=>{txt('40,000 × 1.05 × 1.05 × 1.05 = ?',0,0,64,INK,{dir:'ltr',f:'F',w:600,max:900})})}
 // ---- end card
 if(sec===4){x.fillStyle='#ffe9a8';x.fillRect(0,0,W,H);
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#d9c8ff');g.addColorStop(.5,'#ffc4dc');g.addColorStop(1,'#fff0b0');x.fillStyle=g;x.fillRect(0,0,W,H);
  at(W/2,520,pop(t,S.END),()=>{box(-430,-190,860,380,'#fff');txt('🎓',0,-90,120,INK,{f:'H'});txt(S.end[0],0,40,84,INK,{max:780});txt(S.end[2],0,130,48,'#4a5568',{max:780,w:600})});
  at(W/2,980,pop(t,S.END+.4),()=>{x.fillStyle=BLU;x.beginPath();x.roundRect(-440,-80,880,160,80);x.fill();x.strokeStyle=INK;x.lineWidth=7;x.stroke();txt(S.end[1],0,6,84,'#fff',{dir:'ltr',f:'F',w:600,max:800})});
  at(W/2,1180,pop(t,S.END+.8),()=>{x.fillStyle=GRN;x.beginPath();x.roundRect(-230,-50,460,100,50);x.fill();txt(S.end[3],0,4,52,'#fff',{max:420})});
  const mi=window.MASCOT;if(mi)at(W/2,1590,pop(t,S.END+1.1),()=>{x.drawImage(mi,-210,-330,420,420*mi.height/mi.width*1)},0);
  at(W/2,1760,pop(t,S.END+1.2),()=>{txt('עוגה בוגה',0,0,90,INK,{w:900})})}
};
const m=new Image;m.onload=()=>{window.MASCOT=m};m.src='mascot.png';
document.fonts.load('800 80px H','אa').then(()=>document.fonts.load('600 80px F','1')).then(()=>{if(m.complete){window.READY=1}else m.onload=()=>{window.MASCOT=m;window.READY=1}});
</script>
