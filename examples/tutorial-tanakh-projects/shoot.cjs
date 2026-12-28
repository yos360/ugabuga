// Real captures of ugabuga.co.il/printables/tanakh-projects and /noah-ark (src/pages/printables/TanakhProjects.jsx).
const { chromium } = require('C:/Users/pc/Documents/ugabuga/node_modules/playwright');
const fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  const p = await b.newPage({ viewport: { width: 1000, height: 1400 }, deviceScaleFactor: 2, locale: 'he-IL', timezoneId: 'Asia/Jerusalem' });
  p.setDefaultTimeout(15000);
  const boxes = {};
  const shot = async (k, clipSel) => {
    await p.evaluate(() => { document.activeElement?.blur(); if (!document.getElementById('nt')) { const s = document.createElement('style'); s.id = 'nt'; s.textContent = '*{transition:none!important;animation:none!important;caret-color:transparent!important}'; document.head.append(s) }
      for (const e of document.querySelectorAll('body *')) { const s = getComputedStyle(e); if ((s.position === 'fixed' || s.position === 'sticky') && !e.closest('dialog') && !e.querySelector('dialog,h1')) e.style.visibility = 'hidden' } });
    await p.mouse.move(2, 2); await p.waitForTimeout(150);
    await p.screenshot({ path: `img/${k}.png`, fullPage: false });
    boxes[k] = await p.evaluate(() => ({ y: scrollY, els: [...document.querySelectorAll('button,main input,h1,h2,main a,input')].map((e) => { const q = e.getBoundingClientRect(); return [(e.innerText || e.placeholder || e.type || '').slice(0, 34).replace(/\n/g, ' '), ...[q.x, q.y, q.width, q.height].map(Math.round)] }).filter((r) => r[2] > -10 && r[2] < 1400 && r[3] > 0) }));
  };
  const U = 'https://ugabuga.co.il/printables/tanakh-projects';
  await p.goto(U, { waitUntil: 'load' }); await p.waitForSelector('h1'); await p.waitForTimeout(2500);
  await p.evaluate(() => { const y = document.querySelector('h1').getBoundingClientRect().top; scrollBy({ top: y - 30, behavior: 'instant' }) }); await shot('hub');
  await p.goto(U + '/noah-ark', { waitUntil: 'load' }); await p.waitForSelector('h1'); await p.waitForTimeout(2500);
  await p.evaluate(() => { const y = document.querySelector('h1').getBoundingClientRect().top; scrollBy({ top: y - 30, behavior: 'instant' }) });
  await shot('p0');
  const btn = (s) => p.getByRole('button', { name: s }).first();
  await btn('הילד כותב לבד').click(); await shot('pfill'); await btn('עבודה מוכנה').click();
  const nm = p.getByLabel(/שם הילד/), gr = p.getByLabel(/^כיתה/); let i = 0;
  for (const s of ['נ', 'נו', 'נוע', 'נועה']) { await nm.fill(s); await shot(`n${++i}`); }
  await gr.fill('ג׳2'); await shot('n5');
  await btn('שחור־לבן').click(); await shot('nbw'); await btn('בצבע').click();
  fs.writeFileSync('shots/boxes.json', JSON.stringify(boxes)); for (const k of ['hub', 'p0', 'n5']) console.log(k, JSON.stringify(boxes[k]));
  await b.close();
})().catch((e) => { console.error(e); process.exit(1) });
