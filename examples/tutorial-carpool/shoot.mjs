// Real captures of ugabuga.co.il/tools/hasaot. /api/group/carpool is answered here (site's own sheetFrom + assign), so nothing is written to the site.
import { createRequire } from 'module'
import fs from 'fs'
import { pathToFileURL } from 'url'
const SITE = 'C:/Users/pc/Documents/ugabuga/'
const { chromium } = createRequire(import.meta.url)(SITE + 'node_modules/playwright')
const { sheetFrom } = await import(pathToFileURL(SITE + 'functions/api/group/carpool.js').href)
const { assign } = await import(pathToFileURL(SITE + 'src/tools/tramp/plan.js').href)
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH })
let sheet = null
const CODE = 'demo2468'
const boxes = {}
async function open(w, h, name, now, me = () => null, owner = false) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, locale: 'he-IL', timezoneId: 'Asia/Jerusalem' })
  const p = await c.newPage(); p.setDefaultTimeout(9000)
  const st = { me: me() }
  await p.clock.setFixedTime(new Date(now))
  await p.route('**/api/group/**', async (r) => {
    const q = r.request().postDataJSON()
    if (q.a === 'create') { sheet = sheetFrom(q.sheet); sheet.d = assign(sheet); return r.fulfill({ json: { code: CODE } }) }
    if (q.a === 'me') st.me = q.fam
    if (q.a === 'drop') sheet.d[q.key] = ''
    if (q.a === 'take') sheet.d[q.key] = st.me
    return r.fulfill({ json: { sheet: { code: CODE, owner, me: st.me, ...sheet } } })
  })
  const hide = () => p.evaluate(() => {
    if (document.activeElement) document.activeElement.blur()
    if (!document.getElementById('nt')) { const s = document.createElement('style'); s.id = 'nt'; s.textContent = '*{transition:none!important;animation:none!important;caret-color:transparent!important}'; document.head.appendChild(s) }
    for (const e of document.querySelectorAll('body *')) { const s = getComputedStyle(e); if ((s.position === 'fixed' || s.position === 'sticky') && !e.closest('.cp')) e.style.visibility = 'hidden' }
  })
  const box = (l) => l.first().evaluate((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round) }, null, { timeout: 1500 }).catch(() => null)
  const shot = async (k, marks = {}) => { await hide(); await p.mouse.move(1, 1); await p.waitForTimeout(250); await p.screenshot({ path: `img/${k}.png` }); boxes[k] = {}; for (const [n, l] of Object.entries(marks)) boxes[k][n] = await box(l) }
  // element capture; marks are relative to the element
  const el = async (k, l, marks = {}) => { await hide(); await p.waitForTimeout(200); const o = await box(l); boxes[k] = { size: o.slice(2) }; for (const [n, m] of Object.entries(marks)) { const r = await box(m); boxes[k][n] = r && [r[0] - o[0], r[1] - o[1], r[2], r[3]] } await l.first().screenshot({ path: `img/${k}.png` }) }
  const to = async (l, off) => { await l.first().evaluate((e, o) => window.scrollTo(0, e.getBoundingClientRect().top + scrollY - o), off); await p.waitForTimeout(300) }
  return { c, p, st, shot, el, to, btn: (n) => p.getByRole('button', { name: n }) }
}
// ---- the form ----
{
  const { c, p, el, btn } = await open(1280, 1500, 'form', '2026-12-24T08:00:00+02:00')
  await p.goto('https://ugabuga.co.il/tools/hasaot', { waitUntil: 'networkidle' }).catch(() => {})
  await p.waitForSelector('.cp-make')
  const s1 = p.locator('.cp-make section').nth(0), s2 = p.locator('.cp-make section').nth(1), side = p.locator('aside.cp-side')
  const m1 = { school: btn(/בית ספר/), fri: s1.getByRole('button', { name: 'ו׳', exact: true }), days: s1.locator('.cp-chips').nth(1), chips: s1.locator('.cp-chips').nth(0), times: s1.locator('.cp-row').nth(1), place: p.locator('#cp-place'), len: s1.locator('.cp-row').nth(2) }
  await el('s1a', s1, m1)
  await p.fill('#cp-place', 'בית ספר רבין'); await el('s1b', s1, m1)
  await m1.fri.click(); await p.fill('input[type=date]', '2026-12-27'); await el('s1c', s1, m1)
  const fam = s2.locator('.cp-fam')
  const m2 = { f0: fam.nth(0), f1: fam.nth(1), f2: fam.nth(2), add: btn(/עוד משפחה/) }
  await el('f0', s2, m2); await el('p0', side)
  const F = [['כהן', 'איתי, מאיה'], ['לוי', 'יונתן'], ['מזרחי', 'אורי']]
  for (let i = 0; i < 3; i++) { await fam.nth(i).locator('input').nth(0).fill(F[i][0]); await fam.nth(i).locator('input').nth(1).fill(F[i][1]); await el('f' + (i + 1), s2, m2) }
  await fam.nth(1).locator('summary').click()
  const tue = fam.nth(1).getByRole('button', { name: /ג׳ הלוך/ })
  await el('f4', s2, { ...m2, tue }); await tue.click(); await fam.nth(1).getByRole('button', { name: /ג׳ חזור/ }).click(); await el('f5', s2, { ...m2, tue: fam.nth(1).getByRole('button', { name: /ג׳ הלוך/ }), tue2: fam.nth(1).getByRole('button', { name: /ג׳ חזור/ }) })
  await el('plan', side, { rows: side.locator('> div').nth(1), turns: side.locator('> div').nth(2), go: side.locator('button.cp-main') })
  console.log(await side.innerText())
  await side.locator('button.cp-main').click(); await p.waitForTimeout(2500)
  console.log('sheet', JSON.stringify(sheet).slice(0, 900))
  await c.close()
}
fs.writeFileSync('shots/sheet.json', JSON.stringify(sheet))
// ---- phones, Sunday morning ----
const NOW = '2026-12-27T06:40:00+02:00', URL0 = 'https://ugabuga.co.il/tools/hasaot/week?c=' + CODE
const id = (n) => sheet.fams.find((f) => f.name === n).id
const phone = async (me) => { const x = await open(400, 800, 'ph', NOW, () => me); await x.p.goto(URL0, { waitUntil: 'networkidle' }).catch(() => {}); await x.p.waitForSelector('.cp-now'); return x }
{ // the organizer's phone: the send box
  const x = await phone(id('כהן')); const box = x.p.locator('section.cp-box', { hasText: 'שולחים למשפחות' })
  await x.to(box, 20); await x.shot('send', { box, wa: box.getByRole('link', { name: 'וואטסאפ' }), copy: box.getByRole('button', { name: /העתקת הקישור/ }) })
  const pr = x.btn(/הדפסת השבוע/); await x.to(x.p.locator('.cp-nav'), 14); await x.shot('week', { print: pr, cal: x.btn(/ההסעות שלי ליומן/) }); await x.c.close()
}
{ // Mizrahi's phone opens the link and picks a family
  const x = await phone(null); const h = x.p.locator('.cp h1')
  await x.to(h, 14); const m = { fam: x.btn('מזרחי') }; await x.shot('pick0', m)
  await x.btn('מזרחי').first().click(); await x.p.waitForTimeout(500); await x.to(h, 14); await x.shot('pick1', { now: x.p.locator('.cp-now') }); await x.c.close()
}
{ // Cohen can't drive today
  const x = await phone(id('כהן')); const h = x.p.locator('.cp h1'); await x.to(h, 14)
  const legs = x.p.locator('.cp-now .leg'); await x.shot('c0', { leg: legs.nth(0) })
  await legs.nth(0).click(); await x.shot('c1', { no: x.btn('אנחנו לא יכולים') })
  await x.btn('אנחנו לא יכולים').click(); await x.p.waitForTimeout(400); await x.shot('c2', { wa: x.p.locator('.cp-dlg').getByRole('link', { name: 'וואטסאפ' }) }); await x.c.close()
}
{ // Mizrahi sees red and takes it
  const x = await phone(id('מזרחי')); const h = x.p.locator('.cp h1'); await x.to(h, 14)
  await x.shot('m0', { red: x.p.locator('.cp-btn.red'), leg: x.p.locator('.cp-now .leg').nth(0) })
  await x.p.locator('.cp-now .leg').nth(0).click(); await x.shot('m1', { take: x.btn(/אנחנו ניקח/) })
  await x.btn(/אנחנו ניקח/).click(); await x.p.waitForTimeout(400); await x.to(h, 14); await x.shot('m2', { leg: x.p.locator('.cp-now .leg').nth(0) }); await x.c.close()
}
{ // Cohen's phone after the drive was taken
  const x = await phone(id('כהן')); await x.to(x.p.locator('.cp h1'), 14); await x.shot('c3'); await x.c.close()
}
fs.writeFileSync('shots/boxes.json', JSON.stringify(boxes)); console.log(JSON.stringify(boxes, null, 0))
await b.close()
