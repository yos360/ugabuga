// Story pictures (1080x1920) for the next days, one for every slot. Free, runs here with Playwright.
//   node tools/stories.mjs <first day YYYY-MM-DD> <how many days> <out dir>      -> <day>-<hour>.png and plan.json
// The pool is stories-pool.mjs next to this file. The top 250 px and the bottom 300 px stay free of text.
// Never shows the answer of a riddle. The same day always gives the same pictures; look at every one before scheduling.
import { createRequire } from 'node:module'
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { SITE, SLOTS, item, heroSvg } from './stories-pool.mjs'
const { chromium } = createRequire(import.meta.url)('playwright')
const [from, days = 1, out = '.'] = process.argv.slice(2)
if (!from) { console.error('node stories.mjs 2026-12-28 5 <out dir>'); process.exit(1) }
mkdirSync(out, { recursive: true })
const COLORS = [['#0f6b5a', '#ffffff', '#ffd166'], ['#ffd166', '#2a1d12', '#0f6b5a'], ['#ff7a50', '#ffffff', '#2a1d12'], ['#26346b', '#ffffff', '#ffd166'], ['#cfeee4', '#14382f', '#e2572b'], ['#7a3b8f', '#ffffff', '#ffd166']]
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))
const pic = f => `data:image/${/\.jpe?g$/i.test(f) ? 'jpeg' : /webp$/.test(f) ? 'webp' : /svg$/.test(f) ? 'svg+xml' : 'png'};base64,${readFileSync(f).toString('base64')}`
const hero = w => `<svg viewBox="-62 -92 124 172" width="${w}" style="overflow:visible">${heroSvg}</svg>`
const html = (s, [bg, ink, pop]) => {
  const card = (t, c = '#fff', i = '#2a1d12') => `<div style="background:${c};color:${i};border-radius:44px;padding:46px 50px;width:100%;box-sizing:border-box">${t}</div>`
  const body = s.kind === 'pic' ? `<img src="${pic(s.img)}" style="max-width:940px;max-height:1010px;min-height:0;border-radius:36px">`
    : s.kind === 'choice' ? s.two.map((t, i) => card(`<div style="font-size:120px;line-height:1.15">${t[0]}</div><div style="font-size:60px;font-weight:800;margin-top:10px">${esc(t[1])}</div>`, i ? pop : '#fff', i && pop !== '#ffd166' ? '#fff' : '#2a1d12')).join(`<div style="font-size:52px;font-weight:900">${SITE.or}</div>`)
    : s.kind === 'seq' ? `<div dir="${s.dir || 'ltr'}" style="display:flex;flex-wrap:wrap;gap:20px;justify-content:center">${s.boxes.map(b => `<div style="min-width:150px;height:170px;border-radius:30px;background:${b === '?' ? pop : '#fff'};color:${b === '?' && pop !== '#ffd166' ? '#fff' : '#2a1d12'};font-size:92px;font-weight:900;display:flex;align-items:center;justify-content:center">${b}</div>`).join('')}</div>`
    : card(s.lines.map(l => `<div style="font-size:${s.lines.join('').length > 150 ? 50 : 58}px;font-weight:700;line-height:1.3;margin:14px 0;text-wrap:balance">${esc(l)}</div>`).join('')) + (s.kind === 'text' ? hero(210) : '')
  return `<body dir="${SITE.dir}" style="margin:0;width:1080px;height:1920px;box-sizing:border-box;padding:250px 66px 300px;background:${bg};color:${ink};font-family:${SITE.font};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:38px;text-align:center">
<div style="font-size:${s.ask.length > 44 ? 66 : 80}px;font-weight:900;line-height:1.14;text-wrap:balance">${esc(s.ask)}</div>${body}
<div style="font-size:38px;font-weight:700">${esc(s.foot || SITE.foot)}</div><div dir="ltr" style="font-size:${s.link.length > 32 ? 37 : 44}px;white-space:nowrap;font-weight:800;background:${pop};color:${pop === '#ffd166' ? '#2a1d12' : '#fff'};padding:20px 42px;border-radius:99px">${esc(s.link)}</div></body>`
}
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } }), plan = []
for (let d = 0; d < +days; d++) {
  const t = new Date(Date.parse(from + 'T00:00:00Z') + d * 864e5), day = t.toISOString().slice(0, 10), n = Math.round((t - Date.UTC(2026, 11, 26)) / 864e5) + 1
  for (const [i, hour] of SLOTS(t.getUTCDay()).entries()) {
    const s = item(n, hour); if (!s) continue
    await p.setContent(html(s, COLORS[(n * 7 + i) % COLORS.length])); await p.waitForTimeout(150)
    if (await p.evaluate(() => document.body.scrollHeight > 1920 || document.body.scrollWidth > 1080)) console.log('TOO LONG', day, hour, s.ask)
    const file = `${out}/${day}-${hour}.png`; await p.screenshot({ path: file })
    plan.push({ day, hour, file, ask: s.ask, url: `https://${s.page || s.link}?utm_source=facebook&utm_medium=story` })
  }
}
await b.close(); writeFileSync(`${out}/plan.json`, JSON.stringify(plan, null, 1)); console.log(plan.map(x => `${x.day} ${x.hour}  ${x.ask}  ${x.url}`).join('\n'))
