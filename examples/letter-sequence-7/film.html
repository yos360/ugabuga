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
const NIGHT=t=>{sky(['#060b2b','#1b1160','#4b1d7a','#a23b8c'],258);
 for(let i=0;i<90;i++)R(rnd(i)*180,rnd(i+50)*210,i%9?1:2,i%9?1:2,i%5?'#fff':'#ffe14d',.3+.6*Math.abs(Math.sin(t*(1+rnd(i+9))+i)));
 // ringed planet
 disc(150,17,11,'#ff9e5c');disc(147,14,4,'#ffb77f');R(132,16,36,2,'#ffe0a8',.85);
 // small blue moon
 disc(22,19,8,'#74c0fc');disc(19,16,3,'#a5d8ff');
 // comet
 const cx=(t*14)%260-40;for(let k=0;k<26;k++)R(cx-k*1.6,95+k*.5,Math.max(1,4-k/7),2,'#fff',1-k/26);
 // floating rocks
 for(let i=0;i<4;i++){const X=(rnd(i+30)*180+Math.sin(t*.6+i)*6),Y=140+i*30+Math.sin(t+i)*3;R(X,Y,10,5,'#7b6a9a');R(X+2,Y-2,6,2,'#9a8abd');R(X+1,Y+5,7,2,'#56467a')}
 // moon surface
 for(let X=0;X<180;X++){const y=250+Math.sin(X*.05)*5+Math.sin(X*.13)*2;R(X,y,1,320-y,'#cfc6e8');R(X,y,1,2,'#fff')}
 for(let i=0;i<7;i++){const X=rnd(i+60)*170+5,Y=268+rnd(i+70)*44,r=4+rnd(i+80)*7;R(X,Y,r*2,3,'#9c90c4');R(X+1,Y+3,r*2-2,1,'#b9afdc')}
 // rocket on the right
 const rx=150,ry=250;R(rx,ry-50,14,50,'#fff');R(rx+2,ry-48,4,46,'#e9ecef');R(rx+3,ry-62,8,12,'#ff5a5a');R(rx+5,ry-66,4,5,'#ff5a5a');R(rx-5,ry-14,5,14,'#ff5a5a');R(rx+14,ry-14,5,14,'#ff5a5a');
 disc(rx+7,ry-34,4,'#74c0fc');for(let i=0;i<9;i++){const h=rnd(i+Math.floor(t*14)*5)*14;R(rx+3+rnd(i+2)*8,ry+h*.2,3,3,h>8?'#ffe066':'#ff8a3d')}
 // little flag on the left
 R(14,232,1,30,'#dee2e6');R(15,232,14,8,'#ffe14d');R(15+Math.sin(t*3)*1.5,234,10,2,'#fab005')};
window.DUR=14;const T0=2.6,T1=7.6,END=10;
window.draw=t=>{
 x.imageSmoothingEnabled=false;NIGHT(t);x.drawImage(lo,0,0,W,H);
 // character: breathing, a hop on each clock second
 const tick=t>T0&&t<T1?(t-T0)%1:1,hop=(tick<.3?Math.sin(tick/.3*Math.PI)*26:0)+(t>T1&&t<T1+1?Math.abs(Math.sin((t-T1)*Math.PI*2))*20:0),br=1+.012*Math.sin(t*3);
 const h=C.ch,w=ch.width*h/ch.height,by=C.cb;x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';
 x.fillStyle='#0006';x.beginPath();x.ellipse(W/2,by-6,w*.42,26,0,0,7);x.fill();
 x.save();x.translate(W/2,by-hop);x.rotate(.012*Math.sin(t*1.7));x.scale(2-br,br);x.drawImage(ch,-w/2,-h,w,h);x.restore();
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
