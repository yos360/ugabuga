// A 9:16 story picture (1080x1920) from any square or tall picture of ours. Free, runs here with Playwright.
//   node tools/social/story.mjs <picture> <out.png> "Short question" "thinkabara.com/riddles/daily" [rtl]
// The top 250 px and the bottom 300 px stay free of text: the app puts its own buttons there.
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
const require = createRequire(import.meta.url), { chromium } = require('playwright')
const [img, out, ask = '', link = '', dir = ''] = process.argv.slice(2)
if (!img || !out) { console.error('node story.mjs <picture> <out.png> "question" "address" [rtl]'); process.exit(1) }
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))
const src = `data:image/${/\.jpe?g$/i.test(img) ? 'jpeg' : 'png'};base64,${readFileSync(img).toString('base64')}`
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } })
await p.setContent(`<body dir="${dir === 'rtl' ? 'rtl' : 'ltr'}" style="margin:0;height:1920px;box-sizing:border-box;padding:250px 60px 300px;background:#fff1dc;font-family:Rubik,Poppins,Heebo,Arial,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:44px;text-align:center;color:#2a1d12">
<div style="font-size:68px;font-weight:900;line-height:1.15">${esc(ask)}</div><img src="${src}" style="max-width:960px;max-height:980px;min-height:0;border-radius:36px;box-shadow:0 10px 40px #5b341633">
<div dir="ltr" style="font-size:42px;font-weight:800;background:#11806b;color:#fff;padding:20px 40px;border-radius:99px">${esc(link)}</div></body>`)
await p.waitForTimeout(300); await p.screenshot({ path: out }); await b.close(); console.log(out)
