// node render.mjs <film> stills | node render.mjs <film>  -> /tmp/<film>.mp4. Clips in $CLIPS (default /tmp/clips), music from Thinkabara's records.
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { execFileSync, spawn } from 'child_process'
const dir = path.dirname(new URL(import.meta.url).pathname), repo = dir + '/../..', [, , s, mode] = process.argv, clips = process.env.CLIPS || '/tmp/clips'
const f = JSON.parse(fs.readFileSync(dir + '/films.json'))[s], extra = { 'fredoka-hebrew.woff2': '/public/fonts/', 'fredoka-latin.woff2': '/public/fonts/' }
const srv = http.createServer((r, o) => { const n = path.basename(r.url.split('?')[0]); try { o.end(fs.readFileSync(n === 'logo.webp' ? repo + '/public/images/site-logo-mascot-2.webp' : extra[n] ? repo + extra[n] + n : dir + '/' + n)) } catch { o.statusCode = 404; o.end() } }).listen(0)
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' }), p = await b.newPage({ viewport: { width: 1080, height: 1920 } })
await p.goto(`http://127.0.0.1:${srv.address().port}/film.html?s=${s}`); await p.waitForFunction('window.READY')
const shot = t => p.evaluate(t => at(t), t).then(() => p.screenshot({ omitBackground: true, type: 'png' }))
const vf = f.clips.map((c, i) => `[${i}:v]fps=30,scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,${f.look ? f.look + ',' : ''}trim=${c.start || 0}:${(c.start || 0) + c.dur},setpts=PTS-STARTPTS[v${i}]`).join(';') + ';' + f.clips.map((_, i) => `[v${i}]`).join('') + `concat=n=${f.clips.length}:v=1,tpad=stop_mode=clone:stop_duration=${f.length}[bg]`
const inputs = f.clips.flatMap(c => ['-i', `${clips}/${c.file}.mp4`])
if (mode === 'stills') for (const sc of f.scenes) { const t = (sc.from + sc.to) / 2, png = `/tmp/o.png`; fs.writeFileSync(png, await shot(t)); execFileSync('ffmpeg', ['-v', 'error', '-y', ...inputs, '-i', png, '-filter_complex', `${vf};[bg]trim=${t}:${t + .1},setpts=PTS-STARTPTS[x];[x][${f.clips.length}:v]overlay=format=gbrp,format=rgb24[o]`, '-map', '[o]', '-frames:v', '1', `/tmp/${s}-${t.toFixed(1)}.png`]) }
else {
  const n = f.clips.length, ff = spawn('ffmpeg', ['-v', 'error', '-y', ...inputs, '-f', 'image2pipe', '-c:v', 'png', '-r', '30', '-i', '-', '-i', process.env.MUSIC, '-filter_complex', `${vf};[bg][${n}:v]overlay=shortest=1:format=gbrp,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[o];[${n + 1}:a]silenceremove=start_periods=1:start_threshold=-35dB,asetpts=PTS-STARTPTS,atrim=0:${f.length},afade=t=out:st=${f.length - 1.5}:d=1.5,loudnorm=I=-14:TP=-1.5[a]`, '-map', '[o]', '-map', '[a]', '-c:v', 'libx264', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-b:v', '1500k', '-maxrate', '2600k', '-bufsize', '4M', '-preset', 'slow', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', '-t', String(f.length), `/tmp/${s}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] })
  for (let i = 0; i < f.length * 30; i++) if (!ff.stdin.write(await shot(i / 30))) await new Promise(r => ff.stdin.once('drain', r))
  ff.stdin.end(); await new Promise(r => ff.on('close', r))
}
await b.close(); srv.close()
