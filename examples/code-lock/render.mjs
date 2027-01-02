// node render.mjs stills <ed> t1,t2,...  |  node render.mjs video <ed> out.mp4
import { createRequire } from 'module'; import { spawn } from 'child_process'; import fs from 'fs'; import http from 'http'
const { chromium } = createRequire('/home/claude/ugabuga/package.json')('playwright')
const [mode, ed, arg] = process.argv.slice(2), dir = import.meta.dirname
const srv = http.createServer((q, r) => { const f = dir + '/' + q.url.split('?')[0].replace(/^\/+/, '').replace(/\.\./g, ''); if (!fs.existsSync(f)) { r.statusCode = 404; return r.end() } r.setHeader('content-type', f.endsWith('html') ? 'text/html' : 'font/woff2'); r.end(fs.readFileSync(f)) }).listen(0)
await new Promise(r => srv.once('listening', r))
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium/chrome-linux/chrome' }).catch(() => chromium.launch())
const open = async () => { const p = await b.newPage(); await p.goto(`http://127.0.0.1:${srv.address().port}/film.html?ed=${ed}`); await p.evaluate(() => window.ready); return p }
const grab = async (p, t) => Buffer.from((await p.evaluate(t => window.shot(t), t)).split(',')[1], 'base64')
if (mode === 'stills') { const p = await open(); for (const t of arg.split(',')) fs.writeFileSync(`/tmp/st_${ed}_${(+t).toFixed(2)}.jpg`, await grab(p, +t)) }
else {
  const FPS = 30, p0 = await open(), D = await p0.evaluate(() => window.DUR), N = Math.round(D * FPS), ps = [p0, await open()]
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', String(FPS), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', arg], { stdio: ['pipe', 'inherit', 'inherit'] })
  for (let i = 0; i < N; i += 2) { const f = await Promise.all(ps.map((p, k) => i + k < N ? grab(p, (i + k) / FPS) : null)); for (const x of f) if (x && !ff.stdin.write(x)) await new Promise(r => ff.stdin.once('drain', r)) }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log('done', N, D)
}
await b.close(); srv.close()
