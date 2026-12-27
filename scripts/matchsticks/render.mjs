// node render.mjs <film> stills -> /tmp/<film>-*.jpg ; node music.py first, then node render.mjs <film> -> <film>.mp4
import {chromium} from '/opt/node-tools/node_modules/playwright/index.mjs';import http from 'http';import fs from 'fs';import {spawn} from 'child_process';import path from 'path';
const dir=path.dirname(new URL(import.meta.url).pathname),[,,s,mode]=process.argv;
const srv=http.createServer((r,o)=>{try{o.end(fs.readFileSync(dir+'/'+path.basename(r.url.split('?')[0])))}catch{o.statusCode=404;o.end()}}).listen(0);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'}),p=await b.newPage();await p.goto(`http://127.0.0.1:${srv.address().port}/film.html?s=${s}`);await p.waitForFunction('window.READY');
const f=t=>p.evaluate(t=>{draw(t);return document.getElementById('c').toDataURL('image/jpeg',.93)},t).then(d=>Buffer.from(d.split(',')[1],'base64'));
if(mode==='stills'){for(const t of(process.argv[4]||'0,7.2,10.8,14').split(',').map(Number))fs.writeFileSync(`/tmp/${s}-${t}.jpg`,await f(t))}
else{const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r','30','-i','-','-i',`${dir}/${s}.wav`,'-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','slow','-crf','21','-maxrate','1700k','-bufsize','3400k','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','128k','-t','17.6','-movflags','+faststart',`${dir}/${s}.mp4`],{stdio:['pipe','inherit','inherit']});
for(let i=0;i<528;i++){const t=Math.max(0,i/30-.6);if(!ff.stdin.write(await f(t)))await new Promise(r=>ff.stdin.once('drain',r))}ff.stdin.end();await new Promise(r=>ff.on('close',r))}
await b.close();srv.close();
