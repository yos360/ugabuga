<!doctype html><meta charset=utf-8><style>@font-face{font-family:F;src:url(Fredoka.ttf);font-weight:300 700}body{margin:0;background:#000}</style><canvas id=c width=1080 height=1920></canvas><script>
// Clock puzzle film: every frame is a pure function of t. ?s=ug|tk. The answer is never in the film.
const q=new URLSearchParams(location.search).get('s')||'ug';
fetch('films.json').then(r=>r.json()).then(async all=>{
const C=all[q],c=document.getElementById('c'),x=c.getContext('2d'),W=1080,H=1920,rtl=C.dir==='rtl';
const load=s=>new Promise(r=>{const i=new Image;i.onload=()=>r(i);i.src=s});
const ch=await load(q+'-char.png');await document.fonts.load('700 80px F','אa');
const rnd=n=>{const v=Math.sin(n*127.1+3.7)*43758.5453;return v-Math.floor(v)},cl=(a,b=0,d=1)=>Math.max(b,Math.min(d,a));
const pop=(t,a)=>{const p=cl((t-a)/.35);return p<=0?0:1+2.2*Math.pow(p-1,3)+1.2*Math.pow(p-1,2)};
const px=(X,Y,s,col,a=1)=>{x.globalAlpha=a;x.fillStyle=col;x.fillRect(Math.floor(X)*6,Math.floor(Y)*6,s*6,s*6);x.globalAlpha=1};
function txt(s,X,Y,size,col,o={}){x.save();x.font=`${o.w||700} ${size}px F`;x.direction=o.dir||C.dir;x.textAlign='center';x.textBaseline='middle';
 if(o.max){const m=x.measureText(s).width;if(m>o.max){size*=o.max/m;x.font=`${o.w||700} ${size}px F`}}
 if(o.st!==0){x.lineJoin='round';x.lineWidth=o.st||size*.26;x.strokeStyle=o.sc||'#1a1034';x.strokeText(s,X,Y+size*.05);}
 x.fillStyle=col;x.fillText(s,X,Y);x.restore()}
function box(X,Y,w,h,f,st='#1a1034',r=30){x.fillStyle=st;x.beginPath();x.roundRect(X+4,Y+12,w,h,r);x.fill();x.fillStyle=f;x.strokeStyle=st;x.lineWidth=8;x.beginPath();x.roundRect(X,Y,w,h,r);x.fill();x.stroke()}
const at=(X,Y,s,f)=>{if(s<=0)return;x.save();x.translate(X,Y);x.scale(s,s);f();x.restore()};
const lo=document.createElement('canvas');lo.width=180;lo.height=320;const p=lo.getContext('2d');
const R=(X,Y,w,h,c,a=1)=>{p.globalAlpha=a;p.fillStyle=c;p.fillRect(Math.round(X),Math.round(Y),Math.round(w),Math.round(h));p.globalAlpha=1};
const mix=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-k)+parseInt(b.substr(i,2),16)*k).toString(16).padStart(2,'0')).join('');
const sky=(c,y1=320)=>{for(let y=0;y<y1;y+=4){const u=y/y1*(c.length-1),i=Math.min(c.length-2,Math.floor(u));const k=Math.floor((u-i)*8)/8;R(0,y,180,4,mix(c[i],c[i+1],k))}};
const disc=(X,Y,r,c,a=1)=>{for(let y=-r;y<=r;y++){const h=Math.round(Math.sqrt(r*r-y*y));R(X-h,Y+y,h*2,1,c,a)}};
const hills=(y0,amp,c,s,hi)=>{for(let X=0;X<180;X++){const y=y0+Math.round(Math.sin(X*.035+s)*amp+Math.sin(X*.09+s*2.3)*amp*.35);R(X,y,1,320-y,c);if(hi)R(X,y,1,2,hi)}};
const peaks=(y0,h,w,c,s,cap)=>{for(let k=-1;k<5;k++){const cx=k*w+rnd(k+s)*w*.6,H=h*(.65+.5*rnd(k+s+9));for(let y=0;y<H;y++){const hw=y*w*.62/H;R(cx-hw,y0-H+y,hw*2,1,cap&&y<H*.24+(y%3)?cap:c);R(cx,y0-H+y,hw,1,'#000',.12)}}R(0,y0,180,320-y0,c)};
const cloud=(X,Y,c='#fff',a=.9)=>{R(X,Y+4,34,6,c,a);R(X+6,Y,16,5,c,a);R(X+18,Y+2,12,3,c,a)};
const pine=(X,Y,h,c)=>{for(let y=0;y<h;y++){const w=((y%9)+3)*(.5+y/h)*.9;R(X-w,Y-h+y,w*2,1,c)}R(X-1,Y,3,5,'#4a2f1c')};
const palm=(X,Y,h,t,q)=>{for(let y=0;y<h;y++)R(X+Math.sin(y/h*1.4)*q*9,Y-y,4,1,y%5?'#8a5a34':'#6e4526');const tx=X+Math.sin(1.4)*q*9+2,ty=Y-h;for(let k=0;k<7;k++){const a=-2.9+k*.45+Math.sin(t*1.3+k)*.05;for(let d=0;d<24;d++)R(tx+Math.cos(a)*d,ty+Math.sin(a)*d+d*d*.022,3,2,k%2?'#2f9e44':'#37b24d')}};
const NIGHT=t=>{sky(['#0b1238','#2a2260','#7a3a7c','#f0787c'],190);
 for(let i=0;i<60;i++)R(rnd(i)*180,rnd(i+50)*130,1,1,'#fff',.35+.5*Math.abs(Math.sin(t*(1+rnd(i+9))+i)));
 disc(154,16,15,'#ffe9c9',.16);disc(154,16,11,'#fff3d6');disc(150,13,2,'#ead7b0');disc(157,20,2,'#ead7b0');
 for(let i=0;i<3;i++)cloud((rnd(i+70)*240+t*(3+i))%240-45,78+i*22,'#ffb0c8',.28);
 R(0,190,180,72,'#173a6b');for(let i=0;i<44;i++){const Y=192+i*1.4;R((rnd(i)*200+Math.sin(t+i)*7)%185-5,Y,6+rnd(i+4)*12,1,i%3?'#4d6fb0':'#f7a1a8',.7)}
 const bx=(t*5+20)%230-30;R(bx,188,28,5,'#5c2a4a');R(bx+4,193,20,2,'#3a1a3a');for(let y=0;y<24;y++)R(bx+13,163+y,y*.6,1,'#fff0d8');R(bx+12,162,1,27,'#2a1430');R(bx+22,184,3,3,'#ffd43b');
 const w=Math.sin(t*1.2)*3;for(let X=0;X<180;X++){const y=250+Math.sin(X*.07)*4+w;R(X,y-3,1,4,'#cfe0ff');R(X,y+1,1,80,'#c99a70')}
 for(let i=0;i<70;i++)R(rnd(i)*180,264+rnd(i+80)*54,1,1,i%2?'#a97a52':'#e6bd92');
 palm(8,302,76,t,1);palm(168,308,90,t,-1);
 // camp fire on the right
 R(141,300,20,3,'#4a2a1c');R(145,297,12,3,'#6e4526');for(let i=0;i<22;i++){const h=rnd(i+Math.floor(t*12)*7)*16;R(145+rnd(i+3)*11+(h*.1),296-h,2,2,h>9?'#ff6b3d':h>4?'#ffa94d':'#ffe066')}
 for(let i=0;i<10;i++){const k=(t*.5+rnd(i))%1;R(150+Math.sin(t*2+i)*5,286-k*46,1,1,'#ffd43b',1-k)}};
window.DUR=14;const T0=2.6,T1=7.6,END=10;
window.draw=t=>{
 x.imageSmoothingEnabled=false;NIGHT(t);x.drawImage(lo,0,0,W,H);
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
  C.opts.forEach((o,i)=>{const col=rtl?1-i%2:i%2,X=310+col*460,Y=790+Math.floor(i/2)*150;at(X,Y,1+.13*Math.sin(cl((t-.3-i*.35)/.35)*Math.PI),()=>{box(-205,-58,410,116,C.oc[i]);const lx=rtl?140:-140;const L=C.letters[i];if(L){x.fillStyle='#fff';x.beginPath();x.arc(lx,0,40,0,7);x.fill();txt(L,lx,4,54,'#1a1034',{st:0})}txt(o,!L?0:rtl?-40:40,4,74,'#fff',{st:14,dir:'ltr'})})});
  if(t>T0-.4&&t<T1){const L=cl((T1-t)/5),s=Math.max(1,Math.ceil(T1-Math.max(t,T0)));at(C.clk[0],C.clk[1],pop(t,T0-.4)*(1+.08*(1-cl(tick/.25))),()=>{x.fillStyle='#1a1034';x.beginPath();x.arc(0,0,104,0,7);x.fill();x.lineWidth=20;x.strokeStyle='#ffffff55';x.beginPath();x.arc(0,0,84,0,7);x.stroke();x.strokeStyle=s<=2?'#ff5a5a':'#5ce08a';x.beginPath();x.arc(0,0,84,-Math.PI/2,-Math.PI/2+Math.PI*2*L);x.stroke();txt(String(s),0,6,108,'#fff',{st:0})})}
  if(t>=T1)at(W/2,1100,pop(t,T1),()=>{box(-430,-66,860,132,'#ff5a5a');txt(C.ask,0,4,68,'#fff',{st:0,max:800})});
 }else at(W/2,770,pop(t,END),()=>{box(-450,-250,900,500,'#fff');txt(C.end[0],0,-160,62,'#1a1034',{st:0,max:820});x.fillStyle='#ffe14d';x.beginPath();x.roundRect(-410,-95,820,140,30);x.fill();txt(C.end[1],0,-20,84,'#1a1034',{st:0,dir:'ltr',max:760});txt(C.end[2],0,110,70,'#c2255c',{st:0,max:820});txt(C.end[3],0,196,46,'#4a4468',{st:0,max:820,w:600})});
};
window.READY=1});
</script>
