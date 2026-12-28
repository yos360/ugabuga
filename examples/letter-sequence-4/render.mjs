import {createRequire} from 'module';import http from 'http';import fs from 'fs';import {spawn} from 'child_process';import path from 'path';
const {chromium}=createRequire('C:/Users/pc/Documents/ugabuga/package.json')('playwright');
const [,,dir,s,wav,dur,mode]=process.argv;
const srv=http.createServer((r,o)=>{try{o.end(fs.readFileSync(dir+'/'+path.basename(r.url.split('?')[0])))}catch{o.statusCode=404;o.end()}}).listen(0);
const b=await chromium.launch({executablePath:process.env.CHROME_PATH}),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://127.0.0.1:'+srv.address().port+'/film.html?s='+s);await p.waitForFunction('window.READY');
const f=t=>p.evaluate(t=>{draw(t);return document.getElementById('c').toDataURL('image/jpeg',.93)},t).then(d=>Buffer.from(d.split(',')[1],'base64'));
if(mode){for(const t of mode.split(',').map(Number))fs.writeFileSync(dir+'/still-'+t+'.jpg',await f(t))}
else{const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r','30','-i','-','-i',dir+'/'+wav,'-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','slow','-crf','23','-maxrate','1450k','-bufsize','2900k','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','128k','-t',dur,'-movflags','+faststart',dir+'/'+s+'.mp4'],{stdio:['pipe','inherit','inherit']});
for(let i=0;i<Math.round(dur*30);i++){const t=Math.max(0,i/30-.6);if(!ff.stdin.write(await f(t)))await new Promise(r=>ff.stdin.once('drain',r))}ff.stdin.end();await new Promise(r=>ff.on('close',r))}
await b.close();srv.close();
